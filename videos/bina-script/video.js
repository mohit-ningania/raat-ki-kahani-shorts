// "Script likhne baitho, toh ek line nahi aati..." (keyword NOSCRIPT). Voiceover: ElevenLabs Rudra, 45.9 s.
// Tutorial with a visual metaphor: writer's block -> golden-hour rooftop ramble -> ShifuCut untangles the yarn
// into a straight story line -> the reel reads like a printed script. Shared helpers: ../_pro/pro.js.
//   node engine/render.mjs videos/bina-script
import { defineVideo, Set3D, world, fx, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, win, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json, ElevenLabs)
const T = {
  script: 0.0, likhne: 0.48, baitho: 0.84, toh: 1.44, line: 2.0, nahi: 2.24, aati: 2.44,
  camera: 3.4, on: 3.68, karo: 3.84, sab: 4.56, bhool: 4.76, ho: 5.36,
  toh2: 5.96, script2: 6.28, mat: 6.64, likho: 6.8, seriously: 7.52,
  ek: 8.56, topic: 8.8, socho: 9.2, bas: 9.92, ek2: 10.16,
  phone: 10.96, on2: 11.28, karo2: 11.44, bolo: 12.32, jaise: 12.64, dost: 13.12, bata: 13.48,
  idhar: 14.6, udhar: 14.88, jao: 15.16, wapas: 15.733, aao: 16.16, atko: 16.68, hanso: 17.4,
  paanch: 18.32, minute: 18.8, ab: 19.72, poori: 20.12, ramble: 20.48, shifu: 20.96, mein: 21.467, daalo: 21.6,
  woh: 22.44, baaton: 23.04, kahani: 23.76, dhoondhta: 24.107,
  sabse: 25.2, tez: 25.76, lineW: 26.12, hook: 26.56, banata: 26.8,
  bekaar: 27.76, hisse: 28.16, kaat: 28.52, deta: 28.76,
  tight: 30.0, reel: 30.24, bana: 30.56, captions: 31.76, ke: 32.16, saath: 32.32,
  script3: 33.2, tumne: 33.6, nahi3: 33.92, likhi: 34.16, par: 34.92, reel2: 35.12, dekh: 35.4, lagega: 35.8, likhi2: 36.16, thi: 36.56,
  bina: 37.32, script4: 37.6, bina2: 38.36, tension: 38.64,
  aaj: 39.64, topic2: 40.16, chuno: 40.4, bas2: 41.12, bolo2: 41.36,
  yeh: 42.16, save: 42.64, comment: 43.76, key: 44.72, end: 45.9,
};

const GOLD = '#ffc21a', CYAN = '#2ee6ff', PINK = '#ff5f87', BLUE = '#4f7bff', VIO = '#8a5cff', RED = '#ff3346', GRN = '#35e08a', INKC = '#1a1426', PAPER = '#f6f0e2';

// ---------------------------------------------------------------- 2D drawings
function drawPage(g, w, h, { title = 'SCRIPT', caret = true } = {}) {
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#b8cde6'; g.lineWidth = 3; for (let y = h * 0.24; y < h * 0.96; y += h * 0.06) { g.beginPath(); g.moveTo(w * 0.06, y); g.lineTo(w * 0.94, y); g.stroke(); }
  g.strokeStyle = '#f08a8a'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.14, 0); g.lineTo(w * 0.14, h); g.stroke();
  txt(g, title, w * 0.56, h * 0.12, fit(g, title, h * 0.08, w * 0.7), INKC);
  if (caret) { g.fillStyle = INKC; g.fillRect(w * 0.18, h * 0.205, w * 0.012, h * 0.035); }
}
function drawHalfPage(g, w, h, left) {
  g.save(); g.beginPath();
  const r = mulberry32(5); const jag = []; for (let y = 0; y <= h; y += h / 18) jag.push([w * (0.88 + r() * 0.1), y]);
  if (left) { g.moveTo(0, 0); jag.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(0, h); }
  else { g.moveTo(w, 0); jag.forEach(([x, y]) => g.lineTo(w - x + w * 0.0, y)); g.lineTo(w, h); }
  g.closePath(); g.clip();
  g.translate(left ? 0 : -w, 0); drawPage(g, w * 2, h, { caret: false }); g.restore();
}
function drawNoise(g, w, h) {
  const r = mulberry32(9); for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) { const v = (r() * 255) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 4, 4); }
  g.fillStyle = 'rgba(255,255,255,0.25)'; for (let y = 0; y < h; y += 16) g.fillRect(0, y, w, 3);
}
function drawReel(g, w, h) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb067'); gr.addColorStop(0.55, '#7a4fd6'); gr.addColorStop(1, '#1a1030'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a1a3a'; g.beginPath(); g.ellipse(w / 2, h * 0.92, w * 0.42, h * 0.3, 0, 0, 7); g.fill();
  g.fillStyle = '#fbf5ea'; g.lineWidth = 8; g.strokeStyle = INKC; g.beginPath(); g.arc(w / 2, h * 0.5, w * 0.2, 0, 7); g.fill(); g.stroke();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(w / 2 + s * w * 0.07, h * 0.49, w * 0.022, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(w / 2, h * 0.545, w * 0.06, w * 0.04, 0, 0, 7); g.fill();
  rr(g, w * 0.1, h * 0.06, w * 0.8, h * 0.075, 20); g.fillStyle = GOLD; g.fill(); txt(g, 'HOOK', w / 2, h * 0.1, h * 0.045, INKC);
  g.fillStyle = 'rgba(255,255,255,0.3)'; g.fillRect(w * 0.08, h * 0.965, w * 0.84, 8); g.fillStyle = '#ffffff'; g.fillRect(w * 0.08, h * 0.965, w * 0.3, 8);
}
function drawPrinted(g, w, h) {
  g.fillStyle = PAPER; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#d8ccb4'; g.lineWidth = 6; g.strokeRect(14, 14, w - 28, h - 28);
  txt(g, 'REEL SCRIPT', w / 2, h * 0.075, fit(g, 'REEL SCRIPT', h * 0.05, w * 0.8), INKC);
  g.fillStyle = '#a89a80'; g.fillRect(w * 0.12, h * 0.115, w * 0.76, 4);
}
function drawWheel(g, w, h) {
  const L = ['FOOD', 'TRAVEL', 'GAMING', 'CRICKET', 'TECH', 'LIFE'], C = ['#ff6b6b', '#ffc21a', '#8a5cff', '#35e08a', '#2ee6ff', '#ff8ad8'];
  const cx = w / 2, cy = h / 2, R = w * 0.47;
  L.forEach((s, i) => {
    const a0 = (i / 6) * Math.PI * 2 - Math.PI / 2 - Math.PI / 6, a1 = a0 + Math.PI / 3;
    g.fillStyle = C[i]; g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, a0, a1); g.closePath(); g.fill();
    g.lineWidth = 8; g.strokeStyle = INKC; g.stroke();
    g.save(); g.translate(cx, cy); g.rotate((a0 + a1) / 2); txt(g, s, R * 0.6, 4, R * 0.13, INKC); g.restore();
  });
  g.lineWidth = 14; g.strokeStyle = INKC; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.stroke();
  g.fillStyle = '#fbf5ea'; g.beginPath(); g.arc(cx, cy, R * 0.12, 0, 7); g.fill(); g.stroke();
}
function bubble(g, w, h, s, { bg = '#ffffff', fg = INKC, tail = 0.3 } = {}) {
  g.fillStyle = bg; g.strokeStyle = INKC; g.lineWidth = 8;
  rr(g, 8, 8, w - 16, h * 0.74, h * 0.2); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(w * tail, h * 0.74); g.lineTo(w * tail - w * 0.06, h * 0.96); g.lineTo(w * tail + w * 0.1, h * 0.74); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = bg; g.fillRect(w * tail - w * 0.02, h * 0.7, w * 0.13, 10);
  txt(g, s, w / 2, h * 0.39, fit(g, s, h * 0.36, w * 0.82), fg);
}
const bub = (w, h, s, o = {}) => sign(w, h, (g, W, H) => bubble(g, W, H, s, o), { px: 300, order: 5, ...o });

// crumpled paper ball (deterministic)
function paperBall(seed, r = 0.06) {
  const geo = new THREE.IcosahedronGeometry(r, 1); const p = geo.attributes.position; const rn = mulberry32(seed);
  for (let i = 0; i < p.count; i++) { const k = 0.75 + rn() * 0.45; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, toon('#e2dccb', { flatShading: true })); m.castShadow = true; return m;
}

