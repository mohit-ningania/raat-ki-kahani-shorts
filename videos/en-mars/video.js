// en-mars: "Day 214 on Mars" (keyword MARS). Original sci-fi short. English VO, 46.8 s.
// Commander Rivera records 3 hours, Earth has room for 30 seconds; ShifuCut cuts silences and ums,
// "the sunset here is blue, and it made me miss your faces" becomes the hook; sent; 10 million watch.
// Built on ../_pro/pro.js, follows ../_pro/QUALITY.md (calm text, capped glow, faces clear).
//   node engine/render.mjs videos/en-mars --snap 0.3,2,5
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, seg, E, setS, bob, sign, txt, rr, fit, toon, clamp01, lerp } = P;
// glow budget (QUALITY.md 3)
const neon = (c, I = 1.0) => P.neon(c, Math.min(I, 1.3));
const neonFrame = (w, h, o = {}) => P.neonFrame(w, h, { ...o, intensity: Math.min(o.intensity ?? 0.8, 0.9) });
const halo = (c, size = 1, I = 1, at) => P.halo(c, Math.min(size, 1.2), Math.min(I, 0.8), at);
const glowQuad = (w, h, c, I = 0.8, o) => P.glowQuad(w, h, c, Math.min(I, 0.9), o);

// ---------------------------------------------------------------- word times (words.json)
const T = {
  day: 0.0, fourteen: 1.12, on: 1.68, mars: 1.92, commander: 3.04, rivera: 3.64, recorded: 4.2, three: 4.64, hours: 5.04, today: 5.92,
  and: 6.72, earth: 6.88, room: 7.88, thirty: 8.32, seconds: 8.72,
  every: 9.92, message: 10.24, twenty: 11.04, minutes: 11.36, arrive: 11.84, so: 12.68, second: 13.28, count: 14.16,
  she: 15.28, dust: 16.08, storm: 16.4, broken: 17.2, drill: 17.44, sunset: 18.4, turns: 19.12, blue: 19.44, here: 19.92,
  then: 20.8, whole: 21.36, recording: 21.64, goes: 22.08, shifu: 22.56,
  long: 23.96, silences: 24.16, cut1: 25.12, ums: 26.0, cut2: 26.88,
  her: 27.68, best: 27.92, line: 28.24, q1: 28.96, blueQ: 30.0, q2: 30.6, q3: 31.24, faces: 31.6, becomes: 32.48, hook: 33.04,
  thirty2: 34.0, captions: 35.2, on2: 35.68, sent: 36.4, twenty2: 37.52, later: 38.08, ten: 38.84, million: 39.12, people: 39.52, watching: 40.56,
  if: 41.68, mars2: 42.32, what: 43.12, thirty3: 43.76, say: 44.48, comment: 45.4, key: 45.92, end: 46.8,
};

const RUST = '#c4552d', ORANGE = '#ff7a2f', BLUE = '#5aa8ff', ICE = '#bfe4ff', YEL = '#ffd23f', RED = '#ff3b4a', GREEN = '#2fd16f', VIO = '#7c5cff', INKC = '#141428', GREY = '#6a6676';

// ---------------------------------------------------------------- 2D drawings
function card(w, h, bg, fg, label, { at = [0, 0, 0], sub, rim = '#ececf2', order = 4, rot } = {}) {
  if (fg === '#ffffff') fg = '#ececf2';
  return sign(w, h, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, H * 0.18); g.fillStyle = rim; g.fill();
    rr(g, 18, 18, W - 36, H - 36, H * 0.15); g.fillStyle = bg; g.fill();
    if (sub) { txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.4, W * 0.84), fg); txt(g, sub, W / 2, H * 0.76, fit(g, sub, H * 0.2, W * 0.8), fg); }
    else txt(g, label, W / 2, H / 2 + 4, fit(g, label, H * 0.55, W * 0.84), fg);
  }, { px: Math.max(240, 120 / h), at, order, rot });
}
function drawSunsetScene(g, w, h, { caption = '' } = {}) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1d1830'); gr.addColorStop(0.55, '#5a4e78'); gr.addColorStop(0.72, '#8fb8e8'); gr.addColorStop(0.75, '#7a3a26'); gr.addColorStop(1, '#4a2418');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const sg = g.createRadialGradient(w * 0.6, h * 0.66, 0, w * 0.6, h * 0.66, w * 0.3); sg.addColorStop(0, '#f2f8ff'); sg.addColorStop(0.15, '#cfe6ff'); sg.addColorStop(0.5, 'rgba(110,170,240,0.45)'); sg.addColorStop(1, 'rgba(110,170,240,0)');
  g.fillStyle = sg; g.fillRect(0, 0, w, h * 0.74);
  g.fillStyle = '#5c2a1a'; g.beginPath(); g.moveTo(0, h * 0.76); g.lineTo(w * 0.25, h * 0.7); g.lineTo(w * 0.45, h * 0.75); g.lineTo(w * 0.8, h * 0.69); g.lineTo(w, h * 0.74); g.lineTo(w, h); g.lineTo(0, h); g.fill();
  // astronaut silhouette
  g.fillStyle = '#efe8dd'; g.strokeStyle = INKC; g.lineWidth = Math.max(4, w * 0.01);
  g.beginPath(); g.arc(w * 0.3, h * 0.58, w * 0.06, 0, 7); g.fill(); g.stroke();
  rr(g, w * 0.25, h * 0.635, w * 0.1, h * 0.13, w * 0.03); g.fill(); g.stroke();
  if (caption) { rr(g, w * 0.08, h * 0.84, w * 0.84, h * 0.1, h * 0.04); g.fillStyle = '#ffffff'; g.fill(); txt(g, caption, w / 2, h * 0.89, fit(g, caption, h * 0.055, w * 0.78), INKC); }
}
function drawWave(g, x0, y0, w, h, color, seed, flat = false) {
  const r = mulberry32(seed); g.strokeStyle = color; g.lineCap = 'round'; g.lineWidth = Math.max(6, w / 40);
  for (let x = x0 + w * 0.05; x < x0 + w * 0.95; x += w / 22) { const a = flat ? 3 : h * (0.1 + 0.4 * Math.abs(Math.sin(x * 0.04 + seed)) * (0.4 + 0.6 * r())); g.beginPath(); g.moveTo(x, y0 + h / 2 - a); g.lineTo(x, y0 + h / 2 + a); g.stroke(); }
}

// ---------------------------------------------------------------- Rivera's suit gear (bubble helmet + life-support pack)
const GEAR = {};
function ride(ch, obj, at) {
  let holder = obj.userData._rh; if (!holder) { holder = new THREE.Group(); obj.userData._rh = holder; holder.add(obj); }
  holder.scale.setScalar(1 / ch.size); if (holder.parent !== ch.root) ch.root.add(holder);
  obj.position.set(...at);
}
function bubble() {
  const g = new THREE.Group();
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.37, 32, 20), new THREE.MeshBasicMaterial({ color: '#d8f0ff', transparent: true, opacity: 0.13, depthWrite: false }));
  glass.renderOrder = 6; g.add(glass);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 40), toon('#d9d4cc')); rim.rotation.x = Math.PI / 2; rim.position.y = -0.24; g.add(rim);
  const shine = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.012, 6, 24, 0.9), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false }));
  shine.position.set(0, 0.02, 0.06); shine.rotation.set(0, -0.5, 1.9); shine.renderOrder = 7; g.add(shine);
  g.position.y = 0.03;
  return g;
}
function pack() {
  const g = new THREE.Group();
  g.add(world.box({ size: [0.4, 0.5, 0.16], color: '#e6e1d8' }));
  g.add(world.box({ size: [0.42, 0.07, 0.18], at: [0, 0.15, 0], color: ORANGE }));
  const ant = world.box({ size: [0.025, 0.4, 0.025], at: [0.18, 0.5, 0], color: '#8a8a96' }); g.add(ant);
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), neon(RED, 1.0)); tip.position.set(0.18, 0.72, 0); g.add(tip);
  return g;
}
const suitUp = (ctx) => {
  const c = ctx.cast.rivera; if (!c) return;
  P.wear(c, 'head', GEAR.b ??= bubble()); GEAR.b.visible = true;
  
};
const suitOff = (ctx) => { if (GEAR.b) GEAR.b.visible = false; if (GEAR.p) GEAR.p.visible = false; };

