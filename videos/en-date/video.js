// "The worst first date" (A or B). English VO, 40.6 s. Built on ../_pro/pro.js, follows ../_pro/QUALITY.md.
// Original storytime comedy: a three-hour first date, he brought his mom, ordered for her, asked to split the
// bill (for his mom too). Her friends cry laughing, she tells it to camera for 15 minutes ("wait, wait, it gets
// worse"), ShifuCut cuts the best 40 s with "He brought his mom" first. 3 million views overnight. Then he
// commented. A: she replies / B: she pins it.
//   node engine/render.mjs videos/en-date --snap 0.3,2,5
import { defineVideo, Set3D, world, fx, orbit, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, win, seg, E, setS, bob, sign, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json)
const T = {
  worst: 0.16, first: 0.56, date: 0.96, lasted: 1.36, three: 1.92, hours: 2.32,
  he: 3.44, brought: 3.64, his: 3.92, mom: 4.08, he2: 4.88, ordered: 5.12, for: 5.52, her: 5.76,
  and: 6.4, then: 6.64, asked: 7.28, split: 7.88, bill: 8.32, for2: 8.96, mom2: 9.28, too: 9.6,
  she: 10.48, told: 10.64, story: 10.96, friends: 11.68, crying: 12.8, laughter: 13.6,
  so: 14.64, again: 15.52, camera: 16.48, fifteen: 17.52, minutes: 18.08, full: 18.88, wait1: 19.68, wait2: 20.64, gets: 21.56, worse: 21.76,
  shifu: 22.8, cut: 23.52, down: 23.96, best: 24.64, forty: 24.88, seconds: 25.2,
  with: 26.08, hb: 26.56, brought2: 26.8, mom3: 27.28, as: 27.68, very: 28.08, firstL: 28.48, line: 28.8,
  captions: 29.52, on: 30.08, threeM: 30.8, million: 31.28, views: 31.76, overnight: 32.24,
  and2: 33.36, then2: 33.52, he3: 34.16, commented: 34.32,
  a: 35.36, replies: 36.08, b: 37.2, pins: 38.0, comment: 38.96, a2: 39.44, or: 39.92, b2: 40.08, end: 40.64,
};

const RED = '#ff3b4a', GREEN = '#2fd16f', YEL = '#ffd23f', VIO = '#7c5cff', PINK = '#ff2bd6', CYAN = '#20e3ff', ORANGE = '#ff8a3d', INKC = '#141428';
const ROSE = '#ff5c8a', DRESS = '#e8507a', HAIR = '#5a2a1a';

// ---------------------------------------------------------------- 2D drawings
function drawHead(g, cx, cy, R, { body = DRESS, hair = HAIR, long = true, mood = 'happy', skin = '#fbf3ea' } = {}) {
  g.lineWidth = Math.max(5, R * 0.09); g.strokeStyle = INKC; g.lineJoin = 'round';
  if (long) { g.fillStyle = hair; rr(g, cx - R * 1.08, cy - R * 0.4, R * 2.16, R * 1.7, R * 0.5); g.fill(); }
  g.fillStyle = body; rr(g, cx - R * 1.15, cy + R * 0.78, R * 2.3, R * 1.5, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = skin; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = hair; g.beginPath(); g.arc(cx, cy - R * 0.08, R * 1.02, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = INKC; g.strokeStyle = INKC; g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.34, cy + R * 0.05, R * 0.1, 0, 7); g.fill(); }
  g.lineWidth = Math.max(5, R * 0.09); g.beginPath();
  if (mood === 'happy') g.arc(cx, cy + R * 0.3, R * 0.32, 0.15 * Math.PI, 0.85 * Math.PI);
  else { g.moveTo(cx - R * 0.25, cy + R * 0.5); g.lineTo(cx + R * 0.25, cy + R * 0.5); }
  g.stroke();
}
const drawHim = (g, cx, cy, R, mood = 'happy') => drawHead(g, cx, cy, R, { body: '#6f9a52', hair: '#c08a3a', long: false, mood });
function card(w, h, bg, fg, label, { at = [0, 0, 0], sub, rim = '#e4e4ee', order = 4 } = {}) {
  if (fg === '#ffffff') fg = '#ebebf2';
  return sign(w, h, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, H * 0.16); g.fillStyle = rim; g.fill();
    rr(g, 18, 18, W - 36, H - 36, H * 0.13); g.fillStyle = bg; g.fill();
    if (sub) { txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.42, W * 0.84), fg); txt(g, sub, W / 2, H * 0.76, fit(g, sub, H * 0.2, W * 0.8), fg); }
    else txt(g, label, W / 2, H / 2 + 4, fit(g, label, H * 0.55, W * 0.84), fg);
  }, { px: Math.max(240, 120 / h), at, order });
}
function bubble(w, h, label, { bg = '#f2f2f6', fg = INKC, at = [0, 0, 0], order = 5, flip = false } = {}) {
  return sign(w, h, (g, W, H) => {
    const tx = flip ? W * 0.7 : W * 0.3;
    g.fillStyle = INKC; rr(g, 4, 4, W - 8, H * 0.8 - 4, H * 0.3); g.fill();
    g.beginPath(); g.moveTo(tx - W * 0.08, H * 0.7); g.lineTo(tx - W * 0.04, H - 4); g.lineTo(tx + W * 0.1, H * 0.7); g.fill();
    g.fillStyle = bg; rr(g, 14, 14, W - 28, H * 0.8 - 24, H * 0.26); g.fill();
    g.beginPath(); g.moveTo(tx - W * 0.05, H * 0.72); g.lineTo(tx - W * 0.02, H - 18); g.lineTo(tx + W * 0.07, H * 0.72); g.fill();
    txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.4, W * 0.82), fg);
  }, { px: 260, at, order });
}
function heartPath(g, w, h) { g.beginPath(); g.moveTo(w / 2, h * 0.9); g.bezierCurveTo(w * 0.02, h * 0.55, w * 0.1, h * 0.08, w / 2, h * 0.3); g.bezierCurveTo(w * 0.9, h * 0.08, w * 0.98, h * 0.55, w / 2, h * 0.9); g.closePath(); }
function halfHeart(side) {
  return (g, w, h) => {
    g.save(); g.beginPath(); if (side < 0) { g.moveTo(0, 0); g.lineTo(w * 0.55, 0); g.lineTo(w * 0.44, h * 0.3); g.lineTo(w * 0.56, h * 0.5); g.lineTo(w * 0.45, h * 0.7); g.lineTo(w * 0.5, h); g.lineTo(0, h); } else { g.moveTo(w, 0); g.lineTo(w * 0.55, 0); g.lineTo(w * 0.44, h * 0.3); g.lineTo(w * 0.56, h * 0.5); g.lineTo(w * 0.45, h * 0.7); g.lineTo(w * 0.5, h); g.lineTo(w, h); }
    g.closePath(); g.clip();
    heartPath(g, w, h); g.fillStyle = '#e4e4ee'; g.fill();
    g.save(); g.translate(w * 0.06, h * 0.06); g.scale(0.88, 0.88); heartPath(g, w, h); g.fillStyle = ROSE; g.fill(); g.restore();
    g.restore();
  };
}
function laughFace(g, w, h) {
  g.fillStyle = YEL; g.beginPath(); g.arc(w / 2, h / 2, w * 0.44, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INKC; g.stroke();
  g.lineCap = 'round'; g.lineWidth = 12;
  for (const s of [-1, 1]) { g.beginPath(); g.arc(w / 2 + s * w * 0.15, h * 0.42, w * 0.08, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
  g.fillStyle = INKC; g.beginPath(); g.arc(w / 2, h * 0.58, w * 0.2, 0, Math.PI); g.closePath(); g.fill();
  g.fillStyle = '#4fb8ff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + s * w * 0.33, h * 0.52, w * 0.07, h * 0.11, s * 0.4, 0, 7); g.fill(); }
}
function clockFace(g, w, h) {
  g.fillStyle = '#efe6d8'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill();
  g.lineWidth = 16; g.strokeStyle = '#6a3a20'; g.stroke();
  g.fillStyle = INKC; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.save(); g.translate(w / 2 + Math.cos(a) * w * 0.35, h / 2 + Math.sin(a) * w * 0.35); g.rotate(a); g.fillRect(-w * 0.04, -6, w * 0.08, 12); g.restore(); }
}
function choiceCard(letter, label, bg, at) {
  return sign(0.95, 0.88, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 40); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 20, 20, w - 40, h - 40, 30); g.fillStyle = bg; g.fill(); txt(g, letter, w / 2, h * 0.36, h * 0.38, '#ffffff', { stroke: INKC, sw: 14 }); txt(g, label, w / 2, h * 0.75, fit(g, label, h * 0.16, w * 0.82), INKC); }, { px: 300, at, order: 6 });
}

