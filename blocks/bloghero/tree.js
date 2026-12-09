/**
 * Pixel Christmas tree data and animation maths. Pure: no DOM, no Math.random,
 * so everything here is deterministic and unit-tested (test/bloghero/tree.test.js).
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
