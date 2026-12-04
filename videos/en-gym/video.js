// en-gym: "Day one, he couldn't run for two minutes. Day ninety, he ran a half marathon." Fitness (keyword GYM). VO 40.7 s.
// v2 quality rules (videos/_pro/QUALITY.md): calm text, capped glow, English on-screen text, no brand logos.
// ShifuCut moment = the real app UI (videos/_pro/app.js, BRIEF_APP.md) in close shots.
// Sets: sunrise running track (the world scrolls under a runner who stays in place, so motion is smooth)
// and Leo's garage gym (day -> night).
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, seg, E, setS, bob, sign, pill, txt, rr, fit, toon, ink, clamp01, lerp } = P;
const neon = (c, I = 1.0) => P.neon(c, Math.min(I, 1.3));

// ---------------------------------------------------------------- word times (words.json)
const T = {
  day: 0.0, one: 0.24, couldnt: 1.12, run: 1.52, two: 2.08, minutes: 2.4, day90: 3.36, ninety: 3.68, ran: 4.64, half: 5.12, marathon: 5.36,
  and: 6.4, ninetyDays: 6.8, filmed: 8.0, every: 8.48, workout: 9.36, thats: 10.32, eighty: 10.72, hours: 11.04, heavy: 11.68, breathing: 12.0,
  grunting: 12.8, saying: 14.08, okay: 14.8, oneMore: 15.84, set: 16.24, nobody: 17.12, watch: 18.0, that: 18.32, so: 19.04, night: 19.52,
  dropped: 20.32, theDay: 20.72, shifu: 21.36, breathing2: 22.56, cut1: 23.36, rest: 24.16, breaks: 24.4, cut2: 25.04, his: 25.68, honest: 26.32,
  line: 26.72, each: 27.28, became: 27.92, hook: 28.48, today: 29.2, quit: 30.24, minute: 30.64, three: 30.96, i: 31.84, didnt: 32.0,
  ninety3: 32.92, days3: 33.28, ninety4: 34.24, reels: 34.64, now: 35.68, thousands: 35.92, people: 36.6, train: 36.8, him: 37.32,
  whats: 38.0, your: 38.24, dayOne: 38.48, one2: 38.72, comment: 39.44, key: 40.08, end: 40.72,
};

const ORANGE = '#ff6a3d', SUN = '#ffc24a', MINT = '#2fd6a3', INKC = '#1c1a2a', RED = '#e8364a', SKY = '#5cc8ff', VIO = '#8a6bff', CREAM = '#fff4e2', TRACK = '#d8643c';