// ---------------------------------------------------------------- SET: restaurant (candlelit table for three)
const HER = [-0.62, 0, 0.3], HIM = [0.62, 0, 0.3], MOM = [0, 0, -0.5];
function restaurant() {
  const set = new Set3D({
    background: '#2a0f1e', fog: { color: '#3a1428', density: 0.03 },
    grade: { vignette: 0.4, vignetteColor: '#12030a', saturation: 1.08, contrast: 1.04 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#fff2f0',
  });
  set.add(world.room({ w: 9, h: 3.8, d: 8, wall: { map: world.paintedTexture({ base: '#6a1f38', count: 220, seed: 11 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#4a2418', planks: 5 }), tile: 2.2 }, ceiling: { color: '#2a0d18' }, open: ['front'] }));
  // night window + framed hearts
  set.add(sign(2.2, 1.4, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0e1236'); gr.addColorStop(1, '#3a2a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#f2e6c8'; g.beginPath(); g.arc(w * 0.75, h * 0.28, h * 0.12, 0, 7); g.fill(); g.fillStyle = '#1a1030'; for (let i = 0; i < 8; i++) g.fillRect(i * w / 8 + 6, h * (0.62 + (i % 3) * 0.08), w / 10, h); g.fillStyle = '#ffd98a'; const r = mulberry32(3); for (let i = 0; i < 18; i++) g.fillRect(r() * w, h * (0.7 + r() * 0.25), 10, 12); }, { px: 220, at: [-1.6, 2.15, -3.93], order: 1 }));
  for (const [sx, sy, px, py] of [[2.36, 0.1, 0, 0.75], [2.36, 0.1, 0, -0.75], [0.1, 1.6, -1.13, 0], [0.1, 1.6, 1.13, 0], [0.06, 1.4, 0, 0]]) set.add(world.box({ size: [sx, sy, 0.08], at: [-1.6 + px, 2.15 + py, -3.9], color: '#c8a06a' }));
  set.add(sign(0.8, 0.8, (g, w, h) => { g.fillStyle = '#c8a06a'; g.fillRect(0, 0, w, h); g.fillStyle = '#3a1020'; g.fillRect(16, 16, w - 32, h - 32); g.save(); g.translate(w * 0.2, h * 0.2); g.scale(0.6, 0.6); heartPath(g, w, h); g.fillStyle = ROSE; g.fill(); g.restore(); }, { px: 240, at: [1.7, 2.3, -3.93], order: 1 }));
  // wall clock
  const clock = new THREE.Group(); clock.position.set(0.4, 2.65, -3.92); set.add(clock);
  clock.add(sign(1.0, 1.0, clockFace, { px: 260, at: [0, 0, 0.01], order: 2 }));
  const hourG = new THREE.Group(); hourG.add(world.box({ size: [0.05, 0.28, 0.02], at: [0, 0.12, 0], color: INKC })); hourG.position.z = 0.04; clock.add(hourG);
  const minG = new THREE.Group(); minG.add(world.box({ size: [0.035, 0.4, 0.02], at: [0, 0.18, 0], color: RED })); minG.position.z = 0.06; clock.add(minG);
  const hours = card(1.6, 0.52, INKC, YEL, '3 HOURS', { at: [0.4, 3.45, -3.8], rim: YEL }); set.add(hours);
  // table + chairs (seat top 0.42)
  const tbl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.05, 32), toon('#f2e2d0')); tbl.position.set(0, 0.72, 0); set.add(tbl);
  set.add(world.box({ size: [0.08, 0.7, 0.08], at: [0, 0.35, 0], color: '#3a2014' }));
  for (const [p, f] of [[HER, 60], [HIM, -60], [MOM, 0]]) {
    const ch = new THREE.Group(); ch.position.set(p[0], 0, p[2]); ch.rotation.y = f * Math.PI / 180; set.add(ch);
    ch.add(world.box({ size: [0.5, 0.06, 0.46], at: [0, 0.39, 0], color: '#8a2a3a' }));
    ch.add(world.box({ size: [0.5, 0.6, 0.06], at: [0, 0.7, -0.24], color: '#8a2a3a' }));
    for (const dx of [-0.2, 0.2]) for (const dz of [-0.18, 0.18]) ch.add(world.box({ size: [0.04, 0.38, 0.04], at: [dx, 0.19, dz], color: '#3a2014' }));
  }
  // plates, glasses, candle
  for (const [x, z] of [[-0.34, 0.2], [0.34, 0.2], [0, -0.32]]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.02, 24), toon('#f6f0e6')); pl.position.set(x, 0.755, z); set.add(pl); }
  const momPlate = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.02, 24), toon('#f6f0e6')); set.add(momPlate); momPlate.position.set(0, 0.755, -0.32);
  for (const [x, z] of [[-0.42, -0.05], [0.42, -0.05]]) { const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.025, 0.16, 12), toon('#c23a5a')); gl.position.set(x, 0.83, z); set.add(gl); }
  const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 12), toon('#f6ecd8')); candle.position.set(0.05, 0.84, 0.02); set.add(candle);
  const flame = new THREE.Mesh(new THREE.SphereGeometry(0.025, 10, 8), neon('#ffc870', 1.2)); flame.scale.y = 1.6; flame.position.set(0.05, 0.96, 0.02); set.add(flame);
  set.add(halo('#ffb060', 0.5, 0.5, [0.05, 0.96, 0.05]));
  // hook: a big heart that breaks on "worst"
  const hearts = [-1, 1].map((s) => { const q = sign(1.4, 1.3, halfHeart(s), { px: 260, order: 6 }); set.add(q); return q; });
  set.add(fx.burst({ at: [0, 2.3, 1.2], t0: T.worst + 0.08, count: 40, speed: 2.6, gravity: 4, life: 0.8, color: '#ffa0c0', mote: 0.05, intensity: 1.4, dir: [0, 0.3, 1], cone: 1.2, seed: 2 }));
  // mom appears with a poof
  set.add(fx.burst({ at: [0, 0.9, -0.6], t0: T.mom - 0.05, count: 40, speed: 2.2, gravity: 1, life: 0.6, color: '#c8a8e8', mote: 0.05, intensity: 0.9, dir: [0, 1, 0.3], cone: 1.4, seed: 7 }));
  const momTag = card(1.2, 0.46, '#7a4aa0', '#ffffff', 'HIS MOM', { at: [0, 2.0, -0.45], rim: '#e4e4ee' }); set.add(momTag);
  // ordering for her
  const order = bubble(1.6, 0.64, "SHE'LL HAVE SOUP.", { at: [0.3, 2.0, 0.25], flip: true }); set.add(order);
  const menu = sign(0.5, 0.7, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 20); g.fillStyle = '#3a1020'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#c8a06a'; g.stroke(); txt(g, 'MENU', w / 2, h * 0.2, h * 0.11, '#f2e2c0'); g.fillStyle = '#c8a06a'; for (let i = 0; i < 5; i++) g.fillRect(w * 0.18, h * (0.36 + i * 0.11), w * (0.4 + (i % 2) * 0.2), 10); }, { px: 400, at: [0.72, 1.25, 0.38], rot: [0, -0.9, 0.1], order: 4 });
  set.add(menu);
  // the bill
  const bill = sign(0.8, 1.05, (g, w, h) => {
    g.fillStyle = '#f6f2e8'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); for (let x = w; x >= 0; x -= w / 10) g.lineTo(x, h - (Math.round(x / (w / 10)) % 2 ? 0 : 24)); g.closePath(); g.fill();
    txt(g, 'BILL', w / 2, h * 0.1, h * 0.08, INKC);
    g.fillStyle = '#b8b0a0'; for (let i = 0; i < 4; i++) { g.fillRect(w * 0.1, h * (0.22 + i * 0.09), w * 0.5, 10); g.fillRect(w * 0.72, h * (0.22 + i * 0.09), w * 0.18, 10); }
    g.fillStyle = INKC; g.fillRect(w * 0.08, h * 0.6, w * 0.84, 8);
    txt(g, 'SPLIT', w / 2, h * 0.72, h * 0.1, '#2a2a3a');
  }, { px: 320, at: [0, 2.2, 0.5], order: 5 });
  set.add(bill);
  const plusMom = card(1.05, 0.38, RED, '#ffffff', "+ MOM'S SHARE", { at: [-0.4, 2.0, 0.5], rim: INKC, order: 7 }); set.add(plusMom);
  // light
  set.add(world.ambient({ sky: '#ffb8c8', ground: '#4a1a2a', intensity: 0.55 }));
  set.add(world.spot({ from: [0, 3.6, 0.6], to: [0, 0.7, 0], color: '#ffd8b0', intensity: 0.4, angle: 45, penumbra: 0.6, mapSize: 1024 }));
  set.add(fx.lightCone({ at: [0, 3.7, 0], dir: [0, -1, 0], length: 3.2, radius: 1.5, color: '#ffc890', opacity: 0.12, intensity: 1 }));

  set.onUpdate((t) => {
    // heart: solid until "worst", then halves fly apart and fall
    hearts.forEach((q, i) => { const s = i ? 1 : -1; const a = Math.max(0, t - T.worst - 0.05); setS(q, t < 1.3 ? 1 + 0.06 * Math.sin(t * 14) * (t < T.worst ? 1 : 0) : 0); q.position.set(s * (0.0 + a * 1.2), 2.3 - 2.5 * a * a, 1.2); q.rotation.z = s * -a * 1.6; });
    const sp = E.inOutCubic(seg(t, T.lasted, T.hours + 0.4)) * 3;
    minG.rotation.z = -(sp % 1) * Math.PI * 2; hourG.rotation.z = -((8 + sp) / 12) * Math.PI * 2;
    setS(hours, t > 1.3 && t < 3.4 ? pop(t, T.three, 0.3, 3) : 0);
    momPlate.visible = t > T.mom - 0.05;
    setS(momTag, t > T.mom && t < 4.85 ? pop(t, T.mom + 0.1, 0.3, 3) : 0);
    setS(order, t > 4.8 && t < 6.4 ? pop(t, T.ordered, 0.3) : 0);
    menu.visible = t > 4.7 && t < 6.4;
    setS(bill, t > 6.5 && t < 10.4 ? pop(t, T.asked, 0.35) : 0); bill.rotation.z = bob(t, 0.04, 0.7);
    setS(plusMom, t > 8.8 && t < 10.4 ? pop(t, T.mom2, 0.3, 3.5) : 0); plusMom.rotation.z = -0.07;
    flame.scale.x = 1 + 0.12 * Math.sin(t * 17); phoneVis(t);
  });
  return set;
}

