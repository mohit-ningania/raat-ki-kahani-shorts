// en-morning: "Your morning can be the best part of your day..." (keyword MORNING).
// Morning-routine app-ad energy in a bright sunrise kitchen: coffee, phone on the tripod, say one thing,
// mess up and keep going, ShifuCut while finishing the coffee, posted before the mug is empty, 30 posts a month.
// v2 quality rules (videos/_pro/QUALITY.md).
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, popOut, seg, E, setS, bob, sign, pill, txt, rr, fit, toon, clamp01, lerp } = P;
const neon = (c, I = 1.0) => P.neon(c, Math.min(I, 1.3));
const neonText = (s, o = {}) => P.neonText(s, { ...o, intensity: Math.min(o.intensity ?? 0.85, 1.0) });
const neonFrame = (w, h, o = {}) => P.neonFrame(w, h, { ...o, intensity: Math.min(o.intensity ?? 0.8, 0.85) });
const halo = (c, size = 1, I = 1, at) => P.halo(c, Math.min(size, 1.2), Math.min(I, 0.8), at);
const glowQuad = (w, h, c, I = 0.8, o) => P.glowQuad(w, h, c, Math.min(I, 0.9), o);

// ---------------------------------------------------------------- word times (words.json)
const T = {
  morning: 0.36, best: 1.28, part: 1.6, day: 2.08, whether: 2.92, wake: 3.2, five: 3.68, or: 4.24, ten: 4.64,
  here: 5.52, one: 6.32, minute: 6.56, creator: 6.88, routine: 7.36, coffee: 8.4, phone: 9.28, tripod: 9.76,
  say: 10.72, thing: 11.28, learned: 11.6, yesterday: 11.88, out: 12.72, loud: 12.96, no: 13.6, script: 13.96,
  mess: 14.64, up: 14.88, keep: 15.44, going: 15.68, then: 16.4, drop: 16.8, clip: 17.2, shifu: 17.68, while: 18.4, finish: 18.72, coffee2: 19.12,
  ums: 20.24, restarts: 20.96, long: 21.92, pauses: 22.24, cut: 23.04, best2: 24.08, sentence: 24.32, becomes: 24.8, hook: 25.36,
  captions: 26.24, appear: 26.8, own: 27.44, by: 28.24, mug: 28.88, empty: 29.2, todays: 30.0, post: 30.32, done: 31.04,
  one2: 31.92, minute2: 32.16, morning2: 32.56, thirty: 33.36, posts: 33.68, month: 34.24, save: 35.04, comment: 36.0, key: 36.72, end: 37.44,
};
T.fly = T.becomes + 0.05;

const SUN = '#ffb23a', CORAL = '#ff6b5a', SKY = '#7cc8ff', CREAM = '#fff3e0', INKC = '#2a1a2a', MINT = '#2fd39a', PLUM = '#7a4cc8';

// coffee level in the mug (0..1): poured on "coffee", sipped while ShifuCut works, empty on "empty"
const coffee = (t) => {
  if (t < 8.35) return 0;
  if (t < 9.0) return 0.9 * E.outCubic(seg(t, 8.35, 8.95));
  if (t < 18.5) return lerp(0.9, 0.72, seg(t, 9.0, 18.5));
  if (t < 20) return lerp(0.72, 0.4, E.inOutSine(seg(t, 18.6, 19.6)));
  return lerp(0.4, 0.0, E.inOutSine(seg(t, 20, T.empty)));
};
// the sun climbs fast in the hook, then keeps rising slowly
const sunY = (t) => lerp(3.0, 8.0, E.outCubic(seg(t, 0, 2.2))) + Math.max(0, t - 2.2) * 0.1;

