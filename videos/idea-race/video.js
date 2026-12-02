// "Usne idea socha. Shoot bhi kiya..." (keyword FAST). Voiceover: ElevenLabs Rudra, 49.0 s.
// Race / thriller: the idea is a glowing bulb baton. Shared helpers in ../_pro/pro.js (see ../_pro/README.md).
//   node engine/render.mjs videos/idea-race
import { defineVideo, Set3D, world, fx, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, win, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, ink, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json, ElevenLabs)
const T = {
  usne: 0.0, idea: 0.48, socha: 0.8, shoot: 1.76, kiya: 2.24,
  aur: 3.04, teen: 3.36, din: 3.6, baad: 3.84, wahi: 4.64, idea2: 4.96, kisi: 5.44, reel: 6.32, viral: 6.8, tha: 7.24,
  chori: 7.92, nahi: 8.8, kisi2: 9.68, pehle: 10.56, post: 10.88, kiya2: 11.24,
  uski: 12.24, reel2: 12.56, teen2: 12.96, din2: 13.28, editing: 13.76, atki: 14.32,
  cut: 15.36, trim: 16.0, captions: 16.64, phir: 17.52, se: 17.76,
  aur2: 18.56, internet: 18.72, wait: 19.88, nahi2: 20.04, karta: 20.24,
  idea3: 21.2, sabke: 21.68, paas: 22.08, hain: 22.61,
  jeetta: 23.36, pehle2: 24.64, pahunchta: 24.96,
  toh: 26.24, agli: 26.4, baar: 26.72, shoot2: 27.36, khatam: 27.68, hote: 28.0, footage: 28.56, shifu: 29.12, gayi: 29.84,
  fillers: 30.56, kate: 30.96, best: 31.76, line: 32.08, hook: 32.32, bani: 32.6, captions2: 33.28, lage: 33.76,
  shoot3: 34.64, post2: 35.28, bees: 36.24, minute: 36.48,
  is: 37.36, baar2: 37.6, trend: 38.04, shuru: 38.88, hua: 39.2,
  kyunki: 39.84, race: 40.64, sabse: 41.44, tez: 42.0, jeetta2: 42.56, sabse2: 43.44, perfect: 44.0, nahi3: 44.64,
  yeh: 45.52, save: 46.08, comment: 47.2, key: 48.08, end: 49.0,
};

const YEL = '#ffd23a', ORG = '#ff7a1a', RED = '#ff3048', CYAN = '#20e3ff', MAG = '#ff3bd0', GRN = '#3cf07a', VIO = '#7c5cff', INKC = '#141428';
const FIN_Z = -10;           // finish line
const START_Z = 3.0;         // start line

// ---------------------------------------------------------------- props
function bulb({ r = 0.13, I = 1.6 } = {}) {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.SphereGeometry(r, 18, 14), neon('#ffe680', I)); glass.position.y = r * 1.2; g.add(glass);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.48, r * 0.42, r * 0.7, 12), toon('#8a8fa8')); base.position.y = 0; g.add(base);
  for (let i = 0; i < 3; i++) { const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.47, r * 0.06, 6, 16), toon('#5a5f78')); ring.rotation.x = Math.PI / 2; ring.position.y = -r * 0.22 + i * r * 0.2; g.add(ring); }
  g.userData.glass = glass;
  return g;
}
function phone() {
  const g = new THREE.Group();
  g.add(world.box({ size: [0.16, 0.3, 0.025], at: [0, 0.12, 0], color: '#14141c', shadow: false }));
  const scr = world.quad({ size: [0.14, 0.27], at: [0, 0.12, -0.014], rot: [0, Math.PI, 0], material: neon('#7fd0ff', 0.9) }); g.add(scr);
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), neon(RED, 2)); rec.position.set(0.05, 0.24, 0.016); g.add(rec);
  return g;
}
function wrench() {
  const g = new THREE.Group();
  g.add(world.box({ size: [0.05, 0.42, 0.03], at: [0, 0.12, 0], color: '#c8ccd8', shadow: false }));
  g.add(world.box({ size: [0.14, 0.07, 0.03], at: [0, 0.34, 0], color: '#c8ccd8', shadow: false }));
  return g;
}
// small background people (cheaper than cast characters)
function mini(color, hair = '#20161a') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.42, 4, 10), toon(color)); body.position.y = 0.55; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), toon('#f2d3b8')); head.position.y = 1.08; g.add(head);
  const hr = new THREE.Mesh(new THREE.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2.1), toon(hair)); hr.position.y = 1.1; g.add(hr);
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), toon(INKC)); e.position.set(s * 0.07, 1.1, 0.18); g.add(e); }
  for (const s of [-1, 1]) { const leg = world.box({ size: [0.1, 0.3, 0.1], at: [s * 0.09, 0.15, 0], color: '#1c1a2a', shadow: false }); leg.name = s < 0 ? 'legL' : 'legR'; g.add(leg); }
  ink(g, 0.018);
  const b = bulb({ r: 0.09, I: 1.4 }); b.position.set(0, 1.42, 0); g.add(b); g.userData.bulb = b;
  return g;
}
function kart(color = CYAN) {
  const g = new THREE.Group();
  g.add(world.box({ size: [1.5, 0.22, 0.72], at: [0, 0.3, 0], color }));
  g.add(world.box({ size: [0.5, 0.18, 0.62], at: [0.62, 0.38, 0], color: '#14141c' }));
  g.add(world.box({ size: [0.36, 0.5, 0.5], at: [-0.42, 0.62, 0], color: '#1c1c28' })); // seat back
  const wheels = [];
  for (const [x, z] of [[0.55, 0.42], [0.55, -0.42], [-0.5, 0.42], [-0.5, -0.42]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 18), toon('#15151c')); w.rotation.x = Math.PI / 2; w.position.set(x, 0.2, z); g.add(w); wheels.push(w);
  }
  g.add(world.box({ size: [0.06, 0.06, 0.8], at: [0.78, 0.3, 0], material: neon(color, 1.1), shadow: false }));
  ink(g, 0.02);
  g.userData.wheels = wheels;
  return g;
}

// ---------------------------------------------------------------- 2D drawings
function drawReel(g, w, h, { who = 'rival', counter = '' } = {}) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, who === 'rival' ? '#3a1220' : '#0e2a3a'); gr.addColorStop(1, '#0a0812'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const cx = w / 2, cy = h * 0.42, R = w * 0.2;
  g.fillStyle = who === 'rival' ? ORG : '#2b8fa6'; rr(g, cx - R * 1.3, cy + R * 0.8, R * 2.6, R * 1.8, R * 0.6); g.fill();
  g.fillStyle = '#f2d3b8'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill();
  g.fillStyle = '#20161a'; g.beginPath(); g.arc(cx, cy - R * 0.1, R * 1.03, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy - R * 0.05, R * 0.1, 0, 7); g.fill(); }
  g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.25, R * 0.16, 0, 0, 7); g.fill();
  g.fillStyle = '#ffe680'; g.shadowColor = '#ffe680'; g.shadowBlur = 30; g.beginPath(); g.arc(cx + R * 1.2, cy - R * 1.2, R * 0.35, 0, 7); g.fill(); g.shadowBlur = 0;
  if (counter) { rr(g, w * 0.1, h * 0.84, w * 0.8, h * 0.11, 20); g.fillStyle = 'rgba(0,0,0,0.7)'; g.fill(); txt(g, '▶ ' + counter, w / 2, h * 0.895, fit(g, '▶ ' + counter, h * 0.07, w * 0.72), '#ffffff'); }
}
function drawChecker(g, w, h, n = 12) { const s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < Math.ceil(h / s); j++) { g.fillStyle = (i + j) % 2 ? '#111118' : '#f4f4f8'; g.fillRect(i * s, j * s, s, s); } }
function drawStamp(g, w, h, s, color) { g.strokeStyle = color; g.lineWidth = 14; rr(g, 10, 10, w - 20, h - 20, 18); g.stroke(); txt(g, s, w / 2, h / 2 + 4, fit(g, s, h * 0.55, w * 0.82), color); }
function drawX(g, w, h, color = RED) { g.lineCap = 'round'; g.strokeStyle = INKC; g.lineWidth = w * 0.2; g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke(); g.strokeStyle = color; g.lineWidth = w * 0.13; g.stroke(); }
function drawSave(g, w, h) { g.shadowColor = YEL; g.shadowBlur = 24; g.fillStyle = YEL; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill(); g.shadowBlur = 0; txt(g, 'SAVE', w / 2, h * 0.4, h * 0.14, INKC); }

// ---------------------------------------------------------------- shared state
const kartX = (t) => (t < 36.7 ? 0 : (t - 36.7) ** 2 * 9);            // pit launch (+x)
const kartZ = (t) => 6 - Math.max(0, t - 37.25) * 13;                   // finish run (track, -z)
const tapeBroken = (t) => (t > 10.5 && t < 37.0) || t > 37.95;