// ---------------------------------------------------------------- SET: Mars surface (day, or blue dusk)
function marsSet(dusk) {
  const set = new Set3D({
    background: dusk ? '#2a2236' : '#d99a6c',
    fog: { color: dusk ? '#3a2e44' : '#d4946a', density: dusk ? 0.018 : 0.014 },
    grade: { vignette: dusk ? 0.36 : 0.26, vignetteColor: dusk ? '#0a0614' : '#3a1408', saturation: 1.06, contrast: 1.04 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: dusk ? '#e6ecff' : '#fff4ea',
  });
  set.add(world.sky(dusk ? { top: '#17142a', bottom: '#6f7fb0', clouds: 0 } : { top: '#b8714a', bottom: '#f0b888', clouds: 14, cloudColor: '#f6c9a4' }));
  set.add(world.hills({ count: 13, radius: 48, color: dusk ? '#4a2418' : '#a9492a', height: 7, seed: 6 }));
  set.add(world.ground({ radius: 90, map: world.paintedTexture({ base: dusk ? '#7a3a24' : '#b9532d', count: 600, seed: 3 }), tile: 6 }));
  const rr0 = mulberry32(12);
  for (let i = 0; i < 46; i++) {
    const s = 0.12 + rr0() * 0.45, a = rr0() * 6.28, d = 3 + rr0() * 22;
    const x = Math.cos(a) * d, z = Math.sin(a) * d - 2; if (Math.abs(x) < 2.6 && z > -3 && z < 6) continue;
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), toon(dusk ? '#5a2a1c' : '#8a3a22')); m.position.set(x, s * 0.4, z); m.rotation.set(rr0() * 3, rr0() * 3, 0); m.castShadow = true; set.add(m);
  }
  // habitat dome + module + solar panels
  const hab = new THREE.Group(); hab.position.set(-4.2, 0, -6.5); set.add(hab);
  hab.add(new THREE.Mesh(new THREE.SphereGeometry(2.3, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), toon('#ebe6de')));
  hab.add(world.box({ size: [2.6, 1.5, 1.6], at: [2.4, 0.75, 0.6], color: '#d8d2c8' }));
  for (let k = 0; k < 4; k++) { const wq = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), neon('#ffcf8a', 0.9)); const a = -0.9 + k * 0.6; wq.position.set(Math.sin(a) * 2.06, 1.0, Math.cos(a) * 2.06); wq.lookAt(Math.sin(a) * 5, 1.0, Math.cos(a) * 5); hab.add(wq); }
  hab.add(world.box({ size: [0.9, 1.1, 0.05], at: [2.4, 0.6, 1.42], color: '#6a6676' }));
  const panelTex = world.drawnTexture(256, 160, (g, w, h) => { g.fillStyle = '#1f2a5a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a7ac8'; g.lineWidth = 5; for (let x = 0; x <= w; x += w / 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); } for (let y = 0; y <= h; y += h / 3) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); } });
  for (const [x, z] of [[3.5, -8], [5.6, -7.2], [7.6, -6.4]]) { const p = world.quad({ size: [1.8, 1.1], at: [x, 0.95, z], rot: [-0.9, -0.35, 0], material: world.toon({ map: panelTex }) }); set.add(p); set.add(world.box({ size: [0.06, 0.9, 0.06], at: [x, 0.45, z], color: '#8a8a96' })); }
  // rover (rolls in during the hook)
  const rover = new THREE.Group(); set.add(rover);
  rover.add(world.box({ size: [1.9, 0.42, 1.1], at: [0, 0.68, 0], color: '#ece7df' }));
  rover.add(world.box({ size: [1.0, 0.36, 0.9], at: [-0.25, 1.06, 0], color: '#d6d0c6' }));
  rover.add(world.box({ size: [1.92, 0.08, 1.12], at: [0, 0.5, 0], color: ORANGE }));
  const wheels = [];
  for (const x of [-0.7, 0, 0.7]) for (const z of [-0.62, 0.62]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.2, 18), toon('#2a2630')); wh.rotation.x = Math.PI / 2; wh.position.set(x, 0.27, z); rover.add(wh); wheels.push(wh); }
  const mast = world.box({ size: [0.06, 0.9, 0.06], at: [0.6, 1.3, 0], color: '#8a8a96' }); rover.add(mast);
  const dish = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 10, 0, Math.PI * 2, 0, 1.0), toon('#f2eee6')); dish.material.side = THREE.DoubleSide; dish.position.set(0.6, 1.8, 0); dish.rotation.set(-0.5, 0, 0.3); rover.add(dish);
  P.ink(rover, 0.02);
  const ROVER = [1.9, 0, -0.9];
  const dustKick = P.embers({ center: [0, 0.2, 0], size: [1.8, 0.2, 1.2], count: 50, rise: 0.4, life: 1.2, color: '#e8a070', intensity: 0.9, mote: 0.09, seed: 5 });
  rover.add(dustKick.object);
  // crate seat (dusk) and drill rig
  set.add(world.box({ size: [0.6, 0.42, 0.6], at: [-0.6, 0.21, 0.4], color: '#cfc6b8' }));
  const drill = new THREE.Group(); drill.position.set(3.6, 0, -3.2); set.add(drill);
  for (const a of [0, 2.1, 4.2]) { const l = world.box({ size: [0.07, 2.6, 0.07], at: [Math.sin(a) * 0.45, 1.2, Math.cos(a) * 0.45], color: '#d8d2c8' }); l.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); drill.add(l); }
  drill.add(world.box({ size: [0.5, 0.3, 0.5], at: [0, 2.5, 0], color: ORANGE }));
  const pipe = new THREE.Group(); pipe.position.y = 2.4; drill.add(pipe);
  pipe.add(world.box({ size: [0.12, 2.3, 0.12], at: [0, -1.15, 0], color: '#9a96a6' }));
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 8), neon(RED, 1.1)); beacon.position.set(0, 2.72, 0); drill.add(beacon);
  P.ink(drill, 0.015);
  set.add(fx.burst({ at: [3.6, 0.6, -3.0], t0: T.broken + 0.05, count: 50, speed: 3.2, gravity: 6, life: 0.8, color: '#ffc070', mote: 0.05, intensity: 1.5, dir: [0, 1, 0.4], cone: 0.9, seed: 21 }));
  const smoke = P.embers({ center: [3.6, 0.4, -3.0], size: [0.4, 0.1, 0.4], count: 30, rise: 0.6, life: 1.6, color: '#8a7a74', intensity: 0.7, mote: 0.18, seed: 8 }); set.add(smoke);
  // wind-blown dust: light all the time, heavy in the storm
  const breeze = P.rain({ center: [0, 2.5, 0], size: [16, 5, 14], count: 260, speed: 2.2, len: 0.5, tilt: 3.0, color: '#ffd2a8', intensity: 0.55, seed: 4 }); set.add(breeze);
  const storm = P.rain({ center: [0, 2.5, 1], size: [14, 5, 12], count: 1500, speed: 5, len: 0.9, tilt: 3.2, color: '#ffb27a', intensity: 0.75, seed: 9 }); set.add(storm);
  // sun: tiny pale disc by day, blue-haloed disc at dusk (unlit canvas, never above 1.0)
  const sunQ = sign(dusk ? 24 : 16, dusk ? 24 : 16, (g, w, h) => {
    const rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    if (dusk) { rg.addColorStop(0, '#f4f9ff'); rg.addColorStop(0.07, '#e6f2ff'); rg.addColorStop(0.1, 'rgba(160,205,255,0.85)'); rg.addColorStop(0.35, 'rgba(90,150,235,0.35)'); rg.addColorStop(1, 'rgba(90,150,235,0)'); }
    else { rg.addColorStop(0, '#fff4e4'); rg.addColorStop(0.05, '#fff0dc'); rg.addColorStop(0.09, 'rgba(255,230,200,0.3)'); rg.addColorStop(1, 'rgba(255,230,200,0)'); }
    g.fillStyle = rg; g.fillRect(0, 0, w, h);
  }, { px: 24, at: dusk ? [-9, 3.0, -46] : [12, 26, -50], order: -5 });
  sunQ.material.fog = false; set.add(sunQ);
  // signs
  const day214 = sign(2.6, 1.15, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h * 0.2); g.fillStyle = '#ececf2'; g.fill(); rr(g, 24, 24, w - 48, h - 48, h * 0.16); g.fillStyle = INKC; g.fill(); txt(g, 'DAY', w * 0.25, h * 0.52, h * 0.34, ORANGE); txt(g, '214', w * 0.64, h * 0.52, h * 0.56, '#ffffff', { stroke: ORANGE, sw: 10 }); }, { px: 300, at: [0.2, 3.15, -1.2], order: 5 });
  const onMars = card(2.4, 0.66, ORANGE, '#ffffff', 'ON MARS', { at: [-0.6, 2.9, -1.15] });
  const nameTag = card(0.95, 0.28, INKC, '#ffffff', 'CMDR. RIVERA', { at: [0, 0, 0], rim: ORANGE });
  const stormCard = card(1.5, 0.44, '#e9dccb', INKC, 'DUST STORM', { rim: INKC });
  const drillCard = card(1.6, 0.44, RED, '#ffffff', 'BROKEN DRILL');
  const sentCard = card(1.3, 0.48, GREEN, INKC, 'SENT');
  const askCard = card(1.9, 0.72, INKC, '#ffffff', 'YOUR 30 SECONDS?', { sub: 'WHAT WOULD THEY SAY?', rim: BLUE });
  const endCard = sign(2.3, 1.4, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, 60); g.fillStyle = '#ececf2'; g.fill(); rr(g, 26, 26, w - 52, h - 52, 46); g.fillStyle = INKC; g.fill(); txt(g, 'COMMENT', w / 2, h * 0.27, h * 0.15, '#ffffff'); }, { px: 260, order: 5 });
  const marsWord = sign(1.9, 0.62, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h * 0.3); g.fillStyle = ORANGE; g.fill(); txt(g, 'MARS', w / 2, h / 2 + 4, h * 0.62, '#ffffff', { stroke: INKC, sw: 14 }); }, { px: 300, order: 6 });
  [day214, onMars, nameTag, stormCard, drillCard, sentCard, askCard, endCard, marsWord].forEach((q) => set.add(q));
  // upload beam from the rover dish (dusk, "Sent")
  const beam = glowQuad(0.28, 14, ICE, 0.7, { at: [0, 0, 0] }); set.add(beam);
  const beamRing = fx.ring({ at: [ROVER[0] + 0.6, 1.95, ROVER[2]], rot: [-Math.PI / 2, 0, 0], t0: T.sent, frames: 8, r0: 0.2, r1: 1.4, color: ICE, intensity: 1.1 }); set.add(beamRing);
  set.add(P.confetti({ at: [0, 3.6, 0.6], t0: T.key + 0.05, count: 140, speed: 4.2, gravity: 3, life: 1.2, colors: [ORANGE, '#ffffff', BLUE, YEL], seed: 19 }));
  set.add(fx.burst({ at: [0.2, 3.1, -1.0], t0: 0.02, count: 50, speed: 3, gravity: 3, life: 0.8, color: '#ffd0a0', mote: 0.06, intensity: 1.4, dir: [0, 0.3, 1], cone: 1.2, seed: 3 }));
  // light
  set.add(world.ambient({ sky: dusk ? '#8a90d0' : '#ffd8b8', ground: dusk ? '#3a2030' : '#8a3a22', intensity: dusk ? 0.5 : 0.55 }));
  set.add(world.sun({ from: dusk ? [-8, 4, -14] : [7, 12, 6], to: [0, 0, 0], color: dusk ? '#b8d4ff' : '#fff0dc', intensity: dusk ? 0.38 : 0.42, area: 12, mapSize: 1024 }));

  set.onUpdate((t) => {
    // rover rolls in during the hook, parks by 1.6 s
    const ru = dusk ? 1 : E.outCubic(seg(t, -0.4, 1.6));
    rover.position.set(lerp(-6, ROVER[0], ru), 0, ROVER[2]); wheels.forEach((w) => { w.rotation.y = -ru * 14; });
    dustKick.object.visible = !dusk && t < 2.0;
    // storm
    const st = !dusk && t > 15.0 && t < 17.0 ? 1 : 0;
    storm.object.visible = st > 0; breeze.object.visible = !st;
    set.scene.fog.density = dusk ? 0.018 : st ? 0.05 : 0.014;
    // drill breaks
    const br = E.outBack(seg(t, T.broken, T.broken + 0.35), 2);
    pipe.rotation.z = t > T.broken && !dusk ? 0.35 * br : 0; pipe.position.y = t > T.broken && !dusk ? 2.4 - 0.25 * br : 2.4;
    pipe.children[0].rotation.y = t < T.broken ? t * 12 : 0;
    smoke.object.visible = !dusk && t > T.broken && t < 18.3;
    // signs
    const d = t < 1.62 ? P.pop(t, -0.14, 0.32) : 0; setS(day214, !dusk ? d : 0); day214.rotation.z = bob(t, 0.02, 0.7);
    setS(onMars, !dusk && t > 1.5 && t < 3.0 ? pop(t, T.mars - 0.04, 0.3) : 0);
    setS(nameTag, !dusk && t > 2.9 && t < 4.2 ? pop(t, T.commander, 0.3) : 0); nameTag.position.set(0.35, 2.12 + bob(t, 0.015, 0.6), -0.4);
    setS(stormCard, !dusk && t > 15.2 && t < 17.0 ? pop(t, T.dust, 0.3) : 0); stormCard.position.set(0.35, 2.55 + bob(t, 0.03, 1.3), -0.4); stormCard.rotation.z = bob(t, 0.05, 1.7);
    setS(drillCard, !dusk && t > 17.0 && t < 18.3 ? pop(t, T.broken + 0.05, 0.28, 3) : 0); drillCard.position.set(3.7, 3.1, -2.4); drillCard.rotation.z = -0.06;
    const bu = seg(t, T.sent, T.sent + 0.5);
    beam.visible = dusk && t > T.sent - 0.02 && t < 37.6; beam.scale.y = Math.max(0.01, E.outCubic(bu)); beam.position.set(ROVER[0] + 0.6, 2.0 + 7 * E.outCubic(bu), ROVER[2]);
    beamRing.object.visible = dusk && t > 36 && t < 37.6;
    setS(sentCard, dusk && t > 36 && t < 37.6 ? pop(t, T.sent + 0.05, 0.3, 3) : 0); sentCard.position.set(ROVER[0] - 0.3, 2.7, ROVER[2] + 0.5);
    setS(askCard, dusk && t > 41.5 && t < 45.3 ? pop(t, T.thirty3 - 0.05, 0.32) : 0); askCard.position.set(0.05, 2.85 + bob(t, 0.02, 0.5), 0.0);
    setS(endCard, dusk && t > 45.2 ? pop(t, T.comment - 0.05, 0.3) : 0); endCard.position.set(0.05, 3.0, -0.1);
    setS(marsWord, dusk && t > 45.2 ? pop(t, T.key, 0.3, 3) : 0); marsWord.position.set(0.05, 2.83, -0.05); marsWord.rotation.z = t > T.key ? bob(t, 0.03, 0.8) : 0;
  });
  return set;
}

