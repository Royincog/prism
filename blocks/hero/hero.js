/**
 * Hero — stepped line reveal on paper (DESIGN.md: heroLine / heroIn / lineGrowX).
 *
 * Authored markup (all optional): eyebrow paragraph before the h1, h1, paragraphs,
 * a list of skills, and link-only paragraphs that become actions.
 * The h1 is split into masked words; the original text is kept as aria-label.
 */

import initPixelField from './pixel-field.js';

function wrapActions(inner) {
  const linkOnly = [...inner.querySelectorAll(':scope > p')].filter((p) => {
    const a = p.querySelector(':scope > a, :scope > strong > a, :scope > em > a');
    return a && p.textContent.trim() === a.textContent.trim();
  });
  linkOnly.forEach((p, i) => {
    p.classList.add('hero-action');
    if (i > 0) p.classList.add('hero-action-primary');
  });
  if (linkOnly.length < 2) return;
  const group = document.createElement('div');
  group.className = 'hero-actions';
  linkOnly[0].before(group);
  linkOnly.forEach((p) => group.append(p));
}

function splitHeadline(h1) {
  const text = h1.textContent.trim();
  if (!text) return;
  h1.setAttribute('aria-label', text);
  h1.replaceChildren(...text.split(/\s+/).flatMap((word, i, all) => {
    const mask = document.createElement('span');
    mask.className = 'hero-ln';
    mask.setAttribute('aria-hidden', 'true');
    const inner = document.createElement('span');
    inner.textContent = word;
    inner.style.setProperty('--i', i);
    mask.append(inner);
    return i < all.length - 1 ? [mask, document.createTextNode(' ')] : [mask];
  }));
}

/**
 * Break the tagline into display lines that fill the column, so each line can be masked,
 * revealed and justified on its own like the stacked subheading in the reference.
 * Lines are measured against the real column width and rebuilt when it changes.
 */
function splitTagline(p) {
  const text = p.textContent.trim().replace(/\s+/g, ' ');
  if (!text) return;
  const words = text.split(' ');

  const build = (lines) => {
    p.replaceChildren(...lines.flatMap((line, i) => {
      const mask = document.createElement('span');
      mask.className = 'hero-tl';
      const inner = document.createElement('span');
      inner.textContent = line;
      inner.style.setProperty('--i', i);
      mask.append(inner);
      return i < lines.length - 1 ? [mask, document.createTextNode(' ')] : [mask];
    }));
  };

  const fit = () => {
    const max = p.clientWidth;
    const probe = document.createElement('span');
    probe.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap';
    p.replaceChildren(probe);
    const lines = [];
    let line = '';
    words.forEach((word) => {
      const next = line ? `${line} ${word}` : word;
      probe.textContent = next;
      if (line && max && probe.offsetWidth > max) {
        lines.push(line);
        line = word;
      } else {
        line = next;
      }
    });
    if (line) lines.push(line);
    build(lines);
  };

  p.setAttribute('aria-label', text);
  fit();
  let width = p.clientWidth;
  new ResizeObserver(() => {
    if (p.clientWidth !== width) {
      width = p.clientWidth;
      fit();
    }
  }).observe(p);
}

const make = (tag, className, children = []) => {
  const el = document.createElement(tag);
  el.className = className;
  el.append(...children.filter(Boolean));
  return el;
};

export default function decorate(block) {
  const inner = document.createElement('div');
  [...block.childNodes].forEach((node) => inner.append(node));

  // unwrap authored row/cell divs so content sits directly in one container
  let cell = inner;
  while (cell.children.length === 1 && cell.firstElementChild.tagName === 'DIV') {
    cell = cell.firstElementChild;
  }
  if (cell !== inner) inner.replaceChildren(...cell.childNodes);

  let eyebrow = null;
  let tagline = null;
  const h1 = inner.querySelector('h1');
  if (h1) {
    const before = h1.previousElementSibling;
    if (before && before.tagName === 'P' && !before.querySelector('a')) {
      eyebrow = before;
      eyebrow.classList.add('hero-eyebrow');
    }
    splitHeadline(h1);
    const next = h1.nextElementSibling;
    if (next && next.tagName === 'P') {
      tagline = next;
      tagline.classList.add('hero-tagline');
      splitTagline(tagline);
    }
  }

  inner.querySelectorAll(':scope > ul').forEach((ul) => ul.classList.add('hero-skills'));
  wrapActions(inner);

  const skills = inner.querySelector(':scope > .hero-skills');
  const actions = inner.querySelector(':scope > .hero-actions');
  const lone = [...inner.querySelectorAll(':scope > p.hero-action')];
  const intro = [...inner.querySelectorAll(':scope > p')]
    .filter((p) => p !== eyebrow && p !== tagline && !p.classList.contains('hero-action'));

  // header bar: headline left, subheading + notes right (everything else stays below it)
  const parts = [];
  if (h1) {
    const foot = make('div', 'hero-foot', [eyebrow, ...intro]);
    const col = make('div', 'hero-col', [tagline, foot]);
    parts.push(make('div', 'hero-head', [make('div', 'hero-grid', [h1, col])]));
  }
  const lower = make('div', 'hero-lower', [skills, actions, ...(actions ? [] : lone)]);
  if (!h1) lower.prepend(...intro);
  parts.push(lower);

  block.replaceChildren(...parts);
  const teardown = initPixelField(block);
  requestAnimationFrame(() => block.classList.add('hero-ready'));
  return teardown;
}
// craft redesign — see DESIGN.md
