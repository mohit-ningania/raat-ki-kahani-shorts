// "Badi khabar aayi..." (keyword REACT). Voiceover: ElevenLabs Rudra, 43.5 s.
// Fast news reaction: the creator's own world (city of phones, his room, a chai tapri, ShifuCut).
// Shared helpers in ../_pro/pro.js (see ../_pro/README.md).
//   node engine/render.mjs videos/khabar-react
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, ink, lerp } = P;

// ---------------------------------------------------------------- word times (words.json, ElevenLabs)
const T = {
  badi: 0.0, khabar: 0.4, aayi: 0.68, aur: 1.32, paas: 1.92, strong: 2.56, opinion: 2.96, hai: 3.36,
  par: 4.0, script: 4.92, likhoge: 5.2, edit: 6.08, karoge: 6.32, thumbnail: 7.16, banaoge: 7.4,
  khabar2: 8.28, purani: 8.64, chuki: 9.2, hogi: 9.44,
  news: 10.4, reel: 10.96, umar: 11.36, bas: 11.84, kuch: 12.08, ghante: 12.32, hoti: 12.64,
  toh: 13.64, khabar3: 13.81, padhte: 14.16, phone: 14.88, uthao: 15.12,
  apni: 15.92, raay: 16.16, bolo: 16.44, seedhi: 17.12, jaise: 17.8, chai: 18.08, bolte: 18.48,
  haan: 19.44, toh2: 19.68, dekho: 20.4, basically: 21.08, sab: 22.04, chalega: 22.24,
  phir: 23.2, shifu: 23.44, daalo: 24.12, fillers: 24.88, kate: 25.24,
  tumhari: 25.88, sabse: 26.4, tez: 26.96, line: 27.28, hook: 27.6, bani: 27.76, captions: 28.4, lage: 28.88,
  khabar4: 29.65, aane: 29.92, bees: 30.4, minute: 30.64, baad: 31.04, tumhari2: 31.57, reel2: 32.0, live: 32.64,
  jab: 33.32, baaki: 33.56, log: 33.92, abhi: 34.32, timeline: 34.76, khol: 35.04,
  khabar5: 36.13, sabke: 36.48, paas2: 36.92, same: 37.32, raay2: 38.32, sirf: 38.96, tumhari3: 39.2,
  yeh: 40.16, save: 40.72, comment: 41.84, key: 42.64, end: 43.55,
};

const RED = '#ff2d4a', ORG = '#ff8a1f', YEL = '#ffd23a', CYAN = '#22e0ff', MAG = '#ff3bd0', GRN = '#3cf07a', TEA = '#e8a25a', INKC = '#141428', CREAM = '#fff4e0';

// ---------------------------------------------------------------- 2D drawings
function drawNotif(g, w, h, { title = 'BADI KHABAR', sub = 'abhi abhi • breaking', aged = false } = {}) {
  g.fillStyle = aged ? '#d9c08a' : '#ffffff'; rr(g, 6, 6, w - 12, h - 12, h * 0.16); g.fill();
  g.fillStyle = RED; g.beginPath(); g.arc(h * 0.42, h * 0.5, h * 0.24, 0, 7); g.fill();
  txt(g, '!', h * 0.42, h * 0.52, h * 0.34, '#ffffff');
  txt(g, title, w * 0.58, h * 0.4, fit(g, title, h * 0.3, w * 0.58), aged ? '#5a4420' : INKC);
  txt(g, sub, w * 0.58, h * 0.72, fit(g, sub, h * 0.16, w * 0.56, 700), aged ? '#7a6440' : '#8a8a9a', { weight: 700 });
}
function drawCard(g, w, h, { color = false, aged = 0 } = {}) {
  const bg = color ? '#14203a' : aged ? '#cbb27a' : '#3a3d48';
  g.fillStyle = bg; rr(g, 4, 4, w - 8, h - 8, 26); g.fill();
  g.fillStyle = color ? RED : '#6a6d78'; rr(g, 4, 4, w - 8, h * 0.2, 26); g.fill(); g.fillRect(4, h * 0.12, w - 8, h * 0.08);
  txt(g, 'BADI KHABAR', w / 2, h * 0.115, fit(g, 'BADI KHABAR', h * 0.1, w * 0.8), '#ffffff');
  if (color) {
    const gr = g.createLinearGradient(0, h * 0.25, 0, h * 0.75); gr.addColorStop(0, MAG); gr.addColorStop(1, ORG); g.fillStyle = gr; rr(g, w * 0.08, h * 0.27, w * 0.84, h * 0.42, 20); g.fill();
    g.fillStyle = '#f2d3b8'; g.beginPath(); g.arc(w * 0.5, h * 0.46, w * 0.14, 0, 7); g.fill();
    g.fillStyle = '#20161a'; g.beginPath(); g.arc(w * 0.5, h * 0.43, w * 0.145, Math.PI * 1.05, Math.PI * 1.95); g.fill();
    g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(w * 0.5 + s * w * 0.05, h * 0.46, w * 0.016, 0, 7); g.fill(); }
    g.fillStyle = YEL; rr(g, w * 0.12, h * 0.75, w * 0.76, h * 0.16, 18); g.fill();
    txt(g, 'MERI RAAY!', w / 2, h * 0.835, fit(g, 'MERI RAAY!', h * 0.1, w * 0.68), INKC);
  } else {
    g.fillStyle = aged ? '#a8905a' : '#5a5d68'; for (let i = 0; i < 4; i++) { rr(g, w * 0.1, h * (0.3 + i * 0.11), w * (0.8 - (i === 3 ? 0.3 : 0)), h * 0.06, 8); g.fill(); }
    g.fillStyle = aged ? '#b89a62' : '#4a4d58'; rr(g, w * 0.1, h * 0.76, w * 0.8, h * 0.14, 14); g.fill();
    txt(g, 'same', w / 2, h * 0.83, h * 0.07, aged ? '#7a6440' : '#7a7d88', { weight: 700 });
  }
}
function drawReel(g, w, h, { counter = '' } = {}) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a1430'); gr.addColorStop(1, '#0a0812'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.4, R = w * 0.2;
  g.fillStyle = '#2b8fa6'; rr(g, cx - R * 1.3, cy + R * 0.8, R * 2.6, R * 1.8, R * 0.6); g.fill();
  g.fillStyle = '#f2d3b8'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.fillStyle = '#20161a'; g.beginPath(); g.arc(cx, cy - R * 0.1, R * 1.03, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.05, R * 0.1, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.3, R * 0.2, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.92)'; rr(g, w * 0.08, h * 0.66, w * 0.84, h * 0.09, 14); g.fill();
  txt(g, 'Meri seedhi raay:', w / 2, h * 0.705, fit(g, 'Meri seedhi raay:', h * 0.05, w * 0.76), INKC);
  if (counter) { rr(g, w * 0.1, h * 0.84, w * 0.8, h * 0.1, 20); g.fillStyle = 'rgba(0,0,0,0.7)'; g.fill(); txt(g, '♥ ' + counter, w / 2, h * 0.89, fit(g, '♥ ' + counter, h * 0.06, w * 0.72), '#ffffff'); }
}
function drawStamp(g, w, h, s, color) { g.strokeStyle = color; g.lineWidth = 14; rr(g, 10, 10, w - 20, h - 20, 18); g.stroke(); txt(g, s, w / 2, h / 2 + 4, fit(g, s, h * 0.55, w * 0.82), color); }
function drawSave(g, w, h) { g.shadowColor = YEL; g.shadowBlur = 24; g.fillStyle = YEL; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill(); g.shadowBlur = 0; txt(g, 'SAVE', w / 2, h * 0.4, h * 0.14, INKC); }
function drawSpinner(g, w, h) { for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; g.fillStyle = `rgba(220,226,240,${0.15 + 0.85 * (i / 10)})`; g.beginPath(); g.arc(w / 2 + Math.cos(a) * w * 0.34, h / 2 + Math.sin(a) * h * 0.34, w * 0.08, 0, 7); g.fill(); } }
function drawBubble(g, w, h) {
  const gr = g.createRadialGradient(w / 2, h * 0.45, 10, w / 2, h * 0.45, w * 0.5); gr.addColorStop(0, '#ffd23a'); gr.addColorStop(0.6, '#ff8a1f'); gr.addColorStop(1, '#ff2d4a');
  g.fillStyle = gr; g.beginPath(); g.ellipse(w / 2, h * 0.43, w * 0.46, h * 0.36, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(w * 0.3, h * 0.7); g.lineTo(w * 0.2, h * 0.96); g.lineTo(w * 0.46, h * 0.76); g.fill();
  g.lineWidth = 12; g.strokeStyle = INKC; g.beginPath(); g.ellipse(w / 2, h * 0.43, w * 0.46, h * 0.36, 0, 0, 7); g.stroke();
  txt(g, '!', w / 2, h * 0.45, h * 0.5, '#ffffff', { stroke: INKC, sw: 14 });
}

// ---------------------------------------------------------------- props
function phone() {
  const g = new THREE.Group();
  g.add(world.box({ size: [0.16, 0.3, 0.025], at: [0, 0.12, 0], color: '#14141c', shadow: false }));
  const scr = world.quad({ size: [0.14, 0.27], at: [0, 0.12, -0.014], rot: [0, Math.PI, 0], material: neon('#ff6a7a', 0.9) }); g.add(scr);
  const scr2 = world.quad({ size: [0.14, 0.27], at: [0, 0.12, 0.014], material: neon('#ff6a7a', 0.7) }); g.add(scr2);
  return g;
}
function mini(color, hair = '#20161a') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.42, 4, 10), toon(color)); body.position.y = 0.55; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), toon('#d8c8b8')); head.position.y = 1.08; g.add(head);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2.1), toon(hair)); hr.position.y = 1.1; g.add(hr);
  ink(g, 0.016);
  return g;
}
function kulhad() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.05, 0.12, 12), toon('#b5562e')); c.position.y = 0.06; g.add(c);
  const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.01, 12), toon(TEA)); tea.position.y = 0.115; g.add(tea);
  return g;
}

