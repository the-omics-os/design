#!/usr/bin/env bash
# Renders an SVG to PNG with the Omics-OS fonts through headless Chrome, at twice the drawn size.
# Other converters fall back to another font, so widths and wraps differ from the printed page.
# usage: preview.sh <figure.svg> [out.png]
# needs: Google Chrome (or set CHROME), python3
set -euo pipefail
[[ $# -ge 1 ]] || { echo "usage: preview.sh <figure.svg> [out.png]" >&2; exit 2; }
DESIGN="${OMICS_DESIGN_ROOT:-$(cd "$(dirname "$0")/../../.." && pwd)}"
svg="$(cd "$(dirname "$1")" && pwd)/$(basename "$1")"
out="${2:-${svg%.svg}.png}"
chrome="${CHROME:-}"
if [[ -z "$chrome" ]]; then
  for c in "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" google-chrome chromium chromium-browser; do
    if command -v "$c" >/dev/null 2>&1 || [[ -x "$c" ]]; then chrome="$c"; break; fi
  done
fi
[[ -n "$chrome" ]] || { echo "Chrome not found; set CHROME" >&2; exit 1; }
work="$(mktemp -d "${TMPDIR:-/tmp}/omics-scene-preview.XXXXXX")"
size="$(python3 - "$svg" "$work/page.html" "$DESIGN" <<'PY'
import re, sys
svg, page, design = sys.argv[1:4]
text = open(svg).read()
w, h = re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', text).groups()
open(page, "w").write(f'''<!doctype html><meta charset="utf-8"><style>
@font-face {{ font-family: Manrope; src: url("file://{design}/assets/fonts/Manrope[wght].ttf"); font-weight: 200 800; }}
@font-face {{ font-family: "JetBrains Mono"; src: url("file://{design}/assets/fonts/JetBrainsMono[wght].ttf"); font-weight: 100 800; }}
body {{ margin: 20px; background: #fff; }} svg {{ display: block; }}</style>{text}''')
print(f"{int(float(w)) + 40},{int(float(h)) + 40}")
PY
)"
"$chrome" --headless=new --disable-gpu --hide-scrollbars --allow-file-access-from-files --force-device-scale-factor=2 \
  --user-data-dir="$work/profile" --window-size="$size" --virtual-time-budget=3000 --screenshot="$out" \
  "file://$work/page.html" 2>/dev/null
rm -rf "$work"
echo "$out"
