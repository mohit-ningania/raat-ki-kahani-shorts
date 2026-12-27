// en-human: "Scroll your feed tonight and count the real people..." (keyword HUMAN).
// Teal corridor of flawless generated faces (one of them is cut open into wireframe), a stamping factory of
// fake videos, the "is this a human?" gate, then a hard cut to Priya's messy yellow kitchen, her grandmother's
// recipe, the real ShifuCut app on the counter, and her warm video glowing in a grey feed.
import { defineVideo, Set3D, world, fx, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';
import { S, pill, dyn, pw, within, show, box, cyl, ball, waveBars, humanAmp, coin, head, faceMap, commentCard, packShots } from './kit.js';

const { pop, popOut, seg, E, setS, bob, txt, rr, fit, toon, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json)
const T = {
  scroll: 0.24, feed: 0.8, count: 1.68, real: 2.32, perfect: 3.44, face: 3.84, generated: 4.48, flawless: 5.6, voice: 6.32, synthetic: 6.72,
  platforms: 8.0, pulling: 8.4, money: 8.76, fake: 9.28, mass: 9.68, videos: 10.56, brands: 11.36, asking: 11.84, question: 12.48, is: 13.36, a: 13.68, human: 14.04,
  meet: 14.8, priya: 15.04, shaky: 15.92, phone: 16.32, messy: 17.0, kitchen: 17.28, real2: 18.0, voice2: 18.32, talks: 19.36, grandma: 20.04, recipe: 20.72, stumbles: 21.28, twice: 21.76,
  video: 22.88, machine: 24.04, fake2: 24.64, true: 25.96, dropped: 26.56, clip: 27.24, shifu: 27.72, didnt: 28.8, face2: 29.6, voice3: 30.36,
  cut: 31.2, ums: 31.52, pauses: 32.56, restarts: 33.44, best: 34.44, line: 34.68, first: 34.88, captions: 35.92, hface: 37.28, hvoice: 38.16, hstory: 38.8, minus: 39.6, editing: 40.36,
  inA: 40.77, feed2: 41.17, fakes: 41.64, real3: 42.32, wins: 43.0, ifYou: 43.44, human2: 44.36, comment: 44.91, key: 45.12,
};
const TEAL = '#17b8b0', TEALL = '#4fe0d8', DEEP = '#0b3038', YEL = '#ffc94a', PINK = '#e2467a', INKC = '#22141c', RED = '#ff5468', CREAM = '#efe2c8';

// ---------------------------------------------------------------- 2D drawings
/** Priya, drawn flat (for phone previews and video cards). */
function drawPriya(g, cx, cy, R, talk = 0.4, mood = 0) {
  g.lineWidth = R * 0.1; g.strokeStyle = INKC; g.lineJoin = 'round';
  g.fillStyle = PINK; rr(g, cx - R * 0.95, cy + R * 0.85, R * 1.9, R * 2.6, R * 0.7); g.fill(); g.stroke();
  g.fillStyle = '#f0e4cc'; rr(g, cx - R * 0.6, cy + R * 1.45, R * 1.2, R * 2.0, R * 0.2); g.fill();
  g.fillStyle = '#2a1712'; g.beginPath(); g.arc(cx, cy - R * 1.12, R * 0.36, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#e5ac7e'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#2a1712'; g.beginPath(); g.arc(cx, cy, R * 1.02, Math.PI * 1.1, Math.PI * 1.9); g.quadraticCurveTo(cx, cy - R * 0.55, cx - R * 0.97, cy - R * 0.31); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * R * 0.34, cy + R * 0.02, R * 0.09, R * 0.13, 0, 0, 7); g.fill(); }
  g.fillStyle = '#c22b48'; g.beginPath(); g.arc(cx, cy - R * 0.26, R * 0.06, 0, 7); g.fill();
  g.fillStyle = '#6b1f28'; g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.24, R * (0.05 + 0.18 * talk), 0, 0, 7); g.fill();
}
function kitchenBack(g, x, y, w, h) {
  g.fillStyle = '#f0b63c'; g.fillRect(x, y, w, h); g.fillStyle = '#e2a42e'; const n = 6, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < h / s; j++) if ((i + j) % 2) g.fillRect(x + i * s, y + j * s, s, s);
  g.fillStyle = '#8a4f28'; g.fillRect(x, y + h * 0.2, w, h * 0.018);
  for (let i = 0; i < 4; i++) { g.fillStyle = ['#c9d2d6', '#c4573a', '#4f8f5a', '#c9d2d6'][i]; rr(g, x + w * (0.08 + i * 0.23), y + h * 0.11, w * 0.15, h * 0.09, w * 0.02); g.fill(); }
}
function priyaPreview(g, x, y, w, h, t) { g.save(); rr(g, x, y, w, h, 6); g.clip(); kitchenBack(g, x, y, w, h); drawPriya(g, x + w / 2, y + h * 0.46 + Math.sin(t * 2.4) * h * 0.006, w * 0.2, Math.abs(Math.sin(t * 9))); g.restore(); }

// ---------------------------------------------------------------- figure gear
const GEAR = {};
function apron(g, w, h) {
  g.fillStyle = PINK; g.fillRect(0, 0, w, h);
  g.fillStyle = '#c23366'; for (let i = 0; i < 14; i++) for (let j = 0; j < 10; j++) { g.beginPath(); g.arc((i + (j % 2) * 0.5) * w / 14, j * h / 10, 6, 0, 7); g.fill(); }
  g.fillStyle = '#efe2c8'; rr(g, w * 0.36, h * 0.36, w * 0.28, h * 0.7, 26); g.fill(); g.lineWidth = 6; g.strokeStyle = INKC; g.stroke();
  g.fillStyle = YEL; rr(g, w * 0.43, h * 0.56, w * 0.14, h * 0.11, 12); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.8)'; for (const [x, y, r] of [[0.4, 0.46, 14], [0.42, 0.5, 9], [0.6, 0.5, 11], [0.3, 0.42, 10]]) { g.beginPath(); g.arc(w * x, h * y, r, 0, 7); g.fill(); }
}
function sari(g, w, h) {
  g.fillStyle = '#7a2140'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9dcc0'; g.beginPath(); g.moveTo(w * 0.34, h * 0.2); g.lineTo(w * 0.56, h * 0.2); g.lineTo(w * 0.78, h); g.lineTo(w * 0.4, h); g.closePath(); g.fill();
  g.strokeStyle = '#d99a2b'; g.lineWidth = 14; g.beginPath(); g.moveTo(w * 0.34, h * 0.2); g.lineTo(w * 0.4, h); g.moveTo(w * 0.56, h * 0.2); g.lineTo(w * 0.78, h); g.stroke();
}
const glasses = () => { const g = new THREE.Group(); for (const s of [-1, 1]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.062, 0.009, 8, 28), toon('#3a2418')); t.position.set(s * 0.082, 0.0, 0.262); t.rotation.y = s * 0.25; g.add(t); } g.add(box([0.05, 0.012, 0.01], [0, 0.005, 0.275], '#3a2418', { shadow: false })); return g; };
const bindi = (y = 0.075) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.SphereGeometry(0.013, 12, 10), world.flat({ color: '#c22b48' })); m.position.set(0, y, 0.245); g.add(m); return g; };
const gearUp = (ctx) => {
  const c = ctx.cast;
  if (c.grandma) { P.wear(c.grandma, 'head', GEAR.gl ??= glasses()); }
  if (c.priya) P.wear(c.priya, 'head', GEAR.b1 ??= bindi());
  if (c.priya2) P.wear(c.priya2, 'head', GEAR.b2 ??= bindi());
};

// ---------------------------------------------------------------- the generated people
const LOOKS = [
  { skin: '#f2c6a6', hair: '#6a3d22', style: 'long', shirt: '#dfe5ea', eye: '#4a86a8', lip: '#d65a6c', bg: ['#bfe3e6', '#7fc3c9'] },
  { skin: '#c98d62', hair: '#1d1518', style: 'bob', shirt: '#cfa9d8', eye: '#6b4a2a', lip: '#b8465a', bg: ['#e9d7ea', '#b9a0c8'] },
  { skin: '#f6d3b8', hair: '#d9b25c', style: 'long', shirt: '#b7d6e8', eye: '#3f8f78', lip: '#e07a80', bg: ['#f0ddd0', '#d3a998'] },
  { skin: '#e2aa80', hair: '#2a1a16', style: 'short', shirt: '#7fa3b8', eye: '#4a3324', lip: '#b96a5e', bg: ['#cfe0ec', '#8fb0c8'] },
  { skin: '#8a5638', hair: '#140f12', style: 'short', shirt: '#e0c37a', eye: '#3a2416', lip: '#8a3f3f', bg: ['#dfeae0', '#9dbfa4'] },
  { skin: '#f0c3a0', hair: '#a8482c', style: 'bob', shirt: '#a9d9c8', eye: '#4a7ab8', lip: '#d0505c', bg: ['#f0e4c8', '#d8bd86'] },
];
const faceMaps = {};
const mapFor = (i) => (faceMaps[i] ??= faceMap({ ...LOOKS[i], brow: LOOKS[i].hair }));
/** a feed post: frame, studio backdrop, 3D head pushed out of the picture, app-like bars. */
function post(i, { w = 1.5, h = 2.35, hi = false, wire = false, fog } = {}) {
  const L = LOOKS[i % LOOKS.length], g = new THREE.Group();
  const back = S(w, h, (c, W, H) => {
    const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, L.bg[0]); gr.addColorStop(1, L.bg[1]); rr(c, 4, 4, W - 8, H - 8, 34); c.fillStyle = gr; c.fill();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc(W * 0.5, H * 0.42, W * 0.42, 0, 7); c.fill();
    c.lineWidth = 12; c.strokeStyle = '#0a2a30'; rr(c, 6, 6, W - 12, H - 12, 34); c.stroke();
  }, { px: 180, order: 1, m: 0.8 }); g.add(back); g.add(box([w * 0.97, h * 0.97, 0.03], [0, 0, -0.04], '#0a2a30', { shadow: false }));
  const hd = head({ ...L, map: mapFor(i % LOOKS.length), hi, wire, fog }); hd.group.scale.setScalar(w * 0.29); hd.group.position.set(0, h * 0.09, w * 0.17); g.add(hd.group);
  const bar = S(w, h * 0.2, (c, W, H) => {
    rr(c, 4, 4, W - 8, H - 8, 30); c.fillStyle = '#0c2229'; c.fill();
    c.fillStyle = TEAL; c.beginPath(); c.arc(W * 0.12, H * 0.5, H * 0.26, 0, 7); c.fill();
    c.fillStyle = '#d8eceb'; rr(c, W * 0.24, H * 0.27, W * 0.38, H * 0.16, 8); c.fill(); c.fillStyle = '#5f8a8c'; rr(c, W * 0.24, H * 0.56, W * 0.26, H * 0.14, 8); c.fill();
    c.fillStyle = RED; const x = W * 0.84, y = H * 0.55, s = H * 0.2; c.beginPath(); c.moveTo(x, y + s); c.bezierCurveTo(x - s * 2, y - s * 0.2, x - s, y - s * 1.6, x, y - s * 0.5); c.bezierCurveTo(x + s, y - s * 1.6, x + s * 2, y - s * 0.2, x, y + s); c.fill();
  }, { px: 180, order: 5, at: [0, -h * 0.4, w * 0.42], m: 0.84 }); g.add(bar);
  return { g, hd, back, bar };
}

