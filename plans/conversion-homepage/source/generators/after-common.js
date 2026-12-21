const {ic}=require('./lib');
exports.ic=ic;
exports.months=['Dec','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov'];
exports.mrr=[29.1,31.0,32.4,33.8,35.9,37.2,39.6,41.3,43.0,44.8,45.4,48.3];
exports.prev=[24.2,26.1,27.0,28.4,30.0,31.5,33.8,35.2,36.9,38.4,39.9,44.4]; // previous-period comparison line
exports.rows=[['Amara Okafor','amara@northpier.co','Team','$49.00','Active','Nov 28','#3b82a0'],['Lukas Brandt','lukas@brandt-bau.de','Solo','$19.00','Trialing','Nov 28','#a07b3b'],['Priya Raman','priya@lattice.so','Business','$129.00','Active','Nov 27','#7a5ea8'],['Tomás Herrera','tomas@kiln.studio','Team','$49.00','Active','Nov 27','#3ba07a'],['Sofia Lindqvist','sofia@lindqvist.se','Solo','$19.00','Past due','Nov 26','#a0503b']];
exports.ini=n=>n.split(' ').map(x=>x[0]).join('');
// smooth path through points (Catmull-Rom -> cubic bezier)
exports.smooth=function(pts,t=0.18){let d=`M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;for(let i=0;i<pts.length-1;i++){const p0=pts[i-1]||pts[i],p1=pts[i],p2=pts[i+1],p3=pts[i+2]||p2;const c1=[p1[0]+(p2[0]-p0[0])*t,p1[1]+(p2[1]-p0[1])*t],c2=[p2[0]-(p3[0]-p1[0])*t,p2[1]-(p3[1]-p1[1])*t];d+=` C${c1[0].toFixed(1)},${c1[1].toFixed(1)} ${c2[0].toFixed(1)},${c2[1].toFixed(1)} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;}return d;};
exports.pageD=function(W,H,title,css,body){return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>*{box-sizing:border-box;margin:0;padding:0}html,body{width:${W}px;height:${H}px;overflow:hidden}body{-webkit-font-smoothing:antialiased}${css}</style></head><body>${body}</body></html>`;};
