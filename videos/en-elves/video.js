// en-elves: "The night after Christmas, the North Pole had one job left. The thank-you video..." (Comment A or B).
// Icy aurora night outside, amber timber workshop inside. The workshop is one long hall (zones along x) that the
// camera travels through; the ShifuCut phone stands in the snow like a monument with tiny elves at its feet.
import { defineVideo, Set3D, world, fx, THREE, mulberry32, defineExpression } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';
import { fr, hudGroup, hsign, wsign, cam, rbox, mesh, ball, cyl, torus, bulbs } from './kit.js';

const { pop, seg, E, setS, bob, rr, toon, clamp01, lerp } = P;
// a laughing face and a crying face (the linter only knows the built-in names, so they take slots this story never uses)
const LOL = 'furious', CRY = 'dead';
defineExpression(LOL, { eye: 'happy', brow: [-6, -6, 0.04], mouth: 'open' });
defineExpression(CRY, { eye: 'closed', brow: [-22, -22, 0.05], mouth: 'open' });

// ---------------------------------------------------------------- word times (words.json)
const T = {
  night: 0.24, xmas: 0.8, north: 1.68, had: 2.32, one: 2.64, job: 2.88, left: 3.2, thank: 4.16, video: 4.56,
  every: 5.6, elf: 5.92, filmed: 6.4, toy: 7.6, testing: 7.76, reindeer: 8.56, practice: 8.96, santas: 9.84, speech: 10.36, all: 10.96, f47: 11.36, takes: 12.08,
  six: 13.2, hours: 13.72, footage: 14.2, world: 14.88, span: 15.6, thirty: 16.2, seconds: 16.56,
  head: 17.64, tried: 18.08, editing: 18.4, hand: 19.12, midnight: 19.96, cut: 20.64, eleven: 20.96, cried: 22.2, twice: 22.56,
  then: 23.64, youngest: 24.0, whisp: 24.6, just: 25.52, drop: 25.76, shifu: 26.4, ums: 27.76, van1: 28.16, pauses: 29.12, van2: 29.76,
  santa2: 30.56, best: 31.0, jumped: 31.6, front: 32.08, every2: 32.88, gift: 33.2, starts: 33.6, someone: 34.36, cared: 34.84, tryy: 35.6, captions: 36.56, on: 36.96,
  posted: 37.8, deer: 38.56, woke: 39.08, so: 40.08, film: 41.36, next: 41.6, a: 42.48, sleigh: 43.2, crash: 43.52, b: 44.48, first: 45.68, reel: 46.0, comment: 46.8, a2: 47.36, b2: 47.84,
};
const NAVY = '#13204a', ICE = '#a9d4f5', SNOW = '#cfdcee', AMBER = '#ffb24d', TEAL = '#1f8f8a', CORAL = '#e8674f', PLUM = '#6b4fa0', INKC = '#1a1836', PAPER = '#f2e6cf', WOOD = '#a8713f';
const FT = '"Inter Display", Inter, "Arial Black", Arial, sans-serif';
const OUT = '#cfdfff', IN = '#fff2de', MID = '#c3c6ec', DAWN = '#fff0e8';
const dawn = (t) => t > 37.6 && t < 40.05;
const midnight = (t) => (t < 19.7 || t > 26.2 ? 0 : seg(t, 19.75, 20.0));

// zones of the workshop hall (x) and places outside
const ZL = -4, ZA = 0, ZB = 6.5, ZC = 13, ZG = 17, ZD = 21, ZE = 27;
const zone = (t) => (t < 5.5 ? ZL : t < 9.55 ? ZA : t < 13.1 ? ZB : t < 14.62 ? ZC : t < 17.3 ? ZG : t < 26.2 ? ZD : t < 36.4 ? ZE : t < 42.4 ? ZA : ZB);
const APX = -16, APY = 1.62, APZ = 0, APW = 1.3;      // the monument phone
const SLX = 1.7, SLZ = 1.4;                             // parked sleigh
const DX = 14;                                          // reindeer corner
const CX = 30;                                          // crash site

// ---------------------------------------------------------------- 2D
function tx(g, s, x, y, size, col, { maxW, w = 900, align = 'center', stroke, sw = 0 } = {}) {
  g.font = `${w} ${size}px ${FT}`; if (maxW) { const m = g.measureText(s).width; if (m > maxW) size *= maxW / m; g.font = `${w} ${size}px ${FT}`; }
  g.textAlign = align; g.textBaseline = 'middle'; if (stroke) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y);
}
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
/** plate with a snow cap: the label style of this video */
function plate(g, w, h, bg = NAVY, rim = ICE) {
  rr(g, 6, h * 0.12, w - 12, h * 0.86, h * 0.16); g.fillStyle = rim; g.fill(); rr(g, 16, h * 0.12 + 10, w - 32, h * 0.86 - 20, h * 0.12); g.fillStyle = bg; g.fill();
  g.fillStyle = '#f4f9ff'; g.beginPath(); g.moveTo(8, h * 0.24); const n = Math.max(4, Math.round(w / h / 0.45)); for (let i = 0; i < n; i++) { const a = 8 + (i * (w - 16)) / n, b = 8 + ((i + 1) * (w - 16)) / n; g.quadraticCurveTo((a + b) / 2, h * (0.27 + (i % 3) * 0.05), b, h * 0.22); } g.quadraticCurveTo(w - 6, h * 0.05, w - h * 0.2, h * 0.04); g.lineTo(h * 0.2, h * 0.03); g.quadraticCurveTo(6, h * 0.05, 8, h * 0.24); g.fill();
}
function santaPrev(g, x, y, w, h, t) {
  g.save(); rr(g, x, y, w, h, 8); g.clip(); const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#24386e'); gr.addColorStop(1, '#7a4a34'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  for (let i = 0; i < 9; i++) circ(g, x + w * (0.08 + ((i * 0.37) % 0.9)), y + h * (0.05 + ((i * 0.23) % 0.35)), w * 0.012, '#ffd98a');
  const cx = x + w / 2, cy = y + h * 0.42 + Math.sin(t * 3) * h * 0.006, R = w * 0.23;
  g.fillStyle = '#a32636'; rr(g, cx - w * 0.36, cy + R * 0.9, w * 0.72, h * 0.6, w * 0.2); g.fill(); g.fillStyle = PAPER; g.fillRect(cx - w * 0.04, cy + R, w * 0.08, h * 0.6);
  circ(g, cx, cy, R, '#fbeee0'); for (let i = 0; i <= 10; i++) { const a = -0.15 + (i / 10) * (Math.PI + 0.3); circ(g, cx + Math.cos(a) * R * 1.02, cy + R * 0.12 + Math.sin(a) * R * 1.05, R * 0.33, '#c4cfe0'); }
  g.fillStyle = '#a32636'; g.beginPath(); g.moveTo(cx - R * 1.0, cy - R * 0.5); g.quadraticCurveTo(cx, cy - R * 2.6, cx + R * 1.3, cy - R * 1.5); g.quadraticCurveTo(cx + R * 0.8, cy - R * 1.2, cx + R, cy - R * 0.5); g.fill(); circ(g, cx + R * 1.3, cy - R * 1.45, R * 0.24, '#f4f7fb'); g.fillStyle = '#f4f7fb'; rr(g, cx - R * 1.12, cy - R * 0.72, R * 2.24, R * 0.4, R * 0.2); g.fill();
  circ(g, cx - R * 0.36, cy - R * 0.05, R * 0.1, INKC); circ(g, cx + R * 0.36, cy - R * 0.05, R * 0.1, INKC); g.fillStyle = '#7a1f28'; g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.22, R * (0.08 + 0.14 * Math.abs(Math.sin(t * 8))), 0, 0, 7); g.fill(); g.restore();
}

// ---------------------------------------------------------------- models
function elfHat(R, c, c2) { // R = head radius in world units: long bent hat, striped cuff, bell, pointy ears
  const g = new THREE.Group(); const cone = (r0, r1, h, col, p, rz) => { const m = cyl(r1, r0, h, col, p, [0, 0, rz]); g.add(m); };
  g.add(torus(R * 0.84, R * 0.17, c2, [0, R * 0.62, 0], [Math.PI / 2, 0, 0])); cone(R * 0.82, R * 0.52, R * 0.75, c, [0, R * 0.98, 0], 0); cone(R * 0.53, R * 0.26, R * 0.75, c, [R * 0.16, R * 1.55, 0], -0.45); cone(R * 0.27, R * 0.05, R * 0.7, c, [R * 0.6, R * 1.9, 0], -1.25); g.add(ball(R * 0.15, '#f0b440', [R * 0.98, R * 1.96, 0]));
  for (const s of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(R * 0.2, R * 0.72, 12), '#f3d9c4', [s * R * 1.18, R * 0.1, -R * 0.02], [0, 0, -s * 1.15]); e.scale.z = 0.5; g.add(e); }
  g.rotation.x = -0.08; P.ink(g, R * 0.045, INKC); return g;
}
function santaGear(R) {
  const g = new THREE.Group(); const w = '#dfe6f0'; for (let i = 0; i <= 12; i++) { const a = -0.1 + (i / 12) * (Math.PI + 0.2); g.add(ball(R * (0.3 + 0.08 * Math.sin((i / 12) * Math.PI)), w, [Math.cos(a) * R * 0.98, -R * 0.12 - Math.sin(a) * R * 0.98, R * (0.12 + 0.3 * Math.sin((i / 12) * Math.PI))])); }
  for (const [x, y] of [[-0.3, -1.35], [0.3, -1.35], [0, -1.6]]) g.add(ball(R * 0.36, w, [x * R, y * R, R * 0.35]));
  const h = new THREE.Group(); g.add(h); h.add(torus(R * 0.84, R * 0.2, w, [0, R * 0.62, 0], [Math.PI / 2, 0, 0])); const c = '#a32636'; h.add(cyl(R * 0.55, R * 0.82, R * 0.7, c, [0, R * 0.95, 0])); h.add(cyl(R * 0.3, R * 0.56, R * 0.7, c, [R * 0.2, R * 1.45, 0], [0, 0, -0.55])); h.add(cyl(R * 0.08, R * 0.31, R * 0.7, c, [R * 0.68, R * 1.68, 0], [0, 0, -1.4])); h.add(ball(R * 0.24, w, [R * 1.08, R * 1.7, 0])); h.rotation.x = -0.1; P.ink(g, R * 0.04, INKC); return g;
}
function camProp(c) { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.position.set(0, 0.05, 0.05); b.add(rbox(0.2, 0.14, 0.1, 0.03, c)); b.add(cyl(0.045, 0.05, 0.07, '#20223c', [0, 0, 0.08], [Math.PI / 2, 0, 0])); b.add(cyl(0.032, 0.032, 0.01, '#7fc4ee', [0, 0, 0.12], [Math.PI / 2, 0, 0])); b.add(rbox(0.06, 0.03, 0.05, 0.01, '#f0b440', [0.05, 0.085, 0])); P.ink(b, 0.007, INKC); return g; }
function pipPhone() { const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.position.set(0, 0.14, 0.03); b.add(rbox(0.2, 0.38, 0.028, 0.035, '#17141c')); b.add(world.quad({ size: [0.176, 0.35], at: [0, 0, 0.0155], material: world.flat({ map: world.drawnTexture(300, 600, (q, w, h) => { q.fillStyle = '#0e0e13'; q.fillRect(0, 0, w, h); q.fillStyle = '#cdb8f5'; rr(q, 20, 90, w - 40, 260, 34); q.fill(); tx(q, 'ShifuCut', w / 2, 170, 52, '#15121f', { maxW: w * 0.74 }); q.fillStyle = '#d9d6e6'; rr(q, 44, 240, w - 88, 74, 37); q.fill(); tx(q, 'Drop a clip', w / 2, 278, 32, '#15121f'); for (let i = 0; i < 3; i++) { q.fillStyle = '#25252f'; rr(q, 20 + i * 90, 384, 78, 110, 18); q.fill(); circ(q, 59 + i * 90, 426, 18, '#7c4ddb'); } }), transparent: true }) })); return g; }
function deer(sleep) { // faces +x
  const g = new THREE.Group(), br = '#a9713f', dk = '#7a4c2a'; const by = sleep ? 0.26 : 0.72;
  const body = mesh(new THREE.CapsuleGeometry(0.24, 0.5, 8, 20), br, [0, by, 0], [0, 0, Math.PI / 2]); g.add(body); g.add(ball(0.07, '#e8d4b8', [-0.5, by + 0.08, 0]));
  const H = new THREE.Group(); g.add(H); g.userData.head = H; H.position.set(sleep ? 0.52 : 0.5, sleep ? 0.3 : 1.12, sleep ? 0.12 : 0); if (!sleep) g.add(cyl(0.1, 0.14, 0.5, br, [0.4, 0.95, 0], [0, 0, -0.35]));
  const hd = ball(0.17, br, [0, 0, 0]); hd.scale.set(1.15, 1, 0.95); H.add(hd); const sn = ball(0.11, '#d9b48a', [0.17, -0.05, 0]); sn.scale.set(1.2, 0.85, 1); H.add(sn); H.add(ball(0.035, '#3a2430', [0.3, -0.02, 0]));
  for (const s of [-1, 1]) { const e = mesh(new THREE.ConeGeometry(0.05, 0.18, 10), dk, [-0.05, 0.12, s * 0.18], [s * 1.2, 0, 0.2]); H.add(e);
    const an = (a, b, r = 0.018) => { const A0 = new THREE.Vector3(...a), B0 = new THREE.Vector3(...b), m = cyl(r, r, A0.distanceTo(B0), '#e0c090', [0, 0, 0]); m.position.copy(A0).add(B0).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B0.clone().sub(A0).normalize()); H.add(m); };
    an([-0.03, 0.13, s * 0.08], [-0.1, 0.38, s * 0.2]); an([-0.1, 0.38, s * 0.2], [-0.02, 0.56, s * 0.24]); an([-0.07, 0.28, s * 0.15], [0.06, 0.4, s * 0.2]); an([-0.1, 0.38, s * 0.2], [-0.2, 0.52, s * 0.28]); }

  g.add(torus(sleep ? 0.19 : 0.13, 0.045, '#3f8fd0', sleep ? [0.33, 0.27, 0.05] : [0.44, 0.99, 0], sleep ? [0, Math.PI / 2, 0] : [Math.PI / 2, -0.35, 0]));
  const legs = []; if (!sleep) for (const x of [-0.26, 0.28]) for (const s of [-1, 1]) { const l = new THREE.Group(); l.position.set(x, 0.62, s * 0.12); l.add(cyl(0.035, 0.028, 0.56, dk, [0, -0.28, 0])); l.add(cyl(0.04, 0.045, 0.07, '#3a2430', [0, -0.58, 0])); g.add(l); legs.push(l); } g.userData.legs = legs;
  P.ink(g, 0.012, INKC);
  const open = [], shut = []; for (const s of [-1, 1]) { const o = ball(0.026, INKC, [0.1, 0.05, s * 0.135]); H.add(o); open.push(o); const c = torus(0.03, 0.008, INKC, [0.1, 0.05, s * 0.15], [0, 0, Math.PI], Math.PI); H.add(c); shut.push(c); } g.userData.eyes = (o) => { open.forEach((m) => (m.visible = o)); shut.forEach((m) => (m.visible = !o)); }; g.userData.eyes(!sleep); return g;
}
function sleighModel() { // faces +x, seat top y = 0.62
  const g = new THREE.Group(); const s = new THREE.Shape(); s.moveTo(-0.95, 0.3); s.lineTo(0.7, 0.3); s.quadraticCurveTo(1.25, 0.34, 1.2, 0.95); s.quadraticCurveTo(1.12, 0.78, 0.95, 0.7); s.quadraticCurveTo(0.6, 0.62, 0.3, 0.64); s.quadraticCurveTo(-0.1, 0.62, -0.3, 0.8); s.quadraticCurveTo(-0.6, 1.35, -1.1, 1.3); s.quadraticCurveTo(-1.2, 0.7, -0.95, 0.3);
  for (const z of [-0.42, 0.42]) { const m = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), '#1c6f86', [0, 0, z - 0.035]); g.add(m); }
  g.add(world.box({ size: [1.7, 0.08, 0.8], at: [-0.1, 0.36, 0], color: '#155468' })); g.add(rbox(0.6, 0.2, 0.76, 0.08, PLUM, [-0.45, 0.52, 0])); g.add(rbox(0.2, 0.75, 0.76, 0.09, PLUM, [-0.86, 0.9, 0], [0, 0, 0.18]));
  for (const z of [-0.36, 0.36]) { g.add(cyl(0.035, 0.035, 2.1, '#e8b34a', [0, 0.06, z], [0, 0, Math.PI / 2])); g.add(torus(0.28, 0.035, '#e8b34a', [1.05, 0.34, z], [0, 0, -Math.PI / 2], Math.PI * 0.9)); for (const x of [-0.6, 0.5]) g.add(cyl(0.025, 0.025, 0.28, '#e8b34a', [x, 0.2, z])); }
  P.ink(g, 0.012, INKC); return g;
}
const reelTex = () => world.drawnTexture(256, 256, (g, w) => { circ(g, w / 2, w / 2, w / 2, '#8f9ab8'); circ(g, w / 2, w / 2, w * 0.45, '#b9c4dc'); for (let k = 0; k < 5; k++) { const a = (k / 5) * 6.283; circ(g, w / 2 + Math.cos(a) * w * 0.27, w / 2 + Math.sin(a) * w * 0.27, w * 0.115, '#2a2c4c'); } circ(g, w / 2, w / 2, w * 0.07, '#2a2c4c'); });
let RG = null; const reelMats = () => { const cap = toon('#ffffff', { map: reelTex() }); return [toon('#3a3550'), cap, cap]; };
const mkReel = (r, mats) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.36, 28), mats); m.castShadow = true; return m; };

