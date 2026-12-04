// en-hired: "Forty job applications. Forty rejections." Career story (keyword HIRED). VO 45.5 s.
// v2 quality rules (videos/_pro/QUALITY.md): calm text, capped glow, English on-screen text, no company / job-site logos.
// Sets: "inbox" void (wall of 40 applications, REJECTED stamps, the founder's message) and Sam's room (desk, laptop, phone on a ring light).
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';
const PHONE = [0.75, 2.2, -0.6];   // app phone over the desk for the close-ups (w 0.8, screen height 1.66)

const { pop, seg, E, setS, bob, sign, pill, txt, rr, fit, toon, ink, clamp01, lerp } = P;
const neon = (c, I = 1.0) => P.neon(c, Math.min(I, 1.3));
const glowQuad = (w, h, c, I = 0.8, o) => P.glowQuad(w, h, c, Math.min(I, 0.9), o);

// ---------------------------------------------------------------- word times (words.json)
const T = {
  forty: 0.0, applications: 0.72, forty2: 2.32, rejections: 2.64, same: 4.16, resume: 4.48, same2: 5.52, silence: 5.92,
  so: 7.2, sam: 7.36, tried: 7.76, different: 8.48, recorded: 9.88, one: 10.48, minute: 10.72, video: 11.04, project: 12.08, proudest: 12.76,
  first: 14.28, take: 14.48, mess: 15.44, um: 16.32, so2: 17.12, basically: 17.92, i: 18.72, uh: 19.08, built: 19.36, app: 19.84,
  almost: 20.8, gave: 21.28, up: 21.6, instead: 22.32, dropped: 23.44, shifu: 24.72, ums: 26.08, vanished: 26.64, restarts: 27.6, vanished2: 28.4,
  strongest: 29.6, line: 30.16, went: 30.56, firstL: 30.88, quote: 31.68, weekend: 32.48, mom: 33.44, captions: 34.56, posted: 36.12,
  three: 37.04, later: 37.52, founder: 38.24, message: 39.12, interview: 40.0, monday: 40.8, story: 41.92, resume2: 42.96, comment: 44.0, key: 44.8, end: 45.52,
};

const NAVY = '#0f1a3a', TEAL = '#2fd6c3', GOLD = '#ffc24a', RED = '#e8364a', GREEN = '#2fc46e', INKC = '#1a1830', BLUE = '#3a7bd5', VIO = '#8a6bff', PAPER = '#eef0f4';

