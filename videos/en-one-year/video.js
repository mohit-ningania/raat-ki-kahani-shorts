// en-one-year: "Every video you post adds one year to your channel's life..." Choice ending (A / B).
// Original English short. Life-meter tube (channel age), Maya's room with 40 drafts, a strange app (ShifuCut),
// the cut space, drafts become videos, then a creepy message. v2 quality rules (videos/_pro/QUALITY.md).
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, popOut, win, seg, E, setS, bob, sign, pill, txt, rr, fit, toon, clamp01, lerp } = P;
// glow budget (QUALITY.md 3)
const neon = (c, I = 1.0) => P.neon(c, Math.min(I, 1.3));
const neonText = (s, o = {}) => P.neonText(s, { ...o, intensity: Math.min(o.intensity ?? 0.85, 1.0) });
const neonFrame = (w, h, o = {}) => P.neonFrame(w, h, { ...o, intensity: Math.min(o.intensity ?? 0.8, 0.85) });
const halo = (c, size = 1, I = 1, at) => P.halo(c, Math.min(size, 1.2), Math.min(I, 0.8), at);
const glowQuad = (w, h, c, I = 0.8, o) => P.glowQuad(w, h, c, Math.min(I, 0.9), o);

// ---------------------------------------------------------------- word times (words.json)
const T = {
  every: 0.0, post: 0.88, adds: 1.44, one: 1.84, year: 2.32, life: 3.36, sounds: 4.16, great: 4.48, right: 4.88,
  but: 5.68, catch: 6.16, every2: 7.12, dont: 8.16, post2: 8.48, takes: 9.2, two: 9.6,
  maya: 10.64, forty: 11.36, half: 11.76, clips: 12.48, drafts: 13.56, channel: 14.64, dying: 15.28, fast: 16.24,
  then: 17.44, someone: 18.0, sent: 18.44, strange: 18.88, app: 19.36, shifu: 20.16,
  dropped: 21.76, raw: 22.44, footage: 22.64, ums: 23.68, long: 24.56, pauses: 24.88, three: 25.92, retakes: 26.24, same: 27.12, line: 27.48,
  minutes: 28.32, later: 28.64, clean: 29.36, cuts: 29.68, captions: 30.48, best: 31.68, pulled: 32.24, front: 32.76, hook: 33.28,
  forty2: 34.16, drafts2: 34.48, became: 35.04, forty3: 35.56, videos: 35.84, channel2: 36.96, came: 37.36, back: 37.68, life2: 38.0,
  then2: 39.2, app2: 39.8, sent2: 40.04, message: 40.64, want: 41.44, who: 41.92, this: 42.4,
  A: 43.28, taps: 44.2, yes: 44.56, B: 45.52, deletes: 46.4, app3: 47.04, comment: 47.88, a2: 48.24, b2: 48.72,
  top: 49.52, answer: 49.76, decides: 50.16, part: 50.64, two2: 50.88, end: 51.36,
};
T.fly = T.pulled + 0.2;

const TEAL = '#2ef0c0', RED = '#ff3348', GOLD = '#ffc23a', VIO = '#7c5cff', CYAN = '#3ad8ff', GRN = '#39ff9a', INKC = '#10141f', PINK = '#ff5fae';

// ---------------------------------------------------------------- channel life (one function of t for every set)
function life(t) {
  if (t < T.adds) return 0.55;
  if (t < T.two) return lerp(0.55, 0.66, E.outBack(seg(t, T.adds, T.adds + 0.45), 2));
  if (t < 14.2) return lerp(0.66, 0.42, E.outCubic(seg(t, T.two, T.two + 0.6)));
  if (t < 34) return lerp(0.42, 0.06, E.inOutSine(seg(t, 14.4, T.fast + 0.3)));
  return lerp(0.06, 0.96, E.inOutCubic(seg(t, 36.7, T.life2)));
}
const lifeColor = (f, C) => {
  const k = clamp01((f - 0.12) / 0.4);
  return k < 0.5 ? C.set(RED).lerp(new THREE.Color(GOLD), k * 2) : C.set(GOLD).lerp(new THREE.Color(TEAL), k * 2 - 1);
};
// mood: 0 calm night, 1 danger red, 2 alive gold, 3 eerie green
const danger = (t) => (t < 30 ? seg(t, T.catch - 0.05, T.catch + 0.35) * (1 - seg(t, 10.3, 10.4)) : 0);
const alive = (t) => seg(t, 35.0, 38.0) * (1 - seg(t, 40.0, 40.6));
const eerie = (t) => seg(t, 40.0, 40.8);

// ---------------------------------------------------------------- 2D drawings
function drawThumb(g, w, h, seed, grey) {
  const r = mulberry32(seed * 7 + 3);
  const pals = [['#ff5fae', '#7c5cff'], ['#3ad8ff', '#2e5bff'], ['#ffc23a', '#ff6a3a'], ['#2ef0c0', '#1a7cff'], ['#ff8a3a', '#c43aff'], ['#8cff5a', '#16a87a']];
  const [a, b] = grey ? ['#5c616e', '#2c303a'] : pals[seed % pals.length];
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, a); gr.addColorStop(1, b); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = grey ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.35)'; g.beginPath(); g.arc(w * (0.68 + r() * 0.15), h * 0.3, h * 0.16, 0, 7); g.fill();
  // little creator silhouette
  g.fillStyle = grey ? '#3a3e48' : '#141428'; g.beginPath(); g.arc(w * 0.32, h * 0.46, h * 0.15, 0, 7); g.fill(); rr(g, w * 0.17, h * 0.62, w * 0.3, h * 0.4, h * 0.12); g.fill();
}
function drawCardFront(g, w, h, seed) {
  drawThumb(g, w, h, seed, false);
  g.fillStyle = 'rgba(0,0,0,0.45)'; g.beginPath(); g.arc(w * 0.6, h * 0.5, h * 0.17, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.565, h * 0.39); g.lineTo(w * 0.66, h * 0.5); g.lineTo(w * 0.565, h * 0.61); g.fill();
  g.lineWidth = 12; g.strokeStyle = '#ffffff'; rr(g, 6, 6, w - 12, h - 12, 18); g.stroke();
}
function drawCardBack(g, w, h) {
  drawThumb(g, w, h, 1, true);
  g.fillStyle = 'rgba(10,12,18,0.72)'; rr(g, w * 0.1, h * 0.3, w * 0.8, h * 0.4, 18); g.fill();
  txt(g, 'DRAFT', w / 2, h * 0.5, fit(g, 'DRAFT', h * 0.28, w * 0.7), '#c9ced8');
  g.lineWidth = 12; g.strokeStyle = '#8a909c'; rr(g, 6, 6, w - 12, h - 12, 18); g.stroke();
}
function drawCounter(g, w, h, n, col) {
  g.fillStyle = 'rgba(8,12,22,0.9)'; rr(g, 8, 8, w - 16, h - 16, 40); g.fill();
  g.lineWidth = 10; g.strokeStyle = col; rr(g, 14, 14, w - 28, h - 28, 34); g.stroke();
  txt(g, 'CHANNEL LIFE', w / 2, h * 0.27, h * 0.15, '#b8c4da');
  txt(g, `${n} YEARS`, w / 2, h * 0.63, fit(g, `${n} YEARS`, h * 0.36, w * 0.84), '#ffffff');
}
function drawIcon(g, cx, cy, s) {
  const gr = g.createLinearGradient(cx - s, cy - s, cx + s, cy + s); gr.addColorStop(0, '#1fe0b4'); gr.addColorStop(1, '#5a3cff');
  g.fillStyle = gr; rr(g, cx - s, cy - s, s * 2, s * 2, s * 0.45); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx - s * 0.32, cy - s * 0.48); g.lineTo(cx + s * 0.52, cy); g.lineTo(cx - s * 0.32, cy + s * 0.48); g.closePath(); g.fill();
  g.strokeStyle = '#10141f'; g.lineWidth = s * 0.14; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - s * 0.62, cy + s * 0.5); g.lineTo(cx + s * 0.62, cy - s * 0.5); g.stroke();
}
function drawPhone(g, w, h, kind) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1a22'); gr.addColorStop(1, '#05080e'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  if (kind === 'idle') { txt(g, '2:13', w / 2, h * 0.22, w * 0.24, '#d8e6f0'); txt(g, 'AM', w / 2, h * 0.31, w * 0.09, '#8aa0b0'); return; }
  if (kind === 'notif') {
    txt(g, '2:14', w / 2, h * 0.14, w * 0.16, '#8aa0b0');
    g.fillStyle = 'rgba(40,60,70,0.95)'; rr(g, w * 0.05, h * 0.25, w * 0.9, h * 0.3, 26); g.fill(); g.lineWidth = 6; g.strokeStyle = GRN; g.stroke();
    g.fillStyle = '#26303a'; g.beginPath(); g.arc(w * 0.2, h * 0.33, w * 0.09, 0, 7); g.fill(); txt(g, '?', w * 0.2, h * 0.335, w * 0.12, GRN);
    txt(g, 'UNKNOWN', w * 0.34, h * 0.33, w * 0.11, '#ffffff', { align: 'left' });
    txt(g, 'sent you', w * 0.5, h * 0.42, w * 0.1, '#cfe8e0', { weight: 700 });
    txt(g, 'an app', w * 0.5, h * 0.49, w * 0.1, '#cfe8e0', { weight: 700 });
    return;
  }
  if (kind === 'icon') {
    drawIcon(g, w / 2, h * 0.4, w * 0.26);
    txt(g, 'ShifuCut', w / 2, h * 0.64, fit(g, 'ShifuCut', w * 0.15, w * 0.86), '#ffffff');
    return;
  }
  // msg
  g.fillStyle = '#101c24'; g.fillRect(0, 0, w, h * 0.14); drawIcon(g, w * 0.15, h * 0.07, w * 0.06); txt(g, 'ShifuCut', w * 0.26, h * 0.07, w * 0.09, '#ffffff', { align: 'left' });
  g.fillStyle = '#1e3a34'; rr(g, w * 0.06, h * 0.2, w * 0.86, h * 0.26, 30); g.fill(); g.lineWidth = 5; g.strokeStyle = GRN; g.stroke();
  ['Want to see', 'who sent', 'you this?'].forEach((s, i) => txt(g, s, w * 0.49, h * (0.26 + i * 0.07), w * 0.1, '#ffffff'));
  g.fillStyle = '#1fbf6a'; rr(g, w * 0.08, h * 0.62, w * 0.38, h * 0.09, 24); g.fill(); txt(g, 'YES', w * 0.27, h * 0.665, w * 0.09, '#ffffff');
  g.fillStyle = '#d42a3c'; rr(g, w * 0.54, h * 0.62, w * 0.38, h * 0.09, 24); g.fill(); txt(g, 'DELETE', w * 0.73, h * 0.665, w * 0.075, '#ffffff');
}

