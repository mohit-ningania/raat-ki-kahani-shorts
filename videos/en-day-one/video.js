// en-day-one: "On January first, Leo made the same resolution he made every year." (keyword DAYONE).
// Cinematic little comeback: one desk, blue gloom turning to gold. The same failed note every year, a timeline monster that
// eats the weekend, then one rule (record first, think later), sunrise recordings, ShifuCut before breakfast, Day 1 / 30 / 90.
// No dates or year numbers on screen (month names only). Rules: videos/_pro/QUALITY.md, BRIEF_APP.md, BRIEF_YEAREND.md.
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, popOut, seg, E, setS, bob, txt, rr, fit, toon, clamp01, lerp, win } = P;
// signs stay a touch below pure white so bloom never eats the letters
const dim = (q) => { q.material.color.multiplyScalar(0.9); return q; };
const sign = (...a) => dim(P.sign(...a)), pill = (...a) => dim(P.pill(...a));

// ---------------------------------------------------------------- word times (words.json)
const T = {
  january: 0.32, first: 0.88, leo: 1.6, same: 2.32, resolution: 2.56, made: 3.36, every: 3.76, year: 4.08, this1: 4.96, year2: 5.52, start: 6.08, channel: 6.76,
  every2: 7.52, died: 8.56, february: 8.96, not: 9.92, nothing: 10.68, say: 11.04, one: 12.24, video: 12.48, whole: 13.42, weekend: 13.6, edit: 14.24,
  this3: 15.08, changed: 15.96, one2: 16.24, rule: 16.48, record: 17.32, first2: 17.6, think: 18.36, later: 18.56, morning: 19.6, sixty: 20.28, seconds: 20.56, camera: 21.12,
  mistakes: 21.76, all: 22.36, then: 23.08, shifu: 23.6, ums: 24.52, gone1: 24.96, pauses: 25.36, gone2: 25.84, best: 26.44, line: 26.64, first3: 26.88, captions: 27.48, on: 27.92,
  done: 28.56, breakfast: 29.12, day1: 30.08, nine: 31.0, day30: 32.0, stranger: 33.04, said: 33.44, changed2: 34.24, week: 34.96, day90: 35.6, stopped: 36.72, excuses: 37.28, good: 38.16,
  theYear: 38.92, doesnt: 39.32, change: 39.6, january2: 40.08, you: 41.44, comment: 42.32, key: 42.8, yours: 44.08,
};
const APP = { ed: 24.45, cap: 27.42 };
const NAVY = '#16233f', GOLD = '#ffc04a', AMBER = '#f28c2e', CREAM = '#fff4dc', INKC = '#1c1a2a', CORAL = '#ff6a55', TEAL = '#1fa39a', STEEL = '#8fa3c4';
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
// 0 = blue gloom, 1 = gold morning
const gold = (t) => pw(t, [[15.0, 0], [16.6, 0.3], [19.3, 0.38], [20.4, 1], [38.9, 1], [38.91, 0], [41.4, 0], [41.62, 1]]);
const partyNight = (t) => t < 7.45 || (t > 38.9 && t < 41.42);
const btw = (t, a, b) => t >= a && t < b;

// ---------------------------------------------------------------- 2D
/** Leo in the phone preview: warm window light behind him */
function leoPreview(g, x, y, w, h, t = 0) {
  g.save(); rr(g, x, y, w, h, 6); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#ffdf9a'); gr.addColorStop(1, '#f7a45c'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = '#fff3c8'; g.beginPath(); g.arc(x + w * 0.76, y + h * 0.2, w * 0.13, 0, 7); g.fill(); g.strokeStyle = '#a8603c'; g.lineWidth = w * 0.025; g.strokeRect(x + w * 0.52, y + h * 0.05, w * 0.42, h * 0.3); g.beginPath(); g.moveTo(x + w * 0.73, y + h * 0.05); g.lineTo(x + w * 0.73, y + h * 0.35); g.stroke();
  const cx = x + w * 0.48, cy = y + h * 0.5 + Math.sin(t * 2.4) * h * 0.005, R = w * 0.22;
  g.fillStyle = TEAL; rr(g, cx - w * 0.36, y + h * 0.7, w * 0.72, h * 0.5, w * 0.2); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = w * 0.02; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * w * 0.05, y + h * 0.72); g.lineTo(cx + s * w * 0.055, y + h * 0.84); g.stroke(); }
  g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.lineWidth = w * 0.018; g.strokeStyle = INKC; g.stroke();
  g.fillStyle = '#a24b26'; g.beginPath(); g.arc(cx, cy - R * 0.06, R * 1.05, Math.PI * 1.1, Math.PI * 1.9); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * R * 0.36, cy + R * 0.02, R * 0.09, R * 0.12, 0, 0, 7); g.fill(); }
  const mo = 0.35 + 0.65 * Math.abs(Math.sin(t * 9)); g.fillStyle = '#7a2030'; g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.24, R * 0.16 * mo + R * 0.03, 0, 0, 7); g.fill();
  g.restore();
}
const NOTE_AGE = ['#fff6d8', '#f5e6b8', '#ead39a', '#dcc084', '#cdae72'];
function noteDraw(age, { l1 = 'THIS YEAR I', l2 = 'START MY', l3 = 'CHANNEL' } = {}) {
  return (g, w, h) => {
    g.fillStyle = NOTE_AGE[age]; g.beginPath(); g.moveTo(8, 8); g.lineTo(w - 8, 8); g.lineTo(w - 8, h - 60); g.lineTo(w - 70, h - 8); g.lineTo(8, h - 8); g.closePath(); g.fill(); g.lineWidth = 9; g.strokeStyle = INKC; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = 'rgba(0,0,0,0.14)'; g.beginPath(); g.moveTo(w - 70, h - 8); g.lineTo(w - 70, h - 60); g.lineTo(w - 8, h - 60); g.closePath(); g.fill(); g.lineWidth = 6; g.stroke();
    if (age > 1) { g.strokeStyle = 'rgba(110,80,40,0.35)'; g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.1, h * 0.9); g.lineTo(w * 0.35, h * 0.4); g.lineTo(w * 0.28, h * 0.1); g.moveTo(w * 0.9, h * 0.15); g.lineTo(w * 0.7, h * 0.5); g.stroke(); }
    txt(g, l1, w / 2, h * 0.2, fit(g, l1, h * 0.15, w * 0.8), '#5a5670'); txt(g, l2, w / 2, h * 0.46, fit(g, l2, h * 0.27, w * 0.84), '#24407c'); txt(g, l3, w / 2, h * 0.75, fit(g, l3, h * 0.27, w * 0.84), '#24407c');
  };
}
const card = (w, h, lines, { bg = '#ffffff', fg = INKC, rim = INKC, px = 480, at, rot, order = 7, r = 40, lw = 12 } = {}) => sign(w, h, (g, W, H) => { rr(g, lw, lw, W - lw * 2, H - lw * 2, r); g.fillStyle = bg; g.fill(); g.lineWidth = lw; g.strokeStyle = rim; g.stroke(); lines.forEach((l, i) => { const s = Array.isArray(l) ? l[0] : l, k = Array.isArray(l) ? l[1] : 1, c = Array.isArray(l) && l[2] ? l[2] : fg; txt(g, s, W / 2, H * (i + 0.5) / lines.length + (lines.length > 1 ? (0.5 - i / (lines.length - 1)) * H * 0.05 : H * 0.02), fit(g, s, H * 0.62 * k / lines.length, W * 0.86), c); }); }, { px, at, rot, order });
const ICONS = [
  (g, s) => { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(0, -s * 0.12, s * 0.42, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#c8ccd8'; g.fillRect(-s * 0.17, s * 0.3, s * 0.34, s * 0.24); g.strokeRect(-s * 0.17, s * 0.3, s * 0.34, s * 0.24); },
  (g, s) => { g.fillStyle = '#ff5f7a'; g.beginPath(); g.moveTo(0, s * 0.48); g.bezierCurveTo(-s * 0.95, -s * 0.1, -s * 0.35, -s * 0.7, 0, -s * 0.2); g.bezierCurveTo(s * 0.35, -s * 0.7, s * 0.95, -s * 0.1, 0, s * 0.48); g.fill(); g.stroke(); },
  (g, s) => { g.fillStyle = '#7a5cf0'; g.fillRect(-s * 0.5, -s * 0.3, s, s * 0.68); g.strokeRect(-s * 0.5, -s * 0.3, s, s * 0.68); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(0, s * 0.04, s * 0.22, 0, 7); g.fill(); g.stroke(); },
  (g, s) => { g.fillStyle = '#2fc48d'; g.beginPath(); g.ellipse(-s * 0.2, s * 0.34, s * 0.22, s * 0.16, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(0, s * 0.34); g.lineTo(0, -s * 0.5); g.lineTo(s * 0.36, -s * 0.34); g.stroke(); },
  (g, s) => { g.fillStyle = '#ff9a3a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? s * 0.24 : s * 0.55; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke(); },
  (g, s) => { g.fillStyle = '#4aa8ff'; g.beginPath(); g.moveTo(0, -s * 0.6); g.quadraticCurveTo(s * 0.35, -s * 0.1, s * 0.2, s * 0.35); g.lineTo(-s * 0.2, s * 0.35); g.quadraticCurveTo(-s * 0.35, -s * 0.1, 0, -s * 0.6); g.fill(); g.stroke(); g.fillStyle = '#ff6a3a'; g.beginPath(); g.moveTo(-s * 0.14, s * 0.38); g.lineTo(0, s * 0.62); g.lineTo(s * 0.14, s * 0.38); g.fill(); },
];

// ---------------------------------------------------------------- fireworks (pure function of t)
let _dot = null; const dotTex = () => (_dot ??= world.drawnTexture(64, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.42, 0, 7); g.fill(); }));
function firework({ at, t0, color, R = 1.6, n = 70, life = 1.1, seed = 1 }) {
  const r = mulberry32(seed), dirs = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 * 5, k = 0.35 + 0.65 * ((i % 5 + 1) / 5); dirs.push([Math.cos(a) * k, Math.sin(a) * k, r()]); }
  const pos = new Float32Array(n * 6), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.LineBasicMaterial({ color, transparent: true, depthWrite: false, fog: false, toneMapped: false }); const o = new THREE.LineSegments(g, m); o.frustumCulled = false; o.renderOrder = 1;
  const pts = new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color, size: 0.17, map: dotTex(), alphaTest: 0.02, transparent: true, depthWrite: false, fog: false, toneMapped: false })); const pp = new Float32Array(n * 3); pts.geometry.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pts.frustumCulled = false; pts.renderOrder = 1;
  const grp = new THREE.Group(); grp.add(o); grp.add(pts);
  return { object: grp, update: (t) => { const a = (t - t0) / life; grp.visible = a > 0 && a < 1; if (!grp.visible) return; const e = E.outCubic(a), e0 = E.outCubic(Math.max(0, a - 0.16)); dirs.forEach(([x, y, k], i) => { const d = -0.5 * a * a; pos.set([at[0] + x * R * e0, at[1] + y * R * e0 + d, at[2], at[0] + x * R * e, at[1] + y * R * e + d, at[2]], i * 6); pp.set([at[0] + x * R * e, at[1] + y * R * e + d, at[2]], i * 3); }); g.attributes.position.needsUpdate = true; pts.geometry.attributes.position.needsUpdate = true; m.opacity = 0.9 * (1 - a) ** 0.7; pts.material.opacity = 1 - a * a; } };
}

