const p=require('puppeteer-core');
(async()=>{
 const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files','--force-color-profile=srgb']});
 for (const [w,name,dsf] of [[390,'mobile',2],[1440,'desktop',2]]){
  const pg=await b.newPage();
  await pg.setViewport({width:w,height:900,deviceScaleFactor:dsf});
  await pg.goto('file://'+__dirname+'/home/home.html',{waitUntil:'load'});
  await pg.evaluate(()=>document.fonts.ready);
  await new Promise(r=>setTimeout(r,800));
  const h=await pg.evaluate(()=>document.documentElement.scrollHeight);
  console.log(name,w,h);
  const seg=3000; let i=0;
  for(let y=0;y<h;y+=seg){
    await pg.screenshot({path:'home/seg-'+name+'-'+i+'.png',clip:{x:0,y,width:w,height:Math.min(seg,h-y)},captureBeyondViewport:true});
    i++;
  }
  await pg.close();
 }
 await b.close();
})();