// ---------------------------------------------------------------- SET: the life meter (dark void) + choice area at x = 40
const X0 = 40;
function meter() {
  const set = new Set3D({
    background: '#05070f', fog: { color: '#0a1020', density: 0.028 },
    grade: { vignette: 0.42, vignetteColor: '#020308', saturation: 1.08, contrast: 1.05 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#f2f6ff',
  });
  const floor = world.quad({ size: [140, 80], at: [20, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#0b1120') }); floor.receiveShadow = true; set.add(floor);
  // tube
  set.add(new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.6, 0.35, 40), toon('#1a2234')).translateY(0.17));
  set.add(new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.3, 40), toon('#1a2234')).translateY(7.45));
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 7.0, 40, 1, true), new THREE.MeshBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }));
  glass.position.y = 3.85; set.add(glass);
  for (const y of [0.4, 2.7, 5.0, 7.3]) { const r = new THREE.Mesh(new THREE.TorusGeometry(1.17, 0.05, 8, 40), toon('#2a3448')); r.rotation.x = Math.PI / 2; r.position.y = y; set.add(r); }
  const liqGeo = new THREE.CylinderGeometry(1.05, 1.05, 1, 36); liqGeo.translate(0, 0.5, 0);
  const liquid = new THREE.Mesh(liqGeo, world.glow({ color: TEAL, intensity: 0.85, transparent: true, opacity: 0.92 })); liquid.position.y = 0.35; set.add(liquid);
  const surf = new THREE.Mesh(new THREE.CircleGeometry(1.05, 36), world.glow({ color: '#ffffff', intensity: 0.95 })); surf.rotation.x = -Math.PI / 2; set.add(surf);
  const bubbles = P.embers({ center: [0, 0.6, 0], size: [1.6, 0.2, 1.6], count: 50, rise: 1.6, life: 2.4, color: '#dffff4', intensity: 1.4, mote: 0.08, seed: 5 }); set.add(bubbles);
  const floorRing = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.04, 6, 60), neon(TEAL, 0.9)); floorRing.rotation.x = Math.PI / 2; floorRing.position.y = 0.03; set.add(floorRing);
  set.add(P.lightCone({ at: [0, 12, 0], dir: [0, -1, 0], length: 12, radius: 3, color: '#8fd8ff', opacity: 0.12, intensity: 1 }));
  // counter signs above the tube
  const CNT = [0, 8.55, 0.2];
  const counters = {}; [[12, TEAL], [13, TEAL], [11, RED], [41, GOLD]].forEach(([n, c]) => { const q = sign(2.8, 1.25, (g, w, h) => drawCounter(g, w, h, n, c), { px: 240, at: CNT, order: 4 }); q.visible = false; set.add(q); counters[n] = q; });
  const plus = pill(1.8, 0.62, '+1 YEAR', { at: [0.35, 9.75, 0.3], bg: '#0f6a50', fg: '#ffffff', rim: TEAL, order: 6 }); set.add(plus);
  const minus = pill(2.1, 0.66, '-2 YEARS', { at: [0.25, 9.8, 0.3], bg: '#8a1424', fg: '#ffffff', rim: RED, order: 6 }); set.add(minus);
  // hook card
  const hookCard = sign(2.0, 1.25, (g, w, h) => { drawCardFront(g, w, h, 0); g.fillStyle = 'rgba(10,12,20,0.8)'; rr(g, w * 0.06, h * 0.06, w * 0.5, h * 0.2, 14); g.fill(); txt(g, 'NEW VIDEO', w * 0.31, h * 0.16, h * 0.11, '#ffffff'); }, { px: 220, order: 5 });
  set.add(hookCard);
  set.add(fx.burst({ at: [0, 7.6, 0], t0: T.adds - 0.04, count: 60, speed: 3.2, gravity: 3, life: 0.9, color: '#c8fff0', mote: 0.05, intensity: 2.2, dir: [0, 1, 0], cone: 1.1, seed: 3 }));
  set.add(fx.burst({ at: [0, 9.2, 0.6], t0: T.two, count: 40, speed: 2.4, gravity: 4, life: 0.8, color: '#ffb0b8', mote: 0.04, intensity: 2.0, dir: [0, 0.3, 1], cone: 1.1, seed: 4 }));
  // ring of 40 cards (posted <-> draft)
  const fronts = [0, 1, 2, 3, 4, 5].map((s) => world.flat({ map: world.drawnTexture(300, 210, (g, w, h) => drawCardFront(g, w, h, s)), transparent: true, side: THREE.FrontSide }));
  const backMat = world.flat({ map: world.drawnTexture(300, 210, drawCardBack), transparent: true });
  const geo = new THREE.PlaneGeometry(1.15, 0.8);
  const cr = mulberry32(17);
  const cards = Array.from({ length: 40 }, (_, i) => {
    const g = new THREE.Group();
    const f = new THREE.Mesh(geo, fronts[i % 6]); f.position.z = 0.006; g.add(f);
    const b = new THREE.Mesh(geo, backMat); b.rotation.y = Math.PI; b.position.z = -0.006; g.add(b);
    set.add(g);
    return { g, ring: Math.floor(i / 10), k: i % 10, drop: cr(), spin: cr() * 6.28, fx: (cr() - 0.5) * 3, fz: (cr() - 0.5) * 3 };
  });
  set.add(P.confetti({ at: [0, 8, 0.5], t0: T.life2 - 0.05, count: 200, speed: 6, gravity: 3, life: 2.0, colors: [GOLD, TEAL, '#ffffff', PINK, CYAN], seed: 9 }));
  set.add(fx.burst({ at: [0, 7.6, 0], t0: 36.75, count: 90, speed: 3.5, gravity: 2, life: 1.4, color: '#fff0c0', mote: 0.05, intensity: 2.0, dir: [0, 1, 0], cone: 1.0, seed: 8 }));
  set.add(fx.dust({ center: [0, 4, 0], size: [10, 8, 8], count: 70, color: '#bfe8ff', mote: 0.03, intensity: 0.9 }));

  // ---- choice area (x = X0): floating phone with the message, cards A / B
  const ph = new THREE.Group(); ph.position.set(X0, 5.2, 0); set.add(ph);
  ph.add(world.box({ size: [2.3, 4.3, 0.18], at: [0, 0, -0.1], color: '#0a0d14' }));
  ph.add(neonFrame(2.5, 4.5, { color: GRN, at: [0, 0, -0.22], intensity: 0.6 }));
  const scr = sign(2.1, 4.1, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1a22'); gr.addColorStop(1, '#05080e'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#101c24'; g.fillRect(0, 0, w, h * 0.14); drawIcon(g, w * 0.15, h * 0.07, w * 0.06); txt(g, 'ShifuCut', w * 0.26, h * 0.07, w * 0.09, '#ffffff', { align: 'left' }); }, { px: 220, at: [0, 0, 0.0], order: 2 });
  ph.add(scr);
  const dots = sign(0.9, 0.42, (g, w, h) => { g.fillStyle = '#1e3a34'; rr(g, 4, 4, w - 8, h - 8, h * 0.4); g.fill(); g.fillStyle = '#cfe8e0'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w * (0.3 + i * 0.2), h / 2, h * 0.11, 0, 7); g.fill(); } }, { px: 240, at: [-0.4, 0.95, 0.03], order: 3 });
  ph.add(dots);
  const msg = sign(1.95, 1.2, (g, w, h) => { g.fillStyle = '#1e3a34'; rr(g, 6, 6, w - 12, h - 12, 36); g.fill(); g.lineWidth = 8; g.strokeStyle = GRN; g.stroke(); ['Want to see', 'who sent', 'you this?'].forEach((s, i) => txt(g, s, w / 2, h * (0.24 + i * 0.26), h * 0.19, '#ffffff')); }, { px: 260, at: [0, 0.75, 0.03], order: 3 });
  ph.add(msg);
  const yesB = pill(0.9, 0.42, 'YES', { at: [-0.5, -0.85, 0.04], bg: '#1fbf6a', fg: '#ffffff', rim: '#0a3a22', order: 4 }); ph.add(yesB);
  const delB = pill(0.9, 0.42, 'DELETE', { at: [0.5, -0.85, 0.04], bg: '#d42a3c', fg: '#ffffff', rim: '#4a0a12', order: 4 }); ph.add(delB);
  const finger = new THREE.Group(); ph.add(finger);
  finger.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.7, 6, 12), toon('#f3e6dc'))); finger.children[0].rotation.x = 0.5;
  P.ink(finger, 0.02);
  const choice = (L, label, x, bg) => sign(2.15, 2.6, (g, w, h) => {
    g.fillStyle = 'rgba(8,12,20,0.94)'; rr(g, 8, 8, w - 16, h - 16, 44); g.fill(); g.lineWidth = 14; g.strokeStyle = bg; g.stroke();
    g.fillStyle = bg; g.beginPath(); g.arc(w / 2, h * 0.36, h * 0.2, 0, 7); g.fill();
    txt(g, L, w / 2, h * 0.37, h * 0.28, '#ffffff');
    label.forEach((s, i) => txt(g, s, w / 2, h * (0.7 + i * 0.13), fit(g, s, h * 0.1, w * 0.84), '#ffffff'));
  }, { px: 230, at: [X0 + x, 5.6, 0.4], order: 5 });
  const cardA = choice('A', ['SHE TAPS', 'YES'], -2.85, '#1fbf6a'); set.add(cardA);
  const cardB = choice('B', ['SHE DELETES', 'THE APP'], 2.85, '#d42a3c'); set.add(cardB);
  const cmt = pill(3.8, 0.78, 'COMMENT A OR B', { at: [X0, 9.75, 0.5], bg: '#10141f', fg: '#ffffff', rim: GRN, order: 6 }); set.add(cmt);
  const part2 = pill(4.4, 0.7, 'TOP ANSWER = PART 2', { at: [X0, 10.6, 0.5], bg: '#1e3a34', fg: '#ffffff', rim: '#cfe8e0', order: 6 }); set.add(part2);
  set.add(fx.burst({ at: [X0 - 2.85, 5.6, 0.8], t0: T.A, count: 40, speed: 2.6, gravity: 3, life: 0.8, color: '#b8ffd8', mote: 0.04, intensity: 2.0, dir: [0, 0.2, 1], cone: 1.2, seed: 11 }));
  set.add(fx.burst({ at: [X0 + 2.85, 5.6, 0.8], t0: T.B, count: 40, speed: 2.6, gravity: 3, life: 0.8, color: '#ffc0c8', mote: 0.04, intensity: 2.0, dir: [0, 0.2, 1], cone: 1.2, seed: 12 }));
  set.add(P.embers({ center: [X0, 1.0, 0], size: [9, 0.5, 5], count: 60, rise: 1.3, life: 3.0, color: '#7dffc0', intensity: 1.2, mote: 0.05, seed: 21 }));
  set.add(P.lightCone({ at: [X0, 12, 0.5], dir: [0, -1, 0], length: 12, radius: 3.5, color: '#9fffd0', opacity: 0.1, intensity: 1 }));

  const amb = world.ambient({ sky: '#8aa8d8', ground: '#141c30', intensity: 0.55 }); set.add(amb);
  const key = world.sun({ from: [5, 12, 8], to: [0, 2, 0], color: '#cfe0ff', intensity: 0.35, area: 14, mapSize: 1024 }); set.add(key);
  const tubeLight = new THREE.PointLight(TEAL, 6, 9, 1.5); tubeLight.position.set(0, 3, 1.8); set.add(tubeLight);

  const CA = new THREE.Color(), CB = new THREE.Color();
  set.onUpdate((t) => {
    const d = danger(t), a = alive(t), e = eerie(t);
    set.scene.background.set('#05070f').lerp(CA.set('#1a0408'), d).lerp(CA.set('#140c04'), a * 0.8).lerp(CA.set('#03100c'), e);
    set.scene.fog.color.set('#0a1020').lerp(CA.set('#2a0610'), d).lerp(CA.set('#2a1a08'), a * 0.8).lerp(CA.set('#06201a'), e);
    amb.color.set('#8aa8d8').lerp(CA.set('#ff7080'), d).lerp(CA.set('#ffd89a'), a).lerp(CA.set('#8affd0'), e);
    floorRing.material.color.copy(lifeColor(life(t), CB)).multiplyScalar(0.9);
    // liquid
    const f = life(t), H = 6.9 * f;
    liquid.scale.y = Math.max(0.01, H); lifeColor(f, CB); liquid.material.color.copy(CB).multiplyScalar(0.8); tubeLight.color.copy(CB);
    surf.position.y = 0.36 + H + Math.sin(t * 3) * 0.02; surf.material.color.copy(CB).lerp(CA.set('#ffffff'), 0.35).multiplyScalar(0.95);
    bubbles.object.visible = f > 0.12; bubbles.object.scale.y = Math.max(0.1, f);
    // counters (clean swaps on the spoken word, with a scale pop)
    const n = t < T.year ? 12 : t < T.two ? 13 : t < T.life2 ? 11 : 41;
    const t0 = n === 13 ? T.year : n === 11 ? T.two : n === 41 ? T.life2 : -1;
    for (const k in counters) { const q = counters[k]; q.visible = +k === n && t < 39.5; if (q.visible) q.scale.setScalar(t0 > 0 ? 1 + 0.22 * (1 - E.outCubic(seg(t, t0, t0 + 0.35))) : 1); }
    setS(plus, t > T.year - 0.05 && t < 4.0 ? pop(t, T.year - 0.05, 0.3) : 0); plus.position.y = 9.75 + bob(t, 0.04, 0.8);
    setS(minus, t > T.two - 0.05 && t < 10.5 ? pop(t, T.two - 0.05, 0.3) : 0); minus.rotation.z = t > T.two ? Math.sin((t - T.two) * 20) * 0.06 * Math.exp(-(t - T.two) * 3) : 0;
    // hook card: flies from near the lens into the top of the tube, gone at "adds"
    const hu = seg(t, -0.1, T.adds - 0.05);
    hookCard.visible = t < T.adds - 0.02;
    if (hookCard.visible) { const u = E.inOutSine(hu); hookCard.position.set(lerp(1.4, 0, u), lerp(3.2, 9.0, u) - Math.max(0, u - 0.8) * 9, lerp(5.5, 0, u)); hookCard.rotation.set(-0.15 - u * 0.5, -0.4 + u * 0.4, Math.sin(u * 3) * 0.2); hookCard.scale.setScalar(1 - Math.max(0, u - 0.82) * 4); }
    // ring of cards
    const show1 = t > 3.85 && t < 10.5, show2 = t > 33.9 && t < 38.0;
    cards.forEach((c, i) => {
      const { g, ring, k } = c;
      g.visible = show1 || show2; if (!g.visible) return;
      const R = 3.1, ang = (k / 10) * Math.PI * 2 + ring * 0.31 + t * 0.22, y0 = 3.0 + ring * 1.2;
      let x = Math.sin(ang) * R, z = Math.cos(ang) * R, y = y0, rx = 0, ry = ang, rz = 0, s = 1;
      if (show1) {
        s = E.outBack(seg(t, 3.9 + i * 0.012, 4.2 + i * 0.012), 2);
        const fl = E.inOutCubic(seg(t, T.catch + 0.05 + i * 0.012, T.catch + 0.3 + i * 0.012)); ry += fl * Math.PI; g.children[0].visible = fl < 0.5; g.children[1].visible = fl >= 0.5;
        const td = 7.1 + c.drop * 2.2;
        if (t > td) { const q = t - td; const yy = y0 - 4.9 * q * q; if (yy > 0.06) { y = yy; rx = q * 4 + c.spin; rz = q * 3; } else { y = 0.04 + i * 0.0015; rx = -Math.PI / 2; rz = c.spin; x += c.fx * 0.3; z += c.fz * 0.3; } }
      } else {
        // rise from the floor, grey side out; flip to colour in a wave on "became"; spiral into the tube
        const ru = E.outBack(seg(t, 34.0 + i * 0.012, 34.55 + i * 0.012), 1.4);
        const fx0 = Math.sin(ang) * R + c.fx * 0.3, fz0 = Math.cos(ang) * R + c.fz * 0.3;
        x = lerp(fx0, x, ru); z = lerp(fz0, z, ru); y = lerp(0.05, y0, ru); rx = lerp(-Math.PI / 2, 0, ru);
        const fl = E.inOutCubic(seg(t, T.became + i * 0.02, T.became + 0.3 + i * 0.02)); ry += (1 - fl) * Math.PI; g.children[0].visible = fl >= 0.5; g.children[1].visible = fl < 0.5;
        const su = E.inCubic(seg(t, 36.55 + i * 0.022, 37.15 + i * 0.022));
        if (su > 0) { const rr2 = R * (1 - su); const a2 = ang + su * 3; x = Math.sin(a2) * rr2; z = Math.cos(a2) * rr2; y = lerp(y0, 7.9, su); s = 1 - su * 0.9; if (su >= 1) s = 0; }
      }
      g.position.set(x, y, z); g.rotation.set(0, 0, 0); g.rotateY(ry); g.rotateX(rx); g.rotateZ(rz); setS(g, s);
    });
    // choice area
    setS(dots, t > 40.8 && t < T.want ? 1 : 0);
    setS(msg, t > T.want - 0.05 ? pop(t, T.want - 0.05, 0.35) : 0);
    setS(yesB, t > T.this ? pop(t, T.this, 0.3) : 0); setS(delB, t > T.this + 0.12 ? pop(t, T.this + 0.12, 0.3) : 0);
    // finger: hovers between the buttons, dips toward YES on "taps", toward DELETE on "deletes"
    const fA = E.inOutCubic(seg(t, T.taps - 0.3, T.taps)) * (1 - E.inOutCubic(seg(t, 45.1, 45.5)));
    const fB = E.inOutCubic(seg(t, T.deletes - 0.3, T.deletes)) * (1 - E.inOutCubic(seg(t, 47.4, 47.8)));
    finger.visible = t > 43.0 && t < T.comment - 0.2;
    finger.position.set(-0.5 * fA + 0.5 * fB + 0.6 * (1 - fA - fB), -1.45 - 0.3 * (1 - fA - fB), 0.45 - (fA + fB) * 0.2 + bob(t, 0.03, 1.2));
    const yp = t > T.yes && t < 45.1 ? 0.9 : 1, dp = t > T.app3 && t < 47.6 ? 0.9 : 1;
    if (t > T.this + 0.4) { yesB.scale.setScalar(yp); delB.scale.setScalar(dp); }
    // end layout: the phone steps back, the two cards slide together under the comment prompt
    const eu = E.inOutCubic(seg(t, T.comment - 0.25, T.comment + 0.2));
    setS(cardA, t > T.A - 0.05 ? pop(t, T.A - 0.05, 0.35) : 0); cardA.rotation.z = 0.05 + bob(t, 0.02, 0.5);
    setS(cardB, t > T.B - 0.05 ? pop(t, T.B - 0.05, 0.35) : 0); cardB.rotation.z = -0.05 + bob(t, 0.02, 0.5, 0.3);
    cardA.position.set(X0 + lerp(-2.85, -1.2, eu), lerp(5.6, 7.5, eu), 0.4 + eu * 0.6); cardB.position.set(X0 + lerp(2.85, 1.2, eu), lerp(5.6, 7.5, eu), 0.4 + eu * 0.6);
    setS(cmt, t > T.comment - 0.05 ? pop(t, T.comment - 0.05, 0.3) : 0);
    setS(part2, t > T.decides - 0.1 ? pop(t, T.decides - 0.1, 0.3) : 0);
    ph.position.set(X0, 5.2 + bob(t, 0.05, 0.4) - eu * 1.0, -eu * 3.0); ph.rotation.y = Math.sin(t * 0.5) * 0.06; setS(ph, 1 - eu);
  });
  return set;
}

