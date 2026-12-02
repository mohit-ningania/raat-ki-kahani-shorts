// "GTA VI aate hi..." (keyword GTA6). Voiceover: ElevenLabs Rudra, 48.2 s.
// Pilot of the upgraded style: shared helpers in ../_pro/pro.js (see ../_pro/README.md).
// Original neon city: no GTA logos, fonts, characters or HUD are copied.
//   node engine/render.mjs videos/gta6
import { defineVideo, Set3D, world, fx, orbit, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, win, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, ink, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json)
const T = {
  gta: 0.0, aate: 0.7, internet: 1.88, clips: 3.56, baarish: 3.98, hogi: 4.33,
  wahi1: 5.235, car: 5.71, chase: 5.99, wahi2: 6.48, explosion: 7.11, wahi3: 8.0, bro: 8.51, dekh: 8.81,
  toh: 9.65, alag: 10.52, dikhegi: 11.1,
  raaz: 12.12, gameplay: 12.35, nahi: 13.12, tumhare: 13.9, reaction: 14.43,
  jab: 15.6, chillaate: 16.24, hanste: 17.31, bolte: 18.1, ruk: 18.75, ho: 19.26,
  bas: 19.97, facecam: 20.23, on: 20.83, khelo: 21.78,
  teen: 22.76, recording: 23.47, shifu: 23.92, daalo: 24.57,
  woh: 25.24, sabse: 25.98, paagal: 26.34, line: 26.71, dhoondh: 27.08, hook: 27.89, bana: 28.12,
  lambi: 29.65, chuppi: 30.11, broRuk: 30.85, wale: 31.4, kat: 32.33,
  captions: 33.74, lag: 34.24, jaate: 34.55,
  minutes: 35.38, reel: 36.02, ready: 36.21,
  baaki: 37.07, clip: 37.63, daalenge: 37.84, tum: 38.76, kahani: 38.99, daaloge: 39.51,
  game: 40.47, same: 41.38, reaction2: 42.31, sirf: 42.84, tumhara: 43.16,
  yeh: 44.38, save: 44.96, comment: 46.12, key: 47.01, end: 47.9,
};

const PINK = '#ff2bd6', CYAN = '#20e3ff', YEL = '#f5ff3b', VIO = '#7c5cff', RED = '#ff3b4a', INKC = '#141428';

// ---------------------------------------------------------------- 2D drawings (screens, thumbnails)
function drawCityThumb(g, w, h, { grey = false, boom = false } = {}) {
  const c = (a, b) => (grey ? b : a);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, c('#1a0b3a', '#2a2a30')); gr.addColorStop(1, c('#ff2bd6', '#6a6a70'));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const r = mulberry32(4);
  for (let i = 0; i < 9; i++) { const bw = w * (0.08 + r() * 0.08), bh = h * (0.25 + r() * 0.4), x = i * w * 0.12 - 10; g.fillStyle = c('#0b0620', '#1c1c20'); g.fillRect(x, h * 0.78 - bh, bw, bh); g.fillStyle = c(i % 2 ? '#20e3ff' : '#f5ff3b', '#8a8a90'); for (let k = 0; k < 4; k++) g.fillRect(x + bw * 0.25, h * 0.78 - bh + 10 + k * bh * 0.2, bw * 0.15, bh * 0.06); }
  g.fillStyle = c('#121226', '#18181c'); g.fillRect(0, h * 0.78, w, h * 0.22);
  if (boom) {
    const R = g.createRadialGradient(w * 0.55, h * 0.6, 4, w * 0.55, h * 0.6, h * 0.5); R.addColorStop(0, '#ffffff'); R.addColorStop(0.25, c('#ffe066', '#dddddd')); R.addColorStop(0.6, c('#ff6a1a', '#888888')); R.addColorStop(1, 'rgba(255,80,0,0)');
    g.fillStyle = R; g.fillRect(0, 0, w, h);
  } else {
    g.fillStyle = c('#ff3b4a', '#9a9a9a'); rr(g, w * 0.3, h * 0.68, w * 0.36, h * 0.12, 14); g.fill(); rr(g, w * 0.38, h * 0.6, w * 0.18, h * 0.1, 10); g.fill();
    g.fillStyle = INKC; g.beginPath(); g.arc(w * 0.38, h * 0.81, h * 0.05, 0, 7); g.arc(w * 0.6, h * 0.81, h * 0.05, 0, 7); g.fill();
    g.strokeStyle = c('#ffffff', '#bbbbbb'); g.lineWidth = 6; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(w * 0.05, h * (0.66 + k * 0.04)); g.lineTo(w * 0.25, h * (0.66 + k * 0.04)); g.stroke(); }
  }
}
function drawPlay(g, w, h, a = 0.9) { g.fillStyle = `rgba(0,0,0,${0.45 * a})`; g.beginPath(); g.arc(w / 2, h * 0.45, h * 0.16, 0, 7); g.fill(); g.fillStyle = `rgba(255,255,255,${a})`; g.beginPath(); g.moveTo(w * 0.47, h * 0.36); g.lineTo(w * 0.57, h * 0.45); g.lineTo(w * 0.47, h * 0.54); g.fill(); }
function drawGamerFace(g, cx, cy, R, { mood = 'laugh', grey = false } = {}) {
  g.lineWidth = R * 0.08; g.strokeStyle = INKC;
  g.fillStyle = grey ? '#9a9aa4' : '#7c3aed'; rr(g, cx - R * 1.1, cy + R * 0.75, R * 2.2, R * 1.6, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = grey ? '#dcdce0' : '#fbfaf5'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#1d1330'; g.beginPath(); g.arc(cx, cy - R * 0.1, R * 1.02, Math.PI * 1.08, Math.PI * 1.92); g.fill();
  g.strokeStyle = '#16161e'; g.lineWidth = R * 0.16; g.beginPath(); g.arc(cx, cy, R * 1.12, Math.PI * 1.05, Math.PI * 1.95); g.stroke();
  for (const s of [-1, 1]) { g.fillStyle = '#16161e'; rr(g, cx + s * R * 1.12 - R * 0.2, cy - R * 0.32, R * 0.4, R * 0.64, R * 0.15); g.fill(); g.fillStyle = grey ? '#bbbbbb' : PINK; rr(g, cx + s * R * 1.12 - R * 0.1, cy - R * 0.2, R * 0.2, R * 0.4, R * 0.08); g.fill(); }
  g.fillStyle = INKC; g.strokeStyle = INKC; g.lineWidth = R * 0.09; g.lineCap = 'round';
  if (mood === 'laugh') {
    for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.1, R * 0.14, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    g.beginPath(); g.moveTo(cx - R * 0.45, cy + R * 0.25); g.quadraticCurveTo(cx, cy + R * 0.95, cx + R * 0.45, cy + R * 0.25); g.closePath(); g.fill();
    g.fillStyle = '#ff7a9a'; g.beginPath(); g.ellipse(cx, cy + R * 0.55, R * 0.18, R * 0.1, 0, 0, 7); g.fill();
  } else if (mood === 'shout') {
    for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.12, R * 0.1, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx + s * R * 0.55, cy - R * 0.4); g.lineTo(cx + s * R * 0.18, cy - R * 0.28); g.stroke(); }
    g.beginPath(); g.ellipse(cx, cy + R * 0.45, R * 0.28, R * 0.3, 0, 0, 7); g.fill();
  } else {
    for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.1, R * 0.1, 0, 7); g.fill(); }
    g.beginPath(); g.moveTo(cx - R * 0.25, cy + R * 0.4); g.lineTo(cx + R * 0.25, cy + R * 0.4); g.stroke();
  }
}
function drawBubble(g, x, y, w, h, s, { bg = '#ffffff', fg = INKC } = {}) {
  g.fillStyle = INKC; rr(g, x - 6, y - 6, w + 12, h + 12, h * 0.4); g.fill();
  g.fillStyle = bg; rr(g, x, y, w, h, h * 0.36); g.fill();
  g.beginPath(); g.moveTo(x + w * 0.2, y + h - 2); g.lineTo(x + w * 0.12, y + h * 1.45); g.lineTo(x + w * 0.38, y + h - 2); g.fill();
  txt(g, s, x + w / 2, y + h / 2 + 3, fit(g, s, h * 0.62, w * 0.86), fg);
}
const screenDraw = (kind, grey = false) => (g, w, h) => {
  if (kind === 'chase') { drawCityThumb(g, w, h, { grey }); drawPlay(g, w, h, 0.6); }
  else if (kind === 'boom') drawCityThumb(g, w, h, { grey, boom: true });
  else if (kind === 'bro') { drawCityThumb(g, w, h, { grey }); g.fillStyle = 'rgba(10,5,30,0.45)'; g.fillRect(0, 0, w, h); drawGamerFace(g, w * 0.3, h * 0.55, h * 0.2, { mood: 'shout', grey }); drawBubble(g, w * 0.5, h * 0.18, w * 0.44, h * 0.26, 'BRO DEKH!', { bg: grey ? '#dddddd' : YEL }); }
  g.lineWidth = 10; g.strokeStyle = grey ? '#555' : INKC; g.strokeRect(5, 5, w - 10, h - 10);
};