// ---------------------------------------------------------------- SET: the corridor of perfect faces
const FEEDY = 2.35;                                    // eye line of the corridor camera
function corridor() {
  const set = new Set3D({
    background: '#0b3038', fog: { color: '#0b3038', density: 0.05 },
    grade: { vignette: 0.28, vignetteColor: '#02181c', saturation: 1.04 }, bloom: { strength: 0.36, radius: 0.5, threshold: 1.0 }, charTint: '#fff6ea',
  });
  const floor = world.quad({ size: [14, 60], at: [0, 0, -18], rot: [-Math.PI / 2, 0, 0], material: toon('#134450') }); floor.receiveShadow = true; set.add(floor);
  const grid = new THREE.GridHelper(60, 60, new THREE.Color('#2a8f92'), new THREE.Color('#1c6670')); grid.position.set(0, 0.012, -18); set.add(grid);
  for (const s of [-1, 1]) { set.add(box([0.1, 0.06, 60], [s * 0.72, 0.03, -18], '#1fa7a2', { shadow: false })); set.add(box([0.12, 9, 60], [s * 3.1, 4.4, -18], '#0f3b44', { shadow: false })); }
  const posts = []; let n = 0; const LZ = 13.3, DZ = 1.9;
  for (let k = 0; k < 7; k++) for (const s of [-1, 1]) for (let r = 0; r < 3; r++) {
    const p = post((n * 5 + k * 2 + r) % 6, {}); n++;
    p.g.rotation.y = -s * 0.78; set.add(p.g); posts.push({ ...p, s, y: 1.3 + r * 2.5, z0: k * DZ + (r % 2) * 0.5 });
  }
  // centre stack: the feed you scroll with your thumb
  const stack = [0, 2, 1].map((i, k) => { const p = post(i, { w: 2.1, h: 3.3, hi: true, wire: i === 0 && k === 0 }); set.add(p.g); return p; });
  const hero = post(2, { w: 2.1, h: 3.3, hi: true, wire: true }); set.add(hero.g);
  const heroTag = pill(1.9, 0.44, 'GENERATED', { bg: '#0c2229', fg: TEALL, rim: TEALL, at: [0, 4.62, -3.1], order: 9 }); set.add(heroTag);
  const count = dyn(2.3, 0.62, (t) => 'x', (g, W, H) => {
    rr(g, 5, 5, W - 10, H - 10, H * 0.3); g.fillStyle = '#ffffff'; g.fill(); rr(g, 15, 15, W - 30, H - 30, H * 0.24); g.fillStyle = '#0c2229'; g.fill();
    txt(g, 'REAL PEOPLE', W * 0.4, H * 0.53, H * 0.26, '#ffffff'); txt(g, '0', W * 0.84, H * 0.54, H * 0.62, YEL);
  }, { at: [0, 4.42, -2.6], order: 9 }); set.add(count.q);
  // target brackets that jump from face to face while we count
  const br = S(1.5, 1.7, (g, W, H) => { g.strokeStyle = YEL; g.lineWidth = 20; g.lineCap = 'round'; const L = W * 0.24; for (const [x, y, a, b] of [[14, 14, 1, 1], [W - 14, 14, -1, 1], [14, H - 14, 1, -1], [W - 14, H - 14, -1, -1]]) { g.beginPath(); g.moveTo(x + a * L, y); g.lineTo(x, y); g.lineTo(x, y + b * L); g.stroke(); } }, { order: 9 }); set.add(br);
  const nos = [0, 1, 2, 3].map(() => { const q = S(0.62, 0.62, (g, W, H) => { g.fillStyle = RED; g.beginPath(); g.arc(W / 2, H / 2, W * 0.46, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = W * 0.12; g.lineCap = 'round'; g.beginPath(); g.moveTo(W * 0.33, H * 0.33); g.lineTo(W * 0.67, H * 0.67); g.moveTo(W * 0.67, H * 0.33); g.lineTo(W * 0.33, H * 0.67); g.stroke(); }, { order: 10 }); set.add(q); return q; });
  // voice: a too-regular wave under the second face
  const wave = waveBars({ n: 19, w: 1.75, h: 0.7, colors: [TEALL], amp: (i, t) => (t < T.synthetic ? 0.25 + 0.65 * Math.abs(Math.sin(i * 0.52 + t * 5)) : [0.35, 0.8, 0.55][i % 3]), at: [0, 4.2, -2.9] }); set.add(wave.group);
  const synTag = pill(1.9, 0.44, 'SYNTHETIC', { bg: '#0c2229', fg: TEALL, rim: TEALL, at: [0, 4.82, -2.8], order: 9 }); set.add(synTag);
  // ---- the warm card (Priya's video) for the ending
  const warm = new THREE.Group(); warm.position.set(0, 0.75, -3.4); set.add(warm); warm.add(box([2.26, 3.46, 0.04], [0, 2.05, -0.36], '#8a4f28', { shadow: false })); warm.add(box([2.3, 0.75, 0.5], [0, -0.37, 0.18], '#6f3d1c'));
  warm.add(S(2.3, 3.5, (g, W, H) => { rr(g, 4, 4, W - 8, H - 8, 50); g.fillStyle = YEL; g.fill(); g.save(); rr(g, 24, 24, W - 48, H - 48, 36); g.clip(); kitchenBack(g, 0, 0, W, H); g.restore(); }, { at: [0, 2.05, -0.32], order: 1, m: 0.9 }));
  warm.add(box([2.3, 0.7, 0.5], [0, 0.35, 0.18], '#8a4f28')); warm.add(box([2.42, 0.07, 0.62], [0, 0.72, 0.18], '#d99a4e'));
  const bowl = cyl(0.2, 0.12, 0.14, [0.72, 0.83, 0.22], '#c9d2d6'); warm.add(bowl); warm.add(ball(0.13, [0.72, 0.89, 0.22], '#efe2c8', [1, 0.6, 1]));
  const wl = P.halo(YEL, 1.2, 0.0, [0, 3, -0.6]); wl.visible = false;
  const likes = dyn(1.55, 0.44, (t) => Math.round(lerp(212, 48900, E.inOutCubic(seg(t, T.real3 - 0.2, T.wins + 0.5))) / 100), (g, W, H, k) => {
    rr(g, 4, 4, W - 8, H - 8, H / 2 - 4); g.fillStyle = '#3a1420'; g.fill(); const x = W * 0.18, y = H * 0.55, s = H * 0.2; g.fillStyle = '#ff6f86'; g.beginPath(); g.moveTo(x, y + s); g.bezierCurveTo(x - s * 2, y - s * 0.2, x - s, y - s * 1.6, x, y - s * 0.5); g.bezierCurveTo(x + s, y - s * 1.6, x + s * 2, y - s * 0.2, x, y + s); g.fill();
    txt(g, `${(k / 10).toFixed(1)}K`, W * 0.6, H * 0.54, H * 0.56, '#ffffff');
  }, { at: [0, 4.05, 0.15], order: 7 }); warm.add(likes.q);
  const hearts = P.embers({ center: [0, 1.6, -3.5], size: [2.6, 1.0, 0.4], count: 26, rise: 0.9, life: 2.4, color: '#ffcf7a', intensity: 0.9, mote: 0.09, seed: 4 }); set.add(hearts);
  const card = commentCard({ w: 1.75, key: 'HUMAN', tKey: T.key - 0.08, tIn: T.ifYou, bg: '#0f2b33', accent: YEL }); card.group.position.set(0, 2.92, -1.2); set.add(card.group);
  set.add(world.ambient({ sky: '#e8fbff', ground: '#4a7f86', intensity: 0.6 }));
  set.add(world.sun({ from: [-3, 9, 5], to: [0, 1, -4], color: '#ffffff', intensity: 0.32, area: 9 }));
  const lamp = new THREE.PointLight('#ffc25a', 0, 9, 1.4); lamp.position.set(0, 2.6, -1.9); set.add(lamp);

  set.onUpdate((t) => {
    const end = t > 38, sc = end ? (t - 40.7) * 0.9 + 3.3 * E.outCubic(seg(t, 40.7, 41.6)) * 0 : t * 1.1 + 2.6 * E.inOutCubic(seg(t, 0.2, 0.62)) + 2.6 * E.inOutCubic(seg(t, 0.8, 1.2)) + (t > 1.45 ? 1.1 : 0);
    posts.forEach((p, i) => {
      let z = ((p.z0 + sc) % LZ + LZ) % LZ - LZ - 0.6; p.g.position.set(p.s * 1.72, p.y, z);
      p.hd.u.uGrey.value = end ? 1 : 0; p.back.material.color.setScalar(end ? 0.34 : 0.8); p.bar.material.color.setScalar(end ? 0.4 : 0.84);
      p.hd.u.uDim.value = end ? 0.62 : 1;
      p.hd.group.rotation.y = end ? p.s * 0.55 * E.inOutCubic(seg(t, T.real3 - 0.3 + (i % 5) * 0.05, T.real3 + 0.25 + (i % 5) * 0.05)) : Math.sin(t * 1.3 + i) * 0.1;
    });
    // centre stack scrolls up: one swipe on "Scroll", one on "feed"
    const y = 3.75 * (E.inOutCubic(seg(t, 0.28, 0.62)) + E.inOutCubic(seg(t, 0.86, 1.2)));
    stack.forEach((p, k) => { p.g.position.set(0, FEEDY + 0.35 + y - k * 3.75, -3.6); p.g.visible = t < 1.49; p.g.scale.setScalar(1); p.hd.group.rotation.y = Math.sin(t * 2 + k) * 0.12; });
    if (within(t, 1.49, 3.19)) [...stack, hero].forEach((p, i) => { p.g.visible = true; p.g.scale.setScalar(0.56); p.g.position.set(i % 2 ? 0.66 : -0.66, i < 2 ? 3.0 : 1.0, -3.2); });
    // hero: solid head is cut open into wireframe on "Generated" (one sweep, once)
    const h2 = within(t, 5.3, 7.9); if (!within(t, 1.49, 3.19)) { hero.g.visible = within(t, 3.1, 7.9); hero.g.scale.setScalar(1); hero.g.position.set(0, 2.75, -3.6); }
    const cutY = t < 5.3 ? lerp(1.6, -3.6, E.inOutCubic(seg(t, T.generated - 0.05, T.generated + 0.55))) : lerp(1.6, -3.6, E.inOutCubic(seg(t, T.synthetic - 0.02, T.synthetic + 0.5)));
    hero.hd.u.uCut.value = cutY > 1.55 ? 3 : cutY; hero.back.material.color.setScalar(lerp(0.8, 0.12, clamp01((1.6 - cutY) / 2.6)));
    const gl = t < 5.3 ? seg(t, T.generated - 0.05, T.generated + 0.2) : 0;
    hero.hd.group.position.x = gl > 0 && gl < 1 ? [0.05, -0.06, 0.03][Math.floor(gl * 2.99)] : 0;
    hero.hd.group.rotation.y = Math.sin((t - 3) * 1.4) * 0.24 + (h2 ? 0.05 : 0);
    show(heroTag, t, T.generated, 5.3); show(count.q, t, T.count - 0.05, 3.2); count.tick(t);
    const CT = [1.7, 2.02, 2.36, 2.7], on = within(t, 1.62, 3.19); let idx = 0; CT.forEach((c, i) => { if (t >= c) idx = i; });
    br.visible = on; const gx = (i) => (i % 2 ? 0.66 : -0.66), gy = (i) => (i < 2 ? 3.1 : 1.1);
    if (on) { br.position.set(gx(idx), gy(idx), -2.45); br.scale.setScalar(0.72 * lerp(1.25, 1, E.outCubic(seg(t, CT[idx], CT[idx] + 0.14)))); }
    nos.forEach((q, i) => { q.position.set(gx(i) + 0.4, gy(i) + 0.62, -2.4); setS(q, on ? 0.62 * pop(t, CT[i] + 0.12, 0.16) : 0); });
    wave.group.visible = h2; if (h2) wave.tick(t, 1); show(synTag, t, T.synthetic, 7.9);
    // ending
    warm.visible = end; likes.q.visible = end && t < T.ifYou; if (end) likes.tick(t); hearts.object.visible = end && t > T.real3 - 0.4;
    warm.scale.setScalar(1 + 0.05 * E.outBack(seg(t, T.wins - 0.05, T.wins + 0.3), 3) * (t > T.wins - 0.05 ? 1 : 0));
    lamp.intensity = end ? 5 : 0; card.tick(t);
  });
  return set;
}

// ---------------------------------------------------------------- SET: the factory of identical videos
function flatPortrait(g, W, H) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#bfe3e6'); gr.addColorStop(1, '#6fb5bd'); rr(g, 6, 6, W - 12, H - 12, 34); g.fillStyle = gr; g.fill(); g.save(); g.clip();
  const cx = W / 2, cy = H * 0.42, R = W * 0.26;
  g.fillStyle = '#6a3d22'; g.beginPath(); g.ellipse(cx, cy + R * 0.35, R * 1.32, R * 1.95, 0, 0, 7); g.fill();
  g.fillStyle = '#e8b896'; g.fillRect(cx - R * 0.35, cy + R, R * 0.7, R * 0.9); g.fillStyle = '#e6ebee'; g.beginPath(); g.ellipse(cx, H * 1.0, W * 0.44, H * 0.22, 0, 0, 7); g.fill();
  g.fillStyle = '#f2c6a6'; g.beginPath(); g.ellipse(cx, cy, R * 0.95, R * 1.25, 0, 0, 7); g.fill();
  g.fillStyle = '#6a3d22'; g.beginPath(); g.ellipse(cx, cy - R * 0.95, R * 0.98, R * 0.5, 0, 0, 7); g.fill();
  for (const s of [-1, 1]) { g.fillStyle = '#f2f2f0'; g.beginPath(); g.ellipse(cx + s * R * 0.4, cy - R * 0.02, R * 0.2, R * 0.12, 0, 0, 7); g.fill(); g.fillStyle = '#2f6a88'; g.beginPath(); g.arc(cx + s * R * 0.4, cy - R * 0.02, R * 0.11, 0, 7); g.fill(); g.strokeStyle = '#2a1712'; g.lineWidth = 6; g.beginPath(); g.moveTo(cx + s * R * 0.18, cy - R * 0.3); g.quadraticCurveTo(cx + s * R * 0.4, cy - R * 0.44, cx + s * R * 0.64, cy - R * 0.28); g.stroke(); }
  g.fillStyle = '#d65a6c'; g.beginPath(); g.ellipse(cx, cy + R * 0.62, R * 0.32, R * 0.11, 0, 0, 7); g.fill(); g.restore();
  g.lineWidth = 12; g.strokeStyle = '#0a2a30'; rr(g, 8, 8, W - 16, H - 16, 34); g.stroke();
}
function factory() {
  const set = new Set3D({ background: '#0d3a42', fog: { color: '#0d3a42', density: 0.045 }, grade: { vignette: 0.28, vignetteColor: '#02181c' }, bloom: { strength: 0.36, radius: 0.5, threshold: 1.0 }, charTint: '#eefcff' });
  const fl = world.quad({ size: [40, 40], rot: [-Math.PI / 2, 0, 0], material: toon('#164e59') }); fl.receiveShadow = true; set.add(fl);
  set.add(box([40, 12, 0.2], [0, 6, -9], '#124650', { shadow: false })); for (let i = -6; i <= 6; i++) set.add(box([0.3, 12, 0.3], [i * 2.4, 6, -8.8], '#1a5f6a', { shadow: false }));
  const faceTex = world.drawnTexture(300, 440, flatPortrait), blankTex = world.drawnTexture(300, 440, (g, W, H) => { rr(g, 6, 6, W - 12, H - 12, 34); g.fillStyle = '#c4d3d6'; g.fill(); g.lineWidth = 12; g.strokeStyle = '#0a2a30'; g.stroke(); });
  const mk = (tex) => { const m = world.flat({ map: tex, transparent: true }); m.color.setScalar(0.85); return m; }; const fm = mk(faceTex), bm = mk(blankTex);
  const rows = [], STEP = 0.52, GAP = 1.3;
  const steps = (t) => { const k = (t - 7.6) / STEP; return Math.floor(k) + E.inOutCubic(clamp01((k % 1) / 0.55)); };
  [0, -2.3, -4.6].forEach((z, r) => {
    const y = 0.95 + r * 0.95;
    set.add(box([18, 0.22, 1.0], [0, y - 0.11, z], '#26323c')); set.add(box([18, 0.1, 1.08], [0, y - 0.3, z], TEAL)); for (let i = -6; i <= 6; i++) { set.add(box([0.14, y - 0.3, 0.7], [i * 1.6, (y - 0.3) / 2, z], '#1a4550')); const w = cyl(0.1, 0.1, 1.04, [i * 0.8, y - 0.12, z], '#8fb0b8', 16); w.rotation.x = Math.PI / 2; set.add(w); }
    const cards = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); const q = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 1.44), fm); q.position.set(0, 0.72, 0.03); q.renderOrder = 2; g.add(q); g.add(box([0.98, 1.44, 0.05], [0, 0.72, -0.01], '#0f2b33')); set.add(g); cards.push({ g, q }); }
    // the mould that stamps a face on every blank
    const pr = new THREE.Group(); pr.add(box([1.24, 1.66, 0.6], [0, 0.83, 0], '#1c8f8c')); pr.add(box([1.36, 0.2, 0.7], [0, 1.66, 0], '#0f2b33')); pr.add(cyl(0.16, 0.16, 4, [0, 3.6, 0], '#9fb6bc')); pr.add(box([0.7, 0.16, 0.02], [0, 0.95, 0.31], '#7ff0ea', { shadow: false })); pr.add(box([0.16, 0.7, 0.02], [0, 0.95, 0.32], '#7ff0ea', { shadow: false })); P.ink(pr, 0.012); set.add(pr);
    rows.push({ z, y, cards, pr, px: r === 1 ? 0.6 : -0.75 });
  });
  // vacuum pipe that pulls the money out
  const pipe = new THREE.Group(); pipe.position.set(1.0, 4.75, 0.3); set.add(pipe); pipe.add(cyl(0.34, 0.62, 0.7, [0, 0, 0], '#ff9a3c')); pipe.add(cyl(0.34, 0.34, 5, [0, 2.7, 0], '#e2782a')); pipe.add(cyl(0.65, 0.65, 0.09, [0, -0.36, 0], '#7a3a12')); P.ink(pipe, 0.014);
  const r = mulberry32(8), coins = []; for (let i = 0; i < 54; i++) { const c = coin('$', 0.13); set.add(c); coins.push({ c, x: -0.9 + r() * 2.9, y: 1.0 + r() * 0.35, z: 0.3 + r() * 0.4, d: 8.3 + (i / 54) * 2.4 + r() * 0.1, ph: r() * 6 }); }
  const earn = dyn(2.5, 0.92, (t) => Math.round(lerp(4820, 0, E.inOutSine(seg(t, T.pulling, T.videos + 0.1))) / 20) * 20, (g, W, H, k) => {
    rr(g, 5, 5, W - 10, H - 10, 44); g.fillStyle = '#ffffff'; g.fill(); rr(g, 16, 16, W - 32, H - 32, 36); g.fillStyle = k ? '#0c2229' : '#7a1a2a'; g.fill(); txt(g, 'FAKE VIDEO EARNINGS', W / 2, H * 0.26, H * 0.15, '#bfe6e6'); txt(g, `$${k.toLocaleString('en-US')}`, W / 2, H * 0.62, H * 0.46, k ? YEL : '#ffffff');
  }, { at: [0, 3.35, 0.9], order: 8 }); set.add(earn.q);
  set.add(world.ambient({ sky: '#e8fbff', ground: '#4a7f86', intensity: 0.58 })); set.add(world.sun({ from: [-4, 9, 7], to: [0, 1, -1], color: '#ffffff', intensity: 0.34, area: 9 }));
  set.onUpdate((t) => {
    const s = steps(t); earn.tick(t); earn.q.position.set(within(t, 9.15, 20) ? -0.12 : 0.02, within(t, 9.15, 20) ? 4.95 : 3.42, 0.9); setS(earn.q, (within(t, 9.15, 20) ? 0.98 : 0.74) * pop(t, 7.9, 0.25)); pipe.visible = true;
    rows.forEach((R, ri) => {
      const k = (t - 7.6) / STEP, f = k % 1, down = f > 0.58 ? Math.sin(clamp01((f - 0.58) / 0.42) * Math.PI) : 0; R.pr.position.set(R.px, R.y + 1.75 * (1 - E.outCubic(down)), R.z + 0.05);
      R.cards.forEach((c, i) => { const n = 9, u = ((i + s) % n + n) % n; const x = R.px + (u - 4) * GAP; c.g.position.set(x, R.y, R.z); const faced = u > 4.02 || (Math.abs(u - 4) < 0.02 && f > 0.78); c.q.material = faced ? fm : bm; });
    });
    coins.forEach(({ c, x, y, z, d, ph }) => { const u = seg(t, d, d + 0.75), e = E.inCubic(u); c.visible = u < 1; if (!c.visible) return; const R = Math.sin(u * Math.PI) * 0.35; c.position.set(lerp(x, 1.0, e) + Math.cos(u * 9 + ph) * R * 0.6, lerp(y, 4.6, e), lerp(z, 0.5, e) + Math.sin(u * 9 + ph) * R * 0.4); c.rotation.set(u * 5, ph + t * 3 * (u > 0 ? 1 : 0.15), 0); });
  });
  return set;
}

