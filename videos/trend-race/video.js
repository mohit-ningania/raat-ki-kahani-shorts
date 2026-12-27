// trend-race: "Ek creator ne bas itna likha: comment mein apne shehar ka naam likho..." (keyword TREND).
// A comment box explodes into city bubbles over a night map; Day 1 creators win the VIEWS race, the Day 3 guy
// arrives to an empty stadium; the trend is an ice cream on a 36-hour clock; ShifuCut is the pit stop; hot win.
// v2 quality rules (videos/_pro/QUALITY.md) + real app UI (videos/_pro/app.js).
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, popOut, seg, E, setS, bob, sign, pill, txt, rr, fit, toon, clamp01, lerp } = P;
const D2R = Math.PI / 180;

// ---------------------------------------------------------------- word times (words.json)
const T = {
  creator: 0.28, itna: 1.08, likha: 1.4, comment: 2.16, apne: 2.76, shehar: 3.08, naam: 3.56, likho: 3.8,
  subah: 4.64, hazaaron: 5.28, comments: 5.84, aur: 6.8, internet: 7.36, trend1: 8.16, reel: 8.88,
  jin1: 10.36, pehle: 10.84, post1: 11.32, views: 12.24,
  jin3: 13.2, teesre: 13.72, post3: 14.28, sirf: 15.28, ek: 15.68, comment1: 15.92, bhai: 16.96, trend2: 17.84, purana: 18.24,
  umarT: 19.44, umar: 19.88, chhattees: 20.64, ghante: 21.08, editing: 22.2, teen: 23.08, din: 23.36, hisaab: 23.89, galat: 24.32,
  agli: 25.36, trend3: 25.84, dikhe: 26.08, turant: 26.8, phone: 27.12, take: 28.28, bolo: 28.52, shifu: 29.28, daalo: 29.92,
  fillers: 30.66, kate: 31.04, hook: 31.6, aage: 31.92, captions: 32.48, ready: 32.96,
  trend4: 33.76, pakdo: 34.4, garam: 35.2, aisi: 36.16, comment2: 37.76, key: 38.36,
};
const INKC = '#1c1230', TRACK = '#e8552f', GOLDY = '#ffc53a', AQUA = '#1fb5c9', PINK = '#ff4f8b', NIGHT = '#141034', LIME = '#b7e34a';

// ---------------------------------------------------------------- shared drawings
function bubble(g, w, h, text, { bg = '#ffffff', fg = INKC, av = PINK } = {}) {
  const b = h * 0.8;
  g.fillStyle = INKC; rr(g, 4, 4, w - 8, b, b * 0.42); g.fill();
  g.beginPath(); g.moveTo(w * 0.16, b - 6); g.lineTo(w * 0.13, h - 4); g.lineTo(w * 0.36, b - 6); g.closePath(); g.fill();
  g.fillStyle = bg; rr(g, 13, 13, w - 26, b - 18, b * 0.38); g.fill();
  g.beginPath(); g.moveTo(w * 0.19, b - 12); g.lineTo(w * 0.165, h - 24); g.lineTo(w * 0.31, b - 12); g.closePath(); g.fill();
  const r = b * 0.26; g.fillStyle = av; g.beginPath(); g.arc(b * 0.5 + 4, b / 2 + 4, r, 0, 7); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.arc(b * 0.5 + 4, b * 0.43 + 4, r * 0.38, 0, 7); g.fill(); g.beginPath(); g.arc(b * 0.5 + 4, b * 0.72 + 4, r * 0.6, Math.PI, 0); g.fill();
  const x0 = b * 0.88, mw = w - x0 - b * 0.28;
  txt(g, text, x0 + mw / 2, b / 2 + 7, fit(g, text, b * 0.52, mw), fg);
}
const bubbleSprite = (text, o = {}, W = 460, H = 200) => {
  const m = new THREE.SpriteMaterial({ map: world.drawnTexture(W, H, (g, w, h) => bubble(g, w, h, text, o)), transparent: true, depthWrite: false, fog: false, toneMapped: false });
  m.color.setScalar(0.96);
  const s = new THREE.Sprite(m); s.renderOrder = 6; s.userData.ar = W / H; return s;
};
const setSp = (s, h) => { s.visible = h > 0.004; s.scale.set(Math.max(1e-4, h * s.userData.ar), Math.max(1e-4, h), 1); };
/** canvas quad whose picture is redrawn only when its value changes (counters). */
function live(w, h, draw, { px = 200, at, rot, order = 5 } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px);
  const g = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const q = world.quad({ size: [w, h], at, rot, material: world.flat({ map: tex, transparent: true, depthWrite: false }) }); q.renderOrder = order;
  let last; q.userData.set = (v) => { if (v === last) return; last = v; g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height, v); tex.needsUpdate = true; };
  q.userData.set(''); return q;
}
const plate = (g, w, h, bg, rim, r = 0.3) => { rr(g, 4, 4, w - 8, h - 8, h * r); g.fillStyle = rim; g.fill(); rr(g, 16, 16, w - 32, h - 32, h * r * 0.85); g.fillStyle = bg; g.fill(); };
const bib = (label, bg = '#ffffff', fg = INKC) => (g, w, h) => {
  const cx = w / 2; g.fillStyle = INKC; g.fillRect(cx - 74, h * 0.3, 148, 150); g.fillStyle = bg; g.fillRect(cx - 67, h * 0.3 + 7, 134, 136);
  txt(g, 'DAY', cx, h * 0.3 + 40, 42, fg); txt(g, label, cx, h * 0.3 + 98, 76, fg);
};
const mesh = (geo, mat, at = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); m.castShadow = true; return m; };
/** toon flame (nested drops), wobbling smoothly. */
function flame(s = 1) {
  const g = new THREE.Group(); const layers = [];
  const prof = (r, h) => new THREE.LatheGeometry([[0, 0], [0.7, 0.1], [1, 0.32], [0.78, 0.55], [0.4, 0.8], [0, 1]].map(([x, y]) => new THREE.Vector2(x * r, y * h)), 18);
  [['#ff4a1c', 0.2, 0.72, 0], ['#ff9a1f', 0.145, 0.52, 0.06], ['#ffe27a', 0.085, 0.32, 0.11]].forEach(([c, r, h, z], i) => {
    const m = new THREE.Mesh(prof(r * s, h * s), new THREE.MeshBasicMaterial({ color: c, toneMapped: false, fog: false })); m.position.z = z * s; m.renderOrder = 2 + i; g.add(m); layers.push(m);
  });
  g.userData.tick = (t) => layers.forEach((m, i) => { const a = Math.sin(t * 13 + i * 1.7), b = Math.sin(t * 9.1 + i); m.scale.set(1 + a * 0.07, 1 + b * 0.13, 1 + a * 0.07); m.rotation.z = Math.sin(t * 7 + i * 0.8) * 0.12; });
  return g;
}
function handPhone(scr = '#ff4f8b') {
  const g = new THREE.Group();
  g.add(world.box({ size: [0.17, 0.32, 0.025], at: [0, 0.12, 0.05], color: '#17131f', shadow: false }));
  g.add(world.box({ size: [0.15, 0.29, 0.006], at: [0, 0.12, 0.034], color: scr, shadow: false }));
  g.add(world.box({ size: [0.05, 0.05, 0.006], at: [-0.04, 0.22, 0.066], color: '#8d86a8', shadow: false }));
  return g;
}