// ================================================================ SET: city of phones (night)
function city() {
  const set = new Set3D({
    background: '#05060f', fog: { color: '#0e0a22', density: 0.025 },
    grade: { vignette: 0.4, vignetteColor: '#03020a', saturation: 1.12, contrast: 1.06 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#f0ecff',
  });
  set.add(world.sky({ top: '#03040e', bottom: '#2a1244', clouds: 0, radius: 160 }));
  set.add(world.quad({ size: [120, 120], at: [0, -0.01, -20], rot: [-Math.PI / 2, 0, 0], material: toon('#0d0c18') }));
  // far skyline (window texture)
  const winTex = world.drawnTexture(256, 512, (g, w, h) => { g.fillStyle = '#121226'; g.fillRect(0, 0, w, h); const r = mulberry32(3); for (let y = 10; y < h; y += 26) for (let x = 10; x < w; x += 24) { const on = r() < 0.4; g.fillStyle = on ? (r() < 0.5 ? '#ffcf7a' : '#7fd0ff') : '#1c1c34'; g.fillRect(x, y, 14, 16); } });
  const r = mulberry32(8);
  for (let i = 0; i < 22; i++) { const x = -40 + i * 3.8 + r() * 1.5, h = 6 + r() * 14, w = 2.4 + r() * 2; set.add(world.box({ size: [w, h, 3], at: [x, h / 2, -26 - r() * 8], material: toon('#ffffff', { map: winTex }) })); }
  // hero facade: instanced windows that flip red (phones lighting up)
  const FX = new THREE.Group(); FX.position.set(0, 0, -6); set.add(FX);
  FX.add(world.box({ size: [9, 16, 0.6], at: [0, 8, -0.4], color: '#16152a' }));
  const COLS = 9, ROWS = 14, N = COLS * ROWS;
  const wins = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.62, 0.78), new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }), N);
  wins.frustumCulled = false;
  const winOrder = []; { const M = new THREE.Matrix4(); const rr2 = mulberry32(12); for (let i = 0; i < N; i++) { const c = i % COLS, rw = Math.floor(i / COLS); M.makeTranslation(-3.6 + c * 0.9, 1.0 + rw * 1.05, 0.0); wins.setMatrixAt(i, M); winOrder.push(Math.hypot(c - 4, rw - 4) * 0.08 + rr2() * 0.25); } }
  FX.add(wins);
  const cWarm = [new THREE.Color('#5a4a3a'), new THREE.Color('#3a4a6a'), new THREE.Color('#2a2a40')], cRed = new THREE.Color('#ff3048').multiplyScalar(1.25), cTmp = new THREE.Color();
  const notif = sign(4.2, 1.18, (g, w, h) => drawNotif(g, w, h), { px: 220, at: [0, 4.6, -2.4], glowI: 0.2, order: 6 }); set.add(notif);
  const notifHalo = halo(RED, 5, 0.25, [0, 4.6, -2.7]); set.add(notifHalo);
  set.add(fx.burst({ at: [0, 4.6, -2.2], t0: T.khabar, count: 80, speed: 3.4, gravity: 2, life: 1.0, color: '#ffb0b8', mote: 0.06, intensity: 2.6, dir: [0, 0.3, 1], cone: 2, seed: 4 }));
  // floating phones around the lens (hook)
  const phTex = world.drawnTexture(140, 270, (g, w, h) => { g.fillStyle = '#14141c'; rr(g, 0, 0, w, h, 20); g.fill(); g.fillStyle = '#3a0c18'; rr(g, 8, 10, w - 16, h - 20, 14); g.fill(); g.fillStyle = '#ffffff'; rr(g, 14, 40, w - 28, 54, 10); g.fill(); g.fillStyle = RED; g.beginPath(); g.arc(32, 67, 12, 0, 7); g.fill(); txt(g, 'BADI KHABAR', 82, 62, 13, INKC); txt(g, 'abhi abhi', 82, 80, 10, '#8a8a9a', { weight: 700 }); });
  const flyPh = [[-1.7, 2.5, 0.6], [1.8, 2.2, 0.2], [-1.4, 6.0, -1.2], [1.5, 6.6, -1.6]].map(([x, y, z], i) => { const p = world.quad({ size: [0.7, 1.35], at: [x, y, z], rot: [0.2, (i % 2 ? -1 : 1) * 0.35, (i % 2 ? 1 : -1) * 0.2], material: world.flat({ map: phTex, transparent: true }) }); p.renderOrder = 7; set.add(p); return p; });
  // ------------- stopwatch + LIVE billboard (bees minute baad)
  const SW = new THREE.Group(); SW.position.set(-14, 4.6, -6); set.add(SW);
  SW.add(sign(3.0, 3.0, (g, w, h) => { g.fillStyle = '#0a0e1c'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = CYAN; g.stroke(); g.strokeStyle = '#bfe6ff'; for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r1 = w * (i % 5 ? 0.4 : 0.36); g.lineWidth = i % 5 ? 3 : 8; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * r1, h / 2 + Math.sin(a) * r1); g.lineTo(w / 2 + Math.cos(a) * w * 0.43, h / 2 + Math.sin(a) * w * 0.43); g.stroke(); } }, { px: 200, glowI: 0.4, order: 1 }));
  SW.add(world.box({ size: [0.36, 0.42, 0.12], at: [0, 1.66, 0], color: '#bfe6ff' }));
  const swHand = new THREE.Group(); swHand.position.z = 0.04; SW.add(swHand); swHand.add(world.box({ size: [0.07, 1.15, 0.02], at: [0, 0.52, 0], material: neon(ORG, 1.2), shadow: false }));
  const swRead = []; for (let m = 0; m <= 20; m += 1) { const q = sign(1.6, 0.52, (g, w, h) => { g.fillStyle = '#05080e'; rr(g, 0, 0, w, h, 24); g.fill(); txt(g, `${m} MIN`, w / 2, h * 0.55, h * 0.62, m === 20 ? GRN : '#ffffff'); }, { px: 220, at: [0, -0.62, 0.05], glowI: 0.55, order: 3 }); q.visible = false; SW.add(q); swRead.push(q); }
  const swTitle = pill(2.8, 0.42, 'KHABAR → REEL', { at: [-14, 6.75, -5.9], bg: INKC, fg: '#ffffff', rim: CYAN }); set.add(swTitle);
  set.add(halo(CYAN, 4, 0.22, [-14, 4.6, -6.2]));
  set.add(fx.burst({ at: [-14, 4.6, -5.6], t0: T.minute + 0.05, count: 70, speed: 3, gravity: 2, life: 0.9, color: '#c8ffe0', mote: 0.06, intensity: 2.6, dir: [0, 0.3, 1], cone: 1.4, seed: 31 }));
  // billboard phone with his LIVE reel
  const BB = new THREE.Group(); BB.position.set(-14, 4.4, -16); set.add(BB);
  BB.add(world.box({ size: [3.0, 5.4, 0.25], at: [0, 0, -0.14], color: '#111118' }));
  BB.add(neonFrame(2.9, 5.3, { color: MAG, intensity: 0.85 }));
  const cnts = ['0', '120', '2.4K', '18K', '61K'];
  const bbScr = cnts.map((c) => { const q = sign(2.65, 5.0, (g, w, h) => drawReel(g, w, h, { counter: c }), { px: 120, at: [0, 0, 0.02], glowI: 0.65, order: 1 }); q.visible = false; BB.add(q); return q; });
  BB.add(world.box({ size: [0.35, 4, 0.35], at: [0, -4.6, -0.3], color: '#1c1830' }));
  const livePill = pill(1.5, 0.5, '● LIVE', { at: [0, 3.05, 0.25], bg: RED, fg: '#ffffff', rim: '#ffd0d8' }); BB.add(livePill);
  const hearts = P.embers({ center: [-14, 3.5, -15.4], size: [2.2, 1.5, 0.5], count: 26, rise: 1.4, life: 1.6, color: '#ff4f8b', intensity: 2.2, mote: 0.09, seed: 5 }); set.add(hearts);
  set.add(P.confetti({ at: [-14, 7.2, -15.6], t0: T.live, count: 120, speed: 3.6, gravity: 2.6, life: 1.6, colors: [MAG, YEL, CYAN, '#ffffff'], seed: 7 }));
  // ------------- cubicle wall: everyone else still opening the timeline
  const CUB = new THREE.Group(); CUB.position.set(16, 0, -6); set.add(CUB);
  CUB.add(world.box({ size: [7, 6.4, 0.3], at: [0, 3.2, -0.9], color: '#20222e' }));
  const spinTex = world.drawnTexture(128, 128, drawSpinner);
  const spinners = [], bars = [];
  for (let c = 0; c < 3; c++) for (let rw = 0; rw < 3; rw++) {
    const x = -2.2 + c * 2.2, y = 0.3 + rw * 2.05;
    CUB.add(world.box({ size: [2.0, 0.08, 1.4], at: [x, y, -0.2], color: '#2c2f3c' }));
    CUB.add(world.box({ size: [0.06, 1.9, 1.4], at: [x - 1.0, y + 0.95, -0.2], color: '#2a2c38' }));
    const m = mini(['#6a6d78', '#7a7d88', '#5a5d68'][(c + rw) % 3], '#2a2a32'); m.scale.setScalar(0.85); m.position.set(x - 0.35, y + 0.04, 0.1); m.rotation.y = 0.5; CUB.add(m);
    const mon = world.box({ size: [0.75, 0.5, 0.05], at: [x + 0.4, y + 0.75, -0.3], color: '#14151c' }); CUB.add(mon);
    CUB.add(world.quad({ size: [0.68, 0.43], at: [x + 0.4, y + 0.75, -0.27], material: neon('#5a6070', 0.5) }));
    const sp = world.quad({ size: [0.26, 0.26], at: [x + 0.4, y + 0.82, -0.25], material: new THREE.MeshBasicMaterial({ map: spinTex, transparent: true, depthWrite: false, toneMapped: false }) }); sp.renderOrder = 4; CUB.add(sp); spinners.push(sp);
    const bar = world.box({ size: [0.5, 0.04, 0.01], at: [x + 0.4, y + 0.6, -0.245], material: neon('#9aa0b8', 0.8), shadow: false }); bar.geometry.translate(0.25, 0, 0); bar.position.x = x + 0.15; CUB.add(bar); bars.push(bar);
  }
  const opening = pill(2.6, 0.4, 'OPENING TIMELINE...', { at: [16, 5.75, -4.6], bg: '#2a2c38', fg: '#cfd4e6', rim: '#8a90a8' }); set.add(opening);
  set.add(world.ambient({ sky: '#8a86d8', ground: '#141026', intensity: 0.55 }));
  set.add(world.spot({ from: [3, 9, 6], to: [0, 4, -6], color: '#ffe6d8', intensity: 0.7, angle: 50, penumbra: 0.6, mapSize: 1024 }));
  set.add(world.spot({ from: [16, 8, 4], to: [16, 2.5, -6], color: '#cfd8ff', intensity: 1.0, angle: 45, penumbra: 0.7, mapSize: 512 }));
  set.add(world.spot({ from: [-14, 9, 2], to: [-14, 4, -10], color: '#ffd8f0', intensity: 0.6, angle: 45, penumbra: 0.7, mapSize: 512 }));
  const redPt = new THREE.PointLight(RED, 0, 14, 1.6); redPt.position.set(0, 5, -2); set.add(redPt);
  set.add(fx.dust({ center: [0, 4, -3], size: [10, 6, 6], count: 50, color: '#ffd8e0', mote: 0.025, intensity: 0.8 }));

  set.onUpdate((t) => {
    // windows cascade to red
    for (let i = 0; i < N; i++) { const d = winOrder[i]; const on = t > 0.05 + d && t < 1.5 + d * 0.3; cTmp.copy(cWarm[i % 3]); if (on) cTmp.copy(cRed).multiplyScalar(0.8 + 0.2 * Math.sin(t * 20 + i)); wins.setColorAt(i, cTmp); }
    wins.instanceColor.needsUpdate = true;
    redPt.intensity = t < 1.6 ? 6 * seg(t, 0.1, 0.6) : 0;
    const ns = t < 1.6 ? 1 + 1.2 * (1 - E.outCubic(seg(t, T.khabar, T.khabar + 0.18))) : 0; notif.visible = t > T.khabar && t < 1.6; if (notif.visible) notif.scale.setScalar(ns); notifHalo.visible = notif.visible;
    flyPh.forEach((p, i) => { setS(p, t < 1.6 ? pop(t, 0.05 + i * 0.1, 0.3) : 0); p.rotation.z = (i % 2 ? 1 : -1) * 0.2 + Math.sin(t * 3 + i) * 0.08; });
    // stopwatch
    const mm = t < T.bees ? 0 : Math.min(20, Math.floor(20 * seg(t, T.bees - 0.4, T.minute) + 1e-6));
    swRead.forEach((q, i) => { q.visible = i === mm; }); swHand.rotation.z = -(mm / 20) * Math.PI * 2 * 0.999;
    swRead[20].scale.setScalar(t > T.minute ? 1 + 0.3 * Math.exp(-(t - T.minute) * 6) : 1);
    setS(swTitle, t > 29.5 ? pop(t, T.khabar4, 0.3) : 0);
    // billboard
    const vi = t < T.reel2 ? 0 : Math.min(4, Math.floor(seg(t, T.reel2, T.reel2 + 1.1) * 4.99));
    bbScr.forEach((q, i) => { q.visible = i === vi; });
    setS(livePill, t > T.live ? pop(t, T.live, 0.25, 3) * (1 + 0.05 * Math.sin(t * 12)) : 0);
    hearts.object.visible = t > T.live;
    // cubicles
    spinners.forEach((s, i) => { s.rotation.z = -t * 5 - i; });
    bars.forEach((b, i) => { b.scale.x = 0.05 + 0.12 * ((t * 0.08 + i * 0.07) % 1); });
    setS(opening, t > 33.4 ? pop(t, T.timeline, 0.3) * (0.6 + 0.4 * flicker(t, 3, 4, 0.75)) : 0);
  });
  return set;
}

