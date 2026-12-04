// en-survive: "The north bridge" (keyword SURVIVE). Original post-apocalyptic survival short (PG: empty
// streets, a dark city, distant silhouettes only). English VO, 44.1 s.
// Day 12 of an outbreak, power out, a phone at 10 %. One survivor records where the clean water is and
// which bridge is safe; his clips are long, shaky, full of scared pauses. ShifuCut cuts them, puts
// "the north bridge is clear" at the top; 30 seconds, posted; by morning 40 people walk to the bridge.
// Built on ../_pro/pro.js, follows ../_pro/QUALITY.md (calm text, capped glow, faces clear).
//   node engine/render.mjs videos/en-survive --snap 0.3,2,5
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
  day: 0.0, twelve: 0.32, outbreak: 1.2, power: 2.56, out: 3.12, roads: 3.92, empty: 4.4, one: 5.6, survivor: 5.84, phone: 6.88, ten: 7.36, percent: 7.6, battery: 8.0,
  every: 9.2, night: 9.52, records: 10.24, found: 11.0, where: 11.76, clean: 12.0, water: 12.32, which: 13.36, bridge: 13.6, safe: 14.48,
  but: 15.44, clips: 15.8, long: 16.4, shaky: 17.12, scared: 18.48, pauses: 18.96, nobody: 20.16, watch: 20.8, tenMin: 21.12, minutes: 21.36,
  so: 22.4, runs: 23.24, shifu: 23.92, silence: 25.28, gone1: 26.16, stumbles: 27.12, gone2: 28.08, oneLine: 29.2, matters: 29.92,
  north: 30.88, bridgeQ: 31.2, isQ: 31.44, clear: 31.6, right: 32.32, top: 32.72, captions: 33.6, thirty: 34.72, posted: 35.92,
  by: 37.12, morning: 37.28, forty: 38.08, people: 38.48, walking: 39.16, north2: 39.84, bridge2: 40.16, would: 41.12, survive: 41.52,
  comment: 42.56, key: 43.2, end: 44.08,
};

const AMBER = '#ffb347', GREEN = '#2fd16f', SIGNG = '#1f7a4a', RED = '#ff3b4a', ICE = '#bfe4ff', YEL = '#ffd23f', INKC = '#141428', OLIVE = '#5a6a48', GREY = '#55525e';

// ---------------------------------------------------------------- 2D drawings
function card(w, h, bg, fg, label, { at = [0, 0, 0], sub, rim = '#e6e6ee', order = 4, rot } = {}) {
  if (fg === '#ffffff') fg = '#ececf2';
  return sign(w, h, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, H * 0.18); g.fillStyle = rim; g.fill();
    rr(g, 18, 18, W - 36, H - 36, H * 0.15); g.fillStyle = bg; g.fill();
    if (sub) { txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.4, W * 0.84), fg); txt(g, sub, W / 2, H * 0.76, fit(g, sub, H * 0.2, W * 0.8), fg); }
    else txt(g, label, W / 2, H / 2 + 4, fit(g, label, H * 0.55, W * 0.84), fg);
  }, { px: Math.max(240, 120 / h), at, order, rot });
}
function drawBridgeScene(g, w, h, { caption = '' } = {}) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0c1428'); gr.addColorStop(0.6, '#24345a'); gr.addColorStop(1, '#0a0e18'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = '#8a9ac8'; g.lineWidth = Math.max(5, w * 0.02);
  for (const x of [0.25, 0.75]) { g.beginPath(); g.moveTo(w * x, h * 0.2); g.lineTo(w * x, h * 0.62); g.stroke(); }
  g.beginPath(); g.moveTo(0, h * 0.4); g.quadraticCurveTo(w * 0.5, h * 0.62, w, h * 0.4); g.stroke();
  g.fillStyle = '#3a4a6a'; g.fillRect(0, h * 0.6, w, h * 0.05);
  g.fillStyle = GREEN; g.beginPath(); g.arc(w * 0.5, h * 0.4, w * 0.09, 0, 7); g.fill();
  g.strokeStyle = '#ececf2'; g.lineWidth = Math.max(6, w * 0.025); g.lineCap = 'round'; g.beginPath(); g.moveTo(w * 0.45, h * 0.4); g.lineTo(w * 0.49, h * 0.43); g.lineTo(w * 0.56, h * 0.37); g.stroke();
  if (caption) { rr(g, w * 0.06, h * 0.72, w * 0.88, h * 0.1, h * 0.03); g.fillStyle = '#ececf2'; g.fill(); txt(g, caption, w / 2, h * 0.77, fit(g, caption, h * 0.05, w * 0.8), INKC); }
}

// ---------------------------------------------------------------- props worn by the survivor
const GEAR = {};
function ride(ch, obj, at) {
  let holder = obj.userData._rh; if (!holder) { holder = new THREE.Group(); obj.userData._rh = holder; holder.add(obj); }
  holder.scale.setScalar(1 / ch.size); if (holder.parent !== ch.root) ch.root.add(holder);
  obj.position.set(...at);
}
function backpack() { const g = new THREE.Group(); g.add(world.box({ size: [0.42, 0.5, 0.2], color: '#7a5a3a' })); g.add(world.box({ size: [0.44, 0.12, 0.22], at: [0, 0.2, 0], color: '#5a3a22' })); g.add(world.box({ size: [0.3, 0.12, 0.06], at: [0, -0.1, 0.12], color: '#6a4a2a' })); return g; }
function phoneProp() { const g = new THREE.Group(); g.add(world.box({ size: [0.09, 0.16, 0.015], color: '#141418' })); const s = new THREE.Mesh(new THREE.PlaneGeometry(0.075, 0.14), neon('#bfe4ff', 0.8)); s.position.z = 0.009; g.add(s); g.position.set(0, 0.06, 0.03); return g; }
const gear = (phoneOn = true) => (ctx) => {
  const c = ctx.cast.surv; if (!c) return;
  ride(c, GEAR.bp ??= backpack(), [0, 1.0, -0.24]);
  P.wear(c, 'R', GEAR.ph ??= phoneProp()); GEAR.ph.visible = phoneOn && ctx.t > 6.8;
};

