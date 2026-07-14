/**
 * main.js — KEYLIGHT entry point.
 * Boot order matters:
 *   1. styles + content into the DOM (instant, no framework)
 *   2. StoryProgress (single scroll truth) + ColorWorld + UI
 *   3. act choreography (DOM side)
 *   4. WebGL layer — lazy-imported after first paint, or CSS fallback
 */
import './styles/variables.css';
import './styles/reset.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/acts.css';

import caps from './core/capabilities.js';
import { guard, log } from './core/log.js';
import { initSmoothScroll } from './core/smoothScroll.js';
import { StoryProgress } from './core/StoryProgress.js';
import { ColorWorld } from './core/ColorWorld.js';
import { PaperBackground } from './core/PaperBackground.js';
import { initIdle } from './core/idle.js';
import { renderContent } from './ui/render-content.js';
import { initCursor } from './ui/cursor.js';
import { initMagnetic } from './ui/magnetic.js';
import { initRail } from './ui/rail.js';
import { initReveal } from './ui/reveal.js';
import { initCinema } from './ui/cinema.js';
import { initTilt } from './ui/tilt.js';
import { initTransmission } from './ui/transmission.js';
import { initLocalTime } from './ui/localtime.js';
import { initDebug } from './ui/debug.js';
import { initAct1 } from './acts/act1-hook.js';
import { initAct2 } from './acts/act2-about.js';
import { initAct3 } from './acts/act3-work.js';
import { initAct4 } from './acts/act4-skills.js';

// 1 — content first: the page is fully readable even if everything below fails
guard('content', renderContent);

// 2 — smooth scroll (own RAF loop, independent of the WebGL layer), then scroll truth + chrome
const lenis = guard('smoothscroll', initSmoothScroll);
const story = new StoryProgress();
guard('colorworld', () => new ColorWorld(story));
guard('paperbg', () => new PaperBackground(story));
guard('rail', () => initRail(story, lenis));
guard('reveal', initReveal);
guard('cursor', initCursor);
guard('magnetic', initMagnetic);
guard('cinema', () => initCinema(story));
guard('tilt', initTilt);
guard('transmission', initTransmission);
guard('localtime', initLocalTime);
// ambient auto-play clock — consumers listen for `keylight:idle`
if (!caps.coarsePointer && !caps.reducedMotion) guard('idle', initIdle);

// 3 — act choreography (DOM side)
guard('act1', initAct1);
guard('act2', initAct2);
guard('act3', initAct3);
guard('act4', () => initAct4(story));

// 4 — the light itself
if (caps.useWebGL) {
  // lazy: let the hero paint first, then boot the 3D layer
  const boot = () =>
    import('./core/webgl-app.js')
      .then(({ initWebGL }) => guard('webgl', () => initWebGL({ story })))
      .catch((e) => { log('webgl', 'failed to load, falling back', e); cssFallback(); });
  if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 1200 });
  else setTimeout(boot, 250);
} else {
  cssFallback();
}

/**
 * CSS-only spotlight: the portrait hint becomes visible and a radial mask
 * follows the cursor. The "you hold the light" idea survives without WebGL.
 */
function cssFallback() {
  document.body.classList.add('no-webgl');
  log('fallback', 'CSS spotlight mode', { webgl: caps.webgl, reducedMotion: caps.reducedMotion });

  const hint = document.querySelector('.hero__portrait-hint');
  let caught = false;
  if (hint && !caps.coarsePointer && !caps.reducedMotion) {
    window.addEventListener('mousemove', (e) => {
      const r = hint.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      hint.style.setProperty('--spot-x', `${x}%`);
      hint.style.setProperty('--spot-y', `${y}%`);
      if (!caught) { caught = true; document.dispatchEvent(new CustomEvent('keylight:caught')); }
    }, { passive: true });
  } else {
    // touch / reduced motion: show it lit, reveal immediately
    hint?.style.setProperty('--spot-x', '42%');
    hint?.style.setProperty('--spot-y', '40%');
    document.dispatchEvent(new CustomEvent('keylight:caught'));
  }

  initDebug({ stage: null, story, lightRig: null });
}
