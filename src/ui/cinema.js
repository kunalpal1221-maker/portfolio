/**
 * cinema.js — the film-language chrome, all DOM-side:
 *   letterbox : black bars that slide in for Act III's pinned filmstrip
 *   slate     : a brief "ACT II — WHO I AM" marker on every act change
 *   flare     : contact-email hover → `keylight:contacthover` for the light rig
 * Reads only `story` (never raw scroll), per the architecture rules.
 */
import anime from 'animejs';
import { ACTS } from '../config/theme.js';
import caps from '../core/capabilities.js';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

export function initCinema(story) {
  // ---- letterbox bars ----
  const top = document.createElement('div');
  const bottom = document.createElement('div');
  top.className = 'letterbox letterbox--top';
  bottom.className = 'letterbox letterbox--bottom';
  top.setAttribute('aria-hidden', 'true');
  bottom.setAttribute('aria-hidden', 'true');
  document.body.append(top, bottom);

  const box = (on) => document.body.classList.toggle('is-boxed', on);

  // ---- act slate ----
  const slate = document.createElement('div');
  slate.className = 'act-slate';
  slate.setAttribute('aria-hidden', 'true');
  document.body.appendChild(slate);
  let slateAnim = null;

  const showSlate = (id) => {
    if (caps.reducedMotion) return;
    const i = ACTS.findIndex((a) => a.id === id);
    if (i < 0) return;
    slate.textContent = `ACT ${ROMAN[i]} — ${ACTS[i].name.toUpperCase()}`;
    if (slateAnim) slateAnim.pause();
    anime.remove(slate);
    slateAnim = anime.timeline({ targets: slate })
      .add({ opacity: [0, 1], translateY: [10, 0], duration: 450, easing: 'easeOutQuint' })
      .add({ opacity: 0, translateY: -6, duration: 500, easing: 'easeInQuad', delay: 1500 });
  };

  const apply = (id, first = false) => {
    box(id === 'work');
    if (!first) showSlate(id); // no slate on load — the hook opens in darkness
  };

  apply(story.active, true);
  story.on('actchange', (id) => apply(id));

  // ---- contact-email flare ----
  const email = document.getElementById('contact-email');
  if (email && !caps.coarsePointer) {
    const fire = (on) =>
      document.dispatchEvent(new CustomEvent('keylight:contacthover', { detail: { on } }));
    email.addEventListener('mouseenter', () => fire(true));
    email.addEventListener('mouseleave', () => fire(false));
  }
}
