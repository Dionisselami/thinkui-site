#!/usr/bin/env bash
# Create the three NEW Variant B Polar products. Does NOT modify or archive
# existing Starter / Pro / Lifetime products.
# Uses $POLAR_API_KEY from the environment and never prints it.
# Safe to re-run? No — it always creates new products. Run once, then save the ids.
set -euo pipefail
if [ -z "${POLAR_API_KEY:-}" ]; then
  echo "POLAR_API_KEY is not set" >&2
  exit 1
fi
python3 - << 'PY'
import json, os, urllib.request, sys

key = os.environ["POLAR_API_KEY"]

def post(path, body):
    req = urllib.request.Request(
        "https://api.polar.sh" + path,
        data=json.dumps(body).encode(),
        method="POST",
        headers={
            "Authorization": "Bearer " + key,
            "User-Agent": "thinkui-sales/1.0",
            "Accept": "application/json",
            "Content-Type": "application/json",
            "Polar-Version": "2026-10",
        },
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)

products = [
    {
        "name": "ThinkUI Quarterly",
        "description": "36 USD every three months. Hosted ThinkUI MCP server: full UI-reference corpus, unlimited tool calls, commercial use.",
        "recurring_interval": "month",
        "recurring_interval_count": 3,
        "prices": [{"amount_type": "fixed", "price_amount": 3600, "price_currency": "usd"}],
    },
    {
        "name": "ThinkUI Yearly",
        "description": "85 USD per year. Hosted ThinkUI MCP server: full UI-reference corpus, unlimited tool calls, commercial use.",
        "recurring_interval": "year",
        "recurring_interval_count": 1,
        "prices": [{"amount_type": "fixed", "price_amount": 8500, "price_currency": "usd"}],
    },
    {
        "name": "ThinkUI Lifetime Access",
        "description": "169 USD once. Permanent access to the hosted ThinkUI MCP server — no renewal, commercial use included.",
        "prices": [{"amount_type": "fixed", "price_amount": 16900, "price_currency": "usd"}],
    },
]
ids = {}
for spec in products:
    data = post("/v1/products/", spec)
    pid = data["id"]
    print("%s  %s" % (spec["name"], pid))
    if spec["name"].endswith("Quarterly"):
        ids["POLAR_PRODUCT_QUARTERLY"] = pid
    elif spec["name"].endswith("Yearly"):
        ids["POLAR_PRODUCT_YEARLY"] = pid
    else:
        ids["POLAR_PRODUCT_LIFETIME_B"] = pid

print()
print("Install as /etc/systemd/system/thinkui-auth.service.d/40-ab-pricing-products.conf:")
print()
print("[Service]")
print("EnvironmentFile=-/etc/thinkui/ab-pricing-products.env")
print()
print("And /etc/thinkui/ab-pricing-products.env:")
for k, v in ids.items():
    print("%s=%s" % (k, v))
print()
print("Then: sudo systemctl daemon-reload && sudo systemctl restart thinkui-auth")
print("Leave the experiment flag OFF until you have smoked /api/exp/pricing (should return A).")
PY
