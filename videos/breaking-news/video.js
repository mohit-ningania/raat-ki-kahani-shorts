// "Breaking news. Creators ke ghar se ek chor pakda gaya hai..." (keyword NEWS). Voiceover: ElevenLabs Rudra, 42.8 s.
// Mock TV news bulletin (comedy crime). The thief is EDITING. Upgraded style: shared helpers in ../_pro/pro.js.
// Original fictional channel ("CREATOR NEWS"); no real channel branding.
//   node engine/render.mjs videos/breaking-news
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, win, seg, E, setS, bob, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, ink, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json, retimed to speech pauses)
const T = {
  breaking: 0, news: 0.643, creators: 1.231, chor: 2.564, pakda: 2.801, hai1: 3.453,
  naam: 4.106, editing: 4.919, kaam: 5.823, roz: 6.593, do: 6.818, ghante: 7.032, churaana: 7.452,
  gawaahon: 8.486, kehna: 9.214, chor2: 9.982, timeline: 10.193, chhup: 11.084, baithta: 11.496,
  har: 12.475, umm: 13.047, har2: 13.619, accha: 14.504, toh: 14.96, har3: 15.474, lamba: 15.717, pause: 16.16,
  haath: 16.604, kaatne: 17.101, majboor: 17.787, karta: 18.254,
  par: 19.358, naya: 20.107, hathiyaar: 20.377, aaya: 20.899, shifu: 21.808,
  raw: 22.96, video: 23.158, daalo: 23.514, fillers: 24.15, pause2: 24.989, retakes: 25.492, sab: 26.358, saaf: 27.055,
  best: 27.676, line: 27.898, hook: 28.274, captions: 29.712, khud2: 30.24,
  sootron: 30.913, mutabik: 31.486, do2: 32.01, ghante2: 32.202, kuch: 33.167, minute: 33.377,
  chorF: 35.25, faraar: 35.503, par2: 36.434, churaane: 37.434, kuch2: 38.194, nahi: 38.413, bacha: 38.784,
  yeh: 39.567, save: 40.067, comment: 41.228, key: 41.907, end: 42.5,
};

const RED = '#ff2b3b', BLUE = '#2b7bff', NAVY = '#0b1640', GOLD = '#ffc93c', YEL = '#f5ff3b', CYAN = '#20e3ff', VIO = '#7c5cff', PINK = '#ff2bd6', INKC = '#141428', WHITE = '#ffffff';

// ---------------------------------------------------------------- 2D drawings
function drawThiefFace(g, cx, cy, R, { grey = false } = {}) {
  g.lineWidth = R * 0.08; g.strokeStyle = INKC;
  g.fillStyle = grey ? '#444' : '#1b1b24'; rr(g, cx - R * 1.1, cy + R * 0.75, R * 2.2, R * 1.6, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; for (let i = 0; i < 3; i++) g.fillRect(cx - R * 1.1, cy + R * (1.05 + i * 0.4), R * 2.2, R * 0.14);
  g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#16161e'; g.beginPath(); g.arc(cx, cy - R * 0.05, R * 1.03, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = '#16161e'; rr(g, cx - R * 0.95, cy - R * 0.32, R * 1.9, R * 0.42, R * 0.2); g.fill();
  g.fillStyle = '#fbfaf5'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * R * 0.38, cy - R * 0.11, R * 0.2, R * 0.14, 0, 0, 7); g.fill(); }
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.38 + R * 0.06, cy - R * 0.11, R * 0.07, 0, 7); g.fill(); }
  g.strokeStyle = INKC; g.lineWidth = R * 0.08; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - R * 0.3, cy + R * 0.45); g.quadraticCurveTo(cx + R * 0.05, cy + R * 0.3, cx + R * 0.35, cy + R * 0.5); g.stroke();
}
function drawClock(g, w, h, { label = '2:00', color = '#ffffff' } = {}) {
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.46;
  g.fillStyle = INKC; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.fillStyle = color; g.beginPath(); g.arc(cx, cy, R * 0.86, 0, 7); g.fill();
  g.fillStyle = INKC; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.beginPath(); g.arc(cx + Math.cos(a) * R * 0.72, cy + Math.sin(a) * R * 0.72, R * 0.05, 0, 7); g.fill(); }
  txt(g, label, cx, cy + R * 0.38, R * 0.3, RED);
}
function sirenBar(g, w, h, y) { for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? RED : BLUE; g.fillRect((i * w) / 10, y, w / 10, h * 0.05); } }
// video-wall pages (studio)
const PAGES = {
  breaking: (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#3a0010'); gr.addColorStop(1, '#0b1640'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = RED; g.fillRect(0, h * 0.32, w, h * 0.22); g.fillStyle = WHITE; g.fillRect(0, h * 0.56, w, h * 0.16);
    txt(g, 'BREAKING', w / 2, h * 0.43, h * 0.17, WHITE); txt(g, 'NEWS', w / 2, h * 0.64, h * 0.13, RED);
  },
  pakda: (g, w, h) => {
    g.fillStyle = '#0b1640'; g.fillRect(0, 0, w, h); sirenBar(g, w, h, 0); sirenBar(g, w, h, h * 0.95);
    drawThiefFace(g, w * 0.26, h * 0.45, h * 0.18);
    g.strokeStyle = '#c9c9d6'; g.lineWidth = 10; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(w * (0.08 + i * 0.07), h * 0.12); g.lineTo(w * (0.08 + i * 0.07), h * 0.88); g.stroke(); }
    txt(g, 'CHOR', w * 0.7, h * 0.36, h * 0.2, YEL, { stroke: INKC, sw: 14 }); txt(g, 'PAKDA GAYA!', w * 0.7, h * 0.6, h * 0.13, WHITE, { stroke: INKC, sw: 12 });
  },
  mug: (g, w, h) => {
    g.fillStyle = '#d9d4c4'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#8a8470'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { const y = h * (0.12 + i * 0.1); g.beginPath(); g.moveTo(w * 0.1, y); g.lineTo(w * 0.5, y); g.stroke(); txt(g, `${6 - i * 0.5}`.slice(0, 3), w * 0.07, y, h * 0.035, '#6a6450', { weight: 700 }); }
    drawThiefFace(g, w * 0.3, h * 0.42, h * 0.2);
    g.fillStyle = INKC; rr(g, w * 0.08, h * 0.74, w * 0.44, h * 0.16, 14); g.fill(); txt(g, 'NAAM: EDITING', w * 0.3, h * 0.82, h * 0.06, WHITE);
    txt(g, 'WANTED', w * 0.76, h * 0.25, h * 0.14, RED); txt(g, 'CHORI:', w * 0.76, h * 0.45, h * 0.07, INKC); txt(g, 'TUMHARA', w * 0.76, h * 0.56, h * 0.07, INKC); txt(g, 'WAQT', w * 0.76, h * 0.68, h * 0.1, RED);
  },
  hathiyaar: (g, w, h) => {
    g.fillStyle = '#05040f'; g.fillRect(0, 0, w, h);
    const R = g.createRadialGradient(w * 0.64, h * 0.66, 4, w * 0.64, h * 0.66, h * 0.5); R.addColorStop(0, 'rgba(124,92,255,0.75)'); R.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = R; g.fillRect(0, 0, w, h);
    g.fillStyle = '#0d0a22'; rr(g, w * 0.58, h * 0.5, w * 0.12, h * 0.34, 22); g.fill(); g.strokeStyle = VIO; g.lineWidth = 8; g.stroke();
    txt(g, '?', w * 0.64, h * 0.66, h * 0.22, WHITE, { stroke: VIO, sw: 10 });
    txt(g, 'NAYA', w * 0.44, h * 0.27, h * 0.14, YEL, { stroke: INKC, sw: 12 }); txt(g, 'HATHIYAAR', w * 0.44, h * 0.42, h * 0.1, YEL, { stroke: INKC, sw: 10 });
  },
  sources: (g, w, h) => {
    g.fillStyle = '#0b1640'; g.fillRect(0, 0, w, h);
    txt(g, 'SOOTRON KE MUTABIK', w / 2, h * 0.14, h * 0.09, YEL);
    for (let i = 0; i < 3; i++) {
      const cx = w * (0.22 + i * 0.28), cy = h * 0.52;
      g.fillStyle = '#1f2a5c'; g.beginPath(); g.arc(cx, cy - h * 0.08, h * 0.1, 0, 7); g.fill(); rr(g, cx - h * 0.15, cy + h * 0.04, h * 0.3, h * 0.24, 30); g.fill();
      txt(g, '?', cx, cy - h * 0.07, h * 0.12, '#7fa8ff');
      g.fillStyle = INKC; g.fillRect(cx - h * 0.16, cy - h * 0.12, h * 0.32, h * 0.06);
    }
    txt(g, 'NAAM GUPT RAKHA GAYA', w / 2, h * 0.9, h * 0.06, '#c9d4ff', { weight: 700 });
  },
  dark: (g, w, h) => { g.fillStyle = '#04050e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1b2350'; g.lineWidth = 2; for (let x = 0; x < w; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } },
};
// timeline block faces
const BLOCK = {
  clip: { col: '#5b3fd6', lab: '', w: 0.9 },
  umm: { col: '#f5c518', lab: 'UMM', w: 0.9, fg: INKC },
  accha: { col: '#ff8a1f', lab: 'ACCHA TOH', w: 0.9, fg: INKC },
  pause: { col: '#55525e', lab: 'PAUSE . . . . .', w: 2.0 },
  retake: { col: '#2b7bff', lab: 'RETAKE', w: 0.9 },
  best: { col: '#ffc93c', lab: 'BEST LINE', w: 0.9, fg: INKC },
};
function drawBlock(k) {
  const B = BLOCK[k];
  return (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = B.col; g.fill(); g.lineWidth = 10; g.strokeStyle = '#cfc8f0'; g.stroke();
    g.strokeStyle = k === 'pause' ? '#8c8a96' : (B.fg ?? WHITE); g.lineWidth = 7; g.beginPath();
    const r = mulberry32(k.length * 11 + 3);
    for (let x = 30; x < w - 30; x += 14) { const a = k === 'pause' ? 3 : 10 + r() * (k === 'best' ? 70 : 45); g.moveTo(x, h * 0.62 - a); g.lineTo(x, h * 0.62 + a); }
    g.stroke();
    if (B.lab) txt(g, B.lab, w / 2, h * 0.2, fit(g, B.lab, h * 0.13, w * 0.84), B.fg ?? WHITE);
  };
}

