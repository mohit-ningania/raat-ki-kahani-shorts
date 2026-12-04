// en-library: "Episode one. The Silent Library." Fantasy mini-series (keyword LIBRARY). VO 50.9 s.
// v2 quality rules (videos/_pro/QUALITY.md): calm text (no strobes), capped glow, English on-screen text.
// Sets: night city of story towers -> the silent library hall (lamplight, glowing reels, dawn) -> dark vault.
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';
const PHONE = [0.9, 2.3, 3.0];   // app phone above the machine (w 0.8, screen height 1.66)

const { pop, popOut, win, seg, E, setS, bob, sign, pill, txt, rr, fit, toon, ink, clamp01, lerp } = P;
// glow budget (QUALITY.md 3): clamp every emissive helper
const neon = (c, I = 1.0) => P.neon(c, Math.min(I, 1.3));
const neonFrame = (w, h, o = {}) => P.neonFrame(w, h, { ...o, intensity: Math.min(o.intensity ?? 0.8, 0.9) });
const halo = (c, size = 1, I = 1, at) => P.halo(c, Math.min(size, 1.2), Math.min(I, 0.8), at);
const glowQuad = (w, h, c, I = 0.8, o) => P.glowQuad(w, h, c, Math.min(I, 0.9), o);
const lightCone = (o) => fx.lightCone({ ...o, opacity: Math.min(o.opacity ?? 0.15, 0.22) });

// ---------------------------------------------------------------- word times (words.json)
const T = {
  episode: 0.0, one: 0.72, the: 1.68, silent0: 1.92, library0: 2.56, city: 4.08, every: 4.8, story: 5.12, told: 6.0, video: 7.12,
  oneLib: 8.16, went: 9.2, silent: 9.52, keeper: 10.96, old: 11.84, editor: 12.16, spent: 13.24, forty: 13.52, years: 13.92,
  cutting: 14.4, footage: 14.72, hand: 15.36, night: 16.8, shelves: 17.6, filled: 18.08, faster: 18.48, cut0: 19.44,
  ten: 20.4, thousand: 20.88, unedited: 21.52, stories: 22.16, piled: 22.96, ceiling: 23.76, then: 24.88, small: 25.68,
  machine: 26.0, rolled: 26.56, in: 26.92, listened: 27.84, clip: 28.8, found: 29.52, line: 30.16, mattered: 30.6,
  put: 31.44, first: 31.76, ums: 32.96, pauses: 33.68, retakes: 34.56, all: 35.64, cut: 35.84, away: 36.2,
  sunrise: 37.4, library: 38.6, alive: 39.32, again: 39.72, keeper2: 40.84, asked: 41.12, name: 41.8, screen: 42.92,
  blinked: 43.2, shifu: 44.24, but: 45.72, not: 46.16, alone: 46.56, follow: 47.6, episode2: 48.24, two: 48.56,
  comment: 49.48, key: 50.0, end: 50.88,
};

const GOLD = '#ffc95c', AMBER = '#ffb347', TEAL = '#3fe8d6', ROSE = '#ff6b8a', RED = '#ff4757', INKC = '#1b1424', CREAM = '#fff4dc', VIO = '#8a6bff';
const SERIF = 'Georgia, "Times New Roman", "DejaVu Serif", serif';

