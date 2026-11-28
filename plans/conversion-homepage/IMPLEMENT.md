# IMPLEMENT — conversion homepage

This is the build spec. Follow it in order. Do not invent copy, prices, hrefs, or image names.

The live site is static HTML. Templates live in `src/`. `python src/build.py` writes the root HTML that the server actually ships. Edit the templates, then build. Do not hand-edit the root `index.html` and leave `src/index.html` stale: the next build overwrites the root.

A finished visual target is `reference-impl/index.html`. It is a preview of the built homepage, not a file to copy over `src/index.html`. It inlines the nav, the screen wall, and hashed asset URLs, and its images point at `assets-ready/` so the preview does not touch the live `assets/` folder. Port the marked sections. Do not replace `src/index.html` with that file.

Preview the reference (do not treat this as production):

```bash
python serve.py --no-browser --port 8899
```

Open `http://127.0.0.1:8899/plans/conversion-homepage/reference-impl/index.html`. The directory URL 404s. `serve.py` only serves a file.

Screenshots of that preview, already checked at 1440 and 390: `reference-impl/screenshots/`.

---

## 0. Stop conditions

Stop and do not guess if any of these happen:

- A search string in this document is not found exactly once.
- A price is not one of: Free `$0`, Starter `$7.99` (was `$9.99`), Pro `$15.99` (was `$19.99`), Lifetime `$152` (was `$190`).
- You feel like adding a testimonial, a logo farm, a new font, a framework, or a Polar URL.
- `python src/build.py` exits non-zero.
- `python -m unittest tests/test_plan_pages.py` fails after the build, and the failure is not a typo you can fix by matching this document.

`tests/test_plan_pages.py` is the contract for plan names, hrefs, and the Free card. Do not edit the test to make it pass.

---

## 1. Files you may change

| File | What changes |
|---|---|
| `src/_nav.html` | Primary button label and href |
| `src/index.html` | Hero copy, slider, pair row, Free card, closing CTA, one JSON-LD offer, two new asset tags |
| `src/pricing.html` | Free card, comparison column, lede, one FAQ answer, closing CTA, meta description, JSON-LD offer |
| `src/signup.html` | Free radio first and checked, the two paragraphs beside it, meta description |
| `src/docs.html` | Two sentences that still describe the card trial as the only way in |
| `assets/css/compare.css` | New file, copied |
| `assets/js/compare.js` | New file, copied |
| `assets/img/compare/*` | New files, copied |

## 2. Files you must not change

- `src/build.py`, `src/site_stats.py`, `src/audit.py`
- `deploy/deploy-site.sh`, `deploy/nginx-thinkui.conf`, `deploy/nginx-sec.conf`
- `assets/css/site.css`, `assets/css/hero-fog.css`, `assets/css/liquid-glass.css`, `assets/css/signin.css`
- `assets/js/app.js`, `assets/js/buy-inline.js`, `assets/js/sale.js`, `assets/js/signin.js`, `assets/js/analytics.js`, `assets/js/session.js`, `assets/js/hero-fog.js`, `assets/js/liquid-glass.js`
- `src/_plan_free.html` (use it; do not rewrite it)
- `src/_footer.html`, `src/_nav.html` links other than the one button in step 4
- Root `index.html`, `pricing.html`, `signup.html`, `docs.html` by hand. The build writes them.
- Auth service, account app, Polar, `/api/auth/*`, `/api/billing/checkout`
- `tests/test_plan_pages.py`
- Every page that is not in the table above (`docs.html` is the only extra page, and only the two sentences in step 12)

`signin.js` already accepts `?plan=free` and will check the Free radio. `buy-inline.js` only opens Polar checkout for `starter`, `pro`, and `lifetime`. Leave both files alone. A Free click must stay a normal link to `/signup?plan=free`.

---

## 3. Design tokens

Take these from `assets/css/site.css` `:root`. Do not introduce a new colour, font, or radius.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#141414` | Page |
| `--bg-deep` | `#0f0f0f` | Deepest surface |
| `--bg-soft` | `#171717` | Soft band |
| `--panel` | `#1b1b1b` | Cards |
| `--panel-2` | `#202020` | Raised panel |
| `--code-bg` | `#0b0b0b` | Code and the slider well |
| `--text` | `#f7f7f7` | Body on dark |
| `--text-soft` | `#b8b5b0` | Lede |
| `--text-mute` | `#918d87` | Labels |
| `--cream` | `#f0dcc8` | The only accent. Primary button, price, focus |
| `--cream-2` | `#f7e8d8` | Light cream |
| `--cream-3` | `#e3cbb1` | Microcopy |
| `--cream-ink` | `#2b2725` | Text on cream |
| `--line` | `rgba(255, 255, 255, 0.09)` | Hairline |
| `--sans` / `--display` | `"Instrument Sans", system-ui, sans-serif` | All type. Already loaded |
| `--mono` | `ui-monospace, "SF Mono", "Cascadia Mono", Consolas, monospace` | Eyebrows, prices' small labels |
| `--fs-display` | `clamp(44px, 7.2vw, 92px)` | Hero h1 |
| `--fs-section` | `clamp(32px, 4.4vw, 60px)` | Section h2 |
| `--s1`…`--s7` | `4, 8, 12, 16, 24, 32, 48px` | Spacing. Do not invent 13px gaps |
| `--wrap` | `1320px` | Content width |
| `--gut` | `clamp(20px, 4vw, 40px)` | Page padding |
| `--sect` | `clamp(76px, 9vw, 124px)` | Section padding |
| `--header-h` | `68px` | Header |
| `--r-sm` `--r-md` `--r-lg` `--r-xl` `--r-pill` | `8, 14, 20, 26, 999px` | Radii. Controls are pills. Cards are `--r-xl` (26px). Slider frame is `--r-lg` (20px) |
| `--ease` | `cubic-bezier(.22, .61, .36, 1)` | Existing motion |