// ---------------------------------------------------------------- SET 1: launch pad over the night map
const CITIES = [['DELHI', 28.6, 77.2], ['MUMBAI', 19, 72.9], ['PUNE', 17.4, 75.2], ['JAIPUR', 26.6, 74.2], ['LUCKNOW', 26.9, 80.9], ['PATNA', 25.2, 85.1], ['INDORE', 22.7, 75.9], ['KOLKATA', 22.2, 88.4], ['CHENNAI', 13.1, 80.3], ['KOCHI', 10, 76.3], ['NAGPUR', 20.6, 79.4], ['SURAT', 21.3, 71.8], ['RANCHI', 23.0, 84.6], ['HYDERABAD', 17.2, 79.3], ['BENGALURU', 13.4, 76.6], ['GUWAHATI', 26.2, 91.7], ['AMRITSAR', 31.3, 74.6], ['BHOPAL', 23.9, 78.3]];
const BCOL = [['#ffffff', INKC, PINK], ['#ffd34d', INKC, '#e8552f'], ['#ff5c93', '#ffffff', '#7a1744'], ['#38c7d8', INKC, '#ffffff'], ['#b7e34a', INKC, '#2b7a3a'], ['#ff8a3d', INKC, '#ffffff']];
const MY = -7;
const cityPos = ([, la, lo]) => [(lo - 79.5) * 1.45, MY, (23.5 - la) * 1.5 - 9];
const BOX = [0, 3.2, -1.5];
function map() {
  const set = new Set3D({
    background: NIGHT, fog: { color: '#1d1547', density: 0.012 }, grade: { vignette: 0.26, vignetteColor: '#080418', saturation: 1.08 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#f6f0ff',
  });
  set.add(world.sky({ top: '#0e0b2e', bottom: '#4a2a86', clouds: 14, cloudColor: '#5a3a96', radius: 150 }));
  const dawn = world.sky({ top: '#3b5fc4', bottom: '#ff9a6a', clouds: 30, cloudColor: '#ffc7a0', radius: 148, seed: 5 }); dawn.object.material.transparent = true; dawn.object.renderOrder = -9; set.add(dawn);
  { const r0 = mulberry32(77); const pos = []; for (let i = 0; i < 260; i++) { const a = -Math.PI * r0(), e = 0.06 + r0() * 1.1; pos.push(Math.cos(a) * Math.cos(e) * 120, Math.sin(e) * 120, Math.sin(a) * Math.cos(e) * 120); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); const st = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#e8dcff', size: 0.75, sizeAttenuation: true, fog: false, toneMapped: false })); st.renderOrder = -9.5; set.add(st, 'stars'); }
  // the map: a glowing road grid with rivers (abstract, no borders)
  const mapTex = world.drawnTexture(2048, 2048, (g, w, h) => {
    g.fillStyle = '#1b1650'; g.fillRect(0, 0, w, h); const r = mulberry32(12);
    for (let i = 0; i < 240; i++) { g.fillStyle = ['#231c62', '#171247', '#2a2070'][i % 3]; const x = r() * w, y = r() * h, s = 60 + r() * 170; g.beginPath(); g.ellipse(x, y, s, s * (0.4 + r() * 0.5), r() * 3, 0, 7); g.fill(); }
    g.lineCap = 'round'; g.strokeStyle = '#2f62b8';
    for (const [y0, a] of [[0.2, 60], [0.36, -80], [0.6, 70], [0.78, -50]]) { g.lineWidth = 15; g.beginPath(); for (let x = 0; x <= w; x += 32) { const y = y0 * h + Math.sin(x * 0.005 + y0 * 9) * a + Math.sin(x * 0.013) * 22; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    const toPx = (c) => { const p = cityPos(c); return [((p[0] + 40) / 80) * w, ((p[2] + 9 + 40) / 80) * h]; };
    g.strokeStyle = '#c98a3a'; g.lineWidth = 7;
    CITIES.forEach((c, i) => { const [x, y] = toPx(c); CITIES.map((d) => [d, Math.hypot(d[1] - c[1], d[2] - c[2])]).sort((a, b) => a[1] - b[1]).slice(1, 4).forEach(([d]) => { const [X, Y] = toPx(d); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + X) / 2 + (i % 3 - 1) * 24, (y + Y) / 2 + 20, X, Y); g.stroke(); }); });
    for (let i = 0; i < 900; i++) { g.fillStyle = ['#ffcf7a', '#ff9a5a', '#fff0c0'][i % 3]; g.beginPath(); g.arc(r() * w, r() * h, 2.4 + r() * 3.2, 0, 7); g.fill(); }
  });
  const ground = world.quad({ size: [80, 80], at: [0, MY - 0.05, -9], rot: [-Math.PI / 2, 0, 0], material: world.flat({ map: mapTex }) }); set.add(ground);
  const far = world.quad({ size: [300, 300], at: [0, MY - 0.4, -9], rot: [-Math.PI / 2, 0, 0], material: world.flat({ color: '#1b1650' }) }); set.add(far);
  // little cities: towers with lit windows
  const winTex = world.drawnTexture(64, 128, (g, w, h) => { g.fillStyle = '#3b2c86'; g.fillRect(0, 0, w, h); const r = mulberry32(4); for (let y = 6; y < h - 8; y += 16) for (let x = 6; x < w - 8; x += 15) { g.fillStyle = r() < 0.6 ? '#ffd27a' : '#54429e'; g.fillRect(x, y, 9, 9); } });
  const tMat = world.flat({ map: winTex }); const r = mulberry32(31);
  const pts = CITIES.map((c, i) => {
    const p = cityPos(c); const grp = new THREE.Group(); grp.position.set(...p); set.add(grp);
    for (let k = 0; k < 6; k++) { const h = 0.5 + r() * 1.3, w = 0.28 + r() * 0.18; const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), tMat); b.position.set((k % 3 - 1) * 0.45 + r() * 0.1, h / 2, (k < 3 ? -0.25 : 0.25) + r() * 0.1); grp.add(b); }
    const [bg, fg, av] = BCOL[i % BCOL.length]; const s = bubbleSprite(c[0], { bg, fg, av }); set.add(s);
    const ringM = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40), new THREE.MeshBasicMaterial({ color: GOLDY, transparent: true, depthWrite: false, toneMapped: false })); ringM.rotation.x = -Math.PI / 2; ringM.position.set(p[0], MY + 0.03, p[2]); set.add(ringM);
    return { p, s, ringM, t0: T.subah + r() * 0.4, dur: 0.6 + r() * 0.3, hh: 1.25 + r() * 0.25, grp };
  });
  // extra unnamed bubbles streaming everywhere
  const extra = []; for (let i = 0; i < 34; i++) { const s = bubbleSprite(['MERA SHEHAR!', 'YAHAN SE!', 'HUM BHI!', 'HAZIR!'][i % 4], { bg: BCOL[i % 6][0], fg: BCOL[i % 6][1], av: BCOL[i % 6][2] }, 420, 180); set.add(s); extra.push({ s, a: r() * 6.28, R: 7 + r() * 17, y: -4 + r() * 9, t0: T.hazaaron - 0.2 + r() * 1.0, k: 0.6 + r() * 0.5 }); }
  // hook bubbles already in the air around her
  const hookB = ['DELHI', 'PUNE', 'INDORE', 'PATNA', 'KOCHI', 'SURAT'].map((n, i) => { const [bg, fg, av] = BCOL[(i + 1) % 6]; const s = bubbleSprite(n, { bg, fg, av }); set.add(s); return { s, x: [-1.35, 1.25, -1.3, 1.25, -1.45, 0.75][i], y: [2.75, 2.95, 4.35, 1.95, 1.75, 4.75][i], z: [-0.9, -1.0, -1.8, -0.6, -0.8, -2.2][i], d: i * 0.13 }; });
  // launch pad with the big SEND button
  const pad = new THREE.Group(); set.add(pad);
  pad.add(mesh(new THREE.CylinderGeometry(2.3, 2.0, 0.35, 48), toon('#5a3fb8'), [0, -0.18, 0]));
  pad.add(mesh(new THREE.CylinderGeometry(2.36, 2.36, 0.1, 48), toon('#8a66ea'), [0, -0.02, 0]));
  pad.add(mesh(new THREE.TorusGeometry(2.34, 0.05, 10, 60), P.neon('#ffb347', 1.15), [0, 0.03, 0]).rotateX(Math.PI / 2));
  const btn = new THREE.Group(); btn.position.set(0, 0.03, 0.35); set.add(btn);
  btn.add(mesh(new THREE.CylinderGeometry(0.98, 1.04, 0.16, 40), toon('#2a1c5e'), [0, 0.06, 0]));
  const cap = new THREE.Group(); btn.add(cap); cap.add(mesh(new THREE.CylinderGeometry(0.86, 0.9, 0.3, 40), toon(PINK), [0, 0.2, 0]));
  cap.add(sign(1.5, 0.62, (g, w, h) => txt(g, 'SEND', w / 2, h / 2, h * 0.7, '#ffffff'), { px: 260, at: [0, 0.36, 0.36], rot: [-Math.PI / 2, 0, 0], order: 2 }));
  set.add(fx.ring({ at: [0, 0.12, 0.35], t0: 0.36, frames: 12, r0: 0.9, r1: 3.4, color: '#ffd27a', width: 0.12, intensity: 1.2 }));
  // the comment box (typed with the voice)
  const cb = new THREE.Group(); cb.position.set(...BOX); set.add(cb); const CBS = 0.8;
  cb.add(world.box({ size: [4.5, 2.15, 0.22], at: [0, 0, -0.14], color: '#ff4f8b', shadow: false }));
  cb.add(sign(4.5, 2.15, (g, w, h) => { g.fillStyle = '#fff8f0'; rr(g, 14, 14, w - 28, h - 28, 40); g.fill(); g.lineWidth = 12; g.strokeStyle = INKC; g.stroke(); g.fillStyle = PINK; g.beginPath(); g.arc(w * 0.1, h * 0.17, h * 0.085, 0, 7); g.fill(); txt(g, 'COMMENT MEIN', w * 0.185, h * 0.175, h * 0.125, '#9a86b8', { align: 'left' }); }, { px: 240, at: [0, 0, 0.0], order: 2 }));
  const word = (s, w, x, y, col) => { const q = sign(w, 0.72, (g, W, H) => txt(g, s, W / 2, H / 2 + 4, fit(g, s, H * 0.8, W * 0.98), col), { px: 240, at: [x, y, 0.03], order: 3 }); cb.add(q); return q; };
  const words = [[word('apne', 1.42, -1.3, 0.18, INKC), T.apne], [word('SHEHAR', 2.4, 0.72, 0.18, '#e8552f'), T.shehar], [word('ka naam', 2.1, -0.98, -0.58, INKC), 3.4], [word('likho', 1.5, 0.98, -0.58, INKC), T.likho]];
  const cursor = world.box({ size: [0.07, 0.6, 0.02], at: [0, 0, 0.04], color: PINK, shadow: false }); cb.add(cursor);
  set.add(fx.burst({ at: BOX, t0: T.subah, count: 90, speed: 7, gravity: 2, life: 0.9, color: '#ffd08a', mote: 0.09, intensity: 1.5, dir: [0, 0.2, 0.6], cone: 1.4, seed: 5 }));
  const counter = live(5.2, 1.5, (g, w, h, v) => { plate(g, w, h, INKC, '#ffffff'); if (v) { txt(g, v, w / 2, h * 0.4, h * 0.42, GOLDY); txt(g, 'COMMENTS', w / 2, h * 0.76, h * 0.2, '#ffffff'); } }, { px: 190, order: 9 }); set.add(counter); counter.position.set(0, 4.6, -4);
  // sun disc at the horizon
  const sunD = new THREE.Mesh(new THREE.CircleGeometry(11, 48), new THREE.MeshBasicMaterial({ color: '#ffd07a', toneMapped: false, fog: false })); sunD.position.set(0, -20, -110); set.add(sunD);
  // act 2: the next trend goes up as a firework
  const rocket = new THREE.Group(); set.add(rocket); const rf = flame(1.6); rf.rotation.x = Math.PI; rocket.add(rf); rocket.scale.setScalar(1.7); rocket.add(P.glowQuad(0.5, 7, '#ff9a4a', 0.6, { at: [0, -4, -0.1] })); rocket.add(mesh(new THREE.ConeGeometry(0.2, 0.5, 18), toon(PINK), [0, 0.7, 0])); rocket.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.6, 18), toon('#ffffff'), [0, 0.2, 0]));
  const FW = [0.2, 5.9, -7];
  [[0, 0, 0, GOLDY, 90, 6, 1], [-2.6, 1.0, -1, PINK, 60, 4.5, 2], [2.7, 0.7, -1, AQUA, 60, 4.5, 3], [0, 2.0, -2, LIME, 50, 4.5, 4]].forEach(([x, y, z, c, n, sp, sd], i) => set.add(fx.burst({ at: [FW[0] + x, FW[1] + y, FW[2] + z], t0: T.trend3 + i * 0.16, count: n, speed: sp, gravity: 1.8, life: 1.7, color: c, mote: 0.12, intensity: 1.5, dir: [0, 0.01, 0], cone: 1, seed: 40 + sd })));
  const naya = sign(5.6, 2.3, (g, w, h) => { plate(g, w, h, '#ff4a1c', '#fff3d0', 0.22); txt(g, 'NAYA TREND', w / 2, h * 0.32, fit(g, 'NAYA TREND', h * 0.36, w * 0.86), '#ffffff'); rr(g, w * 0.06, h * 0.54, w * 0.88, h * 0.32, 30); g.fillStyle = '#fff3d0'; g.fill(); txt(g, 'sabse bekaar bahana batao', w / 2, h * 0.705, fit(g, 'sabse bekaar bahana batao', h * 0.2, w * 0.8), INKC); }, { px: 190, at: [FW[0], FW[1] - 0.2, FW[2] + 1], order: 8 }); set.add(naya);
  // tripod + ring light for his take
  const tri = new THREE.Group(); tri.position.set(0.72, 0, 0.75); tri.rotation.y = -0.7; set.add(tri);
  for (let k = 0; k < 3; k++) { const a = k * 2.094; const l = world.box({ size: [0.035, 0.95, 0.035], at: [Math.sin(a) * 0.17, 0.46, Math.cos(a) * 0.17], color: INKC }); l.rotation.set(-Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35); tri.add(l); }
  tri.add(mesh(new THREE.TorusGeometry(0.3, 0.035, 10, 36), P.neon('#ffe2b0', 1.05), [0, 1.3, 0])); tri.add(world.box({ size: [0.2, 0.36, 0.03], at: [0, 1.3, 0], color: '#17131f' }));
  const say = bubbleSprite('Bijli chali gayi thi!', { bg: '#ffffff', fg: INKC, av: AQUA }, 700, 210); set.add(say);
  const rec = pill(0.9, 0.34, '● REC', { at: [-0.35, 2.9, 0.2], bg: '#e8283c', fg: '#ffffff', order: 8 }); set.add(rec);

  set.add(world.ambient({ sky: '#cdbcff', ground: '#6a4aa0', intensity: 0.62 }));
  set.add(world.sun({ from: [-4, 9, 6], to: [0, 0, 0], color: '#ffe0c0', intensity: 0.36, area: 6 }));
  const V = new THREE.Vector3();
  set.onUpdate((t) => {
    const a2 = t > 24;
    dawn.object.material.opacity = a2 ? 0 : 0.96 * E.inOutSine(seg(t, T.subah - 0.1, 6.0)); dawn.object.visible = dawn.object.material.opacity > 0.01;
    set.get('stars').visible = dawn.object.material.opacity < 0.3;
    sunD.visible = !a2 && t > 4.4; sunD.position.y = lerp(-26, 2, E.outCubic(seg(t, T.subah, 6.4)));
    cap.position.y = t < 0.36 ? 0 : -0.14 * Math.exp(-3 * (t - 0.36)) - 0.03; btn.visible = !a2;
    // comment box
    const cbOn = !a2 && t < T.subah + 0.03; cb.visible = cbOn;
    if (cbOn) { const s = E.outBack(seg(t, 0.38, 0.8), 1.8); const sw = 1 + 0.13 * E.inCubic(seg(t, 4.1, T.subah)); cb.scale.setScalar(Math.max(1e-4, s * sw * CBS)); cb.position.y = BOX[1] + bob(t, 0.04, 0.5); cb.rotation.z = Math.sin(t * 34) * 0.018 * seg(t, 4.0, 4.6); cb.visible = s > 0.01; }
    let cx = -1.98, cy = 0.18; const ends = [[-0.52, 0.18], [1.98, 0.18], [0.14, -0.58], [1.8, -0.58]];
    words.forEach(([q, t0], i) => { setS(q, pop(t, t0 - 0.04, 0.2, 1.6)); if (t >= t0) [cx, cy] = ends[i]; }); cursor.position.set(cx, cy, 0.04);
    // city bubbles fly to their city
    pts.forEach((o) => {
      const u = seg(t, o.t0, o.t0 + o.dur); const on = !a2 && t > o.t0; const e = E.outCubic(u);
      V.set(lerp(BOX[0], o.p[0], e), lerp(BOX[1], o.p[1] + 2.6, e) + Math.sin(e * Math.PI) * 3, lerp(BOX[2], o.p[2], e)); o.s.position.copy(V); o.s.position.y += bob(t, 0.12, 0.6, o.t0);
      setSp(o.s, on ? lerp(0.5, o.hh, e) : 0);
      const ra = t - o.t0 - o.dur * 0.8; o.ringM.visible = !a2 && ra > 0 && ra < 0.7; if (o.ringM.visible) { o.ringM.scale.setScalar(0.4 + ra * 4); o.ringM.material.opacity = 1 - ra / 0.7; }
    });
    extra.forEach((o, i) => { const u = E.outCubic(seg(t, o.t0, o.t0 + 0.8)); const a = o.a + t * 0.06; o.s.position.set(Math.cos(a) * o.R * u, lerp(3, o.y, u) + bob(t, 0.15, 0.5, i * 0.3), -9 + Math.sin(a) * o.R * u * 0.9); setSp(o.s, !a2 && t > o.t0 ? o.k * u : 0); if (o.s.position.z > 2.5) o.s.visible = false; });
    hookB.forEach((o, i) => { const u = pop(t, -0.3 + o.d * 0.5, 0.3); o.s.position.set(o.x * (1 + t * 0.05), o.y + bob(t, 0.07, 0.7, i * 0.2) + t * 0.12, o.z); setSp(o.s, t < 1.95 ? 0.46 * u * popOut(t, 1.0 + o.d * 0.5) : 0); });
    const n = Math.round(48213 * E.inOutCubic(seg(t, T.hazaaron - 0.1, 6.3))); counter.userData.set(!a2 && t > 4.8 ? n.toLocaleString('en-IN') : ''); setS(counter, !a2 ? pop(t, T.hazaaron - 0.15, 0.35) * 1.5 : 0);
    // act 2
    rocket.visible = a2 && t < T.trend3; if (rocket.visible) { const u = E.inOutSine(seg(t, 24.9, T.trend3)); rocket.position.set(lerp(-2.2, FW[0], u), lerp(-5, FW[1], u), FW[2]); rocket.rotation.z = lerp(-0.35, 0, u); rf.userData.tick(t); }
    setS(naya, a2 && t < 26.72 ? pop(t, T.trend3 + 0.02, 0.35) : 0); naya.position.y = FW[1] - 0.2 + bob(t, 0.08, 0.5);
    tri.visible = a2; say.position.set(0.1, 2.38, 0.1); setSp(say, a2 && t > 27.8 ? 0.5 * pop(t, T.take - 0.25, 0.3) : 0);
    setS(rec, a2 ? pop(t, 27.8, 0.25) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- SET 2: the VIEWS stadium (day / dusk / night)
function stadium(mood) {
  const K = {
    day: { top: '#2f8fe8', bottom: '#c9ecff', cloud: '#ffffff', fog: '#cfeaff', track: '#ee5c33', grass: '#4fbf4a', stand: '#ffd34d', stand2: '#ff8a3d', amb: 0.62, sun: 0.36, sunC: '#fff3dc', sky: '#ffffff', gr: '#d8b8a0', tint: '#ffffff', sat: 1.1 },
    dusk: { top: '#6d6f8e', bottom: '#d8b9a6', cloud: '#b9a9b4', fog: '#b9a7ac', track: '#a8604f', grass: '#7f8f6a', stand: '#a3949c', stand2: '#8b8094', amb: 0.62, sun: 0.26, sunC: '#ffd0a8', sky: '#e6dcea', gr: '#8d7a86', tint: '#f3ece8', sat: 0.8 },
    night: { top: '#0b0d33', bottom: '#5b2a7c', cloud: '#4a2f7d', fog: '#3a2166', track: '#f0562c', grass: '#2f8f5a', stand: '#6a3fc0', stand2: '#4f2f9c', amb: 0.6, sun: 0.36, sunC: '#fff0d8', sky: '#e8d8ff', gr: '#7a4aa0', tint: '#fff8f2', sat: 1.1 },
  }[mood];
  const set = new Set3D({
    background: K.bottom, fog: { color: K.fog, density: 0.011 }, grade: { vignette: mood === 'day' ? 0.16 : 0.26, vignetteColor: '#1a0c2a', saturation: K.sat },
    bloom: { strength: 0.38, radius: 0.5, threshold: 1.0 }, charTint: K.tint,
  });
  set.add(world.sky({ top: K.top, bottom: K.bottom, clouds: mood === 'night' ? 10 : 34, cloudColor: K.cloud, radius: 160, seed: 7 }));
  const trackTex = world.drawnTexture(1024, 512, (g, w, h) => { g.fillStyle = K.track; g.fillRect(0, 0, w, h); const r = mulberry32(6); for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.05)' : 'rgba(60,10,0,0.07)'; g.fillRect(r() * w, r() * h, 6 + r() * 16, 4 + r() * 7); } g.fillStyle = '#fff4ea'; for (let i = 0; i <= 6; i++) g.fillRect(clampX(i * w / 6 - 6, w), 0, 12, h); g.fillRect(0, 0, w, 0); }, { repeat: [1, 24] });
  const tr = world.quad({ size: [7.2, 96], at: [0, 0, -30], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: trackTex }) }); tr.receiveShadow = true; set.add(tr);
  const gTex = world.drawnTexture(256, 256, (g, w, h) => { g.fillStyle = K.grass; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fillRect(0, 0, w, h / 2); }, { repeat: [1, 14] });
  for (const s of [-1, 1]) { const q = world.quad({ size: [60, 130], at: [s * 33.6, -0.01, -30], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: gTex }) }); q.receiveShadow = true; set.add(q); }
  // boards + stands with a crowd
  const nCrowd = mood === 'dusk' ? 0 : 420; const r = mulberry32(17); const seats = [];
  const bTex = world.drawnTexture(1024, 128, (g, w, h) => { ['TREND', 'REEL', 'VIEWS', 'COMMENT'].forEach((s, i) => { g.fillStyle = mood === 'dusk' ? ['#8a6a7a', '#6f7f8a', '#8a7f62', '#75688a'][i] : [PINK, AQUA, '#ffb32c', '#7c5cff'][i]; g.fillRect(i * w / 4, 0, w / 4, h); txt(g, s, (i + 0.5) * w / 4, h / 2 + 4, 62, '#ffffff'); }); }, { repeat: [6, 1] });
  for (const s of [-1, 1]) {
    const b = world.quad({ size: [90, 0.9], at: [s * 5.3, 0.45, -30], rot: [0, -s * Math.PI / 2, 0], material: world.flat({ map: bTex }) }); set.add(b);
    for (let k = 0; k < 6; k++) { set.add(world.box({ size: [1.2, 0.8 + k * 0.75, 90], at: [s * (7 + k * 1.15), (0.8 + k * 0.75) / 2, -30], color: k % 2 ? K.stand : K.stand2 })); }
    for (let i = 0; i < nCrowd / 2; i++) { const k = i % 6; seats.push([s * (7 + k * 1.15), 0.8 + k * 0.75, 12 - r() * 60, r()]); }
  }
  let crowd = null;
  if (nCrowd) {
    const bg = new THREE.CapsuleGeometry(0.24, 0.42, 4, 10), hg = new THREE.SphereGeometry(0.25, 12, 10);
    const bm = new THREE.InstancedMesh(bg, toon('#ffffff'), nCrowd), hm = new THREE.InstancedMesh(hg, world.flat({ color: '#fbf6ee' }), nCrowd); const c = new THREE.Color();
    seats.forEach((_, i) => bm.setColorAt(i, c.set([PINK, AQUA, '#ffffff', '#7c5cff', '#b7e34a', '#ff8a3d', '#ffd34d'][i % 7]))); bm.frustumCulled = hm.frustumCulled = false; set.add(bm); set.add(hm);
    const M = new THREE.Matrix4(); crowd = (t) => { seats.forEach(([x, y, z, o], i) => { const j = Math.abs(Math.sin(t * (6 + o * 3) + o * 9)) * 0.22; M.makeTranslation(x, y + 0.42 + j, z); bm.setMatrixAt(i, M); M.makeTranslation(x, y + 1.02 + j, z); hm.setMatrixAt(i, M); }); bm.instanceMatrix.needsUpdate = hm.instanceMatrix.needsUpdate = true; };
  }
  // floodlights
  for (const [x, z] of [[-15, -8], [15, -8], [-15, -38], [15, -38]]) { set.add(world.box({ size: [0.4, 13, 0.4], at: [x, 6.5, z], color: '#5a5470', shadow: false })); const p = world.box({ size: [3.2, 1.7, 0.3], at: [x, 13, z], color: '#3a3450', shadow: false }); set.add(p); for (let k = 0; k < 6; k++) set.add(mesh(new THREE.SphereGeometry(0.33, 12, 10), mood === 'night' ? P.neon('#fff0c8', 1.2) : world.flat({ color: '#e8e4f0' }), [x - 1 + (k % 3), 13.4 - Math.floor(k / 3) * 0.8, z + 0.25])); }
  // start arch at z = -24, finish arch at z = 0
  const arch = (z, label, bg, fg) => { for (const s of [-1, 1]) set.add(world.box({ size: [0.35, 4.6, 0.35], at: [s * 4.1, 2.3, z], color: bg })); set.add(world.box({ size: [8.6, 1.35, 0.34], at: [0, 4.6, z], color: bg })); set.add(sign(8.4, 1.25, (g, w, h) => { for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? '#ffffff' : INKC; g.fillRect((i * w) / 40, 0, w / 40 + 1, h * 0.1); g.fillStyle = i % 2 ? INKC : '#ffffff'; g.fillRect((i * w) / 40, h * 0.9, w / 40 + 1, h * 0.1); } txt(g, label, w / 2, h * 0.52, h * 0.68, fg); }, { px: 180, at: [0, 4.6, z + 0.2], order: 1 })); };
  const dull = mood === 'dusk';
  arch(-24, 'START', dull ? '#7d8a94' : AQUA, '#ffffff'); if (mood !== 'night') arch(0, 'VIEWS', dull ? '#8c7480' : PINK, '#ffffff');
  const chk = sign(7.2, 0.9, (g, w, h) => { for (let i = 0; i < 24; i++) for (let j = 0; j < 3; j++) { g.fillStyle = (i + j) % 2 ? '#ffffff' : INKC; g.fillRect((i * w) / 24, (j * h) / 3, w / 24 + 1, h / 3 + 1); } }, { px: 120, at: [0, 0.015, 0], rot: [-Math.PI / 2, 0, 0], order: 1 }); set.add(chk);
  set.add(world.ambient({ sky: K.sky, ground: K.gr, intensity: K.amb }));
  const sunL = world.sun({ from: [-7, 12, 9], to: [0, 0, 0], color: K.sunC, intensity: K.sun, area: 13 }); set.add(sunL);
  return { set, crowd, K };
}
const clampX = (x, w) => Math.max(0, Math.min(w - 12, x));

