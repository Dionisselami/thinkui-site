const p=require('puppeteer-core');const fs=require('fs');
const pairs={dashboard:['dash','Dashboard — “Build a SaaS analytics dashboard for a subscription business.”'],landing:['land','Landing hero — “Build a landing page hero for an invoicing app for freelancers.”'],settings:['set','Settings — “Build an account settings page for an invoicing app.”'],pricing:['price','Pricing — “Build a pricing page with three plans for an invoicing app.”']};
(async()=>{
 const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files','--force-color-profile=srgb']});
 for(const [n,[s,t]] of Object.entries(pairs)){
  const pg=await b.newPage();
  await pg.setViewport({width:900,height:980,deviceScaleFactor:2});
  const html=`<!doctype html><html><head><style>
    *{box-sizing:border-box;margin:0;padding:0}
    html,body{width:900px;height:980px;background:#141414;font-family:'Instrument Sans',system-ui,sans-serif;color:#f7f7f7;overflow:hidden}
    .l{position:absolute;top:28px;font-size:18px;font-weight:600;display:flex;gap:10px;align-items:center}
    .l i{width:9px;height:9px;border-radius:50%}
    .c{position:absolute;top:68px;width:390px;height:844px;border-radius:22px;border:1px solid rgba(255,255,255,.14);overflow:hidden;background:#000;box-shadow:0 20px 50px rgba(0,0,0,.4)}
    .c img{width:390px;height:844px;display:block}
    .t{position:absolute;bottom:24px;left:40px;right:40px;font-size:14px;color:#b8b5b0;text-align:center}
  </style></head><body>
    <div class="l" style="left:40px"><i style="background:#f19b8c"></i>Without ThinkUI</div>
    <div class="l" style="left:470px"><i style="background:#8fd3ae"></i>With ThinkUI</div>
    <div class="c" style="left:40px"><img src="file://${__dirname}/out/${n}-before-m.webp"></div>
    <div class="c" style="left:470px"><img src="file://${__dirname}/out/${n}-after-m.webp"></div>
    <div class="t">${t}</div>
  </body></html>`;
  fs.writeFileSync('src/_preview-m.html',html);
  await pg.goto('file://'+__dirname+'/src/_preview-m.html');
  await pg.evaluate(()=>document.fonts.ready);
  await new Promise(r=>setTimeout(r,400));
  await pg.screenshot({path:`out/preview-${n}-m.png`});
  await pg.close();
 }
 await b.close();
})();