Buttons already exist: `btn btn--primary btn--lg`, `btn btn--ghost btn--lg`, `btn btn--light btn--lg`, `btn btn--block`. Use those. Do not write new button CSS.

The pricing grid is already `repeat(4, minmax(0, 1fr))`, two columns under 1100px, one column under 660px. Adding the Free card does not need a grid change.

---

## 4. Prices, exactly

Keep the current 20%-off display. The big number is the discounted price. The list price is struck through as `was $…`. Do not compute a new discount.

| Plan | Big price | Struck price | Period text | Button label | href in the template |
|---|---|---|---|---|---|
| Free | `$0` | none | `no card` | `Try free, no card` | `/signup?plan=free` |
| Starter | `$7.99` | `was $9.99` | `per month` | `Start 3-day free trial` | `signup.html?plan=starter` |
| Pro | `$15.99` | `was $19.99` | `per month` | `Start 3-day free trial` | `signup.html?plan=pro` |
| Lifetime | `$152` | `was $190` | `once` | `Get Lifetime` | `signup.html?plan=lifetime` |

`src/build.py` rewrites `signup.html?plan=starter` to `/signup?plan=starter` in the built file. Either form is fine in a template. The built file must contain `/signup?plan=free`, `/signup?plan=starter`, `/signup?plan=pro`, `/signup?plan=lifetime`. The test checks the built file.

Markup that must stay on the paid cards (homepage and pricing):

```html
<p class="plan__price"><b>$7.99</b><span>per month</span><s>was $9.99</s></p>
<p class="plan__price"><b>$15.99</b><span>per month</span><s>was $19.99</s></p>
<p class="plan__price"><b data-bf-price>$152</b><span>once</span><s>was $190</s></p>
```

Keep `data-bf-price` and `data-bf-price-once`. `assets/js/sale.js` rewrites those nodes to `$95` only while `Date.now()` is before `2026-11-27T22:59:59Z`. That instant has passed, so the visible price stays `$152`. Do not delete the attribute, do not write `$95` into the HTML, and do not edit `sale.js`.

The sale note stays, word for word, and it applies to paid plans only:

```html
<p class="sale-note"><span class="sale-pill">20% off</span> Paid plans only. Prices shown include the discount.</p>
```

On the pricing page the pill text is `20% off paid plans`. Leave that wording.

There is no Polar URL in the templates. Do not add one.

---

## 5. Copy the assets. Do not rename them

From the repo root:

```bash
mkdir -p assets/img/compare
cp -a plans/conversion-homepage/assets-ready/assets/img/compare/. assets/img/compare/
cp plans/conversion-homepage/reference-impl/compare.css assets/css/compare.css
cp plans/conversion-homepage/reference-impl/compare.js assets/js/compare.js
```

48 image files. Each pair has WebP and AVIF at three widths. Do not recompress them. Do not use the review JPEGs (`images/homepage-*.jpg`, `images/preview-*.jpg`) on the page. Those are mockups of the whole page, not the slider sources.

| Width token | Pixels | Where the browser uses it |
|---|---|---|
| `1600` | 1600×1000 | Default `<img>` and the 1600w candidate. Hero and desktop pairs |
| `800` | 800×500 | `800w` candidate for viewports that do not need 1600 |
| `780` | 780×1688 | The only source inside `media="(max-width: 639px)"` |

`<img width="1600" height="1000">` on every slider image, including the mobile one. The stage's `aspect-ratio` switches to `780 / 1688` under 640px, so the box is the phone shape even though the attribute is the desktop size. Do not change those numbers.

### Which file goes where

| Slider | Left image (`before`, "Without") | Right image (`after`, "With ThinkUI") | Prompt, exact |
|---|---|---|---|
| Hero, eager | `dashboard-before-{1600,800,780}` | `dashboard-after-{1600,800,780}` | Build a SaaS analytics dashboard for a subscription business. |
| Pair row, lazy | `landing-before-…` | `landing-after-…` | Build a landing page hero for an invoicing app for freelancers. |
| Pair row, lazy | `settings-before-…` | `settings-after-…` | Build an account settings page for an invoicing app. |
| Pair row, lazy | `pricing-before-…` | `pricing-after-…` | Build a pricing page with three plans for an invoicing app. |

File name shape: `assets/img/compare/{dashboard|landing|settings|pricing}-{before|after}-{1600|800|780}.{webp|avif}`.

Hero `sizes`: `(min-width: 1320px) 1240px, 92vw`. Pair-row `sizes`: `(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw`.

Hero images: `loading="eager"` and `fetchpriority="high"`. The three pair sliders: `loading="lazy"` and no `fetchpriority`.

In `reference-impl/index.html` the image URLs start with `/plans/conversion-homepage/assets-ready/`. Strip that prefix, including the slash, so the template path is `assets/img/compare/...`. Do not leave `/plans/` in `src/index.html`.

---

## 6. The slider component

`assets/css/compare.css` and `assets/js/compare.js` are the component. Copy those two files. Do not retype them. The full text is below so this document stands alone if you are reading it without the files open. If the file and this page ever disagree, the file wins: copy the file.

`reference-impl/index.html` links `compare.css` and `compare.js` beside itself, because that is a preview. In `src/index.html` the paths are `assets/css/compare.css` and `assets/js/compare.js`. Do not copy the preview's link tags.

The slider CSS uses `--line-2` and `--sh-2`. Both already exist in `assets/css/site.css`. Do not add them.

What it does, so you do not "improve" it:

- The right image is the full frame (With ThinkUI). The left image is clipped to `--pos` (Without).
- A native `<input type="range">` covers the frame. Mouse, touch, and keyboard arrows are the input's own behaviour. The script only copies `value` onto `--pos`.
- With JS off, `--pos` stays `50%` and both sides stay visible.
- Under `639px` the stage aspect becomes `780 / 1688` and the `<picture>` swaps to the `-780` files.
- There is no CSS transition on the clip, so `prefers-reduced-motion` has nothing to disable. Do not add an autoplay animation.
- The script sets `--ba-w` to the stage width in pixels so the clipped image is not squashed by `img { max-width: 100% }` in `site.css`.

