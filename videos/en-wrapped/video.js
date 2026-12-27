// en-wrapped: "Every year, one video beats everything else on your phone..." (keyword RECAP).
// A bright museum of the year: Noah walks a white hall with twelve glowing month rooms, answers three questions
// at three plinths in a cobalt gallery, the real ShifuCut app hangs as the main exhibit, and the gallery folds
// into one phone. v2 quality rules (videos/_pro/QUALITY.md).
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, popOut, seg, E, setS, bob, txt, rr, fit, toon, clamp01, lerp } = P;
const dim = (q) => { q.material.color.multiplyScalar(0.88); return q; };
const sign = (...a) => dim(P.sign(...a)), pill = (...a) => dim(P.pill(...a));

// ---------------------------------------------------------------- word times (words.json)
const T = {
  every: 0.31, one: 0.96, beats: 1.6, phone: 3.08, your: 3.68, sixty: 4.56, and: 5.84, most: 6.8, never: 7.44, twelve: 8.56, clips: 9.28,
  zero: 10.0, hours: 10.4, edit: 10.96, heres: 11.6, shortcut: 12.08, pick: 12.8, one2: 13.12, clip: 13.36, each: 13.96, then: 14.8, record: 15.36, answer: 16.0, three: 16.44,
  what1: 18.08, learn: 18.69, what2: 19.28, lose: 19.68, what3: 20.44, proud: 20.8, stumble: 21.84, keep: 22.6, drop: 23.6, shifu: 24.6,
  fillers: 25.76, retakes: 26.28, gone: 26.72, honest: 28.0, becomes: 28.72, hook: 29.2, captions: 30.08, write: 30.56, twelve2: 31.92, one3: 32.96, reel: 33.12, twenty: 33.88,
  people: 35.04, forget: 35.36, remember: 36.48, recaps: 36.88, save: 38.04, comment: 39.68, key: 40.16,
};
const COB = '#2446e0', VER = '#ff5533', BUT = '#ffcf45', MINT = '#2fc796', INKC = '#16151d', PAPER = '#f4efe6', LIL = '#b99cff';
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const COLS = ['#6fb7ff', '#ff7d95', '#7fd6a4', '#8f9cff', '#ffc94a', '#ff9a4d', '#ff8fc4', '#4cc3c9', '#ffb27a', '#7b5bd6', '#d98a55', '#e24a4a'];
const SERIF = 'Georgia, "Times New Roman", serif';

// ---------------------------------------------------------------- 2D icons (one memory per month)
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const poly = (g, pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const rect = (g, x, y, w, h, r, c) => { rr(g, x, y, w, h, r); g.fillStyle = c; g.fill(); };
const arcF = (g, x, y, r, a, b, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, a, b); g.closePath(); g.fill(); };
const heart2 = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * 0.8); g.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.7, y - s * 1.2, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.5, y - s * 0.2, x, y + s * 0.8); g.fill(); };
// each icon is drawn around (0,0) in a box of about +-1
const ICON = [
  (g) => { circ(g, 0, 0.42, 0.46, '#fff'); circ(g, 0, -0.22, 0.32, '#fff'); poly(g, [[0, -0.22], [0.34, -0.14], [0, -0.1]], '#ff8a2a'); circ(g, -0.1, -0.32, 0.045, INKC); circ(g, 0.12, -0.32, 0.045, INKC); rect(g, -0.3, 0.0, 0.6, 0.13, 0.05, VER); rect(g, -0.24, -0.78, 0.48, 0.28, 0.04, INKC); rect(g, -0.36, -0.54, 0.72, 0.08, 0.03, INKC); },
  (g) => { heart2(g, 0, 0.05, 0.72, '#fff'); heart2(g, 0, 0.05, 0.5, '#e0264a'); },
  (g) => { for (const [x, c, y] of [[-0.45, '#ff5a7a', -0.2], [0, '#ffd24a', -0.42], [0.45, '#fff', -0.2]]) { line(g, [[x, y + 0.2], [x * 0.7, 0.8]], '#2a8a5a', 0.09); poly(g, [[x - 0.23, y - 0.3], [x - 0.1, y - 0.12], [x, y - 0.34], [x + 0.1, y - 0.12], [x + 0.23, y - 0.3], [x + 0.2, y + 0.16], [x, y + 0.27], [x - 0.2, y + 0.16]], c); } },
  (g) => { arcF(g, 0, 0, 0.8, Math.PI, 0, BUT); arcF(g, 0, 0, 0.8, Math.PI * 1.32, Math.PI * 1.68, '#fff'); line(g, [[0, 0], [0, 0.62], [0.12, 0.72], [0.24, 0.62]], '#fff', 0.08); for (const [x, y] of [[-0.6, 0.35], [-0.35, 0.62], [0.55, 0.4], [0.72, 0.7]]) line(g, [[x, y], [x - 0.05, y + 0.14]], '#dfe6ff', 0.07); },
  (g) => { poly(g, [[0, -0.55], [0.9, -0.15], [0, 0.25], [-0.9, -0.15]], INKC); poly(g, [[-0.48, 0.08], [0, 0.3], [0.48, 0.08], [0.48, 0.45], [0, 0.65], [-0.48, 0.45]], '#33313f'); line(g, [[0, -0.15], [0.68, 0.02], [0.68, 0.5]], VER, 0.07); circ(g, 0.68, 0.56, 0.1, VER); },
  (g) => { circ(g, 0.1, -0.2, 0.42, '#ffe27a'); for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28; line(g, [[0.1 + Math.cos(a) * 0.52, -0.2 + Math.sin(a) * 0.52], [0.1 + Math.cos(a) * 0.68, -0.2 + Math.sin(a) * 0.68]], '#fff4c8', 0.07); } poly(g, [[-1, 0.4], [-0.5, 0.28], [0, 0.4], [0.5, 0.28], [1, 0.4], [1, 0.95], [-1, 0.95]], '#1f8fe0'); },
  (g) => { poly(g, [[-0.38, 0.0], [0.38, 0.0], [0, 0.9]], '#e0a050'); circ(g, -0.2, -0.12, 0.3, '#fff'); circ(g, 0.22, -0.12, 0.3, '#ffd24a'); circ(g, 0, -0.46, 0.32, '#8a3a2a'); circ(g, 0.05, -0.82, 0.11, '#e0264a'); },
  (g) => { circ(g, 0.6, -0.55, 0.2, '#fff4c8'); poly(g, [[0, -0.6], [0.85, 0.65], [-0.85, 0.65]], VER); poly(g, [[0, -0.6], [0.26, 0.65], [-0.26, 0.65]], '#16151d'); line(g, [[-1, 0.68], [1, 0.68]], '#1f7a60', 0.09); },
  (g) => { [[COB, 0.5, 0], [VER, 0.26, 0.08], ['#fff', 0.02, -0.06]].forEach(([c, y, x]) => rect(g, -0.7 + x, y, 1.4, 0.22, 0.05, c)); circ(g, 0, -0.26, 0.27, '#d8283c'); line(g, [[0, -0.48], [0.08, -0.66]], '#5a3a20', 0.07); poly(g, [[0.08, -0.6], [0.34, -0.74], [0.26, -0.52]], '#2a9a5a'); },
  (g) => { for (const x of [-0.42, 0.42, -0.2, 0.2, 0]) { g.fillStyle = Math.abs(x) > 0.3 ? '#e86a1a' : '#ff8a2a'; g.beginPath(); g.ellipse(x, 0.12, 0.36, 0.55, 0, 0, 7); g.fill(); } rect(g, -0.07, -0.68, 0.16, 0.3, 0.05, '#2a8a4a'); for (const s of [-1, 1]) poly(g, [[s * 0.36, 0.08], [s * 0.12, 0.08], [s * 0.24, -0.16]], INKC); poly(g, [[-0.42, 0.25], [0.42, 0.25], [0.22, 0.48], [-0.22, 0.48]], INKC); },
  (g) => { rect(g, -0.55, -0.15, 0.9, 0.85, 0.14, '#fff'); g.strokeStyle = '#fff'; g.lineWidth = 0.13; g.beginPath(); g.arc(0.38, 0.25, 0.25, -1.5, 1.5); g.stroke(); rect(g, -0.55, 0.12, 0.9, 0.2, 0.02, VER); for (const x of [-0.35, -0.1, 0.15]) line(g, [[x, -0.3], [x + 0.08, -0.45], [x, -0.6], [x + 0.08, -0.76]], '#fff4e2', 0.065); },
  (g) => { rect(g, -0.6, -0.1, 1.2, 0.85, 0.06, '#fff'); rect(g, -0.68, -0.3, 1.36, 0.28, 0.06, MINT); rect(g, -0.12, -0.3, 0.24, 1.05, 0.02, BUT); for (const s of [-1, 1]) { g.fillStyle = BUT; g.beginPath(); g.ellipse(s * 0.24, -0.45, 0.25, 0.14, s * -0.5, 0, 7); g.fill(); } },
];
const icon = (g, i, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); ICON[i](g); g.restore(); };
function drawTile(g, w, h, i) { rect(g, 4, 4, w - 8, h - 8, w * 0.08, '#ffffff'); rect(g, w * 0.055, w * 0.055, w * 0.89, h - w * 0.11, w * 0.05, COLS[i]); icon(g, i, w / 2, h * 0.4, w * 0.32); txt(g, MON[i], w / 2, h * 0.84, h * 0.17, '#ffffff'); }
function drawNoah(g, cx, cy, R, t = 0) {
  g.lineWidth = R * 0.1; g.strokeStyle = INKC; rect(g, cx - R * 1.25, cy + R * 1.05, R * 2.5, R * 2.2, R * 0.8, VER); g.stroke();
  circ(g, cx, cy, R, '#fffdf8'); g.stroke(); g.fillStyle = '#5a3420'; g.beginPath(); g.arc(cx, cy - R * 0.06, R * 1.03, Math.PI * 1.1, Math.PI * 1.9); g.fill();
  for (const s of [-1, 1]) circ(g, cx + s * R * 0.36, cy + R * 0.02, R * 0.11, INKC);
  g.fillStyle = '#8a2a2a'; g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.24, R * (0.06 + 0.16 * Math.abs(Math.sin(t * 9))), 0, 0, 7); g.fill();
}
function noahPreview(g, x, y, w, h, t) {
  g.save(); rr(g, x, y, w, h, 6); g.clip(); g.fillStyle = '#f0e9dc'; g.fillRect(x, y, w, h); g.fillStyle = '#d8cfbe'; g.fillRect(x, y + h * 0.78, w, h * 0.22);
  [[0.08, 0.1, 2], [0.7, 0.12, 6], [0.72, 0.42, 9], [0.05, 0.42, 4]].forEach(([a, b, i]) => { rect(g, x + w * a, y + h * b, w * 0.22, h * 0.2, 6, '#ffffff'); rect(g, x + w * (a + 0.02), y + h * (b + 0.01), w * 0.18, h * 0.18, 4, COLS[i]); icon(g, i, x + w * (a + 0.11), y + h * (b + 0.1), w * 0.07); });
  drawNoah(g, x + w / 2, y + h * 0.45 + Math.sin(t * 2.2) * h * 0.006, w * 0.2, t); g.restore();
}
/** finished recap on a phone: story bar with twelve segments, memories slide sideways. */
let _slides = null;
function recapPhone(w) {
  const h = w * 1.95, G = new THREE.Group(); const b = world.box({ size: [w * 1.1, h * 1.05, w * 0.08], at: [0, 0, -w * 0.05], color: INKC }); G.add(b);
  _slides ??= world.drawnTexture(12 * 240, 468, (g, W, H) => { for (let i = 0; i < 12; i++) { g.fillStyle = COLS[i]; g.fillRect(i * 240, 0, 241, H); icon(g, i, i * 240 + 120, H * 0.45, 88); txt(g, MON[i], i * 240 + 120, H * 0.76, 62, '#ffffff'); } });
  const tex = _slides.clone(); tex.wrapS = THREE.RepeatWrapping; tex.repeat.set(1 / 12, 1); tex.needsUpdate = true;
  G.add(world.quad({ size: [w, h], at: [0, 0, 0.004], material: world.flat({ map: tex, color: '#eeeeee' }) }));
  G.add(sign(w, h, (g, W, H) => { for (let i = 0; i < 12; i++) rect(g, W * (0.05 + i * 0.0755), H * 0.035, W * 0.062, H * 0.014, 5, 'rgba(255,255,255,0.95)'); txt(g, 'My year', W / 2, H * 0.12, H * 0.075, '#ffffff', { font: SERIF, stroke: 'rgba(20,20,40,0.35)', sw: 8 }); heart2(g, W * 0.14, H * 0.93, W * 0.06, '#ffffff'); rect(g, W * 0.25, H * 0.915, W * 0.45, H * 0.026, 9, '#ffffff'); poly(g, [[W * 0.8, H * 0.905], [W * 0.93, H * 0.925], [W * 0.8, H * 0.95]], '#ffffff'); }, { px: 330, at: [0, 0, 0.014], order: 4 }));
  G.userData.tick = (t) => { const k = t / 0.42, i = Math.floor(k); tex.offset.x = (i + E.inOutCubic(clamp01((k - i) * 1.7))) / 12; };
  return G;
}

