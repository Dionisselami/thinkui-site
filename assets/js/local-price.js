/* GB-42: show the Monthly price in the visitor's currency.
   The page ships in USD and keeps working if this file or the endpoint fails.
   /api/local-price answers from CF-IPCountry and is never cached:
     mode "local"  - Polar charges in the visitor's own currency: exact net + list price
     mode "approx" - charged in USD: USD stays, a small approximate line is added
     mode "usd"    - nothing changes
   Marked-up nodes:
     [data-lp-net]     text is exactly "$7.99" (or "$7.99/mo" via a child span)  -> local net price
     [data-lp-was]     text is exactly "was $9.99"                                -> "was <local list>"
     [data-lp-charged] empty                                                      -> " Charged in BRL." (local only)
     [data-lp-anchor]  value: after | after-approx | append-approx               -> where the small note goes */
(function () {
  "use strict";
  var root = document.documentElement;
  var nets = document.querySelectorAll("[data-lp-net]");
  var anchors = document.querySelectorAll("[data-lp-anchor]");
  var proNets = document.querySelectorAll("[data-lp-pro-net]");
  if (!window.fetch || !(nets.length || anchors.length || proNets.length)) return;

  function blocked() { return root.getAttribute("data-ab-pricing") === "B"; }
  function str(v) { return typeof v === "string" && v.length > 0 && v.length < 80; }

  function style() {
    if (document.getElementById("lp-style")) return;
    var s = document.createElement("style");
    s.id = "lp-style";
    s.textContent =
      ".lp-note{display:block;margin:-6px 0 var(--s4,16px);font-size:13px;line-height:1.4;color:var(--text-mute,#8a8f98);text-align:inherit}" +
      "span.lp-note{margin:4px 0 0}";
    document.head.appendChild(s);
  }

  function note(a, text, d) {
    var mode = a.getAttribute("data-lp-anchor") || "after";
    if (d.mode === "local" && mode.indexOf("approx") !== -1) return;
    var inside = mode.indexOf("append") === 0;
    var el = document.createElement(inside ? "span" : "p");
    el.className = "lp-note";
    el.setAttribute("data-lp-added", "1");
    el.textContent = text;
    if (inside) a.appendChild(el);
    else a.parentNode.insertBefore(el, a.nextSibling);
  }

  var last = null;
  function apply(d) {
    if (d) last = d;
    applyPro(d);
    if (!d || blocked() || document.querySelector("[data-lp-added]")) return;
    var i;
    if (d.mode === "local" && str(d.net) && str(d.list) && /^[A-Z]{3}$/.test(d.currency || "")) {
      for (i = 0; i < nets.length; i++) {
        if (nets[i].textContent.trim() === "$7.99") nets[i].textContent = d.net;
      }
      var was = document.querySelectorAll("[data-lp-was]");
      for (i = 0; i < was.length; i++) {
        if (was[i].textContent.trim() === "was $9.99") was[i].textContent = "was " + d.list;
      }
      var ch = document.querySelectorAll("[data-lp-charged]");
      for (i = 0; i < ch.length; i++) ch[i].textContent = " Charged in " + d.currency + ".";
    } else if (!(d.mode === "approx" && str(d.approx))) {
      return;
    }
    if (!str(d.note)) return;
    style();
    for (i = 0; i < anchors.length; i++) note(anchors[i], d.note, d);
  }

  // LP_PRO_V1: Pro = 2x the Monthly local list price; the server sends it as d.pro while Motion/Pro is on.
  // Idempotent, so motion.js / plan-pick.js can call window.tuLocalPrice() after they rewrite a button.
  function setText(sel, from, to) {
    var els = document.querySelectorAll(sel);
    for (var k = 0; k < els.length; k++) if (els[k].textContent.trim() === from) els[k].textContent = to;
  }
  function applyPro(d) {
    if (!d || blocked() || d.mode !== "local" || !d.pro || !str(d.pro.net) || !str(d.pro.list)) return;
    setText("[data-lp-pro-net]", "$15.99", d.pro.net);
    setText("[data-lp-pro-was]", "was $19.99", "was " + d.pro.list);
    setText("[data-lp-pro-was]", "$19.99", d.pro.list);
    setText("[data-lp-m-was]", "$9.99", d.list);
    var ch = document.querySelectorAll("[data-lp-pro-charged]");
    for (var k = 0; k < ch.length; k++) ch[k].textContent = " Charged in " + d.currency + ".";
    var cta = document.getElementById("plan-cta");
    if (cta && cta.textContent.trim() === "Get Pro, $15.99/mo") cta.textContent = "Get Pro, " + d.pro.net + "/mo";
  }
  window.tuLocalPrice = function () { applyPro(last); };

  function run() {
    fetch("/api/local-price", { credentials: "omit", cache: "no-store", headers: { Accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(apply)
      .catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