// ---------------------------------------------------------------- 2D drawings
function drawReelCap(g, w, h, { base = '#c9b48a', hub = '#3a2a1a' } = {}) {
  const cx = w / 2, cy = h / 2, R = w * 0.48;
  g.fillStyle = '#2a1d12'; g.fillRect(0, 0, w, h);
  g.fillStyle = base; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.fillStyle = '#5a3e22'; g.beginPath(); g.arc(cx, cy, R * 0.86, 0, 7); g.fill();     // wound film
  g.strokeStyle = '#7a5630'; g.lineWidth = 5; for (let k = 0.5; k < 0.86; k += 0.09) { g.beginPath(); g.arc(cx, cy, R * k, 0, 7); g.stroke(); }
  g.fillStyle = base; for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); g.arc(cx + Math.cos(a) * R * 0.3, cy + Math.sin(a) * R * 0.3, R * 0.11, 0, 7); g.fill(); }
  g.fillStyle = hub; g.beginPath(); g.arc(cx, cy, R * 0.12, 0, 7); g.fill();
}
function drawFrame(g, w, h, { hue = '#ffb347', seed = 1 } = {}) {
  g.fillStyle = '#1c130c'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#f2e6c8'; for (let x = 10; x < w - 10; x += 28) { g.fillRect(x, 6, 14, 12); g.fillRect(x, h - 18, 14, 12); }
  const gr = g.createLinearGradient(0, 24, 0, h - 24); gr.addColorStop(0, hue); gr.addColorStop(1, '#3a1d4a');
  g.fillStyle = gr; g.fillRect(12, 26, w - 24, h - 52);
  const r = mulberry32(seed);
  g.fillStyle = 'rgba(20,10,30,0.85)'; const fx0 = 30 + r() * (w - 120);
  g.beginPath(); g.arc(fx0 + 30, h * 0.45, 14, 0, 7); g.fill(); g.fillRect(fx0 + 18, h * 0.45 + 12, 24, 30);
  g.beginPath(); g.moveTo(12, h - 26); for (let x = 12; x <= w - 12; x += 20) g.lineTo(x, h * 0.72 - r() * 18); g.lineTo(w - 12, h - 26); g.fill();
}
function goldTitle(g, w, h, s, { size = 0.62, color = GOLD, stroke = '#2a1606', font = SERIF } = {}) {
  const fs = Math.min(h * size, h * size * (w * 0.9) / Math.max(1, (() => { g.font = `700 ${h * size}px ${font}`; return g.measureText(s).width; })()));
  g.font = `700 ${fs}px ${font}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = fs * 0.16; g.strokeText(s, w / 2, h / 2);
  const gr = g.createLinearGradient(0, h / 2 - fs / 2, 0, h / 2 + fs / 2); gr.addColorStop(0, '#fff1c4'); gr.addColorStop(0.5, color); gr.addColorStop(1, '#d88a2a');
  g.fillStyle = gr; g.fillText(s, w / 2, h / 2);
}
function ribbon(g, w, h, bg = 'rgba(30,16,10,0.82)') {
  g.fillStyle = bg; rr(g, 6, h * 0.12, w - 12, h * 0.76, h * 0.2); g.fill();
  g.strokeStyle = GOLD; g.lineWidth = 6; rr(g, 14, h * 0.12 + 8, w - 28, h * 0.76 - 16, h * 0.16); g.stroke();
}
// robot screen faces
const ROBO_BG = '#0e1a26';
function face(kind) {
  return (g, w, h) => {
    g.fillStyle = ROBO_BG; rr(g, 0, 0, w, h, h * 0.18); g.fill();
    g.fillStyle = '#5ff5e6'; g.strokeStyle = '#5ff5e6'; g.lineCap = 'round';
    const ex = w * 0.3, ey = h * 0.46, ew = w * 0.14, eh = h * 0.38;
    if (kind === 'eyes' || kind === 'listen') {
      for (const s of [-1, 1]) { const dy = kind === 'listen' ? -h * 0.06 : 0; rr(g, w / 2 + s * w * 0.2 - ew / 2, ey - eh / 2 + dy, ew, eh, ew * 0.45); g.fill(); }
      if (kind === 'listen') { g.lineWidth = 10; for (let i = 0; i < 7; i++) { const a = [10, 22, 34, 18, 30, 14, 8][i]; const x = w * 0.32 + i * w * 0.06; g.beginPath(); g.moveTo(x, h * 0.84 - a * 0.5); g.lineTo(x, h * 0.84 + a * 0.5 - 10); g.stroke(); } }
      else { g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h * 0.7, w * 0.07, 0.2, Math.PI - 0.2); g.stroke(); }
    } else if (kind === 'happy') {
      g.lineWidth = 16; for (const s of [-1, 1]) { g.beginPath(); g.arc(w / 2 + s * w * 0.2, ey + 6, ew * 0.55, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      g.beginPath(); g.arc(w / 2, h * 0.64, w * 0.09, 0.15, Math.PI - 0.15); g.stroke();
    } else if (kind === 'blink') {
      g.lineWidth = 14; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * w * 0.2 - ew / 2, ey); g.lineTo(w / 2 + s * w * 0.2 + ew / 2, ey); g.stroke(); }
      g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h * 0.7, w * 0.07, 0.2, Math.PI - 0.2); g.stroke();
    } else if (kind === 'name') {
      txt(g, 'ShifuCut', w / 2, h * 0.5, fit(g, 'ShifuCut', h * 0.36, w * 0.84), '#ffffff', { stroke: '#0a6a62', sw: 10 });
      g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.22, h * 0.78); g.lineTo(w * 0.78, h * 0.78); g.stroke();
    } else if (kind === 'evil') {
      g.fillStyle = '#ff3d6e';
      for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * w * 0.08, h * 0.38); g.lineTo(w / 2 + s * w * 0.34, h * 0.3); g.lineTo(w / 2 + s * w * 0.3, h * 0.6); g.lineTo(w / 2 + s * w * 0.1, h * 0.56); g.closePath(); g.fill(); }
    }
  };
}

// ---------------------------------------------------------------- props
let _reelTex = null, _dullTex = null;
const reelTex = () => (_reelTex ??= world.drawnTexture(256, 256, (g, w, h) => drawReelCap(g, w, h)));
const dullTex = () => (_dullTex ??= world.drawnTexture(256, 256, (g, w, h) => drawReelCap(g, w, h, { base: '#8a8090', hub: '#2a2430' })));
/** InstancedMesh of film reels (axis Y). glowing = caps are emissive-ish flat. */
function reels(count, { r = 0.32, h = 0.08, glowing = true } = {}) {
  const geo = new THREE.CylinderGeometry(r, r, h, 22);
  const cap = glowing ? new THREE.MeshBasicMaterial({ map: reelTex(), toneMapped: false }) : toon('#ffffff', { map: dullTex() });
  const side = toon(glowing ? '#3a2a1a' : '#6a6070');
  const im = new THREE.InstancedMesh(geo, [side, cap, cap], count); im.frustumCulled = false;
  return im;
}
function robot({ body = '#f3efe4', accent = TEAL, screenAccent = '#5ff5e6', kinds = ['eyes', 'listen', 'happy', 'blink', 'name'] } = {}) {
  const g = new THREE.Group();
  const core = new THREE.Group(); g.add(core);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.27, 0.18, 6, 16), toon(body)); torso.scale.set(1, 1, 0.82); torso.position.y = 0.5; core.add(torso);
  const belly = new THREE.Mesh(new THREE.CircleGeometry(0.1, 20), toon(accent)); belly.position.set(0, 0.5, 0.228); core.add(belly);
  const head = world.box({ size: [0.66, 0.46, 0.42], at: [0, 0.98, 0], color: body }); core.add(head);
  const bezel = world.box({ size: [0.58, 0.38, 0.02], at: [0, 0.98, 0.212], color: '#1a2230' }); core.add(bezel);
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.06, 18), toon(accent)); ear.rotation.z = Math.PI / 2; ear.position.set(s * 0.36, 0.98, 0); core.add(ear);
    const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 18), toon('#2a2a36')); wh.rotation.z = Math.PI / 2; wh.position.set(s * 0.25, 0.14, 0); g.add(wh);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.125, 12), toon(accent)); hub.rotation.z = Math.PI / 2; hub.position.set(s * 0.25, 0.14, 0); g.add(hub);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.2, 4, 8), toon(body)); arm.position.set(s * 0.33, 0.48, 0.02); arm.rotation.z = s * 0.35; core.add(arm);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), toon(accent)); hand.position.set(s * 0.38, 0.33, 0.04); core.add(hand);
  }
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 8), toon('#2a2a36')); stem.position.y = 1.31; core.add(stem);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), neon(screenAccent, 1.1)); tip.position.y = 1.44; core.add(tip);
  ink(g, 0.018);
  const screens = {};
  kinds.forEach((k) => { const q = sign(0.54, 0.34, face(k), { px: 620, at: [0, 0.98, 0.226], glowI: 0.75, order: 3 }); q.visible = false; core.add(q); screens[k] = q; });
  const tipHalo = halo(screenAccent, 0.3, 0.6, [0, 1.44, 0]); core.add(tipHalo);
  g.userData = { core, screens, tip, tipHalo };
  return g;
}
const showFace = (r, k) => { for (const n in r.userData.screens) r.userData.screens[n].visible = n === k; };
function glasses() {
  const g = new THREE.Group(); const m = toon('#2a1a10');
  for (const s of [-1, 1]) { const ring = new THREE.Mesh(new THREE.TorusGeometry(0.058, 0.011, 8, 20), m); ring.position.set(s * 0.085, 0.0, 0.245); g.add(ring); }
  const br = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.06, 6), m); br.rotation.z = Math.PI / 2; br.position.set(0, 0.01, 0.25); g.add(br);
  return g;
}
function scissors() {
  const g = new THREE.Group(); const metal = toon('#cfd6e0'), handle = toon('#c0392b');
  const a = new THREE.Group(), b = new THREE.Group(); g.add(a, b);
  for (const [grp, s] of [[a, 1], [b, -1]]) {
    grp.add(world.box({ size: [0.03, 0.24, 0.012], at: [0, 0.12, 0], material: metal }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 14), handle); ring.position.set(s * 0.03, -0.05, 0); grp.add(ring);
  }
  g.userData = { a, b }; g.position.set(0, 0.02, 0.06);
  return g;
}

// ---------------------------------------------------------------- SET: city of stories at night
function city() {
  const set = new Set3D({
    background: '#0a0f2a', fog: { color: '#151a40', density: 0.016 },
    grade: { vignette: 0.38, vignetteColor: '#03040f', saturation: 1.1, contrast: 1.05 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#f3f0ff',
  });
  set.add(world.sky({ top: '#04061a', bottom: '#2c2a60', clouds: 0, radius: 180 }));
  // stars
  { const r = mulberry32(3); const n = 260, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * 6.28, e = 0.15 + r() * 1.2; pos.set([Math.cos(a) * Math.cos(e) * 150, Math.sin(e) * 150, Math.sin(a) * Math.cos(e) * 150 - 20], i * 3); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); set.add(new THREE.Points(gg, new THREE.PointsMaterial({ color: '#dfe6ff', size: 2, sizeAttenuation: false, fog: false }))); }
  const moon = sign(6, 6, (g, w, h) => { g.fillStyle = '#fff3d6'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, 7); g.fill(); g.fillStyle = 'rgba(200,180,150,0.5)'; g.beginPath(); g.arc(w * 0.38, h * 0.42, w * 0.08, 0, 7); g.arc(w * 0.6, h * 0.62, w * 0.06, 0, 7); g.fill(); }, { px: 40, at: [-18, 34, -80], glowI: 0.9 });
  set.add(moon);
  const gtex = world.tileTexture({ base: '#2a2e56', n: 4 }); gtex.repeat.set(30, 30);
  const groundQ = world.quad({ size: [140, 140], at: [0, 0, -20], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: gtex }) }); groundQ.receiveShadow = true; set.add(groundQ);
  // ---- the library (front face at LZ)
  const LZ = -14, stone = '#4a4f7e';
  set.add(world.box({ size: [13, 7.2, 7], at: [0, 3.6, LZ - 3.5], color: '#3d4270' }));
  for (let i = 0; i < 4; i++) set.add(world.box({ size: [13.6 - i * 0.4, 0.2, 1.2 + (3 - i) * 0.45], at: [0, 0.1 + i * 0.2, LZ + 1.0 + (3 - i) * 0.22], color: '#565b8c' }));
  for (let i = 0; i < 6; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 5.6, 16), toon('#6a70a4')); c.position.set(-5 + i * 2, 0.8 + 2.8, LZ + 0.9); c.castShadow = true; set.add(c); }
  set.add(world.box({ size: [12.6, 0.8, 1.7], at: [0, 6.8, LZ + 0.55], color: stone }));
  { const sh = new THREE.Shape(); sh.moveTo(-6.3, 0); sh.lineTo(6.3, 0); sh.lineTo(0, 2.2); sh.closePath();
    const ped = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.5, bevelEnabled: false }), toon(stone)); ped.position.set(0, 7.2, LZ - 0.3); set.add(ped); }
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3.3, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), toon('#3a4070')); dome.position.set(0, 7.2, LZ - 3.8); set.add(dome);
  const winLit = world.drawnTexture(128, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffe2a0'); gr.addColorStop(1, '#ff9a3a'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, h); g.lineTo(0, w / 2); g.arc(w / 2, w / 2, w / 2, Math.PI, 0); g.lineTo(w, h); g.fill(); g.fillStyle = '#6a3a1a'; g.fillRect(w / 2 - 5, 0, 10, h); g.fillRect(0, h * 0.55, w, 10); });
  const winDark = world.drawnTexture(128, 256, (g, w, h) => { g.fillStyle = '#10142c'; g.beginPath(); g.moveTo(0, h); g.lineTo(0, w / 2); g.arc(w / 2, w / 2, w / 2, Math.PI, 0); g.lineTo(w, h); g.fill(); g.fillStyle = '#2a2e50'; g.fillRect(w / 2 - 5, 0, 10, h); g.fillRect(0, h * 0.55, w, 10); });
  const litMat = world.glow({ map: winLit, color: '#ffffff', intensity: 0.85, transparent: true });
  const darkMat = world.flat({ map: winDark, transparent: true });
  const libWins = [];
  for (const x of [-4.6, -2.3, 2.3, 4.6]) { const lit = world.quad({ size: [1.2, 2.6], at: [x, 3.0, LZ + 0.03], material: litMat }); const dk = world.quad({ size: [1.2, 2.6], at: [x, 3.0, LZ + 0.03], material: darkMat }); set.add(lit); set.add(dk); libWins.push([lit, dk]); }
  const door = world.quad({ size: [1.7, 3.0], at: [0, 2.3, LZ + 0.03], material: litMat }); set.add(door);
  const doorDark = world.quad({ size: [1.7, 3.0], at: [0, 2.3, LZ + 0.03], material: darkMat }); set.add(doorDark);
  const spill = glowQuad(2.6, 5, AMBER, 0.35, { at: [0, 0.03, LZ + 3.2], rot: [-Math.PI / 2, 0, 0] }); set.add(spill);
  // ---- story towers with glowing video screens (one InstancedMesh)
  const scrTex = world.drawnTexture(256, 160, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, h * 0.7, w, h * 0.3); g.fillStyle = 'rgba(0,0,0,0.55)'; g.beginPath(); g.moveTo(w * 0.43, h * 0.3); g.lineTo(w * 0.6, h * 0.45); g.lineTo(w * 0.43, h * 0.6); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.6)'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); });
  const SMAX = 1400; const scr = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.5, 0.94), new THREE.MeshBasicMaterial({ map: scrTex, toneMapped: false }), SMAX); scr.frustumCulled = false;
  const r = mulberry32(11), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), C = new THREE.Color();
  const palette = ['#3fe8d6', '#ffb347', '#ff6b8a', '#8a6bff', '#ffe07a', '#6bc6ff'];
  let ns = 0; const towers = [];
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI * 0.95 + (i / 25) * Math.PI * 1.9 + (r() - 0.5) * 0.08;   // around the plaza, behind and to the sides
    const R = 20 + r() * 9; const x = Math.sin(a) * R, z = LZ - Math.cos(a) * R;
    if (z > 6) continue;
    const w = 4 + r() * 3, h = 12 + r() * 22, d = 4 + r() * 3;
    const tw = world.box({ size: [w, h, d], at: [x, h / 2, z], color: ['#1e2250', '#26205a', '#1a2448'][i % 3], shadow: false }); tw.lookAt(0, h / 2, LZ); set.add(tw); towers.push(tw);
    Q.copy(tw.quaternion);
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(Q), right = new THREE.Vector3(1, 0, 0).applyQuaternion(Q);
    for (let yy = 1.6; yy < h - 1; yy += 1.25) for (let xx = -w / 2 + 1; xx <= w / 2 - 0.9; xx += 1.75) {
      if (ns >= SMAX || r() < 0.25) continue;
      V.set(x, yy, z).addScaledVector(fwd, d / 2 + 0.03).addScaledVector(right, xx);
      scr.setMatrixAt(ns, M.compose(V, Q, S1)); C.set(palette[Math.floor(r() * palette.length)]).multiplyScalar(0.45 + r() * 0.5); scr.setColorAt(ns, C); ns++;
    }
  }
  scr.count = ns; set.add(scr);
  // ---- floating reels over the plaza (the hook field) + film ribbons
  const FR = 46; const fr = reels(FR, { r: 0.45, h: 0.1 }); set.add(fr);
  fr.material[1].color.setScalar(0.95);
  const rp = []; const rr2 = mulberry32(21);
  for (let i = 0; i < FR; i++) { const sx = rr2() < 0.5 ? -1 : 1; rp.push([sx * (4.2 + rr2() * 6), 1.5 + rr2() * 13, -10 + rr2() * 18, rr2() * 6.28, 0.4 + rr2() * 0.8]); }
  const filmTex = world.drawnTexture(512, 128, (g, w, h) => { for (let i = 0; i < 4; i++) { g.save(); g.translate(i * 128, 0); drawFrame(g, 128, 128, { hue: palette[i], seed: i + 2 }); g.restore(); } }, { repeat: [6, 1] });
  const ribbons = [[[-14, 12, -24], [0, 0.6, 0.18]], [[14, 16, -28], [0, -0.7, -0.12]], [[0, 20, -34], [0, 0, 0.08]]].map(([at, rot]) => { const q = world.quad({ size: [30, 1.4], at, rot, material: world.glow({ map: filmTex, color: '#ffffff', intensity: 0.8, side: THREE.DoubleSide }) }); set.add(q); return q; });
  // ---- titles
  const epSign = sign(7.2, 1.7, (g, w, h) => { ribbon(g, w, h); goldTitle(g, w, h, 'EPISODE ONE', { size: 0.5, font: P.FONT }); }, { px: 230, at: [0, 12.4, -11.2], glowI: 0.7, order: 6 }); set.add(epSign);
  const t1 = sign(7.4, 1.6, (g, w, h) => goldTitle(g, w, h, 'THE SILENT', { size: 0.7 }), { px: 230, at: [0, 11.0, -11.0], glowI: 0.8, order: 6 }); set.add(t1);
  const t2 = sign(8.4, 2.1, (g, w, h) => goldTitle(g, w, h, 'LIBRARY', { size: 0.82 }), { px: 230, at: [0, 9.3, -11.0], glowI: 0.8, order: 6 }); set.add(t2);
  set.add(fx.burst({ at: [0, 12.4, -10.8], t0: 0.03, count: 60, speed: 4, gravity: 5, life: 1.2, color: '#ffe2a0', mote: 0.08, intensity: 1.6, dir: [0, 0.2, 1], cone: 1.1, seed: 4 }));
  set.add(fx.burst({ at: [0, 9.6, -10.6], t0: T.library0, count: 70, speed: 4.5, gravity: 5, life: 1.2, color: '#ffe2a0', mote: 0.08, intensity: 1.6, dir: [0, 0.2, 1], cone: 1.1, seed: 5 }));
  // plaza lamps
  for (const [x, z] of [[-5, -6], [5, -6], [-5, 0], [5, 0], [-5, 5], [5, 5]]) {
    set.add(world.box({ size: [0.14, 3.4, 0.14], at: [x, 1.7, z], color: '#22264a' }));
    set.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), neon('#ffd9a0', 1.15)).translateX(x).translateY(3.5).translateZ(z));
    set.add(halo('#ffc070', 0.9, 0.5, [x, 3.5, z]));
  }
  set.add(fx.dust({ center: [0, 4, -4], size: [14, 8, 16], count: 70, color: '#ffe8c0', mote: 0.04, intensity: 1.0 }));
  set.add(world.ambient({ sky: '#7a80c8', ground: '#2a2450', intensity: 0.55 }));
  set.add(world.sun({ from: [-12, 18, 10], to: [0, 0, -12], color: '#aab4ff', intensity: 0.32, area: 20, mapSize: 1024 }));
  set.add(world.spot({ from: [0, 9, 0], to: [0, 0, -14], color: '#ffc98a', intensity: 0.12, angle: 40, penumbra: 0.8, mapSize: 1024 }));   // same light layout in every set = shared shader programs

  set.onUpdate((t) => {
    const lit = t < T.silent;
    libWins.forEach(([l, d], i) => { const off = t > T.silent + i * 0.12; l.visible = !off; d.visible = off; });
    door.visible = lit; doorDark.visible = !lit; spill.visible = lit;
    filmTex.offset.x = -t * 0.12;
    rp.forEach(([x, y, z, ph, sp], i) => {
      V.set(x + Math.sin(t * 0.4 + ph) * 0.6, y + Math.sin(t * 0.7 + ph) * 0.4 + t * 0.15 * sp, z);
      Q.setFromEuler(new THREE.Euler(Math.PI / 2 + Math.sin(ph) * 0.4, t * sp + ph, Math.sin(t * 0.5 + ph) * 0.3)); S1.setScalar(1);
      fr.setMatrixAt(i, M.compose(V, Q, S1));
    });
    fr.instanceMatrix.needsUpdate = true;
    setS(epSign, t < 3.7 ? 0.75 + 0.25 * E.outBack(seg(t, -0.05, 0.3), 2.5) : 0);
    setS(t1, t < 3.7 ? pop(t, T.silent0 - 0.05, 0.3) : 0);
    setS(t2, t < 3.7 ? pop(t, T.library0 - 0.05, 0.34) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- SET: the library hall
const ROBOT = { door: [-8.6, 0, 6.8], stop: [0.9, 0, 2.8] };
function robotPose(t) {
  // returns [x, z, yaw, bounce]
  const a = seg(t, 25.5, T.in);
  if (t < 25.5) return [ROBOT.door[0] - 1, ROBOT.door[2], 1.95, 0];
  if (t < T.in) { const u = E.inOutSine(a); return [lerp(ROBOT.door[0], ROBOT.stop[0], u), lerp(ROBOT.door[2], ROBOT.stop[2], u), 1.95, Math.abs(Math.sin(t * 16)) * 0.02]; }
  let yaw = lerp(1.95, 0.15, E.outBack(seg(t, T.in, T.in + 0.4), 1.4));
  if (t > 40.3 && t < 42.45) yaw = -0.5;
  if (t >= 42.45 && t < 45.6) yaw = 0.2;
  return [ROBOT.stop[0], ROBOT.stop[2], yaw, 0];
}
function hall() {
  const set = new Set3D({
    background: '#1a0f0a', fog: { color: '#22140c', density: 0.03 },
    grade: { vignette: 0.4, vignetteColor: '#0a0503', saturation: 1.08, contrast: 1.05 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#fff4ea',
  });
  const W = 16, H = 12, D = 22;
  set.add(world.room({ w: W, h: H, d: D, wall: { map: world.paintedTexture({ base: '#4a2c1c', count: 300, seed: 4 }), tile: 3 }, floor: { map: world.plankTexture({ base: '#6a4426', planks: 5 }), tile: 2.4 }, ceiling: { color: '#2a1810' }, open: ['front'] }));
  const BZ = -D / 2;
  // back wall: three arched windows (night -> dawn crossfade)
  const arch = (g, w, h) => { g.beginPath(); g.moveTo(0, h); g.lineTo(0, w / 2); g.arc(w / 2, w / 2, w / 2, Math.PI, 0); g.lineTo(w, h); g.closePath(); };
  const nightTex = world.drawnTexture(160, 400, (g, w, h) => { arch(g, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1236'); gr.addColorStop(1, '#2a3270'); g.fillStyle = gr; g.fill(); g.fillStyle = '#dfe6ff'; const r = mulberry32(7); for (let i = 0; i < 30; i++) g.fillRect(r() * w, r() * h * 0.7, 3, 3); g.fillStyle = '#3a2214'; g.fillRect(w / 2 - 5, 0, 10, h); for (let y = h * 0.3; y < h; y += h * 0.22) g.fillRect(0, y, w, 8); });
  const dawnTex = world.drawnTexture(160, 400, (g, w, h) => { arch(g, w, h); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff9e6a'); gr.addColorStop(0.55, '#ffcf8a'); gr.addColorStop(1, '#ffe7b0'); g.fillStyle = gr; g.fill(); g.fillStyle = '#3a2214'; g.fillRect(w / 2 - 5, 0, 10, h); for (let y = h * 0.3; y < h; y += h * 0.22) g.fillRect(0, y, w, 8); });
  const nightMat = world.flat({ map: nightTex, transparent: true }), dawnMat = world.glow({ map: dawnTex, color: '#ffffff', intensity: 0.92, transparent: true, opacity: 0 });
  for (const x of [-4.5, 0, 4.5]) { set.add(world.quad({ size: [2.6, 6.5], at: [x, 6.4, BZ + 0.03], material: nightMat })); const d = world.quad({ size: [2.6, 6.5], at: [x, 6.4, BZ + 0.05], material: dawnMat }); d.renderOrder = 1; set.add(d); }
  const beams = [-4.5, 0, 4.5].map((x) => { const q = glowQuad(2.2, 13, '#ffc98a', 0.22, { at: [x, 4.5, BZ + 4.5], rot: [-0.75, 0, 0] }); q.visible = false; set.add(q); return q; });
  // shelves: side walls (reels face the aisle) + back wall between the windows
  const shelfMat = toon('#3a2216');
  const reelSpots = [];
  for (const s of [-1, 1]) {
    const x = s * (W / 2 - 0.6);
    set.add(world.box({ size: [0.4, H - 0.6, 15.4], at: [s * (W / 2 - 0.2), (H - 0.6) / 2, -2.6], color: '#2e1a10', shadow: false }));
    for (let k = 0; k < 10; k++) {
      const y = 0.4 + k * 1.1;
      set.add(world.box({ size: [1.3, 0.08, 15.4], at: [x, y, -2.6], material: shelfMat, shadow: false }));
      for (let z = -10; z < 4.9; z += 0.52) reelSpots.push([s * (W / 2 - 0.75), y + 0.37, z, 'x']);
    }
  }
  for (const [cx, cw] of [[-2.25, 1.7], [2.25, 1.7], [-6.6, 1.6], [6.6, 1.6]]) {
    set.add(world.box({ size: [cw, H - 0.6, 0.8], at: [cx, (H - 0.6) / 2, BZ + 0.4], color: '#2e1a10', shadow: false }));
    for (let k = 0; k < 10; k++) { const y = 0.4 + k * 1.1; set.add(world.box({ size: [cw + 0.05, 0.08, 0.9], at: [cx, y, BZ + 0.45], material: shelfMat, shadow: false })); for (let x = cx - cw / 2 + 0.3; x < cx + cw / 2 - 0.2; x += 0.52) reelSpots.push([x, y + 0.37, BZ + 0.9, 'z']); }
  }
  const shelfReels = reels(reelSpots.length); set.add(shelfReels);
  { const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), C = new THREE.Color(); const r = mulberry32(5);
    const pal = ['#ffd08a', '#ffe6b0', '#ffb36b', '#ffc0a0', '#bff6ee'];
    reelSpots.forEach(([x, y, z, ax], i) => { Q.setFromEuler(ax === 'x' ? new THREE.Euler(0, 0, Math.PI / 2) : new THREE.Euler(Math.PI / 2, 0, 0)); V.set(x, y, z); shelfReels.setMatrixAt(i, M.compose(V, Q, S)); shelfReels.setColorAt(i, C.set(pal[Math.floor(r() * pal.length)])); }); }
  // rolling ladder
  { const lad = new THREE.Group(); lad.position.set(-6.5, 0, -1.5); lad.rotation.z = -0.12; set.add(lad); for (const z of [-0.35, 0.35]) lad.add(world.box({ size: [0.08, 9, 0.08], at: [0, 4.5, z], color: '#7a4e2a' })); for (let y = 0.5; y < 9; y += 0.55) lad.add(world.box({ size: [0.06, 0.06, 0.7], at: [0, y, 0], color: '#7a4e2a' })); }
  // hanging lamps
  for (const [x, y, z] of [[-3.2, 8.6, -0.5], [3.2, 8.8, -2.5], [0, 9.4, -6.5]]) {
    set.add(world.box({ size: [0.03, H - y, 0.03], at: [x, y + (H - y) / 2, z], color: '#1a1008', shadow: false }));
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.35, 16, 1, true), toon('#2a4a3a', { side: THREE.DoubleSide })); shade.position.set(x, y, z); set.add(shade);
    set.add(new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 10), neon('#ffdca0', 1.2)).translateX(x).translateY(y - 0.1).translateZ(z));
    set.add(halo('#ffbf70', 0.9, 0.55, [x, y - 0.12, z]));
    set.add(lightCone({ at: [x, y - 0.1, z], length: y - 0.1, radius: 2.4, color: '#ffbe78', opacity: 0.13, intensity: 1 }));
  }
  // desk + flatbed editor + lamp + film strip
  set.add(world.box({ size: [2.8, 0.1, 1.2], at: [0, 0.86, 1.0], color: '#5a3418' }));
  for (const [x, z] of [[-1.3, 0.5], [1.3, 0.5], [-1.3, 1.5], [1.3, 1.5]]) set.add(world.box({ size: [0.1, 0.82, 0.1], at: [x, 0.41, z], color: '#3a2010' }));
  set.add(world.box({ size: [1.5, 0.16, 0.6], at: [-0.1, 0.99, 0.85], color: '#3a4a46' }));
  const deskReels = [-0.55, 0.35].map((x) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.05, 22), [toon('#3a2a1a'), new THREE.MeshBasicMaterial({ map: reelTex(), toneMapped: false, color: new THREE.Color(0.9, 0.9, 0.9) }), toon('#3a2a1a')]); m.position.set(x, 1.1, 0.85); set.add(m); return m; });
  const viewer = sign(0.5, 0.36, (g, w, h) => drawFrame(g, w, h, { hue: AMBER, seed: 9 }), { px: 300, at: [0.95, 1.2, 0.95], rot: [-0.25, -0.5, 0], glowI: 0.75 }); set.add(viewer);
  const filmFlat = world.drawnTexture(512, 128, (g, w, h) => { for (let i = 0; i < 4; i++) { g.save(); g.translate(i * 128, 0); drawFrame(g, 128, 128, { hue: [AMBER, ROSE, TEAL, GOLD][i], seed: i + 5 }); g.restore(); } });
  set.add(world.quad({ size: [1.6, 0.4], at: [0.15, 0.915, 1.32], rot: [-Math.PI / 2, 0, 0.08], material: world.flat({ map: filmFlat }) }));
  const hang = world.quad({ size: [0.36, 1.0], at: [1.25, 0.45, 1.62], material: world.flat({ map: filmFlat, side: THREE.DoubleSide }) }); hang.visible = false;
  { const lamp = new THREE.Group(); lamp.position.set(-1.15, 0.91, 0.75); set.add(lamp); lamp.add(world.box({ size: [0.26, 0.04, 0.2], color: '#2a1a10' })); lamp.add(world.box({ size: [0.03, 0.42, 0.03], at: [0, 0.22, 0], color: '#b08a4a' }));
    const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.2, 0.16, 16, 1, true), toon('#1f6a4a', { side: THREE.DoubleSide })); sh.position.set(0.06, 0.45, 0.04); sh.rotation.z = -0.4; lamp.add(sh);
    lamp.add(halo('#ffcf8a', 0.35, 0.5, [0.1, 0.38, 0.05])); }
  set.add(world.spot({ from: [-1.0, 1.6, 0.9], to: [0, 0.9, 1.1], color: '#ffc98a', intensity: 0.45, angle: 55, penumbra: 0.7, mapSize: 1024 }));
  // the door (left wall, z = 6.8)
  set.add(world.box({ size: [0.2, 3.4, 2.2], at: [-W / 2 + 0.05, 1.7, 6.8], color: '#2a160c', shadow: false }));
  const doorLight = world.quad({ size: [1.9, 3.1], at: [-W / 2 + 0.17, 1.55, 6.8], rot: [0, Math.PI / 2, 0], material: world.glow({ color: '#9fd8f0', intensity: 0.75, transparent: true, opacity: 0 }) }); doorLight.renderOrder = 1; set.add(doorLight);
  const doorPanel = new THREE.Group(); doorPanel.position.set(-W / 2 + 0.2, 0, 5.85); set.add(doorPanel);
  doorPanel.add(world.box({ size: [0.1, 3.1, 1.9], at: [0, 1.55, 0.95], color: '#6a3c1e' }));
  const doorFloor = glowQuad(1.8, 5, '#bfe8ff', 0.3, { at: [-W / 2 + 2.6, 0.03, 6.6], rot: [-Math.PI / 2, 0, Math.PI / 2 - 0.35] }); set.add(doorFloor);
  // ---- unedited piles growing to the ceiling
  const COLS = []; { const r = mulberry32(17); let guard = 0; while (COLS.length < 34 && guard++ < 500) { const x = (r() - 0.5) * 12.4, z = -9 + r() * 15.5;
    if (Math.abs(x) < 2.0 && z > -1.6) continue; if (z > 2.0 && x < 2.4) continue; if (z > 5.5) continue; if (COLS.some(([a, b]) => Math.hypot(a - x, b - z) < 0.85)) continue;
    COLS.push([x, z, 0.35 + r() * 0.65, r() * 0.5]); } }
  const PER = 120, RH = 0.095;
  const pile = reels(COLS.length * PER, { glowing: false, r: 0.33, h: 0.085 }); set.add(pile);
  const pileJ = []; { const r = mulberry32(19); for (let i = 0; i < COLS.length * PER; i++) pileJ.push([(r() - 0.5) * 0.1, (r() - 0.5) * 0.1, r() * 6.28, (r() - 0.5) * 0.12]); }
  { const C = new THREE.Color(); const r = mulberry32(23); for (let i = 0; i < COLS.length * PER; i++) pile.setColorAt(i, C.set(['#c8bcc8', '#b0a4b8', '#d2b8a8', '#a89aa0'][Math.floor(r() * 4)])); }
  const FALL = 60; const falling = reels(FALL, { glowing: false, r: 0.33, h: 0.085 }); set.add(falling);
  const fallP = []; { const r = mulberry32(29); for (let i = 0; i < FALL; i++) fallP.push([Math.floor(r() * COLS.length), r(), 0.7 + r() * 0.6, r() * 6.28]); }
  const fillAt = (t, ci) => { const [, , mh, dl] = COLS[ci]; const g = E.inOutSine(seg(t, 16.6 + dl * 2, 24.0)) * (1 - E.inCubic(seg(t, T.cut + 0.05, 37.0))); return Math.floor(g * mh * PER); };
  // clips streaming into the robot (listening)
  const clipTex = world.drawnTexture(128, 96, (g, w, h) => drawFrame(g, w, h, { hue: GOLD, seed: 3 }));
  const NCL = 40; const clips = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.42, 0.32), world.flat({ map: clipTex, side: THREE.DoubleSide }), NCL); clips.frustumCulled = false; set.add(clips);
  const clipP = []; { const r = mulberry32(31); for (let i = 0; i < NCL; i++) { const c = COLS[Math.floor(r() * COLS.length)]; clipP.push([c[0], 1 + r() * 7, c[1], r(), r() * 6.28]); } }
  // ---- 10,000 + 40 YEARS signs
  const tenk = sign(5.4, 1.7, (g, w, h) => goldTitle(g, w, h, '10,000', { size: 0.86 }), { px: 230, at: [0, 7.0, 2.0], glowI: 0.8, order: 6 }); set.add(tenk);
  const tenkSub = sign(4.6, 0.9, (g, w, h) => { ribbon(g, w, h); txt(g, 'UNEDITED STORIES', w / 2, h / 2 + 2, fit(g, 'UNEDITED STORIES', h * 0.42, w * 0.82), CREAM); }, { px: 230, at: [0, 5.85, 2.05], order: 6 }); set.add(tenkSub);
  const forty = sign(1.1, 0.36, (g, w, h) => { ribbon(g, w, h); txt(g, '40 YEARS', w / 2, h / 2 + 2, fit(g, '40 YEARS', h * 0.46, w * 0.8), GOLD); }, { px: 300, at: [-0.7, 2.2, 0.25], order: 6 }); set.add(forty);
  // ---- the robot
  const bot = robot(); set.add(bot);
  const beam = lightCone({ at: [0.9, 1.4, 2.8], dir: [-0.35, 1, -0.2], length: 1.5, radius: 1.6, color: TEAL, opacity: 0.12, intensity: 1 }); set.add(beam);
  // ---- magic moment: the real ShifuCut app on a phone the machine lifts out of itself (BRIEF_APP.md)
  const storyPreview = (g, x, y, w, h, tt) => A.creatorPreview(g, x, y, w, h, tt, { hair: '#3a2416', shirt: '#2f8a7a', room: '#f0d2a0' });
  const segA = [[0.85, 0], [0.85, 0], [0.85, 0], [0.85, 2], [0.85, 0], [0.85, 0], [0.85, 0]];
  const segB = [[0.85, 2], [0.85, 0], [0.8, 1], [0.85, 0], [0.8, 1], [0.85, 0], [0.8, 1], [0.85, 0]];
  const ph = A.appPhone({ w: 0.8, at: PHONE, opts: { name: 'Keeper', title: 'Story 10,000', preview: storyPreview, hook: 'THE LINE THAT MATTERS', words: ['the', 'line', 'that', 'matters'], length: 40, rawLength: 1260 }, script: [
    { t: T.listened, screen: 'home', dur: 1.4, opts: { greeting: 'Good night', count: 10000, saved: '0 h 0 m' } },
    { t: 200, screen: 'editor', dur: 3, opts: { segments: segA, cuts: 14 } },
    { t: 300, screen: 'editor', dur: 3, opts: { segments: segB, fillers: ['um', 'pause', 'redo'], cuts: 1260 } },
  ] });
  set.add(ph.group);
  // phone clock: A = the line found + put first (hook flies on "first"), B = ums / pauses / retakes snipped on "cut"
  const pl = (t, pts) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], seg(t, pts[i - 1][0], pts[i][0])); return pts[pts.length - 1][1]; };
  const phoneClock = (t) => (t < 29.45 ? t : t < 32.6 ? 200 + 3 * pl(t, [[29.45, 0], [31.3, 0.6], [32.6, 1]]) : 300 + 3 * pl(t, [[32.6, 0], [T.cut - 0.1, 0.3], [36.4, 0.6], [37.0, 1]]));
  // 3D flourish beside the phone: UM / PAUSE / RETAKE tags pop on their words, snipped away on "cut"
  const tags = [['UM', T.ums, -1, 2.75], ['PAUSE', T.pauses, 1, 2.55], ['RETAKE', T.retakes, -1, 2.35]].map(([s, t0, side, y]) => { const q = pill(0.4, 0.16, s, { bg: '#c0303e', fg: '#ffffff', rim: '#ffd0d0', order: 6 }); q.userData = { t0, side, y }; set.add(q); return q; });
  set.add(fx.burst({ at: [PHONE[0], PHONE[1] - 0.85, PHONE[2] + 0.15], t0: T.cut + 0.02, count: 44, speed: 1.8, gravity: 5, life: 0.7, color: '#ff5470', mote: 0.03, intensity: 0.9, dir: [0, -0.3, 1], cone: 0.9, seed: 51 }));
  set.add(P.confetti({ at: [0, 4.5, 1.5], t0: T.sunrise, count: 120, speed: 4, gravity: 2.5, life: 2.2, colors: [GOLD, '#ffffff', TEAL, ROSE], seed: 9 }));
  set.add(fx.burst({ at: [0.9, 1.0, 3.05], t0: T.shifu, count: 40, speed: 2, gravity: 1, life: 0.8, color: '#bff6ee', mote: 0.03, intensity: 1.5, dir: [0, 0.3, 1], cone: 1.2, seed: 61 }));
  // ---- light
  const amb = world.ambient({ sky: '#ffcf9a', ground: '#4a2a1a', intensity: 0.5 }); set.add(amb);
  const sunG = world.sun({ from: [2, 9, -14], to: [0, 0, 2], color: '#ffb070', intensity: 0.0, area: 12, mapSize: 1024 }); set.add(sunG);
  const motes = fx.dust({ center: [0, 4, -1], size: [12, 7, 10], count: 70, color: '#ffd9a0', mote: 0.035, intensity: 1.1 }); set.add(motes);
  const bgNight = new THREE.Color('#1a0f0a'), bgDawn = new THREE.Color('#5a3420');
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), EU = new THREE.Euler();

  set.onUpdate((t) => {
    const dawn = E.inOutSine(seg(t, 37.0, 38.4));
    dawnMat.opacity = dawn; beams.forEach((q) => { q.visible = dawn > 0.01; q.material.opacity = dawn; });
    set.scene.background.copy(bgNight).lerp(bgDawn, dawn); set.scene.fog.color.copy(bgNight).lerp(bgDawn, dawn * 0.8);
    amb.intensity = (0.5 + 0.12 * dawn) * Math.PI; sunG.userData.light.intensity = 0.3 * dawn * Math.PI;
    // shelf reels: dim while the library is silent, alive at sunrise
    const life = t < 12 ? 0.6 : lerp(0.55, 1.02, dawn);
    shelfReels.material[1].color.setScalar(life);
    deskReels.forEach((m, i) => { m.rotation.y = t < 16.4 ? t * (i ? -2.2 : 2.2) : t * 0.3; });
    // door + robot
    const dOpen = E.outCubic(seg(t, 25.0, 25.6)); doorPanel.rotation.y = -dOpen * 1.6; doorLight.material.opacity = dOpen * (1 - seg(t, 27.2, 28.0)); doorFloor.visible = dOpen > 0.01 && t < 28; doorFloor.material.opacity = dOpen;
    const [rx, rz, yaw, bnc] = robotPose(t);
    bot.visible = t > 25.3;
    const hop = t > T.sunrise && t < 39.5 ? Math.abs(Math.sin((t - T.sunrise) * 5)) * 0.18 * Math.exp(-(t - T.sunrise) * 0.6) : 0;
    const [sx, sy] = P.squash(t, T.in, -0.25, 3.5);
    bot.position.set(rx, bnc + hop, rz); bot.rotation.y = yaw; bot.userData.core.scale.set(sx, sy, sx);
    bot.userData.core.rotation.z = t > 27.6 && t < 29.5 ? Math.sin(t * 3) * 0.06 : 0;
    let fk = 'eyes';
    if (t > 27.6 && t < 29.45) fk = 'listen';
    if ((t > T.sunrise && t < 40.3) || (t > T.first + 0.4 && t < 32.6)) fk = 'happy';
    if (t > T.blinked && t < T.blinked + 0.1) fk = 'blink';
    if (t > T.shifu - 0.02) fk = 'name';
    showFace(bot, fk);
    const nm = bot.userData.screens.name; const np = pop(t, T.shifu - 0.02, 0.3, 2); nm.scale.set(1, Math.max(0.05, np), 1);
    bot.userData.tipHalo.scale.setScalar(t > 27.6 && t < 29.5 ? 0.32 + Math.sin(t * 8) * 0.04 : 0.26);
    beam.object.visible = false;   // no glow behind the app phone (BRIEF_APP rule 2)
    // piles + falling reels
    COLS.forEach(([x, z], ci) => {
      const n = t > 16.4 && t < 37.05 ? fillAt(t, ci) : 0;
      for (let k = 0; k < PER; k++) {
        const i = ci * PER + k, [jx, jz, ry, rz2] = pileJ[i];
        if (k < n) { V.set(x + jx, RH * (k + 0.5), z + jz); EU.set(rz2, ry, rz2 * 0.5); Q.setFromEuler(EU); S.setScalar(1); } else { V.set(0, -5, 0); S.setScalar(0.0001); }
        pile.setMatrixAt(i, M.compose(V, Q, S));
      }
    });
    pile.instanceMatrix.needsUpdate = true;
    falling.visible = t > 16.5 && t < 24.6;
    if (falling.visible) {
      fallP.forEach(([ci, o, sp, ph], i) => {
        const [x, z] = COLS[ci]; const top = fillAt(t, ci) * RH; const cyc = ((t - 16.5) * sp + o) % 1; const y = lerp(H - 0.3, top, cyc * cyc);
        V.set(x, y, z); EU.set(t * 3 + ph, ph, t * 2); Q.setFromEuler(EU); S.setScalar(cyc > 0.97 ? 0.0001 : 1); falling.setMatrixAt(i, M.compose(V, Q, S));
      });
      falling.instanceMatrix.needsUpdate = true;
    }
    clips.visible = t > 27.6 && t < 29.6;
    if (clips.visible) {
      const tipW = [ROBOT.stop[0], 1.45, ROBOT.stop[2]];
      clipP.forEach(([x, y, z, o, ph], i) => {
        const u = ((t - 27.6) * 1.1 + o) % 1; const e = E.inCubic(u);
        V.set(lerp(x, tipW[0], e), lerp(y, tipW[1], e) + Math.sin(u * Math.PI) * 1.2, lerp(z, tipW[2], e)); EU.set(0, Math.sin(ph) * 0.4, Math.sin(t * 2 + ph) * 0.4); Q.setFromEuler(EU); S.setScalar(Math.max(0.0001, 1 - e * 0.9));
        clips.setMatrixAt(i, M.compose(V, Q, S));
      });
      clips.instanceMatrix.needsUpdate = true;
    }
    // signs
    setS(forty, t > 12.8 && t < 16.4 ? pop(t, T.forty, 0.3) : 0); forty.position.y = 2.2 + bob(t, 0.02, 0.6);
    setS(tenk, t > 20.2 && t < 22.85 ? pop(t, T.ten, 0.34) : 0);
    setS(tenkSub, t > 20.2 && t < 22.85 ? pop(t, T.unedited - 0.05, 0.3) : 0);
    // app phone: rises out of the machine on "listened", hangs face-on for the magic moment, sinks back at sunrise
    const pv = t > T.listened - 0.05 && t < 37.0; ph.group.visible = pv;
    if (pv) {
      ph.tick(phoneClock(t));
      const rise = E.outBack(seg(t, T.listened, T.listened + 0.5), 1.3), sink = E.inCubic(seg(t, 36.7, 37.0));
      ph.group.position.set(PHONE[0], lerp(1.0, PHONE[1], rise) - sink * 1.2 + bob(t, 0.012, 0.5), PHONE[2]);
      ph.group.rotation.set(0, t < 29.4 ? -0.25 : 0, bob(t, 0.01, 0.4));
      setS(ph.group, Math.max(0.001, lerp(0.25, 1, rise) * (1 - sink)));
    }
    tags.forEach((q, i) => {
      const { t0, side, y } = q.userData; const a = t - T.cut - i * 0.05;
      const v = t > t0 - 0.05 && t < T.cut + 0.6 ? pop(t, t0 - 0.04, 0.3) * clamp01(1 - Math.max(0, a) * 1.8) : 0;
      setS(q, v); q.position.set(PHONE[0] + side * 0.52 + (a > 0 ? side * a * 0.6 : 0), y - (a > 0 ? 3.5 * a * a : 0), PHONE[2] + 0.15); q.rotation.z = a > 0 ? a * 4 * side : bob(t, 0.05, 0.9, i);
    });
  });
  return set;
}

// ---------------------------------------------------------------- SET: the dark vault (cliffhanger + end card)
function vault() {
  const set = new Set3D({
    background: '#05060f', fog: { color: '#080a1a', density: 0.07 },
    grade: { vignette: 0.45, vignetteColor: '#000000', saturation: 1.05, contrast: 1.06 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#e8e6ff',
  });
  const fl = world.quad({ size: [8, 40], at: [0, 0, -10], rot: [-Math.PI / 2, 0, 0], material: toon('#1a1a2a', { map: world.plankTexture({ base: '#2a2030', planks: 5, repeat: [2, 10] }) }) }); fl.receiveShadow = true; set.add(fl);
  const spots = [];
  for (const s of [-1, 1]) {
    set.add(world.box({ size: [0.9, 7, 30], at: [s * 2.4, 3.5, -10], color: '#141224', shadow: false }));
    for (let k = 0; k < 6; k++) { const y = 0.4 + k * 1.1; set.add(world.box({ size: [1.0, 0.07, 30], at: [s * 2.0, y, -10], color: '#221a2a', shadow: false })); for (let z = -24; z < 4; z += 0.5) spots.push([s * 1.92, y + 0.37, z]); }
  }
  const sr = reels(spots.length, { glowing: true }); set.add(sr); sr.material[1].color.setScalar(0.22);
  { const M = new THREE.Matrix4(), Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI / 2)), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1); spots.forEach(([x, y, z], i) => sr.setMatrixAt(i, M.compose(V.set(x, y, z), Q, S))); }
  // the second machine (taller, angular, violet)
  const m2 = new THREE.Group(); m2.position.set(0, 0, -9); set.add(m2);
  const dark = '#24203a';
  m2.add(world.box({ size: [1.0, 1.3, 0.7], at: [0, 0.95, 0], color: dark }));
  m2.add(world.box({ size: [1.3, 0.85, 0.7], at: [0, 2.0, 0], color: dark }));
  m2.add(world.box({ size: [1.14, 0.7, 0.02], at: [0, 2.0, 0.36], color: '#0a0a14' }));
  for (const s of [-1, 1]) { m2.add(world.box({ size: [0.16, 0.9, 0.16], at: [s * 0.62, 1.0, 0.05], color: dark })); m2.add(world.box({ size: [0.36, 0.5, 0.6], at: [s * 0.32, 0.25, 0], color: '#18162a' })); m2.add(world.box({ size: [0.05, 0.5, 0.05], at: [s * 0.45, 2.65, 0], color: dark })); }
  ink(m2, 0.02);
  const eyes = sign(1.08, 0.64, face('evil'), { px: 300, at: [0, 2.0, 0.38], glowI: 0.9, order: 3 }); m2.add(eyes);
  const rim = glowQuad(3.2, 4.2, VIO, 0.35, { at: [0, 2.0, -9.6] }); set.add(rim);
  const eyeHalo = halo('#ff3d6e', 1.0, 0.45, [0, 2.0, -8.5]); set.add(eyeHalo);
  // end cards
  const ep2 = sign(4.2, 1.2, (g, w, h) => { ribbon(g, w, h, 'rgba(20,10,30,0.88)'); goldTitle(g, w, h, 'EPISODE 2', { size: 0.52, font: P.FONT }); }, { px: 240, at: [0, 4.45, -4], glowI: 0.75, order: 6 }); set.add(ep2);
  const soon = pill(2.2, 0.42, 'COMING SOON', { at: [0, 3.65, -3.98], bg: '#3a2060', fg: '#ffe6a8', rim: GOLD }); set.add(soon);
  const cmt = sign(3.9, 1.05, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, h * 0.3); g.fillStyle = GOLD; g.fill(); rr(g, 18, 18, w - 36, h - 36, h * 0.24); g.fillStyle = '#2a1238'; g.fill(); txt(g, 'COMMENT', w * 0.5, h * 0.32, h * 0.2, '#ffe6a8'); txt(g, 'LIBRARY', w * 0.5, h * 0.64, fit(g, 'LIBRARY', h * 0.38, w * 0.8), '#ffffff'); }, { px: 240, at: [0, 2.45, -3.0], order: 7 }); set.add(cmt);
  set.add(fx.burst({ at: [0, 4.4, -3.8], t0: T.episode2, count: 50, speed: 3, gravity: 3, life: 1.0, color: '#ffe2a0', mote: 0.05, intensity: 1.6, dir: [0, 0.2, 1], cone: 1.1, seed: 71 }));
  set.add(P.confetti({ at: [0, 4.2, -2.6], t0: T.key + 0.05, count: 140, speed: 4, gravity: 3, life: 1.8, colors: [GOLD, '#ffffff', VIO, TEAL], seed: 77 }));
  set.add(fx.dust({ center: [0, 2.5, -5], size: [3.5, 4, 12], count: 50, color: '#b8b0ff', mote: 0.03, intensity: 0.9 }));
  set.add(world.ambient({ sky: '#4a4a8a', ground: '#14102a', intensity: 0.45 }));
  set.add(world.spot({ from: [0, 7, 2], to: [0, 0, -6], color: '#8a9aff', intensity: 0.3, angle: 30, penumbra: 0.8, mapSize: 1024 }));
  set.add(world.sun({ from: [3, 10, 6], to: [0, 0, -8], color: '#6a6aaa', intensity: 0.1, area: 12, mapSize: 1024 }));
  set.onUpdate((t) => {
    const on = P.fadeUp(t, T.alone - 0.04, 0.35);
    eyes.visible = on > 0.01; eyes.material.color.setScalar(0.9 * on); eyeHalo.visible = on > 0.01; eyeHalo.material.opacity = on;
    rim.material.opacity = 0.4 + 0.6 * on;
    m2.position.z = -9 + E.outCubic(seg(t, T.follow, T.follow + 1.6)) * 0.6;
    setS(ep2, pop(t, T.episode2 - 0.04, 0.34)); ep2.position.y = 4.45 + bob(t, 0.03, 0.5);
    setS(soon, pop(t, T.two + 0.1, 0.3));
    setS(cmt, pop(t, T.key - 0.03, 0.36)); cmt.rotation.z = bob(t, 0.025, 0.7);
  });
  return set;
}

// ---------------------------------------------------------------- shots
const GEAR = {};
const specs = (ctx) => { if (ctx.cast.keeper) P.wear(ctx.cast.keeper, 'head', GEAR.g ??= glasses()); };
const withScissors = (ctx) => { specs(ctx); const s = GEAR.s ??= scissors(); P.wear(ctx.cast.keeper, 'R', s); const o = 0.35 * Math.abs(Math.sin(ctx.t * 7)); s.userData.a.rotation.z = o; s.userData.b.rotation.z = -o; };
const shot = (o) => ({ transition: { type: 'dissolve', frames: 5 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const K0 = [0, 0, 0.1];   // keeper behind the desk
const work = (t0, t1) => P.loop({ t0, t1, poses: [['holdLow', { headNod: 12 }], ['holdOut', { headNod: 10 }]], every: 6 });

// Software-GL warm-up renders one frame per shot (about 1 s each here), so the 25 planned shots are merged
// into one engine shot per scene: in-scene cuts become 1-frame 'step' camera keys, the camera language
// (camFx) and the keeper's track are switched by time.
const FR1 = 1 / 30;
function merge(parts, groupStarts) {
  const out = [];
  groupStarts.forEach((g0, gi) => {
    const g1 = groupStarts[gi + 1] ?? 1e9;
    const ps = parts.filter((x) => x.start >= g0 - 1e-6 && x.start < g1 - 1e-6);
    const camera = [], ups = [], track = [], talk = [];
    ps.forEach((x, i) => {
      const next = ps[i + 1]?.start ?? g1;
      x.camera.forEach((k, j) => camera.push(i > 0 && j === 0 ? { ...k, t: x.start - FR1, frames: 1, ease: 'step' } : k));
      ups.push([x.start, x.update]);
      const a = x.actors?.keeper;
      if (a) {
        track.push({ t: i === 0 ? x.start - 0.2 : x.start, at: a.at, face: a.face });
        a.track.forEach((k) => { const t = i === 0 ? k.t : Math.max(k.t, x.start); if (t < next) track.push({ ...k, t }); });
        (a.talk ?? []).forEach((w) => talk.push(w));
      }
    });
    const first = ps[0];
    out.push({
      id: first.id, set: first.set, start: first.start, transition: first.transition, camera,
      update: (ctx) => { let f = null; for (const [t0, fn] of ups) if (ctx.t >= t0 - FR1 * 0.5) f = fn; if (f) f(ctx); },
      ...(track.length ? { actors: { keeper: { at: track[0].at, face: track[0].face, track: track.map(({ at, face, ...k }) => ({ ...k, ...(at ? { at } : {}), ...(face != null ? { face } : {}) })), talk } } } : {}),
    });
  });
  return out;
}

export default defineVideo({
  cast: {
    keeper: { size: 0.5, body: { color: '#7a4a2a', pattern: 'buttons', accent: '#e0b070', width: 0.72 }, hair: { style: 'bowl', color: '#e8e4dc' }, skin: '#fbf3e8', expr: 'neutral' },
  },
  sets: { city, hall, vault },

  shots: merge([
    // ---- A. CITY: title, the story city, the library goes silent
    cut({ id: 'hook', set: 'city', start: 0,
      camera: [{ t: 0, pos: [1.2, 2.4, 8.0], look: [0, 10.6, -11], fov: 60, push: 0.04, arc: 2 },
        { t: 0, frames: 48, pos: [0.3, 4.6, 2.6], look: [0, 12.0, -11], fov: 58, push: 0.06, arc: 2, ease: 'outCubic' }],
      update: P.camFx({ punch: [[0.03, 0.06, 0.2], [T.one, 0.06, 0.18]], shake: 0.006 }),
    }),
    cut({ id: 'title', set: 'city', start: 1.62,
      camera: [{ t: 1.5, pos: [-2.6, 4.6, 7.5], look: [0, 9.8, -11], fov: 58, push: 0.07, arc: 2.5 }],
      update: P.camFx({ punch: [[T.library0, 0.07, 0.2]], hits: [T.library0], hitAmp: 0.03 }),
    }),
    cut({ id: 'aerial', set: 'city', start: 3.7,
      camera: [{ t: 3.6, pos: [9, 11, 9], look: [0, 6, -14], fov: 58, push: 0.05, arc: 5 }],
      update: P.camFx({ dutch: 5 }),
    }),
    shot({ id: 'street', set: 'city', start: 5.6,
      camera: [{ t: 5.4, pos: [-2.5, 1.4, 6], look: [-12, 9, -10], fov: 58, push: 0.02, arc: -1 },
        { t: 5.6, frames: 70, pos: [1.5, 3.2, 1], look: [-6, 12, -18], fov: 58, push: 0.03, arc: -2, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.video, 0.06, 0.2]] }),
    }),
    cut({ id: 'silent', set: 'city', start: 8.0,
      camera: [{ t: 7.9, pos: [0, 2.6, 9], look: [0, 4.6, -14], fov: 58, push: 0.07, arc: 1 }],
      update: P.camFx({ punch: [[T.silent, 0.1, 0.35]] }),
    }),
    // ---- B. THE HALL: the keeper, the overflow
    shot({ id: 'keeper', set: 'hall', start: 10.6,
      camera: [{ t: 10.4, pos: [2.0, 1.9, 4.8], look: [0, 1.45, 0.3], fov: 54, push: 0.06, arc: -3 }],
      update: P.chain(specs, P.camFx({ punch: [[T.editor, 0.08, 0.25]] })),
      actors: { keeper: { at: K0, face: 0, track: [...work(10.4, 11.8), { t: T.old, pose: ['holdLow', { headTurn: 14, headNod: -2 }], expr: 'bored' }, ...work(12.4, 13.0)] } },
    }),
    cut({ id: 'hands', set: 'hall', start: 12.9,
      camera: [{ t: 12.8, pos: [1.1, 1.75, 3.1], look: [-0.1, 1.25, 0.8], fov: 50, push: 0.05, arc: 2 },
        { t: 14.4, frames: 26, pos: [-0.8, 1.55, 2.7], look: [0.15, 1.15, 0.9], fov: 48, push: 0.05, arc: -2, ease: 'inOutCubic' }],
      update: P.chain(withScissors, P.camFx({ punch: [[T.forty, 0.06, 0.2], [T.hand, 0.06, 0.15]] })),
      actors: { keeper: { at: K0, face: 0, track: [{ t: 12.8, pose: ['holdOut', { headNod: 12 }], expr: 'bored' }, { t: T.hand, pose: ['holdUp', { headNod: 4 }], expr: 'neutral' }] } },
    }),
    cut({ id: 'shelves', set: 'hall', start: 16.4,
      camera: [{ t: 16.3, pos: [-2.4, 1.6, 4.6], look: [-7.0, 4.6, -3], fov: 60, push: 0.03, arc: -3, rise: 0.4 }],
      update: P.chain(specs, P.camFx({ punch: [[T.filled, 0.06, 0.2]], dutch: -5 })),
      actors: { keeper: { at: K0, face: 0, track: [...work(16.3, 18.5)] } },
    }),
    cut({ id: 'overwhelm', set: 'hall', start: 18.45,
      camera: [{ t: 18.3, pos: [-1.5, 1.35, 3.7], look: [0, 1.2, 0], fov: 56, push: 0.05, arc: 3 }],
      update: P.chain(specs, P.camFx({ shake: 0.01, hits: [T.cut0], hitAmp: 0.04 })),
      actors: { keeper: { at: K0, face: 0, track: [{ t: 18.3, pose: ['holdLow', { headNod: 10 }], expr: 'bored' }, ...P.react('shock', T.faster), { t: T.cut0, pose: ['cower', { headNod: -10 }], expr: 'worried' }] } },
    }),
    cut({ id: 'tenk', set: 'hall', start: 20.3,
      camera: [{ t: 20.2, pos: [0, 4.2, 13], look: [0, 5.2, -3], fov: 58, push: 0.06, arc: 2 }],
      update: P.chain(specs, P.camFx({ hits: [T.ten], hitAmp: 0.06, punch: [[T.unedited, 0.06, 0.2]] })),
      actors: { keeper: { at: K0, face: 0, track: [{ t: 20.2, pose: 'facepalm', expr: 'worried' }] } },
    }),
    shot({ id: 'ceiling', set: 'hall', start: 22.85,
      camera: [{ t: 22.7, pos: [2.6, 1.2, 5.0], look: [-1.2, 2.5, -2], fov: 58, push: 0.02, arc: 1 },
        { t: 22.95, frames: 40, pos: [2.4, 1.8, 4.6], look: [-1.6, 9.0, -3.5], fov: 60, push: 0.02, arc: 1, ease: 'inOutCubic' }],
      update: P.chain(specs, P.camFx({ hits: [T.ceiling + 0.1], hitAmp: 0.03 })),
      actors: { keeper: { at: K0, face: -20, track: [{ t: 22.7, pose: ['shrug', { headNod: -12 }], expr: 'sad' }] } },
    }),
    // ---- C. THE MACHINE
    cut({ id: 'door', set: 'hall', start: 24.8,
      camera: [{ t: 24.7, pos: [-2.2, 1.0, 4.6], look: [-8, 1.2, 6.9], fov: 56, push: 0.06, arc: 1.5 }],
      update: P.camFx({ punch: [[T.small, 0.08, 0.25]] }),
    }),
    cut({ id: 'rollin', set: 'hall', start: 26.3,
      camera: [{ t: 26.2, pos: [3.4, 0.85, 6.0], look: [0.5, 0.85, 2.7], fov: 52, push: 0.05, arc: 1 }],
      update: P.chain(specs, P.camFx({ hits: [T.in], hitAmp: 0.03 })),
      actors: { keeper: { at: K0, face: -10, track: [{ t: 26.2, pose: 'holdLow', expr: 'surprised' }, { t: T.in + 0.1, pose: ['shock', { headNod: -6 }] }] } },
    }),
    cut({ id: 'listen', set: 'hall', start: 27.6,
      camera: [{ t: 27.5, pos: [-1.5, 1.5, 6.6], look: [0.5, 1.35, 2.3], fov: 54, push: 0.05, arc: 3 }],
      update: P.chain(specs, P.camFx({ punch: [[T.clip, 0.06, 0.2]] })),
      actors: { keeper: { at: K0, face: 10, track: [{ t: 27.5, pose: ['think', { headTilt: 10 }], expr: 'suspicious' }] } },
    }),
    // magic moment: the ShifuCut editor, phone face-on in the upper 2/3 of the frame
    cut({ id: 'line', set: 'hall', start: 29.4,
      camera: [{ t: 29.3, pos: [1.20, 1.90, 6.40], look: [0.9, 1.90, 3.0], fov: 48, push: 0.02, arc: -0.8 }],
      update: P.chain(specs, P.camFx({ punch: [[T.line, 0.05, 0.25]] })),
      actors: { keeper: { at: K0, face: 0, track: [{ t: 29.3, pose: ['holdLow', { headNod: -10 }], expr: 'surprised' }] } },
    }),
    cut({ id: 'first', set: 'hall', start: 31.1,
      camera: [{ t: 31.0, pos: [0.45, 1.90, 6.30], look: [0.9, 1.90, 3.0], fov: 48, push: 0.02, arc: 0.8 }],
      update: P.chain(specs, P.camFx({ hits: [T.first], hitAmp: 0.03 })),
      actors: { keeper: { at: K0, face: 0, track: [{ t: 31.0, pose: ['point', { headNod: -10 }], expr: 'excited' }] } },
    }),
    cut({ id: 'fillers', set: 'hall', start: 32.6,
      camera: [{ t: 32.5, pos: [1.35, 1.90, 6.45], look: [0.9, 1.90, 3.0], fov: 48, push: 0.015, arc: -0.5 },
        { t: 34.2, frames: 14, pos: [0.55, 1.90, 6.40], look: [0.9, 1.90, 3.0], fov: 48, push: 0.015, arc: 0.5, ease: 'inOutCubic' }],
      update: P.chain(specs, P.camFx({ hits: [T.ums, T.pauses, T.retakes], hitAmp: 0.02 })),
      actors: { keeper: { at: K0, face: 0, track: [{ t: 32.5, pose: ['holdLow', { headNod: -10 }], expr: 'skeptical' }] } },
    }),
    cut({ id: 'snip', set: 'hall', start: 35.5,
      camera: [{ t: 35.4, pos: [1.00, 1.90, 6.40], look: [0.9, 1.90, 3.0], fov: 48, push: 0.03, arc: -0.8 }],
      update: P.chain(specs, P.camFx({ hits: [T.cut], hitAmp: 0.05, punch: [[T.cut, 0.05, 0.15]] })),
      actors: { keeper: { at: K0, face: 0, track: [{ t: 35.4, pose: ['holdLow', { headNod: -10 }], expr: 'surprised' }, { t: T.away, pose: ['cheer', { headNod: -6 }], expr: 'excited' }] } },
    }),
    // ---- D. SUNRISE
    cut({ id: 'sunrise', set: 'hall', start: 37.0,
      camera: [{ t: 36.9, pos: [0, 1.4, 10.5], look: [0, 2.6, -6], fov: 58, push: 0.02, arc: 0 },
        { t: 37.0, frames: 50, pos: [0, 4.6, 9.5], look: [0, 5.2, -10], fov: 60, push: 0.03, arc: 1.5, ease: 'inOutCubic' }],
      update: P.chain(specs, P.camFx({ punch: [[T.sunrise, 0.05, 0.3]] })),
      actors: { keeper: { at: K0, face: 0, track: P.react('cheer', 37.1, { dur: 1.5 }) } },
    }),
    shot({ id: 'alive', set: 'hall', start: 38.55,
      camera: [{ t: 38.4, pos: [2.2, 1.6, 4.4], look: [-0.5, 1.25, -1.5], fov: 56, push: 0.05, arc: 4 }],
      update: P.chain(specs, P.camFx({ punch: [[T.alive, 0.06, 0.25]] })),
      actors: { keeper: { at: K0, face: 25, track: P.react('laugh', 38.4, { dur: 2.0 }) } },
    }),
    cut({ id: 'ask', set: 'hall', start: 40.4,
      camera: [{ t: 40.3, pos: [0.25, 1.25, 6.8], look: [0.3, 0.9, 2.7], fov: 50, push: 0.05, arc: 2 }],
      update: P.chain(specs, P.camFx({ punch: [[T.name, 0.06, 0.2]] })),
      actors: { keeper: { at: [-0.4, 0, 2.5], face: 30, track: [{ t: 40.3, pose: ['crouch', { headTilt: 8 }], expr: 'happy' }, { t: T.asked, pose: ['crouch', { headTilt: -8 }], expr: 'suspicious' }], talk: [[40.84, 42.2]] } },
    }),
    cut({ id: 'screen', set: 'hall', start: 42.45,
      camera: [{ t: 42.35, pos: [1.25, 1.02, 4.5], look: [0.92, 0.98, 2.9], fov: 46, push: 0.05, arc: 1.5 }],
      update: P.chain(specs, P.camFx({ punch: [[T.shifu, 0.12, 0.25]] })),
      actors: { keeper: { at: [-0.4, 0, 2.5], face: 30, track: [{ t: 42.35, pose: 'crouch', expr: 'surprised' }] } },
    }),
    // ---- E. NOT ALONE + end card
    cut({ id: 'alone', set: 'vault', start: 45.6,
      camera: [{ t: 45.5, pos: [0.3, 1.7, 4], look: [0, 2.0, -9], fov: 52, push: 0.06, arc: -0.5 }],
      update: P.camFx({ punch: [[T.alone, 0.14, 0.5]], shake: 0.004 }),
    }),
    shot({ id: 'end', set: 'vault', start: 47.5,
      camera: [{ t: 47.3, pos: [0, 2.6, 5.2], look: [0, 3.0, -6], fov: 56, push: 0.03, arc: 0.6 }],
      update: P.camFx({ hits: [T.key + 0.1], hitAmp: 0.03 }),
    }),
  ], [0, 10.6, 24.8, 37.0, 45.6]),

  fx: [
    fx.flash({ t: 0.03, frames: 3, strength: 0.25, bloom: 0.3, color: '#ffe8c0' }),
    fx.flash({ t: T.cut, frames: 3, strength: 0.22, bloom: 0.3, color: '#ffd0d0' }),
    fx.flash({ t: T.sunrise, frames: 4, strength: 0.25, bloom: 0.3, color: '#ffd8a0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.28, bloom: 0.35, color: '#ffe6b0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.3,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 45.6, gainDb: -6 }, { t: T.episode2, gainDb: 0 }] },
    sfx: [
      { t: 0.03, file: 'audio/boom.wav', peakDb: -13 },
      { t: 0.1, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.silent0, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.library0, file: 'audio/hit.wav', peakDb: -14 },
      { t: 3.7, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: 5.6, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.silent, file: 'audio/thud.wav', peakDb: -12 },
      { t: 10.6, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.forty, file: 'audio/pop.wav', peakDb: -20 },
      { t: 14.5, file: 'audio/snip.wav', peakDb: -22 },
      { t: T.hand, file: 'audio/snip.wav', peakDb: -18 },
      { t: 16.9, file: 'audio/thud.wav', peakDb: -24 },
      { t: 17.7, file: 'audio/thud.wav', peakDb: -22 },
      { t: 18.5, file: 'audio/thud.wav', peakDb: -22 },
      { t: T.faster, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.cut0, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.ten, file: 'audio/boom.wav', peakDb: -14 },
      { t: T.unedited, file: 'audio/pop.wav', peakDb: -22 },
      { t: 23.0, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: 25.0, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.machine, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: T.in, file: 'audio/pop.wav', peakDb: -16 },
      { t: T.listened, file: 'audio/bubble.wav', peakDb: -22 },
      { t: 29.45, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.line, file: 'audio/ding.wav', peakDb: -17 },
      { t: T.first - 0.15, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.first + 0.45, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.ums, file: 'audio/click.wav', peakDb: -20 },
      { t: T.pauses, file: 'audio/click.wav', peakDb: -20 },
      { t: T.retakes, file: 'audio/click.wav', peakDb: -20 },
      { t: T.cut, file: 'audio/snip.wav', peakDb: -13 },
      { t: T.cut + 0.1, file: 'audio/poof.wav', peakDb: -19 },
      { t: T.away + 0.15, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.sunrise, file: 'audio/bell.wav', peakDb: -14 },
      { t: T.sunrise + 0.1, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.name, file: 'audio/bubble.wav', peakDb: -24 },
      { t: T.blinked, file: 'audio/click.wav', peakDb: -22 },
      { t: T.shifu, file: 'audio/ding.wav', peakDb: -15 },
      { t: T.shifu + 0.05, file: 'audio/sparkle.wav', peakDb: -19 },
      { t: 45.6, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.alone, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.episode2, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -12 },
      { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
