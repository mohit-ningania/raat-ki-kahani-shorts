// saal-ka-recap: "Saal khatam hone mein bas kuch din bache hain..." (keyword RECAP).
// Terrace at night, string lights, city. Twelve illustrated month cards circle Tara; one clip from each,
// a one-breath talk to camera (seekha / khoya / paaya), the real ShifuCut app over the city, friends watch the
// recap on a bedsheet screen. v2 quality rules (videos/_pro/QUALITY.md).
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, popOut, seg, E, setS, bob, txt, rr, fit, toon, clamp01, lerp } = P;
// white paint just under the bloom threshold: signs stay crisp
const dim = (q) => { q.material.color.multiplyScalar(0.88); return q; };
const sign = (...a) => dim(P.sign(...a)), pill = (...a) => dim(P.pill(...a));
const neon = (c, I = 1.0) => P.neon(c, Math.min(I, 1.25));

// ---------------------------------------------------------------- word times (words.json)
const T = {
  saal: 0.16, kuch: 1.6, bache: 2.0, aur: 2.88, sabse: 3.84, share: 4.64, reel: 5.36, mera: 6.44, poora: 6.8, saal2: 7.2, ek: 7.68, minute: 7.84,
  problem: 8.75, barah: 9.68, footage: 10.42, time: 11.24, zero: 11.68, toh: 12.36, aise: 12.56, karo: 12.8, har: 13.52, clip: 14.56, chuno: 14.76,
  phir: 15.33, camera: 15.52, on: 15.92, ek2: 16.8, saans: 17.04, bolo: 17.4, seekha: 18.8, khoya: 19.6, paaya: 20.44,
  galti: 21.28, rukna: 21.92, mat: 22.28, sab: 22.88, shifu: 23.48, daalo: 24.08, fillers: 24.8, katenge: 25.16, retakes: 25.84, hatenge: 26.24,
  tumhari: 26.96, sachchi: 28.04, hook: 28.72, jaayegi: 29.16, captions: 29.96, khud: 30.5, barah2: 31.28, reel2: 32.4, bees: 32.88,
  log: 33.84, bhool: 34.44, recap: 35.44, yaad: 35.96, save: 37.12, comment: 38.0, key: 38.72,
};
const MARI = '#ffb02e', RANI = '#ff4f86', NIGHT = '#1a1240', INKC = '#1c1230', LILAC = '#b9a4ff', TEAL = '#35c8c0', CREAM = '#fff4e2', GREEN = '#2fcf8a';
const MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// ---------------------------------------------------------------- 2D art
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const poly = (g, pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
const line = (g, pts, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
const heart = (g, x, y, s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * 0.8); g.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.7, y - s * 1.2, x, y - s * 0.35); g.bezierCurveTo(x + s * 0.7, y - s * 1.2, x + s * 1.5, y - s * 0.2, x, y + s * 0.8); g.fill(); };
const star = (g, x, y, r, c, n = 5, k = 0.45) => poly(g, Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), c);
const bg = (g, w, h, a, b) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h); };
// one memory per month (w x h box, about 4:5)
const ART = [
  (g, w, h) => { bg(g, w, h, '#4aa8ff', '#bfe6ff'); // Jan: patang
    const kite = (x, y, s, a, b) => { poly(g, [[x, y - s], [x + s * 0.8, y], [x, y + s], [x - s * 0.8, y]], a); poly(g, [[x, y - s], [x + s * 0.8, y], [x, y + s]], b); line(g, [[x, y + s], [x - s * 0.3, y + s * 1.35], [x + s * 0.2, y + s * 1.6]], b, w * 0.016); };
    line(g, [[w * 0.62, h * 0.34], [w * 0.46, h * 0.7], [w * 0.2, h]], '#ffffff', w * 0.01); kite(w * 0.62, h * 0.33, w * 0.22, '#ff4f5e', '#ffb02e'); kite(w * 0.24, h * 0.6, w * 0.12, '#7c4ddb', '#ff7ac0'); },
  (g, w, h) => { bg(g, w, h, '#ff9ab8', '#ffd9e2'); heart(g, w * 0.4, h * 0.42, w * 0.2, '#e8284f'); heart(g, w * 0.68, h * 0.62, w * 0.13, '#ff5a7a'); heart(g, w * 0.72, h * 0.24, w * 0.07, '#ffffff'); heart(g, w * 0.2, h * 0.74, w * 0.07, '#ffffff'); },
  (g, w, h) => { bg(g, w, h, '#fff7ea', '#ffe9f2'); const r = mulberry32(5); const c = ['#ff3d8b', '#ffb02e', '#22b8ff', '#36c96b', '#8a4dff']; // Mar: holi
    for (let i = 0; i < 5; i++) { const x = w * (0.2 + 0.62 * ((i * 0.37) % 1)), y = h * (0.2 + 0.6 * ((i * 0.61) % 1)); circ(g, x, y, w * 0.15, c[i]); for (let k = 0; k < 9; k++) { const a = r() * 6.28, d = w * (0.15 + r() * 0.12); circ(g, x + Math.cos(a) * d, y + Math.sin(a) * d, w * (0.015 + r() * 0.03), c[i]); } } },
  (g, w, h) => { bg(g, w, h, '#ffd98a', '#fff0c8'); [['#3b6ee8', 0.72, 0], ['#e8503b', 0.6, 0.05], ['#2fa56a', 0.48, -0.03]].forEach(([c, y, dx]) => { g.fillStyle = c; rr(g, w * (0.18 + dx), h * y, w * 0.62, h * 0.11, 10); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(w * (0.24 + dx), h * (y + 0.045), w * 0.5, h * 0.02); }); // Apr: exam
    g.save(); g.translate(w * 0.62, h * 0.28); g.rotate(-0.6); g.fillStyle = '#ffb02e'; g.fillRect(-w * 0.26, -w * 0.035, w * 0.44, w * 0.07); poly(g, [[w * 0.18, -w * 0.035], [w * 0.18, w * 0.035], [w * 0.27, 0]], '#4a3020'); g.fillStyle = '#ff7a9a'; g.fillRect(-w * 0.31, -w * 0.035, w * 0.05, w * 0.07); g.restore(); },
  (g, w, h) => { bg(g, w, h, '#ffe14a', '#fff3a8'); const m = (x, y, s, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#ff9a1f'; g.beginPath(); g.ellipse(0, 0, s, s * 0.74, 0, 0, 7); g.fill(); g.fillStyle = '#ff6b3d'; g.beginPath(); g.ellipse(-s * 0.3, -s * 0.2, s * 0.45, s * 0.3, 0, 0, 7); g.fill(); g.restore(); poly(g, [[x + s * 0.3, y - s * 0.7], [x + s * 1.0, y - s * 1.15], [x + s * 0.75, y - s * 0.5]], '#3aa84a'); }; m(w * 0.4, h * 0.42, w * 0.24, -0.3); m(w * 0.66, h * 0.68, w * 0.18, 0.4); }, // May: aam
  (g, w, h) => { bg(g, w, h, '#ff9a5a', '#ffe0b0'); circ(g, w * 0.66, h * 0.3, w * 0.13, '#fff3c8'); poly(g, [[0, h], [w * 0.05, h * 0.62], [w * 0.34, h * 0.32], [w * 0.66, h * 0.72], [w * 0.8, h]], '#6a5acd'); poly(g, [[w * 0.24, h * 0.42], [w * 0.34, h * 0.32], [w * 0.45, h * 0.46], [w * 0.34, h * 0.44]], '#ffffff'); poly(g, [[w * 0.3, h], [w * 0.72, h * 0.5], [w * 1.1, h]], '#4a3fa0'); poly(g, [[w * 0.38, h], [w * 0.5, h * 0.78], [w * 0.56, h * 0.78], [w * 0.66, h]], '#ffdf9a'); }, // Jun: pahaad
  (g, w, h) => { bg(g, w, h, '#2f8f9a', '#7ed0c8'); const r = mulberry32(8); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h; line(g, [[x, y], [x - w * 0.02, y + h * 0.06]], '#d8fbff', w * 0.012); } g.fillStyle = '#ff4f5e'; g.beginPath(); g.arc(w / 2, h * 0.5, w * 0.32, Math.PI, 0); g.fill(); g.fillStyle = '#ffb02e'; g.beginPath(); g.ellipse(w / 2, h * 0.5, w * 0.11, w * 0.32, 0, Math.PI, 0); g.fill(); line(g, [[w / 2, h * 0.5], [w / 2, h * 0.82], [w * 0.57, h * 0.87], [w * 0.63, h * 0.82]], '#3a2a20', w * 0.03); }, // Jul: baarish
  (g, w, h) => { bg(g, w, h, '#ffcf9a', '#ff9a6a'); line(g, [[0, h * 0.42], [w * 0.3, h * 0.5], [w * 0.7, h * 0.5], [w, h * 0.58]], '#d8283c', w * 0.05); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28; circ(g, w / 2 + Math.cos(a) * w * 0.2, h * 0.5 + Math.sin(a) * w * 0.2, w * 0.075, i % 2 ? '#ffb02e' : '#e8284f'); } circ(g, w / 2, h * 0.5, w * 0.17, '#fff0c0'); circ(g, w / 2, h * 0.5, w * 0.1, '#7c4ddb'); circ(g, w / 2, h * 0.5, w * 0.045, '#ffe14a'); }, // Aug: rakhi
  (g, w, h) => { bg(g, w, h, '#8ad8ff', '#e8f8ff'); g.fillStyle = '#ffffff'; rr(g, w * 0.18, h * 0.56, w * 0.64, h * 0.26, 16); g.fill(); g.fillStyle = '#ff7ab0'; rr(g, w * 0.18, h * 0.5, w * 0.64, h * 0.12, 20); g.fill(); for (let i = 0; i < 5; i++) circ(g, w * (0.25 + i * 0.125), h * 0.62, w * 0.055, '#ff7ab0'); for (let i = 0; i < 3; i++) { const x = w * (0.34 + i * 0.16); g.fillStyle = ['#7c4ddb', '#35c8c0', '#ffb02e'][i]; g.fillRect(x - w * 0.02, h * 0.34, w * 0.04, h * 0.16); g.fillStyle = '#ff9a1f'; g.beginPath(); g.ellipse(x, h * 0.3, w * 0.025, h * 0.035, 0, 0, 7); g.fill(); } }, // Sep: birthday
  (g, w, h) => { bg(g, w, h, '#2a1458', '#6a2a7a'); for (const [x, y, s, c] of [[0.3, 0.26, 0.2, '#ffcf4a'], [0.72, 0.36, 0.15, '#ff6bb0']]) for (let k = 0; k < 12; k++) { const a = (k / 12) * 6.28; line(g, [[w * x + Math.cos(a) * w * s * 0.35, h * y + Math.sin(a) * w * s * 0.35], [w * x + Math.cos(a) * w * s, h * y + Math.sin(a) * w * s]], c, w * 0.018); } for (const [x, s] of [[0.28, 0.14], [0.68, 0.17]]) { g.fillStyle = '#e8783a'; g.beginPath(); g.arc(w * x, h * 0.72, w * s, 0, Math.PI); g.fill(); g.fillStyle = '#ffe14a'; g.beginPath(); g.ellipse(w * x, h * 0.655, w * 0.04, h * 0.065, 0, 0, 7); g.fill(); } }, // Oct: diya
  (g, w, h) => { bg(g, w, h, '#c8283c', '#ff7a5a'); for (let k = 0; k < 3; k++) for (let i = 0; i < 11; i++) { const u = i / 10; circ(g, w * u, h * (0.08 + k * 0.1) + Math.sin(u * Math.PI) * h * 0.1, w * 0.052, (i + k) % 2 ? '#ffb02e' : '#ffd84a'); } g.fillStyle = '#7a3a1a'; g.beginPath(); g.ellipse(w / 2, h * 0.68, w * 0.27, h * 0.15, 0, 0, 7); g.fill(); g.fillStyle = '#ffe9c8'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + s * w * 0.27, h * 0.68, w * 0.08, h * 0.15, 0, 0, 7); g.fill(); } for (let i = 0; i < 4; i++) line(g, [[w * (0.31 + i * 0.1), h * 0.56], [w * (0.36 + i * 0.1), h * 0.8]], '#ffe9c8', w * 0.014); }, // Nov: shaadi
  (g, w, h) => { bg(g, w, h, '#14205a', '#3a3a8a'); const r = mulberry32(3); for (let i = 0; i < 16; i++) circ(g, r() * w, r() * h * 0.5, w * 0.012, '#ffffff'); const f = (s, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(w / 2, h * (0.76 - 0.42 * s)); g.bezierCurveTo(w * (0.5 + 0.34 * s), h * 0.6, w * (0.5 + 0.2 * s), h * 0.78, w / 2, h * 0.78); g.bezierCurveTo(w * (0.5 - 0.2 * s), h * 0.78, w * (0.5 - 0.34 * s), h * 0.6, w / 2, h * (0.76 - 0.42 * s)); g.fill(); }; f(1, '#ff6b2e'); f(0.68, '#ffb02e'); f(0.36, '#fff0a8'); line(g, [[w * 0.28, h * 0.86], [w * 0.72, h * 0.76]], '#7a4a2a', w * 0.06); line(g, [[w * 0.28, h * 0.76], [w * 0.72, h * 0.86]], '#8a5a34', w * 0.06); }, // Dec: alaav
];
const FRAME = ['#ffffff', '#ffe3ea', '#ffffff', '#fff3d8', '#fff8d0', '#ffeede', '#dffaf6', '#fff0e0', '#ffffff', '#efe0ff', '#ffe6dc', '#e2e6ff'];
function drawCard(g, w, h, i) {
  rr(g, 5, 5, w - 10, h - 10, w * 0.09); g.fillStyle = FRAME[i]; g.fill();
  g.save(); const m = w * 0.06; rr(g, m, m, w - m * 2, h * 0.74, w * 0.06); g.clip(); g.translate(m, m); ART[i](g, w - m * 2, h * 0.74); g.restore();
  txt(g, MON[i], w / 2, h * 0.885, h * 0.155, INKC);
}
function drawTara(g, cx, cy, R, t = 0) {
  g.lineWidth = R * 0.1; g.strokeStyle = INKC;
  g.fillStyle = '#2a1420'; rr(g, cx - R * 1.12, cy - R * 0.7, R * 2.24, R * 2.3, R * 0.9); g.fill();
  g.fillStyle = RANI; rr(g, cx - R * 1.3, cy + R * 1.05, R * 2.6, R * 2.2, R * 0.8); g.fill(); g.stroke();
  g.fillStyle = '#fffaf2'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2a1420'; g.beginPath(); g.arc(cx, cy - R * 0.06, R * 1.03, Math.PI * 1.1, Math.PI * 1.9); g.fill();
  for (const s of [-1, 1]) circ(g, cx + s * R * 0.36, cy + R * 0.02, R * 0.11, INKC);
  g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.24, R * (0.06 + 0.16 * Math.abs(Math.sin(t * 9))), 0, 0, 7); g.fillStyle = '#8a2a3a'; g.fill();
}
function taraPreview(g, x, y, w, h, t) {
  g.save(); rr(g, x, y, w, h, 6); g.clip(); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#2a1a5a'); gr.addColorStop(1, '#8a3a7a'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = '#1a1040'; for (let i = 0; i < 7; i++) { const bh = h * (0.12 + 0.1 * ((i * 0.43) % 1)); g.fillRect(x + i * w * 0.15, y + h * 0.62 - bh, w * 0.13, bh + h); }
  for (let i = 0; i < 8; i++) { const u = i / 7; circ(g, x + w * u, y + h * 0.12 + Math.sin(u * Math.PI) * h * 0.07, w * 0.025, '#ffd27a'); }
  drawTara(g, x + w / 2, y + h * 0.45 + Math.sin(t * 2.2) * h * 0.006, w * 0.2, t); g.restore();
}
// scrolling strip of the twelve memories (reel content), one texture for every reel screen
let _strip = null;
const stripTex = () => (_strip ??= world.drawnTexture(300, 12 * 340, (g, w, h) => { for (let i = 0; i < 12; i++) { g.save(); g.translate(0, i * 340); g.beginPath(); g.rect(0, 0, w, 340); g.clip(); ART[i](g, w, 340); g.restore(); } }));
/** a playing reel: memories slide by (eased), with simple generic reel buttons. */
function reelScreen(w, h, { title = 'MERA POORA SAAL' } = {}) {
  const g3 = new THREE.Group();
  const tex = stripTex().clone(); tex.wrapT = THREE.RepeatWrapping; tex.needsUpdate = true; const vis = (h / w) * (300 / 340) / 12; tex.repeat.set(1, vis);
  g3.add(world.quad({ size: [w, h], material: world.flat({ map: tex, color: '#ececec' }) }));
  const ui = sign(w, h, (g, W, H) => {
    const gr = g.createLinearGradient(0, H * 0.7, 0, H); gr.addColorStop(0, 'rgba(20,10,40,0)'); gr.addColorStop(1, 'rgba(20,10,40,0.85)'); g.fillStyle = gr; g.fillRect(0, H * 0.7, W, H * 0.3);
    heart(g, W * 0.87, H * 0.5, W * 0.055, '#ffffff'); g.fillStyle = '#ffffff'; rr(g, W * 0.81, H * 0.585, W * 0.12, W * 0.1, 14); g.fill(); poly(g, [[W * 0.8, H * 0.695], [W * 0.94, H * 0.68], [W * 0.86, H * 0.75], [W * 0.855, H * 0.712]], '#ffffff');
    g.fillStyle = RANI; rr(g, W * 0.09, H * 0.07, W * 0.82, H * 0.085, 24); g.fill(); txt(g, title, W / 2, H * 0.114, fit(g, title, H * 0.055, W * 0.72), '#ffffff');
    circ(g, W * 0.13, H * 0.93, W * 0.055, MARI); g.fillStyle = '#ffffff'; rr(g, W * 0.22, H * 0.92, W * 0.34, H * 0.02, 8); g.fill();
  }, { px: 330, at: [0, 0, 0.012], order: 4 }); g3.add(ui);
  g3.userData.tick = (t) => { const k = t / 0.55, i = Math.floor(k), f = E.inOutCubic(clamp01((k - i) * 1.8)); tex.offset.y = 1 - vis - ((i + f) / 12); };
  return g3;
}
function reelPhone(w, o) {
  const g = new THREE.Group(), h = w * 1.95; const b = world.box({ size: [w * 1.09, h * 1.045, w * 0.07], at: [0, 0, -w * 0.045], color: '#15101f' }); g.add(b); P.ink(b, 0.012, '#0c0814');
  const s = reelScreen(w, h, o); g.add(s); g.userData.tick = s.userData.tick; return g;
}
const saveDraw = (g, w, h) => { g.fillStyle = MARI; g.beginPath(); g.moveTo(w * 0.16, h * 0.06); g.lineTo(w * 0.84, h * 0.06); g.lineTo(w * 0.84, h * 0.94); g.lineTo(w * 0.5, h * 0.72); g.lineTo(w * 0.16, h * 0.94); g.closePath(); g.fill(); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.lineJoin = 'round'; g.stroke(); txt(g, 'SAVE', w / 2, h * 0.38, h * 0.16, INKC); };
// big memory-word cards for the one-breath talk
function wordCard(word, col, icon) {
  return sign(1.3, 0.91, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 46); g.fillStyle = '#ffffff'; g.fill(); rr(g, 20, 20, w - 40, h - 40, 36); g.fillStyle = col; g.fill(); icon(g, w / 2, h * 0.33, h * 0.17);
    txt(g, 'KYA', w * 0.17, h * 0.2, h * 0.11, '#ffffff'); txt(g, word, w / 2, h * 0.74, fit(g, word, h * 0.32, w * 0.82), '#ffffff');
  }, { px: 340, order: 6 });
}

