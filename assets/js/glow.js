/* A faint warm halo that trails the pointer. Desktop pointers only; the CSS
   hides it for touch and for reduced motion, and this bails out for the same
   cases so no frame loop ever starts. */
(function () {
  "use strict";

  var glow = document.getElementById("cursor-glow");
  if (!glow) return;

  var fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (!fine.matches || calm.matches) return;

  var targetX = 0;
  var targetY = 0;
  var x = 0;
  var y = 0;
  var frame = 0;
  var started = false;

  function place(px, py) {
    glow.style.setProperty("--glow-x", px.toFixed(1) + "px");
    glow.style.setProperty("--glow-y", py.toFixed(1) + "px");
  }

  function step() {
    x += (targetX - x) * 0.15;
    y += (targetY - y) * 0.15;
    place(x, y);
    frame = Math.abs(targetX - x) > 0.5 || Math.abs(targetY - y) > 0.5
      ? window.requestAnimationFrame(step)
      : 0;
  }

  function onMove(event) {
    targetX = event.clientX;
    targetY = event.clientY;

    if (!started) {
      started = true;
      x = targetX;
      y = targetY;
      place(x, y);
      glow.classList.add("is-lit");
    }
    if (!frame) frame = window.requestAnimationFrame(step);
  }

  function onLeave(event) {
    if (event.relatedTarget) return;
    started = false;
    glow.classList.remove("is-lit");
    if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
    }
  }

  window.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerout", onLeave);
})();
