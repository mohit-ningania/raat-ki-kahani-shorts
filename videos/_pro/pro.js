// _pro/pro.js: shared "pro" upgrades for the faceless shorts (toon/neon looks, particles,
// easing, camera language, acting helpers). Import from a video.js:
//   import * as P from '../_pro/pro.js';
// Everything is a pure function of t (no Math.random / Date.now): randomness comes from
// mulberry32(seed) / hash(). Nothing touches the DOM at module top level (video.js is also
// evaluated in Node); canvas / texture work happens only inside the builder functions.
import { THREE, world, fx, mulberry32, hash, walk as engineWalk } from 'acs';

// ================================================================ timing + easing
export const F = 30;
export const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const lerp = (a, b, u) => a + (b - a) * u;
export const seg = (t, a, b) => clamp01((t - a) / (b - a));
const c1 = 1.70158, c4 = (2 * Math.PI) / 3;
export const E = {
  linear: (x) => x,
  outCubic: (x) => 1 - (1 - x) ** 3,
  inCubic: (x) => x * x * x,
  inOutCubic: (x) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2),
  inOutSine: (x) => -(Math.cos(Math.PI * x) - 1) / 2,
  outExpo: (x) => (x >= 1 ? 1 : 1 - 2 ** (-10 * x)),
  outBack: (x, s = c1) => 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2,
  inBack: (x, s = c1) => (s + 1) * x * x * x - s * x * x,
  outElastic: (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 2 ** (-10 * x) * Math.sin((x * 10 - 0.75) * c4) + 1),
  // damped spring step response (0 -> 1 with overshoot). f = Hz, z = damping ratio
  spring: (t, f = 4, z = 0.35) => (t <= 0 ? 0 : 1 - Math.exp(-z * 2 * Math.PI * f * t) * Math.cos(2 * Math.PI * f * Math.sqrt(1 - z * z) * t)),
};
/** scale-in: 0 before t0, overshooting pop to 1 over `dur` (outBack with strength s). */
export const pop = (t, t0, dur = 0.32, s = 2.4) => (t < t0 ? 0 : E.outBack(seg(t, t0, t0 + dur), s));
/** scale-out: 1 before t1, anticipating shrink to 0 over `dur`. */
export const popOut = (t, t1, dur = 0.2) => (t < t1 ? 1 : t > t1 + dur ? 0 : 1 - E.inBack(seg(t, t1, t1 + dur), 2.2));
/** visible window with pop-in at a and pop-out at b. */
export const win = (t, a, b, dIn = 0.32, dOut = 0.2) => (b == null ? pop(t, a, dIn) : pop(t, a, dIn) * popOut(t, b, dOut));
export const elastic = (t, t0, dur = 0.6) => (t < t0 ? 0 : E.outElastic(seg(t, t0, t0 + dur)));
export const bob = (t, a = 0.03, f = 0.6, ph = 0) => Math.sin((t * f + ph) * Math.PI * 2) * a;
/** stepped flicker 0/1 (neon), rate = changes per second, duty = fraction on. */
// Calm mode (v2 quality pass): stepped on/off strobing read as letters flickering on phones,
// so flicker() is now always on and ignite() is a clean switch-on at t0. Old call sites keep working.
export const flicker = (t, seed = 1, rate = 14, duty = 0.85) => 1;
/** the old stepped 0/1 strobe, only for deliberate glitch shots (never on text). */
export const strobe = (t, seed = 1, rate = 14, duty = 0.85) => (hash(Math.floor(t * rate), seed) < duty ? 1 : 0);
/** neon "ignite": off, stutters, then solid from t0 + dur. */
export const ignite = (t, t0, dur = 0.35, seed = 3) => (t < t0 ? 0 : 1);
/** smooth 0..1 fade-up from t0 over dur (use for brightness, not visibility). */
export const fadeUp = (t, t0, dur = 0.3) => (t < t0 ? 0 : t > t0 + dur ? 1 : E.inOutSine((t - t0) / dur));
/** impact shake amplitude after hits: sum of A*exp(-k*age). */
export const impact = (t, hits, A = 1, k = 9) => hits.reduce((s, h) => (t >= h ? s + A * Math.exp(-k * (t - h)) : s), 0);
/** set uniform scale (hides at ~0). */
export const setS = (o, s) => { o.scale.setScalar(Math.max(1e-4, s)); o.visible = s > 0.002; };
/** volume-preserving squash/stretch scale [sx, sy] for a landing at t0 (k<0 squash). */
export function squash(t, t0, k = -0.3, f = 3.2) {
  if (t < t0) return [1, 1];
  const a = t - t0, sy = 1 + k * Math.exp(-6 * a) * Math.cos(2 * Math.PI * f * a);
  return [1 / Math.sqrt(sy), sy];
}
/** pop with squash: scale.x/z and y differ while overshooting (for props / signs). */
export function popSquash(o, t, t0, base = 1, dur = 0.3) {
  const p = pop(t, t0, dur); const [sx, sy] = t < t0 + dur ? [1, 1] : squash(t, t0 + dur * 0.5, -0.18, 4);
  o.scale.set(base * p * sx, base * p * sy, base * p * sx); o.visible = p > 0.002;
}

