# DESIGN.md

Visual language and motion spec for the prism portfolio, extracted from https://craft.wild.as/ on 2026-12-08.

- Values come from computed styles and stylesheet rules read with Playwright at 1440x900 and 375x812.
- `[unverified]` means the value could not be read directly. Do not guess it.
- Only the visual system is reused. Do not copy reference text, images, logos or branding. All copy comes from the DA content.

## 1. Design character

- White paper, near-black ink, hairline rules.
- Uppercase display type with tight negative tracking.
- Monospace micro-labels.
- Square corners on buttons and cards, with a 26px radius token defined (see §2).
- Stepped (`steps(n)`) pixel-style motion on reveals, plus a few smooth `cubic-bezier(.16,1,.3,1)` motions for line growth and footer.
- Accent colors are rare: a blue hover state and a red/neon pair [usage unverified].

## 2. Tokens (paste into styles/styles.css `:root`)

```css
:root {
  /* color */
  --paper: #fff;
  --ink: #0a0a0a;
  --ink-2: #2a2a2a;            /* body copy on paper */
  --muted: #8b8b8b;            /* eyebrow labels, captions */
  --muted-2: #9a9a9a;          /* [usage unverified] */
  --line: rgba(10, 10, 10, .12);
  --line-2: rgba(10, 10, 10, .06);
  --hover-blue: #3b5bd9;       /* button / arrow hover background */
  --red: #e0492a;              /* [usage unverified] */
  --neon: #d8ff00;             /* [usage unverified] */
  --surface-soft: #fafafa;     /* [usage unverified] */
  --surface-rule: #ececec;     /* [usage unverified] */
  --case-navy: #1c2541;        /* [usage unverified] */
  --case-yellow: #f5c518;      /* [usage unverified] */
  --case-violet: #6c4cf1;      /* [usage unverified] */
  --ink-a80: rgba(10, 10, 10, .8);
  --ink-a52: rgba(10, 10, 10, .52);
  --ink-a45: rgba(10, 10, 10, .45);   /* control border on hover */
  --ink-a28: rgba(10, 10, 10, .28);
  --ink-a16: rgba(10, 10, 10, .16);
  --ink-a14: rgba(10, 10, 10, .14);   /* shadow color */
  --paper-a86: rgba(255, 255, 255, .86);
  --paper-a82: rgba(255, 255, 255, .82);
  --paper-a50: rgba(255, 255, 255, .5);

  /* type */
  --font-display: Sneak, "Helvetica Neue", Helvetica, Arial, sans-serif;
  --font-body: var(--font-display);
  --font-mono: "SFMono-Regular", ui-monospace, Menlo, Consolas, monospace;
  --fs-h1: 74.88px;     /* mobile 32px */
  --fs-h2: 46px;        /* mobile 26px */
  --fs-lead: 20px;      /* hero tagline, uppercase */
  --fs-card-title: 30px;
  --fs-body-lg: 16.56px;
  --fs-body: 16px;
  --fs-card-body: 14.5px;
  --fs-small: 14px;
  --fs-small-2: 13.5px;
  --fs-caption: 13px;
  --fs-btn: 15px;
  --fs-mono-link: 11px;
  --fs-mono-label: 10px;
  --lh-h1: .92;         /* 68.89px / 74.88px */
  --lh-h2: 1.06;        /* 48.76px / 46px */
  --lh-card-title: 1.5; /* 45px / 30px */
  --lh-body-lg: 1.62;   /* 26.83px / 16.56px */
  --lh-body: 1.5;
  --lh-card-body: 1.5;
  --ls-h1: -.035em;     /* -2.62px at 74.88px */
  --ls-h2: -.02em;      /* -0.92px at 46px */
  --ls-lead: -.01em;    /* -0.2px at 20px */
  --ls-card-title: -.02em; /* -0.6px at 30px */
  --ls-btn: -.01em;     /* -0.15px at 15px */
  --ls-mono-label: .18em;  /* 1.8px at 10px */
  --ls-mono-link: .13em;   /* 1.43px at 11px */
  --fw-regular: 400;
  --fw-medium: 500;

  /* layout / spacing */
  --cell: 14px;                 /* base spacing unit */
  --gutter: 56px;               /* section side padding, desktop */
  --maxw: 1176px;
  --readw: 34ch;
  --section-pad-y: 98px;        /* 7 cells */
  --section-pad-y-ed: 126px;    /* 9 cells, editorial sections */
  --section-pad-y-cta: 168px;   /* 12 cells */
  --radius: 26px;               /* token declared by reference; usage [unverified] */
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --shadow-control: 0 2px 12px rgba(10, 10, 10, .14);

  /* motion */
  --ease-out-expo: cubic-bezier(.16, 1, .3, 1);
  --ease-out-soft: cubic-bezier(.22, 1, .36, 1);
  --ease-bounce: cubic-bezier(.3, 1.5, .5, 1);
  --step-reveal: steps(6);
  --dur-fast: .15s;
  --dur-ui: .2s;
  --dur-base: .3s;
  --dur-slow: .5s;
  --dur-reveal: .8s;
  --dur-hero: .9s;
}

@media (max-width: 680px) {
  :root {
    --gutter: 28px;
    --fs-h1: 32px;
    --fs-h2: 26px;
    --section-pad-y: 56px;   /* measured on .caro; .intro/.proc/.cta stay 98px */
  }
}
```

