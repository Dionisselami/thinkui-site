#!/usr/bin/env bash
# Rebuild stage2/new/site from stage2/live/site (= production after Motion + Pro + hotfix1) + the home_motion_ab changes.
set -euo pipefail
S=/workspace/thinkui-motion/stage2
OUT=$S/new/site
rm -rf "$OUT" && cp -a "$S/live/site" "$OUT"
h() { sha256sum "$1" | cut -c1-10; }
old_funnel=$(h "$OUT/assets/css/funnel.css"); old_signin=$(h "$OUT/assets/js/signin.js")
python3 "$S/edit_site2.py" "$OUT"
new_funnel=$(h "$OUT/assets/css/funnel.css")
grep -l "funnel.css?v=$old_funnel" "$OUT"/*.html | xargs -r sed -i "s/funnel.css?v=$old_funnel/funnel.css?v=$new_funnel/g"
new_signin=$(h "$OUT/assets/js/signin.js")
grep -l "signin.js?v=$old_signin" "$OUT"/*.html | xargs -r sed -i "s/signin.js?v=$old_signin/signin.js?v=$new_signin/g"
# regenerate the no-trial arm copies (nt/*.html) from the edited root pages
python3 $S/tools/build_variants.py "$OUT"
# the motion arm copies (hm/*.html), built from the finished control + notrial pages
python3 "$S/make_hm.py" "$OUT"
echo BUILD_OK
