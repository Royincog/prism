/*
 * Light/dark preference. The default follows the browser/OS (`prefers-color-scheme`) and
 * keeps following it live until the visitor uses the header toggle; that choice is then
 * saved in localStorage ('light' or 'dark') and wins over the OS.
 * The result is mirrored as a `dark` class on <html>.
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

/** The visitor's saved choice: 'dark', 'light', or null when they have not picked one. */
export function readStoredChoice(storage) {
  try {
    const value = (storage || window.localStorage).getItem(THEME_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch (e) {
    return null;
  }
}

/** The browser/OS preference, or 'light' when it cannot be read. */
export function systemTheme(win = window) {
  try {
    return win.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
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
    storage.setItem(THEME_KEY, next);
  } catch (e) {
    // storage blocked: the theme still applies for this session
  }
  target.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme: next } }));
  return next;
}

export function initTheme() {
  const theme = readStoredChoice() || systemTheme();
  document.documentElement.classList.toggle('dark', theme === 'dark');
  try {
    // follow the browser live, but only while the visitor has not chosen a theme themselves
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      if (readStoredChoice()) return;
      const next = e.matches ? 'dark' : 'light';
      document.documentElement.classList.toggle('dark', next === 'dark');
      window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { theme: next } }));
    });
  } catch (err) {
    // no matchMedia: the theme stays as resolved above
  }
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

/** Header mark: dark mode uses the neon recolor (stem #00DFA2, bowl #FF0060, core #F6FA70). */
export function logoSrc(theme, base = '') {
  return `${base}/icons/${theme === 'dark' ? 'prism-dark' : 'prism'}.svg`;
}