// ---------------------------------------------------------------- SET: habitat interior
function hab() {
  const set = new Set3D({
    background: '#202432', fog: { color: '#252a3a', density: 0.02 },
    grade: { vignette: 0.3, vignetteColor: '#0a0c18', saturation: 1.05 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#fff8f0',
  });
  set.add(world.room({ w: 7, h: 3.4, d: 7, wall: { map: world.drawnTexture(256, 256, (g, w, h) => { g.fillStyle = '#cfd3da'; g.fillRect(0, 0, w, h); g.strokeStyle = '#aab0bc'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#9aa0ae'; for (const [x, y] of [[24, 24], [w - 24, 24], [24, h - 24], [w - 24, h - 24]]) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } }), tile: 1.4 }, floor: { map: world.tileTexture({ base: '#7c828e', n: 4 }), tile: 2.5 }, ceiling: { color: '#b8bcc6' }, open: ['front'] }));
  // porthole with Mars outside
  const port = new THREE.Group(); port.position.set(-1.9, 2.05, -3.44); set.add(port);
  port.add(sign(1.3, 1.3, (g, w, h) => { g.save(); g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.clip(); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#c07a50'); gr.addColorStop(0.62, '#f0b888'); gr.addColorStop(0.63, '#a8482a'); gr.addColorStop(1, '#7a3220'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#8a3a22'; g.beginPath(); g.moveTo(0, h * 0.64); g.lineTo(w * 0.3, h * 0.55); g.lineTo(w * 0.55, h * 0.62); g.lineTo(w, h * 0.56); g.lineTo(w, h); g.lineTo(0, h); g.fill(); g.restore(); }, { px: 220, at: [0, 0, 0.03], order: 2 }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.08, 12, 40), toon('#8a8f9c')); ring.position.z = 0.06; port.add(ring);
  // uplink wall screen (portrait layout: recorded vs room on Earth)
  const scr = new THREE.Group(); scr.position.set(1.25, 1.85, -3.43); set.add(scr);
  scr.add(world.box({ size: [1.62, 2.3, 0.06], at: [0, 0, -0.02], color: '#2a2e3a' }));
  scr.add(sign(1.5, 2.18, (g, w, h) => {
    g.fillStyle = '#0e1426'; g.fillRect(0, 0, w, h);
    txt(g, 'UPLINK TO EARTH', w / 2, h * 0.08, fit(g, 'UPLINK TO EARTH', h * 0.06, w * 0.86), '#9fc4ff');
    txt(g, 'RECORDED', w / 2, h * 0.2, h * 0.055, '#ffffff');
    txt(g, 'ROOM ON EARTH', w / 2, h * 0.6, fit(g, 'ROOM ON EARTH', h * 0.055, w * 0.86), '#ffffff');
    rr(g, w * 0.08, h * 0.26, w * 0.84, h * 0.22, 14); g.fillStyle = '#3a1e26'; g.fill();
    rr(g, w * 0.08, h * 0.66, w * 0.84, h * 0.22, 14); g.fillStyle = '#16302a'; g.fill();
  }, { px: 300, at: [0, 0, 0.03], glowI: 0.55, order: 2 }));
  const barRed = sign(1.26, 0.46, (g, w, h) => { rr(g, 2, 2, w - 4, h - 4, 14); g.fillStyle = RED; g.fill(); txt(g, '3 HOURS', w / 2, h / 2 + 2, fit(g, '3 HOURS', h * 0.5, w * 0.8), '#ececf2'); }, { px: 300, order: 3 });
  barRed.position.set(0, 0.29, 0.05); scr.add(barRed);
  const barGreen = sign(0.05, 0.46, (g, w, h) => { g.fillStyle = GREEN; g.fillRect(0, 0, w, h); }, { px: 300, order: 3 });
  barGreen.position.set(-0.63 + 0.025, -0.58, 0.05); scr.add(barGreen);
  const thirty = card(0.95, 0.4, GREEN, INKC, '30 SEC', { order: 5 }); thirty.position.set(0.1, -0.58, 0.12); scr.add(thirty);
  // tripod camera + REC
  const tri = new THREE.Group(); tri.position.set(-0.75, 0, -0.85); tri.rotation.y = Math.PI - 0.6; set.add(tri);
  for (const a of [0, 2.1, 4.2]) { const l = world.box({ size: [0.04, 1.3, 0.04], at: [Math.sin(a) * 0.2, 0.62, Math.cos(a) * 0.2], color: '#20202a' }); l.rotation.set(Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25); tri.add(l); }
  tri.add(world.box({ size: [0.34, 0.22, 0.24], at: [0, 1.36, 0], color: '#20202a' }));
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 16), toon('#0a0a10')); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.36, 0.16); tri.add(lens);
  const recDot = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), neon(RED, 1.1)); recDot.position.set(0.12, 1.5, 0.1); tri.add(recDot);
  const recPill = card(0.62, 0.28, RED, '#ffffff', 'REC', { at: [-0.75, 1.85, -0.85] }); set.add(recPill);
  // film cans pile up (3 hours of footage)
  set.add(world.box({ size: [1.6, 0.06, 0.6], at: [-1.95, 0.8, -3.0], color: '#5a5e6a' }));
  set.add(world.box({ size: [0.06, 0.8, 0.5], at: [-2.7, 0.4, -3.0], color: '#4a4e5a' }));
  set.add(world.box({ size: [0.06, 0.8, 0.5], at: [-1.2, 0.4, -3.0], color: '#4a4e5a' }));
  const cans = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 24), toon(['#3a3e4a', '#c8ccd6', '#ff7a2f'][i % 3])); m.position.set(0.83 + (i % 3) * 0.42, 0.82 + Math.floor(i / 3) * 0.09, -2.85); m.castShadow = true; set.add(m); return m; });
  const hoursPill = card(1.1, 0.38, ORANGE, '#ffffff', '3 HOURS', { at: [1.0, 1.42, -2.5] }); set.add(hoursPill);
  // wall clock (every second counts)
  const clock = new THREE.Group(); clock.position.set(-0.45, 2.5, -3.43); set.add(clock);
  clock.add(sign(0.7, 0.7, (g, w, h) => { g.fillStyle = '#f4f2ee'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = INKC; g.stroke(); g.fillStyle = INKC; for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; g.beginPath(); g.arc(w / 2 + Math.cos(a) * w * 0.36, h / 2 + Math.sin(a) * w * 0.36, 7, 0, 7); g.fill(); } }, { px: 260, at: [0, 0, 0.03], order: 2 }));
  const secG = new THREE.Group(); secG.position.z = 0.06; clock.add(secG);
  const sec = world.box({ size: [0.025, 0.26, 0.01], at: [0, 0.11, 0], color: RED }); secG.add(sec);
  // desk + laptop
  set.add(world.box({ size: [1.5, 0.06, 0.7], at: [1.25, 0.74, -2.85], color: '#5a5e6a' }));
  for (const dx of [-0.68, 0.68]) set.add(world.box({ size: [0.06, 0.72, 0.6], at: [1.25 + dx, 0.36, -2.85], color: '#3a3e4a' }));
  set.add(world.ambient({ sky: '#eef0ff', ground: '#5a5e6a', intensity: 0.55 }));
  set.add(world.sun({ from: [2, 5, 5], to: [0, 0, -2], color: '#fff4e4', intensity: 0.38, area: 10, mapSize: 1024 }));
  set.add(fx.dust({ center: [0, 1.8, -1.6], size: [5, 2.4, 3], count: 30, color: '#fff0dc', mote: 0.022, intensity: 1.0 }));

  set.onUpdate((t) => {
    recDot.visible = Math.floor(t * 2) % 2 === 0;
    setS(recPill, t > 4.1 && t < 6.7 ? pop(t, T.recorded, 0.3) : 0);
    cans.forEach((m, i) => { setS(m, t > 4.1 && t < 6.7 ? pop(t, T.three + i * 0.1, 0.25) : 0); });
    setS(hoursPill, t > 4.1 && t < 6.7 ? pop(t, T.hours - 0.1, 0.3) : 0);
    const gu = E.outBack(seg(t, T.thirty - 0.1, T.thirty + 0.3), 2);
    barRed.scale.x = Math.max(0.01, E.outCubic(seg(t, 6.75, 7.4))); barRed.position.x = -0.63 * (1 - barRed.scale.x);
    barGreen.visible = t > 7.5;
    setS(thirty, t > T.thirty - 0.1 && t < 9.9 ? gu : 0);
    secG.rotation.z = -Math.floor(t) * Math.PI / 30;
  });
  return set;
}

