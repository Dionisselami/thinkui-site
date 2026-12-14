#!/usr/bin/env python3
"""home_motion_ab routing (harness copied from test_motion_routing.py). Runs the STAGED nginx config for real (a copy of the production nginx binary, on a high port, with a stub
account service on 8788) and checks the notrial_ab routing end to end:
  * 50/50 split on the real client IP, independent of popup30, sticky per IP, bots always control
  * switch off => everyone trial3d and no header to the account service
  * ?qa_trial=... preview wins over everything, sets a 1h cookie, never reaches the account service as the real arm
  * notrial pages served from /nt/, never reachable by URL, security headers kept on every page
  * X-TU-NT / X-TU-NT-QA are replaced (not forwarded) on /api/ and /account, a client cannot forge them

    python tests/test_nginx_routing.py [path-to-nginx-binary]
"""
import http.server, json, os, re, shutil, subprocess, sys, tempfile, threading, time, urllib.request, urllib.error, hashlib, random

ROOT = "/workspace/thinkui-motion/stage2/new/nginx"
SITE = "/workspace/thinkui-motion/stage2/new/site"
NGINX = sys.argv[1] if len(sys.argv) > 1 else "/tmp/ngx/nginx.bin"
PORT, STUB = 18080, 8788
fails = []
def check(label, ok, detail=""):
    print(("%s %-78s %s" % ("PASS" if ok else "FAIL", label, detail)).rstrip())
    if not ok: fails.append(label)

# ---- stub account service: echoes the request headers it received -----------------------------------
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path.startswith("/api/verify-key"):
            auth = self.headers.get("Authorization", "")
            code, extra = (403, {"X-ThinkUI-Reason": "trial_cap"}) if auth.endswith("tk_cap") else \
                          (403, {}) if auth.endswith("tk_pastdue") else (204, {"X-ThinkUI-Plan": "starter"})
            self.send_response(code)
            for k, v in extra.items(): self.send_header(k, v)
            self.send_header("Content-Length", "0"); self.end_headers(); return
        body = json.dumps({"path": self.path, "headers": {k.lower(): v for k, v in self.headers.items()}}).encode()
        self.send_response(200); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(body)))
        self.end_headers(); self.wfile.write(body)
    do_POST = do_GET
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", STUB), H)
threading.Thread(target=srv.serve_forever, daemon=True).start()
srv2 = http.server.ThreadingHTTPServer(("127.0.0.1", 8765), H)   # stands in for the MCP server
threading.Thread(target=srv2.serve_forever, daemon=True).start()

# ---- build the nginx tree ----------------------------------------------------------------------------
T = tempfile.mkdtemp(prefix="ngxt-")
for d in ("conf/conf.d", "conf/snippets", "logs", "tmp"):
    os.makedirs(os.path.join(T, d))
def w(rel, text): open(os.path.join(T, rel), "w").write(text)
for f in os.listdir(os.path.join(ROOT, "conf.d")):
    if f.endswith(".conf"): shutil.copy(os.path.join(ROOT, "conf.d", f), os.path.join(T, "conf/conf.d", f))
shutil.copy(os.path.join(ROOT, "snippets/thinkui-sec.conf"), os.path.join(T, "conf/snippets/"))
# switches are included by absolute path /etc/nginx/...: rewrite to the temp tree
def with_switch(home_on=False, p30_on=True, nt_on=False, hm_on=True):
    w("conf/home-switch.conf", "map $host $tu_ab_switch { default 0; }\n")
    w("conf/p30-switch.conf", "map $host $tu_p30_switch { default %d; }\n" % (1 if p30_on else 0))
    w("conf/nt-switch.conf", "map $host $tu_nt_switch { default %d; }\n" % (1 if nt_on else 0))
    w("conf/hm-switch.conf", "map $host $tu_hm_switch { default %d; }\n" % (int(hm_on)))
