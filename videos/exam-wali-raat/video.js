// #8 "Exam khatam hone wali raat" (Raat ka ritual). Voiceover: ElevenLabs Rudra, 47.5 s.
//   node engine/render.mjs videos/exam-wali-raat
import { defineVideo, Set3D, world, fx, orbit, THREE } from 'acs';

// ---------------------------------------------------------------- pure helpers (functions of t)
const F = 30;
// stepped pop-in: 0 before t0, then 0.55 -> 1.18 -> 0.96 -> 1 on consecutive frames
const popS = (t, t0) => { if (t < t0) return 0; const u = (t - t0) * F; return u < 1 ? 0.55 : u < 2 ? 1.18 : u < 3 ? 0.96 : 1; };
// stepped pop-out at t1: 1 -> 1.2 -> 0.45 -> 0
const outS = (t, t1) => { if (t < t1) return 1; const u = (t - t1) * F; return u < 1 ? 1.2 : u < 2 ? 0.45 : 0; };
const bob = (t, a = 0.03, f = 0.6, ph = 0) => Math.sin((t * f + ph) * Math.PI * 2) * a;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const setS = (o, s) => { o.scale.setScalar(Math.max(1e-4, s)); o.visible = s > 0.001; };

// ---------------------------------------------------------------- canvas drawing helpers (page only)
const FONT = 'Arial, Helvetica, sans-serif';
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function txt(g, s, x, y, size, color, { weight = 900, align = 'center', stroke, sw = 0 } = {}) {
  g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle';
  if (stroke) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(s, x, y); }
  g.fillStyle = color; g.fillText(s, x, y);
}
// a flat sign quad; px = canvas pixels per world unit
function sign(w, h, draw, { px = 256, at = [0, 0, 0], rot, glowI = 0, color = '#ffffff', order = 0 } = {}) {
  const tex = world.drawnTexture(Math.round(w * px), Math.round(h * px), draw);
  const material = glowI > 0 ? world.glow({ color, intensity: glowI, map: tex, transparent: true, depthWrite: false }) : world.flat({ map: tex, transparent: true, depthWrite: false });
  const q = world.quad({ size: [w, h], at, rot, material }); q.renderOrder = order;
  return q;
}
function group(at = [0, 0, 0], rotY = 0) { const g = new THREE.Group(); g.position.set(...at); g.rotation.y = rotY; return g; }
function cyl(r1, r2, h, at, color, seg = 24) { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), world.toon({ color })); m.position.set(...at); m.castShadow = true; m.receiveShadow = true; return m; }
function ball(r, at, material) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), material); m.position.set(...at); m.castShadow = true; return m; }

function plant(at, s = 1) {
  const g = group(at); g.scale.setScalar(s);
  g.add(cyl(0.26, 0.2, 0.5, [0, 0.25, 0], '#c4683f'));
  const leaf = world.toon({ color: '#3f9d55' }), leaf2 = world.toon({ color: '#2f7d45' });
  [[0, 0.85, 0, 0.32, leaf], [-0.2, 0.7, 0.1, 0.24, leaf2], [0.22, 0.75, -0.05, 0.26, leaf2], [0.05, 1.1, 0.08, 0.22, leaf]].forEach(([x, y, z, r, m]) => g.add(ball(r, [x, y, z], m)));
  return g;
}
// red stamp X
function stampX(size, at, rotY = 0) {
  return sign(size, size, (g, w, h) => {
    g.lineCap = 'round'; g.strokeStyle = '#2c1821'; g.lineWidth = w * 0.2;
    g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke();
    g.strokeStyle = '#ff3b3b'; g.lineWidth = w * 0.13; g.stroke();
  }, { px: 200, at, rot: [0, rotY, 0], order: 3 });
}
function takeCard(n, at, rotY = 0, w = 0.5) {
  return sign(w, w * 0.78, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, 18); g.fillStyle = '#2c1821'; g.fill();
    rr(g, 14, 14, W - 28, H - 28, 12); g.fillStyle = '#fdf7ec'; g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fdf7ec' : '#2c1821'; g.fillRect(14 + i * (W - 28) / 6, 14, (W - 28) / 6, H * 0.2); }
    txt(g, `TAKE ${n}`, W / 2, H * 0.62, H * 0.3, '#2c1821');
  }, { px: 300, at, rot: [0, rotY, 0] });
}

// ---------------------------------------------------------------- bedroom (night / morning)