// ---------------------------------------------------------------- SET 1: outside
function pole() {
  const set = new Set3D({ background: '#22386f', fog: { color: '#4666b0', density: 0.018 }, grade: { vignette: 0.32, vignetteColor: '#0a1238', saturation: 1.06, contrast: 1.03 }, bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: OUT });
  const add = (o) => (set.add(o), o);
  const skyN = world.sky({ top: '#0a1238', bottom: '#3f62b4', clouds: 0, radius: 180 }), skyD = world.sky({ top: '#6d8ad6', bottom: '#ffbf9c', clouds: 26, cloudColor: '#ffd9c8', radius: 180 }); set.add(skyN); set.add(skyD); const ob = (s) => s.object ?? s;
  { const r = mulberry32(3), p = []; for (let i = 0; i < 260; i++) { const a = r() * 6.28, e = 0.12 + r() * 1.2; p.push(Math.cos(a) * Math.cos(e) * 160, Math.sin(e) * 160, Math.sin(a) * Math.cos(e) * 160); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); set.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#dbe8ff', size: 2.6, sizeAttenuation: false, fog: false })), 'stars'); }
  // aurora ribbons
  const auT = world.drawnTexture(1024, 256, (g, w, h) => { const r = mulberry32(12); for (let x = 0; x < w; x += 5) { const k = 0.45 + 0.4 * Math.sin(x * 0.013) * Math.sin(x * 0.031 + 2) + r() * 0.16, gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(120,90,255,0)'); gr.addColorStop(0.45, `rgba(90,150,255,${k * 0.35})`); gr.addColorStop(0.85, `rgba(90,255,190,${k * 0.75})`); gr.addColorStop(1, 'rgba(90,255,190,0)'); g.globalAlpha = Math.min(1, Math.min(x, w - x) / (w * 0.22)); g.fillStyle = gr; g.fillRect(x, 0, 5, h); } });
  const aur = [[0, 15, -46, 120, 15, 0.1], [-24, 20, -52, 110, 13, -0.14], [28, 12, -50, 110, 12, 0.2]].map(([x, y, z, w, h, ry], i) => { const g = new THREE.PlaneGeometry(w, h, 60, 1), p = g.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, Math.sin(p.getX(k) * 0.16 + i * 2) * 4); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: auT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, color: new THREE.Color(0.8, 0.8, 0.8) })); m.position.set(x, y, z); m.rotation.y = ry; set.add(m); return m; });
  const gnd = add(world.quad({ size: [160, 90], at: [4, 0, -8], rot: [-Math.PI / 2, 0, 0], material: toon('#c3d3ec') })); gnd.receiveShadow = true;
  const r = mulberry32(7); for (let i = 0; i < 30; i++) { const m = ball(1, '#cddaf0', [-26 + r() * 66, -0.12, -3.2 - r() * 9]); m.scale.set(1.2 + r() * 2, 0.35 + r() * 0.4, 1 + r()); set.add(m); }
  set.add(world.hills({ count: 13, radius: 58, color: '#5c7cc0', height: 11 }));
  // snowy pines
  const pine = (x, z, s) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); g.add(cyl(0.1, 0.13, 0.5, '#4a3650', [0, 0.2, 0])); [[0.85, 1.0, 0.85], [0.66, 0.9, 1.4], [0.45, 0.8, 1.9]].forEach(([q, h, y]) => { g.add(mesh(new THREE.ConeGeometry(q, h, 9), '#26596e', [0, y, 0])); g.add(mesh(new THREE.ConeGeometry(q * 0.74, h * 0.72, 9), '#c9d9ee', [0, y + h * 0.16, 0])); }); set.add(g); };
  [[-4.6, -5, 1.7], [-6.4, -7.5, 2.2], [4.8, -5.5, 1.6], [6.6, -8, 2.3], [9.4, -5, 1.5], [APX - 2.3, -4.2, 1.7], [APX + 2.2, -4.6, 1.9], [APX - 4.4, -7, 2.4], [APX + 4.6, -7.5, 2.2], [APX + 0.4, -9, 2.4], [DX - 2.6, -4, 1.5], [DX + 3, -4.4, 1.7], [CX - 2.4, -4.2, 1.7], [CX + 2.2, -4.8, 2.0], [CX + 0.2, -8, 2.2]].forEach((a) => pine(...a));
  // ---- the workshop
  const W = new THREE.Group(); W.position.set(0, 0, -4.6); set.add(W); const log = world.plankTexture({ base: '#8a5a3c', planks: 9 });
  W.add(mesh(new THREE.BoxGeometry(4.2, 2.1, 2.6), toon('#ffffff', { map: log }), [0, 1.05, 0])); { const s = new THREE.Shape(); s.moveTo(-2.1, 0); s.lineTo(2.1, 0); s.lineTo(0, 2.1); s.closePath(); W.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 2.6, bevelEnabled: false }), toon('#7a4e36'), [0, 2.1, -1.3])); }
  for (const s of [-1, 1]) W.add(rbox(3.35, 0.3, 3.2, 0.14, '#cbd9ee', [s * 1.17, 3.24, 0], [0, 0, -s * 0.785])); for (let i = 0; i < 16; i++) { const u = (i + 0.5) / 16, s = i < 8 ? -1 : 1, k = Math.abs(u - 0.5) * 2; W.add(mesh(new THREE.ConeGeometry(0.05, 0.22 + (i % 3) * 0.1, 8), '#b4d6f2', [s * k * 2.3, 4.2 - k * 2.3 - 0.22, 1.55], [Math.PI, 0, 0])); }
  const winT = (k) => world.drawnTexture(256, 256, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, w * 0.7); gr.addColorStop(0, '#ffd68a'); gr.addColorStop(1, '#f08a30'); g.fillStyle = gr; g.fillRect(0, 0, w, w); g.fillStyle = '#7a3c1c'; if (k < 2) { circ(g, w * (0.4 + k * 0.2), w * 0.66, 34, '#7a3c1c'); g.beginPath(); g.moveTo(w * (0.27 + k * 0.2), w * 0.6); g.lineTo(w * (0.53 + k * 0.2), w * 0.6); g.lineTo(w * (0.5 + k * 0.2), w * 0.26); g.fill(); rr(g, w * (0.28 + k * 0.2), w * 0.76, w * 0.24, w * 0.4, 20); g.fill(); } g.fillStyle = '#5a3422'; g.fillRect(w / 2 - 7, 0, 14, w); g.fillRect(0, w / 2 - 7, w, 14); });
  for (const [x, k] of [[-1.35, 0], [1.35, 1]]) { W.add(rbox(1.0, 1.0, 0.12, 0.08, '#e2d2ba', [x, 1.1, 1.3])); W.add(world.quad({ size: [0.82, 0.82], at: [x, 1.1, 1.38], material: world.flat({ map: winT(k) }) })); W.add(rbox(1.1, 0.14, 0.24, 0.06, '#cbd9ee', [x, 0.58, 1.4])); }
  W.add(cyl(0.46, 0.46, 0.1, '#e2d2ba', [0, 2.75, 1.3], [Math.PI / 2, 0, 0], 32)); W.add(mesh(new THREE.CircleGeometry(0.37, 32), world.flat({ map: winT(3) }), [0, 2.75, 1.37])); W.add(rbox(0.86, 1.4, 0.1, 0.3, '#1f6f78', [0, 0.68, 1.33])); W.add(ball(0.05, '#e8b34a', [0.28, 0.7, 1.42]));
  W.add(wsign(2.0, 0.44, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 40); g.fillStyle = '#e8b34a'; g.fill(); rr(g, 20, 20, w - 40, h - 40, 30); g.fillStyle = '#4a2a20'; g.fill(); tx(g, 'NORTH POLE WORKSHOP', w / 2, h * 0.53, h * 0.44, '#ffe2a8', { maxW: w * 0.86 }); }, { at: [0, 1.86, 1.42], order: 1, px: 520 }));
  W.add(world.box({ size: [0.5, 1.4, 0.5], at: [1.3, 3.9, -0.2], color: '#8a4a4a' })); W.add(rbox(0.66, 0.18, 0.66, 0.08, '#cbd9ee', [1.3, 4.62, -0.2])); P.ink(W, 0.02, INKC);
  const smoke = Array.from({ length: 7 }, () => { const m = ball(0.22, new THREE.MeshBasicMaterial({ color: '#9fb2da', transparent: true, opacity: 0.6 }), [0, 0, 0]); m.castShadow = false; W.add(m); return m; });
  for (const s of [-1, 1]) for (let i = 0; i < 1; i++) { const m = cyl(0.09, 0.09, 1.7, toon('#ffffff', { map: world.drawnTexture(64, 256, (g, w, h) => { g.fillStyle = '#c4cfdf'; g.fillRect(0, 0, w, h); g.fillStyle = '#c23a4c'; for (let y = -64; y < h; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y + 32); g.lineTo(w, y + 64); g.lineTo(0, y + 32); g.fill(); } }) }), [s * 1.25, 0.85, 2.3]); W.add(m); const L = new THREE.Mesh(new THREE.SphereGeometry(0.16, 18, 12), world.glow({ color: '#ffc46a', intensity: 1.02 })); L.position.set(s * 1.25, 1.85, 2.3); W.add(L); }
  // ---- sleigh with a snoring Santa, empty sack
  const SL = sleighModel(); SL.position.set(SLX, 0, SLZ); SL.rotation.y = -2.5; set.add(SL); const sack = ball(0.36, '#8a6a4a', [SLX + 1.35, 0.2, SLZ + 0.35]); sack.scale.set(1.2, 0.6, 1); set.add(sack);
  const zz = [0, 1, 2].map(() => { const q = wsign(0.34, 0.34, (g, w, h) => tx(g, 'Z', w / 2, h / 2, h * 0.86, '#d6e8ff', { stroke: INKC, sw: 14 }), { order: 7 }); set.add(q); return q; });
  // ---- reindeer jump course
  const JD = deer(false); set.add(JD); for (const x of [-0.75, 0.75]) { } const HR = new THREE.Group(); HR.position.set(DX, 0, 0.2); set.add(HR); for (const z of [-0.6, 0.6]) HR.add(cyl(0.05, 0.05, 0.75, '#d2495a', [0, 0.37, z])); for (const y of [0.4, 0.66]) HR.add(cyl(0.035, 0.035, 1.3, y > 0.5 ? '#e8b34a' : '#e6edf6', [0, y, 0], [Math.PI / 2, 0, 0])); P.ink(HR, 0.01, INKC);
  // ---- sleeping reindeer (dawn) in front of the workshop
  const SD = [[-0.35, 0.75, 0.15, 1.05], [0.62, 1.45, Math.PI + 0.3, 0.95], [-0.95, 0.0, 0.5, 0.9]].map(([x, z, ry, s]) => { const d = deer(true); d.position.set(x, 0, z); d.rotation.y = ry; d.scale.setScalar(s * 0.9); set.add(d); return d; });
  // ---- crash site: sleigh lands nose-down in a drift
  const CS = sleighModel(); set.add(CS); const drift = ball(1, '#d3dff2', [CX, -0.1, 0]); drift.scale.set(1.5, 0.75, 0.9); set.add(drift);
  const gifts = [['#d2495a', '#e8b34a'], ['#3f8fd0', '#e6edf6'], ['#6b4fa0', '#e8b34a'], ['#1f8f8a', '#e6edf6'], ['#e8b34a', '#d2495a']].map(([c, b], i) => { const g = new THREE.Group(), s = 0.26 + (i % 3) * 0.05; g.add(world.box({ size: [s, s, s], color: c })); g.add(world.box({ size: [s * 1.02, s * 1.02, s * 0.2], color: b })); g.add(world.box({ size: [s * 0.2, s * 1.02, s * 1.02], color: b })); P.ink(g, 0.009, INKC); set.add(g); return g; });
  set.add(P.confetti({ at: [CX, 0.6, 0.3], t0: T.crash, count: 110, speed: 4.2, gravity: 5, life: 1.0, colors: ['#c6d4ea', '#b2c8ea', '#d2dcee'], size: 0.09, seed: 4 }));
  // ---- the ShifuCut phone standing in the snow
  const ED = { title: 'Thank-you video', hook: 'EVERY GIFT STARTS WITH SOMEONE', words: ['every', 'gift', 'starts', 'with', 'someone'], cuts: 212, fillers: ['um', 'ho-uh', 'pause', 'um', 'sneeze', 'pause'], rawLength: 21600, length: 30, clock: '12:04' };
  const ph = A.appPhone({ w: APW, at: [APX, APY, APZ], rot: [-0.02, 0, 0], opts: { name: 'Pip', clock: '12:04', title: 'Thank-you video', preview: santaPrev, count: 0, saved: '0 h 0 m' }, script: [{ t: 0, screen: 'home', dur: 1.2 }, { t: 10, screen: 'editor', dur: 4, opts: ED }, { t: 20, screen: 'captions', dur: 1.2, opts: { words: ED.words } }] }); set.add(ph.group);
  ph.group.add(rbox(APW * 0.98, 0.13, 0.2, 0.06, '#d3dff2', [0, APW * 1.04 + 0.06, -0.04])); const pd = ball(1, '#cddaf0', [APX, -0.16, APZ - 0.15]); pd.scale.set(1.25, 0.42, 0.6); set.add(pd);
  const mats = reelMats(); const fly = Array.from({ length: 12 }, () => { const m = mkReel(0.22, mats); P.ink; set.add(m); return m; });
  const TLY = APY - APW * 2.08 * 0.2; const chunk = (s, i, t0) => { const q = wsign(0.42, 0.23, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 20); g.fillStyle = '#f4f9ff'; g.fill(); rr(g, 11, 11, w - 22, h - 22, 15); g.fillStyle = '#e8384e'; g.fill(); tx(g, s, w / 2, h * 0.53, h * 0.5, '#fff', { maxW: w * 0.78 }); }, { order: 8, px: 560 }); set.add(q); return { q, t0: t0 + (i % 4) * 0.045, x0: -0.42 + (i % 4) * 0.28, vx: (i % 2 ? 1 : -1) * (0.9 + (i % 3) * 0.25), vy: 1.1 + (i % 3) * 0.35 }; };
  const chunks = [...['UM', 'UM', 'HO-UH', 'UM'].map((s, i) => chunk(s, i, T.van1)), ...['PAUSE', 'SNEEZE', 'PAUSE', 'PAUSE'].map((s, i) => chunk(s, i, T.van2))];
  // ---- light + weather
  const amb = world.ambient({ sky: '#b8ccff', ground: '#5a70b0', intensity: 0.6 }); set.add(amb); const key = world.sun({ from: [-4, 7, 6], to: [0, 0, 0], color: '#c8dcff', intensity: 0.32, area: 6, mapSize: 1536 }); set.add(key); const kL = key.userData.light;
  const warm = new THREE.PointLight('#ffa040', 2.6, 7, 1.6); warm.position.set(0, 1.3, -1.8); set.add(warm);
  const snow = []; const flake = (x, z) => { const s = P.embers({ center: [x, 6.2, z], size: [8, 1.4, 7], count: 170, rise: -0.72, life: 9, color: '#cfe0ff', intensity: 0.85, mote: 0.05, seed: 3 + Math.round(x) }); set.add(s); snow.push(s.object); }; flake(0, 0.4); flake(APX, 0.4); flake(DX, 0); flake(CX, 0);
  // ---- overlay
  const H = hudGroup(set), items = []; const hud = (q, a, b, o = {}) => { H.add(q); items.push({ q, a, b, ...o }); return q; };
  hudCommon(hud, 'pole');

  set.onUpdate((t) => {
    const D = dawn(t); ob(skyN).visible = !D; ob(skyD).visible = D; set.get('stars').visible = !D; aur.forEach((m, i) => { m.visible = !D; m.position.x = [0, -20, 24][i] + Math.sin(t * 0.25 + i) * 2 + (t > 26 && t < 37.7 ? APX : t > 8.4 && t < 9.7 ? DX : t > 42.3 && t < 44.5 ? CX : 0); });
    amb.color.set(D ? '#ffe2d6' : '#b8ccff'); amb.groundColor.set(D ? '#9a8cc0' : '#5a70b0'); kL.color.set(D ? '#ffd0a4' : '#c8dcff'); kL.intensity = (D ? 0.4 : 0.32) * Math.PI;
    const X = t < 2.6 || D ? 0 : t < 9.7 ? DX : t < 37.7 ? APX : CX; kL.position.x = X + (D ? 5 : -4); kL.target.position.x = X;
    smoke.forEach((m, i) => { const u = (t * 0.28 + i / 7) % 1; m.position.set(1.3 + u * 0.9 + Math.sin(u * 7 + i) * 0.12, 4.8 + u * 2.4, -0.2); m.scale.setScalar(0.5 + u * 1.9); m.material.opacity = 0.55 * (1 - u); });
    // hook: Santa snores in the sleigh
    SL.visible = sack.visible = t < 2.7; zz.forEach((q, i) => { const a = (t + 0.9 - i * 0.45) % 1.8; q.visible = t < 2.7 || D; const [bx, by, bz] = D ? [0.25, 0.75, 1.0] : [SLX - 0.1, 1.95, SLZ + 0.2]; q.position.set(bx + a * 0.28 + Math.sin(a * 4) * 0.04, by + a * 0.42, bz); setS(q, q.visible ? Math.min(1, a * 3) * clamp01((1.8 - a) * 3) * (0.5 + a * 0.35) : 0); if (D && t > T.woke) q.visible = false; });
    SD.forEach((d, i) => { d.visible = D; d.scale.y = d.scale.x * (1 + Math.sin(t * 2.2 + i * 2) * 0.025); }); [SD[0], SD[1]].forEach((d) => { const k = E.outBack(seg(t, T.woke, T.woke + 0.2)) * (t > T.woke ? 1 : 0), h = d.userData.head; d.userData.eyes(t > T.woke + 0.06); h.rotation.z = 0.22 * k; h.position.y = 0.3 + 0.14 * k; });
    // practice jump
    HR.visible = JD.visible = t > 8.4 && t < 9.7; { const u = seg(t, 8.62, 9.42), x = lerp(-2.0, 1.7, seg(t, 8.35, 9.75)); JD.position.set(DX + x, Math.sin(clamp01(u) * Math.PI) * 0.95, 0.2); JD.rotation.z = u > 0 && u < 1 ? lerp(0.4, -0.4, u) : 0; JD.userData.legs.forEach((l, i) => { l.rotation.z = u > 0 && u < 1 ? (i < 2 ? -0.9 : 0.9) : Math.sin(t * 22 + i) * 0.6; }); }
    // crash
    const cr = t > 42.3 && t < 44.5; CS.visible = drift.visible = cr; { const u = seg(t, 42.35, T.crash), k = P.squash(t, T.crash, -0.2); CS.position.set(CX + lerp(-1.25, -0.25, u), lerp(2.0, 0.62, u * u * u) + Math.sin(u * 9) * 0.12 * (1 - u), lerp(-1.2, 0.1, u)); CS.rotation.set(Math.sin(t * 14) * 0.12 * (1 - u), 0.25, lerp(-0.25, -0.75, u)); CS.scale.set(k[0], k[1], k[0]); drift.scale.y = 0.75 * k[1]; }
    gifts.forEach((g, i) => { const a = t - T.crash; g.visible = cr; if (a < 0) { const u = seg(t, 42.35, T.crash); g.position.set(CS.position.x - 0.5 + (i - 2) * 0.12, CS.position.y + 0.9 + (i % 2) * 0.2, CS.position.z); g.rotation.set(i, i * 2, u * 3); } else { const vx = [-1.5, 0.9, 1.5, -0.8, 0.3][i], y = 0.8 + 3.4 * a - 6.4 * a * a; g.position.set(CX + vx * Math.min(a, 0.68), Math.max(0.15, y), 0.5 + (i % 3) * 0.3 * Math.min(1, a)); g.rotation.set(i + Math.min(a, 0.68) * 6, i, Math.min(a, 0.68) * 5); } });
    // monument phone
    const ap = t > 26.1 && t < 37.75; ph.group.visible = ap; if (ap) { ph.tick(phoneV(t)); ph.group.rotation.y = Math.sin(t * 0.5) * 0.025; }
    fly.forEach((m, i) => { const t0 = 26.12 + i * 0.075, u = seg(t, t0, t0 + 0.62); m.visible = ap && t < 27.5 && u < 1 && t > 26.1; if (!m.visible) return; const e = E.inOutCubic(u), a = i * 2.4 + e * 3; const R = (1 - e) * 1.5; m.position.set(APX + Math.cos(a) * R, APY + 0.2 + Math.sin(a) * R * 1.1, APZ + 0.2 + (1 - e) * 0.9); m.rotation.set(Math.PI / 2 + Math.sin(i) * 0.5, t * 6 + i, 0); m.scale.setScalar(Math.max(0.001, (1 - e * 0.85) * pop(t, 26.1, 0.15))); });
    chunks.forEach(({ q, t0, x0, vx, vy }) => { const a = t - t0; q.visible = a > 0 && a < 0.95; if (!q.visible) return; q.position.set(APX + x0 + vx * a, TLY + vy * a - 2.3 * a * a, APZ + 0.1 + a * 0.8); q.rotation.z = -vx * a; setS(q, E.outBack(seg(a, 0, 0.14), 2) * clamp01((0.95 - a) * 5)); });
    runHud(items, t);
  });
  return set;
}
// app clock: home (0) -> editor (10..14, fillers go in two bites: ums, then pauses) -> captions (20)
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
const phoneV = (t) => (t < 27.4 ? t - 26.2 : t < 36.35 ? 10 + 4 * pw(t, [[27.4, 0.1], [T.van1, 0.31], [T.van1 + 0.3, 0.37], [T.van2, 0.39], [T.van2 + 0.45, 0.6], [T.jumped, 0.6], [T.front + 0.1, 0.78], [32.8, 0.84]]) : 20 + (t - 36.35));

