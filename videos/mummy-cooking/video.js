// "Mummy ne pehli baar cooking video record ki..." (keyword MUMMY). Voiceover: ElevenLabs Rudra, 46.5 s.
// Family comedy in a cosy Indian kitchen. Shared helpers in ../_pro/pro.js (see ../_pro/README.md).
//   node engine/render.mjs videos/mummy-cooking
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, ink, lerp } = P;

// ---------------------------------------------------------------- word times (words.json, ElevenLabs)
const T = {
  mummy: 0.0, pehli: 0.64, cooking: 1.44, video: 1.88, record: 2.08, ki: 2.52,
  shuruaat: 3.2, haan: 4.32, chal: 4.88, hai: 5.16, ruko: 5.72, ruko2: 5.96, phir: 6.36, se: 6.56,
  accha: 7.12, suno: 7.36, matlab: 8.08, pehle: 8.8, jeera: 9.2, daalna: 9.52, nahi: 10.32, nahi2: 10.48, pehle2: 10.92, tel: 11.28,
  beech: 12.16, pressure: 12.72, cooker: 13.12, seeti: 13.6,
  phir2: 14.44, papa: 14.64, awaaz: 15.12, chai: 16.0, banegi: 16.24, kya: 16.64,
  bees: 17.44, minute: 17.76, recording: 18.16, recipe: 19.16, sirf: 19.76, chaar: 20.0, minute2: 20.4,
  beta: 21.52, hansa: 21.96,
  par: 22.88, usne: 23.32, video2: 23.8, shifu: 24.24, daali: 24.92,
  ruko3: 25.76, ruko4: 26.0, phir3: 26.52, se3: 26.72, sab: 27.36, kat: 27.56, gaya: 27.76,
  seeti2: 28.52, lambe: 29.28, pause: 29.68, gayab: 30.24,
  aur: 31.12, mummy2: 31.28, ek: 31.92, line: 32.16, namak: 32.96, andaaz: 33.24, daalo: 33.72, naap: 34.4, nahi3: 34.8,
  reel: 35.6, shuruaat2: 36.12, gayi: 36.72, captions: 37.4, lage: 37.92,
  ab: 38.64, rishtedaar: 38.88, recipe2: 39.52, zyada: 40.16, mummy3: 40.84, line2: 41.64, share: 41.92, hain: 42.52,
  yeh: 43.2, save: 43.76, comment: 44.8, key: 45.6, end: 46.52,
};

const TUR = '#f2b134', TERRA = '#c8553d', STEEL = '#8e969e', MINT = '#a8d5c2', CREAM = '#f3e6cf', MAG = '#d81b60', TEAL = '#18c8b8', GOLD = '#ffc83a', RED = '#ff3a4a', GRN = '#3cd070', INKC = '#20141a', OFFW = '#f3ead8';
const SKIN = '#e9b98f';
const M = [-0.1, 0, -1.45];           // mummy's cooking spot (behind the island, facing +z)
const KAD = [-0.05, 1.0, -0.62];      // kadhai on the left burner
const COOK = [-0.6, 1.0, -0.62];      // pressure cooker
const PHONE = [0.95, 0.92, -0.3];     // phone propped on a jar, facing mummy
const POV = { pos: [0.75, 1.38, 1.05], look: [-0.1, 1.52, -1.45] };

// ---------------------------------------------------------------- 2D drawings
function drawStamp(g, w, h, s, color) { g.strokeStyle = color; g.lineWidth = 14; rr(g, 10, 10, w - 20, h - 20, 18); g.stroke(); txt(g, s, w / 2, h / 2 + 4, fit(g, s, h * 0.55, w * 0.82), color); }
function drawX(g, w, h, color = RED) { g.lineCap = 'round'; g.strokeStyle = INKC; g.lineWidth = w * 0.2; g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke(); g.strokeStyle = color; g.lineWidth = w * 0.13; g.stroke(); }
function drawSave(g, w, h) { g.shadowColor = GOLD; g.shadowBlur = 24; g.fillStyle = GOLD; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill(); g.shadowBlur = 0; txt(g, 'SAVE', w / 2, h * 0.4, h * 0.14, INKC); }
/** comic speech bubble; tail = 'bl' | 'br' | 'none' */
function drawBubble(g, w, h, s, { bg = OFFW, fg = INKC, tail = 'bl', rim = INKC } = {}) {
  const bh = h * 0.78;
  g.fillStyle = rim; rr(g, 6, 6, w - 12, bh - 6, bh * 0.3); g.fill();
  if (tail !== 'none') { const x = tail === 'bl' ? w * 0.25 : w * 0.75; g.beginPath(); g.moveTo(x - 30, bh - 12); g.lineTo(x + (tail === 'bl' ? -40 : 40), h - 6); g.lineTo(x + 30, bh - 12); g.closePath(); g.fill(); }
  g.fillStyle = bg; rr(g, 16, 16, w - 32, bh - 26, bh * 0.26); g.fill();
  if (tail !== 'none') { const x = tail === 'bl' ? w * 0.25 : w * 0.75; g.beginPath(); g.moveTo(x - 18, bh - 22); g.lineTo(x + (tail === 'bl' ? -30 : 30), h - 22); g.lineTo(x + 18, bh - 22); g.closePath(); g.fill(); }
  txt(g, s, w / 2, bh / 2 + 4, fit(g, s, bh * 0.42, w * 0.84), fg);
}
/** camera viewfinder overlay (transparent centre) */
function drawRec(g, w, h, label) {
  g.clearRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = 9; const m = 60, L = 120;
  for (const [x, y, sx, sy] of [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * L); g.lineTo(x, y); g.lineTo(x + sx * L, y); g.stroke(); }
  g.fillStyle = RED; g.beginPath(); g.arc(m + 60, m + 80, 20, 0, 7); g.fill();
  txt(g, label, m + 96, m + 82, 46, '#ffffff', { align: 'left' });
  g.strokeStyle = '#ffffff'; g.lineWidth = 5; rr(g, w - m - 130, m + 60, 96, 44, 8); g.stroke(); g.fillStyle = GRN; g.fillRect(w - m - 122, m + 68, 56, 28);
}
function drawReel(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffcf8a'); gr.addColorStop(1, '#c8553d'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.4, R = w * 0.18;
  g.fillStyle = MAG; rr(g, cx - R * 1.4, cy + R * 0.85, R * 2.8, R * 2.0, R * 0.6); g.fill();
  g.fillStyle = TUR; g.beginPath(); g.moveTo(cx - R * 0.3, cy + R * 0.9); g.lineTo(cx + R * 1.3, cy + R * 2.6); g.lineTo(cx + R * 0.6, cy + R * 2.8); g.lineTo(cx - R * 0.8, cy + R * 0.95); g.fill();
  g.fillStyle = SKIN; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.fillStyle = '#1a1012'; g.beginPath(); g.arc(cx, cy - R * 0.15, R * 1.05, Math.PI * 1.02, Math.PI * 1.98); g.fill(); g.beginPath(); g.arc(cx, cy - R * 1.05, R * 0.38, 0, 7); g.fill();
  g.fillStyle = RED; g.beginPath(); g.arc(cx, cy - R * 0.38, R * 0.08, 0, 7); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.36, cy - R * 0.02, R * 0.09, 0, 7); g.fill(); }
  g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.arc(cx, cy + R * 0.3, R * 0.32, 0.15, Math.PI - 0.15); g.stroke();
  g.fillStyle = '#e8eef2'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(cx + R * 1.25 + Math.sin(i * 3.1) * R * 0.25, cy - R * 0.4 + i * R * 0.06, 4, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(0,0,0,0.45)'; rr(g, w * 0.06, h * 0.03, w * 0.5, h * 0.06, 16); g.fill(); txt(g, '▶ MUMMY KI RECIPE', w * 0.31, h * 0.062, h * 0.032, '#ffffff');
}
function drawChat(g, w, h, n) {
  g.fillStyle = '#efe6d6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#7a2a4a'; g.fillRect(0, 0, w, h * 0.1);
  g.fillStyle = TUR; g.beginPath(); g.arc(w * 0.12, h * 0.05, h * 0.03, 0, 7); g.fill();
  txt(g, 'PARIVAAR ♥', w * 0.22, h * 0.042, h * 0.03, '#ffffff', { align: 'left' }); txt(g, '27 members', w * 0.22, h * 0.074, h * 0.019, '#f2d0dc', { align: 'left' });
  const msgs = [
    { who: 'Beta', s: '▶ Mummy ki reel', vid: true },
    { who: 'Bua', s: '"Namak andaaz se daalo, naap ke nahi" ♥♥' },
    { who: 'Chachi', s: '↪ Forwarded: "Namak andaaz se..."' },
    { who: 'Mamaji', s: 'Ekdum sahi baat! ♥' },
    { who: 'Didi', s: '↪ Forwarded many times' },
    { who: 'Nani', s: 'Meri beti ki line ♥♥♥' },
    { who: 'Chachu', s: '↪ Forwarded: "...naap ke nahi"' },
  ];
  let y = h * 0.12;
  for (let i = 0; i < Math.min(n, msgs.length); i++) {
    const m = msgs[i], bh = m.vid ? h * 0.2 : h * 0.095, right = i === 0;
    const bw = w * 0.8, x = right ? w * 0.16 : w * 0.04;
    g.fillStyle = right ? '#d6f2cc' : '#ffffff'; rr(g, x, y, bw, bh, 18); g.fill();
    txt(g, m.who, x + 18, y + h * 0.022, h * 0.02, ['#2a7a4a', MAG, '#7a4ad8', TERRA, '#2a6ab8', '#b8862a', '#3a8a8a'][i], { align: 'left' });
    if (m.vid) { g.fillStyle = TERRA; rr(g, x + 18, y + h * 0.04, bw - 36, bh - h * 0.055, 12); g.fill(); txt(g, '▶', x + bw / 2, y + bh * 0.58, h * 0.06, '#ffffff'); }
    else txt(g, m.s, x + 18, y + h * 0.062, fit(g, m.s, h * 0.024, bw - 36, 700), INKC, { align: 'left', weight: 700 });
    y += bh + h * 0.014;
  }
}
function drawFilm(g, w, h, gold) {
  g.fillStyle = gold ? '#4a3008' : '#1a1418'; g.fillRect(0, 0, w, h);
  g.fillStyle = gold ? '#ffe9a8' : '#6a5a60'; for (let x = 8; x < w; x += 34) { g.fillRect(x, 6, 18, 14); g.fillRect(x, h - 20, 18, 14); }
  const r = mulberry32(gold ? 7 : 3);
  for (let x = 6; x < w - 10;) { const fw = gold ? 110 : 60 + r() * 50; g.fillStyle = gold ? ['#ffc83a', '#ffb02a', '#ffd86a'][Math.floor(r() * 3)] : ['#5a4048', '#4a3a52', '#3a4a52', '#6a4a3a'][Math.floor(r() * 4)]; g.fillRect(x, 28, fw - 6, h - 56); x += fw; }
}

