# Prism logo guidelines

Mark: **Spectrum P**. A P built from square pixels on a 5x7 grid. Dark green stem, pink bowl. In the lockup the mark is the P of PRISM, followed by `RISM` in pixel letters on the same grid.

Fits DESIGN.md: square pixels only, no outline, no radius, paper and ink around it.

## Idea

A prism turns one dark line into colour. The stem is the dark line, the bowl is the light that comes out. It uses the same square pixel as the hero pixel field.

## Files

| Use | File |
|---|---|
| Symbol, full colour (light backgrounds) | `masters/prism-symbol.svg` |
| Symbol, reversed (dark backgrounds) | `masters/prism-symbol-reversed.svg` |
| Symbol, small-size cut (touching pixels) | `masters/prism-symbol-small.svg`, `-small-reversed.svg` |
| Lockup, horizontal | `masters/prism-lockup.svg`, `-reversed.svg` |
| Lockup, stacked | `masters/prism-lockup-stacked.svg`, `-reversed.svg` |
| One colour | `exports/*-black.svg`, `exports/*-white.svg` |
| App icon (dark tile) | `exports/prism-symbol-app-icon.svg` |
| Favicons, touch and PWA icons | repo root: `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `maskable-512.png`, `site.webmanifest` |
| Site header | `icons/prism.svg` (loaded by `blocks/header`) |

Web favicons are drawn per size on whole pixels (2, 4 and 6 px cells at 16, 32 and 48 px) so they stay sharp. Do not rescale them from the master.

## Colour

| Name | HEX | RGB | Role |
|---|---|---|---|
| Stem green | `#165823` | 22, 88, 35 | Stem of the P |
| Bowl pink | `#FF788D` | 255, 120, 141 | Bowl of the P |
| Ink | `#0A0A0A` | 10, 10, 10 | Letters RISM, one-colour black |
| Paper | `#FFFFFF` | 255, 255, 255 | Background, reversed stem and letters |

Print values (CMYK, Pantone) are not set. Proof on the actual stock before printing, and do not convert by eye.

Contrast on white: green 8.56:1, pink 2.52:1. The green stem carries the shape. Logos are exempt from WCAG text contrast, but never place the pink bowl alone as the only signal for something that must be read.

On dark, green fails (2.31:1 on ink). Use the reversed files, where the stem is white.

## Construction

- Grid: 5 columns x 7 rows. One cell = one pixel of the mark.
- In the master each pixel is inset 1 unit inside its cell, so pixels read as separate squares.
- Lockup: P (mark) + 1 empty cell + R + 1 cell + I + 1 cell + S + 1 cell + M. Letters are 5x7 on the same grid.
- Stacked lockup: mark above a full PRISM wordmark at 3/8 of the mark's cell size, 24 units apart, centred.

## Clear space

Keep 2 cells (2/7 of the mark height) free on every side.

## Minimum sizes

| Version | Minimum |
|---|---|
| Symbol | 14 px tall (2 px cells). Use the small-size cut below 28 px tall |
| Horizontal lockup | 116 px wide (4 px per cell). Below that, use the symbol |
| Stacked lockup | 87 px wide (3 px per wordmark cell) |

Keep pixels on the device grid: scale in whole multiples (14, 28, 42 px tall). Fractional sizes blur the edges.

## Backgrounds

- Light: full-colour files on paper `#FFFFFF` or `#FAFAFA`.
- Dark: reversed files on ink `#0A0A0A` or the deep green.
- Busy or photographic: put the mark on a paper or ink panel. Do not place it directly on photos.
- One colour: black or white files only, never a tint.

## Motion

On hover of the header mark: a 2 px lift in 5 steps over 0.5 s (`steps(5)`). Disabled under `prefers-reduced-motion`. No other animation.

## Misuse

- No outline, shadow, gradient or glow.
- No rounded pixels or a rounded tile on the web (the app-icon tile is for stores only).
- Do not recolour pixels, swap the green and pink, or put the green stem on dark.
- Do not stretch or rotate; keep a 5:7 mark.
- Do not set the wordmark in a font; use the supplied pixel lettering.
- Do not scale to fractional sizes without the small-size cut.

## Open items

- Trademark and similarity search not done. Run one before commercial use.
- Print colour values (CMYK, Pantone) not defined.
- The master SVGs are built from many `<rect>` pixels (hundreds of anchor points). That is inherent to a pixel mark and fine for web; for print vector work, merge adjacent pixels in Illustrator or similar.
- The brand name in the nav comes from the DA nav document ("Prism"); the header shows the mark and keeps that text as the accessible name.