// ---------------------------------------------------------------- HUD overlay (ticker + LIVE bug), kept on the camera frame
const HUDS = {};
function makeHud(set, { place = 'CREATOR NEWS' } = {}) {
  const tickerTex = world.drawnTexture(2048, 90, (g, w, h) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    const s = '  BREAKING NEWS  •  EDITING NAAM KA CHOR PAKDA GAYA  •  ROZ 2 GHANTE CHURATA THA  •  NAYA HATHIYAAR: ShifuCut  •  FILLERS, PAUSE, RETAKES SAAF  •';
    txt(g, s, 8, h / 2 + 2, h * 0.58, NAVY, { align: 'left' });
  }, { repeat: [1, 1] });
  tickerTex.wrapS = THREE.RepeatWrapping; tickerTex.repeat.set(0.42, 1);
  const mk = (q) => { q.material.depthTest = false; q.material.fog = false; q.renderOrder = 30; q.frustumCulled = false; set.add(q); return q; };
  const ticker = mk(world.quad({ size: [0.5625, 0.034], material: world.flat({ map: tickerTex, transparent: true, depthWrite: false }) }));
  const label = mk(sign(0.17, 0.034, (g, w, h) => { g.fillStyle = RED; g.fillRect(0, 0, w, h); txt(g, 'BREAKING', w / 2, h / 2 + 2, h * 0.56, WHITE); }, { px: 1400 }));
  const live = mk(sign(0.11, 0.032, (g, w, h) => { rr(g, 2, 2, w - 4, h - 4, 10); g.fillStyle = RED; g.fill(); txt(g, 'LIVE', w * 0.6, h / 2 + 2, h * 0.6, WHITE); }, { px: 1400 }));
  const dot = mk(sign(0.012, 0.012, (g, w, h) => { g.fillStyle = WHITE; g.beginPath(); g.arc(w / 2, h / 2, w / 2 - 1, 0, 7); g.fill(); }, { px: 3000 }));
  const chan = mk(sign(0.2, 0.03, (g, w, h) => { rr(g, 2, 2, w - 4, h - 4, 10); g.fillStyle = 'rgba(11,22,64,0.85)'; g.fill(); txt(g, place, w / 2, h / 2 + 2, fit(g, place, h * 0.55, w * 0.86), YEL); }, { px: 1400 }));
  set.onUpdate((t) => { tickerTex.offset.x = t * 0.07; dot.visible = Math.floor(t * 2) % 2 === 0; });
  return { tickerTex, items: [[ticker, 0.0, 0.715], [label, -0.205, 0.715], [live, -0.215, 0.795], [dot, -0.247, 0.795], [chan, 0.17, 0.795]] };
}
const _f = new THREE.Vector3(), _r = new THREE.Vector3(), _u = new THREE.Vector3();
/** place HUD items in frame space: x in units of frame height from centre, y in NDC (-1..1). */
const hud = (name, { show = true } = {}) => (ctx) => {
  const H = HUDS[name]; if (!H) return;
  const cam = ctx.camera; cam.updateMatrixWorld();
  const d = 0.6, fh = 2 * d * Math.tan((cam.fov * Math.PI) / 360);
  _f.set(0, 0, -1).applyQuaternion(cam.quaternion); _r.set(1, 0, 0).applyQuaternion(cam.quaternion); _u.set(0, 1, 0).applyQuaternion(cam.quaternion);
  for (const [q, x, y] of H.items) {
    q.visible = show;
    q.position.copy(cam.position).addScaledVector(_f, d).addScaledVector(_r, x * fh).addScaledVector(_u, (y * fh) / 2);
    q.quaternion.copy(cam.quaternion); q.scale.setScalar(fh);
  }
};

// ---------------------------------------------------------------- props
function mic() { const g = new THREE.Group(); g.add(world.box({ size: [0.05, 0.3, 0.05], at: [0, -0.08, 0], color: '#1b1b24' })); const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), toon('#3a3a48')); head.position.y = 0.1; g.add(head); g.add(world.box({ size: [0.1, 0.07, 0.1], at: [0, 0.0, 0], color: RED })); return g; }
function scissors() {
  const g = new THREE.Group();
  for (const s of [-1, 1]) { const b = world.box({ size: [0.05, 0.62, 0.02], at: [0, 0.22, 0], color: '#dfe6f0' }); const p = new THREE.Group(); p.add(b); p.rotation.z = s * 0.28; g.add(p); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.022, 8, 16), toon(RED)); ring.position.set(s * 0.06, -0.12, 0); g.add(ring); }
  return g;
}
function sack() {
  const g = new THREE.Group();
  const bag = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 12), toon('#a87a4a')); bag.scale.set(1, 1.15, 1); bag.position.y = -0.36; g.add(bag);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 0.12, 10), toon('#8a5e33')); neck.position.y = -0.08; g.add(neck);
  const lab = sign(0.26, 0.16, (gg, w, h) => { txt(gg, '₹?', w / 2, h / 2, h * 0.7, INKC); }, { px: 300, at: [0, -0.34, 0.27] }); g.add(lab);
  g.userData.bag = bag; ink(g, 0.012);
  return g;
}
function maskBand() { return sign(0.56, 0.16, (g, w, h) => { rr(g, 2, 8, w - 4, h - 16, h * 0.35); g.fillStyle = '#0c0c12'; g.fill(); g.globalCompositeOperation = 'destination-out'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + s * w * 0.2, h / 2, w * 0.1, h * 0.26, 0, 0, 7); g.fill(); } }, { px: 500, at: [0, 0.03, 0.265] }); }
function clockProp(label = '2:00') {
  const g = new THREE.Group();
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 28), toon('#e9e4d4')); disc.rotation.x = Math.PI / 2; g.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.43, 0.05, 8, 28), toon(RED)); g.add(rim);
  g.add(sign(0.78, 0.78, (gg, w, h) => drawClock(gg, w, h, { label }), { px: 260, at: [0, 0, 0.065] }));
  const hands = new THREE.Group(); hands.position.z = 0.075; g.add(hands);
  const hh = world.box({ size: [0.04, 0.2, 0.01], at: [0, 0.09, 0], color: INKC, shadow: false }); const mh = world.box({ size: [0.03, 0.3, 0.01], at: [0, 0.14, 0], color: INKC, shadow: false });
  const hg = new THREE.Group(); hg.add(hh); const mg = new THREE.Group(); mg.add(mh); hands.add(hg); hands.add(mg);
  for (const s of [-1, 1]) { const bell = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), toon(GOLD)); bell.position.set(s * 0.3, 0.42, 0); bell.rotation.z = -s * 0.5; g.add(bell); }
  g.userData.spin = (t, k = 1) => { mg.rotation.z = -t * 6 * k; hg.rotation.z = -t * 0.5 * k; };
  ink(g, 0.015);
  return g;
}