// ---------------------------------------------------------------- SET: the terrace
const G0 = [0, 0, -0.5];                    // Tara's mark
const GRID = [0, 3.0, -1.6];                // month wall
const PC = [0, 4.6, -7.2], PW = 2.0;        // the app phone, hanging over the city
const RP = [0, 2.75, -2.4];                 // the reel phone
const SHEET = [-0.2, 2.15, -3.55];          // bedsheet screen
const HOOK = 'DAR KHOYA, KHUD KO PAAYA';
const MED = { title: 'Mera saal', hook: HOOK, words: ['dar', 'khoya', 'khud', 'ko', 'paaya'], cuts: 57, fillers: ['umm', 'retake', 'matlab', 'pause', 'retake', 'umm'], rawLength: 148, length: 60, clock: '9:41' };
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
const APP = { ed: 24.7, cap: 29.92 };
function phoneV(t) {
  if (t < APP.ed) return t - 22.9;
  if (t < APP.cap) return 10 + 4 * pw(t, [[APP.ed, 0], [T.katenge - 0.1, 0.27], [T.katenge, 0.31], [T.katenge + 0.55, 0.4], [T.hatenge, 0.44], [T.hatenge + 0.5, 0.6], [T.sachchi, 0.61], [T.hook + 0.3, 0.78], [APP.cap, 0.92]]);
  return 20 + (t - APP.cap);
}
const crownAng = (i, t) => (i / 12) * Math.PI * 2 + 1.5 * (1 - Math.exp(-1.6 * t)) + 0.55 * t;
const gridPos = (i) => [GRID[0] + (i % 3 - 1) * 0.82, GRID[1] + (1.5 - Math.floor(i / 3)) * 0.99, GRID[2]];
const TICK = (i) => 13.5 + i * 0.115;

