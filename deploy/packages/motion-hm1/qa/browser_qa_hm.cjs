// Browser QA of the home_motion_ab pages against the local staged stack (nginx :18090 + account service).
const puppeteer = require('/workspace/uizze-videos/node_modules/puppeteer-core');
const BASE = 'http://127.0.0.1:18090';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0;
const check = (label, ok, detail) => { console.log((ok ? 'PASS ' : 'FAIL ') + label + (detail ? '  ' + detail : '')); if (!ok) fails++; };
async function page(b, {w = 1440, mobile = false, reduce = false, js = true, country} = {}) {
  const p = await b.newPage();
  await p.setViewport(mobile ? {width: w, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true} : {width: w, height: 900});
  if (country) await p.setExtraHTTPHeaders({'CF-IPCountry': country});
  if (reduce) await p.emulateMediaFeatures([{name: 'prefers-reduced-motion', value: 'reduce'}]);
  if (!js) await p.setJavaScriptEnabled(false);
  p._reqs = []; p._errs = [];
  p.on('request', r => p._reqs.push(r.url()));
  p.on('pageerror', e => p._errs.push('pageerror ' + e.message));
  p.on('requestfailed', r => { const u = r.url(); if (!/fonts|posthog/.test(u)) p._errs.push('requestfailed ' + u); });
  p.on('response', r => { if (r.status() >= 400 && !/favicon|\/api\/auth\/session/.test(r.url())) p._errs.push(r.status() + ' ' + r.url()); });
  return p;
}
const reqs = (p, re) => p._reqs.filter(u => re.test(u));
async function scrollTo(p, sel, off = -100) { await p.evaluate((s, o) => { const e = document.querySelector(s); window.scrollTo(0, e.getBoundingClientRect().top + scrollY + o); }, sel, off); }
(async () => {
  const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});

  console.log('-- motion arm, desktop: lazy start, live preview, chips, Pro clips');
  let p = await page(b);
  await p.goto(BASE + '/?qa_hm=motion&qa_trial=trial3d', {waitUntil: 'load'}); await sleep(1500);
  check('first paint: no iframe, no video in the page', await p.evaluate(() => !document.querySelector('#motion iframe, #motion video')));
  check('first paint: no /api/motion/code, no clip, no poster fetched yet', reqs(p, /api\/motion\/code|motion\/clips|motion\/posters/).length === 0, reqs(p, /api\/motion|motion\//).join(' '));
  check('Motion nav link present and points at /motion', await p.evaluate(() => { const a = [...document.querySelectorAll('.nav a')].find(x => x.textContent.trim() === 'Motion'); return !!a && a.getAttribute('href') === '/motion'; }));
  await scrollTo(p, '#motion'); await sleep(2500);
  check('near the section: the live Card Fan iframe appears (sandboxed, same origin srcdoc)', await p.evaluate(() => { const f = document.querySelector('#hmo-b-view iframe'); return !!f && f.getAttribute('sandbox') === 'allow-scripts' && f.srcdoc.length > 500; }));
  check('exactly one /api/motion/code request, for card-fan', reqs(p, /api\/motion\/code/).length === 1 && /id=card-fan/.test(reqs(p, /api\/motion\/code/)[0]), reqs(p, /api\/motion\/code/).join(' '));
  check('live preview animates (iframe content rendered)', await p.evaluate(() => { const f = document.querySelector('#hmo-b-view iframe'); return f.getBoundingClientRect().height > 300; }));
  await p.click('.hmo-chip[data-cat="Text Effects"]'); await sleep(2500);
  check('chip Text Effects: pressed, list swapped, stage shows the free sampler live', await p.evaluate(() => document.querySelector('.hmo-chip[data-cat="Text Effects"]').getAttribute('aria-pressed') === 'true' && document.querySelector('.hmo-chip[data-cat="3D Cards"]').getAttribute('aria-pressed') === 'false' && !document.querySelector('.hmo-b__list[data-cat="Text Effects"]').hidden && document.querySelector('.hmo-b__list[data-cat="3D Cards"]').hidden && document.getElementById('hmo-b-name').textContent === 'Split Flap' && !!document.querySelector('#hmo-b-view iframe')));
  const pro = await p.evaluate(() => [...document.querySelectorAll('.hmo-b__list:not([hidden]) .hmo-b__item')].map(x => x.getAttribute('data-id') + ':' + x.getAttribute('data-free')));
  check('list: first item free, other five marked Pro', pro.length === 6 && pro[0].endsWith(':1') && pro.slice(1).every(x => x.endsWith(':0')), pro.join(','));
  await p.click('.hmo-b__list:not([hidden]) .hmo-b__item[data-free="0"]'); await sleep(2500);
  const vid = await p.evaluate(() => { const v = document.querySelector('#hmo-b-view video'); return v ? {src: v.src, paused: v.paused, muted: v.muted, loop: v.loop, rs: v.readyState, hint: document.getElementById('hmo-b-hint').textContent, iframes: document.querySelectorAll('#hmo-b-view iframe').length} : null; });
  check('Pro item: looping muted clip plays, no iframe, hint says full code needs Pro', !!vid && /\/assets\/motion\/clips\/.+\.mp4$/.test(vid.src) && !vid.paused && vid.muted && vid.loop && vid.iframes === 0 && /Pro/.test(vid.hint), JSON.stringify(vid));
  check('Pro item never requested its code', reqs(p, /api\/motion\/code/).every(u => /id=(card-fan|split-flap)&/.test(u)), reqs(p, /api\/motion\/code/).join(' '));
  await p.click('.hmo-chip[data-cat="Buttons & Nav"]'); await sleep(2200);
  check('chip Buttons & Nav -> Magnify Dock live', await p.evaluate(() => document.getElementById('hmo-b-name').textContent === 'Magnify Dock' && !!document.querySelector('#hmo-b-view iframe') && !document.querySelector('#hmo-b-view video')));
  check('Open the Motion gallery links to /motion', await p.evaluate(() => document.querySelector('.hmo-b__cta a').getAttribute('href') === '/motion'));
  check('no page errors or failed requests', p._errs.length === 0, p._errs.slice(0, 4).join(' | '));
  await p.close();

  console.log('-- Pro option in the price block');
  p = await page(b, {country: 'IN'});
  await p.goto(BASE + '/?qa_hm=motion&qa_trial=trial3d', {waitUntil: 'load'}); await sleep(2500);
  let pr = await p.evaluate(() => { const c = document.querySelector('.hmo-plan--pro'); return {txt: c.innerText, href: c.querySelector('a.btn').getAttribute('href'), monthly: document.querySelector('.hmo-plan:not(.hmo-plan--pro)').innerText}; });
  check('INR: Pro and Monthly in local currency, Pro = 2 x Monthly list', /\u20b9718\.40/.test(pr.txt) && /\u20b9898/.test(pr.txt) && /\u20b9359\.20/.test(pr.monthly) && /\u20b9449/.test(pr.monthly), pr.txt.replace(/\n/g, ' | '));
  check('Pro CTA goes to /signup?plan=pro', pr.href === '/signup?plan=pro');
  check('Pro card has no trial wording', !/trial/i.test(pr.txt));
  check('Monthly keeps the trial wording in trial3d', /Start 3-day free trial/.test(pr.monthly));
  await p.close();
  p = await page(b);
  await p.goto(BASE + '/?qa_hm=motion&qa_trial=notrial', {waitUntil: 'load'}); await sleep(2000);
  pr = await p.evaluate(() => ({m: document.querySelector('.hmo-plan:not(.hmo-plan--pro)').innerText, p: document.querySelector('.hmo-plan--pro').innerText, body: document.body.innerText}));
  check('USD notrial: Monthly says Subscribe now, Pro $15.99 struck $19.99, no trial wording on the page', /Subscribe now/.test(pr.m) && /\$15\.99/.test(pr.p) && /\$19\.99/.test(pr.p) && !/3-day|free trial|card required/i.test(pr.body.replace(/frames its free trial|frame a free trial|explains its free trial|paywall trial|trial countdowns|trial, gating|frames the trial/gi, '')), '');
  await p.close();
  p = await page(b);
  await p.goto(BASE + '/signup?plan=pro', {waitUntil: 'load'}); await sleep(800);
  const sg = await p.evaluate(() => { const r = document.querySelector('input[name=plan][value=pro]'); const l = r && r.closest('label'); return {checked: !!r && r.checked, shown: !!l && !l.hidden && l.getBoundingClientRect().height > 0, links: [...document.querySelectorAll('a[href^="/api/auth/"]')].map(a => a.getAttribute('href')), tick: [...document.querySelectorAll('input[name=plan]:checked')].map(x => x.value)}; });
  check('/signup?plan=pro: Pro option visible and ticked, OAuth links carry plan=pro', sg.checked && sg.shown && sg.links.length >= 2 && sg.links.every(h => /plan=pro/.test(h)) && sg.tick.join() === 'pro', JSON.stringify(sg));
  await p.close();
  p = await page(b);
  await p.goto(BASE + '/signup', {waitUntil: 'load'}); await sleep(600);
  const sg2 = await p.evaluate(() => { const r = document.querySelector('input[name=plan][value=pro]'); return {proShown: r.closest('label').getBoundingClientRect().height > 0, tick: [...document.querySelectorAll('input[name=plan]:checked')].map(x => x.value), links: [...document.querySelectorAll('a[href^="/api/auth/"]')].map(a => a.getAttribute('href'))}; });
  check('/signup (no plan): unchanged for everyone else, Pro option hidden, Monthly ticked', !sg2.proShown && sg2.tick.join() === 'starter' && sg2.links.every(h => /plan=starter/.test(h)), JSON.stringify(sg2));
  await p.close();

  console.log('-- reduced motion: nothing auto-plays');
  p = await page(b, {reduce: true});
  await p.goto(BASE + '/?qa_hm=motion', {waitUntil: 'load'}); await scrollTo(p, '#motion'); await sleep(2500);
  check('reduced motion: no iframe, no video, Play button visible, poster shown', await p.evaluate(() => !document.querySelector('#hmo-b-view iframe, #hmo-b-view video') && !document.getElementById('hmo-b-play').hidden && document.querySelector('#hmo-b-view img').complete));
  check('reduced motion: no /api/motion/code fetched', reqs(p, /api\/motion\/code/).length === 0);
  await p.click('#hmo-b-play'); await sleep(2500);
  check('reduced motion: Play starts the live preview', await p.evaluate(() => !!document.querySelector('#hmo-b-view iframe') && document.getElementById('hmo-b-play').hidden));
  await p.click('.hmo-chip[data-cat="Backgrounds"]'); await sleep(1200);
  check('reduced motion: choosing a chip shows the poster, still no autoplay', await p.evaluate(() => !document.querySelector('#hmo-b-view iframe, #hmo-b-view video') && document.getElementById('hmo-b-name').textContent === 'Mesh Gradient'));
  await p.close();

  console.log('-- no JavaScript');
  p = await page(b, {js: false});
  await p.goto(BASE + '/?qa_hm=motion', {waitUntil: 'load'}); await sleep(800);
  check('no-JS: section, poster, first list and gallery link render; chips hidden', await p.evaluate(() => { const c = document.querySelector('.hmo-chips'); return !!document.querySelector('#motion h2') && getComputedStyle(c).display === 'none' && document.querySelector('#hmo-b-view img').getAttribute('src').includes('card-fan') && !document.querySelector('.hmo-b__list').hidden && document.querySelector('.hmo-b__cta a').getAttribute('href') === '/motion'; }));
  await p.close();

  console.log('-- control arm is the current page');
  p = await page(b);
  await p.goto(BASE + '/?qa_hm=control&qa_trial=trial3d', {waitUntil: 'load'}); await sleep(1500);
  check('control: no Motion section, no hm assets requested, one price card, Motion nav link present', await p.evaluate(() => !document.querySelector('#motion') && !document.querySelector('.hmo-plan') && [...document.querySelectorAll('.nav a')].some(x => x.textContent.trim() === 'Motion')) && reqs(p, /home-motion/).length === 0);
  await p.close();

  console.log('-- layout: no horizontal overflow, nav links on one line');
  for (const [arm, q] of [['motion', ''], ['control', ''], ['motion', '&qa_trial=notrial'], ['motion', '&ab=home_a1'], ['control', '&ab=home_a1']]) {
    for (const [w, mob] of [[390, true], [360, true], [768, false], [1440, false]]) {
      p = await page(b, {w, mobile: mob});
      await p.goto(BASE + '/?qa_hm=' + arm + q, {waitUntil: 'load'}); await sleep(900);
      const o = await p.evaluate(() => ({sw: document.documentElement.scrollWidth, iw: innerWidth}));
      check('no horizontal overflow: ' + arm + q + ' @' + w, o.sw <= o.iw + 1, JSON.stringify(o));
      await p.close();
    }
  }
  for (const w of [920, 1024, 1100, 1280, 1440]) {
    p = await page(b, {w});
    await p.goto(BASE + '/?qa_hm=motion', {waitUntil: 'load'}); await sleep(600);
    const bad = await p.evaluate(() => [...document.querySelectorAll('.nav > a')].filter(a => { const r = document.createRange(); r.selectNodeContents(a); return r.getClientRects().length > 1; }).map(a => a.textContent));
    const hh = await p.evaluate(() => document.querySelector('.header').getBoundingClientRect().height);
    check('nav links single-line @' + w + ' (header ' + Math.round(hh) + 'px)', bad.length === 0, bad.join(','));
    await p.close();
  }
  console.log('-- other pages');
  for (const path of ['/pricing', '/motion', '/docs', '/examples']) {
    p = await page(b);
    await p.goto(BASE + path, {waitUntil: 'load'}); await sleep(700);
    check(path + ': Motion nav link, no errors', await p.evaluate(() => [...document.querySelectorAll('.nav a')].some(x => x.textContent.trim() === 'Motion')) && p._errs.length === 0, p._errs.slice(0, 3).join(' | '));
    await p.close();
  }
  await b.close();
  console.log(fails ? ('\n' + fails + ' failed') : '\nall passed'); process.exit(fails ? 1 : 0);
})();