// ---------------------------------------------------------------- SET 1: writer's desk at night (warm lamp vs blue moon)
const BALL_T = [0.15, 0.7, 1.25, 1.85, 2.5, 3.0];
const LAND = [[-0.32, 0.81, 0.62], [0.3, 0.81, 0.66], [-0.28, 0.81, 1.08], [0.36, 0.81, 1.1], [0.05, 0.86, 1.18], [0.18, 0.82, 0.55]];
const TP = [-1.3, 0, 0.35];                // tripod position
function desk() {
  const set = new Set3D({
    background: '#0a0c18', fog: { color: '#0e1020', density: 0.025 },
    grade: { vignette: 0.42, vignetteColor: '#04040c', saturation: 1.1, contrast: 1.05 },
    bloom: { strength: 0.7, radius: 0.55, threshold: 1.08 }, charTint: '#fff4e6',
  });
  set.add(world.room({ w: 5.4, h: 3.2, d: 6, wall: { map: world.paintedTexture({ base: '#2b3150', count: 220, seed: 3 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#3a2a22', planks: 5 }), tile: 2.2 }, ceiling: { color: '#16182a' }, open: ['front'] }));
  // bookshelf on the back wall
  const r = mulberry32(17);
  for (let row = 0; row < 3; row++) {
    set.add(world.box({ size: [2.2, 0.05, 0.3], at: [0.6, 1.35 + row * 0.5, -2.85], color: '#4a3020' }));
    for (let x = -0.45; x < 1.62;) { const bw = 0.06 + r() * 0.07, bh = 0.25 + r() * 0.17; set.add(world.box({ size: [bw, bh, 0.22], at: [x + bw / 2, 1.375 + row * 0.5 + bh / 2, -2.85], color: ['#c0504a', '#e0a040', '#4f7bc0', '#5aa070', '#8a5cbf', '#d8d0c0'][(r() * 6) | 0], shadow: false })); x += bw + 0.01; }
  }
  // window (left wall) with moon
  set.add(sign(1.5, 1.1, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#050a24'); gr.addColorStop(1, '#22305a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f2f0ff'; g.beginPath(); g.arc(w * 0.7, h * 0.28, h * 0.1, 0, 7); g.fill();
    const rr2 = mulberry32(4); g.fillStyle = '#ffffff'; for (let i = 0; i < 30; i++) g.fillRect(rr2() * w, rr2() * h * 0.6, 3, 3);
    g.lineWidth = 16; g.strokeStyle = '#1c1e30'; g.strokeRect(0, 0, w, h); g.fillRect(w / 2 - 6, 0, 12, h);
  }, { px: 220, at: [-2.68, 1.9, -0.8], rot: [0, Math.PI / 2, 0], glowI: 0.6 }));
  const moon = new THREE.DirectionalLight('#7f9cff', 0.9); moon.position.set(-4, 3, -0.5); set.add(moon);
  // desk + chair
  set.add(world.box({ size: [1.9, 0.06, 0.85], at: [0, 0.74, 0.95], color: '#5a3a26' }));
  for (const x of [-0.88, 0.88]) set.add(world.box({ size: [0.06, 0.72, 0.7], at: [x, 0.36, 0.95], color: '#3a2618' }));
  const chair = new THREE.Group(); chair.position.set(0, 0, -0.12); set.add(chair);
  chair.add(world.box({ size: [0.6, 0.1, 0.56], at: [0, 0.37, 0], color: '#2a2234' }));
  chair.add(world.box({ size: [0.58, 0.9, 0.1], at: [0, 0.88, -0.3], color: '#2a2234' }));
  // lamp
  const LA = [-0.72, 0.77, 1.05];
  set.add(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 16), toon('#2a2a34')).translateX(LA[0]).translateY(LA[1] + 0.02).translateZ(LA[2]));
  set.add(world.box({ size: [0.03, 0.5, 0.03], at: [LA[0], LA[1] + 0.27, LA[2]], color: '#2a2a34' }));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 18, 1, true), toon('#e8b848', { side: THREE.DoubleSide })); shade.position.set(LA[0] + 0.1, LA[1] + 0.52, LA[2] - 0.05); shade.rotation.z = -0.6; set.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 8), neon('#ffd890', 2.0)); bulb.position.set(LA[0] + 0.14, LA[1] + 0.47, LA[2] - 0.05); set.add(bulb);
  set.add(halo('#ffc870', 0.9, 0.5, [LA[0] + 0.14, LA[1] + 0.47, LA[2] - 0.05]));
  const cone = fx.lightCone({ at: [LA[0] + 0.15, LA[1] + 0.45, LA[2] - 0.05], dir: [0.55, -1, -0.15], length: 0.75, radius: 0.42, color: '#ffcc80', opacity: 0.22, intensity: 1.1 }); set.add(cone);
  set.add(world.spot({ from: [LA[0] + 0.15, LA[1] + 0.5, LA[2]], to: [0, 0.77, 0.85], color: '#ffc880', intensity: 0.85, angle: 50, penumbra: 0.6, mapSize: 1024 }));
  // the blank page + pen
  const PG = [0, 0.776, 0.86];
  const page = sign(0.42, 0.56, (g, w, h) => drawPage(g, w, h), { px: 600, at: PG, rot: [-Math.PI / 2, 0, 0.12], order: 1 }); set.add(page);
  const caret = world.box({ size: [0.006, 0.002, 0.022], at: [PG[0] - 0.11, PG[1] + 0.003, PG[2] - 0.155], color: INKC, shadow: false }); caret.rotation.y = 0.12; set.add(caret);
  const pen = new THREE.Group(); set.add(pen);
  const penBody = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 10), toon('#2f5fd6')); penBody.position.y = 0.11; pen.add(penBody);
  const penTip = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.035, 10), toon('#d8d0c0')); penTip.rotation.x = Math.PI; penTip.position.y = -0.012; pen.add(penTip);
  const penCap = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.05, 10), toon('#1a2a6a')); penCap.position.y = 0.2; pen.add(penCap);
  const dry = fx.burst({ at: [0.04, 0.79, 0.86], t0: 0.55, count: 14, speed: 0.6, gravity: 1, life: 0.6, color: '#9fb0d8', mote: 0.012, intensity: 1.2, dir: [0, 1, 0], cone: 1.2, seed: 2 }); set.add(dry);
  // mug + pile of crumpled balls
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 14), toon('#d64f4f')); mug.position.set(0.66, 0.84, 1.05); set.add(mug);
  const pileR = mulberry32(31);
  for (let i = 0; i < 9; i++) { const b = paperBall(100 + i); b.position.set(0.45 + pileR() * 0.35, 0.8 + (i > 5 ? 0.06 : 0), 0.6 + pileR() * 0.25); b.rotation.set(pileR() * 3, pileR() * 3, 0); set.add(b); }
  for (let i = 0; i < 7; i++) { const b = paperBall(200 + i, 0.065); b.position.set(-0.6 + pileR() * 1.4, 0.055, 1.5 + pileR() * 0.5); set.add(b); }
  const flyers = BALL_T.map((t0, i) => { const b = paperBall(300 + i, 0.065); set.add(b); return { b, t0, L: LAND[i] }; });
  // "LINES: 0"
  const zeroPill = pill(0.9, 0.24, 'LINES:  0', { at: [0.0, 1.62, 0.95], bg: INKC, fg: '#ffffff', rim: RED }); set.add(zeroPill);
  // tripod camera
  const tri = new THREE.Group(); tri.position.set(...TP); set.add(tri);
  for (let k = 0; k < 3; k++) { const a = (k / 3) * Math.PI * 2; const leg = world.box({ size: [0.025, 1.15, 0.025], at: [Math.cos(a) * 0.16, 0.55, Math.sin(a) * 0.16], color: '#1e1e26', shadow: false }); leg.rotation.set(Math.sin(a) * 0.25, 0, -Math.cos(a) * 0.25); tri.add(leg); }
  tri.add(world.box({ size: [0.28, 0.18, 0.2], at: [0, 1.2, 0], color: '#202028' }));
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 16), toon('#121218')); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.2, -0.15); tri.add(lens);
  const recLed = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), neon(RED, 2.2)); recLed.position.set(0.09, 1.32, -0.05); tri.add(recLed);
  const recHalo = halo(RED, 0.35, 0.8, [TP[0] + 0.09, 1.32, TP[2] - 0.05]); set.add(recHalo);
  // static TV-head + ??? (worn on the head in the camera shot)
  const noiseTex = world.drawnTexture(128, 128, drawNoise, { repeat: [1, 1] });
  const tvHead = new THREE.Group();
  const tvBox = world.box({ size: [0.6, 0.48, 0.3], at: [0, 0, 0.05], color: '#2a2a32', shadow: false }); tvHead.add(tvBox);
  const tvScr = world.quad({ size: [0.5, 0.38], at: [0, 0, 0.205], material: world.glow({ map: noiseTex, color: '#ffffff', intensity: 0.85 }) }); tvHead.add(tvScr);
  for (const s of [-1, 1]) { const ant = world.box({ size: [0.015, 0.3, 0.015], at: [s * 0.1, 0.36, 0.0], color: '#2a2a32', shadow: false }); ant.rotation.z = -s * 0.4; tvHead.add(ant); }
  const qPill = bub(0.6, 0.38, '???', { at: [TP[0] + 0.35, 1.85, -1.3] }); set.add(qPill);
  // big page that tears (floats in front of the desk)
  const BP = [0, 1.62, 1.75];
  const bigL = sign(0.62, 1.32, (g, w, h) => drawHalfPage(g, w, h, true), { px: 300, at: [BP[0] - 0.31, BP[1], BP[2]], order: 3 });
  const bigR = sign(0.62, 1.32, (g, w, h) => drawHalfPage(g, w, h, false), { px: 300, at: [BP[0] + 0.31, BP[1], BP[2]], order: 3 });
  set.add(bigL); set.add(bigR);
  set.add(fx.burst({ at: [BP[0], BP[1], BP[2] + 0.1], t0: T.mat + 0.02, count: 30, speed: 2.2, gravity: 2.5, life: 0.7, color: '#fff4dc', mote: 0.022, intensity: 1.1, dir: [0, 0.2, 1], cone: 1.3, seed: 12 }));
  const serPill = pill(0.8, 0.22, 'SERIOUSLY.', { at: [TP[0] + 0.15, 1.8, -1.0], bg: RED, fg: '#ffffff', rim: '#ffd0d0' }); set.add(serPill);
  set.add(fx.dust({ center: [0, 1.4, 0.4], size: [4, 2, 4], count: 40, color: '#ffe8c8', mote: 0.014, intensity: 0.8 }));
  set.add(world.ambient({ sky: '#8090c8', ground: '#2a2030', intensity: 0.45 }));
  set.add(world.spot({ from: [1.5, 2.6, 3.0], to: [0, 1.0, 0], color: '#a8b8ff', intensity: 0.35, angle: 50, penumbra: 0.7, mapSize: 1024 }));

  set.onUpdate((t) => {
    // pen scribbles nothing in the hook, then lies down
    const scrib = t < 2.0;
    pen.position.set(PG[0] + 0.02 + (scrib ? Math.sin(t * 23) * 0.025 : 0.1), PG[1] + (scrib ? 0.01 + Math.abs(Math.sin(t * 11)) * 0.02 : 0.012), PG[2] - 0.05 + (scrib ? Math.sin(t * 17) * 0.015 : 0.08));
    pen.rotation.set(scrib ? 0.5 + Math.sin(t * 9) * 0.1 : Math.PI / 2, 0, scrib ? -0.35 : -1.1);
    caret.visible = flicker(t, 3, 2.5, 0.5) === 1 && t < 6.0;
    // flying balls -> desk pile
    flyers.forEach(({ b, t0, L }, i) => {
      const a = t - t0; if (a < 0) { b.visible = false; return; }
      b.visible = true; const d = 0.42; const u = clamp01(a / d);
      const P0 = [0.15, 1.12, 0.35];
      if (u < 1) { b.position.set(lerp(P0[0], L[0], u), lerp(P0[1], L[1], u) + Math.sin(u * Math.PI) * 0.35, lerp(P0[2], L[2], u)); b.rotation.set(a * 9, a * 7, 0); b.scale.setScalar(1); }
      else { const [sx, sy] = P.squash(t, t0 + d, -0.35); b.position.set(...L); b.scale.set(sx, sy, sx); }
      b.material.color.set(i % 2 ? '#e2dccb' : '#dcd4c0');
    });
    setS(zeroPill, win(t, T.line - 0.05, 3.35)); zeroPill.rotation.z = t > T.nahi ? Math.sin(t * 20) * 0.06 * Math.exp(-(t - T.nahi) * 3) : 0;
    // tripod REC on "on"
    const rec = t > T.on; recLed.material.color.set(rec ? RED : '#3a1018'); recHalo.visible = rec && flicker(t, 5, 3, 0.75) === 1; 
    // static head
    tvHead.visible = t > T.bhool && t < 5.95; tvScr.material.map.offset.set(hash(Math.floor(t * 24), 1), hash(Math.floor(t * 24), 2));
    tvHead.scale.setScalar(t > T.bhool ? 1 + 0.25 * Math.exp(-(t - T.bhool) * 9) : 1);
    setS(qPill, t > T.ho - 0.1 && t < 5.95 ? pop(t, T.ho - 0.1, 0.25) : 0); qPill.position.y = 1.85 + bob(t, 0.03, 1.2);
    // tearing page
    const vis = t > 5.9 && t < 7.45; bigL.visible = bigR.visible = vis;
    if (vis) {
      const rise = E.outBack(seg(t, 5.9, 6.2), 1.6); const tr = E.outCubic(seg(t, T.mat, T.mat + 0.25)); const fly = Math.max(0, t - T.likho - 0.15);
      for (const [q, s] of [[bigL, -1], [bigR, 1]]) {
        q.position.set(BP[0] + s * (0.31 + tr * 0.12 + fly * 1.8), BP[1] - (1 - rise) * 1.2 + tr * 0.05 * s + fly * (s > 0 ? 1.6 : -0.4) - fly * fly * 2, BP[2] + fly * 1.2);
        q.rotation.set(fly * 2 * s, fly * 3 * -s, s * tr * 0.32 + fly * 5 * s);
        q.scale.setScalar(Math.max(0.01, rise));
      }
    }
    setS(serPill, t > T.seriously - 0.05 && t < 8.5 ? pop(t, T.seriously - 0.05, 0.25, 3) : 0);
  });
  return { set, tvHead };
}

