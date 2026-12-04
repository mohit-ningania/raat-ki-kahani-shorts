// en-cat: "Her cat has two million followers. She has two hundred." Comedy (keyword CAT). VO 42.7 s.
// v2 quality rules (videos/_pro/QUALITY.md): calm text, capped glow, English on-screen text, ORIGINAL cat design.
// Sets: pastel social "feed" space (giant phone, profile cards) and a cosy apartment (sofa, box, cup, tripod).
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';
const PH_CLOSE = [0, 2.0, 0.2];   // app phone position for the close-ups (w 0.8, screen height 1.66)

const { pop, seg, E, setS, bob, sign, pill, txt, rr, fit, toon, ink, clamp01, lerp } = P;
const neon = (c, I = 1.0) => P.neon(c, Math.min(I, 1.3));
const neonFrame = (w, h, o = {}) => P.neonFrame(w, h, { ...o, intensity: Math.min(o.intensity ?? 0.8, 0.9) });
const halo = (c, size = 1, I = 1, at) => P.halo(c, Math.min(size, 1.2), Math.min(I, 0.8), at);
const glowQuad = (w, h, c, I = 0.8, o) => P.glowQuad(w, h, c, Math.min(I, 0.9), o);

// ---------------------------------------------------------------- word times (words.json)
const T = {
  her: 0.0, cat0: 0.4, two: 0.96, million: 1.28, followers: 1.76, she: 2.88, two2: 3.6, hundred: 3.84,
  the: 4.8, nothing: 5.68, sits: 6.76, box: 7.44, knocks: 8.44, cup: 9.04, off: 9.32, table: 9.8,
  internet: 10.8, loses: 11.6, mind: 12.32, so: 13.36, tried: 14.08, something: 14.64, talked: 15.6, camera: 16.08, cat2: 17.16,
  every: 17.92, chaotic: 18.16, morning: 18.76, vet: 19.76, visit: 20.08, crime: 21.12, committed: 21.92,
  rambled: 22.88, laughed: 23.84, forgot: 24.84, saying: 25.56, then: 26.6, dropped: 27.12, shifu: 27.92,
  rambling: 29.12, cut: 30.08, funniest: 30.88, line: 31.28, he: 31.92, notcat: 32.32, landlord: 33.6, became: 34.4, hook: 35.04,
  now: 35.76, people: 36.08, follow: 36.32, stories: 37.56, notjust: 38.16, cat3: 38.92, who: 39.39, main: 39.8, character: 40.16,
  house: 41.16, comment: 41.6, key: 42.16, end: 42.72,
};

const PINK = '#ff5c9a', MINT = '#3fd6b0', SUN = '#ffc93c', SKY = '#5cc8ff', INKC = '#2a1a2e', CREAM = '#fff6ea', GINGER = '#f39a3d', RED = '#ff4b5c', VIO = '#8a6bff';

// ---------------------------------------------------------------- 2D drawings
function drawCatFace(g, w, h, mood = 'neutral') {
  // used for avatars / posters (the 3D cat has its own face quad)
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.36;
  g.fillStyle = GINGER; g.strokeStyle = INKC; g.lineWidth = R * 0.07; g.lineJoin = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * R * 0.95, cy - R * 0.2); g.lineTo(cx + s * R * 0.75, cy - R * 1.25); g.lineTo(cx + s * R * 0.2, cy - R * 0.85); g.closePath(); g.fill(); g.stroke(); }
  g.beginPath(); g.ellipse(cx, cy, R * 1.05, R * 0.9, 0, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.55, R * 0.38, 0, 0, 7); g.fill();
  g.fillStyle = '#c46a1c'; for (const dx of [-0.25, 0, 0.25]) { g.beginPath(); g.ellipse(cx + dx * R, cy - R * 0.72, R * 0.06, R * 0.18, 0, 0, 7); g.fill(); }
  g.fillStyle = INKC;
  if (mood === 'smug') { g.lineWidth = R * 0.09; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.4, cy - R * 0.05, R * 0.17, 0.15, Math.PI - 0.15); g.stroke(); } }
  else for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * R * 0.4, cy - R * 0.05, R * 0.14, R * 0.2, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx + s * R * 0.4 + R * 0.04, cy - R * 0.12, R * 0.05, 0, 7); g.fill(); g.fillStyle = INKC; }
  g.fillStyle = '#ff7aa0'; g.beginPath(); g.moveTo(cx - R * 0.1, cy + R * 0.22); g.lineTo(cx + R * 0.1, cy + R * 0.22); g.lineTo(cx, cy + R * 0.34); g.closePath(); g.fill();
  g.strokeStyle = INKC; g.lineWidth = R * 0.06; g.beginPath(); g.arc(cx - R * 0.1, cy + R * 0.36, R * 0.1, 0.1, Math.PI - 0.3); g.arc(cx + R * 0.1, cy + R * 0.36, R * 0.1, 0.3 + 0.0, Math.PI - 0.1); g.stroke();
  g.lineWidth = R * 0.04; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(cx + s * R * 0.45, cy + R * (0.3 + k * 0.08)); g.lineTo(cx + s * R * 1.15, cy + R * (0.22 + k * 0.16)); g.stroke(); }
}
function drawGirlFace(g, w, h) {
  const cx = w / 2, cy = h * 0.52, R = Math.min(w, h) * 0.3;
  g.fillStyle = '#6a3a24'; g.beginPath(); g.ellipse(cx, cy + R * 0.2, R * 1.25, R * 1.35, 0, 0, 7); g.fill();
  g.fillStyle = '#fbf3ea'; g.strokeStyle = INKC; g.lineWidth = R * 0.07; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#6a3a24'; g.beginPath(); g.arc(cx, cy - R * 0.1, R * 1.04, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.35, cy + R * 0.1, R * 0.09, 0, 7); g.fill(); }
  g.lineWidth = R * 0.07; g.beginPath(); g.arc(cx, cy + R * 0.35, R * 0.22, 0.2, Math.PI - 0.2); g.stroke();
}
function profileCard(g, w, h, { who = 'cat', name = '@MR.BISCUIT', label = 'FOLLOWERS' } = {}) {
  rr(g, 8, 8, w - 16, h - 16, 60); g.fillStyle = '#efe6ee'; g.fill(); g.lineWidth = 12; g.strokeStyle = INKC; g.stroke();
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, who === 'cat' ? '#ffb36b' : '#9ad8ff'); gr.addColorStop(1, who === 'cat' ? '#ff6fa8' : '#c7a8ff');
  rr(g, 26, 26, w - 52, h * 0.3, 44); g.fillStyle = gr; g.fill();
  g.save(); g.beginPath(); g.arc(w / 2, h * 0.32, w * 0.2, 0, 7); g.fillStyle = '#fff6ea'; g.fill(); g.lineWidth = 12; g.strokeStyle = INKC; g.stroke(); g.clip();
  g.translate(w / 2 - w * 0.2, h * 0.32 - w * 0.2);
  if (who === 'cat') drawCatFace(g, w * 0.4, w * 0.4, 'smug'); else drawGirlFace(g, w * 0.4, w * 0.4);
  g.restore();
  txt(g, name, w / 2, h * 0.5, fit(g, name, h * 0.065, w * 0.8), INKC);
  txt(g, label, w / 2, h * 0.7, h * 0.045, '#8a7a90');
}

