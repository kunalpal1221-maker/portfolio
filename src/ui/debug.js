/**
 * debug.js — the ?debug overlay. Live FPS / act / progress / light intensities.
 * Zero cost (not even created) unless ?debug is in the URL.
 */
import { DEBUG } from '../core/log.js';
import caps from '../core/capabilities.js';

export function initDebug({ stage, story, lightRig }) {
  if (!DEBUG) return;

  const box = document.createElement('div');
  box.className = 'debug';
  document.body.appendChild(box);

  const read = () => {
    const key = lightRig?.key ? lightRig.key.intensity.toFixed(2) : '—';
    const rim = lightRig?.rim ? lightRig.rim.intensity.toFixed(2) : '—';
    box.textContent =
      `KEYLIGHT · debug\n` +
      `fps      ${String(stage?.fps ?? 0).padStart(3)}\n` +
      `act      ${story?.active ?? '—'}\n` +
      `global   ${(story?.globalProgress ?? 0).toFixed(3)}\n` +
      `key int  ${key}\n` +
      `rim int  ${rim}\n` +
      `webgl    ${caps.useWebGL ? 'on' : 'FALLBACK'}\n` +
      `tier     ${caps.tier} · dpr≤${caps.maxDPR}\n` +
      `particle ${caps.particleCount}`;
    requestAnimationFrame(read);
  };
  read();
}