// ---------------------------------------------------------------- props
function phone(screenColor = '#7fd0ff') {
  const g = new THREE.Group();
  g.add(world.box({ size: [0.17, 0.32, 0.025], at: [0, 0.16, 0], color: '#14141c', shadow: false }));
  g.add(world.quad({ size: [0.15, 0.28], at: [0, 0.16, 0.014], material: neon(screenColor, 0.8) }));
  return g;
}
function spatula() {
  const g = new THREE.Group();
  g.add(world.box({ size: [0.03, 0.42, 0.03], at: [0, 0.15, 0], color: '#6a3a20', shadow: false }));
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 16), toon(STEEL)); head.position.set(0, 0.38, 0); head.rotation.x = 0.4; g.add(head);
  return g;
}
function chaiCup() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.055, 0.12, 14), toon('#f4efe6')); c.position.y = 0.06; g.add(c);
  const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.01, 14), toon('#b0703a')); tea.position.y = 0.115; g.add(tea);
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 12), toon('#f4efe6')); hd.position.set(0.08, 0.06, 0); g.add(hd);
  return g;
}
function mini(color, hair = '#20161a', bun = false) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.42, 4, 10), toon(color)); body.position.y = 0.55; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), toon(SKIN)); head.position.y = 1.08; g.add(head);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2.1), toon(hair)); hr.position.y = 1.1; g.add(hr);
  if (bun) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), toon(hair)); b.position.set(0, 1.22, -0.14); g.add(b); }
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), toon(INKC)); e.position.set(s * 0.07, 1.1, 0.18); g.add(e); }
  ink(g, 0.018);
  const ph = new THREE.Group(); ph.position.set(0.12, 0.78, 0.22); ph.rotation.x = -0.5; g.add(ph);
  ph.add(world.box({ size: [0.12, 0.22, 0.02], at: [0, 0, 0], color: '#14141c', shadow: false }));
  ph.add(world.quad({ size: [0.1, 0.19], at: [0, 0, 0.012], material: neon('#bfe8c8', 1.0) }));
  g.userData.phone = ph;
  return g;
}
/** salt / seeds falling from a point: pure function of t */
function fall({ count = 70, len = 0.42, speed = 0.55, spread = 0.05, size = 0.016, color = '#ffffff', seed = 3 } = {}) {
  const r = mulberry32(seed), ph = [], jx = [], jz = [];
  for (let i = 0; i < count; i++) { ph.push(r()); jx.push(r() - 0.5); jz.push(r() - 0.5); }
  const pos = new Float32Array(count * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ size, color, transparent: true, opacity: 0.95, depthWrite: false, toneMapped: false }));
  return { object: pts, update(t) { for (let i = 0; i < count; i++) { const u = (t * speed / len + ph[i]) % 1; pos[i * 3] = jx[i] * spread * (0.3 + u * 1.6); pos[i * 3 + 1] = -u * len; pos[i * 3 + 2] = jz[i] * spread * (0.3 + u * 1.6); } geo.attributes.position.needsUpdate = true; } };
}

// ---------------------------------------------------------------- shared refs (camera-locked overlay)
const REF = {};
/** keep an overlay quad locked in front of the camera (call last in shot.update) */
const lockOverlay = (d = 0.5) => (ctx) => {
  const o = REF.rec; if (!o) return; const cam = ctx.camera;
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
  o.position.copy(cam.position).addScaledVector(dir, d); o.quaternion.copy(cam.quaternion);
  const hh = 2 * d * Math.tan((cam.fov * Math.PI) / 360); o.scale.set((hh * 9) / 16 / 0.3, hh / 0.533, 1);
};

