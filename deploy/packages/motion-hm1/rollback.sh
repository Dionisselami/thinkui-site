#!/usr/bin/env bash
# Rolls the homepage Motion A/B deploy (tag hm1) back to the exact pre-deploy files (platform, site, nginx).
#   ./rollback.sh <TS>    TS printed by deploy.sh (backup dir /opt/thinkui-motion.rollback-hm1-<TS> on the server)
#   ./rollback.sh latest  newest hm1 backup      ./rollback.sh list   list backups
# Needs no local state: the backup, its file lists and the rollback script live on the server.
# The database is not restored (no schema change); a copy is at /var/lib/thinkui/thinkui.db.bak-hm1-<TS>.
# To only STOP the test (keep the pages): sudo thinkui-ab-hm off   (no rollback needed)
set -euo pipefail
SSH="ssh -i $HOME/.ssh/thinkui_deploy -o BatchMode=yes admin@63.178.17.252"
[ $# -ge 1 ] || { echo "usage: $0 <TS>|latest|list"; exit 2; }
if [ "$1" = "list" ]; then $SSH -n "ls -d /opt/thinkui-motion.rollback-hm1-* 2>/dev/null | sed 's/.*hm1-//'"; exit 0; fi
TS="$1"
if [ "$TS" = "latest" ]; then TS=$($SSH -n "ls -d /opt/thinkui-motion.rollback-hm1-* | sed 's/.*hm1-//' | sort | tail -1"); fi
echo "rolling back hm1-$TS"
$SSH -n "sudo env BK_ENV=/opt/thinkui-motion.rollback-hm1-$TS PREFIX_ENV= bash /opt/thinkui-motion.rollback-hm1-$TS/remote_rollback.sh"
