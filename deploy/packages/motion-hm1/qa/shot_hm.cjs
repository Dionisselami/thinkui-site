// usage: node shot_hm.cjs <url> <outprefix> <width> <mobile 0|1> [country]
// Scrolls the page in viewport steps (lazy loads fire like for a real visitor), then saves viewport slices <out>.<i>.png + <out>.json
const puppeteer = require('/workspace/uizze-videos/node_modules/puppeteer-core');
const [,, url, out, w, mob, country] = process.argv;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
  const p = await b.newPage();
  const mobile = mob === '1';
  await p.setViewport(mobile ? {width: +w, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true} : {width: +w, height: 900});
  if (country) await p.setExtraHTTPHeaders({'CF-IPCountry': country});
  await p.goto(url, {waitUntil: 'load', timeout: 60000});
  await p.addStyleTag({content: '.header{position:absolute !important} .cursor-glow{display:none !important}'});
  await sleep(2500);
  const vh = mobile ? 844 : 900;
  let H = await p.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < H; y += Math.round(vh * 0.6)) { await p.evaluate(y => window.scrollTo(0, y), y); await sleep(500); }
  await sleep(2500);
  await p.evaluate(() => { window.scrollTo(0, 0); document.querySelectorAll('[data-reveal]').forEach(e => e.classList.add('in')); });
  await sleep(1200);
  H = await p.evaluate(() => document.body.scrollHeight);
  const dpr = mobile ? 2 : 1, shots = [];
  for (let y = 0; y < H; y += vh) {
    await p.evaluate(y => window.scrollTo(0, y), y); await sleep(1100);
    const real = await p.evaluate(() => window.scrollY);
    shots.push({y: real, buf: await p.screenshot({encoding: 'binary'})});
    if (real + vh >= H) break;
  }
  require('fs').writeFileSync(out + '.json', JSON.stringify({H, vh, dpr, w: +w, shots: shots.map(s => s.y)}));
  shots.forEach((s, i) => require('fs').writeFileSync(out + '.' + i + '.png', s.buf));
  await b.close();
})();
