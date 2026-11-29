#!/usr/bin/env bash
# Restore platform code and site files from the backup deploy.sh wrote.
# Usage: bash rollback.sh [TS]
# If TS is omitted, uses package/.last-deploy-ts
# Does not automatically roll the database back (schema adds are compatible).
# Turns the flag off first.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SSH="ssh -o BatchMode=yes -i $HOME/.ssh/thinkui_deploy admin@63.178.17.252"
TS="${1:-}"
if [ -z "$TS" ] && [ -f "$HERE/.last-deploy-ts" ]; then
  TS="$(cat "$HERE/.last-deploy-ts")"
fi
if [ -z "$TS" ]; then
  echo "usage: bash rollback.sh TIMESTAMP   (see /opt/thinkui-platform.rollback-* and /var/backups/thinkui-site-ab-*.tar.gz)"
  exit 1
fi
step() { printf '\n== %s\n' "$1"; }

step "0 flag off"
bash "$HERE/flag-off.sh" || true

step "1 restore platform code from /opt/thinkui-platform.rollback-$TS"
$SSH "set -e
  test -d /opt/thinkui-platform.rollback-$TS
  sudo install -m 644 -o thinkui -g thinkui /opt/thinkui-platform.rollback-$TS/app/main.py /opt/thinkui-platform/app/main.py
  sudo install -m 644 -o root -g root /opt/thinkui-platform.rollback-$TS/app/pages.py /opt/thinkui-platform/app/pages.py
  if [ -f /opt/thinkui-platform/app/ab_pricing.py ]; then
    sudo rm -f /opt/thinkui-platform/app/ab_pricing.py
  fi
  if [ -f /opt/thinkui-platform/tests/test_ab_pricing.py ]; then
    sudo rm -f /opt/thinkui-platform/tests/test_ab_pricing.py
  fi
  sudo systemctl restart thinkui-auth
  sleep 3
  systemctl is-active thinkui-auth
  curl -sf -o /dev/null http://127.0.0.1:8788/health && echo health-ok"

step "2 restore site files from /var/backups/thinkui-site-ab-$TS.tar.gz"
$SSH "set -e
  test -f /var/backups/thinkui-site-ab-$TS.tar.gz
  sudo tar -C /var/www/thinkui -xzf /var/backups/thinkui-site-ab-$TS.tar.gz
  echo 'site files restored'"

echo
echo "Rollback $TS done. Flag is off. Visit https://thinkui.xyz and https://thinkui.xyz/pricing"
