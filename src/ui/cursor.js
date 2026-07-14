/**
 * cursor.js — dot that snaps to the pointer + ring that trails with a spring lerp.
 * Grows over interactive elements. Disabled on coarse (touch) pointers.
 */
import caps from '../core/capabilities.js';

export function initCursor() {
  if (caps.coarsePointer) return null;

  const dot = document.querySelector('.cursor-dot');
  const ring = document.querySelector('.cursor-ring');
  if (!dot || !ring) return null;

  document.body.classList.add('has-cursor');

  const mouse = { x: innerWidth / 2, y: innerHeight / 2 };
  const rpos = { ...mouse };
  let raf = 0;

  addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

  const hoverSel = 'a, button, .magnetic, .card, .skill, .proj, .rail__hole';
  addEventListener('mouseover', (e) => {
    if (e.target.closest(hoverSel)) document.body.classList.add('cursor-hover');
  });
  addEventListener('mouseout', (e) => {
    if (e.target.closest(hoverSel)) document.body.classList.remove('cursor-hover');
  });

  const tick = () => {
    dot.style.transform = `translate(-50%,-50%) translate(${mouse.x}px,${mouse.y}px)`;
    rpos.x += (mouse.x - rpos.x) * 0.16;
    rpos.y += (mouse.y - rpos.y) * 0.16;
    ring.style.transform = `translate(-50%,-50%) translate(${rpos.x}px,${rpos.y}px)`;
    raf = requestAnimationFrame(tick);
  };
  tick();

  return { destroy: () => cancelAnimationFrame(raf) };
}
