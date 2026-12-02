const p=require('puppeteer-core');const fs=require('fs');const {execSync}=require('child_process');
const pairs={dashboard:['dash','Dashboard — “Build a SaaS analytics dashboard for a subscription business.”'],landing:['land','Landing hero — “Build a landing page hero for an invoicing app for freelancers.”'],settings:['set','Settings — “Build an account settings page for an invoicing app.”'],pricing:['price','Pricing — “Build a pricing page with three plans for an invoicing app.”']};
fs.mkdirSync('out',{recursive:true});
for(const [n,[s]] of Object.entries(pairs)) for(const v of ['before','after']){
 fs.copyFileSync(`png/${s}-${v}.png`,`out/${n}-${v}.png`);
 execSync(`python3 -c "from PIL import Image;Image.open('out/${n}-${v}.png').convert('RGB').save('out/${n}-${v}.webp','WEBP',quality=85,method=6)"`);}
(async()=>{const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files']});
 for(const [n,[s,t]] of Object.entries(pairs)){const pg=await b.newPage();await pg.setViewport({width:2760,height:1000,deviceScaleFactor:1});
  const html=`<html><body style="margin:0;background:#141414;font-family:'Instrument Sans';color:#f7f7f7;width:2760px;height:1000px;position:relative"><style>.l{position:absolute;top:34px;font-size:22px;font-weight:600;display:flex;gap:12px;align-items:center}.l i{width:10px;height:10px;border-radius:50%}.c{position:absolute;top:96px;width:1300px;height:812px;border-radius:14px;border:1px solid rgba(255,255,255,.14);overflow:hidden}.c img{width:100%;display:block}.t{position:absolute;bottom:28px;left:60px;font-size:17px;color:#b8b5b0}</style>
  <div class="l" style="left:60px"><i style="background:#f19b8c"></i>Without ThinkUI</div><div class="l" style="left:1400px"><i style="background:#8fd3ae"></i>With ThinkUI</div>
  <div class="c" style="left:60px"><img src="file://${__dirname}/out/${n}-before.png"></div><div class="c" style="left:1400px"><img src="file://${__dirname}/out/${n}-after.png"></div><div class="t">${t}</div></body></html>`;
  fs.writeFileSync('src/_preview.html',html);await pg.goto('file://'+__dirname+'/src/_preview.html');await pg.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,400));
  await pg.screenshot({path:`out/preview-${n}.png`});await pg.close();}
 await b.close();
 for(const n of Object.keys(pairs))execSync(`python3 -c "from PIL import Image;Image.open('out/preview-${n}.png').convert('RGB').save('out/preview-${n}.jpg',quality=88)"`);
})();
