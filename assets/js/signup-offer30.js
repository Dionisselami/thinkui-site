/* A claimed offer follows the visitor to signup. Only the server starts the clock. */
(function () {
  "use strict";
  var pick = document.querySelector(".planpick[data-offer30]");
  if (!pick || !window.fetch) return;
  var line = document.createElement("p");
  line.className = "o30-signup";
  line.style.cssText = "margin:0 0 12px;font-size:14px;color:var(--cream,#f0dcc8);font-variant-numeric:tabular-nums";
  line.hidden = true;
  pick.before(line);
  var deadline, prices, timer, reason, revision = 0;
  var restore = [];

  // Keep the original nodes alive: local-price may update them while the offer is shown.
  function replace(selector, text) {
    var node = document.querySelector(selector);
    if (!node) return;
    var copy = document.createElement(node.tagName);
    copy.className = node.className;
    copy.textContent = text;
    node.replaceWith(copy);
    restore.push(function () { copy.replaceWith(node); });
  }

  function clearPrices() {
    clearTimeout(timer);
    restore.forEach(function (undo) { undo(); });
    restore = [];
    prices = null;
    pick.classList.remove("offer-active");
  }

  function render() {
    clearTimeout(timer);
    var selected = pick.querySelector('input[name="plan"]:checked');
    var plan = selected && selected.value;
    var seconds = Math.ceil((deadline - performance.now()) / 1000);
    if (prices && seconds <= 0) {
      clearPrices();
      reason = "This offer has ended. Regular prices are shown.";
    }
    line.hidden = (plan !== "starter" && plan !== "lifetime") || (!prices && !reason);
    if (!prices) { line.textContent = reason || ""; return; }
    var cost = plan === "starter" ? prices.monthly.net + "/month" : prices.lifetime.net + " once";
    var time = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
    var text = "30% off · " + cost + ". Start checkout within " + time + ".";
    if (line.textContent !== text) line.textContent = text;
    timer = setTimeout(render, 250);
  }

  function sync() {
    var request = ++revision;
    fetch("/api/offer30/state", { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } })
      .then(function (response) { return response.ok ? response.json() : null; })
      .then(function (st) {
        if (request !== revision || !st) return;
        var hadOffer = !!prices;
        clearPrices();
        var p = st.prices;
        if (st.state === "active" && st.eligible && st.claimed && st.remaining > 0 &&
            p && p.monthly && p.monthly.net && p.lifetime && p.lifetime.net) {
          prices = p;
          reason = "";
          deadline = performance.now() + st.remaining * 1000;
          pick.classList.add("offer-active");
          replace(".planpick [data-lp-net]", p.monthly.net);
          replace(".planpick [data-bf-price-once]", p.lifetime.net + " once");
          replace(".split__aside .lede", "Monthly is " + p.monthly.net + " per month, charged at checkout. Lifetime is " + p.lifetime.net + " once. " + (st.note || ""));
        } else if (hadOffer || st.state === "expired") {
          reason = st.state === "expired" ? "This offer has ended. Regular prices are shown." : "Offer unavailable. Regular prices are shown.";
        }
        render();
      }).catch(function () { /* keep counting down to the last confirmed deadline */ });
  }
  pick.addEventListener("change", render);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) sync(); });
  window.addEventListener("pageshow", function (event) { if (event.persisted) sync(); });
  sync();
})();
