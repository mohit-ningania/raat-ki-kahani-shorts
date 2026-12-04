// en-loop: "Loop 312" (keyword A or B). Original time-loop thriller short. English VO, 43.7 s.
// Lena wakes on the same Monday (alarm, coffee, the video she never posts). Loop 312: she records,
// ShifuCut edits while she makes breakfast, she posts before nine; past midnight it is finally Tuesday,
// and a message on her phone is from herself. A: she opens it / B: she deletes it.
// Built on ../_pro/pro.js, follows ../_pro/QUALITY.md (calm text, capped glow, faces clear).
//   node engine/render.mjs videos/en-loop --snap 0.3,2,5
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, seg, E, setS, bob, sign, txt, rr, fit, toon, clamp01, lerp } = P;
// glow budget (QUALITY.md 3)
const neon = (c, I = 1.0) => P.neon(c, Math.min(I, 1.3));
const neonFrame = (w, h, o = {}) => P.neonFrame(w, h, { ...o, intensity: Math.min(o.intensity ?? 0.8, 0.9) });
const halo = (c, size = 1, I = 1, at) => P.halo(c, Math.min(size, 1.2), Math.min(I, 0.8), at);
const glowQuad = (w, h, c, I = 0.8, o) => P.glowQuad(w, h, c, Math.min(I, 0.9), o);

// ---------------------------------------------------------------- word times (words.json)
const T = {
  every: 0.0, morning: 0.4, lena: 1.12, wakes: 1.48, same: 2.48, monday: 2.8, alarm: 4.08, coffee: 5.36,
  video: 6.72, records: 7.36, never: 8.16, posts: 8.56, because: 9.2, editing: 9.68, takes: 10.4, all: 10.72, day: 11.04,
  loop: 11.92, three: 12.4, twelve: 13.2, finally: 14.56, tries: 15.04, newW: 15.84, records2: 16.88, drops: 17.84, shifu: 18.76,
  while: 19.92, ums: 20.24, restarts: 21.08, disappear: 21.52, makes: 22.72, breakfast: 22.96, captions: 24.0, on: 24.56,
  best: 25.28, up: 26.0, front: 26.36, hits: 27.2, post: 27.44, before: 27.84, nine: 28.24,
  clock: 29.36, ticks: 29.68, midnight: 30.32, first: 31.52, time: 31.88, year: 32.32, tuesday: 33.36,
  but: 34.48, message: 34.96, phone: 35.88, from: 36.48, herself: 36.72, a: 38.0, opens: 38.8, b: 39.92, deletes: 40.8,
  comment: 42.0, aK: 42.48, or: 42.96, bK: 43.12, end: 43.68,
};

const LAV = '#9a7cff', PINK = '#ff5c9a', CYAN = '#3fd6f5', YEL = '#ffd23f', ORANGE = '#ff8a3d', RED = '#ff3b4a', GREEN = '#2fd16f', INKC = '#141428', CREAM = '#fff1de';

