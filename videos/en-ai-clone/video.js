// "The AI clone" (keyword REAL). English VO, 42.9 s. Built on ../_pro/pro.js, follows ../_pro/QUALITY.md.
// A creator wakes up to an AI clone of himself posting faster; he records raw, ShifuCut does the edit,
// and the clone cannot copy his stories. The clone is cyan, with a hologram scan ring and short glitches.
//   node engine/render.mjs videos/en-ai-clone --snap 0.3,2,5
import { defineVideo, Set3D, world, fx, orbit, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, popOut, win, seg, E, setS, bob, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json)
const T = {
  creator: 0.40, woke: 0.76, find: 1.40, ai: 1.84, version: 2.24, himself: 2.76, posting: 3.40, videos: 3.68,
  same1: 4.84, face: 5.12, same2: 5.96, voice: 6.16, three: 7.12, posts: 7.36, day: 7.92,
  and: 8.76, getting: 9.28, more: 9.52, views: 9.68, than: 10.08, was: 10.48,
  ai2: 11.52, wasnt: 11.92, smarter: 12.24, it: 13.16, just: 13.44, faster: 13.64,
  while: 14.64, spent: 14.96, two: 15.36, days: 15.52, editing: 16.04, one: 16.32, video: 16.48, it2: 17.28, posted: 17.68, six: 18.0,
  so: 19.0, stopped: 19.6, fighting: 19.92, he: 20.76, recorded: 20.96, raw: 21.84, mistakes: 22.56, all: 23.12, dropped: 23.84, shifu: 24.56,
  fillers: 25.72, gone: 26.08, best: 26.76, line: 26.96, top: 27.36, captions: 28.08, on: 28.56, oneVid: 29.36, minutes: 30.32,
  the: 31.24, clone: 31.36, copy: 32.0, face2: 32.4, couldnt: 33.44, copy2: 33.76, stories: 34.44,
  now: 35.32, real: 35.76, him: 36.08, posts2: 36.4, every: 36.88, single: 37.28, day2: 37.72,
  would: 38.32, watch: 38.68, realYou: 39.04, or: 39.92, aiYou: 40.24, comment: 41.4, key: 41.84, end: 42.48,
};

const CYAN = '#20e3ff', ORANGE = '#ff8a3d', PINK = '#ff2bd6', YEL = '#ffd23f', VIO = '#7c5cff', RED = '#ff3b4a', GREEN = '#2fd16f', INKC = '#141428';

// ---------------------------------------------------------------- 2D drawings
function drawHead(g, cx, cy, R, { clone = false, mood = 'happy' } = {}) {
  g.lineWidth = Math.max(5, R * 0.09); g.strokeStyle = clone ? '#0a6f8c' : INKC; g.lineJoin = 'round';
  g.fillStyle = clone ? '#14c8f0' : ORANGE; rr(g, cx - R * 1.15, cy + R * 0.78, R * 2.3, R * 1.5, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = clone ? '#cdf6ff' : '#fbf3ea'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = clone ? '#0e6f8a' : '#2b1a12'; g.beginPath(); g.arc(cx, cy - R * 0.08, R * 1.02, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = INKC; g.strokeStyle = INKC; g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.34, cy + R * 0.05, R * 0.1, 0, 7); g.fill(); }
  g.lineWidth = Math.max(5, R * 0.09); g.beginPath();
  if (mood === 'happy') g.arc(cx, cy + R * 0.3, R * 0.32, 0.15 * Math.PI, 0.85 * Math.PI);
  else { g.moveTo(cx - R * 0.25, cy + R * 0.5); g.lineTo(cx + R * 0.25, cy + R * 0.5); }
  g.stroke();
}
function drawPost(g, w, h, { clone = false, views = '', mood = 'happy' } = {}) {
  const gr = g.createLinearGradient(0, 0, 0, h);
  if (clone) { gr.addColorStop(0, '#062a3a'); gr.addColorStop(1, '#0a5f7a'); } else { gr.addColorStop(0, '#3a1a10'); gr.addColorStop(1, '#a8501e'); }
  g.fillStyle = gr; rr(g, 0, 0, w, h, w * 0.08); g.fill();
  drawHead(g, w / 2, h * 0.42, w * 0.2, { clone, mood });
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.arc(w * 0.82, h * 0.1, w * 0.08, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.8, h * 0.075); g.lineTo(w * 0.86, h * 0.1); g.lineTo(w * 0.8, h * 0.125); g.fill();
  if (views) { rr(g, w * 0.1, h * 0.78, w * 0.8, h * 0.14, h * 0.05); g.fillStyle = INKC; g.fill(); txt(g, views, w / 2, h * 0.855, fit(g, views, h * 0.09, w * 0.7), clone ? CYAN : YEL); }
  g.lineWidth = 10; g.strokeStyle = clone ? CYAN : '#ffffff'; rr(g, 5, 5, w - 10, h - 10, w * 0.07); g.stroke();
}
function drawWave(g, w, h, color, seed) {
  const r = mulberry32(seed); g.strokeStyle = color; g.lineCap = 'round'; g.lineWidth = Math.max(8, w / 50);
  for (let x = w * 0.06; x < w * 0.95; x += w / 26) { const a = h * (0.08 + 0.36 * Math.abs(Math.sin(x * 0.03 + 1)) * (0.4 + 0.6 * r())); g.beginPath(); g.moveTo(x, h / 2 - a); g.lineTo(x, h / 2 + a); g.stroke(); }
}
function card(w, h, bg, fg, label, { at = [0, 0, 0], sub, rim = '#e4e4ee', order = 4 } = {}) {
  if (fg === '#ffffff') fg = '#ebebf2';
  return sign(w, h, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, H * 0.16); g.fillStyle = rim; g.fill();
    rr(g, 18, 18, W - 36, H - 36, H * 0.13); g.fillStyle = bg; g.fill();
    if (sub) { txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.42, W * 0.84), fg); txt(g, sub, W / 2, H * 0.76, fit(g, sub, H * 0.2, W * 0.8), fg); }
    else txt(g, label, W / 2, H / 2 + 4, fit(g, label, H * 0.55, W * 0.84), fg);
  }, { px: Math.max(240, 120 / h), at, order });
}

// ---------------------------------------------------------------- clone look: hologram scan ring + short glitches
const CL = {};
function ride(ch, obj) {
  let holder = obj.userData._rh; if (!holder) { holder = new THREE.Group(); obj.userData._rh = holder; holder.add(obj); }
  holder.scale.setScalar(1 / ch.size); if (holder.parent !== ch.root) ch.root.add(holder);
}
const GLITCH = [[1.9, 0.24], [13.66, 0.26], [34.5, 0.28], [40.3, 0.2]];
const cloneFx = (ctx) => {
  const c = ctx.cast.clone; if (!c || !c.root.parent) return; const t = ctx.t;
  CL.ring ??= (() => { const g = new THREE.Group(); const r1 = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.014, 8, 48), neon(CYAN, 1.0)); r1.rotation.x = Math.PI / 2; g.add(r1); return g; })();
  ride(c, CL.ring);
  const u = (t * 0.55) % 1; CL.ring.position.y = 0.15 + u * 1.65; CL.ring.scale.setScalar(1 - 0.3 * Math.abs(u - 0.4));
  c.root.visible = true;
  for (const [g0, d] of GLITCH) if (t >= g0 && t < g0 + d) { c.root.position.x += (hash(Math.floor(t * 30), 7) - 0.5) * 0.12; c.root.visible = P.strobe(t, 11, 20, 0.7) === 1; }
};

