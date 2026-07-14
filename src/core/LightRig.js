/**
 * LightRig.js — literal three-point lighting.
 *   key   : warm SpotLight (the cursor light) — leads Act I
 *   fill  : soft HemisphereLight — relaxes the scene in Act II+
 *   rim   : cool-ish DirectionalLight tinted to the act accent
 * anime.js tweens .intensity / .color as the story advances.
 * On capable tiers the key light casts real PCF-soft shadows and carries a
 * faint venetian-blind gobo, so the beam reads as light through a window.
 */
import * as THREE from 'three';
import anime from 'animejs';
import { GROUND } from '../config/theme.js';
import caps from './capabilities.js';

export class LightRig {
  constructor(scene) {
    this.key = new THREE.SpotLight(new THREE.Color(GROUND.key), 0, 30, 0.62, 0.75, 1.0);
    this.key.position.set(0, 0.2, 3);
    this.keyTarget = new THREE.Object3D();
    this.keyTarget.position.set(0, 0, 0);
    scene.add(this.keyTarget);
    this.key.target = this.keyTarget;
    this._baseKey = 0; // current mood's key intensity (flare() restores to this)

    if (caps.shadows) {
      this.key.castShadow = true;
      this.key.shadow.mapSize.set(caps.shadowMapSize, caps.shadowMapSize);
      this.key.shadow.camera.near = 0.5;
      this.key.shadow.camera.far = 14;
      this.key.shadow.bias = -0.0004;
      // gobo — SpotLight.map only projects when castShadow is on
      this.key.map = makeGobo();
    }

    this.fill = new THREE.HemisphereLight(0xffffff, 0x090a10, 0.0);
    this.rim = new THREE.DirectionalLight(0x8b5cf6, 0.0);
    this.rim.position.set(-2, 1.5, -1);

    this.ambient = new THREE.AmbientLight(0xffffff, 0.04);

    scene.add(this.key, this.fill, this.rim, this.ambient);
  }

  /** Point the key light at plane coords (x,y in world units), keeping it in front. */
  aim(x, y) {
    this.key.position.x = x;
    this.key.position.y = y + 0.2;
    this.keyTarget.position.set(x, y, 0);
  }

  /** Tween the whole rig to an act's mood. */
  toAct(act, { keyIntensity, fillIntensity, rimIntensity }) {
    this._baseKey = keyIntensity;
    anime.remove([this.key, this.fill, this.rim]);
    anime({ targets: this.key, intensity: keyIntensity, duration: 1100, easing: 'easeOutQuad' });
    anime({ targets: this.fill, intensity: fillIntensity, duration: 1100, easing: 'easeOutQuad' });
    anime({ targets: this.rim, intensity: rimIntensity, duration: 1100, easing: 'easeOutQuad' });
    // tint the rim to the act accent
    const target = new THREE.Color(act.accent);
    const from = this.rim.color.clone();
    const mix = { t: 0 };
    anime({
      targets: mix, t: 1, duration: 1100, easing: 'easeOutQuad',
      update: () => { this.rim.color.copy(from).lerp(target, mix.t); },
    });
  }

  /** The first-move "catch": key snaps up with an elastic overshoot. */
  catch(intensity = 8.0) {
    this._baseKey = intensity;
    anime.remove(this.key);
    anime({ targets: this.key, intensity, duration: 1400, easing: 'easeOutElastic(1, .6)' });
  }

  /** Momentary surge (contact-email hover): swell past the mood, then settle back. */
  flare(on) {
    anime.remove(this.key);
    anime({
      targets: this.key,
      intensity: on ? Math.max(this._baseKey * 1.7, this._baseKey + 2) : this._baseKey,
      duration: on ? 500 : 900,
      easing: on ? 'easeOutQuad' : 'easeOutElastic(1, .7)',
    });
  }
}

/** Soft venetian-blind cookie: vertical slats over a radial falloff, mostly white
 *  so it shapes rather than dims — the beam picks up faint window-light structure. */
function makeGobo() {
  const S = 256;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');

  const radial = g.createRadialGradient(S / 2, S / 2, S * 0.1, S / 2, S / 2, S * 0.52);
  radial.addColorStop(0, '#ffffff');
  radial.addColorStop(1, '#666666');
  g.fillStyle = radial;
  g.fillRect(0, 0, S, S);

  // faint soft slats — multiply a gentle brightness ripple across x
  const slats = 5;
  for (let i = 0; i < slats; i++) {
    const x = ((i + 0.5) / slats) * S;
    const w = S / slats;
    const band = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    band.addColorStop(0.0, 'rgba(0,0,0,0.16)');
    band.addColorStop(0.5, 'rgba(0,0,0,0)');
    band.addColorStop(1.0, 'rgba(0,0,0,0.16)');
    g.fillStyle = band;
    g.fillRect(x - w / 2, 0, w, S);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