// ---------------------------------------------------------------- SET: TV studio
function studio() {
  const set = new Set3D({
    background: '#050818', fog: { color: '#0a1030', density: 0.03 },
    grade: { vignette: 0.34, vignetteColor: '#02030c', saturation: 1.1, contrast: 1.06 },
    bloom: { strength: 0.6, radius: 0.5, threshold: 1.0 }, charTint: '#eef2ff',
  });
  HUDS.studio = makeHud(set);
  // glossy floor + rings
  const floor = world.quad({ size: [30, 30], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#0d1330') }); floor.receiveShadow = true; set.add(floor);
  for (const r of [2.2, 3.4]) { const ring = new THREE.Mesh(new THREE.RingGeometry(r, r + 0.05, 64), neon(r < 3 ? RED : BLUE, 0.4)); ring.rotation.x = -Math.PI / 2; ring.position.set(0, 0.01, -0.4); set.add(ring); }
  // back walls: big video wall + side panels
  set.add(world.box({ size: [14, 7, 0.3], at: [0, 3.5, -3.4], color: '#0a1230', shadow: false }));
  const wallTex = {}; for (const k of Object.keys(PAGES)) wallTex[k] = world.drawnTexture(960, 540, PAGES[k]);
  const WALL = { w: 5.6, h: 3.15, at: [0, 2.75, -3.2] };
  const pages = {}; for (const k of Object.keys(PAGES)) { const q = world.quad({ size: [WALL.w, WALL.h], at: WALL.at, material: world.glow({ map: wallTex[k], color: '#ffffff', intensity: 0.7 }) }); q.visible = false; set.add(q); pages[k] = q; }
  set.add(neonFrame(WALL.w + 0.3, WALL.h + 0.3, { color: CYAN, at: [WALL.at[0], WALL.at[1], -3.22], intensity: 0.75 }));
  for (const s of [-1, 1]) {
    const side = sign(1.6, 3.2, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1640'); gr.addColorStop(1, s < 0 ? '#5a0d1a' : '#0d2a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(0, i * h / 9, w, 3); } txt(g, s < 0 ? 'LIVE' : '24x7', w / 2, h * 0.5, w * 0.24, '#ffffff'); }, { px: 160, at: [s * 4.3, 2.7, -3.2], glowI: 0.6 });
    set.add(side);
  }
  // spinning wireframe globe (screen right)
  const globe = new THREE.Group(); globe.position.set(2.5, 2.2, -2.2); set.add(globe);
  globe.add(new THREE.LineSegments(new THREE.WireframeGeometry(new THREE.SphereGeometry(0.85, 16, 12)), new THREE.LineBasicMaterial({ color: new THREE.Color(CYAN).multiplyScalar(1.1), transparent: true, opacity: 0.85 })));
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 16), toon('#10225a')));
  const gRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.02, 6, 48), neon(GOLD, 1.4)); gRing.rotation.x = 1.2; globe.add(gRing);
  set.add(halo(CYAN, 2.6, 0.3, [2.5, 2.2, -2.4]));
  // anchor desk: curved front with red neon strip and a NEWS panel
  const desk = new THREE.Group(); desk.position.set(0, 0, 0.15); set.add(desk);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.08, 40, 1, false, -0.75, 1.5), toon('#8f9bc4')); top.position.set(0, 1.02, -1.6); top.rotation.y = Math.PI; desk.add(top);
  const front = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 1.0, 40, 1, true, -0.75, 1.5), toon('#14245e', { side: THREE.DoubleSide })); front.position.set(0, 0.5, -1.6); front.rotation.y = Math.PI; desk.add(front);
  const strip = new THREE.Mesh(new THREE.CylinderGeometry(1.86, 1.86, 0.05, 40, 1, true, -0.75, 1.5), neon(RED, 1.0)); strip.position.set(0, 0.9, -1.6); strip.rotation.y = Math.PI; desk.add(strip);
  const deskLogo = sign(1.4, 0.42, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 20); g.fillStyle = RED; g.fill(); txt(g, 'CREATOR NEWS', w / 2, h / 2 + 2, fit(g, 'CREATOR NEWS', h * 0.5, w * 0.86), WHITE); }, { px: 260, at: [0, 0.5, 0.27], glowI: 0.5 });
  desk.add(deskLogo);
  // papers on the desk
  // studio light rigs with cones
  for (const x of [-3.2, 0, 3.2]) {
    set.add(world.box({ size: [0.5, 0.3, 0.3], at: [x, 5.6, 0.8], color: '#1b2246' }));
    set.add(halo('#fff2d8', 0.6, 0.6, [x, 5.45, 0.8]));
    set.add(fx.lightCone({ at: [x, 5.45, 0.8], dir: [-x * 0.08, -1, -0.5], length: 5.2, radius: 1.3, color: '#ffe9c8', opacity: 0.08, intensity: 1 }));
  }
  // sweeping siren spots (hook)
  const sweeps = [RED, BLUE].map((c, i) => { const q = glowQuad(0.7, 9, c, 0.45, { at: [i ? 2.2 : -2.2, 3, -3.0] }); set.add(q); return q; });
  // 3D BREAKING NEWS banners for the sting (fly in from the sides)
  const banA = sign(4.2, 0.9, (g, w, h) => { g.fillStyle = RED; g.fillRect(0, 0, w, h); g.fillStyle = '#b0001a'; g.fillRect(0, h * 0.84, w, h * 0.16); txt(g, 'BREAKING', w / 2, h / 2, h * 0.66, WHITE, { stroke: '#7a0010', sw: 10 }); }, { px: 240, glowI: 0.95, order: 6 });
  const banB = sign(2.8, 0.75, (g, w, h) => { g.fillStyle = WHITE; g.fillRect(0, 0, w, h); txt(g, 'NEWS', w / 2, h / 2 + 2, h * 0.7, RED); }, { px: 240, glowI: 0.8, order: 6 });
  set.add(banA); set.add(banB);
  const stingSparks = fx.burst({ at: [0, 2.6, -0.6], t0: 0.06, count: 90, speed: 4, gravity: 3, life: 1.1, color: '#ffd0d0', mote: 0.05, intensity: 2.4, dir: [0, 0.2, 1], cone: 1.3, seed: 3 }); set.add(stingSparks);
  // sources: 3D bar chart in front of the wall
  const barA = new THREE.Group(); barA.position.set(-0.7, 0, -2.8); set.add(barA);
  barA.add(world.box({ size: [0.6, 1, 0.4], at: [0, 0.5, 0], material: neon(RED, 1.0) }));
  const barB = new THREE.Group(); barB.position.set(0.7, 0, -2.8); set.add(barB);
  barB.add(world.box({ size: [0.6, 1, 0.4], at: [0, 0.5, 0], material: neon('#2fd16f', 1.0) }));
  const labA = pill(1.2, 0.34, '2 GHANTE', { at: [-0.7, 3.3, -2.5], bg: RED }); set.add(labA);
  const labB = pill(1.3, 0.34, 'KUCH MINUTE', { at: [0.75, 1.05, -2.5], bg: '#1d8f4a' }); set.add(labB);
  // sign-off: SAVE + neon NEWS
  const saveIcon = sign(0.55, 0.7, (g, w, h) => {
    g.shadowColor = YEL; g.shadowBlur = 20; g.fillStyle = YEL; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill();
    g.shadowBlur = 0; txt(g, 'SAVE', w / 2, h * 0.4, h * 0.15, INKC);
  }, { px: 260, at: [-0.62, 1.8, -0.1], glowI: 0.7, order: 5 });
  set.add(saveIcon);
  const letters = ['N', 'E', 'W', 'S'].map((ch, i) => { const q = neonText(ch, { w: 1.05, h: 1.4, color: i % 2 ? CYAN : RED, at: [-1.62 + i * 1.08, 2.75, -3.05], intensity: 1.0, px: 200 }); set.add(q); return q; });
  const keyHalo = halo(RED, 7, 0.4, [0, 2.75, -3.1]); set.add(keyHalo);
  set.add(P.confetti({ at: [0, 3.2, -1.6], t0: T.key + 0.05, count: 150, speed: 4.5, gravity: 3, life: 1.6, colors: [RED, WHITE, BLUE, GOLD, CYAN], seed: 41 }));
  set.add(fx.burst({ at: [0, 2.75, -2.8], t0: T.key, count: 80, speed: 3.6, gravity: 2, life: 1.0, color: '#ffd8e0', mote: 0.05, intensity: 2.6, dir: [0, 0.2, 1], cone: 1.3, seed: 44 }));
  // light
  set.add(world.ambient({ sky: '#b8c4ff', ground: '#1a1840', intensity: 0.55 }));
  set.add(world.spot({ from: [0.6, 4.6, 3.2], to: [0, 1.4, -0.6], color: '#fff1dc', intensity: 0.85, angle: 34, penumbra: 0.6, mapSize: 1024 }));
  const rimR = new THREE.DirectionalLight(RED, 0.9); rimR.position.set(-3, 3, -3); set.add(rimR);
  const rimB = new THREE.DirectionalLight(BLUE, 0.9); rimB.position.set(3, 3, -3); set.add(rimB);
  const spotDim = world.spot({ from: [0, 5.2, 0.4], to: [0, 1.2, -0.6], color: '#cbbcff', intensity: 0, angle: 18, penumbra: 0.5, mapSize: 512, shadow: false }); set.add(spotDim);
  set.add(fx.dust({ center: [0, 3, -1], size: [6, 3, 3], count: 30, color: '#dfe6ff', mote: 0.02, intensity: 0.9 }));

  const pageAt = (t) => (t < 1.15 ? 'breaking' : t < T.editing ? 'pakda' : t < T.par ? 'mug' : t < T.sootron ? 'hathiyaar' : t < 39.4 ? 'sources' : t < T.key - 0.4 ? 'mug' : 'dark');
  set.onUpdate((t) => {
    const pg = pageAt(t); for (const k in pages) pages[k].visible = k === pg;
    if (pg === 'mug' && t > 39.4) pages.mug.visible = false;
    if (t > 39.4 && t < T.key - 0.4) pages.dark.visible = true;
    // mugshot flash-in on "Editing"
    pages.mug.material.color.setScalar(t > T.editing && t < T.editing + 0.25 ? 1.6 : 1);
    globe.rotation.y = t * 0.6; gRing.rotation.z = t * 0.9; globe.visible = t < T.key - 0.4;
    // sting banners
    const a = E.outBack(seg(t, 0.0, 0.32), 1.6), b = E.outBack(seg(t, 0.42, 0.72), 1.6), out = E.inBack(seg(t, 1.0, 1.22));
    banA.position.set(lerp(-7, 0, a) + out * 8, 3.05 + bob(t, 0.03, 1.5), -0.4); banA.rotation.z = (1 - a) * 0.2 - 0.04;
    banB.position.set(lerp(7, 0.6, b) - out * 8, 2.2 + bob(t, 0.03, 1.5, 0.3), -0.3); banB.rotation.z = 0.05;
    banA.visible = t < 1.25; banB.visible = t > 0.4 && t < 1.25;
    sweeps.forEach((q, i) => { q.visible = t < 1.4 || (t > T.chorF && t < 36.4); q.rotation.z = Math.sin(t * 5 + i * 3) * 0.6; });
    rimR.intensity = 0.9 + (t < 4 ? 0.6 * (Math.floor(t * 4) % 2) : 0); rimB.intensity = 0.9 + (t < 4 ? 0.6 * (1 - (Math.floor(t * 4) % 2)) : 0);
    // naya hathiyaar: lights dim, single spotlight
    const dim = t > T.par && t < 21.7 ? E.inOutSine(seg(t, T.par, T.par + 0.5)) : 0;
    spotDim.intensity = dim * 1.6;
    // bars
    const ha = t > T.do2 - 0.2 ? 0.2 + 1.7 * E.outBack(seg(t, T.ghante2, T.ghante2 + 0.45), 1.8) : 0;
    barA.scale.set(1, Math.max(1e-3, ha), 1); barA.visible = ha > 0.01 && t < 34.9;
    const hb = t > T.kuch ? 0.35 * E.outBack(seg(t, T.minute, T.minute + 0.35), 2) : 0;
    barB.scale.set(1, Math.max(1e-3, hb), 1); barB.visible = hb > 0.01 && t < 34.9;
    setS(labA, t > T.ghante2 && t < 34.9 ? pop(t, T.ghante2 + 0.2) : 0); labA.position.y = 0.3 + ha + 0.3;
    setS(labB, t > T.minute && t < 34.9 ? pop(t, T.minute + 0.15) : 0);
    // sign-off
    setS(saveIcon, t > T.save && t < T.key ? pop(t, T.save, 0.35) : 0); saveIcon.rotation.z = bob(t, 0.06, 1.2);
    letters.forEach((q, i) => { const on = ignite(t, T.key + i * 0.09, 0.3, 7 + i); q.visible = on > 0; });
    keyHalo.visible = t > T.key + 0.3; keyHalo.scale.setScalar(7 + Math.sin(t * 5) * 0.4);
    strip.material.color.set(RED).multiplyScalar(t > T.key ? 1.3 + 0.3 * Math.sin(t * 14) : 1.0);
  });
  return set;
}

