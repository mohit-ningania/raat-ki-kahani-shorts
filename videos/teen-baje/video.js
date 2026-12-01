// #4 "3 baje wale thoughts" (Raat ka ritual). Voiceover: ElevenLabs Rudra, 50.8 s.
//   node engine/render.mjs videos/teen-baje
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

// ---------------------------------------------------------------- cue times (seconds, from words.json)
const C = {
  idea: 0.98, zinda: 2.81, soch: 4.34, likh: 5.7,
  uth: 6.85, khaali: 9.21, gaya: 10.3,
  isliye: 11.04, rule: 12.98, seekh: 13.28,
  jab: 14.16, light: 15.75, likhne: 17.04,
  bas: 17.96, phone: 18.57, record: 20.09, neend: 21.42, atak: 22.68, umm1: 23.85, umm2: 24.12, farak: 25.26,
  subah2: 26.73, shifu: 28.37, saare: 30.05, pause: 32.35, kat: 33.7, caps: 34.83, lag: 35.35,
  aurjo: 36.38, khayal: 38.59, nashte: 39.66, reel: 40.98,
  teen: 42.74, subahki: 44.04, save: 45.94, comment: 48.4, kw: 49.55,
};

// ---------------------------------------------------------------- props
// glowing idea bulb (glass + screw base); returns { g, glass }
function bulb(at, s = 1) {
  const g = group(at); g.scale.setScalar(s);
  const glass = ball(0.2, [0, 0.08, 0], world.glow({ color: '#ffe27a', intensity: 1.3 }));
  g.add(glass);
  g.add(cyl(0.09, 0.08, 0.14, [0, -0.15, 0], '#9aa3b8', 12));
  g.add(cyl(0.05, 0.05, 0.05, [0, -0.24, 0], '#2c1821', 10));
  return { g, glass };
}
// thought bubble: cloud of balls + two trailing dots; content added by caller
function cloudBubble(at, s = 1) {
  const g = group(at); g.scale.setScalar(s);
  const cm = world.toon({ color: '#f4f1ff' });
  [[0, 0, -0.15, 0.42], [-0.42, -0.08, -0.2, 0.3], [0.42, -0.08, -0.2, 0.32], [-0.2, 0.25, -0.25, 0.3], [0.22, 0.26, -0.25, 0.3]].forEach(([x, y, z, r]) => g.add(ball(r, [x, y, z], cm)));
  g.add(ball(0.11, [0.42, -0.6, -0.1], cm)); g.add(ball(0.07, [0.55, -0.82, -0.05], cm));
  return g;
}
// speech bubble sign
function bubbleSign(s, w, h, fill, at, rot) {
  return sign(w, h, (g, W, H) => {
    g.fillStyle = '#2c1821'; rr(g, 6, 6, W - 12, H * 0.78, H * 0.25); g.fill();
    g.beginPath(); g.moveTo(W * 0.22, H * 0.7); g.lineTo(W * 0.16, H * 0.98); g.lineTo(W * 0.4, H * 0.72); g.fill();
    g.fillStyle = fill; rr(g, 16, 16, W - 32, H * 0.78 - 20, H * 0.2); g.fill();
    txt(g, s, W / 2, H * 0.43, H * 0.36, '#2c1821');
  }, { px: 260, at, rot, order: 3 });
}
function saveMark() {
  const g = new THREE.Group();
  g.add(sign(0.5, 0.62, (c, w, h) => {
    c.fillStyle = '#2c1821'; c.beginPath(); c.moveTo(w * 0.12, h * 0.04); c.lineTo(w * 0.88, h * 0.04); c.lineTo(w * 0.88, h * 0.96); c.lineTo(w / 2, h * 0.7); c.lineTo(w * 0.12, h * 0.96); c.closePath(); c.fill();
    c.fillStyle = '#ffd84a'; c.beginPath(); c.moveTo(w * 0.2, h * 0.1); c.lineTo(w * 0.8, h * 0.1); c.lineTo(w * 0.8, h * 0.84); c.lineTo(w / 2, h * 0.62); c.lineTo(w * 0.2, h * 0.84); c.closePath(); c.fill();
    txt(c, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300, order: 3 }));
  return g;
}
function reelCard(i, label, w = 0.6) {
  return sign(w, w * 1.66, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, 26); g.fillStyle = '#2c1821'; g.fill();
    rr(g, 16, 16, W - 32, H - 32, 18); g.fillStyle = ['#7c5cff', '#f08a3c', '#3fa8a0'][i]; g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(W * 0.4, H * 0.36); g.lineTo(W * 0.66, H * 0.46); g.lineTo(W * 0.4, H * 0.56); g.fill();
    txt(g, label, W / 2, H * 0.76, H * 0.08, '#ffffff');
    g.fillStyle = '#2fd16f'; g.beginPath(); g.arc(W * 0.78, H * 0.14, W * 0.11, 0, 7); g.fill(); txt(g, '✓', W * 0.78, H * 0.145, W * 0.15, '#ffffff');
  }, { px: 300, order: 3 });
}

