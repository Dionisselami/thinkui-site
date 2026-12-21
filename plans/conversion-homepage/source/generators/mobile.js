const {ic,write}=require('./lib');
const W=390,H=844;
function page(title,css,body){return `<!doctype html><html><head><meta charset="utf-8"><title>${title}</title><style>*{box-sizing:border-box;margin:0;padding:0}html,body{width:${W}px;height:${H}px;overflow:hidden}body{-webkit-font-smoothing:antialiased}${css}</style></head><body>${body}</body></html>`;}

const months=['Dec','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov'];
const mrr=[29.1,31.0,32.4,33.8,35.9,37.2,39.6,41.3,43.0,44.8,45.4,48.3];
const rows=[['Amara Okafor','amara@northpier.co','Team','$49.00','Active','Nov 28'],['Lukas Brandt','lukas@brandt-bau.de','Solo','$19.00','Trialing','Nov 28'],['Priya Raman','priya@lattice.so','Business','$129.00','Active','Nov 27'],['Tomás Herrera','tomas@kiln.studio','Team','$49.00','Active','Nov 27'],['Sofia Lindqvist','sofia@lindqvist.se','Solo','$19.00','Past due','Nov 26']];
const ini=n=>n.split(' ').map(x=>x[0]).join('');
const kpis=[['MRR','$48,320','+6.4%',[41.3,43,44.8,45.4,48.3],'💵','#ede9fe'],['Subscribers','2,184','+3.1%',[2040,2071,2110,2120,2184],'👥','#fce7f3'],['Churn rate','2.1%','−0.4 pt',[2.6,2.5,2.4,2.3,2.1],'📉','#dbeafe'],['ARPU','$22.13','+2.2%',[21.4,21.5,21.7,21.6,22.13],'🧾','#dcfce7']];

function spark(arr,w=56,h=18,color='#8b8b85'){const mn=Math.min(...arr),mx=Math.max(...arr);const p=arr.map((v,i)=>`${(i*w/(arr.length-1)).toFixed(1)},${(h-2-(v-mn)/(mx-mn||1)*(h-4)).toFixed(1)}`).join(' ');return `<svg width="${w}" height="${h}"><polyline points="${p}" fill="none" stroke="${color}" stroke-width="1.25" stroke-linejoin="round"/></svg>`;}

function chartB(w,h){const pad=[18,8,22,34];const mx=60;const X=i=>pad[3]+i*(w-pad[3]-pad[1])/11;const Y=v=>pad[0]+(h-pad[0]-pad[2])*(1-v/mx);
 const pts=mrr.map((v,i)=>[X(i),Y(v)]);const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
 let g='';for(let v=0;v<=60;v+=20)g+=`<line x1="${pad[3]}" x2="${w-pad[1]}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e5e7eb" stroke-dasharray="3 3"/><text x="${pad[3]-6}" y="${Y(v)+3}" text-anchor="end" font-size="9" fill="#6b7280">$${v}k</text>`;
 months.forEach((m,i)=>{if(i%2===0)g+=`<text x="${X(i)}" y="${h-4}" text-anchor="middle" font-size="9" fill="#6b7280">${m}</text>`;});
 return `<svg width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".35"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></linearGradient></defs>${g}<path d="${d} L${X(11)},${Y(0)} L${X(0)},${Y(0)} Z" fill="url(#g)"/><path d="${d}" fill="none" stroke="#7c3aed" stroke-width="2.2" stroke-linejoin="round"/>${pts.filter((_,i)=>i%2===0).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="#fff" stroke="#7c3aed" stroke-width="1.6"/>`).join('')}</svg>`;}

function chartA(w,h){const pad=[10,8,20,32];const mx=50;const X=i=>pad[3]+i*(w-pad[3]-pad[1])/11;const Y=v=>pad[0]+(h-pad[0]-pad[2])*(1-v/mx);
 const d=mrr.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ');
 let g='';for(let v=0;v<=50;v+=25)g+=`<line x1="${pad[3]}" x2="${w-pad[1]}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ecece8"/><text x="${pad[3]-6}" y="${Y(v)+3}" text-anchor="end" font-size="9" fill="#8b8b85" font-family="JetBrains Mono">${v}k</text>`;
 months.forEach((m,i)=>{if(i%2===0)g+=`<text x="${X(i)}" y="${h-4}" text-anchor="middle" font-size="9" fill="#8b8b85" font-family="JetBrains Mono">${m}</text>`;});
 const lx=X(11),ly=Y(48.3);
 return `<svg width="${w}" height="${h}"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f7b5f" stop-opacity=".12"/><stop offset="1" stop-color="#0f7b5f" stop-opacity="0"/></linearGradient></defs>${g}<path d="${d} L${X(11)},${Y(0)} L${X(0)},${Y(0)} Z" fill="url(#a)"/><path d="${d}" fill="none" stroke="#0f7b5f" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${lx}" cy="${ly}" r="3.5" fill="#fff" stroke="#0f7b5f" stroke-width="1.5"/></svg>`;}

