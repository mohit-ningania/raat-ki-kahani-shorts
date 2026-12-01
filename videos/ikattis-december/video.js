// #3 "31 December ki raat" (Raat ka ritual). Voiceover: ElevenLabs Rudra, 52.7 s.
//   node engine/render.mjs videos/ikattis-december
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

// ---------------------------------------------------------------- shared little props
function bubbleSign(fill, label, txtC, at, w = 0.9) {
  return sign(w, w * 0.62, (g, W, H) => {
    g.fillStyle = '#2c1821'; rr(g, 6, 6, W - 12, H * 0.75, 40); g.fill();
    g.beginPath(); g.moveTo(W * 0.3, H * 0.7); g.lineTo(W * 0.22, H * 0.97); g.lineTo(W * 0.48, H * 0.75); g.fill();
    g.fillStyle = fill; rr(g, 16, 16, W - 32, H * 0.75 - 20, 32); g.fill();
    txt(g, label, W / 2, H * 0.41, H * 0.2, txtC);
  }, { px: 300, at, rot: [0, 0.1, 0], order: 2 });
}
function stopwatch(at) {
  const g = group(at);
  g.add(sign(0.7, 0.8, (c, w, h) => {
    c.fillStyle = '#2c1821'; c.fillRect(w * 0.42, 0, w * 0.16, h * 0.14);
    c.beginPath(); c.arc(w / 2, h * 0.58, w * 0.46, 0, 7); c.fill();
    c.fillStyle = '#fdf7ec'; c.beginPath(); c.arc(w / 2, h * 0.58, w * 0.39, 0, 7); c.fill();
    txt(c, '0:30', w / 2, h * 0.6, h * 0.2, '#e94b6a');
  }, { px: 300, order: 2 }));
  return g;
}
function bookmarkSign(at) {
  const b = group(at);
  b.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300, order: 2 }));
  return b;
}
function diaryMesh(at, rot) {
  const d = group(at); d.rotation.set(...rot);
  d.add(world.box({ size: [1.0, 0.05, 0.7], at: [0, -0.03, 0], color: '#8a2f4a' }));
  d.add(sign(0.96, 0.66, (g, w, h) => {
    g.fillStyle = '#fbf3dc'; g.fillRect(0, 0, w, h); g.fillStyle = '#c9b9a0'; g.fillRect(w / 2 - 3, 0, 6, h);
    for (let i = 0; i < 7; i++) { g.fillStyle = '#d9cbb0'; g.fillRect(w * 0.55, h * (0.2 + i * 0.11), w * 0.4, 3); }
    txt(g, 'RESOLUTIONS', w * 0.25, h * 0.12, h * 0.07, '#8a2f4a');
    ['1. Gym roz', '2. Roz 1 reel', '3. Jaldi utho', '4. Kitaab padho'].forEach((s, i) => txt(g, s, w * 0.06, h * (0.3 + i * 0.15), h * 0.075, '#2c1821', { align: 'left', weight: 700 }));
    txt(g, '2026', w * 0.75, h * 0.12, h * 0.08, '#8a2f4a');
  }, { px: 500, at: [0, 0.001, 0], rot: [-Math.PI / 2, 0, 0] }));
  return d;
}