// ---------------------------------------------------------------- SET: Maya's room at night
function room() {
  const set = new Set3D({
    background: '#06080f', fog: { color: '#0a0e1a', density: 0.03 },
    grade: { vignette: 0.42, vignetteColor: '#020308', saturation: 1.06, contrast: 1.05 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#f4f6ff',
  });
  set.add(world.room({ w: 6, h: 3.4, d: 6, wall: { map: world.paintedTexture({ base: '#344068', count: 240, seed: 12 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#2a2224', planks: 5 }), tile: 2.2 }, ceiling: { color: '#141826' }, open: ['front'] }));
  // window (left wall) with moon
  set.add(sign(1.6, 1.15, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#050816'); gr.addColorStop(1, '#1a1e3a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e8eaff'; g.beginPath(); g.arc(w * 0.72, h * 0.25, h * 0.1, 0, 7); g.fill();
    const r = mulberry32(8); for (let i = 0; i < 10; i++) { const bw = w * 0.1, bh = h * (0.2 + r() * 0.35), x = i * w * 0.1; g.fillStyle = '#0c0e1c'; g.fillRect(x, h - bh, bw - 4, bh); }
    g.lineWidth = 16; g.strokeStyle = '#2a2a36'; g.strokeRect(0, 0, w, h); g.fillStyle = '#2a2a36'; g.fillRect(w / 2 - 6, 0, 12, h);
  }, { px: 220, at: [-2.93, 1.95, 0.4], rot: [0, Math.PI / 2, 0], glowI: 0.5 }));
  // posters (back wall)
  set.add(sign(0.9, 1.2, (g, w, h) => { drawThumb(g, w, h, 2, false); g.fillStyle = 'rgba(10,12,20,0.7)'; g.fillRect(0, h * 0.75, w, h * 0.25); txt(g, 'POST', w / 2, h * 0.875, h * 0.12, '#ffffff'); }, { px: 220, at: [-1.4, 2.0, -2.92], order: 1 }));
  // wall life meter (behind Maya, right)
  const WM = [1.25, 1.95, -2.92];
  set.add(sign(0.7, 2.0, (g, w, h) => { g.fillStyle = 'rgba(8,12,22,0.95)'; rr(g, 6, 6, w - 12, h - 12, 30); g.fill(); g.lineWidth = 10; g.strokeStyle = '#3a4660'; g.stroke(); g.fillStyle = '#0a0e16'; rr(g, w * 0.25, h * 0.08, w * 0.5, h * 0.84, 20); g.fill(); }, { px: 220, at: WM, order: 1 }));
  const wFillGeo = new THREE.PlaneGeometry(0.32, 1.6); wFillGeo.translate(0, 0.8, 0);
  const wFill = new THREE.Mesh(wFillGeo, world.glow({ color: TEAL, intensity: 0.85 })); wFill.position.set(WM[0], WM[1] - 0.8, WM[2] + 0.02); wFill.renderOrder = 2; set.add(wFill);
  const wLab = {}; [[11, TEAL], [4, RED], [1, RED], [41, GOLD]].forEach(([n, c]) => { const q = sign(1.0, 0.45, (g, w, h) => drawCounter(g, w, h, n, c), { px: 300, at: [WM[0], WM[1] + 1.28, WM[2] + 0.03], order: 3 }); q.visible = false; set.add(q); wLab[n] = q; });
  const wHalo = halo(TEAL, 1.0, 0.25, [WM[0], WM[1], WM[2] + 0.1]); set.add(wHalo);
  const dyingPill = pill(1.1, 0.34, 'DYING', { at: [WM[0] - 0.05, WM[1] + 0.62, WM[2] + 0.06], bg: '#8a1424', fg: '#ffffff', rim: RED, order: 5 }); set.add(dyingPill);
  // desk, monitor (faces Maya), lamp, phone
  set.add(world.box({ size: [2.0, 0.06, 0.8], at: [-0.1, 0.74, 1.0], color: '#241e26' }));
  for (const x of [-1.0, 0.8]) set.add(world.box({ size: [0.06, 0.72, 0.6], at: [x, 0.36, 1.0], color: '#141016' }));
  const MON = new THREE.Group(); MON.position.set(-0.45, 1.27, 1.18); MON.rotation.y = Math.PI; set.add(MON);
  MON.add(world.box({ size: [1.15, 0.7, 0.05], at: [0, 0, 0.02], color: '#0c0a0e' }));
  MON.add(world.box({ size: [0.08, 0.5, 0.08], at: [0, -0.5, 0.08], color: '#0c0a0e' }));
  const drawDrafts = (posted) => (g, w, h) => {
    g.fillStyle = '#0e121c'; g.fillRect(0, 0, w, h);
    g.fillStyle = posted ? '#1a5a3a' : '#2a2f3c'; g.fillRect(0, 0, w, h * 0.17);
    txt(g, posted ? 'POSTED (40)' : 'DRAFTS (40)', w / 2, h * 0.09, h * 0.11, '#ffffff');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) {
      const x = w * 0.03 + c * w * 0.097, y = h * 0.21 + r * h * 0.195, bw = w * 0.085, bh = h * 0.16;
      g.save(); g.translate(x, y); drawThumb(g, bw, bh * 0.75, (r * 10 + c) % 6, !posted); g.restore();
      g.fillStyle = '#3a3f4c'; g.fillRect(x, y + bh * 0.82, bw, bh * 0.12); g.fillStyle = posted ? GRN : '#d4a02a'; g.fillRect(x, y + bh * 0.82, bw * (posted ? 1 : 0.3 + ((r * 7 + c * 3) % 5) * 0.08), bh * 0.12);
    }
  };
  const scrD = sign(1.06, 0.62, drawDrafts(false), { px: 420, at: [0, 0, 0.048], glowI: 0.75, order: 1 }); MON.add(scrD);
  const scrP = sign(1.06, 0.62, drawDrafts(true), { px: 420, at: [0, 0, 0.048], glowI: 0.75, order: 1 }); MON.add(scrP);
  const monGlow = halo('#8fb8ff', 1.2, 0.2, [-0.45, 1.27, 1.05]); set.add(monGlow);
  const PH = new THREE.Group(); PH.position.set(0.5, 0.78, 0.82); PH.rotation.set(-Math.PI / 2, 0, 0.25); set.add(PH);
  PH.add(world.box({ size: [0.26, 0.48, 0.025], at: [0, 0, -0.012], color: '#0c0c10', shadow: false }));
  const phs = {}; ['idle', 'notif', 'icon', 'msg'].forEach((k) => { const q = sign(0.23, 0.44, (g, w, h) => drawPhone(g, w, h, k), { px: 1000, at: [0, 0, 0.004], glowI: 0.8, order: 2 }); q.visible = false; PH.add(q); phs[k] = q; });
  const phHalo = halo(GRN, 0.8, 0.45, [0.5, 0.82, 0.82]); set.add(phHalo);
  const phLight = new THREE.PointLight(GRN, 0, 4, 1.5); phLight.position.set(0.5, 1.2, 0.7); set.add(phLight);
  set.add(fx.burst({ at: [0.5, 0.85, 0.82], t0: T.sent, count: 30, speed: 1.4, gravity: 1.5, life: 0.8, color: '#b8ffd8', mote: 0.02, intensity: 1.6, dir: [0, 1, 0], cone: 1, seed: 7 }));
  set.add(fx.burst({ at: [0.5, 0.85, 0.82], t0: T.shifu, count: 40, speed: 1.6, gravity: 1, life: 0.8, color: '#c8fff0', mote: 0.02, intensity: 1.8, dir: [0, 1, 0], cone: 1, seed: 8 }));
  const lamp = new THREE.Group(); lamp.position.set(-0.95, 0.77, 1.15); set.add(lamp);
  lamp.add(world.box({ size: [0.03, 0.45, 0.03], at: [0, 0.22, 0], color: '#1a1a22' }));
  lamp.add(new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.16, 16, 1, true), toon('#d8a040', { side: THREE.DoubleSide })).translateY(0.5));
  // chair
  const chair = new THREE.Group(); chair.position.set(0, 0, -0.12); set.add(chair);
  chair.add(world.box({ size: [0.62, 0.1, 0.58], at: [0, 0.37, 0], color: '#18141c' }));
  chair.add(world.box({ size: [0.6, 0.95, 0.12], at: [0, 0.9, -0.32], color: '#18141c' }));
  chair.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), toon('#18141c')).translateY(0.17));
  set.add(fx.dust({ center: [0, 1.8, -0.6], size: [5, 2.4, 4], count: 45, color: '#d0d8ff', mote: 0.018, intensity: 0.8 }));
  set.add(P.confetti({ at: [0.3, 2.6, 0.4], t0: 39.15, count: 70, speed: 2.5, gravity: 2.5, life: 1.3, colors: [GOLD, TEAL, '#ffffff', PINK], size: 0.04, seed: 5 }));
  // lights
  const amb = world.ambient({ sky: '#a0acd8', ground: '#22223a', intensity: 0.6 }); set.add(amb);
  set.add(world.spot({ from: [-0.45, 1.35, 1.3], to: [0, 1.2, 0], color: '#a8c8ff', intensity: 0.3, angle: 55, penumbra: 0.7, mapSize: 1024 }));
  const warm = new THREE.PointLight('#ffb060', 3, 6, 1.5); warm.position.set(-0.95, 1.4, 1.0); set.add(warm);
  const redPt = new THREE.PointLight(RED, 0, 6, 1.5); redPt.position.set(1.2, 2.0, -2.2); set.add(redPt);
  const CA = new THREE.Color();
  set.onUpdate((t) => {
    const f = life(t), dy = t < 30 ? seg(t, 14.4, 16.4) * (1 - seg(t, 17.2, 17.6)) : 0;
    const green = (t > 17.3 && t < 21.5 ? seg(t, T.sent - 0.1, T.sent + 0.3) : 0) + eerie(t);
    const al = t > 30 ? 1 - seg(t, 40.0, 40.6) : 0;
    set.scene.background.set('#06080f').lerp(CA.set('#03100c'), clamp01(green) * 0.8);
    amb.color.set('#a0acd8').lerp(CA.set('#ff8090'), dy * 0.6).lerp(CA.set('#8affd0'), clamp01(green) * 0.6).lerp(CA.set('#ffe0b0'), al * 0.6);
    redPt.intensity = dy * (4 + 2 * Math.sin(t * 6));
    warm.intensity = 2.5 + al * 2.5;
    phLight.intensity = clamp01(green) * 5;
    wFill.scale.y = Math.max(0.01, f); lifeColor(f, CA); wFill.material.color.copy(CA).multiplyScalar(0.8); wHalo.material.color.copy(CA).multiplyScalar(0.25);
    const n = t < T.dying ? 11 : t < T.fast ? 4 : t < 30 ? 1 : 41;
    const n0 = n === 4 ? T.dying : n === 1 ? T.fast : -1;
    for (const k in wLab) { const q = wLab[k]; q.visible = +k === n; if (q.visible) q.scale.setScalar(n0 > 0 ? 1 + 0.25 * (1 - E.outCubic(seg(t, n0, n0 + 0.3))) : 1); }
    setS(dyingPill, t > T.dying - 0.05 && t < 30 ? pop(t, T.dying - 0.05, 0.3) : 0);
    scrD.visible = t < 30; scrP.visible = !scrD.visible;
    // phone screens: idle -> notification (on "sent") -> app icon (on "ShifuCut"); later the message
    const k = t < T.sent - 0.05 ? 'idle' : t < T.shifu - 0.05 ? 'notif' : t < 30 ? 'icon' : t < T.sent2 ? 'idle' : 'msg';
    for (const q in phs) phs[q].visible = q === k;
    const pk = k === 'notif' ? T.sent - 0.05 : k === 'icon' ? T.shifu - 0.05 : k === 'msg' ? T.sent2 : -1;
    if (pk > 0) phs[k].scale.setScalar(0.85 + 0.15 * E.outBack(seg(t, pk, pk + 0.3), 2));
    phHalo.visible = green > 0.05; phHalo.scale.setScalar(0.7);
    const buzz = (t > T.sent - 0.1 && t < T.sent + 0.6) || (t > T.sent2 - 0.05 && t < T.sent2 + 0.6);
    PH.position.x = 0.5 + (buzz ? Math.sin(t * 70) * 0.006 : 0);
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut (magic moment): the real app UI on a floating phone
// phone time: the app script runs on a virtual clock so each screen beat lands on its spoken word.
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
const APP = { cap: 30.45, ed2: 31.7 };
function phoneV(t) {
  if (t < 23.3) return t - 21.4; // home (v 0)
  if (t < APP.cap) return 10 + 4 * pw(t, [[23.3, 0], [29.3, 0.28], [T.cuts - 0.1, 0.3], [T.cuts + 0.7, 0.6]]); // editor: messy -> snip on "clean cuts"
  if (t < APP.ed2) return 20 + (t - APP.cap); // captions (on "captions")
  return 30 + 4 * pw(t, [[APP.ed2, 0.6], [T.pulled + 0.15, 0.6], [T.hook - 0.1, 0.78], [34.0, 1.0]]); // hook flies to the front
}
const mayaPreview = (g, x, y, w, h, t) => {
  A.creatorPreview(g, x, y, w, h, t, { skin: '#e8b48f', hair: '#2a1a14', shirt: '#6a4c9c', room: '#5a6a9c' });
};
const PW = 2.0, PC = [0, 3.6, -4];
function app() {
  const set = new Set3D({
    background: '#05090f', fog: { color: '#081420', density: 0.024 },
    grade: { vignette: 0.38, vignetteColor: '#02040a', saturation: 1.08 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#ffffff',
  });
  set.add(new THREE.GridHelper(220, 110, new THREE.Color(TEAL).multiplyScalar(0.5), new THREE.Color('#123a4a')));
  const moonRing = sign(24, 24, (g, w, h) => { g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, 7); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(w / 2, h / 2, w * 0.4, 0, 7); g.stroke(); }, { px: 30, at: [0, 9, -60], glowI: 0.5, color: '#8fffe0' });
  set.add(moonRing);
  // the app phone
  const ED = { title: 'Draft 31', hook: 'I ALMOST QUIT. THEN THIS', words: ['I', 'almost', 'quit', 'then', 'this'], cuts: 63, fillers: ['um', 'pause', 'uh', 'retake', 'retake', 'pause'], rawLength: 118, length: 38 };
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Maya', count: 40, title: 'Draft 31', preview: mayaPreview }, script: [
    { t: 0, screen: 'home', dur: 1.4 },
    { t: 10, screen: 'editor', dur: 4, opts: ED },
    { t: 20, screen: 'captions', dur: 1.2, opts: { words: ['I', 'almost', 'quit', 'then', 'this'] } },
    { t: 30, screen: 'editor', dur: 4, opts: ED },
  ] });
  set.add(ph.group);
  // raw footage strip feeding into the phone (import beat only)
  const stripTex = world.drawnTexture(512, 160, (g, w, h) => { g.fillStyle = '#10131a'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8eef4'; for (let i = 0; i < 8; i++) { g.fillRect(i * 64 + 14, 8, 30, 14); g.fillRect(i * 64 + 14, h - 22, 30, 14); } for (let i = 0; i < 2; i++) { g.save(); g.translate(i * 256 + 12, 32); drawThumb(g, 232, 96, i + 1, false); g.restore(); } }, { repeat: [10, 1] });
  const strip = world.quad({ size: [30, 1.4], at: [-15.6, PC[1] + 0.2, PC[2] - 0.4], material: world.flat({ map: stripTex }) }); set.add(strip);
  set.add(fx.burst({ at: [PC[0] - 1.0, PC[1] + 0.2, PC[2] + 0.2], t0: T.footage, count: 50, speed: 2.6, gravity: 2, life: 0.8, color: '#c8fff0', mote: 0.05, intensity: 1.8, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // 3D snip flourish: red filler chunks pop off the phone's timeline on "clean cuts"
  const chunkTex = {};
  const ctex = (lab) => chunkTex[lab] ??= world.drawnTexture(256, 150, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke();
    txt(g, lab, w / 2, h * 0.52, fit(g, lab, h * 0.42, w * 0.8), '#ffffff');
  });
  const TLY = PC[1] - PW * 2.08 * 0.27;
  const chunks = ['UM', 'PAUSE', 'UH', 'RETAKE', 'RETAKE', 'PAUSE'].map((lab, i) => {
    const m = world.quad({ size: [0.62, 0.36], at: [0, 0, 0], material: world.flat({ map: ctex(lab), transparent: true, depthWrite: false }) }); m.renderOrder = 6; set.add(m);
    const side = i % 2 ? 1 : -1; return { m, x0: -0.7 + i * 0.28, vx: side * (1.6 + (i % 3) * 0.5), vy: 1.6 + (i % 3) * 0.6, d: i * 0.05 };
  });
  set.add(fx.burst({ at: [0, TLY, PC[2] + 0.3], t0: T.cuts, count: 50, speed: 3, gravity: 5, life: 0.8, color: '#ffb0b8', mote: 0.05, intensity: 1.8, dir: [0, 0.4, 1], cone: 1.2, seed: 60 }));
  set.add(fx.burst({ at: [0, PC[1] - PW * 2.08 * 0.36, PC[2] + 0.3], t0: T.hook - 0.1, count: 50, speed: 2.6, gravity: 2.5, life: 0.9, color: '#ffe0a0', mote: 0.05, intensity: 1.8, dir: [0, 0.3, 1], cone: 1.2, seed: 22 }));
  set.add(fx.dust({ center: [0, 4, -3], size: [10, 6, 6], count: 50, color: '#bfe8ff', mote: 0.025, intensity: 0.8 }));
  set.add(world.ambient({ sky: '#bff0ff', ground: '#10202a', intensity: 0.7 }));
  set.add(world.sun({ from: [3, 8, 6], to: PC, color: '#e0f0ff', intensity: 0.4, area: 10, mapSize: 1024 }));

  set.onUpdate((t) => {
    ph.tick(phoneV(t));
    ph.group.position.set(PC[0], PC[1] + bob(t, 0.025, 0.5), PC[2]); ph.group.rotation.set(0, Math.sin(t * 0.4) * 0.03, 0);
    strip.visible = t < 23.2; stripTex.offset.x = -t * 1.2;
    strip.position.x = -15.6 + (1 - E.outCubic(seg(t, 21.4, 22.3))) * -16;
    moonRing.rotation.z = t * 0.05;
    chunks.forEach(({ m, x0, vx, vy, d }) => {
      const a = t - T.cuts - d; m.visible = a > 0 && a < 0.95; if (!m.visible) return;
      m.position.set(x0 + vx * a, TLY + vy * a - 3.5 * a * a, PC[2] + 0.2 + a * 2.2); m.rotation.z = vx * a * 0.6; setS(m, E.outBack(seg(a, 0, 0.15), 2) * clamp01(1.3 - a * 1.2));
    });
  });
  return set;
}

// ---------------------------------------------------------------- shots
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const SIT = (o) => ['sit', o];
const TYPE_A = SIT({ armL: [30, 50, 60, 70], armR: [35, 55, 70, 78], lean: 12, headNod: 10 });
const TYPE_B = SIT({ armL: [35, 55, 70, 78], armR: [30, 50, 60, 70], lean: 12, headNod: 8 });
const S_UP = SIT({ armL: [126, 4, 166, 2], armR: [126, 4, 166, 2], lean: -6 });
const S_LEAN = SIT({ armL: [30, 50, 60, 70], armR: [30, 50, 60, 70], lean: 18, headNod: 12 });
const S_SHOCK = SIT({ armL: [62, 10, 122, 12], armR: [62, 10, 122, 12], lean: -6 });

export default defineVideo({
  cast: {
    maya: { size: 0.5, body: { color: '#6a4c9c', pattern: 'plain', width: 0.64 }, hair: { style: 'long', color: '#2a1a14' }, expr: 'sad' },
  },
  sets: { meter, room, app },

  shots: [
    // ---- A. THE RULE: life meter
    cut({ id: 'hook', set: 'meter', start: 0,
      camera: [{ t: 0, pos: [2.4, 2.0, 9.2], look: [0.5, 4.6, 0], fov: 58, push: 0.12, arc: 3 }],
      update: P.camFx({ shake: 0.006, punch: [[T.adds, 0.1, 0.2]], hits: [T.adds], hitAmp: 0.05 }),
    }),
    cut({ id: 'counter', set: 'meter', start: 1.75,
      camera: [{ t: 1.7, pos: [-0.9, 8.4, 6.4], look: [0, 8.0, 0], fov: 54, push: 0.08, arc: 2 }],
      update: P.camFx({ punch: [[T.year, 0.12, 0.2], [T.life, 0.06, 0.18]] }),
    }),
    cut({ id: 'orbit', set: 'meter', start: 3.9,
      camera: [{ t: 3.85, pos: [0, 6.0, 11], look: [0, 5.5, 0], fov: 58, push: 0.06, arc: -9 }],
      update: P.camFx({ punch: [[T.great, 0.06, 0.18]] }),
    }),
    cut({ id: 'catch', set: 'meter', start: 5.55,
      camera: [{ t: 5.5, pos: [3.5, 11.5, 6.5], look: [0, 4.2, 0], fov: 56, push: 0.06, arc: 2 }],
      update: P.camFx({ dutch: (t) => -4 - 10 * E.outCubic(seg(t, T.catch, T.catch + 0.4)), hits: [T.catch], hitAmp: 0.1 }),
    }),
    cut({ id: 'fall', set: 'meter', start: 7.0,
      camera: [{ t: 6.95, pos: [-3.2, 0.7, 6.2], look: [0, 3.0, 0], fov: 60, push: 0.08, arc: 3 }],
      update: P.camFx({ shake: 0.006, hits: [T.dont], hitAmp: 0.04 }),
    }),
    cut({ id: 'minus', set: 'meter', start: 8.9,
      camera: [{ t: 8.85, pos: [0.9, 8.4, 6.4], look: [0, 8.0, 0], fov: 54, push: 0.1, arc: -2 }],
      update: P.camFx({ punch: [[T.two, 0.14, 0.2]], hits: [T.two], hitAmp: 0.06, dutch: 6 }),
    }),
    // ---- B. MAYA
    cut({ id: 'roomWide', set: 'room', start: 10.4,
      camera: [{ t: 10.35, pos: [0.9, 1.35, 2.4], look: [0.05, 1.12, 0], fov: 56, push: 0.08, arc: 2 }],
      update: P.camFx({ punch: [[T.maya, 0.08, 0.2]] }),
      actors: { maya: { at: [0, 0, 0], face: 0, track: [{ t: 10.3, pose: ['sit', { headNod: -8, lean: 6 }], expr: 'sad' }, ...P.loop({ t0: 10.5, t1: 12.3, poses: [TYPE_A, TYPE_B], every: 6, expr: 'sad' })] } },
    }),
    cut({ id: 'drafts', set: 'room', start: 12.2,
      camera: [{ t: 12.15, pos: [-0.2, 1.55, -0.35], look: [-0.45, 1.27, 1.18], fov: 54, push: 0.1, arc: -1.0 }],
      update: P.camFx({ punch: [[T.drafts, 0.12, 0.2]] }),
      actors: { maya: { at: [0, 0, 0], face: 0, track: [{ t: 12.1, pose: ['sit', { headNod: -6 }], expr: 'sad' }] } },
    }),
    cut({ id: 'wallMeter', set: 'room', start: 14.15,
      camera: [{ t: 14.1, pos: [0.85, 2.15, -0.15], look: [1.25, 2.3, -2.92], fov: 54, push: 0.1, arc: 1.2 }],
      update: P.camFx({ punch: [[T.dying, 0.12, 0.2]], hits: [T.dying], hitAmp: 0.04, dutch: (t) => 3 + (t - 14.15) * 2 }),
    }),
    cut({ id: 'slump', set: 'room', start: 15.95,
      camera: [{ t: 15.9, pos: [0.85, 1.32, 1.5], look: [0.05, 1.25, 0], fov: 44, push: 0.1, arc: -1.5 }],
      update: P.camFx({ punch: [[T.fast, 0.14, 0.2]], hits: [T.fast], hitAmp: 0.05 }),
      actors: { maya: { at: [0, 0, 0], face: 12, track: [{ t: 15.9, pose: ['sit', { headNod: -4 }], expr: 'worried' }, { t: T.fast, pose: ['sitSlump', { headNod: -10 }], expr: 'sad' }] } },
    }),
    cut({ id: 'phoneTop', set: 'room', start: 17.3,
      camera: [{ t: 17.25, pos: [0.42, 1.75, 1.1], look: [0.5, 0.78, 0.98], fov: 46, push: 0.08, arc: 3 }],
      update: P.camFx({ punch: [[T.sent, 0.12, 0.2]], hits: [T.sent], hitAmp: 0.03 }),
    }),
    cut({ id: 'mayaLook', set: 'room', start: 19.2,
      camera: [{ t: 19.15, pos: [1.1, 1.3, 1.7], look: [0.1, 1.2, 0.1], fov: 48, push: 0.1, arc: 2 }],
      update: P.camFx({ punch: [[T.app, 0.08, 0.18]] }),
      actors: { maya: { at: [0, 0, 0], face: 18, track: [{ t: 19.1, pose: S_LEAN, expr: 'suspicious' }] } },
    }),
    cut({ id: 'icon', set: 'room', start: 20.05,
      camera: [{ t: 20.0, pos: [0.5, 1.4, 1.05], look: [0.5, 0.78, 0.93], fov: 40, push: 0.12, arc: -3 }],
      update: P.camFx({ punch: [[T.shifu, 0.14, 0.2]] }),
    }),
    // ---- C. SHIFUCUT (magic moment): the real app on a floating phone, close and nearly face-on
    cut({ id: 'import', set: 'app', start: 21.4,
      camera: [{ t: 21.35, pos: [-2.6, 3.3, 5.2], look: [-0.9, 3.1, -4], fov: 54, push: 0.05, arc: 3 }],
      update: P.camFx({ punch: [[T.footage, 0.06, 0.2]] }),
    }),
    cut({ id: 'editor', set: 'app', start: 23.3,
      camera: [{ t: 23.25, pos: [-1.0, 2.57, 2.55], look: [0, 2.57, -4], fov: 50, push: 0.02, arc: 1.5 }],
      update: P.camFx({ punch: [[T.ums, 0.03, 0.16], [T.pauses, 0.03, 0.16]] }),
    }),
    cut({ id: 'retakes', set: 'app', start: 25.75,
      camera: [{ t: 25.7, pos: [1.1, 2.67, 2.6], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: -1.5 }],
      update: P.camFx({ punch: [[T.three, 0.03, 0.18]] }),
    }),
    cut({ id: 'clean', set: 'app', start: 28.2,
      camera: [{ t: 28.15, pos: [0.2, 2.52, 2.7], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: 1 }],
      update: P.camFx({ hits: [T.cuts], hitAmp: 0.04 }),
    }),
    cut({ id: 'captions', set: 'app', start: APP.cap,
      camera: [{ t: APP.cap - 0.05, pos: [-0.9, 2.62, 2.6], look: [0, 2.57, -4], fov: 50, push: 0.03, arc: 1.5 }],
      update: P.camFx({ punch: [[T.captions + 0.05, 0.03, 0.16]] }),
    }),
    cut({ id: 'hookFly', set: 'app', start: APP.ed2,
      camera: [{ t: APP.ed2 - 0.05, pos: [0.9, 2.57, 2.65], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: -1.5 }],
      update: P.camFx({ punch: [[T.hook, 0.04, 0.2]], hits: [T.hook], hitAmp: 0.03 }),
    }),
    // ---- D. BACK TO LIFE
    cut({ id: 'rise', set: 'meter', start: 34.0,
      camera: [{ t: 33.95, pos: [0, 4.8, 11], look: [0, 5.2, 0], fov: 60, push: 0.07, arc: 6 }],
      update: P.camFx({ punch: [[T.became, 0.08, 0.2], [T.videos, 0.06, 0.18]] }),
    }),
    cut({ id: 'refill', set: 'meter', start: 36.5,
      camera: [{ t: 36.45, pos: [-1.2, 5.6, 8.0], look: [0, 7.3, 0], fov: 60, push: 0.09, arc: -4 }],
      update: P.camFx({ punch: [[T.life2, 0.1, 0.22]], hits: [T.life2], hitAmp: 0.05 }),
    }),
    cut({ id: 'msgRoom', set: 'room', start: 39.1,
      camera: [{ t: 39.05, pos: [1.2, 1.45, 2.4], look: [0.2, 1.2, 0.2], fov: 56, push: 0.09, arc: 2.5 }],
      update: P.camFx({ punch: [[T.message, 0.12, 0.2]] }),
      actors: { maya: { at: [0, 0, 0], face: 0, track: [{ t: 39.0, pose: S_UP, expr: 'excited' }, { t: T.sent2, pose: S_SHOCK, expr: 'surprised' }, { t: T.message, pose: S_LEAN, face: 15, expr: 'worried' }] } },
    }),
    // ---- E. THE MESSAGE + CHOICE
    cut({ id: 'bigPhone', set: 'meter', start: 40.9,
      camera: [{ t: 40.85, pos: [X0 + 0.6, 5.8, 6.2], look: [X0, 5.7, 0], fov: 50, push: 0.12, arc: 2 }],
      update: P.camFx({ punch: [[T.want, 0.08, 0.2], [T.this, 0.06, 0.18]] }),
    }),
    cut({ id: 'cardA', set: 'meter', start: 43.1,
      camera: [{ t: 43.05, pos: [X0 - 2.6, 5.4, 6.5], look: [X0 - 2.4, 5.4, 0], fov: 54, push: 0.08, arc: -2 }],
      update: P.camFx({ punch: [[T.A, 0.1, 0.2]], hits: [T.A], hitAmp: 0.05 }),
    }),
    cut({ id: 'cardB', set: 'meter', start: 45.35,
      camera: [{ t: 45.3, pos: [X0 + 2.6, 5.4, 6.5], look: [X0 + 2.4, 5.4, 0], fov: 54, push: 0.08, arc: 2 }],
      update: P.camFx({ punch: [[T.B, 0.1, 0.2]], hits: [T.B], hitAmp: 0.05 }),
    }),
    cut({ id: 'both', set: 'meter', start: 47.65,
      camera: [{ t: 47.6, pos: [X0, 7.0, 10.8], look: [X0, 8.0, 0], fov: 58, push: 0.05, arc: 1.5 },
        { t: 49.3, frames: 18, pos: [X0, 7.3, 10.2], look: [X0, 8.1, 0], fov: 58, push: 0.05, arc: -1.5, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.comment, 0.06, 0.18], [T.decides, 0.06, 0.18]] }),
    }),
  ],

  fx: [
    fx.flash({ t: T.catch, frames: 3, strength: 0.25, bloom: 0.3, color: '#ffb0b8' }),
    fx.flash({ t: T.cuts, frames: 3, strength: 0.22, bloom: 0.3, color: '#ffd0d0' }),
    fx.flash({ t: T.life2, frames: 4, strength: 0.3, bloom: 0.38, color: '#fff0c8' }),
    fx.flash({ t: T.want - 0.05, frames: 3, strength: 0.2, bloom: 0.3, color: '#c8ffe0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 5.6, gainDb: -4 }, { t: 10.4, gainDb: 0 }, { t: 39.1, gainDb: -6 }, { t: T.A - 0.2, gainDb: -2 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.adds, file: 'audio/bubble.wav', peakDb: -16 },
      { t: 1.75, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.year, file: 'audio/ding.wav', peakDb: -16 },
      { t: 3.9, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.great, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: T.catch, file: 'audio/boom.wav', peakDb: -13 },
      { t: 7.4, file: 'audio/thud.wav', peakDb: -24 },
      { t: 8.1, file: 'audio/thud.wav', peakDb: -24 },
      { t: 8.7, file: 'audio/thud.wav', peakDb: -24 },
      { t: T.two, file: 'audio/fail.wav', peakDb: -16 },
      { t: 10.4, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.drafts, file: 'audio/click.wav', peakDb: -22 },
      { t: T.dying, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.fast, file: 'audio/punch.wav', peakDb: -15 },
      { t: T.sent, file: 'audio/bell.wav', peakDb: -18 },
      { t: T.shifu, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: 21.4, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.footage, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.ums, file: 'audio/click.wav', peakDb: -20 },
      { t: T.pauses, file: 'audio/click.wav', peakDb: -20 },
      { t: T.three, file: 'audio/click.wav', peakDb: -20 },
      { t: T.minutes, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.cuts, file: 'audio/snip.wav', peakDb: -13 },
      { t: T.cuts + 0.1, file: 'audio/poof.wav', peakDb: -20 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.captions + 0.28, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.captions + 0.56, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.fly, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.hook, file: 'audio/hit.wav', peakDb: -14 },
      { t: 34.0, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.became, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: 36.6, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.life2, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.sent2, file: 'audio/bell.wav', peakDb: -16 },
      { t: T.want, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.A, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.yes, file: 'audio/click.wav', peakDb: -20 },
      { t: T.B, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.app3, file: 'audio/click.wav', peakDb: -20 },
      { t: T.comment, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.decides, file: 'audio/ding.wav', peakDb: -18 },
    ],
  },
});
