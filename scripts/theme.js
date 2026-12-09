/*
 * Light/dark preference. Light is the default; the OS setting is never read.
 * The choice lives in localStorage and is mirrored as a `dark` class on <html>.
 * `setTheme` fires a `themechange` event on window so canvases can repaint.
 */

export const THEME_KEY = 'theme';
export const THEME_EVENT = 'themechange';

// fallback only: the real values live in CSS (--px-1..--px-4)
export const LIGHT_PX = ['#165823', '#FF788D', '#FFDADA', '#FFF2F2'];
const PX_TOKENS = ['--px-1', '--px-2', '--px-3', '--px-4'];

export function parseTheme(value) {
  return value === 'dark' ? 'dark' : 'light';
}

export function readStoredTheme(storage) {
  try {
    return parseTheme((storage || window.localStorage).getItem(THEME_KEY));
  } catch (e) {
    return 'light';
  }
}

export function currentTheme(root = document.documentElement) {
  return root.classList.contains('dark') ? 'dark' : 'light';
}

export function setTheme(theme, opts = {}) {
  const next = parseTheme(theme);
  const root = opts.root || document.documentElement;
  const target = opts.target || window;
  root.classList.toggle('dark', next === 'dark');
  try {
    const storage = opts.storage || window.localStorage;
    if (next === 'dark') storage.setItem(THEME_KEY, 'dark');
    else storage.removeItem(THEME_KEY);
  } catch (e) {
    // storage blocked: the theme still applies for this session
  }
  target.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme: next } }));
  return next;
}

export function initTheme() {
  const theme = readStoredTheme();
  document.documentElement.classList.toggle('dark', theme === 'dark');
  return theme;
}

export function onThemeChange(cb, target = window) {
  const handler = (e) => cb(e.detail.theme);
  target.addEventListener(THEME_EVENT, handler);
  return () => target.removeEventListener(THEME_EVENT, handler);
}

export function readTokens(names, getVar, fallback = []) {
  return names.map((name, i) => getVar(name).trim() || fallback[i] || '');
}

export function pixelPalette(root = document.documentElement) {
  const style = getComputedStyle(root);
  return readTokens(PX_TOKENS, (n) => style.getPropertyValue(n), LIGHT_PX);
}

// 8x8 pixel icons for the header toggle ('#' = filled cell)
export const MOON_ROWS = [
  '..####..',
  '.###....',
  '###.....',
  '###.....',
  '###.....',
  '###.....',
  '.###....',
  '..####..',
];
export const SUN_ROWS = [
  '........',
  '........',
  '..####..',
  '..####..',
  '..####..',
  '..####..',
  '........',
  '........',
];

/** SVG string of one <rect> per filled cell, `px` SVG units per cell. */
export function pixelIconSvg(rows, px) {
  const size = rows.length * px;
  const rects = rows.flatMap((row, y) => [...row].map((ch, x) => (ch === '#'
    ? `<rect x="${x * px}" y="${y * px}" width="${px}" height="${px}"/>` : '')));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${rects.join('')}</svg>`;
}

/** Header mark: the reversed variant keeps the R stem (#165823, ~1.5:1 on #333) visible. */
export function logoSrc(theme, base = '') {
  return `${base}/icons/${theme === 'dark' ? 'prism-reversed' : 'prism'}.svg`;
}