// ---------------------------------------------------------------- SET: home (friends' sofa at x 0, her bedroom at x 30)
const BX = 30;
function home() {
  const set = new Set3D({
    background: '#1c1530', fog: { color: '#241a3a', density: 0.03 },
    grade: { vignette: 0.32, vignetteColor: '#08040f', saturation: 1.1, contrast: 1.03 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#fff4f6',
  });
  // living room
  set.add(world.room({ w: 8, h: 3.6, d: 7, wall: { map: world.paintedTexture({ base: '#3e6a8a', count: 200, seed: 21 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#7a4a2a', planks: 5 }), tile: 2.2 }, ceiling: { color: '#2a2a40' }, open: ['front'] }));
  set.add(world.box({ size: [2.4, 0.42, 0.8], at: [0, 0.21, -1.0], color: '#d8604a' }));
  set.add(world.box({ size: [2.4, 0.6, 0.22], at: [0, 0.65, -1.35], color: '#c4523e' }));
  for (const s of [-1, 1]) set.add(world.box({ size: [0.24, 0.55, 0.8], at: [s * 1.3, 0.28, -1.0], color: '#c4523e' }));
  set.add(world.box({ size: [1.0, 0.36, 0.55], at: [0, 0.18, 0.1], color: '#5a3a24' }));
  const lampL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.22, 0.3, 16), neon('#ffd08a', 0.9)); lampL.position.set(-1.9, 1.5, -1.3); set.add(lampL);
  set.add(world.box({ size: [0.04, 1.35, 0.04], at: [-1.9, 0.68, -1.3], color: '#2a2030' }));
  set.add(sign(1.3, 0.9, (g, w, h) => { g.fillStyle = '#e8c890'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a4a6a'; g.fillRect(16, 16, w - 32, h - 32); g.fillStyle = '#f2b632'; g.beginPath(); g.arc(w * 0.35, h * 0.45, h * 0.16, 0, 7); g.fill(); g.fillStyle = '#4f9a52'; g.beginPath(); g.moveTo(16, h - 16); g.lineTo(w * 0.5, h * 0.5); g.lineTo(w - 16, h - 16); g.fill(); }, { px: 220, at: [0.3, 2.2, -3.43], order: 1 }));
  const faces = Array.from({ length: 6 }, (_, i) => { const q = sign(0.5, 0.5, laughFace, { px: 260, order: 5 }); set.add(q); return q; });
  const hahas = ['HAHA', 'HAHAHA', 'STOP!'].map((s, i) => { const q = bubble(1.1, 0.48, s, { at: [[-0.8, 0.6, 0][i], [1.85, 2.05, 2.35][i], -0.8], order: 6 + i, flip: i === 1 }); set.add(q); return q; });
  set.add(world.ambient({ sky: '#c8d0ff', ground: '#3a2a3a', intensity: 0.55 }));
  set.add(world.sun({ from: [2, 6, 5], to: [0, 0, -1], color: '#ffe8d0', intensity: 0.38, area: 9, mapSize: 1024 }));
  // bedroom at x = BX
  set.add(world.box({ size: [8, 3.6, 0.2], at: [BX, 1.8, -2.5], color: '#4a2a5a' }));
  set.add(world.box({ size: [8, 0.05, 7], at: [BX, 0, 0.5], color: '#6a4a5a' }));
  set.add(sign(7.6, 3.2, (g, w, h) => { g.fillStyle = '#4a2a5a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,200,230,0.12)'; g.lineWidth = 10; for (let x = 0; x < w; x += 50) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } }, { px: 60, at: [BX, 1.8, -2.38], order: 1 }));
  set.add(world.box({ size: [2.0, 0.45, 1.6], at: [BX - 1.7, 0.22, -1.5], color: '#e8d8f0' }));
  set.add(world.box({ size: [2.0, 0.12, 1.0], at: [BX - 1.7, 0.5, -1.25], color: ROSE }));
  set.add(world.box({ size: [2.0, 0.9, 0.12], at: [BX - 1.7, 0.45, -2.3], color: '#7a4a8a' }));
  // fairy lights (small warm bulbs along the wall)
  for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), neon(i % 2 ? '#ffd08a' : '#ffa0c8', 1.1)); b.position.set(BX - 3 + i * 0.55, 2.9 - 0.18 * Math.sin(i * 1.3) ** 2, -2.3); set.add(b); }
  // poster
  set.add(sign(0.9, 1.2, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.save(); g.translate(w * 0.15, h * 0.2); g.scale(0.7, 0.55); heartPath(g, w, h); g.fillStyle = ROSE; g.fill(); g.restore(); txt(g, 'LOVE?', w / 2, h * 0.84, h * 0.12, INKC); }, { px: 240, at: [BX + 2.3, 1.9, -2.36], order: 2 }));
  // tripod + phone + ring light (facing her, she stands at BX, z -1)
  const tri = new THREE.Group(); tri.position.set(BX + 0.8, 0, 0.35); tri.rotation.y = Math.PI + 0.5; set.add(tri);
  for (const a of [0, 2.1, 4.2]) { const l = world.box({ size: [0.035, 1.3, 0.035], at: [Math.sin(a) * 0.18, 0.62, Math.cos(a) * 0.18], color: '#20202a' }); l.rotation.set(Math.cos(a) * 0.22, 0, -Math.sin(a) * 0.22); tri.add(l); }
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.03, 10, 40), neon('#fff1dc', 0.9)); ring.position.set(0, 1.4, 0); tri.add(ring);
  tri.add(world.box({ size: [0.14, 0.26, 0.02], at: [0, 1.4, 0.01], color: '#121218' }));
  const rec = card(0.9, 0.36, RED, '#ffffff', 'REC', { at: [BX + 0.55, 2.4, -0.9], rim: INKC }); set.add(rec);
  const timer = card(1.4, 0.5, INKC, YEL, '15:00', { at: [BX, 2.75, -0.9], rim: YEL }); set.add(timer);
  const waits = [['WAIT,', -0.4, 2.15], ['WAIT!', 0.42, 2.4], ['IT GETS WORSE', 0, 2.85]].map(([s, dx, y], i) => { const q = bubble(i === 2 ? 1.7 : 0.85, i === 2 ? 0.56 : 0.4, s, { at: [BX + dx, y, -0.85 + i * 0.02], order: 6 + i, flip: i === 1, bg: i === 2 ? YEL : '#f2f2f6' }); set.add(q); return q; });
  // his comment on her phone (big floating notification)
  const note = sign(1.9, 0.95, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 40); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 20, 20, w - 40, h - 40, 32); g.fillStyle = '#1a1830'; g.fill();
    g.save(); g.beginPath(); g.arc(h * 0.42, h * 0.5, h * 0.27, 0, 7); g.clip(); g.fillStyle = '#4a6a3a'; g.fillRect(0, 0, w, h); drawHim(g, h * 0.42, h * 0.48, h * 0.18, 'flat'); g.restore();
    g.lineWidth = 8; g.strokeStyle = '#e4e4ee'; g.beginPath(); g.arc(h * 0.42, h * 0.5, h * 0.27, 0, 7); g.stroke();
    txt(g, 'NEW COMMENT', w * 0.62, h * 0.32, fit(g, 'NEW COMMENT', h * 0.13, w * 0.5), '#a8a4c8', { align: 'center' });
    txt(g, 'Mom says hi.', w * 0.62, h * 0.6, fit(g, 'Mom says hi.', h * 0.2, w * 0.52), '#ffffff');
  }, { px: 260, at: [BX, 2.6, -0.6], order: 7 });
  set.add(note);
  const cardA = choiceCard('A', 'SHE REPLIES', ROSE, [BX - 0.55, 2.55, -0.5]);
  const cardB = choiceCard('B', 'SHE PINS IT', VIO, [BX + 0.55, 2.55, -0.5]);
  set.add(cardA); set.add(cardB);
  const endCard = sign(2.0, 1.25, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 50); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 22, 22, w - 44, h - 44, 40); g.fillStyle = INKC; g.fill(); txt(g, 'COMMENT', w / 2, h * 0.28, h * 0.16, '#ebebf2'); }, { px: 260, at: [BX, 2.7, -0.45], order: 8 });
  const ab = ['A', 'OR', 'B'].map((s, i) => { const q = sign(i === 1 ? 0.5 : 0.52, 0.52, (g, w, h) => { if (i !== 1) { rr(g, 8, 8, w - 16, h - 16, h * 0.25); g.fillStyle = i ? VIO : ROSE; g.fill(); } txt(g, s, w / 2, h / 2 + 4, h * (i === 1 ? 0.36 : 0.6), '#ebebf2', { stroke: INKC, sw: 12 }); }, { px: 300, at: [BX + (i - 1) * 0.6, 2.5, -0.4], order: 9 }); set.add(q); return q; });
  set.add(endCard);
  set.add(P.confetti({ at: [BX, 3.3, -0.4], t0: T.b2 + 0.05, count: 150, speed: 4.5, gravity: 3, life: 0.9, colors: [ROSE, VIO, '#ffffff', YEL], seed: 9 }));
  set.add(fx.burst({ at: [BX - 0.55, 2.55, -0.3], t0: T.a, count: 40, speed: 2.4, gravity: 2, life: 0.8, color: '#ffc0d0', mote: 0.05, intensity: 1.4, dir: [0, 0.3, 1], cone: 1.2, seed: 41 }));
  set.add(fx.burst({ at: [BX + 0.55, 2.55, -0.3], t0: T.b, count: 40, speed: 2.4, gravity: 2, life: 0.8, color: '#d0c0ff', mote: 0.05, intensity: 1.4, dir: [0, 0.3, 1], cone: 1.2, seed: 42 }));
  set.add(world.sun({ from: [BX + 2, 6, 5], to: [BX, 0, -1], color: '#ffe0f0', intensity: 0.3, area: 9, mapSize: 1024 }));
  set.add(world.spot({ from: [BX + 0.8, 1.4, 0.35], to: [BX, 1.2, -1], color: '#fff1dc', intensity: 0.25, angle: 40, penumbra: 0.6, mapSize: 512 }));

  set.onUpdate((t) => {
    phoneVis(t);
    faces.forEach((q, i) => { const r = mulberry32(30 + i); const x = (r() - 0.5) * 2.2, y = 1.55 + r() * 0.55; setS(q, t > 11.5 && t < 14.6 ? pop(t, T.crying + i * 0.13, 0.28, 3) : 0); q.position.set(x, y + bob(t, 0.06, 1.6, i * 0.3), -0.7 + i * 0.01); q.rotation.z = bob(t, 0.2, 1.8, i * 0.2); });
    hahas.forEach((q, i) => setS(q, t > 10.4 && t < 14.6 ? pop(t, [T.story, T.friends + 0.2, T.laughter][i], 0.28, 3) : 0));
    setS(rec, t > 14.5 && t < 17.4 ? pop(t, T.again, 0.3) : 0);
    setS(timer, t > 17.4 && t < T.wait1 - 0.05 ? pop(t, T.fifteen, 0.3, 3) : 0);
    waits.forEach((q, i) => { setS(q, t > 19 && t < 22.7 ? pop(t, [T.wait1, T.wait2, T.gets][i], 0.28, 3) : 0); q.rotation.z = [0.06, -0.06, 0.03][i] + bob(t, 0.02, 1.4, i); });
    setS(note, t > 33.2 && t < 35.3 ? pop(t, T.commented, 0.35, 2.6) : 0);
    setS(cardA, t > 35.2 && t < 38.9 ? pop(t, T.a, 0.32) : 0);
    setS(cardB, t > 35.2 && t < 38.9 ? pop(t, T.b, 0.32) : 0);
    setS(endCard, t > 38.8 ? pop(t, T.comment - 0.05, 0.3) : 0);
    ab.forEach((q, i) => setS(q, t > 38.8 ? pop(t, [T.a2, T.or, T.b2][i], 0.28, 3) : 0));
  });
  return set;
}
const GEAR = {};
function phoneProp() { const g = new THREE.Group(); const b = world.box({ size: [0.09, 0.17, 0.015], at: [0, 0.07, 0.04], color: '#141418' }); g.add(b); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.15), neon('#9fc8ff', 0.8)); s.position.set(0, 0.07, 0.049); g.add(s); return g; }
const holdPhone = (ctx) => { if (ctx.cast.her) P.wear(ctx.cast.her, 'R', GEAR.p ??= phoneProp()); GEAR.p.visible = ctx.t > 33.0; };
const phoneVis = (t) => { if (GEAR.p) GEAR.p.visible = t > 33.0; };

