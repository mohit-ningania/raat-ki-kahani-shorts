// "Raat do baje, ek ghost hunter ne..." (keyword DARR). Voiceover: ElevenLabs Rudra, 50.2 s.
// Horror in the upgraded style (shared helpers: ../_pro/pro.js). Tasteful: shadows, whispers, no gore.
//   node engine/render.mjs videos/haveli-darr
import { defineVideo, Set3D, world, fx, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';

const { pop, popOut, win, seg, E, setS, bob, flicker, ignite, sign, pill, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, ink, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json)
const T = {
  raat: 0.0, baje: 0.55, ek: 1.48, ghost: 1.68, haveli: 2.87, camera: 3.53, on: 3.99, chhoda: 4.19,
  chalis: 5.12, recording: 5.97, subah: 6.92, dekhi: 7.33, toh: 8.03, nahi: 8.37,
  sirf: 9.15, andhera: 9.45, hawa: 10.32, aur: 11.17, saansein: 12.12,
  usne: 13.24, file: 13.52, delete: 13.8, uthayi: 14.83, phir: 15.74, socha: 15.96,
  shifu: 17.08, daal: 17.74, dekhta: 18.14,
  khaali: 19.45, kat: 20.22, hawa2: 21.21, awaaz: 22.64, gayab: 23.19,
  chalis2: 24.15, sirf2: 25.54, saat: 25.81, bache: 26.52,
  saat2: 27.46, jo: 28.62, khud: 29.14, sune: 29.67, nahi2: 30.2,
  dheemi: 31.57, awaaz2: 32.42, uske: 33.39, naam: 33.83, saath: 34.37,
  shifu2: 35.24, hook: 36.6, reel: 37.89, pehla: 38.4, second: 38.98,
  woh: 39.84, chal: 40.88, haveli2: 42.5, ab: 43.45, khaali2: 43.96,
  kya: 45.17, sun: 45.61, paaoge: 45.83, yeh: 46.69, save: 47.18, comment: 48.38, key: 49.14, end: 50.2,
};

const MOON = '#cfe6ff', GHOST = '#8affc8', BLOOD = '#ff2a3a', CANDLE = '#ffb45a', TEAL = '#20e3c8', INKC = '#10131a';

// ---------------------------------------------------------------- shared pieces
/** flickering candle: wax + flame + halo + (optional) point light. Returns { g, update } */
function candle(at, { h = 0.28, light = false, seed = 1 } = {}) {
  const g = new THREE.Group(); g.position.set(...at);
  g.add(world.box({ size: [0.09, h, 0.09], at: [0, h / 2, 0], color: '#efe6cf', shadow: false }));
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 8), neon('#ffd27a', 2.4)); flame.position.y = h + 0.07; g.add(flame);
  const hl = halo(CANDLE, 0.55, 0.7, [0, h + 0.07, 0]); g.add(hl);
  let pl = null; if (light) { pl = new THREE.PointLight(CANDLE, 2.2, 5, 1.8); pl.position.y = h + 0.15; g.add(pl); }
  return { g, flame, hl, pl, update: (t, k = 1) => {
    const f = 0.8 + 0.2 * Math.sin(t * 17 + seed) * Math.sin(t * 7.3 + seed * 2) + 0.12 * (hash(Math.floor(t * 12), seed) - 0.5);
    flame.scale.set(1, f * k, 1); flame.visible = k > 0.02; hl.scale.setScalar(0.55 * f * k); hl.visible = k > 0.02; if (pl) pl.intensity = 2.2 * f * k;
  } };
}
/** shadow figure: tall dark silhouette with two faint eyes. Opacity via .userData.set(a) */
function shade(h = 2.2) {
  const g = new THREE.Group();
  const m = new THREE.MeshBasicMaterial({ color: '#020306', transparent: true, opacity: 0.9, depthWrite: false, fog: false });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, h * 0.55, 4, 12), m); body.position.y = h * 0.45; body.scale.z = 0.5; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 10), m); head.position.y = h * 0.86; g.add(head);
  const eyes = [-0.07, 0.07].map((x) => { const e = halo('#ff4a4a', 0.16, 0.9, [x, h * 0.87, 0.2]); g.add(e); return e; });
  g.renderOrder = 6;
  g.userData.set = (a) => { m.opacity = 0.9 * a; eyes.forEach((e) => { e.material.opacity = a; }); g.visible = a > 0.01; };
  return g;
}
/** tripod + camera with blinking REC light */
function tripod(at, rotY = 0) {
  const g = new THREE.Group(); g.position.set(...at); g.rotation.y = rotY;
  for (let i = 0; i < 3; i++) { const a = (i / 3) * Math.PI * 2; const leg = world.box({ size: [0.03, 1.15, 0.03], at: [Math.sin(a) * 0.22, 0.55, Math.cos(a) * 0.22], color: '#1a1a20' }); leg.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); g.add(leg); }
  const body = world.box({ size: [0.34, 0.22, 0.4], at: [0, 1.22, 0], color: '#22232c' }); g.add(body);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.16, 16), toon('#0b0b10')); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.22, -0.27); g.add(lens);
  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), neon('#3a6aa8', 0.6)); glass.position.set(0, 1.22, -0.352); glass.rotation.y = Math.PI; g.add(glass);
  const led = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), neon('#ff2a2a', 3.2)); led.position.set(0.12, 1.31, -0.2); g.add(led);
  const lh = halo('#ff2a2a', 0.32, 0.8, [0.12, 1.31, -0.22]); g.add(lh);
  ink(g, 0.012);
  g.userData.rec = (on) => { led.visible = on; lh.visible = on; };
  return g;
}
/** whisper waveform drawing */
function drawWave(g, w, h, { spike = 0, flat = 0.06, col = '#7fd8ff', seed = 3, t = 0 } = {}) {
  g.strokeStyle = col; g.lineWidth = Math.max(2, h * 0.02); g.beginPath();
  const r = mulberry32(seed);
  for (let x = 0; x < w; x += 4) {
    const u = x / w; const s = spike * Math.exp(-((u - 0.62) ** 2) / 0.002);
    const a = (flat + s) * h * 0.45 * (0.4 + 0.6 * r());
    g.moveTo(x, h / 2 - a); g.lineTo(x, h / 2 + a);
  }
  g.stroke();
}