// ================================================================ SET: creator's room (the slow route)
function room() {
  const set = new Set3D({
    background: '#120a08', fog: { color: '#1c100a', density: 0.03 },
    grade: { vignette: 0.42, vignetteColor: '#080402', saturation: 1.08, contrast: 1.05 },
    bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, charTint: '#fff0e0',
  });
  const wallTex = world.plankTexture({ base: '#4a2e22', planks: 6, vertical: true, repeat: [3, 1] });
  set.add(world.box({ size: [7, 4.2, 0.2], at: [0, 2.1, -2.6], material: toon('#ffffff', { map: wallTex }) }));
  set.add(world.box({ size: [0.2, 4.2, 6], at: [-3.4, 2.1, 0.2], color: '#3a241a' }));
  set.add(world.quad({ size: [10, 10], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#2a1a14', { map: world.plankTexture({ base: '#3a2418', planks: 8, repeat: [3, 3] }) }) }));
  // window with night city
  set.add(world.box({ size: [0.12, 1.7, 1.5], at: [-3.28, 2.2, -0.8], color: '#1a1020' }));
  set.add(world.quad({ size: [1.3, 1.5], at: [-3.2, 2.2, -0.8], rot: [0, Math.PI / 2, 0], material: neon('#2a2a6a', 0.5) }));
  // wall clock (melts)
  const CLK = new THREE.Group(); CLK.position.set(2.3, 2.95, -2.45); set.add(CLK);
  const clkFace = new THREE.Group(); CLK.add(clkFace);
  const faceSign = sign(1.0, 1.0, (g, w, h) => { g.fillStyle = CREAM; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = INKC; g.stroke(); for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.fillStyle = INKC; g.beginPath(); g.arc(w / 2 + Math.cos(a) * w * 0.38, h / 2 + Math.sin(a) * w * 0.38, 6, 0, 7); g.fill(); } }, { px: 220, order: 1 });
  faceSign.geometry.translate(0, -0.5, 0); faceSign.position.y = 0.5; clkFace.add(faceSign);
  const hH = new THREE.Group(), hM = new THREE.Group(); hH.position.set(0, 0, 0.02); hM.position.set(0, 0, 0.025); CLK.add(hH); CLK.add(hM);
  hH.add(world.box({ size: [0.05, 0.24, 0.01], at: [0, 0.1, 0], color: INKC, shadow: false })); hM.add(world.box({ size: [0.035, 0.36, 0.01], at: [0, 0.16, 0], material: neon(RED, 1.0), shadow: false }));
  const drips = [-0.25, 0.05, 0.3].map((x, i) => { const d = new THREE.Mesh(new THREE.CapsuleGeometry(0.045 - i * 0.008, 0.3, 4, 8), toon(CREAM)); d.geometry.translate(0, -0.18, 0); d.position.set(x, -0.42, 0.01); CLK.add(d); return d; });
  const clkHalo = halo('#ffcf8a', 2.2, 0.15, [2.3, 2.95, -2.55]); set.add(clkHalo);
  // wall screen (edit timeline / thumbnail)
  const SCR = new THREE.Group(); SCR.position.set(0.5, 2.3, -2.45); set.add(SCR);
  SCR.add(world.box({ size: [2.1, 1.3, 0.08], at: [0, 0, -0.03], color: '#0c0c12' }));
  const scrBase = world.quad({ size: [1.98, 1.18], at: [0, 0, 0.02], material: neon('#141a2a', 0.6) }); SCR.add(scrBase);
  const tlBlocks = [[-0.7, '#5b3fd6'], [-0.25, '#c42838'], [0.15, '#c9a21a'], [0.55, '#2b8fa6']].map(([x, c], i) => { const b = world.box({ size: [0.38, 0.22, 0.02], at: [x, -0.32, 0.04], material: neon(c, 0.8), shadow: false }); SCR.add(b); b.userData.x = x; return b; });
  const playhead = world.box({ size: [0.02, 0.5, 0.02], at: [-0.9, -0.25, 0.05], material: neon('#ffffff', 1.0), shadow: false }); SCR.add(playhead);
  const editLbl = pill(0.9, 0.22, 'EDITING...', { at: [-0.45, 0.4, 0.06], bg: '#2a1a4a', fg: '#ffffff', rim: '#9a7cff' }); SCR.add(editLbl);
  const thumbTex = world.drawnTexture(320, 180, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ff2d4a'); gr.addColorStop(1, '#ffd23a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); txt(g, 'SHOCKING?!', w * 0.62, h * 0.35, 34, '#ffffff', { stroke: INKC, sw: 8 }); g.fillStyle = '#f2d3b8'; g.beginPath(); g.arc(w * 0.22, h * 0.6, 44, 0, 7); g.fill(); g.fillStyle = INKC; g.beginPath(); g.ellipse(w * 0.22, h * 0.72, 16, 20, 0, 0, 7); g.fill(); });
  const thumb = world.quad({ size: [1.9, 1.07], at: [-0.95, 0, 0.05], material: world.flat({ map: thumbTex }) }); thumb.geometry.translate(0.95, 0, 0); thumb.renderOrder = 2; SCR.add(thumb);
  const thumbLbl = pill(1.1, 0.22, 'THUMBNAIL...', { at: [0.4, 0.42, 0.08], bg: '#4a2a08', fg: '#ffffff', rim: YEL }); SCR.add(thumbLbl);
  // corkboard + news card (ages & crumbles)
  set.add(world.box({ size: [1.5, 1.05, 0.06], at: [-1.3, 1.65, -2.47], color: '#a87a4a' }));
  const card = sign(1.05, 0.78, (g, w, h) => drawCard(g, w, h), { px: 220, at: [-1.3, 1.65, -2.4], order: 2 }); set.add(card);
  const cardOld = sign(1.05, 0.78, (g, w, h) => drawCard(g, w, h, { aged: 1 }), { px: 220, at: [-1.3, 1.65, -2.39], order: 3 }); set.add(cardOld);
  const pieces = []; { const rp = mulberry32(21); for (let i = 0; i < 10; i++) { const q = world.quad({ size: [0.2 + rp() * 0.12, 0.16 + rp() * 0.1], at: [-1.3 + (rp() - 0.5) * 0.9, 1.65 + (rp() - 0.5) * 0.6, -2.36], material: toon('#cbb27a') }); q.material.side = THREE.DoubleSide; q.userData.v = [(rp() - 0.5) * 0.8, rp() * 0.6, 0.3 + rp() * 0.5, (rp() - 0.5) * 8]; q.userData.p0 = q.position.clone(); set.add(q); pieces.push(q); } }
  set.add(fx.burst({ at: [-1.3, 1.65, -2.3], t0: T.hogi, count: 90, speed: 1.6, gravity: 2.2, life: 1.3, color: '#d8c090', mote: 0.04, intensity: 1.6, dir: [0, 0.2, 1], cone: 2, seed: 9 }));
  const puraniS = sign(1.0, 0.38, (g, w, h) => drawStamp(g, w, h, 'PURANI', '#d8a040'), { px: 220, at: [-1.15, 2.25, -2.2], rot: [0, 0.2, 0.12], order: 6 }); set.add(puraniS);
  // desk + script page + hourglass
  set.add(world.box({ size: [2.4, 0.08, 0.95], at: [0.2, 0.86, 0.75], color: '#6a4028' }));
  for (const [x, z] of [[-0.9, 0.35], [1.3, 0.35], [-0.9, 1.15], [1.3, 1.15]]) set.add(world.box({ size: [0.08, 0.86, 0.08], at: [x, 0.43, z], color: '#4a2a18' }));
  const page = sign(0.62, 0.8, (g, w, h) => { g.fillStyle = CREAM; g.fillRect(0, 0, w, h); txt(g, 'SCRIPT', w / 2, h * 0.1, h * 0.07, INKC); }, { px: 200, at: [-0.35, 0.905, 0.75], rot: [-Math.PI / 2, 0, 0.12], order: 1 }); set.add(page);
  const lines = []; for (let i = 0; i < 7; i++) { const l = world.box({ size: [0.46, 0.006, 0.025], at: [-0.35 - 0.23, 0.912, 0.55 + i * 0.07], material: toon('#3a3a5a'), shadow: false }); l.geometry.translate(0.23, 0, 0); set.add(l); lines.push(l); }
  const HG = new THREE.Group(); HG.position.set(0.75, 0.9, 0.75); set.add(HG);
  for (const y of [0, 0.86]) HG.add(world.box({ size: [0.5, 0.05, 0.5], at: [0, y, 0], color: '#5a3220' }));
  for (const [x, z] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) HG.add(world.box({ size: [0.03, 0.86, 0.03], at: [x, 0.43, z], color: '#7a4a2a' }));
  const glassM = new THREE.MeshBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.18, depthWrite: false });
  for (const s of [1, -1]) { const gc = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.4, 20, 1, true), glassM); gc.rotation.x = s > 0 ? Math.PI : 0; gc.position.y = s > 0 ? 0.63 : 0.23; gc.renderOrder = 5; HG.add(gc); }
  const sandTop = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.32, 20), toon('#ffcf6a')); sandTop.rotation.x = Math.PI; sandTop.geometry.translate(0, -0.16, 0); sandTop.position.y = 0.43 + 0.0; HG.add(sandTop);
  const sandBot = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.3, 20), toon('#ffcf6a')); sandBot.geometry.translate(0, 0.15, 0); sandBot.position.y = 0.04; HG.add(sandBot);
  const stream = world.box({ size: [0.015, 0.36, 0.015], at: [0, 0.24, 0], material: neon('#ffcf6a', 0.9), shadow: false }); HG.add(stream);
  ink(HG, 0.012);
  const hgHalo = halo('#ffcf6a', 1.6, 0.2, [0.75, 1.35, 0.75]); set.add(hgHalo);
  const umarPill = pill(0.95, 0.19, 'NEWS REEL KI UMAR', { at: [0.7, 2.2, 0.75], bg: INKC, fg: '#ffffff', rim: YEL }); set.add(umarPill);
  const ghantePill = pill(0.8, 0.22, 'KUCH GHANTE', { at: [0.7, 1.97, 0.8], bg: '#c9301a', fg: '#ffffff', rim: '#ffd0b0' }); set.add(ghantePill);
  // fiery opinion bubble
  const bub = sign(1.05, 0.95, drawBubble, { px: 220, at: [0.55, 2.2, 0.2], glowI: 0.35, order: 6 }); set.add(bub);
  const fire = P.embers({ center: [0.55, 2.0, 0.2], size: [1.0, 0.5, 0.3], count: 46, rise: 1.4, life: 1.0, color: '#ff8a1f', intensity: 2.4, mote: 0.05, seed: 2 }); set.add(fire);
  const bubHalo = halo(ORG, 2.2, 0.3, [0.55, 2.2, 0.1]); set.add(bubHalo);
  set.add(fx.burst({ at: [0.55, 2.2, 0.3], t0: T.strong, count: 60, speed: 2.6, gravity: 1.5, life: 0.8, color: '#ffc070', mote: 0.05, intensity: 2.6, dir: [0, 1, 0.4], cone: 2, seed: 3 }));
  const phoneNotif = sign(1.3, 0.36, (g, w, h) => drawNotif(g, w, h), { px: 220, at: [-0.5, 2.25, 0.3], glowI: 0.2, order: 6 }); set.add(phoneNotif);
  // lights
  set.add(world.ambient({ sky: '#ffc8a0', ground: '#2a1408', intensity: 0.5 }));
  set.add(world.spot({ from: [1.5, 3.8, 2.5], to: [0, 0.9, 0], color: '#ffd8a8', intensity: 1.0, angle: 45, penumbra: 0.6, mapSize: 1024 }));
  const lamp = new THREE.PointLight('#ffb060', 3, 6, 1.6); lamp.position.set(-0.9, 1.6, 1.0); set.add(lamp);
  const scrPt = new THREE.PointLight('#6a8aff', 2, 5, 1.6); scrPt.position.set(1.1, 2.2, -1.6); set.add(scrPt);
  set.add(P.lightCone({ at: [-2.9, 2.6, -0.8], dir: [1, -0.5, 0.3], length: 3, radius: 1.0, color: '#8aa0ff', opacity: 0.08, intensity: 1 }));
  set.add(fx.dust({ center: [0, 1.8, 0], size: [4, 2.5, 3], count: 50, color: '#ffe0b8', mote: 0.02, intensity: 0.7 }));

  set.onUpdate((t) => {
    // clock melts from 'par' to 'hoti'
    const m = E.inOutSine(seg(t, T.par, 13.4));
    clkFace.scale.set(1 - 0.18 * m, 1 + 0.55 * m, 1); clkFace.rotation.z = 0.12 * m;
    drips.forEach((d, i) => { const u = seg(t, T.par + 0.6 + i * 0.7, 13.4); d.visible = u > 0; d.scale.set(1, Math.max(0.01, u * (1.6 + i * 0.4)), 1); d.position.y = -0.42 - 0.55 * m; });
    const spin = t < T.par ? t * 0.3 : t * 0.3 + (t - T.par) ** 1.6 * 1.6; hM.rotation.z = -spin * 3; hH.rotation.z = -spin * 0.4;
    hH.position.y = hM.position.y = -0.2 * m;
    // screen: edit timeline then thumbnail
    const ed = t > 5.9 && t < 7.15;
    tlBlocks.forEach((b, i) => { b.visible = t < 7.15; const k = ed ? Math.sin((t - 6.0) * 6 + i * 1.7) : 0; b.position.x = b.userData.x + k * 0.12; b.position.y = -0.32 + (ed && i === Math.floor(t * 3) % 4 ? 0.1 : 0); });
    playhead.visible = t < 7.15; playhead.position.x = -0.9 + ((t * 0.5) % 1.8);
    setS(editLbl, t > T.edit - 0.05 && t < 7.15 ? pop(t, T.edit - 0.05, 0.25) : 0);
    thumb.visible = t > 7.1 && t < 8.3; thumb.scale.x = Math.max(0.001, E.outCubic(seg(t, T.thumbnail, 8.15)));
    setS(thumbLbl, t > T.thumbnail && t < 8.3 ? pop(t, T.thumbnail, 0.25) : 0);
    // script lines get written
    lines.forEach((l, i) => { const u = seg(t, T.script + i * 0.17, T.script + i * 0.17 + 0.16); l.visible = u > 0 && t < 6.0; l.scale.x = Math.max(0.01, u * (i === 6 ? 0.6 : 1)); });
    // news card ageing then crumbling
    const age = seg(t, T.khabar2, T.hogi);
    card.visible = t < T.hogi; cardOld.visible = t < T.hogi; cardOld.material.opacity = age; cardOld.material.transparent = true;
    card.rotation.z = t > T.chuki ? Math.sin(t * 40) * 0.03 : 0; cardOld.rotation.z = card.rotation.z;
    pieces.forEach((q) => { const a = t - T.hogi; q.visible = a > 0 && a < 1.4; if (q.visible) { const [vx, vy, vz, w] = q.userData.v; q.position.set(q.userData.p0.x + vx * a, q.userData.p0.y + vy * a - 2.2 * a * a, q.userData.p0.z + vz * a); q.rotation.set(w * a, w * a * 0.7, w * a * 0.4); } });
    puraniS.visible = t > T.purani && t < 10.35; if (puraniS.visible) puraniS.scale.setScalar(1 + 1.1 * (1 - E.outCubic(seg(t, T.purani, T.purani + 0.16))));
    // hourglass drains (news shelf life)
    const s = seg(t, T.news, 13.5);
    sandTop.scale.setScalar(Math.max(0.01, 1 - s)); sandBot.scale.set(1, Math.max(0.05, 0.15 + s * 0.85), 1); stream.visible = s > 0 && s < 1;
    setS(umarPill, t > 10.3 && t < 13.65 ? pop(t, T.umar - 0.1, 0.3) : 0);
    setS(ghantePill, t > 10.3 && t < 13.65 ? pop(t, T.ghante, 0.3, 3) : 0); hgHalo.visible = t > 10.3;
    // opinion bubble
    const bon = t > 1.3 && t < 4.05; setS(bub, bon ? pop(t, T.strong, 0.3, 3) * (1 + 0.05 * Math.sin(t * 16)) : 0);
    fire.object.visible = bon && t > T.strong; bubHalo.visible = bub.visible;
    setS(phoneNotif, t > 1.3 && t < T.strong ? pop(t, 1.35, 0.25) : 0);
    lamp.intensity = 2.6 + 0.4 * Math.sin(t * 2);
  });
  return set;
}

