#!/usr/bin/env python3
"""Runs the STAGED nginx config for real (a copy of the production nginx binary, on a high port, with a stub
account service on 8788) and checks the notrial_ab routing end to end:
  * 50/50 split on the real client IP, independent of popup30, sticky per IP, bots always control
  * switch off => everyone trial3d and no header to the account service
  * ?qa_trial=... preview wins over everything, sets a 1h cookie, never reaches the account service as the real arm
  * notrial pages served from /nt/, never reachable by URL, security headers kept on every page
  * X-TU-NT / X-TU-NT-QA are replaced (not forwarded) on /api/ and /account, a client cannot forge them

    python tests/test_nginx_routing.py [path-to-nginx-binary]
"""
import http.server, json, os, re, shutil, subprocess, sys, tempfile, threading, time, urllib.request, urllib.error, hashlib, random

ROOT = "/workspace/thinkui-motion/stage2/ngxroot"      # built by verify_all2.sh from new/nginx + new/site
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
for f in os.listdir(os.path.join(ROOT, "nginx/conf.d")):
    shutil.copy(os.path.join(ROOT, "nginx/conf.d", f), os.path.join(T, "conf/conf.d", f))
shutil.copy(os.path.join(ROOT, "nginx/snippets/thinkui-sec.conf"), os.path.join(T, "conf/snippets/"))
# switches are included by absolute path /etc/nginx/...: rewrite to the temp tree
def with_switch(home_on=False, p30_on=True, nt_on=False):
    w("conf/home-switch.conf", "map $host $tu_ab_switch { default 0; }\n")
    w("conf/p30-switch.conf", "map $host $tu_p30_switch { default %d; }\n" % (1 if p30_on else 0))
    w("conf/nt-switch.conf", "map $host $tu_nt_switch { default %d; }\n" % (1 if nt_on else 0))
    w("conf/hm-switch.conf", "map $host $tu_hm_switch { default 0; }\n")   # home_motion_ab OFF: the old behaviour must be unchanged
for f in os.listdir(os.path.join(T, "conf/conf.d")):
    p = os.path.join(T, "conf/conf.d", f); s = open(p).read()
    s = s.replace("/etc/nginx/thinkui-ab-home-switch.conf", T + "/conf/home-switch.conf")
    s = s.replace("/etc/nginx/thinkui-ab-popup30-switch.conf", T + "/conf/p30-switch.conf")
    s = s.replace("/etc/nginx/thinkui-ab-notrial-switch.conf", T + "/conf/nt-switch.conf")
    s = s.replace("/etc/nginx/thinkui-ab-hm-switch.conf", T + "/conf/hm-switch.conf")
    open(p, "w").write(s)
site = open(os.path.join(ROOT, "nginx/thinkui.site.conf")).read()
up = site[:site.index("# ThinkUI")] if "# ThinkUI" in site else ""
m = re.search(r"server \{\n    listen 443 ssl;\n    include snippets/thinkui-sec.conf;\n    listen \[::\]:443 ssl;\n    http2 on;\n    server_name thinkui.xyz;.*?\n\}\n", site, re.S)
assert m, "could not find the thinkui.xyz server block"
block = m.group(0)
block = re.sub(r"    listen 443 ssl;\n", "    listen %d;\n" % PORT, block, count=1)
block = block.replace("    listen [::]:443 ssl;\n", "").replace("    http2 on;\n", "")
block = re.sub(r"\n\s*ssl_[a-z_]+ [^\n]*;", "", block)
block = block.replace("root /var/www/thinkui;", "root %s;" % os.path.join(ROOT, "site"))
upstream = re.search(r"upstream thinkui_mcp_upstream \{.*?\n\}\n", site, re.S).group(0)
w("conf/proxy_params", "proxy_set_header Host $host;\nproxy_set_header X-Real-IP $remote_addr;\nproxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n")
w("conf/mime.types", "types { text/html html; text/css css; application/javascript js; image/svg+xml svg; image/x-icon ico; text/plain txt; application/json json; }\n")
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

