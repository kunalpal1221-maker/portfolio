/**
 * ColorWorld.js — the vibrant per-act atmosphere (CSS side).
 * On each act change it crossfades the CSS custom properties that drive the
 * accent color and the static base gradient. The animated color wash itself
 * now lives in PaperBackground.js (Paper Shaders mesh gradient); the
 * --grad-from/--grad-to writes remain because .bg-gradient is the no-WebGL /
 * pre-mount base layer underneath the shader.
 */
import { actById } from '../config/theme.js';

export class ColorWorld {
  constructor(story) {
    this.root = document.documentElement;
    this.current = null;

    this.apply(story.active, true);
    story.on('actchange', (id) => this.apply(id));
  }

  apply(id, instant = false) {
    const act = actById(id);
    if (!act || id === this.current) return;
    this.current = id;

    // CSS var crossfade (the .bg-gradient transition handles the tween).
    const s = this.root.style;
    s.setProperty('--accent', act.accent);
    s.setProperty('--accent-soft', hexToRgba(act.accent, 0.16));
    s.setProperty('--grad-from', act.from);
    s.setProperty('--grad-to', act.to);
  }
}

function hexToRgba(hex, a) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/(.)/g, '$1$1') : h, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}