// ================================================================ canvas + signs (page only)
export const FONT = 'Arial Black, Arial, Helvetica, sans-serif';
export function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function txt(g, s, x, y, size, color, { weight = 900, align = 'center', stroke, sw = 0, font = FONT } = {}) {
  g.font = `${weight} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle';
  if (stroke) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(s, x, y); }
  g.fillStyle = color; g.fillText(s, x, y);
}
/** fit text into width: returns font size */
export function fit(g, s, size, maxW, weight = 900) { g.font = `${weight} ${size}px ${FONT}`; return Math.min(size, size * maxW / Math.max(1, g.measureText(s).width)); }
/** canvas-textured quad. glowI > 0 = emissive (blooms). order = renderOrder (overlays over boards). */
export function sign(w, h, draw, { px = 256, at = [0, 0, 0], rot, glowI = 0, color = '#ffffff', order = 0, opacity = 1 } = {}) {
  const tex = world.drawnTexture(Math.round(w * px), Math.round(h * px), draw);
  const material = glowI > 0
    ? world.glow({ color, intensity: glowI, map: tex, transparent: true, depthWrite: false, opacity })
    : world.flat({ map: tex, transparent: true, depthWrite: false, opacity });
  const q = world.quad({ size: [w, h], at, rot, material }); q.renderOrder = order;
  return q;
}
/** rounded label pill (white rim, coloured body). */
export function pill(w, h, label, { at = [0, 0, 0], rot, bg = '#2c1821', fg = '#ffffff', rim = '#ffffff', order = 3, glowI = 0 } = {}) {
  return sign(w, h, (g, W, H) => {
    rr(g, 4, 4, W - 8, H - 8, H / 2 - 4); g.fillStyle = rim; g.fill();
    rr(g, 12, 12, W - 24, H - 24, H / 2 - 12); g.fillStyle = bg; g.fill();
    txt(g, label, W / 2, H / 2 + 2, fit(g, label, H * 0.5, W * 0.8), fg);
  }, { px: 260, at, rot, order, glowI });
}
/**
 * Neon text sign: glowing tube letters (core + coloured glow drawn with canvas shadowBlur),
 * emissive so it blooms. Returns the quad; drive brightness with q.material.color (multiplyScalar)
 * or visibility with ignite()/flicker().
 */
export function neonText(text, { w = 2, h = 0.6, color = '#ff2bd6', core = '#fff4fb', at = [0, 0, 0], rot, intensity = 0.85, order = 2, px = 220, italic = false } = {}) {
  return sign(w, h, (g, W, H) => {
    const fs = fit(g, text, H * 0.62, W * 0.86);
    g.font = `${italic ? 'italic ' : ''}900 ${fs}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = color; g.lineJoin = 'round';
    for (const [blur, lw, col] of [[H * 0.22, fs * 0.12, color], [H * 0.1, fs * 0.08, color], [H * 0.03, fs * 0.035, core]]) {
      g.shadowBlur = blur; g.strokeStyle = col; g.lineWidth = lw; g.strokeText(text, W / 2, H / 2);
    }
    g.shadowBlur = 0;
  }, { px, at, rot, glowI: intensity, color: '#ffffff', order });
}
/** neon outline frame (rounded rect tube), emissive. */
export function neonFrame(w, h, { color = '#20e3ff', at = [0, 0, 0], rot, intensity = 0.95, order = 1, r = 0.15 } = {}) {
  return sign(w, h, (g, W, H) => {
    g.shadowColor = color; g.lineJoin = 'round';
    for (const [blur, lw, col] of [[22, 16, color], [8, 8, '#ffffff']]) { g.shadowBlur = blur; g.strokeStyle = col; g.lineWidth = lw; rr(g, 26, 26, W - 52, H - 52, r * 220); g.stroke(); }
  }, { px: 220, at, rot, glowI: intensity, order });
}