// ---------------------------------------------------------------- SET: the "is this a human?" gate
function gate() {
  const set = new Set3D({ background: '#0a2a31', fog: { color: '#0a2a31', density: 0.05 }, grade: { vignette: 0.3, vignetteColor: '#01171b' }, bloom: { strength: 0.38, radius: 0.5, threshold: 1.0 }, charTint: '#fbf6ee' });
  const fl = world.quad({ size: [40, 40], rot: [-Math.PI / 2, 0, 0], material: toon('#123f49') }); fl.receiveShadow = true; set.add(fl);
  set.add(cyl(1.5, 1.6, 0.16, [0, 0.08, 0], '#1b5b66', 48)); const rg = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.035, 8, 64), world.flat({ color: '#2fc9c2' })); rg.rotation.x = Math.PI / 2; rg.position.y = 0.17; set.add(rg);
  for (let i = -5; i <= 5; i++) set.add(box([0.5, 7, 0.4], [i * 1.5, 3.5, -5.5], i % 2 ? '#0f3a44' : '#124650', { shadow: false }));
  const arch = new THREE.Group(); set.add(arch); for (const s of [-1, 1]) { arch.add(box([0.26, 3.1, 0.5], [s * 1.42, 1.55, 0], '#c8d6d8')); arch.add(box([0.05, 2.7, 0.06], [s * 1.27, 1.6, 0.24], '#4fe0d8', { shadow: false })); } arch.add(box([3.1, 0.26, 0.5], [0, 3.1, 0], '#c8d6d8')); P.ink(arch, 0.014);
  const scan = P.glowQuad(2.5, 0.34, TEALL, 0.55, { rot: [0, 0, 0] }); const st = world.drawnTexture(32, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); scan.material.map = st; set.add(scan);
  // subject A: a perfect bust on a plinth
  const A1 = new THREE.Group(); set.add(A1); A1.add(cyl(0.42, 0.5, 0.86, [0, 0.55, 0], '#d3dee0', 36)); const hd = head({ ...LOOKS[0], map: mapFor(0), hi: true, wire: true, fog: ['#0a2a31', 0.02] }); hd.group.scale.setScalar(0.4); hd.group.position.set(0, 2.12, 0); A1.add(hd.group);
  // question panel
  const Q = dyn(2.5, 0.84, (t) => (t < T.is - 0.02 ? 0 : t < T.a - 0.02 ? 1 : t < 20 ? 2 : t < T.fake2 ? 3 : t < T.true - 0.04 ? 4 : 5), (g, W, H, k) => {
    const bad = k === 4, good = k === 5; rr(g, 5, 5, W - 10, H - 10, 44); g.fillStyle = good ? YEL : TEALL; g.fill(); rr(g, 17, 17, W - 34, H - 34, 34); g.fillStyle = good ? '#1f7a4a' : bad ? '#7a1a2a' : '#0c2229'; g.fill();
    if (k <= 2) { if (k >= 1) txt(g, 'IS THIS', W / 2, H * 0.29, H * 0.26, '#ffffff'); if (k >= 2) txt(g, 'A HUMAN?', W / 2, H * 0.66, H * 0.42, YEL); if (k === 0) for (let i = 0; i < 3; i++) { g.fillStyle = TEALL; g.beginPath(); g.arc(W * (0.4 + i * 0.1), H / 2, H * 0.07, 0, 7); g.fill(); } }
    else if (k === 3) { txt(g, 'COPYING', W / 2, H * 0.4, H * 0.32, '#ffffff'); rr(g, W * 0.14, H * 0.68, W * 0.72, H * 0.1, 10); g.fillStyle = TEAL; g.fill(); }
    else txt(g, good ? 'IT IS TRUE' : "CAN'T COPY", W / 2, H * 0.53, fit(g, good ? 'IT IS TRUE' : "CAN'T COPY", H * 0.46, W * 0.82), '#ffffff');
  }, { at: [0, 3.78, 0.3], order: 7 }); set.add(Q.q);
  // the machine's attempt at a copy of Priya (wire figure that falls apart)
  const wm = new THREE.LineBasicMaterial({ color: new THREE.Color(TEALL).multiplyScalar(0.8), transparent: true, opacity: 0.75 }); const parts = [];
  const wp = (geo, at) => { const l = new THREE.LineSegments(new THREE.WireframeGeometry(geo), wm); set.add(l); parts.push({ l, at }); };
  wp(new THREE.SphereGeometry(0.25, 14, 10), [0, 1.62, 0]); wp(new THREE.SphereGeometry(0.09, 8, 6), [0, 1.9, -0.05]); wp(new THREE.CapsuleGeometry(0.16, 0.24, 6, 12), [0, 1.14, 0]); for (const s of [-1, 1]) { wp(new THREE.CylinderGeometry(0.025, 0.025, 0.5, 6, 3), [s * 0.07, 0.6, 0]); wp(new THREE.CylinderGeometry(0.025, 0.025, 0.48, 6, 3), [s * 0.24, 1.1, 0]); }
  set.add(P.confetti({ at: [0, 3.0, 0.6], t0: T.true, count: 90, speed: 3, gravity: 3, life: 1.0, colors: [YEL, '#ff9a5a', '#efe2c8'], size: 0.06, seed: 3 }));
  set.add(world.ambient({ sky: '#e8fbff', ground: '#4a7f86', intensity: 0.55 })); set.add(world.sun({ from: [-4, 8, 7], to: [0, 1, 0], color: '#fff6e8', intensity: 0.36, area: 6 }));
  const lamp = new THREE.PointLight('#ffb84a', 0, 9, 1.3); lamp.position.set(0, 3, 1.6); set.add(lamp);
  set.onUpdate((t) => {
    const first = t < 20; A1.visible = first; Q.tick(t); Q.q.visible = true; scan.position.set(0, 1.5 + Math.sin((t - (first ? T.is : 22.6)) * 3.2) * 1.05, 0.42); scan.visible = first ? t > T.question : t < T.true;
    hd.group.rotation.y = Math.sin(t * 1.1) * 0.22;
    parts.forEach(({ l, at }, i) => { const b = pop(t, 23.55 + i * 0.09, 0.25), a = Math.max(0, t - T.fake2 - i * 0.03); setS(l, first ? 0 : b * (1 - seg(a, 0.7, 1.0))); const sx = hash(i, 4) - 0.5; l.position.set(0.72 + at[0] + sx * a * 1.6, Math.max(0.25, at[1] - 4.5 * a * a), 0.1 + at[2] + a * 0.6); l.rotation.set(a * 5 * sx, t * 0.8 + a * 4, a * 6 * (hash(i, 7) - 0.5)); });
    lamp.intensity = first ? 0 : 7 * E.inOutSine(seg(t, T.true - 0.15, T.true + 0.2));
  });
  return set;
}