// ---------------------------------------------------------------- SET: outside the haveli (moon, fog, gate, dead tree)
const BEAM = {};
function outside() {
  const set = new Set3D({
    background: '#05070d', fog: { color: '#0b1520', density: 0.05 },
    grade: { vignette: 0.5, vignetteColor: '#000000', saturation: 0.72, contrast: 1.1 },
    bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, charTint: '#c8d6ea',
  });
  set.add(world.sky({ top: '#020308', bottom: '#14233a', clouds: 0, radius: 160 }));
  set.add(world.ground({ radius: 70, map: world.rockTexture({ base: '#1a2026', cracks: 14, speckle: 900, seed: 5 }), tile: 6 }));
  // moon + halo
  const moon = sign(7, 7, (g, w, h) => { const gr = g.createRadialGradient(w * 0.45, h * 0.45, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.7, '#dbe8f5'); gr.addColorStop(1, '#a9bdd2'); g.fillStyle = gr; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill(); g.fillStyle = 'rgba(120,140,165,0.35)'; for (const [x, y, r] of [[0.35, 0.4, 0.08], [0.6, 0.55, 0.11], [0.45, 0.7, 0.06], [0.68, 0.32, 0.05]]) { g.beginPath(); g.arc(w * x, h * y, w * r, 0, 7); g.fill(); } }, { px: 60, at: [-7, 15, -46], glowI: 0.95 });
  set.add(moon); set.add(halo(MOON, 26, 0.35, [-7, 15, -47]));
  // drifting clouds across the moon
  const clouds = [0, 1, 2].map((i) => { const q = sign(12, 3, (g, w, h) => { g.fillStyle = 'rgba(20,28,40,0.85)'; for (let k = 0; k < 7; k++) { g.beginPath(); g.ellipse(w * (0.15 + k * 0.12), h * (0.55 + Math.sin(k) * 0.1), w * 0.12, h * 0.32, 0, 0, 7); g.fill(); } }, { px: 40, at: [-14 + i * 9, 14 + i * 1.5, -40] }); set.add(q); return q; });
  // haveli facade (painted) + 3D plinth + steps
  const facade = sign(20, 13, (g, w, h) => {
    g.fillStyle = '#121720'; g.fillRect(0, h * 0.22, w, h * 0.78);
    // chhatris (domes)
    for (const [x, r] of [[0.18, 0.07], [0.5, 0.11], [0.82, 0.07]]) { g.beginPath(); g.arc(w * x, h * 0.24, w * r, Math.PI, 0); g.fill(); g.fillRect(w * (x - r * 0.15), h * 0.06, w * r * 0.3, h * 0.12); g.fillRect(w * (x - r), h * 0.22, w * r * 2, h * 0.05); }
    g.fillStyle = '#0d1118'; g.fillRect(0, h * 0.45, w, h * 0.03); g.fillRect(0, h * 0.7, w, h * 0.03);
    // arched jharokhas
    const arch = (x, y, aw, ah, lit) => { g.fillStyle = lit ? 'rgba(255,190,110,0.85)' : '#05070b'; g.beginPath(); g.moveTo(x - aw / 2, y + ah); g.lineTo(x - aw / 2, y + ah * 0.35); g.quadraticCurveTo(x - aw / 2, y, x, y - ah * 0.08); g.quadraticCurveTo(x + aw / 2, y, x + aw / 2, y + ah * 0.35); g.lineTo(x + aw / 2, y + ah); g.closePath(); g.fill(); g.strokeStyle = '#2a3242'; g.lineWidth = 6; g.stroke(); };
    for (let i = 0; i < 7; i++) arch(w * (0.1 + i * 0.133), h * 0.5, w * 0.06, h * 0.15, i === 5);
    for (let i = 0; i < 5; i++) arch(w * (0.18 + i * 0.16), h * 0.29, w * 0.05, h * 0.12, false);
    arch(w * 0.5, h * 0.74, w * 0.13, h * 0.26, false);
    // cracks + vines
    g.strokeStyle = '#04060a'; g.lineWidth = 4; const r = mulberry32(8); for (let k = 0; k < 14; k++) { let x = r() * w, y = h * (0.3 + r() * 0.6); g.beginPath(); g.moveTo(x, y); for (let s = 0; s < 5; s++) { x += (r() - 0.5) * 60; y += 30 + r() * 30; g.lineTo(x, y); } g.stroke(); }
  }, { px: 64, at: [0, 6.5, -16] });
  set.add(facade);
  const litWin = halo(CANDLE, 2.2, 0.55, [4.0, 5.9, -15.8]); set.add(litWin);
  set.add(world.box({ size: [22, 0.5, 2], at: [0, 0.25, -15.2], color: '#1a1f28' }));
  for (let i = 0; i < 3; i++) set.add(world.box({ size: [4 - i * 0.4, 0.18, 0.5], at: [0, 0.09 + i * 0.18, -13.7 - i * 0.5], color: '#222833' }));
  // gate pillars + broken iron gate
  for (const s of [-1, 1]) {
    set.add(world.box({ size: [0.8, 3.4, 0.8], at: [s * 2.4, 1.7, -6], color: '#2a303a' }));
    set.add(world.box({ size: [1.0, 0.3, 1.0], at: [s * 2.4, 3.55, -6], color: '#1d222b' }));
    const gate = new THREE.Group(); gate.position.set(s * 2.0, 0, -6); gate.rotation.y = s * (s < 0 ? 0.9 : 1.4); set.add(gate);
    for (let k = 0; k < 6; k++) gate.add(world.box({ size: [0.04, 2.4, 0.04], at: [-s * (0.15 + k * 0.28), 1.2, 0], color: '#0b0d12' }));
    gate.add(world.box({ size: [1.7, 0.06, 0.05], at: [-s * 0.85, 2.1, 0], color: '#0b0d12' })); gate.add(world.box({ size: [1.7, 0.06, 0.05], at: [-s * 0.85, 0.5, 0], color: '#0b0d12' }));
  }
  // dead trees
  const tree = (x, z, sc, seed) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(sc); const r = mulberry32(seed); const mat = toon('#0a0c10');
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.25, 3.2, 7), mat); trunk.position.y = 1.6; g.add(trunk);
    for (let i = 0; i < 6; i++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.07, 1.6 + r(), 5), mat); b.position.set(0, 2.2 + r() * 1.2, 0); b.rotation.set((r() - 0.5) * 1.6, r() * 6, (r() - 0.5) * 2.2); b.translateY(0.7); g.add(b); }
    set.add(g); };
  tree(5.2, -9, 1.3, 2); tree(-6.5, -11, 1.0, 5); tree(7.5, -3, 0.9, 9);
  // bats (instanced flapping quads)
  const batTex = world.drawnTexture(128, 64, (g, w, h) => { g.fillStyle = '#05060a'; g.beginPath(); g.moveTo(w / 2, h * 0.45); g.quadraticCurveTo(w * 0.3, h * 0.05, 0, h * 0.35); g.quadraticCurveTo(w * 0.2, h * 0.5, w * 0.12, h * 0.75); g.quadraticCurveTo(w * 0.35, h * 0.55, w / 2, h * 0.8); g.quadraticCurveTo(w * 0.65, h * 0.55, w * 0.88, h * 0.75); g.quadraticCurveTo(w * 0.8, h * 0.5, w, h * 0.35); g.quadraticCurveTo(w * 0.7, h * 0.05, w / 2, h * 0.45); g.fill(); });
  const bats = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.7, 0.35), world.flat({ map: batTex, transparent: true, depthWrite: false, side: THREE.DoubleSide }), 14); bats.frustumCulled = false; set.add(bats);
  const br = mulberry32(17); const BP = Array.from({ length: 14 }, () => [br() * 6.28, 3 + br() * 4, 6 + br() * 4, br() * 6]);
  // low fog sheets near the ground
  const fogTex = world.drawnTexture(256, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(150,175,200,0)'); gr.addColorStop(0.6, 'rgba(90,110,130,0.22)'); gr.addColorStop(1, 'rgba(150,175,200,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const fogs = [0, 1].map((i) => { const q = world.quad({ size: [26, 1.0], at: [0, 0.35, -7 - i * 4], material: world.flat({ map: fogTex, transparent: true, depthWrite: false, opacity: 0.45 }) }); q.renderOrder = 3; set.add(q); return q; });
  // flashlight beam (oriented per frame from the hunter's hand)
  BEAM.out = fx.lightCone({ at: [0, 1, 0], dir: [0, 0, -1], length: 7, radius: 1.5, color: '#fff2cc', opacity: 0.35, intensity: 1.4 }); set.add(BEAM.out);
  BEAM.outSpot = new THREE.SpotLight('#fff2cc', 0, 14, 0.38, 0.6, 1.2); set.add(BEAM.outSpot); set.add(BEAM.outSpot.target);
  // ghost DARR over the gate (end) + SAVE
  const darr = neonText('DARR', { w: 4.6, h: 1.5, color: BLOOD, core: '#ffe6e6', at: [0, 4.4, -6.05], intensity: 1.15, italic: false }); set.add(darr);
  const darrHalo = halo(BLOOD, 6, 0.45, [0, 4.4, -6.3]); set.add(darrHalo);
  set.add(fx.dust({ center: [0, 1.5, -6], size: [10, 3, 10], count: 60, color: '#c8d8ff', mote: 0.03, intensity: 0.9 }));
  set.add(P.embers({ center: [0, 0.4, -8], size: [8, 0.4, 6], count: 40, rise: 0.7, life: 3, color: '#9fffd0', intensity: 1.2, mote: 0.05, seed: 4 }));
  set.add(world.ambient({ sky: '#5a74a8', ground: '#0a0f18', intensity: 0.45 }));
  set.add(world.sun({ from: [-7, 15, -40], to: [0, 0, -6], color: '#b8d0ff', intensity: 0.55, area: 26, mapSize: 1024 }));
  const lightning = new THREE.DirectionalLight('#dfe8ff', 0); lightning.position.set(-4, 20, 4); set.add(lightning);
  const LT = [0.02, 2.9, 42.1, T.key];
  set.onUpdate((t) => {
    clouds.forEach((q, i) => { q.position.x = -14 + i * 9 + ((t * 0.4 + i * 3) % 30) - 8; });
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1);
    BP.forEach(([ph, r, y, o], i) => { const a = ph + t * (0.6 + (i % 3) * 0.2); V.set(Math.cos(a) * r, y + Math.sin(t * 2 + o) * 0.4, -13 + Math.sin(a) * r * 0.6); const flap = Math.abs(Math.sin(t * 14 + o)); S.set(1, 0.4 + flap * 0.8, 1); Q.setFromEuler(new THREE.Euler(0, -a, 0)); bats.setMatrixAt(i, M.compose(V, Q, S)); });
    bats.instanceMatrix.needsUpdate = true;
    fogs.forEach((q, i) => { q.position.x = Math.sin(t * 0.25 + i) * 2; });
    litWin.visible = flicker(t, 3, 5, 0.75) === 1 && t < 43.3; litWin.scale.setScalar(2 + 0.3 * Math.sin(t * 9));
    let L = 0; for (const h of LT) if (t >= h && t < h + 0.35) L = Math.max(L, (hash(Math.floor((t - h) * 30), 7) > 0.4 ? 1 : 0.2) * (1 - (t - h) / 0.35));
    lightning.intensity = L * 3.2;
    const dk = t > T.key ? ignite(t, T.key, 0.4, 11) * (0.85 + 0.15 * flicker(t, 4, 10, 0.8)) : 0;
    darr.visible = dk > 0; darrHalo.visible = dk > 0; darr.scale.setScalar(t > T.key ? 0.7 + 0.3 * E.outBack(seg(t, T.key, T.key + 0.35), 3) : 1);
  });
  return set;
}

