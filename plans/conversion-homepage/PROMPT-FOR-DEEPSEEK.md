# Prompt to paste

Paste the block below as the first message. Do not add a request to merge, deploy, or redesign.

---

You are implementing the ThinkUI homepage in the repo that is already checked out. Work on a new branch off `main`. Do not merge. Do not deploy. Do not run `deploy/deploy-site.sh`.

Read these files completely before you edit anything, in this order:

1. `plans/conversion-homepage/IMPLEMENT.md` — the only spec. Every headline, button, price, and href is written there. If a string is not in that file, do not invent it.
2. `plans/conversion-homepage/STAGING.md` — so you know production is off limits. You will not create the staging host. You will not SSH to it.
3. `plans/conversion-homepage/reference-impl/index.html` — a working preview of the finished homepage. Open it only as a visual reference. Do not copy this file over `src/index.html` or the root `index.html`. Its image URLs point at `assets-ready/` on purpose.
4. `plans/conversion-homepage/reference-impl/compare.css` and `compare.js` — the slider. Copy these bytes. Do not rewrite them.
5. `src/index.html`, `src/pricing.html`, `src/signup.html`, `src/_nav.html`, `src/_plan_free.html`, `src/docs.html` — the files you will edit. Also look at `assets/css/site.css` `:root` so you use the existing tokens and do not add colours.

Then do the steps in `IMPLEMENT.md` from section 5 through section 12, in that order. Section 5 is the file copy. Sections 7–11 are the template edits. Section 12 is the build.

Rules that override anything you would usually do:

- Edit only the files listed in IMPLEMENT.md section 1. If you think another file needs a change, stop and say which file and why. Do not edit it.
- Do not edit `src/build.py`, `deploy/deploy-site.sh`, `assets/css/site.css`, `assets/js/app.js`, `assets/js/sale.js`, `assets/js/buy-inline.js`, `assets/js/signin.js`, or `src/_plan_free.html`.
- Prices are `$0`, `$7.99` (was `$9.99`), `$15.99` (was `$19.99`), `$152` (was `$190`). Keep `data-bf-price` on Lifetime. Do not write `$95`.
- `Try free, no card` always links to `/signup?plan=free`. Paid trial buttons stay on `/signup?plan=starter` and `/signup?plan=pro`.
- No new framework, no new font, no testimonials, no customer logos, no Polar URL.
- Keep the nav partial, the footer partial, the screen wall tokens, the six tool cards, the config block, the FAQ wording on the homepage, the analytics script, and the SEO tags.
- Image paths in `src/index.html` are `assets/img/compare/...`. Strip the prefix `/plans/conversion-homepage/assets-ready/` from any markup you copy out of the reference page.
- Hero slider images are `loading="eager"`. The three pair sliders are `loading="lazy"`.
- Do not edit `tests/test_plan_pages.py`. It is the checker. Make the pages pass it.

Stop-and-verify points. After each one, look at the result before the next edit. If a search string is missing, stop.

1. After the `cp` commands: `assets/img/compare/dashboard-after-1600.webp`, `assets/css/compare.css`, and `assets/js/compare.js` exist. `git status` shows no change under `deploy/`.
2. After `src/_nav.html`: the only diff in that file is the one button, now `Try free, no card` and `/signup?plan=free`.
3. After `src/index.html`: the hero h1 is the vibecoded line, the Free offer URL ends in `plan=free`, `{{>plan_free}}` sits before the Starter article, the closing line is `12 free calls, no card. Starter from $7.99/mo.`, and the six `data-count` proof labels are still there. No image src contains `/plans/`.
4. After `src/pricing.html`: the h1 is still `One server. Four plans.`, the table header is Feature, Free, Starter, Pro, Lifetime, and paid prices are unchanged.
5. After `src/signup.html`: radios are free, starter, pro, lifetime, and only free has `checked`. Lifetime still has `data-bf-price-once` and `$152`.
6. After `src/docs.html`: the diff is only the two sentences named in IMPLEMENT.md section 11.
7. Run `python src/build.py`. It must exit 0. If `site_stats` reports a missing claim, you reworded a proof label. Put the label back. Do not edit `site_stats.py`.
8. Run `python -m unittest tests/test_plan_pages.py`. It must pass.
9. Run `python src/audit.py`. It must exit 0.
10. Run `python serve.py --no-browser --port 8899` and open `http://127.0.0.1:8899/`. At 1440px and at 390px: no horizontal scroll (`document.documentElement.scrollWidth <= document.documentElement.clientWidth`). Drag the hero slider. Under 640px the hero image `currentSrc` ends in `-780.avif` or `-780.webp`. Focus the range and press Arrow Right. Open `/signup?plan=free` and confirm the Free radio is selected. A `POST /api/pv` 501 and a `GET /api/auth/session` 404 in the console are the local server, not bugs. Do not remove `analytics.js` or `session.js`.

When that is done, stop. Show `git diff --stat` and the unittest result. Do not commit unless asked. Do not push. Do not deploy. Do not merge.

Owner questions you must not resolve by changing copy: whether Free really includes all five tools (use the existing `src/_plan_free.html` text anyway), whether the headline stays, and how staging will be hosted (`STAGING.md`). Leave those for the owner.