// ---------------------------------------------------------------- SET: Priya's messy yellow kitchen
const tileTex = () => world.drawnTexture(512, 512, (g, w, h) => { const n = 4, s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#f2bd49' : '#eeb23a'; g.fillRect(i * s, j * s, s, s); if ((i * 3 + j) % 5 === 0) { g.fillStyle = '#d98a2b'; g.beginPath(); for (let k = 0; k < 4; k++) { g.ellipse(i * s + s / 2, j * s + s / 2, s * 0.32, s * 0.11, k * Math.PI / 4, 0, 7); } g.fill(); g.fillStyle = '#efe2c8'; g.beginPath(); g.arc(i * s + s / 2, j * s + s / 2, s * 0.09, 0, 7); g.fill(); } } g.strokeStyle = '#d9992c'; g.lineWidth = 7; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, h); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } }, { repeat: [3, 2] });
const steelPot = (r, h, at, c = '#b9c4c8') => { const g = new THREE.Group(); g.position.set(...at); g.add(cyl(r, r * 0.9, h, [0, h / 2, 0], c, 28)); const rim = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.07, 8, 32), toon('#dfe6e8')); rim.rotation.x = Math.PI / 2; rim.position.y = h; g.add(rim); return g; };
function photoGrandma(g, W, H) {
  g.fillStyle = '#7a4a22'; rr(g, 4, 4, W - 8, H - 8, 24); g.fill(); g.fillStyle = '#e9c98c'; g.fillRect(W * 0.1, H * 0.08, W * 0.8, H * 0.84); g.save(); g.beginPath(); g.rect(W * 0.1, H * 0.08, W * 0.8, H * 0.84); g.clip();
  const cx = W / 2, cy = H * 0.45, R = W * 0.2; g.lineWidth = R * 0.12; g.strokeStyle = INKC; g.fillStyle = '#7a2140'; rr(g, cx - R * 1.1, cy + R * 0.8, R * 2.2, R * 3, R * 0.7); g.fill(); g.stroke(); g.fillStyle = '#ded8ce'; g.beginPath(); g.arc(cx, cy - R * 1.1, R * 0.36, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#cf9468'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ded8ce'; g.beginPath(); g.arc(cx, cy, R, Math.PI * 1.12, Math.PI * 1.88); g.fill();
  g.lineWidth = R * 0.08; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.36, cy, R * 0.24, 0, 7); g.stroke(); g.beginPath(); g.arc(cx + s * R * 0.36, cy + R * 0.04, R * 0.12, Math.PI, 0); g.stroke(); } g.beginPath(); g.arc(cx, cy + R * 0.35, R * 0.28, 0.2, Math.PI - 0.2); g.stroke(); g.restore();
}
function kitchen() {
  const set = new Set3D({ background: '#f0c060', fog: { color: '#f0c878', density: 0.01 }, grade: { vignette: 0.24, vignetteColor: '#5a2a08', saturation: 1.06, contrast: 1.02 }, bloom: { strength: 0.35, radius: 0.5, threshold: 1.0 }, charTint: '#fff8ec' });
  const fl = world.quad({ size: [7, 9], at: [0, 0, 0.6], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.tileTexture({ base: '#b9613a', n: 5 }) }) }); fl.receiveShadow = true; set.add(fl);
  const wall = world.quad({ size: [6, 3.8], at: [0, 1.9, -2.4], material: toon('#ffffff', { map: tileTex() }) }); wall.receiveShadow = true; set.add(wall);
  for (const s of [-1, 1]) set.add(box([0.2, 3.8, 8], [s * 2.6, 1.9, 1.2], '#e9b04a')); set.add(box([5.4, 3.8, 0.2], [0, 1.9, 4.6], '#e9b04a'));
  // window (left) with daylight
  set.add(S(1.15, 1.3, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#9fdcf0'); gr.addColorStop(1, '#e6f2dc'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#5f9f5a'; g.beginPath(); g.arc(W * 0.25, H, W * 0.32, 0, 7); g.arc(W * 0.75, H * 1.02, W * 0.4, 0, 7); g.fill(); g.strokeStyle = '#8a4f28'; g.lineWidth = 26; g.strokeRect(0, 0, W, H); g.lineWidth = 14; g.beginPath(); g.moveTo(W / 2, 0); g.lineTo(W / 2, H); g.moveTo(0, H * 0.5); g.lineTo(W, H * 0.5); g.stroke(); }, { at: [-1.45, 2.15, -2.37], order: 1, m: 0.92 }));
  // shelves with tins and jars
  const r = mulberry32(12); const jarC = ['#c4573a', '#d9a23a', '#4f8f5a', '#8a5a34', '#b9c4c8', '#c9772f'];
  for (const y of [2.05, 2.75]) { set.add(box([2.5, 0.06, 0.34], [1.0, y, -2.2], '#8a4f28')); for (let i = 0; i < 7; i++) { const h = 0.22 + r() * 0.16, x = -0.1 + i * 0.36; const c = cyl(0.12, 0.12, h, [x, y + 0.03 + h / 2, -2.2], jarC[Math.floor(r() * 6)], 20); set.add(c); set.add(cyl(0.125, 0.125, 0.05, [x, y + 0.05 + h, -2.2], '#dfe6e8', 20)); if (i === 5) c.rotation.z = 0.12; } }
  // rail with hanging ladles
  set.add(box([2.2, 0.03, 0.03], [0.1, 1.86, -2.2], '#8a8f92')); const ladles = []; for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.position.set(-0.7 + i * 0.4, 1.86, -2.16); g.add(box([0.028, 0.4, 0.02], [0, -0.2, 0], '#c9d2d6')); g.add(ball(0.07, [0, -0.42, 0], '#c9d2d6', [1, 0.7, 0.6])); set.add(g); ladles.push(g); }
  // back counter: stove, dirty dishes
  set.add(box([5, 0.86, 0.75], [0, 0.43, -2.0], '#b56a34')); set.add(box([5.1, 0.07, 0.82], [0, 0.89, -1.98], '#e8dcc0'));
  set.add(box([0.95, 0.12, 0.6], [0.95, 0.98, -1.95], '#33363c')); const pot = steelPot(0.24, 0.3, [0.95, 1.05, -1.95]); set.add(pot); const lid = new THREE.Group(); lid.add(cyl(0.25, 0.25, 0.03, [0, 0, 0], '#dfe6e8', 28)); lid.add(ball(0.045, [0, 0.05, 0], '#33363c')); set.add(lid);
  set.add(P.embers({ center: [0.95, 1.45, -1.95], size: [0.25, 0.1, 0.2], count: 16, rise: 0.55, life: 1.8, color: '#fff2dc', intensity: 0.5, mote: 0.13, seed: 3 }));
  const dishes = new THREE.Group(); dishes.position.set(-1.35, 0.93, -1.95); set.add(dishes); [[0.26, 0.12], [0.23, 0.11], [0.2, 0.13], [0.16, 0.1], [0.13, 0.12]].reduce((y, [rr2, h], i) => { const p = steelPot(rr2, h, [Math.sin(i * 2) * 0.05, y, 0], i % 2 ? '#c9d2d6' : '#a9b6bb'); p.rotation.z = Math.sin(i * 3) * 0.06; dishes.add(p); return y + h * 0.86; }, 0);
  // photo of grandma on the wall
  const photo = S(0.62, 0.78, photoGrandma, { at: [-0.35, 2.55, -2.36], order: 2, px: 420, rot: [0, 0, 0.05] }); set.add(photo);
  // front counter with the mess
  set.add(box([2.9, 0.86, 0.78], [0, 0.43, 0.28], '#b56a34')); for (const x of [-0.95, 0, 0.95]) { set.add(box([0.86, 0.66, 0.02], [x, 0.42, 0.68], '#c97a3e', { shadow: false })); set.add(ball(0.03, [x + 0.3, 0.6, 0.71], '#dfe6e8')); } set.add(box([3.0, 0.07, 0.88], [0, 0.89, 0.28], '#e8dcc0'));
  const MY = 0.925; const flour = (x, z, s) => { const m = new THREE.Mesh(new THREE.CircleGeometry(s, 24), toon('#efe9da')); m.rotation.x = -Math.PI / 2; m.position.set(x, MY + 0.004 + s * 0.004, z); m.scale.set(1.3, 0.8, 1); set.add(m); }; flour(-0.35, 0.3, 0.26); flour(0.0, 0.5, 0.13); flour(-0.7, 0.52, 0.1); flour(0.75, 0.42, 0.12);
  const bowl = steelPot(0.22, 0.17, [-0.85, MY, 0.25]); set.add(bowl); set.add(ball(0.19, [-0.85, MY + 0.15, 0.25], '#f0ead8', [1, 0.55, 1])); for (let i = 0; i < 5; i++) set.add(ball(0.065, [-0.42 + (i % 3) * 0.15, MY + 0.05, 0.2 + Math.floor(i / 3) * 0.16], '#ecd9ae', [1, 0.8, 1]));
  const pin = cyl(0.045, 0.045, 0.5, [-0.25, MY + 0.05, 0.52], '#b5783c', 16); pin.rotation.set(Math.PI / 2, 0, 1.15); set.add(pin); for (const [x, z, c, s] of [[0.98, 0.42, '#cf3e2e', 0.085], [1.12, 0.28, '#cf3e2e', 0.075], [0.85, 0.2, '#8a3a5a', 0.09]]) set.add(ball(s, [x, MY + s * 0.9, z], c)); for (let i = 0; i < 4; i++) { const m = cyl(0.012, 0.03, 0.2, [1.0 + i * 0.05, MY + 0.03, 0.55], '#4f8f3a', 10); m.rotation.set(0, i, 1.45); set.add(m); }
  // spice jar + phone leaning on it, screen toward her
  const jar = new THREE.Group(); jar.position.set(0.36, MY, 0.46); set.add(jar); jar.add(cyl(0.085, 0.085, 0.22, [0, 0.11, 0], '#c4573a')); jar.add(cyl(0.09, 0.09, 0.05, [0, 0.245, 0], '#dfe6e8'));
  const ph = new THREE.Group(); ph.position.set(0.36, MY + 0.005, 0.33); set.add(ph); const phb = new THREE.Group(); phb.position.y = 0.19; ph.add(phb); phb.add(box([0.19, 0.38, 0.022], [0, 0, 0], '#17141c')); P.ink(phb, 0.006); phb.add(ball(0.018, [0.055, 0.15, 0.012], '#4a4656')); phb.add(ball(0.018, [0.055, 0.105, 0.012], '#4a4656'));
  const rec = dyn(0.172, 0.355, (t) => Math.floor(t * 10), (g, W, H, k, t) => { priyaPreview(g, 0, 0, W, H, t); g.fillStyle = '#e8283c'; g.beginPath(); g.arc(W * 0.16, H * 0.07, W * 0.05, 0, 7); g.fill(); txt(g, 'REC', W * 0.38, H * 0.072, W * 0.12, '#ffffff'); }, { px: 1700, at: [0, 0, -0.014], rot: [0, Math.PI, 0], order: 2, m: 0.9 }); phb.add(rec.q);
  // reverse wall (seen behind the phone): fridge and notes
  set.add(box([1.2, 2.5, 0.7], [0.45, 1.25, 4.1], '#d9614a')); set.add(box([0.05, 0.7, 0.06], [0.95, 1.6, 3.72], '#dfe6e8')); set.add(S(0.7, 0.7, (g, W, H) => { [[0.05, 0.05, '#efe2c8'], [0.5, 0.15, '#9fdcd6'], [0.2, 0.5, '#ffd873']].forEach(([x, y, c]) => { g.fillStyle = c; g.fillRect(W * x, H * y, W * 0.38, H * 0.36); g.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 0; i < 3; i++) g.fillRect(W * (x + 0.05), H * (y + 0.08 + i * 0.09), W * 0.26, 8); }); }, { at: [0.4, 1.85, 3.72], rot: [0, Math.PI, 0], order: 1 })); set.add(box([1.5, 0.06, 0.3], [1.85, 1.7, 4.35], '#8a4f28')); for (let i = 0; i < 4; i++) set.add(cyl(0.12, 0.12, 0.3, [1.35 + i * 0.33, 1.88, 4.3], jarC[i], 20));
  // signs
  const name = pill(1.35, 0.42, 'PRIYA', { bg: PINK, at: [0, 2.28, -0.7] }); set.add(name);
  const um = pill(0.8, 0.34, 'UMM...', { bg: RED, at: [-0.2, 2.26, -0.5] }), again = pill(1.1, 0.34, 'WAIT, AGAIN', { bg: '#c23f2a', at: [0.1, 2.26, -0.45] }); set.add(um); set.add(again);
  const wave = waveBars({ n: 15, w: 1.3, h: 0.44, colors: [PINK, '#c4373a', '#d9641e'], amp: humanAmp(4), at: [0, 2.32, -0.7] }); set.add(wave.group); wave.group.add(S(1.6, 0.56, (g, W, H) => { rr(g, 5, 5, W - 10, H - 10, H / 2 - 5); g.fillStyle = '#efe2c8'; g.fill(); g.lineWidth = 9; g.strokeStyle = INKC; g.stroke(); }, { at: [0, 0, -0.06], order: 3 }));
  const puffs = Array.from({ length: 22 }, (_, i) => { const m = ball(1, [0, 0, 0], ['#efe9da', '#e6dcc4', '#f0ead8'][i % 3]); m.castShadow = false; set.add(m); return { m, a: hash(i, 1) * 6.28, v: 0.35 + hash(i, 2) * 0.75, u: 0.5 + hash(i, 3) * 0.9, s: 0.035 + hash(i, 4) * 0.05 }; });
  set.add(world.ambient({ sky: '#fff2dc', ground: '#d09050', intensity: 0.62 })); set.add(world.sun({ from: [-3.4, 6, 5.0], to: [0, 0.9, -0.8], color: '#fff0d0', intensity: 0.33, area: 5, mapSize: 2048 }));
  set.onUpdate((t) => {
    rec.tick(t); const w = t > T.shaky - 0.1 && t < 17 ? 1 : 0.15; phb.rotation.set(0.16, 0, (Math.sin(t * 17) * 0.05 + Math.sin(t * 9.3) * 0.05) * w - 0.14 * E.outBack(seg(t, T.phone, T.phone + 0.2), 3) * (t < 17 ? 1 : 0)); 
    ladles.forEach((l, i) => { l.rotation.z = Math.sin(t * 3 + i) * 0.07; }); dishes.rotation.z = within(t, 16.9, 18) ? Math.sin(t * 13) * 0.05 : 0;
    const lu = t - T.messy; if (lu > -0.1 && lu < 1.2) lid.position.set(0.95 - lu * 0.25, 1.38 + Math.max(0, 1.7 * lu - 3.4 * lu * lu), -1.95 + lu * 0.3), lid.rotation.set(lu * 7, 0, lu * 3); else lid.position.set(0.95, 1.37 + Math.abs(Math.sin(t * 9)) * 0.012, -1.95), lid.rotation.set(0, 0, Math.sin(t * 9) * 0.04);
    puffs.forEach(({ m, a, v, u, s }) => { const k = t - T.messy + 0.05; m.visible = k > 0 && k < 1.05; if (!m.visible) return; const e = 1 - Math.exp(-3.2 * k); m.position.set(-0.78 + Math.cos(a) * v * e * 0.6, 1.0 + u * e * 0.9 - k * 0.12, 0.3 + Math.sin(a) * v * e * 0.5); m.scale.setScalar(Math.max(1e-4, s * (0.5 + e) * (1 - seg(k, 0.45, 1.05)))); });
    show(name, t, T.priya - 0.05, 15.85); show(um, t, T.stumbles - 0.04, T.twice - 0.06); show(again, t, T.twice - 0.04, 22.6); wave.group.visible = within(t, 17.9, 19.3) || within(t, 37.7, 38.6); if (wave.group.visible) wave.tick(t, within(t, 37, 39) ? E.outCubic(seg(t, 37.7, 37.95)) : E.outCubic(seg(t, 17.95, 18.25)));
  });
  return set;
}

