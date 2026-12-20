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

/* Conversion fixes: regional PPP pricing note + mobile-to-desktop setup link capture card */
(function () {
  "use strict";
  if (!window.fetch) return;

  function ensureConvStyle() {
    if (document.getElementById("tu-conv-style")) return;
    var s = document.createElement("style");
    s.id = "tu-conv-style";
    s.textContent =
      ".tu-ppp-note{margin:0 0 18px;padding:11px 14px;border-radius:10px;border:1px solid var(--cream-edge,rgba(240,220,200,.34));background:var(--cream-wash,rgba(240,220,200,.10));color:var(--text,#f7f7f7);font-size:14px;line-height:1.45;font-weight:500}" +
      ".tu-mobile-setup{display:none}" +
      "@media (max-width:768px){" +
      ".tu-mobile-setup{display:block;margin:18px 0 6px;padding:16px;border-radius:12px;border:1px solid var(--line-2,rgba(255,255,255,.16));background:var(--panel,#1b1b1b);text-align:left}" +
      ".tu-mobile-setup__title{margin:0 0 4px;font-size:15px;line-height:1.35;font-weight:600;color:var(--text,#f7f7f7)}" +
      ".tu-mobile-setup__sub{margin:0 0 12px;font-size:13px;line-height:1.45;color:var(--text-soft,#b8b5b0)}" +
      ".tu-mobile-setup__form{display:flex;flex-direction:column;gap:8px}" +
      ".tu-mobile-setup__input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:8px;border:1px solid var(--line-field,rgba(255,255,255,.20));background:var(--bg,#141414);color:var(--text,#f7f7f7);font-size:15px;font-family:inherit;outline:none}" +
      ".tu-mobile-setup__input:focus{border-color:var(--cream,#f0dcc8)}" +
      ".tu-mobile-setup__btn{width:100%;padding:10px 14px;border:0;border-radius:8px;background:var(--cream,#f0dcc8);color:var(--cream-ink,#2b2725);font-size:14px;font-weight:600;font-family:inherit;cursor:pointer}" +
      ".tu-mobile-setup__btn:disabled{opacity:.65;cursor:default}" +
      ".tu-mobile-setup__msg{margin:8px 0 0;font-size:13px;line-height:1.4}" +
      ".tu-mobile-setup__msg--ok{color:var(--ok,#8fd3ae)}" +
      ".tu-mobile-setup__msg--err{color:var(--err,#f19b8c)}" +
      "}";
    document.head.appendChild(s);
  }

  function mountRegionalNote(noteText) {
    if (!noteText || document.querySelector("[data-ppp-note]")) return;
    var path = (window.location.pathname || "/").replace(/\/+$/, "") || "/";
    var anchor = null;
    var mode = "before";
    if (path === "/pricing" || path === "/pricing.html") {
      anchor = document.getElementById("plan-pick") || document.querySelector(".pricing-options .wrap");
      mode = anchor && anchor.id === "plan-pick" ? "before" : "prepend";
    } else if (path === "/" || path === "/index.html") {
      anchor = document.querySelector("#pricing .wrap, .pricing-options .wrap");
      mode = "prepend";
    }
    if (!anchor || !anchor.parentNode) return;
    ensureConvStyle();
    var p = document.createElement("p");
    p.className = "tu-ppp-note";
    p.setAttribute("data-ppp-note", "1");
    p.textContent = noteText;
    if (mode === "before") anchor.parentNode.insertBefore(p, anchor);
    else anchor.insertBefore(p, anchor.firstChild);
  }

  function mountMobileSetupCard() {
    if (document.querySelector("[data-mobile-setup-card]")) return;
    var path = (window.location.pathname || "/").replace(/\/+$/, "") || "/";
    var target = null;
    var place = "after";

    if (path === "/" || path === "/index.html") {
      target = document.querySelector(".hero__micro") || document.querySelector(".hero__actions") || document.querySelector(".a1-hero .wrap");
      if (target && target.classList && target.classList.contains("wrap")) place = "append";
    } else if (path === "/pricing" || path === "/pricing.html") {
      target = document.getElementById("plan-pick") || document.querySelector(".pricing-options .wrap");
      if (target && target.classList && target.classList.contains("wrap")) place = "append";
    } else if (path === "/docs" || path === "/docs.html") {
      target = document.querySelector(".tu-prompt") || document.querySelector(".tu-connect");
    }
    if (!target || !target.parentNode) return;

    ensureConvStyle();
    var card = document.createElement("div");
    card.className = "tu-mobile-setup";
    card.setAttribute("data-mobile-setup-card", "1");
    card.innerHTML =
      '<p class="tu-mobile-setup__title">On your phone? Send yourself the desktop setup link</p>' +
      '<p class="tu-mobile-setup__sub">We\u2019ll email the docs link and ready-to-paste Cursor &amp; Claude Code MCP config.</p>' +
      '<form class="tu-mobile-setup__form" novalidate>' +
      '<input class="tu-mobile-setup__input" type="email" name="email" autocomplete="email" inputmode="email" placeholder="you@domain.com" aria-label="Email address" required>' +
      '<button class="tu-mobile-setup__btn" type="submit">Send setup link</button>' +
      '<p class="tu-mobile-setup__msg" role="status" aria-live="polite" hidden></p>' +
      "</form>";

    var form = card.querySelector("form");
    var input = card.querySelector("input");
    var btn = card.querySelector("button");
    var msg = card.querySelector(".tu-mobile-setup__msg");

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var email = (input.value || "").trim();
      msg.hidden = true;
      msg.className = "tu-mobile-setup__msg";
      if (!email || email.indexOf("@") === -1) {
        msg.textContent = "Please enter a valid email address.";
        msg.classList.add("tu-mobile-setup__msg--err");
        msg.hidden = false;
        return;
      }
      btn.disabled = true;
      btn.textContent = "Sending...";
      fetch("/api/send-setup-link", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ email: email, source_path: path }),
      })
        .then(function (r) {
          return r.json().catch(function () { return {}; }).then(function (d) { return { ok: r.ok, data: d }; });
        })
        .then(function (res) {
          if (res.ok && res.data && res.data.ok) {
            msg.textContent = res.data.message || "Sent \u2014 open it when you're at your computer.";
            msg.classList.add("tu-mobile-setup__msg--ok");
            msg.hidden = false;
            input.value = "";
            btn.textContent = "Sent";
          } else {
            msg.textContent = (res.data && res.data.error) || "Could not send right now. Please try again.";
            msg.classList.add("tu-mobile-setup__msg--err");
            msg.hidden = false;
            btn.disabled = false;
            btn.textContent = "Send setup link";
          }
        })
        .catch(function () {
          msg.textContent = "Could not send right now. Please try again.";
          msg.classList.add("tu-mobile-setup__msg--err");
          msg.hidden = false;
          btn.disabled = false;
          btn.textContent = "Send setup link";
        });
    });

    if (place === "append") target.appendChild(card);
    else target.parentNode.insertBefore(card, target.nextSibling);
  }

  function initConv() {
    mountMobileSetupCard();
    fetch("/api/regional-pricing", { credentials: "omit", cache: "no-store", headers: { Accept: "application/json" } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (d && d.regional && typeof d.regional.note === "string") {
          mountRegionalNote(d.regional.note);
        }
      })
      .catch(function () {});
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initConv);
  else initConv();
})();
