// "Ek chhoti dukaan, ek naya product..." (keyword BRAND). Voiceover: ElevenLabs Rudra, 48.8 s.
// Small-business story: daylight bazaar lane + clothing shop -> ShifuCut (silk palette) -> bazaar payoff.
// Shared helpers in ../_pro/pro.js (see ../_pro/README.md).
//   node engine/render.mjs videos/dukaan-brand
import { defineVideo, Set3D, world, fx, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json, ElevenLabs)
const T = {
  ek: 0.0, chhoti: 0.32, dukaan: 0.72, naya: 1.68, product: 2.0, ad: 3.04, budget: 3.64, zero: 4.16,
  dukaan2: 5.08, didi: 5.68, phone: 6.16, uthaya: 6.4, product2: 7.28, bolna: 8.24, kiya: 8.88,
  accha: 9.76, dekho: 10.8, yeh: 10.68, matlab: 11.44, iska: 12.12, kapda: 12.32, haan: 13.2, price: 14.08, bhi: 14.32,
  atak: 15.12, atak2: 15.44, dukaan3: 16.32, shor: 16.96, beech: 17.44,
  aisi: 18.28, video: 18.68, post: 18.88, karein: 19.12, ghabraahat: 19.96,
  phir: 21.24, clip: 21.6, shifu: 22.0, gayi: 22.72,
  fillers: 23.44, kate: 23.8, lambe: 24.56, pause: 25.04, gayab: 25.6,
  unki: 26.64, sabse: 27.0, sachchi: 27.48, line: 28.0, yeh2: 28.64, kapda2: 28.88, maine: 29.24, khud: 29.56, chuna: 29.8, hai: 30.16,
  reel: 30.72, pehli: 31.36, line2: 31.68, ban: 31.92,
  captions: 32.88, lage: 33.28, minutes: 34.0, ad2: 34.84, reel2: 35.36,
  bina: 36.08, agency: 36.6, bina2: 37.2, model: 37.52,
  ab: 38.4, customer: 38.72, aake: 39.2, wahi: 39.6, line3: 39.96, dohraate: 40.12,
  brand: 41.2, bada: 41.76, nahi: 42.0, chahiye: 42.48, baat: 43.52, sachchi2: 43.92, chahiye2: 44.64,
  save: 46.0, comment: 47.12, key: 47.92, end: 48.8,
};

const PINK = '#e8287a', GOLD = '#ffc23a', TEAL = '#1fb5a6', ORNG = '#ff7a1a', RED = '#ff2b3b', INKC = '#1a1220', CREAM = '#fff4e0', GRN = '#2fc46a';
const FAB = ['#e8287a', '#ffb300', '#1fb5a6', '#7a3cff', '#ff5a2a', '#2a8cff', '#c2185b', '#2fc46a'];

