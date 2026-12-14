#!/usr/bin/env bash
# Runs ON THE SERVER as root (sudo) from deploy.sh. Homepage Motion A/B test (tag hm1).
# Env (always passed): BUNDLE_ENV, TS_ENV, PREFIX_ENV (test only: fake root, empty in production), FORCE_FAIL_ENV (test only), DARK_ENV (1 = ship with the test switched off)
set -euo pipefail
PREFIX="$PREFIX_ENV"; BUNDLE="$BUNDLE_ENV"; TS="$TS_ENV"; FORCE_FAIL="$FORCE_FAIL_ENV"; DARK="$DARK_ENV"; TAG=hm1
APP=$PREFIX/opt/thinkui-platform; SITE=$PREFIX/var/www/thinkui; NGX=$PREFIX/etc/nginx; SBIN=$PREFIX/usr/local/sbin
DBF=$PREFIX/var/lib/thinkui/thinkui.db
BK=$PREFIX/opt/thinkui-motion.rollback-$TAG-$TS
say() { echo "[deploy $TAG $TS] $*"; }
svc() { if [ -n "$PREFIX" ]; then echo "(stub) systemctl $*"; else systemctl "$@"; fi; }
ngx() { if [ -n "$PREFIX" ]; then echo "(stub) nginx $*"; else nginx "$@"; fi; }

say "preflight (dark=$DARK)"
for f in platform/app/main.py platform/app/home_motion_ab.py platform/tools/home_motion_report.py platform/tests/test_home_motion_ab.py nginx/conf.d/thinkui-ab-hm.conf nginx/thinkui-ab-hm-switch.conf nginx/sites-available/thinkui sbin/thinkui-ab-hm SITE_CHANGED.txt SITE_ADDED.txt MANIFEST.baseline MUST_BE_ABSENT.txt remote_rollback.sh; do
  [ -f "$BUNDLE/$f" ] || { say "missing $f in bundle"; exit 3; }
done
( while read -r sum path; do
    live="$PREFIX$path"
    [ -f "$live" ] || { echo "DRIFT: $live missing"; exit 4; }
    [ "$(sha256sum "$live" | cut -d' ' -f1)" = "$sum" ] || { echo "DRIFT: $live changed since staging"; exit 4; }
  done < "$BUNDLE/MANIFEST.baseline" ) || { say "aborting: live files differ from the staged baseline. Nothing was changed."; exit 4; }
( while read -r path; do [ ! -e "$PREFIX$path" ] || { echo "ALREADY THERE: $PREFIX$path"; exit 4; }; done < "$BUNDLE/MUST_BE_ABSENT.txt" ) || { say "aborting: a file this deploy adds already exists. Nothing was changed."; exit 4; }
if [ -z "$PREFIX" ]; then
  for u in nginx thinkui-auth thinkui-mcp thinkui-mcp-b; do systemctl is-active --quiet $u || { say "$u is not active before deploy, aborting"; exit 5; }; done
  /opt/thinkui-platform/venv/bin/python -m py_compile "$BUNDLE/platform/app/main.py" "$BUNDLE/platform/app/home_motion_ab.py" "$BUNDLE/platform/tools/home_motion_report.py"
  nginx -t 2>&1 || { say "nginx -t fails BEFORE the deploy, aborting"; exit 5; }
else
  python3 -m py_compile "$BUNDLE/platform/app/main.py" "$BUNDLE/platform/app/home_motion_ab.py"
fi
say "preflight ok"

say "backups -> $BK"
mkdir -p $BK/platform $BK/nginx $BK/site
cp -a $APP/app/main.py $BK/platform/
cp -a $NGX/sites-available/thinkui $BK/nginx/
if [ -s "$BUNDLE/SITE_CHANGED.txt" ]; then ( cd $SITE && tar -cf - -T "$BUNDLE/SITE_CHANGED.txt" ) | tar -C $BK/site -xf -; fi
cp "$BUNDLE/SITE_CHANGED.txt" "$BUNDLE/SITE_ADDED.txt" "$BUNDLE/MANIFEST.baseline" "$BUNDLE/MUST_BE_ABSENT.txt" "$BUNDLE/remote_rollback.sh" $BK/
echo "$TS" > $BK/TS
if [ -f "$DBF" ] && [ -z "$PREFIX" ]; then
  runuser -u thinkui -- python3 - "$DBF" "$DBF.bak-$TAG-$TS" <<'PY'