// ---------------------------------------------------------------- rooftop (night, NYE)
const FW = [34.89, 35.2, 35.51, 35.89, 36.14, 36.6, 37.05, 37.53, 38.0, 38.55, 39.2, 47.3, 48.6, 49.9, 51.44, 51.7, 51.93];
const FWC = ['#ff6ab8', '#ffd84a', '#7ee0ff', '#ff8a4d', '#b49cff', '#7effa8'];
function rooftop() {
  const set = new Set3D({
    background: '#0a0c2a', fog: { color: '#1a1b4a', density: 0.018 },
    grade: { vignette: 0.36, vignetteColor: '#05061a', saturation: 1.08 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#e6e8ff',
  });
  set.add(world.sky({ top: '#05071f', bottom: '#2a2a6c', clouds: 10, cloudColor: '#34346e' }));
  const fl = world.quad({ size: [16, 12], at: [0, 0, -1], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: (() => { const t = world.tileTexture({ base: '#5c6182', n: 4, jitter: 0.04, line: 5 }); t.repeat.set(6, 4.5); return t; })() }) });
  fl.receiveShadow = true; set.add(fl);
  // parapet walls
  set.add(world.box({ size: [16, 0.9, 0.3], at: [0, 0.45, -4.0], color: '#7b6f8f' }));
  set.add(world.box({ size: [0.3, 0.9, 8], at: [-5.5, 0.45, -0.5], color: '#7b6f8f' }));
  set.add(world.box({ size: [0.3, 0.9, 8], at: [5.5, 0.45, -0.5], color: '#7b6f8f' }));
  // skyline
  const r = (i) => { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); };
  for (let i = 0; i < 22; i++) {
    const w = 1.6 + r(i) * 2.2, h = 4 + r(i + 40) * 12, x = -20 + i * 1.9 + r(i + 7) * 0.8, z = -10 - r(i + 3) * 14;
    const win = world.drawnTexture(128, 256, (g, W, H) => {
      g.fillStyle = '#1c1d46'; g.fillRect(0, 0, W, H);
      for (let yy = 10; yy < H - 8; yy += 22) for (let xx = 10; xx < W - 10; xx += 24) { if (r(i * 97 + xx * 3 + yy) > 0.55) { g.fillStyle = r(xx + yy + i) > 0.5 ? '#ffd27a' : '#9fd8ff'; g.fillRect(xx, yy, 12, 12); } }
    });
    set.add(world.box({ size: [w, h, w], at: [x, h / 2 - 1, z], material: world.flat({ map: win }) , shadow: false }));
  }
  // moon
  set.add(ball(1.0, [-16, 22, -42], world.glow({ color: '#fffbe8', intensity: 1.3, fog: false })));
  // water tank, left back
  set.add(cyl(0.9, 0.9, 1.6, [-3.8, 1.9, -3.0], '#8a6a5a'));
  for (const [x, z] of [[-4.4, -3.5], [-3.2, -3.5], [-4.4, -2.5], [-3.2, -2.5]]) set.add(world.box({ size: [0.1, 1.1, 0.1], at: [x, 0.55, z], color: '#3b3045' }));
  // string lights across the back
  for (let i = 0; i < 26; i++) {
    const u = i / 25, x = -5.3 + u * 10.6, y = 2.7 - Math.sin(u * Math.PI) * 0.55;
    set.add(ball(0.05, [x, y, -3.8], world.glow({ color: ['#ffd27a', '#ff8ac6', '#7ee0ff'][i % 3], intensity: 2.2 })));
  }
  // countdown billboard on two legs, back right
  const CD = group([2.6, 2.75, -3.6]);
  CD.add(world.box({ size: [0.1, 2.8, 0.1], at: [-1.1, -1.35, -0.1], color: '#2c1821' }));
  CD.add(world.box({ size: [0.1, 2.8, 0.1], at: [1.1, -1.35, -0.1], color: '#2c1821' }));
  CD.add(world.box({ size: [2.7, 1.45, 0.12], at: [0, 0, -0.08], color: '#2c1821' }));
  CD.add(sign(2.55, 1.3, (g, w, h) => { g.fillStyle = '#120f22'; g.fillRect(0, 0, w, h); txt(g, '31 DEC', w / 2, h * 0.16, h * 0.13, '#cbbcff'); }, { px: 240 }));
  const digits = ['11:58', '11:59', '12:00'].map((s) => { const q = sign(2.4, 0.8, (g, w, h) => txt(g, s, w / 2, h / 2, h * 0.8, '#ffffff'), { px: 240, at: [0, -0.12, 0.01], glowI: 1.9, color: '#ff5a7a', order: 2 }); CD.add(q); return q; });
  const happy = sign(2.4, 0.3, (g, w, h) => txt(g, 'HAPPY 2027!', w / 2, h / 2, h * 0.8, '#ffffff'), { px: 240, at: [0, -0.5, 0.012], glowI: 1.8, color: '#ffd84a', order: 3 });
  CD.add(happy);
  set.add(CD);
  // big 2027 sign over the skyline
  const big = sign(4.6, 1.6, (g, w, h) => txt(g, '2027', w / 2, h / 2, h * 0.85, '#ffffff'), { px: 200, at: [-0.8, 4.9, -6.5], glowI: 2.3, color: '#ff6ab8', order: 1 });
  const bigOff = sign(4.6, 1.6, (g, w, h) => txt(g, '2027', w / 2, h / 2, h * 0.85, '#34264a', { stroke: '#1c1430', sw: 8 }), { px: 200, at: [-0.8, 4.9, -6.52] });
  set.add(bigOff); set.add(big);

  // tripod + phone (screen toward the creator, -Z)
  const tri = group([0, 0, 0]);
  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.015, 0.015, 1.3, [0.3 + Math.sin(a) * 0.2, 0.63, 0.8 + Math.cos(a) * 0.2], '#2c1821', 8); leg.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); tri.add(leg); }
  tri.add(cyl(0.02, 0.02, 0.2, [0.3, 1.32, 0.8], '#2c1821', 8));
  tri.add(world.box({ size: [0.3, 0.56, 0.03], at: [0.3, 1.52, 0.8], color: '#1c1a26' }));
  set.add(tri);
  const rec = ball(0.035, [0.4, 1.76, 0.82], world.glow({ color: '#ff3040', intensity: 2.4 })); set.add(rec);
  // little folding table with diary + phone (resolution beat)
  set.add(world.box({ size: [1.3, 0.05, 0.7], at: [-2.3, 0.75, -0.6], color: '#9b6b4a' }));
  for (const [x, z] of [[-2.85, -0.85], [-1.75, -0.85], [-2.85, -0.35], [-1.75, -0.35]]) set.add(world.box({ size: [0.05, 0.74, 0.05], at: [x, 0.37, z], color: '#3b3045' }));
  set.add(diaryMesh([-2.55, 0.81, -0.6], [0.5, 0.2, 0]));
  const diaryX = stampX(0.8, [-2.55, 1.35, -0.4], 0.2); set.add(diaryX);
  const posted = sign(0.7, 1.05, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#2c1821'; g.fill();
    rr(g, 16, 16, w - 32, h - 32, 18); g.fillStyle = '#7c5cff'; g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w * 0.4, h * 0.3); g.lineTo(w * 0.66, h * 0.4); g.lineTo(w * 0.4, h * 0.5); g.fill();
    rr(g, w * 0.14, h * 0.64, w * 0.72, h * 0.16, 16); g.fillStyle = '#2fd16f'; g.fill(); txt(g, 'POSTED ✓', w / 2, h * 0.72, h * 0.08, '#fff');
  }, { px: 300, at: [-1.3, 1.75, -0.5], rot: [0, 0.15, 0], order: 2 });
  set.add(posted);

  // talk bubbles and stopwatch near the creator (creator at about [-0.4, 0, -1.0])
  const qBub = bubbleSign('#ffffff', '2026 KAISA?', '#2c1821', [-0.85, 2.5, -1.1]);
  const sBub = bubbleSign('#2fd16f', 'SEEKHA ✓', '#ffffff', [0.25, 2.6, -1.1]);
  const cBub = bubbleSign('#ff4d5e', 'CHHOOTA ✗', '#ffffff', [-0.9, 2.0, -1.05]);
  [qBub, sBub, cBub].forEach((b) => set.add(b));
  qBub.material.color.set('#e2def0');
  const script = group([0.35, 2.0, -1.0]);
  script.add(sign(0.6, 0.78, (g, w, h) => { g.fillStyle = '#fdf7ec'; g.fillRect(0, 0, w, h); txt(g, 'SCRIPT', w / 2, h * 0.14, h * 0.1, '#2c1821'); for (let i = 0; i < 7; i++) { g.fillStyle = '#b9ad98'; g.fillRect(w * 0.12, h * (0.3 + i * 0.09), w * (0.5 + (i % 3) * 0.12), 6); } }, { px: 300, order: 2 }));
  script.add(stampX(0.62, [0, 0, 0.02]));
  set.add(script);
  const heart = sign(0.6, 0.55, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w / 2, h * 0.92); g.bezierCurveTo(-w * 0.15, h * 0.45, w * 0.2, -h * 0.15, w / 2, h * 0.25); g.bezierCurveTo(w * 0.8, -h * 0.15, w * 1.15, h * 0.45, w / 2, h * 0.92); g.fill(); }, { px: 300, at: [0.3, 2.05, -1.0], glowI: 1.7, color: '#ff4d6d', order: 2 });
  set.add(heart);
  const sw1 = stopwatch([0.45, 2.2, -1.0]); set.add(sw1);
  const live = sign(0.62, 0.95, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#2c1821'; g.fill();
    rr(g, 16, 16, w - 32, h - 32, 18); g.fillStyle = '#f08a3c'; g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w * 0.4, h * 0.36); g.lineTo(w * 0.66, h * 0.46); g.lineTo(w * 0.4, h * 0.56); g.fill();
    txt(g, 'REEL 1', w / 2, h * 0.76, h * 0.08, '#fff');
  }, { px: 300, at: [0.45, 2.35, -0.6], rot: [0, -0.15, 0], order: 2 });
  const liveTag = sign(0.36, 0.16, (g, w, h) => { rr(g, 2, 2, w - 4, h - 4, 12); g.fillStyle = '#ffffff'; g.fill(); txt(g, '● LIVE', w / 2, h / 2, h * 0.6, '#2c1821'); }, { px: 300, at: [0.45, 2.88, -0.58], rot: [0, -0.15, 0], glowI: 1.8, color: '#ff3040', order: 3 });
  set.add(live); set.add(liveTag);
  const bm = bookmarkSign([0.4, 2.35, -0.9]); set.add(bm);
  const warn = stampX(0.7, [-1.0, 2.45, -1.1]); set.add(warn);

  // fireworks: rocket trail + burst, all functions of t
  const rockets = FW.map((t0, i) => {
    const late = t0 > 47; const x = -5 + ((i * 3.7) % 10), y = late ? 6.2 + ((i * 1.3) % 2) : 12 + ((i * 1.3) % 4), z = late ? -7.2 : -9 - ((i * 2.1) % 4);
    const c = FWC[i % FWC.length];
    set.add(fx.burst({ at: [x, y, z], t0, count: 80, speed: 3.6, gravity: 1.2, life: 1.5, color: c, intensity: 3.2, cone: 1.0, dir: [0, 0.2, 0], mote: 0.24, seed: 40 + i }));
    const head = ball(0.08, [x, 0, z], world.glow({ color: c, intensity: 3, fog: false }));
    set.add(head); return { head, t0, x, y, z };
  });
  set.add(world.ambient({ sky: '#b9c0ff', ground: '#3a3570', intensity: 0.6 }));
  set.add(world.spot({ from: [2.6, 2.4, -3.2], to: [0, 0, -0.5], color: '#ff8aa0', intensity: 0.25, angle: 60, penumbra: 0.8 }));
  set.add(world.spot({ from: [-2, 4, 3], to: [-0.4, 0.8, -1], color: '#dfe3ff', intensity: 0.35, angle: 45, penumbra: 0.7 }));
  set.add(plant([-4.6, 0, 2.2], 1.2)); set.add(plant([4.4, 0, 2.4], 1.0));
  set.add(fx.dust({ center: [0, 2, -1], size: [6, 3, 4], count: 50, color: '#e6e8ff', mote: 0.025 }));

  set.onUpdate((t) => {
    const di = (t < 15.86) ? 0 : (t < 34.34) ? 1 : (t < 43.6) ? 2 : (t < 47.1) ? 1 : 2;
    digits.forEach((q, i) => { q.visible = i === di; });
    const blink = Math.floor(t * 2) % 2 === 0;
    digits[1].material.color.set('#ff5a7a').multiplyScalar(di === 1 && !blink ? 1.2 : 1.9);
    setS(happy, (t >= 34.34 && t < 43.6) || t >= 47.1 ? popS(t, t >= 47.1 ? 47.1 : 34.34) : 0);
    const on = t >= 51.44 && !(t >= 51.5 && t < 51.56);
    big.visible = on; bigOff.visible = !on;
    tri.visible = t >= 15.8 && t < 28.4;
    rec.visible = t > 18.9 && t < 28.4 && blink;
    setS(warn, popS(t, 3.86) * (t < 5.3 ? 1 : 0));
    setS(sw1, (t >= 20.33 && t < 21.4) ? popS(t, 20.33) : (t >= 44.26 && t < 47.1) ? popS(t, 44.26) : 0);
    sw1.rotation.z = Math.sin(t * 3) * 0.08;
    setS(qBub, popS(t, 21.82) * (t < 23.3 ? 1 : 0));
    setS(sBub, popS(t, 23.63) * (t < 25.9 ? 1 : 0));
    setS(cBub, popS(t, 24.68) * (t < 25.9 ? 1 : 0));
    setS(script, popS(t, 25.95) * (t < 27.22 ? 1 : 0));
    setS(heart, popS(t, 27.22) * (t < 28.4 ? 1 : 0));
    heart.scale.multiplyScalar(1 + 0.08 * Math.max(0, Math.sin(t * 9)));
    setS(live, t < 40 ? popS(t, 38.37) : 0); setS(liveTag, t < 40 ? popS(t, 38.55) : 0);
    live.position.y = 2.35 + bob(t, 0.03, 0.5);
    setS(diaryX, popS(t, 40.47) * (t < 43.7 ? 1 : 0));
    setS(posted, popS(t, 42.86) * (t < 43.7 ? 1 : 0)); posted.position.y = 1.75 + bob(t, 0.03, 0.5);
    setS(bm, popS(t, 47.94) * (t < 51.3 ? 1 : outS(t, 51.3))); bm.rotation.y = Math.sin(t * 1.4) * 0.35; bm.position.y = 2.35 + bob(t, 0.05, 0.5);
    [qBub, sBub, cBub].forEach((b, i) => { b.position.y += 0; });
    rockets.forEach(({ head, t0, x, y, z }) => {
      const u = (t - (t0 - 0.6)) / 0.6;
      head.visible = u >= 0 && u < 1;
      head.position.set(x + Math.sin(u * 3) * 0.1, 1 + (y - 1) * (1 - (1 - u) * (1 - u)), z);
    });
  });
  return set;
}