// ---------------------------------------------------------------- bedroom (night / morning)
function bedroom(mode) {
  const night = mode === 'night';
  const set = new Set3D(night ? {
    background: '#10142e', fog: { color: '#1c2350', density: 0.022 },
    grade: { vignette: 0.42, vignetteColor: '#06081e', saturation: 1.02, tint: '#e8ecff' },
    bloom: { strength: 0.8, radius: 0.5, threshold: 1.0 }, charTint: '#d9e0ff',
  } : {
    background: '#f6b38a', fog: { color: '#f7c8a0', density: 0.014 },
    grade: { vignette: 0.16, vignetteColor: '#7a3b1f', saturation: 1.06 },
    bloom: { strength: 0.6, radius: 0.5, threshold: 1.0 }, charTint: '#fff4ea',
  });
  set.add(world.room({
    w: 7.2, h: 4.2, d: 7.2,
    wall: { map: world.paintedTexture({ base: night ? '#3a4688' : '#a7bde6', count: 260, seed: 44 }), tile: 2.4 },
    floor: { map: world.plankTexture({ base: night ? '#6e4e3a' : '#a8744f', planks: 4 }), tile: 2.2 },
    ceiling: { color: night ? '#28305e' : '#e8c9b4' }, open: ['front'],
  }));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.4, 40), world.toon({ color: night ? '#8a4f6a' : '#e39a6a' }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.6, 0.006, -1.0); rug.receiveShadow = true; set.add(rug);

  // bed: head against the back wall, along z
  set.add(world.box({ size: [1.5, 0.3, 2.4], at: [-1.8, 0.15, -2.3], color: '#5b3b2e' }));
  set.add(world.box({ size: [1.4, 0.14, 2.3], at: [-1.8, 0.37, -2.3], color: '#f2efe9' }));
  set.add(world.box({ size: [1.42, 0.12, 1.3], at: [-1.8, 0.43, -1.8], color: night ? '#5068c0' : '#e46a4f' }));
  set.add(world.box({ size: [0.9, 0.16, 0.4], at: [-1.8, 0.53, -3.2], color: '#ffffff' }));
  set.add(world.box({ size: [1.5, 1.05, 0.12], at: [-1.8, 0.52, -3.54], color: '#5b3b2e' }));

  // bedside table: digital clock, lamp, phone
  set.add(world.box({ size: [0.62, 0.55, 0.55], at: [-0.55, 0.275, -3.2], color: '#7a5440' }));
  const digi = group([-0.4, 0.68, -3.1], -0.25);
  digi.add(world.box({ size: [0.46, 0.24, 0.16], color: '#1c1a26' }));
  digi.add(sign(0.42, 0.2, (g, w, h) => { g.fillStyle = '#120a12'; g.fillRect(0, 0, w, h); txt(g, night ? '3:00' : '8:00', w / 2, h * 0.54, h * 0.72, night ? '#ff3b4a' : '#ffb03a'); }, { px: 400, at: [0, 0, 0.082], glowI: 1.6, color: '#ffffff' }));
  set.add(digi);
  set.add(cyl(0.09, 0.11, 0.04, [-0.72, 0.57, -3.32], '#2c1821'));
  set.add(cyl(0.015, 0.015, 0.34, [-0.72, 0.75, -3.32], '#2c1821'));
  set.add(cyl(0.08, 0.17, 0.2, [-0.72, 0.95, -3.32], '#f2b33d'));
  const lampBulb = ball(0.06, [-0.72, 0.88, -3.32], world.glow({ color: '#ffd38a', intensity: 2.2 })); set.add(lampBulb);
  const lampX = stampX(0.55, [-0.72, 1.05, -3.0]); set.add(lampX);
  const tablePhone = group([-0.48, 0.56, -3.4]);
  tablePhone.add(world.box({ size: [0.14, 0.02, 0.26], color: '#1c1a26' }));
  set.add(tablePhone);

  // window above the bed: moon (night) / sun (morning)
  const win = world.barredWindow({ w: 1.4, h: 1.0, bars: 1, cross: 1, frame: night ? '#2c3566' : '#fff2e2', bar: night ? '#2c3566' : '#f3e2cc', glowColor: night ? '#9fb6ff' : '#ffe2b0', intensity: night ? 0.75 : 1.0, halo: 0.45 });
  win.position.set(-1.8, 2.55, -3.53); set.add(win);
  if (night) set.add(ball(0.13, [-1.45, 2.78, -3.57], world.glow({ color: '#fffbe8', intensity: 1.8 })));
  else set.add(ball(0.2, [-2.05, 2.7, -3.58], world.glow({ color: '#ffd36a', intensity: 2.2 })));
  const sdir = night ? [0.2, -0.55, 0.8] : [0.3, -0.5, 0.82];
  set.add(world.windowLight({ window: win, dir: sdir, color: night ? '#b9caff' : '#ffcf8a', intensity: night ? 0.2 : 0.42 }));
  set.add(fx.lightShaft({ window: win, dir: sdir, length: 5, color: night ? '#c5d4ff' : '#ffe0b0', opacity: night ? 0.12 : 0.3, spread: 1.3 }));

  // wall clock, back wall right
  const hour = night ? 3 : 8;
  const clock = group([0.7, 2.75, -3.53]);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.08, 48), world.toon({ color: '#2c1821' })); rim.rotation.x = Math.PI / 2; clock.add(rim);
  clock.add(sign(0.78, 0.78, (g, w, h) => {
    g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill();
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; txt(g, String(i), w / 2 + Math.sin(a) * w * 0.38, h / 2 - Math.cos(a) * h * 0.38, w * 0.1, '#2c1821'); }
    g.lineCap = 'round'; g.strokeStyle = '#2c1821';
    const ha = (hour / 12) * Math.PI * 2; g.lineWidth = w * 0.045; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.sin(ha) * w * 0.22, h / 2 - Math.cos(ha) * h * 0.22); g.stroke();
    g.lineWidth = w * 0.03; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h / 2 - h * 0.33); g.stroke();
    g.fillStyle = '#e94b6a'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.035, 0, 7); g.fill();
  }, { px: 400, at: [0, 0, 0.045] }));
  set.add(clock);

  // neon 3AM above the window
  const neonOff = sign(1.3, 0.5, (g, w, h) => txt(g, '3AM', w / 2, h / 2, h * 0.74, '#5a4a8a', { stroke: '#241c44', sw: 6 }), { at: [0.7, 3.65, -3.54] });
  const neonOn = sign(1.3, 0.5, (g, w, h) => txt(g, '3AM', w / 2, h / 2, h * 0.74, '#ffffff'), { at: [0.7, 3.65, -3.52], glowI: 2.4, color: '#b98aff' });
  set.add(neonOff); set.add(neonOn);

  // desk on the right wall: notebook + pen (likhne mat baitho), breakfast in the morning
  set.add(world.box({ size: [0.95, 0.07, 2.4], at: [3.1, 0.78, -1.2], color: '#9b6b4a' }));
  for (const [x, z] of [[2.7, -2.3], [2.7, -0.1], [3.5, -2.3], [3.5, -0.1]]) set.add(world.box({ size: [0.07, 0.76, 0.07], at: [x, 0.38, z], color: '#6b4a38' }));
  set.add(world.box({ size: [0.5, 0.03, 0.36], at: [3.0, 0.83, -1.9], rot: [0, 0.2, 0], color: '#fdf7ec' }));
  set.add(world.box({ size: [0.02, 0.02, 0.3], at: [3.25, 0.85, -1.85], rot: [0, 0.5, 0], color: '#3f6ad8' }));
  const noteX = stampX(0.55, [2.9, 1.25, -1.9], -Math.PI / 2); set.add(noteX);
  const bf = group([3.0, 0.82, -0.6]); bf.visible = !night;
  bf.add(cyl(0.3, 0.3, 0.02, [0, 0.01, 0], '#f4f1ea'));
  bf.add(world.box({ size: [0.22, 0.04, 0.2], at: [0.08, 0.04, 0.02], color: '#e0a35a' }));
  bf.add(cyl(0.08, 0.065, 0.16, [-0.14, 0.09, -0.08], '#f4f1ea', 16));
  bf.add(cyl(0.07, 0.07, 0.01, [-0.14, 0.17, -0.08], '#b06a3a', 16));
  set.add(bf);

  // the idea: thought bubble + bulb above the bed / room
  const bub = cloudBubble([-1.25, 2.45, -2.0], 1);
  const B = bulb([0, 0.05, 0.25], 1.1); bub.add(B.g);
  const qmark = sign(0.5, 0.6, (g, w, h) => txt(g, '?', w / 2, h / 2, h * 0.9, '#7c6aa8', { stroke: '#2c1821', sw: 10 }), { px: 260, at: [0, 0.05, 0.3], order: 3 });
  bub.add(qmark);
  set.add(bub);
  set.add(fx.burst({ at: [-1.25, 2.5, -1.7], t0: C.gaya, count: 40, speed: 2.4, gravity: 3, life: 0.7, color: '#ffe9a8', dir: [0, 0.3, 1], cone: 1.4, mote: 0.05 }));

  // floating signs used by the shots
  const zzz = ['Z', 'z', 'Z'].map((s, i) => { const q = sign(0.3, 0.3, (g, w, h) => txt(g, s, w / 2, h / 2, h * 0.8, '#ffffff', { stroke: '#2c1821', sw: 10 }), { px: 200, at: [-2.2 + i * 0.22, 1.2 + i * 0.3, -2.9], order: 3 }); set.add(q); return q; });
  const likhNote = sign(1.05, 0.3, (g, w, h) => { rr(g, 5, 5, w - 10, h - 10, 20); g.fillStyle = '#ffe066'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, 'SUBAH LIKH LUNGA', w / 2, h / 2, h * 0.27, '#2c1821'); }, { px: 260, at: [-1.3, 2.0, -1.7], rot: [0, 0, -0.04], order: 3 });
  set.add(likhNote);
  const ruleBoard = sign(2.2, 1.05, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 30); g.fillStyle = '#2c1821'; g.fill();
    rr(g, 18, 18, w - 36, h - 36, 22); g.fillStyle = '#ffd84a'; g.fill();
    txt(g, '3 BAJE', w / 2, h * 0.36, h * 0.3, '#2c1821'); txt(g, 'WALA RULE', w / 2, h * 0.7, h * 0.22, '#e94b6a');
  }, { px: 240, at: [0.4, 2.75, -1.6], order: 3 });
  set.add(ruleBoard);
  set.add(fx.burst({ at: [0.4, 2.75, -1.4], t0: C.rule, count: 50, speed: 2.6, gravity: 2, life: 0.9, color: '#fff3a6', dir: [0, 0.3, 1], cone: 1.3, mote: 0.05 }));
  const recDot = sign(0.7, 0.3, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2); g.fillStyle = '#2c1821'; g.fill(); g.fillStyle = '#ff3040'; g.beginPath(); g.arc(h * 0.55, h / 2, h * 0.22, 0, 7); g.fill(); txt(g, 'REC', w * 0.62, h / 2, h * 0.5, '#ffffff'); }, { px: 260, at: [-0.1, 2.3, -1.9], order: 3 });
  set.add(recDot);
  const wave = liveSign(1.1, 0.32, 220, [-0.1, 1.98, -1.9], () => {}); wave.renderOrder = 3; set.add(wave);
  const umms = [['NEEND MEIN', '#cbbcff', [-0.72, 3.0, -1.9]], ['ATAK KE', '#7ee0ff', [0.5, 2.95, -1.9]], ['UMM...', '#ff9ac8', [-0.78, 2.55, -1.8]], ['UMM!', '#ff9ac8', [0.55, 2.5, -1.8]]].map(([s, c, at], i) => { const q = bubbleSign(s, s.length > 6 ? 1.15 : 0.8, 0.46, c, at, [0, 0, (i % 2 ? 0.06 : -0.06)]); set.add(q); return [q, at[1]]; });
  const okSign = sign(1.4, 0.42, (g, w, h) => { rr(g, 5, 5, w - 10, h - 10, h / 2); g.fillStyle = '#2fd16f'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, 'KOI FARAK NAHI ✓', w / 2, h / 2, h * 0.36, '#2c1821'); }, { px: 260, at: [-0.1, 2.95, -1.9], order: 3 });
  set.add(okSign);
  // morning: the idea turns into a reel above breakfast
  const reel = reelCard(0, 'SUBAH KI REEL', 0.62); reel.position.set(2.15, 2.0, -0.8); reel.rotation.y = -0.5; set.add(reel);
  set.add(fx.burst({ at: [2.15, 2.0, -0.7], t0: C.reel, count: 50, speed: 2.6, gravity: 2, life: 0.9, color: '#ffe9a8', dir: [-0.5, 0.3, 0.8], cone: 1.3, mote: 0.05 }));
  const tagA = sign(1.3, 0.42, (g, w, h) => { rr(g, 5, 5, w - 10, h - 10, 22); g.fillStyle = '#2b2160'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, '3 AM: IDEA', w / 2, h / 2, h * 0.42, '#cbbcff'); }, { px: 260, at: [-0.4, 2.85, -1.6], rot: [0, 0, 0.05], order: 3 });
  const tagB = sign(1.4, 0.42, (g, w, h) => { rr(g, 5, 5, w - 10, h - 10, 22); g.fillStyle = '#ffd84a'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, 'SUBAH: REEL', w / 2, h / 2, h * 0.42, '#2c1821'); }, { px: 260, at: [0.6, 2.4, -1.6], rot: [0, 0, -0.05], order: 3 });
  set.add(tagA); set.add(tagB);
  const bookmark = group([0.5, 2.25, -1.5]); bookmark.add(saveMark()); set.add(bookmark);

  set.add(plant([-2.9, 0, 2.3], 1.2));
  set.add(plant([2.9, 0, 1.6], 1.0));
  set.add(world.ambient({ sky: night ? '#aeb9f0' : '#fff1dc', ground: night ? '#32366e' : '#d79a7a', intensity: night ? 0.5 : 0.7 }));
  if (night) set.add(world.spot({ from: [-1.25, 2.4, -1.8], to: [-1.8, 0.5, -2.2], color: '#ffe08a', intensity: 0.3, angle: 55, penumbra: 0.8 }));
  set.add(fx.dust({ center: [-0.4, 1.8, -1.6], size: [4, 2.8, 3.5], count: 55, color: night ? '#dfe6ff' : '#fff1d0', mote: 0.026 }));

  const waveDraw = (k) => (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, h / 2); g.fillStyle = '#2c1821'; g.fill();
    g.fillStyle = '#7ee0ff'; const n = 18;
    for (let i = 0; i < n; i++) { const a = 0.2 + 0.75 * Math.abs(Math.sin(i * 1.7 + k * 0.9)) * (0.5 + 0.5 * Math.sin(i * 0.6 + k)); const bh = h * 0.7 * a; g.fillRect(w * 0.08 + i * (w * 0.84 / n), h / 2 - bh / 2, w * 0.03, bh); }
  };
  set.onUpdate((t) => {
    // bubble + bulb
    let bs = 0;
    if (night) {
      if (t < 10.5) bs = popS(t, C.idea);
      else if (t >= C.jab - 0.1 && t < 17.8) bs = popS(t, C.jab) * 0.75;
    } else if (t < 11) bs = t < C.khaali ? 0 : popS(t, C.khaali) * outS(t, C.gaya);
    else if (t < 42.5) bs = popS(t, C.aurjo) * outS(t, C.reel) * 0.85;
    setS(bub, bs);
    bub.position.y = 2.45 + bob(t, 0.04, 0.4); bub.position.x = !night && t > 35 ? -0.2 + 2.2 * easeOut((t - C.nashte) / 0.8) : -1.25;
    const lit = night || (t > 35);
    B.g.visible = lit; qmark.visible = !lit;
    // night flicker: steady, then dying flicker on "zinda nahi rehta"
    const dying = night && t > C.zinda && t < 10.5;
    const fl = dying ? (Math.floor(t * 12) % 3 === 0 ? 0.35 : 1) * (1 - 0.5 * clamp01((t - C.zinda) / 3)) : 1;
    B.glass.material.color.set('#ffe27a').multiplyScalar(0.7 + 0.6 * fl);
    lampBulb.visible = night;
    setS(lampX, night ? popS(t, C.light) * (t < 17.9 ? 1 : 0) : 0);
    setS(noteX, night ? popS(t, C.likhne) * (t < 17.9 ? 1 : 0) : 0);
    tablePhone.visible = !(night && t > C.phone && t < 30);
    zzz.forEach((q, i) => { const on = night && t >= C.likh + 0.5 + i * 0.2 && t < 6.9; setS(q, on ? 1 : 0); q.position.y = 1.2 + i * 0.3 + ((t * 0.4 + i * 0.3) % 1) * 0.25; });
    setS(likhNote, night ? popS(t, C.likh) * outS(t, 6.75) : 0);
    likhNote.position.y = 2.0 + bob(t, 0.03, 0.5);
    setS(ruleBoard, night && t < 14.2 ? popS(t, C.rule) : 0);
    ruleBoard.position.y = 2.75 + bob(t, 0.03, 0.5); ruleBoard.rotation.z = bob(t, 0.04, 0.4);
    const recOn = night && t >= C.record && t < 26.6;
    setS(recDot, recOn ? popS(t, C.record) : 0);
    recDot.material.opacity = recOn && Math.floor(t * 2) % 2 === 0 ? 1 : 0.55;
    setS(wave, recOn ? popS(t, C.record + 0.15) : 0);
    if (recOn) { const k = Math.floor(t * 10); redraw(wave, k, waveDraw(k)); }
    umms.forEach(([q, y], i) => { setS(q, night && t < 25.3 ? popS(t, [C.neend, C.atak, C.umm1, C.umm2][i]) : 0); q.position.y = y + bob(t, 0.03, 0.6, i * 0.3); });
    setS(okSign, night && t < 26.6 ? popS(t, C.farak) : 0);
    setS(reel, !night && t < 42.5 ? popS(t, C.reel) : 0);
    reel.position.y = 2.0 + bob(t, 0.04, 0.5);
    setS(tagA, !night ? popS(t, C.teen) : 0); setS(tagB, !night ? popS(t, C.subahki) : 0);
    tagA.position.y = 2.85 + bob(t, 0.03, 0.5); tagB.position.y = 2.4 + bob(t, 0.03, 0.5, 0.3);
    setS(bookmark, night ? popS(t, C.save) * (t < C.kw - 0.2 ? 1 : outS(t, C.kw - 0.2)) : 0);
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.25 + bob(t, 0.05, 0.5);
    const on = night && t >= C.kw && !(t >= C.kw + 0.07 && t < C.kw + 0.14);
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
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'VOICE VIDEO', w / 2, h * 0.4, h * 0.055, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#cbbcff'); },
    (g, w, h) => { header(g, w, h); txt(g, 'AUTO CUT', w / 2, h * 0.3, h * 0.07, '#ffffff'); txt(g, '✂', w / 2, h * 0.45, h * 0.12, '#ff8ac6'); rr(g, w * 0.1, h * 0.62, w * 0.8, h * 0.04, 12); g.fillStyle = '#2b2160'; g.fill(); rr(g, w * 0.1, h * 0.62, w * 0.6, h * 0.04, 12); g.fillStyle = '#2fd16f'; g.fill(); },
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#2a1d66'); gr.addColorStop(1, '#f08a3c'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(w / 2, h * 0.22, w * 0.13, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); g.fillStyle = '#9aa3b8'; g.fillRect(w * 0.43, h * 0.285, w * 0.14, h * 0.045); g.strokeRect(w * 0.43, h * 0.285, w * 0.14, h * 0.045); },
  ].map((d) => { const q = sign(SW, SH, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  const pills = [['Raat teen baje', '#ffffff'], ['wala IDEA', '#ffd84a'], ['ab REEL hai', '#ffffff']].map(([s, c], i) => {
    const q = sign(1.55, 0.34, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2); g.fillStyle = '#2c1821'; g.fill(); txt(g, s, w / 2, h / 2, h * 0.5, c); }, { px: 260, at: [0, 0.55 - i * 0.42, 0.12], order: 2 });
    PH.add(q); return q;
  });
  set.add(PH);
  set.add(fx.burst({ at: [0, 1.8, -1.3], t0: C.lag, count: 50, speed: 2.6, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));

  // timeline: the voice note with fillers and pauses
  const TL = group([0, 1.05, -0.45]);
  TL.add(world.box({ size: [3.6, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => { const g2 = new THREE.Group(); g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.42, '#ffffff'); }, { px: 300, at: [0, 0, 0.04], order: 2 })); TL.add(g2); return g2; };
  const greens = [seg(0.62, '#2fd16f', 'IDEA'), seg(0.62, '#2fd16f', 'IDEA'), seg(0.62, '#2fd16f', 'IDEA'), seg(0.5, '#2fd16f', 'IDEA')];
  const reds = [seg(0.32, '#ff4d5e', 'UMM'), seg(0.36, '#ff4d5e', 'PAUSE'), seg(0.32, '#ff4d5e', 'UMM')];
  const before = { g: [-1.45, -0.47, 0.51, 1.43], r: [-0.96, 0.02, 1.0] };
  const after = { g: [-0.93, -0.31, 0.31, 0.87] };
  set.add(TL);
  reds.forEach((_, i) => set.add(fx.burst({ at: [before.r[i], 1.05, -0.35], t0: C.kat + i * 0.07, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));
  // the 3 AM voice clip flying in
  const clip = sign(0.95, 0.6, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 20); g.fillStyle = '#2c1821'; g.fill(); rr(g, 16, 16, w - 32, h - 32, 14); g.fillStyle = '#5a4ad0'; g.fill();
    txt(g, '3:02 AM', w / 2, h * 0.36, h * 0.24, '#ffffff');
    g.fillStyle = '#7ee0ff'; for (let i = 0; i < 12; i++) { const bh = h * (0.08 + 0.18 * Math.abs(Math.sin(i * 1.9))); g.fillRect(w * 0.14 + i * w * 0.06, h * 0.72 - bh / 2, w * 0.03, bh); }
  }, { px: 260, order: 2 });
  set.add(clip);
  const toks = [[-2.0, 2.9, 1.6, '#7c5cff'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#3fa8a0'], [1.6, 0.5, 2.4, '#e94b6a'], [-4.6, 2.2, 1.0, '#ffd84a'], [4.8, 2.6, 0.8, '#7c5cff']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    const si = t < C.saare - 0.3 ? 0 : t < C.caps - 0.1 ? 1 : 2;
    screens.forEach((q, i) => { q.visible = i === si; });
    pills.forEach((q, i) => setS(q, popS(t, [C.caps, C.caps + 0.5, C.lag][i])));
    const k = easeOut((t - C.kat - 0.05) / 0.45);
    greens.forEach((g2, i) => { g2.position.x = before.g[i] + (after.g[i] - before.g[i]) * k; });
    reds.forEach((g2, i) => {
      g2.position.x = before.r[i];
      const hit = [C.saare, C.pause, C.pause + 0.4][i];
      const flash = t >= hit && (t - hit) * F < 3 ? 1.15 : 1;
      setS(g2, outS(t, C.kat + i * 0.07) * flash);
      g2.position.y = t >= hit && t < C.kat ? Math.sin(t * 40 + i) * 0.015 : 0;
    });
    const t0 = C.shifu - 0.6, u = clamp01((t - t0) / 0.6), e = u * u;
    clip.visible = t >= C.subah2 && t < C.shifu;
    clip.position.set(-3.0 + 3.0 * e, 3.6 - 1.0 * e + Math.sin(u * Math.PI) * 0.4 + (t < t0 ? bob(t, 0.06, 0.6) : 0), 1.0 - 2.4 * e);
    clip.scale.setScalar(1 - 0.5 * e); clip.rotation.z = (1 - u) * 0.4;
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- the video
const lying = (t, expr, extra = {}) => ({ t, pose: ['stand', { ground: false, ...extra }], expr, rot: [-90, 0, 0] });
export default defineVideo({
  cast: {
    creator: { body: { color: '#7c5cff', pattern: 'stripes', accent: '#ffffff', count: 3 }, hair: { style: 'cap', color: '#24181c' }, expr: 'closed' },
  },
  props: {
    phone: () => {
      const g = new THREE.Group();
      g.add(world.box({ size: [0.13, 0.24, 0.025], at: [0, 0.1, 0.02], color: '#1c1a26' }));
      g.add(world.quad({ size: [0.11, 0.21], at: [0, 0.1, 0.034], material: world.glow({ color: '#9fd8ff', intensity: 1.2 }) }));
      return world.outlineProp(g, { width: 0.008 });
    },
  },
  sets: { night: () => bedroom('night'), morning: () => bedroom('morning'), app: appSpace },

  shots: [
    { // 0.45 Raat teen baje jo idea aata hai, woh subah tak zinda nahi rehta.
      id: 'open', set: 'night', start: 0,
      camera: [
        orbit({ t: 0, target: [-1.5, 1.5, -2.3], dist: 3.9, yaw: 28, pitch: 14, fov: 58, push: 0.05, arc: 2 }),
      ],
      actors: { creator: { at: [-1.8, 0.5, -1.4], face: 0, track: [
        lying(0, 'closed'),
        lying(C.idea, 'surprised'),
        lying(C.idea + 0.5, 'happy', { headTurn: 20 }),
        lying(C.zinda, 'worried', { headTurn: 20 }),
      ] } },
    },
    { // 4.34 Tum sochte ho, subah likh lunga.
      id: 'soch', set: 'night', start: 4.2, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 4.0, target: [-1.3, 1.7, -2.0], dist: 3.4, yaw: 12, pitch: 8, fov: 58, push: 0.05, arc: -1.8 }),
      ],
      actors: { creator: { at: [-1.8, 0.5, -1.4], face: 0, track: [
        lying(4.0, 'smug', { headTurn: 15 }),
        lying(C.likh + 0.3, 'closed'),
      ] } },
    },
    { // 6.85 Subah uthte ho, aur dimaag ekdum khaali. Idea gaya.
      id: 'morning', set: 'morning', start: 6.75, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 6.6, target: [-1.0, 1.6, -2.0], dist: 4.2, yaw: 22, pitch: 8, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: C.khaali - 0.4, frames: 10, target: [-0.9, 1.9, -1.9], dist: 3.2, yaw: 10, pitch: 4, push: 0.05, arc: -1.6 }),
      ],
      actors: { creator: { at: [-0.6, 0, -1.6], face: 20, track: [
        { t: 6.6, pose: 'stretch', expr: 'closed' },
        { t: 7.6, pose: 'stand', expr: 'neutral' },
        { t: C.khaali, pose: ['think', { headTurn: -25 }], expr: 'skeptical' },
        { t: C.gaya, pose: 'facepalm', expr: 'sad' },
      ] } },
    },
    { // 11.04 Isliye teen baje wala rule seekh lo.
      id: 'rule', set: 'night', start: 10.95, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 10.8, target: [0.4, 2.1, -1.5], dist: 4.7, yaw: -8, pitch: 3, fov: 58, push: 0.05, arc: 2 }),
      ],
      actors: { creator: { at: [0.4, 0, -1.1], face: 0, track: [
        { t: 10.8, pose: 'crossed', expr: 'smug' },
        { t: C.rule, pose: 'pointUp', expr: 'excited' },
        { t: C.seekh + 0.2, pose: ['pointFwd', { headTilt: 6 }], expr: 'happy' },
      ] } },
    },
    { // 14.16 Jab idea aaye, light mat jalao, likhne mat baitho.
      id: 'donts', set: 'night', start: 14.05, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 13.9, target: [-0.6, 1.6, -2.4], dist: 4.0, yaw: 14, pitch: 8, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: C.likhne - 0.3, frames: 10, target: [2.9, 1.2, -1.6], dist: 2.8, yaw: -50, pitch: 10, push: 0.05, arc: 1.6 }),
      ],
      actors: { creator: { at: [-0.05, 0, -2.0], face: -40, track: [
        { t: 13.9, pose: 'stand', expr: 'neutral' },
        { t: C.jab, pose: ['pointUp', { headTurn: -20 }], expr: 'excited' },
        { t: C.light, pose: ['push', { headTurn: -10 }], expr: 'angry' },
      ] } },
    },
    { // 17.96 Bas phone uthao, aur bolke record kar lo. Neend mein bolo, atak ke bolo, umm umm karke bolo. Koi farak nahi padta.
      id: 'record', set: 'night', start: 17.85, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 17.7, target: [-0.1, 1.9, -1.6], dist: 3.8, yaw: 18, pitch: 5, fov: 58, push: 0.04, arc: -2 }),
        orbit({ t: C.neend - 0.3, frames: 10, target: [-0.1, 2.1, -1.7], dist: 4.6, yaw: -6, pitch: 3, push: 0.04, arc: 1.6 }),
      ],
      actors: { creator: { at: [-0.1, 0, -1.3], face: 0, track: [
        { t: 17.7, pose: 'holdLow', expr: 'closed', hold: {} },
        { t: C.phone, pose: 'holdUp', expr: 'happy', hold: { R: 'phone' } },
        { t: C.neend, pose: ['holdUp', { headTilt: 16 }], expr: 'closed' },
        { t: C.atak, pose: ['holdUp', { headTilt: -8 }], expr: 'worried' },
        { t: C.umm1, pose: ['holdUp', { headTilt: 10 }], expr: 'skeptical' },
        { t: C.farak, pose: 'cheer', expr: 'happy' },
      ], talk: [[C.record - 0.6, C.neend - 0.1], [C.neend, C.farak - 0.2]] } },
    },
    { // 26.65 Subah woh voice-wali video ShifuCut pe daal do.
      id: 'import', set: 'app', start: 26.5, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 26.35, target: [0.3, 2.0, -1.0], dist: 5.6, yaw: 12, pitch: 5, fov: 58, push: 0.05, arc: -2 }),
      ],
      actors: { creator: { at: [1.4, 0, -0.3], face: -35, track: [
        { t: 26.35, pose: ['point', { headTurn: -25 }], expr: 'excited' },
        { t: C.shifu, pose: 'cheer', expr: 'happy' },
      ] } },
    },
    { // 30.02 Saare umm, saare lambe pause, khud kat jaate hain.
      id: 'cut', set: 'app', start: 29.85, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 29.7, target: [0, 1.15, -0.5], dist: 2.9, yaw: 8, pitch: 10, fov: 58, push: 0.04, arc: 2 })],
      actors: { creator: { at: [1.4, 0, -0.3], face: -35, track: [
        { t: 29.7, pose: 'hips', expr: 'smug' },
        { t: C.kat, pose: 'cheer', expr: 'excited' },
      ] } },
    },
    { // 34.83 Captions bhi lag jaate hain.
      id: 'caps', set: 'app', start: 34.7, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 34.55, target: [0, 2.4, -1.5], dist: 3.9, yaw: 8, pitch: 0, fov: 58, push: 0.07, arc: -1.8 })],
      actors: { creator: { at: [1.45, 0, -0.6], face: -30, track: [{ t: 34.55, pose: ['pointUp', { headTurn: -30 }], expr: 'happy' }, { t: C.lag, pose: 'cheer', expr: 'excited' }] } },
    },
    { // 36.32 Aur jo idea raat ko bas ek khayal tha... woh nashte se pehle reel ban chuka hota hai.
      id: 'khayal', set: 'morning', start: 36.2, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 36.05, target: [0.6, 2.0, -1.6], dist: 5.0, yaw: -8, pitch: 4, fov: 58, push: 0.04, arc: 2 }),
        orbit({ t: C.nashte - 0.2, frames: 12, target: [1.6, 1.8, -1.0], dist: 4.4, yaw: -18, pitch: 5, push: 0.05, arc: -1.6 }),
      ],
      actors: { creator: { at: [0.7, 0, -1.0], face: -10, track: [
        { t: 36.05, pose: 'think', expr: 'happy' },
        { t: C.khayal, pose: ['pointUp', { headTurn: 20 }], expr: 'smug' },
        { t: C.nashte, pose: 'point', expr: 'excited', face: -60 },
        { t: C.reel, pose: 'cheer', expr: 'excited', face: -40 },
      ] } },
    },
    { // 42.74 Teen baje ka idea, subah ki reel.
      id: 'contrast', set: 'morning', start: 42.6, transition: { type: 'dissolve', frames: 8 },
      camera: [orbit({ t: 42.45, target: [0.15, 2.1, -1.5], dist: 5.0, yaw: 6, pitch: 3, fov: 58, push: 0.05, arc: -2 })],
      actors: { creator: { at: [0.15, 0, -0.9], face: 0, track: [
        { t: 42.45, pose: 'stand', expr: 'happy' },
        { t: C.teen, pose: ['mirror', 'pointUp'], expr: 'smug' },
        { t: C.subahki, pose: 'pointUp', expr: 'excited' },
      ] } },
    },
    { // 45.59 Yeh video save kar lo taaki bhool na jao, aur comment mein 3AM likho.
      id: 'cta', set: 'night', start: 45.45, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 45.3, target: [0.5, 1.9, -1.7], dist: 4.2, yaw: 10, pitch: 2, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: C.comment, frames: 10, target: [0.6, 2.55, -2.4], dist: 5.0, yaw: 4, pitch: -1, push: 0.06, arc: 1.5 }),
      ],
      actors: { creator: { at: [0.45, 0, -1.2], face: 0, track: [
        { t: 45.3, pose: 'pointFwd', expr: 'happy' },
        { t: C.save, pose: ['mirror', 'pointUp'], expr: 'excited' },
        { t: C.comment, pose: 'pointFwd', expr: 'smug' },
        { t: C.kw, pose: 'cheer', expr: 'happy' },
      ] } },
    },
  ],

  fx: [
    fx.flash({ t: C.rule, frames: 4, strength: 0.25, bloom: 0.5, color: '#fff3c0' }),
    fx.flash({ t: C.kw, frames: 4, strength: 0.4, bloom: 0.6, color: '#e4d0ff' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 42.6, gainDb: -6 }, { t: C.kw, gainDb: 0 }] },
    sfx: [
      { t: C.idea, file: 'audio/sparkle.wav', peakDb: -21 },
      { t: C.zinda, file: 'audio/click.wav', peakDb: -24 },
      { t: C.likh, file: 'audio/pop.wav', peakDb: -22 },
      { t: 6.55, file: 'audio/bell.wav', peakDb: -22 },
      { t: C.khaali, file: 'audio/bubble.wav', peakDb: -22 },
      { t: C.gaya, file: 'audio/poof.wav', peakDb: -18 },
      { t: C.gaya + 0.1, file: 'audio/fail.wav', peakDb: -21 },
      { t: C.rule, file: 'audio/boom.wav', peakDb: -13 },
      { t: C.jab, file: 'audio/sparkle.wav', peakDb: -23 },
      { t: C.light, file: 'audio/punch.wav', peakDb: -16 },
      { t: C.likhne, file: 'audio/punch.wav', peakDb: -16 },
      { t: C.phone, file: 'audio/click.wav', peakDb: -22 },
      { t: C.record, file: 'audio/shutter.wav', peakDb: -22 },
      { t: C.neend, file: 'audio/bubble.wav', peakDb: -23 },
      { t: C.atak, file: 'audio/bubble.wav', peakDb: -23 },
      { t: C.umm1, file: 'audio/pop.wav', peakDb: -22 },
      { t: C.umm2, file: 'audio/pop.wav', peakDb: -22 },
      { t: C.farak, file: 'audio/ding.wav', peakDb: -20 },
      { t: 26.3, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: C.shifu, file: 'audio/pop.wav', peakDb: -22 },
      { t: C.kat, file: 'audio/snip.wav', peakDb: -18 },
      { t: C.kat + 0.04, file: 'audio/poof.wav', peakDb: -21 },
      { t: C.lag, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 36.0, file: 'audio/whoosh.wav', peakDb: -19 },
      { t: C.reel, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: C.teen, file: 'audio/pop.wav', peakDb: -21 },
      { t: C.subahki, file: 'audio/pop.wav', peakDb: -21 },
      { t: C.save, file: 'audio/pop.wav', peakDb: -21 },
      { t: C.kw, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
