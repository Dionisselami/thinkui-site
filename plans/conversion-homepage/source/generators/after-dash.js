const C=require('./after-common');const {ic,months,mrr,prev,rows,ini,smooth,pageD}=C;
const fs=require('fs');
const ACC='#4fd1a5';
function chart(w,h){const pad=[14,14,26,46];const mx=50;const X=i=>pad[3]+i*(w-pad[3]-pad[1])/11;const Y=v=>pad[0]+(h-pad[0]-pad[2])*(1-v/mx);
 const pts=mrr.map((v,i)=>[X(i),Y(v)]),pp=prev.map((v,i)=>[X(i),Y(v)]);
 let g='';for(let v=0;v<=50;v+=10)g+=`<line x1="${pad[3]}" x2="${w-pad[1]}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ffffff" stroke-opacity="${v?0.06:0.14}"/><text x="${pad[3]-12}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="#6b7480" font-family="JetBrains Mono">${v?'$'+v+'k':'0'}</text>`;
 months.forEach((m,i)=>g+=`<text x="${X(i)}" y="${h-6}" text-anchor="middle" font-size="11" fill="#6b7480" font-family="JetBrains Mono">${m}</text>`);
 const d=smooth(pts),dp=smooth(pp);const lx=X(11),ly=Y(48.3);
 // bars-under for texture: net-new each month
 return `<svg width="${w}" height="${h}"><defs><linearGradient id="ga" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ACC}" stop-opacity=".28"/><stop offset="1" stop-color="${ACC}" stop-opacity="0"/></linearGradient></defs>${g}
 <path d="${d} L${X(11)},${Y(0)} L${X(0)},${Y(0)} Z" fill="url(#ga)"/>
 <path d="${dp}" fill="none" stroke="#8b95a1" stroke-width="1.4" stroke-dasharray="4 4" opacity=".7"/>
 <path d="${d}" fill="none" stroke="${ACC}" stroke-width="2.2" stroke-linecap="round"/>
 <line x1="${lx}" x2="${lx}" y1="${ly}" y2="${Y(0)}" stroke="${ACC}" stroke-opacity=".45" stroke-dasharray="2 3"/>
 <circle cx="${lx}" cy="${ly}" r="9" fill="${ACC}" fill-opacity=".16"/><circle cx="${lx}" cy="${ly}" r="4.5" fill="#0d0f11" stroke="${ACC}" stroke-width="2"/>
 <g transform="translate(${lx-186},${ly-6})"><rect width="160" height="50" rx="8" fill="#16191d" stroke="#2a2f36"/><text x="12" y="20" font-size="10.5" fill="#8b95a1" font-family="JetBrains Mono">NOV 28</text><text x="12" y="40" font-size="17" fill="#f1f3f5" font-weight="600" font-family="Instrument Sans">$48,320</text><text x="148" y="40" text-anchor="end" font-size="11.5" fill="${ACC}" font-family="JetBrains Mono">+6.4%</text></g></svg>`;}