Link the stylesheet only from `src/index.html`, after `liquid-glass.css`:

```html
<link rel="stylesheet" href="assets/css/compare.css">
```

Add the script only on `src/index.html`, directly before `assets/js/app.js`:

```html
<script src="assets/js/compare.js" defer></script>
```

`build.py` appends `?v=` to `assets/css/*.css` and `assets/js/*.js`. Leave the tags without a query string in the template.


### compare.css, complete

```css
/* Before/after comparison. Load after assets/css/site.css.
   Homepage only. Does not restyle prices, nav, or other pages. */

.hero--fog { min-height: 0; align-items: start; }
.hero--fog .ba-slot { position: relative; z-index: 3; margin-top: 28px; }
.hero--fog h1.display { max-width: 12em; }

.ba {
  --pos: 50%;
  margin: 0;
  text-align: left;
}
.ba__prompt {
  display: flex; flex-wrap: wrap; align-items: baseline; gap: 8px 12px;
  margin: 0 0 12px;
  font-size: 14.5px; line-height: 1.45; color: var(--text-soft);
}
.ba__prompt span {
  font: 600 11px/1 var(--mono); letter-spacing: .12em; text-transform: uppercase;
  color: var(--cream-3);
}
.ba__stage {
  position: relative;
  aspect-ratio: 1600 / 1000;
  border-radius: var(--r-lg);
  overflow: hidden;
  border: 1px solid var(--line-2);
  background: #0b0b0b;
  user-select: none;
  touch-action: pan-y;
}
@media (max-width: 639px) {
  .ba__stage { aspect-ratio: 780 / 1688; }
}
.ba__pic { position: absolute; inset: 0; margin: 0; }
.ba__clip {
  position: absolute; top: 0; bottom: 0; left: 0;
  width: var(--pos);
  overflow: hidden;
  z-index: 1;
}
.ba__stage img {
  position: absolute; top: 0; left: 0;
  width: var(--ba-w, 100%);
  height: 100%;
  max-width: none;
  object-fit: cover;
  object-position: top center;
}
.ba__label {
  position: absolute; top: 12px; z-index: 3;
  padding: 7px 10px; border-radius: var(--r-pill);
  background: rgba(11, 11, 11, .72); color: var(--text);
  font: 600 11px/1 var(--mono); letter-spacing: .08em; text-transform: uppercase;
  pointer-events: none;
}
.ba__label--before { left: 12px; }
.ba__label--after { right: 12px; }
.ba__bar {
  position: absolute; top: 0; bottom: 0; left: var(--pos); z-index: 3;
  width: 2px; background: var(--cream);
  transform: translateX(-50%);
  pointer-events: none;
}
.ba__bar::after {
  content: "";
  position: absolute; top: 50%; left: 50%;
  width: 44px; height: 44px; border-radius: var(--r-pill);
  transform: translate(-50%, -50%);
  background: var(--cream);
  box-shadow: var(--sh-2);
}
.ba__bar::before {
  content: "↔";
  position: absolute; top: 50%; left: 50%; z-index: 1;
  transform: translate(-50%, -50%);
  color: var(--cream-ink);
  font: 600 18px/1 var(--sans);
  background: none;
  width: auto; height: auto;
}
.ba__range {
  position: absolute; inset: 0; z-index: 4;
  width: 100%; height: 100%; margin: 0;
  opacity: 0.001;
  cursor: ew-resize;
  touch-action: none;
  appearance: none;
  -webkit-appearance: none;
  background: transparent;
}
.ba__range::-webkit-slider-thumb {
  -webkit-appearance: none; appearance: none;
  width: 44px; height: 44px;
}
.ba__range::-moz-range-thumb { width: 44px; height: 44px; border: 0; }
.ba:focus-within .ba__bar::after { box-shadow: 0 0 0 3px var(--bg), 0 0 0 5px var(--cream); }
.ba__cap {
  margin: 12px 0 0;
  font-size: 14.5px; line-height: 1.5; color: var(--text-soft);
}
.ba__cap b { color: var(--text); font-weight: 550; }
.ba-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: var(--s4);
  margin-top: var(--s5);
}
.ba-grid .ba__prompt { font-size: 13.5px; }
@media (max-width: 900px) {
  .ba-grid { grid-template-columns: 1fr; }
}
@media (max-width: 639px) {
  .ba__label { top: 8px; padding: 6px 8px; font-size: 10px; }
  .ba__label--before { left: 8px; }
  .ba__label--after { right: 8px; }
}
@media (prefers-reduced-motion: reduce) {
  .ba__clip, .ba__bar { transition: none; }
}
```

### compare.js, complete

```js
/* Before/after slider. No dependencies.
   Mouse, touch and keyboard come from the native range input.
   This script only copies that value onto --pos so the clip follows.
   With JS off, the clip stays at 50% and both images remain visible. */
(function () {
  "use strict";

  function setPos(root, range, value) {
    var n = Math.max(0, Math.min(100, Number(value)));
    if (n !== n) n = 50;
    root.style.setProperty("--pos", n + "%");
    range.value = String(n);
    range.setAttribute("aria-valuenow", String(Math.round(n)));
  }

  function measure(root, stage) {
    var w = stage.getBoundingClientRect().width;
    if (w > 0) root.style.setProperty("--ba-w", w + "px");
  }

  function init(root) {
    var range = root.querySelector(".ba__range");
    var stage = root.querySelector(".ba__stage");
    if (!range || !stage) return;
    setPos(root, range, range.value || 50);
    measure(root, stage);
    range.addEventListener("input", function () { setPos(root, range, range.value); });
    range.addEventListener("change", function () { setPos(root, range, range.value); });
    if (typeof ResizeObserver === "function") {
      var observer = new ResizeObserver(function () { measure(root, stage); });
      observer.observe(stage);
    } else {
      window.addEventListener("resize", function () { measure(root, stage); });
    }
  }

  function boot() {
    var nodes = document.querySelectorAll("[data-ba]");
    for (var i = 0; i < nodes.length; i++) init(nodes[i]);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
```

