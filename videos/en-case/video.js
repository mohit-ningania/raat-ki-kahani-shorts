// en-case: "The blue box" (keyword CASE). Original detective-noir short. English VO, 44.1 s.
// Six hours of interview tapes, a missing necklace, Detective Hale out of time; the partner drops the
// tapes into ShifuCut and goes for coffee; six hours become ninety seconds and the slip
// "I never touched the blue box" lands at the top. Nobody told him the box was blue. Case closed.
// Built on ../_pro/pro.js, follows ../_pro/QUALITY.md (calm text, capped glow, faces clear).
//   node engine/render.mjs videos/en-case --snap 0.3,2,5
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
  six: 0.0, hours: 0.56, interview: 1.28, footage: 1.76, one: 2.88, missing: 3.28, necklace: 3.76,
  and: 4.88, detective: 5.04, hale: 5.6, running: 6.24, out: 6.56, time: 6.8,
  suspect: 8.0, talked: 8.56, talked2: 9.52, um: 10.48, mean: 11.28, like: 11.84, said: 12.24, home: 13.2,
  hoursN: 14.0, nothing: 14.96, partner: 16.4, sighed: 16.8, dropped: 17.68, tape: 18.32, shifu: 18.88, went: 20.0, coffee: 20.32,
  when: 21.36, back: 21.92, fillers: 22.8, silences: 23.52, gone: 24.48, six2: 25.44, become: 26.4, ninety: 26.8, seconds: 27.2,
  right: 28.48, top: 28.96, sentence: 30.24, never: 31.92, said2: 32.48, q1: 33.28, touched: 34.0, blue: 34.48, box: 34.8,
  nobody: 35.84, told: 36.48, box2: 37.2, blue2: 37.68, case: 38.56, closed: 38.88, your: 39.84, best: 40.08, hiding: 40.88, footage2: 41.6,
  comment: 42.72, key: 43.28, end: 44.08,
};

const AMBER = '#ffb347', BLUE = '#3a8cff', TEAL = '#2fb8b0', RED = '#e5303f', CREAM = '#efe4cc', INKC = '#141428', YEL = '#ffd23f', NAVY = '#101828';

// ---------------------------------------------------------------- 2D drawings
function card(w, h, bg, fg, label, { at = [0, 0, 0], sub, rim = '#e6e0d2', order = 4, rot } = {}) {
  if (fg === '#ffffff') fg = '#ececf2';
  return sign(w, h, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, H * 0.16); g.fillStyle = rim; g.fill();
    rr(g, 18, 18, W - 36, H - 36, H * 0.13); g.fillStyle = bg; g.fill();
    if (sub) { txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.4, W * 0.84), fg); txt(g, sub, W / 2, H * 0.76, fit(g, sub, H * 0.2, W * 0.8), fg); }
    else txt(g, label, W / 2, H / 2 + 4, fit(g, label, H * 0.55, W * 0.84), fg);
  }, { px: Math.max(240, 120 / h), at, order, rot });
}
function bubble(w, h, label, { bg = '#e8e4dc', fg = INKC, tail = 0.3 } = {}) {
  return sign(w, h, (g, W, H) => {
    g.fillStyle = bg; g.strokeStyle = INKC; g.lineWidth = 10; g.lineJoin = 'round';
    rr(g, 8, 8, W - 16, H * 0.74, H * 0.3); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(W * tail, H * 0.74); g.lineTo(W * tail - 10, H - 8); g.lineTo(W * tail + 34, H * 0.74 - 2); g.closePath(); g.fill(); g.stroke();
    g.fillRect(W * tail - 4, H * 0.74 - 14, 46, 16);
    txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.42, W * 0.82), fg);
  }, { px: 400, order: 6 });
}
// grainy CCTV-style frame of the suspect at the table (TV, raw clip)
function drawFootage(g, w, h, { stamp = '' } = {}) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3838'); gr.addColorStop(1, '#141c1c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const lg = g.createRadialGradient(w / 2, h * 0.25, 0, w / 2, h * 0.25, w * 0.6); lg.addColorStop(0, 'rgba(255,200,120,0.35)'); lg.addColorStop(1, 'rgba(255,200,120,0)'); g.fillStyle = lg; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5a4a3a'; g.fillRect(w * 0.12, h * 0.66, w * 0.76, h * 0.08);
  g.fillStyle = '#d8d2c6'; g.strokeStyle = '#0a0a0a'; g.lineWidth = Math.max(4, w * 0.012);
  rr(g, w * 0.36, h * 0.44, w * 0.28, h * 0.24, w * 0.08); g.fill(); g.stroke();
  g.beginPath(); g.arc(w / 2, h * 0.36, w * 0.12, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#4a3020'; g.beginPath(); g.arc(w / 2, h * 0.34, w * 0.122, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = '#0a0a0a'; for (const s of [-1, 1]) { g.beginPath(); g.arc(w / 2 + s * w * 0.04, h * 0.37, w * 0.012, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,255,255,0.05)'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 3);
  if (stamp) txt(g, stamp, w * 0.06, h * 0.08, h * 0.05, '#e8e4dc', { align: 'left' });
}
function drawNecklace(g, cx, cy, R) {
  g.strokeStyle = '#e8c068'; g.lineWidth = Math.max(5, R * 0.08); g.beginPath(); g.arc(cx, cy - R * 0.3, R, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
  g.fillStyle = '#d8324a'; g.strokeStyle = '#e8c068'; g.lineWidth = Math.max(4, R * 0.06);
  g.beginPath(); g.moveTo(cx, cy + R * 0.5); g.lineTo(cx - R * 0.25, cy + R * 0.75); g.lineTo(cx, cy + R * 1.05); g.lineTo(cx + R * 0.25, cy + R * 0.75); g.closePath(); g.fill(); g.stroke();
}

// ---------------------------------------------------------------- Hale's fedora (worn from shot.update)
const GEAR = {};
function fedora() {
  const g = new THREE.Group(); const m = toon('#3a3026'), band = toon('#1a1410');
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.025, 36), m); brim.position.y = 0.17; g.add(brim);
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.245, 0.2, 32), m); crown.position.y = 0.28; g.add(crown);
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.248, 0.248, 0.05, 32), band); b.position.y = 0.21; g.add(b);
  const dent = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, 0.3), band); dent.position.y = 0.38; g.add(dent);
  g.rotation.x = -0.12; P.ink(g, 0.012);
  return g;
}
const MUG = {};
function mug() { const g = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 16), toon('#e8e4dc')); g.add(c); const h = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.012, 6, 12), toon('#e8e4dc')); h.position.x = 0.07; g.add(h); g.position.y = 0.05; return g; }
const hat = (ctx) => { if (ctx.cast.hale) P.wear(ctx.cast.hale, 'head', GEAR.f ??= fedora()); };
const coffee = (ctx) => { if (ctx.cast.partner) { P.wear(ctx.cast.partner, 'R', MUG.m ??= mug()); MUG.m.visible = ctx.t > 21.0; } };

