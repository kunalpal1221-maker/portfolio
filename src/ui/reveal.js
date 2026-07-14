/**
 * reveal.js — scroll-scrubbed entrances for .reveal elements.
 * GSAP ScrollTrigger (fed by Lenis via smoothScroll.js) scrubs each element
 * from hidden to seated over its own approach to the viewport, so the reveal
 * tracks scroll distance instead of snapping at an observer threshold.
 * Elements are visible by default (no CSS hiding) — reduced-motion or a JS
 * failure simply leaves them shown.
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import caps from '../core/capabilities.js';

gsap.registerPlugin(ScrollTrigger);

export function initReveal() {
  if (caps.reducedMotion) return; // everything stays visible, no scrub registered

  document.querySelectorAll('.reveal').forEach((el) => {
    gsap.from(el, {
      opacity: 0,
      y: 36,
      ease: 'none', // scrub supplies the easing feel via its own lag
      scrollTrigger: {
        trigger: el,
        start: 'top 92%',
        end: 'top 62%',
        scrub: 0.6,
      },
    });
  });
}
