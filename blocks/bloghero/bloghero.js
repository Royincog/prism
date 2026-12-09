/**
 * Bloghero — blog page header: headline over a pixel field with an animated pixel scene.
 *
 * Authored markup (all optional): an h1, an h4 subtitle right after it, then any other content.
 * Everything authored is kept in order inside .bloghero-copy; the canvas sits behind it.
 * The scene is the block variant, e.g. `Bloghero (christmas-tree)`; see scripts/pixel-scenes/.
 * With no variant it falls back to DEFAULT_SCENE.
 */

import mountScene, { sceneNames } from '../../scripts/pixel-scenes/index.js';

const DEFAULT_SCENE = 'christmas-tree';

export default function decorate(block) {
  const copy = document.createElement('div');
  copy.className = 'bloghero-copy';
  [...block.childNodes].forEach((node) => copy.append(node));

  // unwrap authored row/cell divs so content sits directly in one container
  let cell = copy;
  while (cell.children.length === 1 && cell.firstElementChild.tagName === 'DIV') {
    cell = cell.firstElementChild;
  }
  if (cell !== copy) copy.replaceChildren(...cell.childNodes);

  const h1 = copy.querySelector('h1');
  if (h1) {
    h1.classList.add('bloghero-title');
    const next = h1.nextElementSibling;
    if (next && next.tagName === 'H4') next.classList.add('bloghero-sub');
  }

  const scene = sceneNames().find((name) => block.classList.contains(name)) || DEFAULT_SCENE;
  block.replaceChildren(copy);
  mountScene(block, scene);
}