// ---------------------------------------------------------------- helpers
/** canvas sign whose text changes over time (clock / counter). set(v) redraws only when v changes. */
function liveSign(w, h, draw, { px = 240, at = [0, 0, 0], rot, order = 6 } = {}) {
  const W = Math.round(w * px), H = Math.round(h * px);
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; const g = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const q = world.quad({ size: [w, h], at, rot, material: world.flat({ map: tex, transparent: true, depthWrite: false }) }); q.renderOrder = order;
  let last = null;
  q.userData.set = (v) => { if (v === last) return; last = v; g.clearRect(0, 0, W, H); draw(g, W, H, v); tex.needsUpdate = true; };
  return q;
}
function bubble(w, h, s, { bg = '#ffffff', fg = INKC, at, order = 6 } = {}) {
  return sign(w, h, (g, W, H) => {
    g.fillStyle = INKC; rr(g, 4, 4, W - 8, H * 0.78 - 8, H * 0.24); g.fill();
    g.beginPath(); g.moveTo(W * 0.3, H * 0.7); g.lineTo(W * 0.22, H * 0.98); g.lineTo(W * 0.46, H * 0.7); g.fill();
    g.fillStyle = bg; rr(g, 14, 14, W - 28, H * 0.78 - 28, H * 0.2); g.fill();
    g.beginPath(); g.moveTo(W * 0.31, H * 0.68); g.lineTo(W * 0.25, H * 0.9); g.lineTo(W * 0.43, H * 0.68); g.fill();
    txt(g, s, W / 2, H * 0.39, fit(g, s, H * 0.4, W * 0.82), fg);
  }, { px: 260, at, order });
}
const card = (s, { bg = INKC, fg = '#ffffff', rim = SUN, sub, subCol = SUN } = {}) => (g, w, h) => {
  rr(g, 6, 6, w - 12, h - 12, h * 0.22); g.fillStyle = bg; g.fill(); g.lineWidth = 12; g.strokeStyle = rim; g.stroke();
  if (sub) { txt(g, s, w / 2, h * 0.36, fit(g, s, h * 0.36, w * 0.84), fg); txt(g, sub, w / 2, h * 0.72, fit(g, sub, h * 0.24, w * 0.8), subCol); }
  else txt(g, s, w / 2, h / 2 + 4, fit(g, s, h * 0.58, w * 0.84), fg);
};
const clockDraw = (g, w, h, v) => {
  const [s, col] = v.split('|');
  rr(g, 6, 6, w - 12, h - 12, h * 0.3); g.fillStyle = INKC; g.fill(); g.lineWidth = 10; g.strokeStyle = col === 'r' ? RED : '#ffffff'; g.stroke();
  g.strokeStyle = '#ffffff'; g.lineWidth = 9; g.beginPath(); g.arc(h * 0.55, h / 2, h * 0.26, 0, 7); g.stroke();
  g.beginPath(); g.moveTo(h * 0.55, h / 2); g.lineTo(h * 0.55, h * 0.32); g.moveTo(h * 0.55, h / 2); g.lineTo(h * 0.68, h * 0.55); g.stroke();
  txt(g, s, w * 0.6, h / 2 + 4, h * 0.56, col === 'r' ? '#ff6a7a' : '#ffffff');
};
// camera table (shots and the camera-facing overlays share it)
const CAM = {
  day1: { pos: [3.6, 1.5, 2.7], look: [0, 1.25, 0], fov: 52 },
  collapse: { pos: [2.0, 1.05, 1.5], look: [0, 0.95, 0], fov: 50 },
  day90: { pos: [3.2, 0.75, 2.2], look: [0, 1.4, 0], fov: 54 },
  finish: { pos: [9.5, 1.4, 2.0], look: [0, 1.6, 0], fov: 40 },
  filmed: { pos: [-1.6, 1.5, 2.6], look: [0.0, 1.25, -0.5], fov: 54 },
  every: { pos: [0.3, 1.5, 2.2], look: [-0.25, 1.5, -0.4], fov: 52 },
  hours: { pos: [0, 1.7, 4.4], look: [0, 2.0, -2.0], fov: 56 },
  breath: { pos: [0.7, 1.6, 1.2], look: [-0.3, 1.55, -0.35], fov: 50 },
  oneMore: { pos: [-1.2, 0.95, 1.8], look: [-0.25, 1.45, -0.35], fov: 52 },
  nobody: { pos: [0.85, 1.75, 3.5], look: [0.65, 1.75, 1.0], fov: 50 },
  minute3: { pos: [2.7, 1.55, 1.8], look: [0, 1.35, 0], fov: 50 },
  crowd: { pos: [4.4, 1.3, 1.3], look: [-1.8, 1.3, 0], fov: 52 },
  end: { pos: [2.4, 1.55, 3.7], look: [-0.15, 1.7, 0], fov: 54 },
};
const _c = new THREE.Vector3(), _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3(), UPV = new THREE.Vector3(0, 1, 0);
/** put an overlay quad in a shot's view: x, y in -1..1 of the frame at distance d, width = wf of the frame width. */
function place(obj, cam, { x = 0, y = 0.6, d = 3, wf = 0.6, w = 1, s = 1, rz = 0 } = {}) {
  _c.set(...cam.pos); _f.set(...cam.look).sub(_c).normalize(); _r.crossVectors(_f, UPV).normalize(); _u.crossVectors(_r, _f);
  const hh = d * Math.tan((cam.fov * Math.PI) / 360), hw = (hh * 9) / 16;
  obj.position.copy(_c).addScaledVector(_f, d).addScaledVector(_r, x * hw).addScaledVector(_u, y * hh);
  obj.lookAt(_c); obj.rotateZ(rz);
  setS(obj, ((wf * 2 * hw) / w) * s);
}
const mmss = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`;
function dumbbell() {
  const g = new THREE.Group(); const m = toon('#2a2a34');
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), toon('#b8bcc8')); bar.rotation.z = Math.PI / 2; g.add(bar);
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.07, 6), m); p.rotation.z = Math.PI / 2; p.position.x = s * 0.12; g.add(p); }
  ink(g, 0.01); return g;
}
/** simple stylised runner for the crowd (faces +X). */
function runner(color, skin, seed) {
  const g = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.32, 4, 10), toon(color)); torso.position.y = 0.98; torso.rotation.z = -0.25; g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10), toon(skin)); head.position.set(0.1, 1.42, 0); g.add(head);
  const legs = [-1, 1].map((s) => { const l = new THREE.Group(); l.position.set(0, 0.68, s * 0.09); const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.5, 4, 6), toon('#2a2a34')); m.position.y = -0.33; l.add(m); g.add(l); return l; });
  const arms = [-1, 1].map((s) => { const l = new THREE.Group(); l.position.set(0.05, 1.18, s * 0.2); const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.04, 0.36, 4, 6), toon(color)); m.position.y = -0.2; l.add(m); g.add(l); return l; });
  ink(g, 0.012);
  g.userData = { legs, arms, ph: seed };
  return g;
}

// ---------------------------------------------------------------- scroll: the runner stays at x = 0, the world moves -X
const SPD = [[0, 3.2], [2.3, 0], [3.36, 5.5], [6.4, 0], [30.2, 3.0], [T.i - 0.05, 6.2], [32.9, 0], [35.6, 4.6], [37.9, 0]];
function S(t) { let s = 0; for (let i = 0; i < SPD.length; i++) { const [a, v] = SPD[i]; const b = SPD[i + 1]?.[0] ?? 1e9; if (t <= a) break; s += v * (Math.min(t, b) - a); } return s; }
const wrapX = (x0, s, L) => ((((x0 - s) % L) + L) % L) - L / 2;

// ---------------------------------------------------------------- SET: sunrise track
function track() {
  const set = new Set3D({
    background: '#ffcf9a', fog: { color: '#ffd9b0', density: 0.018 },
    grade: { vignette: 0.26, vignetteColor: '#6a3018', saturation: 1.1, contrast: 1.04 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#fff8f0',
  });
  set.add(world.sky({ top: '#ff9a6a', bottom: '#ffe6b8', clouds: 20, radius: 140 }));
  set.add(world.hills({ count: 11, radius: 60, color: '#7aa860', height: 7 }));
  const grass = world.quad({ size: [260, 260], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#86c46a') }); grass.receiveShadow = true; set.add(grass);
  const trackTex = world.drawnTexture(256, 256, (g, w, h) => {
    g.fillStyle = TRACK; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; for (const y of [0.04, 0.35, 0.65, 0.96]) g.fillRect(0, h * y - 4, w, 8);
    g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 0, 10, h);
  });
  trackTex.wrapS = trackTex.wrapT = THREE.RepeatWrapping; trackTex.repeat.set(60, 1);
  const trk = world.quad({ size: [240, 3.8], at: [0, 0.01, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: trackTex }) }); trk.receiveShadow = true; set.add(trk);
  // scrolling scenery: lamp posts, trees, bushes, flags
  const L = 64, scen = [];
  { const r = mulberry32(5);
    for (let i = 0; i < 12; i++) { const gp = new THREE.Group(); gp.add(world.box({ size: [0.12, 3.2, 0.12], at: [0, 1.6, 0], color: '#3a3a46' })); const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), toon('#fff0d0')); lamp.position.y = 3.25; gp.add(lamp); gp.userData = { x0: i * (L / 12), z: -2.6 }; set.add(gp); scen.push(gp); }
    for (let i = 0; i < 30; i++) { const gp = new THREE.Group(); const h = 1.6 + r() * 1.8; const trunk = world.box({ size: [0.22, h * 0.45, 0.22], at: [0, h * 0.22, 0], color: '#7a4e2a' }); gp.add(trunk); const crown = new THREE.Mesh(new THREE.ConeGeometry(0.7 + r() * 0.4, h, 8), toon(['#4f9a4a', '#5fae52', '#3f8a44'][i % 3])); crown.position.y = h * 0.45 + h * 0.5; gp.add(crown); gp.userData = { x0: r() * L, z: -5 - r() * 10 }; set.add(gp); scen.push(gp); }
    for (let i = 0; i < 16; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), toon('#5aa84e')); b.scale.set(1.4, 0.7, 1); b.position.y = 0.25; const gp = new THREE.Group(); gp.add(b); gp.userData = { x0: r() * L, z: 3.4 + r() * 3 }; set.add(gp); scen.push(gp); }
    for (let i = 0; i < 8; i++) { const gp = new THREE.Group(); gp.add(world.box({ size: [0.06, 1.8, 0.06], at: [0, 0.9, 0], color: '#ffffff' })); gp.add(world.box({ size: [0.6, 0.36, 0.02], at: [0.3, 1.6, 0], color: [ORANGE, SKY, SUN, MINT][i % 4] })); gp.userData = { x0: i * (L / 8) + 3, z: -2.2 }; set.add(gp); scen.push(gp); }
  }
  // ---- DAY 1 / stopwatch / collapse
  const day1 = sign(3.0, 1.15, card('DAY 1', { bg: INKC, rim: '#ffffff' }), { px: 240, at: [-0.4, 3.0, -2.4], rot: [0, 0.55, 0], order: 6 }); set.add(day1);
  const watch = liveSign(1.7, 0.62, clockDraw, { at: [1.1, 2.55, -1.0], rot: [0, 0.55, 0], order: 7 }); set.add(watch);
  const sweat = fx.burst({ at: [0.1, 1.45, 0], t0: T.minutes + 0.02, count: 26, speed: 1.6, gravity: 5, life: 0.7, color: '#bfe6ff', mote: 0.035, intensity: 0.9, dir: [0, 1, 0], cone: 1.2, seed: 3 }); set.add(sweat);
  // ---- DAY 90 + finish gate
  const day90 = sign(3.4, 1.15, card('DAY 90', { bg: ORANGE, rim: '#ffffff' }), { px: 240, at: [-0.2, 3.1, -2.4], rot: [0, 0.4, 0], order: 6 }); set.add(day90);
  const gate = new THREE.Group(); set.add(gate);
  for (const z of [-1.5, 1.5]) gate.add(world.box({ size: [0.18, 3.4, 0.18], at: [0, 1.7, z], color: '#ffffff' }));
  gate.add(sign(3.2, 1.0, card('FINISH', { bg: INKC, rim: SUN, sub: 'HALF MARATHON  ·  21.1 KM' }), { px: 230, at: [0.1, 3.3, 0], rot: [0, Math.PI / 2, 0], order: 3 }));
  const tape = [-1, 1].map((s) => { const q = world.box({ size: [0.03, 0.05, 1.5], at: [0, 1.1, s * 0.75], color: RED }); gate.add(q); return q; });
  set.add(P.confetti({ at: [0.5, 3.0, 0], t0: T.marathon + 0.02, count: 150, speed: 4.5, gravity: 3, life: 2.0, colors: [ORANGE, SUN, MINT, SKY, '#ffffff'], seed: 9 }));
  // ---- minute three (the hook's day)
  const day47 = pill(1.5, 0.42, 'DAY 47', { at: [-0.9, 2.75, -1.6], rot: [0, 0.6, 0], bg: VIO, fg: '#ffffff', rim: '#ffffff', order: 6 }); set.add(day47);
  const watch3 = liveSign(1.7, 0.62, clockDraw, { at: [1.0, 2.45, -1.2], rot: [0, 0.6, 0], order: 7 }); set.add(watch3);
  const lines = P.speedLines({ center: [0, 1.4, 0], size: [3.4, 2.6, 16], count: 50, speed: 26, len: 1.6, color: '#fff4dc', intensity: 0.7, dir: 1, seed: 21 });
  const linesG = new THREE.Group(); linesG.rotation.y = Math.PI / 2; linesG.add(lines.object); set.add({ object: linesG, update: lines.update });
  // ---- 90 reels board
  const BOARD = [8.5, 0, -8.0], BYAW = -0.72;
  const board = new THREE.Group(); board.position.set(...BOARD); board.rotation.y = BYAW; set.add(board);
  for (const x of [-3.6, 3.6]) board.add(world.box({ size: [0.3, 8.4, 0.3], at: [x, 4.2, -0.3], color: '#3a3a46' }));
  board.add(world.box({ size: [9.6, 6.2, 0.3], at: [0, 4.6, -0.2], color: '#1a1a24' }));
  const thumbTex = world.drawnTexture(160, 220, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#ffffff'; g.fill();
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffb36b'); gr.addColorStop(1, '#ff6a8a'); rr(g, 12, 12, w - 24, h - 24, 12); g.fillStyle = gr; g.fill();
    g.fillStyle = INKC; g.beginPath(); g.arc(w * 0.5, h * 0.38, w * 0.1, 0, 7); g.fill(); g.fillRect(w * 0.42, h * 0.46, w * 0.16, h * 0.2);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.42, h * 0.74); g.lineTo(w * 0.62, h * 0.82); g.lineTo(w * 0.42, h * 0.9); g.closePath(); g.fill();
  });
  const NT = 90, tiles = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.74, 0.54), world.flat({ map: thumbTex }), NT); tiles.frustumCulled = false; tiles.renderOrder = 2; board.add(tiles);
  { const C = new THREE.Color(); const pal = ['#ffffff', '#ffe6c8', '#d8f0ff', '#e6dcff', '#d8ffe8']; for (let i = 0; i < NT; i++) tiles.setColorAt(i, C.set(pal[i % 5])); }
  const tileAt = (i) => [((i % 10) - 4.5) * 0.86, 4.6 + (4 - Math.floor(i / 10)) * 0.62, 0.0];
  const h90a = sign(3.6, 1.0, card('90 DAYS', { bg: INKC, rim: SUN }), { px: 230, at: [-2.2, 8.4, 0.1], order: 6 }); board.add(h90a);
  const h90b = sign(3.6, 1.0, card('90 REELS', { bg: ORANGE, rim: '#ffffff' }), { px: 230, at: [2.2, 8.4, 0.1], order: 6 }); board.add(h90b);
  // ---- the crowd
  const crowd = []; { const r = mulberry32(12); const cols = [ORANGE, SKY, MINT, VIO, SUN, '#ff7aa0', '#ffffff', '#3a7bd5']; const skins = ['#f6d7bd', '#e0b08a', '#c48a5e', '#8a5a3a', '#fbe3cf'];
    for (let i = 0; i < 28; i++) { const g = runner(cols[i % cols.length], skins[i % skins.length], r() * 6.28); const row = Math.floor(i / 4); g.userData.home = [-1.4 - row * 1.25 - r() * 0.5, 0, -1.5 + (i % 4) * 1.0 + (r() - 0.5) * 0.3]; set.add(g); crowd.push(g); } }
  const thousands = sign(3.2, 0.9, card('12,480', { bg: INKC, rim: MINT, sub: 'TRAINING WITH HIM', subCol: MINT }), { px: 230, at: [0.2, 3.0, -0.6], rot: [0, 0.75, 0], order: 6 }); set.add(thousands);
  // ---- end card
  const ask = sign(3.2, 0.95, card("WHAT'S YOUR DAY ONE?", { bg: VIO, rim: '#ffffff' }), { px: 240, at: [-0.5, 3.35, -0.4], rot: [0, 0.6, 0], order: 7 }); set.add(ask);
  const cta = sign(2.6, 0.75, card('COMMENT GYM', { bg: ORANGE, rim: '#ffffff' }), { px: 260, at: [-0.45, 2.55, -0.35], rot: [0, 0.6, 0], order: 7 }); set.add(cta);
  const startLine = sign(3.8, 0.7, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h * 0.22); txt(g, 'DAY ONE', w / 2, h * 0.62, fit(g, 'DAY ONE', h * 0.5, w * 0.6), '#ffffff'); }, { px: 220, at: [1.2, 0.025, 0], rot: [-Math.PI / 2, 0, Math.PI / 2], order: 1 }); set.add(startLine);
  set.add(fx.burst({ at: [-0.5, 2.6, -0.3], t0: T.key + 0.04, count: 50, speed: 2.4, gravity: 2.5, life: 0.9, color: '#ffe2a0', mote: 0.04, intensity: 1.1, dir: [0, 0.4, 1], cone: 1.3, seed: 15 }));
  // light
  set.add(world.ambient({ sky: '#fff0dc', ground: '#ffb48a', intensity: 0.58 }));
  set.add(world.sun({ from: [-8, 9, 6], to: [0, 0, 0], color: '#ffe2bc', intensity: 0.36, area: 12, mapSize: 1024 }));
  set.add(fx.dust({ center: [0, 2, 0], size: [8, 3, 6], count: 30, color: '#fff2d8', mote: 0.025, intensity: 0.9 }));
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), SC = new THREE.Vector3();

  set.onUpdate((t) => {
    const s = S(t);
    trackTex.offset.x = s / 4;
    scen.forEach((o) => { o.position.set(wrapX(o.userData.x0, s, L), 0, o.userData.z); });
    // day 1
    if (t < 2.3) place(day1, CAM.day1, { x: -0.2, y: 0.7, d: 4.5, wf: 0.6, w: 3.0, s: pop(t, 0.0, 0.3), rz: bob(t, 0.015, 0.6) }); else setS(day1, 0);
    if (t < 3.3) place(watch, t < 2.3 ? CAM.day1 : CAM.collapse, t < 2.3 ? { x: 0.3, y: 0.38, d: 3.6, wf: 0.4, w: 1.7 } : { x: 0, y: 0.68, d: 2.0, wf: 0.5, w: 1.7, s: pop(t, 2.3, 0.25) }); else setS(watch, 0);
    const sec = Math.min(120, 117 + t * 1.3); watch.userData.set(`${mmss(sec)}|${t > T.minutes - 0.05 ? 'r' : 'w'}`);
    // day 90 + gate
    if (t > 3.3 && t < 5.0) place(day90, CAM.day90, { x: 0, y: 0.7, d: 4.5, wf: 0.62, w: 3.4, s: pop(t, T.day90 + 0.02, 0.32), rz: bob(t, 0.015, 0.6) }); else setS(day90, 0);
    gate.visible = t > 3.3 && t < 6.45; gate.position.x = 0.3 + (S(T.marathon) - s);
    const br = seg(t, T.marathon, T.marathon + 0.4); tape.forEach((q, i) => { const sd = i ? 1 : -1; q.rotation.x = sd * br * 1.3; q.position.set(-br * 0.6, 1.1 - br * 0.5, sd * (0.75 + br * 0.3)); });
    // minute three
    const m3 = t > 30.1 && t < 32.95;
    if (t > 30.1 && t < T.i - 0.05) { place(day47, CAM.minute3, { x: -0.45, y: 0.72, d: 3.4, wf: 0.4, w: 1.5, s: pop(t, 30.25, 0.3) }); place(watch3, CAM.minute3, { x: 0.3, y: 0.5, d: 3.2, wf: 0.44, w: 1.7, s: pop(t, 30.22, 0.25) }); } else { setS(day47, 0); setS(watch3, 0); }
    void m3;
    watch3.userData.set(`${mmss(Math.min(180, 177.2 + (t - 30.2) * 3.6))}|${t > T.three - 0.05 ? 'r' : 'w'}`);
    linesG.visible = t > T.i - 0.05 && t < 32.95;
    // board
    board.visible = t > 32.8 && t < 35.7;
    if (board.visible) {
      for (let i = 0; i < NT; i++) { const a = pop(t, T.ninety3 + (i % 10) * 0.05 + Math.floor(i / 10) * 0.1, 0.3); V.set(...tileAt(i)); Q.identity(); SC.setScalar(Math.max(1e-4, a)); tiles.setMatrixAt(i, M.compose(V, Q, SC)); }
      tiles.instanceMatrix.needsUpdate = true;
      setS(h90a, pop(t, T.ninety3 - 0.03, 0.32)); setS(h90b, pop(t, T.ninety4 - 0.03, 0.32));
    }
    // crowd: running from "now", standing at the end
    const cv = t > 35.5; const running = t < 37.9;
    crowd.forEach((g, i) => {
      g.visible = cv; if (!cv) return;
      const [hx, , hz] = g.userData.home; const ph = g.userData.ph;
      const join = E.outCubic(seg(t, 35.6 + i * 0.03, 36.4 + i * 0.03));
      g.position.set(hx - (1 - join) * 3, running ? Math.abs(Math.sin(t * 9 + ph)) * 0.08 : 0, hz); g.rotation.y = running ? 0 : -0.9;
      const sw = running ? Math.sin(t * 9 + ph) * 0.7 : 0;
      g.userData.legs.forEach((l, k) => { l.rotation.z = k ? sw : -sw; }); g.userData.arms.forEach((l, k) => { l.rotation.z = running ? (k ? -sw : sw) : -2.6 + Math.sin(t * 6 + i) * 0.2; });
    });
    if (t > 35.6 && t < 37.9) place(thousands, CAM.crowd, { x: 0.05, y: 0.66, d: 4, wf: 0.7, w: 3.2, s: pop(t, T.thousands - 0.03, 0.32) }); else setS(thousands, 0);
    if (t > 37.85) { place(ask, CAM.end, { x: 0, y: 0.72, d: 3.6, wf: 0.78, w: 3.2, s: pop(t, T.whats - 0.03, 0.34), rz: bob(t, 0.012, 0.5) }); place(cta, CAM.end, { x: 0, y: 0.49, d: 3.5, wf: 0.62, w: 2.6, s: pop(t, T.key - 0.03, 0.36) }); } else { setS(ask, 0); setS(cta, 0); }
    startLine.visible = t > 37.85;
  });
  return set;
}

// ---------------------------------------------------------------- SET: Leo's garage gym (day -> night)
const LIFT = [-0.25, 0, -0.35], BENCH = [-0.25, 0, -1.0];
const PHONE = [0.55, 2.0, 0.5];   // app phone for the close-ups (w 0.8, screen height 1.66)
function gym() {
  const set = new Set3D({
    background: '#232838', fog: { color: '#232838', density: 0.03 },
    grade: { vignette: 0.32, vignetteColor: '#080a14', saturation: 1.08, contrast: 1.05 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#fff8f0',
  });
  const W = 7, H = 4.2, D = 7, BZ = -D / 2;
  set.add(world.room({ w: W, h: H, d: D, wall: { map: world.paintedTexture({ base: '#56627a', count: 260, seed: 6 }), tile: 2.4 }, floor: { map: world.tileTexture({ base: '#3c414c', n: 4 }), tile: 2 }, ceiling: { color: '#4a5266' }, open: ['front'] }));
  set.add(world.quad({ size: [3.2, 2.4], at: [-0.2, 0.012, -0.6], rot: [-Math.PI / 2, 0, 0], material: toon('#22242c') }));
  // window: day / night
  const winDay = sign(1.8, 1.3, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fd3ff'); gr.addColorStop(1, '#ffe2b8'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#3a3a5a'; g.fillRect(w / 2 - 8, 0, 16, h); g.lineWidth = 22; g.strokeStyle = '#3a3a5a'; g.strokeRect(0, 0, w, h); }, { px: 220, at: [-2.1, 2.5, BZ + 0.03], order: 1 }); set.add(winDay);
  const winNight = sign(1.8, 1.3, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1236'); gr.addColorStop(1, '#2a3270'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff4d0'; g.beginPath(); g.arc(w * 0.72, h * 0.3, 26, 0, 7); g.fill(); g.fillStyle = '#dfe6ff'; const r = mulberry32(7); for (let i = 0; i < 24; i++) g.fillRect(r() * w, r() * h * 0.8, 4, 4); g.fillStyle = '#3a3a5a'; g.fillRect(w / 2 - 8, 0, 16, h); g.lineWidth = 22; g.strokeStyle = '#3a3a5a'; g.strokeRect(0, 0, w, h); }, { px: 220, at: [-2.1, 2.5, BZ + 0.05], order: 2 }); set.add(winNight);
  // squat rack + barbell, dumbbell rack, plates, poster
  for (const x of [1.3, 2.5]) set.add(world.box({ size: [0.1, 2.4, 0.1], at: [x, 1.2, BZ + 0.5], color: '#2a2a34' }));
  set.add(world.box({ size: [1.4, 0.08, 0.1], at: [1.9, 2.4, BZ + 0.5], color: '#2a2a34' }));
  { const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.0, 10), toon('#c8ccd6')); bar.rotation.z = Math.PI / 2; bar.position.set(1.9, 1.45, BZ + 0.62); set.add(bar);
    for (const x of [1.05, 2.75]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 18), toon(x < 2 ? RED : SKY)); p.rotation.z = Math.PI / 2; p.position.set(x, 1.45, BZ + 0.62); set.add(p); } }
  set.add(world.box({ size: [0.5, 0.5, 2.2], at: [W / 2 - 0.4, 0.25, -1.0], color: '#2a2a34' }));
  for (let i = 0; i < 5; i++) { const d = dumbbell(); d.rotation.y = Math.PI / 2; d.position.set(W / 2 - 0.4, 0.58, -1.9 + i * 0.45); set.add(d); }
  set.add(sign(1.0, 1.35, (g, w, h) => { g.fillStyle = SUN; g.fillRect(0, 0, w, h); txt(g, 'ONE', w / 2, h * 0.3, fit(g, 'ONE', h * 0.2, w * 0.8), INKC); txt(g, 'MORE', w / 2, h * 0.52, fit(g, 'MORE', h * 0.2, w * 0.8), INKC); txt(g, 'DAY', w / 2, h * 0.74, fit(g, 'DAY', h * 0.2, w * 0.8), RED); }, { px: 240, at: [0.1, 2.6, BZ + 0.03], order: 1 }));
  // bench
  set.add(world.box({ size: [1.2, 0.1, 0.42], at: [BENCH[0], 0.42, BENCH[2]], color: '#1f1f28' }));
  for (const x of [-0.45, 0.45]) set.add(world.box({ size: [0.08, 0.38, 0.3], at: [BENCH[0] + x, 0.19, BENCH[2]], color: '#55555f' }));
  // tripod phone, facing Leo
  const TRI = new THREE.Group(); TRI.position.set(1.35, 0, 0.95); TRI.rotation.y = -2.3; set.add(TRI);
  for (const a of [0, 2.1, 4.2]) { const l = world.box({ size: [0.03, 1.2, 0.03], at: [Math.sin(a) * 0.18, 0.58, Math.cos(a) * 0.18], color: '#2a2a32' }); l.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); TRI.add(l); }
  TRI.add(world.box({ size: [0.04, 0.3, 0.04], at: [0, 1.25, 0], color: '#2a2a32' }));
  TRI.add(world.box({ size: [0.24, 0.42, 0.03], at: [0, 1.45, 0], color: '#14141c' }));
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), neon(RED, 1.2)); rec.position.set(0.08, 1.62, -0.02); TRI.add(rec);
  // footage: film strip along the back wall
  const stripTex = world.drawnTexture(512, 96, (g, w, h) => { g.fillStyle = '#16161e'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8e2d0'; for (let x = 8; x < w; x += 32) { g.fillRect(x, 6, 16, 10); g.fillRect(x, h - 16, 16, 10); } for (let i = 0; i < 4; i++) { const gr = g.createLinearGradient(0, 22, 0, h - 22); gr.addColorStop(0, ['#ffb36b', '#ff8a8a', '#8ad0ff', '#ffd86b'][i]); gr.addColorStop(1, '#3a2a4a'); g.fillStyle = gr; g.fillRect(i * 128 + 8, 22, 112, h - 44); g.fillStyle = INKC; g.beginPath(); g.arc(i * 128 + 64, h * 0.45, 10, 0, 7); g.fill(); g.fillRect(i * 128 + 56, h * 0.5, 16, 18); } });
  stripTex.wrapS = THREE.RepeatWrapping; stripTex.repeat.set(4, 1);
  const strip = world.quad({ size: [6.6, 0.6], at: [0, 3.55, BZ + 0.04], material: world.flat({ map: stripTex }) }); strip.renderOrder = 1; set.add(strip);
  // overlays
  const recPill = pill(0.9, 0.26, 'REC  DAY 1', { at: [1.25, 1.95, 0.75], rot: [0, -0.5, 0], bg: RED, fg: '#ffffff', rim: '#ffd0d4', order: 6 }); set.add(recPill);
  const dayCount = liveSign(1.7, 0.6, (g, w, h, v) => card(`DAY ${v}`, { bg: INKC, rim: SUN })(g, w, h), { at: [0.75, 2.35, -1.3], rot: [0, -0.35, 0], order: 6 }); set.add(dayCount);
  const hoursC = liveSign(2.8, 1.0, (g, w, h, v) => card(`${v} HOURS`, { bg: INKC, rim: '#ffffff', sub: 'OF RAW FOOTAGE', subCol: SUN })(g, w, h), { at: [-0.2, 2.9, -2.2], order: 6 }); set.add(hoursC);
  const bubbles = [['HUFF', T.heavy, [-0.85, 2.1, -0.3]], ['PUFF', T.breathing, [0.35, 2.25, -0.3]], ['HNNGH!', T.grunting, [-0.3, 2.45, -0.3]]].map(([s, t0, at]) => { const q = bubble(s.length > 4 ? 0.8 : 0.62, 0.42, s, { at }); q.userData.t0 = t0; set.add(q); return q; });
  const okay = bubble(0.75, 0.42, 'OKAY...', { at: [-0.75, 2.15, -0.3] }); set.add(okay);
  const oneMore = bubble(1.25, 0.5, 'ONE MORE SET', { bg: SUN, at: [0.05, 2.45, -0.3] }); set.add(oneMore);
  // breath puffs
  const puffs = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: '#eef4ff', transparent: true, opacity: 0.6, depthWrite: false })); m.renderOrder = 5; set.add(m); puffs.push(m); }
  // "nobody wants to watch that": a raw-file player card
  const player = sign(2.0, 1.4, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 30); g.fillStyle = '#16161e'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke();
    const gr = g.createLinearGradient(0, 0, 0, h * 0.6); gr.addColorStop(0, '#5a6478'); gr.addColorStop(1, '#2a2e3a'); g.fillStyle = gr; rr(g, 24, 24, w - 48, h * 0.56, 16); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.45, h * 0.22); g.lineTo(w * 0.58, h * 0.32); g.lineTo(w * 0.45, h * 0.42); g.closePath(); g.fill();
    txt(g, 'RAW_DAY_37.mp4', w * 0.07, h * 0.72, h * 0.07, '#ffffff', { align: 'left' }); txt(g, '1:12:40', w * 0.93, h * 0.72, h * 0.07, '#8a93ad', { align: 'right' });
    g.fillStyle = '#3a3a46'; rr(g, w * 0.07, h * 0.82, w * 0.86, 14, 7); g.fill(); g.fillStyle = RED; rr(g, w * 0.07, h * 0.82, w * 0.05, 14, 7); g.fill();
  }, { px: 260, at: [0.7, 1.75, 1.0], rot: [0, -0.1, 0], order: 6 }); set.add(player);
  const zero = pill(1.1, 0.32, '0 VIEWS', { at: [0.25, 2.55, 1.1], rot: [0, -0.1, 0], bg: INKC, fg: '#ffffff', rim: '#8a93ad', order: 7 }); set.add(zero);
  const skip = pill(0.8, 0.3, 'SKIP  >>', { at: [1.25, 1.02, 1.15], rot: [0, -0.1, 0], bg: INKC, fg: '#ffffff', rim: '#8a93ad', order: 7 }); set.add(skip);
  // ---- the ShifuCut moment: app phone + 3D tags
  const leoPreview = (g, x, y, w, h, tt) => A.creatorPreview(g, x, y, w, h, tt, { hair: '#2a1d16', shirt: ORANGE, room: '#c9cfe0' });
  const ph = A.appPhone({ w: 0.8, at: PHONE, opts: { name: 'Leo', title: 'Day 47', preview: leoPreview, length: 34, rawLength: 3240 }, script: [
    { t: T.dropped, screen: 'home', dur: 1.1, opts: { greeting: 'Good night', count: 46, saved: '9 h 12 m' } },
    { t: 200, screen: 'editor', dur: 3, opts: { hook: "WANTED TO QUIT. I DIDN'T.", fillers: ['huff', 'rest', 'huff', 'rest'], words: ['today', 'I', 'wanted', 'to', 'quit'], cuts: 212 } },
  ] });
  set.add(ph.group);
  const pl = (t, pts) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], seg(t, pts[i - 1][0], pts[i][0])); return pts[pts.length - 1][1]; };
  // editor clock: breathing + rest-break chunks snip across the two "cut"s, the honest line flies first on "became the hook", words run under "today I wanted to quit"
  const phoneClock = (t) => (t < T.shifu - 0.05 ? t : 200 + 3 * pl(t, [[T.shifu, 0], [T.breathing2 - 0.1, 0.3], [T.cut2 + 0.2, 0.6], [T.became, 0.6], [28.9, 0.78], [30.3, 1]]));
  const tags = [['BREATHING', T.breathing2, T.cut1, -1, 2.55], ['REST BREAKS', T.rest, T.cut2, 1, 2.35]].map(([s, t0, t1, side, y]) => { const q = pill(0.5, 0.16, s, { bg: '#c0303e', fg: '#ffffff', rim: '#ffd0d0', order: 6 }); q.userData = { t0, t1, side, y }; set.add(q); return q; });
  const honest = pill(0.56, 0.17, 'HONEST LINE', { bg: '#b8761a', fg: '#ffffff', rim: '#ffe6a8', order: 6 }); set.add(honest);
  for (const [t0, seed] of [[T.cut1, 51], [T.cut2, 52]]) set.add(fx.burst({ at: [PHONE[0], PHONE[1] - 0.85, PHONE[2] + 0.15], t0, count: 34, speed: 1.8, gravity: 5, life: 0.7, color: '#ff5470', mote: 0.03, intensity: 0.9, dir: [0, -0.3, 1], cone: 0.9, seed }));
  // light
  const amb = world.ambient({ sky: '#e6ecff', ground: '#4a4a5a', intensity: 0.6 }); set.add(amb); const amb0 = amb.intensity;
  const sun = world.sun({ from: [-3, 6, 5], to: [0, 0, -1], color: '#fff0dc', intensity: 0.3, area: 7, mapSize: 1024 }); set.add(sun); const sunL = sun.userData?.light; const sun0 = sunL?.intensity ?? 0;
  set.add(world.spot({ from: [0.3, 3.9, 0.6], to: [-0.2, 0.8, -0.6], color: '#ffe6c8', intensity: 0.16, angle: 45, penumbra: 0.8, mapSize: 1024 }));

  set.onUpdate((t) => {
    const night = E.inOutSine(seg(t, 18.9, 19.3));
    winNight.material.opacity = night; amb.intensity = amb0 * (1 - 0.25 * night); if (sunL) sunL.intensity = sun0 * (1 - 0.6 * night);
    rec.visible = t < 19.0;
    if (t > 6.4 && t < 8.4) place(recPill, CAM.filmed, { x: 0.5, y: 0.1, d: 3.4, wf: 0.3, w: 0.9, s: pop(t, T.filmed - 0.05, 0.3) }); else setS(recPill, 0);
    const dv = Math.max(1, Math.min(90, Math.round(1 + 89 * E.inOutSine(seg(t, T.ninetyDays, T.workout))))); dayCount.userData.set(dv);
    if (t > 6.4 && t < 10.3) place(dayCount, t < 8.4 ? CAM.filmed : CAM.every, { x: t < 8.4 ? 0.1 : 0.0, y: 0.7, d: 3.0, wf: 0.6, w: 1.7, s: t < 8.4 ? pop(t, 6.7, 0.3) : 1, rz: bob(t, 0.012, 0.6) }); else setS(dayCount, 0);
    const hv = Math.round(80 * E.outCubic(seg(t, T.eighty - 0.1, T.hours + 0.2))); hoursC.userData.set(hv);
    if (t > 10.3 && t < 11.62) place(hoursC, CAM.hours, { x: 0, y: 0.6, d: 4.0, wf: 0.8, w: 2.8, s: pop(t, T.eighty - 0.12, 0.3) }); else setS(hoursC, 0);
    stripTex.offset.x = t * 0.08 + (t > 10.3 ? (Math.min(t, 11.6) - 10.3) * 1.4 : 0);
    bubbles.forEach((q, i) => { if (t > 11.6 && t < 14.0) place(q, CAM.breath, { x: [-0.5, 0.5, 0.0][i], y: [0.56, 0.6, 0.76][i], d: 2.2, wf: [0.34, 0.34, 0.4][i], w: [0.62, 0.62, 0.8][i], s: pop(t, q.userData.t0 - 0.04, 0.28), rz: bob(t, 0.06, 1.1, i * 0.3) }); else setS(q, 0); });
    if (t > 14.0 && t < 17.1) { place(okay, CAM.oneMore, { x: -0.42, y: 0.66, d: 2.4, wf: 0.34, w: 0.75, s: pop(t, T.okay - 0.04, 0.28), rz: bob(t, 0.05, 0.9) }); place(oneMore, CAM.oneMore, { x: 0.15, y: 0.4, d: 2.3, wf: 0.56, w: 1.25, s: pop(t, T.oneMore - 0.04, 0.3), rz: bob(t, 0.04, 1.0, 0.4) }); } else { setS(okay, 0); setS(oneMore, 0); }
    // breath puffs from the mouth while panting
    const panting = t > 11.6 && t < 17.1;
    puffs.forEach((m, i) => { const u = ((t * 1.6) + i / 6) % 1; m.visible = panting; if (!panting) return; m.position.set(LIFT[0] - 0.2 - u * 0.6, 1.45 + u * 0.3, LIFT[2] + 0.2 + u * 0.1); m.scale.setScalar(0.5 + u * 1.6); m.material.opacity = 0.5 * (1 - u); });
    if (t > 17.0 && t < 19.0) { place(player, CAM.nobody, { x: 0, y: 0.15, d: 2.6, wf: 0.84, w: 2.0, s: pop(t, T.nobody - 0.05, 0.32) }); place(zero, CAM.nobody, { x: -0.2, y: 0.68, d: 2.4, wf: 0.5, w: 1.1, s: pop(t, T.watch - 0.05, 0.3), rz: 0.05 }); place(skip, CAM.nobody, { x: 0.45, y: -0.2, d: 2.3, wf: 0.34, w: 0.8, s: pop(t, T.that, 0.3) }); } else { setS(player, 0); setS(zero, 0); setS(skip, 0); }
    // app phone: beside Leo on "dropped", centred for the close-ups, stats on "the hook" day count
    const pv = t > T.dropped - 0.05 && t < 30.25; ph.group.visible = pv;
    if (pv) {
      ph.tick(phoneClock(t));
      if (t < T.shifu - 0.07) { ph.group.position.set(0.45, 1.3, -0.2); ph.group.rotation.set(0, -0.3, 0); setS(ph.group, 0.62 * E.outBack(seg(t, T.dropped, T.dropped + 0.35), 1.6)); }
      else { ph.group.position.set(PHONE[0], PHONE[1] + bob(t, 0.012, 0.5), PHONE[2]); ph.group.rotation.set(0, 0, bob(t, 0.01, 0.4)); setS(ph.group, 1); }
    }
    tags.forEach((q, i) => {
      const { t0, t1, side, y } = q.userData; const a = t - t1;
      const v = t > t0 - 0.05 && t < t1 + 0.6 ? pop(t, t0 - 0.04, 0.3) * clamp01(1 - Math.max(0, a) * 1.8) : 0;
      setS(q, v); q.position.set(PHONE[0] + side * 0.47 + (a > 0 ? side * a * 0.6 : 0), y - (a > 0 ? 3.5 * a * a : 0), PHONE[2] + 0.15); q.rotation.z = a > 0 ? a * 4 * side : bob(t, 0.05, 0.9, i);
    });
    setS(honest, t > T.line - 0.05 && t < T.became + 0.3 ? pop(t, T.line - 0.05, 0.3) : 0); honest.position.set(PHONE[0] - 0.48, 2.12, PHONE[2] + 0.15); honest.rotation.z = bob(t, 0.03, 0.8);
  });
  return set;
}

// ---------------------------------------------------------------- shots (merged per scene)
const FR1 = 1 / 30;
function merge(parts, groupStarts) {
  const out = [];
  groupStarts.forEach((g0, gi) => {
    const g1 = groupStarts[gi + 1] ?? 1e9;
    const ps = parts.filter((x) => x.start >= g0 - 1e-6 && x.start < g1 - 1e-6);
    const camera = [], ups = [], actors = {};
    ps.forEach((x, i) => {
      const next = ps[i + 1]?.start ?? g1;
      x.camera.forEach((k, j) => camera.push(i > 0 && j === 0 ? { ...k, t: x.start - FR1, frames: 1, ease: 'step' } : k));
      ups.push([x.start, x.update]);
      for (const [name, a] of Object.entries(x.actors ?? {})) {
        const AC = actors[name] ??= { at: a.at, face: a.face, track: [], talk: [] };
        AC.track.push({ t: i === 0 ? x.start - 0.2 : x.start, at: a.at, face: a.face });
        a.track.forEach((k) => { const t = i === 0 ? k.t : Math.max(k.t, x.start); if (t < next) AC.track.push({ ...k, t }); });
        (a.talk ?? []).forEach((w) => AC.talk.push(w));
      }
    });
    const first = ps[0];
    out.push({
      id: first.id, set: first.set, start: first.start, transition: first.transition, camera,
      update: (ctx) => { let f = null; for (const [t0, fn] of ups) if (ctx.t >= t0 - FR1 * 0.5) f = fn; if (f) f(ctx); },
      ...(Object.keys(actors).length ? { actors } : {}),
    });
  });
  return out;
}
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const runLoop = (t0, t1, o = {}) => P.loop({ t0, t1, poses: [['runA', o], ['runB', o]], every: 5 });
const GEAR = {};
const bells = (on) => (ctx) => { const c = ctx.cast.leo; if (!c) return; P.wear(c, 'L', GEAR.l ??= dumbbell()); P.wear(c, 'R', GEAR.r ??= dumbbell()); GEAR.l.visible = on; GEAR.r.visible = on; };
const press = (t0, t1, every = 9) => P.loop({ t0, t1, poses: [['stand', { armL: [80, 10, 165, 10], armR: [80, 10, 165, 10] }], ['stand', { armL: [150, 0, 172, 0], armR: [150, 0, 172, 0], headNod: -4 }]], every });
const CAM_Y = PHONE[1] - 0.4;
const close = (dx, dz = 3.4, o = {}) => ({ pos: [PHONE[0] + dx, CAM_Y, PHONE[2] + dz], look: [PHONE[0], CAM_Y, PHONE[2]], fov: 48, ...o });

export default defineVideo({
  cast: {
    leo: { size: 0.5, body: { color: ORANGE, pattern: 'plain', width: 0.66 }, hair: { style: 'cap', color: '#2a1d16' }, expr: 'neutral' },
  },
  sets: { track, gym },

  shots: merge([
    // ---- A. TRACK: day 1 (gasping at 2:00), day 90 (finish line)
    cut({ id: 'day1', set: 'track', start: 0,
      camera: [{ t: 0, ...CAM.day1, push: 0.05, arc: 3 }],
      update: P.chain(bells(false), P.camFx({ shake: 0.006, punch: [[0.02, 0.06, 0.2], [T.couldnt, 0.05, 0.2]] })),
      actors: { leo: { at: [0, 0, 0], face: 90, track: [...runLoop(-0.2, 2.3, { headNod: 8 }).map((k, i) => ({ ...k, expr: i < 6 ? 'worried' : 'sad' }))] } },
    }),
    cut({ id: 'collapse', set: 'track', start: 2.3,
      camera: [{ t: 2.25, ...CAM.collapse, push: 0.06, arc: -2 }],
      update: P.chain(bells(false), P.camFx({ hits: [T.minutes], hitAmp: 0.04, punch: [[T.minutes, 0.06, 0.25]] })),
      actors: { leo: { at: [0, 0, 0], face: 70, track: [{ t: 2.25, pose: ['crouch', { headNod: 10 }], expr: 'dead' }, { t: 2.9, pose: ['crouch', { headNod: 4, dy: -0.02 }] }] } },
    }),
    cut({ id: 'day90', set: 'track', start: 3.36,
      camera: [{ t: 3.3, ...CAM.day90, push: 0.04, arc: -3 }],
      update: P.chain(bells(false), P.camFx({ shake: 0.008, punch: [[T.day90, 0.08, 0.25]] })),
      actors: { leo: { at: [0, 0, 0], face: 90, track: [...runLoop(3.3, 5.0).map((k) => ({ ...k, expr: 'angry' }))] } },
    }),
    cut({ id: 'finish', set: 'track', start: 5.0,
      camera: [{ t: 4.95, ...CAM.finish, push: 0.05, arc: 1.5 }],
      update: P.chain(bells(false), P.camFx({ hits: [T.marathon], hitAmp: 0.05, punch: [[T.marathon, 0.08, 0.25]] })),
      actors: { leo: { at: [0, 0, 0], face: 90, track: [...runLoop(4.95, T.marathon).map((k) => ({ ...k, expr: 'angry' })), ...P.react('cheer', T.marathon + 0.08, { dur: 1.0 })] } },
    }),
    // ---- B. GYM: 90 days filmed, 80 hours of breathing, nobody watches, then ShifuCut every night
    cut({ id: 'filmed', set: 'gym', start: 6.4,
      camera: [{ t: 6.35, ...CAM.filmed, push: 0.05, arc: 2 }],
      update: P.chain(bells(true), P.camFx({ punch: [[T.filmed, 0.05, 0.2]] })),
      actors: { leo: { at: LIFT, face: 0, track: [{ t: 6.3, pose: 'stand', expr: 'neutral' }, ...press(6.5, 8.4)] } },
    }),
    cut({ id: 'every', set: 'gym', start: 8.4,
      camera: [{ t: 8.35, ...CAM.every, push: 0.05, arc: -2 }],
      update: P.chain(bells(true), P.camFx({ punch: [[T.every, 0.04, 0.15], [T.workout, 0.05, 0.2]] })),
      actors: { leo: { at: LIFT, face: 15, track: [...press(8.4, 10.3, 7).map((k, i) => ({ ...k, expr: ['neutral', 'angry', 'happy'][Math.floor(i / 3) % 3] }))] } },
    }),
    cut({ id: 'hours', set: 'gym', start: 10.3,
      camera: [{ t: 10.25, ...CAM.hours, push: 0.06, arc: 1 }],
      update: P.chain(bells(true), P.camFx({ hits: [T.hours], hitAmp: 0.04, punch: [[T.eighty, 0.06, 0.25]] })),
      actors: { leo: { at: LIFT, face: 0, track: [...press(10.25, 11.6, 9).map((k) => ({ ...k, expr: 'worried' }))] } },
    }),
    cut({ id: 'breath', set: 'gym', start: 11.6,
      camera: [{ t: 11.55, ...CAM.breath, push: 0.04, arc: -1.5 }],
      update: P.chain(bells(true), P.camFx({ hits: [T.heavy, T.breathing, T.grunting], hitAmp: 0.02 })),
      actors: { leo: { at: LIFT, face: 15, track: [...P.loop({ t0: 11.55, t1: 14.0, poses: [['holdLow', { lean: 14, headNod: 6, armL: [20, 20, 10, 30] }], ['holdLow', { lean: 18, headNod: 10, armL: [20, 20, 10, 30] }]], every: 8, exprs: ['worried', 'closed'] }), { t: T.grunting, pose: ['stand', { armL: [150, 0, 172, 0], armR: [150, 0, 172, 0], headNod: -8 }], expr: 'furious' }, { t: 13.3, pose: ['holdLow', { lean: 14, headNod: 8 }], expr: 'worried' }] } },
    }),
    cut({ id: 'oneMore', set: 'gym', start: 14.0,
      camera: [{ t: 13.95, ...CAM.oneMore, push: 0.04, arc: 1 }],
      update: P.chain(bells(true), P.camFx({ punch: [[T.okay, 0.04, 0.2], [T.oneMore, 0.07, 0.25]] })),
      actors: { leo: { at: LIFT, face: 10, track: [{ t: 13.95, pose: ['holdLow', { lean: 14, headNod: 8 }], expr: 'worried' }, { t: T.okay, pose: ['stand', { headNod: -4 }], expr: 'skeptical' }, ...press(T.oneMore, 17.1, 8).map((k) => ({ ...k, expr: 'furious' }))] } },
    }),
    cut({ id: 'nobody', set: 'gym', start: 17.1,
      camera: [{ t: 17.05, ...CAM.nobody, push: 0.04, arc: -1 }],
      update: P.chain(bells(true), P.camFx({ punch: [[T.watch, 0.05, 0.2]] })),
      actors: { leo: { at: LIFT, face: 0, track: [{ t: 17.0, pose: ['holdLow', { lean: 14, headNod: 8 }], expr: 'closed' }] } },
    }),
    cut({ id: 'night', set: 'gym', start: 19.0,
      camera: [{ t: 18.95, pos: [1.2, 1.35, 2.6], look: [-0.05, 1.05, -0.8], fov: 52, push: 0.05, arc: 2 }],
      update: P.chain(bells(false), P.camFx({ punch: [[T.dropped, 0.05, 0.2]] })),
      actors: { leo: { at: BENCH, face: 0, track: [{ t: 18.9, pose: ['sit', { headNod: 8 }], expr: 'bored' }, { t: T.dropped, pose: ['sit', { armR: [100, 0, 120, 0] }], expr: 'suspicious' }] } },
    }),
    // magic moment: ShifuCut editor in close-up, phone face-on in the upper 2/3 of the frame
    cut({ id: 'app', set: 'gym', start: T.shifu - 0.05,
      camera: [{ t: T.shifu - 0.1, ...close(0.3), push: 0.015, arc: -0.8 }],
      update: P.chain(bells(false), P.camFx({ punch: [[T.shifu, 0.05, 0.2]] })),
      actors: { leo: { at: BENCH, face: 0, track: [{ t: 21.2, pose: ['sit', { armL: [120, 0, 150, 0], armR: [120, 0, 150, 0] }], expr: 'surprised' }] } },
    }),
    cut({ id: 'cut1', set: 'gym', start: T.cut1 - 0.04,
      camera: [{ t: T.cut1 - 0.1, ...close(-0.4, 3.35), push: 0.02, arc: 0.6 }],
      update: P.chain(bells(false), P.camFx({ hits: [T.cut1], hitAmp: 0.04 })),
      actors: { leo: { at: BENCH, face: 0, track: [{ t: 23.2, pose: 'sit', expr: 'happy' }] } },
    }),
    cut({ id: 'cut2', set: 'gym', start: T.cut2 - 0.04,
      camera: [{ t: T.cut2 - 0.1, ...close(0.4, 3.4), push: 0.02, arc: -0.6 }],
      update: P.chain(bells(false), P.camFx({ hits: [T.cut2], hitAmp: 0.04 })),
      actors: { leo: { at: BENCH, face: 0, track: [{ t: 24.9, pose: 'sit', expr: 'excited' }] } },
    }),
    cut({ id: 'honest', set: 'gym', start: 26.6,
      camera: [{ t: 26.55, ...close(-0.2, 3.45), push: 0.02, arc: 0.8 },
        { t: T.became - 0.1, frames: 14, ...close(0.25, 3.35), push: 0.02, arc: -0.8, ease: 'inOutCubic' }],
      update: P.chain(bells(false), P.camFx({ punch: [[T.line, 0.04, 0.2], [T.hook, 0.05, 0.2]], hits: [T.hook], hitAmp: 0.03 })),
      actors: { leo: { at: BENCH, face: 0, track: [{ t: 26.5, pose: ['sit', { headTilt: 8 }], expr: 'happy' }] } },
    }),
    // ---- C. TRACK: the hook's day (minute three), 90 reels, the crowd, CTA
    cut({ id: 'minute3', set: 'track', start: 30.25,
      camera: [{ t: 30.2, ...CAM.minute3, push: 0.05, arc: 2 }],
      update: P.chain(bells(false), P.camFx({ shake: 0.006, punch: [[T.three, 0.05, 0.2]] })),
      actors: { leo: { at: [0, 0, 0], face: 90, track: [...P.loop({ t0: 30.2, t1: T.i - 0.05, poses: [['runA', { lean: 26, headNod: 12 }], ['runB', { lean: 26, headNod: 12 }]], every: 7, expr: 'worried' })] } },
    }),
    cut({ id: 'didnt', set: 'track', start: T.i - 0.05,
      camera: [{ t: T.i - 0.1, pos: [3.0, 0.7, 1.3], look: [0, 1.25, 0], fov: 54, push: 0.06, arc: -3 }],
      update: P.chain(bells(false), P.camFx({ shake: 0.01, hits: [T.didnt], hitAmp: 0.05, dutch: -4, punch: [[T.didnt, 0.08, 0.25]] })),
      actors: { leo: { at: [0, 0, 0], face: 90, track: [...runLoop(T.i - 0.1, 32.9).map((k) => ({ ...k, expr: 'furious' }))] } },
    }),
    cut({ id: 'board', set: 'track', start: 32.9,
      camera: [{ t: 32.85, pos: [-3.2, 1.5, 3.6], look: [6.5, 4.6, -6.5], fov: 58, push: 0.04, arc: -1.5 },
        { t: T.ninety4 - 0.3, frames: 16, pos: [-0.6, 3.0, 2.8], look: [8.2, 3.7, -7.8], fov: 56, push: 0.04, arc: 1, ease: 'inOutCubic' }],
      update: P.chain(bells(false), P.camFx({ punch: [[T.ninety3, 0.04, 0.2], [T.reels, 0.06, 0.2]] })),
      actors: { leo: { at: [0, 0, 0], face: 140, track: [{ t: 32.8, pose: ['hips', { headNod: -10, headTurn: 10 }], expr: 'happy' }] } },
    }),
    cut({ id: 'crowd', set: 'track', start: 35.6,
      camera: [{ t: 35.55, ...CAM.crowd, push: 0.04, arc: 2.5 }],
      update: P.chain(bells(false), P.camFx({ shake: 0.006, punch: [[T.thousands, 0.06, 0.25]] })),
      actors: { leo: { at: [0, 0, 0], face: 90, track: [...runLoop(35.5, 37.9).map((k) => ({ ...k, expr: 'excited' }))] } },
    }),
    cut({ id: 'end', set: 'track', start: 37.9,
      camera: [{ t: 37.85, ...CAM.end, push: 0.03, arc: -0.8 }],
      update: P.chain(bells(false), P.camFx({ punch: [[T.dayOne, 0.05, 0.25]], hits: [T.key + 0.05], hitAmp: 0.03 })),
      actors: { leo: { at: [0, 0, 0], face: 35, track: [{ t: 37.8, pose: 'stand', expr: 'happy' }, { t: T.your, pose: 'pointFwd', expr: 'excited' }, { t: T.comment, pose: 'hips', expr: 'smug' }] } },
    }),
  ], [0, 6.4, 30.25]),

  fx: [
    fx.flash({ t: T.marathon, frames: 3, strength: 0.22, bloom: 0.3, color: '#fff0d0' }),
    fx.flash({ t: T.cut1, frames: 3, strength: 0.18, bloom: 0.3, color: '#ffd0d0' }),
    fx.flash({ t: T.didnt, frames: 3, strength: 0.2, bloom: 0.3, color: '#ffe8c0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.24, bloom: 0.3, color: '#ffe6b0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.3,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 17.1, gainDb: -4 }, { t: T.shifu, gainDb: 0 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.minutes, file: 'audio/fail.wav', peakDb: -16 },
      { t: T.minutes + 0.05, file: 'audio/thud.wav', peakDb: -18 },
      { t: 3.36, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.day90, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.marathon, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.marathon + 0.05, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: 6.4, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.filmed, file: 'audio/shutter.wav', peakDb: -19 },
      { t: 8.4, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.workout, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.eighty, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.heavy, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.breathing, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.grunting, file: 'audio/punch.wav', peakDb: -17 },
      { t: T.okay, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.oneMore, file: 'audio/pop.wav', peakDb: -19 },
      { t: T.nobody, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.watch, file: 'audio/fail.wav', peakDb: -18 },
      { t: 19.0, file: 'audio/swoosh.wav', peakDb: -21 },
      { t: T.dropped, file: 'audio/click.wav', peakDb: -18 },
      { t: T.shifu, file: 'audio/poof.wav', peakDb: -17 },
      { t: T.breathing2, file: 'audio/click.wav', peakDb: -21 },
      { t: T.cut1, file: 'audio/snip.wav', peakDb: -13 },
      { t: T.rest, file: 'audio/click.wav', peakDb: -21 },
      { t: T.cut2, file: 'audio/snip.wav', peakDb: -13 },
      { t: T.line, file: 'audio/ding.wav', peakDb: -17 },
      { t: T.became, file: 'audio/swoosh.wav', peakDb: -19 },
      { t: T.hook, file: 'audio/hit.wav', peakDb: -15 },
      { t: 30.25, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.three, file: 'audio/click.wav', peakDb: -19 },
      { t: T.didnt, file: 'audio/boom.wav', peakDb: -14 },
      { t: T.ninety3, file: 'audio/pop.wav', peakDb: -19 },
      { t: T.ninety4, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.reels, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: 35.6, file: 'audio/whoosh.wav', peakDb: -19 },
      { t: T.thousands, file: 'audio/hit.wav', peakDb: -17 },
      { t: T.whats, file: 'audio/bell.wav', peakDb: -17 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -12 },
      { t: T.key + 0.08, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