// ---------------------------------------------------------------- the cat (ORIGINAL design: round ginger loaf, white bib, three forehead stripes)
function catFaceQuad(kind) {
  return (g, w, h) => {
    const cx = w / 2, cy = h / 2;
    g.clearRect(0, 0, w, h); g.fillStyle = INKC; g.strokeStyle = INKC; g.lineCap = 'round';
    if (kind === 'smug') { g.lineWidth = 14; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * w * 0.2, cy - h * 0.05, w * 0.08, 0.15, Math.PI - 0.15); g.stroke(); } }
    else if (kind === 'wide') { for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * w * 0.2, cy - h * 0.06, w * 0.1, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx + s * w * 0.2 + 8, cy - h * 0.1, w * 0.035, 0, 7); g.fill(); g.fillStyle = INKC; } }
    else { for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * w * 0.2, cy - h * 0.06, w * 0.06, h * 0.1, 0, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(cx + s * w * 0.2 + 5, cy - h * 0.1, w * 0.022, 0, 7); g.fill(); g.fillStyle = INKC; } }
    g.fillStyle = '#ff7aa0'; g.beginPath(); g.moveTo(cx - 16, cy + h * 0.1); g.lineTo(cx + 16, cy + h * 0.1); g.lineTo(cx, cy + h * 0.17); g.closePath(); g.fill();
    g.lineWidth = 9; g.beginPath(); g.arc(cx - 15, cy + h * 0.19, 15, 0.1, Math.PI - 0.4); g.stroke(); g.beginPath(); g.arc(cx + 15, cy + h * 0.19, 15, 0.4, Math.PI - 0.1); g.stroke();
    g.lineWidth = 6; for (const s of [-1, 1]) for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(cx + s * w * 0.18, cy + h * (0.14 + k * 0.04)); g.lineTo(cx + s * w * 0.46, cy + h * (0.1 + k * 0.08)); g.stroke(); }
  };
}
function cat() {
  const g = new THREE.Group(); const fur = toon(GINGER), white = toon('#fff6ea'), dark = toon('#c46a1c');
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), fur); body.scale.set(1, 0.85, 1.25); body.position.y = 0.27; g.add(body);
  const bib = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), white); bib.position.set(0, 0.3, 0.26); bib.scale.set(1, 1.1, 0.6); g.add(bib);
  const head = new THREE.Group(); head.position.set(0, 0.58, 0.22); g.add(head);
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.23, 24, 16), fur); skull.scale.set(1.12, 0.95, 1); head.add(skull);
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), white); muzzle.position.set(0, -0.07, 0.17); muzzle.scale.set(1.4, 0.8, 0.8); head.add(muzzle);
  for (const s of [-1, 1]) { const ear = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.16, 4), fur); ear.position.set(s * 0.15, 0.2, 0); ear.rotation.z = -s * 0.3; head.add(ear); const inner = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), toon('#ffb0c4')); inner.position.set(s * 0.148, 0.19, 0.04); inner.rotation.z = -s * 0.3; head.add(inner); }
  for (const dx of [-0.06, 0, 0.06]) { const st = world.box({ size: [0.025, 0.09, 0.02], at: [dx, 0.15, 0.17], material: dark, shadow: false }); st.rotation.x = -0.6; head.add(st); }
  const legs = [];
  for (const [x, z] of [[-0.14, 0.24], [0.14, 0.24], [-0.15, -0.22], [0.15, -0.22]]) { const lg = new THREE.Group(); lg.position.set(x, 0.18, z); const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.12, 4, 8), z > 0 ? white : fur); m.position.y = -0.09; lg.add(m); g.add(lg); legs.push(lg); }
  const tailCurve = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.25, -0.35), new THREE.Vector3(0.1, 0.35, -0.55), new THREE.Vector3(0.05, 0.6, -0.62), new THREE.Vector3(-0.08, 0.75, -0.5)]);
  const tail = new THREE.Group(); g.add(tail); tail.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.05, 8), fur));
  ink(g, 0.014);
  const faces = {}; ['neutral', 'smug', 'wide'].forEach((k) => { const q = sign(0.42, 0.34, catFaceQuad(k), { px: 600, at: [0, 0.0, 0.235], order: 3 }); q.visible = false; head.add(q); faces[k] = q; });
  const crown = new THREE.Group(); crown.position.set(0, 0.25, 0); head.add(crown);
  crown.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.07, 5, 1, true), toon(SUN, { side: THREE.DoubleSide })));
  for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 4), toon(SUN)); const a = (i / 5) * Math.PI * 2; sp.position.set(Math.sin(a) * 0.1, 0.07, Math.cos(a) * 0.1); crown.add(sp); }
  crown.visible = false;
  g.userData = { head, legs, tail, faces, crown, body };
  return g;
}
const catFace = (c, k) => { for (const n in c.userData.faces) c.userData.faces[n].visible = n === k; };