// ---------------------------------------------------------------- 2D drawings
function drawBubble(g, w, h, s, { bg = '#ffffff', fg = INKC, rim = INKC } = {}) {
  g.fillStyle = bg; rr(g, 8, 8, w - 16, h * 0.74, h * 0.22); g.fill(); g.lineWidth = 8; g.strokeStyle = rim; g.stroke();
  g.beginPath(); g.moveTo(w * 0.3, h * 0.76); g.lineTo(w * 0.24, h * 0.97); g.lineTo(w * 0.44, h * 0.78); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = bg; g.fillRect(w * 0.29, h * 0.72, w * 0.16, 12);
  txt(g, s, w / 2, h * 0.41, fit(g, s, h * 0.32, w * 0.84), fg);
}
function drawFacade(g, w, h, { base, trim, label, labelBg, awn, shutter }) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  const r = mulberry32(base.length * 13 + label.length);
  for (let i = 0; i < 400; i++) { g.fillStyle = `rgba(0,0,0,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 6 + r() * 20, 4 + r() * 10); }
  // upper floor windows
  for (let i = 0; i < 3; i++) { const x = w * (0.12 + i * 0.3); g.fillStyle = trim; g.fillRect(x - 8, h * 0.1 - 8, w * 0.18 + 16, h * 0.22 + 16); g.fillStyle = '#3a5a7a'; g.fillRect(x, h * 0.1, w * 0.18, h * 0.22); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x + 6, h * 0.1 + 6, w * 0.05, h * 0.18); }
  // shop sign band
  g.fillStyle = labelBg; g.fillRect(w * 0.04, h * 0.42, w * 0.92, h * 0.12); txt(g, label, w / 2, h * 0.485, fit(g, label, h * 0.08, w * 0.84), '#ffffff');
  // awning stripes
  for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? awn : '#fff6e8'; g.fillRect((i * w) / 12, h * 0.55, w / 12 + 1, h * 0.07); }
  // shutter / open shop
  if (shutter) { g.fillStyle = '#8a8e96'; g.fillRect(w * 0.08, h * 0.62, w * 0.84, h * 0.38); g.fillStyle = '#6a6e76'; for (let y = h * 0.64; y < h; y += 12) g.fillRect(w * 0.08, y, w * 0.84, 3); }
  else { g.fillStyle = '#3a2a22'; g.fillRect(w * 0.08, h * 0.62, w * 0.84, h * 0.38); for (let i = 0; i < 14; i++) { g.fillStyle = FAB[(i + label.length) % FAB.length]; g.fillRect(w * (0.1 + i * 0.058), h * 0.66, w * 0.045, h * (0.12 + r() * 0.15)); } }
}
function drawBillboard(g, w, h) {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1a2a6a'); gr.addColorStop(1, '#6a1a5a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16);
  txt(g, 'YOUR AD HERE', w / 2, h * 0.3, fit(g, 'YOUR AD HERE', h * 0.17, w * 0.86), '#ffffff');
  txt(g, 'TV · PRINT · BILLBOARD', w / 2, h * 0.55, fit(g, 'TV · PRINT · BILLBOARD', h * 0.08, w * 0.8), '#bfd0ff');
  txt(g, 'from ₹5,00,000', w / 2, h * 0.76, fit(g, 'from ₹5,00,000', h * 0.11, w * 0.8), GOLD);
}
function drawTag(g, w, h, s, col = GOLD) {
  g.fillStyle = col; g.beginPath(); g.moveTo(w * 0.22, 6); g.lineTo(w - 6, 6); g.lineTo(w - 6, h - 6); g.lineTo(w * 0.22, h - 6); g.lineTo(6, h / 2); g.closePath(); g.fill();
  g.lineWidth = 8; g.strokeStyle = INKC; g.stroke(); g.fillStyle = INKC; g.beginPath(); g.arc(w * 0.2, h / 2, h * 0.08, 0, 7); g.fill();
  txt(g, s, w * 0.6, h * 0.53, fit(g, s, h * 0.5, w * 0.66), INKC);
}
function drawX(g, w, h) { g.lineCap = 'round'; g.strokeStyle = INKC; g.lineWidth = w * 0.2; g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke(); g.strokeStyle = RED; g.lineWidth = w * 0.13; g.stroke(); }
function drawDidiFace(g, cx, cy, R) {
  g.lineWidth = R * 0.08; g.strokeStyle = INKC;
  g.fillStyle = PINK; rr(g, cx - R * 1.2, cy + R * 0.8, R * 2.4, R * 1.6, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = GOLD; g.beginPath(); g.moveTo(cx - R * 1.1, cy + R * 0.9); g.lineTo(cx + R * 0.6, cy + R * 2.4); g.lineTo(cx + R * 0.2, cy + R * 2.4); g.lineTo(cx - R * 1.2, cy + R * 1.3); g.closePath(); g.fill();
  g.fillStyle = '#f6e0cc'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#1a1012'; g.beginPath(); g.arc(cx, cy - R * 0.1, R * 1.04, Math.PI * 1.02, Math.PI * 1.98); g.fill(); g.beginPath(); g.arc(cx, cy - R * 1.05, R * 0.38, 0, 7); g.fill();
  g.fillStyle = RED; g.beginPath(); g.arc(cx, cy - R * 0.4, R * 0.07, 0, 7); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.05, R * 0.1, 0, 7); g.fill(); }
  g.lineWidth = R * 0.09; g.beginPath(); g.arc(cx, cy + R * 0.25, R * 0.32, 0.2, Math.PI - 0.2); g.stroke();
}
function drawAdReel(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a0a2a'); gr.addColorStop(0.55, '#a0144a'); gr.addColorStop(1, '#ffb347'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // draped fabric waves
  for (let k = 0; k < 4; k++) { g.fillStyle = ['rgba(255,194,58,0.55)', 'rgba(31,181,166,0.5)', 'rgba(255,255,255,0.25)', 'rgba(232,40,122,0.6)'][k]; g.beginPath(); g.moveTo(0, h * (0.62 + k * 0.06)); for (let x = 0; x <= w; x += 10) g.lineTo(x, h * (0.62 + k * 0.06) + Math.sin(x * 0.02 + k) * 18); g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fill(); }
  drawDidiFace(g, w / 2, h * 0.36, w * 0.17);
  rr(g, w * 0.06, h * 0.05, w * 0.88, h * 0.1, 20); g.fillStyle = GOLD; g.fill(); txt(g, 'MAINE KHUD CHUNA HAI', w / 2, h * 0.1, fit(g, 'MAINE KHUD CHUNA HAI', h * 0.04, w * 0.8), INKC);
  rr(g, w * 0.12, h * 0.8, w * 0.76, h * 0.08, 20); g.fillStyle = '#ffffff'; g.fill(); txt(g, 'yeh kapda', w / 2, h * 0.84, h * 0.04, INKC);
}
function drawSave(g, w, h) { g.fillStyle = GOLD; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill(); g.lineWidth = w * 0.04; g.strokeStyle = INKC; g.stroke(); txt(g, 'SAVE', w / 2, h * 0.4, h * 0.14, INKC); }
function drawClipFilm(g, w, h) {
  g.fillStyle = '#16101a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f0e6d8';
  for (let i = 0; i < 8; i++) { g.fillRect(i * 64 + 14, 8, 30, 14); g.fillRect(i * 64 + 14, h - 22, 30, 14); }
  for (let i = 0; i < 2; i++) { g.save(); g.translate(i * 256 + 12, 32); const gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, '#5a2a1a'); gr.addColorStop(1, '#1a0a14'); g.fillStyle = gr; g.fillRect(0, 0, 232, 96); drawDidiFace(g, 116, 40, 22); g.restore(); }
}

// ---------------------------------------------------------------- small props
function phoneProp() {
  const g = new THREE.Group();
  g.add(world.box({ size: [0.09, 0.17, 0.018], at: [0, 0, 0], color: '#0c0c10', shadow: false }));
  g.add(world.quad({ size: [0.078, 0.15], at: [0, 0, 0.0095], material: neon('#ffd0e0', 0.6) }));
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), neon(RED, 2)); rec.position.set(0.028, 0.065, -0.012); g.add(rec);
  g.scale.setScalar(1.7);
  return g;
}
function scooter(col) {
  const g = new THREE.Group();
  const body = world.box({ size: [1.2, 0.35, 0.36], at: [0, 0.5, 0], color: col }); g.add(body);
  g.add(world.box({ size: [0.5, 0.1, 0.34], at: [-0.15, 0.73, 0], color: '#2a2228' }));
  g.add(world.box({ size: [0.12, 0.6, 0.08], at: [0.52, 0.88, 0], color: '#3a3a44' }));
  g.add(world.box({ size: [0.06, 0.06, 0.6], at: [0.52, 1.18, 0], color: '#3a3a44' }));
  for (const x of [-0.42, 0.45]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 14), toon('#141418')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.2, 0); g.add(w); }
  const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), neon('#fff2c0', 1.0)); lamp.position.set(0.6, 0.98, 0); g.add(lamp);
  // rider
  g.add(world.box({ size: [0.32, 0.5, 0.3], at: [-0.12, 1.05, 0], color: FAB[col.length % FAB.length] }));
  const hd = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), toon('#2a2a34')); hd.position.set(-0.08, 1.45, 0); g.add(hd);
  return g;
}

// ---------------------------------------------------------------- SET: bazaar lane + Didi's shop (daylight)
function bazaar() {
  const set = new Set3D({
    background: '#ffd9a8', fog: { color: '#ffe2bc', density: 0.012 },
    grade: { vignette: 0.28, vignetteColor: '#3a1a0a', saturation: 1.12, contrast: 1.04, tint: '#fff4e8' },
    bloom: { strength: 0.6, radius: 0.5, threshold: 1.05 }, charTint: '#fff6ec',
  });
  set.add(world.sky({ top: '#5aa8ff', bottom: '#ffe0b0', clouds: 22, seed: 7 }));
  // lane: worn paving
  const paveTex = world.drawnTexture(512, 512, (g, w, h) => { g.fillStyle = '#b8a084'; g.fillRect(0, 0, w, h); const r = mulberry32(5); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { g.fillStyle = `hsl(30,${18 + r() * 10}%,${52 + r() * 12}%)`; rr(g, x * 64 + (y % 2) * 32 + 3, y * 64 + 3, 58, 58, 8); g.fill(); } });
  set.add(world.ground({ radius: 60, color: '#ffffff', map: paveTex, tile: 4 }));
  // --- Didi's shop (front open at z=-1.5)
  const S = new THREE.Group(); S.position.set(0, 0, 0); set.add(S);
  S.add(world.box({ size: [4.4, 0.2, 3.2], at: [0, 0.1, -3.0], color: '#c9a27a' }));                 // plinth
  S.add(world.box({ size: [0.2, 3.4, 3.2], at: [-2.2, 1.7, -3.0], color: '#f2c14e' }));               // side walls
  S.add(world.box({ size: [0.2, 3.4, 3.2], at: [2.2, 1.7, -3.0], color: '#f2c14e' }));
  S.add(world.box({ size: [4.4, 3.4, 0.2], at: [0, 1.7, -4.6], color: '#f7d774' }));                  // back wall
  S.add(world.box({ size: [4.6, 0.25, 3.4], at: [0, 3.45, -3.0], color: '#e0a83a' }));                // roof slab
  S.add(world.box({ size: [4.8, 2.6, 0.3], at: [0, 4.8, -4.2], color: '#e88a5a' }));                  // upper floor
  // shelves of fabric rolls on the back wall
  for (let k = 0; k < 3; k++) {
    S.add(world.box({ size: [3.8, 0.06, 0.5], at: [0, 1.0 + k * 0.72, -4.25], color: '#8a5a3a' }));
    for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.46, 14), toon(FAB[(i + k * 3) % FAB.length])); c.rotation.x = Math.PI / 2; c.position.set(-1.7 + i * 0.42, 1.17 + k * 0.72, -4.2); S.add(c); }
  }
  // folded stacks on side shelves
  for (const sx of [-1.85, 1.85]) for (let k = 0; k < 5; k++) S.add(world.box({ size: [0.5, 0.12, 0.45], at: [sx, 0.35 + k * 0.13, -3.2], color: FAB[(k * 3 + (sx > 0 ? 1 : 0)) % FAB.length] }));
  // counter with glass top + new product bolt
  S.add(world.box({ size: [2.6, 0.9, 0.6], at: [0, 0.45, -1.95], color: '#7a3a2a' }));
  S.add(world.box({ size: [2.7, 0.05, 0.66], at: [0, 0.92, -1.95], color: '#8aa8a8' }));
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 18), toon(PINK)); bolt.rotation.z = Math.PI / 2; bolt.position.set(0.85, 1.06, -1.85); S.add(bolt);
  const boltBand = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.08, 18), toon(GOLD)); boltBand.rotation.z = Math.PI / 2; boltBand.position.set(0.85, 1.06, -1.85); S.add(boltBand);
  // unfurling fabric (kapda) hangs from the counter edge toward the camera
  const kapdaTex = world.drawnTexture(256, 512, (g, w, h) => { g.fillStyle = PINK; g.fillRect(0, 0, w, h); g.fillStyle = GOLD; for (let y = 20; y < h; y += 60) for (let x = 16; x < w; x += 48) { g.beginPath(); g.arc(x + ((y / 60) % 2) * 24, y, 9, 0, 7); g.fill(); } g.fillStyle = GOLD; g.fillRect(0, h - 40, w, 24); g.fillRect(0, 0, 14, h); g.fillRect(w - 14, 0, 14, h); });
  const kapda = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.3, 1, 12), toon('#ffffff', { map: kapdaTex, side: THREE.DoubleSide })); kapda.geometry.translate(0, -0.65, 0); kapda.position.set(0.25, 1.12, -1.6); set.add(kapda);
  const kPos = kapda.geometry.attributes.position; const kBase = Float32Array.from(kPos.array);
  // dupattas hanging from a rod at the shop front
  S.add(world.box({ size: [4.3, 0.04, 0.04], at: [0, 3.12, -1.55], color: '#c0a060' }));
  const dups = [];
  for (let i = 0; i < 9; i++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 1.1), toon(FAB[(i * 5) % FAB.length], { side: THREE.DoubleSide })); q.geometry.translate(0, -0.55, 0); const x = -2.0 + i * 0.5; if (Math.abs(x) < 0.7) continue; q.position.set(x, 3.1, -1.5); S.add(q); dups.push({ q, i }); }
  // marigold garland (catenary) across the shop front
  const MG = 70; const mg = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), toon('#ffffff'), MG); const M4 = new THREE.Matrix4(); const cc = new THREE.Color();
  for (let i = 0; i < MG; i++) { const u = i / (MG - 1); const x = -2.15 + u * 4.3; const y = 3.3 - Math.sin(u * Math.PI * 3) ** 2 * 0.22; M4.makeTranslation(x, y, -1.38); mg.setMatrixAt(i, M4); mg.setColorAt(i, cc.set(i % 3 ? '#ff9a1a' : '#ffd21a')); }
  S.add(mg);
  // shop shutter (rolls up in the hook)
  const shTex = world.drawnTexture(256, 256, (g, w, h) => { g.fillStyle = '#9aa0a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a8088'; for (let y = 0; y < h; y += 14) g.fillRect(0, y, w, 4); });
  const shutter = world.quad({ size: [4.2, 3.2], at: [0, 1.75, -1.32], material: toon('#ffffff', { map: shTex }) }); set.add(shutter);
  // shop sign
  const signBoard = sign(3.8, 0.7, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#7a0a3a'); gr.addColorStop(1, '#c2185b'); g.fillStyle = gr; rr(g, 4, 4, w - 8, h - 8, 22); g.fill(); g.lineWidth = 10; g.strokeStyle = GOLD; g.stroke(); txt(g, 'DIDI KI DUKAAN', w / 2, h * 0.5, fit(g, 'DIDI KI DUKAAN', h * 0.48, w * 0.86), '#ffffff'); }, { px: 200, at: [0, 3.82, -1.25], order: 1 });
  set.add(signBoard);
  const keySign = neonText('BRAND', { w: 2.9, h: 0.9, color: GOLD, at: [0, 3.84, -1.12], intensity: 0.95, order: 4 }); set.add(keySign);
  const keyHalo = halo(GOLD, 3.2, 0.25, [0, 3.84, -1.0]); set.add(keyHalo);
  const shopHalo = halo('#ffcf6a', 5.5, 0.3, [0, 1.8, -1.2]); set.add(shopHalo);
  const shopEmbers = P.embers({ center: [0, 0.6, -1.2], size: [4, 0.3, 1], count: 50, rise: 1.6, life: 2.2, color: '#ffd36a', intensity: 1.6, mote: 0.04, seed: 11 }); set.add(shopEmbers);
  // --- neighbouring shops (left / right) + opposite row
  const bld = (x, z, w, label, base, awn, labelBg, ry, shutterOn) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; set.add(g);
    g.add(world.box({ size: [w, 5.6, 3], at: [0, 2.8, -1.6], color: base }));
    g.add(sign(w, 5.6, (gg, W, H) => drawFacade(gg, W, H, { base, trim: '#fff1d8', label, labelBg, awn, shutter: shutterOn }), { px: 90, at: [0, 2.8, -0.09] }));
    const aw = world.box({ size: [w * 0.95, 0.06, 0.9], at: [0, 2.45, 0.35], color: awn }); aw.rotation.x = 0.28; g.add(aw);
    return g;
  };
  bld(-4.75, -1.4, 4.8, 'MOBILE REPAIR', '#7ac0d8', '#2a6ad8', '#1a3a8a', 0, true);
  bld(4.75, -1.4, 4.8, 'MITHAI · SWEETS', '#f2a0b8', '#e8287a', '#8a1a4a', 0, false);
  bld(-9.6, -1.4, 4.8, 'CHAI CORNER', '#c8e07a', '#2f9a4a', '#1a5a2a', 0, false);
  bld(9.6, -1.4, 4.8, 'TAILOR', '#f0c08a', '#ff7a1a', '#8a3a0a', 0, false);
  bld(-4.0, 8.6, 5.2, 'KIRANA STORE', '#e8d07a', '#ff5a2a', '#7a2a0a', Math.PI, false);
  bld(1.6, 8.6, 5.2, 'BANGLES', '#b8a0e8', '#7a3cff', '#3a1a8a', Math.PI, false);
  bld(7.2, 8.6, 5.2, 'SHOES', '#9ad8c0', '#1fb5a6', '#0a5a4a', Math.PI, true);
  // overhead wires + bunting across the lane
  for (const z of [0.5, 4.5]) { const wire = world.box({ size: [24, 0.02, 0.02], at: [0, 4.7, z], color: '#2a2a2a', shadow: false }); set.add(wire); for (let i = 0; i < 26; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 3), toon(FAB[i % FAB.length])); f.rotation.x = Math.PI; f.position.set(-12 + i * 0.95, 4.52, z); set.add(f); } }
  // --- billboard (ad budget zero) on poles above the left shop
  const BB = new THREE.Group(); BB.position.set(-4.6, 7.3, -2.8); BB.rotation.y = 0.35; set.add(BB);
  for (const x of [-1.6, 1.6]) BB.add(world.box({ size: [0.16, 3.2, 0.16], at: [x, -1.6, -0.1], color: '#3a3a44' }));
  BB.add(world.box({ size: [5.0, 2.7, 0.2], at: [0, 0.4, -0.15], color: '#14141c' }));
  BB.add(sign(4.8, 2.5, drawBillboard, { px: 110, at: [0, 0.4, -0.02], order: 1 }));
  const zeroTag = sign(2.4, 0.95, (g, w, h) => drawTag(g, w, h, 'AD BUDGET ₹0', GOLD), { px: 200, at: [0.2, -0.65, 0.4], rot: [0, 0, -0.12], order: 5 }); BB.add(zeroTag);
  // --- the price tag swinging off the kapda
  const priceTag = sign(0.42, 0.2, (g, w, h) => drawTag(g, w, h, '₹ 499', '#9fffc8'), { px: 260, at: [0.5, 1.0, -1.45], order: 5 }); set.add(priceTag);
  const naya = pill(0.42, 0.14, 'NAYA!', { at: [0.85, 1.32, -1.75], bg: PINK, fg: '#ffffff', rim: GOLD }); set.add(naya);
  set.add(fx.burst({ at: [0.85, 1.15, -1.7], t0: T.naya, count: 30, speed: 1.4, gravity: 1.5, life: 0.8, color: '#ffe0a0', mote: 0.025, intensity: 1.6, dir: [0, 1, 1], cone: 1, seed: 3 }));
  // --- filler tags floating from Didi's mouth
  const FILL = [['ACCHA TOH...', T.accha], ['YEH DEKHO', T.yeh], ['MATLAB...', T.matlab], ['HAAN TOH', T.haan]];
  const fills = FILL.map(([s, t0], i) => { const q = pill(0.5, 0.14, s, { at: [0, 0, 0], bg: '#4a3a4a', fg: '#ffffff', rim: '#c8b8d8' }); set.add(q); return { q, t0, i }; });
  const atak = [0, 1].map((k) => { const q = pill(0.5, 0.16, 'ATAK...', { at: [0, 0, 0], bg: '#2a2a3a', fg: '#ffffff', rim: '#9a9ab8' }); set.add(q); return q; });
  // --- noise: scooters + honks
  const scooters = [['#e8287a', 1.4, 3.6, 15.7], ['#2a8cff', 2.6, -3.2, 16.35], ['#ffb300', 1.0, 4.4, 16.95], ['#2fc46a', 3.0, -2.8, 17.6]].map(([c, z, sp, off]) => { const g = scooter(c); set.add(g); return { g, z, sp, off }; });
  const honks = ['PEEP PEEP!', 'HONK!', 'BHAIYA, SIDE!', 'PEEEP!'].map((s, i) => { const q = sign(0.9, 0.42, (g, w, h) => drawBubble(g, w, h, s, { bg: ['#ffe14a', '#ff9ab8', '#9fe8ff', '#ffe14a'][i] }), { px: 220, at: [0, 0, 0], order: 5 }); set.add(q); return q; });
  const rings = [0, 1, 2].map((k) => { const m = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 6, 40), neon('#ffffff', 0.8)); set.add(m); return m; });
  // passers-by (simple figures)
  const walkers = []; const rw = mulberry32(21);
  for (let i = 0; i < 7; i++) { const g = new THREE.Group(); g.add(world.box({ size: [0.36, 0.7, 0.24], at: [0, 0.9, 0], color: FAB[(i * 3 + 1) % FAB.length] })); g.add(world.box({ size: [0.3, 0.55, 0.2], at: [0, 0.28, 0], color: '#3a3a4a' })); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), toon('#e0b898')); hd.position.y = 1.42; g.add(hd); set.add(g); walkers.push({ g, z: 3.2 + rw() * 2.6, sp: (rw() < 0.5 ? -1 : 1) * (0.7 + rw() * 0.5), off: rw() * 24 }); }
  // --- ghabraahat: post dialog + sweat
  const postDlg = sign(0.42, 0.28, (g, w, h) => { g.fillStyle = '#ffffff'; rr(g, 6, 6, w - 12, h - 12, 26); g.fill(); g.lineWidth = 8; g.strokeStyle = INKC; g.stroke(); txt(g, 'POST KAREIN?', w / 2, h * 0.3, fit(g, 'POST KAREIN?', h * 0.16, w * 0.8), INKC); rr(g, w * 0.1, h * 0.56, w * 0.36, h * 0.26, 20); g.fillStyle = GRN; g.fill(); txt(g, 'HAAN', w * 0.28, h * 0.69, h * 0.12, '#ffffff'); rr(g, w * 0.54, h * 0.56, w * 0.36, h * 0.26, 20); g.fillStyle = RED; g.fill(); txt(g, 'NAHI', w * 0.72, h * 0.69, h * 0.12, '#ffffff'); }, { px: 500, at: [0.16, 1.18, -1.98], rot: [0, -0.2, 0], order: 6 });
  set.add(postDlg);
  const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.16, 10), toon('#f0d0b8')); finger.rotation.x = Math.PI / 2; set.add(finger);
  const sweat = [0, 1, 2].map((k) => fx.burst({ at: [0.07 * (k - 1), 1.78, -2.25], t0: T.ghabraahat + k * 0.18, count: 6, speed: 0.6, gravity: 4, life: 0.8, color: '#9fe0ff', mote: 0.035, intensity: 1.2, dir: [k - 1, 1, 0.6], cone: 0.6, seed: 40 + k }));
  sweat.forEach((s) => set.add(s));
  const ghab = pill(0.7, 0.18, 'GHABRAAHAT!', { at: [-0.3, 1.86, -1.9], bg: '#3a1a3a', fg: '#ffffff', rim: '#ff9ab8' }); set.add(ghab);
  // --- customers' bubbles + queue sign
  const CB = [['YEH KAPDA KHUD CHUNA HAI!', [1.15, 2.4, 0.2], T.wahi - 0.05, '#ffe14a'], ['KHUD CHUNA HAI? WAAH!', [0.1, 2.75, 0.9], T.line3, '#9fe8ff'], ['MUJHE BHI WAHI!', [-0.85, 2.35, 0.6], T.dohraate + 0.12, '#ff9ab8']];
  const cbs = CB.map(([s, at, t0, bg]) => { const q = sign(s.length > 16 ? 1.2 : 0.9, 0.42, (g, w, h) => drawBubble(g, w, h, s, { bg }), { px: 240, at, order: 5 }); set.add(q); return { q, t0, at }; });
  // --- giant glossy brand balloon (inflates, then deflates)
  const BG = new THREE.Group(); BG.position.set(0, 5.0, 3.0); set.add(BG);
  const ballMat = new THREE.MeshStandardMaterial({ color: '#e8eefc', metalness: 0.1, roughness: 0.28, emissive: '#4a5470' });
  const ballon = new THREE.Mesh(new THREE.SphereGeometry(1.05, 32, 20), ballMat); BG.add(ballon);
  const brandFace = sign(1.7, 0.62, (g, w, h) => { txt(g, 'BIG BRAND', w / 2, h * 0.5, fit(g, 'BIG BRAND', h * 0.6, w * 0.9), '#0a1a3a'); }, { px: 220, at: [0, -0.62, 0.92], rot: [0.55, 0, 0], order: 4 }); BG.add(brandFace);
  const bgRing = neonFrame(2.4, 0.8, { color: '#7fb0ff', intensity: 0.7 }); bgRing.position.set(0, -1.35, 0.4); BG.add(bgRing);
  const shine = halo('#ffffff', 0.7, 0.45, [-0.4, 0.4, 0.95]); BG.add(shine);
  set.add(fx.burst({ at: [0, 4.6, 3.6], t0: T.nahi + 0.35, count: 60, speed: 3.2, gravity: 3, life: 1.0, color: '#d0d8f0', mote: 0.06, intensity: 1.4, dir: [0, 0, 1], cone: 1.4, seed: 66 }));
  const sachPill = pill(1.9, 0.42, 'BAAT SACHCHI ✓', { at: [0, 2.6, -0.95], bg: GRN, fg: '#ffffff', rim: '#ffffff' }); set.add(sachPill);
  const saveIcon = sign(0.34, 0.44, drawSave, { px: 220, at: [0.48, 1.7, -1.6], glowI: 0.3, order: 6 }); set.add(saveIcon);
  // key payoff bursts
  set.add(fx.burst({ at: [0, 3.84, -0.9], t0: T.key, count: 80, speed: 4, gravity: 3, life: 1.0, color: '#ffe0a0', mote: 0.05, intensity: 1.6, dir: [0, 0.2, 1], cone: 1.3, seed: 41 }));
  set.add(P.confetti({ at: [0, 4.6, 0.5], t0: T.key + 0.06, count: 180, speed: 4.5, gravity: 3, life: 2.0, colors: [GOLD, PINK, TEAL, '#ffffff', ORNG], size: 0.09, seed: 19 }));
  set.add(P.confetti({ at: [0, 3.0, -1.2], t0: T.ek + 0.1, count: 90, speed: 3, gravity: 3, life: 1.6, colors: [GOLD, PINK, ORNG], size: 0.06, seed: 23 }));
  set.add(fx.dust({ center: [0, 2.5, 2], size: [12, 4, 8], count: 60, color: '#fff2d8', mote: 0.03, intensity: 0.6 }));
  // lights: warm daylight
  set.add(world.ambient({ sky: '#fff0d8', ground: '#a07a5a', intensity: 0.95 }));
  set.add(world.sun({ from: [6, 12, 9], to: [0, 0, -1], color: '#ffe6c0', intensity: 1.05, area: 14, mapSize: 1024 }));
  const shopLamp = new THREE.PointLight('#ffd890', 1.6, 6, 1.4); shopLamp.position.set(0, 2.9, -2.6); set.add(shopLamp);

  set.onUpdate((t) => {
    // shutter rolls up in the first beat
    const up = E.outCubic(seg(t, 0.05, 0.7)); shutter.position.y = 1.75 + up * 3.4; shutter.visible = up < 0.99;
    // dupattas sway (breeze, stronger in the noise beat)
    const wind = t > T.atak && t < 18.2 ? 2.2 : 1;
    dups.forEach(({ q, i }) => { q.rotation.x = Math.sin(t * 2.1 + i) * 0.12 * wind - 0.05; q.rotation.z = Math.sin(t * 1.3 + i * 0.7) * 0.05 * wind; });
    // new product
    setS(naya, t > T.naya - 0.05 && t < 2.9 ? pop(t, T.naya - 0.05, 0.3, 3) : 0); naya.position.y = 1.32 + bob(t, 0.02, 1);
    // kapda unfurls on "kapda", ripples
    const ku = E.outBack(seg(t, T.kapda - 0.05, T.kapda + 0.45), 1.4); const kOn = t > T.kapda - 0.1 && t < 21.2;
    kapda.visible = kOn; kapda.scale.set(1, Math.max(0.01, ku), 1); kapda.rotation.x = -0.9 + 0.15 * Math.sin(t * 2.2);
    for (let i = 0; i < kPos.count; i++) { const y = kBase[i * 3 + 1]; kPos.array[i * 3 + 2] = Math.sin(t * 3 + y * 5) * 0.03 * (-y); }
    kPos.needsUpdate = true;
    setS(priceTag, t > T.price - 0.05 && t < 15.1 ? pop(t, T.price - 0.05, 0.3, 3) : 0); priceTag.rotation.z = Math.sin((t - T.price) * 7) * 0.4 * Math.exp(-Math.max(0, t - T.price) * 1.5);
    // billboard zero tag slams on "zero"
    setS(zeroTag, t > T.zero - 0.05 && t < 5.1 ? pop(t, T.zero - 0.05, 0.2, 3) : 0); zeroTag.position.z = 0.4 + (1 - seg(t, T.zero - 0.05, T.zero + 0.12)) * 1.6;
    // fillers float up from Didi's mouth (Didi head ~[0,1.6,-2.35])
    fills.forEach(({ q, t0, i }) => { const a = t - t0; const on = a > 0 && t < 15.1; setS(q, on ? pop(t, t0, 0.25, 2.5) : 0); if (on) { const side = i % 2 ? 1 : -1; q.position.set(side * (0.42 + Math.min(a, 2) * 0.06), 1.72 + i * 0.16 + Math.min(a, 2) * 0.05, -2.05); q.rotation.z = side * -0.12 + Math.sin(t * 3 + i) * 0.05; } });
    // atak atak glitch tags
    atak.forEach((q, k) => { const t0 = k ? T.atak2 : T.atak; const on = t > t0 && t < 16.3; setS(q, on ? pop(t, t0, 0.15, 3) : 0); q.position.set((k ? 0.4 : -0.4) + (flicker(t, k + 3, 18, 0.5) ? 0.03 : -0.03), 1.92 + k * 0.12, -2.0); });
    // scooters zip along the lane
    scooters.forEach(({ g, z, sp, off }) => { const L = 30; let x = (((t - off) * sp + L / 2) % L + L) % L - L / 2; g.position.set(x, 0, z); g.rotation.y = sp > 0 ? 0 : Math.PI; g.position.y = Math.abs(Math.sin(t * 9 + off)) * 0.015; });
    walkers.forEach(({ g, z, sp, off }) => { const L = 24; const x = ((t * sp + off) % L + L) % L - L / 2; g.position.set(x, Math.abs(Math.sin(t * 7 + off)) * 0.04, z); g.rotation.y = sp > 0 ? Math.PI / 2 : -Math.PI / 2; });
    // honks + sound rings in the shor beat
    const hOn = t > 15.9 && t < 18.25;
    honks.forEach((q, i) => { const t0 = 15.95 + i * 0.38; const s = scooters[i % scooters.length]; setS(q, hOn && t > t0 ? pop(t, t0, 0.22, 3) * (1 + 0.06 * Math.sin(t * 22)) : 0); q.position.set(s.g.position.x + 0.2, 2.05 + (i % 2) * 0.3, s.z); });
    rings.forEach((m, k) => { const s = scooters[k]; const a = ((t * 1.6 + k * 0.33) % 1); m.visible = hOn; m.position.set(s.g.position.x + 0.6, 1.0, s.z); m.scale.setScalar(0.3 + a * 2.2); m.material.opacity = 1 - a; m.material.transparent = true; });
    // ghabraahat
    const gOn = t > T.aisi - 0.1 && t < 21.25;
    setS(postDlg, gOn ? pop(t, T.post - 0.1, 0.3) * (1 + (t > T.ghabraahat ? 0.03 * Math.sin(t * 40) : 0)) : 0);
    finger.visible = gOn && t > T.karein - 0.2; const fh = Math.sin(t * 5) * 0.03; finger.position.set(0.08 + fh, 1.12 + Math.abs(fh), -1.88);
    setS(ghab, t > T.ghabraahat && t < 21.25 ? pop(t, T.ghabraahat, 0.25, 3) : 0); ghab.position.x = -0.3 + Math.sin(t * 30) * 0.01;
    // customers' bubbles
    cbs.forEach(({ q, t0, at }, i) => { setS(q, t > t0 && t < 41.25 ? pop(t, t0, 0.3, 2.5) : 0); q.position.y = at[1] + bob(t, 0.03, 1, i); });
    // brand balloon: inflate on "Brand", wobble, deflate after "nahi"
    const bOn = t > 41.1 && t < 43.55; BG.visible = bOn;
    const infl = E.outElastic(seg(t, T.brand - 0.05, T.brand + 0.7)); const defl = seg(t, T.nahi, T.nahi + 0.9);
    const sc = Math.max(0.001, infl * (1 - E.inBack(defl, 1.6) * 0.92));
    BG.scale.set(sc * (1 + Math.sin(t * 14) * 0.04 * defl), sc * (1 - defl * 0.35), sc); BG.position.y = 5.0 - defl * defl * 3.0; BG.rotation.z = defl * Math.sin(t * 18) * 0.4;
    ballMat.color.set('#c0c8d8').lerp(new THREE.Color('#6a7080'), defl);
    // shop glows (sachchi)
    const glow = t > T.baat - 0.2 && t < 45.5 ? E.outCubic(seg(t, T.baat - 0.2, T.baat + 0.6)) : t > T.key ? 1 : 0;
    shopHalo.visible = glow > 0.01; shopHalo.scale.setScalar(5.5 * (0.6 + 0.4 * glow) + Math.sin(t * 4) * 0.2); shopEmbers.object.visible = glow > 0.01;
    shopLamp.intensity = 1.6 + glow * 2.5;
    setS(sachPill, t > T.sachchi2 - 0.05 && t < 45.5 ? pop(t, T.sachchi2 - 0.05, 0.3) : 0); sachPill.position.y = 2.6 + bob(t, 0.03, 0.8);
    // CTA + payoff
    setS(saveIcon, t > T.save - 0.05 && t < T.comment + 0.3 ? E.outBack(seg(t, T.save - 0.05, T.save + 0.3), 2.5) * popOut(t, T.comment + 0.1) : 0); saveIcon.position.y = 1.7 + bob(t, 0.02, 0.7);
    keySign.visible = t > T.key && ignite(t, T.key, 0.25, 7) > 0; keySign.scale.setScalar(t > T.key ? 0.75 + 0.25 * E.outBack(seg(t, T.key, T.key + 0.35), 3) : 1);
    keyHalo.visible = keySign.visible; keyHalo.scale.setScalar(3.2 + Math.sin(t * 6) * 0.25);
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut space (silk palette: plum + gold + teal)
function app() {
  const set = new Set3D({
    background: '#1a0818', fog: { color: '#2a0c24', density: 0.022 },
    grade: { vignette: 0.36, vignetteColor: '#0a0208', saturation: 1.12 },
    bloom: { strength: 0.8, radius: 0.55, threshold: 1.0 }, charTint: '#ffffff',
  });
  const grid = new THREE.GridHelper(220, 110, new THREE.Color(GOLD).multiplyScalar(0.9), new THREE.Color('#3a1430')); set.add(grid);
  // floating silk ribbons
  const ribbons = [0, 1, 2, 3].map((k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(22, 0.5, 60, 1), world.glow({ color: [PINK, GOLD, TEAL, '#7a3cff'][k], intensity: 0.45, side: THREE.DoubleSide, transparent: true, opacity: 0.55 })); m.position.set(0, 7 + k * 0.9, -9 - k * 1.5); set.add(m); return { m, base: Float32Array.from(m.geometry.attributes.position.array), k }; });
  // clip film -> portal
  const stripTex = world.drawnTexture(512, 160, drawClipFilm, { repeat: [10, 1] });
  const strip = world.quad({ size: [30, 1.4], at: [-12.4, 3.2, -4], material: world.glow({ map: stripTex, color: '#ffffff', intensity: 0.85 }) }); set.add(strip);
  const portal = new THREE.Group(); portal.position.set(2.8, 3.2, -4); set.add(portal);
  portal.add(neonFrame(2.4, 4.2, { color: GOLD, intensity: 1.0 }));
  portal.add(sign(2.1, 3.9, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a0a24'); gr.addColorStop(1, '#14061a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); rr(g, w * 0.12, h * 0.4, w * 0.76, h * 0.12, 30); g.fillStyle = '#7c5cff'; g.fill(); txt(g, 'ShifuCut', w / 2, h * 0.46, h * 0.06, '#ffffff'); txt(g, 'dukaan_clip.mp4', w / 2, h * 0.58, h * 0.032, '#ffe0b0', { weight: 700 }); }, { px: 160, at: [0, 0, -0.02], glowI: 0.7 }));
  const ringHalo = halo(GOLD, 6, 0.4, [0, 0, -0.2]); portal.add(ringHalo);
  const clipPill = pill(2.0, 0.42, 'RAW CLIP  2:40', { at: [-3.5, 4.4, -3.9], bg: PINK }); set.add(clipPill);
  set.add(fx.burst({ at: [2.8, 3.2, -3.6], t0: T.gayi, count: 60, speed: 3.4, gravity: 2, life: 0.9, color: '#ffe0b0', mote: 0.06, intensity: 2.4, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // timeline blocks
  const TY = 3.0, TZ = -4, N = 15;
  const kinds = ['clip', 'fill', 'clip', 'pause', 'fill', 'clip', 'clip', 'fill', 'pause', 'gold', 'clip', 'fill', 'pause', 'clip', 'clip'];
  const labels = { 1: 'ACCHA TOH', 4: 'MATLAB', 7: 'HAAN TOH', 11: 'YEH DEKHO' };
  const btexC = {};
  const btex = (k, lab = '') => btexC[k + lab] ??= world.drawnTexture(200, 160, (g, w, h) => {
    const col = { clip: TEAL, fill: '#8a7a8a', pause: '#2a2230', gold: '#ffb300' }[k];
    rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = k === 'gold' ? '#fff0c0' : '#ffffff'; g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); const r = mulberry32(k.length * 7 + lab.length);
    if (k === 'pause') { txt(g, '.....', w / 2, h * 0.6, h * 0.3, '#9a8aa8'); }
    else { for (let x = 16; x < w - 16; x += 8) { const a = k === 'fill' ? 4 + r() * 10 : 6 + r() * (k === 'gold' ? 50 : 26); g.moveTo(x, h * 0.64 - a); g.lineTo(x, h * 0.64 + a); } g.stroke(); }
    const L = k === 'gold' ? 'SACHCHI LINE' : k === 'pause' ? 'PAUSE' : lab; if (L) txt(g, L, w / 2, h * 0.2, fit(g, L, h * 0.17, w * 0.86), k === 'gold' ? INKC : '#ffffff');
  });
  const blocks = kinds.map((k, i) => { const m = world.quad({ size: [0.9, 0.72], at: [-7 + i, TY, TZ], material: (k === 'gold' ? world.glow({ map: btex(k), color: '#ffffff', intensity: 0.55, transparent: true }) : world.flat({ map: btex(k, labels[i] || ''), transparent: true })) }); m.renderOrder = 2; set.add(m); return m; });
  const track = glowQuad(16, 1.05, '#7a3cff', 0.28, { at: [0, TY, TZ - 0.05], soft: false }); set.add(track);
  const goldHalo = halo(GOLD, 2.4, 0.3, [2, TY, TZ + 0.1]); set.add(goldHalo);
  const goldSpark = P.embers({ center: [2, TY - 0.2, TZ + 0.1], size: [0.9, 0.2, 0.3], count: 30, rise: 1.3, life: 1.2, color: '#ffe08a', intensity: 2.0, mote: 0.04, seed: 7 }); set.add(goldSpark);
  const laser = glowQuad(17, 0.12, PINK, 2.2, { at: [0, TY, TZ + 0.12] }); set.add(laser);
  const fIdx = [1, 4, 7, 11], pIdx = [3, 8, 12], gIdx = 9;
  fIdx.forEach((i, k) => set.add(fx.burst({ at: [-7 + i, TY, TZ + 0.2], t0: T.kate + k * 0.05, count: 30, speed: 3, gravity: 6, life: 0.9, color: '#e0d0e8', mote: 0.06, intensity: 2.0, dir: [0, 0.5, 1], cone: 1, seed: 60 + k })));
  pIdx.forEach((i, k) => set.add(fx.burst({ at: [-7 + i, TY, TZ + 0.2], t0: T.gayab + k * 0.06, count: 26, speed: 2.4, gravity: 1, life: 0.8, color: '#c0a0ff', mote: 0.06, intensity: 1.8, dir: [0, 1, 1], cone: 1.2, seed: 80 + k })));
  // the true line, written word by word
  const LINE = ['YEH', 'KAPDA', 'MAINE', 'KHUD', 'CHUNA HAI'];
  const LT = [T.yeh2, T.kapda2, T.maine, T.khud, T.chuna];
  const lineWords = LINE.map((s, i) => { const q = sign(s.length > 6 ? 1.45 : 1.0, 0.44, (g, w, h) => { g.fillStyle = 'rgba(30,10,24,0.9)'; rr(g, 4, 4, w - 8, h - 8, h * 0.3); g.fill(); g.lineWidth = 8; g.strokeStyle = GOLD; g.stroke(); txt(g, s, w / 2, h * 0.53, fit(g, s, h * 0.5, w * 0.84), GOLD); }, { px: 200, at: [0, 0, 0], glowI: 0.35, order: 6 }); set.add(q); return q; });
  const LPOS = [[-1.25, 5.5], [0.0, 5.5], [1.25, 5.5], [-0.65, 4.9], [0.75, 4.9]];
  const hookPill = pill(1.4, 0.46, 'HOOK', { at: [-5.6, 5.4, TZ + 1.4], bg: ORNG, fg: '#ffffff' }); set.add(hookPill);
  const pehliPill = pill(2.0, 0.42, 'PEHLI LINE', { at: [-5.6, 2.0, TZ + 1.4], bg: GOLD, fg: INKC, rim: INKC }); set.add(pehliPill);
  set.add(fx.burst({ at: [-5.6, 4.6, TZ + 1.3], t0: T.pehli, count: 70, speed: 3.4, gravity: 2.5, life: 1.0, color: '#ffe0a0', mote: 0.06, intensity: 2.6, dir: [0, 0.3, 1], cone: 1.1, seed: 22 }));
  set.add(P.speedLines({ center: [-2, 3.6, -3], size: [14, 4, 10], count: 34, speed: 24, color: '#ffd0a0', intensity: 0.55 }));
  // captions
  const CAP = [['YEH KAPDA', '#ffffff', INKC, T.captions, [-1.4, 4.75]], ['MAINE KHUD', GOLD, INKC, T.captions + 0.2, [0.5, 5.45]], ['CHUNA HAI', TEAL, INKC, T.lage, [1.3, 4.1]]];
  const caps = CAP.map(([s, bg, fg, t0, xy]) => { const q = pill(1.8, 0.44, s, { at: [xy[0], 7.5, TZ + 0.5], bg, fg }); set.add(q); return { q, t0, xy }; });
  // the ad-quality reel on a phone
  const PH = new THREE.Group(); PH.position.set(0, 4.65, -2.2); set.add(PH);
  PH.add(world.box({ size: [2.3, 4.0, 0.12], at: [0, 0, -0.08], color: '#0a0a12' }));
  PH.add(neonFrame(2.35, 4.05, { color: GOLD, intensity: 0.85 }));
  PH.add(sign(2.1, 3.8, drawAdReel, { px: 160, at: [0, 0, -0.01], glowI: 0.55 }));
  const adStamp = sign(2.6, 0.8, (g, w, h) => { g.fillStyle = 'rgba(20,6,18,0.92)'; rr(g, 8, 8, w - 16, h - 16, 26); g.fill(); g.lineWidth = 12; g.strokeStyle = GRN; g.stroke(); txt(g, 'AD JAISI REEL ✓', w / 2, h * 0.53, fit(g, 'AD JAISI REEL ✓', h * 0.45, w * 0.84), '#ffffff'); }, { px: 200, at: [0, 6.85, -1.6], rot: [0, 0, -0.06], glowI: 0.3, order: 6 }); set.add(adStamp);
  const minPill = pill(1.6, 0.4, 'MINUTES', { at: [1.2, 1.55, -1.9], bg: '#7a3cff', fg: '#ffffff' }); set.add(minPill);
  // bina agency / bina model cards
  const card = (title, sub, col) => sign(2.0, 1.4, (g, w, h) => { g.fillStyle = '#ffffff'; rr(g, 6, 6, w - 12, h - 12, 30); g.fill(); g.lineWidth = 10; g.strokeStyle = col; g.stroke(); txt(g, title, w / 2, h * 0.38, fit(g, title, h * 0.2, w * 0.8), INKC); txt(g, sub, w / 2, h * 0.68, fit(g, sub, h * 0.11, w * 0.8), '#6a5a6a'); }, { px: 180, at: [0, 0, 0], order: 5 });
  const cAg = card('AGENCY', '₹₹₹ + 2 hafte', '#2a8cff'); cAg.position.set(-0.92, 4.4, -2.3); set.add(cAg);
  const cMo = card('MODEL', 'shoot + makeup', PINK); cMo.position.set(0.92, 4.4, -2.3); set.add(cMo);
  const xs = [cAg, cMo].map((c) => { const x = sign(1.2, 1.2, drawX, { px: 160, at: [c.position.x, 4.4, -2.0], order: 7 }); set.add(x); return x; });
  const phOnly = pill(2.4, 0.46, 'SIRF PHONE ✓', { at: [0, 3.15, -2.0], bg: GRN, fg: '#ffffff' }); set.add(phOnly);
  set.add(world.ambient({ sky: '#ffd0e8', ground: '#2a1020', intensity: 0.8 }));
  set.add(world.sun({ from: [4, 10, 8], to: [0, 2, -4], color: '#ffffff', intensity: 0.5, area: 14, mapSize: 1024 }));

  const keep = kinds.map((k, i) => i).filter((i) => !fIdx.includes(i) && !pIdx.includes(i) && i !== gIdx);
  const packed = {}; keep.forEach((i, j) => { packed[i] = -4.0 + j * 0.96; });
  set.onUpdate((t) => {
    grid.position.z = (t * 3) % 2;
    ribbons.forEach(({ m, base, k }) => { const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = base[i * 3]; p.array[i * 3 + 1] = base[i * 3 + 1] + Math.sin(x * 0.35 + t * (0.8 + k * 0.2) + k) * 0.6; p.array[i * 3 + 2] = Math.cos(x * 0.25 + t * 0.6 + k) * 0.8; } p.needsUpdate = true; });
    // import (21.2 - 23.4)
    strip.visible = t < 23.4; portal.visible = t < 23.5; stripTex.offset.x = -t * 1.4;
    strip.position.x = -12.4 + (1 - E.outCubic(seg(t, 21.2, 22.1))) * -18;
    setS(clipPill, t < 23.3 ? pop(t, T.clip - 0.1, 0.3) : 0);
    ringHalo.scale.setScalar(6 + (t > T.gayi ? 3 * Math.exp(-(t - T.gayi) * 4) : 0) + Math.sin(t * 6) * 0.4);
    // blocks (23.3 - 32.85)
    const bOn = t > 23.2 && t < 32.85;
    blocks.forEach((m, i) => {
      const t0 = 23.25 + i * 0.03; let x = -7 + i, y = TY, z = TZ, s = bOn && t > t0 ? E.outBack(seg(t, t0, t0 + 0.3), 2) : 0, rz = 0;
      if (fIdx.includes(i) && t > T.kate) { const a = t - T.kate - fIdx.indexOf(i) * 0.05; if (a > 0) { y = TY - 4 * a * a; x += a * (i % 2 ? 1 : -1) * 0.8; rz = a * 5 * (i % 2 ? 1 : -1); s *= clamp01(1.2 - a * 1.3); } }
      if (pIdx.includes(i)) { if (t > T.pause - 0.1 && t < T.gayab) { s *= 1 + 0.08 * Math.sin(t * 20); } if (t > T.gayab) { const a = t - T.gayab - pIdx.indexOf(i) * 0.06; if (a > 0) { s *= clamp01(1 - a * 3); y += a * 0.6; } } }
      if (i === gIdx && t > T.reel) { const u = E.inOutCubic(seg(t, T.reel, T.reel + 0.6)); x = lerp(-7 + i, -5.6, u); y = TY + Math.sin(u * Math.PI) * 1.8 + u * 1.3; z = TZ + u * 1.3; s *= 1 + u * 0.9; }
      if (packed[i] != null && t > T.gayab + 0.3) { const u = E.outBack(seg(t, T.gayab + 0.3, T.gayab + 0.8), 1.4); x = lerp(-7 + i, packed[i], u); }
      m.position.set(x, y + bob(t, 0.04, 0.7, i * 0.1), z); m.rotation.z = rz; setS(m, s);
      if (i === gIdx) { const gl = t > T.sachchi ? 0.85 + 0.1 * Math.sin(t * 10) : 0.75; m.material.color.setRGB(gl, gl, gl * 0.9); goldHalo.position.set(x, y, z + 0.1); goldHalo.visible = bOn && t > T.sachchi - 0.1; goldHalo.scale.setScalar(2.2 + 0.4 * Math.sin(t * 8)); goldSpark.object.position.set(x - 2, y - TY, z - TZ); goldSpark.object.visible = goldHalo.visible; }
    });
    track.visible = bOn;
    laser.visible = t > T.kate - 0.12 && t < T.kate + 0.2; laser.position.y = TY + (t - T.kate) * -2;
    // the line, word by word (above the gold block)
    lineWords.forEach((q, i) => { const on = t > LT[i] - 0.05 && t < T.reel + 0.1; setS(q, on ? pop(t, LT[i] - 0.05, 0.25, 2.5) : 0); q.position.set(LPOS[i][0] + 2, LPOS[i][1] - 0.2, TZ + 0.6); });
    setS(hookPill, t > T.pehli - 0.05 && t < 32.85 ? pop(t, T.pehli - 0.05, 0.35) : 0); hookPill.position.y = 5.4 + bob(t, 0.05, 0.8);
    setS(pehliPill, t > T.line2 && t < 32.85 ? pop(t, T.line2, 0.3) : 0);
    caps.forEach(({ q, t0, xy }, i) => { const u = E.spring(t - t0, 3.2, 0.38); q.visible = t > t0 && t < 33.95; q.position.y = 7.5 - (7.5 - xy[1]) * u; q.rotation.z = (1 - clamp01(t - t0)) * 0.3 * (i - 1); });
    // ad reel phone (33.95 - 36.05)
    const pOn = t > 33.95 && t < 36.05; setS(PH, pOn ? 0.9 * pop(t, 33.98, 0.35) : 0); PH.rotation.y = pOn ? Math.sin(t * 0.9) * 0.18 : 0;
    setS(adStamp, pOn && t > T.ad2 - 0.05 ? pop(t, T.ad2 - 0.05, 0.25, 3) : 0);
    setS(minPill, pOn ? pop(t, T.minutes, 0.3) : 0);
    // bina agency / bina model (36.05 - 38.2)
    const cOn = t > 36.0 && t < 38.25;
    setS(cAg, cOn ? 0.68 * pop(t, 36.05, 0.3) : 0); setS(cMo, cOn ? 0.68 * pop(t, 36.2, 0.3) : 0);
    setS(xs[0], cOn && t > T.agency ? 0.68 * pop(t, T.agency, 0.2, 3) : 0); setS(xs[1], cOn && t > T.model ? 0.68 * pop(t, T.model, 0.2, 3) : 0);
    setS(phOnly, cOn && t > T.model + 0.3 ? pop(t, T.model + 0.3, 0.3) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- shots
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const GEAR = {};
const phoneUp = (ctx) => { P.wear(ctx.cast.didi, 'R', GEAR.p ??= phoneProp()); GEAR.p.visible = true; };
const noPhone = () => { if (GEAR.p) GEAR.p.visible = false; };
const DIDI = [0, 0, -2.4];
const PHONE_POSE = (o = {}) => ['holdUp', { armR: [62, 10, 122, 12], ...o }];

export default defineVideo({
  cast: {
    didi: { size: 0.5, body: { color: PINK, pattern: 'sash', accent: GOLD, width: 0.64 }, hair: { style: 'bun', color: '#1a1012' }, expr: 'happy' },
    c1: { size: 0.5, body: { color: '#2a8cff', pattern: 'buttons', width: 0.62 }, hair: { style: 'bowl', color: '#20161a' }, expr: 'excited' },
    c2: { size: 0.5, body: { color: TEAL, pattern: 'sash', accent: '#ffe14a', width: 0.6 }, hair: { style: 'long', color: '#2a1a14' }, expr: 'happy' },
    c3: { size: 0.5, body: { color: '#ffb300', pattern: 'plain', width: 0.6 }, hair: { style: 'cap', color: '#7a3cff' }, expr: 'excited' },
  },
  sets: { bazaar, app },

  shots: [
    // ---- A. HOOK: shutter rolls up on a tiny, colourful shop
    cut({ id: 'hook', set: 'bazaar', start: 0,
      camera: [{ t: 0, pos: [0.35, 1.9, 2.4], look: [0, 1.55, -2], fov: 64, push: 0.14, arc: 1.5 }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.chhoti, 0.1, 0.18], [T.dukaan, 0.1, 0.2]], hits: [0.6], hitAmp: 0.04 })),
      actors: { didi: { at: DIDI, face: 0, track: [{ t: 0, pose: ['armsUp', {}], expr: 'excited' }, { t: 1.0, pose: ['hips', { headTilt: 8 }], expr: 'happy' }] } },
    }),
    cut({ id: 'product', set: 'bazaar', start: 1.5,
      camera: [{ t: 1.45, pos: [1.35, 1.45, 0.15], look: [0.45, 1.25, -2.0], fov: 52, push: 0.06, arc: 2 }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.naya, 0.1, 0.18], [T.product, 0.08, 0.18]] })),
      actors: { didi: { at: DIDI, face: 0, track: [{ t: 1.45, pose: ['holdOut', { headNod: 10 }], expr: 'excited' }] } },
    }),
    cut({ id: 'budget', set: 'bazaar', start: 2.85,
      camera: [{ t: 2.8, pos: [0.8, 1.4, 5.4], look: [-4.2, 6.9, -2.6], fov: 52, push: 0.06, arc: -2 }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.budget, 0.08, 0.15], [T.zero, 0.16, 0.22]], hits: [T.zero + 0.08], hitAmp: 0.1, dutch: 6 })),
    }),
    // ---- B. DIDI PICKS UP THE PHONE
    cut({ id: 'phone', set: 'bazaar', start: 5.0,
      camera: [{ t: 4.95, pos: [0.55, 1.6, 1.0], look: [-0.2, 1.4, -2.4], fov: 54, push: 0.08, arc: -2 }],
      update: P.chain((ctx) => (ctx.t > T.phone ? phoneUp(ctx) : noPhone()), P.camFx({ punch: [[T.didi, 0.08, 0.15], [T.uthaya, 0.1, 0.18]] })),
      actors: { didi: { at: DIDI, face: 0, track: [{ t: 4.95, pose: ['hips', { headTilt: -6 }], expr: 'skeptical' }, { t: T.phone, pose: PHONE_POSE(), expr: 'happy' }] } },
    }),
    cut({ id: 'bolna', set: 'bazaar', start: 7.0,
      camera: [{ t: 6.95, pos: [0.95, 2.05, -4.1], look: [-0.4, 1.2, 2.0], fov: 60, push: 0.05, arc: 2 }],
      update: P.chain(phoneUp, P.camFx({ punch: [[T.bolna, 0.08, 0.15]] })),
      actors: { didi: { at: DIDI, face: 0, track: P.loop({ t0: 6.95, t1: 9.7, poses: [PHONE_POSE({ armL: [40, 30, 90, 40] }), PHONE_POSE({ armL: [60, 10, 110, 20], headNod: 6 })], every: 6, exprs: ['happy', 'excited'] }) } },
    }),
    // ---- C. FILLERS
    cut({ id: 'fill1', set: 'bazaar', start: 9.7,
      camera: [{ t: 9.65, pos: [-1.1, 1.75, 1.3], look: [0, 1.85, -2.3], fov: 56, push: 0.06, arc: 2 }],
      update: P.chain(phoneUp, P.camFx({ punch: [[T.accha, 0.08, 0.15], [T.yeh, 0.07, 0.15], [T.matlab, 0.1, 0.18]] })),
      actors: { didi: { at: DIDI, face: 0, track: [{ t: 9.65, pose: PHONE_POSE({ armL: [60, 20, 100, 30], headTilt: 8 }), expr: 'worried' }, { t: T.dekho, pose: PHONE_POSE({ armL: [100, 20, 150, 10] }), expr: 'happy' }, { t: T.matlab, pose: PHONE_POSE({ armL: [40, 40, 120, 60], headTilt: -10 }), expr: 'suspicious' }] } },
    }),
    cut({ id: 'fill2', set: 'bazaar', start: 12.1,
      camera: [{ t: 12.05, pos: [1.35, 1.5, 0.9], look: [0.2, 1.3, -2.0], fov: 56, push: 0.07, arc: -2 }],
      update: P.chain(phoneUp, P.camFx({ punch: [[T.kapda, 0.1, 0.2], [T.haan, 0.06, 0.15], [T.price, 0.1, 0.18]] })),
      actors: { didi: { at: DIDI, face: 0, track: [{ t: 12.05, pose: PHONE_POSE({ armL: [110, 30, 160, 10] }), expr: 'excited' }, { t: T.haan, pose: PHONE_POSE({ headNod: 8 }), expr: 'worried' }, { t: T.price, pose: PHONE_POSE({ armL: [70, -10, 40, 10] }), expr: 'happy' }] } },
    }),
    // ---- D. NOISE (atak atak, dukaan ka shor)
    cut({ id: 'shor', set: 'bazaar', start: 15.1,
      camera: [{ t: 15.05, pos: [5.6, 2.1, 3.6], look: [0.2, 1.5, -0.8], fov: 56, push: 0.06, arc: -3 },
        { t: 16.25, frames: 8, pos: [3.4, 1.4, 5.8], look: [0, 1.2, 1.6], fov: 60, push: 0.06, arc: 2, ease: 'outCubic' }],
      update: P.chain(phoneUp, P.camFx({ shake: (t) => (t > 16.2 ? 0.02 : 0.006), dutch: (t) => (t > 16.2 ? -8 : 4), punch: [[T.atak, 0.08, 0.1], [T.atak2, 0.08, 0.1], [T.shor, 0.12, 0.2]], hits: [T.shor], hitAmp: 0.06 })),
      actors: { didi: { at: DIDI, face: 0, track: [{ t: 15.05, pose: PHONE_POSE({ headNod: 6 }), expr: 'worried' }, { t: T.atak2, pose: PHONE_POSE({ headTilt: 12 }), expr: 'skeptical' }, { t: T.shor, pose: PHONE_POSE({ armL: [150, 10, 160, 0], lean: -6 }), expr: 'surprised' }] } },
    }),
    // ---- E. GHABRAAHAT
    cut({ id: 'ghab', set: 'bazaar', start: 18.2,
      camera: [{ t: 18.15, pos: [0.25, 1.6, -0.95], look: [0.05, 1.5, -2.4], fov: 50, push: 0.1, arc: 1 }],
      update: P.chain(phoneUp, P.camFx({ punch: [[T.post, 0.08, 0.15], [T.ghabraahat, 0.14, 0.2]], shake: (t) => (t > T.ghabraahat ? 0.008 : 0.002), zoom: [[T.ghabraahat, 21.15, 1.25]] })),
      actors: { didi: { at: DIDI, face: 0, track: [{ t: 18.15, pose: PHONE_POSE(), expr: 'neutral' }, { t: T.karein, pose: PHONE_POSE({ armL: [70, 0, 120, 10], headNod: 8 }), expr: 'worried' }, { t: T.ghabraahat, pose: PHONE_POSE({ armL: [150, -10, 170, 0], lean: -4 }), expr: 'surprised' }] } },
    }),
    // ---- F. SHIFUCUT
    cut({ id: 'import', set: 'app', start: 21.2,
      camera: [{ t: 21.15, pos: [-4.5, 3.6, 5.5], look: [0, 3.2, -4], fov: 56, push: 0.05, arc: 3 }],
      update: P.camFx({ punch: [[T.shifu, 0.08, 0.15], [T.gayi, 0.1, 0.2]] }),
    }),
    cut({ id: 'cut', set: 'app', start: 23.4,
      camera: [{ t: 23.35, pos: [-5.2, 3.9, 0.6], look: [1.0, 3.0, -4], fov: 54, push: 0.04, arc: 1.5 }],
      update: P.camFx({ hits: [T.kate, T.gayab], hitAmp: 0.06, punch: [[T.fillers, 0.06, 0.15], [T.kate, 0.1, 0.18], [T.gayab, 0.1, 0.18]] }),
    }),
    cut({ id: 'sachchi', set: 'app', start: 26.4,
      camera: [{ t: 26.35, pos: [2.6, 3.8, 2.6], look: [2.0, 3.6, -4], fov: 54, push: 0.06, arc: -2 },
        { t: T.yeh2 - 0.2, frames: 10, pos: [2.0, 4.7, 5.4], look: [2.0, 4.7, -3.4], fov: 58, push: 0.06, arc: 1, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.sachchi, 0.12, 0.2], [T.khud, 0.08, 0.15], [T.chuna, 0.08, 0.15]] }),
    }),
    cut({ id: 'hook2', set: 'app', start: 30.7,
      camera: [{ t: 30.65, pos: [-1.8, 4.4, 4.6], look: [-5.2, 3.9, -3], fov: 60, push: 0.05, arc: -2 }],
      update: P.camFx({ punch: [[T.pehli, 0.12, 0.2]], hits: [T.pehli], hitAmp: 0.05 }),
    }),
    shot({ id: 'caps', set: 'app', start: 32.85,
      camera: [{ t: 32.8, pos: [-0.2, 4.6, 6.2], look: [0, 4.8, -4], fov: 58, push: 0.05, arc: -2 }],
      update: P.camFx({ punch: [[T.captions, 0.08, 0.16], [T.lage, 0.08, 0.16]] }),
    }),
    cut({ id: 'adreel', set: 'app', start: 33.95,
      camera: [{ t: 33.9, pos: [0, 4.4, 5.6], look: [0, 4.5, -2.2], fov: 56, push: 0.08, arc: -2 }],
      update: P.camFx({ punch: [[T.ad2, 0.12, 0.2], [T.reel2, 0.06, 0.15]], hits: [T.ad2], hitAmp: 0.04 }),
    }),
    cut({ id: 'bina', set: 'app', start: 36.0,
      camera: [{ t: 35.95, pos: [0.1, 4.3, 6.0], look: [0, 4.1, -2.3], fov: 58, push: 0.06, arc: 2 }],
      update: P.camFx({ punch: [[T.agency, 0.1, 0.18], [T.model, 0.1, 0.18]], hits: [T.agency, T.model], hitAmp: 0.04 }),
    }),
    // ---- G. CUSTOMERS ARRIVE, REPEATING THE LINE
    cut({ id: 'customers', set: 'bazaar', start: 38.2,
      camera: [{ t: 38.15, pos: [4.4, 2.2, 6.0], look: [0.1, 1.75, -1.0], fov: 54, push: 0.06, arc: -3 }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.customer, 0.08, 0.15], [T.wahi, 0.1, 0.18], [T.dohraate, 0.08, 0.15]] })),
      actors: {
        didi: { at: DIDI, face: 0, track: [{ t: 38.15, pose: ['hips', {}], expr: 'surprised' }, { t: T.wahi, pose: ['armsUp', {}], expr: 'excited' }] },
        c1: { at: [1.5, 0, 0.2], face: 200, track: [...P.walk({ from: [4.4, 0, 1.8], to: [1.5, 0, 0.2], t0: 38.15, t1: 39.4 }), { t: 39.45, pose: 'point', expr: 'excited' }] },
        c2: { at: [0.4, 0, 0.9], face: 190, track: [...P.walk({ from: [4.8, 0, 2.8], to: [0.4, 0, 0.9], t0: 38.3, t1: 39.8 }), { t: 39.85, pose: ['cheer', {}], expr: 'happy' }] },
        c3: { at: [-0.75, 0, 0.6], face: 175, track: [...P.walk({ from: [-4.6, 0, 2.2], to: [-0.75, 0, 0.6], t0: 38.3, t1: 40.1 }), { t: 40.15, pose: 'pointUp', expr: 'excited' }] },
      },
    }),
    // ---- H. BIG BRAND deflates vs the small shop glows
    cut({ id: 'brand', set: 'bazaar', start: 41.15,
      camera: [{ t: 41.1, pos: [0.3, 1.1, 7.7], look: [0, 3.9, 1.2], fov: 64, push: 0.05, arc: 0.8 }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.brand, 0.12, 0.2], [T.nahi, 0.1, 0.18]], hits: [T.nahi + 0.4], hitAmp: 0.05 })),
      actors: { didi: { at: DIDI, face: 0, track: [{ t: 41.1, pose: ['crossed', {}], expr: 'skeptical' }] } },
    }),
    cut({ id: 'glow', set: 'bazaar', start: 43.5,
      camera: [{ t: 43.45, pos: [1.9, 1.9, 3.4], look: [0, 2.0, -1.8], fov: 54, push: 0.08, arc: -2 }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.baat, 0.08, 0.15], [T.sachchi2, 0.12, 0.2]] })),
      actors: { didi: { at: DIDI, face: 0, track: [{ t: 43.45, pose: ['hips', { headTilt: 6 }], expr: 'smug' }, { t: T.sachchi2, pose: ['holdOut', {}], expr: 'happy' }] } },
    }),
    // ---- I. CTA + PAYOFF
    shot({ id: 'save', set: 'bazaar', start: 45.45,
      camera: [{ t: 45.4, pos: [0.45, 1.55, 0.1], look: [0.1, 1.5, -2.2], fov: 52, push: 0.06, arc: 1.5 }],
      update: P.chain(noPhone, P.camFx({ hits: [T.save + 0.25], hitAmp: 0.02 })),
      actors: { didi: { at: DIDI, face: 0, track: [{ t: 45.4, pose: ['hips', {}], expr: 'happy' }, { t: T.save, pose: 'pointUp', expr: 'excited' }, { t: T.comment, pose: ['point', { headTurn: 10 }], expr: 'smug' }] } },
    }),
    cut({ id: 'key', set: 'bazaar', start: 47.8,
      camera: [{ t: 47.75, pos: [0.2, 2.3, 4.6], look: [0, 3.3, -1.5], fov: 54, push: 0.08, arc: 1.2 }],
      update: P.chain(noPhone, P.camFx({ hits: [T.key + 0.08], hitAmp: 0.08, punch: [[T.key, 0.12, 0.25]] })),
      actors: { didi: { at: DIDI, face: 0, track: [{ t: 47.75, pose: ['armsUp', {}], expr: 'excited' }] } },
    }),
  ],

  fx: [
    fx.flash({ t: 0.6, frames: 3, strength: 0.2, bloom: 0.3, color: '#fff0d0' }),
    fx.flash({ t: T.zero, frames: 3, strength: 0.25, bloom: 0.35, color: '#ffe0a0' }),
    fx.flash({ t: T.shor, frames: 2, strength: 0.15, bloom: 0.2, color: '#ffffff' }),
    fx.flash({ t: T.kate, frames: 3, strength: 0.25, bloom: 0.4, color: '#ffd0e8' }),
    fx.flash({ t: T.pehli, frames: 3, strength: 0.25, bloom: 0.4, color: '#ffe8c0' }),
    fx.flash({ t: T.ad2, frames: 3, strength: 0.2, bloom: 0.35, color: '#ffe8c0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.22, bloom: 0.32, color: '#fff0c8' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 15.0, gainDb: -3 }, { t: 21.2, gainDb: 0 }, { t: 41.0, gainDb: -4 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      { t: 0.05, file: 'audio/swoosh.wav', peakDb: -16 },
      { t: 0.6, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.naya, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.zero, file: 'audio/fail.wav', peakDb: -15 },
      { t: T.zero + 0.02, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.phone, file: 'audio/click.wav', peakDb: -20 },
      { t: T.bolna, file: 'audio/shutter.wav', peakDb: -18 },
      { t: T.accha, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.matlab, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.kapda, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.price, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.atak, file: 'audio/click.wav', peakDb: -20 },
      { t: T.atak2, file: 'audio/click.wav', peakDb: -20 },
      { t: T.shor, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.ghabraahat, file: 'audio/thud.wav', peakDb: -18 },
      { t: 21.2, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.gayi, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.kate, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.gayab, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.sachchi, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.reel, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.pehli, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.lage, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.ad2, file: 'audio/ding.wav', peakDb: -15 },
      { t: T.agency, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.model, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.customer, file: 'audio/bell.wav', peakDb: -22 },
      { t: T.wahi, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.brand, file: 'audio/boom.wav', peakDb: -16 },
      { t: T.nahi + 0.35, file: 'audio/poof.wav', peakDb: -15 },
      { t: T.sachchi2, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
