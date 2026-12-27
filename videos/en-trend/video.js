// en-trend: "One creator asked a simple question. Comment your city..." (keyword TREND).
// The trend is a giant wave made of comment bubbles: day-one surfers ride it, day-three Milo arrives to a flat sea and
// a seagull tells him it is dead; ShifuCut planted in the sand like a surfboard; Milo catches the next one.
// v2 quality rules (videos/_pro/QUALITY.md) + real app UI (videos/_pro/app.js).
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, popOut, seg, E, setS, bob, sign, pill, txt, rr, fit, toon, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json)
const T = {
  creator: 0.4, simple: 1.52, question: 1.76, comment: 2.64, your: 2.96, city: 3.28, by: 3.92, morning: 4.16, thousands: 5.12, comments: 5.76,
  half: 6.56, internet: 6.88, making: 7.44, version: 8.48, people: 9.16, day1: 10.04, one: 10.24, got: 10.56, views: 10.88,
  posted3: 12.16, day3: 12.6, three: 12.8, got3: 13.36, one3: 13.6, reply: 14.2, bro: 14.72, trendB: 15.4, dead: 15.92,
  lives: 17.04, thirty: 17.56, hours: 18.16, editing: 19.16, takes: 19.48, three3: 19.68, days: 19.92, math: 20.8, never: 21.04, worked: 21.36,
  next: 22.36, trendN: 22.8, shows: 23.04, up: 23.36, grab: 23.76, phone: 24.16, say: 24.64, take: 25.04, drop: 25.64, shifu: 26.2,
  fillers: 27.36, cut: 27.84, strongest: 28.48, line: 28.96, becomes: 29.2, hook: 29.8, captions: 30.44, appear: 30.8,
  posted: 31.6, still: 32.8, hot: 33.12, trends: 33.84, dont: 34.12, wait: 34.6, neither: 34.96, you: 35.76, want: 36.16, more: 36.4, comment2: 37.28, key: 37.76,
};
const INKC = '#10324a', CORAL = '#ff6f61', SUNNY = '#ffd23f', TEAL = '#0f9fb0', FOAM = '#eefbf8', PINK = '#ff8fb1', WOOD = '#c98d54', LEAF = '#37a96b';

// ---------------------------------------------------------------- small helpers
const mesh = (geo, mat, at = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...at); m.castShadow = true; return m; };
const cam = (s) => new THREE.Color(s).multiplyScalar(0.95);
/** round comment bubble (tail bottom right), different from the Hinglish twin's pill bubble. */
function bub(g, w, h, text, bg, fg) {
  const b = h * 0.82; g.fillStyle = bg; rr(g, 6, 6, w - 12, b - 6, b * 0.3); g.fill(); g.beginPath(); g.moveTo(w * 0.66, b - 8); g.lineTo(w * 0.84, h - 6); g.lineTo(w * 0.84, b - 8); g.closePath(); g.fill();
  txt(g, text, w / 2, b * 0.53, fit(g, text, b * 0.56, w * 0.84), fg);
}
const spMat = (text, bg, fg, W = 380, H = 170) => { const m = new THREE.SpriteMaterial({ map: world.drawnTexture(W, H, (g, w, h) => bub(g, w, h, text, bg, fg)), transparent: true, depthWrite: false, fog: false, toneMapped: false }); m.color.setScalar(0.96); m.userData.ar = W / H; return m; };
const spr = (mat, order = 6) => { const s = new THREE.Sprite(mat); s.renderOrder = order; return s; };
const setSp = (s, h) => { s.visible = h > 0.004; s.scale.set(Math.max(1e-4, h * s.material.userData.ar), Math.max(1e-4, h), 1); };
/** canvas quad redrawn when its value changes (counters, the surf chart). */
function live(w, h, draw, { px = 200, at, rot, order = 5 } = {}) {
  const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px);
  const g = c.getContext('2d'); const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const q = world.quad({ size: [w, h], at, rot, material: world.flat({ map: tex, transparent: true, depthWrite: false }) }); q.renderOrder = order;
  let last; q.userData.set = (v) => { if (v === last) return; last = v; g.clearRect(0, 0, c.width, c.height); draw(g, c.width, c.height, v); tex.needsUpdate = true; };
  q.userData.set(''); return q;
}
/** driftwood plank. */
const plank = (w, h, draw, { at, rot, order = 4, base = WOOD } = {}) => sign(w, h, (g, W, H) => {
  g.fillStyle = '#7a4e2a'; rr(g, 3, 3, W - 6, H - 6, 16); g.fill(); g.fillStyle = base; rr(g, 12, 12, W - 24, H - 24, 12); g.fill();
  g.strokeStyle = 'rgba(110,66,30,0.35)'; g.lineWidth = 5; const r = mulberry32(Math.round(W + H)); for (let i = 0; i < H / 34; i++) { const y = 20 + r() * (H - 40); g.beginPath(); g.moveTo(16, y); g.bezierCurveTo(W * 0.3, y + 10, W * 0.6, y - 10, W - 16, y + 4); g.stroke(); }
  draw(g, W, H);
}, { px: 230, at, rot, order });
/** surfboard: long axis +Z, deck up. */
function board(color = CORAL, stripe = '#ffffff', L = 2.0, W = 0.46) {
  const s = new THREE.Shape(); s.moveTo(0, L / 2); s.bezierCurveTo(W * 0.62, L * 0.3, W * 0.56, -L * 0.3, W * 0.22, -L / 2); s.lineTo(-W * 0.22, -L / 2); s.bezierCurveTo(-W * 0.56, -L * 0.3, -W * 0.62, L * 0.3, 0, L / 2);
  const geo = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 16 }); geo.rotateX(Math.PI / 2);
  const g = new THREE.Group(); g.add(mesh(geo, toon(color), [0, 0.03, 0])); g.add(world.box({ size: [W * 0.16, 0.012, L * 0.84], at: [0, 0.052, -L * 0.02], color: stripe, shadow: false })); g.add(world.box({ size: [W * 0.16, 0.012, L * 0.84], at: [0, -0.048, -L * 0.02], color: stripe, shadow: false }));
  P.ink(g, 0.012); return g;
}
function handPhone(scr = CORAL) {
  const g = new THREE.Group(); g.add(world.box({ size: [0.17, 0.32, 0.025], at: [0, 0.12, 0.05], color: '#152230', shadow: false })); g.add(world.box({ size: [0.15, 0.29, 0.006], at: [0, 0.12, 0.034], color: scr, shadow: false }));
  g.add(world.box({ size: [0.05, 0.05, 0.006], at: [-0.04, 0.22, 0.066], color: '#7fa0b0', shadow: false })); return g;
}
/** the seagull (own simple design), facing +Z. */
function gull(s = 1) {
  const g = new THREE.Group(), W = toon('#f7f7f2'), G = toon('#8fa3b3'), O = toon('#ff9d2e'), K = toon(INKC);
  const body = mesh(new THREE.SphereGeometry(0.2, 20, 14), W, [0, 0.3, 0]); body.scale.set(0.9, 0.85, 1.35); g.add(body);
  const head = new THREE.Group(); head.position.set(0, 0.56, 0.16); g.add(head); head.add(mesh(new THREE.SphereGeometry(0.135, 20, 14), W));
  const neck = mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.2, 14), W, [0, 0.44, 0.12]); g.add(neck);
  const up = mesh(new THREE.ConeGeometry(0.055, 0.2, 12), O, [0, -0.005, 0.2]); up.rotation.x = Math.PI / 2; up.scale.x = 1.2; head.add(up);
  const jaw = new THREE.Group(); jaw.position.set(0, -0.03, 0.1); head.add(jaw); const lo = mesh(new THREE.ConeGeometry(0.04, 0.15, 12), toon('#e07b16'), [0, -0.01, 0.08]); lo.rotation.x = Math.PI / 2; jaw.add(lo);
  for (const x of [-1, 1]) { head.add(mesh(new THREE.SphereGeometry(0.036, 12, 10), toon('#ffffff'), [x * 0.075, 0.035, 0.1])); head.add(mesh(new THREE.SphereGeometry(0.019, 10, 8), K, [x * 0.083, 0.03, 0.131])); const lid = world.box({ size: [0.085, 0.022, 0.03], at: [x * 0.075, 0.068, 0.118], color: INKC, shadow: false }); lid.rotation.z = -x * 0.25; head.add(lid); }
  const wings = [-1, 1].map((x) => { const p = new THREE.Group(); p.position.set(x * 0.15, 0.38, 0.02); const w = mesh(new THREE.SphereGeometry(0.2, 16, 10), G, [x * 0.04, -0.06, -0.08]); w.scale.set(0.28, 0.62, 1.35); p.add(w); g.add(p); return p; });
  for (const x of [-0.07, 0.07]) { g.add(world.box({ size: [0.02, 0.15, 0.02], at: [x, 0.08, 0], color: '#ff9d2e', shadow: false })); g.add(world.box({ size: [0.075, 0.015, 0.1], at: [x, 0.008, 0.03], color: '#ff9d2e', shadow: false })); }
  P.ink(g, 0.012); g.scale.setScalar(s);
  g.userData.tick = (t, { talk = 0, flap = 0, shrug = 0, tilt = 0 } = {}) => { jaw.rotation.x = talk ? 0.12 + 0.4 * Math.abs(Math.sin(t * 15)) : 0; head.rotation.z = tilt + bob(t, 0.06, 0.6); head.position.y = 0.56 + (talk ? Math.abs(Math.sin(t * 15)) * 0.012 : 0); wings.forEach((w, i) => { const x = i ? 1 : -1; w.rotation.z = x * (flap ? 0.9 + Math.sin(t * 26) * 0.7 : shrug * 1.1); }); };
  return g;
}

