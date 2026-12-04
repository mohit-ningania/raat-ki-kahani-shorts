// en-player47: "A hundred creators. One room. One rule..." Original elimination game show "LAST POST".
// No existing show's costumes, masks, shapes or logos: creators stand on round pods with ring lights; an
// eliminated pod turns red and sinks into the floor. Player 47 never touches a timeline: she uses ShifuCut.
// Choice ending (A / B). v2 quality rules (videos/_pro/QUALITY.md).
import { defineVideo, Set3D, world, fx, THREE, mulberry32 } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';

const { pop, popOut, seg, E, setS, bob, sign, pill, txt, rr, fit, toon, clamp01, lerp } = P;
const neon = (c, I = 1.0) => P.neon(c, Math.min(I, 1.3));
const neonText = (s, o = {}) => P.neonText(s, { ...o, intensity: Math.min(o.intensity ?? 0.85, 1.0) });
const neonFrame = (w, h, o = {}) => P.neonFrame(w, h, { ...o, intensity: Math.min(o.intensity ?? 0.8, 0.85) });
const halo = (c, size = 1, I = 1, at) => P.halo(c, Math.min(size, 1.2), Math.min(I, 0.8), at);
const glowQuad = (w, h, c, I = 0.8, o) => P.glowQuad(w, h, c, Math.min(I, 0.9), o);

// ---------------------------------------------------------------- word times (words.json)
const T = {
  hundred: 0.24, creators: 0.64, one: 1.92, room: 2.16, one2: 3.04, rule: 3.36, whoever: 4.32, posts: 4.72, last: 5.2, each: 5.6, day: 5.92, elim: 6.64,
  day1: 7.92, one3: 8.24, ninety: 9.04, nine: 9.36, left: 9.6, day5: 10.56, five: 10.8, sixty: 11.84,
  everyone: 12.72, drowning: 13.68, edits: 14.4, except: 15.36, player: 15.84, forty: 16.24, seven: 16.56,
  she: 17.44, never: 17.76, touches: 18.08, timeline: 18.56, records: 19.92, drops: 20.96, raw: 21.28, clip: 21.52, shifu: 22.0,
  while: 23.2, cuts: 23.52, pauses: 23.92, kills: 24.72, ums: 25.12, adds: 25.68, captions: 26.08,
  already: 27.44, recording: 27.96, next: 28.48, one4: 28.8, day30: 29.52, thirty: 29.92, two: 30.8, players: 31.04, left2: 31.44,
  other: 32.56, just: 33.2, figured: 33.44, how: 34.0, does: 34.44, it: 34.64,
  A: 35.28, copies: 36.16, B: 37.28, tries: 38.24, sabotage: 38.6, comment: 40.04, a2: 40.4, b2: 40.88, most: 41.6, votes: 41.84, decides: 42.24, part: 42.72, two2: 43.08, end: 43.52,
};

const GOLD = '#ffb43a', RED = '#ff3a5c', CYAN = '#3ad8ff', VIO = '#7c5cff', GRN = '#3dff9a', INKC = '#10132a', NAVY = '#0a0d24';

// ---------------------------------------------------------------- the arena grid (10 x 10 pods)
const SP = 2.4;
const podPos = (i) => [((i % 10) - 4.5) * SP, Math.floor(i / 10) - 4.5];
const PX = (i) => ((i % 10) - 4.5) * SP, PZ = (i) => (Math.floor(i / 10) - 4.5) * SP;
const HERO = 95, RIVAL = 94, FIRST = 46;            // front row neighbours: hero x 1.2, rival x -1.2, z 10.8
const HX = PX(HERO), HZ = PZ(HERO), RX = PX(RIVAL), RZ = PZ(RIVAL);
// elimination time per pod
const ELIM = (() => {
  const r = mulberry32(47); const e = new Array(100).fill(1e9);
  const pool = []; for (let i = 0; i < 100; i++) if (i !== HERO && i !== RIVAL && i !== FIRST) pool.push(i);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  e[FIRST] = 8.2;
  pool.slice(0, 39).forEach((i, k) => { e[i] = 10.7 + (k / 39) * 1.05 + r() * 0.05; });
  // the day-30 wave runs outward from the centre, front row last
  const rest = pool.slice(39).sort((a, b) => Math.hypot(PX(a), PZ(a)) - Math.hypot(PX(b), PZ(b)));
  rest.forEach((i, k) => { e[i] = 29.4 + (k / rest.length) * 0.95; });
  return e;
})();
const sinkOf = (i, t) => -2.4 * E.inCubic(seg(t, ELIM[i] + 0.25, ELIM[i] + 0.85));
// arena dim (spotlight moments): 0 = all lit, 1 = only the hero spot
const dimHero = (t) => seg(t, T.except - 0.05, T.except + 0.15) * (1 - seg(t, 20.8, 20.9));

// ---------------------------------------------------------------- 2D drawings
function drawStrip(g, w, h, seed) {
  const r = mulberry32(seed);
  g.fillStyle = '#141828'; rr(g, 4, 4, w - 8, h - 8, 14); g.fill(); g.lineWidth = 6; g.strokeStyle = '#8a93b8'; g.stroke();
  for (let x = 14; x < w - 14;) { const bw = 20 + r() * 50; g.fillStyle = r() < 0.35 ? '#d4283c' : r() < 0.5 ? '#d8a21a' : '#4b5bd6'; g.fillRect(x, h * 0.2, bw - 4, h * 0.6); x += bw; }
  g.fillStyle = '#ff3a5c'; g.fillRect(w * (0.2 + r() * 0.6), 6, 6, h - 12);
}
function drawIcon(g, cx, cy, s) {
  const gr = g.createLinearGradient(cx - s, cy - s, cx + s, cy + s); gr.addColorStop(0, '#3ad8ff'); gr.addColorStop(1, '#7c5cff');
  g.fillStyle = gr; rr(g, cx - s, cy - s, s * 2, s * 2, s * 0.45); g.fill();
  g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx - s * 0.32, cy - s * 0.48); g.lineTo(cx + s * 0.52, cy); g.lineTo(cx - s * 0.32, cy + s * 0.48); g.closePath(); g.fill();
  g.strokeStyle = '#10132a'; g.lineWidth = s * 0.14; g.lineCap = 'round'; g.beginPath(); g.moveTo(cx - s * 0.62, cy + s * 0.5); g.lineTo(cx + s * 0.62, cy - s * 0.5); g.stroke();
}
function drawBoardText(g, w, h, lines) {
  lines.forEach(([s, y, size, col]) => txt(g, s, w / 2, h * y, fit(g, s, h * size, w * 0.9), col));
}

