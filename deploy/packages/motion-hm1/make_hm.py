#!/usr/bin/env python3
"""Build the "motion" arm copies of the homepage under SITE_ROOT/hm/ (served only through nginx try_files on "/").
Runs AFTER build_variants.py so the notrial copies (nt/index*.html) already carry the no-trial wording.

   index.html          -> hm/index.html
   index-p30.html      -> hm/index-p30.html
   index-a1.html       -> hm/index-a1.html
   nt/index.html       -> hm/nt/index.html
   nt/index-p30.html   -> hm/nt/index-p30.html

usage: make_hm.py SITE_ROOT
"""
import hashlib, html, json, os, re, shutil, sys

root = sys.argv[1]
HERE = os.path.dirname(os.path.abspath(__file__))
SOURCES = {"index.html": "hm/index.html", "index-p30.html": "hm/index-p30.html", "index-a1.html": "hm/index-a1.html",
           "nt/index.html": "hm/nt/index.html", "nt/index-p30.html": "hm/nt/index-p30.html"}
ARROW = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h9.5M8.5 4l4 4-4 4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def sh(path):
    return hashlib.sha256(open(path, "rb").read()).hexdigest()[:10]


# ---- assets (only the motion arm loads them) ----------------------------------------------------------------
shutil.copy(os.path.join(root if os.path.isfile(os.path.join(root, "src/home-motion.js")) else HERE, "src/home-motion.css"), os.path.join(root, "assets/css/home-motion.css"))
shutil.copy(os.path.join(root if os.path.isfile(os.path.join(root, "src/home-motion.js")) else HERE, "src/home-motion.js"), os.path.join(root, "assets/js/home-motion.js"))
CSS_V = sh(os.path.join(root, "assets/css/home-motion.css")); JS_V = sh(os.path.join(root, "assets/js/home-motion.js"))

meta = json.load(open(os.path.join(root, "assets/motion/meta.json")))["animations"]
cats = []
for a in meta:
    for key, suffix in (("poster", ".webp"), ("clip", ".mp4")):
        a[key] = "/assets/motion/landing-hd/" + a["id"] + suffix
        assert os.path.isfile(os.path.join(root, a[key].lstrip("/"))), a[key]
    if a["category"] not in cats:
        cats.append(a["category"])
assert len(meta) == 36 and len(cats) == 6, (len(meta), len(cats))
free = [a for a in meta if a["sampler"]]
assert len(free) == 6


def esc(s):
    return html.escape(s, quote=True)


def motion_section():
    first = [a for a in meta if a["category"] == cats[0] and a["sampler"]][0]
    chips = "".join('<button class="hmo-chip" type="button" aria-pressed="%s" data-cat="%s">%s</button>'
                    % ("true" if i == 0 else "false", esc(c), esc(c)) for i, c in enumerate(cats))
    lists = []
    for i, c in enumerate(cats):
        items = sorted([a for a in meta if a["category"] == c], key=lambda a: (not a["sampler"], a["n"]))
        rows = "".join('<button class="hmo-b__item" type="button" data-id="%s" data-title="%s" data-free="%d" data-poster="%s" data-clip="%s" aria-current="%s"><img alt="" width="68" height="43" loading="lazy" decoding="async" src="/assets/motion/landing-hd/%s-thumb.webp"><span>%s</span><span>%s</span></button>'
                       % (esc(a["id"]), esc(a["title"]), 1 if a["sampler"] else 0, esc(a["poster"]), esc(a["clip"]),
                          "true" if (i == 0 and a is items[0]) else "false", esc(a["id"]), esc(a["title"]), "Free" if a["sampler"] else "Pro") for a in items)
        lists.append('<div class="hmo-b__list" data-cat="%s"%s>%s</div>' % (esc(c), "" if i == 0 else " hidden", rows))
    return ('''
  <section class="hmo-b" id="motion" aria-labelledby="hmo-b-title">
    <div class="wrap">
      <div class="hmo-b__head" data-reveal>
        <h2 id="hmo-b-title">36 UI animations,<span>ready to copy.</span></h2>
        <p>Try an animation here, then copy the React component or HTML file from the gallery.</p>
      </div>
      <div class="hmo-chips" role="group" aria-label="Animation categories">%(chips)s</div>
      <div class="hmo-b__layout" data-reveal>
        <div class="hmo-b__stage">
          <div class="hmo-b__bar"><b id="hmo-b-name">%(title)s</b><span id="hmo-b-hint">Interactive preview</span></div>
          <div class="hmo-b__view" id="hmo-b-view"><img src="%(poster)s" width="1920" height="1200" alt="%(title)s animation preview" loading="lazy" decoding="async"><button class="hmo-b__play" id="hmo-b-play" type="button" hidden>Play preview</button></div>
        </div>
        <div class="hmo-b__side">
          %(lists)s
          <ul class="hmo-facts"><li><b>6</b> free to copy</li><li><b>All 36</b> with Pro, <s>$19.99</s> $15.99/mo</li></ul>
          <div class="hmo-b__cta"><a class="btn btn--primary" href="/motion">Open the Motion gallery %(arrow)s</a></div>
        </div>
      </div>
    </div>
  </section>
''' % {"title": esc(first["title"]), "poster": esc(first["poster"]), "chips": chips, "lists": "\n          ".join(lists), "arrow": ARROW})


