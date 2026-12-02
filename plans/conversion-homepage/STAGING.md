# Staging, then production

Production stays on `main` until a separate implementation has been reviewed on staging. This branch does not deploy anything. Do not run `deploy/deploy-site.sh` against the live host as the first place this homepage appears.

## What the repo supports today

`deploy/deploy-site.sh` has one destination:

- Host: `$THINKUI_HOST`, default SSH name `thinkui`
- Directory: `/var/www/thinkui`
- It runs `python src/build.py` and `python src/audit.py`, then tars the root HTML, text files, sitemap, manifest, favicons, `assets/`, and `.well-known/` and extracts that archive onto `/var/www/thinkui`
- It then overwrites `/etc/nginx/snippets/thinkui-sec.conf` from `deploy/nginx-sec.conf`, installs `deploy/nginx-thinkui.conf` as the live vhost, and reloads nginx

There is no staging flag, no second directory, and no GitHub Actions workflow. Nginx's `root` is `/var/www/thinkui` for `thinkui.xyz`. A file that is not in that tar never reaches the site. `plans/` is not in the tar.

That script is the production path. Using it is a production deploy. Do not point it at a half-finished homepage.

## Staging does not exist yet

The owner has to create it. Nothing in this document has been applied to a server. Do not edit `deploy/nginx-thinkui.conf` or `deploy/deploy-site.sh` as part of the homepage change. A staging vhost is a separate, reviewed change, and it must not replace the production `server_name thinkui.xyz` block.

A safe shape, for the owner to set up before anyone copies files:

1. DNS. Add `staging.thinkui.xyz` only when the owner is ready. Do not reuse `thinkui.xyz`.
2. Directory. On the same box, a different folder: `/var/www/thinkui-staging`. Do not extract into `/var/www/thinkui`.
3. Vhost. A **new** nginx server block, in a new file such as `/etc/nginx/sites-available/thinkui-staging`, with `server_name staging.thinkui.xyz` and `root /var/www/thinkui-staging`. Copy the TLS and security-header pattern from the production vhost if the owner wants the same headers. Do not `mv` over `/etc/nginx/sites-available/thinkui`.
4. Access. Prefer HTTP basic auth on that vhost, or a Cloudflare Access rule, so the staging host is not a second public homepage.
5. Build locally, then copy only the same allowlist the production script uses (root HTML, text, sitemap, manifest, favicons, `assets/`, `.well-known/`) into `/var/www/thinkui-staging`. Do not rsync the git checkout. That would publish `src/`, `plans/`, and `deploy/`.
6. `nginx -t` before reload. Reload must not be the first time you discover a bad production vhost. If the test fails, do not reload.

Until that host exists, the only safe preview is local:

```bash
python src/build.py
python serve.py --no-browser --port 8899
```

`http://127.0.0.1:8899/` is the built site. `POST /api/pv` returns 501 there because `serve.py` is not the account service. That is expected locally.

## What to verify on staging before production

Click these. Do not only look at a screenshot.

- `/` at about 1440px and at 390px. No horizontal scroll at 390. Hero says `Try free, no card`. Prices read `$0`, `$7.99`, `$15.99`, `$152`.
- Hero slider: mouse drag, a finger drag, and Arrow keys while the range is focused. Narrow the window under 640px and confirm the frame is the tall phone pair, not a squashed desktop image.
- `Try free, no card` lands on `/signup?plan=free` with the Free radio selected. Continue with Google or GitHub only if the owner wants a real account created. Confirm the next page does not ask for a card. `signin.js` documents that `plan=free` skips checkout and lands on `/account`. If staging has no auth service, stop at the signup page and record that the auth check was not run.
- Starter and Pro still say `Start 3-day free trial` and still go to `/signup?plan=starter` and `/signup?plan=pro`. Do not complete a paid checkout on staging unless the owner has a test Polar product. There is no test-mode switch in this repo.
- `/pricing` starts with Free and the comparison table has a Free column.
- `/docs`, `/login`, `/examples` still render. The header button says `Try free, no card`.

## Rollback

Take the backup **before** any production copy, not after.

On the server, dated, and not inside the web root:

```bash
ssh thinkui 'sudo tar czf /var/backups/thinkui-before-homepage-$(date -u +%Y%m%dT%H%M%SZ).tar.gz -C /var/www/thinkui .'
```

Confirm the archive exists and is non-empty before you copy new files.

Production rollback is restore that archive over `/var/www/thinkui` and reload nginx only if a vhost file was also changed (it should not have been):

```bash
ssh thinkui 'sudo tar xzf /var/backups/thinkui-before-homepage-STAMP.tar.gz -C /var/www/thinkui && sudo chown -R www-data:www-data /var/www/thinkui'
```

That restores `index.html`, `pricing.html`, `signup.html`, `docs.html`, and `assets/` together, including removing `assets/css/compare.css`, `assets/js/compare.js`, and `assets/img/compare/` if they were not in the backup. Do not restore by editing files in place from memory.

If the bad deploy also changed the nginx site file, put the previous file back and run `nginx -t` before reload. A homepage-only deploy does not need a vhost change.

## Production rule

Zero risk means:

- Staging was clicked through, including the Free signup path, or the owner has written down that auth could not be tested and has accepted that.
- The backup archive is on the server and has been listed (`tar tzf` shows `index.html`).
- The production copy uses the same allowlist as `deploy/deploy-site.sh`. It does not upload the repository.
- Someone who can restore the backup is watching the first few minutes.
- `deploy/deploy-site.sh` is still the supported way to ship `thinkui.xyz` once the homepage is accepted. Do not add a second, undocumented copy method and leave it behind.

This file does not authorise that production copy. The owner does.
