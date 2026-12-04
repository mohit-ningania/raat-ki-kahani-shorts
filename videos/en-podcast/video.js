// "The forty seconds" (keyword PODCAST). English VO, 38.2 s. Built on ../_pro/pro.js, follows ../_pro/QUALITY.md.
// Original story: two friends record a two-hour podcast nobody listens to. Hidden inside is one golden
// forty-second moment. ShifuCut finds it, cuts the ums and the cross talk, puts the punchline first, adds
// captions; that one clip beats every episode combined.
//   node engine/render.mjs videos/en-podcast --snap 0.3,2,5
import { defineVideo, Set3D, world, fx, orbit, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, win, seg, E, setS, bob, sign, neonText, neonFrame, halo, glowQuad, txt, rr, fit, toon, neon, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json)
const T = {
  friends: 0.32, recorded: 0.8, two: 1.36, hour: 1.68, podcast: 2.0, nobody: 3.36, listened: 3.84, not: 4.72, one: 5.2, person: 5.52,
  but: 6.64, hidden: 6.8, somewhere: 7.2, those: 7.96, two2: 8.16, hours: 8.4, was: 9.12, forty: 9.64, second: 9.92, moment: 10.32,
  when: 11.24, said: 11.96, something: 12.28, nobody2: 12.64, ever: 13.52, heard: 13.84, before: 14.08,
  who: 15.12, time: 15.6, find: 16.0, forty2: 16.4, seconds: 16.8, two3: 17.44, hours2: 17.6,
  they: 18.64, dropped: 18.8, whole: 19.28, episode: 19.52, into: 20.16, shifu: 20.4,
  it: 21.52, found: 21.76, moment2: 22.16, cut1: 22.88, ums: 23.2, cut2: 23.84, cross: 24.08, talk: 24.48,
  put: 25.04, punchline: 25.28, first: 25.92, added: 26.96, captions: 27.28,
  they2: 28.32, posted: 28.68, clip: 29.52, and: 30.2, got: 30.52, more: 30.76, views: 30.96, every: 31.68, episode2: 32.08, combined: 32.56,
  your: 33.68, best: 33.92, forty3: 34.24, seconds2: 34.56, already: 35.28, recorded2: 35.76, comment: 36.92, key: 37.28, end: 38.24,
};

const RED = '#ff3b4a', GREEN = '#2fd16f', YEL = '#ffd23f', GOLD = '#ffb020', VIO = '#7c5cff', PINK = '#ff2bd6', CYAN = '#20e3ff', ORANGE = '#ff8a3d', INKC = '#141428';
const PUNCH = ['I FAILED MY DRIVING TEST.', '...IN A BOAT.'];

// ---------------------------------------------------------------- 2D drawings
function drawHead(g, cx, cy, R, { body = ORANGE, hair = '#2b1a12', mood = 'happy' } = {}) {
  g.lineWidth = Math.max(5, R * 0.09); g.strokeStyle = INKC; g.lineJoin = 'round';
  g.fillStyle = body; rr(g, cx - R * 1.15, cy + R * 0.78, R * 2.3, R * 1.5, R * 0.6); g.fill(); g.stroke();
  g.fillStyle = '#fbf3ea'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = hair; g.beginPath(); g.arc(cx, cy - R * 0.08, R * 1.02, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.fillStyle = INKC; g.strokeStyle = INKC; g.lineCap = 'round';
  for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * R * 0.34, cy + R * 0.05, R * 0.1, 0, 7); g.fill(); }
  g.lineWidth = Math.max(5, R * 0.09); g.beginPath();
  if (mood === 'happy') g.arc(cx, cy + R * 0.3, R * 0.32, 0.15 * Math.PI, 0.85 * Math.PI);
  else { g.moveTo(cx - R * 0.25, cy + R * 0.5); g.lineTo(cx + R * 0.25, cy + R * 0.5); }
  g.stroke();
}
function card(w, h, bg, fg, label, { at = [0, 0, 0], sub, rim = '#e4e4ee', order = 4 } = {}) {
  if (fg === '#ffffff') fg = '#ebebf2';
  return sign(w, h, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, H * 0.16); g.fillStyle = rim; g.fill();
    rr(g, 18, 18, W - 36, H - 36, H * 0.13); g.fillStyle = bg; g.fill();
    if (sub) { txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.42, W * 0.84), fg); txt(g, sub, W / 2, H * 0.76, fit(g, sub, H * 0.2, W * 0.8), fg); }
    else txt(g, label, W / 2, H / 2 + 4, fit(g, label, H * 0.55, W * 0.84), fg);
  }, { px: Math.max(240, 120 / h), at, order });
}
function bubble(w, h, label, { bg = '#f2f2f6', fg = INKC, at = [0, 0, 0], order = 5, flip = false } = {}) {
  return sign(w, h, (g, W, H) => {
    const tx = flip ? W * 0.7 : W * 0.3;
    g.fillStyle = INKC; rr(g, 4, 4, W - 8, H * 0.8 - 4, H * 0.3); g.fill();
    g.beginPath(); g.moveTo(tx - W * 0.08, H * 0.7); g.lineTo(tx - W * 0.04, H - 4); g.lineTo(tx + W * 0.1, H * 0.7); g.fill();
    g.fillStyle = bg; rr(g, 14, 14, W - 28, H * 0.8 - 24, H * 0.26); g.fill();
    g.beginPath(); g.moveTo(tx - W * 0.05, H * 0.72); g.lineTo(tx - W * 0.02, H - 18); g.lineTo(tx + W * 0.07, H * 0.72); g.fill();
    txt(g, label, W / 2, H * 0.4, fit(g, label, H * 0.42, W * 0.82), fg);
  }, { px: 260, at, order });
}
function reel(g, w, h, hook) {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2a1a5a'); gr.addColorStop(1, '#7c3aa0'); g.fillStyle = gr; rr(g, 0, 0, w, h, w * 0.08); g.fill();
  drawHead(g, w * 0.3, h * 0.52, w * 0.13, { body: ORANGE });
  drawHead(g, w * 0.7, h * 0.52, w * 0.13, { body: '#2fb3a0', hair: '#5a2a1a' });
  if (hook) { rr(g, w * 0.06, h * 0.07, w * 0.88, h * 0.2, 24); g.fillStyle = INKC; g.fill(); hook.forEach((s, i) => txt(g, s, w / 2, h * (0.13 + i * 0.075), fit(g, s, h * 0.055, w * 0.8), i ? GOLD : '#ffffff')); }
  rr(g, w * 0.12, h * 0.76, w * 0.76, h * 0.08, 18); g.fillStyle = '#ffffff'; g.fill(); g.fillStyle = INKC; let x = w * 0.18; [0.2, 0.14, 0.24].forEach((ww) => { rr(g, x, h * 0.785, w * ww, h * 0.03, 8); g.fill(); x += w * (ww + 0.04); });
  g.lineWidth = 10; g.strokeStyle = '#ffffff'; rr(g, 5, 5, w - 10, h - 10, w * 0.07); g.stroke();
}

