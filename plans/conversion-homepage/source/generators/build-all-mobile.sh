#!/bin/bash
cd "$(dirname "$0")"
node mobile.js && node before-tweaks-m.js && node after-m.js
node render-m.js dash-before-m dash-after-m land-before-m land-after-m set-before-m set-after-m price-before-m price-after-m
