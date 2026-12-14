#!/usr/bin/env bash
# hm1 deploy/rollback simulation on a fake root (PREFIX). Never touches the server or the real filesystem paths.
set -uo pipefail
S=/workspace/thinkui-motion/stage2; D=$S/deploy
W=$(mktemp -d /tmp/hm1sim.XXXX); B=$W/bundle; fails=0
ok(){ if [ "$2" = 0 ]; then echo "PASS $1"; else echo "FAIL $1"; fails=$((fails+1)); fi; }
mkroot(){ P=$1; rm -rf $P; mkdir -p $P/opt $P/var/www $P/etc $P/var/lib/thinkui $P/usr/local
  cp -a $S/live/platform $P/opt/thinkui-platform; cp -a $S/live/site $P/var/www/thinkui; cp -a $S/live/nginx $P/etc/nginx; cp -a $S/live/sbin $P/usr/local/sbin; }
treehash(){ ( cd $1 && find opt var etc usr -path '*__pycache__*' -prune -o -path '*thinkui-motion.rollback*' -prune -o \( -type f -o -type d \) -print0 | sort -z | xargs -0 -I{} sh -c 'if [ -f "{}" ]; then echo "$(sha256sum "{}" | cut -c1-64) $(stat -c %a "{}") {}"; else echo "dir $(stat -c %a "{}") {}"; fi' ) | sha256sum | cut -c1-64; }
run(){ ( cd $B && env BUNDLE_ENV=$B TS_ENV=$2 PREFIX_ENV=$1 FORCE_FAIL_ENV=$3 DARK_ENV=$4 bash $B/remote_deploy.sh ) > $W/log_$2.txt 2>&1; }
bash $D/make_bundle.sh $B >/dev/null || { echo "FAIL bundle"; exit 1; }

# 1. drift aborts change nothing
R=$W/r1; mkroot $R; echo "// drift" >> $R/opt/thinkui-platform/app/main.py; h0=$(treehash $R)
run $R T1 0 0; rc=$?; [ $rc = 4 ]; ok "drift (main.py): deploy aborts with exit 4 (got $rc)" $?
[ "$(treehash $R)" = "$h0" ]; ok "drift (main.py): tree unchanged" $?
[ -z "$(ls -d $R/opt/thinkui-motion.rollback-* 2>/dev/null)" ]; ok "drift (main.py): no backup dir created" $?
R=$W/r1b; mkroot $R; echo "# drift" >> $R/etc/nginx/sites-available/thinkui; h0=$(treehash $R)
run $R T1b 0 0; rc=$?; [ $rc = 4 ]; ok "drift (nginx site conf): aborts with exit 4 (got $rc)" $?
[ "$(treehash $R)" = "$h0" ]; ok "drift (nginx site conf): tree unchanged" $?
R=$W/r1c; mkroot $R; echo "x" >> $R/var/www/thinkui/index.html; h0=$(treehash $R)
run $R T1c 0 0; rc=$?; [ $rc = 4 ]; ok "drift (index.html): aborts with exit 4 (got $rc)" $?
[ "$(treehash $R)" = "$h0" ]; ok "drift (index.html): tree unchanged" $?

# 2. live deploy installs, rollback restores byte-identical
R=$W/r2; mkroot $R; h0=$(treehash $R)
run $R T2 0 0; rc=$?; ok "deploy: exit 0 (got $rc)" $rc
cmp -s $R/opt/thinkui-platform/app/main.py $S/new/platform/app/main.py; ok "deploy: main.py installed" $?
cmp -s $R/opt/thinkui-platform/app/home_motion_ab.py $S/new/platform/app/home_motion_ab.py; ok "deploy: home_motion_ab.py installed" $?
cmp -s $R/opt/thinkui-platform/tools/home_motion_report.py $S/new/platform/tools/home_motion_report.py; ok "deploy: report script installed" $?
cmp -s $R/etc/nginx/sites-available/thinkui $S/new/nginx/sites-available/thinkui; ok "deploy: nginx site conf installed" $?
cmp -s $R/etc/nginx/conf.d/thinkui-ab-hm.conf $S/new/nginx/conf.d/thinkui-ab-hm.conf; ok "deploy: hm conf installed" $?
grep -q 'default 1;' $R/etc/nginx/thinkui-ab-hm-switch.conf; ok "deploy: switch ON (default 1)" $?
[ -x $R/usr/local/sbin/thinkui-ab-hm ]; ok "deploy: sbin script installed and executable" $?
( cd $S/new/site && find . -type f | while read f; do cmp -s "$f" "$R/var/www/thinkui/$f" || echo "$f"; done ) > $W/sitediff.txt; [ ! -s $W/sitediff.txt ]; ok "deploy: whole site equals new/site" $?
[ "$(stat -c %a $R/etc/nginx/sites-available/thinkui)" = "$(stat -c %a $S/live/nginx/sites-available/thinkui)" ]; ok "deploy: site conf mode kept" $?
BK=$(ls -d $R/opt/thinkui-motion.rollback-hm1-T2); ( env BK_ENV=$BK PREFIX_ENV=$R bash $BK/remote_rollback.sh ) > $W/rb2.txt 2>&1; ok "rollback: exit 0" $?
[ "$(treehash $R)" = "$h0" ]; ok "rollback: tree byte-identical to before deploy" $?

# 3. dark deploy
R=$W/r3; mkroot $R; h0=$(treehash $R)
run $R T3 0 1; rc=$?; ok "dark deploy: exit 0 (got $rc)" $rc
grep -q 'default 0;' $R/etc/nginx/thinkui-ab-hm-switch.conf; ok "dark deploy: switch shipped at 0" $?
BK=$(ls -d $R/opt/thinkui-motion.rollback-hm1-T3); ( env BK_ENV=$BK PREFIX_ENV=$R bash $BK/remote_rollback.sh ) > $W/rb3.txt 2>&1; ok "dark rollback: exit 0" $?
[ "$(treehash $R)" = "$h0" ]; ok "dark rollback: tree byte-identical" $?

# 4. a failed health check rolls back automatically
R=$W/r4; mkroot $R; h0=$(treehash $R)
run $R T4 1 0; rc=$?; [ $rc = 9 ]; ok "force-fail: deploy exits 9 (got $rc)" $?
grep -qi 'automatic rollback' $W/log_T4.txt; ok "force-fail: rollback ran" $?
[ "$(treehash $R)" = "$h0" ]; ok "force-fail: tree byte-identical to before deploy" $?

# 5. second deploy refuses when the files already exist
R=$W/r5; mkroot $R; run $R T5 0 0 >/dev/null; run $R T6 0 0; rc=$?; [ $rc = 4 ]; ok "re-deploy over a deployed tree aborts (got $rc)" $?

echo "logs in $W"; [ $fails = 0 ] && echo "all passed" || { echo "$fails failed"; exit 1; }
