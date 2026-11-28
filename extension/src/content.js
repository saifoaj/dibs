// Dibs: content script.
// Sits on ChatGPT, Claude and Gemini. When you press send it asks the brain what kind of prompt this is.
// Chores go straight through. Prompts that hand over something on your keep list get a pause first.

(function () {
  if (window.__dibsLoaded) return;
  window.__dibsLoaded = true;

  const HOLD_MS = 1500;
  const hasExt = typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id;

  function ask(msg) {
    try {
      return hasExt ? chrome.runtime.sendMessage(msg) : window.__DIBS_MOCK__(msg);
    } catch (e) {
      return Promise.resolve(null); // extension reloaded mid-session: fail open, never block a send
    }
  }

  const host = location.hostname;
  // Send buttons are found by their label, so small redesigns of these sites don't break us.
  const SEND = 'button[data-testid="send-button"], #composer-submit-button, button[aria-label^="Send" i], button.send-button';
  // One composer list for all three sites: each has shipped more than one editor (plain textarea when
  // signed out, a rich-text box when signed in), so we look for any of them.
  const COMPOSER = '#prompt-textarea, textarea[name="prompt"], #mobile-composer-prompt, div.ProseMirror[contenteditable="true"], .ql-editor[contenteditable="true"], [contenteditable="true"][role="textbox"]';
  const known = /chatgpt|openai/.test(host) ? "ChatGPT" : /claude\.ai/.test(host) ? "Claude" : /gemini\.google/.test(host) ? "Gemini" : null;
  const SITE = known ? { name: known, composer: COMPOSER, send: SEND } : { name: "the assistant", composer: "[data-dibs-composer]", send: "[data-dibs-send]" };

  // Lets a page (and our own tests) see that the extension is active here.
  document.documentElement.setAttribute("data-dibs", "on");

  let enabled = true;
  let toastOnPass = true;
  let bypass = false; // true while we replay a send we already judged
  let busy = false; // a judgement or a pause is in progress
  let sheetHost = null;

  function loadSettings() {
    Promise.resolve(ask({ type: "summary" }))
      .then((s) => {
        if (s && s.settings) {
          enabled = s.settings.enabled !== false;
          toastOnPass = s.settings.toastOnPass !== false;
        }
      })
      .catch(() => {});
  }
  loadSettings();
  if (hasExt && chrome.storage && chrome.storage.onChanged) chrome.storage.onChanged.addListener(loadSettings);

  const visible = (el) => !!el && el.getClientRects().length > 0;
  // The real message box. ChatGPT's answers can contain their own editable blocks, so prefer the box
  // that sits inside a form, and otherwise the last one on the page.
  function findComposer() {
    const all = [...document.querySelectorAll(SITE.composer)].filter(visible);
    return all.find((el) => el.closest("form")) || all[all.length - 1] || null;
  }
  const composerAt = (target) => {
    const el = target && target.closest && target.closest(SITE.composer);
    return el && el === findComposer() ? el : null;
  };
  // Prefer the send button inside the composer's own form; a plain submit button counts there.
  function sendFor(composer) {
    const form = composer && composer.closest("form");
    const scoped = form ? [...form.querySelectorAll(SITE.send + ', button[type="submit"]')].find(visible) : null;
    return scoped || [...document.querySelectorAll(SITE.send)].find(visible) || null;
  }
  function composerFor(btn) {
    const form = btn.closest("form");
    const inForm = form && [...form.querySelectorAll(SITE.composer)].find(visible);
    if (inForm) return inForm === findComposer() ? inForm : null;
    return btn.matches(SITE.send) ? findComposer() : null;
  }
  const isField = (el) => el.tagName === "TEXTAREA" || el.tagName === "INPUT";
  const readText = (el) => (isField(el) ? el.value : el.innerText) || "";

  async function writeText(el, text) {
    el.focus();
    if (isField(el)) {
      const proto = el.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, text);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      return;
    }
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
    // Rich editors copy the page's selection a moment later; pasting too early would append instead of replace.
    await new Promise((res) => setTimeout(res, 90));
    let handled = false;
    try {
      // Rich editors (ChatGPT, Claude) accept a paste and keep the line breaks.
      const data = new DataTransfer();
      data.setData("text/plain", text);
      handled = !el.dispatchEvent(new ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    } catch (e) {
      /* fall through */
    }
    if (!handled) document.execCommand("insertText", false, text);
  }

  // Let the prompt go, the way the site itself would send it.
  // First replay the Enter key, so the site runs its normal send (ChatGPT only clears its saved draft on
  // that path). If the box still holds the text a moment later, the site ignored the key: press its button.
  function release(composer) {
    const before = readText(composer).trim();
    const pressEnter = () =>
      composer.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", keyCode: 13, which: 13, bubbles: true, cancelable: true, composed: true }));
    const pressButton = () => {
      const btn = sendFor(composer);
      const label = (btn && btn.getAttribute("aria-label")) || "";
      if (btn && !btn.disabled && btn.getAttribute("aria-disabled") !== "true" && !/stop/i.test(label)) btn.click();
    };
    const during = (fn) => {
      bypass = true;
      try {
        fn();
      } finally {
        // The site's handlers run synchronously inside dispatchEvent/click, so the bypass can end right away.
        setTimeout(() => {
          bypass = false;
        }, 0);
      }
    };
    composer.focus();
    during(pressEnter);
    setTimeout(() => {
      if (before && readText(composer).trim() === before) during(pressButton);
    }, 220);
  }

  // ---------- small paper slips ----------
  let slipHost = null;
  function slip(text, ms) {
    if (!slipHost) {
      slipHost = document.createElement("div");
      slipHost.style.cssText = "all:initial;position:fixed;z-index:2147483646;";
      slipHost.attachShadow({ mode: "open" });
      document.documentElement.appendChild(slipHost);
    }
    slipHost.shadowRoot.innerHTML = `<style>${self.DIBS_CSS}</style><div class="root"><div class="slip" role="status">${text}</div></div>`;
    const el = slipHost.shadowRoot.querySelector(".slip");
    clearTimeout(slip.timer);
    if (ms) {
      slip.timer = setTimeout(() => {
        el.classList.add("out");
        setTimeout(() => {
          if (slipHost.shadowRoot.contains(el)) slipHost.shadowRoot.innerHTML = "";
        }, 300);
      }, ms);
    }
  }
  const clearSlip = () => {
    clearTimeout(slip.timer);
    if (slipHost) slipHost.shadowRoot.innerHTML = "";
  };

  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  function weekLine(week) {
    if (!week || week.total === 0) return "First one this week.";
    return `This week you kept dibs on ${week.own} of ${week.total}.`;
  }

  // ---------- dibs stays on for the whole chat ----------
  // Once you keep dibs in a chat, later messages there are judged as follow-ups, so "ok just write it"
  // gets the pause too. Held in memory for this tab only; nothing is stored.
  let chatDibs = null; // { key, fresh, item: {id, name}, task, mode }
  const isNewChatPath = (path) => /^\/($|new\b|app$|chat$)/.test(path);
  function activeChat() {
    if (!chatDibs) return null;
    const path = location.pathname;
    if (chatDibs.key !== path) {
      // A new chat gets its own address after the first message: follow it there once.
      if (chatDibs.fresh && isNewChatPath(chatDibs.key)) {
        chatDibs.key = path;
        chatDibs.fresh = false;
      } else {
        chatDibs = null;
      }
    }
    return chatDibs;
  }
  const chatContext = () => {
    const c = activeChat();
    return c ? { item: c.item.name, task: c.task } : null;
  };

  // ---------- the pause ----------
  function openPause(composer, original, verdict) {
    const item = verdict.item;
    const chat = verdict.followUp ? activeChat() : null; // set when this is a follow-up in a dibs chat
    sheetHost = document.createElement("div");
    sheetHost.id = "dibs-pause";
    sheetHost.style.cssText = "all:initial;position:fixed;inset:0;z-index:2147483647;";
    const root = sheetHost.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${self.DIBS_CSS}</style>
      <div class="root">
        <div class="veil"></div>
        <section class="sheet" role="dialog" aria-modal="true" aria-labelledby="os-title" aria-describedby="os-lede">
          <h1 id="os-title">${chat ? "Still yours." : "You called dibs."}</h1>
          <p class="lede" id="os-lede">${chat ? `You kept dibs on <b>${esc(item.name.charAt(0).toLowerCase() + item.name.slice(1))}</b> in this chat.` : `<b>${esc(item.name)}</b> is yours.`}</p>
          <p class="asked">You were about to ${chat ? "say" : "hand it to " + esc(SITE.name) + ":"}${chat ? ":" : ""} <q>${esc(original.slice(0, 220))}</q></p>
          <label for="os-take">${chat ? "What’s your next line? Rough is fine." : "Your take first. One rough line is enough."}</label>
          <textarea id="os-take" spellcheck="true" aria-describedby="os-hint"></textarea>
          <p class="hint" id="os-hint" aria-live="polite">Start typing and the buttons switch on. ⌘ Enter sends.</p>
          <div class="actions">
            <button class="coach" type="button" disabled>Coach me on my take</button>
            <button class="build" type="button" disabled>Build on my take</button>
            <span class="break"></span>
            <button class="hand" type="button" style="--hold:${HOLD_MS}ms">Hold to give it away<i></i></button>
            <button class="self" type="button">I’ll do it myself</button>
          </div>
          <p class="week">${esc(weekLine(verdict.week))}</p>
        </section>
      </div>`;
    document.documentElement.appendChild(sheetHost);

    const take = root.getElementById("os-take");
    const coach = root.querySelector(".coach");
    const hand = root.querySelector(".hand");
    const build = root.querySelector(".build");
    const self_ = root.querySelector(".self");
    const focusables = [take, coach, build, hand, self_];

    // Keep the host page out of it: typing here must not reach ChatGPT's own shortcuts.
    for (const type of ["keydown", "keyup", "keypress", "input", "beforeinput", "paste", "copy", "cut", "click", "mousedown", "mouseup", "pointerdown", "pointerup", "focusin"]) {
      sheetHost.addEventListener(type, (e) => e.stopPropagation());
    }

    function close() {
      if (sheetHost) sheetHost.remove();
      sheetHost = null;
      busy = false;
    }

    function finish(outcome) {
      ask({ type: "log", outcome, item: item.id, site: SITE.name });
      const mine = take.value.trim();
      close();
      if (outcome === "own_take" || outcome === "built_on_take") {
        const mode = outcome === "own_take" ? "coach" : "build";
        const text = chat
          ? self.Dibs.followUpPrompt(mode, mine, item.name)
          : mode === "coach"
            ? self.Dibs.coachPrompt(original, mine, item.name)
            : self.Dibs.buildPrompt(original, mine, item.name);
        // Dibs now holds for the rest of this chat.
        chatDibs = chat ? { ...chat, mode } : { key: location.pathname, fresh: true, item: { id: item.id, name: item.name }, task: original.slice(0, 400), mode };
        writeText(composer, text).then(() => setTimeout(() => release(composer), 260));
        slip(mode === "coach" ? "Sent with your take. Coaching, not answers." : "Sent with your take. Building on it.", 2600);
      } else if (outcome === "handed_over") {
        chatDibs = null; // given away: no more pauses in this chat
        release(composer);
        slip("Given away this time.", 1800);
      } else {
        composer.focus();
        slip("Kept. This one’s yours.", 2000);
      }
    }

    // Any real start counts: two words or a few characters. The point is that it's yours, not that it's long.
    const hint = root.getElementById("os-hint");
    take.addEventListener("input", () => {
      const v = take.value.trim();
      const ready = v.length >= 4 || v.split(/\s+/).filter(Boolean).length >= 2;
      coach.disabled = build.disabled = !ready;
      hint.textContent = ready ? "⌘ Enter to be coached. Or pick Build on my take." : "Start typing and the buttons switch on. ⌘ Enter sends.";
    });
    coach.addEventListener("click", () => finish("own_take"));
    build.addEventListener("click", () => finish("built_on_take"));
    self_.addEventListener("click", () => finish("did_it_myself"));

    let holdTimer = null;
    const startHold = () => {
      if (holdTimer) return;
      hand.classList.add("holding");
      holdTimer = setTimeout(() => finish("handed_over"), HOLD_MS);
    };
    const cancelHold = () => {
      clearTimeout(holdTimer);
      holdTimer = null;
      hand.classList.remove("holding");
    };
    hand.addEventListener("pointerdown", startHold);
    for (const type of ["pointerup", "pointerleave", "pointercancel", "blur"]) hand.addEventListener(type, cancelHold);
    hand.addEventListener("keydown", (e) => {
      if ((e.key === " " || e.key === "Enter") && !e.repeat) {
        e.preventDefault();
        startHold();
      }
    });
    hand.addEventListener("keyup", cancelHold);
    hand.addEventListener("click", (e) => e.preventDefault());

    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        finish("did_it_myself");
      } else if (e.key === "Enter" && (e.metaKey || e.ctrlKey) && !coach.disabled) {
        e.preventDefault();
        finish("own_take");
      } else if (e.key === "Tab") {
        const list = focusables.filter((f) => !f.disabled);
        const i = list.indexOf(root.activeElement);
        e.preventDefault();
        list[(i + (e.shiftKey ? list.length - 1 : 1)) % list.length].focus();
      }
    });

    setTimeout(() => take.focus(), 60);
  }

  // ---------- catching the send ----------
  async function judge(e, composer) {
    const text = readText(composer).trim();
    const context = chatContext();
    if (text.length < (context ? 4 : 12)) return; // nothing to judge
    e.preventDefault();
    e.stopImmediatePropagation();
    if (busy) return;
    busy = true;

    const pending = setTimeout(() => slip("Sorting this…"), 350);
    let verdict = null;
    try {
      verdict = await Promise.race([Promise.resolve(ask({ type: "classify", text, context })), new Promise((res) => setTimeout(() => res(null), 6500))]);
    } catch (err) {
      verdict = null;
    }
    clearTimeout(pending);
    clearSlip();

    if (verdict && verdict.kind === "keep" && verdict.item) {
      openPause(composer, text, verdict);
      return;
    }
    const thinking = verdict && verdict.kind === "thinking";
    ask({ type: "log", outcome: thinking ? "thinking" : "chore", item: thinking && verdict.item ? verdict.item.id : null, site: SITE.name });
    release(composer);
    busy = false;
    if (toastOnPass && verdict && verdict.source !== "off") {
      slip(thinking ? "Your thinking’s already in there. Sent." : "Chore. Sent straight through.", 1700);
    }
  }

  const inPause = (e) => sheetHost && e.composedPath().includes(sheetHost);

  window.addEventListener(
    "keydown",
    (e) => {
      if (bypass || !enabled || inPause(e)) return;
      if (e.key !== "Enter" || e.shiftKey || e.altKey || e.isComposing || e.keyCode === 229) return;
      const composer = composerAt(e.target);
      if (composer) judge(e, composer);
    },
    true,
  );

  window.addEventListener(
    "click",
    (e) => {
      if (bypass || !enabled || inPause(e)) return;
      const btn = e.target && e.target.closest && e.target.closest("button");
      if (!btn || !(btn.matches(SITE.send) || btn.type === "submit")) return;
      const composer = composerFor(btn);
      if (composer) judge(e, composer);
    },
    true,
  );

  // Safety net: a form submitted some other way (for example by the site's own script).
  window.addEventListener(
    "submit",
    (e) => {
      if (bypass || !enabled) return;
      const composer = e.target && e.target.querySelector && [...e.target.querySelectorAll(SITE.composer)].find(visible);
      if (composer && composer === findComposer()) judge(e, composer);
    },
    true,
  );

  // Development only (see background.js): a page message can ask the extension to reload itself.
  window.addEventListener("message", (e) => {
    if (e.source === window && e.data && e.data.dibs === "dev-reload") ask({ type: "devReload" });
  });

  // Sort the draft while you type, so the verdict is usually ready the moment you press send.
  let draftTimer = null;
  window.addEventListener(
    "input",
    (e) => {
      if (!enabled || inPause(e)) return;
      const composer = composerAt(e.target);
      if (!composer) return;
      clearTimeout(draftTimer);
      draftTimer = setTimeout(() => {
        const text = readText(composer).trim();
        if (text.length >= (chatContext() ? 4 : 20) && !busy) Promise.resolve(ask({ type: "classify", text, context: chatContext() })).catch(() => {});
      }, 800);
    },
    true,
  );
})();
