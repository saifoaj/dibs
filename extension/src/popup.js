(function () {
  const { ask, todayLine, hasExt } = self.DibsPage;
  const $ = (id) => document.getElementById(id);

  function render(s) {
    if (!s || !s.keepList) return;
    $("enabled").checked = s.settings.enabled !== false;
    $("today").textContent = todayLine(s.today);
    const own = s.keepList.reduce((n, k) => n + k.week.own, 0);
    const total = s.keepList.reduce((n, k) => n + k.week.total, 0);
    $("week").textContent = total ? `This week you kept dibs on ${own} of ${total}.` : `You have dibs on ${s.keepList.length} ${s.keepList.length === 1 ? "thing" : "things"}.`;
  }

  $("enabled").addEventListener("change", (e) => Promise.resolve(ask({ type: "setSettings", settings: { enabled: e.target.checked } })).then(render));
  $("open").addEventListener("click", () => {
    if (hasExt) chrome.runtime.openOptionsPage();
    else location.href = "dashboard.html";
  });
  Promise.resolve(ask({ type: "summary" })).then(render);
})();
