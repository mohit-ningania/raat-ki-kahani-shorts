// "Trip pe roz camera pe bola tha?" (keyword TRIP). Voiceover: ElevenLabs Rudra, 50.2 s.
// New pro style: shared helpers in ../_pro/pro.js (see ../_pro/README.md). Reference: ../gta6/video.js.
//   node engine/render.mjs videos/trip-vlog
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, win, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, ink, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json, ElevenLabs)
const T = {
  trip: 0.0, camera: 0.96, tha: 1.52, toh: 2.24, vlog: 2.6, post: 3.4, nahi: 3.76, hua: 3.92,
  har: 4.88, subah: 5.12, pahaad: 5.92, saamne: 6.48, tum: 7.24, bole: 7.44,
  aaj: 8.56, plan: 9.16, kal: 9.68, kahani: 10.0, dost: 10.88, bakwaas: 11.36,
  par: 12.4, clip: 12.88, toh2: 13.76, basically: 14.04, matlab: 15.04, wo: 15.72, na: 16.28,
  aur: 17.04, lambi: 17.44, chuppi: 17.84, jab: 18.8, hawa: 19.04, tez: 19.48, thi: 19.76,
  pachaas: 20.56, clips: 21.2, sab: 21.84, aisi: 22.08,
  edit: 22.96, baitho: 23.6, toh3: 24.2, poora: 24.44, weekend: 24.8, gaya: 25.2,
  shifu: 26.0, saari: 27.12, bolne: 27.44, clips2: 27.92, daalo: 28.2,
  fillers: 28.96, kate: 29.4, hawa2: 30.16, lambe: 30.8, pause: 31.28, gayab: 31.68,
  tumhari: 32.48, sabse: 33.04, mazedaar: 33.52, line: 34.08, hook: 34.4, hai: 35.2,
  captions: 35.76, khud: 36.4,
  aur2: 37.2, trip2: 37.52, yaadon: 38.56, thi2: 39.04, ab: 39.84, vlog2: 40.16, sab2: 41.36, dekh: 41.6, hain: 42.08,
  agli: 42.8, wait: 43.52, mat: 43.8, karo: 44.0, pichhli: 44.64, baatein: 45.44, post2: 45.92, karo2: 46.16,
  yeh: 46.88, save: 47.44, comment: 48.64, key: 49.4, end: 50.24,
};

const ORANGE = '#ff7a3d', TEAL = '#21d4c4', GOLD = '#ffc93c', RED = '#ff3b4a', SKY = '#4a5aa8', INKC = '#1b1b2e', SNOW = '#f4f6ff';

// ---------------------------------------------------------------- 2D drawings
function drawMountThumb(g, w, h, { grey = false, seed = 1, night = false } = {}) {
  const r = mulberry32(seed);
  const c = (a, b) => (grey ? b : a);
  const gr = g.createLinearGradient(0, 0, 0, h);
  if (night) { gr.addColorStop(0, c('#0c1238', '#2a2a30')); gr.addColorStop(1, c('#3a3a8a', '#55555c')); }
  else { gr.addColorStop(0, c(['#5a74d8', '#ff9a6a', '#7fc8ff'][seed % 3], '#77777e')); gr.addColorStop(1, c('#ffd6a8', '#b0b0b4')); }
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (!night) { g.fillStyle = c('#fff3c0', '#e0e0e0'); g.beginPath(); g.arc(w * (0.2 + r() * 0.6), h * 0.35, h * 0.09, 0, 7); g.fill(); }
  for (let k = 0; k < 3; k++) {
    g.fillStyle = c(['#8f9bd0', '#5c6fa0', '#34506a'][k], ['#9a9aa0', '#808086', '#68686e'][k]);
    g.beginPath(); g.moveTo(0, h);
    const n = 3 + Math.floor(r() * 2);
    for (let i = 0; i <= n; i++) { const x = (i / n) * w; g.lineTo(x - w / n / 2, h * (0.45 + k * 0.12 + r() * 0.08)); g.lineTo(x, h * (0.7 + k * 0.08)); }
    g.lineTo(w, h); g.closePath(); g.fill();
  }
  g.fillStyle = c('#2f6a4a', '#5a5a60'); for (let i = 0; i < 6; i++) { const x = r() * w, y = h * (0.82 + r() * 0.1); g.beginPath(); g.moveTo(x, y - h * 0.12); g.lineTo(x - h * 0.04, y); g.lineTo(x + h * 0.04, y); g.fill(); }
}
function drawFace(g, cx, cy, R, { body = ORANGE, mood = 'talk', grey = false } = {}) {
  g.lineWidth = R * 0.09; g.strokeStyle = INKC;
  g.fillStyle = grey ? '#8a8a90' : body; rr(g, cx - R * 1.05, cy + R * 0.8, R * 2.1, R * 1.5, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = grey ? '#d8d8dc' : '#fbfaf5'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = grey ? '#666' : '#c8452a'; g.beginPath(); g.arc(cx, cy - R * 0.25, R * 1.02, Math.PI * 1.02, Math.PI * 1.98); g.fill();
  g.fillStyle = INKC; g.strokeStyle = INKC; g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy + R * 0.02, R * 0.1, 0, 7); g.fill(); }
  if (mood === 'laugh') { g.beginPath(); g.moveTo(cx - R * 0.4, cy + R * 0.3); g.quadraticCurveTo(cx, cy + R * 0.9, cx + R * 0.4, cy + R * 0.3); g.closePath(); g.fill(); }
  else { g.beginPath(); g.ellipse(cx, cy + R * 0.45, R * 0.2, R * 0.22, 0, 0, 7); g.fill(); }
}
function drawWave(g, x0, x1, yc, amp, seed, col, lw = 5) {
  const r = mulberry32(seed); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath();
  for (let x = x0; x < x1; x += lw * 1.8) { const a = amp * (0.25 + r() * 0.75); g.moveTo(x, yc - a); g.lineTo(x, yc + a); }
  g.stroke();
}
function drawBubble(g, x, y, w, h, s, { bg = '#ffffff', fg = INKC, tail = 0.2 } = {}) {
  g.fillStyle = INKC; rr(g, x - 6, y - 6, w + 12, h + 12, h * 0.4); g.fill();
  g.fillStyle = bg; rr(g, x, y, w, h, h * 0.36); g.fill();
  g.beginPath(); g.moveTo(x + w * tail, y + h - 2); g.lineTo(x + w * (tail - 0.08), y + h * 1.45); g.lineTo(x + w * (tail + 0.16), y + h - 2); g.fill();
  txt(g, s, x + w / 2, y + h / 2 + 3, fit(g, s, h * 0.6, w * 0.86), fg);
}
function drawX(g, w, h, col = RED) {
  g.lineCap = 'round'; g.strokeStyle = INKC; g.lineWidth = w * 0.2; g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke();
  g.strokeStyle = col; g.lineWidth = w * 0.13; g.stroke();
}
function drawPhone(g, w, h, inner) {
  g.fillStyle = '#16161f'; rr(g, 0, 0, w, h, w * 0.12); g.fill();
  g.save(); rr(g, w * 0.06, h * 0.04, w * 0.88, h * 0.92, w * 0.08); g.clip(); inner(g, w * 0.06, h * 0.04, w * 0.88, h * 0.92); g.restore();
  g.fillStyle = '#16161f'; rr(g, w * 0.38, h * 0.055, w * 0.24, h * 0.022, 8); g.fill();
}
function drawPolaroid(g, w, h, seed, cap) {
  g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, h); g.lineWidth = 6; g.strokeStyle = INKC; g.strokeRect(3, 3, w - 6, h - 6);
  g.save(); g.translate(w * 0.08, w * 0.08); drawMountThumb(g, w * 0.84, h * 0.66, { seed }); g.restore();
  txt(g, cap, w / 2, h * 0.86, fit(g, cap, h * 0.1, w * 0.8), INKC, { font: 'Comic Sans MS, Arial Black, sans-serif' });
}

// ---------------------------------------------------------------- shared 3D pieces
const flat = (c) => toon(c, { flatShading: true });
function peak(x, z, h, r, color, { base = -8, snow = true, seg6 = 6, seed = 0 } = {}) {
  const g = new THREE.Group(); g.position.set(x, base, z);
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, seg6, 1), flat(color)); m.position.y = h / 2; m.rotation.y = seed; g.add(m);
  if (snow) { const s = new THREE.Mesh(new THREE.ConeGeometry(r * 0.3, h * 0.3, seg6, 1), flat(SNOW)); s.position.y = h * 0.85 + 0.01; s.rotation.y = seed; g.add(s); }
  return g;
}
// one InstancedMesh per pine colour: two stacked cones + trunk
function pines(set, spots, { dark = '#1f5a43', light = '#2f7a52', trunk = '#5a3a24', scale = 1 } = {}) {
  const n = spots.length;
  const lo = new THREE.InstancedMesh(new THREE.ConeGeometry(0.9, 1.8, 6), flat(dark), n);
  const hi = new THREE.InstancedMesh(new THREE.ConeGeometry(0.65, 1.4, 6), flat(light), n);
  const tr = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.16, 0.7, 6), flat(trunk), n);
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
  spots.forEach(([x, y, z, s = 1], i) => {
    const k = s * scale; S.set(k, k, k);
    V.set(x, y + 0.35 * k, z); tr.setMatrixAt(i, M.compose(V, Q, S));
    V.set(x, y + 1.5 * k, z); lo.setMatrixAt(i, M.compose(V, Q, S));
    V.set(x, y + 2.5 * k, z); hi.setMatrixAt(i, M.compose(V, Q, S));
  });
  [lo, hi, tr].forEach((m) => { m.castShadow = true; m.frustumCulled = false; set.add(m); });
}
// string of prayer flags between two points; returns updater(t, wind)
function prayerFlags(set, a, b, n = 14) {
  const cols = ['#2f6fe0', '#f4f4f4', '#e0413a', '#3aa457', '#f2c230'];
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1, 4), toon('#3a2a20'));
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().add(B).multiplyScalar(0.5);
  line.position.copy(mid).add(new THREE.Vector3(0, -0.15, 0)); line.scale.y = A.distanceTo(B); line.lookAt(B); line.rotateX(Math.PI / 2); set.add(line);
  const flags = [];
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n; const p = A.clone().lerp(B, u); p.y -= Math.sin(u * Math.PI) * 0.3 + 0.12;
    const piv = new THREE.Group(); piv.position.copy(p); set.add(piv);
    const q = world.quad({ size: [0.26, 0.3], at: [0, -0.15, 0], material: toon(cols[i % 5], { side: THREE.DoubleSide }) }); piv.add(q);
    flags.push([piv, i]);
  }
  for (const p of [A, B]) set.add(world.box({ size: [0.08, p.y + 0.1, 0.08], at: [p.x, p.y / 2 - 0.05, p.z], color: '#5a3a24' }));
  const ry = Math.atan2(B.x - A.x, B.z - A.z);
  return (t, wind) => flags.forEach(([piv, i]) => { piv.rotation.set(Math.sin(t * (5 + wind * 6) + i * 0.7) * (0.25 + wind * 0.8), ry + Math.PI / 2, Math.sin(t * 3 + i) * 0.15 * (1 + wind * 2)); });
}
function selfieStick() {
  const g = new THREE.Group();
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.62, 6), toon('#20202a')); stick.position.set(0, 0.28, 0.2); stick.rotation.x = 0.75; g.add(stick);
  const ph = new THREE.Group(); ph.position.set(0, 0.52, 0.42); ph.rotation.x = -0.25; g.add(ph);
  ph.add(new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.3, 0.025), toon('#16161f')));
  const lens = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), neon(TEAL, 1.6)); lens.position.set(0, 0.11, -0.016); ph.add(lens);
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), neon('#ff2040', 3)); rec.position.set(0.05, 0.11, -0.016); ph.add(rec);
  return g;
}
function sunHat() {
  const g = new THREE.Group();
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.03, 20), toon('#e8c26a')); brim.position.y = 0.2; g.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.18, 18), toon('#e8c26a')); crown.position.y = 0.3; g.add(crown);
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.262, 0.262, 0.05, 18), toon('#c8452a')); band.position.y = 0.24; g.add(band);
  ink(g, 0.012);
  return g;
}
function backpack() {
  const g = new THREE.Group();
  const b = world.box({ size: [0.42, 0.52, 0.22], at: [0, 0, 0], color: '#2f7a52' }); g.add(b);
  g.add(world.box({ size: [0.36, 0.14, 0.08], at: [0, -0.1, 0.13], color: '#245f40' }));
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.46, 10), toon('#e85d3a')); roll.rotation.z = Math.PI / 2; roll.position.y = 0.32; g.add(roll);
  ink(g, 0.012);
  return g;
}