const badgeB={Active:'background:#dcfce7;color:#15803d',Trialing:'background:#dbeafe;color:#1d4ed8','Past due':'background:#fef9c3;color:#a16207'};
const dot={Active:'#0f7b5f',Trialing:'#8a8a84','Past due':'#c2410c'};

// ---------- DASHBOARD BEFORE ----------
write('dash-before-m', page('Dashboard mobile — before',`
body{font-family:Inter,sans-serif;background:#f9fafb;color:#111827;display:flex;flex-direction:column}
.top{height:52px;background:#fff;border-bottom:1px solid #e5e7eb;display:flex;align-items:center;padding:0 14px;gap:10px;flex:none}
.top .lg{display:flex;align-items:center;gap:8px;font-weight:700;font-size:16px;margin-right:auto}
.top .lg i{width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;display:grid;place-items:center;font-style:normal;font-size:13px;font-weight:700}
main{flex:1;padding:14px 14px 8px;overflow:hidden}
h1{font-size:22px;font-weight:700}.sub{font-size:12px;color:#6b7280;margin:2px 0 12px}
.kpis{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}
.k{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:10px 12px;box-shadow:0 1px 2px rgba(0,0,0,.06)}
.k .e{font-size:16px;margin-bottom:4px}.k .l{font-size:11px;color:#6b7280}.k .v{font-size:18px;font-weight:700;margin:1px 0}.k .d{font-size:11px;color:#16a34a;font-weight:500}
.card{background:#fff;border:1px solid #e5e7eb;border-radius:14px;padding:12px 12px 8px;box-shadow:0 1px 2px rgba(0,0,0,.06);margin-bottom:10px}
.card h3{font-size:14px;font-weight:600}.card .hs{font-size:11px;color:#6b7280;margin:1px 0 6px}
.row{display:flex;align-items:center;padding:8px 0;border-top:1px solid #f3f4f6;font-size:12.5px}.row:first-of-type{border:0}
.row b{font-weight:600;display:block;font-size:13px}.row em{font-style:normal;color:#9ca3af;font-size:11px}
.bd{padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:500;margin-left:auto}
.tabs{height:58px;background:#fff;border-top:1px solid #e5e7eb;display:flex;flex:none}
.tabs>div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-size:10.5px;color:#6b7280;font-weight:500}
.tabs .on{color:#6d28d9}
`,`
<div class="top"><div class="lg"><i>M</i>Marlow</div>${ic('bell',18,1.75)}<div style="width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#a78bfa,#ec4899);color:#fff;display:grid;place-items:center;font-size:10px;font-weight:600">NF</div></div>
<main><h1>Dashboard 👋</h1><div class="sub">Welcome back, Nora! Here's what's happening with your business.</div>
<div class="kpis">${kpis.map(k=>`<div class="k"><div class="e">${k[4]}</div><div class="l">${k[0]==='Subscribers'?'Active subscribers':k[0]}</div><div class="v">${k[1]}</div><div class="d">↗ ${k[2]} from last month</div></div>`).join('')}</div>
<div class="card"><h3>Revenue Overview</h3><div class="hs">Monthly recurring revenue, last 12 months</div>${chartB(338,118)}</div>
<div class="card" style="padding-bottom:4px"><h3>Recent Subscriptions</h3>${rows.slice(0,3).map(r=>`<div class="row"><div><b>${r[0]}</b><em>${r[2]} · ${r[3]}</em></div><span class="bd" style="${badgeB[r[4]]}">${r[4]}</span></div>`).join('')}</div>
</main>
<div class="tabs"><div class="on"><span style="font-size:16px">📊</span>Overview</div><div><span style="font-size:16px">👥</span>Customers</div><div><span style="font-size:16px">💰</span>Revenue</div><div><span style="font-size:16px">⚙️</span>Settings</div></div>
`));