// ---------------------------------------------------------------- the wave
const PROF = new THREE.CatmullRomCurve3([[1.7, 0], [1.15, 0.04], [0.8, 0.12], [0.52, 0.27], [0.33, 0.48], [0.25, 0.7], [0.3, 0.9], [0.48, 1.04], [0.72, 1.06], [0.92, 0.96], [1.0, 0.82], [0.9, 0.95], [0.7, 1.12], [0.4, 1.2], [0, 1.14], [-0.5, 0.85], [-1.1, 0.4], [-1.8, 0]].map(([z, y]) => new THREE.Vector3(0, y, z)));
const NV = 68, PTS = []; for (let i = 0; i <= NV; i++) PTS.push(PROF.getPoint(i / NV));
const prof = (v) => { const f = clamp01(v) * NV, i = Math.min(NV - 1, Math.floor(f)); return [lerp(PTS[i].y, PTS[i + 1].y, f - i), lerp(PTS[i].z, PTS[i + 1].z, f - i)]; };
const TOWNS = ['TOKYO', 'PARIS', 'LAGOS', 'RIO', 'CAIRO', 'SEOUL', 'DELHI', 'LIMA', 'TEXAS', 'SYDNEY', 'OSLO', 'MANILA', 'BOSTON', 'NAIROBI'];
const BC = [['#ffffff', INKC], [SUNNY, INKC], [CORAL, '#ffffff'], ['#ffffff', '#d8453a'], [PINK, INKC], ['#bff3e6', INKC]];
/** wave({ z, H(t), cols, words, speed, nb, bs }) : curling sheet + foam + comment bubbles climbing the face. */
function wave({ z0 = -14, H, cols = ['#0a6f8c', '#12a3b5', '#5adfd3'], back = '#0b7f98', words = TOWNS, speed = 0, nb = 70, bs = 0.9, span = 44, seed = 3, vr = [0.15, 0.385], near = null }) {
  const grp = new THREE.Group(); grp.position.z = z0; const NX = 44;
  const pos = new Float32Array((NX + 1) * (NV + 1) * 3), uv = new Float32Array((NX + 1) * (NV + 1) * 2), idx = [];
  for (let i = 0; i <= NX; i++) for (let j = 0; j <= NV; j++) { uv.set([(i / NX) * 5, j / NV], (i * (NV + 1) + j) * 2); if (i < NX && j < NV) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
  const tex = world.drawnTexture(512, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, h, 0, 0); [[0, cols[1]], [0.12, cols[0]], [0.3, cols[0]], [0.46, cols[1]], [0.55, cols[2]], [0.62, cols[2]], [0.72, cols[1]], [1, back]].forEach(([s, c]) => gr.addColorStop(s, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = mulberry32(seed + 5); g.lineCap = 'round';
    for (let i = 0; i < 26; i++) { const x = r() * w, y0 = h * (0.98 - r() * 0.35), len = h * (0.12 + r() * 0.28); g.strokeStyle = i % 3 ? 'rgba(255,255,255,0.2)' : 'rgba(0,50,80,0.18)'; g.lineWidth = 7 + r() * 9; for (const ox of [-w, 0, w]) { g.beginPath(); g.moveTo(x + ox, y0); g.bezierCurveTo(x + ox + 26, y0 - len * 0.3, x + ox - 22, y0 - len * 0.7, x + ox + 8, y0 - len); g.stroke(); } }
    g.fillStyle = FOAM; for (let i = 0; i < 9; i++) { const x = (i + 0.5) * w / 9; g.beginPath(); g.ellipse(x, h * 0.405, w / 13, h * (0.035 + (i % 3) * 0.012), 0, 0, 7); g.fill(); } g.fillRect(0, h * 0.375, w, h * 0.028);
  }, { repeat: [1, 1] });
  const m = new THREE.Mesh(geo, world.flat({ map: tex, side: THREE.DoubleSide })); m.frustumCulled = false; grp.add(m);
  // foam balls on the lip, crest and base
  const NF = 260, fm = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), world.flat({ color: FOAM }), NF); fm.frustumCulled = false; grp.add(fm);
  const r = mulberry32(seed); const F = []; for (let i = 0; i < NF; i++) { const k = i % 5; F.push({ x: (r() - 0.5) * span, v: k < 3 ? 0.55 + r() * 0.075 : k < 4 ? 0.62 + r() * 0.08 : r() * 0.02, s: k < 3 ? 0.028 + r() * 0.035 : k < 4 ? 0.02 + r() * 0.03 : 0.018 + r() * 0.025, o: r() * 6.28 }); }
  const mats = words.map((w, i) => spMat(w, ...BC[i % BC.length])); const bs2 = []; const cols2 = 14;
  for (let i = 0; i < nb; i++) { const s = spr(mats[(i * 5 + Math.floor(i / cols2) * 3) % mats.length], 3); grp.add(s); bs2.push({ s, x: ((i % cols2) + 0.5 + (r() - 0.5) * 0.7) / cols2 * span * 0.62 - span * 0.31, v: Math.floor(i / cols2) / Math.ceil(nb / cols2) + r() * 0.12, k: 0.75 + r() * 0.5, o: r() }); }
  const hx = (x, t) => 1 + 0.05 * Math.sin(x * 0.35 + t * 0.8) - 0.0006 * x * x;
  const at = (x, v, t) => { const h = H(t) * hx(x, t), [y, z] = prof(v); return [x, y * h, z0 + z * h]; };
  const M = new THREE.Matrix4();
  const update = (t) => {
    const h0 = H(t); grp.visible = h0 > 0.05; if (!grp.visible) return;
    for (let i = 0; i <= NX; i++) { const x = (i / NX - 0.5) * span, h = h0 * hx(x, t); for (let j = 0; j <= NV; j++) { const p = PTS[j]; const o = (i * (NV + 1) + j) * 3; pos[o] = x; pos[o + 1] = p.y * h - 0.02; pos[o + 2] = p.z * h; } }
    geo.attributes.position.needsUpdate = true; tex.offset.x = (t * speed) / span * 5;
    F.forEach((f, i) => { let x = f.x - t * speed; x = ((x + span / 2) % span + span) % span - span / 2; const h = h0 * hx(x, t), [y, z] = prof(f.v); const s = f.s * h * (0.85 + 0.25 * Math.sin(t * 4 + f.o)); M.makeScale(s, s, s); M.setPosition(x, y * h + Math.sin(t * 3 + f.o) * 0.02 * h, z * h); fm.setMatrixAt(i, M); }); fm.instanceMatrix.needsUpdate = true;
    const sp = span * 0.62; bs2.forEach((b) => { let x = b.x - t * speed * 0.9; x = ((x + sp / 2) % sp + sp) % sp - sp / 2; const u = (b.v + t * 0.09) % 1; const h = h0 * hx(x, t), [y, z] = prof(lerp(vr[0], vr[1], u)); b.s.position.set(x, y * h + 0.06 * h, z * h + 0.25 + 0.02 * h); const edge = Math.min(1, u * 8, (1 - u) * 8, (sp / 2 - Math.abs(x)) * 1.2); setSp(b.s, Math.max(0, edge) * (near ? near(t, x) : 1) * bs * b.k * Math.min(1, h0 / 5)); });
  };
  return { group: grp, update, at };
}

// ---------------------------------------------------------------- beach + sea builder
const SHORE = 1.2;
function coast(K) {
  const set = new Set3D({ background: K.bottom, fog: { color: K.fog, density: K.fogD ?? 0.008 }, grade: { vignette: K.vig ?? 0.18, vignetteColor: '#0c2a40', saturation: K.sat ?? 1.08 }, bloom: { strength: 0.36, radius: 0.5, threshold: 1.0 }, charTint: K.tint ?? '#ffffff' });
  set.add(world.sky({ top: K.top, bottom: K.bottom, clouds: K.clouds ?? 26, cloudColor: K.cloud, radius: 180, seed: K.seed ?? 11 }));
  const seaTex = world.drawnTexture(512, 512, (g, w, h) => { g.fillStyle = K.sea; g.fillRect(0, 0, w, h); const r = mulberry32(8); g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, l = 40 + r() * 80; g.strokeStyle = i % 2 ? K.sea2 : K.sea3; g.lineWidth = 7; for (const ox of [-w, 0]) { g.beginPath(); g.moveTo(x + ox, y); g.quadraticCurveTo(x + ox + l / 2, y - 14, x + ox + l, y); g.stroke(); } } }, { repeat: [34, 34] });
  const sea = world.quad({ size: [300, 300], at: [0, 0, -100], rot: [-Math.PI / 2, 0, 0], material: world.flat({ map: seaTex }) }); set.add(sea);
  let foam = null;
  if (!K.openSea) {
    const edge = (off) => { const s = new THREE.Shape(); s.moveTo(-70, -60); for (let x = -70; x <= 70; x += 0.7) s.lineTo(x, -(SHORE + off + Math.sin(x * 0.7) * 0.22 + Math.sin(x * 0.27 + 1) * 0.35)); s.lineTo(70, -60); s.closePath(); const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); return g; };
    foam = new THREE.Mesh(edge(-0.45), world.flat({ color: FOAM })); foam.position.y = 0.012; set.add(foam);
    const wet = new THREE.Mesh(edge(0), toon(K.wet)); wet.position.y = 0.02; wet.receiveShadow = true; set.add(wet);
    const sTex = world.paintedTexture({ base: K.sand, count: 260, seed: 5, repeat: [0.2, 0.2], minW: 3, maxW: 8, len: 22 });
    const sand = new THREE.Mesh(edge(1.1), toon('#ffffff', { map: sTex })); sand.position.y = 0.028; sand.receiveShadow = true; set.add(sand);
    // back of the beach: dunes, palms, little huts
    const r = mulberry32(4); for (let i = 0; i < 13; i++) { const m = mesh(new THREE.SphereGeometry(1, 24, 12), toon(K.dune)); m.scale.set(6 + r() * 4, 1.2 + r() * 1.3, 3.5); m.position.set(-42 + i * 7, -0.1, 20 + r() * 4); set.add(m); }
    for (let i = 0; i < 9; i++) { const x = -31 + i * 7.6 + r() * 1.5, z = 14 + r() * 3; const hut = new THREE.Group(); hut.position.set(x, 0, z); hut.rotation.y = Math.PI; const c = [CORAL, '#36c2b4', SUNNY, PINK][i % 4]; hut.add(world.box({ size: [2.2, 2.0, 1.8], at: [0, 1.2, 0], color: c })); for (let k = 0; k < 4; k++) hut.add(world.box({ size: [0.22, 2.0, 0.04], at: [-0.85 + k * 0.56, 1.2, 0.92], color: '#fff6e8', shadow: false })); const roof = mesh(new THREE.ConeGeometry(1.8, 1.1, 4), toon('#8a5a3a'), [0, 2.7, 0]); roof.rotation.y = Math.PI / 4; hut.add(roof); hut.add(world.box({ size: [0.6, 1.2, 0.05], at: [0, 0.8, 0.96], color: INKC, shadow: false })); set.add(hut); }
    const palm = (x, z, h, tl) => { const p = new THREE.Group(); p.position.set(x, 0, z); for (let k = 0; k < 6; k++) { const s = mesh(new THREE.CylinderGeometry(0.13 - k * 0.008, 0.17 - k * 0.008, h / 6 + 0.05, 10), toon(k % 2 ? '#a8713f' : '#94602f'), [tl * (k / 6) ** 2 * h * 0.3, (k + 0.5) * h / 6, 0]); p.add(s); } const top = new THREE.Group(); top.position.set(tl * h * 0.3, h, 0); p.add(top); for (let k = 0; k < 8; k++) { const l = new THREE.Group(); l.rotation.y = (k / 8) * 6.283; const lf = mesh(new THREE.SphereGeometry(1, 12, 8), toon(k % 2 ? LEAF : '#2b8f5a'), [1.0, -0.15, 0]); lf.scale.set(1.15, 0.05, 0.27); lf.rotation.z = -0.42; l.add(lf); top.add(l); } for (let k = 0; k < 3; k++) top.add(mesh(new THREE.SphereGeometry(0.16, 12, 10), toon('#7a4e2a'), [Math.sin(k * 2) * 0.18, -0.16, Math.cos(k * 2) * 0.18])); set.add(p); return top; };
    const tops = (K.palms ?? [[-3.4, 9.5, 5.2, 0.5], [4.2, 10.5, 6, -0.4], [-12, 9, 5.6, 0.4], [-17.5, 8, 5, -0.4], [12, 10, 5.4, 0.3], [27, 9, 5.5, 0.4]]).map((a) => palm(...a)); set.onUpdate((t) => tops.forEach((p, i) => { p.rotation.z = Math.sin(t * 1.1 + i) * 0.05; }));
  }
  if (K.sunAt) { const s = new THREE.Mesh(new THREE.CircleGeometry(K.sunR ?? 12, 48), new THREE.MeshBasicMaterial({ color: K.sunC, toneMapped: false, fog: false })); s.position.set(...K.sunAt); s.lookAt(0, 3, 0); set.add(s, 'sun'); }
  set.add(world.ambient({ sky: K.aSky ?? '#ffffff', ground: K.aGr ?? '#d8c0a8', intensity: K.amb ?? 0.62 })); set.add(world.sun({ from: K.from ?? [-6, 10, 8], to: [0, 0, 2], color: K.key ?? '#fff3dc', intensity: 0.34, area: 14 }));
  set.onUpdate((t) => { seaTex.offset.set(t * (K.flow ?? 0.02), t * 0.012); if (foam) foam.position.z = Math.sin(t * 1.3) * 0.16; });
  return set;
}

