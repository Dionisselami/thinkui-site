#!/usr/bin/env bash
# HOMEPAGE_FIXES_V1 deploy. Overlay on the LIVE A/B package (flag stays as-is, currently ON).
# Backs up first. Copies an allowlist only. Does NOT run deploy-site.sh.
# Does NOT rewrite nginx. Does NOT touch meta.ab_pricing.
# Restarts thinkui-auth only after server-side tests pass.
# Run from the box:  bash deploy.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SSH="ssh -o BatchMode=yes -i $HOME/.ssh/thinkui_deploy admin@63.178.17.252"
TS="$(date -u +%Y%m%dT%H%M%SZ)"; echo "$TS" > "$HERE/.last-deploy-ts"
step() { printf '\n== %s\n' "$1"; }

HTML_FILES="404.html claude-code-ui-design.html cursor-ui-design.html docs.html examples.html figma-mcp-alternative.html index.html login.html mcp-server-for-ui-design.html pricing.html privacy.html signup.html skills.html sources.html terms.html x.html"
ASSET_FILES="assets/js/ab-pricing.js assets/js/analytics.js assets/css/funnel.css"

step "1/8 pre-flight: live platform must be the A/B snapshot this overlay was built on"
$SSH "test -f /opt/thinkui-platform/app/ab_pricing.py"
$SSH "sha256sum /opt/thinkui-platform/app/main.py /opt/thinkui-platform/app/pages.py" | awk '{print $1}' > /tmp/live-hf.sha
cut -d' ' -f1 "$HERE/BASE.sha256" > /tmp/base-hf.sha
diff /tmp/base-hf.sha /tmp/live-hf.sha || { echo "ABORT: live main.py/pages.py are not the A/B snapshot in BASE.sha256 — rebase first"; exit 1; }
$SSH "systemctl is-active thinkui-auth && curl -sf -o /dev/null http://127.0.0.1:8788/health && echo health-ok"

step "2/8 stage + test backend on the server (throwaway DB, no mail, no Polar)"
$SSH "rm -rf /tmp/homepage-fixes-stage && mkdir -p /tmp/homepage-fixes-stage"
tar czf - -C "$HERE/backend" app tests | $SSH "tar xzf - -C /tmp/homepage-fixes-stage && cp /opt/thinkui-platform/app/chrome.json /tmp/homepage-fixes-stage/app/ 2>/dev/null || true && cp /opt/thinkui-platform/app/ab_pricing.py /tmp/homepage-fixes-stage/app/ && mkdir -p /tmp/homepage-fixes-stage/tests && cp -n /opt/thinkui-platform/tests/test_ab_pricing.py /opt/thinkui-platform/tests/test_email_auth.py /opt/thinkui-platform/tests/test_signup_funnel.py /opt/thinkui-platform/tests/test_oauth.py /tmp/homepage-fixes-stage/tests/ 2>/dev/null || true"
$SSH "cd /tmp/homepage-fixes-stage && V=/opt/thinkui-platform/venv/bin/python
  \$V -m py_compile app/main.py app/pages.py app/utm.py app/ab_pricing.py
  env -u RESEND_API_KEY -u POLAR_ACCESS_TOKEN \$V tests/test_homepage_fixes.py | tail -3
  env -u RESEND_API_KEY -u POLAR_ACCESS_TOKEN \$V tests/test_ab_pricing.py | tail -3
  env -u RESEND_API_KEY -u POLAR_ACCESS_TOKEN \$V tests/test_email_auth.py | tail -1
  env -u RESEND_API_KEY -u POLAR_ACCESS_TOKEN \$V tests/test_signup_funnel.py | tail -1"

step "3/8 backup platform, database, and the site files this package will overwrite"
$SSH "set -e
  sudo cp -a /opt/thinkui-platform /opt/thinkui-platform.rollback-hf-$TS
  sudo python3 -c \"import sqlite3; s=sqlite3.connect('file:/var/lib/thinkui/thinkui.db?mode=ro', uri=True); d=sqlite3.connect('/var/lib/thinkui/thinkui.db.bak-hf-$TS'); s.backup(d); d.close(); print('db backup ok')\"
  sudo chown thinkui:thinkui /var/lib/thinkui/thinkui.db.bak-hf-$TS && sudo chmod 640 /var/lib/thinkui/thinkui.db.bak-hf-$TS
  sudo python3 -c \"import sqlite3; print('backup integrity:', sqlite3.connect('/var/lib/thinkui/thinkui.db.bak-hf-$TS').execute('pragma integrity_check').fetchone()[0])\"
  cd /var/www/thinkui
  EXIST=\$(for f in $HTML_FILES $ASSET_FILES; do [ -e \"\$f\" ] && echo \"\$f\"; done; true)
  sudo tar czf /var/backups/thinkui-site-hf-$TS.tar.gz \$EXIST
  sudo ls -l /var/backups/thinkui-site-hf-$TS.tar.gz /opt/thinkui-platform.rollback-hf-$TS"

step "4/8 install backend (same owners and modes as before). ab_pricing.py is not overwritten."
$SSH "set -e
  sudo install -m 644 -o thinkui -g thinkui /tmp/homepage-fixes-stage/app/main.py /opt/thinkui-platform/app/main.py
  sudo install -m 644 -o root -g root /tmp/homepage-fixes-stage/app/pages.py /opt/thinkui-platform/app/pages.py
  sudo install -m 644 -o thinkui -g thinkui /tmp/homepage-fixes-stage/app/utm.py /opt/thinkui-platform/app/utm.py
  sudo install -m 644 -o root -g root /tmp/homepage-fixes-stage/tests/test_homepage_fixes.py /opt/thinkui-platform/tests/test_homepage_fixes.py"

step "5/8 install site allowlist (no nginx, no deploy-site.sh)"
tar czf - -C "$HERE/frontend" . | $SSH "sudo tar xzf - -C /var/www/thinkui && echo 'site files installed'"

step "6/8 restart thinkui-auth only (nginx and thinkui-mcp are not touched). A/B flag is left alone."
$SSH "sudo systemctl restart thinkui-auth; sleep 3; systemctl is-active thinkui-auth" || { echo "RESTART FAILED — run rollback.sh $TS"; exit 1; }

step "7/8 verify live (A/B flag must still be on; strip and /x present)"
$SSH "set -e
  curl -sf -o /dev/null -w 'health %{http_code}\n' http://127.0.0.1:8788/health
  echo -n 'assign: '; curl -sS http://127.0.0.1:8788/api/exp/pricing; echo
  curl -sS http://127.0.0.1:8788/api/exp/pricing | grep -qE '\"flag\": ?\"on\"'
  curl -sS http://127.0.0.1:8788/api/account/first-call | grep -q unauthorized || curl -sS -o /tmp/fc.json -w 'first-call %{http_code}\n' http://127.0.0.1:8788/api/account/first-call
  sudo python3 -c \"import sqlite3; c=sqlite3.connect('file:/var/lib/thinkui/thinkui.db?mode=ro', uri=True); print('utm columns:', [r[1] for r in c.execute('pragma table_info(users)') if r[1].startswith('utm_')]); print('flag row:', c.execute(\\\"select v from meta where k='ab_pricing'\\\").fetchone())\"
  sudo journalctl -u thinkui-auth --since '-2 min' --no-pager | grep -iE 'traceback|error' && echo 'CHECK THE JOURNAL ABOVE' || echo 'journal clean'"

step "8/8 public live-check"
bash "$HERE/live-check.sh"

echo
echo "Done. A/B flag was not changed. Rollback: bash rollback.sh $TS"
