// #10 "Shaadi season ki raat" (Raat ka ritual). Voiceover: ElevenLabs Rudra, 47.9 s.
import { defineVideo, Set3D, world, fx, orbit, THREE } from 'acs';

// ---------------------------------------------------------------- word cues (seconds, from words.json)
const T = {
  record: 1.81,                                   // "record karna mat bhoolna"
  dance: 4.3, baraat: 6.12, sangeet: 6.59, gaane: 8.0,
  kahani: 9.1, nahi: 9.75, kahaniyan: 11.55, kahaniyan2: 12.3,
  chacha: 13.92, line: 15.0, dost: 16.55, doBaje: 17.1, naacha: 17.75,
  ghar: 18.9, kapde: 19.92, paanch: 21.4,
  aaj: 22.8, hanste: 24.47, rukte: 25.03, jaise: 25.95,
  shifucut: 27.4, daal: 28.2,
  funny: 29.02, umm: 30.95, lambe: 31.6, kat: 32.6,
  captions: 34.0, lag: 34.75,
  subah: 35.82, share: 37.8, tumhari: 39.47,
  bas: 40.66, shaadiSe: 41.97,
  save: 43.9, comment: 46.2, keyword: 47.019,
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
function pill(w, h, label, { at = [0, 0, 0], rotY = 0, bg = '#2c1821', fg = '#ffffff', order = 3 } = {}) {
  return sign(w, h, (g, W, H) => {
    rr(g, 4, 4, W - 8, H - 8, H / 2 - 4); g.fillStyle = bg; g.fill();
    g.font = `900 ${H * 0.52}px ${FONT}`; const fs = Math.min(H * 0.52, H * 0.52 * (W * 0.84) / g.measureText(label).width);
    txt(g, label, W / 2, H / 2, fs, fg);
  }, { px: 260, at, rot: [0, rotY, 0], order });
}
// speech bubble with a tail at the bottom left
function bubble(w, h, label, fill, color, { at = [0, 0, 0], rotY = 0, order = 3 } = {}) {
  return sign(w, h, (g, W, H) => {
    g.fillStyle = '#2c1821'; rr(g, 6, 6, W - 12, H * 0.75, 40); g.fill();
    g.beginPath(); g.moveTo(W * 0.3, H * 0.7); g.lineTo(W * 0.22, H * 0.97); g.lineTo(W * 0.48, H * 0.75); g.fill();
    g.fillStyle = fill; rr(g, 16, 16, W - 32, H * 0.75 - 20, 32); g.fill();
    g.font = `900 ${H * 0.24}px ${FONT}`; const fs = Math.min(H * 0.24, H * 0.24 * (W * 0.8) / g.measureText(label).width);
    txt(g, label, W / 2, H * 0.41, fs, color);
  }, { px: 300, at, rot: [0, rotY, 0], order });
}
// clip card (a recorded story)
function clipCard(label, at = [0, 0, 0], w = 0.9) {
  return sign(w, w * 1.3, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, 24); g.fillStyle = '#2c1821'; g.fill();
    rr(g, 18, 18, W - 36, H - 36, 16); const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#8e2a3c'); gr.addColorStop(1, '#f2b33d'); g.fillStyle = gr; g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(W * 0.4, H * 0.38); g.lineTo(W * 0.66, H * 0.5); g.lineTo(W * 0.4, H * 0.62); g.fill();
    txt(g, label, W / 2, H * 0.8, H * 0.09, '#ffffff');
  }, { px: 260, at, order: 3 });
}
function bookmark(at) {
  const b = group(at);
  b.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300, order: 3 }));
  return b;
}
// a five-minute timer badge
function fiveMin(at, s = 1) {
  return sign(1.25 * s, 0.62 * s, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 24); g.fillStyle = '#2c1821'; g.fill();
    rr(g, 14, 14, w - 28, h - 28, 18); g.fillStyle = '#ffd84a'; g.fill();
    g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.beginPath(); g.arc(w * 0.2, h / 2, h * 0.22, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(w * 0.2, h / 2); g.lineTo(w * 0.2, h * 0.34); g.moveTo(w * 0.2, h / 2); g.lineTo(w * 0.27, h / 2); g.stroke();
    txt(g, '5 MIN', w * 0.63, h / 2, h * 0.36, '#2c1821');
  }, { px: 260, at, order: 3 });
}

// ---------------------------------------------------------------- shared: string lights + marigold strands
const BULB_COLS = ['#ffd27a', '#ffb347', '#fff1c2', '#ff8fb1'];
function stringLights(set, from, to, sag, n, bulbs) {
  const geo = new THREE.SphereGeometry(0.045, 10, 8);
  const mats = BULB_COLS.map((c) => world.glow({ color: c, intensity: 2.1 }));
  const wireMat = world.toon({ color: '#2c1821' });
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = from[0] + (to[0] - from[0]) * u, z = from[2] + (to[2] - from[2]) * u;
    const y = from[1] + (to[1] - from[1]) * u - sag * 4 * u * (1 - u);
    const m = new THREE.Mesh(geo, mats[i % mats.length]); m.position.set(x, y, z); set.add(m); bulbs.push([m, i]);
    if (i < n) {
      const u2 = (i + 1) / n;
      const x2 = from[0] + (to[0] - from[0]) * u2, z2 = from[2] + (to[2] - from[2]) * u2, y2 = from[1] + (to[1] - from[1]) * u2 - sag * 4 * u2 * (1 - u2);
      const len = Math.hypot(x2 - x, y2 - y, z2 - z);
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, len, 5), wireMat);
      w.position.set((x + x2) / 2, (y + y2) / 2 + 0.04, (z + z2) / 2);
      w.lookAt(x2, y2 + 0.04, z2); w.rotateX(Math.PI / 2); set.add(w);
    }
  }
}
function marigoldStrand(set, at, len, n = 9) {
  const mo = world.toon({ color: '#ff8a1c' }), my = world.toon({ color: '#ffc61a' });
  const geo = new THREE.SphereGeometry(0.075, 10, 8);
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geo, i % 2 ? my : mo); m.position.set(at[0], at[1] - (i / (n - 1)) * len, at[2]); set.add(m); }
}