Mobile values were measured at 375px. The `.ed` section keeps 126px padding at 375px.

The reference page loads Sneak (weights 400 and 500 loaded, 300 declared but never loaded). It is a custom face, and its licence and source are [unverified]. Use the fallback stack until the user supplies a font. Do not embed a font without asking.

## 3. Typography scale

| Role | Family | Size (1440 / 375) | Weight | Line-height | Letter-spacing | Case | Color |
|---|---|---|---|---|---|---|---|
| H1 hero | display | 74.88px / 32px | 400 | 68.89px / 29.44px | -2.62px / -1.12px | upper | ink |
| Hero tagline | display | 20px / [unverified] | 400 | 23.6px | -0.2px | upper | ink |
| Hero sub copy | display | 13px | 400 | 18.85px | normal | none | ink |
| Intro statement | display | 46px / 26px | 400 | 48.76px / 27.56px | -0.92px / -0.52px | none | ink |
| H2 | display | 46px / 26px | 400 | 48.76px (47.84px in `.proc`) / 27.56px | -0.92px / -0.52px | none | ink |
| Card title | display | 30px | 500 | 45px | -0.6px | none | ink |
| Card body | display | 14.5px | 400 | 21.75px | normal | none | ink-2 |
| Editorial body | display | 16.56px | 400 | 26.83px | normal | none | ink-2 |
| Editorial small | display | 14px | 400 | 22.68px | normal | none | ink-2 or muted |
| Process step body | display | 13.5px | 400 | 20.25px | normal | none | ink-2 |
| Eyebrow label | mono | 10px | 400 | 16.2px | 1.8px | upper | muted |
| Mono link | mono | 11px | 400 | 16.5px | 1.43px | upper | ink |
| Control button | mono | 10px | 400 | 15px | normal | none | ink or paper |
| Button | display | 15px | 400 | 22.5px | -0.15px | none | paper on ink |

## 4. Layout and grid

- Section horizontal padding is `--gutter` (56px desktop, 28px at 375px).
- Content max width is `--maxw` 1176px. A 34ch reading measure (`--readw`) is declared for prose.
- Vertical rhythm uses multiples of the 14px cell: 98px, 126px, 168px.
- The page is a single column of full-bleed sections. Each editorial section is wrapped in a `.sheet` container.
- The internal column grid of `.ed`, `.proc` and `.cta` is [unverified] (`grid-template-columns` was not read at 1440px). Use a two-column split (label/heading left, copy right) as a starting point and confirm against screenshots.
- Hero is exactly the viewport height (900px at 1440x900, 812px at 375x812).
- Measured page height is 7658px at 1440 and 8342px at 375.

### Breakpoints found in the stylesheet

`max-width: 680px`, `max-width: 720px`, `min-width: 560px`, `min-width: 840px`, `min-width: 860px`, `min-width: 880px`, `min-width: 900px`, `(hover: hover)`, `(hover: hover) and (pointer: fine)`, `(prefers-reduced-motion: reduce)`.

Which rules each breakpoint changes is only partly verified. Confirmed:
- 900px+ enables the hero vertical rule (`.hcol::before`).
- 680px and below applies the mobile type and gutter values above.

Recommended for the build: mobile-first with 680px and 900px as the two main breakpoints.

## 5. Section map and block mapping

Order and measured heights at 1440px:

