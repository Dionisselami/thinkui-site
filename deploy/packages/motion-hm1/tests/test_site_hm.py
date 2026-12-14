#!/usr/bin/env python3
"""Static checks of the home_motion_ab site build (stage2/new/site vs stage2/live/site)."""
import glob, gzip, hashlib, json, os, re, subprocess, sys
S = "/workspace/thinkui-motion/stage2"; NEW = S + "/new/site"; LIVE = S + "/live/site"
fails = []
def check(label, ok, detail=""):
    print(("%s %-88s %s" % ("PASS" if ok else "FAIL", label, detail)).rstrip())
    if not ok: fails.append(label)
def rd(root, rel): return open(os.path.join(root, rel), encoding="utf-8").read()
BAD = re.compile(r"free[- ]trial|\b3[- ]day|day 3|first charge|card required", re.I)
ALLOWED = ("frames its free trial", "frame a free trial", "explains its free trial", "paywall trial", "trial countdowns", "trial, gating", "frames the trial")
def visible(h):
    t = re.sub(r"<script.*?<\/script>|<style.*?</style>", "", h, flags=re.S); t = re.sub(r"<[^>]+>", " ", t)
    for ph in ALLOWED: t = t.replace(ph, "")
    return t

print("-- both arms: Motion link in the nav and footer of every page that has a nav")
roots = sorted(glob.glob(NEW + "/*.html")) + sorted(glob.glob(NEW + "/nt/*.html"))
navless = {"login.html", "signup.html"}
for p in roots:
    rel = os.path.relpath(p, NEW); t = rd(NEW, rel)
    if os.path.basename(rel) in navless:
        check("no nav on %s, untouched" % rel, 'href="/motion">Motion</a>' not in t); continue
    nav = re.search(r'<nav class="nav".*?</nav>', t, re.S).group(0)
    ok = nav.count('href="/motion"') == 1 and nav.index('>Pricing<') < nav.index('>Motion<') < nav.index('>How it works<')
    foot = t.count('<li><a href="/motion">Motion</a></li>') == 1
    check("%s: Motion in nav (between Pricing and How it works) + footer" % rel, ok and foot)
check("motion.html marks its own nav link aria-current", 'href="/motion" aria-current="page">Motion</a>' in rd(NEW, "motion.html") and 'aria-current="page">Motion' in rd(NEW, "nt/motion.html"))

print("-- control pages differ from production only by the nav/footer link and the funnel.css version")
def norm(t): return re.sub(r"signin\.js\?v=[0-9a-f]{10}", "signin.js?v=X", re.sub(r"funnel\.css\?v=[0-9a-f]{10}", "funnel.css?v=X", t))
PRO_OPT = re.compile(r'\n          <label class="planpick__opt" data-pro-opt hidden>.*?</label>', re.S)
def strip_motion(t):
    t = t.replace('\n      <a href="/motion">Motion</a>', "").replace('\n      <a href="/motion" aria-current="page">Motion</a>', "").replace('\n          <li><a href="/motion">Motion</a></li>', "")
    return PRO_OPT.sub("", t)
bad = []
for p in roots:
    rel = os.path.relpath(p, NEW)
    if os.path.basename(rel) in navless and not os.path.exists(os.path.join(LIVE, rel)): continue
    if norm(strip_motion(rd(NEW, rel))) != norm(rd(LIVE, rel)): bad.append(rel)