// ---------------------------------------------------------------- 2D drawings
function card(w, h, bg, fg, label, { at = [0, 0, 0], sub, rim = '#ececf2', order = 4, rot } = {}) {
  if (fg === '#ffffff') fg = '#ececf2';
  return sign(w, h, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, H * 0.18); g.fillStyle = rim; g.fill();
    rr(g, 18, 18, W - 36, H - 36, H * 0.15); g.fillStyle = bg; g.fill();
    if (sub) { txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.4, W * 0.84), fg); txt(g, sub, W / 2, H * 0.76, fit(g, sub, H * 0.2, W * 0.8), fg); }
    else txt(g, label, W / 2, H / 2 + 4, fit(g, label, H * 0.55, W * 0.84), fg);
  }, { px: Math.max(240, 120 / h), at, order, rot });
}
function drawDigital(g, w, h, time, day, col = '#ff5c5c') {
  rr(g, 6, 6, w - 12, h - 12, h * 0.16); g.fillStyle = '#16121e'; g.fill();
  txt(g, time, w * 0.44, h * 0.54, fit(g, time, h * 0.6, w * 0.66), col);
  txt(g, day, w * 0.86, h * 0.54, fit(g, day, h * 0.24, w * 0.2), '#c8c0d8');
}
function drawFace(g, cx, cy, R) {
  g.lineWidth = Math.max(5, R * 0.09); g.strokeStyle = INKC;
  g.fillStyle = '#7a3a22'; g.beginPath(); g.ellipse(cx, cy + R * 0.25, R * 1.12, R * 1.25, 0, 0, 7); g.fill();
  g.fillStyle = '#fbf3ea'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#7a3a22'; g.beginPath(); g.arc(cx, cy - R * 0.08, R * 1.02, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.34, cy + R * 0.05, R * 0.1, 0, 7); g.fill(); }
  g.beginPath(); g.arc(cx, cy + R * 0.3, R * 0.3, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
}

// ---------------------------------------------------------------- SET: Lena's studio flat (morning, or night)
function flat(night) {
  const set = new Set3D({
    background: night ? '#0a0c1e' : '#f4d6c0', fog: { color: night ? '#0e1028' : '#f0d2bc', density: 0.025 },
    grade: { vignette: night ? 0.44 : 0.24, vignetteColor: night ? '#02030a' : '#5a2a30', saturation: 1.06 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: night ? '#dfe2ff' : '#fff8f2',
  });
  const wallTex = world.drawnTexture(256, 256, (g, w, h) => { g.fillStyle = '#efd2c4'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8c4b6'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 24, h); });
  set.add(world.room({ w: 8, h: 3.4, d: 7, wall: { map: wallTex, tile: 1.4 }, floor: { map: world.plankTexture({ base: '#b88a64', planks: 5 }), tile: 2.2 }, ceiling: { color: '#f4e4d8' }, open: ['front'] }));
  // window (sky changes: morning / the long editing day / night)
  const winG = new THREE.Group(); winG.position.set(0.3, 2.0, -3.44); set.add(winG);
  const skyMat = world.flat({ color: night ? '#141a44' : '#ffd8a8' });
  winG.add(world.quad({ size: [1.8, 1.3], at: [0, 0, 0.02], material: skyMat }));
  const sunQ = sign(0.34, 0.34, (g, w, h) => { g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, 7); g.fill(); }, { px: 200, at: [0, 0, 0.04], order: 2 }); winG.add(sunQ);
  const moon = sign(0.3, 0.3, (g, w, h) => { g.fillStyle = '#eef2ff'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, 7); g.fill(); g.fillStyle = '#141a44'; g.beginPath(); g.arc(w * 0.66, h * 0.4, w * 0.4, 0, 7); g.fill(); }, { px: 200, at: [0.45, 0.3, 0.05], order: 3 }); winG.add(moon);
  for (const [sx, sy, px, py] of [[1.96, 0.1, 0, 0.7], [1.96, 0.1, 0, -0.7], [0.1, 1.5, -0.93, 0], [0.1, 1.5, 0.93, 0], [0.06, 1.3, 0, 0]]) winG.add(world.box({ size: [sx, sy, 0.08], at: [px, py, 0.05], color: '#f4ece4' }));
  // bed (left)
  set.add(world.box({ size: [1.9, 0.3, 2.3], at: [-2.25, 0.15, -2.2], color: '#6a5a9a' }));
  set.add(world.box({ size: [1.85, 0.16, 2.2], at: [-2.25, 0.38, -2.2], color: '#f4f0ff' }));
  set.add(world.box({ size: [1.9, 0.1, 1.4], at: [-2.25, 0.5, -1.75], color: LAV }));
  set.add(world.box({ size: [0.9, 0.16, 0.45], at: [-2.25, 0.54, -3.05], color: '#ffffff' }));
  set.add(world.box({ size: [2.0, 1.1, 0.12], at: [-2.25, 0.55, -3.38], color: '#4a3a6a' }));
  // tally wall over the bed (312 loops)
  const tally = sign(2.2, 1.1, (g, w, h) => {
    g.strokeStyle = '#3a2a4a'; g.lineWidth = 7; g.lineCap = 'round'; const r = mulberry32(5);
    for (let row = 0; row < 7; row++) for (let col = 0; col < 9; col++) {
      const x0 = 18 + col * (w - 30) / 9, y0 = 14 + row * (h - 20) / 7, gw = (w - 30) / 9 * 0.7, gh = (h - 20) / 7 * 0.72;
      for (let k = 0; k < 4; k++) { const x = x0 + k * gw / 4 + (r() - 0.5) * 3; g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (r() - 0.5) * 4, y0 + gh); g.stroke(); }
      g.beginPath(); g.moveTo(x0 - 4, y0 + gh * 0.8); g.lineTo(x0 + gw, y0 + gh * 0.2); g.stroke();
    }
  }, { px: 260, at: [-2.25, 2.2, -3.43], order: 2 });
  set.add(tally);
  const newMark = sign(0.06, 0.16, (g, w, h) => { g.fillStyle = RED; g.fillRect(0, 0, w, h); }, { px: 300, at: [-1.17, 1.72, -3.41], order: 3 }); set.add(newMark);
  const loopCard = sign(1.5, 0.58, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h * 0.3); g.fillStyle = '#ececf2'; g.fill(); rr(g, 22, 22, w - 44, h - 44, h * 0.24); g.fillStyle = INKC; g.fill(); txt(g, 'LOOP', w * 0.3, h * 0.53, h * 0.36, LAV); txt(g, '312', w * 0.68, h * 0.53, h * 0.5, '#ececf2', { stroke: PINK, sw: 10 }); }, { px: 300, order: 5 });
  set.add(loopCard);
  // nightstand + digital alarm clock + phone
  set.add(world.box({ size: [0.6, 0.62, 0.5], at: [-0.95, 0.31, -3.0], color: '#8a6a9a' }));
  const clk = new THREE.Group(); clk.position.set(-0.95, 0.75, -2.95); set.add(clk);
  clk.add(world.box({ size: [0.46, 0.24, 0.16], color: '#2a2234' }));
  const TIMES = [['7:00', 'MON'], ['8:59', 'MON'], ['11:59', 'MON'], ['12:00', 'TUE']];
  const faces = TIMES.map(([tm, d]) => { const q = sign(0.42, 0.2, (g, w, h) => drawDigital(g, w, h, tm, d), { px: 700, at: [0, 0, 0.085], glowI: 0.6, order: 3 }); clk.add(q); return q; });
  const ring = [0, 1, 2].map((i) => { const q = sign(0.12, 0.12, (g, w, h) => { g.strokeStyle = '#ff7a7a'; g.lineWidth = 12; g.lineCap = 'round'; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(w * 0.2, h * (0.2 + k * 0.3)); g.lineTo(w * 0.8, h * (0.1 + k * 0.35)); g.stroke(); } }, { px: 300, order: 4 }); set.add(q); return q; });
  const nsPhone = new THREE.Group(); nsPhone.position.set(-0.78, 0.63, -2.85); nsPhone.rotation.x = -Math.PI / 2 + 0.5; set.add(nsPhone);
  nsPhone.add(world.box({ size: [0.16, 0.3, 0.02], color: '#141418' }));
  const msgScr = sign(0.14, 0.27, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1a4a'); gr.addColorStop(1, '#0a0a1a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); rr(g, w * 0.08, h * 0.32, w * 0.84, h * 0.3, 14); g.fillStyle = '#ececf2'; g.fill(); drawFace(g, w * 0.24, h * 0.47, w * 0.1); txt(g, 'LENA', w * 0.62, h * 0.42, fit(g, 'LENA', h * 0.06, w * 0.4), INKC); txt(g, '1 message', w * 0.62, h * 0.52, fit(g, '1 message', h * 0.04, w * 0.42), '#5a5a6a'); }, { px: 1600, at: [0, 0, 0.012], glowI: 0.6, order: 3 });
  nsPhone.add(msgScr);
  const msgCard = sign(1.3, 0.65, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, 40); g.fillStyle = '#ececf2'; g.fill(); rr(g, 22, 22, w - 44, h - 44, 30); g.fillStyle = '#1a1430'; g.fill(); drawFace(g, w * 0.2, h * 0.52, h * 0.22); txt(g, '1 NEW MESSAGE', w * 0.62, h * 0.36, fit(g, '1 NEW MESSAGE', h * 0.15, w * 0.56), '#ececf2'); txt(g, 'FROM: LENA', w * 0.62, h * 0.66, fit(g, 'FROM: LENA', h * 0.2, w * 0.56), PINK); }, { px: 300, order: 6 });
  set.add(msgCard);
  // desk + laptop under the window, tripod phone
  set.add(world.box({ size: [1.4, 0.06, 0.7], at: [0.3, 0.74, -3.0], color: '#c8a07a' }));
  for (const dx of [-0.65, 0.65]) set.add(world.box({ size: [0.06, 0.72, 0.6], at: [0.3 + dx, 0.36, -3.0], color: '#a8805a' }));
  set.add(world.box({ size: [0.5, 0.03, 0.34], at: [0.3, 0.79, -3.0], color: '#8a8aa0' }));
  const lid = world.box({ size: [0.5, 0.32, 0.03], at: [0.3, 0.95, -3.18], color: '#8a8aa0' }); lid.rotation.x = -0.2; set.add(lid);
  const edit = sign(1.0, 0.62, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#1a1430'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#8f8ab8'; g.stroke(); txt(g, 'EDITING...', w * 0.5, h * 0.18, h * 0.13, '#ececf2'); const r = mulberry32(3); for (let row = 0; row < 3; row++) for (let x = 30; x < w - 40;) { const bw = 30 + r() * 70; g.fillStyle = [LAV, RED, '#55525e', ORANGE][Math.floor(r() * 4)]; rr(g, x, h * (0.36 + row * 0.19), bw, h * 0.14, 10); g.fill(); x += bw + 8; } }, { px: 260, order: 4 });
  set.add(edit);
  const allDay = card(0.9, 0.32, ORANGE, INKC, 'ALL DAY'); set.add(allDay);
  const tri = new THREE.Group(); tri.position.set(0.55, 0, -0.75); set.add(tri);
  for (const a of [0, 2.1, 4.2]) { const l = world.box({ size: [0.035, 1.3, 0.035], at: [Math.sin(a) * 0.2, 0.62, Math.cos(a) * 0.2], color: '#2a2234' }); l.rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); tri.add(l); }
  const tPhone = new THREE.Group(); tPhone.position.y = 1.4; tPhone.rotation.y = Math.PI; tri.add(tPhone);
  tPhone.add(world.box({ size: [0.2, 0.36, 0.025], color: '#141418' }));
  const recPill = card(0.5, 0.22, RED, '#ffffff', 'REC'); set.add(recPill);
  const drafts = card(1.1, 0.36, '#2a2240', '#ececf2', 'DRAFTS: 311', { rim: LAV }); set.add(drafts);
  const notPosted = card(0.9, 0.32, '#d8d4e0', INKC, 'NOT POSTED', { rim: INKC }); set.add(notPosted);
  // idea bulb
  const bulb = sign(0.4, 0.5, (g, w, h) => { g.fillStyle = '#ffe48a'; g.strokeStyle = INKC; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h * 0.4, w * 0.36, 0.8, Math.PI * 2 + 2.34 - 3.14 + 0.8); g.arc(w / 2, h * 0.4, w * 0.36, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#8a8aa0'; rr(g, w * 0.33, h * 0.72, w * 0.34, h * 0.2, 8); g.fill(); g.stroke(); }, { px: 300, order: 5 });
  set.add(bulb);
  // kitchen (right): counter, coffee machine, stove with pan, toaster
  set.add(world.box({ size: [2.4, 0.9, 0.7], at: [2.6, 0.45, -3.0], color: '#f4ece4' }));
  set.add(world.box({ size: [2.45, 0.05, 0.75], at: [2.6, 0.92, -3.0], color: '#7a6a8a' }));
  const cm = new THREE.Group(); cm.position.set(3.35, 0.95, -3.05); set.add(cm);
  cm.add(world.box({ size: [0.4, 0.5, 0.35], at: [0, 0.25, 0], color: '#2a2234' }));
  cm.add(world.box({ size: [0.4, 0.08, 0.45], at: [0, 0.46, 0.05], color: '#2a2234' }));
  const mugM = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.065, 0.14, 16), toon(PINK)); mugM.position.set(3.35, 1.02, -2.88); set.add(mugM);
  const pour = world.box({ size: [0.02, 0.2, 0.02], at: [3.35, 1.2, -2.88], color: '#5a3018' }); set.add(pour);
  const steam = P.embers({ center: [3.35, 1.15, -2.88], size: [0.08, 0.02, 0.08], count: 14, rise: 0.25, life: 1.4, color: '#e8e4f0', intensity: 0.6, mote: 0.07, seed: 3 }); set.add(steam);
  set.add(world.box({ size: [0.7, 0.03, 0.5], at: [2.45, 0.95, -3.0], color: '#2a2a2e' }));
  const pan = new THREE.Group(); pan.position.set(2.45, 1.0, -2.95); set.add(pan);
  pan.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.05, 24), toon('#2a2a2e')));
  pan.add(world.box({ size: [0.32, 0.03, 0.05], at: [0.33, 0.02, 0], color: '#2a2a2e' }));
  const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.04, 20), toon('#e8a84a')); set.add(cake);
  const toaster = new THREE.Group(); toaster.position.set(1.75, 0.95, -3.05); set.add(toaster);
  toaster.add(world.box({ size: [0.36, 0.24, 0.22], at: [0, 0.12, 0], color: '#c8ccd8' }));
  const toast = world.box({ size: [0.2, 0.2, 0.03], at: [0, 0.2, 0], color: '#d8a060' }); toaster.add(toast);
  const coffeeCard = card(0.95, 0.36, '#5a3018', CREAM, 'COFFEE #312', { rim: CREAM }); set.add(coffeeCard);
  // post before nine
  const postPh = A.appPhone({ w: 0.62, opts: { name: 'Lena', title: 'Loop 312', preview: lenaPreview, clock: '8:59', length: 34 }, script: [{ t: 0, screen: 'export', dur: 0.62, opts: { hook: HOOK, doneText: 'Posted' } }] });
  const postBtn = postPh.group; set.add(postBtn);
  const posted = card(0.8, 0.3, GREEN, INKC, 'POSTED'); set.add(posted);
  const nineCard = sign(0.8, 0.34, (g, w, h) => drawDigital(g, w, h, '8:59', 'AM', '#7aff9a'), { px: 300, order: 5 }); set.add(nineCard);
  // night: TUESDAY + A/B
  const tues = sign(1.6, 0.52, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h * 0.3); g.fillStyle = '#ececf2'; g.fill(); rr(g, 22, 22, w - 44, h - 44, h * 0.24); g.fillStyle = YEL; g.fill(); txt(g, 'TUESDAY', w / 2, h / 2 + 4, fit(g, 'TUESDAY', h * 0.56, w * 0.8), INKC); }, { px: 300, order: 5 });
  set.add(tues);
  const choice = (L, label, col) => sign(0.74, 0.68, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 40); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 20, 20, w - 40, h - 40, 30); g.fillStyle = col; g.fill(); txt(g, L, w / 2, h * 0.36, h * 0.38, '#ececf2', { stroke: INKC, sw: 14 }); txt(g, label, w / 2, h * 0.74, fit(g, label, h * 0.16, w * 0.82), INKC); }, { px: 300, order: 6 });
  const cardA = choice('A', 'OPENS IT', GREEN), cardB = choice('B', 'DELETES IT', RED); set.add(cardA); set.add(cardB);
  const endCard = sign(1.5, 0.86, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 50); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 22, 22, w - 44, h - 44, 40); g.fillStyle = INKC; g.fill(); txt(g, 'COMMENT', w / 2, h * 0.3, h * 0.16, '#ececf2'); txt(g, 'A  or  B', w / 2, h * 0.66, h * 0.3, YEL); }, { px: 260, order: 6 });
  set.add(endCard);
  set.add(P.confetti({ at: [0.3, 3.0, -0.8], t0: T.tuesday + 0.05, count: 120, speed: 4, gravity: 3, life: 1.3, colors: [YEL, PINK, LAV, CYAN], seed: 7 }));
  set.add(fx.burst({ at: [-0.95, 0.9, -2.8], t0: T.message, count: 30, speed: 1.6, gravity: 1, life: 0.8, color: '#d0c0ff', mote: 0.035, intensity: 1.3, dir: [0, 1, 0.3], cone: 1, seed: 4 }));
  // light
  if (night) {
    set.add(world.ambient({ sky: '#6a70c8', ground: '#1a1430', intensity: 0.42 }));
    set.add(world.spot({ from: [-1.0, 2.0, -1.5], to: [-1.0, 0.6, -2.8], color: '#ffcf9a', intensity: 0.35, angle: 50, penumbra: 0.7, mapSize: 1024 }));
    set.add(world.sun({ from: [0.3, 3, -6], to: [0, 0, -1], color: '#8a9aff', intensity: 0.2, area: 10, mapSize: 1024 }));
    set.add(halo('#8a9aff', 1.2, 0.3, [0.3, 2.0, -3.3]));
  } else {
    set.add(world.ambient({ sky: '#fff0e4', ground: '#c89a8a', intensity: 0.55 }));
    set.add(world.sun({ from: [1, 5, -7], to: [0, 0, -1], color: '#ffe8c8', intensity: 0.38, area: 12, mapSize: 1024 }));
    set.add(fx.lightShaft({ rect: { center: [0.3, 2.0, -3.4], right: [1, 0, 0], up: [0, 1, 0], w: 1.8, h: 1.3, bars: 1 }, dir: [-0.1, -0.5, 0.86], length: 4, color: '#fff0d8', opacity: 0.12 }));
  }
  set.add(fx.dust({ center: [0, 1.7, -1.8], size: [5, 2.4, 3], count: 34, color: night ? '#b8c0ff' : '#fff0dc', mote: 0.022, intensity: 0.9 }));

  const morn = new THREE.Color('#ffd8a8'), noon = new THREE.Color('#9ad0ff'), dusk = new THREE.Color('#ff8a6a'), nite = new THREE.Color('#141a44');
  set.onUpdate((t) => {
    // window: the long editing day
    if (!night) {
      const u = clamp01((t - 9.3) / 2.5);
      const c = u < 0.4 ? morn.clone().lerp(noon, u / 0.4) : u < 0.75 ? noon.clone().lerp(dusk, (u - 0.4) / 0.35) : dusk.clone().lerp(nite, (u - 0.75) / 0.25);
      skyMat.color.copy(t > 9.3 && t < 11.9 ? c : morn);
      sunQ.visible = !(t > 9.3 && t < 11.9 && u > 0.85); sunQ.position.set(t > 9.3 && t < 11.9 ? lerp(-0.6, 0.6, u) : -0.4, t > 9.3 && t < 11.9 ? Math.sin(u * Math.PI) * 0.4 - 0.1 : 0.2, 0.04);
      moon.visible = t > 9.3 && t < 11.9 && u > 0.85;
    } else { sunQ.visible = false; moon.visible = true; }
    // clock faces
    const fi = night ? (t < T.midnight ? 2 : 3) : (t > 26.9 ? 1 : 0);
    faces.forEach((q, i) => { q.visible = i === fi; });
    const ringing = !night && (t < 1.1 || (t > 3.8 && t < 5.0));
    clk.position.x = -0.95 + (ringing ? Math.sin(t * 60) * 0.012 : 0); clk.rotation.z = ringing ? Math.sin(t * 47) * 0.05 : 0;
    ring.forEach((q, i) => { setS(q, ringing ? 1 : 0); const s = i - 1; q.position.set(-0.95 + s * 0.3, 0.98 + Math.abs(s) * -0.06, -2.95); q.rotation.z = s * -0.5 + Math.sin(t * 30 + i) * 0.1; });
    tri.visible = !night && ((t > 6.3 && t < 8.1) || (t > 16.6 && t < 17.85));
    // loop board
    setS(loopCard, !night && t > 11.8 && t < 14.3 ? pop(t, T.loop, 0.3) : 0); loopCard.position.set(-2.1, 2.2, -3.2);
    setS(newMark, !night && t > T.twelve ? pop(t, T.twelve, 0.2, 3) : night ? 1 : 0);
    setS(coffeeCard, !night && t > 5.0 && t < 6.4 ? pop(t, T.coffee, 0.3) : 0); coffeeCard.position.set(3.05, 1.95, -2.75);
    pour.visible = !night && t > 5.0 && t < 6.4; pour.scale.y = 1 + Math.sin(t * 40) * 0.05;
    steam.object.visible = !night && t > 5.2 && t < 6.5;
    setS(edit, !night && t > 9.1 && t < 11.9 ? pop(t, T.editing - 0.1, 0.3) : 0); edit.position.set(0.5, 1.7 + bob(t, 0.02, 0.5), -2.75);
    setS(allDay, !night && t > 10.5 && t < 11.9 ? pop(t, T.all, 0.3, 3) : 0); allDay.position.set(0.4, 2.3, -2.7);
    const rec = (!night && t > 6.4 && t < 8.1) || (!night && t > 16.7 && t < 17.85);
    setS(recPill, rec ? pop(t, t < 10 ? T.video : T.records2, 0.28) : 0); recPill.position.set(0.75, 2.0, -2.3);
    setS(drafts, !night && t > 8.1 && t < 9.2 ? pop(t, T.never, 0.3) : 0); drafts.position.set(0.3, 2.4, -2.5);
    setS(notPosted, !night && t > 8.1 && t < 9.2 ? pop(t, T.posts, 0.26, 3) : 0); notPosted.position.set(0.6, 2.0, -2.4); notPosted.rotation.z = -0.08;
    setS(bulb, !night && t > 14.3 && t < 16.7 ? pop(t, T.newW - 0.05, 0.3, 3) : 0); bulb.position.set(0.3, 2.2 + bob(t, 0.03, 1), -2.1);
    // breakfast: pancake flip + toast pop
    const fl = seg(t, 23.0, 23.5); cake.position.set(2.45, 1.05 + Math.sin(fl * Math.PI) * 0.45, -2.95); cake.rotation.x = fl * Math.PI * 2;
    toast.position.y = 0.2 + (t > T.breakfast + 0.3 ? 0.18 * E.outBack(seg(t, T.breakfast + 0.3, T.breakfast + 0.6), 3) : 0);
    // post before nine
    const postOn = !night && t > 27.0 && t < 29.2;
    if (postOn) postPh.tick(t - 26.85); setS(postBtn, postOn ? pop(t, 27.0, 0.3) : 0); postBtn.position.set(1.2, 1.95, -1.7); postBtn.rotation.y = -0.1; postBtn.scale.multiplyScalar(t > T.post && t < T.post + 0.15 ? 0.96 : 1);
    setS(posted, postOn && t > T.post ? pop(t, T.post + 0.05, 0.26, 3) : 0); posted.position.set(1.25, 2.82, -1.55);
    setS(nineCard, postOn && t > T.before ? pop(t, T.nine - 0.1, 0.3) : 0); nineCard.position.set(0.45, 2.5, -1.75);
    // night
    setS(tues, night && t > 33.0 && t < 34.45 ? pop(t, T.tuesday, 0.3, 3) : 0); tues.position.set(-0.3, 2.5, -1.7);
    msgScr.visible = night && t > T.message;
    nsPhone.position.y = 0.63 + (night && t > T.message && t < 36.4 ? Math.abs(Math.sin(t * 40)) * 0.01 : 0);
    setS(msgCard, night && t > 36.4 && t < 37.95 ? pop(t, T.from, 0.3) : 0); msgCard.position.set(-0.28, 1.95, -2.4);
    setS(cardA, night && t > 37.9 && t < 41.95 ? pop(t, T.a, 0.32) : 0); cardA.position.set(-0.62, 2.3, -1.5);
    setS(cardB, night && t > 37.9 && t < 41.95 ? pop(t, T.b, 0.32) : 0); cardB.position.set(0.22, 2.3, -1.5);
    setS(endCard, night && t > 41.9 ? pop(t, T.comment - 0.05, 0.3) : 0); endCard.position.set(-0.2, 2.35, -1.5);
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut moment (the REAL app UI on a phone)
const lenaPreview = (g, x, y, w, h, t) => A.creatorPreview(g, x, y, w, h, t, { hair: '#7a3a22', shirt: '#b8a4ff', room: '#ffd8a8' });
const warp = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, sa] = keys[i - 1], [b, sb] = keys[i]; if (t < b) return b - a < 1e-6 ? sb : lerp(sa, sb, (t - a) / (b - a)); } return keys[keys.length - 1][1]; };
const HOOK = 'I LIVED THIS DAY 312 TIMES';
const CAPW = ['I', 'lived', 'this', 'day', '312', 'times'];
const PHONE_AT = [0, 3.4, -3];
// video time -> phone script time (editor holds while she makes breakfast)
const PHONE_KEYS = [
  [17.8, 0], [19.7, 1.9],                                     // home: "Drop a clip" pulses, the raw take drops in
  [19.7, 10], [20.6, 10.3], [21.8, 10.6], [23.95, 10.6],      // editor: ums + restarts snip out
  [23.95, 20.0], [25.25, 21.0],                               // captions on
  [25.25, 10.6], [25.6, 10.6], [26.4, 10.78], [27.0, 11.0],   // best line flies up front
];
const appScript = [
  { t: 0, screen: 'home', dur: 1.8, opts: { greeting: 'Good morning', count: 311 } },
  { t: 10, screen: 'editor', dur: 1, opts: { hook: HOOK, words: CAPW, fillers: ['um', 'restart', 'uh', 'restart', 'um'], cuts: 47 } },
  { t: 20, screen: 'captions', dur: 1, opts: { words: CAPW } },
];
function cutroom() {
  const set = new Set3D({
    background: '#0c0820', fog: { color: '#170c34', density: 0.025 },
    grade: { vignette: 0.34, vignetteColor: '#05020f', saturation: 1.1 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const grid = new THREE.GridHelper(120, 60, new THREE.Color(PINK).multiplyScalar(0.55), new THREE.Color('#3a2a6a')); set.add(grid);
  // big slow clock in the far background (the loop): plain dark rings, no glow
  const rings = [7.5, 10].map((r, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(r, 0.06, 8, 96), world.flat({ color: i ? '#3a2a6a' : '#5a3a8a' })); m.position.set(0, 4, -20); set.add(m); return m; });
  const ticks = new THREE.Group(); ticks.position.set(0, 4, -20); set.add(ticks);
  for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; const b = world.box({ size: [0.12, 0.6, 0.05], at: [Math.sin(a) * 7.5, Math.cos(a) * 7.5, 0], color: '#3a2a6a' }); b.rotation.z = -a; ticks.add(b); }
  const handG = new THREE.Group(); handG.position.set(0, 4, -19.9); set.add(handG);
  const hand = world.box({ size: [0.14, 6, 0.04], at: [0, 3, 0], color: '#5a3a9a' }); handG.add(hand);
  // the ShifuCut app on a phone
  const ph = A.appPhone({ w: 1.5, at: PHONE_AT, opts: { name: 'Lena', title: 'Loop 312', preview: lenaPreview, clock: '7:12', length: 34, rawLength: 260 }, script: appScript });
  set.add(ph.group);
  const raw = sign(1.0, 1.55, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a2a6a'); gr.addColorStop(1, '#c86a9a'); g.fillStyle = gr; rr(g, 0, 0, w, h, w * 0.08); g.fill(); drawFace(g, w / 2, h * 0.42, w * 0.2); rr(g, w * 0.1, h * 0.06, w * 0.4, h * 0.1, 16); g.fillStyle = RED; g.fill(); txt(g, 'RAW', w * 0.3, h * 0.11, h * 0.06, '#ffffff'); rr(g, w * 0.14, h * 0.78, w * 0.72, h * 0.12, 16); g.fillStyle = INKC; g.fill(); txt(g, 'TAKE 312', w / 2, h * 0.84, h * 0.06, '#ffffff'); g.lineWidth = 10; g.strokeStyle = '#ffffff'; rr(g, 5, 5, w - 10, h - 10, w * 0.07); g.stroke(); }, { px: 240, order: 5 });
  set.add(raw);
  set.add(fx.burst({ at: [PHONE_AT[0], PHONE_AT[1], PHONE_AT[2] + 0.3], t0: T.shifu, count: 50, speed: 2.6, gravity: 2, life: 0.8, color: '#ffc0e0', mote: 0.05, intensity: 1.2, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // 3D snip flourish: red chunks fly off both sides of the phone as the ums disappear
  const chunkTex = world.drawnTexture(200, 120, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 22); g.fillStyle = '#ff5470'; g.fill(); g.fillStyle = 'rgba(255,255,255,0.45)'; for (let x = 24; x < w - 20; x += 16) g.fillRect(x, h * 0.55, 7, h * 0.2); });
  const chunks = [];
  [[T.ums + 0.3, -1], [T.ums + 0.4, 1], [T.restarts + 0.1, -1], [T.disappear, 1], [T.disappear + 0.06, -1], [T.disappear + 0.12, 1]].forEach(([t0, side], i) => {
    const m = world.quad({ size: [0.42, 0.25], material: world.flat({ map: chunkTex, transparent: true, depthWrite: false }) }); m.renderOrder = 4; set.add(m); chunks.push({ m, t0, side, i });
  });
  set.add(world.ambient({ sky: '#c8b8ff', ground: '#2a1840', intensity: 0.7 }));

  set.onUpdate((t) => {
    grid.position.z = (t * 2) % 2;
    rings.forEach((m, i) => { m.rotation.z = t * (i % 2 ? -0.1 : 0.15); });
    handG.rotation.z = -t * 0.6;
    ph.tick(warp(t, PHONE_KEYS));
    const du = E.inOutCubic(seg(t, T.drops - 0.1, T.shifu));
    raw.visible = t < T.shifu + 0.03;
    raw.position.set(lerp(-2.9, PHONE_AT[0], du), lerp(4.3, PHONE_AT[1], du) + Math.sin(du * Math.PI) * 0.4, lerp(-2.6, PHONE_AT[2] + 0.1, du));
    raw.rotation.set(0, lerp(0.45, 0, du), lerp(-0.2, 0, du) + bob(t, 0.04, 0.8)); raw.scale.setScalar(1 - 0.75 * du);
    ph.group.scale.setScalar(1 + (t > T.shifu ? 0.05 * Math.exp(-(t - T.shifu) * 6) * Math.sin((t - T.shifu) * 20) : 0));
    ph.group.rotation.y = bob(t, 0.025, 0.35);
    for (const { m, t0, side, i } of chunks) {
      const a = t - t0; m.visible = a > 0 && a < 0.9;
      if (!m.visible) continue;
      m.position.set(PHONE_AT[0] + side * (0.75 + a * 2.2), PHONE_AT[1] - 1.0 + (i % 3) * 0.25 + a * 1.2 - 3.5 * a * a, PHONE_AT[2] + 0.4 + a * 0.6);
      m.rotation.z = side * a * 5; setS(m, clamp01(1.3 - a * 1.4));
    }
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
const lena = (at, face, track, talk) => ({ lena: { at, face, track, ...(talk ? { talk } : {}) } });
const BED = [-1.1, 0, -2.0];
const MUG = {};
const holdMug = (on) => (ctx) => { const c = ctx.cast.lena; if (!c) return; MUG.m ??= (() => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 16), toon(PINK)); m.position.y = 0.05; g.add(m); return g; })(); P.wear(c, 'R', MUG.m); MUG.m.visible = on; };

export default defineVideo({
  cast: {
    lena: { size: 0.5, body: { color: '#b8a4ff', pattern: 'stripes', accent: '#f4f0ff', count: 3, width: 0.64 }, hair: { style: 'long', color: '#7a3a22' }, expr: 'neutral' },
  },
  sets: { room: () => flat(false), night: () => flat(true), cutroom },

  shots: mergeRuns([
    // ---- A. hook: the same alarm, the same Monday
    cut({ id: 'hook', set: 'room', start: 0,
      camera: [{ t: 0, pos: [-0.8, 0.9, -1.95], look: [-0.95, 0.82, -2.95], fov: 50, push: 0.05, arc: 2 },
        { t: 0.45, frames: 16, pos: [0.6, 1.5, 0.6], look: [-1.3, 1.0, -2.4], fov: 58, push: 0.04, arc: -2, ease: 'inOutCubic' }],
      update: P.chain(holdMug(false), P.camFx({ shake: 0.006, hits: [0.05], hitAmp: 0.03 })),
      actors: lena(BED, 90, [{ t: -0.2, pose: ['sitSlump', { headNod: 16 }], expr: 'closed' }, ...P.react('shock', 0.6, { at: [-0.7, 0, -1.9] })]),
    }),
    cut({ id: 'wakes', set: 'room', start: 1.1,
      camera: [{ t: 1.05, pos: [0.4, 1.35, 0.0], look: [-1.1, 1.1, -2.0], fov: 50, push: 0.06, arc: 3 }],
      update: P.chain(holdMug(false), P.camFx({ punch: [[T.monday, 0.06, 0.15]] })),
      actors: lena(BED, 90, [{ t: 1.0, pose: ['sit', { armL: [160, 10, 175, 0], armR: [160, 10, 175, 0] }], expr: 'bored' }, { t: T.same, pose: ['sitSlump', { headNod: 10 }], expr: 'skeptical' }]),
    }),
    cut({ id: 'alarm', set: 'room', start: 3.8,
      camera: [{ t: 3.75, pos: [-0.5, 1.0, -1.95], look: [-0.95, 0.82, -2.95], fov: 48, push: 0.07, arc: -3 }],
      update: P.chain(holdMug(false), P.camFx({ shake: 0.006, hits: [T.alarm], hitAmp: 0.03 })),
    }),
    cut({ id: 'coffee', set: 'room', start: 5.0,
      camera: [{ t: 4.95, pos: [2.6, 1.55, 0.0], look: [2.9, 1.35, -2.9], fov: 50, push: 0.07, arc: 3 }],
      update: P.chain(holdMug(false), P.camFx({ punch: [[T.coffee, 0.06, 0.15]] })),
      actors: lena([2.4, 0, -2.3], 30, [{ t: 4.9, pose: ['holdOut', { headNod: 10 }], expr: 'bored' }]),
    }),
    cut({ id: 'video', set: 'room', start: 6.4,
      camera: [{ t: 6.35, pos: [1.2, 1.55, 0.2], look: [0.45, 1.35, -2.0], fov: 52, push: 0.05, arc: 2 }],
      update: P.chain(holdMug(false), P.camFx({})),
      actors: lena([0.45, 0, -2.2], 8, [{ t: 6.3, pose: 'wave1', expr: 'happy' }, { t: 6.9, pose: 'holdOut' }, { t: 7.5, pose: 'shrug', expr: 'neutral' }], [[6.5, 8.0]]),
    }),
    cut({ id: 'never', set: 'room', start: 8.1,
      camera: [{ t: 8.05, pos: [-0.4, 1.75, 0.6], look: [0.4, 1.9, -2.2], fov: 50, push: 0.06, arc: -2 }],
      update: P.chain(holdMug(false), P.camFx({ punch: [[T.posts, 0.06, 0.15]] })),
      actors: lena([0.45, 0, -2.2], 8, [{ t: 8.0, pose: ['shrug', { headNod: 10 }], expr: 'sad' }]),
    }),
    cut({ id: 'allday', set: 'room', start: 9.15,
      camera: [{ t: 9.1, pos: [1.7, 1.6, -0.7], look: [0.3, 1.75, -2.8], fov: 54, push: 0.05, arc: 2 }],
      update: P.chain(holdMug(false), P.camFx({ punch: [[T.all, 0.06, 0.15]] })),
      actors: lena([-0.05, 0, -2.25], 150, [{ t: 9.0, pose: ['think', {}], expr: 'bored' }, { t: T.takes, pose: ['facepalm'], expr: 'sad' }]),
    }),
    // ---- B. Loop 312
    cut({ id: 'loop', set: 'room', start: 11.85,
      camera: [{ t: 11.8, pos: [-1.4, 1.8, 0.9], look: [-2.1, 1.95, -3.3], fov: 52, push: 0.06, arc: -3 }],
      update: P.chain(holdMug(false), P.camFx({ punch: [[T.loop, 0.08, 0.15], [T.twelve, 0.06, 0.12]], hits: [T.twelve], hitAmp: 0.02 })),
      actors: lena([-1.2, 0, -2.6], 200, [{ t: 11.7, pose: ['point', { headTurn: 0 }], expr: 'skeptical' }]),
    }),
    // ---- C. something new: record, ShifuCut, breakfast
    cut({ id: 'new', set: 'room', start: 14.3,
      camera: [{ t: 14.25, pos: [-0.3, 1.55, 0.6], look: [0.3, 1.75, -2.0], fov: 50, push: 0.07, arc: -2 }],
      update: P.chain(holdMug(false), P.camFx({ punch: [[T.newW, 0.08, 0.15]] })),
      actors: lena([0.3, 0, -2.0], 0, [{ t: 14.2, pose: 'think', expr: 'suspicious' }, { t: T.newW, pose: 'pointUp', expr: 'excited' }]),
    }),
    cut({ id: 'records', set: 'room', start: 16.7,
      camera: [{ t: 16.65, pos: [1.1, 1.45, 0.4], look: [0.45, 1.4, -2.1], fov: 52, push: 0.06, arc: 3 }],
      update: P.chain(holdMug(false), P.camFx({})),
      actors: lena([0.45, 0, -2.2], 8, [{ t: 16.6, pose: 'holdOut', expr: 'happy' }, { t: 17.3, pose: 'point' }], [[16.8, 17.8]]),
    }),
    cut({ id: 'drop', set: 'cutroom', start: 17.8,
      camera: [{ t: 17.75, pos: [-1.3, 2.7, 3.6], look: [-0.3, 2.9, -3], fov: 56, push: 0.04, arc: 2 }],
      update: P.camFx({ punch: [[T.shifu, 0.08, 0.2]] }),
    }),
    cut({ id: 'cutUms', set: 'cutroom', start: 19.7,
      camera: [{ t: 19.65, pos: [0.5, 2.6, 2.05], look: [0, 2.6, -3], fov: 54, push: 0.0, arc: -1 }],
      update: P.camFx({ hits: [T.disappear], hitAmp: 0.05 }),
    }),
    cut({ id: 'breakfast', set: 'room', start: 22.5,
      camera: [{ t: 22.45, pos: [3.0, 1.5, 0.0], look: [2.2, 1.3, -2.6], fov: 52, push: 0.06, arc: -3 }],
      update: P.chain(holdMug(false), P.camFx({ hits: [23.5], hitAmp: 0.02 })),
      actors: lena([1.95, 0, -2.25], 30, [{ t: 22.4, pose: 'holdOut', expr: 'happy' }, { t: 23.0, pose: 'cheer', expr: 'excited' }, { t: 23.5, pose: 'holdOut', expr: 'happy' }]),
    }),
    cut({ id: 'captions', set: 'cutroom', start: 23.95,
      camera: [{ t: 23.9, pos: [-0.7, 2.6, 2.15], look: [0, 2.6, -3], fov: 54, push: 0.0, arc: 1.5 }],
    }),
    cut({ id: 'front', set: 'cutroom', start: 25.25,
      camera: [{ t: 25.2, pos: [0.6, 2.6, 2.2], look: [0, 2.55, -3], fov: 54, push: 0.0, arc: -0.5 }],
      update: P.camFx({ punch: [[T.front, 0.05, 0.2]], hits: [T.front], hitAmp: 0.03 }),
    }),
    cut({ id: 'post', set: 'room', start: 27.0,
      camera: [{ t: 26.95, pos: [1.3, 1.75, 2.0], look: [1.0, 1.85, -1.5], fov: 54, push: 0.03, arc: -1 }],
      update: P.chain(holdMug(true), P.camFx({ punch: [[T.post, 0.08, 0.15]], hits: [T.post], hitAmp: 0.03 })),
      actors: lena([0.35, 0, -1.6], 40, [{ t: 26.9, pose: 'pointFwd', expr: 'happy' }, { t: T.post + 0.1, pose: 'cheer', expr: 'excited' }]),
    }),
    // ---- D. past midnight: Tuesday
    cut({ id: 'midnight', set: 'night', start: 29.2,
      camera: [{ t: 29.15, pos: [-0.75, 0.95, -2.0], look: [-0.95, 0.8, -2.95], fov: 46, push: 0.08, arc: 2 }],
      update: P.chain(holdMug(false), P.camFx({ punch: [[T.midnight, 0.1, 0.15]], hits: [T.midnight], hitAmp: 0.02 })),
    }),
    cut({ id: 'firstTime', set: 'night', start: 31.0,
      camera: [{ t: 30.95, pos: [0.2, 1.4, -0.4], look: [-1.4, 1.2, -2.1], fov: 52, push: 0.05, arc: 3 }],
      update: P.chain(holdMug(false), P.camFx({})),
      actors: lena(BED, 90, [{ t: 30.9, pose: 'sit', expr: 'surprised' }, { t: T.year, pose: ['sit', { armL: [160, 10, 175, 0], armR: [160, 10, 175, 0] }], expr: 'excited' }]),
    }),
    cut({ id: 'tuesday', set: 'night', start: 33.0,
      camera: [{ t: 32.95, pos: [0.6, 1.6, 1.4], look: [-0.4, 1.7, -2.0], fov: 56, push: 0.05, arc: -2 }],
      update: P.chain(holdMug(false), P.camFx({ punch: [[T.tuesday, 0.08, 0.18]], hits: [T.tuesday], hitAmp: 0.03 })),
      actors: lena([-0.3, 0, -1.6], 15, [{ t: 32.9, pose: 'cheer', expr: 'excited' }, { t: 33.6, pose: ['cheer', { dy: 0.05 }] }, { t: 34.0, pose: 'cheer' }]),
    }),
    cut({ id: 'message', set: 'night', start: 34.45,
      camera: [{ t: 34.4, pos: [-0.5, 1.45, -1.3], look: [-0.8, 0.75, -2.85], fov: 50, push: 0.07, arc: -2 }],
      update: P.chain(holdMug(false), P.camFx({ hits: [T.message], hitAmp: 0.02, shake: 0.003 })),
      actors: lena([0.3, 0, -1.9], -60, [{ t: 34.3, pose: 'stand', expr: 'neutral' }, { t: T.message + 0.2, pose: ['point', { headNod: 10 }], expr: 'surprised' }]),
    }),
    cut({ id: 'herself', set: 'night', start: 36.4,
      camera: [{ t: 36.35, pos: [-0.1, 1.65, 0.3], look: [-0.25, 1.75, -2.2], fov: 50, push: 0.04, arc: 1 }],
      update: P.chain(holdMug(false), P.camFx({ zoom: [[36.5, 37.9, 1.3]] })),
      actors: lena([0.35, 0, -1.95], -40, [{ t: 36.3, pose: ['shock', {}], expr: 'worried' }]),
    }),
    // ---- E. A or B
    cut({ id: 'choice', set: 'night', start: 37.9,
      camera: [{ t: 37.85, pos: [-0.2, 1.8, 2.2], look: [-0.2, 1.85, -1.6], fov: 54, push: 0.03, arc: 1 }],
      update: P.chain(holdMug(false), P.camFx({ punch: [[T.a, 0.05, 0.15], [T.b, 0.05, 0.15]] })),
      actors: lena([-0.2, 0, -2.2], 0, [{ t: 37.8, pose: 'think', expr: 'suspicious' }, { t: T.a, pose: 'point', expr: 'happy' }, { t: T.b, pose: ['mirror', 'point'], expr: 'worried' }]),
    }),
    cut({ id: 'end', set: 'night', start: 41.95,
      camera: [{ t: 41.9, pos: [-0.2, 1.8, 2.4], look: [-0.2, 1.85, -1.6], fov: 54, push: 0.04, arc: -1.5 }],
      update: P.chain(holdMug(false), P.camFx({ punch: [[T.aK, 0.05, 0.15], [T.bK, 0.05, 0.15]] })),
      actors: lena([-0.2, 0, -2.2], 0, [{ t: 41.9, pose: 'shrug', expr: 'suspicious' }]),
    }),
  ]),

  fx: [
    fx.flash({ t: 0.02, frames: 3, strength: 0.2, bloom: 0.3, color: '#ffe0e0' }),
    fx.flash({ t: T.disappear, frames: 3, strength: 0.22, bloom: 0.3, color: '#ffd0e8' }),
    fx.flash({ t: T.midnight, frames: 3, strength: 0.22, bloom: 0.3, color: '#d8dcff' }),
    fx.flash({ t: T.tuesday, frames: 3, strength: 0.25, bloom: 0.35, color: '#fff0c8' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.4,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 34.45, gainDb: -6 }, { t: 37.9, gainDb: -2 }] },
    sfx: [
      { t: 0.02, file: 'audio/bell.wav', peakDb: -14 }, { t: 0.5, file: 'audio/bell.wav', peakDb: -18 },
      { t: 0.45, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 0.6, file: 'audio/hit.wav', peakDb: -18 },
      { t: 1.1, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.monday, file: 'audio/fail.wav', peakDb: -22 },
      { t: 3.85, file: 'audio/bell.wav', peakDb: -16 },
      { t: T.coffee, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.video, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.never, file: 'audio/pop.wav', peakDb: -22 }, { t: T.posts, file: 'audio/thud.wav', peakDb: -18 },
      { t: 9.15, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.all, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.loop, file: 'audio/boom.wav', peakDb: -16 }, { t: T.twelve, file: 'audio/click.wav', peakDb: -18 },
      { t: 14.3, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.newW, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.records2, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.drops, file: 'audio/whoosh.wav', peakDb: -16 }, { t: T.shifu, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.ums, file: 'audio/click.wav', peakDb: -22 }, { t: T.restarts, file: 'audio/click.wav', peakDb: -22 },
      { t: T.disappear, file: 'audio/snip.wav', peakDb: -14 }, { t: T.disappear + 0.25, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: 23.0, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.breakfast + 0.3, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 }, { t: T.captions + 0.2, file: 'audio/pop.wav', peakDb: -22 }, { t: T.captions + 0.4, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.best, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.front, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.post, file: 'audio/click.wav', peakDb: -16 }, { t: T.post + 0.05, file: 'audio/ding.wav', peakDb: -16 },
      { t: 29.2, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.midnight, file: 'audio/thud.wav', peakDb: -14 },
      { t: T.year, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.tuesday, file: 'audio/boom.wav', peakDb: -15 }, { t: T.tuesday + 0.05, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.message, file: 'audio/bubble.wav', peakDb: -16 }, { t: T.message + 0.3, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.herself, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.a, file: 'audio/ding.wav', peakDb: -20 }, { t: T.b, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.comment, file: 'audio/swoosh.wav', peakDb: -20 }, { t: T.aK, file: 'audio/pop.wav', peakDb: -18 }, { t: T.bK, file: 'audio/pop.wav', peakDb: -18 },
    ],
  },
});