// ---------------------------------------------------------------- 2D drawings
function clockFace(g, w, h) {
  g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill();
  g.lineWidth = w * 0.05; g.strokeStyle = CORAL; g.stroke();
  g.strokeStyle = INKC; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; g.lineWidth = 9; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * w * 0.36, h / 2 + Math.sin(a) * w * 0.36); g.lineTo(w / 2 + Math.cos(a) * w * 0.43, h / 2 + Math.sin(a) * w * 0.43); g.stroke(); }
}
function drawIcon(g, cx, cy, s) {
  const gr = g.createLinearGradient(cx - s, cy - s, cx + s, cy + s); gr.addColorStop(0, '#ffb23a'); gr.addColorStop(1, '#ff5a7a');
  g.fillStyle = gr; rr(g, cx - s, cy - s, s * 2, s * 2, s * 0.45); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx - s * 0.32, cy - s * 0.48); g.lineTo(cx + s * 0.52, cy); g.lineTo(cx - s * 0.32, cy + s * 0.48); g.closePath(); g.fill();
  g.strokeStyle = INKC; g.lineWidth = s * 0.14; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - s * 0.62, cy + s * 0.5); g.lineTo(cx + s * 0.62, cy - s * 0.5); g.stroke();
}
function drawMe(g, cx, cy, R) {
  g.lineWidth = R * 0.08; g.strokeStyle = INKC;
  g.fillStyle = CORAL; rr(g, cx - R * 1.15, cy + R * 0.8, R * 2.3, R * 1.5, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = '#fffaf2'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#3a2218'; g.beginPath(); g.arc(cx, cy - R * 0.1, R * 1.02, Math.PI * 1.08, Math.PI * 1.92); g.fill(); g.beginPath(); g.arc(cx, cy - R * 1.05, R * 0.35, 0, 7); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.05, R * 0.1, 0, 7); g.fill(); }
  g.beginPath(); g.arc(cx, cy + R * 0.3, R * 0.28, 0.1, Math.PI - 0.1); g.fill();
}
function drawPhone(g, w, h, kind) {
  if (kind === 'rec') {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffd8a8'); gr.addColorStop(1, '#ff9a7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    drawMe(g, w / 2, h * 0.45, w * 0.22);
    g.fillStyle = '#e8283c'; g.beginPath(); g.arc(w * 0.16, h * 0.07, w * 0.05, 0, 7); g.fill(); txt(g, 'REC', w * 0.36, h * 0.07, w * 0.1, '#ffffff');
    return;
  }
  if (kind === 'app') {
    g.fillStyle = '#2a1a2a'; g.fillRect(0, 0, w, h); drawIcon(g, w / 2, h * 0.36, w * 0.24);
    txt(g, 'ShifuCut', w / 2, h * 0.58, fit(g, 'ShifuCut', w * 0.15, w * 0.86), '#ffffff');
    g.fillStyle = '#4a3a4a'; rr(g, w * 0.12, h * 0.68, w * 0.76, h * 0.04, 10); g.fill(); g.fillStyle = SUN; rr(g, w * 0.12, h * 0.68, w * 0.5, h * 0.04, 10); g.fill();
    return;
  }
  // posted
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2fd39a'); gr.addColorStop(1, '#1a9a70'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#ffffff'; g.lineWidth = w * 0.07; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.28, h * 0.4); g.lineTo(w * 0.44, h * 0.5); g.lineTo(w * 0.72, h * 0.3); g.stroke();
  txt(g, 'POSTED', w / 2, h * 0.64, fit(g, 'POSTED', w * 0.17, w * 0.86), '#ffffff');
}

// ---------------------------------------------------------------- SET: sunrise kitchen
function kitchen() {
  const set = new Set3D({
    background: '#ffcf9a', fog: { color: '#ffd8b0', density: 0.012 },
    grade: { vignette: 0.22, vignetteColor: '#5a2a1a', saturation: 1.08, contrast: 1.02 },
    bloom: { strength: 0.38, radius: 0.5, threshold: 1.0 }, charTint: '#fff8f0',
  });
  // exterior: sky, sun, skyline
  set.add(world.sky({ top: '#7cb8ff', bottom: '#ffc49a', clouds: 30, cloudColor: '#fff0e6', radius: 120 }));
  const sun = new THREE.Group(); sun.position.set(2.2, 0, -40); set.add(sun);
  sun.add(new THREE.Mesh(new THREE.CircleGeometry(3.2, 48), world.glow({ color: '#ffd27a', intensity: 0.95 })));
  sun.add(new THREE.Mesh(new THREE.CircleGeometry(4.6, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb060').multiplyScalar(0.55), transparent: true, opacity: 0.5, toneMapped: false, fog: false })).translateZ(-0.1));
  const r = mulberry32(3);
  for (let i = 0; i < 26; i++) { const w = 2 + r() * 3, h = 1.5 + r() * 3.5, x = -30 + i * 2.4 + r(), z = -26 - r() * 6; set.add(world.box({ size: [w, h, 2], at: [x, h / 2 - 1, z], color: ['#c87a8a', '#b86a8a', '#d8908a', '#a86a9a'][i % 4], shadow: false })); }
  // room shell: floor, back wall with a big window, side walls
  const floor = world.quad({ size: [10, 10], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.plankTexture({ base: '#d8a070', planks: 6 }) }) }); floor.receiveShadow = true; set.add(floor);
  const wallC = '#fff0dc';
  const WZ = -3;
  set.add(world.box({ size: [2.2, 3.6, 0.2], at: [-2.9, 1.8, WZ], color: wallC }));
  set.add(world.box({ size: [2.2, 3.6, 0.2], at: [2.9, 1.8, WZ], color: wallC }));
  set.add(world.box({ size: [3.6, 0.8, 0.2], at: [0, 0.4, WZ], color: wallC }));
  set.add(world.box({ size: [3.6, 0.6, 0.2], at: [0, 3.3, WZ], color: wallC }));
  for (const x of [-1.8, 0, 1.8]) set.add(world.box({ size: [0.08, 2.2, 0.24], at: [x, 1.9, WZ], color: '#ffffff' }));
  set.add(world.box({ size: [3.7, 0.08, 0.3], at: [0, 0.82, WZ + 0.05], color: '#ffffff' }));
  set.add(world.box({ size: [0.2, 3.6, 8], at: [-4, 1.8, 1], color: '#ffe6cc' }));
  set.add(world.box({ size: [0.2, 3.6, 8], at: [4, 1.8, 1], color: '#ffe6cc' }));
  // plants on the sill
  for (const x of [-1.3, 1.3]) { set.add(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.18, 14), toon(CORAL)).translateX(x).translateY(0.95).translateZ(WZ + 0.08)); for (let k = 0; k < 4; k++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), toon('#4caf6a')); m.position.set(x + (k - 1.5) * 0.06, 1.12 + (k % 2) * 0.08, WZ + 0.08); set.add(m); } }
  // kitchen island (counter) in front of her
  set.add(world.box({ size: [2.6, 0.86, 0.7], at: [0, 0.43, 0.25], color: '#ffffff' }));
  set.add(world.box({ size: [2.7, 0.06, 0.8], at: [0, 0.89, 0.25], color: '#e8c8a0' }));
  set.add(world.box({ size: [2.6, 0.08, 0.02], at: [0, 0.6, 0.61], color: SUN, shadow: false }));
  // coffee machine
  const CM = new THREE.Group(); CM.position.set(-0.9, 0.92, 0.2); set.add(CM);
  CM.add(world.box({ size: [0.36, 0.5, 0.32], at: [0, 0.25, 0], color: '#3a2a2a' }));
  CM.add(world.box({ size: [0.36, 0.08, 0.38], at: [0, 0.46, 0.04], color: '#3a2a2a' }));
  CM.add(world.box({ size: [0.06, 0.06, 0.06], at: [0, 0.38, 0.17], color: '#888080' }));
  const led = world.box({ size: [0.05, 0.03, 0.01], at: [0.1, 0.18, 0.165], material: neon(MINT, 1.1), shadow: false }); CM.add(led);
  P.ink(CM, 0.01);
  const pour = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), toon('#5a3018')); pour.position.set(-0.9, 1.21, 0.37); set.add(pour);
  // mug on the counter (with coffee level)
  const mkMug = () => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.17, 20, 1, true), toon(CORAL, { side: THREE.DoubleSide })); body.position.y = 0.085; g.add(body);
    g.add(new THREE.Mesh(new THREE.CircleGeometry(0.068, 20), toon('#f0e0d0')).rotateX(-Math.PI / 2).translateZ(0.004));
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 16, Math.PI), toon(CORAL)); hd.rotation.z = -Math.PI / 2; hd.position.set(0.075, 0.085, 0); g.add(hd);
    const lvl = new THREE.Mesh(new THREE.CircleGeometry(0.07, 20), toon('#5a3018')); lvl.rotation.x = -Math.PI / 2; g.add(lvl); g.userData.lvl = lvl;
    return g;
  };
  const mug = mkMug(); mug.position.set(-0.9, 0.92, 0.37); set.add(mug);
  const steam = P.embers({ center: [-0.9, 1.12, 0.37], size: [0.08, 0.05, 0.08], count: 18, rise: 0.25, life: 1.6, color: '#ffffff', intensity: 0.9, mote: 0.022, seed: 4 }); set.add(steam);
  // tripod + phone on the counter (screen faces her, -Z)
  const TP = new THREE.Group(); TP.position.set(0.45, 0.92, 0.35); set.add(TP);
  TP.add(world.box({ size: [0.02, 0.32, 0.02], at: [0, 0.16, 0], color: INKC }));
  for (let k = 0; k < 3; k++) { const l = world.box({ size: [0.015, 0.16, 0.015], at: [Math.sin(k * 2.1) * 0.05, 0.06, Math.cos(k * 2.1) * 0.05], color: INKC }); l.rotation.set(Math.cos(k * 2.1) * 0.5, 0, -Math.sin(k * 2.1) * 0.5); TP.add(l); }
  const PHN = new THREE.Group(); TP.add(PHN);
  PHN.add(world.box({ size: [0.17, 0.3, 0.018], at: [0, 0, 0], color: '#1a1420' }));
  const screens = {}; ['rec', 'app', 'posted'].forEach((k) => { const q = sign(0.15, 0.28, (g, w, h) => drawPhone(g, w, h, k), { px: 1200, at: [0, 0, -0.011], rot: [0, Math.PI, 0], order: 2 }); q.visible = false; PHN.add(q); screens[k] = q; });
  // the real ShifuCut app on the tripod phone (from "drop" on): home -> editor -> export / Posted
  const kph = A.appPhone({ w: 0.15, rot: [0, Math.PI, 0], opts: { name: 'Mia', greeting: 'Good morning', clock: '7:02', title: 'Morning #12', preview: miaPreview }, script: [
    { t: 16.6, screen: 'home', dur: 1.2 },
    { t: 18.2, screen: 'editor', dur: 4, opts: MED },
    { t: 29.95, screen: 'export', dur: 1.4, opts: { doneText: 'Posted', hook: 'YESTERDAY I LEARNED THIS', length: 41 } },
  ] });
  kph.group.visible = false; PHN.add(kph.group);
  const backLogo = sign(0.1, 0.1, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.3, 0, 7); g.fill(); }, { px: 200, at: [0, 0.08, 0.011], order: 2 }); backLogo.material.color.set('#6a6070'); PHN.add(backLogo);
  // wall clock (left wall, faces +X) with real hands
  const CK = new THREE.Group(); CK.position.set(-3.88, 2.3, 0.2); CK.rotation.y = Math.PI / 2; set.add(CK);
  CK.add(new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.06, 40), toon(INKC)).rotateX(Math.PI / 2));
  CK.add(sign(0.94, 0.94, clockFace, { px: 300, at: [0, 0, 0.035], order: 1 }));
  const hand = (len, wd, z) => { const p = new THREE.Group(); p.position.z = z; p.add(world.box({ size: [wd, len, 0.015], at: [0, len / 2 - 0.04, 0], color: INKC, shadow: false })); CK.add(p); return p; };
  const hH = hand(0.24, 0.05, 0.05), mH = hand(0.36, 0.03, 0.06);
  const t5 = pill(0.9, 0.36, '5:00 AM', { at: [-3.85, 3.05, 0.2], rot: [0, Math.PI / 2, 0], bg: SUN, fg: INKC, rim: '#ffffff', order: 5 }); set.add(t5);
  const t10 = pill(0.95, 0.36, '10:00 AM', { at: [-3.85, 3.05, 0.2], rot: [0, Math.PI / 2, 0], bg: SKY, fg: INKC, rim: '#ffffff', order: 5 }); set.add(t10);
  // calendar (right wall, faces -X): 30 cells, no dates
  const CAL = new THREE.Group(); CAL.position.set(3.88, 1.95, 0.3); CAL.rotation.y = -Math.PI / 2; set.add(CAL);
  CAL.add(sign(2.5, 2.3, (g, w, h) => { g.fillStyle = '#ffffff'; rr(g, 4, 4, w - 8, h - 8, 26); g.fill(); g.fillStyle = CORAL; rr(g, 4, 4, w - 8, h * 0.18, 26); g.fill(); g.fillRect(4, h * 0.1, w - 8, h * 0.09); txt(g, 'THIS MONTH', w / 2, h * 0.1, h * 0.09, '#ffffff'); g.strokeStyle = '#f0d8c8'; g.lineWidth = 5; for (let r2 = 0; r2 < 5; r2++) for (let c = 0; c < 6; c++) { rr(g, w * 0.06 + c * w * 0.148, h * 0.24 + r2 * h * 0.147, w * 0.13, h * 0.125, 12); g.stroke(); } }, { px: 220, order: 1 }));
  const cellTex = world.drawnTexture(128, 110, (g, w, h) => { g.fillStyle = MINT; rr(g, 4, 4, w - 8, h - 8, 16); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 12; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.28, h * 0.52); g.lineTo(w * 0.44, h * 0.68); g.lineTo(w * 0.74, h * 0.32); g.stroke(); });
  const cellMat = world.flat({ map: cellTex, transparent: true });
  const cells = []; for (let r2 = 0; r2 < 5; r2++) for (let c = 0; c < 6; c++) { const q = new THREE.Mesh(new THREE.PlaneGeometry(2.5 * 0.13, 2.3 * 0.125), cellMat); q.position.set(-1.25 + 2.5 * (0.06 + c * 0.148 + 0.065), 1.15 - 2.3 * (0.24 + r2 * 0.147 + 0.0625), 0.02); q.renderOrder = 3; CAL.add(q); cells.push(q); }
  const calPill = pill(2.4, 0.5, '30 POSTS A MONTH', { at: [3.8, 3.35, 0.3], rot: [0, -Math.PI / 2, 0], bg: INKC, fg: '#ffffff', rim: SUN, order: 5 }); set.add(calPill);
  const minPill = pill(2.4, 0.5, '1 MINUTE A MORNING', { at: [3.8, 0.62, 0.3], rot: [0, -Math.PI / 2, 0], bg: SUN, fg: INKC, rim: '#ffffff', order: 5 }); set.add(minPill);
  // routine title + step pills (in front of her, above the island)
  const title = pill(2.6, 0.55, '1-MINUTE ROUTINE', { at: [0, 2.75, -0.2], bg: INKC, fg: '#ffffff', rim: SUN, order: 5 }); set.add(title);
  const stepCoffee = pill(0.6, 0.2, 'COFFEE', { at: [-0.9, 1.45, 0.45], bg: '#5a3018', fg: '#ffffff', rim: '#ffffff', order: 5 }); set.add(stepCoffee);
  const stepPhone = pill(1.0, 0.26, 'PHONE ON TRIPOD', { at: [-0.45, 2.05, -1.0], bg: PLUM, fg: '#ffffff', rim: '#ffffff', order: 5 }); set.add(stepPhone);
  const stepSay = pill(1.0, 0.27, 'SAY ONE THING', { at: [0.0, 2.3, -0.75], bg: SUN, fg: INKC, rim: '#ffffff', order: 5 }); set.add(stepSay);
  const noScript = sign(0.75, 0.75, (g, w, h) => { g.fillStyle = '#ffffff'; rr(g, w * 0.22, h * 0.12, w * 0.56, h * 0.76, 14); g.fill(); g.fillStyle = '#c8b8a8'; for (let i = 0; i < 5; i++) g.fillRect(w * 0.3, h * (0.24 + i * 0.12), w * 0.4, 8); g.strokeStyle = '#e8283c'; g.lineWidth = w * 0.08; g.beginPath(); g.arc(w / 2, h / 2, w * 0.44, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * 0.2, h * 0.8); g.lineTo(w * 0.8, h * 0.2); g.stroke(); }, { px: 300, at: [0.55, 2.05, -0.5], order: 5 }); set.add(noScript);
  const oops = pill(0.6, 0.26, 'UH...', { at: [0.3, 2.05, -0.75], bg: CORAL, fg: '#ffffff', rim: '#ffffff', order: 5 }); set.add(oops);
  const keepGoing = pill(1.0, 0.3, 'KEEP GOING', { at: [0.3, 2.1, -0.75], bg: MINT, fg: INKC, rim: '#ffffff', order: 5 }); set.add(keepGoing);
  const emptyPill = pill(0.6, 0.2, 'EMPTY', { at: [-0.9, 1.2, 0.3], bg: INKC, fg: '#ffffff', rim: SUN, order: 5 }); set.add(emptyPill);
  // CTA: save bookmark + keyword sign above the window
  const saveIcon = sign(0.7, 0.9, (g, w, h) => { g.fillStyle = SUN; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill(); g.lineWidth = 10; g.strokeStyle = INKC; g.stroke(); txt(g, 'SAVE', w / 2, h * 0.4, h * 0.14, INKC); }, { px: 260, at: [0.45, 2.3, -0.2], order: 6 }); set.add(saveIcon);
  const keyCmt = pill(1.6, 0.42, 'COMMENT', { at: [0, 3.48, WZ + 0.14], bg: INKC, fg: '#ffffff', rim: SUN, order: 6 }); set.add(keyCmt);
  const keyWord = sign(3.4, 0.9, (g, w, h) => { g.fillStyle = CORAL; rr(g, 6, 6, w - 12, h - 12, h * 0.4); g.fill(); g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, 'MORNING', w / 2, h * 0.53, fit(g, 'MORNING', h * 0.62, w * 0.84), '#ffffff'); }, { px: 220, at: [0, 2.85, WZ + 0.3], order: 6 }); set.add(keyWord);
  set.add(P.confetti({ at: [0, 3.2, WZ + 0.8], t0: T.key, count: 140, speed: 4, gravity: 3, life: 1.8, colors: [SUN, CORAL, MINT, SKY, '#ffffff'], seed: 9 }));
  set.add(P.confetti({ at: [0.45, 1.62, 0.6], t0: T.done, count: 70, speed: 2.5, gravity: 3, life: 1.3, colors: [MINT, '#ffffff', SUN], size: 0.04, seed: 5 }));
  set.add(fx.burst({ at: [3.7, 1.95, 0.3], t0: T.thirty, count: 50, speed: 2.4, gravity: 3, life: 0.9, color: '#d8ffe8', mote: 0.04, intensity: 1.4, dir: [-1, 0.3, 0], cone: 1.2, seed: 8 }));
  // light: warm low sun through the window + soft sky fill
  set.add(world.ambient({ sky: '#ffe8d0', ground: '#c89070', intensity: 0.55 }));
  const sunL = world.sun({ from: [1.5, 4.5, -9], to: [0, 0.5, 1], color: '#ffd8a0', intensity: 0.42, area: 8, mapSize: 2048 }); set.add(sunL);
  set.add(P.lightCone({ at: [0.5, 3.2, WZ - 0.2], dir: [-0.05, -0.55, 1], length: 5, radius: 1.6, color: '#ffd8a0', opacity: 0.12, intensity: 1 }));
  set.add(fx.dust({ center: [0, 1.8, -1.2], size: [3.5, 2.2, 2.4], count: 50, color: '#fff0d0', mote: 0.02, intensity: 0.9 }));

  set.onUpdate((t) => {
    sun.position.y = sunY(t);
    // clock: hands spin to 5:00 on "five", on to 10:00 on "ten"
    const hours = 4.0 + E.inOutCubic(seg(t, 3.1, T.five)) * 1.0 + E.inOutCubic(seg(t, T.or, T.ten)) * 5.0;
    hH.rotation.z = -(hours / 12) * Math.PI * 2; mH.rotation.z = -(hours % 1) * Math.PI * 2 - (hours - 4) * Math.PI * 2;
    setS(t5, t > T.five - 0.05 && t < T.ten - 0.05 ? pop(t, T.five - 0.05, 0.3) : 0);
    setS(t10, t > T.ten - 0.05 && t < 5.6 ? pop(t, T.ten - 0.05, 0.3) : 0);
    // coffee
    pour.visible = t > 8.3 && t < 8.95;
    const lv = coffee(t); mug.userData.lvl.position.y = 0.01 + lv * 0.15; mug.userData.lvl.visible = lv > 0.01;
    steam.object.visible = lv > 0.05 && t > 8.6;
    mug.visible = !(t > 18.2 && t < 20.0);
    if (GEAR.mug) GEAR.mug.visible = t > 18.2 && t < 20.0;
    // phone screens
    const k = t < 10.4 ? null : t < 16.55 ? 'rec' : null;
    for (const q in screens) screens[q].visible = q === k;
    kph.group.visible = t >= 16.55; PHN.children[0].visible = !kph.group.visible;
    if (kph.group.visible) kph.tick(t);
    const pin = E.outBack(seg(t, T.phone - 0.1, T.tripod), 1.6);
    PHN.position.set(0, 0.48 + (1 - pin) * 0.5, 0); PHN.rotation.z = (1 - pin) * 0.6; PHN.visible = t > T.phone - 0.15; TP.visible = t > 9.1;
    // signs
    setS(title, t > T.one - 0.05 && t < 8.2 ? pop(t, T.one - 0.05, 0.35) : 0);
    setS(stepCoffee, t > T.coffee - 0.05 && t < 9.2 ? pop(t, T.coffee - 0.05, 0.3) : 0);
    setS(stepPhone, t > T.phone - 0.05 && t < 10.7 ? pop(t, T.phone - 0.05, 0.3) : 0);
    setS(stepSay, t > T.say - 0.05 && t < 14.5 ? pop(t, T.say - 0.05, 0.3) : 0);
    setS(noScript, t > T.script - 0.05 && t < 14.5 ? pop(t, T.script - 0.05, 0.3) : 0);
    setS(oops, t > T.mess - 0.05 && t < T.keep - 0.05 ? pop(t, T.mess - 0.05, 0.25) : 0); oops.rotation.z = t > T.mess ? Math.sin((t - T.mess) * 18) * 0.08 * Math.exp(-(t - T.mess) * 3) : 0;
    setS(keepGoing, t > T.keep - 0.05 && t < 16.4 ? pop(t, T.keep - 0.05, 0.3) : 0);
    setS(emptyPill, t > T.empty - 0.05 && t < 30.0 ? pop(t, T.empty - 0.05, 0.3) : 0);
    cells.forEach((q, i) => setS(q, t > 31.8 ? pop(t, T.thirty - 0.1 + i * 0.028, 0.22) : 0));
    setS(minPill, t > T.one2 - 0.05 && t < 35 ? pop(t, T.one2 - 0.05, 0.3) : 0);
    setS(calPill, t > T.thirty - 0.05 && t < 35 ? pop(t, T.thirty - 0.05, 0.3) : 0);
    setS(saveIcon, t > T.save - 0.05 && t < T.comment + 0.2 ? pop(t, T.save - 0.05, 0.35) * popOut(t, T.comment) : 0); saveIcon.position.y = 2.3 + bob(t, 0.03, 0.8);
    setS(keyCmt, t > T.comment - 0.05 ? pop(t, T.comment - 0.05, 0.3) : 0);
    setS(keyWord, t > T.key - 0.05 ? pop(t, T.key - 0.05, 0.35) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut sunrise space (magic moment): the real app on a floating phone
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
const APP = { ed: 19.9, cap: 25.9, sty: 27.1 };
// phone clock: home (v 0) -> editor (v 10: messy, snip on "cut", hook on "becomes the hook") -> captions (v 20) -> styles (v 30)
function phoneV(t) {
  if (t < APP.ed) return t - 17.2;
  if (t < APP.cap) return 10 + 4 * pw(t, [[APP.ed, 0], [22.9, 0.28], [T.cut - 0.05, 0.3], [T.cut + 0.75, 0.6], [T.becomes, 0.6], [T.hook + 0.1, 0.78], [APP.cap, 0.88]]);
  if (t < APP.sty) return 20 + (t - APP.cap);
  return 30 + (t - APP.sty);
}
function miaPreview(g, x, y, w, h, t) { A.creatorPreview(g, x, y, w, h, t, { skin: '#f0c8a0', hair: '#3a2218', shirt: '#ff7a5c', room: '#ffd8a8' }); }
const MED = { title: 'Morning #12', hook: 'YESTERDAY I LEARNED THIS', words: ['yesterday', 'I', 'learned', 'this'], cuts: 38, fillers: ['um', 'restart', 'pause', 'um', 'restart', 'pause'], rawLength: 112, length: 41, clock: '7:02' };
const PW = 2.0, PC = [0, 3.6, -4];
function app() {
  const set = new Set3D({
    background: '#ffd2a8', fog: { color: '#ffd2a8', density: 0.02 },
    grade: { vignette: 0.24, vignetteColor: '#6a2a3a', saturation: 1.06 },
    bloom: { strength: 0.38, radius: 0.5, threshold: 1.0 }, charTint: '#ffffff',
  });
  set.add(world.sky({ top: '#8cc0ff', bottom: '#ffc8a0', clouds: 40, cloudColor: '#fff4ea', radius: 120 }));
  const ground = world.quad({ size: [200, 200], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#ffe2c4') }); ground.receiveShadow = true; set.add(ground);
  const grid = new THREE.GridHelper(200, 100, new THREE.Color('#ff9a6a'), new THREE.Color('#ffc8a0')); grid.position.y = 0.01; set.add(grid);
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Mia', greeting: 'Good morning', clock: '7:02', count: 12, title: 'Morning #12', preview: miaPreview }, script: [
    { t: 0, screen: 'home', dur: 1.2 },
    { t: 10, screen: 'editor', dur: 4, opts: MED },
    { t: 20, screen: 'captions', dur: 1.2, opts: { words: MED.words } },
    { t: 30, screen: 'styles', dur: 1.0 },
  ] });
  set.add(ph.group);
  // her clip flies into the phone on "ShifuCut"
  const clipCard = sign(1.9, 1.15, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ffd8a8'); gr.addColorStop(1, '#ff9a7a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); drawMe(g, w * 0.35, h * 0.45, h * 0.2); g.fillStyle = 'rgba(42,26,42,0.8)'; rr(g, w * 0.58, h * 0.1, w * 0.36, h * 0.22, 16); g.fill(); txt(g, 'CLIP', w * 0.76, h * 0.21, h * 0.13, '#ffffff'); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.strokeRect(6, 6, w - 12, h - 12); }, { px: 220, order: 5 });
  set.add(clipCard);
  set.add(fx.burst({ at: [PC[0], PC[1], PC[2] + 0.3], t0: T.shifu, count: 50, speed: 2.6, gravity: 2, life: 0.8, color: '#fff0c0', mote: 0.05, intensity: 1.5, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // 3D snip flourish: red filler chunks pop off the phone's timeline on "cut"
  const chunkTex = {};
  const ctex = (lab) => chunkTex[lab] ??= world.drawnTexture(256, 150, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke();
    txt(g, lab, w / 2, h * 0.52, fit(g, lab, h * 0.42, w * 0.8), '#ffffff');
  });
  const TLY = PC[1] - PW * 2.08 * 0.27;
  const chunks = ['UM', 'RESTART', 'PAUSE', 'UM', 'RESTART', 'PAUSE'].map((lab, i) => {
    const m = world.quad({ size: [0.62, 0.36], at: [0, 0, 0], material: world.flat({ map: ctex(lab), transparent: true, depthWrite: false }) }); m.renderOrder = 6; set.add(m);
    const side = i % 2 ? 1 : -1; return { m, x0: -0.7 + i * 0.28, vx: side * (1.6 + (i % 3) * 0.5), vy: 1.6 + (i % 3) * 0.6, d: i * 0.05 };
  });
  set.add(fx.burst({ at: [0, TLY, PC[2] + 0.3], t0: T.cut, count: 50, speed: 3, gravity: 5, life: 0.8, color: '#ffb0a0', mote: 0.05, intensity: 1.5, dir: [0, 0.4, 1], cone: 1.2, seed: 60 }));
  set.add(fx.burst({ at: [0, PC[1] - PW * 2.08 * 0.36, PC[2] + 0.3], t0: T.hook, count: 50, speed: 2.6, gravity: 2.5, life: 0.9, color: '#fff0b0', mote: 0.05, intensity: 1.5, dir: [0, 0.3, 1], cone: 1.2, seed: 22 }));
  set.add(world.ambient({ sky: '#fff0e0', ground: '#ffc8a0', intensity: 0.75 }));
  set.add(world.sun({ from: [-6, 10, 6], to: [0, 2, -3], color: '#fff0d8', intensity: 0.25, area: 14 }));
  set.onUpdate((t) => {
    ph.tick(phoneV(t));
    ph.group.position.set(PC[0], PC[1] + bob(t, 0.025, 0.5), PC[2]); ph.group.rotation.set(0, Math.sin(t * 0.4) * 0.03, 0);
    const cu = seg(t, 17.3, T.shifu + 0.1);
    clipCard.visible = t < T.shifu + 0.15;
    if (clipCard.visible) { const u = E.inOutCubic(cu); clipCard.position.set(lerp(-3.6, 0, u), 3.6 + Math.sin(u * Math.PI) * 1.0, lerp(-1.5, -3.85, u)); clipCard.rotation.set(0, lerp(0.5, 0, u), Math.sin(u * 6) * 0.15); clipCard.scale.setScalar(Math.max(1e-4, 1 - Math.max(0, u - 0.8) * 4.5)); }
    chunks.forEach(({ m, x0, vx, vy, d }) => {
      const a = t - T.cut - d; m.visible = a > 0 && a < 0.95; if (!m.visible) return;
      m.position.set(x0 + vx * a, TLY + vy * a - 3.5 * a * a, PC[2] + 0.2 + a * 2.2); m.rotation.z = vx * a * 0.6; setS(m, E.outBack(seg(a, 0, 0.15), 2) * clamp01(1.3 - a * 1.2));
    });
  });
  return set;
}

// ---------------------------------------------------------------- shots
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const GEAR = {};
const holdMug = (ctx) => {
  P.wear(ctx.cast.mia, 'R', GEAR.mug ??= (() => {
    const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.068, 0.17, 20), toon(CORAL)); b.position.set(0, 0.06, 0.04); g.add(b);
    const hd = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 8, 16, Math.PI), toon(CORAL)); hd.rotation.z = -Math.PI / 2; hd.position.set(0.075, 0.06, 0.04); g.add(hd); return g;
  })());
};
const MIA = [0, 0, -0.55];
const mia = (t0, track = [], extra = {}) => ({ at: MIA, face: 0, track: [{ t: t0, pose: 'stand', expr: 'happy' }, ...track], ...extra });
const TALK_A = ['point', { headTilt: 6 }], TALK_B = ['holdOut', { headTilt: -4, headNod: 4 }], TALK_C = ['shrug', { headTilt: 5 }];
const SIP = ['holdUp', { headNod: -8, headTilt: 4 }];

export default defineVideo({
  cast: {
    mia: { size: 0.5, body: { color: '#ff7a5c', pattern: 'plain', width: 0.62 }, hair: { style: 'bun', color: '#3a2218' }, expr: 'happy' },
  },
  sets: { kitchen, app },

  shots: [
    // ---- A. SUNRISE HOOK
    cut({ id: 'hook', set: 'kitchen', start: 0,
      camera: [{ t: 0, pos: [-0.8, 0.9, 1.5], look: [0.6, 2.2, -5], fov: 62, push: 0.06, arc: 3 },
        { t: 0.05, frames: 50, pos: [-0.9, 1.35, 1.9], look: [0.5, 1.8, -4], fov: 60, push: 0.06, arc: 3, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.morning, 0.06, 0.2], [T.best, 0.06, 0.18]] }),
      actors: { mia: mia(0, [{ t: 0, pose: 'stretch', expr: 'closed' }, { t: 0.6, pose: 'cheer', expr: 'excited' }, { t: 1.4, pose: ['wave1', { headTilt: 8 }], expr: 'happy' }]) },
    }),
    cut({ id: 'smile', set: 'kitchen', start: 1.85,
      camera: [{ t: 1.8, pos: [-0.9, 1.6, 1.4], look: [0, 1.55, -0.55], fov: 48, push: 0.1, arc: -3 }],
      update: P.camFx({ punch: [[T.day, 0.08, 0.2]] }),
      actors: { mia: mia(1.8, [{ t: 1.8, pose: ['hips', { headTilt: 8 }], expr: 'happy' }]) },
    }),
    cut({ id: 'clock', set: 'kitchen', start: 2.85,
      camera: [{ t: 2.8, pos: [-1.5, 2.3, 0.7], look: [-3.88, 2.55, 0.2], fov: 52, push: 0.08, arc: 2 },
        { t: T.or - 0.1, frames: 14, pos: [-1.6, 2.4, -0.3], look: [-3.88, 2.55, 0.2], fov: 52, push: 0.08, arc: -2, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.five, 0.1, 0.18], [T.ten, 0.1, 0.18]] }),
    }),
    cut({ id: 'routine', set: 'kitchen', start: 5.4,
      camera: [{ t: 5.35, pos: [0.7, 1.8, 3.4], look: [0, 1.95, -0.8], fov: 58, push: 0.08, arc: -2.5 }],
      update: P.camFx({ punch: [[T.one, 0.08, 0.2], [T.routine, 0.06, 0.18]] }),
      actors: { mia: mia(5.3, [...P.walk({ from: [-2.2, 0, -1.4], to: MIA, t0: 5.35, t1: 6.25, every: 4 }).map((k) => ({ ...k, face: 60 })), { t: 6.3, pose: ['pointUp', { headTilt: 6 }], face: 0, expr: 'excited' }, { t: T.routine, pose: 'cheer', expr: 'excited' }]) },
    }),
    cut({ id: 'coffee', set: 'kitchen', start: 8.2,
      camera: [{ t: 8.15, pos: [-0.4, 1.5, 1.7], look: [-0.9, 1.1, 0.3], fov: 46, push: 0.1, arc: 3 }],
      update: P.camFx({ punch: [[T.coffee, 0.08, 0.18]] }),
      actors: { mia: mia(8.1, [{ t: 8.1, pose: ['mirror', 'pointFwd'], expr: 'happy' }]) },
    }),
    cut({ id: 'tripod', set: 'kitchen', start: 9.15,
      camera: [{ t: 9.1, pos: [1.4, 1.45, 1.0], look: [0.25, 1.4, -0.1], fov: 50, push: 0.08, arc: -3 }],
      update: P.camFx({ hits: [T.tripod], hitAmp: 0.03, punch: [[T.tripod, 0.08, 0.18]] }),
      actors: { mia: mia(9.1, [{ t: 9.1, pose: 'pointFwd', expr: 'happy' }]) },
    }),
    cut({ id: 'say', set: 'kitchen', start: 10.6,
      camera: [{ t: 10.55, pos: [-0.3, 1.5, 0.9], look: [0, 1.55, -0.55], fov: 50, push: 0.06, arc: -2 }],
      update: P.camFx({ punch: [[T.say, 0.08, 0.18], [T.learned, 0.05, 0.16]] }),
      actors: { mia: { ...mia(10.5, P.loop({ t0: 10.6, t1: 12.7, poses: [TALK_A, TALK_B, TALK_C], every: 7, expr: 'happy' })), talk: [[10.7, 12.6]] } },
    }),
    cut({ id: 'noScript', set: 'kitchen', start: 12.6,
      camera: [{ t: 12.55, pos: [-0.6, 1.65, 1.6], look: [0.05, 1.8, -0.55], fov: 50, push: 0.1, arc: 2 }],
      update: P.camFx({ punch: [[T.loud, 0.06, 0.16], [T.script, 0.1, 0.18]] }),
      actors: { mia: { ...mia(12.5, P.loop({ t0: 12.6, t1: 14.5, poses: [TALK_B, TALK_A], every: 6, expr: 'excited' })), talk: [[12.7, 14.4]] } },
    }),
    cut({ id: 'mess', set: 'kitchen', start: 14.5,
      camera: [{ t: 14.45, pos: [-0.9, 1.55, 1.3], look: [0, 1.7, -0.55], fov: 50, push: 0.08, arc: -2 }],
      update: P.camFx({ hits: [T.mess], hitAmp: 0.04, punch: [[T.keep, 0.1, 0.18]], dutch: (t) => (t < T.keep ? 5 : 0) }),
      actors: { mia: { ...mia(14.4, [{ t: 14.4, pose: 'facepalm', expr: 'worried' }, { t: T.keep - 0.1, pose: ['cheer', { headTilt: 6 }], expr: 'excited' }, ...P.loop({ t0: 15.9, t1: 16.4, poses: [TALK_A, TALK_B], every: 6 })]), talk: [[15.5, 16.3]] } },
    }),
    // ---- B. SHIFUCUT WHILE THE COFFEE GOES DOWN
    cut({ id: 'drop', set: 'kitchen', start: 16.3,
      camera: [{ t: 16.25, pos: [0.36, 1.39, -0.3], look: [0.45, 1.31, 0.35], fov: 46, push: 0.08, arc: 2 }],
      update: P.camFx({ punch: [[T.drop, 0.1, 0.18]] }),
    }),
    cut({ id: 'import', set: 'app', start: 17.45,
      camera: [{ t: 17.4, pos: [-2.2, 3.3, 4.6], look: [-0.6, 3.2, -4], fov: 54, push: 0.05, arc: 3 }],
      update: P.camFx({ punch: [[T.shifu, 0.06, 0.2]] }),
    }),
    cut({ id: 'sip', set: 'kitchen', start: 18.3,
      camera: [{ t: 18.25, pos: [-0.85, 1.5, 1.35], look: [0, 1.6, -0.55], fov: 48, push: 0.08, arc: 2 }],
      update: P.chain(holdMug, P.camFx({ punch: [[T.coffee2, 0.06, 0.18]] })),
      actors: { mia: mia(18.2, [{ t: 18.2, pose: 'holdOut', expr: 'happy' }, { t: T.finish - 0.1, pose: SIP, expr: 'closed' }, { t: 19.6, pose: ['holdOut', { headTilt: 6 }], expr: 'smug' }]) },
    }),
    cut({ id: 'chunks', set: 'app', start: APP.ed,
      camera: [{ t: APP.ed - 0.05, pos: [-1.0, 2.6, 2.55], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: 1.5 }],
      update: P.camFx({ punch: [[T.ums, 0.03, 0.16]] }),
    }),
    cut({ id: 'pauses', set: 'app', start: 21.5,
      camera: [{ t: 21.45, pos: [1.0, 2.65, 2.6], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: -1.5 }],
      update: P.camFx({ punch: [[T.pauses, 0.03, 0.16]] }),
    }),
    cut({ id: 'cut', set: 'app', start: 22.75,
      camera: [{ t: 22.7, pos: [0.2, 2.5, 2.7], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: 1 }],
      update: P.camFx({ hits: [T.cut], hitAmp: 0.04 }),
    }),
    cut({ id: 'hookFly', set: 'app', start: 24.0,
      camera: [{ t: 23.95, pos: [-0.9, 2.57, 2.65], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: 1.5 }],
      update: P.camFx({ punch: [[T.hook, 0.04, 0.2]], hits: [T.hook], hitAmp: 0.03 }),
    }),
    cut({ id: 'captions', set: 'app', start: APP.cap,
      camera: [{ t: APP.cap - 0.05, pos: [0.9, 2.6, 2.6], look: [0, 2.57, -4], fov: 50, push: 0.03, arc: -1.5 }],
      update: P.camFx({ punch: [[T.captions, 0.03, 0.16]] }),
    }),
    cut({ id: 'styles', set: 'app', start: APP.sty,
      camera: [{ t: APP.sty - 0.05, pos: [-0.4, 2.55, 2.6], look: [0, 2.57, -4], fov: 50, push: 0.03, arc: 1.5 }],
      update: P.camFx({ punch: [[T.own, 0.03, 0.16]] }),
    }),
    // ---- C. DONE BEFORE THE MUG IS EMPTY
    cut({ id: 'mug', set: 'kitchen', start: 28.1,
      camera: [{ t: 28.05, pos: [-0.75, 1.55, 0.95], look: [-0.9, 1.0, 0.37], fov: 42, push: 0.08, arc: 6 }],
      update: P.camFx({ punch: [[T.empty, 0.12, 0.2]] }),
    }),
    cut({ id: 'posted', set: 'kitchen', start: 29.9,
      camera: [{ t: 29.85, pos: [0.38, 1.38, -0.32], look: [0.45, 1.3, 0.35], fov: 44, push: 0.08, arc: -2 }],
      update: P.camFx({ punch: [[T.done, 0.12, 0.2]], hits: [T.done], hitAmp: 0.03 }),
    }),
    cut({ id: 'calendar', set: 'kitchen', start: 31.8,
      camera: [{ t: 31.75, pos: [0.6, 1.8, 0.6], look: [3.88, 1.8, 0.3], fov: 56, push: 0.07, arc: 2 },
        { t: T.thirty - 0.2, frames: 14, pos: [0.2, 2.1, 0.4], look: [3.88, 2.1, 0.3], fov: 58, push: 0.07, arc: -2, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.thirty, 0.06, 0.18], [T.month, 0.06, 0.18]] }),
    }),
    // ---- D. CTA
    cut({ id: 'save', set: 'kitchen', start: 34.9,
      camera: [{ t: 34.85, pos: [0.6, 1.7, 2.4], look: [0.15, 1.9, -0.5], fov: 54, push: 0.08, arc: -2 }],
      update: P.camFx({ punch: [[T.save, 0.08, 0.18]] }),
      actors: { mia: mia(34.8, [{ t: 34.8, pose: 'wave1', expr: 'happy' }, { t: T.save, pose: ['pointUp', { headTilt: 6 }], expr: 'excited' }]) },
    }),
    cut({ id: 'key', set: 'kitchen', start: 36.5,
      camera: [{ t: 36.45, pos: [0, 1.9, 3.9], look: [0, 2.45, -1.5], fov: 56, push: 0.06, arc: 1.5 }],
      update: P.camFx({ punch: [[T.key, 0.08, 0.2]], hits: [T.key], hitAmp: 0.03 }),
      actors: { mia: mia(36.4, [{ t: 36.4, pose: 'wave1', expr: 'happy' }, { t: T.key, pose: 'cheer', expr: 'excited' }]) },
    }),
  ],

  fx: [
    fx.flash({ t: T.cut, frames: 3, strength: 0.2, bloom: 0.3, color: '#ffe0d0' }),
    fx.flash({ t: T.done, frames: 3, strength: 0.2, bloom: 0.3, color: '#e0fff0' }),
    fx.flash({ t: T.key, frames: 3, strength: 0.2, bloom: 0.3, color: '#fff0d8' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 21, sections: [{ t: T.key - 0.1, gainDb: 2 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.morning, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: 1.85, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: 2.85, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.five, file: 'audio/bell.wav', peakDb: -20 },
      { t: T.ten, file: 'audio/bell.wav', peakDb: -20 },
      { t: T.one, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.coffee - 0.1, file: 'audio/bubble.wav', peakDb: -18 },
      { t: T.tripod, file: 'audio/click.wav', peakDb: -16 },
      { t: T.say, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.script, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.mess, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.keep, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.drop, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.shifu, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.finish, file: 'audio/bubble.wav', peakDb: -24 },
      { t: T.ums, file: 'audio/click.wav', peakDb: -22 },
      { t: T.restarts, file: 'audio/click.wav', peakDb: -22 },
      { t: T.pauses, file: 'audio/click.wav', peakDb: -22 },
      { t: T.cut, file: 'audio/snip.wav', peakDb: -13 },
      { t: T.cut + 0.1, file: 'audio/poof.wav', peakDb: -20 },
      { t: T.fly, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.hook, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.captions + 0.3, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.captions + 0.56, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.empty, file: 'audio/thud.wav', peakDb: -20 },
      { t: T.done, file: 'audio/ding.wav', peakDb: -14 },
      { t: T.done + 0.05, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.thirty, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.month, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.save, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/hit.wav', peakDb: -13 },
      { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