// ---------------------------------------------------------------- SET: field report outside the creator's house + the creator's room
function house() {
  const set = new Set3D({
    background: '#070a1e', fog: { color: '#0e1330', density: 0.035 },
    grade: { vignette: 0.36, vignetteColor: '#03040c', saturation: 1.1, contrast: 1.05 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#eef0ff',
  });
  HUDS.house = makeHud(set, { place: 'GHATNA STHAL' });
  set.add(world.sky({ top: '#03040f', bottom: '#1b2050', clouds: 0, radius: 120 }));
  const ground = world.quad({ size: [60, 40], at: [0, 0, -5], rot: [-Math.PI / 2, 0, 0], material: toon('#1c2034') }); ground.receiveShadow = true; set.add(ground);
  set.add(world.box({ size: [30, 0.12, 2.2], at: [0, 0.06, 2.0], color: '#262a40', shadow: false }));
  // the house
  set.add(world.box({ size: [7, 4.2, 4], at: [0, 2.1, -4.5], color: '#e2b87a' }));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 1.8, 4), toon('#8a3b2c')); roof.position.set(0, 5.1, -4.5); roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, 0.65); set.add(roof);
  set.add(world.box({ size: [1.1, 2.0, 0.1], at: [-1.6, 1.0, -2.45], color: '#5a3420' }));
  set.add(halo('#ffcf80', 0.5, 0.9, [-1.0, 1.3, -2.3]));
  const winQ = sign(1.8, 1.3, (g, w, h) => { g.fillStyle = '#ffd98a'; g.fillRect(0, 0, w, h); g.fillStyle = '#5b3fd6'; rr(g, w * 0.2, h * 0.3, w * 0.6, h * 0.4, 10); g.fill(); g.fillStyle = '#7a5a3a'; g.fillRect(w / 2 - 6, 0, 12, h); g.fillRect(0, h / 2 - 6, w, 12); g.lineWidth = 14; g.strokeStyle = '#7a5a3a'; g.strokeRect(0, 0, w, h); }, { px: 180, at: [1.3, 2.2, -2.44], glowI: 0.9 });
  set.add(winQ);
  set.add(halo('#ffd98a', 2.6, 0.35, [1.3, 2.2, -2.3]));
  // police tape between poles (zig)
  const poles = [[-3.6, -1.6], [-1.2, -1.2], [1.2, -1.3], [3.6, -1.7]];
  poles.forEach(([x, z]) => { set.add(world.box({ size: [0.08, 1.1, 0.08], at: [x, 0.55, z], color: '#f5c518' })); set.add(world.box({ size: [0.16, 0.1, 0.16], at: [x, 1.12, z], color: '#141418' })); });
  const tapeTex = world.drawnTexture(1024, 64, (g, w, h) => { g.fillStyle = '#f5d000'; g.fillRect(0, 0, w, h); for (let x = -40; x < w; x += 340) txt(g, 'DO NOT EDIT • CRIME SCENE •', x, h / 2 + 2, h * 0.6, INKC, { align: 'left' }); }, { repeat: [1, 1] });
  for (let i = 0; i < poles.length - 1; i++) { const [x1, z1] = poles[i], [x2, z2] = poles[i + 1]; const L = Math.hypot(x2 - x1, z2 - z1); const q = world.quad({ size: [L, 0.13], at: [(x1 + x2) / 2, 1.0 - (i % 2) * 0.05, (z1 + z2) / 2], rot: [0, -Math.atan2(z2 - z1, x2 - x1), 0], material: world.flat({ map: tapeTex, side: THREE.DoubleSide }) }); set.add(q); }
  // police car light bars (flashing halos) + street lamp
  const sir = [[-4.6, RED], [-4.1, BLUE]].map(([x, c]) => { const m = world.box({ size: [0.4, 0.14, 0.22], at: [x, 1.4, 0.2], material: neon(c, 2.6), shadow: false }); set.add(m); const h = halo(c, 2.6, 0.6, [x, 1.4, 0.3]); set.add(h); return [m, h]; });
  set.add(world.box({ size: [2.0, 0.9, 1.0], at: [-4.35, 0.75, 0.2], color: '#e8ecff' }));
  set.add(world.box({ size: [2.1, 0.2, 1.0], at: [-4.35, 0.75, 0.2], color: '#1b2a6a' }));
  set.add(world.box({ size: [0.1, 4, 0.1], at: [4.6, 2, 0.6], color: '#2a2a3a' }));
  set.add(halo('#ffe6b0', 1.0, 0.6, [4.3, 3.9, 0.6]));
  set.add(fx.lightCone({ at: [4.3, 3.9, 0.6], dir: [0, -1, 0], length: 3.9, radius: 1.4, color: '#ffdca0', opacity: 0.13, intensity: 1 }));
  // witness bubbles + REC on the reporter's camera
  const bub = (s, at, bg = '#d8d8e4', fg = INKC) => { const q = sign(1.9, 0.62, (g, w, h) => { g.fillStyle = INKC; rr(g, 2, 2, w - 4, h * 0.78, h * 0.3); g.fill(); g.fillStyle = bg; rr(g, 10, 10, w - 20, h * 0.78 - 16, h * 0.26); g.fill(); g.beginPath(); g.moveTo(w * 0.2, h * 0.74); g.lineTo(w * 0.14, h * 0.98); g.lineTo(w * 0.34, h * 0.74); g.fill(); txt(g, s, w / 2, h * 0.39, fit(g, s, h * 0.34, w * 0.86), fg); }, { px: 220, at, order: 4 }); set.add(q); return q; };
  const bubA = bub('TIMELINE MEIN CHHUPA THA!', [1.15, 2.2, 0.45], YEL);
  const bubB = bub('MAINE DEKHA!', [-0.2, 2.55, 0.5]);
  set.add(fx.dust({ center: [0, 2, 0], size: [8, 3, 4], count: 30, color: '#d8deff', mote: 0.02, intensity: 0.8 }));
  set.add(world.ambient({ sky: '#7f8ad8', ground: '#1a1830', intensity: 0.5 }));
  set.add(world.spot({ from: [-0.5, 3.2, 3.4], to: [0, 1.2, 0], color: '#fff3dc', intensity: 0.9, angle: 32, penumbra: 0.6, mapSize: 1024 }));
  const rim = new THREE.DirectionalLight(RED, 0.8); rim.position.set(-4, 2.5, 1); set.add(rim);

  // ---- creator's room (x = 40)
  const RX = 40;
  const room = world.room({ w: 5, h: 3.2, d: 5, wall: { map: world.paintedTexture({ base: '#3d3a66', count: 220, seed: 9 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#4a3a30', planks: 5 }), tile: 2.2 }, ceiling: { color: '#2a2744' }, open: ['front'] });
  room.position.x = RX; set.add(room);
  set.add(world.box({ size: [1.7, 0.06, 0.8], at: [RX + 0.3, 0.74, -0.6], color: '#6a4a33' }));
  for (const x of [-0.45, 1.05]) set.add(world.box({ size: [0.06, 0.72, 0.7], at: [RX + x, 0.36, -0.6], color: '#4a3424' }));
  const lap = new THREE.Group(); lap.position.set(RX + 0.55, 0.78, -0.6); lap.rotation.y = -1.25; set.add(lap);
  lap.add(world.box({ size: [0.7, 0.03, 0.48], at: [0, 0.015, 0], color: '#b8bccc' }));
  const scr = new THREE.Group(); scr.position.set(0, 0.03, -0.24); scr.rotation.x = -0.25; lap.add(scr);
  scr.add(world.box({ size: [0.7, 0.46, 0.02], at: [0, 0.23, 0], color: '#2a2a36' }));
  scr.add(sign(0.64, 0.4, (g, w, h) => { g.fillStyle = '#16121f'; g.fillRect(0, 0, w, h); const r = mulberry32(5); for (let i = 0; i < 26; i++) { g.fillStyle = ['#5b3fd6', '#f5c518', '#55525e', '#ff8a1f'][Math.floor(r() * 4)]; g.fillRect(8 + i * (w - 16) / 26, h * 0.55, (w - 16) / 26 - 3, h * 0.2); } g.strokeStyle = RED; g.lineWidth = 4; g.beginPath(); g.moveTo(w * 0.62, h * 0.4); g.lineTo(w * 0.62, h * 0.85); g.stroke(); txt(g, '2:00:00', w / 2, h * 0.22, h * 0.15, RED); }, { px: 500, at: [0, 0.23, 0.012], glowI: 0.8 }));
  const chair = new THREE.Group(); chair.position.set(RX - 0.35, 0, -0.55); set.add(chair);
  chair.add(world.box({ size: [0.55, 0.08, 0.5], at: [0, 0.38, 0], color: '#2a2440' })); chair.add(world.box({ size: [0.08, 0.7, 0.5], at: [-0.28, 0.75, 0], color: '#2a2440' }));
  const wallClock = clockProp('2:00'); wallClock.position.set(RX - 1.2, 2.25, -2.4); wallClock.scale.setScalar(0.85); set.add(wallClock);
  set.add(neonText('2 GHANTE...', { w: 1.6, h: 0.45, color: RED, at: [RX + 1.1, 1.95, -2.45], intensity: 1.0 }));
  const sweat = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), neon('#8fd8ff', 1.2)); set.add(m); return m; });
  const lamp = world.spot({ from: [RX + 0.6, 2.9, 0.6], to: [RX, 0.9, -0.6], color: '#ffe2b0', intensity: 0.9, angle: 40, penumbra: 0.6, mapSize: 1024 }); set.add(lamp);
  set.add(halo('#ffe2b0', 0.5, 0.6, [RX + 0.6, 2.9, 0.6]));
  set.add(fx.burst({ at: [RX + 0.3, 1.1, -0.6], t0: T.kaatne, count: 20, speed: 1.6, gravity: 4, life: 0.7, color: '#e6e8ff', mote: 0.03, intensity: 1.4, dir: [0, 1, 0.5], cone: 1, seed: 8 }));

  set.onUpdate((t) => {
    const ph = Math.floor(t * 6) % 2;
    sir.forEach(([m, h], i) => { const on = (ph + i) % 2 === 0; m.visible = on; h.visible = on; });
    rim.color.set(ph ? RED : BLUE);
    setS(bubA, t > T.kehna && t < 10.0 ? pop(t, T.kehna, 0.3) : 0); bubA.rotation.z = bob(t, 0.03, 1.1);
    setS(bubB, t > T.gawaahon + 0.1 && t < 10.0 ? pop(t, T.gawaahon + 0.15, 0.3) : 0); bubB.rotation.z = bob(t, 0.03, 1.3, 0.4);
    wallClock.userData.spin(t, 6);
    sweat.forEach((m, i) => { const a = ((t * 1.2 + i * 0.33) % 1); m.visible = t > T.kaatne; m.position.set(RX - 0.2 + i * 0.12 - 0.1, 1.75 - a * 0.9, -0.3); m.scale.setScalar(1 - a * 0.5); });
  });
  return set;
}