// ---------------------------------------------------------------- bedroom desk (diary)
function deskRoom() {
  const set = new Set3D({
    background: '#141a3a', fog: { color: '#232c5e', density: 0.02 },
    grade: { vignette: 0.38, vignetteColor: '#0a0d2a', saturation: 1.05, tint: '#eef0ff' },
    bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, charTint: '#e3e8ff',
  });
  set.add(world.room({
    w: 7, h: 4, d: 7,
    wall: { map: world.paintedTexture({ base: '#4a5aa0', count: 260, seed: 21 }), tile: 2.4 },
    floor: { map: world.plankTexture({ base: '#7a5640', planks: 4 }), tile: 2.2 },
    ceiling: { color: '#323d78' }, open: ['front'],
  }));
  const win = world.barredWindow({ w: 1.4, h: 1.0, bars: 1, cross: 1, frame: '#2c3566', bar: '#2c3566', glowColor: '#9fb6ff', intensity: 0.8, halo: 0.45 });
  win.position.set(-1.6, 2.4, -3.43); set.add(win);
  set.add(world.windowLight({ window: win, dir: [0.2, -0.55, 0.8], color: '#b9caff', intensity: 0.22 }));
  set.add(fx.lightShaft({ window: win, dir: [0.2, -0.55, 0.8], length: 5, color: '#c5d4ff', opacity: 0.14, spread: 1.3 }));
  // wall calendar: DEC 31
  set.add(sign(1.1, 1.3, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 16); g.fillStyle = '#fdf7ec'; g.fill(); g.fillStyle = '#e94b6a'; g.fillRect(4, 4, w - 8, h * 0.25); txt(g, 'DECEMBER', w / 2, h * 0.14, h * 0.1, '#fff'); txt(g, '31', w / 2, h * 0.6, h * 0.42, '#2c1821'); }, { px: 260, at: [1.4, 2.4, -3.44] }));
  // desk across the room, creator sits behind it
  set.add(world.box({ size: [2.4, 0.07, 1.0], at: [0, 0.78, 0.0], color: '#9b6b4a' }));
  set.add(world.box({ size: [2.4, 0.72, 0.05], at: [0, 0.4, 0.48], color: '#7a5440' }));
  for (const x of [-1.15, 1.15]) set.add(world.box({ size: [0.07, 0.76, 0.95], at: [x, 0.38, 0], color: '#6b4a38' }));
  set.add(world.box({ size: [0.5, 0.06, 0.5], at: [0, 0.42, -0.75], color: '#3b3f63' }));
  set.add(world.box({ size: [0.5, 0.7, 0.06], at: [0, 0.8, -1.02], color: '#3b3f63' }));
  set.add(diaryMesh([0.0, 0.84, 0.15], [0.35, 0, 0]));
  // lamp
  set.add(cyl(0.12, 0.14, 0.04, [0.95, 0.83, -0.2], '#2c1821'));
  set.add(cyl(0.02, 0.02, 0.5, [0.95, 1.08, -0.2], '#2c1821'));
  set.add(cyl(0.06, 0.2, 0.2, [0.85, 1.35, -0.1], '#f2b33d'));
  set.add(ball(0.07, [0.85, 1.26, -0.1], world.glow({ color: '#ffd38a', intensity: 2.4 })));
  set.add(world.spot({ from: [0.85, 1.3, -0.1], to: [0, 0.8, 0.2], color: '#ffc070', intensity: 0.5, angle: 60, penumbra: 0.7 }));
  set.add(fx.lightCone({ at: [0.85, 1.25, -0.1], length: 0.5, radius: 0.5, color: '#ffcf7a', opacity: 0.3 }));
  // floating cards
  const notes = sign(0.6, 0.95, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#2c1821'; g.fill(); rr(g, 16, 16, w - 32, h - 32, 18); g.fillStyle = '#fff8d6'; g.fill(); txt(g, 'NOTES', w / 2, h * 0.14, h * 0.07, '#c98a00'); ['New year', 'resolutions:', '• reels!', '• gym'].forEach((s, i) => txt(g, s, w * 0.14, h * (0.3 + i * 0.12), h * 0.06, '#2c1821', { align: 'left', weight: 700 })); }, { px: 300, at: [-0.62, 2.05, -0.3], rot: [0, 0.2, 0], order: 2 });
  const story = sign(0.7, 0.7, (g, w, h) => { g.lineWidth = w * 0.07; const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ffd84a'); gr.addColorStop(0.5, '#ff4d8d'); gr.addColorStop(1, '#7c5cff'); g.strokeStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w * 0.4, 0, 7); g.stroke(); g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.32, 0, 7); g.fill(); txt(g, 'STORY', w / 2, h / 2, h * 0.12, '#2c1821'); }, { px: 300, at: [0.8, 2.1, -0.3], rot: [0, -0.2, 0], order: 2 });
  const zero = group([0.9, 1.07, 0.35]); zero.rotation.y = -0.25;
  zero.add(sign(1.1, 0.5, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 16); g.fillStyle = '#2c1821'; g.fill(); txt(g, 'POSTED:', w * 0.4, h / 2, h * 0.3, '#ffffff'); txt(g, '0', w * 0.84, h / 2, h * 0.55, '#ff4d4d'); }, { px: 300, order: 2 }));
  set.add(notes); set.add(story); set.add(zero);
  set.add(fx.burst({ at: [0.9, 0.86, 0.4], t0: 12.76, count: 30, speed: 2.0, gravity: 6, life: 0.6, color: '#e8d6c0', dir: [0, 0.5, 1], cone: 1.1, mote: 0.04 }));
  set.add(plant([-2.8, 0, 2.0], 1.2)); set.add(plant([2.6, 0, 2.2], 0.9));
  set.add(world.ambient({ sky: '#b9c6ff', ground: '#3a3f7a', intensity: 0.55 }));
  set.add(fx.dust({ center: [-0.6, 1.8, -1.0], size: [3.5, 2.8, 3.5], count: 50, color: '#dfe6ff', mote: 0.026 }));
  set.onUpdate((t) => {
    setS(notes, popS(t, 8.57)); notes.position.y = 2.05 + bob(t, 0.03, 0.5);
    setS(story, popS(t, 10.6)); story.rotation.z = t * 0.6;
    const tl = 12.76, td = 0.2;
    zero.visible = t >= tl - td;
    zero.position.y = t < tl ? 1.07 + 1.6 * (1 - Math.pow((t - (tl - td)) / td, 2)) : 1.07;
    const sq = (t - tl) * F; zero.scale.set(1, sq >= 0 && sq < 1 ? 0.8 : sq >= 1 && sq < 2 ? 1.08 : 1, 1);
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
  const screens = [
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'RAW CLIP', w / 2, h * 0.4, h * 0.06, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#cbbcff'); },
    (g, w, h) => { header(g, w, h); rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.14, 20); g.fillStyle = '#2b2160'; g.fill(); txt(g, 'RAW CLIP  ✓', w / 2, h * 0.32, h * 0.05, '#7ee0a0'); txt(g, '30 SEC · 2026', w / 2, h * 0.5, h * 0.04, '#ffffff'); },
    (g, w, h) => { header(g, w, h); txt(g, 'AUTO CUT', w / 2, h * 0.3, h * 0.07, '#ffffff'); txt(g, '✂', w / 2, h * 0.45, h * 0.12, '#ff8ac6'); rr(g, w * 0.1, h * 0.62, w * 0.8, h * 0.04, 12); g.fillStyle = '#2b2160'; g.fill(); rr(g, w * 0.1, h * 0.62, w * 0.6, h * 0.04, 12); g.fillStyle = '#2fd16f'; g.fill(); },
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#1a1b4a'); gr.addColorStop(1, '#ff6ab8'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.38, w * 0.16, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); g.fillStyle = '#f08a3c'; rr(g, w * 0.3, h * 0.48, w * 0.4, h * 0.3, 60); g.fill(); g.stroke(); },
  ].map((d) => { const q = sign(1.92, 3.95, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  const pills = ['Captions', 'lag', 'jaate hain'].map((s, i) => {
    const q = sign(1.5, 0.34, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2); g.fillStyle = '#2c1821'; g.fill(); txt(g, s, w / 2, h / 2, h * 0.55, i === 1 ? '#ffd84a' : '#ffffff'); }, { px: 260, at: [0, 0.45 - i * 0.42, 0.12], order: 2 });
    PH.add(q); return q;
  });
  set.add(PH);
  set.add(fx.burst({ at: [0, 1.8, -1.3], t0: 33.56, count: 60, speed: 2.8, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));
  const TL = group([0, 1.05, -0.45]);
  TL.add(world.box({ size: [3.6, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => { const g2 = new THREE.Group(); g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.42, '#ffffff'); }, { px: 300, at: [0, 0, 0.04], order: 2 })); TL.add(g2); return g2; };
  const greens = [seg(0.75, '#2fd16f', 'CLIP'), seg(0.75, '#2fd16f', 'CLIP'), seg(0.75, '#2fd16f', 'CLIP')];
  const reds = [seg(0.38, '#ff4d5e', 'UMM'), seg(0.38, '#ff4d5e', 'AAH'), seg(0.52, '#ff4d5e', 'PAUSE')];
  const before = { g: [-1.36, -0.22, 1.0], r: [-0.79, 0.35, 1.6] }, after = { g: [-0.78, 0.0, 0.78] };
  set.add(TL);
  reds.forEach((_, i) => set.add(fx.burst({ at: [before.r[i], 1.05, -0.35], t0: 31.44 + i * 0.07, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));
  const clip = sign(0.7, 0.55, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 18); g.fillStyle = '#2c1821'; g.fill(); rr(g, 14, 14, w - 28, h - 28, 12); g.fillStyle = '#7ee0ff'; g.fill(); txt(g, 'RAW CLIP', w / 2, h / 2, h * 0.2, '#2c1821'); }, { px: 300, order: 2 });
  set.add(clip);
  const toks = [[-2.0, 2.9, 1.6, '#7c5cff'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#3fa8a0'], [1.6, 0.5, 2.4, '#e94b6a']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));
  set.onUpdate((t) => {
    const si = t < 29.6 ? 0 : t < 30.98 ? 1 : t < 32.65 ? 2 : 3;
    screens.forEach((q, i) => { q.visible = i === si; });
    pills.forEach((q, i) => setS(q, popS(t, [32.65, 33.09, 33.26][i])));
    const k = easeOut((t - 31.48) / 0.45);
    greens.forEach((g2, i) => { g2.position.x = before.g[i] + (after.g[i] - before.g[i]) * k; });
    reds.forEach((g2, i) => {
      g2.position.x = before.r[i];
      const hit = 30.98 + i * 0.12;
      setS(g2, outS(t, 31.44 + i * 0.07) * (t >= hit && (t - hit) * F < 3 ? 1.15 : 1));
      g2.position.y = t >= hit && t < 31.44 ? Math.sin(t * 40 + i) * 0.015 : 0;
    });
    const t0 = 29.1, u = clamp01((t - t0) / 0.5), e = u * u;
    clip.visible = t >= 28.4 && t < 29.6;
    clip.position.set(-3.0 + 3.0 * e, 3.4 - 0.8 * e + Math.sin(u * Math.PI) * 0.4, 1.0 - 2.4 * e);
    clip.scale.setScalar(1 - 0.5 * e); clip.rotation.z = (1 - u) * 0.5 + bob(t, 0.05, 1.2);
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; });
  });
  return set;
}

// ---------------------------------------------------------------- the video
// creator talking to the phone (21.4 - 28.3)
const talkQ = [[21.43, 22.9], [23.3, 25.75], [25.95, 28.3]];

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
  sets: { roof: rooftop, desk: deskRoom, app: appSpace },

  shots: [
    { // 0.0 Ikattis December ki raat, baarah baje se pehle yeh galti mat karna.
      id: 'open', set: 'roof', start: 0,
      camera: [
        orbit({ t: 0, target: [2.6, 2.65, -3.6], dist: 2.4, yaw: -6, pitch: -3, fov: 56, push: 0.06, arc: 2 }),
        orbit({ t: 2.55, frames: 16, target: [-0.2, 1.6, -1.6], dist: 5.0, yaw: 14, pitch: 6, fov: 58, push: 0.04, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [-0.4, 0, -1.0], face: 10,
          track: [
            { t: 0, pose: ['crossed', { headTurn: 25 }], expr: 'neutral' },
            { t: 2.6, pose: 'hips', expr: 'smug' },
            { t: 3.86, pose: ['point', { headTurn: 0 }], expr: 'angry' },
            { t: 4.6, pose: 'pointFwd', expr: 'skeptical' },
          ],
        },
      },
    },
    { // 5.4 Har saal hum resolution likhte hain. Diary mein, notes mein, kabhi kabhi story pe bhi.
      id: 'diary', set: 'desk', start: 5.45, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 5.3, target: [0, 1.15, -0.2], dist: 3.1, yaw: 10, pitch: 14, fov: 58, push: 0.045, arc: -1.8 }),
        orbit({ t: 7.75, frames: 12, target: [0.0, 0.95, 0.15], dist: 1.7, yaw: -4, pitch: 38, push: 0.04, arc: 1.5 }),
        orbit({ t: 8.45, frames: 12, target: [0, 1.4, -0.4], dist: 3.4, yaw: -8, pitch: 6, push: 0.045, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [0, 0, -0.75], face: 0,
          track: [
            { t: 5.2, pose: ['sit', { headNod: 14 }], expr: 'happy' },
            { t: 6.21, pose: ['sit', { headNod: 18, armR: [30, 60, 40, 80] }], expr: 'excited' },
            { t: 8.57, pose: ['sit', { armR: [140, 20, 160, 10] }], expr: 'happy' },
            { t: 10.6, pose: ['sit', { armL: [140, 20, 160, 10], armR: [140, 20, 160, 10] }], expr: 'excited' },
          ],
        },
      },
    },
    { // 11.6 Aur post? Kabhi nahi.
      id: 'never', set: 'desk', start: 11.6, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 11.45, target: [0, 1.25, -0.1], dist: 2.6, yaw: -14, pitch: 6, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 12.6, frames: 10, target: [0.6, 1.2, 0.0], dist: 3.1, yaw: 4, pitch: 8, push: 0.05, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [0, 0, -0.75], face: 0,
          track: [
            { t: 11.45, pose: ['sit', { headTilt: 10 }], expr: 'skeptical' },
            { t: 12.76, pose: ['sit', { headNod: -8 }], expr: 'surprised' },
            { t: 13.14, pose: 'sitSlump', expr: 'sad' },
          ],
        },
      },
    },
    { // 13.6 Is baar kuch alag karo.
      id: 'alag', set: 'roof', start: 13.62, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 13.45, target: [-0.3, 1.5, -1.2], dist: 4.6, yaw: -22, pitch: 4, fov: 58, push: 0.05, arc: 2.4 }),
      ],
      actors: {
        creator: {
          at: [-0.4, 0, -1.0], face: 10,
          track: [
            { t: 13.4, pose: 'stand', expr: 'neutral' },
            { t: 13.96, pose: 'pointUp', expr: 'smug' },
            { t: 14.83, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 15.8 Gyarah baj ke unsath minute pe phone tripod pe lagao.
      id: 'tripod', set: 'roof', start: 15.8, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 15.65, target: [2.6, 2.6, -3.6], dist: 2.6, yaw: 4, pitch: -2, fov: 56, push: 0.05, arc: -2 }),
        orbit({ t: 17.7, frames: 14, target: [0.0, 1.25, 0.0], dist: 3.6, yaw: 58, pitch: 8, fov: 58, push: 0.04, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [-0.1, 0, 0.0], face: 60,
          track: [
            { t: 15.6, pose: ['holdLow', { headTurn: -20 }], expr: 'neutral', hold: { R: 'phone' } },
            { t: 18.12, pose: 'holdOut', expr: 'happy' },
            { t: 18.96, pose: 'hips', expr: 'happy', hold: {} },
          ],
        },
      },
    },
    { // 19.3 Aur sirf tees second bolo.
      id: 'tees', set: 'roof', start: 19.32, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 19.15, target: [0.0, 1.6, -1.0], dist: 3.4, yaw: -28, pitch: 4, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 20.2, frames: 10, target: [0.0, 1.85, -1.0], dist: 2.9, yaw: -18, pitch: 2, push: 0.05, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.4, 0, -1.0], face: 10,
          track: [
            { t: 19.1, pose: 'stand', expr: 'happy' },
            { t: 19.68, pose: 'pointUp', expr: 'smug' },
            { t: 20.33, pose: ['mirror', 'holdOut'], expr: 'excited' },
          ],
        },
      },
    },
    { // 21.4 Yeh saal kaisa gaya. Kya seekha, kya chhoot gaya. Script mat likhna, dil se bolna.
      id: 'talk', set: 'roof', start: 21.4, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 21.25, target: [-0.4, 1.75, -1.0], dist: 3.2, yaw: -26, pitch: 3, fov: 58, push: 0.035, arc: 2.2 }),
        orbit({ t: 23.5, frames: 10, target: [-0.35, 1.95, -1.0], dist: 3.5, yaw: -12, pitch: 2, push: 0.04, arc: -1.6 }),
        orbit({ t: 25.85, frames: 12, target: [0.0, 1.8, -1.0], dist: 2.9, yaw: -24, pitch: 2, push: 0.04, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [-0.4, 0, -1.0], face: 10,
          track: [
            { t: 21.2, pose: 'shrug', expr: 'neutral' },
            { t: 21.82, pose: 'think', expr: 'skeptical' },
            { t: 23.63, pose: 'cheer', expr: 'happy' },
            { t: 24.68, pose: 'facepalm', expr: 'sad' },
            { t: 25.95, pose: ['point', { headTurn: 25 }], expr: 'angry' },
            { t: 27.22, pose: ['holdUp', { armL: [-30, 40, -60, 20] }], expr: 'happy' },
          ],
          talk: talkQ,
        },
      },
    },
    { // 28.3 Phir woh raw clip ShifuCut pe daalo.
      id: 'import', set: 'app', start: 28.35, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 28.2, target: [0.3, 2.1, -1.2], dist: 5.4, yaw: 12, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 30.85, frames: 12, target: [0, 1.15, -0.5], dist: 3.0, yaw: 8, pitch: 10, push: 0.04, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [1.4, 0, -0.3], face: -35,
          track: [
            { t: 28.2, pose: 'stand', expr: 'happy' },
            { t: 28.86, pose: ['point', { headTurn: -25 }], expr: 'excited' },
            { t: 30.16, pose: 'cheer' },
            { t: 31.44, pose: 'hips', expr: 'smug' },
          ],
        },
      },
    },
    { // 32.5 captions lag jaate hain.
      id: 'caps', set: 'app', start: 32.5, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 32.35, target: [0, 2.35, -1.5], dist: 3.9, yaw: 8, pitch: 0, fov: 58, push: 0.07, arc: -1.8 })],
      actors: { creator: { at: [1.45, 0, -0.6], face: -30, track: [{ t: 32.35, pose: ['pointUp', { headTurn: -30 }], expr: 'happy' }, { t: 33.26, pose: 'cheer', expr: 'excited' }] } },
    },
    { // 33.8 Aur jab aasmaan mein pataakhe phoot rahe honge... tumhari saal ki pehli reel live hogi.
      id: 'fireworks', set: 'roof', start: 33.82, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 33.65, target: [-0.4, 3.6, -2.5], dist: 6.2, yaw: -8, pitch: -16, fov: 62, push: 0.04, arc: 2 }),
        orbit({ t: 36.8, frames: 14, target: [0.0, 1.9, -0.9], dist: 3.6, yaw: 18, pitch: 2, fov: 58, push: 0.045, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [-0.4, 0, -1.0], face: 10,
          track: [
            { t: 33.6, pose: ['stand', { headNod: -14 }], expr: 'surprised' },
            { t: 34.89, pose: ['armsUp', { headNod: -14 }], expr: 'excited' },
            { t: 35.51, pose: ['cheer', { headNod: -14 }] },
            { t: 36.84, pose: 'holdUp', expr: 'happy', hold: { R: 'phone' } },
            { t: 38.55, pose: 'cheer', expr: 'excited', hold: {} },
          ],
        },
      },
    },
    { // 39.8 Resolution likhne se achha, resolution bolke post karna.
      id: 'better', set: 'roof', start: 39.8, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 39.65, target: [-2.0, 1.35, -0.6], dist: 3.0, yaw: 18, pitch: 12, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 42.4, frames: 12, target: [-1.5, 1.6, -0.6], dist: 3.2, yaw: -6, pitch: 4, push: 0.045, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [-0.7, 0, -0.9], face: -30,
          track: [
            { t: 39.6, pose: ['point', { headTurn: -20 }], expr: 'skeptical' },
            { t: 40.47, pose: 'crossed', expr: 'angry' },
            { t: 41.89, pose: ['mirror', 'pointUp'], expr: 'happy' },
            { t: 42.86, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 43.6 Bas tees second, baarah baje se pehle.
      id: 'bas', set: 'roof', start: 43.62, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 43.45, target: [0.3, 2.0, -1.6], dist: 4.6, yaw: -10, pitch: 2, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 44.85, frames: 14, target: [2.6, 2.6, -3.6], dist: 3.0, yaw: -4, pitch: -2, push: 0.05, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [-0.4, 0, -1.0], face: 10,
          track: [
            { t: 43.4, pose: 'pointUp', expr: 'smug' },
            { t: 44.9, pose: ['point', { headTurn: 30 }], expr: 'happy' },
          ],
        },
      },
    },
    { // 47.1 Yeh video save kar lo ... comment mein 2027 likho.
      id: 'cta', set: 'roof', start: 47.1, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 46.95, target: [-0.2, 1.8, -1.1], dist: 4.2, yaw: 10, pitch: 2, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 51.1, frames: 10, target: [-0.5, 2.8, -2.6], dist: 6.2, yaw: 4, pitch: -6, push: 0.05, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.4, 0, -1.0], face: 10,
          track: [
            { t: 46.9, pose: 'pointFwd', expr: 'happy' },
            { t: 47.94, pose: ['mirror', 'pointUp'], expr: 'excited' },
            { t: 49.2, pose: 'pointFwd', expr: 'smug' },
            { t: 50.95, pose: ['pointUp', { headTurn: -10 }], expr: 'excited' },
            { t: 51.44, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
  ],

  fx: [
    fx.flash({ t: 34.89, frames: 4, strength: 0.25, bloom: 0.5, color: '#ffd0ec' }),
    fx.flash({ t: 51.44, frames: 4, strength: 0.4, bloom: 0.6, color: '#ffd0ec' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 43.6, gainDb: -6 }, { t: 51.4, gainDb: 0 }] },
    sfx: [
      { t: 0.05, file: 'audio/click.wav', peakDb: -24 },
      { t: 3.86, file: 'audio/punch.wav', peakDb: -16 },
      { t: 5.3, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: 8.57, file: 'audio/pop.wav', peakDb: -22 },
      { t: 10.6, file: 'audio/pop.wav', peakDb: -22 },
      { t: 12.76, file: 'audio/thud.wav', peakDb: -12 },
      { t: 13.2, file: 'audio/fail.wav', peakDb: -22 },
      { t: 13.96, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 15.86, file: 'audio/click.wav', peakDb: -21 },
      { t: 18.45, file: 'audio/shutter.wav', peakDb: -22 },
      { t: 20.33, file: 'audio/pop.wav', peakDb: -21 },
      { t: 21.82, file: 'audio/bubble.wav', peakDb: -22 },
      { t: 23.63, file: 'audio/ding.wav', peakDb: -22 },
      { t: 24.68, file: 'audio/bubble.wav', peakDb: -22 },
      { t: 25.95, file: 'audio/punch.wav', peakDb: -18 },
      { t: 27.22, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 28.2, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 29.55, file: 'audio/pop.wav', peakDb: -22 },
      { t: 31.44, file: 'audio/snip.wav', peakDb: -18 },
      { t: 31.5, file: 'audio/poof.wav', peakDb: -21 },
      { t: 33.56, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 34.89, file: 'audio/boom.wav', peakDb: -13 },
      { t: 35.51, file: 'audio/thud.wav', peakDb: -20 },
      { t: 36.14, file: 'audio/thud.wav', peakDb: -21 },
      { t: 38.55, file: 'audio/ding.wav', peakDb: -18 },
      { t: 40.47, file: 'audio/punch.wav', peakDb: -16 },
      { t: 42.86, file: 'audio/ding.wav', peakDb: -20 },
      { t: 44.26, file: 'audio/click.wav', peakDb: -22 },
      { t: 47.94, file: 'audio/pop.wav', peakDb: -21 },
      { t: 51.44, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