// ================================================================ SET: night race track
function track() {
  const set = new Set3D({
    background: '#060818', fog: { color: '#120c2a', density: 0.022 },
    grade: { vignette: 0.36, vignetteColor: '#04020c', saturation: 1.12, contrast: 1.05 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#f2ecff',
  });
  set.add(world.sky({ top: '#03040e', bottom: '#2a1648', clouds: 0, radius: 160 }));
  // stars
  { const r = mulberry32(4), n = 500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const a = r() * Math.PI * 2, e = 0.15 + r() * 1.2; p.set([Math.cos(a) * 120 * Math.cos(e), 120 * Math.sin(e), Math.sin(a) * 120 * Math.cos(e)], i * 3); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3)); set.add(new THREE.Points(geo, new THREE.PointsMaterial({ color: '#cfd8ff', size: 0.6, sizeAttenuation: true, toneMapped: false }))); }
  // grass infield + track
  set.add(world.quad({ size: [80, 120], at: [0, -0.01, -20], rot: [-Math.PI / 2, 0, 0], material: toon('#10251c') }));
  const tr = world.quad({ size: [6.4, 90], at: [0, 0.0, -25], rot: [-Math.PI / 2, 0, 0], material: toon('#3a2236') }); tr.receiveShadow = true; set.add(tr);
  for (const x of [-3.2, 3.2]) set.add(world.box({ size: [0.12, 0.12, 90], at: [x, 0.06, -25], material: neon('#f4f0ff', 0.8), shadow: false }));
  for (const x of [-1.07, 1.07]) set.add(world.quad({ size: [0.06, 90], at: [x, 0.01, -25], rot: [-Math.PI / 2, 0, 0], material: neon('#cfc8ff', 0.55) }));
  // track glow reflections
  [[-1.6, -4, MAG], [1.6, -12, CYAN], [0, FIN_Z + 0.8, YEL]].forEach(([x, z, c]) => set.add(glowQuad(1.2, 6, c, 0.3, { at: [x, 0.02, z], rot: [-Math.PI / 2, 0, 0] })));
  // start line
  set.add(world.quad({ size: [6.4, 0.25], at: [0, 0.015, START_Z], rot: [-Math.PI / 2, 0, 0], material: neon('#ffffff', 0.7) }));
  // finish line (checkered) + arch
  const chk = world.drawnTexture(512, 64, (g, w, h) => drawChecker(g, w, h, 16));
  set.add(world.quad({ size: [6.4, 0.8], at: [0, 0.016, FIN_Z], rot: [-Math.PI / 2, 0, 0], material: world.flat({ map: chk }) }));
  for (const x of [-3.2, 3.2]) { const pl = world.box({ size: [0.32, 3.6, 0.32], at: [x, 1.8, FIN_Z], color: '#2a2440' }); set.add(pl); set.add(world.box({ size: [0.08, 3.4, 0.34], at: [x + (x < 0 ? 0.17 : -0.17), 1.8, FIN_Z], material: neon(MAG, 1.0), shadow: false })); }
  set.add(world.box({ size: [6.8, 0.9, 0.3], at: [0, 3.45, FIN_Z], color: '#1c1830' }));
  const posted = sign(6.2, 0.72, (g, w, h) => { g.fillStyle = '#0c0a18'; g.fillRect(0, 0, w, h); g.fillStyle = YEL; txt(g, 'POSTED', w / 2, h / 2 + 3, h * 0.66, YEL); for (let i = 0; i < 2; i++) { const x = i ? w * 0.9 : w * 0.1; g.fillStyle = '#f4f4f8'; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if ((a + b) % 2) g.fillRect(x - 40 + a * 27, h * 0.15 + b * 27, 27, 27); } }, { px: 120, at: [0, 3.45, FIN_Z + 0.16], glowI: 0.55, order: 1 });
  set.add(posted);
  const keySign = neonText('FAST', { w: 3.4, h: 1.15, color: YEL, at: [0, 4.65, FIN_Z + 0.1], intensity: 1.0 }); set.add(keySign);
  const keyHalo = halo(ORG, 6, 0.4, [0, 4.65, FIN_Z - 0.1]); set.add(keyHalo);
  // tape
  const tapeL = world.box({ size: [3.2, 0.07, 0.03], at: [-1.6, 1.0, FIN_Z], material: neon(RED, 1.0), shadow: false }); tapeL.geometry.translate(1.6, 0, 0); tapeL.position.x = -3.2; set.add(tapeL);
  const tapeR = world.box({ size: [3.2, 0.07, 0.03], at: [1.6, 1.0, FIN_Z], material: neon(RED, 1.0), shadow: false }); tapeR.geometry.translate(-1.6, 0, 0); tapeR.position.x = 3.2; set.add(tapeR);
  // stands + crowd (left)
  for (let k = 0; k < 4; k++) set.add(world.box({ size: [2, 0.5, 26], at: [-5.4 - k * 1.1, 0.25 + k * 0.5, -8], color: ['#241c38', '#2a2140', '#1f1a34', '#2a2140'][k] }));
  const crowdN = 150, crowd = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.17, 0.3, 3, 8), new THREE.MeshToonMaterial({ color: '#ffffff' }), crowdN);
  { const r = mulberry32(17), M = new THREE.Matrix4(), C = new THREE.Color(), pal = ['#ff6a3d', '#3db8ff', '#ffd23a', '#c45cff', '#3cf07a', '#ff4f8b'];
    for (let i = 0; i < crowdN; i++) { const k = i % 4; M.makeTranslation(-5.0 - k * 1.1 + (r() - 0.5) * 0.4, 0.82 + k * 0.5, 4 - Math.floor(i / 4) * 0.68 + (r() - 0.5) * 0.2); crowd.setMatrixAt(i, M); crowd.setColorAt(i, C.set(pal[Math.floor(r() * pal.length)])); } }
  set.add(crowd);
  const flashes = P.embers({ center: [-6.6, 1.8, -8], size: [3.5, 1.2, 24], count: 40, rise: 0.05, life: 0.35, color: '#ffffff', intensity: 2.2, mote: 0.05, seed: 6 }); set.add(flashes);
  // floodlight towers
  const towers = [[-4.6, 4], [4.8, -16], [-4.6, -22]];
  for (const [x, z] of towers) {
    set.add(world.box({ size: [0.25, 7, 0.25], at: [x, 3.5, z], color: '#2a2a3a' }));
    set.add(world.box({ size: [1.4, 0.7, 0.3], at: [x, 7.1, z], material: neon('#fff6dc', 1.2), shadow: false }));
    set.add(halo('#fff2c8', 3.2, 0.35, [x, 7.1, z]));
    const c = P.lightCone({ at: [x, 7, z], dir: [-x * 0.12, -1, 0.05], length: 7.4, radius: 2.6, color: '#fff0c8', opacity: 0.12, intensity: 1 }); set.add(c);
  }
  // elevated rail + bullet train of reels (right)
  set.add(world.box({ size: [0.5, 0.18, 120], at: [4.6, 1.5, -20], color: '#2a2440' }));
  set.add(world.box({ size: [0.08, 0.08, 120], at: [4.6, 1.62, -20], material: neon(CYAN, 0.9), shadow: false }));
  for (let z = 10; z > -60; z -= 6) set.add(world.box({ size: [0.2, 1.5, 0.2], at: [4.6, 0.75, z], color: '#221c34' }));
  const train = new THREE.Group(); set.add(train);
  const reelTex = ['rival', 'me', 'rival', 'me', 'rival', 'me'].map((who, i) => world.drawnTexture(160, 240, (g, w, h) => drawReel(g, w, h, { who, counter: ['1.2M', '88K', '450K', '2M', '10K', '700K'][i] })));
  for (let i = 0; i < 6; i++) {
    const car = new THREE.Group(); car.position.z = i * 2.9; train.add(car);
    car.add(world.box({ size: [1.0, 1.1, 2.7], at: [0, 0.6, 0], color: i ? '#2a2a40' : '#ff3bd0' }));
    if (!i) { const nose = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.2, 4), toon('#ff3bd0')); nose.rotation.set(-Math.PI / 2, 0, Math.PI / 4); nose.position.set(0, 0.6, -1.9); car.add(nose); }
    for (const s of [-1, 1]) car.add(world.quad({ size: [1.4, 0.85], at: [s * 0.51, 0.65, 0], rot: [0, s * Math.PI / 2, 0], material: world.glow({ map: reelTex[i], color: '#ffffff', intensity: 0.8 }) }));
  }
  train.position.set(4.6, 1.6, 40);
  const trainLines = P.speedLines({ center: [3.6, 2.2, -4], size: [2.5, 2, 30], count: 50, speed: 40, color: '#bfefff', intensity: 0.8 }); set.add(trainLines);
  // giant phone billboard (rival reel goes viral)
  const BB = new THREE.Group(); BB.position.set(4.2, 3.6, -14); BB.rotation.y = -0.38; set.add(BB);
  BB.add(world.box({ size: [2.4, 4.3, 0.2], at: [0, 0, -0.1], color: '#111118' }));
  BB.add(neonFrame(2.3, 4.2, { color: ORG, intensity: 0.9 }));
  const cnts = ['0', '1K', '25K', '310K', '1.2M', '5M'];
  const bbScr = cnts.map((c) => { const q = sign(2.1, 3.95, (g, w, h) => drawReel(g, w, h, { who: 'rival', counter: c + ' views' }), { px: 140, at: [0, 0, 0.02], glowI: 0.7, order: 1 }); q.visible = false; BB.add(q); return q; });
  BB.add(world.box({ size: [0.3, 3.6, 0.3], at: [0, -3.6, -0.2], color: '#1c1830' }));
  const viralPill = pill(1.6, 0.42, 'VIRAL', { at: [0, 2.5, 0.2], bg: RED, fg: '#ffffff', rim: '#ffd0d0' }); BB.add(viralPill);
  const fw = [[2.5, 8, -16, MAG, 0], [6.5, 9, -18, YEL, 0.18], [4.2, 10, -20, CYAN, 0.32], [0.5, 9.5, -22, ORG, 0.5]];
  fw.forEach(([x, y, z, c, d], i) => set.add(fx.burst({ at: [x, y, z], t0: T.viral + d, count: 90, speed: 3.6, gravity: 1.5, life: 1.3, color: c, mote: 0.09, intensity: 2.8, dir: [0, 1, 0], cone: 3, seed: 80 + i })));
  // court corner (left of start): judge bench + gavel
  const CRT = new THREE.Group(); CRT.position.set(-3.9, 0, 6.2); CRT.rotation.y = Math.PI / 2.6; set.add(CRT);
  CRT.add(world.box({ size: [2.2, 1.2, 0.8], at: [0, 0.6, 0], color: '#5a3220' }));
  CRT.add(world.box({ size: [2.3, 0.1, 0.9], at: [0, 1.24, 0], color: '#6e4028' }));
  CRT.add(sign(1.6, 0.36, (g, w, h) => { g.fillStyle = '#2a160c'; g.fillRect(0, 0, w, h); txt(g, 'ADAALAT', w / 2, h / 2 + 2, h * 0.6, '#f0c878'); }, { px: 200, at: [0, 0.75, 0.41], order: 1 }));
  set.add(world.box({ size: [0.36, 0.1, 0.36], at: [-3.6, 1.34, 6.0], color: '#3a2014' }));
  const gavel = new THREE.Group(); gavel.position.set(-3.95, 1.42, 6.05); set.add(gavel);
  const gArm = new THREE.Group(); gavel.add(gArm);
  gArm.add(world.box({ size: [0.05, 0.05, 0.6], at: [0, 0, 0.3], color: '#7a4a2a', shadow: false }));
  const gHead = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.32, 14), toon('#5a3220')); gHead.rotation.x = 0; gHead.rotation.z = Math.PI / 2; gHead.position.set(0, 0, 0.62); gArm.add(gHead);
  const choriS = sign(1.6, 0.6, (g, w, h) => drawStamp(g, w, h, 'CHORI?', YEL), { px: 220, at: [-3.0, 2.25, 5.3], rot: [0, 0.75, 0.06], order: 4 }); set.add(choriS);
  const nahiS = sign(1.4, 0.6, (g, w, h) => drawStamp(g, w, h, 'NAHI', RED), { px: 220, at: [-2.9, 1.75, 5.4], rot: [0, 0.75, -0.12], order: 5 }); set.add(nahiS);
  set.add(fx.burst({ at: [-3.6, 1.4, 6.0], t0: T.nahi, count: 40, speed: 2.2, gravity: 5, life: 0.6, color: '#ffe0a0', mote: 0.04, intensity: 2.2, dir: [0, 1, 0], cone: 1.2, seed: 12 }));
  // hook: bulb above creator's head (start line), sparks
  const headBulb = bulb({ r: 0.2, I: 1.7 }); headBulb.position.set(0, 2.0, START_Z); set.add(headBulb);
  const headHalo = halo('#ffe680', 1.8, 0.6, [0, 2.25, START_Z]); set.add(headHalo);
  set.add(fx.burst({ at: [0, 2.25, START_Z], t0: T.idea, count: 60, speed: 2.4, gravity: 1.5, life: 0.8, color: '#fff0a0', mote: 0.04, intensity: 2.6, dir: [0, 1, 0], cone: 2.5, seed: 3 }));
  const recPill = pill(0.7, 0.24, '● REC', { at: [0.75, 2.05, START_Z + 0.3], bg: '#2a0a10', fg: RED, rim: RED }); set.add(recPill);
  const shootPill = pill(1.2, 0.32, 'SHOOT ✓', { at: [0.9, 2.15, START_Z + 0.4], bg: GRN, fg: INKC, rim: '#d0ffe0' }); set.add(shootPill);
  const clap = new THREE.Group(); clap.position.set(-0.55, 1.65, START_Z + 0.45); set.add(clap);
  clap.add(sign(0.55, 0.42, (g, w, h) => { g.fillStyle = '#18181e'; g.fillRect(0, 0, w, h); txt(g, 'TAKE 1', w / 2, h * 0.6, h * 0.22, '#ffffff'); }, { px: 200, order: 2 }));
  const clapTop = new THREE.Group(); clapTop.position.set(-0.27, 0.23, 0.01); clap.add(clapTop);
  clapTop.add(sign(0.55, 0.1, (g, w, h) => { for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#f4f4f8' : '#18181e'; g.fillRect(i * w / 6, 0, w / 6, h); } }, { px: 200, at: [0.275, 0.05, 0], order: 3 }));
  // pehle pill / 1ST trophy at finish
  const firstPill = pill(1.0, 0.4, '1ST', { at: [-0.9, 2.5, FIN_Z + 0.4], bg: YEL, fg: INKC }); set.add(firstPill);
  const trophy = new THREE.Group(); trophy.position.set(1.1, 2.3, FIN_Z + 0.6); set.add(trophy);
  { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.12, 0.45, 18, 1, true), neon('#ffcf40', 1.0)); cup.position.y = 0.3; trophy.add(cup); trophy.add(world.box({ size: [0.1, 0.25, 0.1], at: [0, 0, 0], material: neon('#ffcf40', 0.9) })); trophy.add(world.box({ size: [0.36, 0.08, 0.36], at: [0, -0.15, 0], color: '#3a2a14' })); }
  // checkered flag (waving)
  const flag = new THREE.Group(); flag.position.set(3.4, 0, FIN_Z + 0.4); set.add(flag);
  flag.add(world.box({ size: [0.05, 2.6, 0.05], at: [0, 1.3, 0], color: '#c8ccd8' }));
  const flagCloth = sign(0.9, 0.6, (g, w, h) => drawChecker(g, w, h, 6), { px: 160, at: [-0.47, 2.25, 0], order: 1 }); flag.add(flagCloth);
  // pehle / internet bubbles
  const waitPill = pill(1.3, 0.36, 'WAIT...?', { at: [0.9, 2.3, 3.6], bg: INKC, fg: '#ffffff', rim: '#9fd8ff' }); set.add(waitPill);
  const nahi2 = sign(1.2, 0.5, (g, w, h) => drawStamp(g, w, h, 'NAHI', RED), { px: 220, at: [1.6, 2.6, 2.6], rot: [0, -0.3, 0.1], order: 5 }); set.add(nahi2);
  // pool of minis (lineup / race / copycat wave)
  const MIN = ['#ff6a3d', '#3db8ff', '#c45cff', '#3cf07a', '#ff4f8b', '#ffd23a', '#6ad0ff', '#ff9a3d'].map((c, i) => { const m = mini(c, ['#20161a', '#3a2418', '#2a1a10'][i % 3]); set.add(m); return m; });
  // snail car (PERFECT) vs rocket (TEZ)
  const snail = new THREE.Group(); set.add(snail);
  snail.add(world.box({ size: [0.7, 0.22, 1.3], at: [0, 0.22, 0], color: '#7a8094' }));
  { const shell = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), toon('#8f96aa')); shell.position.set(0, 0.32, 0.15); snail.add(shell);
    for (let i = 0; i < 3; i++) { const t2 = new THREE.Mesh(new THREE.TorusGeometry(0.44 - i * 0.13, 0.03, 6, 24), neon('#9fe0ff', 0.35)); t2.rotation.y = Math.PI / 2; t2.position.set(0.0, 0.42 + i * 0.05, 0.15); snail.add(t2); }
    for (const s of [-1, 1]) { snail.add(world.box({ size: [0.04, 0.4, 0.04], at: [s * 0.12, 0.5, -0.65], color: '#c8ccd8' })); const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), toon('#ffffff')); e.position.set(s * 0.12, 0.72, -0.65); snail.add(e); }
    for (const [x, z] of [[0.36, 0.45], [-0.36, 0.45], [0.36, -0.45], [-0.36, -0.45]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 14), toon('#202028')); w.rotation.z = Math.PI / 2; w.position.set(x, 0.13, z); snail.add(w); }
    ink(snail, 0.018); }
  const shine = P.embers({ center: [0, 0.8, 0], size: [0.9, 0.4, 1.2], count: 14, rise: 0.3, life: 0.9, color: '#ffffff', intensity: 1.4, mote: 0.03, seed: 33 }); snail.add(shine.object); set.add({ object: new THREE.Group(), update: shine.update });
  const perfectPill = pill(1.35, 0.36, 'PERFECT', { at: [0, 1.3, 0], bg: '#2a2a3a', fg: '#ffffff', rim: '#cfd8ff' }); snail.add(perfectPill);
  const perfX = sign(1.0, 1.0, (g, w, h) => drawX(g, w, h), { px: 200, at: [0, 1.3, 0.05], order: 6 }); snail.add(perfX);
  const rocket = new THREE.Group(); set.add(rocket);
  { const body = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 1.5, 16), toon('#ff5a2a')); body.rotation.x = Math.PI / 2; body.position.y = 0.45; rocket.add(body);
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.55, 16), toon('#f4f0ff')); nose.rotation.x = -Math.PI / 2; nose.position.set(0, 0.45, -1.02); rocket.add(nose);
    for (const a of [0, 2.1, 4.2]) { const fin = world.box({ size: [0.04, 0.4, 0.4], at: [Math.sin(a) * 0.3, 0.45 + Math.cos(a) * 0.3, 0.6], rot: [0, 0, -a], color: '#2a2440' }); rocket.add(fin); }
    for (const [x, z] of [[0.3, 0.4], [-0.3, 0.4], [0.3, -0.4], [-0.3, -0.4]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.08, 12), toon('#202028')); w.rotation.z = Math.PI / 2; w.position.set(x * 1.1, 0.12, z); rocket.add(w); }
    rocket.add(world.box({ size: [0.5, 0.08, 0.06], at: [0, 0.75, 0.2], color: '#3a3a4a' })); ink(rocket, 0.018); }
  const flame = glowQuad(0.5, 1.6, ORG, 1.6, { at: [0, 0.45, 1.5], rot: [-Math.PI / 2, 0, 0] }); rocket.add(flame);
  const flameCore = glowQuad(0.25, 0.9, '#fff0a0', 1.6, { at: [0, 0.46, 1.15], rot: [-Math.PI / 2, 0, 0] }); rocket.add(flameCore);
  const tezPill = pill(0.9, 0.36, 'TEZ !', { at: [0, 1.35, 0], bg: ORG, fg: '#ffffff', rim: '#ffe0c0' }); rocket.add(tezPill);
  const rocketLines = P.speedLines({ center: [1.2, 1.2, -6], size: [3, 2, 24], count: 40, speed: 36, color: '#ffd8a0', intensity: 0.8 }); set.add(rocketLines);
  // kart (finish run)
  const K = kart(CYAN); set.add(K);
  const hookCone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.5, 14), neon('#ffcf40', 0.9)); hookCone.rotation.z = -Math.PI / 2; hookCone.position.set(1.0, 0.3, 0); K.add(hookCone);
  const kartLines = P.speedLines({ center: [0, 1.0, 0], size: [5, 2, 26], count: 40, speed: 34, color: '#bfefff', intensity: 0.8 }); set.add(kartLines);
  set.add(P.confetti({ at: [0, 3.2, FIN_Z + 0.5], t0: 37.9, count: 160, speed: 4.5, gravity: 3, life: 1.8, colors: [YEL, CYAN, MAG, '#ffffff', ORG], seed: 51 }));
  set.add(fx.burst({ at: [0, 1.0, FIN_Z + 0.3], t0: 10.45, count: 50, speed: 2.8, gravity: 4, life: 0.8, color: '#ffb0a0', mote: 0.04, intensity: 2.4, dir: [0, 0.4, 1], cone: 1.4, seed: 14 }));
  set.add(fx.burst({ at: [0.9, 1.0, FIN_Z + 0.3], t0: 42.45, count: 70, speed: 3.6, gravity: 3, life: 0.9, color: '#ffd8a0', mote: 0.05, intensity: 2.6, dir: [0, 0.3, -1], cone: 1.4, seed: 15 }));
  // CTA
  const saveIcon = sign(0.9, 1.15, drawSave, { px: 200, at: [0, 2.3, FIN_Z + 0.6], glowI: 0.6, order: 5 }); set.add(saveIcon);
  set.add(fx.burst({ at: [0, 4.6, FIN_Z + 0.4], t0: T.key, count: 90, speed: 3.2, gravity: 3.5, life: 1.1, color: '#ffe6a0', mote: 0.05, intensity: 2.8, dir: [0, 0.2, 1], cone: 1.4, seed: 41 }));
  set.add(P.confetti({ at: [0, 5.2, FIN_Z + 0.6], t0: T.key + 0.08, count: 170, speed: 4, gravity: 2.5, life: 1.6, colors: [YEL, ORG, CYAN, '#ffffff', MAG], seed: 9 }));
  set.add(fx.dust({ center: [0, 2.2, -4], size: [8, 3, 20], count: 60, color: '#ffe8c8', mote: 0.02, intensity: 0.8 }));
  // lights
  set.add(world.ambient({ sky: '#8f86d8', ground: '#1a1030', intensity: 0.55 }));
  set.add(world.spot({ from: [-4.6, 7, 4], to: [0, 0, 0], color: '#fff2d8', intensity: 1.0, angle: 45, penumbra: 0.6, mapSize: 1024 }));
  set.add(world.spot({ from: [4.8, 7, -16], to: [0, 0, -9], color: '#ffe8c8', intensity: 0.9, angle: 45, penumbra: 0.6, mapSize: 512 }));
  const magPt = new THREE.PointLight(MAG, 4, 10, 1.6); magPt.position.set(-2.6, 2.5, FIN_Z + 1); set.add(magPt);
  const cyPt = new THREE.PointLight(CYAN, 4, 10, 1.6); cyPt.position.set(2.6, 2.5, FIN_Z + 1); set.add(cyPt);

  const lanes = [-2.4, -1.6, -0.8, 0.8, 1.6, 2.4, -2.0, 2.0];
  set.onUpdate((t) => {
    // hook bulb above head (0 -> 4.6), then later
    const hb = t < 1.7 ? pop(t, T.idea - 0.05, 0.3, 3) : 0; setS(headBulb, hb); headHalo.visible = hb > 0.05; headHalo.scale.setScalar(1.4 + Math.sin(t * 9) * 0.25 + (t > T.idea ? 1.2 * Math.exp(-(t - T.idea) * 5) : 0));
    headBulb.position.y = 2.0 + bob(t, 0.04, 0.9); headBulb.rotation.z = Math.sin(t * 3) * 0.12;
    setS(recPill, t > 1.7 && t < 3.0 ? pop(t, T.shoot, 0.25) : 0); recPill.visible = recPill.visible && flicker(t, 4, 3, 0.7) === 1;
    // clapper + SHOOT ✓ (agli baar)
    clap.visible = t > 26.1 && t < 28.6; clapTop.rotation.z = t < T.khatam ? 0.55 : 0.55 * (1 - E.outCubic(seg(t, T.khatam, T.khatam + 0.08)));
    setS(shootPill, t > 26.1 && t < 28.6 ? pop(t, T.khatam + 0.05, 0.3) : 0);
    // court
    setS(choriS, t > 7.8 && t < 9.7 ? pop(t, T.chori, 0.3, 3) : 0);
    gArm.rotation.x = t < T.nahi - 0.25 ? -0.9 : t < T.nahi ? -0.9 - 0.4 * seg(t, T.nahi - 0.25, T.nahi - 0.1) + (seg(t, T.nahi - 0.1, T.nahi)) * 1.3 : 0.4 - 0.4 * E.outCubic(seg(t, T.nahi, T.nahi + 0.5));
    nahiS.visible = t > T.nahi && t < 9.7; if (nahiS.visible) { const u = seg(t, T.nahi, T.nahi + 0.16); nahiS.scale.setScalar(1 + 1.2 * (1 - E.outCubic(u))); }
    // billboard (viral)
    const vi = t < T.reel ? 0 : t < T.viral ? 1 + Math.floor(seg(t, T.reel, T.viral) * 2.99) : 4 + (t > T.tha ? 1 : 0);
    bbScr.forEach((q, i) => { q.visible = i === Math.min(5, vi); });
    setS(viralPill, t > T.viral ? pop(t, T.viral, 0.25, 3) * (1 + 0.06 * Math.sin(t * 14)) : 0);
    // tape
    const tb = tapeBroken(t);
    const tbT = t < 37.0 ? 10.45 : 37.95; const tu = tb ? E.outCubic(seg(t, tbT, tbT + 0.5)) : 0;
    tapeL.rotation.z = -tu * 1.2; tapeR.rotation.z = tu * 1.2; tapeL.position.y = tapeR.position.y = 1.0;
    // POSTED flash on finishes
    const pf = [10.45, 24.96, 37.95, 42.45].reduce((s, h) => (t >= h ? s + Math.exp(-(t - h) * 3) : s), 0);
    posted.material.color.setScalar(0.85 + 0.9 * Math.min(1, pf));
    setS(firstPill, (t > T.post && t < 12.2) ? pop(t, T.post, 0.3, 3) : (t > T.pahunchta && t < 26.2) ? pop(t, T.pahunchta, 0.3, 3) : 0);
    setS(trophy, t > 23.2 && t < 26.2 ? pop(t, T.jeetta, 0.4) : 0); trophy.rotation.y = t * 1.2;
    flag.visible = (t > 23.2 && t < 26.2) || (t > 37.2 && t < 39.9) || (t > 39.8 && t < 45.5);
    flagCloth.rotation.y = Math.sin(t * 9) * 0.35; flag.rotation.z = Math.sin(t * 4.5) * 0.25;
    // internet train
    train.visible = t > 18.5 && t < 21.1; train.position.z = 40 - (t - 18.55) * 42; trainLines.object.visible = train.visible && t > T.internet - 0.1;
    setS(waitPill, t > T.wait - 0.15 && t < 21.1 ? pop(t, T.wait - 0.15, 0.25) : 0);
    nahi2.visible = t > T.nahi2 && t < 21.1; if (nahi2.visible) nahi2.scale.setScalar(1 + 1.2 * (1 - E.outCubic(seg(t, T.nahi2, T.nahi2 + 0.16))));
    // minis
    MIN.forEach((m, i) => {
      let vis = false, x = 0, z = 0, y = 0, face = Math.PI, b = 0, run = false;
      if (t > 21.0 && t < 23.3) { vis = true; x = [-1.45, 1.45, -1.0, -0.33, 0.33, 1.0, -0.6, 0.6][i]; z = START_Z + (i < 2 ? 0.2 : i < 6 ? -1.0 : -1.9); face = 0; b = pop(t, T.idea3 + i * 0.17, 0.25, 3); }
      else if (t > 23.3 && t < 26.2 && i < 4) { vis = true; run = true; x = lanes[i]; const sp = [5.2, 4.6, 4.2, 3.9][i]; z = -2 - (t - 23.3) * sp; b = 1; }
      else if (t > 37.85 && t < 39.9) { vis = true; run = true; x = lanes[i] * 0.9; z = 7 - (t - 37.85 - i * 0.12) * 6.4; b = 1; }
      m.visible = vis; if (!vis) return;
      const ph = t * 9 + i; y = run ? Math.abs(Math.sin(ph)) * 0.12 : bob(t, 0.02, 0.8, i * 0.2);
      m.position.set(x, y, z); m.rotation.set(run ? -0.18 : 0, face, run ? Math.sin(ph) * 0.06 : 0);
      setS(m.userData.bulb, b); m.userData.bulb.position.y = 1.42 + bob(t, 0.03, 1, i * 0.3);
      m.children.forEach((c) => { if (c.name === 'legL') c.rotation.x = run ? Math.sin(ph) * 0.7 : 0; if (c.name === 'legR') c.rotation.x = run ? -Math.sin(ph) * 0.7 : 0; });
    });
    // snail vs rocket
    const racing = t > 39.7 && t < 45.6;
    snail.visible = racing; snail.position.set(-1.0, 0, 2.6 - Math.max(0, t - T.race) * 0.08); snail.rotation.y = 0;
    setS(perfectPill, racing && t > 40.0 ? pop(t, 40.0, 0.3) : 0); 
    setS(perfX, t > T.nahi3 && t < 45.6 ? pop(t, T.nahi3, 0.2, 3) : 0); 
    rocket.visible = racing;
    const rz = t < T.tez ? 2.6 : 2.6 - (Math.exp((t - T.tez) * 3.2) - 1) * 4.5;
    rocket.position.set(1.0 + (t < T.tez && t > T.race ? Math.sin(t * 50) * 0.02 : 0), 0, Math.max(rz, -60)); rocket.rotation.y = 0;
    const fl = t > T.race ? (t > T.tez ? 1.4 : 0.5 + 0.2 * Math.sin(t * 40)) : 0; flame.visible = flameCore.visible = fl > 0; flame.scale.set(1, fl, 1); flameCore.scale.set(1, fl, 1);
    setS(tezPill, racing && t > 40.0 ? pop(t, 40.1, 0.3) : 0); 
    rocketLines.object.visible = t > T.tez && t < 43.4;
    // kart finish run
    K.visible = t > 37.2 && t < 39.9; K.position.set(0.0, 0, kartZ(t)); K.rotation.y = Math.PI / 2; K.userData.wheels.forEach((w) => { w.rotation.y = t * 30; });
    kartLines.object.visible = K.visible; kartLines.object.position.z = kartZ(t) + 4;
    // CTA
    setS(saveIcon, t > T.save - 0.05 && t < T.comment + 0.3 ? E.outBack(seg(t, T.save - 0.05, T.save + 0.3), 2.5) * popOut(t, T.comment + 0.1) : 0); saveIcon.position.y = 2.4 + bob(t, 0.04, 0.7);
    keySign.visible = t > T.key && ignite(t, T.key, 0.22, 9) > 0; keySign.scale.setScalar(t > T.key ? 0.7 + 0.3 * E.outBack(seg(t, T.key, T.key + 0.3), 3) : 1);
    keyHalo.visible = keySign.visible; keyHalo.scale.setScalar(5 + Math.sin(t * 6) * 0.5);
    magPt.intensity = 3 + 2 * Math.sin(t * 3); cyPt.intensity = 3 + 2 * Math.cos(t * 3);
  });
  return set;
}

