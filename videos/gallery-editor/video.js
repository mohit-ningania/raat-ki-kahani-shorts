// #15 "Phone ka default editor" (Galti mat karna). Voiceover: ElevenLabs Rudra, 46.4 s.
import { defineVideo, Set3D, world, fx, orbit, THREE } from 'acs';

// ---------------------------------------------------------------- word times (from words.json)
const T = {
  ghante1: 1.59, mat: 1.94,
  record: 3.44, khola: 4.92, cut1: 5.83, zoom: 6.52, galat: 7.39, cut2: 8.05, undo: 8.62, phirse: 9.28,
  ghanta: 10.3, aadhi: 12.06,
  captions: 13.69, shuru: 15.05,
  ghante2: 16.68, reel: 17.4, hai: 18.38,
  feel: 19.32, flat: 20.71, kyunki: 21.51, energy: 22.09, gayi: 23.37,
  shifu: 25.06, upload: 26.63, caption: 27.53, chuno: 28.15, hogaya: 28.84,
  cuts: 29.6, caps: 30.46, umm: 31.44, gayab: 32.0,
  ghante3: 33.5, teen: 35.48, reels: 35.7,
  timeline: 37.75, nahi: 38.96, bolna: 39.67,
  save: 42.17, kw: 45.2,
};

// ---------------------------------------------------------------- pure helpers (functions of t)
const F = 30;
const popS = (t, t0) => { if (t < t0) return 0; const u = (t - t0) * F; return u < 1 ? 0.55 : u < 2 ? 1.18 : u < 3 ? 0.96 : 1; };
const outS = (t, t1) => { if (t < t1) return 1; const u = (t - t1) * F; return u < 1 ? 1.2 : u < 2 ? 0.45 : 0; };
const bob = (t, a = 0.03, f = 0.6, ph = 0) => Math.sin((t * f + ph) * Math.PI * 2) * a;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const setS = (o, s) => { o.scale.setScalar(Math.max(1e-4, s)); o.visible = s > 0.001; };
const win = (t, a, b) => popS(t, a) * outS(t, b);

// ---------------------------------------------------------------- canvas drawing helpers (page only)
const FONT = 'Arial, Helvetica, sans-serif';
const INK = '#2c1821';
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
function stampX(size, at, order = 3) {
  return sign(size, size, (g, w, h) => {
    g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w * 0.2;
    g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke();
    g.strokeStyle = '#ff3b3b'; g.lineWidth = w * 0.13; g.stroke();
  }, { px: 200, at, order });
}
// rounded pill label
function pill(w, h, label, fill, ink = '#ffffff', at = [0, 0, 0], order = 2) {
  return sign(w, h, (g, W, H) => { rr(g, 4, 4, W - 8, H - 8, H / 2 - 4); g.fillStyle = INK; g.fill(); rr(g, 12, 12, W - 24, H - 24, H / 2 - 12); g.fillStyle = fill; g.fill(); txt(g, label, W / 2, H / 2 + 2, H * 0.42, ink); }, { px: 260, at, order });
}
// speech/thought bubble
function bubble(w, h, label, fill = '#fdf7ec', ink = INK, at = [0, 0, 0], order = 2) {
  return sign(w, h, (g, W, H) => {
    g.fillStyle = INK; rr(g, 6, 6, W - 12, H * 0.75, 40); g.fill(); g.beginPath(); g.moveTo(W * 0.3, H * 0.7); g.lineTo(W * 0.22, H * 0.97); g.lineTo(W * 0.48, H * 0.75); g.fill();
    g.fillStyle = fill; rr(g, 16, 16, W - 32, H * 0.75 - 20, 32); g.fill(); txt(g, label, W / 2, H * 0.41, H * 0.22, ink);
  }, { px: 300, at, order });
}
// a phone-shaped reel card
function reelCard(n, color) {
  return sign(0.62, 1.05, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 26); g.fillStyle = INK; g.fill();
    rr(g, 16, 16, w - 32, h - 32, 18); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, color); gr.addColorStop(1, '#1a1030'); g.fillStyle = gr; g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.4, h * 0.36); g.lineTo(w * 0.66, h * 0.47); g.lineTo(w * 0.4, h * 0.58); g.closePath(); g.fill();
    txt(g, `REEL ${n}`, w / 2, h * 0.78, h * 0.09, '#ffffff');
  }, { px: 240, order: 2 });
}

