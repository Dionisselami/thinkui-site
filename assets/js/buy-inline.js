/* Buy inline from the marketing pages.
 *
 * A signed-in visitor who clicks "Get Starter" on /pricing should not be sent back to
 * /signup to make an account they already have. This asks the auth service who they are,
 * and when there is a session it opens the Polar checkout as an overlay on the page.
 *
 * Signed out: use the signup link. If the embed is unavailable, use the same hosted checkout.
 */
(function () {
  var PLAN = /[?&]plan=(starter|pro|lifetime|quarterly|yearly)(?:[&#]|$)/;
  var polarQueued = false;
  var sessionOk = false;

  function loadPolar() {
    if (polarQueued) return;
    polarQueued = true;
    var s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/@polar-sh/checkout@latest/dist/embed.global.js';
    s.defer = true;
    s.setAttribute('data-polar-embed', '');
    document.head.appendChild(s);
  }

  function planOf(a) {
    var m = (a.getAttribute('href') || '').match(PLAN);
    return m ? m[1] : '';
  }

  function buy(a) {
    var plan = planOf(a);
    if (!plan) return;
    if (a.hasAttribute('aria-busy')) return;
    a.setAttribute('aria-busy', 'true');
    var error = document.getElementById('buy-error');
    if (error) error.remove();
    var body = new FormData();
    body.append('plan', plan);
    fetch('/api/billing/checkout', {
      method: 'POST',
      body: body,
      credentials: 'same-origin',
      headers: { 'Accept': 'application/json' }
    })
      .then(function (r) {
        if (r.status === 401 || (r.redirected && new URL(r.url).pathname === '/signup')) {
          return { url: '/signup?plan=' + plan };
        }
        if (r.redirected && new URL(r.url).pathname === '/account') return { url: r.url };
        if (!r.ok) throw new Error('checkout refused');
        return r.json();
      })
      .then(function (d) {
        if (!d || !d.url) throw new Error('no checkout url');
        if (d.plan && d.plan !== plan) throw new Error('wrong checkout plan');
        var url = new URL(d.url, location.origin);
        if (url.protocol !== 'https:' && url.origin !== location.origin) throw new Error('invalid checkout');
        if (url.origin === location.origin || !(window.Polar && window.Polar.EmbedCheckout)) {
          location.assign(url.href);
          return;
        }
        return Promise.resolve().then(function () {
          return window.Polar.EmbedCheckout.create(url.href, { theme: 'dark' });
        }).then(function (checkout) {
          checkout.addEventListener('success', function (event) {
            if (event && event.detail && event.detail.redirect) return;
            location.assign('/account?notice=Payment+received.+Thank+you.');
          });
        }).catch(function () { location.assign(url.href); });
      })
      .catch(function () {
        var message = document.createElement('p');
        message.id = 'buy-error';
        message.setAttribute('role', 'alert');
        message.textContent = 'Checkout could not open. Please try again.';
        a.after(message);
      }).finally(function () { a.removeAttribute('aria-busy'); });
  }

  fetch('/api/auth/session', { credentials: 'same-origin', headers: { 'Accept': 'application/json' } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (session) {
      if (!session || !session.authenticated) return;
      loadPolar();
      sessionOk = true;
    })
    .catch(function () { /* signed out or offline: leave the links alone */ });

  document.addEventListener('click', function (event) {
    if (!sessionOk) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    var el = event.target;
    while (el && el !== document && !(el.tagName === 'A' && el.getAttribute('href'))) {
      el = el.parentNode;
    }
    if (!el || el === document) return;
    if (event.defaultPrevented || el.origin !== location.origin || el.pathname !== '/signup' || !planOf(el)) return;
    event.preventDefault();
    buy(el);
  });
})();