// ---------------------------------------------------------------- city pieces
function car(color, { light = '#ffffff', tail = '#ff2b3b', bar = false } = {}) {
  const g = new THREE.Group();
  const body = world.box({ size: [1.5, 0.42, 3.0], at: [0, 0.48, 0], color }); g.add(body);
  const cab = world.box({ size: [1.25, 0.38, 1.4], at: [0, 0.86, -0.15], color: '#1b1633' }); g.add(cab);
  const glass = world.box({ size: [1.27, 0.24, 1.2], at: [0, 0.88, -0.15], material: neon('#5fb0ff', 0.35) }); g.add(glass);
  for (const [x, z] of [[-0.72, 1.0], [0.72, 1.0], [-0.72, -1.0], [0.72, -1.0]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 16), toon('#14121c')); wh.rotation.z = Math.PI / 2; wh.position.set(x, 0.28, z); g.add(wh); }
  ink(g, 0.02);
  for (const s of [-1, 1]) {
    g.add(world.box({ size: [0.3, 0.1, 0.04], at: [s * 0.5, 0.52, 1.51], material: neon(light, 3), shadow: false }));
    g.add(world.box({ size: [0.36, 0.08, 0.04], at: [s * 0.5, 0.56, -1.51], material: neon(tail, 2.6), shadow: false }));
    g.add(halo(light, 0.9, 0.6, [s * 0.5, 0.52, 1.6]));
    g.add(halo(tail, 0.7, 0.55, [s * 0.5, 0.56, -1.6]));
  }
  let lb = null;
  if (bar) { lb = [world.box({ size: [0.36, 0.1, 0.24], at: [-0.2, 1.1, -0.15], material: neon('#ff2040', 3), shadow: false }), world.box({ size: [0.36, 0.1, 0.24], at: [0.2, 1.1, -0.15], material: neon('#2060ff', 3), shadow: false })]; lb.forEach((m) => g.add(m)); }
  g.userData.bar = lb;
  return g;
}
function building(w, h, d, color, seed) {
  const g = new THREE.Group();
  const b = world.box({ size: [w, h, d], at: [0, h / 2, 0], color, shadow: false }); g.add(b);
  const r = mulberry32(seed);
  g.add(world.box({ size: [w + 0.2, 0.25, d + 0.2], at: [0, h, 0], color: '#0c0a18', shadow: false }));
  if (r() > 0.4) g.add(world.box({ size: [0.9, 0.8, 0.9], at: [(r() - 0.5) * w * 0.5, h + 0.5, (r() - 0.5) * d * 0.5], color: '#1a1530', shadow: false }));
  return g;
}