// ---------------------------------------------------------------- SET: ShifuCut space (magic moment + views: the real app on a phone, BRIEF_APP.md)
const M = { drop: T.shifu, cut: T.down, best: T.best, q0: T.hb - 0.15, q1: T.as, fly0: T.as, top: T.firstL, caps: T.captions, posted: T.on + 0.3 };
const HOOK = ['HE BROUGHT HIS MOM.'];
const PH = [0, 3.7, -3];   // app phone (w 1.5: screen 1.5 x 3.12)
// the editor holds its "best 40 s" state while she says the line, then the hook flies to the front on "very first"
const HOLD_A = 24.89, HOLD_B = 28.0;
const appTime = (t) => (t < HOLD_A ? t : t < HOLD_B ? HOLD_A : t - (HOLD_B - HOLD_A));
const HB = ['he', 'brought', 'his', 'mom'];
const herPreview = (g, x, y, w, h) => {
  g.save(); rr(g, x, y, w, h, 6); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#5a2a6a'); gr.addColorStop(1, '#c8406a'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,220,240,0.22)'; g.fillRect(x + w * 0.66, y + h * 0.1, w * 0.2, h * 0.14);
  drawHead(g, x + w / 2, y + h * (h > 700 ? 0.42 : h < 510 ? 0.44 : 0.68), w * 0.18);
  g.restore();
};
function holo() {
  const set = new Set3D({
    background: '#0a0620', fog: { color: '#160b34', density: 0.025 },
    grade: { vignette: 0.34, vignetteColor: '#05020f', saturation: 1.1 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const grid = new THREE.GridHelper(160, 80, new THREE.Color(VIO).multiplyScalar(0.9), new THREE.Color('#3a2a7a')); set.add(grid);
  const mr = mulberry32(5);
  for (let i = 0; i < 14; i++) { const h = 3 + mr() * 6, x = (i - 4) * 8 + mr() * 3; const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(h * 0.9, h, 5)), new THREE.LineBasicMaterial({ color: new THREE.Color(CYAN).multiplyScalar(0.6) })); m.position.set(x, h / 2, -40 - mr() * 8); set.add(m); }
  const ph = A.appPhone({ w: 1.5, at: PH, opts: { name: 'Mia', title: 'Worst date ever', preview: herPreview, length: 40, rawLength: 900 }, script: [
    { t: 22.4, screen: 'home', dur: 0.9, opts: { count: 4, saved: '1 h 12 m' } },
    { t: 23.15, screen: 'editor', dur: 2.9, opts: { hook: 'HE BROUGHT HIS MOM', fillers: ['wait', 'um', 'pause', 'uh'], words: HB, cuts: 96 } },
    { t: T.captions - 0.1 - (HOLD_B - HOLD_A), screen: 'captions', dur: 1.1, opts: { words: HB } },
    { t: T.threeM - 0.2 - (HOLD_B - HOLD_A), screen: 'export', dur: 0.9, opts: { hook: 'HE BROUGHT HIS MOM', doneText: 'Posted' } },
  ] });
  set.add(ph.group);
  const reel = (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8a4aa0'); gr.addColorStop(1, '#e8507a'); g.fillStyle = gr; rr(g, 0, 0, w, h, w * 0.08); g.fill();
    drawHead(g, w / 2, h * 0.5, w * 0.2);
    g.lineWidth = 10; g.strokeStyle = '#ffffff'; rr(g, 5, 5, w - 10, h - 10, w * 0.07); g.stroke();
  };
  const raw = sign(1.1, 1.7, (g, w, h) => { reel(g, w, h); rr(g, w * 0.07, h * 0.08, w * 0.86, h * 0.14, 24); g.fillStyle = '#5a5a66'; g.fill(); txt(g, 'RAW  15:00', w / 2, h * 0.15, h * 0.07, '#ffffff'); }, { px: 240, order: 5 });
  set.add(raw);
  set.add(fx.burst({ at: [PH[0], PH[1], PH[2] + 0.3], t0: M.drop + 0.3, count: 40, speed: 2.6, gravity: 2, life: 0.8, color: '#cbb8ff', mote: 0.05, intensity: 1.2, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // 3D snip flourish: red filler chunks fly off both sides of the timeline
  [-1, 1].forEach((s, k) => set.add(fx.burst({ at: [PH[0] + s * 0.7, PH[1] - 0.7, PH[2] + 0.2], t0: 24.05 + k * 0.05, count: 30, speed: 2.4, gravity: 4, life: 0.8, color: '#ff5470', mote: 0.045, intensity: 1.0, dir: [s, 0.5, 0.6], cone: 0.7, seed: 60 + k })));
  set.add(fx.burst({ at: [PH[0] - 0.6, PH[1] - 0.7, PH[2] + 0.2], t0: M.top + 0.05, count: 30, speed: 2.2, gravity: 2, life: 0.8, color: '#ffc94a', mote: 0.045, intensity: 1.0, dir: [-1, 0.4, 0.6], cone: 0.9, seed: 22 }));
  // over the preview window: 15:00 > 0:40, then her line
  const fortyS = card(1.9, 0.5, INKC, YEL, '15:00  >  0:40', { at: [0, 3.64, PH[2] + 0.4], rim: YEL, order: 7 }); set.add(fortyS);
  const quote = sign(2.2, 0.62, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h * 0.3); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 22, 22, w - 44, h - 44, h * 0.24); g.fillStyle = '#2a0f3a'; g.fill(); txt(g, HOOK[0], w / 2, h / 2 + 4, fit(g, HOOK[0], h * 0.42, w * 0.86), YEL); }, { px: 300, at: [0, 4.3, PH[2] + 0.45], order: 8 });
  set.add(quote);
  // posted: views climbing overnight
  const counters = ['200K', '900K', '2M', '3M'].map((s, i) => { const q = card(2.1, 0.46, INKC, YEL, s + ' VIEWS', { at: [0, PH[1] + 1.56, PH[2] + 0.25 + i * 0.01], rim: YEL, order: 7 }); set.add(q); return q; });
  const cTimes = [T.threeM, T.million, T.views, T.overnight];
  const moon = sign(0.6, 0.6, (g, w, h) => { g.fillStyle = '#f2e6c8'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.42, 0, 7); g.fill(); g.fillStyle = '#0a0620'; g.beginPath(); g.arc(w * 0.68, h * 0.38, w * 0.36, 0, 7); g.fill(); }, { px: 240, order: 3 }); set.add(moon);
  const sunQ = sign(0.7, 0.7, (g, w, h) => { g.fillStyle = '#ffc040'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.3, 0, 7); g.fill(); g.strokeStyle = '#ffc040'; g.lineWidth = 14; g.lineCap = 'round'; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * w * 0.38, h / 2 + Math.sin(a) * w * 0.38); g.lineTo(w / 2 + Math.cos(a) * w * 0.47, h / 2 + Math.sin(a) * w * 0.47); g.stroke(); } }, { px: 240, order: 3 }); set.add(sunQ);
  const hearts = Array.from({ length: 10 }, (_, i) => { const q = sign(0.28, 0.28, (g, w, h) => { heartPath(g, w, h); g.fillStyle = i % 2 ? ROSE : '#ff8ab0'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#e4e4ee'; g.stroke(); }, { px: 240, order: 4 }); set.add(q); return q; });
  set.add(P.confetti({ at: [0, PH[1] + 2.4, PH[2] + 0.4], t0: T.overnight + 0.05, count: 110, speed: 4.5, gravity: 3, life: 1.2, colors: [PINK, CYAN, YEL, '#ffffff', VIO], seed: 31 }));
  set.add(world.ambient({ sky: '#b8a8ff', ground: '#2a1840', intensity: 0.7 }));
  set.add(world.sun({ from: [2, 7, 6], to: [0, 2, -3], color: '#e8e4ff', intensity: 0.3, area: 8, mapSize: 1024 }));

  set.onUpdate((t) => {
    grid.position.z = (t * 2) % 2;
    ph.tick(appTime(t));
    setS(ph.group, t < 22.6 ? 0 : E.outBack(seg(t, 22.6, 22.95), 1.4));
    ph.group.position.set(PH[0], PH[1] + bob(t, 0.015, 0.45), PH[2]); ph.group.rotation.set(0, Math.sin(t * 0.7) * 0.03, bob(t, 0.008, 0.4));
    const dropEnd = M.drop + 0.3;
    const du = E.inOutCubic(seg(t, M.drop - 0.15, dropEnd));
    raw.visible = t > 22.6 && t < dropEnd;
    raw.position.set(lerp(-1.9, PH[0], du), lerp(5.6, PH[1] + 0.2, du) + Math.sin(du * Math.PI) * 0.4, lerp(-1.6, PH[2] + 0.15, du));
    raw.rotation.set(0, lerp(0.5, 0, du), lerp(-0.3, 0, du) + bob(t, 0.04, 0.8)); raw.scale.setScalar(Math.max(0.001, (1 - 0.7 * du) * E.outBack(seg(t, 22.6, 22.85), 1.5)));
    setS(fortyS, t > T.best - 0.1 && t < M.q0 - 0.05 ? win(t, T.forty, M.q0 - 0.25) : 0);
    setS(quote, t > M.q0 - 0.1 && t < M.q1 + 0.25 ? win(t, M.q0, M.q1, 0.36, 0.22) : 0);
    counters.forEach((q, i) => setS(q, t > cTimes[i] && (i === 3 || t < cTimes[i + 1]) ? pop(t, cTimes[i], 0.25, 3) : 0));
    // night -> day beside the phone on "overnight"
    const ou = E.inOutSine(seg(t, T.views, T.overnight + 0.6));
    setS(moon, t > T.threeM && ou < 0.55 ? 1 : 0); moon.position.set(-1.25, lerp(4.6, 3.4, ou), PH[2] - 0.3);
    setS(sunQ, ou > 0.45 ? pop(t, T.overnight, 0.3) : 0); sunQ.position.set(1.25, 4.4 + bob(t, 0.05, 0.6), PH[2] - 0.3);
    hearts.forEach((q, i) => { const a = ((t - T.threeM) * 0.6 + i / 10) % 1; const r = mulberry32(90 + i); const sx = i % 2 ? 1 : -1; setS(q, t > T.threeM + 0.3 ? 1 - a * 0.6 : 0); q.position.set(sx * (0.95 + r() * 0.6) + Math.sin(t * 2 + i) * 0.08, 1.8 + a * 3.6, PH[2] - 0.2 - r() * 0.4); });
  });
  return set;
}

// ---------------------------------------------------------------- shots
function mergeRuns(list) {
  const out = []; let i = 0;
  while (i < list.length) {
    let j = i; while (j + 1 < list.length && list[j + 1].set === list[i].set) j++;
    const parts = list.slice(i, j + 1); i = j + 1;
    if (parts.length === 1) { out.push(parts[0]); continue; }
    const cam = []; const actors = {};
    parts.forEach((p, k) => { const ks = p.camera.map((c) => ({ ...c })); if (k > 0) ks[0] = { ...ks[0], t: p.start - 1 / 30, frames: 1, ease: 'step' }; cam.push(...ks); });
    const names = new Set(parts.flatMap((p) => Object.keys(p.actors ?? {})));
    for (const n of names) {
      const first = parts.find((p) => p.actors?.[n]).actors[n];
      const track = []; const talk = [];
      parts.forEach((p, k) => {
        const a = p.actors?.[n]; const t0 = k === 0 ? -1 : p.start;
        if (!a) { track.push({ t: t0, visible: false }); return; }
        track.push({ t: t0, visible: true, at: a.at, face: a.face ?? 0 });
        for (const key of a.track ?? []) track.push({ ...key, t: Math.max(key.t, t0) });
        talk.push(...(a.talk ?? []));
      });
      actors[n] = { at: first.at, face: first.face ?? 0, track, talk };
    }
    const ups = parts.map((p) => p.update);
    out.push({ id: parts.map((p) => p.id).join('+'), set: parts[0].set, start: parts[0].start, transition: parts[0].transition, camera: cam, actors,
      update: (ctx) => { let k = 0; while (k + 1 < parts.length && ctx.t >= parts[k + 1].start - 1 / 30) k++; if (ups[k]) ups[k](ctx); } });
  }
  return out;
}
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
// the three at the table (him + her seated from the start, mom from "brought")
const herSit = (track = [], talk) => ({ at: HER, face: 60, track: [{ t: -1, pose: 'sit', expr: 'neutral' }, ...track], talk });
const himSit = (track = [], talk) => ({ at: HIM, face: -60, track: [{ t: -1, pose: 'sit', expr: 'happy' }, ...track], talk });
const momSit = (track = [], talk) => ({ at: MOM, face: 0, track: [{ t: -1, pose: 'sit', expr: 'happy' }, ...track], talk });
const HERB = [BX, 0, -1.0];

export default defineVideo({
  cast: {
    her: { size: 0.5, body: { color: DRESS, pattern: 'plain', width: 0.62 }, hair: { style: 'long', color: HAIR }, expr: 'neutral' },
    him: { size: 0.5, body: { color: '#6f9a52', pattern: 'stripes', accent: '#5a8040', count: 4, width: 0.66 }, hair: { style: 'bowl', color: '#c08a3a' }, expr: 'happy' },
    mom: { size: 0.48, body: { color: '#7a4aa0', pattern: 'buttons', accent: '#e8d0ff', width: 0.72 }, hair: { style: 'bun', color: '#b8b8c4' }, expr: 'happy' },
    f1: { size: 0.48, body: { color: '#2fb3a0', pattern: 'plain', width: 0.64 }, hair: { style: 'cap', color: '#1d1330' }, expr: 'happy' },
    f2: { size: 0.48, body: { color: '#f2b632', pattern: 'stripes', accent: '#e0902a', count: 3, width: 0.62 }, hair: { style: 'bun', color: '#7a3a1a' }, expr: 'happy' },
  },
  sets: { restaurant, home, holo },

  shots: mergeRuns([
    // ---- A. worst first date, three hours
    cut({ id: 'heart', set: 'restaurant', start: 0,
      camera: [{ t: 0, pos: [0, 2.3, 3.4], look: [0, 2.2, 1.2], fov: 56, push: 0.06, arc: 0 },
        { t: T.date - 0.05, frames: 14, pos: [0.3, 1.7, 3.0], look: [0, 1.0, 0], fov: 54, push: 0.05, arc: 2, ease: 'inOutCubic' }],
      update: P.camFx({ hits: [T.worst + 0.06], hitAmp: 0.05 }),
      actors: { her: herSit([{ t: 0.9, pose: ['sit', { headTilt: 10 }], expr: 'bored' }]), him: himSit([], [[0.9, 1.4]]) },
    }),
    cut({ id: 'clock', set: 'restaurant', start: T.lasted - 0.06,
      camera: [{ t: 1.2, pos: [0.3, 3.0, -0.4], look: [0.4, 3.0, -3.9], fov: 54, push: 0.1, arc: 3 }],
      update: P.camFx({ punch: [[T.three, 0.1, 0.2]] }),
    }),
    // ---- B. he brought his mom
    cut({ id: 'mom', set: 'restaurant', start: T.he - 0.1,
      camera: [{ t: 3.3, pos: [0.1, 1.55, 2.7], look: [0, 1.15, -0.3], fov: 54, push: 0.05, arc: -2 },
        { t: T.mom - 0.05, frames: 10, pos: [0.0, 1.5, 2.5], look: [0, 1.35, -0.4], fov: 52, push: 0.04, arc: 1, ease: 'outCubic' }],
      update: P.camFx({ hits: [T.mom], hitAmp: 0.04 }),
      actors: {
        her: herSit([{ t: 3.3, pose: 'sit', expr: 'neutral' }, { t: T.mom + 0.1, pose: ['sit', { lean: -8 }], expr: 'surprised' }]),
        him: himSit([{ t: 3.3, pose: ['sit', { headTurn: -15 }], expr: 'happy' }, { t: T.his, pose: ['mirror', 'point'], expr: 'excited' }], [[3.4, 4.6]]),
        mom: momSit([{ t: 3.3, visible: false }, { t: T.mom - 0.05, visible: true, pose: 'squash' }, { t: T.mom + 0.08, pose: 'wave1', expr: 'excited' }, { t: T.mom + 0.4, pose: 'wave2' }, { t: T.mom + 0.65, pose: 'wave1' }]),
      },
    }),
    cut({ id: 'order', set: 'restaurant', start: T.he2 - 0.08,
      camera: [orbit({ t: 4.7, target: [0.2, 1.4, 0.2], dist: 3.3, yaw: -28, pitch: 8, fov: 52, push: 0.06, arc: 4 })],
      update: P.camFx({ punch: [[T.her, 0.08, 0.2]] }),
      actors: {
        her: herSit([{ t: 4.7, pose: ['sit', { headTilt: 10 }], expr: 'skeptical' }, { t: T.her, expr: 'angry' }]),
        him: himSit([{ t: 4.7, pose: ['mirror', 'pointFwd'], expr: 'smug' }], [[4.9, 6.2]]),
        mom: momSit([{ t: 4.7, pose: ['sit', { headTilt: 8 }], expr: 'happy' }]),
      },
    }),
    // ---- C. split the bill, for his mom too
    cut({ id: 'bill', set: 'restaurant', start: T.and - 0.08,
      camera: [{ t: 6.2, pos: [-0.3, 2.0, 3.7], look: [0, 1.6, 0], fov: 54, push: 0.05, arc: 2 }],
      update: P.camFx({ hits: [T.split + 0.05], hitAmp: 0.02 }),
      actors: {
        her: herSit([{ t: 6.2, pose: 'sit', expr: 'neutral' }, { t: T.split, pose: ['sit', { lean: -6 }], expr: 'surprised' }]),
        him: himSit([{ t: 6.2, pose: ['mirror', 'holdOut'], expr: 'happy' }], [[7.1, 8.7]]),
        mom: momSit([{ t: 6.2, pose: 'sit', expr: 'happy' }]),
      },
    }),
    cut({ id: 'too', set: 'restaurant', start: T.for2 - 0.08,
      camera: [{ t: 8.8, pos: [0.3, 1.5, 2.4], look: [-0.45, 1.4, 0.3], fov: 52, push: 0.02, arc: 1 }],
      update: P.camFx({ zoom: [[T.mom2, T.too + 0.6, 1.35]] }),
      actors: {
        her: herSit([{ t: 8.8, pose: ['sit', { headTilt: -8 }], expr: 'surprised' }, { t: T.too, pose: ['facepalm'], expr: 'dead' }]),
        him: himSit([{ t: 8.8, pose: ['mirror', 'holdOut'], expr: 'happy' }]),
        mom: momSit([{ t: 8.8, pose: 'wave1', expr: 'excited' }]),
      },
    }),
    // ---- D. friends crying with laughter
    cut({ id: 'friends', set: 'home', start: T.she - 0.08,
      camera: [{ t: 10.3, pos: [0.6, 1.6, 3.8], look: [0.2, 1.2, -0.8], fov: 58, push: 0.05, arc: -2 }],
      actors: {
        her: { at: [1.1, 0, -0.1], face: -50, track: [{ t: 10.3, pose: 'holdOut', expr: 'excited' }, { t: 11.2, pose: ['mirror', 'point'] }, { t: 11.8, pose: 'shrug', expr: 'angry' }], talk: [[10.4, 12.4]] },
        f1: { at: [-0.55, 0, -0.95], face: 15, track: [{ t: 10.3, pose: 'sit', expr: 'surprised' }, { t: 11.5, pose: ['sit', { headTilt: 10 }], expr: 'happy' }] },
        f2: { at: [0.45, 0, -0.95], face: 10, track: [{ t: 10.3, pose: 'sit', expr: 'surprised' }, { t: 11.7, pose: ['sit', { lean: -8 }], expr: 'excited' }] },
      },
    }),
    cut({ id: 'laugh', set: 'home', start: T.crying - 0.1,
      camera: [{ t: 12.6, pos: [-0.2, 1.6, 3.1], look: [0, 1.45, -0.9], fov: 56, push: 0.06, arc: 5 }],
      update: P.camFx({ shake: 0.008 }),
      actors: {
        f1: { at: [-0.55, 0, -0.95], face: 15, track: P.loop({ t0: 12.6, t1: 14.6, poses: [['sit', { lean: -10, headNod: -12 }], ['sit', { lean: 6, headNod: 10 }]], every: 4, exprs: ['excited', 'happy'] }) },
        f2: { at: [0.45, 0, -0.95], face: 10, track: P.loop({ t0: 12.6, t1: 14.6, poses: [['sit', { lean: 8, headTilt: 12 }], ['sit', { lean: -10, headNod: -10 }]], every: 3, exprs: ['happy', 'excited'] }) },
      },
    }),
    // ---- E. she tells it to the camera; 15 minutes of "wait, wait"
    cut({ id: 'toCam', set: 'home', start: T.so - 0.08,
      camera: [{ t: 14.5, pos: [BX - 1.2, 1.7, 2.0], look: [BX, 1.4, -1.0], fov: 56, push: 0.05, arc: -3 }],
      actors: { her: { at: HERB, face: 0, track: [{ t: 14.4, pose: 'wave1', expr: 'happy' }, { t: T.again, pose: 'holdOut', expr: 'excited' }], talk: [[14.6, 17.0]] } },
    }),
    cut({ id: 'fifteen', set: 'home', start: T.fifteen - 0.1,
      camera: [{ t: 17.3, pos: [BX - 0.1, 1.95, 2.5], look: [BX, 2.0, -1.0], fov: 54, push: 0.06, arc: 2 }],
      update: P.camFx({ punch: [[T.fifteen, 0.06, 0.2]] }),
      actors: { her: { at: HERB, face: 0, track: [{ t: 17.3, pose: 'holdOut', expr: 'excited' }, { t: 18.4, pose: 'shrug', expr: 'happy' }], talk: [[17.5, 19.2]] } },
    }),
    cut({ id: 'waits', set: 'home', start: T.wait1 - 0.12,
      camera: [orbit({ t: 19.4, target: [BX, 1.9, -1.0], dist: 3.4, yaw: -14, pitch: 4, fov: 56, push: 0.06, arc: 4 }),
        { t: T.gets - 0.1, frames: 10, pos: [BX + 0.3, 2.2, 2.0], look: [BX, 2.25, -1.0], fov: 56, push: 0.05, arc: -2, ease: 'outCubic' }],
      update: P.camFx({ hits: [T.wait1, T.wait2, T.worse], hitAmp: 0.025 }),
      actors: { her: { at: HERB, face: 0, track: [{ t: 19.4, pose: 'push', expr: 'excited' }, { t: T.wait2, pose: ['mirror', 'push'], expr: 'surprised' }, { t: T.gets, pose: 'armsUp', expr: 'excited' }], talk: [[19.6, 22.3]] } },
    }),
    // ---- F. ShifuCut magic
    cut({ id: 'drop', set: 'holo', start: T.shifu - 0.1,
      camera: [{ t: 22.6, pos: [-1.3, 3.75, 5.2], look: [0, 3.4, -3], fov: 50, push: 0.04, arc: 3 },
        { t: M.drop + 0.3, frames: 14, pos: [0, 2.85, 3.0], look: [0, 2.85, -3], fov: 50, push: 0.02, arc: 0.6, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[M.drop + 0.3, 0.05, 0.2]] }),
    }),
    cut({ id: 'snip', set: 'holo', start: M.drop + 0.85,
      camera: [{ t: 23.5, pos: [0, 2.8, 2.77], look: [0, 2.8, -3], fov: 50, push: 0.02, arc: 0.6 }],
      update: P.camFx({ hits: [M.cut], hitAmp: 0.03 }),
    }),
    cut({ id: 'forty', set: 'holo', start: T.best - 0.08,
      camera: [{ t: 24.4, pos: [0.9, 2.85, 2.8], look: [0, 2.85, -3], fov: 50, push: 0.015, arc: -1.2 }],
      update: P.camFx({ hits: [T.seconds], hitAmp: 0.02 }),
    }),
    cut({ id: 'quote', set: 'holo', start: M.q0 - 0.12,
      camera: [{ t: 26.2, pos: [-0.9, 2.85, 2.85], look: [0, 2.85, -3], fov: 50, push: 0.015, arc: 1.2 }],
      update: P.camFx({ hits: [T.mom3], hitAmp: 0.02 }),
    }),
    cut({ id: 'first', set: 'holo', start: T.as - 0.1,
      camera: [{ t: 27.5, pos: [0, 2.8, 2.77], look: [0, 2.8, -3], fov: 50, push: 0.02, arc: -0.6 }],
      update: P.camFx({ hits: [T.firstL + 0.05], hitAmp: 0.025 }),
    }),
    cut({ id: 'caps', set: 'holo', start: T.captions - 0.1,
      camera: [{ t: 29.3, pos: [0.8, 2.8, 2.8], look: [0, 2.8, -3], fov: 50, push: 0.02, arc: -1 }],
    }),
    cut({ id: 'views', set: 'holo', start: T.threeM - 0.12,
      camera: [{ t: 30.6, pos: [0.15, 2.9, 3.4], look: [0, 2.9, -3], fov: 50, push: 0.02, arc: -0.6 },
        { t: T.views - 0.05, frames: 14, pos: [-0.45, 2.9, 3.45], look: [0, 2.9, -3], fov: 50, push: 0.02, arc: 0.6, ease: 'outCubic' }],
      update: P.camFx({ hits: [T.overnight + 0.05], hitAmp: 0.02 }),
    }),
    // ---- G. and then, he commented
    cut({ id: 'then', set: 'home', start: T.and2 - 0.1,
      camera: [{ t: 33.2, pos: [BX - 0.8, 1.6, 1.7], look: [BX, 1.45, -1.0], fov: 52, push: 0.05, arc: -2 }],
      update: (ctx) => { holdPhone(ctx); },
      actors: { her: { at: HERB, face: 0, track: [{ t: 33.2, pose: 'holdUp', expr: 'happy' }] } },
    }),
    cut({ id: 'commented', set: 'home', start: T.he3 - 0.1,
      camera: [{ t: 34.0, pos: [BX, 2.3, 3.0], look: [BX, 2.15, -1.0], fov: 54, push: 0.02, arc: 0.5 }],
      update: P.chain(holdPhone, P.camFx({ zoom: [[T.commented, T.commented + 0.9, 1.3]], hits: [T.commented + 0.05], hitAmp: 0.03 })),
      actors: { her: { at: HERB, face: 0, track: [{ t: 34.0, pose: 'holdUp', expr: 'neutral' }, { t: T.commented + 0.1, pose: 'shock', expr: 'surprised' }] } },
    }),
    // ---- H. A or B, comment
    cut({ id: 'choice', set: 'home', start: T.a - 0.1,
      camera: [{ t: 35.2, pos: [BX, 2.15, 3.9], look: [BX, 2.05, -1.0], fov: 56, push: 0.03, arc: 1 }],
      update: P.chain(holdPhone, P.camFx({ punch: [[T.a, 0.05, 0.16], [T.b, 0.05, 0.16]] })),
      actors: { her: { at: HERB, face: 0, track: [{ t: 35.1, pose: ['think', { headTilt: 10 }], expr: 'suspicious' }, { t: T.a + 0.1, pose: ['mirror', 'pointUp'], expr: 'smug' }, { t: T.b + 0.1, pose: 'pointUp', expr: 'happy' }] } },
    }),
    cut({ id: 'end', set: 'home', start: T.comment - 0.1,
      camera: [{ t: 38.8, pos: [BX, 2.1, 3.8], look: [BX, 2.1, -1.0], fov: 56, push: 0.05, arc: -1.5 }],
      update: P.camFx({ hits: [T.b2 + 0.1], hitAmp: 0.03 }),
      actors: { her: { at: HERB, face: 0, track: [{ t: 38.8, pose: 'point', expr: 'happy' }, { t: T.b2, pose: 'cheer', expr: 'excited' }] } },
    }),
  ]),

  fx: [
    fx.flash({ t: T.worst + 0.06, frames: 3, strength: 0.2, bloom: 0.25, color: '#ffd0e0' }),
    fx.flash({ t: M.cut, frames: 3, strength: 0.15, bloom: 0.25, color: '#ffd0d0' }),
    fx.flash({ t: T.firstL + 0.05, frames: 3, strength: 0.15, bloom: 0.25, color: '#ffd0f0' }),
    fx.flash({ t: T.b2, frames: 3, strength: 0.28, bloom: 0.35, color: '#ffe8f0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.4,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 33.3, gainDb: -6 }, { t: 35.2, gainDb: -2 }] },
    sfx: [
      { t: T.worst + 0.05, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.date, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.lasted, file: 'audio/bell.wav', peakDb: -22 },
      { t: T.three, file: 'audio/click.wav', peakDb: -22 },
      { t: T.mom - 0.05, file: 'audio/poof.wav', peakDb: -15 },
      { t: T.mom + 0.1, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.ordered, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.asked, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.split + 0.05, file: 'audio/thud.wav', peakDb: -20 },
      { t: T.mom2, file: 'audio/punch.wav', peakDb: -17 },
      { t: T.too + 0.1, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.she - 0.05, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.story, file: 'audio/pop.wav', peakDb: -22 }, { t: T.friends + 0.2, file: 'audio/pop.wav', peakDb: -22 }, { t: T.laughter, file: 'audio/pop.wav', peakDb: -22 },
      ...[0, 1, 2, 3, 4, 5].map((i) => ({ t: T.crying + i * 0.13, file: 'audio/bubble.wav', peakDb: -25 })),
      { t: T.so - 0.05, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.again, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.fifteen, file: 'audio/click.wav', peakDb: -20 },
      { t: T.wait1, file: 'audio/pop.wav', peakDb: -20 }, { t: T.wait2, file: 'audio/pop.wav', peakDb: -20 }, { t: T.gets, file: 'audio/punch.wav', peakDb: -19 },
      { t: M.drop - 0.05, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: M.drop + 0.3, file: 'audio/poof.wav', peakDb: -18 },
      { t: M.cut, file: 'audio/snip.wav', peakDb: -14 },
      { t: M.cut + 0.12, file: 'audio/poof.wav', peakDb: -22 },
      { t: T.forty, file: 'audio/ding.wav', peakDb: -20 },
      { t: M.q0, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.as, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.firstL + 0.05, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 }, { t: T.captions + 0.1, file: 'audio/pop.wav', peakDb: -22 }, { t: T.captions + 0.2, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.threeM, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.million, file: 'audio/pop.wav', peakDb: -22 }, { t: T.views, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.overnight, file: 'audio/sparkle.wav', peakDb: -17 },
      { t: T.and2, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.commented, file: 'audio/boom.wav', peakDb: -14 },
      { t: T.a, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.b, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.comment, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.b2, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.b2 + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
