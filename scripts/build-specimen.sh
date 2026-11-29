#!/usr/bin/env bash
# Prints specimen/index.html to specimen/specimen.pdf with headless Chrome.
# Set CHROME to the browser binary if it is not found.
set -euo pipefail
cd "$(dirname "$0")/.."

chrome="${CHROME:-}"
if [[ -z "$chrome" ]]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" google-chrome chromium chromium-browser; do
    if command -v "$c" >/dev/null 2>&1 || [[ -x "$c" ]]; then chrome="$c"; break; fi
  done
fi
[[ -n "$chrome" ]] || { echo "Chrome not found; set CHROME" >&2; exit 1; }

node scripts/build-tokens.mjs --check
"$chrome" --headless=new --disable-gpu --no-pdf-header-footer --allow-file-access-from-files \
  --virtual-time-budget=5000 --print-to-pdf="$PWD/specimen/specimen.pdf" "file://$PWD/specimen/index.html" 2>/dev/null
echo "specimen: wrote specimen/specimen.pdf"