// ---------------------------------------------------------------- SET: apartment (bed, desks, clone studio)
function home() {
  const set = new Set3D({
    background: '#0d1024', fog: { color: '#141a36', density: 0.03 },
    grade: { vignette: 0.34, vignetteColor: '#05061a', saturation: 1.08, contrast: 1.04 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#f2f0ff',
  });
  set.add(world.room({ w: 12, h: 3.8, d: 8, wall: { map: world.paintedTexture({ base: '#2b2f5a', count: 220, seed: 4 }), tile: 2.6 }, floor: { map: world.plankTexture({ base: '#3a2c3a', planks: 5 }), tile: 2.4 }, ceiling: { color: '#1a1a34' }, open: ['front'] }));
  // --- bed zone (x -3.6)
  set.add(world.box({ size: [2.3, 0.3, 1.9], at: [-3.6, 0.15, -2.75], color: '#3b2a4a' }));
  set.add(world.box({ size: [2.2, 0.14, 1.8], at: [-3.6, 0.37, -2.75], color: '#e8e4f4' }));
  set.add(world.box({ size: [2.24, 0.06, 1.2], at: [-3.6, 0.46, -2.45], color: '#5866c8' }));
  set.add(world.box({ size: [0.9, 0.16, 0.45], at: [-3.6, 0.55, -3.4], color: '#f4f0ff' }));
  set.add(world.box({ size: [2.4, 1.1, 0.12], at: [-3.6, 0.55, -3.9], color: '#3b2a4a' }));
  set.add(world.box({ size: [0.6, 0.56, 0.5], at: [-1.95, 0.28, -3.0], color: '#3b2a4a' }));
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 0.22, 16), neon('#ffcf8a', 0.95)); lamp.position.set(-1.8, 0.7, -3.1); set.add(lamp);
  set.add(halo('#ffbe7a', 0.9, 0.5, [-1.8, 0.72, -3.05]));
  // phone on the nightstand (screen faces +Z): shows the clone posting
  const phone = new THREE.Group(); phone.position.set(-2.05, 0.8, -2.86); phone.rotation.set(-0.12, 0.25, 0); set.add(phone);
  phone.add(world.box({ size: [0.27, 0.48, 0.03], color: '#0d0d16' }));
  phone.add(sign(0.24, 0.44, (g, w, h) => drawPost(g, w, h, { clone: true }), { px: 600, at: [0, 0, 0.02], glowI: 0.7, order: 2 }));
  set.add(halo(CYAN, 0.8, 0.5, [-2.05, 0.8, -2.9]));
  // notifications floating up from the phone
  const notes = ['NEW POST by YOU', 'NEW POST by YOU', 'NEW POST by YOU'].map((s, i) => {
    const q = sign(1.0, 0.24, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, h * 0.3); g.fillStyle = '#9aa0c8'; g.fill(); rr(g, 12, 12, w - 24, h - 24, h * 0.26); g.fillStyle = '#1a1c36'; g.fill(); rr(g, 18, 18, h - 36, h - 36, h * 0.22); g.fillStyle = '#0f6f8a'; g.fill(); drawHead(g, 18 + (h - 36) / 2, h * 0.42, h * 0.19, { clone: true }); txt(g, s, w * 0.58, h / 2 + 2, fit(g, s, h * 0.42, w * 0.66), '#ffffff'); }, { px: 300, at: [-2.25, 1.12 + i * 0.3, -2.55], order: 5 });
    set.add(q); return q;
  });
  // --- clone studio (x +3.4): backdrop, tripod camera, ring light
  set.add(world.box({ size: [2.6, 2.8, 0.06], at: [3.4, 1.4, -3.92], color: '#0f3a4a' }));
  set.add(sign(2.4, 2.6, (g, w, h) => { g.strokeStyle = '#1a7f9c'; g.lineWidth = 6; const s = 64; for (let y = 0; y < h + s; y += s * 0.86) for (let x = (Math.round(y / (s * 0.86)) % 2) * s / 2; x < w + s; x += s) { g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.lineTo(x + Math.cos(a) * s * 0.42, y + Math.sin(a) * s * 0.42); } g.closePath(); g.stroke(); } }, { px: 160, at: [3.4, 1.5, -3.87], order: 1 }));
  const tri = new THREE.Group(); tri.position.set(3.4, 0, -0.85); set.add(tri);
  for (const a of [0, 2.1, 4.2]) { const l = world.box({ size: [0.04, 1.3, 0.04], at: [Math.sin(a) * 0.2, 0.62, Math.cos(a) * 0.2], color: '#20202a' }); l.rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); tri.add(l); }
  tri.add(world.box({ size: [0.34, 0.22, 0.2], at: [0, 1.36, 0], color: '#20202a' }));
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 16), toon('#0a0a10')); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.36, -0.15); tri.add(lens);
  const ringL = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.035, 10, 40), neon('#fff1dc', 0.95)); ringL.position.set(0, 1.36, -0.06); tri.add(ringL);
  const recDot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), neon(RED, 1.2)); recDot.position.set(0.13, 1.46, -0.11); tri.add(recDot);
  // post cards shooting out of the clone's camera
  const postTex = [0, 1, 2].map((k) => world.drawnTexture(240, 420, (g, w, h) => drawPost(g, w, h, { clone: true, views: ['98K', '120K', '76K'][k] })));
  const flyCards = Array.from({ length: 9 }, (_, i) => { const q = world.quad({ size: [0.5, 0.88], material: world.flat({ map: postTex[i % 3], transparent: true, side: THREE.DoubleSide }) }); q.renderOrder = 4; set.add(q); return q; });
  // --- desks (creator x -1.15, clone x +1.15), window between
  const winG = new THREE.Group(); winG.position.set(0, 2.25, -3.95); set.add(winG);
  const skyMat = world.flat({ color: '#1b2350' }); const pane = world.quad({ size: [1.8, 1.2], material: skyMat }); pane.position.z = 0.02; winG.add(pane);
  const sunQ = sign(0.36, 0.36, (g, w, h) => { g.fillStyle = '#ffe48a'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, 7); g.fill(); }, { px: 200, at: [0, 0, 0.04], order: 2 }); winG.add(sunQ);
  const moonQ = sign(0.3, 0.3, (g, w, h) => { g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, 7); g.fill(); g.fillStyle = '#1b2350'; g.beginPath(); g.arc(w * 0.66, h * 0.4, w * 0.4, 0, 7); g.fill(); }, { px: 200, at: [0, 0, 0.05], order: 3 }); winG.add(moonQ);
  for (const [sx, sy, px, py] of [[1.96, 0.1, 0, 0.65], [1.96, 0.1, 0, -0.65], [0.1, 1.4, -0.93, 0], [0.1, 1.4, 0.93, 0], [0.06, 1.2, 0, 0]]) winG.add(world.box({ size: [sx, sy, 0.08], at: [px, py, 0.05], color: '#cfd3ea' }));
  const desks = [-1.15, 1.15].map((x, i) => {
    set.add(world.box({ size: [1.5, 0.06, 0.7], at: [x, 0.74, -2.1], color: '#2a2440' }));
    for (const dx of [-0.68, 0.68]) set.add(world.box({ size: [0.06, 0.72, 0.6], at: [x + dx, 0.36, -2.1], color: '#1a1630' }));
    set.add(world.box({ size: [0.56, 0.03, 0.36], at: [x, 0.79, -2.15], color: '#8a8aa0' }));
    const lid = world.box({ size: [0.56, 0.3, 0.03], at: [x, 0.93, -1.95], color: i ? '#3fd6f5' : '#8a8aa0' }); lid.rotation.x = 0.25; set.add(lid);
    set.add(world.box({ size: [0.6, 0.1, 0.55], at: [x, 0.4, -2.85], color: '#1a1630' }));
    set.add(world.box({ size: [0.6, 0.7, 0.08], at: [x, 0.8, -3.15], color: '#1a1630' }));
    return x;
  });
  // creator's editing panel (floats over his desk) and its clutter
  const edit = new THREE.Group(); edit.position.set(-1.3, 1.92, -2.3); set.add(edit);
  edit.add(sign(1.5, 0.92, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#16122a'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#8f8ab8'; g.stroke();
    txt(g, 'EDITING...', w * 0.5, h * 0.17, h * 0.12, '#ffffff');
    const r = mulberry32(3); for (let row = 0; row < 3; row++) for (let x = 30; x < w - 40;) { const bw = 30 + r() * 70; g.fillStyle = ['#7c5cff', '#ff3b4a', '#55525e', '#ffb347'][Math.floor(r() * 4)]; rr(g, x, h * (0.36 + row * 0.19), bw, h * 0.14, 10); g.fill(); x += bw + 8; }
  }, { px: 260, order: 3 }));
  const dayPill = [card(0.8, 0.3, YEL, INKC, 'DAY 1', { at: [-1.3, 2.5, -2.25] }), card(0.8, 0.3, RED, '#ffffff', 'DAY 2', { at: [-1.3, 2.5, -2.24] })]; dayPill.forEach((q) => set.add(q));
  // clone's 6 posts grid (over his desk)
  const six = Array.from({ length: 6 }, (_, i) => { const q = sign(0.42, 0.66, (g, w, h) => { drawPost(g, w, h, { clone: true }); }, { px: 300, at: [0.65 + (i % 3) * 0.5, 2.5 - Math.floor(i / 3) * 0.72, -2.3], order: 4 }); set.add(q); return q; });
  const sixPill = card(1.1, 0.34, CYAN, INKC, '6 POSTS', { at: [1.15, 3.02, -2.25] }); set.add(sixPill);
  // REC + "um" bubbles for the raw recording (creator in front of the clone's studio camera, later)
  const recPill = card(0.5, 0.22, RED, '#ffffff', 'REC', { at: [3.8, 2.15, -2.0] }); set.add(recPill);
  const ums = [['um...', -0.36, 2.28], ['uh', 0.4, 2.02], ['wait, again', 0.0, 2.56]].map(([s, dx, y], i) => { const q = card(s.length > 5 ? 1.0 : 0.6, 0.28, '#d6d6e2', INKC, s, { at: [3.4 + dx, y, -2.2 + i * 0.02], rim: INKC }); set.add(q); return q; });
  // lights
  set.add(world.ambient({ sky: '#8f96e0', ground: '#2a2440', intensity: 0.5 }));
  const key = world.sun({ from: [2, 6, 6], to: [0, 0, -2], color: '#cfd6ff', intensity: 0.35, area: 12, mapSize: 1024 }); set.add(key);
  set.add(world.spot({ from: [3.4, 1.5, -0.7], to: [3.4, 1.0, -2.4], color: '#fff1dc', intensity: 0.35, angle: 40, penumbra: 0.6, mapSize: 512 }));
  set.add(fx.dust({ center: [0, 1.8, -2], size: [10, 2.4, 3], count: 50, color: '#c8d0ff', mote: 0.025, intensity: 1.0 }));
  set.add(fx.burst({ at: [3.4, 1.4, -0.8], t0: T.posting, count: 40, speed: 2.6, gravity: 2, life: 0.8, color: '#9ff0ff', mote: 0.05, intensity: 1.6, dir: [0, 1, 0.3], cone: 0.9, seed: 4 }));

  const nightC = new THREE.Color('#1b2350'), dayC = new THREE.Color('#8fd0ff');
  set.onUpdate((t) => {
    notes.forEach((q, i) => { const t0 = [-0.3, -0.05, 0.3][i]; setS(q, t < 3 ? pop(t, t0, 0.3) : 0); q.position.y = 1.12 + i * 0.3 + bob(t, 0.02, 0.6, i * 0.3); });
    recDot.visible = Math.floor(t * 2) % 2 === 0 || t > 20; tri.visible = t < 19;
    flyCards.forEach((q, i) => {
      const t0 = T.posting - 0.1 + i * 0.16, a = t - t0; q.visible = a > 0 && a < 2.4 && t < 4.9;
      if (!q.visible) return;
      const r = mulberry32(50 + i); const dx = (r() - 0.5) * 2.6, dz = 0.6 + r() * 1.2;
      q.position.set(3.4 + dx * E.outCubic(clamp01(a / 1.2)), 1.45 + a * 1.25, -0.85 + dz * E.outCubic(clamp01(a / 1.2)));
      q.rotation.set(0, (r() - 0.5) * 1.2 + Math.sin(a * 2) * 0.2, (r() - 0.5) * 0.5); q.scale.setScalar(E.outBack(clamp01(a / 0.3), 2));
    });
    // day / night cycle while he edits (two days)
    const cyc = t > 14.4 && t < 17.3 ? (t - 14.4) / 1.3 : 0.75;
    const dayK = 0.5 - 0.5 * Math.cos(cyc * Math.PI * 2 + Math.PI);
    skyMat.color.copy(nightC).lerp(dayC, t > 14.4 && t < 17.3 ? dayK : 0);
    const ph = cyc * Math.PI * 2; sunQ.position.set(-Math.cos(ph) * 0.6, Math.sin(ph - Math.PI / 2) * -0.35, 0.04); sunQ.visible = t > 14.4 && t < 17.3 && dayK > 0.35;
    moonQ.position.set(0.45, 0.25, 0.05); moonQ.visible = !sunQ.visible;
    setS(dayPill[0], t > 14.5 && t < T.days ? pop(t, 14.6, 0.3) : 0);
    setS(dayPill[1], t > T.days && t < 17.3 ? pop(t, T.days, 0.3) : 0);
    edit.visible = t > 14 && t < T.editing - 0.05; edit.position.y = 1.92 + bob(t, 0.02, 0.5);
    six.forEach((q, i) => { const t0 = T.it2 + 0.1 + i * 0.13; setS(q, t > 17 && t < 19.2 ? pop(t, t0, 0.28) : 0); });
    setS(sixPill, t > 17 && t < 19.2 ? pop(t, T.six, 0.3) : 0);
    setS(recPill, t > 20.5 && t < T.mistakes - 0.1 ? pop(t, T.recorded, 0.3) : 0);
    ums.forEach((q, i) => { setS(q, t > 22 && t < 23.8 ? pop(t, T.mistakes - 0.05 + i * 0.22, 0.28) : 0); q.rotation.z = bob(t, 0.06, 1.2, i * 0.4); });
  });
  return set;
}

