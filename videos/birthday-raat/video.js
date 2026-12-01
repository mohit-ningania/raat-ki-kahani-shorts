// #5 "Birthday raat" (Raat ka ritual). Voiceover: ElevenLabs Rudra, 51.3 s.
import { defineVideo, Set3D, world, fx, orbit, THREE } from 'acs';

// ---------------------------------------------------------------- word hits (from words.json)
const T = {
  rec: 2.55,          // record
  saal1: 4.3,         // Har saal
  agle: 5.79,         // agle saal
  better: 6.66,       // better
  likha: 8.74,        // likha nahi
  recNahi: 9.99,      // record nahi
  pata: 11.38,        // Toh pata hi nahi chalta
  badle: 13.18,       // kitna badle
  kaam: 14.87,        // ek kaam
  cake: 16.07,        // Cake
  katne: 16.4,       // katne
  candles: 17.51,     // candles bujhne
  phone: 19.29,       // phone saamne
  rakho: 20.0,        // rakho
  minute: 21.36,       // ek minute
  q1: 22.65,          // Aaj tum kaun ho
  q2: 24.33,          // Kya chahte ho
  q3: 25.59,          // Kis cheez se darte ho
  raw: 27.28,         // Raw
  script: 28.3,       // script
  shifu: 29.5,       // Phir ShifuCut
  land: 30.2,        // daal do
  umm: 31.16,         // Umm kat
  kat: 31.45,          // kat jaayenge
  caps: 32.27,        // captions
  lag: 33.0,          // lag jaayenge
  chalis: 33.6,      // chalis second
  reel: 35.08,        // saaf reel
  agleBday: 36.59,    // Aur agle birthday
  wapas: 38.03,       // wapas dekhoge
  samjhoge: 39.38,    // tab samjhoge
  keemti: 41.65,       // kitna keemti
  bas: 42.8,          // Bas ek minute
  har: 44.14,         // har birthday ki raat
  blow: 44.9,        // candles blown out
  save: 46.34,         // save
  comment: 48.35,     // aur comment mein
  bday: 49.39,        // BDAY
  end: 51.3,
};

// ---------------------------------------------------------------- pure helpers (functions of t)
const F = 30;
const popS = (t, t0) => { if (t < t0) return 0; const u = (t - t0) * F; return u < 1 ? 0.55 : u < 2 ? 1.18 : u < 3 ? 0.96 : 1; };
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
function stampX(size, at, rotY = 0) {
  return sign(size, size, (g, w, h) => {
    g.lineCap = 'round'; g.strokeStyle = '#2c1821'; g.lineWidth = w * 0.2;
    g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke();
    g.strokeStyle = '#ff3b3b'; g.lineWidth = w * 0.13; g.stroke();
  }, { px: 200, at, rot: [0, rotY, 0], order: 3 });
}
// speech bubble drawer (tail bottom-left)
const bub = (fill, s, c, size = 0.22) => (g, w, h) => {
  g.fillStyle = '#2c1821'; rr(g, 6, 6, w - 12, h * 0.75, 40); g.fill();
  g.beginPath(); g.moveTo(w * 0.3, h * 0.7); g.lineTo(w * 0.22, h * 0.97); g.lineTo(w * 0.48, h * 0.75); g.fill();
  g.fillStyle = fill; rr(g, 16, 16, w - 32, h * 0.75 - 20, 32); g.fill();
  txt(g, s, w / 2, h * 0.41, h * size, c);
};
const pill = (s, fill, color) => (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2 - 4); g.fillStyle = '#2c1821'; g.fill(); rr(g, 12, 12, w - 24, h - 24, h / 2 - 12); g.fillStyle = fill; g.fill(); txt(g, s, w / 2, h / 2, h * 0.48, color); };
// stopwatch face showing a label
function stopwatch(label, at, size = 0.9, order = 2) {
  const g0 = group(at);
  g0.add(sign(size, size * 1.15, (g, w, h) => {
    const r = w * 0.44, cx = w / 2, cy = h * 0.57;
    g.fillStyle = '#2c1821'; rr(g, w * 0.4, h * 0.02, w * 0.2, h * 0.1, 8); g.fill();
    g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(cx, cy, r * 0.86, 0, 7); g.fill();
    g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(cx, cy, r * 0.72, 0, 7); g.fill();
    txt(g, label, cx, cy, r * 0.5, '#2c1821');
  }, { px: 260, order }));
  return g0;
}