// ---------------------------------------------------------------- SET 2: the workshop hall
function shop() {
  const set = new Set3D({ background: '#2a1610', fog: { color: '#5a3018', density: 0.004 }, grade: { vignette: 0.36, vignetteColor: '#2a1010', saturation: 1.06, contrast: 1.03 }, bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: IN });
  const add = (o) => (set.add(o), o);
  const wt = world.plankTexture({ base: '#9a6238', planks: 5, repeat: [9, 1.3] });
  const back = add(world.quad({ size: [38, 4.2], at: [11.5, 2.1, -2.6], material: toon('#ffffff', { map: wt }) })); back.receiveShadow = true;
  const fl = add(world.quad({ size: [38, 9], at: [11.5, 0, 1.4], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.plankTexture({ base: '#6f452b', planks: 6, repeat: [10, 2.4] }) }) })); fl.receiveShadow = true;
  add(world.box({ size: [38, 0.16, 0.2], at: [11.5, 3.3, -2.5], color: '#5a3420' })); add(world.box({ size: [38, 0.2, 0.1], at: [11.5, 0.1, -2.55], color: '#4a2a1a' }));
  add(world.box({ size: [38, 0.1, 8], at: [11.5, 4.2, 1], color: '#4a2a1a', shadow: false }));
  for (let x = -6; x < 31; x += 3.25) { add(world.box({ size: [0.24, 4.2, 0.24], at: [x, 2.1, -2.45], color: '#5a3420' })); add(world.box({ size: [0.2, 0.22, 6], at: [x, 3.98, 0], color: '#5a3420', shadow: false })); }
  // round windows with the blue night outside
  const wT = world.drawnTexture(512, 512, (g, w) => { const gr = g.createLinearGradient(0, 0, 0, w); gr.addColorStop(0, '#14235c'); gr.addColorStop(1, '#5f8fd8'); g.fillStyle = gr; g.fillRect(0, 0, w, w); const r = mulberry32(5); for (let i = 0; i < 46; i++) circ(g, r() * w, r() * w, 3 + r() * 5, '#dbe9ff'); g.fillStyle = '#c9d9f0'; g.beginPath(); g.moveTo(0, w); g.lineTo(0, w * 0.78); g.quadraticCurveTo(w * 0.3, w * 0.66, w * 0.6, w * 0.8); g.quadraticCurveTo(w * 0.85, w * 0.88, w, w * 0.76); g.lineTo(w, w); g.fill(); g.strokeStyle = '#5a3420'; g.lineWidth = 20; g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, w); g.moveTo(0, w / 2); g.lineTo(w, w / 2); g.stroke(); });
  for (const x of [ZL + 0.75, ZA - 0.8, ZA + 1.0, ZC - 1.0, ZC + 1.2, ZG + 0.9, ZD + 0.75, ZE - 1.5]) { add(torus(0.55, 0.07, '#e0b070', [x, 2.35, -2.52])); add(mesh(new THREE.CircleGeometry(0.53, 40), world.flat({ map: wT, color: '#e6e6e6' }), [x, 2.35, -2.55])); const s = ball(0.5, '#d3dff2', [x, 1.86, -2.45]); s.scale.set(0.8, 0.16, 0.2); set.add(s); }
  // amber lanterns on a rope
  const lp = [], wire = []; for (let x = -6; x <= 30; x += 0.65) { const y = 3.12 - Math.abs(Math.sin((x + 6) * 0.483 * 2)) * 0.2; lp.push([x, y - 0.06, -2.2]); wire.push(new THREE.Vector3(x, y, -2.2)); } const lan = add(bulbs(lp, ['#ffc46a', '#ffb24d', '#ffd48a'], { r: 0.055 })); add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wire), new THREE.LineBasicMaterial({ color: '#3a2018' })));

  // ---- zone L: the scroll of jobs
  const SC = new THREE.Group(); SC.position.set(ZL + 0.42, 1.34, 0.36); SC.rotation.y = -0.12; set.add(SC);
  SC.add(wsign(0.92, 1.5, (g, w, h) => { g.fillStyle = PAPER; g.fillRect(0, 0, w, h); g.fillStyle = '#e2cfa8'; g.fillRect(0, 0, 26, h); g.fillRect(w - 26, 0, 26, h); tx(g, 'TO DO', w / 2, h * 0.105, h * 0.085, '#8a3a2a'); ['Make toys', 'Wrap toys', 'Fly around world', 'Eat cookies'].forEach((s, i) => { const y = h * (0.235 + i * 0.115); rr(g, 54, y - 30, 58, 58, 12); g.fillStyle = TEAL; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 11; g.lineCap = 'round'; g.beginPath(); g.moveTo(68, y); g.lineTo(80, y + 14); g.lineTo(100, y - 14); g.stroke(); tx(g, s, 136, y + 2, h * 0.052, '#5a4438', { align: 'left', w: 700, maxW: w * 0.6 }); }); rr(g, 36, h * 0.72, w - 72, h * 0.2, 26); g.fillStyle = '#ffd98a'; g.fill(); rr(g, 58, h * 0.79 - 6, 62, 62, 12); g.lineWidth = 9; g.strokeStyle = '#8a3a2a'; g.stroke(); tx(g, 'THANK-YOU', 142, h * 0.785, h * 0.062, '#8a3a2a', { align: 'left', maxW: w * 0.58 }); tx(g, 'VIDEO', 142, h * 0.86, h * 0.062, '#8a3a2a', { align: 'left' }); }, { px: 640, order: 1 }));
  for (const y of [0.76, -0.76]) { SC.add(cyl(0.045, 0.045, 1.02, WOOD, [0, y, 0.01], [0, 0, Math.PI / 2])); for (const s of [-1, 1]) SC.add(ball(0.065, '#e8b34a', [s * 0.53, y, 0.01])); }
  // ---- zone A: toy bench, shelves
  const bench = (x, w, z = -0.9) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(world.box({ size: [w, 0.1, 0.7], at: [0, 0.78, 0], color: '#b97b45' })); for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(world.box({ size: [0.1, 0.74, 0.1], at: [a * (w / 2 - 0.12), 0.37, b * 0.27], color: '#7a4a2a' })); P.ink(g, 0.01, INKC); set.add(g); return g; };
  const toys = (x0, x1, y, z, seed) => { const r = mulberry32(seed); for (let x = x0; x < x1; x += 0.36) { const k = (r() * 5) | 0, c = [CORAL, TEAL, '#e8b34a', PLUM, '#3f8fd0'][(r() * 5) | 0], g = new THREE.Group(); g.position.set(x, y, z); if (k === 0) { g.add(ball(0.12, c, [0, 0.12, 0])); g.add(torus(0.12, 0.016, PAPER, [0, 0.12, 0], [Math.PI / 2, 0, 0])); } else if (k === 1) { g.add(world.box({ size: [0.2, 0.2, 0.2], at: [0, 0.1, 0], color: c })); g.add(world.box({ size: [0.14, 0.14, 0.14], at: [0.02, 0.27, 0], color: '#e8b34a' })); } else if (k === 2) { g.add(mesh(new THREE.ConeGeometry(0.1, 0.14, 14), CORAL, [0, 0.35, 0])); g.add(cyl(0.09, 0.09, 0.26, PAPER, [0, 0.15, 0])); g.add(torus(0.09, 0.02, c, [0, 0.06, 0], [Math.PI / 2, 0, 0])); } else if (k === 3) { g.add(ball(0.1, '#b98050', [0, 0.1, 0])); g.add(ball(0.08, '#b98050', [0, 0.24, 0])); for (const s of [-1, 1]) g.add(ball(0.035, '#8a5a34', [s * 0.065, 0.31, 0])); } else { g.add(world.box({ size: [0.26, 0.09, 0.14], at: [0, 0.09, 0], color: c })); g.add(world.box({ size: [0.12, 0.08, 0.12], at: [0.03, 0.17, 0], color: ICE })); for (const s of [-1, 1]) g.add(cyl(0.045, 0.045, 0.16, INKC, [s * 0.08, 0.045, 0], [Math.PI / 2, 0, 0])); } P.ink(g, 0.007, INKC); set.add(g); } };
  for (const [a, b] of [[ZL - 1.6, ZL + 0.1], [ZA - 2.2, ZA + 2.4], [ZE + 1.4, ZE + 2.6]]) { add(world.box({ size: [b - a + 0.3, 0.06, 0.32], at: [(a + b) / 2, 1.42, -2.4], color: '#b97b45' })); toys(a, b, 1.45, -2.38, 5 + Math.round(a)); }
  bench(ZA, 2.6, -0.75); toys(ZA - 1.15, ZA - 0.45, 0.83, -0.85, 77); toys(ZA + 0.75, ZA + 1.2, 0.83, -0.85, 31);
  const JK = new THREE.Group(); JK.position.set(ZA + 0.32, 0.83, -0.6); set.add(JK); JK.add(world.box({ size: [0.34, 0.32, 0.34], at: [0, 0.16, 0], color: PLUM })); JK.add(wsign(0.28, 0.26, (g, w, h) => { g.fillStyle = '#e8b34a'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? w * 0.18 : w * 0.4; g.lineTo(w / 2 + Math.cos(a) * q, h / 2 + Math.sin(a) * q); } g.fill(); }, { at: [0, 0.16, 0.176], order: 1 })); P.ink(JK, 0.01, INKC);
  const coil = Array.from({ length: 7 }, () => { const m = torus(0.09, 0.018, '#c9d2e4', [0, 0, 0], [Math.PI / 2, 0, 0]); JK.add(m); return m; }); const jh = new THREE.Group(); JK.add(jh); jh.add(ball(0.17, '#ffd98a', [0, 0, 0])); jh.add(ball(0.05, CORAL, [0, -0.01, 0.17])); for (const s of [-1, 1]) { jh.add(ball(0.024, INKC, [s * 0.065, 0.05, 0.152])); jh.add(mesh(new THREE.ConeGeometry(0.07, 0.24, 12), s > 0 ? TEAL : CORAL, [s * 0.1, 0.2, 0], [0, 0, -s * 0.6])); } P.ink(jh, 0.009, INKC); const lid = world.box({ size: [0.36, 0.03, 0.36], color: '#8a6cc0' }); JK.add(lid);
  // ---- zone B: Santa's stage
  const cur = world.drawnTexture(512, 512, (g, w) => { for (let x = 0; x < w; x += 64) { const gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, '#22356e'); gr.addColorStop(0.5, '#34509a'); gr.addColorStop(1, '#1b2b5c'); g.fillStyle = gr; g.fillRect(x, 0, 65, w); } const r = mulberry32(2); for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * w, q = 10 + r() * 10; g.fillStyle = '#ffcf6a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + (k * Math.PI) / 5, z = k % 2 ? q * 0.45 : q; g.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } g.fill(); } });
  add(world.quad({ size: [3.4, 3], at: [ZB, 1.75, -2.2], material: toon('#ffffff', { map: cur }) })); add(cyl(0.05, 0.05, 3.7, '#e8b34a', [ZB, 3.25, -2.15], [0, 0, Math.PI / 2])); add(rbox(2.6, 0.16, 1.7, 0.06, '#b97b45', [ZB, 0.08, -0.9])); 
  const POD = new THREE.Group(); set.add(POD); POD.add(rbox(0.72, 0.95, 0.4, 0.05, '#8a5232', [0, 0.47, 0])); POD.add(rbox(0.84, 0.08, 0.5, 0.03, '#e8b34a', [0, 0.97, 0])); POD.add(cyl(0.014, 0.014, 0.34, INKC, [0.2, 1.14, 0.08], [0.3, 0, 0.2])); POD.add(ball(0.05, '#3a3550', [0.165, 1.31, 0.13])); P.ink(POD, 0.01, INKC);
  const softbox = (x, z, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.add(cyl(0.02, 0.02, 2.2, INKC, [0, 1.1, 0])); g.add(rbox(0.6, 0.6, 0.18, 0.06, '#2a2c4c', [0, 2.25, 0])); g.add(world.quad({ size: [0.5, 0.5], at: [0, 2.25, 0.1], material: world.glow({ color: '#ffe6b8', intensity: 0.95 }) })); set.add(g); }; softbox(ZB - 1.35, -0.5, 0.9); softbox(ZB + 1.4, -0.7, -0.9);
  const RL = new THREE.Group(); RL.position.set(ZB, 1.95, -1.15); set.add(RL); RL.add(new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.07, 12, 60), world.glow({ color: '#ffd9a0', intensity: 1.04 }))); RL.add(torus(0.86, 0.1, '#2a2c4c', [0, 0, -0.07]));
  const notes = [0, 1, 2, 3].map((i) => { const q = wsign(0.26, 0.3, (g, w, h) => { g.fillStyle = [AMBER, ICE, '#ff9a8a', '#c9b0ff'][i]; g.strokeStyle = INKC; g.lineWidth = 8; g.beginPath(); g.ellipse(w * 0.32, h * 0.78, w * 0.2, h * 0.13, -0.4, 0, 7); g.fill(); g.stroke(); g.fillRect(w * 0.47, h * 0.14, w * 0.09, h * 0.64); g.beginPath(); g.moveTo(w * 0.47, h * 0.1); g.quadraticCurveTo(w * 0.9, h * 0.26, w * 0.78, h * 0.5); g.quadraticCurveTo(w * 0.76, h * 0.34, w * 0.5, h * 0.32); g.fill(); }, { order: 7 }); set.add(q); return q; });
  // ---- zone C: the mountain of film reels
  const mats = reelMats(), N = 150, im = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.3, 0.11, 24), mats, N); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; { const r = mulberry32(21), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), c = new THREE.Color(); for (let i = 0; i < N; i++) { const u = i / N, y = 0.08 + Math.pow(u, 1.25) * 2.75, R = (1 - y / 3.05) * 1.55 * Math.sqrt(0.35 + r() * 0.65), a = r() * 6.28; Eu.set(r() * 1.1 - 0.55 + (r() > 0.55 ? 1.2 : 0), r() * 3, r() * 1.1 - 0.55); const s = 0.75 + r() * 0.5; M.compose(new THREE.Vector3(ZC + Math.cos(a) * R, y, -1.05 + Math.sin(a) * R * 0.75), Q.setFromEuler(Eu), new THREE.Vector3(s, s, s)); im.setMatrixAt(i, M); im.setColorAt(i, c.set(['#ffffff', '#ffe0b0', '#cfe0ff', '#ffc9b8'][i % 4])); } } set.add(im);
  const strip = world.drawnTexture(512, 96, (g, w, h) => { g.fillStyle = '#241d38'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8dcc4'; for (let x = 8; x < w; x += 32) { rr(g, x, 6, 16, 13, 4); g.fill(); rr(g, x, h - 19, 16, 13, 4); g.fill(); } for (let x = 0; x < w; x += 128) { g.fillStyle = ['#7a94cc', '#d08a5a', '#7ab0a0', '#c07a90'][(x / 128) % 4]; g.fillRect(x + 7, 25, 114, h - 50); } }, { repeat: [3, 1] });
  const ribbon = (pts, wd) => { const c = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p))), n = 60, pos = [], uv = [], idx = []; for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n); pos.push(p.x, p.y + wd / 2, p.z, p.x, p.y - wd / 2, p.z + 0.03); uv.push(i / n, 1, i / n, 0); if (i < n) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = new THREE.Mesh(g, world.flat({ map: strip, side: THREE.DoubleSide, color: '#e0e0e0' })); set.add(m); return m; };
  ribbon([[ZC - 0.9, 0.9, 0.2], [ZC - 0.5, 1.5, 0.15], [ZC + 0.05, 1.75, 0.0], [ZC + 0.4, 1.2, 0.3], [ZC + 0.95, 0.5, 0.55]], 0.15);
  // ---- zone G: the world, with a very short attention span
  const EA = new THREE.Group(); set.add(EA); EA.add(mesh(new THREE.SphereGeometry(0.62, 40, 28), toon('#ffffff', { map: world.drawnTexture(1024, 512, (g, w, h) => { g.fillStyle = '#3f8fd6'; g.fillRect(0, 0, w, h); const r = mulberry32(9); for (let i = 0; i < 17; i++) { const x = (i / 17) * w, y = h * (0.2 + r() * 0.6); g.fillStyle = '#5fb86a'; g.beginPath(); for (let k = 0; k < 9; k++) g.ellipse(x + (r() - 0.5) * 130, y + (r() - 0.5) * 90, 26 + r() * 40, 20 + r() * 26, r() * 3, 0, 7); g.fill(); } g.fillStyle = '#dbe8f6'; g.fillRect(0, 0, w, 40); g.fillRect(0, h - 40, w, 40); }) }), [0, 0, 0], [0, 0.6, 0])); P.ink(EA, 0.022, INKC);
  const face = (d) => { const q = wsign(0.9, 0.7, d, { at: [0, 0.02, 0.66], order: 4 }); EA.add(q); return q; }; const eye = (g, x, y, r2, lid) => { circ(g, x, y, r2, '#f6faff'); g.lineWidth = 9; g.strokeStyle = INKC; g.beginPath(); g.arc(x, y, r2, 0, 7); g.stroke(); circ(g, x + r2 * 0.1, y + r2 * 0.35, r2 * 0.42, INKC); if (lid) { g.fillStyle = '#3f8fd6'; g.beginPath(); g.arc(x, y, r2 + 5, Math.PI, 0); g.fill(); g.beginPath(); g.moveTo(x - r2 - 4, y); g.lineTo(x + r2 + 4, y); g.stroke(); } };
  const eBored = face((g, w, h) => { eye(g, w * 0.31, h * 0.36, w * 0.12, 1); eye(g, w * 0.69, h * 0.36, w * 0.12, 1); g.beginPath(); g.moveTo(w * 0.42, h * 0.72); g.lineTo(w * 0.58, h * 0.72); g.lineWidth = 12; g.stroke(); }), eYawn = face((g, w, h) => { g.strokeStyle = INKC; g.lineWidth = 12; g.lineCap = 'round'; for (const x of [0.31, 0.69]) { g.beginPath(); g.arc(w * x, h * 0.3, w * 0.09, 0.2, Math.PI - 0.2); g.stroke(); } g.fillStyle = '#7a2434'; g.beginPath(); g.ellipse(w / 2, h * 0.7, w * 0.13, h * 0.2, 0, 0, 7); g.fill(); g.stroke(); });
  for (const s of [-1, 1]) { const a = cyl(0.03, 0.03, 0.55, INKC, [s * 0.62, -0.36, 0.38], [0.75, 0, s * 0.35]); EA.add(a); } const EP = new THREE.Group(); EP.position.set(0, -0.72, 0.72); EP.rotation.x = -0.25; EA.add(EP); EP.add(rbox(0.36, 0.62, 0.04, 0.06, '#17141c')); for (const s of [-1, 1]) EP.add(ball(0.07, INKC, [s * 0.2, -0.05, 0.02])); const feed = [CORAL, TEAL, '#e8b34a', PLUM].map((c, i) => { const q = world.quad({ size: [0.31, 0.26], material: world.flat({ color: new THREE.Color(c).multiplyScalar(0.92) }) }); EP.add(q); return q; });
  const pod2 = add(cyl(0.5, 0.6, 0.5, '#8a5232', [ZG, 0.25, -0.6], undefined, 32)); void pod2; add(torus(0.52, 0.04, '#e8b34a', [ZG, 0.5, -0.6], [Math.PI / 2, 0, 0]));
  // ---- zone D: the edit desk
  const DK = bench(ZD, 2.3, -0.1); void DK; const MN = new THREE.Group(); MN.position.set(ZD - 0.62, 0.83, -0.15); MN.rotation.y = 0.55; set.add(MN); MN.add(rbox(0.82, 0.62, 0.42, 0.07, '#c9b48c', [0, 0.42, -0.1])); MN.add(world.box({ size: [0.4, 0.1, 0.3], at: [0, 0.05, -0.05], color: '#a08c68' })); P.ink(MN, 0.011, INKC); MN.add(wsign(0.7, 0.5, (g, w, h) => { g.fillStyle = '#141a38'; g.fillRect(0, 0, w, h); tx(g, '6:00:00', w * 0.5, h * 0.17, h * 0.17, '#ff8a7a'); const r = mulberry32(6); for (let y = 0; y < 5; y++) { let x = 12; while (x < w - 20) { const q = 16 + r() * 60; g.fillStyle = [CORAL, '#7c6ad0', '#3f8fd0', '#e8b34a'][(r() * 4) | 0]; rr(g, x, h * (0.32 + y * 0.13), Math.min(q, w - x - 12), h * 0.1, 6); g.fill(); x += q + 5; } } }, { at: [0, 0.43, 0.118], order: 1, px: 560, dim: 0.95 }));
  const filmL = ribbon([[ZD - 0.3, 1.02, 0.12], [ZD - 0.02, 1.0, 0.2], [ZD + 0.22, 1.02, 0.2]], 0.14), filmR = ribbon([[ZD + 0.24, 1.02, 0.2], [ZD + 0.5, 0.98, 0.18], [ZD + 0.85, 0.9, 0.1]], 0.14);
  const dr = mkReel(0.24, mats); dr.position.set(ZD + 0.92, 1.05, 0); dr.rotation.set(Math.PI / 2, 0, 0); set.add(dr); for (const [x, y, z] of [[1.55, 0.06, 0.4], [1.65, 0.17, 0.42], [-1.55, 0.06, 0.45], [1.5, 0.28, 0.4], [-1.5, 0.17, 0.42]]) { const m = mkReel(0.3, mats); m.position.set(ZD + x, y, z); set.add(m); }
  const CK = new THREE.Group(); CK.position.set(ZD - 0.38, 2.35, -2.42); set.add(CK); CK.add(cyl(0.52, 0.52, 0.1, '#e8b34a', [0, 0, 0], [Math.PI / 2, 0, 0], 40)); CK.add(wsign(0.92, 0.92, (g, w) => { circ(g, w / 2, w / 2, w * 0.49, PAPER); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; g.strokeStyle = INKC; g.lineWidth = i % 3 ? 7 : 13; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * w * 0.37, w / 2 + Math.sin(a) * w * 0.37); g.lineTo(w / 2 + Math.cos(a) * w * 0.44, w / 2 + Math.sin(a) * w * 0.44); g.stroke(); } tx(g, '12', w / 2, w * 0.24, w * 0.15, '#8a3a2a'); }, { at: [0, 0, 0.06], order: 1 })); const hand = (l, w2, z) => { const p = new THREE.Group(); p.position.z = z; p.add(world.box({ size: [w2, l, 0.02], at: [0, l / 2 - 0.03, 0], color: INKC, shadow: false })); CK.add(p); return p; }; const hh = hand(0.24, 0.05, 0.08), mh = hand(0.36, 0.035, 0.1); P.ink(CK, 0.01, INKC);
  const tears = Array.from({ length: 12 }, () => { const m = ball(0.017, new THREE.MeshBasicMaterial({ color: '#8fd0ff', toneMapped: false }), [0, 0, 0]); m.scale.y = 1.35; m.castShadow = false; set.add(m); return m; });
  // ---- zone E: armchair by the fire
  add(rbox(1.7, 1.75, 0.5, 0.06, '#8c6a5c', [ZE + 0.55, 0.87, -2.25])); add(rbox(0.95, 0.95, 0.3, 0.2, '#2a1418', [ZE + 0.55, 0.52, -2.09])); add(rbox(1.95, 0.14, 0.64, 0.05, '#b97b45', [ZE + 0.55, 1.8, -2.2])); const fire = [0, 1, 2, 3, 4].map((i) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.15 - (i % 2) * 0.03, 0.5, 12), new THREE.MeshBasicMaterial({ color: ['#ff8a30', '#ffc04a', '#ff6a2a', '#ffb040', '#ff7a2c'][i], toneMapped: false })); m.position.set(ZE + 0.25 + i * 0.15, 0.3, -1.93 + (i % 2) * 0.04); set.add(m); return m; }); for (const x of [0.3, 0.8]) add(cyl(0.06, 0.06, 0.6, '#5a3420', [ZE + x, 0.1, -1.9], [0, 0.3, Math.PI / 2])); [[-0.1, CORAL], [0.55, TEAL], [1.2, PLUM]].forEach(([x, c]) => { add(rbox(0.17, 0.36, 0.08, 0.05, c, [ZE + x, 1.5, -1.9])); add(rbox(0.24, 0.13, 0.08, 0.05, c, [ZE + x + 0.05, 1.33, -1.9])); add(rbox(0.21, 0.09, 0.1, 0.03, '#dfe6f0', [ZE + x, 1.68, -1.9])); });
  const AC = new THREE.Group(); AC.position.set(ZE - 0.3, 0, -0.85); set.add(AC); AC.add(rbox(1.0, 0.5, 0.9, 0.12, '#2c5f86', [0, 0.3, 0])); AC.add(rbox(1.0, 1.4, 0.26, 0.2, '#2c5f86', [0, 0.95, -0.42])); for (const s of [-1, 1]) AC.add(rbox(0.24, 0.74, 0.9, 0.1, '#35709c', [s * 0.58, 0.42, 0.02])); P.ink(AC, 0.012, INKC);
  const HOR = new THREE.Group(); set.add(HOR); { const w = '#c98f52'; HOR.add(rbox(0.3, 0.15, 0.12, 0.05, w, [0, 0.2, 0])); HOR.add(rbox(0.1, 0.22, 0.1, 0.04, w, [0.15, 0.32, 0], [0, 0, -0.4])); HOR.add(rbox(0.17, 0.09, 0.09, 0.04, w, [0.22, 0.42, 0])); for (const x of [-0.11, 0.11]) for (const z of [-0.04, 0.04]) HOR.add(cyl(0.016, 0.016, 0.16, w, [x, 0.08, z])); HOR.add(torus(0.3, 0.018, CORAL, [0, 0.29, 0], [0, 0, Math.PI * 1.22], Math.PI * 0.56)); HOR.add(rbox(0.12, 0.05, 0.14, 0.02, CORAL, [0, 0.29, 0])); HOR.add(ball(0.013, INKC, [0.24, 0.44, 0.05])); P.ink(HOR, 0.007, INKC); }
  // question mark for "what next"
  // ---- light
  const amb = world.ambient({ sky: '#ffdcae', ground: '#8a5038', intensity: 0.6 }); set.add(amb); const key = world.sun({ from: [-2.6, 5, 5.5], to: [0, 0.6, -0.8], color: '#ffd29a', intensity: 0.38, area: 4.2, mapSize: 1536 }); set.add(key); const kL = key.userData.light;
  const cW = new THREE.Color('#ffdcae'), cM = new THREE.Color('#8e9ade'), gW = new THREE.Color('#8a5038'), gM = new THREE.Color('#4a4478'), kW = new THREE.Color('#ffd29a'), kM = new THREE.Color('#98b0f0');
  set.add(P.confetti({ at: [ZA, 2.5, 0.2], t0: T.b2, count: 90, speed: 3, gravity: 2.4, life: 1.4, colors: [CORAL, '#e0a83c', TEAL, '#b8c8e6'], size: 0.05, seed: 6 }));
  set.add(fx.burst({ at: [ZD + 0.24, 1.02, 0.25], t0: T.hand, count: 18, speed: 1.2, gravity: 3, life: 0.5, color: '#ffd98a', mote: 0.03, intensity: 1.1, dir: [0, 0.4, 1], cone: 1.2 }));
  const pops = [0, 1, 2, 3].map(() => { const q = wsign(0.4, 0.4, (g, w) => { g.fillStyle = '#fff6dc'; g.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, k = i % 2 ? w * 0.13 : w * 0.46; g.lineTo(w / 2 + Math.cos(a) * k, w / 2 + Math.sin(a) * k); } g.fill(); }, { order: 7, dim: 0.95 }); set.add(q); return q; });

  const H = hudGroup(set), items = []; const hud = (q, a, b, o = {}) => { H.add(q); items.push({ q, a, b, ...o }); return q; };
  const extra = hudCommon(hud, 'shop');

  set.onUpdate((t) => {
    const X = zone(t), M = midnight(t); kL.position.x = X - 2.6; kL.target.position.x = X; amb.intensity = lerp(0.6, 0.5, M) * Math.PI; amb.color.lerpColors(cW, cM, M); amb.groundColor.lerpColors(gW, gM, M); kL.color.lerpColors(kW, kM, M); kL.intensity = lerp(0.38, 0.24, M) * Math.PI; lan.userData.level(lerp(1.1, 0.55, M));
    // jack-in-the-box
    { const u = E.outElastic(seg(t, T.testing, T.testing + 0.7)), hgt = t < T.testing ? 0.1 : 0.12 + 0.62 * u; coil.forEach((m, i) => { m.position.set(Math.sin(t * 9) * 0.03 * i * u, 0.3 + (i / 7) * (hgt - 0.1), 0); m.visible = t > T.testing; }); jh.visible = t > T.testing; jh.position.set(Math.sin(t * 9) * 0.2 * u * 0.5, 0.3 + hgt, 0); jh.rotation.z = Math.sin(t * 9) * 0.2; lid.position.set(t > T.testing ? -0.2 : 0, t > T.testing ? 0.42 : 0.335, t > T.testing ? -0.1 : 0); lid.rotation.z = t > T.testing ? 1.2 : 0; }
    POD.visible = t < 40; POD.position.set(ZB, 0.16, -0.35); RL.visible = t > 44.3 && t < 46.75;
    notes.forEach((q, i) => { const a = (t * 0.9 + i * 0.25) % 1; q.visible = t > 44.5 && t < 46.75; if (q.visible) { q.position.set(ZB + (i % 2 ? 1 : -1) * (0.55 + a * 0.2), 1.35 + a * 1.1 + (i > 1 ? 0.2 : 0), 0.1); q.rotation.z = Math.sin(t * 5 + i) * 0.3; setS(q, Math.min(1, a * 5) * clamp01((1 - a) * 4)); } });
    pops.forEach((q, i) => { const t0 = [5.95, 6.25, 6.55, 6.85][i], a = t - t0; q.visible = a > 0 && a < 0.4; if (q.visible) { q.position.set(ELX[i] - 0.3, [1.42, 1.48, 1.2, 1.36][i], 1.0); setS(q, E.outBack(seg(a, 0, 0.14), 2) * clamp01((0.4 - a) * 6)); q.rotation.z = a * 1.5; } });
    // the world yawns and tips over at "thirty seconds"
    { const y = t > T.thirty; eBored.visible = !y; eYawn.visible = y; const f = E.inOutCubic(seg(t, 16.75, 17.25)); EA.position.set(ZG, 1.2 + bob(t, 0.02, 0.6), -0.6); EA.rotation.set(0, Math.sin(t * 1.2) * 0.06, (y ? -0.12 : 0) - f * 0.3); feed.forEach((q, i) => { const v = (((i * 0.3 + t * 0.9) % 1.2) + 1.2) % 1.2 - 0.45; q.position.set(0, v, 0.024); q.scale.y = clamp01((0.29 - Math.abs(v)) / 0.13 + 1) > 0 ? Math.max(0.001, Math.min(1, (0.29 + 0.13 - Math.abs(v)) / 0.13)) : 0.001; q.visible = Math.abs(v) < 0.3; if (q.visible && Math.abs(v) > 0.16) { const cutp = Math.abs(v) + 0.13 - 0.29; q.scale.y = Math.max(0.001, 1 - cutp / 0.26); q.position.y = Math.sign(v) * (Math.abs(v) - cutp / 2); } }); }
    // clock runs to midnight
    { const h = lerp(-3.2, 0, E.outCubic(seg(t, 19.6, 20.3))); mh.rotation.z = -h * 6.283; hh.rotation.z = -(h / 12) * 6.283; }
    // the film gets cut by hand, badly
    { const a = Math.max(0, t - T.hand); filmR.position.y = -a * a * 2.5 * (a < 0.6 ? 1 : 0); filmR.rotation.z = 0; filmR.visible = filmL.visible = t > 17.2 && t < 19.7 && !(a > 0.45); filmL.visible = t > 17.2 && t < 19.7; }
    tears.forEach((m, i) => { const s = i % 2 ? 1 : -1, a = (t * 1.5 + i / 12) % 1; m.visible = t > 22.1 && t < 23.55; m.position.set(ZD + 0.22 + s * (0.075 + a * 0.14), 1.43 + a * 0.3 - a * a * 0.75, -0.42 + 0.245 + a * 0.06); m.scale.setScalar(0.7 + (i % 3) * 0.25); });
    fire.forEach((m, i) => { const k = 1 + 0.22 * Math.sin(t * (7 + i) + i * 2); m.scale.set(1, k, 1); m.position.y = 0.12 + 0.25 * k; m.rotation.z = Math.sin(t * 5 + i) * 0.1; });
    HOR.visible = t > 32.6 && t < 36.4; { const s = t < 34.3; HOR.position.set(...(s ? [ZE - 0.3 + 0.03, 0.8, -0.18] : [ZE + 0.24, 0.0, 0.55])); if (!s) HOR.position.y = 0.52; HOR.scale.setScalar(s ? 1 : 1.15); HOR.rotation.set(0, s ? -0.2 : -0.35, Math.sin(t * 4) * (s ? 0.03 : 0.12)); } TBL.visible = t > 34.2 && t < 36.4;
    dr.visible = t < 23.5; runHud(items, t); extra?.(t);
  });
  const TBL = cyl(0.3, 0.34, 0.5, '#8a5232', [ZE + 0.24, 0.25, 0.55]); set.add(TBL);
  return set;
}
const ELX = [-0.95, -0.32, 0.31, 0.94];