// ---------------------------------------------------------------- SET: the giant timeline (where the thief hides)
const LINE = ['clip', 'clip', 'umm', 'clip', 'accha', 'retake', 'pause', 'clip', 'best', 'clip', 'umm', 'clip'];
const FILL = { umm: true, accha: true, pause: true, retake: true };
function layout(widths, gap = 0.12) { const tot = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1); let x = -tot / 2; return widths.map((w) => { const c = x + w / 2; x += w + gap; return c; }); }
const X0 = layout(LINE.map((k) => BLOCK[k].w));
const KEEP = LINE.map((k, i) => i).filter((i) => !FILL[LINE[i]] && LINE[i] !== 'best');
const XP = (() => { const xs = layout([0.9, ...KEEP.map(() => 0.9)], 0.08); const o = { best: xs[0] }; KEEP.forEach((i, j) => { o[i] = xs[j + 1]; }); return o; })();
const BY = 0.78;   // block centre height
function timeline() {
  const set = new Set3D({
    background: '#0a0620', fog: { color: '#160b34', density: 0.03 },
    grade: { vignette: 0.36, vignetteColor: '#05020f', saturation: 1.12, contrast: 1.04 },
    bloom: { strength: 0.65, radius: 0.55, threshold: 1.0 }, charTint: '#f2eeff',
  });
  HUDS.timeline = makeHud(set, { place: 'EXCLUSIVE' });
  const grid = new THREE.GridHelper(120, 80, new THREE.Color(VIO).multiplyScalar(1.3), new THREE.Color('#3a2a7a').multiplyScalar(1.1)); set.add(grid);
  set.add(world.sky({ top: '#05030f', bottom: '#2a1060', clouds: 0, radius: 120 }));
  // glowing track under the blocks + timecode ruler
  set.add(glowQuad(15.5, 0.9, VIO, 0.35, { at: [0, 0.02, 0], rot: [-Math.PI / 2, 0, 0], soft: false }));
  set.add(sign(15.5, 0.36, (g, w, h) => { g.fillStyle = 'rgba(20,14,40,0.9)'; g.fillRect(0, 0, w, h); g.strokeStyle = '#cbbcff'; g.lineWidth = 3; for (let i = 0; i <= 60; i++) { const x = (i * w) / 60; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, i % 5 ? h * 0.3 : h * 0.6); g.stroke(); if (i % 10 === 0) txt(g, `${i / 5}:00`, x + 4, h * 0.78, h * 0.3, '#cbbcff', { align: 'left', weight: 700 }); } }, { px: 120, at: [0, 0.02, 0.62], rot: [-Math.PI / 2, 0, 0] }));
  // blocks: box + front face
  const tex = {}; const faceTex = (k) => tex[k] ??= world.drawnTexture(Math.round(BLOCK[k].w * 260), 360, drawBlock(k));
  const blocks = LINE.map((k, i) => {
    const B = BLOCK[k]; const g = new THREE.Group(); g.position.set(X0[i], BY, 0); set.add(g);
    g.add(world.box({ size: [B.w, 1.38, 0.22], at: [0, 0, -0.01], color: '#120c26' }));
    const face = world.quad({ size: [B.w, 1.38], at: [0, 0, 0.105], material: k === 'best' ? world.glow({ map: faceTex(k), color: '#ffffff', intensity: 0.95, transparent: true }) : world.flat({ map: faceTex(k), transparent: true }) }); face.renderOrder = 2; g.add(face);
    g.userData = { k, face };
    return g;
  });
  // playhead
  const playhead = glowQuad(0.06, 2.4, RED, 2.4, { at: [-6, 1.2, 0.2], soft: false }); set.add(playhead);
  const phTop = sign(0.3, 0.3, (g, w, h) => { g.fillStyle = RED; g.beginPath(); g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w / 2, h); g.fill(); }, { px: 200, at: [-6, 2.45, 0.2], glowI: 1.0, order: 3 }); set.add(phTop);
  // stolen clocks floating over the line
  const clocks = [[-4.5, 2.35], [-1.6, 2.6], [2.6, 2.4]].map(([x, y], i) => { const c = clockProp(i === 1 ? '2:00' : '1:00'); c.position.set(x, y, -0.2); c.scale.setScalar(0.6); set.add(c); c.userData.home = [x, y, -0.2]; return c; });
  const minus = pill(1.6, 0.42, '-2 GHANTE', { at: [-1.9, 3.3, 0.2], bg: RED }); set.add(minus);
  // ShifuCut gadget (superhero reveal)
  const gadget = new THREE.Group(); set.add(gadget);
  gadget.add(world.box({ size: [1.5, 2.6, 0.14], at: [0, 0, -0.08], color: '#120c26' }));
  gadget.add(neonFrame(1.75, 2.85, { color: VIO, intensity: 1.0 }));
  gadget.add(sign(1.38, 2.45, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a0b3a'); gr.addColorStop(1, '#3a1470'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = VIO; rr(g, w * 0.14, h * 0.3, w * 0.72, w * 0.72, 40); g.fill(); g.fillStyle = WHITE; g.beginPath(); g.moveTo(w * 0.4, h * 0.36); g.lineTo(w * 0.66, h * 0.3 + w * 0.36); g.lineTo(w * 0.4, h * 0.3 + w * 0.62); g.fill(); txt(g, 'ShifuCut', w / 2, h * 0.74, h * 0.07, WHITE); txt(g, 'AUTO CLEAN', w / 2, h * 0.82, h * 0.04, '#cbbcff', { weight: 700 }); }, { px: 160, at: [0, 0, 0.0], glowI: 0.75 }));
  const gHalo = halo(VIO, 5, 0.45, [0, 0, -0.3]); gadget.add(gHalo);
  const beam = fx.lightCone({ at: [0, 4.2, 0.1], dir: [0, -1, 0], length: 4.2, radius: 2.0, color: '#b8a8ff', opacity: 0.16, intensity: 1 }); set.add(beam);
  const gName = neonText('ShifuCut', { w: 3.2, h: 0.9, color: VIO, at: [0, 5.15, 0.0], intensity: 1.1 }); set.add(gName);
  set.add(fx.burst({ at: [0, 3.8, 0.2], t0: T.shifu + 0.05, count: 110, speed: 4.2, gravity: 2.5, life: 1.2, color: '#d8ccff', mote: 0.06, intensity: 2.8, dir: [0, 0.2, 1], cone: 1.4, seed: 51 }));
  // raw card flying into the gadget
  const rawCard = sign(1.4, 0.9, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 20); g.fillStyle = '#2a1d52'; g.fill(); g.lineWidth = 8; g.strokeStyle = WHITE; g.stroke(); txt(g, 'RAW VIDEO', w / 2, h * 0.35, h * 0.16, YEL); txt(g, '1:00:00', w / 2, h * 0.65, h * 0.2, WHITE); }, { px: 220, order: 5 }); set.add(rawCard);
  set.add(fx.burst({ at: [0, 3.6, 0.3], t0: T.daalo, count: 50, speed: 2.8, gravity: 1.5, life: 0.8, color: '#e0d8ff', mote: 0.05, intensity: 2.6, dir: [0, 0, 1], cone: 1.2, seed: 52 }));
  // zap beams + shatter bursts for fillers
  const zapT = (k) => (k === 'umm' || k === 'accha' ? T.fillers : k === 'pause' ? T.pause2 : T.retakes);
  const zaps = LINE.map((k, i) => { if (!FILL[k]) return null; const q = glowQuad(0.16, 3.6, CYAN, 2.4, { at: [X0[i], 2.4, 0.2] }); set.add(q); set.add(fx.burst({ at: [X0[i], BY, 0.25], t0: zapT(k) + 0.05, count: 46, speed: 3.2, gravity: 6, life: 0.9, color: k === 'pause' ? '#b0aec0' : k === 'retake' ? '#9cc4ff' : '#ffe680', mote: 0.06, intensity: 2.4, dir: [0, 0.6, 1], cone: 1, seed: 60 + i })); return q; });
  set.add(fx.burst({ at: [0, 1.2, 0.3], t0: T.saaf, count: 60, speed: 2.4, gravity: 1, life: 1.0, color: '#fff7c8', mote: 0.05, intensity: 2.4, dir: [0, 1, 0.5], cone: 1.4, seed: 70 }));
  const hookPill = pill(1.3, 0.44, 'HOOK', { at: [XP.best, 2.05, 0.3], bg: '#b0127e', rim: '#e8d8f0' }); set.add(hookPill);
  set.add(fx.burst({ at: [XP.best, BY + 0.4, 0.4], t0: T.hook + 0.05, count: 60, speed: 3.4, gravity: 2.5, life: 1.0, color: '#ffe6a0', mote: 0.06, intensity: 2.8, dir: [0, 0.4, 1], cone: 1.2, seed: 71 }));
  const CAP = [['Yeh hai', '#dcdce8', INKC], ['meri', '#d8d040', INKC], ['BEST LINE!', '#b0127e', WHITE]];
  const capY = [3.05, 2.55, 2.05];
  const caps = CAP.map(([s, bg, fg], i) => { const q = pill(1.5, 0.42, s, { at: [2.85, 6, 0.4], bg, fg, rim: '#d8d0ee' }); set.add(q); return q; });
  // escape: sirens + FARAAR + empty sack moth + KHAALI
  const sirens = [RED, BLUE].map((c, i) => { const h = halo(c, 3.2, 0.7, [i ? 1.2 : -1.2, 3.2, 1.0]); set.add(h); return h; });
  const faraar = pill(1.6, 0.44, 'FARAAR!', { at: [0.4, 1.75, 1.8], bg: '#c41226' }); set.add(faraar);
  const khaali = pill(1.2, 0.36, 'KHAALI!', { at: [4.75, 1.6, 0.5], bg: '#3a2d60', rim: YEL, fg: YEL }); set.add(khaali);
  const moth = new THREE.Group(); set.add(moth);
  moth.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.08, 4, 8), toon('#6a6458')));
  const wings = [-1, 1].map((s) => { const w = world.quad({ size: [0.16, 0.12], at: [s * 0.08, 0, 0], material: toon('#b8b0a0', { side: THREE.DoubleSide }) }); moth.add(w); return w; });
  set.add(fx.burst({ at: [4.35, 0.6, 0.7], t0: T.kuch2, count: 40, speed: 1.6, gravity: 0.6, life: 1.2, color: '#c8bfae', mote: 0.05, intensity: 1.4, dir: [0, 1, 0.3], cone: 1.2, seed: 80 }));
  set.add(P.speedLines({ center: [0, 1.5, 3], size: [10, 3, 30], count: 40, speed: 22, color: '#d8c8ff', intensity: 0.6, dir: -1 }));
  // light
  set.add(world.ambient({ sky: '#b8a8ff', ground: '#2a1840', intensity: 0.6 }));
  set.add(world.spot({ from: [1, 5.5, 4.5], to: [0, 0.8, 0], color: '#f0e8ff', intensity: 0.55, angle: 42, penumbra: 0.6, mapSize: 1024 }));
  const rim = new THREE.DirectionalLight(PINK, 0.9); rim.position.set(-3, 3, -4); set.add(rim);
  set.add(fx.dust({ center: [0, 2, 0], size: [10, 3, 4], count: 40, color: '#d8c8ff', mote: 0.02, intensity: 0.9 }));

  set.onUpdate((t) => {
    grid.position.z = (t * 0.6) % 1.5;
    blocks.forEach((g, i) => {
      const k = g.userData.k; let x = X0[i], y = BY, s = 1, sx = 1, rz = 0;
      // the thief inserts fillers
      if (k === 'umm') s = pop(t, T.umm + (i > 5 ? 0.12 : 0), 0.35);
      if (k === 'accha') s = pop(t, T.accha, 0.35);
      if (k === 'pause') { s = t > T.lamba ? 1 : 0; sx = t > T.lamba ? Math.max(0.05, E.outBack(seg(t, T.lamba, T.pause + 0.3), 1.4)) : 0.05; }
      // zapped
      if (FILL[k] && t > zapT(k)) { const a = t - zapT(k); y = BY - 3 * a * a; x += a * (i % 2 ? 0.9 : -0.9); rz = a * 4 * (i % 2 ? 1 : -1); s *= clamp01(1.1 - a * 1.4); }
      // pack + best to front
      if (!FILL[k] && t > T.sab) { const u = E.outBack(seg(t, T.sab, T.sab + 0.45), 1.3); x = lerp(X0[i], k === 'best' ? X0[i] : XP[i], u); }
      if (k === 'best' && t > T.best) { const u = E.inOutCubic(seg(t, T.best, T.hook)); x = lerp(X0[i], XP.best, u); y = BY + Math.sin(u * Math.PI) * 1.4; g.position.z = Math.sin(u * Math.PI) * 0.6; }
      if (k === 'best') g.userData.face.material.color.setScalar(t > T.line && t < 31 ? 1.0 + 0.15 * Math.sin(t * 10) : 0.9);
      // highlight when named
      if ((k === 'umm' && t > T.fillers - 0.4 && t < T.fillers) || (k === 'pause' && t > T.pause2 - 0.4 && t < T.pause2) || (k === 'retake' && t > T.retakes - 0.4 && t < T.retakes)) y += 0.12 * Math.abs(Math.sin(t * 14));
      g.position.x = x; g.position.y = y + (t < T.sab ? bob(t, 0.02, 0.6, i * 0.2) : 0); g.rotation.z = rz;
      g.scale.set(Math.max(1e-4, s * sx), Math.max(1e-4, s), Math.max(1e-4, s)); g.visible = s > 0.002;
    });
    const phx = t < T.shifu ? -6 + ((t * 0.9) % 12) : -6.5 + seg(t, T.sab, T.hook) * 0.2; playhead.position.x = phx; phTop.position.x = phx;
    // clocks
    clocks.forEach((c, i) => {
      c.userData.spin(t, 1); const [hx, hy, hz] = c.userData.home;
      c.position.set(hx, hy + bob(t, 0.06, 0.6, i * 0.3), hz); c.rotation.y = bob(t, 0.2, 0.4, i);
      if (i === 1) { const u = E.inOutCubic(seg(t, T.churaana, T.churaana + 0.35)); if (t > T.churaana) { c.position.lerp(new THREE.Vector3(-1.95, 0.75, -0.75), u); setS(c, 0.6 * (1 - u)); } }
      if (i !== 1) c.visible = t < 21.7;
    });
    setS(minus, t > T.churaana + 0.3 && t < 8.4 ? pop(t, T.churaana + 0.35) : 0);
    // gadget descends at "ShifuCut"
    const gd = E.outBack(seg(t, T.shifu - 0.15, T.shifu + 0.45), 1.2);
    gadget.position.set(0, lerp(9, 3.75, gd) + (t > T.shifu ? bob(t, 0.06, 0.7) : 0), -0.3); gadget.visible = t > T.shifu - 0.2 && t < 34.8;
    gadget.rotation.y = t < T.shifu + 0.5 ? (1 - gd) * 2.5 : Math.sin(t * 0.8) * 0.12;
    gHalo.scale.setScalar(5 + (t > T.shifu ? 3 * Math.exp(-(t - T.shifu) * 3) : 0));
    beam.visible = gadget.visible && t > T.shifu + 0.2; setS(gName, t > T.shifu && t < T.raw + 0.4 ? pop(t, T.shifu + 0.1, 0.35) : 0);
    // raw card
    const rc = seg(t, T.raw, T.daalo); rawCard.visible = t > T.raw && t < T.daalo + 0.05;
    rawCard.position.set(lerp(-2.0, 0, E.inCubic(rc)), lerp(2.2, 3.7, E.outCubic(rc)), lerp(1.6, -0.1, rc)); rawCard.rotation.z = (1 - rc) * 0.4; rawCard.scale.setScalar(1 - rc * 0.6);
    // zaps
    zaps.forEach((q, i) => { if (!q) return; const z0 = zapT(LINE[i]); q.visible = t > z0 - 0.1 && t < z0 + 0.12; q.scale.x = 1 + Math.sin(t * 60) * 0.3; });
    setS(hookPill, t > T.hook && t < 31 ? pop(t, T.hook + 0.05, 0.35) : 0); hookPill.position.y = 2.05 + bob(t, 0.05, 0.8);
    caps.forEach((q, i) => { const t0 = T.captions + i * 0.18; const u = E.spring(t - t0, 3, 0.4); q.visible = t > t0 && t < 31; q.position.y = 6 - (6 - capY[i]) * u; q.rotation.z = (1 - clamp01(t - t0)) * 0.3 * (i - 1); });
    // escape
    const esc = t > 34.85 && t < 36.45; sirens.forEach((h, i) => { h.visible = esc && (Math.floor(t * 7) + i) % 2 === 0; });
    setS(faraar, esc ? pop(t, T.faraar, 0.3) : 0); faraar.rotation.z = bob(t, 0.06, 2);
    setS(khaali, t > T.nahi ? pop(t, T.nahi, 0.35) : 0); khaali.rotation.z = bob(t, 0.05, 1.5);
    const mu = seg(t, T.kuch2, T.kuch2 + 1.6); moth.visible = t > T.kuch2 && t < T.kuch2 + 1.6;
    moth.position.set(4.35 + Math.sin(mu * 9) * 0.35 + mu * 0.6, 0.7 + mu * 2.0, 0.7 + Math.cos(mu * 7) * 0.2);
    wings.forEach((w, i) => { w.rotation.y = (i ? 1 : -1) * (0.3 + 0.9 * Math.abs(Math.sin(t * 30))); });
  });
  return set;
}

