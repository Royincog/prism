# Prism logo guidelines

Mark: a geometric **R** built from four shapes: a rectangle stem, a semicircle bowl with a triangular notch cut into it, a quarter-disc foot, and a 45 degree leg that continues the notch's vertical edge out of the bowl. The wordmark `RAJ` is set in heavy letters drawn on the same geometry.

The layout follows the board template the owner supplied (mark beside a heavy wordmark, oversized construction outline behind, two-colour bar, mono credit line), recoloured to the site palette. It replaces the earlier pixel "Burst R" and the short-lived "Cursor R"; both are in git history.

## Idea

The notch is a pointer, the same arrow shape as a cursor, cut out of a solid letter. The R is the name; the cut is the click.

## Files

| Use | File |
|---|---|
| Symbol, light backgrounds | `masters/prism-symbol.svg` (ink body, red base) |
| Symbol, dark backgrounds | `masters/prism-symbol-reversed.svg` (white body, red base) |
| Lockup, light backgrounds | `masters/prism-lockup.svg` (duotone mark, ink wordmark) |
| Lockup, dark backgrounds | `masters/prism-lockup-reversed.svg` (duotone mark, white wordmark) |
| One colour | `exports/*-black.svg`, `exports/*-white.svg` |
| App icon (dark tile) | `exports/prism-symbol-app-icon.svg` |
| Presentation board | `board/slide-01.png` (light), `slide-02.png` (dark), `slide-03.png` (test sheet) |
| Site header | `icons/prism.svg` (ink + red) and `icons/prism-dark.svg` (white + red); `logoSrc` in `scripts/theme.js` picks one per theme, `icons/prism-lockup*.svg` |
| Favicons, touch and PWA icons | repo root: `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`, `maskable-512.png` |

There is no stacked lockup and no separate small-size cut. The mark is solid enough that it reads as an R at 16 px in the test sheet (`board/slide-03.png`), though edges are soft there.

## Colour

| Name | HEX | Role |
|---|---|---|
| Hero red | `#FF0060` | The accent tone: foot and leg of the mark, in every colour version. Same red as the hero pixels |
| Ink | `#0A0A0A` | Main tone on light: stem and bowl of the mark, wordmark; app-icon tile; dark board |
| Paper | `#FFFFFF` | Main tone on dark: stem and bowl of the mark, wordmark |
| Surface | `#FAFAFA` | Board background |

The mark is duotone and follows the theme: stem and bowl in ink (light) or white (dark), foot and leg always red. `favicon.svg` follows the OS scheme the same way; the PNG and `.ico` favicons are the light version. Red on white is 3.87:1 and on `#333` 3.26:1. Logos are exempt from WCAG text contrast, but the red must not be the only carrier of meaning. Print values (CMYK, Pantone) are not set; proof before printing.

## Construction

All values in a 278 x 348 box (the symbol).

- Stem and bowl (main tone): rectangle 139 wide, semicircle radius 139 on its right at the top (bowl height 278).
- Notch: triangle from (139, 77) to (0, 216), open down to the foot. The 45 degree edge is the cursor-arrow diagonal.
- Foot (red): quarter disc, radius 139, centre at the bottom-left corner.
- Leg (red): 45 degree parallelogram starting flush at the bowl's bottom corner (139, 278) and ending on the baseline at x 209 to 278. It repeats the angle of the notch diagonal, so the whole mark uses one diagonal. (A 20 degree leg was tried first and looked skewed, with a step where it met the bowl.)
- Wordmark: cap height 272, stem weight 52, letter gap about 20. R and J are filled outlines; A legs and the R leg are exactly 20 degrees from vertical. The lockup sets the wordmark 361 units right of the mark with its baseline 20 above the mark's, as in the template.
- Letters are drawn paths, not a font, so there are no licensing limits.

## Clear space

Keep one quarter of the symbol width (about 70 units) free on every side.

## Minimum sizes

| Version | Minimum |
|---|---|
| Symbol | 16 px tall (favicon). Site header uses 38 px tall |
| Lockup | 96 px wide |

## Backgrounds

- Light: lockup on `#FFFFFF` or `#FAFAFA`.
- Dark: reversed lockup on `#0A0A0A` or the dark theme surface.
- Red tile or photos: use the white one-colour file on the red tile; on photos put the mark on a paper or ink panel.
- One colour: black or white files only.

## Site header

The header shows the mark followed by the site name "Prism" (the authored nav link text, set uppercase, weight 700, 20 px, -0.03em tracking). The name is live text in the page, not part of the logo files; the lockup SVGs still say `RAJ`.

## Motion

None on the mark. The header keeps its existing hover lift (`mark-step`, 2 px, `steps(5)`), disabled under `prefers-reduced-motion`.

## Misuse

- No outline, shadow, gradient or glow on the mark itself (the thin outline on the board is a presentation device).
- Do not swap the two tones (red stem), recolour the mark, close the notch, or stretch or rotate the symbol.
- Do not set the wordmark in a font.
- Do not use a rounded tile on the web (the app-icon tile is for stores).

## Open items

- Trademark and similarity search not done. The construction is close in spirit to the supplied template (a P with a notch and quarter-disc foot); an R version is a different letter, but have a professional check before commercial use.
- Print colour values not defined.
- The favicon is the master scaled down, not a hand-drawn small cut; at 16 px the notch and the leg gap are soft.
- The board credit line uses a system mono font and is not part of the logo.
- The wordmark is `RAJ` while the site and nav are still named "Prism" (DA nav text, page titles, `prism-*` filenames). The nav text is the header mark's hidden accessible name. Decide whether to rename.
- The theme test is still titled "neon dark mark"; the assertion is unchanged and passes.