// ================================================================ SET: kitchen
function kitchen() {
  const set = new Set3D({
    background: '#3a2418', fog: { color: '#5a3828', density: 0.03 },
    grade: { vignette: 0.32, vignetteColor: '#1a0c06', saturation: 1.1, contrast: 1.04, tint: '#fff6ea' },
    bloom: { strength: 0.6, radius: 0.5, threshold: 1.0 }, charTint: '#fff0dc',
  });
  // floor + walls
  const floorTex = world.tileTexture({ base: '#e6d4b4', n: 4 });
  set.add(world.quad({ size: [8, 9], at: [0, 0, 0.5], rot: [-Math.PI / 2, 0, 0], material: toon('#e6d4b4', { map: floorTex }) }));
  const wallM = toon(CREAM);
  set.add(world.box({ size: [3.9, 3.2, 0.1], at: [-1.85, 1.6, -3.05], material: wallM }));       // back wall left of the door
  set.add(world.box({ size: [1.1, 3.2, 0.1], at: [3.15, 1.6, -3.05], material: wallM }));        // right of the door
  set.add(world.box({ size: [1.0, 0.9, 0.1], at: [2.1, 2.75, -3.05], material: wallM }));        // above the door
  set.add(world.box({ size: [0.1, 3.2, 8], at: [-3.65, 1.6, 0.5], material: toon('#f0dcc0') }));
  set.add(world.box({ size: [0.1, 3.2, 8], at: [3.65, 1.6, 0.5], material: toon('#f0dcc0') }));
  // corridor behind the door (dim)
  set.add(world.box({ size: [2.2, 3.2, 0.1], at: [2.1, 1.6, -4.4], color: '#8a6a58' }));
  set.add(world.quad({ size: [2.2, 1.6], at: [2.1, 0.001, -3.8], rot: [-Math.PI / 2, 0, 0], material: toon('#a88a6a') }));
  for (const x of [1.58, 2.62]) set.add(world.box({ size: [0.1, 2.3, 0.18], at: [x, 1.15, -3.0], color: '#7a4a2a' }));
  set.add(world.box({ size: [1.15, 0.1, 0.18], at: [2.1, 2.3, -3.0], color: '#7a4a2a' }));
  // marigold toran over the door
  for (let i = 0; i < 13; i++) { const x = 1.6 + i * 0.085, y = 2.24 - Math.sin((i / 12) * Math.PI) * 0.14; const m = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), toon(i % 2 ? '#ff9a1a' : '#ffc81a')); m.position.set(x, y, -2.92); set.add(m); }
  for (const x of [1.62, 2.1, 2.58]) { const lf = world.box({ size: [0.06, 0.12, 0.01], at: [x, 2.08, -2.92], color: '#3a8a3a' }); set.add(lf); }
  // mint tile backsplash + back counter
  const tiles = world.tileTexture({ base: MINT, n: 6 });
  set.add(world.quad({ size: [4.5, 0.85], at: [-1.05, 1.32, -2.99], material: toon(MINT, { map: tiles }) }));
  set.add(world.box({ size: [4.6, 0.88, 0.62], at: [-1.1, 0.44, -2.7], color: TERRA }));
  for (let i = 0; i < 5; i++) set.add(world.box({ size: [0.82, 0.62, 0.02], at: [-2.9 + i * 0.92, 0.42, -2.385], color: '#b44a34' }));
  for (let i = 0; i < 5; i++) set.add(world.box({ size: [0.14, 0.03, 0.03], at: [-2.9 + i * 0.92, 0.68, -2.37], color: '#e8d8b0' }));
  set.add(world.box({ size: [4.7, 0.06, 0.68], at: [-1.1, 0.9, -2.7], color: '#3a3036' }));
  // window (warm morning light)
  const WX = -1.6, WY = 2.0;
  set.add(world.quad({ size: [1.3, 0.95], at: [WX, WY, -2.99], material: neon('#ffe3ae', 0.95) }));
  for (const dx of [-0.66, 0, 0.66]) set.add(world.box({ size: [0.06, 1.05, 0.08], at: [WX + dx, WY, -2.96], color: '#7a4a2a' }));
  for (const dy of [-0.5, 0.5]) set.add(world.box({ size: [1.4, 0.07, 0.1], at: [WX, WY + dy, -2.96], color: '#7a4a2a' }));
  set.add(world.box({ size: [1.5, 0.05, 0.22], at: [WX, WY - 0.54, -2.9], color: '#7a4a2a' }));
  { const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.16, 12), toon(TERRA)); pot.position.set(WX + 0.42, WY - 0.43, -2.88); set.add(pot);
    for (let i = 0; i < 6; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), toon('#3a9a4a')); lf.position.set(WX + 0.42 + Math.sin(i * 2.1) * 0.08, WY - 0.3 + (i % 3) * 0.05, -2.88 + Math.cos(i * 2.1) * 0.05); lf.scale.set(1, 0.6, 1); set.add(lf); } }
  set.add(halo('#ffd890', 2.6, 0.32, [WX, WY, -2.9]));
  set.add(P.lightCone({ at: [WX, WY + 0.2, -2.85], dir: [0.45, -0.55, 1], length: 3.6, radius: 1.1, color: '#ffe2b0', opacity: 0.09, intensity: 1 }));
  // shelf with steel dabbas + hanging ladles
  set.add(world.box({ size: [2.2, 0.05, 0.32], at: [0.55, 2.2, -2.85], color: '#7a4a2a' }));
  for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.CylinderGeometry(0.11 - (i % 2) * 0.02, 0.11 - (i % 2) * 0.02, 0.22 + (i % 3) * 0.04, 16), toon(STEEL)); d.position.set(-0.3 + i * 0.34, 2.34, -2.85); set.add(d); const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.115 - (i % 2) * 0.02, 0.115 - (i % 2) * 0.02, 0.02, 16), toon('#dde4ea')); lid.position.set(-0.3 + i * 0.34, 2.46 + (i % 3) * 0.02, -2.85); set.add(lid); }
  set.add(world.box({ size: [1.6, 0.03, 0.03], at: [-2.4, 1.86, -2.93], color: '#9aa2aa' }));
  for (let i = 0; i < 4; i++) { const l = new THREE.Group(); l.position.set(-3.0 + i * 0.38, 1.84, -2.92); set.add(l); l.add(world.box({ size: [0.025, 0.34, 0.02], at: [0, -0.17, 0], color: STEEL })); const b = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toon(STEEL)); b.position.set(0, -0.36, 0); l.add(b); }
  // sofa (living corner, front-left)
  { const SX = -2.85, SZ = 1.55; set.add(world.box({ size: [1.7, 0.42, 0.8], at: [SX, 0.21, SZ], color: '#7a2a5a' })); set.add(world.box({ size: [1.7, 0.7, 0.2], at: [SX, 0.6, SZ - 0.4], color: '#6a2050' })); for (const dx of [-0.9, 0.9]) set.add(world.box({ size: [0.18, 0.62, 0.8], at: [SX + dx, 0.31, SZ], color: '#6a2050' }));
    for (const dx of [-0.45, 0.45]) set.add(world.box({ size: [0.62, 0.12, 0.66], at: [SX + dx, 0.48, SZ + 0.04], color: '#9a3a72' }));
    const cush = world.box({ size: [0.36, 0.3, 0.12], at: [SX - 0.55, 0.68, SZ - 0.22], rot: [0, 0, 0.2], color: TUR }); set.add(cush); }
  // fridge on the right
  set.add(world.box({ size: [0.8, 1.9, 0.7], at: [3.1, 0.95, -1.6], color: '#d8e2e8' }));
  set.add(world.box({ size: [0.04, 0.5, 0.05], at: [2.74, 1.2, -1.24], color: '#8a96a0' }));
  set.add(sign(0.36, 0.24, (g, w, h) => { g.fillStyle = '#fff6c8'; g.fillRect(0, 0, w, h); txt(g, 'DOODH', w / 2, h * 0.4, h * 0.26, TERRA); txt(g, 'LAANA', w / 2, h * 0.72, h * 0.22, TERRA); }, { px: 220, at: [3.1, 1.45, -1.24], order: 1 }));

  // island + stove
  set.add(world.box({ size: [2.3, 0.88, 0.95], at: [0, 0.44, -0.62], color: TUR }));
  for (let i = 0; i < 3; i++) set.add(world.box({ size: [0.66, 0.6, 0.02], at: [-0.74 + i * 0.74, 0.42, -0.14], color: '#e0a02a' }));
  set.add(world.box({ size: [2.4, 0.06, 1.02], at: [0, 0.9, -0.62], color: '#2e2a30' }));
  set.add(world.box({ size: [1.25, 0.06, 0.52], at: [-0.32, 0.96, -0.62], color: '#16161c' }));
  const flames = [];
  for (const x of [COOK[0], KAD[0]]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.018, 6, 24), neon('#3a7bff', 1.1)); ring.rotation.x = Math.PI / 2; ring.position.set(x, 1.0, KAD[2]); set.add(ring);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const f = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.07, 6), neon('#5a9aff', 1.1)); f.position.set(x + Math.cos(a) * 0.1, 1.04, KAD[2] + Math.sin(a) * 0.1); set.add(f); flames.push(f); }
  }
  // kadhai
  const kad = new THREE.Group(); kad.position.set(...KAD); set.add(kad);
  { const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2.4), toon('#3a3a42', { side: THREE.DoubleSide })); bowl.position.y = 0.2; kad.add(bowl);
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 6, 12, Math.PI), toon('#2a2a30')); h.position.set(s * 0.26, 0.2, 0); h.rotation.z = s * Math.PI / 2; kad.add(h); }
    ink(kad, 0.012); }
  const oil = new THREE.Mesh(new THREE.CircleGeometry(0.19, 24), toon('#e0a830')); oil.rotation.x = -Math.PI / 2; oil.position.set(KAD[0], KAD[1] + 0.1, KAD[2]); set.add(oil);
  const seeds = []; { const r = mulberry32(11); for (let i = 0; i < 26; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.012, 5, 4), toon('#6a4a2a')); s.scale.set(1.8, 0.7, 0.7); s.position.set(KAD[0] + (r() - 0.5) * 0.26, KAD[1] + 0.105, KAD[2] + (r() - 0.5) * 0.26); s.rotation.y = r() * 3; set.add(s); seeds.push(s); } }
  const tadka = P.embers({ center: [KAD[0], KAD[1] + 0.14, KAD[2]], size: [0.32, 0.03, 0.32], count: 34, rise: 0.45, life: 0.5, color: '#ffc060', intensity: 1.8, mote: 0.022, seed: 4 }); set.add(tadka);
  const steamK = P.embers({ center: [KAD[0], KAD[1] + 0.3, KAD[2]], size: [0.3, 0.05, 0.3], count: 18, rise: 0.4, life: 1.8, color: '#ffffff', intensity: 0.32, mote: 0.09, seed: 5 }); set.add(steamK);
  // pressure cooker
  const ckr = new THREE.Group(); ckr.position.set(...COOK); set.add(ckr);
  { const body = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.16, 0.3, 24), toon(STEEL)); body.position.y = 0.17; ckr.add(body);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.05, 24), toon('#d8dee4')); lid.position.y = 0.345; ckr.add(lid);
    ckr.add(world.box({ size: [0.36, 0.035, 0.05], at: [0.3, 0.33, 0], color: '#1a1a20' }));
    ckr.add(world.box({ size: [0.03, 0.06, 0.03], at: [0, 0.395, 0], color: '#2a2a30' })); ink(ckr, 0.012); }
  const whistle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.07, 12), toon('#2a2a30')); whistle.position.set(COOK[0], COOK[1] + 0.46, COOK[2]); set.add(whistle);
  const jet = glowQuad(0.16, 0.9, '#ffffff', 0.32, { at: [COOK[0], COOK[1] + 0.95, COOK[2]] }); set.add(jet);
  const jet2 = glowQuad(0.16, 0.9, '#ffffff', 0.32, { at: [COOK[0], COOK[1] + 0.95, COOK[2]], rot: [0, Math.PI / 2, 0] }); set.add(jet2);
  const steamC = P.embers({ center: [COOK[0], COOK[1] + 0.6, COOK[2]], size: [0.15, 0.1, 0.15], count: 30, rise: 1.4, life: 0.9, color: '#ffffff', intensity: 0.22, mote: 0.09, seed: 6 }); set.add(steamC);
  const seetiB = sign(0.8, 0.4, (g, w, h) => drawBubble(g, w, h, 'SEETI!', { bg: '#ffffff', fg: RED, tail: 'bl' }), { px: 200, at: [COOK[0] - 0.05, COOK[1] + 0.95, COOK[2] + 0.25], rot: [0, -0.5, 0], order: 6 }); set.add(seetiB);
  // spice dabba
  { const db = new THREE.Group(); db.position.set(0.72, 0.93, -0.78); set.add(db);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 24), toon(STEEL)); base.position.y = 0.035; db.add(base);
    const cols = ['#e8c020', '#c82a10', '#6a4a2a', '#2a8a3a', '#e07010', '#f4e8d0', '#8a2a1a'];
    cols.forEach((c, i) => { const a = (i / 6) * Math.PI * 2, rr2 = i === 6 ? 0 : 0.12; const s = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.02, 12), toon(c)); s.position.set(Math.cos(a) * rr2, 0.075, Math.sin(a) * rr2); db.add(s); });
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.02, 24), toon('#d8dee4')); lid.position.set(0, 0.2, -0.16); lid.rotation.x = -1.2; db.add(lid); }
  // jeera jar + oil bottle (animated)
  const jar = new THREE.Group(); set.add(jar);
  { const j = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.16, 14), toon('#e8f0f4', { transparent: true, opacity: 0.9 })); j.position.y = 0.08; jar.add(j);
    const fill = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.1, 14), toon('#7a5a32')); fill.position.y = 0.055; jar.add(fill);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.03, 14), toon(RED)); cap.position.y = 0.17; jar.add(cap); ink(jar, 0.01); }
  const jeeraLbl = pill(0.5, 0.17, 'JEERA', { at: [0, 0.32, 0], bg: '#7a5a32', fg: '#ffffff', rim: OFFW }); jar.add(jeeraLbl);
  const bottle = new THREE.Group(); set.add(bottle);
  { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.26, 14), toon('#f2c840', { transparent: true, opacity: 0.92 })); b.position.y = 0.13; bottle.add(b);
    const n = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.05, 0.08, 12), toon('#f2c840')); n.position.y = 0.3; bottle.add(n);
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.027, 0.027, 0.03, 12), toon('#2a8a3a')); c.position.y = 0.355; bottle.add(c); ink(bottle, 0.01); }
  const telLbl = pill(0.44, 0.17, 'TEL', { at: [0, 0.5, 0], bg: '#2a8a3a', fg: '#ffffff', rim: OFFW }); bottle.add(telLbl);
  const pour = glowQuad(0.025, 0.4, '#ffd040', 1.1, { at: [0, 0, 0], soft: false }); set.add(pour);
  const seedFall = fall({ count: 40, len: 0.32, speed: 0.9, spread: 0.06, size: 0.022, color: '#8a6a3a', seed: 8 }); set.add(seedFall);
  const salt = fall({ count: 80, len: 0.42, speed: 0.38, spread: 0.06, size: 0.016, color: '#ffffff', seed: 9 }); set.add(salt);
  REF.salt = salt.object;
  const saltHalo = halo(GOLD, 1.2, 0.45, [KAD[0], KAD[1] + 0.35, KAD[2]]); set.add(saltHalo);
  // phone on a jar (facing mummy)
  { const st = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.18, 14), toon('#c8e4f0', { transparent: true, opacity: 0.85 })); st.position.set(PHONE[0], PHONE[1] + 0.09, PHONE[2] - 0.08); set.add(st); }
  const ph = phone('#ffd8a8'); ph.position.set(PHONE[0], PHONE[1], PHONE[2]); ph.rotation.set(-0.18, Math.PI + 0.45, 0); set.add(ph);
  const recDot = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), neon(RED, 2)); recDot.position.set(PHONE[0] - 0.02, PHONE[1] + 0.31, PHONE[2] - 0.04); set.add(recDot);

  // labels / comic beats (positions tuned for their shots)
  const pehliP = pill(1.1, 0.3, 'PEHLI BAAR!', { at: [-0.7, 2.4, -1.2], bg: MAG, fg: '#ffffff', rim: OFFW }); set.add(pehliP);
  const cookP = sign(1.25, 0.42, (g, w, h) => drawStamp(g, w, h, 'COOKING VIDEO', TUR), { px: 220, at: [0.35, 2.62, -1.2], rot: [0, 0, -0.06], order: 4 }); set.add(cookP);
  const haanB = sign(0.75, 0.38, (g, w, h) => drawBubble(g, w, h, 'Haan...?', { tail: 'br' }), { px: 220, at: [-0.45, 2.05, -1.2], order: 6 }); set.add(haanB);
  const chalB = sign(0.8, 0.36, (g, w, h) => drawBubble(g, w, h, 'Chal raha hai?', { tail: 'br' }), { px: 220, at: [-0.38, 1.98, -1.1], order: 6 }); set.add(chalB);
  const qMarks = [0, 1, 2].map((i) => { const q = sign(0.22, 0.3, (g, w, h) => txt(g, '?', w / 2, h / 2, h * 0.9, GOLD, { stroke: INKC, sw: 10 }), { px: 200, at: [0.12 + i * 0.16, 1.98 + (i % 2) * 0.1, -1.25], order: 6 }); set.add(q); return q; });
  // clapper (ruko ruko, phir se)
  const clap = new THREE.Group(); set.add(clap);
  const takeN = [1, 2, 3].map((n) => { const q = sign(0.5, 0.36, (g, w, h) => { g.fillStyle = '#18181e'; g.fillRect(0, 0, w, h); txt(g, `TAKE ${n}`, w / 2, h * 0.38, h * 0.22, '#ffffff'); txt(g, 'MUMMY KI RASOI', w / 2, h * 0.72, h * 0.12, TUR); }, { px: 220, order: 7 }); clap.add(q); return q; });
  const clapTop = new THREE.Group(); clapTop.position.set(-0.25, 0.2, 0.01); clap.add(clapTop);
  clapTop.add(sign(0.5, 0.09, (g, w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f4f4f8' : '#18181e'; g.fillRect(i * w / 6, 0, w / 6, h); } }, { px: 220, at: [0.25, 0.045, 0], order: 8 }));
  const rukoB = sign(0.8, 0.38, (g, w, h) => drawBubble(g, w, h, 'Ruko ruko!', { tail: 'br', fg: RED }), { px: 220, at: [-0.38, 2.12, -1.25], order: 7 }); set.add(rukoB);
  const phirP = pill(0.8, 0.24, 'PHIR SE ↺', { at: [0.32, 2.2, -1.25], bg: INKC, fg: GOLD, rim: GOLD, order: 7 }); set.add(phirP);
  clap.position.set(0.42, 1.42, 0.55); clap.rotation.set(0, 0.1, 0.12); clap.scale.setScalar(0.55);
  const acchaB = sign(0.9, 0.42, (g, w, h) => drawBubble(g, w, h, 'Accha suno!', { tail: 'br', fg: MAG }), { px: 220, at: [-0.4, 2.15, -1.3], rot: [0, 0.4, 0], order: 6 }); set.add(acchaB);
  const pehleJ = pill(1.0, 0.26, 'PEHLE JEERA...', { at: [KAD[0] - 0.05, 1.42, KAD[2] - 0.45], bg: '#7a5a32', fg: '#ffffff', rim: OFFW, order: 6 }); set.add(pehleJ);
  const jeeraX = sign(0.42, 0.42, (g, w, h) => drawX(g, w, h), { px: 200, order: 8 }); set.add(jeeraX);
  const nahiB = sign(0.85, 0.4, (g, w, h) => drawBubble(g, w, h, 'NAHI NAHI!', { tail: 'br', fg: RED }), { px: 220, at: [-0.45, 2.12, -1.25], order: 6 }); set.add(nahiB);
  const telOk = pill(0.8, 0.23, 'PEHLE TEL ✓', { at: [0.18, 1.66, -0.9], bg: GRN, fg: INKC, rim: OFFW, order: 6 }); set.add(telOk);
  const chaiB = sign(0.95, 0.42, (g, w, h) => drawBubble(g, w, h, 'Chai banegi kya?', { tail: 'br', fg: '#2a6ab8' }), { px: 220, at: [0.8, 2.22, -1.82], rot: [0, 1.68, 0], order: 6 }); set.add(chaiB);
  const angryM = sign(0.36, 0.36, (g, w, h) => { g.strokeStyle = RED; g.lineWidth = 16; g.lineCap = 'round'; for (const [a, b] of [[0.2, 0.42], [0.58, 0.8]]) { g.beginPath(); g.moveTo(w * a, h * 0.2); g.lineTo(w * b, h * 0.45); g.moveTo(w * b, h * 0.55); g.lineTo(w * a, h * 0.8); g.stroke(); } }, { px: 200, at: [0.05, 2.0, -1.55], rot: [0, 1.94, 0], order: 7 }); set.add(angryM);
  // namak line (golden)
  const namakS = sign(0.92, 0.3, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 30); g.fillStyle = '#3a2406'; g.fill(); g.strokeStyle = GOLD; g.lineWidth = 10; g.stroke(); txt(g, '"NAMAK ANDAAZ SE DAALO"', w / 2, h * 0.38, fit(g, '"NAMAK ANDAAZ SE DAALO"', h * 0.28, w * 0.88), GOLD); txt(g, 'naap ke nahi', w / 2, h * 0.72, h * 0.2, '#fff0c0'); }, { px: 200, at: [KAD[0], 1.75, KAD[2] - 0.1], glowI: 0.7, order: 6 }); set.add(namakS);
  const spoon = new THREE.Group(); set.add(spoon);
  { spoon.add(world.box({ size: [0.03, 0.22, 0.015], at: [0, 0.11, 0], color: STEEL })); const cup = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), toon(STEEL, { side: THREE.DoubleSide })); cup.position.y = 0.24; cup.rotation.x = Math.PI; spoon.add(cup); }
  const spoonP = pill(0.5, 0.15, '1 TSP', { at: [0, 0.36, 0], bg: '#3a4a5a', fg: '#ffffff', rim: OFFW, order: 6 }); spoon.add(spoonP);
  const spoonX = sign(0.26, 0.26, (g, w, h) => drawX(g, w, h), { px: 200, at: [0, 0.2, 0.05], order: 8 }); spoon.add(spoonX);
  // CTA
  const saveIcon = sign(0.62, 0.8, drawSave, { px: 220, at: [0.05, 2.45, -0.9], glowI: 0.5, order: 6 }); set.add(saveIcon);
  const keySign = neonText('MUMMY', { w: 2.4, h: 0.8, color: '#ff4fa0', at: [WX + 0.3, 2.85, -2.93], intensity: 1.05 }); set.add(keySign);
  const keyHalo = halo('#ff4fa0', 3.4, 0.32, [WX + 0.3, 2.85, -2.85]); set.add(keyHalo);
  set.add(P.confetti({ at: [0, 2.6, -1.0], t0: T.key + 0.05, count: 170, speed: 3.6, gravity: 2.6, life: 1.4, colors: [TUR, MAG, GRN, '#ffffff', '#ff9a1a'], seed: 9 }));
  set.add(fx.burst({ at: [WX + 0.3, 2.85, -2.7], t0: T.key, count: 50, speed: 2.4, gravity: 3, life: 0.8, color: '#ffd0e8', mote: 0.035, intensity: 1.4, dir: [0, 0, 1], cone: 1.4, seed: 41 }));
  set.add(fx.burst({ at: [KAD[0], KAD[1] + 0.15, KAD[2]], t0: T.tel, count: 60, speed: 1.8, gravity: 4, life: 0.6, color: '#ffd080', mote: 0.025, intensity: 2.2, dir: [0, 1, 0], cone: 1.6, seed: 12 }));
  set.add(fx.burst({ at: [COOK[0], COOK[1] + 0.5, COOK[2]], t0: T.seeti, count: 36, speed: 2.0, gravity: -0.5, life: 0.8, color: '#ffffff', mote: 0.05, intensity: 0.35, dir: [0, 1, 0], cone: 0.6, seed: 13 }));
  set.add(fx.dust({ center: [-0.8, 1.6, -1.6], size: [3, 2, 2.4], count: 50, color: '#ffe8c0', mote: 0.018, intensity: 0.7 }));
  // camera-locked viewfinder overlay
  const rec = sign(0.3, 0.533, (g, w, h) => drawRec(g, w, h, 'REC  00:0' + 1), { px: 3600, order: 20 });
  rec.material.depthTest = false; rec.material.fog = false; set.add(rec); REF.rec = rec;
  // lights
  set.add(world.ambient({ sky: '#ffe9c8', ground: '#9a6a4a', intensity: 0.6 }));
  set.add(world.sun({ from: [-3, 5, -6], to: [0, 0.8, -0.6], color: '#ffd9a0', intensity: 0.36, area: 6 }));
  set.add(world.spot({ from: [1.5, 3.1, 2.5], to: [0, 1.0, -1.0], color: '#fff0dc', intensity: 0.3, angle: 50, penumbra: 0.7, mapSize: 512 }));
  const stoveL = new THREE.PointLight('#ff9a40', 0.6, 2.2, 1.8); stoveL.position.set(-0.3, 1.25, -0.4); set.add(stoveL);

  set.onUpdate((t) => {
    // flames + stove light flicker
    flames.forEach((f, i) => { f.scale.y = 0.8 + 0.4 * Math.abs(Math.sin(t * 17 + i * 1.7)); });
    stoveL.intensity = 0.55 + 0.12 * Math.sin(t * 13) + 0.08 * Math.sin(t * 31);
    // overlay: phone POV shots
    rec.visible = (t < 1.9) || (t > 3.15 && t < 5.7);
    recDot.visible = flicker(t, 2, 2, 0.6) === 1;
    // oil + seeds state (jeera first: dry pan; then oil)
    const oilOn = t > 11.15; oil.visible = oilOn; seeds.forEach((s, i) => { s.visible = t > 9.3 + i * 0.02; });
    tadka.object.visible = t > T.tel - 0.05; steamK.object.visible = t > 12.0 || t < 3.2;
    // jeera jar: rests, then tilts over the kadhai (8.8-10.3), then gets an X
    const jl = seg(t, T.pehle - 0.2, T.pehle + 0.2);
    jar.position.set(lerp(0.32, KAD[0] + 0.12, jl), lerp(0.93, KAD[1] + 0.35, jl), lerp(-0.95, KAD[2] - 0.02, jl));
    jar.rotation.z = t > T.jeera - 0.1 && t < 10.35 ? 1.9 * E.outCubic(seg(t, T.jeera - 0.1, T.jeera + 0.15)) : jl * 0.3;
    if (t > 10.35) { const b = E.outCubic(seg(t, 10.35, 10.6)); jar.position.set(lerp(KAD[0] + 0.12, 0.32, b), lerp(KAD[1] + 0.35, 0.93, b), lerp(KAD[2] - 0.02, -0.95, b)); jar.rotation.z = lerp(1.9, 0, b); }
    setS(jeeraLbl, t > 8.0 && t < 10.3 ? pop(t, T.pehle, 0.25) : 0);
    seedFall.object.visible = t > T.jeera && t < 10.3; seedFall.object.position.set(KAD[0] + 0.02, KAD[1] + 0.42, KAD[2] - 0.02);
    setS(jeeraX, t > T.nahi && t < 12.1 ? pop(t, T.nahi, 0.2, 3) : 0); jeeraX.position.set(jar.position.x, jar.position.y + 0.12, jar.position.z + 0.1);
    // oil bottle pours (10.9-12.0)
    const bl = seg(t, T.pehle2 - 0.3, T.pehle2);
    bottle.visible = t > 10.3 && t < 12.15;
    bottle.position.set(lerp(0.45, KAD[0] + 0.28, bl), lerp(0.93, KAD[1] + 0.32, bl), lerp(-0.95, KAD[2], bl)); bottle.rotation.z = t > T.pehle2 ? 2.1 * E.outCubic(seg(t, T.pehle2, T.pehle2 + 0.2)) * (1 - seg(t, 11.85, 12.05)) : 0;
    setS(telLbl, bottle.visible ? pop(t, 10.75, 0.25) : 0);
    pour.visible = t > T.pehle2 + 0.15 && t < 11.85; pour.position.set(KAD[0] + 0.1, KAD[1] + 0.32, KAD[2]); pour.scale.y = 0.7 + 0.1 * Math.sin(t * 30);
    setS(telOk, t > T.tel && t < 12.1 ? pop(t, T.tel, 0.3, 3) : 0);
    // pressure cooker: rattle builds, then SEETI
    const rat = t > T.beech && t < 14.4 ? 0.004 + 0.012 * seg(t, T.beech, T.seeti) : 0;
    ckr.position.set(COOK[0] + Math.sin(t * 61) * rat, COOK[1] + Math.abs(Math.sin(t * 47)) * rat, COOK[2]);
    const wh = t > T.seeti && t < 14.4 ? Math.abs(Math.sin((t - T.seeti) * 38)) * 0.06 : t > T.beech && t < T.seeti ? Math.abs(Math.sin(t * 25)) * 0.012 * seg(t, T.beech, T.seeti) : 0;
    whistle.position.set(ckr.position.x, COOK[1] + 0.43 + wh, COOK[2]);
    const jt = t > T.seeti && t < 14.5 ? E.outCubic(seg(t, T.seeti, T.seeti + 0.15)) * (1 - seg(t, 14.2, 14.5)) : 0;
    jet.visible = jet2.visible = jt > 0.01; jet.scale.set(1, Math.max(0.01, jt * (1 + 0.15 * Math.sin(t * 40))), 1); jet2.scale.copy(jet.scale);
    jet.position.y = jet2.position.y = COOK[1] + 0.48 + 0.45 * jt;
    steamC.object.visible = t > T.seeti - 0.05 && t < 14.6;
    setS(seetiB, t > T.seeti && t < 14.4 ? pop(t, T.seeti, 0.22, 3.4) : 0); seetiB.rotation.z = Math.sin(t * 30) * 0.05;
    // labels
    setS(pehliP, t > 1.9 && t < 3.2 ? pop(t, 1.95, 0.3) : 0);
    cookP.visible = t > T.cooking + 0.5 && t < 3.2; if (cookP.visible) cookP.scale.setScalar(1 + 1.0 * (1 - E.outCubic(seg(t, 1.94, 2.1))));
    setS(haanB, t > T.haan && t < T.chal ? pop(t, T.haan, 0.22) : 0);
    setS(chalB, t > T.chal && t < 5.7 ? pop(t, T.chal, 0.25) : 0);
    qMarks.forEach((q, i) => { setS(q, t > T.hai + i * 0.1 && t < 5.7 ? pop(t, T.hai + i * 0.1, 0.25, 3) : 0); q.position.y = 1.98 + (i % 2) * 0.1 + bob(t, 0.02, 1.4, i * 0.3); });
    // clapper (in front of the camera, left)
    const cl = t > 5.65 && t < 7.05; clap.visible = cl;
    const takeIx = t < T.ruko2 ? 0 : t < T.phir ? 1 : 2; takeN.forEach((q, i) => { q.visible = i === takeIx; });
    const snaps = [T.ruko, T.ruko2, T.phir]; const lastSnap = snaps.filter((s) => t >= s).pop();
    clapTop.rotation.z = lastSnap == null ? 0.5 : 0.5 * Math.min(1, (t - lastSnap) / 0.18) * (t - lastSnap < 0.05 ? 0 : 1);
    setS(rukoB, cl ? pop(t, T.ruko, 0.22, 3) : 0); setS(phirP, cl ? pop(t, T.phir, 0.25, 3) : 0);
    setS(acchaB, t > T.accha - 0.05 && t < 8.0 ? pop(t, T.accha - 0.05, 0.25, 3) : 0);
    setS(pehleJ, t > T.pehle && t < 10.3 ? pop(t, T.pehle, 0.25) : 0);
    setS(nahiB, t > T.nahi && t < 12.1 ? pop(t, T.nahi, 0.22, 3) : 0); nahiB.rotation.z = Math.sin(t * 22) * 0.04;
    setS(chaiB, t > T.chai && t < 16.95 ? pop(t, T.chai, 0.3, 3) : 0);
    setS(angryM, t > T.kya && t < 16.95 ? pop(t, T.kya, 0.2, 3) * (1 + 0.15 * Math.sin(t * 20)) : 0);
    // namak (golden line, slow-mo salt)
    const nm = t > 32.9 && t < 35.6;
    salt.object.visible = nm && t > T.namak; saltHalo.visible = nm; saltHalo.scale.setScalar(1.1 + 0.15 * Math.sin(t * 4));
    setS(namakS, nm ? pop(t, T.namak, 0.4) : 0); namakS.position.y = 2.02 + bob(t, 0.015, 0.5);
    spoon.visible = nm && t > T.naap - 0.05; spoon.position.set(KAD[0] + 0.26, 1.16 + bob(t, 0.02, 0.8), KAD[2] + 0.2); spoon.scale.setScalar(0.7); spoon.rotation.z = Math.sin(t * 3) * 0.15;
    setS(spoonP, spoon.visible ? pop(t, T.naap, 0.25) : 0); setS(spoonX, nm && t > T.nahi3 ? pop(t, T.nahi3, 0.2, 3) : 0);
    // CTA
    setS(saveIcon, t > T.save - 0.05 && t < T.comment + 0.4 ? E.outBack(seg(t, T.save - 0.05, T.save + 0.3), 2.5) * popOut(t, T.comment + 0.2) : 0); saveIcon.position.y = 2.45 + bob(t, 0.03, 0.7);
    keySign.visible = t > T.key && ignite(t, T.key, 0.22, 9) > 0; keySign.scale.setScalar(t > T.key ? 0.75 + 0.25 * E.outBack(seg(t, T.key, T.key + 0.3), 3) : 1);
    keyHalo.visible = keySign.visible;
  });
  return set;
}