// ---------------------------------------------------------------- props worn from shot.update (engine-bug-proof)
const GEAR = {};
const thiefGear = (withSack = true) => (ctx) => {
  const th = ctx.cast.thief; if (!th) return;
  P.wear(th, 'head', GEAR.mask ??= maskBand());
  if (withSack) P.wear(th, 'R', GEAR.sack ??= sack());
};
const sackFill = (f) => () => { if (GEAR.sack) { const b = GEAR.sack.userData.bag; b.scale.set(f, 1.15 * f, f); } };
const reporterGear = (ctx) => { P.wear(ctx.cast.reporter, 'R', GEAR.mic ??= mic()); };
const creatorGear = (ctx) => { P.wear(ctx.cast.creator, 'R', GEAR.sc ??= scissors()); if (GEAR.sc) GEAR.sc.rotation.z = Math.sin(ctx.t * 22) * 0.25; };
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const runKeys = (t0, t1, from, to, face) => { const k = []; const n = Math.max(2, Math.round(((t1 - t0) * 30) / 3)); for (let i = 0; i <= n; i++) { const u = i / n; k.push({ t: t0 + u * (t1 - t0), pose: i % 2 ? 'runA' : 'runB', at: [lerp(from[0], to[0], u), from[1] + (i % 2 ? 0.05 : 0), lerp(from[2], to[2], u)], face }); } return k; };
const tiptoe = (t0, t1, from, to, face) => { const k = []; const n = Math.max(2, Math.round(((t1 - t0) * 30) / 5)); for (let i = 0; i <= n; i++) { const u = i / n; k.push({ t: t0 + u * (t1 - t0), pose: i % 2 ? ['walkA', { lean: 14, dy: -0.06 }] : ['walkB', { lean: 14, dy: -0.04 }], at: [lerp(from[0], to[0], u), from[1], lerp(from[2], to[2], u)], face }); } return k; };

