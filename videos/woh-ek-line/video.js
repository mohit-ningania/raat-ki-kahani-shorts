// "Ek reel ne ek raat mein das lakh views kiye..." (keyword LINE). Voiceover: ElevenLabs Rudra, 44.8 s.
// Suspense / mystery reveal in the upgraded style (shared helpers: ../_pro/pro.js, see ../_pro/README.md).
// Sets: detective den (night, cork board, red strings), the archive (a 5-minute filmstrip in the dark,
// spotlight, scanner), ShifuCut holo space (portal, reel phone, crowd, comment flood, timeline + magnet).
//   node engine/render.mjs videos/woh-ek-line
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, win, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, ink, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json, ElevenLabs)
const T = {
  reel: 0.32, raat: 1.2, das: 1.84, lakh: 2.24, views: 2.56, kiye: 2.88,
  aur: 3.707, creator: 3.92, khud: 4.6, nahi: 4.8, pata: 5.0, kyun: 5.44,
  usne: 6.32, paanch: 6.88, minute: 7.2, bina: 7.68, script: 8.0, bola: 8.4,
  idhar: 9.28, udhar: 9.52, baatein: 9.88,
  like: 10.64, mujhe: 11.333, lagta: 11.64, toh: 12.6, basically: 13.12,
  kuch: 14.04, khaas: 14.24, nahi2: 14.56,
  phir: 15.4, shifu: 15.68, daala: 16.32,
  aur2: 17.08, reel2: 17.28, shuruaat: 17.72, ek2: 18.6, line1: 18.8,
  jo: 19.6, usne2: 19.76, chauthe: 20.16, minute2: 20.56, bolte: 21.2, bolte2: 21.52, kahi: 21.84,
  use: 22.84, yaad: 23.04, nahi3: 23.48,
  wahi: 24.56, line2: 24.88, logon: 25.28, dil: 25.92, lagi: 26.32,
  comments: 27.24, log: 27.72, wahi2: 28.0, line3: 28.36, likh: 28.56,
  shifu2: 29.8, paanch2: 30.6, minute3: 30.96, woh: 31.68, ek3: 32.04, line4: 32.24, dhoondh: 32.52, nikaali: 32.8,
  sabse: 33.84, aage: 34.2, laga: 34.44, di: 34.72,
  tumhari: 35.48, agli: 36.0, viral: 36.4, line5: 36.72, shayad: 37.2,
  tumhari2: 38.293, kisi: 38.68, lambi: 39.04, recording: 39.44, chhupi: 40.2, baithi: 40.52, hai: 40.88,
  yeh: 41.68, save: 42.24, comment: 43.36, key: 44.0, end: 44.8,
};

const GOLD = '#ffc83d', GOLD2 = '#ffe9a0', RED = '#ff3348', CYAN = '#3fe0ff', VIO = '#8a5cff', PINK = '#ff4fb8', INKC = '#141428', STEEL = '#8fa3c8';
const LINE_TXT = 'PERFECT BAAD MEIN, SHURU ABHI';

// ---------------------------------------------------------------- 2D drawings
const lakh = (n) => { const s = String(Math.round(n)); if (s.length <= 3) return s; const last = s.slice(-3); let rest = s.slice(0, -3); const parts = []; while (rest.length > 2) { parts.unshift(rest.slice(-2)); rest = rest.slice(0, -2); } if (rest) parts.unshift(rest); return parts.join(',') + ',' + last; };
function drawRambler(g, cx, cy, R, mood = 0) {
  g.lineWidth = R * 0.09; g.strokeStyle = INKC;
  g.fillStyle = '#c8a46a'; rr(g, cx - R * 1.1, cy + R * 0.8, R * 2.2, R * 1.4, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2a1d16'; g.beginPath(); g.arc(cx, cy - R * 0.12, R * 1.02, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.05, R * 0.11, 0, 7); g.fill(); }
  g.lineCap = 'round';
  if (mood === 1) { g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.22, R * 0.24, 0, 0, 7); g.fill(); }
  else if (mood === 2) { g.beginPath(); g.arc(cx, cy + R * 0.3, R * 0.3, 0.2, Math.PI - 0.2); g.stroke(); }
  else { g.beginPath(); g.moveTo(cx - R * 0.25, cy + R * 0.42); g.quadraticCurveTo(cx, cy + R * 0.55, cx + R * 0.25, cy + R * 0.38); g.stroke(); }
}
// film strip: rambling frames (repeating tile, 4 frames)
function drawStrip(g, w, h, { teal = false } = {}) {
  g.fillStyle = '#121620'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#dfe6f2'; for (let i = 0; i < 16; i++) { g.fillRect(i * (w / 16) + 10, 7, w / 32, 12); g.fillRect(i * (w / 16) + 10, h - 19, w / 32, 12); }
  const fw = w / 4;
  for (let i = 0; i < 4; i++) {
    const x = i * fw + 8, y = 26, ww = fw - 16, hh = h - 52;
    const gr = g.createLinearGradient(0, y, 0, y + hh); gr.addColorStop(0, teal ? '#1e5d6a' : '#3a4560'); gr.addColorStop(1, teal ? '#0e2c38' : '#1c2234');
    g.fillStyle = gr; g.fillRect(x, y, ww, hh);
    drawRambler(g, x + ww * 0.32, y + hh * 0.45, hh * 0.22, i % 3);
    const tags = ['like...', 'umm', 'toh basically', 'matlab'];
    g.fillStyle = 'rgba(255,255,255,0.85)'; rr(g, x + ww * 0.55, y + hh * 0.2, ww * 0.42, hh * 0.22, 10); g.fill();
    txt(g, tags[i], x + ww * 0.76, y + hh * 0.31, fit(g, tags[i], hh * 0.12, ww * 0.38), INKC);
    g.fillStyle = 'rgba(255,255,255,0.35)'; for (let k = 0; k < 3; k++) g.fillRect(x + ww * 0.55, y + hh * (0.55 + k * 0.1), ww * (0.36 - k * 0.07), hh * 0.04);
  }
}
function drawGoldFrame(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a3a00'); gr.addColorStop(1, '#2a1800'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  drawRambler(g, w * 0.26, h * 0.5, h * 0.24, 1);
  g.fillStyle = GOLD; rr(g, w * 0.48, h * 0.2, w * 0.48, h * 0.6, 18); g.fill();
  txt(g, 'PERFECT BAAD MEIN,', w * 0.72, h * 0.38, fit(g, 'PERFECT BAAD MEIN,', h * 0.13, w * 0.44), INKC);
  txt(g, 'SHURU ABHI', w * 0.72, h * 0.6, fit(g, 'SHURU ABHI', h * 0.17, w * 0.44), INKC);
  g.lineWidth = 12; g.strokeStyle = GOLD2; g.strokeRect(6, 6, w - 12, h - 12);
}
function drawComment(g, w, h, i = 0) {
  g.fillStyle = '#ffffff'; rr(g, 6, 6, w - 12, h - 12, 26); g.fill();
  g.fillStyle = ['#ff4fb8', '#3fe0ff', '#8a5cff', '#ffb43d'][i % 4]; g.beginPath(); g.arc(h * 0.5, h * 0.5, h * 0.3, 0, 7); g.fill();
  txt(g, '@user' + (17 + i * 13), h * 1.0, h * 0.3, h * 0.17, '#7a7f90', { align: 'left', weight: 700 });
  txt(g, '"' + LINE_TXT + '"', h * 1.0, h * 0.64, fit(g, '"' + LINE_TXT + '"', h * 0.22, w - h * 1.15), INKC, { align: 'left' });
}

// ---------------------------------------------------------------- props
function phoneProp() {
  const g = new THREE.Group();
  g.add(world.box({ size: [0.56, 1.0, 0.06], at: [0, 0, 0], color: '#16182a' }));
  ink(g, 0.012);
  return g;
}
function magnifier() {
  const g = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 10, 28), toon('#c9a24a')); ring.position.set(0, 0.32, 0); g.add(ring);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.16, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color('#bfe8ff').multiplyScalar(0.9), transparent: true, opacity: 0.35, depthWrite: false, side: THREE.DoubleSide })); glass.position.copy(ring.position); g.add(glass);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.26, 10), toon('#3a2418')); handle.position.set(0, 0.07, 0); g.add(handle);
  g.scale.setScalar(0.55);
  return g;
}
function magnet() {
  const g = new THREE.Group();
  const u = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.16, 12, 28, Math.PI), toon('#e8343f')); u.rotation.z = Math.PI; g.add(u);
  for (const s of [-1, 1]) g.add(world.box({ size: [0.34, 0.26, 0.34], at: [s * 0.5, -0.12, 0], color: '#dfe4ee' }));
  g.add(world.box({ size: [0.05, 6, 0.05], at: [0, 3.5, 0], color: '#2a2a3a' }));
  ink(g, 0.018);
  return g;
}
// pivoting spotlight: apex at the group origin, cone opening along the group's -Y
function spotRig(color = '#ffe6b0', len = 6, radius = 1.4, opacity = 0.22) {
  const g = new THREE.Group();
  g.add(fx.lightCone({ at: [0, 0, 0], dir: [0, -1, 0], length: len, radius, color, opacity, intensity: 1.2 }));
  return g;
}

