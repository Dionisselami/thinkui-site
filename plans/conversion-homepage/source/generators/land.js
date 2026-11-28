const {ic,page,write}=require('./lib');
const inv=[['#1042','Halden & Moss','€2,400.00','Sent','Due Dec 12'],['#1041','Kiln Studio','€1,150.00','Paid','Paid Nov 24'],['#1040','Brandt Bau GmbH','€3,780.00','Overdue','6 days late']];
const feats=[['Automatic reminders','Polite nudges go out before and after the due date, so you never have to chase a client yourself.','⚡'],['Multi-currency','Invoice in 34 currencies and get paid in yours, with the exchange rate shown up front.','🌍'],['Bank matching','Payments are matched to invoices from your bank feed, so “paid” is always accurate.','🏦']];
const bb={Sent:'background:#dbeafe;color:#1d4ed8',Paid:'background:#dcfce7;color:#15803d',Overdue:'background:#fee2e2;color:#b91c1c'};
const before=page('Landing — before',`
body{font-family:Inter,sans-serif;background:linear-gradient(135deg,#6d28d9 0%,#4f46e5 45%,#2563eb 100%);color:#fff;display:flex;flex-direction:column;align-items:center}
.nav{width:100%;max-width:1200px;display:flex;align-items:center;justify-content:space-between;padding:22px 0}.lg{font-size:22px;font-weight:700;display:flex;gap:10px;align-items:center}.lg i{width:34px;height:34px;border-radius:10px;background:#fff;color:#6d28d9;display:grid;place-items:center;font-style:normal}
.links{display:flex;gap:32px;font-size:15px;opacity:.9}.nb{display:flex;gap:12px;align-items:center;font-size:15px}
.btn{padding:12px 24px;border-radius:10px;font-weight:600;font-size:16px}.w{background:#fff;color:#4f46e5;box-shadow:0 8px 24px rgba(0,0,0,.2)}.o{border:2px solid rgba(255,255,255,.6)}
.badge{margin-top:30px;background:rgba(255,255,255,.15);border:1px solid rgba(255,255,255,.3);border-radius:999px;padding:7px 16px;font-size:14px;font-weight:500}
h1{font-size:72px;line-height:1.08;font-weight:800;text-align:center;margin:22px 0 16px;max-width:900px;letter-spacing:-.02em}h1 span{background:linear-gradient(90deg,#fde68a,#f9a8d4);-webkit-background-clip:text;color:transparent}
.sub{font-size:20px;line-height:1.55;text-align:center;max-width:680px;opacity:.9}
.ctas{display:flex;gap:16px;margin:28px 0 22px}
.proof{display:flex;align-items:center;gap:12px;font-size:14px;opacity:.95}.av{display:flex}.av i{width:30px;height:30px;border-radius:50%;border:2px solid #4f46e5;margin-left:-8px;background:linear-gradient(135deg,#f9a8d4,#a78bfa)}.av i:first-child{margin:0}
.card{background:#fff;color:#111827;border-radius:20px;box-shadow:0 30px 60px rgba(0,0,0,.3);width:640px;margin-top:30px;padding:20px 24px}
.card .h{display:flex;justify-content:space-between;font-weight:600;margin-bottom:8px}.card .r{display:flex;justify-content:space-between;padding:9px 0;border-top:1px solid #f3f4f6;font-size:14px;align-items:center}.bd{padding:3px 10px;border-radius:999px;font-size:12px;font-weight:500}
.fr{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;width:100%;max-width:1200px;margin-top:34px}.f{background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);border-radius:18px;padding:22px 24px}.f .e{font-size:28px}.f h3{font-size:19px;margin:8px 0 6px}.f p{font-size:14.5px;line-height:1.5;opacity:.9}
`,`<div class="nav"><div class="lg"><i>T</i>Tidewell</div><div class="links"><span>Product</span><span>Pricing</span><span>Customers</span><span>Docs</span></div><div class="nb"><span>Sign in</span><span class="btn w" style="padding:10px 20px;font-size:15px">Get started</span></div></div>
<div class="badge">✨ Now with multi-currency invoices</div>
<h1>Invoicing that gets you <span>paid on time.</span></h1>
<div class="sub">Send professional invoices in under a minute, remind clients automatically, and see who has paid, all in one place.</div>
<div class="ctas"><span class="btn w">Start free →</span><span class="btn o">Book a demo</span></div>
<div class="proof"><div class="av"><i></i><i></i><i></i><i></i></div>Trusted by 12,400 freelancers in 61 countries</div>
<div class="card"><div class="h"><span>Invoices</span><span style="color:#6b7280;font-weight:500;font-size:14px">Outstanding €6,180.00</span></div>${inv.map(r=>`<div class="r"><span style="width:60px;color:#6b7280">${r[0]}</span><span style="flex:1;font-weight:500">${r[1]}</span><span style="width:110px;color:#6b7280">${r[4]}</span><span style="width:100px;font-weight:600;text-align:right;margin-right:16px">${r[2]}</span><span class="bd" style="${bb[r[3]]};width:68px;text-align:center">${r[3]}</span></div>`).join('')}</div>
<div class="fr">${feats.map(f=>`<div class="f"><div class="e">${f[2]}</div><h3>${f[0]}</h3><p>${f[1]}</p></div>`).join('')}</div>`);
write('land-before',before);
const dotc={Sent:'#2b6cb0',Paid:'#2f7a4f',Overdue:'#b4432a'};
const after=page('Landing — after',`
body{font-family:'Instrument Sans',sans-serif;background:#f5f2ea;color:#1a1a17;font-feature-settings:"tnum"}
.nav{height:72px;display:flex;align-items:center;padding:0 72px;gap:48px;border-bottom:1px solid #e3dfd3}.lg{font-weight:600;font-size:18px;letter-spacing:-.01em;display:flex;align-items:center;gap:9px}.lg i{width:22px;height:22px;border-radius:50%;background:#1a1a17;position:relative}.lg i:after{content:"";position:absolute;left:6px;top:6px;width:10px;height:10px;border-radius:50%;background:#f5f2ea}
.links{display:flex;gap:30px;font-size:14.5px;color:#55534b;font-weight:500}.nr{margin-left:auto;display:flex;gap:22px;align-items:center;font-size:14.5px;font-weight:500}
.btn{display:inline-flex;align-items:center;gap:8px;height:46px;padding:0 22px;border-radius:8px;font-weight:600;font-size:15.5px;background:#1a1a17;color:#f5f2ea}.btn.g{background:transparent;color:#1a1a17;border:1px solid #bfb9a6}.btn.s{height:36px;font-size:14px;padding:0 16px}
.hero{display:grid;grid-template-columns:660px 1fr;padding:88px 0 0 72px;gap:56px}
.tag{font:500 12px 'JetBrains Mono';letter-spacing:.07em;text-transform:uppercase;color:#a6502d;display:flex;align-items:center;gap:10px}.tag:before{content:"";width:22px;height:1px;background:#a6502d}
h1{font-size:74px;line-height:1.01;font-weight:600;letter-spacing:-.035em;margin:20px 0 22px}
.sub{font-size:20px;line-height:1.55;color:#55534b;max-width:540px}.ctas{display:flex;gap:12px;margin:36px 0 34px}
.proof{display:flex;align-items:center;gap:14px;font-size:14px;color:#55534b;padding-top:22px;border-top:1px solid #e3dfd3;max-width:520px}.proof b{color:#1a1a17;font-weight:600}
.panel{background:#fff;border:1px solid #ddd8c8;border-right:0;border-radius:12px 0 0 12px;margin-top:6px;overflow:hidden;box-shadow:0 1px 0 #fff inset}
.ph{display:flex;align-items:center;justify-content:space-between;padding:18px 22px;border-bottom:1px solid #eeeadd}.ph b{font-weight:600;font-size:15px}
.tabs{display:flex;gap:20px;padding:0 22px;border-bottom:1px solid #eeeadd;font-size:13px;color:#8a8677;font-weight:500}.tabs span{padding:13px 0}.tabs .on{color:#1a1a17;box-shadow:0 1px 0 #1a1a17}
.tt{display:flex;gap:48px;padding:30px 22px;border-bottom:1px solid #eeeadd}.tt div small{display:block;font:500 10.5px 'JetBrains Mono';letter-spacing:.06em;text-transform:uppercase;color:#8a8677;margin-bottom:6px}.tt div span{font-size:36px;font-weight:600;letter-spacing:-.025em}
.row{display:flex;align-items:center;padding:0 22px;height:76px;border-bottom:1px solid #f1eee3;font-size:15.5px}.row:last-child{border:0}.row .n{width:56px;font:12px 'JetBrains Mono';color:#8a8677}.row .c{flex:1;font-weight:500}.row .d{width:104px;color:#77735f;font-size:13px}.row .a{width:96px;text-align:right;font-weight:600;margin-right:30px}.row .s{width:84px;display:flex;align-items:center;gap:7px;font-weight:500;font-size:13px}.row .s i{width:7px;height:7px;border-radius:50%}
.feats{position:absolute;left:72px;right:72px;bottom:56px;display:grid;grid-template-columns:repeat(3,1fr);border-top:1px solid #1a1a17}.feats>div{padding:20px 32px 0 0}.feats>div+div{padding-left:32px;border-left:1px solid #e3dfd3}
.feats small{font:500 11px 'JetBrains Mono';color:#a6502d;letter-spacing:.07em}.feats h3{font-size:19px;font-weight:600;letter-spacing:-.01em;margin:10px 0 6px}.feats p{font-size:14.5px;line-height:1.5;color:#55534b;max-width:340px}
`,`<div class="nav"><div class="lg"><i></i>Tidewell</div><div class="links"><span>Product</span><span>Pricing</span><span>Customers</span><span>Docs</span></div><div class="nr"><span>Sign in</span><span class="btn s">Get started</span></div></div>
<div class="hero"><div><div class="tag">Now with multi-currency invoices</div>
<h1 style="white-space:nowrap">Invoicing that gets<br>you paid on time.</h1>
<div class="sub">Send professional invoices in under a minute, remind clients automatically, and see who has paid, all in one place.</div>
<div class="ctas"><span class="btn">Start free ${ic('arrow-up-right',17,2)}</span><span class="btn g">Book a demo</span></div>
<div class="proof"><span style="display:flex;gap:2px">${[...'NFKBH'].map((c,i)=>`<i style="width:26px;height:26px;border-radius:50%;background:${['#1a1a17','#a6502d','#2f7a4f','#2b6cb0','#8a8677'][i]};color:#fff;font:600 10px 'Instrument Sans';display:grid;place-items:center;font-style:normal;margin-left:${i?-6:0}px;border:2px solid #f5f2ea">${c}</i>`).join('')}</span><span>Trusted by <b>12,400 freelancers</b> in 61 countries</span></div></div>
<div class="panel"><div class="ph"><b>Invoices</b><span style="font-size:13px;color:#77735f">Outstanding <b style="color:#1a1a17;margin-left:4px">€6,180.00</b></span></div>
<div class="tabs"><span class="on">All</span><span>Sent</span><span>Paid</span><span>Overdue</span></div>
<div class="tt"><div><small>Outstanding</small><span>€6,180.00</span></div><div><small>Overdue</small><span style="color:#b4432a">€3,780.00</span></div><div><small>Paid · Nov</small><span>€1,150.00</span></div></div>
${inv.map(r=>`<div class="row"><span class="n">${r[0]}</span><span class="c">${r[1]}</span><span class="d">${r[4]}</span><span class="a">${r[2]}</span><span class="s"><i style="background:${dotc[r[3]]}"></i>${r[3]}</span></div>`).join('')}</div></div>
<div class="feats">${feats.map((f,i)=>`<div><small>0${i+1}</small><h3>${f[0]}</h3><p>${f[1]}</p></div>`).join('')}</div>`);
write('land-after',after);
