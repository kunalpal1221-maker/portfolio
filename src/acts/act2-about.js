/**
 * act2-about.js — counting stats. Numbers with data-count animate 0 → target
 * the first time the about act enters the viewport.
 */
import anime from 'animejs';
import caps from '../core/capabilities.js';

export function initAct2() {
  const nums = document.querySelectorAll('#about-stats .stat__num[data-count]');
  const targets = [...nums].filter((n) => n.dataset.count !== '');
  if (!targets.length) return;

  const run = () => {
    targets.forEach((el) => {
      const value = parseInt(el.dataset.count, 10) || 0;
      const state = { v: 0 };
      anime({
        targets: state, v: value,
        duration: 1500, easing: 'easeOutExpo',
        update: () => { el.textContent = Math.round(state.v); },
      });
    });
  };

  if (caps.reducedMotion || !('IntersectionObserver' in window)) {
    targets.forEach((el) => { el.textContent = el.dataset.count; });
    return;
  }

  const section = document.getElementById('act-about');
  const io = new IntersectionObserver((entries) => {
    if (entries.some((e) => e.isIntersecting)) { run(); io.disconnect(); }
  }, { threshold: 0.35 });
  io.observe(section);
}
