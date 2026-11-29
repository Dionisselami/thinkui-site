#!/usr/bin/env bash
# UIZZE_PRICING_V1 deploy. Ships DARK (flag off = everyone sees Variant A).
# Backs up first. Copies an allowlist only. Does NOT run deploy-site.sh.
# Does NOT rewrite nginx. Restarts thinkui-auth only after server-side tests pass.
# Run from the box:  bash deploy.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SSH="ssh -o BatchMode=yes -i $HOME/.ssh/thinkui_deploy admin@63.178.17.252"
TS="$(date -u +%Y%m%dT%H%M%SZ)"; echo "$TS" > "$HERE/.last-deploy-ts"
step() { printf '\n== %s\n' "$1"; }

HTML_FILES="404.html claude-code-ui-design.html cursor-ui-design.html docs.html examples.html figma-mcp-alternative.html index.html login.html mcp-server-for-ui-design.html pricing.html privacy.html signup.html skills.html sources.html terms.html"

step "1/8 pre-flight: live platform must be the snapshot this patch was built on"
$SSH "sha256sum /opt/thinkui-platform/app/main.py /opt/thinkui-platform/app/pages.py" | awk '{print $1}' > /tmp/live-ab.sha
cut -d' ' -f1 "$HERE/BASE.sha256" > /tmp/base-ab.sha
diff /tmp/base-ab.sha /tmp/live-ab.sha || { echo "ABORT: live main.py/pages.py changed since the snapshot — rebase the patch first"; exit 1; }
$SSH "systemctl is-active thinkui-auth && curl -sf -o /dev/null http://127.0.0.1:8788/health && echo health-ok"

step "2/8 stage + test backend on the server (throwaway DB, no mail, no Polar)"
$SSH "rm -rf /tmp/ab-pricing-stage && mkdir -p /tmp/ab-pricing-stage"
tar czf - -C "$HERE/backend" app tests | $SSH "tar xzf - -C /tmp/ab-pricing-stage && cp /opt/thinkui-platform/app/chrome.json /tmp/ab-pricing-stage/app/ 2>/dev/null || true"
$SSH "cd /tmp/ab-pricing-stage && V=/opt/thinkui-platform/venv/bin/python
  \$V -m py_compile app/main.py app/pages.py app/ab_pricing.py
  env -u RESEND_API_KEY -u POLAR_ACCESS_TOKEN \$V tests/test_ab_pricing.py | tail -3
  env -u RESEND_API_KEY -u POLAR_ACCESS_TOKEN \$V /opt/thinkui-platform/tests/test_email_auth.py | tail -1
  env -u RESEND_API_KEY -u POLAR_ACCESS_TOKEN \$V /opt/thinkui-platform/tests/test_signup_funnel.py | tail -1"

step "3/8 backup platform, database, and the site files this package will overwrite"
$SSH "set -e
  sudo cp -a /opt/thinkui-platform /opt/thinkui-platform.rollback-$TS
  sudo python3 -c \"import sqlite3; s=sqlite3.connect('file:/var/lib/thinkui/thinkui.db?mode=ro', uri=True); d=sqlite3.connect('/var/lib/thinkui/thinkui.db.bak-ab-$TS'); s.backup(d); d.close(); print('db backup ok')\"
  sudo chown thinkui:thinkui /var/lib/thinkui/thinkui.db.bak-ab-$TS && sudo chmod 640 /var/lib/thinkui/thinkui.db.bak-ab-$TS
  sudo python3 -c \"import sqlite3; print('backup integrity:', sqlite3.connect('/var/lib/thinkui/thinkui.db.bak-ab-$TS').execute('pragma integrity_check').fetchone()[0])\"
  # site allowlist only
  cd /var/www/thinkui
  sudo tar czf /var/backups/thinkui-site-ab-$TS.tar.gz $HTML_FILES assets/js/buy-inline.js
  sudo ls -l /var/backups/thinkui-site-ab-$TS.tar.gz /opt/thinkui-platform.rollback-$TS"

step "4/8 install backend (same owners and modes as before)"
$SSH "set -e
  sudo install -m 644 -o thinkui -g thinkui /tmp/ab-pricing-stage/app/main.py /opt/thinkui-platform/app/main.py
  sudo install -m 644 -o root -g root /tmp/ab-pricing-stage/app/pages.py /opt/thinkui-platform/app/pages.py
  sudo install -m 644 -o thinkui -g thinkui /tmp/ab-pricing-stage/app/ab_pricing.py /opt/thinkui-platform/app/ab_pricing.py
  sudo install -m 644 -o root -g root /tmp/ab-pricing-stage/tests/test_ab_pricing.py /opt/thinkui-platform/tests/test_ab_pricing.py"

step "5/8 install site allowlist (no nginx, no deploy-site.sh)"
tar czf - -C "$HERE/frontend" . | $SSH "sudo tar xzf - -C /var/www/thinkui && echo 'site files installed'"

step "6/8 restart thinkui-auth only (nginx and thinkui-mcp are not touched). Flag stays OFF."
$SSH "sudo systemctl restart thinkui-auth; sleep 3; systemctl is-active thinkui-auth" || { echo "RESTART FAILED — run rollback.sh $TS"; exit 1; }

step "7/8 verify live (flag must be off; everyone is Variant A)"
$SSH "set -e
  curl -sf -o /dev/null -w 'health %{http_code}\n' http://127.0.0.1:8788/health
  echo -n 'assign: '; curl -sS http://127.0.0.1:8788/api/exp/pricing; echo
  curl -sS http://127.0.0.1:8788/api/exp/pricing | grep -q '\"flag\": \"off\"'
  curl -sS http://127.0.0.1:8788/api/exp/pricing | grep -q '\"arm\": \"A\"'
  sudo python3 -c \"import sqlite3; c=sqlite3.connect('file:/var/lib/thinkui/thinkui.db?mode=ro', uri=True); print('vid column:', any(r[1]=='vid' for r in c.execute('pragma table_info(experiments)'))); print('flag row:', c.execute(\\\"select v from meta where k='ab_pricing'\\\").fetchone())\"
  sudo journalctl -u thinkui-auth --since '-2 min' --no-pager | grep -iE 'traceback|error' && echo 'CHECK THE JOURNAL ABOVE' || echo 'journal clean'"
curl -s -o /dev/null -w 'public /api/exp/pricing %{http_code}\n' https://thinkui.xyz/api/exp/pricing
curl -s -o /dev/null -w 'public /pricing %{http_code}\n' https://thinkui.xyz/pricing

step "8/8 done. Flag is OFF. Rollback: bash rollback.sh $TS"
echo "Next, only when you are ready to start the test:"
echo "  1. bash polar-create-b-products.sh   # once; then install the env drop-in and restart (flag still off)"
echo "  2. smoke Variant A still looks right"
echo "  3. bash flag-on.sh"
echo "To stop B instantly: bash flag-off.sh"