// ---------------------------------------------------------------- SET: feed (pastel void, giant phone)
function feed() {
  const set = new Set3D({
    background: '#ffd9ea', fog: { color: '#ffe3ef', density: 0.02 },
    grade: { vignette: 0.25, vignetteColor: '#7a3a6a', saturation: 1.08, contrast: 1.03 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#ffffff',
  });
  set.add(world.sky({ top: '#ffc2dd', bottom: '#c9e7ff', clouds: 18, radius: 120 }));
  const flo = world.quad({ size: [80, 80], at: [0, 0, -10], rot: [-Math.PI / 2, 0, 0], material: toon('#ffd0e4') }); flo.receiveShadow = true; set.add(flo);
  // floating pastel shapes
  { const r = mulberry32(4); for (let i = 0; i < 26; i++) { const geo = [new THREE.TorusGeometry(0.3, 0.12, 10, 20), new THREE.SphereGeometry(0.3, 16, 12), new THREE.IcosahedronGeometry(0.32, 0)][i % 3]; const m = new THREE.Mesh(geo, toon(['#ffffff', '#ffe08a', '#a8e6ff', '#c9b8ff', '#ff9ec4'][i % 5])); const sx = r() < 0.5 ? -1 : 1; m.position.set(sx * (3 + r() * 6), 0.6 + r() * 9, -10 + r() * 12); m.rotation.set(r() * 3, r() * 3, 0); m.userData.ph = r() * 6; set.add(m); } }
  // the giant phone
  const PH = new THREE.Group(); PH.position.set(0, 4.2, -4); set.add(PH);
  PH.add(world.box({ size: [3.5, 6.6, 0.3], at: [0, 0, -0.16], color: '#2a1a2e' }));
  const catCard = sign(3.1, 6.1, (g, w, h) => profileCard(g, w, h, { who: 'cat', name: '@MR.BISCUIT' }), { px: 220, at: [0, 0, 0.01], order: 2 }); PH.add(catCard); catCard.material.color.setScalar(0.86);
  const herCard = sign(3.1, 6.1, (g, w, h) => profileCard(g, w, h, { who: 'her', name: '@JUST.MAYA' }), { px: 220, at: [0, 0, 0.01], order: 2 }); PH.add(herCard); herCard.material.color.setScalar(0.86);
  const num = (s, col) => sign(2.8, 0.9, (g, w, h) => txt(g, s, w / 2, h / 2 + 4, fit(g, s, h * 0.8, w * 0.92), col, { stroke: '#ffffff', sw: 14 }), { px: 240, at: [0, -0.7, 0.05], order: 4 });
  const nCat = num('2,000,000', PINK); PH.add(nCat);
  const nHer = num('200', '#5a6a8a'); PH.add(nHer);
  const nHer2 = num('184,000', VIO); PH.add(nHer2);
  // side card (her) next to the cat on the comparison shot
  const mini = new THREE.Group(); mini.position.set(3.6, 3.0, -3.0); mini.rotation.y = -0.35; set.add(mini);
  mini.add(world.box({ size: [2.0, 3.8, 0.2], at: [0, 0, -0.11], color: '#2a1a2e' }));
  { const mc = sign(1.8, 3.5, (g, w, h) => profileCard(g, w, h, { who: 'her', name: '@JUST.MAYA' }), { px: 240, at: [0, 0, 0.01], order: 2 }); mc.material.color.setScalar(0.86); mini.add(mc); }
  const miniN = sign(1.7, 0.6, (g, w, h) => txt(g, '200', w / 2, h / 2 + 4, h * 0.8, '#5a6a8a', { stroke: '#ffffff', sw: 14 }), { px: 260, at: [0, -0.45, 0.05], order: 4 }); mini.add(miniN);
  // reactions
  const comments = [['SO CUTE', PINK], ['KING', SUN], ['ICONIC', MINT], ['LOL', SKY], ['10/10', VIO], ['MY HERO', PINK]].map(([s, c], i) => { const q = pill(1.9, 0.6, s, { at: [[-2.6, 2.6, -2.3, 2.5, -2.4, 2.4][i], [6.6, 5.6, 4.3, 3.2, 2.2, 7.4][i], -3.2], bg: c, fg: i === 1 ? INKC : '#ffffff', rim: '#ffffff', order: 6 }); set.add(q); return q; });
  const hearts = P.embers({ center: [0, 2.5, -3.2], size: [5, 1, 1.5], count: 70, rise: 2.2, life: 2.4, color: '#ff4f8b', intensity: 1.1, mote: 0.35, seed: 31 }); set.add(hearts);
  const plus = P.embers({ center: [0, 2.5, -3.0], size: [4, 1, 1], count: 60, rise: 2.6, life: 2.0, color: '#8a6bff', intensity: 1.0, mote: 0.28, seed: 33 }); set.add(plus);
  set.add(P.confetti({ at: [0, 6.5, -3], t0: T.million + 0.05, count: 140, speed: 5, gravity: 3, life: 2.0, colors: [PINK, SUN, MINT, SKY, '#ffffff'], seed: 9 }));
  set.add(P.confetti({ at: [0, 6, -3], t0: T.internet, count: 160, speed: 6, gravity: 3, life: 2.2, colors: [PINK, SUN, MINT, SKY, '#ffffff'], seed: 10 }));
  set.add(P.confetti({ at: [0, 6, -3], t0: T.follow, count: 140, speed: 5, gravity: 3, life: 2.0, colors: [VIO, SKY, '#ffffff', SUN], seed: 11 }));
  set.add(world.ambient({ sky: '#ffffff', ground: '#ffc2dd', intensity: 0.62 }));
  set.add(world.sun({ from: [4, 10, 8], to: [0, 2, -4], color: '#fff4e6', intensity: 0.3, area: 10, mapSize: 1024 }));
  set.add(world.spot({ from: [0, 9, 4], to: [0, 3, -4], color: '#ffe6f0', intensity: 0.08, angle: 40, penumbra: 0.8, mapSize: 1024 }));
  set.onUpdate((t) => {
    set.scene.children.forEach((m) => { if (m.userData.ph != null) { m.rotation.y = t * 0.6 + m.userData.ph; m.position.y += Math.sin(t * 1.2 + m.userData.ph) * 0.003; } });
    const herPhase = t > 35;
    catCard.visible = !herPhase; herCard.visible = herPhase;
    setS(nCat, !herPhase ? (t < 10 ? pop(t, T.two - 0.05, 0.35) : 1) : 0); nCat.rotation.z = bob(t, 0.03, 0.8);
    setS(nHer, herPhase && t < T.follow ? 1 : 0);
    setS(nHer2, herPhase && t >= T.follow ? pop(t, T.follow, 0.4, 3) : 0);
    PH.rotation.y = t < 4.8 ? lerp(0.25, -0.12, E.inOutSine(seg(t, 0, 4.6))) : t < 14 ? Math.sin(t * 2) * 0.05 : -0.1 + Math.sin(t) * 0.04;
    PH.position.y = 4.2 + bob(t, 0.06, 0.5);
    mini.visible = t > T.she - 0.1 && t < 4.85; setS(mini, mini.visible ? E.outBack(seg(t, T.she - 0.1, T.she + 0.3), 1.6) : 0);
    setS(miniN, t > T.hundred - 0.05 ? pop(t, T.hundred - 0.05, 0.3) : 0);
    comments.forEach((q, i) => { const t0 = T.internet + 0.05 + i * 0.25; setS(q, t > 10 && t < 13.4 ? pop(t, t0, 0.3) : 0); q.rotation.z = bob(t, 0.06, 0.9, i * 0.3); });
    hearts.object.visible = (t > 0.9 && t < 4.8) || (t > 10.4 && t < 13.4);
    plus.object.visible = t > T.follow;
  });
  return set;
}

// ---------------------------------------------------------------- SET: apartment
// cat state as a function of t: [x, y, z, yaw, face, tailAmp]
function catState(t) {
  if (t < T.sits - 0.12) return { at: [-0.9, 0.48, -2.45], yaw: 0.25, face: t > 5.5 ? 'smug' : 'neutral', loaf: true };
  if (t < 8.1) { // jump into the box
    const u = seg(t, T.sits - 0.12, T.sits + 0.38);
    const from = [-0.9, 0.48, -2.45], to = [-1.6, 0.12, 0.3];
    return { at: [lerp(from[0], to[0], u), lerp(from[1], to[1], u) + Math.sin(u * Math.PI) * 0.9, lerp(from[2], to[2], u)], yaw: 0.4, face: u < 1 ? 'wide' : 'smug', inBox: u >= 1 };
  }
  if (t < 13.3) return { at: [0.05, 0.47, 0.25], yaw: 0.35, face: t > T.off ? 'smug' : 'neutral', swipe: true };
  if (t < 39.3) return { at: [0.95, 0.95, -2.55], yaw: -0.2, face: t > 21 && t < 22.6 ? 'smug' : 'neutral', loaf: true };   // on the sofa arm
  return { at: [-1.6, 0.62, 0.3], yaw: 0.35, face: 'smug', crown: true };   // king of the box
}
function apartment() {
  const set = new Set3D({
    background: '#f7d9c4', fog: { color: '#f7d9c4', density: 0.02 },
    grade: { vignette: 0.28, vignetteColor: '#6a3a2a', saturation: 1.08, contrast: 1.03 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#fffaf4',
  });
  const W = 8, H = 4, D = 8;
  set.add(world.room({ w: W, h: H, d: D, wall: { map: world.paintedTexture({ base: '#f6cdb8', count: 260, seed: 4 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#c98d5a', planks: 5 }), tile: 2 }, ceiling: { color: '#fff0e4' }, open: ['front'] }));
  const BZ = -D / 2;
  // window with sky
  set.add(sign(2.2, 1.6, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8fd3ff'); gr.addColorStop(1, '#e6f6ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#ffffff'; for (const [x, y] of [[0.3, 0.3], [0.7, 0.45]]) { g.beginPath(); g.arc(w * x, h * y, 30, 0, 7); g.arc(w * x + 34, h * y + 6, 24, 0, 7); g.fill(); } g.fillStyle = '#fff8f0'; g.fillRect(w / 2 - 8, 0, 16, h); g.fillRect(0, h / 2 - 8, w, 16); g.lineWidth = 22; g.strokeStyle = '#fff8f0'; g.strokeRect(0, 0, w, h); }, { px: 220, at: [-1.9, 2.3, BZ + 0.03], order: 1 }));
  // rug
  set.add(world.quad({ size: [3.6, 2.6], at: [0, 0.012, -0.4], rot: [-Math.PI / 2, 0, 0], material: world.flat({ map: world.drawnTexture(256, 192, (g, w, h) => { g.fillStyle = '#5cc8b0'; rr(g, 0, 0, w, h, 40); g.fill(); g.strokeStyle = '#fff6ea'; g.lineWidth = 8; rr(g, 16, 16, w - 32, h - 32, 30); g.stroke(); }) }) }));
  // sofa
  const SOFA = '#3aa6a0';
  set.add(world.box({ size: [2.6, 0.42, 0.9], at: [0, 0.21, -2.6], color: SOFA }));
  set.add(world.box({ size: [2.6, 0.7, 0.25], at: [0, 0.6, -3.08], color: '#2f8f8a' }));
  for (const s of [-1, 1]) set.add(world.box({ size: [0.25, 0.62, 0.9], at: [s * 1.3, 0.31, -2.6], color: '#2f8f8a' }));
  set.add(world.box({ size: [0.5, 0.35, 0.12], at: [0.6, 0.6, -2.85], color: '#ffc93c' }));
  // coffee table + cup
  set.add(world.box({ size: [1.3, 0.06, 0.75], at: [0.25, 0.44, 0.2], color: '#8a5a3a' }));
  for (const [x, z] of [[-0.35, -0.1], [0.85, -0.1], [-0.35, 0.5], [0.85, 0.5]]) set.add(world.box({ size: [0.06, 0.42, 0.06], at: [x, 0.21, z], color: '#6a4026' }));
  const cupG = new THREE.Group(); set.add(cupG);
  const cupM = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.06, 0.14, 16), toon('#ffffff')); cupM.position.y = 0.07; cupG.add(cupM);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.012, 6, 12), toon('#ffffff')); handle.position.set(0.08, 0.08, 0); cupG.add(handle);
  const coffee = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), toon('#6a3a1a')); coffee.rotation.x = -Math.PI / 2; coffee.position.y = 0.13; cupG.add(coffee);
  ink(cupG, 0.01);
  const splash = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), toon('#7a4a2a')); splash.rotation.x = -Math.PI / 2; splash.position.set(0.85, 0.015, 0.75); set.add(splash);
  set.add(fx.burst({ at: [0.85, 0.08, 0.75], t0: T.table, count: 30, speed: 2, gravity: 6, life: 0.7, color: '#8a5a3a', mote: 0.05, intensity: 0.9, dir: [0, 1, 0], cone: 1, seed: 5 }));
  // cardboard box
  const BOX = [-1.6, 0, 0.3];
  const boxG = new THREE.Group(); boxG.position.set(...BOX); set.add(boxG);
  const card = toon('#c8935a');
  boxG.add(world.box({ size: [0.7, 0.04, 0.6], at: [0, 0.02, 0], material: card }));
  for (const [sx, sz, x, z] of [[0.7, 0.04, 0, 0.3], [0.7, 0.04, 0, -0.3], [0.04, 0.6, 0.35, 0], [0.04, 0.6, -0.35, 0]]) boxG.add(world.box({ size: [sx, 0.45, sz], at: [x, 0.225, z], material: card }));
  for (const [x, z, ry] of [[0, 0.42, 0.5], [0, -0.42, -0.5]]) { const f = world.box({ size: [0.7, 0.02, 0.25], at: [x, 0.47, z], material: toon('#b8834a') }); f.rotation.x = ry; boxG.add(f); }
  ink(boxG, 0.012);
  // tripod + phone (faces the sofa)
  const TRI = new THREE.Group(); TRI.position.set(1.4, 0, 1.4); TRI.rotation.y = -0.45; set.add(TRI);
  for (const a of [0, 2.1, 4.2]) { const l = world.box({ size: [0.03, 1.2, 0.03], at: [Math.sin(a) * 0.18, 0.58, Math.cos(a) * 0.18], color: '#2a2a32' }); l.rotation.set(Math.cos(a) * 0.2, 0, -Math.sin(a) * 0.2); TRI.add(l); }
  TRI.add(world.box({ size: [0.04, 0.3, 0.04], at: [0, 1.25, 0], color: '#2a2a32' }));
  TRI.add(world.box({ size: [0.24, 0.42, 0.03], at: [0, 1.45, 0], color: '#1a1a22' }));
  const rec = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), neon(RED, 1.2)); rec.position.set(0.08, 1.62, -0.02); TRI.add(rec);
  // plant + shelf + WANTED poster
  set.add(world.box({ size: [0.35, 0.4, 0.35], at: [2.6, 0.2, -3.3], color: '#e07a5f' }));
  for (let i = 0; i < 6; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), toon('#4caf6a')); lf.scale.set(0.5, 1.2, 0.5); lf.position.set(2.6 + Math.sin(i) * 0.16, 0.75 + (i % 3) * 0.12, -3.3 + Math.cos(i) * 0.16); lf.rotation.z = Math.sin(i) * 0.5; set.add(lf); }
  set.add(world.box({ size: [1.3, 0.06, 0.3], at: [2.2, 1.9, BZ + 0.15], color: '#8a5a3a' }));
  const frames = [[1.75, '#ffb36b'], [2.15, '#9ad8ff'], [2.55, '#ffd0e4']].map(([x, c]) => set.add(world.box({ size: [0.28, 0.34, 0.04], at: [x, 2.1, BZ + 0.12], color: c })));
  void frames;
  const wanted = sign(0.85, 1.1, (g, w, h) => { g.fillStyle = '#f6e3b4'; g.fillRect(0, 0, w, h); g.lineWidth = 10; g.strokeStyle = '#7a4a2a'; g.strokeRect(8, 8, w - 16, h - 16); txt(g, 'WANTED', w / 2, h * 0.13, fit(g, 'WANTED', h * 0.12, w * 0.8), '#7a2a1a', { font: 'Georgia, serif', weight: 700 }); g.save(); g.translate(w * 0.15, h * 0.2); drawCatFace(g, w * 0.7, h * 0.55, 'smug'); g.restore(); txt(g, 'CUP CRIMES', w / 2, h * 0.86, fit(g, 'CUP CRIMES', h * 0.09, w * 0.8), '#7a2a1a'); }, { px: 260, at: [1.6, 2.9, BZ + 0.04], order: 3 }); set.add(wanted);
  // topic cards (floating)
  const topics = [['CHAOTIC MORNINGS', SUN, INKC, T.chaotic], ['VET VISITS', SKY, INKC, T.vet], ['CRIMES', RED, '#ffffff', T.crime]].map(([s, bg, fg, t0], i) => { const q = pill(1.25, 0.34, s, { at: [[0.35, 0.6, 0.4][i], [2.6, 2.2, 1.8][i], -2.0], bg, fg, rim: '#ffffff', order: 6 }); q.userData.t0 = t0; set.add(q); return q; });
  const qmark = sign(0.6, 0.8, (g, w, h) => txt(g, '?', w / 2, h / 2 + 6, h * 0.8, VIO, { stroke: '#ffffff', sw: 16 }), { px: 260, at: [-0.45, 1.75, -2.1], order: 6 }); set.add(qmark);
  const haha = ['HA!', 'HAHA'].map((s, i) => { const q = pill(0.55, 0.24, s, { at: [[-0.4, 0.38][i], [1.75, 1.95][i], -2.2], bg: SUN, fg: INKC, rim: '#ffffff', order: 6 }); set.add(q); return q; });
  // end: question + CTA (above the box king)
  const ask = pill(1.55, 0.3, "WHO'S THE MAIN CHARACTER?", { at: [-1.28, 2.0, -0.05], rot: [0, 0.35, 0], bg: VIO, fg: '#ffffff', rim: '#ffffff', order: 7 }); set.add(ask);
  const cta = sign(1.25, 0.42, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, h * 0.3); g.fillStyle = PINK; g.fill(); g.lineWidth = 10; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, 'COMMENT CAT', w / 2, h / 2 + 3, fit(g, 'COMMENT CAT', h * 0.5, w * 0.84), '#ffffff'); }, { px: 300, at: [-1.28, 1.62, -0.02], rot: [0, 0.35, 0], order: 7 }); set.add(cta);
  // the cat
  const kitty = cat(); set.add(kitty);
  set.add(fx.burst({ at: [-1.6, 0.6, 0.3], t0: T.sits + 0.38, count: 26, speed: 1.6, gravity: 4, life: 0.6, color: '#e8c08a', mote: 0.04, intensity: 0.9, dir: [0, 1, 0], cone: 1, seed: 7 }));
  set.add(fx.burst({ at: [-1.6, 0.9, 0.3], t0: T.key + 0.05, count: 50, speed: 2.2, gravity: 2, life: 0.9, color: '#ffe2a0', mote: 0.04, intensity: 1.3, dir: [0, 1, 0], cone: 1.4, seed: 15 }));
  // magic moment: the real ShifuCut app on a phone floating in front of the sofa (BRIEF_APP.md)
  const catPreview = (g, x, y, w, h, tt) => {
    A.creatorPreview(g, x, y, w, h, tt, { hair: '#6a3a24', shirt: '#ff7a8a', room: '#f6cdb8' });
    g.save(); g.translate(x + w * 0.0, y + h * 0.55); drawCatFace(g, w * 0.36, w * 0.36, 'smug'); g.restore();
  };
  const ph = A.appPhone({ w: 0.8, at: PH_CLOSE, opts: { name: 'Maya', title: 'Cat stories', preview: catPreview, length: 38, rawLength: 214 }, script: [
    { t: 26.6, screen: 'home', dur: 1.3, opts: { count: 3, saved: '0 h 12 m' } },
    { t: T.shifu, screen: 'editor', dur: 4.3, opts: { hook: 'NOT A CAT. A LANDLORD.', hookLabel: 'HOOK', fillers: ['um', 'uh', 'like', 'so', 'um'], words: ['he', 'is', 'a', 'landlord'], cuts: 47 } },
    { t: T.became, screen: 'export', dur: 1.0, opts: { hook: 'A LANDLORD', doneText: 'Posted' } },
  ] });
  set.add(ph.group);
  set.add(fx.burst({ at: [0.45, 1.75, 0.15], t0: T.cut + 0.05, count: 40, speed: 2.0, gravity: 5, life: 0.8, color: '#ff5470', mote: 0.035, intensity: 0.9, dir: [1, 0.3, 0.6], cone: 0.9, seed: 51 }));
  // light
  set.add(world.ambient({ sky: '#fff4ea', ground: '#e8b89a', intensity: 0.6 }));
  set.add(world.sun({ from: [-4, 7, 5], to: [0, 0, -1], color: '#fff0dc', intensity: 0.32, area: 7, mapSize: 1024 }));
  set.add(world.spot({ from: [-1.9, 2.6, -3.5], to: [0.2, 0, 0], color: '#ffe8c8', intensity: 0.12, angle: 45, penumbra: 0.8, mapSize: 1024 }));
  set.add(fx.dust({ center: [0, 2, -1], size: [5, 2.5, 4], count: 40, color: '#fff4dc', mote: 0.025, intensity: 1.0 }));

  set.onUpdate((t) => {
    // cat
    const s = catState(t);
    kitty.position.set(...s.at); kitty.rotation.y = s.yaw;
    const { head, legs, tail, body, crown } = kitty.userData;
    catFace(kitty, s.face);
    head.rotation.set(s.loaf ? 0.1 : 0, Math.sin(t * 0.8) * 0.15, s.loaf ? Math.sin(t * 0.6) * 0.08 : 0);
    legs.forEach((l, i) => { l.visible = !s.loaf || i < 2; l.rotation.x = 0; });
    body.scale.set(1, s.loaf ? 0.75 : 0.85, 1.25);
    tail.rotation.y = Math.sin(t * 2.2) * 0.35; tail.rotation.x = 0;
    if (s.swipe) { const a = seg(t, T.cup - 0.35, T.cup), b = seg(t, T.cup, T.cup + 0.18); legs[1].rotation.x = -1.4 * E.outCubic(a) * (1 - b * 0.4); legs[1].rotation.z = 0.9 * E.inOutCubic(b); head.rotation.y = -0.35; }
    crown.visible = !!s.crown; if (s.crown) crown.scale.setScalar(pop(t, T.main - 0.05, 0.35));
    kitty.visible = !(s.inBox && false);
    // cup: on the table, swiped at "cup", off the edge, lands at "table"
    const CUP0 = [0.45, 0.47, 0.3];
    const fly = seg(t, T.cup + 0.05, T.table);
    if (t < T.cup + 0.05 || t > 13.3) { cupG.position.set(...CUP0); cupG.rotation.set(0, 0, 0); cupG.visible = t < 13.3 || t > 39.3; }
    else { const u = fly; cupG.visible = true; cupG.position.set(lerp(CUP0[0], 0.85, u), Math.max(0.02, CUP0[1] + 0.25 * Math.sin(u * Math.PI) - 0.5 * u * u), lerp(CUP0[2], 0.75, u)); cupG.rotation.set(u * 2.2, 0, -u * 3.2 - (t > T.table ? 0.3 : 0)); if (t > T.table) { cupG.position.y = 0.06; cupG.rotation.set(0, 0.4, Math.PI / 2); } }
    splash.visible = t > T.table && t < 13.3; splash.scale.setScalar(E.outBack(seg(t, T.table, T.table + 0.3), 1.5));
    // box squash when the cat lands
    const [sx, sy] = P.squash(t, T.sits + 0.38, -0.25, 3.5); boxG.scale.set(sx, sy, sx);
    // phone REC
    rec.visible = t > 15.3 && t < 26.6; TRI.visible = t > 13.3;
    // overlays
    topics.forEach((q) => { setS(q, t > 17.7 && t < 22.6 ? pop(t, q.userData.t0 - 0.05, 0.3) : 0); q.rotation.z = bob(t, 0.04, 0.8, q.userData.t0); });
    setS(wanted, t > 20.6 && t < 39.3 ? (t < T.crime - 0.05 ? 0 : pop(t, T.crime - 0.05, 0.35)) : 0);
    setS(qmark, t > T.forgot - 0.05 && t < 26.6 ? pop(t, T.forgot - 0.05, 0.3) : 0); qmark.rotation.z = bob(t, 0.12, 1.3);
    haha.forEach((q, i) => setS(q, t > 23.6 && t < 24.7 ? pop(t, T.laughed + i * 0.2, 0.25) : 0));
    setS(ask, t > 39.3 ? pop(t, T.main - 0.05, 0.35) : 0); ask.rotation.z = bob(t, 0.02, 0.7);
    setS(cta, t > 39.3 ? pop(t, T.key - 0.03, 0.36) : 0);
    // app phone: small beside Maya on "dropped", then centred for the close-ups
    const pv = t > 26.5 && t < 35.72; ph.group.visible = pv;
    if (pv) {
      ph.tick(t);
      if (t < T.shifu - 0.02) { ph.group.position.set(0.95, 1.45, -0.5); ph.group.rotation.set(0, -0.22, 0); setS(ph.group, 0.8 * E.outBack(seg(t, 26.6, 26.95), 1.6)); }
      else { ph.group.position.set(PH_CLOSE[0], PH_CLOSE[1] + bob(t, 0.015, 0.5), PH_CLOSE[2]); ph.group.rotation.set(0, 0, bob(t, 0.01, 0.4)); setS(ph.group, 1); }
    }
  });
  return set;
}

