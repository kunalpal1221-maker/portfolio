/**
 * idle.js — ambient auto-play trigger.
 * Watches for visitor input; after `timeout` ms of silence it dispatches
 * `keylight:idle` {idle:true}, and {idle:false} the instant they return.
 * Consumers (Portrait's light sweep, the camera drift in webgl-app) decide
 * what "idle" means for them — this module only keeps time.
 */

export function initIdle({ timeout = 6000 } = {}) {
  let idle = false;
  let timer = null;

  const set = (v) => {
    if (idle === v) return;
    idle = v;
    document.dispatchEvent(new CustomEvent('keylight:idle', { detail: { idle } }));
  };

  const poke = () => {
    set(false);
    clearTimeout(timer);
    timer = setTimeout(() => set(true), timeout);
  };

  ['mousemove', 'pointerdown', 'wheel', 'keydown', 'touchstart', 'scroll'].forEach((ev) =>
    window.addEventListener(ev, poke, { passive: true })
  );

  poke(); // arm the timer from load
  return { isIdle: () => idle };
}