// ---------------------------------------------------------------- 3D props for the month rooms (about 1.3 tall, feet at y = 0)
function prop3(i) {
  const g = new THREE.Group(); const add = (geo, c, x = 0, y = 0, z = 0, s, r) => { const m = new THREE.Mesh(geo, toon(c)); m.position.set(x, y, z); if (s) m.scale.set(...s); if (r) m.rotation.set(...r); g.add(m); return m; };
  const S = (r) => new THREE.SphereGeometry(r, 22, 16), B = (a, b, c) => new THREE.BoxGeometry(a, b, c), C = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n), K = (r, h, n = 24) => new THREE.ConeGeometry(r, h, n);
  if (i === 0) { add(S(0.4), '#f4f4f8', 0, 0.36, 0); add(S(0.28), '#f4f4f8', 0, 0.93, 0); add(K(0.05, 0.3), '#ff8a2a', 0, 0.93, 0.36, null, [Math.PI / 2, 0, 0]); for (const s of [-1, 1]) add(S(0.035), INKC, s * 0.1, 1.02, 0.25); add(C(0.27, 0.27, 0.1), VER, 0, 0.7, 0); add(C(0.2, 0.2, 0.26), INKC, 0, 1.3, 0); add(C(0.32, 0.32, 0.04), INKC, 0, 1.17, 0); }
  if (i === 1) { const sh = new THREE.Shape(); sh.moveTo(0, -0.62); sh.bezierCurveTo(-1.1, 0.05, -0.55, 0.85, 0, 0.36); sh.bezierCurveTo(0.55, 0.85, 1.1, 0.05, 0, -0.62); const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.2, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06 }); add(ge, '#e0264a', 0, 0.82, -0.1); }
  if (i === 2) for (const [x, c, h] of [[-0.38, '#ff5a7a', 0.8], [0, '#ffd24a', 1.05], [0.38, '#f6f4ff', 0.72]]) { add(C(0.03, 0.03, h), '#2a8a5a', x, h / 2, 0); add(S(0.17), c, x, h + 0.08, 0, [1, 1.3, 1]); add(K(0.09, 0.2, 5), c, x, h + 0.32, 0); add(S(0.13), '#3aa86a', x + 0.1, h * 0.4, 0, [0.35, 1.5, 0.35], [0, 0, -0.5]); }
  if (i === 3) { add(new THREE.SphereGeometry(0.62, 28, 14, 0, 6.29, 0, 1.45), BUT, 0, 0.72, 0, [1, 0.75, 1]); add(C(0.025, 0.025, 1.1), '#ffffff', 0, 0.6, 0); const r = mulberry32(2); for (let k = 0; k < 14; k++) add(S(0.035), '#dfe6ff', (r() - 0.5) * 1.5, 0.15 + r() * 1.5, (r() - 0.5) * 0.3 + 0.1, [0.6, 1.6, 0.6]); }
  if (i === 4) { add(B(0.95, 0.06, 0.95), INKC, 0, 1.0, 0, null, [0.25, Math.PI / 4, 0]); add(C(0.32, 0.36, 0.34), '#33313f', 0, 0.8, 0); add(C(0.02, 0.02, 0.42), VER, 0.5, 0.75, 0.25); add(S(0.07), VER, 0.5, 0.52, 0.25); add(C(0.3, 0.34, 0.5), '#ffffff', 0, 0.25, 0); }
  if (i === 5) { add(S(0.32), '#ffe27a', 0.3, 1.25, -0.15); add(B(1.6, 0.22, 0.5), '#1f8fe0', 0, 0.11, 0); for (let k = 0; k < 4; k++) add(S(0.2), '#6cc4ff', -0.6 + k * 0.4, 0.2, 0.1, [1, 0.6, 1]); add(C(0.05, 0.07, 0.8), '#a06a3a', -0.4, 0.6, 0, null, [0, 0, -0.15]); for (let k = 0; k < 5; k++) add(S(0.28), '#2a9a5a', -0.34 + Math.cos(k * 1.26) * 0.22, 1.0, Math.sin(k * 1.26) * 0.2, [1, 0.22, 0.4], [0, -k * 1.26, -0.2]); }
  if (i === 6) { add(K(0.32, 0.85), '#e0a050', 0, 0.45, 0, null, [Math.PI, 0, 0]); add(S(0.3), '#ffffff', -0.16, 0.95, 0); add(S(0.3), '#ffd24a', 0.17, 0.95, 0); add(S(0.3), '#8a3a2a', 0, 1.24, 0); add(S(0.08), '#e0264a', 0.04, 1.56, 0); }
  if (i === 7) { add(K(0.72, 1.0, 4), VER, 0, 0.5, 0, null, [0, Math.PI / 4, 0]); add(K(0.26, 0.62, 3), INKC, 0, 0.31, 0.36, null, [0, 0, 0]); add(S(0.16), '#fff4c8', 0.5, 1.35, -0.1); for (const x of [-0.7, 0.72]) { add(K(0.2, 0.6), '#1f7a60', x, 0.5, -0.15); add(C(0.04, 0.04, 0.2), '#7a4a2a', x, 0.1, -0.15); } }
  if (i === 8) { [[COB, 0.1, 0.1], [VER, 0.3, -0.12], ['#ffffff', 0.5, 0.05]].forEach(([c, y, r]) => add(B(1.0, 0.18, 0.55), c, 0, y, 0, null, [0, r, 0])); add(S(0.22), '#d8283c', 0, 0.82, 0); add(C(0.02, 0.02, 0.16), '#5a3a20', 0.02, 1.08, 0, null, [0, 0, -0.3]); add(S(0.1), '#2a9a5a', 0.13, 1.1, 0, [1.2, 0.4, 0.6]); }
  if (i === 9) { for (let k = 0; k < 8; k++) { const a = (k / 8) * 6.28; add(S(0.36), k % 2 ? '#ff8a2a' : '#ee7420', Math.cos(a) * 0.24, 0.42, Math.sin(a) * 0.18, [0.72, 1.12, 0.9]); } add(C(0.05, 0.08, 0.26), '#2a8a4a', 0, 0.92, 0, null, [0, 0, 0.2]); for (const s of [-1, 1]) add(K(0.09, 0.16, 3), INKC, s * 0.17, 0.52, 0.5); add(B(0.4, 0.09, 0.04), INKC, 0, 0.28, 0.52); }
  if (i === 10) { add(C(0.36, 0.32, 0.75), '#ffffff', -0.05, 0.38, 0); add(C(0.365, 0.35, 0.18), VER, -0.05, 0.42, 0); add(new THREE.TorusGeometry(0.2, 0.055, 10, 22), '#ffffff', 0.36, 0.4, 0); add(C(0.32, 0.32, 0.02), '#6a3a22', -0.05, 0.755, 0); for (const x of [-0.2, -0.02, 0.14]) add(S(0.07), '#fff4e2', x, 0.95 + Math.abs(x), 0, [0.5, 2, 0.5]); }
  if (i === 11) { add(B(0.9, 0.6, 0.6), '#ffffff', 0, 0.3, 0); add(B(1.0, 0.16, 0.7), MINT, 0, 0.66, 0); add(B(0.18, 0.77, 0.72), BUT, 0, 0.38, 0); for (const s of [-1, 1]) add(new THREE.TorusGeometry(0.15, 0.05, 10, 20), BUT, s * 0.16, 0.86, 0, null, [0, 0, s * 0.4]); add(K(0.02, 0.02), BUT, 0, 0.8, 0); }
  return g;
}

