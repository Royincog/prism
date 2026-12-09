/**
 * Pixel field — a 9px hairline grid with a living colour field painted into its cells.
 * Ported from the field on craft.wild.as: clustered ambient noise, cursor heat that fades fast,
 * and copy blocks kept clear. Pointer effects (trail, arrow, Pac-Man, shockwaves) come from the
 * shared engine in scripts/pixel-trail.js, which this field reads and paints on top of itself.
 * The grid is aligned to the document so it lines up with the page background grid.
 */

import { CELL, bandColor, trail } from '../../scripts/pixel-trail.js';
import { pixelPalette, onThemeChange } from '../../scripts/theme.js';

const INTRO_SECONDS = 1.6;

const hash = (c, r, seed) => {
  const n = Math.sin(c * 127.1 + r * 311.7 + seed * 0.13) * 43758.5453;
  return n - Math.floor(n);
};

export default function initPixelField(hero) {
  const canvas = document.createElement('canvas');
  canvas.className = 'hero-field';
  canvas.setAttribute('aria-hidden', 'true');
  hero.prepend(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  // The field animates regardless of prefers-reduced-motion, by design (see DESIGN.md §6).
  const seed = Math.random() * 1000;

  let W = 0;
  let H = 0;
  let cols = 0;
  let rows = 0;
  let safes = [];
  let docTop = 0;
  let lineColor = '#f3f3f3';
  let palette = pixelPalette();
  let t = 0;
  let visible = true;
  let raf = 0;
  let last = 0;

  const measureSafes = () => {
    const hb = hero.getBoundingClientRect();
    docTop = hb.top + window.scrollY;
    safes = [...hero.querySelectorAll('.hero-lower > *')].map((el) => {
      const r = el.getBoundingClientRect();
      return [
        r.left - hb.left - CELL,
        r.top - hb.top - CELL,
        r.right - hb.left + CELL,
        r.bottom - hb.top + CELL,
        CELL * 2,
      ];
    }).filter((s) => s[2] - s[0] > 1);
  };

  const readGrid = () => {
    lineColor = getComputedStyle(hero).getPropertyValue('--grid-line').trim() || '#f3f3f3';
  };

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth;
    H = hero.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / CELL) + 1;
    rows = Math.ceil(H / CELL) + 2;
    readGrid();
    measureSafes();
  };

  // rows are anchored to the document grid, so shift by the hero's offset
  const rowOffset = () => -(docTop % CELL);

  const smooth = (nx0, ny0, tt) => {
    const nx = nx0 + Math.sin(ny0 * 5 + tt * 0.5 + seed) * 0.05;
    const ny = ny0 + Math.cos(nx0 * 5 - tt * 0.4) * 0.05;
    const v = Math.sin(nx * 5.6 + seed * 1.3 + tt * 0.3)
      * Math.cos(ny * 4.7 - seed * 0.7 + tt * 0.22)
      + Math.sin((nx * 1.4 + ny * 1.7) * 4.1 - seed + tt * 0.16)
      + Math.sin(ny * 9 + seed * 2.1 + nx * 3) * 0.5
      + Math.sin(nx * 13 - seed * 1.7) * 0.28;
    return 0.5 + 0.5 * (v / 2.55);
  };

  // low-frequency blobs so pixels cluster in areas instead of scattering as singles
  const region = (nx, ny, tt) => 0.5 + 0.5 * Math.sin(nx * 2.1 + tt * 0.12 + seed * 0.7)
    * Math.cos(ny * 1.8 - tt * 0.09 + seed * 0.3);

  const drawGrid = () => {
    const off = rowOffset();
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += CELL) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
    for (let y = off; y <= H; y += CELL) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
    ctx.stroke();
  };

  const render = () => {
    const tt = t * 0.001;
    const intro = Math.min(1, tt / INTRO_SECONDS);

    // the shared pointer field is in viewport rows; map this canvas's rows onto it
    const hb = hero.getBoundingClientRect();
    docTop = Math.round(hb.top + window.scrollY);
    const off = rowOffset();
    const rowShift = Math.floor(docTop / CELL) - Math.floor(window.scrollY / CELL);
    const { heat: pointer, cols: pcols, rows: prows } = trail;

    ctx.save();
    ctx.clearRect(-40, -40, W + 80, H + 80);
    if (trail.shake > 0.01) {
      const amp = trail.shake * 20;
      ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
    }
    drawGrid();

    const s = CELL - 1;
    const fadeStart = H * 0.62;
    const fadeSpan = H * 0.38;
    for (let r = 0; r < rows; r += 1) {
      const y = r * CELL + off;
      const cy = y + CELL * 0.5;
      const ny = cy / H;
      for (let c = 0; c < cols; c += 1) {
        const cx = (c + 0.5) * CELL;
        const nx = cx / W;

        let safe = false;
        for (let i = 0; i < safes.length && !safe; i += 1) {
          const [x0, y0, x1, y1, fz] = safes[i];
          if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1) safe = true;
          else if (cx >= x0 - fz && cx <= x1 + fz && cy >= y0 - fz && cy <= y1 + fz
            && hash(c + 9.1, r + 4.7, seed) < 0.55) safe = true;
        }

        if (!safe) {
          const pr = r + rowShift;
          const inField = pointer.length && c < pcols && pr >= 0 && pr < prows;
          let v = inField ? pointer[pr * pcols + c] * 0.9 : 0;
          // ragged fade so the field thins out toward the bottom edge of the hero
          const waves = Math.sin(c * 0.5 + seed) + Math.sin(c * 0.21 - seed * 1.3);
          const ragged = Math.max(0, waves * 0.16
            + hash(Math.floor(c / 2) + 3.3, Math.floor(r / 4), seed) * 0.6 + 0.15);
          const depth = cy + ragged * H * 0.14;
          const thr = depth <= fadeStart ? 0 : Math.min(1, (depth - fadeStart) / fadeSpan);
          if (region(nx, ny, tt) > thr && hash(c * 1.7 + 11.3, r * 1.3 + 5.1, seed) < intro) {
            v += smooth(nx, ny, tt) + (hash(c, r, seed) - 0.5) * 0.12
              + Math.sin(c * 0.6 + r * 0.8 + tt * 1.7) * 0.045;
          }
          const col = bandColor(v, palette);
          if (col) {
            ctx.fillStyle = col;
            ctx.fillRect(c * CELL, y, s, s);
          }
        }
      }
    }
    ctx.restore();
  };

  const loop = (ts) => {
    const dt = last ? Math.min(ts - last, 64) : 16;
    last = ts;
    t += dt;
    if (visible) render();
    raf = requestAnimationFrame(loop);
  };

  size();
  const ro = new ResizeObserver(() => size());
  ro.observe(hero);
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  io.observe(hero);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(size);
  // re-measure once the stepped reveal has settled and after late layout shifts
  window.addEventListener('load', measureSafes);
  const settle = setTimeout(measureSafes, 1500);

  // the loop repaints every frame while visible, so new colours show up on the next one
  const offTheme = onThemeChange(() => {
    palette = pixelPalette();
    readGrid();
  });

  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    offTheme();
    clearTimeout(settle);
    ro.disconnect();
    io.disconnect();
    window.removeEventListener('load', measureSafes);
  };
}
