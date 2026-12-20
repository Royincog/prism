/**
 * Steps — numbered list for roles, milestones or how-I-work.
 *
 * Authored: one row per step, two cells.
 *   cell 1: title (first line) and optional period/label (second line, e.g. "2022 — now")
 *   cell 2: description (any rich text)
 * The title may be split into any mix of <strong>/<em> pieces by the editor.
 * An <em> inside it marks one accent letter; it is tinted with the brand colour of the
 * company named in the title (see COMPANIES) and left plain for any other company.
 * Missing cells are tolerated; numbering is generated, never authored.
 */

const COMPANIES = { deloitte: 'deloitte', pwc: 'pwc', ltimindtree: 'ltimindtree' };

function buildTitle(source) {
  const h3 = document.createElement('h3');
  const text = source.textContent.replace(/\s+/g, ' ').trim();
  // walk the whole title so it does not matter how the editor split it into <strong>/<em> pieces
  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      h3.append(document.createTextNode(node.textContent.replace(/\s+/g, ' ')));
    } else if (node.tagName === 'EM') {
      const accent = document.createElement('span');
      accent.className = 'steps-accent';
      accent.textContent = node.textContent;
      h3.append(accent);
    } else {
      node.childNodes.forEach(walk);
    }
  };
  source.childNodes.forEach(walk);
  h3.normalize();
  const key = Object.keys(COMPANIES).find((name) => text.toLowerCase().replace(/\s+/g, '').includes(name));
  if (key) h3.dataset.company = COMPANIES[key];
  return h3;
}

/** The title is a real heading if the author used one, else the whole first paragraph. */
function titleSource(head) {
  const heading = head.querySelector('h2, h3, h4');
  if (heading) return heading;
  const paras = [...head.querySelectorAll('p')];
  return paras.find((p) => p.querySelector('strong')) || paras[0] || head;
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
    const source = titleSource(head);
    const paras = [...head.querySelectorAll('p')];
    const h3 = buildTitle(source);
    title.append(h3);
    const periodSource = paras.find((p) => !p.contains(source) && !source.contains(p)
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
