/**
 * Stage.js — owns the ONE WebGLRenderer, scene, camera, and the ONE animation loop.
 * Every animated system registers via stage.onFrame(fn). Nothing else calls rAF.
 * Loop auto-pauses when the tab is hidden.
 */
import * as THREE from 'three';
import caps from './capabilities.js';
import { log } from './log.js';

export class Stage {
  constructor(canvas) {
    this.canvas = canvas;
    this.frameCbs = [];
    this.running = false;
    this.renderHook = null;   // PostFX may override how we render
    this.clock = new THREE.Clock();
    this.fps = 0;
    this._acc = 0;
    this._frames = 0;

    this.scene = new THREE.Scene();

    this.camera = new THREE.PerspectiveCamera(50, this._aspect(), 0.1, 100);
    this.camera.position.set(0, 0, 3.2);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: caps.tier !== 'low',
      alpha: true,                 // transparent — CSS gradient/orbs show through
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(0x000000, 0); // fully transparent clear
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, caps.maxDPR));
    this.renderer.setSize(window.innerWidth, window.innerHeight);

    // cinematic response curve — soft highlight roll-off instead of hard clipping.
    // exposure lifted to compensate for ACES compressing the (already generous) lights.
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;

    if (caps.shadows) {
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    }

    this._onResize = this._onResize.bind(this);
    this._loop = this._loop.bind(this);
    this._onVisibility = this._onVisibility.bind(this);
    window.addEventListener('resize', this._onResize, { passive: true });
    document.addEventListener('visibilitychange', this._onVisibility);

    log('stage', 'renderer ready', { dpr: this.renderer.getPixelRatio(), tier: caps.tier });
  }

  _aspect() { return window.innerWidth / Math.max(1, window.innerHeight); }

  onFrame(fn) { this.frameCbs.push(fn); return fn; }

  setRenderHook(fn) { this.renderHook = fn; }

  start() {
    if (this.running) return;
    this.running = true;
    this.clock.start();
    this._raf = requestAnimationFrame(this._loop);
  }

  stop() {
    this.running = false;
    if (this._raf) cancelAnimationFrame(this._raf);
  }

  _onVisibility() {
    if (document.hidden) this.stop();
    else this.start();
  }

  _onResize() {
    const w = window.innerWidth, h = window.innerHeight;
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, caps.maxDPR));
    this.renderer.setSize(w, h);
    if (this.renderHook && this.renderHook.resize) this.renderHook.resize(w, h);
  }

  _loop() {
    if (!this.running) return;
    const dt = Math.min(this.clock.getDelta(), 0.05); // clamp big gaps (tab return)
    const t = this.clock.elapsedTime;

    // fps meter (updated ~2x/sec)
    this._acc += dt; this._frames++;
    if (this._acc >= 0.5) { this.fps = Math.round(this._frames / this._acc); this._acc = 0; this._frames = 0; }

    for (let i = 0; i < this.frameCbs.length; i++) {
      try { this.frameCbs[i](dt, t); } catch (e) { /* one bad system won't kill the loop */ }
    }

    if (this.renderHook && this.renderHook.render) this.renderHook.render();
    else this.renderer.render(this.scene, this.camera);

    this._raf = requestAnimationFrame(this._loop);
  }
}