// ---------------------------------------------------------------- SET: inside the haveli (hall, pillars, door, candles, tripod)
const HALL = {};
function hall() {
  const set = new Set3D({
    background: '#030407', fog: { color: '#070b10', density: 0.075 },
    grade: { vignette: 0.55, vignetteColor: '#000000', saturation: 0.7, contrast: 1.12 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#d6dcea',
  });
  set.add(world.room({ w: 9, h: 5.5, d: 10, wall: { map: world.brickTexture({ base: '#2b2a2e', mortar: '#1a1a1d', cols: 3, rows: 6, seed: 4 }), tile: 2.5 }, floor: { map: world.tileTexture({ base: '#26262a', grout: '#151518', n: 4, seed: 3 }), tile: 3 }, ceiling: { color: '#0e0e12' }, open: ['front'] }));
  // pillars + arches
  for (const x of [-3.2, 3.2]) for (const z of [-3, 0.4, 3.6]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.3, 5.5, 12), toon('#34333a')); p.position.set(x, 2.75, z); set.add(p);
    set.add(world.box({ size: [0.8, 0.3, 0.8], at: [x, 0.15, z], color: '#2a2a30' }));
  }
  for (const x of [-3.2, 3.2]) for (const z of [-1.3, 2.0]) { const a = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.16, 6, 20, Math.PI), toon('#2e2d34')); a.position.set(x, 3.7, z); a.rotation.y = Math.PI / 2; set.add(a); }
  // back wall: big wooden door (pivot at left edge) in a dark doorway
  set.add(world.box({ size: [2.6, 3.9, 0.1], at: [0, 1.95, -4.97], material: world.glow({ color: '#2a4466', intensity: 0.55 }) }));
  const door = new THREE.Group(); door.position.set(-1.15, 0, -4.88); set.add(door);
  door.add(world.box({ size: [2.3, 3.7, 0.12], at: [1.15, 1.85, 0], color: '#3a2618' }));
  for (let k = 0; k < 4; k++) door.add(world.box({ size: [2.1, 0.08, 0.04], at: [1.15, 0.6 + k * 0.85, 0.08], color: '#1c120a' }));
  door.add(world.box({ size: [0.1, 0.1, 0.1], at: [2.0, 1.8, 0.1], color: '#b38a3a' }));
  ink(door, 0.015);
  set.add(world.box({ size: [3.0, 0.4, 0.3], at: [0, 4.0, -4.85], color: '#2a2a30' }));
  // shadow figure in the doorway (and one by the window for the glimpse)
  const fig = shade(2.3); fig.position.set(0.25, 0, -4.75); set.add(fig); HALL.fig = fig;
  const fig2 = shade(2.2); fig2.position.set(2.6, 0, -2.2); fig2.rotation.y = -0.6; set.add(fig2); HALL.fig2 = fig2;
  // wall clock (2:00) on back wall, left
  const clock = new THREE.Group(); clock.position.set(-2.9, 3.5, -4.9); set.add(clock);
  clock.add(sign(1.3, 1.3, (g, w, h) => { g.fillStyle = '#1d1712'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.49, 0, 7); g.fill(); g.fillStyle = '#d8ccb0'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.42, 0, 7); g.fill(); g.fillStyle = '#2a2018'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.save(); g.translate(w / 2 + Math.sin(a) * w * 0.35, h / 2 - Math.cos(a) * w * 0.35); g.rotate(a); g.fillRect(-4, -12, 8, i % 3 ? 14 : 26); g.restore(); } g.strokeStyle = 'rgba(40,30,20,0.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * 0.3, h * 0.2); g.lineTo(w * 0.45, h * 0.55); g.lineTo(w * 0.4, h * 0.8); g.stroke(); }, { px: 220, at: [0, 0, 0.02], order: 1 }));
  const hand = (len, wdt, z) => { const g = new THREE.Group(); g.add(world.box({ size: [wdt, len, 0.02], at: [0, len / 2 - 0.05, 0], color: '#14100c', shadow: false })); g.position.z = z; clock.add(g); return g; };
  const hrH = hand(0.32, 0.05, 0.05), mnH = hand(0.48, 0.035, 0.06);
  hrH.rotation.z = -Math.PI / 3; // 2 o'clock
  // window (right wall) with moon light cone
  set.add(world.box({ size: [0.1, 2.0, 1.4], at: [4.47, 3.0, -1.2], material: world.glow({ color: '#8fb4e6', intensity: 0.9 }) }));
  for (let k = 0; k < 4; k++) set.add(world.box({ size: [0.12, 2.0, 0.04], at: [4.42, 3.0, -1.7 + k * 0.33], color: '#0b0d12' }));
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 2.4, 6, 8), toon('#4a1820', { side: THREE.DoubleSide })); curtain.position.set(4.3, 3.0, -0.35); curtain.rotation.y = -Math.PI / 2; set.add(curtain);
  const cBase = curtain.geometry.attributes.position.array.slice();
  set.add(fx.lightCone({ at: [4.3, 3.6, -1.2], dir: [-0.85, -0.55, 0.1], length: 6, radius: 1.3, color: '#9cc4ff', opacity: 0.22, intensity: 1.2 }));
  const moonSpot = new THREE.SpotLight('#9cc4ff', 14, 16, 0.45, 0.7, 1.4); moonSpot.position.set(4.3, 3.6, -1.2); moonSpot.target.position.set(-1, 0, 0); set.add(moonSpot); set.add(moonSpot.target);
  // chandelier
  const ch = new THREE.Group(); ch.position.set(0, 4.5, 0.2); set.add(ch);
  ch.add(new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.04, 6, 24), toon('#3b3020'))); ch.children[0].rotation.x = Math.PI / 2;
  ch.add(world.box({ size: [0.03, 1.0, 0.03], at: [0, 0.5, 0], color: '#2a2218' }));
  const chC = [0, 1, 2, 3, 4, 5].map((i) => { const a = i / 6 * Math.PI * 2; const c = candle([Math.cos(a) * 0.7, 0, Math.sin(a) * 0.7], { h: 0.14, seed: 20 + i }); ch.add(c.g); return c; });
  // cobwebs in corners
  const web = (at, rot, s) => set.add(sign(s, s, (g, w, h) => { g.strokeStyle = 'rgba(210,220,230,0.55)'; g.lineWidth = 2; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w, Math.sin(a) * h); g.stroke(); } for (let r = 0.15; r < 1; r += 0.14) { g.beginPath(); for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI / 2; const R = r * w * (0.92 + 0.08 * Math.sin(i * 3)); i ? g.lineTo(Math.cos(a) * R, Math.sin(a) * R) : g.moveTo(Math.cos(a) * R, Math.sin(a) * R); } g.stroke(); } }, { px: 150, at, rot, order: 2 }));
  web([-4.05, 5.05, -4.95], [0, 0, Math.PI], 1.6); web([4.05, 5.05, -4.95], [0, 0, -Math.PI / 2], 1.4);
  // candles on floor around the tripod + side table
  const cands = [[-1.6, 0, 1.0], [-1.3, 0, 1.4], [-1.85, 0, 1.35], [1.9, 0, -1.6], [2.2, 0, -1.3]].map((p, i) => candle(p, { h: 0.18 + (i % 3) * 0.08, light: i === 0 || i === 3, seed: i * 3 + 1 }));
  cands.forEach((c) => set.add(c.g));
  // tripod camera facing the door
  const tri = tripod([0.6, 0, 1.6], 0); set.add(tri); HALL.tri = tri;
  // floating overlays: REC timer, whisper letters, SAVE
  const recPill = sign(1.4, 0.4, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2 - 4); g.fillStyle = 'rgba(10,10,14,0.85)'; g.fill(); g.fillStyle = '#ff2a2a'; g.beginPath(); g.arc(h * 0.5, h / 2, h * 0.16, 0, 7); g.fill(); txt(g, 'REC', w * 0.36, h / 2 + 2, h * 0.42, '#ffffff'); }, { px: 220, at: [0.6, 1.75, 1.6], order: 6 });
  set.add(recPill); HALL.recPill = recPill;
  const timerTex = []; for (let k = 0; k <= 8; k++) { const s = k === 8 ? '40:00' : `${String(k * 5).padStart(2, '0')}:00`; timerTex.push(world.drawnTexture(300, 90, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 30); g.fillStyle = 'rgba(10,10,14,0.85)'; g.fill(); txt(g, s, w / 2, h / 2 + 3, h * 0.55, '#ff6b6b'); })); }
  const timer = world.quad({ size: [1.3, 0.39], at: [0.6, 2.2, 1.6], material: world.flat({ map: timerTex[0], transparent: true, depthWrite: false }) }); timer.renderOrder = 6; set.add(timer);
  const save = sign(1.4, 1.8, (g, w, h) => { g.shadowColor = GHOST; g.shadowBlur = 28; g.fillStyle = 'rgba(200,255,230,0.92)'; g.beginPath(); g.moveTo(w * 0.18, h * 0.08); g.lineTo(w * 0.82, h * 0.08); g.lineTo(w * 0.82, h * 0.92); g.lineTo(w * 0.5, h * 0.7); g.lineTo(w * 0.18, h * 0.92); g.closePath(); g.fill(); g.shadowBlur = 0; txt(g, 'SAVE', w / 2, h * 0.4, h * 0.13, INKC); }, { px: 200, at: [0, 2.6, -2.5], glowI: 0.7, order: 6 });
  set.add(save);
  const darr = neonText('DARR', { w: 3.6, h: 1.2, color: BLOOD, core: '#ffe6e6', at: [0, 4.55, -4.7], intensity: 1.15 }); set.add(darr);
  const darrHalo = halo(BLOOD, 5, 0.4, [0, 4.55, -4.9]); set.add(darrHalo);
  // dust + floor mist
  set.add(fx.dust({ center: [0.5, 2.2, -0.5], size: [6, 3.5, 6], count: 90, color: '#cfe0ff', mote: 0.028, intensity: 1.0 }));
  set.add(P.embers({ center: [0, 0.15, -1], size: [7, 0.1, 7], count: 30, rise: 0.3, life: 4, color: '#bfffe0', intensity: 0.8, mote: 0.08, seed: 3 }));
  // flashlight beam (oriented per frame)
  BEAM.hall = fx.lightCone({ at: [0, 1, 0], dir: [0, 0, -1], length: 6, radius: 1.3, color: '#fff2cc', opacity: 0.35, intensity: 1.3 }); set.add(BEAM.hall);
  BEAM.hallSpot = new THREE.SpotLight('#fff2cc', 0, 12, 0.36, 0.6, 1.2); set.add(BEAM.hallSpot); set.add(BEAM.hallSpot.target);
  set.add(world.ambient({ sky: '#5a6f98', ground: '#0e1118', intensity: 0.6 }));
  const doorLight = new THREE.PointLight('#7a96c8', 7, 6, 1.6); doorLight.position.set(0.4, 3.0, -3.2); set.add(doorLight);
  const lightning = new THREE.DirectionalLight('#dfe8ff', 0); lightning.position.set(6, 6, -1); set.add(lightning);
  set.onUpdate((t) => {
    // clock: minute hand sweeps to 12, then a little shudder at the stroke
    mnH.rotation.z = t < 0.5 ? -(1 - E.outBack(seg(t, 0, 0.5), 3)) * 0.6 : Math.sin(Math.max(0, t - 0.5) * 30) * 0.03 * Math.exp(-(t - 0.5) * 4);
    // candles: they burn down during the recording time-lapse, dim when the whisper comes
    const k = t > T.chalis && t < 6.9 ? 1 - 0.5 * seg(t, T.chalis, 6.8) : 1;
    const dimW = t > T.dheemi && t < 35 ? 0.25 + 0.75 * flicker(t, 6, 18, 0.5) : 1;
    const flare = t > T.key ? 1 + 1.2 * Math.exp(-(t - T.key) * 3) : 1;
    cands.forEach((c) => c.update(t, k * dimW * flare)); chC.forEach((c) => c.update(t, dimW * flare));
    ch.rotation.z = Math.sin(t * 0.9) * 0.03; ch.rotation.x = Math.sin(t * 0.7) * 0.02;
    // curtain sways in the wind ("hawa")
    const pos = curtain.geometry.attributes.position; const wind = 0.08 + (t > T.hawa && t < 12 ? 0.25 : 0) + (t > T.hawa2 && t < 23.5 ? 0.2 : 0);
    for (let i = 0; i < pos.count; i++) { const y = cBase[i * 3 + 1]; const x = cBase[i * 3]; pos.setZ(i, cBase[i * 3 + 2] + Math.sin(t * 3 + x * 4 + y * 2) * wind * (1.2 - y / 2.4)); }
    pos.needsUpdate = true;
    // door creaks open slowly while recording, slams near the end
    let dr = 0;
    if (t > 9.1 && t < 13) dr = 0.35 * E.inOutSine(seg(t, 9.1, 12.5));
    else if (t > 33.3 && t < 35) dr = 0.55;
    else if (t > 43.3 && t < T.ab + 0.3) dr = 0.5 * (1 - E.inCubic(seg(t, 43.3, T.ab + 0.25)));
    else if (t > T.kya && t < 46.6) dr = 0.15 * E.inOutSine(seg(t, T.kya, 46.4));
    else if (t > T.key) dr = 0.6 * E.outBack(seg(t, T.key, T.key + 0.4), 1.5);
    door.rotation.y = dr;
    // shadow figures (glimpses)
    HALL.fig.userData.set(t > 45.85 && t < 46.2 ? 0.6 : t > 33.3 && t < 34.9 ? (Math.floor(t * 20) % 7 === 0 ? 0.3 : 0.95) * clamp01((t - 33.3) / 0.15) : t > T.key + 0.1 && t < T.key + 0.45 ? 0.8 : 0);
    HALL.fig2.userData.set(t > 11.5 && t < 11.75 ? 0.55 : t > 45.9 && t < 46.15 ? 0.7 : 0);
    // tripod REC + overlays
    const rec = (t > T.on && t < 6.9) || (t > 9.1 && t < 13.2) || (t > 43.3 && t < 47) ? Math.floor(t * 2) % 2 === 0 : false;
    HALL.tri.userData.rec(rec);
    
    setS(recPill, t > T.on && t < 5.1 ? pop(t, T.on, 0.25) : 0);
    const ti = t < T.chalis ? 0 : Math.min(8, Math.floor(seg(t, T.chalis, 6.6) * 8.99));
    timer.material.map = timerTex[ti]; setS(timer, t > T.chalis - 0.05 && t < 6.9 ? pop(t, T.chalis - 0.05, 0.25) : 0);
    setS(save, t > T.save - 0.05 && t < T.key ? E.outBack(seg(t, T.save - 0.05, T.save + 0.35), 2.2) * popOut(t, T.key - 0.2) : 0); save.position.y = 2.6 + bob(t, 0.08, 0.5);
    const dk = t > T.key ? ignite(t, T.key, 0.4, 11) * (0.85 + 0.15 * flicker(t, 4, 10, 0.8)) : 0;
    darr.visible = dk > 0; darrHalo.visible = dk > 0; darr.scale.setScalar(t > T.key ? 0.7 + 0.3 * E.outBack(seg(t, T.key, T.key + 0.35), 3) : 1);
    let L = 0; for (const h of [0.02, 33.4, T.key]) if (t >= h && t < h + 0.3) L = Math.max(L, (hash(Math.floor((t - h) * 30), 9) > 0.4 ? 1 : 0.2) * (1 - (t - h) / 0.3));
    lightning.intensity = L * 2.6;
  });
  return set;
}

