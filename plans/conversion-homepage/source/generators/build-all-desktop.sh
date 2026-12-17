#!/bin/bash
# Regenerates every desktop pair: v1 generators (BEFOREs), tweaks, then the redesigned AFTERs (which overwrite the v1 AFTERs)
cd "$(dirname "$0")"
node dash.js && node set.js && node price.js && node land.js
node before-tweaks.js && node after-dash.js && node after-d2.js
node render.js dash-before dash-after land-before land-after set-before set-after price-before price-after