// ---------------------------------------------------------------- SET: the dark city (night)
function city() {
  const set = new Set3D({
    background: '#0a0f1c', fog: { color: '#121a2c', density: 0.045 },
    grade: { vignette: 0.36, vignetteColor: '#02040a', saturation: 0.9, contrast: 1.04 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#dfe6f4',
  });
  set.add(world.sky({ top: '#05080f', bottom: '#1a2440', clouds: 10, cloudColor: '#2a3450' }));
  const moon = sign(3, 3, (g, w, h) => { const rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); rg.addColorStop(0, '#e8eeff'); rg.addColorStop(0.22, '#d8e2ff'); rg.addColorStop(0.26, 'rgba(160,180,230,0.3)'); rg.addColorStop(1, 'rgba(160,180,230,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); }, { px: 80, at: [5, 16, -60], order: -5 });
  moon.material.fog = false; set.add(moon);
  // road along -Z
  set.add(world.ground({ radius: 90, map: world.paintedTexture({ base: '#1c2230', count: 300, seed: 3 }), tile: 6 }));
  const road = world.quad({ size: [6, 120], at: [0, 0.01, -40], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: world.drawnTexture(128, 512, (g, w, h) => { g.fillStyle = '#23262e'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a8466'; for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 4, y, 8, 32); }, { repeat: [1, 12] }) }) }); road.receiveShadow = true; set.add(road);
  for (const x of [-3.6, 3.6]) set.add(world.box({ size: [1.2, 0.15, 120], at: [x, 0.075, -40], color: '#3a3e48' }));
  // buildings with windows that go dark when the power fails
  const r = mulberry32(21); const winMats = [];
  const winOn = neon('#ffcf7a', 0.9), winOff = world.flat({ color: '#141a26' });
  for (const side of [-1, 1]) for (let k = 0; k < 9; k++) {
    const h = 5 + r() * 9, d = 5 + r() * 2, x = side * (5.2 + r() * 1.2), z = 4 - k * 7.2;
    set.add(world.box({ size: [3.2, h, d], at: [x, h / 2, z], color: ['#2e3850', '#343a50', '#283048'][k % 3] }));
    for (let fy = 1.6; fy < h - 0.8; fy += 1.4) for (let fz = -d / 2 + 0.8; fz < d / 2 - 0.5; fz += 1.2) {
      if (r() < 0.35) continue;
      const q = world.quad({ size: [0.7, 0.8], at: [x - side * 1.61, fy, z + fz], rot: [0, -side * Math.PI / 2, 0], material: winOn });
      q.userData.off = 3.1 + Math.abs(z) * 0.012 + r() * 0.25; set.add(q); winMats.push(q);
    }
  }
  // street lights
  const lamps = [];
  for (const [x, z] of [[-3.3, -2], [3.3, -9], [-3.3, -16], [3.3, -23]]) {
    set.add(world.box({ size: [0.1, 4.2, 0.1], at: [x, 2.1, z], color: '#3a3e48' }));
    set.add(world.box({ size: [0.9, 0.08, 0.1], at: [x - Math.sign(x) * 0.45, 4.2, z], color: '#3a3e48' }));
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.25), neon('#ffd890', 1.1)); head.position.set(x - Math.sign(x) * 0.85, 4.12, z); head.userData.on = head.material; set.add(head);
    const cone = fx.lightCone({ at: [x - Math.sign(x) * 0.85, 4.1, z], dir: [0, -1, 0], length: 4.1, radius: 1.6, color: '#ffcf8a', opacity: 0.14, intensity: 1 }); set.add(cone);
    lamps.push({ head, cone });
  }
  const headOff = world.flat({ color: '#2a2e38' });
  // abandoned cars
  const car = (x, z, ry, col) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.add(world.box({ size: [1.7, 0.55, 3.6], at: [0, 0.55, 0], color: col })); g.add(world.box({ size: [1.5, 0.5, 1.8], at: [0, 1.05, -0.2], color: col })); g.add(world.box({ size: [1.52, 0.38, 1.6], at: [0, 1.05, -0.2], color: '#1a2230' })); for (const [wx, wz] of [[-0.8, 1.2], [0.8, 1.2], [-0.8, -1.2], [0.8, -1.2]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.24, 16), toon('#111')); wh.rotation.z = Math.PI / 2; wh.position.set(wx, 0.33, wz); g.add(wh); } set.add(g); return g; };
  car(-1.5, -6, 0.35, '#8a4a44'); car(1.6, -12, -0.5, '#5a6a7a'); car(-0.8, -19, 1.2, '#6a6a5a'); car(2.0, -27, 0.1, '#4a5a6a');
  const hood = car(1.7, -1.6, -0.25, '#6a7a8a');
  set.add(world.box({ size: [0.55, 0.42, 0.5], at: [2.4, 0.21, 0.9], color: '#5a4a3a' }));
  // spray-painted DAY 12 on the left building
  const spray = sign(2.4, 1.3, (g, w, h) => { g.strokeStyle = '#d83a3a'; g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 22; g.font = `900 ${h * 0.56}px ${P.FONT}`; g.fillStyle = '#d83a3a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DAY 12', w / 2, h * 0.48); const q = mulberry32(3); g.fillStyle = 'rgba(216,58,58,0.8)'; for (let i = 0; i < 14; i++) { const x = w * (0.12 + q() * 0.76); g.fillRect(x, h * 0.72, 5, h * (0.05 + q() * 0.18)); } }, { px: 260, at: [-3.55, 2.4, 1.2], rot: [0, Math.PI / 2, 0], order: 3 });
  set.add(spray);
  // road flare (red), distant silhouettes, paper scraps
  const flare = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 8), neon('#ff4a3a', 1.2)); flare.rotation.z = 1.3; flare.position.set(0.3, 0.06, 0.4); set.add(flare);
  set.add(halo('#ff4a3a', 0.9, 0.6, [0.3, 0.1, 0.4]));
  set.add(P.embers({ center: [0.25, 0.1, 0.4], size: [0.05, 0.02, 0.05], count: 24, rise: 0.5, life: 1.2, color: '#ff7a5a', intensity: 1.3, mote: 0.04, seed: 8 }));
  const silMat = world.flat({ color: '#0a0e18' });
  const sils = [[-1.2, -34], [0.6, -37], [1.8, -33]].map(([x, z]) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.add(new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.9, 4, 10), silMat)); g.children[0].position.y = 0.9; const hd = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), silMat); hd.position.y = 1.65; g.add(hd); set.add(g); return g; });
  set.add(P.rain({ center: [0, 2.5, -8], size: [12, 5, 24], count: 120, speed: 0.8, len: 0.12, tilt: 2.5, color: '#9aa8c8', intensity: 0.35, seed: 4 }));
  // water tower (clean water) far left
  const tower = new THREE.Group(); tower.position.set(1.0, 0, -22); tower.scale.setScalar(0.7); set.add(tower);
  for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tower.add(world.box({ size: [0.18, 9, 0.18], at: [x, 4.5, z], color: '#5a6478' }));
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 2.6, 24), toon('#6a7a8a')); tank.position.y = 10.2; tower.add(tank);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.9, 24), toon('#2a3444')); roof.position.y = 11.95; tower.add(roof);
  const waterPin = sign(1.4, 1.4, (g, w, h) => { g.fillStyle = '#1f6aa8'; g.beginPath(); g.arc(w / 2, h * 0.4, w * 0.36, Math.PI * 0.8, Math.PI * 2.2); g.lineTo(w / 2, h * 0.95); g.closePath(); g.fill(); g.lineWidth = 16; g.strokeStyle = '#ececf2'; g.stroke(); g.fillStyle = '#bfe4ff'; g.beginPath(); g.moveTo(w / 2, h * 0.18); g.bezierCurveTo(w * 0.66, h * 0.36, w * 0.66, h * 0.52, w / 2, h * 0.56); g.bezierCurveTo(w * 0.34, h * 0.52, w * 0.34, h * 0.36, w / 2, h * 0.18); g.fill(); }, { px: 160, order: 5 });
  waterPin.position.set(1.0, 10.4, -22); waterPin.material.fog = false; set.add(waterPin);
  const waterCard = card(3.6, 1.0, '#1f6aa8', '#ffffff', 'CLEAN WATER', { at: [1.0, 12.3, -22] }); waterCard.material.fog = false; set.add(waterCard);
  // battery + views cards (phone close-ups use these)
  const battery = sign(1.1, 0.5, (g, w, h) => { g.lineWidth = 14; g.strokeStyle = '#ececf2'; rr(g, 12, 12, w * 0.82, h - 24, 18); g.stroke(); g.fillStyle = '#ececf2'; g.fillRect(w * 0.86, h * 0.34, w * 0.08, h * 0.32); g.fillStyle = RED; rr(g, 28, 28, w * 0.1, h - 56, 8); g.fill(); txt(g, '10%', w * 0.48, h / 2 + 3, h * 0.42, RED); }, { px: 300, order: 6 });
  set.add(battery);
  const recPill = card(0.55, 0.24, RED, '#ffffff', 'REC'); set.add(recPill);
  const views = card(1.0, 0.34, '#2a2e3a', '#ececf2', '0 VIEWS', { rim: GREY }); set.add(views);
  const tenMin = card(0.9, 0.32, AMBER, INKC, '10 MIN'); set.add(tenMin);
  // light
  set.add(world.ambient({ sky: '#7a8ac0', ground: '#1a2030', intensity: 0.62 }));
  set.add(world.sun({ from: [6, 14, 10], to: [0, 0, -8], color: '#9ab0e8', intensity: 0.32, area: 24, mapSize: 1024 }));
  const flareLight = world.spot({ from: [0.3, 1.2, 0.6], to: [0.3, 0, 0.3], color: '#ff6a5a', intensity: 0.25, angle: 70, penumbra: 0.8, mapSize: 512, shadow: false }); set.add(flareLight);

  set.onUpdate((t) => {
    winMats.forEach((q) => { q.material = t < q.userData.off ? winOn : winOff; });
    lamps.forEach(({ head, cone }, i) => { const off = T.out + i * 0.08; const on = t < off || (t < off + 0.25 && P.strobe(t, 5 + i, 16, 0.5)); head.material = on ? head.userData.on : headOff; cone.object.visible = on; });
    sils.forEach((g, i) => { g.position.x = [-1.2, 0.6, 1.8][i] + Math.sin(t * 0.3 + i) * 0.1; });
    setS(spray, t < 2.4 ? pop(t, -0.1, 0.3) : 1);
    setS(battery, t > 7.2 && t < 9.2 ? pop(t, T.ten, 0.28, 3) : 0); battery.position.set(0.8, 2.25, 1.1);
    setS(recPill, t > 9.9 && t < 11.7 ? pop(t, T.records, 0.28) : 0); recPill.position.set(1.65, 2.15, -0.8);
    setS(waterPin, t > 11.7 && t < 13.4 ? pop(t, T.clean, 0.32) : 0); waterPin.position.y = 10.4 + bob(t, 0.1, 0.6);
    setS(waterCard, t > 11.7 && t < 13.4 ? pop(t, T.water, 0.3) : 0);
    setS(views, t > 20 && t < 22.4 ? pop(t, T.nobody, 0.3) : 0); views.position.set(2.55, 2.1, 0.3);
    setS(tenMin, t > 20 && t < 22.4 ? pop(t, T.tenMin, 0.28, 3) : 0); tenMin.position.set(2.75, 1.74, 0.35); tenMin.rotation.z = -0.08;
  });
  set.userData = { hood };
  return set;
}

