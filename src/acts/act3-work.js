/**
 * act3-work.js — the pinned filmstrip, opened like a deck of cards.
 * The section is 260vh tall with a sticky 100vh pin. On entry only the first
 * project shows — the rest sit stacked behind it (per-card --sx/--sy/--sr
 * offsets collapse each card onto the first one). The first DEAL fraction of
 * the pinned scroll "deals" the deck (--spread 0→1); hovering the stack
 * previews the deal. The remaining scroll drives the usual horizontal reel
 * with nearest-center focus (--d fan). No scroll-jacking — native scroll.
 */
import caps from '../core/capabilities.js';
import { log } from '../core/log.js';

const DEAL = 0.35;        // fraction of the pin spent dealing the deck open
const HOVER_SPREAD = 0.6; // how far a hover fans the stack before any scroll

export function initAct3() {
  const section = document.getElementById('act-work');
  const track = document.getElementById('reel-track');
  if (!section || !track) return;

  const cards = [...track.querySelectorAll('.proj')];
  const small = window.matchMedia('(max-width: 720px)');

  let ticking = false;
  let lastFocused = -1;
  let hover = false;

  // where each card must slide to sit on top of card 0 (offsetLeft is layout
  // position, unaffected by the transforms we're about to apply) — plus a
  // small per-card peek/rotation so the deck reads as "more cards behind"
  const layoutStack = () => {
    cards.forEach((c, i) => {
      const dx = cards[0].offsetLeft - c.offsetLeft;
      c.style.setProperty('--sx', `${dx + i * 16}px`);
      c.style.setProperty('--sy', `${i * -10}px`);
      c.style.setProperty('--sr', `${(i % 2 ? 1 : -1) * i * 2.2}deg`);
      c.style.setProperty('--i', i);
    });
  };

  const update = () => {
    ticking = false;
    if (small.matches || caps.reducedMotion) {
      track.style.transform = '';       // small screens: natural touch scroll
      track.style.setProperty('--spread', 1);
      cards.forEach((c) => { c.classList.remove('is-dim'); c.style.removeProperty('--d'); });
      return;
    }

    const r = section.getBoundingClientRect();
    const span = r.height - window.innerHeight;          // sticky travel distance
    if (span <= 0) return;
    const p = Math.min(1, Math.max(0, -r.top / span));   // 0..1 while pinned

    // phase 1 — deal the deck (scroll opens it; hover previews it)
    const spread = Math.max(Math.min(1, p / DEAL), hover ? HOVER_SPREAD : 0);
    track.style.setProperty('--spread', spread.toFixed(3));

    // phase 2 — the horizontal reel, over the scroll left after the deal
    const p2 = Math.max(0, (p - DEAL) / (1 - DEAL));
    const maxShift = Math.max(0, track.scrollWidth - track.parentElement.clientWidth);
    track.style.transform = `translateX(${-p2 * maxShift}px)`;

    // focus: pinned to the top card while the deck is mostly closed,
    // nearest-viewport-center once it's open
    let best = 0;
    if (spread > 0.5) {
      const mid = window.innerWidth / 2;
      let bestDist = Infinity;
      cards.forEach((c, i) => {
        const cr = c.getBoundingClientRect();
        const d = Math.abs(cr.left + cr.width / 2 - mid);
        if (d < bestDist) { bestDist = d; best = i; }
      });
    }
    cards.forEach((c, i) => c.classList.toggle('is-dim', i !== best));

    // fan geometry + WebGL cross-talk: only when the focused card changes
    if (best !== lastFocused) {
      lastFocused = best;
      cards.forEach((c, i) => c.style.setProperty('--d', i - best));
      document.dispatchEvent(new CustomEvent('keylight:cardfocus', { detail: { index: best } }));
    }
  };

  const onScroll = () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  };

  if (!caps.coarsePointer) {
    track.addEventListener('mouseenter', () => { hover = true; onScroll(); });
    track.addEventListener('mouseleave', () => { hover = false; onScroll(); });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', () => { layoutStack(); onScroll(); }, { passive: true });
  layoutStack();
  update();
  log('act3', `deck ready · ${cards.length} cards`);
}