for f in os.listdir(os.path.join(T, "conf/conf.d")):
    p = os.path.join(T, "conf/conf.d", f); s = open(p).read()
    s = s.replace("/etc/nginx/thinkui-ab-home-switch.conf", T + "/conf/home-switch.conf")
    s = s.replace("/etc/nginx/thinkui-ab-popup30-switch.conf", T + "/conf/p30-switch.conf")
    s = s.replace("/etc/nginx/thinkui-ab-notrial-switch.conf", T + "/conf/nt-switch.conf")
    s = s.replace("/etc/nginx/thinkui-ab-hm-switch.conf", T + "/conf/hm-switch.conf")
    open(p, "w").write(s)
site = open(os.path.join(ROOT, "sites-available/thinkui")).read()
up = site[:site.index("# ThinkUI")] if "# ThinkUI" in site else ""
m = re.search(r"server \{\n    listen 443 ssl;\n    include snippets/thinkui-sec.conf;\n    listen \[::\]:443 ssl;\n    http2 on;\n    server_name thinkui.xyz;.*?\n\}\n", site, re.S)
assert m, "could not find the thinkui.xyz server block"
block = m.group(0)
block = re.sub(r"    listen 443 ssl;\n", "    listen %d;\n" % PORT, block, count=1)
block = block.replace("    listen [::]:443 ssl;\n", "").replace("    http2 on;\n", "")
block = re.sub(r"\n\s*ssl_[a-z_]+ [^\n]*;", "", block)
block = block.replace("root /var/www/thinkui;", "root %s;" % SITE)
upstream = re.search(r"upstream thinkui_mcp_upstream \{.*?\n\}\n", site, re.S).group(0)
w("conf/proxy_params", "proxy_set_header Host $host;\nproxy_set_header X-Real-IP $remote_addr;\nproxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n")
w("conf/mime.types", "types { text/html html; text/css css; application/javascript js; image/svg+xml svg; image/x-icon ico; text/plain txt; application/json json; video/mp4 mp4; image/jpeg jpg; }\n")
w("conf/nginx.conf", """worker_processes 1; daemon off; pid %(T)s/nginx.pid; error_log %(T)s/logs/error.log info;
events { worker_connections 64; }
http {
  include mime.types; default_type application/octet-stream;
  access_log %(T)s/logs/access.log; client_body_temp_path %(T)s/tmp/b; proxy_temp_path %(T)s/tmp/p; fastcgi_temp_path %(T)s/tmp/f; uwsgi_temp_path %(T)s/tmp/u; scgi_temp_path %(T)s/tmp/s;
  include conf.d/*.conf;
  %(up)s
  %(block)s
}
""" % {"T": T, "up": upstream, "block": block})

proc = None
def start(**sw):
    global proc
    stop(); with_switch(**sw)
    t = subprocess.run([NGINX, "-p", T, "-c", "conf/nginx.conf", "-t"], capture_output=True, text=True)
    if t.returncode: print(t.stderr); sys.exit("nginx -t FAILED")
    proc = subprocess.Popen([NGINX, "-p", T, "-c", "conf/nginx.conf"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    for _ in range(50):
        try: urllib.request.urlopen("http://127.0.0.1:%d/health" % PORT, timeout=1); break
        except urllib.error.HTTPError: break
        except Exception: time.sleep(0.1)
def stop():
    global proc
    if proc: proc.terminate(); proc.wait(timeout=5); proc = None

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k): return None
op = urllib.request.build_opener(NoRedirect)
def get(path, ip="203.0.113.1", ua="Mozilla/5.0 (X11; Linux) Chrome/120 Safari/537.36", headers=None):
    h = {"User-Agent": ua, "CF-Connecting-IP": ip}; h.update(headers or {})
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (PORT, path), headers=h)
    try: r = op.open(req, timeout=5)
    except urllib.error.HTTPError as e: r = e
    return r.status if hasattr(r, "status") else r.code, {k.lower(): v for k, v in r.headers.items()}, r.read().decode("utf-8", "replace")
def echoed(path, **kw):
    s, h, b = get(path, **kw); return s, json.loads(b)["headers"]