function terrace() {
  const set = new Set3D({
    background: '#1c1448', fog: { color: '#3a2468', density: 0.012 },
    grade: { vignette: 0.3, vignetteColor: '#0a0620', saturation: 1.08, contrast: 1.03 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#fbf4ff',
  });
  set.add(world.sky({ top: '#0f0c38', bottom: '#7a3a7c', clouds: 14, cloudColor: '#4a2c70', radius: 150 }));
  const r = mulberry32(11);
  { const n = 240, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * 6.28, e = 0.2 + r() * 1.2; p.set([Math.cos(a) * Math.cos(e) * 120, Math.sin(e) * 120, Math.sin(a) * Math.cos(e) * 120], i * 3); } const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(p, 3)); set.add(new THREE.Points(ge, new THREE.PointsMaterial({ color: '#e8e0ff', size: 0.6, sizeAttenuation: true, fog: false }))); }
  const moon = new THREE.Mesh(new THREE.CircleGeometry(4.2, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff2d0').multiplyScalar(0.95), fog: false, toneMapped: false })); moon.position.set(20, 40, -80); set.add(moon);
  // city: boxes with lit windows, street level far below
  const wallC = ['#2a1e58', '#34245e', '#241a4c', '#3e2a62'];
  const bt = wallC.map((c, k) => world.drawnTexture(256, 512, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); for (let y = 0; y < 14; y++) for (let x = 0; x < 6; x++) { const q = r(); g.fillStyle = q < 0.34 ? '#ffc86a' : q < 0.42 ? '#8fd0ff' : q < 0.48 ? '#ff9ac0' : '#1a1238'; g.fillRect(14 + x * 40, 16 + y * 35, 26, 20); } }));
  const bm = bt.map((m) => world.flat({ map: m, color: '#c8c0d8' }));
  for (let ring = 0; ring < 4; ring++) for (let i = 0; i < 17; i++) {
    const z = -13 - ring * 9 - r() * 4, x = (i - 8) * (3.6 + ring * 1.4) + r() * 1.5, w = 2.6 + r() * 1.8, top = (ring === 0 ? -3.5 : -2.2) + r() * (2.6 + ring * 2.2), h = 16 + top;
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 2.6), bm[(i + ring) % 4]); b.position.set(x, top - h / 2, z); set.add(b);
    if (r() < 0.4) set.add(world.box({ size: [0.7, 0.6, 0.7], at: [x + w * 0.2, top + 0.3, z], color: '#1c1438', shadow: false }));
  }
  // terrace floor, parapet, side parapets
  const fl = world.quad({ size: [11, 9.5], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.tileTexture({ base: '#a8586a', n: 8, jitter: 0.05 }) }) }); fl.receiveShadow = true; set.add(fl);
  for (const [s, a] of [[[10, 0.95, 0.22], [0, 0.475, -4.2]], [[0.22, 0.95, 9], [-4.9, 0.475, 0]], [[0.22, 0.95, 9], [4.9, 0.475, 0]]]) { set.add(world.box({ size: s, at: a, color: '#8a5a8a' })); set.add(world.box({ size: [s[0] + 0.12, 0.09, s[2] + 0.12], at: [a[0], 0.98, a[2]], color: '#c88a9a' })); }
  for (let i = 0; i < 11; i++) set.add(world.box({ size: [0.5, 0.42, 0.03], at: [-4.3 + i * 0.86, 0.46, -4.08], color: '#6a4478', shadow: false }));
  // water tank, plants, dari with cushions
  const tank = new THREE.Group(); tank.position.set(-3.7, 0, -3.2); set.add(tank);
  for (const [x, z] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) tank.add(world.box({ size: [0.09, 0.8, 0.09], at: [x, 0.4, z], color: '#4a3560' }));
  { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 1.25, 26), toon('#2c2248')); c.position.y = 1.45; tank.add(c); for (let k = 0; k < 3; k++) { const q = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.035, 8, 30), toon('#43356a')); q.rotation.x = Math.PI / 2; q.position.y = 1.05 + k * 0.4; tank.add(q); } const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.14, 20), toon('#43356a')); lid.position.y = 2.13; tank.add(lid); }
  for (const [x, z, c] of [[2.6, -3.7, '#e8703a'], [3.3, -3.6, '#35c8c0'], [-2.3, -3.75, '#ffb02e'], [4.3, -2.6, '#ff4f86'], [1.7, -3.78, '#7c4ddb']]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.14, 0.34, 16), toon(c)); p.position.set(x, 0.17, z); p.castShadow = true; set.add(p);
    for (let k = 0; k < 9; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), toon(k % 2 ? '#2f8a5a' : '#3aa86a')); const a = k * 2.4; l.scale.set(0.55, 1.3, 0.55); l.position.set(x + Math.cos(a) * 0.13, 0.5 + (k % 3) * 0.12, z + Math.sin(a) * 0.13); l.rotation.set(Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5); set.add(l); }
  }
  const dari = sign(3.4, 2.6, (g, w, h) => { const cs = ['#c8283c', '#ffb02e', '#2a5aa8', '#ffb02e']; for (let i = 0; i < 16; i++) { g.fillStyle = cs[i % 4]; g.fillRect(0, (i * h) / 16, w, h / 16 + 1); } g.strokeStyle = '#fff0d8'; g.lineWidth = 18; g.strokeRect(14, 14, w - 28, h - 28); }, { px: 120, at: [0, 0.015, -0.7], rot: [-Math.PI / 2, 0, 0], order: 0 }); set.add(dari);
  for (const [x, z, c, a] of [[-1.45, -1.5, '#ff4f86', 0.4], [1.5, -1.4, '#35c8c0', -0.5]]) { const q = new THREE.Mesh(new THREE.SphereGeometry(0.3, 18, 12), toon(c)); q.scale.set(1, 0.42, 0.8); q.position.set(x, 0.14, z); q.rotation.y = a; q.castShadow = true; set.add(q); }
  // string lights
  const lights = [new THREE.Group(), new THREE.Group()], bulbs = [[], []]; set.add(lights[0]); set.add(lights[1]);
  const strand = (k, a, b, sag, n) => { const V = (u) => new THREE.Vector3(lerp(a[0], b[0], u), lerp(a[1], b[1], u) - sag * 4 * u * (1 - u), lerp(a[2], b[2], u)); const pts = Array.from({ length: 25 }, (_, i) => V(i / 24)); lights[k].add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.012, 5), toon('#1a1030'))); for (let i = 1; i < n; i++) bulbs[k].push(V(i / n)); };
  const pole = (x, z) => set.add(world.box({ size: [0.08, 4.4, 0.08], at: [x, 2.2, z], color: '#3a2850' }));
  for (const [x, z] of [[-4.7, -4.1], [4.7, -4.1], [-4.7, 3.6], [4.7, 3.6]]) pole(x, z);
