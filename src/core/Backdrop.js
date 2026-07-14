/**
 * Backdrop.js — a dark wall floating behind the portrait that catches the
 * key light's cone and the portrait's real cast shadow. Edges fade out via
 * an alpha map so it melts into the CSS background stack instead of ending
 * in a hard rectangle. This is what turns "lit plane" into "lit room".
 */
import * as THREE from 'three';
import anime from 'animejs';
import caps from './capabilities.js';

export class Backdrop {
  constructor(scene) {
    const geo = new THREE.PlaneGeometry(11, 7.5);
    this.mat = new THREE.MeshStandardMaterial({
      color: 0x11131f,          // a shade above the stage color, so the light pool reads
      roughness: 0.96,
      metalness: 0.0,
      transparent: true,
      opacity: 1,
      alphaMap: makeFalloff(),
      depthWrite: false,        // it's an atmosphere piece, not an occluder
    });
    this.mesh = new THREE.Mesh(geo, this.mat);
    this.mesh.position.set(0.7, 0, -1.4); // behind the portrait (z=0)
    if (caps.shadows) this.mesh.receiveShadow = true;
    scene.add(this.mesh);
  }

  /** Per-act presence — strong in the hook (the noir wall), faint later. */
  setPresence(p) {
    const state = { v: this.mat.opacity };
    anime({
      targets: state, v: p, duration: 1100, easing: 'easeOutQuad',
      update: () => { this.mat.opacity = state.v; },
    });
  }
}

/** Radial white→black falloff so the wall has no visible edges. */
function makeFalloff() {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(S / 2, S / 2, S * 0.05, S / 2, S / 2, S * 0.5);
  grad.addColorStop(0.0, '#ffffff');
  grad.addColorStop(0.55, '#b0b0b0');
  grad.addColorStop(1.0, '#000000');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  return new THREE.CanvasTexture(c);
}
