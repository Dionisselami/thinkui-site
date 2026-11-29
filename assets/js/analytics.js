/* One page view, no storage on ordinary visits.
 *
 * This posts to our own /api/pv rather than to PostHog: the visitor's IP and user agent
 * stay on the box, and the server sends a daily salted id instead. Nothing is written to
 * cookies or localStorage unless the visitor arrived with utm_* parameters, which is why
 * the site still needs no consent banner on an ordinary visit.
 *
 * Campaign parameters (utm_source, utm_medium, utm_campaign, utm_content, utm_term) are
 * kept first-touch in the tu_utm cookie so a later /signup click still carries them.
 * Respects Do Not Track / Global Privacy Control; sendBeacon so an immediate navigation
 * still counts.
 */
(function () {
  "use strict";

  if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.globalPrivacyControl) return;

  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];
  var COOKIE = "tu_utm";
  var MAX_AGE = 7776000; /* 90 days */
  var MAX_VALUE = 200;

  var sent = false;

  function safeDecode(v) {
    try {
      return decodeURIComponent(String(v).replace(/\+/g, " "));
    } catch (e) {
      return null;
    }
  }

  function readCookie(name) {
    var parts = document.cookie ? document.cookie.split("; ") : [];
    for (var i = 0; i < parts.length; i++) {
      var idx = parts[i].indexOf("=");
      if (idx === -1) continue;
      if (parts[i].slice(0, idx) === name) {
        return safeDecode(parts[i].slice(idx + 1));
      }
    }
    return null;
  }

  function writeCookie(name, value) {
    var secure = location.protocol === "https:" ? "; Secure" : "";
    try {
      document.cookie =
        name + "=" + encodeURIComponent(value) +
        "; Path=/; Max-Age=" + MAX_AGE + "; SameSite=Lax" + secure;
    } catch (e) { /* measurement must never break the page */ }
  }

  function isUtmKey(k) {
    for (var i = 0; i < UTM_KEYS.length; i++) {
      if (UTM_KEYS[i] === k) return true;
    }
    return false;
  }

  /* Parse a query string (with or without a leading "?") into an allowlisted utm map. */
  function parseUtm(qs) {
    var out = {};
    var q = qs || "";
    if (q.charAt(0) === "?") q = q.slice(1);
    if (!q) return out;
    var pairs = q.split("&");
    for (var i = 0; i < pairs.length; i++) {
      var pair = pairs[i];
      if (!pair) continue;
      var eq = pair.indexOf("=");
      if (eq === -1) continue;
      var key = safeDecode(pair.slice(0, eq));
      if (!key || !isUtmKey(key)) continue;
      if (Object.prototype.hasOwnProperty.call(out, key)) continue;
      var val = safeDecode(pair.slice(eq + 1));
      if (!val) continue;
      out[key] = val.slice(0, MAX_VALUE);
    }
    return out;
  }

  function hasKeys(obj) {
    for (var k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k)) return true;
    }
    return false;
  }

  function toQuery(obj) {
    var parts = [];
    for (var i = 0; i < UTM_KEYS.length; i++) {
      var k = UTM_KEYS[i];
      if (Object.prototype.hasOwnProperty.call(obj, k)) {
        parts.push(k + "=" + encodeURIComponent(obj[k]));
      }
    }
    return parts.join("&");
  }

  function send() {
    if (sent) return;
    sent = true;

    try {
      var fromUrl = parseUtm(location.search);
      var utm = fromUrl;

      if (hasKeys(fromUrl)) {
        /* First touch only: keep the first campaign this visitor arrived with. */
        if (!readCookie(COOKIE)) writeCookie(COOKIE, toQuery(fromUrl));
      } else {
        var stored = readCookie(COOKIE);
        if (stored) utm = parseUtm(stored);
      }

      var payload = { path: location.pathname, ref: document.referrer || "" };
      if (hasKeys(utm)) payload.utm = utm;

      var body = JSON.stringify(payload);
      if (navigator.sendBeacon) {
        var ok = navigator.sendBeacon("/api/pv", new Blob([body], { type: "application/json" }));
        if (ok) return;
      }
      fetch("/api/pv", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: body,
        keepalive: true
      });
    } catch (e) { /* measurement must never break the page */ }
  }

  if (document.readyState === "complete") send();
  else window.addEventListener("load", send, { once: true });
})();
