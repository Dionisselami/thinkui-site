#!/usr/bin/env bash
# 16 screenshots: arm (control|motion) x trial wording (t3d|nt) x currency (usd|inr) x (desktop|mobile)
cd /workspace/thinkui-motion/stage2/qa; OUT=/workspace/thinkui-motion/stage2/screens; mkdir -p $OUT /tmp/mx; rm -f /tmp/mx/*
run(){ arm=$1; nt=$2; cur=$3; dev=$4
  cc=""; [ $cur = inr ] && cc=IN; w=1440; m=0; [ $dev = mobile ] && { w=390; m=1; }
  name=home_${arm}_${nt}_${cur}_${dev}
  tr=trial3d; [ $nt = nt ] && tr=notrial
  url="http://127.0.0.1:18090/?qa_hm=$arm&qa_trial=$tr"
  node shot_hm.cjs "$url" /tmp/mx/$name $w $m $cc && python3 stitch.py /tmp/mx/$name $OUT/$name.png
}
for arm in motion control; do for nt in t3d nt; do for cur in usd inr; do for dev in desktop mobile; do
  run $arm $nt $cur $dev > /tmp/mx/log_${arm}_${nt}_${cur}_${dev}.txt 2>&1 &
  while [ $(jobs -r | wc -l) -ge 4 ]; do sleep 1; done
done; done; done; done; wait; ls -la $OUT