// ---------------------------------------------------------------- SET: studio (desk, mics, ON AIR) + empty audience at x 20
const H1 = [-0.55, 0, -0.55], H2 = [0.55, 0, -0.55], AX = 20;
function studio() {
  const set = new Set3D({
    background: '#141024', fog: { color: '#1c1630', density: 0.03 },
    grade: { vignette: 0.36, vignetteColor: '#06040e', saturation: 1.1, contrast: 1.04 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#fff4ec',
  });
  set.add(world.room({ w: 8, h: 3.6, d: 7, wall: { map: world.paintedTexture({ base: '#33264a', count: 200, seed: 31 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#5a3a2a', planks: 5 }), tile: 2.2 }, ceiling: { color: '#1a1428' }, open: ['front'] }));
  // acoustic foam panels
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const x = -2.75 + c * 1.1, y = 1.3 + r * 0.72; if (Math.abs(x) < 0.7 && r === 2) continue; set.add(world.box({ size: [1.0, 0.64, 0.08], at: [x, y, -3.42], color: (r + c) % 2 ? '#3e2a5e' : '#2c1f46' })); }
  const onAir = neonText('ON AIR', { w: 1.6, h: 0.55, color: RED, at: [0, 2.85, -3.33], intensity: 0.85 }); set.add(onAir);
  set.add(world.box({ size: [1.7, 0.62, 0.04], at: [0, 2.85, -3.37], color: '#1a0a10' }));
  // desk, stools, mics, laptop
  set.add(world.box({ size: [2.0, 0.06, 0.8], at: [0, 0.76, 0.0], color: '#7a4a2a' }));
  set.add(world.box({ size: [1.9, 0.7, 0.06], at: [0, 0.38, 0.35], color: '#5a3420' }));
  set.add(sign(1.6, 0.45, (g, w, h) => { g.fillStyle = '#4a2a1a'; g.fillRect(0, 0, w, h); txt(g, 'THE 2 HOUR SHOW', w / 2, h / 2 + 2, fit(g, 'THE 2 HOUR SHOW', h * 0.42, w * 0.86), GOLD); }, { px: 240, at: [0, 0.45, 0.39], order: 2 }));
  for (const p of [H1, H2]) { set.add(world.box({ size: [0.4, 0.05, 0.4], at: [p[0], 0.4, p[2]], color: '#20202a' })); set.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.38, 10), toon('#20202a')).translateX(p[0]).translateY(0.19).translateZ(p[2])); }
  for (const s of [-1, 1]) {
    const m = new THREE.Group(); m.position.set(s * 0.2, 0.79, -0.05); set.add(m);
    m.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.02, 14), toon('#20202a')));
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.12, 8), toon('#20202a')); pole.position.y = 0.06; m.add(pole);
    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.08, 6, 12), toon('#3a3a48')); head.position.y = 0.15; head.rotation.z = s * 0.6; m.add(head);
  }
  for (const s of [-1, 1]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.11, 14), toon(s < 0 ? '#e05a3a' : '#3a8fe0')); cup.position.set(s * 0.75, 0.84, 0.15); set.add(cup); }
  // listens monitor on the right wall
  const mon = new THREE.Group(); mon.position.set(2.2, 1.9, -3.3); set.add(mon);
  mon.add(world.box({ size: [1.7, 1.1, 0.08], color: '#0a0a12' }));
  mon.add(sign(1.6, 1.0, (g, w, h) => { g.fillStyle = '#12122a'; g.fillRect(0, 0, w, h); txt(g, 'EPISODE 12', w / 2, h * 0.16, h * 0.1, '#a8a4c8'); txt(g, '0', w / 2, h * 0.52, h * 0.46, '#ebebf2'); txt(g, 'LISTENS', w / 2, h * 0.84, h * 0.13, '#a8a4c8'); }, { px: 260, at: [0, 0, 0.05], order: 2 }));
  // tumbleweed
  const tw = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.22, 1)), new THREE.LineBasicMaterial({ color: '#a8743a' }));
  const tw2 = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.16, 1)), new THREE.LineBasicMaterial({ color: '#c48a4a' })); tw.add(tw2); set.add(tw);
  // 2:00:00 timer
  const timer = card(1.7, 0.52, INKC, YEL, '2:00:00', { at: [0, 2.25, -0.4], rim: YEL }); set.add(timer);
  // the moment: gold "!" bubble + sparkle, the heard-before card
  const bang = bubble(0.8, 0.62, '!!', { bg: GOLD, at: [0.85, 1.9, -0.4], flip: true }); set.add(bang);
  set.add(fx.burst({ at: [0.55, 1.4, -0.3], t0: T.something, count: 50, speed: 2.4, gravity: 0.5, life: 1.0, color: '#ffd080', mote: 0.05, intensity: 1.3, dir: [0, 1, 0.4], cone: 1.3, seed: 12 }));
  const never = card(1.6, 0.44, GOLD, INKC, 'NEVER HEARD BEFORE', { at: [0, 2.2, -0.35], rim: INKC }); set.add(never);
  const qq = bubble(0.7, 0.55, '??', { at: [-0.5, 2.0, -0.4] }); set.add(qq);
  // ending: a gold "40s" gem and the end card
  const gem = sign(0.7, 0.7, (g, w, h) => { g.fillStyle = '#e4e4ee'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.47, 0, 7); g.fill(); g.fillStyle = GOLD; g.beginPath(); g.arc(w / 2, h / 2, w * 0.41, 0, 7); g.fill(); txt(g, '40s', w / 2, h / 2 + 4, h * 0.34, INKC); }, { px: 260, at: [0, 2.6, -0.3], order: 6 });
  set.add(gem);
  set.add(fx.burst({ at: [0, 2.65, -0.2], t0: T.forty3, count: 50, speed: 2.4, gravity: 1, life: 0.9, color: '#ffe0a0', mote: 0.05, intensity: 1.3, dir: [0, 0.3, 1], cone: 1.3, seed: 33 }));
  const endCard = sign(2.0, 1.25, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 50); g.fillStyle = '#e4e4ee'; g.fill(); rr(g, 22, 22, w - 44, h - 44, 40); g.fillStyle = INKC; g.fill(); txt(g, 'COMMENT', w / 2, h * 0.3, h * 0.16, '#ebebf2'); }, { px: 260, at: [0, 2.85, -0.2], order: 8 });
  const keyW = sign(1.7, 0.52, (g, w, h) => { rr(g, 8, 8, w - 16, h - 16, h * 0.3); g.fillStyle = GOLD; g.fill(); txt(g, 'PODCAST', w / 2, h / 2 + 4, fit(g, 'PODCAST', h * 0.6, w * 0.84), '#ffffff', { stroke: INKC, sw: 14 }); }, { px: 300, at: [0, 2.68, -0.15], order: 9 });
  set.add(endCard); set.add(keyW);
  set.add(P.confetti({ at: [0, 3.5, -0.3], t0: T.key + 0.05, count: 150, speed: 4.5, gravity: 3, life: 0.9, colors: [GOLD, VIO, '#ffffff', ORANGE], seed: 9 }));
  // empty audience (x = AX)
  set.add(world.box({ size: [8, 0.05, 8], at: [AX, 0, -1], color: '#1a1428' }));
  set.add(world.box({ size: [8, 4, 0.2], at: [AX, 2, -4.5], color: '#1c1530' }));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) {
    const ch = new THREE.Group(); ch.position.set(AX + (c - 2) * 0.75, 0, -1.2 - r * 0.9); set.add(ch);
    ch.add(world.box({ size: [0.5, 0.06, 0.46], at: [0, 0.42, 0], color: '#8a2a3a' }));
    ch.add(world.box({ size: [0.5, 0.55, 0.06], at: [0, 0.7, -0.22], color: '#8a2a3a' }));
    for (const dx of [-0.2, 0.2]) for (const dz of [-0.18, 0.18]) ch.add(world.box({ size: [0.04, 0.42, 0.04], at: [dx, 0.21, dz], color: '#2a1a20' }));
  }
  set.add(fx.lightCone({ at: [AX, 4.2, -1.8], dir: [0, -1, 0], length: 4.2, radius: 2.2, color: '#c8c0ff', opacity: 0.14, intensity: 1 }));
  set.add(world.spot({ from: [AX, 4, -1.6], to: [AX, 0, -2], color: '#d8d0ff', intensity: 0.45, angle: 35, penumbra: 0.6, mapSize: 512 }));
  const zero = neonText('0 LISTENERS', { w: 2.6, h: 0.6, color: CYAN, at: [AX, 2.7, -4.35], intensity: 0.85 }); set.add(zero);
  // light
  set.add(world.ambient({ sky: '#c8b8ff', ground: '#3a2a3a', intensity: 0.55 }));
  set.add(world.sun({ from: [2, 6, 6], to: [0, 0, -1], color: '#ffe8d8', intensity: 0.38, area: 9, mapSize: 1024 }));
  set.add(world.spot({ from: [0, 3.4, 1.2], to: [0, 0.8, -0.4], color: '#ffd8b0', intensity: 0.25, angle: 45, penumbra: 0.6, mapSize: 512 }));

  set.onUpdate((t) => {
    onAir.material.color.setScalar(0.85 * (0.4 + 0.6 * P.fadeUp(t, -0.1, 0.25)));
    setS(timer, t > 1.2 && t < 3.3 ? pop(t, T.two, 0.3, 3) : 0);
    const tu = seg(t, 3.4, 5.4); tw.visible = t > 3.3 && t < 5.5; tw.position.set(lerp(3.6, 0.6, tu), 0.22 + Math.abs(Math.sin(t * 6)) * 0.12, -1.6); tw.rotation.z = t * 6;
    setS(bang, t > 11.2 && t < 12.6 ? pop(t, T.something, 0.3, 3) : 0); bang.rotation.z = bob(t, 0.06, 2);
    setS(never, t > 12.6 && t < 15.0 ? pop(t, T.ever, 0.3, 3) : 0); never.rotation.z = -0.04;
    setS(qq, t > 16.7 && t < 18.6 ? pop(t, T.two3, 0.3, 3) : 0);
    setS(gem, t > 33.5 && t < 36.85 ? pop(t, T.forty3, 0.35, 3) : 0); gem.rotation.y = Math.sin(t * 2) * 0.3; gem.position.y = 2.5 + bob(t, 0.04, 0.7);
    setS(endCard, t > 36.8 ? pop(t, T.comment - 0.05, 0.3) : 0);
    setS(keyW, t > 36.8 ? pop(t, T.key, 0.3, 3) : 0); keyW.rotation.z = t > T.key ? bob(t, 0.03, 0.8) : 0;
    zero.material.color.setScalar(0.85);
  });
  return set;
}
// headphones worn by both hosts
const GEAR = {};
function phones(color) {
  const g = new THREE.Group(); const r = 0.29;
  const band = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.08, 8, 24, Math.PI), toon('#20202a')); band.position.y = 0.02; g.add(band);
  for (const s of [-1, 1]) { const cup = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.34, r * 0.34, r * 0.24, 18), toon(color)); cup.rotation.z = Math.PI / 2; cup.position.set(s * r, 0, 0); g.add(cup); }
  return g;
}
const gear = (ctx) => {
  if (ctx.cast.h1) P.wear(ctx.cast.h1, 'head', GEAR.a ??= phones(ORANGE));
  if (ctx.cast.h2) P.wear(ctx.cast.h2, 'head', GEAR.b ??= phones(CYAN));
};