// ---------- DASHBOARD AFTER ----------
write('dash-after-m', page('Dashboard mobile — after',`
body{font-family:'Instrument Sans',sans-serif;background:#fbfbfa;color:#17171a;display:flex;flex-direction:column;font-feature-settings:"tnum";font-size:13px}
.top{height:48px;border-bottom:1px solid #e8e8e4;display:flex;align-items:center;padding:0 14px;gap:10px;flex:none;background:#fbfbfa}
.top .lg{display:flex;align-items:center;gap:8px;font-weight:600;font-size:14px;margin-right:auto}
.top .lg i{width:20px;height:20px;border-radius:6px;background:#17171a;color:#fbfbfa;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:600}
main{flex:1;padding:14px 14px 6px;overflow:hidden}
h1{font-size:20px;font-weight:600;letter-spacing:-.02em}.sub{font-size:12px;color:#77776f;margin:2px 0 12px}
.kpis{display:grid;grid-template-columns:1fr 1fr;border:1px solid #e1e1dc;border-radius:10px;background:#fff;margin-bottom:10px;overflow:hidden}
.kpis>div{padding:10px 12px;border-right:1px solid #ecece8;border-bottom:1px solid #ecece8}.kpis>div:nth-child(2n){border-right:0}.kpis>div:nth-child(n+3){border-bottom:0}
.kl{font-size:11px;color:#77776f;font-weight:500}.kv{font-size:20px;font-weight:600;letter-spacing:-.02em;margin:3px 0 2px;display:flex;align-items:center;justify-content:space-between}.kd{font-size:11px;color:#0f7b5f;font-weight:500;display:flex;gap:2px;align-items:center}.kd span{color:#8b8b85;font-weight:400;margin-left:2px}
.pn{border:1px solid #e1e1dc;border-radius:10px;background:#fff;margin-bottom:10px}
.ph{display:flex;align-items:center;justify-content:space-between;padding:9px 12px;border-bottom:1px solid #ecece8;font-size:13px}.ph b{font-weight:600}.ph .m{font:10.5px 'JetBrains Mono';color:#8b8b85}
.row{display:flex;align-items:center;padding:0 12px;height:44px;border-bottom:1px solid #f1f1ed;font-size:13px}.row:last-child{border:0}
.who{display:flex;gap:8px;align-items:center;flex:1;min-width:0}.who i{width:20px;height:20px;border-radius:50%;background:#ebebe6;color:#55554f;font:600 8.5px 'Instrument Sans';display:grid;place-items:center;font-style:normal;flex:none}
.who b{font-weight:500;display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.who em{font-style:normal;color:#8b8b85;font-size:11px}
.amt{font-weight:500;margin-left:8px;flex:none}.st{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:#55554f;width:72px;flex:none}.st i{width:6px;height:6px;border-radius:50%}
.tabs{height:56px;border-top:1px solid #e8e8e4;background:#fbfbfa;display:flex;flex:none}
.tabs>div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:10.5px;color:#8b8b85;font-weight:500}.tabs .on{color:#17171a}
`,`
<div class="top"><div class="lg"><i>M</i>Marlow</div>${ic('bell',17,1.6)}<div style="width:24px;height:24px;border-radius:50%;background:#17171a;color:#fff;display:grid;place-items:center;font-size:9px;font-weight:600">NF</div></div>
<main><h1>Overview</h1><div class="sub">Nov 1 – Nov 28, 2026 · vs Oct 1 – Oct 28</div>
<div class="kpis">${kpis.map(k=>`<div><div class="kl">${k[0]==='Subscribers'?'Active subscribers':k[0]}</div><div class="kv">${k[1]}${spark(k[3])}</div><div class="kd">${ic(k[2].startsWith('−')?'arrow-down-right':'arrow-up-right',12,2)}${k[2]} <span>vs Oct</span></div></div>`).join('')}</div>
<div class="pn"><div class="ph"><b>Monthly recurring revenue</b><span class="m">+$3,940</span></div><div style="padding:8px 8px 4px">${chartA(346,128)}</div></div>
<div class="pn"><div class="ph"><b>Recent subscriptions</b><span class="m">View all</span></div>${rows.slice(0,3).map(r=>`<div class="row"><div class="who"><i>${ini(r[0])}</i><div><b>${r[0]}</b><em>${r[2]}</em></div></div><span class="st"><i style="background:${dot[r[4]]}"></i>${r[4]}</span><span class="amt">${r[3]}</span></div>`).join('')}</div>
</main>
<div class="tabs"><div class="on">${ic('layout-dashboard',18,1.6)}Overview</div><div>${ic('chart-line',18,1.6)}Revenue</div><div>${ic('users',18,1.6)}Customers</div><div>${ic('settings',18,1.6)}Settings</div></div>
`));

const inv=[['#1042','Halden & Moss','€2,400.00','Sent','Due Dec 12'],['#1041','Kiln Studio','€1,150.00','Paid','Paid Nov 24'],['#1040','Brandt Bau GmbH','€3,780.00','Overdue','6 days late']];
const feats=[['Automatic reminders','Polite nudges go out before and after the due date, so you never have to chase a client yourself.'],['Multi-currency','Invoice in 34 currencies and get paid in yours, with the exchange rate shown up front.'],['Bank matching','Payments are matched to invoices from your bank feed, so “paid” is always accurate.']];
const bb={Sent:'background:#dbeafe;color:#1d4ed8',Paid:'background:#dcfce7;color:#15803d',Overdue:'background:#fee2e2;color:#b91c1c'};
const dotc={Sent:'#2b6cb0',Paid:'#2f7a4f',Overdue:'#b4432a'};

