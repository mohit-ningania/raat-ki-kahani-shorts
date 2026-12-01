// #7 "Monday subah 7 baje" (Raat ka ritual). Voiceover: ElevenLabs Rudra, 50.5 s.
import { defineVideo, Set3D, world, fx, orbit, THREE } from 'acs';

// ---------------------------------------------------------------- word times (from words.json)
const T = {
  alarmOff: 2.37,   // "band"
  kaam: 3.27,        // "kaam karna"
  monday1: 6.27,     // "Monday" (motivation ... Monday subah)
  tuesday: 8.73,    // "Tuesday"
  gayab: 9.54,       // "gayab"
  faayda: 11.44,     // "faayda"
  saat: 12.69,       // "Saat baje,"
  brush: 13.71,     // "brush"
  phone: 14.7,     // "phone saamne rakho"
  minute: 16.4, topic: 17.28, take: 18.25,
  dost: 19.45,       // "dost"
  galti: 21.08,      // "Galti"
  rukna: 22.02,      // "rukna mat"
  bolte: 22.99,      // "Bas bolte raho"
  office: 24.56,     // "Phir office"
  metro: 26.44,     // "metro"
  auto: 27.28,       // "auto"
  clip: 28.31,       // "woh clip"
  daal: 29.29,       // "daal do"
  umm: 30.23,       // "Umm"
  kat: 30.54,        // "kat"
  captions: 31.66,  // "captions"
  pahunch: 33.25,    // "Aur office pahunchne tak"
  post: 35.17,       // "post"
  halka: 37.64,      // "halka"
  mushkil: 39.81,    // "mushkil"
  hoGaya: 41.78,     // "ho gaya"
  rMonday: 42.87, rSaat: 43.72, rTake: 44.87,
  save: 46.41,       // "save"
  keyword: 49.51,    // "MONDAY"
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
// green tick
function tick(size, at, rotY = 0, order = 3) {
  return sign(size, size, (g, w, h) => {
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(w * 0.16, h * 0.55); g.lineTo(w * 0.42, h * 0.8); g.lineTo(w * 0.86, h * 0.2);
    g.strokeStyle = '#2c1821'; g.lineWidth = w * 0.2; g.stroke(); g.strokeStyle = '#2fd16f'; g.lineWidth = w * 0.13; g.stroke();
  }, { px: 260, at, rot: [0, rotY, 0], order });
}
function pill(w, h, label, { at = [0, 0, 0], rotY = 0, bg = '#2c1821', fg = '#ffffff', order = 3 } = {}) {
  return sign(w, h, (g, W, H) => {
    rr(g, 4, 4, W - 8, H - 8, H / 2 - 4); g.fillStyle = bg; g.fill();
    g.font = `900 ${H * 0.52}px ${FONT}`; const fs = Math.min(H * 0.52, H * 0.52 * (W * 0.84) / g.measureText(label).width);
    txt(g, label, W / 2, H / 2, fs, fg);
  }, { px: 260, at, rot: [0, rotY, 0], order });
}
function bubble(fill, label, ink, at, w = 0.9) {
  return sign(w, w * 0.7, (g, W, H) => {
    g.fillStyle = '#2c1821'; rr(g, 6, 6, W - 12, H * 0.75, 40); g.fill();
    g.beginPath(); g.moveTo(W * 0.3, H * 0.7); g.lineTo(W * 0.22, H * 0.97); g.lineTo(W * 0.48, H * 0.75); g.fill();
    g.fillStyle = fill; rr(g, 16, 16, W - 32, H * 0.75 - 20, 32); g.fill();
    g.font = `900 ${H * 0.22}px ${FONT}`; const fs = Math.min(H * 0.22, H * 0.22 * (W * 0.8) / g.measureText(label).width);
    txt(g, label, W / 2, H * 0.41, fs, ink);
  }, { px: 300, at, order: 3 });
}
function bookmarkSign(at) {
  const b = group(at);
  b.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300, order: 3 }));
  return b;
}
function clockFace(hour, minute = 0) {
  return (g, w, h) => {
    g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill();
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; txt(g, String(i), w / 2 + Math.sin(a) * w * 0.38, h / 2 - Math.cos(a) * h * 0.38, w * 0.1, '#2c1821'); }
    g.lineCap = 'round'; g.strokeStyle = '#2c1821';
    const ha = ((hour + minute / 60) / 12) * Math.PI * 2; g.lineWidth = w * 0.045; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.sin(ha) * w * 0.22, h / 2 - Math.cos(ha) * h * 0.22); g.stroke();
    const ma = (minute / 60) * Math.PI * 2; g.lineWidth = w * 0.03; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.sin(ma) * w * 0.33, h / 2 - Math.cos(ma) * h * 0.33); g.stroke();
    g.fillStyle = '#e94b6a'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.035, 0, 7); g.fill();
  };
}

