// "The market crash" (keyword MARKET). English VO, 40.9 s. Built on ../_pro/pro.js, follows ../_pro/QUALITY.md.
// Original story: the market crashes at 9:30, every news channel shows the same boring chart, one guy in his
// kitchen (phone on a cereal box, coffee) explains it better. ShifuCut cuts 40 "basically"s, his line
// "Nobody lost money today, they lost patience" goes first, posted by 11, half a million people get it.
// No real tickers, exchanges or news-network logos: every screen, chart and label is original.
//   node engine/render.mjs videos/en-market --snap 0.3,2,5
import { defineVideo, Set3D, world, fx, orbit, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, win, seg, E, setS, bob, sign, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json)
const T = {
  market: 0.36, crashed: 0.64, at: 1.2, nine: 1.36, thirty: 1.68, morning: 2.28, by: 3.12, ten: 3.36,
  every: 4.08, news: 4.48, channel: 4.88, same: 5.72, boring: 5.96, chart: 6.84,
  but: 7.36, guy: 7.84, kitchen: 8.36, explained: 8.8, better: 9.56, all: 10.08, them: 10.4,
  tenMin: 11.16, minutes: 11.52, phone: 12.16, propped: 12.56, cereal: 13.08, box: 13.64, coffee: 14.16, hand: 14.84,
  paused: 15.76, restarted: 16.88, said: 18.08, basically: 18.44, about: 19.08, forty: 19.4, times: 20.16,
  shifu: 20.72, cut: 21.68, all2: 21.92, it: 22.48, his: 22.88, clearest: 23.12, line: 23.68,
  nobody: 24.4, lost: 24.8, money: 25.12, today: 25.68, they: 26.05, patience: 26.6,
  went: 27.44, straight: 27.76, top: 28.32, captions: 29.2, on: 29.68, posted: 30.4, eleven: 31.04,
  lunch: 32.04, half: 32.72, million: 33.12, people: 33.44, finally: 33.92, understood: 34.4, crash2: 35.04,
  because: 35.96, him: 36.4, speed: 37.36, clarity: 37.92, win: 38.56, comment: 39.6, key: 40.16, end: 40.88,
};

const RED = '#ff3b4a', GREEN = '#2fd16f', YEL = '#ffd23f', VIO = '#7c5cff', PINK = '#ff2bd6', CYAN = '#20e3ff', ORANGE = '#ff8a3d', INKC = '#141428';
const HOODIE = '#3b7dd8', HAIR = '#2b1a12';

// ---------------------------------------------------------------- 2D drawings
function drawHead(g, cx, cy, R, { body = HOODIE, hair = HAIR, mood = 'happy' } = {}) {
  g.lineWidth = Math.max(5, R * 0.09); g.strokeStyle = INKC; g.lineJoin = 'round';
  g.fillStyle = body; rr(g, cx - R * 1.15, cy + R * 0.78, R * 2.3, R * 1.5, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = '#fbf3ea'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = hair; g.beginPath(); g.arc(cx, cy - R * 0.08, R * 1.02, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = INKC; g.strokeStyle = INKC; g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.34, cy + R * 0.05, R * 0.1, 0, 7); g.fill(); }
  g.lineWidth = Math.max(5, R * 0.09); g.beginPath();
  if (mood === 'happy') g.arc(cx, cy + R * 0.3, R * 0.32, 0.15 * Math.PI, 0.85 * Math.PI);
  else { g.moveTo(cx - R * 0.25, cy + R * 0.5); g.lineTo(cx + R * 0.25, cy + R * 0.5); }
  g.stroke();
}
function card(w, h, bg, fg, label, { at = [0, 0, 0], sub, rim = '#e4e4ee', order = 4 } = {}) {
  if (fg === '#ffffff') fg = '#ebebf2';
  return sign(w, h, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, H * 0.16); g.fillStyle = rim; g.fill();
    rr(g, 18, 18, W - 36, H - 36, H * 0.13); g.fillStyle = bg; g.fill();
    if (sub) { txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.42, W * 0.84), fg); txt(g, sub, W / 2, H * 0.76, fit(g, sub, H * 0.2, W * 0.8), fg); }
    else txt(g, label, W / 2, H / 2 + 4, fit(g, label, H * 0.55, W * 0.84), fg);
  }, { px: Math.max(240, 120 / h), at, order });
}
// a plain line chart (the "same boring chart"), grey or red
function drawChart(g, w, h, { col = '#9aa0b4', bg = '#1a2033', label = 'MARKET FALLS', grid = true } = {}) {
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  if (grid) { g.strokeStyle = 'rgba(255,255,255,0.12)'; g.lineWidth = 4; for (let x = w * 0.1; x < w; x += w * 0.16) { g.beginPath(); g.moveTo(x, h * 0.08); g.lineTo(x, h * 0.7); g.stroke(); } }
  const pts = [0.3, 0.26, 0.32, 0.28, 0.34, 0.3, 0.42, 0.55, 0.5, 0.66];
  g.strokeStyle = col; g.lineWidth = Math.max(8, w / 40); g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath();
  pts.forEach((p, i) => { const x = w * (0.08 + i * 0.093), y = h * (0.06 + p * 0.85); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
  if (label) { g.fillStyle = '#b8263a'; g.fillRect(0, h * 0.74, w, h * 0.26); txt(g, label, w / 2, h * 0.87, fit(g, label, h * 0.16, w * 0.86), '#f4f4f8'); }
}
function drawReel(g, w, h, hook) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6c98a'); gr.addColorStop(1, '#d98a4a');
  g.fillStyle = gr; rr(g, 0, 0, w, h, w * 0.08); g.fill();
  drawHead(g, w / 2, h * 0.5, w * 0.2, { mood: 'happy' });
  rr(g, w * 0.07, h * 0.08, w * 0.86, h * 0.2, 24); g.fillStyle = INKC; g.fill();
  hook.forEach((s, i) => txt(g, s, w / 2, h * (0.14 + i * 0.08), fit(g, s, h * 0.06, w * 0.78), i ? YEL : '#ffffff'));
  rr(g, w * 0.12, h * 0.76, w * 0.76, h * 0.08, 18); g.fillStyle = '#ffffff'; g.fill();
  g.fillStyle = INKC; let x = w * 0.18; [0.2, 0.14, 0.24].forEach((ww) => { rr(g, x, h * 0.785, w * ww, h * 0.03, 8); g.fill(); x += w * (ww + 0.04); });
  g.lineWidth = 10; g.strokeStyle = '#ffffff'; rr(g, 5, 5, w - 10, h - 10, w * 0.07); g.stroke();
}
function bubble(w, h, label, { bg = '#f2f2f6', fg = INKC, at = [0, 0, 0], order = 5, tail = true } = {}) {
  return sign(w, h, (g, W, H) => {
    g.fillStyle = INKC; rr(g, 4, 4, W - 8, H * 0.8 - 4, H * 0.3); g.fill();
    if (tail) { g.beginPath(); g.moveTo(W * 0.3, H * 0.7); g.lineTo(W * 0.24, H - 4); g.lineTo(W * 0.48, H * 0.7); g.fill(); }
    g.fillStyle = bg; rr(g, 14, 14, W - 28, H * 0.8 - 24, H * 0.26); g.fill();
    if (tail) { g.beginPath(); g.moveTo(W * 0.32, H * 0.72); g.lineTo(W * 0.27, H - 18); g.lineTo(W * 0.45, H * 0.72); g.fill(); }
    txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.42, W * 0.82), fg);
  }, { px: 260, at, order });
}
function clockFace(g, w, h) {
  g.fillStyle = '#e9e6dc'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill();
  g.lineWidth = 16; g.strokeStyle = INKC; g.stroke();
  g.fillStyle = INKC; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; const r0 = k % 3 ? 0.36 : 0.33; g.save(); g.translate(w / 2 + Math.cos(a) * w * r0, h / 2 + Math.sin(a) * w * r0); g.rotate(a); g.fillRect(-w * 0.04, -6, w * 0.08, 12); g.restore(); }
}

