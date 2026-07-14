/**
 * theme.js — palette + per-act "color-world" tokens.
 * Both CSS (via variables.css) and Three.js (via these hex values) share this vocabulary.
 * Colors are plain hex; Three.js consumers pass them to new THREE.Color(hex).
 */

export const GROUND = {
  stage: '#05060B',       // deep-space base
  paper: '#F1F5F9',       // primary text
  muted: '#94A3B8',       // secondary text
  key: '#FFB25A',         // the warm cursor-spotlight — constant across all acts
};

/**
 * ACTS — ordered. Each act is one scroll beat with its own color-world.
 * id            → matches the <section data-act="id">
 * from/to       → background gradient stops (dark, saturated)
 * accent        → glow / rim-light / particle tint / active-rail color
 * orbA/orbB     → the two large blurred drifting orbs
 * camZ          → target camera Z (dolly): closer in the hook, cranes out by contact
 */
export const ACTS = [
  {
    id: 'hook', name: 'Hook',
    from: '#1a0533', to: '#0d1a4d', accent: '#8B5CF6', orbA: '#4C1D95', orbB: '#1E3A8A',
    camZ: 3.2,
  },
  {
    id: 'about', name: 'Who I Am',
    from: '#051a1a', to: '#0a2a1a', accent: '#10B981', orbA: '#064E3B', orbB: '#065F46',
    camZ: 4.0,
  },
  {
    id: 'work', name: 'The Work',
    from: '#0f0326', to: '#1a0314', accent: '#EC4899', orbA: '#581C87', orbB: '#831843',
    camZ: 4.6,
  },
  {
    id: 'skills', name: 'Skills',
    from: '#1a0d00', to: '#1a0a14', accent: '#F97316', orbA: '#7C2D12', orbB: '#831843',
    camZ: 5.2,
  },
  {
    id: 'contact', name: 'Contact',
    from: '#0f0a00', to: '#1a0f00', accent: '#F59E0B', orbA: '#78350F', orbB: '#92400E',
    camZ: 7.0,
  },
];

export const ACT_IDS = ACTS.map((a) => a.id);
export const actById = (id) => ACTS.find((a) => a.id === id);