// ---------------------------------------------------------------- frame-locked overlay (shared by both sets)
function runHud(items, t) { for (const { q, a, b, snap } of items) setS(q, snap ? (t >= a && t < b ? 1 : 0) : t < a - 0.03 ? 0 : b != null && t >= b ? 0 : pop(t, a - 0.03, 0.28)); }
function hudCommon(hud, where) {
  const lab = (s, w, h, at, o = {}) => hsign(w, h, (g, W, HH) => { plate(g, W, HH, o.bg, o.rim); tx(g, s, W / 2, HH * 0.6, HH * 0.46, o.fg ?? '#fff3dc', { maxW: W * 0.84 }); }, { at, rot: o.rot ? [0, 0, o.rot] : undefined, order: o.order ?? 60 });
  const film = (label) => hsign(0.5625, 1, (g, w, h) => { g.fillStyle = '#17142a'; g.fillRect(0, 0, w * 0.075, h); g.fillRect(w * 0.925, 0, w * 0.075, h); g.fillStyle = '#e8dcc4'; for (let y = 18; y < h; y += 74) { rr(g, w * 0.02, y, w * 0.036, 38, 8); g.fill(); rr(g, w * 0.944, y, w * 0.036, 38, 8); g.fill(); } rr(g, w * 0.12, h * 0.04, w * 0.4, h * 0.042, 16); g.fillStyle = 'rgba(23,20,42,0.85)'; g.fill(); tx(g, label, w * 0.32, h * 0.0615, h * 0.024, '#ffe2a8', { maxW: w * 0.34 }); }, { px: 1100, dim: 0.92 });
  const card = (L, s, w, h, at, bg) => hsign(w, h, (g, W, HH) => { plate(g, W, HH, bg, '#fff3dc'); circ(g, HH * 0.62, HH * 0.58, HH * 0.29, '#fff3dc'); tx(g, L, HH * 0.62, HH * 0.6, HH * 0.42, bg); tx(g, s, (HH * 1.0 + W * 0.95) / 2, HH * 0.6, HH * 0.32, '#fff3dc', { maxW: W * 0.93 - HH * 1.0 }); }, { at });
  if (where === 'pole') {
    hud(film('REINDEER PRACTICE'), 8.5, 9.6, { snap: 1 });
    hud(lab('POSTED!', 0.36, 0.1, [0, 0.42, 0], { bg: '#1f7a5c' }), T.posted, 40.05);
    hud(card('A', 'SLEIGH CRASH', 0.5, 0.13, [0, 0.37, 0], '#b8323f'), T.a, 44.42);
    return null;
  }
  hud(film('TOY TESTING'), 7.5, 8.5, { snap: 1 }); hud(film("SANTA'S SPEECH"), 9.6, 13.1, { snap: 1 });
  // clapper with a running take counter
  const n = 24, takes = Array.from({ length: n }, (_, i) => { const v = i === n - 1 ? 47 : 1 + i * 2; const q = hsign(0.34, 0.2, (g, w, h) => { g.save(); g.translate(8, h * 0.3); g.rotate(-0.09); g.fillStyle = '#17142a'; g.fillRect(0, -h * 0.26, w - 20, h * 0.18); g.fillStyle = '#f2e6cf'; for (let x = 10; x < w - 40; x += 90) { g.beginPath(); g.moveTo(x, -h * 0.08); g.lineTo(x + 45, -h * 0.08); g.lineTo(x + 70, -h * 0.26); g.lineTo(x + 25, -h * 0.26); g.fill(); } g.restore(); rr(g, 8, h * 0.3, w - 16, h * 0.68, 18); g.fillStyle = '#17142a'; g.fill(); tx(g, 'TAKE', w * 0.27, h * 0.64, h * 0.2, '#ffe2a8'); tx(g, String(v), w * 0.7, h * 0.64, h * 0.46, '#ffffff'); }, { at: [0, 0.31, 0.001], order: 62, px: 1000 }); hud(q, 99, null); return q; });
  hud(lab('6 HOURS', 0.4, 0.12, [0, 0.38, 0], { bg: '#b8323f' }), T.six, 14.62); hud(lab('30 SECONDS', 0.44, 0.12, [0, 0.38, 0]), T.thirty, 17.3);
  hud(lab('00:11 / 6:00:00', 0.48, 0.105, [0, 0.4, 0], { bg: '#b8323f' }), T.cut, 21.9); hud(lab('CRIED x1', 0.36, 0.105, [0, 0.39, 0]), T.cried, T.twice + 0.05); hud(lab('CRIED x2', 0.36, 0.105, [0, 0.39, 0]), T.twice + 0.08, 23.55);
  hud(hsign(0.2, 0.24, (g, w, h) => tx(g, '?', w / 2, h * 0.52, h * 0.95, '#ffd27a', { stroke: INKC, sw: 24 }), { at: [0, 0.34, 0] }), T.next, 42.42);
  hud(card('B', "SANTA'S FIRST REEL", 0.52, 0.13, [0, 0.38, 0], '#2b5fa8'), T.b, 46.72);
  hud(lab('Comment', 0.32, 0.085, [0, 0.435, 0.002], { order: 63 }), T.comment, null);
  hud(card('A', 'SLEIGH CRASH', 0.5, 0.12, [0, 0.32, 0], '#b8323f'), T.comment + 0.12, null); hud(card('B', "SANTA'S FIRST REEL", 0.5, 0.12, [0, 0.19, 0], '#2b5fa8'), T.comment + 0.24, null);
  hud(hsign(0.42, 0.044, (g, w, h) => { rr(g, 0, 0, w, h, h / 2); g.fillStyle = 'rgba(19,20,50,0.85)'; g.fill(); tx(g, 'ShifuCut · on the App Store', w / 2, h * 0.54, h * 0.54, '#fff3dc', { w: 700, maxW: w * 0.9 }); }, { at: [0, 0.098, 0] }), T.comment + 0.36, null);
  const cards = []; return (t) => { void cards; const k = t < 10.95 || t >= 12.27 ? -1 : t < T.f47 - 0.1 ? 0 : Math.min(n - 1, Math.floor(seg(t, T.f47 - 0.1, T.takes) * n)); takes.forEach((q, i) => { q.visible = i === k; q.scale.setScalar(i === n - 1 ? 1 + 0.12 * Math.exp(-(t - T.takes) * 7) : 1); }); };
}

