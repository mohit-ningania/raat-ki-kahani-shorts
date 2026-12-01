// #13 "Bina captions ke post" (Galti mat karna). Voiceover: ElevenLabs Rudra, 49.1 s.
//   node engine/render.mjs videos/bina-captions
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

// ---------------------------------------------------------------- icons drawn on canvas
function muteIcon(size, at, rotY = 0) {
  return sign(size, size, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, w * 0.22); g.fillStyle = '#2c1821'; g.fill();
    rr(g, 16, 16, w - 32, h - 32, w * 0.18); g.fillStyle = '#ffffff'; g.fill();
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.22, h * 0.4); g.lineTo(w * 0.36, h * 0.4); g.lineTo(w * 0.54, h * 0.24); g.lineTo(w * 0.54, h * 0.76); g.lineTo(w * 0.36, h * 0.6); g.lineTo(w * 0.22, h * 0.6); g.closePath(); g.fill();
    g.strokeStyle = '#ff3b4a'; g.lineCap = 'round'; g.lineWidth = w * 0.09; g.beginPath(); g.moveTo(w * 0.62, h * 0.36); g.lineTo(w * 0.82, h * 0.64); g.moveTo(w * 0.82, h * 0.36); g.lineTo(w * 0.62, h * 0.64); g.stroke();
  }, { px: 260, at, rot: [0, rotY, 0], order: 2 });
}
function pill(w, h, label, { at = [0, 0, 0], rotY = 0, bg = '#2c1821', fg = '#ffffff', glowI = 0, color = '#ffffff', order = 3 } = {}) {
  return sign(w, h, (g, W, H) => {
    rr(g, 4, 4, W - 8, H - 8, H / 2 - 4); g.fillStyle = bg; g.fill();
    g.lineWidth = H * 0.08; g.strokeStyle = '#ffffff'; if (glowI) g.stroke();
    g.font = `900 ${H * 0.52}px ${FONT}`; const fs = Math.min(H * 0.52, H * 0.52 * (W * 0.84) / g.measureText(label).width);
    txt(g, label, W / 2, H / 2, fs, fg);
  }, { px: 260, at, rot: [0, rotY, 0], glowI, color, order });
}
// a reel screen: a talking person, no captions
function reelDraw(variant, { mouth = false, caption = false } = {}) {
  return (g, w, h) => {
    const bgs = [['#3b2a8a', '#f08a3c'], ['#1f6f78', '#9fe0c8'], ['#7a2a5a', '#ffb36b']][variant];
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bgs[0]); gr.addColorStop(1, bgs[1]);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // person
    g.lineWidth = 8; g.strokeStyle = '#2c1821';
    g.fillStyle = ['#f08a3c', '#e94b6a', '#3fa8a0'][variant]; rr(g, w * 0.3, h * 0.47, w * 0.4, h * 0.36, 60); g.fill(); g.stroke();
    g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.36, w * 0.16, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#2c1821'; g.beginPath(); g.arc(w * 0.44, h * 0.35, w * 0.018, 0, 7); g.arc(w * 0.56, h * 0.35, w * 0.018, 0, 7); g.fill();
    if (mouth) { g.beginPath(); g.ellipse(w / 2, h * 0.405, w * 0.04, h * 0.018, 0, 0, 7); g.fill(); }
    else { g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.46, h * 0.405); g.lineTo(w * 0.54, h * 0.405); g.stroke(); }
    // reel UI: hearts, comments
    g.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w * 0.88, h * (0.55 + i * 0.09), w * 0.035, 0, 7); g.fill(); }
    if (caption) { rr(g, w * 0.12, h * 0.15, w * 0.76, h * 0.07, 20); g.fillStyle = '#2c1821'; g.fill(); txt(g, 'jaise tum bolte ho', w / 2, h * 0.185, h * 0.035, '#ffd84a'); }
  };
}
function phoneBody(PH, edgeColor = '#8b6cff') {
  PH.add(world.box({ size: [2.15, 4.25, 0.2], color: '#1a1726' }));
  const edge = world.glow({ color: edgeColor, intensity: 1.5 });
  [[0, 2.13, 2.2, 0.04], [0, -2.13, 2.2, 0.04], [1.08, 0, 0.04, 4.3], [-1.08, 0, 0.04, 4.3]].forEach(([x, y, w, h]) => PH.add(world.box({ size: [w, h, 0.22], at: [x, y, 0], material: edge, shadow: false })));
  return edge;
}