// ================================================================ materials + glow
export const toon = (color, extra = {}) => world.toon({ color, ...extra });
export const neon = (color, intensity = 1.3) => world.glow({ color, intensity: Math.min(intensity, 1.6) });
/** opt-in ink outline (inverted hull) on a prop group. */
export const ink = (obj, width = 0.02, color = '#141428') => world.outlineProp(obj, { width, color });
let _haloTex = null;
function haloTexture() {
  if (_haloTex) return _haloTex;
  _haloTex = world.drawnTexture(128, 128, (g, w, h) => {
    const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.45)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  return _haloTex;
}
/** additive soft glow sprite (fake bloom around a light). Keep it small on screen. */
export function halo(color = '#ff2bd6', size = 1, intensity = 1, at = [0, 0, 0]) {
  const m = new THREE.SpriteMaterial({ map: haloTexture(), color: new THREE.Color(color).multiplyScalar(Math.min(intensity, 1) * 0.65), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false });
  const s = new THREE.Sprite(m); s.scale.setScalar(size); s.position.set(...at); s.renderOrder = 5;
  return s;
}
/** additive flat quad (light trails, laser beams, ground glow puddles). */
export function glowQuad(w, h, color, intensity = 0.8, { at = [0, 0, 0], rot, soft = true } = {}) {
  const tex = soft ? world.drawnTexture(64, 128, (g, W, H) => {
    const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }) : null;
  const m = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color(color).multiplyScalar(intensity), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); q.position.set(...at); if (rot) q.rotation.set(...rot); q.renderOrder = 4;
  return q;
}
export const lightCone = fx.lightCone;
export const dust = fx.dust;
export const sparks = fx.burst;

// ================================================================ particles (pure functions of t)
/**
 * Rain: thin additive streaks falling through a box, wrapping. ~600-1500 is plenty.
 * rain({ center, size:[sx,sy,sz], count, speed, len, tilt, color, intensity, seed })
 */
export function rain({ center = [0, 4, 0], size = [12, 8, 10], count = 900, speed = 14, len = 0.35, tilt = 0.18, color = '#9fd8ff', intensity = 0.9, seed = 5 } = {}) {
  const r = mulberry32(seed);
  const base = new Float32Array(count * 3), off = new Float32Array(count);
  for (let i = 0; i < count; i++) { base.set([(r() - 0.5) * size[0], r() * size[1], (r() - 0.5) * size[2]], i * 3); off[i] = r(); }
  const pos = new Float32Array(count * 6);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(...center), Math.hypot(...size));
  const m = new THREE.LineBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, fog: true });
  const obj = new THREE.LineSegments(g, m); obj.frustumCulled = false;
  const update = (t) => {
    for (let i = 0; i < count; i++) {
      const H = size[1]; const y = H - (((t * speed / H + off[i]) % 1) * H);
      const x = center[0] + base[i * 3] + tilt * (y - H / 2), z = center[2] + base[i * 3 + 2];
      const yy = center[1] - H / 2 + y;
      pos.set([x, yy, z, x + tilt * len, yy + len, z], i * 6);
    }
    g.attributes.position.needsUpdate = true;
  };
  return { object: obj, update };
}
/** rising embers / sparks drifting up (pure function of t). */
export function embers({ center = [0, 0.5, 0], size = [2, 0.2, 2], count = 80, rise = 1.2, life = 2.2, color = '#ffb347', intensity = 2.4, mote = 0.05, seed = 9 } = {}) {
  const r = mulberry32(seed);
  const s = [];
  for (let i = 0; i < count; i++) s.push([(r() - 0.5) * size[0], (r() - 0.5) * size[1], (r() - 0.5) * size[2], r(), r() * 6.28]);
  const pos = new Float32Array(count * 3);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), size: mote, sizeAttenuation: true, map: haloTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const obj = new THREE.Points(g, m); obj.frustumCulled = false;
  return { object: obj, update: (t) => {
    s.forEach(([x, y, z, o, ph], i) => {
      const u = ((t / life + o) % 1);
      pos.set([center[0] + x + Math.sin(t * 1.3 + ph) * 0.15, center[1] + y + u * rise * life, center[2] + z + Math.cos(t * 1.1 + ph) * 0.12], i * 3);
    });
    g.attributes.position.needsUpdate = true;
  } };
}
/**
 * Confetti burst at t0: tumbling coloured quads with gravity + drag (InstancedMesh, one draw).
 * confetti({ at, t0, count, speed, gravity, life, colors, size, seed })
 */
