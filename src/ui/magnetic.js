/**
 * magnetic.js — elements with .magnetic drift toward the pointer when it's near.
 * Uses anime.js for a springy return. Skipped on touch / reduced-motion.
 */
import anime from 'animejs';
import caps from '../core/capabilities.js';

export function initMagnetic(root = document) {
  if (caps.coarsePointer || caps.reducedMotion) return;

  const els = root.querySelectorAll('.magnetic');
  const strength = 0.35;
  const radius = 90;

  els.forEach((el) => {
    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist < radius + Math.max(r.width, r.height)) {
        // translateX/Y form (not shorthand) so anime.js can parse it back on release
        el.style.transform = `translateX(${dx * strength}px) translateY(${dy * strength}px)`;
      }
    });
    el.addEventListener('mouseleave', () => {
      anime.remove(el);
      anime({ targets: el, translateX: 0, translateY: 0, duration: 600, easing: 'easeOutElastic(1, .5)' });
    });
  });
}