// ---------------------------------------------------------------- SET: space (Mars -> Earth signal)
function space() {
  const set = new Set3D({
    background: '#05040f', grade: { vignette: 0.3, vignetteColor: '#000000', saturation: 1.1 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#ffffff',
  });
  const r = mulberry32(77); const N = 1400; const sp = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const u = r() * 2 - 1, a = r() * 6.283, rad = 60; sp.set([Math.sqrt(1 - u * u) * Math.cos(a) * rad, u * rad, Math.sqrt(1 - u * u) * Math.sin(a) * rad], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  set.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#d8dcff', size: 0.16, sizeAttenuation: true })));
  const MARS = [-0.9, -3.2, -3], EARTH = [1.2, 7.2, -9];
  const mars = new THREE.Mesh(new THREE.SphereGeometry(1.9, 48, 32), world.toon({ map: world.paintedTexture({ base: RUST, count: 400, seed: 5 }) })); mars.position.set(...MARS); set.add(mars);
  const earthTex = world.drawnTexture(512, 256, (g, w, h) => { g.fillStyle = '#2a6fd0'; g.fillRect(0, 0, w, h); const q = mulberry32(4); g.fillStyle = '#4fb05a'; for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(q() * w, h * (0.25 + q() * 0.5), 20 + q() * 50, 14 + q() * 30, q() * 3, 0, 7); g.fill(); } g.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 14; i++) { g.beginPath(); g.ellipse(q() * w, q() * h, 20 + q() * 40, 5 + q() * 6, 0, 0, 7); g.fill(); } });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1.7, 48, 32), world.toon({ map: earthTex })); earth.position.set(...EARTH); set.add(earth);
  set.add(halo('#6ab0ff', 1.2, 0.35, [EARTH[0], EARTH[1], EARTH[2] - 0.5]));
  // signal path
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(MARS[0] + 0.6, MARS[1] + 1.8, MARS[2] + 0.4), new THREE.Vector3(-1.6, 2.6, -4), new THREE.Vector3(EARTH[0] - 0.6, EARTH[1] - 1.5, EARTH[2] + 0.4));
  const DOTS = 60; const dp = new Float32Array(DOTS * 3); for (let i = 0; i < DOTS; i++) { const v = curve.getPoint(i / (DOTS - 1)); dp.set([v.x, v.y, v.z], i * 3); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dots = new THREE.Points(dg, new THREE.PointsMaterial({ color: new THREE.Color(ICE).multiplyScalar(0.9), size: 0.09 })); set.add(dots);
  const pulse = new THREE.Group(); set.add(pulse);
  pulse.add(new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), neon('#9fd8ff', 1.1)));
  pulse.add(halo('#7fc8ff', 0.9, 0.6, [0, 0, 0]));
  const env = sign(0.5, 0.36, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 16); g.fillStyle = '#f4f2ee'; g.fill(); g.lineWidth = 10; g.strokeStyle = INKC; g.stroke(); g.beginPath(); g.moveTo(14, 16); g.lineTo(w / 2, h * 0.6); g.lineTo(w - 14, 16); g.stroke(); }, { px: 300, order: 5 }); pulse.add(env); env.position.set(0, 0.36, 0.1);
  const min20 = card(2.2, 0.8, YEL, INKC, '20 MIN', { sub: 'ONE WAY' }); set.add(min20);
  const later = card(2.6, 0.66, YEL, INKC, '20 MIN LATER'); set.add(later);
  set.add(fx.ring({ at: [EARTH[0], EARTH[1], EARTH[2] + 1.75], rot: [0, 0, 0], t0: 38.35, frames: 10, r0: 0.3, r1: 2.4, color: ICE, intensity: 1.1 }));
  set.add(world.ambient({ sky: '#8a90c0', ground: '#1a1a30', intensity: 0.35 }));
  set.add(world.sun({ from: [8, 4, 6], to: [0, 0, -5], color: '#fff4e4', intensity: 0.6, area: 20, mapSize: 1024, shadow: false }));
  const pt = (u) => curve.getPoint(clamp01(u));
  set.onUpdate((t) => {
    mars.rotation.y = t * 0.05; earth.rotation.y = t * 0.08;
    let u = -1;
    if (t > 9.5 && t < 13) u = E.inOutSine(seg(t, 10.1, 12.6));
    else if (t > 36.9 && t < 39) u = lerp(0.55, 1, E.outCubic(seg(t, 37.3, 38.35)));
    pulse.visible = u >= 0 && u < 0.995; if (pulse.visible) { const v = pt(u); pulse.position.copy(v); pulse.scale.setScalar(1 + 0.15 * Math.sin(t * 12)); }
    dg.setDrawRange(0, u >= 0 ? Math.round(clamp01(u) * DOTS) : 0);
    const m = pt(0.5);
    setS(min20, t > 10.8 && t < 13 ? pop(t, T.twenty, 0.3) : 0); min20.position.set(m.x + 1.3, m.y + 0.2, m.z + 0.5);
    const e = pt(0.86);
    setS(later, t > 37.3 && t < 39 ? pop(t, T.twenty2, 0.3) : 0); later.position.set(e.x - 1.2, e.y + 0.9, e.z + 1.2);
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut moment (the REAL app UI on a phone)
// Mars preview for the editor window: blue dusk sky, rust ground, Rivera in her bubble helmet.
function marsPreview(g, x, y, w, h, t) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#1d1830'); gr.addColorStop(0.45, '#5a5a90'); gr.addColorStop(0.66, '#9cc4f0'); gr.addColorStop(0.67, '#8a3e26'); gr.addColorStop(1, '#4a2418');
  g.fillStyle = gr; g.fillRect(x, y, w, h);
  const sg = g.createRadialGradient(x + w * 0.72, y + h * 0.62, 0, x + w * 0.72, y + h * 0.62, w * 0.35); sg.addColorStop(0, '#f2f8ff'); sg.addColorStop(0.2, '#cfe6ff'); sg.addColorStop(1, 'rgba(120,170,240,0)');
  g.fillStyle = sg; g.fillRect(x, y, w, h * 0.66);
  g.fillStyle = '#5c2a1a'; g.beginPath(); g.moveTo(x, y + h * 0.7); g.lineTo(x + w * 0.3, y + h * 0.66); g.lineTo(x + w * 0.6, y + h * 0.7); g.lineTo(x + w, y + h * 0.67); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.fill();
  const cx = x + w * 0.42, cy = y + h * 0.4 + Math.sin(t * 2.2) * h * 0.005;
  g.fillStyle = '#efeae2'; g.beginPath(); g.ellipse(cx, y + h * 0.9, w * 0.34, h * 0.32, 0, 0, 7); g.fill();
  g.fillStyle = ORANGE; g.fillRect(cx - w * 0.34, y + h * 0.78, w * 0.68, h * 0.025);
  g.fillStyle = '#e8b48f'; g.beginPath(); g.ellipse(cx, cy, w * 0.15, h * 0.12, 0, 0, 7); g.fill();
  g.fillStyle = '#3a2418'; g.beginPath(); g.ellipse(cx, cy - h * 0.07, w * 0.16, h * 0.06, 0, Math.PI, 0); g.fill();
  g.beginPath(); g.arc(cx, cy - h * 0.15, w * 0.05, 0, 7); g.fill();
  g.fillStyle = '#2a1c18'; g.beginPath(); g.arc(cx - w * 0.055, cy, w * 0.014, 0, 7); g.arc(cx + w * 0.055, cy, w * 0.014, 0, 7); g.fill();
  const mo = 0.4 + 0.6 * Math.abs(Math.sin(t * 9)); g.fillStyle = '#7a2e2e'; g.beginPath(); g.ellipse(cx, cy + h * 0.055, w * 0.035, h * 0.01 * mo + h * 0.003, 0, 0, 7); g.fill();
  g.strokeStyle = 'rgba(230,245,255,0.75)'; g.lineWidth = Math.max(5, w * 0.018); g.beginPath(); g.arc(cx, cy - h * 0.02, w * 0.25, 0, 7); g.stroke();
  g.strokeStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(cx, cy - h * 0.02, w * 0.21, 3.6, 4.3); g.stroke();
  g.fillStyle = '#d9d4cc'; rr(g, cx - w * 0.2, cy + h * 0.17, w * 0.4, h * 0.035, h * 0.015); g.fill();
  g.restore();
}
// piecewise-linear map from video time to the phone's script time (lets the editor hold while she speaks)
const warp = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, sa] = keys[i - 1], [b, sb] = keys[i]; if (t < b) return b - a < 1e-6 ? sb : lerp(sa, sb, (t - a) / (b - a)); } return keys[keys.length - 1][1]; };
const QW = [['the', 28.96], ['sunset', 29.12], ['here', 29.6], ['is', 29.84], ['blue,', 30.0], ['and it', 30.6], ['made me', 30.88], ['miss', 31.24], ['your', 31.44], ['faces', 31.6]];
const PHONE_AT = [0, 3.4, -3];
const PHONE_KEYS = [
  [20.75, 0], [22.7, 1.95],                                                 // home: "Drop a clip" pulses
  [22.7, 10], [24.9, 10.3], [27.0, 10.6], [28.85, 10.6],                    // editor: fillers snip out (silences, ums)
  ...QW.map(([, t], i) => [t, 20 + (i + 0.02) / QW.length]), [28.85, 20], // captions: her best line, word by word
  [32.4, 20.999],
  [32.4, 10.6], [32.55, 10.6], [33.2, 10.78], [34.0, 11.0],                 // editor: hook flies to the front
  [34.0, 30], [37, 33],                                                     // export -> Sent
].sort((a, b) => a[0] - b[0]);
function cutroom() {
  const set = new Set3D({
    background: '#0a0620', fog: { color: '#160b34', density: 0.025 },
    grade: { vignette: 0.34, vignetteColor: '#05020f', saturation: 1.1 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const grid = new THREE.GridHelper(120, 60, new THREE.Color(ORANGE).multiplyScalar(0.6), new THREE.Color('#3a2a6a')); set.add(grid);
  const sr = mulberry32(31); const sp = new Float32Array(500 * 3);
  for (let i = 0; i < 500; i++) sp.set([(sr() - 0.5) * 80, 4 + sr() * 30, -20 - sr() * 30], i * 3);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); set.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: '#b8b0ff', size: 0.12 })));
  const planet = new THREE.Mesh(new THREE.SphereGeometry(7, 40, 24), world.flat({ color: '#7a3220', fog: false })); planet.position.set(-14, 9, -45); set.add(planet);
  // the ShifuCut app on a phone
  const ph = A.appPhone({ w: 1.5, at: PHONE_AT, opts: { name: 'Rivera', title: 'Day 214', preview: marsPreview, length: 30, rawLength: 180, clock: '8:14' }, script: [
    { t: 0, screen: 'home', dur: 1.8, opts: { greeting: 'Good evening', count: 214 } },
    { t: 10, screen: 'editor', dur: 1, opts: { hook: 'THE SUNSET HERE IS BLUE', words: ['the', 'sunset', 'here', 'is', 'blue'], fillers: ['silence', 'um', 'pause', 'um', 'silence'], cuts: 214 } },
    { t: 20, screen: 'captions', dur: 1, opts: { words: QW.map(([w]) => w) } },
    { t: 30, screen: 'export', dur: 3.0, opts: { hook: 'THE SUNSET HERE IS BLUE', doneText: 'Sent to Earth' } },
  ]});
  set.add(ph.group);
  // the raw 3-hour clip flies into the phone on "ShifuCut"
  const raw = sign(1.1, 1.65, (g, w, h) => { drawSunsetScene(g, w, h); rr(g, w * 0.08, h * 0.05, w * 0.42, h * 0.1, 16); g.fillStyle = RED; g.fill(); txt(g, 'RAW', w * 0.29, h * 0.1, h * 0.06, '#ffffff'); rr(g, w * 0.12, h * 0.8, w * 0.76, h * 0.12, 16); g.fillStyle = INKC; g.fill(); txt(g, '3:00:00', w / 2, h * 0.86, h * 0.07, '#ffffff'); g.lineWidth = 10; g.strokeStyle = '#ffffff'; rr(g, 5, 5, w - 10, h - 10, 30); g.stroke(); }, { px: 240, order: 5 });
  set.add(raw);
  set.add(fx.burst({ at: [PHONE_AT[0], PHONE_AT[1], PHONE_AT[2] + 0.3], t0: T.shifu, count: 50, speed: 2.6, gravity: 2, life: 0.8, color: '#e0d0ff', mote: 0.05, intensity: 1.2, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // 3D snip flourish: red chunks fly off both sides of the phone on each "cut"
  const chunkTex = world.drawnTexture(200, 120, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 22); g.fillStyle = '#ff5470'; g.fill(); g.fillStyle = 'rgba(255,255,255,0.45)'; for (let x = 24; x < w - 20; x += 16) g.fillRect(x, h * 0.55, 7, h * 0.2); });
  const chunks = [];
  [[T.cut1, -1], [T.cut1 + 0.06, 1], [T.cut1 + 0.12, -1], [T.cut2, 1], [T.cut2 + 0.06, -1], [T.cut2 + 0.12, 1]].forEach(([t0, side], i) => {
    const m = world.quad({ size: [0.42, 0.25], material: world.flat({ map: chunkTex, transparent: true, depthWrite: false }) }); m.renderOrder = 4; set.add(m); chunks.push({ m, t0, side, i });
  });
  const scissors = new THREE.Group(); set.add(scissors);
  for (const s of [-1, 1]) {
    const blade = world.box({ size: [0.5, 0.06, 0.03], color: '#dcdce6' }); blade.rotation.z = s * 0.35; blade.position.x = 0.2; scissors.add(blade);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 8, 20), toon(RED)); ring.position.set(-0.12, s * 0.1, 0); scissors.add(ring);
  }
  P.ink(scissors, 0.012);
  set.add(P.confetti({ at: [0, 4.6, -2.4], t0: T.sent - 0.3, count: 90, speed: 3.6, gravity: 3, life: 1.2, colors: [ORANGE, ICE, YEL, '#ffffff', VIO], seed: 31 }));
  set.add(world.ambient({ sky: '#c8b8ff', ground: '#2a1840', intensity: 0.7 }));

  set.onUpdate((t) => {
    grid.position.z = (t * 2) % 2;
    ph.tick(warp(t, PHONE_KEYS));
    const du = E.inOutCubic(seg(t, T.goes - 0.1, T.shifu));
    raw.visible = t < T.shifu + 0.03;
    raw.position.set(lerp(-2.9, PHONE_AT[0], du), lerp(4.3, PHONE_AT[1], du) + Math.sin(du * Math.PI) * 0.4, lerp(-2.6, PHONE_AT[2] + 0.1, du));
    raw.rotation.set(0, lerp(0.45, 0, du), lerp(-0.2, 0, du) + bob(t, 0.04, 0.8)); raw.scale.setScalar(1 - 0.75 * du);
    ph.group.scale.setScalar(1 + (t > T.shifu ? 0.05 * Math.exp(-(t - T.shifu) * 6) * Math.sin((t - T.shifu) * 20) : 0));
    ph.group.rotation.y = bob(t, 0.025, 0.35);
    for (const { m, t0, side, i } of chunks) {
      const a = t - t0; m.visible = a > 0 && a < 0.9;
      if (!m.visible) continue;
      m.position.set(PHONE_AT[0] + side * (0.75 + a * 2.2), PHONE_AT[1] - 1.0 + (i % 3) * 0.25 + a * 1.2 - 3.5 * a * a, PHONE_AT[2] + 0.4 + a * 0.6);
      m.rotation.z = side * a * 5; setS(m, clamp01(1.3 - a * 1.4));
    }
    const sc = (t > T.cut1 - 0.3 && t < T.cut1 + 0.35) ? T.cut1 : (t > T.cut2 - 0.3 && t < T.cut2 + 0.35) ? T.cut2 : 0;
    scissors.visible = sc > 0;
    if (sc) { const a = t - sc; scissors.position.set(PHONE_AT[0] + 0.95, PHONE_AT[1] - 0.9 - a * 0.4, PHONE_AT[2] + 0.5); scissors.children.forEach((c, k) => { if (k < 2) c.rotation.z = (k ? -1 : 1) * 0.35 * Math.abs(Math.cos(clamp01((a + 0.3) / 0.6) * Math.PI)); }); }
  });
  return set;
}

