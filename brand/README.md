# PAYANAM — Brand Assets

Vector logo suite traced directly from the approved artwork:

- `Teal Airborne Location Pin.png` — the symbol
- `PAYANAM Mountain Journey Brand Sheet.png` — the wordmark

All shapes are editable SVG paths, not embedded raster images. Only colours
from the official palette are used. No gradients outside the palette, shadows,
filters or embedded fonts.

## Elements

| Element | Meaning | Colour |
| --- | --- | --- |
| Deep teal disc | The destination / horizon | `#174C46` |
| Sage sky | Arrival | `#E8F0EA` → `#B9D9CC` |
| Aircraft | Airborne journey | `#174C46` |
| Clouds | The route | `#174C46` |
| Location pin | Destination reached | `#45A895` + `#B9D9CC` |
| Sweeping ribbon | Shared path / movement | `#F5F5EF` |
| Wordmark | PAYANAM | `#174C46` |

## Files

| File | Use |
| --- | --- |
| `payanam-logo-primary.svg` | Default horizontal lockup on `#F5F5EF` |
| `payanam-logo-light.svg` | Horizontal lockup on `#FFFFFF` |
| `payanam-logo-transparent.svg` | Horizontal lockup, genuinely transparent — frontend |
| `payanam-icon.svg` | Standalone symbol, transparent — headers / loading screens |
| `payanam-icon-compact.svg` | Inverse rounded tile — 24–48px sidebar and favicon |
| `preview.html` | Visual sheet of every variation |

`frontend/public/favicon.svg` is the compact icon, and `frontend/index.html`
uses `#174C46` as its theme colour.

## Usage notes

- Below 48px use the compact icon; the full symbol retains the aircraft,
  clouds and ribbon detail.
- Minimum web size: icon 24px, horizontal lockup 180px wide.
- Clear space: at least 0.25× the symbol height around the mark.
- The wordmark uses `fill-rule="evenodd"` to preserve counters in A and P.