// ---------------------------------------------------------------- gear + acting
const HATS = { boss: [0.46, '#1f8f8a', '#f2e6cf'], pip: [0.36, '#3f8fd0', '#ffd27a'], ada: [0.42, '#e8674f', '#f2e6cf'], bo: [0.44, '#6b4fa0', '#ffd27a'], cleo: [0.4, '#e0a236', '#a9d4f5'] };
const G = {};
const dress = (ctx) => { for (const [n, [s, a, b]] of Object.entries(HATS)) if (ctx.cast[n].root.parent) P.wear(ctx.cast[n], 'head', (G[n] ??= elfHat(s / 2, a, b))); if (ctx.cast.santa.root.parent) P.wear(ctx.cast.santa, 'head', (G.santa ??= santaGear(0.31))); };
const un = (k) => { if (G[k]?.userData._holder) G[k].userData._holder.removeFromParent(); };
const hands = (map = {}) => (ctx) => { for (const k of ['cam_ada', 'cam_bo', 'cam_cleo', 'cam_pip', 'phone', 'sci']) if (!Object.values(map).includes(k)) un(k); for (const [n, k] of Object.entries(map)) P.wear(ctx.cast[n], 'R', (G[k] ??= k === 'phone' ? pipPhone() : k === 'sci' ? scissors() : camProp({ cam_ada: '#2b5fa8', cam_bo: '#e8674f', cam_cleo: '#1f8f8a', cam_pip: '#6b4fa0' }[k]))); };
function scissors() { const g = new THREE.Group(); for (const s of [-1, 1]) { g.add(cyl(0.006, 0.018, 0.24, '#c9d2e4', [s * 0.02, 0.12, 0.06], [0.5, 0, s * 0.2])); g.add(torus(0.045, 0.014, CORAL, [s * 0.05, -0.02, 0], [0.3, 0, 0])); } return g; }
const cast_ = (m, ...f) => (o = {}) => cam(o, dress, hands(m), ...f);
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const DEV = null;
const pickShots = (a) => (DEV ? a.filter((s, i) => DEV.some((t) => t >= s.start && (!a[i + 1] || t < a[i + 1].start))).map((s, i) => (i ? s : { ...s, start: 0 })) : a);   // DEV = times to preview; null = all shots
const talk = (t0, t1, ex, every = 7) => P.loop({ t0, t1, every, poses: [['holdOut', { headTilt: 5 }], ['shrug', { headTilt: -4 }], ['pointUp', { headTilt: 4 }], ['mirror', ['holdOut', { headTilt: -4 }]]], expr: ex });
const BOSSD = [ZD + 0.22, 0, -0.42];
const tinyElves = (t0, t1) => ({
  pip: { at: [APX - 0.84, 0, APZ + 0.6], face: 28, track: P.loop({ t0, t1, every: 7, poses: [['pointUp', { headTilt: 8 }], ['armsUp', { headTilt: -6 }]], expr: LOL }) },
  ada: { at: [APX + 0.86, 0, APZ + 0.6], face: -28, track: P.loop({ t0: t0 + 0.1, t1, every: 8, poses: [['shock', { headTilt: -6 }], ['cheer', { headTilt: 6 }]], expr: 'surprised' }) },
});
const APc = [APX, APY, APZ], TL = [APX, APY - APW * 2.08 * 0.2, APZ];

