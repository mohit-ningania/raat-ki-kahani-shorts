// "Brand deal ki deadline, raat gyaarah baje..." (keyword DEADLINE). Voiceover: ElevenLabs Rudra, 50.3 s.
// Thriller / race against the clock. Shared helpers in ../_pro/pro.js (see ../_pro/README.md).
//   node engine/render.mjs videos/deadline
import { defineVideo, Set3D, world, fx, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, win, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, ink, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json, ElevenLabs)
const T = {
  brand: 0.0, deadline: 0.72, raat: 1.68, gyaarah: 2.16, baje: 2.48,
  aur: 3.4, reel: 3.6, edit: 4.64, nahi: 4.96, hui: 5.2,
  bees: 6.0, raw: 6.8, footage: 7.16,
  har: 8.08, take: 8.32, matlab: 9.12, basically: 9.8, wo: 10.76, na: 11.28,
  editor: 12.08, phone: 12.64, sw: 13.12, off: 13.4,
  ghadi: 14.32, chal: 14.64, das1: 15.76, pachaas: 16.4,
  agar: 17.44, gayi: 18.88, deal: 19.68, cancel: 20.08,
  aakhri: 21.2, koshish: 21.6,
  poori: 22.56, shifu: 23.44, mein: 24.04,
  fillers: 24.64, kate: 25.12, atki: 25.84, lines: 26.4, gayab: 26.96,
  sabse: 27.84, dumdaar: 28.32, line: 28.88, uthke: 29.24, hook: 29.6, bani: 29.88,
  captions: 30.56, lage: 31.04, brandW: 31.68, naam: 32.16, bold: 32.48,
  das2: 33.36, chhappan: 34.08, exportW: 34.96, upload: 35.92,
  das3: 36.8, unsath: 37.44, sent: 38.4, ek: 39.36, minute: 39.68, bacha: 39.96,
  aur2: 41.04, seekha: 42.16, darr: 43.16, deadline2: 43.44, nahi2: 44.08, editing: 44.88, lagna: 45.44, tha: 46.08,
  yeh: 46.8, save: 47.36, comment: 48.44, key: 49.28, end: 50.3,
};

const RED = '#ff2b3b', AMB = '#ffb03a', BLU = '#3aa8ff', CYAN = '#20e3ff', YEL = '#ffe14a', GRN = '#2fe07a', INKC = '#141428';

// story clock: minutes past 10 pm. Hits 10:50, 10:56, 10:59 exactly on the spoken words.
const clockMin = (t) => (t < T.das1 ? 48 + 2 * (t / T.das1)
  : t < T.das2 ? 50 + 6 * seg(t, T.das1, T.das2)
    : t < T.das3 ? 56 + 3 * seg(t, T.das2, T.das3)
      : 59 + 0.6 * seg(t, T.das3, T.end));
// colour shift: red panic -> calm blue after "Sent"
const calm = (t) => E.inOutCubic(seg(t, T.sent, T.sent + 1.1));
// heartbeat (camera punches + low thuds) in the tense stretch
const HB = []; for (let t = 14.3; t < 21.0; t += 0.72) HB.push(+t.toFixed(2));
const HB2 = []; for (let t = 36.75; t < 38.35; t += 0.42) HB2.push(+t.toFixed(2));
const tension = (t) => (t < T.sent ? 0.003 + 0.016 * clamp01(t / 37.5) : 0.002);

