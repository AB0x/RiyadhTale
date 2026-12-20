#!/bin/sh
# Generates the patched game pages for both apps (run before gradle; CI does this).
set -e
cd "$(dirname "$0")/.."
mkdir -p app/src/one/assets app/src/two/assets
python3 tools/patch.py tools/Riyadh-original.html  app/src/one/assets/index.html
python3 tools/patch.py tools/Riyadh2-original.html app/src/two/assets/index.html