// ---------------------------------------------------------------- gallery editor screen states (2.8 x 1.75)
const SW = 2.8, SH = 1.75;
function edFrame(g, w, h, title) {
  g.fillStyle = '#14141c'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#2a2a36'; g.fillRect(0, 0, w, h * 0.12); txt(g, title, w * 0.03, h * 0.06, h * 0.07, '#cfd3e0', { align: 'left' });
}
function preview(g, w, h, dull = false) {
  g.fillStyle = dull ? '#4a4d57' : '#3b5f8a'; g.fillRect(w * 0.3, h * 0.15, w * 0.4, h * 0.45);
  g.fillStyle = dull ? '#8a8d96' : '#f08a3c'; g.beginPath(); g.ellipse(w / 2, h * 0.6, w * 0.07, h * 0.12, 0, Math.PI, 0); g.fill();
  g.fillStyle = dull ? '#b0b2b8' : '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.36, h * 0.085, 0, 7); g.fill();
  g.fillStyle = INK; g.fillRect(w * 0.48, h * 0.34, 6, 6); g.fillRect(w * 0.515, h * 0.34, 6, 6);
  g.lineWidth = 4; g.strokeStyle = INK; g.beginPath(); if (dull) { g.moveTo(w * 0.48, h * 0.4); g.lineTo(w * 0.52, h * 0.4); } else g.arc(w / 2, h * 0.38, h * 0.03, 0.2, Math.PI - 0.2); g.stroke();
}
function track(g, w, h, segs, y = 0.72, hh = 0.13) {
  // segs: [x0, x1, color] in 0..1 of the track width
  g.fillStyle = '#22222c'; g.fillRect(w * 0.04, h * y, w * 0.92, h * hh);
  segs.forEach(([a, b, c]) => { rr(g, w * (0.04 + a * 0.92) + 2, h * y + 3, w * (b - a) * 0.92 - 4, h * hh - 6, 8); g.fillStyle = c; g.fill(); });
}
const ED = [
  // 0 gallery grid
  (g, w, h) => { edFrame(g, w, h, 'GALLERY'); const cs = ['#3b5f8a', '#7c5cff', '#2fb8a8', '#f08a3c', '#e94b6a', '#f2b33d', '#3fa8e0', '#2fd16f']; for (let i = 0; i < 8; i++) { const x = w * (0.05 + (i % 4) * 0.23), y = h * (0.18 + Math.floor(i / 4) * 0.4); g.fillStyle = cs[i]; rr(g, x, y, w * 0.2, h * 0.34, 10); g.fill(); } },
  // 1 recording
  (g, w, h) => { edFrame(g, w, h, 'CAMERA'); preview(g, w, h); g.fillStyle = '#ff3040'; g.beginPath(); g.arc(w * 0.5, h * 0.82, h * 0.07, 0, 7); g.fill(); txt(g, '● REC', w * 0.86, h * 0.06, h * 0.07, '#ff5060'); },
  // 2 editor open: one long clip
  (g, w, h) => { edFrame(g, w, h, 'EDITOR'); preview(g, w, h); track(g, w, h, [[0, 1, '#3fa8e0']]); g.fillStyle = '#ffffff'; g.fillRect(w * 0.3, h * 0.68, 4, h * 0.22); },
  // 3 first cut
  (g, w, h) => { edFrame(g, w, h, 'EDITOR'); preview(g, w, h); track(g, w, h, [[0, 0.5, '#3fa8e0'], [0.5, 1, '#3fa8e0']]); g.fillStyle = '#ffd84a'; g.fillRect(w * 0.5, h * 0.66, 5, h * 0.24); },
  // 4 zoomed: big waveform
  (g, w, h) => { edFrame(g, w, h, 'EDITOR  ·  ZOOM 400%'); g.fillStyle = '#22222c'; g.fillRect(w * 0.04, h * 0.2, w * 0.92, h * 0.7); g.fillStyle = '#3fa8e0'; for (let i = 0; i < 46; i++) { const a = Math.abs(Math.sin(i * 1.7) * 0.8 + Math.sin(i * 0.37) * 0.2); g.fillRect(w * (0.06 + i * 0.019), h * (0.55 - a * 0.3), w * 0.012, h * a * 0.6); } g.fillStyle = '#ffffff'; g.fillRect(w * 0.46, h * 0.18, 4, h * 0.74); },
  // 5 wrong cut (red)
  (g, w, h) => { edFrame(g, w, h, 'EDITOR'); preview(g, w, h); track(g, w, h, [[0, 0.33, '#3fa8e0'], [0.33, 0.5, '#ff4d5e'], [0.5, 1, '#3fa8e0']]); g.fillStyle = '#ff4d5e'; g.fillRect(w * 0.345, h * 0.64, 6, h * 0.26); },
  // 6 undo
  (g, w, h) => { edFrame(g, w, h, 'EDITOR'); preview(g, w, h); track(g, w, h, [[0, 0.5, '#3fa8e0'], [0.5, 1, '#3fa8e0']]); txt(g, '↶ UNDO', w * 0.82, h * 0.36, h * 0.1, '#ffd84a'); },
  // 7 lots of tiny cuts, 1 hour gone, half done
  (g, w, h) => { edFrame(g, w, h, 'EDITOR  ·  1:00:00'); preview(g, w, h); const s = []; for (let i = 0; i < 9; i++) s.push([i / 18, i / 18 + 0.05, i % 3 ? '#3fa8e0' : '#ff4d5e']); track(g, w, h, s); g.fillStyle = '#3a3a48'; g.fillRect(w * 0.54, h * 0.72, w * 0.42, h * 0.13); txt(g, '50%', w * 0.75, h * 0.785, h * 0.08, '#9aa0b4'); },
  // 8 captions track empty
  (g, w, h) => { edFrame(g, w, h, 'EDITOR  ·  1:20:00'); preview(g, w, h); const s = []; for (let i = 0; i < 16; i++) s.push([i / 17, i / 17 + 0.05, '#3fa8e0']); track(g, w, h, s, 0.64, 0.12); g.setLineDash([12, 10]); g.lineWidth = 4; g.strokeStyle = '#9aa0b4'; g.strokeRect(w * 0.04, h * 0.8, w * 0.92, h * 0.11); g.setLineDash([]); txt(g, 'CAPTIONS: 0', w / 2, h * 0.855, h * 0.07, '#9aa0b4'); },
  // 9 2 hours, reel ready but dull
  (g, w, h) => { edFrame(g, w, h, 'EXPORT  ·  2:00:00'); preview(g, w, h, true); g.fillStyle = '#3a3a48'; g.fillRect(w * 0.2, h * 0.72, w * 0.6, h * 0.1); g.fillStyle = '#8a8d96'; g.fillRect(w * 0.2, h * 0.72, w * 0.6, h * 0.1); txt(g, 'REEL READY', w / 2, h * 0.77, h * 0.07, '#ffffff'); },
  // 10 timeline ate the energy: cluttered
  (g, w, h) => { edFrame(g, w, h, 'EDITOR  ·  2:00:00'); preview(g, w, h, true); for (let r = 0; r < 3; r++) { const s = []; for (let i = 0; i < 22; i++) s.push([i / 22, i / 22 + 0.035, ['#3fa8e0', '#ff4d5e', '#f2b33d'][(i + r) % 3]]); track(g, w, h, s, 0.64 + r * 0.1, 0.08); } },
  // 11 later: ShifuCut done
  (g, w, h) => { g.fillStyle = '#0f0b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c5cff'; g.fillRect(0, 0, w, h * 0.12); txt(g, 'ShifuCut', w * 0.03, h * 0.06, h * 0.07, '#ffffff', { align: 'left' }); preview(g, w, h); txt(g, '✓ REEL READY', w / 2, h * 0.8, h * 0.11, '#2fd16f'); },
];
const edState = (t) => (t < T.record - 0.2 ? 0 : t < T.khola ? 1 : t < T.cut1 ? 2 : t < T.zoom ? 3 : t < T.galat ? 4 : t < T.undo ? 5 : t < T.phirse ? 6 : t < T.captions ? 7 : t < T.ghante2 - 0.3 ? 8 : t < T.feel - 0.3 ? 9 : t < 30 ? 10 : 11);

