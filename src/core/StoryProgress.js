/**
 * StoryProgress.js — THE single source of truth for scroll position.
 * Both Three.js and Anime.js read from here; nothing reads scrollY directly.
 *
 * Active-act detection is deliberately simple and deterministic:
 * the act whose bounding rect covers the viewport center line is active.
 * (IntersectionObserver ratios break on very tall sections like the 260vh
 * work reel — a ratio threshold would never fire there.)
 *
 *  - active            : id of the act currently under the viewport center
 *  - globalProgress    : 0..1 across the whole page
 *  - actProgress(id)   : 0..1 within a given act's own scroll span
 *  - on('actchange', fn): fires when the active act changes
 */
import { ACT_IDS } from '../config/theme.js';
import { log } from './log.js';

export class StoryProgress {
  constructor() {
    this.sections = ACT_IDS
      .map((id) => ({ id, el: document.getElementById(`act-${id}`) }))
      .filter((s) => s.el);
    this.active = this.sections[0]?.id ?? null;
    this.globalProgress = 0;
    this._listeners = { actchange: [] };
    this._ticking = false;

    this._update = this._update.bind(this);
    this._onScroll = this._onScroll.bind(this);
    window.addEventListener('scroll', this._onScroll, { passive: true });
    window.addEventListener('resize', this._onScroll, { passive: true });

    this._update();
  }

  on(evt, fn) { (this._listeners[evt] ||= []).push(fn); return fn; }
  _emit(evt, ...a) { (this._listeners[evt] || []).forEach((fn) => fn(...a)); }

  _onScroll() {
    if (!this._ticking) {
      this._ticking = true;
      requestAnimationFrame(this._update);
    }
  }

  _update() {
    this._ticking = false;

    // global 0..1
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    this.globalProgress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;

    // active act = the section under the viewport center line
    const centerY = window.innerHeight * 0.5;
    let current = this.active;
    for (const s of this.sections) {
      const r = s.el.getBoundingClientRect();
      if (r.top <= centerY && r.bottom > centerY) { current = s.id; break; }
    }
    if (current !== this.active) {
      const prev = this.active;
      this.active = current;
      log('story', 'act →', current);
      this._emit('actchange', current, prev);
    }
  }

  /** 0..1 progress within a single act's viewport span (enter → leave). */
  actProgress(id) {
    const s = this.sections.find((x) => x.id === id);
    if (!s) return 0;
    const r = s.el.getBoundingClientRect();
    const vh = window.innerHeight;
    // 0 when the section top hits the viewport bottom, 1 when its bottom hits the top
    const total = r.height + vh;
    const scrolled = vh - r.top;
    return Math.min(1, Math.max(0, scrolled / total));
  }
}
