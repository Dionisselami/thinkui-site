#!/usr/bin/env bash
# Restores the exact pre-deploy state of an hm1 deploy. Env: BK_ENV (backup dir), PREFIX_ENV (test only, empty in production)
set -uo pipefail
PREFIX="$PREFIX_ENV"; BK="$BK_ENV"
APP=$PREFIX/opt/thinkui-platform; SITE=$PREFIX/var/www/thinkui; NGX=$PREFIX/etc/nginx; SBIN=$PREFIX/usr/local/sbin
say() { echo "[rollback hm1] $*"; }
svc() { if [ -n "$PREFIX" ]; then echo "(stub) systemctl $*"; else systemctl "$@"; fi; }
ngx() { if [ -n "$PREFIX" ]; then echo "(stub) nginx $*"; else nginx "$@"; fi; }
[ -f "$BK/TS" ] || { say "no backup at $BK"; exit 2; }
fail=0
say "nginx first: the old site config, then the new conf files are removed"
cat $BK/nginx/thinkui > $NGX/sites-available/thinkui || fail=1
rm -f $NGX/conf.d/thinkui-ab-hm.conf $NGX/thinkui-ab-hm-switch.conf $NGX/thinkui-ab-hm-switch.conf.prev $SBIN/thinkui-ab-hm
if ngx -t >/dev/null 2>&1; then svc reload nginx || fail=1; else say "nginx -t FAILS after the restore: fix by hand, reload NOT done"; ngx -t; fail=1; fi
say "site"
( cd $BK/site && tar -cf - . ) | tar -C $SITE -xf - || fail=1
while read -r f; do if [ -n "$f" ]; then rm -f "$SITE/$f"; fi; done < $BK/SITE_ADDED.txt
rmdir $SITE/hm/nt $SITE/hm 2>/dev/null || true
say "platform"
cp -a $BK/platform/main.py $APP/app/main.py || fail=1
rm -f $APP/app/home_motion_ab.py $APP/tools/home_motion_report.py $APP/tests/test_home_motion_ab.py $APP/app/__pycache__/home_motion_ab.*.pyc
say "restart"
svc restart thinkui-auth || fail=1
if [ -z "$PREFIX" ]; then
  sleep 3
  for u in nginx thinkui-auth thinkui-mcp thinkui-mcp-b; do systemctl is-active --quiet $u || { say "$u not active after rollback"; fail=1; }; done
  for p in / /pricing /motion; do
    c=$(curl -sk --max-time 8 -o /dev/null -w '%{http_code}' -A "Mozilla/5.0 Chrome/120" -H "Host: thinkui.xyz" https://127.0.0.1$p); [ "$c" = 200 ] || { say "$p -> $c"; fail=1; }
  done
fi
while read -r sum path; do
  [ "$(sha256sum "$PREFIX$path" | cut -d' ' -f1)" = "$sum" ] || { say "hash mismatch after restore: $path"; fail=1; }
done < $BK/MANIFEST.baseline
while read -r path; do [ ! -e "$PREFIX$path" ] || { say "still present after rollback: $path"; fail=1; }; done < $BK/MUST_BE_ABSENT.txt
if [ $fail = 0 ]; then say "rollback complete, files verified (the experiment rows already written stay in the database)"; else say "rollback finished WITH ERRORS - check above"; fi
exit $fail
