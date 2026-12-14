#!/usr/bin/env bash
# Build the hm1 deploy bundle from stage2/new vs stage2/live. usage: make_bundle.sh OUT_DIR
set -euo pipefail
S=/workspace/thinkui-motion/stage2; HERE="$(cd "$(dirname "$0")" && pwd)"
B="$1"; rm -rf "$B"; mkdir -p "$B"
mkdir -p $B/platform/app $B/platform/tools $B/platform/tests $B/nginx/conf.d $B/nginx/sites-available $B/sbin
cp $S/new/platform/app/main.py $S/new/platform/app/home_motion_ab.py $B/platform/app/
cp $S/new/platform/tools/home_motion_report.py $B/platform/tools/
cp $S/new/platform/tests/test_home_motion_ab.py $B/platform/tests/
cp $S/new/nginx/conf.d/thinkui-ab-hm.conf $B/nginx/conf.d/
cp $S/new/nginx/thinkui-ab-hm-switch.conf $B/nginx/
cp $S/new/nginx/sites-available/thinkui $B/nginx/sites-available/
cp $S/new/sbin/thinkui-ab-hm $B/sbin/
# site: everything that differs from live (changed) or is new (added); nothing may be removed
( cd $S/new/site && find . -type f | sed 's#^\./##' | sort ) > $B/all_new.txt
: > $B/SITE_CHANGED.txt; : > $B/SITE_ADDED.txt
while read -r f; do
  if [ -f "$S/live/site/$f" ]; then cmp -s "$S/live/site/$f" "$S/new/site/$f" || echo "$f" >> $B/SITE_CHANGED.txt
  else echo "$f" >> $B/SITE_ADDED.txt; fi
done < $B/all_new.txt
rm $B/all_new.txt
missing=$( cd $S/live/site && find . -type f | sed 's#^\./##' | while read -r f; do [ -f "$S/new/site/$f" ] || echo "$f"; done )
[ -z "$missing" ] || { echo "site files removed by build (not supported): $missing"; exit 7; }
mkdir -p $B/site
( cd $S/new/site && cat $B/SITE_CHANGED.txt $B/SITE_ADDED.txt | tar -cf - -T - ) | tar -C $B/site -xf -
# what the server must look like before the deploy (drift check). Unchanged nginx files are included because the new
# config relies on them (maps/variables of the other three tests).
{
  echo "$(sha256sum $S/live/platform/app/main.py | cut -d' ' -f1) /opt/thinkui-platform/app/main.py"
  echo "$(sha256sum $S/live/nginx/sites-available/thinkui | cut -d' ' -f1) /etc/nginx/sites-available/thinkui"
  for f in thinkui-ab-home thinkui-ab-notrial thinkui-ab-popup30; do
    echo "$(sha256sum $S/live/nginx/conf.d/$f.conf | cut -d' ' -f1) /etc/nginx/conf.d/$f.conf"
    echo "$(sha256sum $S/live/nginx/$f-switch.conf | cut -d' ' -f1) /etc/nginx/$f-switch.conf"
  done
  echo "$(sha256sum $S/live/nginx/snippets/thinkui-sec.conf | cut -d' ' -f1) /etc/nginx/snippets/thinkui-sec.conf"
  while read -r f; do echo "$(sha256sum "$S/live/site/$f" | cut -d' ' -f1) /var/www/thinkui/$f"; done < $B/SITE_CHANGED.txt
} > $B/MANIFEST.baseline
# files that must NOT exist yet
{
  echo /opt/thinkui-platform/app/home_motion_ab.py; echo /opt/thinkui-platform/tools/home_motion_report.py; echo /opt/thinkui-platform/tests/test_home_motion_ab.py
  echo /etc/nginx/conf.d/thinkui-ab-hm.conf; echo /etc/nginx/thinkui-ab-hm-switch.conf; echo /usr/local/sbin/thinkui-ab-hm
  sed 's#^#/var/www/thinkui/#' $B/SITE_ADDED.txt
} > $B/MUST_BE_ABSENT.txt
cp $HERE/remote_deploy.sh $HERE/remote_rollback.sh $B/
echo "bundle: $(find $B -type f | wc -l) files; site changed $(wc -l < $B/SITE_CHANGED.txt), added $(wc -l < $B/SITE_ADDED.txt); baseline $(wc -l < $B/MANIFEST.baseline)"