// ---------------------------------------------------------------- SET 2: rooftop at golden hour
const PATH = [[0, 0, 2.3], [-1.25, 0, 0.5], [1.15, 0, -1.5], [0.1, 0, 1.3]];
const LEG_T = [T.idhar, T.jao, T.wapas + 0.15, T.atko - 0.05];
const NEON_AT = [-1.2, 2.45, -4.75];
function roof() {
  const set = new Set3D({
    background: '#ffb36b', fog: { color: '#f2a878', density: 0.014 },
    grade: { vignette: 0.3, vignetteColor: '#2a1020', saturation: 1.15, contrast: 1.05, tint: '#fff4e8' },
    bloom: { strength: 0.7, radius: 0.6, threshold: 1.0 }, charTint: '#fff0dc',
  });
  set.add(world.sky({ top: '#4a5aa8', bottom: '#ffb36b', clouds: 16, cloudColor: '#ffd8b4', seed: 7, radius: 160 }));
  // sun low behind the skyline + halo
  set.add(halo('#ffcf80', 40, 0.75, [-28, 8, -90]));
  set.add(world.quad({ size: [9, 9], at: [-28, 8, -95], material: world.glow({ map: world.drawnTexture(128, 128, (g, w, h) => { const rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); rg.addColorStop(0, '#fff6d8'); rg.addColorStop(0.5, '#ffd890'); rg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); }), color: '#ffffff', intensity: 1.4, transparent: true }) }));
  // skyline: two layered silhouettes with lit windows
  const skyline = (seed, base, win, hmax) => (g, w, h) => {
    const r = mulberry32(seed); for (let x = 0; x < w;) { const bw = 40 + r() * 90, bh = h * (0.25 + r() * hmax); g.fillStyle = base; g.fillRect(x, h - bh, bw - 4, bh);
      g.fillStyle = win; for (let yy = h - bh + 14; yy < h - 10; yy += 22) for (let xx = x + 8; xx < x + bw - 14; xx += 18) if (r() < 0.32) g.fillRect(xx, yy, 8, 10);
      if (r() < 0.25) { g.fillStyle = base; g.fillRect(x + bw * 0.4, h - bh - 30, 6, 30); } x += bw; }
  };
  set.add(sign(130, 26, skyline(3, '#8a5a8a', '#ffe0a0', 0.55), { px: 14, at: [0, 9, -70], glowI: 0.0 }));
  set.add(sign(90, 18, skyline(8, '#4a2c58', '#ffd070', 0.7), { px: 18, at: [0, 5.5, -40] }));
  // roof floor + parapets
  set.add(world.box({ size: [14, 0.1, 12], at: [0, -0.05, 0], material: world.toon({ map: world.brickTexture({ base: '#c08060', mortar: '#8a5040', cols: 3, rows: 3, repeat: [7, 6] }) }) }));
  const parC = '#e0c8a8';
  set.add(world.box({ size: [14, 0.9, 0.25], at: [0, 0.45, -5.5], color: parC }));
  for (const x of [-6.9, 6.9]) set.add(world.box({ size: [0.25, 0.9, 12], at: [x, 0.45, 0], color: parC }));
  // water tank on a stand (with the neon sign frame next to it)
  const tank = new THREE.Group(); tank.position.set(3.6, 0, -4.2); set.add(tank);
  for (const [x, z] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) tank.add(world.box({ size: [0.08, 1.3, 0.08], at: [x, 0.65, z], color: '#3a3a44' }));
  tank.add(world.box({ size: [1.3, 0.08, 1.3], at: [0, 1.32, 0], color: '#3a3a44' }));
  const tankBody = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.1, 20), toon('#1e2026')); tankBody.position.y = 1.9; tank.add(tankBody);
  tank.add(new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 20), toon('#2a2c34')).translateY(2.47));
  // sign board for the neon payoff
  set.add(world.box({ size: [3.2, 1.1, 0.08], at: [NEON_AT[0], NEON_AT[1], NEON_AT[2] - 0.08], color: '#3a2c52' }));
  for (const x of [-1.4, 1.4]) set.add(world.box({ size: [0.08, 1.9, 0.08], at: [NEON_AT[0] + x, 0.95, NEON_AT[2] - 0.1], color: '#2a2a34' }));
  const keySign = neonText('NOSCRIPT', { w: 2.9, h: 0.72, color: CYAN, at: NEON_AT, intensity: 1.15 }); set.add(keySign);
  const keyHalo = halo(CYAN, 5, 0.4, [NEON_AT[0], NEON_AT[1], NEON_AT[2] - 0.05]); set.add(keyHalo);
  // string lights (catenaries)
  const bulbMat = neon('#ffd58a', 1.7), bulbGeo = new THREE.SphereGeometry(0.045, 8, 6);
  const string = (a, b, sag, n) => { const pts = []; for (let i = 0; i <= n; i++) { const u = i / n; pts.push(new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag, lerp(a[2], b[2], u))); }
    set.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: '#2a2030' })));
    pts.forEach((p, i) => { if (i % 2) { const m = new THREE.Mesh(bulbGeo, bulbMat); m.position.copy(p).y -= 0.05; set.add(m); } }); };
  string([-6.8, 2.6, -5.4], [6.8, 2.6, -5.4], 0.5, 40); string([-6.8, 2.5, -5.4], [-6.8, 2.5, 3.5], 0.45, 30); string([6.8, 2.6, -5.4], [-2, 2.4, 3.2], 0.7, 40);
  for (const x of [-6.8, 6.8]) set.add(world.box({ size: [0.06, 2.6, 0.06], at: [x, 1.3, -5.4], color: '#2a2030' }));
  // potted plants + chai table + bean bag
  const plant = (x, z, s = 1) => { set.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2 * s, 0.15 * s, 0.35 * s, 14), toon('#c0603a')).translateX(x).translateY(0.17 * s).translateZ(z)); const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32 * s, 0), toon('#3f9a4a', { flatShading: true })); leaves.position.set(x, 0.55 * s, z); set.add(leaves); };
  plant(-6.2, -4.8, 1.3); plant(-6.2, -3.6); plant(6.2, -2.6, 1.2); plant(-3.6, -5.0, 0.9); plant(5.9, 1.5);
  set.add(world.box({ size: [0.7, 0.05, 0.7], at: [-3.2, 0.55, -1.8], color: '#8a5a3a' })); set.add(world.box({ size: [0.08, 0.55, 0.08], at: [-3.2, 0.27, -1.8], color: '#5a3a26' }));
  set.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.09, 12), toon('#f2ecdc')).translateX(-3.1).translateY(0.62).translateZ(-1.7));
  const steam = fx.dust({ center: [-3.1, 0.85, -1.7], size: [0.1, 0.35, 0.1], count: 10, color: '#ffffff', mote: 0.02, intensity: 0.7 }); set.add(steam);
  // wandering path (glowing dots appear as the walker passes)
  const pathPts = []; const legs = [];
  for (let L = 0; L < 3; L++) { const a = PATH[L], b = PATH[L + 1]; const n = 26; for (let i = 0; i < n; i++) { const u = i / n; const side = Math.sin(u * Math.PI * 3 + L) * 0.35; const dx = b[0] - a[0], dz = b[2] - a[2], len = Math.hypot(dx, dz); pathPts.push({ p: [a[0] + dx * u - (dz / len) * side, 0.03, a[2] + dz * u + (dx / len) * side], t: lerp(LEG_T[L], LEG_T[L + 1], u) }); } legs.push(L); }
  const dots = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07, 0.07, 0.02, 12), world.glow({ color: '#ffffff', intensity: 1.0 }), pathPts.length); dots.frustumCulled = false; set.add(dots);
  const DUM = new THREE.Object3D(), DC = new THREE.Color();
  pathPts.forEach((d, i) => { DC.set(i < 26 ? GOLD : i < 52 ? PINK : CYAN).multiplyScalar(1.3); dots.setColorAt(i, DC); });
  const lblIdhar = pill(0.95, 0.28, 'IDHAR', { at: [PATH[1][0], 1.9, PATH[1][2]], bg: GOLD, fg: INKC });
  const lblUdhar = pill(0.95, 0.28, 'UDHAR', { at: [PATH[2][0], 1.9, PATH[2][2]], bg: PINK, fg: '#ffffff' });
  const lblWapas = pill(0.95, 0.28, 'WAPAS', { at: [PATH[3][0] - 0.8, 1.9, PATH[3][2]], bg: CYAN, fg: INKC });
  const lblAtko = bub(0.75, 0.45, 'ATKO!', { at: [PATH[3][0] + 0.55, 1.8, PATH[3][2]], bg: '#fff2a0' });
  [lblIdhar, lblUdhar, lblWapas, lblAtko].forEach((q) => set.add(q));
  const stumble = fx.burst({ at: [PATH[3][0], 0.08, PATH[3][2]], t0: T.atko + 0.05, count: 26, speed: 1.4, gravity: 3, life: 0.6, color: '#ffe6b0', mote: 0.035, intensity: 1.4, dir: [0, 1, 0], cone: 1.4, seed: 3 }); set.add(stumble);
  // topic card, chat bubbles, laughs, timer, yarn
  const topicCard = sign(1.0, 0.62, (g, w, h) => { g.fillStyle = '#fff8e8'; rr(g, 6, 6, w - 12, h - 12, 26); g.fill(); g.lineWidth = 10; g.strokeStyle = INKC; g.stroke(); txt(g, 'EK TOPIC', w / 2, h * 0.34, h * 0.2, INKC); rr(g, w * 0.3, h * 0.52, w * 0.4, h * 0.3, 20); g.fillStyle = GOLD; g.fill(); txt(g, '1', w / 2, h * 0.68, h * 0.26, INKC); }, { px: 300, at: [0.75, 2.05, 0.6], order: 4 });
  set.add(topicCard);
  const recPill = pill(0.42, 0.15, '● REC', { at: [0, 0, 0], bg: '#2a0a10', fg: '#ff6070', rim: RED }); set.add(recPill);
  const chat1 = bub(0.7, 0.42, 'Bhai sun!', { at: [-0.65, 1.95, 0.55], bg: '#ffffff', tail: 0.75 });
  const chat2 = bub(0.7, 0.42, '♥', { at: [0.7, 2.05, 0.55], bg: '#ffd6e4', fg: RED, tail: 0.25 });
  const chat3 = bub(0.85, 0.42, 'aur suna...', { at: [-0.2, 2.35, 0.45], bg: '#d6f2ff', tail: 0.4 });
  [chat1, chat2, chat3].forEach((q) => set.add(q));
  const haha = [['HAHA', [-0.24, 1.95, 1.5]], ['LOL', [0.34, 2.12, 1.5]], ['HAHA', [0.0, 2.38, 1.4]]].map(([s, at], i) => { const q = bub(0.5, 0.32, s, { at, bg: ['#fff2a0', '#ffd6e4', '#d6f2ff'][i] }); set.add(q); return q; });
  const timer = sign(0.7, 0.33, (g, w, h) => { g.fillStyle = INKC; rr(g, 6, 6, w - 12, h - 12, h * 0.4); g.fill(); g.lineWidth = 8; g.strokeStyle = PINK; g.stroke(); txt(g, '5:00', w / 2, h / 2 + 3, h * 0.55, '#ffffff'); }, { px: 300, at: [-0.22, 2.05, 1.4], glowI: 0.3, order: 4 });
  set.add(timer);
  const yarn = new THREE.Mesh(new THREE.TorusKnotGeometry(0.17, 0.045, 90, 8, 3, 7), toon(PINK)); yarn.position.set(0.55, 1.6, 1.45); set.add(yarn);
  const yarnLbl = pill(0.7, 0.2, 'RAMBLE', { at: [0.42, 2.0, 1.45], bg: PINK, fg: '#ffffff' }); set.add(yarnLbl);
  // relaxed: ticks
  const okScript = pill(1.35, 0.3, 'BINA SCRIPT  ✓', { at: [0.5, 2.05, 0.7], bg: GRN, fg: INKC }); set.add(okScript);
  const okTension = pill(1.45, 0.3, 'BINA TENSION  ✓', { at: [0.5, 1.68, 0.75], bg: CYAN, fg: INKC }); set.add(okTension);
  // topic spinner wheel
  const SW = [2.5, 1.25, 0.1];
  set.add(world.box({ size: [0.08, 1.25, 0.08], at: [SW[0], 0.62, SW[2] - 0.08], color: '#2a2030' }));
  set.add(world.box({ size: [0.6, 0.06, 0.4], at: [SW[0], 0.03, SW[2] - 0.08], color: '#2a2030' }));
  const wheel = sign(1.25, 1.25, drawWheel, { px: 300, at: SW, order: 2 }); set.add(wheel);
  const pointer = sign(0.22, 0.28, (g, w, h) => { g.fillStyle = RED; g.strokeStyle = INKC; g.lineWidth = 8; g.beginPath(); g.moveTo(w * 0.1, h * 0.05); g.lineTo(w * 0.9, h * 0.05); g.lineTo(w / 2, h * 0.95); g.closePath(); g.fill(); g.stroke(); }, { px: 200, at: [SW[0], SW[1] + 0.68, SW[2] + 0.02], order: 3 });
  set.add(pointer);
  const topicPick = pill(1.6, 0.32, 'AAJ KA TOPIC:  TRAVEL', { at: [SW[0] - 0.85, 2.25, SW[2] + 0.3], bg: GOLD, fg: INKC }); set.add(topicPick);
  set.add(fx.burst({ at: [SW[0], SW[1] + 0.6, SW[2] + 0.2], t0: T.chuno + 0.05, count: 40, speed: 2, gravity: 3, life: 0.8, color: '#ffe6a0', mote: 0.04, intensity: 2, dir: [0, 1, 0.4], cone: 1.2, seed: 8 }));
  // SAVE + payoff
  const saveIcon = sign(0.5, 0.64, (g, w, h) => { g.fillStyle = GOLD; g.strokeStyle = INKC; g.lineWidth = 10; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill(); g.stroke(); txt(g, 'SAVE', w / 2, h * 0.4, h * 0.14, INKC); }, { px: 220, at: [0.6, 1.9, 0.6], order: 5 });
  set.add(saveIcon);
  set.add(fx.burst({ at: [NEON_AT[0], NEON_AT[1], NEON_AT[2] + 0.2], t0: T.key, count: 70, speed: 2.6, gravity: 4, life: 1.1, color: '#c8f6ff', mote: 0.04, intensity: 2.6, dir: [0, 0.2, 1], cone: 1.2, seed: 41 }));
  set.add(P.confetti({ at: [NEON_AT[0], NEON_AT[1] + 0.5, NEON_AT[2] + 0.6], t0: T.key + 0.08, count: 130, speed: 3.2, gravity: 2.6, life: 1.6, colors: [CYAN, GOLD, PINK, '#ffffff'], size: 0.05, seed: 9 }));
  set.add(P.embers({ center: [0, 0.4, -2], size: [10, 0.4, 6], count: 40, rise: 0.5, life: 4, color: '#ffe0a0', intensity: 1.2 }));
  // lights
  set.add(world.sun({ from: [-7, 6, -10], to: [0, 0, 0], color: '#ffb070', intensity: 1.0, area: 10, mapSize: 1024 }));
  set.add(world.ambient({ sky: '#ffd2a0', ground: '#6a4a6a', intensity: 0.62 }));
  set.add(world.spot({ from: [2.5, 3, 5], to: [0, 1, 0], color: '#c8b8ff', intensity: 0.45, angle: 45, penumbra: 0.8, mapSize: 1024 }));

  set.onUpdate((t) => {
    setS(recPill, 0);
    // topic card
    setS(topicCard, win(t, T.topic - 0.05, 10.85)); topicCard.position.y = 2.05 + bob(t, 0.025, 0.8);
    if (t > T.bas) topicCard.scale.multiplyScalar(1 + 0.18 * Math.exp(-(t - T.bas) * 6));
    // chat bubbles
    setS(chat1, win(t, T.bolo - 0.05, 14.45)); setS(chat2, win(t, T.dost - 0.05, 14.45)); setS(chat3, win(t, T.bata - 0.05, 14.45));
    [chat1, chat2, chat3].forEach((q, i) => { q.position.y += 0; q.rotation.z = bob(t, 0.04, 0.7, i * 0.3); });
    // path dots
    for (let i = 0; i < pathPts.length; i++) { const d = pathPts[i]; const s = t > d.t && t < 18.3 ? E.outBack(seg(t, d.t, d.t + 0.15), 3) : 0; DUM.position.set(...d.p); DUM.scale.setScalar(Math.max(1e-4, s)); DUM.updateMatrix(); dots.setMatrixAt(i, DUM.matrix); }
    dots.instanceMatrix.needsUpdate = true;
    setS(lblIdhar, win(t, T.idhar, 17.3)); setS(lblUdhar, win(t, T.udhar + 0.15, 17.3)); setS(lblWapas, win(t, T.wapas, 17.3)); setS(lblAtko, win(t, T.atko, 17.35));
    // laughs
    haha.forEach((q, i) => { const t0 = T.hanso - 0.05 + i * 0.22; setS(q, win(t, t0, 18.25)); q.position.y += 0; q.rotation.z = Math.sin(t * 14 + i) * 0.08; });
    // ramble
    setS(timer, win(t, T.paanch - 0.05, 19.65)); setS(yarnLbl, win(t, T.minute, 19.65));
    const yg = t > 18.4 && t < 19.7; yarn.visible = yg; if (yg) { yarn.scale.setScalar(0.3 + 1.4 * E.outCubic(seg(t, 18.4, 19.6))); yarn.rotation.set(t * 1.3, t * 2.1, 0); }
    // relaxed ticks
    setS(okScript, win(t, T.bina - 0.05, 39.55)); setS(okTension, win(t, T.bina2 - 0.05, 39.55));
    // spinner: whirls, lands on TRAVEL (segment 1) at "chuno"
    const spinU = E.outCubic(seg(t, T.aaj - 0.1, T.chuno)); wheel.rotation.z = -(spinU * Math.PI * 2 * 4 + (1 / 6) * Math.PI * 2 * 1) * 1 + (t < T.aaj - 0.1 ? t * 0.3 : 0);
    pointer.rotation.z = t > T.aaj && t < T.chuno ? Math.sin(t * 40) * 0.25 * (1 - spinU) : 0;
    setS(topicPick, win(t, T.chuno, 42.1, 0.35));
    // SAVE + neon
    setS(saveIcon, t > T.save - 0.05 && t < T.comment + 0.25 ? E.outBack(seg(t, T.save - 0.05, T.save + 0.3), 2.5) * popOut(t, T.comment) : 0); saveIcon.position.y = 1.9 + bob(t, 0.03, 0.7);
    keySign.visible = t > T.key && ignite(t, T.key, 0.2, 9) > 0; keySign.scale.setScalar(t > T.key ? 0.75 + 0.25 * E.outBack(seg(t, T.key, T.key + 0.3), 3) : 1);
    keyHalo.visible = keySign.visible; keyHalo.scale.setScalar(4.6 + Math.sin(t * 6) * 0.4);
  });
  return { set, recPill };
}

