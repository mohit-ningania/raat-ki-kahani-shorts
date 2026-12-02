// "Match khatam. Dil toota hua..." (keyword MATCH). Voiceover: ElevenLabs Rudra, 46.8 s.
// Sports rant: night stadium -> fan's room -> ShifuCut -> stadium payoff.
// Shared helpers in ../_pro/pro.js (see ../_pro/README.md).
//   node engine/render.mjs videos/match-rant
import { defineVideo, Set3D, world, fx, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, win, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json, ElevenLabs)
const T = {
  match: 0.0, khatam: 0.56, dil: 1.52, toota: 1.92, hua: 2.32,
  aur: 3.04, dimaag: 3.24, hazaar: 3.88, baatein: 4.32,
  galat: 5.36, bowling: 5.68, change: 6.0,
  woh: 6.8, chhoda: 7.0, catch: 7.52, woh2: 8.4, aakhri: 8.72, over: 9.2,
  tum: 10.08, dost: 10.32, phone: 10.8, das: 11.28, minute: 11.52, sunate: 11.8,
  aur2: 12.8, das2: 13.2, hawa: 14.08, chale: 14.52, hain: 15.093,
  agli: 15.84, baar: 16.16, wahi: 16.8, das3: 17.12, camera: 17.68, bolo: 18.2,
  gussa: 18.96, hasi: 19.68, dard: 20.32, sab: 20.88,
  phir: 21.68, shifu: 22.0, daalo: 22.64,
  tumhari: 23.36, sabse: 23.92, garam: 24.48, line: 24.8, hook: 25.12, hai: 26.0,
  lambe: 26.56, yaar: 27.2, matlab: 27.52, kat: 28.56, hain2: 29.12,
  captions: 29.68, lag: 30.16,
  match2: 31.28, aadhe: 31.84, ghante: 32.12, baad: 32.48, jab: 32.96, sab2: 33.36, baat: 33.84,
  tumhari2: 35.28, reel: 35.76, already: 36.36, live: 36.76,
  sahi: 37.92, waqt: 38.24, sahi2: 39.04, gussa2: 39.32,
  fans: 40.24, analysis: 40.92, nahi: 41.28, apna: 41.84, dard2: 42.4, chahiye: 42.72,
  yeh: 43.68, save: 44.16, comment: 45.2, key: 46.0, end: 46.84,
};

const BLUE = '#2f74ff', RED = '#ff2b3b', GOLD = '#ffc23a', CYAN = '#20e3ff', GRN = '#2fe07a', INKC = '#141428', PITCH = '#c9b27a';

// ---------------------------------------------------------------- 2D drawings
function drawBoard(g, w, h, mode) {
  g.fillStyle = '#05070d'; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#1a2238'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  // LED dot texture
  g.fillStyle = 'rgba(255,255,255,0.035)'; for (let y = 8; y < h; y += 10) for (let x = 8; x < w; x += 10) g.fillRect(x, y, 3, 3);
  const row = (y, name, score, col) => { txt(g, name, w * 0.08, y, h * 0.1, col, { align: 'left' }); txt(g, score, w * 0.92, y, h * 0.1, '#ffffff', { align: 'right' }); };
  if (mode === 'over') {
    txt(g, 'AAKHRI OVER', w / 2, h * 0.2, h * 0.15, GOLD);
    txt(g, 'REDS NEED 12 OFF 6', w / 2, h * 0.42, h * 0.085, '#ffffff');
    return;
  }
  row(h * 0.16, 'BLUES', '186/9', '#7fb0ff');
  row(h * 0.33, 'REDS', mode === 'last' ? '181/7' : '187/7', '#ff8a94');
  g.fillStyle = '#1a2238'; g.fillRect(w * 0.06, h * 0.45, w * 0.88, 4);
  if (mode === 'last') { txt(g, 'LAST BALL', w / 2, h * 0.63, h * 0.16, GOLD); txt(g, 'REDS NEED 6', w / 2, h * 0.83, h * 0.09, '#ffffff'); }
  else if (mode === 'lost') { txt(g, 'SIX!', w / 2, h * 0.62, h * 0.18, RED); txt(g, 'REDS WON ON LAST BALL', w / 2, h * 0.83, fit(g, 'REDS WON ON LAST BALL', h * 0.085, w * 0.86), '#ffffff'); }
  else if (mode === 'blank') { /* key payoff: neon sits on top */ }
}
function drawHeart(g, w, h, color = RED, crack = false) {
  const cx = w / 2, cy = h * 0.52, s = w * 0.42;
  const path = () => { g.beginPath(); g.moveTo(cx, cy + s * 0.75); g.bezierCurveTo(cx - s * 1.25, cy - s * 0.05, cx - s * 0.6, cy - s * 0.95, cx, cy - s * 0.35); g.bezierCurveTo(cx + s * 0.6, cy - s * 0.95, cx + s * 1.25, cy - s * 0.05, cx, cy + s * 0.75); g.closePath(); };
  path(); g.fillStyle = color; g.fill(); g.lineWidth = w * 0.045; g.strokeStyle = INKC; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(cx - s * 0.45, cy - s * 0.35, s * 0.16, s * 0.09, -0.6, 0, 7); g.fill();
  if (crack) { g.strokeStyle = INKC; g.lineWidth = w * 0.035; g.beginPath(); g.moveTo(cx, cy - s * 0.35); g.lineTo(cx - s * 0.12, cy - s * 0.05); g.lineTo(cx + s * 0.1, cy + s * 0.2); g.lineTo(cx - s * 0.06, cy + s * 0.45); g.lineTo(cx, cy + s * 0.75); g.stroke(); }
}
// heart half (side -1 left, +1 right) for the split
function drawHalf(g, w, h, side) { g.save(); g.beginPath(); if (side < 0) g.rect(0, 0, w / 2 + 2, h); else g.rect(w / 2 - 2, 0, w / 2 + 2, h); g.clip(); drawHeart(g, w, h, RED, true); g.restore(); }
function drawBubble(g, w, h, s, { bg = '#ffffff', fg = INKC, rim = INKC } = {}) {
  g.fillStyle = bg; rr(g, 8, 8, w - 16, h * 0.74, h * 0.22); g.fill(); g.lineWidth = 8; g.strokeStyle = rim; g.stroke();
  g.beginPath(); g.moveTo(w * 0.3, h * 0.76); g.lineTo(w * 0.24, h * 0.97); g.lineTo(w * 0.44, h * 0.78); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = bg; g.fillRect(w * 0.29, h * 0.72, w * 0.16, 12);
  txt(g, s, w / 2, h * 0.41, fit(g, s, h * 0.34, w * 0.84), fg);
}
function drawFanFace(g, cx, cy, R, mood = 'talk') {
  g.lineWidth = R * 0.08; g.strokeStyle = INKC;
  g.fillStyle = BLUE; rr(g, cx - R * 1.15, cy + R * 0.8, R * 2.3, R * 1.5, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = '#fbf5ea'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#20161a'; g.beginPath(); g.arc(cx, cy - R * 0.08, R * 1.03, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.06, R * 0.1, 0, 7); g.fill(); }
  g.lineWidth = R * 0.09; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * R * 0.18, cy - R * 0.34); g.lineTo(cx + s * R * 0.52, cy - R * 0.24 - (mood === 'talk' ? R * 0.1 : 0)); g.stroke(); }
  g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.26, R * 0.2, 0, 0, 7); g.fillStyle = '#7a1a22'; g.fill(); g.stroke();
}
function drawEmoji(g, w, h, kind) {
  const cx = w / 2, cy = h / 2, R = w * 0.44;
  const col = { gussa: '#ff4a3a', hasi: '#ffd23a', dard: '#5aa8ff' }[kind];
  g.fillStyle = col; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.lineWidth = w * 0.05; g.strokeStyle = INKC; g.stroke();
  g.fillStyle = INKC; g.strokeStyle = INKC; g.lineCap = 'round';
  if (kind === 'gussa') {
    for (const s of [-1, 1]) { g.lineWidth = w * 0.06; g.beginPath(); g.moveTo(cx + s * R * 0.12, cy - R * 0.2); g.lineTo(cx + s * R * 0.6, cy - R * 0.42); g.stroke(); g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.02, R * 0.1, 0, 7); g.fill(); }
    g.lineWidth = w * 0.06; g.beginPath(); g.arc(cx, cy + R * 0.62, R * 0.32, Math.PI * 1.15, Math.PI * 1.85); g.stroke();
  } else if (kind === 'hasi') {
    g.lineWidth = w * 0.06; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.1, R * 0.15, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    g.beginPath(); g.moveTo(cx - R * 0.55, cy + R * 0.15); g.quadraticCurveTo(cx, cy + R * 0.95, cx + R * 0.55, cy + R * 0.15); g.closePath(); g.fillStyle = '#7a1a22'; g.fill(); g.stroke();
  } else {
    for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.05, R * 0.1, 0, 7); g.fill(); g.lineWidth = w * 0.045; g.beginPath(); g.moveTo(cx + s * R * 0.15, cy - R * 0.32); g.lineTo(cx + s * R * 0.55, cy - R * 0.22); g.stroke(); }
    g.lineWidth = w * 0.06; g.beginPath(); g.arc(cx, cy + R * 0.6, R * 0.3, Math.PI * 1.2, Math.PI * 1.8); g.stroke();
    g.fillStyle = '#bfe6ff'; g.beginPath(); g.ellipse(cx + R * 0.4, cy + R * 0.25, R * 0.08, R * 0.14, 0, 0, 7); g.fill();
  }
}
function drawStats(g, w, h) {
  g.fillStyle = '#0a1426'; g.fillRect(0, 0, w, h); g.strokeStyle = CYAN; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
  txt(g, 'MATCH ANALYSIS', w / 2, h * 0.1, h * 0.065, CYAN);
  const L = [['RUN RATE', '9.30'], ['ECONOMY', '11.2'], ['DOT %', '28%'], ['WIN PROB', '12%']];
  L.forEach(([a, b], i) => { const y = h * (0.24 + i * 0.075); txt(g, a, w * 0.08, y, h * 0.04, '#9fb8d8', { align: 'left' }); txt(g, b, w * 0.92, y, h * 0.045, '#ffffff', { align: 'right' }); });
  const r = mulberry32(5); const bx = w * 0.08, by = h * 0.92, bw = w * 0.84;
  for (let i = 0; i < 10; i++) { const bh = h * (0.08 + r() * 0.3); g.fillStyle = i % 3 ? '#2f74ff' : GOLD; g.fillRect(bx + i * bw / 10 + 4, by - bh, bw / 10 - 10, bh); }
  g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); for (let i = 0; i <= 10; i++) { const x = bx + i * bw / 10, y = h * (0.62 + Math.sin(i * 1.3) * 0.05 - i * 0.008); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
}
function drawRantFilm(g, w, h) {
  g.fillStyle = '#121016'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8e4ee';
  for (let i = 0; i < 8; i++) { g.fillRect(i * 64 + 14, 8, 30, 14); g.fillRect(i * 64 + 14, h - 22, 30, 14); }
  for (let i = 0; i < 2; i++) { g.save(); g.translate(i * 256 + 12, 32); const gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, i ? '#3a1018' : '#10203a'); gr.addColorStop(1, '#0a0a14'); g.fillStyle = gr; g.fillRect(0, 0, 232, 96); drawFanFace(g, 116, 44, 24, 'talk'); g.restore(); }
}

