// "Tum ek minute mein kitni baar matlab bolte ho?" (keyword MATLAB). Voiceover: ElevenLabs Rudra, 50.1 s.
// Pop-art game show: every filler word pops out as a chunky 3D block, the MATLAB COUNT ticks up,
// a "reel" car jerks over ten brake bumps, ShifuCut scans + vacuums the pile, the car flies.
// Shared helpers in ../_pro/pro.js (see ../_pro/README.md).
//   node engine/render.mjs videos/matlab-count
import { defineVideo, Set3D, world, fx, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, ink, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json, ElevenLabs)
const T = {
  tum: 0.0, kitni: 1.2, matlab0: 1.76, ho: 2.4, gino: 3.2,
  matlab1: 4.12, mera: 4.88, basically: 6.04, like: 7.08, youknow: 7.56, toh: 8.32, haanToh: 9.12, accha: 10.08, wo: 10.64,
  yeh: 11.88, sirf: 12.08, umm: 12.76, aah: 13.44, nahi: 13.76,
  chhote: 15.28, shabd: 15.64, bina: 16.8, soche: 17.12,
  viewer: 18.72, kaan: 19.24, har: 19.92, ek1: 20.16, ek2: 20.92, chhota: 21.08, brake1: 21.72,
  minute: 23.04, das: 23.72, brakes: 24.0, reel: 24.96, ruk1: 25.48, ruk2: 25.76, chalti: 26.12,
  par: 27.16, rukna: 27.32, mat: 27.72, bolte: 28.48, raho: 28.84, andaaz: 29.76,
  phir: 30.84, shifu: 31.28, daalo: 32.0, sirf2: 33.067, umm2: 33.44, har2: 34.44, tarah: 34.8, filler: 35.28, pehchaanta: 35.56,
  bachta: 37.04, tumhari: 38.08, baat: 38.56, bina2: 39.36, brake2: 39.64,
  tez: 40.68, saaf: 41.36, sunne: 42.24, layak: 42.56,
  ab: 43.52, batao: 43.68, favourite: 44.88, kaunsa: 45.68,
  save: 47.2, comment: 48.48, key: 49.16, end: 50.05,
};

const PINK = '#ff3d9a', YEL = '#ffd23f', CYAN = '#22d3ee', PURP = '#7c5cff', LIME = '#a3e635', RED = '#ff3b3b', INKC = '#141428', ORNG = '#ff8a2a';

// ---------------------------------------------------------------- filler events (one block each)
const FE = [
  [T.matlab0, 'MATLAB', PINK], [T.matlab1, 'MATLAB', PINK], [T.mera, 'MERA MATLAB HAI', CYAN], [T.basically, 'BASICALLY', YEL],
  [T.like, 'LIKE', LIME], [T.youknow, 'YOU KNOW', ORNG], [T.toh, 'TOH', PURP], [T.haanToh, 'HAAN TOH', CYAN],
  [T.accha, 'ACCHA', PINK], [T.wo, 'WO KYA HAI NA', YEL], [T.umm, 'UMM', '#b8b8c8'], [T.aah, 'AAH', '#b8b8c8'],
];
const countAt = (t) => FE.filter(([t0]) => t >= t0).length;
// pile slots inside the bin (bin centre x 0.2, z -1.4)
const SLOT = [
  [-0.15, 0.6, -1.3, 0.1], [0.52, 0.6, -1.5, -0.08], [0.2, 0.8, -1.22, 0.05], [-0.18, 0.97, -1.52, -0.15],
  [0.62, 0.97, -1.3, 0.2], [0.25, 1.12, -1.56, -0.05], [-0.22, 1.27, -1.24, 0.12], [0.55, 1.3, -1.44, -0.1],
  [0.1, 1.45, -1.3, 0.06], [0.32, 1.62, -1.5, -0.12], [-0.25, 1.64, -1.26, 0.25], [0.72, 1.62, -1.24, -0.2],
];
const MOUTH = [-0.9, 1.52, 0.55];
const FLY = 0.62; // flight time mouth -> pile
const NOZ = [0.2, 2.35, -1.4];
const vacT = (i) => 36.72 + i * 0.07;
const tagT = (i) => 32.85 + clamp01((SLOT[i][0] + 0.35) / 1.15) * 1.45;

// ---------------------------------------------------------------- 2D drawings
function drawBlockFace(g, w, h, s, col) {
  g.fillStyle = col; rr(g, 0, 0, w, h, h * 0.22); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.28)'; rr(g, w * 0.04, h * 0.08, w * 0.92, h * 0.28, h * 0.12); g.fill();
  g.lineWidth = h * 0.08; g.strokeStyle = INKC; rr(g, h * 0.04, h * 0.04, w - h * 0.08, h - h * 0.08, h * 0.2); g.stroke();
  const size = fit(g, s, h * 0.56, w * 0.86);
  txt(g, s, w / 2 + 4, h / 2 + 6, size, INKC); txt(g, s, w / 2, h / 2 + 2, size, '#ffffff', { stroke: INKC, sw: h * 0.06 });
}
function drawDigits(g, w, h, n) {
  g.fillStyle = '#0a0612'; g.fillRect(0, 0, w, h);
  const s = String(n).padStart(2, '0');
  g.font = `900 ${h * 0.86}px ${P.FONT}`;
  // ghost 88
  txt(g, '88', w / 2, h * 0.53, h * 0.86, 'rgba(255,61,154,0.09)');
  g.shadowColor = YEL; g.shadowBlur = 34; txt(g, s, w / 2, h * 0.53, h * 0.86, YEL); g.shadowBlur = 0;
}
function drawSunburst(g, w, h) {
  const cx = w / 2, cy = h * 0.42; const N = 28;
  g.fillStyle = '#ff5fae'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < N; i++) {
    const a0 = (i / N) * Math.PI * 2, a1 = ((i + 0.5) / N) * Math.PI * 2;
    g.fillStyle = i % 2 ? '#ffc93c' : '#ff8fc8';
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a0) * w * 2, cy + Math.sin(a0) * w * 2); g.lineTo(cx + Math.cos(a1) * w * 2, cy + Math.sin(a1) * w * 2); g.closePath(); g.fill();
  }
  // halftone dots
  g.fillStyle = 'rgba(80,20,90,0.16)';
  for (let y = 10; y < h; y += 22) for (let x = (y / 22) % 2 ? 10 : 21; x < w; x += 22) { const d = Math.hypot(x - cx, y - cy) / w; g.beginPath(); g.arc(x, y, 2 + d * 7, 0, 7); g.fill(); }
}
function drawTick(g, x, y, s, col = LIME) { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = s * 0.28; g.beginPath(); g.moveTo(x - s * 0.5, y); g.lineTo(x - s * 0.12, y + s * 0.38); g.lineTo(x + s * 0.55, y - s * 0.45); g.stroke(); }
function drawX(g, w, h, col = RED) { g.lineCap = 'round'; g.strokeStyle = INKC; g.lineWidth = w * 0.2; g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke(); g.strokeStyle = col; g.lineWidth = w * 0.13; g.stroke(); }
function drawOct(g, w, h, s) {
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.46;
  g.beginPath(); for (let i = 0; i < 8; i++) { const a = Math.PI / 8 + i * Math.PI / 4; g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); } g.closePath();
  g.fillStyle = '#e8222e'; g.fill(); g.lineWidth = R * 0.12; g.strokeStyle = '#ffffff'; g.stroke();
  txt(g, s, cx, cy + 3, fit(g, s, R * 0.55, R * 1.6), '#ffffff');
}
function drawStamp(g, w, h, s, col) {
  g.fillStyle = 'rgba(20,20,40,0.9)'; rr(g, 6, 6, w - 12, h - 12, h * 0.25); g.fill();
  g.strokeStyle = col; g.lineWidth = h * 0.1; rr(g, h * 0.1, h * 0.1, w - h * 0.2, h - h * 0.2, h * 0.18); g.stroke();
  txt(g, s, w / 2, h / 2 + 4, fit(g, s, h * 0.56, w * 0.82), col);
}

// chunky 3D word block: slab + printed face + ink outline
function wordBlock(label, col) {
  const len = label.length; const w = Math.min(1.25, 0.22 + 0.085 * len), h = 0.26, d = 0.13;
  const g = new THREE.Group();
  const slab = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), toon(col)); g.add(slab);
  const face = sign(w * 1.0, h * 1.0, (c, W, H) => drawBlockFace(c, W, H, label, col), { px: 420, at: [0, 0, d / 2 + 0.003], order: 2 });
  g.add(face); ink(slab, 0.012);
  g.userData.w = w;
  return g;
}

