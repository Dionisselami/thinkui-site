#!/usr/bin/env python3
"""Both-arms edits for home_motion_ab: a Motion link in the header nav (and footer) of every page, plus the nav
spacing rule that keeps "How it works" on one line with five links. usage: edit_site2.py SITE_ROOT"""
import glob, os, sys
root = sys.argv[1]
NAV_OLD = '\n      <a href="/pricing">Pricing</a>\n'
NAV_NEW = NAV_OLD + '      <a href="/motion">Motion</a>\n'
NAV_MOTION = NAV_OLD + '      <a href="/motion" aria-current="page">Motion</a>\n'
FOOT_OLD = '<li><a href="/pricing">Pricing</a></li>'
FOOT_NEW = FOOT_OLD + '\n          <li><a href="/motion">Motion</a></li>'
n = 0
for p in sorted(glob.glob(os.path.join(root, "*.html"))):
    t = open(p).read(); name = os.path.basename(p)
    if '<nav class="nav"' not in t:
        continue                       # login.html, signup.html have no site nav
    assert t.count(NAV_OLD) == 1, (name, t.count(NAV_OLD))
    assert 'href="/motion">Motion</a>' not in t, name
    t = t.replace(NAV_OLD, NAV_MOTION if name == "motion.html" else NAV_NEW)
    assert t.count(FOOT_OLD) == 1, (name, "footer")
    t = t.replace(FOOT_OLD, FOOT_NEW)
    open(p, "w").write(t); n += 1
css = os.path.join(root, "assets/css/funnel.css")
s = open(css).read()
assert "HM_NAV_V1" not in s
s += """
/* HM_NAV_V1: five header links (Examples, Docs, Pricing, Motion, How it works) must stay on one line each */
@media (min-width: 901px) {
  .nav > a { white-space: nowrap; padding-left: 9px; padding-right: 9px; }
  .header__inner { gap: 16px; }
}
"""
open(css, "w").write(s)
print("nav+footer link added on %d pages" % n)

# ---- /signup: ?plan=pro must reach Pro checkout. The page has no Pro radio, so signin.js falls back to the ticked
# Monthly radio and "Get Pro" (pricing, Motion, homepage) silently buys Monthly. The Pro option is hidden unless the
# visitor arrived with ?plan=pro, so nobody else sees a change on /signup.
p = os.path.join(root, "signup.html"); t = open(p).read()
STARTER = '<label class="planpick__opt"><input type="radio" name="plan" value="starter" checked>'
assert t.count(STARTER) == 1
i = t.index(STARTER); j = t.index("</label>", i) + len("</label>")
PRO = ('\n          <label class="planpick__opt" data-pro-opt hidden><input type="radio" name="plan" value="pro"> '
       '<span class="planpick__name">Pro</span> <span class="planpick__meta"><b><span data-lp-pro-net>$15.99</span>/mo</b>all 36 UI animations</span></label>')
t = t[:j] + PRO + t[j:]
open(p, "w").write(t)
p = os.path.join(root, "assets/js/signin.js"); s = open(p).read()
OLD = "      if (radio) radio.checked = true;\n"
assert s.count(OLD) == 1
s = s.replace(OLD, "      if (radio) {\n        radio.checked = true;\n        /* HM_PRO_SIGNUP_V1: the Pro option stays hidden unless the visitor came for Pro */\n        var opt = radio.closest ? radio.closest(\"label[hidden]\") : null;\n        if (opt) opt.hidden = false;\n      }\n")
open(p, "w").write(s)
css = os.path.join(root, "assets/css/funnel.css")
c = open(css).read()
c += "\n/* HM_PRO_SIGNUP_V1 */\n.planpick__opt[hidden] { display: none; }\n"
open(css, "w").write(c)
print("signup Pro option added")
