# Prism logo guidelines

Mark: **Burst R**. A pixel R with a dithered burst of light opening from the bottom-right corner, built on one 14x14 pixel grid. The wordmark `RAJ` is set in pixel letters on the same grid.

Fits DESIGN.md: square pixels only, no outline, no radius, paper and ink around it, and the same dithered field as the hero.

## Idea

A prism turns one dark line into colour. The dark green stem of the R is the line going in; the pink and blush burst is the light coming out. The burst is the hero pixel field in miniature, so the mark and the page speak the same language.

## Files

| Use | File |
|---|---|
| Symbol, full colour (light backgrounds) | `masters/prism-symbol.svg` |
| Symbol, reversed (dark backgrounds) | `masters/prism-symbol-reversed.svg` |
| Small-size cut (plain R, touching pixels) | `masters/prism-symbol-small.svg`, `-small-reversed.svg` |
| Lockup, horizontal | `masters/prism-lockup.svg`, `-reversed.svg` |
| Lockup, stacked | `masters/prism-lockup-stacked.svg`, `-reversed.svg` |
| One colour | `exports/*-black.svg`, `exports/*-white.svg` |
| App icon (dark tile) | `exports/prism-symbol-app-icon.svg` |
| Favicons, touch and PWA icons | repo root: `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `maskable-512.png`, `site.webmanifest` |
| Site header | `icons/prism.svg` (loaded by `blocks/header`) |

Favicons are drawn per size on whole pixels, not scaled from the master:

| Size | Drawing |
|---|---|
| 16 px | plain R, 2 px cells (the burst turns to noise this small) |
| 32 px | Burst R, 2 px cells |
| 48 px | Burst R, 3 px cells |
| Touch and PWA icons | Burst R on white, whole-pixel cells |

## Colour

| Name | HEX | RGB | Role |
|---|---|---|---|
| Stem green | `#165823` | 22, 88, 35 | Stem of the R, outer burst dots |
| Pink | `#FF788D` | 255, 120, 141 | Bowl and leg of the R, burst body |
| Blush | `#FFDADA` | 255, 218, 218 | Burst core |
| Ink | `#0A0A0A` | 10, 10, 10 | Wordmark letters, one-colour black |
| Paper | `#FFFFFF` | 255, 255, 255 | Background, reversed stem and dots |

Print values (CMYK, Pantone) are not set. Proof on the actual stock before printing.

Contrast on white: green 8.56:1, pink 2.52:1, blush 1.29:1. The stem and the wordmark carry legibility; pink and blush are decoration and must never be the only carrier of meaning. Logos are exempt from WCAG text contrast.

On dark, green fails (2.31:1 on ink). Use the reversed files, where the stem and the outer dots are white.

## Construction

- Grid: 14 x 14 cells. One cell = one pixel.
- The R is 5 x 7 cells, top-left, at column 0 / row 0. Nothing else sits in columns 0-5 of rows 0-7 (its clear space; the R leg ends at column 4, row 6).
- The burst fills the bottom-right: distance d from the bottom-right corner cell sets the colour. d < 3 blush; 3-5 blush/pink checker; 5-7 pink/blush checker; 7-9 pink/empty checker; 9-11 green dots on even cells; beyond that empty.
- In the master each pixel is inset 1 unit inside its 16-unit cell, so pixels read as separate squares.
- Horizontal lockup: symbol, a gap of 3 symbol cells, then `RAJ` at the same pixel size as the symbol (16 units per cell), centred vertically.
- Stacked lockup: symbol, a gap of 2 symbol cells, then `RAJ` at half the symbol pixel size (8 units per cell), centred.
- Wordmark letters are 5 x 7 cells with a 1-cell gap, in ink. The pixel font has only the letters needed (R, A, J, plus P, I, S, M from earlier work); add new glyphs on the same 5 x 7 grid.

## Clear space

Keep 2 cells (2/14 of the symbol width) free on every side.

## Minimum sizes

| Version | Minimum |
|---|---|
| Symbol | 28 px (2 px cells). Use 42 px in the site header. Below 28 px use the small-size cut (plain R, 14 px tall minimum) |
| Horizontal lockup | 136 px wide (4 px per symbol and letter cell, 34 cells wide). Below that, use the symbol |
| Stacked lockup | 56 px wide (4 px symbol cells, 2 px letter cells) |

Keep pixels on the device grid: scale in whole multiples (28, 42, 56 px). Fractional sizes blur the edges.

## Backgrounds

- Light: full-colour files on paper `#FFFFFF` or `#FAFAFA`.
- Dark: reversed files on ink `#0A0A0A`.
- Busy or photographic: put the mark on a paper or ink panel. Do not place it directly on photos.
- One colour: black or white files only, never a tint. In one colour the burst reads as a dot grid and the R stays legible.

## Motion

On hover of the header mark: a 2 px lift in 5 steps over 0.5 s (`steps(5)`). Disabled under `prefers-reduced-motion`. No other animation.

## Misuse

- No outline, shadow, gradient or glow.
- No rounded pixels or a rounded tile on the web (the app-icon tile is for stores only).
- Do not recolour pixels, swap the green and pink, or put the green on dark.
- Do not rearrange the burst or add pixels; keep the R in the top-left.
- Do not stretch or rotate; keep a square symbol.
- Do not set the wordmark in a font; use the supplied pixel lettering.
- Do not use the full symbol below 28 px.

## Open items

- Trademark and similarity search not done. Run one before commercial use.
- Print colour values (CMYK, Pantone) not defined.
- The master SVGs are built from many `<rect>` pixels (hundreds of anchor points, audit flags it as complex). That is inherent to a pixel mark and fine for web; for print vector work, merge adjacent pixels in a vector editor.
- The wordmark is `RAJ` while the site and nav are still named "Prism" (DA nav text, page titles, filenames `prism-*`). The header shows only the mark, and the nav text "Prism" is its visually hidden accessible name. Decide whether the site name should become Raj too.
- The burst is dense. It is strongest at 42 px and up; at 28 px in the header it read as a blob, which is why the header uses 42 px.
