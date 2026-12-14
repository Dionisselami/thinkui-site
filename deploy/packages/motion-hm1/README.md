# Homepage Motion A/B (home_motion_ab, tag hm1)

Deploy tooling for the homepage Motion section + Pro pricing test, as run on 2026-12-14.
The nginx map (conf.d/thinkui-ab-hm.conf, thinkui-ab-hm-switch.conf, site config) and the account-service code live in the thinkui-platform repo.

- deploy.sh [--yes] [--dark]  verify, bundle, drift check, deploy with automatic rollback; rollback.sh <TS>|latest|list
- end_test_all_motion.sh      ends the test: everyone gets the motion homepage (switch value 2); revert with sudo thinkui-ab-hm on|off
- build_site2.sh / edit_site2.py / make_hm.py   generate the nav links, the signup Pro option and the hm/ copies from the control pages
- tests/, qa/                  static + routing + deploy-simulation tests, browser QA, LCP/weight measurement, live checks