// ---------------------------------------------------------------- SET: morning desk (laptop, chai, sunlight)
const DESK = {};
function desk() {
  const set = new Set3D({
    background: '#1a1410', fog: { color: '#2a2018', density: 0.03 },
    grade: { vignette: 0.4, vignetteColor: '#0a0604', saturation: 0.85, contrast: 1.05 },
    bloom: { strength: 0.6, radius: 0.5, threshold: 1.0 }, charTint: '#fff2e0',
  });
  set.add(world.room({ w: 6, h: 3.4, d: 6, wall: { map: world.paintedTexture({ base: '#6a5a48', count: 240, seed: 6 }), tile: 2.2 }, floor: { map: world.plankTexture({ base: '#4a3424', planks: 5 }), tile: 2 }, ceiling: { color: '#3a3026' }, open: ['front'] }));
  // window with morning light (left wall)
  const winq = world.box({ size: [0.08, 1.4, 1.6], at: [-2.97, 2.0, -0.6], material: world.glow({ color: '#ffd9a0', intensity: 1.1 }) }); set.add(winq);
  for (let k = 0; k < 3; k++) set.add(world.box({ size: [0.1, 1.4, 0.05], at: [-2.93, 2.0, -1.2 + k * 0.6], color: '#2a2018' }));
  set.add(fx.lightCone({ at: [-2.9, 2.4, -0.6], dir: [0.9, -0.45, 0.2], length: 4.5, radius: 1.1, color: '#ffd59a', opacity: 0.22, intensity: 1.2 }));
  // desk + laptop (screen faces +Z toward the hunter at z = 0.9)
  set.add(world.box({ size: [1.8, 0.06, 0.8], at: [0, 0.74, -0.2], color: '#3a2a1e' }));
  for (const x of [-0.82, 0.82]) set.add(world.box({ size: [0.06, 0.72, 0.7], at: [x, 0.36, -0.2], color: '#2a1e14' }));
  const lap = new THREE.Group(); lap.position.set(0, 0.78, -0.25); set.add(lap);
  lap.add(world.box({ size: [0.9, 0.03, 0.6], at: [0, 0, 0.05], color: '#2c2c34' }));
  const lid = new THREE.Group(); lid.position.set(0, 0.0, -0.25); lid.rotation.x = -0.25; lap.add(lid);
  lid.add(world.box({ size: [0.9, 0.58, 0.03], at: [0, 0.29, 0], color: '#2c2c34' }));
  const SCR = { w: 0.84, h: 0.5 };
  const screens = {};
  const mk = (name, draw) => { const q = sign(SCR.w, SCR.h, draw, { px: 600, at: [0, 0.29, 0.017], glowI: 0.8, order: 2 }); q.visible = false; lid.add(q); screens[name] = q; };
  mk('black', (g, w, h) => { g.fillStyle = '#050608'; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.08)'; const r = mulberry32(2); for (let i = 0; i < 400; i++) g.fillRect(r() * w, r() * h * 0.85, 2, 2); g.fillStyle = '#222'; g.fillRect(w * 0.05, h * 0.9, w * 0.9, 6); g.fillStyle = '#ff3a3a'; g.fillRect(w * 0.05, h * 0.9, w * 0.2, 6); txt(g, '08:12 / 40:00', w * 0.85, h * 0.82, h * 0.05, '#cccccc', { weight: 700 }); });
  mk('dark', (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0a1018'); gr.addColorStop(1, '#141c26'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#05070b'; g.fillRect(w * 0.4, h * 0.2, w * 0.2, h * 0.6); g.fillStyle = 'rgba(150,180,220,0.18)'; g.fillRect(w * 0.75, h * 0.2, w * 0.08, h * 0.4); drawWave(g, w, h * 0.3, { flat: 0.1, col: '#5fa8ff', seed: 4 }); txt(g, 'saans...  hawa...', w / 2, h * 0.9, h * 0.06, '#9fc8ff', { weight: 700 }); });
  mk('delete', (g, w, h) => { g.fillStyle = '#0a0d12'; g.fillRect(0, 0, w, h); rr(g, w * 0.18, h * 0.22, w * 0.64, h * 0.56, 24); g.fillStyle = '#e8e8ee'; g.fill(); txt(g, 'DELETE  haveli_raw.mp4 ?', w / 2, h * 0.38, fit(g, 'DELETE  haveli_raw.mp4 ?', h * 0.07, w * 0.58), INKC); rr(g, w * 0.26, h * 0.52, w * 0.2, h * 0.14, 14); g.fillStyle = '#ff3a3a'; g.fill(); txt(g, 'DELETE', w * 0.36, h * 0.59, h * 0.05, '#fff'); rr(g, w * 0.54, h * 0.52, w * 0.2, h * 0.14, 14); g.fillStyle = '#bbbbc4'; g.fill(); txt(g, 'CANCEL', w * 0.64, h * 0.59, h * 0.05, INKC); });
  mk('listen', (g, w, h) => { g.fillStyle = '#04080a'; g.fillRect(0, 0, w, h); drawWave(g, w, h, { flat: 0.03, spike: 0.9, col: GHOST, seed: 9 }); txt(g, '00:07', w * 0.62, h * 0.12, h * 0.07, GHOST); });
  const cursor = sign(0.08, 0.1, (g, w, h) => { g.fillStyle = '#ffffff'; g.strokeStyle = '#000'; g.lineWidth = 6; g.beginPath(); g.moveTo(4, 4); g.lineTo(w - 4, h * 0.7); g.lineTo(w * 0.45, h * 0.62); g.lineTo(w * 0.3, h - 4); g.closePath(); g.stroke(); g.fill(); }, { px: 400, at: [0.2, 0.2, 0.025], order: 4 }); lid.add(cursor);
  const scrHalo = halo('#a8c8ff', 1.6, 0.35, [0, 0.29, 0.2]); lid.add(scrHalo);
  // chai cup + steam
  set.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 14), toon('#e8e0d0')).translateX(0.6).translateY(0.83).translateZ(-0.05));
  set.add(P.embers({ center: [0.6, 0.92, -0.05], size: [0.06, 0.02, 0.06], count: 14, rise: 0.22, life: 1.6, color: '#ffffff', intensity: 0.5, mote: 0.07, seed: 6 }));
  // poster + shelf with ghost-hunting gear (EMF meter, torch)
  set.add(sign(1.0, 1.3, (g, w, h) => { g.fillStyle = '#18141a'; g.fillRect(0, 0, w, h); txt(g, 'GHOST', w / 2, h * 0.2, h * 0.11, '#e8e0d0'); txt(g, 'HUNTER', w / 2, h * 0.33, h * 0.11, '#e8e0d0'); g.fillStyle = '#05050a'; g.beginPath(); g.ellipse(w / 2, h * 0.68, w * 0.18, h * 0.24, 0, 0, 7); g.fill(); g.fillStyle = '#ff4a4a'; g.beginPath(); g.arc(w * 0.45, h * 0.6, 6, 0, 7); g.arc(w * 0.55, h * 0.6, 6, 0, 7); g.fill(); }, { px: 220, at: [1.3, 2.0, -2.96] }));
  set.add(world.box({ size: [1.2, 0.05, 0.25], at: [-1.2, 1.7, -2.85], color: '#3a2a1e' }));
  set.add(world.box({ size: [0.14, 0.24, 0.06], at: [-1.5, 1.85, -2.85], color: '#2a2a2a' }));
  set.add(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.3, 10), toon('#c9a040')).translateX(-1.0).translateY(1.78).translateZ(-2.85).rotateZ(Math.PI / 2));
  // overlays: ... , trash, ? , ShifuCut file card
  const dots = pill(0.42, 0.18, '. . .', { at: [-0.35, 1.55, 0.35], bg: '#2a2230', rim: '#cfc0e0' }); set.add(dots);
  const qm = neonText('?', { w: 0.6, h: 0.8, color: '#ffd27a', at: [0.55, 1.75, 0.6], intensity: 1.1 }); set.add(qm);
  const card = sign(0.9, 0.55, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#0c1416'; g.fill(); g.lineWidth = 8; g.strokeStyle = TEAL; g.stroke(); txt(g, 'haveli_raw.mp4', w / 2, h * 0.35, h * 0.13, '#ffffff'); txt(g, '40:00', w / 2, h * 0.68, h * 0.16, TEAL); }, { px: 300, at: [0, 1.25, -0.1], glowI: 0.75, order: 5 });
  set.add(card); DESK.card = card;
  const shifuLogo = pill(1.0, 0.3, 'ShifuCut', { at: [0, 1.95, -0.6], bg: '#0e6b62', fg: '#ffffff', rim: TEAL }); set.add(shifuLogo);
  set.add(world.ambient({ sky: '#ffe2c0', ground: '#3a2a1e', intensity: 0.55 }));
  set.add(world.sun({ from: [-6, 4, -0.6], to: [0.5, 0.8, 0], color: '#ffd59a', intensity: 0.75, area: 6, mapSize: 1024 }));
  set.add(fx.dust({ center: [-1, 2, -0.4], size: [3, 1.5, 2], count: 50, color: '#fff0d0', mote: 0.02, intensity: 1.2 }));
  set.onUpdate((t) => {
    for (const k in screens) screens[k].visible = false;
    const s = t < 9.0 ? 'black' : t < 13.2 ? 'dark' : t < 16.6 ? 'delete' : t > 27.3 && t < 33.4 ? 'listen' : 'black';
    screens[s].visible = true;
    const cu = seg(t, T.file, T.delete + 0.3); cursor.visible = s === 'delete'; cursor.position.set(lerp(0.3, -0.07, E.inOutCubic(cu)) + (t > 15.4 ? E.inOutCubic(seg(t, 15.4, 15.9)) * 0.22 : 0), 0.29 + lerp(0.15, -0.03, E.inOutCubic(cu)), 0.025);
    scrHalo.material.color.set(s === 'listen' ? GHOST : '#a8c8ff').multiplyScalar(s === 'listen' ? 0.4 + 0.3 * Math.abs(Math.sin(t * 6)) : 0.35);
    setS(dots, t > T.toh && t < 9.0 ? pop(t, T.toh, 0.3) : 0);
    setS(qm, t > T.phir && t < 16.7 ? pop(t, T.phir, 0.3) : 0); qm.rotation.z = bob(t, 0.12, 1.3);
    // file card flies out of the laptop up into the ShifuCut logo
    const cf = seg(t, T.shifu - 0.2, T.daal + 0.1);
    card.visible = t > 16.6 && t < 19.3; card.position.set(0, lerp(1.1, 1.95, E.inOutCubic(cf)), lerp(-0.1, -0.6, E.inOutCubic(cf))); card.scale.setScalar(t > 16.6 ? pop(t, 16.6, 0.3) * (1 - E.inBack(seg(t, T.dekhta + 0.2, 19.2), 2)) : 0); card.rotation.z = Math.sin(t * 4) * 0.08 * (1 - cf);
    setS(shifuLogo, t > T.shifu - 0.1 && t < 19.3 ? pop(t, T.shifu - 0.1, 0.35) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut void (teal-black, timeline, counter, phone)
function edit() {
  const set = new Set3D({
    background: '#020607', fog: { color: '#041012', density: 0.04 },
    grade: { vignette: 0.48, vignetteColor: '#000000', saturation: 0.95, contrast: 1.08 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#e0fff8',
  });
  const grid = new THREE.GridHelper(120, 60, new THREE.Color(TEAL).multiplyScalar(0.55), new THREE.Color('#0d3a36').multiplyScalar(0.9)); set.add(grid);
  // timeline of 40 minutes (24 blocks): grey silence, blue "hawa", and one red 7-second block
  const TY = 2.6, TZ = -3, N = 24, BW = 0.62;
  const RED_I = 15;
  const kinds = Array.from({ length: N }, (_, i) => (i === RED_I ? 'red' : [4, 9, 18, 21].includes(i) ? 'hawa' : 'mute'));
  const tex = {};
  const btex = (k) => tex[k] ??= world.drawnTexture(160, 160, (g, w, h) => {
    const col = { mute: '#2c3236', hawa: '#1f4f7a', red: '#ff2a3a' }[k];
    rr(g, 4, 4, w - 8, h - 8, 16); g.fillStyle = col; g.fill(); g.lineWidth = 5; g.strokeStyle = k === 'red' ? '#ffffff' : '#5a6a70'; g.stroke();
    g.strokeStyle = k === 'red' ? '#ffffff' : k === 'hawa' ? '#8fd0ff' : '#5a6468'; g.lineWidth = 4; g.beginPath();
    for (let x = 14; x < w - 14; x += 7) { const a = k === 'mute' ? 2 : k === 'hawa' ? 10 + Math.sin(x * 0.12) * 8 : (x > w * 0.45 && x < w * 0.7 ? 40 : 4); g.moveTo(x, h * 0.6 - a); g.lineTo(x, h * 0.6 + a); }
    g.stroke();
    if (k === 'hawa') txt(g, 'hawa', w / 2, h * 0.2, h * 0.16, '#cfe8ff');
    if (k === 'red') txt(g, '0:07', w / 2, h * 0.2, h * 0.18, '#ffffff');
  });
  const blocks = kinds.map((k, i) => { const m = world.quad({ size: [BW, 0.62], at: [-7.4 + i * 0.64, TY, TZ], material: k === 'red' ? world.glow({ map: btex(k), color: '#ffffff', intensity: 1.0, transparent: true }) : world.flat({ map: btex(k), transparent: true }) }); m.renderOrder = 2; set.add(m); return m; });
  const track = glowQuad(16.2, 0.9, TEAL, 0.14, { at: [0, TY, TZ - 0.05], soft: false }); set.add(track);
  const laser = glowQuad(0.1, 3.0, BLOOD, 2.4, { at: [-8, TY, TZ + 0.08] }); set.add(laser);
  const laserH = halo(BLOOD, 1.6, 0.7, [-8, TY, TZ + 0.1]); set.add(laserH);
  kinds.forEach((k, i) => { if (k !== 'red') set.add(fx.burst({ at: [-7.4 + i * 0.64, TY, TZ + 0.2], t0: (k === 'hawa' ? T.awaaz : T.kat) + (i % 6) * 0.04, count: 14, speed: 2.4, gravity: 3, life: 0.8, color: k === 'hawa' ? '#8fd0ff' : '#7a8488', mote: 0.05, intensity: 2, dir: [0, 0.3, 1], cone: 1.2, seed: 70 + i })); });
  // counter 40:00 -> 0:07
  const cnt = []; const labels = ['40:00', '31:20', '22:45', '14:10', '06:30', '01:12', '00:07'];
  labels.forEach((s) => cnt.push(world.drawnTexture(420, 130, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 40); g.fillStyle = 'rgba(4,14,16,0.9)'; g.fill(); g.lineWidth = 6; g.strokeStyle = s === '00:07' ? BLOOD : TEAL; g.stroke(); txt(g, s, w / 2, h / 2 + 4, h * 0.6, s === '00:07' ? '#ff6b6b' : '#c8fff6'); })));
  const counter = world.quad({ size: [2.4, 0.74], at: [0, 4.3, TZ + 0.3], material: world.flat({ map: cnt[0], transparent: true, depthWrite: false }) }); counter.renderOrder = 5; set.add(counter);
  // whisper waveform: 3D bars (instanced) that spike on "dheemi si awaaz"
  const NB = 48; const bars = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 1, 0.1), world.glow({ color: GHOST, intensity: 1.1 }), NB); bars.frustumCulled = false; set.add(bars);
  const ghostText = neonText('...a r j u n...', { w: 4.4, h: 0.8, color: GHOST, core: '#eafff6', at: [0, 4.6, TZ + 0.6], intensity: 0.9, italic: true }); set.add(ghostText);
  const ghostHalo = halo(GHOST, 7, 0.25, [0, 4.2, TZ - 0.6]); set.add(ghostHalo);
  // phone with the finished reel
  const phone = new THREE.Group(); phone.position.set(0, 3.3, -1.8); set.add(phone);
  phone.add(neonFrame(2.0, 3.6, { color: TEAL, intensity: 0.9 }));
  phone.add(sign(1.84, 3.44, (g, w, h) => { g.fillStyle = '#05080a'; g.fillRect(0, 0, w, h); const gr = g.createRadialGradient(w / 2, h * 0.45, 4, w / 2, h * 0.45, w * 0.6); gr.addColorStop(0, '#1a3a34'); gr.addColorStop(1, '#030606'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#000'; g.beginPath(); g.ellipse(w / 2, h * 0.5, w * 0.16, h * 0.2, 0, 0, 7); g.fill(); g.beginPath(); g.arc(w / 2, h * 0.3, w * 0.11, 0, 7); g.fill(); g.fillStyle = '#ff4a4a'; g.beginPath(); g.arc(w * 0.46, h * 0.3, 5, 0, 7); g.arc(w * 0.54, h * 0.3, 5, 0, 7); g.fill(); rr(g, w * 0.08, h * 0.06, w * 0.84, h * 0.09, 20); g.fillStyle = BLOOD; g.fill(); txt(g, 'HOOK: 0:00 - 0:07', w / 2, h * 0.105, h * 0.04, '#ffffff'); rr(g, w * 0.1, h * 0.62, w * 0.8, h * 0.08, 20); g.fillStyle = 'rgba(255,255,255,0.92)'; g.fill(); txt(g, 'kaun bola mera naam?', w / 2, h * 0.66, fit(g, 'kaun bola mera naam?', h * 0.04, w * 0.72), INKC); g.fillStyle = '#333'; g.fillRect(w * 0.08, h * 0.92, w * 0.84, 6); g.fillStyle = BLOOD; g.fillRect(w * 0.08, h * 0.92, w * 0.1, 6); }, { px: 160, at: [0, 0, -0.02], glowI: 0.6 }));
  const hookPill = pill(1.3, 0.4, 'HOOK', { at: [0, 5.35, -1.7], bg: BLOOD, rim: '#ffd0d0' }); set.add(hookPill);
  // views counter + floating comments
  const vlab = ['1.2K', '18K', '240K', '1.1M']; const vtex = vlab.map((s) => world.drawnTexture(360, 110, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 40); g.fillStyle = 'rgba(4,14,16,0.92)'; g.fill(); txt(g, `${s} views`, w / 2, h / 2 + 3, h * 0.46, '#ffffff'); }));
  const views = world.quad({ size: [1.9, 0.58], at: [0, 5.4, -1.6], material: world.flat({ map: vtex[0], transparent: true, depthWrite: false }) }); views.renderOrder = 6; set.add(views);
  const coms = [['DARR LAGA!!', BLOOD], ['kaun bola??', TEAL], ['rongte khade', '#ffd27a'], ['phir se sun raha', GHOST]].map(([s, c], i) => { const q = pill(1.25, 0.32, s, { at: [[-0.95, 0.95, -0.9, 0.9][i], 0, -1.0], bg: '#0b1214', fg: '#ffffff', rim: c }); set.add(q); return q; });
  set.add(fx.dust({ center: [0, 3, -2], size: [10, 4, 6], count: 70, color: '#bffff0', mote: 0.03, intensity: 1.0 }));
  set.add(P.embers({ center: [0, 0.3, -3], size: [12, 0.2, 6], count: 40, rise: 1.4, life: 3, color: TEAL, intensity: 1.4, mote: 0.05, seed: 12 }));
  set.add(fx.burst({ at: [0, 2.9, -1.6], t0: T.hook + 0.4, count: 60, speed: 3.2, gravity: 2, life: 1.0, color: '#ffb0b0', mote: 0.06, intensity: 2.6, dir: [0, 0.3, 1], cone: 1.1, seed: 33 }));
  set.add(world.ambient({ sky: '#7ad8c8', ground: '#04100e', intensity: 0.6 }));
  const M = new THREE.Matrix4(), V = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3();
  set.onUpdate((t) => {
    grid.position.z = (t * 1.5) % 2;
    // blocks: appear 19.3, grey cut at kat, blue shredded at awaaz, collapse to the red one, which then flies into the phone
    blocks.forEach((m, i) => {
      const k = kinds[i]; let x = -7.4 + i * 0.64, y = TY, z = TZ, s = t > 19.2 ? E.outBack(seg(t, 19.2 + i * 0.015, 19.5 + i * 0.015), 2) : 0, rz = 0;
      const tc = k === 'mute' ? T.kat : k === 'hawa' ? T.awaaz : 1e9;
      if (t > tc) { const a = t - tc - (i % 6) * 0.04; if (a > 0) { y = TY - 3.5 * a * a; x += a * (i % 2 ? 0.7 : -0.7); rz = a * 4 * (i % 2 ? 1 : -1); s *= clamp01(1.1 - a * 1.4); } }
      if (k === 'red') { const u = E.outBack(seg(t, T.sirf2, T.bache), 1.3); x = lerp(x, 0, u); y = TY + u * 0.2; s *= 1 + u * 1.6 + (t > T.saat2 && t < T.dheemi ? 0.15 * Math.max(0, Math.sin((t - T.saat2) * 7.5)) ** 8 : 0);
        if (t > T.dheemi && t < 35) { y += 0.35; s *= 1.05; }
        if (t > T.shifu2) { const v = E.inOutCubic(seg(t, T.shifu2, T.hook + 0.3)); x = lerp(0, 0, v); y = lerp(y, 3.3, v); z = lerp(TZ, -1.7, v); s *= 1 - v * 0.6; m.visible = v < 0.98; } }
      if (k !== 'red' || t < T.shifu2) m.visible = s > 0.002;
      m.position.set(x, y + bob(t, 0.03, 0.6, i * 0.1), z); m.rotation.z = rz; m.scale.setScalar(Math.max(1e-4, s));
      if (k === 'red') m.material.color.setScalar(0.9 + 0.15 * Math.sin(t * 8));
    });
    track.visible = t > 19.2 && t < T.kat + 0.6; track.scale.x = t > T.chalis2 ? Math.max(0.05, 1 - E.inOutCubic(seg(t, T.chalis2, T.bache))) : 1;
    laser.visible = (t > T.kat - 0.25 && t < T.kat + 0.35) || (t > T.awaaz - 0.25 && t < T.awaaz + 0.35);
    const lx = t < 22 ? -8 + seg(t, T.kat - 0.25, T.kat + 0.35) * 16 : -8 + seg(t, T.awaaz - 0.25, T.awaaz + 0.35) * 16; laser.position.x = lx; laserH.position.x = lx; laserH.visible = laser.visible;
    // counter
    const ci = t < T.chalis2 ? 0 : Math.min(6, Math.floor(seg(t, T.chalis2, T.bache) * 6.99)); counter.material.map = cnt[ci];
    setS(counter, t > 23.8 && t < 27.4 ? pop(t, 23.8, 0.3) : 0); counter.position.y = 4.3 + (ci === 6 ? P.squash(t, T.bache, -0.25)[1] * 0.1 - 0.1 : 0);
    // waveform bars + ghost name
    const spk = t > T.dheemi ? Math.exp(-((t - T.awaaz2 - 0.1) ** 2) / 0.5) * 1.0 + (t > T.uske && t < 35 ? 0.5 : 0) : 0;
    bars.visible = t > 27.3 && t < 35.2;
    if (bars.visible) { for (let i = 0; i < NB; i++) { const u = i / (NB - 1); const base = 0.05 + 0.05 * hash(Math.floor(t * 12) + i, 3); const h = base + spk * 2.2 * Math.exp(-((u - 0.5) ** 2) / 0.02) * (0.6 + 0.4 * hash(Math.floor(t * 15) + i * 7, 5)); V.set(-2.4 + u * 4.8, 4.25, TZ - 0.2); S.set(1, h * 2, 1); M.compose(V, Q, S); bars.setMatrixAt(i, M); } bars.instanceMatrix.needsUpdate = true; }
    ghostText.visible = t > T.awaaz2 && t < 35.1; ghostText.material.opacity = (t > T.awaaz2 ? clamp01((t - T.awaaz2) / 0.4) : 0) * (0.6 + 0.4 * flicker(t, 9, 16, 0.7)); ghostText.position.x = Math.sin(t * 1.3) * 0.15; ghostText.position.y = 4.3 + (t - T.awaaz2) * 0.06; ghostText.position.z = TZ + 0.9;
    ghostHalo.visible = t > T.dheemi && t < 35; ghostHalo.scale.setScalar(5 + 3 * spk);
    // phone + hook + views + comments
    setS(phone, t > T.hook - 0.2 ? pop(t, T.hook - 0.2, 0.4) : 0); phone.rotation.y = t > T.hook ? Math.sin((t - T.hook) * 1.2) * 0.12 : 0;
    setS(hookPill, t > T.hook + 0.35 && t < T.woh ? pop(t, T.hook + 0.35, 0.3) : 0);
    const vi = t < T.woh ? 0 : Math.min(3, Math.floor(seg(t, T.woh, T.chal + 0.4) * 3.99)); views.material.map = vtex[vi];
    setS(views, t > T.woh - 0.05 ? pop(t, T.woh - 0.05, 0.3) : 0);
    coms.forEach((q, i) => { const t0 = T.woh + 0.3 + i * 0.35; setS(q, t > t0 ? pop(t, t0, 0.3) : 0); q.position.y = 3.7 + i * 0.4 + (t > t0 ? (t - t0) * 0.15 : 0); q.rotation.z = bob(t, 0.06, 1, i); });
  });
  return set;
}

// ---------------------------------------------------------------- camera / prop helpers
const GEAR = {};
const torch = () => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.36, 12), toon('#2a2a30')); b.rotation.x = Math.PI / 2; g.add(b); const lensM = new THREE.Mesh(new THREE.CircleGeometry(0.06, 12), neon('#fff2cc', 3)); lensM.position.z = 0.19; g.add(lensM); return g; };
const _v = new THREE.Vector3(), _d = new THREE.Vector3(), _q = new THREE.Quaternion();
/** hunter holds a torch; the set's beam follows the hand and the body's facing (tilted down). */
const torchOn = (beamKey, spotKey, tilt = -0.22, on = () => true) => (ctx) => {
  const h = ctx.cast.hunter; if (!h) return;
  P.wear(h, 'R', GEAR.t ??= torch());
  const beam = BEAM[beamKey], spot = BEAM[spotKey]; if (!beam) return;
  const lit = on(ctx.t);
  h.hands.R.getWorldPosition(_v); h.root.getWorldQuaternion(_q);
  _d.set(0, tilt, 1).normalize().applyQuaternion(_q);
  beam.object.position.copy(_v); beam.object.quaternion.setFromUnitVectors(new THREE.Vector3(0, -1, 0), _d);
  beam.object.visible = lit; spot.intensity = lit ? 26 : 0; spot.position.copy(_v); spot.target.position.copy(_v).addScaledVector(_d, 6);
};
const beamOff = (k1, k2) => () => { if (BEAM[k1]) BEAM[k1].object.visible = false; if (BEAM[k2]) BEAM[k2].intensity = 0; };
const shot = (o) => ({ transition: { type: 'dissolve', frames: 5 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const creep = (amp = 0.004) => P.camFx({ shake: amp, dutch: (t) => Math.sin(t * 0.4) * 2.5 });

export default defineVideo({
  cast: {
    hunter: { size: 0.5, body: { color: '#3d4a3a', pattern: 'buttons', accent: '#232b22', width: 0.66 }, hair: { style: 'beanie', color: '#1c1c22' }, expr: 'neutral' },
  },
  sets: { outside, hall, desk, edit },

  shots: [
    // ---- A. HOOK: clock strikes two in the dark hall, shadow in the doorway
    cut({ id: 'clock', set: 'hall', start: 0,
      camera: [{ t: 0, pos: [-2.4, 3.35, -2.6], look: [-2.9, 3.5, -4.9], fov: 46, push: 0.08, arc: 0.6 }],
      update: P.camFx({ hits: [0.5], hitAmp: 0.05, dutch: -10, punch: [[0.48, 0.12, 0.16]] }),
    }),
    // ---- B. OUTSIDE: moon, gate, the hunter walks in with a torch
    cut({ id: 'gate', set: 'outside', start: 1.4,
      camera: [{ t: 1.3, pos: [1.6, 0.5, 4.5], look: [0, 3.4, -10], fov: 58, push: 0.05, arc: -1.2 }],
      update: P.chain(torchOn('out', 'outSpot', -0.05), P.camFx({ shake: 0.006, hits: [2.9], hitAmp: 0.04, punch: [[T.haveli, 0.1, 0.25]] })),
      actors: { hunter: { at: [0, 0, 2.2], face: 180, track: [...P.walk({ from: [0, 0, 2.2], to: [0, 0, -3.5], t0: 1.3, t1: 3.5, every: 5 })] } },
    }),
    // ---- C. HALL: tripod down, REC, 40 minutes time-lapse
    cut({ id: 'setup', set: 'hall', start: 3.5,
      camera: [{ t: 3.4, pos: [3.4, 1.5, 4.9], look: [-0.3, 1.0, 1.7], fov: 50, push: 0.06, arc: 1.5 }],
      update: P.chain(torchOn('hall', 'hallSpot', -0.35), P.camFx({ punch: [[T.on, 0.12, 0.18]], shake: 0.004 })),
      actors: { hunter: { at: [-0.5, 0, 2.3], face: 140, track: [{ t: 3.4, pose: ['holdLow', { headNod: 10 }], expr: 'worried' }, { t: T.on - 0.1, pose: 'pointFwd', expr: 'suspicious' }, { t: T.chhoda + 0.2, pose: ['holdLow', { headTurn: -20 }], expr: 'worried' }] } },
    }),
    cut({ id: 'timelapse', set: 'hall', start: 5.05,
      camera: [{ t: 5.0, pos: [2.6, 2.4, 4.2], look: [0.4, 1.0, 0.2], fov: 54, push: 0.05, arc: -3 }],
      update: P.chain(beamOff('hall', 'hallSpot'), P.camFx({ dutch: 6 })),
    }),
    // ---- D. MORNING DESK: nothing on the footage
    cut({ id: 'morning', set: 'desk', start: 6.85,
      camera: [{ t: 6.8, pos: [-2.6, 1.4, 1.3], look: [0.05, 1.0, -0.1], fov: 46, push: 0.06, arc: 2 }],
      update: P.camFx({ punch: [[T.nahi, 0.08, 0.2]] }),
      actors: { hunter: { at: [0, 0, 0.55], face: 180, track: [{ t: 6.8, pose: ['sit', { headNod: 4 }], expr: 'bored' }, { t: T.dekhi, pose: ['sit', { lean: 8, headNod: 8 }], expr: 'suspicious' }, { t: T.nahi, pose: ['shrug', { headTilt: -10 }], expr: 'skeptical' }] } },
    }),
    // footage POV: the dark hall as the tripod saw it (desaturated)
    cut({ id: 'footage', set: 'hall', start: 9.1,
      camera: [{ t: 9.0, pos: [0.6, 1.22, 1.3], look: [0.3, 1.5, -5], fov: 56, push: 0.02, arc: 0 }],
      update: P.chain(beamOff('hall', 'hallSpot'), P.camFx({ shake: 0.002, punch: [[T.andhera, 0.05, 0.4]] })),
      grade: { saturation: 0.3, contrast: 1.2 },
    }),
    cut({ id: 'curtain', set: 'hall', start: T.hawa - 0.1,
      camera: [{ t: 10.1, pos: [-1.6, 2.0, 1.6], look: [3.6, 2.3, -1.4], fov: 50, push: 0.04, arc: 1 }],
      update: P.chain(beamOff('hall', 'hallSpot'), P.camFx({ dutch: -8 })),
      grade: { saturation: 0.35 },
    }),
    // ---- E. DELETE? then think, then ShifuCut
    cut({ id: 'delete', set: 'desk', start: 13.15,
      camera: [{ t: 13.1, pos: [0.8, 1.45, 1.0], look: [0.0, 1.0, -0.45], fov: 46, push: 0.06, arc: -1 }],
      update: P.camFx({ punch: [[T.delete, 0.1, 0.2]] }),
      actors: { hunter: { at: [0, 0, 0.55], face: 180, track: [{ t: 13.0, pose: ['sit', { lean: 10 }], expr: 'bored' }] } },
    }),
    cut({ id: 'think', set: 'desk', start: 15.65,
      camera: [{ t: 15.6, pos: [2.0, 1.35, 2.5], look: [0, 1.2, 0.0], fov: 46, push: 0.06, arc: -2 }],
      update: P.camFx({ punch: [[T.shifu, 0.1, 0.2]] }),
      actors: { hunter: { at: [0, 0, 0.55], face: 180, track: [{ t: 15.5, pose: ['think', { headTilt: 12 }], expr: 'suspicious' }, { t: T.shifu - 0.1, pose: 'pointUp', expr: 'excited' }, { t: T.dekhta, pose: ['sit', { lean: 6 }], expr: 'smug' }] } },
    }),
    // ---- F. SHIFUCUT: cut silence, cut wind, 40:00 -> 0:07
    cut({ id: 'timeline', set: 'edit', start: 19.25,
      camera: [{ t: 19.2, pos: [-4.5, 3.4, 4.4], look: [-1, 2.6, -3], fov: 58, push: 0.05, arc: 2.5 }],
      update: P.camFx({ hits: [T.kat], hitAmp: 0.06 }),
    }),
    cut({ id: 'wind', set: 'edit', start: T.hawa2 - 0.1,
      camera: [{ t: 21.0, pos: [4.2, 3.2, 5.0], look: [0.0, 2.4, -3], fov: 56, push: 0.05, arc: -2 }],
      update: P.camFx({ hits: [T.awaaz], hitAmp: 0.05 }),
    }),
    cut({ id: 'collapse', set: 'edit', start: 23.85,
      camera: [{ t: 23.8, pos: [0, 3.4, 5.2], look: [0, 3.2, -3], fov: 58, push: 0.06, arc: 1.2 }],
      update: P.camFx({ punch: [[T.saat, 0.1, 0.2], [T.bache, 0.08, 0.2]] }),
    }),
    // ---- G. THE SEVEN SECONDS: listen, whisper, his name, the shadow
    cut({ id: 'pulse', set: 'edit', start: 27.35,
      camera: [{ t: 27.3, pos: [0.6, 2.3, 1.8], look: [0, 2.0, -3], fov: 52, push: 0.1, arc: -0.8 }],
      update: P.camFx({ shake: 0.003, dutch: (t) => -4 * seg(t, 27.3, 31) }),
    }),
    cut({ id: 'listen', set: 'desk', start: 28.55,
      camera: [{ t: 28.5, pos: [-1.9, 1.45, 1.7], look: [0.0, 1.1, -0.1], fov: 44, push: 0.07, arc: 1 }],
      update: P.camFx({ shake: 0.003 }),
      actors: { hunter: { at: [0, 0, 0.55], face: 180, track: [{ t: 28.4, pose: ['sit', { lean: 14, headNod: 10 }], expr: 'suspicious' }, { t: T.nahi2, pose: ['sit', { lean: 18, headNod: 12 }], expr: 'worried' }] } },
    }),
    cut({ id: 'whisper', set: 'edit', start: 31.2,
      camera: [{ t: 31.1, pos: [-0.4, 2.4, 3.6], look: [0, 2.3, -3], fov: 56, push: 0.12, arc: 0.8 }],
      update: P.camFx({ zoom: [[T.dheemi, 33.3, 1.3]], dutch: 6, shake: 0.004 }),
    }),
    cut({ id: 'shadow', set: 'hall', start: 33.3,
      camera: [{ t: 33.25, pos: [-0.7, 1.5, 3.3], look: [0.2, 1.6, -5], fov: 46, push: 0.04, arc: 0 }],
      update: P.chain(beamOff('hall', 'hallSpot'), P.camFx({ hits: [T.uske + 0.05], hitAmp: 0.08, punch: [[T.naam, 0.18, 0.3]], dutch: -6 })),
      grade: { saturation: 0.25, contrast: 1.25 },
    }),
    cut({ id: 'freeze', set: 'desk', start: 34.55,
      camera: [{ t: 34.5, pos: [-1.5, 1.3, 2.7], look: [0, 1.2, 0.5], fov: 40, push: 0.05, arc: 0 }],
      update: P.camFx({ zoom: [[34.5, 35.2, 1.25]] }),
      actors: { hunter: { at: [0, 0, 0.55], face: 160, track: P.react('shock', 34.5, { dur: 0.7 }) } },
    }),
    // ---- H. HOOK: the 7 seconds become the first second of the reel
    cut({ id: 'hookfly', set: 'edit', start: 35.2,
      camera: [{ t: 35.1, pos: [2.2, 3.4, 3.8], look: [0, 2.8, -2.5], fov: 56, push: 0.06, arc: -2 }],
      update: P.camFx({ hits: [T.hook + 0.4], hitAmp: 0.06, punch: [[T.pehla, 0.1, 0.2]] }),
    }),
    cut({ id: 'viral', set: 'edit', start: T.woh - 0.05,
      camera: [{ t: 39.7, pos: [-1.6, 3.0, 2.8], look: [0, 3.2, -1.7], fov: 56, push: 0.06, arc: 2.5 }],
    }),
    // ---- I. THE HAVELI IS STILL EMPTY
    cut({ id: 'empty', set: 'outside', start: 42.05,
      camera: [{ t: 42.0, pos: [0, 1.0, 3], look: [0, 4.5, -14], fov: 56, push: 0.08, arc: 0.8 }],
      update: P.chain(beamOff('out', 'outSpot'), P.camFx({ shake: 0.003, punch: [[T.haveli2, 0.06, 0.6]] })),
    }),
    cut({ id: 'emptyHall', set: 'hall', start: 43.4,
      camera: [{ t: 43.35, pos: [2.8, 1.6, 4.4], look: [-0.2, 1.3, -2.5], fov: 54, push: 0.06, arc: -1.5 }],
      update: P.chain(beamOff('hall', 'hallSpot'), P.camFx({ hits: [T.ab + 0.25], hitAmp: 0.05, dutch: 5 })),
    }),
    cut({ id: 'corridor', set: 'hall', start: 45.1,
      camera: [{ t: 45.0, pos: [0.1, 1.6, 2.4], look: [0, 1.6, -6], fov: 52, push: 0.14, arc: 0 }],
      update: P.chain(beamOff('hall', 'hallSpot'), P.camFx({ dutch: (t) => 4 * seg(t, 45, 46.6), shake: 0.002 })),
      grade: { saturation: 0.45 },
    }),
    // ---- J. CTA: ghostly SAVE, then DARR ignites over the door
    shot({ id: 'save', set: 'hall', start: 46.6,
      camera: [{ t: 46.5, pos: [-0.9, 1.6, 3.7], look: [0, 2.8, -3], fov: 56, push: 0.05, arc: -1.2 }],
      update: P.chain(beamOff('hall', 'hallSpot'), P.camFx({ hits: [T.save + 0.3], hitAmp: 0.03 })),
    }),
    cut({ id: 'key', set: 'hall', start: 48.3,
      camera: [{ t: 48.2, pos: [0, 1.4, 2.6], look: [0, 3.6, -4.8], fov: 58, push: 0.05, arc: 1 },
        { t: T.key - 0.1, frames: 14, pos: [0, 2.0, 1.4], look: [0, 4.2, -4.8], fov: 60, push: 0.05, arc: -1, ease: 'outCubic' }],
      update: P.chain(beamOff('hall', 'hallSpot'), P.camFx({ hits: [T.key + 0.05], hitAmp: 0.08 })),
    }),
  ],

  fx: [
    fx.flash({ t: 0.02, frames: 3, strength: 0.45, bloom: 0.5, color: '#dfe8ff' }),
    fx.flash({ t: 2.9, frames: 3, strength: 0.35, bloom: 0.4, color: '#dfe8ff' }),
    fx.flash({ t: T.kat, frames: 3, strength: 0.25, bloom: 0.4, color: '#ffd0d0' }),
    fx.flash({ t: T.uske + 0.05, frames: 2, strength: 0.5, bloom: 0.5, color: '#ffffff' }),
    fx.flash({ t: 42.1, frames: 3, strength: 0.3, bloom: 0.4, color: '#dfe8ff' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.5, bloom: 0.7, color: '#ffd0d0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 26, sections: [{ t: 0, gainDb: -8 }, { t: 19.2, gainDb: -3 }, { t: 27.3, gainDb: -16 }, { t: 35.2, gainDb: -4 }, { t: 42, gainDb: -12 }, { t: T.key - 0.1, gainDb: 0 }] },
    sfx: [
      { t: 0.5, file: 'audio/bell.wav', peakDb: -10 },
      { t: 0.02, file: 'audio/thud.wav', peakDb: -16 },
      { t: 1.4, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: 2.9, file: 'audio/boom.wav', peakDb: -18 },
      { t: T.on, file: 'audio/click.wav', peakDb: -16 },
      { t: T.chalis, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: 6.85, file: 'audio/ding.wav', peakDb: -24 },
      { t: T.nahi, file: 'audio/fail.wav', peakDb: -24 },
      { t: 9.1, file: 'audio/whoosh.wav', peakDb: -22 },
      { t: 11.5, file: 'audio/thud.wav', peakDb: -22 },
      { t: T.delete, file: 'audio/click.wav', peakDb: -18 },
      { t: T.shifu, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.daal, file: 'audio/poof.wav', peakDb: -20 },
      { t: T.kat, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.awaaz, file: 'audio/snip.wav', peakDb: -16 },
      { t: T.bache, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.saat2, file: 'audio/thud.wav', peakDb: -20 },
      { t: T.saat2 + 0.85, file: 'audio/thud.wav', peakDb: -22 },
      { t: T.uske + 0.05, file: 'audio/hit.wav', peakDb: -10 },
      { t: 34.55, file: 'audio/punch.wav', peakDb: -18 },
      { t: T.hook + 0.4, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.woh, file: 'audio/bubble.wav', peakDb: -22 },
      { t: 42.1, file: 'audio/boom.wav', peakDb: -18 },
      { t: T.ab + 0.25, file: 'audio/thud.wav', peakDb: -14 },
      { t: 45.9, file: 'audio/whoosh.wav', peakDb: -22 },
      { t: T.save + 0.1, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -11 },
      { t: T.key + 0.15, file: 'audio/hit.wav', peakDb: -16 },
    ],
  },
});