// ---------------------------------------------------------------- SET 1: detective den (night)
function den() {
  const set = new Set3D({
    background: '#0a0e1a', fog: { color: '#111a2c', density: 0.03 },
    grade: { vignette: 0.42, vignetteColor: '#03050c', saturation: 0.95, contrast: 1.06 },
    bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, charTint: '#e6ecff',
  });
  set.add(world.room({ w: 8, h: 4, d: 7, wall: { map: world.paintedTexture({ base: '#1e2840', count: 320, seed: 8 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#2a2230', planks: 5 }), tile: 2.2 }, ceiling: { color: '#121828' }, open: ['front'] }));
  // moon window on the left wall
  const moonWin = sign(1.5, 1.8, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1a3a'); gr.addColorStop(1, '#1d3160'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f4f1dc'; g.beginPath(); g.arc(w * 0.66, h * 0.3, w * 0.13, 0, 7); g.fill();
    const r = mulberry32(3); g.fillStyle = '#cfe0ff'; for (let i = 0; i < 26; i++) g.fillRect(r() * w, r() * h * 0.7, 3, 3);
    g.fillStyle = '#0a1226'; for (let i = 0; i < 7; i++) g.fillRect(i * w / 7, h * (0.62 + (i % 3) * 0.08), w / 7 - 4, h);
    g.lineWidth = 14; g.strokeStyle = '#2b3550'; g.strokeRect(7, 7, w - 14, h - 14); g.fillStyle = '#2b3550'; g.fillRect(w / 2 - 5, 0, 10, h); g.fillRect(0, h * 0.45, w, 10);
  }, { px: 200, at: [-3.94, 2.3, -0.6], rot: [0, Math.PI / 2, 0], glowI: 0.8 });
  set.add(moonWin);
  set.add(fx.lightCone({ at: [-3.7, 2.6, -0.6], dir: [1, -0.55, 0.15], length: 4.5, radius: 1.2, color: '#7aa0ff', opacity: 0.12, intensity: 1 }));

  // ---- cork board (back wall z = -3.5)
  const BZ = -3.44, BX = 0.6, BY = 2.15;
  set.add(world.box({ size: [4.9, 2.9, 0.08], at: [BX, BY, BZ - 0.03], color: '#4a3020' }));
  const board = sign(4.7, 2.7, (g, w, h) => {
    g.fillStyle = '#9b6a3e'; g.fillRect(0, 0, w, h);
    const r = mulberry32(12); for (let i = 0; i < 2600; i++) { g.fillStyle = r() > 0.5 ? 'rgba(60,30,10,0.25)' : 'rgba(255,220,170,0.18)'; g.fillRect(r() * w, r() * h, 3, 3); }
    const sticky = (x, y, s, c, rot) => { g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = c; g.fillRect(-60, -45, 120, 90); txt(g, s, 0, 0, fit(g, s, 26, 108), INKC); g.restore(); };
    sticky(w * 0.08, h * 0.82, '??', '#ffe066', -0.1); sticky(w * 0.93, h * 0.15, 'kyun?', '#8fd8ff', 0.12); sticky(w * 0.9, h * 0.86, 'raat 2 baje', '#ffb3d1', -0.06);
  }, { px: 180, at: [BX, BY, BZ], order: 1 });
  set.add(board);
  // pinned cards (order 2) at named spots
  const PIN = {
    views: [BX - 1.55, BY + 0.6], raw: [BX - 0.1, BY + 0.75], noscript: [BX + 1.4, BY + 0.55],
    minute4: [BX + 1.2, BY - 0.55], kyunQ: [BX - 1.35, BY - 0.55], mic: [BX - 0.2, BY - 0.6],
  };
  const card = (w, h, draw, key, rot = 0) => { const q = sign(w, h, draw, { px: 200, at: [PIN[key][0], PIN[key][1], BZ + 0.02], rot: [0, 0, rot], order: 2 }); set.add(q); const pinM = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), toon(RED)); pinM.position.set(PIN[key][0], PIN[key][1] + h * 0.42, BZ + 0.06); set.add(pinM); return [q, pinM]; };
  const polaroid = (label, inner, bg = '#f4f1ea') => (g, w, h) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = '#1c2234'; g.fillRect(w * 0.08, h * 0.07, w * 0.84, h * 0.66); inner(g, w * 0.08, h * 0.07, w * 0.84, h * 0.66); txt(g, label, w / 2, h * 0.86, fit(g, label, h * 0.12, w * 0.84), INKC, { font: 'Comic Sans MS, Arial, sans-serif' }); };
  const cards = {
    views: card(0.95, 1.1, polaroid('10,00,000 views', (g, x, y, w, h) => { txt(g, '10L', x + w / 2, y + h / 2, h * 0.45, GOLD, { stroke: INKC, sw: 10 }); }), 'views', -0.08),
    raw: card(0.95, 1.1, polaroid('5:00 RAW', (g, x, y, w, h) => { drawRambler(g, x + w / 2, y + h * 0.42, h * 0.24, 1); }), 'raw', 0.06),
    noscript: card(0.95, 0.75, (g, w, h) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5; i++) { g.fillStyle = '#9aa3b8'; g.fillRect(w * 0.12, h * (0.18 + i * 0.14), w * 0.76, 5); } txt(g, 'SCRIPT', w / 2, h * 0.5, h * 0.24, INKC); }, 'noscript', 0.1),
    minute4: card(0.9, 0.7, (g, w, h) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); txt(g, '4:00 ?', w / 2, h * 0.52, h * 0.36, RED); }, 'minute4', -0.07),
    kyunQ: card(0.9, 0.7, (g, w, h) => { g.fillStyle = '#fff07a'; g.fillRect(0, 0, w, h); txt(g, 'KYUN?', w / 2, h * 0.52, h * 0.4, INKC); }, 'kyunQ', 0.09),
    mic: card(0.8, 0.7, (g, w, h) => { g.fillStyle = '#f4f1ea'; g.fillRect(0, 0, w, h); txt(g, 'idhar udhar', w / 2, h * 0.5, fit(g, 'idhar udhar', h * 0.22, w * 0.86), INKC, { font: 'Comic Sans MS, Arial, sans-serif' }); }, 'mic', -0.04),
  };
  const noScriptX = sign(0.8, 0.6, (g, w, h) => { g.lineCap = 'round'; g.strokeStyle = RED; g.lineWidth = w * 0.11; g.beginPath(); g.moveTo(w * 0.12, h * 0.12); g.lineTo(w * 0.88, h * 0.88); g.moveTo(w * 0.88, h * 0.12); g.lineTo(w * 0.12, h * 0.88); g.stroke(); }, { px: 200, at: [PIN.noscript[0], PIN.noscript[1], BZ + 0.05], order: 3 });
  set.add(noScriptX);
  // red strings: thin emissive bars between pins, drawn in over time
  const strings = [
    ['views', 'raw', T.idhar], ['raw', 'noscript', T.udhar], ['noscript', 'minute4', T.udhar + 0.15], ['minute4', 'mic', T.baatein], ['mic', 'kyunQ', T.baatein + 0.12], ['kyunQ', 'views', T.baatein + 0.24], ['raw', 'mic', T.baatein + 0.36],
  ].map(([a, b, t0]) => {
    const A = PIN[a], B = PIN[b]; const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy);
    const piv = new THREE.Group(); piv.position.set(A[0], A[1] + 0.35, BZ + 0.07); piv.rotation.z = Math.atan2(dy, dx); set.add(piv);
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1, 0.025, 0.012), neon(RED, 1.0)); bar.position.x = 0.5; piv.add(bar);
    piv.userData = { L, t0 }; return piv;
  });
  // neon KYUN? slams on the board, ? over the creator, SAVE + LINE payoff
  const kyun = neonText('KYUN?', { w: 2.6, h: 0.9, color: RED, at: [BX, BY + 1.0, BZ + 0.12], intensity: 1.1, order: 4 }); set.add(kyun);
  const qMark = neonText('?', { w: 0.9, h: 1.1, color: GOLD, at: [-1.4, 2.25, 0.2], intensity: 1.1 }); set.add(qMark);
  const qMark2 = neonText('?', { w: 0.6, h: 0.75, color: STEEL, at: [-2.4, 2.05, 0.0], intensity: 0.95 }); set.add(qMark2);
  const memBubble = sign(1.3, 0.95, (g, w, h) => { g.fillStyle = 'rgba(210,220,240,0.92)'; for (const [x, y, r] of [[0.3, 0.55, 0.26], [0.55, 0.42, 0.32], [0.78, 0.55, 0.24], [0.5, 0.65, 0.28]]) { g.beginPath(); g.arc(w * x, h * y, h * r, 0, 7); g.fill(); } txt(g, '. . . ?', w / 2, h * 0.55, h * 0.24, '#5a6378'); }, { px: 200, at: [-1.15, 2.0, 0.2], order: 4 });
  set.add(memBubble);
  const saveIcon = sign(1.0, 1.25, (g, w, h) => {
    g.shadowColor = GOLD; g.shadowBlur = 22; g.fillStyle = GOLD; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill();
    g.shadowBlur = 0; txt(g, 'SAVE', w / 2, h * 0.4, h * 0.15, INKC);
  }, { px: 200, at: [BX, BY + 0.85, BZ + 0.25], glowI: 0.8, order: 5 });
  set.add(saveIcon);
  const lineNeon = neonText('LINE', { w: 2.8, h: 1.1, color: GOLD, at: [BX + 0.35, BY + 0.05, BZ + 0.3], intensity: 0.95, order: 6 }); set.add(lineNeon);
  const lineHalo = halo(GOLD, 3.0, 0.28, [BX + 0.35, BY, BZ + 0.2]); set.add(lineHalo);
  // desk + lamp + phone (hook close-up)
  set.add(world.box({ size: [1.6, 0.06, 0.8], at: [-0.6, 0.76, 0.45], color: '#3a2a22' }));
  for (const x of [-1.3, 0.1]) set.add(world.box({ size: [0.06, 0.74, 0.7], at: [x, 0.37, 0.45], color: '#2a1e18' }));
  const lamp = new THREE.Group(); lamp.position.set(0.0, 0.79, 0.3); set.add(lamp);
  lamp.add(world.box({ size: [0.22, 0.04, 0.22], at: [0, 0, 0], color: '#1c2030' }));
  lamp.add(world.box({ size: [0.03, 0.55, 0.03], at: [0, 0.28, 0], color: '#1c2030' }));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.18, 16, 1, true), toon('#2f6b4f', { side: THREE.DoubleSide })); shade.position.set(-0.05, 0.58, 0); shade.rotation.z = 0.5; lamp.add(shade);
  lamp.add(halo('#ffe2a8', 0.45, 0.7, [-0.1, 0.52, 0]));
  set.add(fx.lightCone({ at: [-0.1, 1.3, 0.3], dir: [-0.35, -1, 0], length: 0.8, radius: 0.5, color: '#ffd9a0', opacity: 0.28, intensity: 1 }));
  const phone = phoneProp(); phone.position.set(-1.3, 1.29, 0.55); phone.rotation.set(-0.06, 0.35, 0); set.add(phone);
  // dynamic counter screen (canvas redrawn when the value changes)
  const scrTex = world.drawnTexture(256, 456, () => {});
  const scrMat = world.glow({ map: scrTex, color: '#ffffff', intensity: 0.85 });
  const scr = world.quad({ size: [0.5, 0.9], at: [0, 0, 0.032], material: scrMat }); phone.add(scr);
  let lastV = -1;
  const drawScreen = (v, boom) => {
    const cv = scrTex.image; const g = cv.getContext('2d'); const w = cv.width, h = cv.height;
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a1f38'); gr.addColorStop(1, boom ? '#5a2a00' : '#0c1020'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    drawRambler(g, w / 2, h * 0.16, w * 0.12, 1);
    g.fillStyle = '#ffffff'; txt(g, 'views', w / 2, h * 0.31, h * 0.05, '#aeb8d8', { weight: 700 });
    const s = lakh(v); txt(g, s, w / 2, h * 0.41, fit(g, s, h * 0.1, w * 0.9), boom ? GOLD : '#ffffff');
    g.fillStyle = PINK; g.beginPath(); const hx = w * 0.5, hy = h * 0.55, r = w * 0.07; g.moveTo(hx, hy + r); g.bezierCurveTo(hx - r * 2, hy - r * 0.4, hx - r * 0.6, hy - r * 1.6, hx, hy - r * 0.5); g.bezierCurveTo(hx + r * 0.6, hy - r * 1.6, hx + r * 2, hy - r * 0.4, hx, hy + r); g.fill();
    scrTex.needsUpdate = true;
  };
  const hearts = P.embers({ center: [-1.3, 1.5, 0.65], size: [0.5, 0.2, 0.2], count: 40, rise: 1.3, life: 1.6, color: '#ff6fb8', intensity: 2.0, mote: 0.08, seed: 3 }); set.add(hearts);
  set.add(fx.burst({ at: [-1.25, 1.6, 0.7], t0: T.views, count: 70, speed: 2.4, gravity: 2.5, life: 1.0, color: '#ffe08a', mote: 0.04, intensity: 2.6, dir: [0, 0.6, 1], cone: 1.1, seed: 4 }));
  // chair for the creator
  const chair = new THREE.Group(); chair.position.set(-0.6, 0, -0.25); set.add(chair);
  chair.add(world.box({ size: [0.6, 0.08, 0.55], at: [0, 0.38, 0], color: '#3b2a22' }));
  chair.add(world.box({ size: [0.6, 0.9, 0.08], at: [0, 0.85, -0.27], color: '#3b2a22' }));
  // board spotlight + payoff fx
  set.add(fx.lightCone({ at: [BX, 3.95, -2.2], dir: [0, -0.75, -0.6], length: 2.6, radius: 1.9, color: '#ffe6b0', opacity: 0.13, intensity: 1 }));
  set.add(fx.burst({ at: [BX, BY + 1.0, BZ + 0.3], t0: T.kyun, count: 50, speed: 3, gravity: 6, life: 0.9, color: '#ff8a8a', mote: 0.05, intensity: 2.6, dir: [0, 0.2, 1], cone: 1, seed: 6 }));
  set.add(P.confetti({ at: [BX, BY + 1.3, BZ + 0.8], t0: T.key + 0.05, count: 200, speed: 4.5, gravity: 3, life: 0.9, colors: [GOLD, GOLD2, '#ffffff', RED, CYAN], seed: 8 }));
  set.add(fx.burst({ at: [BX + 0.35, BY, BZ + 0.5], t0: T.key, count: 80, speed: 3.6, gravity: 5, life: 1.0, color: '#ffe6a0', mote: 0.06, intensity: 3, dir: [0, 0.3, 1], cone: 1, seed: 9 }));
  set.add(fx.dust({ center: [0, 2, -1], size: [6, 3, 4], count: 60, color: '#c8d8ff', mote: 0.025, intensity: 1.0 }));
  set.add(world.ambient({ sky: '#7d8fc8', ground: '#2a2234', intensity: 0.45 }));
  set.add(world.spot({ from: [0.5, 3.6, 2.4], to: [0, 1.0, -0.5], color: '#ffe2b8', intensity: 0.38, angle: 50, penumbra: 0.6, mapSize: 1024 }));
  const rim = new THREE.DirectionalLight('#6f8cff', 0.9); rim.position.set(-3, 2.5, -2); set.add(rim);

  set.onUpdate((t) => {
    // counter: 0 -> 10,00,000 between 0.15 and views
    const v = t < 0.15 ? 0 : t > T.views ? 1000000 : Math.round(1000000 * E.outExpo(seg(t, 0.15, T.views)) * (0.97 + 0.03 * seg(t, 0.15, T.views)));
    const boom = t > T.views;
    const key = v + (boom ? 1 : 0) * 0.5;
    if (key !== lastV && t < 4.5) { drawScreen(v, boom); lastV = key; }
    hearts.object.visible = t > T.views - 0.1 && t < 4.3;
    // strings draw in
    strings.forEach((piv) => { const u = E.outCubic(seg(t, piv.userData.t0, piv.userData.t0 + 0.28)); const L = piv.userData.L; piv.children[0].scale.x = Math.max(1e-4, L * u); piv.children[0].position.x = L * u / 2; piv.visible = u > 0; piv.children[0].material.color.set(RED).multiplyScalar(t > T.key ? 1.6 + 0.3 * Math.sin(t * 12) : 1.0); });
    // cards: pin in with pops
    const cardIn = { views: 2.9, raw: T.paanch, noscript: T.script - 0.1, minute4: T.idhar + 0.3, kyunQ: T.kyun + 0.1, mic: T.idhar };
    for (const k in cards) { const [q, pm] = cards[k]; const t0 = cardIn[k]; const s = pop(t, t0, 0.3, 2.2); setS(q, s); pm.visible = s > 0.5; }
    setS(noScriptX, pop(t, T.script + 0.12, 0.22, 3));
    // KYUN? ignite + slam
    const ks = t > T.kyun ? E.outBack(seg(t, T.kyun, T.kyun + 0.25), 3) : 0; kyun.visible = ks > 0 && ignite(t, T.kyun, 0.25, 5) > 0 && t < 9.4; kyun.scale.setScalar(Math.max(1e-4, 1.6 - 0.6 * ks));
    // ? marks over creator
    setS(qMark, win(t, T.nahi, T.kyun + 0.6)); qMark.rotation.z = bob(t, 0.15, 1.3); qMark.position.y = 2.25 + bob(t, 0.06, 0.9);
    setS(qMark2, win(t, T.pata, T.kyun + 0.6)); qMark2.rotation.z = bob(t, 0.12, 1.1, 0.4);
    setS(memBubble, win(t, T.yaad - 0.1, 24.45)); memBubble.position.y = 2.0 + bob(t, 0.05, 0.8);
    // SAVE + LINE payoff
    setS(saveIcon, t > T.save - 0.05 ? E.outBack(seg(t, T.save - 0.05, T.save + 0.3), 2.5) * popOut(t, T.key - 0.2) : 0); saveIcon.position.y = BY + 0.85 + (t > T.save ? P.squash(t, T.save + 0.25, -0.2)[1] * 0.08 - 0.08 : 0) + bob(t, 0.04, 0.7);
    lineNeon.visible = t > T.key && ignite(t, T.key, 0.22, 11) > 0; lineNeon.scale.setScalar(t > T.key ? 0.6 + 0.4 * E.outBack(seg(t, T.key, T.key + 0.3), 3) : 1);
    lineHalo.visible = t > T.key; lineHalo.scale.setScalar(3 + Math.sin(t * 6) * 0.3);
  });
  return set;
}