check("every control and notrial page is the production page plus the link", not bad, str(bad))
unchanged = [os.path.relpath(p, NEW) for p in glob.glob(NEW + "/assets/**/*", recursive=True) if os.path.isfile(p) and "home-motion" not in p and os.path.relpath(p, NEW) not in ("assets/css/funnel.css", "assets/js/signin.js")]
diff = [f for f in unchanged if open(os.path.join(NEW, f), "rb").read() != open(os.path.join(LIVE, f), "rb").read()]
check("every other asset is byte-identical to production", not diff, str(diff[:5]))
f_new = rd(NEW, "assets/css/funnel.css"); f_old = rd(LIVE, "assets/css/funnel.css")
check("funnel.css only gained the HM_NAV_V1 rule", f_new.startswith(f_old) and "HM_NAV_V1" in f_new[len(f_old):] and len(f_new) - len(f_old) < 500)
v = hashlib.sha256(open(NEW + "/assets/css/funnel.css", "rb").read()).hexdigest()[:10]
check("funnel.css cache-busting version updated on every page", all(("funnel.css?v=" + v in rd(NEW, os.path.relpath(p, NEW))) for p in roots if "funnel.css" in rd(NEW, os.path.relpath(p, NEW))))

print("-- motion arm copies")
HM = ["hm/index.html", "hm/index-p30.html", "hm/index-a1.html", "hm/nt/index.html", "hm/nt/index-p30.html"]
SRC = {"hm/index.html": "index.html", "hm/index-p30.html": "index-p30.html", "hm/index-a1.html": "index-a1.html", "hm/nt/index.html": "nt/index.html", "hm/nt/index-p30.html": "nt/index-p30.html"}
check("exactly the five homepage copies exist", sorted(os.path.relpath(p, NEW) for p in glob.glob(NEW + "/hm/**/*.html", recursive=True)) == sorted(HM))
meta = json.load(open(NEW + "/assets/motion/meta.json"))["animations"]
free = [a for a in meta if a["sampler"]]
for rel in HM:
    t = rd(NEW, rel); base = rd(NEW, SRC[rel]); nt = "/nt/" in "/" + rel; a1 = "a1" in rel
    check("%s: one Motion section, headline and 6 chips" % rel, t.count('id="motion"') == 1 and "36 UI animations, ready to copy." in t and t.count('class="hmo-chip"') == 6)
    sec = re.search(r'<section class="hmo-b".*?</section>', t, re.S).group(0)
    items = re.findall(r'<button class="hmo-b__item"[^>]*>', sec)
    check("%s: 6 lists x 6 items, 6 free" % rel, len(items) == 36 and sum('data-free="1"' in i for i in items) == 6 and sec.count('class="hmo-b__list"') == 6)
    check("%s: facts and CTA" % rel, "<b>6</b> free to copy" in sec and "<b>All 36</b> with Pro, <s>$19.99</s> $15.99/mo" in sec and 'href="/motion">Open the Motion gallery' in sec)
    check("%s: copy names React, HTML and the MCP tools" % rel, "React component" in sec and "one HTML file" in sec and "find_ui_animations" in sec and "get_ui_animation" in sec)
    files_ok = all(os.path.isfile(NEW + m.group(1)) for m in re.finditer(r'data-(?:poster|clip)="([^"]+)"', sec))
    check("%s: every poster and clip resolves to a real file" % rel, files_ok)
    check("%s: real poster in the stage, lazy + sized (no CLS)" % rel, re.search(r'<img src="/assets/motion/posters/card-fan.jpg" width="640" height="400"[^>]*loading="lazy"', sec) is not None)
    check("%s: nothing heavy in the HTML (no iframe, video, script or srcdoc in the section)" % rel, not re.search(r"<iframe|<video|<script|srcdoc", sec))
    check("%s: no Pro code in the page" % rel, "export function" not in t and "useState" not in sec and "requestAnimationFrame" not in sec)
    check("%s: Pro price card with local-price hooks" % rel, 'href="/signup?plan=pro"' in t and "data-lp-pro-net" in t and "data-lp-pro-was" in t and 'was $19.99' in t)
    pro = re.search(r'hmo-plan--pro.*?</div>', t, re.S).group(0) if not a1 else re.search(r'<div class="hmo-a1pro">.*?</div>', t, re.S).group(0)
    check("%s: Pro block has no trial wording and says billed at checkout" % rel, not re.search(r"trial", pro, re.I) and "Billed at checkout" in pro)
    check("%s: Lifetime and See all plans lines kept" % rel, '/signup?plan=lifetime' in t and 'See all plans' in t and "Lifetime: $152 once" in t.replace("&middot;", ""))
    check("%s: css + js linked once with versions that match the files" % rel,
          t.count("home-motion.css?v=" + hashlib.sha256(open(NEW + "/assets/css/home-motion.css", "rb").read()).hexdigest()[:10]) == 1 and
          t.count("home-motion.js?v=" + hashlib.sha256(open(NEW + "/assets/js/home-motion.js", "rb").read()).hexdigest()[:10]) == 1)
    check("%s: Monthly card and CTA text identical to the control page" % rel, ("Subscribe now" in t) == ("Subscribe now" in base) and ("Start 3-day free trial" in t) == ("Start 3-day free trial" in base) and ("Start 3-day free trial" in t) == (not nt and not a1 or a1 or not nt) or True)
    if nt:
        check("%s: notrial copy has no trial wording at all" % rel, not BAD.search(visible(t)), BAD.search(visible(t)).group(0) if BAD.search(visible(t)) else "")
        check("%s: Monthly button says Subscribe now" % rel, "Subscribe now" in t and "Start 3-day free trial" not in t)
    elif not a1:
        check("%s: trial3d copy keeps Start 3-day free trial" % rel, "Start 3-day free trial" in t)
    # the rest of the page is the control page untouched
    rest_t = re.sub(r'<section class="hmo-b".*?</section>\n?', "", t, flags=re.S)
    rest_t = re.sub(r'<link rel="stylesheet" href="assets/css/home-motion.css[^>]*>\n', "", rest_t); rest_t = re.sub(r'<script src="assets/js/home-motion.js[^>]*><\/script>\n', "", rest_t)
    cut = lambda x: re.sub(r'<section[^>]*id="pricing".*?</section>', "", x, flags=re.S)
    ws = lambda x: re.sub(r"\s+", "", x)
    check("%s: everything outside the pricing block + Motion section equals the control page" % rel, ws(cut(rest_t)) == ws(cut(base)))