// ---------------------------------------------------------------- video-specific helpers
// open book whose right half folds onto the left in 3 stepped frames at tClose
function book(at, rotY, cover, tClose) {
  const g = group(at, rotY);
  const left = group([0, 0, 0]);
  left.add(world.box({ size: [0.34, 0.03, 0.46], at: [-0.17, 0.015, 0], color: cover }));
  left.add(world.box({ size: [0.32, 0.02, 0.44], at: [-0.17, 0.04, 0], color: '#fbf6ea' }));
  const rp = group([0, 0.03, 0]);
  rp.add(world.box({ size: [0.34, 0.03, 0.46], at: [0.17, -0.015, 0], color: cover }));
  rp.add(world.box({ size: [0.32, 0.02, 0.44], at: [0.17, 0.01, 0], color: '#fbf6ea' }));
  g.add(left, rp);
  // a page that keeps flipping while the book is open (world clock)
  const page = group([0, 0.055, 0]);
  page.add(world.quad({ size: [0.31, 0.43], at: [0.16, 0, 0], rot: [-Math.PI / 2, 0, 0], material: world.flat({ color: '#fffdf6', side: THREE.DoubleSide }) }));
  g.add(page);
  g.userData = { rp, page, tClose, y0: at[1] };
  return g;
}
function updateBook(b, t, i) {
  const { rp, page, tClose, y0 } = b.userData;
  const u = Math.floor((t - tClose) * F);
  rp.rotation.z = t < tClose ? 0 : u < 1 ? Math.PI / 2 : Math.PI;     // open -> half -> shut, one frame each
  page.visible = t < tClose;
  page.rotation.z = ((t * 0.9 + i * 0.37) % 1) * Math.PI;
  // fly: a hop after shutting
  const k = (t - tClose) / 0.45;
  b.position.y = y0 + (k > 0 && k < 1 ? Math.sin(k * Math.PI) * (0.35 + i * 0.08) : 0);
}
// canvas sign whose canvas is redrawn when its text changes
function liveSign(w, h, px, at, draw0) {
  const tex = world.drawnTexture(Math.round(w * px), Math.round(h * px), draw0);
  const q = world.quad({ size: [w, h], at, material: world.flat({ map: tex, transparent: true, depthWrite: false }) });
  q.userData = { tex, key: null };
  return q;
}
function redraw(q, key, draw) {
  if (q.userData.key === key) return;
  q.userData.key = key;
  const c = q.userData.tex.image, g = c.getContext('2d');
  g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height);
  q.userData.tex.needsUpdate = true;
}
const timerDraw = (s) => (g, w, h) => {
  rr(g, 6, 6, w - 12, h - 12, 30); g.fillStyle = '#2c1821'; g.fill();
  rr(g, 18, 18, w - 36, h - 36, 22); g.fillStyle = '#1b1530'; g.fill();
  txt(g, s, w / 2, h * 0.56, h * 0.5, '#7ee0ff');
  txt(g, 'DAS MINUTE', w / 2, h * 0.2, h * 0.13, '#ffd84a');
};
const timerText = (t, t0) => { const left = Math.max(0, 600 - Math.floor(Math.max(0, t - t0))); return `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; };

// ---------------------------------------------------------------- study room (hostel, night)
function study() {
  const set = new Set3D({
    background: '#161a3c', fog: { color: '#262e62', density: 0.02 },
    grade: { vignette: 0.36, vignetteColor: '#0a0d2a', saturation: 1.05, tint: '#eef0ff' },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#e6ebff',
  });
  set.add(world.room({
    w: 7.2, h: 4.2, d: 7.2,
    wall: { map: world.paintedTexture({ base: '#3f6a8a', count: 260, seed: 31 }), tile: 2.4 },
    floor: { map: world.tileTexture({ base: '#b9a58a', n: 4, jitter: 0.04, line: 5 }), tile: 1.6 },
    ceiling: { color: '#2e3d66' }, open: ['front'],
  }));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), world.toon({ color: '#c0584a' }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.3, 0.006, -1.2); rug.receiveShadow = true; set.add(rug);

  // desk against the back wall, books open on it
  set.add(world.box({ size: [2.6, 0.07, 0.95], at: [0.4, 0.78, -3.05], color: '#9b6b4a' }));
  for (const [x, z] of [[-0.8, -3.45], [-0.8, -2.65], [1.6, -3.45], [1.6, -2.65]]) set.add(world.box({ size: [0.07, 0.76, 0.07], at: [x, 0.38, z], color: '#6b4a38' }));
  const books = [
    book([-0.45, 0.82, -3.0], 0.12, '#e94b6a', 16.09),
    book([0.4, 0.82, -2.95], -0.08, '#3fa8a0', 16.15),
    book([1.25, 0.82, -3.05], 0.2, '#7c5cff', 16.21),
  ];
  books.forEach((b) => set.add(b));
  // stacks of shut books on the floor and desk corner
  const stack = (x, z, n, s) => { for (let i = 0; i < n; i++) set.add(world.box({ size: [0.5 * s, 0.09, 0.36 * s], at: [x + ((i * 37) % 7 - 3) * 0.01, 0.045 + i * 0.09, z], rot: [0, (i % 3 - 1) * 0.15, 0], color: ['#f2b33d', '#e94b6a', '#3fa8a0', '#7c5cff', '#f08a3c'][i % 5] })); };
  stack(1.9, -3.25, 4, 0.9); stack(-1.4, -3.1, 3, 1); stack(2.6, -2.6, 6, 1.1);
  // desk lamp
  set.add(cyl(0.12, 0.14, 0.04, [-0.9, 0.83, -3.3], '#2c1821'));
  set.add(cyl(0.02, 0.02, 0.5, [-0.9, 1.08, -3.3], '#2c1821'));
  set.add(cyl(0.06, 0.2, 0.2, [-0.8, 1.35, -3.2], '#f2b33d'));
  set.add(ball(0.07, [-0.8, 1.26, -3.2], world.glow({ color: '#ffd38a', intensity: 2.4 })));
  set.add(fx.lightCone({ at: [-0.8, 1.25, -3.2], length: 0.5, radius: 0.55, color: '#ffcf7a', opacity: 0.35 }));
  set.add(world.spot({ from: [-0.7, 1.4, -3.1], to: [0.4, 0.8, -2.9], color: '#ffc070', intensity: 0.5, angle: 60, penumbra: 0.7 }));

  // window, right part of the back wall
  const win = world.barredWindow({ w: 1.3, h: 1.0, bars: 1, cross: 1, frame: '#2c3566', bar: '#2c3566', glowColor: '#9fb6ff', intensity: 0.8, halo: 0.4 });
  win.position.set(2.45, 2.55, -3.53); set.add(win);
  set.add(ball(0.12, [2.75, 2.78, -3.57], world.glow({ color: '#fffbe8', intensity: 1.8 })));
  const sdir = [-0.25, -0.55, 0.8];
  set.add(world.windowLight({ window: win, dir: sdir, color: '#b9caff', intensity: 0.2 }));
  set.add(fx.lightShaft({ window: win, dir: sdir, length: 5, color: '#c5d4ff', opacity: 0.13, spread: 1.3 }));

  // neon EXAM sign above the desk
  const neonOff = sign(1.5, 0.48, (g, w, h) => txt(g, 'EXAM', w / 2, h / 2, h * 0.72, '#4a6a8a', { stroke: '#22304a', sw: 6 }), { at: [0.4, 3.55, -3.54] });
  const neonOn = sign(1.5, 0.48, (g, w, h) => txt(g, 'EXAM', w / 2, h / 2, h * 0.72, '#ffffff'), { at: [0.4, 3.55, -3.5], glowI: 2.4, color: '#5fe0ff' });
  set.add(neonOff); set.add(neonOn);

  // bed along the left wall, head at the back
  set.add(world.box({ size: [1.5, 0.3, 2.4], at: [-2.75, 0.15, -2.2], color: '#5b3b2e' }));
  set.add(world.box({ size: [1.4, 0.14, 2.3], at: [-2.75, 0.37, -2.2], color: '#f2efe9' }));
  set.add(world.box({ size: [1.42, 0.12, 1.3], at: [-2.75, 0.43, -1.7], color: '#4f7fd1' }));
  set.add(world.box({ size: [0.9, 0.16, 0.4], at: [-2.75, 0.53, -3.15], color: '#ffffff' }));
  const zzz = ['Z', 'z', 'Z'].map((s, i) => { const q = sign(0.3, 0.3, (g, w, h) => txt(g, s, w / 2, h / 2, h * 0.8, '#ffffff', { stroke: '#2c1821', sw: 10 }), { px: 200, at: [-2.4 + i * 0.22, 1.3 + i * 0.3, -2.5] }); set.add(q); return q; });

  // holiday calendar on the back wall next to the bed
  const cal = group([-1.45, 2.55, -3.54]);
  cal.add(sign(1.3, 1.25, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#fdf7ec'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke();
    g.fillStyle = '#3fa8a0'; g.fillRect(8, 8, w - 16, h * 0.24);
    txt(g, 'CHHUTTIYAAN', w / 2, h * 0.13, h * 0.12, '#ffffff'); txt(g, 'DAYS LEFT', w / 2, h * 0.88, h * 0.1, '#2c1821');
  }, { px: 260 }));
  const days = liveSign(1.0, 0.6, 260, [0, -0.05, 0.01], () => {}); days.renderOrder = 2; cal.add(days);
  const calX = stampX(0.9, [0, -0.05, 0.02]); cal.add(calX);
  set.add(cal);

  // TV on the left wall, beanbag in front of it, spinning wall clock above
  set.add(world.box({ size: [0.6, 0.55, 1.6], at: [-3.3, 0.28, 0.6], color: '#5b3b2e' }));
  const tv = group([-3.5, 1.35, 0.6], Math.PI / 2);
  tv.add(world.box({ size: [1.7, 1.0, 0.08], at: [0, 0, -0.04], color: '#1c1a26' }));
  const tvScr = sign(1.6, 0.9, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2a1d66'); gr.addColorStop(1, '#c0584a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    txt(g, 'Netflix', w * 0.06, h * 0.16, h * 0.12, '#ffffff', { align: 'left' });
    txt(g, '3 HRS', w / 2, h * 0.5, h * 0.3, '#ffffff', { stroke: '#2c1821', sw: 10 });
    g.fillStyle = '#ffffff55'; g.fillRect(w * 0.06, h * 0.82, w * 0.88, h * 0.035); g.fillStyle = '#ff4d5e'; g.fillRect(w * 0.06, h * 0.82, w * 0.8, h * 0.035);
    txt(g, 'NEXT EPISODE ▶', w * 0.94, h * 0.92, h * 0.07, '#ffffff', { align: 'right' });
  }, { px: 300, at: [0, 0, 0.002], glowI: 1.05, color: '#ffffff' });
  tv.add(tvScr); set.add(tv);
  set.add(world.spot({ from: [-3.3, 1.35, 0.6], to: [-1.8, 0.6, 0.6], color: '#ff9a8a', intensity: 0.35, angle: 50, penumbra: 0.8 }));
  const bean = new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 16), world.toon({ color: '#f2b33d' }));
  bean.scale.set(1, 0.55, 1); bean.position.set(-1.75, 0.28, 0.7); bean.castShadow = true; bean.receiveShadow = true; set.add(bean);
  const clock = group([-3.55, 2.65, 0.6], Math.PI / 2);
  clock.add(sign(0.55, 0.55, (g, w, h) => { g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#2c1821'; g.stroke(); }, { px: 300 }));
  const hand = new THREE.Group(); hand.position.z = 0.02; hand.add(world.box({ size: [0.03, 0.2, 0.01], at: [0, 0.09, 0], color: '#2c1821', shadow: false })); clock.add(hand);
  set.add(clock);

  // wall chart on the right wall: FREE TIME vs POSTING
  const chart = group([3.56, 2.2, -0.9], -Math.PI / 2);
  chart.add(sign(1.9, 1.6, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#fdf7ec'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke();
    txt(g, 'FREE TIME', w * 0.3, h * 0.9, h * 0.075, '#2c1821'); txt(g, 'POSTING', w * 0.72, h * 0.9, h * 0.075, '#2c1821');
    g.fillStyle = '#2c1821'; g.fillRect(w * 0.08, h * 0.82, w * 0.84, 6);
  }, { px: 260 }));
  const barFree = world.box({ size: [0.5, 1, 0.04], color: '#2fd16f', shadow: false }); barFree.position.set(-0.38, -0.6, 0.03); chart.add(barFree);
  const barPost = world.box({ size: [0.5, 1, 0.04], color: '#ff4d5e', shadow: false }); barPost.position.set(0.4, -0.6, 0.03); chart.add(barPost);
  set.add(chart);

  // tripod + phone facing the creator's talk spot
  const tri = new THREE.Group(); set.add(tri);
  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.015, 0.015, 1.4, [0.4 + Math.sin(a) * 0.22, 0.68, -0.55 + Math.cos(a) * 0.22], '#2c1821', 8); leg.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); tri.add(leg); }
  tri.add(world.box({ size: [0.3, 0.56, 0.03], at: [0.4, 1.62, -0.55], color: '#1c1a26' }));
  const phGlow = world.quad({ size: [0.26, 0.5], at: [0.4, 1.62, -0.57], rot: [0, Math.PI, 0], material: world.glow({ color: '#9fd8ff', intensity: 1.4 }) });
  tri.add(phGlow);
  const rec = ball(0.035, [0.5, 1.86, -0.53], world.glow({ color: '#ff3040', intensity: 2.4 })); tri.add(rec);

  // floating signs used by the shots
  const timer = liveSign(1.3, 0.75, 240, [-1.0, 2.55, -1.9], () => {}); timer.renderOrder = 3; set.add(timer);
  const qcard = (s, c, y) => { const q = sign(1.3, 0.32, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2); g.fillStyle = '#2c1821'; g.fill(); rr(g, 12, 12, w - 24, h - 24, h / 2 - 8); g.fillStyle = c; g.fill(); txt(g, s, w / 2, h / 2, h * 0.38, '#2c1821'); }, { px: 260, at: [1.3, y, -1.9], rot: [0, -0.2, 0], order: 3 }); set.add(q); return q; };
  const qs = [qcard('KYA PADHA?', '#ffe066', 2.95), qcard('SABSE MUSHKIL?', '#ff9ac8', 2.5), qcard('KAUNSA TRICK?', '#7ee0ff', 2.05)];
  const flip = liveSign(1.8, 0.5, 240, [0.4, 2.75, -1.9], () => {}); flip.renderOrder = 3; set.add(flip);
  const flipDraw = (b) => (g, w, h) => { rr(g, 5, 5, w - 10, h - 10, 20); g.fillStyle = b ? '#2fd16f' : '#2c1821'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, b ? 'CONTENT SHURU' : 'EXAM KHATAM', w / 2, h / 2, h * (b ? 0.38 : 0.44), b ? '#2c1821' : '#ffffff'); };
  set.add(fx.burst({ at: [0.4, 2.75, -1.7], t0: 38.86, count: 50, speed: 2.6, gravity: 2, life: 0.9, color: '#c8ffd8', dir: [0, 0.3, 1], cone: 1.3, mote: 0.05 }));
  set.add(fx.burst({ at: [0.4, 1.0, -2.95], t0: 16.09, count: 40, speed: 2.2, gravity: 5, life: 0.7, color: '#fff3d0', dir: [0, 1, 0.3], cone: 1.0, mote: 0.04 }));
  const bookmark = group([1.15, 2.3, -1.6]);
  bookmark.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300, order: 3 }));
  set.add(bookmark);

  set.add(plant([-2.9, 0, 2.4], 1.2));
  set.add(plant([2.9, 0, 1.6], 1.0));
  set.add(world.ambient({ sky: '#b9c6ff', ground: '#3a3f7a', intensity: 0.56 }));
  set.add(fx.dust({ center: [0.2, 1.8, -1.6], size: [4, 2.8, 3.5], count: 60, color: '#dfe6ff', mote: 0.026 }));

  const DAYS = [30, 21, 14, 9, 5, 2, 1, 0];
  set.onUpdate((t) => {
    books.forEach((b, i) => updateBook(b, t, i));
    // chart bars
    const fh = 0.05 + 1.0 * easeOut((t - 4.99) / 0.8);
    barFree.scale.y = fh; barFree.position.y = -0.6 + fh / 2;
    const ph = t < 7.68 ? 0.001 : 0.06; barPost.scale.y = ph; barPost.position.y = -0.6 + ph / 2; barPost.visible = t >= 7.68;
    // tv flicker + clock racing through 3 hours
    tvScr.material.color.set('#ffffff').multiplyScalar(0.95 + 0.12 * Math.sin(t * 9) * Math.sin(t * 3.7));
    hand.rotation.z = -t * 6;
    // holiday calendar running out between 12.32 and 13.34
    const di = Math.max(0, Math.min(DAYS.length - 1, Math.floor((t - 12.32) / (1.02 / (DAYS.length - 1)))));
    const d = t < 12.32 ? DAYS[0] : DAYS[di];
    redraw(days, d, (g, w, h) => txt(g, String(d), w / 2, h / 2, h * 0.8, d === 0 ? '#ff4d5e' : '#2c1821'));
    setS(calX, popS(t, 13.34));
    zzz.forEach((q, i) => { const on = t >= 11.8 + i * 0.25 && t < 13.7; setS(q, on ? 1 : 0); q.position.y = 1.3 + i * 0.3 + ((t * 0.4 + i * 0.3) % 1) * 0.25; });
    // recording phone
    tri.visible = t >= 17.3 && t < 24.2;
    rec.visible = t > 17.5 && Math.floor(t * 2) % 2 === 0;
    // timer: das minute, twice
    const tA = t >= 17.6 && t < 24.4, tB = t >= 40.16 && t < 42.74;
    setS(timer, tA ? popS(t, 17.6) : tB ? popS(t, 40.16) : 0);
    if (tA || tB) { const s = timerText(t, tA ? 17.6 : 40.16); redraw(timer, s, timerDraw(s)); }
    timer.position.set(tB ? 1.05 : -1.0, 2.55 + bob(t, 0.03, 0.5), -1.9);
    qs.forEach((q, i) => { setS(q, t < 24.4 ? popS(t, [19.85, 21.29, 23.13][i]) : 0); q.position.y = [2.95, 2.5, 2.05][i] + bob(t, 0.025, 0.6, i * 0.3); });
    const fb = t >= 38.86; redraw(flip, fb, flipDraw(fb));
    setS(flip, t >= 37.71 && t < 40.0 ? (fb ? popS(t, 38.86) : popS(t, 37.71)) : 0);
    setS(bookmark, popS(t, 43.47) * (t < 46.4 ? 1 : outS(t, 46.4)));
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.3 + bob(t, 0.05, 0.5);
    const on = t >= 46.57 && !(t >= 46.64 && t < 46.71);
    neonOn.visible = on; neonOff.visible = !on;
  });
  return set;
}

// ---------------------------------------------------------------- app space (giant ShifuCut phone)
function appSpace() {
  const set = new Set3D({
    background: '#140c2e', fog: { color: '#1e1446', density: 0.03 },
    grade: { vignette: 0.32, vignetteColor: '#07031a', saturation: 1.08 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const fl = world.quad({ size: [40, 40], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: (() => { const t = world.tileTexture({ base: '#2a1d66', grout: '#6a55e6', n: 4, line: 4 }); t.repeat.set(20, 20); return t; })() }) });
  fl.receiveShadow = true; set.add(fl);
  set.add(world.sun({ from: [-4, 8, 6], to: [0, 0, 0], color: '#e8e0ff', intensity: 0.35, area: 10 }));
  set.add(world.ambient({ sky: '#d8d0ff', ground: '#3a2a8a', intensity: 0.6 }));

  const PH = group([0, 2.25, -1.6]);
  PH.add(world.box({ size: [2.15, 4.25, 0.2], color: '#1a1726' }));
  const edge = world.glow({ color: '#8b6cff', intensity: 1.6 });
  [[0, 2.13, 2.2, 0.04], [0, -2.13, 2.2, 0.04], [1.08, 0, 0.04, 4.3], [-1.08, 0, 0.04, 4.3]].forEach(([x, y, w, h]) => PH.add(world.box({ size: [w, h, 0.22], at: [x, y, 0], material: edge, shadow: false })));
  const SW = 1.92, SH = 3.95;
  const header = (g, w, h) => { g.fillStyle = '#0f0b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c5cff'; g.fillRect(0, 0, w, h * 0.1); txt(g, 'ShifuCut', w / 2, h * 0.055, h * 0.05, '#ffffff'); };
  const screens = [
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'RAW VIDEO', w / 2, h * 0.4, h * 0.055, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#cbbcff'); },
    (g, w, h) => { header(g, w, h); txt(g, 'AUTO CUT', w / 2, h * 0.3, h * 0.07, '#ffffff'); txt(g, '✂', w / 2, h * 0.45, h * 0.12, '#ff8ac6'); rr(g, w * 0.1, h * 0.62, w * 0.8, h * 0.04, 12); g.fillStyle = '#2b2160'; g.fill(); rr(g, w * 0.1, h * 0.62, w * 0.6, h * 0.04, 12); g.fillStyle = '#2fd16f'; g.fill(); },
    (g, w, h) => { // lined notebook paper
      header(g, w, h); g.fillStyle = '#fffaf0'; g.fillRect(w * 0.05, h * 0.12, w * 0.9, h * 0.84);
      g.strokeStyle = '#9cc6f0'; g.lineWidth = 3; for (let y = h * 0.2; y < h * 0.95; y += h * 0.055) { g.beginPath(); g.moveTo(w * 0.05, y); g.lineTo(w * 0.95, y); g.stroke(); }
      g.strokeStyle = '#f07a8a'; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.16, h * 0.12); g.lineTo(w * 0.16, h * 0.96); g.stroke();
      txt(g, 'EXAM NOTES', w * 0.56, h * 0.165, h * 0.04, '#2c1821');
    },
  ].map((d) => { const q = sign(SW, SH, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  const notes = [['Topic: Thermo', '#ffe066'], ['Sabse mushkil:', '#ff9ac8'], ['Entropy!', '#ff9ac8'], ['Trick: units', '#7ee0ff']].map(([s, c], i) => {
    const q = sign(1.55, 0.3, (g, w, h) => { g.fillStyle = c + 'cc'; rr(g, 6, h * 0.18, w - 12, h * 0.64, 10); g.fill(); txt(g, s, w * 0.06, h / 2, h * 0.5, '#2c1821', { align: 'left', weight: 800 }); }, { px: 260, at: [0.08, 1.15 - i * 0.42, 0.12], order: 2 });
    PH.add(q); return q;
  });
  set.add(PH);
  set.add(fx.burst({ at: [0, 1.8, -1.3], t0: 32.75, count: 50, speed: 2.6, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));

  // timeline: one long talk with fillers
  const TL = group([0, 1.05, -0.45]);
  TL.add(world.box({ size: [3.6, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => { const g2 = new THREE.Group(); g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.42, '#ffffff'); }, { px: 300, at: [0, 0, 0.04], order: 2 })); TL.add(g2); return g2; };
  const greens = [seg(0.62, '#2fd16f', 'TALK'), seg(0.62, '#2fd16f', 'TALK'), seg(0.62, '#2fd16f', 'TALK'), seg(0.5, '#2fd16f', 'TALK')];
  const reds = [seg(0.32, '#ff4d5e', 'UMM'), seg(0.32, '#ff4d5e', 'AAH'), seg(0.36, '#ff4d5e', 'PAUSE')];
  const before = { g: [-1.45, -0.47, 0.51, 1.43], r: [-0.96, 0.02, 1.0] };
  const after = { g: [-0.93, -0.31, 0.31, 0.87] };
  set.add(TL);
  reds.forEach((_, i) => set.add(fx.burst({ at: [before.r[i], 1.05, -0.35], t0: 29.98 + i * 0.07, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));
  // the long talk card flying in
  const talk = sign(0.9, 0.55, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 20); g.fillStyle = '#2c1821'; g.fill(); rr(g, 16, 16, w - 32, h - 32, 14); g.fillStyle = '#f08a3c'; g.fill(); txt(g, '10 MIN', w / 2, h * 0.42, h * 0.3, '#ffffff'); txt(g, 'RAW TALK', w / 2, h * 0.74, h * 0.16, '#2c1821'); }, { px: 260, order: 2 });
  set.add(talk);
  // reels splitting out of the talk
  const reels = [0, 1, 2].map((i) => {
    const r = sign(0.6, 1.0, (g, w, h) => {
      rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#2c1821'; g.fill();
      rr(g, 16, 16, w - 32, h - 32, 18); g.fillStyle = ['#7c5cff', '#f08a3c', '#3fa8a0'][i]; g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.4, h * 0.36); g.lineTo(w * 0.66, h * 0.46); g.lineTo(w * 0.4, h * 0.56); g.fill();
      txt(g, `REEL ${i + 1}`, w / 2, h * 0.76, h * 0.08, '#ffffff');
      g.fillStyle = '#2fd16f'; g.beginPath(); g.arc(w * 0.78, h * 0.14, w * 0.11, 0, 7); g.fill(); txt(g, '✓', w * 0.78, h * 0.145, w * 0.15, '#ffffff');
    }, { px: 300, at: [0, 0, 0], rot: [0, 0, (1 - i) * 0.08], order: 3 });
    set.add(r); return r;
  });
  const toks = [[-2.0, 2.9, 1.6, '#7c5cff'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#3fa8a0'], [1.6, 0.5, 2.4, '#e94b6a'], [-4.6, 2.2, 1.0, '#ffd84a'], [4.8, 2.6, 0.8, '#7c5cff']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    const si = t < 29.4 ? 0 : t < 31.0 ? 1 : 2;
    screens.forEach((q, i) => { q.visible = i === si; });
    notes.forEach((q, i) => setS(q, popS(t, [31.07, 31.74, 32.24, 32.75][i])));
    const k = easeOut((t - 30.05) / 0.45);
    greens.forEach((g2, i) => { g2.position.x = before.g[i] + (after.g[i] - before.g[i]) * k; });
    reds.forEach((g2, i) => {
      g2.position.x = before.r[i];
      const hit = 29.4 + i * 0.18;
      const flash = t >= hit && (t - hit) * F < 3 ? 1.15 : 1;
      setS(g2, outS(t, 29.98 + i * 0.07) * flash);
      g2.position.y = t >= hit && t < 29.98 ? Math.sin(t * 40 + i) * 0.015 : 0;
    });
    // talk card flies from upper left into the phone, lands 28.51
    const t0 = 27.9, u = clamp01((t - t0) / 0.6), e = u * u;
    talk.visible = t >= 27.4 && t < 28.51;
    talk.position.set(-3.0 + 3.0 * e, 3.6 - 1.0 * e + Math.sin(u * Math.PI) * 0.4, 1.0 - 2.4 * e);
    talk.scale.setScalar(1 - 0.5 * e); talk.rotation.z = (1 - u) * 0.5;
    // reels rise out of the timeline
    reels.forEach((r, i) => {
      const tr = [35.51, 35.76, 36.07][i], v = easeOut((t - tr) / 0.35);
      r.visible = t >= tr;
      r.position.set((i - 1) * 0.95 * v, 1.05 + 1.5 * v + bob(t, 0.03, 0.5, i * 0.3), -0.25 + 0.1 * i);
      r.scale.setScalar(0.3 + 0.7 * v);
    });
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- the video
export default defineVideo({
  cast: {
    creator: { body: { color: '#f08a3c', pattern: 'buttons', accent: '#fff3e0' }, hair: { style: 'bowl', color: '#24181c' }, expr: 'neutral' },
    junior: { size: 0.42, body: { color: '#4f7fd1', pattern: 'stripes', accent: '#ffffff', count: 3 }, hair: { style: 'cap', color: '#3a2a20' }, expr: 'worried' },
  },
  props: {
    phone: () => {
      const g = new THREE.Group();
      g.add(world.box({ size: [0.13, 0.24, 0.025], at: [0, 0.1, 0.02], color: '#1c1a26' }));
      g.add(world.quad({ size: [0.11, 0.21], at: [0, 0.1, 0.034], material: world.glow({ color: '#9fd8ff', intensity: 1.2 }) }));
      return world.outlineProp(g, { width: 0.008 });
    },
  },
  sets: { study, app: appSpace },

  shots: [
    { // 0.0 Exam ke baad wali raat, yeh mauka mat chhodna.
      id: 'open', set: 'study', start: 0,
      camera: [
        orbit({ t: 0, target: [0.4, 0.9, -3.0], dist: 1.8, yaw: 8, pitch: 32, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 1.45, frames: 16, target: [1.2, 1.4, -2.4], dist: 4.6, yaw: -16, pitch: 6, push: 0.04, arc: -2 }),
      ],
      actors: { creator: { at: [2.0, 0, -2.2], face: -25, track: [
        { t: 0, pose: 'think', expr: 'bored' },
        { t: 1.56, pose: 'stand', expr: 'surprised' },
        { t: 1.97, pose: 'stretch', expr: 'closed' },
        { t: 2.79, pose: 'cheer', expr: 'excited' },
      ] } },
    },
    { // 3.72 Kyunki saal mein sabse zyada free time ... sabse kam posting
      id: 'chart', set: 'study', start: 3.6, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 3.4, target: [3.0, 1.75, -0.4], dist: 4.6, yaw: -58, pitch: 3, fov: 58, push: 0.04, arc: 1.6 }),
        orbit({ t: 7.5, frames: 12, target: [3.35, 1.85, -0.9], dist: 2.4, yaw: -76, pitch: 0, push: 0.05, arc: -1.6 }),
      ],
      actors: { creator: { at: [2.55, 0, 0.3], face: -55, track: [
        { t: 3.4, pose: ['crossed', { headTurn: 45 }], expr: 'neutral' },
        { t: 4.99, pose: ['mirror', ['point', { headTurn: 45 }]], expr: 'excited' },
        { t: 6.23, pose: 'cheer', expr: 'happy' },
        { t: 7.68, pose: 'shrug', expr: 'sad' },
        { t: 8.84, pose: ['hips', { headTurn: 30 }], expr: 'skeptical' },
      ] } },
    },
    { // 9.92 Teen ghante Netflix
      id: 'tv', set: 'study', start: 9.85, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 9.7, target: [-2.4, 1.2, 0.6], dist: 3.8, yaw: 30, pitch: 6, fov: 58, push: 0.05, arc: 2 }),
      ],
      actors: { creator: { at: [-1.75, 0.1, 0.75], face: 15, track: [
        { t: 9.7, pose: ['sitSlump', { headTurn: -45 }], expr: 'bored' },
        { t: 10.41, pose: ['sitSlump', { headTurn: -45, headTilt: 10 }], expr: 'happy' },
      ] } },
    },
    { // 11.59 phir neend, phir chhuttiyaan khatam.
      id: 'sleep', set: 'study', start: 11.55, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 11.4, target: [-2.2, 1.4, -2.4], dist: 3.6, yaw: 28, pitch: 18, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 12.25, frames: 10, target: [-1.6, 2.2, -3.2], dist: 2.6, yaw: 18, pitch: 4, push: 0.05, arc: 1.5 }),
      ],
      actors: { creator: { at: [-2.75, 0.5, -1.4], face: 0, track: [
        { t: 11.4, pose: ['stand', { ground: false }], expr: 'closed', rot: [-90, 0, 0] },
        { t: 13.34, pose: ['shock', { ground: false }], expr: 'surprised', rot: [-90, 0, 0] },
      ] } },
    },
    { // 13.70 Is baar ek kaam karo. Kitaabein band karne se pehle
      id: 'books', set: 'study', start: 13.65, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 13.5, target: [1.2, 1.4, -2.4], dist: 4.6, yaw: -16, pitch: 7, fov: 58, push: 0.04, arc: 2 }),
        orbit({ t: 15.7, frames: 10, target: [0.4, 1.0, -3.0], dist: 2.2, yaw: 0, pitch: 24, push: 0.05, arc: -1.5 }),
        orbit({ t: 16.55, frames: 12, target: [0.9, 1.4, -2.5], dist: 3.6, yaw: -16, pitch: 8, push: 0.04, arc: 2 }),
      ],
      actors: { creator: { at: [2.0, 0, -2.2], face: -25, track: [
        { t: 13.5, pose: 'pointUp', expr: 'smug' },
        { t: 14.87, pose: ['mirror', 'point'], expr: 'happy' },
        { t: 16.09, pose: 'shock', expr: 'surprised' },
        { t: 16.3, pose: 'cheer', expr: 'excited' },
      ] } },
    },
    { // 17.60 das minute bolo. Is exam mein kya padha. Kya sabse mushkil laga. Kaunsa trick kaam aaya.
      id: 'talk', set: 'study', start: 17.45, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 17.3, target: [0.4, 1.8, -1.9], dist: 4.4, yaw: 32, pitch: 4, fov: 58, push: 0.04, arc: -2 }),
        orbit({ t: 19.7, frames: 10, target: [0.95, 2.1, -1.9], dist: 3.9, yaw: 16, pitch: 2, push: 0.04, arc: 1.5 }),
        orbit({ t: 22.6, frames: 10, target: [0.85, 2.0, -1.9], dist: 4.3, yaw: 8, pitch: 4, push: 0.04, arc: -1.5 }),
      ],
      actors: { creator: { at: [0.4, 0, -1.9], face: 0, track: [
        { t: 17.3, pose: 'stand', expr: 'happy' },
        { t: 17.6, pose: 'pointUp', expr: 'excited' },
        { t: 18.77, pose: 'point', expr: 'happy' },
        { t: 19.85, pose: 'think', expr: 'skeptical' },
        { t: 20.79, pose: 'facepalm', expr: 'worried' },
        { t: 21.87, pose: 'shrug', expr: 'happy' },
        { t: 22.69, pose: 'pointUp', expr: 'smug' },
        { t: 23.77, pose: 'cheer', expr: 'excited' },
      ], talk: [[18.77, 19.95], [20.79, 21.95], [22.69, 23.95]] } },
    },
    { // 24.26 Bilkul raw, jaise junior ko samjha rahe ho.
      id: 'junior', set: 'study', start: 24.2, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 24.05, target: [1.0, 1.15, -1.3], dist: 3.9, yaw: -6, pitch: 6, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 26.3, frames: 12, target: [1.4, 1.0, -1.3], dist: 2.9, yaw: -20, pitch: 4, push: 0.04, arc: -1.6 }),
      ],
      actors: {
        creator: { at: [0.4, 0, -1.5], face: 45, track: [
          { t: 24.05, pose: 'point', expr: 'happy' },
          { t: 25.29, pose: 'holdOut', expr: 'excited' },
          { t: 26.38, pose: 'pointUp', expr: 'happy' },
        ], talk: [[24.26, 27.3]] },
        junior: { at: [1.8, 0, -1.2], face: -50, track: [
          { t: 24.05, pose: 'think', expr: 'worried' },
          { t: 25.66, pose: ['think', { headTilt: 12 }], expr: 'skeptical' },
          { t: 26.38, pose: 'cheer', expr: 'excited' },
        ] },
      },
    },
    { // 27.44 Phir ShifuCut pe daal do. Fillers kat jaate hain,
      id: 'import', set: 'app', start: 27.4, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 27.25, target: [0.3, 2.0, -1.0], dist: 5.6, yaw: 12, pitch: 5, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 29.25, frames: 10, target: [0, 1.15, -0.5], dist: 2.9, yaw: 8, pitch: 10, push: 0.04, arc: 2 }),
      ],
      actors: { creator: { at: [1.4, 0, -0.3], face: -35, track: [
        { t: 27.25, pose: ['point', { headTurn: -25 }], expr: 'excited' },
        { t: 28.51, pose: 'cheer', expr: 'happy' },
        { t: 29.4, pose: 'hips', expr: 'smug' },
      ] } },
    },
    { // 30.76 notes jaisi captions lag jaati hain.
      id: 'notes', set: 'app', start: 30.7, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 30.55, target: [0, 2.3, -1.5], dist: 3.9, yaw: 8, pitch: 0, fov: 58, push: 0.07, arc: -1.8 })],
      actors: { creator: { at: [1.45, 0, -0.6], face: -30, track: [{ t: 30.55, pose: ['pointUp', { headTurn: -30 }], expr: 'happy' }, { t: 32.24, pose: 'cheer', expr: 'excited' }] } },
    },
    { // 33.25 Aur jo das minute ki baat thi... woh do teen reels ban jaati hai.
      id: 'reels', set: 'app', start: 33.2, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 33.05, target: [0, 1.4, -0.6], dist: 3.6, yaw: -8, pitch: 8, fov: 58, push: 0.04, arc: 1.8 }),
        orbit({ t: 35.3, frames: 12, target: [0, 2.2, -0.5], dist: 4.4, yaw: 6, pitch: 2, push: 0.045, arc: -1.8 }),
      ],
      actors: { creator: { at: [1.75, 0, 0.2], face: -30, track: [
        { t: 33.05, pose: 'think', expr: 'skeptical' },
        { t: 35.51, pose: 'shock', expr: 'surprised' },
        { t: 36.07, pose: 'cheer', expr: 'excited' },
        { t: 36.75, pose: 'armsUp' },
      ] } },
    },
    { // 37.71 Exam khatam, content shuru.
      id: 'switch', set: 'study', start: 37.6, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 37.45, target: [0.4, 2.0, -1.9], dist: 4.4, yaw: 16, pitch: 3, fov: 58, push: 0.05, arc: -2 }),
      ],
      actors: { creator: { at: [0.4, 0, -1.9], face: 0, track: [
        { t: 37.45, pose: 'crossed', expr: 'neutral' },
        { t: 38.86, pose: 'cheer', expr: 'excited' },
        { t: 39.16, pose: 'armsUp' },
      ] } },
    },
    { // 39.90 Bas das minute, exam wali raat.
      id: 'bas', set: 'study', start: 39.85, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 39.7, target: [0.5, 1.8, -2.2], dist: 4.4, yaw: -18, pitch: 5, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 41.3, frames: 12, target: [0.4, 2.0, -2.4], dist: 3.3, yaw: -8, pitch: 2, push: 0.045, arc: -1.6 }),
      ],
      actors: { creator: { at: [0.4, 0, -1.9], face: 0, track: [
        { t: 39.7, pose: 'holdLow', expr: 'smug', hold: { R: 'phone' } },
        { t: 40.16, pose: 'holdUp', expr: 'happy' },
        { t: 41.38, pose: ['holdUp', { headTurn: -15 }], expr: 'excited' },
      ] } },
    },
    { // 42.74 Yeh video save kar lo ... comment mein EXAM likho.
      id: 'cta', set: 'study', start: 42.7, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 42.55, target: [0.5, 1.9, -1.9], dist: 4.0, yaw: 10, pitch: 2, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 46.2, frames: 10, target: [0.4, 2.45, -2.4], dist: 5.0, yaw: 4, pitch: -1, push: 0.06, arc: 1.5 }),
      ],
      actors: { creator: { at: [0.4, 0, -1.9], face: 0, track: [
        { t: 42.55, pose: 'pointFwd', expr: 'happy', hold: {} },
        { t: 43.47, pose: ['mirror', 'pointUp'], expr: 'excited' },
        { t: 44.48, pose: 'pointFwd', expr: 'smug' },
        { t: 45.56, pose: ['pointUp', { headTurn: -10 }], expr: 'excited' },
        { t: 46.94, pose: 'cheer', expr: 'happy' },
      ] } },
    },
  ],

  fx: [
    fx.flash({ t: 38.86, frames: 4, strength: 0.3, bloom: 0.5, color: '#d8ffe4' }),
    fx.flash({ t: 46.57, frames: 4, strength: 0.4, bloom: 0.6, color: '#c8f4ff' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 39.85, gainDb: -6 }, { t: 46.5, gainDb: 0 }] },
    sfx: [
      { t: 1.56, file: 'audio/click.wav', peakDb: -24 },
      { t: 2.79, file: 'audio/pop.wav', peakDb: -22 },
      { t: 4.99, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 7.68, file: 'audio/fail.wav', peakDb: -20 },
      { t: 10.41, file: 'audio/click.wav', peakDb: -22 },
      { t: 11.8, file: 'audio/bubble.wav', peakDb: -24 },
      { t: 13.34, file: 'audio/thud.wav', peakDb: -14 },
      { t: 15.14, file: 'audio/pop.wav', peakDb: -22 },
      { t: 16.09, file: 'audio/boom.wav', peakDb: -13 },
      { t: 17.6, file: 'audio/bell.wav', peakDb: -22 },
      { t: 18.77, file: 'audio/shutter.wav', peakDb: -24 },
      { t: 19.85, file: 'audio/pop.wav', peakDb: -22 },
      { t: 21.29, file: 'audio/pop.wav', peakDb: -22 },
      { t: 23.13, file: 'audio/pop.wav', peakDb: -22 },
      { t: 26.38, file: 'audio/ding.wav', peakDb: -20 },
      { t: 27.2, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 28.51, file: 'audio/pop.wav', peakDb: -22 },
      { t: 29.98, file: 'audio/snip.wav', peakDb: -18 },
      { t: 30.02, file: 'audio/poof.wav', peakDb: -21 },
      { t: 32.75, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 35.51, file: 'audio/pop.wav', peakDb: -22 },
      { t: 35.76, file: 'audio/pop.wav', peakDb: -22 },
      { t: 36.07, file: 'audio/pop.wav', peakDb: -22 },
      { t: 37.12, file: 'audio/ding.wav', peakDb: -18 },
      { t: 37.45, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 38.86, file: 'audio/hit.wav', peakDb: -13 },
      { t: 40.16, file: 'audio/click.wav', peakDb: -24 },
      { t: 43.47, file: 'audio/pop.wav', peakDb: -21 },
      { t: 46.57, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