// ---------------------------------------------------------------- SET: ShifuCut space (2-hour ribbon at x -30, magic at x 0, views at x 40)
const RX = -30;
const KIND = ['clip', 'UM', 'CROSS TALK', 'UH', 'best', 'CROSS TALK', 'clip', 'UM', 'clip'];
const M = { drop: T.whole, best: T.found, cutA: T.ums, cutB: T.talk, q0: T.moment2 - 0.1, q1: T.cut1 - 0.05, fly0: T.put, top: T.first, caps: T.captions, posted: T.they2 };
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
const APP = { ed: T.shifu + 0.25, cap: T.added - 0.1, post: T.they2 - 0.06 };
// phone clock: home (v 0, "dropped") -> editor (v 10: finds the moment, snips on each "cut", punchline flies first) -> captions (v 20) -> export / Posted (v 30)
function phoneV(t) {
  if (t < APP.ed) return t - 19.0;
  if (t < APP.cap) return 10 + 4 * pw(t, [[APP.ed, 0], [T.cut1 - 0.05, 0.28], [T.cut1, 0.3], [T.ums + 0.25, 0.45], [T.cut2, 0.45], [T.talk + 0.15, 0.6], [T.put, 0.6], [T.first, 0.78], [APP.cap, 0.88]]);
  if (t < APP.post) return 20 + (t - APP.cap);
  return 30 + (t - T.they2 + 0.4);
}
function podPreview(g, x, y, w, h) {
  g.save(); rr(g, x, y, w, h, 6); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#2a1a5a'); gr.addColorStop(1, '#7c3aa0'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  drawHead(g, x + w * 0.29, y + h * 0.5, w * 0.16, { body: ORANGE });
  drawHead(g, x + w * 0.71, y + h * 0.5, w * 0.16, { body: '#2fb3a0', hair: '#5a2a1a' });
  g.restore();
}
const PED = { title: 'Episode 12', hook: 'FAILED MY TEST. IN A BOAT', words: ['failed', 'my', 'test', 'in', 'a', 'boat'], cuts: 212, fillers: ['um', 'talk', 'uh', 'talk', 'um', 'uh'], rawLength: 7200, length: 40 };
const PW = 2.0, PC = [0, 3.6, -4];
function holo() {
  const set = new Set3D({
    background: '#0a0620', fog: { color: '#160b34', density: 0.025 },
    grade: { vignette: 0.34, vignetteColor: '#05020f', saturation: 1.1 },
    bloom: { strength: 0.45, radius: 0.5, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const grid = new THREE.GridHelper(200, 100, new THREE.Color(VIO).multiplyScalar(0.9), new THREE.Color('#3a2a7a')); set.add(grid);
  const mr = mulberry32(5);
  for (let i = 0; i < 16; i++) { const h = 3 + mr() * 6, x = (i - 8) * 8 + mr() * 3; const m = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.ConeGeometry(h * 0.9, h, 5)), new THREE.LineBasicMaterial({ color: new THREE.Color(CYAN).multiplyScalar(0.6) })); m.position.set(x, h / 2, -70 - mr() * 8); set.add(m); }
  // ---- the two-hour ribbon: 700 bars running away along -Z, one golden 40 s section
  const N = 700, GOLD0 = 470, GOLDN = 16;
  const bar = new THREE.BoxGeometry(0.06, 1, 0.07);
  const ribV = new THREE.InstancedMesh(bar, new THREE.MeshBasicMaterial({ color: new THREE.Color('#6a54d8') }), N);
  const ribG = new THREE.InstancedMesh(bar, neon(GOLD, 0.95), GOLDN);
  const Mx = new THREE.Matrix4(); const rr2 = mulberry32(77); let gi = 0;
  for (let i = 0; i < N; i++) {
    const h = 0.15 + rr2() * 0.9 * (0.5 + 0.5 * Math.abs(Math.sin(i * 0.13)));
    const gold = i >= GOLD0 && i < GOLD0 + GOLDN; const hh = gold ? 0.6 + rr2() * 0.7 : h;
    Mx.compose(new THREE.Vector3(RX, 1.4, 4 - i * 0.1), new THREE.Quaternion(), new THREE.Vector3(1, hh, 1));
    if (gold) ribG.setMatrixAt(gi++, Mx); else ribV.setMatrixAt(i, Mx);
    if (gold) ribV.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0));
  }
  set.add(ribV); set.add(ribG);
  const goldZ = 4 - (GOLD0 + GOLDN / 2) * 0.1;
  set.add(halo(GOLD, 1.0, 0.6, [RX, 1.4, goldZ]));
  const twoH = card(2.0, 0.55, INKC, '#ebebf2', '2 HOURS', { at: [RX, 2.5, 0.0], rim: '#a99cff' }); set.add(twoH);
  const fortyC = card(1.6, 0.5, GOLD, INKC, '40 SEC', { at: [RX, 2.55, goldZ], rim: INKC }); set.add(fortyC);
  const mag = sign(1.0, 1.4, (g, w, h) => { g.lineCap = 'round'; g.strokeStyle = '#6a4a2a'; g.lineWidth = 34; g.beginPath(); g.moveTo(w * 0.62, h * 0.62); g.lineTo(w * 0.88, h * 0.94); g.stroke(); g.fillStyle = 'rgba(180,220,255,0.25)'; g.beginPath(); g.arc(w * 0.42, h * 0.38, w * 0.34, 0, 7); g.fill(); g.strokeStyle = '#d8d8e8'; g.lineWidth = 26; g.stroke(); }, { px: 260, order: 6 });
  set.add(mag);
  const needle = card(2.2, 0.5, INKC, YEL, '40 SEC IN 2 HOURS?', { at: [RX, 2.7, 0], rim: YEL }); set.add(needle);
  // ---- app + raw episode
  // ---- the real ShifuCut app on a floating phone (the magic moment)
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Leo', title: 'Episode 12', count: 12, preview: podPreview }, script: [
    { t: 0, screen: 'home', dur: 1.2 },
    { t: 10, screen: 'editor', dur: 4, opts: PED },
    { t: 20, screen: 'captions', dur: 1.3, opts: { words: ['failed', 'my', 'test', 'in', 'a', 'boat'] } },
    { t: 30, screen: 'export', dur: 1.0, opts: { doneText: 'Posted', hook: 'IN A BOAT', length: 40 } },
  ] });
  set.add(ph.group);
  const raw = sign(1.3, 2.0, (g, w, h) => { reel(g, w, h, null); rr(g, w * 0.07, h * 0.08, w * 0.86, h * 0.14, 24); g.fillStyle = '#5a5a66'; g.fill(); txt(g, 'EP 12  2:00:00', w / 2, h * 0.15, fit(g, 'EP 12  2:00:00', h * 0.065, w * 0.78), '#ffffff'); }, { px: 220, order: 5 });
  set.add(raw);
  set.add(fx.burst({ at: [0, 3.4, -3.6], t0: M.drop + 0.7, count: 60, speed: 3.2, gravity: 2, life: 0.9, color: '#cbb8ff', mote: 0.06, intensity: 1.6, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // 3D snip flourish: red chunks pop off the phone's timeline on each "cut"
  const chunkTex = {};
  const ctex = (lab) => chunkTex[lab] ??= world.drawnTexture(300, 150, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke();
    txt(g, lab, w / 2, h * 0.52, fit(g, lab, h * 0.4, w * 0.82), '#ffffff');
  });
  const TLY = PC[1] - PW * 2.08 * 0.27;
  const chunks = [['UM', M.cutA], ['UH', M.cutA + 0.06], ['UM', M.cutA + 0.12], ['CROSS TALK', M.cutB], ['CROSS TALK', M.cutB + 0.08]].map(([lab, t0], i) => {
    const m = world.quad({ size: [lab.length > 3 ? 0.95 : 0.6, 0.36], at: [0, 0, 0], material: world.flat({ map: ctex(lab), transparent: true, depthWrite: false }) }); m.renderOrder = 6; set.add(m);
    const side = i % 2 ? 1 : -1; return { m, t0, x0: -0.6 + (i % 3) * 0.6, vx: side * (1.6 + (i % 3) * 0.5), vy: 1.6 + (i % 3) * 0.6 };
  });
  [M.cutA, M.cutB].forEach((t0, k) => set.add(fx.burst({ at: [0, TLY, PC[2] + 0.3], t0, count: 40, speed: 3, gravity: 5, life: 0.8, color: '#ffb0b8', mote: 0.05, intensity: 1.5, dir: [0, 0.4, 1], cone: 1.2, seed: 60 + k })));
  set.add(fx.burst({ at: [0, PC[1] - PW * 2.08 * 0.36, PC[2] + 0.3], t0: T.first - 0.05, count: 50, speed: 2.6, gravity: 2.5, life: 0.9, color: '#ffe0a0', mote: 0.05, intensity: 1.5, dir: [0, 0.3, 1], cone: 1.2, seed: 22 }));
  set.add(P.confetti({ at: [0, 5.6, -3.4], t0: T.posted, count: 90, speed: 3.5, gravity: 3, life: 1.3, colors: [GOLD, CYAN, YEL, '#ffffff', VIO], seed: 31 }));
  // ---- views: all episodes stacked vs one clip (x = 40)
  const VX = 40;
  const stack = Array.from({ length: 12 }, (_, i) => { const q = sign(1.3, 0.24, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 14); g.fillStyle = i % 2 ? '#5a5670' : '#6a6680'; g.fill(); txt(g, 'EP ' + (12 - i), w / 2, h / 2 + 2, h * 0.5, '#d8d8e8'); }, { px: 260, at: [VX - 0.85, 1.5 + i * 0.25, -3], order: 3 }); set.add(q); return q; });
  set.add(world.box({ size: [3.4, 1.3, 1.0], at: [VX, 0.65, -3.2], color: '#1e1838' }));
  const clipBar = world.box({ size: [1.3, 1, 0.3], at: [VX + 0.85, 0.5, -3.1], material: neon(GOLD, 0.95), shadow: false }); set.add(clipBar);
  const labAll = card(1.7, 0.45, INKC, '#d8d8e8', 'ALL EPISODES', { at: [VX - 0.85, 4.75, -2.9], rim: '#8a86a8' }); set.add(labAll);
  const labClip = card(1.5, 0.45, INKC, GOLD, '1 CLIP', { at: [VX + 0.85, 0, -2.9], rim: GOLD }); set.add(labClip);
  const crown = sign(0.7, 0.5, (g, w, h) => { g.fillStyle = YEL; g.strokeStyle = INKC; g.lineWidth = 12; g.lineJoin = 'round'; g.beginPath(); g.moveTo(w * 0.1, h * 0.9); g.lineTo(w * 0.1, h * 0.3); g.lineTo(w * 0.3, h * 0.55); g.lineTo(w * 0.5, h * 0.12); g.lineTo(w * 0.7, h * 0.55); g.lineTo(w * 0.9, h * 0.3); g.lineTo(w * 0.9, h * 0.9); g.closePath(); g.fill(); g.stroke(); }, { px: 260, order: 5 }); set.add(crown);
  set.add(fx.burst({ at: [VX + 0.85, 5.9, -2.8], t0: T.combined, count: 60, speed: 3, gravity: 2, life: 0.9, color: '#ffe0a0', mote: 0.06, intensity: 1.5, dir: [0, 0.4, 1], cone: 1.3, seed: 88 }));
  set.add(world.ambient({ sky: '#b8a8ff', ground: '#2a1840', intensity: 0.7 }));

  set.onUpdate((t) => {
    grid.position.z = (t * 2) % 2;
    // ribbon cards
    setS(twoH, t > 6.5 && t < 8.9 ? pop(t, T.two2, 0.3) : 0); twoH.position.z = lerp(-2, -26, seg(t, 6.6, 9.4));
    setS(fortyC, t > 9.4 && t < 11.3 ? pop(t, T.forty, 0.3, 3) : 0);
    const mu = E.inOutSine(seg(t, 15.0, 16.85)); setS(mag, t > 15 && t < 16.85 ? pop(t, T.who, 0.3) : 0); mag.position.set(RX + 0.45 + Math.sin(t * 5) * 0.12, 1.85, lerp(-2.5, -8, mu));
    setS(needle, t > 15 && t < 16.85 ? pop(t, T.find, 0.3, 3) : 0); needle.position.set(RX + 0.3, 2.9, -6.5);
    // drop
    const dropEnd = M.drop + 1.1;
    const du = E.inOutCubic(seg(t, M.drop - 0.1, dropEnd));
    raw.visible = t < dropEnd; raw.position.set(lerp(-2.4, 0, du), lerp(5.2, 3.4, du) + Math.sin(du * Math.PI) * 0.6, lerp(-1.4, -3.8, du)); raw.rotation.set(0, lerp(0.5, 0, du), lerp(-0.3, 0, du) + bob(t, 0.04, 0.8)); raw.scale.setScalar(1 - 0.65 * du);
    ph.tick(phoneV(t));
    ph.group.position.set(PC[0], PC[1] + bob(t, 0.025, 0.5), PC[2]); ph.group.rotation.set(0, Math.sin(t * 0.4) * 0.03, 0); ph.group.visible = t > 17 && t < 31;
    chunks.forEach(({ m, t0, x0, vx, vy }) => {
      const a = t - t0; m.visible = a > 0 && a < 0.95; if (!m.visible) return;
      m.position.set(x0 + vx * a, TLY + vy * a - 3.5 * a * a, PC[2] + 0.2 + a * 2.2); m.rotation.z = vx * a * 0.6; setS(m, E.outBack(seg(a, 0, 0.15), 2) * clamp01(1.3 - a * 1.2));
    });
    // views race
    stack.forEach((q, i) => setS(q, pop(t, T.and + 0.1 + i * 0.04, 0.22)));
    const ch = 0.15 + 3.9 * E.outCubic(seg(t, T.more, T.combined + 0.2));
    clipBar.scale.y = ch; clipBar.position.y = 1.3 + ch / 2; clipBar.visible = t > T.and;
    setS(labAll, pop(t, T.and + 0.5, 0.3));
    setS(labClip, pop(t, T.got, 0.3)); labClip.position.y = 1.3 + ch + 0.35;
    setS(crown, pop(t, T.combined, 0.3, 3)); crown.position.set(VX + 0.85, 1.3 + ch + 0.9, -2.9); crown.rotation.z = bob(t, 0.05, 1.2);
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
const hosts = (a = [], b = [], ta, tb) => ({
  h1: { at: H1, face: 22, track: [{ t: -1, pose: 'sit', expr: 'happy' }, ...a], talk: ta },
  h2: { at: H2, face: -22, track: [{ t: -1, pose: 'sit', expr: 'happy' }, ...b], talk: tb },
});
const G = (extra) => (extra ? P.chain(gear, extra) : gear);
const RZ = (i) => 4 - i * 0.1;   // ribbon z of bar i

export default defineVideo({
  cast: {
    h1: { size: 0.5, body: { color: ORANGE, pattern: 'plain', width: 0.68 }, hair: { style: 'cap', color: '#2b1a12' }, expr: 'happy' },
    h2: { size: 0.5, body: { color: '#2fb3a0', pattern: 'stripes', accent: '#24907f', count: 3, width: 0.64 }, hair: { style: 'bun', color: '#5a2a1a' }, expr: 'happy' },
  },
  sets: { studio, holo },

  shots: mergeRuns([
    // ---- A. two friends, a two-hour podcast
    cut({ id: 'onAir', set: 'studio', start: 0,
      camera: [{ t: 0, pos: [0.1, 2.6, -1.6], look: [0, 2.8, -3.3], fov: 54, push: 0.08, arc: 2 },
        { t: T.friends + 0.1, frames: 16, pos: [0.3, 1.5, 2.6], look: [0, 1.2, -0.4], fov: 56, push: 0.05, arc: -2, ease: 'inOutCubic' }],
      update: G(P.camFx({ hits: [0.05], hitAmp: 0.03 })),
      actors: hosts(P.loop({ t0: 0.3, t1: 1.3, poses: ['sit', ['sit', { headTilt: 8 }]], every: 6 }), [{ t: 0.4, pose: ['sit', { headNod: 6 }], expr: 'excited' }], [[0.2, 1.3]], [[0.6, 1.2]]),
    }),
    cut({ id: 'twoHours', set: 'studio', start: 1.3,
      camera: [orbit({ t: 1.2, target: [0, 1.5, -0.4], dist: 3.6, yaw: 18, pitch: 8, fov: 54, push: 0.05, arc: -5 })],
      update: G(P.camFx({ punch: [[T.hour, 0.06, 0.2]] })),
      actors: hosts([{ t: 1.2, pose: ['mirror', 'holdOut'], expr: 'excited' }, { t: 2.4, pose: ['sit', { headTilt: 10 }], expr: 'happy' }], [{ t: 1.2, pose: 'sit', expr: 'happy' }, { t: 2.2, pose: ['mirror', 'point'], expr: 'excited' }], [[1.3, 2.2]], [[2.2, 3.2]]),
    }),
    // ---- B. nobody listened. not one person.
    cut({ id: 'listens', set: 'studio', start: T.nobody - 0.08,
      camera: [{ t: 3.2, pos: [1.2, 1.5, -0.6], look: [2.1, 1.75, -3.3], fov: 54, push: 0.08, arc: 2 }],
      update: G(P.camFx({ punch: [[T.listened, 0.08, 0.2]] })),
    }),
    cut({ id: 'empty', set: 'studio', start: T.not - 0.08,
      camera: [{ t: 4.6, pos: [AX + 0.3, 1.6, 3.4], look: [AX, 1.5, -2.2], fov: 56, push: 0.06, arc: -2 },
        { t: T.person - 0.1, frames: 12, pos: [AX - 0.2, 1.9, 1.8], look: [AX, 1.9, -3.0], fov: 54, push: 0.04, arc: 2, ease: 'outCubic' }],
      update: P.camFx({ hits: [T.person + 0.05], hitAmp: 0.02 }),
    }),
    // ---- C. somewhere in those two hours: a golden forty seconds
    cut({ id: 'ribbon', set: 'holo', start: T.but - 0.04,
      camera: [{ t: 6.5, pos: [RX + 1.6, 2.4, 6.5], look: [RX, 1.5, 0], fov: 58, push: 0.02, arc: 0 },
        { t: 6.75, frames: 80, pos: [RX + 1.3, 2.1, RZ(380)], look: [RX, 1.5, RZ(440)], fov: 58, push: 0.02, arc: 0, ease: 'inOutCubic' }],
    }),
    cut({ id: 'gold', set: 'holo', start: 9.4,
      camera: [{ t: 9.3, pos: [RX + 2.0, 2.1, goldZc() + 2.6], look: [RX, 1.7, goldZc()], fov: 52, push: 0.06, arc: -4 }],
      update: P.camFx({ punch: [[T.moment, 0.08, 0.2]] }),
    }),
    // ---- D. one of them said something nobody had heard before
    cut({ id: 'said', set: 'studio', start: T.when - 0.08,
      camera: [orbit({ t: 11.1, target: [0.55, 1.2, -0.55], dist: 2.3, yaw: -32, pitch: 4, fov: 52, push: 0.05, arc: 3 })],
      update: G(P.camFx({ punch: [[T.something, 0.08, 0.2]] })),
      actors: hosts([{ t: 11.0, pose: 'sit', expr: 'neutral' }], [{ t: 11.0, pose: 'sit', expr: 'neutral' }, { t: T.said, pose: ['mirror', 'pointUp'], expr: 'smug' }], null, [[11.3, 12.6]]),
    }),
    cut({ id: 'heard', set: 'studio', start: 12.6,
      camera: [{ t: 12.5, pos: [-0.1, 1.65, 2.9], look: [0, 1.6, -0.5], fov: 54, push: 0.05, arc: -2 }],
      update: G(P.camFx({ hits: [T.ever + 0.05], hitAmp: 0.025 })),
      actors: hosts([{ t: 12.5, pose: 'sit', expr: 'surprised' }, { t: T.ever, pose: ['shock', { lean: -6 }], expr: 'surprised' }, { t: 14.2, pose: ['sit', { lean: -10, headNod: -12 }], expr: 'excited' }, { t: 14.4, pose: ['sit', { lean: 6, headNod: 10 }] }, { t: 14.6, pose: ['sit', { lean: -10, headNod: -12 }] }], [{ t: 12.5, pose: ['sit', { headTilt: 8 }], expr: 'smug' }, { t: 14.0, pose: 'cheer', expr: 'excited' }]),
    }),
    // ---- E. who has time to find forty seconds in two hours?
    cut({ id: 'needle', set: 'holo', start: T.who - 0.1,
      camera: [{ t: 15.0, pos: [RX + 2.0, 2.5, 1.0], look: [RX, 2.0, -6.0], fov: 58, push: 0.02, arc: 0 },
        { t: 15.1, frames: 52, pos: [RX + 1.8, 2.5, -1.8], look: [RX, 2.1, -8.0], fov: 58, push: 0.02, arc: 0, ease: 'inOutSine' }],
      update: P.camFx({ dutch: (t) => 6 * Math.sin(t * 2) }),
    }),
    cut({ id: 'tired', set: 'studio', start: 16.85,
      camera: [orbit({ t: 16.8, target: [0, 1.4, -0.4], dist: 3.0, yaw: -10, pitch: 10, fov: 54, push: 0.06, arc: 4 })],
      update: G(),
      actors: hosts([{ t: 16.7, pose: 'facepalm', expr: 'sad' }], [{ t: 16.7, pose: ['think', { headTilt: 12 }], expr: 'worried' }, { t: T.hours2, pose: 'shrug', expr: 'sad' }]),
    }),
    // ---- F. ShifuCut magic
    cut({ id: 'drop', set: 'holo', start: T.they - 0.1,
      camera: [{ t: 18.5, pos: [-1.6, 3.4, 4.2], look: [-0.4, 3.3, -4], fov: 54, push: 0.04, arc: 3 }],
      update: P.camFx({ punch: [[M.drop + 1.1, 0.05, 0.2]] }),
    }),
    cut({ id: 'scan', set: 'holo', start: APP.ed,
      camera: [{ t: 20.6, pos: [-0.9, 2.6, 2.55], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: 1.5 }],
    }),
    cut({ id: 'found', set: 'holo', start: T.found - 0.08,
      camera: [{ t: 21.6, pos: [0.9, 2.6, 2.6], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: -1.5 }],
      update: P.camFx({ punch: [[T.moment2, 0.03, 0.2]] }),
    }),
    cut({ id: 'ums', set: 'holo', start: T.cut1 - 0.1,
      camera: [{ t: 22.7, pos: [-0.5, 2.55, 2.65], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: 1.5 }],
      update: P.camFx({ hits: [M.cutA], hitAmp: 0.03 }),
    }),
    cut({ id: 'cross', set: 'holo', start: T.cut2 - 0.1,
      camera: [{ t: 23.7, pos: [0.6, 2.6, 2.6], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: -1.5 }],
      update: P.camFx({ hits: [M.cutB], hitAmp: 0.03 }),
    }),
    cut({ id: 'first', set: 'holo', start: T.put - 0.1,
      camera: [{ t: 24.9, pos: [-0.2, 2.55, 2.7], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: -1 }],
      update: P.camFx({ punch: [[T.first, 0.04, 0.2]], hits: [T.first + 0.05], hitAmp: 0.03 }),
    }),
    cut({ id: 'caps', set: 'holo', start: APP.cap,
      camera: [{ t: 26.8, pos: [-0.9, 2.6, 2.6], look: [0, 2.57, -4], fov: 50, push: 0.03, arc: 1.5 }],
      update: P.camFx({ punch: [[T.captions, 0.03, 0.16]] }),
    }),
    cut({ id: 'posted', set: 'holo', start: APP.post,
      camera: [{ t: 28.2, pos: [0.8, 2.6, 2.6], look: [0, 2.57, -4], fov: 50, push: 0.03, arc: -1.5 }],
      update: P.camFx({ punch: [[T.clip, 0.03, 0.18]] }),
    }),
    // ---- G. more views than every episode combined
    cut({ id: 'race', set: 'holo', start: T.and - 0.08,
      camera: [{ t: 30.1, pos: [40.3, 2.6, 3.0], look: [40, 2.4, -3], fov: 62, push: 0.04, arc: 2 },
        { t: T.every - 0.1, frames: 18, pos: [39.6, 2.9, 4.4], look: [40, 2.6, -3], fov: 62, push: 0.04, arc: -2, ease: 'inOutCubic' }],
      update: P.camFx({ hits: [T.combined + 0.05], hitAmp: 0.04 }),
    }),
    // ---- H. your best forty seconds are already recorded
    cut({ id: 'yours', set: 'studio', start: T.your - 0.1,
      camera: [orbit({ t: 33.5, target: [0, 1.9, -0.4], dist: 3.6, yaw: 10, pitch: 6, fov: 54, push: 0.07, arc: -4 })],
      update: G(P.camFx({ punch: [[T.forty3, 0.06, 0.2]] })),
      actors: hosts([{ t: 33.4, pose: 'pointUp', expr: 'excited' }, ...P.react('cheer', T.already, { dur: 0.9 })], [{ t: 33.4, pose: ['mirror', 'pointUp'], expr: 'happy' }, ...P.react('cheer', T.already + 0.1, { dur: 0.9 })]),
    }),
    cut({ id: 'end', set: 'studio', start: T.comment - 0.1,
      camera: [{ t: 36.8, pos: [0, 2.1, 3.9], look: [0, 2.2, -0.4], fov: 56, push: 0.05, arc: 1.5 }],
      update: G(P.camFx({ hits: [T.key + 0.1], hitAmp: 0.03 })),
      actors: hosts([{ t: 36.7, pose: 'point', expr: 'happy' }, { t: T.key, pose: 'cheer', expr: 'excited' }], [{ t: 36.7, pose: ['mirror', 'point'], expr: 'happy' }, { t: T.key, pose: 'cheer', expr: 'excited' }]),
    }),
  ]),

  fx: [
    fx.flash({ t: T.moment, frames: 3, strength: 0.2, bloom: 0.25, color: '#ffe8c0' }),
    fx.flash({ t: M.cutA, frames: 3, strength: 0.22, bloom: 0.3, color: '#ffd0d0' }),
    fx.flash({ t: T.first + 0.05, frames: 3, strength: 0.25, bloom: 0.3, color: '#ffd0f0' }),
    fx.flash({ t: T.key, frames: 3, strength: 0.28, bloom: 0.35, color: '#fff0d0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 3.3, gainDb: -6 }, { t: 6.6, gainDb: 0 }, { t: 33.6, gainDb: -3 }] },
    sfx: [
      { t: 0.02, file: 'audio/click.wav', peakDb: -18 },
      { t: T.friends + 0.1, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.two, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.nobody - 0.05, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.listened, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.person, file: 'audio/thud.wav', peakDb: -20 },
      { t: T.but, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.forty, file: 'audio/sparkle.wav', peakDb: -17 },
      { t: T.moment, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.something, file: 'audio/pop.wav', peakDb: -20 },
      { t: T.ever, file: 'audio/hit.wav', peakDb: -17 },
      { t: T.who - 0.05, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.find, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.two3, file: 'audio/bubble.wav', peakDb: -22 },
      { t: M.drop - 0.05, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: M.drop + 1.1, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.found, file: 'audio/sparkle.wav', peakDb: -17 },
      { t: M.cutA, file: 'audio/snip.wav', peakDb: -14 },
      { t: M.cutA + 0.12, file: 'audio/poof.wav', peakDb: -22 },
      { t: M.cutB, file: 'audio/snip.wav', peakDb: -14 },
      { t: M.cutB + 0.12, file: 'audio/poof.wav', peakDb: -22 },
      { t: T.put, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.first + 0.05, file: 'audio/hit.wav', peakDb: -16 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 }, { t: T.captions + 0.1, file: 'audio/pop.wav', peakDb: -22 }, { t: T.captions + 0.2, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.they2, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.posted, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.and, file: 'audio/swoosh.wav', peakDb: -22 },
      ...[0, 1, 2, 3, 4, 5].map((i) => ({ t: T.every + i * 0.12, file: 'audio/click.wav', peakDb: -26 })),
      { t: T.combined, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.combined + 0.1, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.your - 0.05, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.forty3, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.already, file: 'audio/poof.wav', peakDb: -22 },
      { t: T.comment, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.key, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.key + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
    ],
  },
});
function goldZc() { return 4 - (470 + 8) * 0.1; }