function drawIcon(g, kind, cx, cy, R, col) {
  g.strokeStyle = col; g.fillStyle = col; g.lineWidth = R * 0.18; g.lineCap = 'round';
  if (kind === 'clock') { g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke(); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx, cy - R * 0.65); g.moveTo(cx, cy); g.lineTo(cx + R * 0.5, cy); g.stroke(); }
  else { g.beginPath(); g.moveTo(cx, cy - R * 1.1); g.bezierCurveTo(cx + R * 1.1, cy - R * 0.2, cx + R * 0.8, cy + R, cx, cy + R); g.bezierCurveTo(cx - R * 0.8, cy + R, cx - R * 1.1, cy - R * 0.1, cx - R * 0.2, cy - R * 0.5); g.closePath(); g.fill(); g.fillStyle = '#ffe14a'; g.beginPath(); g.ellipse(cx, cy + R * 0.45, R * 0.35, R * 0.5, 0, 0, 7); g.fill(); }
  // tick mark at the right end of the stamp
  g.strokeStyle = GRN; g.lineWidth = R * 0.3; g.beginPath(); g.moveTo(cx + R * 13.5, cy); g.lineTo(cx + R * 14.1, cy + R * 0.6); g.lineTo(cx + R * 15.2, cy - R * 0.7); g.stroke();
}

// small reusable props
function phoneProp() {
  const g = new THREE.Group();
  g.add(world.box({ size: [0.09, 0.17, 0.018], at: [0, 0, 0], color: '#0c0c10', shadow: false }));
  const scr = world.quad({ size: [0.078, 0.15], at: [0, 0, 0.0095], material: neon('#7fb0ff', 0.7) }); g.add(scr);
  return g;
}