// ---------------------------------------------------------------- wedding lawn at night
function wedding() {
  const set = new Set3D({
    background: '#140c2c', fog: { color: '#2a1640', density: 0.025 },
    grade: { vignette: 0.34, vignetteColor: '#0a0418', saturation: 1.1 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#fff1e2',
  });
  set.add(world.ground({ radius: 30, map: world.paintedTexture({ base: '#2f5a3a', count: 300, seed: 12 }), tile: 3 }));
  // dance floor
  const TILE_COLS = ['#ff4fa3', '#7c5cff', '#ffcf4a', '#2fd1c4'];
  const tiles = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const m = world.quad({ size: [0.78, 0.78], at: [-1.2 + i * 0.8, 0.012, -1.4 + j * 0.8], rot: [-Math.PI / 2, 0, 0], material: world.glow({ color: TILE_COLS[(i + j) % 4], intensity: 0.55 }) });
    m.renderOrder = 1; set.add(m); tiles.push([m, i, j]);
  }
  // stage / mandap at the back
  set.add(world.box({ size: [5.2, 0.35, 1.6], at: [0, 0.175, -3.4], color: '#8e2a3c' }));
  set.add(world.box({ size: [5.4, 0.06, 1.7], at: [0, 0.36, -3.4], color: '#ffd84a' }));
  set.add(world.box({ size: [5.2, 3.3, 0.12], at: [0, 1.95, -4.15], color: '#5a1a3a' }));
  // drape folds
  for (let i = 0; i < 9; i++) set.add(world.box({ size: [0.36, 3.2, 0.08], at: [-2.3 + i * 0.575, 1.95, -4.06], color: i % 2 ? '#c23a5a' : '#f2e6d0' }));
  for (const x of [-2.4, 2.4]) {
    set.add(cyl(0.13, 0.15, 3.2, [x, 1.95, -3.3], '#ffd84a', 16));
    marigoldStrand(set, [x + (x < 0 ? 0.22 : -0.22), 3.4, -3.25], 2.2, 12);
  }
  // marigold arch across the top
  const mo = world.toon({ color: '#ff8a1c' }), my = world.toon({ color: '#ffc61a' });
  const mg = new THREE.SphereGeometry(0.09, 10, 8);
  for (let i = 0; i <= 26; i++) {
    const a = Math.PI * (i / 26);
    const m = new THREE.Mesh(mg, i % 2 ? my : mo); m.position.set(-Math.cos(a) * 2.4, 3.55 + Math.sin(a) * 0.5, -3.3); set.add(m);
  }
  // neon SHAADI on the stage arch
  const neonOff = sign(2.4, 0.62, (g, w, h) => txt(g, 'SHAADI', w / 2, h / 2, h * 0.72, '#6a4a3a', { stroke: '#2c1821', sw: 6 }), { at: [0, 3.3, -3.92], order: 1 });
  const neonOn = sign(2.4, 0.62, (g, w, h) => txt(g, 'SHAADI', w / 2, h / 2, h * 0.72, '#ffffff'), { at: [0, 3.3, -3.9], glowI: 2.4, color: '#ff6fb0', order: 2 });
  set.add(neonOff); set.add(neonOn);
  // buffet table on the right
  set.add(world.box({ size: [2.4, 0.08, 0.8], at: [3.3, 0.8, -1.6], color: '#f6efe2' }));
  set.add(world.box({ size: [2.45, 0.7, 0.04], at: [3.3, 0.45, -1.19], color: '#f2e6d0' }));
  for (const x of [2.3, 4.3]) set.add(world.box({ size: [0.06, 0.78, 0.06], at: [x, 0.39, -1.9], color: '#8a6a48' }));
  for (let i = 0; i < 4; i++) {
    const x = 2.5 + i * 0.55;
    set.add(cyl(0.2, 0.18, 0.16, [x, 0.92, -1.6], '#c8ccd6', 18));
    set.add(ball(0.17, [x, 1.0, -1.6], world.toon({ color: '#d9dde6' })));
  }
  set.add(sign(1.1, 0.34, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 14); g.fillStyle = '#8e2a3c'; g.fill(); txt(g, 'KHAANA', w / 2, h / 2, h * 0.55, '#ffd84a'); }, { px: 260, at: [3.3, 1.95, -1.95], order: 1 }));
  set.add(cyl(0.02, 0.02, 1.2, [2.8, 1.4, -1.97], '#2c1821', 6));
  set.add(cyl(0.02, 0.02, 1.2, [3.8, 1.4, -1.97], '#2c1821', 6));
  // round tables on the left
  for (const [x, z] of [[-3.4, -1.2], [-3.6, 0.8]]) {
    set.add(cyl(0.7, 0.7, 0.06, [x, 0.75, z], '#f6efe2', 28));
    set.add(cyl(0.72, 0.6, 0.7, [x, 0.38, z], '#f2e6d0', 28));
    set.add(cyl(0.05, 0.05, 0.3, [x, 0.93, z], '#ffd84a', 10));
    set.add(ball(0.12, [x, 1.12, z], world.glow({ color: '#ffd27a', intensity: 1.8 })));
  }
  // lanterns on the ground edge
  [[-4.6, 0.6], [4.6, 0.6], [-4.4, -2.6], [4.4, -2.6]].forEach(([x, z]) => {
    set.add(cyl(0.04, 0.04, 1.6, [x, 0.8, z], '#2c1821', 8));
    set.add(ball(0.16, [x, 1.7, z], world.glow({ color: '#ffb347', intensity: 1.9 })));
  });
  // string lights overhead
  const bulbs = [];
  stringLights(set, [-4.5, 3.9, -3.0], [4.5, 3.9, -3.0], 0.5, 26, bulbs);
  stringLights(set, [-4.5, 4.1, -1.2], [4.5, 4.1, -1.2], 0.6, 26, bulbs);
  stringLights(set, [-4.5, 4.3, 0.8], [4.5, 4.3, 0.8], 0.7, 26, bulbs);
  stringLights(set, [-4.5, 4.0, -3.2], [-1.0, 4.4, 1.6], 0.4, 14, bulbs);
  stringLights(set, [4.5, 4.0, -3.2], [1.0, 4.4, 1.6], 0.4, 14, bulbs);
  set.add(world.spot({ from: [0, 5.5, 2.5], to: [0, 0, -1.0], color: '#ffe2c0', intensity: 0.55, angle: 50, penumbra: 0.7 }));
  set.add(world.spot({ from: [3.5, 4.5, 1.5], to: [3.3, 0.8, -1.6], color: '#ffd8a8', intensity: 0.35, angle: 35, penumbra: 0.6 }));
  set.add(world.spot({ from: [-3.5, 4.5, 2.0], to: [-2.6, 0.6, -0.4], color: '#ffc8e0', intensity: 0.35, angle: 40, penumbra: 0.6 }));
  set.add(world.ambient({ sky: '#ffd8e8', ground: '#3a2a4a', intensity: 0.55 }));
  set.add(fx.dust({ center: [0, 2.6, -1], size: [8, 2.6, 5], count: 90, color: '#ffe0a8', mote: 0.03, intensity: 1.3 }));

  // --- story props
  // dance: three signs
  const danceSigns = [['BARAAT', '#ff4fa3', -0.75, 3.45], ['SANGEET', '#7c5cff', 0.55, 3.05], ['WAHI GAANE', '#2fa8a0', -0.35, 2.65]]
    .map(([s, c, x, y]) => { const p = pill(1.3, 0.36, s, { at: [x, y, -1.0], bg: c }); set.add(p); return [p, y]; });
  const notes = [0, 1, 2, 3, 4].map((i) => { const n = sign(0.3, 0.36, (g, w, h) => txt(g, i % 2 ? '♪' : '♫', w / 2, h / 2, h * 0.9, '#ffe9a8', { stroke: '#2c1821', sw: 6 }), { px: 200, order: 2 }); set.add(n); return n; });
  // kahani: "KAHANI?" bubble ignored, then many story bubbles
  const kq = bubble(1.0, 0.7, 'KAHANI?', '#e2def0', '#2c1821', { at: [0.55, 2.55, 0.0] }); set.add(kq);
  const kx = stampX(0.55, [0.55, 2.62, 0.06]); set.add(kx);
  const STORY = [['GUSSA', '#ff4d5e', -1.3, 3.15, -1.4], ['LINE', '#f2b33d', 1.3, 3.15, -1.4], ['NAACH', '#7c5cff', 0, 3.4, -1.8], ['DRAMA', '#ff4fa3', -1.0, 2.55, -0.4], ['HASI', '#2fa8a0', 1.1, 2.6, -0.4]];
  const stories = STORY.map(([s, c, x, y, z]) => { const b = bubble(0.95, 0.66, s, c, '#ffffff', { at: [x, y, z] }); set.add(b); return [b, y]; });
  // vignettes: chacha's anger, the food line, 2 AM dost
  const grr = bubble(0.9, 0.62, 'GRRR!', '#ff4d5e', '#ffffff', { at: [-2.2, 2.55, -0.2] }); set.add(grr);
  const steam = [0, 1].map((i) => { const s = ball(0.06, [-2.62 + i * 0.44, 2.1, -0.4], world.toon({ color: '#f4f0f0' })); set.add(s); return s; });
  const lineSign = pill(1.1, 0.34, 'LAMBI LINE', { at: [3.2, 2.5, -0.6], bg: '#f2b33d', fg: '#2c1821' }); set.add(lineSign);
  const clock2 = sign(1.0, 0.44, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 14); g.fillStyle = '#1b1530'; g.fill(); txt(g, '2:00 AM', w / 2, h / 2, h * 0.55, '#7ee0ff'); }, { px: 260, at: [0.4, 2.75, -0.9], glowI: 1.3, color: '#ffffff', order: 2 });
  set.add(clock2);
  // finale props
  const five = fiveMin([-0.9, 2.65, 0.1], 0.95); set.add(five);
  const bm = bookmark([1.25, 2.6, 0.2]); set.add(bm);
  set.add(fx.burst({ at: [0, 2.6, -1.0], t0: T.kahaniyan, count: 60, speed: 2.6, gravity: 1.2, life: 1.0, color: '#ffe9a8', dir: [0, 1, 0.4], cone: 1.4, mote: 0.05 }));
  set.add(fx.burst({ at: [0, 3.3, -3.8], t0: T.keyword, count: 80, speed: 3.0, gravity: 1.5, life: 1.2, color: '#ffb3d9', dir: [0, 0.3, 1], cone: 1.3, mote: 0.055 }));
  set.add(fx.burst({ at: [0.4, 2.75, -0.8], t0: T.doBaje, count: 30, speed: 2.0, gravity: 1, life: 0.8, color: '#7ee0ff', dir: [0, 0.5, 1], cone: 1.2, mote: 0.045 }));

  set.onUpdate((t) => {
    const beat = Math.floor(t * 2.2);
    tiles.forEach(([m, i, j]) => { m.material.color.set(TILE_COLS[(i + j + beat) % 4]).multiplyScalar(0.55 + (((i * 3 + j + beat) % 3) === 0 ? 0.35 : 0)); });
    bulbs.forEach(([m, i]) => { m.visible = (Math.floor(t * 3) + i) % 7 !== 0; });
    // dance signs + notes (shot "dance")
    danceSigns.forEach(([p, y], i) => { setS(p, popS(t, [T.baraat, T.sangeet, T.gaane][i]) * (t < 8.7 ? 1 : 0)); p.position.y = y + bob(t, 0.04, 0.7, i * 0.3); p.rotation.z = Math.sin(t * 5 + i) * 0.05; });
    notes.forEach((n, i) => {
      const ph = ((t * 0.5 + i * 0.2) % 1);
      n.visible = t > 3.5 && t < 8.7; n.position.set(-1.6 + i * 0.8, 1.9 + ph * 1.3, -0.6 - (i % 2) * 0.4); n.rotation.z = Math.sin(t * 3 + i) * 0.3;
      n.scale.setScalar(1 - Math.max(0, ph - 0.8) * 4);
    });
    // kahani beats
    setS(kq, popS(t, T.kahani) * (t < 10.8 ? outS(t, 10.6) : 0)); kq.position.y = 2.55 + bob(t, 0.03, 0.8);
    setS(kx, popS(t, T.nahi) * (t < 10.8 ? outS(t, 10.6) : 0));
    stories.forEach(([b, y], i) => { setS(b, popS(t, T.kahaniyan + i * 0.18) * (t < 13.7 ? 1 : 0)); b.position.y = y + bob(t, 0.05, 0.6, i * 0.25); });
    // vignettes
    setS(grr, popS(t, T.chacha + 0.1) * (t < 18.6 ? 1 : 0)); grr.position.x = -2.2 + (t < 15 ? Math.sin(t * 40) * 0.02 : 0);
    steam.forEach((s, i) => { const ph = (t * 1.2 + i * 0.5) % 1; s.visible = t > T.chacha && t < 18.6; s.position.y = 2.0 + ph * 0.5; s.scale.setScalar(1 - ph * 0.7); });
    setS(lineSign, popS(t, T.line) * (t < 18.6 ? 1 : 0)); lineSign.position.y = 2.5 + bob(t, 0.03, 0.7);
    setS(clock2, popS(t, T.doBaje) * (t < 18.6 ? 1 : 0)); clock2.rotation.z = t < T.doBaje + 0.4 ? Math.sin(t * 30) * 0.08 : 0;
    // finale
    setS(five, popS(t, T.bas + 0.3) * (t < 43.3 ? 1 : 0)); five.position.y = 2.65 + bob(t, 0.03, 0.6);
    setS(bm, popS(t, T.save) * (t < T.keyword - 0.1 ? 1 : outS(t, T.keyword - 0.1))); bm.rotation.y = Math.sin(t * 1.4) * 0.35; bm.position.y = 2.6 + bob(t, 0.05, 0.5);
    const on = t >= T.keyword && !(t >= T.keyword + 0.07 && t < T.keyword + 0.14);
    neonOn.visible = on; neonOff.visible = !on;
  });
  return set;
}

