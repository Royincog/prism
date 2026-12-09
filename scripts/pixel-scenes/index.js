/**
 * Pixel scenes — a small library for pixel animations over the 9px page grid (blog headers, etc).
 *
 * `mountScene(block, name)` prepends a canvas to `block`, draws the hairline grid, and runs the
 * named scene on top. The engine owns everything that is the same for every scene: canvas sizing
 * (devicePixelRatio capped at 2), the loop, pausing while off-screen or the tab is hidden,
 * prefers-reduced-motion (one static frame, no loop), and teardown.
 *
 * A scene is a module in this folder whose default export is a factory:
 *
 *   export default function createScene() {
 *     return {
 *       resize({ W, H }) {},                                  // block size in CSS px (optional)
 *       frame(ctx, { seconds, dt, still, line }) {},          // paint one frame
 *     };
 *   }
 *
 * `seconds` is time spent visible, `dt` the last step in ms, `still` is true for the single static
 * frame under reduced motion (paint the finished picture, no motion), `line` is a faint outline
 * colour.
 * Draw in CSS px on the 9px grid. To add a scene, create the file and register it below.
 */

import { CELL } from '../pixel-trail.js';
import { onThemeChange } from '../theme.js';

const SCENES = {
  'christmas-tree': () => import('./christmas-tree.js'),
};

export const sceneNames = () => Object.keys(SCENES);

/** @returns {() => void} teardown. Unknown scene names still draw the grid. */
export default function mountScene(block, name) {
  const canvas = document.createElement('canvas');
  canvas.className = 'pixel-scene';
  canvas.setAttribute('aria-hidden', 'true');
  block.prepend(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let scene = null;
  let dead = false;
  let W = 0;
  let H = 0;
  let gridColor = '#f3f3f3';
  let lineColor = 'rgb(10 10 10 / 12%)';
  let styleBlock = null;
  const cssCache = {};
  // cached CSS custom property lookup handed to scenes; refreshed by readStyle()
  const css = (prop) => {
    if (!(prop in cssCache) && styleBlock) {
      cssCache[prop] = getComputedStyle(styleBlock).getPropertyValue(prop).trim();
    }
    return cssCache[prop] || '';
  };
  let seconds = 0;
  let visible = true;
  let raf = 0;
  let last = 0;

  const drawGrid = () => {
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += CELL) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
    for (let y = 0; y <= H; y += CELL) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
    ctx.stroke();
  };

  const render = (dt) => {
    ctx.clearRect(0, 0, W, H);
    drawGrid();
    if (scene) {
      scene.frame(ctx, {
        seconds, dt, still: motion.matches, line: lineColor, css,
      });
    }
  };

  const running = () => scene && visible && !document.hidden && !motion.matches && !dead;

  const tick = (ts) => {
    raf = 0;
    if (!running()) { last = 0; return; }
    const dt = last ? Math.min(ts - last, 64) : 16;
    last = ts;
    seconds += dt / 1000;
    render(dt);
    raf = requestAnimationFrame(tick);
  };

  // start or stop the loop to match the current state; a stopped loop paints one frame
  const sync = () => {
    if (running()) {
      if (!raf) raf = requestAnimationFrame(tick);
      return;
    }
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    if (!dead) render(0);
  };

  const readStyle = () => {
    styleBlock = block;
    Object.keys(cssCache).forEach((k) => delete cssCache[k]);
    const style = getComputedStyle(block);
    gridColor = style.getPropertyValue('--grid-line').trim() || gridColor;
    lineColor = style.getPropertyValue('--line').trim() || lineColor;
  };

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = block.clientWidth;
    H = block.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    readStyle();
    if (scene && scene.resize) scene.resize({ W, H });
    sync();
  };

  size();
  const ro = new ResizeObserver(size);
  ro.observe(block);
  const io = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  io.observe(block);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', sync);
  // a stopped scene (still, hidden, off-screen) paints one frame, so a theme flip repaints it too
  const offTheme = onThemeChange(() => { readStyle(); sync(); });

  const load = SCENES[name];
  if (load) {
    load().then((m) => {
      if (dead) return;
      scene = m.default();
      if (scene.resize) scene.resize({ W, H });
      sync();
    }).catch(() => {});
  }

  return () => {
    dead = true;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener('visibilitychange', sync);
    motion.removeEventListener('change', sync);
    offTheme();
    canvas.remove();
  };
}