// ---------------------------------------------------------------- SET 1: dawn surge
const Hs = (t) => (t < 3.9 ? 6.3 + t * 0.2 : lerp(7.08, 10.6, E.inOutCubic(seg(t, 3.95, 5.9))));
function surge() {
  const set = coast({ top: '#5fa8e8', bottom: '#ffd3b0', cloud: '#ffe9d8', fog: '#ffd8bc', sea: '#1fa9b8', sea2: '#4fcbd0', sea3: '#148fa3', wet: '#d9a878', sand: '#ffe0ae', dune: '#f2c98e', tint: '#fffaf4', key: '#ffe2bc', sunAt: [26, 20, -120], sunC: '#ffe08a', sunR: 9 });
  const w = wave({ z0: -15, H: Hs, bs: 1.45, nb: 70 }); set.add(w.group); set.onUpdate(w.update);
  // her sign
  const SG = new THREE.Group(); SG.position.set(-0.1, 0, 1.9); set.add(SG); for (const x of [-1.1, 1.1]) SG.add(world.box({ size: [0.12, 2.6, 0.1], at: [x, 1.3, -0.08], color: '#8a5a30' }));
  SG.add(plank(3.1, 1.75, () => {}, { at: [0, 2.75, 0] }));
  const wd = (s, w0, h0, x, y, c) => { const q = sign(w0, h0, (g, W, H) => txt(g, s, W / 2, H / 2 + 4, fit(g, s, H * 0.86, W * 0.98), c, { stroke: '#7a4e2a', sw: 14 }), { px: 240, at: [x, y, 0.03], order: 5 }); SG.add(q); return q; };
  const ws = [[wd('COMMENT', 2.7, 0.6, 0, 3.2, '#ffffff'), T.comment], [wd('YOUR', 1.15, 0.58, -0.78, 2.42, '#ffffff'), T.your], [wd('CITY', 1.45, 0.72, 0.62, 2.42, SUNNY), T.city]];
  const q0 = spr(spMat('?', '#ffffff', CORAL, 220, 210)); set.add(q0);
  const first = ['TOKYO', 'RIO', 'PARIS', 'LAGOS', 'SEOUL', 'LIMA'].map((n, i) => { const s = spr(spMat(n, ...BC[(i + 1) % 6])); set.add(s); return { s, a: i }; });
  const cnt = live(5.6, 1.75, (g, W, H, v) => { g.fillStyle = INKC; rr(g, 4, 4, W - 8, H - 8, 60); g.fill(); g.lineWidth = 12; g.strokeStyle = '#ffffff'; rr(g, 12, 12, W - 24, H - 24, 54); g.stroke(); if (v) { txt(g, v, W / 2, H * 0.41, H * 0.44, SUNNY); txt(g, 'COMMENTS', W / 2, H * 0.77, H * 0.18, '#ffffff'); } }, { px: 170, order: 9 }); set.add(cnt);
  const mv = ['MY VERSION!', 'MINE TOO!', 'MY VERSION!', 'ME NEXT!', 'MY VERSION!'].map((n, i) => { const s = spr(spMat(n, ...BC[[0, 1, 2, 4, 5][i]], 520, 170), 8); set.add(s); return s; }); set.userData ??= {};
  set.add(fx.burst({ at: [0, 1, -1], t0: 5.0, count: 120, speed: 9, gravity: 6, life: 1.5, color: '#dff8f4', mote: 0.14, intensity: 0.8, dir: [0, 1, 0.3], cone: 1, seed: 8 }));
  set.onUpdate((t) => {
    SG.visible = t > 2.45 && t < 4.3; SG.scale.setScalar(Math.max(1e-3, popOut(t, 4.02, 0.22))); ws.forEach(([q, a]) => setS(q, pop(t, a - 0.04, 0.24)));
    q0.position.set(0.68, 2.5 + bob(t, 0.04, 0.8), 3); setSp(q0, t < 2.5 ? 0.85 * pop(t, T.question - 0.1, 0.25) : 0);
    first.forEach(({ s, a }) => { const t0 = 3.3 + a * 0.1, u = E.outCubic(seg(t, t0, t0 + 0.6)); s.position.set(-1.6 + a * 0.62, 3.9 + u * (0.7 + (a % 3) * 0.75), 1.6 - u * 1.5); setSp(s, t < 5.4 ? 0.55 * pop(t, t0, 0.25) : 0); });
    const n = Math.round(52407 * E.inOutCubic(seg(t, 4.7, 5.95))); cnt.userData.set(t > 4.6 && t < 6.3 ? n.toLocaleString('en-US') : ''); cnt.position.set(0, 9.3, -4); setS(cnt, t < 6.3 ? 1.55 * pop(t, T.thousands - 0.4, 0.35) : 0);
    mv.forEach((s, i) => { const x = runX(t) + RX[i], hh = t > 6.25 && t < 7.4 ? 0.42 * pop(t, 6.5 + i * 0.1, 0.25) : 0; s.position.set(x, 2.72 + (i % 2) * 0.42 + bob(t, 0.05, 1.4, i * 0.2), RZ[i] + 0.1); setSp(s, hh); });
  });
  return set;
}
const RX = [-1.9, -0.95, 0, 0.95, 1.9], RZ = [3.6, 4.2, 3.5, 4.3, 3.7], CREW = ['s1', 's2', 'nia', 's3', 's4'];
const runX = (t) => -5.5 + (t - 6.2) * 5.2;
const inZ = (t, i) => 6.4 + (i % 2) * 0.8 - (t - 7.35) * 3.6;

// ---------------------------------------------------------------- SET 2: day-one ride (open sea, noon)
const RIDE = { nia: [0.05, 0.158], s1: [-1.4, 0.178], s2: [1.22, 0.142] };
function ride() {
  const set = coast({ openSea: true, top: '#1f8fe0', bottom: '#bdf0ff', cloud: '#ffffff', fog: '#bfeefb', sea: '#14a5b8', sea2: '#54d6d8', sea3: '#0f8aa2', flow: 0.35, from: [6, 12, 10] });
  const w = wave({ z0: 0, H: () => 6.4, bs: 0.95, nb: 56, vr: [0.275, 0.375], speed: 7, seed: 9, cols: ['#0b7fa0', '#12acc0', '#6be8da'] }); set.add(w.group); set.onUpdate(w.update);
  const bd = { nia: board(SUNNY, CORAL), s1: board(CORAL, '#ffffff'), s2: board('#ffffff', TEAL) }; Object.values(bd).forEach((b) => set.add(b));
  const vp = ['s1', 'nia', 's2'].map((n, i) => { const q = live(1.5, 0.76, (g, W, H, v) => { g.fillStyle = '#ffffff'; rr(g, 3, 3, W - 6, H - 6, 46); g.fill(); g.fillStyle = [CORAL, INKC, '#0f8aa2'][i]; rr(g, 13, 13, W - 26, H - 26, 38); g.fill(); if (v) { txt(g, v, W / 2, H * 0.4, H * 0.46, '#ffffff'); txt(g, 'VIEWS', W / 2, H * 0.77, H * 0.2, SUNNY); } }, { px: 280, order: 9 }); set.add(q); return { q, n, max: [910, 2400, 1300][i], d: [0.12, 0, 0.2][i] }; });
  const d1 = pill(2.6, 0.82, 'DAY ONE', { bg: CORAL, fg: '#ffffff', order: 9 }); set.add(d1);
  const spray = ['s1', 'nia', 's2'].map((n, i) => { const e = P.embers({ center: [0, 0, 0], size: [0.9, 0.1, 0.3], count: 26, rise: 0.8, life: 0.7, color: '#ffffff', intensity: 0.7, mote: 0.12, seed: 20 + i }); set.add(e); return { e, n }; });
  set.onUpdate((t) => {
    for (const n in bd) { const [x, y, z] = ridePos(w.at, n, t); bd[n].position.set(x, y - 0.02, z); bd[n].rotation.set(0, Math.PI / 2 - 0.3, 0); bd[n].rotation.order = 'YXZ'; bd[n].rotation.z = 0.22; bd[n].rotation.x = Math.sin(t * 3 + x) * 0.05 - 0.05; }
    spray.forEach(({ e, n }) => { const [x, y, z] = ridePos(w.at, n, t); e.object.position.set(x - 0.9, y - 0.1, z + 0.1); });
    vp.forEach(({ q, n, max, d }) => { const [x, y, z] = ridePos(w.at, n, t); q.position.set(x * 1.02, y + 2.25 + (n === 'nia' ? 0.62 : 0), z + 0.4); const v = Math.round(max * E.outCubic(seg(t, T.got + d, 11.35))); q.userData.set(t > 10.3 ? (v >= 1000 ? `${(v / 1000).toFixed(1)}M` : `${v}K`) : ''); setS(q, t > 10.3 ? 0.86 * pop(t, T.got + d, 0.3) : 0); });
    d1.position.set(0, 5.45, 4.2); setS(d1, t > 9.9 ? pop(t, T.day1 - 0.06, 0.28) : 0);
  });
  set.at = w.at; WAT.ride = w.at; return set;
}
const WAT = {};
const ridePos = (at, n, t) => { const [x0, v] = n === 'milo' ? [0, 0.158] : RIDE[n]; const x = x0 + Math.sin(t * 1.1 + x0 * 2) * 0.16; return at(x, v + Math.sin(t * 1.6 + x0) * 0.007, t); };

