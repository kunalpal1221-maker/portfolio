/**
 * PostFX.js — UnrealBloom so the warm key light actually glows.
 * Guarded: only wired up on capable GPUs (caps.bloom). Otherwise the Stage
 * renders straight through and this module is never imported.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

export class PostFX {
  constructor(stage) {
    this.stage = stage;
    const size = new THREE.Vector2(window.innerWidth, window.innerHeight);

    this.composer = new EffectComposer(stage.renderer);
    this.composer.addPass(new RenderPass(stage.scene, stage.camera));

    // strength, radius, threshold — tuned for the additive glow sources
    // (graph pulses, constellation nodes, key spotlight). Threshold low so
    // the amber pulses bleed; strength shy of where text-backdrop halos start.
    this.bloom = new UnrealBloomPass(size, 1.2, 0.7, 0.15);
    this.composer.addPass(this.bloom);

    // applies the renderer's tone mapping (ACES) + sRGB conversion — without
    // this the composer path skips both and the scene reads flat/washed
    this.composer.addPass(new OutputPass());

    // hand the Stage a custom render + resize hook
    stage.setRenderHook({
      render: () => this.composer.render(),
      resize: (w, h) => {
        this.composer.setSize(w, h);
        this.bloom.setSize(w, h);
      },
    });
  }
}