// ---------------------------------------------------------------- SET: neon city at night (street runs along -Z)
function city() {
  const set = new Set3D({
    background: '#07081a', fog: { color: '#160b2e', density: 0.028 },
    grade: { vignette: 0.34, vignetteColor: '#05020f', saturation: 1.12, contrast: 1.05 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#ece4ff',
  });
  // sky gradient
  set.add(world.sky({ top: '#05040f', bottom: '#3a1450', clouds: 0, radius: 160 }));
  // road + sidewalks
  const road = world.quad({ size: [8, 160], at: [0, 0, -40], rot: [-Math.PI / 2, 0, 0], material: toon('#151528') }); road.receiveShadow = true; set.add(road);
  for (const s of [-1, 1]) {
    set.add(world.box({ size: [2.4, 0.16, 160], at: [s * 5.2, 0.08, -40], color: '#26233e', shadow: false }));
    set.add(world.box({ size: [0.08, 0.17, 160], at: [s * 4.0, 0.085, -40], material: neon(s < 0 ? PINK : CYAN, 0.9), shadow: false }));
  }
  for (let z = 8; z > -80; z -= 3) set.add(world.quad({ size: [0.14, 1.3], at: [0, 0.012, z], rot: [-Math.PI / 2, 0, 0], material: neon('#e8e8ff', 0.7) }));
  // wet-road reflections: soft stretched glows under the signs and lamps
  const refl = [[-2.9, -10, PINK], [2.9, -18, CYAN], [-2.9, -26, YEL], [2.8, -6, VIO], [0, -14.2, PINK], [2.9, -31, PINK]];
  refl.forEach(([x, z, c]) => set.add(glowQuad(1.0, 5.5, c, 0.45, { at: [x, 0.02, z + 1.2], rot: [-Math.PI / 2, 0, 0] })));
  // buildings both sides + emissive windows (one InstancedMesh)
  const r = mulberry32(11);
  const winGeo = new THREE.PlaneGeometry(0.46, 0.62);
  const winMat = new THREE.MeshBasicMaterial({ toneMapped: false });
  const WMAX = 2600; const wins = new THREE.InstancedMesh(winGeo, winMat, WMAX); wins.frustumCulled = false;
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), C = new THREE.Color();
  const palette = ['#ffd27a', '#20e3ff', '#ff6ad5', '#9f8cff', '#fff3dc'];
  let nw = 0; const flick = [];
  for (const side of [-1, 1]) {
    for (let z = 6; z > -76;) {
      const d = 5 + r() * 5, w = 6, h = 7 + r() * 16;
      const b = building(w, h, d, ['#1c1638', '#221a44', '#171a3a', '#2a1840'][Math.floor(r() * 4)], Math.floor(r() * 1000));
      b.position.set(side * (6.6 + w / 2), 0, z - d / 2); set.add(b);
      const fx0 = side * 6.58; Q.setFromEuler(new THREE.Euler(0, -side * Math.PI / 2, 0));
      for (let zz = z - 0.7; zz > z - d + 0.5; zz -= 1.05) for (let y = 1.6; y < h - 0.8; y += 1.15) {
        if (nw >= WMAX || r() < 0.38) continue;
        V.set(fx0, y, zz); wins.setMatrixAt(nw, M.compose(V, Q, S1));
        const k = r(); C.set(palette[Math.floor(k * palette.length)]).multiplyScalar(0.35 + r() * 0.9); wins.setColorAt(nw, C);
        if (r() < 0.06) flick.push([nw, C.clone()]);
        nw++;
      }
      z -= d + 0.3;
    }
  }
  wins.count = nw; set.add(wins);
  // end-of-street tower with the 3x3 wall of screens (faces +Z)
  set.add(world.box({ size: [16, 20, 4], at: [0, 10, -36], color: '#1a1436', shadow: false }));
  const WALL = { x: [-3.5, 0, 3.5], y: [10.6, 8.4, 6.2], z: -33.9 };
  const texCache = {};
  const screenMat = (kind, grey) => { const key = kind + grey; if (!texCache[key]) texCache[key] = world.flat({ map: world.drawnTexture(512, 288, screenDraw(kind, grey)) }); return texCache[key]; };
  const wall = [];
  for (const y of WALL.y) for (const x of WALL.x) {
    const screens = {};
    for (const [k, grey] of [['chase', false], ['boom', false], ['bro', false], ['chase', true], ['bro', true]]) { const q = world.quad({ size: [3.2, 1.8], at: [x, y, WALL.z], material: screenMat(k, grey) }); q.visible = false; set.add(q); screens[k + (grey ? 'G' : '')] = q; }
    set.add(neonFrame(3.5, 2.1, { color: VIO, at: [x, y, WALL.z - 0.02], intensity: 1.1 }));
    wall.push(screens);
  }
  // the one colourful reel that pops out of the grey wall ("tum kahani daaloge")
  const hero = sign(2.0, 3.4, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a1470'); gr.addColorStop(1, '#ff2bd6'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    drawGamerFace(g, w / 2, h * 0.42, w * 0.22, { mood: 'laugh' });
    rr(g, w * 0.08, h * 0.08, w * 0.84, h * 0.1, 20); g.fillStyle = INKC; g.fill(); txt(g, 'MERI KAHANI', w / 2, h * 0.13, h * 0.05, YEL);
    rr(g, w * 0.1, h * 0.74, w * 0.8, h * 0.09, 20); g.fillStyle = '#ffffff'; g.fill(); txt(g, 'YEH KYA THA!', w / 2, h * 0.785, h * 0.045, INKC);
    g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.strokeRect(7, 7, w - 14, h - 14);
  }, { px: 220, at: [0, 8.4, WALL.z + 0.1], order: 4 });
  set.add(hero);
  const heroHalo = halo(PINK, 6, 0.6, [0, 8.4, WALL.z - 0.1]); heroHalo.renderOrder = 0; set.add(heroHalo);
  // gantry over the road: hook sign, SAVE icon, the GTA6 payoff
  for (const s of [-1, 1]) set.add(world.box({ size: [0.25, 7.4, 0.25], at: [s * 4.4, 3.7, -14], color: '#2a2440' }));
  set.add(world.box({ size: [9.2, 0.3, 0.3], at: [0, 7.3, -14], color: '#2a2440' }));
  const hookSign = neonText('GTA VI ?', { w: 6.0, h: 1.8, color: PINK, at: [0, 6.1, -13.85], intensity: 1.05 }); set.add(hookSign);
  const hookHalo = halo(PINK, 7, 0.55, [0, 6.1, -14.1]); set.add(hookHalo);
  const letters = ['G', 'T', 'A', '6'].map((ch, i) => { const q = neonText(ch, { w: 1.15, h: 1.6, color: i === 3 ? CYAN : PINK, at: [-1.7 + i * 1.13, 6.0, -13.8], intensity: 1.2, px: 200 }); set.add(q); return q; });
  const keyHalo = halo(CYAN, 9, 0.6, [0, 6.1, -14.2]); set.add(keyHalo);
  const saveIcon = sign(1.6, 2.0, (g, w, h) => {
    g.shadowColor = YEL; g.shadowBlur = 24; g.fillStyle = YEL; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill();
    g.shadowBlur = 0; txt(g, 'SAVE', w / 2, h * 0.4, h * 0.14, INKC);
  }, { px: 200, at: [0, 4.4, -13.7], glowI: 0.85, order: 4 });
  set.add(saveIcon);
  // giant reaction billboard on the right facade (faces -X, toward the road)
  const bb = new THREE.Group(); bb.position.set(6.5, 7.2, -21); bb.rotation.y = -Math.PI / 2; set.add(bb);
  const bbFaces = ['laugh', 'shout'].map((mood) => { const q = sign(4.4, 5.2, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#20e3ff'); gr.addColorStop(1, '#7c3aed'); g.fillStyle = gr; g.fillRect(0, 0, w, h); drawGamerFace(g, w / 2, h * 0.45, w * 0.26, { mood }); rr(g, w * 0.1, h * 0.8, w * 0.8, h * 0.1, 24); g.fillStyle = INKC; g.fill(); txt(g, 'SIRF TUMHARA', w / 2, h * 0.85, h * 0.05, YEL); }, { px: 180, glowI: 1.0, order: 2 }); bb.add(q); return q; });
  bb.add(neonFrame(4.8, 5.6, { color: YEL, at: [0, 0, -0.03], intensity: 1.4 }));
  const hearts = P.embers({ center: [5.6, 6.0, -21], size: [0.6, 3, 4], count: 40, rise: 1.4, life: 2.0, color: '#ff5fae', intensity: 2.2, mote: 0.16, seed: 31 });
  set.add(hearts);
  // neon shop signs on the facades
  const shopSigns = [
    ['ARCADE', PINK, [-6.5, 4.2, -10], Math.PI / 2], ['NOODLES', YEL, [6.5, 3.4, -17.5], -Math.PI / 2], ['24/7', CYAN, [-6.5, 5.5, -25], Math.PI / 2],
    ['PLAY', VIO, [6.5, 4.6, -6], -Math.PI / 2], ['HOTEL', PINK, [6.5, 9.5, -29], -Math.PI / 2], ['LIVE', RED, [-6.5, 8.0, -18], Math.PI / 2],
  ].map(([s, c, at, ry], i) => { const q = neonText(s, { w: 3.0, h: 0.9, color: c, at, rot: [0, ry, 0], intensity: 1.1 }); set.add(q); return q; });
  // street lamps with light cones
  for (const z of [-4, -16, -28]) for (const s of [-1, 1]) {
    set.add(world.box({ size: [0.12, 4.2, 0.12], at: [s * 4.1, 2.1, z], color: '#2a2440' }));
    set.add(world.box({ size: [0.9, 0.08, 0.16], at: [s * 3.7, 4.2, z], color: '#2a2440' }));
    set.add(world.box({ size: [0.3, 0.06, 0.12], at: [s * 3.4, 4.15, z], material: neon('#ffe9c0', 2.4), shadow: false }));
    set.add(halo('#ffd9a0', 1.1, 0.5, [s * 3.4, 4.1, z]));
    set.add(fx.lightCone({ at: [s * 3.4, 4.1, z], dir: [0, -1, 0], length: 4.1, radius: 1.3, color: '#ffcf8a', opacity: 0.16, intensity: 1 }));
  }
  // traffic loops + hero chase cars + the car that explodes
  const traffic = [['#2a9df4', 1.7, -1, 0.0], ['#f5c542', 1.7, -1, 0.45], ['#9b5de5', -1.7, 1, 0.2], ['#00c49a', -1.7, 1, 0.7], ['#ef476f', 1.7, -1, 0.75]].map(([c, x, dir, o]) => { const cc = car(c); cc.position.x = x; cc.rotation.y = dir > 0 ? 0 : Math.PI; set.add(cc); return { cc, dir, o }; });
  const same = [0, 1, 2, 3, 4, 5].map((i) => { const cc = car('#8a8aa0'); cc.position.x = i % 2 ? 1.7 : -1.7; cc.rotation.y = i % 2 ? Math.PI : 0; cc.visible = false; set.add(cc); return cc; });
  const heroCar = car('#ff2b4e', { light: '#e8f6ff' }); set.add(heroCar);
  const cop = car('#e8ecff', { bar: true }); set.add(cop);
  const trails = [-0.5, 0.5].map((x) => { const q = glowQuad(0.12, 6, '#ff2b4e', 1.1, { rot: [-Math.PI / 2, 0, 0] }); set.add(q); return [q, x]; });
  const victim = car('#3a86ff'); victim.position.set(-2.4, 0, -22); victim.rotation.y = 0.3; set.add(victim);
  // explosion pieces
  const EX = [-2.4, 1.0, -22];
  const fire = [['#fff6c8', 0.55, 2.6, [0, 0.1, 0]], ['#ffc030', 0.8, 1.8, [0.5, 0.4, 0.2]], ['#ff8a20', 0.9, 1.5, [-0.6, 0.3, -0.1]], ['#ff5a1a', 1.0, 1.2, [0.1, 0.9, -0.3]], ['#ff3d1a', 0.75, 1.1, [-0.3, 1.3, 0.3]], ['#ffb040', 0.6, 1.6, [0.7, 1.1, 0]]].map(([c, s, I, o]) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), world.glow({ color: c, intensity: I, transparent: true, depthWrite: false })); m.userData.s = s; m.userData.o = o; m.visible = false; set.add(m); return m; });
  const smoke = [0, 1, 2, 3, 4].map((i) => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 1), toon('#2b2638')); m.visible = false; set.add(m); return m; });
  set.add(fx.burst({ at: EX, t0: T.explosion, count: 90, speed: 7, gravity: 9, life: 1.3, color: '#ffb347', mote: 0.09, intensity: 3, dir: [0, 1, 0.3], cone: 0.9, seed: 3 }));
  set.add(P.embers({ center: [EX[0], 0.6, EX[2]], size: [3, 0.4, 3], count: 70, rise: 1.6, life: 2.4, color: '#ff8a2a', intensity: 2.6, mote: 0.07, seed: 8 }));
  const fireLight = new THREE.PointLight('#ff7a2a', 0, 18, 1.6); fireLight.position.set(EX[0], 2, EX[2] + 1); set.add(fireLight);
  // clips raining from the sky (identical thumbnails, one InstancedMesh)
  const clipTex = world.drawnTexture(256, 144, screenDraw('chase'));
  const cards = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.6, 0.9), world.flat({ map: clipTex, side: THREE.DoubleSide }), 70); cards.frustumCulled = false; set.add(cards);
  const cr = mulberry32(77); const CP = []; for (let i = 0; i < 70; i++) CP.push([(cr() - 0.5) * 9, cr(), -5 - cr() * 24, cr() * 6.28, 0.6 + cr() * 0.8, cr()]);
  // gantry sparks + payoff confetti + fireworks
  set.add(fx.burst({ at: [0, 6.6, -13.6], t0: 0.02, count: 70, speed: 4, gravity: 8, life: 1.2, color: '#ffd0ff', mote: 0.06, intensity: 3, dir: [0, -0.2, 1], cone: 1, seed: 5 }));
  ['G', 'T', 'A', '6'].forEach((c, i) => set.add(fx.burst({ at: [-1.7 + i * 1.13, 6.3, -13.5], t0: T.key + i * 0.08, count: 40, speed: 3.5, gravity: 7, life: 1.0, color: i === 3 ? '#c8f6ff' : '#ffd0ff', mote: 0.06, intensity: 3, dir: [0, 0.4, 1], cone: 1, seed: 40 + i })));
  set.add(P.confetti({ at: [0, 7.5, -12.5], t0: T.key + 0.1, count: 220, speed: 6, gravity: 3, life: 2.2, seed: 9 }));
  set.add(P.confetti({ at: [0, 5, -11], t0: T.save + 0.05, count: 90, speed: 3.5, gravity: 3, life: 1.6, colors: [YEL, '#ffffff'], size: 0.06, seed: 19 }));
  set.add(P.rain({ center: [0, 5, -14], size: [14, 10, 34], count: 1500, speed: 15, len: 0.4, tilt: 0.12, intensity: 0.85 }));
  set.add(fx.dust({ center: [0, 2.5, -10], size: [8, 4, 16], count: 70, color: '#ffd9ff', mote: 0.03, intensity: 1.1 }));
  // lights (night: low ambient, neon carries the frame)
  set.add(world.ambient({ sky: '#6a5aa8', ground: '#2a1840', intensity: 0.55 }));
  set.add(world.sun({ from: [6, 14, 8], to: [0, 0, -12], color: '#b9a8ff', intensity: 0.3, area: 16, mapSize: 1024 }));

  set.onUpdate((t) => {
    // window flicker + neon shop flicker
    flick.forEach(([i, c], k) => { C.copy(c).multiplyScalar(flicker(t, 100 + k, 3, 0.7) ? 1 : 0.15); wins.setColorAt(i, C); });
    wins.instanceColor.needsUpdate = true;
    shopSigns.forEach((q, i) => { q.visible = i % 3 === 1 ? flicker(t, 50 + i, 9, 0.88) === 1 : true; });
    // traffic (wraps along the street)
    traffic.forEach(({ cc, dir, o }) => { cc.position.z = -72 + (((t * 0.11 + o) % 1)) * 80 * (dir > 0 ? 1 : -1) + (dir > 0 ? 0 : 80); cc.position.y = 0; cc.visible = t < 40.3 || t > 42.3; });
    // "game sabka same": identical grey cars driving in lockstep
    same.forEach((cc, i) => { cc.visible = t > 40.3 && t < 42.3; cc.position.z = 4 - ((t * 9 + (i >> 1) * 9) % 40); if (i % 2) cc.position.z = -36 + ((t * 9 + (i >> 1) * 9) % 40); });
    // hook: hero car rushes toward the camera under the gantry; chase window: away from camera, cop behind
    let hz, hx = 1.0, hry = 0, show = true;
    if (t < 2.0) { hz = -40 + t * 24; hry = 0; }
    else if (t > 5.0 && t < 9.0) { hz = 2 - (t - 5.0) * 15; hx = 0.9 + Math.sin(t * 3) * 0.5; hry = Math.PI + Math.sin(t * 3) * 0.12; }
    else show = false;
    heroCar.visible = show; if (show) { heroCar.position.set(hx, 0.02 + Math.abs(Math.sin(t * 18)) * 0.02, hz); heroCar.rotation.y = hry; }
    cop.visible = t > 5.0 && t < 9.0; if (cop.visible) { cop.position.set(-0.6 + Math.sin(t * 3 - 0.8) * 0.5, 0.02, 2 - (t - 5.0) * 15 + 7); cop.rotation.y = Math.PI + Math.sin(t * 3 - 0.8) * 0.12; const fl = Math.floor(t * 8) % 2; cop.userData.bar[0].visible = fl === 0; cop.userData.bar[1].visible = fl === 1; }
    trails.forEach(([q, x]) => { q.visible = heroCar.visible; q.position.set(heroCar.position.x + x, 0.52, heroCar.position.z + (hry === 0 ? -4.4 : 4.4)); q.rotation.set(-Math.PI / 2, 0, 0); });
    // explosion
    const ea = t - T.explosion;
    fire.forEach((m, i) => { const a = ea - i * 0.04; m.visible = a > 0 && a < 1.2; if (m.visible) { const o = m.userData.o; const s = m.userData.s * E.outBack(clamp01(a / 0.28), 1.5) * (1 + a * 0.6); m.scale.setScalar(s); m.position.set(EX[0] + o[0] * (1 + a), EX[1] + o[1] * (1 + a) + a * 1.4, EX[2] + o[2]); m.rotation.set(a * 2 + i, a * 3, 0); m.material.opacity = clamp01(1.25 - a * 1.1); } });
    smoke.forEach((m, i) => { m.visible = ea > 0.15; if (m.visible) { const a = ea - 0.15; m.position.set(EX[0] + (i - 2) * 0.5 + Math.sin(i) * a * 0.3, EX[1] + 1 + a * (1.4 + i * 0.25), EX[2] + Math.cos(i) * 0.4); m.scale.setScalar(Math.min(2.2, 0.4 + a * 1.1) * (0.8 + (i % 3) * 0.2)); m.rotation.set(a * 0.3 + i, a * 0.2, 0); } });
    fireLight.intensity = ea > 0 ? 40 * Math.exp(-ea * 1.8) * (0.85 + 0.15 * Math.sin(t * 40)) : 0;
    if (ea > 0) { const u = clamp01(ea / 0.9); victim.position.set(-2.4 - u * 1.5, Math.max(0, 4.5 * u * (1 - u) * 1.6), -22 + u * 0.5); victim.rotation.set(0, 0.3 + u * 1.2, u * Math.PI * 1.1); }
    else { victim.position.set(-2.4, 0, -22); victim.rotation.set(0, 0.3, 0); }
    // clips rain (1.8 - 5.4)
    cards.visible = t > 1.7 && t < 5.6;
    if (cards.visible) {
      CP.forEach(([x, o, z, ph, sp, k], i) => {
        const fallT = (t - 1.7) * sp * 4 + o * 14; const y = 14 - (fallT % 16);
        V.set(x, Math.max(0.05 + i * 0.002, y), z); Q.setFromEuler(new THREE.Euler(y > 0.1 ? t * 2 * sp + ph : -Math.PI / 2, ph + t * (y > 0.1 ? 1.3 : 0), y > 0.1 ? Math.sin(t * 3 + ph) * 0.6 : 0));
        const s = t > 5.2 ? Math.max(0.001, 1 - (t - 5.2) * 3) : 1; S1.setScalar(s);
        cards.setMatrixAt(i, M.compose(V, Q, S1));
      });
      S1.set(1, 1, 1); cards.instanceMatrix.needsUpdate = true;
    }
    // hook sign: ignite at 0, then off once we leave the hook
    const hk = ignite(t, 0.05, 0.4, 7) * (t < 9 ? flicker(t, 2, 6, 0.93) : 0) * (t < 44 ? 1 : 0);
    hookSign.visible = hk > 0 && t < 44; hookHalo.visible = hookSign.visible;
    hookSign.scale.setScalar(t < 0.5 ? 0.8 + 0.2 * E.outBack(seg(t, 0.05, 0.4), 3) : 1);
    // wall of screens: chase -> boom -> bro dekh (5.2-9.6); grey + hero reel later
    wall.forEach((sc, i) => {
      for (const k in sc) sc[k].visible = false;
      if (t < 9.8) { const k = t < T.explosion ? 'chase' : t < T.wahi3 ? 'boom' : 'bro'; sc[k].visible = true; }
      else if (t > 36.5 && t < 40.5) sc[i % 2 ? 'chaseG' : 'broG'].visible = !(i === 4 && t > T.tum);
      else sc.chase.visible = true;
    });
    const hu = seg(t, T.tum, T.tum + 0.5);
    hero.visible = t > T.tum && t < 40.6; hero.position.set(0, 8.4 - hu * 0.6, WALL.z + 0.1 + E.outBack(hu, 1.6) * 5); hero.scale.setScalar(0.55 + 0.45 * E.outBack(hu, 2)); hero.rotation.z = bob(t, 0.05, 0.8);
    heroHalo.visible = hero.visible; heroHalo.position.copy(hero.position).add(V.set(0, 0, -0.2)); heroHalo.scale.setScalar(5 + 2 * Math.sin(t * 5));
    // billboard: laugh / shout alternating
    const lf = Math.floor(t * 5) % 2; bbFaces[0].visible = lf === 0; bbFaces[1].visible = lf === 1;
    hearts.object.visible = t > T.sirf;
    // SAVE icon drops in; GTA6 letters ignite one by one
    setS(saveIcon, t > T.save - 0.05 ? E.outBack(seg(t, T.save - 0.05, T.save + 0.3), 2.5) * popOut(t, T.comment) : 0); saveIcon.position.y = 4.4 + (t > T.save ? P.squash(t, T.save + 0.25, -0.2)[1] * 0.1 - 0.1 : 0) + bob(t, 0.06, 0.7);
    letters.forEach((q, i) => { const t0 = T.key + i * 0.08; q.visible = t > t0 && ignite(t, t0, 0.18, 20 + i) > 0; q.scale.setScalar(t > t0 ? 0.6 + 0.4 * E.outBack(seg(t, t0, t0 + 0.25), 3) : 1); });
    keyHalo.visible = t > T.key; keyHalo.scale.setScalar(8 + Math.sin(t * 6) * 0.8);
  });
  return set;
}