// ---------------------------------------------------------------- SET 3: day three, flat sea (sit, laptop, surf report, next swell)
const CX = 30, LX = -14;
const Hn = (t) => (t < 22 ? 0 : lerp(0.3, 7.2, E.inOutSine(seg(t, 22.1, 23.6))));
function flat() {
  const set = coast({ top: '#8fb8d8', bottom: '#f3e6d8', cloud: '#ffffff', fog: '#efe4da', sea: '#86c3c6', sea2: '#a5d6d4', sea3: '#77b4ba', wet: '#d6b48e', sand: '#f6e2bf', dune: '#e6cba0', sat: 0.98, flow: 0.004, palms: [[-3.6, 9.5, 5.2, 0.5], [3.4, 11, 6, -0.4], [-17, 9, 5.6, 0.4], [-11.2, 10, 5, -0.4], [12, 10, 5.4, 0.3], [27, 9, 5.5, 0.4]] });
  const w = wave({ z0: -24, H: Hn, bs: 2.0, nb: 84, seed: 14, words: ['CHEF', 'NURSE', 'PILOT', 'TEACHER', 'BAKER', 'CODER', 'DJ', 'ACTOR'], cols: ['#0a7f94', '#14adb5', '#67e4d2'] }); set.add(w.group); set.onUpdate(w.update);
  // leftovers of the party
  const r = mulberry32(6); for (let i = 0; i < 22; i++) { const c = mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.22, 12), toon([CORAL, '#ffffff', SUNNY][i % 3]), [(r() - 0.5) * 14, 0.1, 3 + r() * 7]); c.rotation.set(Math.PI / 2, 0, r() * 6); set.add(c); }
  const bye = plank(2.9, 1.0, (g, W, H) => { txt(g, 'PARTY OVER', W / 2, H * 0.53, fit(g, 'PARTY OVER', H * 0.5, W * 0.84), '#ffffff', { stroke: '#7a4e2a', sw: 12 }); }, { at: [2.0, 1.55, 6.4], rot: [0, Math.PI, 0.1] }); set.add(bye); set.add(world.box({ size: [0.12, 1.5, 0.1], at: [2.0, 0.6, 6.5], color: '#8a5a30' }));
  // board in the water, rings, the gull, the one reply
  const mb = board('#7c5cd6', SUNNY, 2.7, 0.52); mb.position.set(0, 0.03, -2.2); set.add(mb);
  const rings = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false, toneMapped: false })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0.015, -2.0); set.add(m); return m; });
  const gl = gull(1.35); set.add(gl);
  const rep = pill(2.0, 0.64, '1 REPLY', { rot: [0, Math.PI, 0], bg: CORAL, fg: '#ffffff', order: 9 }); set.add(rep);
  const say = sign(3.0, 1.5, (g, W, H) => { const b = H * 0.82; g.fillStyle = INKC; rr(g, 4, 4, W - 8, b - 4, 60); g.fill(); g.beginPath(); g.moveTo(W * 0.42, b - 10); g.lineTo(W * 0.26, H - 3); g.lineTo(W * 0.22, b - 10); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; rr(g, 14, 14, W - 28, b - 24, 50); g.fill(); g.beginPath(); g.moveTo(W * 0.395, b - 14); g.lineTo(W * 0.275, H - 24); g.lineTo(W * 0.245, b - 14); g.closePath(); g.fill(); txt(g, 'Bro, this trend', W / 2, b * 0.33, fit(g, 'Bro, this trend', b * 0.28, W * 0.84), INKC); txt(g, 'is DEAD.', W / 2, b * 0.68, b * 0.34, '#e2453a'); }, { px: 260, rot: [0, Math.PI, 0], order: 10 }); set.add(say);
  const nope = pill(2.3, 0.7, 'DAY THREE', { rot: [0, Math.PI, 0], bg: '#7c5cd6', fg: '#ffffff', order: 9 }); set.add(nope);
  // editing camp (x = LX)
  const EC = new THREE.Group(); EC.position.set(LX, 0, 3.6); set.add(EC); EC.add(world.box({ size: [0.7, 0.42, 0.6], at: [0, 0.21, 0], color: CORAL })); EC.add(world.box({ size: [1.5, 0.08, 0.6], at: [0, 0.56, -0.85], color: WOOD })); for (const x of [-0.65, 0.65]) EC.add(world.box({ size: [0.08, 0.54, 0.5], at: [x, 0.27, -0.85], color: '#8a5a30' }));
  EC.add(world.box({ size: [0.62, 0.03, 0.4], at: [0, 0.62, -0.85], color: INKC })); const lid = world.box({ size: [0.62, 0.26, 0.03], at: [0, 0.73, -1.08], color: INKC }); lid.rotation.x = -0.3; EC.add(lid);
  const coco = []; for (let i = 0; i < 9; i++) { const c = mesh(new THREE.SphereGeometry(0.13, 14, 10), toon(i % 2 ? '#8a5a30' : '#6e4522'), [0.98 + (i % 3) * 0.24, 0.13 + Math.floor(i / 3) * 0.22, -0.7 + (i % 2) * 0.1]); EC.add(c); coco.push(c); }
  const suns = new THREE.Mesh(new THREE.CircleGeometry(1.7, 40), new THREE.MeshBasicMaterial({ color: '#ffcf4a', toneMapped: false, fog: false })); suns.rotation.y = Math.PI; set.add(suns);
  const dp = ['DAY 1', 'DAY 2', 'DAY 3'].map((s, i) => { const q = pill(2.9, 0.98, s, { at: [LX, 3.5, 3.6], rot: [0, Math.PI, 0], bg: [LEAF, '#f08a24', '#e2453a'][i], fg: '#ffffff', order: 8 + i }); set.add(q); return q; });
  const ed = plank(3.0, 0.62, (g, W, H) => txt(g, 'STILL EDITING', W / 2, H * 0.54, fit(g, 'STILL EDITING', H * 0.6, W * 0.84), '#ffffff', { stroke: '#7a4e2a', sw: 10 }), { at: [LX, 2.68, 3.62], rot: [0, Math.PI, 0] }); set.add(ed);
  // surf report board (x = CX)
  const SB = new THREE.Group(); SB.position.set(CX, 0, 0.9); set.add(SB); for (const x of [-1.5, 1.5]) SB.add(world.box({ size: [0.16, 4.7, 0.14], at: [x, 2.3, -0.12], color: '#8a5a30' }));
  SB.add(world.box({ size: [4.1, 3.3, 0.1], at: [0, 3.55, -0.06], color: '#8a5a30' })); const roof = world.box({ size: [4.6, 0.16, 0.9], at: [0, 5.3, 0.1], color: CORAL }); roof.rotation.x = 0.25; SB.add(roof);
  const chart = live(3.9, 3.1, (g, W, H, v) => {
    if (!v) return; const [a, b] = v.split('|').map(Number); g.fillStyle = '#fff8ea'; g.fillRect(0, 0, W, H); g.fillStyle = INKC; g.fillRect(0, 0, W, H * 0.17); txt(g, 'SURF REPORT', W / 2, H * 0.09, H * 0.105, '#ffffff');
    const x0 = W * 0.07, x1 = W * 0.93, yb = H * 0.6, xOf = (hr) => lerp(x0, x1, hr / 78);
    txt(g, 'THE TREND', x0, H * 0.255, H * 0.072, TEAL, { align: 'left' });
    const f = (hr) => Math.max(0, Math.sin(Math.PI * Math.min(1, hr / 36) ** 0.62)) * H * 0.29; const end = a * 78;
    g.beginPath(); g.moveTo(x0, yb); for (let hr = 0; hr <= end; hr += 0.5) g.lineTo(xOf(hr), yb - f(hr)); g.lineTo(xOf(end), yb); g.closePath(); g.fillStyle = '#7adbd6'; g.fill(); g.beginPath(); for (let hr = 0; hr <= end; hr += 0.5) hr ? g.lineTo(xOf(hr), yb - f(hr)) : g.moveTo(x0, yb); g.lineWidth = 14; g.strokeStyle = TEAL; g.lineJoin = 'round'; g.stroke();
    g.fillStyle = INKC; g.fillRect(x0, yb, x1 - x0, 7); if (a > 0.46) { g.fillStyle = '#e2453a'; g.fillRect(xOf(36) - 5, H * 0.29, 10, yb - H * 0.29 + 16); txt(g, '36 HRS', xOf(38), H * 0.38, H * 0.125, '#e2453a', { align: 'left' }); }
    if (b > 0) { txt(g, 'YOUR EDIT', x0, H * 0.715, H * 0.072, '#7c5cd6', { align: 'left' }); g.fillStyle = '#7c5cd6'; rr(g, x0, H * 0.77, Math.max(30, (xOf(72) - x0) * b), H * 0.15, 20); g.fill(); if (b > 0.7) txt(g, '72 HRS', x0 + 30, H * 0.85, H * 0.1, '#ffffff', { align: 'left' }); }
  }, { px: 230, at: [0, 3.55, 0.01], order: 3 }); SB.add(chart);
  const st = sign(3.6, 0.8, (g, W, H) => { g.fillStyle = '#ffffff'; rr(g, 3, 3, W - 6, H - 6, 26); g.fill(); g.fillStyle = '#e2453a'; rr(g, 14, 14, W - 28, H - 28, 18); g.fill(); txt(g, 'NEVER WORKED', W / 2, H * 0.54, fit(g, 'NEVER WORKED', H * 0.6, W * 0.86), '#ffffff'); }, { px: 240, at: [0, 3.12, 0.2], rot: [0, 0, 0.05], order: 7 }); SB.add(st);
  // the next swell
  const nt = sign(8.4, 3.0, (g, W, H) => { g.fillStyle = '#ffffff'; rr(g, 3, 3, W - 6, H - 6, 60); g.fill(); g.fillStyle = CORAL; rr(g, 16, 16, W - 32, H - 32, 48); g.fill(); txt(g, 'NEW TREND', W / 2, H * 0.32, fit(g, 'NEW TREND', H * 0.36, W * 0.86), '#ffffff'); g.fillStyle = '#fff3d8'; rr(g, W * 0.05, H * 0.55, W * 0.9, H * 0.31, 34); g.fill(); txt(g, 'describe your job badly', W / 2, H * 0.71, fit(g, 'describe your job badly', H * 0.2, W * 0.82), INKC); }, { px: 130, order: 8 }); set.add(nt);
  const tk = sign(2.5, 1.2, (g, W, H) => { const b = H * 0.83; g.fillStyle = INKC; rr(g, 3, 3, W - 6, b - 3, 48); g.fill(); g.beginPath(); g.moveTo(W * 0.3, b - 8); g.lineTo(W * 0.36, H - 3); g.lineTo(W * 0.48, b - 8); g.closePath(); g.fill(); g.fillStyle = '#ffffff'; rr(g, 13, 13, W - 26, b - 23, 40); g.fill(); txt(g, 'I yell at waves', W / 2, b * 0.33, fit(g, 'I yell at waves', b * 0.3, W * 0.86), INKC); txt(g, 'for money!', W / 2, b * 0.68, b * 0.3, CORAL); }, { px: 280, order: 9 }); set.add(tk);
  const rec = pill(0.95, 0.34, '● REC', { bg: '#e2453a', fg: '#ffffff', order: 9 }); set.add(rec);
  set.onUpdate((t) => {
    mb.visible = t > 13.2 && t < 16.7; mb.position.y = 0.03 + bob(t, 0.012, 0.5); rings.forEach((m, i) => { const u = (t * 0.45 + i / 3) % 1; m.visible = mb.visible; m.scale.setScalar(0.7 + u * 2.6); m.material.opacity = 0.7 * (1 - u); });
    // gull: lands on the nose, talks; later sits on the report board
    if (t < 16.6) { const u = E.inOutSine(seg(t, 13.9, 14.55)); gl.visible = t > 13.6; gl.position.set(lerp(4, -0.02, u), lerp(4.2, 0.1, u) + mb.position.y - 0.03, lerp(0, -3.05, u)); gl.rotation.y = lerp(-1.6, Math.PI + 0.35, u); gl.userData.tick(t, { flap: u < 1, talk: t > 14.7 && t < 16.25, shrug: t > T.dead ? pop(t, T.dead, 0.25) : 0, tilt: t > T.dead ? 0.25 : 0 }); }
    else if (t < 22.1) { gl.visible = t < 18.75 || t > 20.4; gl.position.set(CX + 1.2, 5.36, 1.05); gl.rotation.y = -0.35; gl.userData.tick(t, { tilt: t > T.never ? Math.sin((t - T.never) * 11) * 0.22 * Math.exp(-(t - T.never) * 1.2) : 0.1, shrug: 0 }); }
    else { gl.visible = t < 23.68 || (t > 24.5 && t < 25.6); gl.position.set(-0.95, 0.03, 3.5); gl.rotation.y = t < 23.3 ? 2.6 : 0.5; gl.userData.tick(t, { flap: t > T.trendN && t < T.trendN + 0.5, tilt: 0.1 }); }
    rep.position.set(0, 3.0 + bob(t, 0.03, 0.7), -1.6); setS(rep, t > 13.9 && t < 14.62 ? pop(t, T.one3 + 0.02, 0.28) : 0);
    say.position.set(0.05, 2.42, -2.4); say.rotation.y = Math.PI + 0.62; setS(say, t > 14.6 && t < 16.6 ? pop(t, T.bro - 0.06, 0.26) * 0.82 : 0);
    nope.position.set(-0.22, 2.85, dayZ(t) - 0.2); setS(nope, t > 12.4 && t < 13.3 ? 0.7 * pop(t, T.day3 - 0.04, 0.25) : 0);
    // three days of editing
    const u = clamp01((t - 18.78) / 1.65) * 3; const a = (u % 1) * Math.PI; suns.visible = t > 18.6 && t < 20.6 && u < 2.98; suns.position.set(LX - Math.cos(a) * 9, 2.5 + Math.sin(a) * 9, 34);
    dp.forEach((q, i) => { const t0 = [18.86, 19.34, T.three3 - 0.03][i]; q.visible = t >= t0 && t < 20.6 && (i === 2 || t < [19.34, T.three3 - 0.03][i]); if (q.visible) q.scale.setScalar(i === 2 ? 1.1 * lerp(1.4, 1, E.outBack(seg(t, t0, t0 + 0.22), 1.6)) : lerp(1.2, 1, E.outCubic(seg(t, t0, t0 + 0.15)))); });
    coco.forEach((c, i) => setS(c, pop(t, 18.9 + i * 0.14, 0.18)));
    // chart
    const A1 = E.inOutSine(seg(t, 16.75, 18.1)), B1 = E.outCubic(seg(t, 20.5, 21.0)); chart.userData.set(t > 16.4 && t < 22.3 ? `${A1.toFixed(3)}|${B1.toFixed(3)}` : '');
    setS(st, t > T.never - 0.02 ? 1 + 0.9 * (1 - E.outCubic(seg(t, T.never, T.never + 0.16))) : 0);
    nt.position.set(0, 9.6 + bob(t, 0.12, 0.5), -12); setS(nt, t > 22 && t < 23.68 ? pop(t, T.trendN - 0.05, 0.32) : 0);
    tk.position.set(0.02, 2.45, 3.1); setS(tk, t > 24.55 ? pop(t, T.say - 0.02, 0.26) * 0.8 : 0); rec.position.set(-0.6, 3.12, 3.0); setS(rec, t > 24.5 ? pop(t, 24.6, 0.22) : 0);
  });
  return set;
}
const dayZ = (t) => (t < 13.02 ? 9.2 - (t - 11.5) * 4.6 : 2.2);