// ---------------------------------------------------------------- bedroom at sunrise
function bedroom() {
  const set = new Set3D({
    background: '#f6b38a', fog: { color: '#f7c8a0', density: 0.014 },
    grade: { vignette: 0.18, vignetteColor: '#7a3b1f', saturation: 1.06 },
    bloom: { strength: 0.6, radius: 0.5, threshold: 1.0 }, charTint: '#fff4ea',
  });
  set.add(world.room({
    w: 7.2, h: 4.2, d: 7.2,
    wall: { map: world.paintedTexture({ base: '#9fb4e0', count: 260, seed: 21 }), tile: 2.4 },
    floor: { map: world.plankTexture({ base: '#a8744f', planks: 4 }), tile: 2.2 },
    ceiling: { color: '#e8c9b4' }, open: ['front'],
  }));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), world.toon({ color: '#e39a6a' }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.4, 0.006, -0.6); rug.receiveShadow = true; set.add(rug);

  // bed against the back wall (left)
  set.add(world.box({ size: [2.6, 0.3, 1.9], at: [-1.9, 0.15, -2.65], color: '#5b3b2e' }));
  set.add(world.box({ size: [2.5, 0.14, 1.8], at: [-1.9, 0.37, -2.65], color: '#f2efe9' }));
  set.add(world.box({ size: [2.52, 0.12, 1.0], at: [-1.9, 0.43, -2.1], color: '#e46a4f' }));
  set.add(world.box({ size: [0.9, 0.16, 0.42], at: [-1.9, 0.53, -3.3], color: '#ffffff' }));
  set.add(world.box({ size: [2.6, 1.05, 0.12], at: [-1.9, 0.52, -3.56], color: '#5b3b2e' }));

  // bedside table + alarm clock
  set.add(world.box({ size: [0.62, 0.55, 0.55], at: [-0.25, 0.275, -2.75], color: '#7a5440' }));
  const alarm = group([-0.25, 0.55, -2.65]);
  const ab = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.12, 32), world.toon({ color: '#e94b6a' })); ab.rotation.x = Math.PI / 2; ab.position.y = 0.26; alarm.add(ab);
  alarm.add(sign(0.34, 0.34, clockFace(7, 0), { px: 400, at: [0, 0.26, 0.062] }));
  for (const sx of [-1, 1]) { alarm.add(ball(0.08, [sx * 0.14, 0.45, -0.01], world.toon({ color: '#f2b33d' }))); alarm.add(cyl(0.015, 0.015, 0.14, [sx * 0.12, 0.08, 0], '#2c1821', 8)); }
  alarm.add(ball(0.03, [0, 0.49, 0], world.toon({ color: '#2c1821' })));
  set.add(alarm);
  const rings = [0, 1].map((i) => sign(0.5, 0.5, (g, w, h) => { g.lineCap = 'round'; g.strokeStyle = '#2c1821'; g.lineWidth = w * 0.06; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(i ? 0 : w, h / 2, w * (0.3 + k * 0.18), i ? -0.6 : Math.PI - 0.6, i ? 0.6 : Math.PI + 0.6); g.stroke(); } }, { px: 200, at: [-0.25 + (i ? 0.42 : -0.42), 0.85, -2.6], order: 2 }));
  rings.forEach((r) => set.add(r));
  const ring = pill(0.95, 0.3, 'TRRRING!', { at: [-0.25, 1.28, -2.55], bg: '#ffd84a', fg: '#2c1821' }); set.add(ring);
  set.add(fx.burst({ at: [-0.25, 0.95, -2.55], t0: T.alarmOff, count: 26, speed: 2.0, gravity: 4, life: 0.5, color: '#ffe08a', dir: [0, 1, 0.3], cone: 1.0, mote: 0.04 }));

  // window above the bed with the sun rising behind it
  const win = world.barredWindow({ w: 1.5, h: 1.0, bars: 1, cross: 1, frame: '#fff2e2', bar: '#f3e2cc', glowColor: '#ffe2b0', intensity: 1.0, halo: 0.45 });
  win.position.set(-1.9, 2.6, -3.53); set.add(win);
  const sun = ball(0.24, [-1.7, 2.1, -3.62], world.glow({ color: '#ffb347', intensity: 2.2 })); set.add(sun);
  set.add(world.windowLight({ window: win, dir: [0.28, -0.5, 0.82], color: '#ffcf8a', intensity: 0.42 }));
  set.add(fx.lightShaft({ window: win, dir: [0.28, -0.5, 0.82], length: 5, color: '#ffe0b0', opacity: 0.3, spread: 1.3 }));

  // wall clock at 7:00
  const clock = group([0.75, 2.75, -3.53]);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.08, 48), world.toon({ color: '#2c1821' })); rim.rotation.x = Math.PI / 2; clock.add(rim);
  clock.add(sign(0.84, 0.84, clockFace(7, 0), { px: 400, at: [0, 0, 0.045] }));
  const clockGlow = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.025, 10, 64), world.glow({ color: '#ffd27a', intensity: 1.6 }));
  clockGlow.position.z = 0.03; clock.add(clockGlow);
  set.add(clock);
  set.add(world.box({ size: [1.2, 0.06, 0.3], at: [2.3, 1.85, -3.42], color: '#6b4a38' }));
  ['#e94b6a', '#f2b33d', '#3fa8a0', '#7c5cff', '#f08a3c'].forEach((c, i) => set.add(world.box({ size: [0.12, 0.34 + (i % 2) * 0.06, 0.24], at: [1.85 + i * 0.17, 2.06 + (i % 2) * 0.03, -3.42], color: c })));

  // motivation chart on the right wall: one bar per day
  const DAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const CW = 2.6, CH = 1.7;
  const chart = group([3.56, 2.35, -0.9], -Math.PI / 2);
  chart.add(sign(CW, CH, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#fdf7ec'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke();
    g.fillStyle = '#7c5cff'; g.fillRect(8, 8, w - 16, h * 0.17);
    txt(g, 'MOTIVATION', w / 2, h * 0.095, h * 0.11, '#ffffff');
    g.fillStyle = '#c9b9a0'; g.fillRect(w * 0.05, h * 0.82, w * 0.9, 4);
    for (let i = 0; i < 7; i++) txt(g, DAYS[i], (i + 0.5) * (w / 7), h * 0.9, h * 0.07, '#2c1821');
  }, { px: 260 }));
  const BH = [1.0, 0.12, 0.08, 0.06, 0.05, 0.1, 0.12];
  const bars = BH.map((hh, i) => {
    const g2 = group([-CW / 2 + (i + 0.5) * CW / 7, -CH * 0.32, 0.01]);
    const b = world.quad({ size: [0.24, 1.0], at: [0, 0.5, 0], material: world.glow({ color: i === 0 ? '#2fd16f' : '#f2b33d', intensity: 1.2 }) });
    b.renderOrder = 2; g2.add(b); g2.userData.h = hh; chart.add(g2); return g2;
  });
  const gayab = pill(0.9, 0.28, 'GAYAB!', { at: [-CW / 2 + 1.5 * CW / 7, 0.05, 0.03], bg: '#e94b6a' });
  chart.add(gayab);
  set.add(chart);
  set.add(fx.burst({ at: [3.45, 1.85, -0.9 + CW / 2 - 1.5 * CW / 7], t0: T.gayab, count: 30, speed: 2.2, gravity: 3, life: 0.6, color: '#ffd0a0', dir: [-1, 0.4, 0], cone: 1.2, mote: 0.045 }));

  // tripod + phone that appears on "phone saamne rakho"
  const tripod = group([0.95, 0, -0.35]);
  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.015, 0.015, 1.35, [Math.sin(a) * 0.2, 0.66, Math.cos(a) * 0.2], '#2c1821', 8); leg.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); tripod.add(leg); }
  tripod.add(cyl(0.02, 0.02, 0.2, [0, 1.38, 0], '#2c1821', 8));
  const tphone = group([0, 1.58, 0], -2.2);
  tphone.add(world.box({ size: [0.17, 0.32, 0.025], color: '#1c1a26' }));
  tphone.add(world.quad({ size: [0.15, 0.29], at: [0, 0, 0.014], material: world.glow({ color: '#9fd8ff', intensity: 1.1 }) }));
  const rec = ball(0.022, [0.05, 0.13, 0.02], world.glow({ color: '#ff3040', intensity: 2.4 })); tphone.add(rec);
  tripod.add(tphone);
  set.add(tripod);

  // floating cards: 1 MINUTE, 1 TOPIC, 1 TAKE
  const cards = ['1 MINUTE', '1 TOPIC', '1 TAKE'].map((s, i) => {
    const c = sign(0.82, 0.48, (g, w, h) => {
      rr(g, 6, 6, w - 12, h - 12, 22); g.fillStyle = '#2c1821'; g.fill();
      rr(g, 16, 16, w - 32, h - 32, 16); g.fillStyle = ['#7c5cff', '#f08a3c', '#2fa8a0'][i]; g.fill();
      txt(g, s, w / 2, h / 2, h * 0.28, '#ffffff');
    }, { px: 300, at: [-0.5 + i * 0.85, 2.85 + (i === 1 ? 0.12 : 0), -1.2], rot: [0, 0, (1 - i) * 0.06], order: 3 });
    set.add(c); return c;
  });
  // talking bubbles
  const dost = bubble('#fdf7ec', 'DOST, SUNO...', '#2c1821', [0.15, 2.65, -0.9], 1.0); set.add(dost);
  const atak = bubble('#ff4d5e', 'GALTI!', '#ffffff', [0.15, 2.65, -0.9], 0.85); set.add(atak);
  const raho = pill(1.5, 0.4, 'BOLTE RAHO ▶', { at: [0.15, 2.75, -0.9], bg: '#2fd16f', fg: '#2c1821' }); set.add(raho);

  set.add(plant([-3.0, 0, 2.3], 1.2));
  set.add(plant([2.9, 0, 2.4], 0.9));
  set.add(world.ambient({ sky: '#fff1dc', ground: '#d79a7a', intensity: 0.7 }));
  set.add(fx.dust({ center: [-0.6, 1.8, -1.6], size: [3.5, 2.8, 3.5], count: 55, color: '#fff1d0', mote: 0.026 }));

  set.onUpdate((t) => {
    // alarm: shakes and hops until it is slapped off
    const ringing = t < T.alarmOff;
    alarm.position.y = 0.55 + (ringing ? Math.abs(Math.sin(t * 26)) * 0.06 : 0);
    alarm.rotation.z = ringing ? Math.sin(t * 40) * 0.12 : 0;
    const sq = (t - T.alarmOff) * F; alarm.scale.set(1, sq >= 0 && sq < 2 ? 0.7 : 1, 1);
    rings.forEach((r, i) => { r.visible = ringing && Math.floor(t * 8 + i) % 2 === 0; });
    setS(ring, ringing ? 1 + bob(t, 0.06, 3) : outS(t, T.alarmOff)); ring.rotation.z = ringing ? Math.sin(t * 30) * 0.06 : 0;
    // sun rises on "faayda"
    const su = easeOut((t - (T.faayda - 0.8)) / 1.6);
    sun.position.y = 2.15 + 0.55 * su;
    clockGlow.material.color.set('#ffd27a').multiplyScalar(1.3 + 1.6 * Math.max(0, 1 - Math.abs(t - T.saat - 0.2) / 0.4));
    // motivation bars
    bars.forEach((g2, i) => {
      const t0 = i === 0 ? T.monday1 : T.monday1 + 0.4 + i * 0.05;
      let hh = g2.userData.h * popS(t, t0);
      if (i === 1) hh = t < T.tuesday ? 0.12 * popS(t, t0) : t < T.gayab ? 0.75 * popS(t, T.tuesday) : 0.75 * outS(t, T.gayab);
      g2.visible = hh > 0.001; g2.children[0].scale.y = Math.max(1e-3, hh); g2.children[0].position.y = 0.5 * hh;
    });
    setS(gayab, popS(t, T.gayab + 0.08)); gayab.position.y = 0.05 + bob(t, 0.02, 0.8);
    // tripod
    setS(tripod, popS(t, T.phone));
    rec.visible = t > T.minute && Math.floor(t * 2) % 2 === 0;
    cards.forEach((c, i) => { setS(c, popS(t, [T.minute, T.topic, T.take][i]) * (t < T.dost - 0.3 ? 1 : 0)); c.position.y = 2.85 + (i === 1 ? 0.12 : 0) + bob(t, 0.03, 0.5, i * 0.3); });
    setS(dost, popS(t, T.dost) * (t < T.galti ? 1 : 0));
    setS(atak, popS(t, T.galti) * (t < T.bolte ? 1 : 0));
    setS(raho, popS(t, T.bolte));
    [dost, atak, raho].forEach((b, i) => { b.position.y = 2.68 + bob(t, 0.03, 0.8, i * 0.3); });
  });
  return set;
}

