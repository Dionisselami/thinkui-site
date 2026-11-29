# Deploying the Uizze-pricing A/B test

Nothing in this package has been deployed. Production is unchanged until you run these scripts.

## What visitors will see

- **Flag off (default, and how this ships):** everyone sees Variant A, the current 3-day trial funnel. `/api/exp/pricing` returns `{"arm":"A","flag":"off"}` and writes no experiment rows.
- **Flag on:** new visitors are split 50/50 and stick. Arm B sees Quarterly $36 / Yearly $85 (default) / Lifetime $169, pay at checkout, no trial, no standing 20% discount.

## Exact steps

Run from the box, in this folder.

### 1. Deploy the code, still dark

```bash
bash deploy.sh
```

This:

1. Aborts if live `main.py` / `pages.py` are not the snapshot the patch was built on (see `BASE.sha256`).
2. Compiles and runs `test_ab_pricing.py`, plus the existing email-auth and signup-funnel tests, on the server against a throwaway DB.
3. Backs up `/opt/thinkui-platform` to `/opt/thinkui-platform.rollback-<TS>`, the database to `/var/lib/thinkui/thinkui.db.bak-ab-<TS>`, and the overwritten site files to `/var/backups/thinkui-site-ab-<TS>.tar.gz`.
4. Copies only the allowlisted files. Does **not** run `deploy-site.sh`. Does **not** change nginx.
5. Restarts `thinkui-auth` only. Leaves the flag **off**.
6. Checks `/health` and that `/api/exp/pricing` returns arm A, flag off.

Rollback: `bash rollback.sh <TS>` (the timestamp is also in `.last-deploy-ts`). This turns the flag off, restores platform code and the site tarball, and restarts auth.

### 2. Create the three new Polar products (once, reversible)

Existing Starter, Pro and Lifetime products are not touched.

```bash
bash polar-create-b-products.sh
```

The script prints the three new ids and the systemd drop-in to install:

- `/etc/thinkui/ab-pricing-products.env` with `POLAR_PRODUCT_QUARTERLY`, `POLAR_PRODUCT_YEARLY`, `POLAR_PRODUCT_LIFETIME_B`
- `/etc/systemd/system/thinkui-auth.service.d/40-ab-pricing-products.conf` loading that file

Then `sudo systemctl daemon-reload && sudo systemctl restart thinkui-auth`. Keep the flag **off**. Confirm `/api/exp/pricing` still returns A / off, and that a Variant A checkout still offers the 3-day trial.

To undo later: archive only those three new products in Polar; never archive the original three.

### 3. Turn B on

```bash
bash flag-on.sh
```

This refuses to run unless the three product env vars are in the running service. It flips `meta.ab_pricing` to `on` and does **not** restart the service (effect within ~2 seconds).

### 4. Turn B off instantly

```bash
bash flag-off.sh
```

Everyone sees A again. Already-paid B subscribers keep their plan. No restart.

## Metrics

`queries.sql` is the read-only SQLite against `/var/lib/thinkui/thinkui.db`. Primary metric: first `experiment.paid` per visitor per arm, over `experiments` rows for `uizze_pricing`. Secondary: `experiment.checkout`.
