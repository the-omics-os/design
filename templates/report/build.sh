#!/usr/bin/env bash
# Builds a report PDF from Markdown: figures (if a figures.py sits next to the Markdown), then pandoc to HTML, then
# headless Chrome to PDF, then pdfinfo. The PDF is written next to the Markdown file.
# usage: build.sh <report.md> [more.md ...]
# needs: pandoc, Google Chrome (or set CHROME), pdfinfo (poppler), uv for the figures
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
DESIGN="$(cd "$HERE/../.." && pwd)"
[[ $# -ge 1 ]] || { echo "usage: build.sh <report.md> [more.md ...]" >&2; exit 2; }

chrome="${CHROME:-}"
if [[ -z "$chrome" ]]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" google-chrome chromium chromium-browser; do
    if command -v "$c" >/dev/null 2>&1 || [[ -x "$c" ]]; then chrome="$c"; break; fi
  done
fi
[[ -n "$chrome" ]] || { echo "Chrome not found; set CHROME" >&2; exit 1; }

done_figures=""
for md in "$@"; do
  dir="$(cd "$(dirname "$md")" && pwd)"
  name="$(basename "$md" .md)"
  if [[ -f "$dir/figures.py" && "$done_figures" != *"|$dir|"* ]]; then
    OMICS_DESIGN_ROOT="$DESIGN" uv run --quiet --no-project --with "matplotlib>=3.8" --with numpy --with fonttools \
      python -I "$dir/figures.py" "$dir/figures" >/dev/null
    done_figures+="|$dir|"
  fi
  (cd "$dir" && pandoc "$name.md" --from markdown --to html5 --wrap=none --template "$HERE/template.html" \
    --css "$HERE/report.css" -V logo="$DESIGN/assets/logo/omics-os_logo_orange_moreSpaceAroundLogo.svg" \
    -o "$name.html")
  profile="$(mktemp -d "${TMPDIR:-/tmp}/omics-report-chrome.XXXXXX")"
  "$chrome" --headless=new --disable-gpu --no-pdf-header-footer --allow-file-access-from-files \
    --user-data-dir="$profile" --virtual-time-budget=5000 --print-to-pdf="$dir/$name.pdf" "file://$dir/$name.html" \
    2>/dev/null
  rm -rf "$profile"
  echo "$dir/$name.pdf: $(pdfinfo "$dir/$name.pdf" | awk '/^Pages/{print $2}') pages"
done
