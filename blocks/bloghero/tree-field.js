/**
 * Bloghero tree field — a 9px hairline grid with a pixel Christmas tree that grows in cell by
 * cell, then twinkles, with a few pixel snowflakes. Tree data and maths live in ./tree.js.
 * Unlike the homepage hero field, this honours prefers-reduced-motion: it paints one static,
 * fully built tree with no twinkle and no snow.
 */

import { CELL } from '../../scripts/pixel-trail.js';
import {
  treeCells,
  TREE_WIDTH,
  TREE_HEIGHT,
  isGrown,
  twinkle,
  snowflakes,
  stepSnow,
} from './tree.js';

const FOLIAGE = '#165823';
const TRUNK = '#7a4a2b';
const STAR = '#FF788D';
const SNOW = '#FFF2F2';
const ORNAMENTS = ['#FF788D', '#FFDADA', '#FFF2F2'];
const GROW_SECONDS = 3;
const SNOW_COUNT = 28;

const cells = treeCells();

export default function initTreeField(block) {
  const canvas = document.createElement('canvas');
  canvas.className = 'bloghero-field';
  canvas.setAttribute('aria-hidden', 'true');
  block.prepend(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const seed = Math.random() * 1000;
  let flakes = snowflakes(SNOW_COUNT, seed);

  let W = 0;
  let H = 0;
  let lineColor = '#f3f3f3';
  let edgeColor = 'rgb(10 10 10 / 12%)';
  let originX = 0;
  let originY = 0;
  let scale = 1;
  let t = 0;
  let visible = true;
  let raf = 0;
  let last = 0;

  const layout = () => {
    // below 900px the copy takes the top of the block and the tree stands underneath it
    const stacked = W < 900;
    // whole-grid multiples keep the tree on the page grid
    const share = stacked ? 0.5 : 0.6;
    scale = Math.max(1, Math.min(4, Math.floor((H * share) / (TREE_HEIGHT * CELL))));
    const treeW = TREE_WIDTH * CELL * scale;
    const treeH = TREE_HEIGHT * CELL * scale;
    const narrow = W < treeW + CELL * 2;
    let left = W - treeW - CELL * 8;
    if (stacked) left = (W - treeW) / 2;
    originX = Math.max(0, Math.round(left / CELL) * CELL);
    const top = stacked ? H - treeH - CELL * 2 : (H - treeH) / 2;
    originY = Math.max(0, Math.floor(top / CELL) * CELL);
    block.classList.toggle('bloghero-narrow', narrow);
  };

  const drawGrid = () => {
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += CELL) { ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); }
    for (let y = 0; y <= H; y += CELL) { ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); }
    ctx.stroke();
  };

  const drawTree = (seconds, still) => {
    const progress = still ? 1 : Math.min(1, seconds / GROW_SECONDS);
    const s = CELL * scale - 1;
    cells.forEach((cell) => {
      if (!isGrown(cell, progress)) return;
      let alpha = 1;
      let color = FOLIAGE;
      if (cell.kind === 'T') color = TRUNK;
      if (cell.kind === 'S') {
        color = STAR;
        if (!still) alpha = 0.85 + 0.15 * Math.sin((seconds / 1.6) * Math.PI * 2);
      }
      if (cell.kind === 'O') {
        color = ORNAMENTS[(cell.c + cell.r) % ORNAMENTS.length];
        if (!still) alpha = 0.35 + 0.65 * twinkle(cell, seconds);
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(originX + cell.c * CELL * scale, originY + cell.r * CELL * scale, s, s);
    });
    ctx.globalAlpha = 1;
  };

  const drawSnow = () => {
    const s = CELL - 1;
    ctx.strokeStyle = edgeColor;
    ctx.fillStyle = SNOW;
    flakes.forEach((f) => {
      const x = Math.floor((f.c * W) / CELL) * CELL;
      const y = Math.floor((f.r * H) / CELL) * CELL;
      ctx.fillRect(x, y, s, s);
      ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
    });
  };

  const render = () => {
    const still = motion.matches;
    ctx.clearRect(0, 0, W, H);
    drawGrid();
    drawTree(t / 1000, still);
    if (!still) drawSnow();
  };

  const size = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = block.clientWidth;
    H = block.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const style = getComputedStyle(block);
    lineColor = style.getPropertyValue('--grid-line').trim() || lineColor;
    edgeColor = style.getPropertyValue('--line').trim() || edgeColor;
    layout();
    render();
  };

  const loop = (ts) => {
    const dt = last ? Math.min(ts - last, 64) : 16;
    last = ts;
    if (!motion.matches && visible && !document.hidden) {
      t += dt;
      flakes = flakes.map((f) => stepSnow(f, dt / 1000));
      render();
    }
    raf = requestAnimationFrame(loop);
  };

  size();
  const ro = new ResizeObserver(size);
  ro.observe(block);
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
  io.observe(block);
  motion.addEventListener('change', render);
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    motion.removeEventListener('change', render);
  };
}
