#!/usr/bin/env bash
# Restore platform code and site files from the backup deploy.sh wrote.
# Usage: bash rollback.sh [TS]
# If TS is omitted, uses package/.last-deploy-ts
# Does not automatically roll the database back (schema adds are compatible).
# Does NOT turn the A/B flag off. Does NOT remove app/ab_pricing.py.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SSH="ssh -o BatchMode=yes -i $HOME/.ssh/thinkui_deploy admin@63.178.17.252"
TS="${1:-}"
if [ -z "$TS" ] && [ -f "$HERE/.last-deploy-ts" ]; then
  TS="$(cat "$HERE/.last-deploy-ts")"
fi
if [ -z "$TS" ]; then
  echo "usage: bash rollback.sh TIMESTAMP   (see /opt/thinkui-platform.rollback-hf-* and /var/backups/thinkui-site-hf-*.tar.gz)"
  exit 1
fi
step() { printf '\n== %s\n' "$1"; }

step "1 restore platform code from /opt/thinkui-platform.rollback-hf-$TS (A/B tree, flag untouched)"
$SSH "set -e
  test -d /opt/thinkui-platform.rollback-hf-$TS
  sudo install -m 644 -o thinkui -g thinkui /opt/thinkui-platform.rollback-hf-$TS/app/main.py /opt/thinkui-platform/app/main.py
  sudo install -m 644 -o root -g root /opt/thinkui-platform.rollback-hf-$TS/app/pages.py /opt/thinkui-platform/app/pages.py
  if [ -f /opt/thinkui-platform.rollback-hf-$TS/app/utm.py ]; then
    sudo install -m 644 -o thinkui -g thinkui /opt/thinkui-platform.rollback-hf-$TS/app/utm.py /opt/thinkui-platform/app/utm.py
  else
    sudo rm -f /opt/thinkui-platform/app/utm.py
  fi
  if [ -f /opt/thinkui-platform.rollback-hf-$TS/tests/test_homepage_fixes.py ]; then
    sudo install -m 644 -o root -g root /opt/thinkui-platform.rollback-hf-$TS/tests/test_homepage_fixes.py /opt/thinkui-platform/tests/test_homepage_fixes.py
  else
    sudo rm -f /opt/thinkui-platform/tests/test_homepage_fixes.py
  fi
  # ab_pricing.py stays: it is part of the live A/B test and was not overwritten.
  sudo systemctl restart thinkui-auth
  sleep 3
  systemctl is-active thinkui-auth
  curl -sf -o /dev/null http://127.0.0.1:8788/health && echo health-ok
  echo -n 'assign: '; curl -sS http://127.0.0.1:8788/api/exp/pricing; echo"

step "2 restore site files from /var/backups/thinkui-site-hf-$TS.tar.gz"
$SSH "set -e
  test -f /var/backups/thinkui-site-hf-$TS.tar.gz
  sudo tar -C /var/www/thinkui -xzf /var/backups/thinkui-site-hf-$TS.tar.gz
  # x.html did not exist before this package: remove it if the tarball did not contain it
  if ! sudo tar -tzf /var/backups/thinkui-site-hf-$TS.tar.gz | grep -qx 'x.html'; then
    sudo rm -f /var/www/thinkui/x.html
  fi
  echo 'site files restored'"

echo
echo "Rollback $TS done. A/B flag was not changed. Visit https://thinkui.xyz and https://thinkui.xyz/pricing"