// ---------------------------------------------------------------- SET: gamer room (RGB, monitor, facecam)
function room() {
  const set = new Set3D({
    background: '#120a24', fog: { color: '#1c1036', density: 0.035 },
    grade: { vignette: 0.36, vignetteColor: '#07031a', saturation: 1.1, contrast: 1.04 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#f6f0ff',
  });
  set.add(world.room({ w: 6, h: 3.4, d: 6, wall: { map: world.paintedTexture({ base: '#2a1d52', count: 260, seed: 4 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#2a2238', planks: 5 }), tile: 2.2 }, ceiling: { color: '#1a1230' }, open: ['front'] }));
  // RGB LED strips (hue cycles)
  const leds = [glowQuad(5.8, 0.08, '#ff2bd6', 2.2, { at: [0, 3.25, -2.95], soft: false }), glowQuad(5.8, 0.08, '#ff2bd6', 2.2, { at: [0, 0.06, -2.95], soft: false }), glowQuad(1.6, 0.05, '#ff2bd6', 2.4, { at: [0.35, 0.66, 1.21], soft: false })];
  leds.forEach((q) => set.add(q));
  const wallGlow = glowQuad(5.8, 2.2, '#ff2bd6', 0.25, { at: [0, 2.2, -2.94] }); set.add(wallGlow);
  // back wall: neon poster, shelf with figures, city window
  set.add(neonText('LEVEL UP', { w: 2.0, h: 0.6, color: CYAN, at: [-1.4, 2.5, -2.93], intensity: 1.6 }));
  set.add(world.box({ size: [1.4, 0.05, 0.3], at: [1.5, 1.95, -2.85], color: '#3a2d60' }));
  [[1.0, PINK], [1.35, YEL], [1.7, CYAN], [2.0, VIO]].forEach(([x, c]) => { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.14, 4, 10), toon(c)); m.position.set(x, 2.1, -2.85); set.add(m); });
  const winSky = sign(1.6, 1.0, (g, w, h) => { drawCityThumb(g, w, h); g.lineWidth = 12; g.strokeStyle = '#3a2d60'; g.strokeRect(0, 0, w, h); g.fillStyle = '#3a2d60'; g.fillRect(w / 2 - 6, 0, 12, h); }, { px: 220, at: [1.5, 2.7, -2.94], glowI: 0.75 });
  set.add(winSky);
  // desk, monitor (screen faces the gamer, -Z), webcam, mic
  set.add(world.box({ size: [1.9, 0.06, 0.75], at: [0.35, 0.74, 1.0], color: '#1d1730' }));
  for (const x of [-0.5, 1.2]) set.add(world.box({ size: [0.06, 0.72, 0.6], at: [x, 0.36, 1.0], color: '#14101f' }));
  const MON = new THREE.Group(); MON.position.set(0.35, 1.26, 1.12); MON.rotation.y = Math.PI; set.add(MON);
  MON.add(world.box({ size: [1.3, 0.78, 0.06], at: [0, 0, 0.02], color: '#0e0c16' }));
  MON.add(world.box({ size: [0.08, 0.5, 0.08], at: [0, -0.5, 0.08], color: '#0e0c16' }));
  const gameplay = [0, 1].map((k) => { const q = sign(1.2, 0.68, (g, w, h) => { drawCityThumb(g, w, h, { boom: k === 1 }); txt(g, 'LIVE', w * 0.1, h * 0.1, h * 0.08, '#fff', { stroke: RED, sw: 10 }); }, { px: 300, at: [0, 0, 0.056], glowI: 0.9, order: 1 }); MON.add(q); return q; });
  const monX = P.sign(0.8, 0.6, (g, w, h) => { g.lineCap = 'round'; g.strokeStyle = INKC; g.lineWidth = w * 0.2; g.beginPath(); g.moveTo(w * 0.15, h * 0.12); g.lineTo(w * 0.85, h * 0.88); g.moveTo(w * 0.85, h * 0.12); g.lineTo(w * 0.15, h * 0.88); g.stroke(); g.strokeStyle = RED; g.lineWidth = w * 0.13; g.stroke(); }, { px: 220, at: [0, 0, 0.062], order: 3 });
  MON.add(monX);
  const cam = new THREE.Group(); cam.position.set(0.35, 1.72, 1.1); set.add(cam);
  cam.add(world.box({ size: [0.34, 0.16, 0.12], color: '#a8a4bc' }));
  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 20), neon(CYAN, 1.0)); lensRing.position.z = -0.065; cam.add(lensRing);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.03, 16), toon('#0a0a10')); lens.rotation.x = Math.PI / 2; lens.position.z = -0.06; cam.add(lens);
  const recLed = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), neon('#ff2040', 3.2)); recLed.position.set(0.09, 0.03, -0.055); cam.add(recLed);
  const recHalo = halo('#ff2040', 0.3, 0.6, [0.09, 0.03, -0.08]); cam.add(recHalo);
  const micArm = new THREE.Group(); micArm.position.set(1.15, 0.78, 0.95); set.add(micArm);
  micArm.add(world.box({ size: [0.04, 0.55, 0.04], at: [0, 0.27, 0], color: '#16141e' }));
  const micH = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.12, 4, 10), toon('#2a2838')); micH.position.set(0.05, 0.6, -0.2); micH.rotation.x = 0.6; micArm.add(micH);
  // gaming chair (seat top 0.42 for the default character size)
  const chair = new THREE.Group(); chair.position.set(0, 0, -0.1); set.add(chair);
  chair.add(world.box({ size: [0.62, 0.1, 0.58], at: [0, 0.37, 0], color: '#16141e' }));
  chair.add(world.box({ size: [0.6, 1.05, 0.12], at: [0, 0.95, -0.32], color: '#16141e' }));
  chair.add(world.box({ size: [0.12, 1.0, 0.13], at: [0, 0.95, -0.31], material: neon(PINK, 1.2), shadow: false }));
  chair.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), toon('#16141e')).translateY(0.17));
  // overlays: ? / X / facecam frame / HAHA / ... / shout lines
  const qMark = neonText('?', { w: 1.0, h: 1.2, color: YEL, at: [-0.85, 2.35, -0.6], intensity: 2.0 }); set.add(qMark);
  const camFrame = new THREE.Group(); camFrame.position.set(0, 1.22, 0.42); camFrame.rotation.y = -0.6; set.add(camFrame);
  camFrame.add(neonFrame(1.05, 0.9, { color: RED, intensity: 0.6 }));
  camFrame.add(pill(0.62, 0.2, 'REC  FACECAM', { at: [0, 0.52, 0.01], bg: RED, rim: '#5a1020' }));
  const haha = ['HAHA!', 'LOL', 'HAHAHA'].map((s, i) => { const q = pill(0.75 + i * 0.15, 0.26, s, { at: [[-0.75, 0.75, -0.55][i], [2.2, 2.45, 2.75][i], 0.1], bg: [YEL, CYAN, PINK][i], fg: INKC }); set.add(q); return q; });
  const dots = pill(0.5, 0.24, '. . .', { at: [-0.45, 1.95, 0.3], bg: '#2c1d5a', fg: '#ffffff', rim: '#cbbcff' }); set.add(dots);
  const shout = sign(1.6, 1.6, (g, w, h) => { g.strokeStyle = YEL; g.lineCap = 'round'; g.lineWidth = 16; for (let i = 0; i < 9; i++) { const a = -Math.PI + 0.2 + i * 0.34; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * w * 0.24, h / 2 + Math.sin(a) * h * 0.24); g.lineTo(w / 2 + Math.cos(a) * w * 0.47, h / 2 + Math.sin(a) * h * 0.47); g.stroke(); } }, { px: 200, at: [0, 1.75, -0.15], glowI: 0.7, order: 3 });
  set.add(shout);
  const onPill = pill(0.5, 0.2, 'ON', { at: [0.35, 1.95, 1.0], rot: [0, Math.PI, 0], bg: '#2fd16f', fg: INKC }); set.add(onPill);
  set.add(fx.burst({ at: [0, 1.7, -0.3], t0: T.chillaate, count: 40, speed: 2.6, gravity: 3, life: 0.8, color: '#fff27a', mote: 0.04, intensity: 1.5, dir: [0, 0.4, 1], cone: 1, seed: 6 }));
  set.add(fx.burst({ at: [0, 1.5, 0.1], t0: T.reaction, count: 30, speed: 2.0, gravity: 1.5, life: 0.9, color: '#ffc8f0', mote: 0.04, intensity: 1.4, dir: [0, 0.3, 1], cone: 1.2, seed: 12 }));
  set.add(fx.burst({ at: [0.35, 1.72, 1.0], t0: T.facecam + 0.05, count: 24, speed: 1.4, gravity: 1, life: 0.6, color: '#ff8090', mote: 0.025, intensity: 1.4, dir: [0, 0, -1], cone: 1, seed: 16 }));
  // light: monitor glow on the gamer, magenta rim from the LEDs
  set.add(world.ambient({ sky: '#8a78d8', ground: '#2a1840', intensity: 0.5 }));
  set.add(world.spot({ from: [0.35, 1.4, 1.3], to: [0, 1.2, 0], color: '#8fd8ff', intensity: 0.45, angle: 55, penumbra: 0.7, mapSize: 1024 }));
  const rim = new THREE.DirectionalLight('#ff2bd6', 1.2); rim.position.set(-1, 3, -3); set.add(rim);
  set.add(fx.dust({ center: [0, 2.2, -1.6], size: [5, 1.6, 2], count: 40, color: '#d8c8ff', mote: 0.02, intensity: 1.0 }));

  const frozen = (t) => (t > T.ruk && t < 19.9 ? T.ruk : t);
  set.onUpdate((t0) => {
    const t = frozen(t0);
    const hue = 0.72 + 0.2 * Math.sin(t * 0.7);   // magenta <-> violet <-> blue only
    leds.forEach((q, i) => q.material.color.setHSL((hue + i * 0.08) % 1, 1, 0.55).multiplyScalar(t0 > T.khelo ? 2.6 + Math.sin(t0 * 10) : 2.2));
    wallGlow.material.color.setHSL(hue, 1, 0.5).multiplyScalar(0.16);
    rim.color.setHSL(hue, 0.9, 0.62);
    gameplay[0].visible = !(t > 15.5 && t < 17.2 && Math.floor(t * 6) % 2 === 0); gameplay[1].visible = !gameplay[0].visible;
    setS(monX, t > T.nahi && t < 14.0 ? pop(t, T.nahi, 0.25) : 0);
    const recOn = t0 < T.facecam ? Math.floor(t0 * 2) % 2 === 0 && t0 > 13.8 : true;
    recLed.visible = recOn; recHalo.visible = recOn; recHalo.scale.setScalar(t0 > T.facecam ? 0.32 + 0.08 * Math.sin(t0 * 8) : 0.22);
    setS(qMark, win(t, T.dikhegi, 12.15)); qMark.rotation.z = bob(t, 0.12, 1.4); qMark.position.y = 2.35 + bob(t, 0.06, 0.9);
    setS(camFrame, t > T.tumhare - 0.1 && t < 15.5 ? pop(t, T.tumhare - 0.1, 0.3) : 0);
    haha.forEach((q, i) => { setS(q, t > 17.2 && t < 18.1 ? pop(t, T.hanste + i * 0.15, 0.25) : 0); q.rotation.z = bob(t, 0.1, 2, i * 0.3); });
    setS(dots, t0 > T.ruk - 0.05 && t0 < 19.9 ? pop(t0, T.ruk, 0.3) : 0);
    shout.visible = t > T.chillaate && t < 17.25 && Math.floor(t * 12) % 2 === 0; shout.scale.setScalar(1 + 0.15 * Math.sin(t * 30));
    setS(onPill, t0 > T.facecam && t0 < 22.6 ? pop(t0, T.on, 0.3) : 0);
    const ca = t0 > 19.8 || t0 < 15.95 ? 0 : E.outCubic(seg(t0, 15.95, 16.6)); chair.position.set(-ca * 1.1, 0, -0.1 - ca * 1.3); chair.rotation.y = ca * 1.9; chair.rotation.x = -ca * 0.25;
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut hologram space (synthwave void)
function holo() {
  const set = new Set3D({
    background: '#0a0520', fog: { color: '#1a0b3a', density: 0.022 },
    grade: { vignette: 0.34, vignetteColor: '#05020f', saturation: 1.12 },
    bloom: { strength: 0.95, radius: 0.6, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const grid = new THREE.GridHelper(220, 110, new THREE.Color(PINK).multiplyScalar(1.4), new THREE.Color('#7c3aed').multiplyScalar(1.1)); set.add(grid);
  const sunQ = sign(22, 22, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#fff36b'); gr.addColorStop(0.55, '#ff6ad5'); gr.addColorStop(1, '#7c3aed');
    g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w * 0.48, 0, 7); g.fill();
    g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 7; i++) g.fillRect(0, h * (0.56 + i * 0.06), w, h * (0.008 + i * 0.006));
  }, { px: 40, at: [0, 9, -70], glowI: 1.1 });
  set.add(sunQ); set.add(halo('#ff6ad5', 46, 0.35, [0, 9, -71]));
  const mr = mulberry32(5);
  for (let i = 0; i < 14; i++) { const h = 3 + mr() * 7, x = (i - 7) * 9 + mr() * 4; const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(h * 0.9, h, 5)), new THREE.LineBasicMaterial({ color: new THREE.Color(CYAN).multiplyScalar(1.1) })); m.position.set(x, h / 2, -48 - mr() * 10); set.add(m); }
  // filmstrip "3 hours of recording" flowing into the ShifuCut portal
  const stripTex = world.drawnTexture(512, 160, (g, w, h) => { g.fillStyle = '#16121f'; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (let i = 0; i < 8; i++) { g.fillRect(i * 64 + 14, 8, 30, 14); g.fillRect(i * 64 + 14, h - 22, 30, 14); } const r = mulberry32(2); for (let i = 0; i < 2; i++) { g.save(); g.translate(i * 256 + 12, 32); drawCityThumb(g, 232, 96, {}); g.restore(); } }, { repeat: [10, 1] });
  const strip = world.quad({ size: [30, 1.4], at: [-12.4, 3.2, -4], material: world.glow({ map: stripTex, color: '#ffffff', intensity: 0.9 }) }); set.add(strip);
  const portal = new THREE.Group(); portal.position.set(2.8, 3.2, -4); set.add(portal);
  portal.add(neonFrame(2.4, 4.2, { color: VIO, intensity: 2 }));
  portal.add(sign(2.1, 3.9, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a0b3a'); gr.addColorStop(1, '#3a1470'); g.fillStyle = gr; g.fillRect(0, 0, w, h); rr(g, w * 0.12, h * 0.4, w * 0.76, h * 0.12, 30); g.fillStyle = '#7c5cff'; g.fill(); txt(g, 'ShifuCut', w / 2, h * 0.46, h * 0.06, '#ffffff'); txt(g, 'importing...', w / 2, h * 0.58, h * 0.035, '#cbbcff', { weight: 700 }); }, { px: 160, at: [0, 0, -0.02], glowI: 0.8 }));
  const ringHalo = halo(VIO, 6, 0.6, [0, 0, -0.2]); portal.add(ringHalo);
  const hoursPill = pill(1.6, 0.42, 'REC  3:00:00', { at: [-3.5, 4.4, -3.9], bg: RED }); set.add(hoursPill);
  set.add(fx.burst({ at: [2.8, 3.2, -3.6], t0: T.daalo, count: 60, speed: 3.4, gravity: 2, life: 0.9, color: '#cbb8ff', mote: 0.06, intensity: 2.8, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // timeline blocks (y = 3, z = -4)
  const TY = 3.0, TZ = -4, N = 18, BW = 0.88;
  const kinds = Array.from({ length: N }, (_, i) => (i === 12 ? 'paagal' : [3, 10].includes(i) ? 'chuppi' : [6, 15].includes(i) ? 'bro' : 'clip'));
  const blockTex = {};
  const btex = (k) => blockTex[k] ??= world.drawnTexture(200, 160, (g, w, h) => {
    const col = { clip: '#5b3fd6', chuppi: '#55525e', bro: '#e6c21a', paagal: '#ff2bd6' }[k];
    rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = col; g.fill(); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
    g.strokeStyle = k === 'chuppi' ? '#9a98a4' : '#ffffff'; g.lineWidth = 5; g.beginPath();
    const r = mulberry32(k.length * 7);
    for (let x = 16; x < w - 16; x += 8) { const a = k === 'chuppi' ? 2 : (6 + r() * (k === 'paagal' ? 50 : 30)); g.moveTo(x, h * 0.62 - a); g.lineTo(x, h * 0.62 + a); }
    g.stroke();
    const lab = { clip: '', chuppi: 'chuppi...', bro: "bro ruk", paagal: 'PAAGAL LINE' }[k];
    if (lab) txt(g, lab, w / 2, h * 0.2, fit(g, lab, h * 0.17, w * 0.86), k === 'bro' ? INKC : '#ffffff');
  });
  const blocks = kinds.map((k, i) => { const m = world.quad({ size: [BW, 0.72], at: [-8.5 + i, TY, TZ], material: (k === 'paagal' ? world.glow({ map: btex(k), color: '#ffffff', intensity: 1.0, transparent: true }) : world.flat({ map: btex(k), transparent: true })) }); m.renderOrder = 2; set.add(m); return m; });
  const track = glowQuad(19, 1.05, VIO, 0.35, { at: [0, TY, TZ - 0.05], soft: false }); set.add(track);
  const scanner = glowQuad(0.16, 2.6, CYAN, 2.2, { at: [-9, TY, TZ + 0.05] }); set.add(scanner);
  const scanHalo = halo(CYAN, 2.4, 0.7, [-9, TY, TZ + 0.1]); set.add(scanHalo);
  const hookPill = pill(1.4, 0.46, 'HOOK', { at: [-6.6, 5.6, TZ + 1.4], bg: PINK, fg: '#ffffff' }); set.add(hookPill);
  set.add(fx.burst({ at: [-6.6, 4.6, TZ + 1.3], t0: T.hook + 0.3, count: 70, speed: 3.6, gravity: 2.5, life: 1.0, color: '#ffc8f0', mote: 0.06, intensity: 3, dir: [0, 0.3, 1], cone: 1.1, seed: 22 }));
  set.add(fx.burst({ at: [3.5, TY, TZ + 0.2], t0: T.line, count: 40, speed: 2.4, gravity: 1, life: 0.7, color: '#ff9ae6', mote: 0.05, intensity: 2.8, dir: [0, 0.2, 1], cone: 1.2, seed: 23 }));
  const laser = glowQuad(20, 0.12, RED, 2.6, { at: [0, TY, TZ + 0.12] }); set.add(laser);
  const cutIdx = [3, 6, 10, 15];
  cutIdx.forEach((i, k) => set.add(fx.burst({ at: [-8.5 + i, TY, TZ + 0.2], t0: T.kat + k * 0.05, count: 36, speed: 3, gravity: 6, life: 0.9, color: kinds[i] === 'bro' ? '#ffe680' : '#b0aec0', mote: 0.06, intensity: 2.4, dir: [0, 0.5, 1], cone: 1, seed: 60 + k })));
  const CPX = [-1.2, 0.6, -0.6], CPY = [5.3, 4.65, 4.0];
  const capPills = [['BRO DEKH!', YEL, INKC], ['YEH KYA THA', CYAN, INKC], ['OMG!!', PINK, '#ffffff']].map(([s, bg, fg], i) => { const q = pill(1.5, 0.42, s, { at: [CPX[i], 7.5, TZ + 0.4], bg, fg }); set.add(q); return q; });
  // finished reel in a phone
  const phone = new THREE.Group(); phone.position.set(0, 3.4, -2.6); set.add(phone);
  phone.add(neonFrame(2.3, 4.0, { color: CYAN, intensity: 1.0 }));
  phone.add(sign(2.1, 3.8, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#20e3ff'); gr.addColorStop(1, '#7c3aed'); g.fillStyle = gr; g.fillRect(0, 0, w, h); drawGamerFace(g, w / 2, h * 0.42, w * 0.22, { mood: 'shout' }); rr(g, w * 0.08, h * 0.08, w * 0.84, h * 0.1, 20); g.fillStyle = PINK; g.fill(); txt(g, 'HOOK: BRO DEKH!', w / 2, h * 0.13, h * 0.042, '#ffffff'); rr(g, w * 0.12, h * 0.72, w * 0.76, h * 0.08, 20); g.fillStyle = '#ffffff'; g.fill(); txt(g, 'YEH KYA THA', w / 2, h * 0.76, h * 0.04, INKC); }, { px: 160, at: [0, 0, -0.02], glowI: 0.62 }));
  const readyPill = pill(1.5, 0.5, 'READY', { at: [0, 5.85, -2.3], bg: '#2fd16f', fg: INKC }); set.add(readyPill);
  const timer = pill(2.6, 0.44, '3:00:00  >  0:45', { at: [0, 6.55, -2.35], bg: INKC, fg: YEL }); set.add(timer);
  set.add(P.confetti({ at: [0, 4.4, -3.2], t0: T.ready, count: 130, speed: 5, gravity: 3, life: 1.6, seed: 31 }));
  set.add(P.speedLines({ center: [0, 3.2, -6], size: [16, 6, 40], count: 50, speed: 26, color: '#c8b8ff', intensity: 0.7 }));
  set.add(world.ambient({ sky: '#b8a8ff', ground: '#2a1840', intensity: 0.7 }));

  const packed = (() => { const keep = kinds.map((k, i) => i).filter((i) => !cutIdx.includes(i) && i !== 12); const o = {}; keep.forEach((i, j) => { o[i] = -6.5 + j * 0.95; }); return o; })();
  set.onUpdate((t) => {
    grid.position.z = (t * 3) % 2;
    // strip + portal (until 25.2)
    const stripOn = t < 25.3; strip.visible = stripOn; portal.visible = t < 25.6;
    stripTex.offset.x = -t * 0.9; strip.position.x = -12.4 + (1 - E.outCubic(seg(t, 22.5, 23.4))) * -18;
    setS(hoursPill, t < 25.2 ? pop(t, T.recording, 0.3) : 0);
    ringHalo.scale.setScalar(6 + (t > T.daalo ? 3 * Math.exp(-(t - T.daalo) * 4) : 0) + Math.sin(t * 6) * 0.4);
    // blocks appear after import, then scan / hook / cut / pack / fly into phone
    blocks.forEach((m, i) => {
      const t0 = 25.0 + i * 0.03; let x = -8.5 + i, y = TY, z = TZ, s = t > t0 ? E.outBack(seg(t, t0, t0 + 0.3), 2) : 0, rz = 0;
      if (i === 12 && t > T.hook) { const u = E.inOutCubic(seg(t, T.hook, T.hook + 0.55)); x = lerp(3.5, -6.6, u); y = TY + Math.sin(u * Math.PI) * 1.6 + u * 1.3; z = TZ + u * 1.3; s *= 1 + u * 0.9; }
      if (cutIdx.includes(i) && t > T.kat) { const a = t - T.kat - cutIdx.indexOf(i) * 0.05; if (a > 0) { y = TY - 4 * a * a; x += a * (i % 2 ? 1 : -1) * 0.8; rz = a * 5 * (i % 2 ? 1 : -1); s *= clamp01(1.2 - a * 1.3); } }
      if (packed[i] != null && t > T.kat + 0.35) { const u = E.outBack(seg(t, T.kat + 0.35, T.kat + 0.85), 1.4); x = lerp(-8.5 + i, packed[i], u); }
      if (t > T.minutes) { const u = E.inOutCubic(seg(t, T.minutes + i * 0.025, T.minutes + 0.5 + i * 0.025)); x = lerp(x, 0, u); y = lerp(y, 3.4, u); z = lerp(z, -2.7, u); s *= 1 - u; }
      m.position.set(x, y + (t < T.minutes ? bob(t, 0.04, 0.7, i * 0.1) : 0), z); m.rotation.z = rz; setS(m, s);
      if (i === 12) m.material.color.setScalar(t > T.line && t < T.minutes ? 0.95 + 0.12 * Math.sin(t * 12) : 0.85);
    });
    // highlight cut candidates when named
    cutIdx.forEach((i) => { const named = kinds[i] === 'chuppi' ? T.chuppi : T.broRuk; const m = blocks[i]; if (t > named && t < T.kat) m.position.y += 0.18 * Math.abs(Math.sin((t - named) * 9)) * Math.exp(-(t - named) * 1.5); });
    track.visible = t > 25 && t < T.minutes + 0.6;
    scanner.visible = t > 25.2 && t < 27.4; const sx = -9 + (t - 25.2) * 8.3; scanner.position.x = sx; scanHalo.position.x = sx; scanHalo.visible = scanner.visible;
    setS(hookPill, t > T.hook + 0.3 && t < T.minutes ? pop(t, T.hook + 0.3, 0.35) : 0); hookPill.position.y = 5.6 + bob(t, 0.05, 0.8);
    laser.visible = t > T.kat - 0.12 && t < T.kat + 0.2; laser.position.y = TY + (t - T.kat) * -2; laser.material.opacity = 1;
    capPills.forEach((q, i) => { const t0 = [T.captions, T.lag, T.jaate][i]; const u = E.spring(t - t0, 3.2, 0.38); q.visible = t > t0 && t < T.minutes + 0.2; q.position.y = 8.5 - (8.5 - CPY[i]) * u; q.rotation.z = (1 - clamp01(t - t0)) * 0.3 * (i - 1); });
    setS(phone, t > T.minutes + 0.3 ? pop(t, T.minutes + 0.3, 0.4) : 0); phone.rotation.y = t > T.minutes ? Math.sin((t - T.minutes) * 1.5) * 0.15 : 0;
    setS(readyPill, t > T.ready ? pop(t, T.ready, 0.3) : 0);
    setS(timer, t > T.minutes ? pop(t, T.minutes, 0.3) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- camera helpers for the chase
const chaseCam = (ctx) => {
  const { t, camera } = ctx;
  const hz = 2 - (t - 5.0) * 15; const hx = 0.9 + Math.sin(t * 3) * 0.5;
  camera.position.set(hx - 3.0, 1.1 + Math.sin(t * 2) * 0.1, hz + 3.2 - (t - 5.2) * 0.6);
  camera.lookAt(hx, 0.8, hz - 2.5);
};
const GEAR = {};
const gearUp = (ctx) => { P.wear(ctx.cast.gamer, 'head', GEAR.h ??= P.headset({ accent: PINK })); P.wear(ctx.cast.gamer, 'R', GEAR.p ??= P.gamepad({ accent: CYAN })); };
const umbrellaUp = (ctx) => { P.wear(ctx.cast.ped, 'R', GEAR.u ??= (() => { const g = new THREE.Group(); const top = new THREE.Mesh(new THREE.ConeGeometry(0.85, 0.35, 10, 1, true), toon('#20e3ff', { side: THREE.DoubleSide })); top.position.y = 1.15; g.add(top); g.add(world.box({ size: [0.03, 1.2, 0.03], at: [0, 0.6, 0], color: '#16141e' })); return g; })()); };
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });

export default defineVideo({
  cast: {
    gamer: { size: 0.5, body: { color: '#7c3aed', pattern: 'plain', width: 0.68 }, hair: { style: 'cap', color: '#1d1330' }, expr: 'neutral' },
    ped: { size: 0.48, body: { color: '#f5c542', pattern: 'buttons', accent: '#c99a1a' }, hair: { style: 'bowl', color: '#3a2418' } },
  },
  sets: { city, room, holo },

  shots: [
    // ---- A. CITY: hook, clips rain, sameness
    cut({ id: 'hook', set: 'city', start: 0,
      camera: [{ t: 0, pos: [-1.6, 0.55, 3.5], look: [0.4, 3.3, -14], fov: 62, push: 0.06, arc: 1.2 }],
      update: P.camFx({ hits: [1.55], hitAmp: 0.06, shake: 0.008, punch: [[0.05, 0.08, 0.2]] }),
    }),
    cut({ id: 'clipsHigh', set: 'city', start: 1.88,
      camera: [{ t: 1.7, pos: [3.2, 9.5, 6], look: [-0.5, 2, -10], fov: 58, push: 0.05, arc: -2 }],
      update: P.camFx({ dutch: 6 }),
    }),
    shot({ id: 'clipsLow', set: 'city', start: 3.3,
      camera: [{ t: 3.1, pos: [0.6, 0.9, 1.5], look: [-1.0, 1.8, -8], fov: 60, push: 0.08, arc: 2.5 }],
      update: P.chain(umbrellaUp, P.camFx({ punch: [[T.baarish, 0.12, 0.2]], shake: 0.006 })),
      actors: { ped: { at: [-4.6, 0.16, -4], face: 180, track: [{ t: 3.1, pose: 'holdUp', expr: 'surprised' }, ...P.walk({ from: [-4.6, 0.16, -4], to: [-4.6, 0.16, -1.5], t0: 3.3, t1: 5.0, every: 4 }).map((k) => ({ ...k, face: 0 }))] } },
    }),
    cut({ id: 'chase', set: 'city', start: 5.2,
      camera: [{ t: 5.0, pos: [-2, 1.2, 4], look: [0, 0.8, -3], fov: 64, push: 0.03, arc: 0.5 }],
      update: ((f) => (ctx) => { chaseCam(ctx); f(ctx); })(P.camFx({ shake: 0.02, dutch: (t) => -6 + Math.sin(t * 2) * 2 })),
    }),
    cut({ id: 'boom', set: 'city', start: 7.0,
      camera: [{ t: 6.9, pos: [3.4, 1.5, -12.5], look: [-2.2, 1.6, -22], fov: 58, push: 0.04, arc: -1.5 }],
      update: P.camFx({ hits: [T.explosion], hitAmp: 0.22, shake: 0.006 }),
    }),
    cut({ id: 'wall', set: 'city', start: T.wahi3,
      camera: [{ t: 7.9, pos: [0, 7.0, -17.5], look: [0, 8.4, -34], fov: 52, push: 0.07, arc: 1.2 }],
      update: P.camFx({ dutch: (t) => 4 * E.inOutSine(seg(t, 8, 9.5)), punch: [[T.bro, 0.1, 0.18]] }),
    }),
    // ---- B. GAMER ROOM
    shot({ id: 'alag', set: 'room', start: 9.55,
      camera: [{ t: 9.4, pos: [-1.7, 1.45, 2.5], look: [0.15, 1.2, 0], fov: 50, push: 0.07, arc: 2 }],
      update: P.chain(gearUp, P.camFx({ punch: [[T.dikhegi, 0.12, 0.2]] })),
      actors: { gamer: { at: [0, 0, 0], face: 0, track: [{ t: 9.3, pose: ['sit', { headNod: -6 }], expr: 'neutral' }, { t: T.alag, pose: ['think', { headTilt: 10 }], expr: 'suspicious' }, { t: T.dikhegi, pose: ['shrug', { headTilt: -8 }], expr: 'worried' }] } },
    }),
    cut({ id: 'ots', set: 'room', start: 12.0,
      camera: [{ t: 11.9, pos: [-0.75, 1.75, -1.3], look: [0.35, 1.25, 1.1], fov: 52, push: 0.06, arc: -1.5 }],
      update: P.chain(gearUp, P.camFx({ hits: [T.nahi], hitAmp: 0.04 })),
      actors: { gamer: { at: [0, 0, 0], face: 0, track: [{ t: 11.9, pose: ['sit', { headNod: -4 }], expr: 'neutral' }] } },
    }),
    cut({ id: 'facecam', set: 'room', start: 13.85,
      camera: [{ t: 13.7, pos: [-1.65, 1.45, 2.5], look: [-0.1, 1.28, 0.3], fov: 42, push: 0.05, arc: 1.2 }],
      update: P.chain(gearUp, P.camFx({ punch: [[T.reaction, 0.14, 0.2]] })),
      actors: { gamer: { at: [0, 0, 0], face: 0, track: [{ t: 13.7, pose: ['sit', { headTurn: 8 }], expr: 'happy' }, { t: T.reaction, pose: ['sit', { headTilt: 10 }], expr: 'excited' }], talk: [[13.9, 15.3]] } },
    }),
    cut({ id: 'yell', set: 'room', start: 15.55,
      camera: [{ t: 15.4, pos: [-1.35, 0.75, 2.7], look: [0, 1.35, 0.2], fov: 60, push: 0.05, arc: -2.5 }],
      update: P.chain(gearUp, P.camFx({ hits: [T.chillaate], hitAmp: 0.09, shake: 0.012, dutch: -7 })),
      actors: { gamer: { at: [0, 0, 0], face: 0, track: [{ t: 15.4, pose: 'sit', expr: 'neutral' }, ...P.jump({ t0: 16.0, from: [0, 0, 0], to: [0, 0, 0.25], h: 0.35, dur: 0.42, land: 'armsUp', expr: 'furious' }), ...P.react('yell', 16.6, { dur: 0.65 })], talk: [[15.6, 17.2]] } },
    }),
    cut({ id: 'laugh', set: 'room', start: 17.25,
      camera: [{ t: 17.1, pos: [-1.4, 1.3, 2.2], look: [0, 1.5, 0.2], fov: 52, push: 0.06, arc: 2.2 }],
      update: P.chain(gearUp, P.camFx({ dutch: 9, shake: 0.006 })),
      actors: { gamer: { at: [0, 0, 0.25], face: 15, track: P.react('laugh', 17.1, { dur: 1.0 }), talk: [[17.3, 18.0]] } },
    }),
    shot({ id: 'freeze', set: 'room', start: 18.05,
      camera: [{ t: 17.9, pos: [-1.5, 1.5, 2.3], look: [0.05, 1.35, 0.25], fov: 50, push: 0.05, arc: -1.6 }],
      update: P.chain(gearUp, P.camFx({ zoom: [[T.ruk, 19.9, 1.35]] })),
      grade: { saturation: 0.75 },
      actors: { gamer: { at: [0, 0, 0.25], face: 10, track: [{ t: 17.9, pose: ['point', { headTurn: 10 }], expr: 'excited' }, { t: T.bolte + 0.3, pose: ['pointUp', { headTilt: 6 }], expr: 'happy' }, ...P.react('freeze', T.ruk)], talk: [[18.1, T.ruk]] } },
    }),
    cut({ id: 'webcam', set: 'room', start: 19.9,
      camera: [{ t: 19.8, pos: [-0.25, 1.98, -0.05], look: [0.35, 1.74, 1.1], fov: 42, push: 0.07, arc: 1.5 },
        { t: T.on + 0.25, frames: 20, pos: [-1.95, 2.0, 2.4], look: [0.1, 1.22, 0.1], fov: 52, push: 0.04, arc: 2.5, ease: 'inOutCubic' }],
      update: P.chain(gearUp, P.camFx({ punch: [[T.facecam, 0.12, 0.18]] })),
      actors: { gamer: { at: [0, 0, 0], face: 0, track: [{ t: 19.8, pose: 'sit', expr: 'happy' }, { t: T.on + 0.3, pose: ['sit', { headTurn: 6 }], expr: 'smug' }, ...P.loop({ t0: T.khelo - 0.1, t1: 22.8, poses: [['holdOut', { lean: 6, dy: -0.02 }], ['holdOut', { lean: 10, headNod: 6 }]], every: 4, expr: 'excited' })] } },
    }),
    // ---- C. SHIFUCUT HOLO SPACE
    cut({ id: 'import', set: 'holo', start: 22.7,
      camera: [{ t: 22.5, pos: [-4.5, 3.6, 5.5], look: [0, 3.2, -4], fov: 56, push: 0.05, arc: 3, blur: 0 }],
      update: P.camFx({ punch: [[T.daalo, 0.1, 0.2]] }),
    }),
    shot({ id: 'scan', set: 'holo', start: 25.15,
      camera: [{ t: 25.0, pos: [-6, 3.6, 2.4], look: [-3, 3.0, -4], fov: 54, push: 0.02, arc: 1 },
        { t: 25.6, frames: 34, pos: [2.0, 3.8, 2.4], look: [3.5, 3.0, -4], fov: 52, push: 0.03, arc: -1, ease: 'inOutCubic' }],
    }),
    cut({ id: 'hookFly', set: 'holo', start: 27.0,
      camera: [{ t: 26.9, pos: [2.2, 3.9, 3.6], look: [3.3, 3.1, -4], fov: 56, push: 0.05, arc: -1.5 },
        { t: T.hook + 0.05, frames: 16, pos: [-2.0, 4.6, 4.5], look: [-6.0, 4.2, -3], fov: 60, push: 0.05, arc: -2, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.hook, 0.1, 0.2]], hits: [T.hook + 0.55], hitAmp: 0.03 }),
    }),
    shot({ id: 'silence', set: 'holo', start: 29.55,
      camera: [{ t: 29.4, pos: [-3.5, 2.6, 3.2], look: [-2, 3.0, -4], fov: 54, push: 0.05, arc: 2 },
        { t: T.broRuk - 0.1, frames: 12, pos: [2.5, 3.4, 2.8], look: [1, 3.0, -4], fov: 54, push: 0.05, arc: -2 }],
    }),
    cut({ id: 'katCut', set: 'holo', start: 31.9,
      camera: [{ t: 31.8, pos: [0, 5.5, 4.5], look: [0, 2.6, -4], fov: 60, push: 0.04, arc: 1.5 }],
      update: P.camFx({ hits: [T.kat], hitAmp: 0.1, shake: 0.004 }),
    }),
    shot({ id: 'caps', set: 'holo', start: 33.65,
      camera: [{ t: 33.5, pos: [-0.6, 3.6, 4.2], look: [-0.2, 4.0, -4], fov: 60, push: 0.05, arc: -2 }],
      update: P.camFx({ hits: [T.captions + 0.15, T.lag + 0.15, T.jaate + 0.15], hitAmp: 0.025 }),
    }),
    cut({ id: 'ready', set: 'holo', start: 35.3,
      camera: [{ t: 35.2, pos: [0.4, 3.4, 4.6], look: [0, 3.5, -2.6], fov: 58, push: 0.06, arc: 2.5 }],
      update: P.camFx({ punch: [[T.ready, 0.08, 0.18]] }),
    }),
    // ---- D. CITY again: everyone posts the same clip, you post a story
    cut({ id: 'grey', set: 'city', start: 36.95,
      camera: [{ t: 36.8, pos: [0, 5.6, -15.5], look: [0, 8.2, -34], fov: 56, push: 0.05, arc: -1.2 },
        { t: T.tum - 0.05, frames: 10, pos: [0.6, 5.0, -18.5], look: [0, 8.0, -28], fov: 54, push: 0.06, arc: 1.5 }],
      update: P.camFx({ punch: [[T.kahani, 0.1, 0.2]] }),
    }),
    cut({ id: 'same', set: 'city', start: 40.4,
      camera: [{ t: 40.2, pos: [0.5, 15, 10], look: [0, 0, -12], fov: 52, push: 0.04, arc: 2.5 }],
    }),
    cut({ id: 'billboard', set: 'city', start: 42.25,
      camera: [{ t: 42.1, pos: [-2.6, 1.0, -12], look: [6, 7.4, -21], fov: 56, push: 0.07, arc: 2 }],
      update: P.camFx({ punch: [[T.sirf, 0.08, 0.18], [T.tumhara, 0.08, 0.18]] }),
    }),
    // ---- E. CTA on the gantry
    shot({ id: 'save', set: 'city', start: 44.3,
      camera: [{ t: 44.1, pos: [0.5, 1.0, -4], look: [0, 4.9, -14], fov: 56, push: 0.05, arc: -1.5 }],
      update: P.camFx({ hits: [T.save + 0.25], hitAmp: 0.03 }),
    }),
    shot({ id: 'key', set: 'city', start: 45.75,
      camera: [{ t: 45.6, pos: [-0.8, 1.2, -2.5], look: [0, 5.2, -14], fov: 58, push: 0.05, arc: 1.5 },
        { t: T.key - 0.2, frames: 16, pos: [0, 2.6, -4.8], look: [0, 5.7, -14], fov: 60, push: 0.05, arc: -1.5, ease: 'outCubic' }],
      update: P.camFx({ hits: [T.key + 0.1], hitAmp: 0.05 }),
    }),
  ],

  fx: [
    fx.flash({ t: 0.05, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffd0ff' }),
    fx.flash({ t: T.explosion, frames: 5, strength: 0.7, bloom: 1.2, color: '#ffd8a0' }),
    fx.flash({ t: T.chillaate, frames: 3, strength: 0.25, bloom: 0.4, color: '#fff6c0' }),
    fx.flash({ t: T.hook + 0.3, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffd0f0' }),
    fx.flash({ t: T.kat, frames: 3, strength: 0.35, bloom: 0.6, color: '#ffd0d0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.4, bloom: 0.7, color: '#d0f6ff' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 18.75, gainDb: -14 }, { t: 19.9, gainDb: 0 }, { t: 44.3, gainDb: -4 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      { t: 0.05, file: 'audio/hit.wav', peakDb: -12 },
      { t: 1.35, file: 'audio/whoosh.wav', peakDb: -14 },
      { t: 1.9, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.baarish, file: 'audio/bubble.wav', peakDb: -24 },
      { t: 5.2, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.explosion, file: 'audio/boom.wav', peakDb: -10 },
      { t: T.wahi3, file: 'audio/punch.wav', peakDb: -18 },
      { t: T.dikhegi, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.nahi, file: 'audio/punch.wav', peakDb: -16 },
      { t: 13.85, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.reaction, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: T.chillaate, file: 'audio/hit.wav', peakDb: -13 },
      { t: T.hanste, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.hanste + 0.15, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.hanste + 0.3, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.ruk, file: 'audio/thud.wav', peakDb: -16 },
      { t: T.facecam, file: 'audio/click.wav', peakDb: -18 },
      { t: T.on, file: 'audio/ding.wav', peakDb: -20 },
      { t: 22.7, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.daalo, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.line, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.hook, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.hook + 0.55, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.chuppi, file: 'audio/click.wav', peakDb: -24 },
      { t: T.broRuk, file: 'audio/click.wav', peakDb: -24 },
      { t: T.kat, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.kat + 0.1, file: 'audio/poof.wav', peakDb: -20 },
      { t: T.captions + 0.15, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.lag + 0.15, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.jaate + 0.15, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.ready, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: 36.95, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.daalenge, file: 'audio/fail.wav', peakDb: -22 },
      { t: T.tum, file: 'audio/hit.wav', peakDb: -16 },
      { t: 40.4, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.sirf, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