// ---------------------------------------------------------------- SET: Earth mission control
function control() {
  const set = new Set3D({
    background: '#0c1222', fog: { color: '#101830', density: 0.03 },
    grade: { vignette: 0.34, vignetteColor: '#03060f', saturation: 1.06 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#eef2ff',
  });
  set.add(world.room({ w: 10, h: 4.2, d: 9, wall: { map: world.paintedTexture({ base: '#1d2a4a', count: 200, seed: 7 }), tile: 3 }, floor: { map: world.tileTexture({ base: '#2a3450', n: 4 }), tile: 3 }, ceiling: { color: '#141c30' }, open: ['front'] }));
  const scr = new THREE.Group(); scr.position.set(0, 2.45, -4.42); set.add(scr);
  scr.add(world.box({ size: [5.4, 3.1, 0.08], at: [0, 0, -0.03], color: '#0a0e18' }));
  scr.add(sign(5.2, 2.9, (g, w, h) => drawSunsetScene(g, w, h, { caption: 'THE SUNSET HERE IS BLUE' }), { px: 110, at: [0, 0, 0.03], glowI: 0.55, order: 2 }));
  const live = card(1.6, 0.4, RED, '#ffffff', 'LIVE FROM MARS', { at: [-1.6, 1.3, 0.12] }); scr.add(live);
  const COUNTS = ['1,200', '86,000', '2,400,000', '10,000,000'];
  const counters = COUNTS.map((s) => { const q = sign(3.2, 0.62, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, h * 0.3); g.fillStyle = '#ececf2'; g.fill(); rr(g, 18, 18, w - 36, h - 36, h * 0.25); g.fillStyle = INKC; g.fill(); txt(g, s, w * 0.42, h / 2 + 3, fit(g, s, h * 0.55, w * 0.6), YEL); txt(g, 'WATCHING', w * 0.84, h / 2 + 3, fit(g, 'WATCHING', h * 0.3, w * 0.24), '#ffffff'); }, { px: 260, order: 5 }); q.position.set(0, 0.72, 0.2); scr.add(q); return q; });
  // console rows
  for (const [z, n] of [[-2.2, 4], [-0.6, 4]]) for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * 1.6;
    set.add(world.box({ size: [1.4, 0.7, 0.6], at: [x, 0.35, z], color: '#2a3452' }));
    const s = sign(0.8, 0.45, (g, w, h) => { g.fillStyle = '#0a1a2a'; g.fillRect(0, 0, w, h); g.strokeStyle = ['#4fd0a0', '#7fb4ff', ORANGE][i % 3]; g.lineWidth = 6; g.beginPath(); for (let k = 0; k < 10; k++) g.lineTo(k * w / 9, h * (0.5 + 0.3 * Math.sin(k * 1.3 + i))); g.stroke(); }, { px: 220, at: [x, 0.95, z - 0.1], rot: [-0.3, 0, 0], glowI: 0.5, order: 2 });
    set.add(s);
  }
  set.add(P.confetti({ at: [0, 3.6, -1.4], t0: T.million + 0.1, count: 140, speed: 4.2, gravity: 3, life: 1.6, colors: [ORANGE, YEL, BLUE, GREEN], seed: 41 }));
  set.add(world.ambient({ sky: '#9aa8e0', ground: '#1a2030', intensity: 0.5 }));
  set.add(world.spot({ from: [0, 3.0, -3.6], to: [0, 0.5, -0.5], color: '#b8d0ff', intensity: 0.4, angle: 60, penumbra: 0.7, mapSize: 1024 }));
  set.add(world.sun({ from: [3, 6, 6], to: [0, 0, -2], color: '#e8ecff', intensity: 0.25, area: 10, mapSize: 1024 }));
  const CT = [T.ten - 0.7, T.ten - 0.35, T.ten, T.million];
  set.onUpdate((t) => {
    counters.forEach((q, i) => { const on = t >= CT[i] && (i === 3 || t < CT[i + 1]); setS(q, on ? (i === 3 ? pop(t, CT[i], 0.3, 3) : 1) : 0); });
    setS(live, t > 38 ? pop(t, 38.0, 0.3) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- shots
// Consecutive parts on the same set merge into one engine shot (1-frame step camera key = hard cut).
function mergeRuns(list) {
  const out = []; let i = 0;
  while (i < list.length) {
    let j = i; while (j + 1 < list.length && list[j + 1].set === list[i].set) j++;
    const parts = list.slice(i, j + 1); i = j + 1;
    if (parts.length === 1) { out.push(parts[0]); continue; }
    const cam = []; const actors = {};
    parts.forEach((p, k) => { const ks = p.camera.map((c) => ({ ...c })); if (k > 0) ks[0] = { ...ks[0], t: p.start - 1 / 30, frames: 1, ease: 'step' }; cam.push(...ks); });
    const names = new Set(parts.flatMap((p) => Object.keys(p.actors ?? {})));
    for (const n of names) {
      const first = parts.find((p) => p.actors?.[n]).actors[n];
      const track = []; const talk = [];
      parts.forEach((p, k) => {
        const a = p.actors?.[n]; const t0 = k === 0 ? -1 : p.start;
        if (!a) { track.push({ t: t0, visible: false }); return; }
        track.push({ t: t0, visible: true, at: a.at, face: a.face ?? 0 });
        for (const key of a.track ?? []) track.push({ ...key, t: Math.max(key.t, t0) });
        talk.push(...(a.talk ?? []));
      });
      actors[n] = { at: first.at, face: first.face ?? 0, track, talk };
    }
    const ups = parts.map((p) => p.update);
    out.push({ id: parts.map((p) => p.id).join('+'), set: parts[0].set, start: parts[0].start, transition: parts[0].transition, camera: cam, actors,
      update: (ctx) => { let k = 0; while (k + 1 < parts.length && ctx.t >= parts[k + 1].start - 1 / 30) k++; if (ups[k]) ups[k](ctx); } });
  }
  return out;
}
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const RV = [0.3, 0, 0.3];
const SITARMS = { armL: [16, 8, 10, 14], armR: [16, 8, 10, 14] };
const riv = (at, face, track, talk) => ({ rivera: { at, face, track, ...(talk ? { talk } : {}) } });
const CTL = (track) => ({
  c1: { at: [-1.6, 0, -1.2], face: 180, track: track(0) }, c2: { at: [0.0, 0, -1.3], face: 180, track: track(1) },
  c3: { at: [1.6, 0, -1.2], face: 180, track: track(2) }, c4: { at: [-0.8, 0, 0.4], face: 180, track: track(3) }, c5: { at: [0.9, 0, 0.5], face: 180, track: track(4) },
});
const HEADS = {};
const headsets = (ctx) => { ['c1', 'c3', 'c4'].forEach((n) => { if (ctx.cast[n]) P.wear(ctx.cast[n], 'head', HEADS[n] ??= P.headset({ accent: '#5aa8ff' })); }); };

export default defineVideo({
  cast: {
    rivera: { size: 0.5, body: { color: '#efeae2', pattern: (g, w, h) => { g.fillStyle = '#efeae2'; g.fillRect(0, 0, w, h); g.fillStyle = ORANGE; g.fillRect(0, h * 0.56, w, h * 0.05); g.fillStyle = '#5a6070'; rr(g, w * 0.42, h * 0.4, w * 0.16, h * 0.1, 10); g.fill(); g.fillStyle = RED; g.beginPath(); g.arc(w * 0.62, h * 0.38, 12, 0, 7); g.fill(); g.fillStyle = BLUE; g.beginPath(); g.arc(w * 0.38, h * 0.38, 14, 0, 7); g.fill(); }, width: 0.7 }, hair: { style: 'bun', color: '#3a2418' }, expr: 'neutral' },
    c1: { size: 0.5, body: { color: '#f2f2f6', pattern: 'tie', accent: '#2a4a8a' }, hair: { style: 'cap', color: '#2b1a12' } },
    c2: { size: 0.5, body: { color: '#4a6ab8', pattern: 'plain' }, hair: { style: 'long', color: '#5a3a22' } },
    c3: { size: 0.5, body: { color: '#f2f2f6', pattern: 'buttons', accent: '#3a3a48' }, hair: { style: 'bowl', color: '#1a1410' } },
    c4: { size: 0.5, body: { color: '#ffb347', pattern: 'plain' }, hair: { style: 'bun', color: '#2b1a12' } },
    c5: { size: 0.5, body: { color: '#2fb08a', pattern: 'stripes', accent: '#e8f8f0', count: 3 }, hair: { style: 'cap', color: '#7a4a22' } },
  },
  sets: { mars: () => marsSet(false), dusk: () => marsSet(true), hab, space, cutroom, control },

  shots: mergeRuns([
    // ---- A. hook: Day 214 on Mars
    cut({ id: 'hook', set: 'mars', start: 0,
      camera: [{ t: 0, pos: [0.9, 0.45, 7.8], look: [0.4, 2.2, -1.5], fov: 58, push: 0.05, arc: 1 },
        { t: 0.02, frames: 44, pos: [1.0, 1.55, 4.2], look: [0.5, 1.9, -1.2], fov: 54, push: 0.05, arc: -1.5, ease: 'outCubic' }],
      update: P.chain(suitUp, P.camFx({ hits: [0.05], hitAmp: 0.04, shake: 0.004 })),
      actors: riv(RV, 15, [{ t: -0.2, pose: 'wave1', expr: 'happy' }, { t: 0.4, pose: 'wave2' }, { t: 0.8, pose: 'wave1' }, { t: 1.2, pose: 'hips' }]),
    }),
    cut({ id: 'onMars', set: 'mars', start: 1.62,
      camera: [{ t: 1.6, pos: [-1.6, 4.6, 8.4], look: [-1.0, 1.6, -3.5], fov: 60, push: 0.04, arc: 3.5, rise: -0.3 }],
      update: P.chain(suitUp, P.camFx({ punch: [[T.mars, 0.06, 0.18]] })),
      actors: riv(RV, 10, [{ t: 1.5, pose: 'pointUp', expr: 'excited' }]),
    }),
    cut({ id: 'commander', set: 'mars', start: 2.98,
      camera: [{ t: 2.95, pos: [-0.35, 1.55, 2.6], look: [0.4, 1.5, 0.2], fov: 46, push: 0.07, arc: -3 }],
      update: P.chain(suitUp, P.camFx({ punch: [[T.rivera, 0.06, 0.15]] })),
      actors: riv(RV, 15, [{ t: 2.9, pose: 'stand', expr: 'neutral' }, { t: T.rivera, pose: 'salute', expr: 'smug' }], [[3.1, 4.0]]),
    }),
    // ---- B. three hours recorded, thirty seconds of room
    cut({ id: 'record', set: 'hab', start: 4.15,
      camera: [{ t: 4.1, pos: [1.0, 1.5, 1.3], look: [0.72, 1.3, -2.5], fov: 56, push: 0.04, arc: 1.5 }],
      update: P.chain(suitOff, P.camFx({ punch: [[T.three, 0.06, 0.15], [T.hours, 0.06, 0.15]] })),
      actors: riv([0.25, 0, -2.0], 10, [{ t: 4.0, pose: 'holdOut', expr: 'happy' }, { t: 4.9, pose: 'shrug', expr: 'neutral' }, { t: 5.5, pose: 'point', expr: 'happy' }], [[4.2, 6.6]]),
    }),
    cut({ id: 'room', set: 'hab', start: 6.7,
      camera: [{ t: 6.65, pos: [0.3, 1.7, 0.6], look: [1.25, 1.95, -3.4], fov: 54, push: 0.04, arc: 1.5 },
        { t: T.thirty - 0.12, frames: 10, pos: [1.25, 1.45, 0.15], look: [1.25, 1.45, -3.4], fov: 54, push: 0.03, arc: 0, ease: 'outCubic' }],
      update: P.chain(suitOff, P.camFx({ hits: [T.thirty + 0.05], hitAmp: 0.03 })),
    }),
    // ---- C. twenty minutes each way
    cut({ id: 'signal', set: 'space', start: 9.85,
      camera: [{ t: 9.8, pos: [2.6, -0.4, 9.5], look: [-0.6, 0.2, -3], fov: 58, push: 0.02, arc: 1 },
        { t: 10.3, frames: 66, pos: [3.4, 3.8, 8.6], look: [-0.2, 3.2, -5], fov: 60, push: 0.02, arc: 1, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.twenty, 0.06, 0.15]] }),
    }),
    cut({ id: 'count', set: 'hab', start: 12.6,
      camera: [{ t: 12.55, pos: [1.0, 1.62, 0.2], look: [0.0, 1.75, -2.4], fov: 44, push: 0.08, arc: -2 }],
      update: P.chain(suitOff, P.camFx({ punch: [[T.second, 0.05, 0.15], [T.count, 0.1, 0.18]] })),
      actors: riv([0.25, 0, -2.0], 12, [{ t: 12.5, pose: 'think', expr: 'worried' }, { t: T.count, pose: ['pointUp', { headNod: -6 }], expr: 'angry' }], [[12.7, 14.6]]),
    }),
    // ---- D. dust storm, broken drill
    cut({ id: 'storm', set: 'mars', start: 15.2,
      camera: [{ t: 15.15, pos: [-1.5, 1.4, 3.6], look: [0.0, 1.5, 0.3], fov: 50, push: 0.05, arc: 2 }],
      update: P.chain(suitUp, P.camFx({ shake: 0.018, dutch: -8, punch: [[T.dust, 0.08, 0.15]] })),
      actors: riv([-0.35, 0, 0.6], 30, [{ t: 15.1, pose: ['cower', { lean: -10 }], expr: 'worried' }, { t: 15.9, pose: ['push', { lean: 12 }], expr: 'angry' }], [[15.3, 16.9]]),
    }),
    cut({ id: 'drill', set: 'mars', start: 16.95,
      camera: [{ t: 16.9, pos: [4.9, 1.5, 1.3], look: [3.7, 1.6, -2.6], fov: 54, push: 0.05, arc: -3 }],
      update: P.chain(suitUp, P.camFx({ hits: [T.broken + 0.05], hitAmp: 0.05, shake: 0.004 })),
      actors: riv([4.5, 0, -1.0], 15, [{ t: 16.9, pose: 'point', expr: 'surprised' }, { t: T.drill + 0.1, pose: 'facepalm', expr: 'sad' }]),
    }),
    // ---- E. the blue sunset
    cut({ id: 'sunset', set: 'dusk', start: 18.25,
      camera: [{ t: 18.2, pos: [0.9, 1.0, 3.6], look: [-4.2, 2.6, -16], fov: 56, push: 0.03, arc: -1, rise: 0.05 }],
      update: P.chain(suitUp, P.camFx({ punch: [[T.blue, 0.04, 0.3]] })),
      actors: riv([-0.6, 0, 0.4], 200, [{ t: 18.1, pose: ['sit', SITARMS], expr: 'happy' }]),
    }),
    cut({ id: 'sunsetFace', set: 'dusk', start: T.blue - 0.08,
      camera: [{ t: 19.3, pos: [-1.8, 1.2, -0.9], look: [-0.62, 1.25, 0.38], fov: 46, push: 0.06, arc: 3 }],
      update: P.chain(suitUp),
      actors: riv([-0.6, 0, 0.4], 200, [{ t: 19.2, pose: ['sit', { ...SITARMS, headNod: -8 }], expr: 'happy' }, { t: 20.2, pose: ['sit', { ...SITARMS, headNod: -8, headTilt: 8 }], expr: 'sad' }]),
    }),
    // ---- F. ShifuCut: silences cut, ums cut, best line -> hook
    cut({ id: 'drop', set: 'cutroom', start: 20.75,
      camera: [{ t: 20.7, pos: [-1.3, 2.7, 3.6], look: [-0.3, 2.9, -3], fov: 56, push: 0.04, arc: 2 }],
      update: P.camFx({ punch: [[T.shifu, 0.08, 0.2]] }),
    }),
    cut({ id: 'silences', set: 'cutroom', start: 23.7,
      camera: [{ t: 23.6, pos: [0.5, 2.6, 2.05], look: [0, 2.6, -3], fov: 54, push: 0.0, arc: -1 }],
      update: P.camFx({ hits: [T.cut1], hitAmp: 0.05 }),
    }),
    cut({ id: 'ums', set: 'cutroom', start: 25.8,
      camera: [{ t: 25.7, pos: [-0.8, 2.65, 1.85], look: [-0.05, 2.6, -3], fov: 54, push: 0.02, arc: 1.5 }],
      update: P.camFx({ hits: [T.cut2], hitAmp: 0.05 }),
    }),
    cut({ id: 'best', set: 'cutroom', start: 27.6,
      camera: [{ t: 27.5, pos: [0.9, 2.3, 2.3], look: [0, 2.75, -3], fov: 52, push: 0.01, arc: -1 }],
      update: P.camFx({ punch: [[T.best, 0.06, 0.2]] }),
    }),
    cut({ id: 'quote', set: 'cutroom', start: 28.85,
      camera: [{ t: 28.8, pos: [0.2, 2.6, 2.2], look: [0, 2.6, -3], fov: 54, push: 0.0, arc: 0.6 }],
      update: P.camFx({ punch: [[T.q2, 0.03, 0.2], [T.q3, 0.04, 0.2]] }),
    }),
    cut({ id: 'hookFly', set: 'cutroom', start: 32.4,
      camera: [{ t: 32.3, pos: [0.6, 2.6, 2.2], look: [0, 2.55, -3], fov: 54, push: 0.0, arc: -0.5 }],
      update: P.camFx({ punch: [[T.hook, 0.05, 0.2]], hits: [T.hook], hitAmp: 0.03 }),
    }),
    cut({ id: 'reel', set: 'cutroom', start: 33.9,
      camera: [{ t: 33.85, pos: [-0.7, 2.55, 2.6], look: [0, 2.7, -3], fov: 54, push: 0.03, arc: 1.5 }],
      update: P.camFx({ punch: [[T.thirty2, 0.06, 0.18]] }),
    }),
    // ---- G. sent, twenty minutes later, ten million watching
    cut({ id: 'sent', set: 'dusk', start: 36.3,
      camera: [{ t: 36.25, pos: [-1.0, 0.8, 4.6], look: [1.6, 3.2, -1.0], fov: 58, push: 0.03, arc: 2 }],
      update: P.chain(suitUp, P.camFx({ hits: [T.sent + 0.05], hitAmp: 0.04 })),
      actors: riv([0.6, 0, 0.3], 40, [{ t: 36.2, pose: 'point', expr: 'happy' }, { t: T.sent, pose: 'pointUp', expr: 'excited' }]),
    }),
    cut({ id: 'arrive', set: 'space', start: 37.45,
      camera: [{ t: 37.4, pos: [-2.2, 3.4, 4.2], look: [0.6, 6.0, -8], fov: 56, push: 0.04, arc: 2 }],
      update: P.camFx({ hits: [38.35], hitAmp: 0.03 }),
    }),
    cut({ id: 'control', set: 'control', start: 38.75,
      camera: [{ t: 38.7, pos: [0.3, 2.3, 3.4], look: [0, 2.6, -4.4], fov: 58, push: 0.05, arc: 1.5 }],
      update: P.chain(headsets, P.camFx({ punch: [[T.million, 0.06, 0.18]], hits: [T.million + 0.05], hitAmp: 0.02 })),
      actors: CTL((i) => [{ t: 38.6, pose: 'stand', expr: 'surprised' }, { t: T.million + i * 0.08, pose: 'cheer', expr: 'excited' }, { t: 39.9 + i * 0.1, pose: ['cheer', { dy: 0.04 }] }]),
    }),
    cut({ id: 'crowd', set: 'control', start: 40.0,
      camera: [{ t: 39.95, pos: [-0.6, 1.7, -3.3], look: [0.2, 1.4, 0.2], fov: 56, push: 0.05, arc: -2 }],
      update: P.chain(headsets, P.camFx({ punch: [[T.watching, 0.05, 0.15]] })),
      actors: CTL((i) => [{ t: 39.9, pose: ['armsUp', {}], expr: 'excited' }, { t: 40.4 + i * 0.07, pose: 'cheer', expr: 'happy' }, { t: 40.9 + i * 0.07, pose: ['armsUp', {}] }]),
    }),
    // ---- H. your thirty seconds, comment MARS
    cut({ id: 'ask', set: 'dusk', start: 41.6,
      camera: [{ t: 41.55, pos: [0.4, 1.6, 3.6], look: [0.05, 1.65, 0.2], fov: 52, push: 0.06, arc: -2 },
        { t: T.what - 0.1, frames: 14, pos: [0.1, 1.75, 4.4], look: [0.05, 1.75, 0.3], fov: 56, push: 0.05, arc: 1.5, ease: 'outCubic' }],
      update: P.chain(suitUp, P.camFx({ punch: [[T.thirty3, 0.05, 0.18]] })),
      actors: riv([0.05, 0, 0.4], 0, [{ t: 41.5, pose: 'pointFwd', expr: 'happy' }, { t: T.what, pose: 'shrug', expr: 'suspicious' }, { t: T.thirty3, pose: 'pointUp', expr: 'excited' }], [[41.7, 42.6], [43.1, 44.8]]),
    }),
    cut({ id: 'end', set: 'dusk', start: 45.3,
      camera: [{ t: 45.25, pos: [0.2, 1.75, 4.8], look: [0.05, 1.75, 0.2], fov: 56, push: 0.05, arc: -1.5 }],
      update: P.chain(suitUp, P.camFx({ hits: [T.key + 0.05], hitAmp: 0.03, punch: [[T.key, 0.06, 0.2]] })),
      actors: riv([0.05, 0, 0.4], 0, [{ t: 45.2, pose: 'point', expr: 'happy' }, { t: T.key, pose: 'cheer', expr: 'excited' }]),
    }),
  ]),

  fx: [
    fx.flash({ t: 0.02, frames: 3, strength: 0.2, bloom: 0.3, color: '#ffe0c8' }),
    fx.flash({ t: T.cut1, frames: 3, strength: 0.22, bloom: 0.3, color: '#e0dcff' }),
    fx.flash({ t: T.hook, frames: 3, strength: 0.25, bloom: 0.3, color: '#ffe8c0' }),
    fx.flash({ t: T.key, frames: 3, strength: 0.25, bloom: 0.35, color: '#ffe0c8' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.4,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 18.2, gainDb: -4 }, { t: 20.75, gainDb: 0 }, { t: 41.6, gainDb: -3 }, { t: T.comment, gainDb: 0 }] },
    sfx: [
      { t: 0.02, file: 'audio/boom.wav', peakDb: -14 },
      { t: 0.1, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.mars, file: 'audio/pop.wav', peakDb: -20 },
      { t: 1.62, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.commander, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.recorded, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.three, file: 'audio/click.wav', peakDb: -22 }, { t: T.hours, file: 'audio/pop.wav', peakDb: -20 },
      { t: 6.75, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.thirty, file: 'audio/thud.wav', peakDb: -16 },
      { t: 9.85, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.twenty, file: 'audio/ding.wav', peakDb: -20 },
      { t: 12.6, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.count, file: 'audio/hit.wav', peakDb: -18 },
      { t: 15.2, file: 'audio/whoosh.wav', peakDb: -14 },
      { t: T.dust, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.broken + 0.05, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.drill + 0.1, file: 'audio/fail.wav', peakDb: -22 },
      { t: T.sunset, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: 20.75, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.shifu, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.long, file: 'audio/click.wav', peakDb: -22 },
      { t: T.cut1, file: 'audio/snip.wav', peakDb: -14 }, { t: T.cut1 + 0.25, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.ums, file: 'audio/click.wav', peakDb: -22 },
      { t: T.cut2, file: 'audio/snip.wav', peakDb: -14 }, { t: T.cut2 + 0.25, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.best, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: 28.8, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.becomes, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.hook, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.thirty2, file: 'audio/whoosh.wav', peakDb: -20 }, { t: T.thirty2 + 0.1, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 }, { t: T.captions + 0.2, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.sent, file: 'audio/boom.wav', peakDb: -16 }, { t: T.sent + 0.05, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 38.35, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.million, file: 'audio/sparkle.wav', peakDb: -16 },
      { t: 40.0, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: 41.6, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.thirty3, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.comment, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -13 }, { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
