// Shared by the keep-list page and the popup: talks to the brain and draws tally marks.
(function () {
  const hasExt = typeof chrome !== "undefined" && chrome.runtime && chrome.runtime.id;
  let mockBrain = null;

  function ask(msg) {
    if (hasExt) return chrome.runtime.sendMessage(msg);
    // Opened outside the extension (the mock server): same brain, backed by localStorage.
    if (!mockBrain) {
      mockBrain = self.Dibs.createBrain({
        get: (k) => Promise.resolve(JSON.parse(localStorage.getItem("dibs:" + k) || "null")),
        set: (k, v) => Promise.resolve(localStorage.setItem("dibs:" + k, JSON.stringify(v))),
      });
    }
    return mockBrain.handle(msg);
  }

  // Tally marks in fives, drawn slightly unevenly like pen strokes.
  function tallySvg(n, colour) {
    const shown = Math.min(n, 40);
    let x = 3;
    let d = "";
    const wobble = (i) => ((i * 37) % 5) - 2;
    for (let i = 0; i < shown; i++) {
      const inGroup = i % 5;
      if (inGroup < 4) {
        d += `M${x + wobble(i) * 0.5} ${3 + (i % 2)} L${x + wobble(i + 3) * 0.6} ${20 - (i % 3)} `;
        x += 7;
      } else {
        d += `M${x - 31} ${17} L${x - 2} ${6} `;
        x += 9;
      }
    }
    const width = Math.max(x + 2, 8);
    return `<svg viewBox="0 0 ${width} 23" width="${width}" height="23" role="img" aria-label="${n}"><path d="${d}" fill="none" stroke="${colour}" stroke-width="2" stroke-linecap="round"/></svg>${n > 40 ? ` <span>+${n - 40}</span>` : ""}`;
  }

  function tallies(t) {
    const own = t.own ? tallySvg(t.own, "#2338a8") : `<em class="none">none yet</em>`;
    const handed = t.handed ? tallySvg(t.handed, "#d9483b") : `<em class="none">none</em>`;
    return `<span>Kept ${own}</span><span>Gave away ${handed}</span>`;
  }

  function todayLine(t) {
    if (!t.paused && !t.chores && !t.own) return "Nothing yet today.";
    const parts = [];
    if (t.paused) parts.push(`${t.paused} ${t.paused === 1 ? "pause" : "pauses"}`);
    if (t.own) parts.push(`${t.own} kept`);
    if (t.handed) parts.push(`${t.handed} given away`);
    if (t.chores) parts.push(`${t.chores} ${t.chores === 1 ? "chore" : "chores"} sent straight through`);
    return "Today: " + parts.join(", ") + ".";
  }

  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  self.DibsPage = { ask, tallies, todayLine, esc, hasExt };
})();