// ================================================================ SET: editing swamp (stuck for three days)
function swamp() {
  const set = new Set3D({
    background: '#0a0716', fog: { color: '#1a1030', density: 0.06 },
    grade: { vignette: 0.45, vignetteColor: '#05020c', saturation: 1.05, contrast: 1.05 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#e8e0ff',
  });
  const mudTex = world.drawnTexture(512, 512, (g, w, h) => { g.fillStyle = '#1c1a24'; g.fillRect(0, 0, w, h); const r = mulberry32(5); for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,40,90,0.5)' : 'rgba(30,70,60,0.45)'; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 60, 8 + r() * 20, r() * 3, 0, 7); g.fill(); } }, { repeat: [6, 6] });
  set.add(world.quad({ size: [60, 60], at: [0, 0, -10], rot: [-Math.PI / 2, 0, 0], material: toon('#2a2438', { map: mudTex }) }));
  // tangled timeline strips (vines)
  const r = mulberry32(19);
  const stripTex = world.drawnTexture(512, 64, (g, w, h) => { g.fillStyle = '#16121e'; g.fillRect(0, 0, w, h); for (let x = 4; x < w;) { const bw = 20 + r() * 50; g.fillStyle = r() < 0.3 ? '#c9a21a' : r() < 0.5 ? '#c42838' : '#5b3fd6'; g.fillRect(x, 8, bw - 4, h - 16); x += bw; } }, { repeat: [3, 1] });
  for (let i = 0; i < 16; i++) {
    const a = Math.PI * 1.05 + (i / 16) * Math.PI * 0.9 + r() * 0.2, d = 2.4 + r() * 3.5;
    const q = world.quad({ size: [3 + r() * 3, 0.32], at: [Math.cos(a) * d, 0.4 + r() * 2.6, Math.sin(a) * d - 1.5], rot: [r() * 0.6, -a + Math.PI / 2, (r() - 0.5) * 1.4], material: world.glow({ map: stripTex, color: '#ffffff', intensity: 0.55 }) });
    q.material.side = THREE.DoubleSide; set.add(q);
  }
  // mud ring around the creator
  const ringMud = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.12, 8, 24), toon('#3a2c48')); ringMud.rotation.x = Math.PI / 2; ringMud.position.y = 0.05; set.add(ringMud);
  const bubbles = P.embers({ center: [0, 0.05, 0], size: [1.4, 0.05, 1.4], count: 22, rise: 0.25, life: 1.4, color: '#9a7cff', intensity: 1.6, mote: 0.06, seed: 2 }); set.add(bubbles);
  // calendar DIN 1-2-3
  const CAL = new THREE.Group(); CAL.position.set(0, 3.0, -2.6); set.add(CAL);
  CAL.add(world.box({ size: [2.1, 2.2, 0.1], at: [0, 0, -0.06], color: '#e8e0d0' }));
  CAL.add(world.box({ size: [2.1, 0.45, 0.14], at: [0, 0.95, -0.02], color: RED }));
  const pages = ['DIN 1', 'DIN 2', 'DIN 3'].map((s) => { const q = sign(1.9, 1.6, (g, w, h) => { g.fillStyle = '#f4f0e6'; g.fillRect(0, 0, w, h); txt(g, s.split(' ')[1], w / 2, h * 0.5, h * 0.62, INKC); txt(g, 'DIN', w / 2, h * 0.88, h * 0.13, '#8a7a6a'); }, { px: 160, at: [0, -0.2, 0.01], order: 2 }); q.geometry.translate(0, -0.8, 0); q.position.y = 0.6; CAL.add(q); return q; });
  set.add(halo('#ffffff', 3, 0.15, [0, 3.0, -2.7]));
  const din3 = pill(1.3, 0.38, '3 DIN', { at: [-0.75, 2.45, -0.6], bg: RED, fg: '#ffffff' }); set.add(din3);
  const atkiS = sign(1.5, 0.55, (g, w, h) => drawStamp(g, w, h, 'ATKI', '#ff5a6a'), { px: 220, at: [1.0, 2.25, -0.4], rot: [0, -0.2, -0.1], order: 5 }); set.add(atkiS);
  const editPill = pill(1.5, 0.36, 'EDITING...', { at: [0.9, 2.75, -1.0], bg: VIO, fg: '#ffffff' }); set.add(editPill);
  // obstacles: CUT scissors, TRIM bar, CAPTIONS stack, PHIR SE loop
  const scis = new THREE.Group(); scis.position.set(-1.25, 2.45, -0.3); set.add(scis);
  const blades = [0, 1].map((k) => { const b = new THREE.Group(); scis.add(b); b.add(world.box({ size: [0.9, 0.12, 0.04], at: [0.45, 0, 0], material: toon('#d8dce8'), shadow: false })); const hl = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.04, 6, 16), toon(k ? RED : '#3db8ff')); hl.position.set(-0.15, 0, 0); b.add(hl); return b; });
  const cutPill = pill(0.8, 0.3, 'CUT', { at: [-0.9, 2.95, -0.3], bg: '#3db8ff', fg: INKC }); set.add(cutPill);
  const trimBar = new THREE.Group(); trimBar.position.set(0.95, 2.45, -0.3); set.add(trimBar);
  trimBar.add(world.box({ size: [1.3, 0.25, 0.08], at: [0, 0, 0], material: neon('#c9a21a', 0.6), shadow: false }));
  for (const s of [-1, 1]) trimBar.add(world.box({ size: [0.08, 0.45, 0.1], at: [s * 0.65, 0, 0.02], color: '#f4f4f8', shadow: false }));
  const trimPill = pill(0.85, 0.3, 'TRIM', { at: [0.95, 2.95, -0.3], bg: '#c9a21a', fg: INKC }); set.add(trimPill);
  const capPills = ['aaj ka', 'idea', 'yeh hai'].map((s, i) => { const q = pill(0.9, 0.26, s, { at: [0, 3.55 + i * 0.32, -0.6], bg: ['#ffffff', YEL, CYAN][i], fg: INKC }); set.add(q); return q; });
  const capLabel = pill(1.3, 0.3, 'CAPTIONS', { at: [0, 3.27, -0.55], bg: MAG, fg: '#ffffff' }); set.add(capLabel);
  const loopRing = neonFrame(2.2, 2.2, { color: CYAN, intensity: 0.9, r: 1.05 }); loopRing.rotation.x = -Math.PI / 2; loopRing.position.set(0, 0.08, 0); set.add(loopRing);
  const loopArrow = sign(3.2, 3.2, (g, w, h) => { g.strokeStyle = CYAN; g.lineWidth = 26; g.lineCap = 'round'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.4, 0.2, Math.PI * 1.75); g.stroke(); const a = Math.PI * 1.75, x = w / 2 + Math.cos(a) * w * 0.4, y = h / 2 + Math.sin(a) * w * 0.4; g.fillStyle = CYAN; g.beginPath(); g.moveTo(x + 40, y + 10); g.lineTo(x - 20, y - 46); g.lineTo(x - 30, y + 40); g.closePath(); g.fill(); }, { px: 160, at: [0, 2.2, -1.4], glowI: 0.7, order: 2 }); set.add(loopArrow);
  const phirPill = pill(1.4, 0.38, 'PHIR SE ↺', { at: [0, 2.2, -1.3], bg: INKC, fg: CYAN, rim: CYAN }); set.add(phirPill);
  const dizzy = P.embers({ center: [0, 1.95, 0], size: [0.5, 0.1, 0.5], count: 10, rise: 0.05, life: 0.6, color: '#ffe680', intensity: 2, mote: 0.05, seed: 7 }); set.add(dizzy);
  set.add(fx.burst({ at: [-0.9, 2.45, -0.2], t0: T.cut, count: 30, speed: 2, gravity: 4, life: 0.6, color: '#bfe6ff', mote: 0.04, intensity: 2.2, dir: [0, 1, 0.5], cone: 1.2, seed: 22 }));
  set.add(fx.dust({ center: [0, 1.4, -1], size: [8, 2.5, 6], count: 70, color: '#c8b8ff', mote: 0.02, intensity: 0.8 }));
  // lights
  set.add(world.ambient({ sky: '#7a6ab8', ground: '#1a1428', intensity: 0.55 }));
  set.add(world.spot({ from: [0.5, 5, 2.5], to: [0, 0.5, 0], color: '#cfc0ff', intensity: 0.9, angle: 40, penumbra: 0.7, mapSize: 1024 }));
  const vPt = new THREE.PointLight(VIO, 5, 9, 1.6); vPt.position.set(-2, 2, 1); set.add(vPt);
  const gPt = new THREE.PointLight('#2fd8a0', 3, 9, 1.6); gPt.position.set(2.5, 1.5, -1); set.add(gPt);
  set.onUpdate((t) => {
    // calendar flips
    const flips = [T.teen, T.din, T.baad];
    pages.forEach((q, i) => { const fl = i < 2 ? flips[i + 1] : 99; q.visible = t > (i ? flips[i] - 0.02 : 0) && t < fl + 0.25; if (t > fl) { const u = seg(t, fl, fl + 0.22); q.rotation.x = -u * 2.6; q.position.z = 0.02 + u * 0.4; } else { q.rotation.x = 0; q.position.z = 0.01 + (2 - i) * 0.002; } q.renderOrder = 2 + (2 - i); });
    CAL.visible = t < 4.8; CAL.position.y = 3.0 + bob(t, 0.03, 0.6); CAL.rotation.z = Math.sin(t * 1.5) * 0.03;
    setS(din3, t > T.teen2 && t < 15.3 ? pop(t, T.teen2, 0.3) : 0);
    setS(editPill, t > T.editing && t < 15.3 ? pop(t, T.editing, 0.3) : 0);
    atkiS.visible = t > T.atki && t < 15.3; if (atkiS.visible) atkiS.scale.setScalar(1 + 1.1 * (1 - E.outCubic(seg(t, T.atki, T.atki + 0.16))));
    // obstacles
    const obs = t > 15.2 && t < 18.5;
    setS(scis, obs ? pop(t, T.cut - 0.05, 0.3) : 0); const sn = t > T.cut ? Math.abs(Math.sin((t - T.cut) * 9)) * 0.5 : 0.3; blades[0].rotation.z = sn; blades[1].rotation.z = -sn;
    setS(cutPill, obs ? pop(t, T.cut, 0.25) : 0);
    setS(trimBar, obs ? pop(t, T.trim - 0.05, 0.3) : 0); trimBar.scale.x *= t > T.trim ? 1 - 0.5 * Math.abs(Math.sin((t - T.trim) * 4)) : 1;
    setS(trimPill, obs ? pop(t, T.trim, 0.25) : 0);
    capPills.forEach((q, i) => setS(q, obs && t < T.phir - 0.1 ? pop(t, T.captions + i * 0.12, 0.25, 3) : 0));
    setS(capLabel, obs && t < T.phir - 0.1 ? pop(t, T.captions, 0.25) : 0);
    const lp = t > T.phir - 0.1 && t < 18.6; setS(loopArrow, lp ? pop(t, T.phir - 0.1, 0.3) : 0); loopArrow.rotation.z = -t * 5; setS(phirPill, lp ? pop(t, T.se, 0.25, 3) : 0);
    loopRing.visible = t > T.phir - 0.1 && t < 18.6; dizzy.object.visible = t > T.se && t < 18.6;
    ringMud.visible = t < 17.4; bubbles.object.visible = ringMud.visible;
    vPt.intensity = 4 + 1.5 * Math.sin(t * 2);
  });
  return set;
}

