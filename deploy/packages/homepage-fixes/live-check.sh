#!/usr/bin/env bash
# Post-deploy (or anytime) checks against https://thinkui.xyz.
# Curl key pages, confirm the A/B flag is still on, confirm cache-bust ?v=
# hashes for the assets this package ships, and confirm the pricing strip
# (default HTML is A; Variant B prices live in ab-pricing.js).
# Does not change anything. No nginx, no flag flip, no restart.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
BASE="${LIVE_CHECK_BASE:-https://thinkui.xyz}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
fail=0
pass() { printf 'PASS  %s%s\n' "$1" "${2:+  $2}"; }
bad()  { printf 'FAIL  %s%s\n' "$1" "${2:+  $2}"; fail=$((fail+1)); }

# Fetch into a file so grep -q never SIGPIPEs a pipe under pipefail.
# The previous `echo "$html" | grep -q` checks failed when grep exited early
# (match near the top of a ~65KB homepage) and echo got SIGPIPE (exit 141).
fetch() {
  local url="$1" out="$2"
  curl -sS -o "$out" -w '%{http_code}' "$url" || echo err
}

has() { # has FILE LITERAL
  grep -F -q -- "$2" "$1"
}

# Pages that must be 200 (no redirect)
for path in / /x /pricing /signup /docs /assets/js/ab-pricing.js /assets/js/analytics.js /assets/css/funnel.css; do
  code="$(fetch "$BASE$path" "$TMP/page")"
  if [ "$code" = 200 ]; then pass "$path is 200"; else bad "$path is 200" "$code"; fi
done

# /account must send signed-out visitors to sign in (303/302)
code="$(curl -sS -o /dev/null -w '%{http_code}' --max-redirs 0 "$BASE/account" || echo err)"
case "$code" in
  302|303) pass "/account redirects when signed out" "$code" ;;
  *) bad "/account redirects when signed out" "$code" ;;
esac

# A/B still live. Compact JSON ("flag":"on") and pretty JSON ("flag": "on")
# are both accepted. Assign may return arm A or arm B.
exp_file="$TMP/exp"
code="$(fetch "$BASE/api/exp/pricing" "$exp_file")"
exp="$(cat "$exp_file" 2>/dev/null || true)"
echo "assign: $exp"
if echo "$exp" | grep -Eq '"experiment"[[:space:]]*:[[:space:]]*"uizze_pricing"'; then
  pass "experiment is uizze_pricing"
else
  bad "experiment is uizze_pricing" "$exp"
fi
if echo "$exp" | grep -Eq '"flag"[[:space:]]*:[[:space:]]*"on"'; then
  pass "A/B flag is still on"
else
  bad "A/B flag is still on" "$exp"
fi
if echo "$exp" | grep -Eq '"arm"[[:space:]]*:[[:space:]]*"(A|B)"'; then
  pass "assign returns arm A or B"
else
  bad "assign returns arm A or B" "$exp"
fi

# first-call is session-gated
code="$(curl -sS -o "$TMP/fc" -w '%{http_code}' "$BASE/api/account/first-call" || echo err)"
if [ "$code" = 401 ]; then pass "/api/account/first-call is 401 when signed out"
else bad "/api/account/first-call is 401 when signed out" "$code $(head -c 120 "$TMP/fc" 2>/dev/null)"
fi

# Homepage: strip + See pricing. Default HTML is Variant A.
html="$TMP/home"
code="$(fetch "$BASE/" "$html")"
if [ "$code" != 200 ]; then bad "homepage fetch" "$code"; fi
has "$html" 'id="price-strip"' && pass "homepage has #price-strip" || bad "homepage has #price-strip"
has "$html" 'See pricing' && pass "homepage has See pricing" || bad "homepage has See pricing"
has "$html" 'href="#price-strip"' && pass "See pricing points at #price-strip" || bad "See pricing points at #price-strip"
has "$html" '$7.99' && pass 'default HTML still shows Starter $7.99 (Variant A)' || bad 'default HTML still shows Starter $7.99 (Variant A)'
has "$html" '$15.99' && pass 'default HTML still shows Pro $15.99 (Variant A)' || bad 'default HTML still shows Pro $15.99 (Variant A)'

# Variant B prices must be in the rewrite script, not hardcoded as the only strip
js="$TMP/abjs"
fetch "$BASE/assets/js/ab-pricing.js" "$js" >/dev/null
if has "$js" 'plan=quarterly' && has "$js" '$36'; then
  pass "ab-pricing.js rewrites the strip to Quarterly \$36"
else
  bad "ab-pricing.js rewrites the strip to Quarterly \$36"
fi
if has "$js" 'plan=yearly' && has "$js" '$85'; then
  pass "ab-pricing.js rewrites the strip to Yearly \$85"
else
  bad "ab-pricing.js rewrites the strip to Yearly \$85"
fi
if has "$js" 'plan=lifetime' && has "$js" '$169'; then
  pass "ab-pricing.js rewrites the strip to Lifetime \$169"
else
  bad "ab-pricing.js rewrites the strip to Lifetime \$169"
fi

# /x landing
xhtml="$TMP/x"
fetch "$BASE/x" "$xhtml" >/dev/null
grep -qi 'noindex' "$xhtml" && pass "/x is noindex" || bad "/x is noindex"
has "$xhtml" 'Try free, no card' && pass "/x has Try free, no card" || bad "/x has Try free, no card"
has "$xhtml" '/signup?plan=free' && pass "/x CTA is the free signup" || bad "/x CTA is the free signup"
has "$xhtml" 'data-ba' && pass "/x reuses the compare slider" || bad "/x reuses the compare slider"
# Slice <main>…</main> with awk (no pipefail/SIGPIPE from grep -q)
awk 'BEGIN{p=0} /<[Mm][Aa][Ii][Nn]/{p=1} p{print} /<\/[Mm][Aa][Ii][Nn]>/{if(p) exit}' "$xhtml" > "$TMP/xmain"
if grep -F -q -- 'plan=starter' "$TMP/xmain"; then
  bad "/x main has no paid-trial CTA" "found plan=starter"
else
  pass "/x main has no paid-trial CTA"
fi

# Cache-bust ?v= on the three assets this package changes, read from the package build
if [ -f "$HERE/frontend/index.html" ]; then
  for asset in assets/js/ab-pricing.js assets/js/analytics.js assets/css/funnel.css; do
    hash="$(printf '%s' "$(grep -oE "${asset}\\?v=[a-f0-9]+" "$HERE/frontend/index.html" | head -1 | sed 's/.*v=//')")"
    if [ -z "$hash" ]; then
      bad "package index.html has ?v= for $asset"
      continue
    fi
    live_hash="$(printf '%s' "$(grep -oE "${asset}\\?v=[a-f0-9]+" "$html" | head -1 | sed 's/.*v=//')")"
    if [ "$hash" = "$live_hash" ]; then
      pass "$asset ?v=$hash is live"
    else
      bad "$asset ?v= matches package" "package=$hash live=${live_hash:-missing}"
    fi
    code="$(curl -sS -o /dev/null -w '%{http_code}' "$BASE/${asset}?v=${hash}")"
    if [ "$code" = 200 ]; then pass "$asset?v=$hash is 200"; else bad "$asset?v=$hash is 200" "$code"; fi
  done
fi

echo
if [ "$fail" -ne 0 ]; then
  echo "$fail check(s) failed"
  exit 1
fi
echo "all live-checks passed"
