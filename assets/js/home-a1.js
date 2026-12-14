(function () {
  'use strict';
  var doc = document, root = doc.documentElement;

  /* 1. Live signup count (static fallback stays in the HTML). */
  try {
    var els = doc.querySelectorAll('[data-stat="signups"]');
    if (els.length && window.fetch) {
      fetch('/api/public-stats', { credentials: 'omit', cache: 'no-store', headers: { Accept: 'application/json' } })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          var v = d && d.signups_display;
          if (typeof v === 'string' && /^\d{1,3}(,\d{3})*\+?$/.test(v)) {
            for (var i = 0; i < els.length; i++) els[i].textContent = v;
          }
        })['catch'](function () {});
    }
  } catch (e) {}

  /* 2. Before/after comparison: --pos drives the clip, the divider and the handle. */
  try {
    var media = doc.querySelector('.a1 .product__media');
    if (media) {
      var divider = media.querySelector('.product__divider');
      var range = doc.createElement('input');
      range.type = 'range'; range.min = '0'; range.max = '100'; range.step = '1'; range.value = '50';
      range.className = 'product__range';
      range.setAttribute('aria-label', 'Compare: without ThinkUI on the left, with ThinkUI on the right');
      media.insertBefore(range, divider || null);
      media.className += ' is-live';
      var pos = 50, touched = false, hintRaf = 0, dragging = false;
      var set = function (p) {
        pos = Math.max(0, Math.min(100, p));
        media.style.setProperty('--pos', pos.toFixed(2) + '%');
        range.value = String(Math.round(pos));
        range.setAttribute('aria-valuetext', Math.round(pos) + '% without ThinkUI');
      };
      var stopHint = function () { touched = true; if (hintRaf) { cancelAnimationFrame(hintRaf); hintRaf = 0; } };
      var fromEvent = function (e) {
        var r = media.getBoundingClientRect();
        if (r.width > 0) set((e.clientX - r.left) / r.width * 100);
      };
      range.addEventListener('input', function () { stopHint(); set(+range.value); });
      media.addEventListener('pointerdown', function (e) {
        if (e.button > 0) return;
        stopHint(); dragging = true;
        try { media.setPointerCapture(e.pointerId); } catch (x) {}
        fromEvent(e);
        if (e.pointerType === 'mouse') { e.preventDefault(); range.focus({ preventScroll: true }); }
      });
      media.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
      var end = function () { dragging = false; };
      media.addEventListener('pointerup', end);
      media.addEventListener('pointercancel', end);
      set(50);

      /* one gentle hint 50 -> 35 -> 65 -> 50 the first time it is seen */
      var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!reduce && window.IntersectionObserver && window.requestAnimationFrame) {
        var io = new IntersectionObserver(function (entries) {
          if (!entries[0].isIntersecting) return;
          io.disconnect();
          setTimeout(function () {
            if (touched) return;
            var keys = [50, 35, 65, 50], seg = 550, t0 = 0;
            var step = function (t) {
              if (touched) return;
              if (!t0) t0 = t;
              var k = (t - t0) / seg, i = Math.floor(k);
              if (i >= keys.length - 1) { set(50); hintRaf = 0; return; }
              var f = k - i; f = f < 0.5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2;
              set(keys[i] + (keys[i + 1] - keys[i]) * f);
              hintRaf = requestAnimationFrame(step);
            };
            hintRaf = requestAnimationFrame(step);
          }, 500);
        }, { threshold: 0.6 });
        io.observe(media);
      }
    }
  } catch (e) {}

  /* 3. Mobile sticky CTA: reveal fallback + step aside while another trial button is visible. */
  try {
    var bar = doc.querySelector('.a1 .mobile-bar');
    if (bar) {
      var supports = !!(window.CSS && CSS.supports && CSS.supports('animation-timeline: scroll()'));
      if (!supports) {
        root.className += ' a1-bar-js';
        var ticking = false;
        var update = function () {
          ticking = false;
          var y = window.pageYOffset || root.scrollTop || 0;
          if (y > 420) bar.classList.add('is-on'); else bar.classList.remove('is-on');
        };
        window.addEventListener('scroll', function () {
          if (!ticking) { ticking = true; if (window.requestAnimationFrame) requestAnimationFrame(update); else setTimeout(update, 16); }
        }, { passive: true });
        update();
      }
      if (window.IntersectionObserver) {
        var ctas = doc.querySelectorAll('.a1 .a1-hero__actions .btn--primary, .a1 .cta-band__actions .btn--primary, .a1 .price__actions .btn--primary');
        var seen = [];
        var obs = new IntersectionObserver(function (entries) {
          for (var i = 0; i < entries.length; i++) {
            var at = seen.indexOf(entries[i].target);
            if (entries[i].isIntersecting) { if (at < 0) seen.push(entries[i].target); }
            else if (at >= 0) seen.splice(at, 1);
          }
          root.classList.toggle('a1-bar-hide', seen.length > 0);
        }, { rootMargin: '0px 0px -90px 0px' });
        for (var j = 0; j < ctas.length; j++) obs.observe(ctas[j]);
      }
    }
  } catch (e) {}
})();