// ---------------------------------------------------------------- home at night (back from the wedding)
function home() {
  const set = new Set3D({
    background: '#141a3a', fog: { color: '#232c5e', density: 0.02 },
    grade: { vignette: 0.36, vignetteColor: '#0a0d2a', saturation: 1.05 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#f0ecff',
  });
  set.add(world.room({ w: 6.4, h: 3.6, d: 6.4, wall: { map: world.paintedTexture({ base: '#5a4a9a', count: 260, seed: 41 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#7a5640', planks: 4 }), tile: 2.2 }, ceiling: { color: '#2f2a66' }, open: ['front'] }));
  // door on the left wall (just came in)
  set.add(world.box({ size: [0.08, 2.2, 1.0], at: [-3.15, 1.1, 0.2], color: '#8a5a3a' }));
  set.add(ball(0.05, [-3.08, 1.05, 0.55], world.toon({ color: '#ffd84a' })));
  // wardrobe, door open with a hanger
  set.add(world.box({ size: [1.3, 2.3, 0.6], at: [-2.2, 1.15, -2.85], color: '#9a6a48' }));
  set.add(world.box({ size: [1.1, 2.0, 0.04], at: [-2.2, 1.2, -2.54], color: '#3a2a20' }));
  const rod = cyl(0.02, 0.02, 1.0, [-2.2, 1.95, -2.7], '#c8ccd6', 6); rod.rotation.z = Math.PI / 2; set.add(rod);
  set.add(world.box({ size: [0.5, 0.8, 0.06], at: [-2.45, 1.5, -2.7], color: '#3fa8a0' }));
  set.add(world.box({ size: [0.5, 0.8, 0.06], at: [-1.95, 1.5, -2.7], color: '#f2e6d0' }));
  // bed on the right
  set.add(world.box({ size: [2.2, 0.3, 1.8], at: [1.9, 0.15, -2.2], color: '#5b3b2e' }));
  set.add(world.box({ size: [2.1, 0.14, 1.7], at: [1.9, 0.37, -2.2], color: '#f2efe9' }));
  set.add(world.box({ size: [2.12, 0.12, 1.0], at: [1.9, 0.43, -1.8], color: '#e46a4f' }));
  set.add(world.box({ size: [0.8, 0.28, 0.4], at: [1.9, 0.58, -2.85], color: '#ffffff' }));
  // garland + string lights on the back wall (wedding mood carried home)
  const bulbs = [];
  stringLights(set, [-3.0, 3.1, -3.1], [3.0, 3.1, -3.1], 0.35, 18, bulbs);
  marigoldStrand(set, [-0.3, 3.0, -3.12], 1.1, 7);
  marigoldStrand(set, [0.6, 3.0, -3.12], 1.1, 7);
  // window with the moon
  const win = world.barredWindow({ w: 1.2, h: 0.9, bars: 1, cross: 1, frame: '#2c3566', bar: '#2c3566', glowColor: '#9fb6ff', intensity: 0.8, halo: 0.45 });
  win.position.set(0.15, 2.0, -3.15); set.add(win);
  set.add(world.windowLight({ window: win, dir: [0.1, -0.55, 0.8], color: '#b9caff', intensity: 0.2 }));
  // tripod + phone + ring light, off to the right, facing the creator
  const rig = group([1.15, 0, -0.4], -0.75);
  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.015, 0.015, 1.4, [Math.sin(a) * 0.22, 0.68, Math.cos(a) * 0.22], '#2c1821', 8); leg.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); rig.add(leg); }
  rig.add(cyl(0.02, 0.02, 0.2, [0, 1.42, 0], '#2c1821', 8));
  rig.add(world.box({ size: [0.24, 0.44, 0.03], at: [0, 1.62, 0], color: '#1c1a26' }));
  const rec = ball(0.03, [0.08, 1.8, -0.02], world.glow({ color: '#ff3040', intensity: 2.4 })); rig.add(rec);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.03, 12, 64), world.glow({ color: '#fff6e8', intensity: 1.1 }));
  ring.position.set(0, 1.62, 0.02); rig.add(ring);
  rig.rotation.y = Math.PI - 0.75;
  set.add(rig);
  set.add(world.spot({ from: [1.3, 1.8, -0.2], to: [-0.3, 1.2, -1.3], color: '#fff1e0', intensity: 0.35, angle: 45, penumbra: 0.8 }));
  set.add(world.spot({ from: [-0.5, 3.4, 0.5], to: [-0.3, 0, -1.3], color: '#ffd8b0', intensity: 0.35, angle: 40, penumbra: 0.6 }));
  set.add(world.ambient({ sky: '#d0ccff', ground: '#3a3f7a', intensity: 0.6 }));
  set.add(plant([2.6, 0, 1.2], 1.0));
  set.add(fx.dust({ center: [0, 1.8, -1.2], size: [4, 2.4, 2.4], count: 50, color: '#e6e0ff', mote: 0.024 }));

  const five = fiveMin([-0.3, 2.75, -1.2], 0.9); set.add(five);
  const kya = bubble(1.05, 0.68, 'KYA HUA?', '#ffffff', '#2c1821', { at: [-1.25, 2.45, -1.1] }); set.add(kya);
  const haha = bubble(0.9, 0.62, 'HAHA!', '#ffd84a', '#2c1821', { at: [-0.95, 2.9, -1.1] }); set.add(haha);
  const dots = bubble(0.9, 0.62, '...', '#e2def0', '#2c1821', { at: [0.55, 2.55, -1.1] }); set.add(dots);
  const ok = pill(1.15, 0.34, 'JAISE BHI ✓', { at: [-0.3, 3.05, -1.1], bg: '#2fd16f', fg: '#ffffff' }); set.add(ok);

  set.onUpdate((t) => {
    bulbs.forEach(([m, i]) => { m.visible = (Math.floor(t * 3) + i) % 7 !== 0; });
    rec.visible = t > T.aaj - 0.4 && Math.floor(t * 2) % 2 === 0;
    setS(five, popS(t, T.paanch) * (t < 22.6 ? 1 : 0)); five.position.y = 2.75 + bob(t, 0.03, 0.6);
    setS(kya, popS(t, T.aaj + 0.3) * (t < T.hanste ? 1 : 0));
    setS(haha, popS(t, T.hanste) * (t < 27.2 ? 1 : 0)); haha.rotation.z = Math.sin(t * 9) * 0.06;
    setS(dots, popS(t, T.rukte) * (t < 27.2 ? 1 : 0));
    setS(ok, popS(t, T.jaise)); ok.position.y = 3.05 + bob(t, 0.03, 0.6);
    [kya, haha, dots].forEach((b, i) => { b.position.y = [2.45, 2.9, 2.55][i] + bob(t, 0.03, 0.8, i * 0.3); });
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
  const reel = (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a1a3a'); gr.addColorStop(1, '#f2b33d'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 12; i++) { g.fillStyle = BULB_COLS[i % 4]; g.beginPath(); g.arc(w * (0.06 + i * 0.08), h * (0.08 + 0.03 * Math.sin(i)), w * 0.018, 0, 7); g.fill(); }
    g.lineWidth = 8; g.strokeStyle = '#2c1821';
    g.fillStyle = '#8e2a3c'; rr(g, w * 0.3, h * 0.47, w * 0.4, h * 0.36, 60); g.fill(); g.stroke();
    g.fillStyle = '#ffd84a'; for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(w / 2, h * (0.52 + i * 0.07), w * 0.015, 0, 7); g.fill(); }
    g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.36, w * 0.16, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#2c1821'; g.beginPath(); g.arc(w * 0.44, h * 0.35, w * 0.018, 0, 7); g.arc(w * 0.56, h * 0.35, w * 0.018, 0, 7); g.fill();
    g.lineWidth = 6; g.beginPath(); g.arc(w / 2, h * 0.39, w * 0.05, 0.2, Math.PI - 0.2); g.stroke();
  };
  const screens = [
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'SHAADI STORY', w / 2, h * 0.4, h * 0.05, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#cbbcff'); },
    (g, w, h) => { header(g, w, h); rr(g, w * 0.1, h * 0.3, w * 0.8, h * 0.14, 20); g.fillStyle = '#2b2160'; g.fill(); txt(g, 'CLIP  ✓', w / 2, h * 0.37, h * 0.06, '#7ee0a0'); txt(g, '5 MIN LOADED', w / 2, h * 0.55, h * 0.045, '#ffffff'); },
    (g, w, h) => { header(g, w, h); txt(g, 'AUTO CUT', w / 2, h * 0.3, h * 0.07, '#ffffff'); txt(g, '✂', w / 2, h * 0.45, h * 0.12, '#ff8ac6'); rr(g, w * 0.1, h * 0.62, w * 0.8, h * 0.04, 12); g.fillStyle = '#2b2160'; g.fill(); rr(g, w * 0.1, h * 0.62, w * 0.6, h * 0.04, 12); g.fillStyle = '#2fd16f'; g.fill(); },
    reel,
  ].map((d) => { const q = sign(1.92, 3.95, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  const pills = ['Captions', 'khud', 'lag gayi!'].map((s, i) => {
    const q = pill(1.5, 0.34, s, { at: [0, 0.55 - i * 0.42, 0.12], bg: i === 1 ? '#ff4fa3' : '#2c1821', fg: i === 1 ? '#ffffff' : '#ffd84a', order: 2 });
    PH.add(q); return q;
  });
  // share counter on the reel (pre-drawn steps)
  const COUNTS = ['12', '240', '3.1K', '27K', '1.2 LAKH'];
  const counters = COUNTS.map((c) => { const q = pill(1.8, 0.48, `↗ ${c} SHARES`, { at: [0, 1.4, 0.13], bg: '#2c1821', fg: '#7ee0ff', order: 2 }); PH.add(q); return q; });
  const ribbon = sign(1.9, 0.46, (g, w, h) => {
    g.fillStyle = '#2c1821'; rr(g, 4, 4, w - 8, h - 8, h / 2 - 4); g.fill(); g.fillStyle = '#ffd84a'; rr(g, 12, 12, w - 24, h - 24, h / 2 - 12); g.fill();
    txt(g, 'SABSE ZYADA SHARE!', w / 2, h / 2, h * 0.36, '#2c1821');
  }, { px: 300, at: [0, -0.75, 0.14], order: 3 });
  PH.add(ribbon);
  set.add(PH);
  // share arrows flying out
  const arrows = [0, 1, 2, 3, 4, 5].map((i) => { const a = sign(0.34, 0.34, (g, w, h) => { g.fillStyle = '#2c1821'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.fillStyle = ['#7ee0ff', '#ff4fa3', '#ffd84a'][i % 3]; g.beginPath(); g.arc(w / 2, h / 2, w * 0.38, 0, 7); g.fill(); txt(g, '↗', w / 2, h * 0.52, h * 0.5, '#2c1821'); }, { px: 200, order: 3 }); set.add(a); return a; });
  set.add(fx.burst({ at: [0, 1.0, -1.3], t0: T.tumhari, count: 70, speed: 3.0, gravity: 1.5, life: 1.2, color: '#ffe9a8', dir: [0, 0.5, 1], cone: 1.4, mote: 0.055 }));
  set.add(fx.burst({ at: [0, 2.0, -1.3], t0: T.captions, count: 50, speed: 2.6, gravity: 1.5, life: 1.0, color: '#ffb3e0', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));
  // timeline strip: funny bits stay, umm and long pauses go
  const TL = group([0, 1.05, -0.45]);
  TL.add(world.box({ size: [3.6, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => { const g2 = new THREE.Group(); g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.42, '#ffffff'); }, { px: 300, at: [0, 0, 0.04], order: 1 })); TL.add(g2); return g2; };
  const greens = [seg(0.75, '#2fd16f', 'FUNNY'), seg(0.75, '#2fd16f', 'FUNNY'), seg(0.75, '#2fd16f', 'FUNNY')];
  const reds = [seg(0.38, '#ff4d5e', 'UMM'), seg(0.48, '#ff4d5e', 'PAUSE'), seg(0.38, '#ff4d5e', 'UMM')];
  const before = { g: [-1.36, -0.08, 1.18], r: [-0.78, 0.5, 1.6] }, after = { g: [-0.78, 0.0, 0.78] };
  set.add(TL);
  set.onUpdate((t) => { TL.visible = t < T.subah - 0.1; });
  reds.forEach((_, i) => set.add(fx.burst({ at: [before.r[i], 1.05, -0.35], t0: T.kat + i * 0.07, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));
  const laughs = [0, 1, 2].map((i) => { const s = pill(0.62, 0.26, 'HAHA', { at: [before.g[i], 1.42, -0.4], bg: '#ffd84a', fg: '#2c1821', order: 3 }); set.add(s); return s; });
  const fly = clipCard('SHAADI', [0, 0, 0], 0.7); set.add(fly);
  const toks = [[-0.6, 3.6, 1.2, '#ff4fa3'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#ffd84a'], [1.6, 0.5, 2.4, '#e94b6a'], [-5.6, 2.2, 0.6, '#ffd84a'], [4.8, 2.6, 0.8, '#7c5cff']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    const si = t < T.daal + 0.3 ? 0 : t < T.funny ? 1 : t < T.captions - 0.2 ? 2 : 3;
    screens.forEach((q, i) => { q.visible = i === si; });
    pills.forEach((q, i) => setS(q, popS(t, T.captions + i * 0.3) * (t < T.subah - 0.1 ? 1 : 0)));
    const k = easeOut((t - T.kat - 0.04) / 0.45);
    greens.forEach((g2, i) => { g2.position.x = before.g[i] + (after.g[i] - before.g[i]) * k; });
    laughs.forEach((s, i) => { setS(s, popS(t, T.funny + i * 0.15) * (t < T.umm ? 1 : 0)); s.position.y = 1.42 + bob(t, 0.04, 1.2, i * 0.3); });
    reds.forEach((g2, i) => {
      g2.position.x = before.r[i];
      const hit = [T.umm, T.lambe, T.lambe + 0.55][i];
      const flash = t >= hit && (t - hit) * F < 3 ? 1.18 : 1;
      setS(g2, outS(t, T.kat + i * 0.07) * flash);
      g2.position.y = t >= hit && t < T.kat ? Math.sin(t * 40 + i) * 0.015 : 0;
    });
    // clip card flies in
    const t0 = T.shifucut + 0.2, u = clamp01((t - t0) / 0.55), e = u * u;
    fly.visible = t >= 26.8 && t < T.daal + 0.3;
    const a = [1.6, 2.7, 0.3], b = [0, 2.6, -1.4];
    const uu = t < t0 ? 0 : e;
    fly.position.set(a[0] + (b[0] - a[0]) * uu, a[1] + (b[1] - a[1]) * uu + Math.sin(u * Math.PI) * 0.5 + (t < t0 ? bob(t, 0.04, 0.8) : 0), a[2] + (b[2] - a[2]) * uu);
    fly.scale.setScalar(1 - 0.55 * uu); fly.rotation.z = (1 - u) * 0.4;
    // shares
    const ci = t < T.subah ? -1 : Math.min(4, Math.floor((t - T.subah) / 0.75));
    counters.forEach((q, i) => { q.visible = i === ci; });
    setS(ribbon, popS(t, T.tumhari)); ribbon.position.y = -0.75 + bob(t, 0.03, 0.6);
    arrows.forEach((ar, i) => {
      const st = T.share + i * 0.22, ph = ((t - st) * 0.8) % 1.2;
      ar.visible = t >= st && t < 40.6;
      const ang = -1.2 + i * 0.5;
      ar.position.set(Math.sin(ang) * (1.2 + ph * 1.6), 2.6 + Math.cos(ang) * 0.4 + ph * 0.9, -1.2 + ph * 0.6);
      ar.scale.setScalar(Math.max(1e-3, 1 - ph * 0.5));
    });
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- dancing helper (stepped poses)
const dance = (t0, t1, step = 0.36, seq = ['armsUp', 'cheer', ['mirror', 'pointUp'], 'pointUp'], ph = 0) => {
  const out = []; let k = ph;
  for (let t = t0; t < t1; t += step) { out.push({ t: +t.toFixed(2), pose: seq[k % seq.length] }); k++; }
  return out;
};
const guest = (color, extra) => ({ body: { color, pattern: 'plain' }, ...extra });

// ---------------------------------------------------------------- the video
export default defineVideo({
  cast: {
    creator: { body: { color: '#8e2a3c', pattern: 'buttons', accent: '#ffd84a' }, hair: { style: 'bowl', color: '#24181c' }, expr: 'neutral' },
    chacha: guest('#6b4a2a', { body: { color: '#f2e6d0', pattern: 'tie', accent: '#6b4a2a' }, hair: { style: 'bowl', color: '#d8d8d8' }, expr: 'angry' }),
    aunty: guest('#e94b6a', { body: { color: '#e94b6a', pattern: 'sash', accent: '#ffd84a' }, hair: { style: 'bun', color: '#24181c' }, expr: 'bored' }),
    cousin: guest('#3fa8a0', { hat: { style: 'cap', color: '#2f7fd1' }, expr: 'bored' }),
    dost: guest('#7c5cff', { body: { color: '#7c5cff', pattern: 'stripes', accent: '#ffd84a' }, hair: { style: 'long', color: '#3a2420' }, expr: 'excited' }),
  },
  props: {
    phone: () => {
      const g = new THREE.Group();
      g.add(world.box({ size: [0.13, 0.24, 0.025], at: [0, 0.1, 0.02], color: '#1c1a26' }));
      g.add(world.quad({ size: [0.11, 0.21], at: [0, 0.1, 0.034], material: world.glow({ color: '#9fd8ff', intensity: 1.2 }) }));
      return world.outlineProp(g, { width: 0.008 });
    },
    plate: () => {
      const g = new THREE.Group();
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.025, 20), world.toon({ color: '#ffffff' })); p.position.y = 0.02; g.add(p);
      g.add(ball(0.06, [0.03, 0.06, 0], world.toon({ color: '#f2b33d' })));
      g.add(ball(0.05, [-0.05, 0.05, 0.03], world.toon({ color: '#e46a4f' })));
      return world.outlineProp(g, { width: 0.008 });
    },
  },
  sets: { wedding, home, app: appSpace },

  shots: [
    { // 0.0 Shaadi se lautke, yeh video record karna mat bhoolna.
      id: 'open', set: 'wedding', start: 0,
      camera: [
        orbit({ t: 0, target: [0, 2.0, -1.2], dist: 6.4, yaw: 8, pitch: 6, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 1.9, frames: 12, target: [0.2, 1.7, -0.2], dist: 3.6, yaw: 4, pitch: 4, push: 0.05, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [0.2, 0, -0.2], face: 0,
          track: [
            { t: 0, pose: 'wave1', expr: 'happy' },
            { t: 0.5, pose: 'wave2' },
            { t: 1.0, pose: 'wave1' },
            { t: T.record - 0.25, pose: 'holdUp', expr: 'excited', hold: { R: 'phone' } },
            { t: 3.0, pose: ['pointFwd', { lean: 5 }], expr: 'smug' },
          ],
          talk: [[1.5, 3.3]],
        },
        dost: { at: [-1.3, 0, -1.4], face: 20, track: dance(0, 3.8, 0.38) },
        aunty: { at: [1.4, 0, -1.6], face: -20, track: dance(0, 3.8, 0.42, ['cheer', 'armsUp'], 1) },
      },
    },
    { // 3.6 Kyunki dance videos toh sab daalte hain. Baraat, sangeet, wahi gaane.
      id: 'dance', set: 'wedding', start: 3.6, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 3.45, target: [0, 1.9, -1.0], dist: 5.6, yaw: -14, pitch: 8, fov: 58, push: 0.05, arc: 2.2 }),
        orbit({ t: 6.0, frames: 14, target: [0, 2.2, -1.0], dist: 5.0, yaw: 10, pitch: 4, push: 0.05, arc: -1.8 }),
      ],
      actors: {
        dost: { at: [-1.2, 0, -1.0], face: 15, track: [{ t: 3.45, expr: 'excited', hold: { R: 'phone' } }, ...dance(3.45, 8.8, 0.36, ['holdUp', 'armsUp', 'holdUp', 'cheer'])] },
        aunty: { at: [0.1, 0, -1.6], face: 0, track: [{ t: 3.45, expr: 'happy' }, ...dance(3.45, 8.8, 0.4, ['cheer', 'armsUp', ['mirror', 'pointUp'], 'pointUp'], 2)] },
        cousin: { at: [1.3, 0, -0.9], face: -15, track: [{ t: 3.45, expr: 'happy', hold: { R: 'phone' } }, ...dance(3.45, 8.8, 0.38, ['holdUp', 'cheer'], 1)] },
        chacha: { at: [-2.6, 0, -1.9], face: 30, track: [{ t: 3.45, pose: 'crossed', expr: 'bored' }, { t: T.gaane, pose: 'shrug', expr: 'bored' }] },
      },
    },
    { // 8.6 Par kahani koi nahi sunata. Aur shaadi mein kahaniyan hi kahaniyan hoti hain.
      id: 'kahani', set: 'wedding', start: 8.6, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 8.45, target: [0.1, 1.9, -0.2], dist: 3.4, yaw: -6, pitch: 3, fov: 58, push: 0.05, arc: 1.8 }),
        orbit({ t: T.kahaniyan - 0.4, frames: 14, target: [0, 2.4, -1.0], dist: 5.8, yaw: 4, pitch: 2, push: 0.05, arc: -1.8 }),
      ],
      actors: {
        creator: {
          at: [-0.2, 0, -0.1], face: 10,
          track: [
            { t: 8.45, pose: ['think', { headTilt: -8 }], expr: 'skeptical' },
            { t: T.nahi, pose: 'shrug', expr: 'sad' },
            { t: 10.9, pose: ['pointUp', { headTurn: 15 }], expr: 'happy' },
            { t: T.kahaniyan, pose: 'armsUp', expr: 'excited' },
            { t: T.kahaniyan2 + 0.3, pose: 'cheer' },
          ],
          talk: [[8.7, 10.4], [10.9, 13.4]],
        },
        dost: { at: [-1.9, 0, -1.6], face: 20, track: dance(8.45, 13.8, 0.38, ['armsUp', 'cheer']) },
        cousin: { at: [1.8, 0, -1.7], face: -20, track: dance(8.45, 13.8, 0.42, ['cheer', 'holdUp'], 1) },
      },
    },
    { // 13.6 Chacha ka gussa, khaane ki line, woh dost jo do baje tak naacha.
      id: 'stories', set: 'wedding', start: 13.6, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 13.45, target: [-2.3, 1.6, -0.6], dist: 3.4, yaw: 14, pitch: 4, fov: 58, push: 0.04, arc: -1.6 }),
        orbit({ t: T.line - 0.15, frames: 10, target: [2.9, 1.6, -0.9], dist: 3.6, yaw: -12, pitch: 5, push: 0.04, arc: 1.6 }),
        orbit({ t: T.dost - 0.15, frames: 10, target: [0.2, 1.9, -1.0], dist: 3.6, yaw: 6, pitch: 4, push: 0.05, arc: -1.6 }),
      ],
      actors: {
        chacha: {
          at: [-2.4, 0, -0.5], face: 15,
          track: [
            { t: 13.45, pose: 'crossed', expr: 'angry' },
            { t: T.chacha + 0.1, pose: ['point', { lean: 6 }], expr: 'furious' },
            { t: 14.8, pose: 'push', expr: 'furious' },
          ],
        },
        aunty: { at: [2.6, 0, -0.6], face: -70, track: [{ t: 13.45, pose: 'holdOut', expr: 'bored', hold: { R: 'plate' } }, { t: T.line + 0.6, pose: ['holdOut', { headTurn: 30 }], expr: 'sad' }] },
        cousin: { at: [3.4, 0, -0.35], face: -70, track: [{ t: 13.45, pose: 'holdOut', expr: 'bored', hold: { R: 'plate' } }, { t: T.line + 0.4, pose: 'shrug', expr: 'bored' }] },
        creator: { at: [4.15, 0, -0.1], face: -60, track: [{ t: 13.45, pose: 'holdOut', expr: 'worried', hold: { R: 'plate' } }, { t: T.line + 0.7, pose: ['holdOut', { lean: -5 }], expr: 'dead' }] },
        dost: { at: [0.2, 0, -1.0], face: 0, track: [{ t: 13.45, expr: 'excited' }, ...dance(13.45, 18.8, 0.3, ['armsUp', 'jump', 'cheer', ['mirror', 'pointUp'], 'pointUp'])] },
      },
    },
    { // 18.6 Toh ghar aake, kapde badalne se pehle, paanch minute bolo.
      id: 'ghar', set: 'home', start: 18.6, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 18.45, target: [-1.2, 1.4, -0.6], dist: 4.2, yaw: -14, pitch: 6, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: T.paanch - 0.3, frames: 12, target: [-0.3, 1.9, -1.2], dist: 3.6, yaw: -8, pitch: 2, push: 0.05, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [-2.3, 0, 0.2], face: 60,
          track: [
            { t: 18.45, pose: 'walkA', expr: 'happy' },
            { t: 18.75, pose: 'walkB', at: [-1.9, 0, -0.1] },
            { t: 19.05, pose: 'walkA', at: [-1.5, 0, -0.4] },
            { t: 19.35, pose: 'walkB', at: [-1.1, 0, -0.7] },
            { t: 19.65, pose: 'stand', at: [-0.7, 0, -1.0], face: 20 },
            { t: T.kapde, pose: ['point', { headTurn: -30 }], at: [-0.5, 0, -1.2], face: 10, expr: 'skeptical' },
            { t: 20.85, pose: 'push', expr: 'smug' },
            { t: T.paanch, pose: 'pointUp', expr: 'excited' },
          ],
        },
      },
    },
    { // 22.5 Aaj ki shaadi mein kya hua. Hanste hue, rukte hue, jaise bhi.
      id: 'bolo', set: 'home', start: 22.5, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 22.35, target: [-0.3, 1.6, -1.2], dist: 3.0, yaw: -24, pitch: 4, fov: 58, push: 0.045, arc: 1.6 }),
        orbit({ t: T.rukte - 0.2, frames: 12, target: [-0.3, 1.8, -1.2], dist: 3.4, yaw: -32, pitch: 3, push: 0.045, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.3, 0, -1.3], face: 30,
          track: [
            { t: 22.35, pose: 'wave1', expr: 'happy' },
            { t: 23.1, pose: 'think', expr: 'smug' },
            { t: T.hanste, pose: 'cheer', expr: 'excited' },
            { t: 24.85, pose: 'armsUp', expr: 'happy' },
            { t: T.rukte, pose: ['think', { headTilt: -10 }], expr: 'worried' },
            { t: T.jaise, pose: 'shrug', expr: 'happy' },
          ],
          talk: [[22.5, 24.1], [24.4, 26.8]],
        },
      },
    },
    { // 27.0 Phir ShifuCut pe daal do.
      id: 'import', set: 'app', start: 27.0, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 26.85, target: [0.4, 2.1, -1.0], dist: 5.6, yaw: 14, pitch: 5, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.shifucut + 0.4, frames: 12, target: [0.1, 2.35, -1.4], dist: 4.4, yaw: -6, pitch: 2, push: 0.045, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [1.45, 0, -0.3], face: -35,
          track: [
            { t: 26.85, pose: ['point', { headTurn: -25 }], expr: 'excited' },
            { t: T.daal + 0.2, pose: 'cheer' },
          ],
        },
      },
    },
    { // 29.0 Funny hisse reh jaate hain, umm aur lambe pause kat jaate hain.
      id: 'cut', set: 'app', start: 29.0, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 28.85, target: [0, 1.3, -0.5], dist: 3.7, yaw: 8, pitch: 10, fov: 58, push: 0.04, arc: 2 }),
        orbit({ t: T.kat - 0.2, frames: 10, target: [0, 1.35, -0.6], dist: 4.0, yaw: -6, pitch: 12, push: 0.04, arc: -1.6 }),
      ],
      actors: { creator: { at: [1.45, 0, -0.3], face: -35, track: [{ t: 28.85, pose: 'cheer', expr: 'happy' }, { t: T.umm, pose: 'hips', expr: 'smug' }, { t: T.kat, pose: 'cheer', expr: 'excited' }] } },
    },
    { // 33.8 Captions khud lag jaati hain.
      id: 'caps', set: 'app', start: 33.8, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 33.65, target: [0.2, 2.0, -1.4], dist: 4.4, yaw: 8, pitch: 2, fov: 58, push: 0.06, arc: -1.8 }),
      ],
      actors: { creator: { at: [1.45, 0, -0.6], face: -30, track: [{ t: 33.65, pose: ['pointUp', { headTurn: -30 }], expr: 'happy' }, { t: T.lag, pose: 'cheer', expr: 'excited' }] } },
    },
    { // 35.6 Aur subah tak... sabse zyada share hone wali reel tumhari hogi.
      id: 'share', set: 'app', start: 35.6, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 35.45, target: [0, 2.6, -1.5], dist: 4.6, yaw: -6, pitch: 0, fov: 58, push: 0.05, arc: 1.6 }),
        orbit({ t: T.tumhari - 0.3, frames: 12, target: [0.2, 2.1, -1.2], dist: 5.4, yaw: 8, pitch: 3, push: 0.05, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [1.45, 0, -0.5], face: -30,
          track: [
            { t: 35.45, pose: ['think', { headTurn: -30 }], expr: 'smug' },
            { t: T.share, pose: 'shock', expr: 'surprised' },
            { t: T.tumhari, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 40.4 Bas paanch minute, shaadi se lautke.
      id: 'bas', set: 'wedding', start: 40.4, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 40.25, target: [-0.4, 1.9, 0.0], dist: 3.6, yaw: 6, pitch: 4, fov: 58, push: 0.05, arc: -1.8 }),
        orbit({ t: T.shaadiSe - 0.2, frames: 12, target: [-0.2, 2.0, -0.6], dist: 4.6, yaw: -4, pitch: 3, push: 0.05, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.1, 0, 0.0], face: -10,
          track: [
            { t: 40.25, pose: 'pointFwd', expr: 'happy' },
            { t: T.bas + 0.3, pose: ['mirror', 'pointUp'], expr: 'excited' },
            { t: T.shaadiSe, pose: 'wave1', expr: 'happy' },
            { t: 42.6, pose: 'wave2' },
          ],
        },
        dost: { at: [-1.6, 0, -1.6], face: 20, track: dance(40.25, 43.4, 0.38) },
        aunty: { at: [1.5, 0, -1.8], face: -20, track: dance(40.25, 43.4, 0.42, ['cheer', 'armsUp'], 1) },
      },
    },
    { // 43.2 Yeh video save kar lo taaki bhool na jao, aur comment mein SHAADI likho.
      id: 'cta', set: 'wedding', start: 43.2, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 43.05, target: [0.5, 2.0, -0.2], dist: 4.0, yaw: 8, pitch: 2, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.comment, frames: 14, target: [0, 2.6, -2.6], dist: 6.4, yaw: 2, pitch: -2, push: 0.06, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.55, 0, 0.0], face: -10,
          track: [
            { t: 43.05, pose: 'pointFwd', expr: 'happy' },
            { t: T.save, pose: ['mirror', 'pointUp'], expr: 'excited' },
            { t: 45.4, pose: 'pointFwd', expr: 'smug' },
            { t: T.keyword, pose: 'cheer', expr: 'happy' },
          ],
        },
        dost: { at: [-1.6, 0, -1.8], face: 20, track: dance(43.05, 48.3, 0.38) },
        aunty: { at: [1.9, 0, -2.0], face: -20, track: dance(43.05, 48.3, 0.42, ['cheer', 'armsUp'], 1) },
        cousin: { at: [-0.4, 0, -2.4], face: 0, track: dance(43.05, 48.3, 0.4, ['armsUp', 'cheer'], 1) },
      },
    },
  ],

  fx: [
    fx.flash({ t: T.kahaniyan, frames: 4, strength: 0.25, bloom: 0.5, color: '#fff2c0' }),
    fx.flash({ t: T.tumhari, frames: 4, strength: 0.3, bloom: 0.5, color: '#fff2c0' }),
    fx.flash({ t: T.keyword, frames: 4, strength: 0.4, bloom: 0.6, color: '#ffd6ec' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 18.6, gainDb: -6 }, { t: 27.0, gainDb: 0 }, { t: 40.4, gainDb: -4 }, { t: T.keyword, gainDb: 0 }] },
    sfx: [
      { t: 0.1, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.record - 0.25, file: 'audio/shutter.wav', peakDb: -22 },
      { t: 3.45, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.baraat, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.sangeet, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.gaane, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.kahani, file: 'audio/bubble.wav', peakDb: -21 },
      { t: T.nahi, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.kahaniyan, file: 'audio/sparkle.wav', peakDb: -19 },
      { t: T.chacha + 0.1, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.line - 0.15, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.line, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.dost - 0.15, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.doBaje, file: 'audio/bell.wav', peakDb: -21 },
      { t: 18.45, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.paanch, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.aaj + 0.3, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.hanste, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.rukte, file: 'audio/click.wav', peakDb: -22 },
      { t: T.jaise, file: 'audio/pop.wav', peakDb: -22 },
      { t: 26.85, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.daal + 0.3, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.funny, file: 'audio/sparkle.wav', peakDb: -24 },
      { t: T.umm, file: 'audio/click.wav', peakDb: -24 },
      { t: T.lambe, file: 'audio/click.wav', peakDb: -24 },
      { t: T.kat, file: 'audio/snip.wav', peakDb: -18 },
      { t: T.kat + 0.04, file: 'audio/poof.wav', peakDb: -21 },
      { t: T.captions, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: T.share, file: 'audio/whoosh.wav', peakDb: -22 },
      { t: T.tumhari, file: 'audio/boom.wav', peakDb: -13 },
      { t: 40.25, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.bas + 0.3, file: 'audio/ding.wav', peakDb: -21 },
      { t: T.save, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.keyword, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