try:
    # ================= switch ON =================
    start(nt_on=True, p30_on=True)
    sample = ips(1200)
    cells = {}
    for ip in sample:
        s, h, b = get("/api/auth/session", ip=ip)
        k = (h.get("x-tu-nt") or "-")
        s2, h2, _ = get("/", ip=ip)
        cells[(h2.get("x-tu-nt"), h2.get("x-tu-p30"))] = cells.get((h2.get("x-tu-nt"), h2.get("x-tu-p30")), 0) + 1
    tot = sum(cells.values())
    nt_n = sum(v for (a, p), v in cells.items() if a == "notrial")
    check("home: 50/50 notrial vs trial3d on 1200 distinct IPs", 0.44 < nt_n / tot < 0.56, "notrial=%.3f" % (nt_n / tot))
    check("home: all four (nt x p30) cells exist", len(cells) == 4, str(cells))
    exp = {}
    p30_n = {}
    for (a, p), v in cells.items(): p30_n[p] = p30_n.get(p, 0) + v
    ok = True
    for (a, p), v in cells.items():
        e = (nt_n / tot if a == "notrial" else 1 - nt_n / tot) * (p30_n[p] / tot) * tot
        ok &= abs(v - e) < 0.18 * e + 25
    check("independence: each (nt x p30) cell within sampling error of the product of marginals", ok, str(cells))
    ip = sample[0]
    first = get("/", ip=ip)[1]["x-tu-nt"]
    check("sticky: same IP always same arm (20 requests)", all(get("/", ip=ip)[1]["x-tu-nt"] == first for _ in range(20)))
    # pages
    nip = next(i for i in sample if get("/", ip=i)[1]["x-tu-nt"] == "notrial")
    tip = next(i for i in sample if get("/", ip=i)[1]["x-tu-nt"] == "trial3d")
    for page in ("/", "/pricing", "/signup", "/docs", "/examples", "/login", "/privacy", "/mcp-server-for-ui-design", "/nonexistent-page"):
        s, h, b = get(page, ip=nip)
        vis = re.sub(r"<script.*?<\/script>|<style.*?</style>", "", b, flags=re.S)
        vis = re.sub(r"<[^>]+>", " ", vis)
        for ok_phrase in ("frames its free trial", "frame a free trial", "explains its free trial", "paywall trial", "trial countdowns", "trial, gating", "frames the trial"):
            vis = vis.replace(ok_phrase, "")
        check("notrial %-26s status %s, no trial claims, sec headers" % (page, s), s in (200, 404) and not BAD.search(vis) and "strict-transport-security" in h and h.get("x-tu-nt") == "notrial" or (s == 404 and page == "/nonexistent-page"),
              "" if not BAD.search(vis) else BAD.search(vis).group(0))
    for page, needle in (("/", "Subscribe now"), ("/pricing", "Subscribe now"), ("/signup", "charged at checkout")):
        check("notrial %s contains %r" % (page, needle), needle in get(page, ip=nip)[2])
        check("trial3d %s unchanged (has 3-day free trial copy)" % page, ("3-day" in get(page, ip=tip)[2]) and "x-tu-nt" in get(page, ip=tip)[1] and get(page, ip=tip)[1]["x-tu-nt"] == "trial3d")
    pr = get("/pricing", ip=nip)[2]
    check("notrial pricing loads plan-pick.nt.js", "plan-pick.nt.js" in pr and get("/assets/js/plan-pick.nt.js")[0] == 200)
    check("trial3d pricing still loads the original plan-pick.js", "plan-pick.js?v=" in get("/pricing", ip=tip)[2] and ".nt.js" not in get("/pricing", ip=tip)[2])
    s, h, b = get("/404-nope", ip=nip); check("notrial 404 page is the nt copy (no 'free trial')", s == 404 and not BAD.search(visible(b)))
    s, h, b = get("/404-nope", ip=tip); check("trial3d 404 page is the original", s == 404 and "Start free trial" in b)
    # the nt copies are not reachable by URL, original files unchanged
    check("/nt/index.html and /nt/pricing.html are not reachable by URL (404)", get("/nt/index.html")[0] == 404 and get("/nt/pricing.html", ip=nip)[0] == 404)
    check("/pricing.html still redirects to /pricing (existing rule untouched)", get("/pricing.html")[0] == 301)
    # popup30 home variant works with both arms
    p30 = [i for i in sample if get("/", ip=i)[1]["x-tu-p30"] == "popup30"]
    a = next(i for i in p30 if get("/", ip=i)[1]["x-tu-nt"] == "notrial"); b_ = next(i for i in p30 if get("/", ip=i)[1]["x-tu-nt"] == "trial3d")
    sa = get("/", ip=a)[2]; sb = get("/", ip=b_)[2]
    check("popup30 + notrial home = nt copy of index-p30 (loads offer30.nt.js, no trial claims)", "offer30.nt.js" in sa and not BAD.search(visible(sa)))
    check("popup30 + trial3d home = plain trial3d index.html (no popup, 3-day copy) (p30only-nt)", "offer30" not in sb and "tu-p30" not in sb and "3-day" in sb)
    # p30force: 100% of notrial visitors get the popup homepage; p30only-nt: trial3d never gets the popup
    nt_ips = [i for i in sample if get("/", ip=i)[1]["x-tu-nt"] == "notrial"]
    t3_ips = [i for i in sample if get("/", ip=i)[1]["x-tu-nt"] == "trial3d"]
    nt_pop = sum(1 for i in nt_ips if "offer30.nt.js" in get("/", ip=i)[2] and 'meta name="tu-p30" content="popup30"' in get("/", ip=i)[2])
    check("p30force: every notrial IP gets the popup homepage with offer30.nt.js (%d IPs)" % len(nt_ips), nt_pop == len(nt_ips) and len(nt_ips) > 400, "%d/%d" % (nt_pop, len(nt_ips)))
    nt_bad = sum(1 for i in nt_ips if BAD.search(visible(get("/", ip=i)[2])))
    check("p30force: those notrial popup homepages carry no trial claims", nt_bad == 0, str(nt_bad))
    t3_pop = sum(1 for i in t3_ips if "offer30" in get("/", ip=i)[2] or "tu-p30" in get("/", ip=i)[2])
    check("p30only-nt: NO trial3d IP gets the popup homepage (%d IPs)" % len(t3_ips), t3_pop == 0 and len(t3_ips) > 400, "%d with popup" % t3_pop)
    t3_nt_js = sum(1 for i in t3_ips if ".nt.js" in get("/", ip=i)[2])
    check("p30force: trial3d never gets the nt popup script", t3_nt_js == 0)
    ctl_nt = next(i for i in nt_ips if get("/", ip=i)[1]["x-tu-p30"] == "control")
    check("p30force: notrial IP that popup30 put in control still gets offer30.nt.js", "offer30.nt.js" in get("/", ip=ctl_nt)[2])
    ctl_t3 = next(i for i in t3_ips if get("/", ip=ctl_nt)[1] is not None and get("/", ip=i)[1]["x-tu-p30"] == "control")
    s_, hdr_ = echoed("/api/offer30/state", ip=ctl_nt)
    check("p30force: /api/ still receives the REAL popup30 arm (X-TU-P30 untouched) and X-TU-NT notrial", hdr_.get("x-tu-p30") == "control" and hdr_.get("x-tu-nt") == "notrial", str((hdr_.get("x-tu-p30"), hdr_.get("x-tu-nt"))))
    s, h, b = get("/?qa_trial=notrial", ip=ctl_t3)
    check("p30force: QA ?qa_trial=notrial on a trial3d+control IP gets the popup homepage", h.get("x-tu-nt") == "notrial" and "offer30.nt.js" in b)
    s, hdr_ = echoed("/api/offer30/state?x=1", ip=ctl_t3, headers={"Cookie": "tu_qa_trial=notrial"})
    check("p30force: QA cookie reaches the API as X-TU-NT-QA notrial", hdr_.get("x-tu-nt-qa") == "notrial")
    p30_nt = next(i for i in nt_ips if get("/", ip=i)[1]["x-tu-p30"] == "popup30")
    s, h, b = get("/?qa_trial=trial3d", ip=ctl_nt)
    check("p30force: QA ?qa_trial=trial3d on a notrial+control IP shows the plain trial3d homepage (no popup)", h.get("x-tu-nt") == "trial3d" and "offer30" not in b and "3-day" in b)
    s, h, b = get("/?qa_trial=trial3d", ip=p30_nt)
    check("p30only-nt: QA ?qa_trial=trial3d on a notrial+popup30 IP shows the plain trial3d homepage (no popup)", "offer30" not in b and "tu-p30" not in b and "3-day" in b)
    s, h, b = get("/?qa_trial=trial3d&ab=popup30", ip=p30_nt)
    check("p30only-nt: QA ?qa_trial=trial3d&ab=popup30 still shows no popup", "offer30" not in b and "tu-p30" not in b)
    s, h, b = get("/?qa_trial=notrial&ab=control", ip=ctl_t3)
    check("p30only-nt: QA ?qa_trial=notrial&ab=control still gets the popup homepage", "offer30.nt.js" in b and 'meta name="tu-p30" content="popup30"' in b)
    check("p30force: bot on a notrial IP still gets trial3d homepage", get("/", ip=ctl_nt, ua="Googlebot/2.1 (+http://www.google.com/bot.html)")[1]["x-tu-nt"] == "trial3d")

    # bots
    bot = get("/", ip=nip, ua="Googlebot/2.1 (+http://www.google.com/bot.html)")
    check("bots always get trial3d, no cookie set", bot[1]["x-tu-nt"] == "trial3d" and "3-day" in bot[2])
    s, hdr = echoed("/api/x", ip=nip, ua="curl/8.0"); check("bots: no X-TU-NT to the account service", "x-tu-nt" not in hdr)
    # headers to the account service
    s, hdr = echoed("/api/x", ip=nip); check("/api/ gets X-TU-NT: notrial for a notrial IP, no QA header", hdr.get("x-tu-nt") == "notrial" and "x-tu-nt-qa" not in hdr)
    s, hdr = echoed("/api/x", ip=tip); check("/api/ gets X-TU-NT: trial3d for a trial3d IP", hdr.get("x-tu-nt") == "trial3d")
    s, hdr = echoed("/account", ip=nip); check("/account gets X-TU-NT too", hdr.get("x-tu-nt") == "notrial")
    s, hdr = echoed("/api/x", ip=tip, headers={"X-TU-NT": "notrial", "X-TU-NT-QA": "notrial"})
    check("forged X-TU-NT / X-TU-NT-QA from the client are replaced/removed", hdr.get("x-tu-nt") == "trial3d" and "x-tu-nt-qa" not in hdr)
    # QA preview
    s, h, b = get("/pricing?qa_trial=notrial", ip=tip)
    check("QA ?qa_trial=notrial on a trial3d IP shows notrial page and sets the 1h cookie", "Subscribe now" in b and "tu_qa_trial=notrial" in h.get("set-cookie", "") and "Max-Age=3600" in h.get("set-cookie", ""))
    s, hdr = echoed("/api/x", ip=tip, headers={"Cookie": "tu_qa_trial=notrial"})
    check("QA cookie reaches the account service as X-TU-NT-QA while X-TU-NT stays the REAL arm", hdr.get("x-tu-nt-qa") == "notrial" and hdr.get("x-tu-nt") == "trial3d")
    s, h, b = get("/pricing", ip=tip, headers={"Cookie": "tu_qa_trial=notrial"}); check("QA cookie keeps the notrial pages on later navigation", "Subscribe now" in b)
    s, h, b = get("/pricing?qa_trial=trial3d", ip=nip); check("QA ?qa_trial=trial3d on a notrial IP shows the trial pages", "3-day" in b)
    s, h, b = get("/?qa_trial=notrial", ip=tip, ua="curl/8.0"); check("QA works even for bot-looking UAs (curl) and on /", "Subscribe now" in b and h["x-tu-nt"] == "notrial")
    s, h, b = get("/pricing?qa_trial=bogus", ip=nip); check("invalid qa value ignored (real arm), no cookie", h["x-tu-nt"] == "notrial" and "tu_qa_trial" not in h.get("set-cookie", ""))
    s, h, b = get("/pricing", ip=nip, headers={"Cookie": "tu_qa_trial=junk"}); check("junk QA cookie ignored", h["x-tu-nt"] == "notrial")

    # ================= TRIAL_CAP: the 403 body nginx shows MCP clients =================
    def mcp(token):
        req = urllib.request.Request("http://127.0.0.1:%d/mcp" % PORT, data=b"{}", headers={"Authorization": "Bearer " + token, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.9", "User-Agent": "mcp-client"})
        try: r = op.open(req, timeout=5)
        except urllib.error.HTTPError as e: r = e
        return r.code if hasattr(r, "code") else r.status, r.read().decode()
    s, b = mcp("tk_cap"); j = json.loads(b)
    check("MCP call refused by the trial cap: 403 JSON-RPC error with the friendly upgrade text", s == 403 and j["error"]["code"] == -32002 and "used all of your ThinkUI trial calls" in j["error"]["message"] and "Upgrade now" in j["error"]["message"], b[:120])
    s, b = mcp("tk_pastdue"); check("MCP call refused for another reason keeps the ORIGINAL quota text", s == 403 and "plan is inactive or a payment is overdue" in b, b[:100])
    s, b = mcp("tk_ok"); check("MCP call allowed passes through to the MCP upstream", s == 200)

    # ================= switch OFF =================
    start(nt_on=False, p30_on=True)
    arms = {get("/", ip=i)[1]["x-tu-nt"] for i in sample[:150]}
    check("switch off: everyone trial3d", arms == {"trial3d"}, str(arms))
    check("switch off: pages are the originals", "3-day" in get("/pricing", ip=nip)[2])
    s, hdr = echoed("/api/x", ip=nip); check("switch off: no X-TU-NT to the account service (nothing gets bound)", "x-tu-nt" not in hdr)
    s, h, b = get("/", ip=ctl_nt); check("p30only-nt: switch off: everyone is trial3d, so no popup homepage", h["x-tu-nt"] == "trial3d" and "offer30" not in b and "tu-p30" not in b)
    s, h, b = get("/?qa_trial=notrial", ip=ctl_t3); check("p30force: switch off: QA ?qa_trial=notrial still gets the popup homepage", "offer30.nt.js" in b)
    s, h, b = get("/pricing?qa_trial=notrial", ip=nip); check("switch off: QA preview still works (this is how the deployed-but-off state is inspected)", "Subscribe now" in b)
    s, hdr = echoed("/api/x", ip=nip, headers={"Cookie": "tu_qa_trial=notrial"}); check("switch off: QA still forwarded as X-TU-NT-QA, real header absent", hdr.get("x-tu-nt-qa") == "notrial" and "x-tu-nt" not in hdr)
    # existing behaviour intact
    check("existing routes still fine: /robots.txt, /favicon.ico, /assets css", all(get(p)[0] == 200 for p in ("/robots.txt", "/favicon.ico", "/assets/css/site.css")))
    check("/health proxied", get("/health")[0] == 200)
finally:
    stop(); srv.shutdown(); srv2.shutdown()
    if "--keep" not in sys.argv: shutil.rmtree(T, ignore_errors=True)
print("%d failed" % len(fails)); sys.exit(1 if fails else 0)
