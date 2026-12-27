// razai-reel: "Itni thand mein kaun shoot kare?" (keyword RAZAI).
// Cosy comedy in a freezing, foggy winter bedroom: Bunty is rolled up in a huge block-print razai like a burrito,
// frozen hands, red nose, chattering teeth. He never leaves the razai: phone on the pillow, only the face out,
// ShifuCut inside the razai tent, reel posted while the chai still steams.
// On-screen text: Roman Hinglish only. Rules: videos/_pro/QUALITY.md, BRIEF_APP.md, BRIEF_YEAREND.md.
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, popOut, seg, E, setS, bob, txt, rr, fit, toon, clamp01, lerp, win } = P;

// signs stay a touch below pure white so bloom never eats the letters
const dim = (q) => { q.material.color.multiplyScalar(0.9); return q; };
const sign = (...a) => dim(P.sign(...a)), pill = (...a) => dim(P.pill(...a));

// ---------------------------------------------------------------- word times (words.json)
const T = {
  thand: 0.48, kaun: 0.92, shoot: 1.2, haath: 2.08, jam: 2.44, naak: 3.36, laal: 3.76, razai1: 4.72, chhodne: 5.08, mann: 5.56, nahi: 5.84,
  mat: 6.72, chhodo: 6.96, andar: 8.24, reel: 8.8, banao: 9.0, phone: 9.7, takiye: 10.12, tikao: 10.52, sirf: 11.12, chehra: 11.44, bahar: 11.76, nikalo: 12.0,
  bolo: 12.8, hua1: 13.52, hua2: 14.0, socha1: 14.56, atak: 15.81, daant: 16.64, kit: 16.92, chalega: 17.76, woh: 18.69, clip: 19.04, shifu: 19.4, daalo: 20.0,
  pause: 21.24, katenge: 21.52, umm: 22.24, aah: 22.96, gayab: 23.36, sabse: 24.08, line: 24.92, aage: 25.6, captions: 26.16, khud: 26.66,
  chai: 27.56, thandi: 27.84, post: 29.12, hogi: 29.72, bahaana: 30.88, nahi2: 31.24, content: 31.84, apne: 33.12, dost: 34.04, tag: 34.44, comment: 35.4, key: 36.08,
};
const APP = { ed: 20.7, cap: 26.1 };

const MAROON = '#b5243c', MUSTARD = '#f2b233', CREAM = '#fff1d8', INDIGO = '#3a4aa8', ICE = '#bfe6ff', INKC = '#24141c', MINT = '#2fbf8a', FROST = '#e8f6ff';

// ---------------------------------------------------------------- poses: sitting cross-legged inside the razai
const LEGS = { legL: [70, 60, -80, 20], legR: [70, 60, -80, 20], ground: false, dy: -1.43 };
const IN = { armL: [5, 10, -10, 20], armR: [5, 10, -10, 20] };
const POSE = {
  wrap: { ...LEGS, ...IN },
  wrapHands: { ...LEGS, armL: [22, 76, 12, 92], armR: [22, 76, 12, 92] },
  wrapSip: { ...LEGS, armL: IN.armL, armR: [30, 66, -152, 14], headNod: -6 },
  wrapPoint: { ...LEGS, armL: IN.armL, armR: [60, 50, 160, 14], headTilt: 5 },
  wrapOut: { ...LEGS, armL: [72, 24, 120, 14], armR: [72, 24, 120, 14] },
};
// custom poses are plain objects, 'brr' = worried face with chattering teeth: resolved into engine keys here
const EXPR = { brr: ['sad', 'teeth'], brr2: ['worried', 'teeth'] };
const fixPose = (p) => (typeof p === 'string' ? POSE[p] ?? p : Array.isArray(p) ? (POSE[p[0]] ? { ...POSE[p[0]], ...(p[1] ?? {}) } : p) : p);
const fixKey = (k) => ({ ...k, ...(k.pose ? { pose: fixPose(k.pose) } : {}), ...(k.expr ? { expr: (EXPR[k.expr] ?? [k.expr])[0], mouth: (EXPR[k.expr] ?? [])[1] ?? null } : {}) });
const fixShot = (s) => ({ ...s, ...(s.actors ? { actors: Object.fromEntries(Object.entries(s.actors).map(([n, a]) => [n, { ...a, track: a.track.map(fixKey) }])) } : {}) });

