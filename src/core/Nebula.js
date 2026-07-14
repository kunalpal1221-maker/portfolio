/**
 * Nebula.js — a slow fbm-noise aurora on a plane far behind the scene.
 * This is the WebGL half of the "dynamic background": where the CSS orbs are
 * big soft blobs, this layer adds drifting structure — banks of colored haze
 * that curl and breathe. Colors retarget to each act's orb palette.
 * Gated by caps.nebula (skipped on low tier — it's pure fragment cost).
 */
import * as THREE from 'three';
import anime from 'animejs';

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uIntensity;
  uniform vec3 uColA;
  uniform vec3 uColB;
  uniform vec3 uAccent;

  // hash-based value noise (matches the spirit of core/noise.js, in GLSL)
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(17.3, 9.1);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 p = vUv * vec2(3.2, 1.9);
    float t = uTime * 0.02;

    // domain-warped fbm — the warp is what makes it curl instead of scroll
    vec2 q = vec2(fbm(p + vec2(t, -t * 0.7)), fbm(p + vec2(-t * 0.6, t)));
    float n = fbm(p + q * 1.6 + vec2(t * 0.5, 0.0));

    // two color banks + a thin accent seam where the field is densest
    vec3 col = mix(uColA, uColB, smoothstep(0.35, 0.75, n));
    col += uAccent * smoothstep(0.68, 0.9, n) * 0.35;

    // vertical fade so it doesn't fog the copy near the center line
    float band = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.75, vUv.y);
    float alpha = smoothstep(0.42, 0.85, n) * band * uIntensity;

    gl_FragColor = vec4(col, alpha);
  }
`;

export class Nebula {
  constructor(scene) {
    this.uniforms = {
      uTime: { value: 0 },
      uIntensity: { value: 0.0 },
      uColA: { value: new THREE.Color('#4C1D95') },
      uColB: { value: new THREE.Color('#1E3A8A') },
      uAccent: { value: new THREE.Color('#8B5CF6') },
    };
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: this.uniforms,
      transparent: true,
      depthWrite: false,
    });
    this.mesh = new THREE.Mesh(new THREE.PlaneGeometry(46, 26), mat);
    this.mesh.position.set(0, 0, -7);
    this.mesh.renderOrder = -1; // always behind the transparent set-pieces
    scene.add(this.mesh);
  }

  update(dt, t) {
    this.uniforms.uTime.value = t;
  }

  /** Retarget the haze to an act's palette + strength. */
  toAct(act, intensity) {
    const tweenColor = (uniform, hex) => {
      const from = uniform.value.clone();
      const to = new THREE.Color(hex);
      const mix = { t: 0 };
      anime({
        targets: mix, t: 1, duration: 1400, easing: 'easeInOutQuad',
        update: () => { uniform.value.copy(from).lerp(to, mix.t); },
      });
    };
    tweenColor(this.uniforms.uColA, act.orbA);
    tweenColor(this.uniforms.uColB, act.orbB);
    tweenColor(this.uniforms.uAccent, act.accent);
    const s = { v: this.uniforms.uIntensity.value };
    anime({
      targets: s, v: intensity, duration: 1400, easing: 'easeInOutQuad',
      update: () => { this.uniforms.uIntensity.value = s.v; },
    });
  }
}