// ---------------------------------------------------------------- SET: wall (crash screen, trading floor, newsroom)
function wall() {
  const set = new Set3D({
    background: '#0b1020', fog: { color: '#111830', density: 0.03 },
    grade: { vignette: 0.36, vignetteColor: '#03040c', saturation: 1.08, contrast: 1.05 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#eef0ff',
  });
  set.add(world.room({ w: 14, h: 5.2, d: 10, wall: { map: world.paintedTexture({ base: '#1d2440', count: 200, seed: 7 }), tile: 3 }, floor: { map: world.tileTexture({ base: '#232a44', n: 4 }), tile: 2.5 }, ceiling: { color: '#121830' }, open: ['front'] }));
  // giant crash screen
  set.add(world.box({ size: [6.6, 3.7, 0.1], at: [0, 2.75, -4.9], color: '#0a0c16' }));
  set.add(sign(6.3, 3.4, (g, w, h) => { g.fillStyle = '#0e1426'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(120,140,200,0.18)'; g.lineWidth = 5; for (let x = 0; x < w; x += w / 10) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y < h; y += h / 6) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } }, { px: 90, at: [0, 2.75, -4.83], order: 1 }));
  const CH = [0.55, 0.62, 0.58, 0.7, 0.66, 0.74, 0.7, 0.78, 0.6, 0.42, 0.3, 0.18, 0.1, 0.03];
  const cx = (i) => -2.9 + i * (5.8 / (CH.length - 1)), cy = (i) => 1.2 + CH[i] * 3.0;
  const segs = []; const red = neon(RED, 1.15), grn = neon('#6fe8a0', 0.95);
  for (let i = 0; i < CH.length - 1; i++) {
    const x0 = cx(i), y0 = cy(i), x1 = cx(i + 1), y1 = cy(i + 1); const L = Math.hypot(x1 - x0, y1 - y0);
    const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.09, 0.04), i < 7 ? grn : red); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, -4.76); m.rotation.z = Math.atan2(y1 - y0, x1 - x0); m.renderOrder = 3;
    m.userData.t0 = i < 7 ? -1 + i * 0.05 : -0.35 + (i - 7) * 0.14; set.add(m); segs.push(m);
  }
  const arrow = sign(1.2, 1.5, (g, w, h) => { g.fillStyle = RED; g.strokeStyle = '#f4f4f8'; g.lineWidth = 14; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.32, h * 0.06); g.lineTo(w * 0.68, h * 0.06); g.lineTo(w * 0.68, h * 0.55); g.lineTo(w * 0.92, h * 0.55); g.lineTo(w * 0.5, h * 0.94); g.lineTo(w * 0.08, h * 0.55); g.lineTo(w * 0.32, h * 0.55); g.closePath(); g.fill(); g.stroke(); }, { px: 240, at: [1.9, 2.2, -4.6], order: 5 });
  set.add(arrow);
  const crash = card(3.2, 0.9, RED, '#ffffff', 'CRASH', { at: [-1.1, 4.0, -4.55], rim: INKC }); set.add(crash);
  set.add(fx.burst({ at: [2.3, 1.5, -4.4], t0: T.crashed, count: 50, speed: 3, gravity: 5, life: 0.9, color: '#ff9090', mote: 0.06, intensity: 1.5, dir: [0, 0.3, 1], cone: 1.1, seed: 3 }));
  // clock on the wall (right of the screen)
  const clock = new THREE.Group(); clock.position.set(4.9, 2.9, -4.84); set.add(clock);
  clock.add(sign(1.5, 1.5, clockFace, { px: 260, at: [0, 0, 0.01], order: 2 }));
  const handM = world.box({ size: [0.07, 0.42, 0.02], at: [0, 0.18, 0], color: INKC }); const hourG = new THREE.Group(); hourG.add(handM); hourG.position.z = 0.05; clock.add(hourG);
  const handMin = world.box({ size: [0.05, 0.6, 0.02], at: [0, 0.27, 0], color: RED }); const minG = new THREE.Group(); minG.add(handMin); minG.position.z = 0.07; clock.add(minG);
  const digi = [card(1.7, 0.5, INKC, YEL, '9:30 AM', { at: [4.9, 4.05, -4.8], rim: YEL }), card(1.7, 0.5, INKC, YEL, '10:00 AM', { at: [4.9, 4.05, -4.79], rim: YEL })];
  digi.forEach((q) => set.add(q));
  // trading desks with little red monitors
  const monTex = world.drawnTexture(240, 160, (g, w, h) => drawChart(g, w, h, { col: RED, bg: '#140c18', label: '', grid: false }));
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const x = -3 + c * 3, z = -1.4 - r * 1.9;
    set.add(world.box({ size: [2.2, 0.06, 0.8], at: [x, 0.76, z], color: '#2a3050' }));
    set.add(world.box({ size: [2.0, 0.72, 0.06], at: [x, 0.38, z - 0.3], color: '#1a1e34' }));
    for (const dx of [-0.5, 0.5]) { set.add(world.box({ size: [0.7, 0.46, 0.05], at: [x + dx, 1.08, z - 0.2], color: '#0c0e18' })); const q = world.quad({ size: [0.64, 0.4], at: [x + dx, 1.08, z - 0.17], material: world.flat({ map: monTex }) }); q.renderOrder = 2; set.add(q); }
  }
  set.add(fx.lightCone({ at: [0, 5, -3], dir: [0, -1, 0], length: 5, radius: 2.4, color: '#ff6070', opacity: 0.1, intensity: 1 }));

  // newsroom: separate corner at x = 30
  const NX = 30;
  set.add(world.box({ size: [9, 5, 0.2], at: [NX, 2.5, -3.2], color: '#1a2140' }));
  set.add(world.box({ size: [9, 0.05, 9], at: [NX, 0.0, 0], color: '#20263f' }));
  const tvTex = world.drawnTexture(400, 260, (g, w, h) => { drawChart(g, w, h, { label: 'MARKET FALLS' }); g.fillStyle = '#d8dbe6'; g.fillRect(w * 0.04, h * 0.05, w * 0.22, h * 0.12); txt(g, 'NEWS', w * 0.15, h * 0.112, h * 0.08, '#1a2033'); });
  const tvMats = [];
  const tvs = [];
  for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
    const x = NX + (c - 1) * 2.35, y = 3.6 - r * 1.6;
    set.add(world.box({ size: [2.2, 1.45, 0.1], at: [x, y, -3.05], color: '#07080e' }));
    const mat = world.flat({ map: tvTex, color: '#ffffff' }); tvMats.push(mat);
    const q = world.quad({ size: [2.05, 1.32], at: [x, y, -2.98], material: mat }); q.renderOrder = 2; set.add(q); tvs.push(q);
  }
  set.add(world.box({ size: [3.6, 1.0, 0.9], at: [NX, 0.5, -0.3], color: '#2b3a6a' }));
  set.add(world.box({ size: [3.7, 0.08, 1.0], at: [NX, 1.02, -0.3], color: '#c9cde0' }));
  set.add(world.box({ size: [3.0, 0.24, 0.02], at: [NX, 0.62, 0.16], material: neon('#5a7bff', 0.9), shadow: false }));
  const zzz = ['z', 'z', 'Z'].map((s, i) => { const q = sign(0.4, 0.4, (g, w, h) => txt(g, s, w / 2, h / 2, h * 0.8, '#d8dcf0', { stroke: INKC, sw: 14 }), { px: 260, order: 5 }); set.add(q); return q; });
  const same = card(2.0, 0.6, '#d8dbe6', INKC, 'SAME CHART', { at: [NX, 4.75, -2.85] }); set.add(same);
  const zero = card(1.4, 0.5, INKC, '#d8dbe6', '0 ANSWERS', { at: [NX, 4.75, -2.84], rim: '#8a8fa8' }); set.add(zero);

  set.add(world.ambient({ sky: '#9aa6e0', ground: '#20263f', intensity: 0.55 }));
  set.add(world.sun({ from: [3, 7, 6], to: [0, 0, -2], color: '#dfe4ff', intensity: 0.35, area: 14, mapSize: 1024 }));
  set.add(world.sun({ from: [NX + 2, 7, 6], to: [NX, 0, -2], color: '#dfe4ff', intensity: 0.2, area: 10, mapSize: 512 }));

  set.onUpdate((t) => {
    segs.forEach((m) => { const u = clamp01((t - m.userData.t0) / 0.12); m.visible = u > 0; m.scale.x = Math.max(0.001, u); });
    popS(arrow, t, -0.1, 4.2); arrow.position.y = t < T.crashed ? 2.05 + 1.6 * (1 - E.inCubic(seg(t, 0, T.crashed))) : 2.05 + 0.12 * Math.exp(-(t - T.crashed) * 8) * Math.cos((t - T.crashed) * 30);
    popS(crash, t, T.crashed + 0.08, 4.2); crash.rotation.z = -0.06;
    // clock: 9:30 then sweeps to 10:00
    const mins = 30 + 30 * E.inOutCubic(seg(t, T.by - 0.1, T.ten + 0.35));
    minG.rotation.z = -mins / 60 * Math.PI * 2; hourG.rotation.z = -((9 + mins / 60) / 12) * Math.PI * 2;
    setS(digi[0], t > 1.1 && t < T.by ? pop(t, T.nine, 0.3) : 0);
    setS(digi[1], t > T.ten && t < 4.1 ? pop(t, T.ten + 0.05, 0.3) : 0);
    // newsroom
    const dim = t > 10.0 && t < 11.2 ? 1 - 0.65 * seg(t, T.all, T.all + 0.4) : 1;
    tvMats.forEach((m) => m.color.setScalar(dim));
    tvs.forEach((q, i) => { q.scale.setScalar(t > 4 && t < 4.9 ? Math.max(0.001, pop(t, T.every - 0.15 + i * 0.07, 0.25)) : 1); });
    zzz.forEach((q, i) => { const a = ((t - T.boring) * 0.7 + i / 3) % 1; setS(q, t > T.boring && t < 7.4 ? 0.6 + a * 0.6 : 0); q.position.set(NX + 0.9 + a * 0.5, 2.0 + a * 0.9, -0.2); });
    setS(same, t > 5.6 && t < 7.4 ? pop(t, T.same, 0.3) : 0);
    setS(zero, t > 10 && t < 11.2 ? pop(t, T.them, 0.3) : 0);
  });
  return set;
}
function popS(o, t, t0, until) { setS(o, t < until ? pop(t, t0, 0.3, 3) : 0); }