const RUN = ['r1', 'r2', 'r3', 'r4', 'rhea'], LX = { r1: -1.9, r2: -0.95, rhea: 0, r3: 0.95, r4: 1.9 };
const Z0 = -23.2;
function day() {
  const { set, crowd } = stadium('day');
  // identical reel frames over the start line
  const reels = RUN.map((n, i) => { const s = bubbleSprite(['PUNE!', 'DELHI!', 'PATNA!', 'KOCHI!', 'INDORE!'][i], { bg: BCOL[i][0], fg: BCOL[i][1], av: BCOL[i][2] }); set.add(s); return { s, x: LX[n], d: i * 0.12 }; });
  const all = sign(3.7, 1.35, (g, w, h) => { plate(g, w, h, INKC, GOLDY); txt(g, 'SAME TREND', w / 2, h * 0.32, h * 0.34, GOLDY); txt(g, 'SAME REEL', w / 2, h * 0.7, h * 0.34, '#ffffff'); }, { px: 240, at: [0, 2.95, Z0 + 0.3], order: 8 }); set.add(all);
  // tape + view counters
  const tape = new THREE.Group(); set.add(tape); const tH = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 3.9, 1.0, 0.1); p.add(world.box({ size: [3.9, 0.16, 0.02], at: [-s * 1.95, 0, 0], color: '#fff3d0', shadow: false })); tape.add(p); return p; });
  const cnt = ['r2', 'rhea', 'r3'].map((n, i) => { const q = live(1.32, 0.68, (g, w, h, v) => { plate(g, w, h, [PINK, '#e8552f', '#7c5cff'][i], '#ffffff'); if (v) { txt(g, v, w / 2, h * 0.4, h * 0.46, '#ffffff'); txt(g, 'VIEWS', w / 2, h * 0.77, h * 0.2, '#fff0c8'); } }, { px: 320, at: [(i - 1) * 1.24, 2.55 + (i === 1 ? 0.62 : 0), 1.4], order: 8 }); set.add(q); return { q, max: [840, 1200, 610][i], d: i * 0.1 }; });
  set.add(P.confetti({ at: [0, 3.6, 0.4], t0: T.views - 0.1, count: 240, speed: 7, gravity: 3.5, life: 2.2, colors: [PINK, AQUA, GOLDY, '#d8cdbc', '#7c5cff'], size: 0.11, seed: 3 }));
  const dustB = fx.burst({ at: [0, 0.15, Z0 + 0.5], t0: 10.3, count: 90, speed: 4, gravity: 2.5, life: 0.9, color: '#ffc8a0', mote: 0.12, intensity: 0.8, dir: [0, 0.4, 0.4], cone: 1.5, seed: 12 }); set.add(dustB);
  const gun = pill(2.6, 0.8, 'DAY 1 · GO!', { at: [0, 2.9, Z0 + 0.6], bg: '#e8283c', fg: '#ffffff', order: 9 }); set.add(gun);
  set.onUpdate((t) => {
    crowd(t);
    reels.forEach(({ s, x, d }, i) => { s.position.set(x * 1.02, 2.3 + bob(t, 0.04, 0.9, i * 0.2) + (i % 2) * 0.5, Z0 + 0.35); setSp(s, t < 8.25 ? 0.5 * pop(t, T.internet - 0.35 + d, 0.25) : 0); });
    setS(all, t > T.trend1 - 0.1 && t < 10.1 ? pop(t, T.trend1 - 0.05, 0.3) : 0);
    setS(gun, t < 10.9 && t > 10.05 ? pop(t, 10.12, 0.2) * popOut(t, 10.62) : 0);
    const br = E.outCubic(seg(t, T.views - 0.14, T.views + 0.35)); tH.forEach((p, i) => { p.rotation.y = (i ? 1 : -1) * br * 1.35; p.rotation.z = (i ? -1 : 1) * -br * 0.35; });
    cnt.forEach(({ q, max, d }) => { const u = E.outCubic(seg(t, T.views - 0.1 + d, T.views + 0.7)); const v = Math.round(max * u); q.userData.set(t > 11 && t < 14 ? (v >= 1000 ? `${(v / 1000).toFixed(1)}M` : `${v}K`) : ''); setS(q, pop(t, T.views - 0.08 + d, 0.3)); });
  });
  return set;
}

