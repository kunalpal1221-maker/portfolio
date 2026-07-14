/**
 * rail.js — film-sprocket side nav. Builds a hole per act, keeps the active one lit,
 * smooth-scrolls on click. Active state is driven by StoryProgress (single source).
 */
import { ACTS } from '../config/theme.js';

export function initRail(story, lenis = null) {
  const holes = document.getElementById('rail-holes');
  if (!holes) return;

  const nodes = ACTS.map((act) => {
    const b = document.createElement('button');
    b.className = 'rail__hole';
    b.type = 'button';
    b.dataset.id = act.id;
    b.setAttribute('aria-label', `Go to ${act.name}`);
    b.innerHTML = `<span>${act.name}</span>`;
    b.addEventListener('click', () => {
      const target = document.getElementById(`act-${act.id}`);
      if (!target) return;
      // hand navigation to Lenis when it's driving; native smooth otherwise
      if (lenis) lenis.scrollTo(target, { duration: 1.2 });
      else target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    holes.appendChild(b);
    return b;
  });

  const setActive = (id) => {
    nodes.forEach((n) => n.classList.toggle('is-active', n.dataset.id === id));
  };
  setActive(story.active);
  story.on('actchange', setActive);
}