// ---------------------------------------------------------------- SET: kitchen (warm morning)
const KG = [-0.2, 0, -0.7];          // guy stands behind the island
function kitchen() {
  const set = new Set3D({
    background: '#f2c48a', fog: { color: '#f0c896', density: 0.02 },
    grade: { vignette: 0.26, vignetteColor: '#5a2a10', saturation: 1.1, contrast: 1.03 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#fff6ec',
  });
  set.add(world.room({ w: 9, h: 3.8, d: 8, wall: { map: world.tileTexture({ base: '#d8b98e', n: 6 }), tile: 1.6 }, floor: { map: world.plankTexture({ base: '#8c5a33', planks: 5 }), tile: 2.2 }, ceiling: { color: '#e7caa0' }, open: ['front'] }));
  // window with sunrise
  set.add(sign(2.0, 1.3, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7fb6e8'); gr.addColorStop(0.65, '#f7c48a'); gr.addColorStop(1, '#f39a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#ffe1a0'; g.beginPath(); g.arc(w * 0.62, h * 0.78, h * 0.16, 0, 7); g.fill(); g.fillStyle = '#6a7fb0'; for (let i = 0; i < 7; i++) g.fillRect(i * w / 7 + 8, h * (0.7 + (i % 3) * 0.05), w / 9, h); }, { px: 220, at: [-1.6, 2.15, -3.93], order: 1 }));
  for (const [sx, sy, px, py] of [[2.16, 0.1, 0, 0.7], [2.16, 0.1, 0, -0.7], [0.1, 1.5, -1.03, 0], [0.1, 1.5, 1.03, 0], [0.06, 1.3, 0, 0]]) set.add(world.box({ size: [sx, sy, 0.08], at: [-1.6 + px, 2.15 + py, -3.9], color: '#f1e6d4' }));
  // counter + cabinets along the back
  set.add(world.box({ size: [9, 0.9, 0.7], at: [0, 0.45, -3.6], color: '#4f7f74' }));
  set.add(world.box({ size: [9, 0.06, 0.74], at: [0, 0.92, -3.6], color: '#e8dccb' }));
  for (let i = 0; i < 4; i++) set.add(world.box({ size: [1.0, 0.8, 0.4], at: [1.0 + i * 1.05, 2.65, -3.75], color: '#5b8e82' }));
  set.add(world.box({ size: [0.9, 2.0, 0.7], at: [3.8, 1.0, -3.4], color: '#dfe3e6' }));
  // a plant + kettle on the back counter
  set.add(world.box({ size: [0.26, 0.24, 0.26], at: [0.4, 1.07, -3.55], color: '#c4673a' }));
  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), toon('#4f9a52')); leaf.position.set(0.4, 1.38, -3.55); set.add(leaf);
  const kettle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.3, 18), toon('#d94a3a')); kettle.position.set(1.6, 1.1, -3.55); set.add(kettle);
  // island
  set.add(world.box({ size: [2.6, 0.9, 0.9], at: [0, 0.45, 0.05], color: '#2f5b8a' }));
  set.add(world.box({ size: [2.7, 0.07, 1.0], at: [0, 0.93, 0.05], color: '#efe4d2' }));
  // cereal box with the phone propped on it (phone faces the guy, -Z)
  const boxArt = (g, w, h) => { g.fillStyle = '#f2b632'; g.fillRect(0, 0, w, h); g.fillStyle = '#d9472f'; g.fillRect(0, 0, w, h * 0.32); txt(g, 'CRUNCHY', w / 2, h * 0.12, fit(g, 'CRUNCHY', h * 0.12, w * 0.86), '#fff4dc'); txt(g, 'FLAKES', w / 2, h * 0.24, fit(g, 'FLAKES', h * 0.12, w * 0.8), '#fff4dc'); g.fillStyle = '#f7f1e6'; g.beginPath(); g.ellipse(w / 2, h * 0.66, w * 0.36, h * 0.16, 0, 0, 7); g.fill(); g.fillStyle = '#e0a03a'; for (let i = 0; i < 7; i++) { g.beginPath(); g.arc(w * (0.3 + (i % 4) * 0.13), h * (0.62 + Math.floor(i / 4) * 0.07), w * 0.06, 0, 7); g.fill(); } };
  const cereal = new THREE.Group(); cereal.position.set(0.72, 0.96, 0.25); cereal.scale.setScalar(0.75); set.add(cereal);
  cereal.add(world.box({ size: [0.46, 0.66, 0.16], at: [0, 0.33, 0], color: '#f2b632' }));
  cereal.add(sign(0.44, 0.64, boxArt, { px: 400, at: [0, 0.33, 0.085], order: 2 }));
  cereal.add(sign(0.44, 0.64, boxArt, { px: 400, at: [0, 0.33, -0.085], rot: [0, Math.PI, 0], order: 2 }));
  const phone = new THREE.Group(); phone.position.set(0.72, 1.14, 0.12); phone.rotation.set(-0.2, Math.PI, 0); set.add(phone);
  phone.add(world.box({ size: [0.3, 0.56, 0.03], color: '#141418' }));
  phone.add(sign(0.27, 0.52, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f6c98a'); gr.addColorStop(1, '#c97a40'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    drawHead(g, w / 2, h * 0.55, w * 0.22);
    rr(g, w * 0.08, h * 0.05, w * 0.84, h * 0.16, 20); g.fillStyle = INKC; g.fill();
    g.fillStyle = RED; g.beginPath(); g.arc(w * 0.22, h * 0.13, h * 0.035, 0, 7); g.fill();
    txt(g, '10:00', w * 0.58, h * 0.13, h * 0.085, '#ffffff');
  }, { px: 700, at: [0, 0, 0.018], order: 3 }));
  // bubbles
  const B = (lab, w, at, o = {}) => { const q = bubble(w, w * 0.42, lab, { at, ...o }); set.add(q); return q; };
  const doodle = sign(1.45, 1.0, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 40); g.fillStyle = '#f4f1e8'; g.fill(); g.lineWidth = 12; g.strokeStyle = INKC; g.stroke();
    g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#3a6fd0'; g.beginPath(); g.moveTo(w * 0.1, h * 0.3); g.lineTo(w * 0.3, h * 0.34); g.lineTo(w * 0.44, h * 0.72); g.lineTo(w * 0.6, h * 0.62); g.lineTo(w * 0.88, h * 0.24); g.stroke();
    txt(g, 'PANIC', w * 0.44, h * 0.88, h * 0.13, RED);
    txt(g, 'WAIT', w * 0.8, h * 0.45, h * 0.13, '#1f9a55');
  }, { px: 260, at: [-0.6, 2.6, -0.6], order: 5 });
  set.add(doodle);
  const better = card(1.2, 0.42, YEL, INKC, 'CLEARER', { at: [0.7, 2.95, -0.55], rim: INKC }); set.add(better);
  const dots = B('...', 0.9, [0.2, 2.35, -0.5]);
  const take2 = card(1.3, 0.46, ORANGE, INKC, 'TAKE 2', { at: [-0.1, 2.6, -0.5], rim: INKC }); set.add(take2);
  const bas = Array.from({ length: 8 }, (_, i) => { const r = mulberry32(70 + i); const q = B('basically', 1.05, [-0.1 + (r() - 0.5) * 1.5, 2.0 + r() * 1.1, -0.6 + r() * 0.3], { order: 5 + i }); q.userData.rz = (r() - 0.5) * 0.4; return q; });
  const x40 = card(1.1, 0.6, RED, '#ffffff', 'x40', { at: [0, 3.05, -0.45], rim: INKC, order: 14 }); set.add(x40);
  // ending cards
  const speed = sign(1.15, 1.0, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 40); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 20, 20, w - 40, h - 40, 30); g.fillStyle = ORANGE; g.fill(); g.fillStyle = YEL; g.strokeStyle = INKC; g.lineWidth = 10; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.56, h * 0.1); g.lineTo(w * 0.34, h * 0.42); g.lineTo(w * 0.5, h * 0.42); g.lineTo(w * 0.42, h * 0.62); g.lineTo(w * 0.66, h * 0.3); g.lineTo(w * 0.5, h * 0.3); g.closePath(); g.fill(); g.stroke(); txt(g, 'SPEED', w / 2, h * 0.8, fit(g, 'SPEED', h * 0.19, w * 0.8), INKC); }, { px: 300, at: [-0.62, 2.5, -0.3], order: 6 });
  const clar = sign(1.15, 1.0, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 40); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 20, 20, w - 40, h - 40, 30); g.fillStyle = '#3a8fe0'; g.fill(); g.fillStyle = YEL; g.strokeStyle = INKC; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h * 0.32, h * 0.16, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#e4e4ee'; g.fillRect(w * 0.43, h * 0.47, w * 0.14, h * 0.1); g.strokeRect(w * 0.43, h * 0.47, w * 0.14, h * 0.1); txt(g, 'CLARITY', w / 2, h * 0.8, fit(g, 'CLARITY', h * 0.19, w * 0.8), INKC); }, { px: 300, at: [0.62, 2.5, -0.3], order: 6 });
  set.add(speed); set.add(clar);
  const winS = card(1.3, 0.48, GREEN, INKC, 'WIN', { at: [0, 3.25, -0.25], rim: INKC, order: 7 }); set.add(winS);
  const endCard = sign(2.0, 1.25, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 50); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 22, 22, w - 44, h - 44, 40); g.fillStyle = INKC; g.fill(); txt(g, 'COMMENT', w / 2, h * 0.3, h * 0.16, '#ebebf2'); }, { px: 260, at: [0, 2.75, -0.2], order: 8 });
  const keyW = sign(1.7, 0.52, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h * 0.3); g.fillStyle = GREEN; g.fill(); txt(g, 'MARKET', w / 2, h / 2 + 4, fit(g, 'MARKET', h * 0.6, w * 0.84), '#ffffff', { stroke: INKC, sw: 14 }); }, { px: 300, at: [0, 2.58, -0.15], order: 9 });
  set.add(endCard); set.add(keyW);
  set.add(P.confetti({ at: [0, 3.0, -0.3], t0: T.him, count: 110, speed: 4, gravity: 3, life: 1.3, colors: [YEL, GREEN, '#ffffff', ORANGE, '#3a8fe0'], seed: 5 }));
  set.add(P.confetti({ at: [0, 3.4, -0.2], t0: T.key + 0.05, count: 150, speed: 4.5, gravity: 3, life: 1.0, colors: [GREEN, YEL, '#ffffff', ORANGE], seed: 9 }));
  // light
  set.add(world.ambient({ sky: '#ffe2bc', ground: '#8a5a3a', intensity: 0.55 }));
  set.add(world.sun({ from: [-3, 5, 6], to: [0, 0.5, -1], color: '#ffe0b0', intensity: 0.4, area: 9, mapSize: 1024 }));
  set.add(fx.dust({ center: [-1.2, 1.8, -2], size: [3, 2, 2], count: 40, color: '#ffe6c0', mote: 0.022, intensity: 1.0 }));

  set.onUpdate((t) => {
    setS(doodle, t > 8.6 && t < 10.05 ? pop(t, T.explained, 0.35) : 0); doodle.rotation.z = 0.05 + bob(t, 0.02, 0.5);
    setS(better, t > 8.6 && t < 10.05 ? pop(t, T.better, 0.3, 3) : 0); better.rotation.z = -0.08;
    setS(dots, t > 15.5 && t < 16.8 ? pop(t, T.paused + 0.05, 0.3) : 0);
    setS(take2, t > 16.7 && t < 17.95 ? pop(t, T.restarted + 0.05, 0.3, 3) : 0); take2.rotation.z = 0.06;
    bas.forEach((q, i) => { setS(q, t > 18 && t < 20.7 ? pop(t, T.basically + i * 0.2, 0.26, 3) : 0); q.rotation.z = q.userData.rz + bob(t, 0.05, 1.3, i * 0.3); });
    setS(x40, t > 19 && t < 20.7 ? pop(t, T.forty, 0.3, 3.5) : 0); x40.rotation.z = -0.05 + bob(t, 0.03, 2);
    setS(speed, t > 37 && t < 39.55 ? pop(t, T.speed, 0.32) : 0);
    setS(clar, t > 37 && t < 39.55 ? pop(t, T.clarity, 0.32) : 0);
    setS(winS, t > 38 && t < 39.55 ? pop(t, T.win, 0.3, 3.5) : 0); winS.rotation.z = -0.05;
    setS(endCard, t > 39.4 ? pop(t, T.comment - 0.05, 0.3) : 0);
    setS(keyW, t > 39.4 ? pop(t, T.key, 0.3, 3) : 0); keyW.rotation.z = t > T.key ? bob(t, 0.03, 0.8) : 0;
  });
  return set;
}
// coffee mug worn in the guy's right hand
const GEAR = {};
function mug() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.15, 18), toon('#e05a3a')); body.position.y = 0.06; g.add(body);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.066, 18), toon('#4a2a14')); top.rotation.x = -Math.PI / 2; top.position.y = 0.128; g.add(top);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.013, 8, 16), toon('#e05a3a')); handle.position.set(0.08, 0.06, 0); g.add(handle);
  P.ink(g, 0.008);
  return g;
}
const holdMug = (ctx) => { if (ctx.cast.guy) P.wear(ctx.cast.guy, 'R', GEAR.m ??= mug()); };

