/**
 * smoothScroll.js — Lenis, driven by GSAP's ticker (the standard recipe).
 *
 * Deliberately NOT piggybacked on Stage's loop: Stage only exists when
 * caps.useWebGL is true, but Lenis should smooth-scroll for everyone except
 * prefers-reduced-motion (a no-WebGL visitor still wants inertial scroll).
 * GSAP's ticker replaces the old hand-rolled RAF here so ScrollTrigger and
 * Lenis update on the same frame — ScrollTrigger reads scroll position
 * *through* Lenis (lenis.on('scroll', ScrollTrigger.update)), which is the
 * same underlying value StoryProgress reads. StoryProgress stays the only
 * interpreter of scroll (act detection, progress math); ScrollTrigger is just
 * another consumer, like the Three.js uniforms.
 *
 * Lenis drives the native `scroll` event under the hood, so StoryProgress's
 * existing scroll/resize listeners and act3-work.js's getBoundingClientRect
 * reads keep working completely unchanged.
 */
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import caps from './capabilities.js';
import { log } from './log.js';

gsap.registerPlugin(ScrollTrigger);

export function initSmoothScroll() {
  if (caps.reducedMotion) return null; // respect the OS preference, no lerped scroll

  const lenis = new Lenis({
    duration: 1.3,
    // custom expo-out: quick response to input, long cinematic settle
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1,
    anchors: true,      // hero CTA (#act-work) etc. ride the Lenis easing
  });

  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000)); // ticker is seconds, raf wants ms
  gsap.ticker.lagSmoothing(0); // don't let GSAP "catch up" time — Lenis owns pacing

  log('scroll', 'lenis running on gsap ticker');
  return lenis;
}
