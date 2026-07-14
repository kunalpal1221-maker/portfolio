# KEYLIGHT — Kunal Pal's Portfolio

Cinematic five-act scroll-story portfolio for an AI/ML engineer. Core metaphor: the visitor's
cursor is a key light that reveals a shadowed portrait. Vite + Three.js + Anime.js + Lenis.

Read this file before exploring the codebase — it exists so you don't have to re-derive the
architecture from scratch. Design rationale/wireframe artifacts referenced below were produced
earlier in chat and are not saved as local files.

## Stack & commands

- `npm run dev` — Vite dev server, hot reload, sourcemaps
- `npm run build` — production build to `dist/`
- `npm run preview` — serve the production build
- Append `?debug` to any URL — live overlay: FPS, active act, `storyProgress`, light intensities,
  WebGL tier. Check this first whenever something looks visually wrong.
- Dependencies: `three` (r169), `animejs` (v3 — `import anime from 'animejs'`), `lenis`, `gsap`
  (ScrollTrigger only — scroll-scrubbed reveals; anime.js still owns event-triggered/uniform
  tweens), `@paper-design/shaders` (the mesh-gradient background). No test suite.

## The two architectural rules — do not break these

1. **One canvas, one render loop** — for the interactive scene. `src/core/Stage.js` owns the only
   Three.js `WebGLRenderer` and its only `requestAnimationFrame` render loop. Every animated WebGL
   system registers via `stage.onFrame((dt, t) => ...)`. Never call `requestAnimationFrame` for
   rendering anywhere else. Two sanctioned exceptions: GSAP's ticker driving Lenis (no rendering,
   just scroll lerp math — see smoothScroll.js) and `core/PaperBackground.js` (Paper Shaders'
   `ShaderMount` owns its own tiny canvas + loop in the fixed background stack at z -3 —
   decorative, isolated, self-pausing when the tab hides; it never touches the Stage scene).
2. **One scroll source of truth.** `src/core/StoryProgress.js` is the only thing that *interprets*
   scroll position into story state ("what act are we in"). It exposes `story.active`,
   `story.globalProgress`, `story.actProgress(id)`, and an `'actchange'` event. Every other module
   (Three.js uniforms, Anime.js timelines, DOM state) reads from `story`, never from raw scroll
   position directly. GSAP's ScrollTrigger (used only by `ui/reveal.js`) is wired *through* Lenis
   (`lenis.on('scroll', ScrollTrigger.update)` + `gsap.ticker.add(lenis.raf)`) so it consumes the
   same underlying position — it is a consumer like the Three.js uniforms, not a second
   interpreter. Don't give ScrollTrigger its own scroller or pin logic that competes with
   StoryProgress/act3.

Active-act detection is "the section whose rect covers the viewport center line" — deliberately
not IntersectionObserver ratio thresholds, because those never fire reliably on the very tall
(260vh) pinned Act III section.

## Boot order (`src/main.js`)

1. `renderContent()` — paints all copy from `config/content.js` into the DOM. Page is fully
   readable even if everything below fails.
2. `initSmoothScroll()` — Lenis, **on its own dedicated RAF loop**, not on Stage's. This is
   deliberate: `Stage` only exists when `caps.useWebGL` is true, but Lenis should smooth-scroll
   for everyone except `prefers-reduced-motion`. A second RAF loop here is fine because Lenis only
   does scroll-position lerp math — no rendering, no GPU competition.
3. `new StoryProgress()` + `ColorWorld` (per-act accent/base-gradient CSS vars) +
   `PaperBackground` (Paper Shaders mesh-gradient wash, crossfades to each act's palette;
   runs for CSS-fallback visitors too, static single frame under reduced-motion, skipped only
   when WebGL is entirely absent — `caps.paperShader`) + `rail.js` (sprocket nav) + `reveal.js`
   (GSAP ScrollTrigger scrubbed scroll-in fades) + cursor + magnetic
   buttons + `ui/cinema.js` (letterbox bars for Act III, act-change slate, contact-email flare
   dispatch) + `ui/tilt.js` (3D card tilt + glare, fine pointers) + `core/idle.js` (auto-play).
4. Per-act DOM choreography: `acts/act1-hook.js` … `act4-skills.js` (Act V has no JS module — it's
   static DOM + the shared color-world).
5. **The WebGL layer is lazy-imported** (`requestIdleCallback`, after first paint) from
   `core/webgl-app.js`, only if `caps.useWebGL`. Otherwise `cssFallback()` runs — a CSS
   `radial-gradient` mask that follows the cursor over the portrait, so the "you hold the light"
   idea survives with zero WebGL.

## Capability gating (`src/core/capabilities.js`)

`caps.useWebGL = hasWebGL() && !prefersReducedMotion`. `caps.tier` ('low'/'mid'/'high', from
`deviceMemory`/`hardwareConcurrency`) drives `caps.maxDPR`, `caps.particleCount`, `caps.bloom`,
`caps.shadows` (+ `caps.shadowMapSize`), and `caps.nebula`.
Any new WebGL feature should read its budget from here, not hardcode counts.

## The WebGL scene (`src/core/webgl-app.js` orchestrates all of this)

- Renderer (`Stage.js`) uses ACESFilmic tone mapping (exposure 1.25) and, on mid+ tiers,
  PCF-soft shadow maps (`caps.shadows`). When the bloom composer is active, `PostFX.js`'s
  final `OutputPass` is what applies tone mapping + sRGB — don't remove it.
