#!/usr/bin/env bash
# Builds review/review.pdf: the cover, then each template's example PDF as it builds, then the figure and diagram pages.
# Build the templates first (templates/report, templates/latex, templates/slidev); this script only collects them.
# needs: Google Chrome (or set CHROME), poppler (pdfseparate, pdfunite, pdfinfo)
set -euo pipefail
cd "$(dirname "$0")/.."

chrome="${CHROME:-}"
if [[ -z "$chrome" ]]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" google-chrome chromium chromium-browser; do
    if command -v "$c" >/dev/null 2>&1 || [[ -x "$c" ]]; then chrome="$c"; break; fi
  done
fi
[[ -n "$chrome" ]] || { echo "Chrome not found; set CHROME" >&2; exit 1; }

parts=(templates/report/example.pdf templates/report/example-notes.pdf templates/latex/example.pdf templates/slidev/example.pdf)
for p in "${parts[@]}"; do [[ -f "$p" ]] || { echo "missing $p: build that template first" >&2; exit 1; }; done

tmp="$(mktemp -d "${TMPDIR:-/tmp}/omics-review.XXXXXX")"
trap 'rm -rf "$tmp"' EXIT

# Inline the SVGs, so their text uses the page's Manrope instead of a system font.
node -e '
const fs = require("fs"), path = require("path");
const html = fs.readFileSync("review/index.html", "utf8").replace(/<img src="(\.\.\/[^"]+\.svg)"(?: alt="[^"]*")?>/g,
  (m, src) => src.includes("assets/logo/") ? m : fs.readFileSync(path.join("review", src), "utf8").replace(/<\?xml[^>]*\?>|<!DOCTYPE[^>]*>/g, ""));
fs.writeFileSync("review/.index.inline.html", html);
'
"$chrome" --headless=new --disable-gpu --no-pdf-header-footer --allow-file-access-from-files --user-data-dir="$tmp/profile" \
  --virtual-time-budget=5000 --print-to-pdf="$tmp/pages.pdf" "file://$PWD/review/.index.inline.html" 2>/dev/null
rm -f review/.index.inline.html

pdfseparate -f 1 -l 1 "$tmp/pages.pdf" "$tmp/cover.pdf"
pdfseparate -f 2 "$tmp/pages.pdf" "$tmp/fig-%d.pdf"
pdfunite "$tmp/cover.pdf" "${parts[@]}" $(ls "$tmp"/fig-*.pdf | sort -V) review/review.pdf
echo "review: wrote review/review.pdf, $(pdfinfo review/review.pdf | awk '/^Pages/{print $2}') pages"