// ---------------------------------------------------------------- the party room (night, cake, candles)
function partyRoom() {
  const set = new Set3D({
    background: '#1c1236', fog: { color: '#2c1a4a', density: 0.02 },
    grade: { vignette: 0.36, vignetteColor: '#0c0618', saturation: 1.08, tint: '#fff3ea' },
    bloom: { strength: 0.8, radius: 0.5, threshold: 1.0 }, charTint: '#fff0e6',
  });
  set.add(world.room({
    w: 7.2, h: 4.4, d: 7.2,
    wall: { map: world.paintedTexture({ base: '#6a3f8e', count: 260, seed: 55 }), tile: 2.4 },
    floor: { map: world.plankTexture({ base: '#7a5640', planks: 4 }), tile: 2.2 },
    ceiling: { color: '#2e1d52' }, open: ['front'],
  }));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), world.toon({ color: '#c05a6a' }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.006, -0.6); rug.receiveShadow = true; set.add(rug);

  // table + cloth
  set.add(world.box({ size: [2.2, 0.08, 1.1], at: [0, 0.82, -1.5], color: '#fdf7ec' }));
  set.add(world.box({ size: [2.24, 0.3, 1.14], at: [0, 0.66, -1.5], color: '#f2b8c8' }));
  for (const [x, z] of [[-0.95, -1.9], [0.95, -1.9], [-0.95, -1.1], [0.95, -1.1]]) set.add(world.box({ size: [0.08, 0.66, 0.08], at: [x, 0.33, z], color: '#6b4a38' }));
  // plates + cups
  [[-0.7, -1.3], [0.7, -1.3]].forEach(([x, z]) => set.add(cyl(0.15, 0.15, 0.02, [x, 0.87, z], '#ffffff')));
  [[-0.75, -1.75, '#3fa8a0'], [0.78, -1.7, '#f2b33d']].forEach(([x, z, c]) => set.add(cyl(0.06, 0.05, 0.16, [x, 0.94, z], c, 14)));

  // the cake
  const C = [0, 0.86, -1.5];
  const cake = group(C);
  cake.add(cyl(0.46, 0.46, 0.32, [0, 0.16, 0], '#f6a6c1', 40));
  cake.add(cyl(0.48, 0.48, 0.04, [0, 0.0, 0], '#ffffff', 40));
  const drip = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.035, 10, 48), world.toon({ color: '#fff2e0' }));
  drip.rotation.x = Math.PI / 2; drip.position.y = 0.32; cake.add(drip);
  cake.add(cyl(0.32, 0.32, 0.24, [0, 0.44, 0], '#fff2e0', 40));
  const drip2 = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 10, 48), world.toon({ color: '#e94b6a' }));
  drip2.rotation.x = Math.PI / 2; drip2.position.y = 0.56; cake.add(drip2);
  ['#e94b6a', '#3fa8a0', '#ffd84a', '#7c5cff', '#f08a3c'].forEach((c, i) => {
    const a = (i / 5) * Math.PI * 2; cake.add(ball(0.035, [Math.sin(a) * 0.44, 0.22, Math.cos(a) * 0.44 + 0.02], world.toon({ color: c })));
  });
  // candles + flames
  const CANDLE = [[-0.16, -0.06], [0, -0.14], [0.16, -0.06], [-0.09, 0.1], [0.09, 0.1]];
  const flameMat = world.glow({ color: '#ffb347', intensity: 2.6 });
  const flames = CANDLE.map(([x, z], i) => {
    cake.add(cyl(0.022, 0.022, 0.2, [x, 0.66, z], ['#7c5cff', '#3fa8a0', '#ff6ab8', '#ffd84a', '#2fd16f'][i], 10));
    const f = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 12), flameMat); f.position.set(x, 0.81, z); cake.add(f);
    const core = ball(0.02, [x, 0.785, z], world.glow({ color: '#fff4c0', intensity: 2.8 })); cake.add(core);
    return [f, core];
  });
  // cut slice that slides out toward the viewer
  const slice = group([0.18, 0, 0.3]);
  slice.add(world.box({ size: [0.22, 0.3, 0.26], at: [0, 0.16, 0], color: '#f6a6c1' }));
  slice.add(world.box({ size: [0.22, 0.04, 0.26], at: [0, 0.32, 0], color: '#fff2e0' }));
  slice.add(world.box({ size: [0.225, 0.04, 0.262], at: [0, 0.12, 0], color: '#fff2e0' }));
  cake.add(slice);
  const knife = group([0.06, 0.95, 0.25]);
  knife.add(world.box({ size: [0.03, 0.32, 0.08], at: [0, -0.1, 0], color: '#d8dce8' }));
  knife.add(world.box({ size: [0.05, 0.18, 0.06], at: [0, 0.14, 0], color: '#2c1821' }));
  cake.add(knife);
  set.add(cake);
  set.add(world.spot({ from: [0, 3.0, -0.6], to: [0, 0.9, -1.5], color: '#ffc68a', intensity: 0.4, angle: 34, penumbra: 0.7 }));
  const candleLight = world.spot({ from: [0, 1.9, -1.2], to: [0, 0.5, -0.4], color: '#ffb066', intensity: 0.35, angle: 60, penumbra: 0.9 });
  set.add(candleLight);
  set.add(fx.burst({ at: [0, 1.75, -1.5], t0: T.blow, count: 46, speed: 0.9, gravity: -1.2, life: 1.6, color: '#c8c2d8', dir: [0, 1, 0], cone: 0.5, mote: 0.05 }));
  set.add(fx.burst({ at: [0.2, 1.2, -1.2], t0: T.katne, count: 26, speed: 1.8, gravity: 4, life: 0.5, color: '#ffd6e2', dir: [0, 1, 0.6], cone: 1.0, mote: 0.04 }));

  // HAPPY BIRTHDAY bunting on the back wall
  set.add(sign(4.2, 0.9, (g, w, h) => {
    const L = 'HAPPY BIRTHDAY'.split(''), n = L.length, cols = ['#e94b6a', '#ffd84a', '#3fa8a0', '#7c5cff', '#f08a3c'];
    g.strokeStyle = '#2c1821'; g.lineWidth = 6; g.beginPath(); g.moveTo(0, h * 0.12);
    g.quadraticCurveTo(w / 2, h * 0.36, w, h * 0.12); g.stroke();
    L.forEach((ch, i) => {
      if (ch === ' ') return;
      const x = (i + 0.5) * (w / n), y0 = h * 0.12 + Math.sin((i + 0.5) / n * Math.PI) * h * 0.18;
      g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(x - w / n * 0.46, y0 - 4); g.lineTo(x + w / n * 0.46, y0 - 4); g.lineTo(x, y0 + h * 0.62); g.closePath(); g.fill();
      g.fillStyle = cols[i % 5]; g.beginPath(); g.moveTo(x - w / n * 0.38, y0 + 2); g.lineTo(x + w / n * 0.38, y0 + 2); g.lineTo(x, y0 + h * 0.54); g.closePath(); g.fill();
      txt(g, ch, x, y0 + h * 0.2, h * 0.22, '#ffffff', { stroke: '#2c1821', sw: 6 });
    });
  }, { px: 220, at: [0, 3.55, -3.55] }));
  // string lights
  const bulbs = [];
  for (let i = 0; i < 16; i++) {
    const x = -3.3 + i * 0.44, y = 4.05 - Math.sin((i / 15) * Math.PI) * 0.35;
    const b = ball(0.045, [x, y, -3.5], world.glow({ color: ['#ffd84a', '#ff6ab8', '#7ee0ff'][i % 3], intensity: 2.0 })); set.add(b); bulbs.push(b);
  }
  // balloons
  const balloons = [[-2.8, 2.4, -2.8, '#e94b6a'], [-2.4, 2.7, -3.1, '#ffd84a'], [-3.0, 2.9, -2.2, '#3fa8a0'], [2.7, 2.6, -2.9, '#7c5cff'], [3.0, 2.3, -2.3, '#ff6ab8'], [2.4, 2.9, -3.2, '#f08a3c']].map(([x, y, z, c], i) => {
    const g0 = group([x, y, z]);
    const b = ball(0.3, [0, 0, 0], world.toon({ color: c })); b.scale.set(1, 1.2, 1); g0.add(b);
    g0.add(cyl(0.006, 0.006, 1.6, [0, -1.15, 0], '#f2eee6', 6));
    set.add(g0); return [g0, y, i];
  });
  // gifts
  [[-2.3, -1.6, 0.5, '#3fa8a0', '#ffd84a'], [-1.85, -1.9, 0.38, '#e94b6a', '#ffffff'], [2.4, -1.4, 0.45, '#7c5cff', '#ffd84a']].forEach(([x, z, s, c, rb]) => {
    set.add(world.box({ size: [s, s, s], at: [x, s / 2, z], color: c }));
    set.add(world.box({ size: [s + 0.01, s + 0.01, 0.07], at: [x, s / 2, z], color: rb }));
    set.add(world.box({ size: [0.07, s + 0.01, s + 0.01], at: [x, s / 2, z], color: rb }));
  });
  set.add(plant([3.0, 0, 1.8], 1.1));

  // wall TV (shows last birthday's clip)
  const TV = group([-2.15, 2.15, -3.52]);
  TV.add(world.box({ size: [1.6, 1.0, 0.08], color: '#1a1726' }));
  const tvOff = sign(1.48, 0.88, (g, w, h) => { g.fillStyle = '#20203a'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.06)'; g.beginPath(); g.moveTo(w * 0.6, 0); g.lineTo(w * 0.8, 0); g.lineTo(w * 0.4, h); g.lineTo(w * 0.2, h); g.fill(); }, { px: 240, at: [0, 0, 0.045] });
  const tvOn = sign(1.48, 0.88, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3b2a8a'); gr.addColorStop(1, '#f08a3c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w * 0.5, h * 0.5, h * 0.2, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke();
    g.fillStyle = '#2c1821'; g.beginPath(); g.arc(w * 0.46, h * 0.47, 5, 0, 7); g.arc(w * 0.54, h * 0.47, 5, 0, 7); g.fill();
    g.beginPath(); g.arc(w * 0.5, h * 0.53, h * 0.07, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.42, h * 0.31); g.lineTo(w * 0.58, h * 0.31); g.lineTo(w * 0.5, h * 0.06); g.closePath(); g.fill();
    rr(g, w * 0.04, h * 0.05, w * 0.36, h * 0.16, 10); g.fillStyle = '#e94b6a'; g.fill(); txt(g, 'PICHLA SAAL', w * 0.22, h * 0.13, h * 0.09, '#ffffff');
    g.fillStyle = 'rgba(0,0,0,0.5)'; g.fillRect(0, h * 0.86, w, h * 0.14); g.fillStyle = '#ffd84a'; g.fillRect(0, h * 0.86, w * 0.4, h * 0.03); txt(g, '▶  1:00', w * 0.15, h * 0.94, h * 0.08, '#ffffff');
  }, { px: 240, at: [0, 0, 0.046], glowI: 1.15, order: 1 });
  TV.add(tvOff); TV.add(tvOn); set.add(TV);

  // neon BDAY (right of the bunting)
  const neonOff = sign(2.3, 0.75, (g, w, h) => txt(g, 'BDAY', w / 2, h / 2, h * 0.75, '#4a2a52', { stroke: '#2a1530', sw: 6 }), { at: [1.55, 2.45, -3.55] });
  const neonOn = sign(2.3, 0.75, (g, w, h) => txt(g, 'BDAY', w / 2, h / 2, h * 0.75, '#ffffff'), { at: [1.55, 2.45, -3.53], glowI: 2.6, color: '#ff6ab8', order: 1 });
  set.add(neonOff); set.add(neonOn);

  // phone on tripod (appears on "phone saamne rakho"), facing the creator
  const tri = group([-0.62, 0.86, -1.15], 1.08);
  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.01, 0.01, 0.3, [Math.sin(a) * 0.07, 0.14, Math.cos(a) * 0.07], '#2c1821', 8); leg.rotation.set(Math.cos(a) * 0.3, 0, -Math.sin(a) * 0.3); tri.add(leg); }
  tri.add(world.box({ size: [0.24, 0.42, 0.03], at: [0, 0.48, 0], color: '#1c1a26' }));
  tri.add(world.quad({ size: [0.2, 0.37], at: [0, 0.48, 0.017], material: world.glow({ color: '#9fd8ff', intensity: 1.1 }) }));
  const triRec = ball(0.025, [0.07, 0.64, -0.02], world.glow({ color: '#ff3040', intensity: 2.4 })); tri.add(triRec);
  set.add(tri);

  // floating signs
  const kaam = sign(1.3, 0.44, pill('1 KAAM', '#ffd84a', '#2c1821'), { px: 300, at: [0.95, 2.75, -0.5], order: 2 });
  const minuteW = stopwatch('1:00', [0.15, 2.85, -0.7], 0.85);
  const Q = [['AAJ KAUN HO?', '#fdf7ec'], ['KYA CHAHTE HO?', '#ffe3a0'], ['KIS SE DARTE HO?', '#ffc2cf']].map(([s, f], i) => {
    const q = sign(1.1, 0.56, bub(f, s, '#2c1821', 0.17), { px: 300, at: [[-0.3, 1.3, 0.5][i], [3.15, 2.8, 3.6][i], -0.75], order: 2 + i });
    set.add(q); return q;
  });
  const rawSign = sign(1.1, 0.46, pill('RAW ✓', '#2fd16f', '#ffffff'), { px: 300, at: [0.0, 3.05, -0.7], order: 2 });
  const scriptPage = group([0.95, 2.4, -0.6]);
  scriptPage.add(sign(0.62, 0.8, (g, w, h) => { g.fillStyle = '#2c1821'; rr(g, 4, 4, w - 8, h - 8, 10); g.fill(); g.fillStyle = '#fdf7ec'; rr(g, 12, 12, w - 24, h - 24, 8); g.fill(); txt(g, 'SCRIPT', w / 2, h * 0.17, h * 0.1, '#2c1821'); g.fillStyle = '#b9aea0'; for (let i = 0; i < 6; i++) g.fillRect(w * 0.14, h * (0.32 + i * 0.1), w * (0.72 - (i % 2) * 0.15), 7); }, { px: 300, order: 2 }));
  scriptPage.add(stampX(0.6, [0, 0, 0.02]));
  const keemti = stopwatch('1:00', [-0.2, 2.75, -0.8], 1.0, 2);
  const keemtiTag = sign(1.3, 0.38, pill('KEEMTI ★', '#ffd84a', '#2c1821'), { px: 300, at: [-0.2, 2.07, -0.75], order: 3 });
  const plus1 = sign(1.2, 0.46, pill('+1 SAAL', '#7c5cff', '#ffffff'), { px: 300, at: [-1.3, 3.35, -2.4], order: 2 });
  const bookmark = group([1.3, 2.75, -0.4]);
  bookmark.scale.setScalar(1.6);
  bookmark.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300, order: 2 }));
  [kaam, minuteW, rawSign, scriptPage, keemti, keemtiTag, plus1, bookmark].forEach((o) => set.add(o));
  set.add(fx.burst({ at: [-0.2, 2.75, -0.7], t0: T.keemti, count: 60, speed: 2.6, gravity: 1.2, life: 1.1, color: '#ffe9a8', dir: [0, 0.5, 1], cone: 1.4, mote: 0.05 }));
  set.add(fx.burst({ at: [1.55, 2.45, -3.3], t0: T.bday, count: 70, speed: 3.0, gravity: 2, life: 1.1, color: '#ff9ad0', dir: [0, 0.3, 1], cone: 1.3, mote: 0.05 }));
  set.add(fx.burst({ at: [0.4, 3.2, -1.2], t0: T.agleBday + 0.1, count: 60, speed: 2.8, gravity: 3, life: 1.2, color: '#ffd84a', dir: [0, 1, 0.3], cone: 1.2, mote: 0.05 }));

  set.add(world.ambient({ sky: '#e8d8ff', ground: '#5a2a5a', intensity: 0.55 }));
  set.add(world.spot({ from: [-3, 4, 3], to: [0, 0.8, -1], color: '#f0e4ff', intensity: 0.4, angle: 45, penumbra: 0.6 }));
  set.add(fx.dust({ center: [0, 2, -1], size: [5, 3, 4], count: 70, color: '#ffd9b0', mote: 0.026 }));

  set.onUpdate((t) => {
    const out = t >= T.blow;
    flames.forEach(([f, core], i) => {
      const fl = 1 + 0.18 * Math.sin(t * 17 + i * 1.7) + 0.1 * Math.sin(t * 31 + i);
      // candles waver before blow; vanish on blow
      const lean = t >= T.blow - 0.35 && !out ? 0.6 : 0;
      f.visible = core.visible = !out;
      f.scale.set(1, fl, 1); f.rotation.z = lean + Math.sin(t * 9 + i) * 0.08;
    });
    flameMat.color.set('#ffb347').multiplyScalar(2.4 + 0.3 * Math.sin(t * 13));
    candleLight.visible = !out;
    // slice: knife drops at katne, slice slides out
    const kd = clamp01((t - (T.katne - 0.25)) / 0.25);
    knife.visible = t >= T.katne - 0.5 && t < T.katne + 1.4;
    knife.position.y = 0.95 - 0.4 * kd;
    const so = easeOut((t - (T.katne + 0.3)) / 0.5);
    slice.position.set(0.18 + 0.06 * so, 0, 0.3 + 0.32 * so); slice.visible = t >= T.katne + 0.25;
    bulbs.forEach((b, i) => { b.visible = Math.floor(t * 2 + i * 0.5) % 4 !== 0; });
    balloons.forEach(([g0, y, i]) => { g0.position.y = y + bob(t, 0.06, 0.25, i * 0.2); g0.rotation.z = bob(t, 0.06, 0.2, i * 0.3); });
    const tvLive = t >= T.wapas;
    tvOn.visible = tvLive; tvOff.visible = !tvLive;
    setS(tri, popS(t, T.rakho) * (t < 36.5 ? 1 : 0));
    triRec.visible = t > T.rakho + 0.3 && Math.floor(t * 2) % 2 === 0;
    setS(kaam, popS(t, T.kaam) * (t < 16.0 ? 1 : 0)); kaam.position.y = 2.75 + bob(t, 0.04, 0.6);
    setS(minuteW, popS(t, T.minute) * (t < 22.6 ? 1 : 0)); minuteW.rotation.z = bob(t, 0.06, 0.8);
    Q.forEach((q, i) => { setS(q, popS(t, [T.q1, T.q2, T.q3][i]) * (t < 27.2 ? 1 : 0)); q.position.y += 0; });
    setS(rawSign, popS(t, T.raw) * (t < 29.2 ? 1 : 0));
    setS(scriptPage, popS(t, T.script - 0.25) * (t < 29.2 ? 1 : 0));
    scriptPage.children[1].visible = t >= T.script + 0.2;
    setS(plus1, popS(t, T.agleBday + 0.1) * (t < 39.3 ? 1 : 0)); plus1.position.y = 3.35 + bob(t, 0.04, 0.6);
    setS(keemti, popS(t, T.keemti - 0.5) * (t < 42.75 ? 1 : 0)); keemti.rotation.z = bob(t, 0.05, 0.7);
    setS(keemtiTag, popS(t, T.keemti) * (t < 42.75 ? 1 : 0));
    setS(bookmark, 1.6 * popS(t, T.save) * (t < T.bday - 0.1 ? 1 : outS(t, T.bday - 0.1)));
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.75 + bob(t, 0.05, 0.5);
    const on = t >= T.bday && !(t >= T.bday + 0.07 && t < T.bday + 0.14);
    neonOn.visible = on; neonOff.visible = !on;
  });
  return set;
}