// ================================================================ SET: ShifuCut (warm teal studio)
const BLOCKS = [
  ['HAAN, CHAL RAHA HAI?', 'junk', 1.25], ['RUKO RUKO', 'junk', 0.85], ['TEL + JEERA', 'keep', 0.95], ['PHIR SE ↺', 'junk', 0.8],
  ['SEETI!', 'seeti', 0.75], ['TADKA', 'keep', 0.85], ['PAUSE . . .', 'pause', 0.95], ['NAMAK ANDAAZ SE', 'gold', 1.25],
  ['PAUSE . . .', 'pause', 0.85], ['MASALA', 'keep', 0.85],
];
const GAP = 0.08;
const layout = (ids) => { const tot = ids.reduce((s, i) => s + BLOCKS[i][2], 0) + GAP * (ids.length - 1); let x = -tot / 2; const o = {}; for (const i of ids) { o[i] = x + BLOCKS[i][2] / 2; x += BLOCKS[i][2] + GAP; } return o; };
const X0 = layout(BLOCKS.map((_, i) => i));
const KEEP = [2, 5, 7, 9];
const X1 = layout(KEEP);
const X2 = layout([7, 2, 5, 9]);
const blockX = (i, t) => {
  if (t < 30.45 || !KEEP.includes(i)) return X0[i];
  if (t < 35.6) return lerp(X0[i], X1[i], E.inOutCubic(seg(t, 30.45, 30.95)));
  return lerp(X1[i], X2[i], E.inOutCubic(seg(t, 35.6, T.shuruaat2)));
};