// ---------------------------------------------------------------- SET 3: ShifuCut untangling space
const NB = 220, SEGS = ['n', 'j', 'n', 'g', 'j', 'n', 'j', 'n'];
const LY = 3.2, LZ = -3, LX0 = -3.6, LX1 = 3.6;
const FY = 4.35, FZ = -1.6;           // front row (hook + packed story)
const PHONE = [0, 3.6, -0.8];
function app() {
  const set = new Set3D({
    background: '#0a0618', fog: { color: '#120a24', density: 0.022 },
    grade: { vignette: 0.36, vignetteColor: '#04020a', saturation: 1.12 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#ffffff',
  });
  const grid = new THREE.GridHelper(200, 100, new THREE.Color(VIO).multiplyScalar(1.1), new THREE.Color('#24164a')); set.add(grid);
  set.add(P.speedLines({ center: [0, 3.5, -8], size: [16, 6, 20], count: 30, speed: 6, color: '#b8a0ff', intensity: 0.45 }));
  set.add(fx.dust({ center: [0, 3.4, -2], size: [10, 4, 6], count: 60, color: '#c8b8ff', mote: 0.02, intensity: 1.0 }));
  // portal frame around the centre (where the ball gets fed in)
  const portal = new THREE.Group(); portal.position.set(0, LY, LZ - 0.6); set.add(portal);
  portal.add(neonFrame(3.0, 3.0, { color: CYAN, intensity: 1.0, r: 0.3 }));
  const plabel = pill(1.5, 0.36, 'ShifuCut', { at: [0, 1.75, 0], bg: VIO, fg: '#ffffff' }); portal.add(plabel);
  const portalHalo = halo(CYAN, 6, 0.4, [0, 0, -0.2]); portal.add(portalHalo);
  set.add(fx.burst({ at: [0, LY, LZ + 0.3], t0: T.mein, count: 70, speed: 3.4, gravity: 1.5, life: 0.9, color: '#c8f6ff', mote: 0.05, intensity: 2.6, dir: [0, 0, 1], cone: 1.3, seed: 4 }));
  const rambleLbl = pill(1.6, 0.38, 'RAMBLE  5:00', { at: [-2.6, 4.55, LZ], bg: PINK, fg: '#ffffff' }); set.add(rambleLbl);
  // beads
  const beads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.062, 8, 6), world.glow({ color: '#ffffff', intensity: 1.0 }), NB); beads.frustumCulled = false; set.add(beads);
  const DUM = new THREE.Object3D(), C = new THREE.Color(), CA = new THREE.Color(), CB = new THREE.Color();
  const kind = (i) => SEGS[Math.min(SEGS.length - 1, Math.floor((i / NB) * SEGS.length))];
  const knot = []; const jr = mulberry32(5);
  for (let i = 0; i < NB; i++) { const s = i / NB, ph = s * Math.PI * 2; const p = 2, q = 7, R = 0.62, r = 0.36; knot.push([(R + r * Math.cos(q * ph)) * Math.cos(p * ph) * 1.25 + (jr() - 0.5) * 0.08, (R + r * Math.cos(q * ph)) * Math.sin(p * ph) * 1.25 + (jr() - 0.5) * 0.08, r * Math.sin(q * ph) * 1.6 + (jr() - 0.5) * 0.08]); }
  const gIdx = [], nIdx = [], jIdx = [];
  for (let i = 0; i < NB; i++) (kind(i) === 'g' ? gIdx : kind(i) === 'n' ? nIdx : jIdx).push(i);
  const rank = {}; gIdx.forEach((i, k) => { rank[i] = k; }); nIdx.forEach((i, k) => { rank[i] = k; });
  const segOf = (i) => Math.floor((i / NB) * SEGS.length);
  const COL = { n: BLUE, j: '#76708a', g: GOLD };
  for (let i = 0; i < NB; i++) beads.setColorAt(i, C.set(PINK));
  // scanner + labels
  const scanner = glowQuad(0.12, 1.4, GOLD, 2.0, { at: [LX0, LY, LZ + 0.05] }); set.add(scanner);
  const tezLbl = pill(1.3, 0.34, 'SABSE TEZ', { at: [0, 0, 0], bg: GOLD, fg: INKC }); set.add(tezLbl);
  const hookLbl = pill(1.2, 0.4, 'HOOK', { at: [-1.3, FY + 0.6, FZ], bg: GOLD, fg: INKC }); set.add(hookLbl);
  set.add(fx.burst({ at: [-1.3, FY, FZ + 0.2], t0: T.hook + 0.5, count: 36, speed: 3.2, gravity: 2.5, life: 0.9, color: '#ffe0a0', mote: 0.035, intensity: 1.6, dir: [0, 0.3, 1], cone: 1.1, seed: 22 }));
  const bekaarLbl = pill(1.2, 0.32, 'BEKAAR', { at: [2.6, LY + 0.75, LZ], bg: RED, fg: '#ffffff' }); set.add(bekaarLbl);
  [1, 4, 6].forEach((sg, k) => { const x = lerp(LX0, LX1, (sg + 0.5) / SEGS.length); set.add(fx.burst({ at: [x, LY, LZ + 0.2], t0: T.kaat + k * 0.06, count: 30, speed: 2.4, gravity: 5, life: 0.8, color: '#ff9aa4', mote: 0.05, intensity: 2.2, dir: [0, 0.3, 1], cone: 1.1, seed: 60 + k })); });
  const snipLaser = glowQuad(10, 0.08, RED, 2.4, { at: [0, LY, LZ + 0.1] }); set.add(snipLaser);
  // phone -> reel -> printed script
  const ph = new THREE.Group(); ph.position.set(...PHONE); set.add(ph);
  ph.add(world.box({ size: [1.5, 2.7, 0.1], at: [0, 0, 0], color: '#14121c', shadow: false }));
  const scr = sign(1.38, 2.56, drawReel, { px: 220, at: [0, 0, 0.056], glowI: 0.7, order: 2 }); ph.add(scr);
  const back = sign(1.42, 2.6, drawPrinted, { px: 260, at: [0, 0, -0.056], rot: [0, Math.PI, 0], order: 2 }); ph.add(back);
  const LINES = ['HOOK:  "sabse tez line"', 'SCENE 1:  topic + point', 'SCENE 2:  kahani', 'SCENE 3:  twist', 'END:  save + comment'];
  const typed = LINES.map((s, k) => { const q = sign(1.2, 0.17, (g, w, h) => { txt(g, s, 8, h * 0.55, fit(g, s, h * 0.62, w * 0.96, 700), k === 0 ? '#b07a00' : INKC, { align: 'left', weight: 700, font: 'Courier New, monospace' }); }, { px: 400, at: [0.0, 0.85 - k * 0.32, -0.06], rot: [0, Math.PI, 0], order: 3 }); ph.add(q); return q; });
  const stamp = sign(1.25, 0.5, (g, w, h) => { g.strokeStyle = GRN; g.lineWidth = 14; rr(g, 10, 10, w - 20, h - 20, 16); g.stroke(); txt(g, 'LIKHI THI ✓', w / 2, h / 2 + 4, fit(g, 'LIKHI THI ✓', h * 0.46, w * 0.84), GRN); }, { px: 300, at: [0.05, -0.2, -0.075], rot: [0, Math.PI, 0.18], order: 4 });
  ph.add(stamp);
  const phHalo = halo(VIO, 4, 0.35, [PHONE[0], PHONE[1], PHONE[2] - 0.3]); set.add(phHalo);
  set.add(P.confetti({ at: [0, 4.6, -0.6], t0: T.reel + 0.05, count: 60, speed: 4, gravity: 3, life: 1.3, colors: [GOLD, CYAN, PINK, '#ffffff'], seed: 31 }));
  const CAP = [['aaj ka', '#ffffff', INKC, T.captions, [-0.3, 0.85]], ['TOPIC', GOLD, INKC, T.ke, [0.3, 0.45]], ['simple hai!', CYAN, INKC, T.saath, [-0.1, 0.05]]];
  const caps = CAP.map(([s, bg, fg, t0, xy], i) => { const q = pill(i === 1 ? 0.9 : 1.05, i === 1 ? 0.34 : 0.28, s, { at: [xy[0], 2.4, 0.09], bg, fg }); ph.add(q); return { q, t0, xy }; });
  const penX = sign(0.95, 0.95, (g, w, h) => { g.save(); g.translate(w / 2, h / 2); g.rotate(-0.7); g.fillStyle = '#2f5fd6'; g.strokeStyle = INKC; g.lineWidth = 10; rr(g, -w * 0.1, -h * 0.42, w * 0.2, h * 0.72, 14); g.fill(); g.stroke(); g.fillStyle = '#d8d0c0'; g.beginPath(); g.moveTo(-w * 0.1, h * 0.3); g.lineTo(w * 0.1, h * 0.3); g.lineTo(0, h * 0.46); g.closePath(); g.fill(); g.stroke(); g.restore(); g.lineCap = 'round'; g.strokeStyle = RED; g.lineWidth = w * 0.07; g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke(); }, { px: 220, at: [-1.35, 4.45, -0.6], order: 5 });
  set.add(penX);
  set.add(world.ambient({ sky: '#c8b8ff', ground: '#20143a', intensity: 0.75 }));
  set.add(world.spot({ from: [0, 6, 3], to: [0, 3.6, -0.8], color: '#ffffff', intensity: 0.6, angle: 40, penumbra: 0.7, mapSize: 1024 }));

  const kSeg = { 1: 0, 4: 1, 6: 2 };
  set.onUpdate((t) => {
    grid.position.z = (t * 2) % 2;
    // ball centre: floats at left, then fed into the portal on "mein"
    const feed = E.inOutCubic(seg(t, T.mein - 0.25, T.mein + 0.2));
    const BC = [lerp(-2.6, 0, feed), LY + (1 - feed) * (0.05 + bob(t, 0.06, 0.6)), LZ];
    const rot = t * 0.9, cr = Math.cos(rot), sr = Math.sin(rot);
    setS(rambleLbl, t < T.mein ? pop(t, 19.75, 0.3) : 0); rambleLbl.position.x = BC[0];
    portal.visible = t < 25.0; setS(plabel, pop(t, 19.9, 0.3)); portalHalo.scale.setScalar(6 + (t > T.mein ? 3 * Math.exp(-(t - T.mein) * 4) : 0) + Math.sin(t * 5) * 0.3);
    for (let i = 0; i < NB; i++) {
      const s = i / NB, k = kind(i), sg = segOf(i);
      const kp = knot[i]; const kx = kp[0] * cr + kp[2] * sr, kz = -kp[0] * sr + kp[2] * cr;
      let x = BC[0] + kx, y = BC[1] + kp[1], z = BC[2] + kz;
      const u = E.inOutCubic(seg(t, T.woh + s * 1.6, T.woh + s * 1.6 + 0.7));
      const lx = lerp(LX0, LX1, s);
      x = lerp(x, lx, u); y = lerp(y, LY + Math.sin(s * 40 + t * 4) * 0.02 * u, u); z = lerp(z, LZ, u);
      let sc = t > 19.72 ? E.outBack(seg(t, 19.72 + s * 0.4, 19.72 + s * 0.4 + 0.3), 2) : 0;
      CA.set(PINK); CB.set(COL[k]); C.copy(CA).lerp(CB, u);
      if (k === 'g' && t > T.tez - 0.1) { C.set(GOLD).multiplyScalar(t < T.hook ? 1.35 + 0.2 * Math.sin(t * 12) : 1.0); sc *= 1 + 0.35 * Math.exp(-Math.max(0, t - T.tez) * 5); }
      if (k === 'g' && t > T.hook) { const v = E.inOutCubic(seg(t, T.hook, T.hook + 0.55)); const tx = -2.1 + rank[i] * 0.06; x = lerp(x, tx, v); y = lerp(y, FY, v) + Math.sin(v * Math.PI) * 0.9; z = lerp(z, FZ, v); }
      if (k === 'j' && t > T.bekaar - 0.05) { C.set(RED).multiplyScalar(1.1); if (t < T.kaat) { x += Math.sin(t * 60 + i) * 0.025; y += Math.cos(t * 55 + i) * 0.02; } else { const a = t - T.kaat - kSeg[sg] * 0.06; if (a > 0) { y -= 4 * a * a; z += a * 0.8; x += a * Math.sin(i) * 0.6; sc *= clamp01(1.1 - a * 1.4); } } }
      if (k === 'n' && t > 29.1) { const v = E.outBack(seg(t, 29.1 + (rank[i] / nIdx.length) * 0.3, 29.6 + (rank[i] / nIdx.length) * 0.3), 1.3); const tx = -0.45 + rank[i] * 0.022; x = lerp(x, tx, v); y = lerp(y, FY, v); z = lerp(z, FZ, v); }
      if (k !== 'j' && t > T.reel - 0.15) { const v = E.inOutCubic(seg(t, T.reel - 0.15 + s * 0.15, T.reel + 0.25 + s * 0.15)); x = lerp(x, PHONE[0], v); y = lerp(y, PHONE[1], v); z = lerp(z, PHONE[2], v); sc *= 1 - v; }
      DUM.position.set(x, y, z); DUM.scale.setScalar(Math.max(1e-4, sc)); DUM.updateMatrix(); beads.setMatrixAt(i, DUM.matrix); beads.setColorAt(i, C);
    }
    beads.instanceMatrix.needsUpdate = true; if (beads.instanceColor) beads.instanceColor.needsUpdate = true;
    // scanner sweep -> gold segment
    scanner.visible = t > T.sabse - 0.1 && t < T.lineW + 0.1; scanner.position.x = lerp(LX0, lerp(LX0, LX1, 3.5 / 8), E.outCubic(seg(t, T.sabse - 0.1, T.tez)));
    setS(tezLbl, t > T.tez && t < T.hook + 0.1 ? pop(t, T.tez, 0.3) : 0); tezLbl.position.set(lerp(LX0, LX1, 3.5 / 8), LY + 0.6 + bob(t, 0.03, 1), LZ + 0.1);
    setS(hookLbl, t > T.hook + 0.45 && t < T.reel - 0.1 ? pop(t, T.hook + 0.45, 0.35) : 0); hookLbl.position.y = FY + 0.6 + bob(t, 0.04, 0.8);
    setS(bekaarLbl, t > T.bekaar - 0.05 && t < T.kaat + 0.4 ? pop(t, T.bekaar - 0.05, 0.25, 3) : 0);
    snipLaser.visible = t > T.kaat - 0.1 && t < T.kaat + 0.15; snipLaser.position.y = LY + 0.4 - (t - T.kaat + 0.1) * 3;
    // phone
    const phOn = t > T.reel - 0.1; ph.visible = phOn; ph.scale.setScalar(phOn ? E.outBack(seg(t, T.reel - 0.1, T.reel + 0.3), 2) : 1);
    ph.rotation.y = Math.PI * E.inOutCubic(seg(t, T.script3, T.script3 + 0.6)) + (t < T.script3 ? Math.sin(t * 1.5) * 0.08 : 0);
    phHalo.visible = phOn; phHalo.scale.setScalar(3.6 + Math.sin(t * 4) * 0.3);
    caps.forEach(({ q, t0, xy }, i) => { const u = E.spring(t - t0, 3.2, 0.38); q.visible = t > t0 && t < T.script3 + 0.3; q.position.set(xy[0], 2.2 - (2.2 - xy[1]) * u, 0.09); q.rotation.z = (1 - clamp01((t - t0) * 2)) * 0.3 * (i - 1); });
    typed.forEach((q, k) => setS(q, t > 35.05 + k * 0.2 ? pop(t, 35.05 + k * 0.2, 0.2) : 0));
    stamp.visible = t > T.likhi2 - 0.02; if (stamp.visible) { const u2 = seg(t, T.likhi2 - 0.02, T.likhi2 + 0.16); stamp.scale.setScalar(1 + 1.3 * (1 - E.outCubic(u2))); }
    setS(penX, t > T.likhi - 0.15 && t < 35.0 ? pop(t, T.likhi - 0.15, 0.25, 3) : 0); penX.position.y = 4.45 + bob(t, 0.03, 0.8);
  });
  return set;
}