// ---------------------------------------------------------------- metro carriage
const SEATS = [-3.0, -1.5, 0, 1.5, 3.0];
function metro() {
  const set = new Set3D({
    background: '#0e1630', fog: { color: '#1a2547', density: 0.035 },
    grade: { vignette: 0.3, vignetteColor: '#060a1c', saturation: 1.05 },
    bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, charTint: '#eef4ff',
  });
  set.add(world.room({
    w: 11, h: 2.7, d: 3.4,
    wall: { color: '#c9d4e2' }, floor: { map: world.tileTexture({ base: '#5b6478', n: 6, jitter: 0.03, line: 4 }), tile: 1.6 },
    ceiling: { color: '#e4ebf3' }, open: ['front'],
  }));
  set.add(world.box({ size: [11, 0.22, 0.02], at: [0, 0.95, -1.69], color: '#2f7fd1', shadow: false }));
  const streaks = [];
  for (let i = -2; i <= 2; i++) {
    const x = i * 2.2;
    set.add(world.quad({ size: [1.6, 0.8], at: [x, 1.75, -1.685], material: world.flat({ color: '#f7c08a' }) }));
    set.add(world.box({ size: [1.7, 0.06, 0.04], at: [x, 2.18, -1.67], color: '#8a96a8' }));
    set.add(world.box({ size: [1.7, 0.06, 0.04], at: [x, 1.32, -1.67], color: '#8a96a8' }));
  }
  // morning city (buildings) sliding past the windows
  const bm = [world.flat({ color: '#e0905e' }), world.flat({ color: '#c97a52' }), world.flat({ color: '#f0a870' })];
  for (let k = 0; k < 9; k++) { const s = world.quad({ size: [0.45, 0.25 + (k % 3) * 0.15], at: [0, 1.4 + (0.25 + (k % 3) * 0.15) / 2, -1.682], material: bm[k % 3] }); s.renderOrder = 1; set.add(s); streaks.push([s, k]); }
  set.add(world.box({ size: [8.6, 0.1, 0.55], at: [0, 0.39, -1.35], color: '#3a6fb5' }));
  set.add(world.box({ size: [8.6, 0.45, 0.1], at: [0, 0.68, -1.62], color: '#3a6fb5' }));
  set.add(world.box({ size: [8.6, 0.34, 0.5], at: [0, 0.17, -1.38], color: '#4a5468' }));
  for (const x of [-2.25, 2.25]) set.add(cyl(0.035, 0.035, 2.7, [x, 1.35, 0.35], '#c8ccd6', 12));
  { const rail = cyl(0.025, 0.025, 11, [0, 2.4, 0.35], '#c8ccd6', 8); rail.rotation.z = Math.PI / 2; set.add(rail); }
  const straps = [];
  for (let i = -4; i <= 4; i++) {
    const s = group([i * 1.1 + 0.55, 2.4, 0.35]);
    s.add(world.box({ size: [0.03, 0.28, 0.03], at: [0, -0.14, 0], color: '#2c1821' }));
    const r = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.015, 8, 20), world.toon({ color: '#f2b33d' })); r.position.y = -0.33; s.add(r);
    set.add(s); straps.push(s);
  }
  for (const x of [-3.3, 0, 3.3]) set.add(world.box({ size: [2.2, 0.05, 0.25], at: [x, 2.66, -0.4], material: world.glow({ color: '#f4f8ff', intensity: 1.25 }), shadow: false }));
  set.add(world.spot({ from: [0, 2.6, 0.8], to: [0, 0, -1.2], color: '#f2f6ff', intensity: 0.45, angle: 70, penumbra: 0.7 }));
  set.add(world.ambient({ sky: '#f2f6ff', ground: '#6a7a9a', intensity: 0.65 }));
  set.add(sign(1.2, 0.36, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 12); g.fillStyle = '#ffffff'; g.fill(); g.strokeStyle = '#2f7fd1'; g.lineWidth = 10; g.beginPath(); g.moveTo(w * 0.08, h / 2); g.lineTo(w * 0.92, h / 2); g.stroke(); for (let i = 0; i < 6; i++) { g.fillStyle = i === 2 ? '#e94b6a' : '#2f7fd1'; g.beginPath(); g.arc(w * (0.1 + i * 0.16), h / 2, 12, 0, 7); g.fill(); } txt(g, 'METRO', w * 0.5, h * 0.22, h * 0.2, '#2c1821'); }, { px: 260, at: [0, 2.45, -1.68] }));
  // METRO / AUTO tags over the creator
  const tagM = pill(0.9, 0.3, 'METRO', { at: [-0.35, 2.0, -0.95], bg: '#2f7fd1' }); set.add(tagM);
  const tagA = pill(0.9, 0.3, 'AUTO', { at: [0.6, 2.12, -0.95], bg: '#f2b33d', fg: '#2c1821' }); set.add(tagA);
  // the clip leaves the phone on "woh clip"
  const clip = sign(0.36, 0.5, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 18); g.fillStyle = '#2c1821'; g.fill(); rr(g, 14, 14, w - 28, h - 28, 12); g.fillStyle = '#f08a3c'; g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.38, h * 0.36); g.lineTo(w * 0.66, h * 0.5); g.lineTo(w * 0.38, h * 0.64); g.fill(); }, { px: 300, order: 3 });
  set.add(clip);
  set.add(fx.dust({ center: [0, 1.6, -0.4], size: [9, 2, 2.4], count: 50, color: '#ffffff', mote: 0.02 }));
  set.onUpdate((t) => {
    streaks.forEach(([s, k]) => { s.position.x = ((((k * 1.27 - t * 4) % 11) + 11) % 11) - 5.5; });
    straps.forEach((s, i) => { s.rotation.z = Math.sin(t * 2.2 + i * 0.7) * 0.12; s.rotation.x = Math.sin(t * 1.7 + i) * 0.06; });
    setS(tagM, popS(t, T.metro)); setS(tagA, popS(t, T.auto));
    tagM.position.y = 2.0 + bob(t, 0.025, 0.7); tagA.position.y = 2.12 + bob(t, 0.025, 0.7, 0.3);
    const u = clamp01((t - T.clip) / 0.9);
    clip.visible = t >= T.clip && t < T.clip + 0.95;
    clip.position.set(0.25 + u * 0.6, 1.35 + u * 1.2, -0.9 + u * 0.4); clip.rotation.z = u * 0.6;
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
  const screens = [
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'CLIP', w / 2, h * 0.4, h * 0.06, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#cbbcff'); },
    (g, w, h) => { header(g, w, h); rr(g, w * 0.1, h * 0.3, w * 0.8, h * 0.14, 20); g.fillStyle = '#2b2160'; g.fill(); txt(g, 'MONDAY CLIP  ✓', w / 2, h * 0.37, h * 0.05, '#7ee0a0'); txt(g, 'UPLOAD HO GAYA', w / 2, h * 0.55, h * 0.04, '#ffffff'); },
    (g, w, h) => { header(g, w, h); txt(g, 'AUTO CUT', w / 2, h * 0.3, h * 0.07, '#ffffff'); txt(g, '✂', w / 2, h * 0.45, h * 0.12, '#ff8ac6'); rr(g, w * 0.1, h * 0.62, w * 0.8, h * 0.04, 12); g.fillStyle = '#2b2160'; g.fill(); rr(g, w * 0.1, h * 0.62, w * 0.6, h * 0.04, 12); g.fillStyle = '#2fd16f'; g.fill(); },
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#3b2a8a'); gr.addColorStop(1, '#f08a3c'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.64, w * 0.15, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); g.fillStyle = '#f08a3c'; rr(g, w * 0.32, h * 0.72, w * 0.36, h * 0.22, 60); g.fill(); g.stroke(); },
  ].map((d) => { const q = sign(1.92, 3.95, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  const pills = [['captions', '#2c1821', '#ffd84a'], ['lag gaye!', '#ff3fa4', '#ffffff']].map(([s, bg, fg], i) => {
    const q = pill(1.5, 0.36, s, { at: [0, 1.25 - i * 0.45, 0.13], bg, fg, order: 3 }); PH.add(q); return q;
  });
  set.add(PH);
  set.add(fx.burst({ at: [0, 2.6, -1.3], t0: T.captions, count: 60, speed: 2.8, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));
  // timeline strip: the clip with umm chips inside
  const TL = group([0, 1.05, -0.45]);
  TL.add(world.box({ size: [3.6, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => { const g2 = new THREE.Group(); g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.42, '#ffffff'); }, { px: 300, at: [0, 0, 0.04], order: 1 })); TL.add(g2); return g2; };
  const greens = [seg(0.75, '#2fd16f', 'CLIP'), seg(0.75, '#2fd16f', 'CLIP'), seg(0.75, '#2fd16f', 'CLIP')];
  const reds = [seg(0.42, '#ff4d5e', 'UMM'), seg(0.42, '#ff4d5e', 'AAH'), seg(0.42, '#ff4d5e', 'UMM')];
  const before = { g: [-1.36, -0.13, 1.18], r: [-0.76, 0.47, 1.6] }, after = { g: [-0.78, 0.0, 0.78] };
  set.add(TL);
  reds.forEach((_, i) => set.add(fx.burst({ at: [before.r[i], 1.05, -0.35], t0: T.kat + i * 0.07, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));
  const fly = sign(0.5, 0.7, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 22); g.fillStyle = '#2c1821'; g.fill(); rr(g, 16, 16, w - 32, h - 32, 14); g.fillStyle = '#f08a3c'; g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.38, h * 0.36); g.lineTo(w * 0.66, h * 0.5); g.lineTo(w * 0.38, h * 0.64); g.fill(); txt(g, 'MON', w / 2, h * 0.8, h * 0.11, '#ffffff'); }, { px: 300, order: 3 });
  set.add(fly);
  const toks = [[-2.0, 3.6, 1.2, '#7c5cff'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#3fa8a0'], [1.6, 0.5, 2.4, '#e94b6a']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));
  set.onUpdate((t) => {
    const si = t < T.daal ? 0 : t < T.umm ? 1 : t < T.captions - 0.1 ? 2 : 3;
    screens.forEach((q, i) => { q.visible = i === si; });
    pills.forEach((q, i) => setS(q, popS(t, T.captions + i * 0.45)));
    const k = easeOut((t - T.kat - 0.05) / 0.45);
    greens.forEach((g2, i) => { g2.position.x = before.g[i] + (after.g[i] - before.g[i]) * k; });
    reds.forEach((g2, i) => {
      g2.position.x = before.r[i];
      setS(g2, outS(t, T.kat + i * 0.07));
      g2.position.y = t < T.kat ? Math.sin(t * 40 + i) * 0.015 : 0;
    });
    const t0 = T.daal - 0.55, u = clamp01((t - t0) / 0.55), e = u * u;
    fly.visible = t < T.daal;
    const a = [1.6, 2.9, 0.3], b = [0, 2.6, -1.4];
    const uu = t < t0 ? 0 : e;
    fly.position.set(a[0] + (b[0] - a[0]) * uu, a[1] + (b[1] - a[1]) * uu + Math.sin(u * Math.PI) * 0.5 + (t < t0 ? bob(t, 0.04, 0.8) : 0), a[2] + (b[2] - a[2]) * uu);
    fly.scale.setScalar(1 - 0.55 * uu); fly.rotation.z = (1 - u) * 0.4;
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- office (morning arrival)
function office() {
  const set = new Set3D({
    background: '#cfe3ee', fog: { color: '#d8e8f0', density: 0.02 },
    grade: { vignette: 0.2, vignetteColor: '#2a3a4a', saturation: 1.05 },
    bloom: { strength: 0.55, radius: 0.5, threshold: 1.0 }, charTint: '#ffffff',
  });
  set.add(world.room({ w: 6, h: 3.6, d: 6, wall: { map: world.paintedTexture({ base: '#a8d0c8', count: 240, seed: 33 }), tile: 2.4 }, floor: { map: world.tileTexture({ base: '#d9d2c4', n: 4 }), tile: 1.8 }, ceiling: { color: '#eef2f2' }, open: ['front'] }));
  const win = world.barredWindow({ w: 2.0, h: 1.2, bars: 2, cross: 0, frame: '#ffffff', bar: '#ffffff', glowColor: '#dff2ff', intensity: 0.95, halo: 0.3 });
  win.position.set(-1.6, 2.0, -2.95); set.add(win);
  set.add(world.windowLight({ window: win, dir: [0.3, -0.5, 0.8], color: '#fff6e6', intensity: 0.35 }));
  set.add(fx.lightShaft({ window: win, dir: [0.3, -0.5, 0.8], length: 4, color: '#ffffff', opacity: 0.16, spread: 1.2 }));
  set.add(world.box({ size: [2.2, 0.07, 0.9], at: [0.9, 0.78, -2.1], color: '#c49a6c' }));
  for (const [x, z] of [[-0.12, -2.5], [-0.12, -1.7], [1.92, -2.5], [1.92, -1.7]]) set.add(world.box({ size: [0.06, 0.76, 0.06], at: [x, 0.38, z], color: '#8a6a48' }));
  set.add(world.box({ size: [0.55, 0.03, 0.38], at: [0.9, 0.83, -2.15], color: '#c9cbd6' }));
  const lap = group([0.9, 1.03, -2.35]);
  lap.add(world.box({ size: [0.6, 0.4, 0.025], at: [0, 0, -0.015], color: '#c9cbd6' }));
  lap.add(sign(0.56, 0.36, (g, w, h) => { g.fillStyle = '#1d2140'; g.fillRect(0, 0, w, h); txt(g, 'MONDAY', w / 2, h * 0.3, h * 0.16, '#ffd84a'); txt(g, 'MEETING 10:00', w / 2, h * 0.62, h * 0.12, '#ffffff'); }, { px: 500, at: [0, 0, 0.002] }));
  set.add(lap);
  set.add(cyl(0.05, 0.05, 0.12, [1.7, 0.88, -2.0], '#e94b6a'));
  set.add(world.box({ size: [0.5, 0.06, 0.5], at: [0.9, 0.42, -1.3], color: '#3b3f63' }));
  set.add(cyl(0.03, 0.03, 0.4, [0.9, 0.2, -1.3], '#2c1821', 8));
  // wall clock (about 9:00)
  const clock = group([1.9, 2.5, -2.95]);
  clock.add(sign(0.7, 0.7, clockFace(9, 0), { px: 360 }));
  set.add(clock);
  // POSTED card
  const posted = group([-0.9, 2.55, -1.2]);
  posted.add(sign(1.1, 1.45, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 28); g.fillStyle = '#2c1821'; g.fill();
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3b2a8a'); gr.addColorStop(1, '#f08a3c');
    rr(g, 18, 18, w - 36, h - 36, 20); g.fillStyle = gr; g.fill();
    g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.42, w * 0.14, 0, 7); g.fill(); g.lineWidth = 7; g.strokeStyle = '#2c1821'; g.stroke();
    rr(g, w * 0.14, h * 0.74, w * 0.72, h * 0.14, 24); g.fillStyle = '#2fd16f'; g.fill();
    txt(g, 'POSTED ✓', w / 2, h * 0.81, h * 0.075, '#2c1821');
  }, { px: 260, order: 2 }));
  set.add(posted);
  const hearts = [0, 1, 2, 3].map((i) => { const s = sign(0.22, 0.22, (g, w, h) => txt(g, '♥', w / 2, h / 2, h * 0.9, '#ff4d7a'), { px: 200, at: [-0.4 + (i % 2) * 0.2, 2.2, -1.1], order: 3 }); set.add(s); return s; });
  // the to-do: MUSHKIL KAAM with a tick
  const todo = group([0.85, 2.55, -1.6]);
  todo.add(sign(1.6, 0.6, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 16); g.fillStyle = '#fdf7ec'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); g.strokeRect(w * 0.06, h * 0.25, h * 0.5, h * 0.5); txt(g, 'MUSHKIL KAAM', w * 0.6, h / 2, h * 0.24, '#2c1821'); }, { px: 260, order: 2 }));
  const done = tick(0.42, [-0.62, 0.04, 0.02], 0, 3); todo.add(done);
  const am = pill(0.8, 0.24, '7:00 AM', { at: [0.3, -0.42, 0.02], bg: '#7c5cff' }); todo.add(am);
  set.add(todo);
  set.add(fx.burst({ at: [-0.9, 2.5, -1.1], t0: T.post, count: 50, speed: 2.6, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.5, 1], cone: 1.3, mote: 0.05 }));
  set.add(fx.burst({ at: [0.9, 2.6, -1.5], t0: T.hoGaya, count: 50, speed: 2.4, gravity: 1.5, life: 1.0, color: '#b8ffcf', dir: [0, 0.5, 1], cone: 1.3, mote: 0.05 }));
  set.add(plant([-2.4, 0, -2.3], 1.1));
  set.add(plant([2.4, 0, 1.6], 1.0));
  set.add(world.sun({ from: [-4, 6, 4], to: [0, 0, -1], color: '#fff6e6', intensity: 0.3, area: 8 }));
  set.add(world.ambient({ sky: '#ffffff', ground: '#9fc0b8', intensity: 0.6 }));
  set.add(fx.dust({ center: [-1, 1.6, -1.6], size: [2.5, 2, 2], count: 40, color: '#ffffff', mote: 0.02 }));
  set.onUpdate((t) => {
    setS(posted, popS(t, T.post) * (t < T.halka - 0.3 ? 1 : 0)); posted.position.y = 2.55 + bob(t, 0.04, 0.5);
    hearts.forEach((s, i) => { const t0 = T.post + 0.15 + i * 0.18, u = (t - t0); s.visible = u > 0 && u < 1.6 && t < T.halka - 0.3; s.position.y = 2.2 + u * 0.7; s.position.x = -0.5 + (i % 2) * 0.3 + Math.sin(u * 4 + i) * 0.08; });
    setS(todo, popS(t, T.mushkil)); todo.position.y = 2.55 + bob(t, 0.03, 0.5, 0.3);
    setS(done, popS(t, T.hoGaya)); setS(am, popS(t, T.hoGaya + 0.25));
  });
  return set;
}

// ---------------------------------------------------------------- neon studio for the recap + CTA
function studio() {
  const set = new Set3D({
    background: '#1d1640', fog: { color: '#2b2160', density: 0.02 },
    grade: { vignette: 0.3, vignetteColor: '#120a30', saturation: 1.05 },
    bloom: { strength: 0.8, radius: 0.5, threshold: 1.0 }, charTint: '#f3eeff',
  });
  set.add(world.room({ w: 6.4, h: 4.0, d: 6.4, wall: { map: world.tileTexture({ base: '#4b3a8a', n: 6, jitter: 0.05, line: 6 }), tile: 1.4 }, floor: { map: world.plankTexture({ base: '#7b5638', planks: 4 }), tile: 2 }, ceiling: { color: '#2f2462' }, open: ['front'] }));
  const neonOff = sign(3.0, 0.75, (g, w, h) => txt(g, 'MONDAY', w / 2, h / 2, h * 0.72, '#6a4a3a', { stroke: '#2a1530', sw: 8 }), { at: [0, 2.95, -3.17] });
  const neonOn = sign(3.0, 0.75, (g, w, h) => txt(g, 'MONDAY', w / 2, h / 2, h * 0.72, '#ffffff'), { at: [0, 2.95, -3.15], glowI: 2.3, color: '#ffb347', order: 2 });
  set.add(neonOff); set.add(neonOn);
  set.add(sign(2.2, 0.32, (g, w, h) => txt(g, 'comment mein likho', w / 2, h / 2, h * 0.6, '#cbbcff'), { at: [0, 2.35, -3.16], order: 2 }));
  set.add(world.spot({ from: [0, 3.9, 0.0], to: [0, 0, -0.9], color: '#ffe6c0', intensity: 0.5, angle: 38, penumbra: 0.6 }));
  set.add(fx.lightCone({ at: [0, 3.95, -0.6], length: 3.9, radius: 1.4, color: '#b49cff', opacity: 0.22 }));
  set.add(world.ambient({ sky: '#e0d8ff', ground: '#5a4a9a', intensity: 0.6 }));
  set.add(world.box({ size: [1.8, 0.45, 0.8], at: [-2.1, 0.23, -2.6], color: '#e46a4f' }));
  set.add(world.box({ size: [1.8, 0.6, 0.2], at: [-2.1, 0.6, -2.95], color: '#c9553d' }));
  set.add(plant([2.4, 0, -2.5], 1.1)); set.add(plant([-2.5, 0, 1.9], 1.2)); set.add(plant([2.3, 0, 2.0], 0.8));
  const bookmark = bookmarkSign([-0.8, 2.05, -0.9]); set.add(bookmark);
  // recap pills: MONDAY / 7 BAJE / 1 TAKE
  const recap = [['MONDAY', '#7c5cff'], ['7 BAJE', '#f08a3c'], ['1 TAKE', '#2fa8a0']].map(([s, bg], i) => { const p = pill(1.0, 0.32, s, { at: [-0.95 + i * 0.95, 2.45 + (i === 1 ? 0.1 : 0), -1.3], bg }); set.add(p); return p; });
  set.add(fx.dust({ center: [0, 2, -1], size: [3, 3, 3], count: 60, color: '#efe6ff', mote: 0.026 }));
  set.add(fx.burst({ at: [0, 2.95, -3.0], t0: T.keyword, count: 60, speed: 2.4, gravity: 1, life: 1.0, color: '#ffd9a0', dir: [0, 0, 1], cone: 1.2, mote: 0.05 }));
  set.onUpdate((t) => {
    const on = t >= T.keyword && !(t >= T.keyword + 0.07 && t < T.keyword + 0.14);
    neonOn.visible = on; neonOff.visible = !on;
    setS(bookmark, popS(t, T.save) * (t < T.keyword - 0.2 ? 1 : outS(t, T.keyword - 0.2)));
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.05 + bob(t, 0.05, 0.5);
    recap.forEach((p, i) => { setS(p, popS(t, [T.rMonday, T.rSaat, T.rTake][i]) * (t < T.save - 0.2 ? 1 : outS(t, T.save - 0.2))); p.position.y = 2.45 + (i === 1 ? 0.1 : 0) + bob(t, 0.03, 0.6, i * 0.3); });
  });
  return set;
}

// ---------------------------------------------------------------- the video
const commuter = (color, extra) => ({ body: { color, pattern: 'plain' }, ...extra });
const metroActors = (t0, extra = []) => {
  const out = {};
  ['c1', 'c2', 'creator', 'c3', 'c4'].forEach((n, i) => {
    out[n] = {
      at: [SEATS[i], 0, -1.15], face: 0, hold: { R: 'phone' },
      track: n === 'creator' ? [{ t: t0, pose: ['sit', { headNod: -6 }], expr: 'happy' }, ...extra] : [{ t: t0, pose: ['sit', { headNod: -10 }], expr: i % 2 ? 'bored' : 'closed' }],
    };
  });
  return out;
};

export default defineVideo({
  cast: {
    creator: { body: { color: '#f08a3c', pattern: 'buttons', accent: '#fff3e0' }, hair: { style: 'bowl', color: '#24181c' }, expr: 'neutral' },
    c1: commuter('#3fa8a0', { hat: { style: 'cap', color: '#2f7fd1' }, expr: 'bored' }),
    c2: commuter('#7c5cff', { hair: { style: 'long', color: '#3a2420' }, expr: 'bored' }),
    c3: commuter('#f2b33d', { hair: { style: 'bun', color: '#24181c' }, expr: 'bored' }),
    c4: commuter('#e94b6a', { hat: { style: 'beanie', color: '#2c1821', band: '#4a3a40' }, expr: 'bored' }),
  },
  props: {
    phone: () => {
      const g = new THREE.Group();
      g.add(world.box({ size: [0.13, 0.24, 0.025], at: [0, 0.1, 0.02], color: '#1c1a26' }));
      g.add(world.quad({ size: [0.11, 0.21], at: [0, 0.1, 0.034], material: world.glow({ color: '#9fd8ff', intensity: 1.2 }) }));
      return world.outlineProp(g, { width: 0.008 });
    },
    brush: () => {
      const g = new THREE.Group();
      g.add(world.box({ size: [0.04, 0.3, 0.03], at: [0, 0.15, 0.02], color: '#3fa8a0' }));
      g.add(world.box({ size: [0.05, 0.07, 0.05], at: [0, 0.3, 0.045], color: '#ffffff' }));
      return world.outlineProp(g, { width: 0.008 });
    },
  },
  sets: { bedroom, metro, app: appSpace, office, studio },

  shots: [
    { // 0.0 Monday subah saat baje, alarm band karke yeh kaam karna.
      id: 'alarm', set: 'bedroom', start: 0,
      camera: [
        orbit({ t: 0, target: [-0.75, 1.0, -2.3], dist: 3.3, yaw: 6, pitch: 6, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.alarmOff - 0.05, frames: 8, target: [-0.8, 1.2, -2.1], dist: 3.8, yaw: 12, pitch: 4, push: 0.04, arc: 1.8 }),
      ],
      actors: {
        creator: {
          at: [-1.15, 0, -1.95], face: 20,
          track: [
            { t: 0, pose: ['sitSlump', { headNod: 14 }], expr: 'closed' },
            { t: 1.0, pose: ['sit', { headTurn: 30 }], expr: 'dead' },
            { t: T.alarmOff - 0.12, pose: ['push', { headTurn: 25 }], expr: 'angry' },
            { t: T.kaam - 0.1, pose: 'pointFwd', expr: 'excited' },
          ],
        },
      },
    },
    { // 4.27 Kyunki motivation sabse zyada Monday subah hoti hai.
      id: 'motivation', set: 'bedroom', start: 4.2, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 4.0, target: [3.0, 1.7, -0.3], dist: 5.4, yaw: -68, pitch: 2, fov: 58, push: 0.05, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [2.4, 0, 0.75], face: -70,
          track: [
            { t: 4.0, pose: ['point', { headTurn: 10 }], expr: 'happy' },
            { t: T.monday1, pose: 'cheer', expr: 'excited' },
            { t: T.monday1 + 0.9, pose: ['pointUp', { headTurn: 20 }], expr: 'excited' },
          ],
        },
      },
    },
    { // 8.42 Aur Tuesday tak gayab.
      id: 'tuesday', set: 'bedroom', start: 8.3, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 8.1, target: [3.1, 1.9, -0.7], dist: 4.2, yaw: -80, pitch: 2, fov: 58, push: 0.05, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [2.4, 0, 0.75], face: -70,
          track: [
            { t: 8.1, pose: ['pointUp', { headTurn: 20 }], expr: 'happy' },
            { t: T.tuesday, pose: 'think', expr: 'worried' },
            { t: T.gayab, pose: 'shock', expr: 'surprised' },
            { t: T.gayab + 0.5, pose: 'facepalm', expr: 'sad' },
          ],
        },
      },
    },
    { // 10.5 Toh usi waqt ka faayda uthao.
      id: 'sunrise', set: 'bedroom', start: 10.4, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 10.2, target: [-1.2, 2.0, -2.4], dist: 4.4, yaw: -6, pitch: 4, fov: 58, push: 0.05, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [-0.2, 0, -1.4], face: -20,
          track: [
            { t: 10.2, pose: ['hips', { headTurn: -20 }], expr: 'smug' },
            { t: T.faayda, pose: ['pointUp', { headTurn: -30 }], expr: 'excited' },
          ],
        },
      },
    },
    { // 12.69 Saat baje, brush ke baad, phone saamne rakho.
      id: 'routine', set: 'bedroom', start: 12.55, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 12.4, target: [0.6, 2.3, -2.6], dist: 2.8, yaw: -10, pitch: 4, fov: 58, push: 0.05, arc: 1.6 }),
        orbit({ t: T.brush - 0.1, frames: 8, target: [0.2, 1.45, -1.2], dist: 3.0, yaw: -32, pitch: 6, push: 0.045, arc: -1.6 }),
        orbit({ t: T.phone - 0.15, frames: 10, target: [0.45, 1.5, -0.8], dist: 3.8, yaw: -48, pitch: 6, push: 0.04, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.15, 0, -1.3], face: 40, hold: { R: 'brush' },
          track: [
            { t: 12.4, pose: ['stand', { headTurn: -20 }], expr: 'neutral' },
            { t: T.brush, pose: ['holdUp', { headTilt: 6 }], expr: 'happy' },
            { t: T.phone - 0.1, pose: 'pointFwd', expr: 'excited' },
          ],
        },
      },
    },
    { // 16.36 Ek minute, ek topic, ek take. Jaise dost ko bata rahe ho. Galti ho toh rukna mat. Bas bolte raho.
      id: 'record', set: 'bedroom', start: 16.2, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 16.0, target: [0.15, 2.15, -1.3], dist: 5.2, yaw: -10, pitch: 4, fov: 58, push: 0.045, arc: 2 }),
        orbit({ t: T.dost - 0.15, frames: 10, target: [0.1, 1.9, -1.2], dist: 3.6, yaw: -28, pitch: 3, push: 0.045, arc: -1.6 }),
        orbit({ t: T.galti - 0.1, frames: 6, target: [0.15, 2.05, -1.1], dist: 3.0, yaw: -22, pitch: 2, push: 0.04, arc: 1.4 }),
      ],
      actors: {
        creator: {
          at: [-0.15, 0, -1.3], face: 40,
          track: [
            { t: 16.0, pose: 'pointUp', expr: 'happy' },
            { t: T.topic, pose: ['mirror', 'pointUp'], expr: 'happy' },
            { t: T.take, pose: 'cheer', expr: 'excited' },
            { t: T.dost - 0.1, pose: 'wave1', expr: 'happy' },
            { t: T.dost + 0.6, pose: 'shrug', expr: 'happy' },
            { t: T.galti, pose: 'shock', expr: 'surprised' },
            { t: T.rukna, pose: ['push', { headTurn: 0 }], expr: 'angry' },
            { t: T.bolte - 0.05, pose: 'pointFwd', expr: 'excited' },
          ],
          talk: [[T.dost - 0.3, T.galti - 0.05], [T.bolte, T.office - 0.3]],
        },
      },
    },
    { // 24.56 Phir office ke liye nikalte waqt, metro mein ya auto mein, woh clip ShifuCut pe daal do.
      id: 'commute', set: 'metro', start: 24.45, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 24.25, target: [0, 1.3, -1.0], dist: 5.4, yaw: 20, pitch: 6, fov: 60, push: 0.05, arc: -2.4 }),
        orbit({ t: T.metro - 0.2, frames: 12, target: [0.1, 1.5, -1.1], dist: 2.9, yaw: 8, pitch: 4, push: 0.04, arc: 1.6 }),
      ],
      actors: metroActors(24.25, [
        { t: T.metro, pose: ['sit', { headNod: -2, headTurn: 10 }], expr: 'happy' },
        { t: T.clip - 0.1, pose: ['holdOut'], expr: 'excited' },
      ]),
    },
    { // 28.6 ... ShifuCut pe daal do. Umm kat jaate hain, captions lag jaate hain.
      id: 'app', set: 'app', start: 28.75, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 28.55, target: [0.1, 2.35, -1.4], dist: 4.6, yaw: -6, pitch: 2, fov: 58, push: 0.045, arc: 1.6 }),
        orbit({ t: T.umm - 0.1, frames: 8, target: [0, 1.2, -0.6], dist: 3.2, yaw: 10, pitch: 11, push: 0.04, arc: 2 }),
        orbit({ t: T.captions - 0.2, frames: 10, target: [0, 2.7, -1.5], dist: 3.8, yaw: 4, pitch: 0, push: 0.05, arc: -1.4 }),
      ],
      actors: {
        creator: {
          at: [1.45, 0, -0.4], face: -35,
          track: [
            { t: 28.55, pose: ['point', { headTurn: -25 }], expr: 'excited' },
            { t: T.daal, pose: 'cheer', expr: 'excited' },
            { t: T.umm, pose: 'hips', expr: 'smug' },
            { t: T.captions, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 33.25 Aur office pahunchne tak... reel post ho chuki hoti hai.
      id: 'office', set: 'office', start: 33.1, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 32.9, target: [-0.3, 1.6, -1.4], dist: 4.4, yaw: 12, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.post - 0.15, frames: 10, target: [-0.6, 2.2, -1.3], dist: 3.6, yaw: 6, pitch: 2, push: 0.045, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.1, 0, -1.0], face: -20, hold: { R: 'phone' },
          track: [
            { t: 32.9, pose: ['holdUp', { headTurn: -10 }], expr: 'happy' },
            { t: T.post, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 36.99 Saara din halka lagta hai, kyunki sabse mushkil kaam subah saat baje hi ho gaya.
      id: 'halka', set: 'office', start: 36.85, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 36.65, target: [0.6, 1.7, -1.4], dist: 4.6, yaw: -12, pitch: 4, fov: 58, push: 0.045, arc: 2 }),
        orbit({ t: T.mushkil - 0.2, frames: 10, target: [0.8, 2.2, -1.5], dist: 4.0, yaw: -12, pitch: 2, push: 0.045, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.1, 0, -1.1], face: 25,
          track: [
            { t: 36.65, pose: ['hips', { headTurn: 10 }], expr: 'happy' },
            { t: T.halka, pose: 'armsUp', expr: 'closed' },
            { t: T.mushkil - 0.1, pose: ['point', { headTurn: 20 }], expr: 'smug' },
            { t: T.hoGaya, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 42.87 Monday, saat baje, ek take.
      id: 'recap', set: 'studio', start: 42.6, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 42.4, target: [0, 1.95, -1.1], dist: 4.0, yaw: 6, pitch: 3, fov: 58, push: 0.05, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [0.15, 0, -0.8], face: 0,
          track: [
            { t: 42.4, pose: 'pointUp', expr: 'happy' },
            { t: T.rSaat, pose: ['mirror', 'pointUp'], expr: 'happy' },
            { t: T.rTake, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 45.88 Yeh video save kar lo taaki bhool na jao, aur comment mein MONDAY likho.
      id: 'cta', set: 'studio', start: 45.7, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 45.5, target: [0.05, 1.9, -1.0], dist: 4.4, yaw: 6, pitch: 2, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.keyword - 0.4, frames: 10, target: [0, 2.6, -2.0], dist: 5.0, yaw: 2, pitch: -4, push: 0.06, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.55, 0, -0.6], face: -10,
          track: [
            { t: 45.5, pose: 'pointFwd', expr: 'happy' },
            { t: T.save, pose: ['mirror', 'pointUp'], expr: 'excited' },
            { t: T.keyword - 1.2, pose: 'pointFwd', expr: 'smug' },
            { t: T.keyword, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
  ],

  fx: [
    fx.flash({ t: T.alarmOff, frames: 3, strength: 0.25, bloom: 0.4, color: '#fff2c0' }),
    fx.flash({ t: T.post, frames: 4, strength: 0.3, bloom: 0.5, color: '#fff2c0' }),
    fx.flash({ t: T.keyword, frames: 4, strength: 0.4, bloom: 0.6, color: '#ffe6b0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 36.9, gainDb: -6 }, { t: 42.6, gainDb: 0 }] },
    sfx: [
      { t: 0.05, file: 'audio/bell.wav', peakDb: -20 },
      { t: 0.9, file: 'audio/bell.wav', peakDb: -22 },
      { t: T.alarmOff, file: 'audio/punch.wav', peakDb: -14 },
      { t: 4.05, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.monday1, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.tuesday, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.gayab, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.faayda, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.saat, file: 'audio/click.wav', peakDb: -22 },
      { t: T.phone, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.minute, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.topic, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.take, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.dost, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.galti, file: 'audio/bubble.wav', peakDb: -21 },
      { t: T.bolte, file: 'audio/ding.wav', peakDb: -22 },
      { t: 24.3, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.metro, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.auto, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.clip, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.daal, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.kat, file: 'audio/snip.wav', peakDb: -18 },
      { t: T.kat + 0.04, file: 'audio/poof.wav', peakDb: -21 },
      { t: T.captions, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 33.0, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.post, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.hoGaya, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: 42.5, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.rMonday, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.rSaat, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.rTake, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.save, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.keyword, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