// ================================================================ SET: ShifuCut pit stop
function pit() {
  const set = new Set3D({
    background: '#050b16', fog: { color: '#081428', density: 0.03 },
    grade: { vignette: 0.36, vignetteColor: '#02050c', saturation: 1.12, contrast: 1.05 },
    bloom: { strength: 0.8, radius: 0.5, threshold: 1.0 }, charTint: '#f2f6ff',
  });
  const grid = new THREE.GridHelper(120, 120, new THREE.Color(CYAN).multiplyScalar(0.9), new THREE.Color('#123a5a')); set.add(grid);
  set.add(world.quad({ size: [60, 60], at: [0, -0.01, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#0c1424') }));
  // pit box marking
  set.add(world.quad({ size: [4.6, 2.6], at: [0, 0.005, 0], rot: [-Math.PI / 2, 0, 0], material: neon('#6a5a20', 0.08) }));
  for (const z of [-1.3, 1.3]) set.add(world.quad({ size: [4.6, 0.08], at: [0, 0.008, z], rot: [-Math.PI / 2, 0, 0], material: neon(YEL, 0.8) }));
  // garage back wall
  set.add(world.box({ size: [9, 4.4, 0.3], at: [0, 2.2, -3.2], color: '#101a2c' }));
  set.add(neonFrame(8.4, 3.8, { color: VIO, intensity: 0.8, at: [0, 2.3, -3.02] }));
  const logo = neonText('ShifuCut PIT', { w: 3.6, h: 0.7, color: CYAN, at: [0, 3.55, -3.0], intensity: 1.1 }); set.add(logo);
  for (const x of [-3.5, 3.5]) set.add(P.lightCone({ at: [x * 0.6, 4.4, -1.4], dir: [-x * 0.08, -1, 0.3], length: 4.6, radius: 1.5, color: '#bfe6ff', opacity: 0.14, intensity: 1 }));
  // tyre racks
  for (const x of [-3.6, 3.6]) for (let k = 0; k < 3; k++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 16), toon('#15151c')); w.position.set(x, 0.1 + k * 0.17, -2.4); set.add(w); }
  // kart + creator seat
  const K = kart(CYAN); set.add(K);
  const oldLab = ['UMM', 'MATLAB', 'LIKE', 'AAH'];
  const tireLabels = K.userData.wheels.map((w, i) => { const q = pill(0.75, 0.26, oldLab[i], { at: [w.position.x, 0.75, w.position.z * 1.6], bg: '#5a3a08', fg: '#ffd23a', rim: '#ffd23a' }); set.add(q); return q; });
  const oldTires = K.userData.wheels;
  const newTires = oldTires.map((w) => { const n = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.16, 18), toon('#15151c')); n.rotation.x = Math.PI / 2; n.position.copy(w.position); K.add(n); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 20), neon(GRN, 1.0)); rim.position.copy(w.position); rim.position.z += Math.sign(w.position.z) * 0.085; K.add(rim); n.userData.rim = rim; return n; });
  oldTires.forEach((w) => { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.025, 6, 20), neon('#c9a21a', 0.9)); rim.position.copy(w.position); rim.position.z += Math.sign(w.position.z) * 0.085; K.add(rim); w.userData.rim = rim; });
  oldTires.forEach((w, i) => set.add(fx.burst({ at: [w.position.x, 0.3, w.position.z * 1.4], t0: T.kate + i * 0.05, count: 26, speed: 2.4, gravity: 4, life: 0.7, color: '#ffe680', mote: 0.05, intensity: 2.4, dir: [0, 1, Math.sign(w.position.z)], cone: 1, seed: 60 + i })));
  const hookCone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.55, 14), neon('#ffcf40', 1.0)); hookCone.rotation.z = -Math.PI / 2; set.add(hookCone);
  const hookPill = pill(1.1, 0.36, 'HOOK', { at: [1.6, 1.3, 0.2], bg: '#ffcf40', fg: INKC }); set.add(hookPill);
  const bestPill = pill(1.5, 0.34, 'BEST LINE', { at: [-2.8, 2.4, 0.6], bg: INKC, fg: '#ffcf40', rim: '#ffcf40' }); set.add(bestPill);
  set.add(fx.burst({ at: [1.05, 0.35, 0], t0: T.hook, count: 60, speed: 2.8, gravity: 2, life: 0.9, color: '#ffe6a0', mote: 0.05, intensity: 2.8, dir: [1, 0.4, 0.3], cone: 1.2, seed: 21 }));
  const decals = ['CAPTIONS', 'aaj hi post!'].map((s, i) => { const q = pill(i ? 0.9 : 0.85, 0.2, s, { at: [i ? -0.1 : 0.25, 0.32 + i * 0.0, 0.37], bg: i ? '#6a4a00' : '#4a2a9a', fg: '#ffffff', rim: i ? YEL : '#cfc0ff' }); q.scale.x = 1; set.add(q); return q; });
  // film reel canister (footage)
  const reel = new THREE.Group(); set.add(reel);
  { const disk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 24), toon('#c8ccd8')); disk.rotation.x = Math.PI / 2; reel.add(disk); for (let i = 0; i < 5; i++) { const h = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 10), toon('#2a2a3a')); h.rotation.x = Math.PI / 2; h.position.set(Math.cos(i * 1.256) * 0.24, Math.sin(i * 1.256) * 0.24, 0); reel.add(h); } ink(reel, 0.02); }
  const footPill = pill(1.2, 0.3, 'FOOTAGE', { at: [0, 0.62, 0], bg: RED, fg: '#ffffff' }); reel.add(footPill);
  set.add(fx.burst({ at: [0, 0.8, 0], t0: T.shifu + 0.1, count: 60, speed: 3, gravity: 2, life: 0.9, color: '#bfe6ff', mote: 0.05, intensity: 2.6, dir: [0, 1, 0.4], cone: 1.4, seed: 4 }));
  // stopwatch (shoot se post tak, bees minute)
  const SW = new THREE.Group(); SW.position.set(0, 2.3, -1.6); set.add(SW);
  SW.add(sign(2.0, 2.0, (g, w, h) => { g.fillStyle = '#0a1220'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = CYAN; g.stroke(); g.strokeStyle = '#bfe6ff'; for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r1 = w * (i % 5 ? 0.4 : 0.36); g.lineWidth = i % 5 ? 3 : 8; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * r1, h / 2 + Math.sin(a) * r1); g.lineTo(w / 2 + Math.cos(a) * w * 0.43, h / 2 + Math.sin(a) * w * 0.43); g.stroke(); } }, { px: 200, glowI: 0.45, order: 1 }));
  SW.add(world.box({ size: [0.25, 0.3, 0.1], at: [0, 1.12, 0], color: '#bfe6ff' }));
  const swHand = new THREE.Group(); swHand.position.z = 0.03; SW.add(swHand); swHand.add(world.box({ size: [0.05, 0.78, 0.02], at: [0, 0.36, 0], material: neon(ORG, 1.2), shadow: false }));
  const swRead = []; for (let m = 0; m <= 20; m++) { const q = sign(1.0, 0.36, (g, w, h) => { g.fillStyle = '#05080e'; rr(g, 0, 0, w, h, 20); g.fill(); txt(g, `${String(m).padStart(2, '0')}:00`, w / 2, h * 0.55, h * 0.7, m === 20 ? GRN : '#ffffff'); }, { px: 220, at: [0, -0.42, 0.04], glowI: 0.6, order: 3 }); q.visible = false; SW.add(q); swRead.push(q); }
  const swHalo = halo(CYAN, 3, 0.25, [0, 2.3, -1.7]); set.add(swHalo);
  const shootPostPill = pill(2.2, 0.34, 'SHOOT → POST', { at: [0, 3.65, -1.5], bg: INKC, fg: '#ffffff', rim: CYAN }); set.add(shootPostPill);
  set.add(fx.burst({ at: [0, 2.2, -1.2], t0: T.minute, count: 70, speed: 3, gravity: 2, life: 0.9, color: '#c8ffe0', mote: 0.05, intensity: 2.6, dir: [0, 0.4, 1], cone: 1.3, seed: 31 }));
  const launchLines = P.speedLines({ center: [3, 1.0, 0], size: [16, 2.5, 4], count: 40, speed: 30, color: '#bfefff', intensity: 0.8 }); launchLines.object.rotation.y = Math.PI / 2; set.add(launchLines);
  set.add(fx.dust({ center: [0, 1.6, 0], size: [8, 3, 6], count: 50, color: '#cfe6ff', mote: 0.02, intensity: 0.8 }));
  // lights
  set.add(world.ambient({ sky: '#9fb8e8', ground: '#0c1428', intensity: 0.6 }));
  set.add(world.spot({ from: [0.5, 5.5, 3], to: [0, 0.3, 0], color: '#e8f4ff', intensity: 1.0, angle: 38, penumbra: 0.6, mapSize: 1024 }));
  const cPt = new THREE.PointLight(CYAN, 3.5, 9, 1.6); cPt.position.set(-2.5, 2, 1.5); set.add(cPt);
  const oPt = new THREE.PointLight(ORG, 2.5, 9, 1.6); oPt.position.set(2.5, 1.5, 1.5); set.add(oPt);
  set.onUpdate((t) => {
    grid.position.x = -(t * 0.6) % 1; logo.visible = t < 34.5 || t > 37.0;
    const kx = kartX(t); K.position.set(kx, 0, 0); K.userData.wheels.forEach((w) => { w.rotation.y = t > 36.7 ? t * 30 : 0; });
    // tyres
    oldTires.forEach((w, i) => { const a = t - T.kate - i * 0.05; const off = a > 0; w.visible = w.userData.rim.visible = !off || a < 0.6; if (off) { const s = Math.sign(w.position.z); w.position.z = s * 0.42 + s * a * 2.4; w.position.y = 0.2 + a * 1.2 - a * a * 3; } else { w.position.z = Math.sign(w.position.z) * 0.42; w.position.y = 0.2; } w.userData.rim.position.set(w.position.x, w.position.y, w.position.z + Math.sign(w.position.z) * 0.085); });
    newTires.forEach((n, i) => { const s = t > 31.2 + i * 0.08 ? E.outBack(seg(t, 31.2 + i * 0.08, 31.45 + i * 0.08), 2) : 0; n.visible = n.userData.rim.visible = s > 0.01; n.scale.setScalar(Math.max(0.01, s)); n.userData.rim.scale.setScalar(Math.max(0.01, s)); });
    tireLabels.forEach((q, i) => { const on = t > 30.3 && t < T.kate + 0.5; setS(q, on ? pop(t, T.fillers + i * 0.06, 0.25) * popOut(t, T.kate + 0.15 + i * 0.05) : 0); q.position.x = oldTires[i].position.x + kx; });
    // hook nose cone
    const hu = E.inOutCubic(seg(t, T.best, T.hook)); hookCone.visible = t > T.best - 0.1; hookCone.position.set(lerp(-2.6, 1.05, hu) + kx, 0.32 + Math.sin(hu * Math.PI) * 1.4 + (1 - hu) * 1.8, lerp(0.6, 0, hu)); hookCone.rotation.y = (1 - hu) * 6;
    setS(bestPill, t > T.best - 0.1 && t < T.hook ? pop(t, T.best - 0.1, 0.25) : 0); bestPill.position.set(hookCone.position.x, hookCone.position.y + 0.45, hookCone.position.z);
    setS(hookPill, t > T.hook + 0.05 && t < 34.6 ? pop(t, T.hook + 0.05, 0.3, 3) : 0); hookPill.position.x = 1.6 + kx;
    // caption decals slap on
    decals.forEach((q, i) => { const t0 = i ? T.lage : T.captions2; const u = t > t0 ? E.outCubic(seg(t, t0, t0 + 0.15)) : 0; q.visible = t > t0; q.scale.setScalar(q.visible ? 1 + 1.6 * (1 - u) : 0.001); q.position.x = (i ? -0.1 : 0.25) + kx; q.position.z = 0.37 + (1 - u) * 0.6; });
    // film reel flies in
    const fu = seg(t, 28.5, T.shifu + 0.1); reel.visible = t > 28.45 && t < T.shifu + 0.12; reel.position.set(lerp(-5, -0.2, E.inOutCubic(fu)), 0.9 + Math.sin(fu * Math.PI) * 1.6, lerp(1.2, 0, fu)); reel.rotation.z = -t * 8; footPill.rotation.z = t * 8;
    // stopwatch
    const sw = t > 34.5 && t < 37.4; SW.visible = sw; swHalo.visible = sw; setS(shootPostPill, sw ? pop(t, T.shoot3, 0.3) : 0);
    const mm = t < T.post2 ? 0 : Math.min(20, Math.floor(20 * seg(t, T.post2, T.minute) + 1e-6)); swRead.forEach((q, i) => { q.visible = sw && i === mm; });
    swHand.rotation.z = -(mm / 20) * Math.PI * 2 * 0.999 - (t < T.post2 ? 0 : 0); const sl = t > T.minute ? 1 + 0.25 * Math.exp(-(t - T.minute) * 6) : 1; swRead[20].scale.setScalar(sl);
    launchLines.object.visible = t > 36.7 && t < 37.4;
    cPt.intensity = 3 + Math.sin(t * 2.4); oPt.intensity = 2.2 + Math.cos(t * 2.4);
  });
  return set;
}