// ---------------------------------------------------------------- SET 4: ShifuCut planted in the sand (magic moment)
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
const APP = { ed: 26.95, cap: 30.22 };
function phoneV(t) {
  if (t < APP.ed) return t - 25.7;
  if (t < APP.cap) return 10 + 4 * pw(t, [[APP.ed, 0.05], [T.fillers, 0.27], [T.cut - 0.12, 0.31], [T.cut + 0.42, 0.6], [T.line, 0.6], [T.hook + 0.06, 0.78], [APP.cap, 0.84]]);
  return 20 + (t - APP.cap);
}
const miloPreview = (g, x, y, w, h, t) => { A.creatorPreview(g, x, y, w, h, t, { skin: '#e2a878', hair: '#c4551f', shirt: '#7c5cd6', room: '#8fd8e0' }); };
const MED = { title: 'Job, badly', hook: 'I YELL AT WAVES FOR MONEY', words: ['i', 'yell', 'at', 'waves', 'for', 'money'], cuts: 27, fillers: ['um', 'pause', 'uh', 'retake'], rawLength: 78, length: 28, clock: '6:24' };
const PW = 2.0, PC = [0, 3.6, -4], GY = 1.34;
function sand() {
  const set = new Set3D({ background: '#ffd9a8', fog: { color: '#ffd9b0', density: 0.012 }, grade: { vignette: 0.2, vignetteColor: '#5a2a3a', saturation: 1.06 }, bloom: { strength: 0.36, radius: 0.5, threshold: 1.0 }, charTint: '#fffaf2' });
  set.add(world.sky({ top: '#4fb0d8', bottom: '#ffd7a4', clouds: 22, cloudColor: '#fff0dc', radius: 150, seed: 31 }));
  const sun = new THREE.Mesh(new THREE.CircleGeometry(7, 48), new THREE.MeshBasicMaterial({ color: '#ffd873', toneMapped: false, fog: false })); sun.position.set(-17, 15, -90); set.add(sun);
  set.add(world.quad({ size: [260, 120], at: [0, GY - 0.3, -76], rot: [-Math.PI / 2, 0, 0], material: world.flat({ color: '#25aab4' }) })); set.add(world.quad({ size: [260, 0.9], at: [0, GY - 0.02, -16.3], rot: [-Math.PI / 2, 0, 0], material: world.flat({ color: FOAM }) }));
  const g0 = world.quad({ size: [80, 40], at: [0, GY, 3.8], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.paintedTexture({ base: '#fbdca6', count: 240, seed: 6, repeat: [16, 8], minW: 3, maxW: 8, len: 24 }) }) }); g0.receiveShadow = true; set.add(g0);
  const mound = mesh(new THREE.SphereGeometry(1, 32, 14), toon('#f2cd92'), [0, GY - 0.05, -4]); mound.scale.set(1.9, 0.34, 0.9); set.add(mound);
  const bs = [[-2.75, -5.6, CORAL, '#ffffff', 0.14], [2.8, -5.8, SUNNY, CORAL, -0.12], [-4.3, -7.2, '#ffffff', TEAL, 0.05], [4.4, -7.4, '#36c2b4', '#ffffff', -0.08]].map(([x, z, c, s, r]) => { const b = board(c, s, 3.9, 0.95); b.rotation.set(-Math.PI / 2, 0, 0); const p = new THREE.Group(); p.position.set(x, GY + 1.75, z); p.rotation.z = r; b.rotation.x = Math.PI / 2; b.rotation.z = Math.PI; b.rotation.y = 0; p.add(b); set.add(p); return p; });
  // a crab with scissors
  const crab = new THREE.Group(); crab.position.set(1.62, GY, -4.5); set.add(crab); const cb = mesh(new THREE.SphereGeometry(0.26, 20, 12), toon('#ff5a48'), [0, 0.22, 0]); cb.scale.set(1.25, 0.72, 0.9); crab.add(cb); for (const s of [-1, 1]) { crab.add(world.box({ size: [0.03, 0.16, 0.03], at: [s * 0.1, 0.46, 0.08], color: '#d8402f' })); crab.add(mesh(new THREE.SphereGeometry(0.065, 12, 10), toon('#ffffff'), [s * 0.1, 0.57, 0.08])); crab.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), toon(INKC), [s * 0.1, 0.57, 0.135])); for (let k = 0; k < 3; k++) { const l = world.box({ size: [0.3, 0.035, 0.035], at: [s * 0.36, 0.1, -0.12 + k * 0.13], color: '#d8402f' }); l.rotation.z = -s * 0.5; crab.add(l); } }
  const claws = [-1, 1].map((s) => { const p = new THREE.Group(); p.position.set(s * 0.36, 0.42, 0.12); const j = [-1, 1].map((k) => { const q = new THREE.Group(); const bl = mesh(new THREE.ConeGeometry(0.075, 0.34, 10), toon('#ff5a48'), [k * 0.045, 0.17, 0]); bl.scale.z = 0.6; q.add(bl); p.add(q); return q; }); crab.add(p); return { p, j }; }); P.ink(crab, 0.012);
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Milo', greeting: 'Good evening', clock: '6:24', count: 4, title: 'Job, badly', preview: miloPreview }, script: [{ t: 0, screen: 'home', dur: 1.15 }, { t: 10, screen: 'editor', dur: 4, opts: MED }, { t: 20, screen: 'captions', dur: 1.25, opts: { words: ['yell', 'at', 'waves', 'for', 'money'] } }] }); set.add(ph.group);
  // his clip arrives as a message in a bottle
  const bottle = new THREE.Group(); set.add(bottle); const glass = new THREE.MeshBasicMaterial({ color: '#a8ece0', transparent: true, opacity: 0.45, toneMapped: false, depthWrite: false }); const bg = new THREE.Mesh(new THREE.CapsuleGeometry(0.52, 0.85, 6, 20), glass); bg.rotation.z = Math.PI / 2; bg.renderOrder = 7; bottle.add(bg); const nk = mesh(new THREE.CylinderGeometry(0.17, 0.24, 0.42, 16), new THREE.MeshBasicMaterial({ color: '#8fd8cc', toneMapped: false }), [1.12, 0, 0]); nk.rotation.z = Math.PI / 2; bottle.add(nk); const ck = mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.22, 14), toon('#a8713f'), [1.4, 0, 0]); ck.rotation.z = Math.PI / 2; bottle.add(ck);
  bottle.add(sign(1.35, 0.76, (g, w, h) => { miloPreview(g, 0, 0, w * 0.5, h, 0.3); g.fillStyle = '#ffffff'; g.fillRect(w * 0.5, 0, w * 0.5, h); txt(g, 'MY', w * 0.75, h * 0.33, h * 0.27, INKC); txt(g, 'TAKE', w * 0.75, h * 0.66, h * 0.27, CORAL); g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.strokeRect(5, 5, w - 10, h - 10); }, { px: 260, at: [0, 0, 0.1], order: 6 }));
  set.add(fx.burst({ at: [0, 3.6, -3.7], t0: T.shifu + 0.18, count: 44, speed: 3, gravity: 5, life: 0.8, color: '#d8fff6', mote: 0.07, intensity: 1.0, dir: [0, 0.3, 1], cone: 1.2, seed: 4 }));
  const TLY = PC[1] - PW * 2.08 * 0.27, cache = {}; const ctex = (l) => cache[l] ??= world.drawnTexture(256, 150, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 60); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, l, w / 2, h * 0.52, fit(g, l, h * 0.44, w * 0.76), '#ffffff'); });
  const chunks = ['UM', 'PAUSE', 'UH', 'RETAKE', 'UM', 'LIKE'].map((l, i) => { const m = world.quad({ size: [0.6, 0.35], material: world.flat({ map: ctex(l), transparent: true, depthWrite: false }) }); m.renderOrder = 6; set.add(m); return { m, x0: -0.7 + i * 0.28, vx: (i % 2 ? 1 : -1) * (1.7 + (i % 3) * 0.6), vy: 2.0 + (i % 3) * 0.6, d: i * 0.05 }; });
  set.add(world.ambient({ sky: '#fff4e2', ground: '#e0b890', intensity: 0.64 })); set.add(world.sun({ from: [-7, 10, 4], to: [0, 1, -4], color: '#ffe6bc', intensity: 0.34, area: 9 }));
  set.onUpdate((t) => {
    ph.tick(phoneV(t)); const im = P.impact(t, [T.shifu + 0.18, T.cut], 0.05, 7); ph.group.position.set(PC[0], PC[1], PC[2]); ph.group.rotation.set(0, Math.sin(t * 0.5) * 0.03, Math.sin(t * 30) * im);
    bottle.visible = t < T.shifu + 0.2; if (bottle.visible) { const u = seg(t, 25.5, T.shifu + 0.18), e = E.inOutSine(u); bottle.position.set(lerp(-2.6, 0, e), lerp(1.9, 3.5, e) + Math.sin(u * Math.PI) * 1.5, lerp(0.4, -3.6, e)); bottle.rotation.set(0, lerp(0.4, 0, e), lerp(-0.7, 0.15, e) + Math.sin(t * 5) * 0.08); bottle.scale.setScalar(Math.max(1e-4, 1 - Math.max(0, u - 0.82) * 5)); }
    const sn = t > T.fillers && t < T.cut + 0.7; crab.position.x = 1.62 + Math.sin(t * 2.2) * 0.12; claws.forEach(({ p, j }, i) => { const o = sn ? 0.12 + 0.35 * Math.abs(Math.sin(t * 13 + i)) : 0.25 + 0.08 * Math.sin(t * 3); j[0].rotation.z = o; j[1].rotation.z = -o; p.rotation.z = (i ? -1 : 1) * 0.25; });
    chunks.forEach(({ m, x0, vx, vy, d }) => { const a = t - T.cut - d; m.visible = a > 0 && a < 0.85; if (!m.visible) return; m.position.set(x0 + vx * a, TLY + vy * a - 4.5 * a * a, PC[2] + 0.2 + a * 2); m.rotation.z = vx * a * 0.7; setS(m, E.outBack(seg(a, 0, 0.13), 2) * clamp01(1.35 - a * 1.4)); });
  });
  return set;
}