### Hero copy, exact replacement

The hero has no eyebrow today. The h1 is `UI references for your coding agent.` The microcopy is two segments: `3 days free` and `card required at checkout`. Replace the whole `.hero__inner` with this. Keep the arrow SVG. The primary href is already `/signup?plan=free`; only the button text changes. The apostrophes in the h1 and in `doesn't` are U+2019.

```html
      <div class="hero__inner">
        <p class="eyebrow">UI references for your coding agent</p>
        <h1 class="display">Your agent’s UI stops looking vibecoded.</h1>
        <p class="lede">
          ThinkUI gives Claude Code, Cursor and any MCP client real screens from live products
          to build from, with the source attached. Same prompt, a design that doesn’t look generic.</p>
        <div class="hero__actions">
          <a class="btn btn--primary btn--lg" href="/signup?plan=free">
            Try free, no card
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 8h9M8.5 4.5 12 8l-3.5 3.5"/></svg>
          </a>
          <a class="btn btn--ghost btn--lg" href="/pricing">See pricing</a>
        </div>
        <p class="hero__micro"><span class="seg">12 free calls</span><span class="dot" aria-hidden="true">&middot;</span><span class="seg">no card required</span><span class="dot" aria-hidden="true">&middot;</span><span class="seg">one config block</span></p>
      </div>
```

### Hero figure, paste this

Put this inside the hero `.wrap`, after `.hero__inner`. The fog pause button stays after `.wrap`. Paths are already `assets/img/compare/...`. Do not put `/plans/` back.

```html
      <div class="ba-slot">
        <figure class="ba" data-ba>
      <p class="ba__prompt"><span>Prompt</span> “Build a SaaS analytics dashboard for a subscription business.”</p>
      <div class="ba__stage">
        <picture class="ba__pic ba__pic--after">
      <source media="(max-width: 639px)" type="image/avif" srcset="assets/img/compare/dashboard-after-780.avif">
      <source media="(max-width: 639px)" type="image/webp" srcset="assets/img/compare/dashboard-after-780.webp">
      <source type="image/avif" srcset="assets/img/compare/dashboard-after-800.avif 800w, assets/img/compare/dashboard-after-1600.avif 1600w" sizes="(min-width: 1320px) 1240px, 92vw">
      <source type="image/webp" srcset="assets/img/compare/dashboard-after-800.webp 800w, assets/img/compare/dashboard-after-1600.webp 1600w" sizes="(min-width: 1320px) 1240px, 92vw">
      <img src="assets/img/compare/dashboard-after-1600.webp" width="1600" height="1000" alt="With ThinkUI: the same analytics dashboard. Prompt: Build a SaaS analytics dashboard for a subscription business." loading="eager" decoding="async" fetchpriority="high">
    </picture>
        <div class="ba__clip">
          <picture class="ba__pic ba__pic--before">
      <source media="(max-width: 639px)" type="image/avif" srcset="assets/img/compare/dashboard-before-780.avif">
      <source media="(max-width: 639px)" type="image/webp" srcset="assets/img/compare/dashboard-before-780.webp">
      <source type="image/avif" srcset="assets/img/compare/dashboard-before-800.avif 800w, assets/img/compare/dashboard-before-1600.avif 1600w" sizes="(min-width: 1320px) 1240px, 92vw">
      <source type="image/webp" srcset="assets/img/compare/dashboard-before-800.webp 800w, assets/img/compare/dashboard-before-1600.webp 1600w" sizes="(min-width: 1320px) 1240px, 92vw">
      <img src="assets/img/compare/dashboard-before-1600.webp" width="1600" height="1000" alt="Without ThinkUI: analytics dashboard. Prompt: Build a SaaS analytics dashboard for a subscription business." loading="eager" decoding="async" fetchpriority="high">
    </picture>
        </div>
        <span class="ba__label ba__label--before">Without</span>
        <span class="ba__label ba__label--after">With ThinkUI</span>
        <span class="ba__bar" aria-hidden="true"></span>
        <input class="ba__range" type="range" min="0" max="100" value="50" step="1" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-label="Compare analytics dashboard: without ThinkUI on the left, with ThinkUI on the right">
      </div>
      <figcaption class="ba__cap"><b>Same prompt. Same agent. With ThinkUI.</b> Left is what the agent builds from guesswork. Right is built from real references.</figcaption>
    </figure>
      </div>
```

### Pair row, paste this

Insert this immediately before the homepage pricing section (`id="pricing"`). Do not put it in the hero. Captions are `Landing page`, `Settings page`, `Pricing page`.