// ---------------------------------------------------------------- gear (worn every frame; see _pro README)
const GEAR = {};
const mkBulb = () => { const b = bulb({ r: 0.14, I: 1.6 }); b.position.y = 0.05; return b; };
// every shot declares which props are visible; worn props otherwise stay attached from other shots
const gear = (on = {}) => (ctx) => {
  P.wear(ctx.cast.me, 'R', GEAR.mb ??= mkBulb()); P.wear(ctx.cast.rival, 'R', GEAR.rb ??= mkBulb());
  if (on.mp) P.wear(ctx.cast.me, 'R', GEAR.mp ??= phone());
  P.wear(ctx.cast.crew1, 'R', GEAR.w1 ??= wrench()); P.wear(ctx.cast.crew2, 'R', GEAR.w2 ??= wrench());
  GEAR.mb.visible = !!on.mb; GEAR.rb.visible = !!on.rb; if (GEAR.mp) GEAR.mp.visible = !!on.mp; GEAR.w1.visible = GEAR.w2.visible = !!on.w;
};
const NONE = gear(), meBulb = gear({ mb: 1 }), mePhone = gear({ mp: 1 }), rivalBulb = gear({ rb: 1 }), crewTools = gear({ w: 1 }), bothBulbs = gear({ mb: 1, rb: 1 });
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });

// rival run along the track (stepped run cycle)
const rivalRun1 = P.walk({ from: [0.9, 0, 2.0], to: [0.9, 0, -12.5], t0: 4.5, t1: 6.35, every: 3, run: true });
const rivalRun2 = P.walk({ from: [0.0, 0, -6.6], to: [0.0, 0, -13.6], t0: 9.6, t1: 11.3, every: 3, run: true });
const rivalPos1 = (t) => { const u = seg(t, 4.5, 6.35); return [0.9, 0, lerp(2.0, -12.5, u)]; };
const runCam = (ctx) => { const { t, camera } = ctx; const p = rivalPos1(t); camera.position.set(p[0] + 2.1, 1.25 + Math.sin(t * 7) * 0.04, p[2] + 3.0); camera.lookAt(p[0] - 0.2, 1.05, p[2] - 1.6); };
const kartCam = (ctx) => { const { t, camera } = ctx; const z = kartZ(t); camera.position.set(2.3, 0.7, Math.max(z + 2.6, FIN_Z + 1.4)); camera.lookAt(0, 0.8, Math.max(z - 1.2, FIN_Z - 1.6)); };
// creator in the kart: keys every frame so he moves with it
const kartRide = (t0, t1, posFn, pose) => { const k = []; for (let t = t0; t < t1; t += 1 / 30) k.push({ t, pose, at: posFn(t) }); return k; };
const CRUISE = ['sit', { armL: [40, 30, 60, 60], armR: [40, 30, 60, 60], lean: 10 }];
const WIN = ['sit', { armL: [126, 4, 166, 2], armR: [40, 30, 60, 60], lean: -6 }];

