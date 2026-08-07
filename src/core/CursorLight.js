/**
 * CursorLight.js — aims the key light at the cursor.
 * Raycasts the pointer onto the z=0 plane so the light lands exactly under it.
 * The aim is critically-damped (lerped) so the light has physical lag.
 * Touch / reduced-motion devices get a slow automatic light-sweep instead;
 * pointer devices get the same sweep whenever `keylight:idle` reports idleness.
 */
import * as THREE from 'three';
import caps from './capabilities.js';

export class CursorLight {
  constructor(stage, lightRig) {
    this.stage = stage;
    this.rig = lightRig;
    this.caught = false;
    this.pointer = new THREE.Vector2(0, 0);
    this.ray = new THREE.Raycaster();
    this.plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0); // z = 0
    this.hit = new THREE.Vector3();

    // aim smoothing: events write the target, update() eases the actual beam
    this.aimT = new THREE.Vector2(0.95, 0);
    this.aimC = new THREE.Vector2(0.95, 0);
    this._idle = false;

    if (caps.coarsePointer || caps.reducedMotion) {
      this._autoSweep();                 // no pointer → sweep the light + reveal
    } else {
      this._bindPointer();
      // ambient auto-play: after the visitor goes quiet, the light wanders on its own
      document.addEventListener('keylight:idle', (e) => { this._idle = !!e.detail?.idle; });
    }
  }

  _screenToPlane(clientX, clientY) {
    this.pointer.x = (clientX / window.innerWidth) * 2 - 1;
    this.pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    this.ray.setFromCamera(this.pointer, this.stage.camera);
    this.ray.ray.intersectPlane(this.plane, this.hit);
    return this.hit;
  }

  _bindPointer() {
    window.addEventListener('mousemove', (e) => {
      const p = this._screenToPlane(e.clientX, e.clientY);
      this.aimT.set(p.x, p.y);
      if (!this.caught) { this.caught = true; this.rig.catch(); document.dispatchEvent(new CustomEvent('keylight:caught')); }
    }, { passive: true });
  }

  _autoSweep() {
    // reveal immediately at a gentle level, then sweep the light in a slow figure.
    this.rig.catch(6.0);
    this.caught = true;
    document.dispatchEvent(new CustomEvent('keylight:caught'));
    this._sweep = true;

    // gyro nudge on phones that expose it
    if (caps.coarsePointer && window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', (e) => {
        const gx = (e.gamma || 0) / 45;   // -1..1 left/right
        const gy = (e.beta || 0) / 90;    // tilt
        this.aimT.set(gx * 1.2 + 0.9, -gy * 0.8);
        this._sweep = false;              // user tilt overrides the auto sweep
      });
    }
  }

  update(dt, t) {
    if (this._sweep || (this._idle && this.caught)) {
      this.aimT.x = 0.95 + Math.sin(t * 0.5) * 0.9;
      this.aimT.y = Math.cos(t * 0.37) * 0.7;
    }
    // critically-damped chase — frame-rate independent
    const k = 1 - Math.exp(-7 * dt);
    this.aimC.lerp(this.aimT, k);
    this.rig.aim(this.aimC.x, this.aimC.y);
  }
}