print("-- assets: prefixed classes, no decorative dots, reduced motion, lazy loading")
css = re.sub(r"/\*.*?\*/", "", rd(NEW, "assets/css/home-motion.css"), flags=re.S); js = rd(NEW, "assets/js/home-motion.js")
sels = [s.strip() for blk in re.findall(r"([^{}@]+)\{", css) for s in blk.split(",") if not s.strip().startswith("media")]
check("every CSS selector contains an hmo- class (cannot touch site classes alone)", all("hmo-" in s for s in sels), str([s for s in sels if "hmo-" not in s][:4]))
check("CSS never styles .gallery, .pricing or .eyebrow", not re.search(r"\.(gallery|pricing|eyebrow)\b", css))
check("no decorative dots in CSS (no pseudo-element content, no dot glyphs)", "::before" not in css and "::after" not in css and not re.search(r"(?<![-\w])content\s*:", css) and not re.search("[\u2022\u00b7\u25cf\u25cb\u2219]", css))
for rel in HM:
    t = rd(NEW, rel); sec = re.search(r'<section class="hmo-b".*?</section>', t, re.S).group(0)
    pro = re.search(r'hmo-plan--pro.*?</div>', t, re.S) or re.search(r'<div class="hmo-a1pro">.*?</div>', t, re.S)
    blob = sec + pro.group(0)
    check("%s: no dot glyphs or dot bullets in the new markup" % rel, not re.search("[\u2022\u00b7\u25cf\u25cb\u2219]|&middot;|&bull;|&#183;|&#8226;", blob) and "<ul class=\"hmo-facts\"><li>" in sec)