// ---------------------------------------------------------------- SET 5: sunset ride, Milo on the new wave
const SUNSET = { top: '#5a3d9e', bottom: '#ff9f68', cloud: '#ff9fa0', fog: '#ff9f7a', sat: 1.1, tint: '#fff4ea', key: '#ffc890', aSky: '#ffdcd0', aGr: '#a86a8a' };
function sunset() {
  const set = coast({ ...SUNSET, openSea: true, sea: '#2a8fa8', sea2: '#ff9f80', sea3: '#1f7796', flow: 0.35, fogD: 0.006 });
  const w = wave({ z0: 0, H: () => 6.8, bs: 0.95, nb: 56, vr: [0.275, 0.375], near: (t, x) => (t > 33.72 ? clamp01((-2.2 - x) / 2.5) : 1), speed: 8, seed: 23, words: ['CHEF', 'NURSE', 'PILOT', 'TEACHER', 'BAKER', 'CODER', 'DJ', 'ACTOR'], cols: ['#1c5f94', '#1f9db0', '#ffb58a'], back: '#2a5a90' }); set.add(w.group); set.onUpdate(w.update); WAT.sunset = w.at;
  for (const p of [[-62, 6, 4], [0, 9, -120]]) { const s = new THREE.Mesh(new THREE.CircleGeometry(p[0] ? 9 : 14, 48), new THREE.MeshBasicMaterial({ color: '#ffd070', toneMapped: false, fog: false })); s.position.set(...p); s.lookAt(6, 4, 4); set.add(s); }
  const b = board('#7c5cd6', SUNNY, 2.1, 0.5); set.add(b);
  const ps = pill(2.5, 0.8, 'POSTED', { bg: LEAF, fg: '#ffffff', order: 9 }); set.add(ps);
  const v = live(2.3, 0.95, (g, W, H, s) => { g.fillStyle = '#ffffff'; rr(g, 3, 3, W - 6, H - 6, 50); g.fill(); g.fillStyle = CORAL; rr(g, 13, 13, W - 26, H - 26, 42); g.fill(); if (s) { txt(g, s, W / 2, H * 0.4, H * 0.48, '#ffffff'); txt(g, 'VIEWS', W / 2, H * 0.78, H * 0.2, '#fff3d8'); } }, { px: 230, order: 9 }); set.add(v);
  const e = P.embers({ center: [0, 0, 0], size: [1.0, 0.1, 0.3], count: 34, rise: 0.9, life: 0.7, color: '#ffe9d8', intensity: 0.7, mote: 0.13, seed: 44 }); set.add(e);
  const dw = sign(2.7, 0.8, (g, W, H) => txt(g, "DON'T WAIT", W / 2, H / 2, fit(g, "DON'T WAIT", H * 0.8, W * 0.94), '#ffffff', { stroke: INKC, sw: 24 }), { px: 240, rot: [0, Math.PI / 2, 0], order: 9 }); set.add(dw);
  set.onUpdate((t) => {
    const [x, y, z] = ridePos(w.at, 'milo', t); b.position.set(x, y - 0.02, z); b.rotation.order = 'YXZ'; b.rotation.set(Math.sin(t * 3) * 0.05 - 0.05, Math.PI / 2 - 0.25, 0.22); e.object.position.set(x - 0.95, y - 0.1, z + 0.1);
    ps.position.set(-0.1, y + 3.2, z + 0.6); setS(ps, t < 33.75 ? pop(t, T.posted - 0.02, 0.28) : 0);
    const n = 3.1 * E.outCubic(seg(t, T.still - 0.1, 33.7)); v.userData.set(t > 32 ? `${n.toFixed(1)}M` : ''); v.position.set(-0.1, y + 2.3, z + 0.6); setS(v, t < 33.75 ? pop(t, T.still - 0.12, 0.28) : 0);
    dw.position.set(1.6, y + 2.5, z + 0.5); setS(dw, t > 33.75 && t < T.neither ? 0.88 * pop(t, T.dont - 0.04, 0.26) : 0);
  });
  return set;
}

// ---------------------------------------------------------------- SET 6: end card beach
function end() {
  const set = coast({ ...SUNSET, sea: '#2f97ac', sea2: '#ff9f80', sea3: '#24809c', wet: '#c9866a', sand: '#f7bf90', dune: '#d99a72', sunAt: [0, 13, -120], sunC: '#ffd070', sunR: 20 });
  for (const x of [-1.9, 1.9]) set.add(world.box({ size: [0.17, 6.2, 0.14], at: [x, 3.1, 0.55], color: '#7a4a2c' }));
  const cm = plank(3.3, 0.98, (g, W, H) => txt(g, 'Comment', W / 2, H * 0.52, H * 0.66, '#ffffff', { stroke: '#7a4e2a', sw: 14 }), { at: [0, 5.55, 0.75] }); set.add(cm);
  const key = new THREE.Group(); key.position.set(0, 4.25, 0.8); set.add(key);
  const s = new THREE.Shape(); s.moveTo(2.75, 0); s.bezierCurveTo(2.0, 0.92, -1.8, 0.92, -2.6, 0.4); s.quadraticCurveTo(-2.75, 0, -2.6, -0.4); s.bezierCurveTo(-1.8, -0.92, 2.0, -0.92, 2.75, 0); const bg = new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.04, bevelSegments: 3, curveSegments: 24 }); key.add(mesh(bg, toon(CORAL), [0, 0, -0.1])); P.ink(key, 0.03);
  key.add(sign(4.4, 1.2, (g, W, H) => txt(g, 'TREND', W / 2, H * 0.53, fit(g, 'TREND', H * 0.98, W * 0.92), '#ffffff', { stroke: '#b5382c', sw: 16 }), { px: 220, at: [-0.05, 0, 0.1], order: 5 }));
  const ap = plank(3.7, 0.56, (g, W, H) => txt(g, 'ShifuCut · on the App Store', W / 2, H * 0.53, fit(g, 'ShifuCut · on the App Store', H * 0.5, W * 0.9), '#ffffff', { weight: 700 }), { at: [0, 3.02, 0.75], base: '#6a43a8' }); set.add(ap);
  const more = plank(3.3, 0.98, (g, W, H) => txt(g, 'WANT MORE?', W / 2, H * 0.52, fit(g, 'WANT MORE?', H * 0.6, W * 0.84), '#ffffff', { stroke: '#7a4e2a', sw: 14 }), { at: [0, 4.4, 0.75] }); set.add(more);
  const gl = gull(1.5); gl.position.set(1.9, 6.18, 0.58); gl.rotation.y = -0.3; set.add(gl);
  const bd = [[-2.35, CORAL, '#ffffff', 0.1], [2.4, SUNNY, TEAL, -0.1]].map(([x, c, st, r]) => { const p = new THREE.Group(); p.position.set(x, 1.15, 1.4); p.rotation.z = r; const b = board(c, st, 2.5, 0.6); b.rotation.x = Math.PI / 2; b.rotation.z = Math.PI; p.add(b); set.add(p); return p; });
  for (const x of [-2.6, 2.6]) set.add(P.confetti({ at: [x, 2.6, 0.4], t0: T.key, count: 100, speed: 5, gravity: 3, life: 2, colors: [CORAL, SUNNY, '#36c2b4', '#d8cdbc', PINK], size: 0.1, seed: 50 + x }));
  set.onUpdate((t) => { setS(more, t < T.comment2 - 0.05 ? pop(t, T.want - 0.05, 0.28) : 0); setS(cm, pop(t, T.comment2 - 0.05, 0.28)); setS(ap, pop(t, T.comment2 + 0.1, 0.28)); const k = pop(t, T.key - 0.05, 0.3); setS(key, k); key.rotation.z = Math.sin((t - T.key) * 14) * 0.06 * Math.exp(-Math.max(0, t - T.key) * 4); gl.userData.tick(t, { shrug: t > T.key ? 0.8 + 0.4 * Math.sin(t * 18) : 0, talk: t > T.key && t < 38 }); });
  return set;
}

// ---------------------------------------------------------------- shots
const GEAR = {};
// props that stay on a character once worn: switch them by time in every shot
const gear = (ctx) => {
  const { t, cast } = ctx;
  CREW.forEach((n, i) => { const b = GEAR[`b_${n}`] ??= (() => { const g = new THREE.Group(); const q = board([CORAL, '#ffffff', SUNNY, '#36c2b4', PINK][i], ['#ffffff', TEAL, CORAL, '#ffffff', '#ffffff'][i], 1.9, 0.46); q.position.set(0, 0.42, 0.05); g.add(q); return g; })(); if (cast[n]) P.wear(cast[n], 'head', b); b.visible = t > 6.15 && t < 8.95; });
  const mb = GEAR.mb ??= (() => { const g = new THREE.Group(); const q = board('#7c5cd6', SUNNY, 1.9, 0.46); q.position.set(0, 0.42, 0.05); g.add(q); return g; })(); if (cast.milo) P.wear(cast.milo, 'head', mb); mb.visible = t > 11.4 && t < 13.22;
  const np = GEAR.np ??= handPhone(CORAL); if (cast.nia) P.wear(cast.nia, 'R', np); np.visible = t < 6.2 || (t > 8.9 && t < 11.6);
  const mp = GEAR.mp ??= handPhone('#7c5cd6'); if (cast.milo) P.wear(cast.milo, 'R', mp); mp.visible = (t > T.phone - 0.12 && t < 25.6) || t > 31.4;
};
const cut = (o) => ({ ...o, transition: { type: 'cut' }, update: P.chain(o.update, gear) });
const actor = (t0, first, track = [], extra = {}) => ({ at: [0, 0, 0], face: 0, ...extra, track: [{ t: t0, ...first }, ...track] });
const put = (ctx, n, [x, y, z]) => { const c = ctx.cast[n]; if (c) c.root.position.set(x, y, z); };
const CARRY = { armL: [150, 0, 174, 0], armR: [150, 0, 174, 0], lean: 5 };
const S1 = { armL: [84, 8, 100, 6], armR: [84, -8, 74, 10], legL: [30, 24, 14, -16], legR: [30, 14, 14, -22], lean: 10, tilt: 5 };
const S2 = { armL: [74, 8, 84, 6], armR: [96, -8, 104, 10], legL: [32, 30, 16, -20], legR: [32, 20, 16, -28], lean: 14, tilt: -3 };
const SPH = { ...S1, armR: [100, 30, 165, 14] };
const surf = (t0, t1, a = S1, b = S2, exprs = ['excited', 'happy']) => P.loop({ t0, t1, poses: [a, b], every: 11, exprs });

