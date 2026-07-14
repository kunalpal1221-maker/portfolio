/**
 * PaperBackground.js — the dynamic color-wash background, as a Paper Shaders
 * mesh gradient (replaces the old CSS orb blobs).
 *
 * This is a second, deliberately isolated canvas + render loop — same precedent
 * as Lenis's dedicated RAF in smoothScroll.js. It sits in the fixed background
 * stack (z -3), *under* the Stage canvas, never competes with the interactive
 * scene for GPU state, and — unlike the old Nebula-only setup — runs for
 * CSS-fallback visitors too, so no-Three.js devices still get a living
 * background. ShaderMount pauses itself when the tab is hidden and stops its
 * RAF entirely at speed 0 (which is how reduced-motion gets a static frame).
 *
 * The .bg-gradient CSS layer stays underneath as the no-WebGL / pre-mount base.
 */
import {
  ShaderMount,
  meshGradientFragmentShader,
  getShaderColorFromString,
} from '@paper-design/shaders';
import anime from 'animejs';
import { GROUND, actById } from '../config/theme.js';
import caps from './capabilities.js';
import { log } from './log.js';

// one color spot per palette slot: deep stage anchor + the act's four hues
const actColors = (act) => [
  GROUND.stage, act.from, act.to, act.orbA, act.orbB,
].map(getShaderColorFromString);

export class PaperBackground {
  constructor(story) {
    if (!caps.paperShader) return; // no WebGL at all → the CSS gradient base stays

    const host = document.querySelector('.bg-shader');
    const act = actById(story.active);
    if (!host || !act) return;

    this.colors = actColors(act);
    this.mount = new ShaderMount(
      host,
      meshGradientFragmentShader,
      {
        u_colors: this.colors,
        u_colorsCount: this.colors.length,
        u_distortion: 0.9,   // organic spot warping
        u_swirl: 0.35,       // gentle vortex, not a whirlpool
        u_grainMixer: 0,
        u_grainOverlay: 0,   // film grain already comes from .bg-grain
        // sizing uniforms (fit: cover)
        u_fit: 2, u_scale: 1, u_rotation: 0,
        u_originX: 0.5, u_originY: 0.5, u_offsetX: 0, u_offsetY: 0,
        u_worldWidth: 0, u_worldHeight: 0,
      },
      undefined,
      caps.reducedMotion ? 0 : 0.5,          // speed 0 = one static frame, no RAF
      Math.random() * 40000,                  // don't start every visit on frame 0
      caps.tier === 'low' ? 1 : 2,            // minPixelRatio
      caps.tier === 'low' ? 1280 * 720 * 2 : undefined // maxPixelCount budget
    );

    story.on('actchange', (id) => this.toAct(id));
    log('paperbg', `mesh gradient up · tier ${caps.tier}`);
  }

  /** Crossfade the five color spots to the new act's palette. */
  toAct(id) {
    const act = actById(id);
    if (!act || !this.mount) return;
    const from = this.colors.map((c) => [...c]);
    const to = actColors(act);
    this.anim?.pause();
    const mix = { t: 0 };
    this.anim = anime({
      targets: mix, t: 1, duration: 1400, easing: 'easeInOutQuad',
      update: () => {
        this.colors = from.map((f, i) => f.map((v, ch) => v + (to[i][ch] - v) * mix.t));
        this.mount.setUniforms({ u_colors: this.colors });
      },
    });
  }
}