// ---------- LANDING BEFORE ----------
write('land-before-m', page('Landing mobile — before',`
body{font-family:Inter,sans-serif;background:linear-gradient(160deg,#6d28d9 0%,#4f46e5 50%,#2563eb 100%);color:#fff;display:flex;flex-direction:column;padding:0 18px}
.nav{height:56px;display:flex;align-items:center;flex:none}.lg{font-size:17px;font-weight:700;display:flex;gap:8px;align-items:center;margin-right:auto}.lg i{width:26px;height:26px;border-radius:8px;background:#fff;color:#6d28d9;display:grid;place-items:center;font-style:normal;font-weight:700}
.badge{align-self:center;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:5px 12px;font-size:11.5px;font-weight:500;margin-top:8px}
h1{font-size:32px;line-height:1.08;font-weight:800;text-align:center;margin:14px 0 10px;letter-spacing:-.025em}h1 span{background:linear-gradient(90deg,#fde68a,#f9a8d4);-webkit-background-clip:text;color:transparent}
.sub{font-size:14.5px;line-height:1.45;text-align:center;opacity:.92}
.ctas{display:flex;flex-direction:column;gap:8px;margin:16px 0 12px}.btn{height:42px;border-radius:10px;font-weight:600;font-size:15px;display:flex;align-items:center;justify-content:center}.w{background:#fff;color:#4f46e5;box-shadow:0 6px 16px rgba(0,0,0,.18)}.o{border:2px solid rgba(255,255,255,.6)}
.proof{text-align:center;font-size:12px;opacity:.95;display:flex;flex-direction:column;align-items:center;gap:6px;margin-bottom:14px}
.av{display:flex}.av i{width:22px;height:22px;border-radius:50%;border:2px solid #4f46e5;margin-left:-6px;background:linear-gradient(135deg,#f9a8d4,#a78bfa)}.av i:first-child{margin:0}
.card{background:#fff;color:#111827;border-radius:16px;box-shadow:0 16px 32px rgba(0,0,0,.22);padding:12px 14px 8px}
.card .h{display:flex;justify-content:space-between;font-weight:600;font-size:13px;margin-bottom:4px}.card .h span{font-weight:500;color:#6b7280;font-size:12px}
.r{display:flex;align-items:center;padding:8px 0;border-top:1px solid #f3f4f6;font-size:12.5px}.r b{font-weight:600;display:block}.r em{font-style:normal;color:#6b7280;font-size:11px}.bd{padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:500;margin-left:auto}
.feats{margin-top:12px}.f{padding:8px 0;border-top:1px solid rgba(255,255,255,.18)}.f:first-child{border:0}.f h3{font-size:14px;font-weight:600;display:flex;gap:6px;align-items:center}.f p{font-size:12px;line-height:1.4;opacity:.9;margin-top:2px;padding-left:22px}
`,`
<div class="nav"><div class="lg"><i>T</i>Tidewell</div><span style="font-size:14px;opacity:.9">Sign in</span></div>
<div class="badge">✨ Now with multi-currency invoices</div>
<h1>Invoicing that gets you <span>paid on time.</span></h1>
<div class="sub">Send professional invoices in under a minute, remind clients automatically, and see who has paid, all in one place.</div>
<div class="ctas"><span class="btn w">Start free →</span><span class="btn o">Book a demo</span></div>
<div class="proof"><div class="av"><i></i><i></i><i></i><i></i></div>Trusted by 12,400 freelancers in 61 countries</div>
<div class="card"><div class="h">Invoices<span>Outstanding €6,180.00</span></div>${inv.map(r=>`<div class="r"><div><b>${r[1]}</b><em>${r[0]} · ${r[4]} · ${r[2]}</em></div><span class="bd" style="${bb[r[3]]}">${r[3]}</span></div>`).join('')}</div>
<div class="feats">${[['⚡',...feats[0]],['🌍',...feats[1]],['🏦',...feats[2]]].map(f=>`<div class="f"><h3><span>${f[0]}</span>${f[1]}</h3><p>${f[2]}</p></div>`).join('')}</div>
`));