def ips(n, seed=1):
    rnd = random.Random(seed); return ["%d.%d.%d.%d" % (rnd.randint(11, 220), rnd.randint(0, 255), rnd.randint(0, 255), rnd.randint(1, 254)) for _ in range(n)]
ALLOWED = ("frames its free trial", "frame a free trial", "explains its free trial", "paywall trial", "trial countdowns", "trial, gating", "frames the trial")
def visible(html):
    t = re.sub(r"<script.*?<\/script>|<style.*?</style>", "", html, flags=re.S)
    t = re.sub(r"<[^>]+>", " ", t)
    for ph in ALLOWED: t = t.replace(ph, "")
    return t
BAD = re.compile(r"free[- ]trial|\b3[- ]day|day 3|first charge|card required", re.I)


# ======================================================================= home_motion_ab routing tests
import collections, math
def chi2_p(table):
    """p-value of a chi-square test of independence for a 2x2 table (1 d.f.)."""
    (a, b), (c, d) = table; n = a + b + c + d
    r1, r2, c1, c2 = a + b, c + d, a + c, b + d
    if min(r1, r2, c1, c2) == 0: return 1.0
    chi = n * (a * d - b * c) ** 2 / float(r1 * r2 * c1 * c2)
    return math.erfc(math.sqrt(chi / 2.0))
def srm_p(a, b):
    n = a + b; e = n / 2.0; chi = (a - e) ** 2 / e + (b - e) ** 2 / e
    return math.erfc(math.sqrt(chi / 2.0))
def sitefile(rel): return open(os.path.join(SITE, rel.lstrip("/")), encoding="utf-8").read()
def cookies(h):
    # urllib folds repeated Set-Cookie into one comma-joined header value in our lowercase dict (last wins), so re-read raw
    return h.get("set-cookie", "")
def raw_get(path, ip="203.0.113.1", ua="Mozilla/5.0 (X11; Linux) Chrome/120 Safari/537.36", headers=None):
    h = {"User-Agent": ua, "CF-Connecting-IP": ip}; h.update(headers or {})
    req = urllib.request.Request("http://127.0.0.1:%d%s" % (PORT, path), headers=h)
    try: r = op.open(req, timeout=5)
    except urllib.error.HTTPError as e: r = e
    return r.status if hasattr(r, "status") else r.code, r.headers.get_all("Set-Cookie") or [], {k.lower(): v for k, v in r.headers.items()}, r.read().decode("utf-8", "replace")
UAS = ["Mozilla/5.0 (Windows NT 10.0) Chrome/120 Safari/537.36", "Mozilla/5.0 (Macintosh; Intel Mac OS X 14) Safari/605.1.15", "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0) Mobile Safari/604.1", "Mozilla/5.0 (X11; Linux x86_64; rv:121.0) Gecko/20100101 Firefox/121.0"]
def arm_of(ip, ua=None, path="/"):
    s, sc, h, b = raw_get(path, ip=ip, ua=ua or UAS[hash(ip) % 4])
    return h.get("x-tu-hm"), sc, h, b

