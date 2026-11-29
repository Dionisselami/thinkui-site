#!/usr/bin/env bash
# Instant kill switch: everyone sees Variant A. No service restart.
# Takes effect within ~2 seconds (the in-process flag cache).
set -euo pipefail
SSH="ssh -o BatchMode=yes -i $HOME/.ssh/thinkui_deploy admin@63.178.17.252"
$SSH "sudo python3 -c 'import sqlite3; c=sqlite3.connect(\"/var/lib/thinkui/thinkui.db\"); c.execute(\"INSERT OR REPLACE INTO meta(k, v) VALUES(?, ?)\", (\"ab_pricing\", \"off\")); c.commit(); print(\"meta ab_pricing =\", c.execute(\"SELECT v FROM meta WHERE k=\\\"ab_pricing\\\"\").fetchone()[0])'"
sleep 3
echo -n "assign endpoint: "
$SSH "curl -sS http://127.0.0.1:8788/api/exp/pricing; echo"