// ---------- LANDING AFTER ----------
write('land-after-m', page('Landing mobile — after',`
body{font-family:'Instrument Sans',sans-serif;background:#f5f2ea;color:#1a1a17;font-feature-settings:"tnum";display:flex;flex-direction:column}
.nav{height:52px;display:flex;align-items:center;padding:0 18px;border-bottom:1px solid #e3dfd3;flex:none;gap:12px}
.lg{font-weight:600;font-size:16px;display:flex;align-items:center;gap:8px;margin-right:auto}.lg i{width:18px;height:18px;border-radius:50%;background:#1a1a17;position:relative}.lg i:after{content:"";position:absolute;left:5px;top:5px;width:8px;height:8px;border-radius:50%;background:#f5f2ea}
.si{font-size:13.5px;font-weight:500}.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:32px;padding:0 12px;border-radius:7px;font-weight:600;font-size:13px;background:#1a1a17;color:#f5f2ea}.btn.g{background:transparent;color:#1a1a17;border:1px solid #bfb9a6}.btn.lg{height:42px;padding:0 16px;font-size:14.5px;border-radius:8px;width:100%}
.hero{padding:16px 18px 0}
.tag{font:500 10.5px 'JetBrains Mono';letter-spacing:.07em;text-transform:uppercase;color:#a6502d;display:flex;align-items:center;gap:8px}.tag:before{content:"";width:16px;height:1px;background:#a6502d}
h1{font-size:32px;line-height:1.02;font-weight:600;letter-spacing:-.035em;margin:8px 0 8px}
.sub{font-size:15px;line-height:1.45;color:#55534b}.ctas{display:flex;gap:8px;margin:12px 0 12px}
.proof{display:flex;align-items:center;gap:8px;font-size:12px;color:#55534b;padding-top:12px;border-top:1px solid #e3dfd3}.proof b{color:#1a1a17;font-weight:600}
.panel{margin:12px 18px 0;background:#fff;border:1px solid #ddd8c8;border-radius:12px;overflow:hidden}
.ph{display:flex;align-items:center;justify-content:space-between;padding:11px 14px;border-bottom:1px solid #eeeadd;font-size:14px}.ph b{font-weight:600}.ph span{font-size:12px;color:#77735f}.ph span strong{color:#1a1a17;font-weight:600;margin-left:3px}
.tt{display:flex;padding:8px 14px;border-bottom:1px solid #eeeadd;gap:18px}.tt div small{display:block;font:500 9.5px 'JetBrains Mono';letter-spacing:.06em;text-transform:uppercase;color:#8a8677;margin-bottom:3px}.tt div span{font-size:17px;font-weight:600;letter-spacing:-.02em}
.row{display:flex;align-items:center;padding:7px 14px;min-height:48px;border-bottom:1px solid #f1eee3;font-size:13px}.row:last-child{border:0;padding-bottom:10px}.row .c{flex:1;font-weight:500;min-width:0}.row .c small{display:block;font:10.5px/1.3 'JetBrains Mono';color:#8a8677;font-weight:400}.row .a{font-weight:600;margin:0 10px}.row .s{display:flex;align-items:center;gap:5px;font-weight:500;font-size:12px;flex:none}.row .s i{width:6px;height:6px;border-radius:50%}
.feats{margin:8px 18px 0;border-top:1px solid #1a1a17;padding-top:4px}.f{padding:5px 0;border-bottom:1px solid #e3dfd3}.f:last-child{border:0}.f small{font:500 10px 'JetBrains Mono';color:#a6502d;letter-spacing:.07em}.f h3{font-size:14.5px;font-weight:600;letter-spacing:-.01em;margin:1px 0 1px}.f p{font-size:12px;line-height:1.35;color:#55534b}
`,`
<div class="nav"><div class="lg"><i></i>Tidewell</div><span class="si">Sign in</span><span class="btn">Get started</span></div>
<div class="hero"><div class="tag">Now with multi-currency invoices</div>
<h1>Invoicing that gets you paid on time.</h1>
<div class="sub">Send professional invoices in under a minute, remind clients automatically, and see who has paid, all in one place.</div>
<div class="ctas"><span class="btn lg">Start free ${ic('arrow-up-right',15,2)}</span><span class="btn g lg">Book a demo</span></div>
<div class="proof"><span style="display:flex">${[...'NFKBH'].map((c,i)=>`<i style="width:20px;height:20px;border-radius:50%;background:${['#1a1a17','#a6502d','#2f7a4f','#2b6cb0','#8a8677'][i]};color:#fff;font:600 8px 'Instrument Sans';display:grid;place-items:center;font-style:normal;margin-left:${i?-5:0}px;border:1.5px solid #f5f2ea">${c}</i>`).join('')}</span><span>Trusted by <b>12,400 freelancers</b> in 61 countries</span></div></div>
<div class="panel"><div class="ph"><b>Invoices</b><span>Outstanding <strong>€6,180.00</strong></span></div>
<div class="tt"><div><small>Outstanding</small><span>€6,180</span></div><div><small>Overdue</small><span style="color:#b4432a">€3,780</span></div><div><small>Paid · Nov</small><span>€1,150</span></div></div>
${inv.map(r=>`<div class="row"><div class="c">${r[1]}<small>${r[0]} · ${r[4]}</small></div><span class="a">${r[2]}</span><span class="s"><i style="background:${dotc[r[3]]}"></i>${r[3]}</span></div>`).join('')}</div>
<div class="feats">${feats.map((f,i)=>`<div class="f"><small>0${i+1}</small><h3>${f[0]}</h3><p>${f[1]}</p></div>`).join('')}</div>
`));

const notifs=[['Invoice paid','Email me when a client pays an invoice',1],['Payment reminders sent','Email me a copy when a reminder goes out',1],['Weekly summary','Every Monday at 8:00',0],['Product updates','News about new Tidewell features',0]];
const fields=[['Full name','Nora Fischer'],['Email','nora@fischer.studio'],['Business name','Fischer Studio'],['Timezone','Europe/Berlin (GMT+1)']];