// ---------------------------------------------------------------- SET: grandmother's clay kitchen (memory)
function memory() {
  const set = new Set3D({ background: '#b5673a', fog: { color: '#c07a48', density: 0.03 }, grade: { vignette: 0.34, vignetteColor: '#3a1404', saturation: 0.96, tint: '#ffeccf' }, bloom: { strength: 0.4, radius: 0.55, threshold: 1.0 }, charTint: '#ffeeda' });
  const fl = world.quad({ size: [10, 10], rot: [-Math.PI / 2, 0, 0], material: toon('#a55c34') }); fl.receiveShadow = true; set.add(fl);
  const w = world.quad({ size: [8, 4.4], at: [0, 2.2, -1.9], material: toon('#ffffff', { map: world.paintedTexture({ base: '#c9793f', count: 300, seed: 4, repeat: [2, 1] }) }) }); w.receiveShadow = true; set.add(w);
  set.add(S(1.0, 1.15, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f7a94e'); gr.addColorStop(1, '#ffd98a'); g.fillStyle = gr; rr(g, 8, 8, W - 16, H - 16, 90); g.fill(); g.fillStyle = '#ffe9b8'; g.beginPath(); g.arc(W * 0.6, H * 0.62, W * 0.17, 0, 7); g.fill(); g.lineWidth = 22; g.strokeStyle = '#7a3f1c'; g.stroke(); g.lineWidth = 22; rr(g, 11, 11, W - 22, H - 22, 90); g.stroke(); g.lineWidth = 10; for (const x of [0.33, 0.66]) { g.beginPath(); g.moveTo(W * x, 12); g.lineTo(W * x, H - 12); g.stroke(); } }, { at: [0.72, 2.5, -1.86], order: 1, m: 0.95 }));
  // white folk-art band on the wall
  set.add(S(6, 0.4, (g, W, H) => { g.strokeStyle = '#f0dcc0'; g.lineWidth = 9; for (let i = 0; i < 24; i++) { const x = (i + 0.5) * W / 24; g.beginPath(); g.moveTo(x - 26, H * 0.8); g.lineTo(x, H * 0.22); g.lineTo(x + 26, H * 0.8); g.closePath(); g.stroke(); } }, { at: [0, 1.55, -1.87], order: 1, px: 180 }));
  const ch = new THREE.Group(); ch.position.set(0.12, 0, 0.1); set.add(ch); ch.add(cyl(0.46, 0.54, 0.5, [0, 0.25, 0], '#8f4a26', 28)); ch.add(box([0.34, 0.26, 0.2], [0, 0.15, 0.45], '#2a1008')); const fire = []; for (let i = 0; i < 3; i++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 12), P.neon(['#ff8a2a', '#ffb347', '#ff7a1a'][i], 1.15)); f.position.set((i - 1) * 0.09, 0.15, 0.56); ch.add(f); fire.push(f); }
  const pot = new THREE.Group(); pot.position.set(0, 0.5, 0); ch.add(pot); pot.add(ball(0.36, [0, 0.18, 0], '#c98a2e', [1, 0.72, 1])); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.27, 0.035, 10, 36), toon('#e8ac4a')); rim.rotation.x = Math.PI / 2; rim.position.y = 0.38; pot.add(rim); const curry = new THREE.Mesh(new THREE.CircleGeometry(0.26, 32), toon('#d9601f')); curry.rotation.x = -Math.PI / 2; curry.position.y = 0.375; pot.add(curry); P.ink(ch, 0.012);
  set.add(P.embers({ center: [0.12, 1.0, 0.1], size: [0.3, 0.1, 0.3], count: 18, rise: 0.6, life: 1.8, color: '#ffe6c0', intensity: 0.5, mote: 0.15, seed: 6 }));
  // spice falling from her hand
  const r = mulberry32(5), geo = new THREE.SphereGeometry(0.013, 6, 5); const im = new THREE.InstancedMesh(geo, world.flat({ color: '#c93a1a' }), 60), Mx = new THREE.Matrix4(); im.frustumCulled = false; set.add(im); const sp = Array.from({ length: 60 }, () => [r() - 0.5, r(), r() - 0.5]);
  for (const [x, z, c, rr2] of [[-1.05, -1.3, '#b9763a', 0.24], [-1.4, -0.9, '#8f4a26', 0.2], [1.25, -1.2, '#c98a2e', 0.22]]) { set.add(ball(rr2, [x, rr2 * 0.9, z], c)); set.add(cyl(rr2 * 0.5, rr2 * 0.6, 0.1, [x, rr2 * 1.85, z], c)); }
  const card = S(1.4, 0.5, (g, W, H) => { rr(g, 5, 5, W - 10, H - 10, 26); g.fillStyle = '#f0e0bc'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#8a3a1a'; g.stroke(); txt(g, "GRANDMA'S RECIPE", W / 2, H * 0.36, fit(g, "GRANDMA'S RECIPE", H * 0.27, W * 0.86), '#7a2140'); txt(g, 'salt: a little. chilli: enough.', W / 2, H * 0.7, H * 0.15, '#5a3018', { weight: 700 }); }, { at: [0.05, 2.3, 0.3], order: 7, px: 400 }); set.add(card);
  set.add(world.ambient({ sky: '#ffe8c8', ground: '#a8623a', intensity: 0.6 })); set.add(world.sun({ from: [2.5, 5, 5], to: [0, 0.8, 0], color: '#ffd9a0', intensity: 0.34, area: 5 }));
  set.onUpdate((t) => {
    fire.forEach((f, i) => { f.scale.y = 1 + 0.25 * Math.sin(t * 11 + i * 2); });
    sp.forEach(([x, o, z], i) => { const u = (t * 1.7 + o) % 1; im.setMatrixAt(i, Mx.makeTranslation(0.0 + x * 0.13, lerp(1.36, 0.9, u * u), 0.16 + z * 0.1)); }); im.instanceMatrix.needsUpdate = true; im.visible = true;
    show(card, t, T.recipe - 0.04, 21.1);
  });
  return set;
}

// ---------------------------------------------------------------- SET: countertop macro world with the real app
const PW = 2.0, PC = [0, 3.6, -4];
const MED = { hook: '   GRANDMA NEVER MEASURED   ', words: ['grandma', 'never', 'measured', 'anything'], cuts: 41, fillers: ['um', 'pause', 'restart', 'um', 'pause', 'restart'], rawLength: 118, length: 43 };
function phoneV(t) {
  if (t < 30.75) return t - 26.9;
  if (t < 35.45) return 10 + 4 * pw(t, [[30.75, 0], [T.cut - 0.05, 0.24], [T.ums, 0.33], [T.pauses, 0.42], [T.restarts, 0.52], [T.restarts + 0.25, 0.6], [T.best - 0.25, 0.6], [T.first + 0.1, 0.78], [35.45, 0.8]]);
  if (t < 39) return 20 + (t - 35.45);
  return 30 + (t - 39.45);
}
function macro() {
  const set = new Set3D({ background: '#e9b04a', fog: { color: '#eebc62', density: 0.022 }, grade: { vignette: 0.26, vignetteColor: '#5a2a08', saturation: 1.05 }, bloom: { strength: 0.35, radius: 0.5, threshold: 1.0 }, charTint: '#fff8ec' });
  const top = world.quad({ size: [40, 30], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.plankTexture({ base: '#c98a4e', planks: 5 }) }) }); top.receiveShadow = true; set.add(top);
  const wt = tileTex(); wt.repeat.set(5, 3); set.add(world.quad({ size: [34, 20], at: [0, 9, -11], material: toon('#ffffff', { map: wt }) }));
  const jar = (x, z, r, h, c) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(cyl(r, r, h, [0, h / 2, 0], c, 36)); g.add(cyl(r * 1.06, r * 1.06, h * 0.14, [0, h * 1.05, 0], '#c9d2d6', 36)); g.add(box([r * 1.1, h * 0.34, 0.02], [0, h * 0.5, r + 0.01], '#efe2c8', { shadow: false })); P.ink(g, 0.03); set.add(g); };
  jar(-2.7, -6.6, 1.05, 4.2, '#c4573a'); jar(2.8, -6.9, 1.15, 5.0, '#4f8f5a'); jar(-4.4, -8.4, 1.1, 5.4, '#d9a23a'); jar(4.9, -8.6, 1.1, 4.0, '#8a5a34');
  const bowl = steelPot(1.25, 0.95, [-2.55, 0, -3.1]); set.add(bowl); set.add(ball(1.1, [-2.55, 0.85, -3.1], '#ece4d0', [1, 0.5, 1])); set.add(ball(0.5, [2.0, 0.45, -2.7], '#cf3e2e')); set.add(ball(0.42, [2.75, 0.38, -2.2], '#cf3e2e')); set.add(ball(0.32, [1.65, 0.26, -1.9], '#ecd9ae', [1, 0.8, 1]));
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Priya', greeting: 'Good evening', clock: '7:41', count: 3, title: 'Recipe video', preview: priyaPreview, saved: '1 h 12 m' }, script: [{ t: 0, screen: 'home', dur: 1.2 }, { t: 10, screen: 'editor', dur: 4, opts: MED }, { t: 20, screen: 'captions', dur: 1.25, opts: { words: MED.words } }, { t: 30, screen: 'export', dur: 0.95, opts: { doneText: 'Posted', length: 43 } }] }); set.add(ph.group);
  const clip = S(1.5, 1.95, (g, W, H) => { g.save(); rr(g, 4, 4, W - 8, H - 8, 40); g.clip(); kitchenBack(g, 0, 0, W, H); drawPriya(g, W / 2, H * 0.42, W * 0.2, 0.6); g.restore(); g.lineWidth = 16; g.strokeStyle = '#ffffff'; rr(g, 8, 8, W - 16, H - 16, 40); g.stroke(); rr(g, W * 0.14, H * 0.8, W * 0.72, H * 0.14, H * 0.07); g.fillStyle = '#22141c'; g.fill(); txt(g, 'RAW CLIP', W / 2, H * 0.872, H * 0.075, '#ffffff'); }, { order: 7 }); set.add(clip);
  set.add(fx.burst({ at: [0, 3.6, -3.7], t0: T.shifu, count: 44, speed: 2.6, gravity: 2, life: 0.8, color: '#fff0c0', mote: 0.05, intensity: 1.1, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  const tex = {}; const ctex = (l) => tex[l] ??= world.drawnTexture(256, 150, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, l, w / 2, h * 0.52, fit(g, l, h * 0.42, w * 0.8), '#ffffff'); });
  const TLY = PC[1] - PW * 2.08 * 0.2; const chunks = [['UM', T.ums], ['UM', T.ums + 0.08], ['UMM', T.ums + 0.16], ['PAUSE', T.pauses], ['PAUSE', T.pauses + 0.1], ['RESTART', T.restarts], ['RESTART', T.restarts + 0.1], ['AGAIN', T.restarts + 0.18]].map(([l, t0], i) => { const mt = world.flat({ map: ctex(l), transparent: true, depthWrite: false }); mt.color.setScalar(0.88); const m = world.quad({ size: [0.7, 0.4], material: mt }); m.renderOrder = 6; set.add(m); const s = i % 2 ? 1 : -1; return { m, t0, x0: s * (0.3 + (i % 3) * 0.2), vx: s * (1.7 + (i % 3) * 0.4), vy: 2.2 + (i % 3) * 0.5 }; });
  const scrap = Array.from({ length: 26 }, (_, i) => { const m = box([0.42 + hash(i, 2) * 0.3, 0.2, 0.03], [0, 0, 0], i % 3 ? '#7c4ddb' : '#ff5470', { shadow: false }); set.add(m); return { m, a: hash(i, 3) * 6.28, r: 1.5 + hash(i, 4) * 1.0, y: 1.6 + hash(i, 5) * 3.6, d: hash(i, 6) * 0.35 }; });
  set.add(P.confetti({ at: [0, 4.4, -3.4], t0: T.editing, count: 90, speed: 3.6, gravity: 3, life: 1.2, colors: [YEL, PINK, '#efe2c8', TEAL], seed: 6 }));
  set.add(world.ambient({ sky: '#fff2dc', ground: '#d09050', intensity: 0.62 })); set.add(world.sun({ from: [-6, 11, 6], to: [0, 2, -4], color: '#fff0d0', intensity: 0.33, area: 11, mapSize: 2048 }));
  set.onUpdate((t) => {
    ph.tick(phoneV(t)); ph.group.position.set(PC[0], PC[1] + bob(t, 0.025, 0.5), PC[2]); ph.group.rotation.set(0, Math.sin(t * 0.5) * 0.035, 0);
    const u = E.inOutCubic(seg(t, 26.75, T.shifu + 0.05)); clip.visible = t < T.shifu + 0.1; clip.position.set(lerp(-0.5, 0, u), lerp(4.9, 3.55, u) + Math.sin(u * 3.14) * 0.7, lerp(-1.6, -3.85, u)); clip.rotation.set(0, (1 - u) * 0.3, Math.sin(t * 5) * 0.06 * (1 - u)); clip.scale.setScalar(Math.max(1e-4, lerp(1, 0.8, u) * (1 - Math.max(0, u - 0.82) * 5.5)));
    chunks.forEach(({ m, t0, x0, vx, vy }) => { const a = t - t0; m.visible = a > 0 && a < 0.95; if (!m.visible) return; m.position.set(x0 + vx * a, TLY + vy * a - 3.2 * a * a, PC[2] + 0.25 + a * 2); m.rotation.z = vx * a * 0.5; setS(m, E.outBack(seg(a, 0, 0.15), 2) * clamp01(1.3 - a * 1.2)); });
    scrap.forEach(({ m, a, r, y, d }) => { const on = t > 39; const k = E.inCubic(seg(t, T.minus - 0.05 + d, T.editing + d * 0.6)); m.visible = on && k < 1; m.position.set(Math.cos(a + t * 0.6 + k * 5) * r * (1 - k * 0.5), y + k * 3.5, PC[2] + 0.4 + Math.sin(a + t * 0.6 + k * 5) * r * 0.6); m.rotation.set(0, a + t, a + k * 4); setS(m, on ? 1 - k : 0); });
  });
  return set;
}