function studio() {
  const set = new Set3D({
    background: '#071414', fog: { color: '#0a2020', density: 0.035 },
    grade: { vignette: 0.38, vignetteColor: '#020808', saturation: 1.1, contrast: 1.05 },
    bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, charTint: '#f0fff8',
  });
  const grid = new THREE.GridHelper(120, 120, new THREE.Color(TEAL).multiplyScalar(0.8), new THREE.Color('#0f3a3a')); set.add(grid);
  set.add(world.quad({ size: [60, 60], at: [0, -0.01, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#0a1818') }));
  // back skyline of floating spice-coloured panels
  { const r = mulberry32(3); for (let i = 0; i < 14; i++) { const q = world.box({ size: [0.6 + r() * 1.2, 0.4 + r() * 1.5, 0.08], at: [-9 + i * 1.4, 2.5 + r() * 2.5, -6 - r() * 2], material: neon([TEAL, TUR, MAG, '#ff9a1a'][i % 4], 0.1), shadow: false }); q.position.z -= 3; set.add(q); } }
  const logo = neonText('ShifuCut', { w: 3.2, h: 0.85, color: TEAL, at: [0, 4.0, -2.2], intensity: 1.05 }); set.add(logo);
  const logoHalo = halo(TEAL, 4, 0.3, [0, 4.0, -2.3]); set.add(logoHalo);
  // ---- 20:00 vs 4:00 film strips
  const filmTex = world.drawnTexture(1600, 140, (g, w, h) => drawFilm(g, w, h, false));
  const filmLong = world.quad({ size: [10, 0.88], at: [0, 2.2, -0.6], material: world.flat({ map: filmTex }) }); set.add(filmLong);
  const longLbl = pill(1.4, 0.36, '20:00', { at: [0, 3.65, -0.5], bg: INKC, fg: '#ffffff', rim: '#ff9a9a' }); set.add(longLbl);
  const mess = ['haan?', 'RUKO RUKO', 'SEETI!', 'chai?', 'PAUSE...', 'PHIR SE', 'umm...'].map((s, i) => { const q = pill(0.95, 0.26, s, { at: [-3.6 + i * 1.2, 2.85 + (i % 2) * 0.32, -0.45], bg: i % 3 === 2 ? '#6a2a10' : '#3a1418', fg: i % 2 ? '#ffb0a0' : '#ffd8a0', rim: '#ff8a7a', order: 4 }); set.add(q); return q; });
  const shortTex = world.drawnTexture(320, 140, (g, w, h) => drawFilm(g, w, h, true));
  const filmShort = world.quad({ size: [2.0, 0.88], at: [0, 1.0, -0.3], material: world.glow({ map: shortTex, color: '#ffffff', intensity: 0.75 }) }); set.add(filmShort);
  const shortLbl = pill(1.6, 0.36, '04:00 RECIPE', { at: [0, 0.38, -0.2], bg: GOLD, fg: INKC, rim: '#fff0c0' }); set.add(shortLbl);
  const sirfP = sign(1.0, 0.42, (g, w, h) => drawStamp(g, w, h, 'SIRF', GOLD), { px: 220, at: [-0.75, 1.62, -0.1], rot: [0, 0, 0.08], order: 5 }); set.add(sirfP);
  // ---- portal + raw video card
  const portal = new THREE.Group(); portal.position.set(0.6, 1.9, -1.0); set.add(portal);
  portal.add(new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.07, 10, 48), neon(TEAL, 1.0)));
  const swirl = sign(1.9, 1.9, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,220,140,0.9)'); gr.addColorStop(0.5, 'rgba(24,200,184,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.5)'; g.lineWidth = 8; for (let k = 0; k < 4; k++) { g.beginPath(); for (let a = 0; a < 9; a += 0.1) { const r = a * 22; const x = w / 2 + Math.cos(a + k * 1.57) * r, y = h / 2 + Math.sin(a + k * 1.57) * r; if (a === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); } }, { px: 160, glowI: 0.6, order: 2 }); portal.add(swirl);
  const card = sign(1.1, 0.74, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 26); g.fillStyle = '#2a1418'; g.fill(); g.strokeStyle = '#ff9a7a'; g.lineWidth = 8; g.stroke(); txt(g, 'mummy_raw.mp4', w / 2, h * 0.36, h * 0.15, '#ffffff'); txt(g, '20:00', w / 2, h * 0.68, h * 0.26, '#ffb0a0'); }, { px: 220, order: 6 }); set.add(card);
  set.add(fx.burst({ at: [0.6, 1.9, -0.9], t0: T.shifu + 0.05, count: 70, speed: 3, gravity: 1.5, life: 0.9, color: '#ffe6a0', mote: 0.05, intensity: 2.4, dir: [0, 0, 1], cone: 1.6, seed: 4 }));
  // ---- timeline blocks
  const rail = world.box({ size: [11, 0.05, 0.3], at: [0, 1.15, 0], material: neon(TEAL, 0.5), shadow: false }); set.add(rail);
  const colOf = { junk: '#c8323e', keep: '#1f9a8a', seeti: '#e8eef2', pause: '#5a6270', gold: GOLD };
  const blocks = BLOCKS.map(([label, kind, w], i) => {
    const g = new THREE.Group(); set.add(g);
    g.add(world.box({ size: [w, 0.5, 0.14], at: [0, 0, 0], material: kind === 'gold' ? neon(GOLD, 0.75) : toon(colOf[kind]), shadow: false }));
    const fg = kind === 'seeti' || kind === 'gold' ? INKC : '#ffffff';
    g.add(sign(w - 0.06, 0.42, (c, W, H) => txt(c, label, W / 2, H / 2 + 2, fit(c, label, H * 0.42, W * 0.9), fg), { px: 220, at: [0, 0, 0.075], order: 3 }));
    g.userData.kind = kind; g.userData.w = w; return g;
  });
  blocks.forEach((b, i) => { if (b.userData.kind === 'junk') set.add(fx.burst({ at: [X0[i], 1.45, 0.1], t0: T.kat + 0.02, count: 26, speed: 2.4, gravity: 5, life: 0.7, color: '#ff9a8a', mote: 0.04, intensity: 2.0, dir: [0, 1, 0.6], cone: 1.2, seed: 30 + i })); if (b.userData.kind === 'pause' || b.userData.kind === 'seeti') set.add(fx.burst({ at: [X0[i], 1.45, 0.1], t0: b.userData.kind === 'seeti' ? T.seeti2 + 0.1 : T.gayab, count: 30, speed: 1.6, gravity: -0.4, life: 0.8, color: '#e8f0f4', mote: 0.07, intensity: 0.9, dir: [0, 1, 0.3], cone: 1.5, seed: 50 + i })); });
  const laser = glowQuad(0.06, 2.4, RED, 1.6, { at: [0, 1.45, 0.12] }); set.add(laser);
  const katS = sign(1.5, 0.46, (g, w, h) => drawStamp(g, w, h, 'SAB KAT GAYA ✓', GRN), { px: 220, at: [-2.6, 2.2, 0.3], rot: [0, 0, -0.05], order: 6 }); set.add(katS);
  const gayabS = sign(1.2, 0.4, (g, w, h) => drawStamp(g, w, h, 'GAYAB!', '#bfe8ff'), { px: 220, at: [0.7, 2.25, 0.3], rot: [0, 0, 0.06], order: 6 }); set.add(gayabS);
  const seetiPuff = P.embers({ center: [X0[4], 1.5, 0.05], size: [0.4, 0.05, 0.1], count: 12, rise: 0.6, life: 1.0, color: '#ffffff', intensity: 0.45, mote: 0.08, seed: 15 }); set.add(seetiPuff);
  // gold scanner
  const scan = glowQuad(0.3, 1.2, GOLD, 0.45, { at: [0, 1.45, 0.2] }); set.add(scan);
  const goldHalo = halo(GOLD, 2.2, 0.45, [X1[7], 1.45, 0.2]); set.add(goldHalo);
  const lineP = pill(1.4, 0.3, 'MUMMY KI EK LINE', { at: [X1[7], 2.05, 0.2], bg: INKC, fg: GOLD, rim: GOLD, order: 6 }); set.add(lineP);
  const hookP = pill(1.1, 0.38, 'HOOK', { at: [X2[7], 2.0, 0.2], bg: GOLD, fg: INKC, rim: '#fff0c0', order: 6 }); set.add(hookP);
  const startP = pill(0.9, 0.26, '0:00', { at: [X2[7] - 0.35, 0.82, 0.15], bg: INKC, fg: '#ffffff', rim: TEAL, order: 6 }); set.add(startP);
  set.add(P.confetti({ at: [X2[7], 2.2, 0.3], t0: T.shuruaat2 + 0.05, count: 120, speed: 3, gravity: 3, life: 1.2, colors: [GOLD, TEAL, '#ffffff', MAG], seed: 21 }));
  // ---- reel phone + caption pills
  const RP = new THREE.Group(); RP.position.set(0, 1.85, 1.4); set.add(RP);
  RP.add(world.box({ size: [1.35, 2.5, 0.1], at: [0, 0, -0.06], color: '#101016' }));
  RP.add(sign(1.25, 2.38, drawReel, { px: 180, at: [0, 0, 0.0], glowI: 0.55, order: 2 }));
  RP.add(neonFrame(1.45, 2.6, { color: TEAL, intensity: 0.7, at: [0, 0, 0.02] }));
  const capP = [['NAMAK', '#fff0d8', -0.05, TEAL], ['ANDAAZ SE', GOLD, 0.0, GOLD], ['DAALO', TEAL, 0.05, TEAL]].map(([s, c, dx, rim], i) => { const q = pill(0.95, 0.24, s, { at: [dx, 0.1 - i * 0.28, 0.08], bg: INKC, fg: c, rim, order: 7 }); RP.add(q); return q; });
  // ---- beta (sofa-less) throw lane
  set.add(fx.dust({ center: [0, 2, 0], size: [10, 3, 4], count: 60, color: '#bff8f0', mote: 0.02, intensity: 0.8 }));
  set.add(world.ambient({ sky: '#a8e8e0', ground: '#0a2020', intensity: 0.55 }));
  set.add(world.spot({ from: [0.5, 5.5, 3.5], to: [0, 1.2, 0], color: '#e8fff8', intensity: 0.8, angle: 42, penumbra: 0.6, mapSize: 1024 }));
  const tPt = new THREE.PointLight(TEAL, 3, 9, 1.6); tPt.position.set(-2.5, 2, 1.5); set.add(tPt);
  const oPt = new THREE.PointLight('#ff9a40', 2.2, 9, 1.6); oPt.position.set(2.5, 2, 1.5); set.add(oPt);

  set.onUpdate((t) => {
    grid.position.x = -(t * 0.4) % 1;
    const logoOn = t > T.shifu + 0.05; logo.visible = logoOn && ignite(t, T.shifu + 0.05, 0.3, 5) > 0; logoHalo.visible = logo.visible;
    // strips (16.9 - 21.45)
    const st = t > 16.85 && t < 21.5;
    filmLong.visible = st; filmLong.position.x = 1.5 - (t - 16.9) * 0.6; filmLong.material.color.setScalar(t > T.sirf ? 0.45 : 1);
    setS(longLbl, st ? pop(t, T.bees, 0.3) : 0);
    mess.forEach((q, i) => { setS(q, st ? pop(t, 17.0 + i * 0.28, 0.25, 3) : 0); q.position.x = -3.6 + i * 1.2 + filmLong.position.x - 1.5 + 1.8; });
    setS(filmShort, st ? pop(t, T.recipe, 0.35) : 0); filmShort.position.y = 1.0 + bob(t, 0.02, 0.6);
    setS(shortLbl, st ? pop(t, T.chaar, 0.3, 3) * (t > T.minute2 ? 1 + 0.12 * Math.exp(-(t - T.minute2) * 5) : 1) : 0);
    setS(sirfP, st ? pop(t, T.sirf, 0.2, 3) : 0);
    // portal + card (22.8 - 25.6)
    const pv = t > 22.8 && t < 25.65; setS(portal, pv ? pop(t, 22.85, 0.4) : 0); swirl.rotation.z = -t * 2.2;
    const cu = seg(t, T.video2, T.shifu); card.visible = pv && t > 23.0 && t < T.shifu + 0.05;
    card.position.set(lerp(-0.8, 0.6, E.inCubic(cu)), 1.6 + Math.sin(cu * Math.PI) * 0.7 + (1 - cu) * 0.2, lerp(0.6, -1.0, cu)); card.rotation.z = (1 - cu) * 0.3 - cu * 4; card.scale.setScalar(1 - 0.8 * cu);
    // timeline (25.6 - 37.3)
    const tl = t > 25.6 && t < 37.3;
    rail.visible = tl;
    blocks.forEach((b, i) => {
      const k = b.userData.kind;
      let vis = tl, y = 1.45, s = 1, rz = 0, x = blockX(i, t);
      const shake = (t0, t1) => (t > t0 && t < t1 ? Math.sin(t * 50 + i) * 0.03 : 0);
      if (k === 'junk') { const wds = [T.ruko3, T.ruko4, T.ruko4, T.phir3]; const ws = i === 0 ? 25.65 : wds[i]; x += shake(ws, T.kat); if (t > T.kat) { const u = t - T.kat; y = 1.45 + u * 2 - u * u * 6; rz = u * (i % 2 ? 6 : -6); x += (i - 1.5) * u * 1.5; s = 1 - seg(t, T.kat + 0.25, T.kat + 0.5); } }
      if (k === 'seeti') { x += shake(28.4, T.seeti2 + 0.1); if (t > T.seeti2 + 0.1) s = 1 - E.inBack(seg(t, T.seeti2 + 0.1, T.seeti2 + 0.35), 2); }
      if (k === 'pause') { const st2 = seg(t, T.lambe, T.pause + 0.2); b.scale.x = 1 + 0.35 * st2; if (t > T.gayab) s = 1 - E.inBack(seg(t, T.gayab, T.gayab + 0.25), 2); }
      if (k === 'gold') { const up = t > 35.6 && t < T.shuruaat2 + 0.1 ? Math.sin(seg(t, 35.6, T.shuruaat2) * Math.PI) * 0.9 : 0; y += up; s = 1 + (t > T.line && t < 33.2 ? 0.08 * Math.sin(t * 9) : 0); }
      b.visible = vis && s > 0.01; b.position.set(x, y, 0); b.rotation.z = rz; const sx = k === 'pause' ? b.scale.x : 1; b.scale.set(sx * s, s, s);
    });
    laser.visible = tl && t > T.sab - 0.1 && t < T.kat + 0.12; laser.position.x = lerp(-4.8, -1.2, seg(t, T.sab - 0.1, T.kat));
    setS(katS, tl && t > T.gaya && t < 28.45 ? pop(t, T.gaya, 0.25, 3) : 0);
    setS(gayabS, tl && t > T.gayab && t < 31.0 ? pop(t, T.gayab, 0.25, 3) : 0);
    seetiPuff.object.visible = tl && t > 28.4 && t < T.seeti2 + 0.15;
    scan.visible = tl && t > 31.0 && t < T.line + 0.4; scan.position.x = t < T.line ? lerp(X1[2] - 0.8, X1[7], E.inOutCubic(seg(t, 31.05, T.line))) : X1[7];
    goldHalo.visible = tl && t > T.line && t < 35.6; goldHalo.position.x = blockX(7, t); goldHalo.scale.setScalar(2.2 + 0.3 * Math.sin(t * 6));
    setS(lineP, tl && t > T.line && t < 35.6 ? pop(t, T.line, 0.3) : 0);
    setS(hookP, tl && t > T.shuruaat2 ? pop(t, T.shuruaat2, 0.3, 3) : 0);
    setS(startP, tl && t > 35.6 ? pop(t, 35.7, 0.25) : 0);
    // reel phone (37.3 - 38.6)
    const rv = t > 37.25 && t < 38.65; setS(RP, rv ? pop(t, 37.25, 0.3) : 0);
    capP.forEach((q, i) => { const t0 = [T.captions, T.captions + 0.25, T.lage][i]; const u = t > t0 ? E.outBack(seg(t, t0, t0 + 0.25), 2.6) : 0; q.visible = rv && t > t0; q.position.y = 0.45 - i * 0.28 + (1 - u) * 0.6 - 0.6 * (1 - Math.min(1, u * 3)); q.scale.setScalar(Math.max(0.001, u)); });
    tPt.intensity = 2.6 + Math.sin(t * 2); oPt.intensity = 2 + Math.cos(t * 2);
  });
  return set;
}

