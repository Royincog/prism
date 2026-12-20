/**
 * Steps — numbered list for roles, milestones or how-I-work.
 *
 * Authored: one row per step, two cells.
 *   cell 1: title (first line) and optional period/label (second line, e.g. "2022 — now")
 *   cell 2: description (any rich text)
 * An <em> inside the title marks one accent letter; it is tinted with the brand colour of the
 * company named in the title (see COMPANIES) and left plain for any other company.
 * Missing cells are tolerated; numbering is generated, never authored.
 */

const COMPANIES = { deloitte: 'deloitte', pwc: 'pwc', ltimindtree: 'ltimindtree' };

function buildTitle(source) {
  const h3 = document.createElement('h3');
  const text = source.textContent.trim();
  [...source.childNodes].forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'EM') {
      const accent = document.createElement('span');
      accent.className = 'steps-accent';
      accent.textContent = node.textContent;
      h3.append(accent);
    } else {
      h3.append(document.createTextNode(node.textContent));
    }
  });
  const key = Object.keys(COMPANIES).find((name) => text.toLowerCase().replace(/\s+/g, '').includes(name));
  if (key) h3.dataset.company = COMPANIES[key];
  return h3;
}

export default function decorate(block) {
  const list = document.createElement('ol');
  list.className = 'steps-list';

  [...block.children].forEach((row, i) => {
    const [head, body] = row.children;
    if (!head) return;

    const li = document.createElement('li');
    li.className = 'steps-item';

    const num = document.createElement('span');
    num.className = 'steps-num';
    num.setAttribute('aria-hidden', 'true');
    num.textContent = String(i + 1).padStart(2, '0');

    const title = document.createElement('div');
    title.className = 'steps-title';
    const heading = head.querySelector('h2, h3, h4, strong');
    const paras = [...head.querySelectorAll('p')];
    const h3 = buildTitle(heading || paras[0] || head);
    title.append(h3);
    const periodSource = paras.find((p) => !p.contains(heading)
      && p.textContent.trim() !== h3.textContent.trim());
    if (periodSource) {
      const period = document.createElement('p');
      period.className = 'steps-period';
      period.textContent = periodSource.textContent.trim();
      title.append(period);
      if (/\b(now|present)\b/i.test(period.textContent)) li.classList.add('steps-current');
    }

    li.append(num, title);
    if (body) {
      body.className = 'steps-body';
      li.append(body);
    }
    list.append(li);
  });

  block.replaceChildren(list);
}