function spark(arr,w=72,h=26){const mn=Math.min(...arr),mxv=Math.max(...arr);const pts=arr.map((v,i)=>[i*w/(arr.length-1),h-3-(v-mn)/(mxv-mn||1)*(h-6)]);return `<svg width="${w}" height="${h}"><path d="${smooth(pts)}" fill="none" stroke="${ACC}" stroke-width="1.6" stroke-linecap="round"/></svg>`;}
const st={Active:['#4fd1a5','rgba(79,209,165,.12)'],Trialing:['#9aa4b0','rgba(154,164,176,.12)'],'Past due':['#f2a35e','rgba(242,163,94,.13)']};
const nav=[['layout-dashboard','Overview','G O',1],['chart-line','Revenue','G R'],['users','Customers','G C'],['receipt-2','Subscriptions','G S'],['file-text','Reports','G P']];
const css=`
body{font-family:'Instrument Sans',sans-serif;background:#0a0b0d;color:#e8eaed;display:flex;font-size:13px;font-feature-settings:"tnum"}
.side{width:248px;background:#0d0e10;border-right:1px solid #1b1e22;padding:14px 12px;display:flex;flex-direction:column;flex:none}
.ws{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:8px;margin-bottom:12px}.ws i{width:26px;height:26px;border-radius:7px;background:linear-gradient(135deg,#4fd1a5,#2c8a6e);color:#06231a;font:700 13px 'Instrument Sans';display:grid;place-items:center;font-style:normal}
.ws b{font-weight:600;font-size:14px;display:block;line-height:1.1}.ws small{font-size:11.5px;color:#6b7480}.ws svg{margin-left:auto;color:#6b7480}
.sr{display:flex;align-items:center;gap:8px;height:32px;padding:0 10px;border:1px solid #23272d;border-radius:8px;color:#6b7480;margin-bottom:14px;background:#0a0b0d}.sr kbd{margin-left:auto;font:10.5px 'JetBrains Mono';color:#8b95a1;border:1px solid #2a2f36;border-radius:4px;padding:1px 5px}
.lab{font:500 10.5px 'JetBrains Mono';letter-spacing:.09em;color:#566069;text-transform:uppercase;padding:14px 10px 6px}
.nv{display:flex;align-items:center;gap:10px;height:32px;padding:0 10px;border-radius:7px;color:#9aa4b0;font-weight:500}.nv svg{color:#6b7480}.nv.on{background:#171a1e;color:#f1f3f5}.nv.on svg{color:${ACC}}.nv kbd{margin-left:auto;font:10px 'JetBrains Mono';color:#4a525b;letter-spacing:.06em}
.up{margin-top:auto;border:1px solid #23272d;border-radius:10px;padding:12px;background:linear-gradient(180deg,#121417,#0d0e10);margin-bottom:12px}.up b{font-weight:600;font-size:12.5px;display:block}.up small{color:#6b7480;font-size:11.5px;line-height:1.4;display:block;margin:2px 0 8px}.up div{height:4px;border-radius:2px;background:#23272d;overflow:hidden}.up div i{display:block;width:72%;height:100%;background:${ACC}}
.us{display:flex;align-items:center;gap:9px;padding:10px 8px 0;border-top:1px solid #1b1e22}.av{width:26px;height:26px;border-radius:50%;background:#2a2f36;color:#e8eaed;display:grid;place-items:center;font-size:10px;font-weight:600}
.col{flex:1;min-width:0;display:flex;flex-direction:column}
.bar{height:52px;border-bottom:1px solid #1b1e22;display:flex;align-items:center;padding:0 28px;gap:10px;color:#6b7480}.bar b{color:#e8eaed;font-weight:500}.bar .live{margin-left:auto;display:flex;align-items:center;gap:8px;font:11.5px 'JetBrains Mono';color:#8b95a1}.bar .live i{width:7px;height:7px;border-radius:50%;background:${ACC};box-shadow:0 0 0 4px rgba(79,209,165,.15)}
.stack{display:flex;margin-left:14px}.stack i{width:24px;height:24px;border-radius:50%;border:2px solid #0a0b0d;margin-left:-7px;font:600 9px 'Instrument Sans';display:grid;place-items:center;color:#fff;font-style:normal}.stack i:first-child{margin:0}
main{padding:22px 28px 0;flex:1}
.hd{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:16px}h1{font-size:26px;font-weight:600;letter-spacing:-.025em}.sub{color:#6b7480;margin-top:3px;font-size:13px}
.seg{display:flex;border:1px solid #23272d;border-radius:8px;padding:2px;background:#0d0e10}.seg span{padding:5px 12px;border-radius:6px;font:500 12px 'Instrument Sans';color:#8b95a1}.seg .on{background:#1d2126;color:#f1f3f5}
.btn{display:flex;align-items:center;gap:7px;height:32px;padding:0 12px;border-radius:8px;border:1px solid #23272d;background:#0d0e10;color:#cfd4da;font-weight:500;font-size:12.5px}.btn.p{background:#f1f3f5;color:#0a0b0d;border-color:#f1f3f5;font-weight:600}.btn kbd{font:10px 'JetBrains Mono';opacity:.55;margin-left:4px}
.pn{border:1px solid #1f2328;border-radius:12px;background:#0f1113}
.kp{display:grid;grid-template-columns:repeat(4,1fr);margin-bottom:14px}.kp>div{padding:15px 18px 14px;border-left:1px solid #1f2328}.kp>div:first-child{border:0}
.kl{font:500 10.5px 'JetBrains Mono';letter-spacing:.08em;color:#6b7480;text-transform:uppercase}.kv{display:flex;align-items:flex-end;justify-content:space-between;margin-top:8px}.kv b{font-size:30px;font-weight:600;letter-spacing:-.03em;line-height:1}
.chip{display:inline-flex;align-items:center;gap:3px;font:500 11px 'JetBrains Mono';color:${ACC};background:rgba(79,209,165,.11);border-radius:5px;padding:2px 6px;margin-top:9px}.chip.dn{color:${ACC}}
.g2{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:14px;margin-bottom:14px}
.ph{display:flex;align-items:center;justify-content:space-between;padding:13px 18px;border-bottom:1px solid #1b1e22}.ph b{font-weight:600;font-size:13.5px}.ph .m{font:11.5px 'JetBrains Mono';color:#6b7480}
.lg{display:flex;gap:16px;font:11.5px 'JetBrains Mono';color:#8b95a1}.lg i{display:inline-block;width:14px;height:2px;margin-right:7px;vertical-align:middle;background:${ACC}}.lg i.d{background:none;border-top:2px dashed #8b95a1;height:0}
.pr{display:flex;align-items:center;gap:10px;padding:0 18px;flex:1;border-top:1px solid #1b1e22}.pr i{width:9px;height:9px;border-radius:3px}
table{width:100%;border-collapse:collapse}th{text-align:left;font:500 10.5px 'JetBrains Mono';letter-spacing:.08em;text-transform:uppercase;color:#566069;padding:9px 18px;border-bottom:1px solid #1b1e22;background:#0d0e10}td{padding:0 18px;height:47px;border-bottom:1px solid #171a1e}tr:last-child td{border:0}
.who{display:flex;gap:11px;align-items:center}.who i{width:26px;height:26px;border-radius:50%;font:600 10px 'Instrument Sans';display:grid;place-items:center;color:#fff;font-style:normal}.who b{font-weight:500;display:block}.who small{color:#6b7480;font-size:11.5px}
.pill{display:inline-flex;align-items:center;gap:6px;font-weight:500;font-size:12px;padding:3px 9px;border-radius:999px}.pill i{width:6px;height:6px;border-radius:50%}
.tag{font:500 11px 'JetBrains Mono';color:#9aa4b0;border:1px solid #2a2f36;border-radius:5px;padding:2px 7px}
.mono{font-family:'JetBrains Mono';font-size:12px;color:#8b95a1}.r{text-align:right}
tr.hl td{background:#13161a}
`;
const body=`
<div class="side"><div class="ws"><i>M</i><div><b>Marlow</b><small>Production</small></div>${ic('selector',15,1.7)}</div>
<div class="sr">${ic('search',14,1.8)}Search<kbd>⌘K</kbd></div>
<div class="lab">Analytics</div>${nav.map(([i,n,k,o])=>`<div class="nv ${o?'on':''}">${ic(i,16,1.7)}${n}<kbd>${k}</kbd></div>`).join('')}
<div class="lab">Workspace</div><div class="nv">${ic('credit-card',16,1.7)}Plans<kbd>G L</kbd></div><div class="nv">${ic('settings',16,1.7)}Settings<kbd>G ,</kbd></div>
<div class="up"><b>2,184 of 2,500 seats</b><small>Subscriber limit on your plan</small><div><i></i></div></div>
<div class="us"><div class="av">NF</div><div><div style="font-weight:600">Nora Fischer</div><div style="font-size:11.5px;color:#6b7480">nora@marlow.app</div></div></div></div>
<div class="col"><div class="bar"><span>Marlow</span><span>/</span><b>Overview</b><div class="live"><i></i>Live · updated 12s ago</div><div class="stack"><i style="background:#3b82a0">AO</i><i style="background:#7a5ea8">PR</i><i style="background:#a07b3b">LB</i></div>${ic('bell',17,1.7)}</div>
<main><div class="hd"><div><h1>Overview</h1><div class="sub">Nov 1 – Nov 28, 2026 · compared with Oct 1 – Oct 28</div></div><div style="display:flex;gap:8px"><div class="seg"><span>7D</span><span class="on">28D</span><span>90D</span><span>12M</span></div><div class="btn">${ic('filter',14,1.8)}All plans</div><div class="btn p">${ic('download',14,2)}Export<kbd>⌘E</kbd></div></div></div>
<div class="pn kp">${[['MRR','$48,320','+6.4%',[41.3,43,44.8,45.4,48.3]],['Active subscribers','2,184','+3.1%',[2040,2071,2110,2120,2184]],['Churn rate','2.1%','−0.4 pt',[2.6,2.5,2.4,2.3,2.1]],['ARPU','$22.13','+2.2%',[21.4,21.5,21.7,21.6,22.13]]].map(([l,v,d,s])=>`<div><div class="kl">${l}</div><div class="kv"><b>${v}</b>${spark(s)}</div><div class="chip">${ic(d.startsWith('−')?'arrow-down-right':'arrow-up-right',12,2.2)}${d} <span style="color:#6b7480;font-weight:400;margin-left:4px">vs Oct</span></div></div>`).join('')}</div>
<div class="g2"><div class="pn"><div class="ph"><div style="display:flex;align-items:baseline;gap:12px"><b>Monthly recurring revenue</b><span class="m">+$3,940 vs Oct</span></div><div class="lg"><span><i></i>This period</span><span><i class="d"></i>Previous</span></div></div><div style="padding:12px 14px 4px">${chart(922,262)}</div></div>
<div class="pn" style="display:flex;flex-direction:column"><div class="ph"><b>Revenue by plan</b><span class="m">$48,320</span></div>
<div style="padding:22px 18px 22px"><div style="display:flex;height:16px;border-radius:5px;overflow:hidden;gap:3px"><i style="flex:52;background:${ACC}"></i><i style="flex:31;background:#e8eaed"></i><i style="flex:17;background:#4a525b"></i></div></div>
${[['Team','52%','$25,126',ACC],['Solo','31%','$14,979','#e8eaed'],['Business','17%','$8,215','#4a525b']].map(([n,p,a,c])=>`<div class="pr"><i style="background:${c}"></i><span style="font-weight:500">${n}</span><span class="mono" style="margin-left:auto">${p}</span><span style="width:76px;text-align:right;font-weight:600">${a}</span></div>`).join('')}</div></div>
<div class="pn"><div class="ph"><b>Recent subscriptions</b><span class="m" style="display:flex;gap:6px;align-items:center">View all ${ic('arrow-up-right',13,1.8)}</span></div><table><tr><th>Customer</th><th>Plan</th><th>Status</th><th>Date</th><th class="r">Amount</th></tr>${rows.map((r,i)=>`<tr class="${i==0?'hl':''}"><td><div class="who"><i style="background:${r[6]}">${ini(r[0])}</i><div><b>${r[0]}</b><small>${r[1]}</small></div></div></td><td><span class="tag">${r[2]}</span></td><td><span class="pill" style="color:${st[r[4]][0]};background:${st[r[4]][1]}"><i style="background:${st[r[4]][0]}"></i>${r[4]}</span></td><td class="mono">${r[5]}</td><td class="r" style="font-weight:600">${r[3]}</td></tr>`).join('')}</table></div>
</main></div>`;
fs.writeFileSync('src/dash-after.html',pageD(1600,1000,'Dashboard after',css,body));