function dusk() {
  const { set } = stadium('dusk'); const r = mulberry32(8);
  // litter: old confetti, cups, tape
  for (let i = 0; i < 130; i++) { const q = world.quad({ size: [0.14, 0.2], at: [(r() - 0.5) * 8, 0.02 + r() * 0.01, 4 - r() * 14], rot: [-Math.PI / 2, 0, r() * 6], material: world.flat({ color: ['#b0708a', '#6f9aa3', '#c2a76a', '#d6cfd4'][i % 4] }) }); set.add(q); }
  for (let i = 0; i < 9; i++) { const c = mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.24, 12), toon('#d8cfc8'), [(r() - 0.5) * 7, 0.09, 3 - r() * 9]); c.rotation.set(Math.PI / 2, 0, r() * 6); set.add(c); }
  const tapeOld = world.box({ size: [3.4, 0.02, 0.14], at: [-1.9, 0.03, 0.8], rot: [0, 0.3, 0], color: '#d8c8b0' }); set.add(tapeOld);
  // tumbleweed
  const tw = new THREE.Group(); set.add(tw); for (let i = 0; i < 9; i++) { const m = mesh(new THREE.TorusGeometry(0.36 - (i % 3) * 0.05, 0.018, 6, 24), toon('#9a7348')); m.rotation.set(i * 0.7, i * 1.1, i * 0.4); tw.add(m); }
  // the one comment
  const one = new THREE.Group(); set.add(one);
  const b1 = bubbleSprite('1 COMMENT', { bg: '#ffffff', fg: INKC, av: '#8b8094' }, 520, 210); one.add(b1);
  const big = sign(4.3, 1.75, (g, w, h) => { bubble(g, w, h, '', { bg: '#ffffff', av: '#8b8094' }); txt(g, 'Bhai, yeh trend toh', w * 0.61, h * 0.28, fit(g, 'Bhai, yeh trend toh', h * 0.2, w * 0.66), INKC); txt(g, 'PURANA ho gaya', w * 0.61, h * 0.54, fit(g, 'PURANA ho gaya', h * 0.25, w * 0.68), '#e8283c'); }, { px: 230, order: 9 }); set.add(big);
  const zero = pill(2.1, 0.66, 'DAY 3', { bg: '#e8283c', fg: '#ffffff', order: 8 }); set.add(zero);
  const puff = fx.burst({ at: [0, 0.5, 0.6], t0: T.purana, count: 34, speed: 2.4, gravity: 0.6, life: 1.0, color: '#b0a096', mote: 0.14, intensity: 0.35, dir: [0, 0.4, 0.2], cone: 1.4, seed: 5 }); set.add(puff);
  // web on the arch
  set.add(sign(1.7, 1.7, (g, w, h) => { g.strokeStyle = '#f2ecec'; g.lineWidth = 7; for (let k = 0; k < 5; k++) { const a = (k / 4) * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w, Math.sin(a) * h); g.stroke(); } for (const q of [0.3, 0.55, 0.8]) { g.beginPath(); for (let k = 0; k < 5; k++) { const a = (k / 4) * Math.PI / 2; const x = Math.cos(a) * w * q, y = Math.sin(a) * h * q; k ? g.quadraticCurveTo(w * q * 0.55, h * q * 0.55, x, y) : g.moveTo(x, y); } g.stroke(); } }, { px: 200, at: [-3.05, 3.05, 0.1], order: 3 }));
  set.onUpdate((t) => {
    const u = t - 13.2; tw.position.set(-5 + u * 2.3, 0.4 + Math.abs(Math.sin(u * 4)) * 0.35, 2.6); tw.rotation.z = -u * 5; tw.visible = t < 17;
    const f = seg(t, 15.0, 16.7); one.position.set(Math.sin(t * 2.4) * 0.35 * (1 - f), lerp(5.6, 2.5, f), 1.6); b1.material.rotation = Math.sin(t * 2.4 + 0.6) * 0.14; setSp(b1, t > 14.9 && t < 16.75 ? 0.95 : 0);
    big.position.set(0.15, 2.72 + bob(t, 0.02, 0.6), 2.0); setS(big, t > 16.7 ? pop(t, T.bhai - 0.15, 0.3) * 0.6 : 0); big.rotation.z = 0.02;
    zero.position.set(0, 2.55, -1.0); setS(zero, t > 13.6 && t < 15.0 ? pop(t, T.teesre - 0.05, 0.25) : 0);
  });
  return set;
}