// ---------------------------------------------------------------- shots (merged per scene: warm-up renders one frame per shot)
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
        A.track.push({ t: i === 0 ? x.start - 0.2 : x.start, at: a.at, face: a.face, visible: true });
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
const MAYA = [0, 0, -2.45];   // on the sofa
const sitTalk = (t0, t1) => P.loop({ t0, t1, poses: [['sit', { headTilt: 6 }], ['sit', { armR: [40, 60, 70, 70], headTilt: -4 }], ['sit', { armL: [40, 60, 70, 70], headNod: 4 }]], every: 7 });

export default defineVideo({
  cast: {
    maya: { size: 0.5, body: { color: '#ff7a8a', pattern: 'stripes', accent: '#ffffff', count: 3 }, hair: { style: 'long', color: '#6a3a24' }, expr: 'happy' },
  },
  sets: { feed, apartment },

  shots: merge([
    // ---- A. FEED: the cat is famous, she is not
    cut({ id: 'hook', set: 'feed', start: 0,
      camera: [{ t: 0, pos: [1.8, 3.4, 6.4], look: [0, 3.9, -4], fov: 60, push: 0.08, arc: -3 }],
      update: P.camFx({ punch: [[0.02, 0.06, 0.2], [T.million, 0.1, 0.25]], hits: [T.million], hitAmp: 0.04 }),
    }),
    cut({ id: 'her', set: 'feed', start: 2.85,
      camera: [{ t: 2.8, pos: [-1.4, 3.4, 8.6], look: [1.6, 3.4, -3.5], fov: 60, push: 0.05, arc: 3 }],
      update: P.camFx({ punch: [[T.hundred, 0.1, 0.25]], dutch: (t) => -4 * E.inOutSine(seg(t, 3.8, 4.4)) }),
    }),
    // ---- B. APARTMENT: the cat does nothing, box, cup
    cut({ id: 'lazy', set: 'apartment', start: 4.8,
      camera: [{ t: 4.7, pos: [-0.1, 1.0, 0.1], look: [-0.9, 0.7, -2.45], fov: 50, push: 0.06, arc: 3 }],
      update: P.camFx({ punch: [[T.nothing, 0.08, 0.3]] }),
    }),
    cut({ id: 'box', set: 'apartment', start: 6.5,
      camera: [{ t: 6.4, pos: [-0.6, 1.4, 2.6], look: [-1.3, 0.6, -0.4], fov: 54, push: 0.05, arc: -2 }],
      update: P.camFx({ hits: [T.sits + 0.38], hitAmp: 0.04, punch: [[T.box, 0.08, 0.2]] }),
    }),
    cut({ id: 'cup', set: 'apartment', start: 8.2,
      camera: [{ t: 8.1, pos: [1.7, 1.15, 2.9], look: [0.4, 0.6, 0.35], fov: 50, push: 0.06, arc: 2 }],
      update: P.camFx({ hits: [T.table], hitAmp: 0.08, punch: [[T.cup, 0.06, 0.15]] }),
    }),
    // ---- C. FEED: internet loses its mind
    cut({ id: 'internet', set: 'feed', start: 10.45,
      camera: [{ t: 10.4, pos: [0, 3.8, 9.0], look: [0, 4.4, -4], fov: 60, push: 0.08, arc: 2 }],
      update: P.camFx({ shake: 0.012, dutch: (t) => 5 * Math.sin(t * 2), punch: [[T.mind, 0.1, 0.25]] }),
    }),
    // ---- D. APARTMENT: she tries something, talks to camera, ShifuCut
    cut({ id: 'idea', set: 'apartment', start: 13.36,
      camera: [{ t: 13.3, pos: [1.3, 1.3, 1.0], look: [0, 0.95, -2.45], fov: 52, push: 0.05, arc: -2 }],
      update: P.camFx({ punch: [[T.something, 0.08, 0.2]] }),
      actors: { maya: { at: MAYA, face: 0, track: [{ t: 13.2, pose: ['sit', { headNod: -10 }], expr: 'sad' }, { t: T.tried, pose: ['sit', { armR: [30, 70, 150, 60], headTilt: 10 }], expr: 'suspicious' }, { t: T.something, pose: ['sit', { armR: [150, 0, 172, 0], headTilt: -6 }], expr: 'excited' }] } },
    }),
    cut({ id: 'talk', set: 'apartment', start: 15.3,
      camera: [{ t: 15.2, pos: [0.35, 1.55, 2.3], look: [0.05, 0.95, -2.4], fov: 50, push: 0.05, arc: 1 }],
      update: P.camFx({ punch: [[T.camera, 0.06, 0.2]] }),
      actors: { maya: { at: MAYA, face: 0, track: [{ t: 15.2, pose: 'sit', expr: 'happy' }, ...sitTalk(15.6, 17.8)], talk: [[15.4, 17.6]] } },
    }),
    cut({ id: 'topics', set: 'apartment', start: 17.8,
      camera: [{ t: 17.7, pos: [-0.9, 1.6, 2.6], look: [0.15, 1.5, -1.6], fov: 54, push: 0.04, arc: 2.5 },
        { t: 20.6, frames: 14, pos: [0.9, 1.7, 2.2], look: [0.4, 1.7, -2.6], fov: 52, push: 0.05, arc: -2, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.chaotic, 0.04, 0.15], [T.vet, 0.04, 0.15], [T.crime, 0.06, 0.15]] }),
      actors: { maya: { at: MAYA, face: 0, track: [...sitTalk(17.7, 22.6)], talk: [[17.9, 22.5]] } },
    }),
    cut({ id: 'ramble', set: 'apartment', start: 22.6,
      camera: [{ t: 22.5, pos: [-0.6, 1.35, 1.4], look: [0, 1.15, -2.45], fov: 50, push: 0.06, arc: 3 }],
      update: P.camFx({ punch: [[T.laughed, 0.05, 0.2], [T.forgot, 0.06, 0.2]], dutch: (t) => (t > T.forgot ? 6 : 0) }),
      actors: { maya: { at: MAYA, face: 0, track: [...sitTalk(22.5, 23.8), ...P.loop({ t0: 23.8, t1: 24.75, poses: [['sit', { lean: -8, headNod: -12 }], ['sit', { lean: 4, headNod: 8 }]], every: 3, exprs: ['happy', 'excited'] }), { t: T.forgot, pose: ['sit', { armR: [30, 70, 150, 60], headTilt: 12 }], expr: 'worried' }], talk: [[22.8, 25.9]] } },
    }),
    cut({ id: 'drop', set: 'apartment', start: 26.55,
      camera: [{ t: 26.5, pos: [0.5, 1.45, 3.4], look: [0.35, 1.2, -1.2], fov: 54, push: 0.05, arc: 1.5 }],
      update: P.camFx({ punch: [[T.dropped, 0.06, 0.2]] }),
      actors: { maya: { at: MAYA, face: 0, track: [{ t: 26.4, pose: ['sit', { headNod: -6 }], expr: 'neutral' }, { t: T.dropped, pose: ['sit', { armR: [120, 0, 150, 0], headNod: -4 }], expr: 'excited' }] } },
    }),
    // close: the editor screen, phone face-on in the upper 2/3 of the frame (timeline + hook above the caption band)
    cut({ id: 'app', set: 'apartment', start: T.shifu - 0.02,
      camera: [{ t: T.shifu - 0.05, pos: [0.25, 1.56, 3.4], look: [0, 1.56, 0.2], fov: 48, push: 0.015, arc: -0.8 }],
      update: P.camFx({ punch: [[T.shifu, 0.05, 0.2]] }),
      actors: { maya: { at: MAYA, face: 0, track: [{ t: 27.8, pose: ['sit', { armL: [120, 0, 150, 0], armR: [120, 0, 150, 0], headNod: -8 }], expr: 'surprised' }] } },
    }),
    cut({ id: 'snip', set: 'apartment', start: 29.9,
      camera: [{ t: 29.85, pos: [-0.4, 1.56, 3.35], look: [0, 1.56, 0.2], fov: 48, push: 0.02, arc: 0.8 }],
      update: P.camFx({ hits: [T.cut], hitAmp: 0.04, punch: [[T.cut, 0.05, 0.15]] }),
      actors: { maya: { at: MAYA, face: 0, track: [{ t: 29.8, pose: ['sit', { headNod: -8 }], expr: 'surprised' }] } },
    }),
    cut({ id: 'quote', set: 'apartment', start: 31.85,
      camera: [{ t: 31.8, pos: [0.4, 1.56, 3.4], look: [0, 1.56, 0.2], fov: 48, push: 0.015, arc: -0.8 },
        { t: T.landlord - 0.2, frames: 14, pos: [-0.3, 1.56, 3.4], look: [0, 1.56, 0.2], fov: 48, push: 0.015, arc: 0.8, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.he, 0.05, 0.2], [T.landlord, 0.05, 0.2]] }),
      actors: { maya: { at: MAYA, face: 0, track: [{ t: 31.8, pose: ['sit', { headNod: -8 }], expr: 'excited' }] } },
    }),
    cut({ id: 'posted', set: 'apartment', start: T.became - 0.02,
      camera: [{ t: T.became - 0.05, pos: [0.25, 1.6, 3.9], look: [0.1, 1.5, -1.0], fov: 54, push: 0.05, arc: -1.5 }],
      update: P.camFx({ hits: [T.hook], hitAmp: 0.04 }),
      actors: { maya: { at: MAYA, face: 0, track: [{ t: 34.3, pose: ['sit', { armR: [150, 0, 172, 0], headTilt: -6 }], expr: 'excited' }] } },
    }),
    // ---- E. FEED: people follow her
    cut({ id: 'follow', set: 'feed', start: 35.7,
      camera: [{ t: 35.6, pos: [-0.8, 3.6, 7.6], look: [0, 4.0, -4], fov: 60, push: 0.08, arc: -2.5 }],
      update: P.camFx({ punch: [[T.follow, 0.1, 0.25]], hits: [T.follow], hitAmp: 0.04 }),
    }),
    // ---- F. APARTMENT: the main character, CTA
    cut({ id: 'king', set: 'apartment', start: 39.35,
      camera: [{ t: 39.3, pos: [-0.2, 1.5, 4.6], look: [-1.4, 1.3, 0.1], fov: 52, push: 0.05, arc: -2 }],
      update: P.camFx({ punch: [[T.main, 0.08, 0.25]], hits: [T.key + 0.1], hitAmp: 0.03 }),
    }),
  ], [0, 4.8, 10.45, 13.36, 35.7, 39.35]),

  fx: [
    fx.flash({ t: T.million, frames: 3, strength: 0.22, bloom: 0.3, color: '#ffe0f0' }),
    fx.flash({ t: T.cut, frames: 3, strength: 0.2, bloom: 0.3, color: '#ffd0d0' }),
    fx.flash({ t: T.hook, frames: 3, strength: 0.22, bloom: 0.3, color: '#ffe8c0' }),
    fx.flash({ t: T.key, frames: 4, strength: 0.25, bloom: 0.3, color: '#ffe6b0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.3,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 41.5, gainDb: 0 }] },
    sfx: [
      { t: 0.02, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.million, file: 'audio/sparkle.wav', peakDb: -16 },
      { t: T.million + 0.05, file: 'audio/hit.wav', peakDb: -16 },
      { t: 2.85, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.hundred, file: 'audio/fail.wav', peakDb: -16 },
      { t: 4.8, file: 'audio/whoosh.wav', peakDb: -22 },
      { t: T.sits, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.sits + 0.38, file: 'audio/thud.wav', peakDb: -16 },
      { t: T.cup - 0.05, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.table, file: 'audio/punch.wav', peakDb: -13 },
      { t: 10.45, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.internet + 0.05, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.internet + 0.3, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.internet + 0.55, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.internet + 0.8, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.internet + 1.05, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.internet + 1.3, file: 'audio/pop.wav', peakDb: -21 },
      { t: 13.36, file: 'audio/whoosh.wav', peakDb: -22 },
      { t: T.something, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.talked, file: 'audio/shutter.wav', peakDb: -20 },
      { t: T.chaotic, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.vet, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.crime, file: 'audio/hit.wav', peakDb: -17 },
      { t: T.laughed, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.forgot, file: 'audio/click.wav', peakDb: -20 },
      { t: T.shifu, file: 'audio/poof.wav', peakDb: -17 },
      { t: T.rambling, file: 'audio/click.wav', peakDb: -20 },
      { t: T.cut, file: 'audio/snip.wav', peakDb: -13 },
      { t: T.cut + 0.1, file: 'audio/poof.wav', peakDb: -20 },
      { t: T.line, file: 'audio/ding.wav', peakDb: -17 },
      { t: T.he, file: 'audio/pop.wav', peakDb: -19 },
      { t: T.became, file: 'audio/swoosh.wav', peakDb: -19 },
      { t: T.hook, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.hook + 0.3, file: 'audio/pop.wav', peakDb: -21 },
      { t: 35.7, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.follow, file: 'audio/sparkle.wav', peakDb: -16 },
      { t: 39.35, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.main, file: 'audio/bell.wav', peakDb: -17 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -12 },
      { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