// ---------------------------------------------------------------- SET: mountains at sunrise (ridge at origin, valley below at y = -8)
const ROAD = (z) => -2 + 5 * Math.sin(z * 0.12);
const RIVER = (z) => 6 + 8 * Math.sin(z * 0.09 + 1);
function peaks() {
  const set = new Set3D({
    background: '#ffc79a', fog: { color: '#f4c6a6', density: 0.011 },
    grade: { vignette: 0.24, vignetteColor: '#3a1a30', saturation: 1.12, contrast: 1.04 },
    bloom: { strength: 0.6, radius: 0.5, threshold: 1.0 }, charTint: '#fff6ec',
  });
  set.add(world.sky({ top: '#4656a8', bottom: '#ffb27a', clouds: 10, radius: 170 }));
  // rising sun disc + halo
  const sun = sign(9, 9, (g, w, h) => { const R = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); R.addColorStop(0, '#fffbe8'); R.addColorStop(0.5, '#ffe7a0'); R.addColorStop(0.75, 'rgba(255,190,110,0.5)'); R.addColorStop(1, 'rgba(255,160,90,0)'); g.fillStyle = R; g.fillRect(0, 0, w, h); }, { px: 30, at: [8, 10, -110], glowI: 0.95 });
  set.add(sun);
  const sunHalo = halo('#ffb070', 30, 0.22, [8, 10, -111]); set.add(sunHalo);
  // valley floor with river + road painted on
  const VAL = 140, VC = [0, -8, -30];
  const tex = world.drawnTexture(1024, 1024, (g, w, h) => {
    g.fillStyle = '#6f9a58'; g.fillRect(0, 0, w, h);
    const r = mulberry32(3); for (let i = 0; i < 400; i++) { g.fillStyle = ['#5f8a4a', '#7aa862', '#8aa85a'][i % 3]; g.beginPath(); g.ellipse(r() * w, r() * h, 6 + r() * 26, 4 + r() * 12, r() * 3, 0, 7); g.fill(); }
    const toPx = (x, z) => [(x - VC[0] + VAL / 2) / VAL * w, (z - VC[2] + VAL / 2) / VAL * h];
    for (const [fn, col, lw] of [[RIVER, '#9fe2ff', 34], [RIVER, '#3fa7e0', 22], [ROAD, '#e8d8b0', 26], [ROAD, '#6a6470', 18]]) {
      g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.beginPath();
      for (let z = 40; z > -100; z -= 1) { const [px, py] = toPx(fn(z), z); z === 40 ? g.moveTo(px, py) : g.lineTo(px, py); }
      g.stroke();
    }
    g.setLineDash([14, 16]); g.strokeStyle = '#fff6d0'; g.lineWidth = 3; g.beginPath();
    for (let z = 40; z > -100; z -= 1) { const [px, py] = toPx(ROAD(z), z); z === 40 ? g.moveTo(px, py) : g.lineTo(px, py); } g.stroke();
  });
  const valley = world.quad({ size: [VAL, VAL], at: VC, rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: tex }) }); valley.receiveShadow = true; set.add(valley);
  // river shimmer
  const shimmer = [];
  for (let i = 0; i < 14; i++) { const z = 8 - i * 5; const q = glowQuad(0.5, 1.6, '#e8fbff', 0.5, { at: [RIVER(z), -7.95, z], rot: [-Math.PI / 2, 0, 0] }); set.add(q); shimmer.push(q); }
  // mountain layers (far = paler via fog)
  const rr2 = mulberry32(21);
  const layers = [[-95, 26, 34, '#9aa2d8'], [-72, 22, 26, '#7d86c0'], [-52, 17, 20, '#5d6f98'], [-34, 12, 14, '#4b6476']];
  layers.forEach(([z, h, r, col], L) => { for (let i = 0; i < 7; i++) { const x = (i - 3) * r * 0.95 + (rr2() - 0.5) * r * 0.5; set.add(peak(x, z + (rr2() - 0.5) * 8, h * (0.75 + rr2() * 0.5), r * 0.62, col, { seed: rr2() * 3, snow: L < 3 })); } });
  // the ridge we stand on (rock plateau) + cliff
  const rockMap = world.rockTexture({ base: '#8a7a6a', cracks: 8 });
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 7.5, 8, 9), toon('#ffffff', { map: rockMap, flatShading: true })); ridge.position.set(0, -4.02, -1.2); ridge.receiveShadow = true; set.add(ridge);
  const grassTop = new THREE.Mesh(new THREE.CircleGeometry(5.2, 9), toon('#8cb86a')); grassTop.rotation.x = -Math.PI / 2; grassTop.position.set(0, 0.0, -1.2); grassTop.receiveShadow = true; set.add(grassTop);
  // pines on valley + ridge rim
  const ps = []; const pr = mulberry32(8);
  for (let i = 0; i < 70; i++) { const z = 10 - pr() * 70, x = (pr() - 0.5) * 70; if (Math.abs(x - ROAD(z)) < 2.5 || Math.abs(x - RIVER(z)) < 3 || (Math.abs(x) < 7.5 && z > -9)) continue; ps.push([x, -8, z, 1.4 + pr() * 1.3]); }
  [[-4.3, 0, -3.2, 0.8], [-3.6, 0, -4.4, 1.0], [4.4, 0, -3.6, 0.9], [3.2, 0, -5.0, 1.1], [-4.6, 0, 1.0, 0.7]].forEach((s) => ps.push(s));
  pines(set, ps);
  // chai stall on the ridge (right)
  const chai = new THREE.Group(); chai.position.set(2.9, 0, -2.2); chai.rotation.y = -0.5; set.add(chai);
  chai.add(world.box({ size: [1.4, 0.8, 0.6], at: [0, 0.4, 0], color: '#a8643a' }));
  chai.add(world.box({ size: [1.5, 0.06, 0.7], at: [0, 0.82, 0], color: '#7a4424' }));
  for (const x of [-0.68, 0.68]) chai.add(world.box({ size: [0.06, 1.6, 0.06], at: [x, 1.2, 0.3], color: '#5a3a24' }));
  chai.add(sign(1.6, 0.5, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff3e0' : '#e0413a'; g.fillRect(i * w / 8, 0, w / 8, h * 0.7); g.beginPath(); g.arc(i * w / 8 + w / 16, h * 0.7, w / 16, 0, Math.PI); g.fill(); } }, { px: 160, at: [0, 2.0, 0.34], rot: [-0.35, 0, 0] }));
  chai.add(pill(0.8, 0.28, 'CHAI ₹10', { at: [0, 1.15, 0.33], bg: '#7a4424', fg: '#ffe9c0', rim: '#ffe9c0', order: 2 }));
  const kettle = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), toon('#c0c4cc')); kettle.position.set(-0.35, 0.95, 0.05); chai.add(kettle);
  ink(chai, 0.015);
  const steam = P.embers({ center: [2.65, 1.2, -2.15], size: [0.2, 0.1, 0.2], count: 14, rise: 0.6, life: 1.8, color: '#ffffff', intensity: 0.9, mote: 0.07, seed: 4 }); set.add(steam);
  // prayer flags behind the travellers
  const flagUpd = prayerFlags(set, [-3.0, 2.6, -1.6], [1.6, 2.3, -3.6], 16);
  // bus on the winding road
  const bus = new THREE.Group(); set.add(bus);
  bus.add(world.box({ size: [0.9, 0.8, 2.4], at: [0, 0.6, 0], color: '#f2c230' }));
  bus.add(world.box({ size: [0.92, 0.28, 2.0], at: [0, 0.78, 0.1], material: neon('#bfe6ff', 0.45) }));
  bus.add(world.box({ size: [0.7, 0.2, 1.6], at: [0, 1.1, 0], color: '#e0413a' }));
  for (const [x, z] of [[-0.45, 0.8], [0.45, 0.8], [-0.45, -0.8], [0.45, -0.8]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.12, 10), toon('#1a1a22')); wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.2, z); bus.add(wh); }
  ink(bus, 0.03);
  // birds
  const birds = [0, 1, 2, 3, 4].map((i) => { const b = sign(0.6, 0.25, (g, w, h) => { g.strokeStyle = '#3a2a40'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(4, h * 0.3); g.quadraticCurveTo(w * 0.25, h * 0.9, w / 2, h * 0.55); g.quadraticCurveTo(w * 0.75, h * 0.9, w - 4, h * 0.3); g.stroke(); }, { px: 120 }); set.add(b); return b; });
  // hat that flies away on "hawa tez"
  const flyHat = sunHat(); flyHat.visible = false; set.add(flyHat);
  // wind: leaves + speed streaks
  const wind = P.speedLines({ center: [0, 1.6, 0.5], size: [7, 3, 6], count: 70, speed: 18, len: 1.4, color: '#fff6e0', intensity: 0.6, dir: 1, seed: 7 });
  set.add(wind);
  const leaves = []; const lr = mulberry32(12);
  for (let i = 0; i < 26; i++) { const q = world.quad({ size: [0.12, 0.07], material: toon(['#e8a23a', '#8cb86a', '#c8452a'][i % 3], { side: THREE.DoubleSide }) }); q.userData.o = [lr() * 8, lr() * 2.2 + 0.4, (lr() - 0.5) * 3, lr() * 6]; set.add(q); leaves.push(q); }
  // ---- overlays (all time-gated)
  const qMark = neonText('?', { w: 0.9, h: 1.1, color: GOLD, at: [0.95, 2.35, 0.2], intensity: 1.1 }); set.add(qMark);
  const PH = [-6.5, 2.4, -6.5];   // giant phone floating off the ridge edge (left)
  const phoneUI = sign(2.2, 4.0, (g, w, h) => drawPhone(g, w, h, (g2, x, y, W, H) => {
    g2.fillStyle = '#f4f1ea'; g2.fillRect(x, y, W, H);
    g2.fillStyle = '#ffffff'; g2.fillRect(x, y + H * 0.06, W, H * 0.12);
    txt(g2, 'MERA TRIP VLOG', x + W / 2, y + H * 0.12, H * 0.045, INKC);
    txt(g2, '0 posts', x + W / 2, y + H * 0.22, H * 0.04, '#888');
    for (let i = 0; i < 9; i++) { const cx = x + W * (0.04 + (i % 3) * 0.32), cy = y + H * (0.28 + Math.floor(i / 3) * 0.17); g2.save(); g2.translate(cx, cy); drawMountThumb(g2, W * 0.3, H * 0.155, { seed: i + 2 }); g2.restore(); g2.fillStyle = 'rgba(20,20,30,0.55)'; g2.fillRect(cx, cy, W * 0.3, H * 0.155); txt(g2, 'DRAFT', cx + W * 0.15, cy + H * 0.078, H * 0.026, '#ffffff'); }
    rr(g2, x + W * 0.15, y + H * 0.82, W * 0.7, H * 0.08, H * 0.04); g2.fillStyle = '#c8c8cc'; g2.fill(); txt(g2, 'POST', x + W / 2, y + H * 0.86, H * 0.04, '#ffffff');
  }), { px: 200, at: PH, rot: [0, 0.55, 0], order: 2 });
  set.add(phoneUI);
  const phoneX = sign(1.6, 1.6, (g, w, h) => drawX(g, w, h), { px: 180, at: [PH[0] + 0.05, PH[1] - 0.2, PH[2] + 0.1], rot: [0, 0.55, 0], order: 4 }); set.add(phoneX);
  const draftBadge = pill(1.3, 0.42, '50 DRAFTS', { at: [PH[0] + 0.9, PH[1] + 1.9, PH[2] + 0.4], rot: [0, 0.55, 0], bg: RED }); set.add(draftBadge);
  const planMap = sign(1.9, 1.3, (g, w, h) => {
    g.fillStyle = '#f6e7c4'; rr(g, 6, 6, w - 12, h - 12, 18); g.fill(); g.lineWidth = 8; g.strokeStyle = INKC; g.stroke();
    txt(g, 'AAJ KA PLAN', w / 2, h * 0.16, h * 0.1, '#c8452a');
    g.fillStyle = '#9aa2d8'; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(w * (0.12 + i * 0.2), h * 0.75); g.lineTo(w * (0.22 + i * 0.2), h * 0.38); g.lineTo(w * (0.32 + i * 0.2), h * 0.75); g.fill(); }
    g.setLineDash([10, 10]); g.strokeStyle = '#e0413a'; g.lineWidth = 7; g.beginPath(); g.moveTo(w * 0.1, h * 0.85); g.bezierCurveTo(w * 0.35, h * 0.5, w * 0.55, h * 0.95, w * 0.86, h * 0.42); g.stroke();
    g.setLineDash([]); txt(g, '✕', w * 0.86, h * 0.4, h * 0.14, '#e0413a');
  }, { px: 200, at: [-1.0, 2.35, 0.1], order: 3 }); set.add(planMap);
  const kahaniCloud = sign(2.0, 1.3, (g, w, h) => {
    g.fillStyle = '#dfe8ff'; g.strokeStyle = INKC; g.lineWidth = 7;
    for (const [x, y, r] of [[0.3, 0.5, 0.26], [0.5, 0.38, 0.3], [0.72, 0.5, 0.25], [0.5, 0.62, 0.26]]) { g.beginPath(); g.arc(w * x, h * y, h * r, 0, 7); g.fill(); g.stroke(); }
    for (const [x, y, r] of [[0.3, 0.5, 0.26], [0.5, 0.38, 0.3], [0.72, 0.5, 0.25], [0.5, 0.62, 0.26]]) { g.beginPath(); g.arc(w * x, h * y, h * r - 4, 0, 7); g.fill(); }
    g.fillStyle = '#dfe8ff';
    txt(g, 'KAL KI', w / 2, h * 0.38, h * 0.12, INKC); txt(g, 'KAHANI...', w / 2, h * 0.56, h * 0.14, '#5a4ad8');
    g.fillStyle = '#ffffff'; for (const [x, y, r] of [[0.14, 0.9, 0.06], [0.06, 0.98, 0.035]]) { g.beginPath(); g.arc(w * x, h * y, h * r, 0, 7); g.fill(); g.stroke(); }
  }, { px: 180, at: [0.9, 2.55, 0.0], order: 3 }); set.add(kahaniCloud);
  const bakwaas = sign(1.8, 0.9, (g, w, h) => drawBubble(g, 10, 10, w - 20, h * 0.62, 'BAKWAAS!', { bg: GOLD, tail: 0.7 }), { px: 200, at: [0.5, 2.45, -0.7], order: 3 }); set.add(bakwaas);
  const fillerTags = ['toh...', 'basically', 'matlab', 'wo kya hai na'].map((s, i) => { const q = pill([0.9, 1.4, 1.15, 1.9][i], 0.36, s, { bg: ['#5a4ad8', '#e0413a', '#c8452a', '#2a2a44'][i], fg: '#ffffff', rim: '#ffd8b0', order: 5 }); set.add(q); return q; });
  const recFrame = new THREE.Group(); set.add(recFrame);
  recFrame.add(pill(0.8, 0.22, '● REC  CLIP 07', { at: [0, 0, 0], bg: RED, order: 4 }));
  const dots = pill(0.6, 0.3, '. . .', { at: [0.45, 1.95, 0.3], bg: '#2c2c44', fg: '#ffffff', rim: '#cfd6ff' }); set.add(dots);
  const hawaPill = pill(1.4, 0.42, 'HAWA TEZ!', { at: [-1.2, 2.4, 0.2], bg: '#3a7ad8', fg: '#ffffff' }); set.add(hawaPill);

  set.add(fx.dust({ center: [0, 2.0, -1], size: [8, 3, 6], count: 40, color: '#fff2d8', mote: 0.025, intensity: 1.0 }));
  set.add(world.ambient({ sky: '#ffe2c8', ground: '#7a6aa0', intensity: 0.52 }));
  set.add(world.sun({ from: [9, 10, -14], to: [0, 0, 0], color: '#ffd2a0', intensity: 0.45, area: 14, mapSize: 1024 }));
  const rim = new THREE.DirectionalLight('#ffb27a', 0.6); rim.position.set(6, 4, -10); set.add(rim);

  set.onUpdate((t) => {
    const W = t > T.hawa - 0.05 && t < 20.6 ? 1 : 0.15;
    flagUpd(t, W);
    // sun rises during "har subah"
    const sy = t < 4.8 ? 13 : lerp(-2, 13, E.outCubic(seg(t, 4.8, 7.2)));
    sun.position.y = sy; sunHalo.position.y = sy;
    shimmer.forEach((q, i) => { q.material.opacity = 0.35 + 0.35 * Math.sin(t * 4 + i * 1.7); });
    // bus winding along the road
    const bz = 18 - ((t * 2.2) % 60); const bx = ROAD(bz); const bx2 = ROAD(bz - 0.5);
    bus.position.set(bx, -8, bz); bus.rotation.y = Math.atan2(bx2 - bx, -0.5);
    birds.forEach((b, i) => { const a = t * 0.25 + i * 0.4; b.position.set(-6 + ((t * 1.6 + i * 3) % 20), 7 + i * 0.4 + Math.sin(t * 2 + i) * 0.3, -18 - i * 2); b.scale.set(1, Math.abs(Math.sin(t * 8 + i)) * 0.8 + 0.3, 1); b.rotation.z = Math.sin(a) * 0.1; });
    // wind gust
    wind.object.visible = t > T.hawa - 0.05 && t < 20.6;
    leaves.forEach((q) => { const [ox, oy, oz, ph] = q.userData.o; q.visible = wind.object.visible; if (q.visible) { const a = (t - T.hawa) * 6 + ox; q.position.set(-4 + (a % 9), oy + Math.sin(t * 5 + ph) * 0.3, 0.8 + oz); q.rotation.set(t * 7 + ph, t * 5, t * 3); } });
    // hat flies off
    const ha = t - (T.hawa + 0.05);
    flyHat.visible = ha > 0 && ha < 1.6;
    if (flyHat.visible) { flyHat.position.set(ha * 3.2, 1.86 + ha * 1.4 - ha * ha * 0.3, ha * 0.6); flyHat.rotation.set(ha * 5, ha * 9, ha * 4); }
    // overlays
    setS(qMark, win(t, T.tha, 2.2)); qMark.rotation.z = bob(t, 0.12, 1.4);
    setS(phoneUI, t > 2.1 && t < 4.9 ? E.outBack(seg(t, 2.15, 2.5), 1.8) : 0); phoneUI.position.y = PH[1] + bob(t, 0.05, 0.6);
    setS(phoneX, t > T.nahi && t < 4.9 ? pop(t, T.nahi, 0.22, 3) : 0);
    setS(draftBadge, t > T.post && t < 4.9 ? pop(t, T.post, 0.25) : 0);
    setS(planMap, win(t, T.aaj, T.kal - 0.05)); planMap.rotation.z = bob(t, 0.04, 0.8);
    setS(kahaniCloud, win(t, T.kal, T.dost - 0.1)); kahaniCloud.position.y = 2.55 + bob(t, 0.06, 0.7);
    setS(bakwaas, win(t, T.bakwaas, 12.35)); bakwaas.rotation.z = bob(t, 0.08, 2.2);
    const tags = [T.toh2, T.basically, T.matlab, T.wo];
    fillerTags.forEach((q, i) => {
      const a = t - tags[i]; q.visible = a > 0 && a < 2.2 && t < 17.0;
      if (q.visible) { const s = E.outBack(seg(a, 0, 0.25), 2.5); q.scale.setScalar(s * 0.75); const dir = i % 2 ? -1 : 1; q.position.set(dir * (1.2 - a * 0.9), [2.3, 1.95, 2.5, 2.1][i], -0.2 + i * 0.05); q.rotation.z = dir * 0.12 + Math.sin(t * 6 + i) * 0.05; }
    });
    recFrame.visible = t > 12.3 && t < 17.0; recFrame.position.set(-0.3, 2.3, 0.3);
    setS(dots, win(t, T.chuppi, 18.75)); dots.position.y = 1.95 + bob(t, 0.04, 1);
    setS(hawaPill, win(t, T.hawa, 20.5)); hawaPill.position.x = -1.2 + (t > T.hawa ? Math.sin(t * 20) * 0.04 : 0);
  });
  return set;
}

