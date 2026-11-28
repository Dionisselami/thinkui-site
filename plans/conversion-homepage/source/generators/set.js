const {ic,page,write}=require('./lib');
const notifs=[['Invoice paid','Email me when a client pays an invoice',1],['Payment reminders sent','Email me a copy when a reminder goes out',1],['Weekly summary','Every Monday at 8:00',0],['Product updates','News about new Tidewell features',0]];
const fields=[['Full name','Nora Fischer'],['Email','nora@fischer.studio'],['Business name','Fischer Studio'],['Timezone','Europe/Berlin (GMT+1)']];
const before=page('Settings — before',`
body{font-family:Inter,sans-serif;background:#f3f4f6;color:#111827;display:flex;flex-direction:column;align-items:center}
.nav{width:100%;background:#fff;border-bottom:1px solid #e5e7eb;height:64px;display:flex;align-items:center;justify-content:space-between;padding:0 48px}.lg{font-weight:700;font-size:19px;display:flex;gap:10px;align-items:center}.lg i{width:32px;height:32px;border-radius:9px;background:linear-gradient(135deg,#8b5cf6,#6366f1);color:#fff;display:grid;place-items:center;font-style:normal}
.nl{display:flex;gap:28px;font-size:14px;color:#6b7280}.nl .on{color:#6d28d9;font-weight:600}.av{width:34px;height:34px;border-radius:50%;background:linear-gradient(135deg,#a78bfa,#ec4899);color:#fff;display:grid;place-items:center;font-size:12px;font-weight:600}
.w{width:760px;padding-top:14px}h1{font-size:30px;font-weight:700}.sub{color:#6b7280;font-size:14px;margin:4px 0 12px}
.tabs{display:flex;gap:6px;background:#e5e7eb;padding:4px;border-radius:10px;width:fit-content;margin-bottom:16px}.tabs span{padding:7px 16px;border-radius:7px;font-size:14px;font-weight:500;color:#4b5563}.tabs .on{background:#fff;color:#111827;box-shadow:0 1px 2px rgba(0,0,0,.1)}
.card{background:#fff;border-radius:16px;box-shadow:0 1px 3px rgba(0,0,0,.1);padding:18px 24px;margin-bottom:14px;border:1px solid #e5e7eb}
h3{font-size:18px;font-weight:600}.hs{font-size:13px;color:#6b7280;margin:2px 0 14px}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px 16px}label{display:block;font-size:13px;font-weight:500;color:#374151;margin-bottom:5px}.in{border:1px solid #d1d5db;border-radius:8px;padding:9px 12px;font-size:14px;background:#fff}
.btn{display:inline-block;padding:9px 18px;border-radius:8px;font-size:14px;font-weight:500;color:#fff;background:linear-gradient(90deg,#7c3aed,#6366f1);box-shadow:0 4px 10px rgba(124,58,237,.3)}.btn.o{background:#fff;color:#374151;border:1px solid #d1d5db;box-shadow:none}.btn.r{background:#dc2626;box-shadow:none}
.n{display:flex;justify-content:space-between;align-items:center;padding:8px 0}.n b{font-weight:500;font-size:14px}.n div div{font-size:13px;color:#6b7280}
.tg{width:44px;height:24px;border-radius:12px;background:#d1d5db;position:relative}.tg.on{background:#7c3aed}.tg:after{content:"";position:absolute;top:2px;left:2px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.3)}.tg.on:after{left:22px}
`,`<div class="nav"><div class="lg"><i>T</i>Tidewell</div><div class="nl"><span>Invoices</span><span>Clients</span><span>Reports</span><span class="on">Settings</span></div><div class="av">NF</div></div>
<div class="w"><h1>Settings</h1><div class="sub">Manage your profile, notifications and billing.</div>
<div class="tabs"><span class="on">Profile</span><span>Notifications</span><span>Billing</span><span>Security</span></div>
<div class="card"><h3>Profile</h3><div class="hs">Your personal and business details.</div><div class="grid">${fields.map(f=>`<div><label>${f[0]}</label><div class="in">${f[1]}</div></div>`).join('')}</div><div style="margin-top:14px"><span class="btn">Save changes</span></div></div>
<div class="card"><h3>Notifications</h3><div class="hs">Choose what lands in your inbox.</div>${notifs.map(n=>`<div class="n"><div><b>${n[0]}</b><div>${n[1]}</div></div><div class="tg ${n[2]?'on':''}"></div></div>`).join('')}</div>
<div class="card" style="display:flex;justify-content:space-between;align-items:center"><div><h3>Plan</h3><div style="font-size:14px;margin-top:6px"><b>Pro</b> · €15 per month</div><div class="hs" style="margin:2px 0 0">Renews Dec 14, 2026</div></div><span class="btn o">Manage billing</span></div>
<div class="card" style="border-color:#fecaca;display:flex;justify-content:space-between;align-items:center"><div><h3 style="color:#b91c1c">Delete account</h3><div class="hs" style="margin:2px 0 0">Permanently delete your account and all invoices. This can't be undone.</div></div><span class="btn r">Delete account</span></div></div>`);
write('set-before',before);
const after=page('Settings — after',`
body{font-family:'Instrument Sans',sans-serif;background:#fbfbfa;color:#17171a;font-size:14px;display:flex;flex-direction:column}
.top{height:52px;border-bottom:1px solid #e8e8e4;display:flex;align-items:center;padding:0 24px;gap:28px}.lg{font-weight:600;font-size:15px;display:flex;gap:9px;align-items:center}.lg i{width:20px;height:20px;border-radius:50%;background:#17171a;position:relative}.lg i:after{content:"";position:absolute;left:6px;top:6px;width:8px;height:8px;border-radius:50%;background:#fbfbfa}
.tl{display:flex;gap:22px;color:#77776f;font-weight:500;font-size:13.5px}.tl .on{color:#17171a}.av{margin-left:auto;width:26px;height:26px;border-radius:50%;background:#17171a;color:#fff;display:grid;place-items:center;font-size:10px;font-weight:600}
.body{display:flex;flex:1}
.side{width:240px;border-right:1px solid #e8e8e4;padding:24px 14px;background:#f6f6f3}.side h4{font:500 10.5px 'JetBrains Mono';letter-spacing:.08em;color:#8b8b85;text-transform:uppercase;padding:0 10px 10px}
.si{display:flex;align-items:center;gap:10px;padding:0 10px;height:34px;border-radius:6px;font-weight:500;color:#55554f}.si.on{background:#ebebe6;color:#17171a}.si svg{color:#8b8b85}.si.on svg{color:#17171a}
main{flex:1;padding:40px 64px 0;max-width:1060px}
h1{font-size:26px;font-weight:600;letter-spacing:-.02em}.sub{color:#77776f;margin:4px 0 26px}
.sec{margin-bottom:28px}.sh{font:500 10.5px 'JetBrains Mono';letter-spacing:.08em;color:#8b8b85;text-transform:uppercase;margin-bottom:8px}
.box{border:1px solid #e1e1dc;border-radius:10px;background:#fff}.row{display:flex;align-items:center;justify-content:space-between;padding:0 20px;min-height:54px;border-bottom:1px solid #f1f1ed}.row:last-child{border:0}
.row b{font-weight:500;display:block}.row small{color:#77776f;font-size:12.5px;display:block;margin-top:1px}
.v{display:flex;align-items:center;gap:8px;width:280px;height:34px;border:1px solid #e1e1dc;border-radius:7px;padding:0 11px;background:#fbfbfa;font-size:13.5px}.v svg{margin-left:auto;color:#8b8b85}
.tg{width:34px;height:20px;border-radius:10px;background:#d6d6d0;position:relative}.tg.on{background:#17171a}.tg:after{content:"";position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff}.tg.on:after{left:16px}
.btn{display:inline-flex;align-items:center;height:32px;padding:0 13px;border-radius:7px;font-weight:600;font-size:13px;border:1px solid #d6d6d0;background:#fff}.btn.d{background:#17171a;color:#fff;border-color:#17171a}.btn.r{color:#b4321e;border-color:#ecc5bd}
.pl{display:inline-flex;font:500 11px 'JetBrains Mono';background:#ebebe6;border-radius:5px;padding:2px 7px;margin-left:8px;color:#55554f;letter-spacing:.03em}
.avatar{width:36px;height:36px;border-radius:50%;background:#17171a;color:#fff;display:grid;place-items:center;font-weight:600;font-size:13px}
.save{position:absolute;bottom:0;left:240px;right:0;height:56px;border-top:1px solid #e8e8e4;background:#fbfbfa;display:flex;align-items:center;justify-content:flex-end;padding:0 48px;gap:10px}
`,`<div class="top"><div class="lg"><i></i>Tidewell</div><div class="tl"><span>Invoices</span><span>Clients</span><span>Reports</span><span class="on">Settings</span></div><div class="av">NF</div></div>
<div class="body"><div class="side"><h4>Account</h4>${[['user','Profile',1],['bell','Notifications'],['credit-card','Billing'],['shield-lock','Security']].map(([i,n,o])=>`<div class="si ${o?'on':''}">${ic(i,16,1.6)}${n}</div>`).join('')}</div>
<main><h1>Settings</h1><div class="sub">Manage your profile, notifications and billing.</div>
<div class="sec"><div class="sh">Profile</div><div class="box">${fields.map(f=>`<div class="row"><b>${f[0]}</b><div class="v">${f[1]}${f[0]==='Timezone'?ic('selector',14,1.75):''}</div></div>`).join('')}</div></div>
<div class="sec"><div class="sh">Notifications</div><div class="box">${notifs.map(n=>`<div class="row"><div><b>${n[0]}</b><small>${n[1]}</small></div><div class="tg ${n[2]?'on':''}"></div></div>`).join('')}</div></div>
<div class="sec"><div class="sh">Plan</div><div class="box"><div class="row" style="min-height:64px"><div><b>Pro<span class="pl">€15 / month</span></b><small>Renews Dec 14, 2026</small></div><span class="btn">Manage billing</span></div></div></div>
<div class="sec"><div class="sh" style="color:#b4321e">Danger zone</div><div class="box" style="border-color:#ecc5bd"><div class="row" style="min-height:64px"><div><b>Delete account</b><small>Permanently delete your account and all invoices. This can't be undone.</small></div><span class="btn r">Delete account</span></div></div></div>
</main></div><div class="save"><span class="btn">Cancel</span><span class="btn d">Save changes</span></div>`);
write('set-after',after);