try:
    start(nt_on=True, p30_on=True)
    print("-- assignment: 50/50, cookie pinned, same body as the file on disk")
    N = 1600; IPS = ips(N, seed=7)
    res = []
    for ip in IPS:
        arm, sc, h, b = arm_of(ip); res.append((ip, arm, sc, h, b, h.get("x-tu-nt"), h.get("x-tu-p30")))
    cnt = collections.Counter(r[1] for r in res)
    p = srm_p(cnt["motion"], cnt["control"])
    check("split is 50/50 over %d visitors (SRM p>0.001)" % N, p > 0.001, "motion=%d control=%d p=%.3f" % (cnt["motion"], cnt["control"], p))
    ck_ok = all(any(c.startswith("tu_hm=%s;" % r[1]) and "Max-Age=7776000" in c and "Secure" in c and "SameSite=Lax" in c and "Path=/" in c for c in r[2]) for r in res)
    check("every first visit pins its arm in a 90-day tu_hm cookie", ck_ok)
    check("only motion bodies contain the Motion section", all(('id="motion"' in r[4]) == (r[1] == "motion") for r in res))
    check("only motion bodies contain the Pro price card", all(('hmo-plan--pro' in r[4]) == (r[1] == "motion") for r in res))
    check("both arms carry the Motion nav link", all('<a href="/motion">Motion</a>' in r[4] for r in res))
    check("the arm header is a valid value", all(r[1] in ("motion", "control") for r in res))
    nt_tab = collections.Counter((r[1], r[5]) for r in res); p30_tab = collections.Counter((r[1], r[6]) for r in res)
    p1 = chi2_p(((nt_tab[("motion", "notrial")], nt_tab[("motion", "trial3d")]), (nt_tab[("control", "notrial")], nt_tab[("control", "trial3d")])))
    p2 = chi2_p(((p30_tab[("motion", "popup30")], p30_tab[("motion", "control")]), (p30_tab[("control", "popup30")], p30_tab[("control", "control")])))
    check("independent of notrial_ab (chi-square independence p>0.001)", p1 > 0.001, "p=%.3f %s" % (p1, dict(nt_tab)))
    check("independent of popup30 (chi-square independence p>0.001)", p2 > 0.001, "p=%.3f %s" % (p2, dict(p30_tab)))

    print("-- stickiness")
    ip0, ua0 = "198.51.100.77", UAS[0]
    a0 = arm_of(ip0, ua0)[0]
    check("same browser, no cookie: same arm every time", all(arm_of(ip0, ua0)[0] == a0 for _ in range(5)), a0)
    other = "control" if a0 == "motion" else "motion"
    for want in ("motion", "control"):
        for ip in ("192.0.2.%d" % k for k in range(1, 7)):
            s, sc, h, b = raw_get("/", ip=ip, headers={"Cookie": "tu_hm=%s" % want})
            if h.get("x-tu-hm") != want or sc and any(c.startswith("tu_hm=") for c in sc):
                check("cookie tu_hm=%s wins over the draw and is not re-set (%s)" % (want, ip), False, h.get("x-tu-hm")); break
        else: check("cookie tu_hm=%s wins over the draw and is not re-set" % want, True)
    s, sc, h, b = raw_get("/", headers={"Cookie": "tu_hm=evil"})
    check("a bogus cookie value is ignored and replaced by a fresh draw", h.get("x-tu-hm") in ("motion", "control") and any(c.startswith("tu_hm=") for c in sc))
    s, sc, h, b = raw_get("/", headers={"Cookie": "tu_hm=motion; tu_hm_x=1"})
    check("pinned arm unchanged when other cookies are present", h.get("x-tu-hm") == "motion")

    print("-- every homepage file combination serves the right copy")
    def expect(qa_trial, ab, hm):
        if ab == "home_a1": base = "/index-a1.html"
        elif qa_trial == "notrial": base = "/nt/index-p30.html"
        else: base = "/index.html"
        return ("/hm" + base) if hm == "motion" else base
    n_combo = 0
    for qa_trial in ("notrial", "trial3d"):
        for ab in ("", "popup30", "control", "home_a1"):
            for hm in ("motion", "control"):
                q = "?qa_trial=%s&qa_hm=%s%s" % (qa_trial, hm, ("&ab=" + ab) if ab else "")
                s, h, b = get("/" + q, ip="203.0.113.50")
                want = sitefile(expect(qa_trial, ab, hm)); n_combo += 1
                check("served file: trial=%s ab=%s hm=%s -> %s" % (qa_trial, ab or "-", hm, expect(qa_trial, ab, hm)), s == 200 and b == want, "status %s, len %d vs %d" % (s, len(b), len(want)))
    for f in ("index.html", "index-p30.html", "index-a1.html", "nt/index.html", "nt/index-p30.html"):
        check("motion copy exists on disk: hm/%s" % f, os.path.isfile(os.path.join(SITE, "hm", f)))

    print("-- trial wording per notrial arm, in both homepage arms")
    for hm in ("motion", "control"):
        s, h, b = get("/?qa_trial=notrial&qa_hm=" + hm)
        check("notrial + %s: no trial wording anywhere visible" % hm, not BAD.search(visible(b)), BAD.search(visible(b)).group(0) if BAD.search(visible(b)) else "")
        s, h, b = get("/?qa_trial=trial3d&qa_hm=" + hm)
        check("trial3d + %s: keeps the 3-day trial wording" % hm, "Start 3-day free trial" in b)
    s, h, b = get("/?qa_trial=notrial&qa_hm=motion")
    check("notrial + motion: Monthly button says Subscribe now, Pro button present", "Subscribe now" in b and 'href="/signup?plan=pro"' in b)
    s, h, b = get("/?qa_trial=trial3d&qa_hm=motion")
    check("trial3d + motion: Pro card never mentions a trial", "no trial" not in b.lower() and re.search(r"hmo-plan--pro.*?</div>", b, re.S) and not re.search(r"trial", re.search(r"hmo-plan--pro.*?</div>", b, re.S).group(0), re.I))

    print("-- QA params")
    s, sc, h, b = raw_get("/?qa_hm=motion", ip="203.0.113.60")
    check("?qa_hm=motion serves motion, 1 h QA cookie, no real assignment cookie", h.get("x-tu-hm") == "motion" and any(c.startswith("tu_qa_hm=motion; Max-Age=3600") for c in sc) and not any(c.startswith("tu_hm=") for c in sc), str(sc))
    s, sc, h, b = raw_get("/", ip="203.0.113.60", headers={"Cookie": "tu_qa_hm=motion"})
    check("QA cookie alone keeps the preview", h.get("x-tu-hm") == "motion" and 'id="motion"' in b)
    s, sc, h, b = raw_get("/?qa_hm=control", ip="203.0.113.60", headers={"Cookie": "tu_qa_hm=motion; tu_hm=motion"})
    check("query beats QA cookie beats real cookie", h.get("x-tu-hm") == "control" and 'id="motion"' not in b)
    s, sc, h, b = raw_get("/", ip="203.0.113.60", headers={"Cookie": "tu_qa_hm=control; tu_hm=motion"})
    check("QA cookie beats the real cookie for the page, real cookie not touched", h.get("x-tu-hm") == "control" and not any(c.startswith("tu_hm=") for c in sc))
    s, sc, h, b = raw_get("/?qa_hm=bogus", ip="203.0.113.61")
    check("?qa_hm=bogus is ignored (normal assignment)", h.get("x-tu-hm") in ("motion", "control") and any(c.startswith("tu_hm=") for c in sc) and not any(c.startswith("tu_qa_hm") for c in sc))
    s, sc, h, b = raw_get("/?qa_hm=motion", ua="curl/8.0")
    check("QA works for a bot UA too (so curl can preview)", h.get("x-tu-hm") == "motion" and 'id="motion"' in b)

    print("-- bots and crawlers")
    for ua in ("Googlebot/2.1 (+http://www.google.com/bot.html)", "curl/8.4.0", "", "Mozilla/5.0 (compatible; GPTBot/1.0)", "python-requests/2.31"):
        s, sc, h, b = raw_get("/", ip="203.0.113.70", ua=ua)
        check("bot %r: control page, no cookie" % ua[:24], h.get("x-tu-hm") == "control" and 'id="motion"' not in b and not any(c.startswith("tu_hm=") for c in sc))
    s, sc, h, b = raw_get("/", ua="curl/8.4.0", headers={"Cookie": "tu_hm=motion"})
    check("bot with a motion cookie still gets control", 'id="motion"' not in b)

    print("-- the account service sees the real arm only")
    e = lambda **kw: echoed("/api/ping", **kw)
    s, hd = e(ip="203.0.113.80", headers={"Cookie": "tu_hm=motion"}); check("cookie motion -> X-TU-HM: motion", hd.get("x-tu-hm") == "motion" and "x-tu-hm-qa" not in hd, str({k: v for k, v in hd.items() if k.startswith("x-tu")}))
    s, hd = e(ip="203.0.113.80", headers={"Cookie": "tu_hm=control"}); check("cookie control -> X-TU-HM: control", hd.get("x-tu-hm") == "control")
    s, hd = e(ip="203.0.113.80"); check("no cookie -> no X-TU-HM (not assigned yet)", "x-tu-hm" not in hd)
    s, hd = e(ip="203.0.113.80", headers={"X-TU-HM": "motion", "X-TU-HM-QA": "motion"}); check("forged request headers are dropped", "x-tu-hm" not in hd and "x-tu-hm-qa" not in hd, str({k: v for k, v in hd.items() if k.startswith("x-tu-hm")}))
    s, hd = e(ip="203.0.113.80", headers={"Cookie": "tu_hm=control", "X-TU-HM": "motion"}); check("forged header cannot override the cookie arm", hd.get("x-tu-hm") == "control")
    s, hd = e(ip="203.0.113.80", headers={"Cookie": "tu_hm=evil"}); check("bogus cookie -> no header", "x-tu-hm" not in hd)
    s, hd = e(ip="203.0.113.80", headers={"Cookie": "tu_hm=motion; tu_qa_hm=control"}); check("QA cookie: X-TU-HM-QA carries the preview, X-TU-HM the real arm", hd.get("x-tu-hm-qa") == "control" and hd.get("x-tu-hm") == "motion")
    s, hd = e(ip="203.0.113.80", headers={"Cookie": "tu_hm=motion"}, ua="curl/8"); check("bots: no header even with a cookie", "x-tu-hm" not in hd)
    s, hd = echoed("/account", ip="203.0.113.80", headers={"Cookie": "tu_hm=motion", "X-TU-HM": "control"}); check("/account gets the real arm too", hd.get("x-tu-hm") == "motion")
    s, hd = echoed("/api/ping", ip="203.0.113.80", headers={"Cookie": "tu_hm=motion; tu_qa_trial=notrial"}); check("notrial headers still set independently", hd.get("x-tu-nt-qa") == "notrial" and hd.get("x-tu-hm") == "motion")

    print("-- other pages are identical in both arms; copies not reachable")
    for path in ("/pricing", "/motion", "/docs", "/examples", "/signup"):
        s1, _, b1 = get(path, ip="203.0.113.90", headers={"Cookie": "tu_hm=motion"}); s2, _, b2 = get(path, ip="203.0.113.90", headers={"Cookie": "tu_hm=control"})
        check("%s identical for both arms" % path, s1 == 200 and s1 == s2 and b1 == b2, str(s1))
        check("%s has the Motion nav link" % path, '<a href="/motion"' in b1 or path == "/signup")
    for path in ("/hm/index.html", "/hm/nt/index.html", "/nt/index.html", "/hm/"):
        s, h, b = get(path); check("%s not reachable by URL" % path, s in (404, 403), str(s))
    s, h, b = get("/?qa_hm=motion"); check("security headers kept on the motion homepage", "x-frame-options" in h and "strict-transport-security" in h and h.get("cache-control") == "private, no-store" and "cookie" in h.get("vary", "").lower(), str(sorted(h)))
    for p in ("/assets/css/home-motion.css", "/assets/js/home-motion.js", "/assets/motion/posters/card-fan.jpg", "/assets/motion/clips/orbit-ring.mp4"):
        s, h, b = get(p); check("%s served" % p, s == 200, str(s))

    print("-- kill switch off")
    start(nt_on=True, p30_on=True, hm_on=False)
    res = [arm_of(ip) for ip in IPS[:200]]
    check("switch off: every visitor gets control", all(r[0] == "control" and 'id="motion"' not in r[3] for r in res))
    check("switch off: no tu_hm cookie is set", not any(any(c.startswith("tu_hm=") for c in r[1]) for r in res))
    s, hd = e(ip="203.0.113.81", headers={"Cookie": "tu_hm=motion"}); check("switch off: the account service gets no arm", "x-tu-hm" not in hd)
    s, sc, h, b = raw_get("/", ip="203.0.113.82", headers={"Cookie": "tu_hm=motion"}); check("switch off: an existing motion cookie is ignored", 'id="motion"' not in b)
    s, sc, h, b = raw_get("/?qa_hm=motion", ip="203.0.113.83"); check("switch off: QA preview still works", 'id="motion"' in b)
    s, sc, h, b = raw_get("/?qa_trial=notrial", ip="203.0.113.84"); check("switch off: notrial_ab untouched (still notrial copy)", not BAD.search(visible(b)))
    start(nt_on=False, p30_on=True, hm_on=True)
    res = [arm_of(ip) for ip in IPS[:400]]
    cnt = collections.Counter(r[0] for r in res)
    check("notrial_ab off does not change the hm split", srm_p(cnt["motion"], cnt["control"]) > 0.001, str(dict(cnt)))
    start(nt_on=True, p30_on=False, hm_on=True)
    cnt = collections.Counter(arm_of(ip)[0] for ip in IPS[:400])
    check("popup30 off does not change the hm split", srm_p(cnt["motion"], cnt["control"]) > 0.001, str(dict(cnt)))
    print("-- switch 2 = all: the test is over, everyone gets the motion homepage")
    start(nt_on=True, p30_on=True, hm_on=2)
    res = [arm_of(ip) for ip in IPS[:200]]
    check("all: every fresh visitor gets the motion homepage with the Pro card", all(r[0] == "motion" and 'id="motion"' in r[3] and "hmo-plan--pro" in r[3] for r in res), str(collections.Counter(r[0] for r in res)))
    check("all: no tu_hm cookie is set", not any(any(c.startswith("tu_hm=") for c in r[1]) for r in res))
    for ck in ("tu_hm=control", "tu_hm=motion"):
        s, sc, h, b = raw_get("/", ip="203.0.113.91", headers={"Cookie": ck}); check("all: a visitor cookied %s gets the motion homepage" % ck, 'id="motion"' in b and "hmo-plan--pro" in b)
    s, hd = e(ip="203.0.113.92", headers={"Cookie": "tu_hm=control"}); check("all: the account service gets no arm (nothing new is recorded)", "x-tu-hm" not in hd)
    s, sc, h, b = raw_get("/", ip="203.0.113.93", ua="Googlebot/2.1 (+http://www.google.com/bot.html)"); check("all: bots get the motion homepage (same URL, same canonical)", 'id="motion"' in b and '<link rel="canonical" href="https://thinkui.xyz/">' in b)
    s, sc, h, b = raw_get("/?qa_hm=control", ip="203.0.113.94"); check("all: QA preview of control still works", 'id="motion"' not in b)
    nt = [raw_get("/", ip=ip) for ip in IPS[:120]]
    sub = [x for x in nt if "Subscribe now" in x[3]]; t3 = [x for x in nt if "Start 3-day free trial" in x[3]]
    check("all: both notrial_ab arms still occur and keep their own wording", len(sub) > 20 and len(t3) > 20 and len(sub) + len(t3) == len(nt), "%d/%d" % (len(sub), len(t3)))
    check("all: notrial arm has no trial wording", not any(BAD.search(visible(x[3])) for x in sub))
    check("all: popup30 script only on the notrial arm", all("offer30" in x[3] for x in sub) and not any("offer30" in x[3] for x in t3))
    start(nt_on=True, p30_on=True, hm_on=1)
    check("revert (switch back to 1): the 50/50 split is back", len({arm_of(ip)[0] for ip in IPS[:40]}) == 2)
finally:
    stop()
print("\n%d failed" % len(fails) if fails else "\nall passed")
sys.exit(1 if fails else 0)