// ---------------------------------------------------------------- SET: before / after studio ("it didn't change her face or her voice")
function same() {
  const set = new Set3D({ background: '#f0b63c', fog: { color: '#f0c060', density: 0.01 }, grade: { vignette: 0.24, vignetteColor: '#5a2a08' }, bloom: { strength: 0.35, radius: 0.5, threshold: 1.0 }, charTint: '#fff8ec' });
  const fl = world.quad({ size: [20, 20], rot: [-Math.PI / 2, 0, 0], material: toon('#d98a3a') }); fl.receiveShadow = true; set.add(fl); set.add(box([20, 10, 0.2], [0, 5, -2.2], '#f0b63c', { shadow: false }));
  [-1, 1].forEach((s, i) => { set.add(S(1.2, 2.75, (g, W, H) => { rr(g, 6, 6, W - 12, H - 12, W * 0.46); g.fillStyle = i ? '#17a39c' : '#c98a4e'; g.fill(); g.lineWidth = 16; g.strokeStyle = '#efe2c8'; g.stroke(); }, { at: [s * 0.66, 1.42, -1.0], order: 1 })); set.add(cyl(0.5, 0.54, 0.12, [s * 0.66, 0.06, 0], '#efe2c8', 40)); });
  const b = pill(0.98, 0.34, 'BEFORE', { bg: '#7a4a22', at: [-0.66, 2.42, 0.1] }), a = pill(0.98, 0.34, 'AFTER', { bg: '#0d6f6a', at: [0.66, 2.42, 0.1] }); set.add(b); set.add(a);
  const f = pill(1.75, 0.46, 'SAME FACE', { bg: '#1f7a4a', at: [0, 2.98, 0.15] }), v = pill(1.75, 0.46, 'SAME VOICE', { bg: PINK, at: [0, 3.5, 0.15] }); set.add(f); set.add(v);
  const w1 = waveBars({ n: 11, w: 1.0, h: 0.42, colors: [PINK], amp: humanAmp(4), at: [-0.66, 0.62, 0.5] }), w2 = waveBars({ n: 11, w: 1.0, h: 0.42, colors: [PINK], amp: humanAmp(4), at: [0.66, 0.62, 0.5] }); set.add(w1.group); set.add(w2.group);
  set.add(world.ambient({ sky: '#fff2dc', ground: '#d09050', intensity: 0.64 })); set.add(world.sun({ from: [-3, 7, 6], to: [0, 1, 0], color: '#fff0d0', intensity: 0.32, area: 5 }));
  set.onUpdate((t) => { setS(b, pop(t, 28.75, 0.3)); setS(a, pop(t, 28.95, 0.3)); setS(f, pop(t, T.face2 - 0.04, 0.3)); setS(v, pop(t, T.voice3 - 0.04, 0.3)); for (const w of [w1, w2]) { w.group.visible = t > T.voice3 - 0.3; w.tick(t, E.outCubic(seg(t, T.voice3 - 0.3, T.voice3))); } });
  return set;
}