// ---------------------------------------------------------------- SET: the arena
function arena() {
  const set = new Set3D({
    background: '#05061a', fog: { color: '#0b0d2a', density: 0.022 },
    grade: { vignette: 0.42, vignetteColor: '#02020a', saturation: 1.1, contrast: 1.06 },
    bloom: { strength: 0.42, radius: 0.5, threshold: 1.0 }, charTint: '#f4f2ff',
  });
  const floorTex = world.drawnTexture(512, 512, (g, w, h) => { g.fillStyle = '#10143a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#1c2258'; g.lineWidth = 6; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(i * w / 8, 0); g.lineTo(i * w / 8, h); g.stroke(); g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke(); } }, { repeat: [6, 6] });
  const floor = new THREE.Mesh(new THREE.CircleGeometry(17, 64), toon('#ffffff', { map: floorTex })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; set.add(floor);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(19, 19, 14, 64, 1, true), toon('#0c0e26', { side: THREE.BackSide })); wall.position.y = 7; set.add(wall);
  const edge = new THREE.Mesh(new THREE.TorusGeometry(16.2, 0.07, 6, 120), neon(GOLD, 1.0)); edge.rotation.x = Math.PI / 2; edge.position.y = 0.04; set.add(edge);
  // stadium light bank around the top
  for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; const b = world.box({ size: [1.2, 0.35, 0.2], at: [Math.sin(a) * 18.6, 11.5, Math.cos(a) * 18.6], material: neon('#fff0d0', 0.95), shadow: false }); b.rotation.y = a; set.add(b); }
  // ---- pods (instanced)
  const N = 100, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(1, 1, 1), C = new THREE.Color();
  const mk = (geo, mat) => { const im = new THREE.InstancedMesh(geo, mat, N); im.frustumCulled = false; im.castShadow = true; set.add(im); return im; };
  const plat = mk(new THREE.CylinderGeometry(0.85, 0.9, 0.16, 28), toon('#2a2f5a'));
  const platRim = mk(new THREE.TorusGeometry(0.86, 0.035, 6, 32), new THREE.MeshBasicMaterial({ toneMapped: false }));
  const body = mk(new THREE.CapsuleGeometry(0.27, 0.62, 6, 14), toon('#ffffff'));
  const head = mk(new THREE.SphereGeometry(0.25, 18, 14), toon('#f6f2ec'));
  const ringL = mk(new THREE.TorusGeometry(0.22, 0.035, 8, 28), new THREE.MeshBasicMaterial({ toneMapped: false }));
  const pole = mk(new THREE.CylinderGeometry(0.02, 0.02, 1.4, 6), toon('#1a1c30'));
  const bodyCols = ['#5b6bd6', '#d65b8a', '#3aa88a', '#d6a23a', '#8a5bd6', '#3a8ad6', '#d6703a', '#6ab04c'];
  for (let i = 0; i < N; i++) body.setColorAt(i, C.set(bodyCols[i % bodyCols.length]));
  const placeAll = (t) => {
    const dim = dimHero(t);
    for (let i = 0; i < N; i++) {
      const hero = i === HERO || i === RIVAL;
      const x = PX(i), z = PZ(i), y = sinkOf(i, t);
      const sc = hero ? 0 : 1;   // the two leads are real characters
      M.compose(V.set(x, 0.08 + y, z), Q.identity(), S.setScalar(1)); plat.setMatrixAt(i, M);
      Q.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)); M.compose(V.set(x, 0.17 + y, z), Q, S.setScalar(1)); platRim.setMatrixAt(i, M);
      const sway = Math.sin(t * 2 + i) * 0.03;
      Q.setFromEuler(new THREE.Euler(sway, 0, 0)); M.compose(V.set(x, 0.75 + y, z), Q, S.setScalar(sc)); body.setMatrixAt(i, M);
      M.compose(V.set(x, 1.48 + y + Math.abs(Math.sin(t * 3 + i)) * 0.01, z + sway * 0.6), Q.identity(), S.setScalar(sc)); head.setMatrixAt(i, M);
      const rx = i === HERO ? 0.6 : i === RIVAL ? -0.6 : 0.0;
      M.compose(V.set(x + rx, 1.45 + y, z + 0.75), Q.identity(), S.setScalar(1)); ringL.setMatrixAt(i, M);
      M.compose(V.set(x + rx, 0.75 + y, z + 0.75), Q.identity(), S.setScalar(1)); pole.setMatrixAt(i, M);
      // light colour: white alive, red when eliminated; dims around the hero spotlight
      const dead = t > ELIM[i];
      const k = hero && i === HERO ? 1 : 1 - dim * 0.75;
      ringL.setColorAt(i, dead ? C.set(RED).multiplyScalar(1.0) : C.set('#f2f4ff').multiplyScalar(0.95 * k));
      platRim.setColorAt(i, dead ? C.set(RED).multiplyScalar(0.9) : C.set(GOLD).multiplyScalar(0.8 * k));
    }
    for (const im of [plat, platRim, body, head, ringL, pole]) im.instanceMatrix.needsUpdate = true;
    ringL.instanceColor.needsUpdate = true; platRim.instanceColor.needsUpdate = true;
  };
  // hero + rival tripods (phone facing the player)
  const tripod = (x, z) => { const g = new THREE.Group(); g.position.set(x - 0.15, 0, z + 0.8); g.add(world.box({ size: [0.03, 1.4, 0.03], at: [0, 0.75, 0], color: '#1a1c30' })); g.add(world.box({ size: [0.16, 0.28, 0.03], at: [0, 1.5, 0], color: '#0a0b14' })); set.add(g); return g; };
  tripod(HX, HZ); tripod(RX, RZ);
  const recPill = pill(0.7, 0.26, 'REC', { at: [HX - 0.15, 1.92, HZ + 0.8], rot: [0, Math.PI, 0], bg: '#c42838', fg: '#ffffff', rim: '#ffffff', order: 6 }); set.add(recPill);
  const recFront = pill(0.6, 0.24, 'REC', { at: [HX + 0.55, 2.25, HZ - 0.2], bg: '#c42838', fg: '#ffffff', rim: '#ffffff', order: 6 }); set.add(recFront);
  // ---- board (back, faces +Z)
  const BY = 6.6, BZ = -15;
  set.add(world.box({ size: [12.4, 6.4, 0.3], at: [0, BY, BZ - 0.25], color: '#07081a' }));
  set.add(neonFrame(12.6, 6.6, { color: GOLD, at: [0, BY, BZ - 0.05], intensity: 0.8 }));
  for (const s of [-1, 1]) set.add(world.box({ size: [0.3, BY, 0.3], at: [s * 5.6, BY / 2 - 0.2, BZ - 0.3], color: '#1a1c30' }));
  const B = (w, h, draw, y, o = {}) => { const q = sign(w, h, draw, { px: 200, at: [0, BY + y, BZ + 0.05], order: 3, ...o }); q.visible = false; set.add(q); return q; };
  const title = neonText('LAST POST', { w: 9, h: 2.2, color: GOLD, at: [0, BY + 1.0, BZ + 0.06], intensity: 1.0 }); set.add(title);
  const sub = B(9, 1.3, (g, w, h) => drawBoardText(g, w, h, [['100 PLAYERS', 0.5, 0.7, '#ffffff']]), -1.6);
  const ruleT = B(9, 1.3, (g, w, h) => drawBoardText(g, w, h, [['ONE RULE', 0.5, 0.75, GOLD]]), 2.2);
  const rules = [['WHOEVER POSTS LAST', '#ffffff'], ['EACH DAY', '#ffffff'], ['IS ELIMINATED', RED]].map(([s, c], i) => B(7, 0.85, (g, w, h) => drawBoardText(g, w, h, [[s, 0.5, 0.78, c]]), 0.75 - i * 1.3));
  const days = {}; ['DAY 1', 'DAY 5', 'DAY 30'].forEach((s) => { days[s] = B(6, 1.4, (g, w, h) => drawBoardText(g, w, h, [[s, 0.5, 0.8, GOLD]]), 1.4); });
  const lefts = {}; [100, 99, 60, 2].forEach((n) => { lefts[n] = B(6, 1.5, (g, w, h) => drawBoardText(g, w, h, [[`${n} LEFT`, 0.5, 0.82, n === 2 ? RED : '#ffffff']]), -1.2); });
  const qNext = B(10, 1.5, (g, w, h) => drawBoardText(g, w, h, [['WHAT NEXT?', 0.5, 0.75, GOLD]]), 1.6);
  const cmt = B(7.6, 1.7, (g, w, h) => drawBoardText(g, w, h, [['COMMENT', 0.32, 0.36, '#ffffff'], ['A OR B', 0.74, 0.42, GOLD]]), 1.2);
  const part2 = B(7.6, 1.5, (g, w, h) => drawBoardText(g, w, h, [['MOST VOTES', 0.3, 0.36, '#ffffff'], ['= PART 2', 0.74, 0.4, CYAN]]), -1.3);
  // ---- choice cards in front of the board
  const card = (L, lines, x, col) => sign(2.6, 3.3, (g, w, h) => {
    g.fillStyle = 'rgba(8,10,26,0.95)'; rr(g, 8, 8, w - 16, h - 16, 40); g.fill(); g.lineWidth = 14; g.strokeStyle = col; g.stroke();
    g.fillStyle = col; g.beginPath(); g.arc(w / 2, h * 0.33, h * 0.19, 0, 7); g.fill(); txt(g, L, w / 2, h * 0.34, h * 0.26, '#ffffff');
    lines.forEach((s, i) => txt(g, s, w / 2, h * (0.66 + i * 0.15), fit(g, s, h * 0.12, w * 0.86), '#ffffff'));
  }, { px: 220, at: [x, BY - 0.2, BZ + 2.2], order: 5 });
  const cardA = card('A', ['HE COPIES', 'HER'], -3.7, CYAN); set.add(cardA);
  const cardB = card('B', ['HE SABOTAGES', 'HER'], 3.7, RED); set.add(cardB);
  set.add(fx.burst({ at: [-3.7, BY, BZ + 2.6], t0: T.A, count: 40, speed: 2.6, gravity: 3, life: 0.8, color: '#c0f0ff', mote: 0.05, intensity: 2.0, dir: [0, 0.2, 1], cone: 1.2, seed: 11 }));
  set.add(fx.burst({ at: [3.7, BY, BZ + 2.6], t0: T.B, count: 40, speed: 2.6, gravity: 3, life: 0.8, color: '#ffc0c8', mote: 0.05, intensity: 2.0, dir: [0, 0.2, 1], cone: 1.2, seed: 12 }));
  set.add(P.confetti({ at: [0, 9.5, BZ + 2], t0: T.comment, count: 160, speed: 5, gravity: 3, life: 2.0, colors: [GOLD, CYAN, RED, '#ffffff'], seed: 9 }));
  // ---- day-1 elimination callout
  const elimPill = pill(2.2, 0.5, 'ELIMINATED', { at: [PX(FIRST), 2.5, PZ(FIRST) + 0.2], bg: '#8a1424', fg: '#ffffff', rim: RED, order: 6 }); set.add(elimPill);
  set.add(fx.burst({ at: [PX(FIRST), 1.2, PZ(FIRST)], t0: ELIM[FIRST], count: 50, speed: 3, gravity: 4, life: 0.9, color: '#ffb0b8', mote: 0.05, intensity: 2.0, dir: [0, 1, 0], cone: 0.8, seed: 3 }));
  // ---- drowning in edits: strips swarm around the rival + hover over every pod
  const stripMats = [1, 2, 3].map((s) => world.flat({ map: world.drawnTexture(320, 96, (g, w, h) => drawStrip(g, w, h, s)), transparent: true, side: THREE.DoubleSide }));
  const swarm = []; const sr = mulberry32(5);
  for (let i = 0; i < 36; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.3), stripMats[i % 3]); m.renderOrder = 3; set.add(m); swarm.push([m, sr() * 6.28, 0.5 + sr() * 0.5, 0.5 + sr() * 1.9, sr() * 6.28, 0.5 + sr()]); }
  const hover = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.9, 0.27), stripMats[0], 200); hover.frustumCulled = false; set.add(hover);
  const hv = []; for (let i = 0; i < 200; i++) hv.push([Math.floor(sr() * 100), sr() * 6.28, sr(), 0.4 + sr() * 0.5]);
  // ---- hero: the timeline she refuses, NO TIMELINE icon, 47 badge, POSTED + ShifuCut holo
  const offer = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.4), stripMats[1]); offer.renderOrder = 3; set.add(offer);
  const noTL = sign(0.7, 0.7, (g, w, h) => { g.fillStyle = 'rgba(10,12,30,0.9)'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.save(); g.translate(w * 0.18, h * 0.38); drawStrip(g, w * 0.64, h * 0.24, 2); g.restore(); g.lineWidth = w * 0.08; g.strokeStyle = RED; g.beginPath(); g.arc(w / 2, h / 2, w * 0.42, 0, 7); g.stroke(); g.beginPath(); g.moveTo(w * 0.22, h * 0.78); g.lineTo(w * 0.78, h * 0.22); g.stroke(); }, { px: 240, at: [HX + 0.25, 2.25, HZ], order: 6 });
  set.add(noTL);
  const badge = pill(1.0, 0.5, '47', { at: [HX, 2.25, HZ], bg: GOLD, fg: INKC, rim: '#ffffff', order: 6 }); set.add(badge);
  const posted = pill(1.5, 0.42, 'POSTED', { at: [HX + 0.7, 2.0, HZ + 0.3], bg: '#14804a', fg: '#ffffff', rim: '#ffffff', order: 6 }); set.add(posted);
  // the app she uses (small, above her pod) on "how she does it": export -> Posted
  const holo = A.appPhone({ w: 0.28, at: [1.06, 2.04, HZ + 0.68], rot: [0, -0.82, 0], opts: { title: 'Day 30', preview: (g, x, y, w, h, t) => p47Preview(g, x, y, w, h, t) }, script: [{ t: 0, screen: 'export', dur: 1.0, opts: { doneText: 'Posted', hook: 'DAY 30. STILL POSTING', length: 34 } }] });
  set.add(holo.group);
  const qm = pill(0.55, 0.55, '?', { at: [RX, 2.3, RZ], bg: '#2a2f5a', fg: '#ffffff', rim: '#ffffff', order: 6 }); set.add(qm);
  const ex = pill(0.55, 0.55, '!', { at: [RX, 2.3, RZ], bg: GOLD, fg: INKC, rim: '#ffffff', order: 6 }); set.add(ex);
  set.add(P.confetti({ at: [HX + 0.6, 2.0, HZ + 0.3], t0: 27.15, count: 60, speed: 2.4, gravity: 2.5, life: 1.2, colors: [GRN, '#ffffff', GOLD], size: 0.05, seed: 7 }));
  // ---- light
  const amb = world.ambient({ sky: '#8a90d8', ground: '#1a1c40', intensity: 0.55 }); set.add(amb);
  const key = world.sun({ from: [6, 16, 14], to: [0, 0, 0], color: '#ffe8c8', intensity: 0.35, area: 26, mapSize: 2048 }); set.add(key);
  const coneH = P.lightCone({ at: [HX, 11, HZ], dir: [0, -1, 0], length: 11, radius: 1.6, color: '#fff0c8', opacity: 0.18, intensity: 1 }); set.add(coneH);
  const coneR = P.lightCone({ at: [RX, 11, RZ], dir: [0, -1, 0], length: 11, radius: 1.6, color: '#c8d8ff', opacity: 0.16, intensity: 1 }); set.add(coneR);
  const spotH = world.spot({ from: [HX, 9, HZ + 2], to: [HX, 0, HZ], color: '#fff0d0', intensity: 0.0, angle: 18, penumbra: 0.5 }); set.add(spotH);
  set.add(fx.dust({ center: [0, 4, 4], size: [24, 6, 16], count: 90, color: '#e8e0ff', mote: 0.035, intensity: 0.9 }));
  const CA = new THREE.Color();
  set.onUpdate((t) => {
    placeAll(t);
    const dim = dimHero(t), last2 = seg(t, 29.4, 30.4);
    amb.intensity = 0.55 - 0.3 * Math.max(dim, last2 * (t < 35 ? 1 : 0.4));
    coneH.object.visible = dim > 0.5 || (t > 29.4 && t < 35.1); coneR.object.visible = t > 29.4 && t < 35.1;
    // board phases (clean swaps on the spoken words)
    const vis = (q, on, t0) => { q.visible = on; if (on) q.scale.setScalar(t0 != null ? 0.8 + 0.2 * E.outBack(seg(t, t0, t0 + 0.3), 2.5) : 1); };
    title.visible = t < 2.9; sub.visible = t < 2.9;
    vis(ruleT, t >= 2.9 && t < 7.8, T.rule - 0.05);
    rules.forEach((q, i) => { const t0 = [T.whoever, T.each, T.elim][i] - 0.05; vis(q, t >= t0 && t < 7.8, t0); });
    const dayK = t < 7.8 ? null : t < T.five ? 'DAY 1' : t < T.thirty ? 'DAY 5' : t < 35.1 ? 'DAY 30' : null;
    for (const k in days) vis(days[k], k === dayK, k === 'DAY 1' ? T.day1 : k === 'DAY 5' ? T.five : T.thirty);
    const n = t < 7.8 || t >= 35.1 ? null : t < T.ninety ? 100 : t < T.sixty ? (t < T.five ? 99 : 99) : t < T.two ? 60 : 2;
    for (const k in lefts) vis(lefts[k], +k === n, +k === 99 ? T.ninety : +k === 60 ? T.sixty : +k === 2 ? T.two : null);
    if (t < 2.9) sub.visible = true;
    vis(qNext, t >= 35.1 && t < T.A - 0.1, 35.1);
    vis(cmt, t >= T.comment - 0.05, T.comment - 0.05);
    vis(part2, t >= T.decides - 0.1, T.decides - 0.1);
    const eu = E.inOutCubic(seg(t, T.comment - 0.25, T.comment + 0.2));
    setS(cardA, t > T.A - 0.05 ? pop(t, T.A - 0.05, 0.35) * (1 - 0.15 * eu) : 0); cardA.rotation.z = 0.05 + bob(t, 0.015, 0.5);
    setS(cardB, t > T.B - 0.05 ? pop(t, T.B - 0.05, 0.35) * (1 - 0.15 * eu) : 0); cardB.rotation.z = -0.05 + bob(t, 0.015, 0.5, 0.3);
    cardA.position.x = lerp(-3.7, -3.0, eu); cardB.position.x = lerp(3.7, 3.0, eu); cardA.position.y = cardB.position.y = BY - 0.2 - eu * 0.6;
    // day-1
    setS(elimPill, t > ELIM[FIRST] && t < 10.4 ? pop(t, ELIM[FIRST], 0.3) : 0); elimPill.position.y = 2.5 + sinkOf(FIRST, t) * 0.2;
    // drowning swarm (12.4 - 15.3)
    const sw = t > 12.4 && t < 15.3;
    swarm.forEach(([m, ph, rad, hgt, sp, spd]) => { m.visible = sw; if (!sw) return; const a = ph + (t - 12.4) * spd * 2.2; const pile = clamp01((t - 12.4) / 2.6); m.position.set(RX + Math.sin(a) * (rad + 0.3 - pile * 0.2), 0.4 + hgt * (0.4 + pile * 0.8) + Math.sin(t * 3 + sp) * 0.15, RZ + Math.cos(a) * (rad + 0.3 - pile * 0.2)); m.rotation.set(Math.sin(t * 2 + sp) * 0.5, a + Math.PI / 2, Math.sin(t * 1.7 + ph) * 0.4); });
    hover.visible = sw;
    if (sw) { hv.forEach(([p, ph, o, r2], i) => { const a = ph + t * 1.2; Q.setFromEuler(new THREE.Euler(0.3 * Math.sin(t + ph), a, 0)); M.compose(V.set(PX(p) + Math.sin(a) * r2, 1.7 + o * 1.4 + Math.sin(t * 2 + ph) * 0.1 + sinkOf(p, t), PZ(p) + Math.cos(a) * r2), Q, S.setScalar(p === HERO || t > ELIM[p] ? 0.0001 : 1)); hover.setMatrixAt(i, M); }); hover.instanceMatrix.needsUpdate = true; }
    // hero beats
    const ou = seg(t, 17.35, T.touches), back = seg(t, T.touches, T.touches + 0.5);
    offer.visible = t > 17.35 && t < T.touches + 0.5;
    offer.position.set(HX - 2.2 + ou * 1.6 - back * 2.5, 1.5 + Math.sin(t * 3) * 0.05 + back * 1.0, HZ + 0.5 + back * 0.4); offer.rotation.set(0, 0.3, back * 3);
    setS(noTL, t > T.timeline - 0.05 && t < 19.7 ? pop(t, T.timeline - 0.05, 0.3) : 0);
    setS(badge, t > T.forty - 0.05 && t < 17.3 ? pop(t, T.forty - 0.05, 0.35) : 0); badge.position.y = 2.25 + bob(t, 0.03, 0.8);
    setS(recPill, t > T.records - 0.05 && t < 21 ? pop(t, T.records - 0.05, 0.3) : (t > T.recording - 0.05 && t < 29.4 ? pop(t, T.recording - 0.05, 0.3) : 0));
    setS(recFront, t > T.recording - 0.05 && t < 29.4 ? pop(t, T.recording - 0.05, 0.3) : (t > T.records - 0.05 && t < 20.9 ? pop(t, T.records - 0.05, 0.3) : 0));
    const pu = seg(t, 27.1, 28.6); posted.visible = t > 27.1 && t < 28.7; if (posted.visible) { posted.position.y = 2.0 + E.outCubic(pu) * 1.2; posted.scale.setScalar(pop(t, 27.1, 0.3) * (1 - seg(t, 28.4, 28.7))); }
    setS(holo.group, t > T.how - 0.05 && t < 35.15 ? pop(t, T.how - 0.05, 0.35) : 0); holo.group.position.y = 2.04 + bob(t, 0.02, 0.7); if (holo.group.visible) holo.tick(t - T.how + 0.05);
    setS(qm, t > 32.45 && t < T.figured - 0.05 ? pop(t, 32.45, 0.3) : 0);
    setS(ex, t > T.figured - 0.05 && t < 35.15 ? pop(t, T.figured - 0.05, 0.3, 3) : 0);
    spotH.intensity = dim > 0.5 ? 0.6 : 0;
  });
  return set;
}