// ---------------------------------------------------------------- 2D
function flower(g, x, y, r, petal, core) {
  g.fillStyle = petal; for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; g.beginPath(); g.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.42, r * 0.28, a, 0, 7); g.fill(); }
  g.fillStyle = core; g.beginPath(); g.arc(x, y, r * 0.3, 0, 7); g.fill();
}
function quiltTile(base, dark, petal, core, leaf) {
  return (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    g.strokeStyle = dark; g.lineWidth = 9; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w / 2, 0); g.lineTo(w, h / 2); g.lineTo(w / 2, h); g.closePath(); g.stroke();
    for (const [x, y] of [[w / 2, h / 2], [0, 0], [w, 0], [0, h], [w, h]]) {
      g.fillStyle = leaf; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(x + s * w * 0.2, y, w * 0.07, h * 0.028, s * 0.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(x, y + s * h * 0.2, w * 0.028, h * 0.07, 0.4, 0, 7); g.fill(); }
      flower(g, x, y, w * 0.13, petal, core);
    }
  };
}
const QUILTS = {
  red: { tile: quiltTile(MAROON, '#8a1730', MUSTARD, CREAM, '#e8776a'), trim: MUSTARD, lining: '#f0cf98' },
  blue: { tile: quiltTile(INDIGO, '#283584', '#ff9a5a', CREAM, '#7f93ec'), trim: '#ff9a5a', lining: '#cfd8ff' },
};
/** the razai creator in the phone preview / camera screen */
function razaiPreview(g, x, y, w, h, t = 0) {
  g.save(); rr(g, x, y, w, h, 6); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#7fb0ba'); gr.addColorStop(1, '#4f7f92'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = '#d8eef8'; g.fillRect(x + w * 0.58, y + h * 0.06, w * 0.3, h * 0.2); g.fillStyle = '#6a4030'; g.fillRect(x + w * 0.72, y + h * 0.06, w * 0.02, h * 0.2);
  const cx = x + w / 2, cy = y + h * 0.46 + Math.sin(t * 2.4) * h * 0.005;
  g.fillStyle = MAROON; g.beginPath(); g.ellipse(cx, y + h * 1.0, w * 0.56, h * 0.42, 0, 0, 7); g.fill();
  g.beginPath(); g.ellipse(cx, cy, w * 0.33, h * 0.225, 0, 0, 7); g.fill();
  for (let i = 0; i < 7; i++) flower(g, cx + (i - 3) * w * 0.15, y + h * (0.8 + (i % 2) * 0.1), w * 0.055, MUSTARD, CREAM);
  g.strokeStyle = MUSTARD; g.lineWidth = w * 0.045; g.beginPath(); g.ellipse(cx, cy + h * 0.01, w * 0.235, h * 0.165, 0, 0, 7); g.stroke();
  g.fillStyle = '#fbfaf5'; g.beginPath(); g.ellipse(cx, cy + h * 0.01, w * 0.215, h * 0.15, 0, 0, 7); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * w * 0.075, cy - h * 0.02, w * 0.02, h * 0.018, 0, 0, 7); g.fill(); }
  g.fillStyle = '#ff4a55'; g.beginPath(); g.arc(cx, cy + h * 0.018, w * 0.034, 0, 7); g.fill();
  const mo = 0.35 + 0.65 * Math.abs(Math.sin(t * 9)); g.fillStyle = '#7a2030'; g.beginPath(); g.ellipse(cx, cy + h * 0.075, w * 0.05, h * 0.02 * mo + h * 0.004, 0, 0, 7); g.fill();
  g.restore();
}
function bubble(w, h, lines, { at, bg = '#ffffff', fg = INKC, rim = INKC, tail = -1, order = 7, rot } = {}) {
  return sign(w, h, (g, W, H) => {
    const bh = H * 0.8; g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = rim; g.fillStyle = bg;
    const tx = W / 2 + tail * W * 0.2; g.beginPath(); g.moveTo(tx - 34, bh - 20); g.lineTo(tx + tail * 26, H - 10); g.lineTo(tx + 34, bh - 20); g.closePath(); g.stroke(); g.fill();
    rr(g, 10, 10, W - 20, bh - 16, 46); g.stroke(); g.fill(); g.beginPath(); g.fillRect(tx - 24, bh - 34, 48, 24);
    lines.forEach((l, i) => txt(g, l, W / 2, bh * (i + 0.5 + 0.02) / lines.length + 4 - (lines.length > 1 ? (i - 0.5) * 12 : 0), fit(g, l, bh * 0.62 / lines.length ** 0.75, W * 0.84), fg));
  }, { px: 640, at, rot, order });
}
const iceWord = (w, h, s, o = {}) => sign(w, h, (g, W, H) => {
  const fs = fit(g, s, H * 0.72, W * 0.92); g.font = `900 ${fs}px ${P.FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = '#1f4f86'; g.lineWidth = fs * 0.2; g.strokeText(s, W / 2, H * 0.46);
  const gr = g.createLinearGradient(0, H * 0.15, 0, H * 0.8); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, '#c2e8ff'); gr.addColorStop(1, '#6cbcf2'); g.fillStyle = gr; g.fillText(s, W / 2, H * 0.46);
  // icicles
  g.fillStyle = '#d8f1ff'; g.strokeStyle = '#1f4f86'; g.lineWidth = 7; const r = mulberry32(5); const tw = g.measureText(s).width;
  for (let i = 0; i < s.length * 2; i++) { const x = W / 2 - tw / 2 + tw * (i + 0.5) / (s.length * 2), l = H * (0.08 + r() * 0.16), y0 = H * 0.46 + fs * 0.36; g.beginPath(); g.moveTo(x - fs * 0.05, y0); g.lineTo(x, y0 + l); g.lineTo(x + fs * 0.05, y0); g.closePath(); g.stroke(); g.fill(); }
}, { px: 360, order: 6, ...o });

// ---------------------------------------------------------------- soft white puffs (breath, steam, fog): normal blending, no glow
let _soft = null;
const softTex = () => (_soft ??= world.drawnTexture(128, 128, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.42)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }));
function puffs({ n = 6, period = 0.9, from, vel = [0, 0.1, 0.5], s0 = 0.08, s1 = 0.34, op = 0.55, color = '#f2faff', wob = 0.04, on = () => true, seed = 2 }) {
  const g = new THREE.Group(); const r = mulberry32(seed); const L = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color, transparent: true, depthWrite: false, opacity: 0, fog: false })); m.renderOrder = 6; g.add(m); L.push({ m, o: i / n, a: r() * 6.28, k: 0.7 + r() * 0.6 }); }
  return { object: g, update: (t) => { g.visible = on(t); const o = typeof from === 'function' ? from(t) : from; L.forEach(({ m, o: off, a, k }) => { const u = (t / (period * n) * n / n + off) % 1; m.position.set(o[0] + vel[0] * u + Math.sin(a + t * 2 + u * 4) * wob * u * 2, o[1] + vel[1] * u, o[2] + vel[2] * u * k); m.scale.setScalar(lerp(s0, s1, u)); m.material.opacity = op * Math.min(1, u * 8) * (1 - u) ** 1.3; }); } };
}
function fogBank({ count = 14, center, size, scale = 1.8, op = 0.16, color = '#dff0fa', seed = 7, k = () => 1 }) {
  const g = new THREE.Group(), r = mulberry32(seed), L = [];
  for (let i = 0; i < count; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: softTex(), color, transparent: true, depthWrite: false, opacity: op, fog: false })); m.renderOrder = 1; m.scale.setScalar(scale * (0.7 + r() * 0.7)); g.add(m); L.push({ m, x: (r() - 0.5) * size[0], y: (r() - 0.5) * size[1], z: (r() - 0.5) * size[2], v: 0.06 + r() * 0.1, p: r() * 6.28 }); }
  return { object: g, update: (t) => L.forEach(({ m, x, y, z, v, p }) => { m.position.set(center[0] + ((x + t * v + size[0] * 1.5) % size[0]) - size[0] / 2, center[1] + y + Math.sin(t * 0.5 + p) * 0.06, center[2] + z); m.material.opacity = op * k(t); }) };
}

// ---------------------------------------------------------------- the razai (body + hood + closed lump), worn by a character
const PROF = [[0, 0.68], [0.03, 0.665], [0.12, 0.6], [0.3, 0.505], [0.5, 0.42], [0.7, 0.36], [0.86, 0.315], [1, 0.25]];
const RH = 0.58;
const prof = (v) => { for (let i = 1; i < PROF.length; i++) if (v <= PROF[i][0]) { const [a, x] = PROF[i - 1], [b, y] = PROF[i]; const u = (v - a) / (b - a); return lerp(x, y, u * u * (3 - 2 * u) * 0.4 + u * 0.6); } return PROF[PROF.length - 1][1]; };
const razaiPt = (v, a, off = 0) => { const f = (1 - v) * (0.045 * Math.sin(a * 6 + v * 1.6) + 0.018 * Math.sin(a * 13 + 1)) + 0.008 * Math.sin(v * 22 + a * 2); const r = prof(v) + f + off; return [Math.sin(a) * r, v * RH, Math.cos(a) * r]; };
function buildRazai(kind) {
  const Q = QUILTS[kind]; const base = world.drawnTexture(512, 512, Q.tile, { repeat: [1, 1] });
  const NA = 96, NV = 26, pos = [], uv = [], idx = [];
  for (let j = 0; j <= NV; j++) for (let i = 0; i <= NA; i++) { const v = j / NV, a = (i / NA) * Math.PI * 2; pos.push(...razaiPt(v, a)); uv.push((i / NA) * 7, v * 1.55); }
  for (let j = 0; j < NV; j++) for (let i = 0; i < NA; i++) { const p = j * (NA + 1) + i; idx.push(p, p + 1, p + NA + 1, p + 1, p + NA + 2, p + NA + 1); }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
  const qm = toon('#ffffff', { map: base });
  const body = new THREE.Group(); const bm = new THREE.Mesh(geo, qm); bm.castShadow = true; bm.receiveShadow = true; body.add(bm); P.ink(body, 0.012);
  // front edge of the razai (thick trim running from the neck to the hem)
  const pts = []; for (let i = 0; i <= 20; i++) { const v = 1 - i / 20; pts.push(new THREE.Vector3(...razaiPt(v, -0.1 + (1 - v) * 0.75, 0.012))); }
  const edge = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.03, 10), toon(Q.trim)); edge.castShadow = true; body.add(edge);
  const hem = []; for (let i = 0; i < 80; i++) hem.push(new THREE.Vector3(...razaiPt(0.02, (i / 80) * Math.PI * 2, 0.012)));
  body.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hem, true), 160, 0.028, 8, true), toon(Q.trim)));
  // hood
  const hood = new THREE.Group(); const R = 0.345, th = 0.98;
  const sg = new THREE.SphereGeometry(R, 56, 30, 0, Math.PI * 2, th, Math.PI - th); sg.rotateX(Math.PI / 2);
  const htex = world.drawnTexture(512, 512, Q.tile, { repeat: [5, 1.7] });
  const outer = new THREE.Mesh(sg, toon('#ffffff', { map: htex })); outer.castShadow = true; hood.add(outer); P.ink(hood, 0.012);
  hood.add(new THREE.Mesh(sg.clone().scale(0.985, 0.985, 0.985), toon(Q.lining, { side: THREE.BackSide })));
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R * Math.sin(th) + 0.012, 0.036, 12, 48), toon(Q.trim)); rim.position.z = R * Math.cos(th); rim.castShadow = true; hood.add(rim); P.ink(rim, 0.01);
  hood.scale.set(1.04, 1.07, 1);
  // closed lump: nothing but razai
  const lump = new THREE.Group(); const lg = new THREE.SphereGeometry(0.385, 48, 30); const lm = new THREE.Mesh(lg, toon('#ffffff', { map: world.drawnTexture(512, 512, Q.tile, { repeat: [5, 2.4] }) })); lump.add(lm);
  const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.17, 14), toon(Q.trim)); tuft.position.y = 0.42; lump.add(tuft); P.ink(lump, 0.012); lump.visible = false;
  return { body, hood, lump };
}
function buildFaceBits() {
  const mk = (w, h, draw, x, y, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: world.drawnTexture(256, Math.round(256 * h / w), draw), transparent: true, depthWrite: false, toneMapped: false })); m.position.set(x, y, 0.012 + o * 0.004); m.renderOrder = 6 + o; m.userData.noOutline = true; return m; };
  const nose = mk(0.2, 0.2, (g, w, h) => { g.fillStyle = '#ff4350'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.4, 0, 7); g.fill(); g.lineWidth = 16; g.strokeStyle = INKC; g.stroke(); g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(w * 0.38, h * 0.36, w * 0.1, h * 0.07, -0.6, 0, 7); g.fill(); }, 0, -0.01, 1);
  const cheeks = mk(0.66, 0.16, (g, w, h) => { g.fillStyle = 'rgba(255,110,120,0.55)'; for (const x of [0.12, 0.88]) { g.beginPath(); g.ellipse(w * x, h / 2, w * 0.1, h * 0.42, 0, 0, 7); g.fill(); } }, 0, -0.03, 0);
  const icicle = mk(0.1, 0.24, (g, w, h) => { g.fillStyle = '#cdeeff'; g.strokeStyle = '#3f86bd'; g.lineWidth = 16; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.15, 12); g.lineTo(w * 0.85, 12); g.lineTo(w * 0.5, h - 20); g.closePath(); g.stroke(); g.fill(); }, 0, -0.17, 0);
  return { nose, cheeks, icicle };
}
const WEAR = {};
/** put the razai on a character (body follows the torso, hood follows the head, nose is part of the face decal). */
const dress = (who, kind, st = {}) => (ctx) => {
  const ch = ctx.cast[who]; if (!ch) return; const t = ctx.t;
  const W = (WEAR[who] ??= { ...buildRazai(kind), ...buildFaceBits(), holder: null });
  if (!W.holder) { W.holder = new THREE.Group(); W.holder.scale.setScalar(1 / ch.size); W.holder.position.y = -0.251; W.holder.add(W.body); }
  if (W.holder.parent !== ch.upper) ch.upper.add(W.holder);
  P.wear(ch, 'head', W.hood); P.wear(ch, 'head', W.lump);
  for (const k of ['cheeks', 'icicle', 'nose']) if (W[k].parent !== ch.face) ch.face.add(W[k]);
  const closed = st.closed ? st.closed(t) : false;
  W.hood.visible = !closed; W.lump.visible = closed;
  if (closed) { const s = 1 + Math.sin(t * 40) * 0.012; W.lump.scale.set(s, 2 - s, s); }
  if (!closed && st.openAt != null && t >= st.openAt) { const p = E.outBack(seg(t, st.openAt, st.openAt + 0.22), 3); W.hood.scale.set(1.04 * lerp(0.8, 1, p), 1.07 * lerp(1.25, 1, p), lerp(0.8, 1, p)); } else W.hood.scale.set(1.04, 1.07, 1);
  const n = st.nose ? st.nose(t) : 1; W.nose.scale.setScalar(n);
  W.icicle.visible = st.icicle ? st.icicle(t) : false;
};

// ---------------------------------------------------------------- SET: freezing bedroom
const BY = 0.55, B = [0, BY, -1.6], HY = 1.39;             // bed top, Bunty, head height
const PH = [-0.06, 0.93, -0.72];                            // phone on the pillow
const CH = [0.32, BY + 0.02, -0.86];                        // chai
const warmK = (t) => 0.25 + 0.75 * E.inOutSine(seg(t, T.andar - 0.2, T.reel));
function chaiGlass() {
  const g = new THREE.Group();
  const tea = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.037, 0.105, 20), toon('#b5692e')); tea.position.y = 0.06; g.add(tea);
  const top = new THREE.Mesh(new THREE.CircleGeometry(0.046, 20), toon('#d08a48')); top.rotation.x = -Math.PI / 2; top.position.y = 0.1135; g.add(top);
  const gl = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.043, 0.15, 20, 1, true), new THREE.MeshBasicMaterial({ color: '#eaf6ff', transparent: true, opacity: 0.32, side: THREE.DoubleSide, depthWrite: false })); gl.position.y = 0.076; gl.renderOrder = 3; g.add(gl);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.005, 8, 28), toon('#ffffff')); lip.rotation.x = Math.PI / 2; lip.position.y = 0.151; g.add(lip);
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.012, 20), toon('#dcecf5')); foot.position.y = 0.006; g.add(foot);
  return g;
}
const iceMat = (o = 0.5) => new THREE.MeshToonMaterial({ color: '#a9dcff', transparent: true, opacity: o, depthWrite: false });
function iceBox(w, h, d, o) {
  const g = new THREE.Group(); const geo = new THREE.BoxGeometry(w, h, d); const m = new THREE.Mesh(geo, iceMat(o)); m.renderOrder = 4; g.add(m);
  const e = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: '#ffffff' })); e.renderOrder = 5; g.add(e);
  for (const [x, y, l] of [[-0.25, 0.2, 0.35], [-0.1, 0.1, 0.22]]) { const s = world.quad({ size: [w * 0.05, h * l], at: [x * w, y * h, d / 2 + 0.004], rot: [0, 0, -0.5], material: new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9, depthWrite: false }) }); s.renderOrder = 6; g.add(s); }
  return g;
}
function bedroom() {
  const set = new Set3D({
    background: '#8fb4c4', fog: { color: '#a9cbd8', density: 0.05 },
    grade: { vignette: 0.26, vignetteColor: '#12283c', saturation: 1.08, contrast: 1.0 },
    bloom: { strength: 0.36, radius: 0.5, threshold: 1.0 }, charTint: '#f6faff',
  });
  const wallMap = world.paintedTexture({ base: '#6f9fae', count: 260, seed: 4, minW: 20, maxW: 60, len: 160 });
  set.add(world.room({ w: 5, h: 3.4, d: 6.4, wall: { map: wallMap, tile: 2.6 }, floor: { map: world.tileTexture({ base: '#a9c6d2', n: 3 }), tile: 1.8 }, ceiling: { color: '#7fa6b4' }, open: [] }));
  // foggy window above the headboard
  const WN = new THREE.Group(); WN.position.set(0, 2.42, -3.16); set.add(WN);
  WN.add(sign(1.7, 1.2, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5f8fb8'); gr.addColorStop(1, '#cfe6f0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(60,96,120,0.55)'; for (let i = 0; i < 6; i++) { const x = w * (0.08 + i * 0.17), r = h * (0.2 + (i % 3) * 0.05); g.fillRect(x - 5, h * 0.6, 10, h * 0.4); g.beginPath(); g.arc(x, h * 0.55, r, 0, 7); g.fill(); }
    const f = g.createLinearGradient(0, h * 0.35, 0, h); f.addColorStop(0, 'rgba(230,243,250,0)'); f.addColorStop(1, 'rgba(230,243,250,0.95)'); g.fillStyle = f; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.75)'; const r = mulberry32(3); for (const [cx, cy] of [[0, 0], [w, 0], [0, h], [w, h]]) for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = r() * h * 0.34; g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 6 + r() * 22, 0, 7); g.fill(); }
  }, { px: 300, at: [0, 0, 0.01] }));
  for (const [w, h, x, y] of [[1.86, 0.09, 0, 0.63], [1.86, 0.09, 0, -0.63], [0.09, 1.3, -0.88, 0], [0.09, 1.3, 0.88, 0], [0.06, 1.2, 0, 0]]) WN.add(world.box({ size: [w, h, 0.1], at: [x, y, 0.05], color: '#6a4030' }));
  WN.add(world.box({ size: [2.0, 0.06, 0.2], at: [0, -0.7, 0.08], color: '#8a5a44' }));
  // snow-white frost lumps on the sill
  for (let i = 0; i < 7; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.09 + (i % 3) * 0.03, 14, 10), toon(FROST)); s.scale.y = 0.5; s.position.set(-0.8 + i * 0.27, -0.655, 0.09); WN.add(s); }
  // bed
  const wood = '#8a5238';
  set.add(world.box({ size: [2.3, 0.3, 2.9], at: [0, 0.2, -1.62], color: wood }));
  set.add(world.box({ size: [2.2, 0.24, 2.8], at: [0, BY - 0.12, -1.62], color: '#f3efe6' }));
  const hb = world.box({ size: [2.4, 1.15, 0.12], at: [0, 0.82, -3.06], color: wood }); set.add(hb);
  for (const x of [-0.72, 0, 0.72]) set.add(world.box({ size: [0.6, 0.62, 0.05], at: [x, 0.98, -2.98], color: '#a5684a' }));
  for (const x of [-1.2, 1.2]) { const k = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), toon('#a5684a')); k.position.set(x, 1.44, -3.06); set.add(k); }
  const pillow = (w, h, d, at, rot, col, dots) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), toon('#ffffff', { map: world.drawnTexture(768, 768, (g, W, H) => { g.fillStyle = col; g.fillRect(0, 0, W, H); if (dots) { g.fillStyle = dots; for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) { g.beginPath(); g.arc(32 + i * 64, 48 + j * 96, 11, 0, 7); g.fill(); } } }) })); const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const v = [p.getX(i), p.getY(i), p.getZ(i)].map((c, k) => Math.sign(c) * Math.pow(Math.abs(c) * 2, k === 2 ? 1 : 0.55) / 2); p.setXYZ(i, ...v); } m.geometry.computeVertexNormals(); m.scale.set(w, h, d); m.position.set(...at); m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; const g = new THREE.Group(); g.add(m); P.ink(g, 0.01); set.add(g); return g; };
  pillow(0.9, 0.5, 0.3, [-0.62, 0.78, -2.72], [-0.35, 0, 0], '#ffffff', '#9fd0e0'); pillow(0.9, 0.5, 0.3, [0.62, 0.78, -2.72], [-0.35, 0, 0], '#ffffff', '#9fd0e0');
  // the pillow (takiya) that holds the phone
  const TK = pillow(0.78, 0.46, 0.26, [PH[0], 0.74, -0.5], [0.3, 0, 0], '#ffd9a0', '#e8853f');
  // chai + steel plate
  const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.12, 0.015, 32), toon('#cfd8de')); tray.position.set(CH[0], BY + 0.008, CH[2]); tray.receiveShadow = true; set.add(tray);
  const chai = chaiGlass(); chai.position.set(...CH); set.add(chai);
  set.add(puffs({ n: 7, period: 2.0, from: [CH[0], BY + 0.17, CH[2]], vel: [0.02, 0.42, 0], s0: 0.05, s1: 0.19, op: 0.75, color: '#ffffff', wob: 0.03, on: (t) => chai.visible, seed: 6 }));
  // red heater (two rods) by the bed, only for a hint of warmth
  const HT = new THREE.Group(); HT.position.set(1.75, 0, -1.9); HT.rotation.y = -0.6; set.add(HT);
  HT.add(world.box({ size: [0.6, 0.5, 0.12], at: [0, 0.33, 0], color: '#d8dde2' })); HT.add(world.box({ size: [0.5, 0.36, 0.02], at: [0, 0.33, 0.065], color: '#5a5f68' }));
  for (const y of [0.24, 0.42]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.44, 12), P.neon('#ff6a3a', 1.1)); r.rotation.z = Math.PI / 2; r.position.set(0, y, 0.1); HT.add(r); }
  // bedside lamp (left)
  const LM = new THREE.Group(); LM.position.set(-1.62, 0, -2.55); set.add(LM);
  LM.add(world.box({ size: [0.55, 0.6, 0.5], at: [0, 0.3, 0], color: wood })); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.06, 0.3, 12), toon(MUSTARD)); st.position.y = 0.75; LM.add(st);
  const shadeM = world.glow({ color: '#ffc47a', intensity: 0.95 }); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.28, 24), shadeM); sh.position.y = 1.02; LM.add(sh);
  // front wall (seen over his shoulder): door + almirah
  set.add(world.box({ size: [1.0, 2.2, 0.08], at: [1.2, 1.1, 3.14], color: '#7a4a36' })); set.add(world.box({ size: [1.3, 2.1, 0.5], at: [-0.9, 1.05, 2.9], color: '#4f7f8e' })); set.add(world.box({ size: [0.03, 1.9, 0.02], at: [-0.9, 1.05, 2.64], color: '#35606e' }));
  for (let i = 0; i < 3; i++) set.add(world.box({ size: [1.0, 0.16, 0.42], at: [-0.9, 2.2 + i * 0.17, 2.9], color: [MAROON, '#e8a13a', '#3a7f8e'][i] }));

  // ---- the phone on the takiya
  const PG = new THREE.Group(); PG.position.set(...PH); PG.rotation.x = 0.3; set.add(PG);
  const body = world.box({ size: [0.3, 0.62, 0.03], at: [0, 0, 0], color: '#17131d' }); PG.add(body); P.ink(body, 0.008);
  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.016, 20), toon('#3a3548')); lens.rotation.x = Math.PI / 2; lens.position.set(0.08, 0.23, 0.02); PG.add(lens);
  const lens2 = lens.clone(); lens2.position.y = 0.15; PG.add(lens2);
  let cv, cx, ct; const recScreen = (() => {
    cv = document.createElement('canvas'); cv.width = 420; cv.height = 880; cx = cv.getContext('2d'); ct = new THREE.CanvasTexture(cv); ct.colorSpace = THREE.SRGBColorSpace; ct.anisotropy = 8;
    const q = world.quad({ size: [0.278, 0.585], at: [0, 0, -0.03], rot: [0, Math.PI, 0], material: world.flat({ map: ct, transparent: true }) }); q.renderOrder = 3; PG.add(q); return q;
  })();
  const drawRec = (t) => {
    const W = 420, H = 880; cx.clearRect(0, 0, W, H); cx.save(); rr(cx, 0, 0, W, H, 44); cx.clip(); razaiPreview(cx, 0, 0, W, H, t);
    cx.fillStyle = 'rgba(20,12,18,0.55)'; rr(cx, W * 0.2, 34, W * 0.6, 74, 37); cx.fill(); cx.fillStyle = '#ff3b4a'; cx.beginPath(); cx.arc(W * 0.3, 71, 17, 0, 7); cx.fill();
    txt(cx, `00:${String(Math.max(0, Math.floor((t - 12.6) * 4) + 1)).padStart(2, '0')}`, W * 0.56, 73, 44, '#ffffff', { weight: 800 });
    cx.lineWidth = 9; cx.strokeStyle = '#ffffff'; cx.beginPath(); cx.arc(W / 2, H - 90, 48, 0, 7); cx.stroke(); cx.fillStyle = '#ff3b4a'; rr(cx, W / 2 - 22, H - 112, 44, 44, 10); cx.fill(); cx.restore(); ct.needsUpdate = true;
  };
  const kph = A.appPhone({ w: 0.29, rot: [0, Math.PI, 0], opts: { name: 'Bunty', greeting: 'Good morning', clock: '7:40', title: 'Razai reel', preview: razaiPreview }, script: [
    { t: T.chai - 0.3, screen: 'export', dur: 2.6, opts: { doneText: 'Posted', length: 32 } },
  ] }); PG.add(kph.group);
  const phoneIce = iceBox(0.44, 0.74, 0.2, 0.5); PG.add(phoneIce);

  // ---- signs and gags
  const brr = iceWord(1.16, 0.54, 'BRRRR!', { at: [0, 2.08, -1.35] }); set.add(brr);
  const nahi = sign(0.66, 0.29, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, 40); g.fillStyle = MUSTARD; g.fill(); g.lineWidth = 12; g.strokeStyle = INKC; g.stroke(); txt(g, 'NAHI!', w / 2, h * 0.53, fit(g, 'NAHI!', h * 0.68, w * 0.84), INKC); }, { px: 576, at: [0, 1.96, -1.3], order: 7 }); set.add(nahi);
  const mat = pill(1.12, 0.3, 'MAT CHHODO!', { at: [0, 2.05, -1.3], bg: MAROON, fg: '#ffffff', rim: MUSTARD, order: 7 }); set.add(mat);
  const studio = new THREE.Group(); studio.position.set(0, 2.32, -1.75); set.add(studio);
  studio.add(sign(1.62, 0.72, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, 40); g.fillStyle = '#3a1626'; g.fill(); g.lineWidth = 14; g.strokeStyle = MUSTARD; g.stroke(); txt(g, 'RAZAI', w / 2, h * 0.34, fit(g, 'RAZAI', h * 0.4, w * 0.8), '#ffd98a'); txt(g, 'STUDIO', w / 2, h * 0.7, fit(g, 'STUDIO', h * 0.32, w * 0.8), '#ffffff'); }, { px: 360, order: 6 }));
  const bulbs = []; for (let i = 0; i < 18; i++) { const u = i / 18, per = 2 * (1.62 + 0.72), d = u * per; let x, y; if (d < 1.62) { x = -0.81 + d; y = 0.36; } else if (d < 2.34) { x = 0.81; y = 0.36 - (d - 1.62); } else if (d < 3.96) { x = 0.81 - (d - 2.34); y = -0.36; } else { x = -0.81; y = -0.36 + (d - 3.96); } const b = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 10), P.neon('#ffd27a', 1.1)); b.position.set(x * 1.03, y * 1.06, 0.03); studio.add(b); bulbs.push(b); }
  const vf = sign(1.2, 1.2, (g, w, h) => { g.strokeStyle = '#ffffff'; g.lineWidth = 16; g.lineCap = 'round'; const L = 70, m = 20; for (const [x, y, a, b] of [[m, m, 1, 1], [w - m, m, -1, 1], [m, h - m, 1, -1], [w - m, h - m, -1, -1]]) { g.beginPath(); g.moveTo(x + a * L, y); g.lineTo(x, y); g.lineTo(x, y + b * L); g.stroke(); } g.fillStyle = '#ff3b4a'; g.beginPath(); g.arc(w - 190, 74, 20, 0, 7); g.fill(); txt(g, 'REC', w - 105, 76, 48, '#ffffff', { stroke: 'rgba(0,0,0,0.6)', sw: 10 }); }, { px: 340, at: [0, 1.27, -0.98], order: 7 }); set.add(vf);
  const cheh = pill(0.72, 0.19, 'SIRF CHEHRA', { at: [0, 1.99, -1.3], bg: MUSTARD, fg: INKC, rim: '#ffffff', order: 7 }); set.add(cheh);
  const b1 = bubble(0.66, 0.3, ['AAJ KYA HUA'], { at: [-0.02, 1.98, -1.25], tail: 1 }), b2 = bubble(0.66, 0.3, ['KYA SOCHA'], { at: [0.05, 1.98, -1.25], tail: -1, bg: '#ffe7a8' }); set.add(b1); set.add(b2);
  const umm = bubble(0.38, 0.24, ['umm...'], { at: [0.1, 1.9, -1.25], tail: -1 }); set.add(umm);
  const spin = sign(0.2, 0.2, (g, w, h) => { for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; g.fillStyle = `rgba(255,255,255,${0.2 + 0.08 * i})`; g.strokeStyle = 'rgba(36,20,28,0.5)'; g.lineWidth = 4; g.beginPath(); g.arc(w / 2 + Math.cos(a) * w * 0.36, h / 2 + Math.sin(a) * h * 0.36, w * 0.075, 0, 7); g.fill(); g.stroke(); } }, { px: 900, at: [-0.2, 1.9, -1.25], order: 7 }); set.add(spin);
  // wind-up chattering teeth toy
  const TT = new THREE.Group(); TT.position.set(0.0, BY, -0.98); set.add(TT);
  const jaw = (s) => { const g = new THREE.Group(); const gum = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.042, 12, 28, Math.PI), toon('#ff6f86')); gum.rotation.x = Math.PI / 2 * -1; gum.rotation.z = 0; const gg = new THREE.Group(); gg.add(gum); gg.rotation.y = Math.PI; g.add(gg); for (let i = 0; i < 8; i++) { const a = Math.PI * (i + 0.5) / 8; const k = world.box({ size: [0.044, 0.06, 0.03], at: [Math.cos(a) * 0.13, -s * 0.045, Math.sin(a) * 0.13], color: '#ffffff' }); k.rotation.y = Math.PI / 2 - a; g.add(k); } P.ink(g, 0.007); return g; };
  const jU = jaw(1), jL = jaw(-1); jL.position.y = 0.05; TT.add(jU); TT.add(jL); const jh = new THREE.Group(); TT.add(jh); jh.add(jU); jU.position.y = 0.13;
  const key = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 8, 18), toon(MUSTARD)); key.position.set(0.2, 0.09, 0); TT.add(key); for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.SphereGeometry(0.04, 12, 10), toon(MUSTARD)); f.scale.set(1, 0.5, 1.5); f.position.set(s * 0.08, 0.015, 0.05); TT.add(f); }
  const chalega = sign(0.86, 0.32, (g, w, h) => { rr(g, 10, 10, w - 20, h - 20, 50); g.fillStyle = MINT; g.fill(); g.lineWidth = 14; g.strokeStyle = '#ffffff'; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 26; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.08, h * 0.52); g.lineTo(w * 0.13, h * 0.68); g.lineTo(w * 0.22, h * 0.34); g.stroke(); txt(g, 'CHALEGA!', w * 0.6, h * 0.53, fit(g, 'CHALEGA!', h * 0.56, w * 0.64), '#ffffff'); }, { px: 628, at: [0, 2.0, -1.3], rot: [0, 0, 0.05], order: 7 }); set.add(chalega);
  // BAHAANA ice slab -> CONTENT board
  const slab = new THREE.Group(); set.add(slab); slab.add(iceBox(1.16, 0.4, 0.2, 0.72)); const slT = iceWord(1.08, 0.4, 'BAHAANA', { at: [0, -0.01, 0.13], order: 8 }); slab.add(slT);
  const shards = []; { const r = mulberry32(12); for (let i = 0; i < 16; i++) { const m = new THREE.Mesh(new THREE.TetrahedronGeometry(0.06 + r() * 0.09), new THREE.MeshToonMaterial({ color: '#c9ecff' })); set.add(m); shards.push({ m, x: (r() - 0.5) * 1.4, y: (r() - 0.5) * 0.4, vx: (r() - 0.5) * 3, vy: 0.6 + r() * 2, vz: r() * 1.4, w: r() * 9 }); } }
  const content = sign(1.0, 0.37, (g, w, h) => { rr(g, 10, 10, w - 20, h - 20, 50); const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#ffd25a'); gr.addColorStop(1, '#f29a2e'); g.fillStyle = gr; g.fill(); g.lineWidth = 16; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, 'CONTENT', w / 2, h * 0.53, fit(g, 'CONTENT', h * 0.62, w * 0.84), INKC); }, { px: 583, at: [0, 2.12, -1.3], order: 7 }); set.add(content);
  const tagP = sign(1.3, 0.32, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h / 2 - 10); g.fillStyle = '#ffffff'; g.fill(); g.lineWidth = 12; g.strokeStyle = INDIGO; g.stroke(); txt(g, '@razai_wala_dost', w / 2, h * 0.52, fit(g, '@razai_wala_dost', h * 0.5, w * 0.86), INDIGO); }, { px: 475, at: [0.0, 2.1, -1.3], order: 7 }); set.add(tagP);
  // end card
  const EC = new THREE.Group(); EC.position.set(0, 2.36, -1.45); set.add(EC);
  const cPill = pill(1.05, 0.28, 'COMMENT', { at: [0, 0.46, 0.02], bg: INKC, fg: '#ffffff', rim: '#ffffff', order: 8 }); EC.add(cPill);
  const cKey = sign(1.66, 0.66, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, 60); g.save(); g.clip(); g.fillStyle = MAROON; g.fillRect(0, 0, w, h); for (let i = 0; i < 9; i++) for (const y of [0.02, 0.98]) flower(g, w * (i + 0.5) / 9, h * y, h * 0.12, MUSTARD, CREAM); g.restore(); g.lineWidth = 18; g.strokeStyle = MUSTARD; rr(g, 12, 12, w - 24, h - 24, 56); g.stroke(); txt(g, 'RAZAI', w / 2, h * 0.53, fit(g, 'RAZAI', h * 0.62, w * 0.8), '#ffffff', { stroke: '#6a1024', sw: 18 }); }, { px: 380, at: [0, 0.0, 0.0], order: 7 }); EC.add(cKey);
  const cApp = pill(1.5, 0.22, 'ShifuCut · App Store par', { at: [0, -0.47, 0.02], bg: '#ffffff', fg: INKC, rim: MUSTARD, order: 8 }); EC.add(cApp);
  // foot gag: razai drape over the bed side + a brave foot on the icy floor
  const DR = new THREE.Group(); set.add(DR);
  { const Q = QUILTS.red; const g = new THREE.PlaneGeometry(1.5, 0.34, 40, 4); const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 16) * 0.025 * (0.6 - p.getY(i))); g.computeVertexNormals(); const m = new THREE.Mesh(g, toon('#ffffff', { map: world.drawnTexture(512, 512, Q.tile, { repeat: [3.2, 0.75] }), side: THREE.DoubleSide })); m.position.set(1.2, 0.43, -1.3); m.rotation.y = Math.PI / 2; m.castShadow = true; DR.add(m);
    const tr = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 1.46, 6, 12), toon(Q.trim)); tr.rotation.x = Math.PI / 2; tr.position.set(1.21, 0.265, -1.3); DR.add(tr); const topq = world.box({ size: [0.9, 0.05, 1.5], at: [0.78, 0.585, -1.3], material: toon('#ffffff', { map: world.drawnTexture(512, 512, Q.tile, { repeat: [2, 3] }) }) }); DR.add(topq); }
  const FT = new THREE.Group(); DR.add(FT);
  { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.5, 10), toon(INKC)); leg.position.y = 0.33; FT.add(leg); const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.14, 16), toon('#ffffff', { map: world.drawnTexture(64, 64, (g, w, h) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h); g.fillStyle = '#e0303f'; for (let i = 0; i < 3; i++) g.fillRect(0, i * 22, w, 11); }) })); sock.position.y = 0.12; FT.add(sock); const toe = new THREE.Mesh(new THREE.SphereGeometry(0.055, 18, 12), toon('#e0303f')); toe.scale.set(1.7, 0.9, 1); toe.position.set(0.045, 0.05, 0); FT.add(toe); P.ink(FT, 0.008); }
  const frost = sign(0.9, 0.9, (g, w, h) => { g.translate(w / 2, h / 2); g.strokeStyle = '#ffffff'; g.lineCap = 'round'; for (let i = 0; i < 6; i++) { g.save(); g.rotate(i * Math.PI / 3); g.lineWidth = 12; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -h * 0.44); for (const k of [0.18, 0.28, 0.37]) { g.moveTo(0, -h * k); g.lineTo(w * 0.09, -h * (k + 0.07)); g.moveTo(0, -h * k); g.lineTo(-w * 0.09, -h * (k + 0.07)); } g.stroke(); g.restore(); } }, { px: 420, opacity: 0.8, at: [1.4, 0.012, -1.0], rot: [-Math.PI / 2, 0, 0], order: 2 }); set.add(frost);
  const aaah = iceWord(0.5, 0.23, 'THANDAAA!', { px: 700, at: [1.52, 0.47, -0.85], rot: [0, 0.62, 0] }); set.add(aaah);

  // particles
  set.add(fogBank({ count: 8, center: [0, 0.5, -0.4], size: [4.6, 0.7, 4.4], scale: 1.5, op: 0.26, k: (t) => 1 - 0.45 * warmK(t) }));
  set.add(fogBank({ count: 3, center: [0, 2.3, -2.6], size: [4.2, 1.2, 0.5], scale: 1.6, op: 0.16, seed: 9 }));
  const mouth = (t) => [t > 33 ? -0.44 : 0, 1.33, B[2] + 0.36];
  set.add(puffs({ n: 5, period: 1.1, from: mouth, vel: [0.12, 0.12, 0.42], s0: 0.06, s1: 0.32, op: 0.5, on: (t) => (t < 4.5 || (t > 5.6 && t < 7.6) || (t > 11.9 && t < 18.6) || t > 30.4) && !(t > 11.0 && t < T.bahar), seed: 3 }));
  set.add(P.confetti({ at: [PH[0], 1.35, PH[2] - 0.1], t0: T.post, count: 60, speed: 1.6, gravity: 2.4, life: 0.8, colors: [MUSTARD, MAROON, '#ffffff', MINT], size: 0.03, seed: 5 }));
  set.add(P.confetti({ at: [0, 2.3, -1.3], t0: T.content, count: 90, speed: 2.6, gravity: 3, life: 1.3, colors: [MUSTARD, '#ffffff', '#ff8a5a'], size: 0.045, seed: 8 }));
  set.add(P.confetti({ at: [0, 2.4, -1.9], t0: T.key, count: 110, speed: 3, gravity: 3, life: 1.6, colors: [MUSTARD, MAROON, INDIGO, '#ffffff'], size: 0.05, seed: 9 }));
  set.add(fx.burst({ at: [0, HY + 0.25, -2.05], t0: T.bahar, count: 30, speed: 2.4, gravity: 2.5, life: 0.6, color: '#ffffff', mote: 0.035, intensity: 0.9, dir: [0, 1, 0], cone: 1.3, seed: 12 }));
  // hearts for "razai chhodne ka mann hi nahi"
  const hearts = []; for (let i = 0; i < 5; i++) { const h = sign(0.2, 0.2, (g, w, hh) => { g.fillStyle = '#ff5470'; g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.beginPath(); g.moveTo(w / 2, hh * 0.85); g.bezierCurveTo(-w * 0.1, hh * 0.45, w * 0.2, hh * 0.02, w / 2, hh * 0.3); g.bezierCurveTo(w * 0.8, hh * 0.02, w * 1.1, hh * 0.45, w / 2, hh * 0.85); g.stroke(); g.fill(); }, { px: 600, order: 6 }); set.add(h); hearts.push(h); }

  // light: cold window + warm lamp that comes up with the RAZAI STUDIO
  const amb = world.ambient({ sky: '#d6e8f6', ground: '#7f98b4', intensity: 0.56 }); set.add(amb);
  const key1 = world.sun({ from: [2.6, 5.2, 4.2], to: [0, 0.6, -1.5], color: '#dcecff', intensity: 0.3, area: 4.5, mapSize: 1024 }); set.add(key1);
  const lampL = new THREE.PointLight('#ff9d4a', 1, 5, 1.2); lampL.position.set(-1.0, 1.9, -0.9); set.add(lampL);
  const cAmbA = new THREE.Color('#d6e8f6'), cAmbB = new THREE.Color('#ffe6cc');

  const show = (o, t, a, b, d) => setS(o, win(t, a, b, d ?? 0.26, 0.14));
  set.onUpdate((t) => {
    const away = (t > 1.97 && t < 9.68) || (t > 15.46 && t < 18.7) || (t > 29.93);
    const w = warmK(t); lampL.intensity = 0.4 + 2.0 * w; amb.color.copy(cAmbA).lerp(cAmbB, (w - 0.25) * 0.9); shadeM.color.set('#ffc47a').multiplyScalar(0.6 + 0.4 * w);
    // phone
    const flying = t < T.takiye + 0.4 && t > 9; const d = E.outBack(seg(t, T.phone, T.takiye + 0.2), 1.5);
    if (flying) { PG.position.set(PH[0], PH[1] + (1 - d) * 0.7, PH[2] - (1 - d) * 0.15); PG.rotation.set(0.3 + (1 - d) * 0.5, 0, (1 - d) * -0.7); } else { PG.position.set(...PH); PG.rotation.set(0.3, 0, 0); }
    TK.scale.y = t > T.tikao - 0.4 && t < 12 ? P.squash(t, T.takiye + 0.12, -0.12)[1] : 1;
    kph.group.visible = t > 27 && t < 33; if (kph.group.visible) kph.tick(t);
    if (t < 2 || (t > 9.6 && t < 19)) drawRec(t);
    PG.visible = !away; TK.visible = !away; recScreen.visible = !kph.group.visible;
    phoneIce.visible = t < 2.05; for (const k in ICEH) ICEH[k].visible = t > 1.9 && t < 3.4;
    chai.visible = !(t > 29.9 && t < 30.6) && t < 33; tray.visible = t < 33; if (WEAR.glass) WEAR.glass.visible = t > 29.9 && t < 30.6;
    // signs
    setS(brr, t < 1.1 ? 1 + 0.02 * Math.sin(t * 5) : 0); brr.rotation.z = Math.sin(t * 34) * 0.012;
    show(nahi, t, T.nahi - 0.05, 6.5, 0.2); show(mat, t, T.mat - 0.05, 7.62);
    show(studio, t, T.andar, 9.72, 0.34); bulbs.forEach((b, i) => { b.material.color.set('#ffd27a').multiplyScalar(0.7 + 0.35 * (0.5 + 0.5 * Math.sin(t * 4 - i * 0.7))); });
    setS(vf, t > T.reel - 0.05 && t < 9.72 ? lerp(1.3, 1, E.outBack(seg(t, T.reel - 0.05, T.reel + 0.25))) : 0);
    show(cheh, t, T.sirf, 12.6); show(b1, t, T.hua1 - 0.04, 14.42); show(b2, t, T.socha1 - 0.04, 15.5);
    show(umm, t, 15.62, 16.58); show(spin, t, 15.62, 16.58); spin.rotation.z = -Math.floor(t * 12) * Math.PI / 5;
    show(chalega, t, T.chalega - 0.04, 18.64, 0.3);
    TT.visible = t > 16.5 && t < 17.72; const ch = Math.abs(Math.sin(t * 26)); jh.rotation.x = -ch * 0.42; jh.position.z = 0; TT.position.y = BY + ch * 0.05; TT.rotation.y = -0.25 + Math.sin(t * 9) * 0.12; TT.scale.setScalar(1.25 * pop(t, 16.52, 0.2));
    // bahaana slab
    const sv = t > 30.5 && t < T.nahi2 + 0.06; slab.visible = sv; if (sv) { const u = E.outCubic(seg(t, T.bahaana - 0.3, T.bahaana)); slab.position.set(0, lerp(3.6, 2.14, u), -1.3); const s = P.squash(t, T.bahaana, -0.12, 4); slab.scale.set(s[0], s[1], 1); }
    shards.forEach((s) => { const a = t - T.nahi2 - 0.06; s.m.visible = a >= 0 && a < 0.8; if (s.m.visible) { s.m.position.set(s.x + s.vx * a, 2.14 + s.y + s.vy * a - 4.5 * a * a, -1.3 + s.vz * a); s.m.rotation.set(s.w * a, s.w * a * 0.7, 0); s.m.scale.setScalar(1 - a); } });
    show(content, t, T.content - 0.05, 33.1, 0.32);
    show(tagP, t, T.tag - 0.05, 35.32, 0.26);
    show(cPill, t, T.comment - 0.05, null); setS(cKey, t > T.key - 0.05 ? pop(t, T.key - 0.05, 0.3) : 0); show(cApp, t, T.key + 0.12, null);
    // foot gag
    DR.visible = t > 4.4 && t < 5.7; const f0 = E.inOutSine(seg(t, 4.62, T.chhodne)), f1 = E.outExpo(seg(t, T.chhodne + 0.16, T.chhodne + 0.36));
    FT.position.set(1.32, lerp(0.42, 0.005, f0) + f1 * 0.5 + (t < T.chhodne ? Math.sin(t * 30) * 0.004 : 0), -1.0); FT.visible = f1 < 0.95;
    setS(frost, t > T.chhodne - 0.02 && t < 5.7 ? E.outBack(seg(t, T.chhodne - 0.02, T.chhodne + 0.25), 1.2) : 0); show(aaah, t, T.chhodne + 0.04, 5.8, 0.18);
    hearts.forEach((h, i) => { const u = (t - 5.72 - i * 0.12) / 0.95; h.visible = u > 0 && u < 1 && t < 6.55; if (h.visible) { h.position.set((i - 2) * 0.24 + Math.sin(u * 5 + i) * 0.05, 1.5 + u * 0.55 + (i % 2) * 0.1, -1.24); h.scale.setScalar(Math.min(1, u * 5) * (1 - u * 0.4)); } });
  });
  return set;
}

// ---------------------------------------------------------------- SET: inside the razai tent (the ShifuCut moment)
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
const phoneV = (t) => (t < APP.ed ? t - 18.6 : t < APP.cap ? 10 + 4 * pw(t, [[APP.ed, 0], [T.pause - 0.05, 0.28], [T.katenge + 0.35, 0.4], [T.umm, 0.42], [T.gayab + 0.35, 0.61], [T.line - 0.1, 0.61], [T.aage + 0.15, 0.78], [APP.cap, 0.87]]) : 20 + (t - APP.cap));
const ED = { hook: 'RAZAI CHHODNE KA MANN NAHI', words: ['razai', 'chhodne', 'ka', 'mann', 'nahi'], cuts: 47, fillers: ['pause', 'umm', 'pause', 'aah'], rawLength: 104, length: 32 };
const PW = 2.0, PC = [0, 2.72, -1.2], LY = PC[1] - 0.92;
function tent() {
  const set = new Set3D({
    background: '#5a1626', fog: { color: '#7a2030', density: 0.02 },
    grade: { vignette: 0.32, vignetteColor: '#2a0a12', saturation: 1.05 },
    bloom: { strength: 0.36, radius: 0.5, threshold: 1.0 }, charTint: '#fff3e4',
  });
  const Q = QUILTS.red;
  const geo = new THREE.SphereGeometry(5.4, 80, 50); const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(p, i); const a = Math.atan2(v.x, v.z), k = 1 + 0.05 * Math.sin(a * 11 + v.y * 0.6) + 0.02 * Math.sin(a * 23); p.setXYZ(i, v.x * k, Math.max(-0.02, v.y * 1.05), v.z * k); }
  geo.computeVertexNormals();
  set.add(new THREE.Mesh(geo, toon('#e2a0a4', { map: world.drawnTexture(512, 512, Q.tile, { repeat: [12, 7] }), side: THREE.BackSide })));
  const fl = world.quad({ size: [14, 14], at: [0, 0.02, 0], rot: [-Math.PI / 2, 0, 0], material: toon('#f3e3cc', { map: world.paintedTexture({ base: '#f1dfc4', count: 120, seed: 3, minW: 20, maxW: 50, len: 140 }) }) }); fl.receiveShadow = true; set.add(fl);
  // cushions
  for (const [x, z, s, c] of [[-2.0, -2.2, 1.1, '#ffd9a0'], [2.1, -2.0, 1.0, '#7fc0c8'], [-2.5, 0.4, 0.9, '#f2b233'], [2.5, 0.2, 0.9, '#e8776a']]) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.6, 28, 18), toon(c)); m.scale.set(s, s * 0.55, s); m.position.set(x, 0.3 * s, z); m.castShadow = true; const g = new THREE.Group(); g.add(m); P.ink(g, 0.015); set.add(g); }
  // fairy lights
  const L = []; for (let s = 0; s < 3; s++) { const pts = []; for (let i = 0; i <= 22; i++) { const u = i / 22; pts.push(new THREE.Vector3(lerp(-3.4, 3.4, u), 4.75 + s * 0.45 - Math.sin(u * Math.PI) * (0.7 - s * 0.12) + Math.sin(u * 25) * 0.03, -2.6 - s * 0.5)); } const cur = new THREE.CatmullRomCurve3(pts); set.add(new THREE.Mesh(new THREE.TubeGeometry(cur, 60, 0.012, 6), toon('#3a1420'))); for (let i = 1; i < 14; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 10), P.neon(['#ffd27a', '#ffb060', '#ffe2a8'][i % 3], 1.15)); b.position.copy(cur.getPoint(i / 14)).add(new THREE.Vector3(0, -0.07, 0)); set.add(b); L.push({ b, c: new THREE.Color(['#ffd27a', '#ffb060', '#ffe2a8'][i % 3]), i: i + s * 5 }); } }
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Bunty', greeting: 'Good morning', clock: '7:40', count: 6, title: 'Razai reel', preview: razaiPreview }, script: [
    { t: 0, screen: 'home', dur: 1.6 }, { t: 10, screen: 'editor', dur: 4, opts: ED }, { t: 20, screen: 'captions', dur: 1.15, opts: { words: ED.words } },
  ] }); set.add(ph.group);
  const clip = sign(1.0, 1.35, (g, w, h) => { razaiPreview(g, 0, 0, w, h, 1); g.lineWidth = 18; g.strokeStyle = '#ffffff'; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#ff3b4a'; rr(g, w * 0.1, h * 0.05, w * 0.8, h * 0.13, 16); g.fill(); txt(g, 'RAW CLIP', w / 2, h * 0.118, fit(g, 'RAW CLIP', h * 0.09, w * 0.68), '#ffffff'); }, { px: 360, order: 6 }); set.add(clip);
  const TLY = PC[1] - PW * 2.08 * 0.27, tex = {};
  const ctex = (s) => (tex[s] ??= world.drawnTexture(280, 150, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 28); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 9; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, s, w / 2, h * 0.52, fit(g, s, h * 0.44, w * 0.8), '#ffffff'); }));
  const mk = (list, t0) => list.map((s, i) => { const m = world.quad({ size: [0.62, 0.33], material: world.flat({ map: ctex(s), transparent: true, depthWrite: false }) }); m.renderOrder = 7; set.add(m); const sd = i % 2 ? 1 : -1; return { m, t0: t0 + i * 0.06, x0: (i - (list.length - 1) / 2) * 0.4, vx: sd * (1.1 + i * 0.2), vy: 2.6 + (i % 2) * 0.5 }; });
  const chunks = [...mk(['PAUSE', 'PAUSE', 'PAUSE'], T.katenge), ...mk(['UMM'], T.umm + 0.1), ...mk(['AAH'], T.aah + 0.1)];
  set.add(fx.burst({ at: [0, TLY, PC[2] + 0.3], t0: T.katenge, count: 44, speed: 2.8, gravity: 5, life: 0.7, color: '#ffb0a0', mote: 0.045, intensity: 1.2, dir: [0, 0.4, 1], cone: 1.2, seed: 60 }));
  set.add(world.ambient({ sky: '#ffe8d0', ground: '#c06a5a', intensity: 0.62 }));
  set.add(world.sun({ from: [-3, 4.6, 4], to: [0, 1, -1], color: '#ffd9a0', intensity: 0.34, area: 7, mapSize: 1024 }));
  set.onUpdate((t) => {
    ph.tick(phoneV(t)); ph.group.position.set(PC[0], PC[1] + bob(t, 0.022, 0.5), PC[2]); ph.group.rotation.set(0, Math.sin(t * 0.5) * 0.03, 0);
    L.forEach(({ b, c, i }) => b.material.color.copy(c).multiplyScalar(0.95 + 0.2 * Math.sin(t * 2 + i)));
    const u = E.inOutCubic(seg(t, T.clip - 0.1, T.shifu + 0.3)); clip.visible = t < T.shifu + 0.32; if (clip.visible) { clip.position.set(lerp(-0.55, 0, u), lerp(2.35, 2.7, u) + Math.sin(u * Math.PI) * 0.7, lerp(1.7, PC[2] + 0.15, u)); clip.rotation.set(0, lerp(0.25, 0, u), Math.sin(u * 5) * 0.14); clip.scale.setScalar(Math.max(1e-4, (1 - Math.max(0, u - 0.8) * 4.9) * pop(t, 18.6, 0.2))); }
    chunks.forEach(({ m, t0, x0, vx, vy }) => { const a = t - t0; m.visible = a > 0 && a < 0.9; if (!m.visible) return; m.position.set(x0 + vx * a, TLY + vy * a - 3.2 * a * a, PC[2] + 0.2 + a * 1.6); m.rotation.z = -vx * a * 0.5; setS(m, E.outBack(seg(a, 0, 0.15), 2) * clamp01(1.4 - a * 1.4)); });
  });
  return set;
}

// ---------------------------------------------------------------- shots
const cut = (o) => fixShot({ ...o, transition: { type: 'cut' } });
const shiver = (t0, t1, { k = 1.7, base = 'wrap', o = {}, exprs = ['brr'], every = 2 } = {}) => P.loop({ t0, t1, poses: [[base, { ...o, tilt: k, headTilt: (o.headTilt ?? 0) + k * 1.2 }], [base, { ...o, tilt: -k, headTilt: (o.headTilt ?? 0) - k * 1.2 }]], every, exprs });
const bunty = (t0, track = [], extra = {}) => ({ at: B, face: 0, track: [{ t: t0, pose: 'wrap', expr: 'happy' }, ...track], ...extra });
const red = (st) => dress('bunty', 'red', st);
const cold = red({ nose: () => 1, icicle: () => true });
/**
 * Join neighbouring shots of the same set into one engine shot (step camera keys = hard cuts). The picture is the same,
 * but the engine warms up one frame per shot, so start-up is much faster.
 */
function mergeShots(list, fps = 30) {
  const q = (x) => Math.round(x * fps) / fps, out = [];
  list.forEach((s, i) => { const end = list[i + 1] ? q(list[i + 1].start) : 1e6; const g = out[out.length - 1]; const sub = { ...s, a: q(s.start), b: end }; if (g && g[0].set === s.set) g.push(sub); else out.push([sub]); });
  return out.map((subs) => {
    const camera = subs.flatMap((s, i) => s.camera.map((k, j) => (j ? k : { ...k, t: s.a - 1 / fps - 0.001, ...(i ? { frames: 1, ease: 'step' } : {}) })));
    const names = [...new Set(subs.flatMap((s) => Object.keys(s.actors ?? {})))]; const actors = {};
    for (const n of names) {
      const track = [], talk = [];
      for (const s of subs) {
        const a = s.actors?.[n]; if (!a) { track.push({ t: s.a, visible: false }); continue; }
        track.push({ t: s.a, visible: true, at: a.at ?? [0, 0, 0], face: a.face ?? 0, pose: 'stand' });
        for (const k of a.track) if (k.t < s.b - 1e-6) track.push({ ...k, t: Math.max(k.t, s.a) });
        talk.push(...(a.talk ?? []).map(([x, y]) => [Math.max(x, s.a), Math.min(y, s.b)]));
      }
      actors[n] = { track, talk };
    }
    const update = (ctx) => { const s = subs.find((u) => ctx.t < u.b - 1e-4) ?? subs[subs.length - 1]; s.update?.(ctx); };
    return { id: subs.map((s) => s.id).join('+'), set: subs[0].set, start: subs[0].start, transition: { type: 'cut' }, camera, actors, update };
  });
}
const ICEH = {};
const iceHands = (ctx) => { for (const s of ['L', 'R']) { const b = (ICEH[s] ??= (() => { const g = iceBox(0.2, 0.2, 0.2, 0.55); g.position.y = 0.01; return g; })()); P.wear(ctx.cast.bunty, s, b); const k = pop(ctx.t, T.jam - 0.3 + (s === 'L' ? 0.1 : 0), 0.2); b.visible = ctx.t < 3.4; b.scale.setScalar(Math.max(1e-4, k)); } };
const holdChai = (ctx) => { WEAR.glass ??= (() => { const g = new THREE.Group(); const c = chaiGlass(); c.position.set(0, -0.04, 0.05); g.add(c); return g; })(); P.wear(ctx.cast.bunty, 'R', WEAR.glass); };
const talkPoses = [['wrap', { headTilt: 6, tilt: 2 }], ['wrap', { headTilt: -5, headNod: 4, tilt: -2 }], ['wrap', { headTilt: 2, headNod: -6 }]];

export default defineVideo({
  cast: {
    bunty: { size: 0.5, body: { color: '#e8a13a', pattern: 'plain', width: 0.6 }, hair: { style: 'bowl', color: '#2a1a16' }, expr: 'happy' },
    dost: { size: 0.5, body: { color: '#3a4aa8', pattern: 'plain', width: 0.6 }, hat: { style: 'beanie', color: '#c9472f', band: '#f2b233' }, expr: 'happy' },
  },
  sets: { bedroom, tent },
  shots: mergeShots([
    // ---- A. TOO COLD TO SHOOT
    cut({ id: 'brr', set: 'bedroom', start: 0,
      camera: [{ t: 0, pos: [-0.45, 1.75, 1.25], look: [0, 1.5, -1.5], fov: 48, push: 0.1, arc: 4 }],
      update: P.chain(cold, P.camFx({ shake: 0.008, punch: [[T.thand, 0.08, 0.16]] })),
      actors: { bunty: bunty(0, shiver(0, 1.2, { k: 2.4, exprs: ['brr', 'brr2'] })) },
    }),
    cut({ id: 'frozenPhone', set: 'bedroom', start: 1.1,
      camera: [{ t: 1.05, pos: [0.46, 1.4, -2.15], look: [-0.05, 0.9, -0.7], fov: 46, push: 0.14, arc: -5 }],
      update: P.camFx({ punch: [[T.shoot, 0.08, 0.16]] }),
    }),
    cut({ id: 'hands', set: 'bedroom', start: 1.98,
      camera: [{ t: 1.95, pos: [0.5, 1.62, 0.15], look: [0, 1.22, -1.3], fov: 50, push: 0.12, arc: -4 }],
      update: P.chain(cold, iceHands, P.camFx({ hits: [T.jam - 0.25], hitAmp: 0.03 })),
      actors: { bunty: bunty(1.9, shiver(1.9, 3.4, { base: 'wrapHands', o: { headNod: 10 }, exprs: ['worried', 'brr2'] })) },
    }),
    cut({ id: 'nose', set: 'bedroom', start: 3.3,
      camera: [{ t: 3.25, pos: [-0.35, 1.5, -0.2], look: [0, 1.52, -1.6], fov: 48, push: 0.22, arc: 3 }],
      update: P.chain(red({ nose: (t) => lerp(0.6, 1.35, E.outElastic(seg(t, T.laal - 0.05, T.laal + 0.6))), icicle: () => false }), P.camFx({ punch: [[T.laal, 0.1, 0.16]] })),
      actors: { bunty: bunty(3.2, [...shiver(3.2, 3.75), { t: 3.75, pose: ['wrap', { headNod: 6 }], expr: 'surprised' }, { t: 4.2, pose: ['wrap', { headTilt: 8 }], expr: 'sad' }]) },
    }),
    cut({ id: 'foot', set: 'bedroom', start: 4.52,
      camera: [{ t: 4.5, pos: [2.15, 0.62, 0.0], look: [1.36, 0.16, -1.04], fov: 52, push: 0.1, arc: 5 }],
      update: P.camFx({ hits: [T.chhodne], hitAmp: 0.03 }),
    }),
    cut({ id: 'hug', set: 'bedroom', start: 5.55,
      camera: [{ t: 5.5, pos: [0.3, 1.62, 0.3], look: [0, 1.52, -1.6], fov: 50, push: 0.1, arc: -3 }],
      update: P.chain(red({}), P.camFx({ punch: [[T.nahi, 0.08, 0.16]] })),
      actors: { bunty: bunty(5.5, [{ t: 5.5, pose: ['wrap', { headTilt: 10, tilt: 4 }], expr: 'closed' }, ...P.loop({ t0: T.nahi, t1: 6.5, poses: [['wrap', { headTurn: 22 }], ['wrap', { headTurn: -22 }]], every: 4, exprs: ['smug'] })]) },
    }),
    cut({ id: 'spin', set: 'bedroom', start: 6.45,
      camera: [{ t: 6.42, pos: [-0.3, 1.45, 1.35], look: [0, 1.4, -1.6], fov: 50, push: 0.12, arc: 4 }],
      update: P.chain(red({}), P.camFx({ hits: [7.14], hitAmp: 0.04, punch: [[T.mat, 0.06, 0.16]] })),
      actors: { bunty: bunty(6.4, [{ t: 6.4, pose: 'wrap', expr: 'smug' }, ...Array.from({ length: 8 }, (_, i) => ({ t: 6.62 + i * 0.066, pose: ['wrap', { dy: -1.43 + 0.12 * Math.sin((i / 8) * Math.PI) }], face: (i + 1) * 45 })), { t: 7.14, pose: ['wrap', { sx: 1.1, sy: 0.88 }], face: 0, expr: 'smug' }, { t: 7.24, pose: ['wrap', { headTilt: -8 }], expr: 'smug' }]) },
    }),
    // ---- B. RAZAI STUDIO
    cut({ id: 'studio', set: 'bedroom', start: 7.62,
      camera: [{ t: 7.58, pos: [0.75, 1.3, 0.35], look: [0, 1.62, -1.6], fov: 52, push: 0.02, arc: -3 }, { t: 8.1, frames: 18, pos: [0.1, 1.72, 2.05], look: [0, 1.66, -1.6], fov: 50, push: 0.07, arc: 2, ease: 'inOutCubic' }],
      update: P.chain(red({}), P.camFx({ punch: [[T.reel, 0.05, 0.16]] })),
      actors: { bunty: bunty(7.5, [{ t: 7.5, pose: ['wrap', { headTilt: 8 }], expr: 'suspicious' }, { t: T.andar, pose: ['wrap', { headNod: -8 }], expr: 'excited' }, { t: T.reel, pose: 'wrapOut', expr: 'excited' }, { t: 9.3, pose: 'wrapPoint', expr: 'happy' }]) },
    }),
    cut({ id: 'pillow', set: 'bedroom', start: 9.68,
      camera: [{ t: 9.65, pos: [0.5, 1.42, -2.05], look: [0.0, 0.98, -0.7], fov: 44, push: 0.12, arc: -5 }],
      update: P.camFx({ hits: [T.takiye + 0.12, T.tikao], hitAmp: 0.018 }),
    }),
    cut({ id: 'face', set: 'bedroom', start: 11.05,
      camera: [{ t: 11.0, pos: [0.4, 1.6, 0.5], look: [0, 1.5, -1.6], fov: 50, push: 0.12, arc: -4 }],
      update: P.chain(red({ closed: (t) => t < T.bahar, openAt: T.bahar }), P.camFx({ hits: [T.bahar], hitAmp: 0.04, punch: [[T.bahar, 0.1, 0.16]] })),
      actors: { bunty: bunty(10.9, [...P.loop({ t0: 10.9, t1: 11.7, poses: [['wrap', { tilt: 3 }], ['wrap', { tilt: -3 }]], every: 4 }), { t: T.bahar - 0.07, pose: ['wrap', { sx: 1.1, sy: 0.86 }] }, { t: T.bahar, pose: ['wrap', { sx: 0.93, sy: 1.1 }], expr: 'surprised' }, { t: T.bahar + 0.12, pose: 'wrap', expr: 'excited' }, { t: 12.3, pose: ['wrap', { headTilt: 8 }], expr: 'happy' }]) },
    }),
    cut({ id: 'talk', set: 'bedroom', start: 12.6,
      camera: [{ t: 12.55, pos: [-0.62, 1.6, 0.55], look: [0, 1.55, -1.6], fov: 50, push: 0.08, arc: 3 }],
      update: P.chain(red({}), P.camFx({ punch: [[T.hua1, 0.05, 0.16]] })),
      actors: { bunty: { ...bunty(12.5, P.loop({ t0: 12.6, t1: 14.4, poses: talkPoses, every: 7, expr: 'excited' })), talk: [[12.7, 14.3]] } },
    }),
    cut({ id: 'screen', set: 'bedroom', start: 14.34,
      camera: [{ t: 14.3, pos: [0.36, 1.32, -1.62], look: [-0.03, 0.96, -0.72], fov: 50, push: 0.12, arc: -4 }],
      update: P.camFx({ shake: 0.004 }),
    }),
    cut({ id: 'stuck', set: 'bedroom', start: 15.48,
      camera: [{ t: 15.45, pos: [0.42, 1.55, 0.05], look: [0, 1.56, -1.6], fov: 50, push: 0.09, arc: -3 }],
      update: P.chain(red({}), P.camFx({ dutch: 4 })),
      actors: { bunty: bunty(15.4, [{ t: 15.4, pose: ['wrap', { headTilt: 10, headNod: -8 }], expr: 'worried' }, { t: 16.1, pose: ['wrap', { headTilt: -10, headNod: -6 }], expr: 'skeptical' }]) },
    }),
    cut({ id: 'teeth', set: 'bedroom', start: 16.58,
      camera: [{ t: 16.55, pos: [-0.36, 1.2, 0.5], look: [0, 1.0, -1.4], fov: 50, push: 0.1, arc: 4 }],
      update: P.chain(cold, P.camFx({ shake: 0.012, punch: [[T.kit, 0.08, 0.16]] })),
      actors: { bunty: bunty(16.5, shiver(16.5, 17.75, { k: 2.4, exprs: ['brr', 'brr2'] })) },
    }),
    cut({ id: 'chalega', set: 'bedroom', start: 17.7,
      camera: [{ t: 17.65, pos: [0.3, 1.62, 0.75], look: [0, 1.6, -1.6], fov: 48, push: 0.12, arc: -3 }],
      update: P.chain(red({}), P.camFx({ hits: [T.chalega], hitAmp: 0.03, punch: [[T.chalega, 0.06, 0.16]] })),
      actors: { bunty: bunty(17.6, [{ t: 17.6, pose: 'wrap', expr: 'happy' }, { t: T.chalega, pose: ['wrapOut', { headTilt: 6 }], expr: 'excited' }, { t: 18.2, pose: ['wrapOut', { headTilt: -6 }], expr: 'happy' }]) },
    }),
    // ---- C. SHIFUCUT INSIDE THE RAZAI
    cut({ id: 'import', set: 'tent', start: 18.62,
      camera: [{ t: 18.58, pos: [-0.5, 2.1, 5.9], look: [0.0, 2.05, -1], fov: 52, push: 0.05, arc: 3 }, { t: T.shifu + 0.1, frames: 16, pos: [0.3, 2.2, 5.3], look: [0, 1.95, -1.2], fov: 50, push: 0.05, arc: 2, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.shifu + 0.3, 0.05, 0.18]] }),
    }),
    cut({ id: 'edit1', set: 'tent', start: APP.ed,
      camera: [{ t: APP.ed - 0.05, pos: [-0.95, LY + 0.1, 5.4], look: [0, LY, -1.2], fov: 50, push: 0.028, arc: 1.5 }],
      update: P.camFx({ hits: [T.katenge], hitAmp: 0.04 }),
    }),
    cut({ id: 'edit2', set: 'tent', start: 22.18,
      camera: [{ t: 22.13, pos: [1.0, LY + 0.1, 5.2], look: [0, LY, -1.2], fov: 50, push: 0.03, arc: -1.5 }],
      update: P.camFx({ punch: [[T.umm + 0.1, 0.03, 0.14], [T.aah + 0.1, 0.03, 0.14]] }),
    }),
    cut({ id: 'hookFly', set: 'tent', start: 24.05,
      camera: [{ t: 24.0, pos: [-0.5, LY, 5.4], look: [0, LY, -1.2], fov: 50, push: 0.04, arc: 1.5 }],
      update: P.camFx({ hits: [T.aage], hitAmp: 0.035, punch: [[T.aage, 0.05, 0.18]] }),
    }),
    cut({ id: 'caps', set: 'tent', start: APP.cap,
      camera: [{ t: APP.cap - 0.05, pos: [0.8, LY + 0.1, 5.1], look: [0, LY, -1.2], fov: 50, push: 0.04, arc: -2 }],
      update: P.camFx({ punch: [[T.khud, 0.04, 0.16]] }),
    }),
    // ---- D. POSTED BEFORE THE CHAI IS COLD
    cut({ id: 'chai', set: 'bedroom', start: 27.3,
      camera: [{ t: 27.25, pos: [0.52, 0.95, -1.62], look: [0.27, 0.77, -0.86], fov: 42, push: 0.08, arc: 8 }],
      update: P.camFx({ punch: [[T.chai, 0.06, 0.16]] }),
    }),
    cut({ id: 'posted', set: 'bedroom', start: 28.45,
      camera: [{ t: 28.4, pos: [0.42, 1.24, -2.0], look: [0.07, 0.88, -0.75], fov: 42, push: 0.08, arc: -4 }],
      update: P.camFx({ punch: [[T.post, 0.08, 0.16]], hits: [T.post], hitAmp: 0.015 }),
    }),
    cut({ id: 'sip', set: 'bedroom', start: 29.95,
      camera: [{ t: 29.9, pos: [-0.5, 1.5, 0.05], look: [0, 1.4, -1.6], fov: 46, push: 0.1, arc: 3 }],
      update: P.chain(red({}), holdChai, P.camFx({})),
      actors: { bunty: bunty(29.8, [{ t: 29.8, pose: 'wrapSip', expr: 'closed' }, { t: 30.25, pose: ['wrapSip', { armR: [30, 66, 160, 40], headTilt: 6 }], expr: 'smug' }]) },
    }),
    cut({ id: 'content', set: 'bedroom', start: 30.5,
      camera: [{ t: 30.45, pos: [0.35, 1.55, 1.15], look: [0, 1.62, -1.6], fov: 50, push: 0.06, arc: -3 }],
      update: P.chain(red({}), P.camFx({ hits: [T.bahaana, T.nahi2 + 0.06], hitAmp: 0.045, punch: [[T.content, 0.05, 0.18]] })),
      actors: { bunty: bunty(30.4, [{ t: 30.4, pose: ['wrap', { headNod: -10 }], expr: 'skeptical' }, { t: T.bahaana, pose: ['wrap', { sy: 0.92, sx: 1.05 }], expr: 'worried' }, { t: T.nahi2 + 0.06, pose: 'wrapOut', expr: 'excited' }, ...P.loop({ t0: T.content, t1: 33.1, poses: [['wrapOut', { headTilt: 6, tilt: 3 }], ['wrapOut', { headTilt: -6, tilt: -3 }]], every: 6, exprs: ['excited', 'happy'] })]) },
    }),
    // ---- E. DOST + CTA
    cut({ id: 'dost', set: 'bedroom', start: 33.1,
      camera: [{ t: 33.05, pos: [-0.55, 1.6, 1.75], look: [0.02, 1.5, -1.6], fov: 50, push: 0.05, arc: 4 }],
      update: P.chain(red({}), dress('dost', 'blue', {}), P.camFx({ hits: [T.dost - 0.1], hitAmp: 0.03, punch: [[T.tag, 0.05, 0.16]] })),
      actors: {
        bunty: { ...bunty(33.0, [{ t: 33.0, pose: ['wrap', { headTurn: 14 }], expr: 'happy' }, { t: T.dost, pose: ['wrap', { headTurn: 24, tilt: -4 }], expr: 'excited' }]), at: [-0.44, BY, -1.6] },
        dost: { at: [2.2, BY, -1.6], face: 0, track: [{ t: 33.0, pose: 'wrap', expr: 'excited', at: [2.2, BY, -1.6] }, ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ t: 33.4 + i * 0.066, pose: 'wrap', at: [lerp(1.6, 0.46, i / 8), BY + 0.35 * Math.abs(Math.sin((i / 8) * Math.PI)), -1.6] })), { t: 34.0, pose: ['wrap', { sx: 1.1, sy: 0.88 }] }, { t: 34.1, pose: ['wrap', { headTurn: -18, tilt: 4 }], expr: 'happy' }, ...shiver(34.5, 35.4, { k: 1.4, exprs: ['excited', 'happy'], every: 4 })] },
      },
    }),
    cut({ id: 'end', set: 'bedroom', start: 35.33,
      camera: [{ t: 35.3, pos: [0.25, 1.72, 2.1], look: [0, 1.7, -1.6], fov: 50, push: 0.05, arc: -3 }],
      update: P.chain(red({}), dress('dost', 'blue', {}), P.camFx({ hits: [T.key], hitAmp: 0.03, punch: [[T.key, 0.04, 0.18]] })),
      actors: {
        bunty: { ...bunty(35.2, [{ t: 35.2, pose: ['wrap', { tilt: -3 }], expr: 'happy' }, { t: T.key, pose: 'wrap', expr: 'excited' }, { t: 36.5, pose: ['wrap', { headTilt: 7, tilt: -4 }], expr: 'happy' }]), at: [-0.44, BY, -1.6] },
        dost: { at: [0.46, BY, -1.6], face: 0, track: [{ t: 35.2, pose: ['wrap', { tilt: 3 }], expr: 'happy' }, { t: T.key, pose: 'wrap', expr: 'excited' }, { t: 36.5, pose: ['wrap', { headTilt: -7, tilt: 4 }], expr: 'happy' }] },
      },
    }),
  ]),
  fx: [
    fx.flash({ t: T.katenge, frames: 3, strength: 0.18, bloom: 0.25, color: '#ffe0d0' }),
    fx.flash({ t: T.post, frames: 3, strength: 0.18, bloom: 0.25, color: '#fff0d8' }),
    fx.flash({ t: T.key, frames: 3, strength: 0.18, bloom: 0.25, color: '#fff0d8' }),
  ],
  audio: {
    vo: 'audio/vo.mp3', tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 21, sections: [{ t: T.key - 0.1, gainDb: 2 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.shoot, file: 'audio/click.wav', peakDb: -18 },
      { t: T.jam - 0.28, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.laal, file: 'audio/pop.wav', peakDb: -15 },
      { t: 4.52, file: 'audio/swoosh.wav', peakDb: -24 },
      { t: T.chhodne, file: 'audio/hit.wav', peakDb: -17 },
      { t: T.chhodne + 0.18, file: 'audio/swoosh.wav', peakDb: -17 },
      { t: T.nahi, file: 'audio/fail.wav', peakDb: -22 },
      { t: 6.62, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 7.14, file: 'audio/thud.wav', peakDb: -17 },
      { t: T.andar, file: 'audio/ding.wav', peakDb: -19 },
      { t: T.reel, file: 'audio/shutter.wav', peakDb: -18 },
      { t: T.phone, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.takiye + 0.12, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.tikao, file: 'audio/click.wav', peakDb: -18 },
      { t: T.bahar, file: 'audio/poof.wav', peakDb: -15 },
      { t: T.hua1, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.socha1, file: 'audio/pop.wav', peakDb: -20 },
      { t: 15.62, file: 'audio/bubble.wav', peakDb: -19 },
      { t: T.daant, file: 'audio/click.wav', peakDb: -18 }, { t: T.daant + 0.22, file: 'audio/click.wav', peakDb: -18 }, { t: T.daant + 0.44, file: 'audio/click.wav', peakDb: -18 }, { t: T.daant + 0.66, file: 'audio/click.wav', peakDb: -18 },
      { t: T.chalega, file: 'audio/ding.wav', peakDb: -16 },
      { t: T.clip, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.shifu + 0.3, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.katenge, file: 'audio/snip.wav', peakDb: -13 },
      { t: T.umm + 0.1, file: 'audio/snip.wav', peakDb: -16 },
      { t: T.aah + 0.1, file: 'audio/snip.wav', peakDb: -16 },
      { t: T.line, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.aage, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -21 }, { t: T.khud, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.chai - 0.2, file: 'audio/bubble.wav', peakDb: -21 },
      { t: T.post, file: 'audio/ding.wav', peakDb: -14 }, { t: T.post + 0.05, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.bahaana, file: 'audio/thud.wav', peakDb: -14 },
      { t: T.nahi2 + 0.06, file: 'audio/punch.wav', peakDb: -14 },
      { t: T.content, file: 'audio/sparkle.wav', peakDb: -16 },
      { t: 33.4, file: 'audio/whoosh.wav', peakDb: -20 }, { t: 34.0, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.tag, file: 'audio/bell.wav', peakDb: -19 },
      { t: T.comment, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.key, file: 'audio/hit.wav', peakDb: -13 }, { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
