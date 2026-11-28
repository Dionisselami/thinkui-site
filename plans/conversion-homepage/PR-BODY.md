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
