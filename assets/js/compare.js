/* Before/after slider. No dependencies.
   The native range input keeps keyboard control, value and aria in sync.
   Pointer gestures on the stage are handled here so a vertical swipe still
   scrolls the page instead of being trapped by the slider.
   With JS off, the clip stays at 50% and both images remain visible. */
(function () {
  "use strict";

  var LOCK_SLOP = 9;    /* px of movement before the direction is locked */
  var HANDLE_HALF = 22; /* half of the 44px handle strip around the divider */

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

  function posFromClientX(stage, clientX) {
    var rect = stage.getBoundingClientRect();
    if (!(rect.width > 0)) return null;
    var p = ((clientX - rect.left) / rect.width) * 100;
    if (p !== p) return null;
    return Math.max(0, Math.min(100, p));
  }

  function init(root) {
    var range = root.querySelector(".ba__range");
    var stage = root.querySelector(".ba__stage");
    if (!range || !stage) return;

    var gesture = null;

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

    function currentValue() {
      var v = Number(range.value);
      if (v !== v) v = 50;
      return Math.max(0, Math.min(100, v));
    }

    function startsOnHandle(clientX, clientY) {
      /* Hit the 44px knob only, not a full-height strip: a vertical swipe
         through the middle of the image must still scroll the page. */
      var rect = stage.getBoundingClientRect();
      if (!(rect.width > 0) || !(rect.height > 0)) return false;
      var x = rect.left + (rect.width * currentValue()) / 100;
      var y = rect.top + rect.height / 2;
      return Math.abs(clientX - x) <= HANDLE_HALF && Math.abs(clientY - y) <= HANDLE_HALF;
    }

    /* Listen on window so a horizontal drag can continue if the pointer
       leaves the stage. Do not use setPointerCapture: capturing mid-touch
       (especially with touch-action: pan-y) cancels the gesture on Chrome. */
    function bindWindow() {
      if (!gesture || gesture.bound) return;
      window.addEventListener("pointermove", onMove, { passive: false });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onCancel, { passive: true });
      gesture.bound = true;
    }

    function unbindWindow() {
      window.removeEventListener("pointermove", onMove, { passive: false });
      window.removeEventListener("pointerup", onUp, { passive: true });
      window.removeEventListener("pointercancel", onCancel, { passive: true });
    }

    function finish(e) {
      if (!gesture) return;
      if (e && typeof e.pointerId === "number" && e.pointerId !== gesture.id) return;
      unbindWindow();
      gesture = null;
    }

    function onDown(e) {
      if (!e || typeof e.clientX !== "number") return;
      if (e.pointerType === "mouse" && e.button !== 0) return;
      if (gesture) return;
      if (e.isPrimary === false && e.pointerType !== "mouse") return;
      if (typeof e.pointerId === "undefined") return;

      var type = e.pointerType || "mouse";
      var horizontal = type === "mouse" || startsOnHandle(e.clientX, e.clientY);

      gesture = {
        id: e.pointerId,
        type: type,
        startX: e.clientX,
        startY: e.clientY,
        locked: horizontal ? "h" : null,
        bound: false
      };

      /* Never preventDefault here. Window listeners let us keep tracking
         without setPointerCapture, which would trap vertical scrolling. */
      bindWindow();
      if (horizontal) {
        var p = posFromClientX(stage, e.clientX);
        if (p !== null) setPos(root, range, p);
      }
    }

    function onMove(e) {
      if (!gesture || e.pointerId !== gesture.id) return;

      if (!gesture.locked) {
        var dx = e.clientX - gesture.startX;
        var dy = e.clientY - gesture.startY;
        var adx = Math.abs(dx);
        var ady = Math.abs(dy);
        if (adx < LOCK_SLOP && ady < LOCK_SLOP) return;
        if (adx > ady) {
          gesture.locked = "h";
        } else {
          /* Vertical: hand the gesture back to the page, never steal it. */
          finish(e);
          return;
        }
      }

      if (gesture.locked !== "h") return;
      if (e.cancelable) e.preventDefault();
      var p = posFromClientX(stage, e.clientX);
      if (p !== null) setPos(root, range, p);
    }

    function onUp(e) { finish(e); }
    function onCancel(e) { finish(e); }

    if (window.PointerEvent) {
      stage.addEventListener("pointerdown", onDown, { passive: true });
      stage.addEventListener("pointermove", onMove, { passive: false });
      /* pointerup / pointercancel / pointermove are bound to window in onDown */
    } else {
      range.style.pointerEvents = "auto";
    }
  }

  function boot() {
    var nodes = document.querySelectorAll("[data-ba]");
    for (var i = 0; i < nodes.length; i++) init(nodes[i]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
