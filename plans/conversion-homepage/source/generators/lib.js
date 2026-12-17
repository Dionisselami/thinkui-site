const fs=require('fs'),path=require('path');
const D=path.join(__dirname,'node_modules/@tabler/icons/icons/outline');
function ic(n,s=18,sw=1.75,extra=''){let x=fs.readFileSync(path.join(D,n+'.svg'),'utf8');
 return x.replace(/<svg[\s\S]*?>/,`<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" ${extra} style="flex:none;display:block">`).replace(/<path stroke="none"[^>]*>/,'');}
function page(title,css,body){return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>*{box-sizing:border-box;margin:0;padding:0}html,body{width:1600px;height:1000px;overflow:hidden}body{-webkit-font-smoothing:antialiased}${css}</style></head><body>${body}</body></html>`;}
function write(name,html){fs.writeFileSync(path.join(__dirname,'src',name+'.html'),html);}
module.exports={ic,page,write};