| # | Reference section | Class / id | Height | Layout | EDS target |
|---|---|---|---|---|---|
| 1 | Hero: two-line uppercase H1, uppercase tagline, small sub copy, scroll cue | `.hero#hero` | 900 | Full viewport, left-aligned, hairline rules | `hero` block (modify existing) |
| 2 | Intro statement, one large sentence | `.intro` | 247 | 98px 56px 0 padding | Default content (H2 or paragraph) in a section with style `intro` |
| 3 | Work carousel: draggable track of case-study slides, arrow buttons, hover reveals "View case study" | `.caro#work` | 817 | Horizontal track, `cursor:grab` | `cards` block (carousel variant) or new `carousel` block |
| 4 | Origin: eyebrow label, H2, two body paragraphs, small muted note | `.ed#origin` | 493 | Editorial 126px 56px | Default content in a section with style `editorial` |
| 5 | Shift: eyebrow, H2, paragraphs, two small paragraphs | `.ed#shift` | 795 | Editorial | Default content, section style `editorial` |
| 6 | Process: H2, intro, four numbered steps with pixel donut graphics | `.proc#process` | 971 | Four steps | `columns` block or new `steps` block |
| 7 | Protocol intro: eyebrow, H2 | `.ed#protocol` | 344 | Editorial (126px 56px 35px) | Default content, section style `editorial` |
| 8 | Protocol parts: numbered items "01 Brand Truth" | `.proc.bcp-parts#protocol-parts` | 620 | Numbered list in grid | `columns` or `steps` block |
| 9 | Levels of AI: eyebrow, H2, copy | `.ed#ai` | 776 | Editorial | Default content, section style `editorial` |
| 10 | Lab: carousel of items with H2 | `.caro#lab` | 1087 | Carousel | `cards` or `carousel` block |
| 11 | Contact: H2, copy, links with animated underline, black CTA button | `.cta#contact` | 701 | 168px 56px | Default content plus button; section style `cta` |
| 12 | Footer: game teaser (interactive Tetris) | `footer` | 126 (expands) | Collapsible height | `footer` block (modify existing). The Tetris game is NOT reproduced; only the height-expand motion is reusable. |

Not mapped: the top-right size controls `L / M / S` (`.pxctl`), the logo spin, the smiley jump and the Tetris footer. These are reference-specific toys, not portfolio requirements. Confirm before building any of them.

## 6. Animation catalog

No animation library was found: `gsap`, `lenis`, `THREE` and `ScrollTrigger` are all absent. Everything is CSS keyframes and transitions plus small inline scripts. The scroll trigger that adds the reveal state is [unverified]; probably IntersectionObserver, but the inline script was not read.