```html
  <section id="pairs">
    <div class="wrap">
      <div class="head" data-reveal>
        <p class="eyebrow">More of the same</p>
        <h2>Same prompt, different result.</h2>
        <p class="lede">Every pair is the same app and the same words. The only change is whether the agent had real references.</p>
      </div>
      <div class="ba-grid">
        <figure class="ba" data-ba>
      <p class="ba__prompt"><span>Prompt</span> “Build a landing page hero for an invoicing app for freelancers.”</p>
      <div class="ba__stage">
        <picture class="ba__pic ba__pic--after">
      <source media="(max-width: 639px)" type="image/avif" srcset="assets/img/compare/landing-after-780.avif">
      <source media="(max-width: 639px)" type="image/webp" srcset="assets/img/compare/landing-after-780.webp">
      <source type="image/avif" srcset="assets/img/compare/landing-after-800.avif 800w, assets/img/compare/landing-after-1600.avif 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <source type="image/webp" srcset="assets/img/compare/landing-after-800.webp 800w, assets/img/compare/landing-after-1600.webp 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <img src="assets/img/compare/landing-after-1600.webp" width="1600" height="1000" alt="With ThinkUI: the same landing page. Prompt: Build a landing page hero for an invoicing app for freelancers." loading="lazy" decoding="async">
    </picture>
        <div class="ba__clip">
          <picture class="ba__pic ba__pic--before">
      <source media="(max-width: 639px)" type="image/avif" srcset="assets/img/compare/landing-before-780.avif">
      <source media="(max-width: 639px)" type="image/webp" srcset="assets/img/compare/landing-before-780.webp">
      <source type="image/avif" srcset="assets/img/compare/landing-before-800.avif 800w, assets/img/compare/landing-before-1600.avif 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <source type="image/webp" srcset="assets/img/compare/landing-before-800.webp 800w, assets/img/compare/landing-before-1600.webp 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <img src="assets/img/compare/landing-before-1600.webp" width="1600" height="1000" alt="Without ThinkUI: landing page. Prompt: Build a landing page hero for an invoicing app for freelancers." loading="lazy" decoding="async">
    </picture>
        </div>
        <span class="ba__label ba__label--before">Without</span>
        <span class="ba__label ba__label--after">With ThinkUI</span>
        <span class="ba__bar" aria-hidden="true"></span>
        <input class="ba__range" type="range" min="0" max="100" value="50" step="1" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-label="Compare landing page: without ThinkUI on the left, with ThinkUI on the right">
      </div>
      <figcaption class="ba__cap"><b>Landing page</b></figcaption>
    </figure>
<figure class="ba" data-ba>
      <p class="ba__prompt"><span>Prompt</span> “Build an account settings page for an invoicing app.”</p>
      <div class="ba__stage">
        <picture class="ba__pic ba__pic--after">
      <source media="(max-width: 639px)" type="image/avif" srcset="assets/img/compare/settings-after-780.avif">
      <source media="(max-width: 639px)" type="image/webp" srcset="assets/img/compare/settings-after-780.webp">
      <source type="image/avif" srcset="assets/img/compare/settings-after-800.avif 800w, assets/img/compare/settings-after-1600.avif 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <source type="image/webp" srcset="assets/img/compare/settings-after-800.webp 800w, assets/img/compare/settings-after-1600.webp 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <img src="assets/img/compare/settings-after-1600.webp" width="1600" height="1000" alt="With ThinkUI: the same settings page. Prompt: Build an account settings page for an invoicing app." loading="lazy" decoding="async">
    </picture>
        <div class="ba__clip">
          <picture class="ba__pic ba__pic--before">
      <source media="(max-width: 639px)" type="image/avif" srcset="assets/img/compare/settings-before-780.avif">
      <source media="(max-width: 639px)" type="image/webp" srcset="assets/img/compare/settings-before-780.webp">
      <source type="image/avif" srcset="assets/img/compare/settings-before-800.avif 800w, assets/img/compare/settings-before-1600.avif 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <source type="image/webp" srcset="assets/img/compare/settings-before-800.webp 800w, assets/img/compare/settings-before-1600.webp 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <img src="assets/img/compare/settings-before-1600.webp" width="1600" height="1000" alt="Without ThinkUI: settings page. Prompt: Build an account settings page for an invoicing app." loading="lazy" decoding="async">
    </picture>
        </div>
        <span class="ba__label ba__label--before">Without</span>
        <span class="ba__label ba__label--after">With ThinkUI</span>
        <span class="ba__bar" aria-hidden="true"></span>
        <input class="ba__range" type="range" min="0" max="100" value="50" step="1" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-label="Compare settings page: without ThinkUI on the left, with ThinkUI on the right">
      </div>
      <figcaption class="ba__cap"><b>Settings page</b></figcaption>
    </figure>
<figure class="ba" data-ba>
      <p class="ba__prompt"><span>Prompt</span> “Build a pricing page with three plans for an invoicing app.”</p>
      <div class="ba__stage">
        <picture class="ba__pic ba__pic--after">
      <source media="(max-width: 639px)" type="image/avif" srcset="assets/img/compare/pricing-after-780.avif">
      <source media="(max-width: 639px)" type="image/webp" srcset="assets/img/compare/pricing-after-780.webp">
      <source type="image/avif" srcset="assets/img/compare/pricing-after-800.avif 800w, assets/img/compare/pricing-after-1600.avif 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <source type="image/webp" srcset="assets/img/compare/pricing-after-800.webp 800w, assets/img/compare/pricing-after-1600.webp 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <img src="assets/img/compare/pricing-after-1600.webp" width="1600" height="1000" alt="With ThinkUI: the same pricing page. Prompt: Build a pricing page with three plans for an invoicing app." loading="lazy" decoding="async">
    </picture>
        <div class="ba__clip">
          <picture class="ba__pic ba__pic--before">
      <source media="(max-width: 639px)" type="image/avif" srcset="assets/img/compare/pricing-before-780.avif">
      <source media="(max-width: 639px)" type="image/webp" srcset="assets/img/compare/pricing-before-780.webp">
      <source type="image/avif" srcset="assets/img/compare/pricing-before-800.avif 800w, assets/img/compare/pricing-before-1600.avif 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <source type="image/webp" srcset="assets/img/compare/pricing-before-800.webp 800w, assets/img/compare/pricing-before-1600.webp 1600w" sizes="(min-width: 1100px) 400px, (min-width: 640px) 46vw, 92vw">
      <img src="assets/img/compare/pricing-before-1600.webp" width="1600" height="1000" alt="Without ThinkUI: pricing page. Prompt: Build a pricing page with three plans for an invoicing app." loading="lazy" decoding="async">
    </picture>
        </div>
        <span class="ba__label ba__label--before">Without</span>
        <span class="ba__label ba__label--after">With ThinkUI</span>
        <span class="ba__bar" aria-hidden="true"></span>
        <input class="ba__range" type="range" min="0" max="100" value="50" step="1" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-label="Compare pricing page: without ThinkUI on the left, with ThinkUI on the right">
      </div>
      <figcaption class="ba__cap"><b>Pricing page</b></figcaption>
    </figure>
      </div>
    </div>
  </section>
```

## 7. Homepage, section by section, in this order

