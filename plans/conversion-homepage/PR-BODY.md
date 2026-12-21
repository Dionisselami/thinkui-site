## Plan only — not for merge, not a deploy

This branch adds `plans/conversion-homepage/`: a written plan, desktop and mobile homepage mockups, and before/after pairs. It does not change the live site, `index.html`, or any production path. Please review and leave this unmerged until we agree to implement on staging.

### Not served, not built

`plans/` is not part of the site. `src/build.py` only writes the pages in its `PAGES` list. `deploy/deploy-site.sh` does not copy the repository: from the repo root it tars an allowlist (`*.html`, `*.txt`, `sitemap.xml`, `site.webmanifest`, the root favicon files, `assets/`, `.well-known/`) onto `/var/www/thinkui`. There is no GitHub Actions workflow. Nginx serves that directory, so this folder never reaches the web root. No deploy config change is required for the script that actually ships the site.

The README’s manual-upload line (“upload everything except `src/`, `__pycache__/`, `serve.py` and `*.bat`”) would include `plans/` if someone published the repo root as-is. The local preview (`serve.py`) also returns any file that exists under the repo root, so a direct `/plans/...` URL works on `127.0.0.1` only. Excluding the folder from those two paths would mean editing `README.md` and `serve.py`. Those files are unchanged in this PR. Do not point a static host at the repository root.

### Why

Last-7-day traffic is mostly X (~19,600 visitors). Visitor-to-trial conversion on the day this was written was about 0.5%, and roughly 90% of visitors never reach `/pricing`. The live hero still leads with a 3-day trial that requires a card, while Free (12 calls, no card) is easy to miss.

### What’s proposed

- Hero CTA: **Try free, no card**, with **See pricing** secondary
- A before/after slider in the hero: “Same prompt. Same agent. With ThinkUI.”
- Real corpus numbers only for social proof (no fake testimonials or logos)
- Three-step how it works
- Extra before/after thumbnails (landing, settings, pricing)
- Pricing with **Free first**, then Starter, Pro, Lifetime
- Staging-first rollout and a mechanical rollback; open questions in PLAN.md (20% off price display, and the “same five tools” Free claim)

### Hero (desktop mockup)

![Desktop hero](https://raw.githubusercontent.com/Dionisselami/thinkui-site/plan/conversion-homepage/plans/conversion-homepage/images/homepage-desktop-hero.jpg)

Full mockups, mobile pairs, and the section-by-section plan are in [`plans/conversion-homepage/PLAN.md`](https://github.com/Dionisselami/thinkui-site/blob/plan/conversion-homepage/plans/conversion-homepage/PLAN.md).

### Build pack for the later implementation

Nothing here is the live site. A later pass implements it from these files, on a new branch, after staging exists.

- [`IMPLEMENT.md`](https://github.com/Dionisselami/thinkui-site/blob/plan/conversion-homepage/plans/conversion-homepage/IMPLEMENT.md) — file-by-file edits, exact copy, exact hrefs, CSS tokens, prices as they are today, the slider HTML/CSS/JS, and the acceptance checklist
- [`assets-ready/`](https://github.com/Dionisselami/thinkui-site/tree/plan/conversion-homepage/plans/conversion-homepage/assets-ready) — 48 WebP and AVIF files at 1600×1000, 800×500, and 780×1688, named for `assets/img/compare/`
- [`reference-impl/`](https://github.com/Dionisselami/thinkui-site/tree/plan/conversion-homepage/plans/conversion-homepage/reference-impl) — a full homepage that opens locally against the real CSS. Do not copy `index.html` over `src/index.html`
- [`STAGING.md`](https://github.com/Dionisselami/thinkui-site/blob/plan/conversion-homepage/plans/conversion-homepage/STAGING.md) — there is no staging host. The owner has to create one. Rollback is a dated tar of `/var/www/thinkui` before any production copy
- [`PROMPT-FOR-DEEPSEEK.md`](https://github.com/Dionisselami/thinkui-site/blob/plan/conversion-homepage/plans/conversion-homepage/PROMPT-FOR-DEEPSEEK.md) — one paste prompt, with stop-and-verify points

Reference preview, checked in Chrome at 1440 and at 390. Overflow was 0 at both widths. The hero stage was 1240×775 (16:10) on desktop and the 780×1688 phone pair under 640px. Arrow keys moved the clip. Prices on the preview read $0, $7.99 (was $9.99), $15.99 (was $19.99), $152 (was $190).

![Desktop 1440](https://raw.githubusercontent.com/Dionisselami/thinkui-site/plan/conversion-homepage/plans/conversion-homepage/reference-impl/screenshots/desktop-1440.jpg)

![Hero slider](https://raw.githubusercontent.com/Dionisselami/thinkui-site/plan/conversion-homepage/plans/conversion-homepage/reference-impl/screenshots/desktop-slider.jpg)

![Pricing and pairs](https://raw.githubusercontent.com/Dionisselami/thinkui-site/plan/conversion-homepage/plans/conversion-homepage/reference-impl/screenshots/desktop-pricing.jpg)

![Mobile 390](https://raw.githubusercontent.com/Dionisselami/thinkui-site/plan/conversion-homepage/plans/conversion-homepage/reference-impl/screenshots/mobile-390.jpg)

![Mobile slider](https://raw.githubusercontent.com/Dionisselami/thinkui-site/plan/conversion-homepage/plans/conversion-homepage/reference-impl/screenshots/mobile-slider.jpg)

### Still open, for the owner

- **Same five tools on Free.** The spec ships the wording already in `src/_plan_free.html` (“All five tools, same library”, “12 tool calls in total”) and a Free column of Yes on every tool. The account service is not in this repo. Confirm that is still what a free key is allowed to call before production.
- **Staging does not exist.** `deploy/deploy-site.sh` only targets `/var/www/thinkui` and reloads the production vhost. This PR does not change that script. Production stays untouched until a separate host is set up.
- **Signup has no Free radio today.** `signin.js` already accepts `plan=free`. The spec restores the radio and leaves it checked by default, which is what `tests/test_plan_pages.py` requires.
- **Headline** is the proposed line (`Your agent’s UI stops looking vibecoded.`). The spec locks it so the later model does not rewrite it. It can still change before implementation.
- **`sale.js` is past its end date** (`2026-11-27T22:59:59Z`). Lifetime stays `$152` in the HTML, with `data-bf-price` left in place. The spec does not write `$95` and does not delete the script.