// ---------------------------------------------------------------- SET: precinct office at night (rain)
function office() {
  const set = new Set3D({
    background: '#0b1020', fog: { color: '#121a2c', density: 0.03 },
    grade: { vignette: 0.42, vignetteColor: '#03050c', saturation: 0.92, contrast: 1.06 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#f2eee6',
  });
  set.add(world.room({ w: 8, h: 3.6, d: 7, wall: { map: world.drawnTexture(256, 256, (g, w, h) => { g.fillStyle = '#26343e'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c3c48'; for (let x = 0; x < w; x += 64) g.fillRect(x, 0, 28, h); g.fillStyle = '#1c262e'; g.fillRect(0, h * 0.62, w, 10); }), tile: 1.6 }, floor: { map: world.plankTexture({ base: '#3a2a20', planks: 5 }), tile: 2.2 }, ceiling: { color: '#161c26' }, open: ['front'] }));
  // rainy window, city outside
  const win = new THREE.Group(); win.position.set(-1.8, 2.0, -3.44); set.add(win);
  win.add(sign(2.0, 1.5, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0e1838'); gr.addColorStop(1, '#2a3a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = mulberry32(8); for (let i = 0; i < 9; i++) { const bw = w * (0.08 + r() * 0.1), bh = h * (0.3 + r() * 0.5), x = r() * w; g.fillStyle = '#0a1024'; g.fillRect(x, h - bh, bw, bh); g.fillStyle = '#ffcf7a'; for (let k = 0; k < 6; k++) if (r() > 0.4) g.fillRect(x + bw * (0.2 + 0.5 * r()), h - bh + bh * r() * 0.9, 8, 10); }
  }, { px: 200, at: [0, 0, 0.02], order: 1 }));
  for (const [sx, sy, px, py] of [[2.1, 0.1, 0, 0.78], [2.1, 0.1, 0, -0.78], [0.1, 1.6, -1.03, 0], [0.1, 1.6, 1.03, 0], [0.06, 1.5, 0, 0], [2.0, 0.06, 0, 0]]) win.add(world.box({ size: [sx, sy, 0.08], at: [px, py, 0.06], color: '#4a3a2a' }));
  const rain = P.rain({ center: [-1.8, 2.0, -3.3], size: [1.9, 1.5, 0.1], count: 160, speed: 6, len: 0.16, tilt: 0.12, color: '#9fc8ff', intensity: 0.7, seed: 5 }); set.add(rain);
  set.add(halo('#6a8ad8', 1.2, 0.25, [-1.8, 2.0, -3.3]));
  // evidence board
  const board = new THREE.Group(); board.position.set(1.6, 1.95, -3.43); set.add(board);
  board.add(sign(2.2, 1.5, (g, w, h) => {
    g.fillStyle = '#8a6a44'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(0,0,0,0.12)'; const r = mulberry32(3); for (let i = 0; i < 400; i++) g.fillRect(r() * w, r() * h, 4, 4);
    g.lineWidth = 16; g.strokeStyle = '#4a3420'; g.strokeRect(8, 8, w - 16, h - 16);
    const pins = [[0.18, 0.28], [0.5, 0.22], [0.82, 0.3], [0.25, 0.72], [0.78, 0.74]];
    g.strokeStyle = '#c42030'; g.lineWidth = 6; g.beginPath(); pins.forEach(([x, y], i) => (i ? g.lineTo(x * w, y * h) : g.moveTo(x * w, y * h))); g.lineTo(pins[0][0] * w, pins[0][1] * h); g.stroke();
    pins.forEach(([x, y], i) => { if (i === 1) return; g.fillStyle = '#e8e4dc'; g.fillRect(x * w - 48, y * h - 34, 96, 72); g.fillStyle = '#5a6670'; g.fillRect(x * w - 40, y * h - 26, 80, 50); g.fillStyle = '#c42030'; g.beginPath(); g.arc(x * w, y * h - 34, 7, 0, 7); g.fill(); });
  }, { px: 220, at: [0, 0, 0.02], order: 2 }));
  const photo = sign(0.62, 0.72, (g, w, h) => { g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a2a34'; g.fillRect(w * 0.08, h * 0.06, w * 0.84, h * 0.66); drawNecklace(g, w / 2, h * 0.3, w * 0.24); txt(g, 'NECKLACE', w / 2, h * 0.84, fit(g, 'NECKLACE', h * 0.12, w * 0.8), INKC); }, { px: 300, order: 3 });
  photo.position.set(0.0, 0.3, 0.05); board.add(photo);
  const missing = card(0.9, 0.3, RED, '#ffffff', 'MISSING', { order: 5 }); missing.position.set(0.05, 0.02, 0.1); board.add(missing);
  // case file on the board (the reveal)
  const file = sign(0.8, 0.62, (g, w, h) => { g.fillStyle = '#f2ecdc'; g.fillRect(0, 0, w, h); txt(g, 'CASE FILE', w / 2, h * 0.14, h * 0.11, INKC); g.fillStyle = '#c8c0b0'; for (let k = 0; k < 2; k++) g.fillRect(w * 0.1, h * (0.3 + k * 0.12), w * 0.8, h * 0.05); txt(g, 'BOX COLOUR:', w * 0.1, h * 0.62, h * 0.09, INKC, { align: 'left' }); rr(g, w * 0.1, h * 0.72, w * 0.8, h * 0.18, 10); g.fillStyle = '#1a1a22'; g.fill(); txt(g, 'NOT RELEASED', w / 2, h * 0.81, fit(g, 'NOT RELEASED', h * 0.11, w * 0.74), '#ececf2'); }, { px: 400, order: 4 });
  file.position.set(-0.6, -0.36, 0.06); board.add(file);
  const stamp = sign(1.25, 0.42, (g, w, h) => { g.save(); g.translate(w / 2, h / 2); g.rotate(-0.12); g.strokeStyle = RED; g.lineWidth = 16; rr(g, -w * 0.45, -h * 0.38, w * 0.9, h * 0.76, 16); g.stroke(); txt(g, 'CASE CLOSED', 0, 4, fit(g, 'CASE CLOSED', h * 0.5, w * 0.8), RED); g.restore(); }, { px: 300, order: 7 });
  set.add(stamp);
  // clock
  const clock = new THREE.Group(); clock.position.set(-0.05, 2.75, -3.43); set.add(clock);
  clock.add(sign(0.62, 0.62, (g, w, h) => { g.fillStyle = '#efe8d8'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#2a2018'; g.stroke(); g.fillStyle = '#2a2018'; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.arc(w / 2 + Math.cos(a) * w * 0.36, h / 2 + Math.sin(a) * w * 0.36, 7, 0, 7); g.fill(); } }, { px: 260, at: [0, 0, 0.03], order: 2 }));
  const hourG = new THREE.Group(), minG = new THREE.Group(); hourG.position.z = 0.05; minG.position.z = 0.06; clock.add(hourG); clock.add(minG);
  const hh = world.box({ size: [0.03, 0.15, 0.01], at: [0, 0.065, 0], color: '#2a2018' }); hourG.add(hh);
  const mh = world.box({ size: [0.022, 0.23, 0.01], at: [0, 0.1, 0], color: RED }); minG.add(mh);
  // Hale's desk: lamp, tape tower; partner's desk with laptop
  set.add(world.box({ size: [1.8, 0.07, 0.85], at: [0, 0.76, -1.75], color: '#4a3020' }));
  set.add(world.box({ size: [1.8, 0.7, 0.06], at: [0, 0.38, -1.35], color: '#3a2418' }));
  set.add(world.box({ size: [0.5, 0.42, 0.5], at: [0, 0.21, -2.35], color: '#2a1c14' }));
  set.add(world.box({ size: [0.5, 0.6, 0.08], at: [0, 0.7, -2.6], color: '#2a1c14' }));
  const lampShade = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.17, 0.12, 16, 1, true), toon('#1f6a4a')); lampShade.material.side = THREE.DoubleSide; lampShade.position.set(-0.6, 1.15, -1.85); set.add(lampShade);
  set.add(world.box({ size: [0.03, 0.36, 0.03], at: [-0.6, 0.97, -1.85], color: '#c8a050' }));
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 12, 8), neon('#ffd890', 1.1)); bulb.position.set(-0.6, 1.1, -1.85); set.add(bulb);
  set.add(halo(AMBER, 0.8, 0.4, [-0.6, 1.05, -1.85]));
  const TOWER = [0.55, 0.8, -1.75];
  const tapeTex = world.drawnTexture(160, 64, (g, w, h) => { g.fillStyle = '#18181e'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe8d8'; g.fillRect(w * 0.12, h * 0.2, w * 0.76, h * 0.6); g.fillStyle = '#7a7266'; g.fillRect(w * 0.18, h * 0.42, w * 0.5, 6); });
  const tapeMat = [toon('#18181e'), toon('#18181e'), toon('#18181e'), toon('#18181e'), world.toon({ map: tapeTex }), toon('#18181e')];
  const tapes = Array.from({ length: 16 }, (_, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.24), tapeMat); m.position.set(TOWER[0] + (i % 2 ? 0.02 : -0.02), TOWER[1] + 0.05 + i * 0.105, TOWER[2]); m.rotation.y = (i % 3 - 1) * 0.08; m.castShadow = true; set.add(m); return m; });
  const hours6 = card(1.25, 0.44, CREAM, INKC, '6 HOURS', { rim: INKC });
  set.add(hours6);
  // CRT TV on a cart (the footage)
  const tv = new THREE.Group(); tv.position.set(-2.4, 0, -2.3); tv.rotation.y = 0.45; set.add(tv);
  tv.add(world.box({ size: [0.9, 0.7, 0.6], at: [0, 0.35, 0], color: '#2a2a30' }));
  tv.add(world.box({ size: [0.95, 0.75, 0.7], at: [0, 1.08, 0], color: '#3a3a40' }));
  tv.add(sign(0.74, 0.56, (g, w, h) => drawFootage(g, w, h, { stamp: 'TAPE 6  05:59:12' }), { px: 500, at: [0, 1.1, 0.36], glowI: 0.55, order: 2 }));
  // partner's desk + laptop (right), coffee machine (far right)
  set.add(world.box({ size: [1.3, 0.07, 0.75], at: [2.4, 0.76, -1.6], color: '#4a3020' }));
  set.add(world.box({ size: [1.3, 0.7, 0.06], at: [2.4, 0.38, -1.25], color: '#3a2418' }));
  set.add(world.box({ size: [0.5, 0.03, 0.34], at: [2.4, 0.8, -1.65], color: '#8a8a96' }));
  const lid = new THREE.Group(); lid.position.set(2.4, 0.8, -1.82); lid.rotation.x = -0.25; set.add(lid);
  lid.add(world.box({ size: [0.5, 0.34, 0.02], at: [0, 0.17, 0], color: '#8a8a96' }));
  // laptop mirrors the ShifuCut app (export done) in a window
  const lapScr = sign(0.46, 0.3, (g, w, h) => {
    g.fillStyle = '#0e0e13'; g.fillRect(0, 0, w, h);
    const off = document.createElement('canvas'); off.width = 720; off.height = 1560;
    A.drawScreen(off.getContext('2d'), 720, 1560, 'export', 1, { title: 'Interview tapes', preview: tapePreview, length: 90, doneText: 'Done' });
    const sw = h * 720 / 1560; g.drawImage(off, (w - sw) / 2, 0, sw, h);
  }, { px: 900, at: [0, 0.17, 0.015], order: 3 });
  lid.add(lapScr);
  const doneCard = card(0.8, 0.32, TEAL, INKC, 'DONE', { at: [2.6, 1.32, -1.6] }); set.add(doneCard);
  const machine = new THREE.Group(); machine.position.set(3.5, 0, -2.2); set.add(machine);
  machine.add(world.box({ size: [0.7, 0.9, 0.5], at: [0, 0.45, 0], color: '#2a2018' }));
  machine.add(world.box({ size: [0.5, 0.6, 0.45], at: [0, 1.2, 0], color: '#8a8a96' }));
  const steam = P.embers({ center: [3.5, 1.55, -2.05], size: [0.15, 0.05, 0.1], count: 18, rise: 0.4, life: 1.6, color: '#c8c8d0', intensity: 0.6, mote: 0.12, seed: 3 }); set.add(steam);
  const sigh = card(0.7, 0.3, '#c8c8d0', INKC, 'SIGH', { rim: INKC }); set.add(sigh);
  // end: one golden tape + COMMENT CASE
  const goldTape = new THREE.Group(); set.add(goldTape);
  goldTape.add(new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.11, 0.26), toon('#e8a21a')));
  goldTape.add(halo(YEL, 0.9, 0.5, [0, 0, -0.15]));
  const hide = card(1.6, 0.54, YEL, INKC, 'YOUR BEST LINE', { sub: 'IS IN THERE TOO', rim: INKC }); set.add(hide);
  const endCard = sign(2.1, 1.35, (g, w, h) => { g.fillStyle = '#f2ecdc'; rr(g, 8, 8, w - 16, h - 16, 30); g.fill(); g.fillStyle = '#d8ccb0'; rr(g, 8, 8, w * 0.4, h * 0.16, 20); g.fill(); txt(g, 'COMMENT', w / 2, h * 0.32, h * 0.15, INKC); }, { px: 260, order: 5 });
  const caseWord = sign(1.7, 0.6, (g, w, h) => { g.save(); g.translate(w / 2, h / 2); g.rotate(-0.06); g.fillStyle = RED; rr(g, -w * 0.46, -h * 0.4, w * 0.92, h * 0.8, 18); g.fill(); txt(g, 'CASE', 0, 4, h * 0.6, '#f2ecdc', { stroke: INKC, sw: 12 }); g.restore(); }, { px: 300, order: 6 });
  set.add(endCard); set.add(caseWord);
  set.add(P.confetti({ at: [0, 3.2, -0.6], t0: T.key + 0.05, count: 120, speed: 4, gravity: 3, life: 1.0, colors: [RED, YEL, CREAM, BLUE], seed: 7 }));
  set.add(fx.burst({ at: [1.6, 1.6, -3.2], t0: T.case, count: 40, speed: 2.6, gravity: 4, life: 0.6, color: '#ff8090', mote: 0.025, intensity: 1.3, dir: [0, 0.3, 1], cone: 1.2, seed: 11 }));
  // light
  set.add(world.ambient({ sky: '#8a9ac8', ground: '#2a2028', intensity: 0.45 }));
  set.add(world.spot({ from: [-0.6, 2.2, -1.0], to: [0, 0.8, -1.8], color: '#ffd8a0', intensity: 0.45, angle: 60, penumbra: 0.7, mapSize: 1024 }));
  set.add(world.sun({ from: [-3, 5, 4], to: [0, 0, -2], color: '#b8c8ff', intensity: 0.28, area: 10, mapSize: 1024 }));
  set.add(fx.dust({ center: [0, 1.6, -1.6], size: [5, 2.4, 3], count: 30, color: '#ffe8c8', mote: 0.022, intensity: 0.9 }));

  set.onUpdate((t) => {
    tapes.forEach((m, i) => { const base = TOWER[1] + 0.05 + i * 0.105; const u = t < 2.9 ? E.outBack(seg(t, -0.5 + i * 0.05, -0.2 + i * 0.05), 1.8) : 1; m.position.y = base + (1 - u) * 1.2; m.visible = t < 17.0 || t > 39.5; });
    setS(hours6, t < 1.7 ? pop(t, T.hours - 0.05, 0.3, 3) : 0); hours6.position.set(TOWER[0] - 0.05, 2.45, -1.6); hours6.rotation.z = -0.05;
    setS(missing, t > 2.8 && t < 4.9 ? pop(t, T.missing, 0.26, 3) : 0); missing.rotation.z = -0.08;
    // clock: hands spin while he runs out of time, ordinary otherwise
    const spin = t > 6.0 && t < 7.7 ? (t - 6.0) * 10 : t > 13.9 && t < 15.9 ? (t - 13.9) * 6 : 0;
    minG.rotation.z = -(t * 0.1 + spin * 6.28); hourG.rotation.z = -(1.2 + t * 0.008 + spin * 0.52);
    setS(sigh, t > 16.6 && t < 17.6 ? pop(t, T.sighed, 0.3) : 0); sigh.position.set(2.0, 1.95 + (t - 16.8) * 0.1, -1.7);
    lapScr.visible = t > 21.2; setS(doneCard, t > 21.3 && t < 22.6 ? pop(t, T.back, 0.3) : 0);
    steam.object.visible = t > 19.5 && t < 21.4;
    setS(stamp, t > 38.3 && t < 39.8 ? pop(t, T.case - 0.02, 0.22, 3) : 0); stamp.position.set(1.6, 2.2, -3.25);
    setS(goldTape, t > 39.7 && t < 42.6 ? pop(t, T.best, 0.3) : 0); goldTape.position.set(TOWER[0], TOWER[1] + 0.05 + 16 * 0.105 + 0.25 + bob(t, 0.03, 0.8), TOWER[2] + 0.2); goldTape.rotation.y = t * 1.2;
    setS(hide, t > 39.7 && t < 42.6 ? pop(t, T.hiding, 0.3) : 0); hide.position.set(0.15, 2.8, -1.4);
    setS(endCard, t > 42.6 ? pop(t, T.comment - 0.05, 0.3) : 0); endCard.position.set(0.15, 2.85, -1.2);
    setS(caseWord, t > 42.6 ? pop(t, T.key, 0.26, 3) : 0); caseWord.position.set(0.15, 2.65, -1.15);
  });
  return set;
}

// ---------------------------------------------------------------- SET: interrogation room
function interro() {
  const set = new Set3D({
    background: '#0a0e12', fog: { color: '#10161a', density: 0.04 },
    grade: { vignette: 0.48, vignetteColor: '#020304', saturation: 0.9, contrast: 1.08 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#f4ecdc',
  });
  set.add(world.room({ w: 5.4, h: 3.2, d: 5.4, wall: { map: world.brickTexture({ base: '#3a4644', cols: 3, rows: 6, line: 6 }), tile: 1.8 }, floor: { map: world.tileTexture({ base: '#2e3434', n: 4 }), tile: 2 }, ceiling: { color: '#141a1a' }, open: ['front'] }));
  // high rainy window
  const win = new THREE.Group(); win.position.set(0.9, 2.45, -2.64); set.add(win);
  win.add(sign(1.2, 0.6, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16224a'); gr.addColorStop(1, '#3a4a7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }, { px: 200, at: [0, 0, 0.02], order: 1 }));
  for (let k = -2; k <= 2; k++) win.add(world.box({ size: [0.035, 0.6, 0.04], at: [k * 0.24, 0, 0.06], color: '#20262a' }));
  win.add(world.box({ size: [1.3, 0.06, 0.1], at: [0, -0.33, 0.05], color: '#20262a' }));
  set.add(P.rain({ center: [0.9, 2.45, -2.55], size: [1.15, 0.6, 0.05], count: 60, speed: 5, len: 0.12, tilt: 0.1, color: '#9fc8ff', intensity: 0.6, seed: 9 }));
  // one-way mirror (left wall)
  const mirror = world.quad({ size: [2.2, 1.2], at: [-2.66, 1.7, -0.4], rot: [0, Math.PI / 2, 0], material: world.flat({ color: '#1a2228' }) }); set.add(mirror);
  // table + chairs + tape recorder
  set.add(world.box({ size: [1.7, 0.07, 1.0], at: [0, 0.76, 0], color: '#5a5048' }));
  for (const [x, z] of [[-0.78, -0.42], [0.78, -0.42], [-0.78, 0.42], [0.78, 0.42]]) set.add(world.box({ size: [0.06, 0.74, 0.06], at: [x, 0.37, z], color: '#2a2a2a' }));
  for (const z of [-0.85, 0.85]) { set.add(world.box({ size: [0.5, 0.06, 0.5], at: [0, 0.42, z], color: '#3a3a3a' })); for (const [x, dz] of [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]]) set.add(world.box({ size: [0.04, 0.42, 0.04], at: [x, 0.21, z + dz], color: '#2a2a2a' })); }
  set.add(world.box({ size: [0.5, 0.6, 0.06], at: [0, 0.72, -1.1], color: '#3a3a3a' }));
  const rec = new THREE.Group(); rec.position.set(-0.5, 0.84, 0.05); set.add(rec);
  rec.add(world.box({ size: [0.42, 0.12, 0.26], color: '#20262a' }));
  for (const x of [-0.1, 0.1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.02, 16), toon('#e8e4dc')); r.position.set(x, 0.07, 0); rec.add(r); }
  const recDot = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), neon(RED, 1.0)); recDot.position.set(0.17, 0.07, 0.1); rec.add(recDot);
  // hanging lamp
  set.add(world.box({ size: [0.02, 0.5, 0.02], at: [0, 2.95, 0], color: '#1a1a1a' }));
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.25, 24, 1, true), toon('#2a3a30')); shade.material.side = THREE.DoubleSide; shade.position.set(0, 2.6, 0); set.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), neon('#ffd890', 1.0)); bulb.position.set(0, 2.5, 0); set.add(bulb);
  set.add(fx.lightCone({ at: [0, 2.5, 0], dir: [0, -1, 0], length: 2.4, radius: 1.3, color: '#ffcf8a', opacity: 0.16, intensity: 1 }));
  set.add(fx.dust({ center: [0, 1.6, 0], size: [2, 1.8, 2], count: 40, color: '#ffe0b0', mote: 0.02, intensity: 1.0 }));
  // filler bubbles over the suspect
  const B = [['UM,', T.um, [-0.4, 1.45, -0.75]], ['I MEAN,', T.mean, [0.27, 1.6, -0.8]], ['LIKE I SAID,', T.like, [-0.3, 1.85, -0.85]], ['I WAS HOME.', T.home, [0.0, 1.72, -0.6]]];
  const bubbles = B.map(([s, t0, at], i) => { const q = bubble(s.length > 6 ? 0.74 : 0.5, 0.32, s, i === 3 ? { bg: '#e4e0d6', tail: 0.6 } : { bg: '#c8c4bc' }); set.add(q); return { q, t0, at }; });
  const blah = ['BLAH', 'BLAH', 'BLAH'].map((s, i) => { const q = bubble(0.6, 0.32, s, { bg: '#d8d2c8' }); set.add(q); return q; });
  const zzz = card(0.8, 0.34, '#c8c8d0', INKC, 'ZZZ...', { rim: INKC }); set.add(zzz);
  const nothing = card(1.5, 0.44, CREAM, INKC, 'HOURS OF NOTHING', { rim: INKC }); set.add(nothing);
  set.add(world.ambient({ sky: '#8a9aa8', ground: '#1a1a1a', intensity: 0.4 }));
  set.add(world.spot({ from: [0, 2.5, 0], to: [0, 0, 0], color: '#ffd8a0', intensity: 0.55, angle: 55, penumbra: 0.6, mapSize: 1024 }));
  set.onUpdate((t) => {
    recDot.visible = Math.floor(t * 2) % 2 === 0;
    const sw = Math.sin(t * 1.3) * 0.06; shade.rotation.z = sw; bulb.position.x = -Math.sin(sw) * 0.1;
    bubbles.forEach(({ q, t0, at }, i) => { setS(q, t > 10.3 && t < (i === 3 ? 13.95 : 12.85) ? pop(t, t0 - 0.03, 0.26, 2.6) : 0); q.position.set(at[0], at[1] + bob(t, 0.02, 0.7, i * 0.3), at[2]); q.rotation.z = bob(t, 0.04, 0.9, i * 0.5); });
    blah.forEach((q, i) => { const t0 = [T.talked, 9.0, T.talked2][i]; setS(q, t > 7.6 && t < 10.3 ? pop(t, t0, 0.25) : 0); q.position.set([-0.45, 0.45, -0.05][i], 1.75 + i * 0.22, -0.8); q.rotation.z = (i - 1) * 0.1; });
    setS(zzz, t > 14.4 && t < 15.95 ? pop(t, 14.5, 0.3) : 0); zzz.position.set(-0.35, 1.75 + (t - 14.5) * 0.1, 0.9);
    setS(nothing, t > 13.95 && t < 15.95 ? pop(t, T.hoursN, 0.3) : 0); nothing.position.set(0.3, 2.15, -0.5);
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut space (the magic moment: the real app on a phone, BRIEF_APP.md)
const PH = [0, 3.7, -3];   // app phone (w 1.5: screen 1.5 x 3.12)
// the editor holds its "fillers gone" state while 6 h -> 90 s plays, then the slip flies to the top on "top"
const HOLD_A = 24.54, HOLD_B = 28.6;
const appTime = (t) => (t < HOLD_A ? t : t < HOLD_B ? HOLD_A : t - (HOLD_B - HOLD_A));
const SLIP = ['I', 'never', 'touched', 'the', 'blue', 'box'];
const tapePreview = (g, x, y, w, h) => { g.save(); rr(g, x, y, w, h, 6); g.clip(); g.translate(x, y); drawFootage(g, w, h, { stamp: 'TAPE 4' }); g.restore(); };
function cutroom() {
  const set = new Set3D({
    background: '#070b14', fog: { color: '#0c1422', density: 0.025 },
    grade: { vignette: 0.38, vignetteColor: '#020409', saturation: 1.05 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#eef2ff',
  });
  const grid = new THREE.GridHelper(120, 60, new THREE.Color(TEAL).multiplyScalar(0.6), new THREE.Color('#1a2a3a')); set.add(grid);
  set.add(P.rain({ center: [0, 6, -12], size: [30, 12, 10], count: 500, speed: 8, len: 0.4, tilt: 0.1, color: '#6a8ab8', intensity: 0.5, seed: 12 }));
  const ph = A.appPhone({ w: 1.5, at: PH, opts: { name: 'Hale', title: 'Interview tapes', preview: tapePreview, length: 90, rawLength: 21600 }, script: [
    { t: 17.7, screen: 'home', dur: 1.5, opts: { greeting: 'Good evening', count: 6, saved: '5 h 58 m' } },
    { t: 22.5, screen: 'editor', dur: 3.4, opts: { hook: 'NEVER TOUCHED THE BLUE BOX', fillers: ['um', 'uh', 'like', 'um'], words: SLIP, cuts: 214 } },
    { t: 30.2 - (HOLD_B - HOLD_A), screen: 'captions', dur: 2.8, opts: { words: SLIP, preview: (g, x, y, w, h) => { tapePreview(g, x, y, w, h); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(x, y, w, h); } } },
  ] });
  set.add(ph.group);
  // falling tapes (dropped into the phone)
  const tapeTex = world.drawnTexture(200, 80, (g, w, h) => { g.fillStyle = '#18181e'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe8d8'; g.fillRect(w * 0.1, h * 0.2, w * 0.8, h * 0.6); txt(g, 'TAPE', w / 2, h / 2 + 2, h * 0.4, INKC); });
  const flying = Array.from({ length: 10 }, () => { const q = world.quad({ size: [0.8, 0.32], material: world.flat({ map: tapeTex, transparent: true, side: THREE.DoubleSide }) }); q.renderOrder = 5; set.add(q); return q; });
  set.add(fx.burst({ at: [PH[0], PH[1], PH[2] + 0.3], t0: T.shifu, count: 40, speed: 2.6, gravity: 2, life: 0.8, color: '#a8f0e8', mote: 0.05, intensity: 1.2, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // 3D snip flourish: red + grey chunks fly off both sides of the timeline
  [-1, 1].forEach((s, k) => set.add(fx.burst({ at: [PH[0] + s * 0.7, PH[1] - 0.7, PH[2] + 0.2], t0: T.gone + k * 0.05, count: 30, speed: 2.4, gravity: 4, life: 0.8, color: k ? '#c8c8d8' : '#ff5470', mote: 0.045, intensity: 1.0, dir: [s, 0.5, 0.6], cone: 0.7, seed: 60 + k })));
  set.add(fx.burst({ at: [PH[0] - 0.6, PH[1] - 0.7, PH[2] + 0.2], t0: T.top + 0.05, count: 30, speed: 2.2, gravity: 2, life: 0.8, color: '#ffe0a0', mote: 0.045, intensity: 1.0, dir: [-1, 0.4, 0.6], cone: 0.9, seed: 22 }));
  // timer: 6:00:00 -> 1:30 (over the preview window)
  const tSix = card(1.7, 0.5, CREAM, INKC, '6:00:00', { rim: INKC, order: 6 });
  const tNinety = card(1.7, 0.5, TEAL, INKC, '1:30', { rim: '#ececf2', order: 6 });
  const strike = sign(1.6, 0.07, (g, w, h) => { g.fillStyle = RED; g.fillRect(0, 0, w, h); }, { px: 120, order: 7 }); set.add(tSix); set.add(tNinety); set.add(strike);
  // the slip: quote card
  const quote = new THREE.Group(); quote.position.set(0, 4.05, -1.3); set.add(quote);
  quote.add(sign(3.3, 1.7, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, 40); g.fillStyle = '#f2ecdc'; g.fill(); rr(g, 24, 24, w - 48, h - 48, 30); g.fillStyle = '#10161e'; g.fill(); txt(g, 'SUSPECT, TAPE 4', w / 2, h * 0.17, h * 0.08, '#9aa4b0'); }, { px: 220, order: 5 }));

  const ql1 = sign(2.9, 0.48, (g, w, h) => txt(g, 'I NEVER TOUCHED', w / 2, h / 2 + 2, fit(g, 'I NEVER TOUCHED', h * 0.72, w * 0.95), '#ececf2'), { px: 300, order: 6 });
  const ql2 = sign(2.9, 0.56, (g, w, h) => { const fs = h * 0.6; g.font = `900 ${fs}px ${P.FONT}`; const a = 'THE ', b = 'BLUE', c = ' BOX.'; const wa = g.measureText(a).width, wb = g.measureText(b).width, wc = g.measureText(c).width; let x = (w - wa - wb - wc) / 2; txt(g, a, x, h / 2 + 2, fs, '#ececf2', { align: 'left' }); x += wa; txt(g, b, x, h / 2 + 2, fs, '#5aa8ff', { align: 'left' }); x += wb; txt(g, c, x, h / 2 + 2, fs, '#ececf2', { align: 'left' }); }, { px: 300, order: 6 });
  ql1.position.set(0, 0.12, 0.03); ql2.position.set(0, -0.42, 0.03); quote.add(ql1); quote.add(ql2);
  set.add(world.ambient({ sky: '#b8c8e8', ground: '#1a2030', intensity: 0.7 }));
  set.add(world.sun({ from: [2, 7, 6], to: [0, 2, -3], color: '#dfe6ff', intensity: 0.28, area: 8, mapSize: 1024 }));

  set.onUpdate((t) => {
    grid.position.z = (t * 2) % 2;
    ph.tick(appTime(t));
    setS(ph.group, t < 17.6 || t > 33.1 ? 0 : E.outBack(seg(t, 17.6, 17.95), 1.4));
    ph.group.position.set(PH[0], PH[1] + bob(t, 0.015, 0.45), PH[2]); ph.group.rotation.set(0, Math.sin(t * 0.7) * 0.03, bob(t, 0.008, 0.4));
    flying.forEach((q, i) => {
      const t0 = T.dropped + i * 0.1, a = t - t0; q.visible = a > 0 && t < T.shifu + 0.05;
      if (!q.visible) return; const r = mulberry32(40 + i); const u = clamp01(a / (T.shifu - t0 + 0.01));
      q.position.set(lerp((r() - 0.5) * 3.0, PH[0], E.inCubic(u)), lerp(6.4 + r() * 0.8, PH[1], E.inCubic(u)), lerp(-1.5, PH[2] + 0.15, u)); q.rotation.set(0, 0, (r() - 0.5) * 1.6 * (1 - u)); q.scale.setScalar(1 - 0.7 * u);
    });
    setS(tSix, t > 25.3 && t < 28.2 ? pop(t, T.six2, 0.3) : 0); tSix.position.set(0, 4.3, PH[2] + 0.35);
    strike.visible = t > T.become && t < 28.2; strike.scale.x = Math.max(0.01, E.outCubic(seg(t, T.become, T.become + 0.25))); strike.position.set(0, 4.3, PH[2] + 0.4);
    setS(tNinety, t > 26.6 && t < 28.2 ? pop(t, T.ninety, 0.3, 3) : 0); tNinety.position.set(0.1, 3.66, PH[2] + 0.45);
    setS(quote, t > 33.1 && t < 35.84 ? 0.88 * pop(t, 33.15, 0.3) : 0); quote.rotation.y = bob(t, 0.03, 0.3);
    setS(ql1, pop(t, T.q1, 0.26)); setS(ql2, pop(t, T.blue - 0.08, 0.3, 3));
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
const HALE_DESK = [0, 0, -2.35];
const halePart = (track, at = HALE_DESK, face = 0) => ({ hale: { at, face, track } });
const SUS = [0, 0, -0.85];

export default defineVideo({
  cast: {
    hale: { size: 0.5, body: { color: '#9a7a50', pattern: 'belt', accent: '#4a3420', accent2: '#c8a060', width: 0.7 }, hair: { style: 'cap', color: '#3a2a1c' }, expr: 'skeptical' },
    partner: { size: 0.5, body: { color: '#3a6a8a', pattern: 'stripes', accent: '#e8e4dc', count: 2, width: 0.62 }, hair: { style: 'bowl', color: '#1a1410' }, expr: 'bored' },
    suspect: { size: 0.5, body: { color: '#d8d2c6', pattern: 'buttons', accent: '#5a5048', width: 0.66 }, hair: { style: 'cap', color: '#5a3a22' }, expr: 'worried' },
  },
  sets: { office, interro, cutroom },

  shots: mergeRuns([
    // ---- A. hook: a tower of tapes, 6 hours
    cut({ id: 'hook', set: 'office', start: 0,
      camera: [{ t: 0, pos: [1.9, 2.8, 0.6], look: [0.5, 1.35, -1.75], fov: 56, push: 0.06, arc: -4 },
        { t: 0.05, frames: 40, pos: [1.5, 1.9, 0.4], look: [0.5, 1.9, -1.75], fov: 58, push: 0.05, arc: -3, ease: 'outCubic' }],
      update: P.chain(hat, P.camFx({ hits: [T.hours], hitAmp: 0.03 })),
      actors: halePart([{ t: -0.2, pose: ['sitSlump', { headNod: 6 }], expr: 'bored' }]),
    }),
    cut({ id: 'tv', set: 'office', start: 1.7,
      camera: [{ t: 1.65, pos: [-1.6, 1.25, -0.6], look: [-2.35, 1.1, -2.25], fov: 48, push: 0.08, arc: 2 }],
      update: P.camFx({ shake: 0.003 }),
    }),
    cut({ id: 'board', set: 'office', start: 2.85,
      camera: [{ t: 2.8, pos: [1.6, 2.1, -1.0], look: [1.6, 2.1, -3.4], fov: 50, push: 0.08, arc: -1.5 }],
      update: P.camFx({ punch: [[T.missing, 0.08, 0.15]], hits: [T.missing], hitAmp: 0.02 }),
    }),
    // ---- B. Detective Hale, out of time
    cut({ id: 'hale', set: 'office', start: 4.85,
      camera: [{ t: 4.8, pos: [0.5, 1.45, -0.2], look: [-0.05, 1.3, -2.35], fov: 48, push: 0.07, arc: -3 }],
      update: P.chain(hat, P.camFx({ punch: [[T.hale, 0.06, 0.15]] })),
      actors: halePart([{ t: 4.7, pose: ['sit', { headTilt: -6 }], expr: 'skeptical' }, { t: T.hale, pose: ['sit', { armR: [40, 60, 110, 40] }], expr: 'smug' }]),
    }),
    cut({ id: 'clock', set: 'office', start: 6.2,
      camera: [{ t: 6.15, pos: [0.2, 2.4, -1.2], look: [-0.05, 2.65, -3.4], fov: 46, push: 0.1, arc: 2 }],
      update: P.camFx({ dutch: -8, punch: [[T.time, 0.12, 0.2]], hits: [T.time], hitAmp: 0.03 }),
    }),
    // ---- C. the suspect talks and talks
    cut({ id: 'talked', set: 'interro', start: 7.7,
      camera: [{ t: 7.65, pos: [0.9, 1.45, 1.6], look: [-0.05, 1.3, -0.7], fov: 52, push: 0.05, arc: 3 }],
      update: P.chain(hat, P.camFx({ shake: 0.004 })),
      actors: { suspect: { at: SUS, face: 0, track: [{ t: 7.6, pose: 'sit', expr: 'worried' }, ...P.loop({ t0: 8.0, t1: 10.3, poses: [['sit', { armR: [40, 40, 100, 30] }], ['sit', { armL: [40, 40, 100, 30] }], ['sit', { headTilt: 8 }]], every: 8 })], talk: [[7.8, 10.2]] },
        hale: { at: [0, 0, 0.85], face: 180, track: [{ t: 7.6, pose: ['sit', { headNod: 6 }], expr: 'bored' }] } },
    }),
    cut({ id: 'um', set: 'interro', start: 10.4,
      camera: [{ t: 10.35, pos: [0.25, 1.3, 2.0], look: [0, 1.3, -0.85], fov: 54, push: 0.04, arc: -2 }],
      update: P.camFx({ punch: [[T.um, 0.05, 0.12], [T.mean, 0.05, 0.12], [T.like, 0.05, 0.12]] }),
      actors: { suspect: { at: SUS, face: 0, track: [{ t: 10.3, pose: ['sit', { headTilt: 8 }], expr: 'worried' }, { t: T.mean, pose: ['sit', { armR: [40, 40, 100, 30] }], expr: 'suspicious' }, { t: T.like, pose: ['sit', { armL: [40, 40, 100, 30], headTilt: -8 }] }], talk: [[10.5, 12.8]] } },
    }),
    cut({ id: 'home', set: 'interro', start: 12.85,
      camera: [{ t: 12.8, pos: [-1.1, 1.3, 1.5], look: [0, 1.3, -0.85], fov: 54, push: 0.05, arc: 3 }],
      update: P.camFx({ punch: [[T.home, 0.08, 0.15]] }),
      actors: { suspect: { at: SUS, face: 0, track: [{ t: 12.8, pose: ['sit', { armR: [60, 30, 150, 10] }], expr: 'smug' }], talk: [[12.9, 13.7]] } },
    }),
    cut({ id: 'nothing', set: 'interro', start: 13.95,
      camera: [{ t: 13.9, pos: [-2.0, 1.9, 1.5], look: [0, 1.25, -0.3], fov: 54, push: 0.04, arc: 6 }],
      update: P.chain(hat, P.camFx({})),
      actors: { suspect: { at: SUS, face: 0, track: [{ t: 13.9, pose: 'sit', expr: 'bored' }, { t: 14.6, pose: ['sit', { headTilt: -10 }] }, { t: 15.3, pose: ['sit', { headTilt: 10 }] }], talk: [[14.0, 15.9]] },
        hale: { at: [0, 0, 0.85], face: 180, track: [{ t: 13.9, pose: ['sit', { headNod: 10 }], expr: 'bored' }, { t: 14.5, pose: ['sitSlump', { headNod: 18 }], expr: 'closed' }] } },
    }),
    // ---- D. the partner: tapes into ShifuCut, then coffee
    cut({ id: 'partner', set: 'office', start: 15.95,
      camera: [{ t: 15.9, pos: [1.4, 1.5, 0.9], look: [2.3, 1.3, -1.9], fov: 50, push: 0.06, arc: -2 }],
      update: P.camFx({ punch: [[T.sighed, 0.06, 0.2]] }),
      actors: { partner: { at: [2.4, 0, -2.25], face: 0, track: [{ t: 15.8, pose: 'stand', expr: 'bored' }, { t: T.sighed, pose: ['shrug', { headNod: 10 }], expr: 'closed' }] } },
    }),
    cut({ id: 'drop', set: 'cutroom', start: 17.6,
      camera: [{ t: 17.55, pos: [-1.2, 3.8, 5.4], look: [0, 3.4, -3], fov: 50, push: 0.04, arc: 3 },
        { t: T.shifu - 0.1, frames: 20, pos: [0, 2.85, 3.1], look: [0, 2.85, -3], fov: 50, push: 0.02, arc: 0.6, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.shifu, 0.06, 0.2]] }),
    }),
    cut({ id: 'coffee', set: 'office', start: 19.8,
      camera: [{ t: 19.75, pos: [1.3, 1.5, 1.3], look: [3.0, 1.15, -2.1], fov: 54, push: 0.04, arc: 3 }],
      update: P.chain(coffee, P.camFx({})),
      actors: { partner: { at: [2.0, 0, -0.6], face: 140, track: [...P.walk({ from: [2.0, 0, -0.6], to: [2.95, 0, -1.9], t0: 19.8, t1: 20.6 }), { t: 20.65, pose: ['holdOut', {}], face: 70, expr: 'happy' }] } },
    }),
    cut({ id: 'back', set: 'office', start: 21.3,
      camera: [{ t: 21.25, pos: [1.2, 1.5, 1.7], look: [2.3, 1.2, -1.5], fov: 52, push: 0.05, arc: -3 }],
      update: P.chain(coffee, P.camFx({ punch: [[T.back, 0.08, 0.15]] })),
      actors: { partner: { at: [1.75, 0, -0.95], face: 50, track: [{ t: 21.2, pose: 'holdOut', expr: 'bored' }, { t: T.back + 0.1, pose: ['holdOut', { lean: -6 }], expr: 'surprised' }] } },
    }),
    // ---- E. ShifuCut: fillers + silences gone, 6 h -> 90 s, the slip rises to the top
    cut({ id: 'timeline', set: 'cutroom', start: 22.55,
      camera: [{ t: 22.5, pos: [0, 2.8, 2.77], look: [0, 2.8, -3], fov: 50, push: 0.02, arc: 0.6 }],
      update: P.camFx({ hits: [T.gone], hitAmp: 0.03 }),
    }),
    cut({ id: 'ninety', set: 'cutroom', start: 25.35,
      camera: [{ t: 25.3, pos: [-0.9, 2.8, 2.85], look: [0, 2.8, -3], fov: 50, push: 0.01, arc: 1.2 }],
      update: P.camFx({ hits: [T.ninety], hitAmp: 0.02 }),
    }),
    cut({ id: 'top', set: 'cutroom', start: 28.2,
      camera: [{ t: 28.15, pos: [0.9, 2.8, 2.75], look: [0, 2.8, -3], fov: 50, push: 0.02, arc: -1 }],
      update: P.camFx({ hits: [T.top], hitAmp: 0.025 }),
    }),
    cut({ id: 'never', set: 'cutroom', start: 30.2,
      camera: [{ t: 30.15, pos: [-0.4, 2.75, 2.9], look: [0, 2.75, -3], fov: 50, push: 0.015, arc: 0.8 }],
      update: P.camFx({ dutch: 3 }),
    }),
    cut({ id: 'quote', set: 'cutroom', start: 33.1,
      camera: [{ t: 33.05, pos: [0, 4.0, 5.0], look: [0, 3.95, -1.3], fov: 56, push: 0.02, arc: 0.4 }],
      update: P.camFx({ punch: [[T.blue, 0.06, 0.2]], hits: [T.box], hitAmp: 0.02 }),
    }),
    // ---- F. nobody told him the box was blue -> case closed
    cut({ id: 'realise', set: 'office', start: 35.8,
      camera: [{ t: 35.75, pos: [0.35, 1.55, 0.4], look: [0.1, 1.5, -1.3], fov: 50, push: 0.03, arc: 0 }],
      update: P.chain(hat, P.camFx({ zoom: [[36.0, T.blue2 + 0.2, 1.3]] })),
      actors: { hale: { at: [0.1, 0, -1.05], face: 10, track: [{ t: 35.7, pose: 'think', expr: 'suspicious' }, { t: T.blue2, pose: 'shock', expr: 'surprised' }] },
        partner: { at: [1.05, 0, -1.3], face: -25, track: [{ t: 35.7, pose: 'holdUp', expr: 'neutral' }, { t: T.blue2 + 0.1, pose: ['holdUp', { lean: -6 }], expr: 'surprised' }] } },
    }),
    cut({ id: 'closed', set: 'office', start: 38.45,
      camera: [{ t: 38.4, pos: [1.6, 1.85, -0.6], look: [1.6, 1.9, -3.4], fov: 52, push: 0.06, arc: 2 }],
      update: P.camFx({ hits: [T.case], hitAmp: 0.06, punch: [[T.case, 0.1, 0.15]] }),
    }),
    // ---- G. your footage too, comment CASE
    cut({ id: 'yours', set: 'office', start: 39.75,
      camera: [{ t: 39.7, pos: [0.2, 1.75, 2.2], look: [0.2, 1.7, -1.5], fov: 54, push: 0.05, arc: -2 }],
      update: P.chain(hat, coffee, P.camFx({ punch: [[T.hiding, 0.05, 0.15]] })),
      actors: { hale: { at: [-0.35, 0, -0.9], face: 15, track: [{ t: 39.6, pose: 'pointFwd', expr: 'smug' }, { t: T.footage2, pose: ['point', { headTilt: 6 }], expr: 'happy' }], talk: [] },
        partner: { at: [1.05, 0, -1.0], face: -20, track: [{ t: 39.6, pose: 'holdUp', expr: 'happy' }] } },
    }),
    cut({ id: 'end', set: 'office', start: 42.6,
      camera: [{ t: 42.55, pos: [0.15, 1.75, 2.9], look: [0.15, 1.95, -1.2], fov: 56, push: 0.05, arc: 1.5 }],
      update: P.chain(hat, coffee, P.camFx({ hits: [T.key + 0.05], hitAmp: 0.03, punch: [[T.key, 0.06, 0.2]] })),
      actors: { hale: { at: [-0.45, 0, -0.9], face: 15, track: [{ t: 42.5, pose: 'salute', expr: 'smug' }, { t: T.key, pose: 'cheer', expr: 'happy' }] },
        partner: { at: [0.8, 0, -1.0], face: -15, track: [{ t: 42.5, pose: 'holdUp', expr: 'happy' }, { t: T.key, pose: ['mirror', 'cheer'], expr: 'excited' }] } },
    }),
  ]),

  fx: [
    fx.flash({ t: 0.02, frames: 3, strength: 0.28, bloom: 0.35, color: '#c8d8ff' }),
    fx.flash({ t: T.gone, frames: 3, strength: 0.15, bloom: 0.25, color: '#d0fff8' }),
    fx.flash({ t: T.blue2, frames: 3, strength: 0.25, bloom: 0.3, color: '#c8d8ff' }),
    fx.flash({ t: T.case, frames: 3, strength: 0.25, bloom: 0.3, color: '#ffd0d0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.4,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 30.2, gainDb: -5 }, { t: 35.8, gainDb: -2 }, { t: T.case, gainDb: 0 }] },
    sfx: [
      { t: 0.02, file: 'audio/boom.wav', peakDb: -14 },
      { t: 0.1, file: 'audio/thud.wav', peakDb: -18 }, { t: 0.4, file: 'audio/thud.wav', peakDb: -20 },
      { t: T.hours, file: 'audio/punch.wav', peakDb: -18 },
      { t: 1.7, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: 2.85, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.missing, file: 'audio/hit.wav', peakDb: -16 },
      { t: 4.85, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.hale, file: 'audio/pop.wav', peakDb: -22 },
      { t: 6.2, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.time, file: 'audio/bell.wav', peakDb: -18 },
      { t: 7.7, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.talked, file: 'audio/bubble.wav', peakDb: -22 }, { t: 9.0, file: 'audio/bubble.wav', peakDb: -22 }, { t: T.talked2, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.um, file: 'audio/bubble.wav', peakDb: -20 }, { t: T.mean, file: 'audio/bubble.wav', peakDb: -20 }, { t: T.like, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.home, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.hoursN, file: 'audio/fail.wav', peakDb: -22 },
      { t: 15.95, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.dropped, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.shifu, file: 'audio/poof.wav', peakDb: -18 },
      { t: 19.8, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.back, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.fillers, file: 'audio/click.wav', peakDb: -22 }, { t: T.silences, file: 'audio/click.wav', peakDb: -22 },
      { t: T.gone, file: 'audio/snip.wav', peakDb: -14 }, { t: T.gone + 0.25, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.six2, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.ninety, file: 'audio/ding.wav', peakDb: -16 },
      { t: T.right, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.top, file: 'audio/hit.wav', peakDb: -16 },
      { t: 33.15, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.blue, file: 'audio/thud.wav', peakDb: -16 },
      { t: 35.8, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.blue2, file: 'audio/boom.wav', peakDb: -15 },
      { t: T.case, file: 'audio/punch.wav', peakDb: -13 },
      { t: 39.75, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.best, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.comment, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -13 }, { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