export default defineVideo({
  cast: {
    boss: { size: 0.46, skin: '#fdf0e2', body: { color: '#1f8f8a', pattern: 'belt', accent: '#5a3420', accent2: '#ffd27a' }, hair: { style: 'bun', color: '#9a4a2a' }, expr: 'happy' },
    pip: { size: 0.36, skin: '#fdf0e2', body: { color: '#4f9bdc', pattern: 'buttons', accent: '#ffd27a', accent2: '#fff3dc' }, hair: { style: 'bowl', color: '#d9a04a' }, expr: 'happy' },
    ada: { size: 0.42, skin: '#fdf0e2', body: { color: '#e8674f', pattern: 'stripes', accent: '#f2e6cf', count: 6 }, hair: { style: 'long', color: '#4a2a3a' }, expr: 'happy' },
    bo: { size: 0.44, skin: '#fdf0e2', body: { color: '#6b4fa0', pattern: 'belt', accent: '#2a1c48', accent2: '#ffd27a', width: 0.74 }, hair: { style: 'cap', color: '#2a1a2a' }, expr: 'happy' },
    cleo: { size: 0.4, skin: '#fdf0e2', body: { color: '#e0a236', pattern: 'apron', accent: '#fff3dc' }, hair: { style: 'bun', color: '#2a1a2a' }, expr: 'happy' },
    santa: { size: 0.62, skin: '#fdf0e2', body: { color: '#a32636', pattern: (g, w, h) => { g.fillStyle = '#a32636'; g.fillRect(0, 0, w, h); g.fillStyle = '#e6ecf4'; g.fillRect(w / 2 - 26, 0, 52, h); g.fillStyle = '#3a2430'; g.fillRect(0, h * 0.56, w, 44); g.fillStyle = '#ffd27a'; rr(g, w / 2 - 40, h * 0.56 - 10, 80, 64, 10); g.fill(); g.fillStyle = '#3a2430'; g.fillRect(w / 2 - 22, h * 0.56 + 8, 44, 28); }, width: 1.0, height: 1.14 }, expr: 'happy' },
  },
  sets: { pole, shop },

  shots: pickShots([
    // ---- A. ONE JOB LEFT
    cut({ id: 'snore', set: 'pole', start: 0,
      camera: [fr(0, [SLX - 0.25, 1.7, SLZ], 3.3, 0.5, -16, { pitch: 1, u: 0.6, push: 0.1, arc: 5 })],
      update: cast_({})({ punch: [[T.xmas, 0.05, 0.18]] }),
      actors: { santa: { at: [SLX - 0.02, 0.1, SLZ + 0.02], face: -10, track: [{ t: 0, pose: ['sit', { armL: [14, 10, 6, 20], armR: [14, 10, 6, 20], tilt: 7, headTilt: 12, headNod: 8 }], expr: 'closed', mouth: 'o' }, { t: 0.7, mouth: 'flat', pose: ['sit', { armL: [14, 10, 6, 20], armR: [14, 10, 6, 20], tilt: 9, headTilt: 13, headNod: 11 }] }, { t: 1.2, mouth: 'o' }] } },
    }),
    cut({ id: 'northpole', set: 'pole', start: 1.5,
      camera: [fr(1.5, [0, 2.5, -3.3], 9.5, 0.6, 14, { pitch: 7, fov: 50, push: 0.02, arc: -4 }), fr(1.62, [0, 2.1, -3.3], 7.2, 0.46, 0, { pitch: 3, fov: 50, frames: 26, ease: 'inOutCubic', push: 0.12, arc: -2 })],
      update: cast_({})(),
    }),
    cut({ id: 'list', set: 'shop', start: 2.55,
      camera: [fr(2.55, [ZL + 0.22, 1.43, 0.2], 2.95, 0.385, 6, { pitch: 2, push: 0.05, arc: -4 }), fr(3.95, [ZL + 0.42, 0.88, 0.4], 1.95, 0.5, -5, { pitch: 2, frames: 15, push: 0.05, arc: 3 })],
      update: cast_({})({ hits: [T.one], hitAmp: 0.015, punch: [[T.video, 0.06, 0.16]] }),
      actors: { boss: { at: [ZL - 0.38, 0, 0.1], face: 14, track: [{ t: 2.4, pose: ['mirror', ['point', { headTurn: 0 }]], expr: 'excited' }, { t: T.job, pose: ['mirror', ['pointUp', { headTilt: -6 }]], expr: 'smug' }, { t: T.left, pose: ['mirror', ['holdOut', { headTilt: 6 }]], expr: 'happy' }], talk: [[2.6, 3.9]] } },
    }),
    // ---- B. EVERYBODY FILMED
    cut({ id: 'everyelf', set: 'shop', start: 5.45,
      camera: [fr(5.45, [-0.75, 1.3, 0.75], 1.9, 0.44, -14, { pitch: 2, push: 0, arc: 0 }), fr(5.6, [0.75, 1.3, 0.75], 1.9, 0.44, 12, { pitch: 2, frames: 54, ease: 'inOutQuad', push: 0, arc: 0 })],
      update: cast_({ ada: 'cam_ada', bo: 'cam_bo', pip: 'cam_pip', cleo: 'cam_cleo' })({ shake: 0.006 }),
      actors: Object.fromEntries(['ada', 'bo', 'pip', 'cleo'].map((n, i) => [n, { at: [ELX[i], 0, 0.7], face: 0, track: [{ t: 5.3, pose: ['stand', { headTilt: i % 2 ? 5 : -5 }], expr: 'happy' }, { t: [5.9, 6.2, 6.5, 6.8][i], pose: ['holdUp', { headTilt: 6 }], expr: LOL }, { t: [6.4, 6.7, 7.0, 7.2][i], pose: ['holdOut', { headTilt: -5 }], expr: 'happy' }] }])),
    }),
    cut({ id: 'toy', set: 'shop', start: 7.5,
      camera: [fr(7.5, [ZA + 0.06, 1.45, -0.8], 2.6, 0.43, -8, { pitch: 5, push: 0.1, arc: 5 })],
      update: cast_({})({ hits: [T.testing], hitAmp: 0.05 }),
      actors: { cleo: { at: [ZA - 0.2, 0.18, -1.35], face: 12, track: [{ t: 7.4, pose: ['pointFwd', { headTurn: 14 }], expr: 'happy' }, { t: T.testing, pose: ['shock', { lean: -12 }], expr: 'surprised' }, { t: 8.15, pose: 'cheer', expr: LOL }] } },
    }),
    cut({ id: 'deer', set: 'pole', start: 8.5,
      camera: [fr(8.5, [DX + 0.05, 1.2, 0.2], 4.3, 0.46, 6, { pitch: 1, push: 0.05, arc: -5 })],
      update: cast_({ bo: 'cam_bo' })({ shake: 0.02 }),
      actors: { bo: { at: [DX + 0.78, 0, 0.9], face: -130, track: [{ t: 8.4, pose: 'holdUp', expr: 'excited' }] } },
    }),
    cut({ id: 'speech', set: 'shop', start: 9.6,
      camera: [fr(9.6, [ZB, 2.09, -0.8], 2.7, 0.42, -12, { pitch: 1, push: 0.06, arc: 5 })],
      update: cast_({})({ punch: [[T.speech, 0.06, 0.18]] }),
      actors: { santa: { at: [ZB, 0.16, -0.85], face: 0, track: talk(9.5, 10.9, 'happy', 8), talk: [[9.6, 10.9]] } },
    }),
    cut({ id: 'takes', set: 'shop', start: 10.95,
      camera: [fr(10.95, [ZB, 2.09, -0.8], 2.35, 0.5, 9, { pitch: 1, push: 0.05, arc: -4 })],
      update: cast_({})({ hits: [T.takes], hitAmp: 0.03 }),
      actors: { santa: { at: [ZB, 0.16, -0.85], face: 0, track: [{ t: 10.9, pose: ['pointUp', { headTilt: 8 }], expr: 'happy' }, { t: 11.24, pose: ['think', { headTurn: 14 }], expr: 'skeptical' }, { t: 11.5, pose: ['shock', { lean: -10 }], expr: 'surprised' }, { t: 11.75, pose: ['facepalm'], expr: 'closed' }, { t: 12.0, pose: ['shrug', { headTilt: -8 }], expr: 'worried' }], talk: [[11.0, 11.24]] } },
    }),
    cut({ id: 'crew', set: 'shop', start: 12.28,
      camera: [fr(12.28, [ZB - 0.05, 1.5, 0.5], 2.6, 0.47, -7, { pitch: 2, push: 0.07, arc: 4 })],
      update: cast_({ bo: 'cam_bo' })({ punch: [[12.56, 0.05, 0.16]] }),
      actors: { santa: { at: [ZB + 0.02, 0.16, -0.95], face: 0, track: [{ t: 12.2, pose: ['shrug', { headTilt: 8 }], expr: LOL }] }, bo: { at: [ZB - 0.45, 0, 0.55], face: 14, track: [{ t: 12.2, pose: ['holdOut', { headTilt: 8 }], expr: 'bored' }, { t: 12.7, pose: ['holdLow', { headTilt: 12, headNod: 8 }], expr: 'closed' }] }, ada: { at: [ZB + 0.45, 0, 0.6], face: -12, track: [{ t: 12.2, pose: ['facepalm', {}], expr: 'closed' }] } },
    }),
    // ---- C. SIX HOURS vs THIRTY SECONDS
    cut({ id: 'mountain', set: 'shop', start: 13.1,
      camera: [fr(13.1, [ZC - 0.1, 1.43, 0.9], 2.3, 0.5, -8, { pitch: -4, push: 0.02, arc: 3 }), fr(13.35, [ZC, 1.6, 0], 4.0, 0.5, 4, { pitch: 2, frames: 24, ease: 'inOutCubic', push: 0.03, arc: 3 })],
      update: cast_({})({ hits: [T.hours], hitAmp: 0.02 }),
      actors: { boss: { at: [ZC - 0.1, 0, 0.95], face: 0, track: [{ t: 13, pose: ['shock', { headNod: -8 }], expr: 'surprised' }, { t: 13.7, pose: ['shrug', { headTilt: 8 }], expr: 'worried' }, { t: 14.2, pose: ['facepalm'], expr: 'closed' }] } },
    }),
    cut({ id: 'world', set: 'shop', start: 14.62,
      camera: [fr(14.62, [ZG, 1.22, -0.1], 2.6, 0.46, 12, { pitch: 1, push: 0.05, arc: -5 }), fr(T.thirty - 0.1, [ZG, 1.22, -0.1], 2.15, 0.48, -4, { pitch: 1, frames: 14, push: 0.05, arc: 3 })],
      update: cast_({})({ hits: [T.thirty], hitAmp: 0.02 }),
    }),
    // ---- D. BY HAND
    cut({ id: 'byhand', set: 'shop', start: 17.3,
      camera: [fr(17.3, [ZD, 1.42, -0.3], 2.15, 0.42, -10, { pitch: 4, push: 0.06, arc: 5 }), fr(18.7, [ZD + 0.2, 1.3, 0], 1.45, 0.4, 6, { pitch: 5, frames: 14, push: 0.06, arc: -3 })],
      update: cast_({ boss: 'sci' })({ hits: [T.hand], hitAmp: 0.02 }),
      actors: { boss: { at: BOSSD, face: 0, track: [{ t: 17.2, pose: { armR: [16, 40, -4, 84], armL: [24, 40, 20, 78], headNod: 6 }, expr: 'happy' }, { t: 18.1, pose: { armR: [22, 48, 2, 92], armL: [24, 40, 20, 78], headNod: 10, headTilt: 5 }, expr: 'suspicious' }, { t: 18.6, pose: { armR: [12, 40, -8, 84], armL: [24, 40, 20, 78], headNod: 10, headTilt: -5 } }, { t: T.hand, pose: ['shock', { lean: -4 }], expr: 'worried' }] } },
    }),
    cut({ id: 'midnight', set: 'shop', start: 19.7,
      camera: [fr(19.7, [ZD - 0.38, 2.35, -2.4], 1.7, 0.5, 10, { pitch: 0, push: 0.05, arc: -3 }), fr(20.5, [ZD + 0.14, 1.42, -0.4], 2.5, 0.48, -4, { pitch: 3, frames: 16, push: 0.05, arc: 3 })],
      update: cast_({})({ hits: [T.cut], hitAmp: 0.015 }),
      actors: { boss: { at: BOSSD, face: 0, track: [{ t: 19.6, pose: ['stand', { headNod: 14, lean: 12, tilt: -4 }], expr: 'bored', tint: MID }, { t: T.eleven, pose: ['holdLow', { headNod: 6, lean: 8, headTilt: 10 }], expr: 'sad' }] } },
    }),
    cut({ id: 'cried', set: 'shop', start: 21.9,
      camera: [fr(21.9, [BOSSD[0], 1.42, BOSSD[2]], 1.25, 0.5, 8, { pitch: 1, push: 0.08, arc: -4 })],
      update: cast_({})({ punch: [[T.twice, 0.1, 0.16]] }),
      actors: { boss: { at: BOSSD, face: 0, track: P.loop({ t0: 21.8, t1: 23.6, every: 4, poses: [['stand', { headNod: -10, lean: -4, headTilt: 4 }], ['stand', { headNod: 4, lean: 4, headTilt: -4 }]], expr: CRY }).map((k) => ({ ...k, tint: MID })) } },
    }),
    cut({ id: 'whisper', set: 'shop', start: 23.55,
      camera: [fr(23.55, [ZD + 0.42, 1.38, 0], 1.75, 0.44, 10, { pitch: 3, push: 0.07, arc: -4 })],
      update: cast_({})({ punch: [[T.whisp, 0.06, 0.2]] }),
      actors: { boss: { at: BOSSD, face: 6, track: [{ t: 23.4, pose: ['stand', { headNod: 12, lean: 8 }], expr: 'sad', tint: MID }, { t: T.youngest, pose: ['stand', { headTurn: 18, headNod: 2 }], expr: 'sad' }, { t: 24.9, pose: ['stand', { headTurn: 24 }], expr: 'surprised' }] }, pip: { at: [ZD + 0.72, 0.22, -0.38], face: -16, track: [{ t: 23.4, pose: 'crouch', at: [ZD + 0.72, -0.45, -0.38], expr: 'happy', tint: MID }, { t: 23.72, pose: 'stretch', at: [ZD + 0.72, 0.1, -0.38] }, { t: 23.8, pose: 'stand', at: [ZD + 0.72, 0.22, -0.38], expr: 'excited' }, { t: T.whisp, pose: { armR: [40, 50, 160, 34], tilt: 10, headTilt: 10, headTurn: -20 }, expr: 'smug' }], talk: [[24.65, 25.4]] } },
    }),
    cut({ id: 'holdup', set: 'shop', start: 25.42,
      camera: [fr(25.42, [ZD + 0.6, 1.36, -0.1], 1.6, 0.46, -6, { pitch: 1, push: 0.12, arc: 4 })],
      update: cast_({ pip: 'phone' })({ punch: [[T.drop, 0.05, 0.16]] }),
      actors: { pip: { at: [ZD + 0.72, 0.22, -0.3], face: 0, track: [{ t: 25.3, pose: ['holdOut', { headTilt: 6 }], expr: 'happy', tint: '#e2dcf0' }, { t: 25.6, pose: ['holdUp', { headTilt: 6 }], expr: LOL }], talk: [[25.5, 26.15]] } },
    }),
    // ---- E. SHIFUCUT
    cut({ id: 'dropin', set: 'pole', start: 26.15,
      camera: [fr(26.15, APc, 5.0, 0.42, -14, { pitch: 3, push: 0.03, arc: 5 }), fr(26.75, APc, 4.0, 0.41, -4, { pitch: 1, frames: 16, push: 0.03, arc: 3 })],
      update: cast_({})({ hits: [T.shifu], hitAmp: 0.02 }), actors: tinyElves(26, 27.6),
    }),
    cut({ id: 'ums', set: 'pole', start: 27.4,
      camera: [fr(27.4, APc, 3.3, 0.4, 9, { pitch: 0, push: 0.03, arc: -4 })],
      update: cast_({})({ hits: [T.van1], hitAmp: 0.03 }),
    }),
    cut({ id: 'pauses', set: 'pole', start: 28.85,
      camera: [fr(28.85, TL, 2.3, 0.46, -8, { pitch: 0, push: 0.04, arc: 4 })],
      update: cast_({})({ hits: [T.van2], hitAmp: 0.03 }),
    }),
    cut({ id: 'front', set: 'pole', start: 30.42,
      camera: [fr(30.42, APc, 3.3, 0.4, -10, { pitch: 0, push: 0.03, arc: 4 }), fr(T.jumped - 0.1, TL, 2.6, 0.45, 3, { pitch: 0, frames: 14, push: 0.03, arc: -2 })],
      update: cast_({})({ hits: [T.front], hitAmp: 0.03 }),
    }),
    cut({ id: 'bestline', set: 'shop', start: 32.72,
      camera: [fr(32.72, [ZE - 0.3, 1.52, -0.75], 1.95, 0.41, -9, { pitch: 1, push: 0.06, arc: 5 })],
      update: cast_({})(),
      actors: { santa: { at: [ZE - 0.3, 0, -0.8], face: 4, track: [{ t: 32.6, pose: ['sit', { armL: [2, 40, -22, 78], armR: [2, 40, -22, 78], headTilt: 4 }], expr: 'happy' }, { t: 33.6, pose: ['sit', { armL: [2, 40, -22, 78], armR: [2, 40, -22, 78], headTilt: -5, headNod: 5 }] }], talk: [[32.88, 34.3]] } },
    }),
    cut({ id: 'cared', set: 'shop', start: 34.34,
      camera: [fr(34.34, [ZE + 0.0, 1.2, 0], 2.3, 0.45, 5, { pitch: 5, push: 0.07, arc: -4 })],
      update: cast_({})({ punch: [[T.tryy, 0.06, 0.2]] }),
      actors: { pip: { at: [ZE + 0.26, 0, 0.12], face: -8, track: [{ t: 34.2, pose: { armR: [10, 50, 2, 80], armL: [10, 50, 2, 80], headNod: 10 }, expr: 'suspicious' }, { t: 34.75, pose: { armR: [22, 50, 6, 92], armL: [8, 46, 2, 74], headNod: 12, headTilt: 8 } }, { t: 35.1, pose: { armR: [8, 46, 2, 74], armL: [22, 50, 6, 92], headNod: 12, headTilt: -8 } }, { t: T.tryy, pose: 'cheer', expr: LOL }] }, santa: { at: [ZE - 0.3, 0, -0.8], face: 14, track: [{ t: 34.2, pose: ['sit', { headTilt: 6, headTurn: 14 }], expr: 'happy' }] } },
    }),
    cut({ id: 'captions', set: 'pole', start: 36.35,
      camera: [fr(36.35, [APX, APY + 0.45, APZ], 2.55, 0.37, 9, { pitch: 0, push: 0.05, arc: -5 })],
      update: cast_({})({ punch: [[T.on, 0.04, 0.16]] }),
    }),
    cut({ id: 'posted', set: 'pole', start: 37.65,
      camera: [fr(37.65, [0, 0.55, 0.8], 3.0, 0.6, -8, { pitch: 7, push: 0.05, arc: 4 }), fr(T.woke - 0.06, [0.05, 0.5, 0.8], 2.6, 0.62, 4, { pitch: 7, frames: 12, push: 0.05, arc: -3 })],
      update: cast_({ pip: 'phone' })(),
      actors: { pip: { at: [0.36, 0, -0.55], face: -10, track: [{ t: 37.5, pose: ['holdUp', { headTilt: 6 }], expr: LOL, tint: DAWN }, { t: T.woke, pose: ['holdUp', { headTilt: 0 }], expr: 'surprised' }] }, boss: { at: [-0.35, 0, -0.7], face: 8, track: [{ t: 37.5, pose: 'cheer', expr: LOL, tint: DAWN }, { t: 38.5, pose: ['pointUp', { headTilt: -5 }], expr: 'happy' }, { t: T.woke, pose: ['shock'], expr: 'surprised' }] } },
    }),
    // ---- F. A OR B
    cut({ id: 'whatnext', set: 'shop', start: 40.02,
      camera: [fr(40.02, [0, 1.35, 0.7], 2.3, 0.47, 8, { pitch: 2, push: 0.07, arc: -5 })],
      update: cast_({ ada: 'cam_ada' })({ punch: [[T.film, 0.06, 0.18]] }),
      actors: { boss: { at: [0, 0, 0.65], face: 0, track: talk(39.9, 41.3, 'happy', 9).concat([{ t: 41.35, pose: ['shrug', { headTilt: 8 }], expr: 'excited' }]), talk: [[40.1, 42]] }, pip: { at: [-0.5, 0, 0.95], face: 10, track: [{ t: 39.9, pose: ['think', {}], expr: 'suspicious' }, { t: 41.4, pose: 'pointUp', expr: 'excited' }] }, ada: { at: [0.5, 0, 0.85], face: -10, track: [{ t: 39.9, pose: ['holdOut', {}], expr: 'happy' }, { t: 41.4, pose: 'holdUp', expr: LOL }] } },
    }),
    cut({ id: 'A', set: 'pole', start: 42.42,
      camera: [fr(42.42, [CX - 0.05, 1.2, 0], 4.5, 0.53, 8, { pitch: 3, push: 0.03, arc: -4 })],
      update: cast_({})({ hits: [T.crash], hitAmp: 0.09, shake: 0.008 }),
      actors: { santa: { at: [CX + 0.42, 1.5, 0.75], rot: [0, 0, 180], face: 0, track: [{ t: 42.3, visible: false, rot: [0, 0, 180], pose: { legL: [20, 10, 30, -10], legR: [16, -8, 8, 10], ground: false } }, { t: T.crash + 0.06, visible: true }, { t: 43.75, pose: { legL: [6, 10, 10, 20], legR: [26, -8, 30, 10], ground: false } }, { t: 43.95, pose: { legL: [26, 10, 34, -10], legR: [8, -8, 4, 10], ground: false } }, { t: 44.15, pose: { legL: [6, 10, 10, 20], legR: [26, -8, 30, 10], ground: false } }] } },
    }),
    cut({ id: 'B', set: 'shop', start: 44.42,
      camera: [fr(44.42, [ZB, 2.0, -0.6], 3.1, 0.48, -8, { pitch: 1, push: 0.05, arc: 5 })],
      update: cast_({})({ dutch: (t) => Math.sin(t * 5.6) * 2.5, punch: [[T.first, 0.06, 0.18]] }),
      actors: { santa: { at: [ZB, 0.16, -0.6], face: 0, track: P.loop({ t0: 44.3, t1: 46.8, every: 7, poses: [{ armR: [120, 10, 170, 8], armL: [40, 0, -30, 20], tilt: 10, headTilt: 8, legL: [16, 10, 12, -10] }, { armL: [120, 10, 170, 8], armR: [40, 0, -30, 20], tilt: -10, headTilt: -8, legR: [16, 10, 12, -10] }], expr: LOL }) } },
    }),
    cut({ id: 'end', set: 'shop', start: 46.72,
      camera: [fr(46.72, [0, 1.35, 0.7], 2.75, 0.555, -5, { pitch: 2, push: 0.05, arc: 4 })],
      update: cast_({})({ hits: [T.b2], hitAmp: 0.02, punch: [[T.a2, 0.04, 0.16], [T.b2, 0.05, 0.16]] }),
      actors: { boss: { at: [0, 0, 0.65], face: 0, track: P.loop({ t0: 46.6, t1: 48.5, every: 7, poses: ['cheer', 'armsUp'], expr: LOL }) }, pip: { at: [-0.5, 0, 0.95], face: 10, track: P.loop({ t0: 46.65, t1: 48.5, every: 6, poses: ['armsUp', 'cheer'], expr: LOL }) }, ada: { at: [0.52, 0, 0.85], face: -10, track: P.loop({ t0: 46.7, t1: 48.5, every: 6, poses: ['cheer', 'armsUp'], expr: LOL }) } },
    }),
  ]),

  fx: [fx.flash({ t: T.van1, frames: 3, strength: 0.12, bloom: 0.18, color: '#dbe8ff' }), fx.flash({ t: T.crash, frames: 3, strength: 0.14, bloom: 0.18, color: '#dbe8ff' })],

  audio: {
    vo: 'audio/vo.mp3', tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 21, sections: [{ t: 19.7, gainDb: -6 }, { t: 26.15, gainDb: 0 }, { t: 32.7, gainDb: -3 }, { t: 36.35, gainDb: 0 }, { t: 46.7, gainDb: 2 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -21 }, { t: 0.3, file: 'audio/bubble.wav', peakDb: -22 }, { t: 1.5, file: 'audio/bell.wav', peakDb: -20 }, { t: 1.6, file: 'audio/swoosh.wav', peakDb: -21 }, { t: T.one, file: 'audio/pop.wav', peakDb: -18 }, { t: 3.95, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.video, file: 'audio/ding.wav', peakDb: -21 },
      ...[5.95, 6.25, 6.55, 6.85].map((t) => ({ t, file: 'audio/shutter.wav', peakDb: -17 })), { t: T.testing, file: 'audio/punch.wav', peakDb: -17 }, { t: T.testing + 0.03, file: 'audio/pop.wav', peakDb: -17 }, { t: 8.66, file: 'audio/swoosh.wav', peakDb: -18 }, { t: 9.42, file: 'audio/thud.wav', peakDb: -17 },
      { t: 9.6, file: 'audio/click.wav', peakDb: -18 }, { t: 10.95, file: 'audio/click.wav', peakDb: -14 }, { t: 11.5, file: 'audio/click.wav', peakDb: -18 }, { t: 11.75, file: 'audio/click.wav', peakDb: -18 }, { t: T.takes, file: 'audio/hit.wav', peakDb: -16 }, { t: 12.4, file: 'audio/fail.wav', peakDb: -20 },
      { t: 13.35, file: 'audio/whoosh.wav', peakDb: -19 }, { t: T.hours, file: 'audio/boom.wav', peakDb: -17 }, { t: T.thirty, file: 'audio/bell.wav', peakDb: -18 }, { t: 17.3, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.hand, file: 'audio/snip.wav', peakDb: -15 }, { t: 19.7, file: 'audio/click.wav', peakDb: -20 }, { t: 20.0, file: 'audio/bell.wav', peakDb: -15 }, { t: T.cut, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.cried, file: 'audio/bubble.wav', peakDb: -18 }, { t: T.twice, file: 'audio/pop.wav', peakDb: -18 }, { t: 23.75, file: 'audio/pop.wav', peakDb: -18 }, { t: 25.6, file: 'audio/sparkle.wav', peakDb: -17 }, { t: 26.15, file: 'audio/whoosh.wav', peakDb: -18 }, { t: T.shifu + 0.1, file: 'audio/poof.wav', peakDb: -17 },
      { t: T.ums, file: 'audio/click.wav', peakDb: -20 }, { t: T.van1, file: 'audio/snip.wav', peakDb: -13 }, { t: T.van1 + 0.1, file: 'audio/poof.wav', peakDb: -20 }, { t: T.pauses, file: 'audio/click.wav', peakDb: -20 }, { t: T.van2, file: 'audio/snip.wav', peakDb: -13 }, { t: T.van2 + 0.1, file: 'audio/poof.wav', peakDb: -20 }, { t: T.jumped, file: 'audio/swoosh.wav', peakDb: -17 }, { t: T.front, file: 'audio/hit.wav', peakDb: -15 },
      { t: 32.72, file: 'audio/sparkle.wav', peakDb: -22 }, { t: T.tryy, file: 'audio/ding.wav', peakDb: -20 }, { t: T.captions, file: 'audio/pop.wav', peakDb: -19 }, { t: T.on, file: 'audio/pop.wav', peakDb: -19 }, { t: T.posted, file: 'audio/ding.wav', peakDb: -15 }, { t: T.woke, file: 'audio/bubble.wav', peakDb: -17 }, { t: 40.02, file: 'audio/swoosh.wav', peakDb: -21 }, { t: T.next, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.a, file: 'audio/pop.wav', peakDb: -17 }, { t: 42.7, file: 'audio/whoosh.wav', peakDb: -17 }, { t: T.crash, file: 'audio/boom.wav', peakDb: -12 }, { t: T.crash + 0.03, file: 'audio/thud.wav', peakDb: -14 }, { t: T.b, file: 'audio/pop.wav', peakDb: -17 }, { t: 45.0, file: 'audio/sparkle.wav', peakDb: -21 }, { t: T.comment, file: 'audio/pop.wav', peakDb: -18 }, { t: T.a2, file: 'audio/hit.wav', peakDb: -17 }, { t: T.b2, file: 'audio/hit.wav', peakDb: -15 }, { t: T.b2 + 0.05, file: 'audio/bell.wav', peakDb: -19 },
    ],
  },
});