// ---------------------------------------------------------------- 2D drawings
function drawDigits(g, w, h, s, color = RED) {
  g.fillStyle = '#0b0507'; rr(g, 0, 0, w, h, h * 0.16); g.fill();
  g.strokeStyle = '#3a1418'; g.lineWidth = 8; rr(g, 4, 4, w - 8, h - 8, h * 0.14); g.stroke();
  g.shadowColor = color; g.shadowBlur = 30; txt(g, s, w / 2, h * 0.54, fit(g, s, h * 0.72, w * 0.86), color); g.shadowBlur = 0;
}
function drawGlitch(g, w, h, s, { bg = 'rgba(20,6,12,0.92)', fg = '#ffffff', rim = YEL } = {}) {
  g.fillStyle = bg; rr(g, 6, 6, w - 12, h - 12, h * 0.22); g.fill(); g.lineWidth = 7; g.strokeStyle = rim; g.stroke();
  const size = fit(g, s, h * 0.5, w * 0.82);
  txt(g, s, w / 2 - 7, h / 2 + 2, size, 'rgba(255,40,70,0.9)');
  txt(g, s, w / 2 + 7, h / 2 - 2, size, 'rgba(40,230,255,0.9)');
  txt(g, s, w / 2, h / 2, size, fg);
  g.fillStyle = 'rgba(255,255,255,0.35)'; const r = mulberry32(s.length * 13);
  for (let i = 0; i < 5; i++) g.fillRect(r() * w * 0.8, r() * h, w * (0.1 + r() * 0.3), 4);
}
function drawFace(g, cx, cy, R, mood = 'talk') {
  g.lineWidth = R * 0.08; g.strokeStyle = INKC;
  g.fillStyle = '#2b6f86'; rr(g, cx - R * 1.15, cy + R * 0.8, R * 2.3, R * 1.5, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = '#fbf5ea'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#20161a'; g.beginPath(); g.arc(cx, cy - R * 0.08, R * 1.03, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.08, R * 0.1, 0, 7); g.fill(); }
  g.beginPath(); if (mood === 'talk') g.ellipse(cx, cy + R * 0.42, R * 0.22, R * 0.16, 0, 0, 7); else g.ellipse(cx, cy + R * 0.42, R * 0.3, R * 0.08, 0, 0, 7); g.fill();
}
function drawTimeline(g, w, h, { empty = false } = {}) {
  g.fillStyle = '#101018'; g.fillRect(0, 0, w, h);
  // preview window
  g.fillStyle = '#1c1c2a'; g.fillRect(w * 0.22, h * 0.06, w * 0.56, h * 0.5);
  if (!empty) { const gr = g.createLinearGradient(0, h * 0.06, 0, h * 0.56); gr.addColorStop(0, '#3a2a50'); gr.addColorStop(1, '#16121e'); g.fillStyle = gr; g.fillRect(w * 0.22, h * 0.06, w * 0.56, h * 0.5); drawFace(g, w * 0.5, h * 0.3, h * 0.11); }
  else { txt(g, 'NO EDIT', w * 0.5, h * 0.31, h * 0.1, '#55556a'); }
  // tracks
  for (let k = 0; k < 2; k++) { g.fillStyle = '#1a1a26'; g.fillRect(w * 0.04, h * (0.66 + k * 0.15), w * 0.92, h * 0.11); }
  if (!empty) {
    const r = mulberry32(3);
    for (let x = w * 0.05; x < w * 0.94;) { const bw = w * (0.04 + r() * 0.08); g.fillStyle = r() < 0.3 ? '#c9a21a' : '#5b3fd6'; g.fillRect(x, h * 0.67, bw - 3, h * 0.09); x += bw; }
    g.strokeStyle = '#8de0ff'; g.lineWidth = 2; g.beginPath(); for (let x = w * 0.05; x < w * 0.95; x += 5) { const a = 4 + Math.abs(Math.sin(x * 0.07) * Math.sin(x * 0.013)) * h * 0.05; g.moveTo(x, h * 0.865 - a); g.lineTo(x, h * 0.865 + a); } g.stroke();
  }
  g.fillStyle = RED; g.fillRect(w * (empty ? 0.05 : 0.31), h * 0.62, 3, h * 0.34);
  txt(g, empty ? 'EDIT  0%' : 'RAW  20:00', w * 0.12, h * 0.6, h * 0.05, empty ? RED : '#ffffff', { align: 'left' });
}
function drawFilm(g, w, h) {
  g.fillStyle = '#121016'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8e4ee';
  for (let i = 0; i < 8; i++) { g.fillRect(i * 64 + 14, 8, 30, 14); g.fillRect(i * 64 + 14, h - 22, 30, 14); }
  for (let i = 0; i < 2; i++) { g.save(); g.translate(i * 256 + 12, 32); const gr = g.createLinearGradient(0, 0, 0, 96); gr.addColorStop(0, '#3a2a50'); gr.addColorStop(1, '#1a1220'); g.fillStyle = gr; g.fillRect(0, 0, 232, 96); drawFace(g, 116, 46, 26, i ? 'talk' : 'flat'); g.restore(); }
}

// ---------------------------------------------------------------- SET: creator room at night (red alarm -> calm blue)
function room() {
  const set = new Set3D({
    background: '#0c0608', fog: { color: '#120709', density: 0.03 },
    grade: { vignette: 0.42, vignetteColor: '#080204', saturation: 1.08, contrast: 1.06, tint: '#ffffff' },
    bloom: { strength: 0.8, radius: 0.55, threshold: 1.0 }, charTint: '#fff2ec',
  });
  set.add(world.room({ w: 6, h: 3.4, d: 6, wall: { map: world.paintedTexture({ base: '#3a2a34', count: 240, seed: 12 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#2a1e1c', planks: 5 }), tile: 2.2 }, ceiling: { color: '#1c1418' }, open: ['front'] }));
  const wallGlow = glowQuad(5.8, 3.2, RED, 0.22, { at: [0, 1.7, -2.94] }); set.add(wallGlow);
  // --- wall clock (back wall, behind the creator) + digital readout
  const CK = [0.95, 2.4, -2.93];
  const clock = new THREE.Group(); clock.position.set(...CK); set.add(clock);
  clock.add(sign(1.2, 1.2, (g, w, h) => {
    g.fillStyle = '#cfc4b2'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill();
    g.lineWidth = w * 0.05; g.strokeStyle = '#2a1418'; g.stroke();
    g.strokeStyle = '#2a1418'; for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r1 = w * (i % 5 ? 0.41 : 0.37); g.lineWidth = i % 5 ? 3 : 9; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * r1, h / 2 + Math.sin(a) * r1); g.lineTo(w / 2 + Math.cos(a) * w * 0.44, h / 2 + Math.sin(a) * w * 0.44); g.stroke(); }
    [['12', 0], ['3', 1], ['6', 2], ['9', 3]].forEach(([s, k]) => { const a = -Math.PI / 2 + k * Math.PI / 2; txt(g, s, w / 2 + Math.cos(a) * w * 0.29, h / 2 + Math.sin(a) * w * 0.29 + 4, w * 0.1, '#2a1418'); });
  }, { px: 256, order: 1 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.045, 10, 48), toon('#2a1a20')); clock.add(ring);
  const hand = (len, wd, color, z, I = 0) => { const p = new THREE.Group(); p.position.z = z; const m = world.box({ size: [wd, len, 0.02], at: [0, len / 2 - 0.05, 0], material: I ? neon(color, I) : toon(color), shadow: false }); p.add(m); clock.add(p); return p; };
  const hH = hand(0.3, 0.06, '#2a1418', 0.02), mH = hand(0.45, 0.04, '#2a1418', 0.03), sH = hand(0.5, 0.018, RED, 0.04, 1.4);
  clock.add(new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), toon('#2a1418')).translateZ(0.05));
  const clockHalo = halo(RED, 2.0, 0.18, [CK[0], CK[1], CK[2] + 0.05]); set.add(clockHalo);
  const RD = [CK[0], 1.52, -2.92];
  set.add(world.box({ size: [1.15, 0.46, 0.06], at: [RD[0], RD[1], -2.96], color: '#140a0c' }));
  const readouts = {};
  for (let m = 48; m <= 59; m++) { const q = sign(1.05, 0.38, (g, w, h) => drawDigits(g, w, h, `10:${m}`), { px: 300, at: RD, glowI: 0.9, order: 2 }); q.visible = false; set.add(q); readouts[m] = q; }
  const readoutsB = {}; [59].forEach((m) => { const q = sign(1.05, 0.38, (g, w, h) => drawDigits(g, w, h, `10:${m}`, '#7fd0ff'), { px: 300, at: RD, glowI: 0.9, order: 2 }); q.visible = false; set.add(q); readoutsB[m] = q; });
  // --- contract on the wall (left) + CANCEL stamp
  const CT = [-1.55, 1.75, -2.92];
  set.add(sign(1.1, 1.4, (g, w, h) => {
    g.fillStyle = '#f2ead8'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9bfa8'; g.fillRect(0, 0, w, h * 0.16);
    txt(g, 'BRAND DEAL', w / 2, h * 0.09, h * 0.075, INKC);
    g.fillStyle = '#9a8f7a'; for (let i = 0; i < 7; i++) g.fillRect(w * 0.1, h * (0.24 + i * 0.07), w * (0.5 + (i % 3) * 0.12), 6);
    rr(g, w * 0.1, h * 0.76, w * 0.8, h * 0.1, 14); g.fillStyle = INKC; g.fill(); txt(g, 'DEADLINE  11:00 PM', w / 2, h * 0.81, h * 0.045, YEL);
  }, { px: 220, at: CT, order: 1 }));
  set.add(world.box({ size: [0.06, 0.06, 0.04], at: [CT[0], CT[1] + 0.68, -2.9], material: neon(RED, 1.2), shadow: false }));
  const stamp = sign(1.25, 0.5, (g, w, h) => { g.strokeStyle = RED; g.lineWidth = 14; rr(g, 10, 10, w - 20, h - 20, 16); g.stroke(); txt(g, 'CANCEL', w / 2, h / 2 + 4, h * 0.5, RED); }, { px: 260, at: [CT[0], CT[1] + 0.05, -2.86], rot: [0, 0, 0.22], order: 4 });
  set.add(stamp);
  // --- neon DEADLINE (payoff), above the contract
  const keySign = neonText('DEADLINE', { w: 2.0, h: 0.52, color: BLU, at: [-1.2, 2.95, -2.91], intensity: 1.15 }); set.add(keySign);
  const keyHalo = halo(BLU, 4.5, 0.45, [-1.2, 2.95, -2.95]); set.add(keyHalo);
  // --- window (left wall): night city, moonlight later
  set.add(sign(1.6, 1.15, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#060818'); gr.addColorStop(1, '#2a1830'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8e4ff'; g.beginPath(); g.arc(w * 0.78, h * 0.2, h * 0.08, 0, 7); g.fill();
    const r = mulberry32(8); for (let i = 0; i < 10; i++) { const bw = w * 0.1, bh = h * (0.25 + r() * 0.4), x = i * w * 0.1; g.fillStyle = '#0e0a1a'; g.fillRect(x, h - bh, bw - 4, bh); g.fillStyle = r() < 0.5 ? '#ffcf6a' : '#7fd0ff'; for (let k = 0; k < 4; k++) if (r() < 0.6) g.fillRect(x + bw * 0.3, h - bh + 12 + k * bh * 0.2, bw * 0.25, 8); }
    g.lineWidth = 16; g.strokeStyle = '#2a2026'; g.strokeRect(0, 0, w, h); g.fillStyle = '#2a2026'; g.fillRect(w / 2 - 6, 0, 12, h);
  }, { px: 220, at: [-2.93, 1.95, 0.7], rot: [0, Math.PI / 2, 0], glowI: 0.55 }));
  // --- desk, monitor (faces the creator), keyboard, phone, mug
  set.add(world.box({ size: [2.0, 0.06, 0.8], at: [-0.1, 0.74, 1.0], color: '#241a1c' }));
  for (const x of [-1.0, 0.8]) set.add(world.box({ size: [0.06, 0.72, 0.6], at: [x, 0.36, 1.0], color: '#140e10' }));
  const MON = new THREE.Group(); MON.position.set(-0.45, 1.27, 1.18); MON.rotation.y = Math.PI; set.add(MON);
  MON.add(world.box({ size: [1.15, 0.7, 0.05], at: [0, 0, 0.02], color: '#0c0a0e' }));
  MON.add(world.box({ size: [0.08, 0.5, 0.08], at: [0, -0.5, 0.08], color: '#0c0a0e' }));
  const scrEmpty = sign(1.06, 0.62, (g, w, h) => drawTimeline(g, w, h, { empty: true }), { px: 340, at: [0, 0, 0.048], glowI: 1.0, order: 1 }); MON.add(scrEmpty);
  const scrRaw = sign(1.06, 0.62, (g, w, h) => drawTimeline(g, w, h), { px: 340, at: [0, 0, 0.048], glowI: 0.75, order: 1 }); MON.add(scrRaw);
  const monX = sign(0.5, 0.5, (g, w, h) => { g.lineCap = 'round'; g.strokeStyle = INKC; g.lineWidth = w * 0.2; g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke(); g.strokeStyle = RED; g.lineWidth = w * 0.13; g.stroke(); }, { px: 200, at: [0, 0.02, 0.06], order: 3 });
  MON.add(monX);
  const monGlow = halo('#8fb8ff', 1.6, 0.25, [-0.45, 1.27, 1.05]); set.add(monGlow);
  set.add(world.box({ size: [0.7, 0.03, 0.2], at: [-0.35, 0.785, 0.65], color: '#1a1416' }));
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.14, 14), toon('#e8e0d0')); mug.position.set(-1.0, 0.84, 0.85); set.add(mug);
  // phone lying on the desk, screen up
  const PH = new THREE.Group(); PH.position.set(0.5, 0.78, 0.82); PH.rotation.set(-Math.PI / 2, 0, 0.25); set.add(PH);
  PH.add(world.box({ size: [0.26, 0.48, 0.025], at: [0, 0, -0.012], color: '#0c0c10', shadow: false }));
  const phCall = sign(0.23, 0.44, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1e2a3a'); gr.addColorStop(1, '#0c1018'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#8fa8c8'; g.beginPath(); g.arc(w / 2, h * 0.3, w * 0.2, 0, 7); g.fill(); txt(g, 'E', w / 2, h * 0.31, w * 0.2, '#1e2a3a');
    txt(g, 'EDITOR', w / 2, h * 0.5, w * 0.12, '#ffffff'); txt(g, 'calling...', w / 2, h * 0.58, w * 0.08, '#a8c0e0', { weight: 700 });
    g.fillStyle = '#ff3b4a'; g.beginPath(); g.arc(w / 2, h * 0.84, w * 0.11, 0, 7); g.fill();
  }, { px: 900, at: [0, 0, 0.002], glowI: 0.8, order: 2 }); PH.add(phCall);
  const phOff = sign(0.23, 0.44, (g, w, h) => {
    g.fillStyle = '#12060a'; g.fillRect(0, 0, w, h); txt(g, 'EDITOR', w / 2, h * 0.3, w * 0.12, '#ffffff');
    rr(g, w * 0.08, h * 0.42, w * 0.84, h * 0.16, 16); g.fillStyle = RED; g.fill(); txt(g, 'SWITCHED', w / 2, h * 0.475, w * 0.1, '#ffffff'); txt(g, 'OFF', w / 2, h * 0.535, w * 0.1, '#ffffff');
    txt(g, 'try again later', w / 2, h * 0.7, w * 0.07, '#ff9aa4', { weight: 700 });
  }, { px: 900, at: [0, 0, 0.002], glowI: 0.8, order: 2 }); PH.add(phOff);
  const phHalo = halo('#7fb0ff', 0.7, 0.5, [0.5, 0.8, 0.82]); set.add(phHalo);
  set.add(fx.burst({ at: [0.5, 0.85, 0.82], t0: T.off, count: 30, speed: 1.6, gravity: 2, life: 0.7, color: '#ff8a94', mote: 0.02, intensity: 1.6, dir: [0, 1, 0], cone: 1, seed: 7 }));
  // chair
  const chair = new THREE.Group(); chair.position.set(0, 0, -0.12); set.add(chair);
  chair.add(world.box({ size: [0.62, 0.1, 0.58], at: [0, 0.37, 0], color: '#18121a' }));
  chair.add(world.box({ size: [0.6, 0.95, 0.12], at: [0, 0.9, -0.32], color: '#18121a' }));
  chair.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), toon('#18121a')).translateY(0.17));
  // --- alarm beacon (back-right corner): red dome + rotating beam
  const BC = [2.55, 3.05, -2.55];
  set.add(world.box({ size: [0.3, 0.12, 0.3], at: [BC[0], BC[1] - 0.12, BC[2]], color: '#1a1214' }));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), neon(RED, 2.2)); dome.position.set(BC[0], BC[1] - 0.06, BC[2]); set.add(dome);
  const domeHalo = halo(RED, 1.4, 0.7, BC); set.add(domeHalo);
  const beamPivot = new THREE.Group(); beamPivot.position.set(...BC); set.add(beamPivot);
  const beamFx = fx.lightCone({ at: [0, 0, 0], dir: [-Math.cos(0.35), -Math.sin(0.35), 0], length: 5.5, radius: 1.3, color: '#ff3040', opacity: 0.32, intensity: 1.2 });
  const beam = beamFx.object; beamPivot.add(beam);
  const redPt = new THREE.PointLight('#ff2a35', 8, 9, 1.4); redPt.position.set(1.5, 2.6, -1.2); set.add(redPt);
  const sweepLight = new THREE.SpotLight('#ff2030', 30, 10, 0.5, 0.6, 1.5); sweepLight.position.set(...BC); set.add(sweepLight); set.add(sweepLight.target);
  // --- overlays: hook stamp, RAW filmstrip, glitch filler tags, sweat, ? etc
  const hookStamp = sign(1.3, 0.45, (g, w, h) => { g.fillStyle = 'rgba(20,4,8,0.92)'; rr(g, 6, 6, w - 12, h - 12, 18); g.fill(); g.strokeStyle = RED; g.lineWidth = 12; rr(g, 12, 12, w - 24, h - 24, 14); g.stroke(); txt(g, 'DEADLINE  11:00', w / 2, h / 2 + 3, fit(g, 'DEADLINE  11:00', h * 0.44, w * 0.84), RED); }, { px: 260, at: [CK[0] - 0.02, CK[1] - 0.35, CK[2] + 0.2], rot: [0, 0, -0.12], order: 5 });
  set.add(hookStamp);
  set.add(fx.burst({ at: [CK[0], CK[1] - 0.15, CK[2] + 0.6], t0: T.deadline, count: 60, speed: 2.6, gravity: 4, life: 0.8, color: '#ffb0a0', mote: 0.03, intensity: 2.2, dir: [0, 0.2, 1], cone: 1.1, seed: 3 }));
  const filmTex = world.drawnTexture(512, 160, drawFilm, { repeat: [6, 1] });
  const film = world.quad({ size: [3.6, 0.42], at: [-0.25, 2.05, 0.55], material: world.glow({ map: filmTex, color: '#ffffff', intensity: 0.75 }) }); film.renderOrder = 2; set.add(film);
  const rawPill = pill(1.15, 0.3, 'RAW  20:00', { at: [-0.25, 2.48, 0.6], bg: RED, rim: '#ffd0d0' }); set.add(rawPill);
  const TAGS = [['MATLAB', T.matlab, [-0.85, 1.55, 0.95]], ['BASICALLY', T.basically, [-0.05, 1.68, 0.95]], ['WO KYA HAI NA', T.wo, [-0.5, 1.88, 0.92]]];
  const tags = TAGS.map(([s, t0, at]) => { const q = sign(s.length > 9 ? 0.95 : 0.7, 0.24, (g, w, h) => drawGlitch(g, w, h, s), { px: 360, at, rot: [0, Math.PI, 0], glowI: 0.5, order: 5 }); set.add(q); return { q, t0, at }; });
  const headTag = sign(1.0, 0.3, (g, w, h) => drawGlitch(g, w, h, 'WO KYA HAI NA...'), { px: 360, at: [0.05, 1.82, 0.2], glowI: 0.5, order: 5 }); set.add(headTag);
  const sweat = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 10), neon('#9fe0ff', 1.0)); sweat.scale.set(1, 1.5, 1); set.add(sweat);
  const sweat2 = sweat.clone(); set.add(sweat2);
  const exhale = fx.burst({ at: [0.05, 1.25, 0.3], t0: T.ek - 0.25, count: 40, speed: 0.9, gravity: -0.3, life: 1.4, color: '#dfefff', mote: 0.04, intensity: 1.0, dir: [0, 0.3, 1], cone: 0.5, seed: 21 }); set.add(exhale);
  const minPill = pill(0.95, 0.25, '1 MINUTE BACHA', { at: [0.05, 1.82, 0.1], bg: '#103a6a', fg: '#ffffff', rim: '#9fd8ff' }); set.add(minPill);
  const darrPill = pill(0.7, 0.28, 'DARR?', { at: [-0.25, 2.5, -2.4], bg: INKC, fg: '#ffffff', rim: '#9fd8ff' }); set.add(darrPill);
  const dlPill = pill(1.05, 0.28, 'DEADLINE', { at: [-0.55, 2.05, -2.35], bg: '#1a2a4a', fg: '#ffffff', rim: '#9fd8ff' }); set.add(dlPill);
  const dlX = sign(0.9, 0.36, (g, w, h) => { g.lineCap = 'round'; g.strokeStyle = RED; g.lineWidth = 16; g.beginPath(); g.moveTo(10, h * 0.6); g.lineTo(w - 10, h * 0.4); g.stroke(); }, { px: 200, at: [-0.55, 2.05, -2.33], order: 6 }); set.add(dlX);
  const edPill = pill(1.15, 0.34, '! EDITING !', { at: [-0.2, 1.6, -2.3], bg: RED, fg: '#ffffff', rim: '#ffd0d0' }); set.add(edPill);
  const saveIcon = sign(0.55, 0.7, (g, w, h) => { g.shadowColor = BLU; g.shadowBlur = 24; g.fillStyle = '#7fd0ff'; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill(); g.shadowBlur = 0; txt(g, 'SAVE', w / 2, h * 0.4, h * 0.14, INKC); }, { px: 200, at: [0.1, 1.85, -2.5], glowI: 0.7, order: 5 });
  set.add(saveIcon);
  set.add(fx.burst({ at: [-1.2, 2.95, -2.8], t0: T.key, count: 70, speed: 2.6, gravity: 4, life: 1.1, color: '#bfe6ff', mote: 0.035, intensity: 2.6, dir: [0, 0, 1], cone: 1.2, seed: 41 }));
  set.add(P.confetti({ at: [-0.6, 3.0, -2.2], t0: T.key + 0.08, count: 120, speed: 3, gravity: 2.5, life: 1.8, colors: [BLU, '#ffffff', CYAN, YEL], size: 0.05, seed: 9 }));
  set.add(fx.dust({ center: [0, 1.8, -0.6], size: [5, 2.4, 4], count: 50, color: '#ffd8d0', mote: 0.018, intensity: 0.9 }));
  // lights
  const amb = world.ambient({ sky: '#a8707a', ground: '#2a1418', intensity: 0.42 }); set.add(amb);
  set.add(world.spot({ from: [-0.45, 1.35, 1.3], to: [0, 1.2, 0], color: '#a8c8ff', intensity: 0.35, angle: 55, penumbra: 0.7, mapSize: 1024 }));
  const moon = new THREE.DirectionalLight('#7fb4ff', 0); moon.position.set(-4, 3, 1); set.add(moon);
  const CA = new THREE.Color(), CB = new THREE.Color(), CC = new THREE.Color();
  set.onUpdate((t) => {
    const c = calm(t);
    // red -> blue room
    set.scene.background.set('#0c0608').lerp(CA.set('#050a14'), c);
    set.scene.fog.color.set('#120709').lerp(CA.set('#07101c'), c);
    amb.color.set('#a8707a').lerp(CA.set('#7f9cd0'), c); amb.groundColor.set('#2a1418').lerp(CA.set('#141c30'), c);
    wallGlow.material.color.set(RED).lerp(CA.set(BLU), c).multiplyScalar(0.18 * (t < T.sent ? 0.7 + 0.3 * Math.sin(t * 8) : 0.8));
    const pulse = 0.55 + 0.45 * Math.max(0, Math.sin(t * Math.PI * 2 * (t > T.das3 ? 2.4 : 1.4)));
    redPt.intensity = (1 - c) * (5 + 6 * pulse * clamp01(t / 20 + 0.3));
    moon.intensity = c * 1.6;
    // beacon sweep
    const sweep = t * 3.2; beamPivot.rotation.y = sweep; sweepLight.target.position.set(BC[0] + Math.cos(sweep) * -4, 0.5, BC[2] + Math.sin(sweep) * 4);
    sweepLight.intensity = (1 - c) * 30; beam.visible = c < 0.95; dome.visible = c < 0.95; domeHalo.visible = dome.visible; domeHalo.scale.setScalar(1.2 + 0.5 * pulse);
    // clock
    const mins = clockMin(t), secs = t * 2;
    sH.rotation.z = -Math.floor(secs) * (Math.PI / 30) - E.outBack(secs % 1 < 0.25 ? (secs % 1) / 0.25 : 1, 3) * (Math.PI / 30) + Math.PI / 30;
    mH.rotation.z = -(mins / 60) * Math.PI * 2; hH.rotation.z = -((10 + mins / 60) / 12) * Math.PI * 2;
    clockHalo.material.color.set(RED).lerp(CA.set(BLU), c);
    const mi = Math.min(59, Math.floor(mins + 1e-6));
    for (const k in readouts) readouts[k].visible = +k === mi && c < 0.5;
    readoutsB[59].visible = c >= 0.5;
    const rq = readouts[mi]; if (rq) { const slam = [T.das1, T.das2, T.das3].find((x) => t >= x && t < x + 0.35); rq.scale.setScalar(slam ? 1 + 0.25 * (1 - E.outCubic(seg(t, slam, slam + 0.35))) : 1); rq.visible = rq.visible && (t < T.das3 || t > T.das3 + 1.6 || flicker(t, 5, 10, 0.75) === 1); }
    // hook stamp
    setS(hookStamp, t < 1.7 ? pop(t, T.deadline - 0.05, 0.22, 3) : 0); hookStamp.position.z = CK[2] + 0.2 + (t > T.deadline ? 0 : 0.4);
    // monitor
    scrEmpty.visible = t < 5.9; scrRaw.visible = !scrEmpty.visible;
    setS(monX, t > T.nahi && t < 5.95 ? pop(t, T.nahi, 0.22, 3) : 0);
    // filmstrip unspools over the desk
    const fu = E.outCubic(seg(t, T.bees - 0.1, T.bees + 0.7)); film.visible = t > 5.8 && t < 8.1; film.scale.x = Math.max(0.01, fu); filmTex.offset.x = -t * 0.6; film.position.y = 2.05 + bob(t, 0.03, 0.8);
    setS(rawPill, t > 5.8 && t < 8.1 ? pop(t, T.raw, 0.3) : 0);
    // glitch filler tags at the monitor
    tags.forEach(({ q, t0, at }, i) => { const on = t > t0 - 0.05 && t < 10.75; const j = hash(Math.floor(t * 14), 30 + i); setS(q, on ? pop(t, t0, 0.18, 3) * (j < 0.12 ? 1.08 : 1) : 0); q.position.set(at[0] + (j < 0.2 ? (j - 0.1) * 0.25 : 0), at[1], at[2]); q.visible = q.visible && flicker(t, 60 + i, 16, 0.9) === 1; });
    setS(headTag, t > 10.6 && t < 12.0 ? pop(t, T.wo + 0.05, 0.2, 3) : 0); headTag.position.x = 0.05 + (hash(Math.floor(t * 14), 77) < 0.2 ? 0.05 : 0);
    // phone
    phCall.visible = t < T.off; phOff.visible = !phCall.visible; phHalo.visible = t < T.sent; phHalo.material.color.set(t < T.off ? '#7fb0ff' : RED); phHalo.scale.setScalar(t < T.off ? 0.6 + 0.2 * Math.sin(t * 9) : 0.7);
    PH.position.x = 0.5 + (t > T.editor && t < T.off ? Math.sin(t * 70) * 0.006 : 0);
    // contract stamp
    stamp.visible = t > T.cancel && t < 38.6; if (stamp.visible) { const u = seg(t, T.cancel, T.cancel + 0.18); stamp.scale.setScalar(1 + 1.4 * (1 - E.outCubic(u))); stamp.position.z = -2.86 + (1 - u) * 0.6; }
    // sweat drops (17.4 - 21)
    const sd = (s, t0) => { const a = t - t0; s.visible = a > 0 && a < 1.1; if (s.visible) { s.position.set(0.21, 1.4 - Math.max(0, a - 0.35) ** 2 * 1.2, 0.24); s.scale.set(1, 1.3 + Math.max(0, a - 0.35) * 0.8, 1); } };
    sd(sweat, 17.6); sd(sweat2, 19.0);
    // relief
    setS(minPill, t > T.minute - 0.1 && t < 41.0 ? pop(t, T.minute - 0.1, 0.3) : 0); minPill.position.y = 1.82 + bob(t, 0.02, 0.7);
    setS(darrPill, t > T.darr - 0.05 && t < 46.75 ? pop(t, T.darr - 0.05, 0.3) : 0);
    setS(dlPill, t > T.deadline2 - 0.05 && t < 46.75 ? pop(t, T.deadline2 - 0.05, 0.3) : 0);
    setS(dlX, t > T.nahi2 && t < 46.75 ? pop(t, T.nahi2, 0.18, 3) : 0);
    setS(edPill, t > T.editing - 0.05 && t < 46.75 ? pop(t, T.editing - 0.05, 0.3, 3) : 0); edPill.rotation.z = t > T.editing ? Math.sin(t * 22) * 0.05 * Math.exp(-(t - T.editing) * 1.5) : 0;
    // CTA
    setS(saveIcon, t > T.save - 0.05 && t < T.comment + 0.25 ? E.outBack(seg(t, T.save - 0.05, T.save + 0.3), 2.5) * popOut(t, T.comment) : 0); saveIcon.position.y = 1.85 + bob(t, 0.03, 0.7);
    keySign.visible = t > T.key && ignite(t, T.key, 0.2, 9) > 0; keySign.scale.setScalar(t > T.key ? 0.7 + 0.3 * E.outBack(seg(t, T.key, T.key + 0.3), 3) : 1);
    keyHalo.visible = keySign.visible; keyHalo.scale.setScalar(4.2 + Math.sin(t * 6) * 0.4);
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut cutting space (red void -> calm blue)
function app() {
  const set = new Set3D({
    background: '#12060a', fog: { color: '#1a080c', density: 0.024 },
    grade: { vignette: 0.36, vignetteColor: '#06020a', saturation: 1.1 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#ffffff',
  });
  const grid = new THREE.GridHelper(220, 110, new THREE.Color(RED).multiplyScalar(1.2), new THREE.Color('#5a1420')); set.add(grid);
  const gridB = new THREE.GridHelper(220, 110, new THREE.Color(BLU).multiplyScalar(1.2), new THREE.Color('#123a6a')); set.add(gridB);
  // big backdrop clock face (ghosted)
  const bgClock = sign(26, 26, (g, w, h) => { g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, 7); g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * w * 0.38, h / 2 + Math.sin(a) * w * 0.38); g.lineTo(w / 2 + Math.cos(a) * w * 0.44, h / 2 + Math.sin(a) * w * 0.44); g.stroke(); } }, { px: 30, at: [0, 9, -60], glowI: 0.55 });
  set.add(bgClock);
  const bgHand = glowQuad(0.5, 11, RED, 0.8, { at: [0, 9, -59.8], soft: false }); bgHand.geometry.translate(0, 5.5, 0); set.add(bgHand);
  // footage strip -> ShifuCut portal
  const stripTex = world.drawnTexture(512, 160, drawFilm, { repeat: [10, 1] });
  const strip = world.quad({ size: [30, 1.4], at: [-12.4, 3.2, -4], material: world.glow({ map: stripTex, color: '#ffffff', intensity: 0.85 }) }); set.add(strip);
  const portal = new THREE.Group(); portal.position.set(2.8, 3.2, -4); set.add(portal);
  portal.add(neonFrame(2.4, 4.2, { color: CYAN, intensity: 1.2 }));
  portal.add(sign(2.1, 3.9, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1a2a'); gr.addColorStop(1, '#1a0a20'); g.fillStyle = gr; g.fillRect(0, 0, w, h); rr(g, w * 0.12, h * 0.4, w * 0.76, h * 0.12, 30); g.fillStyle = '#7c5cff'; g.fill(); txt(g, 'ShifuCut', w / 2, h * 0.46, h * 0.06, '#ffffff'); txt(g, 'importing...', w / 2, h * 0.58, h * 0.035, '#bfe6ff', { weight: 700 }); }, { px: 160, at: [0, 0, -0.02], glowI: 0.7 }));
  const ringHalo = halo(CYAN, 6, 0.5, [0, 0, -0.2]); portal.add(ringHalo);
  const rawPill = pill(1.6, 0.42, 'RAW  20:00', { at: [-3.5, 4.4, -3.9], bg: RED }); set.add(rawPill);
  const cursor = sign(0.6, 0.6, (g, w, h) => { g.fillStyle = '#ffffff'; g.strokeStyle = INKC; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.2, h * 0.85); g.lineTo(w * 0.4, h * 0.66); g.lineTo(w * 0.55, h * 0.95); g.lineTo(w * 0.66, h * 0.9); g.lineTo(w * 0.52, h * 0.62); g.lineTo(w * 0.78, h * 0.62); g.closePath(); g.fill(); g.stroke(); }, { px: 160, at: [-2, 3.6, -3.7], order: 6 });
  set.add(cursor);
  set.add(fx.burst({ at: [2.8, 3.2, -3.6], t0: T.mein, count: 60, speed: 3.4, gravity: 2, life: 0.9, color: '#bfe6ff', mote: 0.06, intensity: 2.6, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // timeline blocks (y = 3, z = -4)
  const TY = 3.0, TZ = -4, N = 16;
  const kinds = Array.from({ length: N }, (_, i) => (i === 10 ? 'best' : i === 2 ? 'f1' : i === 5 ? 'f2' : i === 8 ? 'f3' : i === 13 ? 'f1' : [4, 12].includes(i) ? 'atki' : 'clip'));
  const LABEL = { clip: '', f1: 'MATLAB', f2: 'BASICALLY', f3: 'WO KYA HAI NA', atki: 'a-a-atki', best: 'DUMDAAR LINE' };
  const blockTex = {};
  const btex = (k) => blockTex[k] ??= world.drawnTexture(200, 160, (g, w, h) => {
    const col = { clip: '#3f4fd6', f1: '#d8b21a', f2: '#d8b21a', f3: '#d8b21a', atki: '#c42838', best: '#ffb000' }[k];
    rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
    g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); const r = mulberry32(k.length * 7 + 1);
    for (let x = 16; x < w - 16; x += 8) { const a = k === 'atki' ? (x % 32 < 16 ? 30 : 3) : (6 + r() * (k === 'best' ? 50 : 26)); g.moveTo(x, h * 0.64 - a); g.lineTo(x, h * 0.64 + a); }
    g.stroke();
    const lab = LABEL[k]; if (lab) txt(g, lab, w / 2, h * 0.2, fit(g, lab, h * 0.17, w * 0.86), k.startsWith('f') ? INKC : '#ffffff');
  });
  const blocks = kinds.map((k, i) => { const m = world.quad({ size: [0.9, 0.72], at: [-7.5 + i, TY, TZ], material: (k === 'best' ? world.glow({ map: btex(k), color: '#ffffff', intensity: 0.8, transparent: true }) : world.flat({ map: btex(k), transparent: true })) }); m.renderOrder = 2; set.add(m); return m; });
  const track = glowQuad(17, 1.05, '#7c5cff', 0.3, { at: [0.5, TY, TZ - 0.05], soft: false }); set.add(track);
  const laser = glowQuad(18, 0.12, RED, 2.4, { at: [0.5, TY, TZ + 0.12] }); set.add(laser);
  const fIdx = [2, 5, 8, 13], aIdx = [4, 12];
  fIdx.forEach((i, k) => set.add(fx.burst({ at: [-7.5 + i, TY, TZ + 0.2], t0: T.kate + k * 0.05, count: 34, speed: 3, gravity: 6, life: 0.9, color: '#ffe680', mote: 0.06, intensity: 2.4, dir: [0, 0.5, 1], cone: 1, seed: 60 + k })));
  aIdx.forEach((i, k) => set.add(fx.burst({ at: [-7.5 + i, TY, TZ + 0.2], t0: T.gayab + k * 0.06, count: 40, speed: 2.4, gravity: 1, life: 0.8, color: '#ff9aa4', mote: 0.06, intensity: 2.4, dir: [0, 0.2, 1], cone: 1.3, seed: 70 + k })));
  const scanner = glowQuad(0.16, 2.6, AMB, 2.0, { at: [-8, TY, TZ + 0.05] }); set.add(scanner);
  const hookPill = pill(1.4, 0.46, 'HOOK', { at: [-5.6, 5.4, TZ + 1.4], bg: AMB, fg: INKC }); set.add(hookPill);
  set.add(fx.burst({ at: [-5.6, 4.6, TZ + 1.3], t0: T.hook + 0.3, count: 70, speed: 3.6, gravity: 2.5, life: 1.0, color: '#ffe0a0', mote: 0.06, intensity: 3, dir: [0, 0.3, 1], cone: 1.1, seed: 22 }));
  set.add(P.speedLines({ center: [-2, 3.6, -3], size: [14, 4, 10], count: 40, speed: 24, color: '#ffd080', intensity: 0.7 }));
  // caption pills incl. bold brand name
  const CAP = [['naya drop', '#ffffff', INKC, T.captions, [-1.4, 4.75]], ['@BRAND', AMB, INKC, T.brandW, [0.2, 5.5]], ['aaj live!', CYAN, INKC, T.lage, [1.4, 4.1]]];
  const caps = CAP.map(([s, bg, fg, t0, xy], i) => { const q = pill(i === 1 ? 2.2 : 1.5, i === 1 ? 0.62 : 0.42, s, { at: [xy[0], 7.5, TZ + 0.5], bg, fg, glowI: i === 1 ? 0.5 : 0 }); set.add(q); return { q, t0, xy }; });
  const boldHalo = halo(AMB, 3, 0.5, [0.2, 5.5, TZ + 0.3]); set.add(boldHalo);
  // export / upload / sent
  const exportBtn = pill(2.2, 0.62, 'EXPORT', { at: [0, 4.6, -2.6], bg: '#7c5cff', fg: '#ffffff' }); set.add(exportBtn);
  const upGroup = new THREE.Group(); upGroup.position.set(0, 3.5, -2.6); set.add(upGroup);
  upGroup.add(neonFrame(4.2, 0.6, { color: CYAN, intensity: 0.9 }));
  upGroup.add(world.quad({ size: [4.0, 0.42], at: [0, 0, -0.01], material: world.flat({ color: '#101a28' }) }));
  const fill = world.quad({ size: [4.0, 0.42], at: [0, 0, 0.005], material: neon(CYAN, 1.1) }); fill.geometry.translate(2.0, 0, 0); fill.position.x = -2.0; fill.renderOrder = 3; upGroup.add(fill);
  const upPill = pill(1.7, 0.36, 'UPLOADING...', { at: [0, 0.6, 0], bg: '#103a6a', fg: '#ffffff', rim: '#9fd8ff' }); upGroup.add(upPill);
  const sentSign = sign(3.0, 1.6, (g, w, h) => { g.fillStyle = 'rgba(6,30,24,0.92)'; rr(g, 8, 8, w - 16, h - 16, 40); g.fill(); g.lineWidth = 12; g.strokeStyle = GRN; g.stroke(); g.strokeStyle = GRN; g.lineCap = 'round'; g.lineWidth = 34; g.beginPath(); g.moveTo(w * 0.14, h * 0.5); g.lineTo(w * 0.26, h * 0.68); g.lineTo(w * 0.42, h * 0.3); g.stroke(); txt(g, 'SENT', w * 0.68, h * 0.52, h * 0.38, '#ffffff'); }, { px: 160, at: [0, 4.4, -2.3], glowI: 0.6, order: 6 });
  set.add(sentSign);
  const sentHalo = halo(GRN, 7, 0.5, [0, 4.4, -2.6]); set.add(sentHalo);
  set.add(P.confetti({ at: [0, 5.2, -2.0], t0: T.sent + 0.05, count: 160, speed: 5, gravity: 3, life: 1.6, colors: [GRN, BLU, '#ffffff', CYAN], seed: 31 }));
  set.add(fx.burst({ at: [0, 4.4, -2.0], t0: T.sent, count: 80, speed: 4, gravity: 2, life: 1.0, color: '#c8ffe0', mote: 0.06, intensity: 2.8, dir: [0, 0.2, 1], cone: 1.3, seed: 33 }));
  set.add(world.ambient({ sky: '#ffb0b0', ground: '#2a1018', intensity: 0.7 }));

  const keep = kinds.map((k, i) => i).filter((i) => !fIdx.includes(i) && !aIdx.includes(i) && i !== 10);
  const packed = {}; keep.forEach((i, j) => { packed[i] = -4.5 + j * 0.96; });
  const CA = new THREE.Color();
  set.onUpdate((t) => {
    const c = calm(t);
    set.scene.background.set('#12060a').lerp(CA.set('#040b18'), c); set.scene.fog.color.set('#1a080c').lerp(CA.set('#081426'), c);
    grid.visible = c < 0.5; gridB.visible = !grid.visible; grid.position.z = gridB.position.z = (t * (c > 0.5 ? 1 : 4)) % 2;
    bgHand.rotation.z = -t * 1.6; bgHand.material.color.set(RED).lerp(CA.set(BLU), c).multiplyScalar(0.8);
    // import
    strip.visible = t < 24.4; portal.visible = t < 24.7; stripTex.offset.x = -t * 1.4;
    strip.position.x = -12.4 + (1 - E.outCubic(seg(t, 22.5, 23.3))) * -18;
    setS(rawPill, t < 24.4 ? pop(t, 22.6, 0.3) : 0);
    const cu = seg(t, 22.7, T.shifu + 0.3); cursor.visible = t > 22.6 && t < 24.3; cursor.position.set(lerp(-3.6, 1.8, E.inOutCubic(cu)), 3.6 - Math.sin(cu * Math.PI) * 0.4, -3.6);
    ringHalo.scale.setScalar(6 + (t > T.mein ? 3 * Math.exp(-(t - T.mein) * 4) : 0) + Math.sin(t * 6) * 0.4);
    // blocks
    blocks.forEach((m, i) => {
      const t0 = 24.2 + i * 0.03; let x = -7.5 + i, y = TY, z = TZ, s = t > t0 ? E.outBack(seg(t, t0, t0 + 0.3), 2) : 0, rz = 0;
      if (fIdx.includes(i) && t > T.kate) { const a = t - T.kate - fIdx.indexOf(i) * 0.05; if (a > 0) { y = TY - 4 * a * a; x += a * (i % 2 ? 1 : -1) * 0.8; rz = a * 5 * (i % 2 ? 1 : -1); s *= clamp01(1.2 - a * 1.3); } }
      if (fIdx.includes(i) && t > T.fillers - 0.05 && t < T.kate) y += 0.14 * Math.abs(Math.sin((t - T.fillers) * 10));
      if (aIdx.includes(i)) { if (t > T.atki - 0.05 && t < T.gayab) { x += Math.sin(t * 60) * 0.05; } if (t > T.gayab) s *= clamp01(1 - (t - T.gayab - aIdx.indexOf(i) * 0.06) * 4); }
      if (i === 10 && t > T.hook) { const u = E.inOutCubic(seg(t, T.hook, T.hook + 0.5)); x = lerp(-7.5 + i, -5.6, u); y = TY + Math.sin(u * Math.PI) * 1.8 + u * 1.3; z = TZ + u * 1.3; s *= 1 + u * 0.9; }
      if (packed[i] != null && t > T.gayab + 0.3) { const u = E.outBack(seg(t, T.gayab + 0.3, T.gayab + 0.8), 1.4); x = lerp(-7.5 + i, packed[i], u); }
      if (t > T.exportW - 0.1) { const u = E.inOutCubic(seg(t, T.exportW - 0.1 + i * 0.02, T.exportW + 0.4 + i * 0.02)); x = lerp(x, 0, u); y = lerp(y, 4.6, u); z = lerp(z, -2.7, u); s *= 1 - u; }
      m.position.set(x, y + (t < T.exportW ? bob(t, 0.04, 0.7, i * 0.1) : 0), z); m.rotation.z = rz; setS(m, s);
      if (i === 10) m.material.color.setScalar(t > T.dumdaar && t < T.exportW ? 0.95 + 0.12 * Math.sin(t * 12) : 0.85);
    });
    track.visible = t > 24.2 && t < T.exportW + 0.3;
    laser.visible = t > T.kate - 0.12 && t < T.kate + 0.2; laser.position.y = TY + (t - T.kate) * -2;
    scanner.visible = t > T.sabse - 0.1 && t < T.uthke; scanner.position.x = -8 + (t - T.sabse + 0.1) * 6.5;
    setS(hookPill, t > T.hook + 0.3 && t < T.exportW - 0.1 ? pop(t, T.hook + 0.3, 0.35) : 0); hookPill.position.y = 5.4 + bob(t, 0.05, 0.8);
    caps.forEach(({ q, t0, xy }, i) => { const u = E.spring(t - t0, 3.2, 0.38); q.visible = t > t0 && t < T.exportW; q.position.y = 7.5 - (7.5 - xy[1]) * u; q.rotation.z = (1 - clamp01(t - t0)) * 0.3 * (i - 1); });
    const bu = t > T.bold ? Math.exp(-(t - T.bold) * 3) : 0; caps[1].q.scale.setScalar(caps[1].q.visible ? 1 + 0.35 * bu : 1); boldHalo.visible = t > T.brandW && t < T.exportW; boldHalo.scale.setScalar(2.6 + 2 * bu);
    // export / upload / sent
    const ex = t > T.exportW - 0.2 && t < T.upload + 0.15; setS(exportBtn, ex ? pop(t, T.exportW - 0.2, 0.25) * (t > T.exportW && t < T.exportW + 0.15 ? 0.86 : 1) : 0);
    upGroup.visible = t > T.upload - 0.1 && t < T.sent + 0.05; const pu = clamp01((t - T.upload) / (T.sent - T.upload)); fill.scale.x = Math.max(0.001, E.inOutSine(pu) * 0.97 + (t >= T.sent - 0.04 ? 0.03 : 0)); fill.material.color.set(pu < 0.85 ? AMB : CYAN).multiplyScalar(1.1);
    upPill.visible = upGroup.visible;
    setS(sentSign, t > T.sent - 0.02 ? pop(t, T.sent - 0.02, 0.35, 2.6) : 0); sentHalo.visible = t > T.sent; sentHalo.scale.setScalar(6 + Math.sin(t * 4) * 0.6);
  });
  return set;
}

// ---------------------------------------------------------------- shots
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const fx2 = (o = {}) => P.camFx({ shake: tension, ...o });
const TYPE_A = ['sit', { armL: [30, 50, 60, 70], armR: [35, 55, 70, 78], lean: 12, headNod: 10 }];
const TYPE_B = ['sit', { armL: [35, 55, 70, 78], armR: [30, 50, 60, 70], lean: 12, headNod: 8 }];
const SIT = (o) => ['sit', o];
const S_SHOCK = SIT({ armL: [62, 10, 122, 12], armR: [62, 10, 122, 12], lean: -6 });
const S_PALM = SIT({ armR: [30, 55, -172, 38], headNod: 14, lean: 8 });
const S_COWER = SIT({ armL: [34, 60, -150, 44], armR: [34, 60, -150, 44], lean: 10, headNod: 10 });
const S_UP = SIT({ armL: [126, 4, 166, 2], armR: [126, 4, 166, 2], lean: -6 });
const S_THINK = SIT({ armR: [22, 48, -166, 30], armL: [16, 30, -70, 55], headTilt: 6, headNod: 4 });
const S_POINTUP = SIT({ armR: [132, 6, 172, 4], headNod: -8 });

export default defineVideo({
  cast: {
    me: { size: 0.5, body: { color: '#2b6f86', pattern: 'plain', width: 0.66 }, hair: { style: 'bowl', color: '#20161a' }, expr: 'worried' },
  },
  sets: { room, app },

  shots: [
    // ---- A. HOOK: the clock + DEADLINE stamp
    cut({ id: 'hook', set: 'room', start: 0,
      camera: [{ t: 0, pos: [0.85, 2.05, -0.35], look: [0.9, 2.15, -2.93], fov: 54, push: 0.1, arc: 0.6 }],
      update: fx2({ hits: [T.deadline + 0.05], hitAmp: 0.05, punch: [[T.deadline, 0.12, 0.2]], dutch: -6 }),
    }),
    cut({ id: 'wide', set: 'room', start: 1.6,
      camera: [{ t: 1.5, pos: [0.9, 1.55, 3.0], look: [0.25, 1.6, -1.0], fov: 64, push: 0.07, arc: 1.5 }],
      update: fx2({ punch: [[T.gyaarah, 0.08, 0.2]] }),
      actors: { me: { at: [0, 0, 0], face: 0, track: [{ t: 1.5, pose: ['sit', { headNod: -10, lean: 8 }], expr: 'worried' }, ...P.loop({ t0: 1.6, t1: 3.4, poses: [TYPE_A, TYPE_B], every: 3, expr: 'worried' })] } },
    }),
    cut({ id: 'ots', set: 'room', start: 3.35,
      camera: [{ t: 3.2, pos: [-0.48, 1.5, -0.2], look: [-0.45, 1.22, 1.18], fov: 55, push: 0.08, arc: -0.6 }],
      update: fx2({ punch: [[T.nahi, 0.12, 0.2]], hits: [T.nahi], hitAmp: 0.03 }),
      actors: { me: { at: [0, 0, 0], face: 0, track: [{ t: 3.2, pose: ['sit', { headNod: -6 }], expr: 'worried' }] } },
    }),
    cut({ id: 'raw', set: 'room', start: 5.9,
      camera: [{ t: 5.8, pos: [1.9, 1.05, 1.9], look: [-0.25, 1.75, 0.4], fov: 58, push: 0.06, arc: 2.2 }],
      update: fx2({ punch: [[T.raw, 0.1, 0.18]] }),
      actors: { me: { at: [0, 0, 0], face: 0, track: [{ t: 5.8, pose: ['sit', { headNod: -12 }], expr: 'surprised' }, { t: T.footage, pose: S_SHOCK, expr: 'worried' }] } },
    }),
    cut({ id: 'tags', set: 'room', start: 8.0,
      camera: [{ t: 7.9, pos: [0.75, 1.5, -0.5], look: [-0.45, 1.5, 1.1], fov: 54, push: 0.06, arc: -1.6 }],
      update: fx2({ punch: [[T.matlab, 0.07, 0.15], [T.basically, 0.07, 0.15]], dutch: (t) => 3 * Math.sin(t * 3) }),
      actors: { me: { at: [0, 0, 0], face: 0, track: [{ t: 7.9, pose: ['sit', { headNod: -4 }], expr: 'skeptical' }] } },
    }),
    cut({ id: 'facepalm', set: 'room', start: 10.6,
      camera: [{ t: 10.5, pos: [1.15, 1.45, 1.8], look: [0.05, 1.45, 0], fov: 46, push: 0.06, arc: 1.5 }],
      update: fx2({ punch: [[T.na, 0.08, 0.18]] }),
      actors: { me: { at: [0, 0, 0], face: 10, track: [{ t: 10.5, pose: ['sit', { headNod: 6 }], expr: 'bored' }, { t: T.wo + 0.1, pose: S_PALM, expr: 'closed' }] } },
    }),
    cut({ id: 'phone', set: 'room', start: 11.95,
      camera: [{ t: 11.9, pos: [0.62, 1.75, 1.02], look: [0.5, 0.78, 0.82], fov: 44, push: 0.05, arc: 1.5 }],
      update: fx2({ punch: [[T.off, 0.14, 0.2]], hits: [T.off], hitAmp: 0.04 }),
    }),
    cut({ id: 'tick', set: 'room', start: 14.2,
      camera: [{ t: 14.1, pos: [0.65, 2.15, -2.05], look: [0.95, 2.4, -2.93], fov: 46, push: 0.05, arc: 0.8 }],
      update: fx2({ dutch: 12, punch: HB.filter((x) => x < 15.8).map((x) => [x, 0.04, 0.14]) }),
    }),
    cut({ id: 'pachaas', set: 'room', start: 15.7,
      camera: [{ t: 15.6, pos: [0.4, 1.5, -1.2], look: [0.95, 1.7, -2.92], fov: 48, push: 0.08, arc: -1 }],
      update: fx2({ punch: [[T.das1, 0.16, 0.22]], hits: [T.das1], hitAmp: 0.05, dutch: -8 }),
    }),
    cut({ id: 'sweat', set: 'room', start: 17.4,
      camera: [{ t: 17.3, pos: [0.95, 1.38, 1.45], look: [0.05, 1.3, 0], fov: 38, push: 0.08, arc: -1.4 }],
      update: fx2({ punch: HB.filter((x) => x > 17.3 && x < 19.6).map((x) => [x, 0.035, 0.14]), dutch: (t) => -4 - (t - 17.4) * 2 }),
      actors: { me: { at: [0, 0, 0], face: 12, track: [{ t: 17.3, pose: ['sit', { headTilt: -6 }], expr: 'worried' }, { t: T.gayi, pose: S_COWER, expr: 'sad' }] } },
    }),
    cut({ id: 'cancel', set: 'room', start: 19.55,
      camera: [{ t: 19.5, pos: [-0.95, 1.85, -0.95], look: [-1.5, 1.8, -2.92], fov: 52, push: 0.07, arc: 1.2 }],
      update: fx2({ hits: [T.cancel + 0.18], hitAmp: 0.08, punch: [[T.cancel + 0.15, 0.12, 0.2]] }),
    }),
    cut({ id: 'koshish', set: 'room', start: 21.1,
      camera: [{ t: 21.0, pos: [0.75, 1.0, 2.2], look: [0.05, 1.5, 0.2], fov: 60, push: 0.06, arc: -2 }],
      update: fx2({ hits: [T.koshish + 0.1], hitAmp: 0.06, punch: [[T.koshish, 0.1, 0.18]], dutch: 7 }),
      actors: { me: { at: [0, 0, 0], face: 0, track: [{ t: 21.0, pose: 'sit', expr: 'sad' }, ...P.anticipate(T.koshish, ['push', { lean: 12 }], { expr: 'furious' })] } },
    }),
    // ---- B. SHIFUCUT
    cut({ id: 'import', set: 'app', start: 22.5,
      camera: [{ t: 22.4, pos: [-4.5, 3.6, 5.5], look: [0, 3.2, -4], fov: 56, push: 0.05, arc: 3 }],
      update: fx2({ punch: [[T.mein, 0.1, 0.2]] }),
    }),
    cut({ id: 'cuts', set: 'app', start: 24.55,
      camera: [{ t: 24.4, pos: [0.5, 5.2, 4.6], look: [0.5, 2.7, -4], fov: 60, push: 0.04, arc: 1.5 },
        { t: T.atki - 0.1, frames: 12, pos: [3.6, 3.8, 3.4], look: [2.5, 3.0, -4], fov: 54, push: 0.04, arc: -1.5, ease: 'inOutCubic' }],
      update: fx2({ hits: [T.kate, T.gayab], hitAmp: 0.07 }),
    }),
    cut({ id: 'hookFly', set: 'app', start: 27.75,
      camera: [{ t: 27.6, pos: [3.2, 3.9, 3.6], look: [2.5, 3.1, -4], fov: 56, push: 0.05, arc: -1.5 },
        { t: T.hook + 0.05, frames: 14, pos: [-1.6, 4.6, 4.5], look: [-5.4, 4.2, -3], fov: 60, push: 0.05, arc: -2, ease: 'inOutCubic' }],
      update: fx2({ punch: [[T.hook, 0.1, 0.2]], hits: [T.hook + 0.5], hitAmp: 0.04 }),
    }),
    shot({ id: 'caps', set: 'app', start: 30.45,
      camera: [{ t: 30.3, pos: [-0.3, 4.3, 4.4], look: [0, 4.7, -4], fov: 58, push: 0.05, arc: -2 }],
      update: fx2({ punch: [[T.brandW, 0.12, 0.2], [T.bold, 0.1, 0.18]] }),
    }),
    // ---- C. LAST MINUTES
    cut({ id: 'chhappan', set: 'room', start: 33.3,
      camera: [{ t: 33.2, pos: [2.4, 1.6, 3.2], look: [0.5, 1.7, -1.0], fov: 66, push: 0.08, arc: 0.4 }],
      update: fx2({ punch: [[T.das2, 0.12, 0.2]], hits: [T.das2], hitAmp: 0.04 }),
      actors: { me: { at: [0, 0, 0], face: 0, track: P.loop({ t0: 33.2, t1: 35.0, poses: [TYPE_A, TYPE_B], every: 2, expr: 'furious' }) } },
    }),
    cut({ id: 'export', set: 'app', start: 34.85,
      camera: [{ t: 34.8, pos: [0.2, 4.2, 3.4], look: [0, 4.0, -2.6], fov: 58, push: 0.06, arc: 1.2 }],
      update: fx2({ punch: [[T.exportW, 0.1, 0.18], [T.upload, 0.06, 0.18]], hits: [T.exportW], hitAmp: 0.03 }),
    }),
    cut({ id: 'unsath', set: 'room', start: 36.7,
      camera: [{ t: 36.6, pos: [0.75, 1.7, -0.8], look: [0.95, 1.75, -2.92], fov: 46, push: 0.1, arc: 0.6 }],
      update: fx2({ punch: [[T.das3, 0.16, 0.2], ...HB2.map((x) => [x, 0.05, 0.12])], hits: [T.das3], hitAmp: 0.05, dutch: 10 }),
    }),
    cut({ id: 'sent', set: 'app', start: 38.3,
      camera: [{ t: 38.2, pos: [0, 4.4, 3.9], look: [0, 4.3, -2.4], fov: 56, push: 0.04, arc: -1 }],
      update: P.camFx({ punch: [[T.sent, 0.14, 0.25]], hits: [T.sent], hitAmp: 0.04 }),
    }),
    shot({ id: 'relief', set: 'room', start: 39.25,
      camera: [{ t: 39.1, pos: [0.9, 1.5, 2.3], look: [0.05, 1.35, 0], fov: 52, push: 0.05, arc: 1.0 }],
      update: P.camFx({ shake: 0.002 }),
      actors: { me: { at: [0, 0, 0], face: 8, track: [{ t: 39.1, pose: S_UP, expr: 'excited' }, { t: T.ek - 0.2, pose: 'sitSlump', expr: 'closed' }] } },
    }),
    shot({ id: 'seekha', set: 'room', start: 40.95,
      camera: [{ t: 40.8, pos: [1.3, 1.7, 2.0], look: [-0.1, 1.3, -0.2], fov: 56, push: 0.05, arc: -1.2 }],
      update: P.camFx({ shake: 0.002 }),
      actors: { me: { at: [0, 0, 0], face: -8, track: [{ t: 40.8, pose: 'sitSlump', expr: 'closed' }, { t: T.seekha - 0.1, pose: S_THINK, expr: 'skeptical' }] } },
    }),
    shot({ id: 'darr', set: 'room', start: 43.05,
      camera: [{ t: 42.9, pos: [-0.35, 2.0, -0.2], look: [-0.35, 2.0, -2.4], fov: 56, push: 0.06, arc: 1.0 }],
      update: P.camFx({ punch: [[T.nahi2, 0.08, 0.18], [T.editing, 0.12, 0.2]], hits: [T.editing], hitAmp: 0.04 }),
    }),
    shot({ id: 'save', set: 'room', start: 46.7,
      camera: [{ t: 46.6, pos: [1.4, 1.6, 1.6], look: [0.3, 1.6, -1.6], fov: 58, push: 0.06, arc: 1.2 }],
      update: P.camFx({ hits: [T.save + 0.25], hitAmp: 0.02 }),
      actors: { me: { at: [0, 0, 0], face: 0, track: [{ t: 46.6, pose: ['sit', { headTurn: -20 }], expr: 'smug' }, { t: T.save, pose: S_POINTUP, expr: 'happy' }] } },
    }),
    shot({ id: 'key', set: 'room', start: 48.35,
      camera: [{ t: 48.2, pos: [-0.6, 1.6, 1.4], look: [-0.9, 2.3, -2.9], fov: 56, push: 0.05, arc: -1.2 },
        { t: T.key - 0.15, frames: 14, pos: [-1.2, 2.5, 0.8], look: [-1.2, 2.85, -2.9], fov: 58, push: 0.05, arc: 1.0, ease: 'outCubic' }],
      update: P.camFx({ hits: [T.key + 0.1], hitAmp: 0.04 }),
    }),
  ],

  fx: [
    fx.flash({ t: T.deadline, frames: 3, strength: 0.25, bloom: 0.4, color: '#ffc0c0' }),
    fx.flash({ t: T.cancel + 0.15, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffb0b0' }),
    fx.flash({ t: T.kate, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffd0d0' }),
    fx.flash({ t: T.hook + 0.3, frames: 3, strength: 0.25, bloom: 0.45, color: '#ffe8c0' }),
    fx.flash({ t: T.exportW, frames: 3, strength: 0.25, bloom: 0.4, color: '#e0d8ff' }),
    fx.flash({ t: T.sent, frames: 5, strength: 0.5, bloom: 0.8, color: '#d0fff0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.35, bloom: 0.6, color: '#d0ecff' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 36.6, gainDb: -6 }, { t: T.sent, gainDb: -12 }, { t: 41.0, gainDb: -4 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      { t: T.deadline, file: 'audio/hit.wav', peakDb: -12 },
      { t: 1.6, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.nahi, file: 'audio/fail.wav', peakDb: -20 },
      { t: 5.9, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.matlab, file: 'audio/click.wav', peakDb: -20 },
      { t: T.basically, file: 'audio/click.wav', peakDb: -20 },
      { t: T.wo, file: 'audio/click.wav', peakDb: -20 },
      { t: T.editor, file: 'audio/bell.wav', peakDb: -24 },
      { t: T.off, file: 'audio/fail.wav', peakDb: -18 },
      ...HB.map((t) => ({ t, file: 'audio/thud.wav', peakDb: -27 })),
      { t: T.das1, file: 'audio/punch.wav', peakDb: -14 },
      { t: T.cancel + 0.15, file: 'audio/punch.wav', peakDb: -12 },
      { t: T.koshish, file: 'audio/hit.wav', peakDb: -15 },
      { t: 22.5, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.mein, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.kate, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.gayab, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.hook, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.hook + 0.5, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.brandW, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.lage, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.das2, file: 'audio/punch.wav', peakDb: -14 },
      { t: T.exportW, file: 'audio/click.wav', peakDb: -16 },
      { t: T.upload, file: 'audio/swoosh.wav', peakDb: -20 },
      ...HB2.map((t) => ({ t, file: 'audio/thud.wav', peakDb: -24 })),
      { t: T.das3, file: 'audio/punch.wav', peakDb: -13 },
      { t: T.sent, file: 'audio/ding.wav', peakDb: -12 },
      { t: T.sent + 0.05, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.minute, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.editing, file: 'audio/hit.wav', peakDb: -17 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