// ---------------------------------------------------------------- SET: pop-art game-show stage
function stage() {
  const set = new Set3D({
    background: '#1b0f33', fog: { color: '#22113d', density: 0.018 },
    grade: { vignette: 0.32, vignetteColor: '#140826', saturation: 1.12, contrast: 1.04 },
    bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, charTint: '#f4ecf4',
  });
  // floor + back wall sunburst
  set.add(world.box({ size: [14, 0.1, 16], at: [0, -0.05, 2.5], material: toon('#ffffff', { map: world.tileTexture({ base: '#3a1f6a', grout: '#2a1650', n: 8, repeat: [6, 7] }) }), shadow: false }));
  set.add(world.box({ size: [7.2, 0.18, 3.2], at: [0, 0.09, -0.4], color: '#5b2aa8' }));
  set.add(glowQuad(7.2, 0.06, CYAN, 1.0, { at: [0, 0.19, 1.21], soft: false }));
  set.add(sign(14, 8.5, drawSunburst, { px: 60, at: [0, 3.8, -4.4], glowI: 0.38, order: 0 }));
  // LED board
  const BD = [0, 2.95, -3.95];
  set.add(world.box({ size: [3.1, 1.85, 0.16], at: [BD[0], BD[1], BD[2] - 0.08], color: '#1a1030' }));
  const titleA = sign(2.8, 0.42, (g, w, h) => { g.fillStyle = '#0a0612'; g.fillRect(0, 0, w, h); txt(g, 'MATLAB COUNT', w / 2, h * 0.55, fit(g, 'MATLAB COUNT', h * 0.62, w * 0.9), PINK, {}); }, { px: 380, at: [BD[0], BD[1] + 0.62, BD[2] + 0.01], glowI: 0.85, order: 1 });
  const titleB = sign(2.8, 0.42, (g, w, h) => { g.fillStyle = '#0a0612'; g.fillRect(0, 0, w, h); txt(g, 'FAVOURITE FILLER?', w / 2, h * 0.55, fit(g, 'FAVOURITE FILLER?', h * 0.6, w * 0.9), CYAN); }, { px: 380, at: [BD[0], BD[1] + 0.62, BD[2] + 0.01], glowI: 0.85, order: 1 });
  set.add(titleA); set.add(titleB);
  const digits = []; for (let n = 0; n <= 12; n++) { const q = sign(2.4, 1.12, (g, w, h) => drawDigits(g, w, h, n), { px: 300, at: [BD[0], BD[1] - 0.18, BD[2] + 0.01], glowI: 0.9, order: 1 }); q.visible = false; set.add(q); digits.push(q); }
  // marquee bulbs
  const bulbOn = neon('#fff2b0', 1.6), bulbOff = toon('#6a5a3a');
  const bulbs = [];
  const BW = 1.62, BH = 1.0;
  const PER = [];
  for (let i = 0; i < 10; i++) { PER.push([-BW + (i / 10) * 2 * BW, BH]); }
  for (let i = 0; i < 6; i++) { PER.push([BW, BH - (i / 6) * 2 * BH]); }
  for (let i = 0; i < 10; i++) { PER.push([BW - (i / 10) * 2 * BW, -BH]); }
  for (let i = 0; i < 6; i++) { PER.push([-BW, -BH + (i / 6) * 2 * BH]); }
  for (const [x, y] of PER) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), bulbOff); b.position.set(BD[0] + x, BD[1] + y * 0.98, BD[2] + 0.06); set.add(b); bulbs.push(b); }
  // neon MATLAB on top (payoff)
  const keySign = neonText('MATLAB', { w: 2.4, h: 0.66, color: PINK, at: [0, 4.35, -3.95], intensity: 1.15 }); set.add(keySign);
  const keyHalo = halo(PINK, 4.8, 0.4, [0, 4.35, -4.0]); set.add(keyHalo);
  set.add(fx.burst({ at: [0, 4.35, -3.7], t0: T.key, count: 80, speed: 2.8, gravity: 4, life: 1.1, color: '#ffc0e0', mote: 0.04, intensity: 2.6, dir: [0, 0, 1], cone: 1.2, seed: 41 }));
  set.add(P.confetti({ at: [0, 4.6, -3.2], t0: T.key + 0.06, count: 140, speed: 3.2, gravity: 2.4, life: 1.9, colors: [PINK, YEL, CYAN, '#ffffff', LIME], size: 0.055, seed: 9 }));
  // poll bars (replace digits at "Ab batao")
  const POLL = [['MATLAB', PINK, 0.95], ['BASICALLY', YEL, 0.62], ['LIKE', LIME, 0.48], ['TOH', CYAN, 0.74]];
  const bars = POLL.map(([lab, col, v], i) => {
    const x = -0.99 + i * 0.66; const g = new THREE.Group(); g.position.set(x, BD[1] - 0.6, BD[2] + 0.03); set.add(g);
    const bar = glowQuad(0.4, 1.0, col, 1.05, { at: [0, 0, 0], soft: false }); bar.geometry.translate(0, 0.5, 0); g.add(bar);
    const lb = sign(0.62, 0.17, (c, w, h) => { c.fillStyle = '#0a0612'; c.fillRect(0, 0, w, h); txt(c, lab, w / 2, h * 0.56, fit(c, lab, h * 0.66, w * 0.92), '#ffffff'); }, { px: 300, at: [0, -0.11, 0.005], glowI: 0.6, order: 2 }); g.add(lb);
    return { g, bar, v, i };
  });
  const pollBg = world.quad({ size: [2.8, 1.16], at: [BD[0], BD[1] - 0.18, BD[2] + 0.015], material: world.flat({ color: '#0a0612' }) }); set.add(pollBg);
  // contestant podium + mic, host podium
  const podium = (x, label, col) => {
    const g = new THREE.Group(); g.position.set(x, 0, 0.78); set.add(g);
    const body = world.box({ size: [0.92, 1.0, 0.5], at: [0, 0.68, 0], color: col }); g.add(body);
    g.add(world.box({ size: [1.0, 0.07, 0.58], at: [0, 1.2, 0], color: '#20123c' }));
    g.add(sign(0.82, 0.34, (c, w, h) => { c.fillStyle = '#20123c'; rr(c, 0, 0, w, h, h * 0.25); c.fill(); txt(c, label, w / 2, h * 0.56, fit(c, label, h * 0.56, w * 0.86), '#ffffff'); }, { px: 300, at: [0, 0.82, 0.255], glowI: 0.35, order: 1 }));
    g.add(glowQuad(0.92, 0.05, YEL, 1.2, { at: [0, 0.4, 0.255], soft: false }));
    ink(body, 0.015);
    return g;
  };
  podium(-0.9, 'TUM', '#ff4fa0');
  const hostPod = podium(1.3, 'HOST', '#22b8d8'); void hostPod;
  const micArm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 8), toon('#20202a')); micArm.position.set(-0.7, 1.4, 0.9); micArm.rotation.set(0.5, 0, -0.25); set.add(micArm);
  const micHead = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), toon('#2a2a36')); micHead.position.set(-0.76, 1.58, 0.78); set.add(micHead);
  // pile bin on a riser
  const BIN = [0.2, 0, -1.4];
  set.add(world.box({ size: [1.6, 0.4, 1.0], at: [BIN[0], 0.2, BIN[2]], color: '#2a1650' }));
  const binG = new THREE.Group(); binG.position.set(BIN[0], 0.4, BIN[2]); set.add(binG);
  binG.add(world.box({ size: [1.4, 0.04, 0.8], at: [0, 0.02, 0], color: '#3a2470' }));
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) binG.add(world.box({ size: [0.05, 0.9, 0.05], at: [sx * 0.68, 0.45, sz * 0.38], color: CYAN }));
  binG.add(world.box({ size: [1.4, 0.05, 0.05], at: [0, 0.9, 0.38], color: CYAN })); binG.add(world.box({ size: [1.4, 0.05, 0.05], at: [0, 0.9, -0.38], color: CYAN }));
  const glass = world.quad({ size: [1.34, 0.86], at: [0, 0.45, 0.39], material: new THREE.MeshBasicMaterial({ color: '#9fe8ff', transparent: true, opacity: 0.12, depthWrite: false }) }); glass.renderOrder = 4; binG.add(glass);
  binG.add(sign(1.1, 0.24, (c, w, h) => { c.fillStyle = INKC; rr(c, 0, 0, w, h, h * 0.4); c.fill(); txt(c, 'FILLER PILE', w / 2, h * 0.56, fit(c, 'FILLER PILE', h * 0.6, w * 0.86), YEL); }, { px: 320, at: [0, -0.2, 0.505], glowI: 0.4, order: 3 }));
  // word blocks
  const blocks = FE.map(([, s, col]) => { const b = wordBlock(s, col); b.visible = false; set.add(b); return b; });
  const landBursts = FE.map(([t0], i) => { const s = SLOT[i]; const bfx = fx.burst({ at: [s[0], s[1], s[2] + 0.15], t0: t0 + FLY, count: 16, speed: 1.6, gravity: 4, life: 0.5, color: '#fff2b0', mote: 0.03, intensity: 1.8, dir: [0, 1, 0.3], cone: 1.2, seed: 100 + i }); set.add(bfx); return bfx; });
  void landBursts;
  // "+1" floating over the board at each event
  const plus = sign(0.7, 0.4, (c, w, h) => { txt(c, '+1', w / 2, h / 2 + 4, h * 0.8, YEL, { stroke: INKC, sw: 10 }); }, { px: 200, at: [1.1, 3.4, -3.7], glowI: 0.6, order: 5 }); set.add(plus);
  // "SIRF UMM AUR AAH?" + red X
  const sirfPill = pill(1.7, 0.36, 'SIRF UMM AUR AAH?', { at: [0.2, 2.25, -1.25], bg: INKC, fg: '#ffffff', rim: YEL }); set.add(sirfPill);
  const sirfX = sign(0.62, 0.62, (c, w, h) => drawX(c, w, h), { px: 200, at: [0.2, 2.25, -1.18], order: 6 }); set.add(sirfX);
  // autopilot: tiny words leaking out of the mouth + thought bubble
  const TINY = ['like', 'toh', 'matlab', 'umm', 'basically', 'accha', 'haan', 'you know'];
  const tiny = TINY.map((s, i) => { const q = sign(0.32, 0.1, (c, w, h) => { c.fillStyle = [PINK, YEL, CYAN, LIME][i % 4]; rr(c, 0, 0, w, h, h * 0.45); c.fill(); txt(c, s, w / 2, h * 0.56, fit(c, s, h * 0.62, w * 0.86), INKC); }, { px: 240, order: 5 }); set.add(q); return q; });
  const bubble = sign(1.25, 0.8, (c, w, h) => {
    c.fillStyle = '#dcd4ee'; c.strokeStyle = INKC; c.lineWidth = 10;
    c.beginPath(); c.ellipse(w / 2, h * 0.42, w * 0.46, h * 0.36, 0, 0, 7); c.fill(); c.stroke();
    for (const [x, y, r] of [[0.2, 0.86, 0.06], [0.12, 0.96, 0.035]]) { c.beginPath(); c.arc(w * x, h * y, h * r, 0, 7); c.fill(); c.stroke(); }
    txt(c, 'DIMAAG:', w / 2, h * 0.3, h * 0.13, INKC); txt(c, 'AUTOPILOT', w / 2, h * 0.5, fit(c, 'AUTOPILOT', h * 0.17, w * 0.7), PINK);
  }, { px: 300, at: [-0.25, 2.25, 0.4], order: 6 }); set.add(bubble);
  // viewer side: cartoon ear + BRAKE stamps
  const VW = [0.8, 0.45, 4.8];
  const ear = sign(0.26, 0.35, (c, w, h) => {
    c.fillStyle = '#ffc9a8'; c.strokeStyle = INKC; c.lineWidth = 12;
    c.beginPath(); c.ellipse(w * 0.5, h * 0.48, w * 0.36, h * 0.42, 0, 0, 7); c.fill(); c.stroke();
    c.strokeStyle = '#e0907a'; c.lineWidth = 10; c.beginPath(); c.arc(w * 0.52, h * 0.46, w * 0.18, -2.2, 1.6); c.stroke();
  }, { px: 200, at: [VW[0] + 0.3, VW[1] + 1.3, VW[2] - 0.02], rot: [0, Math.PI - 0.5, 0], order: 5 }); set.add(ear);
  const earHalo = halo(PINK, 0.9, 0.4, [VW[0] + 0.36, VW[1] + 1.3, VW[2] - 0.1]); set.add(earHalo);
  const BRK = [T.ek1, T.ek2, 21.5];
  const brakes = BRK.map((t0, i) => { const q = sign(0.5, 0.5, (c, w, h) => drawOct(c, w, h, 'BRAKE'), { px: 220, at: [[0.62, 1.02, 0.82][i], VW[1] + 1.75 + i * 0.14, VW[2] - 0.55], rot: [0, Math.PI, (i - 1) * 0.15], glowI: 0.3, order: 6 }); set.add(q); return { q, t0 }; });
  const flyers = BRK.map((t0, i) => { const b = wordBlock(['TOH', 'LIKE', 'MATLAB'][i], [PURP, LIME, PINK][i]); b.scale.setScalar(0.7); set.add(b); return { b, t0 }; });
  BRK.forEach((t0, i) => set.add(fx.burst({ at: [VW[0] + 0.3, VW[1] + 1.45, VW[2] - 0.15], t0, count: 26, speed: 2, gravity: 3, life: 0.6, color: '#ffb0a0', mote: 0.03, intensity: 2, dir: [0, 0.6, -1], cone: 1.2, seed: 120 + i })));
  // "RUKNA MAT" stamp, BOLTE RAHO, APNE ANDAAZ
  const ruknaMat = sign(1.5, 0.5, (c, w, h) => drawStamp(c, w, h, 'RUKNA MAT!', YEL), { px: 300, at: [1.0, 2.45, 0.75], rot: [0, 0, 0.12], glowI: 0.35, order: 6 }); set.add(ruknaMat);
  const bolte = pill(1.0, 0.27, 'BOLTE RAHO', { at: [-0.85, 2.45, 1.1], bg: '#c81e74', fg: '#ffffff', rim: '#ffffff' }); set.add(bolte);
  const andaaz = pill(1.15, 0.27, 'APNE ANDAAZ MEIN', { at: [-0.8, 2.16, 1.15], bg: CYAN, fg: INKC, rim: '#ffffff' }); set.add(andaaz);
  set.add(P.embers({ center: [-0.9, 1.2, 0.6], size: [1.4, 0.2, 0.6], count: 40, rise: 1.4, life: 1.8, color: '#ffe680', intensity: 1.6, mote: 0.03, seed: 77 }));
  const emberHalo = halo(YEL, 2.0, 0.25, [-0.9, 1.6, 0.3]); set.add(emberHalo);
  // ShifuCut machine: descends over the pile, scans, vacuums
  const MC = new THREE.Group(); set.add(MC);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.07, 10, 44), neon(PURP, 1.3)); ring.rotation.x = Math.PI / 2; MC.add(ring);
  const head = world.box({ size: [1.2, 0.5, 0.6], at: [0, 0.55, 0], color: '#2a1a50' }); MC.add(head); ink(head, 0.015);
  MC.add(sign(1.08, 0.36, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, PURP); gr.addColorStop(1, PINK); c.fillStyle = gr; rr(c, 0, 0, w, h, h * 0.3); c.fill(); txt(c, 'ShifuCut', w / 2, h * 0.56, fit(c, 'ShifuCut', h * 0.6, w * 0.84), '#ffffff'); }, { px: 320, at: [0, 0.55, 0.305], glowI: 0.6, order: 3 }));
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.5, 18, 1, true), toon('#c8c8e0', { side: THREE.DoubleSide })); nozzle.position.y = 0.05; MC.add(nozzle);
  const nozGlow = halo(PURP, 1.4, 0.0, [0, -0.15, 0]); MC.add(nozGlow);
  for (const s of [-1, 1]) { const leg = world.box({ size: [0.06, 0.06, 1.6], at: [s * 0.55, 0.95, 0], color: '#20123c' }); leg.rotation.x = 0; MC.add(leg); }
  const cable = world.box({ size: [0.05, 4, 0.05], at: [0, 2.8, 0], color: '#2a2a3a' }); MC.add(cable);
  const scanner = glowQuad(0.06, 1.5, LIME, 2.0, { at: [0, 1.1, -1.0], soft: true }); set.add(scanner);
  const scanFan = glowQuad(1.2, 1.5, LIME, 0.25, { at: [0, 1.1, -1.02], soft: true }); set.add(scanFan);
  const tags = SLOT.map((s, i) => { const q = sign(0.5, 0.15, (c, w, h) => { c.fillStyle = INKC; rr(c, 0, 0, w, h, h * 0.45); c.fill(); c.strokeStyle = LIME; c.lineWidth = 6; rr(c, 3, 3, w - 6, h - 6, h * 0.4); c.stroke(); drawTick(c, w * 0.17, h * 0.48, h * 0.55); txt(c, 'FILLER', w * 0.6, h * 0.56, fit(c, 'FILLER', h * 0.6, w * 0.6), LIME); }, { px: 260, at: [s[0], s[1] + 0.2, s[2] + 0.12], glowI: 0.5, order: 7 }); set.add(q); return q; });
  // holo checklist: every kind of filler
  const KINDS = ['UMM', 'AAH', 'MATLAB', 'BASICALLY', 'LIKE', 'TOH', 'ACCHA', 'YOU KNOW'];
  const CL = [1.55, 2.05, -1.15];
  const clFrame = neonFrame(1.2, 1.75, { color: LIME, at: CL, intensity: 0.75 }); set.add(clFrame);
  const clBg = world.quad({ size: [1.14, 1.69], at: [CL[0], CL[1], CL[2] - 0.01], material: new THREE.MeshBasicMaterial({ color: '#0c1a10', transparent: true, opacity: 0.85, depthWrite: false }) }); clBg.renderOrder = 3; set.add(clBg);
  const clTitle = sign(1.05, 0.2, (c, w, h) => txt(c, 'FILLER SCAN', w / 2, h * 0.56, fit(c, 'FILLER SCAN', h * 0.7, w * 0.9), LIME), { px: 300, at: [CL[0], CL[1] + 0.7, CL[2] + 0.01], glowI: 0.6, order: 5 }); set.add(clTitle);
  const clRows = KINDS.map((s, i) => { const q = sign(1.0, 0.16, (c, w, h) => { drawTick(c, w * 0.1, h * 0.5, h * 0.6); txt(c, s, w * 0.2, h * 0.56, fit(c, s, h * 0.64, w * 0.75), '#ffffff', { align: 'left' }); }, { px: 300, at: [CL[0], CL[1] + 0.47 - i * 0.17, CL[2] + 0.01], glowI: 0.5, order: 5 }); set.add(q); return q; });
  const clT = (i) => T.har2 - 0.05 + i * 0.2;
  // vacuum swirl + TUMHARI BAAT
  const swirl = P.embers({ center: [0.2, 1.3, -1.4], size: [1.2, 0.4, 0.6], count: 60, rise: 2.4, life: 0.7, color: '#d8c8ff', intensity: 2.0, mote: 0.03, seed: 88 }); set.add(swirl);
  const baat = (() => { const g = wordBlock('TUMHARI BAAT', YEL); g.children[0].material = neon('#ffcf3c', 0.75); return g; })(); set.add(baat);
  const baatHalo = halo(YEL, 2.2, 0.18, [0.2, 1.3, -1.3]); set.add(baatHalo);
  set.add(fx.burst({ at: [0.2, 1.4, -1.2], t0: T.baat - 0.05, count: 50, speed: 2.4, gravity: 2, life: 0.9, color: '#fff2b0', mote: 0.04, intensity: 2.4, dir: [0, 1, 0.4], cone: 1.2, seed: 61 }));
  set.add(fx.burst({ at: [0.2, 2.6, -1.0], t0: T.shifu + 0.25, count: 60, speed: 3, gravity: 3, life: 0.9, color: '#e0d0ff', mote: 0.05, intensity: 2.6, dir: [0, -0.3, 1], cone: 1.3, seed: 62 }));
  // SAVE icon
  const saveIcon = sign(0.6, 0.76, (c, w, h) => { c.shadowColor = YEL; c.shadowBlur = 24; c.fillStyle = YEL; c.beginPath(); c.moveTo(w * 0.18, h * 0.08); c.lineTo(w * 0.82, h * 0.08); c.lineTo(w * 0.82, h * 0.92); c.lineTo(w * 0.5, h * 0.7); c.lineTo(w * 0.18, h * 0.92); c.closePath(); c.fill(); c.shadowBlur = 0; c.lineWidth = 8; c.strokeStyle = INKC; c.stroke(); txt(c, 'SAVE', w / 2, h * 0.4, h * 0.14, INKC); }, { px: 220, at: [0.2, 2.55, 0.2], glowI: 0.45, order: 6 }); set.add(saveIcon);
  // audience bleachers
  const AUD = [];
  const COLS = ['#ff6fb0', '#22d3ee', '#ffd23f', '#a3e635', '#ff8a2a', '#b28dff', '#ffffff'];
  for (let row = 0; row < 3; row++) {
    const z = 4.8 + row * 0.75, y = 0.45 * (row + 1);
    set.add(world.box({ size: [6.2, y, 0.75], at: [0, y / 2, z], color: row % 2 ? '#2a1650' : '#341c62' }));
    for (let k = 0; k < 7; k++) {
      const x = -2.4 + k * 0.8; if (row === 0 && k === 4) continue;
      const g = new THREE.Group(); g.position.set(x + (hash(k, row) - 0.5) * 0.15, y, z); set.add(g);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.5, 12), toon(COLS[(k + row * 2) % COLS.length])); body.position.y = 0.25; g.add(body);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), toon('#ffd9bf')); hd.position.y = 0.66; g.add(hd);
      const arm = world.box({ size: [0.07, 0.42, 0.07], at: [0.16, 0.75, 0], color: COLS[(k + row * 2) % COLS.length] }); arm.geometry.translate(0, 0.21 - 0.75 + 0.55, 0); g.add(arm);
      ink(body, 0.012); ink(hd, 0.012);
      AUD.push({ g, arm, seed: hash(k + 7, row + 3), base: y });
    }
  }
  // spot rigs + cones
  for (const [x, col] of [[-0.9, '#ffe6a8'], [1.3, '#bff3ff'], [0.2, '#ffb0e0']]) {
    set.add(world.box({ size: [0.25, 0.25, 0.3], at: [x, 5.2, 1.4], color: '#14101e' }));
    const cfx = fx.lightCone({ at: [x, 5.1, 1.35], dir: [0, -1, x === 0.2 ? -0.75 : -0.18], length: 4.8, radius: 1.0, color: col, opacity: 0.22, intensity: 1.0 }); set.add(cfx);
  }
  set.add(world.box({ size: [7, 0.12, 0.12], at: [0, 5.35, 1.4], color: '#2a2440' }));
  set.add(fx.dust({ center: [0, 2.4, 0.5], size: [5, 3, 4], count: 45, color: '#ffe0f0', mote: 0.016, intensity: 0.8 }));
  // lights
  set.add(world.ambient({ sky: '#ffe8f6', ground: '#3a2060', intensity: 0.42 }));
  set.add(world.spot({ from: [0.2, 4.6, 4.2], to: [0.2, 1.1, 0], color: '#fff4e8', intensity: 0.38, angle: 46, penumbra: 0.6, mapSize: 1024 }));
  const pinkPt = new THREE.PointLight(PINK, 2.2, 6, 1.6); pinkPt.position.set(-2.4, 2.6, 0.8); set.add(pinkPt);
  const cyanPt = new THREE.PointLight(CYAN, 2.2, 6, 1.6); cyanPt.position.set(2.6, 2.6, 0.8); set.add(cyanPt);

  const tmp = new THREE.Vector3();
  set.onUpdate((t) => {
    // counter / board
    const pollOn = t >= T.ab - 0.05;
    const n = countAt(t); digits.forEach((q, i) => { q.visible = !pollOn && i === n; });
    const last = FE.filter(([t0]) => t >= t0).pop();
    const dq = digits[n]; if (dq && last) { const a = t - last[0]; dq.scale.setScalar(1 + 0.18 * Math.exp(-a * 9)); }
    titleA.visible = !pollOn; titleB.visible = pollOn; pollBg.visible = pollOn;
    bars.forEach(({ g, bar, v, i }) => { g.visible = pollOn; const u = E.outBack(seg(t, T.batao + i * 0.12, T.batao + 0.9 + i * 0.12), 1.6); bar.scale.y = Math.max(0.001, u * v * (0.75 + 0.06 * Math.sin(t * 5 + i)) + (i === 0 && t > T.favourite ? 0.12 * E.outCubic(seg(t, T.favourite, T.favourite + 0.5)) : 0)); });
    // bulbs chase
    const ph = Math.floor(t * 8); const fast = t > T.key;
    bulbs.forEach((b, i) => { b.material = ((i + ph) % 3 === 0 || (fast && (i + ph) % 2 === 0)) ? bulbOn : bulbOff; });
    // +1
    { const a = last ? t - last[0] : 9; plus.visible = a < 0.6 && !pollOn; if (plus.visible) { plus.position.y = 3.4 + a * 0.6; plus.scale.setScalar(pop(t, last[0], 0.2) * (1 - seg(a, 0.4, 0.6))); } }
    // blocks: fly from mouth, land in slot, tagged, vacuumed
    blocks.forEach((b, i) => {
      const [t0] = FE[i]; const s = SLOT[i]; const small = i >= 10 ? 0.62 : FE[i][1].length > 10 ? 0.8 : 1;
      if (t < t0) { b.visible = false; return; }
      const vt = vacT(i);
      if (t > vt + 0.45) { b.visible = false; return; }
      b.visible = true;
      const a = t - t0; let x, y, z, sc = small, rx = 0, ry = 0, rz = s[3];
      const start = i === 0 ? [-2.0, 2.2, 0.8] : MOUTH;
      if (a < 0.12) { const u = a / 0.12; x = start[0] + 0.15 * u; y = start[1] + 0.05 * u; z = start[2] + 0.15 * u; sc = small * E.outBack(u, 3) * 1.2; rz = 0; }
      else if (a < 0.12 + FLY) { const u = (a - 0.12) / FLY; const ue = E.inOutSine(u); x = lerp(start[0] + 0.15, s[0], ue); z = lerp(start[2] + 0.15, s[2], ue); y = lerp(start[1] + 0.05, s[1], u) + Math.sin(u * Math.PI) * 0.75; rx = (1 - u) * 3.2; rz = lerp(0, s[3], u); sc = small * (1.2 - 0.2 * u); }
      else { x = s[0]; y = s[1]; z = s[2]; const [sx, sy] = P.squash(t, t0 + 0.12 + FLY, -0.35); b.scale.set(small * sx, small * sy, small); }
      if (t > 30.9 && t < vt) { y += Math.sin(t * 40 + i) * 0.006 * clamp01((t - 32.8) * 2); }
      if (t >= vt) { const v = seg(t, vt, vt + 0.45); const ve = v * v; x = lerp(s[0], NOZ[0], ve); y = lerp(s[1], NOZ[1], ve); z = lerp(s[2], NOZ[2], ve); sc = small * (1 - ve * 0.9); ry = v * 8; }
      b.position.set(x, y, z); b.rotation.set(rx, ry, rz);
      if (a < 0.12 + FLY || t >= vt) b.scale.setScalar(sc);
    });
    // SIRF UMM AUR AAH? + X
    setS(sirfPill, t > T.sirf - 0.05 && t < 14.85 ? pop(t, T.sirf - 0.05, 0.3) : 0); sirfPill.position.y = 2.25 + bob(t, 0.02, 0.8);
    setS(sirfX, t > T.nahi && t < 14.85 ? pop(t, T.nahi, 0.2, 3) : 0); sirfX.position.y = sirfPill.position.y;
    // autopilot words
    const auto = t > 14.85 && t < 18.45;
    tiny.forEach((q, i) => {
      if (!auto) { q.visible = false; return; }
      const per = 1.3, ph0 = i / tiny.length; const u = ((t - 14.85) / per + ph0) % 1; const r = mulberry32(i * 13 + Math.floor((t - 14.85) / per + ph0));
      const dx = (r() - 0.5) * 1.4, dy = 0.4 + r() * 0.6;
      q.position.set(MOUTH[0] + dx * u + 0.1, MOUTH[1] + dy * u, MOUTH[2] + 0.2 + u * 0.5); q.rotation.z = (r() - 0.5) * 0.6;
      setS(q, Math.sin(u * Math.PI) * 1.1);
    });
    setS(bubble, t > T.bina - 0.1 && t < 18.45 ? pop(t, T.bina - 0.1, 0.35) : 0); bubble.position.y = 2.25 + bob(t, 0.03, 0.6);
    // ear + BRAKE stamps + flyers
    const earOn = t > T.kaan - 0.05 && t < 21.6; setS(ear, earOn ? pop(t, T.kaan - 0.05, 0.3) * (1 + 0.15 * BRK.reduce((m, h) => m + (t > h ? Math.exp(-(t - h) * 8) : 0), 0)) : 0); earHalo.visible = earOn;
    brakes.forEach(({ q, t0 }) => setS(q, t > t0 && t < 21.6 ? pop(t, t0, 0.2, 3) : 0));
    flyers.forEach(({ b, t0 }, i) => {
      const a0 = t0 - 0.55; if (t < a0 || t > t0) { b.visible = false; return; }
      b.visible = true; const u = seg(t, a0, t0); const ue = E.inOutSine(u);
      b.position.set(lerp(MOUTH[0], VW[0] + 0.3, ue), lerp(MOUTH[1], VW[1] + 1.45, u) + Math.sin(u * Math.PI) * 0.8, lerp(MOUTH[2], VW[2] - 0.15, ue)); b.rotation.set(u * 4, u * 2, 0.2 * i); b.scale.setScalar(0.7);
    });
    // rukna mat / bolte raho / andaaz
    setS(ruknaMat, t > T.rukna - 0.05 && t < 28.45 ? 1 + 1.3 * (1 - E.outCubic(seg(t, T.rukna - 0.05, T.rukna + 0.15))) : 0);
    setS(bolte, t > T.bolte - 0.05 && t < 30.8 ? pop(t, T.bolte - 0.05, 0.3) : 0); bolte.position.y = 2.45 + bob(t, 0.03, 0.7);
    setS(andaaz, t > T.andaaz - 0.05 && t < 30.8 ? pop(t, T.andaaz - 0.05, 0.3) : 0); andaaz.position.y = 2.16 + bob(t, 0.03, 0.7, 0.3);
    emberHalo.visible = t > T.bolte && t < 30.8;
    // ShifuCut machine
    const mOn = t > 30.6 && t < 38.6;
    MC.visible = mOn;
    const my = 2.55 + (1 - E.outBack(seg(t, T.shifu - 0.2, T.shifu + 0.35), 1.4)) * 4.5 + (t > T.daalo ? bob(t, 0.04, 0.5) : 0);
    MC.position.set(NOZ[0], my - 0.3, NOZ[2]);
    ring.rotation.z = t * 1.5; ring.material.color.set(t > 36.6 ? PINK : PURP).multiplyScalar(1.3);
    nozGlow.visible = t > 36.6; nozGlow.scale.setScalar(1.2 + 0.3 * Math.sin(t * 20));
    const scanOn = t > 32.75 && t < 34.45; const sx = lerp(-0.6, 1.05, E.inOutSine(seg(t, 32.8, 34.3)));
    scanner.visible = scanOn; scanFan.visible = scanOn; scanner.position.x = sx; scanFan.position.x = sx - 0.6; scanFan.scale.x = 0.5;
    tags.forEach((q, i) => { const s = SLOT[i]; const on = t > tagT(i) && t < vacT(i); setS(q, on ? pop(t, tagT(i), 0.22, 3) : 0); q.position.set(s[0], s[1] + 0.2 + bob(t, 0.015, 1, i * 0.2), s[2] + 0.12); });
    const clOn = t > T.har2 - 0.25 && t < 36.7; clFrame.visible = clOn; clBg.visible = clOn; setS(clTitle, clOn ? pop(t, T.har2 - 0.25, 0.3) : 0);
    clRows.forEach((q, i) => setS(q, clOn && t > clT(i) ? pop(t, clT(i), 0.2, 3) : 0));
    swirl.object.visible = t > 36.65 && t < 37.9;
    // TUMHARI BAAT rises
    const bOn = t > T.tumhari - 0.15 && t < 38.7; baat.visible = bOn; baatHalo.visible = bOn;
    if (bOn) { const u = E.outBack(seg(t, T.tumhari - 0.15, T.tumhari + 0.35), 2); baat.position.set(0.2, 1.0 + u * 0.55, -1.2); baat.scale.setScalar(Math.max(0.01, u * 1.25)); baat.rotation.y = Math.sin(t * 2) * 0.15; baatHalo.position.copy(baat.position); }
    // save icon
    setS(saveIcon, t > T.save - 0.05 && t < T.comment + 0.25 ? E.outBack(seg(t, T.save - 0.05, T.save + 0.3), 2.5) * popOut(t, T.comment) : 0); saveIcon.position.y = 2.55 + bob(t, 0.03, 0.7);
    // neon MATLAB
    keySign.visible = t > T.key && ignite(t, T.key, 0.2, 9) > 0; keySign.scale.setScalar(t > T.key ? 0.7 + 0.3 * E.outBack(seg(t, T.key, T.key + 0.3), 3) : 1);
    keyHalo.visible = keySign.visible; keyHalo.scale.setScalar(4.4 + Math.sin(t * 6) * 0.4);
    // audience
    AUD.forEach(({ g, arm, seed, base }) => {
      const vote = t > T.batao + seed * 0.6 && t < 46.7;
      g.position.y = base + Math.abs(Math.sin(t * (3 + seed * 3) + seed * 9)) * (vote ? 0.05 : 0.015);
      arm.rotation.z = vote ? 2.8 + Math.sin(t * 9 + seed * 7) * 0.35 : 0.1;
    });
    pinkPt.intensity = 2 + 0.8 * Math.sin(t * 2.2); cyanPt.intensity = 2 + 0.8 * Math.sin(t * 2.2 + 2);
    void tmp;
  });
  return set;
}