// ---------------------------------------------------------------- SET: stage (dark void with two light pools)
function stage() {
  const set = new Set3D({
    background: '#0b0a1e', fog: { color: '#120f2a', density: 0.035 },
    grade: { vignette: 0.38, vignetteColor: '#04030f', saturation: 1.1, contrast: 1.05 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#f4f2ff',
  });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(9, 64), toon('#1c1a36')); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; set.add(floor);
  set.add(glowQuad(1.3, 1.3, ORANGE, 0.22, { at: [-0.55, 0.01, 0], rot: [-Math.PI / 2, 0, 0] }));
  set.add(glowQuad(1.3, 1.3, CYAN, 0.22, { at: [0.55, 0.01, 0], rot: [-Math.PI / 2, 0, 0] }));
  const backWall = sign(14, 8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#2a1630'); gr.addColorStop(0.5, '#141235'); gr.addColorStop(1, '#0c2a3c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.06)'; g.lineWidth = 6; for (let x = 0; x < w; x += 60) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, { px: 40, at: [0, 3.5, -4] });
  set.add(backWall);
  set.add(fx.lightCone({ at: [-0.55, 4.2, 0], dir: [0, -1, 0], length: 4.2, radius: 1.1, color: '#ffb37a', opacity: 0.12, intensity: 1 }));
  set.add(fx.lightCone({ at: [0.55, 4.2, 0], dir: [0, -1, 0], length: 4.2, radius: 1.1, color: '#7ae8ff', opacity: 0.12, intensity: 1 }));
  // "=" between the faces, matching waveforms
  const eq = neonText('=', { w: 0.8, h: 0.8, color: YEL, at: [0, 1.6, 0.2], intensity: 0.85 }); set.add(eq);
  const waves = [[-0.55, ORANGE], [0.55, CYAN]].map(([x, c]) => { const q = sign(0.95, 0.42, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, h * 0.3); g.fillStyle = '#15132c'; g.fill(); drawWave(g, w, h, c, 9); }, { px: 300, at: [x, 2.25, 0], order: 3 }); set.add(q); return q; });
  // 3 posts a day: three cards slam above the clone
  const three = [0, 1, 2].map((i) => { const q = sign(0.62, 1.02, (g, w, h) => drawPost(g, w, h, { clone: true, views: ['98K', '120K', '86K'][i] }), { px: 260, at: [(i - 1) * 0.72, 2.5, -0.2], order: 3 }); set.add(q); return q; });
  const perDay = card(1.5, 0.38, CYAN, INKC, '3 POSTS / DAY', { at: [0, 3.25, -0.15] }); set.add(perDay);
  // views bars
  const bars = [[-0.55, ORANGE, '1.2K'], [0.55, CYAN, '120K']].map(([x, c, lab]) => {
    const g = new THREE.Group(); g.position.set(x, 0, -1.4); set.add(g);
    const b = world.box({ size: [0.7, 1, 0.5], at: [0, 0.5, 0], material: toon(c) }); g.add(b);
    const l = card(1.0, 0.34, INKC, c, lab + ' VIEWS', { rim: c }); g.add(l);
    return { g, b, l };
  });
  // "smarter?" crossed out, stopwatch + speed lines
  const smart = card(1.0, 0.32, '#e8e8f0', INKC, 'SMARTER?', { at: [0.25, 2.3, 0.1], rim: INKC }); set.add(smart);
  const xMark = sign(0.36, 0.36, (g, w, h) => { g.fillStyle = RED; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#e4e4ee'; g.stroke(); g.lineCap = 'round'; g.lineWidth = 16; g.beginPath(); g.moveTo(w * 0.3, h * 0.3); g.lineTo(w * 0.7, h * 0.7); g.moveTo(w * 0.7, h * 0.3); g.lineTo(w * 0.3, h * 0.7); g.stroke(); }, { px: 260, at: [0.88, 2.3, 0.16], order: 6 }); set.add(xMark);
  const watch = new THREE.Group(); watch.position.set(0.55, 2.35, 0.1); watch.scale.setScalar(0.7); set.add(watch);
  watch.add(sign(0.9, 1.0, (g, w, h) => { g.fillStyle = '#c8ccdc'; g.fillRect(w * 0.42, 0, w * 0.16, h * 0.12); g.fillStyle = '#1a1c36'; g.beginPath(); g.arc(w / 2, h * 0.56, w * 0.44, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = CYAN; g.stroke(); g.fillStyle = '#c8f4ff'; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.fillRect(w / 2 + Math.cos(a) * w * 0.34 - 5, h * 0.56 + Math.sin(a) * w * 0.34 - 5, 10, 10); } }, { px: 220, order: 3 }));
  const hand = world.box({ size: [0.035, 0.3, 0.01], at: [0, 0.1, 0.02], color: RED }); const handG = new THREE.Group(); handG.position.set(0, -0.06, 0.02); handG.add(hand); hand.position.y = 0.13; watch.add(handG); hand.renderOrder = 5; hand.material.depthTest = false; hand.material.transparent = true;
  const lines = P.speedLines({ center: [0.55, 1.6, 0], size: [4, 3.4, 14], count: 50, speed: 30, color: '#bff4ff', intensity: 0.7 }); set.add(lines);
  // stories: warm bubbles around him, grey "?" bubbles around the clone
  const icon = (kind) => (g, w, h) => {
    g.fillStyle = '#fff4e6'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = ORANGE; g.stroke();
    g.fillStyle = ORANGE; g.strokeStyle = INKC; g.lineWidth = 10; g.lineJoin = 'round'; g.lineCap = 'round';
    if (kind === 0) { g.beginPath(); g.moveTo(w * 0.2, h * 0.68); g.lineTo(w * 0.42, h * 0.34); g.lineTo(w * 0.56, h * 0.52); g.lineTo(w * 0.66, h * 0.42); g.lineTo(w * 0.82, h * 0.68); g.closePath(); g.fill(); g.stroke(); }
    else if (kind === 1) { g.fillStyle = '#ff4f7a'; g.beginPath(); g.moveTo(w / 2, h * 0.75); g.bezierCurveTo(w * 0.1, h * 0.45, w * 0.3, h * 0.18, w / 2, h * 0.36); g.bezierCurveTo(w * 0.7, h * 0.18, w * 0.9, h * 0.45, w / 2, h * 0.75); g.fill(); g.stroke(); }
    else if (kind === 2) { g.beginPath(); g.moveTo(w * 0.18, h * 0.55); g.lineTo(w * 0.82, h * 0.4); g.lineTo(w * 0.6, h * 0.58); g.closePath(); g.fill(); g.stroke(); g.beginPath(); g.moveTo(w * 0.42, h * 0.5); g.lineTo(w * 0.36, h * 0.72); g.stroke(); }
    else { g.beginPath(); g.arc(w / 2, h * 0.5, w * 0.22, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.arc(w / 2, h * 0.52, w * 0.12, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke(); }
  };
  const stories = [0, 1, 2, 3].map((k) => { const q = sign(0.42, 0.42, icon(k), { px: 260, order: 4 }); set.add(q); return q; });
  const qs = [0, 1, 2].map((k) => { const q = sign(0.36, 0.36, (g, w, h) => { g.fillStyle = '#3a3a48'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = '#7a7a8a'; g.stroke(); txt(g, '?', w / 2, h * 0.54, h * 0.55, '#b8b8c8'); }, { px: 240, order: 4 }); set.add(q); return q; });
  const scan = glowQuad(1.7, 0.05, CYAN, 0.6, { at: [0, 1.62, 0.1] }); set.add(scan);
  set.add(fx.burst({ at: [0.55, 1.3, 0.2], t0: 34.5, count: 40, speed: 2.4, gravity: 1, life: 0.8, color: '#9ff0ff', mote: 0.04, intensity: 1.5, dir: [0, 0.4, 1], cone: 1.2, seed: 34 }));
  // every single day: 7 day cards, clone dissolves
  const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const week = DAYS.map((d, i) => { const q = sign(0.44, 0.62, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 24); g.fillStyle = '#f0e6da'; g.fill(); g.lineWidth = 8; g.strokeStyle = ORANGE; g.stroke(); txt(g, d, w / 2, h * 0.25, fit(g, d, h * 0.2, w * 0.8), INKC); g.strokeStyle = GREEN; g.lineWidth = 18; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.26, h * 0.62); g.lineTo(w * 0.44, h * 0.78); g.lineTo(w * 0.76, h * 0.46); g.stroke(); }, { px: 260, at: [-0.75 + (i % 4) * 0.5 + (i >= 4 ? 0.25 : 0), i < 4 ? 3.05 : 2.38, -0.3], order: 4 }); set.add(q); return q; });
  set.add(fx.burst({ at: [0.55, 1.0, 0], t0: T.him, count: 70, speed: 2.2, gravity: -0.6, life: 1.4, color: '#7ae8ff', mote: 0.05, intensity: 1.6, dir: [0, 1, 0], cone: 1.4, seed: 77 }));
  // choice cards + end card
  const cardA = sign(0.98, 0.9, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 40); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 20, 20, w - 40, h - 40, 30); g.fillStyle = ORANGE; g.fill(); txt(g, 'A', w / 2, h * 0.36, h * 0.38, '#ffffff', { stroke: INKC, sw: 14 }); txt(g, 'REAL YOU', w / 2, h * 0.74, fit(g, 'REAL YOU', h * 0.17, w * 0.8), INKC); }, { px: 300, at: [-0.53, 2.5, 0.2], order: 5 });
  const cardB = sign(0.98, 0.9, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 40); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 20, 20, w - 40, h - 40, 30); g.fillStyle = '#18b9e0'; g.fill(); txt(g, 'B', w / 2, h * 0.36, h * 0.38, '#ffffff', { stroke: INKC, sw: 14 }); txt(g, 'AI YOU', w / 2, h * 0.74, fit(g, 'AI YOU', h * 0.17, w * 0.8), INKC); }, { px: 300, at: [0.53, 2.5, 0.2], order: 5 });
  set.add(cardA); set.add(cardB);
  const endCard = sign(1.9, 1.15, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 50); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 22, 22, w - 44, h - 44, 40); g.fillStyle = INKC; g.fill(); txt(g, 'COMMENT', w / 2, h * 0.3, h * 0.16, '#ffffff'); }, { px: 260, at: [0, 2.75, 0.4], order: 5 });
  const realWord = sign(1.6, 0.52, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h * 0.3); g.fillStyle = ORANGE; g.fill(); txt(g, 'REAL', w / 2, h / 2 + 4, h * 0.6, '#ffffff', { stroke: INKC, sw: 14 }); }, { px: 300, at: [0, 2.55, 0.45], order: 6 });
  set.add(endCard); set.add(realWord);
  set.add(P.confetti({ at: [0, 3.4, 0.3], t0: T.key + 0.05, count: 160, speed: 4.5, gravity: 3, life: 1.0, colors: [ORANGE, YEL, '#ffffff', CYAN], seed: 9 }));
  set.add(fx.burst({ at: [-0.53, 2.5, 0.3], t0: T.realYou, count: 40, speed: 2.4, gravity: 2, life: 0.8, color: '#ffd0a0', mote: 0.05, intensity: 1.5, dir: [0, 0.3, 1], cone: 1.2, seed: 41 }));
  set.add(fx.burst({ at: [0.53, 2.5, 0.3], t0: T.aiYou, count: 40, speed: 2.4, gravity: 2, life: 0.8, color: '#a0f0ff', mote: 0.05, intensity: 1.5, dir: [0, 0.3, 1], cone: 1.2, seed: 42 }));
  set.add(world.ambient({ sky: '#a8a0e8', ground: '#2a2440', intensity: 0.55 }));
  set.add(world.sun({ from: [1, 7, 6], to: [0, 0, 0], color: '#e8e4ff', intensity: 0.35, area: 8, mapSize: 1024 }));

  set.onUpdate((t) => {
    setS(eq, t > 4.8 && t < 5.96 ? pop(t, T.face, 0.3) : 0);
    waves.forEach((q, i) => { setS(q, t > 5.9 && t < 7.1 ? pop(t, T.voice - 0.05 + i * 0.08, 0.28) : 0); q.scale.y *= 1 + 0.18 * Math.sin(t * 22); });
    three.forEach((q, i) => { const t0 = [T.three, T.posts, T.day][i]; setS(q, t > 7 && t < 8.76 ? pop(t, t0, 0.25, 3) : 0); q.rotation.z = (i - 1) * -0.08; });
    setS(perDay, t > 7 && t < 8.76 ? pop(t, T.day + 0.15, 0.3) : 0);
    bars.forEach(({ g, b, l }, i) => {
      const on = t > 8.6 && t < 11.3; g.visible = on; if (!on) return;
      const hgt = i === 0 ? 0.35 + 0.15 * E.outCubic(seg(t, T.getting, T.getting + 0.5)) : 0.35 + 2.4 * E.outBack(seg(t, T.more, T.views + 0.5), 1.3);
      b.scale.y = hgt; b.position.y = hgt / 2; l.position.set(0, Math.max(hgt + 0.3, 2.1), 0.3); setS(l, pop(t, i === 0 ? T.getting : T.views, 0.3));
    });
    setS(smart, t > 11.3 && t < 13.16 ? pop(t, T.wasnt, 0.3) : 0);
    setS(xMark, t > 11.3 && t < 13.16 ? pop(t, T.smarter + 0.1, 0.22, 3) : 0);
    setS(watch, t > 13.1 && t < 14.64 ? 0.7 * pop(t, T.just, 0.3) : 0); handG.rotation.z = -t * 9;
    lines.object.visible = t > T.faster - 0.1 && t < 14.64;
    stories.forEach((q, i) => { const a = i * Math.PI / 2 + t * 0.9; setS(q, t > 33.2 && t < 35.32 ? pop(t, T.couldnt + i * 0.15, 0.3) : 0); q.position.set(-0.45 + Math.cos(a) * 0.32, 2.3 + Math.sin(a) * 0.18, 0.25 + Math.sin(a) * 0.1); });
    qs.forEach((q, i) => { const a = i * 2.1 + t * 0.6; setS(q, t > 33.2 && t < 35.32 ? pop(t, T.stories + i * 0.1, 0.3) : 0); q.position.set(0.55 + Math.cos(a) * 0.34, 2.3 + Math.sin(a) * 0.15, 0.2); });
    scan.visible = t > T.copy - 0.1 && t < 33.2; scan.position.y = 1.55 + Math.sin(t * 7) * 0.12;
    week.forEach((q, i) => setS(q, t > 35.3 && t < 38.3 ? pop(t, T.posts2 + i * 0.2, 0.26) : 0));
    setS(cardA, t > 38.3 && t < 41.3 ? pop(t, T.realYou, 0.32) : 0);
    setS(cardB, t > 38.3 && t < 41.3 ? pop(t, T.aiYou, 0.32) : 0);
    setS(endCard, t > 41.2 ? pop(t, T.comment - 0.05, 0.3) : 0);
    setS(realWord, t > 41.2 ? pop(t, T.key, 0.3, 3) : 0); realWord.rotation.z = t > T.key ? bob(t, 0.03, 0.8) : 0;
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut space (the magic moment: the real app on a phone, BRIEF_APP.md)
const PH = [0, 3.7, -3];   // app phone (w 1.5: screen 1.5 x 3.12)
function holo() {
  const set = new Set3D({
    background: '#0a0620', fog: { color: '#160b34', density: 0.025 },
    grade: { vignette: 0.34, vignetteColor: '#05020f', saturation: 1.1 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const grid = new THREE.GridHelper(120, 60, new THREE.Color(VIO).multiplyScalar(0.9), new THREE.Color('#3a2a7a')); set.add(grid);
  const mr = mulberry32(5);
  for (let i = 0; i < 12; i++) { const h = 3 + mr() * 6, x = (i - 6) * 8 + mr() * 3; const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(h * 0.9, h, 5)), new THREE.LineBasicMaterial({ color: new THREE.Color(CYAN).multiplyScalar(0.6) })); m.position.set(x, h / 2, -40 - mr() * 8); set.add(m); }
  // the creator's own raw clip, shown in the app preview
  const leoPreview = (g, x, y, w, h, tt) => {
    g.save(); rr(g, x, y, w, h, 6); g.clip();
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#3a1a10'); gr.addColorStop(1, '#a8501e'); g.fillStyle = gr; g.fillRect(x, y, w, h);
    g.fillStyle = 'rgba(255,220,180,0.25)'; g.fillRect(x + w * 0.66, y + h * 0.1, w * 0.2, h * 0.14);
    drawHead(g, x + w / 2, y + h * (h > 700 ? 0.42 : h < 510 ? 0.46 : 0.66) + Math.sin(tt * 2.2) * h * 0.006, w * 0.18, { mood: 'happy' });
    g.restore();
  };
  const ph = A.appPhone({ w: 1.5, at: PH, opts: { name: 'Leo', title: 'Raw take', preview: leoPreview, length: 42, rawLength: 768 }, script: [
    { t: 23.4, screen: 'home', dur: 1.4, opts: { count: 6, saved: '0 h 48 m' } },
    { t: 24.6, screen: 'editor', dur: 3.6, opts: { hook: "THE CLONE CAN'T COPY THIS", fillers: ['um', 'pause', 'uh', 'retake', 'um'], words: ['the', 'clone', "can't", 'copy', 'this'], cuts: 58 } },
    { t: T.captions - 0.08, screen: 'captions', dur: 1.25, opts: { words: ['the', 'clone', "can't", 'copy', 'this'] } },
    { t: T.oneVid, screen: 'export', dur: 1.1, opts: { hook: 'COPY THIS', doneText: 'Ready to post' } },
  ] });
  set.add(ph.group);
  // the raw clip card flies into the phone on "dropped"
  const raw = sign(1.1, 1.7, (g, w, h) => { drawPost(g, w, h, { mood: 'flat' }); rr(g, w * 0.1, h * 0.06, w * 0.4, h * 0.1, 16); g.fillStyle = RED; g.fill(); txt(g, 'RAW', w * 0.3, h * 0.11, h * 0.06, '#ffffff'); rr(g, w * 0.14, h * 0.76, w * 0.72, h * 0.12, 16); g.fillStyle = INKC; g.fill(); txt(g, '12:48', w / 2, h * 0.82, h * 0.07, '#ffffff'); }, { px: 240, order: 5 });
  set.add(raw);
  set.add(fx.burst({ at: [PH[0], PH[1], PH[2] + 0.3], t0: 24.42, count: 40, speed: 2.6, gravity: 2, life: 0.8, color: '#cbb8ff', mote: 0.05, intensity: 1.2, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // 3D snip flourish: red filler chunks fly off both sides of the timeline
  [-1, 1].forEach((s, k) => set.add(fx.burst({ at: [PH[0] + s * 0.7, PH[1] - 0.7, PH[2] + 0.2], t0: T.gone + k * 0.05, count: 30, speed: 2.4, gravity: 4, life: 0.8, color: '#ff5470', mote: 0.045, intensity: 1.0, dir: [s, 0.5, 0.6], cone: 0.7, seed: 60 + k })));
  set.add(fx.burst({ at: [PH[0] - 0.6, PH[1] - 0.7, PH[2] + 0.2], t0: T.top + 0.03, count: 30, speed: 2.2, gravity: 2, life: 0.8, color: '#ffc94a', mote: 0.045, intensity: 1.0, dir: [-1, 0.4, 0.6], cone: 0.9, seed: 22 }));
  const timer = card(2.2, 0.42, INKC, YEL, '2 DAYS  >  4 MIN', { at: [0, PH[1] + 1.56, PH[2] + 0.25], rim: YEL, order: 6 }); set.add(timer);
  set.add(P.confetti({ at: [0, PH[1] + 2.4, PH[2] + 0.4], t0: T.minutes, count: 120, speed: 4.5, gravity: 3, life: 1.4, colors: [PINK, CYAN, YEL, '#ffffff', VIO], seed: 31 }));
  set.add(world.ambient({ sky: '#b8a8ff', ground: '#2a1840', intensity: 0.7 }));
  set.add(world.sun({ from: [2, 7, 6], to: [0, 2, -3], color: '#e8e4ff', intensity: 0.3, area: 8, mapSize: 1024 }));

  set.onUpdate((t) => {
    grid.position.z = (t * 2) % 2;
    ph.tick(t);
    const appear = E.outBack(seg(t, 23.6, 23.95), 1.4);
    setS(ph.group, t < 23.6 ? 0 : appear);
    ph.group.position.set(PH[0], PH[1] + bob(t, 0.015, 0.45), PH[2]); ph.group.rotation.set(0, Math.sin(t * 0.7) * 0.03, bob(t, 0.008, 0.4));
    const du = E.inOutCubic(seg(t, T.dropped - 0.1, 24.42));
    raw.visible = t > 23.6 && t < 24.42;
    raw.position.set(lerp(-1.9, PH[0], du), lerp(5.6, PH[1] + 0.2, du) + Math.sin(du * Math.PI) * 0.4, lerp(-1.6, PH[2] + 0.15, du));
    raw.rotation.set(0, lerp(0.5, 0, du), lerp(-0.3, 0, du) + bob(t, 0.04, 0.8)); raw.scale.setScalar(Math.max(0.001, (t < T.dropped ? 1 : 1 - 0.7 * du) * E.outBack(seg(t, 23.6, 23.85), 1.5)));
    setS(timer, t > T.oneVid + 0.3 ? pop(t, 29.95, 0.3) : 0); timer.rotation.z = bob(t, 0.015, 0.7);
  });
  return set;
}

// ---------------------------------------------------------------- shots
// Consecutive shots on the same set are merged into one engine shot: the camera hard-cuts with a
// 1-frame step key, tracks are concatenated (actors not in a part are hidden). Same edit, but the
// engine warm-up renders far fewer shots (keeps --snap under its 45 s ready limit on a busy machine).
function mergeRuns(list) {
  const out = []; let i = 0;
  while (i < list.length) {
    let j = i; while (j + 1 < list.length && list[j + 1].set === list[i].set) j++;
    const parts = list.slice(i, j + 1); i = j + 1;
    if (parts.length === 1) { out.push(parts[0]); continue; }
    const cam = []; const actors = {};
    parts.forEach((p, k) => {
      const ks = p.camera.map((c) => ({ ...c }));
      if (k > 0) { ks[0] = { ...ks[0], t: p.start - 1 / 30, frames: 1, ease: 'step' }; }
      cam.push(...ks);
    });
    const names = new Set(parts.flatMap((p) => Object.keys(p.actors ?? {})));
    for (const n of names) {
      const first = parts.find((p) => p.actors?.[n]).actors[n];
      const track = []; const talk = [];
      parts.forEach((p, k) => {
        const a = p.actors?.[n]; const t0 = k === 0 ? -1 : p.start;
        if (!a) { track.push({ t: t0, visible: false }); return; }
        track.push({ t: t0, visible: true, at: a.at, face: a.face ?? 0 });
        for (const key of a.track ?? []) track.push({ ...key, t: Math.max(key.t, t0) });
        talk.push(...(a.talk ?? []));
      });
      actors[n] = { at: first.at, face: first.face ?? 0, track, talk };
    }
    const ups = parts.map((p) => p.update);
    out.push({ id: parts.map((p) => p.id).join('+'), set: parts[0].set, start: parts[0].start, transition: parts[0].transition, camera: cam, actors,
      update: (ctx) => { let k = 0; while (k + 1 < parts.length && ctx.t >= parts[k + 1].start - 1 / 30) k++; if (ups[k]) ups[k](ctx); } });
  }
  return out;
}
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const CR = [-0.55, 0, 0], CLN = [0.55, 0, 0];

export default defineVideo({
  cast: {
    creator: { size: 0.5, body: { color: ORANGE, pattern: 'plain', width: 0.66 }, hair: { style: 'cap', color: '#2b1a12' }, expr: 'neutral' },
    clone: { size: 0.5, skin: '#cdf6ff', ink: '#0a7fa6', body: { color: '#14c8f0', pattern: 'grid', accent: '#8ff3ff', width: 0.66 }, hair: { style: 'cap', color: '#0e6f8a' }, expr: 'smug' },
  },
  sets: { home, stage, holo },

  shots: mergeRuns([
    // ---- A. wake up: notifications, the clone is posting
    cut({ id: 'hook', set: 'home', start: 0,
      camera: [{ t: 0, pos: [-1.95, 1.5, -0.3], look: [-2.2, 1.35, -2.7], fov: 50, push: 0.08, arc: 1 },
        { t: 0.8, frames: 16, pos: [-1.3, 1.6, 1.6], look: [-2.75, 1.25, -2.3], fov: 56, push: 0.04, arc: -1.5, ease: 'inOutCubic' }],
      update: P.camFx({ hits: [T.woke], hitAmp: 0.03, shake: 0.004 }),
      actors: { creator: { at: [-3.3, 0, -1.75], face: 25, track: [{ t: -0.2, pose: ['sitSlump', { headNod: -10 }], expr: 'closed' }, ...P.react('shock', T.woke + 0.05)] } },
    }),
    cut({ id: 'cloneRec', set: 'home', start: T.ai,
      camera: [orbit({ t: 1.7, target: [3.4, 1.3, -2.4], dist: 2.6, yaw: -38, pitch: 6, fov: 52, push: 0.06, arc: 6 })],
      update: P.chain(cloneFx, P.camFx({ punch: [[T.himself, 0.1, 0.2]] })),
      actors: { clone: { at: [3.4, 0, -2.4], face: 0, track: [{ t: 1.6, pose: 'wave1', expr: 'smug' }, { t: 2.2, pose: 'wave2' }, { t: 2.6, pose: 'wave1' }, { t: 3.0, pose: 'pointFwd', expr: 'happy' }], talk: [[1.9, 3.3]] } },
    }),
    cut({ id: 'postsFly', set: 'home', start: T.posting,
      camera: [{ t: 3.3, pos: [4.6, 0.7, 0.9], look: [3.2, 2.2, -1.2], fov: 62, push: 0.05, arc: -3 }],
      update: P.chain(cloneFx, P.camFx({ dutch: -6, shake: 0.004 })),
      actors: { clone: { at: [3.4, 0, -2.4], face: 0, track: [{ t: 3.3, pose: 'cheer', expr: 'excited' }, { t: 4.0, pose: ['cheer', { dy: 0.04 }] }, { t: 4.3, pose: 'cheer' }] } },
    }),
    // ---- B. same face, same voice, 3 a day, more views
    cut({ id: 'sameFace', set: 'stage', start: T.same1,
      camera: [{ t: 4.7, pos: [0, 1.5, 4.3], look: [0, 1.45, 0], fov: 50, push: 0.05, arc: 0 }],
      update: P.chain(cloneFx, P.camFx({ punch: [[T.face, 0.12, 0.2]] })),
      actors: { creator: { at: CR, face: 20, track: [{ t: 4.6, pose: ['stand', { headTurn: 10 }], expr: 'worried' }] }, clone: { at: CLN, face: -20, track: [{ t: 4.6, pose: ['stand', { headTurn: -10 }], expr: 'smug' }] } },
    }),
    cut({ id: 'sameVoice', set: 'stage', start: T.same2,
      camera: [{ t: 5.8, pos: [-1.0, 1.2, 3.4], look: [0, 1.5, 0], fov: 54, push: 0.05, arc: 3 }],
      update: P.chain(cloneFx, P.camFx({ dutch: 4 })),
      actors: { creator: { at: CR, face: 10, track: [{ t: 5.8, pose: 'holdOut', expr: 'surprised' }], talk: [[6.0, 7.0]] }, clone: { at: CLN, face: -10, track: [{ t: 5.8, pose: 'holdOut', expr: 'smug' }], talk: [[6.0, 7.0]] } },
    }),
    cut({ id: 'three', set: 'stage', start: T.three,
      camera: [{ t: 7.0, pos: [0.4, 1.2, 4.2], look: [0, 1.6, 0], fov: 56, push: 0.06, arc: -2 }],
      update: P.chain(cloneFx, P.camFx({ hits: [T.three + 0.1, T.posts + 0.1, T.day + 0.1], hitAmp: 0.02 })),
      actors: { clone: { at: [0, 0, 0], face: 0, track: [{ t: 7.0, pose: 'pointUp', expr: 'smug' }, { t: T.day, pose: 'hips', expr: 'happy' }] } },
    }),
    cut({ id: 'views', set: 'stage', start: T.and,
      camera: [{ t: 8.6, pos: [0, 1.5, 4.6], look: [0, 1.55, -0.6], fov: 54, push: 0.04, arc: 1.5 },
        { t: T.views - 0.05, frames: 14, pos: [0.2, 1.9, 4.0], look: [0.1, 1.8, -1.0], fov: 56, push: 0.05, arc: 2, ease: 'outCubic' }],
      update: P.chain(cloneFx, P.camFx({ hits: [T.views + 0.3], hitAmp: 0.03 })),
      actors: { creator: { at: CR, face: 8, track: [{ t: 8.6, pose: ['point', { headTurn: 20 }], expr: 'worried' }, { t: T.was, pose: ['shrug', { headNod: -10 }], expr: 'sad' }] }, clone: { at: CLN, face: -8, track: [{ t: 8.6, pose: 'crossed', expr: 'smug' }, { t: T.views, pose: 'cheer', expr: 'excited' }] } },
    }),
    // ---- C. not smarter, just faster
    cut({ id: 'smarter', set: 'stage', start: 11.3,
      camera: [orbit({ t: 11.2, target: [0.5, 1.6, 0], dist: 3.2, yaw: 10, pitch: 4, fov: 50, push: 0.06, arc: -3 })],
      update: P.chain(cloneFx, P.camFx({ hits: [T.smarter + 0.15], hitAmp: 0.03 })),
      actors: { clone: { at: CLN, face: -6, track: [{ t: 11.2, pose: 'think', expr: 'suspicious' }, { t: T.smarter + 0.1, pose: 'shrug', expr: 'skeptical' }] } },
    }),
    cut({ id: 'faster', set: 'stage', start: T.it,
      camera: [orbit({ t: 13.0, target: [0.55, 1.55, 0], dist: 3.0, yaw: -26, pitch: -4, fov: 58, push: 0.1, arc: 5 })],
      update: P.chain(cloneFx, P.camFx({ dutch: -9, shake: 0.008, punch: [[T.faster, 0.14, 0.18]] })),
      actors: { clone: { at: CLN, face: 0, track: [{ t: 13.0, pose: 'runA', expr: 'excited' }, ...P.loop({ t0: 13.3, t1: 14.8, poses: ['runA', 'runB'], every: 3 })] } },
    }),
    // ---- D. two days vs six posts
    cut({ id: 'twoDays', set: 'home', start: T.while,
      camera: [{ t: 14.5, pos: [-0.3, 1.7, 0.6], look: [-1.2, 1.4, -2.6], fov: 54, push: 0.05, arc: -2 },
        { t: T.editing - 0.1, frames: 14, pos: [-0.5, 1.45, -0.35], look: [-1.15, 1.15, -2.7], fov: 50, push: 0.05, arc: 2, ease: 'outCubic' }],
      update: P.camFx({ punch: [[T.days, 0.08, 0.18]] }),
      actors: { creator: { at: [-1.15, 0, -2.75], face: 0, track: [{ t: 14.4, pose: ['sit', { headNod: 8 }], expr: 'bored' }, { t: T.days, pose: ['sitSlump', { headNod: 10 }], expr: 'dead' }, { t: T.editing, pose: ['facepalm'], expr: 'sad' }] } },
    }),
    cut({ id: 'six', set: 'home', start: T.it2,
      camera: [{ t: 17.1, pos: [1.5, 1.45, 1.2], look: [1.15, 1.5, -2.5], fov: 62, push: 0.05, arc: 2 }],
      update: P.chain(cloneFx, P.camFx({ hits: [T.six + 0.1], hitAmp: 0.03 })),
      actors: { clone: { at: [1.15, 0, -2.75], face: 0, track: [{ t: 17.0, pose: 'sit', expr: 'smug' }, { t: T.six, pose: ['sit', { headTilt: 8 }], expr: 'happy' }] }, creator: { at: [-1.15, 0, -2.75], face: 20, track: [{ t: 17.0, pose: ['sitSlump', { headTurn: 25 }], expr: 'worried' }] } },
    }),
    // ---- E. he stops fighting it and records raw
    cut({ id: 'stopped', set: 'home', start: T.so,
      camera: [orbit({ t: 18.9, target: [-1.15, 1.15, -2.3], dist: 3.0, yaw: 18, pitch: 6, fov: 52, push: 0.07, arc: -3 })],
      update: P.camFx({ punch: [[T.stopped, 0.1, 0.2]] }),
      actors: { creator: { at: [-1.15, 0, -2.75], face: 0, track: [{ t: 18.8, pose: 'sitSlump', expr: 'sad' }, { t: T.stopped, pose: ['sit', { headNod: -6 }], expr: 'neutral' }, { t: T.fighting, pose: 'stand', at: [-1.15, 0, -1.6], expr: 'happy' }, { t: 20.3, pose: 'hips', expr: 'smug' }] } },
    }),
    cut({ id: 'recRaw', set: 'home', start: T.he,
      camera: [{ t: 20.6, pos: [2.75, 1.5, 0.4], look: [3.5, 1.6, -2.4], fov: 54, push: 0.05, arc: 2 },
        { t: T.mistakes - 0.1, frames: 14, pos: [3.9, 1.6, 0.6], look: [3.4, 1.65, -2.3], fov: 54, push: 0.03, arc: -1, ease: 'outCubic' }],
      update: P.camFx({ shake: 0.004 }),
      actors: { creator: { at: [3.4, 0, -2.4], face: 0, track: [{ t: 20.6, pose: 'holdOut', expr: 'happy' }, { t: 21.6, pose: 'shrug', expr: 'neutral' }, { t: T.mistakes, pose: ['think', { headTilt: 10 }], expr: 'worried' }, { t: T.all, pose: 'wave1', expr: 'happy' }], talk: [[20.8, 23.5]] } },
    }),
    // ---- F. ShifuCut magic
    cut({ id: 'drop', set: 'holo', start: 23.6,
      camera: [{ t: 23.5, pos: [-1.4, 3.7, 5.2], look: [0, 3.35, -3], fov: 50, push: 0.04, arc: 3 },
        { t: 24.45, frames: 20, pos: [0, 2.85, 3.0], look: [0, 2.85, -3], fov: 50, push: 0.02, arc: 0.6, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[24.42, 0.06, 0.2]] }),
    }),
    cut({ id: 'timeline', set: 'holo', start: 25.25,
      camera: [{ t: 25.1, pos: [0, 2.8, 2.77], look: [0, 2.8, -3], fov: 50, push: 0.02, arc: 0.6 }],
      update: P.camFx({ hits: [T.gone], hitAmp: 0.03 }),
    }),
    cut({ id: 'hookFly', set: 'holo', start: T.best - 0.06,
      camera: [{ t: 26.6, pos: [0.95, 2.85, 2.7], look: [0, 2.8, -3], fov: 50, push: 0.02, arc: -1 }],
      update: P.camFx({ punch: [[T.top, 0.06, 0.2]], hits: [T.top + 0.05], hitAmp: 0.02 }),
    }),
    cut({ id: 'caps', set: 'holo', start: T.captions - 0.08,
      camera: [{ t: 27.9, pos: [-0.8, 2.8, 2.75], look: [0, 2.8, -3], fov: 50, push: 0.02, arc: 1 }],
    }),
    cut({ id: 'ready', set: 'holo', start: T.oneVid - 0.06,
      camera: [{ t: 29.2, pos: [0.15, 2.9, 3.4], look: [0, 2.9, -3], fov: 50, push: 0.025, arc: -0.5 }],
      update: P.camFx({ punch: [[T.minutes, 0.06, 0.18]] }),
    }),
    // ---- G. it couldn't copy his stories
    cut({ id: 'copyFace', set: 'stage', start: T.the,
      camera: [{ t: 31.1, pos: [0, 1.6, 3.9], look: [0, 1.5, 0], fov: 50, push: 0.05, arc: 2 }],
      update: P.chain(cloneFx, P.camFx({ punch: [[T.face2, 0.1, 0.2]] })),
      actors: { creator: { at: [-0.5, 0, 0], face: 35, track: [{ t: 31.0, pose: 'stand', expr: 'neutral' }, { t: 32.0, pose: 'wave1', expr: 'happy' }, { t: 32.6, pose: 'wave2' }] }, clone: { at: [0.5, 0, 0], face: -35, track: [{ t: 31.0, pose: 'stand', expr: 'neutral' }, { t: 32.25, pose: ['mirror', 'wave1'], expr: 'happy' }, { t: 32.85, pose: ['mirror', 'wave2'] }] } },
    }),
    cut({ id: 'stories', set: 'stage', start: 33.2,
      camera: [{ t: 33.1, pos: [-0.3, 1.65, 4.3], look: [0, 1.7, 0], fov: 52, push: 0.04, arc: -2 }],
      update: P.chain(cloneFx, P.camFx({ hits: [T.stories + 0.06], hitAmp: 0.02 })),
      actors: { creator: { at: CR, face: 10, track: [{ t: 33.1, pose: 'holdOut', expr: 'excited' }, { t: T.stories, pose: 'cheer', expr: 'happy' }], talk: [[33.3, 34.9]] }, clone: { at: CLN, face: -10, track: [{ t: 33.1, pose: 'think', expr: 'suspicious' }, { t: T.stories, pose: 'shrug', expr: 'worried' }] } },
    }),
    // ---- H. the real him posts every day; the clone fades
    cut({ id: 'daily', set: 'stage', start: T.now,
      camera: [{ t: 35.2, pos: [0.3, 1.8, 4.4], look: [0, 1.85, 0], fov: 56, push: 0.04, arc: 2 },
        { t: T.every - 0.1, frames: 16, pos: [-0.5, 1.9, 4.2], look: [-0.1, 2.0, -0.3], fov: 56, push: 0.05, arc: -2, ease: 'inOutCubic' }],
      update: P.chain(cloneFx, (ctx) => { const c = ctx.cast.clone; if (c) { const u = E.inCubic(seg(ctx.t, T.him, T.him + 0.6)); c.root.scale.setScalar(c.size * Math.max(0.001, 1 - u)); c.root.visible = c.root.visible && u < 0.99; } }, P.camFx({ hits: [T.day2], hitAmp: 0.02 })),
      actors: { creator: { at: [-0.55, 0, 0.3], face: 10, track: [{ t: 35.2, pose: 'pointUp', expr: 'happy' }, { t: T.every, pose: 'cheer', expr: 'excited' }, { t: 37.4, pose: ['cheer', { dy: 0.04 }] }] }, clone: { at: CLN, face: -10, track: [{ t: 35.2, pose: 'cower', expr: 'worried' }] } },
    }),
    // ---- I. A or B, then the comment card
    cut({ id: 'choice', set: 'stage', start: T.would,
      camera: [{ t: 38.2, pos: [0, 1.85, 4.9], look: [0, 1.85, 0], fov: 54, push: 0.03, arc: 1 }],
      update: P.chain(cloneFx, P.camFx({ punch: [[T.realYou, 0.05, 0.16], [T.aiYou, 0.05, 0.16]] })),
      actors: { creator: { at: [-0.53, 0, 0.1], face: 8, track: [{ t: 38.2, pose: 'stand', expr: 'neutral' }, { t: T.realYou, pose: 'pointUp', expr: 'happy' }] }, clone: { at: [0.53, 0, 0.1], face: -8, track: [{ t: 38.2, pose: 'stand', expr: 'smug' }, { t: T.aiYou, pose: ['mirror', 'pointUp'], expr: 'smug' }] } },
    }),
    cut({ id: 'end', set: 'stage', start: 41.25,
      camera: [{ t: 41.1, pos: [0, 1.95, 3.8], look: [0, 2.0, 0], fov: 56, push: 0.05, arc: -1.5 }],
      update: P.camFx({ hits: [T.key + 0.1], hitAmp: 0.03 }),
      actors: { creator: { at: [0, 0, -0.6], face: 0, track: [{ t: 41.1, pose: 'point', expr: 'happy' }, { t: T.key, pose: 'cheer', expr: 'excited' }] } },
    }),
  ]),

  fx: [
    fx.flash({ t: T.gone, frames: 3, strength: 0.18, bloom: 0.3, color: '#ffd0d0' }),
    fx.flash({ t: T.top + 0.05, frames: 3, strength: 0.15, bloom: 0.25, color: '#ffd0f0' }),
    fx.flash({ t: T.key, frames: 3, strength: 0.3, bloom: 0.35, color: '#ffe8d0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.4,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 19.0, gainDb: -6 }, { t: 23.6, gainDb: 0 }, { t: 38.3, gainDb: -3 }] },
    sfx: [
      { t: 0.12, file: 'audio/pop.wav', peakDb: -20 }, { t: 0.48, file: 'audio/pop.wav', peakDb: -20 }, { t: 0.84, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.woke, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.ai, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 1.9, file: 'audio/click.wav', peakDb: -22 },
      { t: T.posting, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.same1, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.face, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.voice, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.three + 0.05, file: 'audio/punch.wav', peakDb: -20 }, { t: T.posts + 0.05, file: 'audio/punch.wav', peakDb: -20 }, { t: T.day + 0.05, file: 'audio/punch.wav', peakDb: -18 },
      { t: T.views, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.was, file: 'audio/fail.wav', peakDb: -22 },
      { t: T.smarter + 0.1, file: 'audio/thud.wav', peakDb: -16 },
      { t: T.faster - 0.05, file: 'audio/whoosh.wav', peakDb: -14 },
      { t: T.while, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.days, file: 'audio/bell.wav', peakDb: -22 },
      { t: T.it2 + 0.1, file: 'audio/pop.wav', peakDb: -22 }, { t: T.it2 + 0.36, file: 'audio/pop.wav', peakDb: -22 }, { t: T.it2 + 0.62, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.six, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.stopped, file: 'audio/thud.wav', peakDb: -20 },
      { t: T.recorded, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.mistakes, file: 'audio/bubble.wav', peakDb: -22 }, { t: T.mistakes + 0.22, file: 'audio/bubble.wav', peakDb: -22 }, { t: T.mistakes + 0.44, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.dropped, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: 24.42, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.fillers, file: 'audio/click.wav', peakDb: -22 },
      { t: T.gone, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.gone + 0.1, file: 'audio/poof.wav', peakDb: -22 },
      { t: T.best, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.top + 0.05, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 }, { t: T.captions + 0.24, file: 'audio/pop.wav', peakDb: -22 }, { t: T.captions + 0.48, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.oneVid, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.minutes, file: 'audio/sparkle.wav', peakDb: -16 },
      { t: T.copy, file: 'audio/click.wav', peakDb: -22 },
      { t: T.stories, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: 34.5, file: 'audio/fail.wav', peakDb: -24 },
      { t: T.him, file: 'audio/poof.wav', peakDb: -20 },
      { t: T.posts2, file: 'audio/pop.wav', peakDb: -24 }, { t: T.posts2 + 0.4, file: 'audio/pop.wav', peakDb: -24 }, { t: T.posts2 + 0.8, file: 'audio/pop.wav', peakDb: -24 }, { t: T.posts2 + 1.2, file: 'audio/pop.wav', peakDb: -24 },
      { t: T.realYou, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.aiYou, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.comment, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
