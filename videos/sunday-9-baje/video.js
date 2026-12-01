// #1 "Sunday raat ka 9 baje wala rule" (Raat ka ritual). Voiceover: ElevenLabs Rudra, 48.6 s.
//   node engine/render.mjs videos/sunday-9-baje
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
function bedroom(mode) {
  const night = mode === 'night';
  const set = new Set3D(night ? {
    background: '#141a3a', fog: { color: '#232c5e', density: 0.02 },
    grade: { vignette: 0.38, vignetteColor: '#0a0d2a', saturation: 1.05, tint: '#eef0ff' },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#e3e8ff',
  } : {
    background: '#f6b38a', fog: { color: '#f7c8a0', density: 0.014 },
    grade: { vignette: 0.16, vignetteColor: '#7a3b1f', saturation: 1.06 },
    bloom: { strength: 0.6, radius: 0.5, threshold: 1.0 }, charTint: '#fff4ea',
  });
  const wallBase = night ? '#4a5aa0' : '#9fb4e0';
  set.add(world.room({
    w: 7.2, h: 4.2, d: 7.2,
    wall: { map: world.paintedTexture({ base: wallBase, count: 260, seed: 21 }), tile: 2.4 },
    floor: { map: world.plankTexture({ base: night ? '#7a5640' : '#a8744f', planks: 4 }), tile: 2.2 },
    ceiling: { color: night ? '#323d78' : '#e8c9b4' },
    open: ['front'],
  }));
  // rug
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), world.toon({ color: night ? '#b0704f' : '#e39a6a' }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.006, -0.9); rug.receiveShadow = true; set.add(rug);

  // bed against the back wall
  set.add(world.box({ size: [2.6, 0.3, 1.7], at: [-1.7, 0.15, -2.75], color: '#5b3b2e' }));
  set.add(world.box({ size: [2.5, 0.14, 1.6], at: [-1.7, 0.37, -2.75], color: '#f2efe9' }));
  set.add(world.box({ size: [2.52, 0.12, 1.0], at: [-1.7, 0.43, -2.35], color: '#e46a4f' }));
  set.add(world.box({ size: [0.9, 0.16, 0.42], at: [-1.7, 0.53, -3.3], color: '#ffffff' }));
  set.add(world.box({ size: [2.6, 1.05, 0.12], at: [-1.7, 0.52, -3.56], color: '#5b3b2e' }));

  // bedside table + phone lying on it
  set.add(world.box({ size: [0.62, 0.55, 0.55], at: [0.05, 0.275, -3.2], color: '#7a5440' }));
  const tablePhone = group([0.05, 0.57, -3.15]);
  tablePhone.add(world.box({ size: [0.17, 0.02, 0.32], color: '#1c1a26' }));
  const tpScreen = world.quad({ size: [0.15, 0.29], at: [0, 0.012, 0], rot: [-Math.PI / 2, 0, 0], material: world.glow({ color: '#9fd8ff', intensity: 1.3 }) });
  tablePhone.add(tpScreen); set.add(tablePhone);

  // window above the bed
  const win = world.barredWindow({ w: 1.5, h: 1.0, bars: 1, cross: 1, frame: night ? '#2c3566' : '#fff2e2', bar: night ? '#2c3566' : '#f3e2cc', glowColor: night ? '#9fb6ff' : '#ffe2b0', intensity: night ? 0.8 : 1.0, halo: 0.45 });
  win.position.set(-1.7, 2.6, -3.53); set.add(win);
  if (night) { // moon + stars in the window
    set.add(ball(0.13, [-1.35, 2.82, -3.57], world.glow({ color: '#fffbe8', intensity: 1.8 })));
  }
  const sdir = night ? [0.2, -0.55, 0.8] : [0.28, -0.5, 0.82];
  set.add(world.windowLight({ window: win, dir: sdir, color: night ? '#b9caff' : '#ffcf8a', intensity: night ? 0.22 : 0.42 }));
  set.add(fx.lightShaft({ window: win, dir: sdir, length: 5, color: night ? '#c5d4ff' : '#ffe0b0', opacity: night ? 0.14 : 0.3, spread: 1.3 }));

  // wall clock
  const hour = night ? 9 : 7;
  const clock = group([1.15, 2.75, -3.53]);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 48), world.toon({ color: '#2c1821' })); rim.rotation.x = Math.PI / 2; clock.add(rim);
  clock.add(sign(0.84, 0.84, (g, w, h) => {
    g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill();
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; txt(g, String(i), w / 2 + Math.sin(a) * w * 0.38, h / 2 - Math.cos(a) * h * 0.38, w * 0.1, '#2c1821'); }
    g.lineCap = 'round'; g.strokeStyle = '#2c1821';
    const ha = (hour / 12) * Math.PI * 2; g.lineWidth = w * 0.045; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.sin(ha) * w * 0.22, h / 2 - Math.cos(ha) * h * 0.22); g.stroke();
    g.lineWidth = w * 0.03; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2, h / 2 - h * 0.33); g.stroke();
    g.fillStyle = '#e94b6a'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.035, 0, 7); g.fill();
  }, { px: 400, at: [0, 0, 0.045] }));
  const clockGlow = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 10, 64), world.glow({ color: '#ffd27a', intensity: 1.6 }));
  clockGlow.position.z = 0.03; clock.add(clockGlow);
  const secHand = world.box({ size: [0.012, 0.3, 0.01], at: [0, 0.13, 0.06], color: '#e94b6a', shadow: false });
  const secPivot = group([0, 0, 0]); secPivot.add(secHand); clock.add(secPivot);
  set.add(clock);

  // shelf with books, right of the clock
  set.add(world.box({ size: [1.2, 0.06, 0.3], at: [2.55, 1.85, -3.42], color: '#6b4a38' }));
  ['#e94b6a', '#f2b33d', '#3fa8a0', '#7c5cff', '#f08a3c'].forEach((c, i) => set.add(world.box({ size: [0.12, 0.34 + (i % 2) * 0.06, 0.24], at: [2.1 + i * 0.17, 2.06 + (i % 2) * 0.03, -3.42], color: c })));

  // neon SUNDAY sign above the window
  const neonDraw = (g, w, h) => { txt(g, 'SUNDAY', w / 2, h / 2, h * 0.7, '#ffffff', { weight: 900 }); };
  const neonOff = sign(1.9, 0.48, (g, w, h) => { txt(g, 'SUNDAY', w / 2, h / 2, h * 0.7, '#8a4a78', { weight: 900, stroke: '#3a1f3a', sw: 6 }); }, { at: [-1.7, 3.6, -3.54] });
  const neonOn = sign(1.9, 0.48, neonDraw, { at: [-1.7, 3.6, -3.52], glowI: 2.4, color: '#ff6ab8' });
  set.add(neonOff); set.add(neonOn);

  // desk along the right wall
  set.add(world.box({ size: [0.95, 0.07, 2.5], at: [3.1, 0.78, -0.6], color: '#9b6b4a' }));
  for (const [x, z] of [[2.7, -1.75], [2.7, 0.55], [3.5, -1.75], [3.5, 0.55]]) set.add(world.box({ size: [0.07, 0.76, 0.07], at: [x, 0.38, z], color: '#6b4a38' }));
  // laptop facing into the room
  set.add(world.box({ size: [0.5, 0.03, 0.4], at: [3.08, 0.83, -0.95], color: '#c9cbd6' }));
  const lap = group([3.3, 1.03, -0.95], -Math.PI / 2);
  lap.add(world.box({ size: [0.58, 0.38, 0.025], at: [0, 0, -0.015], color: '#c9cbd6' }));
  lap.add(sign(0.54, 0.34, (g, w, h) => {
    g.fillStyle = '#1d2140'; g.fillRect(0, 0, w, h);
    txt(g, 'EDITING...', w / 2, h * 0.24, h * 0.15, '#ffffff');
    rr(g, w * 0.1, h * 0.45, w * 0.8, h * 0.12, 8); g.fillStyle = '#3a3f6b'; g.fill();
    rr(g, w * 0.1, h * 0.45, w * 0.22, h * 0.12, 8); g.fillStyle = '#f2b33d'; g.fill();
    txt(g, 'PENDING', w / 2, h * 0.78, h * 0.15, '#ff5a5a');
  }, { px: 500, at: [0, 0, 0.002] }));
  const spinner = sign(0.08, 0.08, (g, w, h) => { g.lineWidth = w * 0.14; g.lineCap = 'round'; g.strokeStyle = '#f2b33d'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 1.4); g.stroke(); }, { px: 400, at: [0.2, 0.1, 0.004], order: 2 });
  lap.add(spinner); set.add(lap);
  // desk lamp
  set.add(cyl(0.12, 0.14, 0.04, [3.15, 0.83, -1.55], '#2c1821'));
  set.add(cyl(0.02, 0.02, 0.5, [3.15, 1.08, -1.55], '#2c1821'));
  const shade = cyl(0.06, 0.2, 0.2, [3.05, 1.35, -1.45], '#f2b33d'); set.add(shade);
  set.add(ball(0.07, [3.05, 1.26, -1.45], world.glow({ color: '#ffd38a', intensity: 2.4 })));
  set.add(fx.lightCone({ at: [3.05, 1.25, -1.45], length: 0.5, radius: 0.5, color: '#ffcf7a', opacity: night ? 0.35 : 0.1 }));
  set.add(world.spot({ from: [3.0, 1.3, -1.4], to: [2.6, 0.2, -0.4], color: '#ffc070', intensity: night ? 0.45 : 0.15, angle: 55, penumbra: 0.7 }));
  // chair (seat faces -X)
  set.add(world.box({ size: [0.5, 0.06, 0.5], at: [2.2, 0.42, -0.2], color: '#3b3f63' }));
  set.add(world.box({ size: [0.06, 0.62, 0.5], at: [2.45, 0.76, -0.2], color: '#3b3f63' }));
  for (const [x, z] of [[2.0, -0.4], [2.0, 0.0], [2.4, -0.4], [2.4, 0.0]]) set.add(world.box({ size: [0.04, 0.4, 0.04], at: [x, 0.2, z], color: '#2c1821' }));

  // wall calendar on the right wall
  const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const CW = 2.2, CH = 1.5, colX = (i) => -CW / 2 + CW / 14 + (i * CW) / 7;
  const cal = group([3.56, 2.4, -0.6], -Math.PI / 2);
  cal.add(sign(CW, CH, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#fdf7ec'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke();
    g.fillStyle = '#e94b6a'; g.fillRect(8, 8, w - 16, h * 0.2);
    txt(g, 'IS HAFTE KA PLAN', w / 2, h * 0.11, h * 0.12, '#ffffff');
    for (let i = 0; i < 7; i++) {
      const x = (i + 0.5) * (w / 7);
      txt(g, DAYS[i], x, h * 0.31, h * 0.085, '#2c1821');
      g.strokeStyle = '#c9b9a0'; g.lineWidth = 4; rr(g, x - w / 16, h * 0.4, w / 8, h * 0.5, 10); g.stroke();
    }
  }, { px: 280 }));
  const monGlow = sign(CW / 6.6, CH * 0.86, (g, w, h) => { g.lineWidth = w * 0.09; g.strokeStyle = '#ffffff'; rr(g, w * 0.06, h * 0.03, w * 0.88, h * 0.94, 18); g.stroke(); }, { px: 300, at: [colX(0), -0.04, 0.006], glowI: 1.7, color: '#ffd84a', order: 2 });
  cal.add(monGlow);
  const ticks = DAYS.map((_, i) => {
    const tk = sign(0.26, 0.26, (g, w, h) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#2fa85a'; g.lineWidth = w * 0.16; g.beginPath(); g.moveTo(w * 0.18, h * 0.55); g.lineTo(w * 0.42, h * 0.78); g.lineTo(w * 0.84, h * 0.22); g.stroke(); }, { px: 300, at: [colX(i), -0.25, 0.01], order: 2 });
    cal.add(tk); return tk;
  });
  const wedX = stampX(0.5, [colX(2), -0.22, 0.02]); cal.add(wedX);
  set.add(cal);
  // plan sticky note next to the calendar
  const note = sign(0.7, 0.7, (g, w, h) => {
    g.fillStyle = '#ffe066'; g.fillRect(0, 0, w, h); g.fillStyle = '#e94b6a'; g.beginPath(); g.arc(w / 2, h * 0.09, w * 0.05, 0, 7); g.fill();
    txt(g, 'PLAN:', w / 2, h * 0.3, h * 0.15, '#2c1821'); txt(g, 'ROZ 1', w / 2, h * 0.52, h * 0.17, '#2c1821'); txt(g, 'REEL!', w / 2, h * 0.74, h * 0.17, '#e94b6a');
  }, { px: 300, at: [3.55, 2.3, -2.3], rot: [0, -Math.PI / 2, -0.08] });
  set.add(note);
  set.add(fx.burst({ at: [3.4, 2.3, -2.3], t0: 10.54, count: 40, speed: 2.6, gravity: 3, life: 0.8, color: '#fff3a6', dir: [-1, 0.2, 0], cone: 1.2, mote: 0.05 }));

  // REELS: 0 sign that drops onto the desk
  const zero = group([3.05, 1.12, 0.25], -Math.PI / 2);
  zero.add(sign(0.85, 0.55, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 16); g.fillStyle = '#2c1821'; g.fill();
    txt(g, 'REELS:', w * 0.42, h / 2, h * 0.3, '#ffffff'); txt(g, '0', w * 0.82, h / 2, h * 0.55, '#ff4d4d');
  }, { px: 300 }));
  set.add(zero);
  set.add(fx.burst({ at: [2.9, 0.86, 0.25], t0: 14.31, count: 30, speed: 2.0, gravity: 6, life: 0.6, color: '#e8d6c0', dir: [-0.6, 0.5, 0], cone: 1.1, mote: 0.04 }));
  // mood cloud over the chair
  const cloud = group([2.3, 2.15, -0.2]); cloud.scale.setScalar(0.7);
  const cm = world.toon({ color: '#a3a9c4' });
  [[0, 0, 0, 0.2], [-0.2, -0.04, 0, 0.15], [0.2, -0.04, 0, 0.16], [0.08, 0.1, 0, 0.15]].forEach(([x, y, z, r]) => cloud.add(ball(r, [x, y, z], cm)));
  set.add(cloud);

  // morning: three reels stacking above the phone
  const reels = [0, 1, 2].map((i) => {
    const r = sign(0.5, 0.86, (g, w, h) => {
      rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#2c1821'; g.fill();
      rr(g, 16, 16, w - 32, h - 32, 18); g.fillStyle = ['#7c5cff', '#f08a3c', '#3fa8a0'][i]; g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.4, h * 0.36); g.lineTo(w * 0.66, h * 0.46); g.lineTo(w * 0.4, h * 0.56); g.fill();
      txt(g, `REEL ${i + 1}`, w / 2, h * 0.76, h * 0.08, '#ffffff');
      g.fillStyle = '#2fd16f'; g.beginPath(); g.arc(w * 0.78, h * 0.14, w * 0.11, 0, 7); g.fill(); txt(g, '✓', w * 0.78, h * 0.145, w * 0.15, '#ffffff');
    }, { px: 320, at: [-0.55 + i * 0.55, 2.75 + (i === 1 ? 0.1 : 0), -1.3], rot: [0, (1 - i) * 0.18, (1 - i) * 0.06] });
    set.add(r); return r;
  });
  // night: three take cards, bookmark
  const takes = [0, 1, 2].map((i) => { const c = takeCard(i + 1, [-0.95 + i * 0.55, 2.55 + (i === 1 ? 0.12 : 0), -1.4], (1 - i) * 0.15, 0.48); set.add(c); return c; });
  const bookmark = group([0.45, 2.15, -1.2]);
  bookmark.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300 }));
  set.add(bookmark);

  // foreground plants and a floor lamp
  set.add(plant([-2.9, 0, 2.3], 1.2));
  set.add(plant([1.3, 0, 2.7], 0.9));
  set.add(world.ambient({ sky: night ? '#b9c6ff' : '#fff1dc', ground: night ? '#3a3f7a' : '#d79a7a', intensity: night ? 0.55 : 0.7 }));
  set.add(fx.dust({ center: [-0.6, 1.8, -1.6], size: [3.5, 2.8, 3.5], count: 55, color: night ? '#dfe6ff' : '#fff1d0', mote: 0.026 }));

  set.onUpdate((t) => {
    secPivot.rotation.z = -Math.floor(t) * (Math.PI * 2 / 60);       // ticking seconds hand
    const ping = (t0) => Math.max(0, 1 - Math.abs(t - t0) / 0.35);
    clockGlow.material.color.set('#ffd27a').multiplyScalar(1.3 + 1.6 * Math.max(ping(0.85), ping(17.45), ping(42.15)));
    tablePhone.visible = !night || t < 2.36 || t > 40;
    if (night && t > 40) tablePhone.visible = false;
    tpScreen.material.color.set('#9fd8ff').multiplyScalar(1.1 + 0.4 * (Math.sin(t * 6) > 0 ? 1 : 0));
    // calendar
    monGlow.visible = night && t >= 4.43 && t < 9.4;
    ticks.forEach((tk, i) => setS(tk, night ? popS(t, 7.65 + i * 0.17) * (i >= 3 ? outS(t, 9.93) : 1) : 0));
    setS(wedX, night ? popS(t, 9.93) : 0);
    setS(note, night ? popS(t, 5.36) * outS(t, 10.54) : 0);
    // REELS: 0 drop
    const tl = 14.31, td = 0.2;
    zero.visible = night && t >= tl - td && t < 30;
    zero.position.y = t < tl ? 1.12 + 1.6 * (1 - Math.pow((t - (tl - td)) / td, 2)) : 1.12;
    const sq = (t - tl) * F; zero.scale.set(1, sq >= 0 && sq < 1 ? 0.8 : sq >= 1 && sq < 2 ? 1.08 : 1, 1);
    cloud.visible = night && t >= 13.08 && t < 16;
    cloud.position.y = 2.15 + bob(t, 0.04, 0.7); cloud.position.x = 2.3 + bob(t, 0.04, 0.3, 0.2);
    spinner.rotation.z = -t * 5;
    // neon flicker on at 47.35
    const on = night && t >= 47.35 && !(t >= 47.42 && t < 47.49);
    neonOn.visible = on; neonOff.visible = !on;
    // morning reels
    reels.forEach((r, i) => { setS(r, night ? 0 : popS(t, [36.04, 36.38, 36.8][i])); r.position.y = 2.75 + (i === 1 ? 0.1 : 0) + bob(t, 0.03, 0.5, i * 0.3); });
    takes.forEach((c, i) => { setS(c, night ? popS(t, 42.95 + i * 0.12) * (t < 43.95 ? 1 : 0) : 0); c.position.y = 2.55 + (i === 1 ? 0.12 : 0) + bob(t, 0.03, 0.6, i * 0.3); });
    setS(bookmark, night ? popS(t, 44.51) * (t < 47.3 ? 1 : outS(t, 47.3)) : 0);
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.15 + bob(t, 0.05, 0.5);
  });
  return set;
}