export default defineVideo({
  cast: {
    me: { size: 0.5, body: { color: '#2b8fa6', pattern: 'plain', width: 0.66 }, hair: { style: 'bowl', color: '#20161a' }, expr: 'neutral' },
    rival: { size: 0.5, body: { color: '#ff7a1a', pattern: 'stripes', accent: '#c95a10' }, hair: { style: 'cap', color: '#2a1a10' }, expr: 'smug' },
    crew1: { size: 0.46, body: { color: '#ffd23a', pattern: 'buttons', accent: '#c99a1a' }, hair: { style: 'cap', color: '#1d1330' }, expr: 'happy' },
    crew2: { size: 0.46, body: { color: '#ffd23a', pattern: 'buttons', accent: '#c99a1a' }, hair: { style: 'bowl', color: '#3a2418' }, expr: 'excited' },
  },
  sets: { track, swamp, pit },

  shots: [
    // ---- A. HOOK: idea bulb ignites, shoot
    cut({ id: 'hook', set: 'track', start: 0,
      camera: [{ t: 0, pos: [0.35, 1.35, START_Z + 3.6], look: [0, 1.7, START_Z], fov: 50, push: 0.12, arc: 1.2 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.idea, 0.14, 0.2]], hits: [T.idea], hitAmp: 0.04, shake: 0.004 })),
      actors: { me: { at: [0, 0, START_Z], face: 0, track: [{ t: 0, pose: ['think', { headTilt: 10 }], expr: 'suspicious' }, { t: T.idea + 0.05, pose: ['pointUp', { headNod: -14 }], expr: 'excited' }] } },
    }),
    cut({ id: 'shoot', set: 'track', start: 1.7,
      camera: [{ t: 1.6, pos: [2.0, 1.0, START_Z + 1.9], look: [0.1, 1.45, START_Z], fov: 56, push: 0.07, arc: -1.6 }],
      update: P.chain(mePhone, P.camFx({ punch: [[T.shoot, 0.1, 0.18]], shake: 0.006 })),
      actors: { me: { at: [0, 0, START_Z], face: 25, track: [{ t: 1.6, pose: 'holdOut', expr: 'happy' }, { t: T.kiya, pose: ['holdOut', { lean: -4 }], expr: 'excited' }], talk: [[1.8, 2.9]] } },
    }),
    // ---- B. TEEN DIN BAAD
    cut({ id: 'days', set: 'swamp', start: 3.0,
      camera: [{ t: 2.9, pos: [0.8, 1.7, 5.0], look: [0, 2.1, -1.6], fov: 58, push: 0.07, arc: 1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.teen, 0.05, 0.12], [T.din, 0.05, 0.12], [T.baad, 0.09, 0.16]], dutch: -4 })),
      actors: { me: { at: [0, -0.22, 0], face: 0, track: P.loop({ t0: 2.9, t1: 4.7, poses: ['walkA', 'walkB'], every: 5, expr: 'worried' }) } },
    }),
    // ---- C. RIVAL GOES VIRAL
    cut({ id: 'rivalRun', set: 'track', start: 4.6,
      camera: [{ t: 4.5, pos: [3, 1.2, 5], look: [0.9, 1, 0], fov: 58 }],
      update: P.chain(rivalBulb, runCam, P.camFx({ shake: 0.014, punch: [[T.idea2, 0.08, 0.18]] })),
      actors: { rival: { at: [0.9, 0, 2.0], face: 180, track: [{ t: 4.5, pose: 'runA', expr: 'smug' }, ...rivalRun1] } },
    }),
    cut({ id: 'viral', set: 'track', start: 6.3,
      camera: [{ t: 6.2, pos: [0.2, 1.7, -11.2], look: [4.1, 4.2, -14.5], fov: 60, push: 0.06, arc: -1.0 }],
      update: P.chain(rivalBulb, P.camFx({ punch: [[T.viral, 0.14, 0.22]], hits: [T.viral], hitAmp: 0.06 })),
      actors: { rival: { at: [0.6, 0, -12.6], face: 160, track: [...P.react('cheer', 6.3, { dur: 1.5 })] } },
    }),
    // ---- D. CHORI? NAHI.
    cut({ id: 'chori', set: 'track', start: 7.85,
      camera: [{ t: 7.8, pos: [-0.5, 2.0, 9.4], look: [-3.3, 1.75, 5.6], fov: 54, push: 0.08, arc: 1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.chori, 0.1, 0.18], [T.nahi, 0.16, 0.2]], hits: [T.nahi], hitAmp: 0.08, dutch: (t) => (t < T.nahi ? 6 : 0) })),
    }),
    // ---- E. KISI AUR NE PEHLE POST KIYA
    cut({ id: 'pehle', set: 'track', start: 9.6,
      camera: [{ t: 9.5, pos: [3.3, 1.05, FIN_Z + 0.9], look: [-0.6, 1.1, FIN_Z - 0.4], fov: 56, push: 0.03, arc: 0.4 }],
      update: P.chain(rivalBulb, P.camFx({ punch: [[T.pehle, 0.14, 0.2], [T.post, 0.08, 0.16]], hits: [10.45], hitAmp: 0.06, shake: 0.008 })),
      actors: { rival: { at: [0, 0, -6.6], face: 180, track: [{ t: 9.5, pose: 'runA', expr: 'excited' }, ...rivalRun2, ...P.react('cheer', 11.35, { dur: 0.9 })] } },
    }),
    // ---- F. STUCK IN EDITING
    cut({ id: 'stuck', set: 'swamp', start: 12.2,
      camera: [{ t: 12.1, pos: [1.6, 1.3, 2.6], look: [0, 1.4, -0.3], fov: 56, push: 0.08, arc: 2.0 }],
      update: P.chain(meBulb, P.camFx({ punch: [[T.teen2, 0.06, 0.14], [T.atki, 0.12, 0.2]], hits: [T.atki], hitAmp: 0.05, shake: 0.004 })),
      actors: { me: { at: [0, -0.22, 0], face: 10, track: [...P.loop({ t0: 12.1, t1: 14.3, poses: ['walkA', 'walkB', ['push', { lean: 14 }]], every: 5, expr: 'worried' }), { t: T.atki, pose: 'cower', expr: 'sad' }] } },
    }),
    cut({ id: 'obstacles', set: 'swamp', start: 15.3,
      camera: [{ t: 15.2, pos: [0, 2.3, 5.8], look: [0, 2.3, -0.6], fov: 60, push: 0.06, arc: -1.4 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.cut, 0.08, 0.15], [T.trim, 0.08, 0.15], [T.captions, 0.08, 0.15]], hits: [T.cut, T.trim], hitAmp: 0.03 })),
      actors: { me: { at: [0, -0.18, 0], face: 0, track: [{ t: 15.2, pose: 'shrug', expr: 'worried' }, { t: T.cut, pose: ['point', { headTurn: 30 }], expr: 'surprised' }, { t: T.trim, pose: ['point', { headTurn: -30 }], expr: 'worried' }, { t: T.captions, pose: 'facepalm', expr: 'closed' }] } },
    }),
    cut({ id: 'phirse', set: 'swamp', start: 17.45,
      camera: [{ t: 17.4, pos: [0.2, 4.2, 2.4], look: [0, 0.6, -0.2], fov: 58, push: 0.04, arc: 3.0 }],
      update: P.chain(meBulb, P.camFx({ dutch: (t) => Math.sin(t * 4) * 8, punch: [[T.se, 0.08, 0.16]] })),
      actors: { me: { at: [0, 0, 1.0], face: 90, track: (() => { const k = []; let i = 0; for (let t = 17.4; t < 18.6; t += 3 / 30, i++) { const a = (t - 17.4) * 5.2; k.push({ t, pose: i % 2 ? 'runA' : 'runB', at: [Math.sin(a) * 1.0, 0, Math.cos(a) * 1.0], face: (a * 180) / Math.PI + 90, expr: 'worried' }); } return k; })() } },
    }),
    // ---- G. INTERNET KISI KA WAIT NAHI KARTA
    cut({ id: 'train', set: 'track', start: 18.5,
      camera: [{ t: 18.4, pos: [1.8, 1.25, 5.2], look: [3.6, 1.9, -6], fov: 60, push: 0.04, arc: -0.6 }],
      update: P.chain(meBulb, P.camFx({ shake: (t) => (t > T.internet && t < 20.6 ? 0.02 : 0.004), punch: [[T.internet, 0.1, 0.2], [T.nahi2, 0.1, 0.18]], hits: [T.internet], hitAmp: 0.05 })),
      actors: { me: { at: [1.6, 0, 3.4], face: 70, track: [{ t: 18.4, pose: 'idle', expr: 'neutral' }, ...P.react('shock', T.internet + 0.05, { dur: 1.2 }), { t: T.wait, pose: 'shrug', expr: 'worried' }] } },
    }),
    // ---- H. IDEA SABKE PAAS
    cut({ id: 'sabke', set: 'track', start: 21.1,
      camera: [{ t: 21.0, pos: [0, 1.55, START_Z + 4.6], look: [0, 1.5, START_Z - 0.4], fov: 62, push: 0.06, arc: 1.2 }],
      update: P.chain(bothBulbs, P.camFx({ punch: [[T.sabke, 0.06, 0.15], [T.paas, 0.06, 0.15]] })),
      actors: {
        me: { at: [-0.55, 0, START_Z + 0.3], face: 0, track: [{ t: 21.0, pose: 'holdUp', expr: 'happy' }] },
        rival: { at: [0.55, 0, START_Z + 0.3], face: 0, track: [{ t: 21.0, pose: 'holdUp', expr: 'smug' }] },
      },
    }),
    // ---- I. JEETTA WOH HAI JO PEHLE PAHUNCHTA HAI
    cut({ id: 'pahunchta', set: 'track', start: 23.3,
      camera: [{ t: 23.2, pos: [2.2, 3.4, FIN_Z - 3.2], look: [0, 1.0, FIN_Z + 3.5], fov: 62, push: 0.05, arc: -1.6 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.pehle2, 0.08, 0.16], [T.pahunchta, 0.12, 0.2]], hits: [T.pahunchta], hitAmp: 0.04 })),
    }),
    // ---- J. AGLI BAAR: shoot -> straight to ShifuCut
    cut({ id: 'agli', set: 'track', start: 26.2,
      camera: [{ t: 26.1, pos: [-1.4, 1.35, START_Z + 2.3], look: [0, 1.5, START_Z], fov: 52, push: 0.07, arc: 1.4 }],
      update: P.chain(mePhone, P.camFx({ punch: [[T.khatam, 0.12, 0.18]], hits: [T.khatam], hitAmp: 0.03 })),
      actors: { me: { at: [0, 0, START_Z], face: -20, track: [{ t: 26.1, pose: 'holdOut', expr: 'happy' }, { t: T.khatam + 0.1, pose: 'cheer', expr: 'excited' }, ...P.anticipate(T.hote + 0.05, 'runA', { expr: 'furious' })] } },
    }),
    // ---- K. SHIFUCUT PIT STOP
    cut({ id: 'pitIn', set: 'pit', start: 28.5,
      camera: [{ t: 28.4, pos: [-2.4, 1.7, 4.2], look: [-0.4, 0.8, 0], fov: 56, push: 0.06, arc: 1.6 }],
      update: P.chain(crewTools, P.camFx({ punch: [[T.shifu, 0.12, 0.2]], hits: [T.shifu + 0.1], hitAmp: 0.04 })),
      actors: {
        me: { at: [-0.3, 0.12, 0], face: 90, track: [{ t: 28.4, pose: ['sit', { armL: [40, 30, 60, 60], armR: [126, 4, 166, 2] }], expr: 'excited' }] },
        crew1: { at: [0.85, 0, -1.0], face: 10, track: [{ t: 28.4, pose: 'idle', expr: 'happy' }, ...P.react('cheer', T.shifu + 0.1, { dur: 0.7 })] },
        crew2: { at: [-1.1, 0, -1.0], face: -10, track: [{ t: 28.4, pose: 'point', expr: 'excited' }] },
      },
    }),
    cut({ id: 'fillers', set: 'pit', start: 30.45,
      camera: [{ t: 30.4, pos: [0.4, 1.5, 3.4], look: [0, 0.55, 0], fov: 58, push: 0.06, arc: -1.6 }],
      update: P.chain(crewTools, P.camFx({ punch: [[T.kate, 0.12, 0.18]], hits: [T.kate], hitAmp: 0.06, shake: 0.006 })),
      actors: {
        me: { at: [-0.3, 0.12, 0], face: 90, track: [{ t: 30.4, pose: CRUISE, expr: 'neutral' }] },
        crew1: { at: [0.55, 0, -0.95], face: 0, track: P.loop({ t0: 30.4, t1: 31.6, poses: [['carry', { lean: 20 }], ['push', { lean: 24 }]], every: 3, expr: 'excited' }) },
        crew2: { at: [-0.55, 0, -0.95], face: 0, track: P.loop({ t0: 30.4, t1: 31.6, poses: [['push', { lean: 24 }], ['carry', { lean: 20 }]], every: 3, expr: 'furious' }) },
      },
    }),
    cut({ id: 'hookOn', set: 'pit', start: 31.7,
      camera: [{ t: 31.6, pos: [2.9, 1.35, 2.0], look: [0.6, 0.6, 0], fov: 56, push: 0.06, arc: 1.2 }],
      update: P.chain(crewTools, P.camFx({ punch: [[T.hook, 0.14, 0.2]], hits: [T.hook], hitAmp: 0.05 })),
      actors: {
        me: { at: [-0.3, 0.12, 0], face: 90, track: [{ t: 31.6, pose: CRUISE, expr: 'surprised' }, { t: T.hook + 0.1, pose: WIN, expr: 'excited' }] },
        crew1: { at: [1.3, 0, -1.0], face: 30, track: [{ t: 31.6, pose: 'point', expr: 'excited' }, ...P.react('cheer', T.bani, { dur: 0.6 })] },
      },
    }),
    cut({ id: 'decals', set: 'pit', start: 33.2,
      camera: [{ t: 33.1, pos: [0.3, 1.45, 4.2], look: [0.1, 0.65, 0], fov: 50, push: 0.06, arc: -1.0 }],
      update: P.chain(crewTools, P.camFx({ punch: [[T.captions2, 0.08, 0.15], [T.lage, 0.08, 0.15]], hits: [T.captions2, T.lage], hitAmp: 0.03 })),
      actors: {
        me: { at: [-0.3, 0.12, 0], face: 90, track: [{ t: 33.1, pose: CRUISE, expr: 'happy' }] },
        crew2: { at: [1.0, 0, -0.9], face: 20, track: [{ t: 33.1, pose: 'push', expr: 'excited' }, { t: T.lage, pose: 'cheer', expr: 'happy' }] },
      },
    }),
    cut({ id: 'stopwatch', set: 'pit', start: 34.6,
      camera: [{ t: 34.5, pos: [0.3, 1.9, 4.6], look: [0, 1.9, -1.6], fov: 56, push: 0.07, arc: 0.8 }],
      update: P.chain(crewTools, P.camFx({ punch: [[T.bees, 0.08, 0.16], [T.minute, 0.14, 0.2]], hits: [T.minute, 36.7], hitAmp: 0.05, shake: (t) => (t > 36.7 ? 0.02 : 0.003) })),
      actors: {
        me: { at: [-0.3, 0.12, 0], face: 90, track: kartRide(34.5, 37.4, (t) => [-0.3 + kartX(t), 0.12, 0], CRUISE) },
        crew1: { at: [-1.6, 0, 1.0], face: 140, track: [{ t: 34.5, pose: 'idle', expr: 'happy' }, ...P.react('cheer', 36.7, { dur: 0.7 })] },
        crew2: { at: [1.9, 0, 1.0], face: 220, track: [{ t: 34.5, pose: 'idle', expr: 'excited' }, ...P.react('cheer', 36.75, { dur: 0.6 })] },
      },
    }),
    // ---- L. THIS TIME THE TREND STARTS WITH HIM
    cut({ id: 'finish', set: 'track', start: 37.3,
      camera: [{ t: 37.2, pos: [2.3, 0.7, 3], look: [0, 0.8, 0], fov: 58 }],
      update: P.chain(meBulb, kartCam, P.camFx({ hits: [37.95], hitAmp: 0.08, punch: [[37.95, 0.12, 0.2]], shake: 0.01 })),
      actors: { me: { at: [-0.3, 0.12, 6], face: 180, track: kartRide(37.2, 38.65, (t) => [0, 0.12, kartZ(t) + 0.3], WIN) } },
    }),
    cut({ id: 'wave', set: 'track', start: 38.6,
      camera: [{ t: 38.5, pos: [-3.6, 5.2, FIN_Z - 3.6], look: [0, 0.4, 3.2], fov: 62, push: 0.04, arc: 2.2 }],
      update: P.chain(meBulb, P.camFx({ punch: [[T.shuru, 0.06, 0.15]] })),
      actors: { me: { at: [0, 0, FIN_Z - 3.2], face: 0, track: [...P.react('cheer', 38.5, { dur: 1.3 })] } },
    }),
    // ---- M. SABSE TEZ vs SABSE PERFECT
    cut({ id: 'grid', set: 'track', start: 39.8,
      camera: [{ t: 39.7, pos: [0, 1.7, 7.8], look: [0, 0.8, 1.4], fov: 56, push: 0.06, arc: 1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.race, 0.1, 0.18]], hits: [T.race], hitAmp: 0.03 })),
    }),
    cut({ id: 'tez', set: 'track', start: 41.35,
      camera: [{ t: 41.3, pos: [3.8, 1.4, 4.2], look: [0.4, 0.8, -3.5], fov: 58, push: 0.04, arc: -1.0 }],
      update: P.chain(NONE, P.camFx({ hits: [T.tez], hitAmp: 0.1, punch: [[T.tez, 0.16, 0.2]], shake: (t) => (t > T.tez ? 0.02 : 0.004), zoom: [[T.tez, T.tez + 0.6, 1.25]] })),
    }),
    cut({ id: 'perfect', set: 'track', start: 43.35,
      camera: [{ t: 43.3, pos: [-2.5, 1.7, 5.4], look: [-1.0, 1.0, 2.2], fov: 46, push: 0.06, arc: 1.0 }],
      update: P.chain(NONE, P.camFx({ punch: [[T.perfect, 0.08, 0.16], [T.nahi3, 0.14, 0.2]], hits: [T.nahi3], hitAmp: 0.05 })),
    }),
    // ---- N. CTA
    shot({ id: 'save', set: 'track', start: 45.5,
      camera: [{ t: 45.4, pos: [0.3, 1.7, FIN_Z + 6.0], look: [-0.2, 2.1, FIN_Z], fov: 56, push: 0.06, arc: -1.0 }],
      update: P.chain(meBulb, P.camFx({ hits: [T.save + 0.25], hitAmp: 0.02 })),
      actors: { me: { at: [-0.95, 0, FIN_Z + 1.9], face: 15, track: [{ t: 45.4, pose: 'holdUp', expr: 'happy' }, { t: T.save, pose: 'pointUp', expr: 'excited' }] } },
    }),
    cut({ id: 'key', set: 'track', start: 47.9,
      camera: [{ t: 47.8, pos: [0, 2.1, FIN_Z + 6.2], look: [0, 3.8, FIN_Z], fov: 60, push: 0.05, arc: 0.8 },
        { t: T.key - 0.1, frames: 12, pos: [0, 2.9, FIN_Z + 5.0], look: [0, 4.4, FIN_Z], fov: 60, push: 0.05, arc: 1.0, ease: 'outCubic' }],
      update: P.chain(meBulb, P.camFx({ hits: [T.key + 0.1], hitAmp: 0.05 })),
      actors: { me: { at: [0, 0, FIN_Z + 1.8], face: 0, track: [{ t: 47.8, pose: 'holdUp', expr: 'happy' }, ...P.react('cheer', T.key, { dur: 0.9 })] } },
    }),
  ],

  fx: [
    fx.flash({ t: T.idea, frames: 3, strength: 0.25, bloom: 0.45, color: '#fff2b0' }),
    fx.flash({ t: T.shoot, frames: 2, strength: 0.35, bloom: 0.3, color: '#ffffff' }),
    fx.flash({ t: T.viral, frames: 4, strength: 0.3, bloom: 0.5, color: '#ffd8c0' }),
    fx.flash({ t: T.nahi, frames: 3, strength: 0.3, bloom: 0.4, color: '#ffd0c0' }),
    fx.flash({ t: 10.45, frames: 3, strength: 0.25, bloom: 0.4, color: '#ffe8c0' }),
    fx.flash({ t: T.shifu + 0.1, frames: 3, strength: 0.25, bloom: 0.45, color: '#d0f0ff' }),
    fx.flash({ t: T.hook, frames: 3, strength: 0.3, bloom: 0.5, color: '#fff0c0' }),
    fx.flash({ t: T.minute, frames: 3, strength: 0.3, bloom: 0.45, color: '#d0ffe0' }),
    fx.flash({ t: 37.95, frames: 4, strength: 0.35, bloom: 0.6, color: '#ffffff' }),
    fx.flash({ t: T.tez, frames: 3, strength: 0.3, bloom: 0.5, color: '#ffd8a0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.35, bloom: 0.6, color: '#fff0c0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 12.2, gainDb: -5 }, { t: 18.5, gainDb: -2 }, { t: 28.5, gainDb: 0 }, { t: 43.3, gainDb: -4 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      { t: T.idea, file: 'audio/sparkle.wav', peakDb: -14 },
      { t: T.shoot, file: 'audio/shutter.wav', peakDb: -14 },
      { t: 3.0, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.teen, file: 'audio/click.wav', peakDb: -20 }, { t: T.din, file: 'audio/click.wav', peakDb: -20 }, { t: T.baad, file: 'audio/click.wav', peakDb: -18 },
      { t: 4.6, file: 'audio/swoosh.wav', peakDb: -16 },
      { t: T.viral, file: 'audio/boom.wav', peakDb: -14 },
      { t: T.viral + 0.2, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.chori, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.nahi, file: 'audio/thud.wav', peakDb: -10 },
      { t: 10.45, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.post, file: 'audio/ding.wav', peakDb: -18 },
      { t: 12.2, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.atki, file: 'audio/fail.wav', peakDb: -18 },
      { t: T.cut, file: 'audio/snip.wav', peakDb: -16 },
      { t: T.trim, file: 'audio/snip.wav', peakDb: -18 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.phir, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.internet - 0.1, file: 'audio/whoosh.wav', peakDb: -12 },
      { t: T.nahi2, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.idea3, file: 'audio/pop.wav', peakDb: -22 }, { t: T.sabke, file: 'audio/pop.wav', peakDb: -22 }, { t: T.paas, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.pahunchta, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.khatam, file: 'audio/click.wav', peakDb: -14 },
      { t: 28.5, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.shifu + 0.1, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.kate, file: 'audio/punch.wav', peakDb: -15 },
      { t: 31.25, file: 'audio/click.wav', peakDb: -18 },
      { t: T.hook, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.captions2, file: 'audio/pop.wav', peakDb: -18 }, { t: T.lage, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.minute, file: 'audio/ding.wav', peakDb: -14 },
      { t: 36.7, file: 'audio/whoosh.wav', peakDb: -14 },
      { t: 37.95, file: 'audio/boom.wav', peakDb: -13 },
      { t: 38.0, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.race, file: 'audio/bell.wav', peakDb: -20 },
      { t: T.tez - 0.05, file: 'audio/whoosh.wav', peakDb: -12 },
      { t: T.nahi3, file: 'audio/fail.wav', peakDb: -18 },
      { t: T.save + 0.05, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