strand(0, [-4.7, 4.4, -4.1], [4.7, 4.4, -4.1], 0.75, 24); strand(0, [-7, 5.6, -5.2], [7, 4.9, -5.2], 0.9, 30); strand(0, [-7, 6.0, -5.6], [7, 7.2, -5.6], 1.0, 30);
  strand(1, [-4.7, 4.4, -4.1], [-4.7, 4.4, 3.6], 0.6, 16); strand(1, [4.7, 4.4, -4.1], [4.7, 4.4, 3.6], 0.6, 16);
  strand(1, [-7, 8.2, -9.5], [7, 7.4, -9.5], 1.1, 26); strand(1, [-7, 6.6, -9.8], [7, 8.0, -9.8], 1.3, 26);
  bulbs.forEach((L, k) => { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 12, 10), neon('#ffcf7a', 1.2), L.length); const M = new THREE.Matrix4(); L.forEach((b, i) => im.setMatrixAt(i, M.makeTranslation(b.x, b.y - 0.06, b.z))); im.frustumCulled = false; lights[k].add(im); });

  // ---- the twelve month cards
  const tickTex = world.drawnTexture(160, 160, (g, w, h) => { circ(g, w / 2, h / 2, w * 0.47, '#ffffff'); circ(g, w / 2, h / 2, w * 0.4, GREEN); line(g, [[w * 0.29, h * 0.52], [w * 0.44, h * 0.67], [w * 0.72, h * 0.35]], '#ffffff', w * 0.1); });
  const cards = MON.map((_, i) => {
    const g = new THREE.Group(); g.rotation.order = 'YXZ';
    const tex = world.drawnTexture(400, 500, (c, w, h) => drawCard(c, w, h, i));
    const mat = world.flat({ map: tex, alphaTest: 0.5 }); mat.color.setScalar(0.94);
    const f = world.quad({ size: [0.72, 0.9], at: [0, 0, 0.006], material: mat }), b = world.quad({ size: [0.72, 0.9], at: [0, 0, -0.006], rot: [0, Math.PI, 0], material: mat }); g.add(f, b);
    const tk = world.quad({ size: [0.3, 0.3], at: [0.27, 0.36, 0.03], material: world.flat({ map: tickTex, transparent: true, depthWrite: false }) }); tk.renderOrder = 5; g.add(tk);
    const glow = world.quad({ size: [0.775, 0.95], at: [0, 0, -0.004], material: world.flat({ color: '#ffc23a' }) }); g.add(glow);
    set.add(g); return { g, tk, mat, glow };
  });
  const greyC = new THREE.Color('#5c5878'), whiteC = new THREE.Color(0.94, 0.94, 0.94);
  function placeCards(t) {
    cards.forEach(({ g, tk, mat, glow }, i) => {
      let s = 0; g.rotation.set(0, 0, 0); mat.color.copy(whiteC); setS(tk, 0); glow.visible = false;
      if (t < 2.86) { // crown
        const a = crownAng(i, t); g.position.set(Math.sin(a) * 1.5, 2.72 + bob(t, 0.05, 0.7, i * 0.23), G0[2] + Math.cos(a) * 1.5); g.rotation.set(0.26, a, 0); s = 0.92;
      } else if (t > 6.3 && t < 8.75) { // spiral into the one-minute watch
        const u = clamp01((t - (6.95 + i * 0.065)) / 0.5), k = E.inCubic(u), a = (i / 12) * 6.283 + t * 0.9 + k * 2.4, R = 1.42 * (1 - k);
        g.position.set(WATCH[0] + Math.sin(a) * R * 0.86, WATCH[1] + Math.cos(a) * R, WATCH[2] + 0.12 + 0.3 * (1 - k)); g.rotation.z = Math.sin(a) * 0.12; s = u >= 1 ? 0 : 0.78 * (1 - k * 0.85) * pop(t, 6.35 + i * 0.02, 0.25);
      } else if (t > 12.5 && t < 15.34) { // month wall, one pick each
        const p = gridPos(i); g.position.set(p[0], p[1] + bob(t, 0.015, 0.5, i * 0.3), p[2]); const tt = TICK(i); s = 1.02 * pop(t, 12.72 + i * 0.045, 0.3); const b = t > tt ? Math.exp(-(t - tt) * 7) : 0; s *= 1 + b * 0.14; g.position.z += b * 0.2; setS(tk, pop(t, tt, 0.25)); glow.visible = t > tt;
      } else if (t > 22.8 && t < 24.72) { // everything flies into ShifuCut
        const t0 = 22.92 + i * 0.075, u = E.inCubic(clamp01((t - t0) / 0.62)), side = (i % 2 ? 1 : -1); const sx = side * (1.0 + (i % 3) * 0.42), sy = 2.35 + (i % 4) * 0.5, sz = -2.6 - (i % 3) * 0.4;
        g.position.set(lerp(sx, PC[0], u), lerp(sy, PC[1] - 0.2, u) + Math.sin(u * Math.PI) * 0.8, lerp(sz, PC[2] + 0.15, u)); g.rotation.set(0, 0, side * (1 - u) * 0.18 + u * side * 2.4); s = u >= 1 ? 0 : 0.95 * (1 - u * 0.75);
      } else if (t > 31.15 && t < 33.0) { // twelve months -> one reel
        const p = gridPos(i), k = E.inOutCubic(seg(t, 32.06 + (i % 5) * 0.02, 32.42)); g.position.set(lerp(p[0], GRID[0], k), lerp(p[1], GRID[1] + 0.05, k), p[2] - k * 0.05 * i * 0.2); g.rotation.z = Math.sin(k * Math.PI) * (i % 2 ? 0.5 : -0.5); s = k >= 1 ? 0 : 1.02 * pop(t, 31.12 + i * 0.03, 0.26) * (1 - k * 0.45);
      } else if (t > 33.7 && t < 35.5) { // the forgotten year drifts off like lanterns
        const a = t - 33.75, x = ((i * 0.61803) % 1 - 0.5) * 4.2, y0 = 1.7 + (i % 4) * 0.75; g.position.set(x + Math.sin(a * 1.4 + i) * 0.12, y0 + a * (0.55 + (i % 3) * 0.2), -2.2 - (i % 3) * 0.9 - a * 0.7); g.rotation.set(-0.2, Math.sin(a + i) * 0.35, Math.sin(a * 1.2 + i * 2) * 0.22); s = 1 - 0.25 * seg(a, 0, 1.6); mat.color.lerpColors(whiteC, greyC, E.inOutSine(seg(t, T.log + 0.1 + i * 0.03, T.bhool + 0.35)));
      }
      setS(g, s);
    });
  }
  // progress of the year, signs
  const yearBar = sign(1.36, 0.5, (g, w, h) => { rr(g, 5, 5, w - 10, h - 10, 44); g.fillStyle = INKC; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, 'SAAL 98% KHATAM', w / 2, h * 0.32, fit(g, 'SAAL 98% KHATAM', h * 0.26, w * 0.86), '#ffffff'); g.fillStyle = '#4a3a70'; rr(g, w * 0.07, h * 0.56, w * 0.86, h * 0.24, 30); g.fill(); }, { px: 300, at: [0, 2.16, -0.35], order: 6 }); set.add(yearBar);
  const fill = world.quad({ size: [1.17, 0.108], at: [0, 0, 0], material: world.flat({ color: RANI, depthTest: true }) }); fill.renderOrder = 7; set.add(fill);
  // the reel everyone shares + paper planes
  const reel = reelPhone(1.3); reel.position.set(...RP); set.add(reel);
  const sharePill = pill(1.9, 0.44, 'SABSE ZYADA SHARE', { bg: RANI, at: [0, RP[1] + 1.52, RP[2] + 0.2], order: 7 }); set.add(sharePill);
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, 0, 0.5, -0.32, 0.06, -0.4, -0.05, 0, -0.32, 0, 0, 0.5, -0.05, 0, -0.32, 0, -0.16, -0.32, 0, 0, 0.5, 0, -0.16, -0.32, 0.05, 0, -0.32, 0, 0, 0.5, 0.05, 0, -0.32, 0.32, 0.06, -0.4]), 3)); pg.computeVertexNormals();
  const NP = 54, planes = new THREE.InstancedMesh(pg, new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }), NP); planes.frustumCulled = false; { const c = new THREE.Color(); for (let i = 0; i < NP; i++) planes.setColorAt(i, c.set(['#ffffff', '#ffd27a', '#ff9ac0', '#a8e8ff'][i % 4]).multiplyScalar(0.94)); } set.add(planes);
  const pr = mulberry32(77), PL = Array.from({ length: NP }, (_, i) => ({ t0: 3.05 + (i / NP) * 2.9, to: [(pr() - 0.5) * 26, -0.5 + pr() * 6, -14 - pr() * 16], side: pr() - 0.5, up: 1 + pr() * 2.2 }));
  const pm = new THREE.Matrix4(), pq = new THREE.Quaternion(), pv = new THREE.Vector3(), pn = new THREE.Vector3(), ps = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), mm = new THREE.Matrix4();
  const planeAt = (p, u, out) => out.set(lerp(RP[0], p.to[0], u) + Math.sin(u * Math.PI) * p.side * 3.4, lerp(RP[1] + 0.1, p.to[1], u) + Math.sin(u * Math.PI) * p.up, lerp(RP[2] + 0.25, p.to[2], u) + Math.sin(Math.min(1, u * 3) * Math.PI) * 1.0);
  function tickPlanes(t) {
    planes.visible = t > 2.9 && t < 6.45; if (!planes.visible) return;
    PL.forEach((p, i) => { const u = (t - p.t0) / 1.9; if (u <= 0 || u >= 1) { pm.makeScale(1e-4, 1e-4, 1e-4); planes.setMatrixAt(i, pm); return; } planeAt(p, u, pv); planeAt(p, Math.min(1, u + 0.02), pn); mm.lookAt(pn, pv, up); pq.setFromRotationMatrix(mm); ps.setScalar(0.5 * E.outBack(clamp01(u * 7), 2) + u * 0.5); planes.setMatrixAt(i, pm.compose(pv, pq, ps)); });
    planes.instanceMatrix.needsUpdate = true;
  }
  // one-minute watch
  const watch = new THREE.Group(); watch.position.set(...WATCH); set.add(watch);
  watch.add(sign(1.5, 1.5, (g, w, h) => { circ(g, w / 2, h / 2, w * 0.48, '#ffffff'); circ(g, w / 2, h / 2, w * 0.44, INKC); g.strokeStyle = '#4a3a70'; g.lineWidth = w * 0.06; g.beginPath(); g.arc(w / 2, h / 2, w * 0.37, 0, 7); g.stroke(); txt(g, '1', w / 2, h * 0.41, h * 0.36, '#ffffff'); txt(g, 'MINUTE', w / 2, h * 0.68, h * 0.12, MARI); }, { px: 330, order: 3 }));
  const arc = new THREE.Mesh(new THREE.RingGeometry(0.51, 0.6, 64, 1, 0, Math.PI * 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(RANI), toneMapped: false })); arc.position.z = 0.03; arc.renderOrder = 4; watch.add(arc);
  const wk = world.box({ size: [0.16, 0.2, 0.08], at: [0, 0.8, 0], color: '#ffffff', shadow: false }); watch.add(wk);
  const titleS = sign(2.5, 0.62, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, h * 0.4); g.fillStyle = MARI; g.fill(); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, 'MERA POORA SAAL', w / 2, h * 0.53, fit(g, 'MERA POORA SAAL', h * 0.5, w * 0.86), INKC); }, { px: 280, at: [0, WATCH[1] + 1.88, WATCH[2] + 0.4], order: 7 }); set.add(titleS);
  // problem: a year of footage lands on her
  const probPill = pill(1.2, 0.36, 'PROBLEM?', { bg: '#e8283c', at: [0, 2.12, -0.3], order: 7 }); set.add(probPill);
  const pileR = mulberry32(31), piles = ART.map((art, k) => { const tex = world.drawnTexture(200, 250, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.save(); g.translate(10, 10); g.beginPath(); g.rect(0, 0, w - 20, h - 20); g.clip(); art(g, w - 20, h - 20); g.restore(); poly(g, [[w * 0.4, h * 0.38], [w * 0.4, h * 0.62], [w * 0.64, h * 0.5]], 'rgba(255,255,255,0.92)'); }); const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshBasicMaterial({ map: tex, color: '#e6e0ee', side: THREE.DoubleSide }), 22); im.frustumCulled = false; set.add(im); const L = Array.from({ length: 22 }, (_, j) => { const a = pileR() * 6.28, q = Math.sqrt(pileR()), R = 0.36 + q * 1.55; return { x: Math.cos(a) * R, z: G0[2] + Math.sin(a) * R * 0.85, y: Math.max(0.04, 1.02 * (1 - (R - 0.36) / 1.6) ** 1.15 * (0.55 + pileR() * 0.45)), rx: -Math.PI / 2 + (pileR() - 0.5) * 1.1, ry: (pileR() - 0.5) * 0.9, rz: pileR() * 6.28, t0: 9.45 + ((j * 12 + k) / 264) * 1.45, w: (pileR() - 0.5) * 8 }; }); return { im, L }; });
  const ee = new THREE.Euler();
  function tickPile(t) {
    piles.forEach(({ im, L }) => { im.visible = t > 9.4 && t < 12.36; if (!im.visible) return; L.forEach((p, j) => { const a = t - p.t0; if (a < 0) { im.setMatrixAt(j, pm.makeScale(1e-4, 1e-4, 1e-4)); return; } const f = clamp01(a / 0.42), y = lerp(6.5, p.y, f * f), k = 1 - f; ee.set(p.rx + k * p.w, p.ry + k * p.w * 0.6, p.rz); pq.setFromEuler(ee); im.setMatrixAt(j, pm.compose(pv.set(p.x * (1 + k * 0.3), y, p.z), pq, ps.set(1, 1, 1))); }); im.instanceMatrix.needsUpdate = true; });
  }
  const clock = new THREE.Group(); set.add(clock);
  { const b = world.box({ size: [1.05, 0.5, 0.26], at: [0, 0.27, 0], color: '#3a2a5e' }); clock.add(b); for (const x of [-0.36, 0.36]) clock.add(world.box({ size: [0.12, 0.06, 0.2], at: [x, 0.0, 0], color: '#1c1230' })); P.ink(clock, 0.012, '#140c24'); clock.add(sign(0.95, 0.4, (g, w, h) => { rr(g, 2, 2, w - 4, h - 4, 18); g.fillStyle = '#1a0a18'; g.fill(); txt(g, 'TIME 0:00', w / 2, h * 0.53, fit(g, 'TIME 0:00', h * 0.6, w * 0.88), '#ff5a6e'); }, { px: 420, at: [0, 0.27, 0.155], order: 6 })); }
  // record rig: ring light + phone
  const rig = new THREE.Group(); rig.position.set(0, 0, 0.85); set.add(rig);
  for (let k = 0; k < 3; k++) { const a = k * 2.09; const l = world.box({ size: [0.03, 0.75, 0.03], at: [Math.sin(a) * 0.16, 0.36, Math.cos(a) * 0.16], color: '#2a2040' }); l.rotation.set(-Math.cos(a) * 0.45, 0, Math.sin(a) * 0.45); rig.add(l); }
  rig.add(world.box({ size: [0.035, 0.9, 0.035], at: [0, 1.0, 0], color: '#2a2040' }));
  const ringMat = world.glow({ color: '#fff0d8', intensity: 1.0 }); const rl = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.045, 12, 44), ringMat); rl.position.y = 1.62; rig.add(rl); const rlb = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.03, 12, 44), toon('#2a2040')); rlb.position.set(0, 1.62, 0.035); rig.add(rlb);
  rig.add(world.box({ size: [0.24, 0.46, 0.03], at: [0, 1.62, 0.01], color: '#15101f' }));
  rig.add(sign(0.21, 0.42, (g, w, h) => { taraPreview(g, 0, 0, w, h, 0); circ(g, w * 0.16, h * 0.08, w * 0.06, '#ff3b4e'); txt(g, 'REC', w * 0.42, h * 0.083, w * 0.14, '#ffffff'); }, { px: 900, at: [0, 1.62, -0.012], rot: [0, Math.PI, 0], order: 2 }));
  const recPill = pill(0.75, 0.29, '● REC', { bg: '#e8283c', at: [0.0, 2.2, -0.4], order: 7 }); set.add(recPill);
  const breath = pill(1.36, 0.34, 'EK SAANS MEIN', { bg: TEAL, fg: INKC, at: [0, 2.28, -0.3], order: 7 }); set.add(breath);
  const airR = mulberry32(6), air = Array.from({ length: 16 }, () => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.16, 4, 8), new THREE.MeshBasicMaterial({ color: '#c8f4ff', transparent: true, opacity: 0.8 })); set.add(m); return { m, a: airR() * 6.28, d: 0.75 + airR() * 0.5, o: airR() }; });
  const wS = wordCard('SEEKHA', '#3b6ee8', (g, x, y, s) => { circ(g, x, y - s * 0.15, s * 0.75, '#ffe14a'); g.fillStyle = '#ffffff'; rr(g, x - s * 0.3, y + s * 0.6, s * 0.6, s * 0.35, 8); g.fill(); line(g, [[x - s * 0.2, y + s * 0.4], [x, y - s * 0.1], [x + s * 0.2, y + s * 0.4]], '#3b6ee8', s * 0.12); });
  const wK = wordCard('KHOYA', '#6a5a8a', (g, x, y, s) => { heart(g, x, y, s * 0.85, '#d8cdf0'); line(g, [[x, y - s * 0.4], [x - s * 0.22, y - s * 0.02], [x + s * 0.18, y + s * 0.18], [x - s * 0.04, y + s * 0.68]], '#6a5a8a', s * 0.14); });
  const wP = wordCard('PAAYA', '#f08a1c', (g, x, y, s) => { star(g, x, y + s * 0.05, s * 1.05, '#ffffff'); star(g, x, y + s * 0.05, s * 0.72, '#ffe14a'); });
  for (const q of [wS, wK, wP]) set.add(q);
  wS.position.set(0, 2.36, -0.7); wK.position.set(0, 2.36, -0.7); wP.position.set(0, 2.4, -0.7);
  const umm = sign(0.66, 0.45, (g, w, h) => { g.fillStyle = '#ffffff'; rr(g, 6, 6, w - 12, h * 0.72, 40); g.fill(); poly(g, [[w * 0.3, h * 0.7], [w * 0.5, h * 0.7], [w * 0.3, h * 0.97]], '#ffffff'); txt(g, 'umm...', w / 2, h * 0.38, h * 0.36, INKC); }, { px: 360, at: [0.36, 2.08, -0.35], order: 7 }); set.add(umm);
  const mat = pill(1.06, 0.31, 'RUKNA MAT!', { bg: GREEN, fg: INKC, at: [0, 2.12, -0.3], order: 8 }); set.add(mat);

  // ---- the ShifuCut phone over the city
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Tara', greeting: 'Good evening', clock: '9:41', count: 12, title: 'Mera saal', preview: taraPreview }, script: [
    { t: 0, screen: 'home', dur: 1.5 }, { t: 10, screen: 'editor', dur: 4, opts: MED }, { t: 20, screen: 'captions', dur: 1.25, opts: { words: MED.words } },
  ] }); set.add(ph.group);
  const TLY = PC[1] - PW * 2.08 * 0.27;
  const ctex = {}; const chunks = ['UMM', 'RETAKE', 'PAUSE', 'MATLAB', 'RETAKE', 'UMM'].map((lab, i) => {
    ctex[lab] ??= world.drawnTexture(256, 150, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, lab, w / 2, h * 0.52, fit(g, lab, h * 0.42, w * 0.8), '#ffffff'); });
    const m = world.quad({ size: [0.6, 0.35], material: world.flat({ map: ctex[lab], transparent: true, depthWrite: false }) }); m.renderOrder = 6; set.add(m); const side = i % 2 ? 1 : -1;
    return { m, x0: -0.7 + i * 0.28, vx: side * (1.7 + (i % 3) * 0.5), vy: 1.8 + (i % 3) * 0.6, t0: i < 3 ? T.katenge + 0.05 + i * 0.06 : T.hatenge + 0.05 + (i - 3) * 0.06 };
  });
  for (const [t0, y, c, seed] of [[T.shifu + 0.15, PC[1] - 0.2, '#ffe0a8', 4], [T.katenge + 0.05, TLY, '#ffb0a0', 60], [T.hook + 0.15, PC[1] - PW * 2.08 * 0.36, '#fff0b0', 22]]) set.add(fx.burst({ at: [0, y, PC[2] + 0.3], t0, count: 44, speed: 2.6, gravity: 3, life: 0.8, color: c, mote: 0.05, intensity: 1.4, dir: [0, 0.3, 1], cone: 1.2, seed }));
  // ---- one reel, twenty minutes
  const reel2 = reelPhone(1.5); reel2.position.set(GRID[0], GRID[1] + 0.05, GRID[2]); set.add(reel2);
  const min20 = sign(1.15, 1.15, (g, w, h) => { star(g, w / 2, h / 2, w * 0.49, '#ffffff', 14, 0.86); star(g, w / 2, h / 2, w * 0.44, RANI, 14, 0.86); txt(g, '20', w / 2, h * 0.43, h * 0.36, '#ffffff'); txt(g, 'MINUTE', w / 2, h * 0.68, h * 0.125, '#ffffff'); }, { px: 300, at: [0.55, GRID[1] + 0.95, GRID[2] + 0.45], order: 8 }); set.add(min20);
  const lab12 = pill(1.7, 0.42, '12 MAHINE', { bg: MARI, fg: INKC, at: [0, GRID[1] + 2.17, GRID[2] + 0.2], order: 8 }), lab1 = pill(1.15, 0.36, '1 REEL', { bg: GREEN, fg: INKC, at: [0, GRID[1] + 1.8, GRID[2] + 0.25], order: 8 }); set.add(lab12); set.add(lab1);
  // ---- bedsheet cinema
  const cine = new THREE.Group(); cine.position.set(...SHEET); set.add(cine);
  { const sh = new THREE.PlaneGeometry(2.5, 2.9, 24, 1); const pa = sh.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, Math.sin(pa.getX(i) * 9) * 0.03 - 0.06); sh.computeVertexNormals(); cine.add(new THREE.Mesh(sh, toon('#efe6f4', { side: THREE.DoubleSide }))); }
  const cs = reelScreen(1.62, 2.66, { title: 'MERA POORA SAAL' }); cine.add(cs); cine.add(world.box({ size: [2.7, 0.05, 0.05], at: [0, 1.47, -0.05], color: '#3a2850' }));
  for (const x of [-1.1, -0.4, 0.4, 1.1]) cine.add(world.box({ size: [0.05, 0.13, 0.08], at: [x, 1.45, 0], color: MARI }));
  const beam = P.lightCone({ at: [0.2, 1.05, 2.4], dir: [-0.06, 0.2, -1], length: 5.6, radius: 1.1, color: '#e8d8ff', opacity: 0.1, intensity: 0.9 }); set.add(beam);
  // ---- end
  const saveB = sign(0.58, 0.72, saveDraw, { px: 380, at: [0.42, 2.2, -0.35], order: 7 }); set.add(saveB);
  const endCard = new THREE.Group(); endCard.position.set(0, 2.98, -1.5); endCard.scale.setScalar(0.93); set.add(endCard);
  const cm = pill(1.7, 0.46, 'Comment', { bg: INKC, rim: MARI, at: [0, 0.78, 0.02], order: 7 }); endCard.add(cm);
  const kw = sign(3.0, 1.05, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h * 0.3); g.fillStyle = RANI; g.fill(); g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, 'RECAP', w / 2, h * 0.54, fit(g, 'RECAP', h * 0.72, w * 0.84), '#ffffff'); }, { px: 260, at: [0, 0, 0], order: 7 }); endCard.add(kw);
  const store = pill(2.35, 0.34, 'ShifuCut · on the App Store', { bg: '#ffffff', fg: '#5a30b0', rim: '#ffffff', at: [0, -0.76, 0.02], order: 7 }); endCard.add(store);
  set.add(P.confetti({ at: [0, 3.2, -3.4], t0: T.key, count: 130, speed: 3.2, gravity: 3, life: 1.6, colors: [MARI, RANI, TEAL, LILAC], seed: 9 }));
  set.add(P.confetti({ at: [0, 2.6, -2.9], t0: T.yaad, count: 90, speed: 2.3, gravity: 2.4, life: 1.6, colors: [MARI, RANI, TEAL, LILAC], seed: 19 }));
  set.add(fx.burst({ at: [0, 2.4, -0.6], t0: T.aise, count: 36, speed: 2.2, gravity: 2, life: 0.8, color: '#ffe0a0', mote: 0.05, intensity: 1.4, dir: [0, 1, 0], cone: 1.3, seed: 5 }));

  // light: moonlight + warm bulbs
  set.add(world.ambient({ sky: '#cbb8ff', ground: '#8a5a8a', intensity: 0.62 }));
  set.add(world.sun({ from: [4, 9, 5], to: [0, 0, -1], color: '#ffd8b0', intensity: 0.36, area: 8 }));
  set.add(fx.dust({ center: [0, 2.6, -2.4], size: [6, 3, 2], count: 40, color: '#ffe0b0', mote: 0.02, intensity: 0.9 }));

  set.onUpdate((t) => {
    placeCards(t); tickPlanes(t); tickPile(t);
    setS(yearBar, t > 1.5 && t < 2.86 ? pop(t, 1.5, 0.28) : 0); const fu = 0.6 + 0.38 * E.inOutCubic(seg(t, 1.6, 2.15)); fill.visible = yearBar.visible && t > 1.6; fill.scale.set(fu, 1, 1); fill.position.set(-0.585 + 0.585 * fu, 2.16 - 0.09, -0.325);
    const rv = t > 2.8 && t < 6.4; setS(reel, rv ? pop(t, 2.8, 0.3) : 0); if (rv) reel.userData.tick(t); reel.rotation.set(0, Math.sin(t * 1.4) * 0.12, bob(t, 0.02, 0.6));
    setS(sharePill, t > T.sabse - 0.05 && t < 6.4 ? pop(t, T.sabse - 0.05, 0.3) : 0);
    setS(watch, t > 6.38 && t < 8.75 ? pop(t, 6.4, 0.35) * (1 + 0.1 * Math.exp(-Math.max(0, t - T.minute) * 6) * (t > T.minute ? 1 : 0)) : 0);
    arc.geometry.setDrawRange(0, Math.floor(64 * E.inOutSine(seg(t, 6.9, 8.1))) * 6); arc.rotation.z = 0;
    setS(titleS, t > T.mera - 0.05 && t < 8.75 ? pop(t, T.mera - 0.05, 0.32) : 0);
    setS(probPill, t > T.problem - 0.02 && t < 9.6 ? pop(t, T.problem - 0.02, 0.28) : 0);
    { const a = seg(t, T.zero - 0.22, T.zero); clock.visible = t > T.zero - 0.22 && t < 12.36; const [sx, sy] = P.squash(t, T.zero, -0.35); clock.position.set(G0[0], lerp(5.2, 1.86, a * a), G0[2]); clock.scale.set(sx, sy, sx); clock.rotation.z = t > T.zero ? Math.sin((t - T.zero) * 16) * 0.09 * Math.exp(-(t - T.zero) * 4) : 0.3 * (1 - a); }
    rig.visible = (t > 15.2 && t < 16.55); ringMat.color.set('#fff0d8').multiplyScalar(0.35 + 0.72 * P.fadeUp(t, T.on, 0.16));
    setS(recPill, t > T.on - 0.02 && t < 16.55 ? pop(t, T.on - 0.02, 0.25) : 0);
    setS(breath, t > T.ek2 - 0.05 && t < 18.05 ? pop(t, T.ek2 - 0.05, 0.28) : 0);
    air.forEach(({ m, a, d, o }) => { const u = ((t - 16.6) / 0.5 + o) % 1; m.visible = t > 16.65 && t < 17.42 && Math.sin(a) < 0.35; if (!m.visible) return; const R = d * (1 - u) + 0.12; m.position.set(Math.cos(a) * R, 1.5 + Math.sin(a) * R, G0[2] + 0.3); m.rotation.z = a - Math.PI / 2; m.scale.setScalar(Math.sin(u * Math.PI)); });
    setS(wS, t > T.seekha - 0.1 && t < 19.4 ? pop(t, T.seekha - 0.1, 0.3) : 0); setS(wK, t > T.khoya - 0.1 && t < 20.24 ? pop(t, T.khoya - 0.1, 0.3) : 0); setS(wP, t > T.paaya - 0.1 && t < 21.26 ? pop(t, T.paaya - 0.1, 0.3) : 0);
    wK.rotation.z = -0.05; wS.rotation.z = 0.04;
    setS(umm, t > T.galti && t < 21.95 ? P.win(t, T.galti, T.rukna - 0.12) : 0); setS(mat, t > T.rukna - 0.02 && t < 22.86 ? pop(t, T.rukna - 0.02, 0.28) : 0);
    lights[0].visible = !(t > 22.8 && t < 31.2);
    // app
    ph.group.visible = t > 22.8 && t < 31.2; if (ph.group.visible) { ph.tick(phoneV(t)); ph.group.position.set(PC[0], PC[1] + bob(t, 0.02, 0.5), PC[2]); ph.group.rotation.set(0, Math.sin(t * 0.5) * 0.03, 0); ph.group.scale.setScalar(1 + 0.03 * Math.exp(-Math.max(0, t - T.shifu) * 5) * (t > T.shifu ? 1 : 0)); }
    chunks.forEach(({ m, x0, vx, vy, t0 }) => { const a = t - t0; m.visible = a > 0 && a < 0.9; if (!m.visible) return; m.position.set(x0 + vx * a, TLY + vy * a - 3.5 * a * a, PC[2] + 0.2 + a * 2.1); m.rotation.z = vx * a * 0.6; setS(m, E.outBack(seg(a, 0, 0.15), 2) * clamp01(1.3 - a * 1.25)); });
    const r2 = t > 32.25 && t < 33.8; setS(reel2, r2 ? pop(t, 32.28, 0.32) : 0); if (r2) reel2.userData.tick(t); reel2.rotation.y = Math.sin((t - 32) * 1.6) * 0.14;
    setS(lab12, t > T.barah2 - 0.05 && t < 32.2 ? P.win(t, T.barah2 - 0.05, 32.02) : 0); setS(lab1, t > T.reel2 - 0.03 && t < 32.84 ? pop(t, T.reel2 - 0.03, 0.28) : 0); setS(min20, t > T.bees - 0.03 && t < 33.8 ? pop(t, T.bees - 0.03, 0.32) : 0); min20.rotation.z = 0.12;
    cine.visible = beam.object ? t > 35.3 && t < 37.1 : false; if (cine.visible) cs.userData.tick(t); (beam.object ?? beam).visible = t > 35.3 && t < 37.1;
    setS(saveB, t > T.save - 0.04 && t < 38.0 ? pop(t, T.save - 0.04, 0.32) : 0); saveB.position.y = 2.2 + bob(t, 0.03, 0.8);
    setS(cm, t > T.comment - 0.03 ? pop(t, T.comment - 0.03, 0.28) : 0); setS(kw, t > T.key - 0.05 ? pop(t, T.key - 0.05, 0.3) : 0); setS(store, t > T.key + 0.1 ? pop(t, T.key + 0.1, 0.25) : 0);
  });
  return set;
}
const WATCH = [0, 3.35, -1.6];

