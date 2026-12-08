/**
 * Steps — numbered list for roles, milestones or how-I-work.
 *
 * Authored: one row per step, two cells.
 *   cell 1: title (first line) and optional period/label (second line, e.g. "2022 — now")
 *   cell 2: description (any rich text)
 * Missing cells are tolerated; numbering is generated, never authored.
 */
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
    const h3 = document.createElement('h3');
    h3.textContent = (heading || paras[0] || head).textContent.trim();
    title.append(h3);
    const periodSource = paras.find((p) => !p.contains(heading)
      && p.textContent.trim() !== h3.textContent);
    if (periodSource) {
      const period = document.createElement('p');
      period.className = 'steps-period';
      period.textContent = periodSource.textContent.trim();
      title.append(period);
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