// ---------------------------------------------------------------- SET: ShifuCut (magic moment): the real app UI on a floating phone
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
const APP = { ed: 23.1, cap: 25.95 };
// phone clock: home (v 0) -> editor (v 10, snips on "pauses" / "ums") -> captions (v 20, on "captions")
function phoneV(t) {
  if (t < APP.ed) return t - 20.55;
  if (t < APP.cap) return 10 + 4 * pw(t, [[APP.ed, 0], [T.pauses - 0.1, 0.3], [T.ums + 0.1, 0.6], [25.6, 0.78], [APP.cap, 0.9]]);
  return 20 + (t - APP.cap);
}
const p47Preview = (g, x, y, w, h, t) => A.creatorPreview(g, x, y, w, h, t, { skin: '#e8b48f', hair: '#1c1420', shirt: '#ffb43a', room: '#8a90d8' });
const PW = 2.0, PC = [0, 3.6, -4];
function app() {
  const set = new Set3D({
    background: '#05061a', fog: { color: '#0a0c2a', density: 0.024 },
    grade: { vignette: 0.38, vignetteColor: '#02020a', saturation: 1.08 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: '#ffffff',
  });
  set.add(new THREE.GridHelper(220, 110, new THREE.Color(CYAN).multiplyScalar(0.5), new THREE.Color('#1a1c50')));
  const ED = { title: 'Day 30', hook: 'DAY 30. STILL POSTING', words: ['day', '30', 'still', 'posting'], cuts: 47, fillers: ['pause', 'um', 'pause', 'um', 'uh', 'pause'], rawLength: 96, length: 34 };
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Player 47', title: 'Day 30', count: 30, preview: p47Preview }, script: [
    { t: 0, screen: 'home', dur: 1.2 },
    { t: 10, screen: 'editor', dur: 4, opts: ED },
    { t: 20, screen: 'captions', dur: 1.0, opts: { words: ['day', '30', 'still', 'posting'] } },
  ] });
  set.add(ph.group);
  // raw clip card flies into the phone on "ShifuCut"
  const clipCard = sign(1.9, 1.15, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d65b8a'); gr.addColorStop(1, '#5b6bd6'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#10132a'; g.beginPath(); g.arc(w * 0.35, h * 0.45, h * 0.16, 0, 7); g.fill(); rr(g, w * 0.2, h * 0.62, w * 0.3, h * 0.4, 20); g.fill(); g.fillStyle = 'rgba(0,0,0,0.6)'; rr(g, w * 0.55, h * 0.1, w * 0.4, h * 0.22, 16); g.fill(); txt(g, 'RAW', w * 0.75, h * 0.21, h * 0.13, '#ffffff'); g.lineWidth = 12; g.strokeStyle = '#ffffff'; g.strokeRect(6, 6, w - 12, h - 12); }, { px: 220, order: 5 });
  set.add(clipCard);
  set.add(fx.burst({ at: [PC[0], PC[1], PC[2] + 0.3], t0: T.shifu, count: 50, speed: 2.6, gravity: 2, life: 0.8, color: '#c8f0ff', mote: 0.05, intensity: 1.8, dir: [0, 0, 1], cone: 1.2, seed: 4 }));
  // 3D snip flourish: red filler chunks pop off the phone's timeline on "pauses" and "ums"
  const chunkTex = {};
  const ctex = (lab) => chunkTex[lab] ??= world.drawnTexture(256, 150, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke();
    txt(g, lab, w / 2, h * 0.52, fit(g, lab, h * 0.42, w * 0.8), '#ffffff');
  });
  const TLY = PC[1] - PW * 2.08 * 0.27;
  const chunks = [['PAUSE', T.pauses], ['PAUSE', T.pauses + 0.08], ['PAUSE', T.pauses + 0.16], ['UM', T.ums - 0.05], ['UM', T.ums + 0.03], ['UH', T.ums + 0.11]].map(([lab, t0], i) => {
    const m = world.quad({ size: [0.62, 0.36], at: [0, 0, 0], material: world.flat({ map: ctex(lab), transparent: true, depthWrite: false }) }); m.renderOrder = 6; set.add(m);
    const side = i % 2 ? 1 : -1; return { m, t0, x0: -0.7 + (i % 3) * 0.6, vx: side * (1.6 + (i % 3) * 0.5), vy: 1.6 + (i % 3) * 0.6 };
  });
  set.add(fx.burst({ at: [0, TLY, PC[2] + 0.3], t0: T.pauses, count: 40, speed: 3, gravity: 5, life: 0.8, color: '#ffb0b8', mote: 0.05, intensity: 1.8, dir: [0, 0.4, 1], cone: 1.2, seed: 60 }));
  set.add(fx.burst({ at: [0, TLY, PC[2] + 0.3], t0: T.ums, count: 40, speed: 3, gravity: 5, life: 0.8, color: '#ffb0b8', mote: 0.05, intensity: 1.8, dir: [0, 0.4, 1], cone: 1.2, seed: 61 }));
  set.add(fx.dust({ center: [0, 4, -3], size: [10, 6, 6], count: 50, color: '#c8d8ff', mote: 0.025, intensity: 0.8 }));
  set.add(world.ambient({ sky: '#c8d0ff', ground: '#1a1c40', intensity: 0.7 }));
  set.add(world.sun({ from: [3, 8, 6], to: PC, color: '#e8ecff', intensity: 0.4, area: 10, mapSize: 1024 }));
  set.onUpdate((t) => {
    ph.tick(phoneV(t));
    ph.group.position.set(PC[0], PC[1] + bob(t, 0.025, 0.5), PC[2]); ph.group.rotation.set(0, Math.sin(t * 0.4) * 0.03, 0);
    const cu = seg(t, 20.85, T.shifu);
    clipCard.visible = t < T.shifu + 0.05;
    if (clipCard.visible) { const u = E.inOutCubic(cu); clipCard.position.set(lerp(-3.6, 0, u), 3.6 + Math.sin(u * Math.PI) * 1.0, lerp(-1.5, -3.85, u)); clipCard.rotation.set(0, lerp(0.5, 0, u), Math.sin(u * 6) * 0.15); clipCard.scale.setScalar(1 - Math.max(0, u - 0.8) * 4.5); }
    chunks.forEach(({ m, t0, x0, vx, vy }) => {
      const a = t - t0; m.visible = a > 0 && a < 0.95; if (!m.visible) return;
      m.position.set(x0 + vx * a, TLY + vy * a - 3.5 * a * a, PC[2] + 0.2 + a * 2.2); m.rotation.z = vx * a * 0.6; setS(m, E.outBack(seg(a, 0, 0.15), 2) * clamp01(1.3 - a * 1.2));
    });
  });
  return set;
}

