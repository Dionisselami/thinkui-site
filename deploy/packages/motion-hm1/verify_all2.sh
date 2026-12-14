#!/usr/bin/env bash
# Full local verification for the hm1 build (homepage Motion A/B). Changes nothing outside /tmp and stage2/.
# Exits non-zero if anything regresses against the live baseline.
set -uo pipefail
S=/workspace/thinkui-motion/stage2; cd $S
PV=/workspace/thinkui-notrial-ab/venv/bin/python; bad=0
step(){ echo "-- $1"; }
res(){ if [ "$2" = 0 ]; then echo "   ok   $1"; else echo "   FAIL $1"; bad=$((bad+1)); fi; }
for p in 8788 18080 18090 8765 18999; do ss -ltn "( sport = :$p )" | grep -q LISTEN && { echo "port $p busy (stop the local stack first)"; exit 3; }; done

step "site build + static checks"
bash build_site2.sh > /tmp/vb_build.txt 2>&1 && grep -q BUILD_OK /tmp/vb_build.txt; res "build_site2.sh" $?
python3 tests/test_site_hm.py > /tmp/vb_site.txt 2>&1; res "test_site_hm.py (hmo- classes, no dots, trial wording, local-price hooks, weight)" $?

step "platform suite: failing checks identical to live baseline"
../stage/failnames.sh $S/live/platform | sort > /tmp/vb_fb.txt; ../stage/failnames.sh $S/new/platform | sort > /tmp/vb_fn.txt
diff /tmp/vb_fb.txt /tmp/vb_fn.txt > /tmp/vb_fdiff.txt; res "platform failures identical ($(wc -l < /tmp/vb_fb.txt) pre-existing env failures)" $?
( cd new/platform && $PV tests/test_home_motion_ab.py > /tmp/vb_hm.txt 2>&1 ); res "test_home_motion_ab.py (flag, bind, pageview, checkout, webhook, report, SRM)" $?
( cd new/platform && env THINKUI_FREE_TIER_OPEN=on $PV tests/test_motion_pro.py > /tmp/vb_pro.txt 2>&1 ); res "test_motion_pro.py" $?
( cd new/platform && $PV tests/test_pro_local.py > /tmp/vb_pl.txt 2>&1 ); res "test_pro_local.py (motion on)" $?
( cd new/platform && TEST_MOTION=off $PV tests/test_pro_local.py > /tmp/vb_pl_off.txt 2>&1 ); res "test_pro_local.py (motion off)" $?
( cd new/platform && env -u THINKUI_MOTION THINKUI_FREE_TIER_OPEN=on $PV tests/test_retire_pro.py > /tmp/vb_retire.txt 2>&1 ); res "test_retire_pro.py with the flag off" $?

step "nginx routing with the staged config (real nginx binary)"
rm -rf ngxroot; mkdir -p ngxroot/nginx; cp -r new/nginx/conf.d new/nginx/snippets ngxroot/nginx/; cp new/nginx/sites-available/thinkui ngxroot/nginx/thinkui.site.conf; ln -s ../new/site ngxroot/site
python3 tests/test_hm_routing.py /tmp/ngx/nginx.bin > /tmp/vb_route.txt 2>&1; res "test_hm_routing.py (split, stickiness, QA params, bots, kill switch, independence)" $?
python3 tests/test_nginx_routing_regress.py /tmp/ngx/nginx.bin > /tmp/vb_regress.txt 2>&1; res "test_nginx_routing_regress.py (notrial/popup30/a1 routing unchanged with the switch off)" $?

step "deploy/rollback simulation on a fake root"
bash tests/sim_deploy2.sh > /tmp/vb_sim.txt 2>&1; res "sim_deploy2.sh" $?

echo; if [ $bad = 0 ]; then echo "VERIFY_ALL2 OK"; else echo "VERIFY_ALL2: $bad failed (logs in /tmp/vb_*)"; exit 1; fi
