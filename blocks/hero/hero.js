/**
 * Hero — stepped line reveal on paper (DESIGN.md: heroLine / heroIn / lineGrowX).
 *
 * Authored markup (all optional): eyebrow paragraph before the h1, h1, paragraphs,
 * a list of skills, and link-only paragraphs that become actions.
 * The h1 is split into masked words; the original text is kept as aria-label.
 */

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

export default function decorate(block) {
  const inner = document.createElement('div');
  inner.className = 'hero-inner';
  [...block.childNodes].forEach((node) => inner.append(node));

  // unwrap authored row/cell divs so content sits directly in .hero-inner
  let cell = inner;
  while (cell.children.length === 1 && cell.firstElementChild.tagName === 'DIV') {
    cell = cell.firstElementChild;
  }
  if (cell !== inner) inner.replaceChildren(...cell.childNodes);

  const h1 = inner.querySelector('h1');
  if (h1) {
    const before = h1.previousElementSibling;
    if (before && before.tagName === 'P' && !before.querySelector('a')) {
      before.classList.add('hero-eyebrow');
    }
    splitHeadline(h1);
    const tagline = h1.nextElementSibling;
    if (tagline && tagline.tagName === 'P') tagline.classList.add('hero-tagline');
  }

  inner.querySelectorAll(':scope > ul').forEach((ul) => ul.classList.add('hero-skills'));
  wrapActions(inner);

  block.replaceChildren(inner);
  requestAnimationFrame(() => block.classList.add('hero-ready'));
}
// craft redesign — see DESIGN.md
