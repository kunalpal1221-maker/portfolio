/**
 * NeuralGraph.js — Act III's set-piece. A loose 3D graph floating behind the
 * project reel; warm amber pulses travel its edges and steer toward the node
 * anchoring whichever project card is focused — "a signal moving through the
 * network" made literal.
 *
 * Budget: one LineSegments + two Points objects (nodes, pulses). No per-frame
 * allocation. Lives for the whole session; acts control it via setPresence().
 */
import * as THREE from 'three';
import anime from 'animejs';
import caps from './capabilities.js';
import { GROUND } from '../config/theme.js';

const NODE_COUNT = { low: 14, mid: 24, high: 34 };
const PULSE_COUNT = { low: 2, mid: 4, high: 6 };

/* deterministic pseudo-random from an index — layout is stable across loads */
function det(i, salt) {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x); // [0,1)
}

export class NeuralGraph {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.position.set(0, 0, -2.6);       // behind the content plane
    this.group.visible = false;
    this._presence = 0;                         // 0..1 master opacity
    this.focusNode = 0;

    const n = NODE_COUNT[caps.tier] ?? 24;

    // ---- nodes: a flat-ish cloud, wider than tall, like a network diagram ----
    this.nodes = [];
    for (let i = 0; i < n; i++) {
      this.nodes.push(new THREE.Vector3(
        (det(i, 1) - 0.5) * 9.0,
        (det(i, 2) - 0.5) * 4.2,
        (det(i, 3) - 0.5) * 2.0
      ));
    }

    // ---- edges: each node → its 2 nearest neighbours (deduped) ----
    const edgeSet = new Set();
    this.adjacency = Array.from({ length: n }, () => []);
    for (let i = 0; i < n; i++) {
      const dists = this.nodes
        .map((p, j) => ({ j, d: i === j ? Infinity : this.nodes[i].distanceToSquared(p) }))
        .sort((a, b) => a.d - b.d);
      for (let k = 0; k < 2; k++) {
        const j = dists[k].j;
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!edgeSet.has(key)) {
          edgeSet.add(key);
          this.adjacency[i].push(j);
          this.adjacency[j].push(i);
        }
      }
    }
    this.edges = [...edgeSet].map((k) => k.split('-').map(Number));

    // line geometry
    const linePos = new Float32Array(this.edges.length * 6);
    this.edges.forEach(([a, b], e) => {
      linePos.set([...this.nodes[a].toArray(), ...this.nodes[b].toArray()], e * 6);
    });
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
    this.lineMat = new THREE.LineBasicMaterial({
      color: new THREE.Color('#8B5CF6'),
      transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    this.lines = new THREE.LineSegments(lineGeo, this.lineMat);

    // node points
    const nodePos = new Float32Array(n * 3);
    this.nodes.forEach((p, i) => nodePos.set(p.toArray(), i * 3));
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3));
    this.nodeMat = new THREE.PointsMaterial({
      color: new THREE.Color('#8B5CF6'), size: 0.09,
      transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    this.nodePoints = new THREE.Points(nodeGeo, this.nodeMat);

    // ---- pulses: bright amber travellers ----
    const pc = PULSE_COUNT[caps.tier] ?? 4;
    this.pulses = Array.from({ length: pc }, (_, i) => ({
      edge: this.edges[i % this.edges.length],
      t: det(i, 7),                    // progress along current edge
      speed: 0.55 + det(i, 9) * 0.5,
      from: this.edges[i % this.edges.length][0],
    }));
    const pulsePos = new Float32Array(pc * 3);
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
    this.pulseMat = new THREE.PointsMaterial({
      color: new THREE.Color(GROUND.key), size: 0.16,
      transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false, sizeAttenuation: true,
    });
    this.pulsePoints = new THREE.Points(pulseGeo, this.pulseMat);

    this.group.add(this.lines, this.nodePoints, this.pulsePoints);
    scene.add(this.group);

    // anchors: one well-spread node per project card (spread by construction)
    this.anchors = [Math.floor(n * 0.15), Math.floor(n * 0.5), Math.floor(n * 0.85)];
  }

  /** Called by act3-work.js when the focused card changes. */
  focus(cardIndex) {
    this.focusNode = this.anchors[cardIndex % this.anchors.length] ?? 0;
  }

  /** Fade the whole set-piece in/out. 0 hides (and skips updates). */
  setPresence(target, duration = 1100) {
    // persistent tween state — anime.remove() actually cancels the previous
    // transition instead of letting two tweens fight over the materials
    const state = (this._presState ||= { v: this._presence });
    anime.remove(state);
    anime({
      targets: state, v: target, duration, easing: 'easeInOutQuad',
      update: () => {
        this._presence = state.v;
        this.lineMat.opacity = 0.16 * state.v;
        this.nodeMat.opacity = 0.85 * state.v;
        this.pulseMat.opacity = state.v;
        this.group.visible = state.v > 0.003;
      },
    });
  }

  /** Re-tint lines/nodes to the act accent (pulses stay warm amber). */
  tint(hex) {
    const to = new THREE.Color(hex);
    const fromL = this.lineMat.color.clone();
    const fromN = this.nodeMat.color.clone();
    const mix = { t: 0 };
    anime({
      targets: mix, t: 1, duration: 1100, easing: 'easeOutQuad',
      update: () => {
        this.lineMat.color.copy(fromL).lerp(to, mix.t);
        this.nodeMat.color.copy(fromN).lerp(to, mix.t);
      },
    });
  }

  update(dt) {
    if (!this.group.visible) return;
    const arr = this.pulsePoints.geometry.attributes.position.array;

    this.pulses.forEach((pu, i) => {
      pu.t += pu.speed * dt;
      if (pu.t >= 1) {
        // hop: arrive at far end, choose the next edge from there
        const arrived = pu.edge[0] === pu.from ? pu.edge[1] : pu.edge[0];
        const next = this._chooseNext(arrived);
        pu.from = arrived;
        pu.edge = next;
        pu.t = 0;
      }
      const [a, b] = pu.edge;
      const start = pu.from === a ? this.nodes[a] : this.nodes[b];
      const end = pu.from === a ? this.nodes[b] : this.nodes[a];
      arr[i * 3]     = start.x + (end.x - start.x) * pu.t;
      arr[i * 3 + 1] = start.y + (end.y - start.y) * pu.t;
      arr[i * 3 + 2] = start.z + (end.z - start.z) * pu.t;
    });
    this.pulsePoints.geometry.attributes.position.needsUpdate = true;

    this.group.rotation.y = Math.sin(performance.now() * 0.00004) * 0.12; // slow sway
  }

  /** Prefer the neighbour that moves the pulse toward the focused node. */
  _chooseNext(nodeIdx) {
    const nbrs = this.adjacency[nodeIdx];
    if (!nbrs.length) return this.edges[0];
    let pick;
    if (Math.random() < 0.7) {
      pick = nbrs.reduce((best, j) =>
        this.nodes[j].distanceToSquared(this.nodes[this.focusNode]) <
        this.nodes[best].distanceToSquared(this.nodes[this.focusNode]) ? j : best, nbrs[0]);
    } else {
      pick = nbrs[Math.floor(Math.random() * nbrs.length)];
    }
    return nodeIdx < pick ? [nodeIdx, pick] : [pick, nodeIdx];
  }
}
