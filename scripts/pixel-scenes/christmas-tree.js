/**
 * Scene: christmas-tree — a pixel Christmas tree that grows in cell by cell, then twinkles, with
 * drifting pixel snow. See scripts/pixel-scenes/index.js for the scene contract.
 *
 * The data and maths below are pure (no DOM, no Math.random) so they are unit-tested
 * (test/pixel-scenes/christmas-tree.test.js). Only the default export touches a canvas context.
 *
 * Bitmap legend: . empty, G foliage, T trunk, S star, O ornament site.
 */

export const TREE_ROWS = [
  '.......S.......',
  '......GGG......',
  '.....GGOGG.....',
  '....GGGGOGG....',
  '.....GGGGG.....',
  '....GGOGGGG....',
  '...GGGGGGGOG...',
  '..GGOGGGGGGGG..',
  '....GGGGGGG....',
  '...GGGOGGGGG...',
  '..GGGGGGGOGGG..',
  '.GOGGGGGGGGGGG.',
  'GGGGGGOGGGGGGGG',
  '......TTT......',
  '......TTT......',
  '......TTT......',
];

export const TREE_HEIGHT = TREE_ROWS.length;
export const TREE_WIDTH = TREE_ROWS[0].length;

const hash = (a, b, seed = 0) => {
  const n = Math.sin(a * 127.1 + b * 311.7 + seed * 0.13) * 43758.5453;
  return n - Math.floor(n);
};

export function treeCells() {
  const out = [];
  TREE_ROWS.forEach((row, r) => {
    [...row].forEach((kind, c) => {
      if (kind !== '.') out.push({ c, r, kind });
    });
  });
  return out;
}

/** Bottom row grows first, top row last; jitter makes it pixel-by-pixel. */
export function growThreshold({ c, r }) {
  const base = ((TREE_HEIGHT - 1 - r) / (TREE_HEIGHT - 1)) * 0.85;
  return base + hash(c, r, 3) * 0.15;
}

export const isGrown = (cell, progress) => progress >= growThreshold(cell);

export function twinkle({ c, r }, seconds) {
  const h = hash(c, r, 9);
  return 0.5 + 0.5 * Math.sin(seconds * (1.5 + h * 2) + h * Math.PI * 2);
}

export function snowflakes(count, seed) {
  return Array.from({ length: count }, (_, i) => ({
    c: hash(i, 1, seed),
    r: hash(i, 2, seed),
    speed: 0.04 + hash(i, 3, seed) * 0.06,
    drift: (hash(i, 4, seed) - 0.5) * 0.03,
  }));
}

const wrap01 = (v) => v - Math.floor(v);

export function stepSnow(flake, dt) {
  return {
    ...flake,
    r: wrap01(flake.r + flake.speed * dt),
    c: wrap01(flake.c + flake.drift * dt),
  };
}

/** Grid cell in px; equals CELL in scripts/pixel-trail.js (copied to stay DOM-free). */
export const CELL_PX = 9;

/**
 * Where the tree goes in a W x H block. Pixel size is a whole multiple (`scale`) of the grid cell.
 * Wide blocks put the tree in the right column, sized by height but never wider than the column
 * left over beside the copy. Narrow blocks (stacked, copy on top) use a fixed scale and anchor the
 * tree to the bottom, so a taller block (more authored copy) can never change or lift the tree.
 */
export function treeLayout(W, H) {
  const treeW1 = TREE_WIDTH * CELL_PX;
  const treeH1 = TREE_HEIGHT * CELL_PX;
  const stacked = W < 900;
  const snap = (v) => Math.max(0, Math.round(v / CELL_PX) * CELL_PX);

  if (stacked) {
    const scale = W >= treeW1 * 2 + CELL_PX * 2 ? 2 : 1;
    const treeH = treeH1 * scale;
    return {
      stacked,
      scale,
      x: snap((W - treeW1 * scale) / 2),
      y: Math.max(0, Math.floor((H - treeH - CELL_PX * 2) / CELL_PX) * CELL_PX),
    };
  }

  const byHeight = Math.floor((H * 0.6) / treeH1);
  const byWidth = Math.floor((W * 0.45 - CELL_PX * 8) / treeW1);
  const scale = Math.max(1, Math.min(4, byHeight, byWidth));
  return {
    stacked,
    scale,
    x: snap(W - treeW1 * scale - CELL_PX * 8),
    y: Math.max(0, Math.floor((H - treeH1 * scale) / 2 / CELL_PX) * CELL_PX),
  };
}

// fallbacks only; the live colours come from CSS (--tree-*) so dark mode can swap them
const FOLIAGE = '#165823';
const TRUNK = '#7a4a2b';
const STAR = '#FF788D';
const SNOW = '#FFF2F2';
const ORNAMENTS = ['#FF788D', '#FFDADA', '#FFF2F2'];

const treeColors = (css) => ({
  foliage: css('--tree-foliage') || FOLIAGE,
  trunk: css('--tree-trunk') || TRUNK,
  star: css('--tree-star') || STAR,
  snow: css('--tree-snow') || SNOW,
  ornaments: [1, 2, 3].map((n, i) => css(`--tree-orn-${n}`) || ORNAMENTS[i]),
});
const GROW_SECONDS = 3;
const SNOW_COUNT = 28;

/** Scene factory: returns { resize({W, H}), frame(ctx, { seconds, dt, still, line }) }. */
export default function createScene() {
  const cells = treeCells();
  let flakes = snowflakes(SNOW_COUNT, Math.random() * 1000);
  let size = { W: 0, H: 0 };
  let layout = treeLayout(0, 0);

  const drawTree = (ctx, seconds, still, colors) => {
    const progress = still ? 1 : Math.min(1, seconds / GROW_SECONDS);
    const s = CELL_PX * layout.scale - 1;
    cells.forEach((cell) => {
      if (!isGrown(cell, progress)) return;
      let alpha = 1;
      let color = colors.foliage;
      if (cell.kind === 'T') color = colors.trunk;
      if (cell.kind === 'S') {
        color = colors.star;
        if (!still) alpha = 0.85 + 0.15 * Math.sin((seconds / 1.6) * Math.PI * 2);
      }
      if (cell.kind === 'O') {
        color = colors.ornaments[(cell.c + cell.r) % colors.ornaments.length];
        if (!still) alpha = 0.35 + 0.65 * twinkle(cell, seconds);
      }
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.fillRect(
        layout.x + cell.c * CELL_PX * layout.scale,
        layout.y + cell.r * CELL_PX * layout.scale,
        s,
        s,
      );
    });
    ctx.globalAlpha = 1;
  };

  const drawSnow = (ctx, line, snow) => {
    const s = CELL_PX - 1;
    ctx.strokeStyle = line;
    ctx.fillStyle = snow;
    flakes.forEach((f) => {
      const x = Math.floor((f.c * size.W) / CELL_PX) * CELL_PX;
      const y = Math.floor((f.r * size.H) / CELL_PX) * CELL_PX;
      ctx.fillRect(x, y, s, s);
      ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
    });
  };

  return {
    resize({ W, H }) {
      size = { W, H };
      layout = treeLayout(W, H);
    },
    frame(ctx, {
      seconds, dt, still, line, css = () => '',
    }) {
      const colors = treeColors(css);
      drawTree(ctx, seconds, still, colors);
      if (still) return;
      flakes = flakes.map((f) => stepSnow(f, dt / 1000));
      drawSnow(ctx, line, colors.snow);
    },
  };
}
