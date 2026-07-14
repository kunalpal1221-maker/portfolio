/**
 * Constellation.js — Act IV's set-piece. Skills as real objects in space:
 * an InstancedMesh of small glowing spheres (scale/brightness = proficiency
 * weight from config/content.js), lines linking skills within a group,
 * the whole cluster in a slow autonomous orbit.
 *
 * The DOM pill list stays the readable/accessible layer — this is the
 * atmosphere behind it, and hovering a pill flares its group up here.
 */
import * as THREE from 'three';
import anime from 'animejs';
import { skills } from '../config/content.js';

/* deterministic jitter (stable layout across loads) */
function det(i, salt) {
  const x = Math.sin(i * 269.5 + salt * 183.3) * 43758.5453;
  return x - Math.floor(x);
}

export class Constellation {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.position.set(0.6, 0, -2.2);
    this.group.visible = false;
    this._presence = 0;
    this._highlight = null;

    const n = skills.length;

    // ---- layout: each skill group owns a sector of the cloud ----
    const groups = [...new Set(skills.map((s) => s.group))];
    this.positions = skills.map((s, i) => {
      const sector = (groups.indexOf(s.group) / groups.length) * Math.PI * 2;
      const a = sector + (det(i, 1) - 0.5) * 1.5;
      const r = 1.4 + det(i, 2) * 1.1;
      return new THREE.Vector3(
        Math.cos(a) * r,
        (det(i, 3) - 0.5) * 2.2,
        Math.sin(a) * r * 0.6
      );
    });

    // ---- nodes: instanced spheres, scale = weight ----
    const sphereGeo = new THREE.SphereGeometry(0.055, 12, 12);
    this.nodeMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#F97316'),
      transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.mesh = new THREE.InstancedMesh(sphereGeo, this.nodeMat, n);
    const m = new THREE.Matrix4();
    const c = new THREE.Color();
    skills.forEach((s, i) => {
      const scale = 0.7 + s.weight * 1.1;
      m.compose(this.positions[i], new THREE.Quaternion(), new THREE.Vector3(scale, scale, scale));
      this.mesh.setMatrixAt(i, m);
      // brightness = weight (instance color multiplies material color)
      this.mesh.setColorAt(i, c.setScalar(0.35 + s.weight * 0.65));
    });
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;

    // ---- edges: all pairs within a group (groups are small) ----
    const segs = [];
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        if (skills[i].group === skills[j].group) {
          segs.push(...this.positions[i].toArray(), ...this.positions[j].toArray());
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(segs), 3));
    this.lineMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#F97316'),
      transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.lines = new THREE.LineSegments(lineGeo, this.lineMat);

    this.group.add(this.mesh, this.lines);
    scene.add(this.group);
  }

  /** DOM pill hover cross-talk: flare one group, quiet the rest. */
  highlight(groupName) {
    this._highlight = groupName;
    const c = new THREE.Color();
    skills.forEach((s, i) => {
      const base = 0.35 + s.weight * 0.65;
      const v = groupName == null ? base : s.group === groupName ? Math.min(1, base * 1.6) : base * 0.3;
      this.mesh.setColorAt(i, c.setScalar(v));
    });
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  /** Fade the whole set-piece in/out (0 hides + skips updates). */
  setPresence(target, duration = 1100) {
    // persistent tween state — see NeuralGraph.setPresence for why
    const state = (this._presState ||= { v: this._presence });
    anime.remove(state);
    anime({
      targets: state, v: target, duration, easing: 'easeInOutQuad',
      update: () => {
        this._presence = state.v;
        this.nodeMat.opacity = 0.9 * state.v;
        this.lineMat.opacity = 0.14 * state.v;
        this.group.visible = state.v > 0.003;
      },
    });
  }

  /** Re-tint to the act accent. */
  tint(hex) {
    const to = new THREE.Color(hex);
    const fromN = this.nodeMat.color.clone();
    const fromL = this.lineMat.color.clone();
    const mix = { t: 0 };
    anime({
      targets: mix, t: 1, duration: 1100, easing: 'easeOutQuad',
      update: () => {
        this.nodeMat.color.copy(fromN).lerp(to, mix.t);
        this.lineMat.color.copy(fromL).lerp(to, mix.t);
      },
    });
  }

  update(dt) {
    if (!this.group.visible) return;
    this.group.rotation.y += dt * 0.07;               // slow autonomous orbit
    this.group.rotation.x = Math.sin(performance.now() * 0.00006) * 0.08;
  }
}
