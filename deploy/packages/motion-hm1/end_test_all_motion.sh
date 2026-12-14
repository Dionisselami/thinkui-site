#!/usr/bin/env bash
# Ends home_motion_ab: EVERY visitor (cookied control visitors, bots, all notrial_ab/popup30 variants) gets the motion homepage.
# Adds the "all" mode (switch value 2) to the live nginx conf + sbin script, with backups, then switches to it. Nothing new is recorded; data stays.
#   ./end_test_all_motion.sh          apply (backs up first, auto-restores on a failed check)
# One-command revert on the server:   sudo thinkui-ab-hm on   (resume the 50/50 test)   |   sudo thinkui-ab-hm off   (everyone control)
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; S="$(cd "$HERE/.." && pwd)"
SSH="ssh -i $HOME/.ssh/thinkui_deploy -o BatchMode=yes admin@63.178.17.252"
TS=$(date -u +%Y%m%dT%H%M%SZ); R=/tmp/hm2-$TS
$SSH -n "rm -rf $R && mkdir -p $R"
tar -C "$S/new" -cf - nginx/conf.d/thinkui-ab-hm.conf sbin/thinkui-ab-hm | $SSH "tar -C $R -xf -"
$SSH "sudo env R=$R TS=$TS bash -s" <<'REMOTE'
set -uo pipefail
BK=/opt/thinkui-motion.rollback-hm2-$TS; mkdir -p $BK
cp -a /etc/nginx/conf.d/thinkui-ab-hm.conf /etc/nginx/thinkui-ab-hm-switch.conf /usr/local/sbin/thinkui-ab-hm $BK/
runuser -u thinkui -- python3 -c "import sqlite3;d=sqlite3.connect('file:/var/lib/thinkui/thinkui.db?mode=ro',uri=True);print((d.execute(\"SELECT v FROM meta WHERE k='ab_home_motion'\").fetchone() or ['(unset)'])[0])" > $BK/meta.txt
echo "backup in $BK (previous switch: $(grep -o 'default [012]' /etc/nginx/thinkui-ab-hm-switch.conf), meta: $(cat $BK/meta.txt))"
restore() { echo "CHECK FAILED -> restoring"; cp -a $BK/thinkui-ab-hm.conf /etc/nginx/conf.d/thinkui-ab-hm.conf; cp -a $BK/thinkui-ab-hm-switch.conf /etc/nginx/thinkui-ab-hm-switch.conf; cp -a $BK/thinkui-ab-hm /usr/local/sbin/thinkui-ab-hm; nginx -t >/dev/null 2>&1 && systemctl reload nginx; exit 9; }
install -m 0644 $R/nginx/conf.d/thinkui-ab-hm.conf /etc/nginx/conf.d/thinkui-ab-hm.conf
install -m 0755 $R/sbin/thinkui-ab-hm /usr/local/sbin/thinkui-ab-hm
nginx -t >/dev/null 2>&1 || restore
systemctl reload nginx || restore
/usr/local/sbin/thinkui-ab-hm all || restore
sleep 6
H="Host: thinkui.xyz"; U=https://127.0.0.1; UA="Mozilla/5.0 (X11; Linux x86_64) Chrome/120.0 Safari/537.36"
g() { curl -sk --max-time 10 -A "$UA" -H "$H" "$@"; }
for ck in "" "tu_hm=control" "tu_hm=motion"; do
  b=$(g -b "$ck" "$U/"); grep -q 'id="motion"' <<<"$b" && grep -q 'hmo-plan--pro' <<<"$b" || { echo "cookie [$ck]: not the motion page"; restore; }
done
c=$(curl -sk --max-time 10 -A "Googlebot/2.1" -H "$H" "$U/"); grep -q 'id="motion"' <<<"$c" || { echo "bot: not the motion page"; restore; }
for p in /motion /pricing /signup; do [ "$(g -o /dev/null -w '%{http_code}' "$U$p")" = 200 ] || { echo "$p not 200"; restore; }; done
for u in nginx thinkui-auth thinkui-mcp thinkui-mcp-b; do systemctl is-active --quiet $u || { echo "$u down"; restore; }; done
echo "ALL_OK"; /usr/local/sbin/thinkui-ab-hm status
REMOTE
echo "applied. revert: ssh ... sudo thinkui-ab-hm on   (backup dir /opt/thinkui-motion.rollback-hm2-$TS)"
