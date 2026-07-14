/**
 * act1-hook.js — the hero reveal.
 * Characters of the name start hidden; when the key light "catches"
 * (keylight:caught event from Portrait, or the CSS-fallback first mousemove,
 * or a 2.5s safety timeout — whichever comes first) they cascade in.
 */
import anime from 'animejs';
import caps from '../core/capabilities.js';
import { log } from '../core/log.js';

export function initAct1() {
  const chars = document.querySelectorAll('#hero-title .char');
  const role = document.getElementById('hero-role');
  const tagline = document.getElementById('hero-tagline');
  const cta = document.getElementById('hero-cta');
  const kicker = document.getElementById('hero-kicker');
  if (!chars.length) return;

  if (caps.reducedMotion) return; // everything stays visible, no choreography

  // hide until the light catches
  chars.forEach((c) => { c.style.opacity = '0'; c.style.transform = 'translateY(105%)'; });
  [role, tagline, cta, kicker].forEach((el) => { if (el) el.style.opacity = '0'; });

  let revealed = false;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    log('act1', 'reveal');

    anime.timeline({ easing: 'easeOutQuint' })
      .add({ targets: kicker, opacity: [0, 1], translateY: [10, 0], duration: 500 })
      .add({
        targets: chars,
        opacity: [0, 1],
        translateY: ['105%', '0%'],
        duration: 900,
        delay: anime.stagger(34),
        // clear the leftover inline transform: a composited transform on the
        // chars breaks the .gradient-text line's background-clip in Chromium
        complete: () => chars.forEach((c) => { c.style.transform = ''; }),
      }, '-=250')
      .add({ targets: role, opacity: [0, 1], translateX: [-14, 0], duration: 600 }, '-=450')
      .add({ targets: tagline, opacity: [0, 1], duration: 600 }, '-=350')
      .add({ targets: cta, opacity: [0, 1], translateY: [14, 0], duration: 600 }, '-=380');
  };

  document.addEventListener('keylight:caught', reveal, { once: true });
  setTimeout(reveal, 2500); // never leave a visitor staring at a blank hero
}