// ---------------------------------------------------------------- years space (every year: "agle saal better")
function yearsSpace() {
  const set = new Set3D({
    background: '#101634', fog: { color: '#1a2350', density: 0.035 },
    grade: { vignette: 0.36, vignetteColor: '#050818', saturation: 1.05 },
    bloom: { strength: 0.8, radius: 0.55, threshold: 1.0 }, charTint: '#eef0ff',
  });
  const fl = world.quad({ size: [40, 40], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: (() => { const t = world.tileTexture({ base: '#1e2a66', grout: '#4a5ad6', n: 4, line: 4 }); t.repeat.set(20, 20); return t; })() }) });
  fl.receiveShadow = true; set.add(fl);
  set.add(world.sun({ from: [-4, 8, 6], to: [0, 0, 0], color: '#e0e8ff', intensity: 0.35, area: 10 }));
  set.add(world.ambient({ sky: '#d0d8ff', ground: '#2a3a8a', intensity: 0.6 }));
  // three year calendars floating in a row
  const YEARS = ['2024', '2025', '2026'];
  const cals = YEARS.map((y, i) => {
    const g0 = group([-1.25 + i * 1.25, 2.4, -1.6 - i * 0.2]);
    g0.add(sign(1.1, 1.25, (g, w, h) => {
      rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#fdf7ec'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke();
      g.fillStyle = '#e94b6a'; g.fillRect(8, 8, w - 16, h * 0.24); txt(g, y, w / 2, h * 0.13, h * 0.16, '#ffffff');
      g.fillStyle = '#c9b9a0'; for (let r = 0; r < 4; r++) for (let c = 0; c < 5; c++) g.fillRect(w * (0.12 + c * 0.16), h * (0.36 + r * 0.14), w * 0.1, h * 0.08);
      g.fillStyle = '#f2b33d'; g.beginPath(); g.arc(w * 0.6, h * 0.53, w * 0.09, 0, 7); g.fill(); txt(g, '🎂', w * 0.6, h * 0.53, h * 0.08, '#2c1821');
    }, { px: 240 }));
    const b = sign(1.3, 0.72, bub('#ffe3a0', 'AGLE SAAL', '#2c1821', 0.17), { px: 300, at: [0.1, 1.0, 0.05], order: 2 });
    const b2 = sign(1.0, 0.3, pill('BETTER!', '#2fd16f', '#ffffff'), { px: 300, at: [0.15, 0.68, 0.08], order: 3 });
    g0.add(b); g0.add(b2); set.add(g0); return { g0, b, b2, y: 2.4 };
  });
  // diary with blank pages + X
  const diary = group([-0.85, 1.95, -0.7], 0.2);
  diary.add(world.box({ size: [1.3, 0.9, 0.06], at: [0, 0, -0.04], color: '#7c3a2a' }));
  diary.add(sign(1.2, 0.82, (g, w, h) => { g.fillStyle = '#fdf7ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#2c1821'; g.fillRect(w / 2 - 3, 0, 6, h); g.fillStyle = '#c9d6ff'; for (let i = 0; i < 6; i++) { g.fillRect(w * 0.06, h * (0.18 + i * 0.13), w * 0.38, 4); g.fillRect(w * 0.56, h * (0.18 + i * 0.13), w * 0.38, 4); } txt(g, 'KHAALI', w * 0.75, h * 0.5, h * 0.12, '#e94b6a'); }, { px: 260, at: [0, 0, 0.0], order: 1 }));
  const diaryX = stampX(0.8, [0, 0, 0.03]); diary.add(diaryX);
  set.add(diary);
  // REC button + X
  const recG = group([0.95, 2.05, -0.7], -0.2);
  recG.add(sign(0.9, 0.9, (g, w, h) => { g.fillStyle = '#2c1821'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.fillStyle = '#fdf7ec'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.38, 0, 7); g.fill(); g.fillStyle = '#ff3040'; g.beginPath(); g.arc(w / 2, h * 0.44, w * 0.2, 0, 7); g.fill(); txt(g, 'REC', w / 2, h * 0.76, h * 0.11, '#2c1821'); }, { px: 260, order: 1 }));
  const recX = stampX(0.8, [0, 0, 0.03]); recG.add(recX);
  set.add(recG);
  // KITNA BADLE? + ???
  const kb = sign(2.2, 0.55, pill('KITNA BADLE?', '#7c5cff', '#ffffff'), { px: 260, at: [0, 3.1, -0.9], order: 2 });
  const qm = sign(1.4, 0.8, (g, w, h) => txt(g, '? ? ?', w / 2, h / 2, h * 0.8, '#ffd84a', { stroke: '#2c1821', sw: 14 }), { px: 260, at: [0, 2.45, -0.85], order: 2 });
  set.add(kb); set.add(qm);
  const toks = [[-2.6, 3.4, -2.6, '#7c5cff'], [2.8, 3.1, -2.4, '#f08a3c'], [-3.4, 1.0, -1.0, '#3fa8a0'], [3.2, 0.8, -0.8, '#e94b6a']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -1], size: [8, 4, 4], count: 90, color: '#c8d4ff', mote: 0.03, intensity: 1.2 }));
  set.add(fx.burst({ at: [-0.85, 1.95, -0.6], t0: T.likha, count: 26, speed: 2.0, gravity: 3, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 }));
  set.add(fx.burst({ at: [0.95, 2.05, -0.6], t0: T.recNahi, count: 26, speed: 2.0, gravity: 3, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 }));
  set.onUpdate((t) => {
    const hits = [T.saal1 + 0.15, T.agle + 0.1, T.better - 0.1];
    cals.forEach(({ g0, b, b2, y }, i) => {
      const vis = t < 8.2;
      setS(g0, popS(t, hits[i] - 0.25) * (vis ? 1 : 0));
      g0.position.y = y + bob(t, 0.05, 0.4, i * 0.3); g0.rotation.z = bob(t, 0.03, 0.3, i);
      setS(b, popS(t, hits[i])); setS(b2, popS(t, hits[i] + 0.35));
      // older years fade grey once the next one appears
      b2.visible = b2.visible && !(i < 2 && t > hits[i + 1] + 0.3);
    });
    setS(diary, popS(t, 8.3) * (t < 11.3 ? 1 : 0)); diaryX.visible = t >= T.likha;
    setS(recG, popS(t, 9.7) * (t < 11.3 ? 1 : 0)); recX.visible = t >= T.recNahi;
    diary.position.y = 1.95 + bob(t, 0.04, 0.5); recG.position.y = 2.05 + bob(t, 0.04, 0.5, 0.3);
    setS(kb, popS(t, T.pata + 0.1)); setS(qm, popS(t, T.badle));
    qm.rotation.z = t >= T.badle ? bob(t, 0.08, 1.4) : 0;
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; });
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
  const header = (g, w, h) => { g.fillStyle = '#0f0b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c5cff'; g.fillRect(0, 0, w, h * 0.1); txt(g, 'ShifuCut', w / 2, h * 0.055, h * 0.05, '#ffffff'); };
  const face = (g, w, h, y) => { g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, y, w * 0.15, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.4, y - w * 0.13); g.lineTo(w * 0.6, y - w * 0.13); g.lineTo(w * 0.5, y - w * 0.36); g.closePath(); g.fill(); g.stroke(); };
  const screens = [
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'RAW CLIP', w / 2, h * 0.4, h * 0.06, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#cbbcff'); },
    (g, w, h) => { header(g, w, h); rr(g, w * 0.1, h * 0.3, w * 0.8, h * 0.14, 20); g.fillStyle = '#2b2160'; g.fill(); txt(g, 'BDAY.mp4  ✓', w / 2, h * 0.37, h * 0.055, '#7ee0a0'); txt(g, '1 MINUTE RAW', w / 2, h * 0.55, h * 0.045, '#ffffff'); },
    (g, w, h) => { header(g, w, h); txt(g, 'AUTO CUT', w / 2, h * 0.3, h * 0.07, '#ffffff'); txt(g, '✂', w / 2, h * 0.45, h * 0.12, '#ff8ac6'); rr(g, w * 0.1, h * 0.62, w * 0.8, h * 0.04, 12); g.fillStyle = '#2b2160'; g.fill(); rr(g, w * 0.1, h * 0.62, w * 0.6, h * 0.04, 12); g.fillStyle = '#2fd16f'; g.fill(); },
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#3b2a8a'); gr.addColorStop(1, '#f08a3c'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); face(g, w, h, h * 0.66); txt(g, 'REEL READY', w / 2, h * 0.2, h * 0.05, '#ffd84a'); },
  ].map((d) => { const q = sign(1.92, 3.95, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  const pills = ['Aaj tum', 'kaun', 'ho?'].map((s, i) => {
    const q = sign(1.4, 0.34, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2); g.fillStyle = '#2c1821'; g.fill(); txt(g, s, w / 2, h / 2, h * 0.55, i === 1 ? '#ffd84a' : '#ffffff'); }, { px: 260, at: [0, 1.25 - i * 0.42, 0.12], order: 2 });
    PH.add(q); return q;
  });
  const badge = sign(1.0, 0.42, pill('0:40', '#ffd84a', '#2c1821'), { px: 300, at: [0.55, 1.7, 0.14], order: 3 });
  PH.add(badge);
  set.add(PH);
  set.add(fx.burst({ at: [0, 2.6, -1.3], t0: T.reel, count: 60, speed: 2.8, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));
  // timeline: talk segments + UMM segments that get cut
  const TL = group([0, 1.05, -0.45]);
  TL.add(world.box({ size: [3.6, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => { const g2 = new THREE.Group(); g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.42, '#ffffff'); }, { px: 300, at: [0, 0, 0.04], order: 1 })); TL.add(g2); return g2; };
  const greens = [seg(0.75, '#2fd16f', 'BOLO'), seg(0.75, '#2fd16f', 'BOLO'), seg(0.75, '#2fd16f', 'BOLO')];
  const reds = [seg(0.42, '#ff4d5e', 'UMM'), seg(0.38, '#ff4d5e', 'AAH'), seg(0.38, '#ff4d5e', '...')];
  const before = { g: [-1.36, -0.13, 1.18], r: [-0.76, 0.47, 1.6] }, after = { g: [-0.78, 0.0, 0.78] };
  set.add(TL);
  reds.forEach((_, i) => set.add(fx.burst({ at: [before.r[i], 1.05, -0.35], t0: T.kat + i * 0.07, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));
  // flying clip card
  const fly = sign(0.62, 0.48, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, 18); g.fillStyle = '#2c1821'; g.fill(); rr(g, 14, 14, W - 28, H - 28, 12); g.fillStyle = '#f6a6c1'; g.fill();
    txt(g, '🎂', W / 2, H * 0.42, H * 0.3, '#2c1821'); txt(g, 'RAW', W / 2, H * 0.78, H * 0.16, '#2c1821');
  }, { px: 300 });
  set.add(fly);
  const toks = [[-0.6, 3.6, 1.2, '#7c5cff'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#3fa8a0'], [1.6, 0.5, 2.4, '#e94b6a'], [-5.6, 2.2, 0.6, '#ffd84a'], [4.8, 2.6, 0.8, '#7c5cff']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    TL.visible = t >= T.umm - 0.3;
    const si = t < T.land ? 0 : t < T.umm ? 1 : t < T.chalis ? 2 : 3;
    screens.forEach((q, i) => { q.visible = i === si; });
    pills.forEach((q, i) => setS(q, popS(t, T.caps + i * 0.25) * (t < T.chalis ? 1 : 0)));
    setS(badge, popS(t, T.chalis + 0.1)); badge.position.y = 1.7 + bob(t, 0.03, 0.6);
    const k = easeOut((t - (T.kat + 0.04)) / 0.45);
    greens.forEach((g2, i) => { g2.position.x = before.g[i] + (after.g[i] - before.g[i]) * k; });
    reds.forEach((g2, i) => {
      g2.position.x = before.r[i];
      const hit = T.umm + i * 0.12;
      const flash = t >= hit && (t - hit) * F < 3 ? 1.18 : 1;
      setS(g2, outS(t, T.kat + i * 0.07) * flash);
      g2.position.y = t >= hit && t < T.kat ? Math.sin(t * 40 + i) * 0.015 : 0;
    });
    const t0 = T.land - 0.55, u = clamp01((t - t0) / 0.55), e = u * u;
    fly.visible = t >= 29.0 && t < T.land;
    const a = [1.6, 2.7, 0.3], b = [0, 2.6, -1.4];
    const uu = t < t0 ? 0 : e;
    fly.position.set(a[0] + (b[0] - a[0]) * uu, a[1] + (b[1] - a[1]) * uu + Math.sin(u * Math.PI) * 0.5 + (t < t0 ? bob(t, 0.04, 0.8) : 0), a[2] + (b[2] - a[2]) * uu);
    fly.scale.setScalar(1 - 0.55 * uu); fly.rotation.z = (1 - u) * 0.4;
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- the video
export default defineVideo({
  cast: {
    creator: {
      body: { color: '#3fa8a0', pattern: 'buttons', accent: '#fff3e0' },
      hair: { style: 'bowl', color: '#24181c' },
      expr: 'neutral',
    },
  },
  props: {
    phone: () => {
      const g = new THREE.Group();
      g.add(world.box({ size: [0.13, 0.24, 0.025], at: [0, 0.1, 0.02], color: '#1c1a26' }));
      g.add(world.quad({ size: [0.11, 0.21], at: [0, 0.1, 0.034], material: world.glow({ color: '#9fd8ff', intensity: 1.2 }) }));
      return world.outlineProp(g, { width: 0.008 });
    },
  },
  sets: { party: partyRoom, years: yearsSpace, app: appSpace },

  shots: [
    { // 0.0 Apne birthday ki raat, yeh ek video record zaroor karna.
      id: 'open', set: 'party', start: 0,
      camera: [
        orbit({ t: 0, target: [0, 1.25, -1.5], dist: 2.2, yaw: 4, pitch: 14, fov: 58, push: 0.06, arc: 2 }),
        orbit({ t: 2.3, frames: 12, target: [0.5, 1.6, -0.9], dist: 3.6, yaw: -10, pitch: 6, push: 0.05, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [1.0, 0, -0.75], face: -25,
          track: [
            { t: 0, pose: ['stand', { headTurn: -30 }], expr: 'happy' },
            { t: T.rec - 0.2, pose: ['holdUp', { headTurn: 0 }], expr: 'excited', hold: { R: 'phone' } },
            { t: 3.3, pose: 'pointFwd', expr: 'smug', hold: { R: null } },
          ],
          talk: [[T.rec - 0.2, 3.77]],
        },
      },
    },
    { // 4.3 Har saal hum bolte hain, agle saal aur better banunga.
      id: 'saal', set: 'years', start: 4.3, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 4.1, target: [0, 2.3, -1.7], dist: 6.6, yaw: 8, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [1.0, 0, -0.6], face: -20,
          track: [
            { t: 4.1, pose: ['point', { headTurn: -30 }], expr: 'happy' },
            { t: T.agle, pose: 'holdUp', expr: 'excited' },
            { t: T.better, pose: 'cheer', expr: 'excited' },
          ],
          talk: [[T.agle, 7.75]],
        },
      },
    },
    { // 8.31 Par kabhi likha nahi, kabhi record nahi kiya.
      id: 'kabhi', set: 'years', start: 8.31, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 8.15, target: [0, 2.0, -0.7], dist: 5.2, yaw: -4, pitch: 3, fov: 58, push: 0.05, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [0, 0, 0.3], face: 0,
          track: [{ t: 8.15, visible: false }],
        },
      },
    },
    { // 11.38 Toh pata hi nahi chalta, kitna badle.
      id: 'pata', set: 'years', start: 11.38, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 11.2, target: [0, 2.0, -0.6], dist: 4.4, yaw: 8, pitch: 3, fov: 58, push: 0.05, arc: -1.8 }),
      ],
      actors: {
        creator: {
          at: [0.1, 0, -0.2], face: 0,
          track: [
            { t: 11.2, pose: 'think', expr: 'skeptical' },
            { t: T.badle, pose: 'shrug', expr: 'worried' },
          ],
        },
      },
    },
    { // 14.2 Is saal ek kaam karo.
      id: 'kaam', set: 'party', start: 14.2, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 14.0, target: [0.8, 1.9, -0.6], dist: 3.2, yaw: -12, pitch: 3, fov: 58, push: 0.05, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [1.0, 0, -0.55], face: -12,
          track: [
            { t: 14.0, pose: 'hips', expr: 'smug' },
            { t: T.kaam, pose: 'pointUp', expr: 'excited' },
          ],
          talk: [[14.2, 15.5]],
        },
      },
    },
    { // 16.07 Cake katne ke baad, candles bujhne se pehle, phone saamne rakho.
      id: 'cake', set: 'party', start: 16.07, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 15.9, target: [0.1, 1.25, -1.4], dist: 2.1, yaw: 8, pitch: 16, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: T.candles - 0.1, frames: 8, target: [0, 1.6, -1.5], dist: 1.6, yaw: -4, pitch: 8, push: 0.05, arc: -1.4 }),
        orbit({ t: T.phone - 0.1, frames: 12, target: [0.2, 1.4, -0.4], dist: 3.6, yaw: 18, pitch: 6, push: 0.04, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.85, 0, -0.45], face: -50,
          track: [
            { t: 15.9, pose: ['holdLow', { headTurn: -20 }], expr: 'happy' },
            { t: T.katne, pose: 'cheer', expr: 'excited' },
            { t: T.phone, pose: ['pointFwd', { headTurn: 10 }], expr: 'smug' },
          ],
        },
      },
    },
    { // 21.0 Aur ek minute bolo. Aaj tum kaun ho. Kya chahte ho. Kis cheez se darte ho.
      id: 'minute', set: 'party', start: 21.0, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 20.85, target: [0.3, 1.9, -0.7], dist: 4.0, yaw: 10, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.q1 - 0.15, frames: 12, target: [0.5, 2.45, -0.7], dist: 5.0, yaw: -2, pitch: 2, push: 0.04, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [0.75, 0, -0.35], face: -45,
          track: [
            { t: 20.85, pose: 'pointUp', expr: 'excited' },
            { t: T.q1, pose: ['think', { headTurn: 15 }], expr: 'neutral' },
            { t: T.q2, pose: 'holdOut', expr: 'happy' },
            { t: T.q3, pose: 'cower', expr: 'worried' },
          ],
          talk: [[T.q1, 27.0]],
        },
      },
    },
    { // 27.28 Raw, bina script.
      id: 'raw', set: 'party', start: 27.28, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 27.1, target: [0.4, 2.3, -0.6], dist: 3.8, yaw: 6, pitch: 2, fov: 58, push: 0.05, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.3, 0, -0.45], face: 20,
          track: [
            { t: 27.1, pose: 'cheer', expr: 'excited' },
            { t: T.script, pose: ['push', { headTurn: 30 }], expr: 'smug' },
          ],
        },
      },
    },
    { // 29.26 Phir ShifuCut pe daal do.
      id: 'import', set: 'app', start: 29.26, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 29.1, target: [0.4, 2.1, -1.0], dist: 5.6, yaw: 14, pitch: 5, fov: 58, push: 0.05, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [1.45, 0, -0.3], face: -35,
          track: [
            { t: 29.1, pose: ['point', { headTurn: -25 }], expr: 'excited' },
            { t: T.land, pose: 'cheer' },
          ],
        },
      },
    },
    { // 31.16 Umm kat jaayenge, captions lag jaayenge, chalis second ki saaf reel ban jaayegi.
      id: 'cut', set: 'app', start: 31.16, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 31.0, target: [0, 1.2, -0.5], dist: 3.2, yaw: 10, pitch: 11, fov: 58, push: 0.04, arc: 2 }),
        orbit({ t: T.caps - 0.15, frames: 12, target: [0.1, 2.4, -1.5], dist: 4.4, yaw: 4, pitch: 1, push: 0.05, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [1.45, 0, -0.5], face: -30,
          track: [
            { t: 31.0, pose: 'hips', expr: 'smug' },
            { t: T.kat, pose: 'cheer', expr: 'excited' },
            { t: T.caps, pose: ['pointUp', { headTurn: -30 }], expr: 'happy' },
            { t: T.reel, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 36.59 Aur agle birthday pe jab yeh wapas dekhoge... tab samjhoge ki ek minute kitna keemti tha.
      id: 'agle', set: 'party', start: 36.59, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 36.4, target: [-1.2, 2.3, -2.4], dist: 4.4, yaw: 14, pitch: 3, fov: 58, push: 0.045, arc: -2 }),
        orbit({ t: T.samjhoge - 0.1, frames: 14, target: [-0.3, 2.3, -0.9], dist: 3.8, yaw: 4, pitch: 2, push: 0.05, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [-1.5, 0, -2.0], face: 170,
          track: [
            { t: 36.4, pose: 'cheer', expr: 'happy' },
            { t: T.wapas, pose: ['stand', { headTurn: 0 }], expr: 'surprised' },
            { t: T.samjhoge - 0.1, at: [0.7, 0, -0.5], face: -20, pose: ['holdOut', { headTurn: -30 }], expr: 'happy' },
            { t: T.keemti, pose: 'pointUp', expr: 'excited' },
          ],
        },
      },
    },
    { // 42.8 Bas ek minute, har birthday ki raat.
      id: 'blow', set: 'party', start: 42.8, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 42.65, target: [0.3, 1.45, -1.3], dist: 2.6, yaw: -14, pitch: 10, fov: 58, push: 0.05, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [0.75, 0, -0.75], face: -60,
          track: [
            { t: 42.65, pose: 'holdUp', expr: 'happy' },
            { t: T.har, pose: ['stand', { lean: 14 }], expr: 'smug' },
            { t: T.blow - 0.35, pose: ['stand', { lean: 22 }], mouth: 'o', expr: 'closed' },
            { t: T.blow + 0.2, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 45.8 Yeh video save kar lo taaki bhool na jao, aur comment mein BDAY likho.
      id: 'cta', set: 'party', start: 45.8, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 45.65, target: [0.6, 2.0, -0.5], dist: 4.0, yaw: 6, pitch: 2, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.comment, frames: 12, target: [1.3, 2.3, -2.2], dist: 4.4, yaw: -4, pitch: -2, push: 0.06, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.3, 0, -0.3], face: -10,
          track: [
            { t: 45.65, pose: 'pointFwd', expr: 'happy' },
            { t: T.save, pose: ['mirror', 'pointUp'], expr: 'excited' },
            { t: T.comment, pose: ['point', { headTurn: -30 }], expr: 'smug' },
            { t: T.bday, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
  ],

  fx: [
    fx.flash({ t: T.blow, frames: 5, strength: 0.55, bloom: 0.7, color: '#fff2d0' }),
    fx.flash({ t: T.keemti, frames: 4, strength: 0.3, bloom: 0.5, color: '#fff2c0' }),
    fx.flash({ t: T.bday, frames: 4, strength: 0.4, bloom: 0.6, color: '#ffe0f0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 36.59, gainDb: -6 }, { t: T.blow, gainDb: 0 }] },
    sfx: [
      { t: 0.1, file: 'audio/sparkle.wav', peakDb: -24 },
      { t: T.rec, file: 'audio/shutter.wav', peakDb: -22 },
      { t: 4.15, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.saal1 + 0.15, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.agle + 0.1, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.better - 0.1, file: 'audio/bubble.wav', peakDb: -21 },
      { t: T.likha, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.recNahi, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.badle, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.kaam, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.katne, file: 'audio/snip.wav', peakDb: -18 },
      { t: T.rakho, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.minute, file: 'audio/click.wav', peakDb: -20 },
      { t: T.q1, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.q2, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.q3, file: 'audio/bubble.wav', peakDb: -21 },
      { t: T.raw, file: 'audio/ding.wav', peakDb: -21 },
      { t: T.script + 0.2, file: 'audio/punch.wav', peakDb: -16 },
      { t: 29.1, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.land, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.umm, file: 'audio/click.wav', peakDb: -24 },
      { t: T.kat, file: 'audio/snip.wav', peakDb: -18 },
      { t: T.kat + 0.04, file: 'audio/poof.wav', peakDb: -21 },
      { t: T.caps, file: 'audio/pop.wav', peakDb: -23 },
      { t: T.chalis + 0.1, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.reel, file: 'audio/sparkle.wav', peakDb: -21 },
      { t: T.agleBday + 0.1, file: 'audio/sparkle.wav', peakDb: -21 },
      { t: T.wapas, file: 'audio/click.wav', peakDb: -22 },
      { t: T.keemti, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.blow, file: 'audio/poof.wav', peakDb: -16 },
      { t: T.blow + 0.05, file: 'audio/boom.wav', peakDb: -14 },
      { t: T.save, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.bday, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