const JUMBO = [0, 7.0, -6.5];
function night() {
  const { set, crowd } = stadium('night');
  // jumbotron for the end card
  set.add(world.box({ size: [9.4, 6.3, 0.5], at: [JUMBO[0], JUMBO[1] + 0.1, JUMBO[2] - 0.32], color: '#241a4a', shadow: false }));
  for (const s of [-1, 1]) set.add(world.box({ size: [0.5, 5, 0.5], at: [s * 4.2, 2.2, JUMBO[2] - 0.5], color: '#241a4a', shadow: false }));
  const scr = (draw) => { const q = sign(9, 5.9, draw, { px: 150, at: [JUMBO[0], JUMBO[1] + 0.1, JUMBO[2]], order: 2 }); set.add(q); return q; };
  const s1 = scr((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ff8a2b'); gr.addColorStop(1, '#e8372a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); txt(g, 'GARAM', w / 2, h * 0.32, h * 0.32, '#fff3d0', { stroke: INKC, sw: 18 }); txt(g, 'TREND', w / 2, h * 0.68, h * 0.34, '#ffffff', { stroke: INKC, sw: 18 }); });
  const s2 = scr((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f1f78'); gr.addColorStop(1, '#5a2f9c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); txt(g, 'AUR TIPS', w / 2, h * 0.32, h * 0.26, GOLDY); txt(g, 'CHAHIYE?', w / 2, h * 0.66, h * 0.26, '#ffffff'); });
  const s3 = scr((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2f1f78'); gr.addColorStop(1, '#5a2f9c'); g.fillStyle = gr; g.fillRect(0, 0, w, h); txt(g, 'Comment', w / 2, h * 0.2, h * 0.2, '#ffffff'); txt(g, 'ShifuCut · on the App Store', w / 2, h * 0.84, h * 0.085, '#e3d8fb', { weight: 700 }); });
  const kw = sign(8.2, 2.5, (g, w, h) => { plate(g, w, h, '#ff5a1f', '#fff3d0', 0.26); txt(g, 'TREND', w / 2, h * 0.53, fit(g, 'TREND', h * 0.76, w * 0.84), '#ffffff'); }, { px: 170, at: [JUMBO[0], JUMBO[1] - 0.12, JUMBO[2] + 0.25], order: 4 }); set.add(kw);
  // podium
  const pod = new THREE.Group(); pod.position.set(0, 0, 0.6); set.add(pod);
  for (const [x, h, c, n] of [[0, 0.95, GOLDY, '1'], [-1.35, 0.6, '#c9c4e0', '2'], [1.35, 0.42, '#d98a52', '3']]) { pod.add(world.box({ size: [1.3, h, 1.0], at: [x, h / 2, 0], color: c })); pod.add(sign(0.6, h * 0.8, (g, w, H) => txt(g, n, w / 2, H / 2, H * 0.8, INKC), { px: 260, at: [x, h / 2, 0.52], order: 2 })); }
  // tape
  const tape = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 3.6, 1.0, 0.1); p.add(world.box({ size: [3.6, 0.17, 0.02], at: [-s * 1.8, 0, 0], color: '#fff3d0', shadow: false })); set.add(p); return p; });
  const WIN = 35.12;
  set.add(P.confetti({ at: [0, 2.6, -1.6], t0: WIN, count: 220, speed: 7, gravity: 3.2, life: 2.2, colors: ['#ff5a1f', GOLDY, PINK, '#d8cdbc', AQUA], size: 0.11, seed: 21 }));
  set.add(P.confetti({ at: [-3.2, 3.2, -4.5], t0: T.key, count: 110, speed: 6, gravity: 3, life: 2.2, colors: ['#ff5a1f', GOLDY, PINK, '#d8cdbc', AQUA], size: 0.13, seed: 22 }));
  set.add(P.confetti({ at: [3.2, 3.2, -4.5], t0: T.key, count: 110, speed: 6, gravity: 3, life: 2.2, colors: ['#ff5a1f', GOLDY, PINK, '#d8cdbc', AQUA], size: 0.13, seed: 23 }));
  [[-6, 11, GOLDY, 35.2], [6, 12, PINK, 35.45], [-4.5, 13, AQUA, 36.5], [5, 12.5, GOLDY, 37.2], [-6, 12, PINK, 38.4], [6.4, 12, LIME, 38.5]].forEach(([x, y, c, t0], i) => set.add(fx.burst({ at: [x, y, -14], t0, count: 80, speed: 6, gravity: 1.8, life: 1.6, color: c, mote: 0.16, intensity: 1.4, dir: [0, 0.01, 0], cone: 1, seed: 70 + i })));
  const v = live(1.7, 0.68, (g, w, h, s) => { plate(g, w, h, '#e8372a', '#ffffff'); if (s) { txt(g, s, w / 2, h * 0.4, h * 0.46, '#ffffff'); txt(g, 'VIEWS', w / 2, h * 0.78, h * 0.2, '#fff0c8'); } }, { px: 240, order: 8 }); set.add(v);
  set.onUpdate((t) => {
    crowd(t); pod.visible = t > 36; s1.visible = t < 36.05; s2.visible = t >= 36.05 && t < T.comment2 - 0.05; s3.visible = t >= T.comment2 - 0.05;
    setS(kw, t > 38 ? pop(t, T.key - 0.05, 0.3) : 0);
    const br = E.outCubic(seg(t, WIN - 0.03, WIN + 0.4)); tape.forEach((p, i) => { p.visible = t < 36; p.rotation.y = (i ? 1 : -1) * br * 1.35; });
    const u = E.outCubic(seg(t, WIN + 0.05, WIN + 0.75)); v.position.set(0.55, 2.62, 1.0); v.userData.set(t > 34 ? (u * 2.1).toFixed(1) + 'M' : ''); setS(v, t < 36.05 ? pop(t, WIN + 0.05, 0.3) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- SET 3: ice-cream lab with the 36-hour clock
function lab() {
  const set = new Set3D({
    background: '#8fe3d4', fog: { color: '#a8ecdf', density: 0.012 }, grade: { vignette: 0.2, vignetteColor: '#0e4a4a', saturation: 1.06 },
    bloom: { strength: 0.35, radius: 0.5, threshold: 1.0 }, charTint: '#ffffff',
  });
  const wallTex = world.drawnTexture(512, 512, (g, w, h) => { g.fillStyle = '#7fdccb'; g.fillRect(0, 0, w, h); g.fillStyle = '#93e6d7'; for (let i = 0; i < 4; i++) g.fillRect(i * w / 4, 0, w / 8, h); }, { repeat: [4, 1] });
  set.add(world.quad({ size: [22, 9], at: [0, 4.5, -4], material: world.flat({ map: wallTex }) }));
  const fl = world.quad({ size: [24, 14], at: [0, 0, 1], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.drawnTexture(512, 512, (g, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#fff3ea' : '#ffb9cf'; g.fillRect(i * w / 4, j * h / 4, w / 4, h / 4); } }, { repeat: [6, 4] }) }) }); fl.receiveShadow = true; set.add(fl);
  set.add(world.box({ size: [22, 0.3, 0.12], at: [0, 0.15, -3.93], color: '#ff7fa6' }));
  // clock
  const CK = new THREE.Group(); CK.position.set(-0.2, 4.0, -3.8); set.add(CK);
  CK.add(mesh(new THREE.CylinderGeometry(2.5, 2.5, 0.2, 60), toon(INKC)).rotateX(Math.PI / 2));
  CK.add(sign(4.7, 4.7, (g, w, h) => { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.49, 0, 7); g.fill(); for (let i = 0; i < 36; i++) { const a = (i / 36) * Math.PI * 2 - Math.PI / 2, m = i % 6 === 0; g.strokeStyle = INKC; g.lineWidth = m ? 14 : 6; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * w * (m ? 0.41 : 0.44), h / 2 + Math.sin(a) * w * (m ? 0.41 : 0.44)); g.lineTo(w / 2 + Math.cos(a) * w * 0.47, h / 2 + Math.sin(a) * w * 0.47); g.stroke(); if (m) txt(g, String(i === 0 ? 36 : i), w / 2 + Math.cos(a) * w * 0.345, h / 2 + Math.sin(a) * w * 0.345, w * 0.085, INKC); } }, { px: 200, at: [0, 0, 0.12], order: 1 }));
  const hand = new THREE.Group(); hand.position.z = 0.2; CK.add(hand); hand.add(world.box({ size: [0.14, 1.75, 0.05], at: [0, 0.72, 0], color: '#e8283c', shadow: false })); hand.add(mesh(new THREE.SphereGeometry(0.17, 16, 12), toon('#e8283c')));
  const lbl = pill(3.3, 0.8, '36 GHANTE', { at: [-0.2, 6.95, -3.3], bg: '#e8283c', fg: '#ffffff', order: 6 }); set.add(lbl);
  // giant ice cream on a stand
  const IC = new THREE.Group(); IC.position.set(0.72, 0, -0.6); set.add(IC);
  IC.add(mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.3, 36), toon('#7c5cff'), [0, 0.15, 0])); IC.add(mesh(new THREE.TorusGeometry(0.36, 0.05, 10, 30), toon(GOLDY), [0, 1.18, 0]).rotateX(Math.PI / 2));
  for (let k = 0; k < 3; k++) IC.add(world.box({ size: [0.06, 1.0, 0.06], at: [Math.sin(k * 2.09) * 0.36, 0.72, Math.cos(k * 2.09) * 0.36], color: GOLDY }));
  const waf = world.drawnTexture(256, 256, (g, w, h) => { g.fillStyle = '#eaa95a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8742f'; g.lineWidth = 9; for (let i = -4; i < 9; i++) { g.beginPath(); g.moveTo(i * 32 * 2, 0); g.lineTo(i * 64 + 256, 256); g.stroke(); g.beginPath(); g.moveTo(i * 64 + 256, 0); g.lineTo(i * 64, 256); g.stroke(); } }, { repeat: [2, 1] });
  const cone = mesh(new THREE.ConeGeometry(0.56, 1.35, 32), toon('#ffffff', { map: waf }), [0, 1.0, 0]); cone.rotation.x = Math.PI; IC.add(cone);
  const scoops = [['#ff7fb0', 0.62, 1.95], ['#fff2dc', 0.55, 2.62], ['#ff9a3d', 0.46, 3.2]].map(([c, rad, y]) => { const m = mesh(new THREE.SphereGeometry(rad, 28, 20), toon(c)); m.position.y = y; IC.add(m); return { m, y, rad }; });
  const flag = new THREE.Group(); IC.add(flag); flag.add(world.box({ size: [0.04, 0.9, 0.04], at: [0, 0.4, 0], color: INKC })); flag.add(sign(1.35, 0.52, (g, w, h) => { plate(g, w, h, '#e8283c', '#ffffff', 0.2); txt(g, 'TREND', w / 2, h * 0.53, h * 0.58, '#ffffff'); }, { px: 300, at: [0.55, 0.72, 0.05], order: 4 }));
  const drips = []; const r = mulberry32(3);
  for (let i = 0; i < 16; i++) { const a = -0.6 + r() * 4.4; const m = mesh(new THREE.CapsuleGeometry(0.06, 0.2, 4, 10), toon(['#ff7fb0', '#fff2dc', '#ff9a3d'][i % 3])); IC.add(m); drips.push({ m, a, d: r(), s: 0.7 + r() * 0.6 }); }
  const pud = ['#ff7fb0', '#fff2dc', '#ff9a3d'].map((c, i) => { const m = mesh(new THREE.SphereGeometry(1, 30, 12), toon(c)); m.position.set([0.2, -0.45, 0.65][i], 0.02, [0.55, 0.75, 0.9][i]); IC.add(m); return { m, k: [1.35, 0.95, 0.8][i], d: i * 0.12 }; });
  P.ink(flag, 0.012);
  // editing desk (right side, second beat)
  const DK = new THREE.Group(); DK.position.set(8, 0, -0.8); set.add(DK);
  DK.add(world.box({ size: [2.6, 0.1, 1.0], at: [0, 0.95, 0], color: '#ffb32c' })); for (const x of [-1.2, 1.2]) DK.add(world.box({ size: [0.1, 0.9, 0.9], at: [x, 0.45, 0], color: '#d98a1f' }));
  const LP = new THREE.Group(); LP.position.set(-0.62, 0, 0); LP.rotation.y = -0.5; DK.add(LP); LP.add(world.box({ size: [0.72, 0.05, 0.45], at: [0, 1.02, 0], color: '#3a3450' })); const lid = world.box({ size: [0.72, 0.42, 0.04], at: [0, 1.22, 0.24], color: '#3a3450' }); lid.rotation.x = 0.35; LP.add(lid);
  for (let i = 0; i < 5; i++) DK.add(mesh(new THREE.CylinderGeometry(0.08, 0.06, 0.18, 12), toon('#ffffff'), [0.85 + (i % 2) * 0.2, 1.09 + Math.floor(i / 2) * 0.17, 0.15]));
  // long messy timeline + calendar
  const tl = sign(4.3, 0.85, (g, w, h) => { plate(g, w, h, INKC, '#ffffff', 0.2); const q = mulberry32(9); let x = 40; let i = 0; while (x < w - 60) { const l = 30 + q() * 90; const ww = Math.min(l, w - 44 - x); g.fillStyle = i % 2 ? '#ff5470' : '#7c4ddb'; rr(g, x, h * 0.24, ww, h * 0.52, 10); g.fill(); x += l + 8; i++; } }, { px: 190, at: [8, 5.35, -3.8], order: 2 }); set.add(tl);
  const cal = [1, 2, 3].map((n) => { const q = sign(1.95, 2.1, (g, w, h) => { g.fillStyle = INKC; rr(g, 4, 4, w - 8, h - 8, 26); g.fill(); g.fillStyle = '#ffffff'; rr(g, 14, 14, w - 28, h - 28, 20); g.fill(); g.fillStyle = ['#ffb32c', '#ff8a3d', '#e8283c'][n - 1]; rr(g, 14, 14, w - 28, h * 0.26, 20); g.fill(); txt(g, 'DIN', w / 2, h * 0.165, h * 0.17, '#ffffff'); txt(g, String(n), w / 2, h * 0.62, h * 0.52, INKC); }, { px: 220, at: [6.95, 3.65, -3.7 + n * 0.02], order: 2 + n }); set.add(q); return q; });
  const wall2 = pill(2.0, 0.58, 'EDITING...', { at: [9.15, 4.35, -3.7], bg: '#7c4ddb', fg: '#ffffff', order: 5 }); set.add(wall2);
  // blackboard for the maths
  const BB = new THREE.Group(); BB.position.set(-8, 0.95, -3.6); BB.scale.setScalar(0.8); set.add(BB); set.add(world.box({ size: [0.9, 0.6, 0.8], at: [-7.05, 0.3, -1.6], color: '#ffb32c' }));
  BB.add(world.box({ size: [5.4, 3.7, 0.14], at: [0, 3.7, 0], color: '#b8742f' }));
  BB.add(sign(5.1, 3.4, (g, w, h) => { g.fillStyle = '#20503f'; g.fillRect(0, 0, w, h); txt(g, 'TREND', w * 0.29, h * 0.17, h * 0.11, '#fff3d0'); txt(g, '36', w * 0.29, h * 0.42, h * 0.32, '#ffffff'); txt(g, 'ghante', w * 0.29, h * 0.63, h * 0.1, '#ffffff'); txt(g, 'EDITING', w * 0.73, h * 0.17, h * 0.11, '#ffc0d4'); txt(g, '72', w * 0.73, h * 0.42, h * 0.32, '#ff9ab8'); txt(g, 'ghante', w * 0.73, h * 0.63, h * 0.1, '#ffffff'); txt(g, '<', w * 0.51, h * 0.42, h * 0.26, GOLDY); }, { px: 220, at: [0, 3.7, 0.09], order: 1 }));
  const stamp = sign(4.7, 1.2, (g, w, h) => { plate(g, w, h, '#e8283c', '#ffffff', 0.18); txt(g, 'HISAAB GALAT!', w / 2, h * 0.53, fit(g, 'HISAAB GALAT!', h * 0.6, w * 0.86), '#ffffff'); }, { px: 220, at: [0, 2.55, 0.3], rot: [0, 0, 0.07], order: 5 }); BB.add(stamp);

  set.add(world.ambient({ sky: '#ffffff', ground: '#d8b8d0', intensity: 0.64 }));
  set.add(world.sun({ from: [-5, 9, 7], to: [0.5, 0.5, -1], color: '#fff6e6', intensity: 0.34, area: 12 }));
  const melt = (t) => E.inOutSine(seg(t, 19.45, 21.5));
  set.onUpdate((t) => {
    const m = melt(t); hand.rotation.z = -m * Math.PI * 2 - (t > 21.6 ? (t - 21.6) * 9 : 0);
    let drop = 0; scoops.forEach(({ m: s, y, rad }, i) => { const u = clamp01(m * 1.25 - (2 - i) * 0.1); s.scale.set(1 + u * 0.22, 1 - u * 0.66, 1 + u * 0.22); s.position.y = lerp(y, 1.72 + i * 0.22, u); s.position.x = Math.sin(i * 2 + 1) * 0.16 * u; });
    flag.position.set(lerp(0, -0.1, m), lerp(3.5, 2.15, m), 0); flag.rotation.z = m * 0.6;
    drips.forEach(({ m: d, a, d: o, s }) => { const u = ((t * s * 0.9 + o) % 1); d.visible = m > 0.05 + o * 0.3; d.position.set(Math.cos(a) * 0.6, 1.95 - u * u * 1.7, Math.sin(a) * 0.6); d.scale.set(1, 0.8 + u, 1); });
    pud.forEach(({ m: p, k, d }) => { const u = clamp01(m * 1.2 - d); p.visible = u > 0.02; p.scale.set(k * u + 0.01, 0.05 * u + 0.002, k * u * 0.8 + 0.01); });
    setS(lbl, t > 19 && t < 21.7 ? pop(t, T.chhattees - 0.06, 0.28) : 0);
    cal.forEach((q, i) => { const t0 = [21.6, 22.35, T.teen - 0.05][i]; q.visible = t >= t0; const u = E.outBack(seg(t, t0, t0 + 0.25), 1.5); q.scale.setScalar(i === 0 ? 1 : lerp(1.6, i === 2 ? 1.12 : 1, u)); });
    setS(stamp, t > 24 ? 1 + 1.2 * (1 - E.outCubic(seg(t, T.galat - 0.05, T.galat + 0.13))) : 0); if (t < T.galat - 0.05) stamp.visible = false;
  });
  return set;
}

// ---------------------------------------------------------------- SET 4: ShifuCut pit stop (magic moment): the real app on a floating phone
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
const APP = { ed: 30.2, cap: 32.4 };
function phoneV(t) {
  if (t < APP.ed) return t - 29.0;
  if (t < APP.cap) return 10 + 4 * pw(t, [[APP.ed, 0.05], [T.fillers, 0.29], [T.kate - 0.14, 0.32], [T.kate + 0.36, 0.6], [T.hook - 0.05, 0.6], [T.aage + 0.12, 0.78], [APP.cap, 0.84]]);
  return 20 + (t - APP.cap);
}
const goluPreview = (g, x, y, w, h, t) => A.creatorPreview(g, x, y, w, h, t, { skin: '#c98f68', hair: '#1c1624', shirt: AQUA, room: '#6a55c8' });
const MED = { title: 'Bahana #1', hook: 'BIJLI CHALI GAYI THI', hookLabel: 'HOOK', words: ['bijli', 'chali', 'gayi', 'thi'], cuts: 34, fillers: ['umm', 'pause', 'matlab', 'retake'], rawLength: 84, length: 31, clock: '9:12' };
const PW = 2.0, PC = [0, 3.6, -4];
function pit() {
  const set = new Set3D({
    background: '#2a1c5a', fog: { color: '#33226e', density: 0.02 }, grade: { vignette: 0.26, vignetteColor: '#0c0628', saturation: 1.06 },
    bloom: { strength: 0.38, radius: 0.5, threshold: 1.0 }, charTint: '#fbf6ff',
  });
  const fl = world.quad({ size: [30, 24], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.drawnTexture(256, 256, (g, w, h) => { for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) { g.fillStyle = (i + j) % 2 ? '#4a3690' : '#38287a'; g.fillRect(i * w / 2, j * h / 2, w / 2, h / 2); } }, { repeat: [15, 12] }) }) }); fl.receiveShadow = true; set.add(fl);
  set.add(world.quad({ size: [30, 12], at: [0, 6, -7.5], material: world.flat({ color: '#40307f' }) }));
  for (let i = 0; i < 9; i++) set.add(world.box({ size: [0.16, 12, 0.1], at: [-8 + i * 2, 6, -7.4], color: '#4f3d97', shadow: false }));
  for (const s of [-1, 1]) set.add(world.box({ size: [0.14, 5.4, 0.1], at: [s * 2.9, 3.6, -7.2], material: P.neon('#ff9a3d', 1.05), shadow: false }));
  set.add(sign(5.2, 1.1, (g, w, h) => { plate(g, w, h, '#ff5a1f', '#fff3d0'); txt(g, 'PIT STOP', w / 2, h * 0.53, h * 0.6, '#ffffff'); }, { px: 190, at: [0, 7.35, -6.9], order: 1 }));
  // tyre stacks + tool chest
  const tyre = (x, y, z) => { const g = new THREE.Group(); const o = mesh(new THREE.TorusGeometry(0.46, 0.21, 14, 32), toon('#1d1930')); o.rotation.x = Math.PI / 2; g.add(o); const b = mesh(new THREE.TorusGeometry(0.46, 0.05, 8, 32), toon(GOLDY)); b.rotation.x = Math.PI / 2; b.position.y = 0.2; g.add(b); g.position.set(x, y, z); set.add(g); };
  for (const [x, z, n] of [[-3.3, -5.4, 4], [3.4, -5.6, 5], [-4.5, -4.6, 3], [4.6, -4.7, 3]]) for (let k = 0; k < n; k++) tyre(x + (k % 2) * 0.06, 0.24 + k * 0.42, z);
  set.add(world.box({ size: [1.3, 1.1, 0.8], at: [2.2, 0.55, -5.2], color: '#e8283c' })); for (let k = 0; k < 3; k++) set.add(world.box({ size: [1.1, 0.05, 0.05], at: [2.2, 0.3 + k * 0.3, -4.78], color: '#fff3d0', shadow: false }));
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Golu', greeting: 'Good evening', clock: '9:12', count: 6, title: 'Bahana #1', preview: goluPreview }, script: [
    { t: 0, screen: 'home', dur: 1.2 }, { t: 10, screen: 'editor', dur: 4, opts: MED }, { t: 20, screen: 'captions', dur: 1.05, opts: { words: MED.words } },
  ] });
  set.add(ph.group);
  const clip = sign(1.9, 1.15, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#6a55c8'); gr.addColorStop(1, '#ff7a4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); goluPreview(g, w * 0.05, h * 0.08, w * 0.45, h * 0.84, 0.3); txt(g, 'MERA', w * 0.74, h * 0.36, h * 0.2, '#ffffff'); txt(g, 'TAKE', w * 0.74, h * 0.62, h * 0.2, '#ffffff'); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.strokeRect(6, 6, w - 12, h - 12); }, { px: 220, order: 6 }); set.add(clip);
  set.add(fx.burst({ at: [PC[0], PC[1], PC[2] + 0.3], t0: T.daalo - 0.1, count: 50, speed: 2.8, gravity: 2, life: 0.8, color: '#ffd08a', mote: 0.05, intensity: 1.5, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  const TLY = PC[1] - PW * 2.08 * 0.27; const cache = {};
  const ctex = (lab2) => cache[lab2] ??= world.drawnTexture(256, 150, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, lab2, w / 2, h * 0.52, fit(g, lab2, h * 0.42, w * 0.8), '#ffffff'); });
  const chunks = ['UMM', 'PAUSE', 'MATLAB', 'RETAKE', 'UMM', 'PAUSE'].map((l, i) => { const m = world.quad({ size: [0.62, 0.36], material: world.flat({ map: ctex(l), transparent: true, depthWrite: false }) }); m.renderOrder = 6; set.add(m); const side = i % 2 ? 1 : -1; return { m, x0: -0.7 + i * 0.28, vx: side * (1.9 + (i % 3) * 0.5), vy: 1.7 + (i % 3) * 0.6, d: i * 0.04 }; });
  set.add(fx.burst({ at: [0, TLY, PC[2] + 0.3], t0: T.kate, count: 40, speed: 3, gravity: 5, life: 0.7, color: '#ffb0a0', mote: 0.05, intensity: 1.4, dir: [0, 0.4, 1], cone: 1.2, seed: 60 }));
  set.add(fx.burst({ at: [0, PC[1] - PW * 2.08 * 0.36, PC[2] + 0.3], t0: T.aage, count: 18, speed: 2.6, gravity: 2.5, life: 0.8, color: '#fff0b0', mote: 0.05, intensity: 1.4, dir: [0, 0.3, 1], cone: 1.2, seed: 22 }));
  set.add(world.ambient({ sky: '#ddd0ff', ground: '#5a3a9a', intensity: 0.62 })); set.add(world.sun({ from: [-4, 9, 5], to: [0, 1, -4], color: '#ffe6c8', intensity: 0.36, area: 9 }));
  set.onUpdate((t) => {
    ph.tick(phoneV(t)); ph.group.position.set(PC[0], PC[1] + bob(t, 0.025, 0.5), PC[2]); ph.group.rotation.set(0, Math.sin(t * 0.4) * 0.03, 0);
    clip.visible = t < T.daalo; if (clip.visible) { const u = E.inOutCubic(seg(t, T.shifu - 0.1, T.daalo - 0.1)); clip.position.set(lerp(-1.6, 0, u), lerp(2.6, 3.5, u) + Math.sin(u * Math.PI) * 0.9, lerp(-1.7, -3.8, u)); clip.rotation.set(0, lerp(0.35, 0, u), Math.sin(u * 6) * 0.12); clip.scale.setScalar(Math.max(1e-4, 1 - Math.max(0, u - 0.8) * 4.6)); }
    chunks.forEach(({ m, x0, vx, vy, d }) => { const a = t - T.kate - d; m.visible = a > 0 && a < 0.8; if (!m.visible) return; m.position.set(x0 + vx * a, TLY + vy * a - 3.5 * a * a, PC[2] + 0.2 + a * 2.2); m.rotation.z = vx * a * 0.6; setS(m, E.outBack(seg(a, 0, 0.12), 2) * clamp01(1.3 - a * 1.4)); });
  });
  return set;
}

// ---------------------------------------------------------------- shots
const cut = (o) => ({ ...o, transition: { type: 'cut' }, update: P.chain(o.update, (ctx) => noPhone(ctx)) });
const GEAR = {};
const phones = (names) => (ctx) => names.forEach((n) => P.wear(ctx.cast[n], 'R', (GEAR[`p_${n}`] ??= handPhone(n === 'golu' ? AQUA : PINK))));
const noPhone = (ctx) => { if (GEAR.p_golu) GEAR.p_golu.visible = (ctx.t > 13 && ctx.t < 16.7) || (ctx.t > T.phone - 0.06 && ctx.t < 27.8); };
const torch = (ctx) => { const g = GEAR.torch ??= (() => { const q = new THREE.Group(); q.add(mesh(new THREE.CylinderGeometry(0.075, 0.045, 0.42, 14), toon(GOLDY), [0, 0.08, 0.02])); q.add(mesh(new THREE.TorusGeometry(0.08, 0.022, 8, 20), toon('#e8283c'), [0, 0.28, 0.02]).rotateX(Math.PI / 2)); const f = flame(0.95); f.position.set(0, 0.27, 0.02); q.add(f); q.userData.f = f; return q; })(); g.userData.f.userData.tick(ctx.t); P.wear(ctx.cast.champ, 'R', g); };
const place = (ctx, n, x, z) => { const c = ctx.cast[n]; if (c) { c.root.position.x = x; c.root.position.z = z; } };
const runLoop = (t0, t1, extra = {}) => P.loop({ t0, t1, poses: [['runA', extra], ['runB', extra]], every: 4 });
const SELFIE = ['holdUp', { headTilt: 6 }], SELFIE2 = ['holdUp', { headTilt: -6, armL: [128, 8, 168, 4] }];
const TORCH_A = ['runA', { armR: [132, 10, 168, 4] }], TORCH_B = ['runB', { armR: [132, 10, 168, 4] }];
// smooth race positions (the engine steps the poses, these slide the bodies)
const raceZ = (t, k = 0) => (t < 11.75 ? Z0 + Math.max(0, t - 10.25) * (8.6 + k) : Math.min(1.3 + k * 0.25, -4.2 + k * 0.4 + (t - 11.72) * 8.2));
const K1 = { r1: -0.8, r2: 0.3, rhea: 0.9, r3: 0.1, r4: -1.1 };
const duskZ = (t) => -9.5 + (t - 13.0) * 3.4;
const winZ = (t) => (t < 35.35 ? -13.4 + (t - 33.5) * 8.4 : Math.min(1.4, 2.14 - 0.0));
const actor = (t0, first, track = [], extra = {}) => ({ at: [0, 0, 0], face: 0, ...extra, track: [{ t: t0, ...first }, ...track] });

export default defineVideo({
  cast: {
    rhea: { size: 0.5, body: { color: '#ffc53a', pattern: 'plain', width: 0.6 }, hair: { style: 'long', color: '#3a1f1a' }, expr: 'excited' },
    r1: { size: 0.5, body: { color: '#ff4f8b', pattern: 'plain' }, hair: { style: 'bun', color: '#241a2c' }, expr: 'excited' },
    r2: { size: 0.5, body: { color: '#7c5cff', pattern: 'plain' }, hair: { style: 'cap', color: '#5a3018' }, expr: 'excited' },
    r3: { size: 0.5, body: { color: '#3fbf5a', pattern: 'plain' }, hat: { style: 'cap', color: '#e8283c', band: '#b01c2c' }, expr: 'excited' },
    r4: { size: 0.5, body: { color: '#ff8a3d', pattern: 'plain', width: 0.75 }, hair: { style: 'bowl', color: '#1c1624' }, expr: 'excited' },
    golu: { size: 0.5, body: { color: AQUA, pattern: (g, w, h) => bib('3')(g, w, h) }, hair: { style: 'bowl', color: '#1c1624' }, expr: 'worried' },
    champ: { size: 0.5, body: { color: AQUA, pattern: (g, w, h) => bib('1', GOLDY)(g, w, h) }, hair: { style: 'bowl', color: '#1c1624' }, expr: 'excited' },
    uncle: { size: 0.5, body: { color: '#8a7f62', pattern: 'buttons', accent: '#6a5f48', width: 0.72 }, hat: { style: 'cap', color: '#5a6a72', band: '#46545a' }, expr: 'bored' },
    crew1: { size: 0.5, body: { color: '#ff5a1f', pattern: 'sash', accent: '#ffffff' }, hat: { style: 'cap', color: '#ff5a1f', band: '#c43c10' }, expr: 'happy' },
    crew2: { size: 0.5, body: { color: '#ff5a1f', pattern: 'sash', accent: '#ffffff' }, hat: { style: 'cap', color: GOLDY, band: '#c9922c' }, expr: 'happy' },
  },
  sets: { map, day, dusk, night, lab, pit },

  shots: [
    // ---- A. ONE COMMENT BOX
    cut({ id: 'send', set: 'map', start: 0,
      camera: [{ t: 0, pos: [1.2, 2.5, 5.9], look: [0, 2.05, -0.6], fov: 62, push: 0.07, arc: -5 }],
      update: P.camFx({ hits: [0.36], hitAmp: 0.14, punch: [[T.itna, 0.07, 0.18]] }),
      actors: { rhea: actor(0, { pose: 'jump', expr: 'excited', at: [0, 0.95, 0.35] }, [{ t: 0.13, at: [0, 0.8, 0.35] }, { t: 0.22, at: [0, 0.5, 0.35], pose: 'fall' }, { t: 0.33, pose: 'squash', at: [0, 0.3, 0.35], expr: 'surprised' }, { t: 0.46, pose: ['armsUp', { headTilt: 6 }], expr: 'excited' }, { t: T.itna, pose: ['pointUp', { headTilt: -6 }], expr: 'happy' }, { t: 1.6, pose: ['hips', { headTilt: 6 }], expr: 'smug' }], { at: [0, 0.95, 0.35] }) },
    }),
    cut({ id: 'type', set: 'map', start: 1.95,
      camera: [{ t: 1.9, pos: [-0.8, 2.8, 6.0], look: [0, 2.35, -1.4], fov: 58, push: 0.04, arc: 4 }],
      update: P.camFx({ punch: [[T.shehar, 0.07, 0.18], [T.likho, 0.05, 0.16]] }),
      actors: { rhea: actor(1.9, { pose: ['mirror', 'holdUp'], expr: 'happy', at: [0.75, 0.3, 0.1], face: -8 }, P.loop({ t0: T.apne, t1: 4.1, poses: [['pointFwd', { headTilt: 6 }], ['holdOut', { headTilt: -5 }]], every: 8 })) },
    }),
    cut({ id: 'explode', set: 'map', start: 4.42,
      camera: [{ t: 4.4, pos: [0, 5.2, 7.5], look: [0, 2.2, -4], fov: 62, push: 0.02, arc: 1 }, { t: T.subah, frames: 26, pos: [0, 7.6, 11.5], look: [0, 0.4, -8], fov: 66, push: 0.05, arc: 3, ease: 'outExpo' }],
      update: P.camFx({ hits: [T.subah], hitAmp: 0.22, punch: [[T.comments, 0.06, 0.18]] }),
      actors: { rhea: actor(4.3, { pose: 'shock', expr: 'surprised', at: [0, 0.3, 0.35], face: 160 }, [{ t: 5.3, pose: 'cheer', expr: 'excited' }]) },
    }),
    // ---- B. HALF THE INTERNET ON THE START LINE
    cut({ id: 'line', set: 'day', start: 6.66,
      camera: [{ t: 6.6, pos: [-3.0, 1.6, Z0 + 3.6], look: [-0.9, 1.9, Z0], fov: 60, push: 0.02, arc: 0 }, { t: 6.62, frames: 48, pos: [1.4, 1.9, Z0 + 6.6], look: [0.1, 1.95, Z0], fov: 60, push: 0.04, arc: 0, ease: 'inOutCubic' }],
      update: P.chain(phones(RUN), P.camFx({ shake: 0.01 })),
      actors: Object.fromEntries(RUN.map((n, i) => [n, actor(6.5, { pose: SELFIE, expr: 'excited', at: [LX[n], 0, Z0] }, P.loop({ t0: 6.7 + i * 0.02, t1: 8.4, poses: [SELFIE, SELFIE2], every: 7 }), { talk: [[6.8, 8.4]] })])),
    }),
    cut({ id: 'same', set: 'day', start: 8.3,
      camera: [{ t: 8.25, pos: [0, 1.6, Z0 + 7.4], look: [0, 2.0, Z0], fov: 58, push: 0.07, arc: 3 }],
      update: P.chain(phones(RUN), P.camFx({ punch: [[T.reel, 0.07, 0.18]] })),
      actors: Object.fromEntries(RUN.map((n) => [n, actor(8.2, { pose: SELFIE2, expr: 'happy', at: [LX[n], 0, Z0] }, [...P.loop({ t0: 8.4, t1: 9.9, poses: [['hips', { tilt: 8, headTilt: 8 }], ['hips', { tilt: -8, headTilt: -8 }]], every: 6, exprs: ['happy', 'excited'] }), { t: 9.95, pose: 'crouch', expr: 'angry' }])])),
    }),
    cut({ id: 'go', set: 'day', start: 10.12,
      camera: [{ t: 10.1, pos: [1.6, 0.7, Z0 + 4.4], look: [0, 1.3, Z0], fov: 64, push: 0, arc: 0 }],
      update: P.chain((ctx) => { const z = raceZ(ctx.t); RUN.forEach((n) => place(ctx, n, LX[n] * 0.92, raceZ(ctx.t, K1[n]))); ctx.camera.position.set(1.7 - (ctx.t - 10.1) * 0.9, 0.75 + (ctx.t - 10.1) * 0.35, z + 4.3); ctx.camera.lookAt(0, 1.45, z); }, P.camFx({ shake: 0.03, hits: [10.25, T.pehle], hitAmp: 0.08, punch: [[T.pehle, 0.07, 0.18]] })),
      actors: Object.fromEntries(RUN.map((n, i) => [n, actor(10.0, { pose: 'crouch', expr: 'angry', at: [LX[n] * 0.92, 0, Z0] }, [...runLoop(10.25 + i * 0.03, 11.8), { t: 10.28, expr: 'excited' }].sort((a, b) => a.t - b.t))])),
    }),
    cut({ id: 'finish', set: 'day', start: 11.75,
      camera: [{ t: 11.7, pos: [-1.0, 1.2, 8.0], look: [0, 2.15, 0.4], fov: 60, push: 0.04, arc: 4 }],
      update: P.chain((ctx) => RUN.forEach((n) => place(ctx, n, LX[n] * 0.92, raceZ(ctx.t, K1[n]))), P.camFx({ hits: [T.views - 0.12], hitAmp: 0.12, punch: [[T.views, 0.07, 0.2]] })),
      actors: Object.fromEntries(RUN.map((n, i) => [n, actor(11.6, { pose: 'runA', expr: 'excited', at: [LX[n] * 0.92, 0, -4] }, [...runLoop(11.65 + i * 0.03, 12.42), ...P.loop({ t0: 12.45 + i * 0.03, t1: 13.2, poses: ['cheer', ['cheer', { dy: 0.3, ground: false }]], every: 5, expr: 'excited' })])])),
    }),
    // ---- C. DAY 3: NOBODY IS LEFT
    cut({ id: 'late', set: 'dusk', start: 13.08,
      camera: [{ t: 13.05, pos: [1.3, 1.2, -4.6], look: [0, 1.5, -8], fov: 58, push: 0.01, arc: 0 }],
      update: P.chain(phones(['golu']), (ctx) => { const z = duskZ(ctx.t); place(ctx, 'golu', 0, z); ctx.camera.position.set(1.5 - (ctx.t - 13) * 0.7, 1.25, z + 3.6); ctx.camera.lookAt(0, 1.62, z); }, P.camFx({ shake: 0.02, punch: [[T.teesre, 0.07, 0.18]] })),
      actors: { golu: actor(13.0, { pose: 'runA', expr: 'excited', at: [0, 0, -9] }, runLoop(13.05, 15.2, { armR: [72, 25, 172, 12] })), uncle: actor(13, { pose: ['push', { lean: 8 }], at: [-2.6, 0, -14], face: 60 }) },
    }),
    cut({ id: 'alone', set: 'dusk', start: 14.98,
      camera: [{ t: 14.95, pos: [2.6, 4.6, 9.4], look: [0, 1.75, 0.6], fov: 58, push: 0.13, arc: -5 }],
      update: P.camFx({ punch: [[T.ek, 0.08, 0.2]] }),
      actors: { golu: actor(14.9, { pose: ['stand', { headNod: -10 }], expr: 'worried', at: [0, 0, 1.5] }, [{ t: 15.3, pose: ['stand', { headTurn: 26 }], face: 20 }, { t: 15.65, pose: ['stand', { headTurn: -26 }], face: -20 }, { t: 16.0, pose: ['holdOut', { headNod: -14 }], face: 0, expr: 'surprised' }]),
        uncle: actor(14.9, { pose: ['push', { lean: 8 }], expr: 'bored', at: [-1.7, 0, -0.9], face: 50 }, P.loop({ t0: 15, t1: 16.8, poses: [['push', { lean: 14 }], ['push', { lean: 4 }]], every: 9 })) },
    }),
    cut({ id: 'bhai', set: 'dusk', start: 16.72,
      camera: [{ t: 16.7, pos: [-0.3, 1.6, 6.9], look: [0.15, 1.9, 1.5], fov: 56, push: 0.04, arc: 2 }],
      update: P.camFx({ hits: [T.bhai], hitAmp: 0.05, punch: [[T.purana, 0.09, 0.2]] }),
      actors: { golu: actor(16.6, { pose: 'stand', expr: 'surprised', at: [0, 0, 1.5] }, [{ t: T.bhai, pose: 'squash', expr: 'worried' }, { t: T.bhai + 0.12, pose: ['stand', { headNod: -6 }] }, { t: T.trend2, pose: ['shrug', { headTilt: 8 }], expr: 'worried' }, { t: T.purana, pose: ['sitSlump', { legL: [4, 0, 4, 0], legR: [4, 0, 4, 0], headNod: 12 }], expr: 'sad' }]),
        uncle: actor(16.6, { pose: 'stand', expr: 'bored', at: [0.95, 0, 0.7], face: -20 }, [{ t: 17.3, pose: ['hips', { headTilt: 8 }], expr: 'skeptical' }, { t: 18.4, pose: ['hips', { headTilt: -10 }], expr: 'smug' }]) },
    }),
    // ---- D. 36 HOURS vs 3 DAYS
    cut({ id: 'melt', set: 'lab', start: 19.3,
      camera: [{ t: 19.25, pos: [-0.7, 2.3, 7.2], look: [0.0, 2.75, -2], fov: 60, push: 0.05, arc: 3 }],
      update: P.camFx({ punch: [[T.chhattees, 0.07, 0.18]], hits: [T.ghante], hitAmp: 0.04 }),
      actors: { golu: actor(19.2, { pose: 'cheer', expr: 'excited', at: [-0.95, 0.0, 0.2], face: 20 }, [{ t: 20.1, pose: ['holdOut', { headTilt: 6 }], expr: 'worried' }, { t: 20.6, pose: 'shock', expr: 'surprised' }, { t: 21.1, pose: 'facepalm', expr: 'sad' }]) },
    }),
    cut({ id: 'edit', set: 'lab', start: 21.6,
      camera: [{ t: 21.55, pos: [8.5, 2.4, 5.6], look: [8, 2.3, -2.2], fov: 60, push: 0.05, arc: -4 }],
      update: P.camFx({ punch: [[T.teen, 0.08, 0.18]], hits: [T.teen], hitAmp: 0.06 }),
      actors: { golu: actor(21.5, { pose: ['carry', { headNod: 12 }], expr: 'worried', at: [8.15, 0.3, -1.35], face: 0 }, [...P.loop({ t0: 21.6, t1: 22.9, poses: [['push', { lean: 8, headNod: 10 }], ['carry', { lean: 6, headNod: 12 }]], every: 4 }), { t: 22.3, expr: 'angry' }, { t: 23.05, pose: ['cower', { lean: 6 }], expr: 'dead' }].sort((a, b) => a.t - b.t)) },
    }),
    cut({ id: 'maths', set: 'lab', start: 23.78,
      camera: [{ t: 23.75, pos: [-8.5, 2.5, 4.3], look: [-7.95, 2.95, -3.5], fov: 58, push: 0.04, arc: 3 }],
      update: P.camFx({ hits: [T.galat + 0.05], hitAmp: 0.16, punch: [[T.galat, 0.07, 0.16]] }),
      actors: { golu: actor(23.7, { pose: ['think', {}], expr: 'suspicious', at: [-7.05, 0.6, -1.6], face: -15 }, [{ t: T.galat, pose: 'shock', expr: 'surprised' }, { t: 24.75, pose: 'facepalm', expr: 'closed' }]) },
    }),
    // ---- E. NEXT TREND: PHONE UP
    cut({ id: 'naya', set: 'map', start: 25.2,
      camera: [{ t: 25.15, pos: [-1.2, 1.2, 4.9], look: [0.1, 3.3, -3], fov: 64, push: 0.07, arc: 4 }],
      update: P.camFx({ hits: [T.trend3], hitAmp: 0.12, punch: [[T.dikhe, 0.06, 0.18]] }),
      actors: { golu: actor(25.1, { pose: ['stand', { headNod: -12 }], expr: 'worried', at: [-0.65, 0.03, 0.4], face: 150 }, [{ t: T.trend3, pose: 'shock', expr: 'surprised' }, { t: 26.2, pose: ['pointUp', {}], expr: 'excited', face: 35 }]) },
    }),
    cut({ id: 'phone', set: 'map', start: 26.72,
      camera: [{ t: 26.7, pos: [0.7, 1.6, 2.75], look: [-0.05, 1.62, 0.2], fov: 52, push: 0.12, arc: -4 }],
      update: P.chain(phones(['golu']), P.camFx({ hits: [T.phone], hitAmp: 0.06, punch: [[T.phone, 0.1, 0.16]], dutch: 4 })),
      actors: { golu: actor(26.6, { pose: 'crouch', expr: 'angry', at: [0, 0.03, 0.2], face: 6 }, [{ t: T.phone - 0.05, pose: 'stretch' }, { t: T.phone + 0.02, pose: ['holdUp', { headTilt: 6 }], expr: 'excited' }, { t: 27.5, pose: ['holdUp', { headTilt: -4, headNod: -4 }], expr: 'smug' }]) },
    }),
    cut({ id: 'take', set: 'map', start: 27.8,
      camera: [{ t: 27.75, pos: [-0.8, 1.7, 4.0], look: [0.1, 1.85, 0.1], fov: 56, push: 0.07, arc: 3 }],
      update: P.camFx({ punch: [[T.take, 0.07, 0.18]] }),
      actors: { golu: { ...actor(27.7, { pose: ['point', { headTilt: 6 }], expr: 'excited', at: [-0.2, 0.03, 0.1], face: 10 }, P.loop({ t0: 27.9, t1: 29.0, poses: [['shrug', { headTilt: 6 }], ['holdOut', { headTilt: -5 }], ['point', { headTilt: 4 }]], every: 7, expr: 'happy' })), talk: [[27.9, 29.0]] } },
    }),
    // ---- F. SHIFUCUT PIT STOP
    cut({ id: 'pitIn', set: 'pit', start: 28.98,
      camera: [{ t: 28.95, pos: [-1.3, 2.4, 5.2], look: [0, 3.0, -4], fov: 56, push: 0.07, arc: 4 }],
      update: P.camFx({ punch: [[T.shifu, 0.05, 0.2]], hits: [T.daalo - 0.1], hitAmp: 0.05 }),
      actors: { crew1: actor(28.9, { pose: 'cheer', at: [-1.6, 0, -3.4], face: 10 }, P.loop({ t0: 29, t1: 30.3, poses: [['mirror', 'pointUp'], ['mirror', 'wave1']], every: 5, expr: 'excited' })), crew2: actor(28.9, { pose: 'cheer', at: [1.55, 0, -3.4], face: -15 }, P.loop({ t0: 29, t1: 30.3, poses: ['wave1', 'wave2'], every: 5 })) },
    }),
    cut({ id: 'fillers', set: 'pit', start: APP.ed,
      camera: [{ t: APP.ed - 0.05, pos: [-0.95, 2.6, 2.5], look: [0, 2.6, -4], fov: 52, push: 0.03, arc: 1.5 }],
      update: P.camFx({ punch: [[T.fillers, 0.03, 0.16]], hits: [T.kate], hitAmp: 0.05 }),
    }),
    cut({ id: 'hookFly', set: 'pit', start: 31.42,
      camera: [{ t: 31.4, pos: [0.9, 2.6, 2.3], look: [0, 2.6, -4], fov: 52, push: 0.04, arc: -2 }],
      update: P.camFx({ punch: [[T.aage, 0.05, 0.2]], hits: [T.aage], hitAmp: 0.04 }),
    }),
    cut({ id: 'captions', set: 'pit', start: APP.cap,
      camera: [{ t: APP.cap - 0.05, pos: [-0.6, 2.65, 2.4], look: [0, 2.62, -4], fov: 52, push: 0.05, arc: 2 }],
      update: P.camFx({ punch: [[T.captions, 0.03, 0.16], [T.ready, 0.04, 0.18]] }),
    }),
    // ---- G. HOT WIN
    cut({ id: 'hot', set: 'night', start: 33.55,
      camera: [{ t: 33.5, pos: [1.6, 1.1, -9], look: [0, 1.6, -13], fov: 60, push: 0, arc: 0 }],
      update: P.chain(torch, (ctx) => { const z = winZ(ctx.t); place(ctx, 'champ', 0, z); [['r1', -1.6, 2.2], ['r3', 1.5, 2.8], ['r2', 0.75, 3.8]].forEach(([n, x, d]) => place(ctx, n, x, z - d)); ctx.camera.position.set(-1.7 + (ctx.t - 33.5) * 1.5, 0.95, z + 3.7); ctx.camera.lookAt(-0.1, 1.72, z); }, P.camFx({ shake: 0.03, punch: [[T.pakdo, 0.07, 0.18]] })),
      actors: { champ: actor(33.4, { pose: TORCH_A, expr: 'excited' }, P.loop({ t0: 33.5, t1: 35.2, poses: [TORCH_A, TORCH_B], every: 4 })), ...Object.fromEntries(['r1', 'r2', 'r3'].map((n, i) => [n, actor(33.4, { pose: 'runA', expr: 'worried' }, runLoop(33.45 + i * 0.05, 35.2))])) },
    }),
    cut({ id: 'win', set: 'night', start: 34.86,
      camera: [{ t: 34.8, pos: [0.5, 1.3, 7.6], look: [0, 2.45, 0.6], fov: 60, push: 0.06, arc: -4 }],
      update: P.chain(torch, (ctx) => { const z = winZ(ctx.t); place(ctx, 'champ', 0, z); [['r1', -1.7, 2.6], ['r3', 1.7, 3.0], ['r2', 0.95, 4.2]].forEach(([n, x, d]) => place(ctx, n, x, Math.min(0.2 - (d - 2.6), z - d))); }, P.camFx({ hits: [35.12], hitAmp: 0.14, punch: [[T.garam, 0.07, 0.2]] })),
      actors: { champ: actor(34.7, { pose: TORCH_A, expr: 'excited' }, [...P.loop({ t0: 34.8, t1: 35.3, poses: [TORCH_A, TORCH_B], every: 4 }), ...P.loop({ t0: 35.33, t1: 36.1, poses: ['cheer', ['cheer', { dy: 0.25, ground: false }]], every: 5, expr: 'excited' })]), ...Object.fromEntries(['r1', 'r2', 'r3'].map((n, i) => [n, actor(34.7, { pose: 'runA', expr: 'surprised' }, [...runLoop(34.75 + i * 0.05, 35.4), { t: 35.45, pose: 'cheer', expr: 'happy' }])])) },
    }),
    cut({ id: 'podium', set: 'night', start: 36.02,
      camera: [{ t: 36.0, pos: [-1.2, 1.7, 8.2], look: [0, 3.9, -2], fov: 60, push: 0.05, arc: 5 }],
      update: P.chain(torch, P.camFx({})),
      actors: { champ: actor(35.9, { pose: ['armsUp', { headTilt: 6 }], expr: 'excited', at: [0, 0.95, 0.6] }, P.loop({ t0: 36.1, t1: 37.6, poses: [['pointUp', { headTilt: 6 }], ['pointUp', { headTilt: -6 }]], every: 9, expr: 'happy' })), r1: actor(35.9, { pose: 'cheer', expr: 'happy', at: [-1.35, 0.6, 0.6], face: 15 }), r3: actor(35.9, { pose: 'wave1', expr: 'happy', at: [1.35, 0.42, 0.6], face: -15 }) },
    }),
    cut({ id: 'key', set: 'night', start: 37.58,
      camera: [{ t: 37.55, pos: [0.5, 2.3, 7.9], look: [0, 4.4, -4], fov: 62, push: 0.05, arc: -2 }],
      update: P.chain(torch, P.camFx({ punch: [[T.key, 0.05, 0.2]], hits: [T.key], hitAmp: 0.05 })),
      actors: { champ: actor(37.5, { pose: ['pointUp', { headTilt: 6 }], expr: 'happy', at: [0, 0.95, 0.6] }, [{ t: T.key, pose: 'cheer', expr: 'excited' }]), r1: actor(37.5, { pose: 'wave1', expr: 'happy', at: [-1.35, 0.6, 0.6], face: 10 }, [{ t: T.key, pose: 'cheer' }]), r3: actor(37.5, { pose: 'wave1', expr: 'happy', at: [1.35, 0.42, 0.6], face: -10 }, [{ t: T.key, pose: 'cheer' }]) },
    }),
  ],

  fx: [
    fx.flash({ t: T.subah, frames: 3, strength: 0.28, bloom: 0.3, color: '#ffe0b0' }),
    fx.flash({ t: T.kate, frames: 3, strength: 0.18, bloom: 0.3, color: '#ffe0d0' }),
    fx.flash({ t: 35.12, frames: 3, strength: 0.22, bloom: 0.3, color: '#ffe0b0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3', tail: 0.3,
    music: { file: 'audio/music.mp3', underDb: 21, sections: [{ t: 13.05, gainDb: -4 }, { t: 25.3, gainDb: 0 }, { t: T.key - 0.1, gainDb: 2 }] },
    sfx: [
      { t: 0.02, file: 'audio/swoosh.wav', peakDb: -18 }, { t: 0.36, file: 'audio/punch.wav', peakDb: -13 }, { t: 0.5, file: 'audio/pop.wav', peakDb: -20 },
      { t: 1.95, file: 'audio/whoosh.wav', peakDb: -22 }, { t: T.apne, file: 'audio/click.wav', peakDb: -20 }, { t: T.shehar, file: 'audio/click.wav', peakDb: -18 }, { t: 3.4, file: 'audio/click.wav', peakDb: -20 }, { t: T.likho, file: 'audio/click.wav', peakDb: -18 },
      { t: T.subah, file: 'audio/boom.wav', peakDb: -13 }, { t: 4.95, file: 'audio/bubble.wav', peakDb: -17 }, { t: 5.3, file: 'audio/bubble.wav', peakDb: -19 }, { t: 5.65, file: 'audio/bubble.wav', peakDb: -20 }, { t: 6.25, file: 'audio/ding.wav', peakDb: -20 },
      { t: 6.66, file: 'audio/whoosh.wav', peakDb: -20 }, { t: 7.1, file: 'audio/shutter.wav', peakDb: -20 }, { t: 7.6, file: 'audio/shutter.wav', peakDb: -22 }, { t: T.trend1, file: 'audio/pop.wav', peakDb: -19 }, { t: T.reel, file: 'audio/shutter.wav', peakDb: -20 },
      { t: 10.22, file: 'audio/hit.wav', peakDb: -14 }, { t: 10.4, file: 'audio/whoosh.wav', peakDb: -18 }, { t: 11.75, file: 'audio/swoosh.wav', peakDb: -20 }, { t: T.views - 0.1, file: 'audio/sparkle.wav', peakDb: -16 }, { t: T.views + 0.1, file: 'audio/ding.wav', peakDb: -17 },
      { t: 13.08, file: 'audio/whoosh.wav', peakDb: -24 }, { t: T.teesre, file: 'audio/pop.wav', peakDb: -20 }, { t: 15.3, file: 'audio/swoosh.wav', peakDb: -24 }, { t: T.bhai - 0.12, file: 'audio/bubble.wav', peakDb: -16 }, { t: T.purana, file: 'audio/fail.wav', peakDb: -15 }, { t: T.purana + 0.05, file: 'audio/poof.wav', peakDb: -22 },
      { t: 19.3, file: 'audio/swoosh.wav', peakDb: -21 }, { t: 20.0, file: 'audio/bubble.wav', peakDb: -22 }, { t: T.chhattees, file: 'audio/bell.wav', peakDb: -17 }, { t: 21.6, file: 'audio/whoosh.wav', peakDb: -22 }, { t: 22.35, file: 'audio/pop.wav', peakDb: -21 }, { t: T.teen - 0.04, file: 'audio/thud.wav', peakDb: -15 }, { t: 23.78, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.galat + 0.05, file: 'audio/hit.wav', peakDb: -13 },
      { t: 25.2, file: 'audio/whoosh.wav', peakDb: -18 }, { t: T.trend3, file: 'audio/boom.wav', peakDb: -14 }, { t: T.trend3 + 0.1, file: 'audio/sparkle.wav', peakDb: -18 }, { t: T.phone, file: 'audio/punch.wav', peakDb: -17 }, { t: 27.85, file: 'audio/click.wav', peakDb: -18 }, { t: T.take - 0.2, file: 'audio/pop.wav', peakDb: -21 },
      { t: 28.98, file: 'audio/swoosh.wav', peakDb: -19 }, { t: T.daalo - 0.1, file: 'audio/poof.wav', peakDb: -18 }, { t: T.kate, file: 'audio/snip.wav', peakDb: -12 }, { t: T.kate + 0.14, file: 'audio/snip.wav', peakDb: -16 }, { t: T.hook, file: 'audio/swoosh.wav', peakDb: -19 }, { t: T.aage, file: 'audio/hit.wav', peakDb: -16 }, { t: T.captions, file: 'audio/pop.wav', peakDb: -20 }, { t: 32.72, file: 'audio/pop.wav', peakDb: -21 }, { t: T.ready, file: 'audio/ding.wav', peakDb: -17 },
      { t: 33.55, file: 'audio/whoosh.wav', peakDb: -17 }, { t: 35.12, file: 'audio/boom.wav', peakDb: -15 }, { t: T.garam, file: 'audio/sparkle.wav', peakDb: -17 }, { t: 36.02, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.comment2, file: 'audio/pop.wav', peakDb: -19 }, { t: T.key, file: 'audio/hit.wav', peakDb: -13 }, { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
