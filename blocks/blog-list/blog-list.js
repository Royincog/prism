/**
 * Blog list — carousel of latest posts read from the site's query index.
 *
 * Authored content (all optional), one `key | value` row each:
 *   path  | /blog/   folder prefix to list (default /blog/)
 *   limit | 6        maximum number of posts (default 6)
 *   index | /query-index.json   index to read (default /query-index.json)
 *
 * Index fields used: path, title, description, image, date (or lastModified), tags, readTime.
 * Nothing else is required, so the block works with the default index columns.
 */

const DEFAULTS = { path: '/blog/', limit: '6', index: '/query-index.json' };

function readConfig(block) {
  const config = { ...DEFAULTS };
  [...block.children].forEach((row) => {
    const [key, value] = [...row.children].map((cell) => cell.textContent.trim());
    if (key && value && key.toLowerCase() in DEFAULTS) config[key.toLowerCase()] = value;
  });
  return config;
}

function toDate(value) {
  if (!value) return null;
  const n = Number(value);
  let date = new Date(value);
  if (!Number.isNaN(n)) {
    // lastModified is epoch seconds; larger numbers are already milliseconds
    date = new Date(n < 1e11 ? n * 1000 : n);
  }
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatDate(date) {
  return date ? date.toLocaleDateString('en', { year: 'numeric', month: 'short' }) : '';
}

function buildCard(post, index) {
  const date = toDate(post.date || post.lastModified);
  const li = document.createElement('li');
  li.className = 'blog-list-item';

  const link = document.createElement('a');
  link.href = post.path;
  link.className = 'blog-list-link';

  const meta = document.createElement('p');
  meta.className = 'blog-list-meta';
  const parts = [String(index + 1).padStart(2, '0'), formatDate(date), post.readTime]
    .filter(Boolean);
  meta.textContent = parts.join(' / ');

  const title = document.createElement('h3');
  title.textContent = post.title || post.path.split('/').pop();

  link.append(meta, title);

  if (post.description) {
    const desc = document.createElement('p');
    desc.className = 'blog-list-desc';
    desc.textContent = post.description;
    link.append(desc);
  }

  const tags = String(post.tags || '').replace(/[[\]"']/g, '').split(',').map((t) => t.trim())
    .filter(Boolean);
  if (tags.length) {
    const list = document.createElement('p');
    list.className = 'blog-list-tags';
    list.textContent = tags.join(' · ');
    link.append(list);
  }

  const cta = document.createElement('span');
  cta.className = 'blog-list-cta';
  cta.textContent = 'Read post';
  link.append(cta);

  li.append(link);
  return li;
}

function buildControls(track) {
  const nav = document.createElement('div');
  nav.className = 'blog-list-nav';
  ['Previous', 'Next'].forEach((label, i) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'blog-list-arrow';
    btn.setAttribute('aria-label', `${label} posts`);
    btn.textContent = i === 0 ? '←' : '→';
    btn.addEventListener('click', () => {
      const step = track.firstElementChild?.offsetWidth || track.clientWidth;
      track.scrollBy({ left: (i === 0 ? -1 : 1) * step, behavior: 'smooth' });
    });
    nav.append(btn);
  });

  const update = () => {
    const [prev, next] = nav.children;
    prev.disabled = track.scrollLeft <= 1;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 1;
  };
  track.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();
  return { nav, update };
}

/** Mouse drag to scroll; touch and keyboard use native scrolling. */
function enableDrag(track) {
  let startX = 0;
  let startLeft = 0;
  let dragging = false;
  let moved = false;

  track.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startLeft = track.scrollLeft;
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 4) {
      moved = true;
      track.classList.add('is-dragging');
    }
    track.scrollLeft = startLeft - dx;
  });
  window.addEventListener('pointerup', () => {
    if (!dragging) return;
    dragging = false;
    track.classList.remove('is-dragging');
  });
  // a drag must not count as a click on the post link
  track.addEventListener('click', (e) => {
    if (moved) {
      e.preventDefault();
      moved = false;
    }
  }, true);
}

async function loadPosts({ path, limit, index }) {
  const resp = await fetch(index);
  if (!resp.ok) throw new Error(`index ${resp.status}`);
  const { data = [] } = await resp.json();
  const here = window.location.pathname.replace(/\/$/, '');
  const time = (item) => toDate(item.date || item.lastModified)?.getTime() || 0;
  return data
    .filter((item) => {
      const clean = (p) => p.replace(/\/$/, '');
      // skip the folder's own index page and the page we are on
      return item.path.startsWith(path) && clean(item.path) !== clean(path) && item.path !== here;
    })
    .sort((a, b) => time(b) - time(a))
    .slice(0, Number.parseInt(limit, 10) || 6);
}

export default async function decorate(block) {
  const config = readConfig(block);
  block.replaceChildren();

  let posts = [];
  try {
    posts = await loadPosts(config);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn('blog-list: could not load posts', e);
  }

  if (!posts.length) {
    const empty = document.createElement('p');
    empty.className = 'blog-list-empty';
    empty.textContent = 'New posts are on the way.';
    block.append(empty);
    return;
  }

  const track = document.createElement('ul');
  track.className = 'blog-list-track';
  track.setAttribute('aria-label', 'Latest posts');
  posts.forEach((post, i) => track.append(buildCard(post, i)));

  const { nav } = buildControls(track);
  block.append(nav, track);
  enableDrag(track);
}