Do these edits in `src/index.html`. Leave `{{>nav}}`, `{{>footer}}`, `{{WALL}}`, `{{WALL_CHIPS}}`, `{{WALL_COUNT}}`, `{{ICONS}}`, and the fog markup in place.

1. Head. Add the `compare.css` link after `liquid-glass.css`. Do not remove the font preload, the icon block, the canonical, or the JSON-LD script.
2. JSON-LD. The Free offer is currently the card trial. Replace only this offer:

```html
{ "@type": "Offer", "name": "Free", "price": "0", "priceCurrency": "USD",
  "description": "3-day free trial, card required", "url": "{{SITE_URL}}/signup?plan=starter" },
```

with:

```html
{ "@type": "Offer", "name": "Free", "price": "0", "priceCurrency": "USD",
  "description": "12 tool calls in total, no card", "url": "{{SITE_URL}}/signup?plan=free" },
```

Leave the Starter `7.99`, Pro `15.99`, and Lifetime `152` offers alone. Do not add URLs they do not already have.

3. Hero. Replace `.hero__inner` with the block in section 6. Keep `class="hero hero--fog"`, the fog divs, and the pause button.
4. Slider. Paste the `.ba-slot` block from section 6 inside the hero `.wrap`, after `.hero__inner`.
5. Screen wall. Do not edit the wall markup or the `{{WALL}}` token. Change only the price-line link under it, from `signup.html?plan=starter` / "or start the 3-day free trial" to `signup.html?plan=free` / "or try free, no card". Leave `From $7.99/mo` and `20% off`.
6. Proof counts. Leave this block exactly, including the `data-count` attributes and the span labels. `src/site_stats.py` fails the build if a label is missing or reworded:

- `real screenshots`
- `products covered`
- `ready-made components`
- `animated icons`
- `written design references`
- `fonts, icon sets and systems`

Also leave the sentence that contains `are permissively licensed`. The build rewrites the numbers. Do not type a new count.

7. Six tool cards ("Answers with evidence" through "Fits your setup"). Keep them, between the wall and How it works. The mockup omits them. The page does not.
8. How it works (`id="how"`). Keep the three steps, the config block, the Copy button, and the `docs.html` link. Do not replace the config with a fake chat transcript.
9. Pair row. Paste the `<section id="pairs">` block from section 6, immediately before `id="pricing"`.
10. Pricing head. Replace the h2 and the lede. Keep the sale note.

Current:

```html
<h2>Same server, same five tools on every plan.</h2>
<p class="lede">Pick the plan that fits the work. Monthly plans change or cancel from your account at any time,
  and lifetime is a single payment.</p>
```

New:

```html
<h2>Start free. Pay when it earns its keep.</h2>
<p class="lede">The same server and the same five tools on every plan. Monthly plans change or cancel from your account at any time.</p>
```

11. Free card. Immediately before the Starter `<article class="plan">`, on its own line, add:

```html
{{>plan_free}}
```

That partial is `src/_plan_free.html`. It is the Free card: `$0`, `no card`, `12 tool calls in total`, `All five tools, same library`, `Keep your key if you upgrade`, button `Try free, no card` to `/signup?plan=free`. Do not retype the card. Do not change the paid cards' prices, feature lists, or button labels.

12. The small print under the grid. Leave the `$7.99` / `$15.99` / `data-bf-price` `$152` sentence. It already matches the prices.
13. FAQ (`id="faq"`). Do not edit a question or an answer. `build.py` rewrites the FAQ JSON-LD from the visible `<details>`. If you change a word, the schema changes with it.
14. Closing. Change the light button from `/signup?plan=starter` / `Start 3-day free trial` to `/signup?plan=free` / `Try free, no card`. Keep `See pricing` → `/pricing`. Replace the line under the buttons:

`3-day free trial, card required. Then $7.99/mo.`

with exactly:

`12 free calls, no card. Starter from $7.99/mo.`

The test looks for that sentence. Keep the h2 `Stop describing interfaces to your agent. Show it some.`
15. Before `assets/js/app.js`, add the `compare.js` script tag.

---

## 8. Nav

In `src/_nav.html`, one line. This partial is on every page, so every page's header button changes. That is intended.

```html
<a class="btn btn--primary" href="/signup?plan=starter">Start free trial</a>
```

becomes:

```html
<a class="btn btn--primary" href="/signup?plan=free">Try free, no card</a>
```

Do not touch Sign in, the burger, or the other nav links.

---

## 9. Pricing page

Edit `src/pricing.html` only as follows.

1. Meta description, and the matching `og:description` and `twitter:description` (three copies of the same sentence). Replace:

`Start a 3-day free trial of ThinkUI, card required at checkout. Unlimited tool calls: Starter $7.99/mo, Pro $15.99/mo, or Lifetime $152 once.`

with:

`Try ThinkUI with 12 free tool calls, no card. Paid plans with unlimited calls: Starter $7.99/mo, Pro $15.99/mo, or Lifetime $152 once.`

2. JSON-LD `offers`. Insert this as the first offer. Leave the three paid offers and their prices.

```html
{ "@type": "Offer", "name": "Free", "price": "0", "priceCurrency": "USD", "description": "12 tool calls in total, no card", "availability": "https://schema.org/InStock", "url": "{{SITE_URL}}/signup?plan=free" },
```

3. The h1 stays `One server. Four plans.` Replace the lede with:

`12 free tool calls, no card. All four plans use the same five tools and library.`

4. Before the Starter article, add `{{>plan_free}}` the same way as the homepage.
5. Do not change paid prices, struck prices, `data-bf-price`, feature bullets, or the paid button labels.
6. In the paragraph under the grid, after the sentence that ends "nothing is charged.", the next sentence is "Your key stays the same when you upgrade." Insert this sentence between them:

`The free allowance is once per person and does not reset.`

7. Comparison hint: `Scroll sideways to compare all three plans.` becomes `Scroll sideways to compare all four plans.`
8. Replace the comparison table with this. The Free cells are the ones the test checks (`12 in total`, `None`, one Support row, header order Feature, Free, Starter, Pro, Lifetime).