// ---------- SETTINGS BEFORE ----------
write('set-before-m', page('Settings mobile — before',`
body{font-family:Inter,sans-serif;background:#f3f4f6;color:#111827;display:flex;flex-direction:column}
.nav{height:52px;background:#fff;border-bottom:1px solid #e5e7eb;display:flex;align-items:center;padding:0 14px;gap:10px;flex:none}
.lg{font-weight:700;font-size:16px;display:flex;gap:8px;align-items:center;margin-right:auto}.lg i{width:24px;height:24px;border-radius:7px;background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:700}
.av{width:28px;height:28px;border-radius:50%;background:linear-gradient(135deg,#a78bfa,#ec4899);color:#fff;display:grid;place-items:center;font-size:10px;font-weight:600}
main{flex:1;padding:12px 14px 8px;overflow:hidden}
h1{font-size:22px;font-weight:700}.sub{color:#6b7280;font-size:12px;margin:1px 0 8px}
.tabs{display:flex;gap:4px;background:#e5e7eb;padding:3px;border-radius:10px;margin-bottom:8px;overflow:hidden}.tabs span{flex:1;text-align:center;padding:6px 0;border-radius:7px;font-size:11.5px;font-weight:500;color:#4b5563}.tabs .on{background:#fff;color:#111827;box-shadow:0 1px 2px rgba(0,0,0,.1)}
.card{background:#fff;border-radius:14px;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:9px 12px;margin-bottom:8px;border:1px solid #e5e7eb}
h3{font-size:15px;font-weight:600}.hs{font-size:11px;color:#6b7280;margin:1px 0 6px}
label{display:block;font-size:11.5px;font-weight:500;color:#374151;margin:5px 0 2px}.in{border:1px solid #d1d5db;border-radius:8px;padding:6px 10px;font-size:13px;background:#fff}
.btn{display:inline-block;padding:6px 12px;border-radius:8px;font-size:12.5px;font-weight:500;color:#fff;background:linear-gradient(90deg,#7c3aed,#6366f1);margin-top:6px}.btn.o{background:#fff;color:#374151;border:1px solid #d1d5db}.btn.r{background:#dc2626;margin:0}
.n{display:flex;justify-content:space-between;align-items:center;padding:5px 0}.n b{font-weight:500;font-size:13.5px;display:block}.n small{font-size:11.5px;color:#6b7280}
.tg{width:40px;height:22px;border-radius:11px;background:#d1d5db;position:relative;flex:none}.tg.on{background:#7c3aed}.tg:after{content:"";position:absolute;top:2px;left:2px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.25)}.tg.on:after{left:20px}
.plan{display:flex;justify-content:space-between;align-items:center;gap:10px}
`,`
<div class="nav"><div class="lg"><i>T</i>Tidewell</div><div class="av">NF</div></div>
<main><h1>Settings</h1><div class="sub">Manage your profile, notifications and billing.</div>
<div class="tabs"><span class="on">Profile</span><span>Notifications</span><span>Billing</span><span>Security</span></div>
<div class="card"><h3>Profile</h3><div class="hs">Your personal and business details.</div>${fields.map(f=>`<label>${f[0]}</label><div class="in">${f[1]}</div>`).join('')}<span class="btn">Save changes</span></div>
<div class="card"><h3>Notifications</h3><div class="hs">Choose what lands in your inbox.</div>${notifs.map(n=>`<div class="n"><div><b>${n[0]}</b><small>${n[1]}</small></div><div class="tg ${n[2]?'on':''}"></div></div>`).join('')}</div>
<div class="card plan"><div><h3>Plan</h3><div style="font-size:13px;margin-top:2px"><b>Pro</b> · €15 per month</div><div class="hs" style="margin:1px 0 0">Renews Dec 14, 2026</div></div><span class="btn o">Manage</span></div>
<div class="card plan" style="border-color:#fecaca"><div><h3 style="color:#b91c1c">Delete account</h3><div class="hs" style="margin:1px 0 0">Permanently delete your account and all invoices.</div></div><span class="btn r">Delete</span></div>
</main>
`));

