/* Email sign-in for /signup and /login (2026).

   Visitors inside X, Threads and Instagram's in-app browsers cannot get through
   Google's OAuth screen. This script powers the email block that lets them sign up
   or sign in with an address instead: a 6-digit code or a magic link, with the
   ?plan= choice carried through to checkout exactly like the Google/GitHub links.

   The block ships hidden. On load we ask /api/auth/methods whether email sign-in is
   enabled; only when the answer is {"email": true} do we un-hide .emailauth and
   wire anything up.

   Defensive like signin.js: any failure leaves the page exactly as it was served. */
(function () {
  "use strict";
  var doc = document;
  var PLANS = ["free", "starter", "pro", "lifetime"];

  var root = null, startForm = null, codeForm = null;
  var msgEl = null, emailSlot = null, backLink = null;
  var challenge = "";

  /* ---------- helpers ---------- */

  function param(name) {
    var out = "";
    try {
      if (window.URLSearchParams) {
        out = new URLSearchParams(location.search).get(name) || "";
      } else {
        var m = new RegExp("[?&]" + name + "=([^&]*)").exec(location.search || "");
        out = m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : "";
      }
    } catch (e) { out = ""; }
    return out;
  }

  function validPlan(p) {
    p = String(p || "").toLowerCase();
    return PLANS.indexOf(p) === -1 ? "" : p;
  }

  /* Same rule as signin.js: the ticked plan wins, otherwise ?plan= from the URL. */
  function currentPlan() {
    var picked = doc.querySelector('.planpick input[name="plan"]:checked');
    if (picked) return validPlan(picked.value);
    return validPlan(param("plan"));
  }

  function show(el, on) { if (el) el.hidden = !on; }

  /* The message paragraph sits above the forms; empty means hidden. */
  function say(text) {
    if (!msgEl) return;
    msgEl.textContent = text || "";
    msgEl.hidden = !text;
  }

  function busy(btn, on) {
    if (!btn) return;
    btn.disabled = !!on;
    if (on) btn.setAttribute("aria-busy", "true");
    else btn.removeAttribute("aria-busy");
  }

  function submitBtn(form) {
    if (!form) return null;
    return form.querySelector('button[type="submit"]') || form.querySelector("button");
  }

  function post(url, body) {
    return fetch(url, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(body)
    }).then(function (res) {
      return res.json().then(function (data) {
        return { status: res.status, ok: res.ok, data: data || {} };
      }, function () {
        return { status: res.status, ok: res.ok, data: {} };
      });
    });
  }

  /* textContent, never innerHTML: the address is visitor input. */
  function setEmail(email) { if (emailSlot) emailSlot.textContent = email; }

  function emailInput() {
    return startForm ? startForm.querySelector('input[name="email"]') : null;
  }

  function codeInput() {
    return codeForm ? codeForm.querySelector('input[name="code"]') : null;
  }

  function focus(el) {
    if (!el) return;
    try { el.focus(); } catch (e) { /* not focusable yet */ }
  }

  /* Back to step 1. Leaves the message alone; callers set it afterwards. */
  function resetToStart() {
    challenge = "";
    var ci = codeInput();
    if (ci) ci.value = "";
    show(codeForm, false);
    show(startForm, true);
    focus(emailInput());
  }

  /* ---------- step 1: ask for the address ---------- */

  function onStart(ev) {
    ev.preventDefault();
    var input = emailInput();
    var email = input ? String(input.value || "").replace(/^\s+|\s+$/g, "") : "";
    if (!email) { focus(input); return; }

    var btn = submitBtn(startForm);
    say("");
    busy(btn, true);

    post("/api/auth/email", { email: email, plan: currentPlan() }).then(function (r) {
      busy(btn, false);
      var data = r.data || {};

      if (r.ok && data.ok === true && data.challenge) {
        challenge = String(data.challenge);
        setEmail(email);
        show(startForm, false);
        show(codeForm, true);
        var ci = codeInput();
        if (ci) { ci.value = ""; focus(ci); }
        say("");
        return;
      }
      if (r.status === 429) {
        say("Too many tries. Wait a few minutes and try again.");
        return;
      }
      if (r.status === 400) {
        say("That email address can't be used. Try another one.");
        focus(input);
        return;
      }
      say("Something went wrong. Try again.");
    }, function () {
      busy(btn, false);
      say("Something went wrong. Try again.");
    });
  }

  /* ---------- step 2: the 6-digit code ---------- */

  function onCode(ev) {
    ev.preventDefault();
    var input = codeInput();
    var code = input ? String(input.value || "").replace(/\D/g, "") : "";

    if (!challenge) {
      resetToStart();
      say("That code expired. Send a new one.");
      return;
    }
    if (!code) { focus(input); return; }

    var btn = submitBtn(codeForm);
    say("");
    busy(btn, true);

    post("/api/auth/email/code", { challenge: challenge, code: code }).then(function (r) {
      busy(btn, false);
      var data = r.data || {};

      if (r.ok && data.ok === true && data.next) {
        location.assign(String(data.next));
        return;
      }
      if (data.error === "invalid_code") {
        var left = parseInt(data.tries_left, 10);
        if (isNaN(left)) left = 0;
        say("That code didn't work. Check the email and try again. (" + left + " tries left)");
        if (input) { input.value = ""; focus(input); }
        return;
      }
      if (data.error === "expired") {
        resetToStart();
        say("That code expired. Send a new one.");
        return;
      }
      if (r.status === 429) {
        say("Too many tries. Wait a few minutes and try again.");
        return;
      }
      say("Something went wrong. Try again.");
    }, function () {
      busy(btn, false);
      say("Something went wrong. Try again.");
    });
  }

  /* ---------- wiring ---------- */

  function init() {
    var blocks = doc.querySelectorAll(".emailauth");
    for (var i = 0; i < blocks.length; i++) blocks[i].hidden = false;

    var offs = doc.querySelectorAll("[data-email-off]");
    for (var j = 0; j < offs.length; j++) offs[j].hidden = true;
    var ons = doc.querySelectorAll("[data-email-on]");
    for (var k = 0; k < ons.length; k++) ons[k].hidden = false;

    root = blocks[0];
    if (!root) return;

    startForm = root.querySelector(".emailauth__start");
    codeForm = root.querySelector(".emailauth__code");
    if (!startForm || !codeForm) return;

    msgEl = root.querySelector(".emailauth__msg");
    emailSlot = codeForm.querySelector("[data-email]");
    backLink = codeForm.querySelector("[data-email-back]");

    startForm.addEventListener("submit", onStart);
    codeForm.addEventListener("submit", onCode);

    if (backLink) {
      backLink.addEventListener("click", function () {
        say("");
        resetToStart();
      });
    }

    if (param("email_link_failed") === "1") {
      say("That sign-in link was used or expired. Send a new one.");
    }
  }

  function boot() {
    try {
      if (!doc.querySelector(".emailauth") || !window.fetch) return;
      fetch("/api/auth/methods", { credentials: "same-origin" }).then(function (res) {
        return res.json();
      }).then(function (data) {
        if (!data || data.email !== true) return;
        init();
      }, function () { /* leave the block hidden */ });
    } catch (e) { /* no email block is better than a broken page */ }
  }

  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot); else boot();
})();