// ================================================================ SET: parivaar (family group goes wild)
function family() {
  const set = new Set3D({
    background: '#1c0f1e', fog: { color: '#2a1428', density: 0.03 },
    grade: { vignette: 0.36, vignetteColor: '#0c0410', saturation: 1.1, contrast: 1.04 },
    bloom: { strength: 0.65, radius: 0.5, threshold: 1.0 }, charTint: '#fff0f4',
  });
  set.add(world.quad({ size: [40, 40], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#3a2030') }));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(2.6, 40), toon('#8a2a4a')); rug.rotation.x = -Math.PI / 2; rug.position.y = 0.005; set.add(rug);
  const rug2 = new THREE.Mesh(new THREE.RingGeometry(2.2, 2.4, 40), toon(TUR)); rug2.rotation.x = -Math.PI / 2; rug2.position.y = 0.01; set.add(rug2);
  // string lights
  for (let k = 0; k < 2; k++) for (let i = 0; i < 22; i++) { const x = -5 + i * 0.48, y = 4.6 - k * 0.5 - Math.sin((i / 21) * Math.PI) * 0.5; const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), neon(['#ffd060', '#ff8ab0', '#8affd8'][(i + k) % 3], 1.4)); b.position.set(x, y, -2.6 + k * 0.3); set.add(b); }
  // giant chat phone
  const BP = new THREE.Group(); BP.position.set(0, 2.55, -1.6); set.add(BP);
  BP.add(world.box({ size: [2.5, 4.4, 0.16], at: [0, 0, -0.09], color: '#0c0c12' }));
  const chats = [1, 2, 3, 4, 5, 6, 7].map((n) => { const q = sign(2.3, 4.2, (g, w, h) => drawChat(g, w, h, n), { px: 150, at: [0, 0, 0.0], glowI: 0.5, order: 2 }); q.visible = false; BP.add(q); return q; });
  BP.add(neonFrame(2.6, 4.5, { color: '#ff7ab0', intensity: 0.6, at: [0, 0, 0.02] }));
  const fwdP = pill(1.9, 0.4, '↪ FORWARDED 99+', { at: [0, 2.55, 0.15], bg: '#7a2a4a', fg: '#ffffff', rim: '#ffb0d0', order: 6 }); BP.add(fwdP);
  // relatives
  const REL = [['#e85a8a', '#3a2418', 1], ['#5a8ae8', '#cfcfcf', 0], ['#f2a83a', '#20161a', 1], ['#3ab88a', '#5a5a5a', 0], ['#a85ae8', '#20161a', 1]].map(([c, h, bun], i) => { const m = mini(c, h, !!bun); const a = Math.PI * (0.15 + i * 0.175); m.position.set(Math.cos(a) * -2.0, 0, 0.9 - Math.sin(a) * 0.6 + 0.4); m.rotation.y = -Math.cos(a) * 0.5; set.add(m); return m; });
  // bubbles arcing from their phones to the big phone
  const flyers = []; for (let i = 0; i < 10; i++) { const q = sign(0.5, 0.3, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 18); g.fillStyle = i % 2 ? '#d6f2cc' : '#ffffff'; g.fill(); txt(g, i % 3 ? '↪ ♥' : '♥♥', w / 2, h / 2 + 2, h * 0.5, i % 2 ? '#2a7a4a' : MAG); }, { px: 160, order: 7 }); set.add(q); flyers.push(q); }
  const hearts = P.embers({ center: [0, 1.2, 0.6], size: [4, 0.3, 1.5], count: 30, rise: 0.8, life: 1.6, color: '#ff6aa0', intensity: 1.6, mote: 0.06, seed: 7 }); set.add(hearts);
  // balance: recipe vs mummy ki line
  const BAL = new THREE.Group(); BAL.position.set(0, 0, 1.6); set.add(BAL);
  BAL.add(world.box({ size: [0.1, 1.5, 0.1], at: [0, 0.75, 0], color: '#c8a050' }));
  BAL.add(world.box({ size: [0.6, 0.08, 0.4], at: [0, 0.04, 0], color: '#7a5a20' }));
  const beam = new THREE.Group(); beam.position.y = 1.55; BAL.add(beam);
  beam.add(world.box({ size: [1.45, 0.06, 0.06], at: [0, 0, 0], color: '#e0b850' }));
  const pans = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.x = s * 0.68; beam.add(p); const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.06, 20), toon('#e0b850')); pan.position.y = -0.5; p.add(pan); for (const a of [0, 2.1, 4.2]) p.add(world.box({ size: [0.01, 0.5, 0.01], at: [Math.cos(a) * 0.25, -0.25, Math.sin(a) * 0.25], color: '#c8a050' })); return p; });
  const recipeC = sign(0.55, 0.36, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 14); g.fillStyle = '#e8e0d4'; g.fill(); txt(g, 'RECIPE', w / 2, h * 0.38, h * 0.24, '#7a6a5a'); txt(g, '4:00', w / 2, h * 0.7, h * 0.18, '#9a8a7a'); }, { px: 200, at: [0, -0.22, 0.05], order: 5 }); pans[0].add(recipeC);
  const lineC = sign(0.8, 0.5, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#3a2406'; g.fill(); g.strokeStyle = GOLD; g.lineWidth = 8; g.stroke(); txt(g, 'MUMMY KI', w / 2, h * 0.32, h * 0.2, GOLD); txt(g, 'LINE ♥', w / 2, h * 0.66, h * 0.26, '#ffffff'); }, { px: 200, at: [0, -0.1, 0.05], glowI: 0.6, order: 5 }); pans[1].add(lineC);
  const zyP = pill(0.9, 0.28, 'ZYADA ♥', { at: [0.0, 2.25, 1.9], bg: MAG, fg: '#ffffff', rim: OFFW, order: 6 }); set.add(zyP);
  set.add(fx.burst({ at: [0, 2.4, -1.4], t0: T.share, count: 80, speed: 3, gravity: 2.5, life: 1.0, color: '#ffb0d0', mote: 0.05, intensity: 2.4, dir: [0, 0.3, 1], cone: 1.6, seed: 11 }));
  set.add(world.ambient({ sky: '#ffd0e8', ground: '#3a1428', intensity: 0.55 }));
  set.add(world.spot({ from: [0, 5.5, 3.5], to: [0, 1.2, 0], color: '#fff0e8', intensity: 0.75, angle: 45, penumbra: 0.6, mapSize: 1024 }));
  const pk = new THREE.PointLight('#ff6aa0', 2.4, 8, 1.6); pk.position.set(-2.2, 2, 1.5); set.add(pk);
  const yl = new THREE.PointLight('#ffc060', 2.0, 8, 1.6); yl.position.set(2.2, 2, 1.5); set.add(yl);

  const chatAt = [38.65, T.rishtedaar, 39.2, T.recipe2, 40.6, 41.2, T.share];
  set.onUpdate((t) => {
    const n = chatAt.filter((c) => t >= c).length; chats.forEach((q, i) => { q.visible = i === Math.max(0, n - 1); });
    setS(fwdP, t > T.mummy3 ? pop(t, T.mummy3, 0.3, 3) * (1 + 0.08 * Math.sin(t * 10)) : 0);
    REL.forEach((m, i) => { m.visible = t > 40.8 || t < 39.4; m.position.y = Math.abs(Math.sin(t * 5 + i)) * 0.06 * (t > 40.8 ? 1 : 0); m.userData.phone.children[1].material.color.setScalar(0.8 + 0.4 * flicker(t, i + 2, 4, 0.7)); });
    flyers.forEach((q, i) => { const t0 = 40.85 + i * 0.22, u = seg(t, t0, t0 + 0.7); q.visible = t > t0 && u < 1; const src = REL[i % REL.length].position; q.position.set(lerp(src.x + 0.1, (i % 3 - 1) * 0.6, u), lerp(1.2, 2.6 + (i % 4) * 0.3, u) + Math.sin(u * Math.PI) * 1.0, lerp(src.z + 0.3, -1.4, u)); q.scale.setScalar(0.6 + 0.6 * Math.sin(u * Math.PI)); });
    hearts.object.visible = t > 40.8;
    // balance
    const bv = t > 39.4 && t < 40.85; BAL.visible = bv;
    setS(recipeC, bv ? pop(t, T.recipe2, 0.3) : 0); setS(lineC, bv ? pop(t, T.zyada - 0.05, 0.3, 3) : 0);
    const tilt = t < T.zyada ? -0.25 * seg(t, T.recipe2, T.recipe2 + 0.3) : lerp(-0.25, 0.42, E.outElastic(seg(t, T.zyada, T.zyada + 0.7)));
    beam.rotation.z = -tilt; pans.forEach((p) => { p.rotation.z = tilt; });
    setS(zyP, bv && t > T.zyada ? pop(t, T.zyada + 0.1, 0.3, 3) : 0);
    pk.intensity = 2.2 + Math.sin(t * 3); yl.intensity = 1.8 + Math.cos(t * 3);
  });
  return set;
}

