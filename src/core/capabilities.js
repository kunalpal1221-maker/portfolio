/**
 * capabilities.js — decide, once, what this device/browser can do.
 * Everything downstream reads these flags instead of re-sniffing.
 */

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch (e) {
    return false;
  }
}

function deviceTier() {
  // Crude but effective: memory + cores + touch → low / mid / high.
  const mem = navigator.deviceMemory || 4;
  const cores = navigator.hardwareConcurrency || 4;
  if (mem <= 2 || cores <= 2) return 'low';
  if (mem >= 8 && cores >= 8) return 'high';
  return 'mid';
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
const webgl = hasWebGL();
const tier = deviceTier();

// The master switch: run the full Three.js experience, or the CSS fallback?
const useWebGL = webgl && !reducedMotion;

export const caps = {
  webgl,
  reducedMotion,
  coarsePointer,          // touch device → no hover; hero uses gyro/auto-sweep
  tier,                   // 'low' | 'mid' | 'high'
  useWebGL,
  // Feature budget derived from tier:
  maxDPR: tier === 'low' ? 1 : 2,
  particleCount: reducedMotion ? 0 : tier === 'low' ? 400 : tier === 'high' ? 1500 : 900,
  bloom: useWebGL && tier !== 'low',
  // real shadow maps (key light + portrait + backdrop) — too costly on low tier
  shadows: useWebGL && tier !== 'low',
  shadowMapSize: tier === 'high' ? 2048 : 1024,
  // the fbm nebula background plane (fragment-shader cost scales with pixels)
  nebula: useWebGL && tier !== 'low',
  // Paper Shaders mesh-gradient background — deliberately NOT gated on useWebGL:
  // it needs a WebGL context of its own, but runs even for reduced-motion
  // (static frame) and CSS-fallback visitors. Only a total lack of WebGL skips it.
  paperShader: webgl,
};

export default caps;
