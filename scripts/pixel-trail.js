/**
 * Pixel pointer engine — the cursor effect from craft.wild.as, site-wide.
 *
 * One heat field on the page's 9px grid is fed by the pointer and painted on a fixed canvas
 * behind the content. The hero reads the same field (see `trail`) and paints it over its own
 * ambient colour field, so the two never disagree. Effects:
 *  - moving: a short-lived blob trail (full size over the hero, half size below it)
 *  - near a headline: the blob becomes an arrow that points at it
 *  - idle: the blob becomes a Pac-Man that eats a row of pellets across the screen
 *  - hold the button: a blob charges, release fires a shockwave and shakes the field
 *  - double click: an instant shockwave
 *  - below the hero, shockwave cells hold at full heat and then dissolve
 */

import { LIGHT_PX, pixelPalette, onThemeChange } from './theme.js';

export const CELL = 9;
export const BRUSH = 10;

// heat thresholds, lowest band first; band i is painted with palette[i] (CSS --px-1..--px-4)
export const BAND_MINS = [0.30, 0.46, 0.62, 0.78];

export function bandColor(v, palette = LIGHT_PX) {
  for (let i = BAND_MINS.length - 1; i >= 0; i -= 1) {
    if (v >= BAND_MINS[i]) return palette[i];
  }
  return null;
}

/** Shared field state. The hero reads `heat` (viewport rows) and `shake` every frame. */
export const trail = {
  heat: new Float32Array(0),
  cols: 0,
  rows: 0,
  shake: 0,
};

const IDLE_PAC = 1.5; // seconds without movement before the blob becomes a Pac-Man
const IDLE_ARROW = 2.4; // seconds an arrow keeps pointing before the Pac-Man takes over
const NEAR_HEADLINE = 150; // px band around a headline that triggers the arrow
const CHARGE_SECONDS = 2.2;

