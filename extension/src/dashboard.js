(function () {
  const { ask, tallies, todayLine, esc } = self.DibsPage;
  const $ = (id) => document.getElementById(id);

  let current = [];
  function render(s) {
    if (!s || !s.keepList) return;
    current = s.keepList;
    $("keep").innerHTML = s.keepList
      .map(
        (k) => `<li>
          <p><span class="name">${esc(k.name)}</span></p>
          ${k.note ? `<p class="note">${esc(k.note)}</p>` : ""}
          <div class="tallies">${tallies(k.week)}<button class="link" data-remove="${esc(k.id)}" aria-label="Give up dibs on ${esc(k.name)}">Give up</button></div>
        </li>`,
      )
      .join("") || `<li><p class="quiet">You haven’t called dibs on anything, so nothing is paused. Add the first thing below.</p></li>`;
    const line = todayLine(s.today).replace(/^Today: /, "");
    $("today").textContent = line.charAt(0).toUpperCase() + line.slice(1);
    $("enabled").checked = s.settings.enabled !== false;
    $("toast").checked = s.settings.toastOnPass !== false;
    const ai = s.settings.sorter === "ai";
    $("sorter").textContent = ai
      ? "Prompts are sorted by a small AI model (Gemini), with built-in rules as a fallback."
      : "Prompts are sorted by built-in rules. Add a Gemini API key for smarter sorting.";
    $("keyform").hidden = ai;
  }

  const refresh = () => Promise.resolve(ask({ type: "summary" })).then(render);

  $("keep").addEventListener("click", (e) => {
    const id = e.target.getAttribute && e.target.getAttribute("data-remove");
    if (id) Promise.resolve(ask({ type: "removeKeep", id })).then(render);
  });
  $("add").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("new").value.trim();
    if (!name) return;
    $("new").value = "";
    Promise.resolve(ask({ type: "addKeep", name })).then(render);
  });
  $("enabled").addEventListener("change", (e) => Promise.resolve(ask({ type: "setSettings", settings: { enabled: e.target.checked } })).then(render));
  $("toast").addEventListener("change", (e) => Promise.resolve(ask({ type: "setSettings", settings: { toastOnPass: e.target.checked } })).then(render));
  $("keyform").addEventListener("submit", (e) => {
    e.preventDefault();
    const geminiKey = $("key").value.trim();
    if (geminiKey) Promise.resolve(ask({ type: "setSettings", settings: { geminiKey } })).then(render);
  });
  $("copy").addEventListener("click", () => {
    if (!current.length) {
      $("copied").textContent = "Call dibs on something first.";
      return;
    }
    navigator.clipboard
      .writeText(self.Dibs.instructionsText(current))
      .then(() => ($("copied").textContent = "Copied."))
      .catch(() => ($("copied").textContent = "Couldn’t copy. Your browser blocked it."));
  });
  $("clear").addEventListener("click", () => Promise.resolve(ask({ type: "clearHistory" })).then(render));

  refresh();
  window.addEventListener("focus", refresh);
})();
