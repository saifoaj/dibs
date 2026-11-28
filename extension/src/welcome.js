(function () {
  const { ask, esc } = self.DibsPage;
  const $ = (id) => document.getElementById(id);
  const catalog = self.Dibs.CATALOG;

  // Pre-tick whatever is already on the keep list (the four defaults on a fresh install).
  Promise.resolve(ask({ type: "summary" })).then((s) => {
    const current = new Set(((s && s.keepList) || []).map((k) => k.id));
    $("choices").innerHTML = catalog
      .map(
        (k) => `<li><label class="choice">
            <input type="checkbox" name="pick" value="${esc(k.id)}" ${current.has(k.id) ? "checked" : ""} />
            <span><span class="name">${esc(k.name)}</span><span class="note">${esc(k.note)}</span></span>
          </label></li>`,
      )
      .join("");
    // Anything the person added themselves earlier goes back into the free-text lines.
    const mine = ((s && s.keepList) || []).filter((k) => !catalog.some((c) => c.id === k.id)).map((k) => k.name);
    document.querySelectorAll('input[name="custom"]').forEach((input, i) => (input.value = mine[i] || ""));
    count();
  });

  function chosen() {
    const ids = [...document.querySelectorAll('input[name="pick"]:checked')].map((i) => i.value);
    const custom = [...document.querySelectorAll('input[name="custom"]')].map((i) => i.value.trim()).filter(Boolean);
    return { ids, custom };
  }

  function count() {
    const { ids, custom } = chosen();
    const n = ids.length + custom.length;
    $("count").textContent = n === 0 ? "Call dibs on at least one, or nothing will ever be paused." : n > 5 ? `${n} chosen. Fewer is easier to keep to.` : `${n} chosen.`;
  }

  $("setup").addEventListener("input", count);
  $("setup").addEventListener("submit", (e) => {
    e.preventDefault();
    const { ids, custom } = chosen();
    if (ids.length + custom.length === 0) return;
    Promise.resolve(ask({ type: "setKeepList", ids, custom })).then(() => {
      $("setup").hidden = true;
      $("done").hidden = false;
      $("done").querySelector("h2").focus && window.scrollTo({ top: 0 });
    });
  });
})();
