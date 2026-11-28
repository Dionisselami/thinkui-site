const p=require('puppeteer-core');const fs=require('fs');
(async()=>{const names=process.argv.slice(2);const b=await p.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--allow-file-access-from-files','--force-color-profile=srgb']});
 fs.mkdirSync('png',{recursive:true});
 for(const n of names){const pg=await b.newPage();await pg.setViewport({width:1600,height:1000,deviceScaleFactor:2});
  await pg.goto('file://'+__dirname+'/src/'+n+'.html',{waitUntil:'load'});await pg.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,300));
  const ov=await pg.evaluate(()=>{const o=[];document.querySelectorAll('*').forEach(e=>{const r=e.getBoundingClientRect();if(r.width&&(r.right>1601||r.bottom>1001)&&!['HTML','BODY'].includes(e.tagName))o.push(e.tagName+'.'+e.className+' '+Math.round(r.right)+'x'+Math.round(r.bottom)+' '+(e.textContent||'').slice(0,20))});return o.slice(0,6)});
  if(ov.length)console.log(n,'OVERFLOW',ov);
  await pg.screenshot({path:'png/'+n+'.png'});await pg.close();}
 await b.close();})();
