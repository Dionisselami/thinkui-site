/* Before/after slider. No dependencies.
   Mouse, touch and keyboard come from the native range input.
   This script only copies that value onto --pos so the clip follows.
   With JS off, the clip stays at 50% and both images remain visible. */
(function () {
  "use strict";

  function setPos(root, range, value) {
    var n = Math.max(0, Math.min(100, Number(value)));
    if (n !== n) n = 50;
    root.style.setProperty("--pos", n + "%");
    range.value = String(n);
    range.setAttribute("aria-valuenow", String(Math.round(n)));
  }

  function measure(root, stage) {
    var w = stage.getBoundingClientRect().width;
    if (w > 0) root.style.setProperty("--ba-w", w + "px");
  }

  function init(root) {
    var range = root.querySelector(".ba__range");
    var stage = root.querySelector(".ba__stage");
    if (!range || !stage) return;
    setPos(root, range, range.value || 50);
    measure(root, stage);
    range.addEventListener("input", function () { setPos(root, range, range.value); });
    range.addEventListener("change", function () { setPos(root, range, range.value); });
    if (typeof ResizeObserver === "function") {
      var observer = new ResizeObserver(function () { measure(root, stage); });
      observer.observe(stage);
    } else {
      window.addEventListener("resize", function () { measure(root, stage); });
    }
  }

  function boot() {
    var nodes = document.querySelectorAll("[data-ba]");
    for (var i = 0; i < nodes.length; i++) init(nodes[i]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
