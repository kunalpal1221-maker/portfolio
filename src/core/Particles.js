/**
 * Particles.js — drifting dust in the beam. Additive points, tinted to the act accent.
 * Count comes from the capability budget. Cheap: one BufferGeometry, one draw call.
 * Motion is a slow noise flow-field (see noise.js) — air, not a conveyor belt.
 */
import * as THREE from 'three';
import anime from 'animejs';
import caps from './capabilities.js';
import { GROUND } from '../config/theme.js';
import { flow3 } from './noise.js';

export class Particles {
  constructor(scene) {
    this.count = caps.particleCount;
    this.enabled = this.count > 0;
    if (!this.enabled) return;

    const pos = new Float32Array(this.count * 3);
    const spd = new Float32Array(this.count);
    for (let i = 0; i < this.count; i++) {
      pos[i * 3 + 0] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1;
      spd[i] = 0.02 + Math.random() * 0.06;
    }
    this.speeds = spd;

    this.geo = new THREE.BufferGeometry();
    this.geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));

    this.mat = new THREE.PointsMaterial({
      color: new THREE.Color(GROUND.key),
      size: 0.02,
      transparent: true,
      opacity: 0.7,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      sizeAttenuation: true,
    });

    this.points = new THREE.Points(this.geo, this.mat);
    scene.add(this.points);
  }

  tint(hex) {
    if (!this.enabled) return;
    const to = new THREE.Color(hex);
    const from = this.mat.color.clone();
    const mix = { t: 0 };
    anime({
      targets: mix, t: 1, duration: 1100, easing: 'easeOutQuad',
      update: () => this.mat.color.copy(from).lerp(to, mix.t),
    });
  }

  update(dt, t = 0) {
    if (!this.enabled) return;
    const p = this.geo.attributes.position.array;
    const HX = 6.5, HY = 4.5, HZ = 4;      // wrap bounds
    const FREQ = 0.22;                     // spatial scale of the flow field
    const DRIFT = 0.12;                    // flow strength
    const flow = this._flow ||= { x: 0, y: 0, z: 0 };
    const tt = t * 0.06;                   // field evolves slowly over time

    for (let i = 0; i < this.count; i++) {
      const ix = i * 3;
      // sample the flow field at this particle's position
      flow3(p[ix] * FREQ, p[ix + 1] * FREQ, p[ix + 2] * FREQ, tt, flow);
      // noise current + a whisper of individual buoyancy (dust still rises)
      p[ix]     += flow.x * DRIFT * dt;
      p[ix + 1] += (flow.y * DRIFT + this.speeds[i] * 0.35) * dt;
      p[ix + 2] += flow.z * DRIFT * dt;
      // toroidal wrap on all three axes
      if (p[ix]     >  HX) p[ix]     = -HX; else if (p[ix]     < -HX) p[ix]     = HX;
      if (p[ix + 1] >  HY) p[ix + 1] = -HY; else if (p[ix + 1] < -HY) p[ix + 1] = HY;
      if (p[ix + 2] >  HZ) p[ix + 2] = -HZ; else if (p[ix + 2] < -HZ) p[ix + 2] = HZ;
    }
    this.geo.attributes.position.needsUpdate = true;
    this.points.rotation.y += dt * 0.008;  // barely-there ensemble rotation
  }
}