// ---------------------------------------------------------------- the night room with the desk, the editor screen and the hourglass
function room() {
  const set = new Set3D({
    background: '#141028', fog: { color: '#1d1838', density: 0.02 },
    grade: { vignette: 0.34, vignetteColor: '#07051a', saturation: 1.05 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#eae6ff',
  });
  set.add(world.room({
    w: 8, h: 4.4, d: 8,
    wall: { map: world.paintedTexture({ base: '#4a3f7a', count: 220, seed: 15 }), tile: 2 },
    floor: { map: world.plankTexture({ base: '#6b4a32', planks: 5 }), tile: 2 },
    ceiling: { color: '#2a2348' }, open: ['front'],
  }));
  // desk + stool (creator sits facing the desk, to the left)
  const DX = -1.45, DZ = -1.1;
  set.add(world.box({ size: [1.1, 0.07, 1.4], at: [DX, 0.76, DZ], color: '#b5793f' }));
  for (const [x, z] of [[-0.48, -0.62], [0.48, -0.62], [-0.48, 0.62], [0.48, 0.62]]) set.add(world.box({ size: [0.07, 0.74, 0.07], at: [DX + x, 0.37, DZ + z], color: '#8a5a2e' }));
  set.add(world.box({ size: [0.5, 0.44, 0.5], at: [-0.42, 0.22, DZ], color: '#e94b6a' }));
  // phone lying on the desk, glowing
  const ph = group([DX + 0.15, 0.81, DZ + 0.05]); ph.rotation.x = -Math.PI / 2; ph.rotation.z = 0.3;
  ph.add(world.box({ size: [0.16, 0.3, 0.02], color: '#1c1a26' }));
  ph.add(world.quad({ size: [0.13, 0.26], at: [0, 0, 0.012], material: world.glow({ color: '#9fd8ff', intensity: 1.3 }) }));
  set.add(ph);
  // desk lamp (warm, small)
  set.add(cyl(0.12, 0.14, 0.04, [DX - 0.3, 0.8, DZ - 0.5], INK, 16));
  set.add(cyl(0.015, 0.015, 0.5, [DX - 0.3, 1.05, DZ - 0.5], INK, 8));
  set.add(cyl(0.06, 0.16, 0.16, [DX - 0.22, 1.3, DZ - 0.42], '#f2b33d', 16));
  set.add(world.spot({ from: [DX - 0.2, 1.25, DZ - 0.4], to: [DX + 0.2, 0.76, DZ + 0.1], color: '#ffd8a0', intensity: 0.5, angle: 50, penumbra: 0.8, shadow: false }));
  // the gallery-editor screen on the back wall
  const SCR = group([0.95, 2.35, -3.95]);
  SCR.add(world.box({ size: [SW + 0.14, SH + 0.14, 0.08], color: '#0c0b12' }));
  const eds = ED.map((d) => { const q = sign(SW, SH, d, { px: 220, at: [0, 0, 0.05], glowI: 1.05, order: 1 }); SCR.add(q); return q; });
  set.add(SCR);
  const scrX = stampX(0.6, [0.48, 1.55, -3.85]); set.add(scrX);
  // edit beats around the screen
  const scissors = sign(0.6, 0.6, (g, w, h) => { txt(g, '✂', w / 2, h / 2, h * 0.8, '#ffd84a', { stroke: INK, sw: 10 }); }, { px: 220, at: [0.05, 2.95, -3.6], order: 2 });
  const zoomI = sign(0.66, 0.66, (g, w, h) => { g.lineWidth = w * 0.1; g.strokeStyle = INK; g.beginPath(); g.arc(w * 0.42, h * 0.42, w * 0.26, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * 0.6, h * 0.6); g.lineTo(w * 0.88, h * 0.88); g.stroke(); g.lineWidth = w * 0.06; g.strokeStyle = '#9fd8ff'; g.beginPath(); g.arc(w * 0.42, h * 0.42, w * 0.26, 0, 7); g.stroke(); txt(g, '+', w * 0.42, h * 0.42, h * 0.3, '#ffffff', { stroke: INK, sw: 6 }); }, { px: 220, at: [0.05, 2.95, -3.6], order: 2 });
  const galatP = pill(1.3, 0.38, 'GALAT JAGAH!', '#ff4d5e', '#ffffff', [0.3, 3.3, -3.55]);
  const undoI = pill(1.0, 0.38, '↶ UNDO', '#ffd84a', INK, [0.2, 2.9, -3.55]);
  const phirP = pill(1.0, 0.38, 'PHIR SE...', '#9aa0b4', '#ffffff', [0.2, 2.5, -3.55]);
  [scissors, zoomI, galatP, undoI, phirP].forEach((s) => set.add(s));
  // wall clock (hands race while the hours go)
  const CLK = group([-1.6, 3.15, -3.95]);
  CLK.add(sign(0.9, 0.9, (g, w, h) => { g.fillStyle = INK; g.beginPath(); g.arc(w / 2, h / 2, w * 0.49, 0, 7); g.fill(); g.fillStyle = '#fdf7ec'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.43, 0, 7); g.fill(); for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillStyle = INK; g.fillRect(w / 2 + Math.sin(a) * w * 0.36 - 4, h / 2 - Math.cos(a) * h * 0.36 - 4, 8, 8); } }, { px: 220, at: [0, 0, 0.02], order: 1 }));
  const handM = group([0, 0, 0.05]); handM.add(world.box({ size: [0.035, 0.34, 0.01], at: [0, 0.15, 0], color: INK, shadow: false })); CLK.add(handM);
  const handH = group([0, 0, 0.06]); handH.add(world.box({ size: [0.05, 0.22, 0.01], at: [0, 0.09, 0], color: '#e94b6a', shadow: false })); CLK.add(handH);
  set.add(CLK);
  // the giant hourglass (right)
  const HG = group([2.45, 0, -1.9]);
  const wood = '#8a5a2e';
  HG.add(world.box({ size: [1.0, 0.12, 1.0], at: [0, 0.06, 0], color: wood }));
  HG.add(world.box({ size: [1.0, 0.12, 1.0], at: [0, 1.88, 0], color: wood }));
  for (const [x, z] of [[-0.42, -0.42], [0.42, -0.42], [-0.42, 0.42], [0.42, 0.42]]) HG.add(cyl(0.035, 0.035, 1.76, [x, 0.97, z], wood, 10));
  const glass = world.flat({ color: '#cfe8ff', transparent: true, opacity: 0.22, depthWrite: false });
  const gTop = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.84, 28, 1, true), glass); gTop.position.y = 1.4; gTop.rotation.x = Math.PI; gTop.renderOrder = 3; HG.add(gTop);
  const gBot = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.84, 28, 1, true), glass); gBot.position.y = 0.54; gBot.renderOrder = 3; HG.add(gBot);
  const sandM = world.toon({ color: '#f2b33d' });
  const sTop = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 24), sandM); sTop.rotation.x = Math.PI; HG.add(sTop);
  const sBot = new THREE.Mesh(new THREE.ConeGeometry(1, 1, 24), sandM); HG.add(sBot);
  const stream = cyl(0.015, 0.015, 0.8, [0, 0.55, 0], '#f2b33d', 8); HG.add(stream);
  set.add(HG);
  // hour labels by the hourglass
  const h1 = pill(1.15, 0.4, '1 GHANTA', '#f2b33d', INK, [2.45, 2.35, -1.6]);
  const h2 = pill(1.3, 0.46, '2 GHANTE!', '#ff4d5e', '#ffffff', [2.45, 2.35, -1.6]);
  const hBache = pill(1.7, 0.44, '2 GHANTE BACHE', '#2fd16f', '#ffffff', [2.45, 2.35, -1.6]);
  const h0 = pill(1.3, 0.42, '2 GHANTE?', '#ff4d5e', '#ffffff', [2.4, 2.35, -1.6]);
  const h0x = stampX(0.7, [2.4, 2.35, -1.5]);
  [h1, h2, hBache, h0, h0x].forEach((s) => set.add(s));
  // captions bubble, zzz, feel bubble, flat-line monitor, energy battery
  const capB = bubble(1.3, 0.75, 'CAPTIONS?', '#fdf7ec', INK, [-0.25, 2.45, -1.0]);
  const zero = pill(0.8, 0.38, '0%', '#ff4d5e', '#ffffff', [0.35, 2.15, -1.0], 3);
  const zzz = sign(0.7, 0.5, (g, w, h) => { txt(g, 'z', w * 0.25, h * 0.75, h * 0.35, '#9fd8ff', { stroke: INK, sw: 8 }); txt(g, 'z', w * 0.5, h * 0.5, h * 0.45, '#9fd8ff', { stroke: INK, sw: 8 }); txt(g, 'Z', w * 0.78, h * 0.25, h * 0.55, '#9fd8ff', { stroke: INK, sw: 8 }); }, { px: 240, at: [-1.0, 1.55, -1.0], order: 2 });
  const feelB = bubble(1.1, 0.7, 'FEEL?', '#fdf7ec', INK, [-0.2, 2.5, -1.0]);
  const MONW = 1.5, MONH = 0.7;
  const monLive = sign(MONW, MONH, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#0c1a14'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2fd16f'; g.beginPath(); g.moveTo(w * 0.05, h * 0.55); g.lineTo(w * 0.3, h * 0.55); g.lineTo(w * 0.36, h * 0.2); g.lineTo(w * 0.43, h * 0.85); g.lineTo(w * 0.5, h * 0.55); g.lineTo(w * 0.62, h * 0.55); g.lineTo(w * 0.67, h * 0.3); g.lineTo(w * 0.72, h * 0.7); g.lineTo(w * 0.78, h * 0.55); g.lineTo(w * 0.95, h * 0.55); g.stroke(); txt(g, 'FEEL', w * 0.12, h * 0.18, h * 0.16, '#2fd16f'); }, { px: 240, at: [0.55, 2.55, -1.3], glowI: 1.1, color: '#ffffff', order: 2 });
  const monFlat = sign(MONW, MONH, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#1a0c0e'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ff4d5e'; g.beginPath(); g.moveTo(w * 0.05, h * 0.55); g.lineTo(w * 0.95, h * 0.55); g.stroke(); txt(g, 'FLAT', w * 0.5, h * 0.25, h * 0.22, '#ff4d5e'); }, { px: 240, at: [0.55, 2.55, -1.29], glowI: 1.1, color: '#ffffff', order: 3 });
  const BAT = group([0.95, 2.75, -1.3]);
  BAT.add(sign(1.0, 0.5, (g, w, h) => { rr(g, 6, 6, w * 0.88, h - 12, 14); g.lineWidth = 10; g.strokeStyle = INK; g.fillStyle = '#20202a'; g.fill(); g.stroke(); g.fillStyle = INK; g.fillRect(w * 0.9, h * 0.32, w * 0.08, h * 0.36); }, { px: 240, order: 2 }));
  const batFill = world.quad({ size: [0.8, 0.32], at: [-0.04, 0, 0.01], material: world.glow({ color: '#2fd16f', intensity: 1.4 }) }); batFill.renderOrder = 3; BAT.add(batFill);
  BAT.add(sign(1.6, 0.3, (g, w, h) => txt(g, 'ENERGY → TIMELINE', w / 2, h / 2, h * 0.42, '#ffffff', { stroke: INK, sw: 8 }), { px: 240, at: [0, 0.4, 0], order: 3 }));
  [capB, zero, zzz, feelB, monLive, monFlat, BAT].forEach((s) => set.add(s));
  // energy motes sucked into the screen
  const motes = []; for (let i = 0; i < 10; i++) { const m = ball(0.05, [0, 0, 0], world.glow({ color: '#2fd16f', intensity: 2.0 })); m.castShadow = false; set.add(m); motes.push(m); }
  // three reels (later, with the saved two hours)
  const RC = ['#7c5cff', '#e94b6a', '#2fb8a8'];
  const reels = RC.map((c, i) => { const q = reelCard(i + 1, c); q.position.set(-0.95 + i * 0.8, 2.55, -1.6); set.add(q); return q; });
  set.add(fx.burst({ at: [-0.15, 2.55, -1.4], t0: T.reels, count: 50, speed: 2.4, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));
  // timeline nahi / bolna
  const tlSign = pill(1.4, 0.44, 'TIMELINE', '#3fa8e0', '#ffffff', [0.15, 2.8, -1.4]);
  const tlX = stampX(0.6, [0.15, 2.8, -1.3], 4);
  const bolP = pill(1.3, 0.46, 'BOLNA ✓', '#2fd16f', '#ffffff', [1.05, 2.3, -1.4]);
  [tlSign, tlX, bolP].forEach((s) => set.add(s));
  // CTA: bookmark + neon
  const bookmark = group([0.6, 2.3, -0.9]);
  bookmark.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = INK; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, INK);
  }, { px: 300 }));
  set.add(bookmark);
  const neonOff = sign(2.4, 0.55, (g, w, h) => txt(g, '2GHANTE', w / 2, h / 2, h * 0.7, '#4a4070', { stroke: INK, sw: 6 }), { at: [0.95, 3.75, -3.94], order: 1 });
  const neonOn = sign(2.4, 0.55, (g, w, h) => txt(g, '2GHANTE', w / 2, h / 2, h * 0.7, '#ffffff'), { at: [0.95, 3.75, -3.93], glowI: 1.5, color: '#ffb347', order: 2 });
  set.add(neonOff); set.add(neonOn);
  set.add(fx.burst({ at: [0.95, 3.6, -3.6], t0: T.kw, count: 50, speed: 2.4, gravity: 1.5, life: 1.0, color: '#ffd9a0', dir: [0, 0, 1], cone: 1.3, mote: 0.05 }));
  // light
  set.add(world.spot({ from: [1.5, 3.8, 2.0], to: [0, 0.8, -1.2], color: '#e8e4ff', intensity: 0.45, angle: 45, penumbra: 0.7 }));
  const amb = world.ambient({ sky: '#d8d0ff', ground: '#3a2a50', intensity: 0.55 }); set.add(amb);
  set.add(plant([-3.3, 0, -3.1], 1.2));
  set.add(plant([3.4, 0, 1.2], 1.0));
  set.add(fx.dust({ center: [0, 2, -1], size: [6, 3, 4], count: 60, color: '#e0d8ff', mote: 0.025 }));

  set.onUpdate((t) => {
    const si = edState(t);
    eds.forEach((q, i) => { q.visible = i === si; });
    setS(scrX, win(t, T.cut2, T.undo));
    setS(scissors, win(t, T.cut1, T.zoom - 0.05)); scissors.rotation.z = Math.sin(t * 18) * 0.15;
    setS(zoomI, win(t, T.zoom, T.galat - 0.05));
    setS(galatP, win(t, T.cut2, T.ghanta - 0.3));
    setS(undoI, win(t, T.undo, T.ghanta - 0.3));
    setS(phirP, win(t, T.phirse, T.ghanta - 0.3));
    // the clock races from the first edit to "ready", then again after the saved hours
    const prog = clamp01((t - T.phirse) / (T.reel - T.phirse));
    handM.rotation.z = -prog * Math.PI * 4 - 0.3; handH.rotation.z = -prog * Math.PI / 3 - 1.2;
    // hourglass sand: runs from the start to "ready"; full again on "bache"
    const f = t >= T.ghante3 - 0.2 ? 1 - clamp01((t - T.ghante3) / 30) * 0.1 : 1 - clamp01((t - 0.3) / (T.reel + 1.0 - 0.3));
    const ft = Math.max(0.02, f), fb = Math.max(0.02, 1 - f);
    sTop.scale.set(0.34 * Math.sqrt(ft), 0.72 * ft, 0.34 * Math.sqrt(ft)); sTop.position.y = 1.0 + 0.72 * ft / 2 + 0.02;
    sBot.scale.set(0.36 * Math.sqrt(fb), 0.55 * fb, 0.36 * Math.sqrt(fb)); sBot.position.y = 0.13 + 0.55 * fb / 2;
    stream.visible = f > 0.03 && f < 0.995;
    HG.rotation.y = 0.35 + bob(t, 0.02, 0.2);
    setS(h0, win(t, T.ghante1, T.record - 0.3)); setS(h0x, win(t, T.mat, T.record - 0.3));
    setS(h1, win(t, T.ghanta, T.captions - 0.2));
    setS(h2, win(t, T.ghante2, T.feel - 0.3));
    setS(hBache, win(t, T.ghante3, T.timeline - 0.2));
    [h0, h1, h2, hBache].forEach((p, i) => { p.position.y = 2.35 + bob(t, 0.03, 0.6, i * 0.2); });
    setS(capB, win(t, T.captions, T.ghante2 - 0.3)); capB.position.y = 2.45 + bob(t, 0.03, 0.8);
    setS(zero, win(t, T.shuru, T.ghante2 - 0.3));
    setS(zzz, win(t, T.hai - 0.3, T.feel - 0.2)); zzz.position.y = 1.55 + ((t * 0.4) % 0.3);
    setS(feelB, win(t, T.feel, T.kyunki - 0.2)); feelB.position.y = 2.5 + bob(t, 0.03, 0.8);
    setS(monLive, win(t, T.feel + 0.25, T.flat)); setS(monFlat, win(t, T.flat, T.kyunki - 0.2));
    // energy battery drains into the screen
    setS(BAT, win(t, T.kyunki, 24.0));
    const drain = clamp01((t - T.energy) / (T.gayi + 0.4 - T.energy));
    batFill.scale.x = Math.max(0.02, 1 - drain); batFill.position.x = -0.04 - 0.4 * drain;
    batFill.material.color.set(drain > 0.7 ? '#ff4d5e' : drain > 0.35 ? '#f2b33d' : '#2fd16f').multiplyScalar(1.4);
    motes.forEach((m, i) => {
      const u = (t - T.energy - i * 0.12) / 0.9;
      m.visible = u > 0 && u < 1 && t < 24.0;
      const a = [0.95, 2.75, -1.2], b = [0.95, 2.35, -3.85];
      m.position.set(a[0] + (b[0] - a[0]) * u + Math.sin(i * 2.1) * 0.15 * (1 - u), a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 0.4, a[2] + (b[2] - a[2]) * u);
    });
    // reels
    reels.forEach((q, i) => { setS(q, popS(t, (i === 0 ? T.teen : T.teen + 0.11 * i) + (i === 2 ? 0.1 : 0)) * (t < T.timeline - 0.2 ? 1 : 0)); q.position.y = 2.55 + bob(t, 0.04, 0.5, i * 0.3); q.rotation.y = Math.sin(t * 1.1 + i) * 0.15; });
    setS(tlSign, win(t, T.timeline, T.save - 0.3)); setS(tlX, win(t, T.nahi, T.save - 0.3));
    setS(bolP, win(t, T.bolna, T.save - 0.3)); bolP.position.y = 2.35 + bob(t, 0.03, 0.7);
    setS(bookmark, popS(t, T.save) * outS(t, T.kw - 0.2));
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.3 + bob(t, 0.05, 0.5);
    const on = t >= T.kw && !(t >= T.kw + 0.07 && t < T.kw + 0.14);
    neonOn.visible = on; neonOff.visible = !on;
    amb.intensity = t >= T.ghante3 - 0.3 ? 0.7 : 0.55;
  });
  return set;
}

