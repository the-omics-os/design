# Assets

## Logos (`logo/`)

| File | Use |
|---|---|
| `omics-os_logo_orange_moreSpaceAroundLogo.svg` | Default mark, brand red `#CC2C18`, with clear space built in |
| `omics-os_logo_red.svg` | Brand red `#CC2C18`, cropped to the shape; add the clear space yourself |
| `omics-os_logo_black.svg` | One-colour mark on white or light photos |
| `omics-os_logo_white.svg` | One-colour mark on dark backgrounds or the brand red |

The master copies of logos, banners, photos and video live in the Omics-OS media library.
These files are copies; when the master changes, copy it here again. For other formats, write to info@omics-os.com.
The Omics-OS names and logo are not covered by the repository licences; see `TRADEMARKS.md`. The logo guide is
`docs/logo.md`.

## Fonts (`fonts/`)

Both fonts are variable fonts under the SIL Open Font License 1.1. Each licence file sits next to its font.

| File | Source | SHA-256 |
|---|---|---|
| `Manrope[wght].ttf` (weights 200–800) | [google/fonts](https://github.com/google/fonts/tree/b31870aff700ab7a1d74fa0c6887d95beb9e0037/ofl/manrope) at `b31870a` | `3ae11c49db0455a3cc33e37d380f20fdb8c7f8b41dc07625c177e3d87a9d6ae6` |
| `OFL-Manrope.txt` | same | `58172e0c0fac2cda8a37b348164bb55e44b0e69051e557e92b1d3f6910141f7b` |
| `JetBrainsMono[wght].ttf` (weights 100–800) | [JetBrains/JetBrainsMono](https://github.com/JetBrains/JetBrainsMono/tree/19371302b95d218af43299bce79ddbddd0bc364d/fonts/variable) at `1937130` | `3cfafa86e28b87184d592fef82846e8c10cb48653c62efcda34f082da225ec34` |
| `OFL-JetBrainsMono.txt` | same | `a76abf002c49097d146e86740a3105a5d00450b1592e820a1109a8c5680cd697` |

Products that render offline (PDF export, video, LaTeX) load these files directly. Websites may load the same fonts
from their own host; never load them from a third-party font service in an export.