// ---------------------------------------------------------------- shared refs (built once per set)
let DESK = null, ROOF = null;
const GEAR = {};
const phoneProp = () => { const g = new THREE.Group(); g.add(world.box({ size: [0.16, 0.3, 0.02], at: [0, 0, 0], color: '#ff5f87', shadow: false })); const s = world.quad({ size: [0.14, 0.27], at: [0, 0, 0.012], material: world.glow({ color: '#9fc8ff', intensity: 0.9 }) }); g.add(s); return g; };
// creator wears gear per shot
const tvOn = (ctx) => { if (DESK) { const tv = DESK.tvHead; P.wear(ctx.cast.me, 'head', tv); tv.position.set(0, -0.2, 0.06); } };
const phoneOn = (ctx) => { const p = GEAR.p ??= phoneProp(); P.wear(ctx.cast.me, 'R', p); p.position.set(0, 0.05, 0.02); p.rotation.set(0, Math.PI, 0); };
const phoneOff = () => { if (GEAR.p && GEAR.p.parent) GEAR.p.parent.remove(GEAR.p); };
const tvOff = () => { if (DESK && DESK.tvHead.parent) DESK.tvHead.parent.remove(DESK.tvHead); };
const recFollow = (ctx) => { if (ROOF) { const h = ctx.cast.me.hands.R; const v = new THREE.Vector3(); h.getWorldPosition(v); ROOF.recPill.position.set(v.x, v.y + 0.3, v.z); setS(ROOF.recPill, ctx.t > T.on2 && ctx.t < 14.5 ? pop(ctx.t, T.on2, 0.25) : 0); } };