// ---------------------------------------------------------------- SET: ShifuCut moment (the REAL app UI on a phone) + views wall
// editor preview: him in his kitchen, blue hoodie, the cereal box beside him
function kitchenPreview(g, x, y, w, h, t) {
  A.creatorPreview(g, x, y, w, h, t, { hair: HAIR, shirt: HOODIE, room: '#f4e4c8' });
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  g.fillStyle = '#e8a23a'; g.fillRect(x + w * 0.04, y + h * 0.62, w * 0.18, h * 0.3); g.fillStyle = '#d23a2a'; g.fillRect(x + w * 0.06, y + h * 0.66, w * 0.14, h * 0.07);
  g.fillStyle = '#e05a3a'; g.fillRect(x + w * 0.8, y + h * 0.78, w * 0.1, h * 0.1);
  g.restore();
}
const warp = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, sa] = keys[i - 1], [b, sb] = keys[i]; if (t < b) return b - a < 1e-6 ? sb : lerp(sa, sb, (t - a) / (b - a)); } return keys[keys.length - 1][1]; };
const HOOK1 = 'NOBODY LOST MONEY TODAY';
const QW = [['nobody', 24.4], ['lost', 24.8], ['money', 25.12], ['today,', 25.68], ['they', 26.05], ['lost', 26.16], ['patience', 26.6]];
const PHONE_AT = [0, 3.4, -3];
// video time -> phone script time (the editor holds while he says the line)
const PHONE_KEYS = [
  [20.62, 0], [21.58, 0.96],                                               // home: the raw take drops in
  [21.58, 10], [21.7, 10.3], [22.35, 10.6], [24.25, 10.6],                 // editor: 40 "basically"s snip out
  [24.25, 20], ...QW.map(([, t], i) => [t, 20 + (i + 0.02) / QW.length]), [27.34, 20.999], // captions: his line
  [27.34, 10.6], [27.5, 10.6], [28.3, 10.78], [29.1, 11.0],                // editor: the line goes to the top
  [29.1, 30], [30.34, 31.24],                                              // caption styles
  [30.34, 40.45], [31.9, 42],                                              // export -> Posted
].sort((a, b) => a[0] - b[0]);
const KIND = ['clip', 'BASICALLY', 'PAUSE', 'RESTART', 'best', 'BASICALLY', 'clip', 'UM', 'BASICALLY'];
const M = { drop: T.shifu, cut: T.all2, best: T.his, q0: T.nobody - 0.1, q1: T.went - 0.05, fly0: T.went, top: T.top, caps: T.captions, posted: T.posted };
const HOOK = ['NOBODY LOST MONEY TODAY.', 'THEY LOST PATIENCE.'];
function holo() {
  const set = new Set3D({
    background: '#0a0620', fog: { color: '#160b34', density: 0.025 },
    grade: { vignette: 0.34, vignetteColor: '#05020f', saturation: 1.1 },
    bloom: { strength: 0.45, radius: 0.5, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const grid = new THREE.GridHelper(160, 80, new THREE.Color(VIO).multiplyScalar(0.9), new THREE.Color('#3a2a7a')); set.add(grid);
  const mr = mulberry32(5);
  for (let i = 0; i < 14; i++) { const h = 3 + mr() * 6, x = (i - 4) * 8 + mr() * 3; const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(h * 0.9, h, 5)), new THREE.LineBasicMaterial({ color: new THREE.Color(CYAN).multiplyScalar(0.6) })); m.position.set(x, h / 2, -40 - mr() * 8); set.add(m); }
  // the ShifuCut app on a phone
  const ph = A.appPhone({ w: 1.5, at: PHONE_AT, opts: { name: 'Leo', title: 'Market crash', preview: kitchenPreview, clock: '10:41', length: 38, rawLength: 600 }, script: [
    { t: 0, screen: 'home', dur: 1.2, opts: { greeting: 'Good morning', count: 6 } },
    { t: 10, screen: 'editor', dur: 1, opts: { hook: HOOK1, words: ['nobody', 'lost', 'money', 'today'], fillers: ['basically', 'pause', 'restart', 'basically', 'um', 'basically'], cuts: 40, segments: [[1.0, 0], [0.9, 1], [1.1, 0], [0.6, 1], [0.7, 1], [1.0, 2], [0.9, 1], [1.2, 0], [0.5, 1], [0.8, 1], [1.0, 0]] } },
    { t: 20, screen: 'captions', dur: 1, opts: { words: QW.map(([w]) => w) } },
    { t: 30, screen: 'styles', dur: 1.24 },
    { t: 40, screen: 'export', dur: 1, opts: { hook: HOOK1, doneText: 'Posted', clock: '11:00' } },
  ]});
  set.add(ph.group);
  const raw = sign(1.0, 1.55, (g, w, h) => { drawReel(g, w, h, ['', '']); rr(g, w * 0.07, h * 0.08, w * 0.86, h * 0.2, 24); g.fillStyle = '#5a5a66'; g.fill(); txt(g, 'RAW  10:00', w / 2, h * 0.18, h * 0.07, '#ffffff'); rr(g, w * 0.1, h * 0.86, w * 0.8, h * 0.09, 16); g.fillStyle = RED; g.fill(); txt(g, 'basically x40', w / 2, h * 0.905, fit(g, 'basically x40', h * 0.05, w * 0.72), '#ffffff'); }, { px: 240, order: 5 });
  set.add(raw);
  set.add(fx.burst({ at: [PHONE_AT[0], PHONE_AT[1], PHONE_AT[2] + 0.3], t0: M.drop + 0.7, count: 50, speed: 2.6, gravity: 2, life: 0.8, color: '#cbb8ff', mote: 0.05, intensity: 1.2, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // 3D snip flourish: red "basically" chunks fly off both sides of the phone
  const chunkTex = world.drawnTexture(200, 120, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 22); g.fillStyle = '#ff5470'; g.fill(); g.fillStyle = 'rgba(255,255,255,0.45)'; for (let x = 24; x < w - 20; x += 16) g.fillRect(x, h * 0.55, 7, h * 0.2); });
  const chunks = [];
  [0, 1, 2, 3, 4, 5].forEach((i) => {
    const m = world.quad({ size: [0.42, 0.25], material: world.flat({ map: chunkTex, transparent: true, depthWrite: false }) }); m.renderOrder = 4; set.add(m); chunks.push({ m, t0: M.cut - 0.15 + i * 0.07, side: i % 2 ? 1 : -1, i });
  });
  set.add(P.confetti({ at: [0, 4.6, -2.4], t0: M.posted + 0.25, count: 90, speed: 3.6, gravity: 3, life: 1.2, colors: [PINK, CYAN, YEL, '#ffffff', VIO], seed: 31 }));
  // views wall at x = 40: a building of phones lighting up
  const VX = 40;
  const offT = world.drawnTexture(200, 340, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 26); g.fillStyle = '#1a1830'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#3a3660'; g.stroke(); });
  const onT = world.drawnTexture(200, 340, (g, w, h) => { drawReel(g, w, h, ['', '']); rr(g, w * 0.07, h * 0.08, w * 0.86, h * 0.2, 24); g.fillStyle = INKC; g.fill(); g.fillStyle = YEL; g.strokeStyle = INKC; g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h * 0.16, h * 0.06, 0, 7); g.fill(); });
  const wallPh = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) {
    const x = VX + (c - 2) * 0.9, y = 1.0 + r * 1.42;
    const off = world.quad({ size: [0.74, 1.26], at: [x, y, -3], material: world.flat({ map: offT, transparent: true }) }); off.renderOrder = 2; set.add(off);
    const on = world.quad({ size: [0.74, 1.26], at: [x, y, -2.98], material: world.flat({ map: onT, transparent: true, depthWrite: false }) }); on.renderOrder = 3; set.add(on);
    on.userData.t0 = T.lunch + hash(r * 5 + c, 4) * 2.2; wallPh.push(on);
  }
  const counters = ['20K', '150K', '320K', '500K'].map((s, i) => { const q = card(2.6, 0.75, INKC, YEL, s + ' VIEWS', { at: [VX, 6.95, -2.7 + i * 0.01], rim: YEL }); set.add(q); return q; });
  const cTimes = [T.lunch, T.half, T.million, T.people];
  const gotIt = sign(2.4, 0.85, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, h * 0.3); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 20, 20, w - 40, h - 40, h * 0.24); g.fillStyle = GREEN; g.fill(); g.strokeStyle = INKC; g.lineWidth = 22; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.12, h * 0.5); g.lineTo(w * 0.19, h * 0.68); g.lineTo(w * 0.3, h * 0.3); g.stroke(); txt(g, 'GOT IT', w * 0.62, h / 2 + 4, fit(g, 'GOT IT', h * 0.5, w * 0.56), INKC); }, { px: 260, at: [VX, 3.1, -2.3], order: 6 });
  set.add(gotIt);
  set.add(fx.burst({ at: [VX, 3.1, -2.2], t0: T.understood, count: 60, speed: 3, gravity: 2, life: 0.9, color: '#b0ffcc', mote: 0.06, intensity: 1.5, dir: [0, 0.3, 1], cone: 1.3, seed: 88 }));
  set.add(world.ambient({ sky: '#b8a8ff', ground: '#2a1840', intensity: 0.7 }));

  set.onUpdate((t) => {
    grid.position.z = (t * 2) % 2;
    if (t < 33) ph.tick(warp(t, PHONE_KEYS));
    const dropEnd = M.drop + 0.7;
    const du = E.inOutCubic(seg(t, M.drop - 0.1, dropEnd));
    raw.visible = t < dropEnd;
    raw.position.set(lerp(-2.9, PHONE_AT[0], du), lerp(4.3, PHONE_AT[1], du) + Math.sin(du * Math.PI) * 0.4, lerp(-2.6, PHONE_AT[2] + 0.1, du));
    raw.rotation.set(0, lerp(0.45, 0, du), lerp(-0.2, 0, du) + bob(t, 0.04, 0.8)); raw.scale.setScalar(1 - 0.75 * du);
    ph.group.scale.setScalar(1 + (t > dropEnd ? 0.05 * Math.exp(-(t - dropEnd) * 6) * Math.sin((t - dropEnd) * 20) : 0));
    ph.group.rotation.y = bob(t, 0.025, 0.35);
    for (const { m, t0, side, i } of chunks) {
      const a = t - t0; m.visible = a > 0 && a < 0.9;
      if (!m.visible) continue;
      m.position.set(PHONE_AT[0] + side * (0.75 + a * 2.2), PHONE_AT[1] - 1.0 + (i % 3) * 0.25 + a * 1.2 - 3.5 * a * a, PHONE_AT[2] + 0.4 + a * 0.6);
      m.rotation.z = side * a * 5; setS(m, clamp01(1.3 - a * 1.4));
    }
    wallPh.forEach((q) => setS(q, pop(t, q.userData.t0, 0.25)));
    counters.forEach((q, i) => setS(q, t > cTimes[i] && (i === 3 || t < cTimes[i + 1]) ? pop(t, cTimes[i], 0.25, 3) : 0));
    setS(gotIt, pop(t, T.understood, 0.32, 3)); gotIt.rotation.z = -0.04;
  });
  return set;
}