// ---------------------------------------------------------------- app space (giant ShifuCut phone, purple)
function appSpace() {
  const set = new Set3D({
    background: '#120c26', fog: { color: '#1c1438', density: 0.03 },
    grade: { vignette: 0.32, vignetteColor: '#06031a', saturation: 1.08 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const fl = world.quad({ size: [40, 40], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: (() => { const t = world.tileTexture({ base: '#241a48', grout: '#7c5cff', n: 4, line: 4 }); t.repeat.set(20, 20); return t; })() }) });
  fl.receiveShadow = true; set.add(fl);
  set.add(world.sun({ from: [-4, 8, 6], to: [0, 0, 0], color: '#f0ebff', intensity: 0.35, area: 10 }));
  set.add(world.ambient({ sky: '#e0d8ff', ground: '#3a2a6a', intensity: 0.6 }));
  const PH = group([0, 2.35, -1.6]);
  PH.add(world.box({ size: [2.15, 4.25, 0.2], color: '#1a1726' }));
  const edge = world.glow({ color: '#a58bff', intensity: 1.6 });
  [[0, 2.13, 2.2, 0.04], [0, -2.13, 2.2, 0.04], [1.08, 0, 0.04, 4.3], [-1.08, 0, 0.04, 4.3]].forEach(([x, y, w, h]) => PH.add(world.box({ size: [w, h, 0.22], at: [x, y, 0], material: edge, shadow: false })));
  const header = (g, w, h) => { g.fillStyle = '#0f0b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c5cff'; g.fillRect(0, 0, w, h * 0.1); txt(g, 'ShifuCut', w / 2, h * 0.055, h * 0.05, '#ffffff'); };
  const chip = (g, x, y, w, h, label, on) => { rr(g, x, y, w, h, h / 2); g.fillStyle = on ? '#ffd84a' : '#2a2448'; g.fill(); g.lineWidth = 5; g.strokeStyle = on ? '#ffffff' : '#4a4070'; g.stroke(); txt(g, label, x + w / 2, y + h / 2, h * 0.42, on ? INK : '#cfc8f0'); };
  const screens = [
    // 0 upload zone
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#a58bff'; rr(g, w * 0.1, h * 0.22, w * 0.8, h * 0.36, 30); g.stroke(); g.setLineDash([]); txt(g, '⬆', w / 2, h * 0.36, h * 0.09, '#d8ccff'); txt(g, 'UPLOAD', w / 2, h * 0.48, h * 0.05, '#d8ccff'); },
    // 1 caption style
    (g, w, h) => { header(g, w, h); txt(g, 'CAPTION STYLE', w / 2, h * 0.2, h * 0.045, '#ffffff'); chip(g, w * 0.12, h * 0.27, w * 0.76, h * 0.08, 'CLASSIC', false); chip(g, w * 0.12, h * 0.38, w * 0.76, h * 0.08, 'TRENDING', true); chip(g, w * 0.12, h * 0.49, w * 0.76, h * 0.08, 'MINIMAL', false); },
    // 2 done
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#3b2a7a'); gr.addColorStop(1, '#ffb347'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.42, w * 0.15, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(w * 0.45, h * 0.4, 8, 0, 7); g.arc(w * 0.55, h * 0.4, 8, 0, 7); g.fill(); g.beginPath(); g.lineWidth = 7; g.arc(w / 2, h * 0.435, w * 0.06, 0.2, Math.PI - 0.2); g.stroke(); txt(g, 'HO GAYA ✓', w / 2, h * 0.2, h * 0.055, '#ffffff', { stroke: INK, sw: 8 }); },
  ].map((d) => { const q = sign(1.92, 3.95, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  set.add(PH);
  // the raw video card that flies in on "Upload"
  const card = sign(1.0, 0.62, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 22); g.fillStyle = INK; g.fill(); rr(g, 14, 14, w - 28, h - 28, 16); g.fillStyle = '#3fa8e0'; g.fill(); txt(g, 'RAW VIDEO', w / 2, h / 2, h * 0.2, '#ffffff'); }, { px: 260, order: 2 });
  set.add(card);
  // timeline: CLIP [KHAALI] CLIP [UMM] CLIP [KHAALI] CLIP [UMM]
  const TL = group([0, 1.0, -0.45]);
  TL.add(world.box({ size: [3.9, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => { const g2 = new THREE.Group(); g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.4, '#ffffff'); }, { px: 300, at: [0, 0, 0.04], order: 1 })); TL.add(g2); return g2; };
  const clips = [0, 1, 2, 3].map((i) => seg(0.55, '#3fa8e0', `CLIP ${i + 1}`));
  const gaps = [seg(0.42, '#6a6a7a', 'KHAALI'), seg(0.42, '#6a6a7a', 'KHAALI')];
  const umms = [seg(0.38, '#f2b33d', 'UMM'), seg(0.38, '#f2b33d', 'UMM')];
  // order: C1 G1 C2 U1 C3 G2 C4 U2
  const xs0 = [], ws = [0.55, 0.42, 0.55, 0.38, 0.55, 0.42, 0.55, 0.38];
  { let x = -1.9; ws.forEach((w) => { xs0.push(x + w / 2); x += w + 0.02; }); }
  const xs1 = [], ws1 = [0.55, 0.55, 0.38, 0.55, 0.55, 0.38]; // after gaps cut: C1 C2 U1 C3 C4 U2
  { const tot = ws1.reduce((a, b) => a + b + 0.02, 0); let x = -tot / 2; ws1.forEach((w) => { xs1.push(x + w / 2); x += w + 0.02; }); }
  const xs2 = []; { let x = -(4 * 0.57) / 2; for (let i = 0; i < 4; i++) { xs2.push(x + 0.275); x += 0.57; } }
  set.add(TL);
  gaps.forEach((_, i) => set.add(fx.burst({ at: [xs0[i === 0 ? 1 : 5], 1.0, -0.35], t0: T.cuts, count: 20, speed: 2.0, gravity: 4, life: 0.6, color: '#c8c8d8', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));
  umms.forEach((_, i) => set.add(fx.burst({ at: [xs1[i === 0 ? 2 : 5], 1.0, -0.35], t0: T.gayab, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ffd98a', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));
  const scis = sign(0.55, 0.55, (g, w, h) => txt(g, '✂', w / 2, h / 2, h * 0.8, '#ffd84a', { stroke: INK, sw: 10 }), { px: 220, at: [0, 1.62, -0.3], order: 3 });
  set.add(scis);
  // caption pills above the clips
  const capWords = ['Timeline', 'nahi,', 'BOLNA!', 'hai'];
  const capPills = capWords.map((s, i) => { const q = sign(0.5, 0.22, (g, w, h) => { rr(g, 3, 3, w - 6, h - 6, h / 2 - 3); g.fillStyle = i === 2 ? '#ffd84a' : '#fdf7ec'; g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); txt(g, s, w / 2, h / 2 + 1, h * 0.42, INK); }, { px: 300, order: 3 }); set.add(q); return q; });
  const toks = [[-0.6, 3.6, 1.2, '#7c5cff'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#2fb8a8'], [1.6, 0.5, 2.4, '#e94b6a'], [-5.6, 2.2, 0.6, '#ffd84a'], [4.8, 2.6, 0.8, '#7c5cff']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#d8ccff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    const si = t < T.caption - 0.1 ? 0 : t < T.hogaya ? 1 : 2;
    screens.forEach((q, i) => { q.visible = i === si; });
    // raw card flight on "Upload"
    const t0 = T.upload - 0.2, u = clamp01((t - t0) / 0.55), e = u * u;
    card.visible = t >= 24.0 && u < 1;
    const a = [1.5, 3.0, 0.6], b = [0, 2.6, -1.4];
    const uu = t < t0 ? 0 : e;
    card.position.set(a[0] + (b[0] - a[0]) * uu, a[1] + (b[1] - a[1]) * uu + Math.sin(u * Math.PI) * 0.4 + (t < t0 ? bob(t, 0.04, 0.8) : 0), a[2] + (b[2] - a[2]) * uu);
    card.scale.setScalar(1 - 0.55 * uu); card.rotation.z = (1 - u) * 0.25;
    // timeline only in the "auto" shot
    TL.visible = t >= 29.3;
    const k1 = easeOut((t - T.cuts) / 0.45), k2 = easeOut((t - T.gayab) / 0.45);
    // indices into the 8-slot order
    const slotC = [0, 2, 4, 6], slotG = [1, 5], slotU = [3, 7];
    const mid = { 0: 0, 2: 1, 4: 3, 6: 4, 3: 2, 7: 5 }; // slot -> index in xs1
    clips.forEach((c, i) => { const s = slotC[i]; const x1 = xs1[mid[s]]; c.position.x = t < T.gayab ? xs0[s] + (x1 - xs0[s]) * k1 : x1 + (xs2[i] - x1) * k2; });
    gaps.forEach((g2, i) => { g2.position.x = xs0[slotG[i]]; setS(g2, outS(t, T.cuts)); });
    umms.forEach((g2, i) => {
      const s = slotU[i]; g2.position.x = xs0[s] + (xs1[mid[s]] - xs0[s]) * k1;
      const flash = t >= T.umm && (t - T.umm) * F < 3 ? 1.18 : 1;
      setS(g2, outS(t, T.gayab) * flash);
      g2.position.y = t >= T.umm && t < T.gayab ? Math.sin(t * 40 + i) * 0.015 : 0;
    });
    setS(scis, win(t, T.cuts - 0.1, T.caps - 0.1)); scis.rotation.z = Math.sin(t * 18) * 0.2;
    capPills.forEach((q, i) => {
      setS(q, TL.visible ? popS(t, T.caps + i * 0.12) : 0);
      const x1 = i < 2 ? xs1[[0, 1][i]] : xs1[[3, 4][i - 2]];
      const x = t < T.gayab ? x1 : x1 + (xs2[i] - x1) * k2;
      q.position.set(x, 1.42 + bob(t, 0.02, 0.8, i * 0.2), -0.4);
    });
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- the video
const SEAT = [-0.42, 0, -1.1]; // creator on the stool, facing the desk (left)
export default defineVideo({
  cast: {
    creator: {
      body: { color: '#7c5cff', pattern: 'stripes', accent: '#ffd84a' },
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
  sets: { room, app: appSpace },

  shots: [
    { // 0.0 Gallery wale editor mein do ghante mat gawaana.
      id: 'open', set: 'room', start: 0,
      camera: [
        orbit({ t: 0, target: [0.6, 1.9, -1.6], dist: 6.6, yaw: 6, pitch: 6, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 1.4, frames: 10, target: [1.3, 1.9, -1.7], dist: 6.4, yaw: -4, pitch: 4, push: 0.045, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.3, 0, -0.2], face: 10,
          track: [
            { t: 0, pose: 'pointFwd', expr: 'angry' },
            { t: T.ghante1, pose: ['point', { headTurn: 30 }], expr: 'worried' },
            { t: T.mat, pose: 'push', expr: 'angry' },
          ],
        },
      },
    },
    { // 3.14 Tumne record kiya, phir editor khola. Ek cut. Zoom karo. Galat jagah cut. Undo. Phir se.
      id: 'edit', set: 'room', start: 3.14, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 3.0, target: [-0.6, 1.5, -1.2], dist: 3.6, yaw: 20, pitch: 6, fov: 58, push: 0.045, arc: 1.6 }),
        orbit({ t: T.khola - 0.15, frames: 10, target: [0.85, 2.5, -3.2], dist: 5.0, yaw: 4, pitch: 1, push: 0.04, arc: -1.4 }),
      ],
      actors: {
        creator: {
          at: SEAT, face: -40, hold: { R: 'phone' },
          track: [
            { t: 3.0, pose: ['sit', { armR: [72, 25, 172, 12] }], expr: 'happy' },
            { t: T.khola, pose: ['sit', { headTurn: 30 }], expr: 'neutral' },
            { t: T.cut1, pose: ['sit', { armR: [35, 55, 70, 78], headTurn: 25 }], expr: 'smug' },
            { t: T.galat, pose: ['sit', { headTurn: 30 }], expr: 'surprised' },
            { t: T.cut2, pose: ['sit', { armR: [72, 25, 172, 12], headTurn: 30 }], expr: 'angry' },
            { t: T.phirse, pose: ['sitSlump', { headTurn: 25 }], expr: 'bored' },
          ],
        },
      },
    },
    { // 10.12 Ek ghanta nikal gaya, aur abhi aadhi video bhi nahi hui.
      id: 'hour', set: 'room', start: 10.12, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 9.95, target: [2.1, 1.7, -1.9], dist: 4.8, yaw: -8, pitch: 5, fov: 58, push: 0.045, arc: -1.8 }),
        orbit({ t: T.aadhi - 0.2, frames: 12, target: [0.9, 2.3, -3.0], dist: 5.0, yaw: 4, pitch: 2, push: 0.04, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: SEAT, face: -30,
          track: [
            { t: 9.95, pose: ['sitSlump', { headTurn: 40 }], expr: 'worried' },
            { t: T.aadhi, pose: ['sit', { headTurn: 35 }], expr: 'sad' },
          ],
        },
      },
    },
    { // 13.69 Captions? Woh toh abhi shuru hi nahi kiye.
      id: 'caps', set: 'room', start: 13.69, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 13.5, target: [-0.3, 1.8, -1.1], dist: 3.8, yaw: 18, pitch: 4, fov: 58, push: 0.045, arc: 1.6 }),
        orbit({ t: T.shuru - 0.15, frames: 10, target: [-0.2, 1.8, -1.1], dist: 3.4, yaw: 12, pitch: 4, push: 0.04, arc: -1.4 }),
      ],
      actors: {
        creator: {
          at: SEAT, face: -10,
          track: [
            { t: 13.5, pose: ['sit', { headTurn: 10 }], expr: 'surprised' },
            { t: T.shuru, pose: ['sit', { armL: [140, 10, 60, 0], armR: [140, 10, 60, 0], headNod: 10 }], expr: 'sad' },
          ],
        },
      },
    },
    { // 16.41 Do ghante baad reel ready hoti hai.
      id: 'sleep', set: 'room', start: 16.41, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 16.25, target: [0.6, 1.6, -1.6], dist: 5.6, yaw: 14, pitch: 6, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.hai - 0.4, frames: 12, target: [-0.9, 1.1, -1.1], dist: 3.4, yaw: 24, pitch: 10, push: 0.045, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: SEAT, face: -70,
          track: [
            { t: 16.25, pose: ['sitSlump', { headNod: 20 }], expr: 'dead' },
            { t: T.hai - 0.5, pose: ['sitSlump', { lean: 48, headNod: 30, armL: [40, 70, 20, 30], armR: [40, 70, 20, 30] }], expr: 'closed' },
          ],
        },
      },
    },
    { // 19.08 Aur feel? Ekdum flat. Kyunki saari energy timeline mein chali gayi.
      id: 'flat', set: 'room', start: 19.08, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 18.9, target: [0.2, 2.1, -1.5], dist: 4.6, yaw: 8, pitch: 3, fov: 58, push: 0.045, arc: 1.6 }),
        orbit({ t: T.kyunki - 0.15, frames: 12, target: [0.7, 2.3, -2.4], dist: 5.4, yaw: 4, pitch: 1, push: 0.045, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: SEAT, face: -20,
          track: [
            { t: 18.9, pose: ['sitSlump', { headTurn: 15 }], expr: 'bored' },
            { t: T.flat, pose: ['sitSlump', { headNod: 14 }], expr: 'dead' },
            { t: T.energy, pose: ['sit', { headTurn: 40 }], expr: 'worried' },
          ],
        },
      },
    },
    { // 24.21 Is baar seedha ShifuCut pe daalo. Upload karo, caption style chuno, aur ho gaya.
      id: 'import', set: 'app', start: 24.21, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 24.05, target: [0.4, 2.3, -1.0], dist: 5.8, yaw: 14, pitch: 5, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.upload - 0.3, frames: 12, target: [0.3, 2.3, -1.3], dist: 5.6, yaw: 0, pitch: 2, push: 0.045, arc: 1.2 }),
      ],
      actors: {
        creator: {
          at: [1.5, 0, -0.3], face: -35,
          track: [
            { t: 24.05, pose: ['pointUp', { headTurn: -20 }], expr: 'excited' },
            { t: T.upload, pose: 'pointFwd', expr: 'happy' },
            { t: T.chuno, pose: ['point', { headTurn: -25 }], expr: 'smug' },
            { t: T.hogaya, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 29.6 Cuts khud, captions khud, umm khud gayab.
      id: 'auto', set: 'app', start: 29.6, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 29.45, target: [-0.3, 1.6, -0.5], dist: 5.4, yaw: 4, pitch: 7, fov: 58, push: 0.04, arc: 1.2 }),
        orbit({ t: T.umm - 0.1, frames: 10, target: [-0.3, 1.6, -0.6], dist: 5.0, yaw: -2, pitch: 8, push: 0.04, arc: -1.0 }),
      ],
      actors: {
        creator: {
          at: [1.7, 0, -0.2], face: -35,
          track: [
            { t: 29.45, pose: 'pointFwd', expr: 'excited' },
            { t: T.caps, pose: 'hips', expr: 'smug' },
            { t: T.gayab, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
    { // 32.87 Aur jo do ghante bache... unme tum agli teen reels record kar sakte ho.
      id: 'bache', set: 'room', start: 32.87, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 32.7, target: [1.6, 1.7, -1.6], dist: 5.0, yaw: -8, pitch: 5, fov: 58, push: 0.045, arc: 1.6 }),
        orbit({ t: T.teen - 0.3, frames: 12, target: [-0.1, 2.2, -1.4], dist: 4.6, yaw: 6, pitch: 2, push: 0.045, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [0.9, 0, -0.3], face: -10, hold: { R: 'phone' },
          track: [
            { t: 32.7, pose: ['point', { headTurn: -30 }], expr: 'happy' },
            { t: T.teen - 0.2, pose: ['holdUp', { headTurn: -10 }], expr: 'excited' },
            { t: T.reels + 0.4, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 37.75 Timeline tumhara kaam nahi. Bolna tumhara kaam hai.
      id: 'kaam', set: 'room', start: 37.75, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 37.6, target: [0.3, 2.0, -1.2], dist: 4.6, yaw: 4, pitch: 3, fov: 58, push: 0.045, arc: -1.6 }),
        orbit({ t: T.bolna - 0.15, frames: 10, target: [0.4, 2.0, -1.1], dist: 4.4, yaw: -4, pitch: 3, push: 0.045, arc: 1.4 }),
      ],
      actors: {
        creator: {
          at: [0.1, 0, -0.4], face: 0, hold: { R: 'phone' },
          track: [
            { t: 37.6, pose: ['push', { headTurn: -15 }], expr: 'angry' },
            { t: T.bolna, pose: ['holdUp', { headTurn: 10 }], expr: 'happy' },
          ],
          talk: [[39.67, 41.1]],
        },
      },
    },
    { // 41.64 Yeh video save kar lo ... comment mein 2GHANTE likho.
      id: 'cta', set: 'room', start: 41.64, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 41.5, target: [0.4, 2.0, -0.8], dist: 4.2, yaw: 6, pitch: 2, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.kw - 0.3, frames: 10, target: [0.75, 3.55, -2.8], dist: 5.0, yaw: 2, pitch: -10, push: 0.05, arc: 1.0 }),
      ],
      actors: {
        creator: {
          at: [0.1, 0, -0.1], face: 0,
          track: [
            { t: 41.5, pose: 'pointFwd', expr: 'happy' },
            { t: T.save, pose: ['mirror', 'pointUp'], expr: 'excited' },
            { t: 44.2, pose: 'pointFwd', expr: 'smug' },
            { t: T.kw, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
  ],

  fx: [
    fx.flash({ t: T.hogaya, frames: 4, strength: 0.25, bloom: 0.4, color: '#e8dcff' }),
    fx.flash({ t: T.kw, frames: 4, strength: 0.4, bloom: 0.6, color: '#ffe2c0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: T.feel, gainDb: -6 }, { t: 24.21, gainDb: 0 }] },
    sfx: [
      { t: 0.1, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.ghante1, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.mat, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.record - 0.2, file: 'audio/shutter.wav', peakDb: -22 },
      { t: T.khola, file: 'audio/click.wav', peakDb: -22 },
      { t: T.cut1, file: 'audio/snip.wav', peakDb: -20 },
      { t: T.zoom, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.cut2, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.undo, file: 'audio/click.wav', peakDb: -21 },
      { t: T.ghanta, file: 'audio/bell.wav', peakDb: -21 },
      { t: T.captions, file: 'audio/bubble.wav', peakDb: -21 },
      { t: T.shuru, file: 'audio/fail.wav', peakDb: -21 },
      { t: T.ghante2, file: 'audio/thud.wav', peakDb: -16 },
      { t: T.feel, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.flat, file: 'audio/fail.wav', peakDb: -19 },
      { t: T.energy, file: 'audio/swoosh.wav', peakDb: -21 },
      { t: 24.05, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.upload, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.chuno, file: 'audio/click.wav', peakDb: -22 },
      { t: T.hogaya, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.cuts, file: 'audio/snip.wav', peakDb: -18 },
      { t: T.caps, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.gayab, file: 'audio/poof.wav', peakDb: -20 },
      { t: 32.7, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.reels, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.nahi, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.bolna, file: 'audio/ding.wav', peakDb: -21 },
      { t: T.save, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.kw, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
