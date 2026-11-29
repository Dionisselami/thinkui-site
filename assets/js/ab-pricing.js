(function () {
  "use strict";

  var ARM_COOKIE = "tu_exp_pricing";
  var VID_COOKIE = "tu_vid";
  var ATTR = "data-ab-pricing";
  var TIMEOUT_MS = 3000;

  var PLAN_LABELS = {
    quarterly: "Get quarterly access",
    yearly: "Get yearly access",
    lifetime: "Get Lifetime, $169 once",
    free: "Start with 12 free calls"
  };

  var PLAN_HREFS = {
    quarterly: "/signup?plan=quarterly",
    yearly: "/signup?plan=yearly",
    lifetime: "/signup?plan=lifetime",
    free: "/signup?plan=free"
  };

  var TERMS_TEXT =
    "Quarterly is $36 every three months and Yearly is $85 a year \u2014 the card is charged at checkout, with no free trial. " +
    "You can cancel a recurring plan from the billing portal in your account; Lifetime is $169 once and never renews. " +
    "The free allowance is once per person and does not reset. Your key stays the same when you upgrade. " +
    "Components and icons are MIT. Each screenshot keeps its own licence \u2014 428 of 1,565 are permissively licensed, " +
    "the rest are study-only and marked do not ship in the result that returns them.";

  var applied = false;

  /* Variant A is the HTML default, so the A markup for the compact price strip is
     whatever shipped in the page. We keep a copy of it here before B overwrites it,
     so a soft-path switch back to A can put it back without a reload. */
  var stripOriginal = null;

  function readCookie(name) {
    var parts = document.cookie ? document.cookie.split("; ") : [];
    for (var i = 0; i < parts.length; i++) {
      var idx = parts[i].indexOf("=");
      if (idx === -1) continue;
      if (parts[i].slice(0, idx) === name) {
        return decodeURIComponent(parts[i].slice(idx + 1));
      }
    }
    return null;
  }

  function writeCookie(name, value) {
    var secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie =
      name + "=" + encodeURIComponent(value) +
      "; Path=/; Max-Age=31536000; SameSite=Lax" + secure;
  }

  function setArm(arm) {
    document.documentElement.setAttribute(ATTR, arm);
  }

  function qsa(sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  }

  function setText(node, text) {
    if (!node) return;
    var svg = node.querySelector && node.querySelector("svg");
    if (svg) {
      node.textContent = text;
      node.appendChild(svg);
      return;
    }
    node.textContent = text;
  }

  function setHref(node, href) {
    if (node) node.setAttribute("href", href);
  }

  function planFromQuery() {
    var m = /[?&]plan=([a-z]+)/i.exec(location.search);
    if (!m) return null;
    var p = m[1].toLowerCase();
    if (p === "quarterly" || p === "yearly" || p === "lifetime" || p === "free") return p;
    return null;
  }

  function restoreStrip() {
    if (stripOriginal === null) return;
    var plans = document.querySelector("[data-price-strip-plans]");
    if (plans) {
      plans.innerHTML = stripOriginal;
      plans.removeAttribute("data-ab-applied");
    }
    stripOriginal = null;
  }

  function applyA() {
    setArm("A");
    restoreStrip();
    var hidden = qsa("[data-ab-hidden]");
    for (var i = 0; i < hidden.length; i++) {
      hidden[i].removeAttribute("data-ab-hidden");
      hidden[i].style.display = "";
    }
  }

  function hideCompare() {
    var nodes = qsa('[aria-labelledby="compare-plans"], .pricing-compare');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].setAttribute("data-ab-hidden", "1");
      nodes[i].style.display = "none";
    }
    var headings = qsa("h2, h3");
    for (var j = 0; j < headings.length; j++) {
      if (/^\s*compare plans\s*$/i.test(headings[j].textContent || "")) {
        var sec = headings[j].closest ? headings[j].closest("section") : null;
        if (sec) {
          sec.setAttribute("data-ab-hidden", "1");
          sec.style.display = "none";
        }
      }
    }
  }

  function rewriteNav() {
    var links = qsa('header a.btn.btn--primary[href*="signup"]');
    for (var i = 0; i < links.length; i++) {
      setText(links[i], "Get access");
      setHref(links[i], "/signup?plan=yearly");
    }
  }

  /* Compact strip under the hero: three B plans in place of the two A plans.
     Deliberately separate from the .price-block rewrites below. */
  function rewriteStrip() {
    var plans = document.querySelector("[data-price-strip-plans]");
    if (!plans) return;
    if (stripOriginal === null) stripOriginal = plans.innerHTML;

    plans.innerHTML =
      '<a class="price-strip__plan" href="/signup?plan=quarterly">' +
        '<span class="price-strip__name">Quarterly</span>' +
        '<span class="price-strip__price"><b>$36</b></span>' +
        '<span class="price-strip__note">Billed every three months</span>' +
      '</a>' +
      '<a class="price-strip__plan" href="/signup?plan=yearly">' +
        '<span class="price-strip__tag">Usual pick</span>' +
        '<span class="price-strip__name">Yearly</span>' +
        '<span class="price-strip__price"><b>$85</b></span>' +
        '<span class="price-strip__note">Billed once a year</span>' +
      '</a>' +
      '<a class="price-strip__plan" href="/signup?plan=lifetime">' +
        '<span class="price-strip__name">Lifetime</span>' +
        '<span class="price-strip__price"><b>$169</b></span>' +
        '<span class="price-strip__note">Once</span>' +
      '</a>';
    plans.setAttribute("data-ab-applied", "B");
  }

  function rewriteHome() {
    var heroPrimary = document.querySelector(".hero__actions a.btn--primary");
    if (heroPrimary) {
      setText(heroPrimary, "Get yearly access");
      setHref(heroPrimary, "/signup?plan=yearly");
    }

    var micro = document.querySelector(".hero__micro");
    if (micro) setText(micro, "Pay once a year, $85. Or 12 free calls, no card.");

    var price = document.querySelector(".price-block__price");
    if (price) {
      price.innerHTML = "<b>$7</b><span>/month</span>";
    }

    var note = document.querySelector(".price-block__note");
    if (note) setText(note, "Yearly. Unlimited tool calls, all five tools, billed $85 once a year.");

    var actions = document.querySelector(".price-block__actions");
    if (actions) {
      var primary = actions.querySelector("a.btn--primary, a.btn");
      if (primary) {
        setText(primary, "Get yearly access");
        setHref(primary, "/signup?plan=yearly");
      }
    }

    var links = document.querySelector(".price-block__links");
    if (links) {
      var anchors = qsa("a", links);
      for (var i = 0; i < anchors.length; i++) {
        if (/lifetime/i.test(anchors[i].textContent || "") || /plan=lifetime/i.test(anchors[i].getAttribute("href") || "")) {
          setText(anchors[i], "Lifetime: $169 once");
          setHref(anchors[i], "/signup?plan=lifetime");
          break;
        }
      }
    }

    var lineB = document.querySelector(".price-line b");
    if (lineB) setText(lineB, "From $7/mo");

    rewriteStrip();
  }

  function rewriteClosing() {
    var btns = qsa('a.btn[href*="plan=starter"]');
    for (var i = 0; i < btns.length; i++) {
      if (/start 3-day free trial/i.test(btns[i].textContent || "")) {
        setText(btns[i], "Get yearly access");
        setHref(btns[i], "/signup?plan=yearly");
      }
    }
    var smalls = qsa("small, .small, p");
    for (var j = 0; j < smalls.length; j++) {
      var t = smalls[j].textContent || "";
      if (/3-day free trial/i.test(t) && /cancel before day 3/i.test(t)) {
        setText(smalls[j], "Pay once a year, $85. Or 12 free calls, no card.");
      }
    }
  }

  function buildPlanpickOpt(value, name, meta, checked) {
    var label = document.createElement("label");
    label.className = "planpick__opt";
    var input = document.createElement("input");
    input.type = "radio";
    input.name = "plan";
    input.value = value;
    if (checked) input.checked = true;
    var nameEl = document.createElement("span");
    nameEl.className = "planpick__name";
    nameEl.textContent = name;
    var metaEl = document.createElement("span");
    metaEl.className = "planpick__meta";
    if (meta.indexOf("<") !== -1) metaEl.innerHTML = meta; else metaEl.textContent = meta;
    label.appendChild(input);
    label.appendChild(nameEl);
    label.appendChild(metaEl);
    return label;
  }

  function rewritePricingPicker() {
    var pick = document.getElementById("plan-pick");
    if (!pick) return;

    var selected = planFromQuery() || "yearly";

    var container = pick.querySelector(".planpick") || pick;
    var existing = qsa("label.planpick__opt", container);
    var parent = existing.length ? existing[0].parentNode : container;
    for (var i = 0; i < existing.length; i++) {
      if (existing[i].parentNode) existing[i].parentNode.removeChild(existing[i]);
    }

    var opts = [
      buildPlanpickOpt("quarterly", "Quarterly", "<b>$12/month</b> Billed quarterly for $36", selected === "quarterly"),
      buildPlanpickOpt("yearly", "Yearly", "<b>$7/month</b> Billed yearly for $85", selected === "yearly"),
      buildPlanpickOpt("lifetime", "Lifetime", "<b>$169 once</b> Billed once", selected === "lifetime")
    ];
    for (var k = 0; k < opts.length; k++) parent.appendChild(opts[k]);

    var cta = document.getElementById("plan-cta");
    if (cta) {
      setText(cta, PLAN_LABELS[selected] || PLAN_LABELS.yearly);
      setHref(cta, PLAN_HREFS[selected] || PLAN_HREFS.yearly);
    }

    var noscriptLinks = qsa("noscript a, .plan-pick noscript a, #plan-pick noscript a");
    for (var n = 0; n < noscriptLinks.length; n++) {
      var href = noscriptLinks[n].getAttribute("href") || "";
      if (/plan=starter|plan=pro/i.test(href)) {
        setHref(noscriptLinks[n], "/signup?plan=yearly");
        setText(noscriptLinks[n], "Get yearly access");
      }
    }

    var terms = pick.querySelector(".plan-pick__terms") || document.querySelector(".plan-pick__terms");
    if (terms) setText(terms, TERMS_TEXT);

    var radios = qsa('input[type="radio"][name="plan"]', parent);
    for (var r = 0; r < radios.length; r++) {
      radios[r].addEventListener("change", function (ev) {
        var val = ev.target && ev.target.value;
        if (!val) return;
        var c = document.getElementById("plan-cta");
        if (c) {
          setText(c, PLAN_LABELS[val] || PLAN_LABELS.yearly);
          setHref(c, PLAN_HREFS[val] || PLAN_HREFS.yearly);
        }
      });
    }

    var ledes = qsa("p.lede");
    for (var L = 0; L < ledes.length; L++) {
      if (/Starter is preselected/i.test(ledes[L].textContent || "")) {
        setText(ledes[L], "Same server, same five tools on every plan. Yearly is preselected — change it if you like.");
      }
    }
    var displays = qsa("h2.display");
    for (var d = 0; d < displays.length; d++) {
      if (/Try it free, or pick a plan/i.test(displays[d].textContent || "")) {
        setText(displays[d], "Pick a plan, or try it free.");
      }
    }
    var faqs = qsa(".answer p, details p");
    for (var f = 0; f < faqs.length; f++) {
      var ft = faqs[f].textContent || "";
      if (/3-day/i.test(ft) && /\$7\.99/.test(ft)) {
        setText(faqs[f], "Not to try it. A free account gets 12 tool calls in total, with no card. After that, Yearly is $85 a year ($7/month) and Quarterly is $36 every three months, both charged at checkout with no free trial. Lifetime is $169 once.");
      }
    }
  }

  function rewriteSignup() {
    if (!/\/signup/.test(location.pathname)) return;
    var fieldset = document.querySelector("fieldset.planpick");
    if (!fieldset) return;

    var selected = planFromQuery() || "yearly";

    var existing = qsa("label.planpick__opt", fieldset);
    var parent = existing.length ? existing[0].parentNode : fieldset;
    for (var i = 0; i < existing.length; i++) {
      if (existing[i].parentNode) existing[i].parentNode.removeChild(existing[i]);
    }

    var opts = [
      buildPlanpickOpt("quarterly", "Quarterly", "<b>$12/month</b> Billed quarterly for $36", selected === "quarterly"),
      buildPlanpickOpt("yearly", "Yearly", "<b>$7/month</b> Billed yearly for $85", selected === "yearly"),
      buildPlanpickOpt("lifetime", "Lifetime", "<b>$169 once</b> Billed once", selected === "lifetime"),
      buildPlanpickOpt("free", "Free", "<b>12 tool calls</b> no card", selected === "free")
    ];
    for (var k = 0; k < opts.length; k++) parent.appendChild(opts[k]);

        var oauth = qsa('a[href*="/api/auth/google"], a[href*="/api/auth/github"]');
    for (var o = 0; o < oauth.length; o++) {
      var href = oauth[o].getAttribute("href") || "";
      if (/plan=/.test(href)) {
        oauth[o].setAttribute("href", href.replace(/plan=[a-z]+/i, "plan=" + selected));
      } else {
        oauth[o].setAttribute("href", href + (href.indexOf("?") >= 0 ? "&" : "?") + "plan=" + selected);
      }
    }

    var title = document.querySelector(".split__title");
    if (title) setText(title, "Pick a plan, then continue.");
    var lede = document.querySelector(".split__aside .lede") || document.querySelector(".split__body .lede");
    if (lede) {
      setText(lede, "Yearly is $85 a year ($7/month). Quarterly is $36 every three months. Lifetime is $169 once. No free trial — you pay at checkout. Or use 12 free tool calls with no card.");
    }
    var foot = document.querySelector(".split__foot");
    if (foot) {
      setText(foot, "Free needs no card. Paid plans are charged at checkout; cancel a recurring plan any time from your account.");
    }
  }

  function applyB() {
    if (applied) return;
    applied = true;
    setArm("B");
    rewriteNav();
    rewriteHome();
    rewriteClosing();
    rewritePricingPicker();
    rewriteSignup();
    hideCompare();
  }

  function decide(arm, flag) {
    if (flag === false || flag === "off" || arm === "A" || !arm) {
      applyA();
      return;
    }
    if (arm === "B") {
      applyB();
    } else {
      applyA();
    }
  }

  function boot() {
    var arm = readCookie(ARM_COOKIE);
    if (arm === "A" || arm === "B") setArm(arm);

    var controller = null;
    var timer = null;
    var done = false;

    function finish(serverArm, flag) {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      if (serverArm === "A" || serverArm === "B") {
        setArm(serverArm);
        if (readCookie(ARM_COOKIE) !== serverArm) writeCookie(ARM_COOKIE, serverArm);
      }
      decide(serverArm || arm, flag);
    }

    try {
      controller = new AbortController();
      timer = setTimeout(function () {
        try { controller.abort(); } catch (e) {}
        finish(null, false);
      }, TIMEOUT_MS);

      fetch("/api/exp/pricing", {
        method: "GET",
        credentials: "same-origin",
        headers: { Accept: "application/json" },
        signal: controller.signal
      })
        .then(function (res) {
          if (!res.ok) throw new Error("bad status");
          return res.json();
        })
        .then(function (data) {
          var serverArm = data && data.arm;
          var flag = data && data.flag;
          if (serverArm === "A" || serverArm === "B") {
            if (readCookie(ARM_COOKIE) !== serverArm) writeCookie(ARM_COOKIE, serverArm);
          }
          finish(serverArm, flag);
        })
        .catch(function () {
          finish(null, false);
        });
    } catch (e) {
      finish(null, false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
