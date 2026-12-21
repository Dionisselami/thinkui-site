const {ic,page,write}=require('./lib');
const plans=[['Starter','€0','Free forever','For trying Tidewell on a few invoices.',['5 invoices per month','1 currency','Email support'],'Start free'],
['Pro','€15','per month','For freelancers who invoice every week.',['Unlimited invoices','34 currencies','Automatic reminders','Bank matching'],'Start free trial'],
['Studio','€39','per month','For small studios sharing one account.',['Everything in Pro','5 team seats','Client portal','Priority support'],'Contact sales']];
const before=page('Pricing — before',`
body{font-family:Inter,sans-serif;background:linear-gradient(180deg,#f5f3ff,#fff);color:#111827;display:flex;flex-direction:column;align-items:center}
.nav{width:100%;max-width:1200px;display:flex;align-items:center;justify-content:space-between;padding:22px 0}.lg{font-size:20px;font-weight:700;display:flex;gap:10px;align-items:center}.lg i{width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;display:grid;place-items:center;font-style:normal}
.nl{display:flex;gap:28px;font-size:15px;color:#6b7280}.nl .on{color:#6d28d9;font-weight:600}.nb{font-size:15px;display:flex;gap:16px;align-items:center}.b{padding:9px 18px;border-radius:9px;color:#fff;font-weight:600;font-size:14px;background:linear-gradient(90deg,#7c3aed,#6366f1)}
h1{font-size:52px;font-weight:800;margin-top:36px;letter-spacing:-.02em}.sub{font-size:19px;color:#6b7280;margin:10px 0 36px}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:28px;width:1100px}.c{background:#fff;border:1px solid #e5e7eb;border-radius:20px;padding:32px;box-shadow:0 4px 16px rgba(0,0,0,.06);position:relative;text-align:center}
.c.p{border:2px solid #7c3aed;box-shadow:0 20px 40px rgba(124,58,237,.25);transform:scale(1.04)}.pop{position:absolute;top:-14px;left:50%;transform:translateX(-50%);background:linear-gradient(90deg,#7c3aed,#ec4899);color:#fff;font-size:12px;font-weight:600;padding:5px 14px;border-radius:999px;white-space:nowrap}
h3{font-size:22px;font-weight:700}.d{color:#6b7280;font-size:14px;margin:6px 0 18px}.pr{font-size:48px;font-weight:800}.pr small{font-size:15px;color:#6b7280;font-weight:500}
ul{list-style:none;text-align:left;margin:22px 0 26px}li{padding:7px 0;font-size:15px;color:#374151}li:before{content:"✅ ";}
.cta{display:block;padding:12px;border-radius:10px;font-weight:600;border:1px solid #d1d5db;color:#111827}.p .cta{background:linear-gradient(90deg,#7c3aed,#6366f1);color:#fff;border:0}
`,`<div class="nav"><div class="lg"><i>T</i>Tidewell</div><div class="nl"><span>Product</span><span class="on">Pricing</span><span>Customers</span><span>Docs</span></div><div class="nb"><span>Sign in</span><span class="b">Get started</span></div></div>
<h1>Simple, transparent pricing</h1><div class="sub">Start free. Upgrade when you outgrow it.</div>
<div class="g">${plans.map((p,i)=>`<div class="c ${i==1?'p':''}">${i==1?'<div class="pop">⭐ Most Popular</div>':''}<h3>${p[0]}</h3><div class="d">${p[3]}</div><div class="pr">${p[1]}<small> ${p[2]==='per month'?'/ month':''}</small></div><div style="font-size:13px;color:#6b7280;height:18px">${p[2]==='per month'?'':p[2]}</div><ul>${p[4].map(f=>`<li>${f}</li>`).join('')}</ul><span class="cta">${p[5]}</span></div>`).join('')}</div>`);
write('price-before',before);
const after=page('Pricing — after',`
body{font-family:'Instrument Sans',sans-serif;background:#f5f2ea;color:#1a1a17;font-feature-settings:"tnum"}
.nav{height:72px;display:flex;align-items:center;padding:0 72px;gap:48px;border-bottom:1px solid #e3dfd3}.lg{font-weight:600;font-size:18px;display:flex;align-items:center;gap:9px}.lg i{width:22px;height:22px;border-radius:50%;background:#1a1a17;position:relative}.lg i:after{content:"";position:absolute;left:6px;top:6px;width:10px;height:10px;border-radius:50%;background:#f5f2ea}
.links{display:flex;gap:30px;font-size:14.5px;color:#55534b;font-weight:500}.links .on{color:#1a1a17}.nr{margin-left:auto;display:flex;gap:22px;align-items:center;font-size:14.5px;font-weight:500}.btn{display:inline-flex;align-items:center;height:36px;padding:0 16px;border-radius:8px;font-weight:600;font-size:14px;background:#1a1a17;color:#f5f2ea}
.hd{padding:96px 72px 52px;display:flex;justify-content:space-between;align-items:flex-end}.tag{font:500 12px 'JetBrains Mono';letter-spacing:.07em;text-transform:uppercase;color:#a6502d}
h1{font-size:64px;font-weight:600;letter-spacing:-.035em;line-height:1.02;margin-top:16px}.sub{font-size:19px;color:#55534b;max-width:360px;line-height:1.5}
.tbl{margin:0 72px;display:grid;grid-template-columns:repeat(3,1fr);border:1px solid #1a1a17;border-radius:12px;background:#fbf9f3;overflow:hidden}
.c{padding:36px 32px 34px;display:flex;flex-direction:column}.c+.c{border-left:1px solid #ddd8c8}.c.p{background:#1a1a17;color:#f5f2ea}
.c small{font:500 11.5px 'JetBrains Mono';letter-spacing:.07em;text-transform:uppercase;color:#8a8677}.c.p small{color:#bdb6a2}
.pr{font-size:60px;font-weight:600;letter-spacing:-.04em;margin:16px 0 4px;line-height:1}.pr span{font-size:15px;letter-spacing:0;font-weight:500;color:#8a8677;margin-left:6px}.c.p .pr span{color:#bdb6a2}
.d{font-size:15px;color:#55534b;margin:6px 0 22px;line-height:1.45;min-height:44px}.c.p .d{color:#d6d0be}
ul{list-style:none;border-top:1px solid #ddd8c8;margin-bottom:26px}.c.p ul{border-color:#3a3a35}li{display:flex;gap:10px;align-items:center;padding:14px 0;border-bottom:1px solid #e9e5d8;font-size:15px}.c.p li{border-color:#2d2d29}li svg{color:#a6502d}.c.p li svg{color:#e9a98a}
.cta{margin-top:auto;display:flex;align-items:center;justify-content:center;height:46px;border-radius:8px;font-weight:600;font-size:15px;border:1px solid #bfb9a6}.c.p .cta{background:#f5f2ea;color:#1a1a17;border-color:#f5f2ea}
.note{margin:22px 72px 0;display:flex;gap:28px;color:#77735f;font-size:13.5px}.note span{display:flex;gap:8px;align-items:center}
`,`<div class="nav"><div class="lg"><i></i>Tidewell</div><div class="links"><span>Product</span><span class="on">Pricing</span><span>Customers</span><span>Docs</span></div><div class="nr"><span>Sign in</span><span class="btn">Get started</span></div></div>
<div class="hd"><div><div class="tag">Pricing</div><h1>Simple, transparent<br>pricing</h1></div><div class="sub">Start free. Upgrade when you outgrow it.</div></div>
<div class="tbl">${plans.map((p,i)=>`<div class="c ${i==1?'p':''}"><small>${p[0]}${i==1?' · most popular':''}</small><div class="pr">${p[1]}<span>${p[2]==='per month'?'/ month':p[2]}</span></div><div class="d">${p[3]}</div><ul>${p[4].map(f=>`<li>${ic('check',16,2)}${f}</li>`).join('')}</ul><span class="cta">${p[5]}</span></div>`).join('')}</div>`);
write('price-after',after);