| Name | Trigger | Duration | Easing | Delay | Values |
|---|---|---|---|---|---|
| `heroLine` | Load | .95s | `steps(6)` | 0s | Each hero line `span`: `translateY(115%)` to `translateY(0)`, `animation-fill-mode: both`. Lines are masked by an `overflow:hidden` parent [mask unverified]. |
| `heroIn` (tagline) | Load | .9s | `steps(6)` | .58s | `opacity 0`, `translateY(14px)` to `opacity 1`, `none` |
| `heroIn` (hero foot image) | Load | .9s | `steps(6)` | .78s | Same keyframe, on `.hfoot img`. Reference uses an image; this build has none. Apply it to the sub-copy instead. |
| `lineGrowX` | Load | .9s | `--ease-out-expo` | .5s | `.hhead::after` hairline: `scaleX(0)` to `scaleX(1)` (start value assumed 0 [unverified]) |
| `lineGrowY` | Load, 900px+ only | .85s | `--ease-out-expo` | .42s | `.hcol::before` vertical rule: `scaleY(0)` to `scaleY(1)` (start value assumed 0 [unverified]) |
| `.reveal` | Scroll into view [trigger unverified] | .8s | `steps(6)` | none found | `transform` transition. Offset value [unverified]; reuse the 14px of `heroIn`. |
| Intro line reveal | Scroll [unverified] | .85s | `steps(6)` | none found | `.intro .lead .ln > span` transform transition (same mask-and-slide as the hero) |
| Case hover CTA | Hover on `.slide.cs` | .5s | `steps(4)` | 0 | `.reveal-cta` slides to `translateY(0)`. Resting offset [unverified]. |
| Case hover icon | Hover on `.slide.cs` | .5s | `steps(5)` | 0 | `.rc-i` slides to `translateY(0)` |
| Link underline | Hover on `.cta .meta a` | .45s | `--ease-out-expo` | 0 | `background-size` grows to `100% 3px` |
| Button hover | Hover | .2s | linear (default) | 0 | Background goes to `--hover-blue`. `.btn:hover` also `translateY(-2px)` |
| Arrow hover | Hover | .2s | linear | 0 | `.sl-arrow` background to `--hover-blue`; opacity transition .25s |
| Step dim | Hover on `.donuts` | .3s | linear | 0 | Sibling steps to opacity .45, hovered step to 1 |
| Step line | Hover on `.step` | .25s | `steps(3)` | 0 | `.pxline` opacity to 1 |
| Donut | [trigger unverified] | .4s | `--ease-out-soft` | 0 | `.donut` transform [value unverified] |
| Footer expand | Click on footer | .55s | `--ease-out-expo` | 0 | `footer` height transition |
| Back-to-top | [trigger unverified] | .4s | `--ease-out-expo` | 0 | `.toplink` transform; border color .2s |
| Control states | Hover | .15s | linear | 0 | `.pxctl button` border to `--ink-a45` |
| `wSpin` | Hover on logo | .9s | `steps(18)` | 0 | `rotateY(0)` to `rotateY(360deg)` |
| `smJump` | Interaction [unverified] | .62s | `--ease-bounce` | 0 | translateY 0, -18px at 28%, 0 at 52%, -7px at 68%, 0 |
| `smHeart` | After `smJump` | 1s | `ease-out`, forwards | 0 | opacity 0 to 1 (14%) to 0; translate(-50%, 0) scale(.5) to translate(-50%, -72px) scale(1.1) |
| `ttOver` | Game over | .3s | ease | 0 | opacity 0 to 1 |

Skip `wSpin`, `smJump`, `smHeart` and `ttOver` unless requested. They belong to the reference's playful extras.

### Reduced-motion fallback (required for every animation)

**Owner exception (2026-12-09):** the hero pixel field is deliberately uniform for every visitor, like the reference (whose hero canvas never checks the preference). The field (`blocks/hero/pixel-field.js`) and the pointer effects (`scripts/pixel-trail.js`) ignore `prefers-reduced-motion`, and the blanket reduce rule below excludes `.hero`. This keeps the field identical in every Chrome regardless of the OS "animation effects" setting (Windows turns it off for battery saver, remote sessions and some accessibility profiles). The hero entrance (stepped line reveal, `heroIn`, hairlines) still follows the preference: with reduce, `hero.css` shows the settled hero immediately, as the reference does. Everything else on the page, including scroll reveals, the blog carousel and hover motion, also follows the preference as described below. Revisit this if motion sensitivity becomes a concern; the fix is to restore the `reduced` checks in `pixel-field.js` and `pixel-trail.js`.