export function confetti({ at = [0, 2, 0], t0 = 0, count = 160, speed = 4, gravity = 4, life = 2.4, colors = ['#ff2bd6', '#20e3ff', '#f5ff3b', '#ffffff', '#7c5cff'], size = 0.07, up = 1, seed = 13 } = {}) {
  const r = mulberry32(seed);
  const geo = new THREE.PlaneGeometry(size, size * 1.6);
  const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
  const im = new THREE.InstancedMesh(geo, mat, count); im.frustumCulled = false;
  const P = [], col = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const a = r() * 6.283, el = Math.acos(1 - r() * 1.2), v = speed * (0.4 + 0.6 * r());
    P.push({ v: [Math.cos(a) * Math.sin(el) * v, Math.cos(el) * v * up, Math.sin(a) * Math.sin(el) * v], w: [r() * 12 - 6, r() * 12 - 6, r() * 12 - 6], ph: r() * 6 });
    im.setColorAt(i, col.set(colors[i % colors.length]).multiplyScalar(1.15));
  }
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), V = new THREE.Vector3(), S = new THREE.Vector3();
  return { object: im, update: (t) => {
    const age = t - t0; im.visible = age >= 0 && age < life;
    if (!im.visible) return;
    const drag = (1 - Math.exp(-1.6 * age)) / 1.6;
    P.forEach((p, i) => {
      V.set(at[0] + p.v[0] * drag + Math.sin(age * 3 + p.ph) * 0.08, at[1] + p.v[1] * drag - 0.5 * gravity * age * age * 0.35, at[2] + p.v[2] * drag);
      Eu.set(p.w[0] * age, p.w[1] * age, p.w[2] * age); Q.setFromEuler(Eu);
      const k = age > life - 0.4 ? (life - age) / 0.4 : 1; S.setScalar(k);
      im.setMatrixAt(i, M.compose(V, Q, S));
    });
    im.instanceMatrix.needsUpdate = true;
  } };
}
/** speed lines streaming past (additive stretched quads, z wraps). Put in front of the camera. */
export function speedLines({ center = [0, 2, 0], size = [6, 4, 30], count = 60, speed = 30, len = 2.4, color = '#bfefff', intensity = 0.8, dir = 1, seed = 21 } = {}) {
  const r = mulberry32(seed);
  const geo = new THREE.PlaneGeometry(0.025, len); geo.rotateX(Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(intensity), transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const im = new THREE.InstancedMesh(geo, mat, count); im.frustumCulled = false;
  const P = []; for (let i = 0; i < count; i++) P.push([(r() - 0.5) * size[0], (r() - 0.5) * size[1], r()]);
  const M = new THREE.Matrix4();
  return { object: im, update: (t) => {
    P.forEach(([x, y, o], i) => { const z = ((t * speed / size[2] + o) % 1 - 0.5) * size[2] * dir; M.makeTranslation(center[0] + x, center[1] + y, center[2] + z); im.setMatrixAt(i, M); });
    im.instanceMatrix.needsUpdate = true;
  } };
}

// ================================================================ camera language (use in shot.update)
/**
 * Returns a shot.update function adding camera language on top of the engine's camera path.
 * camFx({
 *   shake: 0.015 | (t) => amp,        // handheld: summed incommensurate sines (units)
 *   hits: [t...], hitAmp: 0.08,       // impact shakes (exp decay)
 *   dutch: 10 | (t) => deg,           // roll in degrees
 *   punch: [[t, amount, dur]],        // FOV punch-in (amount 0.1 = 10 % tighter), eases in and holds
 *   zoom: [[t0, t1, k]],              // dolly-zoom: camera backs off k x distance while FOV narrows (vertigo)
 *   extra: (ctx) => {}                // your own per-frame code
 * })
 */
export function camFx({ shake = 0, hits = [], hitAmp = 0.08, dutch = 0, punch = [], zoom = [], extra } = {}) {
  const fwd = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3();
  return (ctx) => {
    const { t, camera } = ctx;
    const A = (typeof shake === 'function' ? shake(t) : shake) + impact(t, hits, hitAmp, 10);
    camera.getWorldDirection(fwd); right.crossVectors(fwd, camera.up).normalize(); up.crossVectors(right, fwd).normalize();
    let fov = camera.fov;
    for (const [t0, t1, k] of zoom) {
      const u = E.inOutSine(seg(t, t0, t1)); if (u <= 0) continue;
      const d = 4; camera.position.addScaledVector(fwd, -d * (k - 1) * u);
      fov = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) / (1 + (k - 1) * u)) * 180) / Math.PI;
    }
    if (A > 0) {
      const sx = 0.5 * Math.sin(t * 7.3) + 0.3 * Math.sin(t * 13.1 + 1) + 0.2 * Math.sin(t * 23.7 + 2);
      const sy = 0.5 * Math.sin(t * 6.1 + 3) + 0.3 * Math.sin(t * 11.9 + 4) + 0.2 * Math.sin(t * 19.3 + 5);
      camera.position.addScaledVector(right, sx * A).addScaledVector(up, sy * A);
    }
    let pf = 1;
    for (const [t0, amt, dur = 0.16] of punch) if (t >= t0) pf *= 1 - amt * E.outCubic(seg(t, t0, t0 + dur));
    fov *= pf;
    if (fov !== camera.fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
    const roll = (typeof dutch === 'function' ? dutch(t) : dutch) + (A > 0 ? Math.sin(t * 9.7) * A * 8 : 0);
    if (roll) camera.rotateZ((roll * Math.PI) / 180);
    if (extra) extra(ctx);
  };
}

