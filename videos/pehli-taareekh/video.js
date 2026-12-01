// #2 "Mahine ki pehli taareekh" (Raat ka ritual). Voiceover: ElevenLabs Rudra, 48.4 s.
//   node engine/render.mjs videos/pehli-taareekh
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


function card(label, at, rotY = 0, w = 0.6, fill = '#fdf7ec', ink = '#2c1821') {
  return sign(w, w * 0.62, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, 18); g.fillStyle = '#2c1821'; g.fill();
    rr(g, 14, 14, W - 28, H - 28, 12); g.fillStyle = fill; g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? fill : '#2c1821'; g.fillRect(14 + i * (W - 28) / 6, 14, (W - 28) / 6, H * 0.2); }
    txt(g, label, W / 2, H * 0.62, H * 0.24, ink);
  }, { px: 300, at, rot: [0, rotY, 0], order: 2 });
}
const bubDraw = (fill, s, c) => (g, w, h) => {
  g.fillStyle = '#2c1821'; rr(g, 6, 6, w - 12, h * 0.75, 40); g.fill();
  g.beginPath(); g.moveTo(w * 0.3, h * 0.7); g.lineTo(w * 0.22, h * 0.97); g.lineTo(w * 0.48, h * 0.75); g.fill();
  g.fillStyle = fill; rr(g, 16, 16, w - 32, h * 0.75 - 20, 32); g.fill();
  txt(g, s, w / 2, h * 0.41, h * Math.min(0.22, 2.0 / s.length), c);
};
function bookmarkSign() {
  const b = new THREE.Group();
  b.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300 }));
  return b;
}

// ---------------------------------------------------------------- the calendar room (hero set for this script)
const PAGES = [['NOVEMBER', '30'], ['DECEMBER', '1'], ['JANUARY', '1'], ['FEBRUARY', '1'], ['MARCH', '1'], ['APRIL', '1']];
const TEARS = [0.30, 11.99, 12.30, 12.60, 41.94];
const pageAt = (t) => TEARS.filter((x) => t >= x).length;

