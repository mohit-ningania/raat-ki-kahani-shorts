// #6 "Salary day" (Raat ka ritual). Voiceover: ElevenLabs Rudra, 50.9 s.
import { defineVideo, Set3D, world, fx, orbit, THREE } from 'acs';

// ---------------------------------------------------------------- beat times (from words.json)
const T = {
  sms: 0.25, editor: 0.70, hazaar: 1.86, dekh: 3.45,
  mahine: 4.5, paise: 6.52, late: 8.70,
  bolta: 10.27, kalPakka: 10.94, kalNahi: 12.21,
  socho: 14.28, bulb: 17.48,
  raw: 19.07, umm: 20.97, aah: 21.26, retakes: 21.89, kaat: 23.04, captions: 24.86, khud: 25.26,
  check: 27.10, post: 27.63,
  plans: 28.93, price: 31.02, badal: 34.82,
  asli: 36.27, waqt: 38.41,
  reel: 39.79, aaj: 40.44, kalX: 42.18,
  stop: 43.23, tryKaro: 45.0,
  save: 46.95, keyword: 49.89,
};

// ---------------------------------------------------------------- pure helpers (functions of t)
const F = 30;
// stepped pop-in: 0 before t0, then 0.55 -> 1.18 -> 0.96 -> 1 on consecutive frames
const popS = (t, t0) => { if (t < t0) return 0; const u = (t - t0) * F; return u < 1 ? 0.55 : u < 2 ? 1.18 : u < 3 ? 0.96 : 1; };
// stepped pop-out at t1: 1 -> 1.2 -> 0.45 -> 0
const outS = (t, t1) => { if (t < t1) return 1; const u = (t - t1) * F; return u < 1 ? 1.2 : u < 2 ? 0.45 : 0; };
const bob = (t, a = 0.03, f = 0.6, ph = 0) => Math.sin((t * f + ph) * Math.PI * 2) * a;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const easeInOut = (x) => { x = clamp01(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
const setS = (o, s) => { o.scale.setScalar(Math.max(1e-4, s)); o.visible = s > 0.001; };
const lerp3 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u];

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
  }, { px: 200, at, rot: [0, rotY, 0], order: 4 });
}
function pill(w, h, label, { at = [0, 0, 0], rotY = 0, bg = '#2c1821', fg = '#ffffff', order = 3 } = {}) {
  return sign(w, h, (g, W, H) => {
    rr(g, 4, 4, W - 8, H - 8, H / 2 - 4); g.fillStyle = bg; g.fill();
    g.font = `900 ${H * 0.52}px ${FONT}`; const fs = Math.min(H * 0.52, H * 0.52 * (W * 0.84) / g.measureText(label).width);
    txt(g, label, W / 2, H / 2, fs, fg);
  }, { px: 260, at, rot: [0, rotY, 0], order });
}
// one banknote (green, "₹500")
function noteDraw(g, w, h) {
  rr(g, 3, 3, w - 6, h - 6, 10); g.fillStyle = '#2c1821'; g.fill();
  rr(g, 10, 10, w - 20, h - 20, 6); g.fillStyle = '#7fd38a'; g.fill();
  g.strokeStyle = '#3f9a5a'; g.lineWidth = 4; rr(g, 20, 20, w - 40, h - 40, 4); g.stroke();
  g.fillStyle = '#b8f0be'; g.beginPath(); g.arc(w * 0.74, h / 2, h * 0.26, 0, 7); g.fill();
  txt(g, '₹500', w * 0.36, h / 2, h * 0.42, '#1f5a34');
}
function bubble(w, h, label, fill = '#fdf7ec', color = '#2c1821', at = [0, 0, 0], rotY = 0, tailRight = false) {
  return sign(w, h, (g, W, H) => {
    g.fillStyle = '#2c1821'; rr(g, 6, 6, W - 12, H * 0.75, 40); g.fill();
    g.beginPath(); const tx = tailRight ? 0.7 : 0.3; g.moveTo(W * tx, H * 0.7); g.lineTo(W * (tx + (tailRight ? 0.08 : -0.08)), H * 0.97); g.lineTo(W * (tx + (tailRight ? -0.18 : 0.18)), H * 0.75); g.fill();
    g.fillStyle = fill; rr(g, 16, 16, W - 32, H * 0.75 - 20, 32); g.fill();
    g.font = `900 ${H * 0.26}px ${FONT}`; const fs = Math.min(H * 0.26, H * 0.26 * (W * 0.8) / g.measureText(label).width);
    txt(g, label, W / 2, H * 0.41, fs, color);
  }, { px: 300, at, rot: [0, rotY, 0], order: 3 });
}