// ---------- SETTINGS AFTER ----------
write('set-after-m', page('Settings mobile — after',`
body{font-family:'Instrument Sans',sans-serif;background:#fbfbfa;color:#17171a;font-size:14px;display:flex;flex-direction:column}
.top{height:48px;border-bottom:1px solid #e8e8e4;display:flex;align-items:center;padding:0 14px;gap:10px;flex:none}
.lg{font-weight:600;font-size:14.5px;display:flex;gap:8px;align-items:center;margin-right:auto}.lg i{width:18px;height:18px;border-radius:50%;background:#17171a;position:relative}.lg i:after{content:"";position:absolute;left:5px;top:5px;width:8px;height:8px;border-radius:50%;background:#fbfbfa}
.av{width:24px;height:24px;border-radius:50%;background:#17171a;color:#fff;display:grid;place-items:center;font-size:9px;font-weight:600}
.segs{display:flex;gap:4px;padding:10px 14px 0;overflow:hidden;flex:none}.segs span{height:28px;padding:0 10px;border-radius:7px;font-size:12.5px;font-weight:500;color:#77776f;display:flex;align-items:center}.segs .on{background:#ebebe6;color:#17171a}
main{flex:1;padding:12px 14px 0;overflow:hidden}
h1{font-size:22px;font-weight:600;letter-spacing:-.02em}.sub{color:#77776f;margin:2px 0 14px;font-size:13px}
.sh{font:500 10px 'JetBrains Mono';letter-spacing:.08em;color:#8b8b85;text-transform:uppercase;margin:14px 0 6px}
.box{border:1px solid #e1e1dc;border-radius:10px;background:#fff}
.row{display:flex;align-items:center;justify-content:space-between;padding:0 14px;min-height:48px;border-bottom:1px solid #f1f1ed;gap:10px}.row:last-child{border:0}
.row b{font-weight:500;display:block;font-size:13.5px}.row small{color:#77776f;font-size:11.5px;display:block;margin-top:1px}
.v{display:flex;align-items:center;gap:6px;min-width:0;max-width:200px;height:30px;border:1px solid #e1e1dc;border-radius:7px;padding:0 9px;background:#fbfbfa;font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.v svg{margin-left:auto;color:#8b8b85;flex:none}
.tg{width:34px;height:20px;border-radius:10px;background:#d6d6d0;position:relative;flex:none}.tg.on{background:#17171a}.tg:after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff}.tg.on:after{left:16px}
.btn{display:inline-flex;align-items:center;height:28px;padding:0 11px;border-radius:7px;font-weight:600;font-size:12.5px;border:1px solid #d6d6d0;background:#fff;flex:none}.btn.d{background:#17171a;color:#fff;border-color:#17171a}.btn.r{color:#b4321e;border-color:#ecc5bd}
.pl{display:inline-flex;font:500 10px 'JetBrains Mono';background:#ebebe6;border-radius:4px;padding:2px 6px;margin-left:6px;color:#55554f}
.save{height:52px;border-top:1px solid #e8e8e4;background:#fbfbfa;display:flex;align-items:center;justify-content:flex-end;padding:0 14px;gap:8px;flex:none}
`,`
<div class="top"><div class="lg"><i></i>Tidewell</div><div class="av">NF</div></div>
<div class="segs"><span class="on">Profile</span><span>Notifications</span><span>Billing</span><span>Security</span></div>
<main><h1>Settings</h1><div class="sub">Manage your profile, notifications and billing.</div>
<div class="sh">Profile</div><div class="box">${fields.map(f=>`<div class="row"><b>${f[0]}</b><div class="v">${f[1]}${f[0]==='Timezone'?ic('selector',13,1.75):''}</div></div>`).join('')}</div>
<div class="sh">Notifications</div><div class="box">${notifs.map(n=>`<div class="row"><div><b>${n[0]}</b><small>${n[1]}</small></div><div class="tg ${n[2]?'on':''}"></div></div>`).join('')}</div>
<div class="sh">Plan</div><div class="box"><div class="row" style="min-height:56px"><div><b>Pro<span class="pl">€15 / month</span></b><small>Renews Dec 14, 2026</small></div><span class="btn">Manage</span></div></div>
<div class="sh" style="color:#b4321e">Danger zone</div><div class="box" style="border-color:#ecc5bd"><div class="row" style="min-height:56px"><div><b>Delete account</b><small>Permanently delete your account and all invoices.</small></div><span class="btn r">Delete</span></div></div>
</main>
<div class="save"><span class="btn">Cancel</span><span class="btn d">Save changes</span></div>
`));

const plans=[['Starter','€0','Free forever','For trying Tidewell on a few invoices.',['5 invoices per month','1 currency','Email support'],'Start free'],
['Pro','€15','per month','For freelancers who invoice every week.',['Unlimited invoices','34 currencies','Automatic reminders','Bank matching'],'Start free trial'],
['Studio','€39','per month','For small studios sharing one account.',['Everything in Pro','5 team seats','Client portal','Priority support'],'Contact sales']];

// ---------- PRICING BEFORE ----------
write('price-before-m', page('Pricing mobile — before',`
body{font-family:Inter,sans-serif;background:linear-gradient(180deg,#f5f3ff,#fff);color:#111827;display:flex;flex-direction:column}
.nav{height:52px;display:flex;align-items:center;padding:0 16px;flex:none}.lg{font-size:16px;font-weight:700;display:flex;gap:8px;align-items:center;margin-right:auto}.lg i{width:24px;height:24px;border-radius:7px;background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:700}
.nb{background:linear-gradient(90deg,#7c3aed,#6366f1);color:#fff;font-weight:600;font-size:12.5px;padding:7px 12px;border-radius:8px}
.hd{padding:8px 16px 10px;text-align:center}h1{font-size:26px;font-weight:800;letter-spacing:-.025em}.sub{font-size:13.5px;color:#6b7280;margin-top:4px}
.list{padding:0 14px;display:flex;flex-direction:column;gap:10px}
.c{background:#fff;border:1px solid #e5e7eb;border-radius:16px;padding:14px 16px;box-shadow:0 2px 8px rgba(0,0,0,.05);position:relative}
.c.p{border:2px solid #7c3aed;box-shadow:0 10px 24px rgba(124,58,237,.2)}
.pop{position:absolute;top:-10px;right:14px;background:linear-gradient(90deg,#7c3aed,#ec4899);color:#fff;font-size:10px;font-weight:600;padding:3px 10px;border-radius:999px}
.h{display:flex;align-items:baseline;justify-content:space-between;gap:8px}h3{font-size:16px;font-weight:700}.pr{font-size:26px;font-weight:800}.pr small{font-size:12px;color:#6b7280;font-weight:500}
.d{font-size:12.5px;color:#6b7280;margin:4px 0 8px}
ul{list-style:none}li{font-size:12.5px;color:#374151;padding:2px 0}li:before{content:"✅ "}
.cta{display:block;margin-top:10px;height:36px;border-radius:9px;font-weight:600;font-size:13.5px;border:1px solid #d1d5db;display:flex;align-items:center;justify-content:center}.p .cta{background:linear-gradient(90deg,#7c3aed,#6366f1);color:#fff;border:0}
`,`
<div class="nav"><div class="lg"><i>T</i>Tidewell</div><span style="font-size:13px;margin-right:10px">Sign in</span><span class="nb">Get started</span></div>
<div class="hd"><h1>Simple, transparent pricing</h1><div class="sub">Start free. Upgrade when you outgrow it.</div></div>
<div class="list">${plans.map((p,i)=>`<div class="c ${i==1?'p':''}">${i==1?'<div class="pop">⭐ Most Popular</div>':''}<div class="h"><h3>${p[0]}</h3><div class="pr">${p[1]}<small> ${p[2]==='per month'?'/ mo':''}</small></div></div><div class="d">${p[3]}</div><ul>${p[4].map(f=>`<li>${f}</li>`).join('')}</ul><span class="cta">${p[5]}</span></div>`).join('')}</div>
`));