def sub1(t, pat, repl, label, flags=re.S):
    m = list(re.finditer(pat, t, flags))
    assert len(m) == 1, "%s: %d matches" % (label, len(m))
    return t[:m[0].start()] + repl(m[0]) + t[m[0].end():]


def pricing_standard(t):
    """index / index-p30 (+ nt copies): Monthly card (the original block, wording untouched) next to a Pro card."""
    def repl(m):
        sec = m.group(0)
        price = re.search(r'<p class="price-block__price"[^>]*>.*?</p>', sec, re.S).group(0)
        note = re.search(r'<p class="price-block__note">.*?</p>', sec, re.S).group(0)
        actions = re.search(r'<div class="price-block__actions">.*?</div>', sec, re.S).group(0)
        links = re.search(r'<p class="price-block__links">.*?</p>', sec, re.S).group(0)
        assert "data-lp-net" in price and "/signup?plan=starter" in actions and "/signup?plan=lifetime" in links
        pro = ('<div class="hmo-plan hmo-plan--pro">\n'
               '            <p class="hmo-plan__name">Pro</p>\n'
               '            <p class="price-block__price"><b data-lp-pro-net>$15.99</b><span>/month</span><s data-lp-pro-was>was $19.99</s></p>\n'
               '            <p class="price-block__note">Everything in Monthly, plus full code for all 36 <a href="/motion">UI animations</a>, in the MCP tools and the gallery. Billed at checkout, cancel any time.<span data-lp-pro-charged></span></p>\n'
               '            <div class="price-block__actions"><a class="btn btn--primary btn--lg" href="/signup?plan=pro"><span>Get Pro, <span data-lp-pro-net>$15.99</span>/mo</span></a></div>\n'
               '          </div>')
        return ('<section class="section--soft price-block" id="pricing">\n    <div class="wrap">\n      <div class="price-block__inner hmo-pb">\n'
                '        <div class="hmo-pb__cards">\n          <div class="hmo-plan">\n            <p class="hmo-plan__name">Monthly</p>\n            ' + price + '\n            ' + note +
                '\n            ' + actions + '\n          </div>\n          ' + pro + '\n        </div>\n        ' + links + '\n      </div>\n    </div>\n  </section>')
    return sub1(t, r'<section class="section--soft price-block" id="pricing">.*?</section>', repl, "pricing block")


def pricing_a1(t):
    def repl(m):
        sec = m.group(0)
        anchor = re.search(r'<p class="reassure">.*?</p>', sec, re.S).group(0)
        pro = ('\n\n      <div class="hmo-a1pro"><b>Pro</b> <span><b data-lp-pro-net>$15.99</b>/mo <s data-lp-pro-was>was $19.99</s></span>'
               ' <span>Everything in Monthly, plus full code for all 36 <a href="/motion">UI animations</a>. Billed at checkout.<span data-lp-pro-charged></span></span>'
               ' <a class="btn btn--ghost" href="/signup?plan=pro"><span>Get Pro, <span data-lp-pro-net>$15.99</span>/mo</span></a></div>')
        return sec.replace(anchor, anchor + pro)
    return sub1(t, r'<section class="section-pricing" id="pricing">.*?</section>', repl, "a1 pricing block")


def transform(t, name):
    t = pricing_a1(t) if name == "index-a1.html" else pricing_standard(t)
    # Motion section right after the pricing section
    end = t.index("</section>", t.index('id="pricing"')) + len("</section>")
    t = t[:end] + "\n" + motion_section() + t[end:]
    link = '<link rel="stylesheet" href="assets/css/home-motion.css?v=%s">\n' % CSS_V
    assert t.count("</head>") == 1
    t = t.replace("</head>", link + "</head>")
    script = '<script src="assets/js/home-motion.js?v=%s" defer></script>\n' % JS_V
    assert t.count("</body>") == 1
    return t.replace("</body>", script + "</body>")


for src, dst in SOURCES.items():
    t = open(os.path.join(root, src)).read()
    out = transform(t, os.path.basename(src))
    p = os.path.join(root, dst); os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, "w").write(out)
print("hm copies:", ", ".join(SOURCES.values()))