// ================================================================ acting (stepped track keys for the engine)
/** anticipation + action: crouch for `pre` s before t0, then pose. */
export const anticipate = (t0, pose, { pre = 0.13, expr, crouch = 'crouch' } = {}) => [{ t: t0 - pre, pose: crouch }, { t: t0, pose, ...(expr ? { expr } : {}) }];
/** jump in place / between points: crouch -> stretch up -> airborne arc (2-frame steps) -> squash land -> stand. */
export function jump({ t0, from, to = from, h = 0.6, dur = 0.55, face, land = 'stand', expr } = {}) {
  const k = [{ t: t0 - 0.12, pose: 'squash', at: from, ...(face != null ? { face } : {}) }, { t: t0, pose: 'stretch', ...(expr ? { expr } : {}) }];
  const n = Math.max(3, Math.round((dur * F) / 2));
  for (let i = 1; i < n; i++) {
    const u = i / n; const y = 4 * h * u * (1 - u);
    k.push({ t: t0 + u * dur, pose: u < 0.5 ? 'jump' : ['jump', { headNod: 6 }], at: [lerp(from[0], to[0], u), from[1] + y, lerp(from[2], to[2], u)] });
  }
  k.push({ t: t0 + dur, pose: 'squash', at: to }, { t: t0 + dur + 0.1, pose: land });
  return k;
}
/** alternate poses every `every` frames between t0 and t1 (laughing, shouting, typing). */
export function loop({ t0, t1, poses, every = 4, expr, exprs } = {}) {
  const k = []; let i = 0;
  for (let t = t0; t < t1 - 1e-6; t += every / F, i++) k.push({ t, pose: poses[i % poses.length], ...(exprs ? { expr: exprs[i % exprs.length] } : expr && i === 0 ? { expr } : {}) });
  return k;
}
/** preset reactions -> keys. kind: shock | yell | laugh | slump | cheer | think | freeze */
export function react(kind, t0, { dur = 0.9, at } = {}) {
  const A = at ? { at } : {};
  switch (kind) {
    case 'shock': return [{ t: t0 - 0.1, pose: 'crouch', ...A }, { t: t0, pose: 'shock', expr: 'surprised' }, { t: t0 + 0.12, pose: ['shock', { lean: -8 }] }, { t: t0 + dur, pose: ['shock', { lean: -4 }] }];
    case 'yell': return [{ t: t0 - 0.12, pose: 'crouch', ...A }, ...loop({ t0, t1: t0 + dur, poses: ['armsUp', ['armsUp', { lean: -10, headNod: -12 }]], every: 3, exprs: ['furious', 'angry'] })];
    case 'laugh': return loop({ t0, t1: t0 + dur, poses: [['hips', { lean: -8, headNod: -14 }], ['hips', { lean: 4, headNod: 8 }]], every: 3, exprs: ['happy', 'excited'] });
    case 'cheer': return [{ t: t0 - 0.1, pose: 'squash', ...A }, ...loop({ t0, t1: t0 + dur, poses: ['cheer', ['cheer', { dy: 0.05 }]], every: 4, expr: 'excited' })];
    case 'slump': return [{ t: t0, pose: ['sitSlump', { headNod: -18 }], expr: 'sad', ...A }];
    case 'think': return [{ t: t0, pose: ['think', { headTilt: 12 }], expr: 'suspicious', ...A }];
    case 'freeze': return [{ t: t0, pose: ['point', { headTurn: 10, headTilt: 6 }], expr: 'closed', ...A }];
    default: return [];
  }
}
/** engine walk() re-exported (stepped walk cycle between two points). */
export const walk = engineWalk;