function calRoom() {
  const set = new Set3D({
    background: '#13202e', fog: { color: '#1d3346', density: 0.02 },
    grade: { vignette: 0.36, vignetteColor: '#08121c', saturation: 1.06 },
    bloom: { strength: 0.72, radius: 0.5, threshold: 1.0 }, charTint: '#f1f0ff',
  });
  set.add(world.room({
    w: 7.2, h: 4.2, d: 7.2,
    wall: { map: world.paintedTexture({ base: '#3f7488', count: 260, seed: 31 }), tile: 2.4 },
    floor: { map: world.plankTexture({ base: '#7a5640', planks: 4 }), tile: 2.2 },
    ceiling: { color: '#2b4d5e' }, open: ['front'],
  }));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), world.toon({ color: '#c9705a' }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(-0.2, 0.006, -1.4); rug.receiveShadow = true; set.add(rug);

  // giant tear-off calendar
  const cal = group([0.9, 2.2, -3.52]);
  cal.add(world.box({ size: [1.9, 2.35, 0.06], color: '#2c1821' }));
  for (let i = 0; i < 6; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.018, 8, 20), world.toon({ color: '#c9cbd6' })); r.position.set(-0.7 + i * 0.28, 1.12, 0.06); cal.add(r); }
  const pageDraw = (m, n) => (g, w, h) => {
    g.fillStyle = '#fdf7ec'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#e94b6a'; g.fillRect(0, 0, w, h * 0.22);
    txt(g, m, w / 2, h * 0.11, h * 0.1, '#ffffff');
    txt(g, n, w / 2, h * 0.6, h * 0.55, n === '1' ? '#e94b6a' : '#2c1821');
    g.strokeStyle = '#d8ccb8'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, h * 0.995); g.lineTo(w, h * 0.995); g.stroke();
  };
  const PW = 1.72, PH = 2.12;
  const pages = PAGES.map(([m, n]) => { const q = sign(PW, PH, pageDraw(m, n), { px: 200, at: [0, -0.05, 0.04], order: 1 }); cal.add(q); return q; });
  const flyers = TEARS.map((_, i) => { const q = sign(PW, PH, pageDraw(...PAGES[i]), { px: 200, at: [0, -0.05, 0.07], order: 2 }); q.material.side = THREE.DoubleSide; cal.add(q); return q; });
  const star = sign(0.55, 0.55, (g, w, h) => {
    g.fillStyle = '#ffd84a'; g.strokeStyle = '#2c1821'; g.lineWidth = 10; g.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? w * 0.2 : w * 0.46; g.lineTo(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r); }
    g.closePath(); g.fill(); g.stroke();
  }, { px: 240, at: [0.55, 0.35, 0.1], order: 3 });
  cal.add(star);
  set.add(cal);

  // neon PEHLI above the calendar
  const neonOff = sign(1.5, 0.42, (g, w, h) => txt(g, 'PEHLI', w / 2, h / 2, h * 0.75, '#7a4a6a', { stroke: '#3a1f3a', sw: 6 }), { at: [0.9, 3.75, -3.56] });
  const neonOn = sign(1.5, 0.42, (g, w, h) => txt(g, 'PEHLI', w / 2, h / 2, h * 0.75, '#ffffff'), { at: [0.9, 3.75, -3.54], glowI: 1.5, color: '#ffd84a' });
  set.add(neonOff); set.add(neonOn);

  // desk with chai, phone, lamp; window above
  set.add(world.box({ size: [1.6, 0.07, 0.8], at: [-2.1, 0.78, -3.1], color: '#9b6b4a' }));
  for (const [x, z] of [[-2.8, -3.4], [-2.8, -2.8], [-1.4, -3.4], [-1.4, -2.8]]) set.add(world.box({ size: [0.07, 0.76, 0.07], at: [x, 0.38, z], color: '#6b4a38' }));
  const cupG = group([-1.6, 0.815, -2.85]);
  cupG.add(cyl(0.1, 0.08, 0.22, [0, 0.11, 0], '#fbfaf5'));
  const chai = new THREE.Mesh(new THREE.CircleGeometry(0.088, 24), world.flat({ color: '#b5713e' })); chai.rotation.x = -Math.PI / 2; chai.position.y = 0.215; cupG.add(chai);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.014, 8, 16), world.toon({ color: '#fbfaf5' })); handle.position.set(0.11, 0.12, 0); cupG.add(handle);
  set.add(world.outlineProp(cupG, { width: 0.008 }));
  const steamTex = (g, w, h) => { g.strokeStyle = '#ffffff'; g.lineWidth = w * 0.16; g.lineCap = 'round'; g.beginPath(); for (let y = 0; y <= h; y += 4) { const x = w / 2 + Math.sin(y / h * Math.PI * 2) * w * 0.25; if (y === 0) g.moveTo(x, h - y); else g.lineTo(x, h - y); } g.stroke(); };
  const steams = [0, 1, 2].map((i) => { const q = sign(0.08, 0.3, steamTex, { px: 300, at: [-1.6 + (i - 1) * 0.05, 1.2, -2.85], glowI: 0.9, color: '#ffffff', order: 2 }); q.material.opacity = 0.7; set.add(q); return q; });
  const snow = sign(0.32, 0.32, (g, w, h) => { g.strokeStyle = '#9fd8ff'; g.lineWidth = w * 0.08; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { const a = (i * Math.PI) / 3; g.beginPath(); g.moveTo(w / 2 - Math.cos(a) * w * 0.42, h / 2 - Math.sin(a) * h * 0.42); g.lineTo(w / 2 + Math.cos(a) * w * 0.42, h / 2 + Math.sin(a) * h * 0.42); g.stroke(); } }, { px: 300, at: [-1.38, 1.3, -2.8], glowI: 1.3, color: '#bfe6ff', order: 2 });
  set.add(snow);
  const deskPhone = group([-2.2, 0.83, -3.0]);
  deskPhone.add(world.box({ size: [0.17, 0.02, 0.32], color: '#1c1a26' }));
  deskPhone.add(world.quad({ size: [0.15, 0.29], at: [0, 0.012, 0], rot: [-Math.PI / 2, 0, 0], material: world.glow({ color: '#9fd8ff', intensity: 1.2 }) }));
  set.add(deskPhone);
  set.add(cyl(0.12, 0.14, 0.04, [-2.65, 0.83, -3.25], '#2c1821'));
  set.add(cyl(0.02, 0.02, 0.5, [-2.65, 1.08, -3.25], '#2c1821'));
  set.add(cyl(0.06, 0.2, 0.2, [-2.6, 1.35, -3.15], '#f2b33d'));
  set.add(ball(0.07, [-2.6, 1.26, -3.15], world.glow({ color: '#ffd38a', intensity: 2.4 })));
  set.add(world.spot({ from: [-2.6, 1.3, -3.1], to: [-1.9, 0.6, -2.7], color: '#ffc070', intensity: 0.45, angle: 60, penumbra: 0.7 }));
  set.add(world.box({ size: [0.5, 0.06, 0.5], at: [-2.1, 0.42, -2.3], color: '#3b3f63' }));
  set.add(world.box({ size: [0.5, 0.6, 0.06], at: [-2.1, 0.75, -2.05], color: '#3b3f63' }));
  const win = world.barredWindow({ w: 1.3, h: 0.9, bars: 1, cross: 1, frame: '#24404f', bar: '#24404f', glowColor: '#9fc6ff', intensity: 0.8, halo: 0.4 });
  win.position.set(-2.1, 2.55, -3.53); set.add(win);
  set.add(ball(0.11, [-1.8, 2.75, -3.57], world.glow({ color: '#fffbe8', intensity: 1.8 })));
  set.add(world.windowLight({ window: win, dir: [0.25, -0.55, 0.8], color: '#b9caff', intensity: 0.2 }));
  set.add(fx.lightShaft({ window: win, dir: [0.25, -0.55, 0.8], length: 4.5, color: '#c5d4ff', opacity: 0.13, spread: 1.3 }));

  // fairy lights along the top of the back wall
  const bulbs = [];
  for (let i = 0; i < 16; i++) {
    const x = -3.3 + i * 0.44, y = 3.85 - Math.sin((i / 15) * Math.PI) * 0.18;
    const m = ball(0.045, [x, y, -3.5], world.glow({ color: ['#ffd84a', '#ff8ac6', '#7ee0ff'][i % 3], intensity: 2 }));
    set.add(m); bulbs.push(m);
  }
  // floor lamp + bean bag
  set.add(cyl(0.2, 0.22, 0.04, [2.8, 0.02, -2.7], '#2c1821'));
  set.add(cyl(0.025, 0.025, 1.7, [2.8, 0.87, -2.7], '#2c1821'));
  set.add(cyl(0.18, 0.3, 0.32, [2.8, 1.8, -2.7], '#f0d9b0'));
  set.add(ball(0.09, [2.8, 1.7, -2.7], world.glow({ color: '#ffdca0', intensity: 2.2 })));
  set.add(world.spot({ from: [2.8, 1.75, -2.7], to: [1.5, 0, -1.6], color: '#ffd29a', intensity: 0.35, angle: 60, penumbra: 0.8 }));
  const bean = ball(0.55, [2.3, 0.35, -1.5], world.toon({ color: '#f2b33d' })); bean.scale.set(1, 0.65, 1); set.add(bean);
  set.add(plant([-3.0, 0, 2.2], 1.2));
  set.add(plant([1.6, 0, 2.6], 0.9));
  set.add(world.ambient({ sky: '#c9e2ff', ground: '#3a5a6a', intensity: 0.58 }));
  set.add(fx.dust({ center: [-0.3, 1.9, -1.8], size: [4, 2.8, 3.4], count: 55, color: '#e6f2ff', mote: 0.026 }));

  // timed signs
  const loop = group([-1.25, 2.55, -2.3]);
  loop.add(sign(1.5, 0.62, bubDraw('#ffe066', 'PICHHLE MAHINE JAISA', '#2c1821'), { px: 300, order: 2 }));
  const arrow = sign(0.4, 0.4, (g, w, h) => { g.lineWidth = w * 0.12; g.lineCap = 'round'; g.strokeStyle = '#2c1821'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.32, 0.4, Math.PI * 1.8); g.stroke(); g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.86, h * 0.22); g.lineTo(w * 0.9, h * 0.55); g.lineTo(w * 0.62, h * 0.4); g.fill(); }, { px: 300, at: [0.78, 0.25, 0.01], order: 3 });
  loop.add(arrow); set.add(loop);
  const promise = sign(1.3, 0.62, bubDraw('#ffffff', 'IS BAAR PAKKA!', '#e94b6a'), { px: 300, at: [-0.95, 2.55, -1.6], order: 2 });
  set.add(promise);
  const badi = group([-1.35, 2.45, -2.4]);
  badi.add(sign(1.7, 0.75, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#5b3b2e'; g.fill(); g.lineWidth = 10; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, 'BADI', w / 2, h * 0.32, h * 0.32, '#ffd84a'); txt(g, 'SHURUAAT', w / 2, h * 0.7, h * 0.26, '#ffffff'); }, { px: 260, order: 2 }));
  const badiX = stampX(0.9, [0, 0, 0.04]); badi.add(badiX);
  set.add(badi);
  const pehliSign = sign(1.1, 0.46, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2); g.fillStyle = '#2fd16f'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, 'PEHLI ✓', w / 2, h / 2, h * 0.5, '#ffffff'); }, { px: 260, at: [-0.2, 3.05, -2.3], order: 2 });
  set.add(pehliSign);
  const posted = sign(1.2, 0.6, bubDraw('#2fd16f', 'POSTED ✓', '#ffffff'), { px: 300, at: [0.35, 2.65, -1.5], order: 2 });
  set.add(posted);
  ['#ffd84a', '#ff8ac6', '#7ee0ff'].forEach((c, i) => set.add(fx.burst({ at: [-0.1 + (i - 1) * 0.5, 2.7, -1.7], t0: 36.97 + i * 0.05, count: 45, speed: 3.2, gravity: 2.2, life: 1.6, color: c, dir: [0, 1, 0.3], cone: 1.4, mote: 0.05 })));
  set.add(fx.burst({ at: [0.9, 2.0, -3.3], t0: 0.30, count: 30, speed: 2, gravity: 4, life: 0.7, color: '#fdf7ec', dir: [0, 0.3, 1], cone: 1, mote: 0.04 }));
  set.add(fx.burst({ at: [0.9, 2.0, -3.3], t0: 41.94, count: 30, speed: 2, gravity: 4, life: 0.7, color: '#fdf7ec', dir: [0, 0.3, 1], cone: 1, mote: 0.04 }));
  const vid1 = card('VIDEO 1', [2.15, 2.45, -3.2], -0.25, 0.75, '#ffd84a');
  set.add(vid1);
  const bm = bookmarkSign(); bm.position.set(-1.15, 2.25, -1.3); set.add(bm);

  set.onUpdate((t) => {
    const cur = pageAt(t);
    pages.forEach((q, i) => { q.visible = i === cur; });
    flyers.forEach((q, i) => {
      const u = (t - TEARS[i]) / 0.65;
      q.visible = u >= 0 && u < 1;
      if (!q.visible) return;
      q.position.set(0.35 * u, -0.05 - 2.4 * u * u, 0.07 + 0.9 * u);
      q.rotation.set(-1.3 * u, 0.4 * u, 0.6 * u);
    });
    setS(star, popS(t, 37.2));
    const on = t >= 47.21 && !(t >= 47.28 && t < 47.35);
    neonOn.visible = on; neonOff.visible = !on;
    bulbs.forEach((b, i) => { b.visible = Math.floor(t * 2 + i * 0.7) % 4 !== 0; });
    // chai steam stops as it goes cold
    const hot = 1 - clamp01((t - 34.12) / 0.5);
    steams.forEach((q, i) => {
      const ph = (t * 0.55 + i / 3) % 1;
      q.position.y = 1.15 + ph * 0.45; q.position.x = -1.6 + (i - 1) * 0.06 + bob(t, 0.02, 0.8, i);
      setS(q, hot * (0.6 + 0.4 * Math.sin(ph * Math.PI)));
    });
    chai.material.color.set(t < 34.6 ? '#b5713e' : '#8c7a6e');
    setS(snow, popS(t, 34.79) * (t < 35.15 ? 1 : 0)); snow.rotation.z = t * 0.8;
    setS(loop, popS(t, 3.17) * outS(t, 5.3)); arrow.rotation.z = -t * 3;
    loop.position.y = 2.55 + bob(t, 0.03, 0.6);
    // promise: pops, then slides off toward next month
    setS(promise, popS(t, 6.86) * outS(t, 12.56));
    const k = easeOut((t - 11.7) / 0.85);
    promise.position.x = -0.95 + 3.6 * k; promise.position.y = 2.55 + bob(t, 0.03, 0.7) + 0.3 * k;
    // badi crashes down, gets crossed
    const tb = 39.11, td = 0.18;
    badi.visible = t >= tb - td && t < 41.6;
    badi.position.y = t < tb ? 2.45 + 1.8 * (1 - Math.pow((t - (tb - td)) / td, 2)) : 2.45;
    const sq = (t - tb) * F; badi.scale.set(1, sq >= 0 && sq < 1 ? 0.82 : sq >= 1 && sq < 2 ? 1.06 : 1, 1);
    setS(badiX, popS(t, 39.48));
    setS(pehliSign, popS(t, 40.26) * (t < 41.6 ? 1 : 0)); pehliSign.position.y = 3.05 + bob(t, 0.03, 0.7);
    setS(posted, popS(t, 37.2) * (t < 38.0 ? 1 : 0));
    setS(vid1, popS(t, 42.88) * (t < 43.85 ? 1 : 0)); vid1.position.y = 2.45 + bob(t, 0.03, 0.6);
    setS(bm, popS(t, 44.38) * (t < 47.1 ? 1 : outS(t, 47.1)));
    bm.rotation.y = Math.sin(t * 1.4) * 0.35; bm.position.y = 2.25 + bob(t, 0.05, 0.5);
  });
  return set;
}