// ---------------------------------------------------------------- SET 2: the archive (dark void, 5-minute film strip)
// minute m sits at x = -12 + 5m (0:00 at -12 ... 5:00 at 13). Strip at y = SY.
const SY = 1.55, MX = (m) => -12 + 5 * m;
const ARCH = {};
function archive() {
  const set = new Set3D({
    background: '#06080f', fog: { color: '#0c1220', density: 0.028 },
    grade: { vignette: 0.48, vignetteColor: '#020308', saturation: 0.9, contrast: 1.08 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#e6ecff',
  });
  // floor: dark glossy with faint grid
  set.add(world.quad({ size: [80, 40], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#0e1220') }));
  const grid = new THREE.GridHelper(60, 60, new THREE.Color('#2a3a60'), new THREE.Color('#141c30')); grid.position.y = 0.005; set.add(grid);
  // film strips: grey (the 5-minute ramble) and teal ("your" long recording)
  const mkStrip = (teal) => { const tex = world.drawnTexture(1024, 200, (g, w, h) => drawStrip(g, w, h, { teal }), { repeat: [6.5, 1] }); const m = world.flat({ map: tex }); const q = world.quad({ size: [26, 1.25], at: [0.5, SY, 0], material: m }); set.add(q); return q; };
  const strip = mkStrip(false), stripT = mkStrip(true);
  // timecode ruler
  const ruler = sign(26, 0.55, (g, w, h) => {
    g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, h);
    g.fillStyle = '#9fb2d8';
    for (let s = 0; s <= 300; s += 10) { const x = (s / 300) * (w * 25 / 26) + w * 0.5 / 26; const big = s % 60 === 0; g.fillRect(x - 2, h * (big ? 0.45 : 0.68), 4, h * (big ? 0.55 : 0.32)); if (big) txt(g, `${s / 60}:00`, x, h * 0.22, h * 0.36, s === 240 ? GOLD : '#cfdcf5'); }
  }, { px: 60, at: [0.5, SY + 0.85, 0], order: 2 });
  set.add(ruler);
  // the golden line (frame) at 4:00 (first) and the hidden one later
  const gold = sign(1.6, 1.12, drawGoldFrame, { px: 260, at: [MX(4), SY, 0.03], glowI: 0.9, order: 3 }); set.add(gold);
  const goldHalo = halo(GOLD, 3.2, 0.55, [MX(4), SY, -0.05]); goldHalo.renderOrder = 0; set.add(goldHalo);
  const goldFrame = neonFrame(1.85, 1.35, { color: GOLD, at: [MX(4), SY, 0.06], intensity: 1.0, order: 4 }); set.add(goldFrame);
  const HID = -1.4; // hidden line in "your" recording
  const gold2 = sign(1.6, 1.12, drawGoldFrame, { px: 260, at: [HID, SY, 0.03], glowI: 0.9, order: 3 }); set.add(gold2);
  const gold2Frame = neonFrame(1.85, 1.35, { color: GOLD, at: [HID, SY, 0.06], intensity: 1.0, order: 4 }); set.add(gold2Frame);
  const gold2Halo = halo(GOLD, 3.6, 0.6, [HID, SY, -0.05]); gold2Halo.renderOrder = 0; set.add(gold2Halo);
  // filler tags floating above the strip
  const tags = [['LIKE,', T.like, -10.3, '#3c4a6e'], ['MUJHE LAGTA HAI', T.mujhe, -7.6, '#4a3c6e'], ['TOH', T.toh, -5.0, '#3c4a6e'], ['BASICALLY', T.basically, -2.6, '#5a3c5e']]
    .map(([s, t0, x, bg], i) => { const q = pill(s.length > 6 ? 1.7 : 1.1, 0.4, s, { at: [x, SY + 1.2 + (i % 2) * 0.42, 0.6], bg, fg: '#ffffff', rim: '#9fb2d8' }); set.add(q); return [q, t0]; });
  ARCH.tags = tags;
  const stamp = sign(3.6, 1.1, (g, w, h) => { g.save(); g.translate(w / 2, h / 2); g.rotate(-0.08); g.strokeStyle = '#c9d2e6'; g.lineWidth = 12; rr(g, -w * 0.46, -h * 0.4, w * 0.92, h * 0.8, 18); g.stroke(); txt(g, 'KUCH KHAAS NAHI', 0, 4, fit(g, 'KUCH KHAAS NAHI', h * 0.42, w * 0.84), '#c9d2e6'); g.restore(); }, { px: 160, at: [-3.0, SY + 0.1, 0.4], order: 5 });
  set.add(stamp);
  // scanner beam
  const scanner = glowQuad(0.14, 2.4, CYAN, 2.0, { at: [MX(0), SY + 0.2, 0.1] }); set.add(scanner);
  const scanHalo = halo(CYAN, 1.8, 0.6, [MX(0), SY + 0.2, 0.15]); set.add(scanHalo);
  // pivoting spotlight from above
  const spotA = spotRig('#ffe6b0', 5.6, 1.15, 0.24); spotA.position.set(MX(4), 6.6, 0.6); set.add(spotA);
  const pool = halo('#ffe0a0', 2.4, 0.4, [MX(4), 0.02, 0.6]); set.add(pool);
  const spotB = spotRig('#cfe8ff', 5.6, 1.15, 0.2); spotB.position.set(0, 6.6, 0.6); set.add(spotB);
  const poolB = halo('#bfe0ff', 2.4, 0.35, [0, 0.02, 0.6]); set.add(poolB);
  // labels for the "your recording" segment
  const yours = pill(3.2, 0.5, 'TUMHARI RECORDING  45:00', { at: [-0.6, SY + 1.4, 0.15], bg: '#0e3a46', fg: '#bff6ff', rim: CYAN }); set.add(yours);
  set.add(fx.burst({ at: [MX(4), SY, 0.4], t0: T.chauthe + 0.25, count: 60, speed: 2.6, gravity: 1.5, life: 1.0, color: '#ffe6a0', mote: 0.05, intensity: 2.8, dir: [0, 0.3, 1], cone: 1.2, seed: 14 }));
  set.add(fx.burst({ at: [HID, SY, 0.4], t0: T.chhupi, count: 90, speed: 3.0, gravity: 1.5, life: 1.2, color: '#ffe6a0', mote: 0.055, intensity: 3, dir: [0, 0.3, 1], cone: 1.2, seed: 15 }));
  set.add(P.embers({ center: [0, 0.4, 0.5], size: [24, 0.4, 4], count: 90, rise: 0.8, life: 4, color: '#9fb8e8', intensity: 1.2, mote: 0.035, seed: 16 }));
  set.add(fx.dust({ center: [0, 2.2, 0.8], size: [26, 3, 3], count: 80, color: '#cfdcff', mote: 0.025, intensity: 1.0 }));
  set.add(world.ambient({ sky: '#5a6a98', ground: '#141826', intensity: 0.42 }));
  const key = new THREE.DirectionalLight('#9fb4e8', 0.5); key.position.set(2, 5, 6); set.add(key);

  set.onUpdate((t) => {
    const late = t > 35.2; // "your recording"
    strip.visible = !late; stripT.visible = late;
    const tex = (late ? stripT : strip).material.map; tex.offset.x = late ? -(t - 35.2) * 0.02 : -t * 0.015;
    // desaturate / grey the ramble on "kuch khaas nahi"
    const grey = t > T.kuch && t < 15.6 ? E.outCubic(seg(t, T.kuch, T.nahi2)) : 0;
    strip.material.color.setScalar(1 - grey * 0.55);
    tags.forEach(([q, t0], i) => { setS(q, t < 15.6 ? win(t, t0, i === 3 ? 15.6 : t0 + 1.5, 0.3, 0.18) * (1 - grey * 0.9) : 0); q.rotation.z = bob(t, 0.06, 1.2, i * 0.3); q.position.y = SY + 1.2 + (i % 2) * 0.42 + bob(t, 0.04, 0.8, i * 0.2); });
    setS(stamp, t < 15.6 ? pop(t, T.khaas, 0.22, 3) : 0);
    // golden line @ 4:00 (19.5 - 23)
    const gIn = t > T.chauthe && t < 35 ? E.outElastic(seg(t, T.chauthe + 0.2, T.chauthe + 0.9)) : 0;
    gold.visible = goldHalo.visible = goldFrame.visible = gIn > 0.001;
    gold.scale.setScalar(Math.max(1e-4, 0.9 + 0.1 * gIn + (t > T.bolte && t < 22.6 ? 0.04 * Math.sin(t * 16) : 0)));
    goldFrame.scale.setScalar(Math.max(1e-4, gIn * (1 + 0.04 * Math.sin(t * 5)))); goldHalo.scale.setScalar(3.2 * gIn + 0.3 * Math.sin(t * 4));
    gold.position.z = 0.03 + gIn * 0.12;
    // scanner sweep 19.6 -> chauthe, stops at 4:00
    const su = seg(t, 19.45, T.chauthe + 0.15); scanner.visible = scanHalo.visible = t > 19.4 && t < 21.2;
    const sx = lerp(MX(0), MX(4), E.inOutCubic(su)); scanner.position.x = sx; scanHalo.position.x = sx;
    // spotlight A: on at 4:00 from chauthe
    spotA.visible = pool.visible = t > T.chauthe && t < 23;
    // the hidden line in your recording: spotlight B searches, then locks at "chhupi"
    yours.visible = late; setS(yours, late ? pop(t, 35.4, 0.3) : 0);
    spotB.visible = poolB.visible = late;
    if (late) {
      const lock = seg(t, T.chhupi - 0.5, T.chhupi);
      const search = Math.sin((t - 35.2) * 1.3) * 5.5 + 1.5;
      const x = lerp(search, HID, E.inOutCubic(lock));
      spotB.position.x = x; spotB.rotation.z = (1 - lock) * Math.sin((t - 35.2) * 1.7) * 0.25; poolB.position.x = x;
      poolB.material.color.set(lock > 0.99 ? '#ffe0a0' : '#bfe0ff').multiplyScalar(0.4);
    }
    const g2 = late && t > T.chhupi ? E.outElastic(seg(t, T.chhupi, T.chhupi + 0.7)) : 0;
    gold2.visible = gold2Halo.visible = gold2Frame.visible = g2 > 0.001;
    gold2.position.z = 0.03 + g2 * 0.15; gold2Frame.scale.setScalar(Math.max(1e-4, g2)); gold2Halo.scale.setScalar(3.6 * g2 + 0.3 * Math.sin(t * 4));
  });
  return set;
}

// ---------------------------------------------------------------- SET 3: ShifuCut holo space
function holo() {
  const set = new Set3D({
    background: '#0b0620', fog: { color: '#170c34', density: 0.026 },
    grade: { vignette: 0.36, vignetteColor: '#05020f', saturation: 1.1 },
    bloom: { strength: 0.9, radius: 0.6, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const grid = new THREE.GridHelper(200, 100, new THREE.Color(VIO).multiplyScalar(1.3), new THREE.Color('#3a2a7a')); set.add(grid);
  set.add(world.sky({ top: '#05030f', bottom: '#2a1060', clouds: 0, radius: 120 }));
  const mr = mulberry32(5);
  for (let i = 0; i < 16; i++) { const h = 3 + mr() * 8; const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(2 + mr() * 3, h, 2)), new THREE.LineBasicMaterial({ color: new THREE.Color(i % 2 ? CYAN : VIO).multiplyScalar(0.9) })); m.position.set((i - 8) * 6 + mr() * 3, h / 2, -26 - mr() * 10); set.add(m); }
  // --- import: short ramble strip slides into the portal (15.4 - 17)
  const sTex = world.drawnTexture(1024, 200, (g, w, h) => drawStrip(g, w, h), { repeat: [3, 1] });
  const miniStrip = world.quad({ size: [12, 1.1], at: [-6, 3.0, -4], material: world.flat({ map: sTex }) }); set.add(miniStrip);
  const portal = new THREE.Group(); portal.position.set(1.6, 3.0, -4); set.add(portal);
  portal.add(neonFrame(2.2, 3.6, { color: VIO, intensity: 1.6 }));
  portal.add(sign(1.95, 3.3, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a0b3a'); gr.addColorStop(1, '#3a1470'); g.fillStyle = gr; g.fillRect(0, 0, w, h); rr(g, w * 0.12, h * 0.42, w * 0.76, h * 0.12, 30); g.fillStyle = VIO; g.fill(); txt(g, 'ShifuCut', w / 2, h * 0.48, h * 0.06, '#ffffff'); txt(g, 'scanning...', w / 2, h * 0.6, h * 0.035, '#cbbcff', { weight: 700 }); }, { px: 160, at: [0, 0, -0.02], glowI: 0.75 }));
  const pHalo = halo(VIO, 5, 0.6, [0, 0, -0.2]); portal.add(pHalo);
  set.add(fx.burst({ at: [1.6, 3.0, -3.6], t0: T.daala, count: 60, speed: 3.2, gravity: 2, life: 0.9, color: '#cbb8ff', mote: 0.06, intensity: 2.8, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // --- reel phone (17 - 19.5): reel opens on the golden line
  const phone = new THREE.Group(); phone.position.set(0, 3.2, -2); set.add(phone);
  phone.add(neonFrame(2.2, 3.9, { color: CYAN, intensity: 0.9 }));
  phone.add(sign(2.0, 3.65, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3a6a'); gr.addColorStop(1, '#151b33'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    drawRambler(g, w / 2, h * 0.5, w * 0.22, 1);
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(w * 0.06, h * 0.94, w * 0.88, 8); g.fillStyle = '#ffffff'; g.fillRect(w * 0.06, h * 0.94, w * 0.05, 8);
    txt(g, '0:00', w * 0.12, h * 0.9, h * 0.025, '#ffffff', { weight: 700 });
  }, { px: 150, at: [0, 0, -0.02], glowI: 0.6 }));
  const reelLine = sign(1.8, 0.62, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 22); g.fillStyle = GOLD; g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, 'PERFECT BAAD MEIN,', w / 2, h * 0.36, fit(g, 'PERFECT BAAD MEIN,', h * 0.24, w * 0.88), INKC); txt(g, 'SHURU ABHI', w / 2, h * 0.7, fit(g, 'SHURU ABHI', h * 0.28, w * 0.88), INKC); }, { px: 220, at: [0, 1.05, 0.05], glowI: 0.95, order: 4 });
  phone.add(reelLine);
  const firstTag = pill(1.3, 0.38, 'LINE #1', { at: [0, 1.65, 0.08], bg: RED }); phone.add(firstTag);
  // --- crowd (24.5 - 27.2): golden line banner over a crowd, hearts
  const banner = sign(5.2, 1.2, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 40); g.fillStyle = GOLD; g.fill(); g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, '"' + LINE_TXT + '"', w / 2, h / 2 + 4, fit(g, '"' + LINE_TXT + '"', h * 0.4, w * 0.9), INKC); }, { px: 160, at: [0, 4.8, -9], glowI: 0.95, order: 3 });
  set.add(banner);
  const bHalo = halo(GOLD, 9, 0.35, [0, 4.8, -9.3]); set.add(bHalo);
  const NC = 42; const crowdBody = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.22, 0.4, 4, 10), new THREE.MeshToonMaterial({ color: '#ffffff' }), NC);
  const crowdHead = new THREE.InstancedMesh(new THREE.SphereGeometry(0.2, 14, 10), new THREE.MeshToonMaterial({ color: '#fbf6ea' }), NC);
  crowdBody.frustumCulled = crowdHead.frustumCulled = false; set.add(crowdBody); set.add(crowdHead);
  const cr = mulberry32(21), CROWD = []; const C = new THREE.Color(), M4 = new THREE.Matrix4(), V3 = new THREE.Vector3();
  for (let i = 0; i < NC; i++) { const row = Math.floor(i / 7), col = i % 7; CROWD.push([(col - 3) * 1.0 + (row % 2) * 0.5 + (cr() - 0.5) * 0.2, -5.6 - row * 0.9, cr() * 6.28]); crowdBody.setColorAt(i, C.set(['#ff4fb8', '#3fe0ff', '#8a5cff', '#ffb43d', '#2fd16f', '#ff6a4d'][i % 6])); }
  const crowdHearts = P.embers({ center: [0, 1.6, -7.5], size: [6, 0.4, 3], count: 60, rise: 1.6, life: 1.8, color: '#ff5fae', intensity: 2.2, mote: 0.14, seed: 31 }); set.add(crowdHearts);
  const bigHeart = sign(1.6, 1.5, (g, w, h) => { g.shadowColor = PINK; g.shadowBlur = 30; g.fillStyle = PINK; const hx = w / 2, hy = h * 0.55, r = w * 0.22; g.beginPath(); g.moveTo(hx, hy + r * 1.3); g.bezierCurveTo(hx - r * 2.4, hy - r * 0.3, hx - r * 0.8, hy - r * 2.1, hx, hy - r * 0.7); g.bezierCurveTo(hx + r * 0.8, hy - r * 2.1, hx + r * 2.4, hy - r * 0.3, hx, hy + r * 1.3); g.fill(); }, { px: 200, at: [0, 3.2, -7.2], glowI: 1.0, order: 5 });
  set.add(bigHeart);
  // --- comments flood (27.2 - 29.8)
  const NCm = 4; const cmTex = []; for (let i = 0; i < NCm; i++) cmTex.push(world.drawnTexture(512, 112, (g, w, h) => drawComment(g, w, h, i)));
  const comments = []; const cmr = mulberry32(44);
  for (let i = 0; i < 28; i++) { const q = world.quad({ size: [3.1, 0.68], material: world.flat({ map: cmTex[i % NCm], transparent: true, depthWrite: false }) }); q.renderOrder = 3; set.add(q); comments.push([q, (cmr() - 0.5) * 4.4, cmr(), -12 - cmr() * 2.2, (cmr() - 0.5) * 0.25]); }
  // --- timeline + magnet (29.8 - 35.4): 20 blocks = 5 minutes, gold one at 4:00 (index 16)
  const TY = 3.0, TZ = -4, N = 20, BW = 0.62;
  const GI = 16;
  const bTex = {};
  const btex = (k) => bTex[k] ??= world.drawnTexture(160, 140, (g, w, h) => {
    const col = { clip: '#4a3fa6', filler: '#55525e', gold: GOLD }[k];
    rr(g, 4, 4, w - 8, h - 8, 16); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
    g.strokeStyle = k === 'gold' ? INKC : '#ffffff'; g.lineWidth = 4; g.beginPath();
    const r = mulberry32(k.length * 7);
    for (let x = 14; x < w - 14; x += 7) { const a = k === 'filler' ? 3 : 6 + r() * (k === 'gold' ? 40 : 24); g.moveTo(x, h * 0.6 - a); g.lineTo(x, h * 0.6 + a); }
    g.stroke();
    if (k === 'gold') txt(g, 'LINE', w / 2, h * 0.18, h * 0.16, INKC);
    if (k === 'filler') txt(g, 'like..', w / 2, h * 0.18, h * 0.14, '#cfcfd8');
  });
  const kinds = Array.from({ length: N }, (_, i) => (i === GI ? 'gold' : [2, 5, 9, 12, 18].includes(i) ? 'filler' : 'clip'));
  const BX0 = -6.0, DX = 0.66;
  const blocks = kinds.map((k, i) => { const m = world.quad({ size: [BW, 0.6], at: [BX0 + i * DX, TY, TZ], material: k === 'gold' ? world.glow({ map: btex(k), color: '#ffffff', intensity: 1.0, transparent: true }) : world.flat({ map: btex(k), transparent: true }) }); m.renderOrder = 2; set.add(m); return m; });
  const track = glowQuad(14, 0.85, VIO, 0.32, { at: [0.3, TY, TZ - 0.05], soft: false }); set.add(track);
  const tRuler = sign(14, 0.4, (g, w, h) => { g.clearRect(0, 0, w, h); for (let m = 0; m <= 5; m++) { const x = (m * 4 * DX + DX / 2 - 0.3) / 14 * w + w * 0.0; txt(g, `${m}:00`, Math.min(w - 30, Math.max(30, x)), h * 0.5, h * 0.55, m === 4 ? GOLD : '#cbbcff'); } }, { px: 80, at: [0.3, TY + 0.7, TZ], order: 3 });
  set.add(tRuler);
  const scan = glowQuad(0.12, 1.9, CYAN, 2.0, { at: [BX0, TY, TZ + 0.06] }); set.add(scan);
  const mag = magnet(); mag.position.set(BX0 + GI * DX, 9, TZ + 0.1); set.add(mag);
  const magLines = sign(1.4, 1.0, (g, w, h) => { g.strokeStyle = CYAN; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, 0, w * (0.18 + i * 0.1), 0.35, Math.PI - 0.35); g.stroke(); } }, { px: 160, glowI: 1.0, order: 4 });
  set.add(magLines);
  const hookPill = pill(1.2, 0.4, 'HOOK', { at: [BX0 - 0.1, TY + 1.15, TZ + 0.6], bg: PINK }); set.add(hookPill);
  set.add(fx.burst({ at: [BX0 + 0.2, TY, TZ + 0.6], t0: T.laga, count: 70, speed: 3.4, gravity: 2.4, life: 1.0, color: '#ffe6a0', mote: 0.06, intensity: 3, dir: [0, 0.3, 1], cone: 1.1, seed: 22 }));
  set.add(fx.burst({ at: [BX0 + GI * DX, TY + 0.3, TZ + 0.3], t0: T.nikaali, count: 40, speed: 2.4, gravity: 1, life: 0.7, color: '#bff6ff', mote: 0.05, intensity: 2.6, dir: [0, 0.6, 1], cone: 1.2, seed: 23 }));
  set.add(P.speedLines({ center: [0, 3.2, -8], size: [16, 6, 40], count: 40, speed: 24, color: '#c8b8ff', intensity: 0.6 }));
  set.add(world.ambient({ sky: '#b8a8ff', ground: '#2a1840', intensity: 0.7 }));
  const key = new THREE.DirectionalLight('#ffffff', 0.35); key.position.set(3, 6, 5); set.add(key);

  // where each kept block lands after the gold one moves to the front
  const after = {}; { let j = 1; for (let i = 0; i < N; i++) if (i !== GI) after[i] = j++; }
  set.onUpdate((t) => {
    grid.position.z = (t * 2.5) % 2;
    // import
    const imp = t > 15.2 && t < 17.1; miniStrip.visible = imp; portal.visible = imp;
    miniStrip.position.x = -9 + E.inCubic(seg(t, T.shifu, T.daala + 0.15)) * 8.2; sTex.offset.x = -t * 0.4;
    miniStrip.scale.y = 1 - 0.7 * seg(t, T.daala - 0.2, T.daala + 0.2);
    pHalo.scale.setScalar(5 + (t > T.daala ? 3 * Math.exp(-(t - T.daala) * 4) : 0) + Math.sin(t * 6) * 0.3);
    // reel phone
    const ph = t > 16.95 && t < 19.6; phone.visible = ph; setS(phone, ph ? pop(t, 16.95, 0.35) : 0);
    phone.rotation.y = ph ? Math.sin((t - 17) * 1.2) * 0.12 : 0;
    setS(reelLine, ph ? pop(t, T.shuruaat, 0.35, 2.6) : 0); reelLine.material.color.setScalar(t > T.line1 ? 1.05 + 0.1 * Math.sin(t * 14) : 0.95);
    setS(firstTag, ph ? pop(t, T.line1, 0.25, 3) : 0);
    // crowd
    const cw = t > 24.3 && t < 27.3; crowdBody.visible = crowdHead.visible = cw; banner.visible = bHalo.visible = cw; crowdHearts.object.visible = cw && t > T.logon;
    if (cw) {
      setS(banner, pop(t, T.line2 - 0.1, 0.35, 2.2));
      CROWD.forEach(([x, z, ph0], i) => {
        const cheer = t > T.dil ? Math.abs(Math.sin(t * 7 + ph0)) * 0.22 : Math.abs(Math.sin(t * 2 + ph0)) * 0.04;
        V3.set(x, 0.42 + cheer, z); M4.makeTranslation(V3.x, V3.y, V3.z); crowdBody.setMatrixAt(i, M4);
        M4.makeTranslation(x, 0.95 + cheer, z); crowdHead.setMatrixAt(i, M4);
      });
      crowdBody.instanceMatrix.needsUpdate = true; crowdHead.instanceMatrix.needsUpdate = true; crowdBody.instanceColor.needsUpdate = true;
    }
    const bh = cw && t > T.dil ? E.outElastic(seg(t, T.dil, T.dil + 0.6)) * popOut(t, 27.0, 0.15) : 0; setS(bigHeart, bh); bigHeart.position.y = 3.2 + (t - T.dil) * 0.3;
    // comments waterfall: rising cards, stagger
    const cm = t > 27.0 && t < 29.95;
    comments.forEach(([q, x, o, z, rz], i) => { q.visible = cm && t > T.comments + o * 0.6; if (!q.visible) return; const y = -1 + ((t - T.comments) * 2.4 + o * 9) % 10; q.position.set(x, y, z + (i % 3) * 0.3); q.rotation.z = rz; setS(q, pop(t, T.comments + o * 0.6, 0.25)); });
    // timeline + scanner + magnet
    const tl = t > 29.6 && t < 35.5; track.visible = tRuler.visible = tl;
    blocks.forEach((m, i) => {
      if (!tl) { m.visible = false; return; }
      let x = BX0 + i * DX, y = TY, z = TZ, s = pop(t, 29.7 + i * 0.025, 0.25);
      if (i === GI) {
        const lift = E.outBack(seg(t, T.nikaali, T.nikaali + 0.3), 1.6); y = TY + lift * 1.1;
        const fly = E.inOutCubic(seg(t, T.aage - 0.25, T.laga)); x = lerp(BX0 + GI * DX, BX0 - 0.1, fly); y = lerp(y, TY + 0.0, seg(t, T.laga - 0.15, T.laga)) + Math.sin(fly * Math.PI) * 0.9; z = TZ + fly * 0.6 * (1 - seg(t, T.laga, T.laga + 0.3)) + 0.1;
        s *= 1 + (t > T.line4 ? 0.12 + 0.05 * Math.sin(t * 12) : 0);
      } else if (t > T.aage) { const u = E.outBack(seg(t, T.aage, T.laga + 0.1), 1.4); x = lerp(BX0 + i * DX, BX0 + after[i] * DX, u); }
      m.position.set(x, y + bob(t, 0.03, 0.7, i * 0.13), z); setS(m, s);
    });
    scan.visible = t > T.paanch2 && t < T.dhoondh; scan.position.x = lerp(BX0 + 3.0, BX0 + GI * DX, E.inOutSine(seg(t, T.paanch2, T.line4)));
    const md = E.outCubic(seg(t, T.woh, T.dhoondh)); const up = E.inOutCubic(seg(t, T.nikaali, T.nikaali + 0.3));
    const fly = E.inOutCubic(seg(t, T.aage - 0.25, T.laga));
    mag.visible = tl && t > T.woh - 0.1 && t < T.laga + 0.4;
    mag.position.set(lerp(BX0 + GI * DX, BX0 - 0.1, fly), lerp(9, TY + 1.05, md) + up * 1.1 + Math.sin(fly * Math.PI) * 0.9 - seg(t, T.laga - 0.15, T.laga) * 1.1 + seg(t, T.laga, T.laga + 0.4) * 6, TZ + 0.1);
    magLines.visible = mag.visible && t > T.dhoondh - 0.1 && t < T.laga; magLines.position.set(mag.position.x, mag.position.y - 0.6, TZ + 0.15); magLines.material.opacity = 0.6 + 0.4 * flicker(t, 3, 12, 0.6);
    setS(hookPill, tl && t > T.laga ? pop(t, T.laga, 0.3, 2.6) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- shots
const GEAR = {};
const magUp = (ctx) => { P.wear(ctx.cast.det, 'R', GEAR.m ??= magnifier()); GEAR.m.visible = true; };
const magOff = () => { if (GEAR.m) GEAR.m.visible = false; };
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });

export default defineVideo({
  cast: {
    det: { size: 0.5, body: { color: '#c8a46a', pattern: 'buttons', accent: '#8a6a3a', width: 0.7 }, hair: { style: 'cap', color: '#2a1d16' }, expr: 'neutral' },
  },
  sets: { den, archive, holo },

  shots: [
    // ---- A. HOOK: the counter explodes overnight
    cut({ id: 'counter', set: 'den', start: 0,
      camera: [{ t: 0, pos: [-0.95, 1.27, 1.5], look: [-1.3, 1.3, 0.55], fov: 52, push: 0.08, arc: 2.5 }],
      update: P.camFx({ punch: [[T.das, 0.1, 0.16], [T.lakh, 0.1, 0.16]], shake: 0.003 }),
    }),
    cut({ id: 'lakh', set: 'den', start: T.das + 0.25,
      camera: [{ t: 2.0, pos: [-0.35, 1.0, 1.45], look: [-1.3, 1.3, 0.55], fov: 54, push: 0.06, arc: -3 }],
      update: P.camFx({ hits: [T.views], hitAmp: 0.05, dutch: -8 }),
    }),
    cut({ id: 'wide', set: 'den', start: T.kiye,
      camera: [{ t: 2.8, pos: [1.4, 1.9, 3.8], look: [-0.7, 1.05, 0.0], fov: 52, push: 0.05, arc: 2 }],
      update: magOff,
      actors: { det: { at: [-0.6, 0.0, -0.25], face: 0, track: [{ t: 2.7, pose: 'sit', expr: 'neutral' }, ...P.react('shock', T.kiye + 0.05, { dur: 0.7 })] } },
    }),
    cut({ id: 'puzzled', set: 'den', start: T.aur,
      camera: [{ t: 3.6, pos: [0.5, 1.55, 2.3], look: [-0.65, 1.4, -0.2], fov: 48, push: 0.07, arc: -2.4 }],
      update: P.chain(magOff, P.camFx({ dutch: (t) => 6 * E.inOutSine(seg(t, 3.7, 5.4)), punch: [[T.nahi, 0.06, 0.2]] })),
      actors: { det: { at: [-0.6, 0.0, -0.25], face: 10, track: [{ t: 3.5, pose: ['sit', { headTilt: 6 }], expr: 'surprised' }, { t: T.khud, pose: ['think', { headTilt: 12 }], expr: 'suspicious' }, { t: T.pata, pose: ['shrug', { headTilt: -10 }], expr: 'worried' }] } },
    }),
    cut({ id: 'kyun', set: 'den', start: T.kyun - 0.08,
      camera: [{ t: 5.3, pos: [0.6, 2.4, -0.4], look: [0.6, 2.8, -3.4], fov: 56, push: 0.07, arc: 1.5 }],
      update: P.camFx({ hits: [T.kyun + 0.12], hitAmp: 0.09, shake: 0.004 }),
    }),
    // ---- B. THE BOARD: 5 minutes, no script, idhar udhar
    shot({ id: 'board', set: 'den', start: T.usne - 0.05,
      camera: [{ t: 6.1, pos: [2.2, 1.7, 0.6], look: [0.3, 2.0, -3.3], fov: 50, push: 0.05, arc: -2 }],
      update: P.chain(magUp, P.camFx({ punch: [[T.paanch, 0.06, 0.18], [T.script + 0.12, 0.07, 0.18]] })),
      actors: { det: { at: [-1.6, 0.0, -1.0], face: 160, track: [{ t: 6.0, pose: ['holdUp', { headTurn: -10 }], expr: 'suspicious' }, ...P.walk({ from: [-1.6, 0, -1.0], to: [-0.9, 0, -2.2], t0: 6.4, t1: 7.6, every: 4 }).map((k) => ({ ...k, face: 160 })), { t: 7.65, pose: ['holdUp', { headTurn: 14, lean: 8 }], expr: 'suspicious', face: 170 }, { t: T.bina, pose: ['point', { headTurn: 8 }], expr: 'skeptical' }] } },
    }),
    cut({ id: 'strings', set: 'den', start: T.idhar - 0.1,
      camera: [{ t: 9.0, pos: [-1.2, 2.5, -0.5], look: [-0.5, 2.3, -3.4], fov: 50, push: 0.02, arc: 0 },
        { t: T.udhar - 0.05, frames: 12, pos: [2.0, 2.3, -0.6], look: [1.3, 2.1, -3.4], fov: 52, push: 0.04, arc: -1.5, ease: 'inOutCubic' }],
      update: P.camFx({ dutch: (t) => -5 + 10 * E.inOutSine(seg(t, 9.3, 10.4)) }),
    }),
    // ---- C. THE ARCHIVE: the rambling 5 minutes
    cut({ id: 'ramble', set: 'archive', start: 10.5,
      camera: [{ t: 10.3, pos: [-11.6, 1.9, 4.4], look: [-10.0, 1.9, 0], fov: 54, push: 0.02, arc: 0 },
        { t: 10.9, frames: 90, pos: [-4.2, 2.0, 4.4], look: [-2.8, 1.9, 0], fov: 54, push: 0.02, arc: 0.5, ease: 'inOutSine' }],
      update: P.chain((ctx) => { const v = new THREE.Vector3(); ctx.camera.getWorldDirection(v); const lx = ctx.camera.position.x + v.x * (ctx.camera.position.z / Math.max(0.2, -v.z)); (ARCH.tags || []).forEach(([q], i) => { q.position.x = lx + [-0.45, 0.05, -0.4, 0.05][i]; }); }, P.camFx({ shake: 0.006, punch: [[T.basically, 0.08, 0.2]] })),
    }),
    cut({ id: 'khaas', set: 'archive', start: T.kuch - 0.1,
      camera: [{ t: 13.8, pos: [-2.6, 4.4, 5.0], look: [-3.0, 1.2, 0], fov: 56, push: 0.06, arc: -2.5 }],
      update: P.camFx({ hits: [T.khaas + 0.05], hitAmp: 0.05 }),
      grade: { saturation: 0.55 },
    }),
    // ---- D. SHIFUCUT: import + reel opens on that line
    cut({ id: 'import', set: 'holo', start: T.phir - 0.05,
      camera: [{ t: 15.2, pos: [-3.5, 3.4, 4.8], look: [0, 3.0, -4], fov: 56, push: 0.05, arc: 3 }],
      update: P.camFx({ punch: [[T.daala, 0.1, 0.2]] }),
    }),
    cut({ id: 'reel', set: 'holo', start: 16.95,
      camera: [{ t: 16.8, pos: [0.4, 3.4, 3.6], look: [0, 3.6, -2], fov: 56, push: 0.06, arc: -2 }],
      update: P.camFx({ punch: [[T.line1, 0.14, 0.2]] }),
    }),
    // ---- E. THE CLUE: 4:00, bolte bolte
    cut({ id: 'scan', set: 'archive', start: 19.5,
      camera: [{ t: 19.4, pos: [1.0, 1.9, 5.2], look: [3.0, 1.45, 0], fov: 56, push: 0.03, arc: 1.2 }],
      update: P.camFx({ zoom: [[T.chauthe - 0.1, 20.85, 1.4]] }),
    }),
    cut({ id: 'clue', set: 'archive', start: 20.85,
      camera: [{ t: 20.7, pos: [6.0, 1.9, 3.6], look: [8.0, 1.35, 0], fov: 50, push: 0.08, arc: 3 }],
      update: P.camFx({ punch: [[T.bolte, 0.05, 0.12], [T.bolte2, 0.05, 0.12], [T.kahi, 0.06, 0.15]] }),
    }),
    cut({ id: 'yaad', set: 'den', start: T.use - 0.05,
      camera: [{ t: 22.6, pos: [0.4, 1.65, 2.4], look: [-0.75, 1.55, -0.2], fov: 50, push: 0.05, arc: 2 }],
      update: P.chain(magOff, P.camFx({ dutch: -9 })),
      actors: { det: { at: [-0.6, 0.0, -0.25], face: 18, track: [{ t: 22.6, pose: ['facepalm', { headTilt: 8 }], expr: 'worried' }, { t: T.nahi3, pose: ['shrug', { headTilt: -12 }], expr: 'sad' }] } },
    }),
    // ---- F. THE PROOF: hearts, comments
    cut({ id: 'crowd', set: 'holo', start: T.wahi - 0.05,
      camera: [{ t: 24.4, pos: [0, 1.7, 0.4], look: [0, 3.2, -9], fov: 62, push: 0.04, arc: 2 }],
      update: P.camFx({ hits: [T.dil], hitAmp: 0.05, punch: [[T.dil, 0.1, 0.2]] }),
    }),
    cut({ id: 'flood', set: 'holo', start: T.comments - 0.05,
      camera: [{ t: 27.0, pos: [0.6, 1.2, -6.5], look: [0, 1.5, -12], fov: 58, push: 0.02, arc: 0 },
        { t: T.wahi2, frames: 30, pos: [0.4, 2.2, -6.8], look: [0, 6.2, -12.5], fov: 62, push: 0.03, arc: -1, ease: 'inOutSine' }],
      update: P.camFx({ shake: 0.004, punch: [[T.line3, 0.06, 0.18]] }),
    }),
    // ---- G. HOW: scan, magnet, to the front
    cut({ id: 'tline', set: 'holo', start: T.shifu2 - 0.1,
      camera: [{ t: 29.6, pos: [-1.0, 4.4, 4.6], look: [0.4, 3.0, -4], fov: 58, push: 0.05, arc: 1.8 }],
      update: P.camFx({ punch: [[T.line4, 0.08, 0.2]] }),
    }),
    cut({ id: 'magnet', set: 'holo', start: T.dhoondh - 0.12,
      camera: [{ t: 32.3, pos: [3.3, 3.4, 0.4], look: [4.6, 3.8, -4], fov: 54, push: 0.05, arc: -2 }],
      update: P.camFx({ hits: [T.nikaali], hitAmp: 0.04 }),
    }),
    shot({ id: 'front', set: 'holo', start: T.sabse - 0.05,
      camera: [{ t: 33.7, pos: [2.5, 4.0, 2.4], look: [1.0, 3.3, -4], fov: 58, push: 0.02, arc: 0 },
        { t: T.aage - 0.2, frames: 16, pos: [-4.2, 3.8, 2.6], look: [-5.4, 3.3, -4], fov: 58, push: 0.04, arc: 1.5, ease: 'inOutCubic' }],
      update: P.camFx({ hits: [T.laga], hitAmp: 0.07 }),
    }),
    // ---- H. YOUR RECORDING: the hidden line
    cut({ id: 'yours', set: 'archive', start: T.tumhari - 0.08,
      camera: [{ t: 35.2, pos: [-3.0, 2.7, 7.0], look: [-1.0, 1.05, 0], fov: 58, push: 0.06, arc: -1.5 }],
      update: P.chain(magUp, P.camFx({ zoom: [[T.viral, T.shayad + 0.9, 1.3]], shake: 0.004 })),
      actors: { det: { at: [-4.4, 0, 1.6], face: 160, track: [{ t: 35.2, pose: ['holdUp', { headTurn: 10 }], expr: 'suspicious' }, ...P.walk({ from: [-4.4, 0, 1.6], to: [-3.3, 0, 1.3], t0: 36.0, t1: 37.6, every: 4 }).map((k) => ({ ...k, face: 150 })), { t: 37.65, pose: ['holdUp', { headTurn: 18, lean: 10 }], expr: 'suspicious', face: 160 }] } },
      grade: { saturation: 0.7 },
    }),
    cut({ id: 'reveal', set: 'archive', start: T.tumhari2 - 0.05,
      camera: [{ t: 38.1, pos: [-2.4, 1.9, 4.4], look: [-1.4, 1.35, 0], fov: 52, push: 0.05, arc: 2.5 },
        { t: T.chhupi - 0.05, frames: 14, pos: [-2.0, 1.8, 3.5], look: [-1.3, 1.45, 0], fov: 48, push: 0.04, arc: 1.5, ease: 'outCubic' }],
      update: P.chain(magUp, P.camFx({ hits: [T.chhupi], hitAmp: 0.04 })),
      actors: { det: { at: [-3.3, 0, 1.3], face: 140, track: [{ t: 38.0, pose: ['holdUp', { headTurn: 14, lean: 10 }], expr: 'suspicious' }, { t: T.chhupi, pose: ['holdUp', { lean: 16, headNod: 8 }], expr: 'surprised' }, ...P.react('cheer', T.hai + 0.1, { dur: 0.6 })] } },
    }),
    // ---- I. CTA on the board
    cut({ id: 'save', set: 'den', start: T.yeh - 0.05,
      camera: [{ t: 41.5, pos: [-0.2, 2.2, 0.6], look: [0.6, 2.45, -3.4], fov: 54, push: 0.06, arc: -1.5 }],
      update: P.camFx({ hits: [T.save + 0.25], hitAmp: 0.03 }),
    }),
    shot({ id: 'key', set: 'den', start: T.comment - 0.1,
      camera: [{ t: 43.1, pos: [0.6, 2.1, 1.3], look: [0.8, 2.0, -3.4], fov: 56, push: 0.06, arc: 1.5 },
        { t: T.key - 0.15, frames: 14, pos: [0.85, 2.15, 0.5], look: [0.9, 1.95, -3.4], fov: 56, push: 0.05, arc: -1, ease: 'outCubic' }],
      update: P.camFx({ hits: [T.key + 0.08], hitAmp: 0.05 }),
    }),
  ],

  fx: [
    fx.flash({ t: T.views, frames: 4, strength: 0.4, bloom: 0.7, color: '#ffe8b0' }),
    fx.flash({ t: T.kyun, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffc0c0' }),
    fx.flash({ t: T.chauthe + 0.25, frames: 3, strength: 0.18, bloom: 0.5, color: '#ffe6a0' }),
    fx.flash({ t: T.laga, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffd0f0' }),
    fx.flash({ t: T.chhupi, frames: 4, strength: 0.4, bloom: 0.7, color: '#ffe6a0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.4, bloom: 0.7, color: '#fff0c0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 19.4, gainDb: -10 }, { t: 22.8, gainDb: 0 }, { t: 37.0, gainDb: -12 }, { t: T.chhupi, gainDb: 0 }] },
    sfx: [
      { t: 0.15, file: 'audio/click.wav', peakDb: -20 },
      { t: T.das, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.views, file: 'audio/hit.wav', peakDb: -12 },
      { t: T.views + 0.1, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.kiye, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.nahi, file: 'audio/bubble.wav', peakDb: -24 },
      { t: T.kyun, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.paanch, file: 'audio/thud.wav', peakDb: -20 },
      { t: T.script + 0.12, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.idhar, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.udhar - 0.05, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.like, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.mujhe, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.toh, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.basically, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.khaas, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.phir - 0.05, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.daala, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.line1, file: 'audio/ding.wav', peakDb: -18 },
      { t: 19.5, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.chauthe + 0.25, file: 'audio/sparkle.wav', peakDb: -16 },
      { t: T.kahi, file: 'audio/click.wav', peakDb: -22 },
      { t: T.nahi3, file: 'audio/fail.wav', peakDb: -22 },
      { t: T.wahi - 0.05, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.dil, file: 'audio/bubble.wav', peakDb: -16 },
      { t: T.comments, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.comments + 0.3, file: 'audio/pop.wav', peakDb: -24 },
      { t: T.comments + 0.6, file: 'audio/pop.wav', peakDb: -24 },
      { t: T.paanch2, file: 'audio/click.wav', peakDb: -22 },
      { t: T.dhoondh, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.nikaali, file: 'audio/thud.wav', peakDb: -16 },
      { t: T.aage - 0.2, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.laga, file: 'audio/hit.wav', peakDb: -13 },
      { t: T.tumhari - 0.08, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.chhupi, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.chhupi + 0.1, file: 'audio/sparkle.wav', peakDb: -16 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