// ---------------------------------------------------------------- SET: night stadium
function stadium() {
  const set = new Set3D({
    background: '#03060f', fog: { color: '#060b1c', density: 0.018 },
    grade: { vignette: 0.4, vignetteColor: '#02030a', saturation: 1.1, contrast: 1.06 },
    bloom: { strength: 0.8, radius: 0.55, threshold: 1.0 }, charTint: '#f4f6ff',
  });
  // sky: stars + glow over the bowl
  set.add(sign(160, 70, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#02040c'); gr.addColorStop(0.7, '#0a1430'); gr.addColorStop(1, '#1a2a50'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = mulberry32(3); g.fillStyle = '#ffffff'; for (let i = 0; i < 260; i++) g.fillRect(r() * w, r() * h * 0.6, 2, 2); }, { px: 6, at: [0, 30, -60] }));
  // outfield + mowing stripes, pitch, crease, stumps
  set.add(world.ground({ radius: 70, color: '#0b2414' }));
  const fieldTex = world.drawnTexture(512, 512, (g, w, h) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? '#2f8a3c' : '#287a34'; g.fillRect(0, (i * h) / 16, w, h / 16 + 1); } });
  const field = new THREE.Mesh(new THREE.CircleGeometry(15.5, 64), world.toon({ color: '#ffffff', map: fieldTex })); field.rotation.x = -Math.PI / 2; field.position.y = 0.005; field.receiveShadow = true; set.add(field);
  set.add(world.box({ size: [1.4, 0.02, 8.6], at: [0, 0.015, 0], color: PITCH }));
  for (const z of [-3.6, 3.6]) {
    set.add(world.box({ size: [1.6, 0.025, 0.05], at: [0, 0.02, z], color: '#ffffff', shadow: false }));
    for (const x of [-0.1, 0, 0.1]) set.add(world.box({ size: [0.035, 0.72, 0.035], at: [x, 0.36, z - Math.sign(z) * 0.5], color: '#f2e8d0' }));
  }
  // boundary rope + LED ad boards
  const rope = new THREE.Mesh(new THREE.TorusGeometry(15.4, 0.06, 6, 120), toon('#ffffff')); rope.rotation.x = Math.PI / 2; rope.position.y = 0.06; set.add(rope);
  const adTex = world.drawnTexture(1024, 64, (g, w, h) => { const L = ['SIXER', 'BOUNDARY', 'GO BLUES', '4 · 6 · OUT', 'CHAI BREAK', 'SUPER OVER']; for (let i = 0; i < 6; i++) { g.fillStyle = ['#0a2a6a', '#3a0a1a', '#0a3a2a'][i % 3]; g.fillRect(i * w / 6, 0, w / 6, h); txt(g, L[i], i * w / 6 + w / 12, h / 2, h * 0.55, ['#7fd0ff', '#ffb0b8', '#9fffc8'][i % 3]); } }, { repeat: [5, 1] });
  adTex.repeat.x = -5; adTex.wrapS = THREE.RepeatWrapping;
  const ads = new THREE.Mesh(new THREE.CylinderGeometry(16.1, 16.1, 0.7, 96, 1, true), world.glow({ map: adTex, color: '#ffffff', intensity: 0.75, side: THREE.BackSide })); ads.position.y = 0.36; set.add(ads);
  // stands: tiered ring + instanced crowd
  const SEG = 18, TIERS = 4, PER = 11;
  for (let s = 0; s < SEG; s++) {
    const a = (s / SEG) * Math.PI * 2;
    if (Math.abs(Math.atan2(Math.sin(a - Math.PI / 2), Math.cos(a - Math.PI / 2))) < 0.42) continue; // gap under the scoreboard (+z)
    for (let k = 0; k < TIERS; k++) {
      const r = 17.6 + k * 1.3, y = 0.5 + k * 0.9;
      const st = world.box({ size: [6.4, 0.9 + k * 0.9 + 0.5, 1.3], at: [Math.cos(a) * r, (0.9 + k * 0.9 + 0.5) / 2, Math.sin(a) * r], color: k % 2 ? '#1a2034' : '#151a2c', shadow: false });
      st.rotation.y = -a + Math.PI / 2; set.add(st);
    }
  }
  // roof ring
  const roof = new THREE.Mesh(new THREE.CylinderGeometry(24.5, 22.5, 0.6, 48, 1, true), toon('#0c1020', { side: THREE.DoubleSide })); roof.position.y = 7.2; set.add(roof);
  const N = SEG * TIERS * PER;
  const body = new THREE.InstancedMesh(new THREE.BoxGeometry(0.42, 0.55, 0.3), world.toon({ color: '#ffffff' }), N);
  const head = new THREE.InstancedMesh(new THREE.SphereGeometry(0.17, 8, 6), world.toon({ color: '#f1d8c0' }), N);
  body.frustumCulled = head.frustumCulled = false; set.add(body); set.add(head);
  const seats = []; const rr2 = mulberry32(17); const col = new THREE.Color();
  for (let s = 0; s < SEG; s++) {
    const a0 = (s / SEG) * Math.PI * 2;
    if (Math.abs(Math.atan2(Math.sin(a0 - Math.PI / 2), Math.cos(a0 - Math.PI / 2))) < 0.42) continue;
    const away = Math.cos(a0) > 0.55; // east stand = away fans (reds)
    for (let k = 0; k < TIERS; k++) for (let p = 0; p < PER; p++) {
      const a = a0 + ((p - (PER - 1) / 2) / PER) * 0.3, r = 17.6 + k * 1.3;
      seats.push({ x: Math.cos(a) * r, z: Math.sin(a) * r, y: 0.9 + k * 0.9 + 0.5, a, away, ph: rr2() * 6, amp: 0.5 + rr2() * 0.5 });
      col.set(away ? (rr2() < 0.8 ? '#e0302f' : '#ffffff') : (rr2() < 0.8 ? '#2f6fe0' : '#f5c542'));
      body.setColorAt(seats.length - 1, col);
    }
  }
  body.count = head.count = seats.length;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), YA = new THREE.Vector3(0, 1, 0);
  // floodlight towers
  const towers = [];
  for (const [x, z] of [[-17, -15], [17, -15], [-17, 15], [17, 15]]) {
    set.add(new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.45, 19, 10), toon('#1a1e2c')).translateX(x).translateY(9.5).translateZ(z));
    const head2 = new THREE.Group(); head2.position.set(x, 19.2, z); head2.lookAt(0, 0, 0); set.add(head2);
    head2.add(world.box({ size: [3.2, 2.0, 0.3], at: [0, 0, -0.1], color: '#0c0e16', shadow: false }));
    const lamps = []; for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const l = world.box({ size: [0.6, 0.45, 0.06], at: [-1.1 + i * 0.73, -0.6 + j * 0.6, 0.08], material: neon('#fff6e0', 1.6), shadow: false }); head2.add(l); lamps.push(l); }
    const h1 = halo('#fff1d0', 7, 0.55, [x, 19.2, z]); set.add(h1);
    const cone = fx.lightCone({ at: [x, 18.8, z], dir: [-x * 0.9, -19, -z * 0.9], length: 24, radius: 7, color: '#fff2d8', opacity: 0.045, intensity: 0.8 }); set.add(cone);
    towers.push({ h1, lamps });
  }
  // scoreboard (+z end, facing the field)
  const SB = new THREE.Group(); SB.position.set(0, 8.6, 20.5); SB.rotation.y = Math.PI; set.add(SB);
  SB.add(world.box({ size: [10.4, 6.2, 0.5], at: [0, 0, -0.3], color: '#0a0d18' }));
  for (const x of [-3.5, 3.5]) set.add(world.box({ size: [0.5, 6, 0.5], at: [x, 3, 20.9], color: '#141826' }));
  const boards = {}; for (const m of ['last', 'lost', 'over', 'blank']) { const q = sign(9.8, 5.6, (g, w, h) => drawBoard(g, w, h, m), { px: 70, at: [0, 0, 0.02], glowI: 0.75, order: 1 }); q.visible = false; SB.add(q); boards[m] = q; }
  const balls = []; for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), neon('#ffffff', 1.0)); b.position.set(-3.1 + i * 1.24, -1.3, 0.3); SB.add(b); balls.push(b); }
  const stampK = sign(7.2, 2.0, (g, w, h) => { g.fillStyle = 'rgba(30,4,8,0.9)'; rr(g, 6, 6, w - 12, h - 12, 30); g.fill(); g.strokeStyle = RED; g.lineWidth = 18; rr(g, 16, 16, w - 32, h - 32, 24); g.stroke(); txt(g, 'MATCH KHATAM', w / 2, h / 2 + 4, fit(g, 'MATCH KHATAM', h * 0.5, w * 0.86), RED); }, { px: 90, at: [0, -2.2, 0.5], rot: [0, 0, 0.08], order: 5 });
  SB.add(stampK);
  const keySign = neonText('MATCH', { w: 8.6, h: 2.6, color: GOLD, at: [0, 0.2, 0.15], intensity: 0.75 }); SB.add(keySign);
  const keyHalo = halo(GOLD, 7, 0.12, [0, 8.8, 20.0]); set.add(keyHalo);
  const sbHalo = halo('#7fb0ff', 16, 0.22, [0, 8.6, 20.1]); set.add(sbHalo);
  // away fans celebrate (confetti from the east stand + scoreboard)
  set.add(P.confetti({ at: [13, 6, 4], t0: T.khatam, count: 140, speed: 5, gravity: 3, life: 2.6, colors: [RED, '#ffffff', GOLD], size: 0.12, seed: 3 }));
  set.add(P.confetti({ at: [0, 11, 19], t0: T.khatam + 0.05, count: 160, speed: 6, gravity: 3, life: 2.6, colors: [RED, '#ffffff', GOLD], size: 0.14, seed: 5 }));
  set.add(fx.burst({ at: [0, 8.6, 19.8], t0: T.khatam, count: 90, speed: 6, gravity: 5, life: 1.0, color: '#ffb0a0', mote: 0.12, intensity: 2.4, dir: [0, 0.2, -1], cone: 1.2, seed: 9 }));

  // --- fan's spot: front row behind the rope (-z side), railing
  set.add(world.box({ size: [4, 0.08, 0.08], at: [0, 1.0, -10.2], color: '#c8ccd8' }));
  for (const x of [-1.8, -0.6, 0.6, 1.8]) set.add(world.box({ size: [0.06, 1.0, 0.06], at: [x, 0.5, -10.2], color: '#c8ccd8' }));
  // heart over the fan's chest (cracks + splits)
  const HP = [0.02, 1.05, -10.72];
  const heartWhole = sign(0.36, 0.36, (g, w, h) => drawHeart(g, w, h), { px: 220, at: HP, glowI: 0.5, order: 4 }); set.add(heartWhole);
  const heartCrack = sign(0.36, 0.36, (g, w, h) => drawHeart(g, w, h, RED, true), { px: 220, at: HP, glowI: 0.5, order: 4 }); set.add(heartCrack);
  const halfL = sign(0.36, 0.36, (g, w, h) => drawHalf(g, w, h, -1), { px: 220, at: HP, glowI: 0.5, order: 4 }); set.add(halfL);
  const halfR = sign(0.36, 0.36, (g, w, h) => drawHalf(g, w, h, 1), { px: 220, at: HP, glowI: 0.5, order: 4 }); set.add(halfR);
  set.add(fx.burst({ at: HP, t0: T.hua, count: 26, speed: 1.4, gravity: 3, life: 0.8, color: '#ff8a94', mote: 0.025, intensity: 1.8, dir: [0, 0.5, 1], cone: 1, seed: 12 }));
  // thought bubbles around the fan's head ("hazaar baatein")
  const THO = ['KYU?!', 'DRS?', 'NO BALL?', 'WHY?', 'YAAR!', '?!', 'KAISE?', 'BAS?', 'FIELDING!', 'SIX?!', 'UFF', 'PHIR SE?'];
  const thoughts = THO.map((s, i) => { const a = (i / THO.length) * Math.PI * 2; const q = sign(s.length > 5 ? 0.62 : 0.46, 0.34, (g, w, h) => drawBubble(g, w, h, s, { bg: i % 3 ? '#d8d0bc' : '#d8b830' }), { px: 260, at: [Math.cos(a) * 0.9, 2.15 + Math.sin(a * 2) * 0.22, -11 + Math.sin(a) * 0.65], order: 4 }); set.add(q); return { q, a, i }; });
  // bowling change bubble (above pitch), dropped catch
  const bowlBub = sign(1.7, 0.75, (g, w, h) => drawBubble(g, w, h, 'GALAT BOWLING CHANGE!', { bg: '#ffe14a' }), { px: 260, at: [0.1, 2.25, -2.8], order: 4 }); set.add(bowlBub);
  const bowlX = sign(0.7, 0.7, (g, w, h) => { g.lineCap = 'round'; g.strokeStyle = INKC; g.lineWidth = w * 0.2; g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke(); g.strokeStyle = RED; g.lineWidth = w * 0.13; g.stroke(); }, { px: 200, at: [0.75, 2.0, -2.6], order: 5 }); set.add(bowlX);
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.075, 16, 12), toon('#d8d8e0')); set.add(ball);
  const ballHalo = halo('#ffffff', 0.35, 0.35, [0, 0, 0]); set.add(ballHalo);
  const replayTag = pill(1.3, 0.34, '<< REPLAY', { at: [3.5, 2.65, 6.3], bg: '#10203a', fg: '#ffffff', rim: CYAN }); set.add(replayTag);
  const dropStamp = sign(1.8, 0.7, (g, w, h) => { g.strokeStyle = RED; g.lineWidth = 16; rr(g, 10, 10, w - 20, h - 20, 18); g.stroke(); txt(g, 'DROPPED!', w / 2, h / 2 + 4, fit(g, 'DROPPED!', h * 0.5, w * 0.8), RED); }, { px: 220, at: [2.6, 2.6, 6.6], rot: [0, Math.PI + 0.3, 0.12], order: 5 }); set.add(dropStamp);
  // finale: analysis board (crumbles) vs beating heart
  const ST = [0, 4.0, 10.5];
  const statsTex = world.drawnTexture(512, 640, drawStats);
  const tiles = []; const TX = 5, TYn = 6;
  for (let i = 0; i < TX; i++) for (let j = 0; j < TYn; j++) {
    const tx = statsTex.clone(); tx.needsUpdate = true; tx.repeat.set(1 / TX, 1 / TYn); tx.offset.set(i / TX, j / TYn);
    const q = world.quad({ size: [4.0 / TX, 5.0 / TYn], at: [ST[0] + 2 - (i + 0.5) * 4 / TX, ST[1] - 2.5 + (j + 0.5) * 5 / TYn, ST[2]], rot: [0, Math.PI, 0], material: world.glow({ map: tx, color: '#ffffff', intensity: 0.7 }) });
    q.renderOrder = 2; set.add(q); tiles.push({ q, i, j, x: q.position.x, y: q.position.y, r: hash(i * 7 + j, 4) });
  }
  const bigHeart = sign(2.2, 2.2, (g, w, h) => drawHeart(g, w, h, '#ff2440'), { px: 200, at: [0, 4.2, 9.5], rot: [0, Math.PI, 0], glowI: 0.65, order: 4 }); set.add(bigHeart);
  const bigHalo = halo('#ff3050', 4, 0.45, [0, 4.2, 9.7]); set.add(bigHalo);
  set.add(P.embers({ center: [0, 2.2, 9.6], size: [3, 0.4, 1], count: 40, rise: 1.4, life: 2, color: '#ff6080', intensity: 2.2, mote: 0.06, seed: 8 }));
  const dardPill = pill(2.4, 0.6, 'APNA DARD', { at: [0, 1.75, 9.4], rot: [0, Math.PI, 0], bg: '#5a0a1a', fg: '#ffffff', rim: '#ffb0c0' }); set.add(dardPill);
  const anPill = pill(2.6, 0.55, 'ANALYSIS? NAHI', { at: [0, 6.85, 10.4], rot: [0, Math.PI, 0], bg: '#0a1426', fg: '#ffffff', rim: CYAN }); set.add(anPill);
  const saveIcon = sign(0.5, 0.64, (g, w, h) => { g.shadowColor = GOLD; g.shadowBlur = 24; g.fillStyle = '#ffd36a'; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill(); g.shadowBlur = 0; txt(g, 'SAVE', w / 2, h * 0.4, h * 0.14, INKC); }, { px: 200, at: [0.62, 2.0, -10.4], glowI: 0.5, order: 5 });
  set.add(saveIcon);
  set.add(fx.burst({ at: [0, 8.8, 19.8], t0: T.key, count: 90, speed: 7, gravity: 4, life: 1.0, color: '#ffe0a0', mote: 0.08, intensity: 1.8, dir: [0, 0.2, -1], cone: 1.3, seed: 41 }));
  set.add(P.confetti({ at: [0, 12, 18], t0: T.key + 0.08, count: 200, speed: 6, gravity: 3, life: 2.0, colors: [GOLD, BLUE, '#ffffff', CYAN], size: 0.14, seed: 19 }));
  set.add(fx.dust({ center: [0, 6, 0], size: [30, 10, 30], count: 70, color: '#fff2d8', mote: 0.05, intensity: 0.7 }));
  // lights
  set.add(world.ambient({ sky: '#8ea4d8', ground: '#10202a', intensity: 0.55 }));
  set.add(world.sun({ from: [-12, 20, -12], to: [0, 0, 0], color: '#fff2dc', intensity: 0.75, area: 18, mapSize: 1024 }));
  const fill = new THREE.DirectionalLight('#bcd0ff', 0.45); fill.position.set(12, 14, 14); set.add(fill);

  set.onUpdate((t) => {
    // crowd
    const lost = t > T.khatam;
    seats.forEach((s, i) => {
      let dy = 0, sy = 1;
      if (s.away) { dy = lost ? Math.abs(Math.sin(t * 7 + s.ph)) * 0.28 * s.amp : Math.abs(Math.sin(t * 3 + s.ph)) * 0.05; }
      else if (t > T.fans && t > T.key) dy = Math.abs(Math.sin(t * 7 + s.ph)) * 0.22 * s.amp;
      else { dy = lost ? -0.08 : Math.abs(Math.sin(t * 5 + s.ph)) * 0.08; sy = lost ? 0.85 : 1; }
      Q.setFromAxisAngle(YA, -s.a - Math.PI / 2);
      M.compose(V.set(s.x, s.y + dy, s.z), Q, S1.set(1, sy, 1)); body.setMatrixAt(i, M);
      M.compose(V.set(s.x, s.y + dy + 0.42 * sy, s.z), Q, S1.set(1, 1, 1)); head.setMatrixAt(i, M);
    });
    body.instanceMatrix.needsUpdate = head.instanceMatrix.needsUpdate = true;
    // floodlights flicker on keyword
    const kf = t > T.key ? 1 + 0.6 * Math.exp(-(t - T.key) * 4) : 1;
    towers.forEach(({ h1 }, i) => h1.scale.setScalar(7 * kf * (t > T.key && t < T.key + 0.25 ? 0.6 + 0.4 * flicker(t, i + 2, 20, 0.6) : 1)));
    // scoreboard modes
    const mode = t < T.khatam ? 'last' : t < 8.3 ? 'lost' : t < 10 ? 'over' : t < T.key - 0.4 ? 'lost' : 'blank';
    for (const k in boards) boards[k].visible = k === mode;
    if (t > T.khatam && t < T.khatam + 0.4) boards.lost.visible = flicker(t, 4, 24, 0.6) === 1;
    balls.forEach((b, i) => { const t0 = T.aakhri + i * 0.12; b.visible = mode === 'over'; b.scale.setScalar(b.visible ? pop(t, t0, 0.22, 3) || 1e-4 : 1e-4); b.material.color.set(t > T.over + i * 0.05 ? RED : '#ffffff').multiplyScalar(1.1); });
    setS(stampK, t < 2.0 ? pop(t, T.khatam, 0.22, 3) : 0); stampK.position.z = 0.5 + (t < T.khatam + 0.2 ? (1 - seg(t, T.khatam, T.khatam + 0.2)) * 2 : 0);
    keySign.visible = t > T.key && ignite(t, T.key, 0.25, 7) > 0; keySign.scale.setScalar(t > T.key ? 0.7 + 0.3 * E.outBack(seg(t, T.key, T.key + 0.35), 3) : 1);
    keyHalo.visible = keySign.visible; sbHalo.visible = !keySign.visible; keyHalo.scale.setScalar(7 + Math.sin(t * 6) * 0.5);
    sbHalo.material.color.set(mode === 'lost' && t < 9 ? '#ff6070' : '#7fb0ff');
    // heart
    heartWhole.visible = t < T.toota; heartCrack.visible = t >= T.toota && t < T.hua;
    const hs = pop(t, 1.45, 0.3) * (t > T.dil && t < T.toota ? 1 + 0.12 * Math.max(0, Math.sin((t - T.dil) * 16)) : 1);
    heartWhole.scale.setScalar(Math.max(1e-4, hs)); heartCrack.position.x = HP[0] + (t > T.toota && t < T.toota + 0.15 ? Math.sin(t * 80) * 0.02 : 0);
    const sp = E.outCubic(seg(t, T.hua, T.hua + 0.5)); const fall = Math.max(0, t - T.hua - 0.25);
    for (const [q, s] of [[halfL, -1], [halfR, 1]]) { q.visible = t >= T.hua && t < 3.1; q.position.set(HP[0] + s * sp * 0.14, HP[1] - fall * fall * 2.2, HP[2]); q.rotation.z = -s * sp * 0.5; }
    // thoughts
    thoughts.forEach(({ q, a, i }) => { const t0 = 3.2 + i * 0.13; const on = t > t0 && t < 5.3; setS(q, on ? pop(t, t0, 0.25, 3) : 0); if (on) { const aa = a + (t - 3) * 0.6; q.position.set(Math.cos(aa) * 0.95, 2.1 + Math.sin(aa * 2 + i) * 0.25 + bob(t, 0.03, 1, i * 0.2), -11 + Math.sin(aa) * 0.7); } });
    // bowling change
    setS(bowlBub, t > 5.25 && t < 6.8 ? pop(t, T.galat - 0.05, 0.3) : 0); bowlBub.position.y = 2.25 + bob(t, 0.04, 1);
    setS(bowlX, t > T.change && t < 6.8 ? pop(t, T.change, 0.2, 3) : 0);
    // dropped catch (fielder at [3,0,6], hands ~1.65)
    const C0 = 6.75, CC = T.catch;
    ball.visible = t > C0 && t < 8.4; ballHalo.visible = ball.visible;
    if (ball.visible) {
      if (t < CC) { const u = seg(t, C0, CC); ball.position.set(lerp(-6, 3.0, u), 1.65 + Math.sin(u * Math.PI) * 6 * (1 - u * 0.15), lerp(-4, 6.0, u)); }
      else { const a = t - CC; ball.position.set(3.0 + a * 0.4, Math.max(0.08, 1.6 - 4.9 * a * a + 0.5 * a), 6.0 + a * 0.3); if (ball.position.y <= 0.08) ball.position.y = 0.08 + Math.abs(Math.sin((a - 0.45) * 9)) * 0.25 * Math.exp(-(a - 0.45) * 3); }
      ballHalo.position.copy(ball.position);
    }
    setS(replayTag, t > 6.8 && t < 8.35 ? pop(t, 6.8, 0.25) : 0);
    setS(dropStamp, t > CC + 0.06 && t < 8.35 ? pop(t, CC + 0.06, 0.2, 3) : 0);
    // finale: stats crumble, heart beats
    const stOn = t > 40.0 && t < 42.4;
    tiles.forEach((o) => { const a = t - T.nahi - o.r * 0.25; o.q.visible = stOn && (t < T.nahi || a < 1.4); const s0 = stOn ? pop(t, 40.05 + o.r * 0.12, 0.3, 1.6) : 0; o.q.scale.setScalar(Math.max(1e-4, s0)); if (a > 0) { o.q.position.set(o.x - (o.i - 2) * a * 0.6, o.y - 5 * a * a, ST[2] - a * 0.6); o.q.rotation.set(a * (o.r - 0.5) * 6, Math.PI, a * (o.r - 0.5) * 8); } else { o.q.position.set(o.x, o.y + bob(t, 0.02, 0.8, o.r), ST[2]); o.q.rotation.set(0, Math.PI, 0); } });
    setS(anPill, t > T.analysis - 0.1 && t < 42.4 ? pop(t, T.analysis - 0.1, 0.3) : 0);
    const beat = (x) => { const p = (x * 1.6) % 1; return 1 + 0.14 * Math.exp(-p * 10) + 0.08 * Math.exp(-Math.max(0, p - 0.2) * 10) * (p > 0.2 ? 1 : 0); };
    const hOn = t > T.apna - 0.2 && t < 43.7;
    setS(bigHeart, hOn ? pop(t, T.apna - 0.2, 0.5, 2) * beat(t) * (1 + (t > T.dard2 ? 0.25 * Math.exp(-(t - T.dard2) * 3) : 0)) : 0); bigHalo.visible = hOn; bigHalo.scale.setScalar(3.6 * beat(t));
    setS(dardPill, t > T.dard2 - 0.05 && t < 43.7 ? pop(t, T.dard2 - 0.05, 0.3) : 0);
    // CTA
    setS(saveIcon, t > T.save - 0.05 && t < T.comment + 0.25 ? E.outBack(seg(t, T.save - 0.05, T.save + 0.3), 2.5) * popOut(t, T.comment) : 0); saveIcon.position.y = 2.0 + bob(t, 0.03, 0.7);
  });
  return set;
}