// ---------------------------------------------------------------- studio (plan + recording)
function studio() {
  const set = new Set3D({
    background: '#1d1640', fog: { color: '#2b2160', density: 0.02 },
    grade: { vignette: 0.3, vignetteColor: '#120a30', saturation: 1.05 },
    bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, charTint: '#f3eeff',
  });
  set.add(world.room({
    w: 6.4, h: 4.0, d: 6.4,
    wall: { map: world.tileTexture({ base: '#4b3a8a', n: 6, jitter: 0.05, line: 6 }), tile: 1.4 },
    floor: { map: world.plankTexture({ base: '#7b5638', planks: 4 }), tile: 2 },
    ceiling: { color: '#2f2462' }, open: ['front'],
  }));
  const P = group([0, 2.75, -3.17]);
  P.add(sign(2.7, 1.7, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 20); g.fillStyle = '#1b1530'; g.fill();
    txt(g, 'NAYA PLAN', w / 2, h * 0.15, h * 0.15, '#ffd84a');
    g.fillStyle = '#ffd84a'; g.fillRect(w * 0.2, h * 0.255, w * 0.6, 5);
  }, { px: 260 }));
  const big = sign(2.3, 0.9, (g, w, h) => { txt(g, '30 DIN', w / 2, h * 0.3, h * 0.32, '#ff8ac6'); txt(g, '30 REELS', w / 2, h * 0.72, h * 0.32, '#ff8ac6'); }, { px: 260, at: [0, -0.15, 0.01], order: 2 });
  P.add(big);
  const lines = [['1 TAAREEKH', '#e6e2f4'], ['1 VIDEO', '#7ee0ff'], ['BAS EK.', '#2fd16f']].map(([s, c], i) => {
    const q = sign(2.5, 0.36, (g, w, h) => txt(g, s, w / 2, h / 2, h * 0.68, c), { px: 260, at: [0, 0.28 - i * 0.42, 0.01], order: 2 });
    P.add(q); return q;
  });
  const frameMat = world.glow({ color: '#ffcf4a', intensity: 1.8 });
  [[0, 0.87, 2.78, 0.05], [0, -0.87, 2.78, 0.05], [1.37, 0, 0.05, 1.79], [-1.37, 0, 0.05, 1.79]].forEach(([x, y, w, h]) => P.add(world.box({ size: [w, h, 0.03], at: [x, y, 0.01], material: frameMat, shadow: false })));
  set.add(P);

  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.015, 0.015, 1.4, [Math.sin(a) * 0.22, 0.68, 0.9 + Math.cos(a) * 0.22], '#2c1821', 8); leg.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); set.add(leg); }
  set.add(cyl(0.02, 0.02, 0.2, [0, 1.42, 0.9], '#2c1821', 8));
  set.add(world.box({ size: [0.3, 0.56, 0.03], at: [0, 1.62, 0.9], color: '#1c1a26' }));
  const rec = ball(0.035, [0.1, 1.86, 0.92], world.glow({ color: '#ff3040', intensity: 2.4 })); set.add(rec);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 64), world.glow({ color: '#fff6e8', intensity: 1.2 }));
  ring.position.set(0, 1.62, 0.93); set.add(ring);
  set.add(world.spot({ from: [0, 1.7, 1.2], to: [0, 1.0, -0.9], color: '#fff1e0', intensity: 0.35, angle: 45, penumbra: 0.8 }));
  set.add(world.spot({ from: [0, 3.9, 0.0], to: [0, 0, -0.9], color: '#ffe6c0', intensity: 0.45, angle: 38, penumbra: 0.6 }));
  set.add(fx.lightCone({ at: [0, 3.95, -0.6], length: 3.9, radius: 1.4, color: '#b49cff', opacity: 0.22 }));
  set.add(world.ambient({ sky: '#e0d8ff', ground: '#5a4a9a', intensity: 0.55 }));
  set.add(world.box({ size: [1.8, 0.45, 0.8], at: [-2.1, 0.23, -2.6], color: '#e46a4f' }));
  set.add(world.box({ size: [1.8, 0.6, 0.2], at: [-2.1, 0.6, -2.95], color: '#c9553d' }));
  set.add(plant([2.4, 0, -2.5], 1.1));
  set.add(plant([-2.5, 0, 1.9], 1.2));
  set.add(plant([2.2, 0, 2.2], 0.8));
  set.add(fx.dust({ center: [0, 2, -1], size: [3, 3, 3], count: 60, color: '#efe6ff', mote: 0.026 }));

  const bubble = (draw, at) => { const q = sign(0.85, 0.62, draw, { px: 300, at, rot: [0, 0.15, 0], order: 2 }); set.add(q); return q; };
  const atak = bubble(bubDraw('#ff4d5e', 'ATAK GAYE?', '#ffffff'), [-0.7, 2.35, -0.6]);
  const ok = bubble(bubDraw('#2fd16f', 'KOI BAAT NAHI ✓', '#ffffff'), [-0.7, 2.35, -0.58]);
  const raho = bubble(bubDraw('#ffe066', 'BOLTE RAHO!', '#2c1821'), [0.5, 2.45, -0.6]);

  set.onUpdate((t) => {
    const lit = t >= 13.99 && !(t >= 14.06 && t < 14.12);
    frameMat.color.set('#ffcf4a').multiplyScalar(lit ? 1.8 : 0.25);
    const bs = t < 13.99 ? 0 : t < 14.49 ? popS(t, 13.99) : t < 16.22 ? 0.6 : t < 16.85 ? 0.28 : 0;
    setS(big, bs);
    lines.forEach((q, i) => setS(q, popS(t, [17.02, 18.07, 19.28][i])));
    rec.visible = t > 19.7 && Math.floor(t * 2) % 2 === 0;
    setS(atak, popS(t, 22.74) * (t < 23.87 ? 1 : 0));
    setS(ok, popS(t, 23.87));
    setS(raho, popS(t, 24.95));
    [atak, ok].forEach((b) => { b.position.y = 2.35 + bob(t, 0.03, 0.8); });
    raho.position.y = 2.45 + bob(t, 0.03, 0.8, 0.4);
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
    (g, w, h) => { header(g, w, h); rr(g, w * 0.1, h * 0.3, w * 0.8, h * 0.13, 20); g.fillStyle = '#2b2160'; g.fill(); txt(g, 'RAW VIDEO  ✓', w / 2, h * 0.365, h * 0.05, '#7ee0a0'); txt(g, 'LOADED', w / 2, h * 0.55, h * 0.045, '#ffffff'); },
    (g, w, h) => { header(g, w, h); txt(g, 'AUTO CUT', w / 2, h * 0.3, h * 0.07, '#ffffff'); txt(g, '✂', w / 2, h * 0.45, h * 0.12, '#ff8ac6'); rr(g, w * 0.1, h * 0.62, w * 0.8, h * 0.04, 12); g.fillStyle = '#2b2160'; g.fill(); rr(g, w * 0.1, h * 0.62, w * 0.6, h * 0.04, 12); g.fillStyle = '#2fd16f'; g.fill(); },
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#3b2a8a'); gr.addColorStop(1, '#f08a3c'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.38, w * 0.16, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); g.fillStyle = '#f08a3c'; rr(g, w * 0.3, h * 0.48, w * 0.4, h * 0.3, 60); g.fill(); g.stroke(); },
  ].map((d) => { const q = sign(SW, SH, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  const pills = ['Captions', 'khud lag', 'jaate hain'].map((s, i) => {
    const q = sign(1.5, 0.34, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2); g.fillStyle = '#2c1821'; g.fill(); txt(g, s, w / 2, h / 2, h * 0.55, i === 1 ? '#ffd84a' : '#ffffff'); }, { px: 260, at: [0, 0.45 - i * 0.42, 0.12], order: 2 });
    PH.add(q); return q;
  });
  set.add(PH);
  set.add(fx.burst({ at: [0, 1.8, -1.3], t0: 32.2, count: 60, speed: 2.8, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));

  const TL = group([0, 1.05, -0.45]);
  TL.add(world.box({ size: [3.6, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => {
    const g2 = new THREE.Group();
    g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.42, '#ffffff'); }, { px: 300, at: [0, 0, 0.04], order: 2 }));
    TL.add(g2); return g2;
  };
  const greens = [seg(0.75, '#2fd16f', 'BOLO'), seg(0.75, '#2fd16f', 'BOLO'), seg(0.75, '#2fd16f', 'BOLO')];
  const reds = [seg(0.38, '#ff4d5e', 'UMM'), seg(0.38, '#ff4d5e', 'AAH'), seg(0.52, '#ff4d5e', 'ATAK')];
  const before = { g: [-1.36, -0.22, 1.0], r: [-0.79, 0.35, 1.6] };
  const after = { g: [-0.78, 0.0, 0.78] };
  set.add(TL);
  reds.forEach((_, i) => set.add(fx.burst({ at: [before.r[i], 1.05, -0.35], t0: 30.19 + i * 0.07, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));

  const fly = card('RAW VIDEO', [0, 0, 0], 0, 0.8);
  set.add(fly);
  const flyFrom = [-3.2, 3.4, 1.2], flyTo = [0, 2.6, -1.4], land = 27.52;

  const toks = [[-2.0, 2.9, 1.6, '#7c5cff'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#3fa8a0'], [1.6, 0.5, 2.4, '#e94b6a'], [-4.6, 2.2, 1.0, '#ffd84a'], [4.8, 2.6, 0.8, '#7c5cff']].map(([x, y, z, c]) => {
    const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y];
  });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    const si = t < land ? 0 : t < 28.6 ? 1 : t < 30.85 ? 2 : 3;
    screens.forEach((q, i) => { q.visible = i === si; });
    pills.forEach((q, i) => setS(q, popS(t, [30.9, 31.5, 31.98][i])));
    const k = easeOut((t - 30.23) / 0.45);
    greens.forEach((g2, i) => { g2.position.x = before.g[i] + (after.g[i] - before.g[i]) * k; });
    reds.forEach((g2, i) => {
      g2.position.x = before.r[i];
      const hit = [27.83, 28.93, 29.45][i];
      const flash = t >= hit && (t - hit) * F < 3 ? 1.15 : 1;
      setS(g2, outS(t, 30.19 + i * 0.07) * flash);
      g2.position.y = t >= hit && t < 30.19 ? Math.sin(t * 40 + i) * 0.015 : 0;
    });
    const t0 = land - 0.55, u = clamp01((t - t0) / 0.55), e = u * u;
    fly.visible = t >= t0 - 0.6 && t < land;
    fly.position.set(flyFrom[0] + (flyTo[0] - flyFrom[0]) * e, flyFrom[1] + (flyTo[1] - flyFrom[1]) * e + Math.sin(u * Math.PI) * 0.4, flyFrom[2] + (flyTo[2] - flyFrom[2]) * e);
    fly.scale.setScalar(1 - 0.6 * e); fly.rotation.z = (1 - u) * 0.6 + bob(t, 0.05, 1.2);
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- the video
const ME = [-0.4, 0, -1.6];

export default defineVideo({
  cast: {
    creator: {
      body: { color: '#f08a3c', pattern: 'buttons', accent: '#fff3e0' },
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
  sets: { room: calRoom, studio, app: appSpace },

  shots: [
    { // 0.0 Ek taareekh ko yeh ek kaam nahi kiya, toh poora mahina pichhle mahine jaisa jaayega.
      id: 'open', set: 'room', start: 0,
      camera: [
        orbit({ t: 0, target: [0.9, 2.15, -3.5], dist: 2.7, yaw: -8, pitch: 0, fov: 56, push: 0.06, arc: 2 }),
        orbit({ t: 2.3, frames: 14, target: [0.0, 1.9, -2.3], dist: 4.6, yaw: 16, pitch: 5, fov: 58, push: 0.04, arc: -2 }),
      ],
      actors: {
        creator: {
          at: ME, face: 15,
          track: [
            { t: 0, pose: 'hips', expr: 'bored' },
            { t: 0.30, pose: 'shock', expr: 'surprised' },
            { t: 0.6, pose: ['mirror', ['point', { headTurn: 35 }]], expr: 'neutral' },
            { t: 1.38, pose: ['mirror', 'pointUp'], expr: 'smug' },
            { t: 2.42, pose: 'shrug', expr: 'worried' },
            { t: 3.65, pose: 'facepalm', expr: 'sad' },
          ],
        },
      },
    },
    { // 5.4 Har mahine tum bolte ho, is baar pakka shuru karunga.
      id: 'promise', set: 'room', start: 5.4, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 5.2, target: [-0.5, 1.6, -1.7], dist: 3.3, yaw: -24, pitch: 4, fov: 58, push: 0.04, arc: 2 }),
        orbit({ t: 6.75, frames: 12, target: [-0.6, 2.05, -1.7], dist: 2.7, yaw: -12, pitch: 2, push: 0.04, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: ME, face: 10,
          track: [
            { t: 5.2, pose: 'stand', expr: 'happy' },
            { t: 6.04, pose: 'wave1' },
            { t: 6.86, pose: 'pointUp', expr: 'excited' },
            { t: 7.49, pose: 'cheer' },
            { t: 7.96, pose: 'hips', expr: 'smug' },
          ],
        },
      },
    },
    { // 9.1 Aur har mahine woh 'is baar' agle mahine pe shift ho jaata hai.
      id: 'shift', set: 'room', start: 9.1, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 8.95, target: [0.2, 2.1, -2.4], dist: 5.0, yaw: 8, pitch: 4, fov: 58, push: 0.04, arc: 1.8 }),
        orbit({ t: 11.75, frames: 12, target: [0.9, 2.15, -3.3], dist: 3.2, yaw: -4, pitch: 0, push: 0.05, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: ME, face: 15,
          track: [
            { t: 8.95, pose: 'hips', expr: 'smug' },
            { t: 10.3, pose: ['hips', { headTurn: 30 }], expr: 'worried' },
            { t: 11.99, pose: 'shock', expr: 'surprised' },
            { t: 12.56, pose: 'facepalm', expr: 'sad' },
          ],
        },
      },
    },
    { // 13.1 Toh is baar plan chhota rakho. Bahut chhota. Ek taareekh, ek video. Bas ek.
      id: 'small', set: 'studio', start: 13.1, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 12.95, target: [-0.45, 2.2, -2.2], dist: 4.6, yaw: 10, pitch: 15, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 16.85, frames: 12, target: [0, 2.6, -3.0], dist: 2.9, yaw: -6, pitch: 2, push: 0.04, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [-1.25, 0, -1.4], face: 25,
          track: [
            { t: 12.95, pose: 'hips', expr: 'smug' },
            { t: 14.49, pose: 'holdOut', expr: 'happy' },
            { t: 16.22, pose: ['holdOut', { headTilt: 10 }], expr: 'smug' },
            { t: 17.02, pose: 'pointUp', expr: 'excited' },
            { t: 19.28, pose: 'cheer' },
          ],
        },
      },
    },
    { // 19.65 Phone uthao, jo dimaag mein hai bol do. Atak gaye? Koi baat nahi, bolte raho.
      id: 'record', set: 'studio', start: 19.65, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 19.5, target: [0, 1.4, -0.3], dist: 3.3, yaw: 40, pitch: 4, fov: 58, push: 0.035, arc: 2.4 }),
        orbit({ t: 22.62, frames: 10, target: [-0.35, 1.9, -0.7], dist: 2.5, yaw: 42, pitch: 2, push: 0.04, arc: 1.5 }),
        orbit({ t: 24.8, frames: 12, target: [0.2, 1.95, -0.7], dist: 2.9, yaw: 46, pitch: 2, push: 0.04, arc: -1.5 }),
      ],
      actors: {
        creator: {
          at: [0, 0, -0.9], face: 0,
          track: [
            { t: 19.5, pose: 'stand', expr: 'happy' },
            { t: 19.74, pose: 'pointFwd', expr: 'excited' },
            { t: 21.28, pose: 'think', expr: 'neutral' },
            { t: 22.15, pose: 'wave1', expr: 'happy' },
            { t: 22.74, pose: 'shock', expr: 'worried' },
            { t: 23.87, pose: 'shrug', expr: 'happy' },
            { t: 24.95, pose: 'cheer', expr: 'excited' },
          ],
          talk: [[19.74, 22.6], [22.74, 23.6], [23.87, 25.7]],
        },
      },
    },
    { // 25.8 Phir woh raw video ShifuCut pe daalo. Umm aur aah ...
      id: 'import', set: 'app', start: 25.8, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 25.6, target: [0.4, 2.0, -1.0], dist: 5.6, yaw: 14, pitch: 5, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 27.62, frames: 12, target: [0, 1.2, -0.6], dist: 3.1, yaw: 6, pitch: 9, push: 0.04, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [1.4, 0, -0.3], face: -35,
          track: [
            { t: 25.6, pose: 'stand', expr: 'happy' },
            { t: 26.9, pose: ['point', { headTurn: -25 }], expr: 'excited' },
            { t: 28.83, pose: 'think', expr: 'skeptical' },
          ],
        },
      },
    },
    { // 29.7 ... khud kat jaate hain, captions khud lag jaate hain.
      id: 'cut', set: 'app', start: 29.7, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 29.55, target: [0, 1.15, -0.5], dist: 2.9, yaw: -8, pitch: 10, fov: 58, push: 0.04, arc: -2 }),
        orbit({ t: 30.72, frames: 12, target: [0, 2.35, -1.5], dist: 3.9, yaw: 8, pitch: 0, push: 0.06, arc: -1.6 }),
      ],
      actors: {
        creator: { at: [1.45, 0, -0.6], face: -30, track: [{ t: 29.55, pose: 'hips', expr: 'smug' }, { t: 30.19, pose: 'cheer', expr: 'excited' }, { t: 31.98, pose: ['pointUp', { headTurn: -30 }], expr: 'happy' }] },
      },
    },
    { // 32.95 Aur jab tak chai thandi hoti hai...
      id: 'chai', set: 'room', start: 32.95, transition: { type: 'dissolve', frames: 10 },
      camera: [orbit({ t: 32.8, target: [-1.62, 1.12, -2.85], dist: 1.35, yaw: 22, pitch: 8, fov: 56, push: 0.06, arc: 3 })],
      actors: { creator: { at: ME, face: 10, track: [{ t: 32.8, pose: 'stand', expr: 'neutral' }] } },
    },
    { // 35.15 mahine ki pehli reel post ho chuki hoti hai.
      id: 'posted', set: 'room', start: 35.15, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 35.0, target: [-0.2, 1.85, -1.8], dist: 3.6, yaw: 14, pitch: 4, fov: 58, push: 0.045, arc: -2 }),
        orbit({ t: 36.85, frames: 10, target: [0.1, 2.15, -2.2], dist: 4.4, yaw: 4, pitch: 5, push: 0.04, arc: 2 }),
      ],
      actors: {
        creator: {
          at: ME, face: 10,
          track: [
            { t: 35.0, pose: 'holdUp', expr: 'happy', hold: { R: 'phone' } },
            { t: 36.2, pose: ['holdUp', { headTurn: -10 }], expr: 'excited' },
            { t: 37.2, pose: 'jump', expr: 'excited', hold: {} },
            { t: 37.45, pose: 'cheer' },
            { t: 37.82, pose: 'armsUp' },
          ],
        },
      },
    },
    { // 38.0 Kyunki shuruaat badi nahi, pehli honi chahiye.
      id: 'badi', set: 'room', start: 38.0, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 37.85, target: [-0.8, 2.15, -2.2], dist: 4.2, yaw: 18, pitch: 4, fov: 58, push: 0.04, arc: -2 }),
        orbit({ t: 40.1, frames: 12, target: [-0.4, 2.5, -2.0], dist: 3.3, yaw: 8, pitch: 0, push: 0.05, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: ME, face: 10,
          track: [
            { t: 37.85, pose: 'hips', expr: 'smug' },
            { t: 39.11, pose: 'shock', expr: 'surprised' },
            { t: 39.48, pose: 'crossed', expr: 'smug' },
            { t: 40.26, pose: 'pointUp', expr: 'happy' },
          ],
        },
      },
    },
    { // 41.6 Ek taareekh, ek video.
      id: 'ek', set: 'room', start: 41.6, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 41.45, target: [0.9, 2.15, -3.4], dist: 2.9, yaw: -10, pitch: 0, fov: 56, push: 0.05, arc: 2 }),
        orbit({ t: 42.72, frames: 12, target: [1.3, 2.25, -3.2], dist: 3.3, yaw: -18, pitch: 0, push: 0.045, arc: -1.6 }),
      ],
      actors: { creator: { at: ME, face: 15, track: [{ t: 41.45, pose: ['mirror', 'pointUp'], expr: 'excited' }] } },
    },
    { // 43.85 Yeh video save kar lo ... comment mein PEHLI likho.
      id: 'cta', set: 'room', start: 43.85, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 43.7, target: [-0.4, 1.9, -1.5], dist: 3.8, yaw: -10, pitch: 2, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 47.0, frames: 10, target: [0.15, 2.3, -2.2], dist: 4.9, yaw: -4, pitch: -2, push: 0.06, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: ME, face: 0,
          track: [
            { t: 43.7, pose: 'pointFwd', expr: 'happy' },
            { t: 44.38, pose: 'pointUp', expr: 'excited' },
            { t: 45.5, pose: 'pointFwd', expr: 'smug' },
            { t: 46.9, pose: ['mirror', ['pointUp', { headTurn: 20 }]], expr: 'excited' },
            { t: 47.71, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
  ],

  fx: [
    fx.flash({ t: 13.99, frames: 4, strength: 0.22, bloom: 0.4, color: '#fff2c0' }),
    fx.flash({ t: 36.97, frames: 4, strength: 0.35, bloom: 0.5, color: '#fff4d0' }),
    fx.flash({ t: 47.21, frames: 4, strength: 0.4, bloom: 0.6, color: '#fff0b0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 41.6, gainDb: -6 }, { t: 47.1, gainDb: 0 }] },
    sfx: [
      { t: 0.30, file: 'audio/snip.wav', peakDb: -18 },
      { t: 3.17, file: 'audio/bubble.wav', peakDb: -22 },
      { t: 3.65, file: 'audio/fail.wav', peakDb: -24 },
      { t: 6.86, file: 'audio/pop.wav', peakDb: -21 },
      { t: 11.75, file: 'audio/swoosh.wav', peakDb: -21 },
      { t: 11.99, file: 'audio/snip.wav', peakDb: -22 },
      { t: 12.6, file: 'audio/snip.wav', peakDb: -24 },
      { t: 12.56, file: 'audio/thud.wav', peakDb: -20 },
      { t: 12.9, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 13.99, file: 'audio/boom.wav', peakDb: -14 },
      { t: 16.22, file: 'audio/pop.wav', peakDb: -24 },
      { t: 17.02, file: 'audio/click.wav', peakDb: -22 },
      { t: 18.07, file: 'audio/click.wav', peakDb: -22 },
      { t: 19.28, file: 'audio/ding.wav', peakDb: -20 },
      { t: 19.7, file: 'audio/shutter.wav', peakDb: -24 },
      { t: 22.74, file: 'audio/bubble.wav', peakDb: -21 },
      { t: 23.87, file: 'audio/bubble.wav', peakDb: -22 },
      { t: 24.95, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 25.55, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 27.52, file: 'audio/pop.wav', peakDb: -22 },
      { t: 27.83, file: 'audio/click.wav', peakDb: -24 },
      { t: 30.19, file: 'audio/snip.wav', peakDb: -18 },
      { t: 30.23, file: 'audio/poof.wav', peakDb: -21 },
      { t: 31.98, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 32.75, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: 34.79, file: 'audio/click.wav', peakDb: -22 },
      { t: 36.97, file: 'audio/hit.wav', peakDb: -12 },
      { t: 37.2, file: 'audio/ding.wav', peakDb: -18 },
      { t: 39.11, file: 'audio/thud.wav', peakDb: -12 },
      { t: 39.48, file: 'audio/punch.wav', peakDb: -15 },
      { t: 40.26, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 41.94, file: 'audio/snip.wav', peakDb: -18 },
      { t: 42.88, file: 'audio/pop.wav', peakDb: -21 },
      { t: 44.38, file: 'audio/pop.wav', peakDb: -21 },
      { t: 47.21, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