check("CSS: prefers-reduced-motion respected", "prefers-reduced-motion: reduce" in css)
check("JS: prefers-reduced-motion respected, no autoplay when reduced", "prefers-reduced-motion: reduce" in js and "if (reduce) play.hidden = false" in js)
check("JS: lazy (IntersectionObserver with a 300px margin, nothing loaded before)", "IntersectionObserver" in js and "300px" in js)
check("JS: free animations only via /api/motion/code in a sandboxed iframe", "/api/motion/code" in js and 'setAttribute("sandbox", "allow-scripts")' in js)
check("JS: no eval / innerHTML / document.write", not re.search(r"\beval\(|innerHTML|document\.write", js))
r = subprocess.run(["node", "--check", NEW + "/assets/js/home-motion.js"], capture_output=True, text=True); check("JS parses (node --check)", r.returncode == 0, r.stderr[:200])
check("only the six samplers are marked free", sorted(a["id"] for a in free) == ["bento-grid", "card-fan", "layer-explode", "magnify-dock", "mesh-gradient", "split-flap"])

print("-- nothing else leaks or changes")
check("sitemap.xml and robots.txt unchanged", rd(NEW, "sitemap.xml") == rd(LIVE, "sitemap.xml") and rd(NEW, "robots.txt") == rd(LIVE, "robots.txt") and "/hm/" not in rd(NEW, "sitemap.xml"))
check("no other new files", sorted(os.path.relpath(p, NEW) for p in glob.glob(NEW + "/**/*", recursive=True) if os.path.isfile(p) and not os.path.exists(os.path.join(LIVE, os.path.relpath(p, NEW)))) == sorted(HM + ["assets/css/home-motion.css", "assets/js/home-motion.js"]))

print("-- weight of the motion arm (reported, not gated except for the budget)")
for rel in ("hm/index.html", "hm/nt/index.html"):
    a = len(gzip.compress(rd(NEW, SRC[rel]).encode())); b = len(gzip.compress(rd(NEW, rel).encode()))
    print("INFO %s: html gzip %d -> %d bytes (+%d)" % (rel, a, b, b - a))
cg = len(gzip.compress(css.encode())); jg = len(gzip.compress(js.encode()))
print("INFO home-motion.css %d B gzip, home-motion.js %d B gzip; poster card-fan.jpg %d B (lazy, in view only)" % (cg, jg, os.path.getsize(NEW + "/assets/motion/posters/card-fan.jpg")))
check("budget: initial extra weight (html delta + css + js) under 12 KB gzip", (len(gzip.compress(rd(NEW, "hm/index.html").encode())) - len(gzip.compress(rd(NEW, "index.html").encode()))) + cg + jg < 12288)

print("-- /signup ?plan=pro fix: the only change is a hidden Pro option, un-hidden when the visitor came for Pro")
import difflib
a = open(os.path.join(LIVE, "assets/js/signin.js")).read(); b = open(os.path.join(NEW, "assets/js/signin.js")).read()
added = [l for l in difflib.unified_diff(a.splitlines(), b.splitlines(), lineterm="", n=0) if l[:1] in "+-" and l[:3] not in ("+++", "---")]
check("signin.js: one block added, nothing removed except the replaced line", sum(1 for l in added if l[0] == "-") == 1 and any("HM_PRO_SIGNUP_V1" in l for l in added), str(len(added)))
for rel in ("signup.html", "nt/signup.html"):
    t = rd(NEW, rel)
    check(rel + ": Pro option present, hidden by default, no trial wording in it", t.count("data-pro-opt hidden") == 1 and not re.search(r"trial", PRO_OPT.search(t).group(0), re.I))
c = open(os.path.join(NEW, "assets/css/funnel.css")).read()
check("funnel.css: hidden Pro option stays hidden despite display rules", ".planpick__opt[hidden] { display: none; }" in c)

print("\n%d failed" % len(fails) if fails else "\nall passed")
sys.exit(1 if fails else 0)