// ---------------------------------------------------------------- shots
const shot = (o) => ({ transition: { type: 'dissolve', frames: 4 }, ...o });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const TALK_A = ['point', { headTilt: 6 }], TALK_B = ['holdOut', { headTilt: -4, headNod: 4 }];
const hero = (t0, extra = []) => ({ at: [HX, 0.16, HZ], face: 0, track: [{ t: t0, pose: 'stand', expr: 'smug' }, ...extra] });
const rival = (t0, extra = []) => ({ at: [RX, 0.16, RZ], face: 0, track: [{ t: t0, pose: 'stand', expr: 'neutral' }, ...extra] });

export default defineVideo({
  cast: {
    p47: { size: 0.5, body: { color: '#ffb43a', pattern: 'plain', width: 0.62 }, hair: { style: 'bun', color: '#1c1420' }, expr: 'smug' },
    rival: { size: 0.5, body: { color: '#4a5a8a', pattern: 'stripes', count: 3, accent: '#2a3458', width: 0.7 }, hair: { style: 'cap', color: '#2a1a12' }, expr: 'neutral' },
  },
  sets: { arena, app },

  shots: [
    // ---- A. THE GAME
    cut({ id: 'hook', set: 'arena', start: 0,
      camera: [{ t: 0, pos: [9, 13, 20], look: [0, 3, -6], fov: 60, push: 0.04, arc: -4 },
        { t: 0.02, frames: 52, pos: [5, 4.5, 17], look: [0, 4, -10], fov: 60, push: 0.05, arc: -3, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.creators, 0.06, 0.2]] }),
      actors: { p47: hero(0), rival: rival(0) },
    }),
    cut({ id: 'room', set: 'arena', start: 1.85,
      camera: [{ t: 1.8, pos: [-16.5, 1.7, 5], look: [2, 2.5, -6], fov: 62, push: 0.06, arc: 4 }],
      update: P.camFx({ punch: [[T.room, 0.08, 0.2]] }),
      actors: { p47: hero(1.8), rival: rival(1.8) },
    }),
    cut({ id: 'rule1', set: 'arena', start: 2.95,
      camera: [{ t: 2.9, pos: [0, 6.1, -4.5], look: [0, 6.8, -15], fov: 58, push: 0.06, arc: 1.5 }],
      update: P.camFx({ punch: [[T.rule, 0.1, 0.2], [T.whoever, 0.06, 0.18]] }),
    }),
    cut({ id: 'rule2', set: 'arena', start: 5.45,
      camera: [{ t: 5.4, pos: [1.5, 4.8, -2.0], look: [-0.2, 5.8, -15], fov: 58, push: 0.06, arc: -2 }],
      update: P.camFx({ punch: [[T.each, 0.06, 0.18], [T.elim, 0.12, 0.2]], hits: [T.elim], hitAmp: 0.08, dutch: (t) => -6 * E.outCubic(seg(t, T.elim, T.elim + 0.3)) }),
    }),
    cut({ id: 'day1', set: 'arena', start: 7.8,
      camera: [{ t: 7.75, pos: [7.2, 3.0, 3.5], look: [3.6, 1.2, -1.2], fov: 54, push: 0.08, arc: 2 }],
      update: P.camFx({ hits: [ELIM[FIRST] + 0.25], hitAmp: 0.05, punch: [[ELIM[FIRST], 0.08, 0.2]] }),
    }),
    cut({ id: 'board99', set: 'arena', start: 8.95,
      camera: [{ t: 8.9, pos: [-1.6, 5.4, -2.6], look: [0, 6.0, -15], fov: 56, push: 0.07, arc: 2 }],
      update: P.camFx({ punch: [[T.ninety, 0.1, 0.2]] }),
    }),
    cut({ id: 'day5', set: 'arena', start: 10.45,
      camera: [{ t: 10.4, pos: [0, 16, 13], look: [0, 1.5, -5], fov: 60, push: 0.05, arc: -4 }],
      update: P.camFx({ punch: [[T.sixty, 0.1, 0.2]], hits: [T.sixty], hitAmp: 0.05 }),
      actors: { p47: hero(10.4), rival: rival(10.4) },
    }),
    // ---- B. DROWNING
    cut({ id: 'drown', set: 'arena', start: 12.45,
      camera: [{ t: 12.4, pos: [RX - 2.4, 2.3, RZ + 3.4], look: [RX, 0.9, RZ], fov: 56, push: 0.05, arc: -10 },
        { t: 13.9, frames: 16, pos: [RX + 1.0, 2.6, RZ + 3.4], look: [RX, 1.0, RZ], fov: 58, push: 0.05, arc: 8, ease: 'inOutCubic' }],
      update: P.camFx({ shake: 0.008, punch: [[T.drowning, 0.08, 0.18]] }),
      actors: { rival: rival(12.4, [{ t: 12.4, pose: 'facepalm', expr: 'worried' }, ...P.loop({ t0: T.drowning, t1: 15.3, poses: ['cower', ['cower', { lean: 6 }]], every: 5, expr: 'furious' })]), p47: hero(12.4) },
    }),
    // ---- C. PLAYER 47
    cut({ id: 'except', set: 'arena', start: 15.2,
      camera: [{ t: 15.15, pos: [HX - 1.9, 1.8, HZ + 5.2], look: [HX, 1.6, HZ], fov: 52, push: 0.16, arc: 2 }],
      update: P.camFx({ punch: [[T.except, 0.06, 0.18], [T.forty, 0.1, 0.2]], hits: [T.except], hitAmp: 0.04 }),
      actors: { p47: hero(15.1, [{ t: T.forty, pose: ['hips', { headTilt: 6 }], expr: 'smug' }]), rival: rival(15.1, [{ t: 15.1, pose: 'cower', expr: 'worried' }]) },
    }),
    cut({ id: 'never', set: 'arena', start: 17.3,
      camera: [{ t: 17.25, pos: [HX - 1.5, 1.6, HZ + 2.4], look: [HX, 1.7, HZ], fov: 52, push: 0.08, arc: -2 }],
      update: P.camFx({ punch: [[T.touches, 0.06, 0.16], [T.timeline, 0.1, 0.2]] }),
      actors: { p47: hero(17.2, [{ t: 17.2, pose: ['crossed', { headTurn: -12 }], expr: 'smug' }, { t: T.touches - 0.1, pose: ['mirror', ['push', { headTurn: -14 }]], expr: 'skeptical' }, { t: T.touches + 0.5, pose: 'crossed', expr: 'smug' }]) },
    }),
    cut({ id: 'records', set: 'arena', start: 19.65,
      camera: [{ t: 19.6, pos: [HX - 1.1, 1.55, HZ + 2.1], look: [HX, 1.5, HZ], fov: 50, push: 0.1, arc: 2.5 }],
      update: P.camFx({ punch: [[T.records, 0.1, 0.18]] }),
      actors: { p47: { ...hero(19.6, P.loop({ t0: 19.7, t1: 21, poses: [TALK_A, TALK_B], every: 6, expr: 'happy' })), talk: [[19.9, 20.8]] } },
    }),
    // ---- D. SHIFUCUT (the real app, close and nearly face-on)
    cut({ id: 'import', set: 'app', start: 20.9,
      camera: [{ t: 20.85, pos: [-2.4, 3.3, 4.6], look: [-0.7, 3.2, -4], fov: 54, push: 0.05, arc: 3 }],
      update: P.camFx({ punch: [[T.shifu, 0.06, 0.2]] }),
    }),
    cut({ id: 'pauses', set: 'app', start: APP.ed,
      camera: [{ t: APP.ed - 0.05, pos: [-1.0, 2.6, 2.55], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: 1.5 }],
      update: P.camFx({ hits: [T.pauses], hitAmp: 0.03 }),
    }),
    cut({ id: 'ums', set: 'app', start: 24.65,
      camera: [{ t: 24.6, pos: [1.0, 2.6, 2.6], look: [0, 2.57, -4], fov: 50, push: 0.025, arc: -1.5 }],
      update: P.camFx({ hits: [T.ums], hitAmp: 0.03 }),
    }),
    cut({ id: 'captions', set: 'app', start: APP.cap,
      camera: [{ t: APP.cap - 0.05, pos: [-0.3, 2.55, 2.65], look: [0, 2.57, -4], fov: 50, push: 0.03, arc: 1.5 }],
      update: P.camFx({ punch: [[T.captions, 0.03, 0.16]] }),
    }),
    cut({ id: 'already', set: 'arena', start: 26.95,
      camera: [{ t: 26.9, pos: [HX - 1.7, 1.7, HZ + 2.7], look: [HX, 1.6, HZ], fov: 54, push: 0.08, arc: -2 }],
      update: P.camFx({ punch: [[T.recording, 0.08, 0.18]] }),
      actors: { p47: { ...hero(26.9, [{ t: 26.9, pose: 'cheer', expr: 'excited' }, ...P.loop({ t0: T.recording - 0.1, t1: 29.5, poses: [TALK_A, TALK_B], every: 6, expr: 'happy' })]), talk: [[T.recording, 29.3]] }, rival: rival(26.9) },
    }),
    // ---- E. DAY 30
    cut({ id: 'day30', set: 'arena', start: 29.4,
      camera: [{ t: 29.35, pos: [-4, 14, 13.5], look: [0, 1, -1], fov: 58, push: 0.05, arc: 3 }],
      update: P.camFx({ punch: [[T.thirty, 0.08, 0.2]] }),
      actors: { p47: hero(29.3, P.loop({ t0: 29.4, t1: 30.8, poses: [TALK_A, TALK_B], every: 6 })), rival: rival(29.3, [{ t: 29.3, pose: 'cower', expr: 'worried' }]) },
    }),
    cut({ id: 'twoLeft', set: 'arena', start: 30.7,
      camera: [{ t: 30.65, pos: [0, 1.1, 18.2], look: [0, 3.0, 0], fov: 58, push: 0.07, arc: 1.5 }],
      update: P.camFx({ punch: [[T.two, 0.1, 0.2]], hits: [T.two], hitAmp: 0.04 }),
      actors: { p47: hero(30.6, [{ t: 30.6, pose: 'hips', expr: 'smug' }]), rival: rival(30.6, [{ t: 30.6, pose: 'crossed', expr: 'suspicious' }]) },
    }),
    cut({ id: 'rival', set: 'arena', start: 32.2,
      camera: [{ t: 32.15, pos: [RX + 1.1, 1.65, RZ + 2.1], look: [RX, 1.55, RZ], fov: 46, push: 0.1, arc: 2 }],
      update: P.camFx({ punch: [[T.figured, 0.12, 0.2]], hits: [T.figured], hitAmp: 0.04 }),
      actors: { rival: rival(32.1, [{ t: 32.1, pose: ['think', { headTilt: 8 }], face: 50, expr: 'suspicious' }, { t: T.figured - 0.05, pose: ['point', { headTilt: -4 }], face: 50, expr: 'surprised' }]) },
    }),
    cut({ id: 'ots', set: 'arena', start: 33.4,
      camera: [{ t: 33.35, pos: [-0.6, 1.9, HZ + 2.3], look: [HX - 0.1, 1.6, HZ], fov: 50, push: 0.1, arc: -1 }],
      update: P.camFx({ punch: [[T.how, 0.1, 0.2]] }),
      actors: { rival: rival(33.3, [{ t: 33.3, pose: 'stand', face: 75, expr: 'suspicious' }]), p47: { ...hero(33.3, P.loop({ t0: 33.4, t1: 35.2, poses: [TALK_A, TALK_B], every: 6, expr: 'happy' })), talk: [[33.5, 35.1]] } },
    }),
    // ---- F. CHOICE
    cut({ id: 'cardA', set: 'arena', start: 35.15,
      camera: [{ t: 35.1, pos: [-3.2, 6.0, -3.0], look: [-3.7, 6.1, -12.8], fov: 56, push: 0.07, arc: -2 }],
      update: P.camFx({ punch: [[T.A, 0.1, 0.2]], hits: [T.A], hitAmp: 0.05 }),
    }),
    cut({ id: 'cardB', set: 'arena', start: 37.15,
      camera: [{ t: 37.1, pos: [3.2, 6.0, -3.0], look: [3.7, 6.1, -12.8], fov: 56, push: 0.07, arc: 2 }],
      update: P.camFx({ punch: [[T.B, 0.1, 0.2]], hits: [T.B], hitAmp: 0.05 }),
    }),
    cut({ id: 'end', set: 'arena', start: 39.85,
      camera: [{ t: 39.8, pos: [0, 6.0, 1.5], look: [0, 6.6, -13], fov: 60, push: 0.05, arc: 1.2 },
        { t: 41.45, frames: 18, pos: [0, 6.3, 0.2], look: [0, 6.3, -14], fov: 60, push: 0.05, arc: -1.2, ease: 'inOutCubic' }],
      update: P.camFx({ punch: [[T.comment, 0.06, 0.18], [T.decides, 0.06, 0.18]] }),
    }),
  ],

  fx: [
    fx.flash({ t: T.elim, frames: 3, strength: 0.25, bloom: 0.3, color: '#ffb0b8' }),
    fx.flash({ t: T.pauses, frames: 3, strength: 0.2, bloom: 0.3, color: '#ffd0d0' }),
    fx.flash({ t: T.figured, frames: 3, strength: 0.22, bloom: 0.3, color: '#fff0c8' }),
    fx.flash({ t: T.comment, frames: 4, strength: 0.25, bloom: 0.35, color: '#fff0d0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 22, sections: [{ t: 29.4, gainDb: -4 }, { t: 32.2, gainDb: -7 }, { t: T.A - 0.2, gainDb: -2 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -15 },
      { t: T.creators, file: 'audio/boom.wav', peakDb: -16 },
      { t: 1.85, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.room, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.rule, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.whoever, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.each, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.elim, file: 'audio/boom.wav', peakDb: -12 },
      { t: ELIM[FIRST], file: 'audio/fail.wav', peakDb: -18 },
      { t: ELIM[FIRST] + 0.3, file: 'audio/thud.wav', peakDb: -18 },
      { t: T.ninety, file: 'audio/click.wav', peakDb: -18 },
      ...[10.75, 11.0, 11.25, 11.5].map((t) => ({ t, file: 'audio/thud.wav', peakDb: -22 })),
      { t: T.sixty, file: 'audio/punch.wav', peakDb: -15 },
      { t: 12.45, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.drowning, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.except, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.forty, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.touches, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.timeline, file: 'audio/pop.wav', peakDb: -18 },
      { t: T.records, file: 'audio/shutter.wav', peakDb: -18 },
      { t: 20.9, file: 'audio/whoosh.wav', peakDb: -16 },
      { t: T.shifu, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.pauses, file: 'audio/snip.wav', peakDb: -14 },
      { t: T.ums, file: 'audio/snip.wav', peakDb: -15 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.captions + 0.22, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.captions + 0.44, file: 'audio/pop.wav', peakDb: -22 },
      { t: 27.1, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.recording, file: 'audio/shutter.wav', peakDb: -20 },
      { t: 29.45, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.thirty, file: 'audio/thud.wav', peakDb: -16 },
      { t: T.two, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.figured, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: T.how, file: 'audio/bubble.wav', peakDb: -20 },
      { t: T.A, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.B, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.comment, file: 'audio/boom.wav', peakDb: -14 },
      { t: T.decides, file: 'audio/ding.wav', peakDb: -18 },
    ],
  },
});