// ---------------------------------------------------------------- shots
const cut = (o) => ({ ...o, transition: { type: 'cut' }, update: P.chain(gearUp, o.update) });
const PR = [0, 0, -0.55];
const TA = ['point', { headTilt: 6 }], TB = ['holdOut', { headTilt: -4, headNod: 3 }], TC = ['shrug', { headTilt: 5 }], TD = ['mirror', 'holdUp'];
const actor = (t0, at, face, pose, expr, track = [], extra = {}) => ({ at, face, track: [{ t: t0 - 0.2, pose, expr }, ...track], ...extra });
const talkLoop = (a, b, poses = [TA, TB, TC], every = 7) => P.loop({ t0: a, t1: b, poses, every });
const PRIYA = { size: 0.5, skin: '#e5ac7e', body: { color: PINK, pattern: apron, width: 0.62 }, hair: { style: 'bun', color: '#2a1712' }, expr: 'happy' };

export default defineVideo({
  cast: {
    priya: PRIYA, priya2: { ...PRIYA },
    grandma: { size: 0.48, skin: '#cf9468', body: { color: '#7a2140', pattern: sari, width: 0.7 }, hair: { style: 'bun', color: '#ded8ce' }, expr: 'happy' },
    kid: { size: 0.36, skin: '#e5ac7e', body: { color: '#e8a92c', pattern: 'plain', width: 0.6, height: 0.9 }, hair: { style: 'bowl', color: '#2a1712' }, expr: 'excited' },
    b1: { size: 0.5, body: { color: '#2b4a63', pattern: 'tie', accent: YEL, accent2: '#d99a2b' }, hair: { style: 'cap', color: '#4a3324' }, expr: 'suspicious' },
    b2: { size: 0.5, skin: '#c98d62', body: { color: '#8a5ab0', pattern: 'buttons' }, hair: { style: 'long', color: '#1d1518' }, expr: 'suspicious' },
  },
  sets: { corridor, factory, gate, kitchen, memory, macro, same },
  shots: packShots([
    // ---- A. THE FEED
    cut({ id: 'scroll', set: 'corridor', start: 0,
      camera: [{ t: 0, pos: [0.25, FEEDY, 1.6], look: [0, FEEDY - 0.3, -3.6], fov: 60, push: 0.1, arc: 3 }], update: P.camFx({ punch: [[T.feed, 0.05, 0.2]] }) }),
    cut({ id: 'count', set: 'corridor', start: 1.5,
      camera: [{ t: 1.45, pos: [-0.35, 2.5, 3.1], look: [0, 2.6, -3.2], fov: 56, push: 0.07, arc: 4, roll: 1.5 }], update: P.camFx({ punch: [[T.real, 0.07, 0.2]] }) }),
    cut({ id: 'perfect', set: 'corridor', start: 3.2,
      camera: [{ t: 3.15, pos: [-0.75, 2.75, -0.1], look: [0, 3.02, -3.4], fov: 50, push: 0.12, arc: 5 }], update: P.camFx({ hits: [T.generated], hitAmp: 0.04, punch: [[T.generated, -0.12, 0.2]] }) }),
    cut({ id: 'voice', set: 'corridor', start: 5.35,
      camera: [{ t: 5.3, pos: [0.9, 3.1, 1.6], look: [0, 3.1, -3.4], fov: 56, push: 0.07, arc: -5 }, { t: T.synthetic - 0.1, frames: 14, pos: [0.3, 2.9, 1.9], look: [0, 3.1, -3.4], fov: 56, push: 0.06, arc: 4, ease: 'inOutCubic' }], update: P.camFx({ hits: [T.synthetic], hitAmp: 0.03 }) }),
    // ---- B. THE MONEY LEAVES, THE QUESTION
    cut({ id: 'money', set: 'factory', start: 7.85,
      camera: [{ t: 7.8, pos: [0.8, 2.2, 5.3], look: [0.1, 2.35, 0], fov: 56, push: 0.08, arc: 4 }], update: P.camFx({ punch: [[T.money, 0.07, 0.2]] }) }),
    cut({ id: 'mass', set: 'factory', start: 9.2,
      camera: [{ t: 9.15, pos: [-1.4, 3.6, 8.2], look: [0, 2.75, -1.5], fov: 54, push: 0.1, arc: -4 }], update: P.camFx({ hits: [9.55, 10.07, 10.59], hitAmp: 0.05 }) }),
    cut({ id: 'brands', set: 'gate', start: 11.2,
      camera: [{ t: 11.15, pos: [1.1, 1.7, 6.4], look: [0, 2.2, 0.4], fov: 56, push: 0.06, arc: -5 }], update: P.camFx({ punch: [[T.question, 0.06, 0.2]] }),
      actors: { b1: actor(11.1, [-0.98, 0, 1.0], 40, 'think', 'suspicious', [{ t: T.asking, pose: ['mirror', 'point'], expr: 'skeptical' }]), b2: actor(11.1, [1.0, 0, 0.75], -35, 'crossed', 'skeptical', [{ t: T.question, pose: 'think', expr: 'suspicious' }]) } }),
    cut({ id: 'isThis', set: 'gate', start: 13.2,
      camera: [{ t: 13.15, pos: [-0.8, 2.2, 6.0], look: [0, 2.5, 0], fov: 54, push: 0.07, arc: 5 }], update: P.camFx({ punch: [[T.human, 0.1, 0.2]] }) }),
    // ---- C. PRIYA
    cut({ id: 'meet', set: 'kitchen', start: 14.72,
      camera: [{ t: 14.67, pos: [-0.5, 1.7, 3.6], look: [0, 1.62, -0.6], fov: 52, push: 0.14, arc: 5 }], update: P.camFx({ shake: 0.012, punch: [[T.priya, 0.07, 0.2]] }),
      actors: { priya: actor(14.6, PR, 0, 'wave1', 'happy', P.loop({ t0: 14.7, t1: 15.9, poses: ['wave1', 'wave2'], every: 5 })) } }),
    cut({ id: 'shaky', set: 'kitchen', start: 15.88,
      camera: [{ t: 15.83, pos: [0.12, 1.42, -0.5], look: [0.34, 1.16, 0.4], fov: 46, push: 0.08, arc: 3 }], update: P.camFx({ shake: 0.02 }) }),
    cut({ id: 'messy', set: 'kitchen', start: 16.92,
      camera: [{ t: 16.87, pos: [1.35, 2.5, 3.1], look: [-0.05, 1.3, -0.9], fov: 58, push: 0.1, arc: -5 }], update: P.camFx({ shake: 0.02, hits: [T.messy], hitAmp: 0.05 }),
      actors: { priya: actor(16.8, PR, 10, 'shock', 'surprised', [{ t: 17.4, pose: ['shrug', { headTilt: 8 }], expr: 'happy' }]) } }),
    cut({ id: 'realVoice', set: 'kitchen', start: 17.95,
      camera: [{ t: 17.9, pos: [0.6, 1.62, 2.1], look: [0, 1.7, -0.55], fov: 50, push: 0.08, arc: -4 }], update: P.camFx({ shake: 0.012, punch: [[T.voice2, 0.06, 0.2]] }),
      actors: { priya: actor(17.8, PR, 4, TA, 'excited', talkLoop(17.95, 19.2), { talk: [[18.0, 19.15]] }) } }),
    cut({ id: 'photo', set: 'kitchen', start: 19.2,
      camera: [{ t: 19.15, pos: [0.45, 1.75, 1.7], look: [-0.1, 1.7, -1.2], fov: 52, push: 0.12, arc: 5 }], update: P.camFx({ shake: 0.01 }),
      actors: { priya: actor(19.1, [0.2, 0, -0.75], -12, ['pointUp', { headTilt: 5 }], 'happy', [], { talk: [[19.2, 20]] }) } }),
    cut({ id: 'grandma', set: 'memory', start: 19.98,
      camera: [{ t: 19.93, pos: [0.75, 1.55, 3.5], look: [0, 1.5, 0], fov: 52, push: 0.1, arc: -5 }], update: P.camFx({}),
      actors: { grandma: actor(19.8, [-0.36, 0, 0.0], 22, ['mirror', ['holdOut', { headNod: 6 }]], 'happy'), kid: actor(19.8, [0.78, 0, 0.3], -32, ['cheer', { headNod: -6 }], 'excited') } }),
    cut({ id: 'stumbles', set: 'kitchen', start: 21.1,
      camera: [{ t: 21.05, pos: [-0.5, 1.6, 1.75], look: [0, 1.75, -0.5], fov: 50, push: 0.08, arc: 4 }], update: P.camFx({ shake: 0.014, hits: [T.stumbles, T.twice], hitAmp: 0.04, dutch: (t) => (t < T.twice ? 4 : -4) }),
      actors: { priya: actor(21.0, PR, 0, TA, 'worried', [{ t: T.stumbles, pose: ['shrug', { headTilt: 10 }], expr: 'worried' }, { t: T.twice, pose: 'facepalm', expr: 'closed' }]) } }),
    cut({ id: 'gateIn', set: 'gate', start: 22.55,
      camera: [{ t: 22.5, pos: [1.1, 1.6, 5.6], look: [0, 2.05, 0], fov: 54, push: 0.05, arc: -6 }, { t: 23.5, frames: 16, pos: [-0.5, 1.8, 5.9], look: [0.05, 2.15, 0], fov: 54, push: 0.05, arc: 4, ease: 'inOutCubic' }], update: P.camFx({ hits: [T.fake2], hitAmp: 0.05 }),
      actors: { priya: actor(22.4, [-0.1, 0.16, 0], 0, ['wave1', { headTilt: 6 }], 'happy', [{ t: 23.3, pose: ['hips', { headTilt: 4 }], expr: 'smug' }, { t: 23.35, at: [-0.45, 0.16, 0] }, { t: T.fake2 + 0.1, pose: ['hips', { headTurn: 20 }], expr: 'surprised' }]) } }),
    cut({ id: 'true', set: 'gate', start: 25.18,
      camera: [{ t: 25.13, pos: [-0.5, 1.8, 5.7], look: [0, 2.0, 0], fov: 52, push: 0.05, arc: 5 }], update: P.camFx({ punch: [[T.true, 0.06, 0.2]] }),
      actors: { priya: actor(25.0, [0, 0, 1.0], 0, 'stand', 'happy', [{ t: T.true, pose: 'cheer', expr: 'excited' }]) } }),
    // ---- D. SHIFUCUT ON THE COUNTER
    cut({ id: 'drop', set: 'macro', start: 26.42,
      camera: [{ t: 26.37, pos: [-1.5, 3.2, 3.6], look: [-0.1, 3.35, -4], fov: 54, push: 0.06, arc: 4 }], update: P.camFx({ punch: [[T.shifu, 0.06, 0.2]] }) }),
    cut({ id: 'same', set: 'same', start: 28.6,
      camera: [{ t: 28.55, pos: [0.5, 1.7, 5.8], look: [0, 2.0, 0], fov: 50, push: 0.03, arc: -4 }], update: P.camFx({ punch: [[T.face2, 0.05, 0.18], [T.voice3, 0.05, 0.18]] }),
      actors: { priya: actor(28.4, [-0.66, 0.12, 0], 6, 'wave1', 'happy', P.loop({ t0: 28.6, t1: 31, poses: ['wave1', 'wave2'], every: 6 }), { talk: [[30.0, 30.75]] }), priya2: actor(28.4, [0.66, 0.12, 0], -6, 'wave1', 'happy', P.loop({ t0: 28.6, t1: 31, poses: ['wave1', 'wave2'], every: 6 }), { talk: [[30.0, 30.75]] }) } }),
    cut({ id: 'ed1', set: 'macro', start: 30.75,
      camera: [{ t: 30.7, pos: [-1.0, 2.6, 2.5], look: [0, 2.57, -4], fov: 50, push: 0.03, arc: 2 }], update: P.camFx({ punch: [[T.ums, 0.03, 0.16]], hits: [T.ums], hitAmp: 0.03 }) }),
    cut({ id: 'ed2', set: 'macro', start: 32.3,
      camera: [{ t: 32.25, pos: [1.0, 2.65, 2.5], look: [0, 2.57, -4], fov: 50, push: 0.03, arc: -2 }], update: P.camFx({ hits: [T.pauses, T.restarts], hitAmp: 0.03 }) }),
    cut({ id: 'ed3', set: 'macro', start: 34.0,
      camera: [{ t: 33.95, pos: [-0.6, 2.5, 2.5], look: [0, 2.6, -4], fov: 48, push: 0.03, arc: 2 }], update: P.camFx({ punch: [[T.first, 0.04, 0.2]], hits: [T.first], hitAmp: 0.03 }) }),
    cut({ id: 'caps', set: 'macro', start: 35.45,
      camera: [{ t: 35.4, pos: [0.9, 2.75, 2.4], look: [0, 2.75, -4], fov: 50, push: 0.05, arc: -2 }], update: P.camFx({ punch: [[T.captions, 0.03, 0.16]] }) }),
    // ---- E. HER FACE, HER VOICE, HER STORY
    cut({ id: 'hface', set: 'kitchen', start: 36.8,
      camera: [{ t: 36.75, pos: [-0.35, 1.6, 0.85], look: [0, 1.66, -0.55], fov: 46, push: 0.12, arc: 5 }], update: P.camFx({ punch: [[T.hface, 0.07, 0.2]] }),
      actors: { priya: actor(36.7, PR, -4, 'hips', 'happy') } }),
    cut({ id: 'hvoice', set: 'kitchen', start: 37.7,
      camera: [{ t: 37.65, pos: [0.75, 1.55, 2.0], look: [0, 1.78, -0.55], fov: 50, push: 0.1, arc: -5 }], update: P.camFx({}),
      actors: { priya: actor(37.6, PR, 6, TC, 'excited', talkLoop(37.7, 38.6), { talk: [[37.7, 38.55]] }) } }),
    cut({ id: 'hstory', set: 'memory', start: 38.58,
      camera: [{ t: 38.53, pos: [0.95, 1.4, 3.3], look: [0.05, 1.45, 0], fov: 52, push: 0.12, arc: -4 }], update: P.camFx({}),
      actors: { grandma: actor(38.4, [-0.36, 0, 0.0], 22, ['mirror', ['holdOut', { headNod: 4 }]], 'happy'), kid: actor(38.4, [0.78, 0, 0.3], -32, ['cheer', { headNod: -6 }], 'happy') } }),
    cut({ id: 'minus', set: 'macro', start: 39.5,
      camera: [{ t: 39.45, pos: [-0.9, 2.7, 3.1], look: [0, 2.52, -4], fov: 50, push: 0.03, arc: 5 }], update: P.camFx({ punch: [[T.editing, 0.05, 0.2]] }) }),
    // ---- F. REAL WINS
    cut({ id: 'greyFeed', set: 'corridor', start: 40.72,
      camera: [{ t: 40.67, pos: [0.5, 2.9, 4.0], look: [0, 2.85, -3.4], fov: 56, push: 0.12, arc: -3 }], update: P.camFx({}),
      actors: { priya: actor(40.5, [0, 0.87, -3.55], 0, TA, 'happy', talkLoop(40.7, 42.3), { talk: [[40.8, 42.2]] }) } }),
    cut({ id: 'wins', set: 'corridor', start: 42.2,
      camera: [{ t: 42.15, pos: [-0.5, 2.5, 2.1], look: [0, 2.98, -3.4], fov: 54, push: 0.05, arc: 5 }], update: P.camFx({ punch: [[T.wins, 0.06, 0.2]], hits: [T.wins], hitAmp: 0.03 }),
      actors: { priya: actor(42.0, [0, 0.87, -3.55], 0, 'hips', 'happy', [{ t: T.wins, pose: 'cheer', expr: 'excited' }]) } }),
    cut({ id: 'cta', set: 'corridor', start: 43.4,
      camera: [{ t: 43.35, pos: [0.2, 1.8, 2.7], look: [0, 1.86, -1.5], fov: 54, push: 0.03, arc: -3 }], update: P.camFx({ punch: [[T.key - 0.05, 0.05, 0.16]] }),
      actors: { priya: actor(43.2, [0, 0, -1.5], 0, 'pointFwd', 'happy', [{ t: T.human2, pose: ['mirror', ['pointFwd', { headTilt: 6 }]], expr: 'happy' }, { t: T.key - 0.05, pose: ['hips', { headTilt: 5 }], expr: 'excited' }]) } }),
  ]),
  fx: [
    fx.flash({ t: 14.72, frames: 3, strength: 0.2, bloom: 0.2, color: '#ffe9b0' }),
    fx.flash({ t: T.true, frames: 3, strength: 0.15, bloom: 0.2, color: '#fff0c8' }),
  ],
  audio: {
    vo: 'audio/vo.mp3', tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 21, sections: [{ t: 14.7, gainDb: 1.5 }, { t: T.key - 0.1, gainDb: 2.5 }] },
    sfx: [
      { t: 0.28, file: 'audio/swoosh.wav', peakDb: -17 }, { t: 0.86, file: 'audio/swoosh.wav', peakDb: -17 }, { t: T.count, file: 'audio/pop.wav', peakDb: -19 },
      { t: 2.1, file: 'audio/click.wav', peakDb: -21 }, { t: 2.46, file: 'audio/click.wav', peakDb: -21 }, { t: 2.82, file: 'audio/click.wav', peakDb: -21 }, { t: 3.2, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.generated, file: 'audio/punch.wav', peakDb: -14 }, { t: T.synthetic, file: 'audio/punch.wav', peakDb: -15 }, { t: 7.85, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.pulling, file: 'audio/bubble.wav', peakDb: -18 }, { t: T.money, file: 'audio/sparkle.wav', peakDb: -21 }, { t: 9.55, file: 'audio/thud.wav', peakDb: -14 }, { t: 10.07, file: 'audio/thud.wav', peakDb: -14 }, { t: 10.59, file: 'audio/thud.wav', peakDb: -14 }, { t: T.videos + 0.12, file: 'audio/fail.wav', peakDb: -20 },
      { t: 11.2, file: 'audio/swoosh.wav', peakDb: -21 }, { t: T.is, file: 'audio/click.wav', peakDb: -18 }, { t: T.human, file: 'audio/hit.wav', peakDb: -15 },
      { t: 14.7, file: 'audio/whoosh.wav', peakDb: -15 }, { t: T.priya, file: 'audio/ding.wav', peakDb: -18 }, { t: T.shaky, file: 'audio/click.wav', peakDb: -18 }, { t: T.phone, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.messy, file: 'audio/poof.wav', peakDb: -15 }, { t: T.real2, file: 'audio/pop.wav', peakDb: -20 }, { t: 19.98, file: 'audio/sparkle.wav', peakDb: -19 }, { t: T.recipe, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.stumbles, file: 'audio/fail.wav', peakDb: -20 }, { t: T.twice, file: 'audio/pop.wav', peakDb: -18 }, { t: 22.55, file: 'audio/swoosh.wav', peakDb: -20 }, { t: 23.6, file: 'audio/bubble.wav', peakDb: -21 }, { t: T.fake2, file: 'audio/hit.wav', peakDb: -14 }, { t: T.true, file: 'audio/ding.wav', peakDb: -14 },
      { t: 26.7, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.shifu, file: 'audio/poof.wav', peakDb: -17 }, { t: T.face2, file: 'audio/pop.wav', peakDb: -18 }, { t: T.voice3, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.ums, file: 'audio/snip.wav', peakDb: -13 }, { t: T.pauses, file: 'audio/snip.wav', peakDb: -14 }, { t: T.restarts, file: 'audio/snip.wav', peakDb: -14 }, { t: T.best, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.first, file: 'audio/hit.wav', peakDb: -15 }, { t: T.captions, file: 'audio/pop.wav', peakDb: -20 },
      { t: 36.8, file: 'audio/shutter.wav', peakDb: -20 }, { t: 37.7, file: 'audio/shutter.wav', peakDb: -20 }, { t: 38.58, file: 'audio/shutter.wav', peakDb: -20 }, { t: T.minus, file: 'audio/whoosh.wav', peakDb: -18 }, { t: T.editing, file: 'audio/ding.wav', peakDb: -16 },
      { t: 40.72, file: 'audio/boom.wav', peakDb: -18 }, { t: T.wins, file: 'audio/sparkle.wav', peakDb: -16 }, { t: T.ifYou, file: 'audio/pop.wav', peakDb: -19 }, { t: T.key - 0.06, file: 'audio/hit.wav', peakDb: -12 }, { t: T.key, file: 'audio/bell.wav', peakDb: -20 },
    ],
  },
});