// ---------------------------------------------------------------- drawings
function drawResume(g, w, h, seed = 1) {
  g.fillStyle = PAPER; rr(g, 4, 4, w - 8, h - 8, 18); g.fill(); g.lineWidth = 8; g.strokeStyle = '#b8bed0'; g.stroke();
  g.fillStyle = '#c9d2e6'; g.beginPath(); g.arc(w * 0.22, h * 0.15, w * 0.1, 0, 7); g.fill();
  g.fillStyle = '#4a5578'; g.fillRect(w * 0.38, h * 0.1, w * 0.48, h * 0.035); g.fillStyle = '#8a93ad'; g.fillRect(w * 0.38, h * 0.17, w * 0.32, h * 0.025);
  txt(g, 'RESUME', w / 2, h * 0.3, h * 0.07, '#2a3150');
  const r = mulberry32(seed); g.fillStyle = '#a8b0c8';
  for (let y = h * 0.4; y < h * 0.92; y += h * 0.055) g.fillRect(w * 0.12, y, w * (0.5 + r() * 0.26), h * 0.022);
}
function drawStamp(g, w, h, word = 'REJECTED', col = RED) {
  g.save(); g.translate(w / 2, h / 2); g.rotate(-0.32);
  g.strokeStyle = col; g.lineWidth = 12; rr(g, -w * 0.44, -h * 0.17, w * 0.88, h * 0.34, 18); g.stroke();
  g.font = `900 ${fit(g, word, h * 0.2, w * 0.76)}px ${P.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = col; g.fillText(word, 0, 4);
  g.restore();
}
function drawLaptopApp(g, w, h) {
  g.fillStyle = '#f4f7ff'; g.fillRect(0, 0, w, h);
  g.fillStyle = TEAL; g.fillRect(0, 0, w, h * 0.2); txt(g, 'PILL REMINDER', w / 2, h * 0.1, fit(g, 'PILL REMINDER', h * 0.11, w * 0.8), '#ffffff');
  const rows = [['8:00 AM', 'Blue pill', GREEN], ['1:00 PM', 'Vitamin D', GOLD], ['9:00 PM', 'Heart pill', '#ff7a9a']];
  rows.forEach(([a, b, c], i) => { const y = h * (0.3 + i * 0.22); g.fillStyle = '#ffffff'; rr(g, w * 0.06, y, w * 0.88, h * 0.17, 16); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(w * 0.15, y + h * 0.085, h * 0.05, 0, 7); g.fill(); txt(g, a, w * 0.38, y + h * 0.085, h * 0.065, INKC); txt(g, b, w * 0.7, y + h * 0.085, h * 0.06, '#5a6280', { weight: 700 }); });
}
function bubble(w, h, s, { bg = '#eceaf4', fg = INKC, at, order = 6 } = {}) {
  return sign(w, h, (g, W, H) => {
    g.fillStyle = INKC; rr(g, 4, 4, W - 8, H * 0.78 - 8, H * 0.24); g.fill();
    g.beginPath(); g.moveTo(W * 0.3, H * 0.7); g.lineTo(W * 0.22, H * 0.98); g.lineTo(W * 0.46, H * 0.7); g.fill();
    g.fillStyle = bg; rr(g, 14, 14, W - 28, H * 0.78 - 28, H * 0.2); g.fill();
    g.beginPath(); g.moveTo(W * 0.31, H * 0.68); g.lineTo(W * 0.25, H * 0.9); g.lineTo(W * 0.43, H * 0.68); g.fill();
    txt(g, s, W / 2, H * 0.39, fit(g, s, H * 0.4, W * 0.82), fg);
  }, { px: 260, at, order });
}

// ---------------------------------------------------------------- SET: inbox void
function inbox() {
  const set = new Set3D({
    background: NAVY, fog: { color: '#13224a', density: 0.03 },
    grade: { vignette: 0.36, vignetteColor: '#050a1a', saturation: 1.08, contrast: 1.04 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#f4f6ff',
  });
  set.add(world.sky({ top: '#0a1230', bottom: '#1e3470', clouds: 0, radius: 120 }));
  const fl = world.quad({ size: [60, 60], at: [0, 0, -8], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: (() => { const t = world.tileTexture({ base: '#1c2c5c', n: 4 }); t.repeat.set(14, 14); return t; })() }) }); fl.receiveShadow = true; set.add(fl);
  // wall of 40 applications (8 x 5)
  const WZ = -6, CW = 1.1, CH = 1.4;
  const resumeMats = [0, 1, 2].map((k) => world.flat({ map: world.drawnTexture(220, 280, (g, w, h) => drawResume(g, w, h, k + 3)), transparent: true }));
  const stampMat = world.flat({ map: world.drawnTexture(260, 260, (g, w, h) => drawStamp(g, w, h)), transparent: true });
  const cards = [], stamps = [];
  for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) {
    const i = r * 8 + c; const home = [(c - 3.5) * 1.25, 1.1 + (4 - r) * 1.55, WZ];
    const q = world.quad({ size: [CW, CH], material: resumeMats[i % 3] }); q.renderOrder = 2; q.userData.home = home; set.add(q); cards.push(q);
    const s = world.quad({ size: [CW * 1.05, CW * 1.05], material: stampMat }); s.renderOrder = 3; set.add(s); stamps.push(s);
  }
  const order = (() => { const r = mulberry32(8); const a = cards.map((_, i) => i); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
  const stampT = (i) => T.rejections - 0.1 + order.indexOf(i) * 0.03;
  const flyT = (i) => -0.25 + order.indexOf(i) * 0.035;
  // silence: inbox pill + muted bell
  const zero = pill(3.6, 0.8, 'NEW MESSAGES: 0', { at: [0, 5.0, -3.0], bg: INKC, fg: '#ffffff', rim: '#8a93ad', order: 7 }); set.add(zero);
  const bell = sign(1.2, 1.2, (g, w, h) => { g.fillStyle = '#c9d2e6'; g.beginPath(); g.moveTo(w * 0.25, h * 0.7); g.quadraticCurveTo(w * 0.25, h * 0.2, w * 0.5, h * 0.2); g.quadraticCurveTo(w * 0.75, h * 0.2, w * 0.75, h * 0.7); g.lineTo(w * 0.82, h * 0.78); g.lineTo(w * 0.18, h * 0.78); g.closePath(); g.fill(); g.beginPath(); g.arc(w / 2, h * 0.84, w * 0.07, 0, 7); g.fill(); g.strokeStyle = RED; g.lineWidth = 18; g.lineCap = 'round'; g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.88); g.stroke(); }, { px: 240, at: [0, 6.2, -3.0], order: 7 }); set.add(bell);
  // the founder's message: phone
  const PH = new THREE.Group(); PH.position.set(-0.2, 4.0, -1.6); set.add(PH);
  PH.add(world.box({ size: [2.7, 5.2, 0.25], at: [0, 0, -0.14], color: '#14142a' }));
  const screen = sign(2.45, 4.95, (g, w, h) => {
    g.fillStyle = '#e9edf7'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h * 0.14);
    g.fillStyle = VIO; g.beginPath(); g.arc(w * 0.16, h * 0.07, h * 0.04, 0, 7); g.fill(); txt(g, 'F', w * 0.16, h * 0.072, h * 0.045, '#ffffff');
    txt(g, 'Founder', w * 0.32, h * 0.055, h * 0.035, INKC, { align: 'left' }); txt(g, 'Startup  ·  now', w * 0.32, h * 0.095, h * 0.024, '#7a829a', { align: 'left', weight: 700 });
    g.fillStyle = '#c8cee0'; g.fillRect(0, h * 0.14 - 3, w, 6);
  }, { px: 220, at: [0, 0, 0.0], order: 2 }); screen.material.color.setScalar(0.9); PH.add(screen);
  const m1 = sign(2.0, 0.9, (g, w, h) => { g.fillStyle = '#ffffff'; rr(g, 6, 6, w - 12, h - 12, 40); g.fill(); txt(g, 'Saw your video.', w * 0.08, h * 0.36, fit(g, 'Saw your video.', h * 0.26, w * 0.84), INKC, { align: 'left' }); txt(g, 'Loved it.', w * 0.08, h * 0.7, h * 0.24, INKC, { align: 'left' }); }, { px: 240, at: [-0.1, 1.6, 0.03], order: 4 }); PH.add(m1);
  const m2 = sign(2.2, 1.1, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 44); g.fillStyle = GOLD; g.fill(); g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, 'INTERVIEW', w / 2, h * 0.36, fit(g, 'INTERVIEW', h * 0.34, w * 0.8), INKC); txt(g, 'ON MONDAY', w / 2, h * 0.7, fit(g, 'ON MONDAY', h * 0.3, w * 0.8), INKC); }, { px: 240, at: [0, 0.45, 0.05], order: 5 }); PH.add(m2);
  const later = sign(3.6, 0.9, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, h * 0.4); g.fillStyle = INKC; g.fill(); g.lineWidth = 8; g.strokeStyle = TEAL; g.stroke(); txt(g, '3 DAYS LATER', w / 2, h / 2 + 3, fit(g, '3 DAYS LATER', h * 0.5, w * 0.8), '#ffffff'); }, { px: 240, at: [0, 6.6, -1.4], order: 7 }); set.add(later);
  // end cards
  const motto = sign(4.2, 1.5, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 40); g.fillStyle = INKC; g.fill(); g.lineWidth = 10; g.strokeStyle = GOLD; g.stroke(); txt(g, 'YOUR STORY IS', w / 2, h * 0.33, fit(g, 'YOUR STORY IS', h * 0.28, w * 0.84), '#ffffff'); txt(g, 'YOUR RESUME', w / 2, h * 0.68, fit(g, 'YOUR RESUME', h * 0.3, w * 0.84), GOLD); }, { px: 230, at: [0, 6.3, -1.0], order: 8 }); set.add(motto);
  const cta = sign(3.4, 0.95, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, h * 0.35); g.fillStyle = GREEN; g.fill(); g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, 'COMMENT HIRED', w / 2, h / 2 + 3, fit(g, 'COMMENT HIRED', h * 0.48, w * 0.84), '#ffffff'); }, { px: 240, at: [0, 5.2, -0.9], order: 8 }); set.add(cta);
  set.add(P.confetti({ at: [0, 5.2, -1.0], t0: T.interview + 0.05, count: 160, speed: 5, gravity: 3, life: 2.2, colors: [GOLD, TEAL, '#ffffff', VIO, GREEN], seed: 9 }));
  set.add(fx.burst({ at: [0, 5.2, -0.7], t0: T.key + 0.05, count: 60, speed: 3, gravity: 2.5, life: 1.0, color: '#c8ffd8', mote: 0.06, intensity: 1.4, dir: [0, 0.3, 1], cone: 1.2, seed: 11 }));
  set.add(fx.dust({ center: [0, 3, -3], size: [10, 6, 6], count: 60, color: '#bcd8ff', mote: 0.03, intensity: 1.0 }));
  set.add(world.ambient({ sky: '#c8d4ff', ground: '#1c2c5c', intensity: 0.6 }));
  set.add(world.sun({ from: [5, 10, 8], to: [0, 2, -4], color: '#e6ecff', intensity: 0.3, area: 10, mapSize: 1024 }));
  set.add(world.spot({ from: [0, 9, 4], to: [0, 3, -4], color: '#ffe6c8', intensity: 0.1, angle: 40, penumbra: 0.8, mapSize: 1024 }));
  set.onUpdate((t) => {
    const end = t > 36.5;
    cards.forEach((q, i) => {
      const h = q.userData.home; const u = E.outCubic(seg(t, flyT(i), flyT(i) + 0.55));
      const r0 = [h[0] * 0.3 + Math.sin(i) * 3, h[1] * 0.4 + 2, 8];
      q.position.set(lerp(r0[0], h[0], u), lerp(r0[1], h[1], u), lerp(r0[2], h[2], u)); q.rotation.set((1 - u) * 1.2, (1 - u) * (i % 2 ? 1 : -1) * 1.5, (1 - u) * 0.8 * Math.sin(i));
      q.visible = t > flyT(i);
      // silence: everything dims
      q.material.color.setScalar(end ? 0.35 : t > T.silence ? lerp(1, 0.55, seg(t, T.silence, T.silence + 0.6)) : 1);
      const s = stamps[i]; const st = stampT(i);
      s.visible = t > st; if (s.visible) { const k = 1 + 1.2 * (1 - E.outCubic(seg(t, st, st + 0.12))); s.scale.setScalar(k); s.position.set(h[0], h[1] - 0.1, h[2] + 0.03); }
      s.material.color.setScalar(end ? 0.4 : 1);
    });
    setS(zero, t > T.silence - 0.05 && t < 7.2 ? pop(t, T.silence - 0.05, 0.3) : 0);
    setS(bell, t > T.silence + 0.15 && t < 7.2 ? pop(t, T.silence + 0.15, 0.3) : 0); bell.rotation.z = bob(t, 0.12, 1.4);
    PH.visible = end; setS(PH, end ? E.outBack(seg(t, 36.95, 37.4), 1.4) * (1 - E.inBack(seg(t, T.story - 0.4, T.story - 0.1), 1.5)) : 0); PH.rotation.y = 0.12 + bob(t, 0.04, 0.4); PH.position.y = 4.0 + bob(t, 0.05, 0.5);
    setS(m1, t > T.message - 0.05 ? pop(t, T.message - 0.05, 0.3) : 0);
    setS(m2, t > T.interview - 0.05 ? pop(t, T.interview - 0.05, 0.4, 2.8) : 0);
    setS(later, t > T.three - 0.05 && t < T.message ? pop(t, T.three - 0.05, 0.3) : 0);
    setS(motto, t > T.story - 0.2 ? pop(t, T.story - 0.2, 0.35) : 0); motto.rotation.z = bob(t, 0.015, 0.5);
    setS(cta, t > T.key - 0.03 ? pop(t, T.key - 0.03, 0.36) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- SET: Sam's room
function room() {
  const set = new Set3D({
    background: '#2a2140', fog: { color: '#2a2140', density: 0.03 },
    grade: { vignette: 0.32, vignetteColor: '#0a0614', saturation: 1.08, contrast: 1.04 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#fff8f0',
  });
  const W = 7, H = 5.2, D = 7;
  set.add(world.room({ w: W, h: H, d: D, wall: { map: world.paintedTexture({ base: '#4a5a8a', count: 260, seed: 4 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#8a5a3a', planks: 5 }), tile: 2 }, ceiling: { color: '#4a5a8a' }, open: ['front'] }));
  const BZ = -D / 2;
  // window (evening), posters, shelf
  set.add(sign(1.8, 1.3, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a3a7a'); gr.addColorStop(1, '#ff9a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a30'; for (let i = 0; i < 6; i++) g.fillRect(i * w / 6 + 6, h * (0.55 + (i % 3) * 0.1), w / 8, h); g.fillStyle = '#3a3a5a'; g.fillRect(w / 2 - 8, 0, 16, h); g.lineWidth = 20; g.strokeStyle = '#3a3a5a'; g.strokeRect(0, 0, w, h); }, { px: 220, at: [-2.0, 2.2, BZ + 0.03], order: 1 }));
  set.add(sign(0.9, 1.2, (g, w, h) => { g.fillStyle = TEAL; g.fillRect(0, 0, w, h); txt(g, 'SHIP IT', w / 2, h * 0.5, fit(g, 'SHIP IT', h * 0.2, w * 0.8), INKC); }, { px: 240, at: [1.8, 2.35, BZ + 0.03], order: 1 }));
  set.add(world.box({ size: [1.4, 0.06, 0.3], at: [2.0, 1.5, BZ + 0.15], color: '#3a2a20' }));
  [[1.5, GOLD], [1.85, VIO], [2.2, RED], [2.5, TEAL]].forEach(([x, c]) => set.add(world.box({ size: [0.14, 0.32, 0.22], at: [x, 1.7, BZ + 0.15], color: c })));
  // desk, chair, laptop (app on screen), mug
  set.add(world.box({ size: [2.4, 0.06, 0.8], at: [0, 0.74, -1.05], color: '#e8e2d6' }));
  for (const [x, z] of [[-1.1, -1.35], [1.1, -1.35], [-1.1, -0.75], [1.1, -0.75]]) set.add(world.box({ size: [0.06, 0.72, 0.06], at: [x, 0.36, z], color: '#5a5a6a' }));
  const chair = new THREE.Group(); chair.position.set(0, 0, -1.85); set.add(chair);
  chair.add(world.box({ size: [0.55, 0.08, 0.5], at: [0, 0.38, 0], color: '#2a2a3a' }));
  chair.add(world.box({ size: [0.55, 0.7, 0.08], at: [0, 0.78, -0.26], color: '#2a2a3a' }));
  chair.add(world.box({ size: [0.06, 0.36, 0.06], at: [0, 0.18, 0], color: '#5a5a6a' }));
  const LAP = new THREE.Group(); LAP.position.set(0.75, 0.77, -1.15); LAP.rotation.y = -0.55; set.add(LAP);
  LAP.add(world.box({ size: [0.62, 0.025, 0.42], at: [0, 0.012, 0], color: '#b8bcc8' }));
  const lid = new THREE.Group(); lid.position.set(0, 0.02, -0.2); lid.rotation.x = -0.25; LAP.add(lid);
  lid.add(world.box({ size: [0.62, 0.4, 0.02], at: [0, 0.2, 0], color: '#b8bcc8' }));
  // the laptop screen faces the desk front (toward +Z after the group's yaw)
  const lapScreen = sign(0.56, 0.35, drawLaptopApp, { px: 520, at: [0, 0.2, 0.012], glowI: 0.7, order: 2 }); lid.add(lapScreen);
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.055, 0.13, 14), toon(GOLD)); mug.position.set(-0.7, 0.84, -1.0); set.add(mug);
  // phone on a ring light, facing Sam (toward -Z)
  const RL = new THREE.Group(); RL.position.set(-1.05, 0, 0.05); RL.rotation.y = -0.45; set.add(RL);
  for (const a of [0, 2.1, 4.2]) { const l = world.box({ size: [0.03, 1.0, 0.03], at: [Math.sin(a) * 0.16, 0.48, Math.cos(a) * 0.16], color: '#2a2a32' }); l.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); RL.add(l); }
  RL.add(world.box({ size: [0.03, 0.4, 0.03], at: [0, 1.15, 0], color: '#2a2a32' }));
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.03, 10, 32), neon('#fff2dc', 1.0)); ring.position.set(0, 1.42, 0); RL.add(ring);
  RL.add(world.box({ size: [0.13, 0.24, 0.02], at: [0, 1.42, 0.0], color: '#14141c' }));
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), neon(RED, 1.2)); rec.position.set(0.045, 1.52, -0.015); RL.add(rec);
  // overlays
  const recPill = pill(0.7, 0.22, 'REC  1:00', { at: [-0.25, 1.88, -1.6], bg: RED, fg: '#ffffff', rim: '#ffd0d4', order: 6 }); set.add(recPill);
  const proud = pill(1.3, 0.3, 'PROUDEST PROJECT', { at: [0.8, 1.55, -0.7], rot: [0, -0.5, 0], bg: GOLD, fg: INKC, rim: '#ffffff', order: 6 }); set.add(proud);
  const take = sign(0.7, 0.45, (g, w, h) => { g.fillStyle = '#1a1a22'; rr(g, 0, h * 0.28, w, h * 0.72, 16); g.fill(); g.fillStyle = '#ffffff'; for (let i = 0; i < 6; i++) { g.save(); g.translate(i * w / 6, 0); g.beginPath(); g.moveTo(0, 0); g.lineTo(w / 12, 0); g.lineTo(w / 6, h * 0.26); g.lineTo(w / 12, h * 0.26); g.fill(); g.restore(); } txt(g, 'TAKE 1', w / 2, h * 0.64, fit(g, 'TAKE 1', h * 0.36, w * 0.8), '#ffffff'); }, { px: 300, at: [-0.45, 1.8, -1.6], order: 6 }); set.add(take);
  const fillers = [['UM,', T.um, [-0.5, 1.75]], ['SO,', T.so2, [0.5, 1.8]], ['BASICALLY,', T.basically, [-0.3, 2.12]], ['I,', T.i, [0.55, 2.2]], ['UH,', T.uh, [0.1, 2.45]]].map(([s, t0, [x, y]]) => { const q = bubble(s.length > 4 ? 0.9 : 0.5, 0.4, s, { at: [x, y, -1.6] }); q.material.color.setScalar(0.88); q.userData.t0 = t0; set.add(q); return q; });
  const posted = pill(1.2, 0.34, 'POSTED', { at: [0, 2.05, -1.5], bg: GREEN, fg: '#ffffff', rim: '#ffffff', order: 7 }); set.add(posted);
  set.add(P.confetti({ at: [0, 2.3, -0.6], t0: T.posted, count: 110, speed: 3.5, gravity: 3, life: 1.6, colors: [GREEN, GOLD, '#ffffff', TEAL], seed: 13 }));
  // magic moment: the real ShifuCut app on a phone floating over the desk (BRIEF_APP.md)
  const samPreview = (g, x, y, w, h, tt) => A.creatorPreview(g, x, y, w, h, tt, { hair: '#1a1420', shirt: BLUE, room: '#c9d2ee' });
  const ph = A.appPhone({ w: 0.8, at: PHONE, opts: { name: 'Sam', title: 'Proudest project', preview: samPreview, length: 58, rawLength: 245 }, script: [
    { t: T.dropped, screen: 'home', dur: 1.3, opts: { count: 0, saved: '0 h 0 m' } },
    { t: 200, screen: 'editor', dur: 3, opts: { hook: 'I BUILT THIS FOR MY MOM', fillers: ['um', 'redo', 'uh', 'redo', 'um'], words: ['I', 'built', 'this', 'in', 'a', 'weekend', 'because', 'my', 'mom', 'needed', 'it'], cuts: 38 } },
    { t: T.captions, screen: 'export', dur: 1.0, opts: { hook: 'MY MOM NEEDED IT', doneText: 'Ready to post' } },
  ] });
  set.add(ph.group);
  // editor clock: ums + restarts snip between "ums" and the 2nd "vanished", the hook flies on "went first", captions run under the quote
  const pl = (t, pts) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], seg(t, pts[i - 1][0], pts[i][0])); return pts[pts.length - 1][1]; };
  const phoneClock = (t) => (t < T.shifu - 0.05 || t >= T.captions ? t : 200 + 3 * pl(t, [[T.shifu, 0], [T.ums, 0.3], [T.vanished2 + 0.3, 0.6], [T.went - 0.1, 0.6], [T.firstL + 0.15, 0.78], [T.captions - 0.4, 1]]));
  // 3D flourish beside the phone: UMS / RESTARTS tags pop on their words, snipped on "vanished"
  const tags = [['UMS', T.ums, T.vanished, -1, 2.55], ['RESTARTS', T.restarts, T.vanished2, 1, 2.35]].map(([s, t0, t1, side, y]) => { const q = pill(0.46, 0.16, s, { bg: '#c0303e', fg: '#ffffff', rim: '#ffd0d0', order: 6 }); q.userData = { t0, t1, side, y }; set.add(q); return q; });
  set.add(fx.burst({ at: [PHONE[0], PHONE[1] - 0.85, PHONE[2] + 0.15], t0: T.vanished, count: 34, speed: 1.8, gravity: 5, life: 0.7, color: '#ff5470', mote: 0.03, intensity: 0.9, dir: [0, -0.3, 1], cone: 0.9, seed: 51 }));
  set.add(fx.burst({ at: [PHONE[0], PHONE[1] - 0.85, PHONE[2] + 0.15], t0: T.vanished2, count: 34, speed: 1.8, gravity: 5, life: 0.7, color: '#ff8a5a', mote: 0.03, intensity: 0.9, dir: [0, -0.3, 1], cone: 0.9, seed: 52 }));
  // light: warm desk lamp + cool monitor
  set.add(world.ambient({ sky: '#d8d0ff', ground: '#4a3a5a', intensity: 0.58 }));
  set.add(world.sun({ from: [-4, 6, 5], to: [0, 0, -1], color: '#ffe8d0', intensity: 0.3, area: 7, mapSize: 1024 }));
  set.add(world.spot({ from: [-0.05, 1.5, 0.3], to: [0, 1.1, -1.85], color: '#fff2dc', intensity: 0.15, angle: 40, penumbra: 0.8, mapSize: 1024 }));
  set.add(fx.dust({ center: [0, 2, -1], size: [4, 2, 3], count: 30, color: '#fff4dc', mote: 0.025, intensity: 0.9 }));

  set.onUpdate((t) => {
    rec.visible = t > T.recorded - 0.1 && t < 22.2;
    setS(recPill, t > T.one - 0.05 && t < 13.9 ? pop(t, T.one - 0.05, 0.3) : 0);
    setS(proud, t > T.proudest - 0.05 && t < 13.9 ? pop(t, T.proudest - 0.05, 0.3) : 0);
    setS(take, t > T.first - 0.05 && t < 16.1 ? pop(t, T.first - 0.05, 0.3) : 0); take.rotation.z = bob(t, 0.05, 0.9);
    fillers.forEach((q, i) => { setS(q, t > 16.1 && t < 20.45 ? pop(t, q.userData.t0 - 0.04, 0.28) : 0); q.rotation.z = bob(t, 0.06, 1.1, i * 0.3); });
    setS(posted, t > T.posted - 0.05 && t < 36.9 ? pop(t, T.posted - 0.05, 0.35) : 0);
    // app phone: small beside Sam on "dropped", centred and face-on for the close-ups, gone before "posted"
    const pv = t > T.dropped - 0.05 && t < 35.7; ph.group.visible = pv;
    if (pv) {
      ph.tick(phoneClock(t));
      if (t < T.shifu - 0.17) { ph.group.position.set(0.62, 1.55, -0.9); ph.group.rotation.set(0, -0.3, 0); setS(ph.group, 0.8 * E.outBack(seg(t, T.dropped, T.dropped + 0.35), 1.6)); }
      else { ph.group.position.set(PHONE[0], PHONE[1] + bob(t, 0.012, 0.5), PHONE[2]); ph.group.rotation.set(0, 0, bob(t, 0.01, 0.4)); setS(ph.group, 1); }
    }
    tags.forEach((q, i) => {
      const { t0, t1, side, y } = q.userData; const a = t - t1;
      const v = t > t0 - 0.05 && t < t1 + 0.6 ? pop(t, t0 - 0.04, 0.3) * clamp01(1 - Math.max(0, a) * 1.8) : 0;
      setS(q, v); q.position.set(PHONE[0] + side * 0.46 + (a > 0 ? side * a * 0.6 : 0), y - (a > 0 ? 3.5 * a * a : 0), PHONE[2] + 0.15); q.rotation.z = a > 0 ? a * 4 * side : bob(t, 0.05, 0.9, i);
    });
  });
  return set;
}

// ---------------------------------------------------------------- shots (merged per scene)
const FR1 = 1 / 30;
function merge(parts, groupStarts) {
  const out = [];
  groupStarts.forEach((g0, gi) => {
    const g1 = groupStarts[gi + 1] ?? 1e9;
    const ps = parts.filter((x) => x.start >= g0 - 1e-6 && x.start < g1 - 1e-6);
    const camera = [], ups = [], actors = {};
    ps.forEach((x, i) => {
      const next = ps[i + 1]?.start ?? g1;
      x.camera.forEach((k, j) => camera.push(i > 0 && j === 0 ? { ...k, t: x.start - FR1, frames: 1, ease: 'step' } : k));
      ups.push([x.start, x.update]);
      for (const [name, a] of Object.entries(x.actors ?? {})) {
        const A = actors[name] ??= { at: a.at, face: a.face, track: [], talk: [] };
        A.track.push({ t: i === 0 ? x.start - 0.2 : x.start, at: a.at, face: a.face });
        a.track.forEach((k) => { const t = i === 0 ? k.t : Math.max(k.t, x.start); if (t < next) A.track.push({ ...k, t }); });
        (a.talk ?? []).forEach((w) => A.talk.push(w));
      }
    });
    const first = ps[0];
    out.push({
      id: first.id, set: first.set, start: first.start, transition: first.transition, camera,
      update: (ctx) => { let f = null; for (const [t0, fn] of ups) if (ctx.t >= t0 - FR1 * 0.5) f = fn; if (f) f(ctx); },
      ...(Object.keys(actors).length ? { actors } : {}),
    });
  });
  return out;
}
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const SEAT = [0, 0, -1.85];
const sitTalk = (t0, t1) => P.loop({ t0, t1, poses: [['sit', { headTilt: 6 }], ['sit', { armR: [40, 60, 70, 70], headTilt: -4 }], ['sit', { armL: [40, 60, 70, 70], headNod: 4 }]], every: 7 });

export default defineVideo({
  cast: {
    sam: { size: 0.5, body: { color: BLUE, pattern: 'plain', width: 0.66 }, hair: { style: 'cap', color: '#1a1420' }, expr: 'neutral' },
  },
  sets: { inbox, room },

  shots: merge([
    // ---- A. INBOX: forty applications, forty rejections, silence
    cut({ id: 'apps', set: 'inbox', start: 0,
      camera: [{ t: 0, pos: [0.6, 2.6, 5.5], look: [0, 3.6, -6], fov: 60, push: 0.02, arc: -1 },
        { t: 0, frames: 60, pos: [-1.6, 3.4, 2.2], look: [-0.8, 4.2, -6], fov: 58, push: 0.04, arc: -1.5, ease: 'outCubic' }],
      update: P.camFx({ punch: [[T.applications, 0.06, 0.2]] }),
    }),
    cut({ id: 'stamps', set: 'inbox', start: 2.25,
      camera: [{ t: 2.2, pos: [1.2, 4.6, 1.2], look: [0.8, 4.4, -6], fov: 58, push: 0.04, arc: 2 }],
      update: P.camFx({ shake: (t) => (t < 4.1 ? 0.012 : 0.004), hits: [T.rejections, 3.2, 3.6], hitAmp: 0.05 }),
    }),
    cut({ id: 'silence', set: 'inbox', start: 4.1,
      camera: [{ t: 4.0, pos: [0, 3.6, 6.5], look: [0, 4.4, -6], fov: 60, push: 0.06, arc: 1 }],
      update: P.camFx({ punch: [[T.silence, 0.08, 0.6]] }),
    }),
    // ---- B. ROOM: Sam tries something different
    cut({ id: 'sam', set: 'room', start: 7.15,
      camera: [{ t: 7.1, pos: [1.0, 1.35, 0.9], look: [0, 1.0, -1.85], fov: 52, push: 0.05, arc: -2 }],
      update: P.camFx({ punch: [[T.different, 0.08, 0.2]] }),
      actors: { sam: { at: SEAT, face: 0, track: [{ t: 7.0, pose: ['sit', { headNod: -10 }], expr: 'sad' }, { t: T.tried, pose: ['sit', { armR: [30, 70, 150, 60], headTilt: 10 }], expr: 'suspicious' }, { t: T.different, pose: ['sit', { armR: [150, 0, 172, 0] }], expr: 'excited' }] } },
    }),
    cut({ id: 'record', set: 'room', start: 9.4,
      camera: [{ t: 9.3, pos: [-0.9, 1.5, 1.5], look: [0, 1.1, -1.85], fov: 52, push: 0.05, arc: 2 },
        { t: 12.0, frames: 16, pos: [1.6, 1.25, 0.1], look: [0.6, 0.95, -1.2], fov: 50, push: 0.05, arc: -1.5, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.one, 0.05, 0.2], [T.proudest, 0.05, 0.2]] }),
      actors: { sam: { at: SEAT, face: 0, track: [{ t: 9.3, pose: 'sit', expr: 'happy' }, ...sitTalk(9.9, 13.9)], talk: [[9.9, 13.5]] } },
    }),
    cut({ id: 'mess', set: 'room', start: 13.9,
      camera: [{ t: 13.8, pos: [0.15, 1.2, 1.9], look: [0, 1.25, -1.85], fov: 50, push: 0.06, arc: -1.5 }],
      update: P.camFx({ punch: [[T.mess, 0.06, 0.2]] }),
      actors: { sam: { at: SEAT, face: 0, track: [{ t: 13.8, pose: 'sit', expr: 'neutral' }, { t: T.mess, pose: ['sit', { headTilt: 10, armR: [30, 70, 150, 60] }], expr: 'worried' }] } },
    }),
    cut({ id: 'fillers', set: 'room', start: 16.1,
      camera: [{ t: 16.0, pos: [-0.5, 1.3, 1.6], look: [0, 1.25, -1.85], fov: 54, push: 0.03, arc: 2 },
        { t: 18.0, frames: 12, pos: [0.6, 1.3, 1.5], look: [0.05, 1.3, -1.85], fov: 54, push: 0.04, arc: -2, ease: 'inOutCubic' }],
      update: P.camFx({ hits: [T.um, T.so2, T.basically, T.i, T.uh], hitAmp: 0.02, dutch: (t) => 3 * Math.sin(t * 2) }),
      actors: { sam: { at: SEAT, face: 0, track: [...P.loop({ t0: 16.0, t1: 20.4, poses: [['sit', { headTilt: 10 }], ['sit', { headTilt: -6, armR: [40, 60, 70, 70] }], ['sit', { headNod: 8, armL: [30, 70, 150, 60] }]], every: 9, exprs: ['worried', 'neutral', 'worried'] })], talk: [[16.3, 20.2]] } },
    }),
    cut({ id: 'giveup', set: 'room', start: 20.45,
      camera: [{ t: 20.4, pos: [1.3, 1.0, 0.7], look: [0, 0.9, -1.85], fov: 52, push: 0.06, arc: 2.5 }],
      update: P.camFx({ punch: [[T.up, 0.06, 0.3]] }),
      actors: { sam: { at: SEAT, face: 0, track: [{ t: 20.4, pose: ['sit', { headNod: -6 }], expr: 'sad' }, { t: T.gave, pose: ['sitSlump', { headNod: -14 }], expr: 'sad' }] } },
    }),
    cut({ id: 'drop', set: 'room', start: 22.25,
      camera: [{ t: 22.2, pos: [0.6, 1.5, 2.6], look: [0.3, 1.3, -1.6], fov: 54, push: 0.05, arc: 1.5 }],
      update: P.camFx({ punch: [[T.instead, 0.05, 0.2], [T.dropped, 0.05, 0.2]] }),
      actors: { sam: { at: SEAT, face: 0, track: [{ t: 22.2, pose: ['sit', { headNod: 4 }], expr: 'suspicious' }, { t: T.dropped, pose: ['sit', { armR: [120, 0, 150, 0] }], expr: 'excited' }] } },
    }),
    // magic moment: the ShifuCut editor, phone face-on in the upper 2/3 of the frame
    cut({ id: 'app', set: 'room', start: T.shifu - 0.15,
      camera: [{ t: T.shifu - 0.2, pos: [1.05, 1.80, 2.80], look: [0.75, 1.80, -0.6], fov: 48, push: 0.015, arc: -0.8 }],
      update: P.camFx({ punch: [[T.shifu, 0.05, 0.2]] }),
      actors: { sam: { at: SEAT, face: 0, track: [{ t: 24.5, pose: ['sit', { armL: [120, 0, 150, 0], armR: [120, 0, 150, 0] }], expr: 'surprised' }] } },
    }),
    cut({ id: 'vanish', set: 'room', start: 26.0,
      camera: [{ t: 25.95, pos: [0.35, 1.80, 2.75], look: [0.75, 1.80, -0.6], fov: 48, push: 0.02, arc: 0.6 },
        { t: 27.4, frames: 12, pos: [1.10, 1.80, 2.80], look: [0.75, 1.80, -0.6], fov: 48, push: 0.02, arc: -0.6, ease: 'inOutCubic' }],
      update: P.camFx({ hits: [T.vanished, T.vanished2], hitAmp: 0.04 }),
      actors: { sam: { at: SEAT, face: 0, track: [{ t: 25.9, pose: 'sit', expr: 'surprised' }] } },
    }),
    cut({ id: 'line', set: 'room', start: 29.3,
      camera: [{ t: 29.2, pos: [0.75, 1.80, 2.85], look: [0.75, 1.80, -0.6], fov: 48, push: 0.025, arc: -0.8 },
        { t: 31.6, frames: 14, pos: [0.40, 1.80, 2.80], look: [0.75, 1.80, -0.6], fov: 48, push: 0.015, arc: 0.8, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.line, 0.05, 0.2], [T.quote, 0.04, 0.2]], hits: [T.firstL], hitAmp: 0.03 }),
      actors: { sam: { at: SEAT, face: 0, track: [{ t: 29.2, pose: 'sit', expr: 'excited' }, { t: T.mom, pose: ['sit', { headTilt: 8 }], expr: 'happy' }] } },
    }),
    cut({ id: 'export', set: 'room', start: T.captions - 0.05,
      camera: [{ t: T.captions - 0.1, pos: [1.00, 1.80, 2.70], look: [0.75, 1.80, -0.6], fov: 48, push: 0.03, arc: -1 }],
      update: P.camFx({ punch: [[T.captions, 0.05, 0.2]] }),
      actors: { sam: { at: SEAT, face: 0, track: [{ t: 34.4, pose: ['sit', { headTilt: 8 }], expr: 'happy' }] } },
    }),
    cut({ id: 'post', set: 'room', start: 35.7,
      camera: [{ t: 35.6, pos: [0.9, 1.6, 1.6], look: [0, 1.45, -1.6], fov: 54, push: 0.06, arc: -2 }],
      update: P.camFx({ hits: [T.posted], hitAmp: 0.04 }),
      actors: { sam: { at: SEAT, face: 0, track: [{ t: 35.6, pose: ['sit', { armR: [40, 60, 70, 70] }], expr: 'happy' }, { t: T.posted, pose: ['sit', { armL: [120, 0, 150, 0], armR: [120, 0, 150, 0] }], expr: 'excited' }] } },
    }),
    // ---- C. INBOX: the founder's message, CTA
    cut({ id: 'later', set: 'inbox', start: 36.9,
      camera: [{ t: 36.8, pos: [0.4, 4.0, 6.5], look: [0, 4.4, -1.6], fov: 58, push: 0.06, arc: 1.5 }],
      update: P.camFx({ punch: [[T.message, 0.08, 0.25], [T.interview, 0.1, 0.25]], hits: [T.interview], hitAmp: 0.05 }),
      actors: { sam: { at: [-1.3, 0, 0.8], face: 25, track: [{ t: 36.8, pose: 'stand', expr: 'neutral' }, { t: T.message, pose: ['holdUp', { headTilt: 8 }], expr: 'surprised' }, ...P.react('cheer', T.interview + 0.05, { dur: 1.6 })] } },
    }),
    cut({ id: 'motto', set: 'inbox', start: 41.6,
      camera: [{ t: 41.5, pos: [0, 4.6, 6.8], look: [0, 4.9, -1.0], fov: 58, push: 0.05, arc: -1.5 }],
      update: P.camFx({ punch: [[T.key, 0.06, 0.2]], hits: [T.key + 0.1], hitAmp: 0.03 }),
      actors: { sam: { at: [-1.5, 0, 0.2], face: 20, track: [{ t: 41.5, pose: 'hips', expr: 'smug' }] } },
    }),
  ], [0, 7.15, 36.9]),

  fx: [
    fx.flash({ t: T.rejections, frames: 3, strength: 0.2, bloom: 0.3, color: '#ffd0d0' }),
    fx.flash({ t: T.firstL, frames: 3, strength: 0.2, bloom: 0.3, color: '#ffe8c0' }),
    fx.flash({ t: T.interview, frames: 4, strength: 0.25, bloom: 0.3, color: '#fff0c8' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.22, bloom: 0.3, color: '#d0ffe0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.3,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: T.silence, gainDb: -6 }, { t: 7.15, gainDb: 0 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: 0.5, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.rejections - 0.1, file: 'audio/punch.wav', peakDb: -14 },
      { t: T.rejections + 0.25, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.rejections + 0.5, file: 'audio/punch.wav', peakDb: -17 },
      { t: T.rejections + 0.75, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.rejections + 1.0, file: 'audio/punch.wav', peakDb: -17 },
      { t: T.silence, file: 'audio/fail.wav', peakDb: -18 },
      { t: 7.15, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.different, file: 'audio/ding.wav', peakDb: -19 },
      { t: T.recorded, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.one, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.proudest, file: 'audio/sparkle.wav', peakDb: -21 },
      { t: T.first, file: 'audio/click.wav', peakDb: -18 },
      { t: T.um, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.so2, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.basically, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.i, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.uh, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.gave, file: 'audio/thud.wav', peakDb: -18 },
      { t: 22.25, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.shifu, file: 'audio/poof.wav', peakDb: -17 },
      { t: T.ums, file: 'audio/click.wav', peakDb: -21 },
      { t: T.vanished, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.restarts, file: 'audio/click.wav', peakDb: -21 },
      { t: T.vanished2, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.line, file: 'audio/ding.wav', peakDb: -17 },
      { t: T.went - 0.1, file: 'audio/swoosh.wav', peakDb: -19 },
      { t: T.firstL, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.quote, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.posted, file: 'audio/sparkle.wav', peakDb: -16 },
      { t: 36.9, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.three, file: 'audio/click.wav', peakDb: -20 },
      { t: T.message, file: 'audio/ding.wav', peakDb: -15 },
      { t: T.interview, file: 'audio/boom.wav', peakDb: -12 },
      { t: T.interview + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.story - 0.2, file: 'audio/hit.wav', peakDb: -17 },
      { t: T.key, file: 'audio/bell.wav', peakDb: -14 },
      { t: T.key + 0.05, file: 'audio/sparkle.wav', peakDb: -19 },
    ],
  },
});