// ---------------------------------------------------------------- shots
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const tara = (t0, track = [], extra = {}) => ({ at: G0, face: 0, track: [{ t: t0, pose: 'stand', expr: 'happy' }, ...track], ...extra });
// hair behind the head for shots seen from the back
const GEAR = {};
const hairBack = (who, col) => (ctx) => { const c = ctx.cast[who]; if (!c) return; GEAR[who] ??= (() => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.262, 28, 20), new THREE.MeshBasicMaterial({ color: col, toneMapped: false })); m.position.set(0, -0.005, -0.05); const g = new THREE.Group(); g.add(m); return g; })(); GEAR[who].visible = true; P.wear(c, 'head', GEAR[who]); };
const noBack = () => { for (const k in GEAR) GEAR[k].visible = false; };
const TA = ['holdOut', { headTilt: 6 }], TB = ['shrug', { headTilt: -5 }], TC = ['point', { headTilt: 4 }];
const kurta = (g, w, h) => { g.fillStyle = MARI; g.fillRect(0, h * 0.6, w, h * 0.05); g.fillRect(w * 0.47, h * 0.1, w * 0.06, h * 0.34); g.fillStyle = '#ffffff'; for (let i = 0; i < 16; i++) { g.beginPath(); g.arc((i + 0.5) * (w / 16), h * 0.55, 6, 0, 7); g.fill(); } g.strokeStyle = '#ffd98a'; g.lineWidth = 34; g.beginPath(); g.moveTo(w * 0.3, h * 0.06); g.lineTo(w * 0.72, h * 0.62); g.stroke(); };
const SIT = 0.0;

