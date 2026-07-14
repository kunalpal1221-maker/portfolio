/**
 * webgl-app.js — bootstraps the entire Three.js layer.
 * Lazily imported by main.js AFTER first paint, so the DOM hero is visible
 * before any WebGL work happens. Everything here is guarded: if a subsystem
 * fails, the rest keep running.
 */
import anime from 'animejs';
import { Stage } from './Stage.js';
import { LightRig } from './LightRig.js';
import { Portrait } from './Portrait.js';
import { Backdrop } from './Backdrop.js';
import { Nebula } from './Nebula.js';
import { Particles } from './Particles.js';
import { NeuralGraph } from './NeuralGraph.js';
import { Constellation } from './Constellation.js';
import caps from './capabilities.js';
import { guard, log } from './log.js';
import { actById } from '../config/theme.js';
import { initDebug } from '../ui/debug.js';

/** Per-act lighting moods: [key, fill, rim] intensities. */
// r169 uses physical light units — spot intensities need to be generous.
const MOODS = {
  hook:    { keyIntensity: 8.0, fillIntensity: 0.06, rimIntensity: 0.4 },
  about:   { keyIntensity: 3.5, fillIntensity: 0.6, rimIntensity: 0.9 },
  work:    { keyIntensity: 4.5, fillIntensity: 0.4, rimIntensity: 1.2 },
  skills:  { keyIntensity: 3.0, fillIntensity: 0.35, rimIntensity: 1.5 },
  contact: { keyIntensity: 5.5, fillIntensity: 0.3, rimIntensity: 1.0 },
};

/** Per-act presence (0..1) of the persistent scene layers.
 *  Act V is the crane-out: everything returns, small and distant. */
const PRESENCE = {
  hook:    { graph: 0,    constellation: 0,    backdrop: 1.0,  nebula: 0.16 },
  about:   { graph: 0,    constellation: 0,    backdrop: 0.35, nebula: 0.26 },
  work:    { graph: 1,    constellation: 0,    backdrop: 0.15, nebula: 0.30 },
  skills:  { graph: 0.10, constellation: 1,    backdrop: 0.10, nebula: 0.30 },
  contact: { graph: 0.30, constellation: 0.40, backdrop: 0.45, nebula: 0.38 },
};

export function initWebGL({ story }) {
  const canvas = document.getElementById('webgl');
  if (!canvas) return null;

  const stage = new Stage(canvas);
  const rig = new LightRig(stage.scene);
  const portrait = guard('portrait', () => new Portrait(stage, rig));
  const backdrop = guard('backdrop', () => new Backdrop(stage.scene));
  const nebula = caps.nebula ? guard('nebula', () => new Nebula(stage.scene)) : null;
  const particles = guard('particles', () => new Particles(stage.scene));
  const graph = guard('graph', () => new NeuralGraph(stage.scene));
  const constellation = guard('constellation', () => new Constellation(stage.scene));

  // DOM ↔ WebGL cross-talk (events fired by act3/act4/cinema modules)
  document.addEventListener('keylight:cardfocus', (e) => graph?.focus(e.detail.index));
  document.addEventListener('keylight:skillhover', (e) => constellation?.highlight(e.detail.group));
  document.addEventListener('keylight:contacthover', (e) => rig.flare(!!e.detail?.on));

  // bloom only on capable GPUs — dynamic import keeps it out of the critical path
  let postfx = null;
  if (caps.bloom) {
    import('./PostFX.js')
      .then(({ PostFX }) => { postfx = guard('postfx', () => new PostFX(stage)); })
      .catch(() => log('postfx', 'skipped'));
  }

  // ---- per-frame systems ----
  const parallax = { x: 0, y: 0, tx: 0, ty: 0 };
  let idle = false;
  document.addEventListener('keylight:idle', (e) => { idle = !!e.detail?.idle; });
  if (!caps.coarsePointer) {
    window.addEventListener('mousemove', (e) => {
      parallax.tx = (e.clientX / window.innerWidth - 0.5) * 0.25;
      parallax.ty = (e.clientY / window.innerHeight - 0.5) * -0.18;
    }, { passive: true });
  }

  stage.onFrame((dt, t) => {
    portrait?.update(dt, t);
    nebula?.update(dt, t);
    particles?.update(dt, t);
    graph?.update(dt);
    constellation?.update(dt);
    // idle auto-play: the camera drifts on its own slow orbit until input returns
    if (idle) {
      parallax.tx = Math.sin(t * 0.1) * 0.3;
      parallax.ty = Math.cos(t * 0.07) * 0.18;
    }
    // gentle camera parallax around its current dolly position
    parallax.x += (parallax.tx - parallax.x) * 0.04;
    parallax.y += (parallax.ty - parallax.y) * 0.04;
    stage.camera.position.x = parallax.x;
    stage.camera.position.y = parallax.y;
    stage.camera.lookAt(0.4, 0, 0);
  });

  // ---- act transitions: dolly + mood + tint, all from the single story source ----
  let booted = false;
  const applyAct = (id) => {
    const act = actById(id);
    const mood = MOODS[id];
    if (!act || !mood) return;

    // the hook stays DARK until the visitor's first move triggers the catch —
    // don't let the act transition pre-light the face
    const keyIntensity = id === 'hook' && portrait && !portrait.caught ? 0 : mood.keyIntensity;
    rig.toAct(act, { ...mood, keyIntensity });
    particles?.tint(act.accent);

    // persistent-layer presence + color per act (kept alive, never disposed —
    // Act V's crane-out needs them to still exist)
    const pres = PRESENCE[id];
    graph?.setPresence(pres.graph);
    constellation?.setPresence(pres.constellation);
    backdrop?.setPresence(pres.backdrop);
    nebula?.toAct(act, pres.nebula);
    graph?.tint(act.accent);
    constellation?.tint(act.accent);

    // a quick bloom swell marks the cut between acts (skip the very first apply)
    if (booted && postfx?.bloom) {
      anime.remove(postfx.bloom);
      anime({
        targets: postfx.bloom,
        keyframes: [
          { strength: 1.65, duration: 300, easing: 'easeOutQuad' },
          { strength: 1.2, duration: 900, easing: 'easeOutQuad' },
        ],
      });
    }

    anime.remove(stage.camera.position);
    anime({
      targets: stage.camera.position,
      z: act.camZ,
      duration: 1400,
      easing: 'easeInOutQuad',
    });

    // portrait recedes into the story after the hook, returns for the crane-out
    if (portrait) {
      const o = id === 'hook' ? 1 : id === 'contact' ? 0.5 : 0.22;
      const state = { v: portrait.mat.opacity };
      anime({
        targets: state, v: o, duration: 1100, easing: 'easeOutQuad',
        update: () => portrait.setOpacity(state.v),
      });
    }
  };

  applyAct(story.active);
  booted = true;
  story.on('actchange', applyAct);

  stage.start();
  initDebug({ stage, story, lightRig: rig });
  log('webgl', 'layer running');
  return { stage, rig, portrait, particles };
}