```html
<table class="cmp cmp--record">
  <caption>Features by plan</caption>
  <thead>
    <tr>
      <th scope="col">Feature</th>
      <th scope="col">Free</th>
      <th scope="col">Starter</th>
      <th scope="col">Pro</th>
      <th scope="col">Lifetime</th>
    </tr>
  </thead>
  <tbody>
    <tr><th scope="row">Tool calls</th><td>12 in total</td><td>Unlimited</td><td>Unlimited</td><td>Unlimited</td></tr>
    <tr><th scope="row">All five tools</th><td class="yes">Yes</td><td class="yes">Yes</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
    <tr><th scope="row">Components, icons, materials</th><td class="yes">Yes</td><td class="yes">Yes</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
    <tr><th scope="row">Screenshot attachments</th><td class="yes">Yes</td><td class="yes">Yes</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
    <tr><th scope="row">MIT components in client work</th><td class="yes">Yes</td><td class="yes">Yes</td><td class="yes">Yes</td><td class="yes">Yes</td></tr>
    <tr><th scope="row">Republishing screenshots</th><td>Licence permitting only</td><td>Licence permitting only</td><td>Licence permitting only</td><td>Licence permitting only</td></tr>
    <tr><th scope="row">Billing</th><td>None</td><td>Monthly</td><td>Monthly</td><td>Once, no renewal</td></tr>
    <tr><th scope="row">Support</th><td><span aria-hidden="true">&mdash;</span><span class="sr">No dedicated support listed</span></td><td>Email</td><td>Priority email</td><td>Priority email</td></tr>
  </tbody>
</table>
```

9. First FAQ answer, "Do I have to subscribe?". Replace this exact paragraph (it is one line in `src/pricing.html`):

```html
<p>Not quite. Starter and Pro open with a 3-day free trial: the card is saved at checkout and the first charge lands on day 3, so you can cancel before then and pay nothing. Starter is $7.99 a month and Pro $15.99, both 20% off and both cancel in one click; Lifetime is <span data-bf-price>$152</span> once.</p>
```

with:

```html
<p>Not to try it. A free account gets 12 tool calls in total, on every tool, with no card. After that, Starter is $7.99 a month and Pro is $15.99 &mdash; both 20% off, both cancel in one click. Monthly plans open with a 3-day card-required trial: the card is saved and the first charge lands on day 3 &mdash; cancel before then and nothing is charged. Lifetime is $152 once.</p>
```

Do not put `data-bf-price` on this sentence. The other pricing FAQ answers stay.

10. Closing button: `href="/signup?plan=free"` and the text `Try free, no card`. Keep "Read the quickstart".

---

## 10. Signup page

`assets/js/signin.js` reads `?plan=` and checks the matching radio. The Free radio has to exist or `?plan=free` does nothing and Starter stays selected.

Replace the whole `<fieldset class="planpick">…</fieldset>` with:

```html
<fieldset class="planpick">
  <legend>Choose your plan</legend>
  <label class="planpick__opt"><input type="radio" name="plan" value="free" checked> <span class="planpick__name">Free</span> <span class="planpick__meta"><b>12 tool calls</b>no card</span></label>
  <label class="planpick__opt"><input type="radio" name="plan" value="starter"> <span class="planpick__name">Starter</span> <span class="planpick__meta"><b>3-day free trial</b>then $7.99/mo</span></label>
  <label class="planpick__opt"><input type="radio" name="plan" value="pro"> <span class="planpick__name">Pro</span> <span class="planpick__meta"><b>3-day free trial</b>then $15.99/mo</span></label>
  <label class="planpick__opt"><input type="radio" name="plan" value="lifetime"> <span class="planpick__name">Lifetime</span> <span class="planpick__meta"><b data-bf-price-once>$152 once</b>no renewal</span></label>
</fieldset>
```

Only Free has `checked`. Keep `data-bf-price-once` on Lifetime. Do not remove the Google or GitHub buttons. Their hrefs stay `/api/auth/google` and `/api/auth/github` with no plan query; `signin.js` adds `?plan=` after the radio is chosen.

Replace this exact paragraph under the h1:

```html
<p>Pick a plan and start a 3-day free trial &mdash; the card is saved at checkout and the first charge lands on day 3. Cancel before then and nothing is charged.</p>
```

with:

```html
<p>Start free with no card, or pick a paid plan &mdash; Starter and Pro open with a 3-day free trial, card saved at checkout, first charge on day 3.</p>
```

Replace this exact aside lede:

```html
<p class="lede">Starter and Pro open with a 3-day free trial &mdash; card at checkout, first charge on day 3, cancel before then and pay nothing &mdash; then $7.99 and $15.99 a month, both 20% off. Lifetime is <span data-bf-price>$152</span> once.</p>
```

with:

```html
<p class="lede">Free gets 12 tool calls and needs no card. Starter and Pro open with a 3-day free trial &mdash; card at checkout, first charge on day 3 &mdash; then $7.99 and $15.99 a month, both 20% off. Lifetime is $152 once.</p>
```

The radio keeps `data-bf-price-once`. This paragraph does not get `data-bf-price`.

Replace this exact aside foot:

```html
<p class="split__foot split__body">Card required at checkout. The first charge lands on day 3; cancel any time before then and you are not charged.</p>
```

with:

```html
<p class="split__foot split__body">Free needs no card. Starter and Pro start with a 3-day trial and bill on day 3; cancel any time from your account.</p>
```

Replace the meta description (and the og and twitter copies) with:

`Create a ThinkUI account: start free with 12 tool calls and no card, or pick a plan. Starter is $7.99 a month and Pro is $15.99, both 20% off. Lifetime is $152 once.`

Do not edit `signin.css`. Do not add a password form.

---

## 11. Docs, two sentences only

In `src/docs.html`:

1. In the "Get your key." lede, replace this exact substring, including the `&mdash;` entity:

`Create an account and start the 3-day free trial (card required at checkout, first charge on day 3) &mdash; then copy the key`

with:

`Create an account &mdash; start free with 12 tool calls and no card, or pick a plan &mdash; then copy the key`

Keep the rest of that paragraph, including the link to `/account`.
2. In the answer under `A tool says my free calls are used up.`, replace the opening `Starter and Pro open with a 3-day free trial; the card is saved at checkout and the first charge lands on day 3.` with `A free account gets 12 tool calls in total, and they do not reset.` Leave the rest of that answer, including the twelfth-call sentence and the 5-a-minute cap. That cap is already on the page. Do not delete it and do not invent a different cap.

---

## 12. Build, then test

From the repo root:

```bash
python src/build.py
python -m unittest tests/test_plan_pages.py
python src/audit.py
```

`build.py` must exit 0. If `site_stats` says a claim was not found, you reworded a proof label. Put the label back. Do not edit `site_stats.py`.

Then:

```bash
python serve.py --no-browser --port 8899
```

Open `http://127.0.0.1:8899/` at 1440px wide and at 390px wide.

---

## 13. Do not

- Do not add React, Vue, Tailwind, a bundler, a slider library, or a font from a CDN.
- Do not remove the nav, the footer, the skip link, the canonical, the Open Graph tags, the JSON-LD, the font preload, `analytics.js`, `buy-inline.js`, `session.js`, or `sale.js`. The build injects the last four if the template does not mention `analytics.js`. Keep the template's own `app.js`, `hero-fog.js`, and `liquid-glass.js` tags.
- Do not edit the auth service or any platform app. They are not in this repo.
- Do not add testimonials, star ratings, customer logos, or "trusted by" rows.
- Do not change a price, a struck-through price, or a Polar/checkout path.
- Do not point a Free button at `plan=starter`. That starts the card trial.
- Do not ship `plans/` , `reference-impl/`, or `assets-ready/` as the live page. `deploy/deploy-site.sh` does not copy `plans/`. Do not "fix" that script in this change.
- Do not delete the six tool cards, the screen wall, or the config block.
- Do not change `src/_plan_free.html`.
- Do not run `deploy/deploy-site.sh`. Staging is `STAGING.md`. Production is a later, separate decision.

---

## 14. Acceptance checklist

Check every line. A miss means it is not done.

- [ ] `python src/build.py` exits 0.
- [ ] `python -m unittest tests/test_plan_pages.py` passes. That covers: hero, nav, and closing actions are `Try free, no card` → `/signup?plan=free` and `See pricing` → `/pricing`; the sentence `12 free calls, no card. Starter from $7.99/mo.`; both plan grids are Free, Starter, Pro, Lifetime; the Free card links to `/signup?plan=free` and says `12 tool calls in total`; JSON-LD prices are `0`, `7.99`, `15.99`, `152` and the Free URL ends with `/signup?plan=free`; signup radios are free, starter, pro, lifetime with only free checked; pricing h1 is `One server. Four plans.`; the comparison header is Feature, Free, Starter, Pro, Lifetime; Free tool calls are `12 in total`; Free billing is `None`; there is one Support row.
- [ ] `python src/audit.py` exits 0.
- [ ] Homepage hero h1 is `Your agent’s UI stops looking vibecoded.`
- [ ] Hero microcopy reads `12 free calls`, `no card required`, `one config block`.
- [ ] Paid buttons still say `Start 3-day free trial` and `Get Lifetime`, and the prices are `$7.99` / `$15.99` / `$152` with `was $9.99` / `was $19.99` / `was $190`.
- [ ] `data-bf-price` is still on the Lifetime price. The HTML does not contain `$95`.
- [ ] Slider: drag with a mouse, the clip follows. On a phone-width window the images are the `-780` files (`currentSrc` ends in `-780.avif` or `-780.webp`) and the frame is portrait (`780 / 1688`). Keyboard: focus the range and press Arrow Right; `--pos` changes. No horizontal page scroll at 390px: `document.documentElement.scrollWidth <= document.documentElement.clientWidth`.
- [ ] Below-fold pair images have `loading="lazy"`. Hero images do not.
- [ ] No new console exception on `/`. On `serve.py`, `POST /api/pv` returns 501 and `GET /api/auth/session` returns 404. Those two calls are the local preview, which has no account service. Leave `analytics.js` and `session.js` in place.
- [ ] Every new homepage link returns a real route: `/signup?plan=free`, `/pricing`, `/docs`, `/login`, `/examples`.
- [ ] `/signup?plan=free` shows the Free radio selected. `/signup?plan=pro` shows Pro selected.
- [ ] Other pages still render: `/pricing`, `/docs`, `/login`, `/examples`. The header button on those pages says `Try free, no card`.
- [ ] If Lighthouse is already installed, run it against the local homepage, mobile and desktop. Targets: Performance at least 80, Accessibility at least 90, Best practices at least 90, SEO at least 90. Do not add Lighthouse, a new npm package, or a framework to hit the number. Record the scores. A missing Lighthouse binary is not a failure.
- [ ] `git diff --stat` shows no edits under `deploy/`. `plans/` is not required to change during implementation. The live change is `src/`, `assets/css/compare.css`, `assets/js/compare.js`, `assets/img/compare/`, and the built HTML the build script writes.
- [ ] You did not run `deploy/deploy-site.sh`.

---

## 15. Owner questions — do not rewrite the page to answer them

Ship the copy in this document. These are for the owner before production, not for you to invent:

1. **Same five tools on Free.** This spec uses the wording already in `src/_plan_free.html` and in the pricing table that used to be live: Free gets all five tools and the same library, 12 calls total, no dedicated support row. Confirm that is still what the account service enforces before production. Do not change the card while you wait.
2. **Headline.** `Your agent’s UI stops looking vibecoded.` is the proposed line. The owner may still edit it. Until they do, use this one.
3. **Staging.** There is no staging host in the repo. `STAGING.md` says the owner has to create one. Do not invent a hostname and deploy to it.