import sqlite3, sys
src = sqlite3.connect(sys.argv[1], timeout=30); dst = sqlite3.connect(sys.argv[2])
src.backup(dst); dst.close(); src.close(); print("db backup ok")
PY
fi

rollback_now() {
  trap - ERR
  say "CHECK FAILED -> automatic rollback"
  BK_ENV="$BK" PREFIX_ENV="$PREFIX" bash "$BK/remote_rollback.sh" || say "ROLLBACK ALSO FAILED: restore by hand from $BK"
  exit 9
}
trap 'say "error on line $LINENO"; rollback_now' ERR

say "platform files (the account service keeps the old code until the restart below)"
install -m 0644 "$BUNDLE/platform/app/main.py" $APP/app/main.py
install -m 0644 "$BUNDLE/platform/app/home_motion_ab.py" $APP/app/home_motion_ab.py
install -d -m 0755 $APP/tools
install -m 0755 "$BUNDLE/platform/tools/home_motion_report.py" $APP/tools/home_motion_report.py
if [ -d $APP/tests ]; then install -m 0644 "$BUNDLE/platform/tests/test_home_motion_ab.py" $APP/tests/test_home_motion_ab.py; fi
if [ -z "$PREFIX" ]; then chown thinkui:thinkui $APP/app/main.py $APP/app/home_motion_ab.py; fi
svc restart thinkui-auth
if [ -z "$PREFIX" ]; then
  sleep 3
  curl -fsS --max-time 8 http://127.0.0.1:8788/health >/dev/null || { say "auth /health failed after restart"; rollback_now; }
fi

say "site files (the /hm/ copies are not served until the nginx change below)"
( cd "$BUNDLE/site" && tar -cf - . ) | tar -C $SITE -xf -
if [ -z "$PREFIX" ]; then
  ( cd $SITE && cat "$BUNDLE/SITE_CHANGED.txt" "$BUNDLE/SITE_ADDED.txt" | xargs -d '\n' chown admin:admin && chown -R admin:admin hm )
fi

say "nginx files"
install -m 0644 "$BUNDLE/nginx/conf.d/thinkui-ab-hm.conf" $NGX/conf.d/thinkui-ab-hm.conf
install -m 0644 "$BUNDLE/nginx/thinkui-ab-hm-switch.conf" $NGX/thinkui-ab-hm-switch.conf
if [ "$DARK" = "1" ]; then sed -i -E 's/default [01];/default 0;/' $NGX/thinkui-ab-hm-switch.conf; say "dark: switch shipped at 0 (everyone gets the current homepage)"; fi
cat "$BUNDLE/nginx/sites-available/thinkui" > $NGX/sites-available/thinkui     # cat keeps the file's owner and mode
install -m 0755 "$BUNDLE/sbin/thinkui-ab-hm" $SBIN/thinkui-ab-hm
ngx -t 2>&1
ngx -t >/dev/null 2>&1 || rollback_now
svc reload nginx
if [ "$DARK" = "1" ]; then
  if [ -n "$PREFIX" ]; then echo "(stub) thinkui-ab-hm off"; else $SBIN/thinkui-ab-hm off; fi
fi
trap - ERR