// ---------------------------------------------------------------- SET: the north bridge (night, or dawn)
function bridgeSet(dawn) {
  const set = new Set3D({
    background: dawn ? '#f0a888' : '#0a0f1c', fog: { color: dawn ? '#e8a890' : '#121a2c', density: dawn ? 0.022 : 0.04 },
    grade: { vignette: dawn ? 0.3 : 0.46, vignetteColor: dawn ? '#3a1a2a' : '#02040a', saturation: dawn ? 1.05 : 0.85 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: dawn ? '#fff0e4' : '#dfe6f4',
  });
  set.add(world.sky(dawn ? { top: '#4a5a9a', bottom: '#ffb894', clouds: 18, cloudColor: '#ffd0b8' } : { top: '#05080f', bottom: '#1a2440', clouds: 8, cloudColor: '#2a3450' }));
  if (dawn) { const sunQ = sign(14, 14, (g, w, h) => { const rg = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); rg.addColorStop(0, '#fff2dc'); rg.addColorStop(0.12, '#ffe2c0'); rg.addColorStop(0.2, 'rgba(255,190,150,0.5)'); rg.addColorStop(1, 'rgba(255,190,150,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, h); }, { px: 24, at: [9, 3, -70], order: -5 }); sunQ.material.fog = false; set.add(sunQ); }
  const water = world.quad({ size: [200, 200], at: [0, -1.2, -40], rot: [-Math.PI / 2, 0, 0], material: world.toon({ color: dawn ? '#6a7ab0' : '#141c30' }) }); set.add(water);
  set.add(world.box({ size: [60, 1.2, 10], at: [0, -0.6, 6], color: dawn ? '#6a6a5a' : '#1c2028' }));
  set.add(world.box({ size: [60, 1.2, 10], at: [0, -0.6, -76], color: dawn ? '#6a6a5a' : '#1c2028' }));
  set.add(world.hills({ count: 10, radius: 70, color: dawn ? '#7a6a8a' : '#0e1220', height: 8, seed: 3 }));
  // deck + rails + towers + cables
  set.add(world.box({ size: [5, 0.4, 72], at: [0, -0.2, -36], color: dawn ? '#8a8478' : '#262a34' }));
  set.add(world.quad({ size: [4.4, 72], at: [0, 0.01, -36], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: world.drawnTexture(128, 512, (g, w, h) => { g.fillStyle = dawn ? '#5a5a62' : '#20232a'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8b87a'; for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 4, y, 8, 32); }, { repeat: [1, 8] }) }) }));
  for (const x of [-2.5, 2.5]) set.add(world.box({ size: [0.12, 1.0, 72], at: [x, 0.5, -36], color: dawn ? '#b85a3a' : '#3a2a2a' }));
  const towerCol = dawn ? '#c8603a' : '#3a2a2a';
  for (const z of [-10, -46]) for (const x of [-2.8, 2.8]) set.add(world.box({ size: [0.6, 14, 0.8], at: [x, 7, z], color: towerCol }));
  for (const z of [-10, -46]) set.add(world.box({ size: [6.2, 0.6, 0.8], at: [0, 12.5, z], color: towerCol }));
  for (const x of [-2.8, 2.8]) {
    const pts = []; for (let i = 0; i <= 40; i++) { const z = 2 - i * 1.6; const u = (z - -28) / 18; pts.push(new THREE.Vector3(x, 1.2 + 11.4 * Math.min(1, u * u), z)); }
    const curve = new THREE.CatmullRomCurve3(pts); set.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.06, 6), toon(towerCol)));
    for (let z = -2; z > -60; z -= 2.4) { const u = (z - -28) / 18; const y = 1.2 + 11.4 * Math.min(1, u * u); set.add(world.box({ size: [0.03, y - 1, 0.03], at: [x, (y + 1) / 2, z], color: towerCol })); }
  }
  // overhead sign gantry
  set.add(world.box({ size: [0.2, 5.4, 0.2], at: [-2.9, 2.7, -1.5], color: '#4a5058' }));
  set.add(world.box({ size: [0.2, 5.4, 0.2], at: [2.9, 2.7, -1.5], color: '#4a5058' }));
  set.add(world.box({ size: [6.0, 0.2, 0.2], at: [0, 5.3, -1.5], color: '#4a5058' }));
  const roadSign = sign(3.4, 1.2, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 24); g.fillStyle = SIGNG; g.fill(); g.lineWidth = 10; g.strokeStyle = '#e8eee8'; rr(g, 20, 20, w - 40, h - 40, 16); g.stroke(); txt(g, 'NORTH BRIDGE', w * 0.44, h * 0.52, fit(g, 'NORTH BRIDGE', h * 0.38, w * 0.7), '#e8eee8'); g.fillStyle = '#e8eee8'; g.beginPath(); g.moveTo(w * 0.88, h * 0.28); g.lineTo(w * 0.94, h * 0.52); g.lineTo(w * 0.82, h * 0.52); g.closePath(); g.fill(); g.fillRect(w * 0.865, h * 0.5, w * 0.03, h * 0.24); }, { px: 260, at: [0, 4.6, -1.42], order: 3 });
  set.add(roadSign);
  // night: SAFE? pin; dawn: walkers + counter + end cards
  const safe = card(2.8, 1.05, AMBER, INKC, 'SAFE?'); set.add(safe);
  const walkers = [];
  if (dawn) {
    const r = mulberry32(40); const cols = ['#5a6a48', '#7a4a3a', '#3a5a7a', '#8a7a4a', '#5a4a6a', '#4a6a6a'];
    for (let i = 0; i < 34; i++) {
      const g = new THREE.Group(); const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.55, 4, 10), toon(cols[i % cols.length])); body.position.y = 0.75; g.add(body);
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), toon('#f4ece0')); hd.position.y = 1.38; g.add(hd);
      P.ink(g, 0.015); g.userData = { x: (r() - 0.5) * 3.6, z0: 4 + r() * 10, sp: 0.9 + r() * 0.4, ph: r() * 6 }; set.add(g); walkers.push(g);
    }
  }
  const counter = sign(2.4, 0.8, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h * 0.3); g.fillStyle = '#ececf2'; g.fill(); rr(g, 22, 22, w - 44, h - 44, h * 0.24); g.fillStyle = INKC; g.fill(); txt(g, '40', w * 0.28, h * 0.52, h * 0.52, YEL); txt(g, 'PEOPLE', w * 0.64, h * 0.52, h * 0.3, '#ececf2'); }, { px: 300, order: 6 });
  set.add(counter);
  const ask = card(1.9, 0.56, INKC, '#ffffff', 'WOULD YOU SURVIVE?', { rim: AMBER }); set.add(ask);
  const endCard = sign(2.2, 1.3, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, 50); g.fillStyle = '#ececf2'; g.fill(); rr(g, 24, 24, w - 48, h - 48, 40); g.fillStyle = INKC; g.fill(); txt(g, 'COMMENT', w / 2, h * 0.28, h * 0.15, '#ececf2'); }, { px: 260, order: 6 });
  const word = sign(2.0, 0.6, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h * 0.3); g.fillStyle = GREEN; g.fill(); txt(g, 'SURVIVE', w / 2, h / 2 + 4, fit(g, 'SURVIVE', h * 0.6, w * 0.86), '#ececf2', { stroke: INKC, sw: 12 }); }, { px: 300, order: 7 });
  set.add(endCard); set.add(word);
  if (dawn) set.add(P.confetti({ at: [0, 3.6, 1.2], t0: T.key + 0.05, count: 120, speed: 4, gravity: 3, life: 1.2, colors: [GREEN, YEL, AMBER, ICE], seed: 6 }));
  set.add(fx.dust({ center: [0, 1.6, 0], size: [6, 2.4, 6], count: 30, color: dawn ? '#ffe8d0' : '#b8c8e8', mote: 0.022, intensity: 0.9 }));
  set.add(world.ambient({ sky: dawn ? '#ffd8c0' : '#5a6a9a', ground: dawn ? '#6a5a6a' : '#101420', intensity: dawn ? 0.55 : 0.42 }));
  set.add(world.sun({ from: dawn ? [8, 4, -30] : [5, 12, -40], to: [0, 0, -5], color: dawn ? '#ffd8b0' : '#8aa0d8', intensity: dawn ? 0.42 : 0.3, area: 20, mapSize: 1024 }));
  set.onUpdate((t) => {
    setS(safe, !dawn && t > 13.3 && t < 15.4 ? pop(t, T.safe - 0.05, 0.3, 3) : 0); safe.position.set(0, 9.6 + bob(t, 0.06, 0.6), -10);
    walkers.forEach((g) => { const { x, z0, sp, ph } = g.userData; const z = z0 - (t - 37) * sp * 1.1 - (t > 41.0 ? 9 : 0); g.position.set(x + Math.sin(t * 2 + ph) * 0.03, Math.abs(Math.sin(t * 6 * sp + ph)) * 0.04, z); g.rotation.z = Math.sin(t * 6 * sp + ph) * 0.06; g.visible = dawn; });
    setS(counter, dawn && t > 37.9 && t < 39.8 ? pop(t, T.forty, 0.3, 3) : 0); counter.position.set(0, 3.0, -4);
    setS(roadSign, dawn && t > 41.0 ? 0 : 1);
    setS(ask, dawn && t > 41.0 && t < 42.5 ? pop(t, T.would, 0.3) : 0); ask.position.set(0, 2.95, 0.4);
    setS(endCard, dawn && t > 42.5 ? pop(t, T.comment - 0.05, 0.3) : 0); endCard.position.set(0, 3.0, 0.4);
    setS(word, dawn && t > 42.5 ? pop(t, T.key, 0.26, 3) : 0); word.position.set(0, 2.82, 0.45); word.rotation.z = t > T.key ? bob(t, 0.03, 0.8) : 0;
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut space (emergency green + amber)
// editor preview: a dark city at night, the survivor in his beanie, phone light on his face
function survPreview(g, x, y, w, h, t) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#0c1424'); gr.addColorStop(0.7, '#1c2a3a'); gr.addColorStop(1, '#141a20'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = '#0a0e16'; [[0, 0.35, 0.22], [0.2, 0.25, 0.18], [0.36, 0.4, 0.2], [0.6, 0.2, 0.2], [0.78, 0.32, 0.24]].forEach(([bx, by, bw]) => g.fillRect(x + w * bx, y + h * by, w * bw, h));
  g.fillStyle = 'rgba(255,200,120,0.5)'; [[0.08, 0.45], [0.66, 0.3], [0.85, 0.5]].forEach(([wx, wy]) => g.fillRect(x + w * wx, y + h * wy, w * 0.04, h * 0.03));
  const cx = x + w * 0.5, cy = y + h * 0.38 + Math.sin(t * 7) * h * 0.006;
  g.fillStyle = OLIVE; g.beginPath(); g.ellipse(cx, y + h * 0.9, w * 0.4, h * 0.36, 0, 0, 7); g.fill();
  g.fillStyle = '#e8c8a8'; g.beginPath(); g.ellipse(cx, cy, w * 0.17, h * 0.13, 0, 0, 7); g.fill();
  g.fillStyle = '#3a4434'; g.beginPath(); g.ellipse(cx, cy - h * 0.06, w * 0.19, h * 0.09, 0, Math.PI, 0); g.fill(); g.fillStyle = '#2a3226'; g.fillRect(cx - w * 0.19, cy - h * 0.075, w * 0.38, h * 0.03);
  g.fillStyle = '#1a1410'; g.beginPath(); g.arc(cx - w * 0.06, cy + h * 0.005, w * 0.016, 0, 7); g.arc(cx + w * 0.06, cy + h * 0.005, w * 0.016, 0, 7); g.fill();
  const mo = 0.4 + 0.6 * Math.abs(Math.sin(t * 9)); g.fillStyle = '#6a2a2a'; g.beginPath(); g.ellipse(cx, cy + h * 0.065, w * 0.04, h * 0.01 * mo + h * 0.003, 0, 0, 7); g.fill();
  g.restore();
}
const warp = (t, keys) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, sa] = keys[i - 1], [b, sb] = keys[i]; if (t < b) return b - a < 1e-6 ? sb : lerp(sa, sb, (t - a) / (b - a)); } return keys[keys.length - 1][1]; };
const HOOK = 'THE NORTH BRIDGE IS CLEAR';
const QW = [['the', 30.7], ['north', 30.88], ['bridge', 31.2], ['is', 31.44], ['clear', 31.6]];
const PHONE_AT = [0, 3.4, -3];
// video time -> phone script time (the editor holds while he says the line)
const PHONE_KEYS = [
  [22.3, 0], [25.05, 2.75],                                                  // home
  [25.05, 10], [25.6, 10.3], [28.1, 10.6], [30.6, 10.6],                     // editor: silences + stumbles snip out
  [30.6, 20], ...QW.map(([, t], i) => [t, 20 + (i + 0.02) / QW.length]), [32.25, 20.999], // captions: the line
  [32.25, 10.6], [32.35, 10.6], [32.85, 10.78], [33.4, 11.0],                // editor: the line flies to the top
  [33.4, 30], [34.6, 31.2],                                                  // caption styles
  [34.6, 40], [37.1, 42.5],                                                  // export -> Posted
].sort((a, b) => a[0] - b[0]);
function cutroom() {
  const set = new Set3D({
    background: '#060c0c', fog: { color: '#0a1616', density: 0.025 },
    grade: { vignette: 0.38, vignetteColor: '#020505', saturation: 1.05 },
    bloom: { strength: 0.45, radius: 0.5, threshold: 1.0 }, charTint: '#eef2ff',
  });
  const grid = new THREE.GridHelper(120, 60, new THREE.Color(GREEN).multiplyScalar(0.5), new THREE.Color('#163030')); set.add(grid);
  // long raw strip (long, shaky, scared pauses)
  const stripTex = world.drawnTexture(1024, 128, (g, w, h) => { g.fillStyle = '#141418'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 128) { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1a2440'); gr.addColorStop(1, '#0a0e18'); g.fillStyle = gr; g.fillRect(x + 10, 18, 108, h - 36); g.fillStyle = '#3a4a6a'; g.fillRect(x + 30, h * 0.5, 70, 8); g.fillStyle = '#f4ece0'; g.beginPath(); g.arc(x + 64, h * 0.4, 10, 0, 7); g.fill(); g.fillStyle = '#ececf2'; for (let k = 0; k < 6; k++) { g.fillRect(x + 8 + k * 20, 4, 10, 8); g.fillRect(x + 8 + k * 20, h - 12, 10, 8); } } }, { repeat: [6, 1] });
  stripTex.wrapS = THREE.RepeatWrapping;
  const strip = world.quad({ size: [14, 1.0], at: [0, 3.9, -3], material: world.flat({ map: stripTex, transparent: true }) }); strip.renderOrder = 3; set.add(strip);
  const lenCard = card(1.8, 0.56, AMBER, INKC, '10:42 LONG'); set.add(lenCard);
  const shakyCard = card(1.3, 0.46, RED, '#ffffff', 'SHAKY'); set.add(shakyCard);
  const dots = [0, 1, 2].map(() => { const q = card(0.9, 0.42, '#3a3e48', '#ececf2', '. . .', { rim: GREY }); set.add(q); return q; });
  // the ShifuCut app on a phone (appears as the raw strip rushes in)
  const ph = A.appPhone({ w: 1.5, at: PHONE_AT, opts: { name: 'Sam', title: 'Night 12', preview: survPreview, clock: '1:12', length: 30, rawLength: 642 }, script: [
    { t: 0, screen: 'home', dur: 1.8, opts: { greeting: 'Good evening', count: 12, saved: '0 h 41 m' } },
    { t: 10, screen: 'editor', dur: 1, opts: { hook: HOOK, words: ['the', 'north', 'bridge', 'is', 'clear'], fillers: ['silence', 'stumble', 'pause', 'uh', 'silence'], cuts: 96 } },
    { t: 20, screen: 'captions', dur: 1, opts: { words: QW.map(([w]) => w) } },
    { t: 30, screen: 'styles', dur: 1.2 },
    { t: 40, screen: 'export', dur: 1.8, opts: { hook: HOOK, doneText: 'Posted' } },
  ]});
  set.add(ph.group);
  set.add(fx.burst({ at: [PHONE_AT[0], PHONE_AT[1], PHONE_AT[2] + 0.3], t0: T.shifu, count: 50, speed: 2.6, gravity: 2, life: 0.8, color: '#b0ffd0', mote: 0.05, intensity: 1.2, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // 3D snip flourish: red chunks fly off both sides of the phone on each "gone"
  const chunkTex = world.drawnTexture(200, 120, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 22); g.fillStyle = '#ff5470'; g.fill(); g.fillStyle = 'rgba(255,255,255,0.45)'; for (let x = 24; x < w - 20; x += 16) g.fillRect(x, h * 0.55, 7, h * 0.2); });
  const chunks = [];
  [[T.gone1, -1], [T.gone1 + 0.06, 1], [T.gone1 + 0.12, -1], [T.gone2, 1], [T.gone2 + 0.06, -1], [T.gone2 + 0.12, 1]].forEach(([t0, side], i) => {
    const m = world.quad({ size: [0.42, 0.25], material: world.flat({ map: chunkTex, transparent: true, depthWrite: false }) }); m.renderOrder = 4; set.add(m); chunks.push({ m, t0, side, i });
  });
  set.add(P.confetti({ at: [0, 4.6, -2.4], t0: T.posted + 0.05, count: 90, speed: 3.6, gravity: 3, life: 1.2, colors: [GREEN, YEL, AMBER, ICE], seed: 31 }));
  set.add(world.ambient({ sky: '#c8e8d8', ground: '#1a2a28', intensity: 0.7 }));

  set.onUpdate((t) => {
    grid.position.z = (t * 2) % 2;
    // raw strip phase (15.4 - 22.4), then it rushes into the app on "ShifuCut"
    stripTex.offset.x = t * 0.25;
    const sOn = t > 15.3 && t < T.shifu + 0.05; strip.visible = sOn;
    const su = E.inCubic(seg(t, T.runs, T.shifu));
    strip.scale.set(Math.max(0.02, 1 - 0.95 * su), 1 - 0.5 * su, 1); strip.position.set(0, lerp(3.9, PHONE_AT[1], su), lerp(-3, PHONE_AT[2] + 0.15, su));
    if (t > T.shaky - 0.05 && t < 18.4) { strip.position.x += Math.sin(t * 47) * 0.08; strip.rotation.z = Math.sin(t * 31) * 0.04; } else strip.rotation.z = 0;
    setS(lenCard, t > 15.3 && t < 22.3 ? pop(t, T.long - 0.05, 0.3) : 0); lenCard.position.set(-0.6, 5.0, -2.9);
    setS(shakyCard, t > 17.0 && t < 22.3 ? pop(t, T.shaky, 0.26, 3) : 0); shakyCard.position.set(0.9, 4.9 + (t < 18.4 ? Math.sin(t * 40) * 0.04 : 0), -2.85); shakyCard.rotation.z = 0.08;
    dots.forEach((q, i) => { setS(q, t > 18.3 && t < 22.3 ? pop(t, T.pauses - 0.2 + i * 0.18, 0.26) : 0); q.position.set((i - 1) * 1.1, 2.85, -2.85); });
    ph.group.visible = t > 22.3;
    if (t > 22.3) ph.tick(warp(t, PHONE_KEYS));
    ph.group.scale.setScalar(E.outBack(seg(t, 22.35, 22.7), 1.6) * (1 + (t > T.shifu ? 0.05 * Math.exp(-(t - T.shifu) * 6) * Math.sin((t - T.shifu) * 20) : 0)));
    ph.group.rotation.y = bob(t, 0.025, 0.35);
    for (const { m, t0, side, i } of chunks) {
      const a = t - t0; m.visible = a > 0 && a < 0.9;
      if (!m.visible) continue;
      m.position.set(PHONE_AT[0] + side * (0.75 + a * 2.2), PHONE_AT[1] - 1.0 + (i % 3) * 0.25 + a * 1.2 - 3.5 * a * a, PHONE_AT[2] + 0.4 + a * 0.6);
      m.rotation.z = side * a * 5; setS(m, clamp01(1.3 - a * 1.4));
    }
  });
  return set;
}

// ---------------------------------------------------------------- shots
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
const surv = (at, face, track, talk) => ({ surv: { at, face, track, ...(talk ? { talk } : {}) } });
const PHONE_UP = { headNod: 8 };

export default defineVideo({
  cast: {
    surv: { size: 0.5, body: { color: OLIVE, pattern: 'belt', accent: '#3a3022', accent2: '#8a7a4a', width: 0.68 }, hair: { style: 'cap', color: '#2b1a12' }, hat: { style: 'beanie', color: '#3a4434', band: '#2a3226' }, expr: 'worried' },
    f1: { size: 0.5, body: { color: '#7a4a3a', pattern: 'plain' }, hair: { style: 'long', color: '#2b1a12' }, expr: 'happy' },
    f2: { size: 0.5, body: { color: '#3a5a7a', pattern: 'stripes', accent: '#c8d8e8', count: 2 }, hair: { style: 'bowl', color: '#5a3a22' }, expr: 'happy' },
  },
  sets: { city, bridge: () => bridgeSet(false), dawn: () => bridgeSet(true), cutroom },

  shots: mergeRuns([
    // ---- A. hook: Day 12 of the outbreak
    cut({ id: 'hook', set: 'city', start: 0,
      camera: [{ t: 0, pos: [0.3, 1.9, 4.8], look: [-3.5, 2.3, 1.0], fov: 54, push: 0.05, arc: 3 },
        { t: 0.6, frames: 30, pos: [-0.3, 1.3, 4.2], look: [0.6, 1.4, -6], fov: 56, push: 0.05, arc: -1.5, ease: 'inOutCubic' }],
      update: P.chain(gear(true), P.camFx({ hits: [0.05], hitAmp: 0.04, shake: 0.006 })),
      actors: surv([0.6, 0, 0.9], 200, [{ t: -0.2, pose: 'stand', expr: 'worried' }, { t: 1.0, pose: ['stand', { headTurn: 20 }] }]),
    }),
    cut({ id: 'power', set: 'city', start: 2.35,
      camera: [{ t: 2.3, pos: [0.6, 1.2, 3.2], look: [0.2, 4.0, -14], fov: 56, push: 0.04, arc: 1 }],
      update: P.chain(gear(true), P.camFx({ hits: [T.out], hitAmp: 0.03 })),
    }),
    cut({ id: 'empty', set: 'city', start: 3.75,
      camera: [{ t: 3.7, pos: [0.0, 9.0, 6.0], look: [0, 0.5, -16], fov: 54, push: 0.03, arc: 1.5, rise: -0.4 }],
      update: P.chain(gear(true), P.camFx({})),
      actors: surv([0.6, 0, 0.9], 180, [{ t: 3.6, pose: 'stand', expr: 'worried' }]),
    }),
    cut({ id: 'survivor', set: 'city', start: 5.3,
      camera: [{ t: 5.25, pos: [1.6, 1.5, 3.2], look: [0.65, 1.4, 0.9], fov: 48, push: 0.07, arc: -3 }],
      update: P.chain(gear(true), P.camFx({ punch: [[T.survivor, 0.06, 0.15]], shake: 0.003 })),
      actors: surv([0.6, 0, 0.9], 25, [{ t: 5.2, pose: ['stand', { headTurn: -20 }], expr: 'worried' }, { t: T.phone, pose: ['holdUp', PHONE_UP], expr: 'neutral' }]),
    }),
    cut({ id: 'battery', set: 'city', start: 7.25,
      camera: [{ t: 7.2, pos: [1.45, 1.75, 3.4], look: [0.8, 1.75, 0.9], fov: 48, push: 0.06, arc: 2 }],
      update: P.chain(gear(true), P.camFx({ punch: [[T.ten, 0.08, 0.15]], hits: [T.battery], hitAmp: 0.02 })),
      actors: surv([0.6, 0, 0.9], 25, [{ t: 7.1, pose: ['holdUp', PHONE_UP], expr: 'worried' }]),
    }),
    // ---- B. every night he records: water, bridge
    cut({ id: 'records', set: 'city', start: 9.15,
      camera: [{ t: 9.1, pos: [2.2, 1.35, 2.8], look: [1.3, 1.45, -0.8], fov: 50, push: 0.06, arc: 2 }],
      update: P.chain(gear(true), P.camFx({ shake: 0.008 })),
      actors: surv([1.25, 0, -0.9], 30, [{ t: 9.0, pose: ['holdUp', {}], expr: 'worried' }, { t: 10.5, pose: ['holdUp', { headTilt: 8 }], expr: 'neutral' }], [[9.3, 11.6]]),
    }),
    cut({ id: 'water', set: 'city', start: 11.7,
      camera: [{ t: 11.65, pos: [0.4, 3.2, -9.0], look: [1.0, 8.4, -22], fov: 56, push: 0.04, arc: 1.5 }],
      update: P.chain(gear(true), P.camFx({ punch: [[T.water, 0.06, 0.15]] })),
    }),
    cut({ id: 'bridgeN', set: 'bridge', start: 13.3,
      camera: [{ t: 13.25, pos: [0.4, 2.2, 10], look: [0, 4.5, -10], fov: 54, push: 0.05, arc: 1.5 }],
      update: P.camFx({ punch: [[T.safe, 0.08, 0.15]] }),
    }),
    // ---- C. long, shaky, scared pauses; nobody watches 10 minutes
    cut({ id: 'long', set: 'cutroom', start: 15.4,
      camera: [{ t: 15.35, pos: [0.0, 4.0, 4.8], look: [0, 3.9, -3], fov: 56, push: 0.03, arc: 1 }],
      update: P.camFx({ shake: (t) => (t > T.shaky && t < 18.4 ? 0.05 : 0.004), dutch: (t) => (t > T.shaky && t < 18.4 ? 6 : 0), punch: [[T.pauses, 0.05, 0.2]] }),
    }),
    cut({ id: 'nobody', set: 'city', start: 19.9,
      camera: [{ t: 19.85, pos: [1.5, 1.35, 3.6], look: [2.4, 1.15, 0.9], fov: 50, push: 0.05, arc: -2 }],
      update: P.chain(gear(true), P.camFx({ punch: [[T.tenMin, 0.06, 0.15]] })),
      actors: surv([2.4, 0, 1.0], -15, [{ t: 19.8, pose: ['sitSlump', { armR: [72, 25, 172, 12], headNod: 2, lean: 8 }], expr: 'sad' }]),
    }),
    // ---- D. ShifuCut magic
    cut({ id: 'drop', set: 'cutroom', start: 22.35,
      camera: [{ t: 22.3, pos: [-1.3, 2.7, 3.6], look: [-0.3, 2.9, -3], fov: 56, push: 0.04, arc: 2 }],
      update: P.camFx({ punch: [[T.shifu, 0.08, 0.2]] }),
    }),
    cut({ id: 'silence', set: 'cutroom', start: 25.05,
      camera: [{ t: 25.0, pos: [0.5, 2.6, 2.05], look: [0, 2.6, -3], fov: 54, push: 0.0, arc: -1 }],
      update: P.camFx({ hits: [T.gone1], hitAmp: 0.05 }),
    }),
    cut({ id: 'stumbles', set: 'cutroom', start: 26.9,
      camera: [{ t: 26.85, pos: [-0.8, 2.65, 1.95], look: [-0.05, 2.6, -3], fov: 54, push: 0.0, arc: 1.5 }],
      update: P.camFx({ hits: [T.gone2], hitAmp: 0.05 }),
    }),
    cut({ id: 'oneLine', set: 'cutroom', start: 28.95,
      camera: [{ t: 28.9, pos: [0.9, 2.3, 2.3], look: [0, 2.75, -3], fov: 52, push: 0.01, arc: -1 }],
      update: P.camFx({ punch: [[T.matters, 0.06, 0.2]] }),
    }),
    cut({ id: 'quote', set: 'cutroom', start: 30.6,
      camera: [{ t: 30.55, pos: [0.2, 2.6, 2.2], look: [0, 2.6, -3], fov: 54, push: 0.0, arc: 0.6 }],
      update: P.camFx({ punch: [[T.clear, 0.05, 0.2]] }),
    }),
    cut({ id: 'top', set: 'cutroom', start: 32.25,
      camera: [{ t: 32.2, pos: [0.6, 2.6, 2.2], look: [0, 2.55, -3], fov: 54, push: 0.0, arc: -0.5 }],
      update: P.camFx({ punch: [[T.top, 0.05, 0.2]], hits: [T.top], hitAmp: 0.03 }),
    }),
    cut({ id: 'reel', set: 'cutroom', start: 33.4,
      camera: [{ t: 33.35, pos: [-0.7, 2.6, 2.3], look: [0, 2.65, -3], fov: 54, push: 0.0, arc: 1.5 },
        { t: T.thirty - 0.1, frames: 12, pos: [0.5, 2.55, 2.4], look: [0, 2.6, -3], fov: 54, push: 0.0, arc: -1.5, ease: 'outCubic' }],
      update: P.camFx({ punch: [[T.posted, 0.04, 0.18]], hits: [T.posted], hitAmp: 0.03 }),
    }),
    // ---- E. by morning: forty people walk to the north bridge
    cut({ id: 'morning', set: 'dawn', start: 37.05,
      camera: [{ t: 37.0, pos: [1.6, 2.6, 9.5], look: [0, 1.8, -10], fov: 56, push: 0.04, arc: 2 }],
      update: P.chain(gear(false), P.camFx({ punch: [[T.forty, 0.06, 0.18]] })),
      actors: { surv: { at: [-0.4, 0, 3.6], face: 170, track: [...P.walk({ from: [-0.4, 0, 5.2], to: [-0.4, 0, 2.0], t0: 37.0, t1: 39.7 })] },
        f1: { at: [0.7, 0, 4.4], face: 180, track: [...P.walk({ from: [0.7, 0, 6.0], to: [0.7, 0, 2.8], t0: 37.0, t1: 39.7 })] },
        f2: { at: [1.6, 0, 5.4], face: 180, track: [...P.walk({ from: [1.6, 0, 7.0], to: [1.6, 0, 3.8], t0: 37.0, t1: 39.7 })] } },
    }),
    cut({ id: 'northSign', set: 'dawn', start: 39.75,
      camera: [{ t: 39.7, pos: [0.2, 1.4, 6.5], look: [0, 4.4, -1.5], fov: 58, push: 0.04, arc: -1.5, rise: 0.3 }],
      update: P.chain(gear(false), P.camFx({ punch: [[T.north2, 0.05, 0.15]] })),
      actors: { surv: { at: [-0.5, 0, 2.2], face: 160, track: [{ t: 39.6, pose: 'pointUp', expr: 'happy' }] },
        f1: { at: [0.8, 0, 2.6], face: 190, track: [{ t: 39.6, pose: 'wave1', expr: 'happy' }, { t: 40.2, pose: 'wave2' }] } },
    }),
    cut({ id: 'ask', set: 'dawn', start: 41.05,
      camera: [{ t: 41.0, pos: [0.1, 1.7, 4.4], look: [0, 1.75, 0.3], fov: 54, push: 0.06, arc: -2 }],
      update: P.chain(gear(false), P.camFx({ punch: [[T.survive, 0.06, 0.18]] })),
      actors: { surv: { at: [0, 0, 0.6], face: 0, track: [{ t: 40.9, pose: 'pointFwd', expr: 'suspicious' }, { t: T.survive, pose: ['pointFwd', { headTilt: 8 }], expr: 'smug' }] } },
    }),
    cut({ id: 'end', set: 'dawn', start: 42.5,
      camera: [{ t: 42.45, pos: [0.1, 1.7, 4.8], look: [0, 1.75, 0.3], fov: 56, push: 0.05, arc: 1.5 }],
      update: P.chain(gear(false), P.camFx({ hits: [T.key + 0.05], hitAmp: 0.03, punch: [[T.key, 0.06, 0.2]] })),
      actors: { surv: { at: [0, 0, 0.6], face: 0, track: [{ t: 42.4, pose: 'point', expr: 'happy' }, { t: T.key, pose: 'cheer', expr: 'excited' }] } },
    }),
  ]),

  fx: [
    fx.flash({ t: 0.02, frames: 3, strength: 0.22, bloom: 0.3, color: '#ffd0c8' }),
    fx.flash({ t: T.gone1, frames: 3, strength: 0.2, bloom: 0.3, color: '#d0ffe8' }),
    fx.flash({ t: T.top, frames: 3, strength: 0.22, bloom: 0.3, color: '#ffe8c0' }),
    fx.flash({ t: T.key, frames: 3, strength: 0.25, bloom: 0.35, color: '#fff0d8' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.4,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 0, gainDb: -4 }, { t: 22.35, gainDb: 0 }, { t: 37.05, gainDb: 0 }] },
    sfx: [
      { t: 0.02, file: 'audio/boom.wav', peakDb: -14 },
      { t: 0.6, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.out, file: 'audio/thud.wav', peakDb: -14 }, { t: T.out + 0.08, file: 'audio/fail.wav', peakDb: -20 },
      { t: 3.75, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: 5.3, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.ten, file: 'audio/hit.wav', peakDb: -18 },
      { t: T.records, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.clean, file: 'audio/pop.wav', peakDb: -20 }, { t: T.water, file: 'audio/bubble.wav', peakDb: -20 },
      { t: 13.3, file: 'audio/whoosh.wav', peakDb: -20 }, { t: T.safe, file: 'audio/pop.wav', peakDb: -18 },
      { t: 15.4, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.long, file: 'audio/thud.wav', peakDb: -20 },
      { t: T.shaky, file: 'audio/punch.wav', peakDb: -18 },
      { t: T.pauses - 0.2, file: 'audio/click.wav', peakDb: -22 }, { t: T.pauses, file: 'audio/click.wav', peakDb: -22 }, { t: T.pauses + 0.2, file: 'audio/click.wav', peakDb: -22 },
      { t: T.nobody, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.runs, file: 'audio/whoosh.wav', peakDb: -16 }, { t: T.shifu, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.silence, file: 'audio/click.wav', peakDb: -22 },
      { t: T.gone1, file: 'audio/snip.wav', peakDb: -14 }, { t: T.gone1 + 0.25, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.stumbles, file: 'audio/click.wav', peakDb: -22 },
      { t: T.gone2, file: 'audio/snip.wav', peakDb: -14 }, { t: T.gone2 + 0.25, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.oneLine, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: 30.65, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.right, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.top, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.thirty, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.posted, file: 'audio/ding.wav', peakDb: -16 },
      { t: 37.05, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.forty, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: 39.75, file: 'audio/whoosh.wav', peakDb: -22 },
      { t: T.would, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.comment, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -13 }, { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