// ---------------------------------------------------------------- SET: the "reel" road (car + ten brake bumps)
const BUMP0 = 6, BUMP_GAP = 2.8, NB = 10;
const D_JERK = (27.1 - T.brake1) / NB;
// treadmill distance travelled
function travel(t) {
  if (t < T.brake1) return BUMP0 - 7 * (T.brake1 - t);
  if (t < 27.1) { const k = Math.floor((t - T.brake1) / D_JERK), u = ((t - T.brake1) / D_JERK) % 1; return BUMP0 + BUMP_GAP * (k + E.inOutCubic(u)); }
  const S1 = BUMP0 + BUMP_GAP * NB;
  if (t < 38.4) return S1;
  return S1 + 16 * (t - 38.4) + 2 * Math.max(0, t - 40.6) ** 2;
}
const jerkU = (t) => (t >= T.brake1 && t < 27.1 ? ((t - T.brake1) / D_JERK) % 1 : -1);
const braking = (t) => { const u = jerkU(t); return u >= 0 && (u > 0.6 || u < 0.12); };
const smooth = (t) => t > 38.4;

function road() {
  const set = new Set3D({
    background: '#8fd8ff', fog: { color: '#cfefff', density: 0.012 },
    grade: { vignette: 0.24, vignetteColor: '#2a1a50', saturation: 1.14, contrast: 1.04 },
    bloom: { strength: 0.55, radius: 0.45, threshold: 1.0 }, charTint: '#ffffff',
  });
  set.add(world.sky({ top: '#4fb6ff', bottom: '#ffe7f3', clouds: 26, seed: 5 }));
  set.add(world.ground({ radius: 80, color: '#7fd66a' }));
  set.add(world.hills({ count: 12, radius: 48, color: '#5cc25a', height: 7, seed: 6 }));
  set.add(world.box({ size: [3.2, 0.04, 200], at: [0, 0.02, -60], color: '#3c3a52', shadow: false }));
  for (const x of [-1.5, 1.5]) set.add(world.box({ size: [0.08, 0.05, 200], at: [x, 0.03, -60], color: '#ffffff', shadow: false }));
  const scroll = new THREE.Group(); set.add(scroll);
  // dashes + trees (wrapping)
  const WR = [];
  const L = 56;
  for (let i = 0; i < 18; i++) { const d = world.box({ size: [0.1, 0.05, 1.2], at: [0, 0.035, 0], color: '#ffffff', shadow: false }); set.add(d); WR.push({ o: d, z0: -i * 3.1, x: 0, y: 0.035 }); }
  const r = mulberry32(31);
  for (let i = 0; i < 16; i++) {
    const g = new THREE.Group(); set.add(g);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.8, 8), toon('#8a5a3a')); trunk.position.y = 0.4; g.add(trunk);
    const crown = new THREE.Mesh(new THREE.SphereGeometry(0.55 + r() * 0.25, 14, 10), toon(['#2fbf5a', '#52d16a', '#ff8fc8', '#ffd23f'][i % 4])); crown.position.y = 1.15; g.add(crown); ink(crown, 0.02);
    WR.push({ o: g, z0: -i * 3.5 - r(), x: (i % 2 ? 1 : -1) * (2.6 + r() * 2.5), y: 0 });
  }
  // bumps + filler tags
  const bumpTex = world.drawnTexture(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#1a1a1a' : '#ffd23f'; g.beginPath(); g.moveTo(i * 32, 0); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 16, h); g.lineTo(i * 32 - 16, h); g.closePath(); g.fill(); } });
  const BTAG = ['MATLAB', 'BASICALLY', 'LIKE', 'TOH', 'ACCHA', 'UMM', 'HAAN TOH', 'YOU KNOW', 'AAH', 'WO KYA HAI NA'];
  const bumps = BTAG.map((s, k) => {
    const g = new THREE.Group(); scroll.add(g);
    const b = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.14, 0.42), new THREE.MeshToonMaterial({ map: bumpTex, gradientMap: null })); b.position.y = 0.07; g.add(b); ink(b, 0.012);
    const post = world.box({ size: [0.05, 0.9, 0.05], at: [1.9, 0.45, 0], color: '#ffffff' }); g.add(post);
    const tag = sign(0.95, 0.3, (c, w, h) => drawBlockFace(c, w, h, s, [PINK, YEL, LIME, PURP, CYAN, '#b8b8c8', CYAN, ORNG, '#b8b8c8', YEL][k]), { px: 300, at: [1.9, 1.05, 0], rot: [0, -0.5, 0], order: 3 }); g.add(tag);
    return { g, z: -(BUMP0 + BUMP_GAP * k) };
  });
  // the car (faces -z), with the viewer riding in it
  const car = new THREE.Group(); set.add(car);
  const body = world.box({ size: [1.05, 0.42, 2.0], at: [0, 0.48, 0], color: '#ff4d6d' }); car.add(body); ink(body, 0.02);
  const hood = world.box({ size: [1.0, 0.12, 0.6], at: [0, 0.72, -0.7], color: '#ff6d86' }); car.add(hood);
  const seatBack = world.box({ size: [0.9, 0.45, 0.12], at: [0, 0.85, 0.35], color: '#2a1a40' }); car.add(seatBack);
  const shield = world.quad({ size: [0.95, 0.36], at: [0, 0.92, -0.42], rot: [-0.5, 0, 0], material: new THREE.MeshBasicMaterial({ color: '#bfeaff', transparent: true, opacity: 0.35, depthWrite: false }) }); shield.renderOrder = 4; car.add(shield);
  const wheels = [];
  for (const [x, z] of [[-0.55, -0.65], [0.55, -0.65], [-0.55, 0.65], [0.55, 0.65]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.18, 16), toon('#1a1a24')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.24, z); car.add(w); const hub = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.06), toon('#d8d8e8')); hub.position.set(x > 0 ? 0.1 : -0.1, 0, 0); w.add(hub); wheels.push(w); }
  for (const x of [-0.35, 0.35]) car.add(world.box({ size: [0.2, 0.1, 0.04], at: [x, 0.55, -1.01], material: neon('#fff6c0', 1.3), shadow: false }));
  const brakeL = [-0.38, 0.38].map((x) => { const m = world.box({ size: [0.24, 0.1, 0.04], at: [x, 0.58, 1.01], material: neon('#ff1e2e', 0.4), shadow: false }); car.add(m); return m; });
  const brakeHalos = [-0.38, 0.38].map((x) => { const h = halo('#ff2030', 0.7, 0.8, [x, 0.58, 1.05]); car.add(h); return h; });
  car.add(sign(0.42, 0.16, (c, w, h) => { c.fillStyle = '#ffffff'; rr(c, 0, 0, w, h, h * 0.2); c.fill(); c.lineWidth = 6; c.strokeStyle = INKC; c.stroke(); txt(c, 'REEL', w / 2, h * 0.58, h * 0.7, INKC); }, { px: 220, at: [0, 0.42, 1.012], order: 2 }));
  const brakeSign = sign(0.62, 0.62, (c, w, h) => drawOct(c, w, h, 'BRAKE!'), { px: 220, at: [0.0, 2.15, 0.5], glowI: 0.3, order: 6 }); car.add(brakeSign);
  // pills + stamps
  const tenPill = sign(2.8, 0.72, (c, w, h) => drawStamp(c, w, h, '10 BRAKE / MINUTE', RED), { px: 320, at: [0.9, 3.0, -5.5], glowI: 0.3, order: 6 }); set.add(tenPill);
  const zeroPill = sign(1.4, 0.45, (c, w, h) => drawStamp(c, w, h, '0 BRAKE', LIME), { px: 320, at: [1.4, 2.2, -2.5], rot: [0, -0.9, 0], glowI: 0.35, order: 6 }); set.add(zeroPill);
  const STAMPS = [['TEZ', T.tez, ORNG, [-0.6, 2.35, -2.0], -0.18], ['SAAF', T.saaf, CYAN, [0.6, 2.0, -2.3], 0.14], ['SUNNE LAYAK', T.sunne, LIME, [0, 2.85, -2.6], -0.05]];
  const stamps = STAMPS.map(([s, t0, col, at, rz]) => { const q = sign(s.length > 5 ? 1.8 : 1.1, 0.5, (c, w, h) => drawStamp(c, w, h, s, col), { px: 320, at, rot: [0, 0, rz], glowI: 0.35, order: 6 }); set.add(q); return { q, t0 }; });
  const sl = P.speedLines({ center: [0, 1.0, -2], size: [5, 2.4, 26], count: 70, speed: 40, len: 2.6, color: '#ffffff', intensity: 0.8 }); set.add(sl);
  STAMPS.forEach(([, t0, , at], i) => set.add(fx.burst({ at, t0, count: 30, speed: 2.4, gravity: 3, life: 0.6, color: '#ffffff', mote: 0.04, intensity: 2, dir: [0, 0.4, 1], cone: 1.2, seed: 140 + i })));
  set.add(world.ambient({ sky: '#ffffff', ground: '#7fae7a', intensity: 0.55 }));
  set.add(world.sun({ from: [5, 9, 4], to: [0, 0, -3], color: '#fff2dc', intensity: 0.6, area: 10 }));

  set.onUpdate((t) => {
    const s = travel(t);
    // wrap scenery toward +z
    WR.forEach(({ o, z0, x, y }) => { let z = ((z0 + s) % L + L) % L; z = z - L + 8; o.position.set(x, y, z); });
    // bumps (vanish once ShifuCut cleans them)
    bumps.forEach(({ g, z }) => { g.visible = t < 30; g.position.z = z + s; });
    // car motion
    const u = jerkU(t); const hit = u >= 0 ? Math.exp(-u * 10) : 0; const brk = braking(t);
    const pitch = u >= 0 ? (u > 0.6 ? -0.06 * seg(u, 0.6, 1) : 0) + 0.09 * hit * Math.sin(u * 30) : 0;
    car.rotation.x = -pitch; car.position.y = u >= 0 ? 0.05 * hit : (smooth(t) ? 0.015 * Math.sin(t * 30) : 0);
    car.position.x = smooth(t) ? Math.sin(t * 1.6) * 0.05 : 0;
    wheels.forEach((w) => { w.rotation.x = -s / 0.24; });
    brakeL.forEach((m) => m.material.color.set(brk ? '#ff1e2e' : '#5a1018').multiplyScalar(brk ? 2.2 : 1));
    brakeHalos.forEach((h) => { h.visible = brk; });
    const bk = brk && t < 27.1; setS(brakeSign, bk ? 1 + 0.1 * Math.sin(t * 30) : 0);
    sl.object.visible = smooth(t);
    setS(tenPill, t > T.das - 0.05 && t < 24.75 ? pop(t, T.das - 0.05, 0.3, 3) : 0);
    setS(zeroPill, t > T.brake2 - 0.05 && t < 40.6 ? pop(t, T.brake2 - 0.05, 0.3, 3) : 0);
    stamps.forEach(({ q, t0 }) => setS(q, t > t0 - 0.03 && t < 43.5 ? 1 + 1.2 * (1 - E.outCubic(seg(t, t0 - 0.03, t0 + 0.14))) : 0));
  });
  return set;
}

