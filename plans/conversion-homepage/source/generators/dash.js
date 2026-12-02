const {ic,page,write}=require('./lib');
const months=['Dec','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov'];
const mrr=[29.1,31.0,32.4,33.8,35.9,37.2,39.6,41.3,43.0,44.8,45.4,48.3];
const rows=[['Amara Okafor','amara@northpier.co','Team','$49.00','Active','Nov 28'],['Lukas Brandt','lukas@brandt-bau.de','Solo','$19.00','Trialing','Nov 28'],['Priya Raman','priya@lattice.so','Business','$129.00','Active','Nov 27'],['Tomás Herrera','tomas@kiln.studio','Team','$49.00','Active','Nov 27'],['Sofia Lindqvist','sofia@lindqvist.se','Solo','$19.00','Past due','Nov 26']];
const ini=n=>n.split(' ').map(x=>x[0]).join('');
// ---------- BEFORE ----------
function chartBefore(w,h){const pad=[40,16,28,44];const mx=60;const X=i=>pad[3]+i*(w-pad[3]-pad[1])/11;const Y=v=>pad[0]+(h-pad[0]-pad[2])*(1-v/mx);
 const pts=mrr.map((v,i)=>[X(i),Y(v)]);const d=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
 let g='';for(let v=0;v<=60;v+=15)g+=`<line x1="${pad[3]}" x2="${w-pad[1]}" y1="${Y(v)}" y2="${Y(v)}" stroke="#e5e7eb" stroke-dasharray="4 4"/><text x="${pad[3]-8}" y="${Y(v)+4}" text-anchor="end" font-size="12" fill="#6b7280">$${v}k</text>`;
 months.forEach((m,i)=>g+=`<text x="${X(i)}" y="${h-6}" text-anchor="middle" font-size="12" fill="#6b7280">${m}</text>`);
 return `<svg width="${w}" height="${h}"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8b5cf6" stop-opacity=".35"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></linearGradient></defs>${g}<path d="${d} L${X(11)},${Y(0)} L${X(0)},${Y(0)} Z" fill="url(#g)"/><path d="${d}" fill="none" stroke="#7c3aed" stroke-width="3" stroke-linejoin="round"/>${pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="#fff" stroke="#7c3aed" stroke-width="2"/>`).join('')}</svg>`;}
function donut(){const seg=[['Team',52,'#8b5cf6'],['Solo',31,'#ec4899'],['Business',17,'#3b82f6']];let a=0,s='';const r=62,c=2*Math.PI*r;seg.forEach(([n,p,col])=>{s+=`<circle cx="90" cy="90" r="${r}" fill="none" stroke="${col}" stroke-width="26" stroke-dasharray="${c*p/100} ${c}" stroke-dashoffset="${-c*a/100}" transform="rotate(-90 90 90)"/>`;a+=p;});
 return `<svg width="180" height="180">${s}</svg>`;}
const badgeB={Active:'background:#dcfce7;color:#15803d',Trialing:'background:#dbeafe;color:#1d4ed8','Past due':'background:#fef9c3;color:#a16207'};
const before=page('Dashboard — before',`
body{font-family:Inter,sans-serif;background:#f9fafb;color:#111827;display:flex}
.side{width:256px;background:#fff;border-right:1px solid #e5e7eb;padding:24px 16px;display:flex;flex-direction:column}
.logo{display:flex;align-items:center;gap:10px;font-weight:700;font-size:20px;padding:0 8px 24px}
.logo i{width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;display:grid;place-items:center;font-style:normal;font-size:18px}
.nav{display:flex;align-items:center;gap:12px;padding:10px 12px;border-radius:8px;font-size:14px;font-weight:500;color:#4b5563;margin-bottom:4px}.nav.on{background:#f5f3ff;color:#6d28d9}
.user{margin-top:auto;display:flex;gap:10px;align-items:center;padding:12px;border-top:1px solid #e5e7eb}.av{width:36px;height:36px;border-radius:50%;background:linear-gradient(135deg,#a78bfa,#ec4899);color:#fff;display:grid;place-items:center;font-size:13px;font-weight:600}
main{flex:1;padding:32px 40px;min-width:0}
h1{font-size:30px;font-weight:700}.sub{color:#6b7280;font-size:14px;margin-top:4px}
.top{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px}
.btn{padding:10px 18px;border-radius:8px;font-size:14px;font-weight:500;border:1px solid #d1d5db;background:#fff}.btn.p{background:linear-gradient(90deg,#7c3aed,#6366f1);color:#fff;border:0;box-shadow:0 4px 12px rgba(124,58,237,.3)}
.grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:24px;margin-bottom:24px}
.card{background:#fff;border-radius:16px;border:1px solid #e5e7eb;box-shadow:0 1px 3px rgba(0,0,0,.08);padding:24px}
.k .ico{width:44px;height:44px;border-radius:12px;display:grid;place-items:center;font-size:22px;margin-bottom:12px}
.k .l{font-size:14px;color:#6b7280}.k .v{font-size:30px;font-weight:700;margin:4px 0}.k .d{font-size:13px;color:#16a34a;font-weight:500}
.g2{display:grid;grid-template-columns:2fr 1fr;gap:24px;margin-bottom:24px}
h3{font-size:18px;font-weight:600;margin-bottom:4px}.hs{font-size:13px;color:#6b7280;margin-bottom:12px}
table{width:100%;border-collapse:collapse;font-size:14px}th{text-align:left;font-weight:500;color:#6b7280;padding:10px 12px;border-bottom:1px solid #e5e7eb}td{padding:7px 12px;border-bottom:1px solid #f3f4f6}
.bd{padding:3px 10px;border-radius:999px;font-size:12px;font-weight:500}
.lg{display:flex;justify-content:center;gap:16px;font-size:13px;color:#4b5563;margin-top:12px}.lg i{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:6px}
`,`
<div class="side"><div class="logo"><i>M</i>Marlow</div>
${[['📊','Overview',1],['👥','Customers'],['💰','Revenue'],['📦','Plans'],['📈','Reports'],['⚙️','Settings']].map(([e,n,o])=>`<div class="nav ${o?'on':''}"><span style="font-size:18px">${e}</span>${n}</div>`).join('')}
<div class="user"><div class="av">NF</div><div><div style="font-size:14px;font-weight:600">Nora Fischer</div><div style="font-size:12px;color:#6b7280">nora@marlow.app</div></div></div></div>
<main><div class="top"><div><h1>Dashboard 👋</h1><div class="sub">Welcome back, Nora! Here's what's happening with your business.</div></div><div style="display:flex;gap:12px"><div class="btn">📅 Nov 1 – Nov 28, 2026</div><div class="btn p">Export</div></div></div>
<div class="grid4">${[['💵','#ede9fe','MRR','$48,320','+6.4% from last month'],['👥','#fce7f3','Active subscribers','2,184','+3.1% from last month'],['📉','#dbeafe','Churn rate','2.1%','−0.4 pt from last month'],['🧾','#dcfce7','ARPU','$22.13','+2.2% from last month']].map(([e,bg,l,v,d])=>`<div class="card k"><div class="ico" style="background:${bg}">${e}</div><div class="l">${l}</div><div class="v">${v}</div><div class="d">↗ ${d}</div></div>`).join('')}</div>
<div class="g2"><div class="card"><h3>Revenue Overview</h3><div class="hs">Monthly recurring revenue, last 12 months</div>${chartBefore(776,208)}</div>
<div class="card"><h3>Revenue by Plan</h3><div class="hs">Share of current MRR</div><div style="display:flex;justify-content:center">${donut()}</div><div class="lg"><span><i style="background:#8b5cf6"></i>Team 52%</span><span><i style="background:#ec4899"></i>Solo 31%</span><span><i style="background:#3b82f6"></i>Business 17%</span></div></div></div>
<div class="card" style="padding:24px 24px 8px"><h3>Recent Subscriptions</h3><table><tr><th>Customer</th><th>Plan</th><th>Amount</th><th>Status</th><th>Date</th></tr>${rows.map(r=>`<tr><td><b style="font-weight:500">${r[0]}</b><div style="font-size:12px;color:#9ca3af">${r[1]}</div></td><td>${r[2]}</td><td>${r[3]}</td><td><span class="bd" style="${badgeB[r[4]]}">${r[4]}</span></td><td style="color:#6b7280">${r[5]}</td></tr>`).join('')}</table></div></main>`);
write('dash-before',before);
// ---------- AFTER ----------
function chartAfter(w,h){const pad=[16,12,26,44];const mx=50;const X=i=>pad[3]+i*(w-pad[3]-pad[1]-8)/11;const Y=v=>pad[0]+(h-pad[0]-pad[2])*(1-v/mx);
 const d=mrr.map((v,i)=>(i?'L':'M')+X(i).toFixed(1)+','+Y(v).toFixed(1)).join(' ');
 let g='';for(let v=0;v<=50;v+=10)g+=`<line x1="${pad[3]}" x2="${w-pad[1]}" y1="${Y(v)}" y2="${Y(v)}" stroke="#ececE8" ${v?'':'stroke="#dcdcd6"'}/><text x="${pad[3]-10}" y="${Y(v)+4}" text-anchor="end" font-size="11" fill="#8b8b85" font-family="JetBrains Mono">${v}k</text>`;
 months.forEach((m,i)=>g+=`<text x="${X(i)}" y="${h-6}" text-anchor="middle" font-size="11" fill="#8b8b85" font-family="JetBrains Mono">${m}</text>`);
 const lx=X(11),ly=Y(48.3);
 return `<svg width="${w}" height="${h}"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f7b5f" stop-opacity=".12"/><stop offset="1" stop-color="#0f7b5f" stop-opacity="0"/></linearGradient></defs>${g}<path d="${d} L${X(11)},${Y(0)} L${X(0)},${Y(0)} Z" fill="url(#a)"/><path d="${d}" fill="none" stroke="#0f7b5f" stroke-width="1.75" stroke-linejoin="round" stroke-linecap="round"/><line x1="${lx}" x2="${lx}" y1="${ly}" y2="${Y(0)}" stroke="#0f7b5f" stroke-dasharray="2 3" opacity=".5"/><circle cx="${lx}" cy="${ly}" r="4.5" fill="#fff" stroke="#0f7b5f" stroke-width="1.75"/></svg>`;}
function spark(arr,w=64,h=22){const mn=Math.min(...arr),mxv=Math.max(...arr);const p=arr.map((v,i)=>`${(i*w/(arr.length-1)).toFixed(1)},${(h-2-(v-mn)/(mxv-mn||1)*(h-4)).toFixed(1)}`).join(' ');return `<svg width="${w}" height="${h}"><polyline points="${p}" fill="none" stroke="#8b8b85" stroke-width="1.25" stroke-linejoin="round"/></svg>`;}
const dot={Active:'#0f7b5f',Trialing:'#8a8a84','Past due':'#c2410c'};
const after=page('Dashboard — after',`
body{font-family:'Instrument Sans',sans-serif;background:#fbfbfa;color:#17171a;display:flex;font-size:13px;font-feature-settings:"tnum"}
.side{width:232px;border-right:1px solid #e8e8e4;background:#f6f6f3;padding:14px 10px;display:flex;flex-direction:column}
.logo{display:flex;align-items:center;gap:9px;font-weight:600;font-size:14px;padding:4px 8px 18px}.logo i{width:22px;height:22px;border-radius:6px;background:#17171a;color:#fbfbfa;display:grid;place-items:center;font-style:normal;font-size:12px;font-weight:600}
.lab{font:500 10.5px 'JetBrains Mono';letter-spacing:.08em;color:#8b8b85;text-transform:uppercase;padding:14px 8px 6px}
.nav{display:flex;align-items:center;gap:9px;padding:6px 8px;border-radius:6px;color:#55554f;font-weight:500;height:30px}.nav.on{background:#ebebe6;color:#17171a}.nav svg{color:#8b8b85}.nav.on svg{color:#17171a}
.nav span.c{margin-left:auto;font:11px 'JetBrains Mono';color:#8b8b85}
.user{margin-top:auto;display:flex;gap:9px;align-items:center;padding:10px 8px;border-top:1px solid #e8e8e4}.av{width:24px;height:24px;border-radius:50%;background:#17171a;color:#fff;display:grid;place-items:center;font-size:10px;font-weight:600}
.col{flex:1;min-width:0;display:flex;flex-direction:column}
.bar{height:48px;border-bottom:1px solid #e8e8e4;display:flex;align-items:center;padding:0 28px;gap:10px;color:#8b8b85}
.bar b{color:#17171a;font-weight:500}.sr{margin-left:auto;display:flex;align-items:center;gap:8px;border:1px solid #e1e1dc;border-radius:7px;padding:0 10px;height:28px;width:240px;color:#8b8b85;background:#fff}.sr kbd{margin-left:auto;font:10.5px 'JetBrains Mono';border:1px solid #e1e1dc;border-radius:4px;padding:1px 5px}
main{padding:24px 28px;flex:1}
.hd{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:18px}
h1{font-size:22px;font-weight:600;letter-spacing:-.015em}.sub{color:#77776f;margin-top:3px;font-size:13px}
.pill{display:flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid #e1e1dc;border-radius:7px;background:#fff;font-weight:500;font-size:12.5px;color:#34342f}.pill svg{color:#8b8b85}.pill.d{background:#17171a;color:#fff;border-color:#17171a}.pill.d svg{color:#fff}
.strip{display:grid;grid-template-columns:repeat(4,1fr);border:1px solid #e1e1dc;border-radius:10px;background:#fff;margin-bottom:14px}
.strip>div{padding:14px 18px 14px;border-left:1px solid #ececE8}.strip>div:first-child{border:0}
.kl{color:#77776f;font-size:12px;font-weight:500}.kv{font-size:26px;font-weight:600;letter-spacing:-.02em;margin:5px 0 3px;display:flex;align-items:center;justify-content:space-between}.kd{font-size:12px;color:#0f7b5f;display:flex;gap:3px;align-items:center;font-weight:500}.kd.n{color:#0f7b5f}
.g2{display:grid;grid-template-columns:1fr 316px;gap:14px;margin-bottom:14px}
.pn{border:1px solid #e1e1dc;border-radius:10px;background:#fff}
.ph{display:flex;align-items:center;justify-content:space-between;padding:12px 16px;border-bottom:1px solid #ececE8}.ph b{font-weight:600;font-size:13px}.seg{display:flex;border:1px solid #e1e1dc;border-radius:6px;overflow:hidden;font:11px 'JetBrains Mono'}.seg span{padding:3px 9px;color:#77776f}.seg span.on{background:#ebebe6;color:#17171a}
table{width:100%;border-collapse:collapse}th{text-align:left;font:500 10.5px 'JetBrains Mono';letter-spacing:.06em;text-transform:uppercase;color:#8b8b85;padding:8px 16px;border-bottom:1px solid #ececE8;background:#fbfbfa}td{padding:0 16px;height:45px;border-bottom:1px solid #f1f1ed;font-size:13px}tr:last-child td{border:0}
.r{text-align:right}.who{display:flex;gap:10px;align-items:center}.who i{width:22px;height:22px;border-radius:50%;background:#ebebe6;color:#55554f;font:600 9.5px 'Instrument Sans';display:grid;place-items:center;font-style:normal}.who em{font-style:normal;color:#8b8b85;margin-left:4px}
.mono{font-family:'JetBrains Mono';font-size:12px;color:#77776f}
.pr{display:flex;align-items:center;gap:10px;padding:9px 16px;border-top:1px solid #f1f1ed}
`,`
<div class="side"><div class="logo"><i>M</i>Marlow</div>
<div class="lab">Analytics</div>
${[['layout-dashboard','Overview',1],['chart-line','Revenue'],['users','Customers','2,184'],['receipt-2','Subscriptions'],['file-text','Reports']].map(([i,n,o])=>`<div class="nav ${o===1?'on':''}">${ic(i,16,1.6)}${n}${o&&o!==1?`<span class="c">${o}</span>`:''}</div>`).join('')}
<div class="lab">Workspace</div>${[['credit-card','Plans'],['settings','Settings']].map(([i,n])=>`<div class="nav">${ic(i,16,1.6)}${n}</div>`).join('')}
<div class="user"><div class="av">NF</div><div><div style="font-weight:600">Nora Fischer</div><div style="font-size:11.5px;color:#8b8b85">nora@marlow.app</div></div></div></div>
<div class="col"><div class="bar"><span>Marlow</span><span>/</span><b>Overview</b><div class="sr">${ic('search',14,1.75)}Search customers, plans<kbd>⌘K</kbd></div>${ic('bell',17,1.6)}</div>
<main><div class="hd"><div><h1>Overview</h1><div class="sub">Nov 1 – Nov 28, 2026 · compared with Oct 1 – Oct 28</div></div><div style="display:flex;gap:8px"><div class="pill">${ic('calendar',14,1.75)}Last 28 days${ic('chevron-down',13,1.75)}</div><div class="pill">${ic('filter',14,1.75)}All plans${ic('chevron-down',13,1.75)}</div><div class="pill d">${ic('download',14,1.75)}Export</div></div></div>
<div class="strip">${[['MRR','$48,320','+6.4%',[41.3,43,44.8,45.4,48.3]],['Active subscribers','2,184','+3.1%',[2040,2071,2110,2120,2184]],['Churn rate','2.1%','−0.4 pt',[2.6,2.5,2.4,2.3,2.1]],['ARPU','$22.13','+2.2%',[21.4,21.5,21.7,21.6,22.13]]].map(([l,v,d,s])=>`<div><div class="kl">${l}</div><div class="kv">${v}${spark(s)}</div><div class="kd">${ic(d.startsWith('−')?'arrow-down-right':'arrow-up-right',13,2)}${d} <span style="color:#8b8b85;font-weight:400;margin-left:2px">vs Oct</span></div></div>`).join('')}</div>
<div class="g2"><div class="pn"><div class="ph"><div style="display:flex;align-items:baseline;gap:10px"><b>Monthly recurring revenue</b><span class="mono">+$3,940 vs Oct</span></div><div class="seg"><span>30D</span><span>6M</span><span class="on">12M</span></div></div><div style="padding:14px 16px 6px">${chartAfter(950,272)}</div></div>
<div class="pn"><div class="ph"><b>Revenue by plan</b><span class="mono">$48,320</span></div>
<div style="padding:16px 16px 12px"><div style="display:flex;height:8px;border-radius:4px;overflow:hidden;gap:2px"><i style="flex:52;background:#17171a"></i><i style="flex:31;background:#0f7b5f"></i><i style="flex:17;background:#b9b9b1"></i></div></div>
${[['Team','52%','$25,126','#17171a'],['Solo','31%','$14,979','#0f7b5f'],['Business','17%','$8,215','#b9b9b1']].map(([n,p,a,c])=>`<div class="pr"><i style="width:8px;height:8px;border-radius:2px;background:${c}"></i><span style="font-weight:500">${n}</span><span class="mono" style="margin-left:auto">${p}</span><span style="width:70px;text-align:right;font-weight:500">${a}</span></div>`).join('')}</div></div>
<div class="pn"><div class="ph"><b>Recent subscriptions</b><span style="color:#77776f;display:flex;gap:4px;align-items:center;font-weight:500">View all ${ic('arrow-up-right',13,1.75)}</span></div><table><tr><th>Customer</th><th>Plan</th><th>Status</th><th>Date</th><th class="r">Amount</th></tr>${rows.map(r=>`<tr><td><div class="who"><i>${ini(r[0])}</i><span style="font-weight:500">${r[0]}</span><em>${r[1]}</em></div></td><td>${r[2]}</td><td><span style="display:inline-flex;align-items:center;gap:7px"><i style="width:6px;height:6px;border-radius:50%;background:${dot[r[4]]}"></i>${r[4]}</span></td><td class="mono">${r[5]}</td><td class="r" style="font-weight:500">${r[3]}</td></tr>`).join('')}</table></div>
</main></div>`);
write('dash-after',after);