health() {
  if [ -n "$PREFIX" ]; then [ "$FORCE_FAIL" = "1" ] && return 1; return 0; fi
  for u in nginx thinkui-auth thinkui-mcp thinkui-mcp-b; do systemctl is-active --quiet $u || { echo "service $u not active"; return 1; }; done
  curl -fsS --max-time 8 http://127.0.0.1:8788/health >/dev/null || { echo "auth /health failed"; return 1; }
  H="Host: thinkui.xyz"; U=https://127.0.0.1; UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/120.0 Safari/537.36"
  g() { curl -sk --max-time 8 -A "$UA" -H "$H" "$@"; }
  for p in / /pricing /motion /signup /docs "/?qa_hm=motion" "/?qa_hm=control" /assets/css/home-motion.css /assets/js/home-motion.js /assets/motion/posters/card-fan.jpg; do
    c=$(g -o /dev/null -w '%{http_code}' "$U$p"); [ "$c" = 200 ] || { echo "GET $p -> $c"; return 1; }
  done
  m=$(g "$U/?qa_hm=motion"); grep -q 'id="motion"' <<<"$m" || { echo "motion arm lacks the Motion section"; echo "--- diag: headers"; g -D - -o /dev/null "$U/?qa_hm=motion" | head -20; echo "--- diag: body bytes $(echo "$m" | wc -c), title: $(echo "$m" | grep -o '<title>[^<]*' | head -1)"; echo "--- diag: hm files"; ls -la $SITE/hm $SITE/hm/nt 2>&1 | head -12; echo "--- diag: nginx error log"; tail -8 /var/log/nginx/error.log 2>&1 | cut -c1-240; return 1; }
  grep -q 'hmo-plan--pro' <<<"$m" || { echo "motion arm lacks the Pro price card"; return 1; }
  grep -q '36 UI animations' <<<"$m" || { echo "motion arm lacks the headline"; return 1; }
  if grep -q "export function" <<<"$m"; then echo "motion arm leaks component code"; return 1; fi
  c=$(g "$U/?qa_hm=control"); if grep -q 'id="motion"' <<<"$c"; then echo "control arm shows the Motion section"; return 1; fi
  grep -q 'href="/motion"' <<<"$c" || { echo "control arm lacks the Motion nav link"; return 1; }
  mn=$(g "$U/?qa_hm=motion&qa_trial=notrial"); grep -q "Subscribe now" <<<"$mn" || { echo "notrial motion arm: no Subscribe now"; return 1; }
  if grep -q "Start 3-day free trial" <<<"$mn"; then echo "notrial motion arm still says Start 3-day free trial"; return 1; fi
  mt=$(g "$U/?qa_hm=motion&qa_trial=trial3d"); grep -q "Start 3-day free trial" <<<"$mt" || { echo "trial3d motion arm lost the trial CTA"; return 1; }
  for p in /pricing /docs /examples; do pg=$(g "$U$p"); grep -q 'href="/motion"' <<<"$pg" || { echo "$p lacks the Motion nav link"; return 1; }; done
  sp=$(g "$U/signup?plan=pro"); grep -q 'data-pro-opt' <<<"$sp" || { echo "signup lacks the Pro option"; return 1; }
  c=$(g -o /dev/null -w '%{http_code}' "$U/hm/index.html"); [ "$c" = 404 ] || { echo "/hm/index.html -> $c (want 404)"; return 1; }
  c=$(g -o /dev/null -w '%{http_code}' "$U/hm/nt/index.html"); [ "$c" = 404 ] || { echo "/hm/nt/index.html -> $c (want 404)"; return 1; }
  bh=$(curl -sk --max-time 8 -A "Googlebot/2.1 (+http://www.google.com/bot.html)" -D - -o /dev/null -H "$H" "$U/")
  if grep -qi 'set-cookie: tu_hm' <<<"$bh"; then echo "a crawler was given a test cookie"; return 1; fi
  if [ "$DARK" = "1" ]; then
    hh=$(g -D - -o /dev/null "$U/"); if grep -qi 'x-tu-hm' <<<"$hh"; then echo "dark: a visitor was put in the test"; return 1; fi
  else
    hh=$(g -D - -o /dev/null "$U/"); grep -qi '^x-tu-hm:' <<<"$hh" || { echo "live: no X-TU-HM header on /"; return 1; }
  fi
  c=$(g -o /dev/null -w '%{http_code}' "$U/api/motion/code?id=card-fan&format=html"); [ "$c" = 200 ] || { echo "sampler code -> $c"; return 1; }
  c=$(g -o /dev/null -w '%{http_code}' "$U/api/motion/code?id=orbit-ring"); [ "$c" = 401 ] || { echo "locked code anon -> $c (want 401)"; return 1; }
  c=$(g -o /dev/null -w '%{http_code}' "$U/api/verify-key"); [ "$c" = 401 ] || { echo "verify-key -> $c"; return 1; }
  $SBIN/thinkui-ab-hm status >/dev/null 2>&1 || { echo "thinkui-ab-hm status failed"; return 1; }
  runuser -u thinkui -- env THINKUI_DB=/var/lib/thinkui/thinkui.db python3 $APP/tools/home_motion_report.py >/dev/null 2>&1 || { echo "home_motion_report.py failed"; return 1; }
  if journalctl -u thinkui-auth -u nginx --since "-60 sec" --no-pager 2>/dev/null | grep -q "Traceback"; then echo "Traceback in journal"; return 1; fi
  return 0
}
say "health checks"
health || rollback_now
if [ "$DARK" = "1" ]; then say "DONE (dark). The pages are in place and every visitor still gets the current homepage. Start the test: sudo thinkui-ab-hm on. Roll back: rollback.sh $TS";
else say "DONE. The test is running (50/50). Stop it: sudo thinkui-ab-hm off. Roll back everything: rollback.sh $TS"; fi