export default defineVideo({
  cast: {
    anchor: { size: 0.5, body: { color: '#1b2a6a', pattern: 'tie', accent: RED, width: 0.66 }, hair: { style: 'cap', color: '#22160e' }, expr: 'neutral' },
    reporter: { size: 0.47, body: { color: '#d6336c', pattern: 'buttons', accent: '#ffd166' }, hair: { style: 'long', color: '#3a2214' }, expr: 'neutral' },
    aunty: { size: 0.46, body: { color: '#ff8fab', pattern: 'sash', accent: '#ffd166' }, hair: { style: 'bun', color: '#8c8c96' }, expr: 'surprised' },
    thief: { size: 0.47, body: { color: '#1b1b24', pattern: 'stripes', accent: '#f4f1ea', width: 0.62 }, hat: { style: 'beanie', color: '#111118' }, expr: 'smug' },
    creator: { size: 0.47, body: { color: '#2ec4b6', pattern: 'plain' }, hair: { style: 'bowl', color: '#2b1a10' }, expr: 'worried' },
  },
  sets: { studio, house, timeline },

  shots: [
    // ---- A. STUDIO: sting + lead
    cut({ id: 'sting', set: 'studio', start: 0,
      camera: [{ t: 0, pos: [0.3, 2.7, 3.2], look: [0.2, 2.65, -1], fov: 56, push: 0.05, arc: 1.5 }],
      update: P.chain(P.camFx({ hits: [0.06, 0.45], hitAmp: 0.07, punch: [[0.02, 0.1, 0.2], [T.news, 0.08, 0.16]] }), hud('studio', { show: false })),
      actors: { anchor: { at: [0, 0, -0.75], face: 0, track: [{ t: 0, pose: 'idle', expr: 'neutral' }] } },
    }),
    cut({ id: 'lead', set: 'studio', start: 1.15,
      camera: [{ t: 1.0, pos: [-2.6, 1.7, 4.6], look: [0, 1.7, -1.2], fov: 50, push: 0.1, arc: 3 }],
      update: P.chain(P.camFx({ punch: [[T.pakda, 0.1, 0.18]] }), hud('studio')),
      actors: { anchor: { at: [0, 0, -0.75], face: 0, track: [{ t: 1.0, pose: 'idle', expr: 'neutral' }, { t: T.chor, pose: ['point', { headTilt: -6 }], expr: 'suspicious' }, { t: T.pakda, pose: ['pointFwd', { lean: 6 }], expr: 'excited' }], talk: [[1.2, 3.7]] } },
    }),
    cut({ id: 'naam', set: 'studio', start: 4.0,
      camera: [{ t: 3.9, pos: [1.9, 1.95, 2.9], look: [-0.7, 2.3, -2.8], fov: 50, push: 0.06, arc: -2 }],
      update: P.chain(P.camFx({ hits: [T.editing], hitAmp: 0.06, punch: [[T.editing, 0.12, 0.18]], dutch: 5 }), hud('studio')),
      actors: { anchor: { at: [0, 0, -0.75], face: -15, track: [{ t: 3.9, pose: ['think', { headTilt: 8 }], expr: 'suspicious' }, { t: T.editing, pose: ['shock', { lean: -6 }], expr: 'surprised' }], talk: [[4.1, 4.4], [4.9, 5.4]] } },
    }),
    // ---- B. TIMELINE: the thief at work
    cut({ id: 'steal', set: 'timeline', start: 5.75,
      camera: [{ t: 5.6, pos: [-3.0, 1.9, 3.8], look: [-3.3, 1.35, -0.7], fov: 54, push: 0.05, arc: 2 },
        { t: T.churaana - 0.2, frames: 12, pos: [-1.4, 2.0, 3.0], look: [-1.9, 1.85, -0.6], fov: 52, push: 0.04, arc: -1.5, ease: 'inOutCubic' }],
      update: P.chain(thiefGear(), sackFill(1), P.camFx({ punch: [[T.ghante, 0.1, 0.18]], shake: 0.004 }), hud('timeline')),
      actors: { thief: { at: [-5, 0, -0.75], face: 90, track: [...tiptoe(5.6, 7.0, [-5, 0, -0.75], [-1.95, 0, -0.75], 90), { t: 7.05, pose: 'crouch', expr: 'smug' }, { t: 7.2, pose: 'pointUp', expr: 'excited', face: 160 }, { t: T.churaana + 0.3, pose: ['hips', { lean: -6 }], expr: 'smug', face: 180 }] } },
    }),
    // ---- C. FIELD REPORT
    cut({ id: 'reporter', set: 'house', start: 8.35,
      camera: [{ t: 8.2, pos: [0.3, 1.4, 5.6], look: [0.1, 1.5, 0], fov: 50, push: 0.07, arc: -2 }],
      update: P.chain(reporterGear, P.camFx({ shake: 0.008, punch: [[T.kehna, 0.08, 0.18]] }), hud('house')),
      actors: {
        reporter: { at: [-0.6, 0, 0.6], face: 10, track: [{ t: 8.2, pose: ['holdUp', { headTurn: -10 }], expr: 'neutral' }, { t: T.kehna, pose: ['holdUp', { headTurn: 20 }], expr: 'skeptical' }], talk: [[8.5, 9.3]] },
        aunty: { at: [0.75, 0, 0.35], face: -25, track: [{ t: 8.2, pose: 'idle', expr: 'surprised' }, { t: T.gawaahon + 0.1, pose: ['point', { lean: 8 }], expr: 'excited' }, { t: T.kehna, pose: ['armsUp', { headNod: -8 }], expr: 'furious' }], talk: [[8.6, 9.95]] },
      },
    }),
    cut({ id: 'peek', set: 'timeline', start: 9.95,
      camera: [{ t: 9.8, pos: [1.2, 1.25, 4.2], look: [-0.4, 1.1, 0], fov: 52, push: 0.07, arc: -2 },
        { t: T.chhup - 0.1, frames: 10, pos: [0.9, 1.45, 3.8], look: [-0.2, 1.15, -0.5], fov: 46, push: 0.06, arc: 1.5, ease: 'inOutCubic' }],
      update: P.chain(thiefGear(), sackFill(1.25), P.camFx({ punch: [[T.baithta, 0.12, 0.18]] }), hud('timeline')),
      actors: { thief: { at: [-0.52, 0, -0.65], face: 0, track: [{ t: 9.8, pose: 'crouch', expr: 'suspicious' }, { t: T.chhup, pose: ['crouch', { lean: 20, headTilt: 15 }], at: [-0.1, -0.15, -0.65], expr: 'smug' }, { t: T.baithta + 0.2, pose: ['crouch', { lean: 14, headTilt: -10 }], at: [-0.05, -0.15, -0.65], expr: 'happy' }] } },
    }),
    shot({ id: 'umm', set: 'timeline', start: 12.4,
      camera: [{ t: 12.3, pos: [-1.5, 2.4, 4.6], look: [-3.9, 0.9, 0], fov: 54, push: 0.06, arc: 2.5 }],
      update: P.chain(thiefGear(), sackFill(1.25), P.camFx({ hits: [T.umm, T.umm + 0.12], hitAmp: 0.04 }), hud('timeline')),
      actors: { thief: { at: [-3.1, 0, 0.75], face: -60, track: [{ t: 12.3, pose: 'carry', expr: 'smug' }, ...P.anticipate(T.umm, ['push', { lean: 10 }], { expr: 'excited' }), { t: T.har2, pose: ['hips', { lean: -8 }], expr: 'smug' }] } },
    }),
    cut({ id: 'accha', set: 'timeline', start: 14.35,
      camera: [{ t: 14.2, pos: [0.4, 0.9, 4.4], look: [-1.8, 1.2, 0], fov: 56, push: 0.06, arc: -2.5 }],
      update: P.chain(thiefGear(), sackFill(1.3), P.camFx({ dutch: -8, punch: [[T.accha, 0.1, 0.18]] }), hud('timeline')),
      actors: { thief: { at: [-0.9, 0, 0.9], face: -40, track: [{ t: 14.2, pose: 'crouch', expr: 'smug' }, ...P.jump({ t0: T.accha - 0.05, from: [-0.9, 0, 0.9], h: 0.35, dur: 0.4, land: ['cheer', { headNod: 6 }], expr: 'excited' })] } },
    }),
    cut({ id: 'pause', set: 'timeline', start: 15.4,
      camera: [{ t: 15.3, pos: [1.5, 6.5, 5.0], look: [0.6, 0.6, -0.2], fov: 54, push: 0.04, arc: 2 }],
      update: P.chain(thiefGear(), sackFill(1.45), P.camFx({ zoom: [[T.lamba, T.pause + 0.5, 1.25]] }), hud('timeline')),
      actors: { thief: { at: [1.9, 0, 1.0], face: -30, track: [{ t: 15.3, pose: ['hips', { lean: -6 }], expr: 'smug' }, { t: T.pause, pose: ['salute', { headTilt: 8 }], expr: 'smug' }] } },
    }),
    cut({ id: 'manual', set: 'house', start: 16.95,
      camera: [{ t: 16.8, pos: [38.3, 1.8, 3.3], look: [40.0, 1.15, -0.8], fov: 52, push: 0.07, arc: 2 }],
      update: P.chain(creatorGear, P.camFx({ shake: 0.006, punch: [[T.majboor, 0.12, 0.2]] }), hud('house')),
      actors: { creator: { at: [39.75, 0, -0.05], face: 70, track: [...P.loop({ t0: 16.8, t1: T.majboor, poses: [['holdOut', { lean: 8 }], ['holdUp', { lean: 4, headNod: 8 }]], every: 4, expr: 'worried' }), { t: T.majboor, pose: ['facepalm', { lean: 12 }], expr: 'sad' }, { t: T.karta + 0.2, pose: ['shrug', { headNod: -14 }], expr: 'sad' }] } },
    }),
    // ---- D. STUDIO: a new weapon
    cut({ id: 'weapon', set: 'studio', start: 19.25,
      camera: [{ t: 19.1, pos: [0, 1.6, 3.4], look: [0, 1.9, -2.0], fov: 48, push: 0.09, arc: 0 }],
      update: P.chain(P.camFx({ zoom: [[T.naya, T.aaya + 0.4, 1.2]], punch: [[T.hathiyaar, 0.06, 0.2]] }), hud('studio')),
      grade: { saturation: 0.85 },
      actors: { anchor: { at: [0, 0, -0.75], face: 0, track: [{ t: 19.1, pose: ['crossed', { headTilt: -6 }], expr: 'smug' }, { t: T.hathiyaar, pose: ['pointUp', { lean: 4 }], expr: 'excited' }], talk: [[19.35, 21.4]] } },
    }),
    // ---- E. TIMELINE: ShifuCut
    cut({ id: 'reveal', set: 'timeline', start: 21.7,
      camera: [{ t: 21.6, pos: [0.3, 1.5, 4.4], look: [0, 3.7, -0.3], fov: 56, push: 0.04, arc: -1.5 }],
      update: P.chain(thiefGear(), sackFill(1.45), P.camFx({ hits: [T.shifu + 0.3], hitAmp: 0.08 }), hud('timeline')),
      actors: { thief: { at: [2.6, 0, 1.0], face: -50, track: [{ t: 21.6, pose: 'idle', expr: 'smug' }, ...P.react('shock', T.shifu + 0.25), { t: 22.6, pose: 'cower', expr: 'worried' }] } },
    }),
    cut({ id: 'raw', set: 'timeline', start: 22.9,
      camera: [{ t: 22.8, pos: [-3.2, 2.6, 3.6], look: [-0.3, 3.4, -0.2], fov: 56, push: 0.06, arc: 2 }],
      update: P.chain(P.camFx({ punch: [[T.daalo, 0.1, 0.18]] }), hud('timeline')),
    }),
    cut({ id: 'zap', set: 'timeline', start: 24.05,
      camera: [{ t: 23.9, pos: [0.8, 2.2, 6.4], look: [0, 1.2, 0], fov: 60, push: 0.05, arc: -2 }],
      update: P.chain(P.camFx({ hits: [T.fillers, T.pause2, T.retakes], hitAmp: 0.06 }), hud('timeline')),
    }),
    shot({ id: 'saaf', set: 'timeline', start: 26.3,
      camera: [{ t: 26.2, pos: [-2.2, 1.4, 4.2], look: [-0.2, 0.9, 0], fov: 52, push: 0.06, arc: 2.5 }],
      update: P.chain(P.camFx({ punch: [[T.saaf, 0.08, 0.2]] }), hud('timeline')),
    }),
    cut({ id: 'hook', set: 'timeline', start: 27.6,
      camera: [{ t: 27.5, pos: [-1.0, 1.6, 3.8], look: [-1.8, 1.4, 0], fov: 54, push: 0.05, arc: -2 },
        { t: T.hook - 0.05, frames: 10, pos: [-3.2, 1.6, 3.2], look: [XP.best, 1.4, 0], fov: 52, push: 0.05, arc: 1.5, ease: 'inOutCubic' }],
      update: P.chain(P.camFx({ punch: [[T.hook, 0.1, 0.18]], hits: [T.hook + 0.05], hitAmp: 0.04 }), hud('timeline')),
    }),
    cut({ id: 'caps', set: 'timeline', start: 29.6,
      camera: [{ t: 29.5, pos: [1.6, 2.3, 5.0], look: [2.6, 2.3, 0], fov: 54, push: 0.05, arc: 2 }],
      update: P.chain(P.camFx({ hits: [T.captions + 0.15, T.captions + 0.33, T.captions + 0.51], hitAmp: 0.02 }), hud('timeline')),
    }),
    // ---- F. STUDIO: sources + chart
    cut({ id: 'sources', set: 'studio', start: 30.85,
      camera: [{ t: 30.7, pos: [-1.3, 2.6, 3.8], look: [0.2, 2.75, -3.2], fov: 56, push: 0.05, arc: 2 },
        { t: T.do2 - 0.15, frames: 14, pos: [0.0, 2.0, 3.6], look: [0, 1.75, -2.6], fov: 60, push: 0.05, arc: -1.5, ease: 'inOutCubic' }],
      update: P.chain(P.camFx({ punch: [[T.ghante2 + 0.2, 0.06, 0.18], [T.minute, 0.08, 0.18]] }), hud('studio')),
      actors: { anchor: { at: [-2.1, 0, -0.9], face: 30, track: [{ t: 30.7, pose: ['point', { headTurn: -20 }], expr: 'suspicious' }, { t: T.kuch, pose: ['shrug', { headTilt: 8 }], expr: 'surprised' }], talk: [[30.9, 34.8]] } },
    }),
    // ---- G. TIMELINE: escape with an empty sack
    cut({ id: 'run', set: 'timeline', start: 34.85,
      camera: [{ t: 34.7, pos: [-2.5, 0.9, 4.2], look: [0.8, 1.0, 0.6], fov: 58, push: 0.03, arc: -1 }],
      update: P.chain(thiefGear(), sackFill(1.45), P.camFx({ shake: 0.018, dutch: (t) => -7 + Math.sin(t * 3) * 2, punch: [[T.faraar, 0.1, 0.18]] }), hud('timeline')),
      actors: { thief: { at: [-3.5, 0, 0.9], face: 90, track: [...runKeys(34.7, 36.4, [-3.5, 0, 0.9], [4.0, 0, 0.9], 90)] } },
    }),
    cut({ id: 'empty', set: 'timeline', start: 36.4,
      camera: [{ t: 36.3, pos: [2.3, 1.25, 4.3], look: [4.4, 0.85, 0.8], fov: 48, push: 0.07, arc: 2 }],
      update: P.chain(thiefGear(), (ctx) => sackFill(lerp(1.45, 0.35, E.inBack(seg(ctx.t, T.churaane, T.churaane + 0.5))))(), P.camFx({ punch: [[T.nahi, 0.12, 0.18]] }), hud('timeline')),
      actors: { thief: { at: [4.3, 0, 0.8], face: -40, track: [{ t: 36.3, pose: ['holdOut', { headNod: 10 }], expr: 'excited' }, { t: T.churaane, pose: ['kneel', { headNod: 14 }], expr: 'surprised' }, { t: T.nahi, pose: ['kneel', { headNod: -10 }], expr: 'sad' }, { t: T.bacha, pose: ['facepalm'], expr: 'sad' }] } },
    }),
    // ---- H. STUDIO: sign-off + keyword
    cut({ id: 'signoff', set: 'studio', start: 39.4,
      camera: [{ t: 39.3, pos: [-0.6, 1.6, 3.0], look: [-0.2, 1.6, -1], fov: 50, push: 0.07, arc: -2 }],
      update: P.chain(P.camFx({ punch: [[T.save, 0.08, 0.18]] }), hud('studio')),
      actors: { anchor: { at: [0, 0, -0.75], face: 0, track: [{ t: 39.3, pose: 'idle', expr: 'happy' }, { t: T.save - 0.1, pose: ['point', { headTurn: -12 }], expr: 'excited' }], talk: [[39.5, 41.2]] } },
    }),
    shot({ id: 'key', set: 'studio', start: 41.2,
      camera: [{ t: 41.1, pos: [0.3, 1.5, 3.0], look: [0, 2.0, -2], fov: 52, push: 0.05, arc: 1 },
        { t: T.key - 0.1, frames: 16, pos: [0, 2.1, 5.2], look: [0, 2.5, -3], fov: 58, push: 0.04, arc: -1, ease: 'outCubic' }],
      update: P.chain(P.camFx({ hits: [T.key + 0.1], hitAmp: 0.05 }), hud('studio')),
      actors: { anchor: { at: [0, 0, -0.75], face: 0, track: [{ t: 41.1, pose: 'salute', expr: 'smug' }, ...P.react('cheer', T.key, { dur: 0.6 })] } },
    }),
  ],

  fx: [
    fx.flash({ t: 0.04, frames: 3, strength: 0.35, bloom: 0.5, color: '#ffd0d0' }),
    fx.flash({ t: T.editing, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffffff' }),
    fx.flash({ t: T.shifu, frames: 5, strength: 0.5, bloom: 0.9, color: '#d8ccff' }),
    fx.flash({ t: T.fillers, frames: 2, strength: 0.25, bloom: 0.4, color: '#d0f6ff' }),
    fx.flash({ t: T.hook + 0.05, frames: 3, strength: 0.3, bloom: 0.5, color: '#fff0c0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.4, bloom: 0.7, color: '#ffd0d8' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 19.3, gainDb: -12 }, { t: 21.7, gainDb: 0 }, { t: 39.4, gainDb: -4 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      { t: 0.02, file: 'audio/boom.wav', peakDb: -12 },
      { t: 0.05, file: 'audio/whoosh.wav', peakDb: -14 },
      { t: 0.45, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: 1.0, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.pakda, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.editing, file: 'audio/shutter.wav', peakDb: -16 },
      { t: T.editing + 0.05, file: 'audio/hit.wav', peakDb: -16 },
      { t: 5.75, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.churaana, file: 'audio/bubble.wav', peakDb: -18 },
      { t: T.churaana + 0.35, file: 'audio/poof.wav', peakDb: -20 },
      { t: 8.35, file: 'audio/bell.wav', peakDb: -24 },
      { t: T.chhup, file: 'audio/click.wav', peakDb: -22 },
      { t: T.umm, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.umm + 0.12, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.accha, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.lamba, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.pause + 0.2, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.kaatne, file: 'audio/snip.wav', peakDb: -18 },
      { t: T.kaatne + 0.5, file: 'audio/snip.wav', peakDb: -20 },
      { t: T.majboor, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.hathiyaar, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.shifu - 0.1, file: 'audio/whoosh.wav', peakDb: -14 },
      { t: T.shifu + 0.3, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.daalo, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.fillers, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.pause2, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.retakes, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.saaf, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.best, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.hook + 0.05, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.captions + 0.15, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.captions + 0.33, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.captions + 0.51, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.sootron, file: 'audio/click.wav', peakDb: -20 },
      { t: T.ghante2 + 0.1, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.minute, file: 'audio/ding.wav', peakDb: -18 },
      { t: 34.85, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.faraar, file: 'audio/bell.wav', peakDb: -18 },
      { t: T.churaane + 0.3, file: 'audio/poof.wav', peakDb: -20 },
      { t: T.nahi, file: 'audio/fail.wav', peakDb: -18 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
