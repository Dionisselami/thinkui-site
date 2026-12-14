// LCP / weight / requests per arm, first load, no scroll (cache disabled, fresh context each run)
const puppeteer = require('/workspace/uizze-videos/node_modules/puppeteer-core');
const BASE = 'http://127.0.0.1:18090';
const N = 7;
const med = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
(async () => {
  const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
  const out = {};
  for (const prof of [{n: 'mobile (Fast 4G, 4x CPU)', mob: true}, {n: 'desktop (Cable)', mob: false}]) {
    for (const arm of ['control', 'motion']) {
      const lcps = [], bytes = [], nreq = [], htmlB = [];
      for (let i = 0; i < N; i++) {
        const ctx = await b.createBrowserContext(); const p = await ctx.newPage();
        await p.setViewport(prof.mob ? {width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true} : {width: 1440, height: 900});
        const c = await p.createCDPSession();
        await c.send('Network.enable'); await c.send('Network.setCacheDisabled', {cacheDisabled: true});
        if (prof.mob) { await c.send('Network.emulateNetworkConditions', {offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8}); await c.send('Emulation.setCPUThrottlingRate', {rate: 4}); }
        else await c.send('Network.emulateNetworkConditions', {offline: false, latency: 28, downloadThroughput: 5 * 1024 * 1024 / 8, uploadThroughput: 1024 * 1024 / 8});
        let total = 0, n = 0; const ids = new Map();
        c.on('Network.requestWillBeSent', e => { ids.set(e.requestId, e.request.url); });
        c.on('Network.loadingFinished', e => { total += e.encodedDataLength; n++; });
        await p.evaluateOnNewDocument(() => { window.__lcp = 0; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({type: 'largest-contentful-paint', buffered: true}); });
        await p.goto(BASE + '/?qa_hm=' + arm + '&qa_trial=trial3d', {waitUntil: 'load', timeout: 60000});
        await new Promise(r => setTimeout(r, 2500));
        const l = await p.evaluate(() => window.__lcp);
        lcps.push(l); bytes.push(total); nreq.push(n);
        await ctx.close();
      }
      out[prof.n + ' / ' + arm] = {lcp_ms_median: Math.round(med(lcps)), lcp_all: lcps.map(Math.round), kb_transferred_median: +(med(bytes) / 1024).toFixed(1), requests_median: med(nreq)};
    }
  }
  await b.close();
  console.log(JSON.stringify(out, null, 1));
})();