export default defineVideo({
  cast: {
    tara: { size: 0.5, body: { color: RANI, pattern: kurta, width: 0.6 }, hair: { style: 'long', color: '#2a1420' }, expr: 'happy' },
    kabir: { size: 0.5, body: { color: '#2f7fd8', pattern: 'stripes', accent: '#ffffff', count: 6, width: 0.64 }, hair: { style: 'bowl', color: '#1c1420' }, expr: 'happy' },
    meher: { size: 0.48, body: { color: '#2fb88a', pattern: 'plain', width: 0.6 }, hair: { style: 'bun', color: '#4a2618' }, expr: 'happy' },
  },
  sets: { terrace },
  shots: [
    // ---- A. the year is almost over
    cut({ id: 'crown', set: 'terrace', start: 0,
      camera: [{ t: 0, pos: [-0.9, 1.0, 2.9], look: [0, 2.12, -0.6], fov: 66, push: 0.05, arc: 10 }],
      update: P.camFx({ dutch: (t) => -5 + t * 3, punch: [[T.saal, 0.06, 0.2]] }),
      actors: { tara: tara(0, [{ t: 0, pose: ['armsUp', { headNod: -14 }], expr: 'surprised' }, { t: 0.5, pose: ['shrug', { headNod: -10, headTurn: 12 }] }, { t: 1.0, pose: ['holdUp', { headNod: -10, headTurn: -14 }], expr: 'surprised' }]) },
    }),
    cut({ id: 'bar', set: 'terrace', start: 1.5,
      camera: [{ t: 1.45, pos: [0.6, 1.7, 2.35], look: [0, 1.62, -0.5], fov: 54, push: 0.07, arc: -4 }],
      update: P.camFx({ punch: [[T.bache, 0.07, 0.18]] }),
      actors: { tara: tara(1.4, [{ t: 1.4, pose: 'think', expr: 'worried' }, { t: T.bache, pose: 'shock', expr: 'surprised' }]) },
    }),
    cut({ id: 'share', set: 'terrace', start: 2.86,
      camera: [{ t: 2.8, pos: [-1.5, 1.7, 2.6], look: [0.05, 2.36, -2.4], fov: 57, push: 0.07, arc: 7 }],
      update: P.camFx({ punch: [[T.sabse, 0.08, 0.2]] }),
    }),
    cut({ id: 'planes', set: 'terrace', start: 4.6,
      camera: [{ t: 4.55, pos: [2.3, 3.3, 2.7], look: [-1.0, 2.0, -7], fov: 62, push: 0.05, arc: -4 }, { t: 5.3, frames: 26, pos: [1.6, 4.0, 1.2], look: [-1.8, 1.6, -12], fov: 62, push: 0.06, ease: 'inOutCubic' }],
      update: P.camFx({ dutch: (t) => -4 + (t - 4.6) * 3 }),
    }),
    cut({ id: 'minute', set: 'terrace', start: 6.4,
      camera: [{ t: 6.35, pos: [0.7, 1.9, 4.2], look: [0, 2.68, -1.4], fov: 62, push: 0.05, arc: -5 }],
      update: P.chain(hairBack('tara', '#2a1420'), P.camFx({ punch: [[T.minute, 0.05, 0.2]], hits: [T.minute], hitAmp: 0.03 })),
      actors: { tara: tara(6.3, [{ t: 6.3, pose: ['armsUp', { headNod: -14 }], face: 170, expr: 'excited' }]) },
    }),
    // ---- B. the problem
    cut({ id: 'problem', set: 'terrace', start: 8.73,
      camera: [{ t: 8.68, pos: [-0.55, 1.6, 2.0], look: [0, 1.58, -0.5], fov: 54, push: 0.1, arc: 3 }],
      update: P.camFx({ dutch: 5 }),
      actors: { tara: tara(8.6, [{ t: 8.6, pose: ['shrug', { headTilt: 10 }], expr: 'worried' }, { t: 9.3, pose: ['shock', { headNod: -14 }], expr: 'surprised' }]) },
    }),
    cut({ id: 'pile', set: 'terrace', start: 9.55,
      camera: [{ t: 9.5, pos: [0.6, 2.5, 3.6], look: [0, 1.35, -0.5], fov: 58, push: 0.07, arc: -4 }],
      update: P.camFx({ shake: (t) => 0.018 * seg(t, 9.8, 10.4) }),
      actors: { tara: tara(9.4, [{ t: 9.4, pose: ['shock', { headNod: -14 }], expr: 'surprised' }, ...P.loop({ t0: 9.95, t1: 11, poses: ['cower', ['armsUp', { tilt: 6 }]], every: 5, expr: 'worried' })]) },
    }),
    cut({ id: 'zero', set: 'terrace', start: 11.0,
      camera: [{ t: 10.95, pos: [-0.6, 1.85, 2.5], look: [0, 1.6, -0.5], fov: 54, push: 0.05, arc: 3 }],
      update: P.camFx({ hits: [T.zero], hitAmp: 0.09, punch: [[T.zero, 0.07, 0.14]] }),
      actors: { tara: tara(10.9, [{ t: 10.9, pose: ['armsUp', { headTilt: -8 }], expr: 'sad' }, { t: T.zero, pose: ['shrug', { sx: 1.14, sy: 0.92, dy: -0.05 }], expr: 'closed' }, { t: T.zero + 0.12, pose: ['shrug', { headNod: 6 }], expr: 'dead' }]) },
    }),
    // ---- C. one clip per month
    cut({ id: 'aise', set: 'terrace', start: 12.34,
      camera: [{ t: 12.3, pos: [0.9, 1.35, 2.7], look: [0.05, 1.72, -0.9], fov: 58, push: 0.09, arc: -6 }],
      update: P.camFx({ punch: [[T.karo, 0.06, 0.16]] }),
      actors: { tara: tara(12.2, [{ t: 12.2, pose: 'hips', expr: 'smug' }, ...P.anticipate(T.aise, ['pointUp', { headTilt: 6 }], { expr: 'excited' })]) },
    }),
    cut({ id: 'wall', set: 'terrace', start: 13.42,
      camera: [{ t: 13.37, pos: [-0.9, 2.2, 4.0], look: [0, 2.0, -1.6], fov: 60, push: 0.04, arc: 8 }],
      update: P.camFx({ dutch: (t) => 3 - (t - 13.4) * 3 }),
    }),
    cut({ id: 'pick', set: 'terrace', start: 14.42,
      camera: [{ t: 14.37, pos: [0.7, 1.8, 2.3], look: [0.12, 1.72, -1.0], fov: 56, push: 0.07, arc: -4 }],
      update: P.camFx({ punch: [[T.chuno, 0.08, 0.18]] }),
      actors: { tara: tara(14.3, [{ t: 14.3, pose: ['mirror', 'holdUp'], at: [0.38, 0, -0.7], face: -14, expr: 'happy' }, { t: T.clip, pose: ['pointUp', { headTurn: -16, headTilt: 5 }], expr: 'excited' }]) },
    }),
    // ---- D. camera on, one breath
    cut({ id: 'camon', set: 'terrace', start: 15.32,
      camera: [{ t: 15.27, pos: [1.5, 1.7, 2.45], look: [0.0, 1.45, 0.3], fov: 62, push: 0.05, arc: 4 }],
      update: P.camFx({ punch: [[T.on, 0.07, 0.16]] }),
      actors: { tara: tara(15.2, [{ t: 15.2, pose: 'pointFwd', expr: 'happy', face: 8 }, { t: T.on + 0.15, pose: ['wave1', { headTilt: 8 }], expr: 'excited' }]) },
    }),
    cut({ id: 'saans', set: 'terrace', start: 16.52,
      camera: [{ t: 16.47, pos: [-0.3, 1.5, 2.3], look: [0, 1.62, -0.5], fov: 54, push: 0.12, arc: 2 }],
      actors: { tara: tara(16.4, [{ t: 16.4, pose: 'stand', expr: 'closed' }, { t: 16.75, pose: ['stretch', { lean: -6, headNod: -10 }], expr: 'closed' }, { t: 17.05, pose: ['stretch', { lean: -9, headNod: -14, sx: 1.06, sy: 1.14 }] }, { t: T.bolo, pose: TA, expr: 'excited' }, { t: 17.75, pose: TC }], { talk: [[17.4, 18.0]] }) },
    }),
    cut({ id: 'seekha', set: 'terrace', start: 18.05,
      camera: [{ t: 18.0, pos: [-0.95, 1.6, 2.35], look: [0, 1.68, -0.6], fov: 55, push: 0.06, arc: 3 }],
      update: P.camFx({ punch: [[T.seekha, 0.06, 0.16]] }),
      actors: { tara: tara(17.9, [{ t: 17.9, pose: TC, face: -10, expr: 'happy' }, { t: T.seekha - 0.05, pose: ['pointUp', { headTilt: 6 }], expr: 'excited' }], { talk: [[18.08, 19.3]] }) },
    }),
    cut({ id: 'khoya', set: 'terrace', start: 19.39,
      camera: [{ t: 19.34, pos: [0.95, 1.5, 2.3], look: [0, 1.68, -0.6], fov: 55, push: 0.08, arc: -3 }],
      actors: { tara: tara(19.3, [{ t: 19.3, pose: ['holdLow', { headTilt: -8 }], face: 10, expr: 'sad' }, { t: T.khoya, pose: ['crossed', { headTilt: -10, headNod: 8 }], expr: 'sad' }], { talk: [[19.4, 20.1]] }) },
    }),
    cut({ id: 'paaya', set: 'terrace', start: 20.22,
      camera: [{ t: 20.17, pos: [-0.1, 1.35, 2.4], look: [0, 1.72, -0.6], fov: 56, push: 0.08, arc: 5 }],
      update: P.camFx({ punch: [[T.paaya, 0.08, 0.16]], hits: [T.paaya], hitAmp: 0.025 }),
      actors: { tara: tara(20.1, [{ t: 20.1, pose: 'hips', expr: 'happy' }, ...P.react('cheer', T.paaya, { dur: 0.8 })], { talk: [[20.24, 21.1]] }) },
    }),
    cut({ id: 'galti', set: 'terrace', start: 21.24,
      camera: [{ t: 21.2, pos: [0.6, 1.65, 2.05], look: [0.05, 1.56, -0.5], fov: 54, push: 0.07, arc: -3 }],
      update: P.camFx({ dutch: (t) => (t < T.rukna ? 6 : 0), hits: [T.galti], hitAmp: 0.03, punch: [[T.rukna, 0.07, 0.16]] }),
      actors: { tara: tara(21.1, [{ t: 21.1, pose: 'facepalm', expr: 'worried' }, { t: T.rukna - 0.05, pose: TA, expr: 'excited' }, ...P.loop({ t0: T.mat, t1: 22.86, poses: [TC, TA], every: 6 })], { talk: [[21.9, 22.8]] }) },
    }),
    // ---- E. ShifuCut
    cut({ id: 'import', set: 'terrace', start: 22.84,
      camera: [{ t: 22.8, pos: [-1.0, 1.7, 1.2], look: [0, 3.15, -5.5], fov: 64, push: 0.09, arc: 4 }],
      update: P.camFx({ punch: [[T.shifu, 0.08, 0.2]] }),
      actors: { tara: tara(22.7, [{ t: 22.7, pose: ['pointUp', { headTilt: 5 }], at: [0.2, -0.36, -1.9], face: -16, expr: 'excited' }, { t: 23.5, pose: ['armsUp', { headTilt: -5 }] }]) },
    }),
    cut({ id: 'ed1', set: 'terrace', start: APP.ed,
      camera: [{ t: APP.ed - 0.05, pos: [-1.0, 3.62, -0.6], look: [0, 3.57, -7.2], fov: 50, push: 0.03, arc: 2 }],
      update: P.camFx({ hits: [T.katenge + 0.05, T.hatenge + 0.05], hitAmp: 0.035 }),
    }),
    cut({ id: 'ed2', set: 'terrace', start: 26.88,
      camera: [{ t: 26.83, pos: [1.0, 3.7, -0.7], look: [0, 3.57, -7.2], fov: 50, push: 0.04, arc: -2 }],
      update: P.camFx({ hits: [T.hook + 0.15], hitAmp: 0.03, punch: [[T.hook, 0.05, 0.22]] }),
    }),
    cut({ id: 'caps', set: 'terrace', start: APP.cap,
      camera: [{ t: APP.cap - 0.05, pos: [-0.6, 3.6, -0.7], look: [0, 3.6, -7.2], fov: 50, push: 0.06, arc: 3 }],
      update: P.camFx({ punch: [[T.khud, 0.05, 0.18]] }),
    }),
    // ---- F. twelve months, one reel, twenty minutes
    cut({ id: 'merge', set: 'terrace', start: 31.22,
      camera: [{ t: 31.17, pos: [0.8, 2.3, 4.4], look: [0, 2.24, -1.6], fov: 60, push: 0.035, arc: -5 }],
      update: P.camFx({ punch: [[T.reel2, 0.12, 0.2]], hits: [T.reel2], hitAmp: 0.03 }),
    }),
    cut({ id: 'bees', set: 'terrace', start: 32.84,
      camera: [{ t: 32.79, pos: [-0.9, 2.3, 2.75], look: [0.05, 2.45, -1.6], fov: 60, push: 0.06, arc: 5 }],
      update: P.camFx({ hits: [T.bees], hitAmp: 0.03 }),
    }),
    cut({ id: 'bhool', set: 'terrace', start: 33.8,
      camera: [{ t: 33.75, pos: [-0.75, 1.15, 2.3], look: [0.1, 1.72, -1.2], fov: 62, push: 0.05, arc: 4, rise: 0.1 }],
      actors: { tara: tara(33.7, [{ t: 33.7, pose: ['stand', { headNod: -10, headTilt: 8 }], face: -8, expr: 'worried' }, { t: T.bhool, pose: ['beg', { headNod: -14 }], expr: 'sad' }]) },
    }),
    cut({ id: 'cinema', set: 'terrace', start: 35.4,
      camera: [{ t: 35.35, pos: [0.8, 1.85, 3.5], look: [-0.1, 1.6, -2.6], fov: 58, push: 0.07, arc: -4 }],
      update: P.chain(hairBack('tara', '#2a1420'), hairBack('kabir', '#1c1420'), hairBack('meher', '#4a2618'), P.camFx({ punch: [[T.recap, 0.06, 0.18]] })),
      actors: {
        tara: { at: [-0.1, SIT, -0.7], face: 180, track: [{ t: 35.3, pose: 'armsUp', expr: 'happy' }, { t: 35.8, pose: 'cheer' }] },
        kabir: { at: [0.72, SIT, -0.8], face: 185, track: [{ t: 35.3, pose: 'sit', at: [0.72, -0.4, -0.8], expr: 'happy' }] },
        meher: { at: [-0.88, SIT, -0.8], face: 175, track: [{ t: 35.3, pose: 'sit', at: [-0.88, -0.4, -0.8], expr: 'happy' }] },
      },
    }),
    cut({ id: 'friends', set: 'terrace', start: 36.12,
      camera: [{ t: 36.07, pos: [-0.5, 1.6, 2.7], look: [0, 1.4, -0.9], fov: 58, push: 0.08, arc: 5 }],
      actors: {
        tara: { at: [0, 0, -0.75], face: 0, track: [{ t: 36.0, pose: 'cheer', expr: 'excited' }, ...P.loop({ t0: 36.3, t1: 37.12, poses: [['hips', { tilt: 4, headNod: -8 }], ['hips', { tilt: -3, headNod: 4 }]], every: 4, exprs: ['excited', 'happy'] })] },
        kabir: { at: [0.68, 0, -1.05], face: -14, track: P.react('laugh', 36.0, { dur: 1.1 }) },
        meher: { at: [-0.68, 0, -1.05], face: 14, track: [{ t: 36.0, pose: ['shock', { headTilt: 8 }], expr: 'happy' }, ...P.loop({ t0: 36.35, t1: 37.1, poses: [['shrug', { headTilt: 10 }], ['shrug', { headTilt: -4 }]], every: 4, exprs: ['happy', 'excited'] })] },
      },
    }),
    // ---- G. save + comment
    cut({ id: 'save', set: 'terrace', start: 37.08,
      camera: [{ t: 37.03, pos: [-0.65, 1.55, 2.3], look: [0.05, 1.62, -0.5], fov: 54, push: 0.06, arc: 4 }],
      update: P.camFx({ punch: [[T.save, 0.06, 0.16]] }),
      actors: { tara: tara(37.0, [{ t: 37.0, pose: ['mirror', ['pointUp', { headTilt: -6 }]], expr: 'excited' }]) },
    }),
    cut({ id: 'key', set: 'terrace', start: 37.94,
      camera: [{ t: 37.89, pos: [0.3, 1.5, 3.5], look: [0, 2.02, -1.0], fov: 60, push: 0.04, arc: -3 }],
      update: P.camFx({ punch: [[T.key, 0.06, 0.2]], hits: [T.key], hitAmp: 0.03 }),
      actors: { tara: tara(37.8, [{ t: 37.8, pose: 'wave1', expr: 'happy' }, { t: T.key, pose: ['cheer', { headNod: -4 }], expr: 'excited' }]) },
    }),
  ].map((o) => ({ ...o, update: P.chain(noBack, o.update) })),
  fx: [
    fx.flash({ t: T.on, frames: 3, strength: 0.18, bloom: 0.25, color: '#fff0d8' }),
    fx.flash({ t: T.reel2, frames: 3, strength: 0.2, bloom: 0.3, color: '#fff0d8' }),
    fx.flash({ t: T.key, frames: 3, strength: 0.2, bloom: 0.3, color: '#ffe0ee' }),
  ],
  audio: {
    vo: 'audio/vo.mp3', tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 21, sections: [{ t: T.key - 0.1, gainDb: 2 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -16 }, { t: T.saal, file: 'audio/sparkle.wav', peakDb: -20 }, { t: 1.52, file: 'audio/pop.wav', peakDb: -18 }, { t: T.bache, file: 'audio/click.wav', peakDb: -18 },
      { t: 2.84, file: 'audio/swoosh.wav', peakDb: -20 }, { t: T.sabse, file: 'audio/pop.wav', peakDb: -20 }, { t: 4.6, file: 'audio/whoosh.wav', peakDb: -20 }, { t: 6.4, file: 'audio/swoosh.wav', peakDb: -20 }, { t: T.mera, file: 'audio/pop.wav', peakDb: -18 },
      { t: 7.1, file: 'audio/whoosh.wav', peakDb: -22 }, { t: T.minute, file: 'audio/bell.wav', peakDb: -18 }, { t: T.problem, file: 'audio/fail.wav', peakDb: -19 },
      { t: 9.75, file: 'audio/thud.wav', peakDb: -18 }, { t: 10.1, file: 'audio/thud.wav', peakDb: -18 }, { t: 10.45, file: 'audio/thud.wav', peakDb: -17 }, { t: 10.8, file: 'audio/thud.wav', peakDb: -18 }, { t: T.zero, file: 'audio/hit.wav', peakDb: -13 },
      { t: T.aise, file: 'audio/sparkle.wav', peakDb: -18 }, ...[0, 2, 4, 6, 8, 10].map((i) => ({ t: TICK(i), file: 'audio/pop.wav', peakDb: -21 })), { t: T.chuno, file: 'audio/ding.wav', peakDb: -18 },
      { t: 15.32, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.on, file: 'audio/shutter.wav', peakDb: -15 }, { t: 16.7, file: 'audio/whoosh.wav', peakDb: -24 },
      { t: T.seekha - 0.1, file: 'audio/pop.wav', peakDb: -17 }, { t: T.khoya - 0.1, file: 'audio/pop.wav', peakDb: -17 }, { t: T.paaya - 0.1, file: 'audio/sparkle.wav', peakDb: -16 },
      { t: T.galti, file: 'audio/bubble.wav', peakDb: -18 }, { t: T.rukna, file: 'audio/ding.wav', peakDb: -19 }, { t: 22.86, file: 'audio/whoosh.wav', peakDb: -18 }, { t: T.shifu + 0.12, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.fillers, file: 'audio/click.wav', peakDb: -22 }, { t: T.katenge + 0.02, file: 'audio/snip.wav', peakDb: -13 }, { t: T.hatenge + 0.02, file: 'audio/snip.wav', peakDb: -14 }, { t: T.sachchi + 0.1, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.hook + 0.12, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -21 }, { t: T.captions + 0.3, file: 'audio/pop.wav', peakDb: -22 }, { t: T.khud, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.barah2, file: 'audio/pop.wav', peakDb: -20 }, { t: 32.1, file: 'audio/swoosh.wav', peakDb: -19 }, { t: T.reel2, file: 'audio/hit.wav', peakDb: -16 }, { t: T.bees, file: 'audio/ding.wav', peakDb: -16 },
      { t: 33.85, file: 'audio/swoosh.wav', peakDb: -24 }, { t: T.recap, file: 'audio/sparkle.wav', peakDb: -18 }, { t: T.yaad, file: 'audio/poof.wav', peakDb: -20 }, { t: T.save, file: 'audio/pop.wav', peakDb: -17 }, { t: T.comment, file: 'audio/pop.wav', peakDb: -20 }, { t: T.key, file: 'audio/hit.wav', peakDb: -13 }, { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
