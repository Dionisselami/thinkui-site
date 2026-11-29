# Deploying the homepage conversion fixes

Nothing in this package has been deployed. Production is unchanged until you run these scripts.

**Rebased:** 29 Nov 2026, evening, Europe/Tirane, onto the live server after the Uizze-pricing A/B test went live at 20:40 Europe/Tirane.

- Live `app/main.py` sha256 `3122243db06fc42ddd26063d037de6b79f094822698c1cd2f3adc17ea92ec56c`
- Live `app/pages.py` sha256 `4b0b00e007a5f12770f711b3d30f741fc631f1d9b17013b84005e82731df7977`
- `meta.ab_pricing` is **ON**. Cookies `tu_vid` and `tu_exp_pricing` assign arms.
- `app/ab_pricing.py` and `assets/js/buy-inline.js` already match live and are **not** in the allowlist.

This package is an overlay on that live A/B state. Default HTML is still Variant A (Starter $7.99 / Pro $15.99, 3-day trial). Returning Variant B visitors are rewritten by `ab-pricing.js` to Quarterly $36 / Yearly $85 / Lifetime $169, and the A cards are hidden until that rewrite so they do not flash A prices.

## Overlaps with the live A/B package

These files already contain the A/B test and will be overwritten with A/B **plus** the homepage fixes: `app/main.py`, `app/pages.py`, `assets/js/ab-pricing.js`, `src/build.py`, and the rebuilt HTML (`index.html`, `pricing.html`, `signup.html`, and the other pages, for `?v=` cache-bust). Rollback of this package restores the A/B-only versions of those files. It does **not** turn the A/B flag off.

## Exact commands (run from this folder, on the box)

```bash
bash deploy.sh
```

That, in order:

1. Aborts if live `main.py` / `pages.py` are not the hashes in `BASE.sha256`, or if `app/ab_pricing.py` is missing.
2. Compiles and runs `test_homepage_fixes.py` plus the existing A/B, email-auth and signup-funnel tests on the server against a throwaway DB. `RESEND_API_KEY` and `POLAR_ACCESS_TOKEN` are unset, so no email is sent.
3. Backs up `/opt/thinkui-platform` to `/opt/thinkui-platform.rollback-hf-<TS>`, the database to `/var/lib/thinkui/thinkui.db.bak-hf-<TS>`, and the overwritten site files to `/var/backups/thinkui-site-hf-<TS>.tar.gz`.
4. Copies only the allowlisted files. Does **not** run `deploy-site.sh`. Does **not** change nginx. Does **not** touch `meta.ab_pricing`.
5. Restarts `thinkui-auth` only.
6. Runs `live-check.sh` against https://thinkui.xyz (key pages, A/B flag still on, `/x`, the strip, and `?v=` asset hashes).

To run the live check again later, without deploying:

```bash
bash live-check.sh
```

Rollback (restores the pre-overlay A/B tree, leaves the A/B flag on):

```bash
bash rollback.sh          # uses package/.last-deploy-ts
# or
bash rollback.sh <TS>
```

To stop Variant B only, use the A/B package, not this rollback:

```bash
bash /workspace/thinkui-impl/ab-uizze-pricing/package/flag-off.sh
```

The reminder email is still a draft (`../REMINDER-EMAIL.md`). Nothing in this package sends it.
