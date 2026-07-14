/**
 * act4-skills.js — the process playhead (Data → Model → Insight → Impact)
 * lights up beat by beat as the skills act scrolls through, plus a staggered
 * entrance for the skill pills.
 */
import anime from 'animejs';
import caps from '../core/capabilities.js';

export function initAct4(story) {
  const steps = [...document.querySelectorAll('#process-strip .step')];
  const pills = [...document.querySelectorAll('#skills-grid .skill')];

  // staggered pill entrance, once
  if (!caps.reducedMotion && pills.length && 'IntersectionObserver' in window) {
    pills.forEach((p) => { p.style.opacity = '0'; p.style.transform = 'translateY(16px) scale(.92)'; });
    const io = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        io.disconnect();
        anime({
          targets: pills,
          opacity: [0, 1],
          translateY: [16, 0],
          scale: [0.92, 1],
          duration: 650,
          easing: 'easeOutQuint',
          delay: anime.stagger(55),
        });
      }
    }, { threshold: 0.3 });
    io.observe(document.getElementById('skills-grid'));
  }

  // pill hover ↔ 3D constellation cross-talk (loosely coupled via events)
  pills.forEach((p) => {
    p.addEventListener('mouseenter', () => {
      document.dispatchEvent(new CustomEvent('keylight:skillhover', { detail: { group: p.dataset.group } }));
    });
    p.addEventListener('mouseleave', () => {
      document.dispatchEvent(new CustomEvent('keylight:skillhover', { detail: { group: null } }));
    });
  });

  // playhead: light steps as actProgress crosses each beat
  if (!steps.length) return;
  let ticking = false;
  const update = () => {
    ticking = false;
    const p = story.actProgress('skills');           // 0..1 through the act
    const lit = Math.floor(p * (steps.length + 1));  // 0..n
    steps.forEach((s, i) => s.classList.toggle('is-lit', i < lit));
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
}
