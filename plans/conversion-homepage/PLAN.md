# Plan: conversion-optimized homepage

**Status:** mockups and a proposed page, not a site change. This branch is for review. Do not merge, do not deploy.

**Build pack for the later implementation:** `IMPLEMENT.md` (exact copy, hrefs, tokens, slider), `assets-ready/` (WebP and AVIF to copy into `assets/img/compare/`), `reference-impl/` (a working homepage preview), `STAGING.md`, `PROMPT-FOR-DEEPSEEK.md`. None of that is the live site.

**Goal:** raise visitor-to-trial conversion on [thinkui.xyz](https://thinkui.xyz), especially from viral X traffic that currently bounces on `/` and never reaches pricing or signup.

---

## Why this, and why now

Most traffic is from X, and most of it never looks at a plan.

- Last 7 days: about **19,600 visitors from X**, about 870 from Threads, about 260 from Google, almost nothing else.
- On the day this plan was written, visitor-to-trial conversion was about **0.5%** (19 trials). That is better than Thursday’s ~0.1% on a 10,000-plus X spike, but still low for a page that has not been tuned.
- Roughly **9 in 10 visitors never reach `/pricing`**. On that same day, about 3,500 people landed on `/`, followed by about 340 pricing views and 110 signup-page views.
- The current hero still leads with a **3-day trial that requires a card**. Free (12 calls, no card) exists but is not the primary offer, and the pricing section on the homepage does not show a Free column first.
- After signup, a large share of trials fail at the card or cancel. MRR is still small. Homepage conversion is the first leak; result quality is the second. This plan addresses the first.

A 0.5% conversion from curious X traffic is normal for an untuned page. The page can still work much harder: show the product in two seconds, offer a no-card first step, and put Free on the pricing grid.

---

## What we are proposing

A redesigned homepage, on the existing ThinkUI brand (Instrument Sans, `#141414` and cream `#f0dcc8`, magenta fog hero, glass pill nav). Nothing about this plan changes typography, colour or voice to look like a different product.

The main conversion moves:

1. **Hero CTA becomes “Try free, no card”**, with “See pricing” as the secondary. Microcopy under the buttons: 12 free calls, no card required, connect in one config block.
2. **A before/after slider in the hero**, captioned *“Same prompt. Same agent. With ThinkUI.”* Same invented apps and the same prompt on both sides; the only change is whether the agent had real UI references. Desktop and mobile each have their own pair, so the slider is readable on a phone.
3. **Social proof uses only real corpus numbers** from `corpus_stats` (no fake testimonials or logos): 1,565 screenshots, 277 products, 3,802 components, 1,698 animated icons, 1,114 written references, plus a row of real captured-product thumbnails already on the live site.
4. **How it works stays three steps**, restated as: paste the MCP config, ask in plain language, build from something real.
5. **A row of three extra before/after thumbnails** (landing, settings, pricing) under the same rule: same prompt, same agent.
6. **Pricing puts Free first** (12 free calls, no card), then Starter, Pro and Lifetime. Paid prices in the mockup follow what the live site already shows: the 20% discount applied ($7.99 / $15.99 / $152), with the list price struck through. There is no Black Friday treatment on the page, per the earlier decision to keep that code-only for now.
7. FAQ and a final “Try free, no card” band, then the existing footer.

### Desktop mockup

![Desktop homepage](images/homepage-desktop-preview.jpg)

Hero close-up:

![Desktop hero](images/homepage-desktop-hero.jpg)

### Mobile mockup

![Mobile homepage](images/homepage-mobile-preview.jpg)

---

## Section by section

| Section | Live today | Proposed |
|---|---|---|
| Nav CTA | “Start free trial” | “Try free” |
| Hero headline | “UI references for your coding agent.” | “Your agent’s UI stops looking vibecoded.” (open to edits) |
| Hero primary CTA | “Start 3-day free trial” | **“Try free, no card”** |
| Hero secondary CTA | “See pricing” | Unchanged |
| Under the buttons | “3 days free · card required at checkout” | “12 free calls · no card required · connect in one config block” |
| Below the fold | A wall of captured screens | **Before/after slider first**, then corpus stats and the screen wall |
| How it works | Three steps + a config block | Same idea, tighter cards, the config, a sample ask, and a sample result |
| Proof of quality | The screen wall only | The slider, the extra pairs, and real corpus counts |
| Pricing on `/` | Paid plans only (20% off called out). Free is easy to miss. | **Free first**, then Starter, Pro, Lifetime |
| Final CTA | “Connect ThinkUI…” leading to the card trial | “Try free, no card” again |

Headline, lede and microcopy in the mockup are a proposal, not locked copy.

---

## The before/after pairs

Four pairs, each built twice: a typical generic vibecoded result, and the same app after grounding the layout, type, spacing and colour in real ThinkUI references. Content is identical on both sides so the comparison is fair. The pairs are tuned to read at thumbnail size in under two seconds: the BEFOREs lean into the usual vibecoded tells (purple-to-pink gradients, emoji icons, one rounded card style everywhere, flat hierarchy), and the AFTERs use a distinct theme per pair (dark graphite dashboard, warm cream landing with an editorial serif headline and a dark product panel, dark-sidebar settings with two-column sections, black pricing with one lime accent).

Desktop (1600×1000 @2x) and mobile (390×844 @2x):

**Dashboard — “Build a SaaS analytics dashboard for a subscription business.”** (Marlow)

![Dashboard desktop](images/preview-dashboard.jpg)

![Dashboard mobile](images/preview-dashboard-m.jpg)

**Landing — “Build a landing page hero for an invoicing app for freelancers.”** (Tidewell)

![Landing desktop](images/preview-landing.jpg)

![Landing mobile](images/preview-landing-m.jpg)

**Settings — “Build an account settings page for an invoicing app.”**

![Settings desktop](images/preview-settings.jpg)

![Settings mobile](images/preview-settings-m.jpg)

**Pricing — “Build a pricing page with three plans for an invoicing app.”**

![Pricing desktop](images/preview-pricing.jpg)

![Pricing mobile](images/preview-pricing-m.jpg)

The AFTER designs are evidence-based, not copies of any one product. ThinkUI’s `find_ui_references` / `find_ui_materials` results that informed them:

- **Dashboard (dark):** Actual Budget “Reports” dark and gentelella dark dashboard (tinted KPI tiles with sparklines and delta chips, 7D/28D/90D segmented control, `⌘K` search, activity-style table with avatars); shadcn sidebar (dark rail with keyboard hints). Chart: gridlines, dashed previous-period line, endpoint tooltip, mono axis labels. Type and icons from ThinkUI materials: Instrument Sans and JetBrains Mono (OFL), Tabler Icons (MIT).
- **Landing (cream + serif):** ThinkUI materials returned Instrument Serif (OFL, “display serif where the type is the design”) for the headline; layout from SaaS-Boilerplate landing and MUI “Landing Page” (study-only, layout idea only): oversized headline and a dark product panel directly beside it, three numbered features across the foot.
- **Settings (dark rail, light canvas):** Supabase “Phone Provider Settings” (label left, control right, toggle rows), SaaS-Boilerplate user profile, Ghost integrations settings (grouped list); two-column section layout (title and help left, grouped controls right), sticky save bar with `⌘S`.
- **Pricing (black):** Vercel pricing (study-only: tight three-column grid, mono per-month suffix) and daisyUI card/badge guidance for the highlighted “Most popular” tier; a single lime accent.
- **Mobile AFTERs:** native structure rather than shrunk desktop: iOS status bar, large title, inset grouped lists with 51×31 switches, blurred bottom tab bar with home indicator, controls at 44 px or more. The corpus has no native-iOS tab-bar hits for these queries, so these follow common platform conventions rather than a specific reference.

Most of those reference matches were returned as partial / not vision-verified, so they were used as evidence, not as templates to reproduce.

---

## Implementation steps (when approved)

This pull request does **not** implement the live page. When we are ready to build:

1. Agree copy, the Free-plan claims, and how paid prices are shown (see open questions).
2. Build the page on **staging** from the mockup HTML in `source/homepage/home.html`, wired to the real nav, auth, checkout and analytics. Do not ship from this folder as-is: image paths, the slider (static in the mockup) and the signup URLs all need to be hooked up.
3. Implement the comparison slider as a real control (draggable, keyboard-accessible). Use the desktop pairs on desktop and the mobile pairs on small screens, as the mockup already does.
4. Put Free first in the homepage pricing grid and on `/pricing` so the two pages do not contradict each other.
5. Point the primary CTA at the no-card Free signup, not at the card trial. Keep “Start 3-day trial” on the paid plan cards, where a card is still required.
6. Review on staging (desktop and phone), including overflow, type, and the slider on a real device.
7. Ship only after sign-off. Keep a rollback (the current `index.html` and assets) ready.

### Staging-first rollout and rollback

- **Do not deploy from this branch.** Production stays on `main` until a separate implementation PR is reviewed and approved.
- Take a dated backup of the live site (the same pattern as previous ThinkUI rollouts) before any production copy.
- Ship to staging first, click through signup from the new CTAs, and confirm the Free path does not demand a card.
- Rollback is a restore of the previous `index.html` (and pricing page if that was changed) plus assets. Keep the current hero, CTA and pricing markup so that restore is mechanical.
- Watch visitor-to-pricing and visitor-to-trial rates for a few days after launch, split by referrer (X vs Threads vs direct). The current baseline is the 0.5% / ~90% never-reach-pricing figures above.

---

## Open questions

Please decide these before anyone builds on staging:

1. **20% off on the pricing cards.** The mockup shows the discounted prices as the main figure ($7.99, $15.99, $152) with the list price struck through, which matches the live site today. Is that still what we want, or should the cards lead with $9.99 / $19.99 / $190 and treat 20% as a checkout detail?
2. **“Same five tools” on Free.** The mockup lists “Same five tools” and “12 free calls” on the Free column. Is that accurate, or is Free limited in which tools or categories it can call? This must be correct before it goes on the page.
3. **Headline.** “Your agent’s UI stops looking vibecoded.” is direct; the live headline is more explanatory. Worth a quick call on tone.
4. **Where Free signup lands.** Account creation only, or does the first visit also show the MCP config block so the 12 calls can start immediately?
5. **Pricing page parity.** Should `/pricing` get the Free-first column in the same change, so the homepage and the pricing page do not tell two stories?

---

## What’s in this folder

| Path | What it is |
|---|---|
| `PLAN.md` | This document |
| `images/homepage-desktop-preview.jpg` (and `.webp`) | Full desktop mockup, 1440px wide |
| `images/homepage-desktop-hero.jpg` | Crop of the desktop hero |
| `images/homepage-mobile-preview.jpg` (and `.webp`) | Full mobile mockup, 390px wide |
| `images/*-before.webp` / `*-after.webp` | Desktop pairs |
| `images/*-before-m.webp` / `*-after-m.webp` | Mobile pairs (390×844 @2x) |
| `images/preview-*.jpg` (and `.webp`) | Side-by-side “Without / With ThinkUI” reviews, desktop and `-m` mobile |
| `source/homepage/home.html` | Full-page mockup source |
| `source/desktop/`, `source/mobile/` | Individual pair HTML |
| `source/generators/` | Scripts used to build the pairs and the page, for a later implementation |

The mockup HTML references local image paths (`../out/`, `../ref/`). It is a design source, not something to drop onto the server.

---

## What this PR is not

- Not a production change and not for merge.
- No server, DNS or checkout changes.
- No Black Friday site treatment (that stay is already decided: code only, not on the page).
- Not deployed. `deploy/deploy-site.sh` ships an allowlist (root HTML, text, sitemap, manifest, favicons, `assets/`, `.well-known/`) and does not copy `plans/`. `src/build.py` does not write this folder. There is no GitHub Actions publish. The README’s “upload everything except …” sentence and the local `serve.py` preview would still expose the folder if someone published or browsed the repo root; closing that would mean editing those files, which this PR does not do.