// ---------------------------------------------------------------- metro carriage
const SEATS = [-3.0, -1.5, 0, 1.5, 3.0];
function metro() {
  const set = new Set3D({
    background: '#0e1630', fog: { color: '#1a2547', density: 0.035 },
    grade: { vignette: 0.3, vignetteColor: '#060a1c', saturation: 1.05 },
    bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, charTint: '#eef4ff',
  });
  set.add(world.room({
    w: 11, h: 2.7, d: 3.4,
    wall: { color: '#c9d4e2' }, floor: { map: world.tileTexture({ base: '#5b6478', n: 6, jitter: 0.03, line: 4 }), tile: 1.6 },
    ceiling: { color: '#e4ebf3' }, open: ['front'],
  }));
  // blue stripe + windows on the back wall
  set.add(world.box({ size: [11, 0.22, 0.02], at: [0, 0.95, -1.69], color: '#2f7fd1', shadow: false }));
  const streaks = [];
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.2;
    set.add(world.quad({ size: [1.6, 0.8], at: [x, 1.75, -1.685], material: world.flat({ color: '#0b1020' }) }));
    set.add(world.box({ size: [1.7, 0.06, 0.04], at: [x, 2.18, -1.67], color: '#8a96a8' }));
    set.add(world.box({ size: [1.7, 0.06, 0.04], at: [x, 1.32, -1.67], color: '#8a96a8' }));
  }
  // tunnel lights streaking past the windows (world clock)
  const sm = world.glow({ color: '#ffd9a0', intensity: 1.8 });
  for (let k = 0; k < 7; k++) { const s = world.quad({ size: [0.5, 0.04], at: [0, 1.6 + (k % 3) * 0.17, -1.68], material: sm }); s.renderOrder = 1; set.add(s); streaks.push([s, k]); }
  // bench along the back wall
  set.add(world.box({ size: [8.6, 0.1, 0.55], at: [0, 0.39, -1.35], color: '#3a6fb5' }));
  set.add(world.box({ size: [8.6, 0.45, 0.1], at: [0, 0.68, -1.62], color: '#3a6fb5' }));
  set.add(world.box({ size: [8.6, 0.34, 0.5], at: [0, 0.17, -1.38], color: '#4a5468' }));
  // poles + hand straps + rail
  for (const x of [-2.25, 2.25]) set.add(cyl(0.035, 0.035, 2.7, [x, 1.35, 0.35], '#c8ccd6', 12));
  { const rail = cyl(0.025, 0.025, 11, [0, 2.4, 0.35], '#c8ccd6', 8); rail.rotation.z = Math.PI / 2; set.add(rail); }
  const straps = [];
  for (let i = -4; i <= 4; i++) {
    const s = group([i * 1.1 + 0.55, 2.4, 0.35]);
    s.add(world.box({ size: [0.03, 0.28, 0.03], at: [0, -0.14, 0], color: '#2c1821' }));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 20), world.toon({ color: '#f2b33d' })); ring.position.y = -0.33; s.add(ring);
    set.add(s); straps.push(s);
  }
  // tube lights
  for (const x of [-3.3, 0, 3.3]) set.add(world.box({ size: [2.2, 0.05, 0.25], at: [x, 2.66, -0.4], material: world.glow({ color: '#f4f8ff', intensity: 1.25 }), shadow: false }));
  set.add(world.spot({ from: [0, 2.6, 0.8], to: [0, 0, -1.2], color: '#f2f6ff', intensity: 0.45, angle: 70, penumbra: 0.7 }));
  set.add(world.ambient({ sky: '#f2f6ff', ground: '#6a7a9a', intensity: 0.65 }));
  // route map sign
  set.add(sign(1.2, 0.36, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 12); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = '#2f7fd1'; g.lineWidth = 10; g.beginPath(); g.moveTo(w * 0.08, h / 2); g.lineTo(w * 0.92, h / 2); g.stroke(); for (let i = 0; i < 6; i++) { g.fillStyle = i === 2 ? '#e94b6a' : '#2f7fd1'; g.beginPath(); g.arc(w * (0.1 + i * 0.16), h / 2, 12, 0, 7); g.fill(); } txt(g, 'METRO', w * 0.5, h * 0.22, h * 0.2, '#2c1821'); }, { px: 260, at: [0, 2.45, -1.68] }));
  // mute icons above each passenger, and caption pills later
  const mutes = SEATS.map((x) => { const m = muteIcon(0.52, [x, 1.95, -1.0]); set.add(m); return m; });
  const PILLS = ['poori baat', 'samajh gaya!', 'wah!', 'sahi hai', 'padh liya'];
  const caps = SEATS.map((x, i) => { const p = pill(1.05, 0.3, PILLS[i], { at: [x, 2.0 + (i % 2) * 0.12, -0.95], bg: ['#7c5cff', '#e94b6a', '#2fa8a0', '#f08a3c', '#d14bd6'][i], glowI: 0 }); set.add(p); return p; });
  set.add(fx.dust({ center: [0, 1.6, -0.4], size: [9, 2, 2.4], count: 50, color: '#ffffff', mote: 0.02 }));

  set.onUpdate((t) => {
    streaks.forEach(([s, k]) => { s.position.x = ((((k * 1.9 - t * 9) % 11) + 11) % 11) - 5.5; });
    straps.forEach((s, i) => { s.rotation.z = Math.sin(t * 2.2 + i * 0.7) * 0.12; s.rotation.x = Math.sin(t * 1.7 + i) * 0.06; });
    // mute icons: one on 4.49 ("metro"), all on 8.98 ("band"), cascade at 17.39-19.1, gone when captions arrive
    mutes.forEach((m, i) => {
      const on = Math.min(i === 2 ? 4.49 : 99, 8.98, 17.39 + [0.3, 0.75, 0, 1.15, 1.6][i]);
      setS(m, popS(t, on) * outS(t, 38.08 + i * 0.12));
      m.position.y = 1.95 + bob(t, 0.025, 0.6, i * 0.2);
    });
    caps.forEach((p, i) => { setS(p, popS(t, 38.08 + i * 0.12)); p.position.y = 2.0 + (i % 2) * 0.12 + bob(t, 0.025, 0.7, i * 0.3); });
  });
  return set;
}