- `LightRig.js` — literal three-point lighting: `key` (SpotLight, the cursor light, aimed via
  raycaster in `Portrait.js`; on `caps.shadows` tiers it casts real shadows and carries a faint
  venetian-blind gobo canvas texture), `fill` (Hemisphere), `rim` (Directional, tinted to act
  accent). `MOODS` object in `webgl-app.js` has per-act intensity targets. `rig.flare(on)` is the
  contact-email hover surge (event `keylight:contacthover`, fired by `ui/cinema.js`).
- `Portrait.js` — the shadowed face plane. Raycasts pointer → z=0 plane → sets an aim *target*;
  `update()` critically damps the actual beam toward it (physical lag). Casts a real silhouette
  shadow via `customDepthMaterial` (alpha-tested) onto the `Backdrop`. First move fires
  `keylight:caught` (also used by `act1-hook.js`'s letter reveal). Touch/reduced-motion gets an
  auto light-sweep + optional gyro; fine pointers get the same sweep while `keylight:idle` is true.
- `Backdrop.js` — dark wall plane behind the portrait (z=-1.4) with a radial alpha falloff;
  catches the key light's cone + the portrait's cast shadow. Per-act opacity via the `PRESENCE`
  table (strong in the hook, faint mid-story, back for the crane-out).
- `Nebula.js` — domain-warped fbm aurora shader on a far plane (z=-7), the WebGL half of the
  dynamic background. Colors/strength retarget per act (`toAct`), gated by `caps.nebula`.
- `core/idle.js` — the ambient auto-play clock: dispatches `keylight:idle` {idle} after ~6s of
  no input. Consumers: Portrait (light sweep) and webgl-app (autonomous camera drift). Only
  armed for fine-pointer, non-reduced-motion visitors (touch already has the auto-sweep).
- `Particles.js` — dust, driven by a hand-rolled 3D noise flow field (`core/noise.js`, no
  dependency) rather than linear drift — reads as air, not a conveyor belt.
- `NeuralGraph.js` — **Act III set-piece.** Node cloud + line edges + amber pulses that hop
  edge-to-edge, steering toward whichever project card is focused (`keylight:cardfocus` event,
  fired by `acts/act3-work.js`'s existing center-card detection).
- `Constellation.js` — **Act IV set-piece.** Skills as instanced spheres (size/brightness = each
  skill's `weight` in `content.js`), edges within a `group`, slow autonomous orbit. DOM pill hover
  flares its group via `keylight:skillhover` event (fired by `acts/act4-skills.js`).
- Both set-pieces are **never disposed** — `PRESENCE` table in `webgl-app.js` fades their opacity
  per act via `setPresence()` (it also carries `backdrop` and `nebula` strengths), so Act V's
  crane-out can bring them back faint and distant.
- `PostFX.js` — UnrealBloom + OutputPass, only wired in if `caps.bloom`. Dynamically imported
  (not in the critical path). `webgl-app.js` pulses bloom strength briefly on each act change.
- Cross-module communication is all via `document.dispatchEvent(new CustomEvent(...))` —
  deliberately loose coupling so acts don't need to know the WebGL layer exists.

## Content — single edit surface

**`src/config/content.js`** is the only place site copy lives: profile, about/stats, projects,
skills, process steps, contact. Edit here, not in `index.html` or the act modules.
**`src/config/theme.js`** is the palette: `GROUND` (stage/paper/muted/key — constant) and `ACTS[]`
(per-act `from`/`to`/`accent`/`orbA`/`orbB`/`camZ` — the five color-worlds).

## Known placeholders (search for `TODO(swap)`)

- `public/assets/portrait.svg` — dummy silhouette. Swap for a real dark, high-contrast photo
  (any format works, just update the path in `content.js`).
- `public/assets/resume.pdf` — placeholder PDF.
- `projects[1]` and `projects[2]` in `content.js` — "Project Two"/"Project Three" placeholders;
  only `projects[0]` (Toxicity Analysis) is real.

## Deferred, on purpose — do not build unless asked

**Moving Three.js rendering into a Web Worker via OffscreenCanvas.** A reference site
(`brand.ivress.co.jp`) does this; it buys frame-budget headroom, not visual impact, and is the
riskiest change available (rewrites `Stage.js`, needs postMessage plumbing for pointer raycasting
+ camera + resize). Only do this if `?debug` shows FPS actually dropping below ~55 on mid-tier
after further additions — check that before proposing it.

## Style/CSS structure

`src/styles/`: `variables.css` (tokens, mirrors `theme.js`) → `reset.css` → `base.css` (background
stack: gradient/paper-shader/canvas/grain, z-indexed -4 to -1) → `layout.css` (shell, rail nav, act
rhythm) → `components.css` (buttons, cursor, cards, pills) → `acts.css` (per-act specifics,
including the Act III sticky-pin mechanics and the `.no-webgl` CSS-fallback spotlight).

## History (for context, not action items)

Built from scratch in one session (2026-07-05): old vanilla HTML/CSS/JS site deleted entirely and
rebuilt as KEYLIGHT per an approved plan. A follow-up "v2" pass added Lenis, noise particles, and
the two 3D set-pieces above, informed by a bundle-level teardown of `brand.ivress.co.jp` (confirmed
via fetching its actual JS chunks, not a visual guess — it uses OffscreenCanvas+Worker Three.js,
InstancedMesh/Points particles, Perlin/fbm noise, UnrealBloom, Lenis, Howler.js).