// ================================================================ SET: chai tapri (the fast route, morning)
function tapri() {
  const set = new Set3D({
    background: '#ffb878', fog: { color: '#f2a070', density: 0.028 },
    grade: { vignette: 0.3, vignetteColor: '#2a1008', saturation: 1.12, contrast: 1.04 },
    bloom: { strength: 0.6, radius: 0.5, threshold: 1.0 }, charTint: '#fff4e8',
  });
  set.add(world.sky({ top: '#5a8ad8', bottom: '#ffc890', clouds: 10, cloudColor: '#ffe8d8', radius: 160 }));
  set.add(world.quad({ size: [80, 80], at: [0, 0, -10], rot: [-Math.PI / 2, 0, 0], material: toon('#8a7468', { map: world.tileTexture({ base: '#8a7a6e', n: 8, repeat: [10, 10] }) }) }));
  // background shop row
  const shopCols = ['#d8584a', '#3aa0b8', '#e8b84a', '#7a5ad8', '#4ab878', '#e87a4a'];
  for (let i = 0; i < 7; i++) { const x = -9 + i * 3; set.add(world.box({ size: [2.9, 3.6, 2], at: [x, 1.8, -6.5], color: shopCols[i % 6] })); set.add(world.box({ size: [2.4, 1.8, 0.05], at: [x, 1.0, -5.48], color: '#5a5a66' })); for (let k = 0; k < 7; k++) set.add(world.box({ size: [2.4, 0.03, 0.06], at: [x, 0.2 + k * 0.25, -5.45], color: '#7a7a86', shadow: false })); set.add(world.box({ size: [2.6, 0.5, 0.06], at: [x, 2.3, -5.45], color: '#f4ead8' })); }
  // tapri: counter, canopy, posts
  const TP = new THREE.Group(); TP.position.set(0, 0, -1.6); set.add(TP);
  TP.add(world.box({ size: [2.8, 1.0, 0.9], at: [0, 0.5, 0], material: toon('#ffffff', { map: world.plankTexture({ base: '#8c4e1d', planks: 5, repeat: [2, 1] }) }) }));
  TP.add(world.box({ size: [2.9, 0.07, 1.0], at: [0, 1.03, 0], color: '#5a3220' }));
  for (const x of [-1.4, 1.4]) TP.add(world.box({ size: [0.09, 2.6, 0.09], at: [x, 1.3, 0.45], color: '#5a3a24' }));
  const canTex = world.drawnTexture(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#e83a3a' : '#fff0e0'; g.fillRect(i * w / 8, 0, w / 8, h); } });
  const canopy = world.quad({ size: [3.4, 1.4], at: [0, 2.7, 0.15], rot: [-1.15, 0, 0], material: toon('#ffffff', { map: canTex }) }); canopy.material.side = THREE.DoubleSide; TP.add(canopy);
  const scallop = sign(3.4, 0.22, (g, w, h) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#e83a3a' : '#fff0e0'; g.beginPath(); g.arc((i + 0.5) * w / 12, 0, w / 24, 0, Math.PI); g.fill(); } }, { px: 200, at: [0, 2.43, 0.78], order: 1 }); TP.add(scallop);
  const sign1 = sign(2.0, 0.42, (g, w, h) => { g.fillStyle = '#1a3a6a'; rr(g, 0, 0, w, h, 16); g.fill(); txt(g, 'CHAI • KADAK', w / 2, h / 2 + 2, h * 0.55, '#ffe8a0'); }, { px: 220, at: [0, 3.05, -0.3], order: 1 }); TP.add(sign1);
  // stove + kettle
  TP.add(world.box({ size: [0.5, 0.12, 0.4], at: [0.75, 1.12, 0.05], color: '#3a3a44' }));
  const flame = glowQuad(0.32, 0.12, '#4a8aff', 1.6, { at: [0.75, 1.21, 0.05], rot: [-Math.PI / 2, 0, 0] }); TP.add(flame);
  const KT = new THREE.Group(); KT.position.set(0.75, 1.2, 0.05); TP.add(KT);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.34, 20), toon('#9a9eaa')); pot.position.y = 0.17; KT.add(pot);
  const lid = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon('#aab0bc')); lid.position.y = 0.34; KT.add(lid);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.3, 8), toon('#c8ccd8')); spout.rotation.z = 1.0; spout.position.set(-0.27, 0.2, 0); KT.add(spout);
  KT.add(world.box({ size: [0.06, 0.04, 0.3], at: [0.24, 0.3, 0], color: '#2a2a34', shadow: false }));
  ink(KT, 0.012);
  const steam = P.embers({ center: [0.75, 1.75, -1.55], size: [0.35, 0.1, 0.35], count: 30, rise: 0.9, life: 1.6, color: '#ffffff', intensity: 0.9, mote: 0.09, seed: 11 }); set.add(steam);
  const pour = glowQuad(0.04, 0.55, TEA, 0.9, { at: [0.15, 1.42, -1.55], soft: false }); set.add(pour);
  // kulhads row + hanging packets + bulbs
  const kuls = []; for (let i = 0; i < 6; i++) { const k = kulhad(); k.position.set(-1.1 + i * 0.2, 1.07, 0.3); TP.add(k); kuls.push(k); }
  const pourKul = kulhad(); pourKul.position.set(0.15, 1.07, 0.1); TP.add(pourKul);
  for (let i = 0; i < 9; i++) { const pk = world.box({ size: [0.14, 0.22, 0.04], at: [-1.2 + i * 0.3, 2.1 - (i % 2) * 0.06, 0.6], color: ['#ff5a3a', '#3ab8e8', '#ffd23a', '#4ad88a'][i % 4], shadow: false }); TP.add(pk); }
  const bulbs = []; for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), neon('#ffe08a', 0.9)); b.position.set(-1.6 + i * 0.4, 2.4 + Math.sin(i * 0.9) * 0.04, 0.85); TP.add(b); bulbs.push(b); }
  // bench
  set.add(world.box({ size: [1.6, 0.08, 0.4], at: [-1.6, 0.45, 0.8], color: '#6a4028' }));
  for (const x of [-2.25, -0.95]) set.add(world.box({ size: [0.08, 0.45, 0.35], at: [x, 0.22, 0.8], color: '#4a2a18' }));
  // filler tags + pills
  const fill = [['HAAN TOH', T.haan, '#7a5ad8'], ['DEKHO', T.dekho, '#e8743a'], ['BASICALLY', T.basically, '#2a9ac8']].map(([s, t0, c], i) => { const q = pill(0.95, 0.26, s, { at: [0, 0, 0], bg: c, fg: '#ffffff', rim: '#ffffff' }); q.userData = { t0, i }; set.add(q); return q; });
  const chalega = pill(1.3, 0.3, 'SAB CHALEGA ✓', { at: [0.3, 2.4, 1.1], bg: GRN, fg: INKC, rim: '#e0ffe8' }); set.add(chalega);
  const raayPill = pill(1.1, 0.28, 'APNI RAAY', { at: [0.2, 2.4, 1.05], bg: INKC, fg: '#ffffff', rim: ORG }); set.add(raayPill);
  const arrow = sign(1.6, 0.4, (g, w, h) => { g.fillStyle = ORG; g.fillRect(10, h * 0.38, w * 0.72, h * 0.24); g.beginPath(); g.moveTo(w * 0.7, h * 0.12); g.lineTo(w - 8, h * 0.5); g.lineTo(w * 0.7, h * 0.88); g.closePath(); g.fill(); txt(g, 'SEEDHI', w * 0.36, h * 0.52, h * 0.22, INKC); }, { px: 220, at: [0.55, 2.0, 1.1], glowI: 0.2, order: 5 }); set.add(arrow);
  const chaiPill = pill(1.4, 0.28, 'JAISE CHAI PE', { at: [-0.1, 2.35, 0.2], bg: '#6a3a1a', fg: '#ffe8c0', rim: TEA }); set.add(chaiPill);
  const notif = sign(1.1, 0.31, (g, w, h) => drawNotif(g, w, h), { px: 220, at: [0.7, 2.15, 1.3], glowI: 0.15, order: 6 }); set.add(notif);
  set.add(fx.burst({ at: [0.7, 2.15, 1.4], t0: T.khabar3, count: 40, speed: 2.2, gravity: 2, life: 0.7, color: '#ffb0b8', mote: 0.04, intensity: 2.2, dir: [0, 0.5, 1], cone: 1.6, seed: 13 }));
  // CTA
  const keySign = neonText('REACT', { w: 3.0, h: 0.95, color: RED, at: [0, 3.75, -1.95], intensity: 1.05 }); set.add(keySign);
  const keyHalo = halo(RED, 5, 0.35, [0, 3.75, -2.1]); set.add(keyHalo);
  const saveIcon = sign(0.6, 0.75, drawSave, { px: 200, at: [0.85, 2.15, 1.3], glowI: 0.45, order: 6 }); set.add(saveIcon);
  set.add(fx.burst({ at: [0, 3.75, -1.6], t0: T.key, count: 90, speed: 3.2, gravity: 3.5, life: 1.1, color: '#ffc0c8', mote: 0.05, intensity: 2.6, dir: [0, 0.2, 1], cone: 1.4, seed: 41 }));
  set.add(P.confetti({ at: [0, 4.3, -1.3], t0: T.key + 0.08, count: 170, speed: 4, gravity: 2.5, life: 1.6, colors: [RED, YEL, CYAN, '#ffffff', ORG], seed: 9 }));
  // lights (morning sun from left)
  set.add(world.ambient({ sky: '#ffe0c0', ground: '#6a4030', intensity: 0.62 }));
  set.add(world.sun({ from: [-6, 8, 6], to: [0, 0, 0], color: '#ffe2b8', intensity: 0.75, area: 10, mapSize: 1024 }));
  const warm = new THREE.PointLight('#ffb060', 2.5, 6, 1.6); warm.position.set(0, 2.2, -0.6); set.add(warm);
  set.add(P.lightCone({ at: [-5, 7, 3], dir: [0.6, -1, -0.4], length: 8, radius: 2.4, color: '#ffe0b0', opacity: 0.08, intensity: 1 }));
  set.add(fx.dust({ center: [0, 1.8, 0.5], size: [5, 2.5, 3], count: 50, color: '#fff0d0', mote: 0.02, intensity: 0.7 }));

  set.onUpdate((t) => {
    flame.scale.set(1 + 0.15 * Math.sin(t * 30), 1, 1);
    // pouring chai (jaise chai pe)
    const pr = t > 17.75 && t < 19.4; KT.rotation.z = pr ? 0.55 * E.outCubic(seg(t, 17.75, 18.05)) : 0;
    pour.visible = pr && t > 18.0; pour.scale.y = 0.6 + 0.4 * Math.sin(t * 22) ** 2;
    const tea = pourKul.children[1]; tea.visible = t > 18.2;
    bulbs.forEach((b, i) => { b.material.color.setScalar(0.75 + 0.25 * flicker(t, i, 3, 0.9)); });
    // notification on the phone
    setS(notif, t > 13.6 && t < 15.85 ? pop(t, T.khabar3, 0.25, 3) * popOut(t, T.uthao) : 0);
    setS(raayPill, t > 15.85 && t < 17.8 ? pop(t, T.raay, 0.3) : 0);
    setS(arrow, t > 15.85 && t < 17.8 ? pop(t, T.seedhi, 0.28) : 0); arrow.position.x = 0.55 + (t > T.seedhi ? E.outCubic(seg(t, T.seedhi, T.seedhi + 0.4)) * 0.2 : 0);
    setS(chaiPill, t > 17.75 && t < 19.4 ? pop(t, T.jaise, 0.3) : 0);
    // filler tags fly out of the mouth and drift
    fill.forEach((q) => { const { t0, i } = q.userData; const a = t - t0; const on = a > 0 && t < 23.2; setS(q, on ? pop(t, t0, 0.25, 3) : 0); if (on) { const side = i % 2 ? 1 : -1; q.position.set(0.3 + side * (0.35 + a * 0.12), 2.15 + i * 0.3 + a * 0.08, 1.1); q.rotation.z = side * 0.12 + Math.sin(t * 5 + i) * 0.05; } });
    setS(chalega, t > 21.95 && t < 23.2 ? pop(t, T.sab, 0.3, 3) : 0);
    // CTA
    setS(saveIcon, t > T.save - 0.05 && t < T.comment + 0.3 ? E.outBack(seg(t, T.save - 0.05, T.save + 0.3), 2.5) * popOut(t, T.comment + 0.1) : 0); saveIcon.position.y = 2.15 + bob(t, 0.04, 0.7);
    keySign.visible = t > T.key && ignite(t, T.key, 0.22, 9) > 0; keySign.scale.setScalar(t > T.key ? 0.7 + 0.3 * E.outBack(seg(t, T.key, T.key + 0.3), 3) : 1);
    keyHalo.visible = keySign.visible; keyHalo.scale.setScalar(4.5 + Math.sin(t * 6) * 0.4);
    warm.intensity = 2.2 + 0.4 * Math.sin(t * 3);
  });
  return set;
}