const hash = (c, r) => {
  const n = Math.sin(c * 127.1 + r * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

export default function initPixelTrail() {
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  // runs regardless of prefers-reduced-motion: the hero pixel field is the same in every browser
  if (!fine) return () => {};

  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-trail';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.prepend(canvas);
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  let W = 0;
  let H = 0;
  let cols = 0;
  let rows = 0;
  let { heat } = trail;
  let palette = pixelPalette();
  const offTheme = onThemeChange(() => { palette = pixelPalette(); });
  let dis = new Float32Array(0);
  const waves = [];
  let raf = 0;
  let last = 0;
  let t = 0;

  // pointer
  let hov = false;
  let mx = -1;
  let my = -1;
  let pmx = -1;
  let pmy = -1;
  let lastMove = 0;

  // hold to charge
  let charging = false;
  let chT0 = 0;
  let chx = 0;
  let chy = 0;

  const pac = {
    on: false, x: 0, y: 0, dir: 1, start: 0, age: 0,
  };

  const now = () => performance.now() / 1000;

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cols = Math.ceil(W / CELL) + 1;
    rows = Math.ceil(H / CELL) + 2;
    heat = new Float32Array(cols * rows);
    dis = new Float32Array(cols * rows);
    trail.heat = heat;
    trail.cols = cols;
    trail.rows = rows;
  };

  // rows are anchored to the document grid, so shift by the scroll position
  const rowOffset = () => -(window.scrollY % CELL);

  const deposit = (x, y, amt, sig) => {
    const cc = x / CELL;
    const cr = (y - rowOffset()) / CELL;
    const rad = Math.ceil(sig * 1.6);
    const inv = 1 / (2 * sig * sig * 0.18);
    const r0 = Math.max(0, Math.floor(cr) - rad);
    const r1 = Math.min(rows - 1, Math.floor(cr) + rad);
    const c0 = Math.max(0, Math.floor(cc) - rad);
    const c1 = Math.min(cols - 1, Math.floor(cc) + rad);
    for (let r = r0; r <= r1; r += 1) {
      for (let c = c0; c <= c1; c += 1) {
        const dx = c + 0.5 - cc;
        const dy = r + 0.5 - cr;
        const w = Math.exp(-(dx * dx + dy * dy) * inv);
        if (w >= 0.02) {
          const id = r * cols + c;
          heat[id] = Math.min(1, heat[id] + amt * w);
        }
      }
    }
  };

  // stamp along the path so a fast flick stays continuous
  const follow = (x, y, sig) => {
    if (pmx < 0) { pmx = x; pmy = y; }
    const dx = x - pmx;
    const dy = y - pmy;
    const steps = Math.max(1, Math.min(48, Math.round(Math.hypot(dx, dy) / (CELL * 0.8))));
    for (let s = 1; s <= steps; s += 1) {
      const f = s / steps;
      deposit(pmx + dx * f, pmy + dy * f, 0.16, sig);
    }
    pmx = x;
    pmy = y;
  };

  const setCell = (c, r, val) => {
    if (c >= 0 && r >= 0 && c < cols && r < rows) {
      const id = r * cols + c;
      if (val > heat[id]) heat[id] = val;
    }
  };

  const pacman = (cx, cy, rad, ang, mouth, val) => {
    const off = rowOffset();
    const c0 = Math.floor((cx - rad) / CELL);
    const c1 = Math.ceil((cx + rad) / CELL);
    const r0 = Math.floor((cy - rad - off) / CELL);
    const r1 = Math.ceil((cy + rad - off) / CELL);
    for (let r = r0; r <= r1; r += 1) {
      for (let c = c0; c <= c1; c += 1) {
        const dx = (c + 0.5) * CELL - cx;
        const dy = (r + 0.5) * CELL + off - cy;
        if (dx * dx + dy * dy <= rad * rad) {
          const turn = 2 * Math.PI;
          const diff = (((Math.atan2(dy, dx) - ang) % turn) + 3 * Math.PI) % turn;
          if (Math.abs(diff - Math.PI) >= mouth) {
            setCell(c, r, val + 0.03 * Math.sin(c * 0.7 + r * 0.7 - t * 0.01));
          }
        }
      }
    }
  };

  // idle: the blob becomes a Pac-Man, heads off in a straight line eating a row of pellets
  const wander = () => {
    const rad = BRUSH * 3.4;
    if (!pac.on) {
      pac.on = true;
      pac.dir = mx < W * 0.5 ? 1 : -1;
      pac.x = mx;
      pac.y = my;
      pac.start = mx;
      pac.age = 0;
    }
    pac.age += 1;
    pac.x += pac.dir * 2.6;
    if (pac.x > W + rad + 12 || pac.x < -rad - 12) {
      pac.dir = Math.random() < 0.5 ? 1 : -1;
      pac.y = 70 + Math.random() * Math.max(10, H - 140);
      pac.x = pac.dir > 0 ? -rad : W + rad;
      pac.start = pac.x;
      pac.age = 0;
    }
    const pr = Math.round((pac.y - rowOffset()) / CELL);
    for (let k = 1; k <= 80; k += 1) {
      const px = pac.start + pac.dir * rad * k;
      if (px >= -20 && px <= W + 20 && pac.dir * (px - pac.x) > rad * 0.7) {
        setCell(Math.round(px / CELL), pr, 0.72);
      }
    }
    const mouth = 0.05 + 0.6 * Math.abs(Math.sin(pac.age * 0.16));
    pacman(pac.x, pac.y, rad, pac.dir > 0 ? 0 : Math.PI, mouth, 0.72);
  };

  // a crisp arrow that rotates to point at the headline, with a pulse running toward the tip
  const pointArrow = (x, y, ang, tt) => {
    const len = BRUSH * 8.5;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const tipx = x + ca * len;
    const tipy = y + sa * len;
    const pulse = (tt * 0.9) % 1;
    const steps = Math.max(16, Math.round(len / (CELL * 0.5)));
    for (let i = 0; i <= steps; i += 1) {
      const f = i / steps;
      const hi = Math.exp(-(((f - pulse) * 3) ** 2));
      deposit(x + ca * len * f, y + sa * len * f, 0.5 + 0.46 * hi, 0.95);
    }
    const head = BRUSH * 3.4;
    const bsteps = Math.max(8, Math.round(head / (CELL * 0.5)));
    [-1, 1].forEach((side) => {
      const ba = ang + Math.PI + side * 0.62;
      for (let j = 0; j <= bsteps; j += 1) {
        const g = j / bsteps;
        deposit(tipx + Math.cos(ba) * head * g, tipy + Math.sin(ba) * head * g, 0.72, 0.95);
      }
    });
  };

  // nearest headline within a band around the cursor -> where the arrow should point
  const nearHeadline = (x, y) => {
    let best = null;
    let bd = Infinity;
    document.querySelectorAll('main h1, main h2').forEach((el) => {
      const r = el.getBoundingClientRect();
      const inView = r.width >= 2 && r.bottom > -40 && r.top < H + 40;
      const near = x >= r.left - NEAR_HEADLINE && x <= r.right + NEAR_HEADLINE
        && y >= r.top - NEAR_HEADLINE && y <= r.bottom + NEAR_HEADLINE;
      if (inView && near) {
        const cx = r.left + r.width / 2;
        const cy = r.top + r.height / 2;
        const d = Math.hypot(x - cx, y - cy);
        if (d < bd) { bd = d; best = { x: cx, y: cy }; }
      }
    });
    return best;
  };

  const fireWave = (x, y, pow) => {
    waves.push({
      x, y, t0: now(), pow,
    });
  };

  const release = () => {
    if (charging) {
      charging = false;
      const ch = Math.min((now() - chT0) / CHARGE_SECONDS, 1);
      fireWave(chx, chy, 0.35 + ch * 2.1);
      deposit(chx, chy, 1, BRUSH * (2.5 + ch * 18));
      trail.shake = 0.45 + ch * 1.9;
    }
  };

  const paintWave = (wv, age, heroBottom, off) => {
    const radius = age * Math.hypot(W, H) * 1.7;
    const sig = CELL * 5.5 * wv.pow;
    const amp = Math.max(0, 1 - age / 1.5) * 1.2 * wv.pow;
    const inv = 1 / (2 * sig * sig);
    for (let r = 0; r < rows; r += 1) {
      const cy = (r + 0.5) * CELL + off;
      for (let c = 0; c < cols; c += 1) {
        const dd = Math.hypot((c + 0.5) * CELL - wv.x, cy - wv.y);
        const g = amp * Math.exp(-((dd - radius) ** 2) * inv);
        if (g > 0.02) {
          const id = r * cols + c;
          if (g > heat[id]) heat[id] = g;
          if (cy > heroBottom && g > 0.25 && dis[id] === 0) dis[id] = 0.45 + hash(c, r) * 0.7;
        }
      }
    }
  };

  const stepWaves = (ns, heroBottom, off) => {
    for (let wi = waves.length - 1; wi >= 0; wi -= 1) {
      const age = ns - waves[wi].t0;
      if (age > 1.5) waves.splice(wi, 1);
      else paintWave(waves[wi], age, heroBottom, off);
    }
  };

  // one cell's decay; below the hero, shockwave cells hold at full heat, then dissolve
  const decayCell = (id, below, scale, k) => {
    if (dis[id] > 0 && below) {
      dis[id] -= 0.007 * scale;
      if (dis[id] <= 0) {
        dis[id] = 0;
        heat[id] = 0;
      } else if (dis[id] < 0.3) {
        heat[id] *= 0.88;
      } else {
        heat[id] = Math.max(heat[id] * 0.95, 0.9);
      }
    } else {
      dis[id] = 0;
      heat[id] *= k;
      if (heat[id] < 0.003) heat[id] = 0;
    }
  };

  const decay = (scale, heroBottom, off) => {
    const k = 0.878 ** scale;
    let alive = false;
    for (let r = 0; r < rows; r += 1) {
      const below = r * CELL + off > heroBottom;
      for (let c = 0; c < cols; c += 1) {
        const id = r * cols + c;
        decayCell(id, below, scale, k);
        if (heat[id] > 0) alive = true;
      }
    }
    return alive;
  };

  // pointer effects: arrow near a headline, Pac-Man when idle, otherwise the trail
  const pointerStep = (ns, heroBottom) => {
    const idle = ns - lastMove;
    const target = nearHeadline(mx, my);
    if (target && idle < IDLE_ARROW) {
      pointArrow(mx, my, Math.atan2(target.y - my, target.x - mx), ns);
    } else if (target || idle > IDLE_PAC) {
      wander();
    } else {
      follow(mx, my, my > heroBottom ? BRUSH * 0.5 : BRUSH);
      return;
    }
    pmx = mx;
    pmy = my;
  };

  const paint = (off) => {
    ctx.save();
    ctx.clearRect(-40, -40, W + 80, H + 80);
    if (trail.shake > 0.01) {
      trail.shake *= 0.9;
      const amp = trail.shake * 20;
      ctx.translate((Math.random() - 0.5) * amp, (Math.random() - 0.5) * amp);
    } else {
      trail.shake = 0;
    }
    const s = CELL - 1;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const v = heat[r * cols + c];
        const col = v > 0 ? bandColor(v * 0.9, palette) : null;
        if (col) {
          ctx.fillStyle = col;
          ctx.fillRect(c * CELL, r * CELL + off, s, s);
        }
      }
    }
    ctx.restore();
  };

  const render = (dt) => {
    const ns = now();
    const off = rowOffset();
    const heroEl = document.querySelector('.hero');
    const heroBottom = heroEl ? heroEl.getBoundingClientRect().bottom : 0;
    const alive = decay(dt / 16.7, heroBottom, off);

    if (hov && mx >= 0) pointerStep(ns, heroBottom);
    if (charging) {
      const chg = Math.min((ns - chT0) / CHARGE_SECONDS, 1);
      deposit(chx, chy, 0.45 + chg * 0.5, BRUSH * (2 + chg * 8));
      trail.shake = Math.max(trail.shake, 0.12 + chg * 0.35);
    }
    stepWaves(ns, heroBottom, off);
    paint(off);

    return alive || hov || charging || waves.length > 0 || trail.shake > 0;
  };

  const loop = (ts) => {
    const dt = last ? Math.min(ts - last, 64) : 16;
    last = ts;
    t += dt;
    if (render(dt)) {
      raf = requestAnimationFrame(loop);
    } else {
      raf = 0;
      last = 0;
    }
  };

  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };

  // the reading panel of a blog page stays still: no trail, Pac-Man, charge or shockwave over it
  const calm = (el) => el.closest?.('.reading');

  const onMove = (e) => {
    if (calm(e.target)) {
      hov = false;
      pmx = -1;
      pac.on = false;
      return;
    }
    mx = e.clientX;
    my = e.clientY;
    hov = true;
    lastMove = now();
    pac.on = false;
    wake();
  };

  const onLeave = () => { hov = false; pmx = -1; pac.on = false; };

  const interactive = (el) => el.closest?.('a, button, input, textarea, select, header');

  const onDown = (e) => {
    if (!interactive(e.target) && !calm(e.target)) {
      charging = true;
      chT0 = now();
      chx = e.clientX;
      chy = e.clientY;
      wake();
    }
  };

  const onDouble = (e) => {
    if (!interactive(e.target) && !calm(e.target)) {
      fireWave(e.clientX, e.clientY, 2.8);
      deposit(e.clientX, e.clientY, 1, BRUSH * 22);
      trail.shake = 2.4;
      wake();
    }
  };

  size();
  window.addEventListener('resize', size);
  window.addEventListener('pointermove', onMove, { passive: true });
  window.addEventListener('pointerdown', onDown);
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);
  window.addEventListener('dblclick', onDouble);
  document.documentElement.addEventListener('pointerleave', onLeave);

  return () => {
    cancelAnimationFrame(raf);
    offTheme();
    window.removeEventListener('resize', size);
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerdown', onDown);
    window.removeEventListener('pointerup', release);
    window.removeEventListener('pointercancel', release);
    window.removeEventListener('dblclick', onDouble);
    document.documentElement.removeEventListener('pointerleave', onLeave);
    trail.heat = new Float32Array(0);
    canvas.remove();
  };
}