// ---------------------------------------------------------------- office (one desk, a wall clock)
function office() {
  const set = new Set3D({
    background: '#cfe3ee', fog: { color: '#d8e8f0', density: 0.02 },
    grade: { vignette: 0.2, vignetteColor: '#2a3a4a', saturation: 1.05 },
    bloom: { strength: 0.55, radius: 0.5, threshold: 1.0 }, charTint: '#ffffff',
  });
  set.add(world.room({ w: 6, h: 3.4, d: 6, wall: { map: world.paintedTexture({ base: '#a8d0c8', count: 240, seed: 33 }), tile: 2.4 }, floor: { map: world.tileTexture({ base: '#d9d2c4', n: 4 }), tile: 1.8 }, ceiling: { color: '#eef2f2' }, open: ['front'] }));
  // window with city
  const win = world.barredWindow({ w: 2.0, h: 1.2, bars: 2, cross: 0, frame: '#ffffff', bar: '#ffffff', glowColor: '#dff2ff', intensity: 0.95, halo: 0.3 });
  win.position.set(-1.6, 2.0, -2.95); set.add(win);
  set.add(world.windowLight({ window: win, dir: [0.3, -0.5, 0.8], color: '#fff6e6', intensity: 0.35 }));
  set.add(fx.lightShaft({ window: win, dir: [0.3, -0.5, 0.8], length: 4, color: '#ffffff', opacity: 0.16, spread: 1.2 }));
  // desk
  set.add(world.box({ size: [2.2, 0.07, 0.9], at: [0.6, 0.78, -1.9], color: '#c49a6c' }));
  for (const [x, z] of [[-0.42, -2.3], [-0.42, -1.5], [1.62, -2.3], [1.62, -1.5]]) set.add(world.box({ size: [0.06, 0.76, 0.06], at: [x, 0.38, z], color: '#8a6a48' }));
  // laptop facing the room
  set.add(world.box({ size: [0.55, 0.03, 0.38], at: [0.6, 0.83, -1.95], color: '#c9cbd6' }));
  const lap = group([0.6, 1.03, -2.15]);
  lap.add(world.box({ size: [0.6, 0.4, 0.025], at: [0, 0, -0.015], color: '#c9cbd6' }));
  lap.add(sign(0.56, 0.36, (g, w, h) => { g.fillStyle = '#1d2140'; g.fillRect(0, 0, w, h); txt(g, 'CAPTIONS.txt', w / 2, h * 0.16, h * 0.11, '#ffffff'); for (let i = 0; i < 5; i++) { g.fillStyle = '#5a6090'; g.fillRect(w * 0.1, h * (0.3 + i * 0.12), w * (0.5 + ((i * 37) % 30) / 100), h * 0.05); } }, { px: 500, at: [0, 0, 0.002] }));
  const cursor = world.box({ size: [0.01, 0.03, 0.002], at: [0.15, -0.08, 0.004], material: world.flat({ color: '#ffd84a' }), shadow: false }); lap.add(cursor);
  set.add(lap);
  set.add(cyl(0.05, 0.05, 0.12, [1.4, 0.88, -1.8], '#e94b6a'));                       // mug
  set.add(world.box({ size: [0.35, 0.05, 0.25], at: [-0.1, 0.84, -1.75], color: '#f6f3ee' })); // papers
  // chair (faces the desk, -Z) - the creator sits facing the camera side so we turn the chair round
  set.add(world.box({ size: [0.5, 0.06, 0.5], at: [0.6, 0.42, -1.1], color: '#3b3f63' }));
  set.add(cyl(0.03, 0.03, 0.4, [0.6, 0.2, -1.1], '#2c1821', 8));
  // wall clock that races
  const clock = group([1.75, 2.25, -2.95]);
  clock.add(sign(0.8, 0.8, (g, w, h) => { g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#2c1821'; g.stroke(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = '#2c1821'; g.fillRect(w / 2 + Math.sin(a) * w * 0.36 - 4, h / 2 - Math.cos(a) * h * 0.36 - 4, 8, 8); } }, { px: 300 }));
  const mh = new THREE.Group(); mh.add(world.box({ size: [0.025, 0.28, 0.01], at: [0, 0.13, 0.02], color: '#2c1821', shadow: false })); clock.add(mh);
  const hh = new THREE.Group(); hh.add(world.box({ size: [0.035, 0.18, 0.01], at: [0, 0.08, 0.025], color: '#e94b6a', shadow: false })); clock.add(hh);
  set.add(clock);
  const thirty = sign(1.1, 0.5, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#e94b6a'; g.fill(); txt(g, '30 MIN', w / 2, h / 2, h * 0.5, '#ffffff'); }, { px: 260, at: [1.75, 1.55, -2.85], order: 2 });
  set.add(thirty);
  // sweat drops near the creator's head
  const drops = [0, 1].map((i) => { const d = ball(0.04, [0.35 + i * 0.5, 1.75, -0.95], world.glow({ color: '#9fd8ff', intensity: 1.1 })); set.add(d); return d; });
  set.add(plant([-2.4, 0, -2.3], 1.1));
  set.add(plant([2.4, 0, 1.6], 1.0));
  set.add(world.sun({ from: [-4, 6, 4], to: [0, 0, -1], color: '#fff6e6', intensity: 0.3, area: 8 }));
  set.add(world.ambient({ sky: '#ffffff', ground: '#9fc0b8', intensity: 0.6 }));
  set.add(fx.dust({ center: [-1, 1.6, -1.6], size: [2.5, 2, 2], count: 40, color: '#ffffff', mote: 0.02 }));
  set.onUpdate((t) => {
    const fast = t > 24.0 ? (Math.min(t, 27.5) - 24.0) * 18 : 0;     // time-lapse while typing
    mh.rotation.z = -(t * 0.1 + fast * 2.0); hh.rotation.z = -(t * 0.01 + fast * 0.17);
    setS(thirty, popS(t, 26.88));
    cursor.visible = Math.floor(t * 3) % 2 === 0;
    drops.forEach((d, i) => { const on = t > 25.4 + i * 0.4; d.visible = on; d.position.y = 1.75 - (((t - 25.4 - i * 0.4) * 0.5) % 0.4); });
  });
  return set;
}

// ---------------------------------------------------------------- bedroom at night (short)
function bedroom() {
  const set = new Set3D({
    background: '#141a3a', fog: { color: '#232c5e', density: 0.02 },
    grade: { vignette: 0.38, vignetteColor: '#0a0d2a', saturation: 1.05 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#e3e8ff',
  });
  set.add(world.room({ w: 6, h: 3.6, d: 6, wall: { map: world.paintedTexture({ base: '#4a5aa0', count: 260, seed: 21 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#7a5640', planks: 4 }), tile: 2.2 }, ceiling: { color: '#323d78' }, open: ['front'] }));
  set.add(world.box({ size: [2.6, 0.3, 1.7], at: [-0.3, 0.15, -2.15], color: '#5b3b2e' }));
  set.add(world.box({ size: [2.5, 0.14, 1.6], at: [-0.3, 0.37, -2.15], color: '#f2efe9' }));
  set.add(world.box({ size: [2.52, 0.12, 1.0], at: [-0.3, 0.43, -1.75], color: '#e46a4f' }));
  set.add(world.box({ size: [0.9, 0.3, 0.42], at: [-0.3, 0.58, -2.75], color: '#ffffff' }));
  set.add(world.box({ size: [2.6, 1.05, 0.12], at: [-0.3, 0.52, -2.96], color: '#5b3b2e' }));
  const win = world.barredWindow({ w: 1.4, h: 0.95, bars: 1, cross: 1, frame: '#2c3566', bar: '#2c3566', glowColor: '#9fb6ff', intensity: 0.8, halo: 0.45 });
  win.position.set(-1.9, 2.3, -2.93); set.add(win);
  set.add(ball(0.12, [-1.6, 2.5, -2.97], world.glow({ color: '#fffbe8', intensity: 1.8 })));
  set.add(world.windowLight({ window: win, dir: [0.25, -0.55, 0.8], color: '#b9caff', intensity: 0.22 }));
  set.add(fx.lightShaft({ window: win, dir: [0.25, -0.55, 0.8], length: 4.5, color: '#c5d4ff', opacity: 0.14, spread: 1.3 }));
  set.add(world.box({ size: [0.6, 0.55, 0.55], at: [1.5, 0.275, -2.6], color: '#7a5440' }));
  set.add(cyl(0.1, 0.12, 0.04, [1.5, 0.57, -2.6], '#2c1821'));
  set.add(ball(0.12, [1.5, 0.78, -2.6], world.glow({ color: '#ffd38a', intensity: 1.8 })));
  set.add(world.spot({ from: [1.5, 1.0, -2.4], to: [0, 0.4, -1.6], color: '#ffc070', intensity: 0.35, angle: 60, penumbra: 0.7 }));
  const m = muteIcon(0.36, [0.35, 1.75, -1.55]); set.add(m);
  set.add(plant([-2.4, 0, 1.6], 1.1));
  set.add(world.ambient({ sky: '#b9c6ff', ground: '#3a3f7a', intensity: 0.55 }));
  set.add(fx.dust({ center: [-1, 1.6, -1.5], size: [3, 2.4, 2.4], count: 45, color: '#dfe6ff', mote: 0.024 }));
  set.onUpdate((t) => { setS(m, popS(t, 7.15)); m.position.y = 1.75 + bob(t, 0.03, 0.6); });
  return set;
}

// ---------------------------------------------------------------- app space (giant phone + side stage)
function appSpace() {
  const set = new Set3D({
    background: '#140c2e', fog: { color: '#1e1446', density: 0.03 },
    grade: { vignette: 0.32, vignetteColor: '#07031a', saturation: 1.08 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const fl = world.quad({ size: [60, 40], at: [3, 0, 0], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: (() => { const t = world.tileTexture({ base: '#2a1d66', grout: '#6a55e6', n: 4, line: 4 }); t.repeat.set(30, 20); return t; })() }) });
  fl.receiveShadow = true; set.add(fl);
  set.add(world.sun({ from: [-4, 8, 6], to: [2, 0, 0], color: '#e8e0ff', intensity: 0.35, area: 14 }));
  set.add(world.ambient({ sky: '#d8d0ff', ground: '#3a2a8a', intensity: 0.6 }));

  // giant phone
  const PH = group([0, 2.25, -1.6]);
  phoneBody(PH);
  const SW = 1.92, SH = 3.95, Z = 0.105;
  const header = (g, w, h) => { g.fillStyle = '#0f0b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c5cff'; g.fillRect(0, 0, w, h * 0.1); txt(g, 'ShifuCut', w / 2, h * 0.055, h * 0.05, '#ffffff'); };
  const scr = (d, z = Z) => { const q = sign(SW, SH, d, { px: 200, at: [0, 0, z] }); PH.add(q); return q; };
  const S = {
    post: scr((g, w, h) => { reelDraw(0)(g, w, h); rr(g, w * 0.25, h * 0.86, w * 0.5, h * 0.08, 30); g.fillStyle = '#2f7fd1'; g.fill(); txt(g, 'POST', w / 2, h * 0.9, h * 0.045, '#ffffff'); txt(g, 'NO CAPTIONS', w / 2, h * 0.17, h * 0.04, '#ffffffaa'); }),
    reelA: scr(reelDraw(0)), reelAm: scr(reelDraw(0, { mouth: true }), Z + 0.001),
    reelB: scr(reelDraw(1)),
    blur: scr((g, w, h) => { for (let i = 0; i < 30; i++) { g.fillStyle = i % 2 ? '#3b2a8a' : '#1f6f78'; g.fillRect(0, i * h / 30, w, h / 30); } }),
    shifu: scr((g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'RAW VIDEO', w / 2, h * 0.4, h * 0.055, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#cbbcff'); }),
    shifuIn: scr((g, w, h) => { header(g, w, h); rr(g, w * 0.1, h * 0.22, w * 0.8, h * 0.12, 20); g.fillStyle = '#2b2160'; g.fill(); txt(g, 'RAW VIDEO  ✓', w / 2, h * 0.28, h * 0.045, '#7ee0a0'); txt(g, 'CAPTIONS BAN RAHE...', w / 2, h * 0.5, h * 0.038, '#ffffff'); rr(g, w * 0.1, h * 0.58, w * 0.8, h * 0.04, 12); g.fillStyle = '#2b2160'; g.fill(); rr(g, w * 0.1, h * 0.58, w * 0.55, h * 0.04, 12); g.fillStyle = '#2fd16f'; g.fill(); }),
    reelC: scr(reelDraw(2)), reelCm: scr(reelDraw(2, { mouth: true }), Z + 0.001),
  };
  const postX = stampX(1.2, [0, -1.55, 0.2]); PH.add(postX);
  const quest = sign(0.9, 0.9, (g, w, h) => { g.fillStyle = '#2c1821'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.4, 0, 7); g.fill(); txt(g, '?', w / 2, h * 0.53, h * 0.6, '#2c1821'); }, { px: 260, at: [0.75, 1.35, 0.25], order: 3 });
  PH.add(quest);
  // neon caption pills on the screen (three styles)
  const neon = [
    pill(1.7, 0.36, 'Hinglish captions', { at: [0, 1.15, 0.13], bg: '#2c1821', fg: '#ffffff' }),
    pill(1.6, 0.42, 'TRENDING STYLE', { at: [0, 0.72, 0.13], bg: '#ff3fa4', fg: '#ffffff' }),
    pill(1.75, 0.4, 'jaise tum bolte ho', { at: [0, -0.5, 0.13], bg: '#2c1821', fg: '#ffd84a' }),
    pill(1.2, 0.38, 'waise!', { at: [0, -0.95, 0.13], bg: '#7c5cff', fg: '#ffffff' }),
  ];
  neon.forEach((p) => PH.add(p));
  const awaaz = pill(1.85, 0.62, 'TUMHARI AWAAZ', { at: [0, -0.2, 0.14], bg: '#ff3fa4', fg: '#ffffff' });
  PH.add(awaaz);
  const deco = pill(1.6, 0.36, 'decoration?', { at: [0, 1.25, 0.14], bg: '#ffffff', fg: '#2c1821' }); PH.add(deco);
  const decoX = stampX(0.6, [0.55, 1.25, 0.16]); PH.add(decoX);
  set.add(PH);
  // speaker waves next to the phone (sound "on")
  const waves = [0, 1, 2].map((i) => { const r = new THREE.Mesh(new THREE.TorusGeometry(0.25 + i * 0.18, 0.025, 8, 40, Math.PI * 0.6), world.glow({ color: '#7ee0ff', intensity: 1.5 })); r.position.set(1.3, 3.4, -1.5); r.rotation.z = -Math.PI * 0.3; set.add(r); return r; });
  // raw video card flying in
  const raw = sign(0.9, 1.2, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 24); g.fillStyle = '#2c1821'; g.fill(); rr(g, 18, 18, w - 36, h - 36, 16); g.fillStyle = '#f08a3c'; g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.4, h * 0.38); g.lineTo(w * 0.66, h * 0.5); g.lineTo(w * 0.4, h * 0.62); g.fill(); txt(g, 'RAW', w / 2, h * 0.8, h * 0.1, '#ffffff'); }, { px: 260, order: 3 });
  set.add(raw);
  // swiping finger
  const finger = group([0.9, 1.0, -1.25]);
  finger.add(ball(0.16, [0, 0, 0], world.toon({ color: '#fbfaf5' })));
  finger.add(world.box({ size: [0.06, 0.8, 0.06], at: [0.0, -0.5, 0], color: '#2c1821' }));
  set.add(finger);
  set.add(fx.burst({ at: [0, 2.0, -1.3], t0: 31.66, count: 50, speed: 2.6, gravity: 1.5, life: 1.0, color: '#ffb3e0', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));
  set.add(fx.burst({ at: [0, 2.0, -1.3], t0: 43.38, count: 70, speed: 3.0, gravity: 1.2, life: 1.1, color: '#ffd84a', dir: [0, 0.3, 1], cone: 1.4, mote: 0.05 }));

  // side stage (x = 7): creator talks, words never reach the muted listener
  const wall = muteIcon(1.0, [7.0, 1.55, 0], 0); set.add(wall);
  const letters = ['B', 'A', 'A', 'T'].map((c, i) => { const s = sign(0.32, 0.32, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 14); g.fillStyle = '#ffd84a'; g.fill(); txt(g, c, w / 2, h * 0.54, h * 0.7, '#2c1821'); }, { px: 200, order: 3 }); set.add(s); return s; });
  set.add(fx.burst({ at: [6.75, 1.8, 0.2], t0: 22.33, count: 36, speed: 2.4, gravity: 5, life: 0.7, color: '#ffe08a', dir: [-1, 0.3, 0.3], cone: 1.0, mote: 0.05 }));
  set.add(world.box({ size: [1.2, 0.42, 0.6], at: [8.1, 0.21, -0.2], color: '#3a6fb5' }));   // listener's bench

  // floating foreground tokens
  const toks = [[-2.0, 2.9, 1.6, '#7c5cff'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#3fa8a0'], [1.6, 0.5, 2.4, '#e94b6a'], [5.6, 3.0, 1.6, '#ffd84a'], [8.6, 2.8, 1.4, '#7c5cff']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [3, 2.2, -0.5], size: [14, 4, 4], count: 110, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    // which screen
    const talk = Math.floor(t * 10) % 3 !== 0;
    const show = (k) => { for (const n in S) S[n].visible = n === k; };
    if (t < 4) show('post');
    else if (t < 16.25) show(t >= 11.52 && t < 13.6 && talk ? 'reelAm' : 'reelA');
    else if (t < 16.4) show('blur');
    else if (t < 25) show('reelB');
    else if (t < 30.6) show('shifu');
    else if (t < 31.1) show('shifuIn');
    else show(talk && t > 33.9 && t < 35.5 ? 'reelCm' : 'reelC');
    setS(postX, popS(t, 2.59) * (t < 4 ? 1 : 0));
    setS(quest, popS(t, 13.04) * (t < 16.25 ? 1 : 0)); quest.position.y = 1.35 + bob(t, 0.04, 0.8);
    waves.forEach((r, i) => { r.visible = t > 10.3 && t < 16.25 && Math.floor(t * 6 + i) % 3 !== 0; });
    // swipe
    const su = clamp01((t - 16.05) / 0.35);
    finger.visible = t > 15.8 && t < 16.7; finger.position.y = 0.6 + su * 2.4; finger.position.x = 0.9 - su * 0.2;
    // neon pills
    setS(neon[0], popS(t, 31.16)); setS(neon[1], popS(t, 32.92)); setS(neon[2], popS(t, 33.92)); setS(neon[3], popS(t, 35.32));
    neon[1].rotation.z = t > 32.92 ? Math.sin(t * 6) * 0.05 : 0;
    setS(deco, popS(t, 41.09)); setS(decoX, popS(t, 42.15)); setS(awaaz, popS(t, 43.38));
    if (t > 40) { neon.forEach((p) => setS(p, 0)); }
    // raw card flies in and lands at 30.6
    const r0 = 29.9, ru = clamp01((t - r0) / 0.7), re = ru * ru;
    raw.visible = t > r0 - 1.4 && t < 30.6;
    const from = [-1.4, 3.6, 0.8];
    raw.position.set(from[0] * (1 - re), from[1] + (2.4 - from[1]) * re + Math.sin(ru * Math.PI) * 0.4, from[2] + (-1.4 - from[2]) * re);
    raw.scale.setScalar(1 - 0.5 * re); raw.rotation.z = (1 - ru) * 0.5 + bob(t, 0.06, 1.1);
    // side stage
    setS(wall, popS(t, 20.16)); wall.position.y = 1.55 + bob(t, 0.04, 0.5);
    letters.forEach((s, i) => {
      const t0 = 21.3 + i * 0.12, u = clamp01((t - t0) / 1.0);
      s.visible = t >= t0 && t < 23.07 + i * 0.05;
      if (t < 22.33) s.position.set(6.0 + u * 0.75 - i * 0.12, 1.9 + Math.sin(u * Math.PI) * 0.3, 0.25);
      else { const d = t - 22.33; s.position.set(6.75 - i * 0.12 - d * 0.5, Math.max(0.17, 1.85 - d * d * 6), 0.25 + i * 0.05); s.rotation.z = d * (i - 1.5) * 3; }
    });
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- neon studio for the end card
function studio() {
  const set = new Set3D({
    background: '#1d1640', fog: { color: '#2b2160', density: 0.02 },
    grade: { vignette: 0.3, vignetteColor: '#120a30', saturation: 1.05 },
    bloom: { strength: 0.8, radius: 0.5, threshold: 1.0 }, charTint: '#f3eeff',
  });
  set.add(world.room({ w: 6.4, h: 4.0, d: 6.4, wall: { map: world.tileTexture({ base: '#4b3a8a', n: 6, jitter: 0.05, line: 6 }), tile: 1.4 }, floor: { map: world.plankTexture({ base: '#7b5638', planks: 4 }), tile: 2 }, ceiling: { color: '#2f2462' }, open: ['front'] }));
  const neonOff = sign(3.0, 0.75, (g, w, h) => txt(g, 'CAPTION', w / 2, h / 2, h * 0.72, '#6a3a6a', { stroke: '#2a1530', sw: 8 }), { at: [0, 2.95, -3.17] });
  const neonOn = sign(3.0, 0.75, (g, w, h) => txt(g, 'CAPTION', w / 2, h / 2, h * 0.72, '#ffffff'), { at: [0, 2.95, -3.15], glowI: 2.3, color: '#ff6ab8', order: 2 });
  set.add(neonOff); set.add(neonOn);
  set.add(sign(2.2, 0.32, (g, w, h) => txt(g, 'comment mein likho', w / 2, h / 2, h * 0.6, '#cbbcff'), { at: [0, 2.35, -3.16], order: 2 }));
  set.add(world.spot({ from: [0, 3.9, 0.0], to: [0, 0, -0.9], color: '#ffe6c0', intensity: 0.5, angle: 38, penumbra: 0.6 }));
  set.add(fx.lightCone({ at: [0, 3.95, -0.6], length: 3.9, radius: 1.4, color: '#b49cff', opacity: 0.22 }));
  set.add(world.ambient({ sky: '#e0d8ff', ground: '#5a4a9a', intensity: 0.6 }));
  set.add(world.box({ size: [1.8, 0.45, 0.8], at: [-2.1, 0.23, -2.6], color: '#e46a4f' }));
  set.add(world.box({ size: [1.8, 0.6, 0.2], at: [-2.1, 0.6, -2.95], color: '#c9553d' }));
  set.add(plant([2.4, 0, -2.5], 1.1)); set.add(plant([-2.5, 0, 1.9], 1.2)); set.add(plant([2.3, 0, 2.0], 0.8));
  const bookmark = group([-0.8, 2.05, -0.9]);
  bookmark.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300 }));
  set.add(bookmark);
  const capPills = ['Captions', 'tumhari', 'awaaz hai'].map((s, i) => { const p = pill(0.85, 0.26, s, { at: [0.68 - (i % 2) * 0.1, 1.25 + i * 0.34, -1.0], bg: ['#7c5cff', '#2c1821', '#ff3fa4'][i], fg: i === 1 ? '#ffd84a' : '#ffffff', glowI: 0 }); set.add(p); return p; });
  set.add(fx.dust({ center: [0, 2, -1], size: [3, 3, 3], count: 60, color: '#efe6ff', mote: 0.026 }));
  set.onUpdate((t) => {
    const on = t >= 48.06 && !(t >= 48.13 && t < 48.2);
    neonOn.visible = on; neonOff.visible = !on;
    setS(bookmark, popS(t, 45.1) * (t < 47.9 ? 1 : outS(t, 47.9)));
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.05 + bob(t, 0.05, 0.5);
    capPills.forEach((p, i) => { setS(p, popS(t, 44.3 + i * 0.1)); p.position.y = 1.25 + i * 0.34 + bob(t, 0.03, 0.6, i * 0.3); });
  });
  return set;
}

// ---------------------------------------------------------------- the video
const typeA = ['sit', { armL: [18, 65, 8, 90], armR: [18, 75, 8, 100], headNod: -10 }];
const typeB = ['sit', { armL: [18, 75, 8, 100], armR: [18, 65, 8, 90], headNod: -10 }];
const commuter = (color, extra) => ({ body: { color, pattern: 'plain' }, ...extra });
const metroActors = (t0, mood) => {
  const out = {};
  const names = ['c1', 'c2', 'creator', 'c3', 'c4'];
  names.forEach((n, i) => {
    out[n] = {
      at: [SEATS[i], 0, -1.15], face: 0,
      hold: { R: 'phone' },
      track: mood(i, t0),
    };
  });
  return out;
};

export default defineVideo({
  cast: {
    creator: { body: { color: '#f08a3c', pattern: 'buttons', accent: '#fff3e0' }, hair: { style: 'bowl', color: '#24181c' }, expr: 'neutral' },
    c1: commuter('#3fa8a0', { hat: { style: 'cap', color: '#2f7fd1' }, expr: 'bored' }),
    c2: commuter('#7c5cff', { hair: { style: 'long', color: '#3a2420' }, expr: 'bored' }),
    c3: commuter('#f2b33d', { hair: { style: 'bun', color: '#24181c' }, expr: 'bored' }),
    c4: commuter('#e94b6a', { hat: { style: 'beanie', color: '#2c1821', band: '#4a3a40' }, expr: 'bored' }),
  },
  props: {
    phone: () => {
      const g = new THREE.Group();
      g.add(world.box({ size: [0.13, 0.24, 0.025], at: [0, 0.1, 0.02], color: '#1c1a26' }));
      g.add(world.quad({ size: [0.11, 0.21], at: [0, 0.1, 0.034], material: world.glow({ color: '#9fd8ff', intensity: 1.2 }) }));
      return world.outlineProp(g, { width: 0.008 });
    },
  },
  sets: { metro, office, bedroom, app: appSpace, studio },

  shots: [
    { // 0.0 Bina captions ke reel, kabhi post mat karna.
      id: 'hook', set: 'app', start: 0,
      camera: [
        orbit({ t: 0, target: [0.3, 2.0, -1.4], dist: 5.0, yaw: 16, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 2.45, frames: 10, target: [0.2, 1.4, -1.3], dist: 4.0, yaw: 6, pitch: 2, push: 0.05, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [1.3, 0, -0.5], face: -35,
          track: [
            { t: 0, pose: ['pointFwd', { headTurn: -20 }], expr: 'happy' },
            { t: 2.1, pose: ['point', { headTurn: -25 }], expr: 'excited' },
            { t: 2.59, pose: 'shock', expr: 'surprised' },
            { t: 2.95, pose: 'cower', expr: 'worried' },
          ],
        },
      },
    },
    { // 3.5 Socho, tum metro mein ho,
      id: 'metro', set: 'metro', start: 3.45, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 3.25, target: [0, 1.2, -1.0], dist: 4.6, yaw: 22, pitch: 6, fov: 60, push: 0.05, arc: -2.4 }),
        orbit({ t: 4.4, frames: 12, target: [0, 1.35, -1.1], dist: 2.6, yaw: 8, pitch: 4, push: 0.04, arc: 1.6 }),
      ],
      actors: metroActors(3.25, (i, t0) => [
        { t: t0, pose: ['sit', { headNod: -8 }], expr: i === 2 ? 'neutral' : 'bored' },
        ...(i === 2 ? [{ t: 4.49, pose: ['sit', { headNod: -4, headTurn: 10 }], expr: 'happy' }] : []),
      ]),
    },
    { // 5.6 ya office mein,
      id: 'office', set: 'office', start: 5.6, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 5.4, target: [0.6, 1.2, -1.3], dist: 3.4, yaw: -18, pitch: 6, fov: 58, push: 0.06, arc: 2.4 })],
      actors: {
        creator: { at: [0.6, 0, -1.05], face: 0, hold: { R: 'phone' }, track: [{ t: 5.4, pose: ['sit', { headNod: -8 }], expr: 'bored' }] },
      },
    },
    { // 6.7 ya raat ko bistar pe.
      id: 'bed', set: 'bedroom', start: 6.7, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 6.5, target: [0.0, 1.0, -1.7], dist: 3.4, yaw: 14, pitch: 8, fov: 58, push: 0.06, arc: -2.2 })],
      actors: {
        creator: { at: [0.1, 0, -1.3], face: 0, hold: { R: 'phone' }, track: [{ t: 6.5, pose: ['sit', { headNod: 0 }], expr: 'bored' }, { t: 7.72, pose: ['sit', { headTilt: 8 }], expr: 'closed' }] },
      },
    },
    { // 8.3 Sound band hai.
      id: 'mute', set: 'metro', start: 8.3, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 8.1, target: [-1.5, 1.55, -1.1], dist: 2.4, yaw: -14, pitch: 2, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 8.9, frames: 12, target: [0, 1.45, -1.1], dist: 4.6, yaw: -6, pitch: 4, push: 0.04, arc: -2 }),
      ],
      actors: metroActors(8.1, (i) => [{ t: 8.1, pose: ['sit', { headNod: -8 }], expr: 'bored' }, { t: 8.98, pose: ['sit', { headNod: -8, headTilt: (i - 2) * 3 }], expr: 'skeptical' }]),
    },
    { // 10.3 Reel chal rahi hai ... Agle hi second, scroll.
      id: 'reel', set: 'app', start: 10.3, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 10.1, target: [0.3, 2.3, -1.5], dist: 4.6, yaw: 10, pitch: 2, fov: 58, push: 0.05, arc: -1.8 }),
        orbit({ t: 12.95, frames: 10, target: [0.4, 2.6, -1.4], dist: 3.6, yaw: 16, pitch: 0, push: 0.04, arc: 1.6 }),
        orbit({ t: 15.6, frames: 10, target: [0.4, 2.1, -1.3], dist: 5.0, yaw: -4, pitch: 4, push: 0.04, arc: -1.8 }),
      ],
      actors: {
        c1: {
          at: [1.3, 0, -0.1], face: -40, hold: { R: 'phone' },
          track: [
            { t: 10.1, pose: 'holdUp', expr: 'neutral' },
            { t: 12.85, pose: ['think', { headTilt: 10 }], expr: 'skeptical' },
            { t: 13.91, pose: 'shrug', expr: 'bored' },
            { t: 15.65, pose: ['holdUp', { headTurn: -10 }], expr: 'bored' },
            { t: 16.28, pose: 'holdOut', expr: 'bored' },
          ],
        },
      },
    },
    { // 17.3 Bahut log reels mute pe dekhte hain.
      id: 'crowd', set: 'metro', start: 17.3, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 17.1, target: [0, 1.4, -1.1], dist: 6.6, yaw: 24, pitch: 5, fov: 60, push: 0.035, arc: -3.2 }),
      ],
      actors: metroActors(17.1, (i) => [{ t: 17.1, pose: ['sit', { headNod: -10 }], expr: 'bored' }, { t: 17.69 + i * 0.3, pose: ['sit', { headNod: -10, headTilt: 6 }], expr: 'neutral' }]),
    },
    { // 19.8 Agar captions nahi, toh tumhari baat unhe kabhi pahunchi hi nahi.
      id: 'lost', set: 'app', start: 19.8, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 19.6, target: [7.0, 1.3, 0.0], dist: 6.6, yaw: 4, pitch: 6, fov: 60, push: 0.04, arc: 2 }),
        orbit({ t: 22.15, frames: 10, target: [6.9, 1.2, 0.1], dist: 5.6, yaw: -8, pitch: 6, push: 0.04, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [5.85, 0, 0.1], face: 70,
          track: [
            { t: 19.6, pose: 'stand', expr: 'happy' },
            { t: 20.16, pose: 'pointFwd', expr: 'excited' },
            { t: 21.3, pose: ['wave1', { headTurn: 0 }], expr: 'happy' },
            { t: 21.81, pose: 'push', expr: 'excited' },
            { t: 22.33, pose: 'shock', expr: 'surprised' },
            { t: 23.21, pose: 'facepalm', expr: 'sad' },
          ],
          talk: [[19.88, 22.3]],
        },
        c1: {
          at: [8.1, 0, -0.05], face: -70, hold: { R: 'phone' },
          track: [
            { t: 19.6, pose: ['sit', { headNod: -10 }], expr: 'bored' },
            { t: 23.07, pose: ['sit', { headNod: -10, headTilt: 8 }], expr: 'skeptical' },
          ],
        },
      },
    },
    { // 24.0 Aur haath se captions likhna? Ek reel pe aadha ghanta.
      id: 'typing', set: 'office', start: 23.95, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 23.75, target: [0.7, 1.3, -1.6], dist: 3.3, yaw: 22, pitch: 6, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 26.75, frames: 12, target: [1.3, 1.75, -2.2], dist: 3.0, yaw: -10, pitch: 2, push: 0.05, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.6, 0, -1.05], face: 180,
          track: [
            { t: 23.75, pose: typeA, expr: 'neutral' },
            { t: 24.27, pose: typeB },
            { t: 24.51, pose: typeA },
            { t: 24.8, pose: typeB, expr: 'worried' },
            { t: 25.1, pose: typeA },
            { t: 25.41, pose: typeB },
            { t: 25.7, pose: typeA, expr: 'sad' },
            { t: 26.0, pose: typeB },
            { t: 26.3, pose: typeA },
            { t: 26.6, pose: typeB },
            { t: 26.88, pose: ['sitSlump', { headTurn: 40 }], expr: 'dead' },
          ],
        },
      },
    },
    { // 27.9 Isliye raw video ShifuCut pe daalo.
      id: 'shifu', set: 'app', start: 27.9, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 27.7, target: [0.3, 2.0, -1.0], dist: 5.6, yaw: 14, pitch: 5, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 29.5, frames: 14, target: [0.1, 2.3, -1.4], dist: 4.4, yaw: -6, pitch: 2, push: 0.045, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [1.45, 0, -0.3], face: -35,
          track: [
            { t: 27.7, pose: 'hips', expr: 'smug' },
            { t: 28.62, pose: ['point', { headTurn: -25 }], expr: 'happy' },
            { t: 30.69, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 31.1 Hinglish captions khud aate hain, trending style mein, jaise tum bolte ho waise.
      id: 'neon', set: 'app', start: 31.1, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 30.95, target: [0, 2.6, -1.5], dist: 3.6, yaw: 6, pitch: 2, fov: 58, push: 0.05, arc: -1.6 }),
        orbit({ t: 33.75, frames: 12, target: [0, 1.75, -1.5], dist: 4.4, yaw: -8, pitch: 4, push: 0.05, arc: 1.6 }),
      ],
      actors: {
        creator: { at: [1.45, 0, -0.6], face: -30, track: [{ t: 30.95, pose: ['pointUp', { headTurn: -30 }], expr: 'happy' }, { t: 35.32, pose: 'cheer', expr: 'excited' }] },
      },
    },
    { // 36.0 Aur jo log mute pe the... ab woh bhi poori baat padh lete hain.
      id: 'read', set: 'metro', start: 36.0, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 35.8, target: [0, 1.45, -1.1], dist: 5.4, yaw: -22, pitch: 5, fov: 60, push: 0.04, arc: 2.6 }),
        orbit({ t: 38.9, frames: 14, target: [0.75, 1.55, -1.1], dist: 3.6, yaw: -8, pitch: 4, push: 0.04, arc: -2 }),
      ],
      actors: metroActors(35.8, (i) => [
        { t: 35.8, pose: ['sit', { headNod: -10 }], expr: 'bored' },
        { t: 38.08 + i * 0.12, pose: ['sit', { headNod: -6 }], expr: 'surprised' },
        { t: 38.78 + i * 0.1, pose: i % 2 ? ['mirror', 'holdUp'] : 'holdUp', expr: 'happy' },
        { t: 39.43 + i * 0.08, pose: ['sit', { headNod: -4, headTilt: (i - 2) * 4 }], expr: i === 2 ? 'excited' : 'happy' },
      ]),
    },
    { // 40.4 Captions koi decoration nahi, tumhari awaaz hai.
      id: 'awaaz', set: 'app', start: 40.4, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 40.2, target: [0.2, 2.3, -1.4], dist: 4.4, yaw: -10, pitch: 2, fov: 58, push: 0.05, arc: 1.8 }),
        orbit({ t: 43.25, frames: 12, target: [0.2, 1.85, -1.3], dist: 4.2, yaw: 8, pitch: 4, push: 0.05, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [1.5, 0, -0.5], face: -35,
          track: [
            { t: 40.2, pose: 'crossed', expr: 'smug' },
            { t: 42.15, pose: ['crossed', { headTurn: -20 }], expr: 'skeptical' },
            { t: 43.38, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 44.3 Yeh video save kar lo taaki bhool na jao, aur comment mein CAPTION likho.
      id: 'cta', set: 'studio', start: 44.3, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 44.1, target: [0, 1.75, -1.3], dist: 4.4, yaw: 2, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 47.75, frames: 12, target: [0, 2.3, -2.0], dist: 4.6, yaw: -4, pitch: 0, push: 0.06, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.15, 0, -0.9], face: 0,
          track: [
            { t: 44.1, pose: 'pointFwd', expr: 'happy' },
            { t: 45.1, pose: 'pointUp', expr: 'excited' },
            { t: 46.4, pose: 'pointFwd', expr: 'smug' },
            { t: 47.34, pose: ['pointUp', { headTurn: -10 }], expr: 'excited' },
            { t: 48.66, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
  ],

  fx: [
    fx.flash({ t: 31.16, frames: 4, strength: 0.22, bloom: 0.4, color: '#ffd0ec' }),
    fx.flash({ t: 48.06, frames: 4, strength: 0.4, bloom: 0.6, color: '#ffd0ec' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 44.3, gainDb: -6 }, { t: 48.0, gainDb: 0 }] },
    sfx: [
      { t: 2.59, file: 'audio/punch.wav', peakDb: -15 },
      { t: 3.25, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 4.49, file: 'audio/pop.wav', peakDb: -24 },
      { t: 7.15, file: 'audio/pop.wav', peakDb: -24 },
      { t: 8.98, file: 'audio/thud.wav', peakDb: -14 },
      { t: 10.15, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: 13.04, file: 'audio/bubble.wav', peakDb: -21 },
      { t: 16.1, file: 'audio/swoosh.wav', peakDb: -16 },
      { t: 17.69, file: 'audio/click.wav', peakDb: -24 },
      { t: 18.28, file: 'audio/click.wav', peakDb: -24 },
      { t: 20.16, file: 'audio/thud.wav', peakDb: -18 },
      { t: 22.33, file: 'audio/punch.wav', peakDb: -16 },
      { t: 23.07, file: 'audio/fail.wav', peakDb: -22 },
      { t: 26.88, file: 'audio/boom.wav', peakDb: -14 },
      { t: 27.75, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 30.6, file: 'audio/pop.wav', peakDb: -21 },
      { t: 31.16, file: 'audio/sparkle.wav', peakDb: -21 },
      { t: 32.92, file: 'audio/pop.wav', peakDb: -22 },
      { t: 35.32, file: 'audio/ding.wav', peakDb: -18 },
      { t: 38.08, file: 'audio/sparkle.wav', peakDb: -21 },
      { t: 42.15, file: 'audio/punch.wav', peakDb: -18 },
      { t: 43.38, file: 'audio/hit.wav', peakDb: -14 },
      { t: 45.1, file: 'audio/pop.wav', peakDb: -21 },
      { t: 48.06, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