// ================================================================ SET: ShifuCut space (+ the card wall)
function app() {
  const set = new Set3D({
    background: '#050b16', fog: { color: '#081428', density: 0.03 },
    grade: { vignette: 0.38, vignetteColor: '#02050c', saturation: 1.12, contrast: 1.05 },
    bloom: { strength: 0.8, radius: 0.5, threshold: 1.0 }, charTint: '#f2f6ff',
  });
  const grid = new THREE.GridHelper(120, 120, new THREE.Color(CYAN).multiplyScalar(0.9), new THREE.Color('#123a5a')); set.add(grid);
  set.add(world.quad({ size: [60, 60], at: [0, -0.01, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#0a1222') }));
  const logo = neonText('ShifuCut', { w: 2.8, h: 0.7, color: CYAN, at: [0, 4.1, -3.5], intensity: 1.05 }); set.add(logo);
  // portal ring
  const portal = new THREE.Group(); portal.position.set(-3.2, 1.6, -1.0); portal.rotation.y = Math.PI / 2.2; set.add(portal);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.07, 10, 48), neon(ORG, 1.1)); portal.add(ring);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.03, 8, 48), neon(CYAN, 1.0)); portal.add(ring2);
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.05, 40), new THREE.MeshBasicMaterial({ color: '#1a3a6a', transparent: true, opacity: 0.55, depthWrite: false })); portal.add(disc);
  set.add(halo(ORG, 3, 0.25, [-3.2, 1.6, -1.1]));
  // clip strip: blocks
  const defs = [['APNI', '#2b6fd6', 0], ['HAAN TOH', '#c42838', 1], ['RAAY', '#2b6fd6', 0], ['DEKHO', '#c42838', 1], ['TEZ LINE', '#d8a21a', 2], ['BASICALLY', '#c42838', 1], ['SEEDHI', '#2b6fd6', 0]];
  const blocks = defs.map(([s, c, k], i) => {
    const g = new THREE.Group(); set.add(g);
    g.add(world.box({ size: [0.78, 0.44, 0.16], at: [0, 0, 0], material: k === 2 ? neon(c, 0.85) : toon(c) }));
    g.add(sign(0.74, 0.26, (gg, w, h) => { txt(gg, s, w / 2, h / 2 + 2, fit(gg, s, h * 0.7, w * 0.92), '#ffffff'); }, { px: 220, at: [0, 0, 0.1], order: 3 }));
    ink(g, 0.014); g.userData = { k, i, x0: (i - 3) * 0.84 }; return g;
  });
  const laser = glowQuad(0.06, 2.4, RED, 1.6, { at: [0, 1.4, 0.05], soft: false }); set.add(laser);
  blocks.forEach((b, i) => { if (b.userData.k === 1) set.add(fx.burst({ at: [(i - 3) * 0.84, 1.4, 0.1], t0: T.kate + (i - 1) * 0.06, count: 40, speed: 2.6, gravity: 4, life: 0.7, color: '#ff9aa8', mote: 0.05, intensity: 2.4, dir: [0, 1, 0.4], cone: 1.3, seed: 70 + i })); });
  const hookPill = pill(1.2, 0.4, 'HOOK', { at: [0, 2.35, 0.3], bg: '#ffcf40', fg: INKC }); set.add(hookPill);
  set.add(fx.burst({ at: [-1.6, 1.4, 0.4], t0: T.hook, count: 70, speed: 3, gravity: 2, life: 0.9, color: '#ffe6a0', mote: 0.05, intensity: 2.8, dir: [0, 0.5, 1], cone: 1.4, seed: 21 }));
  const caps = ['Meri', 'seedhi', 'raay!'].map((s, i) => { const q = pill(0.95, 0.3, s, { at: [-0.9 + i * 0.95, 0.75, 0.4], bg: ['#2a2a3a', '#5a4208', '#0a4a5a'][i], fg: ['#ffffff', YEL, CYAN][i], rim: ['#ffffff', YEL, CYAN][i] }); set.add(q); return q; });
  // card wall (khabar sabke paas same)
  const W = new THREE.Group(); W.position.set(0, 0, -14); set.add(W); W.visible = false;
  const greyTex = world.drawnTexture(256, 340, (g, w, h) => drawCard(g, w, h));
  const cards = []; for (let c = 0; c < 5; c++) for (let rw = 0; rw < 3; rw++) { if (c === 2 && rw === 1) continue; const q = world.quad({ size: [1.0, 1.33], at: [-2.4 + c * 1.2, 0.8 + rw * 1.5, 0], material: world.flat({ map: greyTex }) }); W.add(q); cards.push(q); }
  const mine = new THREE.Group(); mine.position.set(0, 2.3, 0.02); W.add(mine);
  const mineGrey = world.quad({ size: [1.0, 1.33], material: world.flat({ map: greyTex }) }); mine.add(mineGrey);
  const mineCol = sign(1.0, 1.33, (g, w, h) => drawCard(g, w, h, { color: true }), { px: 256, at: [0, 0, 0.01], glowI: 0.45, order: 3 }); mine.add(mineCol);
  const mineHalo = halo(MAG, 2.4, 0.3, [0, 2.3, -13.9]); set.add(mineHalo);
  const sameS = sign(1.9, 0.62, (g, w, h) => drawStamp(g, w, h, 'SAME', '#aab0c8'), { px: 220, at: [0, 4.6, -13.5], rot: [0, 0, -0.08], order: 6 }); set.add(sameS);
  const sirfPill = pill(2.3, 0.42, 'SIRF TUMHARI', { at: [0, 4.1, -12.6], bg: MAG, fg: '#ffffff', rim: '#ffd0f0' }); set.add(sirfPill);
  const sparkle = P.embers({ center: [0, 2.6, -13.2], size: [1.4, 1.4, 0.4], count: 30, rise: 0.6, life: 1.0, color: '#ffe680', intensity: 2.2, mote: 0.05, seed: 17 }); set.add(sparkle);
  set.add(fx.burst({ at: [0, 2.5, -13.0], t0: T.raay2, count: 80, speed: 3, gravity: 1.5, life: 1.0, color: '#ffd0f0', mote: 0.05, intensity: 2.6, dir: [0, 0.3, 1], cone: 2, seed: 33 }));
  set.add(fx.dust({ center: [0, 1.6, -4], size: [9, 3, 14], count: 60, color: '#cfe6ff', mote: 0.02, intensity: 0.8 }));
  // lights
  set.add(world.ambient({ sky: '#9fb8e8', ground: '#0c1428', intensity: 0.6 }));
  set.add(world.spot({ from: [0.5, 5.5, 3], to: [0, 1.0, 0], color: '#e8f4ff', intensity: 0.9, angle: 40, penumbra: 0.6, mapSize: 1024 }));
  set.add(world.spot({ from: [0, 6, -9], to: [0, 2, -14], color: '#e8f0ff', intensity: 0.7, angle: 45, penumbra: 0.6, mapSize: 512 }));
  const cPt = new THREE.PointLight(CYAN, 3, 9, 1.6); cPt.position.set(-2.5, 2, 1.5); set.add(cPt);
  const oPt = new THREE.PointLight(ORG, 2.5, 9, 1.6); oPt.position.set(2.5, 1.5, 1.5); set.add(oPt);

  set.onUpdate((t) => {
    grid.position.x = -(t * 0.6) % 1;
    ring.rotation.z = t * 1.5; ring2.rotation.z = -t * 2.2; disc.material.opacity = 0.45 + 0.15 * Math.sin(t * 5);
    // strip: flies in from the portal (23.4 - 24.6), sits at y 1.4
    const fin = E.outCubic(seg(t, T.shifu, T.daalo + 0.5));
    const cutT = T.kate;
    const hookU = E.inOutCubic(seg(t, T.tez + 0.2, T.hook + 0.15));
    let goodIdx = 0;
    blocks.forEach((b) => {
      const { k, i, x0 } = b.userData;
      b.visible = t > T.shifu && t < 29.7;
      let x = lerp(-3.2, x0, fin), y = 1.4, z = lerp(-1.0, 0, fin), rz = 0, s = fin < 1 ? Math.max(0.05, fin) : 1;
      if (k === 1) { const a = t - (cutT + (i - 1) * 0.06); if (a > 0) { s = Math.max(0.001, 1 - a * 3); y += a * 1.2 - a * a * 6; rz = a * 6; } }
      else {
        // survivors close the gaps after the cut, gold one leaps to the front
        const order = k === 2 ? 0 : 1 + goodIdx++;
        const closed = -1.3 + order * 0.85;
        const cu = E.outCubic(seg(t, cutT + 0.3, cutT + 0.6));
        x = lerp(x, k === 2 ? x : closed, cu);
        if (k === 2) { x = lerp(x, -1.3, hookU); y = 1.4 + Math.sin(hookU * Math.PI) * 0.9; b.scale.setScalar(1 + 0.25 * hookU + (t > T.tez ? 0.06 * Math.sin(t * 14) : 0)); }
        else if (hookU > 0) x = lerp(x, -0.45 + (order - 1) * 0.85, hookU);
      }
      b.position.set(x, y, z); b.rotation.z = rz; if (k !== 2) b.scale.setScalar(s);
    });
    laser.visible = t > T.fillers && t < cutT + 0.25; laser.position.x = -1.5 + ((t - T.fillers) * 9) % 5;
    hookPill.visible = t > T.hook; setS(hookPill, t > T.hook && t < 29.7 ? pop(t, T.hook, 0.3, 3) : 0); hookPill.position.x = -1.3;
    caps.forEach((q, i) => { const t0 = T.captions + i * 0.18; const u = t > t0 ? E.outElastic(seg(t, t0, t0 + 0.5)) : 0; q.visible = t > t0 && t < 29.7; q.position.y = 0.75 + (1 - u) * 1.5; });
    // card wall
    const wallOn = t > 36.0; W.visible = wallOn; logo.visible = !wallOn;
    cards.forEach((c, i) => { c.material.color.setScalar(t > T.raay2 ? 0.45 : 1); c.position.z = Math.sin(t * 2 + i) * 0.02; });
    const lift = E.outBack(seg(t, T.raay2, T.raay2 + 0.6), 1.6);
    mineCol.visible = t > T.raay2; mineCol.material.opacity = 1; mineGrey.visible = t < T.raay2 + 0.05;
    mine.position.set(0, 2.3 + lift * 0.75, 0.02 + lift * 1.6); mine.rotation.y = t > T.raay2 ? Math.sin((t - T.raay2) * 3) * 0.12 * Math.exp(-(t - T.raay2)) + (1 - E.outCubic(seg(t, T.raay2, T.raay2 + 0.4))) * Math.PI * 2 : 0;
    mine.scale.setScalar(1 + lift * 0.3); mineHalo.visible = t > T.raay2; mineHalo.position.z = -13.9 + lift * 1.6; mineHalo.position.y = 2.3 + lift * 0.75;
    sameS.visible = wallOn && t > T.same && t < T.raay2; if (sameS.visible) sameS.scale.setScalar(1 + 1.1 * (1 - E.outCubic(seg(t, T.same, T.same + 0.16))));
    setS(sirfPill, t > T.sirf ? pop(t, T.sirf, 0.3, 3) : 0);
    sparkle.object.visible = t > T.raay2;
    cPt.intensity = 3 + Math.sin(t * 2.4); oPt.intensity = 2.2 + Math.cos(t * 2.4);
  });
  return set;
}