The reference defines a reduced-motion rule only for the hero lines, the hero tagline and image, the hero lines' hairline, `.hcol::before`, the logo spin and the scroll cue. These were not found for hover transitions, `.reveal`, the carousel or the footer. The portfolio must cover all of them:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation: none !important;
    transition-duration: 0.01ms !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
  /* Hidden-until-revealed content must be visible with no motion */
  .hero h1 span,
  .hero .tagline,
  .reveal,
  [data-reveal] {
    opacity: 1;
    transform: none;
  }
  /* Hairlines render at full size */
  .hero::after,
  .hero::before { transform: none; }
}
```

Rule for blocks: every block that hides content before an animation (opacity 0 or offset transform) must declare its final state under `prefers-reduced-motion: reduce`. Wrap initial hidden states in `@media (prefers-reduced-motion: no-preference)` so content is visible with CSS or JS off.

Hover-only motion is wrapped in `@media (hover: hover) and (pointer: fine)`, the same condition the reference uses.

## 7. Interaction states

| Element | Hover | Focus | Cursor |
|---|---|---|---|
| Buttons (`.btn`, `.ctabtn`) | bg `--hover-blue`; `.btn` also `translateY(-2px)` | none declared in reference | default [unverified] |
| Control buttons | border `--ink-a45` | none declared | pointer |
| Carousel track | n/a | n/a | grab; grabbing while dragging |
| Case slide | reveals CTA (see §6) | none declared | pointer |
| Carousel arrows | bg `--hover-blue` | none declared | pointer |
| Contact links | underline grows | none declared | default [unverified] |
| Footer links | color to `--ink` | none declared | pointer on footer |
| Process steps | siblings dim | none declared | `none` (custom cursor) |

The reference declares no `:focus` or `:focus-visible` rules. That is an accessibility gap, not a design to copy. Build:

```css
:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
```

Use a white outline on dark backgrounds.

Shadows: only one was found, `0 2px 12px rgba(10,10,10,.14)`, on the game pad buttons. Cards and buttons are otherwise flat. Borders use `--line` and `--line-2` hairlines.

## 8. Responsive rules

- Below 680px: gutter 28px; H1 32px with 29.44px line-height; H2 and intro text 26px with 27.56px line-height; the carousel section drops from 98px to 56px vertical padding; hero stays one viewport tall.
- Slides measure 338px wide at 375px (about 90% of the viewport), with 26px bottom padding.
- Process steps measure 153px wide at 375px, so they sit two across.
- Buttons: 15px, padding 16px 36px, height 55px, at all sizes.
- 900px and up: enable the hero vertical rule.
- No horizontal scroll at 375px (`scrollWidth` is 375).
- Touch devices: no hover reveals. Slide CTAs must be visible without hover under `(hover: none)`. [Reference behavior unverified.]

## 9. Accessibility notes

- Contrast of `--muted` (#8b8b8b) on white is about 3.4:1. It fails WCAG AA for 10px and 14px text. Use it only for decorative labels, or darken to `#6b6b6b` or darker for real content. Flag any deviation.
- `--ink-2` (#2a2a2a) on white is well above AA.
- Keep the visible H1 as real text. Per-line spans for animation must not break the accessible name, so keep the whole heading in one element and put `aria-label` on it if lines are split.
- Carousels need keyboard operation (arrow buttons focusable, native scroll fallback) and must not trap focus.
- Every animation follows the reduced-motion rule in §6.

## 10. Unverified items (summary)

- Usage of `--red`, `--neon`, `--muted-2`, `--surface-soft`, `--surface-rule`, `--case-navy`, `--case-yellow`, `--case-violet`, and where `--radius` (26px) is applied.
- Internal column grid of `.ed`, `.proc`, `.cta`.
- Scroll trigger and offset values for `.reveal`, intro line reveal, `.donut`, `.toplink`.
- Hero tagline size at 375px; `lineGrowX/Y` start values; resting offsets of the case-slide hover CTA.
- Cursor on buttons and contact links.
- Behavior of rules inside each breakpoint other than 680px and 900px.
- Sneak font source and licence.
- 1440px full-page screenshot was not saved (the `/tmp` path was rejected by the MCP). A 375px screenshot is at `.playwright-mcp/ref-375.png`. Computed values for 1440px were read directly.

## 11. Build notes (as implemented)

- Tokens live in `styles/styles.css` (DESIGN.md names) and `styles/base.css` (legacy names remapped to the same palette, so existing blocks inherit it).
- `--radius` in `base.css` is `0`. The reference's 26px token has no verified usage, and buttons and cards are square.
- Body-level muted text uses `--muted-foreground: #6b6b6b` for AA contrast. The `#8b8b8b` value is `--muted-label`, used only for mono eyebrow labels.
- `blocks/hero` no longer uses the shader canvas. It uses the stepped `heroLine`, `heroIn` and `lineGrowX/Y` animations.
- Logo: "Burst R", a pixel R with a dithered pink/blush burst opening from the corner (green `#165823` stem and outer dots, pink `#FF788D`, blush `#FFDADA`; no outline), built on a 14x14 square-pixel grid like the hero pixel field; lockups set `RAJ` in pixel letters at the same pixel size. Files in `icons/` and the repo root, full kit and rules in `brand/BRAND.md`. The header shows the mark at 42px (3px pixels); the nav link text is visually hidden but remains the accessible name. Below 28px the plain-R small cut is used. Its hover is the only logo motion (`steps(5)`, reduced-motion safe). The reference's `wSpin` logo spin is still not used.
- The hero pixel field, the blog hero pixel scenes and the cursor trail ignore `prefers-reduced-motion` by owner decision (see the exception in §6); the hero entrance and all other motion still respect it.
- Scroll reveal is `initReveal` in `scripts/scripts.js` and the `.reveal` rules in `styles/portfolio.css`. Content already in view is never hidden.
