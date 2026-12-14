const puppeteer = require('/workspace/uizze-videos/node_modules/puppeteer-core');
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const b = await puppeteer.launch({executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox']});
  const p = await b.newPage(); await p.setViewport({width: 1440, height: 900});
  await p.goto('https://thinkui.xyz/signup?plan=pro', {waitUntil: 'load'}); await sleep(1000);
  console.log('signup?plan=pro', JSON.stringify(await p.evaluate(() => { const r = document.querySelector('input[name=plan][value=pro]'); const l = r && r.closest('label'); return {proTicked: !!r && r.checked, proVisible: !!l && l.getBoundingClientRect().height > 0, ticked: [...document.querySelectorAll('input[name=plan]:checked')].map(x => x.value), links: [...document.querySelectorAll('a[href^="/api/auth/"]')].map(a => a.getAttribute('href'))}; })));
  await p.goto('https://thinkui.xyz/signup', {waitUntil: 'load'}); await sleep(800);
  console.log('signup (plain)', JSON.stringify(await p.evaluate(() => ({proVisible: document.querySelector('input[name=plan][value=pro]').closest('label').getBoundingClientRect().height > 0, ticked: [...document.querySelectorAll('input[name=plan]:checked')].map(x => x.value), links: [...document.querySelectorAll('a[href^="/api/auth/"]')].map(a => a.getAttribute('href'))}))));
  for (const [url, label] of [['https://thinkui.xyz/pricing', '/pricing'], ['https://thinkui.xyz/motion', '/motion'], ['https://thinkui.xyz/?qa_hm=motion&qa_trial=trial3d', 'home motion arm'], ['https://thinkui.xyz/?qa_hm=motion&qa_trial=notrial', 'home motion arm notrial']]) {
    await p.goto(url, {waitUntil: 'load'}); await sleep(2500);
    const o = await p.evaluate(() => [...document.querySelectorAll('a')].filter(a => /plan=pro/.test(a.getAttribute('href') || '') || /get pro/i.test(a.textContent)).map(a => (a.textContent.trim().replace(/\s+/g, ' ')) + ' -> ' + a.getAttribute('href')));
    console.log(label, JSON.stringify([...new Set(o)]));
  }
  // follow a Get Pro click from /pricing and /motion
  for (const path of ['/pricing', '/motion']) {
    await p.goto('https://thinkui.xyz' + path, {waitUntil: 'load'}); await sleep(2000);
    const clicked = await p.evaluate(() => { const a = [...document.querySelectorAll('a')].find(a => /plan=pro/.test(a.getAttribute('href') || '')); if (!a) return null; a.click(); return a.getAttribute('href'); });
    await sleep(2500);
    console.log('click on ' + path, clicked, '->', p.url().replace('https://thinkui.xyz', ''), JSON.stringify(await p.evaluate(() => [...document.querySelectorAll('input[name=plan]:checked')].map(x => x.value).concat([...document.querySelectorAll('a[href^="/api/auth/"]')].slice(0,1).map(a => a.getAttribute('href'))))));
  }
  await b.close();
})();