export default defineVideo({
  cast: {
    nia: { size: 0.5, skin: '#b9794e', body: { color: CORAL, pattern: 'stripes', accent: '#ffe0d4', count: 6, width: 0.58 }, hair: { style: 'bun', color: '#2a1710' }, expr: 'happy' },
    s1: { size: 0.5, skin: '#f3cda6', body: { color: '#1c4a66', pattern: 'sash', accent: SUNNY }, hair: { style: 'long', color: '#e8c06a' }, expr: 'excited' },
    s2: { size: 0.5, skin: '#8a5636', body: { color: '#36c2b4', pattern: 'belt', accent: INKC, accent2: '#ffffff' }, hair: { style: 'cap', color: '#1c1210' }, expr: 'excited' },
    s3: { size: 0.5, skin: '#e9b98c', body: { color: PINK, pattern: 'plain' }, hat: { style: 'beanie', color: '#36c2b4', band: '#248f88' }, expr: 'excited' },
    s4: { size: 0.5, skin: '#d59a6a', body: { color: '#f08a24', pattern: 'stripes', accent: '#ffffff', count: 7, width: 0.76 }, hair: { style: 'bowl', color: '#3a2016' }, expr: 'excited' },
    milo: { size: 0.5, skin: '#f0c096', body: { color: '#7c5cd6', width: 0.64, pattern: (g, w, h) => { const r = mulberry32(5); for (let i = 0; i < 26; i++) { const x = r() * w, y = h * 0.1 + r() * h * 0.75; g.fillStyle = [SUNNY, '#ffffff', PINK][i % 3]; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(x + Math.cos(k * 1.257) * 15, y + Math.sin(k * 1.257) * 15, 11, 0, 7); g.fill(); } g.fillStyle = CORAL; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); } } }, hair: { style: 'cap', color: '#c4551f' }, expr: 'excited' },
  },
  sets: { surge, ride, flat, sand, sunset, end },

  shots: [
    // ---- A. A QUESTION BECOMES A WAVE
    cut({ id: 'ask', set: 'surge', start: 0,
      camera: [{ t: 0, pos: [1.5, 0.75, 7.6], look: [0, 2.05, 3], fov: 62, push: 0.09, arc: -6 }],
      update: P.camFx({ punch: [[T.question - 0.04, 0.08, 0.18]] }),
      actors: { nia: { ...actor(0, { pose: ['holdUp', { headTilt: 6 }], expr: 'excited', at: [-0.1, 0.03, 3], face: 12 }, [{ t: 0.9, pose: ['holdUp', { headTilt: -6, armL: [60, 20, 130, 20] }], expr: 'happy' }, { t: T.question - 0.05, pose: ['shrug', { headTilt: 8 }], expr: 'surprised' }]), talk: [[0.4, 1.6]] } },
    }),
    cut({ id: 'sign', set: 'surge', start: 2.5,
      camera: [{ t: 2.45, pos: [-1.5, 1.2, 8.6], look: [-0.05, 2.25, 2], fov: 58, push: 0.08, arc: 5 }],
      update: P.camFx({ punch: [[T.city, 0.08, 0.18]] }),
      actors: { nia: actor(2.4, { pose: ['pointUp', { headTilt: 6 }], expr: 'happy', at: [0.55, 0.03, 3.1], face: -8 }, [{ t: T.your, pose: ['pointUp', { headTilt: -6 }] }, { t: T.city, pose: 'cheer', expr: 'excited' }]) },
    }),
    cut({ id: 'surge', set: 'surge', start: 3.86,
      camera: [{ t: 3.8, pos: [0.4, 1.3, 8.0], look: [0, 3.2, -4], fov: 62, push: 0.03, arc: 2 }, { t: 4.1, frames: 48, pos: [-0.6, 2.6, 13.5], look: [0, 5.6, -7], fov: 66, push: 0.03, arc: 3, ease: 'inOutCubic' }],
      update: P.camFx({ shake: (t) => 0.05 * seg(t, 4.3, 5.6), punch: [[T.comments, 0.05, 0.2]] }),
      actors: { nia: actor(3.8, { pose: 'stand', expr: 'happy', at: [0.55, 0.03, 3.4], face: 10 }, [{ t: 4.25, face: 95, pose: 'stand', expr: 'surprised' }, { t: 4.5, face: 172, pose: 'shock' }, { t: 5.3, pose: 'armsUp' }]) },
    }),
    // ---- B. HALF THE INTERNET RUNS IN
    cut({ id: 'run', set: 'surge', start: 6.2,
      camera: [{ t: 6.15, pos: [-4, 1.5, 10.4], look: [-5, 1.9, 3.6], fov: 58, push: 0.02, arc: 0 }],
      update: P.chain((ctx) => { const x = runX(ctx.t); CREW.forEach((n, i) => put(ctx, n, [x + RX[i], 0.03, RZ[i]])); ctx.camera.position.set(x + 1.6, 1.35, 10.6); ctx.camera.lookAt(x + 0.05, 2.0, 3.8); }, P.camFx({ shake: 0.03, punch: [[T.internet, 0.06, 0.18]] })),
      actors: Object.fromEntries(CREW.map((n, i) => [n, actor(6.1, { pose: ['runA', CARRY], expr: 'excited', face: 48 }, P.loop({ t0: 6.15 + i * 0.04, t1: 7.4, poses: [['runA', CARRY], ['runB', CARRY]], every: 4 }))])),
    }),
    cut({ id: 'into', set: 'surge', start: 7.36,
      camera: [{ t: 7.3, pos: [0.3, 0.7, 11.5], look: [0, 3.9, -4], fov: 66, push: 0.05, arc: 2 }],
      update: P.chain((ctx) => CREW.forEach((n, i) => put(ctx, n, [RX[i] * 0.95, 0.03, inZ(ctx.t, i)])), P.camFx({ shake: 0.035, punch: [[T.version, 0.07, 0.2]] })),
      actors: Object.fromEntries(CREW.map((n, i) => [n, actor(7.25, { pose: ['runA', CARRY], expr: 'excited', face: 180 }, P.loop({ t0: 7.3 + i * 0.04, t1: 9, poses: [['runA', CARRY], ['runB', CARRY]], every: 4 }))])),
    }),
    // ---- C. DAY ONE RIDES IT
    cut({ id: 'ride', set: 'ride', start: 8.93,
      camera: [{ t: 8.9, pos: [-3.6, 1.0, 11.6], look: [0.05, 2.75, 3.4], fov: 56, push: 0.08, arc: 8 }],
      update: P.chain((ctx) => ['nia', 's1', 's2'].forEach((n) => put(ctx, n, ridePos(WAT.ride, n, ctx.t))), P.camFx({ shake: 0.04, dutch: -5 })),
      actors: { nia: actor(8.8, { pose: SPH, expr: 'excited', face: 32 }, surf(8.85, 10.1, SPH, { ...SPH, tilt: -4 })), s1: actor(8.8, { pose: S2, expr: 'excited', face: 34 }, surf(8.9, 10.1)), s2: actor(8.8, { pose: S1, expr: 'excited', face: 30 }, surf(9.0, 10.1, S2, S1)) },
    }),
    cut({ id: 'views', set: 'ride', start: 9.98,
      camera: [{ t: 9.95, pos: [1.3, 1.5, 12.0], look: [0, 3.0, 3.8], fov: 57, push: 0.05, arc: -5 }],
      update: P.chain((ctx) => ['nia', 's1', 's2'].forEach((n) => put(ctx, n, ridePos(WAT.ride, n, ctx.t))), P.camFx({ shake: 0.03, dutch: 4, punch: [[T.views, 0.06, 0.2]] })),
      actors: { nia: actor(9.9, { pose: SPH, expr: 'excited', face: 14 }, surf(9.95, 11.6, SPH, { ...SPH, tilt: -4 })), s1: actor(9.9, { pose: S2, expr: 'excited', face: 18 }, surf(10, 11.6)), s2: actor(9.9, { pose: S1, expr: 'excited', face: 10 }, surf(10.1, 11.6, S2, S1)) },
    }),
    // ---- D. DAY THREE: FLAT
    cut({ id: 'late', set: 'flat', start: 11.5,
      camera: [{ t: 11.45, pos: [-0.7, 1.05, -2.6], look: [0, 1.9, 6], fov: 56, push: 0.03, arc: 3 }],
      update: P.chain((ctx) => put(ctx, 'milo', [0, 0.03, dayZ(ctx.t)]), P.camFx({ hits: [13.02], hitAmp: 0.05, punch: [[T.day3, 0.06, 0.18]] })),
      actors: { milo: actor(11.4, { pose: ['runA', CARRY], expr: 'excited', face: 180 }, [...P.loop({ t0: 11.45, t1: 13.0, poses: [['runA', CARRY], ['runB', CARRY]], every: 4 }), { t: 13.02, pose: ['stand', CARRY], expr: 'worried' }]) },
    }),
    cut({ id: 'flatsea', set: 'flat', start: 13.24,
      camera: [{ t: 13.2, pos: [2.4, 2.6, -9.2], look: [0, 1.6, -1.6], fov: 58, push: 0.13, arc: 8 }],
      update: P.camFx({ punch: [[T.reply, 0.07, 0.18]] }),
      actors: { milo: actor(13.1, { pose: ['sit', { headTurn: 24 }], expr: 'worried', at: [0, -0.33, -1.9], face: 180 }, [{ t: 13.55, pose: ['sit', { headTurn: -24 }] }, { t: 13.95, pose: ['sit', { headNod: -8 }], expr: 'surprised' }]) },
    }),
    cut({ id: 'dead', set: 'flat', start: 14.58,
      camera: [{ t: 14.55, pos: [-3.5, 1.35, -6.9], look: [0.05, 1.5, -2.3], fov: 56, push: 0.05, arc: 2 }],
      update: P.camFx({ punch: [[T.bro, 0.05, 0.16], [T.dead, 0.09, 0.2]] }),
      actors: { milo: actor(14.5, { pose: ['sit', { headNod: 6 }], expr: 'surprised', at: [0.1, -0.33, -1.6], face: 206 }, [{ t: T.trendB, expr: 'worried', pose: ['sit', { headNod: 8, headTilt: 6 }] }, { t: T.dead, pose: ['sit', { lean: 12, headNod: 12, armL: [10, 10, 6, 20], armR: [10, 10, 6, 20] }], expr: 'sad' }]) },
    }),
    // ---- E. THE MATH
    cut({ id: 'chart', set: 'flat', start: 16.6,
      camera: [{ t: 16.55, pos: [CX - 1.6, 1.7, 8.9], look: [CX, 2.85, 0.9], fov: 58, push: 0.05, arc: 4 }],
      update: P.camFx({ punch: [[T.thirty + 0.25, 0.05, 0.18]] }),
      actors: { milo: actor(16.5, { pose: ['think', {}], expr: 'suspicious', at: [CX - 0.75, 0.03, 2.3], face: 6 }, [{ t: 17.3, pose: ['mirror', ['pointUp', { headTilt: 6 }]], expr: 'surprised' }, { t: T.hours, pose: 'shock', expr: 'worried' }]) },
    }),
    cut({ id: 'threeDays', set: 'flat', start: 18.76,
      camera: [{ t: 18.7, pos: [LX + 1.6, 1.5, -4.0], look: [LX, 2.15, 3.6], fov: 58, push: 0.07, arc: 6 }],
      update: P.camFx({ punch: [[T.three3, 0.07, 0.18]], hits: [T.three3], hitAmp: 0.06 }),
      actors: { milo: actor(18.6, { pose: ['sit', { headNod: 8 }], expr: 'worried', at: [LX, 0.03, 3.6], face: 180 }, [...P.loop({ t0: 18.76, t1: 19.62, poses: [['sit', { armL: [16, 50, 0, 88], armR: [16, 40, 0, 74], headNod: 10 }], ['sit', { armL: [16, 40, 0, 74], armR: [16, 50, 0, 88], headNod: 7 }]], every: 3 }), { t: T.three3, pose: ['sit', { lean: 14, headTilt: 12, headNod: 10 }], expr: 'dead' }]) },
    }),
    cut({ id: 'math', set: 'flat', start: 20.5,
      camera: [{ t: 20.45, pos: [CX + 1.4, 1.8, 8.6], look: [CX, 2.85, 0.9], fov: 58, push: 0.05, arc: -4 }],
      update: P.camFx({ hits: [T.never + 0.08], hitAmp: 0.15, punch: [[T.worked, 0.05, 0.18]] }),
      actors: { milo: actor(20.4, { pose: ['shrug', { headTilt: 6 }], expr: 'worried', at: [CX + 0.7, 0.03, 2.3], face: -6 }, [{ t: T.never + 0.06, pose: 'facepalm', expr: 'closed' }, { t: 21.7, pose: ['facepalm', { headTilt: 8 }], expr: 'sad' }]) },
    }),
    // ---- F. THE NEXT SWELL
    cut({ id: 'swell', set: 'flat', start: 22.1,
      camera: [{ t: 22.05, pos: [0.9, 1.5, 8.2], look: [0, 3.1, -4], fov: 62, push: 0.06, arc: -4 }],
      update: P.camFx({ shake: (t) => 0.03 * seg(t, 22.8, 23.4), hits: [T.trendN], hitAmp: 0.08, punch: [[T.up, 0.06, 0.18]] }),
      actors: { milo: actor(22.0, { pose: ['stand', { headNod: -4 }], expr: 'sad', at: [0.35, 0.03, 3.3], face: 165 }, [{ t: T.trendN, pose: 'shock', expr: 'surprised' }, { t: 23.2, pose: 'cheer', face: 15, expr: 'excited' }]) },
    }),
    cut({ id: 'grab', set: 'flat', start: 23.7,
      camera: [{ t: 23.65, pos: [-1.0, 0.9, 6.0], look: [0, 1.75, 3.2], fov: 56, push: 0.14, arc: 6 }],
      update: P.camFx({ hits: [T.phone], hitAmp: 0.06, punch: [[T.phone, 0.1, 0.16]], dutch: -4 }),
      actors: { milo: actor(23.6, { pose: ['stand', { headNod: 6 }], expr: 'angry', at: [0, 0.03, 3.2], face: -6 }, [{ t: T.phone - 0.1, pose: 'stretch' }, { t: T.phone, pose: ['holdUp', { headTilt: 6 }], expr: 'excited' }]) },
    }),
    cut({ id: 'say', set: 'flat', start: 24.52,
      camera: [{ t: 24.5, pos: [0.8, 1.5, 7.3], look: [0.05, 1.95, 3.2], fov: 56, push: 0.07, arc: -4 }],
      update: P.camFx({ punch: [[T.take, 0.07, 0.18]] }),
      actors: { milo: { ...actor(24.4, { pose: ['holdUp', { headTilt: 6 }], expr: 'excited', at: [0, 0.03, 3.2], face: 4 }, P.loop({ t0: 24.6, t1: 25.6, poses: [['holdUp', { headTilt: 6, armL: [70, 10, 120, 10] }], ['holdUp', { headTilt: -5, armL: [40, 30, 90, 50] }]], every: 7, expr: 'excited' })), talk: [[24.6, 25.5]] } },
    }),
    // ---- G. SHIFUCUT IN THE SAND
    cut({ id: 'bottle', set: 'sand', start: 25.5,
      camera: [{ t: 25.45, pos: [1.4, 2.4, 4.6], look: [-0.1, 3.15, -4], fov: 56, push: 0.07, arc: -5 }],
      update: P.camFx({ hits: [T.shifu + 0.18], hitAmp: 0.05, punch: [[T.shifu, 0.05, 0.2]] }),
    }),
    cut({ id: 'fillers', set: 'sand', start: APP.ed,
      camera: [{ t: APP.ed - 0.05, pos: [0.95, 2.6, 2.6], look: [0, 2.62, -4], fov: 52, push: 0.03, arc: -1.5 }],
      update: P.camFx({ punch: [[T.fillers, 0.03, 0.16]], hits: [T.cut], hitAmp: 0.05 }),
    }),
    cut({ id: 'hookFly', set: 'sand', start: 28.42,
      camera: [{ t: 28.4, pos: [-0.95, 2.65, 2.5], look: [0, 2.62, -4], fov: 52, push: 0.035, arc: 2 }],
      update: P.camFx({ punch: [[T.hook, 0.05, 0.2]], hits: [T.hook], hitAmp: 0.04 }),
    }),
    cut({ id: 'captions', set: 'sand', start: APP.cap,
      camera: [{ t: APP.cap - 0.05, pos: [0.6, 2.65, 2.6], look: [0, 2.62, -4], fov: 52, push: 0.05, arc: -2 }],
      update: P.camFx({ punch: [[T.captions, 0.03, 0.16], [T.appear, 0.04, 0.18]] }),
    }),
    // ---- H. HE CATCHES IT
    cut({ id: 'posted', set: 'sunset', start: 31.52,
      camera: [{ t: 31.45, pos: [3.4, 1.1, 11.4], look: [0, 2.95, 3.8], fov: 57, push: 0.1, arc: -9 }],
      update: P.chain((ctx) => put(ctx, 'milo', ridePos(WAT.sunset, 'milo', ctx.t)), P.camFx({ shake: 0.04, dutch: 5, punch: [[T.hot, 0.08, 0.2]] })),
      actors: { milo: actor(31.4, { pose: SPH, expr: 'excited', face: 20 }, surf(31.5, 33.9, SPH, { ...SPH, tilt: -5 })) },
    }),
    cut({ id: 'barrel', set: 'sunset', start: 33.76,
      camera: [{ t: 33.7, pos: [7.4, 2.35, 4.7], look: [0, 2.75, 4.35], fov: 62, push: 0.1, arc: 0.6 }],
      update: P.chain((ctx) => put(ctx, 'milo', ridePos(WAT.sunset, 'milo', ctx.t)), P.camFx({ shake: 0.035, dutch: (t) => Math.sin(t * 1.5) * 4, punch: [[T.dont, 0.05, 0.16], [T.neither, 0.08, 0.18]] })),
      actors: { milo: actor(33.6, { pose: S1, expr: 'excited', face: 84 }, [...surf(33.7, 34.9, S1, S2), { t: T.neither, pose: { ...S1, armR: [18, 78, 18, 82] }, expr: 'smug' }, { t: 35.7, pose: { ...S2, armL: [118, 0, 150, 0], armR: [118, 0, 150, 0] }, expr: 'excited' }]) },
    }),
    // ---- I. CTA
    cut({ id: 'more', set: 'end', start: 36.08,
      camera: [{ t: 36.0, pos: [-1.9, 1.3, 9.6], look: [0, 2.75, 1.6], fov: 58, push: 0.07, arc: 6 }],
      update: P.camFx({ punch: [[T.more, 0.05, 0.18]] }),
      actors: { milo: actor(35.9, { pose: ['holdUp', { headTilt: 6 }], expr: 'happy', at: [0, 0.03, 2.3], face: -6 }, P.loop({ t0: 36.1, t1: 37.3, poses: [['holdUp', { headTilt: 6 }], ['holdUp', { headTilt: -6 }]], every: 9, expr: 'happy' })), nia: actor(35.9, { pose: 'wave1', expr: 'happy', at: [-1.2, 0.03, 2.0], face: 10 }, P.loop({ t0: 36.1, t1: 37.3, poses: ['wave1', 'wave2'], every: 6 })), s2: actor(35.9, { pose: 'hips', expr: 'smug', at: [1.2, 0.03, 2.0], face: -10 }) },
    }),
    cut({ id: 'key', set: 'end', start: 37.2,
      camera: [{ t: 37.15, pos: [0.7, 1.7, 11.2], look: [0, 3.35, 0.9], fov: 58, push: 0.05, arc: -3 }],
      update: P.camFx({ punch: [[T.key, 0.05, 0.2]], hits: [T.key], hitAmp: 0.05 }),
      actors: { milo: actor(37.1, { pose: ['pointUp', { headTilt: 6 }], expr: 'happy', at: [0, 0.03, 2.3] }, [{ t: T.key, pose: 'cheer', expr: 'excited' }]), nia: actor(37.1, { pose: ['mirror', 'pointUp'], expr: 'happy', at: [-1.2, 0.03, 2.0], face: 8 }, [{ t: T.key, pose: 'cheer', expr: 'excited' }]), s2: actor(37.1, { pose: 'pointUp', expr: 'happy', at: [1.2, 0.03, 2.0], face: -8 }, [{ t: T.key, pose: 'cheer', expr: 'excited' }]) },
    }),
  ],

  fx: [
    fx.flash({ t: T.cut, frames: 3, strength: 0.16, bloom: 0.25, color: '#fff0e0' }),
    fx.flash({ t: T.posted, frames: 3, strength: 0.18, bloom: 0.25, color: '#ffe6c8' }),
  ],

  audio: {
    vo: 'audio/vo.mp3', tail: 0.3,
    music: { file: 'audio/music.mp3', underDb: 21, sections: [{ t: 11.5, gainDb: -4 }, { t: 22.4, gainDb: 0 }, { t: T.key - 0.1, gainDb: 2 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -17 }, { t: T.question - 0.08, file: 'audio/pop.wav', peakDb: -18 }, { t: 2.5, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.comment, file: 'audio/click.wav', peakDb: -19 }, { t: T.your, file: 'audio/click.wav', peakDb: -21 }, { t: T.city, file: 'audio/click.wav', peakDb: -17 },
      { t: 3.5, file: 'audio/bubble.wav', peakDb: -21 }, { t: 4.1, file: 'audio/whoosh.wav', peakDb: -17 }, { t: 4.7, file: 'audio/bubble.wav', peakDb: -19 }, { t: T.thousands, file: 'audio/bubble.wav', peakDb: -18 }, { t: T.comments, file: 'audio/boom.wav', peakDb: -15 },
      { t: 6.2, file: 'audio/swoosh.wav', peakDb: -19 }, { t: 6.6, file: 'audio/pop.wav', peakDb: -22 }, { t: 6.9, file: 'audio/pop.wav', peakDb: -22 }, { t: 7.36, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: 8.93, file: 'audio/whoosh.wav', peakDb: -16 }, { t: T.day1, file: 'audio/pop.wav', peakDb: -18 }, { t: T.got, file: 'audio/ding.wav', peakDb: -18 }, { t: T.views, file: 'audio/sparkle.wav', peakDb: -17 },
      { t: 11.5, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.day3, file: 'audio/pop.wav', peakDb: -19 }, { t: 13.02, file: 'audio/thud.wav', peakDb: -18 }, { t: T.one3, file: 'audio/bubble.wav', peakDb: -18 }, { t: T.bro - 0.05, file: 'audio/pop.wav', peakDb: -19 }, { t: T.dead + 0.05, file: 'audio/fail.wav', peakDb: -15 },
      { t: 16.6, file: 'audio/swoosh.wav', peakDb: -22 }, { t: T.thirty + 0.2, file: 'audio/bell.wav', peakDb: -18 }, { t: 18.86, file: 'audio/click.wav', peakDb: -19 }, { t: 19.34, file: 'audio/click.wav', peakDb: -18 }, { t: T.three3, file: 'audio/thud.wav', peakDb: -15 }, { t: 20.5, file: 'audio/swoosh.wav', peakDb: -21 }, { t: T.never + 0.08, file: 'audio/punch.wav', peakDb: -13 },
      { t: 22.1, file: 'audio/whoosh.wav', peakDb: -20 }, { t: T.trendN, file: 'audio/boom.wav', peakDb: -16 }, { t: T.trendN + 0.05, file: 'audio/sparkle.wav', peakDb: -20 }, { t: T.phone, file: 'audio/punch.wav', peakDb: -18 }, { t: 24.6, file: 'audio/shutter.wav', peakDb: -19 }, { t: T.say, file: 'audio/pop.wav', peakDb: -21 },
      { t: 25.5, file: 'audio/swoosh.wav', peakDb: -19 }, { t: T.shifu + 0.16, file: 'audio/poof.wav', peakDb: -17 }, { t: T.cut, file: 'audio/snip.wav', peakDb: -12 }, { t: T.cut + 0.16, file: 'audio/snip.wav', peakDb: -16 }, { t: T.becomes, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.hook, file: 'audio/hit.wav', peakDb: -16 }, { t: T.captions, file: 'audio/pop.wav', peakDb: -20 }, { t: 30.7, file: 'audio/pop.wav', peakDb: -21 }, { t: 30.95, file: 'audio/pop.wav', peakDb: -21 },
      { t: 31.52, file: 'audio/whoosh.wav', peakDb: -16 }, { t: T.posted + 0.04, file: 'audio/ding.wav', peakDb: -16 }, { t: T.hot, file: 'audio/sparkle.wav', peakDb: -17 }, { t: 33.76, file: 'audio/whoosh.wav', peakDb: -18 }, { t: T.dont, file: 'audio/pop.wav', peakDb: -20 },
      { t: 36.08, file: 'audio/swoosh.wav', peakDb: -21 }, { t: T.comment2, file: 'audio/pop.wav', peakDb: -18 }, { t: T.key, file: 'audio/hit.wav', peakDb: -13 }, { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