// ---------------------------------------------------------------- shots
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const dis = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const GEAR = {};
const clicker = () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.2, 0.06), toon('#2a2a36')); g.add(b); const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12), neon(RED, 1.4)); btn.rotation.x = Math.PI / 2; btn.position.set(0, 0.04, 0.04); g.add(btn); return g; };
const hostGear = (ctx) => { if (ctx.cast.host) P.wear(ctx.cast.host, 'R', GEAR.c ??= clicker()); };
const ME = { at: [-0.9, 0, 0.25], face: 4 };
const HOST = { at: [1.3, 0, 0.25], face: -14 };
const VIEW = { at: [0.8, 0.45, 4.8], face: 180 };
const talkMe = (a, b) => ({ talk: [[a, b]] });
const TALK_A = ['pointFwd', { headTilt: 6 }], TALK_B = ['holdOut', { headNod: 6 }], TALK_C = ['shrug', { headTilt: -6 }];
const SEAT_JOLT = ['sit', { lean: -14, headNod: -16, armL: [62, 10, 122, 12], armR: [62, 10, 122, 12] }];
const SEAT = ['sit', { headNod: 2 }];
const SEAT_CHEER = ['sit', { armL: [126, 4, 166, 2], armR: [126, 4, 166, 2], lean: -6 }];

