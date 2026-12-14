#!/usr/bin/env bash
# Homepage Motion A/B (home_motion_ab, tag hm1). *** DO NOT RUN --yes WITHOUT DIONIS'S APPROVAL ***
#   ./deploy.sh                 preflight only: local verification, read-only drift check against production, bundle summary. Changes nothing.
#   ./deploy.sh --yes           deploy and START the 50/50 test.
#   ./deploy.sh --yes --dark    deploy with the test switched OFF (every visitor still gets today's homepage); start it later with: sudo thinkui-ab-hm on
# Order on the server: backups (+ DB copy) -> platform files, restart thinkui-auth -> site files -> nginx files, nginx -t, reload -> health checks.
# Any failure rolls back automatically. The MCP servers are not touched. Polar is not touched.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; S="$(cd "$HERE/.." && pwd)"
SSH="ssh -i $HOME/.ssh/thinkui_deploy -o BatchMode=yes admin@63.178.17.252"
YES=0; DARK=0; for a in "$@"; do case "$a" in --yes) YES=1;; --dark) DARK=1;; *) echo "unknown option $a"; exit 2;; esac; done
TS=$(date -u +%Y%m%dT%H%M%SZ)

echo "== 1/4 local verification"
bash "$S/verify_all2.sh"

echo "== 2/4 bundle"
B=$(mktemp -d)/bundle
bash "$HERE/make_bundle.sh" "$B"

echo "== 3/4 drift check against production (read-only)"
n=0
while read -r sum path; do
  live=$($SSH -n "sha256sum '$path' 2>/dev/null" | cut -d' ' -f1)
  [ "$live" = "$sum" ] || { echo "DRIFT: $path on the server is not the file this build was staged from. Re-stage first."; exit 4; }
  n=$((n+1))
done < "$B/MANIFEST.baseline"
echo "  $n live files match the staged baseline"
while read -r path; do
  $SSH -n "test ! -e '$path'" || { echo "ALREADY THERE: $path (this deploy adds it)"; exit 4; }
done < "$B/MUST_BE_ABSENT.txt"
echo "  none of the files this deploy adds exist yet"

if [ $YES -ne 1 ]; then
  echo "== 4/4 DRY RUN complete: nothing was copied or changed on the server. Re-run with --yes (or --yes --dark) to deploy."
  rm -rf "$(dirname "$B")"; exit 0
fi
echo "== 4/4 deploying (tag hm1-$TS, dark=$DARK)"
REMOTE=/tmp/hm1-$TS
$SSH -n "rm -rf $REMOTE && mkdir -p $REMOTE"
tar -C "$B" -cf - . | $SSH "tar -C $REMOTE -xf -"
$SSH -n "sudo env BUNDLE_ENV=$REMOTE TS_ENV=$TS PREFIX_ENV= FORCE_FAIL_ENV=0 DARK_ENV=$DARK bash $REMOTE/remote_deploy.sh"
rm -rf "$(dirname "$B")"
echo "Deployed. Roll back any time with: $HERE/rollback.sh $TS"