// ---------------------------------------------------------------- SET: Leo's desk by the window
const DESK = 0.86, LZ = -0.8, LEO = [0, 0, LZ], FZ = -0.42; // FZ = plane of the floating signs, just in front of Leo
function room() {
  const set = new Set3D({
    background: '#24365c', fog: { color: '#31456c', density: 0.02 },
    grade: { vignette: 0.26, vignetteColor: '#0c1428', saturation: 1.06, contrast: 1.0 },
    bloom: { strength: 0.36, radius: 0.5, threshold: 1.0 }, charTint: '#ffffff',
  });
  const wallM = toon('#ffffff'), wallS = toon('#ffffff'), wood = '#9a6238';
  const wb = (w, h, x, y) => { const m = world.box({ size: [w, h, 0.16], at: [x, y, -2.3], material: wallM }); set.add(m); };
  wb(1.3, 5.4, -1.95, 2.7); wb(1.3, 5.4, 1.95, 2.7); wb(2.6, 1.0, 0, 0.5); wb(2.6, 2.5, 0, 4.15);
  for (const s of [-1, 1]) set.add(world.box({ size: [0.16, 5.4, 6], at: [s * 2.6, 2.7, 0.5], material: wallS }));
  const fl = world.quad({ size: [5.4, 6], at: [0, 0, 0.5], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.plankTexture({ base: '#8a6a58', planks: 6 }) }) }); fl.receiveShadow = true; set.add(fl);
  // window frame
  for (const [w, h, x, y] of [[2.76, 0.1, 0, 2.93], [2.76, 0.12, 0, 0.98], [0.1, 2.0, -1.33, 1.95], [0.1, 2.0, 1.33, 1.95], [0.06, 1.9, 0, 1.95], [2.6, 0.05, 0, 2.25]]) set.add(world.box({ size: [w, h, 0.22], at: [x, y, -2.26], color: '#e9e3d6' }));
  // skies behind the window: night / rain / dawn / gold, cross-faded
  const sky = (stops, extra) => { const q = world.quad({ size: [16, 11], at: [0, 2.4, -9], material: world.flat({ map: world.drawnTexture(512, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([p, c]) => gr.addColorStop(p, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); extra?.(g, w, h); }), transparent: true, depthWrite: false, fog: false }) }); set.add(q); return q; };
  const sNight = sky([[0, '#0c1634'], [0.6, '#22386e'], [1, '#3a5590']], (g, w, h) => { const r = mulberry32(4); g.fillStyle = '#dfe8ff'; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(r() * w, r() * h * 0.6, 0.8 + r() * 1.4, 0, 7); g.fill(); } });
  const sRain = sky([[0, '#33435e'], [0.7, '#5d708c'], [1, '#7c8da6']], (g, w, h) => { const r = mulberry32(8); for (let i = 0; i < 26; i++) { g.fillStyle = 'rgba(40,54,78,0.25)'; g.beginPath(); g.ellipse(r() * w, r() * h * 0.5, 60 + r() * 60, 18 + r() * 20, 0, 0, 7); g.fill(); } });
  const sDawn = sky([[0, '#4a4a86'], [0.55, '#c07a92'], [1, '#f2b08a']]); const sGold = sky([[0, '#6fb4e8'], [0.5, '#ffd9a0'], [1, '#ffb15e']], (g, w, h) => { g.fillStyle = 'rgba(255,255,255,0.5)'; for (const [x, y, s] of [[90, 120, 1], [360, 90, 1.2], [260, 190, 0.8]]) for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 18 * s, y + (k % 2) * 6, 26 * s, 11 * s, 0, 0, 7); g.fill(); } });
  sNight.renderOrder = -6; sRain.renderOrder = -5; sDawn.renderOrder = -4; sGold.renderOrder = -3;
  const sun = new THREE.Group(); set.add(sun); const s1 = new THREE.Mesh(new THREE.CircleGeometry(0.75, 40), world.glow({ color: '#fff0b8', intensity: 0.98 })); const s2 = new THREE.Mesh(new THREE.CircleGeometry(1.25, 40), new THREE.MeshBasicMaterial({ color: '#ffd888', transparent: true, opacity: 0.4, toneMapped: false, fog: false, depthWrite: false })); s2.position.z = -0.05; s1.renderOrder = -1; s2.renderOrder = -2; sun.add(s1); sun.add(s2);
  // city silhouettes with a few lit windows
  const cityM = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, toneMapped: false }), litM = new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, toneMapped: false }); const r = mulberry32(11);
  for (let i = 0; i < 13; i++) { const w = 0.6 + r() * 0.6, h = 1.2 + r() * 1.9, x = -4.6 + i * 0.78; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.4), cityM); b.position.set(x, h / 2 - 0.2, -7.6 + (i % 2) * 0.4); set.add(b); for (let k = 0; k < 4; k++) if (r() > 0.4) { const q = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.12), litM); q.position.set(x + (r() - 0.5) * w * 0.6, h * (0.35 + r() * 0.5), -7.37 + (i % 2) * 0.4); set.add(q); } }
  // fireworks
  const FW = [[-0.7, 3.0, -0.28, '#ffd23a', 1.5], [0.9, 2.7, 0.1, '#ff6a8a', 1.25], [0.0, 3.3, 0.72, '#5fd0ff', 1.5], [-1.1, 2.6, 1.25, '#b58aff', 1.1], [1.0, 3.2, 1.75, '#ffd23a', 1.3], [-0.6, 3.1, 2.4, '#6ff0b0', 1.2], [0.8, 2.9, 3.1, '#ff8a4a', 1.2], [-0.9, 3.1, 3.8, '#5fd0ff', 1.3], [0.3, 3.2, 4.6, '#ff6a8a', 1.3], [-0.9, 2.9, 5.5, '#ffd23a', 1.1], [1.0, 3.0, 6.3, '#b58aff', 1.2], [-0.5, 3.1, 39.95, '#ffd23a', 1.4], [0.9, 2.9, 40.45, '#5fd0ff', 1.2], [-0.9, 2.8, 40.95, '#ff6a8a', 1.1]];
  FW.forEach(([x, y, t0, c, R], i) => set.add(firework({ at: [x * 1.6, y, -6.9], t0, color: c, R, seed: i + 3 })));
  const rain = P.rain({ center: [0, 2.2, -3.4], size: [3.6, 3.4, 0.8], count: 170, speed: 7, len: 0.22, tilt: 0.08, color: '#c8dcf4', intensity: 0.7 }); set.add(rain);

  // desk
  const D = new THREE.Group(); set.add(D);
  D.add(world.box({ size: [2.7, 0.07, 0.86], at: [0, DESK - 0.035, -0.12], color: wood })); D.add(world.box({ size: [2.5, 0.72, 0.06], at: [0, 0.44, 0.2], color: '#7c4c2c' })); for (const x of [-0.8, 0.8]) D.add(world.box({ size: [0.7, 0.5, 0.03], at: [x, 0.5, 0.245], color: '#8f5a34' })); for (const x of [-0.8, 0.8]) D.add(world.box({ size: [0.2, 0.035, 0.03], at: [x, 0.62, 0.27], color: GOLD }));
  // lamp
  const LP = new THREE.Group(); LP.position.set(0.98, DESK, -0.3); set.add(LP); LP.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.04, 20), toon(CORAL))); const l1 = world.box({ size: [0.03, 0.4, 0.03], at: [0.05, 0.2, 0], rot: [0, 0, -0.25], color: '#5a5f70' }); LP.add(l1); const l2 = world.box({ size: [0.03, 0.36, 0.03], at: [-0.02, 0.5, 0], rot: [0, 0, 0.65], color: '#5a5f70' }); LP.add(l2); const lh = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.17, 20, 1, true), toon(CORAL, { side: THREE.DoubleSide })); lh.position.set(-0.17, 0.6, 0); lh.rotation.z = -0.5; LP.add(lh); const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 14, 10), P.neon('#ffe0a0', 1.0)); bulb.position.set(-0.19, 0.55, 0); LP.add(bulb); P.ink(LP, 0.008);
  // plant: droops in the gloom, stands up in the gold
  const PL = new THREE.Group(); PL.position.set(-1.0, DESK, -0.25); set.add(PL); const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.17, 18), toon('#d9785a')); pot.position.y = 0.085; PL.add(pot); const stems = []; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.y = 0.16; g.rotation.y = i * 1.26; const st = world.box({ size: [0.016, 0.3, 0.016], at: [0, 0.15, 0], color: '#3f8a52' }); g.add(st); const lf = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), toon('#58b56a')); lf.scale.set(0.75, 1.3, 0.35); lf.position.y = 0.34; g.add(lf); PL.add(g); stems.push({ g, lf }); } P.ink(PL, 0.007);
  // mug
  const MG = new THREE.Group(); set.add(MG); { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.15, 20), toon('#ffffff')); b.position.y = 0.075; MG.add(b); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.067, 0.065, 0.05, 20), toon(TEAL)); st.position.y = 0.075; MG.add(st); const h = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.011, 8, 16, Math.PI), toon('#ffffff')); h.rotation.z = -Math.PI / 2; h.position.set(0.065, 0.075, 0); MG.add(h); P.ink(MG, 0.007); }
  const spill = new THREE.Mesh(new THREE.CircleGeometry(0.17, 28), new THREE.MeshBasicMaterial({ color: '#6a3c1e' })); spill.rotation.x = -Math.PI / 2; spill.position.set(-0.3, DESK + 0.004, 0.1); set.add(spill);
  // tripod phone (screen faces Leo) for the sunrise recordings
  const TP = new THREE.Group(); TP.position.set(0.34, DESK, 0.06); TP.rotation.y = 0.35; set.add(TP); TP.add(world.box({ size: [0.02, 0.26, 0.02], at: [0, 0.16, 0], color: INKC })); for (let k = 0; k < 3; k++) { const a = k * 2.094; TP.add(world.box({ size: [0.016, 0.17, 0.016], at: [Math.sin(a) * 0.045, 0.07, Math.cos(a) * 0.045], rot: [-Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55], color: INKC })); } const tb = world.box({ size: [0.17, 0.33, 0.022], at: [0, 0.44, 0], color: '#23202f' }); TP.add(tb); for (const y of [0.55, 0.49]) { const ln = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.012, 16), toon('#5a566e')); ln.rotation.x = Math.PI / 2; ln.position.set(0.045, y, 0.014); TP.add(ln); } const recD = new THREE.Mesh(new THREE.SphereGeometry(0.014, 12, 8), P.neon('#ff3b4a', 1.1)); recD.position.set(-0.05, 0.56, 0.014); TP.add(recD);
  // laptop back (gloom years)
  const LT = new THREE.Group(); LT.position.set(0.0, DESK, -0.02); set.add(LT); LT.add(world.box({ size: [0.52, 0.02, 0.3], at: [0, 0.01, -0.1], color: '#8a93a8' })); LT.add(world.box({ size: [0.52, 0.32, 0.018], at: [0, 0.17, 0.07], rot: [0.16, 0, 0], color: '#a9b2c6' })); const ldot = new THREE.Mesh(new THREE.CircleGeometry(0.028, 20), toon('#dfe6f4')); ldot.position.set(0, 0.17, 0.082); ldot.rotation.x = 0.16; LT.add(ldot);

  // the resolution notes: one per "year", same words, older and older paper
  const NG = new THREE.Group(); set.add(NG); const notes = NOTE_AGE.map((_, i) => { const q = sign(0.94, 0.6, noteDraw(i), { px: 560, order: 5 }); NG.add(q); return q; });
  const again = pill(0.6, 0.2, 'AGAIN', { at: [0, 2.56, FZ], bg: CORAL, fg: '#ffffff', order: 7 }), again2 = pill(0.9, 0.2, 'AND AGAIN', { at: [0, 2.56, FZ], bg: CORAL, fg: '#ffffff', order: 7 }), again3 = pill(1.1, 0.2, 'EVERY. YEAR.', { at: [0, 2.56, FZ], bg: NAVY, fg: '#ffffff', rim: GOLD, order: 7 }); set.add(again); set.add(again2); set.add(again3);
  // MY CHANNEL screen
  const MC = sign(0.86, 0.533, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, 40); g.fillStyle = '#ff5a4a'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.42, h * 0.16); g.lineTo(w * 0.62, h * 0.34); g.lineTo(w * 0.42, h * 0.52); g.closePath(); g.fill(); txt(g, 'MY CHANNEL', w / 2, h * 0.74, fit(g, 'MY CHANNEL', h * 0.24, w * 0.84), '#ffffff'); }, { px: 605, at: [0, 2.14, FZ], order: 7 }); set.add(MC);
  // left wall: month pages + the pinned note
  const WL = new THREE.Group(); WL.position.set(-2.5, 0, -0.3); WL.rotation.y = Math.PI / 2; set.add(WL);
  const page = (m, col) => sign(0.96, 0.66, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, 24); g.fillStyle = '#ffffff'; g.fill(); g.save(); g.clip(); g.fillStyle = col; g.fillRect(0, 0, w, h * 0.3); g.restore(); g.lineWidth = 11; g.strokeStyle = INKC; rr(g, 8, 8, w - 16, h - 16, 24); g.stroke(); for (const x of [0.22, 0.5, 0.78]) { g.fillStyle = INKC; g.beginPath(); g.arc(w * x, h * 0.15, 15, 0, 7); g.fill(); } txt(g, m, w / 2, h * 0.65, fit(g, m, h * 0.34, w * 0.84), INKC); }, { px: 520, order: 3 });
  const pFeb = page('FEBRUARY', STEEL); pFeb.position.set(0, 2.16, 0.03); WL.add(pFeb); const janP = new THREE.Group(); janP.position.set(0, 2.48, 0.05); WL.add(janP); const pJan = page('JANUARY', CORAL); pJan.position.y = -0.32; pJan.renderOrder = 4; janP.add(pJan);
  const pinN = new THREE.Group(); WL.add(pinN); const pn = sign(0.66, 0.42, noteDraw(0), { px: 640, order: 4 }); pn.position.set(0.24, -0.19, 0); pinN.add(pn); const tack = new THREE.Mesh(new THREE.SphereGeometry(0.03, 14, 10), toon(CORAL)); tack.position.set(-0.24, 1.76, 0.07); WL.add(tack);
  const web = sign(0.7, 0.7, (g, w, h) => { g.strokeStyle = 'rgba(230,238,250,0.75)'; g.lineWidth = 7; for (let i = 0; i < 5; i++) { const a = i * Math.PI / 8; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w, Math.sin(a) * h); g.stroke(); } for (const k of [0.3, 0.55, 0.8]) { g.beginPath(); for (let i = 0; i < 5; i++) { const a = i * Math.PI / 8, q = w * k * (i % 2 ? 0.88 : 1); g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.stroke(); } }, { px: 400, at: [-0.62, 2.72, 0.03], order: 2 }); WL.add(web);
  // idea bubbles
  const ideas = ICONS.map((ic, i) => { const q = sign(0.21, 0.21, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = INKC; g.lineJoin = 'round'; g.lineCap = 'round'; g.stroke(); g.translate(w / 2, h / 2); g.lineWidth = 9; ic(g, w * 0.44); }, { px: 1086, order: 6 }); set.add(q); return q; });
  // rule card: flips from the old note to the new rule
  const RC = new THREE.Group(); RC.position.set(0, 2.09, FZ); set.add(RC); const rOld = sign(0.94, 0.6, noteDraw(3), { px: 560, order: 5 }); RC.add(rOld); const rNew = card(0.94, 0.6, [['1 NEW', 1.0, AMBER], ['RULE', 1.1]], { bg: CREAM, rim: AMBER, px: 560, order: 6 }); RC.add(rNew);
  // record button + the two rule boards
  const BT = new THREE.Group(); BT.position.set(-0.1, DESK, -0.16); set.add(BT); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.06, 32), toon('#e8ebf2')); base.position.y = 0.03; BT.add(base); const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.11, 32), toon('#f0303f')); BT.add(cap); P.ink(BT, 0.01);
  const rl1 = card(0.82, 0.21, ['RECORD FIRST'], { bg: '#f0303f', fg: '#ffffff', rim: '#ffffff', at: [0, 2.16, FZ], px: 580, r: 50 }), rl2 = card(0.68, 0.17, ['THINK LATER'], { bg: '#dfe5f0', fg: '#54607c', rim: '#ffffff', at: [0, 1.96, FZ], px: 640, r: 44 }); set.add(rl1); set.add(rl2);
  // sixty-second ring
  const ringC = (() => { const cv = document.createElement('canvas'); cv.width = cv.height = 420; const cx = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; const q = world.quad({ size: [0.62, 0.62], at: [0, 2.2, FZ], material: world.flat({ map: tx, transparent: true, depthWrite: false }) }); q.material.color.multiplyScalar(0.92); q.renderOrder = 7; set.add(q); return { q, draw: (t) => { const u = clamp01((t - T.sixty) / 1.9), n = Math.round(60 * (1 - u)); cx.clearRect(0, 0, 420, 420); cx.fillStyle = '#ffffff'; cx.beginPath(); cx.arc(210, 210, 196, 0, 7); cx.fill(); cx.lineWidth = 34; cx.strokeStyle = '#e4e0d2'; cx.beginPath(); cx.arc(210, 210, 172, 0, 7); cx.stroke(); cx.strokeStyle = AMBER; cx.lineCap = 'round'; cx.beginPath(); cx.arc(210, 210, 172, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0.002, 1 - u)); cx.stroke(); txt(cx, String(n), 210, 192, 150, INKC); txt(cx, 'SEC', 210, 292, 54, '#7a7488'); tx.needsUpdate = true; } }; })();
  const oops = pill(0.5, 0.2, 'OOPS!', { at: [-0.2, 2.02, FZ], bg: CORAL, fg: '#ffffff', order: 7 }), keep = pill(0.66, 0.18, 'KEEP IT ALL', { at: [0, 2.0, FZ], bg: TEAL, fg: '#ffffff', order: 7 }); set.add(oops); set.add(keep);
  // breakfast: toaster, toast, plate, phone facing us
  const BF = new THREE.Group(); set.add(BF); const tsr = new THREE.Group(); tsr.position.set(0.33, DESK, 0.0); BF.add(tsr); { const b = world.box({ size: [0.36, 0.24, 0.2], at: [0, 0.14, 0], color: '#e4574a' }); tsr.add(b); tsr.add(world.box({ size: [0.3, 0.02, 0.03], at: [0, 0.262, 0.04], color: '#2a2430' })); tsr.add(world.box({ size: [0.3, 0.02, 0.03], at: [0, 0.262, -0.04], color: '#2a2430' })); tsr.add(world.box({ size: [0.03, 0.06, 0.05], at: [0.2, 0.18, 0], color: '#2a2430' })); P.ink(tsr, 0.008); }
  const mkToast = () => { const g = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-0.1, -0.1); s.lineTo(0.1, -0.1); s.lineTo(0.1, 0.04); s.quadraticCurveTo(0.15, 0.12, 0.05, 0.13); s.lineTo(-0.05, 0.13); s.quadraticCurveTo(-0.15, 0.12, -0.1, 0.04); s.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.035, bevelEnabled: false }), toon('#b4702e')); m.castShadow = true; g.add(m); const f = new THREE.Mesh(new THREE.ShapeGeometry(s), toon('#f2c078')); f.scale.setScalar(0.84); f.position.z = 0.037; g.add(f); P.ink(g, 0.007); BF.add(g); return g; }; const to1 = mkToast(), to2 = mkToast();
  const bph = A.appPhone({ w: 0.32, at: [-0.33, DESK + 0.34, 0.0], rot: [-0.08, 0.1, 0], opts: { name: 'Leo', greeting: 'Good morning', clock: '6:42', title: 'Day 1', preview: leoPreview }, script: [{ t: 27.9, screen: 'export', dur: 0.92, opts: { doneText: 'Ready to post', length: 38 } }] }); BF.add(bph.group);
  // DAY boards
  const dayB = (s) => sign(0.66, 0.23, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, 40); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffd15c'); gr.addColorStop(1, '#f79a35'); g.fillStyle = gr; g.fill(); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, s, w / 2, h * 0.53, fit(g, s, h * 0.66, w * 0.86), INKC); }, { px: 800, at: [0, 2.27, FZ], order: 7 });
  const d1 = dayB('DAY 1'), d30 = dayB('DAY 30'), d90 = dayB('DAY 90'); set.add(d1); set.add(d30); set.add(d90);
  const v9 = sign(0.66, 0.223, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h / 2 - 10); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 11; g.strokeStyle = INKC; g.stroke(); g.lineWidth = 12; g.beginPath(); g.moveTo(w * 0.1, h * 0.5); g.quadraticCurveTo(w * 0.2, h * 0.2, w * 0.3, h * 0.5); g.quadraticCurveTo(w * 0.2, h * 0.8, w * 0.1, h * 0.5); g.stroke(); g.fillStyle = INKC; g.beginPath(); g.arc(w * 0.2, h * 0.5, h * 0.11, 0, 7); g.fill(); txt(g, '9 views', w * 0.62, h * 0.52, fit(g, '9 views', h * 0.54, w * 0.52), INKC); }, { px: 776, at: [0, 2.02, FZ], order: 7 }); set.add(v9);
  const msg = sign(0.74, 0.36, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, 50); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 11; g.strokeStyle = INKC; g.stroke(); g.fillStyle = '#8a5fd0'; g.beginPath(); g.arc(w * 0.13, h * 0.26, h * 0.13, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w * 0.13, h * 0.225, h * 0.05, 0, 7); g.arc(w * 0.13, h * 0.37, h * 0.09, Math.PI, 0); g.fill(); txt(g, 'New message', w * 0.24, h * 0.26, h * 0.13, '#7a7488', { align: 'left', weight: 700 }); txt(g, 'Your video changed', w / 2, h * 0.55, fit(g, 'Your video changed', h * 0.19, w * 0.86), INKC); txt(g, 'my week.', w / 2, h * 0.78, h * 0.19, INKC); }, { px: 772, at: [0, 2.1, FZ], order: 7 }); set.add(msg);
  // excuses
  const exc = [['NO TIME', -0.23, 2.22, '#ffe08a'], ['NOT READY', 0.19, 2.2, '#ffb8c4'], ['BAD LIGHT', 0.0, 1.99, '#b8e0ff']].map(([s, x, y, c], i) => ({ x, y, i, q: sign(0.39, 0.165, (g, w, h) => { g.fillStyle = c; g.fillRect(8, 8, w - 16, h - 16); g.lineWidth = 9; g.strokeStyle = INKC; g.strokeRect(8, 8, w - 16, h - 16); txt(g, s, w / 2, h * 0.53, fit(g, s, h * 0.56, w * 0.84), INKC); }, { px: 1024, order: 7 }), b: (() => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.075, 1), toon(c)); const g = new THREE.Group(); g.add(m); P.ink(g, 0.007); set.add(g); return g; })() })); exc.forEach((e) => set.add(e.q));
  // end card
  const EC = new THREE.Group(); EC.position.set(0, 2.36, FZ - 0.1); EC.scale.setScalar(0.84); set.add(EC); const cP = pill(0.94, 0.25, 'COMMENT', { at: [0, 0.4, 0.02], bg: INKC, fg: '#ffffff', order: 8 }); EC.add(cP); const cK = sign(1.5, 0.5, (g, w, h) => { rr(g, 10, 10, w - 20, h - 20, 60); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffd560'); gr.addColorStop(1, '#f58a2c'); g.fillStyle = gr; g.fill(); g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, 'DAYONE', w / 2, h * 0.53, fit(g, 'DAYONE', h * 0.66, w * 0.84), INKC); }, { px: 440, order: 7 }); EC.add(cK); const cA = pill(1.36, 0.19, 'ShifuCut · on the App Store', { at: [0, -0.38, 0.02], bg: '#ffffff', fg: INKC, rim: AMBER, order: 8 }); EC.add(cA);
  set.add(P.confetti({ at: [0, 2.6, -1.5], t0: T.key, count: 100, speed: 2.8, gravity: 3, life: 1.7, colors: [GOLD, CORAL, TEAL, '#ffffff'], size: 0.045, seed: 9 }));
  set.add(P.confetti({ at: [0, 2.2, -1.5], t0: T.you, count: 90, speed: 3, gravity: 3, life: 0.9, colors: [GOLD, AMBER, '#ffffff'], size: 0.045, seed: 14 }));
  // confetti falling on New Year's eve (small loop, no dates)
  const dustG = fx.dust({ center: [0, 1.8, -1.4], size: [2.6, 2, 1.2], count: 34, color: '#fff0c8', mote: 0.016, intensity: 0.8 }); set.add(dustG);

  // light
  const amb = world.ambient({ sky: '#ffffff', ground: '#8a86a0', intensity: 0.55 }); set.add(amb); const key = world.sun({ from: [2.2, 4.6, 3.6], to: [0, 0.9, -0.8], color: '#ffffff', intensity: 0.4, area: 3.8, mapSize: 1024 }); set.add(key); const kl = key.userData.light; const KI = kl.intensity, AI = amb.intensity;
  const C = (a, b) => { const x = new THREE.Color(a), y = new THREE.Color(b), o = new THREE.Color(); return (u) => o.copy(x).lerp(y, u); };
  const cSky = C('#9db6e8', '#fff0d2'), cGr = C('#3c4c78', '#c89a78'), cKey = C('#a8c2f0', '#ffdca0'), cWall = C('#7288b8', '#ffe9c4'), cWs = C('#6379aa', '#ffdfb0'), cCity = C('#1b2a50', '#d79a78'), cLit = C('#ffd98a', '#ffe9c0');

  const show = (o, t, a, b, d) => setS(o, win(t, a, b, d ?? 0.26, 0.14));
  set.onUpdate((t) => {
    const k = gold(t), night = partyNight(t);
    sNight.visible = night; sRain.visible = !night && k < 0.3; sDawn.material.opacity = clamp01(k / 0.3); sDawn.visible = k > 0 && !night; sGold.material.opacity = clamp01((k - 0.38) / 0.5); sGold.visible = k > 0.38; rain.object.visible = !night && k < 0.05;
    sun.visible = k > 0.3; sun.position.set(-1.3, lerp(-0.6, 3.1, E.outCubic(seg(t, 19.0, 21.6))) + (t > 30 ? 0.35 : 0), -8.4);
    amb.color.copy(cSky(k)); amb.groundColor.copy(cGr(k)); amb.intensity = AI * lerp(0.98, 1.0, k); kl.color.copy(cKey(k)); kl.intensity = KI * lerp(0.75, 1, k);
    wallM.color.copy(cWall(k)); wallS.color.copy(cWs(k)); cityM.color.copy(cCity(k)); litM.color.copy(cLit(k)); bulb.material.color.set('#ffe0a0').multiplyScalar(k < 0.5 ? 1 : 0.7); set.scene.fog?.color.set(k > 0.5 ? '#ffdcae' : '#31456c'); dustG.object.visible = k > 0.5;
    stems.forEach(({ g, lf }, i) => { g.rotation.z = lerp(1.35, 0.28, E.inOutSine(k)) * 1; lf.rotation.z = lerp(0.6, 0, k); });
    LT.visible = t < 15 || btw(t, 38.9, 41.42); MG.visible = !btw(t, 15, 19.3); const tip = E.outCubic(seg(t, T.mistakes, T.mistakes + 0.22)); if (btw(t, 21.5, 23)) { MG.position.set(-0.42 + tip * 0.06, DESK + tip * 0.06, 0.08); MG.rotation.set(0, 0, -tip * 1.5); } else { MG.position.set(t > 28.4 && t < 30.05 ? -0.62 : 0.62, DESK, 0.08); MG.rotation.set(0, 0, 0); }
    spill.visible = btw(t, T.mistakes, 23); spill.scale.setScalar(Math.max(0.01, E.outCubic(seg(t, T.mistakes + 0.08, T.mistakes + 0.5))));
    TP.visible = btw(t, 19.35, 23) || t > 41.42; recD.visible = true;
    if (PH.leo) PH.leo.visible = btw(t, 30.03, 33) || btw(t, 34.18, 35.53);
    // resolution notes
    const ni = t < 2.3 ? 0 : t < 2.92 ? 1 : t < T.made ? 2 : t < T.every ? 3 : 4; notes.forEach((n, i) => { n.visible = i === ni; }); NG.visible = t < 4.9 || btw(t, 39.98, 41.42); if (t > 39) notes.forEach((n, i) => { n.visible = i === 4; });
    const slap = t < 1.6 ? 1 : 1 + 0.12 * Math.exp(-12 * (t - [1.58, 2.3, 2.92, T.made, T.every][ni])); NG.position.set(-0.03, 2.2 + (t < 1.6 ? bob(t, 0.03, 2.2) : 0), LZ + 0.12); NG.rotation.z = t < 1.6 ? Math.sin(t * 9) * 0.04 : [0.02, -0.03, 0.03, -0.02, 0.02][ni]; NG.scale.setScalar(slap);
    show(again, t, 2.32, 2.92, 0.18); show(again2, t, 2.94, 3.74, 0.18); show(again3, t, T.every, 4.88, 0.2);
    show(MC, t, T.start + 0.02, 7.5, 0.34);
    // February wall
    const late = t > 38; const j = late ? 0 : E.inCubic(seg(t, 8.3, 8.62)); janP.visible = late || t < 8.95; janP.rotation.x = -j * 1.2; janP.position.y = 2.48 - (late ? 0 : E.inCubic(seg(t, 8.5, 8.95)) * 2.4); pFeb.scale.setScalar(t > T.february && !late ? 1 + 0.08 * Math.exp(-7 * (t - T.february)) : 1);
    { const a = t - T.died; const sw = a > 0 && !late ? 1.35 * (1 - Math.exp(-6 * a) * Math.cos(a * 13)) : 0; pinN.rotation.z = -sw; pinN.position.set(-0.24, 1.76 - (a > 0.7 && !late ? 4.5 * (a - 0.7) ** 2 : 0), 0.05); }
    // ideas
    ideas.forEach((q, i) => { const s = btw(t, 9.8, 11.76) ? pop(t, 9.95 + i * 0.11, 0.25) : 0; setS(q, s); const a = t * 1.5 + i * Math.PI / 3; q.position.set(Math.sin(a) * 0.32, 2.09 + Math.cos(a) * 0.13 + bob(t, 0.02, 1, i * 0.2), FZ + 0.02 * i); q.rotation.z = Math.sin(t * 4 + i) * 0.12; });
    // rule flip
    RC.visible = btw(t, 15.0, 17.22); if (RC.visible) { const f = E.inOutCubic(seg(t, T.changed - 0.04, T.one2 + 0.06)); RC.rotation.y = f < 0.5 ? f * Math.PI : (f - 1) * Math.PI; rOld.visible = f < 0.5; rNew.visible = f >= 0.5; RC.scale.setScalar(0.76 * (1 + 0.12 * Math.sin(f * Math.PI))); }
    BT.visible = btw(t, 17.22, 19.36); const pr = t < T.first2 - 0.02 ? 0 : 0.055 * Math.exp(-3 * (t - T.first2)) + 0.015; cap.position.y = 0.115 - pr; show(rl1, t, T.record - 0.03, 19.33); show(rl2, t, T.think - 0.03, 19.33);
    if (btw(t, 20, 22)) ringC.draw(t); show(ringC.q, t, T.sixty - 0.04, 21.66); if (t > 20.86) ringC.q.scale.multiplyScalar(0.52); ringC.q.position.y = t > 20.86 ? 2.04 : 2.2; show(oops, t, T.mistakes, 22.3, 0.2); show(keep, t, T.all - 0.02, 23.02);
    // breakfast
    BF.visible = btw(t, 28.4, 30.06); if (BF.visible) { bph.tick(t); [to1, to2].forEach((o, i) => { const a = clamp01((t - 28.78 - i * 0.05) / 0.72); o.position.set(0.33 + (i ? 0.03 : -0.03) + a * (i ? 0.14 : -0.06), DESK + 0.19 + 3.4 * a * (1 - a) * 0.75 + (a >= 1 ? 0.03 : 0), i ? -0.04 : 0.04); o.rotation.set(0, 0, a < 1 ? a * Math.PI * 2 * (i ? -1 : 1) : 0); }); const sq = P.squash(t, 28.78, -0.2, 4); tsr.scale.set(sq[0], sq[1], sq[0]); }
    show(d1, t, T.day1, 31.95); show(v9, t, T.nine - 0.03, 31.95); show(d30, t, T.day30, 33.02); show(msg, t, 34.2, 35.52, 0.3); show(d90, t, T.day90, 37.12, 0.3);
    exc.forEach(({ x, y, i, q, b }) => { const t1 = 37.98 + i * 0.09; setS(q, btw(t, T.excuses - 0.12 + i * 0.12, t1) ? pop(t, T.excuses - 0.12 + i * 0.12, 0.22) * (1 - 0.7 * seg(t, t1 - 0.1, t1)) : 0); q.position.set(x, y, FZ + 0.02 * i); q.rotation.z = [0.06, -0.05, 0.03][i]; const a = t - t1; b.visible = a >= 0 && a < 0.8; if (b.visible) { b.position.set(x + a * (1.6 + i * 0.3), y + 1.2 * a - 4.6 * a * a, FZ + 0.1 + a * 0.6); b.rotation.set(a * 9, a * 7, 0); } });
    show(cP, t, T.comment - 0.04, null); setS(cK, t > T.key - 0.04 ? pop(t, T.key - 0.04, 0.32) : 0); show(cA, t, T.key + 0.16, null);
  });
  return set;
}

// ---------------------------------------------------------------- SET: the timeline monster that eats weekends
function monster() {
  const set = new Set3D({ background: '#141c3a', fog: { color: '#1a2448', density: 0.045 }, grade: { vignette: 0.34, vignetteColor: '#050814', saturation: 1.05 }, bloom: { strength: 0.36, radius: 0.5, threshold: 1.0 }, charTint: '#dfe8ff' });
  const fl = world.quad({ size: [30, 30], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#2c3a68') }); fl.receiveShadow = true; set.add(fl);
  const half = (top) => { const g = new THREE.Group(); const W = 2.3, H = 0.86, y = top ? H / 2 : -H / 2;
    const b = world.box({ size: [W + 0.16, H + 0.08, 0.3], at: [0, y + (top ? 0.04 : -0.04), -0.16], color: '#39415c' }); g.add(b); P.ink(b, 0.02);
    g.add(sign(W, H, (c, w, h) => { c.fillStyle = '#12121a'; c.fillRect(0, 0, w, h); const r = mulberry32(top ? 5 : 9); for (let row = 0; row < 3; row++) { let x = 14; while (x < w - 30) { const l = 40 + r() * 130, red = r() < 0.42; rr(c, x, h * (0.08 + row * 0.31), Math.min(l, w - x - 14), h * 0.25, 12); c.fillStyle = red ? '#ff5470' : row === 1 ? '#5fc0e8' : '#7c4ddb'; c.fill(); if (!red) { c.fillStyle = 'rgba(255,255,255,0.55)'; for (let q = x + 10; q < x + Math.min(l, w - x - 14) - 8; q += 13) { const a = h * 0.16 * (0.3 + 0.7 * r()); c.fillRect(q, h * (0.205 + row * 0.31) - a / 2, 6, a); } } x += l + 8; } } }, { px: 330, at: [0, y, 0.0], order: 1 }));
    for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.27, 4), toon('#ffffff')); c.position.set(-W / 2 + (i + 0.5) * W / 9, top ? -0.1 : 0.1, 0.04); if (top) c.rotation.x = Math.PI; c.rotation.y = Math.PI / 4; g.add(c); P.ink(c, 0.012); }
    if (top) for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 20), toon('#ffffff')); e.position.set(s * 0.52, H + 0.17, 0.02); g.add(e); P.ink(e, 0.018); const pu = new THREE.Mesh(new THREE.SphereGeometry(0.11, 20, 14), toon('#ff3b4a')); pu.position.set(s * 0.5, H + 0.12, 0.22); g.add(pu); const br = world.box({ size: [0.6, 0.11, 0.14], at: [s * 0.52, H + 0.42, 0.2], rot: [0, 0, s * 0.42], color: '#39415c' }); g.add(br); }
    return g; };
  const M = new THREE.Group(); M.position.set(0, 2.35, -1.2); set.add(M); const up = half(true), lo = half(false); M.add(up); M.add(lo); const back = world.box({ size: [2.2, 1.3, 0.1], at: [0, 0, -0.32], color: '#3a0d1e' }); M.add(back);
  // timeline tongue
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 2.3, -1.15), new THREE.Vector3(0.55, 1.5, 0.4), new THREE.Vector3(0.78, 0.06, 1.6)); const N = 30, TW = 0.72; const tg = new THREE.PlaneGeometry(1, 1, 1, N); const tm = toon('#ffffff', { map: world.drawnTexture(128, 1024, (c, w, h) => { c.fillStyle = '#ff7a92'; c.fillRect(0, 0, w, h); for (let i = 0; i < 12; i++) { rr(c, 14, i * h / 12 + 8, w - 28, h / 12 - 16, 14); c.fillStyle = i % 3 === 1 ? '#ff5470' : '#7c4ddb'; c.fill(); } }), side: THREE.DoubleSide }); const tongue = new THREE.Mesh(tg, tm); tongue.frustumCulled = false; tongue.castShadow = true; set.add(tongue);
  const tile = (s, c) => { const g = new THREE.Group(); const b = world.box({ size: [0.7, 0.6, 0.12], color: '#ffffff' }); g.add(b); P.ink(b, 0.014); g.add(sign(0.68, 0.58, (k, w, h) => { k.fillStyle = '#ffffff'; k.fillRect(0, 0, w, h); k.fillStyle = c; k.fillRect(0, 0, w, h * 0.3); txt(k, s, w / 2, h * 0.65, fit(k, s, h * 0.36, w * 0.86), INKC); }, { px: 520, at: [0, 0, 0.066], order: 2 })); set.add(g); return g; }; const sat = tile('SATURDAY', CORAL), sn = tile('SUNDAY', '#4a90ff');
  const one = card(0.86, 0.34, ['1 VIDEO'], { bg: GOLD, rim: '#ffffff', at: [0, 2.0, 1.15], order: 8, px: 460 }); set.add(one); const bye = card(1.24, 0.34, ['BYE, WEEKEND'], { bg: '#ff5470', fg: '#ffffff', rim: '#ffffff', at: [0, 2.02, 1.15], order: 8, px: 440 }); set.add(bye);
  set.add(world.ambient({ sky: '#b8c8f4', ground: '#4a4a86', intensity: 0.6 })); set.add(world.sun({ from: [-3, 6, 5], to: [0, 1.4, 0], color: '#dce6ff', intensity: 0.36, area: 5, mapSize: 1024 }));
  set.add(fx.burst({ at: [0, 2.35, -0.8], t0: 13.78, count: 34, speed: 2.8, gravity: 5, life: 0.7, color: '#ffb0a0', mote: 0.05, intensity: 1.0, dir: [0, 0.3, 1], cone: 1.3, seed: 6 })); set.add(fx.burst({ at: [0, 2.35, -0.8], t0: 14.42, count: 34, speed: 2.8, gravity: 5, life: 0.7, color: '#a0c8ff', mote: 0.05, intensity: 1.0, dir: [0, 0.3, 1], cone: 1.3, seed: 7 }));
  const chew = (t) => { let o = 0.1 + 0.05 * Math.sin(t * 5); o = Math.max(o, pw(t, [[12.45, 0.1], [12.8, 0.52], [13.68, 0.62], [13.78, 0], [13.92, 0.5], [14.32, 0.62], [14.42, 0], [14.56, 0.2], [14.7, 0], [14.84, 0.2], [14.98, 0.02]])); return t > 13.7 && t < 13.88 ? pw(t, [[13.7, 0.5], [13.78, 0], [13.88, 0.3]]) : t > 14.34 ? pw(t, [[14.34, 0.5], [14.42, 0], [14.56, 0.18], [14.7, 0], [14.84, 0.18], [14.98, 0]]) : o; };
  set.onUpdate((t) => {
    const o = chew(t); up.position.y = o * 0.7; lo.position.y = -o * 0.45; up.rotation.x = -o * 0.25; M.position.y = 2.35 + bob(t, 0.03, 0.9); M.rotation.z = Math.sin(t * 6) * 0.015;
    const L = E.outCubic(seg(t, 12.7, 13.1)) * (1 - E.inCubic(seg(t, 14.1, 14.36))); tongue.visible = L > 0.02; if (tongue.visible) { const p = tg.attributes.position, v = new THREE.Vector3(); for (let i = 0; i <= N; i++) { curve.getPoint(i / N * L, v); const wv = Math.sin(i * 0.6 - t * 10) * 0.035 * (i / N); for (const s of [0, 1]) p.setXYZ(i * 2 + s, v.x + (s - 0.5) * TW * (1 - 0.35 * (i / N) ** 4), v.y + wv + 0.02, v.z); } p.needsUpdate = true; tg.computeVertexNormals(); }
    for (const [g, a, b, c] of [[sat, 12.95, 13.28, 13.76], [sn, 13.45, 13.85, 14.4]]) { g.visible = t > a && t < c; if (!g.visible) continue; const u = 1 - E.inCubic(seg(t, b, c)); const v = curve.getPoint(Math.max(0, u * 0.92)); const dr = 1 - E.outBack(seg(t, a, b), 1.4); g.position.set(v.x, v.y + 0.36 + dr * 2.4, v.z + 0.05); g.rotation.set(-0.2 * u, -0.25 * u, Math.sin(t * 16) * 0.07); g.scale.setScalar(lerp(0.75, 1, u)); }
    setS(one, win(t, T.one - 0.04, 12.98, 0.24, 0.12)); setS(bye, t > 14.5 ? pop(t, 14.5, 0.26) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- SET: a stranger on the night bus
function bus() {
  const set = new Set3D({ background: '#241a3e', fog: { color: '#2c2150', density: 0.03 }, grade: { vignette: 0.3, vignetteColor: '#0c0618', saturation: 1.06 }, bloom: { strength: 0.36, radius: 0.5, threshold: 1.0 }, charTint: '#fbefff' });
  set.add(world.box({ size: [5, 3.2, 0.12], at: [0, 1.6, -1.2], color: '#6a5a9a' })); set.add(world.box({ size: [5, 0.1, 4], at: [0, -0.05, 0.4], color: '#3a3058' }));
  const cv = world.drawnTexture(1024, 384, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#120c30'); gr.addColorStop(1, '#3a2a70'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = mulberry32(6); for (let i = 0; i < 16; i++) { const x = i * w / 16; g.fillStyle = '#1c143c'; const bh = h * (0.35 + r() * 0.4); g.fillRect(x, h - bh, w / 17, bh); g.fillStyle = '#ffcf7a'; for (let k = 0; k < 7; k++) if (r() > 0.45) g.fillRect(x + 10 + (k % 3) * 16, h - bh + 16 + Math.floor(k / 3) * 30, 9, 14); } for (let i = 0; i < 9; i++) { g.fillStyle = ['rgba(255,190,110,0.5)', 'rgba(120,220,255,0.4)', 'rgba(255,120,170,0.4)'][i % 3]; g.beginPath(); g.arc(r() * w, h * (0.5 + r() * 0.35), 14 + r() * 22, 0, 7); g.fill(); } }, { repeat: [0.45, 1] });
  const wn = world.quad({ size: [2.3, 1.25], at: [0, 1.75, -1.12], material: world.flat({ map: cv }) }); set.add(wn); for (const [w, h, x, y] of [[2.5, 0.1, 0, 2.42], [2.5, 0.1, 0, 1.08], [0.1, 1.4, -1.2, 1.75], [0.1, 1.4, 1.2, 1.75]]) set.add(world.box({ size: [w, h, 0.12], at: [x, y, -1.08], color: '#c9c2e4' }));
  set.add(world.box({ size: [1.3, 0.16, 0.55], at: [0, 0.4, -0.55], color: TEAL })); set.add(world.box({ size: [1.3, 0.95, 0.14], at: [0, 0.9, -0.88], color: '#1a8a84' })); const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 12), toon(GOLD)); pole.position.set(0.62, 1.6, -0.1); set.add(pole);
  const heart = sign(0.2, 0.2, (g, w, h) => { g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.lineJoin = 'round'; g.translate(w / 2, h / 2); ICONS[1](g, w * 0.7); }, { px: 1080, order: 6 }); set.add(heart);
  const say = card(0.66, 0.21, ['needed this.'], { at: [0.0, 1.66, -0.3], r: 60, px: 880 }); set.add(say);
  set.add(world.ambient({ sky: '#e2d6ff', ground: '#6a5a9a', intensity: 0.62 })); set.add(world.sun({ from: [1.5, 4, 3], to: [0, 0.9, -0.5], color: '#ffe6c8', intensity: 0.34, area: 3, mapSize: 1024 }));
  set.onUpdate((t) => { cv.offset.x = t * 0.32; setS(say, win(t, T.said, 34.2, 0.26, 0.12)); const u = seg(t, 33.6, 34.2); heart.visible = u > 0 && u < 1; heart.position.set(0.28 + Math.sin(u * 6) * 0.05, 1.2 + u * 0.4, -0.2); heart.scale.setScalar(Math.max(1e-4, Math.min(1, u * 5) * (1 - u * 0.3))); });
  return set;
}

// ---------------------------------------------------------------- SET: golden sea at sunrise (the ShifuCut moment)
const phoneV = (t) => (t < APP.ed ? t - 22.95 : t < APP.cap ? 10 + 4 * pw(t, [[APP.ed, 0.2], [T.ums + 0.05, 0.28], [T.gone1 + 0.25, 0.43], [T.pauses, 0.44], [T.gone2 + 0.3, 0.61], [T.best, 0.61], [T.first3 + 0.3, 0.78], [APP.cap, 0.86]]) : 20 + (t - APP.cap));
const ED = { hook: 'I QUIT EVERY FEBRUARY', words: ['I', 'quit', 'every', 'february'], cuts: 31, fillers: ['um', 'pause', 'um', 'pause'], rawLength: 60, length: 38 };
const PW = 2.0, PC = [0, 2.95, -1.2], LY = PC[1] - 0.92;
function sea() {
  const set = new Set3D({ background: '#ffc98a', fog: { color: '#ffcf98', density: 0.012 }, grade: { vignette: 0.24, vignetteColor: '#5a2a30', saturation: 1.05 }, bloom: { strength: 0.36, radius: 0.5, threshold: 1.0 }, charTint: '#fff6e8' });
  const bg = world.quad({ size: [60, 40], at: [0, 12, -26], material: world.flat({ fog: false, map: world.drawnTexture(256, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a5aa8'); gr.addColorStop(0.35, '#8f7ab8'); gr.addColorStop(0.6, '#f59a7a'); gr.addColorStop(0.8, '#ffc878'); gr.addColorStop(1, '#ffdf9a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }) }) }); set.add(bg);
  const sn = new THREE.Mesh(new THREE.CircleGeometry(3.4, 48), world.glow({ color: '#ffe9a8', intensity: 0.95 })); sn.position.set(2.6, 2.6, -25); set.add(sn);
  const seaT = world.drawnTexture(512, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#f2a86a'); gr.addColorStop(0.35, '#b8748a'); gr.addColorStop(1, '#3a4a88'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const r = mulberry32(5); for (let i = 0; i < 150; i++) { const y = h * r() ** 1.3, k = 0.3 + y / h; g.strokeStyle = `rgba(255,226,160,${0.16 + r() * 0.3})`; g.lineWidth = 3 + 6 * k; g.lineCap = 'round'; const x = w * (0.62 - 0.12 * k) + (r() - 0.5) * w * (0.2 + k * 0.8), l = 20 + r() * 70 * k; g.beginPath(); g.moveTo(x - l, y); g.lineTo(x + l, y); g.stroke(); } });
  const water = world.quad({ size: [60, 34], at: [0, 0, -9], rot: [-Math.PI / 2, 0, 0], material: world.flat({ map: seaT }) }); set.add(water);
  // wooden pier under the phone
  for (let i = 0; i < 9; i++) set.add(world.box({ size: [3.0, 0.12, 0.62], at: [0, 0.3, -2.6 + i * 0.7], color: i % 2 ? '#a86c42' : '#b87a4c' })); for (const x of [-1.35, 1.35]) for (const z of [-2.4, 0.6]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1.2, 14), toon('#8a5634')); p.position.set(x, 0.4, z); set.add(p); P.ink(p, 0.015); }
  const birds = []; for (let i = 0; i < 5; i++) { const b = sign(0.7, 0.3, (g, w, h) => { g.strokeStyle = '#4a3a5a'; g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(14, h * 0.45); g.quadraticCurveTo(w * 0.3, h * 0.05, w / 2, h * 0.6); g.quadraticCurveTo(w * 0.7, h * 0.05, w - 14, h * 0.45); g.stroke(); }, { px: 260, order: 1 }); set.add(b); birds.push(b); }
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Leo', greeting: 'Good morning', clock: '6:31', count: 1, title: 'Day 1', preview: leoPreview }, script: [{ t: 0, screen: 'home', dur: 1.5 }, { t: 10, screen: 'editor', dur: 4, opts: ED }, { t: 20, screen: 'captions', dur: 1.0, opts: { words: ED.words } }] }); set.add(ph.group);
  const clip = sign(1.0, 1.35, (g, w, h) => { leoPreview(g, 0, 0, w, h, 1); g.lineWidth = 18; g.strokeStyle = '#ffffff'; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#ff3b4a'; rr(g, w * 0.1, h * 0.05, w * 0.8, h * 0.13, 16); g.fill(); txt(g, '60 SEC CLIP', w / 2, h * 0.118, fit(g, '60 SEC CLIP', h * 0.09, w * 0.68), '#ffffff'); }, { px: 360, order: 6 }); set.add(clip);
  const TLY = PC[1] - PW * 2.08 * 0.27, tex = {}; const ctex = (s) => (tex[s] ??= world.drawnTexture(280, 150, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 28); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, s, w / 2, h * 0.52, fit(g, s, h * 0.44, w * 0.8), '#ffffff'); }));
  const mk = (list, t0) => list.map((s, i) => { const m = world.quad({ size: [0.6, 0.32], material: world.flat({ map: ctex(s), transparent: true, depthWrite: false }) }); m.renderOrder = 7; set.add(m); const sd = i % 2 ? 1 : -1; return { m, t0: t0 + i * 0.07, x0: (i - (list.length - 1) / 2) * 0.5, vx: sd * (1.2 + i * 0.2), vy: 2.7 + (i % 2) * 0.4 }; }); const chunks = [...mk(['UM', 'UM', 'UM'], T.gone1), ...mk(['PAUSE', 'PAUSE'], T.gone2)];
  set.add(world.ambient({ sky: '#fff0dc', ground: '#c08a7a', intensity: 0.62 })); set.add(world.sun({ from: [4, 7, 5], to: [0, 1, -1], color: '#ffdca8', intensity: 0.34, area: 6, mapSize: 1024 }));
  set.onUpdate((t) => {
    ph.tick(phoneV(t)); ph.group.position.set(PC[0], PC[1] + bob(t, 0.025, 0.5), PC[2]); ph.group.rotation.set(0, Math.sin(t * 0.5) * 0.03, 0); sn.position.y = 2.2 + (t - 23) * 0.28;
    birds.forEach((b, i) => { b.position.set(-7 + i * 1.1 + (t - 23) * 1.5, 7.2 + (i % 3) * 0.55, -14 - i * 0.4); b.scale.y = 0.6 + 0.5 * Math.sin(t * 9 + i); });
    const u = E.inOutCubic(seg(t, T.then + 0.12, T.shifu + 0.32)); clip.visible = t < T.shifu + 0.34; if (clip.visible) { clip.position.set(lerp(0.5, 0, u), lerp(2.55, 2.95, u) + Math.sin(u * Math.PI) * 0.7, lerp(1.7, PC[2] + 0.15, u)); clip.rotation.set(0, lerp(-0.25, 0, u), -Math.sin(u * 5) * 0.14); clip.scale.setScalar(Math.max(1e-4, (1 - Math.max(0, u - 0.8) * 4.9) * pop(t, 22.96, 0.18))); }
    chunks.forEach(({ m, t0, x0, vx, vy }) => { const a = t - t0; m.visible = a > 0 && a < 0.85; if (!m.visible) return; m.position.set(x0 + vx * a, TLY + vy * a - 3.2 * a * a, PC[2] + 0.2 + a * 1.6); m.rotation.z = -vx * a * 0.5; setS(m, E.outBack(seg(a, 0, 0.15), 2) * clamp01(1.4 - a * 1.45)); });
  });
  return set;
}

// ---------------------------------------------------------------- shots
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
/**
 * Join neighbouring shots of the same set into one engine shot (step camera keys = hard cuts). The picture is the same,
 * but the engine warms up one frame per shot, so start-up is much faster.
 */
function mergeShots(list, fps = 30) {
  const q = (x) => Math.round(x * fps) / fps, out = [];
  list.forEach((s, i) => { const end = list[i + 1] ? q(list[i + 1].start) : 1e6; const g = out[out.length - 1]; const sub = { ...s, a: q(s.start), b: end }; if (g && g[0].set === s.set) g.push(sub); else out.push([sub]); });
  return out.map((subs) => {
    const camera = subs.flatMap((s, i) => s.camera.map((k, j) => (j ? k : { ...k, t: s.a - 1 / fps - 0.001, ...(i ? { frames: 1, ease: 'step' } : {}) })));
    const names = [...new Set(subs.flatMap((s) => Object.keys(s.actors ?? {})))]; const actors = {};
    for (const n of names) {
      const track = [], talk = [];
      for (const s of subs) {
        const a = s.actors?.[n]; if (!a) { track.push({ t: s.a, visible: false }); continue; }
        track.push({ t: s.a, visible: true, tint: '#ffffff', at: a.at ?? [0, 0, 0], face: a.face ?? 0, pose: 'stand' });
        for (const k of a.track) if (k.t < s.b - 1e-6) track.push({ ...k, t: Math.max(k.t, s.a) });
        talk.push(...(a.talk ?? []).map(([x, y]) => [Math.max(x, s.a), Math.min(y, s.b)]));
      }
      actors[n] = { track, talk };
    }
    const update = (ctx) => { const s = subs.find((u) => ctx.t < u.b - 1e-4) ?? subs[subs.length - 1]; s.update?.(ctx); };
    return { id: subs.map((s) => s.id).join('+'), set: subs[0].set, start: subs[0].start, transition: { type: 'cut' }, camera, actors, update };
  });
}
const BLUE = '#b9c9ee';
const leo = (t0, track = [], extra = {}) => ({ at: LEO, face: 0, track: [{ t: t0, pose: 'stand', expr: 'happy' }, ...track], ...extra });
const HOLD = { armL: [122, 10, 158, 10], armR: [122, 10, 158, 10] };
const holdNote = (o = {}) => ['stand', { ...HOLD, ...o }];
const PRESS = { armR: [-8, 70, -12, 74], armL: [26, 4, 8, 20] };
const PH = {};
const withPhone = (who) => (ctx) => { const g = (PH[who] ??= (() => { const g = new THREE.Group(); const b = world.box({ size: [0.17, 0.33, 0.022], at: [0, 0.09, 0.03], rot: [-0.3, 0, 0], color: '#23202f' }); g.add(b); P.ink(b, 0.007); const l = new THREE.Mesh(new THREE.CylinderGeometry(0.019, 0.019, 0.012, 16), toon('#6a667e')); l.rotation.x = Math.PI / 2 - 0.3; l.position.set(0.045, 0.2, 0.012 + 0.03); g.add(l); return g; })()); P.wear(ctx.cast[who], 'R', g); };
// small striped party hat, worn at a tilt on the side of the head (the built-in 'cone' hat reads as a field hat)
const PARTY = {};
function partyHat(R) {
  const g = new THREE.Group(), h = new THREE.Group(); g.add(h);
  const add = (geo, c, y, rx = 0) => { const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(0.92) })); m.position.y = y; m.rotation.x = rx; h.add(m); };
  const H = R * 1.05, B = R * 0.46, n = 5; // stacked slices = stripes
  for (let i = 0; i < n; i++) add(new THREE.CylinderGeometry(B * (1 - (i + 1) / n) + 0.004, B * (1 - i / n) + 0.004, H / n, 28), i % 2 ? GOLD : CORAL, (i + 0.5) * H / n);
  add(new THREE.TorusGeometry(B, R * 0.06, 10, 32), GOLD, 0, Math.PI / 2); add(new THREE.SphereGeometry(R * 0.15, 16, 12), CREAM, H + R * 0.04);
  h.position.set(Math.sin(0.8) * R * 0.95, Math.cos(0.8) * R * 0.95, R * 0.2); h.rotation.z = -0.8; P.ink(g, R * 0.045, INKC); return g;
}
const wearParty = (ctx) => { if (ctx.cast.leoHat.root.parent) P.wear(ctx.cast.leoHat, 'head', (PARTY.h ??= partyHat(0.25))); };
const HOLDPH = { armR: [12, 52, -22, 84] };
const TALK = [['point', { headTilt: 6 }], ['holdOut', { headTilt: -4, headNod: 4 }], ['shrug', { headTilt: 5 }]];
const LAUGH = [['hips', { lean: -6, headNod: -10 }], ['hips', { lean: 3, headNod: 6 }]];

export default defineVideo({
  cast: {
    leo: { size: 0.5, body: { color: TEAL, width: 0.62, pattern: (g, w, h) => { g.fillStyle = TEAL; g.fillRect(0, 0, w, h); g.fillStyle = '#17857e'; g.beginPath(); g.roundRect(w / 2 - 62, h * 0.52, 124, 70, 18); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.lineCap = 'round'; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(w / 2 + s * 20, h * 0.2); g.lineTo(w / 2 + s * 23, h * 0.36); g.stroke(); } } }, hair: { style: 'cap', color: '#a24b26' }, expr: 'happy' },
    leoHat: { size: 0.5, body: { color: '#7a5cd0', pattern: 'buttons', accent: '#ffc04a', width: 0.62 }, hair: { style: 'bowl', color: '#a24b26' }, expr: 'happy' },
    leoRed: { size: 0.5, body: { color: '#f4f1ea', pattern: 'stripes', accent: '#e0483e', width: 0.62 }, hair: { style: 'bowl', color: '#a24b26' }, expr: 'happy' },
    leoGreen: { size: 0.5, body: { color: '#4f9a58', pattern: 'plain', width: 0.62 }, hat: { style: 'beanie', color: '#f2b233', band: '#d98a1e' }, expr: 'happy' },
    leoTie: { size: 0.5, body: { color: '#eef1f6', pattern: 'tie', accent: '#2f6fc0', accent2: '#8fc4ff', width: 0.62 }, hat: { style: 'cap', color: '#2f6fc0', band: '#1f4f90' }, expr: 'happy' },
    mara: { size: 0.5, body: { color: '#c2557a', pattern: 'plain', width: 0.6 }, hair: { style: 'long', color: '#2a1c30' }, expr: 'happy' },
  },
  sets: { room, monster, bus, sea },
  shots: mergeShots([
    // ---- A. THE SAME RESOLUTION
    cut({ id: 'newyear', set: 'room', start: 0,
      camera: [{ t: 0, pos: [-0.45, 1.4, 1.95], look: [0, 1.8, -0.8], fov: 50, push: 0.1, arc: 5 }],
      update: P.chain(wearParty, P.camFx({ punch: [[T.january, 0.05, 0.18], [T.first, 0.05, 0.18]] })),
      actors: { leoHat: leo(0, P.loop({ t0: 0, t1: 1.55, poses: [holdNote({ headTilt: 6, tilt: 3 }), holdNote({ headTilt: -6, tilt: -3, dy: 0.08 })], every: 5, exprs: ['excited', 'happy'] })) },
    }),
    cut({ id: 'same', set: 'room', start: 1.56,
      camera: [{ t: 1.5, pos: [0.0, 1.62, 1.95], look: [0, 1.74, -0.8], fov: 50, push: 0.012, arc: 0.4 }],
      update: P.chain(wearParty, P.camFx({ hits: [2.3, 2.92, T.made, T.every], hitAmp: 0.03, punch: [[T.year, 0.05, 0.16]] })),
      actors: {
        leoHat: leo(1.5, [{ t: 1.5, pose: holdNote(), expr: 'excited' }, { t: 2.29, visible: false }]),
        leoRed: leo(1.5, [{ t: 1.5, visible: false }, { t: 2.3, visible: true, pose: holdNote({ headTilt: 7 }), expr: 'happy' }, { t: 2.92, visible: false }]),
        leoGreen: leo(1.5, [{ t: 1.5, visible: false }, { t: 2.92, visible: true, pose: holdNote({ headTilt: -7 }), expr: 'excited' }, { t: T.made, visible: false }]),
        leoTie: leo(1.5, [{ t: 1.5, visible: false }, { t: T.made, visible: true, pose: holdNote({ headTilt: 6 }), expr: 'smug' }, { t: T.every, visible: false }]),
        leo: leo(1.5, [{ t: 1.5, visible: false }, { t: T.every, visible: true, pose: holdNote({ headTilt: -4 }), expr: 'happy' }, { t: 4.4, pose: holdNote({ headTilt: 6, headNod: 6 }), expr: 'skeptical' }]),
      },
    }),
    cut({ id: 'promise', set: 'room', start: 4.88,
      camera: [{ t: 4.85, pos: [0.45, 1.5, 0.75], look: [0, 1.56, -0.8], fov: 48, push: 0.1, arc: -4 }, { t: 5.92, frames: 12, pos: [-0.35, 1.5, 1.7], look: [0, 1.78, -0.8], fov: 50, push: 0.06, arc: 3, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.channel, 0.05, 0.18]] }),
      actors: { leo: { ...leo(4.8, [{ t: 4.8, pose: ['holdOut', { headTilt: 5 }], expr: 'excited' }, { t: T.year2, pose: ['point', { headTilt: -5 }], expr: 'happy' }, { t: T.start, pose: 'cheer', expr: 'excited' }, { t: T.channel, pose: ['pointUp', { headTilt: 5 }], expr: 'excited' }]), talk: [[4.96, 5.84], [6.0, 7.2]] } },
    }),
    cut({ id: 'february', set: 'room', start: 7.46,
      camera: [{ t: 7.42, pos: [-0.2, 1.75, 0.3], look: [-2.5, 1.72, -0.3], fov: 52, push: 0.03, arc: 4 }],
      update: P.camFx({ hits: [T.february], hitAmp: 0.035, punch: [[T.february, 0.05, 0.16]] }),
    }),
    cut({ id: 'ideas', set: 'room', start: 9.88,
      camera: [{ t: 9.84, pos: [0.4, 1.6, 1.35], look: [0, 1.72, -0.8], fov: 50, push: 0.08, arc: -4 }],
      update: P.camFx({ punch: [[T.nothing, 0.05, 0.16]] }),
      actors: { leo: { ...leo(9.8, [{ t: 9.8, tint: BLUE, pose: 'shrug', expr: 'worried' }, ...P.loop({ t0: 10.4, t1: 11.76, poses: [['holdOut', { headTilt: 5 }], ['shrug', { headTilt: -5 }], ['pointUp', { headTilt: 4 }]], every: 9, exprs: ['excited', 'happy'] })]), talk: [[10.4, 11.6]] } },
    }),
    // ---- B. THE WEEKEND EATER
    cut({ id: 'eater', set: 'monster', start: 11.75,
      camera: [{ t: 11.7, pos: [-0.9, 1.0, 5.2], look: [0.05, 1.85, -0.4], fov: 52, push: 0.06, arc: 4 }],
      update: P.camFx({ punch: [[T.one, 0.06, 0.16]], hits: [12.8], hitAmp: 0.05 }),
      actors: { leo: { at: [-0.42, 0, 1.0], face: 0, track: [{ t: 11.7, pose: ['stand', { headTilt: 4 }], expr: 'happy' }, { t: T.video, pose: ['holdOut', { headNod: -6 }], expr: 'worried' }, { t: 12.8, pose: 'shock', expr: 'surprised' }] } },
    }),
    cut({ id: 'chomp', set: 'monster', start: 13.12,
      camera: [{ t: 13.08, pos: [0.95, 1.5, 5.0], look: [0.05, 1.85, -0.4], fov: 52, push: 0.08, arc: -5 }],
      update: P.camFx({ hits: [13.78, 14.42], hitAmp: 0.07, punch: [[13.78, 0.05, 0.12], [14.42, 0.05, 0.12]] }),
      actors: { leo: { at: [-0.42, 0, 1.0], face: 14, track: [{ t: 13.0, pose: 'shock', expr: 'surprised' }, { t: 13.78, pose: 'cower', expr: 'worried' }, { t: 14.1, pose: 'armsUp', expr: 'surprised' }, { t: 14.44, pose: 'facepalm', expr: 'sad' }] } },
    }),
    // ---- C. ONE RULE
    cut({ id: 'rule', set: 'room', start: 15.0,
      camera: [{ t: 14.95, pos: [-0.35, 1.55, 1.5], look: [0, 1.72, -0.8], fov: 50, push: 0.09, arc: 4 }],
      update: P.camFx({ hits: [T.one2], hitAmp: 0.025, punch: [[T.rule, 0.06, 0.16]] }),
      actors: { leo: leo(14.9, [{ t: 14.9, tint: '#cfd3ee', pose: holdNote({ headNod: 8 }), expr: 'skeptical' }, { t: T.changed, pose: holdNote({ headTilt: 6, sy: 0.95, sx: 1.04 }), expr: 'suspicious' }, { t: T.one2, pose: holdNote({ headTilt: 6 }), expr: 'smug' }]) },
    }),
    cut({ id: 'button', set: 'room', start: 17.22,
      camera: [{ t: 17.18, pos: [0.4, 1.7, 1.55], look: [0, 1.6, -0.7], fov: 52, push: 0.05, arc: -4 }],
      update: P.camFx({ hits: [T.first2], hitAmp: 0.05, punch: [[T.first2, 0.06, 0.14], [T.later, 0.04, 0.16]] }),
      actors: { leo: leo(17.1, [{ t: 17.1, tint: '#e2dcee', pose: ['pointUp', { headTilt: 4 }], expr: 'smug' }, { t: T.first2 - 0.02, pose: ['stand', { ...PRESS, lean: 8, headNod: 6 }], expr: 'excited' }, { t: 18.2, pose: ['stand', { ...PRESS, headTilt: 6 }], expr: 'happy' }, { t: T.later, pose: ['shrug', { headTilt: -6 }], expr: 'smug' }]) },
    }),
    // ---- D. SIXTY SECONDS AT SUNRISE
    cut({ id: 'sunrise', set: 'room', start: 19.36,
      camera: [{ t: 19.32, pos: [0.7, 1.35, 2.3], look: [-0.05, 1.72, -0.9], fov: 50, push: 0.12, arc: -5 }],
      update: P.camFx({ punch: [[T.sixty, 0.05, 0.16]] }),
      actors: { leo: { ...leo(19.3, [{ t: 19.3, pose: ['stretch', { armL: [150, 0, 172, 0], armR: [150, 0, 172, 0] }], expr: 'closed' }, { t: 20.0, pose: ['hips', { headTilt: 6 }], expr: 'happy' }, ...P.loop({ t0: T.sixty, t1: 20.9, poses: TALK, every: 7, exprs: ['excited', 'happy'] })]), talk: [[20.28, 20.9]] } },
    }),
    cut({ id: 'talk', set: 'room', start: 20.88,
      camera: [{ t: 20.84, pos: [-0.45, 1.55, 0.85], look: [0.02, 1.7, -0.8], fov: 52, push: 0.08, arc: 4 }],
      update: P.camFx({}),
      actors: { leo: { ...leo(20.8, P.loop({ t0: 20.88, t1: 21.7, poses: TALK, every: 6, exprs: ['excited', 'happy'] })), talk: [[20.88, 21.65]] } },
    }),
    cut({ id: 'oops', set: 'room', start: 21.66,
      camera: [{ t: 21.62, pos: [0.25, 1.75, 1.3], look: [-0.08, 1.5, -0.7], fov: 52, push: 0.08, arc: -4 }],
      update: P.camFx({ hits: [T.mistakes + 0.08], hitAmp: 0.035, punch: [[T.all, 0.05, 0.16]] }),
      actors: { leo: leo(21.6, [{ t: 21.6, pose: ['point', { headTilt: 5 }], expr: 'happy' }, { t: T.mistakes, pose: 'shock', expr: 'surprised' }, ...P.loop({ t0: T.all - 0.1, t1: 23.0, poses: LAUGH, every: 4, exprs: ['happy', 'excited'] })]) },
    }),
    // ---- E. SHIFUCUT
    cut({ id: 'import', set: 'sea', start: 22.98,
      camera: [{ t: 22.94, pos: [0.7, 2.2, 6.0], look: [0.05, 2.25, -1], fov: 52, push: 0.06, arc: -3 }],
      update: P.camFx({ punch: [[T.shifu + 0.32, 0.06, 0.18]] }),
    }),
    cut({ id: 'ums', set: 'sea', start: APP.ed,
      camera: [{ t: APP.ed - 0.05, pos: [-1.0, LY + 0.1, 5.4], look: [0, LY, -1.2], fov: 50, push: 0.03, arc: 2 }],
      update: P.camFx({ hits: [T.gone1], hitAmp: 0.035 }),
    }),
    cut({ id: 'pauses', set: 'sea', start: 25.32,
      camera: [{ t: 25.28, pos: [1.0, LY + 0.1, 5.3], look: [0, LY, -1.2], fov: 50, push: 0.03, arc: -2 }],
      update: P.camFx({ hits: [T.gone2], hitAmp: 0.035 }),
    }),
    cut({ id: 'hookFly', set: 'sea', start: 26.38,
      camera: [{ t: 26.34, pos: [-0.4, LY, 5.4], look: [0, LY, -1.2], fov: 50, push: 0.05, arc: 2 }],
      update: P.camFx({ hits: [T.first3 + 0.2], hitAmp: 0.03, punch: [[T.first3 + 0.2, 0.04, 0.16]] }),
    }),
    cut({ id: 'caps', set: 'sea', start: APP.cap,
      camera: [{ t: APP.cap - 0.05, pos: [0.8, LY + 0.1, 5.1], look: [0, LY, -1.2], fov: 50, push: 0.05, arc: -2 }],
      update: P.camFx({ punch: [[T.on, 0.04, 0.16]] }),
    }),
    // ---- F. DAY 1, 30, 90
    cut({ id: 'breakfast', set: 'room', start: 28.5,
      camera: [{ t: 28.45, pos: [0.2, 1.55, 1.95], look: [-0.01, 1.36, -0.3], fov: 52, push: 0.02, arc: -2 }],
      update: P.camFx({ hits: [28.78], hitAmp: 0.025 }),
      actors: { leo: leo(28.4, [{ t: 28.4, pose: ['hips', { headTilt: 6 }], expr: 'happy' }, { t: 28.8, pose: ['armsUp', { headNod: -10 }], expr: 'surprised' }, { t: 29.45, pose: 'cheer', expr: 'excited' }]) },
    }),
    cut({ id: 'day1', set: 'room', start: 30.05,
      camera: [{ t: 30.0, pos: [-0.4, 1.55, 1.55], look: [0, 1.74, -0.8], fov: 50, push: 0.07, arc: 4 }],
      update: P.chain(withPhone('leo'), P.camFx({ hits: [T.nine], hitAmp: 0.025, punch: [[T.nine, 0.05, 0.16]] })),
      actors: { leo: leo(30.0, [{ t: 30.0, pose: ['stand', { ...HOLDPH, headNod: 10 }], expr: 'happy' }, { t: T.nine, pose: ['stand', { ...HOLDPH, headNod: 6, sy: 0.95, sx: 1.04 }], expr: 'surprised' }, { t: T.nine + 0.12, pose: ['stand', { ...HOLDPH, armL: [118, 0, 150, 0], headTilt: 6 }], expr: 'excited' }]) },
    }),
    cut({ id: 'day30', set: 'room', start: 31.95,
      camera: [{ t: 31.9, pos: [0.5, 1.5, 1.35], look: [0, 1.76, -0.8], fov: 50, push: 0.08, arc: -4 }],
      update: P.chain(withPhone('leo'), P.camFx({ punch: [[32.24, 0.05, 0.16]] })),
      actors: { leo: { ...leo(31.9, [{ t: 31.9, pose: ['stand', { ...HOLDPH, armL: [35, 55, 70, 78], headTilt: 4 }], expr: 'excited' }, { t: 32.5, pose: ['stand', { ...HOLDPH, headNod: 8 }], expr: 'surprised' }]), talk: [[32.0, 32.5]] } },
    }),
    cut({ id: 'stranger', set: 'bus', start: 33.0,
      camera: [{ t: 32.95, pos: [-0.5, 1.4, 1.5], look: [0, 1.14, -0.55], fov: 48, push: 0.08, arc: 5 }],
      update: P.chain(withPhone('mara'), P.camFx({ shake: 0.01 })),
      actors: { mara: { at: [0, 0.03, -0.48], face: 0, track: [{ t: 32.9, pose: ['sit', { ...HOLDPH, headNod: 9 }], expr: 'sad' }, { t: 33.36, pose: ['sit', { ...HOLDPH, headNod: 6, headTilt: 5 }], expr: 'happy' }] } },
    }),
    cut({ id: 'message', set: 'room', start: 34.2,
      camera: [{ t: 34.15, pos: [-0.3, 1.55, 1.35], look: [0, 1.7, -0.8], fov: 50, push: 0.07, arc: 3 }],
      update: P.chain(withPhone('leo'), P.camFx({ punch: [[T.week, 0.05, 0.18]] })),
      actors: { leo: leo(34.1, [{ t: 34.1, pose: ['stand', { ...HOLDPH, headNod: 6 }], expr: 'surprised' }, { t: 34.8, pose: ['stand', { ...HOLDPH, armL: [16, 40, -78, 60], headTilt: 8 }], expr: 'happy' }]) },
    }),
    cut({ id: 'day90', set: 'room', start: 35.54,
      camera: [{ t: 35.5, pos: [0.7, 1.15, 1.6], look: [0, 1.72, -0.8], fov: 50, push: 0.05, arc: -7 }, { t: 36.9, frames: 12, pos: [-0.3, 1.5, 1.4], look: [0, 1.7, -0.8], fov: 50, push: 0.06, arc: 4, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[35.84, 0.05, 0.16]], hits: [38.0], hitAmp: 0.03 }),
      actors: { leo: leo(35.5, [{ t: 35.5, pose: ['hips', { headTilt: -5, headNod: -6 }], expr: 'smug' }, { t: 36.7, pose: ['hips', { headTilt: 5 }], expr: 'happy' }, { t: 37.3, pose: ['crossed', { headNod: -8 }], expr: 'skeptical' }, { t: 37.96, pose: ['point', { headTilt: 5, tilt: 4 }], expr: 'smug' }, { t: 38.3, pose: ['hips', { headTilt: -5, headNod: -5 }], expr: 'happy' }]) },
    }),
    // ---- G. THE YEAR DOESN'T CHANGE. YOU DO.
    cut({ id: 'january', set: 'room', start: 38.9,
      camera: [{ t: 38.86, pos: [-0.2, 1.7, 0.05], look: [-2.5, 1.64, -0.3], fov: 52, push: 0.03, arc: -4 }],
      update: P.camFx({ punch: [[T.change, 0.05, 0.16]] }),
    }),
    cut({ id: 'oldLeo', set: 'room', start: 39.98,
      camera: [{ t: 39.94, pos: [0.0, 1.62, 1.75], look: [0, 1.72, -0.8], fov: 50, push: 0.05, arc: 1 }],
      update: P.chain(wearParty, P.camFx({})),
      actors: { leoHat: leo(39.9, [{ t: 39.9, tint: BLUE, pose: holdNote({ headTilt: 6 }), expr: 'bored' }, { t: 40.6, pose: holdNote({ headTilt: 10, headNod: 10 }), expr: 'sad' }]) },
    }),
    cut({ id: 'youDo', set: 'room', start: 41.42,
      camera: [{ t: 41.38, pos: [0.2, 1.5, 0.85], look: [0, 1.6, -0.8], fov: 52, push: 0.14, arc: -4 }],
      update: P.camFx({ hits: [T.you], hitAmp: 0.05, punch: [[41.6, 0.05, 0.14]] }),
      actors: { leo: leo(41.3, [{ t: 41.3, pose: ['armsUp', { headNod: -6 }], expr: 'excited' }, { t: 41.6, pose: ['pointFwd', { headTilt: 6, armL: [52, -12, -28, 18], armR: [30, 66, 24, 84] }], expr: 'happy' }]) },
    }),
    cut({ id: 'end', set: 'room', start: 42.26,
      camera: [{ t: 42.22, pos: [0.3, 1.6, 2.4], look: [0, 1.76, -0.8], fov: 50, push: 0.03, arc: -3 }],
      update: P.camFx({ hits: [T.key], hitAmp: 0.03, punch: [[T.key, 0.04, 0.18]] }),
      actors: { leo: leo(42.2, [{ t: 42.2, pose: ['wave1', { headTilt: 5 }], expr: 'happy' }, { t: T.key, pose: ['armsUp', { armL: [70, 0, 150, 0], armR: [70, 0, 150, 0] }], expr: 'excited' }, { t: 43.6, pose: ['hips', { headTilt: 6 }], expr: 'happy' }, { t: T.yours, pose: ['holdOut', { headTilt: -5 }], expr: 'happy' }]) },
    }),
  ]),
  fx: [
    fx.flash({ t: T.first2, frames: 3, strength: 0.16, bloom: 0.25, color: '#ffd8d0' }),
    fx.flash({ t: T.gone1, frames: 3, strength: 0.16, bloom: 0.25, color: '#fff0d8' }),
    fx.flash({ t: T.you, frames: 4, strength: 0.25, bloom: 0.3, color: '#ffe6b0' }),
  ],
  audio: {
    vo: 'audio/vo.mp3', tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 21, sections: [{ t: 0, gainDb: -2 }, { t: 19.4, gainDb: 1 }, { t: 38.9, gainDb: -3 }, { t: T.you, gainDb: 2 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -17 }, { t: 0.12, file: 'audio/boom.wav', peakDb: -20 }, { t: 0.72, file: 'audio/boom.wav', peakDb: -24 },
      { t: 2.3, file: 'audio/shutter.wav', peakDb: -16 }, { t: 2.92, file: 'audio/shutter.wav', peakDb: -16 }, { t: T.made, file: 'audio/shutter.wav', peakDb: -16 }, { t: T.every, file: 'audio/shutter.wav', peakDb: -15 },
      { t: 5.92, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.start, file: 'audio/sparkle.wav', peakDb: -17 },
      { t: 8.32, file: 'audio/swoosh.wav', peakDb: -19 }, { t: T.died, file: 'audio/fail.wav', peakDb: -16 }, { t: T.february, file: 'audio/thud.wav', peakDb: -15 },
      { t: 10.0, file: 'audio/bubble.wav', peakDb: -20 }, { t: 10.35, file: 'audio/bubble.wav', peakDb: -21 }, { t: T.nothing, file: 'audio/pop.wav', peakDb: -20 },
      { t: 11.75, file: 'audio/whoosh.wav', peakDb: -19 }, { t: 12.8, file: 'audio/boom.wav', peakDb: -17 }, { t: 13.78, file: 'audio/punch.wav', peakDb: -14 }, { t: 14.42, file: 'audio/punch.wav', peakDb: -14 },
      { t: T.changed, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.one2 + 0.06, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.first2, file: 'audio/hit.wav', peakDb: -13 }, { t: T.think, file: 'audio/pop.wav', peakDb: -20 },
      { t: 19.4, file: 'audio/sparkle.wav', peakDb: -16 }, { t: T.sixty, file: 'audio/click.wav', peakDb: -17 }, { t: T.mistakes + 0.08, file: 'audio/thud.wav', peakDb: -16 }, { t: T.all, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.then + 0.1, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.shifu + 0.32, file: 'audio/poof.wav', peakDb: -17 },
      { t: T.gone1, file: 'audio/snip.wav', peakDb: -13 }, { t: T.gone2, file: 'audio/snip.wav', peakDb: -14 }, { t: T.best, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.first3 + 0.2, file: 'audio/hit.wav', peakDb: -15 }, { t: T.captions, file: 'audio/pop.wav', peakDb: -20 }, { t: T.on, file: 'audio/pop.wav', peakDb: -20 },
      { t: 28.78, file: 'audio/click.wav', peakDb: -14 }, { t: 28.85, file: 'audio/ding.wav', peakDb: -17 },
      { t: T.day1, file: 'audio/pop.wav', peakDb: -18 }, { t: T.nine, file: 'audio/pop.wav', peakDb: -16 }, { t: T.day30, file: 'audio/pop.wav', peakDb: -18 }, { t: 34.2, file: 'audio/bell.wav', peakDb: -18 }, { t: T.day90, file: 'audio/hit.wav', peakDb: -17 },
      { t: T.excuses, file: 'audio/pop.wav', peakDb: -20 }, { t: 37.98, file: 'audio/whoosh.wav', peakDb: -17 },
      { t: 40.0, file: 'audio/boom.wav', peakDb: -24 }, { t: T.you, file: 'audio/hit.wav', peakDb: -13 }, { t: T.you + 0.05, file: 'audio/sparkle.wav', peakDb: -16 },
      { t: T.comment, file: 'audio/pop.wav', peakDb: -18 }, { t: T.key, file: 'audio/hit.wav', peakDb: -14 }, { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