// ---------- PRICING AFTER ----------
write('price-after-m', page('Pricing mobile — after',`
body{font-family:'Instrument Sans',sans-serif;background:#f5f2ea;color:#1a1a17;font-feature-settings:"tnum";display:flex;flex-direction:column}
.nav{height:52px;display:flex;align-items:center;padding:0 16px;border-bottom:1px solid #e3dfd3;flex:none;gap:12px}
.lg{font-weight:600;font-size:16px;display:flex;align-items:center;gap:8px;margin-right:auto}.lg i{width:18px;height:18px;border-radius:50%;background:#1a1a17;position:relative}.lg i:after{content:"";position:absolute;left:5px;top:5px;width:8px;height:8px;border-radius:50%;background:#f5f2ea}
.si{font-size:13.5px;font-weight:500}.btn{display:inline-flex;align-items:center;height:32px;padding:0 12px;border-radius:7px;font-weight:600;font-size:13px;background:#1a1a17;color:#f5f2ea}
.hd{padding:12px 16px 8px}.tag{font:500 10.5px 'JetBrains Mono';letter-spacing:.07em;text-transform:uppercase;color:#a6502d}
h1{font-size:28px;font-weight:600;letter-spacing:-.035em;line-height:1.05;margin-top:6px}.sub{font-size:14.5px;color:#55534b;margin-top:8px;line-height:1.4}
.list{margin:0 16px;border:1px solid #1a1a17;border-radius:12px;overflow:hidden;background:#fbf9f3}
.c{padding:10px 14px 11px;border-top:1px solid #ddd8c8}.c:first-child{border:0}.c.p{background:#1a1a17;color:#f5f2ea}
.c small{font:500 10.5px 'JetBrains Mono';letter-spacing:.07em;text-transform:uppercase;color:#8a8677}.c.p small{color:#bdb6a2}
.h{display:flex;align-items:baseline;justify-content:space-between;margin:3px 0 2px}.pr{font-size:28px;font-weight:600;letter-spacing:-.03em;line-height:1}.pr span{font-size:12.5px;letter-spacing:0;font-weight:500;color:#8a8677;margin-left:4px}.c.p .pr span{color:#bdb6a2}
.d{font-size:12.5px;color:#55534b;margin:0 0 4px;line-height:1.35}.c.p .d{color:#d6d0be}
ul{list-style:none}li{display:flex;gap:8px;align-items:center;padding:1px 0;font-size:12.5px}li svg{color:#a6502d;flex:none}.c.p li svg{color:#e9a98a}
.cta{margin-top:6px;height:32px;border-radius:8px;font-weight:600;font-size:13px;border:1px solid #bfb9a6;display:flex;align-items:center;justify-content:center}.c.p .cta{background:#f5f2ea;color:#1a1a17;border-color:#f5f2ea}
`,`
<div class="nav"><div class="lg"><i></i>Tidewell</div><span class="si">Sign in</span><span class="btn">Get started</span></div>
<div class="hd"><div class="tag">Pricing</div><h1>Simple, transparent pricing</h1><div class="sub">Start free. Upgrade when you outgrow it.</div></div>
<div class="list">${plans.map((p,i)=>`<div class="c ${i==1?'p':''}"><small>${p[0]}${i==1?' · most popular':''}</small><div class="h"><div class="pr">${p[1]}<span>${p[2]==='per month'?'/ month':p[2]}</span></div></div><div class="d">${p[3]}</div><ul>${p[4].map(f=>`<li>${ic('check',14,2)}${f}</li>`).join('')}</ul><span class="cta">${p[5]}</span></div>`).join('')}</div>
`));

console.log('wrote 8 mobile pages');