// ---------------------------------------------------------------- SET: editing room at night (gallery of 50 clips, weekend burning)
function desk() {
  const set = new Set3D({
    background: '#141226', fog: { color: '#1c1838', density: 0.03 },
    grade: { vignette: 0.36, vignetteColor: '#07031a', saturation: 1.05, contrast: 1.05 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#f2eeff',
  });
  set.add(world.room({ w: 6, h: 3.4, d: 6, wall: { map: world.paintedTexture({ base: '#2c2a52', count: 220, seed: 9 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#4a3428', planks: 5 }), tile: 2.2 }, ceiling: { color: '#1a1830' }, open: ['front'] }));
  // gallery wall: 10 x 5 clip thumbnails (colour and greyed/dusty versions)
  const gal = (grey) => sign(4.6, 2.3, (g, w, h) => {
    g.fillStyle = '#0e0c1c'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 50; i++) { const c = i % 10, r = Math.floor(i / 10); const x = 8 + c * (w - 16) / 10, y = 8 + r * (h - 16) / 5, tw = (w - 16) / 10 - 8, th = (h - 16) / 5 - 8; g.save(); g.translate(x, y); drawMountThumb(g, tw, th, { seed: i + 1, grey, night: i % 7 === 3 }); if (!grey && i % 3 === 0) drawFace(g, tw * 0.5, th * 0.5, th * 0.22, { body: ORANGE }); g.restore(); g.fillStyle = grey ? '#bbb' : '#fff'; txt(g, `${String(i + 1).padStart(2, '0')}`, x + 14, y + th - 10, 12, grey ? '#ccc' : '#fff'); }
    if (grey) { const r = mulberry32(5); g.fillStyle = 'rgba(200,190,170,0.35)'; for (let i = 0; i < 600; i++) g.fillRect(r() * w, r() * h, 2 + r() * 3, 2 + r() * 3); g.strokeStyle = 'rgba(230,230,230,0.5)'; g.lineWidth = 2; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(0, 0); g.lineTo(60 + k * 25, 120 - k * 18); g.stroke(); } }
  }, { px: 220, at: [0, 2.0, -2.93], glowI: grey ? 0 : 0.8, order: 1 });
  const galC = gal(false), galG = gal(true); set.add(galC); set.add(galG);
  set.add(neonFrame(4.8, 2.5, { color: TEAL, at: [0, 2.0, -2.94], intensity: 0.7 }));
  const count = pill(1.5, 0.46, '50 CLIPS', { at: [1.6, 3.05, -2.85], bg: ORANGE, order: 4 }); set.add(count);
  const sabAisi = pill(1.8, 0.44, 'SAB AISI...', { at: [-1.4, 3.05, -2.85], bg: '#3a3a4a', fg: '#ddd', order: 4 }); set.add(sabAisi);
  const gdust = P.embers({ center: [0, 2.0, -2.6], size: [4.6, 0.2, 0.3], count: 60, rise: -0.5, life: 3, color: '#e8dcc8', intensity: 0.8, mote: 0.03, seed: 17 }); set.add(gdust);
  // desk + laptop + chair (character sits facing the back wall)
  set.add(world.box({ size: [1.8, 0.06, 0.8], at: [0, 0.74, -0.75], color: '#3a2a20' }));
  for (const x of [-0.82, 0.82]) set.add(world.box({ size: [0.06, 0.72, 0.7], at: [x, 0.36, -0.75], color: '#2a1e16' }));
  const lap = new THREE.Group(); lap.position.set(0, 0.78, -0.75); set.add(lap);
  lap.add(world.box({ size: [0.7, 0.03, 0.46], at: [0, 0, 0], color: '#b8bcc8' }));
  const scr = new THREE.Group(); scr.position.set(0, 0.02, -0.22); scr.rotation.x = -0.25; lap.add(scr);
  scr.add(world.box({ size: [0.7, 0.44, 0.02], at: [0, 0.22, 0], color: '#b8bcc8' }));
  const timeline = sign(0.64, 0.38, (g, w, h) => { g.fillStyle = '#16141f'; g.fillRect(0, 0, w, h); const r = mulberry32(4); for (let row = 0; row < 4; row++) for (let x = 6; x < w - 6;) { const bw = 10 + r() * 40; g.fillStyle = ['#5a4ad8', ORANGE, TEAL, '#e0413a'][Math.floor(r() * 4)]; g.fillRect(x, h * 0.35 + row * h * 0.14, bw - 3, h * 0.1); x += bw; } g.fillStyle = '#ffffff'; g.fillRect(w * 0.4, h * 0.3, 3, h * 0.65); drawMountThumb(g, w * 0.5, h * 0.28, { seed: 4 }); }, { px: 600, at: [0, 0.22, 0.012], glowI: 0.9, order: 2 });
  scr.add(timeline);
  const chair = new THREE.Group(); chair.position.set(0, 0, 0.05); set.add(chair);
  chair.add(world.box({ size: [0.55, 0.08, 0.5], at: [0, 0.38, 0], color: '#5a3a24' }));
  chair.add(world.box({ size: [0.55, 0.7, 0.06], at: [0, 0.75, 0.26], color: '#5a3a24' }));
  for (const [x, z] of [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]]) chair.add(world.box({ size: [0.05, 0.38, 0.05], at: [x, 0.19, z], color: '#3a2416' }));
  // calendar on the left wall: SAT / SUN burn away, MON stays
  const CAL = new THREE.Group(); CAL.position.set(-2.93, 1.75, -0.6); CAL.rotation.y = Math.PI / 2; set.add(CAL);
  const page = (d, col) => sign(0.9, 1.0, (g, w, h) => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, w, h); g.fillStyle = col; g.fillRect(0, 0, w, h * 0.28); txt(g, d, w / 2, h * 0.14, h * 0.16, '#ffffff'); txt(g, d === 'MON' ? '😩' : 'EDIT', w / 2, h * 0.62, h * (d === 'MON' ? 0.3 : 0.18), INKC); g.lineWidth = 6; g.strokeStyle = INKC; g.strokeRect(3, 3, w - 6, h - 6); }, { px: 200, order: 2 });
  const mon = page('MON', '#5a4ad8'); mon.position.set(0, 0, 0.005); CAL.add(mon);
  const sun_ = page('SUN', '#e0413a'); sun_.position.set(0, 0, 0.01); CAL.add(sun_);
  const sat = page('SAT', ORANGE); sat.position.set(0, 0, 0.015); CAL.add(sat);
  CAL.add(world.box({ size: [0.95, 0.06, 0.03], at: [0, 0.53, 0], color: '#2a2440' }));
  const flames = [0, 1, 2, 3].map((i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.12 - i * 0.015, 0.4 + i * 0.05, 7), neon(['#ffb347', '#ff7a3d', '#ffd36a', '#ff5a2a'][i], 2.2)); set.add(m); return m; });
  const fireHalo = halo('#ff8a3d', 1.6, 0.7, [-2.85, 1.6, -0.6]); set.add(fireHalo);
  const ash = P.embers({ center: [-2.85, 1.7, -0.6], size: [0.1, 0.6, 0.6], count: 40, rise: 1.2, life: 1.4, color: '#ffa040', intensity: 2.2, mote: 0.035, seed: 22 }); set.add(ash);
  const weekendGone = pill(1.7, 0.42, 'WEEKEND GAYA', { at: [-2.85, 2.6, -0.6], rot: [0, Math.PI / 2, 0], bg: RED, order: 4 }); set.add(weekendGone);
  // wall clock (right wall) spinning
  const CLK = new THREE.Group(); CLK.position.set(2.93, 2.3, -0.8); CLK.rotation.y = -Math.PI / 2; set.add(CLK);
  CLK.add(sign(0.7, 0.7, (g, w, h) => { g.fillStyle = '#fbf8ef'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.lineWidth = 10; g.strokeStyle = INKC; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = INKC; g.fillRect(w / 2 + Math.cos(a) * w * 0.38 - 3, h / 2 + Math.sin(a) * h * 0.38 - 3, 6, 6); } }, { px: 200 }));
  const hand1 = world.box({ size: [0.02, 0.24, 0.01], at: [0, 0.1, 0.01], color: INKC }); const h1 = new THREE.Group(); h1.add(hand1); h1.position.z = 0.01; CLK.add(h1);
  const hand2 = world.box({ size: [0.025, 0.16, 0.01], at: [0, 0.07, 0.012], color: RED }); const h2 = new THREE.Group(); h2.add(hand2); h2.position.z = 0.012; CLK.add(h2);
  // window with night mountains (right wall)
  set.add(sign(1.3, 1.0, (g, w, h) => { drawMountThumb(g, w, h, { night: true, seed: 3 }); g.fillStyle = '#fff8d0'; g.beginPath(); g.arc(w * 0.75, h * 0.22, h * 0.08, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#3a2d60'; g.strokeRect(0, 0, w, h); g.fillRect(w / 2 - 6, 0, 12, h); }, { px: 220, at: [2.93, 1.9, 1.2], rot: [0, -Math.PI / 2, 0], glowI: 0.7 }));
  // lamp
  set.add(world.box({ size: [0.05, 0.5, 0.05], at: [0.75, 1.02, -0.9], color: '#20202a' }));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 12, 1, true), toon('#e8c26a', { side: THREE.DoubleSide })); shade.position.set(0.75, 1.3, -0.9); set.add(shade);
  set.add(halo('#ffd59a', 0.5, 0.7, [0.75, 1.24, -0.9]));
  set.add(fx.lightCone({ at: [0.75, 1.24, -0.9], dir: [0, -1, 0], length: 0.5, radius: 0.5, color: '#ffcf8a', opacity: 0.2 }));
  set.add(fx.dust({ center: [0, 1.8, -1], size: [5, 2, 3], count: 40, color: '#d8c8ff', mote: 0.02, intensity: 1.0 }));
  set.add(world.ambient({ sky: '#8a84c8', ground: '#2a1840', intensity: 0.5 }));
  set.add(world.spot({ from: [0, 1.4, -1.2], to: [0, 1.0, 0.2], color: '#a8e8ff', intensity: 0.4, angle: 60, penumbra: 0.7, mapSize: 1024 }));
  const fireLight = new THREE.PointLight('#ff8a3d', 0, 4, 2); fireLight.position.set(-2.6, 1.7, -0.6); set.add(fireLight);

  set.onUpdate((t) => {
    galC.visible = t < T.aisi; galG.visible = !galC.visible;
    gdust.object.visible = t > T.aisi;
    setS(count, t > T.pachaas - 0.05 ? pop(t, T.pachaas, 0.3, 2.6) : 0);
    setS(sabAisi, t > T.aisi ? pop(t, T.aisi, 0.3) : 0);
    // calendar burns: flames on "weekend", pages gone on "gaya"
    const burn = t > T.weekend - 0.05 && t < 26.0;
    flames.forEach((m, i) => { m.visible = burn; if (burn) { const s = 0.8 + 0.4 * Math.sin(t * 22 + i * 2); m.scale.set(s, s * (1 + 0.3 * Math.sin(t * 17 + i)), s); m.position.set(-2.88, 1.35 + i * 0.08 + Math.sin(t * 9 + i) * 0.03, -0.9 + i * 0.2); } });
    fireHalo.visible = burn; fireHalo.scale.setScalar(1.4 + 0.3 * Math.sin(t * 19));
    ash.object.visible = burn; fireLight.intensity = burn ? 6 + 2 * Math.sin(t * 25) : 0;
    const g1 = seg(t, T.gaya - 0.15, T.gaya + 0.25), g2 = seg(t, T.gaya + 0.1, T.gaya + 0.5);
    sat.scale.set(1, Math.max(0.001, 1 - g1), 1); sat.position.y = 0.5 * g1; sat.visible = g1 < 1;
    sun_.scale.set(1, Math.max(0.001, 1 - g2), 1); sun_.position.y = 0.5 * g2; sun_.visible = g2 < 1;
    if (t < T.weekend) { [sat, sun_].forEach((p) => { p.material.color.set('#ffffff'); }); } else { const k = 1 - 0.5 * seg(t, T.weekend, T.gaya); sat.material.color.setRGB(1, k, k * 0.8); sun_.material.color.setRGB(1, k, k * 0.8); }
    setS(weekendGone, t > T.gaya ? pop(t, T.gaya, 0.3) : 0);
    // clock spins faster while editing
    const sp = t > T.edit ? (t - T.edit) * (t - T.edit) * 6 : t * 0.1;
    h1.rotation.z = -sp; h2.rotation.z = -sp / 12;
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut space (teal/orange tech void with wireframe peaks)
function app() {
  const set = new Set3D({
    background: '#06141c', fog: { color: '#0a2430', density: 0.02 },
    grade: { vignette: 0.32, vignetteColor: '#020a10', saturation: 1.1 },
    bloom: { strength: 0.9, radius: 0.55, threshold: 1.0 }, charTint: '#effcff',
  });
  const grid = new THREE.GridHelper(220, 110, new THREE.Color(ORANGE).multiplyScalar(1.3), new THREE.Color(TEAL).multiplyScalar(0.8)); set.add(grid);
  const mr = mulberry32(6);
  for (let i = 0; i < 16; i++) { const h = 4 + mr() * 9, x = (i - 8) * 8 + mr() * 4; const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(h * 0.9, h, 5)), new THREE.LineBasicMaterial({ color: new THREE.Color(TEAL).multiplyScalar(1.15) })); m.position.set(x, h / 2, -46 - mr() * 10); set.add(m); }
  // aurora ribbons
  const aur = [0, 1, 2].map((i) => { const q = glowQuad(60, 6, ['#21d4c4', '#7c5cff', '#3fe08a'][i], 0.28, { at: [0, 16 + i * 3, -60 - i * 4] }); set.add(q); return q; });
  // portal
  const PO = [3.2, 3.3, -4];
  const portal = new THREE.Group(); portal.position.set(...PO); set.add(portal);
  portal.add(neonFrame(2.2, 3.6, { color: ORANGE, intensity: 1.6 }));
  portal.add(sign(1.9, 3.3, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a2430'); gr.addColorStop(1, '#164a5a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); rr(g, w * 0.1, h * 0.42, w * 0.8, h * 0.12, 30); g.fillStyle = ORANGE; g.fill(); txt(g, 'ShifuCut', w / 2, h * 0.48, h * 0.06, '#ffffff'); txt(g, 'sirf bolne wali clips', w / 2, h * 0.6, h * 0.03, '#bff4ee', { weight: 700 }); }, { px: 160, at: [0, 0, -0.02], glowI: 0.75 }));
  const pHalo = halo(ORANGE, 5, 0.55, [0, 0, -0.2]); portal.add(pHalo);
  set.add(fx.burst({ at: [PO[0], PO[1], PO[2] + 0.4], t0: T.daalo, count: 60, speed: 3, gravity: 2, life: 0.9, color: '#ffd0a0', mote: 0.05, intensity: 2.4, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // clip cards: 5 talking (face + waveform) go in; 3 scenery-only bounce off
  const cardTex = {};
  const card = (kind, i) => {
    const key = kind + i;
    const q = sign(1.3, 0.95, (g, w, h) => {
      drawMountThumb(g, w, h, { seed: i + 3 });
      if (kind === 'talk') { drawFace(g, w * 0.32, h * 0.52, h * 0.2, { body: ORANGE }); g.fillStyle = 'rgba(10,20,30,0.55)'; rr(g, w * 0.52, h * 0.62, w * 0.42, h * 0.26, 10); g.fill(); drawWave(g, w * 0.56, w * 0.9, h * 0.75, h * 0.1, i, TEAL, 4); }
      else { g.fillStyle = 'rgba(10,20,30,0.5)'; g.fillRect(0, h * 0.78, w, h * 0.22); txt(g, 'no talk', w / 2, h * 0.89, h * 0.11, '#ddd'); }
      g.lineWidth = 10; g.strokeStyle = kind === 'talk' ? TEAL : '#888'; g.strokeRect(5, 5, w - 10, h - 10);
    }, { px: 200, glowI: 0.85, order: 3 });
    cardTex[key] = q; set.add(q); return q;
  };
  const CARDS = ['talk', 'scen', 'talk', 'talk', 'scen', 'talk', 'scen', 'talk'].map((k, i) => ({ k, q: card(k, i), t0: 26.0 + i * 0.27 }));
  // timeline (y = 3, z = -4)
  const TY = 3.0, TZ = -4;
  const KINDS = ['talk', 'talk', 'fill', 'talk', 'hawa', 'fill', 'talk', 'talk', 'hawa', 'fill', 'funny', 'talk', 'hawa', 'fill', 'talk', 'talk'];
  const FILL_L = ['toh', 'basically', 'matlab', 'wo kya hai na'];
  let fi = 0;
  const blocks = KINDS.map((k, i) => {
    const lab = k === 'fill' ? FILL_L[fi++ % 4] : k === 'hawa' ? 'hawa...' : k === 'funny' ? 'DOST GIRA!' : '';
    const m = sign(0.9, 0.72, (g, w, h) => {
      const col = { talk: '#1c8a86', fill: '#d8452a', hawa: '#5a6470', funny: '#ffb21a' }[k];
      rr(g, 4, 4, w - 8, h - 8, 16); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
      if (k === 'hawa') { g.strokeStyle = '#c8d4e0'; g.lineWidth = 5; for (let j = 0; j < 3; j++) { g.beginPath(); g.moveTo(w * 0.15, h * (0.45 + j * 0.15)); g.bezierCurveTo(w * 0.4, h * (0.35 + j * 0.15), w * 0.6, h * (0.55 + j * 0.15), w * 0.85, h * (0.45 + j * 0.15)); g.stroke(); } }
      else drawWave(g, 16, w - 16, h * 0.62, k === 'fill' ? 10 : k === 'funny' ? 26 : 18, i, '#ffffff', 5);
      if (lab) txt(g, lab, w / 2, h * 0.22, fit(g, lab, h * 0.17, w * 0.86), k === 'funny' ? INKC : '#ffffff');
    }, { px: 200, glowI: k === 'funny' ? 0.6 : 0.7, order: 2 });
    m.userData.k = k; set.add(m); return m;
  });
  const track = glowQuad(17, 0.9, TEAL, 0.12, { at: [0, TY, TZ - 0.05], soft: false }); set.add(track);
  const laser = glowQuad(0.1, 2.4, RED, 2.2, { at: [-9, TY, TZ + 0.06] }); set.add(laser);
  const scanner = glowQuad(0.16, 2.4, GOLD, 2.0, { at: [-9, TY, TZ + 0.06] }); set.add(scanner);
  const scanHalo = halo(GOLD, 2.2, 0.6, [-9, TY, TZ + 0.1]); set.add(scanHalo);
  const hookPill = pill(1.1, 0.34, 'HOOK  0:00', { at: [-5.8, 4.9, -3.9], bg: ORANGE, order: 5 }); set.add(hookPill);
  const hookHalo = halo(GOLD, 2.2, 0.3, [-5.8, 4.2, -4.3]); set.add(hookHalo);
  const capPills = [['Pahaad pe', '#ffffff', INKC], ['DOST', GOLD, INKC], ['GIR GAYA!', ORANGE, '#ffffff']].map(([s, bg, fg], i) => { const q = pill([1.7, 1.1, 1.9][i], 0.52, s, { bg, fg, at: [-1.15 + i * 1.45, 5.2, -2.6], order: 5 }); set.add(q); return q; });
  const sparksCut = fx.burst({ at: [0, TY, TZ + 0.2], t0: T.kate, count: 60, speed: 3.2, gravity: 4, life: 0.8, color: '#ff9a6a', mote: 0.04, intensity: 2.2, dir: [0, 0.2, 1], cone: 1.4, seed: 9 }); set.add(sparksCut);
  const windLines = P.speedLines({ center: [2, 3, -3.6], size: [12, 2, 1], count: 40, speed: 16, len: 1.2, color: '#d8e8ff', intensity: 0.7, dir: 1, seed: 3 }); set.add(windLines);
  const conf = P.confetti({ at: [-5.8, 5.2, -3.6], t0: T.hook + 0.7, count: 80, speed: 3.2, life: 2.2, colors: [ORANGE, TEAL, GOLD, '#ffffff'] }); set.add(conf);
  set.add(fx.dust({ center: [0, 3, -3], size: [16, 4, 4], count: 50, color: '#bff4ee', mote: 0.03, intensity: 1.2 }));
  set.add(world.ambient({ sky: '#6ad8d0', ground: '#102830', intensity: 0.6 }));

  // block x positions: initial row, after cuts the survivors compress
  const N = KINDS.length;
  const x0 = (i) => -7.5 + i;
  const survivors = KINDS.map((k, i) => i).filter((i) => KINDS[i] === 'talk' || KINDS[i] === 'funny');
  const x1 = (i) => { const r = survivors.indexOf(i); return -4.0 + r * 1.0; };
  set.onUpdate((t) => {
    aur.forEach((q, i) => { q.position.x = Math.sin(t * 0.2 + i) * 6; q.material.opacity = 0.22 + 0.1 * Math.sin(t * 0.8 + i * 2); });
    pHalo.scale.setScalar(4.6 + 0.6 * Math.sin(t * 4));
    // cards fly toward the portal; scenery cards bounce away
    CARDS.forEach(({ k, q, t0 }, i) => {
      const a = (t - t0) / 1.3; q.visible = t > t0 - 0.02 && a < 1.25 && t < 28.95;
      if (!q.visible) return;
      const u = clamp01(a);
      const sx = -4.2 + (i % 4) * 0.7, sy = 2.0 + (i % 3) * 1.1, sz = -2.2;
      if (k === 'talk' || u < 0.72) {
        const e = E.inOutCubic(Math.min(u, k === 'talk' ? 1 : 0.72));
        q.position.set(lerp(sx, PO[0], e), lerp(sy, PO[1], e) + Math.sin(e * Math.PI) * 1.2, lerp(sz, PO[2] + 0.1, e));
        q.scale.setScalar(k === 'talk' ? (1 - 0.8 * E.inCubic(seg(u, 0.75, 1))) : 1);
        q.rotation.set(0, (1 - e) * 0.6, Math.sin(t * 3 + i) * 0.1);
      } else {
        const b = (a - 0.72) / 0.5; q.position.set(PO[0] - 0.6 - b * 3, PO[1] - b * b * 4 + b * 1.5, PO[2] + 0.6); q.rotation.set(b * 3, b * 2, b * 5); q.scale.setScalar(Math.max(0.01, 1 - b * 0.6));
      }
    });
    // timeline blocks
    const tlOn = t > 28.85;
    track.visible = tlOn;
    blocks.forEach((m, i) => {
      const k = m.userData.k; m.visible = tlOn;
      if (!tlOn) return;
      let x = x0(i), y = TY, rz = 0, s = 1;
      const intro = seg(t, 28.85 + i * 0.03, 29.2 + i * 0.03); s = E.outBack(intro, 2);
      if (k === 'fill') { const c = t - (T.kate + 0.04 * i); if (c > 0) { y = TY - c * c * 6 - c * 0.5; rz = c * 3 * (i % 2 ? 1 : -1); x += c * 0.4; if (c > 0.9) m.visible = false; } }
      if (k === 'hawa') { const c = t - (T.gayab + 0.03 * i); if (c > 0) { x += c * c * 18 + c * 4; y += Math.sin(c * 8) * 0.2 + c * 1.2; rz = -c * 4; if (c > 0.8) m.visible = false; } }
      if (k === 'talk' || k === 'funny') { const c = E.inOutCubic(seg(t, 32.0, 32.5)); x = lerp(x0(i), x1(i), c); }
      if (k === 'funny') {
        const f = E.inOutCubic(seg(t, T.hook - 0.05, T.hook + 0.45));
        x = lerp(x, -5.8, f); y = lerp(y, 4.2, f) + Math.sin(f * Math.PI) * 1.1; s *= 1 + f * 0.5;
        if (t > T.mazedaar) m.material.color.setScalar(0.85 + 0.15 * Math.sin(t * 12)); else m.material.color.setScalar(1);
      }
      m.position.set(x, y, TZ + (k === 'funny' ? 0.04 : 0)); m.rotation.z = rz; m.scale.setScalar(Math.max(0.001, s));
    });
    // laser sweep at "kate", scanner sweep finds the funny block
    const ls = seg(t, T.kate - 0.25, T.kate + 0.5); laser.visible = ls > 0 && ls < 1; laser.position.x = lerp(-8.5, 8.5, ls);
    const sc = seg(t, T.tumhari, T.mazedaar + 0.1); scanner.visible = sc > 0 && t < T.hook; const fx_ = x1(KINDS.indexOf('funny'));
    scanner.position.x = lerp(-4.5, fx_, E.outCubic(sc)); scanHalo.visible = scanner.visible; scanHalo.position.x = scanner.position.x;
    setS(hookPill, t > T.hook + 0.35 ? pop(t, T.hook + 0.35, 0.3, 3) : 0);
    hookHalo.visible = t > T.hook + 0.3; hookHalo.scale.setScalar(2.0 + 0.3 * Math.sin(t * 6));
    windLines.object.visible = t > T.gayab - 0.1 && t < T.gayab + 0.9;
    capPills.forEach((q, i) => { const t0 = [T.captions, T.captions + 0.25, T.khud][i]; setS(q, t > t0 ? E.spring(t - t0, 3.2, 0.3) : 0); q.position.y = 5.2 + (t > t0 ? (1 - E.spring(t - t0, 3.2, 0.3)) * 0.8 : 0); });
  });
  return set;
}

// ---------------------------------------------------------------- SET: campfire night under the peaks (memories, vlog live, TRIP neon)
function camp() {
  const set = new Set3D({
    background: '#0a0f2a', fog: { color: '#141a44', density: 0.018 },
    grade: { vignette: 0.34, vignetteColor: '#03051a', saturation: 1.1, contrast: 1.05 },
    bloom: { strength: 0.8, radius: 0.55, threshold: 1.0 }, charTint: '#ffe8d8',
  });
  set.add(world.sky({ top: '#04061a', bottom: '#2a2f6a', clouds: 0, radius: 160 }));
  // stars
  const sr = mulberry32(31); const N = 700; const pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = sr() * Math.PI - Math.PI, el = 0.15 + sr() * 1.2, R = 140; pos[i * 3] = Math.cos(a) * Math.cos(el) * R; pos[i * 3 + 1] = Math.sin(el) * R; pos[i * 3 + 2] = Math.sin(a) * Math.cos(el) * R; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: new THREE.Color('#ffffff').multiplyScalar(1.4), size: 0.55, sizeAttenuation: true, fog: false })); set.add(stars);
  const moon = sign(5, 5, (g, w, h) => { const R = g.createRadialGradient(w / 2, h / 2, 2, w / 2, h / 2, w / 2); R.addColorStop(0, '#fffbe8'); R.addColorStop(0.45, '#f2eccc'); R.addColorStop(0.5, 'rgba(240,230,200,0.4)'); R.addColorStop(1, 'rgba(200,200,255,0)'); g.fillStyle = R; g.fillRect(0, 0, w, h); }, { px: 40, at: [-22, 30, -100], glowI: 1.0 }); set.add(moon);
  // dark mountain layers + the summit for the TRIP neon
  [[-90, 26, 32, '#20285a'], [-66, 20, 24, '#1a2050'], [-46, 15, 18, '#151a40']].forEach(([z, h, r, col], L) => { const q = mulberry32(40 + L); for (let i = 0; i < 6; i++) set.add(peak((i - 2.5) * r * 1.0 + (q() - 0.5) * 8, z, h * (0.8 + q() * 0.4), r * 0.6, col, { base: -2, seed: q() * 3, snow: L === 0 })); });
  const summit = peak(0, -30, 16, 9, '#1c2250', { base: -2, seed: 0.3 }); set.add(summit);
  const TRIPN = neonText('TRIP', { w: 14, h: 4.6, color: ORANGE, at: [0, 15.5, -24], intensity: 1.15, px: 120 }); set.add(TRIPN);
  const tripHalo = halo(ORANGE, 20, 0.45, [0, 15.5, -25]); set.add(tripHalo);
  const tripFrame = neonFrame(15.5, 5.6, { color: TEAL, at: [0, 15.5, -24.2], intensity: 0.8 }); set.add(tripFrame);
  // ground + pines
  const ground = world.quad({ size: [120, 120], at: [0, 0, -20], rot: [-Math.PI / 2, 0, 0], material: toon('#2a3a3a') }); ground.receiveShadow = true; set.add(ground);
  const ps = []; const pr = mulberry32(9);
  for (let i = 0; i < 46; i++) { const a = pr() * Math.PI * 2, d = 5 + pr() * 18; const x = Math.cos(a) * d, z = Math.sin(a) * d - 4; if (z > 2 && Math.abs(x) < 5) continue; ps.push([x, 0, z, 1.0 + pr()]); }
  pines(set, ps, { dark: '#123a30', light: '#1a4a3a', trunk: '#2a1e16' });
  // tent with fairy lights
  const tent = new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.7, 4), flat('#e85d3a')); tent.position.set(-2.6, 0.85, -2.4); tent.rotation.y = Math.PI / 4; set.add(tent);
  set.add(world.box({ size: [0.5, 0.9, 0.02], at: [-2.6, 0.45, -1.47], color: '#3a1a10' }));
  const fairy = []; for (let i = 0; i < 9; i++) { const u = i / 8; const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), neon(['#ffd36a', '#ff7a3d', '#21d4c4'][i % 3], 2.6)); m.position.set(-3.7 + u * 2.2, 1.6 - Math.sin(u * Math.PI) * 0.3 + (u > 0.5 ? -0.6 * (u - 0.5) : 0), -1.7); set.add(m); fairy.push(m); }
  // campfire: logs, flames, embers, light
  const FIRE = [0, 0, 0.3];
  for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.8, 7), toon('#5a3a24')); l.rotation.set(Math.PI / 2, i * Math.PI / 3, 0.0); l.rotation.order = 'YXZ'; l.position.set(FIRE[0], 0.08, FIRE[2]); set.add(l); }
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; const s = new THREE.Mesh(new THREE.DodecahedronGeometry(0.1), flat('#6a6470')); s.position.set(FIRE[0] + Math.cos(a) * 0.5, 0.05, FIRE[2] + Math.sin(a) * 0.5); set.add(s); }
  const flames = [0, 1, 2, 3, 4].map((i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.16 - i * 0.02, 0.5 + i * 0.08, 7), neon(['#ff5a2a', '#ff7a3d', '#ffb347', '#ffd36a', '#fff0b0'][i], 2.2 + i * 0.2)); m.position.set(FIRE[0] + Math.sin(i * 2.1) * 0.08, 0.25 + i * 0.05, FIRE[2] + Math.cos(i * 2.1) * 0.08); set.add(m); return m; });
  const fireHalo = halo('#ff8a3d', 2.6, 0.75, [FIRE[0], 0.5, FIRE[2]]); set.add(fireHalo);
  const embers = P.embers({ center: [FIRE[0], 0.6, FIRE[2]], size: [0.4, 0.2, 0.4], count: 70, rise: 1.5, life: 2.0, color: '#ffa040', intensity: 2.4, mote: 0.035, seed: 2 }); set.add(embers);
  const fireLight = new THREE.PointLight('#ff8a3d', 10, 9, 1.6); fireLight.position.set(FIRE[0], 0.8, FIRE[2]); set.add(fireLight);
  // log seats (seat top 0.42)
  for (const x of [-1.25, 1.25]) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.1, 10), toon('#6a4428')); l.rotation.x = Math.PI / 2; l.position.set(x, 0.21, FIRE[2]); l.castShadow = true; set.add(l); }
  // ---- overlays
  const polas = [0, 1, 2, 3, 4].map((i) => { const q = sign(0.62, 0.74, (g, w, h) => drawPolaroid(g, w, h, i + 4, ['chai!', 'dost gira', 'sunrise', 'bus ride', 'campfire'][i]), { px: 220, order: 3 }); set.add(q); return q; });
  const vlogPhone = new THREE.Group(); vlogPhone.position.set(0, 2.35, 0.6); set.add(vlogPhone);
  const VIEWS = ['0', '1.2K', '18K', '96K', '2.4 LAKH'];
  const phoneStates = VIEWS.map((v, k) => { const q = sign(1.15, 2.05, (g, w, h) => drawPhone(g, w, h, (g2, x, y, W, H) => {
    g2.save(); g2.translate(x, y); drawMountThumb(g2, W, H * 0.62, { seed: 6 }); drawFace(g2, W * 0.5, H * 0.33, W * 0.17, { body: ORANGE, mood: 'laugh' }); g2.restore();
    g2.fillStyle = '#ffffff'; g2.fillRect(x, y + H * 0.62, W, H * 0.38);
    rr(g2, x + W * 0.06, y + H * 0.03, W * 0.32, H * 0.06, H * 0.03); g2.fillStyle = RED; g2.fill(); txt(g2, 'LIVE', x + W * 0.22, y + H * 0.062, H * 0.035, '#ffffff');
    txt(g2, 'MERA TRIP VLOG', x + W / 2, y + H * 0.68, H * 0.042, INKC);
    txt(g2, '👁 ' + v + ' views', x + W / 2, y + H * 0.77, H * (k === 4 ? 0.05 : 0.045), k > 2 ? '#e0413a' : '#444');
    txt(g2, '❤  💬  ↗', x + W / 2, y + H * 0.88, H * 0.05, '#444');
  }), { px: 220, glowI: 0.8, order: 3 }); vlogPhone.add(q); return q; });
  const hearts = P.embers({ center: [0, 2.2, 0.6], size: [1.2, 0.3, 0.4], count: 30, rise: 1.3, life: 1.8, color: '#ff5f8a', intensity: 2.2, mote: 0.09, seed: 14 }); set.add(hearts);
  const hourglass = sign(1.4, 1.7, (g, w, h) => {
    g.fillStyle = '#2a2440'; rr(g, 0, 0, w, h, 24); g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffd36a'; g.stroke();
    txt(g, 'AGLI TRIP?', w / 2, h * 0.13, h * 0.09, '#ffd36a');
    g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.beginPath(); g.moveTo(w * 0.28, h * 0.25); g.lineTo(w * 0.72, h * 0.25); g.lineTo(w * 0.52, h * 0.56); g.lineTo(w * 0.72, h * 0.88); g.lineTo(w * 0.28, h * 0.88); g.lineTo(w * 0.48, h * 0.56); g.closePath(); g.stroke();
    g.fillStyle = '#ffb347'; g.beginPath(); g.moveTo(w * 0.36, h * 0.3); g.lineTo(w * 0.64, h * 0.3); g.lineTo(w * 0.5, h * 0.5); g.fill(); g.beginPath(); g.moveTo(w * 0.36, h * 0.86); g.lineTo(w * 0.64, h * 0.86); g.lineTo(w * 0.5, h * 0.78); g.fill();
  }, { px: 200, at: [-1.0, 2.4, 0.4], order: 3 }); set.add(hourglass);
  const waitX = sign(1.3, 1.3, (g, w, h) => drawX(g, w, h), { px: 180, at: [-1.0, 2.35, 0.48], order: 4 }); set.add(waitX);
  const waitPill = pill(1.2, 0.36, 'WAIT MAT KARO', { at: [-1.0, 3.45, 0.45], bg: RED }); set.add(waitPill);
  const stack = [0, 1, 2].map((i) => { const q = sign(0.7, 0.84, (g, w, h) => drawPolaroid(g, w, h, i + 11, ['pichhli trip', 'baatein', 'yaadein'][i]), { px: 200, order: 3 + i }); set.add(q); return q; });
  const postBtn = sign(1.5, 0.5, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, h / 2 - 6); g.fillStyle = TEAL; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, 'POST  ➤', w / 2, h / 2 + 2, h * 0.42, INKC); }, { px: 200, at: [1.0, 1.7, 0.55], glowI: 0.9, order: 5 }); set.add(postBtn);
  const conf = P.confetti({ at: [1.0, 2.0, 0.6], t0: T.post2, count: 60, speed: 3.4, life: 2.2, colors: [ORANGE, TEAL, GOLD, '#ffffff', '#ff5f8a'] }); set.add(conf);
  const saveIcon = sign(0.9, 1.15, (g, w, h) => { g.shadowColor = GOLD; g.shadowBlur = 20; g.fillStyle = GOLD; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill(); g.shadowBlur = 0; txt(g, 'SAVE', w / 2, h * 0.4, h * 0.14, INKC); }, { px: 200, at: [0, 2.5, 0.6], glowI: 0.8, order: 4 }); set.add(saveIcon);
  const keySparks = fx.burst({ at: [0, 15.5, -23.5], t0: T.key, count: 90, speed: 6, gravity: 3, life: 1.4, color: '#ffd0a0', mote: 0.16, intensity: 2.4, dir: [0, 0.2, 1], cone: 1.6, seed: 5 }); set.add(keySparks);
  const keyConf = P.confetti({ at: [0, 13, -24], t0: T.key + 0.1, count: 160, speed: 6, life: 2.4, size: 0.22, colors: [ORANGE, TEAL, GOLD, '#ffffff'] }); set.add(keyConf);
  set.add(world.ambient({ sky: '#6a74c8', ground: '#1a1030', intensity: 0.42 }));
  set.add(world.sun({ from: [-12, 20, -30], to: [0, 0, 0], color: '#a8b8ff', intensity: 0.22, area: 14, mapSize: 1024 }));

  set.onUpdate((t) => {
    flames.forEach((m, i) => { const s = 0.85 + 0.25 * Math.sin(t * 19 + i * 1.7) + 0.1 * Math.sin(t * 31 + i); m.scale.set(s, s * (1 + 0.25 * Math.sin(t * 13 + i)), s); });
    fireHalo.scale.setScalar(2.4 + 0.3 * Math.sin(t * 17)); fireLight.intensity = 9 + 2.5 * Math.sin(t * 23) + 1.5 * Math.sin(t * 7);
    fairy.forEach((m, i) => { m.visible = flicker(t, 60 + i, 2, 0.85) === 1; });
    // memories orbit over the fire on "yaadon"
    polas.forEach((q, i) => {
      const s = t > T.yaadon - 0.1 && t < T.ab + 0.2 ? pop(t, T.yaadon - 0.1 + i * 0.12, 0.3) * popOut(t, T.ab) : 0; setS(q, s);
      const a = t * 0.6 + i * (Math.PI * 2 / 5); q.position.set(Math.cos(a) * 1.35, 2.25 + Math.sin(t * 1.3 + i) * 0.15, FIRE[2] + Math.sin(a) * 0.7); q.rotation.set(0, 0, Math.sin(t + i) * 0.15);
    });
    // vlog live: views counter steps through states
    const vOn = t > T.ab - 0.05 && t < 42.65;
    let st = 0; if (t > T.sab2) st = 1; if (t > T.dekh) st = 2; if (t > 41.85) st = 3; if (t > T.hain) st = 4;
    phoneStates.forEach((q, k) => { q.visible = vOn && k === st; });
    vlogPhone.scale.setScalar(vOn ? E.outBack(seg(t, T.ab - 0.05, T.ab + 0.3), 2) : 0.001); vlogPhone.rotation.z = bob(t, 0.04, 0.6);
    hearts.object.visible = t > T.sab2 && t < 42.7;
    // agli trip: hourglass, X on "mat"
    setS(hourglass, t > T.agli - 0.05 && t < 44.55 ? pop(t, T.agli, 0.3) : 0); hourglass.rotation.z = t > T.wait ? Math.sin((t - T.wait) * 10) * 0.08 : 0;
    setS(waitX, t > T.mat && t < 44.55 ? pop(t, T.mat, 0.22, 3) : 0);
    setS(waitPill, t > T.mat + 0.1 && t < 44.55 ? pop(t, T.mat + 0.1, 0.25) : 0);
    // pichhli: polaroid stack slides to the POST button, pressed on "post"
    stack.forEach((q, i) => {
      const s = t > T.pichhli - 0.05 && t < 46.85 ? pop(t, T.pichhli + i * 0.1, 0.3) : 0; setS(q, s);
      const f = E.inOutCubic(seg(t, T.baatein, T.post2));
      q.position.set(lerp(-0.9 + i * 0.12, 1.0, f), lerp(2.45 + i * 0.05, 2.15, f), 0.5 + i * 0.01); q.rotation.z = (i - 1) * 0.15 * (1 - f); q.scale.multiplyScalar(1 - 0.5 * f);
    });
    const pb = t > T.pichhli && t < 46.85 ? pop(t, T.pichhli + 0.3, 0.3) : 0; const press = t > T.post2 && t < T.post2 + 0.18 ? 0.85 : 1; setS(postBtn, pb * press);
    setS(saveIcon, t > T.save - 0.05 && t < 48.45 ? E.outBack(seg(t, T.save - 0.05, T.save + 0.3), 2.5) * popOut(t, 48.3) : 0); saveIcon.position.y = 2.5 + bob(t, 0.05, 0.7);
    // TRIP neon on the summit
    const ig = ignite(t, T.key - 0.02, 0.25, 9); TRIPN.visible = ig > 0; tripHalo.visible = ig > 0; tripFrame.visible = t > T.key + 0.2;
    TRIPN.scale.setScalar(t > T.key ? 0.7 + 0.3 * E.outBack(seg(t, T.key, T.key + 0.35), 3) : 1); tripHalo.scale.setScalar(18 + Math.sin(t * 6));
  });
  return set;
}