// ---------------------------------------------------------------- SET: fan's room at night (TV, window, tripod)
function room() {
  const set = new Set3D({
    background: '#06070f', fog: { color: '#0a0c18', density: 0.03 },
    grade: { vignette: 0.42, vignetteColor: '#04040a', saturation: 1.1, contrast: 1.05 },
    bloom: { strength: 0.75, radius: 0.55, threshold: 1.0 }, charTint: '#fff6f0',
  });
  set.add(world.room({ w: 6, h: 3.3, d: 6, wall: { map: world.paintedTexture({ base: '#26324a', count: 220, seed: 4 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#2e2420', planks: 5 }), tile: 2.2 }, ceiling: { color: '#14182a' }, open: ['front'] }));
  // posters: team jersey + bat
  set.add(sign(0.9, 1.2, (g, w, h) => { g.fillStyle = '#0e1a3a'; g.fillRect(0, 0, w, h); g.fillStyle = BLUE; rr(g, w * 0.2, h * 0.2, w * 0.6, h * 0.55, 30); g.fill(); txt(g, '18', w / 2, h * 0.45, h * 0.18, '#ffffff'); txt(g, 'GO BLUES', w / 2, h * 0.88, h * 0.08, GOLD); }, { px: 200, at: [1.7, 1.9, -2.93] }));
  // TV on back wall showing the loss
  set.add(world.box({ size: [1.9, 1.1, 0.06], at: [-0.35, 1.75, -2.94], color: '#08080c' }));
  const tvTex = sign(1.78, 0.98, (g, w, h) => drawBoard(g, w, h, 'lost'), { px: 300, at: [-0.35, 1.75, -2.9], glowI: 0.8, order: 1 }); set.add(tvTex);
  const tvHalo = halo('#ff6070', 3, 0.22, [-0.35, 1.75, -2.85]); set.add(tvHalo);
  // window (left wall), night sky, open: words fly out of it
  const WIN = [-2.93, 1.75, 0.6];
  set.add(sign(1.5, 1.3, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060a1c'); gr.addColorStop(1, '#1a2448'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#e8ecff'; g.beginPath(); g.arc(w * 0.7, h * 0.25, h * 0.08, 0, 7); g.fill(); const r = mulberry32(2); g.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) g.fillRect(r() * w, r() * h * 0.6, 2, 2); g.fillStyle = '#0a0e1c'; for (let i = 0; i < 8; i++) { const bh = h * (0.15 + r() * 0.3); g.fillRect(i * w / 8, h - bh, w / 8 - 3, bh); } g.lineWidth = 14; g.strokeStyle = '#3a3240'; g.strokeRect(0, 0, w, h); }, { px: 220, at: WIN, rot: [0, Math.PI / 2, 0], glowI: 0.5 }));
  // curtains blow
  const curtains = [-0.85, 0.85].map((dz) => { const c = world.box({ size: [0.04, 1.5, 0.35], at: [-2.86, 1.75, WIN[2] + dz], color: '#7a2a3a', shadow: false }); set.add(c); return c; });
  // sofa + table
  set.add(world.box({ size: [2.2, 0.45, 0.8], at: [0.2, 0.22, 1.2], color: '#2a3a6a' }));
  set.add(world.box({ size: [2.2, 0.7, 0.2], at: [0.2, 0.6, 1.55], color: '#24335e' }));
  // tripod + phone (faces the fan who sits on the sofa edge)
  const TRI = new THREE.Group(); TRI.position.set(0.2, 0, -0.6); set.add(TRI);
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const leg = world.box({ size: [0.025, 1.15, 0.025], at: [Math.cos(a) * 0.17, 0.55, Math.sin(a) * 0.17], color: '#1a1a22', shadow: false }); leg.rotation.set(Math.sin(a) * 0.15, 0, -Math.cos(a) * 0.15); TRI.add(leg); }
  const camPh = new THREE.Group(); camPh.position.set(0, 1.18, 0); TRI.add(camPh);
  camPh.add(world.box({ size: [0.11, 0.2, 0.02], at: [0, 0, 0], color: '#0c0c10', shadow: false }));
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), neon(RED, 2.2)); rec.position.set(0.035, 0.08, 0.014); camPh.add(rec);
  const recPill = pill(0.26, 0.1, 'REC', { at: [0.42, 1.56, 0.7], rot: [0, Math.PI, 0], bg: '#3a0a10', fg: '#ffffff', rim: '#ff9aa4' }); set.add(recPill);
  // rant words (from the phone call) + timer
  const WORDS = ['BOWLER KYU?!', 'CATCH!!', 'YAAR...', 'AAKHRI OVER!', 'DRS LO!', 'KYA FIELDING', 'UFF', 'MATLAB...'];
  const words = WORDS.map((s, i) => { const q = pill(s.length > 8 ? 0.95 : 0.7, 0.22, s, { at: [0, 1.9, 0], bg: i % 2 ? '#2a1a3a' : '#3a1a1a', fg: '#ffffff', rim: i % 2 ? '#bfa8ff' : '#ff9aa4' }); set.add(q); return { q, i, s0: 10.25 + i * 0.4 }; });
  const timers = {}; for (let m = 0; m <= 10; m++) { const q = sign(0.9, 0.3, (g, w, h) => { g.fillStyle = 'rgba(10,14,30,0.92)'; rr(g, 6, 6, w - 12, h - 12, h * 0.3); g.fill(); g.lineWidth = 6; g.strokeStyle = CYAN; g.stroke(); txt(g, `CALL ${String(m).padStart(2, '0')}:00`, w / 2, h / 2 + 2, h * 0.48, '#ffffff'); }, { px: 260, at: [0.45, 2.3, -0.2], order: 5 }); q.visible = false; set.add(q); timers[m] = q; }
  set.add(P.speedLines({ center: [-1.8, 1.9, 0.6], size: [2.5, 1.2, 2.5], count: 30, speed: -9, color: '#bfd8ff', intensity: 0.6 }));
  // 'agli baar' + emotions
  const agliPill = pill(0.5, 0.14, 'AGLI BAAR...', { at: [0.2, 1.84, 0.7], rot: [0, Math.PI, 0], bg: '#103a2a', fg: '#ffffff', rim: '#9fffc8' }); set.add(agliPill);
  const camPill = pill(0.62, 0.15, 'CAMERA PE BOLO', { at: [0.2, 1.68, 0.7], rot: [0, Math.PI, 0], bg: RED, fg: '#ffffff', rim: '#ffd0d0' }); set.add(camPill);
  const EMO = ['gussa', 'hasi', 'dard'].map((k, i) => { const q = sign(0.2, 0.2, (g, w, h) => drawEmoji(g, w, h, k), { px: 200, at: [0.2 + (i - 1) * 0.5, 2.25, 0.25], rot: [0, Math.PI, 0], order: 5 }); set.add(q); return { q, k, i }; });
  const steam = [0, 1].map((k) => fx.burst({ at: [0.2 + (k ? 0.12 : -0.12), 1.5, 1.05], t0: T.gussa + k * 0.25, count: 14, speed: 1.0, gravity: -1.5, life: 0.8, color: '#e8e8f0', mote: 0.018, intensity: 0.35, dir: [k ? 1 : -1, 1, 0], cone: 0.4, seed: 30 + k }));
  steam.forEach((s) => set.add(s));
  const haha = pill(0.42, 0.13, 'HAHAHA', { at: [0.02, 1.7, 0.7], rot: [0, Math.PI, 0], bg: '#ffd23a', fg: INKC, rim: INKC }); set.add(haha);
  const tear = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), neon('#9fe0ff', 1.0)); tear.scale.set(1, 1.5, 1); set.add(tear);
  // lights: ambient + TV + mood light (gussa red / hasi yellow / dard blue)
  const amb = world.ambient({ sky: '#8a9ad0', ground: '#1a1a28', intensity: 0.5 }); set.add(amb);
  set.add(world.spot({ from: [1.2, 2.9, 2.2], to: [0.2, 1, 0.8], color: '#ffe8d0', intensity: 0.6, angle: 50, penumbra: 0.7, mapSize: 1024 }));
  const tvLight = new THREE.PointLight('#ff7080', 2.5, 6, 1.5); tvLight.position.set(-0.35, 1.7, -2.4); set.add(tvLight);
  const mood = new THREE.PointLight('#ffffff', 0, 5, 1.3); mood.position.set(0.25, 1.7, -0.3); set.add(mood);
  const CA = new THREE.Color();
  set.onUpdate((t) => {
    // curtains flap in the wind (hawa)
    const wind = t > 12.6 && t < 15.9 ? 1 : 0.2; curtains.forEach((c, i) => { c.rotation.y = Math.sin(t * 6 + i) * 0.25 * wind; c.position.x = -2.86 + Math.max(0, Math.sin(t * 5 + i)) * 0.25 * wind; });
    tvHalo.scale.setScalar(3 + Math.sin(t * 7) * 0.2);
    // phone-call timer: 00 -> 10 min while ranting
    const mi = Math.min(10, Math.floor(seg(t, 10.0, T.minute + 0.3) * 10.999));
    for (const k in timers) timers[k].visible = +k === mi && t > 10.0 && t < 12.75;
    // words: spurt from the head (10-12.7), then blow out of the window (12.7-15.8)
    words.forEach(({ q, i, s0 }) => {
      const on = t > s0 && t < 15.9; setS(q, on ? pop(t, s0, 0.25) : 0); if (!on) return;
      const hx = 0.1 + Math.sin(i * 1.7) * 0.6, hy = 1.75 + (i % 4) * 0.18, hz = 0.2 + Math.cos(i * 2.3) * 0.3;
      const u = seg(t, 13.1 + i * 0.16, 14.6 + i * 0.16);
      const fx2 = lerp(hx, WIN[0] - 0.4, E.inOutCubic(u)), fy = lerp(hy, WIN[1] + Math.sin(i) * 0.3, u), fz = lerp(hz, WIN[2] + Math.cos(i) * 0.4, u);
      q.position.set(fx2 + bob(t, 0.02, 1, i * 0.3), fy + bob(t, 0.03, 0.8, i * 0.2), fz);
      q.rotation.y = u * Math.PI * 0.5; q.rotation.z = Math.sin(t * 8 + i) * 0.15 * u;
      if (u > 0.8) setS(q, (1 - seg(u, 0.8, 1)) * 0.9);
    });
    // agli baar
    setS(agliPill, t > T.agli - 0.05 && t < 17.6 ? pop(t, T.agli - 0.05, 0.3) : 0);
    setS(camPill, t > T.das3 - 0.05 && t < 18.9 ? pop(t, T.das3 - 0.05, 0.3) : 0);
    rec.visible = t < T.camera || flicker(t, 3, 2, 0.5) === 1;
    setS(recPill, t > T.camera && t < 18.9 ? pop(t, T.camera, 0.25) : 0);
    // emotions: mood light colour + props
    const m = t < T.gussa ? 0 : t < T.hasi ? 1 : t < T.dard ? 2 : t < T.phir ? 3 : 0;
    mood.intensity = m ? 9 : 0; mood.color.set(['#ffffff', '#ff2a2a', '#ffc43a', '#3a8aff'][m]);
    amb.color.set('#8a9ad0').lerp(CA.set(['#8a9ad0', '#d07070', '#d0c070', '#7090d0'][m]), m ? 0.6 : 0);
    EMO.forEach(({ q, i }) => { const t0 = [T.gussa, T.hasi, T.dard][i]; const on = (t > t0 && t < [T.hasi, T.dard, T.sab][i] + 0.02) || (t > T.sab && t < T.phir); setS(q, on ? pop(t, t > T.sab ? T.sab + i * 0.08 : t0, 0.25, 3) : 0); q.position.set(t > T.sab ? 0.2 - (i - 1) * 0.24 : 0.33, t > T.sab ? 1.72 : 1.72, t > T.sab ? 0.6 : 0.7); });
    setS(haha, t > T.hasi && t < T.dard ? pop(t, T.hasi + 0.05, 0.2, 3) * (1 + 0.1 * Math.sin(t * 30)) : 0);
    const ta = t - (T.dard + 0.15); tear.visible = ta > 0 && ta < 0.55; if (tear.visible) tear.position.set(0.31, 1.47 - ta * ta * 1.8, 1.17);
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut space (stadium-night palette)
function app() {
  const set = new Set3D({
    background: '#050816', fog: { color: '#0a0f26', density: 0.022 },
    grade: { vignette: 0.36, vignetteColor: '#02030a', saturation: 1.12 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#ffffff',
  });
  const grid = new THREE.GridHelper(220, 110, new THREE.Color(BLUE).multiplyScalar(1.1), new THREE.Color('#14224a')); set.add(grid);
  // ghost stadium ring in the distance
  const ghost = new THREE.Mesh(new THREE.TorusGeometry(40, 0.25, 6, 90), neon('#2f74ff', 0.6)); ghost.rotation.x = Math.PI / 2; ghost.position.set(0, -2, -40); set.add(ghost);
  // rant film strip -> portal
  const stripTex = world.drawnTexture(512, 160, drawRantFilm, { repeat: [10, 1] });
  const strip = world.quad({ size: [30, 1.4], at: [-12.4, 3.2, -4], material: world.glow({ map: stripTex, color: '#ffffff', intensity: 0.85 }) }); set.add(strip);
  const portal = new THREE.Group(); portal.position.set(2.8, 3.2, -4); set.add(portal);
  portal.add(neonFrame(2.4, 4.2, { color: CYAN, intensity: 1.1 }));
  portal.add(sign(2.1, 3.9, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1a2a'); gr.addColorStop(1, '#101030'); g.fillStyle = gr; g.fillRect(0, 0, w, h); rr(g, w * 0.12, h * 0.4, w * 0.76, h * 0.12, 30); g.fillStyle = '#7c5cff'; g.fill(); txt(g, 'ShifuCut', w / 2, h * 0.46, h * 0.06, '#ffffff'); txt(g, '10:00 rant...', w / 2, h * 0.58, h * 0.035, '#bfe6ff', { weight: 700 }); }, { px: 160, at: [0, 0, -0.02], glowI: 0.7 }));
  const ringHalo = halo(CYAN, 6, 0.45, [0, 0, -0.2]); portal.add(ringHalo);
  const rantPill = pill(1.9, 0.42, 'RANT  10:00', { at: [-3.5, 4.4, -3.9], bg: RED }); set.add(rantPill);
  set.add(fx.burst({ at: [2.8, 3.2, -3.6], t0: T.daalo, count: 60, speed: 3.4, gravity: 2, life: 0.9, color: '#bfe6ff', mote: 0.06, intensity: 2.6, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // timeline blocks
  const TY = 3.0, TZ = -4, N = 15;
  const kinds = Array.from({ length: N }, (_, i) => (i === 9 ? 'hot' : [2, 6, 12].includes(i) ? 'yaar' : 'clip'));
  const btexC = {};
  const btex = (k) => btexC[k] ??= world.drawnTexture(200, 160, (g, w, h) => {
    const col = { clip: '#3f4fd6', yaar: '#8a8a9a', hot: '#ff4a1a' }[k];
    rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = k === 'hot' ? '#ffe0a0' : '#ffffff'; g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); const r = mulberry32(k.length * 7 + 1);
    for (let x = 16; x < w - 16; x += 8) { const a = k === 'yaar' ? 4 + r() * 10 : 6 + r() * (k === 'hot' ? 55 : 26); g.moveTo(x, h * 0.64 - a); g.lineTo(x, h * 0.64 + a); }
    g.stroke();
    const lab = { clip: '', yaar: 'YAAR MATLAB', hot: 'GARAM LINE' }[k]; if (lab) txt(g, lab, w / 2, h * 0.2, fit(g, lab, h * 0.17, w * 0.86), '#ffffff');
  });
  const blocks = kinds.map((k, i) => { const m = world.quad({ size: [0.9, 0.72], at: [-7 + i, TY, TZ], material: (k === 'hot' ? world.glow({ map: btex(k), color: '#ffffff', intensity: 0.85, transparent: true }) : world.flat({ map: btex(k), transparent: true })) }); m.renderOrder = 2; set.add(m); return m; });
  const track = glowQuad(16, 1.05, '#2f74ff', 0.3, { at: [0, TY, TZ - 0.05], soft: false }); set.add(track);
  const hotHalo = halo('#ff5a1a', 2.4, 0.7, [2, TY, TZ + 0.1]); set.add(hotHalo);
  const hotEmbers = P.embers({ center: [2, TY - 0.2, TZ + 0.1], size: [0.9, 0.2, 0.3], count: 30, rise: 1.4, life: 1.2, color: '#ff8a2a', intensity: 2.4, mote: 0.05, seed: 7 }); set.add(hotEmbers);
  const laser = glowQuad(17, 0.12, RED, 2.4, { at: [0, TY, TZ + 0.12] }); set.add(laser);
  const yIdx = [2, 6, 12];
  yIdx.forEach((i, k) => set.add(fx.burst({ at: [-7 + i, TY, TZ + 0.2], t0: T.kat + k * 0.05, count: 34, speed: 3, gravity: 6, life: 0.9, color: '#e0e0f0', mote: 0.06, intensity: 2.2, dir: [0, 0.5, 1], cone: 1, seed: 60 + k })));
  const hookPill = pill(1.4, 0.46, 'HOOK', { at: [-5.6, 5.4, TZ + 1.4], bg: '#ff4a1a', fg: '#ffffff' }); set.add(hookPill);
  set.add(fx.burst({ at: [-5.6, 4.6, TZ + 1.3], t0: T.hook + 0.45, count: 70, speed: 3.6, gravity: 2.5, life: 1.0, color: '#ffc080', mote: 0.06, intensity: 3, dir: [0, 0.3, 1], cone: 1.1, seed: 22 }));
  set.add(P.speedLines({ center: [-2, 3.6, -3], size: [14, 4, 10], count: 36, speed: 24, color: '#ffb080', intensity: 0.6 }));
  // captions
  const CAP = [['BOWLER KYU?!', '#ffffff', INKC, T.captions, [-1.4, 4.75]], ['WHAT A DROP', GOLD, INKC, T.lag, [0.5, 5.45]], ['DIL TOOT GAYA', CYAN, INKC, T.lag + 0.35, [1.3, 4.1]]];
  const caps = CAP.map(([s, bg, fg, t0, xy]) => { const q = pill(1.8, 0.44, s, { at: [xy[0], 7.5, TZ + 0.5], bg, fg }); set.add(q); return { q, t0, xy }; });
  // +30 min clock and the crowd of "everyone still talking"
  const clockG = new THREE.Group(); clockG.position.set(0, 4.6, -3); set.add(clockG);
  clockG.add(neonFrame(2.6, 2.6, { color: GOLD, intensity: 0.9, r: 1.25 }));
  clockG.add(sign(2.4, 2.4, (g, w, h) => { g.fillStyle = '#0a0c18'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.48, 0, 7); g.fill(); g.fillStyle = GOLD; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillRect(w / 2 + Math.cos(a) * w * 0.4 - 6, h / 2 + Math.sin(a) * w * 0.4 - 6, 12, 12); } txt(g, '+30 MIN', w / 2, h * 0.72, h * 0.1, '#ffffff'); }, { px: 160, at: [0, 0, -0.02], glowI: 0.5 }));
  const cHand = glowQuad(0.1, 0.95, GOLD, 1.6, { at: [0, 0, 0.02], soft: false }); cHand.geometry.translate(0, 0.45, 0); clockG.add(cHand);
  const crowd = []; const rc = mulberry32(31);
  for (let i = 0; i < 14; i++) {
    const g = new THREE.Group(); const x = -6 + (i % 7) * 2 + rc() * 0.6, z = -6 - Math.floor(i / 7) * 2.5; g.position.set(x, 0, z); set.add(g);
    g.add(world.box({ size: [0.6, 1.0, 0.4], at: [0, 0.5, 0], color: '#3a4058' })); const hd = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), toon('#5a6078')); hd.position.y = 1.35; g.add(hd);
    const b = sign(1.5, 0.68, (gg, w, h) => drawBubble(gg, w, h, ['yaar...', 'kya match', 'catch!', 'bowler...', 'uff'][i % 5], { bg: '#c8ccd8', fg: '#2a2e3e', rim: '#2a2e3e' }), { px: 220, at: [0.45, 2.2, 0], order: 3 }); g.add(b);
    crowd.push({ g, b, ph: rc() * 6 });
  }
  // the fan's reel: phone with LIVE + views + trending chart
  const PH = new THREE.Group(); PH.position.set(0, 4.2, -2.2); set.add(PH);
  PH.add(world.box({ size: [2.3, 4.0, 0.12], at: [0, 0, -0.08], color: '#0a0a12' }));
  PH.add(neonFrame(2.35, 4.05, { color: RED, intensity: 0.9 }));
  PH.add(sign(2.1, 3.8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16285a'); gr.addColorStop(1, '#3a0a1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); drawFanFace(g, w / 2, h * 0.42, w * 0.2, 'talk'); rr(g, w * 0.08, h * 0.06, w * 0.84, h * 0.1, 20); g.fillStyle = '#ff4a1a'; g.fill(); txt(g, 'HOOK: BOWLER KYU?!', w / 2, h * 0.11, fit(g, 'HOOK: BOWLER KYU?!', h * 0.04, w * 0.78), '#ffffff'); rr(g, w * 0.14, h * 0.72, w * 0.72, h * 0.08, 20); g.fillStyle = '#ffffff'; g.fill(); txt(g, 'DIL TOOT GAYA', w / 2, h * 0.76, h * 0.038, INKC); }, { px: 160, at: [0, 0, -0.01], glowI: 0.6 }));
  const liveBadge = pill(0.9, 0.34, 'LIVE', { at: [-0.6, 2.35, -2.05], bg: RED, fg: '#ffffff', rim: '#ffd0d0' }); set.add(liveBadge);
  const views = {}; ['1.2K', '8.4K', '36K', '1.1L'].forEach((s, i) => { const q = pill(1.3, 0.34, `VIEWS ${s}`, { at: [0.65, 2.35, -2.05], bg: '#10203a', fg: '#ffffff', rim: CYAN }); q.visible = false; set.add(q); views[i] = q; });
  const chart = new THREE.Group(); chart.position.set(2.7, 3.3, -2.6); set.add(chart);
  const bars = []; for (let i = 0; i < 6; i++) { const b = world.box({ size: [0.28, 1, 0.1], at: [i * 0.36, 0, 0], material: neon(i === 5 ? GRN : '#2f74ff', 1.0), shadow: false }); b.geometry.translate(0, 0.5, 0); chart.add(b); bars.push(b); }
  const trendPill = pill(1.5, 0.36, 'TRENDING #1', { at: [3.6, 5.8, -2.55], bg: '#0a3a1a', fg: '#ffffff', rim: '#9fffc8' }); set.add(trendPill);
  const arrow = glowQuad(2.6, 0.14, GRN, 1.6, { at: [3.5, 4.4, -2.5], rot: [0, 0, 0.75] }); set.add(arrow);
  // sahi waqt / sahi gussa stamps
  const stamp = (s, icon, col) => sign(3.4, 1.0, (g, w, h) => { g.fillStyle = 'rgba(8,10,20,0.92)'; rr(g, 8, 8, w - 16, h - 16, 30); g.fill(); g.lineWidth = 12; g.strokeStyle = col; g.stroke(); drawIcon(g, icon, w * 0.13, h * 0.5, h * 0.32, col); txt(g, s, w * 0.56, h * 0.53, fit(g, s, h * 0.42, w * 0.68), '#ffffff'); }, { px: 200, at: [0, 0, 0], glowI: 0.35, order: 6 });
  const sw = stamp('SAHI WAQT', 'clock', GRN); sw.scale.setScalar(0.8); sw.position.set(0, 5.3, -2.0); set.add(sw);
  const sg = stamp('SAHI GUSSA', 'flame', '#ff6a2a'); sg.position.set(0, 4.25, -2.0); set.add(sg);
  set.add(world.ambient({ sky: '#b0c0ff', ground: '#101830', intensity: 0.8 }));
  set.add(world.sun({ from: [4, 10, 8], to: [0, 2, -4], color: '#ffffff', intensity: 0.5, area: 14, mapSize: 1024 }));

  const keep = kinds.map((k, i) => i).filter((i) => !yIdx.includes(i) && i !== 9);
  const packed = {}; keep.forEach((i, j) => { packed[i] = -4.4 + j * 0.96; });
  set.onUpdate((t) => {
    grid.position.z = (t * 3) % 2;
    // import
    strip.visible = t < 23.3; portal.visible = t < 23.5; stripTex.offset.x = -t * 1.4;
    strip.position.x = -12.4 + (1 - E.outCubic(seg(t, 21.6, 22.4))) * -18;
    setS(rantPill, t < 23.2 ? pop(t, 21.75, 0.3) : 0);
    ringHalo.scale.setScalar(6 + (t > T.daalo ? 3 * Math.exp(-(t - T.daalo) * 4) : 0) + Math.sin(t * 6) * 0.4);
    // blocks (23.2 - 31.2)
    const hot = 9; const bOn = t > 23.1 && t < 31.25;
    blocks.forEach((m, i) => {
      const t0 = 23.15 + i * 0.03; let x = -7 + i, y = TY, z = TZ, s = bOn && t > t0 ? E.outBack(seg(t, t0, t0 + 0.3), 2) : 0, rz = 0;
      if (yIdx.includes(i)) { if (t > T.yaar - 0.05 && t < T.kat) { y += 0.1 * Math.abs(Math.sin((t - T.yaar) * 10)); x += Math.sin(t * 50) * 0.03; } if (t > T.kat) { const a = t - T.kat - yIdx.indexOf(i) * 0.05; if (a > 0) { y = TY - 4 * a * a; x += a * (i % 2 ? 1 : -1) * 0.8; rz = a * 5 * (i % 2 ? 1 : -1); s *= clamp01(1.2 - a * 1.3); } } }
      if (i === hot && t > T.garam - 0.05) { const sh = t < T.hook ? Math.sin(t * 60) * 0.03 : 0; x += sh; }
      if (i === hot && t > T.hook) { const u = E.inOutCubic(seg(t, T.hook, T.hook + 0.55)); x = lerp(-7 + i, -5.6, u); y = TY + Math.sin(u * Math.PI) * 1.8 + u * 1.3; z = TZ + u * 1.3; s *= 1 + u * 0.9; }
      if (packed[i] != null && t > T.kat + 0.35) { const u = E.outBack(seg(t, T.kat + 0.35, T.kat + 0.85), 1.4); x = lerp(-7 + i, packed[i], u); }
      m.position.set(x, y + bob(t, 0.04, 0.7, i * 0.1), z); m.rotation.z = rz; setS(m, s);
      if (i === hot) { const glow = t > T.garam ? 0.95 + 0.15 * Math.sin(t * 14) : 0.85; m.material.color.setRGB(glow, glow * (t > T.garam ? 0.9 : 1), glow * (t > T.garam ? 0.8 : 1)); hotHalo.position.set(x, y, z + 0.1); hotHalo.visible = bOn && t > T.garam - 0.1; hotHalo.scale.setScalar(2.4 + 0.5 * Math.sin(t * 9)); hotEmbers.object.position.set(x - 2, y - TY, z - TZ); hotEmbers.object.visible = hotHalo.visible; }
    });
    track.visible = bOn;
    laser.visible = t > T.kat - 0.12 && t < T.kat + 0.2; laser.position.y = TY + (t - T.kat) * -2;
    setS(hookPill, t > T.hook + 0.45 && t < 31.2 ? pop(t, T.hook + 0.45, 0.35) : 0); hookPill.position.y = 5.4 + bob(t, 0.05, 0.8);
    caps.forEach(({ q, t0, xy }, i) => { const u = E.spring(t - t0, 3.2, 0.38); q.visible = t > t0 && t < 31.25; q.position.y = 7.5 - (7.5 - xy[1]) * u; q.rotation.z = (1 - clamp01(t - t0)) * 0.3 * (i - 1); });
    // +30 min clock + everyone still talking (31.2 - 35.2)
    const cOn = t > 31.2 && t < 35.25; setS(clockG, cOn ? pop(t, 31.25, 0.35) * popOut(t, 32.9) : 0); cHand.rotation.z = -seg(t, T.match2, T.baad + 0.3) * Math.PI * 2 * 0.5 * 6;
    crowd.forEach(({ g, b, ph }, i) => { g.visible = cOn && t > 32.8; const s0 = pop(t, T.jab - 0.1 + i * 0.04, 0.3); g.scale.setScalar(Math.max(1e-4, s0)); b.position.y = 2.15 + Math.abs(Math.sin(t * 6 + ph)) * 0.12; b.scale.setScalar(t > T.sab2 ? 1 + 0.06 * Math.sin(t * 10 + ph) : 1); });
    // live reel (35.2 - 37.85)
    const lOn = t > 35.2 && t < 37.9; setS(PH, lOn ? pop(t, 35.25, 0.35) : 0); PH.rotation.y = lOn ? Math.sin(t * 0.8) * 0.15 : 0;
    setS(liveBadge, lOn && t > T.live - 0.05 ? pop(t, T.live - 0.05, 0.25, 3) * (0.9 + 0.1 * Math.sin(t * 9)) : 0);
    const vi = t < T.reel ? 0 : t < T.already ? 1 : t < T.live ? 2 : 3; for (const k in views) views[k].visible = lOn && +k === vi && t > 35.4;
    chart.visible = lOn && t > T.reel - 0.1; bars.forEach((b, i) => { b.scale.y = Math.max(0.01, (0.2 + i * 0.18 + (i === 5 ? 0.6 : 0)) * E.outBack(seg(t, T.reel + i * 0.06, T.reel + 0.4 + i * 0.06), 2)); });
    setS(trendPill, lOn && t > T.live ? pop(t, T.live, 0.3) : 0);
    arrow.visible = lOn && t > T.already; arrow.scale.x = Math.max(0.01, E.outCubic(seg(t, T.already, T.already + 0.5)));
    // sahi waqt / sahi gussa
    const sOn = t > 37.85 && t < 40.15;
    setS(sw, sOn ? 0.8 * pop(t, T.sahi - 0.05, 0.3, 3) : 0); setS(sg, sOn && t > T.sahi2 - 0.05 ? 0.8 * pop(t, T.sahi2 - 0.05, 0.3, 3) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- shots
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const PH_UP = ['holdUp', {}];
const GEAR = {};
const phoneOnEar = (ctx) => { P.wear(ctx.cast.fan, 'R', GEAR.p ??= phoneProp()); GEAR.p.visible = true; };
const noPhone = () => { if (GEAR.p) GEAR.p.visible = false; };
const SITF = (o) => ['sit', o];
const fanAt = [0, 0, -11];

export default defineVideo({
  cast: {
    fan: { size: 0.5, body: { color: BLUE, pattern: 'stripes', accent: GOLD, width: 0.66 }, hair: { style: 'bowl', color: '#20161a' }, expr: 'worried' },
    fld: { size: 0.5, body: { color: BLUE, pattern: 'plain', width: 0.6 }, hair: { style: 'cap', color: '#0e1a3a' }, expr: 'neutral' },
  },
  sets: { stadium, room, app },

  shots: [
    // ---- A. HOOK: last ball, SIX, MATCH KHATAM on the scoreboard
    cut({ id: 'hook', set: 'stadium', start: 0,
      camera: [{ t: 0, pos: [0.4, 1.4, 6.5], look: [0, 8.4, 20.5], fov: 54, push: 0.12, arc: 0.8 }],
      update: P.chain(noPhone, P.camFx({ hits: [T.khatam + 0.05], hitAmp: 0.12, punch: [[T.khatam, 0.14, 0.22]], dutch: -5 })),
    }),
    cut({ id: 'dil', set: 'stadium', start: 1.45,
      camera: [{ t: 1.4, pos: [0.35, 1.45, -8.9], look: [0.05, 1.35, -11], fov: 48, push: 0.08, arc: 1.2 }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.toota, 0.08, 0.15], [T.hua, 0.1, 0.18]], hits: [T.hua], hitAmp: 0.04 })),
      actors: { fan: { at: fanAt, face: 0, track: [{ t: 1.4, pose: ['shock', { lean: -4 }], expr: 'surprised' }, { t: T.toota, pose: ['beg', { headNod: 8 }], expr: 'sad' }, { t: T.hua + 0.1, pose: ['stand', { headNod: 18, lean: 8 }], expr: 'sad' }] } },
    }),
    cut({ id: 'dimaag', set: 'stadium', start: 3.0,
      camera: [{ t: 2.95, pos: [0.0, 3.4, -8.6], look: [0, 1.8, -11.2], fov: 56, push: 0.06, arc: 6 }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.hazaar, 0.1, 0.2]], dutch: (t) => 4 * Math.sin(t * 2) })),
      actors: { fan: { at: fanAt, face: 0, track: [{ t: 2.95, pose: 'think', expr: 'suspicious' }, ...P.loop({ t0: T.hazaar, t1: 5.3, poses: [['facepalm', { headNod: 10 }], ['think', { headTilt: -10 }]], every: 10, exprs: ['angry', 'worried'] })] } },
    }),
    cut({ id: 'bowling', set: 'stadium', start: 5.3,
      camera: [{ t: 5.25, pos: [2.6, 1.7, 1.4], look: [0.2, 1.7, -2.2], fov: 56, push: 0.07, arc: -2 }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.change, 0.12, 0.2]], hits: [T.change], hitAmp: 0.05 })),
      actors: { fld: { at: [-0.4, 0, -4.4], face: 0, track: [...P.walk({ from: [-0.4, 0, -5.4], to: [-0.4, 0, -3.8], t0: 5.25, t1: T.change, run: true }), { t: T.change, pose: ['point', { headTurn: 20 }], expr: 'smug' }] } },
    }),
    cut({ id: 'catch', set: 'stadium', start: 6.75,
      camera: [{ t: 6.7, pos: [4.4, 1.3, 9.6], look: [3.0, 1.9, 6.0], fov: 52, push: 0.05, arc: 1.5 },
        { t: T.catch - 0.05, frames: 10, pos: [4.0, 1.5, 8.0], look: [3.0, 1.5, 6.0], fov: 46, push: 0.05, arc: 1, ease: 'outCubic' }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.catch, 0.1, 0.2]], hits: [T.catch + 0.05], hitAmp: 0.05 })),
      actors: { fld: { at: [3.0, 0, 6.0], face: 25, track: [{ t: 6.7, pose: ['holdUp', { armL: [72, 25, 172, 12], headNod: -24 }], expr: 'worried' }, { t: T.catch, pose: ['carry', { headNod: 10 }], expr: 'surprised' }, { t: T.catch + 0.3, pose: ['cower', { lean: 14 }], expr: 'sad' }] } },
    }),
    cut({ id: 'over', set: 'stadium', start: 8.35,
      camera: [{ t: 8.3, pos: [0.4, 6.0, 4.5], look: [0, 8.0, 20.5], fov: 50, push: 0.08, arc: -1.4 }],
      update: P.chain(noPhone, P.camFx({ dutch: 6, punch: [[T.aakhri, 0.08, 0.18], [T.over, 0.1, 0.18]], shake: 0.006 })),
    }),
    // ---- B. THE PHONE RANT (room)
    cut({ id: 'phone', set: 'room', start: 10.0,
      camera: [{ t: 9.95, pos: [1.2, 1.55, 3.0], look: [0.15, 1.6, 0.3], fov: 58, push: 0.06, arc: 2 }],
      update: P.chain(phoneOnEar, P.camFx({ punch: [[T.das, 0.08, 0.18]] })),
      actors: { fan: { at: [-0.6, 0, 0.3], face: 0, track: (() => { const k = []; for (let i = 0; i < 20; i++) { const t = 9.95 + i * 0.14; const u = (i % 10) / 10; const x = i < 10 ? lerp(-0.6, 0.7, u) : lerp(0.7, -0.6, u); k.push({ t, pose: [i % 2 ? 'walkA' : 'walkB', { armR: [72, 25, 172, 12], headNod: -6 }], at: [x, 0, 0.3], face: i < 10 ? 70 : -70, ...(i === 0 ? { expr: 'furious' } : i % 6 === 3 ? { expr: 'angry' } : {}) }); } return k; })() } },
    }),
    cut({ id: 'yell', set: 'room', start: 11.7,
      camera: [{ t: 11.65, pos: [0.4, 1.6, 1.4], look: [0.15, 1.5, 0.3], fov: 50, push: 0.08, arc: -2 }],
      update: P.chain(phoneOnEar, P.camFx({ punch: [[T.sunate, 0.08, 0.15]], shake: 0.004 })),
      actors: { fan: { at: [0.1, 0, 0.3], face: 10, track: P.loop({ t0: 11.65, t1: 12.75, poses: [['holdUp', { armL: [62, 10, 122, 12], lean: -6 }], ['holdUp', { armL: [40, 30, 90, 40], lean: 4, headNod: 8 }]], every: 4, exprs: ['furious', 'angry'] }) } },
    }),
    cut({ id: 'hawa', set: 'room', start: 12.75,
      camera: [{ t: 12.7, pos: [0.6, 1.9, 2.4], look: [-2.6, 1.8, 0.6], fov: 58, push: 0.07, arc: -3 }],
      update: P.chain(phoneOnEar, P.camFx({ punch: [[T.hawa, 0.08, 0.2]] })),
      actors: { fan: { at: [0.3, 0, 0.6], face: -60, track: [{ t: 12.7, pose: ['holdUp', { headNod: -4 }], expr: 'angry' }, { t: T.chale, pose: ['holdUp', { armL: [38, 6, 118, 22], headTilt: 8 }], expr: 'bored' }] } },
    }),
    // ---- C. NEXT TIME: say it to camera
    cut({ id: 'agli', set: 'room', start: 15.8,
      camera: [{ t: 15.75, pos: [0.9, 1.4, -0.75], look: [0.25, 1.35, 1.05], fov: 56, push: 0.06, arc: 2 }],
      update: P.camFx({ punch: [[T.agli, 0.08, 0.18], [T.camera, 0.1, 0.18]] }),
      actors: { fan: { at: [0.2, 0, 1.05], face: 180, track: [{ t: 15.75, pose: SITF({ headNod: -4 }), expr: 'skeptical' }, { t: T.das3, pose: SITF({ armR: [132, 6, 172, 4] }), expr: 'smug' }, { t: T.bolo, pose: SITF({ armR: [35, 55, 70, 78], armL: [35, 55, 70, 78] }), expr: 'excited' }] } },
    }),
    cut({ id: 'gussa', set: 'room', start: 18.9,
      camera: [{ t: 18.85, pos: [0.22, 1.4, -0.65], look: [0.2, 1.3, 1.05], fov: 46, push: 0.1, arc: 1.5 }],
      update: P.camFx({ shake: 0.012, punch: [[T.gussa, 0.14, 0.2]], dutch: -8 }),
      actors: { fan: { at: [0.2, 0, 1.05], face: 180, track: P.loop({ t0: 18.85, t1: 19.7, poses: [SITF({ armL: [126, 4, 166, 2], armR: [126, 4, 166, 2], lean: 8 }), SITF({ armL: [100, 10, 140, 8], armR: [100, 10, 140, 8], lean: 12, headNod: 10 })], every: 3, exprs: ['furious', 'angry'] }) } },
    }),
    cut({ id: 'hasi', set: 'room', start: 19.65,
      camera: [{ t: 19.6, pos: [-0.45, 1.35, -0.55], look: [0.2, 1.3, 1.05], fov: 48, push: 0.1, arc: -2 }],
      update: P.camFx({ punch: [[T.hasi, 0.12, 0.18]], dutch: 6 }),
      actors: { fan: { at: [0.2, 0, 1.05], face: 180, track: P.loop({ t0: 19.6, t1: 20.35, poses: [SITF({ lean: -10, headNod: -14, armL: [52, -12, -28, 18], armR: [52, -12, -28, 18] }), SITF({ lean: 4, headNod: 8, armL: [52, -12, -28, 18], armR: [52, -12, -28, 18] })], every: 3, exprs: ['happy', 'excited'] }) } },
    }),
    cut({ id: 'dard', set: 'room', start: 20.3,
      camera: [{ t: 20.25, pos: [0.65, 1.3, -0.5], look: [0.2, 1.3, 1.05], fov: 48, push: 0.08, arc: 1.5 },
        { t: T.sab - 0.05, frames: 10, pos: [0.25, 1.5, -0.8], look: [0.2, 1.42, 1.0], fov: 56, push: 0.05, arc: 1, ease: 'outCubic' }],
      update: P.camFx({ punch: [[T.dard, 0.08, 0.18], [T.sab, 0.1, 0.18]] }),
      actors: { fan: { at: [0.2, 0, 1.05], face: 180, track: [{ t: 20.25, pose: ['sitSlump', { headNod: 10 }], expr: 'sad' }, { t: T.sab, pose: SITF({ armL: [118, 0, 150, 0], armR: [118, 0, 150, 0] }), expr: 'excited' }] } },
    }),
    // ---- D. SHIFUCUT
    cut({ id: 'import', set: 'app', start: 21.6,
      camera: [{ t: 21.55, pos: [-4.5, 3.6, 5.5], look: [0, 3.2, -4], fov: 56, push: 0.05, arc: 3 }],
      update: P.camFx({ punch: [[T.daalo, 0.1, 0.2]] }),
    }),
    cut({ id: 'garam', set: 'app', start: 23.3,
      camera: [{ t: 23.25, pos: [0.4, 4.6, 4.8], look: [0.4, 3.0, -4], fov: 58, push: 0.05, arc: 1.5 },
        { t: T.garam - 0.1, frames: 12, pos: [2.9, 3.5, 1.8], look: [2.0, 3.0, -4], fov: 50, push: 0.05, arc: -1, ease: 'inOutCubic' },
        { t: T.hook + 0.05, frames: 14, pos: [-1.6, 4.6, 4.5], look: [-5.4, 4.2, -3], fov: 60, push: 0.05, arc: -2, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.garam, 0.12, 0.2]], hits: [T.hook + 0.55], hitAmp: 0.05 }),
    }),
    cut({ id: 'cut', set: 'app', start: 26.45,
      camera: [{ t: 26.4, pos: [-1.0, 4.8, 4.4], look: [-0.6, 2.8, -4], fov: 60, push: 0.04, arc: 1.5 }],
      update: P.camFx({ hits: [T.kat], hitAmp: 0.07, punch: [[T.yaar, 0.07, 0.15], [T.kat, 0.1, 0.18]] }),
    }),
    shot({ id: 'caps', set: 'app', start: 29.6,
      camera: [{ t: 29.5, pos: [-0.3, 4.3, 4.4], look: [0, 4.7, -4], fov: 58, push: 0.05, arc: -2 }],
      update: P.camFx({ punch: [[T.captions, 0.08, 0.18], [T.lag, 0.08, 0.18]] }),
    }),
    cut({ id: 'clock', set: 'app', start: 31.2,
      camera: [{ t: 31.15, pos: [0, 4.6, 2.2], look: [0, 4.6, -3], fov: 52, push: 0.06, arc: 1 },
        { t: 32.85, frames: 14, pos: [0.5, 2.6, 0.2], look: [0, 1.6, -6.5], fov: 60, push: 0.05, arc: -2, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.match2, 0.1, 0.2], [T.jab, 0.06, 0.15]] }),
    }),
    cut({ id: 'live', set: 'app', start: 35.2,
      camera: [{ t: 35.15, pos: [0.9, 4.2, 6.0], look: [0.9, 4.1, -2.4], fov: 58, push: 0.07, arc: -2 }],
      update: P.camFx({ punch: [[T.reel, 0.08, 0.16], [T.live, 0.12, 0.2]], hits: [T.live], hitAmp: 0.04 }),
    }),
    cut({ id: 'sahi', set: 'app', start: 37.85,
      camera: [{ t: 37.8, pos: [-0.2, 4.8, 4.6], look: [0, 4.75, -2.0], fov: 56, push: 0.06, arc: 2 }],
      update: P.camFx({ punch: [[T.sahi, 0.1, 0.18], [T.sahi2, 0.1, 0.18]], hits: [T.sahi, T.sahi2], hitAmp: 0.04 }),
    }),
    // ---- E. ANALYSIS vs DARD (stadium), CTA, payoff
    cut({ id: 'stats', set: 'stadium', start: 40.1,
      camera: [{ t: 40.05, pos: [0.4, 3.8, 2.2], look: [0, 4.3, 10.5], fov: 58, push: 0.06, arc: 1.5 }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.nahi, 0.12, 0.2]], hits: [T.nahi], hitAmp: 0.06 })),
    }),
    cut({ id: 'heart', set: 'stadium', start: 42.3,
      camera: [{ t: 42.25, pos: [-0.6, 3.3, 3.2], look: [0, 3.8, 9.6], fov: 54, push: 0.07, arc: -2 }],
      update: P.chain(noPhone, P.camFx({ punch: [[T.dard2, 0.12, 0.2]] })),
    }),
    shot({ id: 'save', set: 'stadium', start: 43.65,
      camera: [{ t: 43.6, pos: [0.6, 1.9, -7.6], look: [0.2, 1.8, -11], fov: 54, push: 0.06, arc: 1.5 }],
      update: P.chain(noPhone, P.camFx({ hits: [T.save + 0.25], hitAmp: 0.02 })),
      actors: { fan: { at: fanAt, face: 0, track: [{ t: 43.6, pose: ['hips', { headTilt: 6 }], expr: 'smug' }, { t: T.save, pose: 'pointUp', expr: 'happy' }, { t: T.comment, pose: ['point', { headTurn: 10 }], expr: 'excited' }] } },
    }),
    cut({ id: 'key', set: 'stadium', start: 45.9,
      camera: [{ t: 45.85, pos: [0.2, 4.0, 8.0], look: [0, 8.6, 20.5], fov: 56, push: 0.08, arc: 1.2 }],
      update: P.chain(noPhone, P.camFx({ hits: [T.key + 0.08], hitAmp: 0.1, punch: [[T.key, 0.12, 0.25]] })),
    }),
  ],

  fx: [
    fx.flash({ t: T.khatam, frames: 3, strength: 0.4, bloom: 0.6, color: '#ffc0c0' }),
    fx.flash({ t: T.hua, frames: 2, strength: 0.2, bloom: 0.3, color: '#ffd0d0' }),
    fx.flash({ t: T.catch, frames: 3, strength: 0.25, bloom: 0.4, color: '#e0f0ff' }),
    fx.flash({ t: T.gussa, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffb0a0' }),
    fx.flash({ t: T.kat, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffd0d0' }),
    fx.flash({ t: T.hook + 0.45, frames: 3, strength: 0.25, bloom: 0.45, color: '#ffe0c0' }),
    fx.flash({ t: T.live, frames: 3, strength: 0.25, bloom: 0.4, color: '#ffd0d8' }),
    fx.flash({ t: T.nahi, frames: 3, strength: 0.25, bloom: 0.4, color: '#d0e8ff' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.25, bloom: 0.35, color: '#fff0c8' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 10.0, gainDb: -4 }, { t: 21.6, gainDb: 0 }, { t: 40.0, gainDb: -6 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      { t: T.khatam, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.khatam + 0.1, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.toota, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.hua, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.hazaar, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.galat, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.change, file: 'audio/punch.wav', peakDb: -15 },
      { t: 6.75, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.catch, file: 'audio/fail.wav', peakDb: -16 },
      { t: T.aakhri, file: 'audio/click.wav', peakDb: -20 },
      { t: T.over, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.phone, file: 'audio/bell.wav', peakDb: -24 },
      { t: T.hawa, file: 'audio/swoosh.wav', peakDb: -16 },
      { t: T.camera, file: 'audio/shutter.wav', peakDb: -16 },
      { t: T.gussa, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.hasi, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.dard, file: 'audio/thud.wav', peakDb: -20 },
      { t: T.sab, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: 21.6, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.daalo, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.garam, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.hook, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.hook + 0.55, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.kat, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.lag, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.match2, file: 'audio/click.wav', peakDb: -18 },
      { t: T.jab, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.live, file: 'audio/ding.wav', peakDb: -14 },
      { t: T.sahi, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.sahi2, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.nahi, file: 'audio/poof.wav', peakDb: -16 },
      { t: T.dard2, file: 'audio/thud.wav', peakDb: -16 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
