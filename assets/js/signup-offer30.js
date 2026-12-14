/* signup-offer30.js: GB46. On /signup, a visitor who clicked "Claim 30% off" on the homepage
   (server-side timer for their IP still running) sees the 30% prices and the time left, so the
   page agrees with the checkout. Everyone else: one GET, then nothing changes. */
(function () {
  "use strict";
  var pick = document.querySelector(".planpick");
  if (!pick || !window.fetch) return;

  var originals = [];
  function setText(sel, value) {
    var nodes = document.querySelectorAll(sel);
    for (var i = 0; i < nodes.length; i++) {
      originals.push([nodes[i], nodes[i].textContent]);
      nodes[i].textContent = value;
    }
  }
  function fmt(sec) {
    var s = Math.max(0, Math.ceil(sec)), m = Math.floor(s / 60), r = s % 60;
    return m + ":" + (r < 10 ? "0" : "") + r;
  }

  fetch("/api/offer30/state", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (st) {
      if (!st || st.state !== "active" || !st.claimed || !(st.remaining > 0)) return;
      var p = st.prices || {};
      if (p.monthly && p.monthly.net) setText("[data-lp-net]", p.monthly.net);
      if (p.lifetime && p.lifetime.net) setText("[data-bf-price-once]", p.lifetime.net + " once");

      var line = document.createElement("p");
      line.className = "o30-signup";
      line.setAttribute("role", "status");
      line.style.cssText = "margin:0 0 12px;font-size:14px;color:var(--text-soft,#b8b5b0)";
      var b = document.createElement("b");
      b.style.cssText = "color:var(--cream,#f0dcc8);font-weight:600";
      b.textContent = "30% off";
      var t = document.createElement("span");
      t.style.cssText = "font-variant-numeric:tabular-nums;color:var(--cream,#f0dcc8);font-weight:600";
      line.appendChild(b);
      line.appendChild(document.createTextNode(" is applied at checkout for the next "));
      line.appendChild(t);
      line.appendChild(document.createTextNode("."));
      pick.parentNode.insertBefore(line, pick);

      var deadline = performance.now() + st.remaining * 1000;
      (function tick() {
        var left = (deadline - performance.now()) / 1000;
        if (left <= 0) {
          // the offer is over: put the standing prices back and drop the line
          for (var i = 0; i < originals.length; i++) originals[i][0].textContent = originals[i][1];
          if (line.parentNode) line.parentNode.removeChild(line);
          return;
        }
        var txt = fmt(left);
        if (t.textContent !== txt) t.textContent = txt;
        setTimeout(tick, 250);
      })();
    })
    .catch(function () {});
})();