// ---------------------------------------------------------------- shots
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const fxs = (o = {}) => P.camFx({ shake: 0.004, ...o });
const SIT = (o) => ['sit', o];
const TYPE_A = SIT({ armL: [30, 50, 60, 70], armR: [35, 55, 70, 78], lean: 12, headNod: 10 });
const TYPE_B = SIT({ armL: [35, 55, 70, 78], armR: [30, 50, 60, 70], lean: 12, headNod: 8 });
const THROW = SIT({ armR: [120, 20, 150, 10], lean: -4 });
const S_PALM = SIT({ armR: [30, 55, -172, 38], headNod: 14, lean: 8 });
const TALK_A = ['holdOut', { headTilt: 6 }], TALK_B = ['shrug', { headTilt: -6 }], TALK_C = ['point', { headTurn: 6 }];
const STAND = { at: [0, 0, 0.5], face: 0 };

export default defineVideo({
  cast: {
    me: { size: 0.5, body: { color: '#f2a93b', pattern: 'plain', width: 0.64 }, hair: { style: 'bun', color: '#2a1a14' }, expr: 'neutral' },
  },
  sets: {
    desk: () => { const d = desk(); DESK = d; return d.set; },
    roof: () => { const r = roof(); ROOF = r; return r.set; },
    app,
  },

  shots: [
    // ---- A. WRITER'S BLOCK
    cut({ id: 'hook', set: 'desk', start: 0,
      camera: [{ t: 0, pos: [0.42, 1.5, 1.85], look: [0.02, 0.82, 0.82], fov: 46, push: 0.1, arc: 0.8 }],
      update: P.chain(tvOff, phoneOff, fxs({ punch: [[0.17, 0.08, 0.15], [T.likhne, 0.06, 0.15]], hits: [0.6, 1.2], hitAmp: 0.02, dutch: 4 })),
      actors: { me: { at: [0, 0, 0], face: 0, track: [{ t: 0, pose: THROW, expr: 'angry' }, { t: 0.4, pose: TYPE_A }, { t: 0.62, pose: THROW }, { t: 0.95, pose: TYPE_B }, { t: 1.17, pose: THROW }] } },
    }),
    cut({ id: 'nahi', set: 'desk', start: 1.4,
      camera: [{ t: 1.3, pos: [1.55, 1.45, 2.75], look: [0.05, 1.0, 0.4], fov: 54, push: 0.07, arc: 1.4 }],
      update: P.chain(tvOff, phoneOff, fxs({ punch: [[T.nahi, 0.1, 0.18]], hits: [T.nahi], hitAmp: 0.03 })),
      actors: { me: { at: [0, 0, 0], face: 0, track: [{ t: 1.3, pose: TYPE_A, expr: 'worried' }, { t: 1.75, pose: THROW }, { t: 2.0, pose: TYPE_B }, { t: T.nahi, pose: S_PALM, expr: 'closed' }, { t: 2.4, pose: THROW, expr: 'angry' }, { t: 2.8, pose: S_PALM, expr: 'sad' }] } },
    }),
    cut({ id: 'camera', set: 'desk', start: 3.3,
      camera: [{ t: 3.2, pos: [-1.95, 1.3, 0.95], look: [-1.25, 1.12, -1.25], fov: 52, push: 0.07, arc: -1.0 }],
      update: P.chain(phoneOff, tvOn, fxs({ punch: [[T.on, 0.08, 0.16], [T.bhool, 0.14, 0.2]], hits: [T.bhool], hitAmp: 0.04, dutch: (t) => (t > T.bhool ? 7 : 0) })),
      actors: { me: { at: [-1.3, 0, -1.3], face: 0, track: [{ t: 3.2, pose: ['hips', { headTilt: 4 }], expr: 'happy' }, { t: T.karo, pose: ['wave1'], expr: 'excited' }, { t: T.sab, pose: 'holdOut', expr: 'neutral' }, { t: T.bhool, pose: 'shock', expr: 'surprised' }, { t: T.ho, pose: 'shrug' }] } },
    }),
    cut({ id: 'tear', set: 'desk', start: 5.9,
      camera: [{ t: 5.8, pos: [0, 1.62, 3.25], look: [0, 1.62, 1.75], fov: 52, push: 0.05, arc: 0.3 }],
      update: P.chain(tvOff, phoneOff, fxs({ punch: [[T.mat, 0.14, 0.2]], hits: [T.mat + 0.05], hitAmp: 0.05 })),
    }),
    cut({ id: 'seriously', set: 'desk', start: 7.45,
      camera: [{ t: 7.4, pos: [-0.5, 1.4, 0.9], look: [-1.3, 1.36, -1.3], fov: 54, push: 0.1, arc: 0.5 }],
      update: P.chain(tvOff, phoneOff, fxs({ punch: [[T.seriously, 0.16, 0.22]], dutch: -6 })),
      actors: { me: { at: [-1.3, 0, -1.3], face: 0, track: [{ t: 7.4, pose: 'crossed', expr: 'skeptical' }, { t: T.seriously, pose: ['pointFwd', { lean: 6 }], expr: 'suspicious' }] } },
    }),
    // ---- B. GOLDEN-HOUR ROOFTOP
    shot({ id: 'topic', set: 'roof', start: 8.5,
      camera: [{ t: 8.4, pos: [3.4, 1.55, 5.0], look: [0.2, 1.3, -0.2], fov: 58, push: 0.08, arc: -2.5 }],
      update: P.chain(tvOff, phoneOff, fxs({ punch: [[T.topic, 0.06, 0.18], [T.bas, 0.08, 0.18]] })),
      actors: { me: { ...STAND, face: 15, track: [{ t: 8.4, pose: 'idle', expr: 'happy' }, { t: T.socho, pose: 'think', expr: 'suspicious' }, { t: T.bas, pose: 'pointUp', expr: 'excited' }] } },
    }),
    cut({ id: 'phoneOn', set: 'roof', start: 10.9,
      camera: [{ t: 10.8, pos: [0.35, 1.35, 2.7], look: [-0.05, 1.2, 0.5], fov: 50, push: 0.06, arc: 1.0 }],
      update: P.chain(tvOff, phoneOn, recFollow, fxs({ punch: [[T.on2, 0.1, 0.18]] })),
      actors: { me: { ...STAND, track: [{ t: 10.8, pose: 'holdUp', expr: 'happy' }], talk: [[11.4, 12.0]] } },
    }),
    cut({ id: 'dost', set: 'roof', start: 12.0,
      camera: [{ t: 11.9, pos: [1.5, 1.4, 2.7], look: [0.0, 1.3, 0.4], fov: 54, push: 0.06, arc: 1.6 }],
      update: P.chain(tvOff, phoneOn, recFollow, fxs({ punch: [[T.dost, 0.08, 0.18]] })),
      actors: { me: { ...STAND, face: 10, track: [{ t: 11.9, pose: 'holdUp', expr: 'happy' }, ...P.loop({ t0: 12.3, t1: 14.5, poses: ['holdUp', ['holdUp', { headTilt: 10, lean: 4 }], ['holdUp', { headTilt: -6, lean: -4 }]], every: 8, exprs: ['happy', 'excited', 'smug'] })], talk: [[12.0, 14.5]] } },
    }),
    cut({ id: 'maze', set: 'roof', start: 14.5,
      camera: [{ t: 14.4, pos: [0.1, 6.0, 5.4], look: [0, 0, 0.3], fov: 60, push: 0.04, arc: 1.5 }],
      update: P.chain(tvOff, phoneOn, fxs({ hits: [T.atko + 0.05], hitAmp: 0.05, punch: [[T.atko, 0.1, 0.2]] })),
      actors: { me: { at: PATH[0], face: 0, track: [{ t: 14.4, pose: 'holdUp', at: PATH[0], expr: 'excited' },
        ...P.walk({ from: PATH[0], to: PATH[1], t0: LEG_T[0], t1: LEG_T[1], run: true, every: 3, end: 'holdUp' }),
        ...P.walk({ from: PATH[1], to: PATH[2], t0: LEG_T[1], t1: LEG_T[2], run: true, every: 3, end: 'holdUp' }),
        ...P.walk({ from: PATH[2], to: PATH[3], t0: LEG_T[2], t1: LEG_T[3], run: true, every: 3, end: 'holdUp' }),
        { t: T.atko, pose: ['fall', { lean: 18 }], at: [PATH[3][0], 0.06, PATH[3][2] + 0.1], expr: 'surprised' }, { t: T.atko + 0.2, pose: 'squash', at: PATH[3] }, { t: T.atko + 0.32, pose: 'shock', expr: 'surprised' }], talk: [[14.6, 16.6]] } },
    }),
    cut({ id: 'hanso', set: 'roof', start: 17.3,
      camera: [{ t: 17.2, pos: [1.0, 1.45, 3.9], look: [0.1, 1.35, 1.3], fov: 50, push: 0.06, arc: -1.4 }],
      update: P.chain(tvOff, phoneOn, fxs({ shake: 0.008, punch: [[T.hanso, 0.08, 0.18]] })),
      actors: { me: { at: PATH[3], face: 0, track: P.loop({ t0: 17.2, t1: 18.35, poses: [['holdUp', { lean: -8, headNod: -14 }], ['holdUp', { lean: 4, headNod: 8 }]], every: 3, exprs: ['happy', 'excited'] }), talk: [[17.3, 18.3]] } },
    }),
    cut({ id: 'paanch', set: 'roof', start: 18.3,
      camera: [{ t: 18.2, pos: [-0.7, 1.6, 4.2], look: [0.1, 1.5, 1.3], fov: 50, push: 0.07, arc: 1.2 }],
      update: P.chain(tvOff, phoneOn, fxs({ punch: [[T.paanch, 0.08, 0.18]] })),
      actors: { me: { at: PATH[3], face: 10, track: P.loop({ t0: 18.2, t1: 19.75, poses: [TALK_A, TALK_B, TALK_C], every: 6, exprs: ['happy', 'excited', 'smug'] }), talk: [[18.3, 19.7]] } },
    }),
    // ---- C. SHIFUCUT: untangle the ramble
    cut({ id: 'ramble', set: 'app', start: 19.7,
      camera: [{ t: 19.6, pos: [-1.9, 3.75, 2.4], look: [-1.8, 3.35, -3], fov: 52, push: 0.06, arc: 1.2 },
        { t: T.shifu, frames: 14, pos: [0, 3.6, 3.4], look: [0, 3.3, -3], fov: 56, push: 0.04, arc: 1.0, ease: 'inOutCubic' }],
      update: P.chain(phoneOff, tvOff, fxs({ punch: [[T.mein, 0.1, 0.2]], hits: [T.mein], hitAmp: 0.03 })),
    }),
    cut({ id: 'untangle', set: 'app', start: 22.4,
      camera: [{ t: 22.3, pos: [-1.6, 3.9, 3.4], look: [-1.0, 3.2, -3], fov: 62, push: 0.03 },
        { t: 23.3, frames: 36, pos: [1.4, 3.9, 3.4], look: [1.0, 3.2, -3], fov: 62, push: 0.03, ease: 'inOutSine' }],
      update: P.chain(phoneOff, tvOff, fxs({ punch: [[T.kahani, 0.06, 0.18]] })),
    }),
    cut({ id: 'hookPick', set: 'app', start: 25.1,
      camera: [{ t: 25.0, pos: [-1.2, 3.8, 2.3], look: [-1.0, 3.4, -3], fov: 54, push: 0.05, arc: -1 },
        { t: T.hook + 0.05, frames: 14, pos: [-1.3, 4.5, 3.1], look: [-1.3, 4.0, FZ], fov: 58, push: 0.05, arc: 1.2, ease: 'inOutCubic' }],
      update: P.chain(phoneOff, tvOff, fxs({ punch: [[T.tez, 0.12, 0.2], [T.hook, 0.08, 0.18]], hits: [T.hook + 0.5], hitAmp: 0.04 })),
    }),
    cut({ id: 'kaat', set: 'app', start: 27.7,
      camera: [{ t: 27.6, pos: [2.2, 3.7, 0.9], look: [1.1, 3.2, -3], fov: 52, push: 0.05, arc: -1.4 }],
      update: P.chain(phoneOff, tvOff, fxs({ hits: [T.kaat], hitAmp: 0.07, punch: [[T.kaat, 0.1, 0.18]], dutch: 5 })),
    }),
    cut({ id: 'tight', set: 'app', start: 29.5,
      camera: [{ t: 29.4, pos: [-0.05, 4.25, 5.4], look: [-0.05, 4.0, -1.4], fov: 60, push: 0.12, arc: 1.0 }],
      update: P.chain(phoneOff, tvOff, fxs({ punch: [[T.reel, 0.12, 0.22]], hits: [T.reel + 0.1], hitAmp: 0.04 })),
    }),
    shot({ id: 'caps', set: 'app', start: 31.6,
      camera: [{ t: 31.5, pos: [0.45, 3.85, 3.0], look: [0, 3.65, -0.8], fov: 56, push: 0.06, arc: -1.2 }],
      update: P.chain(phoneOff, tvOff, fxs({ punch: [[T.ke, 0.1, 0.18]] })),
    }),
    cut({ id: 'flip', set: 'app', start: 33.1,
      camera: [{ t: 33.0, pos: [-0.45, 3.95, 3.3], look: [-0.45, 3.8, -0.8], fov: 58, push: 0.05, arc: 1.0 }],
      update: P.chain(phoneOff, tvOff, fxs({ punch: [[T.likhi, 0.1, 0.18]], hits: [T.likhi], hitAmp: 0.03 })),
    }),
    cut({ id: 'printed', set: 'app', start: 35.0,
      camera: [{ t: 34.9, pos: [0.1, 3.7, 2.7], look: [0, 3.55, -0.8], fov: 56, push: 0.06, arc: -0.8 }],
      update: P.chain(phoneOff, tvOff, fxs({ punch: [[T.likhi2, 0.14, 0.2]], hits: [T.likhi2 + 0.1], hitAmp: 0.05 })),
    }),
    // ---- D. BACK ON THE ROOF
    shot({ id: 'chill', set: 'roof', start: 37.3,
      camera: [{ t: 37.2, pos: [-2.4, 1.15, 3.4], look: [0.4, 1.35, -0.6], fov: 55, push: 0.06, arc: 1.5 }],
      update: P.chain(tvOff, phoneOff, fxs({ punch: [[T.bina, 0.06, 0.16], [T.bina2, 0.06, 0.16]] })),
      actors: { me: { ...STAND, face: 20, track: [{ t: 37.2, pose: 'crossed', expr: 'smug' }, { t: T.bina2, pose: ['hips', { lean: -6, headNod: -8 }], expr: 'happy' }] } },
    }),
    cut({ id: 'spin', set: 'roof', start: 39.6,
      camera: [{ t: 39.5, pos: [3.0, 1.6, 3.9], look: [1.45, 1.4, 0.1], fov: 56, push: 0.06, arc: -1.2 }],
      update: P.chain(tvOff, phoneOff, fxs({ punch: [[T.chuno, 0.12, 0.2]], hits: [T.chuno], hitAmp: 0.03 })),
      actors: { me: { at: [0.95, 0, 0.45], face: 25, track: [{ t: 39.5, pose: ['pointFwd', { headTurn: 20 }], expr: 'excited' }, { t: T.chuno + 0.1, pose: 'cheer', expr: 'excited' }, { t: T.bolo2 - 0.1, pose: 'holdUp', expr: 'happy' }], talk: [[41.3, 42.1]] } },
    }),
    shot({ id: 'save', set: 'roof', start: 42.1,
      camera: [{ t: 42.0, pos: [0.7, 1.5, 3.0], look: [0.1, 1.55, 0.3], fov: 54, push: 0.06, arc: 1.2 }],
      update: P.chain(tvOff, phoneOff, fxs({ hits: [T.save + 0.25], hitAmp: 0.02 })),
      actors: { me: { ...STAND, track: [{ t: 42.0, pose: 'hips', expr: 'smug' }, { t: T.save, pose: 'pointUp', expr: 'happy' }] } },
    }),
    shot({ id: 'key', set: 'roof', start: 44.45,
      camera: [{ t: 44.4, pos: [0.4, 1.4, 2.6], look: [-0.6, 1.9, -3.5], fov: 56, push: 0.05, arc: -1.0 },
        { t: T.key - 0.1, frames: 14, pos: [-0.6, 2.2, 0.4], look: [NEON_AT[0], NEON_AT[1], NEON_AT[2]], fov: 56, push: 0.04, arc: 0.8, ease: 'outCubic' }],
      update: P.chain(tvOff, phoneOff, fxs({ hits: [T.key + 0.1], hitAmp: 0.04 })),
      actors: { me: { ...STAND, face: 180, track: [{ t: 44.4, pose: 'cheer', expr: 'excited' }] } },
    }),
  ],

  fx: [
    fx.flash({ t: 0.17, frames: 2, strength: 0.15, bloom: 0.3, color: '#fff4dc' }),
    fx.flash({ t: T.bhool, frames: 3, strength: 0.35, bloom: 0.5, color: '#ffffff' }),
    fx.flash({ t: T.mat, frames: 3, strength: 0.25, bloom: 0.4, color: '#fff4dc' }),
    fx.flash({ t: T.mein, frames: 3, strength: 0.3, bloom: 0.5, color: '#c8f6ff' }),
    fx.flash({ t: T.hook + 0.5, frames: 3, strength: 0.25, bloom: 0.45, color: '#ffe8c0' }),
    fx.flash({ t: T.reel, frames: 4, strength: 0.3, bloom: 0.5, color: '#e0d8ff' }),
    fx.flash({ t: T.likhi2, frames: 3, strength: 0.25, bloom: 0.4, color: '#d8ffe8' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.35, bloom: 0.6, color: '#d0f6ff' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 8.5, gainDb: -2 }, { t: 19.7, gainDb: -4 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      ...BALL_T.map((t) => ({ t: t + 0.42, file: 'audio/thud.wav', peakDb: -24 })),
      { t: T.nahi, file: 'audio/fail.wav', peakDb: -20 },
      { t: 3.3, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.on, file: 'audio/click.wav', peakDb: -16 },
      { t: T.bhool, file: 'audio/poof.wav', peakDb: -16 },
      { t: T.mat, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.likho + 0.15, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.seriously, file: 'audio/punch.wav', peakDb: -16 },
      { t: 8.5, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.topic, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.on2, file: 'audio/shutter.wav', peakDb: -18 },
      { t: T.bolo, file: 'audio/bubble.wav', peakDb: -24 },
      { t: T.dost, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.idhar, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.udhar + 0.15, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.wapas, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.atko + 0.05, file: 'audio/thud.wav', peakDb: -16 },
      { t: T.hanso, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.paanch, file: 'audio/click.wav', peakDb: -20 },
      { t: 19.7, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.mein, file: 'audio/poof.wav', peakDb: -16 },
      { t: T.tez, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.hook, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.hook + 0.5, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.kaat, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.kaat + 0.1, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.reel, file: 'audio/ding.wav', peakDb: -14 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.ke, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.saath, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.script3, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.likhi - 0.15, file: 'audio/fail.wav', peakDb: -22 },
      ...[0, 1, 2, 3, 4].map((k) => ({ t: 35.05 + k * 0.2, file: 'audio/click.wav', peakDb: -24 })),
      { t: T.likhi2, file: 'audio/punch.wav', peakDb: -14 },
      { t: T.bina, file: 'audio/ding.wav', peakDb: -22 },
      { t: T.bina2, file: 'audio/ding.wav', peakDb: -22 },
      { t: T.aaj - 0.1, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.chuno, file: 'audio/bell.wav', peakDb: -18 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