// ---------------------------------------------------------------- studio (the rule + recording)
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
  // poster
  const P = group([0, 2.75, -3.17]);
  P.add(sign(2.7, 1.7, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 20); g.fillStyle = '#1b1530'; g.fill();
    txt(g, 'THE RULE', w / 2, h * 0.15, h * 0.15, '#ffd84a');
    g.fillStyle = '#ffd84a'; g.fillRect(w * 0.2, h * 0.255, w * 0.6, 5);
  }, { px: 260 }));
  const lines = [['SUNDAY · 9 PM', '#ffffff'], ['3 RAW TAKES', '#7ee0ff'], ['1 BAAR · BINA RUKE', '#ff8ac6']].map(([s, c], i) => {
    const q = sign(2.5, 0.36, (g, w, h) => txt(g, s, w / 2, h / 2, h * 0.68, c), { px: 260, at: [0, 0.28 - i * 0.42, 0.01], order: 2 });
    P.add(q); return q;
  });
  const frameMat = world.glow({ color: '#ffcf4a', intensity: 1.8 });
  [[0, 0.87, 2.78, 0.05], [0, -0.87, 2.78, 0.05], [1.37, 0, 0.05, 1.79], [-1.37, 0, 0.05, 1.79]].forEach(([x, y, w, h]) => P.add(world.box({ size: [w, h, 0.03], at: [x, y, 0.01], material: frameMat, shadow: false })));
  set.add(P);
  const cards = [0, 1, 2].map((i) => { const c = takeCard(i + 1, [1.85 + (i % 2) * 0.25, 2.05 + i * 0.5, -2.9], -0.25, 0.5); set.add(c); return c; });

  // tripod + phone + ring light, facing the creator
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
  // couch + plants
  set.add(world.box({ size: [1.8, 0.45, 0.8], at: [-2.1, 0.23, -2.6], color: '#e46a4f' }));
  set.add(world.box({ size: [1.8, 0.6, 0.2], at: [-2.1, 0.6, -2.95], color: '#c9553d' }));
  set.add(plant([2.4, 0, -2.5], 1.1));
  set.add(plant([-2.5, 0, 1.9], 1.2));
  set.add(plant([2.2, 0, 2.2], 0.8));
  set.add(fx.dust({ center: [0, 2, -1], size: [3, 3, 3], count: 60, color: '#efe6ff', mote: 0.026 }));

  // bubbles
  const bubble = (draw, at) => { const q = sign(0.72, 0.6, draw, { px: 300, at, rot: [0, 0.15, 0] }); set.add(q); return q; };
  const bub = (fill, txtS, txtC) => (g, w, h) => { g.fillStyle = '#2c1821'; rr(g, 6, 6, w - 12, h * 0.75, 40); g.fill(); g.beginPath(); g.moveTo(w * 0.3, h * 0.7); g.lineTo(w * 0.22, h * 0.97); g.lineTo(w * 0.48, h * 0.75); g.fill(); g.fillStyle = fill; rr(g, 16, 16, w - 32, h * 0.75 - 20, 32); g.fill(); txt(g, txtS, w / 2, h * 0.41, h * 0.24, txtC); };
  const galti = bubble(bub('#ff4d5e', 'GALTI ✗', '#ffffff'), [-0.65, 2.35, -0.6]);
  const galtiOk = bubble(bub('#2fd16f', 'HONE DO ✓', '#ffffff'), [-0.65, 2.35, -0.58]);
  const umm = bubble(bub('#e2def0', 'UMM...', '#2c1821'), [0.65, 2.45, -0.6]);
  const ummOk = bubble(bub('#2fd16f', 'AANE DO ✓', '#ffffff'), [0.65, 2.45, -0.58]);

  set.onUpdate((t) => {
    const lit = t >= 15.29 && !(t >= 15.36 && t < 15.42);
    frameMat.color.set('#ffcf4a').multiplyScalar(lit ? 1.8 : 0.25);
    lines.forEach((q, i) => setS(q, popS(t, [16.95, 18.17, 19.29][i])));
    cards.forEach((c, i) => { setS(c, popS(t, 18.17 + i * 0.3)); c.position.y = 2.05 + i * 0.5 + bob(t, 0.03, 0.5, i * 0.33); });
    rec.visible = t > 19.3 && Math.floor(t * 2) % 2 === 0;
    setS(galti, popS(t, 21.46) * (t < 22.36 ? 1 : 0));
    setS(galtiOk, popS(t, 22.36));
    setS(umm, popS(t, 23.4) * (t < 24.08 ? 1 : 0));
    setS(ummOk, popS(t, 24.08));
    [galti, galtiOk].forEach((b) => { b.position.y = 2.35 + bob(t, 0.03, 0.8); });
    [umm, ummOk].forEach((b) => { b.position.y = 2.45 + bob(t, 0.03, 0.8, 0.4); });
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

  // giant phone
  const PH = group([0, 2.25, -1.6]);
  PH.add(world.box({ size: [2.15, 4.25, 0.2], color: '#1a1726' }));
  const edge = world.glow({ color: '#8b6cff', intensity: 1.6 });
  [[0, 2.13, 2.2, 0.04], [0, -2.13, 2.2, 0.04], [1.08, 0, 0.04, 4.3], [-1.08, 0, 0.04, 4.3]].forEach(([x, y, w, h]) => PH.add(world.box({ size: [w, h, 0.22], at: [x, y, 0], material: edge, shadow: false })));
  const SW = 1.92, SH = 3.95;
  const header = (g, w, h) => { g.fillStyle = '#0f0b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c5cff'; g.fillRect(0, 0, w, h * 0.1); txt(g, 'ShifuCut', w / 2, h * 0.055, h * 0.05, '#ffffff'); };
  const screens = [
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'TAKES', w / 2, h * 0.4, h * 0.06, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#cbbcff'); },
    (g, w, h) => { header(g, w, h); for (let i = 0; i < 3; i++) { rr(g, w * 0.1, h * (0.2 + i * 0.14), w * 0.8, h * 0.11, 20); g.fillStyle = '#2b2160'; g.fill(); txt(g, `TAKE ${i + 1}  ✓`, w / 2, h * (0.255 + i * 0.14), h * 0.045, '#7ee0a0'); } txt(g, '3 TAKES LOADED', w / 2, h * 0.7, h * 0.04, '#ffffff'); },
    (g, w, h) => { header(g, w, h); txt(g, 'AUTO CUT', w / 2, h * 0.3, h * 0.07, '#ffffff'); txt(g, '✂', w / 2, h * 0.45, h * 0.12, '#ff8ac6'); rr(g, w * 0.1, h * 0.62, w * 0.8, h * 0.04, 12); g.fillStyle = '#2b2160'; g.fill(); rr(g, w * 0.1, h * 0.62, w * 0.6, h * 0.04, 12); g.fillStyle = '#2fd16f'; g.fill(); },
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#3b2a8a'); gr.addColorStop(1, '#f08a3c'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.38, w * 0.16, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); g.fillStyle = '#f08a3c'; rr(g, w * 0.3, h * 0.48, w * 0.4, h * 0.3, 60); g.fill(); g.stroke(); },
  ].map((d) => { const q = sign(SW, SH, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  const pills = ['Captions', 'khud lag', 'jaate hain'].map((s, i) => {
    const q = sign(1.5, 0.34, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2); g.fillStyle = '#2c1821'; g.fill(); txt(g, s, w / 2, h / 2, h * 0.55, i === 1 ? '#ffd84a' : '#ffffff'); }, { px: 260, at: [0, 0.45 - i * 0.42, 0.12], order: 2 });
    PH.add(q); return q;
  });
  set.add(PH);
  set.add(fx.burst({ at: [0, 1.8, -1.3], t0: 33.64, count: 60, speed: 2.8, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));

  // timeline strip in front of the phone
  const TL = group([0, 1.05, -0.45]);
  TL.add(world.box({ size: [3.6, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label, txtC = '#ffffff') => {
    const g2 = new THREE.Group();
    g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.42, txtC); }, { px: 300, at: [0, 0, 0.04] }));
    TL.add(g2); return g2;
  };
  const greens = [seg(0.75, '#2fd16f', 'TAKE 1'), seg(0.75, '#2fd16f', 'TAKE 2'), seg(0.75, '#2fd16f', 'TAKE 3')];
  const reds = [seg(0.38, '#ff4d5e', 'UMM'), seg(0.38, '#ff4d5e', 'AAH'), seg(0.52, '#ff4d5e', 'RETAKE')];
  // layout before / after the cut
  const before = { g: [-1.36, -0.22, 1.0], r: [-0.79, 0.35, 1.6] };
  const after = { g: [-0.78, 0.0, 0.78] };
  set.add(TL);
  reds.forEach((_, i) => set.add(fx.burst({ at: [before.r[i], 1.05, -0.35], t0: 31.21 + i * 0.07, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));

  // take cards that fly into the phone
  const fly = [0, 1, 2].map((i) => { const c = takeCard(i + 1, [0, 0, 0], 0, 0.6); set.add(c); return c; });
  const flyFrom = [[-3.2, 3.6, 1.2], [3.4, 3.2, 1.0], [-2.6, 0.8, 1.5]];
  const flyTo = [0, 2.6, -1.4], land = [26.07, 26.65, 27.3];

  // editor corner (left) and messy timeline board (right)
  const ed = group([-3.6, 0, -0.6]);
  ed.add(world.box({ size: [0.6, 0.08, 0.6], at: [0, 0.5, 0], color: '#3b3f63' }));
  ed.add(world.box({ size: [0.6, 0.75, 0.08], at: [0, 0.95, -0.28], color: '#3b3f63' }));
  ed.add(cyl(0.03, 0.03, 0.46, [0, 0.25, 0], '#2c1821', 8));
  ed.add(cyl(0.3, 0.3, 0.04, [0, 0.02, 0], '#2c1821', 16));
  ed.add(sign(1.2, 0.44, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 14); g.fillStyle = '#fdf7ec'; g.fill(); txt(g, 'EDITOR:', w / 2, h * 0.32, h * 0.24, '#2c1821'); txt(g, '"KAL PAKKA..."', w / 2, h * 0.7, h * 0.24, '#e94b6a'); }, { px: 260, at: [0, 2.0, -0.4] }));
  const eclock = group([0.95, 2.4, -0.45]);
  eclock.add(sign(0.6, 0.6, (g, w, h) => { g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#2c1821'; g.stroke(); }, { px: 300 }));
  const eh = new THREE.Group(); eh.add(world.box({ size: [0.03, 0.22, 0.01], at: [0, 0.1, 0.02], color: '#2c1821', shadow: false })); eclock.add(eh);
  ed.add(eclock);
  const edX = stampX(1.3, [0, 1.3, 0.35]); ed.add(edX);
  set.add(ed);
  const board = group([3.6, 1.9, -1.0], -0.25);
  board.add(sign(2.4, 1.6, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#1b1530'; g.fill();
    txt(g, 'TIMELINE', w * 0.2, h * 0.09, h * 0.07, '#cbbcff');
    const cols = ['#7c5cff', '#f08a3c', '#3fa8a0', '#e94b6a', '#ffd84a'];
    let s = 7; const r = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    for (let row = 0; row < 7; row++) { let x = w * 0.05; while (x < w * 0.92) { const ww = w * (0.03 + r() * 0.1); g.fillStyle = cols[(r() * 5) | 0]; g.fillRect(x, h * (0.18 + row * 0.11), ww, h * 0.08); x += ww + w * 0.008; } }
    txt(g, '?!', w * 0.85, h * 0.09, h * 0.09, '#ff4d5e');
  }, { px: 240 }));
  const bX = stampX(1.4, [0, 0, 0.05]); board.add(bX);
  set.add(board);

  // floating foreground tokens
  const toks = [[-2.0, 2.9, 1.6, '#7c5cff'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#3fa8a0'], [1.6, 0.5, 2.4, '#e94b6a'], [-4.6, 2.2, 1.0, '#ffd84a'], [4.8, 2.6, 0.8, '#7c5cff']].map(([x, y, z, c]) => {
    const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y];
  });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    const si = t < 27.3 ? 0 : t < 28.5 ? 1 : t < 32.2 ? 2 : 3;
    screens.forEach((q, i) => { q.visible = i === si; });
    pills.forEach((q, i) => setS(q, popS(t, [32.22, 32.78, 33.32][i])));
    // timeline: reds flash on their words, cut at 31.21, greens close up
    const k = easeOut((t - 31.25) / 0.45);
    greens.forEach((g2, i) => { g2.position.x = before.g[i] + (after.g[i] - before.g[i]) * k; });
    reds.forEach((g2, i) => {
      g2.position.x = before.r[i];
      const hit = [28.6, 28.95, 29.29][i];
      const flash = t >= hit && (t - hit) * F < 3 ? 1.15 : 1;
      setS(g2, outS(t, 31.21 + i * 0.07) * flash);
      g2.position.y = t >= hit && t < 31.21 ? Math.sin(t * 40 + i) * 0.015 : 0;
    });
    fly.forEach((c, i) => {
      const t0 = land[i] - 0.5, u = clamp01((t - t0) / 0.5), e = u * u;
      c.visible = t >= t0 - 0.6 && t < land[i];
      const a = flyFrom[i];
      c.position.set(a[0] + (flyTo[0] - a[0]) * e, a[1] + (flyTo[1] - a[1]) * e + Math.sin(u * Math.PI) * 0.4, a[2] + (flyTo[2] - a[2]) * e);
      c.scale.setScalar(1 - 0.6 * e); c.rotation.z = (1 - u) * (i - 1) * 0.6 + bob(t, 0.05, 1.2, i);
    });
    eh.rotation.z = -t * 9;                       // the editor clock spins: waiting forever
    setS(edX, popS(t, 38.16)); setS(bX, popS(t, 40.36));
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- the video
const talkRec = [[19.3, 21.3], [21.46, 22.24], [22.36, 23.28], [23.4, 24.95]];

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

  sets: { night: () => bedroom('night'), morning: () => bedroom('morning'), studio, app: appSpace },

  shots: [
    { // 0.0 Sunday raat nau baje, phone uthaye bina mat sona.
      id: 'open', set: 'night', start: 0,
      camera: [
        orbit({ t: 0, target: [1.15, 2.72, -3.5], dist: 1.7, yaw: -10, pitch: -4, fov: 56, push: 0.06, arc: 2 }),
        orbit({ t: 1.45, frames: 16, target: [-0.8, 1.05, -2.3], dist: 3.6, yaw: 22, pitch: 8, fov: 58, push: 0.04, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [-1.35, 0, -1.85], face: 12,
          track: [
            { t: 0, pose: 'sitSlump', expr: 'closed' },
            { t: 1.0, pose: ['sitSlump', { headTurn: 20 }], expr: 'bored' },
            { t: 1.57, pose: ['mirror', ['point', { headTurn: 35 }]], expr: 'surprised' },
            { t: 1.96, pose: ['mirror', 'holdOut'], expr: 'neutral' },
            { t: 2.36, pose: ['mirror', 'holdUp'], expr: 'excited', hold: { L: 'phone' } },
            { t: 2.98, pose: ['mirror', ['holdUp', { headTilt: 8 }]], expr: 'happy' },
          ],
        },
      },
    },
    { // 3.6 Kyunki har Monday ... plan gayab.
      id: 'plan', set: 'night', start: 3.6, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 3.4, target: [2.8, 1.85, -0.5], dist: 4.6, yaw: -55, pitch: 3, fov: 58, push: 0.04, arc: 1.5 }),
        orbit({ t: 6.45, frames: 12, target: [2.75, 1.5, 0.6], dist: 2.6, yaw: -48, pitch: 2, push: 0.04, arc: -1.8 }),
        orbit({ t: 9.3, frames: 12, target: [3.45, 2.3, -0.6], dist: 2.0, yaw: -72, pitch: 0, push: 0.05, arc: 1.6 }),
        orbit({ t: 10.42, frames: 10, target: [2.9, 1.9, -0.7], dist: 4.0, yaw: -55, pitch: 3, push: 0.04, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [2.75, 0, 0.95], face: -50,
          track: [
            { t: 3.4, pose: ['crossed', { headTurn: 45 }], expr: 'neutral' },
            { t: 4.43, pose: ['mirror', ['point', { headTurn: 45 }]], expr: 'smug' },
            { t: 5.36, pose: 'think', expr: 'smug' },
            { t: 6.54, pose: 'cheer', expr: 'excited' },
            { t: 7.2, pose: 'armsUp' },
            { t: 7.65, pose: 'cheer' },
            { t: 8.53, pose: 'hips', expr: 'happy' },
            { t: 9.4, pose: ['hips', { headTurn: 40 }], expr: 'worried' },
            { t: 9.93, pose: 'shock', expr: 'surprised' },
            { t: 10.54, pose: ['cower', { headTurn: 30 }], expr: 'worried' },
            { t: 10.9, pose: 'shrug', expr: 'sad' },
          ],
        },
      },
    },
    { // 11.28 Editing pending, mood off, reels zero.
      id: 'pending', set: 'night', start: 11.28, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 11.1, target: [2.7, 1.2, -0.6], dist: 2.3, yaw: -78, pitch: 5, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 12.95, frames: 12, target: [2.2, 1.55, -0.2], dist: 2.1, yaw: -96, pitch: -12, push: 0.04, arc: -1.6 }),
        orbit({ t: 14.1, frames: 10, target: [2.6, 1.15, 0.0], dist: 2.9, yaw: -72, pitch: 9, push: 0.05, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [2.2, 0, -0.2], face: -90,
          track: [
            { t: 11.0, pose: ['sit', { headTurn: 50 }], expr: 'bored' },
            { t: 11.92, pose: 'sit', expr: 'sad' },
            { t: 13.08, pose: 'sitSlump', expr: 'sad' },
            { t: 14.31, pose: ['sitSlump', { headNod: -10 }], expr: 'surprised' },
            { t: 14.5, pose: 'sitSlump', expr: 'dead' },
          ],
        },
      },
    },
    { // 15.2 Toh rule simple hai. Sunday raat nau baje, teen raw takes.
      id: 'rule', set: 'studio', start: 15.2, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 15.0, target: [0, 1.7, -1.4], dist: 4.8, yaw: 18, pitch: 8, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 16.85, frames: 12, target: [0, 2.65, -3.0], dist: 3.0, yaw: 8, pitch: 2, push: 0.04, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [0, 0, -0.9], face: 0,
          track: [
            { t: 15.0, pose: 'hips', expr: 'smug' },
            { t: 15.62, pose: 'pointUp', expr: 'happy' },
            { t: 16.95, pose: 'pointUp', expr: 'excited' },
            { t: 18.17, pose: 'cheer' },
          ],
        },
      },
    },
    { // 19.3 Ek baar mein, bina ruke. Galti hui? Hone do. Umm aaya? Aane do.
      id: 'record', set: 'studio', start: 19.3, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 19.1, target: [0, 1.4, -0.3], dist: 3.3, yaw: 40, pitch: 4, fov: 58, push: 0.035, arc: 2.4 }),
        orbit({ t: 21.36, frames: 10, target: [-0.35, 1.9, -0.7], dist: 2.4, yaw: 42, pitch: 2, push: 0.04, arc: 1.5 }),
        orbit({ t: 23.3, frames: 10, target: [0.35, 1.95, -0.7], dist: 2.4, yaw: 50, pitch: 2, push: 0.04, arc: -1.5 }),
        orbit({ t: 24.1, frames: 12, target: [0, 1.5, -0.4], dist: 3.5, yaw: -40, pitch: 6, push: 0.04, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [0, 0, -0.9], face: 0,
          track: [
            { t: 19.1, pose: 'stand', expr: 'happy' },
            { t: 19.36, pose: 'wave1' },
            { t: 19.7, pose: 'point' },
            { t: 20.24, pose: 'pointFwd', expr: 'excited' },
            { t: 21.46, pose: 'shock', expr: 'surprised' },
            { t: 21.73, pose: ['shock', { headTilt: -8 }], expr: 'worried' },
            { t: 22.36, pose: 'shrug', expr: 'happy' },
            { t: 23.4, pose: 'think', expr: 'skeptical' },
            { t: 24.08, pose: 'hips', expr: 'happy' },
            { t: 24.5, pose: 'cheer', expr: 'excited' },
          ],
          talk: talkRec,
        },
      },
    },
    { // 25.0 Phir teeno takes ShifuCut pe daal do.
      id: 'import', set: 'app', start: 25.0, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 24.8, target: [0.4, 2.0, -1.0], dist: 5.6, yaw: 14, pitch: 5, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 26.6, frames: 14, target: [0.2, 2.3, -1.4], dist: 4.6, yaw: -8, pitch: 2, push: 0.045, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [1.4, 0, -0.3], face: -35,
          track: [
            { t: 24.8, pose: 'stand', expr: 'happy' },
            { t: 25.11, pose: ['point', { headTurn: -25 }], expr: 'excited' },
            { t: 26.65, pose: 'cheer' },
            { t: 27.79, pose: ['pointUp', { headTurn: -25 }], expr: 'happy' },
          ],
        },
      },
    },
    { // 28.45 Umm, aah, retakes, sab khud kat jaate hain.
      id: 'cut', set: 'app', start: 28.45, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 28.3, target: [0, 1.15, -0.5], dist: 2.9, yaw: 10, pitch: 10, fov: 58, push: 0.04, arc: 2 }),
        orbit({ t: 31.05, frames: 10, target: [0, 1.2, -0.6], dist: 3.4, yaw: -6, pitch: 13, push: 0.04, arc: -1.6 }),
      ],
      actors: {
        creator: { at: [1.75, 0, -0.3], face: -35, track: [{ t: 28.3, pose: 'hips', expr: 'smug' }, { t: 31.21, pose: 'cheer', expr: 'excited' }] },
      },
    },
    { // 32.1 Captions khud lag jaate hain.
      id: 'caps', set: 'app', start: 32.1, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 31.95, target: [0, 2.35, -1.5], dist: 3.9, yaw: 8, pitch: 0, fov: 58, push: 0.07, arc: -1.8 })],
      actors: {
        creator: { at: [1.45, 0, -0.6], face: -30, track: [{ t: 31.95, pose: ['pointUp', { headTurn: -30 }], expr: 'happy' }, { t: 33.32, pose: 'cheer', expr: 'excited' }] },
      },
    },
    { // 33.97 Aur Monday subah tak... hafte ki teen reels ready.
      id: 'morning', set: 'morning', start: 33.97, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 33.8, target: [-0.2, 1.6, -1.6], dist: 4.8, yaw: 20, pitch: 6, fov: 58, push: 0.045, arc: -2.4 }),
        orbit({ t: 35.85, frames: 12, target: [0.0, 2.2, -1.3], dist: 3.6, yaw: 8, pitch: -2, push: 0.045, arc: 1.8 }),
      ],
      actors: {
        creator: {
          at: [0.1, 0, -0.9], face: 8,
          track: [
            { t: 33.8, pose: 'stretch', expr: 'closed' },
            { t: 34.61, pose: 'stand', expr: 'surprised' },
            { t: 35.45, pose: 'holdUp', expr: 'happy', hold: { R: 'phone' } },
            { t: 36.04, pose: ['holdUp', { headTurn: -12 }], expr: 'excited' },
            { t: 36.8, pose: 'cheer', expr: 'excited', hold: {} },
            { t: 37.15, pose: 'armsUp' },
          ],
        },
      },
    },
    { // 37.45 Na editor ka wait, na timeline ka sar dard.
      id: 'nowait', set: 'app', start: 37.45, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 37.3, target: [-3.6, 1.5, -0.6], dist: 3.5, yaw: 14, pitch: 6, fov: 58, push: 0.04, arc: 2 }),
        orbit({ t: 38.85, frames: 14, ease: 'inOutCubic', blur: 10, target: [3.1, 1.6, -0.6], dist: 3.9, yaw: -12, pitch: 4, push: 0.04, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [2.3, 0, 0.45], face: -25,
          track: [
            { t: 37.3, pose: 'crossed', expr: 'smug' },
            { t: 39.87, pose: 'facepalm', expr: 'angry' },
            { t: 40.36, pose: 'crossed', expr: 'smug' },
          ],
        },
      },
    },
    { // 40.84 Bas Sunday, nau baje, teen takes.
      id: 'bas', set: 'night', start: 40.84, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 40.65, target: [1.15, 2.72, -3.5], dist: 2.1, yaw: -12, pitch: -2, fov: 56, push: 0.05, arc: 2 }),
        orbit({ t: 42.4, frames: 14, target: [-0.3, 1.75, -1.4], dist: 3.6, yaw: 12, pitch: 4, fov: 58, push: 0.045, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [-0.4, 0, -1.3], face: 0,
          track: [
            { t: 40.6, pose: 'holdLow', expr: 'smug', hold: { R: 'phone' } },
            { t: 42.95, pose: 'holdUp', expr: 'excited' },
          ],
        },
      },
    },
    { // 43.92 Yeh video save kar lo ... comment mein SUNDAY likho.
      id: 'cta', set: 'night', start: 43.92, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 43.75, target: [-0.3, 1.9, -1.5], dist: 3.8, yaw: -12, pitch: 2, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 47.05, frames: 10, target: [-0.9, 2.3, -2.0], dist: 4.1, yaw: -6, pitch: -6, push: 0.06, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.4, 0, -1.3], face: 0,
          track: [
            { t: 43.75, pose: 'pointFwd', expr: 'happy', hold: {} },
            { t: 44.51, pose: ['mirror', 'pointUp'], expr: 'excited' },
            { t: 45.6, pose: 'pointFwd', expr: 'smug' },
            { t: 46.7, pose: ['pointUp', { headTurn: -15 }], expr: 'excited' },
            { t: 47.77, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
  ],

  fx: [
    fx.flash({ t: 15.29, frames: 4, strength: 0.25, bloom: 0.4, color: '#fff2c0' }),
    fx.flash({ t: 47.35, frames: 4, strength: 0.4, bloom: 0.6, color: '#ffd0ec' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 40.84, gainDb: -6 }, { t: 47.3, gainDb: 0 }] },
    sfx: [
      { t: 0.14, file: 'audio/click.wav', peakDb: -24 },
      { t: 2.36, file: 'audio/pop.wav', peakDb: -24 },
      { t: 4.43, file: 'audio/click.wav', peakDb: -24 },
      { t: 5.36, file: 'audio/pop.wav', peakDb: -22 },
      { t: 7.65, file: 'audio/sparkle.wav', peakDb: -24 },
      { t: 9.93, file: 'audio/thud.wav', peakDb: -18 },
      { t: 10.54, file: 'audio/poof.wav', peakDb: -18 },
      { t: 14.31, file: 'audio/thud.wav', peakDb: -12 },
      { t: 14.45, file: 'audio/fail.wav', peakDb: -22 },
      { t: 14.95, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 15.29, file: 'audio/boom.wav', peakDb: -14 },
      { t: 18.17, file: 'audio/pop.wav', peakDb: -24 },
      { t: 18.77, file: 'audio/pop.wav', peakDb: -24 },
      { t: 19.3, file: 'audio/shutter.wav', peakDb: -24 },
      { t: 21.46, file: 'audio/bubble.wav', peakDb: -21 },
      { t: 23.4, file: 'audio/bubble.wav', peakDb: -21 },
      { t: 24.75, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 26.07, file: 'audio/pop.wav', peakDb: -24 },
      { t: 27.3, file: 'audio/pop.wav', peakDb: -24 },
      { t: 31.21, file: 'audio/snip.wav', peakDb: -18 },
      { t: 31.25, file: 'audio/poof.wav', peakDb: -21 },
      { t: 33.64, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 34.0, file: 'audio/bell.wav', peakDb: -22 },
      { t: 36.8, file: 'audio/ding.wav', peakDb: -18 },
      { t: 37.25, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 38.16, file: 'audio/punch.wav', peakDb: -15 },
      { t: 38.85, file: 'audio/swoosh.wav', peakDb: -21 },
      { t: 40.36, file: 'audio/punch.wav', peakDb: -15 },
      { t: 42.04, file: 'audio/click.wav', peakDb: -24 },
      { t: 44.51, file: 'audio/pop.wav', peakDb: -21 },
      { t: 47.35, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