// ---------------------------------------------------------------- shots
// Consecutive shots on one set are merged into one engine shot (hard cut = 1-frame step key) so the warm-up
// renders fewer shots; actors not in a part are hidden.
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
const NX = 30, VX = 40;
const guy = (track, talk) => ({ guy: { at: KG, face: 0, track, talk } });
const K = (ctx) => holdMug(ctx);

export default defineVideo({
  cast: {
    guy: { size: 0.5, body: { color: HOODIE, pattern: 'plain', width: 0.68 }, hair: { style: 'cap', color: HAIR }, expr: 'neutral' },
    anchor1: { size: 0.5, body: { color: '#3a3f5c', pattern: 'tie', accent: '#c23a4a', accent2: '#e8e8f0', width: 0.66 }, hair: { style: 'bowl', color: '#5a3a22' }, expr: 'bored' },
    anchor2: { size: 0.48, body: { color: '#8a3a6a', pattern: 'buttons', accent: '#f0d0e0' }, hair: { style: 'bun', color: '#1d1330' }, expr: 'bored' },
  },
  sets: { wall, kitchen, holo },

  shots: mergeRuns([
    // ---- A. the crash (hook)
    cut({ id: 'crash', set: 'wall', start: 0,
      camera: [{ t: 0, pos: [0.4, 3.6, -0.4], look: [1.0, 3.0, -4.8], fov: 58, push: 0.1, arc: -3 },
        { t: T.crashed - 0.1, frames: 10, pos: [0.9, 2.6, -1.2], look: [1.8, 1.9, -4.8], fov: 60, push: 0.06, arc: 2, ease: 'outCubic' }],
      update: P.camFx({ hits: [T.crashed + 0.05], hitAmp: 0.08, dutch: (t) => 6 * E.outCubic(seg(t, T.crashed, T.crashed + 0.3)) }),
    }),
    cut({ id: 'clock930', set: 'wall', start: T.at,
      camera: [{ t: 1.1, pos: [4.6, 3.1, -2.2], look: [4.9, 3.05, -4.8], fov: 52, push: 0.12, arc: 2 }],
      update: P.camFx({ punch: [[T.thirty, 0.08, 0.2]] }),
    }),
    cut({ id: 'floor', set: 'wall', start: 2.2,
      camera: [{ t: 2.1, pos: [-1.2, 2.3, 3.4], look: [0, 1.6, -2.4], fov: 58, push: 0.06, arc: 4 }],
      update: P.camFx({ shake: 0.008 }),
      actors: {
        anchor1: { at: [-0.7, 0, -0.3], face: 20, track: [{ t: 2.0, pose: 'shock', expr: 'surprised' }, { t: 2.6, pose: ['facepalm'], expr: 'worried' }] },
        anchor2: { at: [0.8, 0, -0.6], face: -20, track: [{ t: 2.0, pose: 'cower', expr: 'worried' }, { t: 2.7, pose: ['shock', { lean: -6 }], expr: 'surprised' }] },
      },
    }),
    cut({ id: 'clock10', set: 'wall', start: T.by,
      camera: [{ t: 3.0, pos: [4.3, 2.9, -1.9], look: [4.9, 3.05, -4.8], fov: 54, push: 0.08, arc: -4 }],
      update: P.camFx({ punch: [[T.ten + 0.3, 0.1, 0.2]] }),
    }),
    // ---- B. every news channel, same boring chart
    cut({ id: 'news', set: 'wall', start: T.every - 0.05,
      camera: [{ t: 3.95, pos: [NX, 2.6, 5.2], look: [NX, 2.5, -2.6], fov: 58, push: 0.06, arc: -2 }],
      actors: {
        anchor1: { at: [NX - 0.8, 0, -0.8], face: 0, track: [{ t: 3.9, pose: 'stand', expr: 'neutral' }, { t: T.boring, pose: ['stand', { headTilt: 10 }], expr: 'bored', mouth: 'o' }], talk: [[4.2, 5.8]] },
        anchor2: { at: [NX + 0.8, 0, -0.8], face: 0, track: [{ t: 3.9, pose: 'stand', expr: 'neutral' }, { t: T.boring, pose: ['stand', { headNod: 10 }], expr: 'bored' }] },
      },
    }),
    cut({ id: 'sameTVs', set: 'wall', start: T.same - 0.1,
      camera: [{ t: 5.5, pos: [NX - 3.2, 3.0, 2.2], look: [NX, 3.1, -3.0], fov: 56, push: 0.05, arc: 6 }],
      update: P.camFx({ punch: [[T.same, 0.08, 0.2]] }),
    }),
    cut({ id: 'yawn', set: 'wall', start: 6.7,
      camera: [orbit({ t: 6.6, target: [NX - 0.8, 1.55, -0.8], dist: 2.3, yaw: 14, pitch: 4, fov: 50, push: 0.05, arc: -2 })],
      actors: { anchor1: { at: [NX - 0.8, 0, -0.8], face: 0, track: [{ t: 6.5, pose: ['shrug', { headTilt: 12 }], expr: 'bored', mouth: 'o' }, { t: 7.1, pose: 'stand', expr: 'closed', mouth: 'flat' }] } },
    }),
    // ---- C. one guy in his kitchen
    cut({ id: 'kitchenWide', set: 'kitchen', start: T.but,
      camera: [{ t: 7.3, pos: [2.6, 2.4, 4.4], look: [0, 1.4, -0.7], fov: 56, push: 0.04, arc: -2 },
        { t: T.guy - 0.1, frames: 16, pos: [0.2, 1.6, 2.7], look: [-0.15, 1.5, -0.7], fov: 54, push: 0.05, arc: 2, ease: 'inOutCubic' }],
      update: K,
      actors: guy([{ t: 7.2, pose: 'holdLow', expr: 'happy' }, { t: T.kitchen, pose: 'wave1' }], [[7.9, 8.6]]),
    }),
    cut({ id: 'explain', set: 'kitchen', start: T.explained - 0.05,
      camera: [{ t: 8.7, pos: [0.2, 1.95, 3.6], look: [0, 1.95, -0.7], fov: 56, push: 0.05, arc: 2 }],
      update: P.chain(K, P.camFx({ punch: [[T.better, 0.08, 0.2]] })),
      actors: guy([{ t: 8.6, pose: ['mirror', 'point'], expr: 'excited' }, { t: 9.2, pose: 'holdOut' }, { t: T.better, pose: 'pointUp', expr: 'happy' }], [[8.8, 10.0]]),
    }),
    // ---- D. ...better than all of them (TVs dim)
    cut({ id: 'tvsDim', set: 'wall', start: 10.0,
      camera: [{ t: 9.9, pos: [NX + 1.2, 2.3, 4.0], look: [NX, 2.4, -2.6], fov: 58, push: 0.06, arc: 3 }],
      actors: {
        anchor1: { at: [NX - 0.8, 0, -0.8], face: 10, track: [{ t: 9.8, pose: 'shrug', expr: 'worried' }] },
        anchor2: { at: [NX + 0.8, 0, -0.8], face: -10, track: [{ t: 9.8, pose: ['think', { headTilt: 10 }], expr: 'skeptical' }] },
      },
    }),
    // ---- E. ten minutes, phone on a cereal box, coffee
    cut({ id: 'phoneRec', set: 'kitchen', start: T.tenMin - 0.05,
      camera: [{ t: 11.0, pos: [1.1, 1.45, -1.3], look: [0.72, 1.14, 0.12], fov: 50, push: 0.06, arc: 2 }],
      update: K,
      actors: guy([{ t: 11.0, pose: 'holdOut', expr: 'happy' }], [[11.1, 12.0]]),
    }),
    cut({ id: 'cereal', set: 'kitchen', start: T.propped - 0.1,
      camera: [{ t: 12.4, pos: [1.3, 1.8, 1.35], look: [0.55, 1.25, 0.1], fov: 54, push: 0.08, arc: -4 }],
      update: P.chain(K, P.camFx({ punch: [[T.cereal, 0.08, 0.2]] })),
      actors: guy([{ t: 12.3, pose: 'holdLow', expr: 'neutral' }], [[12.4, 14.0]]),
    }),
    cut({ id: 'coffee', set: 'kitchen', start: T.coffee - 0.1,
      camera: [orbit({ t: 14.0, target: [-0.2, 1.5, -0.7], dist: 2.4, yaw: -24, pitch: 3, fov: 52, push: 0.06, arc: 4 })],
      update: K,
      actors: guy([{ t: 13.9, pose: 'holdLow', expr: 'neutral' }, { t: T.coffee + 0.2, pose: 'holdUp', expr: 'happy' }, { t: T.hand + 0.2, pose: ['holdUp', { headTilt: 8 }], expr: 'smug' }]),
    }),
    // ---- F. pauses, restarts, "basically" x40
    cut({ id: 'paused', set: 'kitchen', start: 15.5,
      camera: [{ t: 15.4, pos: [-0.1, 1.6, 1.7], look: [-0.2, 1.75, -0.7], fov: 50, push: 0.02, arc: 0.5 }],
      update: K,
      actors: guy([{ t: 15.3, pose: ['think', { headTilt: 10 }], expr: 'suspicious' }, { t: T.paused, pose: ['think', { headTilt: 12 }], expr: 'closed' }]),
    }),
    cut({ id: 'restart', set: 'kitchen', start: 16.7,
      camera: [orbit({ t: 16.6, target: [-0.2, 1.7, -0.7], dist: 2.7, yaw: 26, pitch: 6, fov: 52, push: 0.06, arc: -5 })],
      update: P.chain(K, P.camFx({ hits: [T.restarted + 0.1], hitAmp: 0.025 })),
      actors: guy([{ t: 16.6, pose: 'facepalm', expr: 'sad' }, { t: T.restarted + 0.3, pose: 'wave1', expr: 'happy' }], [[17.2, 17.8]]),
    }),
    cut({ id: 'basically', set: 'kitchen', start: 17.9,
      camera: [{ t: 17.8, pos: [0, 2.2, 4.4], look: [0, 2.1, -0.7], fov: 58, push: 0.05, arc: 1.5 },
        { t: T.forty - 0.1, frames: 10, pos: [0, 2.3, 3.6], look: [0, 2.35, -0.7], fov: 56, push: 0.04, arc: -2, ease: 'outCubic' }],
      update: P.chain(K, P.camFx({ hits: [T.forty + 0.05, T.times + 0.05], hitAmp: 0.03 })),
      actors: guy([...P.loop({ t0: 17.8, t1: 20.6, poses: ['holdOut', ['holdOut', { headTilt: 8 }], 'shrug', ['shrug', { headNod: 6 }]], every: 6, exprs: ['excited', 'happy', 'neutral', 'excited'] })], [[18.0, 20.5]]),
    }),
    // ---- G. ShifuCut magic
    cut({ id: 'drop', set: 'holo', start: T.shifu - 0.1,
      camera: [{ t: 20.5, pos: [-1.3, 2.7, 3.6], look: [-0.3, 2.9, -3], fov: 56, push: 0.04, arc: 2 }],
      update: P.camFx({ punch: [[M.drop + 0.7, 0.08, 0.2]] }),
    }),
    cut({ id: 'snip', set: 'holo', start: T.cut - 0.1,
      camera: [{ t: 21.5, pos: [0.5, 2.6, 2.05], look: [0, 2.6, -3], fov: 54, push: 0.0, arc: -1 }],
      update: P.camFx({ hits: [M.cut], hitAmp: 0.05 }),
    }),
    cut({ id: 'bestGlow', set: 'holo', start: T.his - 0.05,
      camera: [{ t: 22.7, pos: [0.9, 2.3, 2.3], look: [0, 2.75, -3], fov: 52, push: 0.01, arc: -1 }],
      update: P.camFx({ punch: [[T.line, 0.08, 0.2]] }),
    }),
    cut({ id: 'quote', set: 'holo', start: T.nobody - 0.15,
      camera: [{ t: 24.1, pos: [0.2, 2.55, 2.4], look: [0, 2.55, -3], fov: 54, push: 0.0, arc: 0.6 }],
      update: P.camFx({ punch: [[T.money, 0.06, 0.2]] }),
    }),
    cut({ id: 'quote2', set: 'holo', start: T.they - 0.05,
      camera: [{ t: 25.9, pos: [-0.8, 2.55, 2.35], look: [-0.05, 2.55, -3], fov: 54, push: 0.0, arc: 1.5 }],
      update: P.camFx({ punch: [[T.patience, 0.08, 0.2]] }),
    }),
    cut({ id: 'toTop', set: 'holo', start: T.went - 0.1,
      camera: [{ t: 27.3, pos: [0.6, 2.6, 2.2], look: [0, 2.55, -3], fov: 54, push: 0.0, arc: -0.5 }],
      update: P.camFx({ punch: [[T.top, 0.05, 0.2]], hits: [T.top + 0.05], hitAmp: 0.03 }),
    }),
    cut({ id: 'caps', set: 'holo', start: T.captions - 0.1,
      camera: [{ t: 29.0, pos: [-0.7, 2.6, 2.3], look: [0, 2.65, -3], fov: 54, push: 0.0, arc: 1.5 }],
    }),
    cut({ id: 'posted', set: 'holo', start: T.posted - 0.06,
      camera: [{ t: 30.2, pos: [0.5, 2.55, 2.4], look: [0, 2.6, -3], fov: 54, push: 0.0, arc: -1.5 }],
      update: P.camFx({ punch: [[T.eleven, 0.04, 0.18]] }),
    }),
    // ---- H. by lunch, half a million people understood
    cut({ id: 'views', set: 'holo', start: T.lunch - 0.15,
      camera: [{ t: 31.7, pos: [VX + 0.5, 3.4, 6.0], look: [VX, 3.9, -3], fov: 64, push: 0.05, arc: -2 },
        { t: T.million - 0.1, frames: 14, pos: [VX - 0.3, 4.6, 4.4], look: [VX, 5.2, -3], fov: 60, push: 0.05, arc: 2, ease: 'outCubic' }],
      update: P.camFx({ hits: [T.people + 0.05], hitAmp: 0.03 }),
    }),
    cut({ id: 'gotIt', set: 'holo', start: T.finally - 0.1,
      camera: [{ t: 33.7, pos: [VX + 1.4, 3.2, 3.6], look: [VX, 3.3, -2.6], fov: 58, push: 0.06, arc: -4 }],
      update: P.camFx({ punch: [[T.understood + 0.05, 0.08, 0.2]] }),
    }),
    // ---- I. because of him; speed and clarity; comment MARKET
    cut({ id: 'him', set: 'kitchen', start: T.because - 0.1,
      camera: [orbit({ t: 35.8, target: [-0.2, 1.6, -0.7], dist: 2.9, yaw: -16, pitch: 6, fov: 54, push: 0.08, arc: 5 })],
      update: P.chain(K, P.camFx({ hits: [T.him + 0.05], hitAmp: 0.02 })),
      actors: guy([{ t: 35.7, pose: 'holdUp', expr: 'happy' }, ...P.react('cheer', T.him, { dur: 0.9 })]),
    }),
    cut({ id: 'speed', set: 'kitchen', start: T.speed - 0.1,
      camera: [{ t: 37.2, pos: [0, 2.2, 4.7], look: [0, 2.3, -0.7], fov: 56, push: 0.05, arc: -1.5 }],
      update: P.chain(K, P.camFx({ punch: [[T.speed, 0.04, 0.16], [T.clarity, 0.04, 0.16], [T.win, 0.06, 0.16]] })),
      actors: guy([{ t: 37.1, pose: 'pointUp', expr: 'happy' }, { t: T.clarity, pose: ['mirror', 'pointUp'] }, { t: T.win, pose: 'cheer', expr: 'excited' }]),
    }),
    cut({ id: 'end', set: 'kitchen', start: T.comment - 0.1,
      camera: [{ t: 39.4, pos: [0, 2.05, 3.7], look: [0, 2.15, -0.7], fov: 56, push: 0.05, arc: 1.5 }],
      update: P.chain(K, P.camFx({ hits: [T.key + 0.1], hitAmp: 0.03 })),
      actors: guy([{ t: 39.3, pose: 'point', expr: 'happy' }, { t: T.key, pose: 'cheer', expr: 'excited' }]),
    }),
  ]),

  fx: [
    fx.flash({ t: T.crashed + 0.03, frames: 3, strength: 0.22, bloom: 0.3, color: '#ffc0c0' }),
    fx.flash({ t: M.cut, frames: 3, strength: 0.25, bloom: 0.3, color: '#ffd0d0' }),
    fx.flash({ t: T.top + 0.05, frames: 3, strength: 0.25, bloom: 0.3, color: '#ffd0f0' }),
    fx.flash({ t: T.key, frames: 3, strength: 0.28, bloom: 0.35, color: '#e0ffe8' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.4,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 15.5, gainDb: -5 }, { t: 20.6, gainDb: 0 }, { t: 37.2, gainDb: -3 }] },
    sfx: [
      { t: 0.05, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.crashed, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.nine, file: 'audio/click.wav', peakDb: -22 }, { t: T.thirty, file: 'audio/click.wav', peakDb: -22 },
      { t: 2.2, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.ten, file: 'audio/bell.wav', peakDb: -20 },
      { t: T.every - 0.1, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.same, file: 'audio/ding.wav', peakDb: -22 },
      { t: T.boring + 0.3, file: 'audio/fail.wav', peakDb: -24 },
      { t: T.but - 0.05, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.explained, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.better, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: T.them, file: 'audio/thud.wav', peakDb: -20 },
      { t: T.tenMin, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.cereal, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.coffee + 0.2, file: 'audio/bubble.wav', peakDb: -24 },
      { t: T.paused + 0.05, file: 'audio/click.wav', peakDb: -22 },
      { t: T.restarted + 0.05, file: 'audio/swoosh.wav', peakDb: -20 },
      ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ t: T.basically + i * 0.2, file: 'audio/bubble.wav', peakDb: -25 })),
      { t: T.forty, file: 'audio/punch.wav', peakDb: -18 },
      { t: M.drop - 0.05, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: M.drop + 0.7, file: 'audio/poof.wav', peakDb: -18 },
      { t: M.cut, file: 'audio/snip.wav', peakDb: -14 },
      { t: M.cut + 0.12, file: 'audio/poof.wav', peakDb: -22 },
      { t: T.line, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: M.q0, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.went, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.top + 0.05, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 }, { t: T.captions + 0.1, file: 'audio/pop.wav', peakDb: -22 }, { t: T.captions + 0.2, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.posted, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.posted + 0.6, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.lunch, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.half, file: 'audio/pop.wav', peakDb: -22 }, { t: T.million, file: 'audio/pop.wav', peakDb: -22 }, { t: T.people, file: 'audio/punch.wav', peakDb: -20 },
      { t: T.understood, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.him, file: 'audio/poof.wav', peakDb: -20 },
      { t: T.speed, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.clarity, file: 'audio/ding.wav', peakDb: -22 },
      { t: T.win, file: 'audio/punch.wav', peakDb: -18 },
      { t: T.comment, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