// ---------------------------------------------------------------- gear (worn every frame; see _pro README)
const GEAR = {};
const gear = (on = {}) => (ctx) => {
  P.wear(ctx.cast.mummy, 'R', GEAR.sp ??= spatula());
  P.wear(ctx.cast.beta, 'R', GEAR.bp ??= phone('#ffb070'));
  P.wear(ctx.cast.papa, 'R', GEAR.cc ??= chaiCup());
  GEAR.sp.visible = !!on.sp; GEAR.bp.visible = !!on.bp; GEAR.cc.visible = !!on.cc;
};
const NONE = gear(), SPAT = gear({ sp: 1 }), BETA = gear({ bp: 1 }), ALL = gear({ sp: 1, cc: 1 });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const MT = (t0, t1) => [[t0, t1]];
const COOKP = ['holdOut', { lean: 10, headNod: 12 }];

export default defineVideo({
  cast: {
    mummy: { size: 0.5, skin: SKIN, body: { color: MAG, pattern: 'sash', accent: TUR, accent2: '#ffe08a', width: 0.7 }, hair: { style: 'bun', color: '#1a1012' }, expr: 'happy' },
    papa: { size: 0.52, skin: SKIN, body: { color: '#f4efe2', pattern: 'buttons', accent: '#b8a888', width: 0.72 }, hair: { style: 'cap', color: '#6a6a6a' }, expr: 'neutral' },
    beta: { size: 0.46, skin: SKIN, body: { color: '#2b8fa6', pattern: 'stripes', accent: '#1f6f82' }, hair: { style: 'bowl', color: '#20161a' }, expr: 'happy' },
  },
  sets: { kitchen, studio, family },

  shots: [
    // ---- A. HOOK: mummy leans into the lens (phone POV), tadka sizzles
    cut({ id: 'hook', set: 'kitchen', start: 0,
      camera: [{ t: 0, pos: POV.pos, look: POV.look, fov: 46, push: 0.12, arc: 1.0 }],
      update: P.chain(SPAT, P.camFx({ punch: [[T.mummy + 0.02, 0.1, 0.2], [T.cooking, 0.08, 0.16]], shake: 0.003 }), lockOverlay()),
      actors: { mummy: { at: M, face: 0, track: [{ t: 0, pose: ['stand', { lean: 20, headTilt: 12, headNod: 10 }], expr: 'surprised' }, { t: 0.9, pose: ['wave1', { lean: 14 }], expr: 'happy' }], talk: MT(0.9, 1.8) } },
    }),
    cut({ id: 'pehli', set: 'kitchen', start: 1.9,
      camera: [{ t: 1.85, pos: [0.2, 1.7, 3.3], look: [-0.15, 1.55, -1.4], fov: 56, push: 0.06, arc: -1.2 }],
      update: P.chain(SPAT, P.camFx({ punch: [[T.record, 0.08, 0.16]], hits: [1.95], hitAmp: 0.02 })),
      actors: { mummy: { at: M, face: 0, track: [{ t: 1.85, pose: ['holdUp', { headTilt: -8 }], expr: 'excited' }, { t: T.ki, pose: COOKP, expr: 'happy' }] } },
    }),
    // ---- B. SHURUAAT: "haan, chal raha hai?"
    cut({ id: 'shuruaat', set: 'kitchen', start: 3.15,
      camera: [{ t: 3.1, pos: [0.8, 1.45, 1.35], look: POV.look, fov: 46, push: 0.08, arc: -0.8 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.haan, 0.08, 0.16], [T.hai, 0.12, 0.2]], dutch: (t) => (t > T.chal ? 5 : 0) }), lockOverlay()),
      actors: { mummy: { at: M, face: 0, track: [{ t: 3.1, pose: ['stand', { lean: 6 }], expr: 'neutral' }, { t: T.haan, pose: ['pointFwd', { lean: 22, headTilt: 14 }], expr: 'suspicious' }, { t: T.chal, pose: ['stand', { lean: 26, headTilt: -14, headNod: 12 }], expr: 'surprised' }], talk: MT(4.32, 5.6) } },
    }),
    // ---- C. RUKO RUKO, PHIR SE (clapper)
    cut({ id: 'ruko', set: 'kitchen', start: 5.7,
      camera: [{ t: 5.65, pos: [0.45, 1.65, 1.75], look: [-0.1, 1.6, -1.45], fov: 52, push: 0.05, arc: 1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.ruko, 0.07, 0.12], [T.ruko2, 0.07, 0.12], [T.phir, 0.1, 0.16]], hits: [T.ruko, T.ruko2, T.phir], hitAmp: 0.015 })),
      actors: { mummy: { at: M, face: 0, track: P.loop({ t0: 5.65, t1: 7.05, poses: ['wave1', 'wave2'], every: 3, exprs: ['surprised', 'worried'] }), talk: MT(5.72, 6.9) } },
    }),
    // ---- D. ACCHA SUNO
    cut({ id: 'accha', set: 'kitchen', start: 7.05,
      camera: [{ t: 7.0, pos: [1.35, 1.45, 1.75], look: [-0.15, 1.6, -1.45], fov: 50, push: 0.08, arc: -1.6 }],
      update: P.chain(SPAT, P.camFx({ punch: [[T.accha, 0.08, 0.16], [T.suno, 0.06, 0.14]] })),
      actors: { mummy: { at: M, face: 10, track: [{ t: 7.0, pose: 'hips', expr: 'smug' }, { t: T.suno, pose: ['point', { headNod: -6 }], expr: 'happy' }], talk: MT(7.12, 7.84) } },
    }),
    // ---- E. PEHLE JEERA (overhead on the kadhai)
    cut({ id: 'jeera', set: 'kitchen', start: 8.0,
      camera: [{ t: 7.95, pos: [0.7, 2.75, 1.35], look: [-0.05, 1.1, -0.8], fov: 50, push: 0.07, arc: 1.4 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.jeera, 0.1, 0.18]], shake: 0.003 })),
      actors: { mummy: { at: M, face: 0, track: [{ t: 7.95, pose: ['point', { lean: 10 }], expr: 'happy' }, { t: T.jeera, pose: COOKP, expr: 'excited' }], talk: MT(8.08, 10.2) } },
    }),
    // ---- F. NAHI NAHI, PEHLE TEL
    cut({ id: 'tel', set: 'kitchen', start: 10.3,
      camera: [{ t: 10.25, pos: [0.45, 1.65, 2.25], look: [-0.1, 1.45, -1.0], fov: 50, push: 0.06, arc: -1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.nahi, 0.12, 0.18], [T.tel, 0.1, 0.16]], hits: [T.nahi, T.tel], hitAmp: 0.03 })),
      actors: { mummy: { at: M, face: 0, track: [{ t: 10.25, pose: 'shock', expr: 'surprised' }, { t: T.nahi2, pose: ['shock', { lean: -8 }], expr: 'worried' }, { t: T.pehle2, pose: COOKP, expr: 'happy' }], talk: MT(10.32, 11.85) } },
    }),
    // ---- G. PRESSURE COOKER SEETI
    cut({ id: 'seeti', set: 'kitchen', start: 12.1,
      camera: [{ t: 12.05, pos: [-1.6, 1.8, 2.1], look: [-0.35, 1.4, -1.0], fov: 52, push: 0.08, arc: 1.2 }],
      update: P.chain(SPAT, P.camFx({ shake: (t) => (t > T.seeti ? 0.02 : 0.003 + 0.006 * seg(t, T.beech, T.seeti)), punch: [[T.cooker, 0.06, 0.14], [T.seeti, 0.16, 0.22]], hits: [T.seeti], hitAmp: 0.08 })),
      actors: { mummy: { at: M, face: 0, track: [{ t: 12.05, pose: COOKP, expr: 'neutral' }, ...P.react('shock', T.seeti + 0.05, { dur: 0.7 })] } },
    }),
    // ---- H. PAPA: CHAI BANEGI KYA?
    cut({ id: 'papa', set: 'kitchen', start: 14.4,
      camera: [{ t: 14.35, pos: [0.7, 1.65, 0.9], look: [2.0, 1.55, -3.1], fov: 52, push: 0.06, arc: -0.8 }],
      update: P.chain(SPAT, P.camFx({ punch: [[T.papa, 0.12, 0.18]], hits: [T.papa], hitAmp: 0.02 })),
      actors: {
        papa: { at: [2.1, 0, -3.75], face: 200, track: [{ t: 14.35, pose: 'stand', at: [2.1, 0, -3.75] }, { t: T.papa - 0.05, pose: ['wave1', { tilt: -12 }], at: [2.1, 0, -3.1], expr: 'happy' }, { t: T.awaaz + 0.2, pose: ['wave2', { tilt: -8 }], expr: 'excited' }] },
      },
    }),
    cut({ id: 'chai', set: 'kitchen', start: 15.95,
      camera: [{ t: 15.9, pos: [3.4, 1.95, -2.5], look: [0.1, 1.6, -1.6], fov: 52, push: 0.05, arc: 0.8 }],
      update: P.chain(SPAT, P.camFx({ punch: [[T.chai, 0.06, 0.14], [T.kya, 0.12, 0.18]], hits: [T.kya], hitAmp: 0.02 })),
      actors: {
        mummy: { at: M, face: 50, track: [{ t: 15.9, pose: ['hips', { headTurn: 10 }], expr: 'skeptical' }, { t: T.kya, pose: 'crossed', expr: 'angry' }] },
        papa: { at: [0.62, 0, -2.12], face: -47, track: [{ t: 15.9, pose: ['holdUp', { headTilt: 10 }], expr: 'excited' }], talk: MT(16.0, 16.85) },
      },
    }),
    // ---- I. 20:00 RECORDING vs 4:00 RECIPE
    cut({ id: 'bees', set: 'studio', start: 16.95,
      camera: [{ t: 16.9, pos: [0, 2.4, 5.2], look: [0, 2.4, -0.6], fov: 58, push: 0.05, arc: 1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.bees, 0.08, 0.16], [T.recording, 0.06, 0.14]] })),
    }),
    cut({ id: 'chaar', set: 'studio', start: 19.0,
      camera: [{ t: 18.95, pos: [0.3, 1.6, 4.6], look: [0, 1.6, -0.4], fov: 56, push: 0.06, arc: -1.2 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.recipe, 0.06, 0.14], [T.chaar, 0.12, 0.18], [T.minute2, 0.06, 0.14]], hits: [T.chaar], hitAmp: 0.03 })),
    }),
    // ---- J. BETA HANSA
    cut({ id: 'beta', set: 'kitchen', start: 21.45,
      camera: [{ t: 21.4, pos: [-1.75, 1.3, 4.3], look: [-2.85, 1.0, 1.55], fov: 50, push: 0.06, arc: 1.4 }],
      update: P.chain(BETA, P.camFx({ punch: [[T.hansa, 0.1, 0.18]], shake: 0.004 })),
      actors: { beta: { at: [-2.85, 0.1, 1.55], face: 20, track: [{ t: 21.4, pose: ['sit', { armR: [40, 50, 100, 40], armL: [30, 20, 40, 20] }], expr: 'smug' }, ...P.loop({ t0: T.hansa - 0.1, t1: 22.9, poses: [['sit', { lean: -14, headNod: -14, armR: [40, 50, 100, 40], armL: [60, 30, 120, 20] }], ['sit', { lean: 6, headNod: 8, armR: [40, 50, 100, 40], armL: [40, 20, 60, 20] }]], every: 3, exprs: ['happy', 'excited'] })] } },
    }),
    // ---- K. INTO SHIFUCUT
    cut({ id: 'shifuIn', set: 'studio', start: 22.85,
      camera: [{ t: 22.8, pos: [-0.4, 1.55, 5.0], look: [-0.1, 1.5, -0.8], fov: 56, push: 0.07, arc: 1.2 }],
      update: P.chain(BETA, P.camFx({ punch: [[T.shifu, 0.14, 0.2]], hits: [T.shifu + 0.05], hitAmp: 0.05 })),
      actors: { beta: { at: [-1.05, 0, 1.0], face: 35, track: [{ t: 22.8, pose: 'holdUp', expr: 'excited' }, ...P.anticipate(T.video2, ['push', { lean: 14 }], { expr: 'excited' }), { t: T.daali, pose: 'cheer', expr: 'happy' }] } },
    }),
    // ---- L. RUKO RUKO, PHIR SE ... SAB KAT GAYA
    cut({ id: 'cutJunk', set: 'studio', start: 25.65,
      camera: [{ t: 25.6, pos: [-2.5, 1.25, 5.4], look: [-2.5, 0.95, 0], fov: 52, push: 0.05, arc: 1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.ruko3, 0.06, 0.12], [T.ruko4, 0.06, 0.12], [T.phir3, 0.06, 0.12], [T.kat, 0.14, 0.2]], hits: [T.kat], hitAmp: 0.07 })),
    }),
    // ---- M. SEETI + LAMBE PAUSE GAYAB
    cut({ id: 'gayab', set: 'studio', start: 28.4,
      camera: [{ t: 28.35, pos: [1.6, 1.25, 5.6], look: [1.6, 0.95, 0], fov: 54, push: 0.04, arc: -1.0 },
        { t: 30.35, frames: 16, pos: [0.3, 1.3, 6.2], look: [0.3, 0.95, 0], fov: 54, push: 0.04, arc: 0.8, ease: 'inOutCubic' }],
      update: P.chain(NONE, P.camFx({ punch: [[T.seeti2 + 0.1, 0.08, 0.15], [T.gayab, 0.12, 0.2]], hits: [T.gayab], hitAmp: 0.04 })),
    }),
    // ---- N. AUR MUMMY KI EK LINE (scanner)
    cut({ id: 'line', set: 'studio', start: 31.0,
      camera: [{ t: 30.95, pos: [0.45, 1.3, 4.8], look: [0.45, 1.0, 0], fov: 52, push: 0.08, arc: 1.2 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.line, 0.14, 0.22]], hits: [T.line], hitAmp: 0.03, zoom: [[T.ek, T.line + 0.3, 1.18]] })),
    }),
    // ---- O. NAMAK ANDAAZ SE DAALO (slow-mo pinch)
    cut({ id: 'namak', set: 'kitchen', start: 32.9,
      camera: [{ t: 32.85, pos: [0.55, 1.65, 1.35], look: [-0.05, 1.4, -0.75], fov: 48, push: 0.06, arc: 1.0 }],
      update: P.chain(NONE, (ctx) => { const h = ctx.cast.mummy?.hands?.R; if (h && REF.salt) { const v = new THREE.Vector3(); h.getWorldPosition(v); REF.salt.position.set(v.x, v.y - 0.04, v.z); } }, P.camFx({ punch: [[T.namak, 0.06, 0.2], [T.nahi3, 0.1, 0.18]], hits: [T.nahi3], hitAmp: 0.02 })),
      actors: { mummy: { at: [-0.05, 0, -1.35], face: 0, track: [{ t: 32.85, pose: ['holdOut', { lean: 16, headNod: 18, armR: [70, 75, 80, 70] }], expr: 'smug' }, { t: T.naap, pose: ['holdOut', { lean: 16, headNod: 18, armR: [70, 75, 80, 70], headTilt: 12 }], expr: 'happy' }] } },
    }),
    // ---- P. REEL KI SHURUAAT: gold line jumps to the front
    cut({ id: 'hookFront', set: 'studio', start: 35.55,
      camera: [{ t: 35.5, pos: [-1.15, 1.3, 4.9], look: [-1.15, 1.0, 0], fov: 52, push: 0.06, arc: -0.5 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.shuruaat2, 0.14, 0.2]], hits: [T.shuruaat2], hitAmp: 0.05 })),
    }),
    // ---- Q. CAPTIONS LAGE
    cut({ id: 'captions', set: 'studio', start: 37.3,
      camera: [{ t: 37.25, pos: [0, 1.95, 4.9], look: [0, 1.85, 1.4], fov: 48, push: 0.07, arc: 1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.captions, 0.06, 0.14], [T.lage, 0.08, 0.15]] })),
    }),
    // ---- R. RISHTEDAAR: family group floods
    cut({ id: 'group', set: 'family', start: 38.6,
      camera: [{ t: 38.55, pos: [0, 2.6, 3.6], look: [0, 2.55, -1.6], fov: 54, push: 0.07, arc: 1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.rishtedaar, 0.06, 0.14]] })),
    }),
    cut({ id: 'zyada', set: 'family', start: 39.45,
      camera: [{ t: 39.4, pos: [0, 1.7, 7.0], look: [0, 1.45, 1.6], fov: 48, push: 0.04, arc: -0.6 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.recipe2, 0.06, 0.14], [T.zyada, 0.14, 0.2]], hits: [T.zyada], hitAmp: 0.04 })),
    }),
    cut({ id: 'forward', set: 'family', start: 40.85,
      camera: [{ t: 40.8, pos: [0.4, 2.3, 5.6], look: [0, 2.1, -1.2], fov: 58, push: 0.05, arc: 1.6 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.line2, 0.06, 0.14], [T.share, 0.12, 0.18]], hits: [T.share], hitAmp: 0.04 })),
    }),
    // ---- S. CTA in the kitchen, whole family
    cut({ id: 'save', set: 'kitchen', start: 43.15,
      camera: [{ t: 43.1, pos: [0.1, 1.75, 3.4], look: [0, 1.6, -1.2], fov: 54, push: 0.05, arc: -1.0 }],
      update: P.chain(ALL, P.camFx({ hits: [T.save + 0.25], hitAmp: 0.02 })),
      actors: {
        mummy: { at: M, face: 0, track: [{ t: 43.1, pose: ['holdUp', { headTilt: 8 }], expr: 'smug' }, { t: T.save, pose: 'pointUp', expr: 'excited' }] },
        papa: { at: [1.15, 0, -1.4], face: -20, track: [{ t: 43.1, pose: 'holdUp', expr: 'happy' }] },
        beta: { at: [-1.25, 0, -1.3], face: 20, track: [{ t: 43.1, pose: 'cheer', expr: 'excited' }, { t: T.save, pose: 'pointUp', expr: 'happy' }] },
      },
    }),
    cut({ id: 'key', set: 'kitchen', start: 45.45,
      camera: [{ t: 45.4, pos: [-0.6, 1.9, 2.8], look: [-1.2, 2.3, -2.9], fov: 58, push: 0.05, arc: 0.8 },
        { t: T.key - 0.1, frames: 12, pos: [-0.9, 2.25, 1.8], look: [-1.3, 2.75, -2.9], fov: 58, push: 0.05, arc: 1.0, ease: 'outCubic' }],
      update: P.chain(ALL, P.camFx({ hits: [T.key + 0.1], hitAmp: 0.05 })),
      actors: {
        mummy: { at: M, face: 0, track: [...P.react('cheer', 45.4, { dur: 1.2 })] },
        papa: { at: [1.15, 0, -1.4], face: -20, track: [{ t: 45.4, pose: 'holdUp', expr: 'excited' }] },
        beta: { at: [-1.25, 0, -1.3], face: 20, track: [...P.react('cheer', T.key, { dur: 0.9 })] },
      },
    }),
  ],

  fx: [
    fx.flash({ t: T.mummy + 0.02, frames: 2, strength: 0.2, bloom: 0.3, color: '#fff0d0' }),
    fx.flash({ t: T.seeti, frames: 3, strength: 0.3, bloom: 0.4, color: '#ffffff' }),
    fx.flash({ t: T.shifu + 0.05, frames: 3, strength: 0.25, bloom: 0.45, color: '#d0fff8' }),
    fx.flash({ t: T.kat, frames: 3, strength: 0.25, bloom: 0.4, color: '#ffd0c8' }),
    fx.flash({ t: T.line, frames: 3, strength: 0.25, bloom: 0.45, color: '#fff0c0' }),
    fx.flash({ t: T.shuruaat2, frames: 3, strength: 0.3, bloom: 0.5, color: '#fff0c0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.35, bloom: 0.55, color: '#ffe0f0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 12.1, gainDb: -3 }, { t: 17.0, gainDb: -5 }, { t: 22.85, gainDb: 0 }, { t: 32.9, gainDb: -6 }, { t: 35.5, gainDb: 0 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      { t: 0.02, file: 'audio/pop.wav', peakDb: -18 },
      { t: 1.95, file: 'audio/shutter.wav', peakDb: -16 },
      { t: 3.15, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.hai, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.ruko, file: 'audio/click.wav', peakDb: -14 }, { t: T.ruko2, file: 'audio/click.wav', peakDb: -14 }, { t: T.phir, file: 'audio/click.wav', peakDb: -12 },
      { t: T.accha, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.jeera + 0.05, file: 'audio/snip.wav', peakDb: -22 },
      { t: T.nahi, file: 'audio/fail.wav', peakDb: -16 },
      { t: T.tel, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.seeti, file: 'audio/bell.wav', peakDb: -12 }, { t: T.seeti + 0.05, file: 'audio/whoosh.wav', peakDb: -14 },
      { t: T.papa, file: 'audio/thud.wav', peakDb: -20 },
      { t: T.chai, file: 'audio/bubble.wav', peakDb: -18 },
      { t: 16.95, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.chaar, file: 'audio/ding.wav', peakDb: -16 },
      { t: T.hansa, file: 'audio/pop.wav', peakDb: -20 },
      { t: 22.85, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.shifu + 0.05, file: 'audio/poof.wav', peakDb: -16 },
      { t: T.kat, file: 'audio/snip.wav', peakDb: -12 }, { t: T.kat + 0.05, file: 'audio/punch.wav', peakDb: -18 },
      { t: T.seeti2 + 0.1, file: 'audio/poof.wav', peakDb: -20 },
      { t: T.gayab, file: 'audio/poof.wav', peakDb: -16 },
      { t: T.line, file: 'audio/sparkle.wav', peakDb: -14 },
      { t: T.namak, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.nahi3, file: 'audio/punch.wav', peakDb: -18 },
      { t: T.shuruaat2, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -20 }, { t: T.lage, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.rishtedaar, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.zyada, file: 'audio/thud.wav', peakDb: -16 },
      { t: T.share, file: 'audio/sparkle.wav', peakDb: -16 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
