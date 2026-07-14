/**
 * tilt.js — perspective tilt + moving glare on .card elements (about panel
 * etc). Project cards (.proj) are excluded: their transform belongs to the
 * Act III deck-of-cards deal (acts.css), and .card.tilt's transform rule
 * would override it. Direct style writes during move (like magnetic.js —
 * anime.js would add latency), elastic spring back on leave. Fine pointers only.
 */
import anime from 'animejs';
import caps from '../core/capabilities.js';

const MAX_DEG = 5;

export function initTilt() {
  if (caps.coarsePointer || caps.reducedMotion) return;

  document.querySelectorAll('.card:not(.proj)').forEach((el) => {
    el.classList.add('tilt');

    el.addEventListener('mousemove', (e) => {
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;   // 0..1
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${(px - 0.5) * 2 * MAX_DEG}deg`);
      el.style.setProperty('--rx', `${(py - 0.5) * -2 * MAX_DEG}deg`);
      el.style.setProperty('--gx', `${px * 100}%`);
      el.style.setProperty('--gy', `${py * 100}%`);
    });

    el.addEventListener('mouseleave', () => {
      // spring the custom props home through a proxy object
      const state = {
        rx: parseFloat(el.style.getPropertyValue('--rx')) || 0,
        ry: parseFloat(el.style.getPropertyValue('--ry')) || 0,
      };
      anime({
        targets: state, rx: 0, ry: 0,
        duration: 700, easing: 'easeOutElastic(1, .55)',
        update: () => {
          el.style.setProperty('--rx', `${state.rx}deg`);
          el.style.setProperty('--ry', `${state.ry}deg`);
        },
      });
    });
  });
}