// ---------------------------------------------------------------- SET 1: the hall of the year
const HX = 2.3, ZK = (k) => 3.6 - k * 3.0, EZ = -14.6;         // half width, bay centres, end wall
const roomPos = (i) => ({ side: i % 2 ? 1 : -1, z: ZK(Math.floor(i / 2)) });
const lightOf = (i, t) => {                                      // how lit each room is
  const k = Math.floor(i / 2); let v = 1;
  if (t > 5.7 && t < 8.5) v = 1 - 0.8 * P.fadeUp(t, 6.02 + (5 - k) * 0.2, 0.16);
  if (t > 34.9 && t < 36.4) v = 1 - 0.62 * P.fadeUp(t, 35.15 + k * 0.1, 0.35);
  return v;
};
function hall() {
  const set = new Set3D({
    background: '#e9e4da', fog: { color: '#efe9df', density: 0.012 },
    grade: { vignette: 0.16, vignetteColor: '#4a4058', saturation: 1.06, contrast: 1.03 },
    bloom: { strength: 0.35, radius: 0.5, threshold: 1.0 }, charTint: '#fffdfa',
  });
  const wallM = toon('#f6f3ec'), trimM = toon('#ffffff'), wallLit = [];
  // floor: terrazzo + runner
  const fl = world.quad({ size: [HX * 2, 30], at: [0, 0, -2.5], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.drawnTexture(512, 512, (g, w, h) => { g.fillStyle = '#ddd6c9'; g.fillRect(0, 0, w, h); const r = mulberry32(4); for (let i = 0; i < 260; i++) { const x = r() * w, y = r() * h, s = 4 + r() * 9; poly(g, [[x, y - s], [x + s, y - s * 0.2], [x + s * 0.5, y + s], [x - s * 0.8, y + s * 0.4]], ['#b9b0a2', '#c98a7a', '#8a94c8', '#efe9de', '#a8b8a4'][i % 5]); } }, { repeat: [2, 13] }) }) }); fl.receiveShadow = true; set.add(fl);
  const runner = world.quad({ size: [1.15, 22], at: [0, 0.012, -3.6], rot: [-Math.PI / 2, 0, 0], material: toon(COB) }); runner.receiveShadow = true; set.add(runner);
  for (const x of [-0.5, 0.5]) set.add(world.quad({ size: [0.05, 22], at: [x, 0.02, -3.6], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff') }));
  // side walls with openings
  const OW = 1.95, OB = 0.42, OT = 2.95, HT = 4.6;
  for (const s of [-1, 1]) {
    const W = new THREE.Group(); set.add(W);
    const bx = (w, h, y, z) => { const b = world.box({ size: [0.3, h, w], at: [s * (HX + 0.15), y, z], material: wallM }); b.receiveShadow = true; W.add(b); };
    bx(30, HT - OT, (HT + OT) / 2, -2.5); bx(30, OB, OB / 2, -2.5);
    for (let k = 0; k <= 6; k++) bx(3.0 - OW, OT - OB, (OT + OB) / 2, ZK(k) + 1.5); bx(3, OT - OB, (OT + OB) / 2, ZK(0) + 4.0);
    W.add(world.box({ size: [0.06, 0.14, 30], at: [s * (HX - 0.03), 0.07, -2.5], material: trimM }));
  }
  // ceiling with a long skylight
  for (const s of [-1, 1]) set.add(world.box({ size: [HX - 0.7, 0.2, 30], at: [s * (HX / 2 + 0.35), HT + 0.1, -2.5], material: world.flat({ color: '#e6e2da' }), shadow: false }));
  set.add(world.quad({ size: [1.5, 30], at: [0, HT + 0.18, -2.5], rot: [Math.PI / 2, 0, 0], material: world.flat({ color: '#eaf4ff' }) }));
  for (let k = 0; k < 14; k++) set.add(world.box({ size: [1.5, 0.12, 0.08], at: [0, HT + 0.08, 9 - k * 1.9], material: world.flat({ color: '#d3cec4' }), shadow: false }));
  // month rooms
  const rooms = MON.map((m, i) => {
    const { side, z } = roomPos(i), g = new THREE.Group(); g.position.set(side * HX, 0, z); g.rotation.y = -side * Math.PI / 2; set.add(g); const c = COLS[i], cc = new THREE.Color(c);
    const mats = []; const f = (col, k = 1) => { const mt = world.flat({ color: new THREE.Color(col).multiplyScalar(k) }); mats.push([mt, mt.color.clone()]); return mt; };
    const D = 0.95, H = OT - OB - 0.03, cy = (OT + OB) / 2, RW = OW - 0.03;
    g.add(world.quad({ size: [RW, H], at: [0, cy, -D], material: f(c, 0.98) }));
    for (const s of [-1, 1]) g.add(world.quad({ size: [D, H], at: [s * RW / 2, cy, -D / 2], rot: [0, -s * Math.PI / 2, 0], material: f(c, 0.8) }));
    g.add(world.quad({ size: [OW, D], at: [0, OT - 0.015, -D / 2], rot: [Math.PI / 2, 0, 0], material: f(cc.clone().lerp(new THREE.Color('#fff'), 0.6)) })); g.add(world.quad({ size: [OW, D], at: [0, OB + 0.016, -D / 2], rot: [-Math.PI / 2, 0, 0], material: f(c, 0.68) }));
    // sunburst circle behind the prop
    { const q = new THREE.Mesh(new THREE.CircleGeometry(0.78, 40), f(cc.clone().lerp(new THREE.Color('#fff'), 0.38))); q.position.set(0, cy - 0.02, -D + 0.02); g.add(q); }
    const p = prop3(i); p.position.set(0, OB + 0.02, -D * 0.52); g.add(p); p.traverse((o) => { if (o.isMesh) mats.push([o.material, o.material.color.clone()]); });
    // frame + month name
    for (const [w, h, x, y] of [[OW + 0.24, 0.12, 0, OT + 0.06], [OW + 0.24, 0.12, 0, OB - 0.06], [0.12, H, -OW / 2 - 0.06, cy], [0.12, H, OW / 2 + 0.06, cy]]) g.add(world.box({ size: [w, h, 0.12], at: [x, y, 0.04], color: '#ffffff' }));
    g.add(sign(1.7, 0.72, (q, w, h) => { txt(q, m, w / 2, h * 0.54, h * 0.92, INKC, { font: SERIF }); }, { px: 220, at: [0, OT + 0.56, 0.05], order: 3 }));
    const spill = P.glowQuad(1.0, 1.7, c, 0.32, { at: [0, 0.03, 0.55], rot: [-Math.PI / 2, 0, Math.PI / 2] }); g.add(spill);
    // blade sign that faces down the hall
    let blade; { const bl = blade = new THREE.Group(); bl.position.set(side * (HX - 0.44), 3.42, z + 1.3); set.add(bl); bl.add(world.box({ size: [0.74, 0.9, 0.05], color: '#ffffff' })); for (const k of [1, -1]) { const m = f('#eeeeee'); m.map = tileTex(i); m.alphaTest = 0.5; bl.add(world.quad({ size: [0.74, 0.9], at: [0, 0, k * 0.03], rot: [0, k < 0 ? Math.PI : 0, 0], material: m })); } bl.add(world.box({ size: [0.09, 0.05, 0.05], at: [side * 0.4, 0.3, 0], color: INKC })); }
    return { g, p, mats, spill, blade };
  });
  // end wall: the big frame, and the ordinary videos around it
  set.add(world.box({ size: [HX * 2 + 0.6, HT, 0.3], at: [0, HT / 2, EZ - 0.15], color: '#f7f3ea' }));
  const big = new THREE.Group(); big.position.set(0, 2.35, EZ + 0.12); set.add(big);
  big.add(world.box({ size: [2.0, 2.95, 0.12], at: [0, 0, -0.03], color: BUT })); big.add(world.box({ size: [1.8, 2.75, 0.13], at: [0, 0, -0.02], color: '#ffffff' }));
  const art = sign(1.66, 2.6, (g, w, h) => { for (let i = 0; i < 12; i++) { const c = i % 3, r = Math.floor(i / 3), tw = w / 3, th = h / 4; g.fillStyle = COLS[i]; g.fillRect(c * tw, r * th, tw + 1, th + 1); icon(g, i, (c + 0.5) * tw, (r + 0.5) * th, tw * 0.36); } rect(g, w * 0.06, h * 0.37, w * 0.88, h * 0.26, 34, INKC); txt(g, 'YOUR YEAR', w / 2, h * 0.455, fit(g, 'YOUR YEAR', h * 0.12, w * 0.76), '#ffffff', { font: SERIF }); txt(g, 'in 60 seconds', w / 2, h * 0.565, h * 0.062, BUT, { font: SERIF }); }, { px: 330, at: [0, 0, 0.06], order: 2 }); big.add(art);
  const blank = sign(1.66, 2.6, (g, w, h) => { g.fillStyle = '#e6e0d4'; g.fillRect(0, 0, w, h); g.setLineDash([26, 20]); g.strokeStyle = '#b9b0a0'; g.lineWidth = 8; rr(g, w * 0.1, h * 0.07, w * 0.8, h * 0.86, 30); g.stroke(); g.setLineDash([]); poly(g, [[w * 0.42, h * 0.16], [w * 0.42, h * 0.27], [w * 0.62, h * 0.215]], '#b9b0a0'); }, { px: 260, at: [0, 0, 0.075], order: 3 }); big.add(blank);
  const never = sign(1.75, 0.66, (g, w, h) => { rect(g, 8, 8, w - 16, h - 16, 26, VER); g.lineWidth = 12; g.strokeStyle = '#ffffff'; rr(g, 24, 24, w - 48, h - 48, 18); g.stroke(); txt(g, 'NEVER MADE', w / 2, h * 0.53, fit(g, 'NEVER MADE', h * 0.5, w * 0.82), '#ffffff'); }, { px: 300, at: [0, 0, 0.2], order: 6 }); never.rotation.z = 0.14; big.add(never);
  const no1 = sign(0.86, 0.86, (g, w, h) => { poly(g, Array.from({ length: 28 }, (_, i) => { const a = (i / 28) * 6.283, q = (i % 2 ? 0.43 : 0.49) * w; return [w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q]; }), VER); txt(g, 'No.1', w / 2, h * 0.52, h * 0.32, '#ffffff', { font: SERIF }); }, { px: 330, at: [0.78, 1.2, 0.22], order: 6 }); no1.rotation.z = -0.15; big.add(no1);
  const SM = [
    (g, s) => { circ(g, 0, 0, s, '#8a8a94'); poly(g, [[-s, -s * 0.2], [-s * 0.8, -s * 1.3], [-s * 0.2, -s * 0.9]], '#8a8a94'); poly(g, [[s, -s * 0.2], [s * 0.8, -s * 1.3], [s * 0.2, -s * 0.9]], '#8a8a94'); circ(g, -s * 0.35, -s * 0.1, s * 0.12, '#fff'); circ(g, s * 0.35, -s * 0.1, s * 0.12, '#fff'); },
    (g, s) => { arcF(g, 0, -s * 0.1, s, Math.PI, 0, '#9a948c'); rect(g, -s, 0, s * 2, s * 0.25, 8, '#7a756e'); rect(g, -s, s * 0.35, s * 2, s * 0.4, 14, '#9a948c'); },
    (g, s) => { circ(g, 0, 0, s, '#a4a4ae'); line(g, [[-s, 0], [s, 0]], '#ddd', 10); line(g, [[0, -s], [0, s]], '#ddd', 10); },
    (g, s) => { rect(g, -s * 1.1, -s * 0.1, s * 2.2, s * 0.6, 14, '#8a8a94'); rect(g, -s * 0.6, -s * 0.6, s * 1.2, s * 0.6, 14, '#a4a4ae'); circ(g, -s * 0.6, s * 0.55, s * 0.25, '#5a5a64'); circ(g, s * 0.6, s * 0.55, s * 0.25, '#5a5a64'); },
  ];
  const small = [[-1.5, 3.5, -0.1], [-1.53, 2.55, 0.06], [-1.5, 1.6, -0.05], [1.5, 3.5, 0.08], [1.53, 2.6, -0.06], [1.5, 1.65, 0.05]].map(([x, y, r], i) => { const g = new THREE.Group(); g.add(world.box({ size: [0.84, 0.84, 0.06], color: '#a7a29a' })); g.add(sign(0.7, 0.7, (q, w, h) => { q.fillStyle = '#d8d4cc'; q.fillRect(0, 0, w, h); q.save(); q.translate(w / 2, h / 2); SM[i % 4](q, w * 0.26); q.restore(); }, { px: 240, at: [0, 0, 0.045], order: 2 })); set.add(g); return { g, x, y, r, i }; });
  // tower of frames he carries, and the ones on the floor
  const mkTile = (i, s = 1, edge = '#ffffff') => { const g = new THREE.Group(); g.add(world.box({ size: [0.62 * s, 0.76 * s, edge === '#ffffff' ? 0.06 : 0.05], color: edge })); const tx = tileTex(i); for (const k of [1, -1]) { const q = world.quad({ size: [0.62 * s, 0.76 * s], at: [0, 0, k * 0.034], rot: [0, k < 0 ? Math.PI : 0, 0], material: world.flat({ map: tx, color: '#eeeeee', alphaTest: 0.5 }) }); g.add(q); } return g; };
  const tower = MON.map((_, i) => { const g = mkTile(i, 1, COLS[i]); set.add(g); return g; });
  const tr = mulberry32(12); const TF = MON.map((_, i) => ({ x: (tr() - 0.5) * 2.4, z: 4.6 + (tr() - 0.5) * 2.0 - 0.6, r: tr() * 6.28, o: (tr() - 0.5) * 0.5 }));
  // station clock from the ceiling
  const CK = new THREE.Group(); CK.position.set(0, 2.95, 3.1); set.add(CK); CK.add(world.box({ size: [0.07, 1.2, 0.07], at: [0, 1.25, 0], color: INKC }));
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.2, 48), toon(INKC)); c.rotation.x = Math.PI / 2; CK.add(c); }
  CK.add(sign(1.34, 1.34, (g, w, h) => { circ(g, w / 2, h / 2, w * 0.49, '#ffffff'); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; line(g, [[w / 2 + Math.cos(a) * w * 0.4, h / 2 + Math.sin(a) * w * 0.4], [w / 2 + Math.cos(a) * w * 0.45, h / 2 + Math.sin(a) * w * 0.45]], INKC, i % 3 ? 8 : 18); } }, { px: 300, at: [0, 0, 0.115], order: 2 }));
  const hnd = (l, w, z) => { const p = new THREE.Group(); p.position.z = z; p.add(world.box({ size: [w, l, 0.02], at: [0, l / 2 - 0.05, 0], color: INKC, shadow: false })); CK.add(p); return p; }; const hh = hnd(0.36, 0.07, 0.14), hm = hnd(0.52, 0.05, 0.165);
  const zeroP = pill(1.5, 0.46, '0 HOURS', { bg: VER, at: [0, 2.05, 3.35], order: 6 }); set.add(zeroP);
  // the shortcut door, standing free in the hall
  const DR = new THREE.Group(); DR.position.set(0, 0, 1.6); set.add(DR);
  for (const [s, a] of [[[0.14, 2.35, 0.2], [-0.66, 1.17, 0]], [[0.14, 2.35, 0.2], [0.66, 1.17, 0]], [[1.46, 0.14, 0.2], [0, 2.4, 0]]]) DR.add(world.box({ size: s, at: a, color: '#ffffff' }));
  const glowD = world.quad({ size: [1.18, 2.32], at: [0, 1.17, -0.04], material: world.flat({ map: world.drawnTexture(64, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff3c0'); gr.addColorStop(1, '#ffc23a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), color: '#f4f4f4' }) }); DR.add(glowD);
  const leaf = new THREE.Group(); leaf.position.set(-0.59, 0, 0.04); DR.add(leaf); leaf.add(world.box({ size: [1.18, 2.32, 0.07], at: [0.59, 1.17, 0], color: COB })); for (const y of [0.68, 1.68]) leaf.add(world.box({ size: [0.82, 0.74, 0.03], at: [0.59, y, 0.04], color: '#3a5cf2' })); { const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), toon(BUT)); k.position.set(1.06, 1.12, 0.09); leaf.add(k); }
  const scP = pill(1.65, 0.44, 'SHORTCUT', { bg: BUT, fg: INKC, rim: '#ffffff', at: [0, 2.78, 0.1], order: 6 }); DR.add(scP);
  // picks: one tile leaves each room
  const picks = MON.map((_, i) => { const g = mkTile(i, 0.95); const tk = sign(0.26, 0.26, (q, w, h) => { circ(q, w / 2, h / 2, w * 0.48, '#ffffff'); circ(q, w / 2, h / 2, w * 0.4, MINT); line(q, [[w * 0.3, h * 0.52], [w * 0.44, h * 0.66], [w * 0.71, h * 0.36]], '#ffffff', w * 0.1); }, { px: 500, at: [0.27, 0.34, 0.06], order: 6 }); g.add(tk); set.add(g); return { g, tk }; });
  set.add(fx.burst({ at: [0, 2.4, EZ + 0.5], t0: T.beats, count: 44, speed: 3, gravity: 4, life: 0.8, color: '#ffe08a', mote: 0.05, intensity: 1.3, dir: [0, 0.2, 1], cone: 1.3, seed: 3 }));
  set.add(world.ambient({ sky: '#ffffff', ground: '#eae6e0', intensity: 0.66 }));
  set.add(world.sun({ from: [1.2, 12, 6], to: [0, 0, -1], color: '#fff6e6', intensity: 0.27, area: 16, mapSize: 2048 }));
  const wq = new THREE.Color();
  set.onUpdate((t) => {
    rooms.forEach(({ mats, spill, p, blade }, i) => { blade.visible = !(t > 13.8 && t < 14.78); const v = lightOf(i, t); mats.forEach(([m, b]) => m.color.copy(b).multiplyScalar(v)); spill.visible = v > 0.7; p.rotation.y = Math.sin(t * 1.3 + i) * 0.22; p.position.y = 0.44 + Math.abs(Math.sin(t * 2.2 + i * 0.7)) * 0.05; });
    const dk = t > 5.7 && t < 7.4 ? 1 - 0.3 * P.fadeUp(t, 6.1, 0.9) : t > 34.9 && t < 36.4 ? 1 - 0.18 * P.fadeUp(t, 35.2, 0.7) : 1; wallM.color.set('#f6f3ec').multiplyScalar(dk);
    // the winner slams in, the rest falls
    const sl = E.outBack(seg(t, T.beats - 0.12, T.beats + 0.16), 1.6); big.visible = t > T.beats - 0.12; big.scale.setScalar(t < 3 ? Math.max(1e-3, sl) : 1);
    small.forEach(({ g, x, y, r, i }) => { const t0 = T.beats + 0.12 + i * 0.09, a = Math.max(0, t - t0); g.visible = t < 3.6 && a < 1.3; const hit = t > T.beats ? Math.sin((t - T.beats) * 40) * 0.05 * Math.exp(-(t - T.beats) * 5) : 0; g.position.set(x + Math.sign(x) * a * 0.25, y + hit - 4.6 * a * a, EZ + 0.08 + a * 0.9); g.rotation.set(a * 2.2, 0, r + a * (i % 2 ? 2.6 : -2.6)); });
    setS(no1, t > 2.4 && t < 5.7 ? pop(t, 2.42, 0.32) : 0);
    blank.visible = t > 5.8 && t < 8.6; setS(never, t > T.never - 0.04 && t < 8.6 ? pop(t, T.never - 0.04, 0.26, 3.4) : 0);
    // tower -> collapse
    tower.forEach((g, i) => { g.visible = t > 8.45 && t < 11.6; if (!g.visible) return; const a = Math.max(0, t - 9.93 - (11 - i) * 0.02), u = clamp01(a / 0.45), sw = Math.sin((t - 8.5) * 5) * 0.012 * i * (1 + (t - 8.5) * 0.7), o = TF[i].o; const y0 = 0.74 + i * 0.06; const f = TF[i];
      g.position.set(lerp(sw, f.x, E.outCubic(u)), lerp(y0, 0.06 + i * 0.012, u * u), lerp(3.9, f.z, E.outCubic(u))); g.rotation.set(-Math.PI / 2 + Math.sin(u * Math.PI) * 1.2, 0, o * 0.6 + u * f.r, 'XYZ'); });
    CK.visible = t > 9.9 && t < 11.6; { const sp = E.outCubic(seg(t, 9.95, T.hours + 0.2)); hh.rotation.z = -lerp(8, 12.566, sp); hm.rotation.z = -lerp(-12, 12.566, sp); const fa = Math.max(0, t - T.edit - 0.05); for (const [q, k] of [[hh, 1], [hm, 1.25]]) { q.position.y = -4.5 * fa * fa * k; q.position.x = fa * (k - 1.1) * 1.5; if (fa > 0) q.rotation.z += fa * 5 * (k - 1.1); q.visible = fa < 0.8; } }
    CK.rotation.z = Math.sin(t * 3) * 0.02; setS(zeroP, t > T.zero - 0.03 && t < 11.6 ? pop(t, T.zero - 0.03, 0.28) : 0);
    DR.visible = t > 11.5 && t < 12.78; leaf.rotation.y = -1.9 * E.outBack(seg(t, T.shortcut - 0.05, T.shortcut + 0.35), 1.2); setS(scP, t > T.heres ? pop(t, T.heres, 0.3) : 0);
    picks.forEach(({ g, tk }, i) => { g.visible = t > 12.7 && t < 14.8; if (!g.visible) return; const { side, z } = roomPos(i), t0 = 12.92 + i * 0.09, u = E.outBack(seg(t, t0, t0 + 0.32), 1.5); g.position.set(side * lerp(HX + 0.4, 0.78, u), 1.95 + (i % 4 < 2 ? 0.35 : -0.1) + bob(t, 0.03, 0.7, i * 0.2), z + 0.5 * u); g.rotation.set(0, lerp(-side * 1.5, -side * 0.22, u), 0); setS(g, 0.25 + 0.85 * u); g.visible = t > t0; setS(tk, pop(t, t0 + 0.26, 0.2)); });
  });
  return set;
}
const _tt = {}; const tileTex = (i) => (_tt[i] ??= world.drawnTexture(300, 368, (g, w, h) => drawTile(g, w, h, i)));

// ---------------------------------------------------------------- SET 2: the cobalt gallery
const WZ = -4, PC = [0, 3.7, -3.72], PW = 2.0;
const PLX = [-1.15, 0, 1.15], APP = { ed: 25.52, cap: 29.78, sty: 30.95 };
const MED = { title: 'My year', hook: 'I LEARNED TO START SCARED', words: ['I', 'learned', 'to', 'start', 'scared'], cuts: 64, fillers: ['um', 'retake', 'pause', 'uh', 'retake', 'like'], rawLength: 171, length: 60, clock: '9:41' };
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
function phoneV(t) {
  if (t < APP.ed) return t - 23.7;
  if (t < APP.cap) return 10 + 4 * pw(t, [[APP.ed, 0], [T.fillers, 0.16], [T.gone - 0.08, 0.3], [T.gone + 0.6, 0.6], [T.honest + 0.4, 0.61], [T.hook + 0.12, 0.78], [APP.cap, 0.92]]);
  if (t < APP.sty) return 20 + (t - APP.cap);
  return 30 + (t - APP.sty);
}
function gallery() {
  const set = new Set3D({
    background: '#1c38c0', fog: { color: '#2446e0', density: 0.004 },
    grade: { vignette: 0.2, vignetteColor: '#0a1450', saturation: 1.05, contrast: 1.02 },
    bloom: { strength: 0.36, radius: 0.5, threshold: 1.0 }, charTint: '#fffdfa',
  });
  const fl = world.quad({ size: [16, 14], at: [0, 0, 1], rot: [-Math.PI / 2, 0, 0], material: toon('#e4ddd0') }); fl.receiveShadow = true; set.add(fl);
  set.add(world.box({ size: [16, 9, 0.3], at: [0, 4.5, WZ - 0.15], color: COB })); set.add(world.box({ size: [16, 0.18, 0.1], at: [0, 0.09, WZ + 0.05], color: '#ffffff' }));
  for (const s of [-1, 1]) set.add(world.box({ size: [0.3, 9, 14], at: [s * 5.2, 4.5, 1], color: '#efe9de' }));
  // big paper shapes on the wall (editorial), hidden when the exhibit hangs
  const deco = new THREE.Group(); set.add(deco);
  { const q = new THREE.Mesh(new THREE.CircleGeometry(1.35, 60), toon(BUT)); q.position.set(-1.7, 3.6, WZ + 0.03); deco.add(q); const h = new THREE.Mesh(new THREE.CircleGeometry(1.2, 50, 0, Math.PI), toon('#ff8fb4')); h.position.set(2.0, 2.5, WZ + 0.035); deco.add(h); deco.add(world.box({ size: [0.7, 2.6, 0.04], at: [2.9, 5.0, WZ + 0.02], color: MINT })); }
  // stanchions with a rope
  const rope = new THREE.Group(); set.add(rope); for (const x of [-1.5, 0.1]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 14), toon(BUT)); c.position.set(x, 0.43, 0); rope.add(c); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 20), toon(BUT)); b.position.set(x, 0.03, 0); rope.add(b); const k = new THREE.Mesh(new THREE.SphereGeometry(0.06, 14, 10), toon(BUT)); k.position.set(x, 0.88, 0); rope.add(k); }
  { const pts = Array.from({ length: 14 }, (_, i) => { const u = i / 13; return new THREE.Vector3(lerp(-1.5, 0.1, u), 0.8 - 0.32 * 4 * u * (1 - u) * 0.6, 0); }); rope.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.03, 8), toon(VER))); } rope.position.set(0.5, 0, 0.1);
  // REC button plinth
  const RB = new THREE.Group(); RB.position.set(0.0, 0, 0.35); set.add(RB); RB.add(world.box({ size: [0.7, 0.85, 0.7], at: [0, 0.425, 0], color: '#ffffff' })); { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.08, 34), toon(INKC)); c.position.y = 0.89; RB.add(c); } const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.23, 0.14, 34), toon('#f0263a')); btn.position.y = 0.99; RB.add(btn);
  const recP = pill(1.0, 0.36, '● REC', { bg: '#e8203a', at: [0, 2.22, -0.4], order: 7 }); set.add(recP);
  // three plinths with one object each
  const plC = ['#ffffff', '#ffffff', '#ffffff'], OBJ = [
    () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 26, 18), toon('#ffe27a')); b.position.y = 0.42; g.add(b); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.18, 18), toon('#8a8f9c')); c.position.y = 0.13; g.add(c); const n = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.1, 18), toon('#ffe27a')); n.position.y = 0.23; g.add(n); for (let k = 0; k < 7; k++) { const a = -0.3 + (k / 6) * (Math.PI + 0.6); const r = world.box({ size: [0.03, 0.12, 0.03], at: [Math.cos(a) * 0.37, 0.42 + Math.sin(a) * 0.37, 0], color: '#ffffff', shadow: false }); r.rotation.z = a - Math.PI / 2; g.add(r); } return g; },
    () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.SphereGeometry(0.24, 26, 18), toon('#ff6f8f')); b.scale.set(1, 1.18, 1); b.position.y = 0.72; g.add(b); const k = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.08, 10), toon('#ff6f8f')); k.position.y = 0.41; g.add(k); const s = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.4, 6), toon('#ffffff')); s.position.y = 0.2; g.add(s); return g; },
    () => { const g = new THREE.Group(); const au = '#ffc22e'; const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.12, 0.34, 26), toon(au)); cup.position.y = 0.46; g.add(cup); for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.028, 10, 20), toon(au)); h.position.set(s * 0.25, 0.5, 0); g.add(h); } const st = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.18, 12), toon(au)); st.position.y = 0.22; g.add(st); g.add(world.box({ size: [0.3, 0.13, 0.22], at: [0, 0.07, 0], color: INKC })); return g; },
  ];
  const pl = PLX.map((x, i) => { const g = new THREE.Group(); g.position.set(x, 0, 0.25); set.add(g); g.add(world.box({ size: [0.5, 0.85, 0.5], at: [0, 0.425, 0], color: plC[i] })); g.add(world.box({ size: [0.56, 0.06, 0.56], at: [0, 0.88, 0], color: [BUT, '#ff8fb4', VER][i] })); const o = OBJ[i](); o.position.y = 0.91; g.add(o); return { g, o }; });
  const q3 = [['WHAT DID I', 'LEARN?', BUT, INKC], ['WHAT DID I', 'LOSE?', '#ff8fb4', INKC], ['WHAT AM I', 'PROUD OF?', VER, '#ffffff']].map(([a, b, c, f], i) => { const q = sign(1.3, 0.77, (g, w, h) => { rect(g, 5, 5, w - 10, h - 10, 20, '#ffffff'); rect(g, 18, 18, w - 36, h - 36, 12, c); txt(g, a, w / 2, h * 0.27, h * 0.15, f, { font: SERIF }); txt(g, b, w / 2, h * 0.63, fit(g, b, h * 0.42, w * 0.74), f, { font: SERIF }); }, { px: 330, at: [PLX[i] + [0.42, -0.55, -0.4][i], 2.34, -0.5], order: 6 }); set.add(q); return q; });
  const n3 = [0, 1, 2].map((i) => { const q = sign(0.36, 0.36, (g, w, h) => { circ(g, w / 2, h / 2, w * 0.48, INKC); txt(g, String(i + 1), w / 2, h * 0.54, h * 0.62, '#ffffff', { font: SERIF }); }, { px: 420, at: [PLX[i], 1.95, 0.25], order: 6 }); set.add(q); return q; });
  const oops = pill(0.95, 0.34, 'STUMBLE?', { bg: INKC, at: [0.0, 2.14, -0.35], order: 7 }), kt = pill(1.28, 0.36, 'KEEP TALKING', { bg: MINT, fg: INKC, at: [0, 2.16, -0.35], order: 7 }); set.add(oops); set.add(kt);
  // the exhibit: phone on a paper panel
  const ex = new THREE.Group(); set.add(ex); ex.add(world.box({ size: [2.75, 5.0, 0.08], at: [0, PC[1], WZ + 0.06], color: BUT })); ex.add(world.box({ size: [2.58, 4.83, 0.09], at: [0, PC[1], WZ + 0.07], color: '#f4efe6' }));
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Noah', greeting: 'Good evening', clock: '9:41', count: 12, title: 'My year', preview: noahPreview }, script: [
    { t: 0, screen: 'home', dur: 1.5 }, { t: 10, screen: 'editor', dur: 4, opts: MED }, { t: 20, screen: 'captions', dur: 1.15, opts: { words: MED.words } }, { t: 30, screen: 'styles', dur: 1.0 },
  ] }); ex.add(ph.group);
  const TLY = PC[1] - PW * 2.08 * 0.27, ctex = {};
  const chunks = ['UM', 'RETAKE', 'PAUSE', 'UH', 'RETAKE', 'LIKE'].map((lab, i) => { ctex[lab] ??= world.drawnTexture(256, 150, (g, w, h) => { rect(g, 6, 6, w - 12, h - 12, 26, '#ff5470'); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, lab, w / 2, h * 0.52, fit(g, lab, h * 0.42, w * 0.8), '#ffffff'); }); const m = world.quad({ size: [0.6, 0.35], material: world.flat({ map: ctex[lab], transparent: true, depthWrite: false, color: '#eeeeee' }) }); m.renderOrder = 6; set.add(m); const side = i % 2 ? 1 : -1; return { m, x0: -0.7 + i * 0.28, vx: side * (1.6 + (i % 3) * 0.5), vy: 1.7 + (i % 3) * 0.6, t0: T.gone + i * 0.05 }; });
  for (const [t0, y, c, s] of [[T.shifu + 0.1, PC[1], '#fff0b8', 4], [T.gone, TLY, '#ffb8a8', 60], [T.hook, PC[1] - PW * 2.08 * 0.36, '#fff0b0', 22]]) set.add(fx.burst({ at: [0, y, PC[2] + 0.3], t0, count: 40, speed: 2.6, gravity: 3, life: 0.8, color: c, mote: 0.05, intensity: 1.3, dir: [0, 0.3, 1], cone: 1.2, seed: s }));
  // twelve tiles: fly into the phone, then two walls that fold into one phone
  const tiles = MON.map((_, i) => { const g = new THREE.Group(); g.add(world.box({ size: [0.62, 0.76, 0.05], color: '#ffffff' })); for (const k of [1, -1]) g.add(world.quad({ size: [0.62, 0.76], at: [0, 0, k * 0.029], rot: [0, k < 0 ? Math.PI : 0, 0], material: world.flat({ map: tileTex(i), color: '#eeeeee', alphaTest: 0.5 }) })); return g; });
  const FO = [0, 2.35, -0.6], wings = [-1, 1].map((s) => { const g = new THREE.Group(); g.position.set(...FO); set.add(g); g.add(world.box({ size: [1.42, 2.6, 0.06], at: [s * 0.73, 0, -0.06], color: '#f4efe6' })); g.add(world.box({ size: [1.46, 0.07, 0.24], at: [s * 0.73, -1.33, 0.04], color: BUT })); g.add(world.box({ size: [1.46, 0.07, 0.24], at: [s * 0.73, 1.33, 0.04], color: BUT })); return g; });
  const wslot = MON.map((_, i) => { const s = i % 2 ? 1 : -1, r = Math.floor(i / 2); const q = new THREE.Group(); wings[(s + 1) / 2].add(q); q.position.set(s * (0.39 + (r % 2) * 0.68), 0.84 - Math.floor(r / 2) * 0.84, 0.0); return q; });
  const rp = recapPhone(1.35); rp.position.set(FO[0], FO[1], FO[2]); set.add(rp);
  const l12 = pill(1.7, 0.42, '12 MONTHS', { bg: '#ffffff', fg: INKC, rim: BUT, at: [0, FO[1] + 1.66, FO[2] + 0.35], order: 7 }), l1 = pill(1.15, 0.38, '1 REEL', { bg: MINT, fg: INKC, at: [0, FO[1] + 1.62, FO[2] + 0.2], order: 7 }); set.add(l12); set.add(l1);
  const m20 = new THREE.Group(); m20.position.set(0.52, FO[1] + 0.95, FO[2] + 0.4); set.add(m20); m20.add(sign(1.1, 1.1, (g, w, h) => { circ(g, w / 2, h / 2, w * 0.49, '#ffffff'); circ(g, w / 2, h / 2, w * 0.44, VER); txt(g, '20', w / 2, h * 0.42, h * 0.4, '#ffffff', { font: SERIF }); txt(g, 'MINUTES', w / 2, h * 0.69, h * 0.12, '#ffffff'); }, { px: 330, order: 8 }));
  // end
  const sv = sign(0.56, 0.72, (g, w, h) => { g.fillStyle = VER; g.beginPath(); g.moveTo(w * 0.14, h * 0.05); g.lineTo(w * 0.86, h * 0.05); g.lineTo(w * 0.86, h * 0.94); g.lineTo(w * 0.5, h * 0.72); g.lineTo(w * 0.14, h * 0.94); g.closePath(); g.fill(); g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.lineJoin = 'round'; g.stroke(); txt(g, 'SAVE', w / 2, h * 0.38, h * 0.16, '#ffffff'); }, { px: 400, at: [0.44, 2.18, -0.4], order: 7 }); set.add(sv);
  const end = new THREE.Group(); end.position.set(0, 3.25, -1.8); end.scale.setScalar(0.95); set.add(end); const ec = sign(1.9, 0.5, (g, w, h) => txt(g, 'Comment', w / 2, h * 0.52, h * 0.82, '#ffffff', { font: SERIF }), { px: 280, at: [0, 0.86, 0.02], order: 7 }); end.add(ec);
  const kw = sign(3.0, 1.1, (g, w, h) => { rect(g, 6, 6, w - 12, h - 12, 24, '#ffffff'); rect(g, 26, 26, w - 52, h - 52, 14, BUT); txt(g, 'RECAP', w / 2, h * 0.54, fit(g, 'RECAP', h * 0.78, w * 0.84), INKC, { font: SERIF }); }, { px: 260, order: 7 }); end.add(kw);
  const st = pill(2.35, 0.34, 'ShifuCut · on the App Store', { bg: INKC, fg: '#ffffff', rim: '#ffffff', at: [0, -0.8, 0.02], order: 7 }); end.add(st);
  set.add(P.confetti({ at: [0, 3.4, -3.3], t0: T.key, count: 120, speed: 3.2, gravity: 3, life: 1.6, colors: [BUT, VER, MINT, '#ff8fb4'], seed: 9 }));
  set.add(P.confetti({ at: [0, 2.6, -3.0], t0: T.recaps, count: 90, speed: 2.6, gravity: 2.4, life: 1.6, colors: [BUT, VER, MINT, '#ff8fb4'], seed: 19 }));
  set.add(fx.burst({ at: [0, 1.15, 0.35], t0: T.record, count: 30, speed: 2.4, gravity: 5, life: 0.6, color: '#ffc0b0', mote: 0.045, intensity: 1.2, dir: [0, 1, 0.2], cone: 1.2, seed: 8 }));
  set.add(fx.burst({ at: [FO[0], FO[1], FO[2] + 0.4], t0: T.one3, count: 44, speed: 3, gravity: 2, life: 0.8, color: '#fff0b8', mote: 0.05, intensity: 1.3, dir: [0, 0, 1], cone: 1.4, seed: 28 }));
  set.add(world.ambient({ sky: '#ffffff', ground: '#c8c4d8', intensity: 0.62 }));
  set.add(world.sun({ from: [-3.5, 9, 7], to: [0, 1, -2], color: '#fff4e2', intensity: 0.32, area: 10, mapSize: 2048 }));
  set.onUpdate((t) => {
    const app = t > 23.5 && t < 31.9; ex.visible = app; deco.visible = !app && t < 39.58;
    rope.visible = t > 21.7 && t < 22.56; rope.rotation.z = t > T.stumble ? -0.18 * E.outBack(seg(t, T.stumble, T.stumble + 0.25)) : 0;
    RB.visible = t > 14.6 && t < 15.95; btn.position.y = 0.99 - (t > T.record ? 0.075 * Math.exp(-(t - T.record) * 4) + 0.02 : 0); setS(recP, t > T.record && t < 15.95 ? pop(t, T.record, 0.25) : 0);
    pl.forEach(({ g, o }, i) => { g.visible = t > 15.9 && t < 21.82 && (t < 18.04 || i === (t < 19.25 ? 0 : t < 20.41 ? 1 : 2)); g.position.y = lerp(-1.9, 0, E.outBack(seg(t, T.answer + i * 0.16, T.answer + 0.4 + i * 0.16), 1.1)); o.rotation.y = Math.sin(t * 1.4 + i) * 0.5; const w = [T.learn, T.lose, T.proud][i], b = t > w ? Math.exp(-(t - w) * 5) : 0; o.scale.setScalar(0.95 + b * 0.25); if (i === 1) { const a = Math.max(0, t - T.lose); o.position.x = a * 0.55 + a * a * 0.3; } o.position.y = 0.91 + (i === 1 && t > T.lose ? (t - T.lose) * 0.55 + (t - T.lose) ** 2 * 0.7 : 0); setS(n3[i], t > T.answer && t < 18.06 ? pop(t, T.three + i * 0.14, 0.25) : 0); setS(q3[i], t > w - 0.1 && t < [19.26, 20.42, 21.82][i] ? pop(t, w - 0.1, 0.28) : 0); });
    setS(oops, t > T.stumble && t < 22.56 ? pop(t, T.stumble, 0.25) : 0); oops.rotation.z = 0.08; setS(kt, t > T.keep - 0.03 && t < 23.56 ? pop(t, T.keep - 0.03, 0.28) : 0);
    if (app) { ph.tick(phoneV(t)); ph.group.rotation.set(0, Math.sin(t * 0.5) * 0.025, 0); }
    chunks.forEach(({ m, x0, vx, vy, t0 }) => { const a = t - t0; m.visible = a > 0 && a < 0.9; if (!m.visible) return; m.position.set(x0 + vx * a, TLY + vy * a - 3.5 * a * a, PC[2] + 0.25 + a * 2.1); m.rotation.z = vx * a * 0.6; setS(m, E.outBack(seg(a, 0, 0.15), 2) * clamp01(1.3 - a * 1.25)); });
    // tiles
    const fly = t > 23.5 && t < 25.5, book = t > 31.85 && t < 33.05;
    wings.forEach((g, k) => { g.visible = book; const s = k ? 1 : -1; const cl = E.inOutCubic(seg(t, 32.42, T.one3 + 0.02)); g.rotation.y = -s * lerp(0.42, 1.55, cl); g.scale.setScalar(pop(t, 31.88, 0.3) * lerp(1, 0.62, cl)); });
    tiles.forEach((g, i) => {
      if (book) { if (g.parent !== wslot[i]) wslot[i].add(g); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); setS(g, pop(t, 31.95 + i * 0.035, 0.22)); return; }
      if (g.parent !== set.scene && g.parent !== wings[0].parent) wings[0].parent.add(g); g.visible = fly; if (!fly) return;
      const s = i % 2 ? 1 : -1, t0 = 23.66 + i * 0.085, u = E.inCubic(seg(t, t0, t0 + 0.6)), sx = s * (0.95 + (i % 3) * 0.35), sy = 1.7 + (i % 4) * 0.62, sz = -1.4 - (i % 3) * 0.4;
      g.position.set(lerp(sx, PC[0], u), lerp(sy, PC[1] - 0.1, u) + Math.sin(u * Math.PI) * 0.7, lerp(sz, PC[2] + 0.12, u)); g.rotation.set(0, 0, s * (0.16 + u * 2.2)); setS(g, u >= 1 ? 0 : 1.05 * (1 - u * 0.75));
    });
    const r1 = t > T.one3 - 0.02 && t < 35.02; setS(rp, r1 ? pop(t, T.one3 - 0.02, 0.32) : 0); if (r1) rp.userData.tick(t); rp.rotation.set(0, Math.sin((t - 33) * 1.6) * 0.16, 0);
    setS(l12, t > T.twelve2 && t < 32.9 ? P.win(t, T.twelve2, 32.7) : 0); setS(l1, t > T.reel - 0.04 && t < 33.84 ? pop(t, T.reel - 0.04, 0.26) : 0); setS(m20, t > T.twenty - 0.03 && t < 35.02 ? pop(t, T.twenty - 0.03, 0.3) : 0); m20.rotation.z = -0.1;
    setS(sv, t > T.save - 0.03 && t < 39.6 ? pop(t, T.save - 0.03, 0.3) : 0); sv.position.y = 2.18 + bob(t, 0.025, 0.8);
    setS(ec, t > T.comment - 0.03 ? pop(t, T.comment - 0.03, 0.26) : 0); setS(kw, t > T.key - 0.05 ? pop(t, T.key - 0.05, 0.28) : 0); setS(st, t > T.key + 0.06 ? pop(t, T.key + 0.06, 0.22) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- shots
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const GEAR = {};
const hideGear = () => { for (const k in GEAR) GEAR[k].visible = false; };
const holdPhone = (ctx) => { GEAR.ph ??= (() => { const g = new THREE.Group(), p = recapPhone(0.44); p.position.set(0, 0.3, 0.1); g.add(p); g.userData.tick = p.userData.tick; return g; })(); GEAR.ph.visible = true; GEAR.ph.userData.tick(ctx.t); P.wear(ctx.cast.noah, 'R', GEAR.ph); };
const noah = (t0, at, track = [], extra = {}) => ({ at, face: 0, track: [{ t: t0, pose: 'stand', expr: 'happy', at }, ...track], ...extra });
const TA = ['holdOut', { headTilt: 6 }], TB = ['shrug', { headTilt: -5 }], TC = ['point', { headTilt: 4 }];
const sweater = (g, w, h) => { g.fillStyle = '#ebe6df'; g.fillRect(0, h * 0.42, w, h * 0.05); g.fillRect(0, h * 0.5, w, h * 0.025); g.fillStyle = '#ffe2d8'; g.fillRect(0, h * 0.05, w, h * 0.06); };

export default defineVideo({
  cast: {
    noah: { size: 0.5, body: { color: VER, pattern: sweater, width: 0.62 }, hair: { style: 'cap', color: '#5a3420' }, expr: 'happy' },
    ivy: { size: 0.49, body: { color: MINT, pattern: 'plain', width: 0.58 }, hair: { style: 'bun', color: '#c9772e' }, expr: 'happy' },
    omar: { size: 0.51, body: { color: '#dfe0ee', pattern: 'grid', accent: '#8a94c8', width: 0.66 }, hair: { style: 'none' }, hat: { style: 'beanie', color: LIL, band: '#8a6ad8' }, expr: 'happy' },
  },
  sets: { hall, gallery },
  shots: [
    // ---- A. the museum of your year
    cut({ id: 'walk', set: 'hall', start: 0,
      camera: [{ t: 0, pos: [0.55, 1.35, 5.9], look: [0, 1.72, -3], fov: 66, push: 0, arc: 0 }, { t: 0.02, frames: 50, pos: [-0.35, 1.55, 6.7], look: [0, 1.72, -3], fov: 66, push: 0, arc: 0, ease: 'linear' }],
      actors: { noah: { at: [0, 0, 1.6], face: 0, track: [...P.walk({ from: [0, 0, 1.6], to: [0, 0, 3.4], t0: 0, t1: 1.6, every: 4, face: 0 }).map((k, i) => ({ ...k, pose: [k.pose, { headTurn: i % 6 < 3 ? 22 : -22, headNod: -6 }], expr: i < 2 ? 'surprised' : 'excited' }))] } },
    }),
    cut({ id: 'beats', set: 'hall', start: 1.46,
      camera: [{ t: 1.4, pos: [-0.7, 1.8, -8.5], look: [0, 1.75, EZ], fov: 58, push: 0.06, arc: 5 }],
      update: P.camFx({ hits: [T.beats], hitAmp: 0.09, punch: [[T.phone, 0.08, 0.2]] }),
    }),
    cut({ id: 'flight', set: 'hall', start: 3.66,
      camera: [{ t: 3.6, pos: [0, 1.9, 8.2], look: [0, 1.9, EZ], fov: 78, push: 0, arc: 0 }, { t: 3.62, frames: 46, pos: [0, 1.95, -9.5], look: [0, 1.75, EZ], fov: 60, push: 0.03, arc: 0, ease: 'inOutCubic' }],
      update: P.camFx({ dutch: (t) => 7 * Math.sin(Math.PI * seg(t, 3.66, 5.1)) }),
    }),
    cut({ id: 'dark', set: 'hall', start: 5.74,
      camera: [{ t: 5.7, pos: [-0.6, 1.55, 6.9], look: [0.05, 1.65, 0], fov: 62, push: 0.05, arc: 3 }],
      actors: { noah: noah(5.6, [0, 0, 3.7], [{ t: 5.6, pose: ['shrug', { headTurn: 14 }], expr: 'neutral' }, { t: 6.4, pose: ['stand', { headTurn: -20 }], expr: 'worried' }, { t: T.most + 0.1, pose: ['sitSlump', { legL: [4, 0, 4, 0], legR: [4, 0, 4, 0] }], expr: 'sad' }]) },
    }),
    cut({ id: 'never', set: 'hall', start: 7.36,
      camera: [{ t: 7.3, pos: [0.7, 1.8, -9.8], look: [0, 1.75, EZ], fov: 56, push: 0.1, arc: -4 }],
      update: P.camFx({ hits: [T.never], hitAmp: 0.05 }),
    }),
    cut({ id: 'tower', set: 'hall', start: 8.52,
      camera: [{ t: 8.47, pos: [2.05, 1.5, 5.75], look: [-0.05, 1.36, 3.5], fov: 62, push: 0.06, arc: 5 }],
      update: P.camFx({ shake: 0.012 }),
      actors: { noah: noah(8.4, [0, 0, 3.15], P.loop({ t0: 8.4, t1: 9.96, poses: [['carry', { tilt: 5, headTurn: -20 }], ['carry', { tilt: -5, headTurn: 20 }]], every: 5, expr: 'worried' })) },
    }),
    cut({ id: 'zero', set: 'hall', start: 9.94,
      camera: [{ t: 9.9, pos: [-0.8, 1.5, 7.0], look: [0, 1.95, 3.1], fov: 60, push: 0.06, arc: 4 }],
      update: P.camFx({ hits: [T.zero, T.edit + 0.35], hitAmp: 0.05, punch: [[T.hours, 0.06, 0.18]] }),
      actors: { noah: noah(9.8, [0, 0, 3.0], [{ t: 9.8, pose: 'shock', expr: 'surprised' }, { t: T.hours + 0.1, pose: ['shrug', { headTilt: 8 }], expr: 'worried' }, { t: T.edit + 0.3, pose: ['facepalm', {}], expr: 'closed' }]) },
    }),
    cut({ id: 'door', set: 'hall', start: 11.56,
      camera: [{ t: 11.5, pos: [0.9, 1.45, 6.1], look: [0.2, 1.42, 1.6], fov: 58, push: 0.12, arc: -5 }],
      update: P.camFx({ punch: [[T.shortcut, 0.07, 0.18]] }),
      actors: { noah: noah(11.4, [0.88, 0, 2.1], [{ t: 11.4, pose: ['mirror', 'point'], face: -14, expr: 'smug' }, { t: T.shortcut, pose: ['pointUp', { headTilt: 6 }], face: -6, expr: 'excited' }]) },
    }),
    // ---- B. one clip from each month
    cut({ id: 'pick1', set: 'hall', start: 12.74,
      camera: [{ t: 12.7, pos: [0.1, 1.95, 8.6], look: [0, 1.72, -3], fov: 60, push: 0, arc: 0 }, { t: 12.72, frames: 40, pos: [-0.1, 1.9, 6.8], look: [0, 1.7, -3], fov: 60, push: 0, arc: 0, ease: 'linear' }],
    }),
    cut({ id: 'pick2', set: 'hall', start: 13.84,
      camera: [{ t: 13.8, pos: [1.7, 1.75, 1.6], look: [-1.1, 1.72, -2.2], fov: 60, push: 0, arc: 0 }, { t: 13.82, frames: 28, pos: [1.7, 1.75, -0.6], look: [-1.1, 1.72, -4.4], fov: 60, push: 0, arc: 0, ease: 'linear' }],
    }),
    // ---- C. record, three questions
    cut({ id: 'rec', set: 'gallery', start: 14.76,
      camera: [{ t: 14.7, pos: [-0.8, 1.6, 2.75], look: [0, 1.5, -0.2], fov: 56, push: 0.09, arc: 4 }],
      update: P.camFx({ hits: [T.record], hitAmp: 0.06 }),
      actors: { noah: noah(14.6, [0, 0, -0.35], [{ t: 14.6, pose: ['holdUp', { headNod: 6 }], expr: 'smug' }, { t: T.record - 0.14, pose: 'armsUp' }, { t: T.record, pose: ['pointFwd', { lean: 14, armR: [6, 62, 4, 50] }], expr: 'excited' }]) },
    }),
    cut({ id: 'three', set: 'gallery', start: 15.88,
      camera: [{ t: 15.84, pos: [0.8, 1.75, 6.0], look: [0, 1.2, -0.2], fov: 56, push: 0.06, arc: -6 }],
      update: P.camFx({ hits: [T.answer + 0.35, T.answer + 0.51, T.answer + 0.67], hitAmp: 0.02 }),
      actors: { noah: noah(15.7, [-0.56, 0, -0.5], [{ t: 15.7, pose: 'shock', expr: 'surprised' }, { t: T.three + 0.2, pose: TA, expr: 'happy' }, { t: 17.1, pose: ['cheer', {}], expr: 'excited' }], { talk: [[17.1, 17.9]] }) },
    }),
    ...[['learn', 18.05, 0, 0.5, [-0.9, 1.55, 2.7], [{ t: T.learn - 0.05, pose: ['pointUp', { headTilt: 6 }], expr: 'excited' }], 3], ['lose', 19.26, 1, -0.5, [0.75, 1.45, 2.65], [{ t: T.lose, pose: ['mirror', ['holdUp', { headNod: -10, headTilt: 8 }]], expr: 'sad' }], -3], ['proud', 20.42, 2, -0.48, [0.55, 1.4, 2.65], [{ t: T.proud, pose: 'cheer', expr: 'excited' }], 4]].map(([id, start, k, dx, pos, tr, arc]) => cut({ id, set: 'gallery', start,
      camera: [{ t: start - 0.05, pos: [PLX[k] + pos[0] + dx * 0.8, pos[1], pos[2] + 0.55], look: [PLX[k] + dx * 0.8, 1.66, -0.1], fov: 56, push: 0.06, arc }],
      update: P.camFx({ punch: [[start + 0.62, 0.05, 0.16]] }),
      actors: { noah: noah(start - 0.1, [PLX[k] + dx * 1.7, 0, -0.3], [{ t: start - 0.1, pose: TA, face: dx > 0 ? -12 : 12, expr: k === 1 ? 'worried' : 'happy' }, ...tr], { talk: [[start, k === 1 ? 19.9 : start + 1.05]] }) },
    })),
    cut({ id: 'stumble', set: 'gallery', start: 21.8,
      camera: [{ t: 21.75, pos: [-0.7, 1.45, 2.4], look: [0, 1.6, -0.4], fov: 56, push: 0.08, arc: 3 }],
      update: P.camFx({ hits: [T.stumble + 0.1], hitAmp: 0.07, dutch: 7 }),
      actors: { noah: noah(21.7, [0, 0, -0.4], [{ t: 21.7, pose: ['runA', { lean: 8 }], expr: 'surprised' }, { t: T.stumble + 0.08, pose: ['cower', { lean: 14, tilt: 12, headNod: -4, headTilt: 12 }], expr: 'worried' }, { t: T.stumble + 0.3, pose: ['armsUp', { tilt: -12, headTilt: -10 }], expr: 'surprised' }]) },
    }),
    cut({ id: 'keep', set: 'gallery', start: 22.55,
      camera: [{ t: 22.5, pos: [0.65, 1.55, 2.4], look: [0, 1.6, -0.4], fov: 56, push: 0.08, arc: -4 }],
      actors: { noah: noah(22.4, [0, 0, -0.4], [{ t: 22.4, pose: TC, expr: 'excited' }, ...P.loop({ t0: 22.65, t1: 23.56, poses: [TA, TC, TB], every: 6 })], { talk: [[22.6, 23.4]] }) },
    }),
    // ---- D. ShifuCut on the wall
    cut({ id: 'import', set: 'gallery', start: 23.54,
      camera: [{ t: 23.5, pos: [-0.9, 1.9, 3.6], look: [0, 2.72, -3.7], fov: 62, push: 0.1, arc: 4 }],
      update: P.camFx({ punch: [[T.shifu, 0.07, 0.2]] }),
      actors: { noah: noah(23.4, [0.62, -0.12, -0.3], [{ t: 23.4, pose: ['pointUp', { headTilt: 6 }], face: -14, expr: 'excited' }, { t: T.shifu, pose: ['armsUp', { headTilt: -5 }] }]) },
    }),
    cut({ id: 'ed1', set: 'gallery', start: APP.ed,
      camera: [{ t: APP.ed - 0.05, pos: [-1.0, 2.75, 2.85], look: [0, 2.67, -3.72], fov: 50, push: 0.03, arc: 2 }],
      update: P.camFx({ hits: [T.gone + 0.03], hitAmp: 0.04 }),
    }),
    cut({ id: 'ed2', set: 'gallery', start: 27.5,
      camera: [{ t: 27.45, pos: [1.0, 2.8, 2.75], look: [0, 2.67, -3.72], fov: 50, push: 0.035, arc: -2 }],
      update: P.camFx({ hits: [T.hook], hitAmp: 0.03, punch: [[T.hook, 0.05, 0.2]] }),
    }),
    cut({ id: 'caps', set: 'gallery', start: APP.cap,
      camera: [{ t: APP.cap - 0.05, pos: [-0.7, 2.7, 2.8], look: [0, 2.7, -3.72], fov: 50, push: 0.04, arc: 3 }],
      update: P.camFx({ punch: [[T.captions, 0.03, 0.16]] }),
    }),
    cut({ id: 'styles', set: 'gallery', start: APP.sty,
      camera: [{ t: APP.sty - 0.05, pos: [0.7, 2.72, 2.7], look: [0, 2.7, -3.72], fov: 50, push: 0.05, arc: -3 }],
    }),
    // ---- E. the gallery folds into one phone
    cut({ id: 'fold', set: 'gallery', start: 31.88,
      camera: [{ t: 31.83, pos: [0.5, 2.5, 5.0], look: [0, 1.95, -0.6], fov: 58, push: 0.05, arc: -6 }],
      update: P.camFx({ punch: [[T.one3, 0.1, 0.2]], hits: [T.one3], hitAmp: 0.04 }),
    }),
    cut({ id: 'twenty', set: 'gallery', start: 33.84,
      camera: [{ t: 33.8, pos: [-0.8, 2.3, 3.7], look: [0.08, 1.98, -0.6], fov: 58, push: 0.07, arc: 5 }],
      update: P.camFx({ hits: [T.twenty], hitAmp: 0.03 }),
    }),
    cut({ id: 'forget', set: 'hall', start: 35.0,
      camera: [{ t: 34.95, pos: [0.5, 1.5, 7.6], look: [0, 1.62, 0], fov: 62, push: 0.05, arc: -3 }],
      actors: {
        omar: { at: [-0.62, 0, 3.6], face: 12, track: [{ t: 34.9, pose: ['think', {}], expr: 'suspicious' }, { t: 35.5, pose: ['shrug', { headTilt: 8 }], expr: 'worried' }] },
        ivy: { at: [0.6, 0, 3.2], face: -14, track: [{ t: 34.9, pose: ['think', { headTilt: -8 }], expr: 'skeptical' }, { t: 35.7, pose: ['shrug', { headTilt: -8 }], expr: 'neutral' }] },
      },
    }),
    cut({ id: 'remember', set: 'gallery', start: 36.34,
      camera: [{ t: 36.3, pos: [-0.5, 1.55, 3.0], look: [0, 1.52, -0.6], fov: 58, push: 0.08, arc: 5 }],
      update: P.chain(holdPhone, P.camFx({ punch: [[T.recaps, 0.06, 0.18]] })),
      actors: {
        noah: noah(36.2, [-0.2, 0, -0.55], [{ t: 36.2, pose: ['holdUp', { armR: [40, 40, 150, 26], headTilt: 6 }], expr: 'happy' }, { t: T.recaps, pose: ['holdUp', { armR: [40, 40, 150, 26], headTilt: -4 }], expr: 'excited' }]),
        ivy: { at: [0.42, 0, -0.9], face: -14, track: P.react('laugh', 36.2, { dur: 1.9 }) },
        omar: { at: [0.98, 0, -1.0], face: -20, track: [{ t: 36.2, pose: ['shock', {}], expr: 'happy' }, ...P.loop({ t0: 36.7, t1: 38.05, poses: [['shrug', { headTilt: -8 }], ['shrug', { headTilt: 8 }]], every: 4, expr: 'excited' })] },
      },
    }),
    // ---- F. save + comment
    cut({ id: 'save', set: 'gallery', start: 38.02,
      camera: [{ t: 37.97, pos: [-0.6, 1.5, 2.45], look: [0.05, 1.62, -0.5], fov: 55, push: 0.05, arc: 4 }],
      update: P.camFx({ punch: [[T.save, 0.05, 0.16]] }),
      actors: { noah: noah(37.9, [-0.06, 0, -0.5], [{ t: 37.9, pose: ['mirror', ['pointUp', { headTilt: -6 }]], expr: 'excited' }, { t: 38.9, pose: ['mirror', ['holdUp', { headTilt: 5 }]], expr: 'happy' }]) },
    }),
    cut({ id: 'key', set: 'gallery', start: 39.6,
      camera: [{ t: 39.55, pos: [0.3, 1.5, 3.6], look: [0, 2.08, -1.2], fov: 60, push: 0.04, arc: -3 }],
      update: P.camFx({ punch: [[T.key, 0.05, 0.2]], hits: [T.key], hitAmp: 0.03 }),
      actors: { noah: noah(39.5, [0, 0, -0.4], [{ t: 39.5, pose: 'wave1', expr: 'happy' }, { t: T.key, pose: ['cheer', {}], expr: 'excited' }]) },
    }),
  ].map((o) => ({ ...o, update: P.chain(hideGear, o.update) })),
  fx: [
    fx.flash({ t: T.beats, frames: 3, strength: 0.15, bloom: 0.2, color: '#fff0c8' }),
    fx.flash({ t: T.one3, frames: 3, strength: 0.18, bloom: 0.25, color: '#fff6dc' }),
    fx.flash({ t: T.key, frames: 3, strength: 0.16, bloom: 0.25, color: '#fff0c8' }),
  ],
  audio: {
    vo: 'audio/vo.mp3', tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 21, sections: [{ t: T.key - 0.1, gainDb: 2 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -17 }, { t: T.one, file: 'audio/sparkle.wav', peakDb: -20 }, { t: T.beats, file: 'audio/hit.wav', peakDb: -13 }, ...[0, 1, 2, 3].map((i) => ({ t: 2.15 + i * 0.16, file: 'audio/thud.wav', peakDb: -22 })), { t: 2.42, file: 'audio/ding.wav', peakDb: -18 },
      { t: 3.75, file: 'audio/whoosh.wav', peakDb: -16 }, { t: 5.05, file: 'audio/sparkle.wav', peakDb: -20 }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ t: 6.02 + i * 0.2, file: 'audio/click.wav', peakDb: -20 })), { t: T.never, file: 'audio/punch.wav', peakDb: -14 },
      { t: 8.52, file: 'audio/swoosh.wav', peakDb: -22 }, { t: 9.96, file: 'audio/thud.wav', peakDb: -16 }, { t: 10.12, file: 'audio/thud.wav', peakDb: -18 }, { t: T.hours, file: 'audio/bell.wav', peakDb: -20 }, { t: T.edit + 0.4, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.heres, file: 'audio/pop.wav', peakDb: -18 }, { t: T.shortcut, file: 'audio/sparkle.wav', peakDb: -16 }, ...[0, 2, 4, 6, 8, 10].map((i) => ({ t: 13.0 + i * 0.09 + 0.1, file: 'audio/pop.wav', peakDb: -21 })), { t: 13.84, file: 'audio/swoosh.wav', peakDb: -21 }, { t: 14.55, file: 'audio/ding.wav', peakDb: -19 },
      { t: T.record, file: 'audio/click.wav', peakDb: -12 }, { t: T.record + 0.02, file: 'audio/shutter.wav', peakDb: -17 }, ...[0, 1, 2].map((i) => ({ t: T.answer + 0.32 + i * 0.16, file: 'audio/thud.wav', peakDb: -17 })),
      { t: T.learn - 0.08, file: 'audio/pop.wav', peakDb: -17 }, { t: T.lose - 0.08, file: 'audio/bubble.wav', peakDb: -17 }, { t: T.proud - 0.08, file: 'audio/sparkle.wav', peakDb: -16 }, { t: T.stumble + 0.06, file: 'audio/thud.wav', peakDb: -15 }, { t: T.keep, file: 'audio/ding.wav', peakDb: -19 },
      { t: 23.6, file: 'audio/whoosh.wav', peakDb: -18 }, { t: T.shifu + 0.1, file: 'audio/poof.wav', peakDb: -18 }, { t: T.fillers, file: 'audio/click.wav', peakDb: -22 }, { t: T.retakes, file: 'audio/click.wav', peakDb: -22 }, { t: T.gone, file: 'audio/snip.wav', peakDb: -13 }, { t: T.gone + 0.12, file: 'audio/poof.wav', peakDb: -20 },
      { t: 28.5, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.hook, file: 'audio/hit.wav', peakDb: -15 }, { t: T.captions, file: 'audio/pop.wav', peakDb: -21 }, { t: T.captions + 0.3, file: 'audio/pop.wav', peakDb: -22 }, { t: APP.sty, file: 'audio/swoosh.wav', peakDb: -23 },
      { t: T.twelve2, file: 'audio/pop.wav', peakDb: -19 }, { t: 32.45, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.one3, file: 'audio/hit.wav', peakDb: -15 }, { t: T.twenty, file: 'audio/ding.wav', peakDb: -16 }, { t: 35.1, file: 'audio/swoosh.wav', peakDb: -24 }, { t: T.remember, file: 'audio/sparkle.wav', peakDb: -18 }, { t: T.recaps, file: 'audio/poof.wav', peakDb: -21 },
      { t: T.save, file: 'audio/pop.wav', peakDb: -17 }, { t: T.comment, file: 'audio/pop.wav', peakDb: -20 }, { t: T.key, file: 'audio/hit.wav', peakDb: -13 }, { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