export default defineVideo({
  cast: {
    me: { size: 0.5, body: { color: '#ff4fa0', pattern: 'buttons', accent: '#ffd23f', width: 0.66 }, hair: { style: 'bowl', color: '#2a1a24' }, expr: 'happy' },
    host: { size: 0.52, body: { color: '#1f2a55', pattern: 'tie', accent: '#ffd23f', width: 0.68 }, hair: { style: 'tophat', color: '#14101e' }, expr: 'excited' },
    viewer: { size: 0.46, body: { color: '#22b8d8', pattern: 'plain', width: 0.64 }, hair: { style: 'cap', color: '#ffd23f' }, expr: 'neutral' },
  },
  sets: { stage, road },

  shots: [
    // ---- HOOK: the host asks you, point-blank
    cut({ id: 'hostAsk', set: 'stage', start: 0,
      camera: [{ t: 0, pos: [0.95, 1.78, 3.3], look: [1.3, 1.6, 0.25], fov: 44, push: 0.12, arc: -0.8 }],
      update: P.chain(hostGear, P.camFx({ punch: [[0.02, 0.1, 0.25], [T.kitni, 0.1, 0.18]], hits: [0.02], hitAmp: 0.04, dutch: -5 })),
      actors: { host: { ...HOST, face: 8, track: [{ t: 0, pose: ['pointFwd', { headTilt: 8 }], expr: 'excited' }, { t: 1.0, pose: ['pointFwd', { lean: 8, headNod: -6 }], expr: 'smug' }], talk: [[0.05, 1.62]] } },
    }),
    cut({ id: 'board1', set: 'stage', start: 1.65,
      camera: [{ t: 1.6, pos: [0.15, 2.05, 1.2], look: [0.05, 2.5, -3.9], fov: 52, push: 0.08, arc: 0.6 }],
      update: P.camFx({ punch: [[T.matlab0 + 0.6, 0.12, 0.2]], hits: [T.matlab0 + 0.6], hitAmp: 0.04 }),
    }),
    cut({ id: 'gino', set: 'stage', start: 3.05,
      camera: [{ t: 3.0, pos: [0.2, 1.6, 3.4], look: [1.3, 1.65, 0.3], fov: 46, push: 0.1, arc: 1.4 }],
      update: P.chain(hostGear, P.camFx({ punch: [[T.gino, 0.14, 0.2]], hits: [T.gino], hitAmp: 0.04, dutch: 7 })),
      actors: { host: { ...HOST, face: -24, track: [{ t: 3.0, pose: 'holdUp', expr: 'excited' }, { t: T.gino, pose: ['holdUp', { lean: 10, headNod: -8 }], expr: 'excited' }], talk: [[3.2, 3.95]] } },
    }),
    // ---- FILLER BARRAGE
    cut({ id: 'barrage1', set: 'stage', start: 4.0,
      camera: [{ t: 3.95, pos: [-2.9, 1.85, 3.5], look: [-0.55, 1.55, -0.1], fov: 50, push: 0.08, arc: 1.0 }],
      update: P.camFx({ punch: [[T.matlab1, 0.08, 0.15], [T.mera, 0.08, 0.15]], shake: 0.004 }),
      actors: { me: { ...ME, face: 24, track: P.loop({ t0: 3.95, t1: 6.0, poses: [TALK_A, TALK_B, TALK_C], every: 9, exprs: ['happy', 'excited', 'excited'] }), ...talkMe(4.1, 5.95) } },
    }),
    cut({ id: 'barrage2', set: 'stage', start: 5.95,
      camera: [{ t: 5.9, pos: [1.5, 2.25, 3.5], look: [-0.55, 1.45, -0.4], fov: 58, push: 0.06, arc: -1.2 }],
      update: P.camFx({ punch: [[T.basically, 0.1, 0.15], [T.like, 0.08, 0.15], [T.youknow, 0.08, 0.15]] }),
      actors: { me: { ...ME, track: P.loop({ t0: 5.9, t1: 7.95, poses: [TALK_B, TALK_C, TALK_A], every: 8, exprs: ['excited', 'excited', 'happy'] }), ...talkMe(5.95, 7.9) } },
    }),
    cut({ id: 'pileTop', set: 'stage', start: 7.9,
      camera: [{ t: 7.85, pos: [0.25, 4.9, 0.9], look: [0.2, 1.0, -1.45], fov: 44, push: 0.06, arc: 2.5 }],
      update: P.camFx({ punch: [[T.toh + 0.7, 0.07, 0.15], [T.haanToh + 0.7, 0.07, 0.15]], hits: [T.toh + 0.74, T.haanToh + 0.74], hitAmp: 0.02 }),
    }),
    cut({ id: 'wideStage', set: 'stage', start: 9.95,
      camera: [{ t: 9.9, pos: [0.1, 2.1, 4.1], look: [0.15, 1.75, -1.2], fov: 64, push: 0.1, arc: 1.2 }],
      update: P.camFx({ punch: [[T.accha, 0.06, 0.15], [T.wo, 0.08, 0.15]] }),
      actors: {
        me: { ...ME, track: P.loop({ t0: 9.9, t1: 11.9, poses: [TALK_C, TALK_A, TALK_B], every: 8, exprs: ['excited', 'excited', 'happy'] }), ...talkMe(9.95, 11.85) },
        host: { ...HOST, track: [{ t: 9.9, pose: 'holdUp', expr: 'surprised' }] },
      },
    }),
    cut({ id: 'ummAah', set: 'stage', start: 11.85,
      camera: [{ t: 11.8, pos: [0.9, 2.15, 1.7], look: [0.2, 1.7, -1.4], fov: 52, push: 0.07, arc: -1.6 }],
      update: P.camFx({ punch: [[T.umm + 0.7, 0.06, 0.15], [T.aah + 0.7, 0.06, 0.15], [T.nahi, 0.12, 0.2]], hits: [T.nahi], hitAmp: 0.04 }),
    }),
    // ---- AUTOPILOT
    cut({ id: 'autopilot', set: 'stage', start: 14.8,
      camera: [{ t: 14.75, pos: [-2.6, 1.85, 2.7], look: [-0.8, 1.72, 0.3], fov: 44, push: 0.08, arc: 1.4 }],
      update: P.camFx({ punch: [[T.chhote, 0.08, 0.2]] }),
      actors: { me: { ...ME, face: 28, track: P.loop({ t0: 14.75, t1: 16.45, poses: [TALK_A, TALK_B], every: 10, exprs: ['bored', 'neutral'] }), ...talkMe(14.85, 16.4) } },
    }),
    cut({ id: 'binaSoche', set: 'stage', start: 16.4,
      camera: [{ t: 16.35, pos: [-0.35, 1.95, 3.5], look: [-0.62, 1.95, 0.3], fov: 48, push: 0.08, arc: -1.0 }],
      update: P.camFx({ punch: [[T.bina, 0.1, 0.2]], dutch: (t) => 4 * Math.sin(t * 2) }),
      actors: { me: { ...ME, track: [{ t: 16.35, pose: ['shrug', { headTilt: 10 }], expr: 'closed' }, { t: T.soche, pose: ['holdOut', { headTilt: -8 }], expr: 'closed' }], ...talkMe(16.45, 18.4) } },
    }),
    // ---- VIEWER'S EAR
    cut({ id: 'ear', set: 'stage', start: 18.45,
      camera: [{ t: 18.4, pos: [1.0, 1.85, 1.6], look: [0.82, 1.5, 4.8], fov: 52, push: 0.08, arc: 1.2 }],
      update: P.camFx({ punch: [[T.kaan, 0.1, 0.2], [T.ek1, 0.06, 0.15], [T.ek2, 0.06, 0.15]], hits: [T.ek1, T.ek2, 21.5], hitAmp: 0.03 }),
      actors: {
        viewer: { ...VIEW, track: [{ t: 18.4, pose: SEAT, expr: 'neutral' }, ...[T.ek1, T.ek2, 21.5].flatMap((h) => [{ t: h, pose: SEAT_JOLT, expr: 'surprised' }, { t: h + 0.25, pose: SEAT, expr: 'worried' }])] },
        me: { ...ME, track: [{ t: 18.4, pose: TALK_A, expr: 'happy' }], ...talkMe(18.45, 21.55) },
      },
    }),
    // ---- THE REEL ROAD: ten brakes
    cut({ id: 'roadBrake', set: 'road', start: 21.6,
      camera: [{ t: 21.55, pos: [2.3, 0.9, -3.2], look: [0, 0.7, 0.2], fov: 50, push: 0.06, arc: 0.8 }],
      update: P.camFx({ punch: [[T.brake1, 0.12, 0.2]], hits: [T.brake1], hitAmp: 0.05 }),
      actors: { viewer: { at: [0, 0.1, 0.3], face: 180, track: [{ t: 21.55, pose: SEAT, expr: 'happy' }, { t: T.brake1, pose: SEAT_JOLT, expr: 'surprised' }, { t: T.brake1 + 0.3, pose: SEAT, expr: 'worried' }] } },
    }),
    cut({ id: 'aerial', set: 'road', start: 22.75,
      camera: [{ t: 22.7, pos: [3.2, 7.5, 3.0], look: [0, 0, -9], fov: 54, push: 0.05, arc: 1.5 }],
      update: P.camFx({ punch: [[T.das, 0.08, 0.2]] }),
      actors: { viewer: { at: [0, 0.1, 0.3], face: 180, track: [{ t: 22.7, pose: SEAT, expr: 'worried' }] } },
    }),
    cut({ id: 'rukRuk', set: 'road', start: 24.7,
      camera: [{ t: 24.65, pos: [1.2, 2.3, 4.7], look: [0, 0.9, -1.6], fov: 52, push: 0.06, arc: -0.6 }],
      update: P.camFx({ punch: [[T.ruk1, 0.1, 0.12], [T.ruk2, 0.1, 0.12]], hits: Array.from({ length: 5 }, (_, k) => +(T.brake1 + D_JERK * (6 + k)).toFixed(2)), hitAmp: 0.05 }),
      actors: { viewer: { at: [0, 0.1, 0.3], face: 180, track: P.loop({ t0: 24.65, t1: 27.1, poses: [SEAT_JOLT, SEAT, SEAT, SEAT], every: 4, exprs: ['surprised', 'worried', 'worried', 'sad'] }) } },
    }),
    // ---- RUKNA MAT, BOLTE RAHO
    cut({ id: 'ruknaMat', set: 'stage', start: 27.1,
      camera: [{ t: 27.05, pos: [1.9, 1.55, 3.3], look: [0.8, 1.85, 0.3], fov: 52, push: 0.1, arc: 1.0 }],
      update: P.chain(hostGear, P.camFx({ punch: [[T.rukna, 0.14, 0.2]], hits: [T.rukna + 0.1], hitAmp: 0.06, dutch: -6 })),
      actors: { host: { ...HOST, face: -30, track: P.anticipate(T.rukna, ['pointFwd', { lean: 12, headNod: -8 }], { expr: 'furious' }), talk: [[27.2, 28.3]] } },
    }),
    cut({ id: 'bolteRaho', set: 'stage', start: 28.45,
      camera: [{ t: 28.4, pos: [-0.85, 1.5, 3.9], look: [-0.8, 1.85, 0.3], fov: 56, push: 0.1, arc: -1.8 }],
      update: P.camFx({ punch: [[T.bolte, 0.08, 0.2], [T.andaaz, 0.08, 0.2]] }),
      actors: { me: { ...ME, face: 0, track: [...P.loop({ t0: 28.4, t1: 29.7, poses: [TALK_A, ['hips', { headTilt: 8 }], TALK_B], every: 8, exprs: ['smug', 'excited', 'happy'] }), { t: T.andaaz, pose: ['cheer', { headTilt: 6 }], expr: 'excited' }, { t: 30.3, pose: ['hips', { headTilt: -6 }], expr: 'smug' }], ...talkMe(28.5, 30.75) } },
    }),
    // ---- SHIFUCUT
    cut({ id: 'machine', set: 'stage', start: 30.8,
      camera: [{ t: 30.75, pos: [0.3, 1.0, 2.7], look: [0.2, 2.5, -1.4], fov: 58, push: 0.06, arc: 0.8 }],
      update: P.camFx({ punch: [[T.shifu + 0.3, 0.12, 0.22]], hits: [T.shifu + 0.35], hitAmp: 0.07 }),
    }),
    cut({ id: 'scan', set: 'stage', start: 32.75,
      camera: [{ t: 32.7, pos: [0.3, 2.1, 1.95], look: [0.2, 1.25, -1.4], fov: 52, push: 0.06, arc: -1.4 }],
      update: P.camFx({ punch: [[T.umm2, 0.06, 0.15]] }),
    }),
    cut({ id: 'checklist', set: 'stage', start: 34.4,
      camera: [{ t: 34.35, pos: [1.2, 2.1, 2.5], look: [0.95, 1.6, -1.3], fov: 52, push: 0.07, arc: 1.2 }],
      update: P.camFx({ punch: [[T.filler, 0.06, 0.15], [T.pehchaanta, 0.08, 0.2]] }),
    }),
    cut({ id: 'vacuum', set: 'stage', start: 36.65,
      camera: [{ t: 36.6, pos: [-0.9, 1.6, 2.3], look: [0.2, 1.8, -1.4], fov: 56, push: 0.1, arc: 1.6 }],
      update: P.camFx({ shake: (t) => (t < 37.7 ? 0.012 : 0.002), punch: [[T.tumhari, 0.1, 0.25]], hits: [T.baat], hitAmp: 0.03 }),
    }),
    // ---- SMOOTH REEL
    cut({ id: 'smooth', set: 'road', start: 38.55,
      camera: [{ t: 38.5, pos: [3.6, 2.0, 3.6], look: [0, 0.9, -0.6], fov: 50, push: 0.05, arc: -1.0 }],
      update: P.camFx({ shake: 0.006, punch: [[T.brake2, 0.08, 0.2]] }),
      actors: { viewer: { at: [0, 0.1, 0.3], face: 180, track: [{ t: 38.5, pose: SEAT, expr: 'surprised' }, { t: 39.2, pose: SEAT_CHEER, expr: 'excited' }] } },
    }),
    cut({ id: 'tezSaaf', set: 'road', start: 40.6,
      camera: [{ t: 40.55, pos: [0.0, 1.8, 4.6], look: [0, 1.4, -1.5], fov: 56, push: 0.08, arc: 0.4 }],
      update: P.camFx({ shake: 0.01, punch: [[T.tez, 0.1, 0.15], [T.saaf, 0.1, 0.15], [T.sunne, 0.1, 0.15]], hits: [T.tez, T.saaf, T.sunne], hitAmp: 0.04 }),
      actors: { viewer: { at: [0, 0.1, 0.3], face: 180, track: P.loop({ t0: 40.55, t1: 43.5, poses: [SEAT_CHEER, ['sit', { armL: [126, 4, 166, 2], armR: [126, 4, 166, 2], lean: -10 }]], every: 6, expr: 'excited' }) } },
    }),
    // ---- POLL
    dis({ id: 'poll', set: 'stage', start: 43.45,
      camera: [{ t: 43.4, pos: [-0.5, 3.0, 8.6], look: [0, 2.3, -3.9], fov: 48, push: 0.1, arc: 0.6 }],
      update: P.camFx({ punch: [[T.batao, 0.06, 0.2], [T.favourite, 0.08, 0.2]] }),
      actors: { viewer: { ...VIEW, track: [{ t: 43.4, pose: SEAT, expr: 'happy' }, { t: T.batao + 0.3, pose: ['sit', { armR: [126, 4, 166, 2] }], expr: 'excited' }] } },
    }),
    // ---- CTA
    cut({ id: 'save', set: 'stage', start: 46.65,
      camera: [{ t: 46.6, pos: [0.25, 1.9, 4.6], look: [0.2, 2.0, 0], fov: 58, push: 0.06, arc: 1.0 }],
      update: P.chain(hostGear, P.camFx({ hits: [T.save + 0.2], hitAmp: 0.02, punch: [[T.save, 0.06, 0.2]] })),
      actors: {
        me: { ...ME, track: [{ t: 46.6, pose: 'hips', expr: 'smug' }, { t: T.save, pose: ['pointUp', { headTilt: 6 }], expr: 'happy' }] },
        host: { ...HOST, track: [{ t: 46.6, pose: 'holdUp', expr: 'happy' }, { t: T.save + 0.1, pose: ['pointUp', { headTilt: -6 }], expr: 'excited' }] },
      },
    }),
    cut({ id: 'key', set: 'stage', start: 48.4,
      camera: [{ t: 48.35, pos: [0.1, 2.2, 1.6], look: [0, 3.0, -3.9], fov: 58, push: 0.05, arc: -0.8 },
        { t: T.key - 0.2, frames: 14, pos: [0.0, 3.5, 0.6], look: [0, 4.2, -3.9], fov: 56, push: 0.05, arc: 0.8, ease: 'outCubic' }],
      update: P.camFx({ hits: [T.key + 0.1], hitAmp: 0.04 }),
    }),
  ],

  fx: [
    fx.flash({ t: 0.02, frames: 3, strength: 0.25, bloom: 0.35, color: '#ffd0ec' }),
    fx.flash({ t: T.nahi, frames: 3, strength: 0.2, bloom: 0.35, color: '#ffc0c0' }),
    fx.flash({ t: T.rukna, frames: 3, strength: 0.25, bloom: 0.4, color: '#fff0b0' }),
    fx.flash({ t: T.shifu + 0.35, frames: 4, strength: 0.35, bloom: 0.55, color: '#e0d0ff' }),
    fx.flash({ t: T.tumhari, frames: 3, strength: 0.25, bloom: 0.45, color: '#fff2c0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.35, bloom: 0.6, color: '#ffd0ec' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 21.6, gainDb: -4 }, { t: 27.1, gainDb: 0 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      { t: 0.02, file: 'audio/hit.wav', peakDb: -13 },
      ...FE.map(([t0], i) => ({ t: t0, file: 'audio/pop.wav', peakDb: i >= 10 ? -24 : -20 })),
      ...FE.map(([t0]) => ({ t: t0 + 0.12 + FLY, file: 'audio/ding.wav', peakDb: -26 })),
      { t: T.gino, file: 'audio/click.wav', peakDb: -14 },
      { t: T.nahi, file: 'audio/fail.wav', peakDb: -19 },
      { t: T.kaan, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.ek1, file: 'audio/thud.wav', peakDb: -18 }, { t: T.ek2, file: 'audio/thud.wav', peakDb: -18 }, { t: 21.5, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.brake1, file: 'audio/punch.wav', peakDb: -15 },
      ...Array.from({ length: 9 }, (_, k) => ({ t: +(T.brake1 + D_JERK * (k + 1)).toFixed(2), file: 'audio/thud.wav', peakDb: -21 })),
      { t: T.das, file: 'audio/hit.wav', peakDb: -18 },
      { t: T.rukna, file: 'audio/punch.wav', peakDb: -14 },
      { t: T.andaaz, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.shifu, file: 'audio/whoosh.wav', peakDb: -15 },
      { t: T.shifu + 0.35, file: 'audio/boom.wav', peakDb: -16 },
      { t: 32.8, file: 'audio/swoosh.wav', peakDb: -20 },
      ...[0, 2, 4, 6].map((i) => ({ t: +(T.har2 - 0.05 + i * 0.2).toFixed(2), file: 'audio/click.wav', peakDb: -24 })),
      { t: 36.7, file: 'audio/whoosh.wav', peakDb: -14 },
      { t: T.tumhari, file: 'audio/sparkle.wav', peakDb: -17 },
      { t: 38.55, file: 'audio/swoosh.wav', peakDb: -17 },
      { t: T.tez, file: 'audio/punch.wav', peakDb: -16 }, { t: T.saaf, file: 'audio/punch.wav', peakDb: -16 }, { t: T.sunne, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.batao, file: 'audio/bell.wav', peakDb: -22 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