// ---------------------------------------------------------------- the flat (creator + editor, night)
const HAND = [-0.45, 1.25, 0.25];          // roughly the creator's right hand in the flat
const WIN = [-2.7, 2.2, -3.4];             // the window the money flies out of
function flat() {
  const set = new Set3D({
    background: '#1a1430', fog: { color: '#2a2048', density: 0.02 },
    grade: { vignette: 0.32, vignetteColor: '#0d0820', saturation: 1.06 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#f6f0ff',
  });
  set.add(world.room({
    w: 8, h: 7, d: 7,
    wall: { map: world.paintedTexture({ base: '#3d6a8a', count: 260, seed: 61 }), tile: 2.4 },
    floor: { map: world.plankTexture({ base: '#8a5f3c', planks: 5 }), tile: 2 },
    ceiling: { color: '#2b3550' }, open: ['front'],
  }));
  // night window (back wall, left)
  const win = world.barredWindow({ w: 1.6, h: 1.3, bars: 1, cross: 1, frame: '#e8e0d0', bar: '#e8e0d0', glowColor: '#3a4f9a', intensity: 0.9, halo: 0.3 });
  win.position.set(WIN[0], WIN[1], -3.47); set.add(win);
  const moon = ball(0.16, [WIN[0] + 0.4, WIN[1] + 0.3, -3.6], world.glow({ color: '#fff3c8', intensity: 1.6 })); set.add(moon);

  // bank SMS on the back wall
  const sms = group([-0.35, 2.9, -3.42]);
  sms.add(sign(2.3, 1.05, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 34); g.fillStyle = '#2c1821'; g.fill();
    rr(g, 14, 14, w - 28, h - 28, 26); g.fillStyle = '#fdf7ec'; g.fill();
    g.fillStyle = '#2f7fd1'; g.beginPath(); g.arc(h * 0.3, h * 0.3, h * 0.13, 0, 7); g.fill();
    txt(g, 'BANK', h * 0.3, h * 0.3, h * 0.07, '#ffffff');
    txt(g, 'NEW SMS', h * 0.5, h * 0.3, h * 0.1, '#6a6070', { align: 'left' });
    txt(g, 'SALARY CREDITED', w / 2, h * 0.6, h * 0.17, '#1f8a4a');
    txt(g, '✓', w * 0.9, h * 0.3, h * 0.2, '#2fd16f');
  }, { px: 240, order: 1 }));
  set.add(sms);

  // calendar (back wall, right): months flip, then KAL pages flip forever
  const CAL = [1.95, 2.8, -3.42];
  const cal = group(CAL);
  cal.add(sign(1.2, 1.3, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#2c1821'; g.fill(); rr(g, 12, 12, w - 24, h - 24, 12); g.fillStyle = '#fdf7ec'; g.fill(); g.fillStyle = '#e94b6a'; g.fillRect(12, 12, w - 24, h * 0.22); for (const x of [0.3, 0.7]) { g.fillStyle = '#2c1821'; g.fillRect(w * x - 6, 0, 12, h * 0.12); } }, { px: 240, order: 1 }));
  const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG'];
  const monthFaces = MONTHS.map((m) => { const q = sign(1.0, 0.8, (g, w, h) => { txt(g, m, w / 2, h * 0.32, h * 0.34, '#2c1821'); txt(g, '1', w / 2, h * 0.75, h * 0.3, '#e94b6a'); }, { px: 240, at: [0, -0.15, 0.01], order: 2 }); cal.add(q); return q; });
  const kalFace = sign(1.0, 0.8, (g, w, h) => { txt(g, 'KAL', w / 2, h * 0.5, h * 0.46, '#2c1821'); }, { px: 240, at: [0, -0.15, 0.01], order: 2 });
  cal.add(kalFace);
  // a page that tears off the top, pivoting at the top edge
  const pagePivot = group([0, 0.42, 0.03]);
  const page = sign(1.0, 0.9, (g, w, h) => { g.fillStyle = '#fdf7ec'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8bca8'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); txt(g, 'KAL', w / 2, h * 0.55, h * 0.4, '#2c1821'); }, { px: 240, at: [0, -0.45, 0], order: 3 });
  pagePivot.add(page); cal.add(pagePivot);
  set.add(cal);
  // AAJ vs KAL cards (shot "aajkal")
  const aaj = group([1.35, 2.75, -3.0]);
  aaj.add(sign(1.1, 1.2, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#2c1821'; g.fill(); rr(g, 12, 12, w - 24, h - 24, 12); g.fillStyle = '#2fd16f'; g.fill(); txt(g, 'AAJ', w / 2, h * 0.38, h * 0.3, '#ffffff', { stroke: '#2c1821', sw: 10 }); rr(g, w * 0.16, h * 0.62, w * 0.68, h * 0.22, 20); g.fillStyle = '#2c1821'; g.fill(); txt(g, 'POST ✓', w / 2, h * 0.73, h * 0.13, '#ffffff'); }, { px: 240, order: 2 }));
  set.add(aaj);
  const kal = group([2.65, 2.75, -3.0]);
  kal.add(sign(1.1, 1.2, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#2c1821'; g.fill(); rr(g, 12, 12, w - 24, h - 24, 12); g.fillStyle = '#c8c2d8'; g.fill(); txt(g, 'KAL', w / 2, h * 0.45, h * 0.3, '#5a5068'); }, { px: 240, order: 2 }));
  const kalX = stampX(0.95, [0, 0, 0.03]); kal.add(kalX);
  set.add(kal);

  // editor's desk (right) with a monitor
  set.add(world.box({ size: [1.6, 0.07, 0.8], at: [2.5, 0.78, -2.3], color: '#c49a6c' }));
  for (const [x, z] of [[1.78, -2.62], [1.78, -1.98], [3.22, -2.62], [3.22, -1.98]]) set.add(world.box({ size: [0.06, 0.76, 0.06], at: [x, 0.38, z], color: '#8a6a48' }));
  set.add(world.box({ size: [0.9, 0.55, 0.05], at: [2.5, 1.18, -2.55], color: '#1c1a26' }));
  set.add(cyl(0.03, 0.03, 0.22, [2.5, 0.92, -2.55], '#1c1a26', 8));
  set.add(sign(0.82, 0.47, (g, w, h) => { g.fillStyle = '#1d2140'; g.fillRect(0, 0, w, h); txt(g, 'EDITING...', w / 2, h * 0.22, h * 0.13, '#ffffff'); ['#7c5cff', '#f08a3c', '#2fa8a0'].forEach((c, i) => { g.fillStyle = c; g.fillRect(w * (0.08 + i * 0.28), h * 0.55, w * 0.24, h * 0.18); }); }, { px: 400, at: [2.5, 1.18, -2.52], order: 1 }));
  set.add(cyl(0.05, 0.05, 0.12, [3.05, 0.88, -2.1], '#e94b6a'));   // chai mug
  // sofa (left) + plants
  set.add(world.box({ size: [1.8, 0.45, 0.8], at: [-2.6, 0.23, -2.6], color: '#e46a4f' }));
  set.add(world.box({ size: [1.8, 0.6, 0.2], at: [-2.6, 0.6, -2.95], color: '#c9553d' }));
  set.add(plant([3.3, 0, 1.4], 1.1));
  set.add(plant([-3.3, 0, 1.6], 1.0));
  // lights
  set.add(world.spot({ from: [0, 5.5, 1.2], to: [0, 0.5, -1.4], color: '#ffe6c0', intensity: 0.5, angle: 55, penumbra: 0.7 }));
  set.add(world.windowLight({ window: win, dir: [0.4, -0.5, 0.8], color: '#9fb4ff', intensity: 0.2 }));
  set.add(world.ambient({ sky: '#e4dcff', ground: '#4a3a6a', intensity: 0.6 }));
  set.add(fx.dust({ center: [0, 2, -1], size: [6, 3, 4], count: 60, color: '#e8e0ff', mote: 0.024 }));

  // the 5,000 bundle (opening): creator -> editor, frozen on "dekh lo"
  const bundle = group();
  bundle.add(sign(0.62, 0.34, (g, w, h) => { for (let i = 3; i >= 0; i--) { g.save(); g.translate(i * 4, -i * 4 + 16); noteDraw(g, w - 16, h - 16); g.restore(); } }, { px: 300, order: 3 }));
  const bundleTag = sign(0.62, 0.2, (g, w, h) => { rr(g, 3, 3, w - 6, h - 6, h / 2 - 3); g.fillStyle = '#2c1821'; g.fill(); txt(g, '₹5,000', w / 2, h / 2, h * 0.6, '#ffd84a'); }, { px: 300, at: [0, 0.3, 0.01], order: 3 });
  bundle.add(bundleTag);
  set.add(bundle);
  // ten notes: fly out of the window ("paise jaate hain"), then fly again and get stopped
  const notes = Array.from({ length: 10 }, () => { const q = sign(0.4, 0.2, noteDraw, { px: 300, order: 3 }); set.add(q); return q; });
  set.add(fx.burst({ at: [-0.2, 2.3, -1.4], t0: T.stop + 0.05, count: 40, speed: 2.2, gravity: 1, life: 0.8, color: '#b8f0be', dir: [0, 1, 0.4], cone: 1.3, mote: 0.045 }));

  // late reel card + editor bubble
  const lateCard = group([0.85, 2.3, -1.4], -0.25);
  lateCard.add(sign(0.62, 0.95, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 20); g.fillStyle = '#2c1821'; g.fill(); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3b2a8a'); gr.addColorStop(1, '#f08a3c'); g.fillStyle = gr; rr(g, 14, 14, w - 28, h - 28, 14); g.fill(); txt(g, 'REEL', w / 2, h * 0.2, h * 0.1, '#ffffff'); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.4, h * 0.42); g.lineTo(w * 0.64, h * 0.52); g.lineTo(w * 0.4, h * 0.62); g.closePath(); g.fill(); }, { px: 260, order: 2 }));
  const lateTag = pill(0.7, 0.22, 'LATE ⏰', { at: [0, -0.35, 0.02], bg: '#ff4d5e', order: 4 });
  lateCard.add(lateTag);
  set.add(lateCard);
  const kalPakka = bubble(1.15, 0.7, 'KAL PAKKA!', '#fdf7ec', '#2c1821', [1.55, 2.55, -1.2], -0.2, true);
  set.add(kalPakka);
  // thought bubble + bulb above the creator ("ab socho")
  const think = group([-0.55, 2.55, 0.0]);
  think.add(sign(1.0, 0.8, (g, w, h) => { g.fillStyle = '#2c1821'; g.beginPath(); g.ellipse(w / 2, h * 0.42, w * 0.47, h * 0.38, 0, 0, 7); g.fill(); g.fillStyle = '#fdf7ec'; g.beginPath(); g.ellipse(w / 2, h * 0.42, w * 0.43, h * 0.33, 0, 0, 7); g.fill(); for (const [x, y, r] of [[0.32, 0.86, 0.05], [0.24, 0.96, 0.03]]) { g.fillStyle = '#fdf7ec'; g.beginPath(); g.arc(w * x, h * y, w * r, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke(); } }, { px: 260, order: 2 }));
  const bulbGlass = ball(0.17, [0, 0.4 * 0.42 + 0.02, 0.05], world.glow({ color: '#ffe066', intensity: 0.4 }));
  bulbGlass.castShadow = false; think.add(bulbGlass);
  think.add(cyl(0.07, 0.06, 0.1, [0, 0.02, 0.05], '#8d97ad', 12));
  const qmark = sign(0.4, 0.4, (g, w, h) => txt(g, '?', w / 2, h / 2, h * 0.8, '#7c5cff'), { px: 260, at: [0, 0.07, 0.02], order: 3 });
  think.add(qmark);
  set.add(think);
  set.add(fx.burst({ at: [-0.55, 2.75, 0.1], t0: T.bulb, count: 40, speed: 2.0, gravity: 0.5, life: 0.8, color: '#ffe9a8', dir: [0, 1, 0.4], cone: 1.4, mote: 0.045 }));

  // CTA: bookmark + neon SALARY
  const bookmark = group([-1.55, 2.5, 0.0]);
  bookmark.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300, order: 3 }));
  set.add(bookmark);
  const neonOff = sign(2.2, 0.5, (g, w, h) => txt(g, 'SALARY', w / 2, h / 2, h * 0.72, '#7a5a3a', { stroke: '#2c1821', sw: 6 }), { at: [-0.35, 3.85, -3.44], order: 1 });
  const neonOn = sign(2.2, 0.5, (g, w, h) => txt(g, 'SALARY', w / 2, h / 2, h * 0.72, '#ffffff'), { at: [-0.35, 3.85, -3.43], glowI: 1.6, color: '#4aff8a', order: 2 });
  set.add(neonOff); set.add(neonOn);
  set.add(fx.burst({ at: [-0.35, 3.6, -3.2], t0: T.keyword, count: 60, speed: 2.4, gravity: 1.5, life: 1.0, color: '#b8f0be', dir: [0, -0.3, 1], cone: 1.2, mote: 0.05 }));

  const BUN_A = [-0.2, 1.95, -0.7], BUN_B = [0.75, 2.35, -1.3];
  set.onUpdate((t) => {
    setS(sms, popS(t, T.sms) * (t < T.reel - 0.5 || t >= 46.0 ? 1 : 0)); sms.position.y = 2.9 + bob(t, 0.02, 0.4);
    // bundle: rises from the hand, drifts to the editor, freezes and shakes on "dekh lo", then pops back
    if (t < 4.45) {
      const u = easeInOut((Math.min(t, T.dekh) - T.hazaar) / (T.dekh - T.hazaar) * 0.8);
      const p = lerp3(BUN_A, BUN_B, t < T.hazaar ? 0 : u);
      const sh = t >= T.dekh && t < T.dekh + 0.3 ? Math.sin(t * 80) * 0.03 : 0;
      bundle.position.set(p[0] + sh, p[1] + Math.sin(u * Math.PI) * 0.35 + bob(t, 0.03, 0.7), p[2]);
      bundle.rotation.z = Math.sin(t * 2) * 0.12;
      setS(bundle, popS(t, T.editor + 0.2) * outS(t, 4.3));
    } else setS(bundle, 0);
    // months flip, then the calendar is stuck on KAL
    const mIdx = t < T.mahine ? 0 : Math.min(Math.floor((t - T.mahine) / 0.26), MONTHS.length - 1);
    monthFaces.forEach((q, i) => { q.visible = t < 9.6 && i === mIdx; });
    kalFace.visible = t >= 9.6;
    // KAL pages tear off and new KAL appears ("kal kabhi aata hi nahi")
    const kp = t >= T.kalNahi && t < 14.3;
    page.visible = kp; pagePivot.rotation.x = kp ? -((((t - T.kalNahi) / 0.45) % 1) * 2.6) : 0;
    cal.visible = !(t >= T.reel - 0.3 && t < 46.0);
    // AAJ vs KAL
    setS(aaj, popS(t, T.aaj) * (t < 46.0 ? 1 : 0)); setS(kal, popS(t, T.aaj + 0.25) * (t < 46.0 ? 1 : 0));
    aaj.position.y = 2.75 + bob(t, 0.03, 0.5); kal.position.y = 2.75 + bob(t, 0.03, 0.5, 0.3);
    kalX.visible = t >= T.kalX; setS(kalX, popS(t, T.kalX));
    aaj.children[0].material.color.set('#ffffff').multiplyScalar(t >= T.aaj ? 1 + 0.25 * Math.max(0, Math.sin(t * 6)) : 1);
    // notes
    notes.forEach((q, i) => {
      const sx = ((i * 37) % 10) / 10 - 0.5, sy = ((i * 53) % 10) / 10 - 0.5;
      if (t >= T.paise && t < 9.7) {
        const t0 = T.paise + i * 0.1, u = clamp01((t - t0) / 1.3);
        const p = lerp3(HAND, WIN, easeInOut(u));
        q.visible = t >= t0 && u < 1;
        q.position.set(p[0] + sx * 0.5 * Math.sin(u * Math.PI), p[1] + Math.sin(u * Math.PI) * (0.8 + sy * 0.4), p[2] + 0.2 * sy);
        q.rotation.set(u * 4 + i, u * 6 + i * 0.7, u * 3);
        q.scale.setScalar(1 - 0.5 * u);
      } else if (t >= T.stop - 0.6 && t < T.tryKaro + 1.2) {
        const t0 = T.stop - 0.6 + i * 0.04;
        // flying out toward the window; caught mid-air on "paanch" (they never reach it)
        const hover = [-0.45 + sx * 1.4, 2.75 + sy * 0.7, -0.6 + 0.2 * sx];
        let p = lerp3(HAND, hover, easeOut((Math.min(t, T.stop) - t0) / 0.62));
        const pStop = p;
        if (t >= T.tryKaro) { const r = easeInOut((t - T.tryKaro - i * 0.03) / 0.7); p = lerp3(pStop, HAND, r); q.scale.setScalar(1 - 0.7 * r); } else q.scale.setScalar(1);
        q.visible = t >= t0 && !(t >= T.tryKaro + 0.75 + i * 0.03);
        q.position.set(p[0], p[1] + (t >= T.stop && t < T.tryKaro ? bob(t, 0.04, 0.8, i * 0.1) : 0), p[2]);
        const spin = Math.min(t, T.stop) - t0;
        q.rotation.set(t >= T.stop ? 0.15 * Math.sin(t + i) : spin * 4 + i, t >= T.stop ? 0.2 * Math.sin(t * 1.3 + i) : spin * 6, t >= T.stop ? 0.25 * Math.sin(t * 0.9 + i) : spin * 3);
      } else q.visible = false;
    });
    // late card + bubble
    setS(lateCard, popS(t, T.late - 0.5) * (t < 9.6 ? 1 : 0)); setS(lateTag, popS(t, T.late));
    lateCard.position.y = 2.3 + bob(t, 0.03, 0.6);
    setS(kalPakka, popS(t, T.kalPakka) * (t < 14.2 ? 1 : 0)); kalPakka.position.y = 2.55 + bob(t, 0.03, 0.8);
    // thought bubble
    setS(think, popS(t, T.socho + 0.1) * (t < 19.0 ? 1 : 0)); think.position.y = 2.55 + bob(t, 0.03, 0.5);
    qmark.visible = t < T.bulb;
    bulbGlass.visible = t >= T.bulb - 0.6;
    bulbGlass.material.color.set('#ffe066').multiplyScalar(t >= T.bulb ? 1.15 + 0.15 * Math.sin(t * 9) : 0.45);
    // CTA
    setS(bookmark, popS(t, T.save) * outS(t, T.keyword - 0.05));
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.5 + bob(t, 0.05, 0.5);
    const on = t >= T.keyword && !(t >= T.keyword + 0.07 && t < T.keyword + 0.14);
    neonOn.visible = on; neonOff.visible = !on;
  });
  return set;
}

// ---------------------------------------------------------------- app space (giant ShifuCut phone, price tag, the scale)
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
  const header = (g, w, h) => { g.fillStyle = '#0f0b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c5cff'; g.fillRect(0, 0, w, h * 0.1); txt(g, 'ShifuCut', w / 2, h * 0.055, h * 0.05, '#ffffff'); };
  const screens = [
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.2, w * 0.8, h * 0.34, 30); g.stroke(); g.setLineDash([]); txt(g, 'RAW VIDEO', w / 2, h * 0.33, h * 0.06, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.41, h * 0.045, '#cbbcff'); },
    (g, w, h) => { header(g, w, h); txt(g, 'AUTO CUT', w / 2, h * 0.17, h * 0.06, '#ffffff'); txt(g, '✂', w / 2, h * 0.27, h * 0.08, '#ff8ac6'); },
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#3b2a8a'); gr.addColorStop(1, '#f08a3c'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.36, w * 0.15, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); g.fillStyle = '#f08a3c'; rr(g, w * 0.32, h * 0.44, w * 0.36, h * 0.2, 60); g.fill(); g.stroke(); },
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#3b2a8a'); gr.addColorStop(1, '#f08a3c'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); txt(g, 'READY', w / 2, h * 0.2, h * 0.06, '#ffffff'); },
  ].map((d) => { const q = sign(1.92, 3.95, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  // caption pills on the reel screen
  const capPills = ['captions', 'khud', 'lag gaye ✓'].map((s, i) => { const q = pill(1.5, 0.34, s, { at: [0, 0.95 - i * 0.42, 0.12], bg: i === 0 ? '#ffd84a' : '#2c1821', fg: i === 0 ? '#2c1821' : '#ffffff', order: 2 }); PH.add(q); return q; });
  // check + POST
  const check = sign(1.0, 1.0, (g, w, h) => { g.fillStyle = '#2c1821'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill(); g.fillStyle = '#2fd16f'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.4, 0, 7); g.fill(); g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = w * 0.1; g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.3, h * 0.52); g.lineTo(w * 0.45, h * 0.66); g.lineTo(w * 0.72, h * 0.36); g.stroke(); }, { px: 260, at: [0, 0.75, 0.13], order: 3 });
  PH.add(check);
  const postBtn = sign(1.5, 0.45, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2 - 4); g.fillStyle = '#2c1821'; g.fill(); rr(g, 12, 12, w - 24, h - 24, h / 2 - 12); g.fillStyle = '#ff3d7f'; g.fill(); txt(g, 'POST', w / 2, h / 2, h * 0.5, '#ffffff'); }, { px: 260, at: [0, -0.35, 0.13], order: 3 });
  PH.add(postBtn);
  set.add(PH);
  set.add(fx.burst({ at: [0, 1.9, -1.3], t0: T.post, count: 60, speed: 2.8, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));

  // timeline on the phone screen: RAW pieces with UMM / AAH / RETAKE inside
  const TL = group([0, 2.65, -1.43]);
  TL.add(world.box({ size: [1.86, 0.36, 0.02], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => { const g2 = new THREE.Group(); g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 12); g.fillStyle = color; g.fill(); g.lineWidth = 5; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.4, '#ffffff'); }, { px: 320, at: [0, 0, 0.02], order: 2 })); TL.add(g2); return g2; };
  const greens = [seg(0.3, '#2fd16f', 'RAW'), seg(0.3, '#2fd16f', 'RAW'), seg(0.3, '#2fd16f', 'RAW')];
  const reds = [seg(0.26, '#ff4d5e', 'UMM'), seg(0.26, '#ff4d5e', 'AAH'), seg(0.4, '#ff4d5e', 'RETAKE')];
  const before = { g: [-0.76, -0.2, 0.36], r: [-0.48, 0.08, 0.71] }, after = { g: [-0.3, 0.0, 0.3] };
  reds.forEach((_, i) => set.add(fx.burst({ at: [before.r[i], 2.65, -1.35], t0: T.kaat + i * 0.07, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));
  set.add(TL);
  // RAW card that flies into the phone
  const fly = sign(0.7, 0.5, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 18); g.fillStyle = '#2c1821'; g.fill(); rr(g, 14, 14, w - 28, h - 28, 12); g.fillStyle = '#fdf7ec'; g.fill(); for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fdf7ec' : '#2c1821'; g.fillRect(14 + i * (w - 28) / 6, 14, (w - 28) / 6, h * 0.2); } txt(g, 'RAW', w / 2, h * 0.62, h * 0.3, '#2c1821'); }, { px: 300, order: 3 });
  set.add(fly);

  // price tag (right of the phone)
  const tag = group([2.15, 2.75, -1.0], -0.2);
  tag.add(sign(1.45, 1.0, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.2, 6); g.lineTo(w - 6, 6); g.lineTo(w - 6, h - 6); g.lineTo(w * 0.2, h - 6); g.lineTo(6, h / 2); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.21, 16); g.lineTo(w - 16, 16); g.lineTo(w - 16, h - 16); g.lineTo(w * 0.21, h - 16); g.lineTo(20, h / 2); g.closePath(); g.fill();
    g.fillStyle = '#2c1821'; g.beginPath(); g.arc(w * 0.17, h / 2, h * 0.06, 0, 7); g.fill();
    txt(g, 'PLANS FROM', w * 0.6, h * 0.26, h * 0.1, '#2c1821');
    txt(g, '$13.49/mo', w * 0.6, h * 0.55, h * 0.22, '#2c1821');
  }, { px: 260, order: 2 }));
  const tagNote = pill(1.35, 0.24, 'launch price, may change', { at: [0.08, -0.66, 0.02], bg: '#fdf7ec', fg: '#2c1821', order: 3 });
  tag.add(tagNote);
  set.add(tag);
  set.add(fx.burst({ at: [2.15, 2.75, -0.9], t0: T.price, count: 40, speed: 2.2, gravity: 1.2, life: 0.8, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.045 }));

  // the balance: PAISA vs WAQT (left of the phone)
  const SC = [-2.45, 0, -0.9];
  set.add(cyl(0.35, 0.42, 0.12, [SC[0], 0.06, SC[2]], '#c49a3c'));
  set.add(cyl(0.05, 0.05, 2.5, [SC[0], 1.3, SC[2]], '#c49a3c', 12));
  const beam = group([SC[0], 2.55, SC[2]]);
  beam.add(world.box({ size: [1.9, 0.07, 0.07], color: '#e0b24a' }));
  beam.add(ball(0.09, [0, 0, 0], world.toon({ color: '#e0b24a' })));
  set.add(beam);
  const mkPan = (label, color, content) => {
    const p = new THREE.Group();
    p.add(cyl(0.42, 0.3, 0.07, [0, 0, 0], '#e0b24a', 28));
    for (const a of [0, 2.1, 4.2]) { const s = cyl(0.008, 0.008, 0.62, [Math.sin(a) * 0.2, 0.3, Math.cos(a) * 0.2], '#2c1821', 6); s.rotation.set(Math.cos(a) * -0.3, 0, Math.sin(a) * 0.3); p.add(s); }
    p.add(content);
    p.add(pill(0.8, 0.24, label, { at: [0, -0.24, 0.32], bg: color, order: 3 }));
    set.add(p); return p;
  };
  const coins = new THREE.Group();
  for (let i = 0; i < 5; i++) coins.add(cyl(0.1, 0.1, 0.035, [((i * 7) % 3 - 1) * 0.12, 0.06 + (i % 3) * 0.035, ((i * 5) % 3 - 1) * 0.06], '#f2c94a', 18));
  const clock = new THREE.Group();
  clock.add(sign(0.5, 0.5, (g, w, h) => { g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.45, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#2c1821'; g.stroke(); g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h * 0.2); g.moveTo(w / 2, h / 2); g.lineTo(w * 0.7, h * 0.55); g.stroke(); }, { px: 260, at: [0, 0.3, 0.02], order: 2 }));
  const panL = mkPan('PAISA', '#3f9a5a', coins), panR = mkPan('WAQT', '#7c5cff', clock);
  set.add(fx.burst({ at: [SC[0] + 0.85, 2.2, SC[2] + 0.2], t0: T.waqt, count: 40, speed: 2.2, gravity: 1, life: 0.8, color: '#cbb8ff', dir: [0, 1, 0.4], cone: 1.3, mote: 0.045 }));

  const toks = [[-0.6, 3.9, 1.2, '#7c5cff'], [2.1, 3.9, 1.2, '#f08a3c'], [-1.4, 0.5, 2.2, '#3fa8a0'], [1.6, 0.4, 2.4, '#e94b6a'], [-5.6, 2.2, 0.6, '#ffd84a'], [4.8, 2.6, 0.8, '#7c5cff']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    const si = t < T.raw + 0.65 ? 0 : t < T.captions - 0.1 ? 1 : t < 26.6 ? 2 : 3;
    screens.forEach((q, i) => { q.visible = i === si; });
    capPills.forEach((q, i) => setS(q, popS(t, [T.captions, T.khud, T.khud + 0.5][i]) * (t < 26.6 ? 1 : 0)));
    setS(check, popS(t, T.check)); setS(postBtn, popS(t, T.post - 0.35));
    if (t >= T.post) postBtn.scale.setScalar(popS(t, T.post - 0.35) * (1 + 0.06 * Math.max(0, Math.sin((t - T.post) * 9))));
    // timeline
    TL.visible = si === 1;
    const k = easeOut((t - T.kaat - 0.05) / 0.45);
    greens.forEach((g2, i) => { g2.position.x = before.g[i] + (after.g[i] - before.g[i]) * k; });
    reds.forEach((g2, i) => {
      g2.position.x = before.r[i];
      const hit = [T.umm, T.aah, T.retakes][i];
      const flash = t >= hit && (t - hit) * F < 3 ? 1.18 : 1;
      setS(g2, (t >= hit - 0.6 ? 1 : 0.0001) * outS(t, T.kaat + i * 0.07) * flash);
      g2.position.y = t >= hit && t < T.kaat ? Math.sin(t * 40 + i) * 0.012 : 0;
    });
    // RAW card flies in
    const t0 = T.raw + 0.1, u = clamp01((t - t0) / 0.5), e = u * u;
    fly.visible = t >= T.raw - 0.4 && t < T.raw + 0.65;
    const a = [1.5, 2.9, 0.4], b = [0, 2.8, -1.4];
    const uu = t < t0 ? 0 : e;
    fly.position.set(a[0] + (b[0] - a[0]) * uu, a[1] + (b[1] - a[1]) * uu + Math.sin(u * Math.PI) * 0.4 + (t < t0 ? bob(t, 0.04, 0.8) : 0), a[2] + (b[2] - a[2]) * uu);
    fly.scale.setScalar(1 - 0.55 * uu); fly.rotation.z = (1 - u) * 0.4;
    // price tag
    setS(tag, popS(t, T.price)); tag.position.y = 2.75 + bob(t, 0.04, 0.5); tag.rotation.z = bob(t, 0.04, 0.4);
    setS(tagNote, popS(t, T.badal));
    // balance
    const ang = t < T.waqt ? Math.sin(t * 2.2) * 0.12 : -0.32 + Math.exp(-(t - T.waqt) * 4) * Math.sin((t - T.waqt) * 14) * 0.12;
    beam.rotation.z = ang;
    [[panL, -0.85], [panR, 0.85]].forEach(([p, d]) => { p.position.set(SC[0] + d * Math.cos(ang), 2.55 + d * Math.sin(ang) - 0.62, SC[2]); });
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- the video
export default defineVideo({
  cast: {
    creator: { body: { color: '#f08a3c', pattern: 'buttons', accent: '#fff3e0' }, hair: { style: 'bowl', color: '#24181c' }, expr: 'neutral' },
    editor: { body: { color: '#3fa8a0', pattern: 'plain' }, hat: { style: 'beanie', color: '#2c1821', band: '#e94b6a' }, expr: 'smug' },
  },
  props: {
    phone: () => {
      const g = new THREE.Group();
      g.add(world.box({ size: [0.13, 0.24, 0.025], at: [0, 0.1, 0.02], color: '#1c1a26' }));
      g.add(world.quad({ size: [0.11, 0.21], at: [0, 0.1, 0.034], material: world.glow({ color: '#9fd8ff', intensity: 1.2 }) }));
      return world.outlineProp(g, { width: 0.008 });
    },
  },
  sets: { flat, app: appSpace },

  shots: [
    { // 0.0 Salary aate hi editor ko paanch hazaar dene se pehle, yeh dekh lo.
      id: 'open', set: 'flat', start: 0,
      camera: [
        orbit({ t: 0, target: [0.3, 2.3, -1.6], dist: 6.0, yaw: 6, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.dekh - 0.15, frames: 10, target: [0.5, 2.0, -1.0], dist: 4.4, yaw: 0, pitch: 4, push: 0.04, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.55, 0, -0.75], face: 25,
          track: [
            { t: 0, pose: 'holdUp', expr: 'excited', hold: { R: 'phone' } },
            { t: T.editor, pose: ['point', { headTurn: 25 }], expr: 'happy' },
            { t: T.hazaar, pose: ['holdOut', { headTurn: 20 }], expr: 'neutral' },
            { t: T.dekh - 0.1, pose: 'push', expr: 'surprised' },
          ],
        },
        editor: {
          at: [1.55, 0, -1.6], face: -30,
          track: [
            { t: 0, pose: 'crossed', expr: 'bored' },
            { t: T.editor, pose: 'wave1', expr: 'smug' },
            { t: T.hazaar, pose: 'beg', expr: 'happy' },
            { t: T.dekh, pose: 'shock', expr: 'surprised' },
          ],
        },
      },
    },
    { // 4.45 Har mahine wahi kahani.
      id: 'mahine', set: 'flat', start: 4.45, transition: { type: 'dissolve', frames: 8 },
      camera: [orbit({ t: 4.3, target: [1.5, 2.4, -2.4], dist: 3.6, yaw: -8, pitch: 2, fov: 58, push: 0.06, arc: -2 })],
      actors: {
        creator: { at: [0.6, 0, -1.4], face: 10, track: [{ t: 4.3, pose: ['shrug', { headTurn: 30 }], expr: 'bored' }, { t: 5.3, pose: ['crossed', { headTurn: 30 }], expr: 'sad' }] },
        editor: { at: [2.3, 0, -1.6], face: -20, track: [{ t: 4.3, pose: 'hips', expr: 'smug' }] },
      },
    },
    { // 6.5 Paise jaate hain, reels phir bhi late aati hain.
      id: 'paise', set: 'flat', start: 6.5, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 6.35, target: [-1.3, 2.0, -1.4], dist: 4.6, yaw: 12, pitch: 4, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: T.late - 0.45, frames: 10, target: [0.6, 2.1, -1.2], dist: 4.4, yaw: -4, pitch: 3, push: 0.04, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.7, 0, 0.1], face: 15,
          track: [
            { t: 6.35, pose: 'holdOut', expr: 'worried' },
            { t: 7.0, pose: ['shock', { headTurn: -30 }], expr: 'surprised' },
            { t: T.late - 0.45, pose: ['facepalm'], expr: 'sad' },
          ],
        },
        editor: { at: [1.55, 0, -1.6], face: -30, track: [{ t: 6.35, pose: 'crossed', expr: 'smug' }, { t: T.late, pose: 'shrug', expr: 'smug' }] },
      },
    },
    { // 9.6 Editor bolta hai, kal pakka. Aur kal kabhi aata hi nahi.
      id: 'kal', set: 'flat', start: 9.6, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 9.45, target: [1.6, 2.0, -1.5], dist: 3.8, yaw: -12, pitch: 4, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: T.kalNahi - 0.15, frames: 10, target: [1.4, 2.4, -2.4], dist: 4.2, yaw: -4, pitch: 0, push: 0.05, arc: -1.6 }),
      ],
      actors: {
        creator: { at: [0.3, 0, -1.0], face: 30, track: [{ t: 9.45, pose: ['point', { headTurn: 20 }], expr: 'skeptical' }, { t: T.kalNahi, pose: 'crossed', expr: 'bored' }, { t: 13.3, pose: 'cower', expr: 'dead' }] },
        editor: {
          at: [1.65, 0, -1.6], face: -25,
          track: [
            { t: 9.45, pose: 'crossed', expr: 'smug' },
            { t: T.kalPakka, pose: 'pointUp', expr: 'happy' },
            { t: T.kalNahi, pose: ['hips', { headTurn: -20 }], expr: 'smug' },
          ],
        },
      },
    },
    { // 14.2 Ab socho, agar editing ka sabse bada kaam khud ho jaaye toh?
      id: 'socho', set: 'flat', start: 14.2, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 14.05, target: [-0.55, 2.0, 0.0], dist: 3.6, yaw: 10, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.bulb - 0.1, frames: 10, target: [-0.55, 2.3, 0.0], dist: 3.0, yaw: 2, pitch: 2, push: 0.05, arc: 1.4 }),
      ],
      actors: {
        creator: {
          at: [-0.55, 0, 0.0], face: 0,
          track: [
            { t: 14.05, pose: 'think', expr: 'skeptical' },
            { t: 15.8, pose: ['think', { headTilt: -10 }], expr: 'neutral' },
            { t: T.bulb, pose: 'pointUp', expr: 'excited' },
          ],
        },
      },
    },
    { // 18.8 Raw video daalo, ShifuCut umm, aah aur retakes khud kaat deta hai.
      id: 'cut', set: 'app', start: 19.0, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 18.85, target: [0.4, 2.4, -1.2], dist: 5.4, yaw: 12, pitch: 3, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.umm - 0.4, frames: 12, target: [0.0, 2.6, -1.4], dist: 3.9, yaw: 4, pitch: 0, push: 0.04, arc: 1.4 }),
      ],
      actors: {
        creator: { at: [1.45, 0, -0.3], face: -35, track: [{ t: 18.85, pose: ['point', { headTurn: -25 }], expr: 'excited' }, { t: T.raw + 0.65, pose: 'cheer', expr: 'happy' }, { t: T.umm - 0.4, pose: 'hips', expr: 'smug' }] },
      },
    },
    { // 24.8 Captions khud lagata hai.
      id: 'captions', set: 'app', start: 24.8, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 24.65, target: [0.3, 2.5, -1.4], dist: 4.2, yaw: 10, pitch: 1, fov: 58, push: 0.05, arc: -1.8 })],
      actors: { creator: { at: [1.45, 0, -0.5], face: -30, track: [{ t: 24.65, pose: ['pointUp', { headTurn: -30 }], expr: 'happy' }, { t: T.khud + 0.3, pose: 'cheer', expr: 'excited' }] } },
    },
    { // 26.6 Tumhe bas check karke post karna hai.
      id: 'post', set: 'app', start: 26.6, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 26.45, target: [0.2, 2.4, -1.4], dist: 4.4, yaw: -8, pitch: 2, fov: 58, push: 0.05, arc: 1.8 })],
      actors: { creator: { at: [-1.4, 0, -0.5], face: 30, track: [{ t: 26.45, pose: ['point', { headTurn: 25 }], expr: 'neutral' }, { t: T.check, pose: 'pointFwd', expr: 'happy' }, { t: T.post, pose: 'cheer', expr: 'excited' }] } },
    },
    { // 29.3 Plans launch pricing pe $13.49 mahine se shuru hote hain, aur yeh pricing badal bhi sakti hai.
      id: 'price', set: 'app', start: 28.8, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 28.65, target: [1.6, 2.4, -0.9], dist: 4.6, yaw: -6, pitch: 3, fov: 58, push: 0.05, arc: -1.8 }),
        orbit({ t: T.badal - 0.3, frames: 12, target: [2.2, 2.5, -0.9], dist: 4.0, yaw: -6, pitch: 2, push: 0.04, arc: 1.4 }),
      ],
      actors: { creator: { at: [0.95, 0, 0.1], face: -10, track: [{ t: 28.65, pose: ['think', { headTurn: 30 }], expr: 'neutral' }, { t: T.price, pose: ['point', { headTurn: 25 }], expr: 'happy' }, { t: T.badal, pose: 'shrug', expr: 'skeptical' }] } },
    },
    { // 36.2 Par asli bachat paison ki nahi, waqt ki hai.
      id: 'bachat', set: 'app', start: 35.95, transition: { type: 'dissolve', frames: 8 },
      camera: [orbit({ t: 35.8, target: [-2.2, 2.0, -0.9], dist: 4.2, yaw: 10, pitch: 4, fov: 58, push: 0.05, arc: -1.8 })],
      actors: { creator: { at: [-1.2, 0, 0.0], face: -25, track: [{ t: 35.8, pose: ['point', { headTurn: -20 }], expr: 'neutral' }, { t: 37.4, pose: ['crossed', { headTurn: -20 }], expr: 'skeptical' }, { t: T.waqt, pose: 'pointUp', expr: 'excited' }] } },
    },
    { // 39.7 Kyunki reel... aaj post hogi, kal nahi.
      id: 'aajkal', set: 'flat', start: 39.7, transition: { type: 'dissolve', frames: 8 },
      camera: [orbit({ t: 39.55, target: [1.6, 2.4, -2.0], dist: 4.4, yaw: -4, pitch: 2, fov: 58, push: 0.06, arc: -1.6 })],
      actors: { creator: { at: [0.3, 0, -1.2], face: 25, track: [{ t: 39.55, pose: 'pointFwd', expr: 'neutral' }, { t: T.aaj, pose: ['point', { headTurn: 25 }], expr: 'happy' }, { t: T.kalX, pose: 'crossed', expr: 'smug' }] } },
    },
    { // 43.0 Paanch hazaar se pehle, ek baar khud try karo.
      id: 'stop', set: 'flat', start: 43.0, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 42.85, target: [-0.6, 2.0, -0.6], dist: 4.4, yaw: 8, pitch: 4, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: T.tryKaro - 0.1, frames: 10, target: [-0.4, 1.8, 0.0], dist: 3.6, yaw: 2, pitch: 3, push: 0.05, arc: -1.4 }),
      ],
      actors: {
        creator: {
          at: [-0.7, 0, 0.1], face: 15,
          track: [
            { t: 42.85, pose: 'holdOut', expr: 'worried' },
            { t: T.stop - 0.05, pose: 'push', expr: 'angry' },
            { t: T.tryKaro, pose: 'holdUp', expr: 'happy' },
            { t: 45.4, pose: 'pointFwd', expr: 'excited' },
          ],
        },
      },
    },
    { // 46.2 Yeh video save kar lo ... comment mein SALARY likho.
      id: 'cta', set: 'flat', start: 46.0, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 45.85, target: [-0.8, 2.0, -0.3], dist: 4.0, yaw: 6, pitch: 2, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.keyword - 0.3, frames: 10, target: [-0.4, 3.1, -2.6], dist: 5.6, yaw: 16, pitch: -6, push: 0.06, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.7, 0, 0.1], face: 5,
          track: [
            { t: 45.85, pose: 'pointFwd', expr: 'happy' },
            { t: T.save, pose: ['mirror', 'pointUp'], expr: 'excited' },
            { t: 48.9, pose: 'pointFwd', expr: 'smug' },
            { t: T.keyword, pose: 'cheer', expr: 'happy' },
          ],
        },
        editor: { at: [1.55, 0, -1.6], face: -30, track: [{ t: 45.85, pose: 'crossed', expr: 'skeptical' }, { t: T.keyword, pose: 'shock', expr: 'surprised' }] },
      },
    },
  ],

  fx: [
    fx.flash({ t: T.bulb, frames: 3, strength: 0.25, bloom: 0.4, color: '#fff2c0' }),
    fx.flash({ t: T.keyword, frames: 4, strength: 0.4, bloom: 0.6, color: '#d8ffe0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 35.95, gainDb: -7 }, { t: 43.0, gainDb: 0 }] },
    sfx: [
      { t: T.sms, file: 'audio/bell.wav', peakDb: -20 },
      { t: T.editor + 0.2, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.dekh, file: 'audio/punch.wav', peakDb: -15 },
      { t: 4.3, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.paise, file: 'audio/swoosh.wav', peakDb: -17 },
      { t: T.late, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.kalPakka, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.kalNahi, file: 'audio/click.wav', peakDb: -24 },
      { t: T.kalNahi + 0.45, file: 'audio/click.wav', peakDb: -24 },
      { t: T.kalNahi + 0.9, file: 'audio/click.wav', peakDb: -24 },
      { t: T.socho + 0.1, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.bulb, file: 'audio/sparkle.wav', peakDb: -19 },
      { t: 18.85, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.raw + 0.6, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.umm, file: 'audio/bubble.wav', peakDb: -24 },
      { t: T.retakes, file: 'audio/bubble.wav', peakDb: -24 },
      { t: T.kaat, file: 'audio/snip.wav', peakDb: -18 },
      { t: T.kaat + 0.05, file: 'audio/poof.wav', peakDb: -21 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.check, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.post, file: 'audio/sparkle.wav', peakDb: -21 },
      { t: T.price, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.badal, file: 'audio/pop.wav', peakDb: -23 },
      { t: 35.8, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.waqt, file: 'audio/thud.wav', peakDb: -16 },
      { t: T.aaj, file: 'audio/ding.wav', peakDb: -21 },
      { t: T.kalX, file: 'audio/punch.wav', peakDb: -15 },
      { t: T.stop, file: 'audio/boom.wav', peakDb: -14 },
      { t: T.tryKaro, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.save, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.keyword, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