// ---------------------------------------------------------------- camera / props helpers
const GEAR = {};
const stickUp = (on) => (ctx) => { const st = GEAR.s ??= selfieStick(); P.wear(ctx.cast.trav, 'R', st); st.visible = on; };
const hatOn = (ctx) => { const h = GEAR.h ??= sunHat(); P.wear(ctx.cast.trav, 'head', h); h.visible = !(ctx.t > T.hawa + 0.05 && ctx.t < 20.6); };
const packOn = (ctx) => { const ch = ctx.cast.trav; if (!ch) return; const b = GEAR.b ??= backpack(); if (b.parent !== ch.root) ch.root.add(b); b.position.set(0, 1.05, -0.24); b.visible = true; };
const travGear = (stick = true) => P.chain(hatOn, stickUp(stick));
const gearOff = (ctx) => { for (const k of ['s', 'b', 'h']) if (GEAR[k]) GEAR[k].visible = false; };
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const camTalk = (a, b) => [[a, b]];

export default defineVideo({
  cast: {
    trav: { size: 0.5, body: { color: ORANGE, pattern: 'buttons', accent: '#c8452a' }, hair: { style: 'bowl', color: '#3a2418' }, expr: 'happy' },
    dost: { size: 0.48, body: { color: '#2f6fe0', pattern: 'stripes', accent: '#f2c230', count: 3 }, hair: { style: 'none', color: '#2a1a10' }, hat: { style: 'beanie', color: '#f2c230', band: '#e0413a' }, expr: 'excited' },
  },
  sets: { peaks, desk, app, camp },

  shots: [
    // ---- A. HOOK on the ridge (selfie POV, pull back to the range)
    cut({ id: 'hook', set: 'peaks', start: 0,
      camera: [{ t: 0, pos: [0.25, 1.72, 0.95], look: [0, 1.6, 0], fov: 52, push: 0.03, arc: 0.8 },
        { t: 0.35, frames: 16, pos: [0.9, 1.6, 3.0], look: [-0.1, 1.6, -2], fov: 60, push: 0.05, arc: 2.2, ease: 'outCubic' }],
      update: P.chain(travGear(), P.camFx({ punch: [[T.tha, 0.1, 0.2]], hits: [0.38], hitAmp: 0.04, shake: 0.006 })),
      actors: { trav: { at: [0, 0, 0], face: 10, track: [{ t: -0.2, pose: ['holdUp', { headTilt: 8 }], expr: 'excited' }, { t: 0.7, pose: ['holdUp', { headTurn: -10 }] }, { t: T.tha, pose: ['holdUp', { headTilt: -10 }], expr: 'happy' }], talk: camTalk(0.05, 1.9) } },
    }),
    cut({ id: 'phone', set: 'peaks', start: 2.2,
      camera: [{ t: 2.1, pos: [-3.6, 2.6, -3.1], look: [-6.5, 2.4, -6.5], fov: 54, push: 0.06, arc: -1.5 }],
      update: P.camFx({ hits: [T.nahi + 0.05], hitAmp: 0.08, punch: [[T.nahi, 0.1, 0.18]] }),
    }),
    // ---- B. every morning in front of the mountains
    cut({ id: 'sunrise', set: 'peaks', start: 4.85,
      camera: [{ t: 4.7, pos: [3, 7.5, 8], look: [4, 3, -60], fov: 54, push: 0.06, arc: -1.2, rise: 0.25 }],
    }),
    shot({ id: 'pahaad', set: 'peaks', start: 5.9,
      camera: [{ t: 5.7, pos: [-1.6, 0.6, 2.6], look: [0.4, 4.5, -20], fov: 60, push: 0.05, arc: 2.5 }],
      update: P.chain(travGear(), P.camFx({ punch: [[T.pahaad, 0.08, 0.25]] })),
      actors: { trav: { at: [0.4, 0, -0.6], face: 200, track: [{ t: 5.6, pose: ['holdUp', { headNod: 8 }], expr: 'happy' }, { t: T.saamne, pose: ['armsUp', { headNod: 10 }], expr: 'excited' }] } },
    }),
    cut({ id: 'bole', set: 'peaks', start: 7.15,
      camera: [{ t: 7.0, pos: [2.2, 1.5, 3.0], look: [-0.4, 1.3, -0.4], fov: 54, push: 0.06, arc: -2 }],
      update: P.chain(travGear()),
      actors: {
        trav: { at: [0, 0, 0], face: 15, track: [{ t: 6.9, pose: ['holdUp', { headTurn: 6 }], expr: 'happy' }], talk: camTalk(7.2, 8.3) },
        dost: { at: [-1.4, 0, -1.0], face: 30, track: [{ t: 6.9, pose: ['crossed', { headTilt: 8 }], expr: 'bored' }] },
      },
    }),
    // ---- C. vignettes: plan, kahani, dost ki bakwaas
    cut({ id: 'plan', set: 'peaks', start: 8.5,
      camera: [{ t: 8.4, pos: [-0.35, 1.75, 3.6], look: [-0.45, 1.95, 0], fov: 56, push: 0.07, arc: 2 }],
      update: P.chain(travGear(false), P.camFx({ punch: [[T.plan, 0.08, 0.18]] })),
      actors: { trav: { at: [0.25, 0, 0], face: -10, track: [{ t: 8.3, pose: ['point', { headTurn: -20 }], expr: 'excited' }, { t: T.plan, pose: ['mirror', 'point'], expr: 'smug' }], talk: camTalk(8.55, 9.6) } },
    }),
    cut({ id: 'kahani', set: 'peaks', start: 9.65,
      camera: [{ t: 9.55, pos: [0.9, 1.2, 3.0], look: [0.2, 1.7, 0], fov: 58, push: 0.05, arc: -2.5 }],
      update: P.chain(travGear(false), P.camFx({ dutch: -6 })),
      actors: { trav: { at: [-0.3, 0, 0], face: 20, track: [{ t: 9.5, pose: ['armsUp', { headTilt: 10 }], expr: 'excited' }, { t: T.kahani + 0.3, pose: ['shrug', { headTilt: -8 }], expr: 'smug' }], talk: camTalk(9.7, 10.8) } },
    }),
    cut({ id: 'dost', set: 'peaks', start: 10.85,
      camera: [{ t: 10.75, pos: [2.4, 1.6, 3.2], look: [0.6, 0.9, -0.8], fov: 56, push: 0.05, arc: 2 }],
      update: P.chain(travGear(false), P.camFx({ hits: [11.25], hitAmp: 0.08, dutch: 5 })),
      actors: {
        dost: { at: [-0.6, 0, -0.9], face: 80, track: [...P.walk({ from: [-0.6, 0, -0.9], to: [0.6, 0, -0.9], t0: 10.7, t1: 11.15, every: 3 }).map((k) => ({ ...k, face: 80 })), { t: 11.15, pose: 'fall', at: [0.7, 0.05, -0.9], rot: [0, 0, -70], expr: 'surprised' }, { t: 11.3, pose: ['fall', { ground: false }], at: [0.85, 0.2, -0.9], rot: [0, 0, -88], expr: 'dead' }] },
        trav: { at: [-1.2, 0, 0.2], face: 40, track: [{ t: 10.7, pose: 'hips', expr: 'happy' }, ...P.react('laugh', 11.3, { dur: 1.05 })] },
      },
    }),
    // ---- D. the raw clip: fillers, chuppi, hawa tez
    cut({ id: 'fillers', set: 'peaks', start: 12.35,
      camera: [{ t: 12.25, pos: [0.1, 1.45, 2.9], look: [0, 1.35, 0], fov: 50, push: 0.05, arc: 1.5 }],
      update: P.chain(travGear(), P.camFx({ punch: [[T.toh2, 0.06, 0.15], [T.basically, 0.06, 0.15], [T.matlab, 0.06, 0.15]], hits: [T.wo], hitAmp: 0.03 })),
      actors: { trav: { at: [0, 0, 0], face: 0, track: [{ t: 12.2, pose: ['holdUp', { headTilt: 6 }], expr: 'happy' }, ...P.loop({ t0: T.toh2, t1: 16.9, poses: [['holdUp', { headTurn: -12 }], ['holdUp', { headTilt: 10, headTurn: 8 }], ['holdUp', { headNod: 8 }]], every: 9, exprs: ['skeptical', 'happy', 'worried'] })], talk: camTalk(12.4, 16.9) } },
    }),
    cut({ id: 'fillers2', set: 'peaks', start: 14.95,
      camera: [{ t: 14.85, pos: [-2.0, 1.2, 1.9], look: [0.2, 1.6, -0.2], fov: 56, push: 0.06, arc: -2.5 }],
      update: P.chain(travGear(), P.camFx({ dutch: 7, shake: 0.006 })),
      actors: { trav: { at: [0, 0, 0], face: -15, track: [{ t: 14.8, pose: ['holdUp', { headTurn: -10 }], expr: 'worried' }, { t: T.wo, pose: ['shrug', { headTilt: 12 }], expr: 'skeptical' }], talk: camTalk(14.95, 16.9) } },
    }),
    cut({ id: 'chuppi', set: 'peaks', start: 17.0,
      camera: [{ t: 16.9, pos: [0.4, 1.6, 2.2], look: [0.05, 1.55, 0], fov: 46, push: 0.08, arc: 0.6 }],
      update: P.chain(travGear(), P.camFx({ zoom: [[T.chuppi, 18.7, 1.25]] })),
      grade: { saturation: 0.6 },
      actors: { trav: { at: [0, 0, 0], face: 0, track: [{ t: 16.9, pose: ['holdUp', { headTilt: 4 }], expr: 'neutral' }, { t: T.chuppi, pose: ['holdUp', { headTurn: 14 }], expr: 'bored' }], talk: camTalk(17.0, 17.6) } },
    }),
    cut({ id: 'hawa', set: 'peaks', start: 18.75,
      camera: [{ t: 18.65, pos: [-2.4, 1.3, 2.8], look: [0.4, 1.7, -0.6], fov: 58, push: 0.04, arc: 3 }],
      update: P.chain(travGear(), P.camFx({ hits: [T.hawa], hitAmp: 0.12, shake: (t) => (t > T.hawa ? 0.03 : 0.005), dutch: (t) => (t > T.hawa ? -9 : 0) })),
      actors: {
        trav: { at: [0, 0, 0], face: 20, track: [{ t: 18.6, pose: 'holdUp', expr: 'happy' }, { t: T.hawa, pose: ['cower', { lean: 14 }], expr: 'surprised' }, { t: T.tez, pose: ['shock', { lean: 10, headTurn: 30 }], expr: 'worried' }] },
        dost: { at: [-1.5, 0, -1.2], face: 40, track: [{ t: 18.6, pose: 'stand', expr: 'happy' }, { t: T.hawa + 0.1, pose: ['cower', { lean: 18 }], expr: 'surprised' }] },
      },
    }),
    // ---- E. the gallery of 50 clips, the weekend burns
    cut({ id: 'gallery', set: 'desk', start: 20.5,
      camera: [{ t: 20.4, pos: [-1.4, 1.6, 1.6], look: [0, 2.0, -2.9], fov: 58, push: 0.05, arc: 2.5 },
        { t: T.sab - 0.05, frames: 12, pos: [0.6, 2.2, 0.0], look: [0, 2.0, -2.9], fov: 56, push: 0.05, arc: -1.5, ease: 'inOutCubic' }],
      update: P.chain(gearOff, P.camFx({ punch: [[T.pachaas, 0.08, 0.18]], hits: [T.aisi], hitAmp: 0.03 })),
      actors: { trav: { at: [0.9, 0, -1.6], face: 200, track: [{ t: 20.3, pose: ['facepalm'], expr: 'sad' }] } },
    }),
    cut({ id: 'edit', set: 'desk', start: 22.9,
      camera: [{ t: 22.8, pos: [1.6, 1.35, 0.9], look: [0, 1.0, -0.4], fov: 54, push: 0.05, arc: -2 }],
      update: P.chain(gearOff, P.camFx({ shake: 0.004 })),
      actors: { trav: { at: [0, 0, 0.05], face: 180, track: [{ t: 22.7, pose: 'stand', at: [0.6, 0, 0.3], face: 200, expr: 'bored' }, { t: T.baitho - 0.1, pose: 'sit', at: [0, 0, 0.05], face: 180, expr: 'neutral' }, ...P.loop({ t0: T.baitho + 0.1, t1: T.weekend, poses: [['holdOut', { lean: 8 }], ['holdOut', { lean: 8, dy: -0.02 }]], every: 3, expr: 'worried' })] } },
    }),
    cut({ id: 'burn', set: 'desk', start: T.weekend - 0.35,
      camera: [{ t: 24.3, pos: [-1.2, 1.7, 1.0], look: [-2.9, 1.7, -0.6], fov: 52, push: 0.07, arc: 2 }],
      update: P.chain(gearOff, P.camFx({ hits: [T.gaya], hitAmp: 0.05 })),
      actors: { trav: { at: [0, 0, 0.05], face: 230, track: [{ t: 24.3, pose: ['sit', { headTurn: -30 }], expr: 'surprised' }, ...P.react('slump', T.gaya)] } },
    }),
    // ---- F. SHIFUCUT
    cut({ id: 'import', set: 'app', start: 25.95,
      camera: [{ t: 25.8, pos: [-2.8, 3.4, 3.6], look: [-1.0, 3.0, -3.5], fov: 56, push: 0.05, arc: 2.5 }],
      update: P.chain(gearOff, P.camFx({ punch: [[T.daalo, 0.08, 0.2]], hits: [T.daalo + 0.1], hitAmp: 0.03 })),
    }),
    cut({ id: 'cutFillers', set: 'app', start: 28.9,
      camera: [{ t: 28.8, pos: [-1.2, 3.6, 2.6], look: [-1.5, 3.0, -4], fov: 58, push: 0.05, arc: -2 }],
      update: P.chain(gearOff, P.camFx({ hits: [T.kate], hitAmp: 0.08 })),
    }),
    cut({ id: 'hawaGayab', set: 'app', start: 30.1,
      camera: [{ t: 30.0, pos: [2.6, 3.0, 2.2], look: [0.5, 3.0, -4], fov: 56, push: 0.05, arc: 2 }],
      update: P.chain(gearOff, P.camFx({ hits: [T.gayab], hitAmp: 0.06, dutch: (t) => (t > T.gayab ? 6 : 0) })),
    }),
    shot({ id: 'hookFly', set: 'app', start: 32.45,
      camera: [{ t: 32.3, pos: [0.2, 3.3, 2.4], look: [-0.5, 3.0, -4], fov: 56, push: 0.05, arc: -1.5 },
        { t: T.hook, frames: 14, pos: [-4.2, 4.4, 1.6], look: [-5.8, 4.3, -4], fov: 56, push: 0.05, arc: 1.5, ease: 'inOutCubic' }],
      update: P.chain(gearOff, P.camFx({ punch: [[T.mazedaar, 0.08, 0.2]], hits: [T.hook + 0.45], hitAmp: 0.05 })),
    }),
    cut({ id: 'caps', set: 'app', start: 35.65,
      camera: [{ t: 35.5, pos: [-0.3, 4.6, 2.6], look: [-0.3, 4.8, -4], fov: 60, push: 0.05, arc: -2 }],
      update: P.chain(gearOff, P.camFx({ hits: [T.captions + 0.1, T.captions + 0.35, T.khud + 0.1], hitAmp: 0.02 })),
    }),
    // ---- G. CAMPFIRE: memories become a vlog
    cut({ id: 'yaadon', set: 'camp', start: 37.15,
      camera: [{ t: 37.0, pos: [2.2, 1.5, 4.0], look: [-0.2, 1.5, 0.3], fov: 60, push: 0.05, arc: -2.5 }],
      update: P.chain(gearOff, P.camFx({ punch: [[T.yaadon, 0.08, 0.2]] })),
      actors: {
        trav: { at: [-1.25, 0, 0.3], face: 90, track: [{ t: 37.0, pose: ['sit', { headNod: -10 }], expr: 'happy' }, { t: T.yaadon, pose: ['sit', { headNod: -18, headTurn: 10 }], expr: 'closed' }] },
        dost: { at: [1.25, 0, 0.3], face: -90, track: [{ t: 37.0, pose: ['sit', { headTilt: 10 }], expr: 'happy' }] },
      },
    }),
    cut({ id: 'vlog', set: 'camp', start: 39.8,
      camera: [{ t: 39.7, pos: [0, 1.5, 3.6], look: [0, 2.0, 0.4], fov: 56, push: 0.06, arc: 2 }],
      update: P.chain(gearOff, P.camFx({ punch: [[T.vlog2, 0.08, 0.2], [T.hain, 0.06, 0.18]] })),
      actors: {
        trav: { at: [-1.25, 0, 0.3], face: 70, track: [{ t: 39.6, pose: ['sit', { headTurn: 20 }], expr: 'excited' }, ...P.react('cheer', T.dekh, { dur: 0.8, at: [-1.25, 0, 0.3] })] },
        dost: { at: [1.25, 0, 0.3], face: -70, track: [{ t: 39.6, pose: ['sit', { headTurn: -20 }], expr: 'surprised' }, { t: T.sab2, pose: ['armsUp'], at: [1.25, 0, 0.5], expr: 'excited' }] },
      },
    }),
    cut({ id: 'agli', set: 'camp', start: 42.75,
      camera: [{ t: 42.6, pos: [-2.4, 1.3, 3.2], look: [-0.7, 2.2, 0.3], fov: 56, push: 0.05, arc: 2.5 }],
      update: P.chain(gearOff, P.camFx({ hits: [T.mat], hitAmp: 0.07 })),
      actors: { trav: { at: [-1.25, 0, 0.3], face: 60, track: [{ t: 42.6, pose: ['sit', { headTilt: 10 }], expr: 'worried' }, { t: T.mat, pose: ['point', { headTurn: -10 }], at: [-1.6, 0, 0.6], expr: 'angry' }] } },
    }),
    cut({ id: 'post', set: 'camp', start: 44.6,
      camera: [{ t: 44.5, pos: [2.4, 1.7, 3.8], look: [0.6, 2.0, 0.4], fov: 56, push: 0.05, arc: -2 }],
      update: P.chain(gearOff, P.camFx({ hits: [T.post2 + 0.05], hitAmp: 0.06, punch: [[T.post2, 0.08, 0.18]] })),
      actors: {
        trav: { at: [1.9, 0, 0.6], face: -60, track: [{ t: 44.5, pose: 'stand', expr: 'happy' }, { t: T.baatein, pose: 'pointFwd', expr: 'excited' }, { t: T.post2, pose: ['pointFwd', { lean: 10 }], expr: 'excited' }, ...P.react('cheer', T.post2 + 0.25, { dur: 0.6 })] },
      },
    }),
    // ---- H. CTA: save, then TRIP lights the summit
    cut({ id: 'save', set: 'camp', start: 46.85,
      camera: [{ t: 46.7, pos: [0.6, 1.4, 3.4], look: [0, 2.2, 0.4], fov: 54, push: 0.06, arc: 1.5 }],
      update: P.chain(gearOff, P.camFx({ hits: [T.save + 0.25], hitAmp: 0.03 })),
      actors: {
        trav: { at: [-1.25, 0, 0.3], face: 60, track: [{ t: 46.7, pose: ['sit', { headTilt: 6 }], expr: 'happy' }] },
        dost: { at: [1.25, 0, 0.3], face: -60, track: [{ t: 46.7, pose: 'sit', expr: 'happy' }] },
      },
    }),
    cut({ id: 'key', set: 'camp', start: 48.4,
      camera: [{ t: 48.3, pos: [0, 1.0, 5.0], look: [0, 2.4, 0], fov: 60, push: 0.02, arc: 0 },
        { t: 48.5, frames: 24, pos: [0, 1.6, 6.2], look: [0, 13.0, -24], fov: 50, push: 0.03, arc: 0.8, ease: 'inOutCubic' }],
      update: P.chain(gearOff, P.camFx({ hits: [T.key + 0.08], hitAmp: 0.06 })),
      actors: {
        trav: { at: [-1.5, 0, 1.2], face: 180, track: [{ t: 48.3, pose: 'stand', expr: 'happy' }, ...P.react('cheer', T.key, { dur: 0.85 })] },
        dost: { at: [1.5, 0, 1.2], face: 180, track: [{ t: 48.3, pose: 'stand', expr: 'happy' }, ...P.jump({ t0: T.key + 0.1, from: [1.5, 0, 1.2], h: 0.4, dur: 0.45, land: 'armsUp', expr: 'excited' })] },
      },
    }),
  ],

  fx: [
    fx.flash({ t: 0.38, frames: 3, strength: 0.25, bloom: 0.4, color: '#fff0d8' }),
    fx.flash({ t: T.nahi, frames: 3, strength: 0.25, bloom: 0.3, color: '#ffd0d0' }),
    fx.flash({ t: T.hawa, frames: 3, strength: 0.2, bloom: 0.3, color: '#e8f4ff' }),
    fx.flash({ t: T.kate, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffd8c8' }),
    fx.flash({ t: T.hook + 0.45, frames: 3, strength: 0.3, bloom: 0.5, color: '#fff0c0' }),
    fx.flash({ t: T.post2, frames: 3, strength: 0.25, bloom: 0.4, color: '#d0fff8' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.4, bloom: 0.7, color: '#ffe0c0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: T.chuppi, gainDb: -14 }, { t: T.hawa, gainDb: 0 }, { t: 46.85, gainDb: -4 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      { t: 0.35, file: 'audio/whoosh.wav', peakDb: -14 },
      { t: T.tha, file: 'audio/bubble.wav', peakDb: -22 },
      { t: 2.2, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.post, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.nahi, file: 'audio/punch.wav', peakDb: -15 },
      { t: 4.85, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.pahaad, file: 'audio/whoosh.wav', peakDb: -22 },
      { t: T.aaj, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.kal, file: 'audio/bubble.wav', peakDb: -21 },
      { t: 11.2, file: 'audio/thud.wav', peakDb: -13 },
      { t: T.bakwaas, file: 'audio/fail.wav', peakDb: -18 },
      { t: 12.35, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.toh2, file: 'audio/click.wav', peakDb: -22 },
      { t: T.basically, file: 'audio/click.wav', peakDb: -22 },
      { t: T.matlab, file: 'audio/click.wav', peakDb: -22 },
      { t: T.wo, file: 'audio/click.wav', peakDb: -22 },
      { t: T.hawa, file: 'audio/whoosh.wav', peakDb: -12 },
      { t: T.tez, file: 'audio/swoosh.wav', peakDb: -16 },
      { t: 20.5, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.pachaas, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.aisi, file: 'audio/fail.wav', peakDb: -22 },
      { t: T.weekend, file: 'audio/poof.wav', peakDb: -16 },
      { t: T.gaya, file: 'audio/thud.wav', peakDb: -17 },
      { t: 25.95, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.daalo, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.kate, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.gayab, file: 'audio/whoosh.wav', peakDb: -17 },
      { t: T.mazedaar, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.hook, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.hook + 0.45, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.captions + 0.25, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.khud, file: 'audio/pop.wav', peakDb: -22 },
      { t: 37.15, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.ab, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.dekh, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.mat, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.post2, file: 'audio/click.wav', peakDb: -16 },
      { t: T.post2 + 0.05, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: 48.5, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