// ================================================================ props
/** gaming headset to hang on a character's head (attach via hold: { head: 'headset' }). */
export function headset({ color = "#2a2838", accent = "#ff2bd6", r = 0.285 } = {}) {
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.09, 8, 24, Math.PI), toon(color)); band.position.y = 0.02; g.add(band);
  for (const s of [-1, 1]) {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.32, r * 0.32, r * 0.22, 18), toon(color)); cup.rotation.z = Math.PI / 2; cup.position.set(s * r, 0, 0); g.add(cup);
    const led = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.2, r * 0.2, r * 0.05, 18), neon(accent, 2.2)); led.rotation.z = Math.PI / 2; led.position.set(s * (r + r * 0.12), 0, 0); g.add(led);
  }
  const mic = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.04, r * 0.04, r * 0.9, 8), toon(color)); mic.rotation.set(Math.PI / 2.4, 0, 0); mic.position.set(-r * 0.95, -r * 0.3, r * 0.4); g.add(mic);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(r * 0.09, 10, 8), neon(accent, 2)); tip.position.set(-r * 0.95, -r * 0.55, r * 0.78); g.add(tip);
  return g;
}
/** game controller (hold: { R: 'pad' }). */
export function gamepad({ color = '#20202a', accent = '#20e3ff' } = {}) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.16), toon(color)); g.add(body);
  for (const s of [-1, 1]) { const grip = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), toon(color)); grip.position.set(s * 0.15, -0.03, 0.02); g.add(grip); }
  const light = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.012, 0.02), neon(accent, 2.4)); light.position.set(0, 0.05, -0.07); g.add(light);
  return g;
}

// ================================================================ wearing props (engine-bug-proof)
// The engine's `hold` loses a prop for good once any other shot (or the warm-up pass) renders
// without that actor: the free-prop pass detaches it while the character still thinks it is
// attached. Use wear() from shot.update instead; it re-parents the object every frame.
//   const GEAR = {};
//   update: (ctx) => { P.wear(ctx.cast.gamer, 'head', GEAR.h ??= P.headset()); }
export function wear(ch, slot, obj) {
  if (!ch || !obj) return;
  const parent = slot === 'head' ? ch.headGroup : ch.hands[slot];
  let holder = obj.userData._holder;
  if (!holder) { holder = new THREE.Group(); holder.scale.setScalar(1 / ch.size); obj.userData._holder = holder; }
  if (obj.parent !== holder) holder.add(obj);
  if (holder.parent !== parent) parent.add(holder);
}
/** chain several shot.update functions */
export const chain = (...fns) => (ctx) => { for (const f of fns) if (f) f(ctx); };