// ---------------------------------------------------------------- gear (worn every frame; see _pro README)
const GEAR = {};
const gear = (on = {}) => (ctx) => {
  P.wear(ctx.cast.me, 'R', GEAR.p ??= phone());
  GEAR.p.visible = !!on.p;
  if (ctx.cast.chaiwala) { P.wear(ctx.cast.chaiwala, 'R', GEAR.k ??= kulhad()); GEAR.k.visible = !!on.k; }
};
const NONE = gear(), PH = gear({ p: 1 }), PHK = gear({ p: 1, k: 1 });
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const SELFIE = ['holdUp', { headTurn: -6 }];

export default defineVideo({
  cast: {
    me: { size: 0.5, body: { color: '#2b8fa6', pattern: 'plain', width: 0.66 }, hair: { style: 'bowl', color: '#20161a' }, expr: 'neutral' },
    chaiwala: { size: 0.5, body: { color: '#e8d8b8', pattern: 'apron', accent: '#8a5a2a' }, hair: { style: 'cap', color: '#3a2418' }, expr: 'happy' },
  },
  sets: { city, room, tapri, app },

  shots: [
    // ---- A. HOOK: the whole city lights up with one notification
    cut({ id: 'hook', set: 'city', start: 0,
      camera: [{ t: 0, pos: [0.2, 2.2, 6.4], look: [0, 4.6, -4], fov: 60, push: 0.14, arc: 1.4 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.khabar, 0.16, 0.2], [T.aayi, 0.08, 0.16]], hits: [T.khabar], hitAmp: 0.06, shake: 0.006 })),
    }),
    // ---- B. strong opinion (his room)
    cut({ id: 'opinion', set: 'room', start: 1.3,
      camera: [{ t: 1.2, pos: [0.25, 1.75, 3.9], look: [0.15, 1.75, 0], fov: 50, push: 0.12, arc: -1.2 }],
      update: P.chain(PH, P.camFx({ punch: [[T.strong, 0.16, 0.2], [T.opinion, 0.08, 0.16]], hits: [T.strong], hitAmp: 0.05 })),
      actors: { me: { at: [0, 0, 0], face: 0, track: [{ t: 1.2, pose: 'holdOut', expr: 'surprised' }, { t: T.strong - 0.1, pose: ['point', { lean: -4 }], expr: 'furious' }, { t: T.opinion, pose: ['hips', { headNod: -6 }], expr: 'angry' }], talk: [[2.5, 3.8]] } },
    }),
    // ---- C. THE SLOW ROUTE: script -> edit -> thumbnail while the clock melts
    cut({ id: 'script', set: 'room', start: 4.0,
      camera: [{ t: 3.9, pos: [-0.6, 2.0, 2.6], look: [-0.45, 1.1, 0.4], fov: 52, push: 0.06, arc: 1.2 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.script, 0.08, 0.15]], dutch: -3 })),
      actors: { me: { at: [-0.2, 0, 0], face: 0, track: P.loop({ t0: 3.9, t1: 6.1, poses: [['holdLow', { headNod: 18 }], ['holdLow', { headNod: 22, lean: 4 }]], every: 4, expr: 'worried' }) } },
    }),
    cut({ id: 'edit', set: 'room', start: 6.0,
      camera: [{ t: 5.9, pos: [1.3, 2.45, 1.4], look: [1.3, 2.55, -2.45], fov: 56, push: 0.06, arc: -1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.edit, 0.08, 0.15]], dutch: 4 })),
      actors: { me: { at: [0.05, 0, 0.3], face: 160, track: [{ t: 5.9, pose: ['pointFwd', { headTilt: -6 }], expr: 'worried' }] } },
    }),
    cut({ id: 'thumb', set: 'room', start: 7.1,
      camera: [{ t: 7.0, pos: [1.1, 2.45, 1.2], look: [1.1, 2.5, -2.45], fov: 54, push: 0.07, arc: 1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.banaoge, 0.08, 0.15]] })),
    }),
    // ---- D. the news ages and crumbles
    cut({ id: 'purani', set: 'room', start: 8.2,
      camera: [{ t: 8.1, pos: [-0.9, 1.9, 0.9], look: [-1.3, 1.85, -2.45], fov: 54, push: 0.1, arc: -1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.purani, 0.12, 0.18]], hits: [T.hogi], hitAmp: 0.04, zoom: [[T.chuki, T.hogi + 0.4, 1.2]] })),
    }),
    // ---- E. hourglass: a news reel lives a few hours
    cut({ id: 'umar', set: 'room', start: 10.3,
      camera: [{ t: 10.2, pos: [0.85, 1.75, 3.7], look: [0.6, 1.7, 0.6], fov: 50, push: 0.08, arc: 1.4 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.umar, 0.08, 0.15], [T.ghante, 0.12, 0.18]], hits: [T.ghante], hitAmp: 0.03 })),
      actors: { me: { at: [-0.35, 0, -0.1], face: 15, track: [{ t: 10.2, pose: 'think', expr: 'worried' }, { t: T.hoti, pose: ['shrug', { headNod: 10 }], expr: 'sad' }] } },
    }),
    // ---- F. THE FAST ROUTE: at the chai tapri
    cut({ id: 'padhte', set: 'tapri', start: 13.6,
      camera: [{ t: 13.5, pos: [1.6, 1.55, 4.2], look: [0.35, 1.5, 1.0], fov: 52, push: 0.08, arc: -1.2 }],
      update: P.chain(PHK, P.camFx({ punch: [[T.khabar3, 0.12, 0.18], [T.uthao, 0.12, 0.18]], hits: [T.khabar3], hitAmp: 0.03 })),
      actors: {
        me: { at: [0.35, 0, 1.2], face: 20, track: [{ t: 13.5, pose: ['holdOut', { headNod: 14 }], expr: 'neutral' }, { t: T.khabar3, pose: ['holdOut', { headNod: 14 }], expr: 'surprised' }, ...P.anticipate(T.uthao, SELFIE, { expr: 'excited' })] },
        chaiwala: { at: [0.2, 0, -2.0], face: 0, track: [{ t: 13.5, pose: 'idle', expr: 'happy' }] },
      },
    }),
    cut({ id: 'raay', set: 'tapri', start: 15.85,
      camera: [{ t: 15.8, pos: [-0.3, 1.65, 4.7], look: [0.3, 1.85, 1.2], fov: 52, push: 0.08, arc: 1.0 }],
      update: P.chain(PH, P.camFx({ punch: [[T.raay, 0.1, 0.16], [T.seedhi, 0.14, 0.18]], hits: [T.seedhi], hitAmp: 0.03, shake: 0.006 })),
      actors: { me: { at: [0.3, 0, 1.2], face: -15, track: [{ t: 15.8, pose: SELFIE, expr: 'excited' }, { t: T.seedhi, pose: ['pointFwd', { lean: 6 }], expr: 'angry' }], talk: [[15.9, 17.7]] } },
    }),
    cut({ id: 'chai', set: 'tapri', start: 17.75,
      camera: [{ t: 17.7, pos: [0.2, 1.75, 2.0], look: [0.35, 1.35, -1.5], fov: 54, push: 0.06, arc: -1.0 }],
      update: P.chain(gear({ k: 1 }), P.camFx({ punch: [[T.chai, 0.1, 0.16]] })),
      actors: {
        me: { at: [0.9, 0, 0.6], face: -35, track: [{ t: 17.7, pose: SELFIE, expr: 'happy' }], talk: [[17.8, 19.2]] },
        chaiwala: { at: [-0.25, 0, -2.0], face: 15, track: [{ t: 17.7, pose: 'holdOut', expr: 'happy' }] },
      },
    }),
    cut({ id: 'fillers', set: 'tapri', start: 19.4,
      camera: [{ t: 19.3, pos: [0.3, 1.8, 4.8], look: [0.3, 2.0, 1.2], fov: 54, push: 0.08, arc: 1.4 }],
      update: P.chain(PH, P.camFx({ punch: [[T.haan, 0.06, 0.12], [T.dekho, 0.06, 0.12], [T.basically, 0.1, 0.15]], hits: [T.haan, T.dekho, T.basically], hitAmp: 0.02 })),
      actors: { me: { at: [0.3, 0, 1.3], face: 0, track: [{ t: 19.3, pose: SELFIE, expr: 'happy' }, { t: T.dekho, pose: ['shrug', { headTilt: 8 }], expr: 'excited' }, { t: 20.9, pose: SELFIE, expr: 'smug' }], talk: [[19.4, 21.9]] } },
    }),
    cut({ id: 'chalega', set: 'tapri', start: 21.95,
      camera: [{ t: 21.9, pos: [-0.9, 1.4, 4.3], look: [0.3, 1.9, 1.2], fov: 52, push: 0.08, arc: -1.0 }],
      update: P.chain(PH, P.camFx({ punch: [[T.sab, 0.12, 0.18]], hits: [T.sab], hitAmp: 0.03 })),
      actors: { me: { at: [0.3, 0, 1.3], face: -10, track: [{ t: 21.9, pose: SELFIE, expr: 'happy' }, { t: T.chalega, pose: ['cheer', { headNod: -6 }], expr: 'excited' }] } },
    }),
    // ---- G. SHIFUCUT
    cut({ id: 'portal', set: 'app', start: 23.2,
      camera: [{ t: 23.1, pos: [-0.9, 1.7, 5.4], look: [-1.0, 1.45, -0.4], fov: 56, push: 0.06, arc: 1.4 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.shifu, 0.12, 0.18]], hits: [T.shifu], hitAmp: 0.04 })),
    }),
    cut({ id: 'cut', set: 'app', start: 24.85,
      camera: [{ t: 24.8, pos: [-0.2, 1.6, 7.4], look: [-0.2, 1.45, 0], fov: 56, push: 0.05, arc: -1.6 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.kate, 0.14, 0.18]], hits: [T.kate], hitAmp: 0.06, shake: 0.006 })),
    }),
    cut({ id: 'hook2', set: 'app', start: 25.85,
      camera: [{ t: 25.8, pos: [-0.75, 1.65, 7.2], look: [-0.8, 1.6, 0], fov: 56, push: 0.06, arc: 1.6 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.tez, 0.12, 0.18], [T.hook, 0.16, 0.2]], hits: [T.hook], hitAmp: 0.06, zoom: [[T.tez, T.tez + 0.4, 1.15]] })),
    }),
    cut({ id: 'caps', set: 'app', start: 28.35,
      camera: [{ t: 28.3, pos: [-0.6, 1.5, 6.8], look: [-0.55, 1.3, 0], fov: 54, push: 0.05, arc: -1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.captions, 0.08, 0.15], [T.lage, 0.06, 0.12]] })),
    }),
    // ---- H. 20 MIN LATER: his reel is LIVE
    cut({ id: 'twenty', set: 'city', start: 29.6,
      camera: [{ t: 29.5, pos: [-14, 4.0, 1.6], look: [-14, 4.9, -6], fov: 56, push: 0.08, arc: 1.2 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.bees, 0.08, 0.15], [T.minute, 0.14, 0.2]], hits: [T.minute], hitAmp: 0.04 })),
    }),
    cut({ id: 'live', set: 'city', start: 31.5,
      camera: [{ t: 31.4, pos: [-12.6, 2.4, -7.6], look: [-14, 4.6, -16], fov: 56, push: 0.08, arc: -1.2 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.live, 0.16, 0.2]], hits: [T.live], hitAmp: 0.05 })),
    }),
    // ---- I. everyone else still opening the timeline
    cut({ id: 'baaki', set: 'city', start: 33.3,
      camera: [{ t: 33.2, pos: [16.8, 3.4, 1.0], look: [16, 3.1, -6], fov: 56, push: 0.05, arc: -1.6 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.timeline, 0.06, 0.15]] })),
    }),
    // ---- J. same news for everyone, opinion only yours
    cut({ id: 'same', set: 'app', start: 36.05,
      camera: [{ t: 36.0, pos: [0.4, 2.6, -6.0], look: [0, 2.6, -14], fov: 56, push: 0.06, arc: 1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.same, 0.12, 0.18]], hits: [T.same], hitAmp: 0.03 })),
    }),
    cut({ id: 'raay2', set: 'app', start: 38.25,
      camera: [{ t: 38.2, pos: [-0.5, 2.55, -7.8], look: [0, 2.65, -13], fov: 54, push: 0.1, arc: -1.2 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.raay2, 0.16, 0.2], [T.tumhari3, 0.08, 0.15]], hits: [T.raay2], hitAmp: 0.05 })),
    }),
    // ---- K. CTA at the tapri
    shot({ id: 'save', set: 'tapri', start: 40.1,
      camera: [{ t: 40.0, pos: [0.5, 1.8, 4.6], look: [0.4, 1.9, 0.5], fov: 54, push: 0.06, arc: -1.0 }],
      update: P.chain(PHK, P.camFx({ hits: [T.save + 0.25], hitAmp: 0.02 })),
      actors: {
        me: { at: [0.1, 0, 1.2], face: 10, track: [{ t: 40.0, pose: SELFIE, expr: 'happy' }, { t: T.save, pose: 'pointUp', expr: 'excited' }] },
        chaiwala: { at: [0.2, 0, -2.0], face: 0, track: [{ t: 40.0, pose: 'holdOut', expr: 'happy' }] },
      },
    }),
    cut({ id: 'key', set: 'tapri', start: 42.45,
      camera: [{ t: 42.4, pos: [0.2, 1.8, 5.2], look: [0, 3.0, -1.6], fov: 58, push: 0.05, arc: 0.8 },
        { t: T.key - 0.05, frames: 12, pos: [0.1, 2.4, 4.2], look: [0, 3.5, -1.8], fov: 58, push: 0.05, arc: 1.0, ease: 'outCubic' }],
      update: P.chain(PH, P.camFx({ hits: [T.key + 0.1], hitAmp: 0.05 })),
      actors: {
        me: { at: [0.1, 0, 1.2], face: 0, track: [{ t: 42.4, pose: SELFIE, expr: 'happy' }, ...P.react('cheer', T.key, { dur: 0.9 })] },
        chaiwala: { at: [0.2, 0, -2.0], face: 0, track: [{ t: 42.4, pose: 'idle', expr: 'happy' }, ...P.react('cheer', T.key + 0.1, { dur: 0.8 })] },
      },
    }),
  ],

  fx: [
    fx.flash({ t: T.khabar, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffc0c8' }),
    fx.flash({ t: T.strong, frames: 3, strength: 0.25, bloom: 0.45, color: '#ffd8a0' }),
    fx.flash({ t: T.hogi, frames: 2, strength: 0.2, bloom: 0.3, color: '#fff0d0' }),
    fx.flash({ t: T.shifu, frames: 3, strength: 0.25, bloom: 0.45, color: '#d0f0ff' }),
    fx.flash({ t: T.hook, frames: 3, strength: 0.3, bloom: 0.5, color: '#fff0c0' }),
    fx.flash({ t: T.minute, frames: 3, strength: 0.25, bloom: 0.45, color: '#d0ffe0' }),
    fx.flash({ t: T.live, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffd0e8' }),
    fx.flash({ t: T.raay2, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffe0f0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.35, bloom: 0.6, color: '#ffd0d8' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 4.0, gainDb: -5 }, { t: 13.6, gainDb: -1 }, { t: 23.2, gainDb: 0 }, { t: 33.3, gainDb: -4 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      { t: T.khabar, file: 'audio/bell.wav', peakDb: -12 },
      { t: T.khabar + 0.02, file: 'audio/boom.wav', peakDb: -14 },
      { t: 1.3, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.strong, file: 'audio/hit.wav', peakDb: -15 },
      { t: 4.0, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.edit, file: 'audio/click.wav', peakDb: -20 },
      { t: T.thumbnail, file: 'audio/click.wav', peakDb: -20 },
      { t: T.purani, file: 'audio/thud.wav', peakDb: -14 },
      { t: T.hogi, file: 'audio/poof.wav', peakDb: -16 },
      { t: T.ghante, file: 'audio/fail.wav', peakDb: -18 },
      { t: 13.6, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.khabar3, file: 'audio/bubble.wav', peakDb: -16 },
      { t: T.uthao, file: 'audio/shutter.wav', peakDb: -16 },
      { t: T.seedhi, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.haan, file: 'audio/pop.wav', peakDb: -20 }, { t: T.dekho, file: 'audio/pop.wav', peakDb: -20 }, { t: T.basically, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.sab, file: 'audio/ding.wav', peakDb: -18 },
      { t: 23.2, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.shifu, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.kate, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.kate + 0.08, file: 'audio/punch.wav', peakDb: -18 },
      { t: T.hook, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -20 }, { t: T.lage, file: 'audio/pop.wav', peakDb: -20 },
      { t: 29.6, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.minute, file: 'audio/ding.wav', peakDb: -14 },
      { t: T.live, file: 'audio/boom.wav', peakDb: -14 },
      { t: T.live + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: 33.3, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.same, file: 'audio/thud.wav', peakDb: -16 },
      { t: T.raay2, file: 'audio/sparkle.wav', peakDb: -14 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
