const fs=require('fs');const {ic}=require('./lib');
const logo=fs.readFileSync('ref/logo.svg','utf8').replace(/<svg /,'<svg class="logo" ');
const wall=[['stripe-519466','Stripe','Finance','2026-11-02'],['oura-2564c1','Oura','Health & lifestyle','2026-10-29'],['slack-197abd','Slack','Collaboration','2026-11-02'],['vanta-ede36c','Vanta','Security','2026-10-28'],['tailwindcss-74d70c','Tailwind CSS','Developer tools','2026-10-24'],['float-04884a','Float','Project management','2026-10-24']];
const arrow=ic('arrow-up-right',17,2);
const pairs=[['landing','Landing page','Build a landing page hero for an invoicing app for freelancers.'],['settings','Settings page','Build an account settings page for an invoicing app.'],['pricing','Pricing page','Build a pricing page with three plans for an invoicing app.']];
const css=`
@font-face{font-family:'Instrument Sans';src:url('../ref/instrument-sans-var.woff2') format('woff2');font-weight:400 700;font-display:block}
:root{--bg:#141414;--bg-deep:#0f0f0f;--panel:#1b1b1b;--panel2:#202020;--text:#f7f7f7;--soft:#b8b5b0;--mute:#918d87;--line:rgba(255,255,255,.09);--line2:rgba(255,255,255,.16);--cream:#f0dcc8;--cream2:#f7e8d8;--cream3:#e3cbb1;--ok:#8fd3ae;--err:#f19b8c;--mono:'JetBrains Mono',ui-monospace,monospace}
*{box-sizing:border-box;margin:0;padding:0}html{background:var(--bg)}
body{font-family:'Instrument Sans',system-ui,sans-serif;background:var(--bg);color:var(--text);-webkit-font-smoothing:antialiased;font-size:16px;line-height:1.5;overflow-x:hidden}
.wrap{width:100%;max-width:1320px;margin:0 auto;padding:0 40px}
a{color:inherit;text-decoration:none}
.logo{height:26px;width:auto;display:block}
/* nav */
.navw{position:absolute;top:18px;left:0;right:0;z-index:20}
.nav{display:flex;align-items:center;gap:36px;height:60px;padding:0 10px 0 28px;border-radius:999px;border:1px solid var(--line2);background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,.02)),rgba(20,16,18,.55);backdrop-filter:blur(18px);box-shadow:0 1px 0 rgba(255,255,255,.08) inset,0 14px 40px rgba(0,0,0,.35)}
.nav .links{display:flex;gap:28px;font-size:14.5px;color:var(--soft);font-weight:500}.nav .r{margin-left:auto;display:flex;align-items:center;gap:22px;font-size:14.5px;font-weight:500}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:9px;height:52px;padding:0 28px;border-radius:999px;font-weight:600;font-size:16px;white-space:nowrap}
.btn.c{color:#2b2725;background:linear-gradient(180deg,var(--cream2),var(--cream3));box-shadow:0 1px 0 rgba(255,255,255,.7) inset,0 -1px 0 rgba(0,0,0,.08) inset,0 10px 30px rgba(240,220,200,.16)}
.btn.g{color:var(--text);border:1px solid var(--line2);background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02)),rgba(20,16,18,.5);backdrop-filter:blur(14px);box-shadow:0 1px 0 rgba(255,255,255,.08) inset}
.btn.s{height:42px;padding:0 20px;font-size:14.5px}
/* hero */
.hero{position:relative;padding:176px 0 56px;overflow:hidden;isolation:isolate}
.fog{position:absolute;inset:0 0 0 0;z-index:-2;background:#1e0d0d url('../ref/fog.webp') center top/cover no-repeat}
.fog:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 0,transparent 62%,rgba(20,20,20,.6) 80%,var(--bg) 100%),radial-gradient(ellipse 83% 70% at 50% 28%,rgba(20,20,20,.74) 18%,rgba(20,20,20,.64) 49%,rgba(20,20,20,.28) 84%,rgba(20,20,20,.14)),linear-gradient(180deg,rgba(20,20,20,.3),transparent 20%)}
.hero .in{text-align:center}
.kick{font:500 12px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--cream);opacity:.9;display:inline-flex;gap:10px;align-items:center}
.kick:before,.kick:after{content:"";width:28px;height:1px;background:var(--cream);opacity:.5}
h1{font-size:92px;line-height:.98;font-weight:500;letter-spacing:-.045em;margin:26px auto 26px;max-width:1000px}
.lede{font-size:21px;line-height:1.5;color:#d4d0ca;max-width:640px;margin:0 auto}
.cta{display:flex;gap:14px;justify-content:center;margin:38px 0 22px}
.micro{display:flex;justify-content:center;gap:22px;font:500 12px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:var(--mute);flex-wrap:wrap}.micro span{display:flex;gap:8px;align-items:center}.micro i{width:5px;height:5px;border-radius:50%;background:var(--cream);opacity:.7}
.clients{margin-top:20px;font-size:14px;color:var(--mute)}.clients b{color:var(--soft);font-weight:500}
/* slider */
.cmp{margin:64px auto 0;max-width:1180px;position:relative}
.prompt{display:flex;align-items:center;gap:14px;margin:0 auto 18px;width:fit-content;max-width:100%;padding:10px 20px 10px 14px;border-radius:999px;border:1px solid var(--line2);background:rgba(15,15,15,.7);backdrop-filter:blur(14px);font-size:15px;color:#e8e5df}
.prompt small{font:500 11px var(--mono);letter-spacing:.1em;color:var(--cream);text-transform:uppercase;padding:4px 10px;border-radius:999px;background:rgba(240,220,200,.12);border:1px solid rgba(240,220,200,.28)}
.frame{position:relative;border-radius:20px;padding:10px;border:1px solid var(--line2);background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02)),rgba(18,18,18,.7);box-shadow:0 50px 120px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.1) inset}
.sl{position:relative;aspect-ratio:16/10;border-radius:12px;overflow:hidden;background:#fff}
.sl img,.ps img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top left;display:block}.sl img.phone,.ps img.phone{display:none}
.sl .b{clip-path:inset(0 50% 0 0)}
.hd{position:absolute;top:0;bottom:0;left:50%;width:2px;margin-left:-1px;background:var(--cream);box-shadow:0 0 0 1px rgba(0,0,0,.25)}
.hd i{position:absolute;top:50%;left:50%;width:48px;height:48px;margin:-24px 0 0 -24px;border-radius:50%;background:linear-gradient(180deg,var(--cream2),var(--cream3));display:grid;place-items:center;color:#2b2725;box-shadow:0 8px 24px rgba(0,0,0,.45),0 1px 0 rgba(255,255,255,.7) inset}
.hd i svg{width:22px;height:22px}
.chip{position:absolute;top:18px;display:flex;gap:9px;align-items:center;height:34px;padding:0 15px;border-radius:999px;font-size:13.5px;font-weight:600;background:rgba(15,15,15,.82);color:var(--text);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.14)}
.chip i{width:8px;height:8px;border-radius:50%}
.cap{display:flex;justify-content:space-between;align-items:center;margin-top:20px;font-size:15px;color:var(--soft);padding:0 6px}.cap b{color:var(--text);font-weight:500;font-size:19px;letter-spacing:-.01em}
/* sections */
section{padding:124px 0}
.eyebrow{font:500 12px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--cream);opacity:.85}
h2{font-size:60px;line-height:1.02;font-weight:500;letter-spacing:-.04em;margin:18px 0 16px}
.sub{font-size:19px;color:var(--soft);max-width:600px;line-height:1.55}
.hr{border:0;border-top:1px solid var(--line)}
/* proof */
.proof{padding:84px 0 0}
.stats{display:grid;grid-template-columns:repeat(5,1fr);border-top:1px solid var(--line2);border-bottom:1px solid var(--line)}
.stat{padding:30px 24px 28px 0}.stat+.stat{padding-left:28px;border-left:1px solid var(--line)}
.stat b{display:block;font-size:50px;font-weight:500;letter-spacing:-.04em;line-height:1}.stat span{display:block;margin-top:10px;font-size:14.5px;color:var(--soft);line-height:1.4}
.note{margin-top:16px;font-size:13.5px;color:var(--mute)}
.wall{display:grid;grid-template-columns:repeat(6,1fr);gap:14px;margin-top:44px}
.w img{width:100%;aspect-ratio:8/5;object-fit:cover;border-radius:10px;border:1px solid var(--line2);display:block}
.w b{display:block;margin-top:10px;font-size:14.5px;font-weight:500}.w small{display:block;font:11px var(--mono);letter-spacing:.04em;color:var(--mute);margin-top:2px}
/* how */
.steps{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:56px}
.step{border:1px solid var(--line2);border-radius:22px;background:linear-gradient(180deg,rgba(255,255,255,.04),rgba(255,255,255,.01)),var(--panel);padding:30px 30px 0;display:flex;flex-direction:column;overflow:hidden}
.step .n{font:500 12px var(--mono);letter-spacing:.12em;color:var(--cream)}
.step h3{font-size:28px;font-weight:500;letter-spacing:-.03em;margin:14px 0 8px}.step p{color:var(--soft);font-size:16px;line-height:1.5;min-height:72px}
.vis{margin:26px -30px 0;border-top:1px solid var(--line);background:var(--bg-deep);padding:22px 30px;flex:1;min-height:250px}
pre{font:13px/1.65 var(--mono);color:#d9d5cd;white-space:pre}pre .k{color:#8fd3ae}pre .s{color:var(--cream)}pre .m{color:var(--mute)}
.chat{display:flex;flex-direction:column;gap:12px;font-size:14.5px}
.u{align-self:flex-end;background:var(--panel2);border:1px solid var(--line2);border-radius:16px 16px 4px 16px;padding:11px 15px;max-width:92%}
.tool{border:1px solid var(--line2);border-radius:12px;background:#101010;padding:11px 14px;font:12.5px/1.6 var(--mono);color:var(--soft)}.tool b{color:var(--ok);font-weight:500}.tool em{font-style:normal;color:var(--mute)}
.a{color:var(--soft);font-size:14.5px;line-height:1.5}
.res{display:flex;gap:14px;align-items:center;border:1px solid var(--line2);border-radius:12px;padding:10px;background:#101010}.res img{width:118px;aspect-ratio:8/5;object-fit:cover;border-radius:7px}.res b{font-size:14.5px;font-weight:500;display:block}.res small{display:block;font:11px/1.55 var(--mono);color:var(--mute)}
.res.l{margin-top:10px}
/* more pairs */
.pg{display:grid;grid-template-columns:repeat(3,1fr);gap:22px;margin-top:52px}
.pc{border:1px solid var(--line2);border-radius:20px;background:var(--panel);padding:12px 12px 20px;overflow:hidden}
.ps{position:relative;aspect-ratio:16/10;border-radius:11px;overflow:hidden;background:#fff}.ps .b{clip-path:inset(0 50% 0 0)}.ps .ln{position:absolute;top:0;bottom:0;left:50%;width:2px;margin-left:-1px;background:var(--cream)}
.ps .t{position:absolute;bottom:10px;font:600 10.5px var(--mono);letter-spacing:.06em;text-transform:uppercase;padding:5px 9px;border-radius:999px;background:rgba(15,15,15,.85);color:#f7f7f7}
.pc h4{font-size:19px;font-weight:500;letter-spacing:-.015em;margin:16px 8px 4px}.pc p{font-size:13.5px;color:var(--mute);margin:0 8px;line-height:1.45}.pc p i{font-style:normal;color:var(--soft)}
/* pricing */
.pgrid{display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:52px}
.plan{border:1px solid var(--line2);border-radius:22px;padding:28px 26px 26px;background:var(--panel);display:flex;flex-direction:column}
.plan.f{background:linear-gradient(180deg,rgba(240,220,200,.12),rgba(240,220,200,.03)),var(--panel);border-color:rgba(240,220,200,.45)}
.plan .nm{display:flex;justify-content:space-between;align-items:center;font-size:19px;font-weight:500}
.tag{font:500 10.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#2b2725;background:var(--cream);border-radius:999px;padding:4px 10px}
.pr{font-size:56px;font-weight:500;letter-spacing:-.045em;line-height:1;margin:22px 0 6px}.pr small{font-size:15px;letter-spacing:0;color:var(--mute);font-weight:400;margin-left:6px}.was{font-size:13.5px;color:var(--mute);height:20px}.was s{margin-right:6px}
.pd{font-size:14.5px;color:var(--soft);margin:14px 0 20px;min-height:44px;line-height:1.45}
.plan ul{list-style:none;border-top:1px solid var(--line);margin-bottom:26px}.plan li{display:flex;gap:11px;align-items:center;padding:11px 0;border-bottom:1px solid var(--line);font-size:14.5px;color:#e4e1db}.plan li svg{color:var(--cream)}
.plan .btn{margin-top:auto;width:100%;height:48px;font-size:15px}
.pnote{margin-top:22px;font-size:14px;color:var(--mute);display:flex;gap:10px;align-items:center}.badge{font:500 10.5px var(--mono);letter-spacing:.08em;text-transform:uppercase;color:#2b2725;background:var(--cream);border-radius:999px;padding:4px 10px}
/* faq */
.faq{display:grid;grid-template-columns:460px 1fr;gap:72px}.faq h2{font-size:50px}
.q{border-top:1px solid var(--line2)}.q:last-child{border-bottom:1px solid var(--line)}
.q .h{display:flex;justify-content:space-between;align-items:center;gap:20px;padding:24px 0;font-size:20px;font-weight:500;letter-spacing:-.015em}.q .h svg{color:var(--soft);flex:none}
.q .a{padding:0 60px 26px 0;color:var(--soft);font-size:16.5px;line-height:1.6;margin-top:-6px}
/* final */
.fin{position:relative;text-align:center;padding:150px 0 140px;isolation:isolate;overflow:hidden;border-top:1px solid var(--line)}
.fin:before{content:"";position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse 60% 70% at 50% 60%,rgba(140,30,80,.35),transparent 70%),#0f0f0f}
.fin h2{font-size:68px;max-width:1100px;margin:18px auto 24px;line-height:1}
footer{background:#0f0f0f;border-top:1px solid var(--line);padding:64px 0 40px}
.fg{display:grid;grid-template-columns:1.4fr repeat(4,1fr);gap:40px}.fg p{color:var(--mute);font-size:14px;max-width:290px;margin-top:16px;line-height:1.55}
.fg h5{font:500 11px var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--mute);margin-bottom:16px}.fg li{list-style:none;font-size:14.5px;color:var(--soft);margin-bottom:10px}
.copy{margin-top:48px;padding-top:22px;border-top:1px solid var(--line);font-size:13px;color:var(--mute)}
.mob{display:none}
/* mobile */
@media (max-width:640px){
 body{font-size:15px}.wrap{padding:0 20px}
 .navw{top:12px}.nav{height:52px;padding:0 8px 0 18px;gap:12px}.nav .links,.nav .r .si{display:none}.logo{height:22px}
 .hero{padding:118px 0 0}h1{font-size:48px;letter-spacing:-.04em;margin:20px auto 18px}.lede{font-size:17px}
 .kick{font-size:10.5px;letter-spacing:.1em}.kick:before,.kick:after{width:14px}
 .cta{flex-direction:column;align-items:stretch;margin:28px 0 20px}.btn{height:54px}
 .micro{font-size:10.5px;gap:8px 14px}.clients{font-size:13px}
 .cmp{margin:44px -10px 0}.prompt{border-radius:16px;font-size:13px;align-items:flex-start;padding:10px 12px;gap:10px;text-align:left}.prompt small{flex:none;font-size:9.5px}
 .frame{padding:6px;border-radius:14px}.sl{border-radius:9px}.chip{top:8px;height:26px;font-size:11px;padding:0 10px;gap:6px}.hd i{width:36px;height:36px;margin:-18px 0 0 -18px}.hd i svg{width:17px;height:17px}
 .cap{flex-direction:column;align-items:flex-start;gap:4px;font-size:13.5px}.cap b{font-size:17px}
 section{padding:76px 0}h2{font-size:38px}.sub{font-size:16.5px}.proof{padding-top:56px}
 .stats{grid-template-columns:1fr 1fr}.stat{padding:22px 12px 20px 0!important;border-left:0!important;border-bottom:1px solid var(--line)}.stat:nth-child(even){padding-left:18px!important;border-left:1px solid var(--line)!important}.stat b{font-size:38px}.stat span{font-size:13px}.stat:last-child{grid-column:1/-1}
 .wall{grid-template-columns:1fr 1fr;gap:12px;margin-top:32px}
 .steps{grid-template-columns:1fr;margin-top:36px}.step p{min-height:0}.step{padding:24px 22px 0}.vis{margin:22px -22px 0;padding:20px 22px;min-height:0}pre{font-size:11.5px}
 .pg{grid-template-columns:1fr;margin-top:36px}
 .pgrid{grid-template-columns:1fr;margin-top:36px}.pr{font-size:50px}
 .faq{grid-template-columns:1fr;gap:34px}.q .h{font-size:17.5px;padding:20px 0}.q .a{padding-right:0;font-size:15.5px}
 .fin{padding:96px 0 90px}.fin h2{font-size:40px}.fin h2 br{display:none}.fg{grid-template-columns:1fr 1fr;gap:30px}.fg>div:first-child{grid-column:1/-1}
 .sl img.desk,.ps img.desk{display:none}.sl img.phone,.ps img.phone{display:block}
 .sl{aspect-ratio:390/844}.ps{aspect-ratio:390/844}
 .stat:last-child{display:flex;align-items:baseline;gap:16px;padding-top:18px!important}.stat:last-child b{margin:0}.stat:last-child span{margin:0}
 .res img{width:92px}.pnote{flex-direction:column;align-items:flex-start}
}
`;
const sliderHero=`<div class="cmp"><div class="prompt"><small>Prompt</small><span>“Build a SaaS analytics dashboard for a subscription business.”</span></div>
<div class="frame"><div class="sl"><img class="desk" src="../out/dashboard-after.webp"><img class="desk b" src="../out/dashboard-before.webp"><img class="phone" src="../out/dashboard-after-m.webp"><img class="phone b" src="../out/dashboard-before-m.webp">
<div class="chip" style="left:16px"><i style="background:var(--err)"></i>Without ThinkUI</div><div class="chip" style="right:16px"><i style="background:var(--ok)"></i>With ThinkUI</div>
<div class="hd"><i>${ic('selector',22,2,'transform="rotate(90 0 0)" ')}</i></div></div></div>
<div class="cap"><b>Same prompt. Same agent. With ThinkUI.</b><span>Left: what the agent builds from guesswork. Right: built from real references.</span></div></div>`;
const html=`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ThinkUI — homepage mockup</title><style>${css}</style></head><body>
<div class="navw"><div class="wrap"><div class="nav"><a>${logo}</a><div class="links"><span>Examples</span><span>Docs</span><span>Pricing</span><span>How it works</span></div><div class="r"><span class="si">Sign in</span><span class="btn c s">Try free</span></div></div></div></div>
<header class="hero"><div class="fog"></div><div class="wrap in">
<div class="kick">UI references for your coding agent</div>
<h1>Your agent’s UI stops looking vibecoded.</h1>
<p class="lede">ThinkUI gives Claude Code, Cursor and any MCP client real screens from live products to build from, with the source attached. Same prompt, a design that doesn’t look generic.</p>
<div class="cta"><span class="btn c">Try free, no card ${arrow}</span><span class="btn g">See pricing</span></div>
<div class="micro"><span><i></i>12 free calls</span><span><i></i>No card required</span><span><i></i>Connect in one config block</span></div>
<div class="clients">Works with <b>Claude Code</b>, <b>Cursor</b>, <b>VS Code</b>, <b>Windsurf</b>, <b>Zed</b> and any MCP client.</div>
${sliderHero}</div></header>

<section class="proof"><div class="wrap">
<div class="eyebrow">What your agent gets to look at</div>
<div class="stats">${[['1,565','real screenshots from live products'],['277','products covered'],['3,802','ready-made components, MIT'],['1,698','animated icons as working SVG'],['1,114','written design references']].map(s=>`<div class="stat"><b>${s[0]}</b><span>${s[1]}</span></div>`).join('')}</div>
<div class="note">Measured from the library the server serves. Ask it for <span style="font-family:var(--mono);font-size:12.5px">corpus_stats</span> and it reports the same numbers.</div>
<div class="wall">${wall.map(w=>`<div class="w"><img src="../ref/wall/${w[0]}.jpg"><b>${w[1]}</b><small>${w[2]}<br>Captured ${w[3]}</small></div>`).join('')}</div>
</div></section>

<section style="padding-top:40px"><div class="wrap"><div class="eyebrow">How it works</div><h2>Three steps, once.</h2><p class="sub">No SDK, nothing installed into your project. Your agent asks, ThinkUI answers with evidence.</p>
<div class="steps">
<div class="step"><div class="n">01</div><h3>Connect it</h3><p>Paste one block into your agent’s MCP config in Cursor, Claude Code or any MCP client.</p><div class="vis"><pre><span class="m">// mcp.json</span>
{
  <span class="k">"mcpServers"</span>: {
    <span class="k">"thinkui"</span>: {
      <span class="k">"url"</span>: <span class="s">"https://thinkui.xyz/mcp"</span>,
      <span class="k">"headers"</span>: { <span class="k">"Authorization"</span>: <span class="s">"Bearer …"</span> }
    }
  }
}</pre></div></div>
<div class="step"><div class="n">02</div><h3>Ask in plain language</h3><p>Describe the screen as you normally would. The agent reaches for references instead of inventing them.</p><div class="vis"><div class="chat"><div class="u">Design the onboarding screen for a budgeting app.</div><div class="tool"><b>●</b> thinkui.find_ui_references<br><em>query: “budgeting app onboarding”</em></div><div class="a">Found 3 references. Using the first as the layout.</div></div></div></div>
<div class="step"><div class="n">03</div><h3>Build from something real</h3><p>You get screens to follow, components to paste and assets to ship, with a trail back to the source.</p><div class="vis"><div class="res"><img src="../ref/wall/stripe-519466.jpg"><div><b>Stripe</b><small>Finance · captured 2026-11-02<br>Source and licence attached</small></div></div><div class="res l"><img src="../ref/wall/oura-2564c1.jpg"><div><b>Oura</b><small>Health &amp; lifestyle · captured 2026-10-29<br>Source and licence attached</small></div></div></div></div>
</div></div></section>

<section style="padding-top:20px"><div class="wrap"><div class="eyebrow">More of the same</div><h2>Same prompt, different result.</h2><p class="sub">Every pair is the same app and the same words. The only change is whether the agent had real references.</p>
<div class="pg">${pairs.map(p=>`<div class="pc"><div class="ps"><img class="desk" src="../out/${p[0]}-after.webp"><img class="desk b" src="../out/${p[0]}-before.webp"><img class="phone" src="../out/${p[0]}-after-m.webp"><img class="phone b" src="../out/${p[0]}-before-m.webp"><div class="ln"></div><span class="t" style="left:10px">Without</span><span class="t" style="right:10px">With ThinkUI</span></div><h4>${p[1]}</h4><p><i>“${p[2]}”</i></p></div>`).join('')}</div></div></section>

<section style="padding-top:40px"><div class="wrap"><div class="eyebrow">Pricing</div><h2>Start free. Pay when it earns its keep.</h2><p class="sub">The same server and the same five tools on every plan. Monthly plans change or cancel from your account at any time.</p>
<div class="pgrid">
<div class="plan f"><div class="nm">Free <span class="tag">No card</span></div><div class="pr">$0<small>to start</small></div><div class="was">&nbsp;</div><div class="pd">Try it on a real project before you decide.</div><ul>${['12 free calls','Same five tools','No card, no trial clock'].map(f=>`<li>${ic('check',16,2)}${f}</li>`).join('')}</ul><span class="btn c">Try free, no card</span></div>
<div class="plan"><div class="nm">Starter</div><div class="pr">$7.99<small>/ month</small></div><div class="was"><s>$9.99</s>20% off, applied at checkout</div><div class="pd">Everything the server does, for one project at a time.</div><ul>${['Unlimited tool calls','All five tools, every category','MIT components, icons, materials','Email support'].map(f=>`<li>${ic('check',16,2)}${f}</li>`).join('')}</ul><span class="btn g">Start 3-day trial</span></div>
<div class="plan"><div class="nm">Pro</div><div class="pr">$15.99<small>/ month</small></div><div class="was"><s>$19.99</s>20% off, applied at checkout</div><div class="pd">For work you are shipping under a deadline.</div><ul>${['Everything in Starter','Priority support','New sources land for you first'].map(f=>`<li>${ic('check',16,2)}${f}</li>`).join('')}</ul><span class="btn g">Start 3-day trial</span></div>
<div class="plan"><div class="nm">Lifetime</div><div class="pr">$152<small>once</small></div><div class="was"><s>$190</s>20% off, applied at checkout</div><div class="pd">One payment; access for as long as the service runs.</div><ul>${['Everything in Pro','No renewal, ever','Same terms as Pro'].map(f=>`<li>${ic('check',16,2)}${f}</li>`).join('')}</ul><span class="btn g">Get lifetime</span></div>
</div><div class="pnote"><span class="badge">20% off</span>Paid plans only. Starter and Pro begin with a 3-day free trial, card required at checkout. Prices in USD.</div></div></section>

<section style="padding-top:20px"><div class="wrap faq"><div><div class="eyebrow">FAQ</div><h2>The ones people ask before connecting it.</h2></div><div>
${[['What is MCP?','The Model Context Protocol is the standard way an AI coding agent connects to an outside tool. You add a server to your agent’s config once, and its tools become available in every conversation you have in that client.',1],['Does anything about my project get sent anywhere?','No. Your agent sends ThinkUI a design question and gets an answer from ThinkUI’s own reference library. Your code, files and repository are never sent, and the server cannot reach them.',1],['What happens when it does not know something?','find_ui_elements returns no component and lists the categories that do exist. find_ui_references returns its nearest match and shows why it matched, so a weak hit is visible as a weak hit instead of passing for an answer.',1],['Can I use what it returns in commercial work?','Components, icons and materials are MIT. Screenshots are mixed: some are permissively licensed and the rest are study-only, marked as such in the result that returns them.'],['How do I cancel?','From the billing portal in your account. Cancelling stops the next charge and your key keeps working until the end of the period you paid for.']].map(([q,a,o],i)=>`<div class="q"><div class="h">${q}${ic(i===0?'minus':'plus',22,1.6)}</div>${i===0?`<div class="a">${a}</div>`:''}</div>`).join('')}</div></div></section>

<div class="fin"><div class="wrap"><div class="eyebrow">Ready when you are</div><h2>Stop describing interfaces to your agent. <br>Show it some.</h2><p class="sub" style="margin:0 auto 38px">Connect ThinkUI and give it something real to work from. 12 free calls, no card.</p><div class="cta" style="margin:0"><span class="btn c">Try free, no card ${arrow}</span><span class="btn g">See pricing</span></div></div></div>
<footer><div class="wrap"><div class="fg"><div>${logo}<p>Interface references for coding agents, over MCP. Screens, flows, components, fonts and icons your agent can build with.</p></div>
${[['Start here',['Pricing','Docs','Examples','How it works','FAQ']],['Guides',['MCP server for UI design','Claude Code UI design','Cursor UI design','vs Figma MCP']],['Your account',['Sign in','Create account','Account &amp; keys']],['The fine print',['Terms','Privacy','Sources']]].map(([h,l])=>`<div><h5>${h}</h5><ul>${l.map(x=>`<li>${x}</li>`).join('')}</ul></div>`).join('')}</div><div class="copy">© 2026 ThinkUI</div></div></footer>
</body></html>`;
fs.writeFileSync('home/home.html',html);
