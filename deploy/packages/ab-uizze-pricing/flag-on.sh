#!/usr/bin/env bash
# Turn Variant B on. Refuses unless the three new Polar product env vars are loaded.
# No service restart (meta only).
set -euo pipefail
SSH="ssh -o BatchMode=yes -i $HOME/.ssh/thinkui_deploy admin@63.178.17.252"
env_ok=$($SSH "systemctl show thinkui-auth -p Environment --no-pager" | tr ' ' '\n' | grep -cE '^POLAR_PRODUCT_(QUARTERLY|YEARLY|LIFETIME_B)=' || true)
if [ "${env_ok}" -lt 3 ]; then
  echo "ABORT: running thinkui-auth is missing POLAR_PRODUCT_QUARTERLY / YEARLY / LIFETIME_B."
  echo "Create the products (polar-create-b-products.sh), install 40-ab-pricing-products.conf, restart thinkui-auth with the flag still off, then retry."
  exit 1
fi
$SSH "sudo python3 -c 'import sqlite3; c=sqlite3.connect(\"/var/lib/thinkui/thinkui.db\"); c.execute(\"INSERT OR REPLACE INTO meta(k, v) VALUES(?, ?)\", (\"ab_pricing\", \"on\")); c.commit(); print(\"meta ab_pricing =\", c.execute(\"SELECT v FROM meta WHERE k=\\\"ab_pricing\\\"\").fetchone()[0])'"
sleep 3
echo -n "assign endpoint: "
$SSH "curl -sS http://127.0.0.1:8788/api/exp/pricing; echo"
echo "Flag is ON. Use flag-off.sh to revert everyone to Variant A instantly."
