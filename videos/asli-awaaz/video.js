// asli-awaaz: "Feed khol ke dekho..." (keyword ASLI).
// Cool grey world of identical shop mannequins (one mould, a wall of them), NAKLI stamp, a money tap that shuts,
// then Kabir walks in with an orange lantern and warms the hall up; the real ShifuCut app stands in the hall like
// a door; last image: a field of mannequins with one human in colour. Camera: cranes, trucks and orbits.
import { defineVideo, Set3D, world, fx, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';
import { S, pill, dyn, pw, within, show, box, cyl, ball, waveBars, humanAmp, coin, head, faceMap, mannequins, commentCard, packShots } from './kit.js';

const { pop, popOut, seg, E, setS, bob, txt, rr, fit, toon, clamp01, lerp } = P;

// ---------------------------------------------------------------- word times (words.json)
const T = {
  khol: 0.41, dekho: 0.77, aadhi: 1.52, asli1: 2.37, chehra: 2.73, asli2: 3.48, awaaz: 3.77, sab: 4.57, ai: 4.88,
  platforms: 5.84, keh: 6.49, nakli: 7.37, ek: 8.01, jaisa: 8.16, content: 8.48, kamai: 9.04, nahi: 9.37, karega: 9.56,
  jeetega: 10.48, kaun: 10.93, jo: 11.61, asli3: 11.85, awaaz2: 13.21, tumhari2: 13.8, atak: 14.21, kahani: 15.12,
  bas: 15.95, ek2: 16.25, problem: 16.48, asli4: 17.45, record: 18.06, aasaan: 18.73, edit: 19.61, nahi2: 20.16, isiliye: 20.89, shifu: 21.45,
  nakli2: 22.8, nahi3: 23.12, banata: 23.32, sirf: 24.25, umm: 24.73, lambe: 25.45, pause: 25.93, retakes: 26.48, kaatta: 26.93, sabse: 27.77, dumdaar: 28.25, line: 28.73, aage: 29.05, lagata0: 29.29, captions: 30.2,
  chehra2: 31.64, awaaz3: 32.73, kahani2: 33.87, bas2: 34.97, editing: 35.45, gayab: 35.92, bheed: 37.2, insaan: 37.77, alag: 38.37, agar: 39.45, ho: 40.41, comment: 40.8, key: 41.52,
};
const G1 = '#8f979d', G2 = '#5f676e', G3 = '#3a4147', G4 = '#262b30', ORG = '#ff8a2a', ORGD = '#d9581a', CREAM = '#efe0c8', INKC = '#22181a', RED = '#d8323f';
const FOG = ['#3a4147', 0.04];

// ---------------------------------------------------------------- 2D drawings
/** Kabir, drawn flat (phone previews and big panels). */
function drawKabir(g, cx, cy, R, talk = 0.4) {
  g.lineWidth = R * 0.1; g.strokeStyle = INKC; g.lineJoin = 'round';
  g.fillStyle = ORG; rr(g, cx - R * 1.0, cy + R * 0.85, R * 2.0, R * 2.8, R * 0.7); g.fill(); g.stroke();
  g.strokeStyle = CREAM; g.lineWidth = R * 0.16; g.beginPath(); g.moveTo(cx, cy + R * 1.0); g.lineTo(cx, cy + R * 2.0); g.stroke(); g.lineWidth = R * 0.1; g.strokeStyle = INKC;
  g.fillStyle = '#c98d5e'; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#1c1416'; g.beginPath(); g.arc(cx, cy, R * 1.03, Math.PI * 1.08, Math.PI * 1.92); g.quadraticCurveTo(cx + R * 0.2, cy - R * 0.75, cx - R * 0.98, cy - R * 0.28); g.fill();
  g.fillStyle = INKC; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * R * 0.34, cy + R * 0.02, R * 0.09, R * 0.13, 0, 0, 7); g.fill(); }
  g.fillStyle = '#6b1f28'; g.beginPath(); g.ellipse(cx, cy + R * 0.42, R * 0.24, R * (0.05 + 0.18 * talk), 0, 0, 7); g.fill();
}
function warmBack(g, x, y, w, h) {
  g.fillStyle = '#4a4038'; g.fillRect(x, y, w, h); const gr = g.createRadialGradient(x + w * 0.5, y + h * 0.45, 0, x + w * 0.5, y + h * 0.45, h * 0.62); gr.addColorStop(0, '#f2a452'); gr.addColorStop(0.55, '#b8642c'); gr.addColorStop(1, 'rgba(74,64,56,0)'); g.fillStyle = gr; g.fillRect(x, y, w, h);
}
function kabirPreview(g, x, y, w, h, t) { g.save(); rr(g, x, y, w, h, 6); g.clip(); warmBack(g, x, y, w, h); drawKabir(g, x + w / 2, y + h * 0.44 + Math.sin(t * 2.4) * h * 0.006, w * 0.21, Math.abs(Math.sin(t * 9))); g.restore(); }
function drawMannequin(g, W, H) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#aeb6bb'); gr.addColorStop(1, '#7c858b'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H * 0.4, R = W * 0.25; g.fillStyle = '#5f686f'; g.beginPath(); g.ellipse(cx, H * 1.02, W * 0.46, H * 0.3, 0, 0, 7); g.fill(); g.fillStyle = '#c3cacd'; g.fillRect(cx - R * 0.36, cy + R * 0.8, R * 0.72, R * 1.3); g.fillStyle = '#d3d9db'; g.beginPath(); g.ellipse(cx, cy, R, R * 1.32, 0, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.ellipse(cx - R * 0.4, cy - R * 0.6, R * 0.2, R * 0.38, 0.4, 0, 7); g.fill();
  for (const s of [-1, 1]) { g.fillStyle = '#eef1f2'; g.beginPath(); g.ellipse(cx + s * R * 0.4, cy, R * 0.2, R * 0.12, 0, 0, 7); g.fill(); g.fillStyle = '#6d767c'; g.beginPath(); g.arc(cx + s * R * 0.4, cy, R * 0.1, 0, 7); g.fill(); g.strokeStyle = '#7f888e'; g.lineWidth = R * 0.07; g.beginPath(); g.moveTo(cx + s * R * 0.18, cy - R * 0.28); g.quadraticCurveTo(cx + s * R * 0.4, cy - R * 0.42, cx + s * R * 0.64, cy - R * 0.26); g.stroke(); }
  g.fillStyle = '#8d969c'; g.beginPath(); g.ellipse(cx, cy + R * 0.66, R * 0.3, R * 0.1, 0, 0, 7); g.fill();
}
const STORY = {
  cycle(g, W, H) { const s = g.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#f7a04a'); s.addColorStop(1, '#ffd58a'); g.fillStyle = s; g.fillRect(0, 0, W, H); g.fillStyle = '#ffeab8'; g.beginPath(); g.arc(W * 0.72, H * 0.4, H * 0.15, 0, 7); g.fill(); g.fillStyle = '#8a4a26'; g.fillRect(0, H * 0.8, W, H * 0.2); const u = H * 0.12, y = H * 0.7; g.strokeStyle = INKC; g.lineWidth = u * 0.16; g.lineCap = 'round'; for (const x of [0.3, 0.58]) { g.beginPath(); g.arc(W * x, y, u, 0, 7); g.stroke(); } g.beginPath(); g.moveTo(W * 0.3, y); g.lineTo(W * 0.4, y - u * 1.1); g.lineTo(W * 0.54, y - u * 1.1); g.lineTo(W * 0.58, y); g.moveTo(W * 0.4, y - u * 1.1); g.lineTo(W * 0.45, y); g.lineTo(W * 0.54, y - u * 1.1); g.lineTo(W * 0.53, y - u * 1.7); g.stroke(); for (const [x, yy, r, c, b] of [[0.42, 0.24, 0.085, '#c98d5e', '#3f7f8a'], [0.29, 0.36, 0.065, '#c98d5e', ORG]]) { g.lineWidth = u * 0.13; g.fillStyle = b; rr(g, W * x - H * r * 0.8, H * yy + H * r * 0.7, H * r * 1.6, H * r * 2.4, H * r * 0.6); g.fill(); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(W * x, H * yy, H * r, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#1c1416'; g.beginPath(); g.arc(W * x, H * yy, H * r, Math.PI * 1.05, Math.PI * 1.95); g.fill(); } },
  chai(g, W, H) { g.fillStyle = '#7a3f2a'; g.fillRect(0, 0, W, H); g.fillStyle = '#a8562e'; g.fillRect(0, H * 0.72, W, H * 0.28); const cx = W / 2; g.fillStyle = '#e8b06a'; g.strokeStyle = INKC; g.lineWidth = W * 0.022; g.beginPath(); g.moveTo(cx - W * 0.17, H * 0.42); g.lineTo(cx + W * 0.17, H * 0.42); g.lineTo(cx + W * 0.12, H * 0.8); g.lineTo(cx - W * 0.12, H * 0.8); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#c9772f'; g.beginPath(); g.ellipse(cx, H * 0.43, W * 0.16, H * 0.035, 0, 0, 7); g.fill(); g.strokeStyle = CREAM; g.lineWidth = W * 0.025; g.lineCap = 'round'; for (const k of [-1, 0, 1]) { g.beginPath(); g.moveTo(cx + k * W * 0.08, H * 0.36); g.bezierCurveTo(cx + k * W * 0.08 + W * 0.05, H * 0.28, cx + k * W * 0.08 - W * 0.05, H * 0.2, cx + k * W * 0.08, H * 0.12); g.stroke(); } },
  maa(g, W, H) { g.fillStyle = '#f0b45a'; g.fillRect(0, 0, W, H); for (const [x, y, r, b, hr] of [[0.4, 0.4, 0.15, '#a83a4a', '#3a2a2a'], [0.66, 0.54, 0.11, ORG, '#1c1416']]) { g.strokeStyle = INKC; g.lineWidth = W * 0.02; g.fillStyle = b; rr(g, W * x - W * r * 1.1, H * y + W * r * 0.8, W * r * 2.2, H, W * r * 0.7); g.fill(); g.stroke(); g.fillStyle = '#c98d5e'; g.beginPath(); g.arc(W * x, H * y, W * r, 0, 7); g.fill(); g.stroke(); g.fillStyle = hr; g.beginPath(); g.arc(W * x, H * y, W * r, Math.PI * 1.08, Math.PI * 1.92); g.fill(); g.lineWidth = W * 0.014; for (const s of [-1, 1]) { g.beginPath(); g.arc(W * (x + s * r * 0.36), H * y + W * r * 0.06, W * r * 0.14, Math.PI, 0); g.stroke(); } g.beginPath(); g.arc(W * x, H * y + W * r * 0.36, W * r * 0.26, 0.2, Math.PI - 0.2); g.stroke(); } },
};
function kurta(g, w, h) { g.fillStyle = ORG; g.fillRect(0, 0, w, h); g.fillStyle = ORGD; for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) { const x = (i + (j % 2) * 0.5) * w / 12, y = j * h / 9; g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 7, y); g.lineTo(x, y + 9); g.lineTo(x - 7, y); g.closePath(); g.fill(); } g.fillStyle = CREAM; rr(g, w * 0.465, h * 0.2, w * 0.07, h * 0.36, 12); g.fill(); g.fillStyle = INKC; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w / 2, h * (0.38 + i * 0.06), 6, 0, 7); g.fill(); } }

// ---------------------------------------------------------------- shared props
const monoMap = (() => { let m; return () => (m ??= faceMap({ mono: true, lip: '#7f888e', eye: '#7d8890', brow: '#8b949a' })); })();
function lantern(k = 1) {
  const g = new THREE.Group(); g.scale.setScalar(k);
  g.add(cyl(0.085, 0.1, 0.06, [0, -0.32, 0], ORGD, 20)); g.add(cyl(0.05, 0.085, 0.05, [0, -0.07, 0], ORGD, 20)); g.add(cyl(0.03, 0.05, 0.04, [0, -0.03, 0], '#8a3a14', 16));
  const glass = new THREE.Mesh(new THREE.SphereGeometry(0.085, 20, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb04a').multiplyScalar(0.95), transparent: true, opacity: 0.55, depthWrite: false })); glass.scale.y = 1.25; glass.position.y = -0.19; g.add(glass);
  const fl = new THREE.Mesh(new THREE.SphereGeometry(0.034, 14, 12), P.neon('#ffc25a', 1.3)); fl.scale.y = 1.7; fl.position.y = -0.2; g.add(fl);
  for (const s of [-1, 1]) g.add(box([0.012, 0.26, 0.012], [s * 0.09, -0.19, 0], '#8a3a14', { shadow: false }));
  const hd = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.009, 8, 24, Math.PI), toon('#8a3a14')); hd.position.y = -0.05; g.add(hd); g.add(P.halo('#ff9a3a', 0.75, 0.55, [0, -0.2, 0]));
  return g;
}
const GEAR = {};
const lampOn = (side) => (ctx) => { if (ctx.cast.kabir) P.wear(ctx.cast.kabir, side, GEAR.l ??= lantern()); GEAR.l.visible = true; };
const lampOff = () => { if (GEAR.l) GEAR.l.visible = false; };
const heldPhone = (ctx) => { lampOff(); P.wear(ctx.cast.kabir, 'R', GEAR.p ??= (() => { const g = new THREE.Group(); g.add(box([0.16, 0.3, 0.02], [0, 0.1, 0.05], '#17141c')); g.add(ball(0.014, [0.045, 0.21, 0.062], '#4a4656')); return g; })()); GEAR.p.visible = true; };
const noPhone = () => { if (GEAR.p) GEAR.p.visible = false; };
const greyHall = (o = {}) => new Set3D({ background: G3, fog: { color: G3, density: 0.035 }, grade: { vignette: 0.3, vignetteColor: '#0d1013' }, bloom: { strength: 0.38, radius: 0.5, threshold: 1.0 }, charTint: '#fff6ea', ...o });
const greyFloor = (set, size = 60) => { const f = world.quad({ size: [size, size], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.tileTexture({ base: '#6c757c', n: 4 }) }) }); f.material.map.repeat.set(size / 5, size / 5); f.material.map.wrapS = f.material.map.wrapT = THREE.RepeatWrapping; f.receiveShadow = true; set.add(f); return f; };
const greyLight = (set, area = 9) => { set.add(world.ambient({ sky: '#e6eef4', ground: '#5a636a', intensity: 0.58 })); set.add(world.sun({ from: [-4, 10, 7], to: [0, 1, 0], color: '#f4f8ff', intensity: 0.34, area, mapSize: 2048 })); };

// ---------------------------------------------------------------- SET: the wall of identical faces
function wall() {
  const set = greyHall(); greyFloor(set); greyLight(set);
  const COLS = 7, ROWS = 6, DX = 1.32, DY = 1.62, Z = -2.4; set.add(box([COLS * DX + 0.4, ROWS * DY + 0.3, 0.2], [0, ROWS * DY / 2 + 0.05, Z - 0.75], '#4b535a', { shadow: false }));
  for (let r = 0; r <= ROWS; r++) set.add(box([COLS * DX + 0.4, 0.09, 1.1], [0, r * DY + 0.05, Z - 0.2], '#9aa3a9')); for (let c = 0; c <= COLS; c++) set.add(box([0.09, ROWS * DY, 1.1], [(c - COLS / 2) * DX, ROWS * DY / 2, Z - 0.2], '#8b949a'));
  const N = COLS * ROWS, mf = mannequins(N, { map: monoMap(), fog: FOG, low: -2.7 }); set.add(mf.group);
  const barT = world.drawnTexture(300, 60, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 26); g.fillStyle = '#2b3136'; g.fill(); g.fillStyle = '#9aa3a9'; g.beginPath(); g.moveTo(26, 16); g.lineTo(50, 30); g.lineTo(26, 44); g.closePath(); g.fill(); rr(g, 66, 24, 200, 12, 6); g.fill(); });
  const aiT = world.drawnTexture(200, 130, (g, W, H) => { rr(g, 5, 5, W - 10, H - 10, 30); g.fillStyle = '#eef1f2'; g.fill(); rr(g, 14, 14, W - 28, H - 28, 24); g.fillStyle = RED; g.fill(); txt(g, 'AI', W / 2, H * 0.54, H * 0.62, '#ffffff'); });
  const mt = (m) => { const x = world.flat({ map: m, transparent: true, depthWrite: false }); x.color.setScalar(0.86); return x; };
  const tags = []; for (let i = 0; i < N; i++) { const x = (i % COLS - (COLS - 1) / 2) * DX, y = Math.floor(i / COLS) * DY; const b = world.quad({ size: [1.0, 0.2], at: [x, y + 0.24, Z + 0.42], material: mt.bar ??= mt(barT) }); b.renderOrder = 3; set.add(b); const a = world.quad({ size: [0.62, 0.4], at: [x + 0.26, y + 1.38, Z + 0.45], material: mt.ai ??= mt(aiT) }); a.renderOrder = 5; set.add(a); tags.push({ a, x, y }); }
  // the hero mannequin: its face is only a mask
  const hero = new THREE.Group(); hero.position.set(0, 2.45, 1.2); set.add(hero); const hd = head({ skin: '#c3cacd', style: 'none', shirt: '#7f888e', map: monoMap(), hi: true, hollow: true, fog: FOG, edge: '#dfe8ee', rim: 0.3 }); hd.group.scale.setScalar(0.62); hero.add(hd.group);
  const chip = new THREE.Group(); chip.position.set(0, -0.1, 0.12); hd.group.add(chip); chip.add(box([0.95, 0.95, 0.12], [0, 0, 0], '#23282c', { shadow: false })); for (let i = 0; i < 5; i++) for (const s of [-1, 1]) { chip.add(box([0.16, 0.06, 0.05], [s * 0.54, -0.32 + i * 0.16, 0], '#c9b26a', { shadow: false })); chip.add(box([0.06, 0.16, 0.05], [-0.32 + i * 0.16, s * 0.54, 0], '#c9b26a', { shadow: false })); }
  const cs = S(0.8, 0.8, (g, W, H) => { g.fillStyle = '#15191c'; rr(g, 6, 6, W - 12, H - 12, 26); g.fill(); g.lineWidth = 8; g.strokeStyle = '#7fd8ff'; g.stroke(); txt(g, 'AI', W / 2, H * 0.54, H * 0.5, '#bfeaff'); }, { at: [0, 0, 0.08], order: 4 }); chip.add(cs);
  const spk = new THREE.Group(); spk.position.set(0, -0.12, 0.1); hd.group.add(spk); spk.add(cyl(0.58, 0.58, 0.1, [0, 0, 0], '#23282c', 36)); const cone = cyl(0.44, 0.2, 0.16, [0, 0, 0.08], '#59626a', 36); spk.children[0].rotation.x = cone.rotation.x = Math.PI / 2; spk.add(cone); const cap = ball(0.15, [0, 0, 0.13], '#9aa3a9'); spk.add(cap);
  const flat = waveBars({ n: 17, w: 1.7, h: 0.5, colors: ['#aebac2'], amp: (i, t) => [0.3, 0.62, 0.3, 0.9][i % 4] * (0.9 + 0.1 * Math.sin(t * 20)), at: [0, 3.78, 1.1] }); set.add(flat.group);
  const nv = pill(1.7, 0.42, 'AWAAZ: AI', { bg: '#23282c', fg: '#ffffff', rim: '#dfe6ea', at: [0, 4.3, 1.1] }); set.add(nv);
  set.onUpdate((t) => {
    const turn = 0.85 * (1 - E.outBack(seg(t, T.khol - 0.02, T.khol + 0.22), 1.6)), t2 = -0.5 * E.outBack(seg(t, T.ai - 0.1, T.ai + 0.12), 1.4) * 0;
    tags.forEach(({ a, x, y }, i) => { mf.place(i, x, y + 1.02, Z - 0.05, turn + t2, 0.36); setS(a, pop(t, T.sab + (i % 5) * 0.02, 0.22)); });
    hero.visible = within(t, 1.45, 4.5); const k = Math.max(0, t - T.chehra + 0.13); hero.rotation.y = lerp(0.5, -0.12, E.inOutSine(seg(t, 1.45, T.chehra))) + Math.sin(t * 1.2) * 0.05;
    hd.mask.position.set(k * 3.6, 0.25 * Math.min(1, k * 8) - 3.4 * k * k, Math.min(0.9, k * 7)); hd.mask.rotation.set(-k * 1.2, k * 1.8, -k * 1.8); hd.mask.visible = k < 0.9;
    const voice = t > 3.32; chip.visible = !voice; spk.visible = voice; const th = Math.sin(t * 38) * 0.02; cone.position.z = 0.08 + th; cap.position.z = 0.13 + th * 1.6; flat.group.visible = voice && t < 4.5; flat.tick(t); show(nv, t, T.awaaz - 0.05, 4.5);
  });
  return set;
}

// ---------------------------------------------------------------- SET: the yard (loudspeaker, NAKLI stamp row, money tap)
function yard() {
  const set = greyHall(); greyFloor(set); greyLight(set, 11);
  set.add(box([60, 12, 0.3], [0, 6, -5], '#59626a', { shadow: false })); for (let i = -10; i <= 10; i++) set.add(box([0.35, 12, 0.35], [i * 2.7, 6, -4.8], '#69727a', { shadow: false }));
  // loudspeaker + notice
  const mast = new THREE.Group(); mast.position.set(-10, 0, -0.6); set.add(mast); mast.add(cyl(0.09, 0.11, 5.4, [0, 2.7, -0.15], '#3a4147', 16)); const horns = [-1, 1].map((s) => { const h = new THREE.Group(); h.position.set(s * 0.3, 4.75, 0); h.rotation.y = s * 0.45; const c = cyl(0.55, 0.12, 0.75, [0, 0, 0.45], '#dfe5e8', 32, { side: THREE.DoubleSide }); c.rotation.x = Math.PI / 2; c.geometry = new THREE.CylinderGeometry(0.55, 0.12, 0.75, 32, 1, true); h.add(c); const r = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.035, 8, 36), toon('#dfe6ea')); r.position.z = 0.82; h.add(r); h.add(ball(0.13, [0, 0, 0.35], ORGD)); const inn = new THREE.Mesh(new THREE.CircleGeometry(0.4, 32), toon('#23282c')); inn.position.z = 0.5; h.add(inn); const k = cyl(0.17, 0.17, 0.3, [0, 0, 0], '#4b535a', 20); k.rotation.x = Math.PI / 2; h.add(k); mast.add(h); return h; });
  const rings = Array.from({ length: 3 }, (_, i) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.02, 6, 48), new THREE.MeshBasicMaterial({ color: '#c9d3d9', transparent: true, opacity: 0.5 })); set.add(m); return m; });
  const notice = S(2.35, 1.9, (g, W, H) => { rr(g, 6, 6, W - 12, H - 12, 34); g.fillStyle = '#e9ecec'; g.fill(); g.lineWidth = 14; g.strokeStyle = '#2b3136'; g.stroke(); rr(g, 6, 6, W - 12, H * 0.27, 34); g.fillStyle = '#2b3136'; g.fill(); txt(g, 'NAYA NIYAM', W / 2, H * 0.15, H * 0.13, '#ffffff'); txt(g, 'Nakli content', W * 0.42, H * 0.45, H * 0.115, '#2b3136'); txt(g, 'Ek jaisa content', W * 0.42, H * 0.66, H * 0.105, '#2b3136'); g.strokeStyle = RED; g.lineWidth = 16; g.lineCap = 'round'; for (const y of [0.45, 0.66]) { const x = W * 0.85, s = H * 0.05; g.beginPath(); g.moveTo(x - s, H * y - s); g.lineTo(x + s, H * y + s); g.moveTo(x + s, H * y - s); g.lineTo(x - s, H * y + s); g.stroke(); } txt(g, 'KAMAI BAND', W / 2, H * 0.86, H * 0.12, RED); }, { at: [-10, 2.95, -0.2], order: 4, px: 280 }); set.add(notice);
  // row of identical cards, stamped one after another
  const ct = world.drawnTexture(330, 480, (g, W, H) => { g.save(); rr(g, 4, 4, W - 8, H - 8, 34); g.clip(); drawMannequin(g, W, H); g.restore(); g.lineWidth = 14; g.strokeStyle = '#23282c'; rr(g, 8, 8, W - 16, H - 16, 34); g.stroke(); g.fillStyle = '#23282c'; g.beginPath(); g.arc(W * 0.16, H * 0.88, 26, 0, 7); g.fill(); rr(g, W * 0.3, H * 0.86, W * 0.55, 18, 9); g.fill(); });
  const st = world.drawnTexture(460, 200, (g, W, H) => { g.strokeStyle = RED; g.lineWidth = 16; rr(g, 12, 12, W - 24, H - 24, 26); g.fillStyle = 'rgba(245,238,232,0.9)'; g.fill(); g.stroke(); g.lineWidth = 5; rr(g, 30, 30, W - 60, H - 60, 16); g.stroke(); txt(g, 'NAKLI', W / 2, H * 0.54, H * 0.5, RED); });
  const cards = []; for (let i = 0; i < 9; i++) { const g = new THREE.Group(); g.position.set(-1.5 + i * 1.55, 1.05, 0); const m = world.flat({ map: ct, transparent: true }); m.color.setScalar(0.86); g.add(box([1.36, 2.0, 0.07], [0, 1.0, -0.05], '#3a4147')); const q = world.quad({ size: [1.36, 2.0], at: [0, 1.0, 0], material: m }); q.renderOrder = 2; g.add(q); const sm = world.flat({ map: st, transparent: true, depthWrite: false }); sm.color.setScalar(0.88); const d = world.quad({ size: [1.3, 0.57], at: [0, 0.92, 0.05], rot: [0, 0, 0.2], material: sm }); d.renderOrder = 5; g.add(d); g.add(box([1.1, 1.05, 0.5], [0, -0.52, -0.1], i % 2 ? '#7f888e' : '#8b949a')); set.add(g); cards.push({ g, d, t: i === 1 ? T.nakli : T.ek + (i < 1 ? 0 : (i - 1) * 0.11) }); }
  const stamp = new THREE.Group(); set.add(stamp); const sb = box([1.42, 0.72, 0.3], [0, 0, 0], '#4a2a1c'); stamp.add(sb); stamp.add(box([1.3, 0.6, 0.06], [0, 0, -0.17], RED)); const sh = cyl(0.13, 0.16, 0.9, [0, 0, 0.55], '#a5673a', 24); sh.rotation.x = Math.PI / 2; stamp.add(sh); stamp.add(ball(0.24, [0, 0, 1.05], '#c07a45')); P.ink(stamp, 0.012);
  // money tap
  const tp = new THREE.Group(); tp.position.set(16, 0, 0); set.add(tp); const pipe = '#a9b3b9'; tp.add(cyl(0.3, 0.3, 4, [-1.0, 5.4, 0], pipe)); const el = cyl(0.3, 0.3, 1.7, [-0.3, 3.6, 0], pipe); el.rotation.z = Math.PI / 2; tp.add(el); tp.add(ball(0.33, [-1.0, 3.6, 0], pipe)); tp.add(cyl(0.44, 0.44, 0.5, [0.1, 3.6, 0], '#8b949a')); tp.add(cyl(0.3, 0.33, 0.8, [0.62, 3.3, 0], pipe)); tp.add(ball(0.33, [0.6, 3.62, 0], pipe)); tp.add(cyl(0.4, 0.4, 0.12, [0.62, 2.92, 0], '#dfe6ea')); tp.add(cyl(0.08, 0.08, 0.6, [0.1, 4.1, 0], '#59626a'));
  const wheel = new THREE.Group(); wheel.position.set(0.1, 4.45, 0); const wt = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.075, 10, 40), toon(RED)); wt.rotation.x = Math.PI / 2; wheel.add(wt); for (let i = 0; i < 3; i++) { const b = box([1.0, 0.07, 0.09], [0, 0, 0], RED); b.rotation.y = i * Math.PI / 3; wheel.add(b); } wheel.add(ball(0.12, [0, 0.02, 0], '#dfe6ea')); wheel.rotation.x = 0.35; tp.add(wheel); P.ink(tp, 0.014);
  const bk = new THREE.Group(); bk.position.set(16.62, 0, 0); set.add(bk); bk.add(cyl(0.72, 0.55, 1.1, [0, 0.95, 0], '#6d767d', 36)); const rim = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.05, 8, 40), toon('#dfe6ea')); rim.rotation.x = Math.PI / 2; rim.position.y = 1.5; bk.add(rim); bk.add(box([1.5, 0.4, 1.2], [0, 0.2, 0], '#4b535a')); P.ink(bk, 0.014);
  const kl = dyn(1.32, 0.44, (t) => (t < T.karega ? 0 : 1), (g, W, H, k) => { rr(g, 5, 5, W - 10, H - 10, H / 2 - 5); g.fillStyle = '#eef1f2'; g.fill(); rr(g, 15, 15, W - 30, H - 30, H / 2 - 15); g.fillStyle = k ? RED : '#23282c'; g.fill(); txt(g, k ? 'KAMAI: ₹0' : 'KAMAI', W / 2, H * 0.54, H * 0.46, '#ffffff'); }, { at: [15.54, 2.25, 0.4], order: 7, px: 320 }); set.add(kl.q);
  const r = mulberry32(4), coins = Array.from({ length: 34 }, () => { const c = coin('₹', 0.14); set.add(c); return { c, o: r(), x: r() - 0.5, z: r() - 0.5, s: r() * 6 }; });
  const last = coin('₹', 0.17); set.add(last);
  set.onUpdate((t) => {
    const spk = within(t, 5.5, 7.35); horns.forEach((h, i) => { const k = 1 + (spk ? 0.05 * Math.abs(Math.sin(t * 14 + i)) : 0); h.scale.setScalar(k); }); rings.forEach((m, i) => { const u = (t * 1.3 + i / 3) % 1; m.visible = spk; m.position.set(-10, 4.75, 0.7 + u * 1.3); m.scale.setScalar(0.55 + u * 0.9); m.material.opacity = 0.55 * (1 - u); });
    cards.forEach(({ d, t: t0 }) => { const k = t < t0 ? 0 : lerp(1.5, 1, E.outCubic(seg(t, t0, t0 + 0.12))); setS(d, k); });
    const a = seg(t, 7.0, T.nakli), b = seg(t, T.nakli + 0.1, T.nakli + 0.42); stamp.position.set(0.05 + b * 1.5, 1.97 + (1 - E.inCubic(a)) * 0.7 + b * 1.2, 0.34 + (1 - E.inCubic(a)) * 2.0 + E.inCubic(b) * 2.2); stamp.rotation.set(0, 0, 0.2 + b * 0.5); stamp.visible = within(t, 6.9, T.nakli + 0.45);
    const shut = E.inOutCubic(seg(t, T.nahi - 0.12, T.karega + 0.08)); wheel.rotation.y = -shut * 9; wheel.position.y = 4.45 - shut * 0.16; kl.tick(t);
    coins.forEach(({ c, o, x, z, s }) => { const v = 1.9, k = Math.floor(t * v + o), u = (t * v + o) % 1, born = (k - o) / v; c.visible = born < T.karega - 0.02 && t > 7.5; c.position.set(16.62 + x * 0.34, lerp(2.86, 1.35, u * u), z * 0.34); c.rotation.set(s + u * 6, s, 0); });
    const lu = seg(t, T.karega + 0.12, T.karega + 0.5); last.visible = within(t, T.karega + 0.02, 10.3); last.position.set(16.62, lerp(2.8, 1.55, lu * lu) , 0.35); last.rotation.set(0, t * 5, 0); if (lu >= 1) last.visible = false;
  });
  return set;
}

// ---------------------------------------------------------------- SET: the hall (podium, Kabir and the lantern, the pile, the crowd)
const FLD = (() => { const a = []; for (let r = -7; r <= 7; r++) for (let c = -6; c <= 6; c++) { const x = c * 1.25 + (r % 2 ? 0.62 : 0), z = r * 1.3; if (Math.hypot(x, z) > 1.5 && !(Math.abs(x) < 1.0 && z > 0)) a.push([x, z]); } return a; })();
function hall() {
  const set = greyHall(); greyFloor(set, 80); set.add(world.ambient({ sky: '#e6eef4', ground: '#5a636a', intensity: 0.5 })); set.add(world.sun({ from: [-4, 10, 7], to: [0, 1, 0], color: '#f4f8ff', intensity: 0.32, area: 8, mapSize: 2048 }));
  const back = new THREE.Group(); set.add(back); for (const s of [-1, 1]) back.add(box([12, 9, 0.4], [s * 6.95, 4.5, -8], '#59626a', { shadow: false })); back.add(box([3, 5.6, 0.4], [0, 6.2, -8], '#59626a', { shadow: false })); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) back.add(cyl(0.28, 0.32, 9, [s * 2.9, 4.5, -6.6 + i * 2.6], '#7f888e', 20));
  back.add(world.quad({ size: [4.2, 4.2], at: [0, 1.7, -8.6], material: world.flat({ color: new THREE.Color('#ff9a3c').multiplyScalar(0.92) }) })); const doors = [-1, 1].map((s) => { const d = box([0.96, 3.4, 0.16], [s * 0.48, 1.7, -7.75], '#8b949a'); back.add(d); return { d, s }; });
  const spill = P.glowQuad(2.2, 7, ORG, 0.28, { at: [0, 0.02, -4.4], rot: [-Math.PI / 2, 0, 0] }); set.add(spill);
  // podium
  const pod = new THREE.Group(); pod.position.set(0, 0, -1.6); set.add(pod); [[0, 0.95, '1'], [-0.98, 0.6, '2'], [0.98, 0.4, '3']].forEach(([x, h, n]) => { pod.add(box([0.96, h, 0.9], [x, h / 2, 0], n === '1' ? '#c3cacd' : '#9aa3a9')); pod.add(S(0.36, 0.36, (g, W, H) => { txt(g, n, W / 2, H * 0.54, H * 0.95, '#2b3136'); }, { at: [x, h - 0.21, 0.47], order: 3 })); });
  const pm = mannequins(2, { map: monoMap(), full: true, fog: FOG }); pod.add(pm.group); pm.place(0, -0.98, 0.6 + 1.58, 0, 0.2, 0.23); pm.place(1, 0.98, 0.4 + 1.58, 0, -0.2, 0.23);
  const qm = S(0.95, 1.15, (g, W, H) => { txt(g, '?', W / 2, H * 0.54, H * 0.95, ORG, { stroke: '#23282c', sw: 34 }); txt(g, '?', W / 2, H * 0.54, H * 0.95, ORG); }, { at: [0, 1.75, 0.1], order: 6 }); pod.add(qm); const cone = P.lightCone({ at: [0, 6.5, -1.6], length: 6.4, radius: 1.3, color: '#e6eef4', opacity: 0.13 }); set.add(cone);
  // his voice, his stumble, his story
  const wave = waveBars({ n: 13, w: 1.45, h: 0.7, colors: ['#ff9a3c', '#ffc25a', '#ff7a2a'], amp: humanAmp(7), at: [0, 3.3, -1.7] }); set.add(wave.group);
  const um = pill(0.72, 0.3, 'umm...', { bg: ORGD, at: [-0.24, 3.42, -1.2] }), mt = pill(0.9, 0.3, 'matlab...', { bg: '#a83a1c', at: [0.2, 3.09, -1.25] }); set.add(um); set.add(mt);
  const pol = [['cycle', 'Papa ki cycle'], ['chai', 'Pehli chai'], ['maa', 'Maa']].map(([k, l]) => { const q = S(0.78, 0.94, (g, W, H) => { g.fillStyle = '#f0e8da'; rr(g, 3, 3, W - 6, H - 6, 12); g.fill(); g.save(); g.beginPath(); g.rect(W * 0.07, H * 0.06, W * 0.86, H * 0.72); g.clip(); g.translate(W * 0.07, H * 0.06); STORY[k](g, W * 0.86, H * 0.72); g.restore(); txt(g, l, W / 2, H * 0.885, fit(g, l, H * 0.1, W * 0.86), '#4a2a1c'); }, { px: 420, order: 5 }); set.add(q); return q; });
  // the one problem: record is easy, edit is not
  const prob = pill(1.5, 0.44, '1 PROBLEM', { bg: RED, at: [0, 2.35, 0.1] }); set.add(prob);
  const rb = new THREE.Group(); rb.position.set(0.62, 0, 0.45); set.add(rb); rb.add(cyl(0.26, 0.32, 0.85, [0, 0.43, 0], '#8b949a', 32)); rb.add(cyl(0.24, 0.24, 0.08, [0, 0.89, 0], '#dfe6ea', 32)); const btn = cyl(0.18, 0.18, 0.12, [0, 0.97, 0], '#e8283c', 32); rb.add(btn); P.ink(rb, 0.012);
  const rs = pill(1.62, 0.42, 'RECORD: AASAAN', { bg: '#1f7a4a', at: [0.14, 2.35, 0.2] }), es = pill(1.65, 0.46, 'EDIT: MUSHKIL', { bg: RED, at: [0.04, 2.62, 0.7] }); set.add(rs); set.add(es);
  const labs = ['umm', 'pause', 'retake', 'umm', 'pause'], ltex = labs.map((l, i) => world.drawnTexture(256, 110, (g, W, H) => { rr(g, 4, 4, W - 8, H - 8, 22); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#23181c'; g.stroke(); txt(g, l, W / 2, H * 0.54, H * 0.5, '#ffffff'); })); const ctex = world.drawnTexture(256, 110, (g, W, H) => { rr(g, 4, 4, W - 8, H - 8, 22); g.fillStyle = '#7f888e'; g.fill(); g.lineWidth = 7; g.strokeStyle = '#23181c'; g.stroke(); g.fillStyle = '#e6eaec'; for (let i = 0; i < 14; i++) { const h = (0.15 + 0.5 * hash(i, 3)) * H; g.fillRect(24 + i * 15, (H - h) / 2, 8, h); } });
  const cm = [...ltex, ctex, ctex, ctex].map((m) => { const x = world.flat({ map: m, transparent: true }); x.color.setScalar(0.86); return x; });
  const r = mulberry32(11), pile = Array.from({ length: 74 }, (_, i) => { const g = new THREE.Group(), q = world.quad({ size: [0.62, 0.27], at: [0, 0, 0.031], material: cm[i % cm.length] }); q.renderOrder = 2; g.add(q); g.add(box([0.6, 0.25, 0.05], [0, 0, 0], '#4b535a', { shadow: false })); set.add(g); const an = r() * 6.283, rad = 0.35 + r() * 0.95, front = Math.sin(an) > 0; return { g, x: Math.cos(an) * rad, z: 0.1 + Math.sin(an) * rad * 0.75, y: 0.12 + (1 - rad / 1.35) * 1.05 * r() + (front ? 0 : 0.35 * r()), rz: r() * 1.6 - 0.8, ry: r() * 0.9 - 0.45, d: 19.42 + (i / 74) * 0.95, px: r() - 0.5, py: r(), pz: r() - 0.3 }; });
  const petals = P.confetti({ at: [0, 1.0, -0.55], t0: T.gayab - 0.02, count: 200, speed: 5, gravity: 2.4, life: 1.5, colors: ['#ff8a2a', '#ffb43a', '#ff6a1a', '#ffd06a'], size: 0.085, seed: 5 }); set.add(petals);
  // the mask that does not fit him
  const mk = head({ skin: '#c3cacd', style: 'none', map: monoMap(), hi: true, hollow: true, bust: false, fog: FOG, edge: '#dfe8ee' }); mk.group.children.forEach((c) => { if (c !== mk.mask) c.visible = false; }); mk.group.scale.setScalar(0.27); set.add(mk.group); const nk = pill(1.05, 0.33, 'NAKLI NAHI', { bg: RED, at: [0.02, 2.3, 0.1] }); set.add(nk);
  // crowd
  const crowd = mannequins(FLD.length, { map: monoMap(), full: true, fog: ['#3a4147', 0.045] }); set.add(crowd.group);
  const card = commentCard({ w: 1.75, key: 'ASLI', tKey: T.key - 0.08, tIn: T.agar + 0.02, bg: '#2a2f34', accent: ORG }); card.group.position.set(0, 2.92, 0.45); set.add(card.group);
  const lamp = new THREE.PointLight('#ff9a3c', 0, 11, 1.3); set.add(lamp); const pool = new THREE.Mesh(new THREE.CircleGeometry(1.9, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ff8a2a').multiplyScalar(0.5), transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, map: world.drawnTexture(128, 128, (g, W) => { const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#000000'); g.fillStyle = gr; g.fillRect(0, 0, W, W); }) })); pool.rotation.x = -Math.PI / 2; set.add(pool);
  set.onUpdate((t) => {
    petals.object.scale.setScalar(t > 36.66 ? 1e-4 : 1); const cr = t > 36.6, p1 = t < 15.87; pod.visible = p1 && !within(t, 11.49, 12.77); cone.object ? (cone.object.visible = t < 12.75) : (cone.visible = t < 12.75); back.visible = !cr;
    const op = E.outCubic(seg(t, 11.5, 11.95)); doors.forEach(({ d, s }) => { d.position.x = s * (0.48 + op * 1.0); }); spill.visible = within(t, 11.5, 12.8); spill.material.opacity = op;
    setS(qm, within(t, 10.2, 11.52) ? pop(t, 10.35, 0.3) * (1 + 0.12 * Math.max(0, Math.sin((t - T.kaun) * 9)) * (t > T.kaun ? 1 : 0)) : 0); qm.rotation.z = Math.sin(t * 4) * 0.1;
    wave.group.visible = within(t, 12.75, 13.72); wave.tick(t, E.outCubic(seg(t, T.awaaz2 - 0.35, T.awaaz2)));
    show(um, t, T.atak - 0.3, 14.62); show(mt, t, T.atak + 0.02, 14.62);
    pol.forEach((q, i) => { const a = -0.62 + i * 0.62 + (t - 15.1) * 0.35, on = within(t, 14.62, 15.87); setS(q, on ? pop(t, 14.74 + i * 0.16, 0.28) : 0); q.position.set([-0.62, 0.62, 0][i] + Math.sin(t * 1.4 + i) * 0.03, [3.32, 3.38, 4.12][i] + bob(t, 0.03, 0.7, i * 0.3), -1.55 + i * 0.05); q.rotation.set(0, 0, [0.12, -0.1, 0.03][i]); void a; });
    show(prob, t, T.ek2 - 0.04, 17.35); rb.visible = within(t, 17.35, 19.5); btn.position.y = 0.97 - 0.06 * (E.outCubic(seg(t, T.record - 0.04, T.record + 0.04)) - E.outCubic(seg(t, T.record + 0.16, T.record + 0.3))); show(rs, t, T.aasaan - 0.3, 19.5); show(es, t, T.edit - 0.02, 20.85);
    const pv = within(t, 19.4, 20.86) || within(t, 34.8, 36.65); pile.forEach((c) => { c.g.visible = pv; if (!pv) return; const late = t > 30, u = late ? 1 : seg(t, c.d, c.d + 0.3), k = late ? Math.max(0, t - T.gayab) : 0; c.g.position.set(c.x * (1 + k * 6) + c.px * k * 2, c.y + (1 - u * u) * 4.2 + (late ? c.py * k * 5 - 3 * k * k : 0), c.z + c.pz * k * 4); c.g.rotation.set(-0.15, c.ry, c.rz + (1 - u) * 4 + k * 6 * c.px); setS(c.g, pv ? 1 - seg(k, 0.08, 0.34) : 0); if (!late && u <= 0) c.g.visible = false; });
    // mask: glides in, is refused, drops
    mk.group.visible = within(t, 22.3, 24.0); const inn = E.inOutCubic(seg(t, 22.35, T.nakli2 + 0.12)), aw = Math.max(0, t - T.nahi3 + 0.02); mk.group.position.set(lerp(-1.5, -0.05, inn) - aw * 1.9, lerp(2.2, 1.63, inn) + aw * 1.6 - 5.2 * aw * aw, lerp(0.9, 0.42, inn) + aw * 0.5); mk.group.rotation.set(-aw * 3, lerp(1.1, 0, inn), aw * 5); show(nk, t, T.nahi3 - 0.02, 24.0);
    crowd.group.visible = cr; if (cr) { const k = E.outBack(seg(t, T.alag - 0.12, T.alag + 0.2), 1.3), back2 = E.inOutCubic(seg(t, 39.35, 39.7)); FLD.forEach(([x, z], i) => { const to = Math.atan2(-x, -z); let d = to; d = Math.atan2(Math.sin(d), Math.cos(d)); crowd.place(i, x, 1.58, z, d * k * 0.8, 0.23); void back2; }); }
    card.tick(t);
    const K = t < 11.4 ? null : t < 12.75 ? [0, lerp(-6.6, -3.6, seg(t, 11.5, 12.75)), 0] : p1 ? [0, -1.6, 0.95] : [0, 0, 0]; const on = K && !within(t, 15.87, 21); lamp.intensity = on ? (cr ? 9 : 7) : within(t, 15.87, 21) ? 1.2 : 0; if (K) { lamp.position.set(-0.5, K[2] + 1.6, K[1] + 0.9); pool.position.set(0, 0.025, K[1]); } pool.visible = !!on && !(p1 && t > 12.75); pool.scale.setScalar(cr ? 1.25 : 1);
  });
  return set;
}

// ---------------------------------------------------------------- SET: the app stands in the hall
const PW = 2.0, PC = [0, 3.6, -4];
const MED = { hook: '   PEHLI BAAR SACH BOLA   ', words: ['pehli', 'baar', 'sach', 'bola'], cuts: 36, fillers: ['umm', 'pause', 'retake', 'umm', 'pause', 'retake'], rawLength: 104, length: 38, title: 'Meri kahani' };
function phoneV(t) {
  if (t < 24) return t - 21.1;
  if (t < 30.0) return 10 + 4 * pw(t, [[24.0, 0], [T.umm - 0.1, 0.22], [T.umm + 0.2, 0.33], [T.pause + 0.15, 0.42], [T.retakes + 0.1, 0.5], [T.kaatta + 0.2, 0.6], [T.dumdaar, 0.6], [T.aage + 0.15, 0.78], [30.0, 0.86]]);
  return 20 + (t - 30.0);
}
function door() {
  const set = greyHall({ fog: { color: '#454a4e', density: 0.03 } }); greyFloor(set, 80); set.add(world.ambient({ sky: '#e6eef4', ground: '#6a635c', intensity: 0.52 })); set.add(world.sun({ from: [-6, 11, 6], to: [0, 2, -4], color: '#fff2e0', intensity: 0.32, area: 11, mapSize: 2048 }));
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) set.add(cyl(0.4, 0.46, 14, [s * (3.4 + (i % 2) * 0.3), 7, -2.5 - i * 3.2], '#7f888e', 22)); set.add(box([30, 14, 0.3], [0, 7, -15], '#59626a', { shadow: false }));
  const mm = mannequins(14, { map: monoMap(), full: true, fog: ['#454a4e', 0.045] }); set.add(mm.group); const spots = Array.from({ length: 14 }, (_, i) => [(i % 2 ? 1 : -1) * (1.7 + (i % 3) * 0.75), -5.2 - Math.floor(i / 2) * 1.1]);
  // big lanterns warm the foot of the phone
  const L1 = lantern(3.4); L1.position.set(-1.75, 1.2, -2.7); set.add(L1); const L2 = lantern(2.5); L2.position.set(1.7, 0.9, -2.4); set.add(L2); const pl = new THREE.PointLight('#ff9a3c', 26, 16, 1.3); pl.position.set(-1.6, 1.6, -1.8); set.add(pl); const pr = new THREE.PointLight('#ff9a3c', 14, 12, 1.3); pr.position.set(1.8, 1.2, -1.6); set.add(pr);
  const ph = A.appPhone({ w: PW, at: PC, opts: { name: 'Kabir', greeting: 'Good evening', clock: '8:15', count: 4, preview: kabirPreview, saved: '1 h 48 m', title: 'Meri kahani' }, script: [{ t: 0, screen: 'home', dur: 1.2 }, { t: 10, screen: 'editor', dur: 4, opts: MED }, { t: 20, screen: 'captions', dur: 1.5, opts: { words: MED.words, title: 'Meri kahani' } }] }); set.add(ph.group);
  const tex = {}; const ct = (l) => tex[l] ??= world.drawnTexture(256, 150, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 26); g.fillStyle = '#ff5470'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffffff'; g.stroke(); txt(g, l, w / 2, h * 0.52, fit(g, l, h * 0.42, w * 0.8), '#ffffff'); });
  const TLY = PC[1] - PW * 2.08 * 0.2, chunks = [['umm', T.umm], ['umm', T.umm + 0.1], ['pause', T.pause], ['pause', T.pause + 0.1], ['retake', T.retakes], ['retake', T.retakes + 0.12], ['retake', T.kaatta], ['umm', T.kaatta + 0.06], ['pause', T.kaatta + 0.12]].map(([l, t0], i) => { const mt = world.flat({ map: ct(l), transparent: true, depthWrite: false }); mt.color.setScalar(0.88); const m = world.quad({ size: [0.7, 0.4], material: mt }); m.renderOrder = 6; set.add(m); const s = i % 2 ? 1 : -1; return { m, t0, x0: s * (0.3 + (i % 3) * 0.2), vx: s * (1.7 + (i % 3) * 0.4), vy: 2.2 + (i % 3) * 0.5 }; });
  set.add(fx.burst({ at: [0, 1.7, -3.6], t0: T.aage + 0.05, count: 40, speed: 2.4, gravity: 2.5, life: 0.8, color: '#ffc27a', mote: 0.05, intensity: 1.0, dir: [0, 0.4, 1], cone: 1.2, seed: 22 }));
  set.onUpdate((t) => {
    ph.tick(phoneV(t)); const rise = E.outBack(seg(t, 20.85, T.shifu + 0.05), 1.1); ph.group.position.set(PC[0], PC[1] - (1 - rise) * 5.5 + bob(t, 0.02, 0.5), PC[2]); ph.group.rotation.set(0, Math.sin(t * 0.5 + 1) * 0.035 + (1 - rise) * 1.4, 0);
    spots.forEach(([x, z], i) => mm.place(i, x, 2.6, z, Math.atan2(-x, -z + PC[2] + 6) * 0.6, 0.378)); L1.visible = L2.visible = t < 24; L1.rotation.z = Math.sin(t * 1.6) * 0.05; L2.rotation.z = Math.sin(t * 1.9 + 1) * 0.05;
    chunks.forEach(({ m, t0, x0, vx, vy }) => { const a = t - t0; m.visible = a > 0 && a < 0.95; if (!m.visible) return; m.position.set(x0 + vx * a, TLY + vy * a - 3.2 * a * a, PC[2] + 0.25 + a * 2); m.rotation.z = vx * a * 0.5; setS(m, E.outBack(seg(a, 0, 0.15), 2) * clamp01(1.3 - a * 1.2)); });
  });
  return set;
}

// ---------------------------------------------------------------- SET: three warm screens over a grey audience
function screens() {
  const set = greyHall({ background: G4, fog: { color: G4, density: 0.03 } }); greyFloor(set, 60); set.add(world.ambient({ sky: '#e6eef4', ground: '#5a636a', intensity: 0.42 })); set.add(world.sun({ from: [0, 9, -6], to: [0, 1, 0], color: '#ffd9b0', intensity: 0.4, area: 8 }));
  set.add(box([30, 14, 0.3], [0, 7, -4.2], '#30363b', { shadow: false }));
  const mm = mannequins(27, { map: monoMap(), full: true, fog: ['#262b30', 0.05] }); set.add(mm.group); const sp = Array.from({ length: 27 }, (_, i) => [(i % 9 - 4) * 0.72 + (Math.floor(i / 9) % 2) * 0.36, -1.4 + Math.floor(i / 9) * 0.8]);
  const PWD = 2.7, PH = 1.22, Y = [5.3, 3.94, 2.58], frame = (g, W, H, d) => { g.save(); rr(g, 6, 6, W - 12, H - 12, 40); g.clip(); d(g, W, H); g.restore(); g.lineWidth = 14; g.strokeStyle = CREAM; rr(g, 8, 8, W - 16, H - 16, 40); g.stroke(); };
  const face = dyn(PWD, PH, (t) => Math.floor(t * 10) * (t > 31 ? 1 : 0), (g, W, H, k, t) => frame(g, W, H, () => { warmBack(g, 0, 0, W, H); drawKabir(g, W / 2, H * 0.56, H * 0.36, 0.25 + 0.25 * Math.sin(t * 6)); }), { at: [0, Y[0], -3.6], px: 260, m: 0.92 }); set.add(face.q);
  const wv = S(PWD, PH, (g, W, H) => frame(g, W, H, () => { g.fillStyle = '#5a2a18'; g.fillRect(0, 0, W, H); }), { at: [0, Y[1], -3.6], order: 3 }); set.add(wv); const bars = waveBars({ n: 19, w: 2.3, h: 0.95, colors: ['#ff9a3c', '#ffc25a', '#ff7a2a'], amp: humanAmp(7), at: [0, Y[1], -3.54] }); set.add(bars.group);
  const story = S(PWD, PH, (g, W, H) => frame(g, W, H, () => STORY.cycle(g, W, H)), { at: [0, Y[2], -3.6], order: 3, px: 300, m: 0.92 }); set.add(story); const lp = new THREE.PointLight('#ff9a3c', 0, 12, 1.3); lp.position.set(0, 3, -2.4); set.add(lp);
  set.onUpdate((t) => { face.tick(t); setS(face.q, pop(t, T.chehra2 - 0.06, 0.3)); const w = pop(t, T.awaaz3 - 0.06, 0.3); setS(wv, w); setS(bars.group, w); bars.tick(t); setS(story, pop(t, T.kahani2 - 0.06, 0.3)); lp.intensity = 5 * (seg(t, 31.6, 31.9) + seg(t, 32.7, 33.0) + seg(t, 33.8, 34.1)); sp.forEach(([x, z], i) => mm.place(i, x, 1.35 + (i % 3) * 0.03, z, Math.PI + Math.sin(i * 2.3) * 0.12, 0.2)); });
  return set;
}

// ---------------------------------------------------------------- shots
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const POD = [0, 0.95, -1.6], O = [0, 0, 0];
const TA = ['mirror', ['point', { headTilt: 6 }]], TB = ['mirror', ['holdOut', { headTilt: -4, headNod: 3 }]], LAMP = 'holdUp', LOWL = 'holdOut';
const mixR = (arm) => ({ armR: [66, 24, 122, 26], ...arm });          // lantern arm stays up, the left arm talks
const L1 = mixR({ armL: [72, 25, 150, 12], headTilt: -5 }), L2 = mixR({ armL: [35, 55, 70, 78], headTilt: 5 }), L3 = mixR({ armL: [38, 6, 118, 22], headTilt: 8 }), L0 = mixR({ armL: [52, -12, -28, 18] });
const kab = (t0, at, face, pose, expr, track = [], extra = {}) => ({ kabir: { at, face, track: [{ t: t0 - 0.2, pose, expr }, ...track], ...extra } });
const lp = (a, b, poses = [L1, L2, L3], every = 7) => P.loop({ t0: a, t1: b, poses, every });
const L = lampOn('R'), up = (...f) => P.chain((c) => noPhone(c), ...f);

export default defineVideo({
  cast: { kabir: { size: 0.5, skin: '#c98d5e', body: { color: ORG, pattern: kurta, width: 0.64, height: 1.14 }, hair: { style: 'cap', color: '#1c1416' }, expr: 'happy' } },
  sets: { wall, yard, hall, door, screens },
  shots: packShots([
    // ---- A. THE FEED WALL
    cut({ id: 'wall', set: 'wall', start: 0, camera: [{ t: 0, pos: [-0.9, 4.0, 1.3], look: [0, 4.35, -2.4], fov: 58, push: 0.02, arc: 3 }, { t: 0.42, frames: 28, pos: [1.1, 4.5, 4.7], look: [0, 4.6, -2.4], fov: 58, push: -0.04, arc: 4, ease: 'inOutCubic' }], update: P.camFx({ hits: [T.khol + 0.1], hitAmp: 0.03 }) }),
    cut({ id: 'mask', set: 'wall', start: 1.45, camera: [{ t: 1.4, pos: [1.1, 2.5, 4.5], look: [0, 2.25, 1.2], fov: 50, push: 0.12, arc: -8 }], update: P.camFx({ hits: [T.chehra], hitAmp: 0.05, punch: [[T.chehra, -0.1, 0.2]] }) }),
    cut({ id: 'speaker', set: 'wall', start: 3.3, camera: [{ t: 3.25, pos: [-0.9, 2.5, 5.7], look: [0, 2.8, 1.2], fov: 52, push: 0.1, arc: 6 }], update: P.camFx({ shake: 0.008 }) }),
    cut({ id: 'sabAI', set: 'wall', start: 4.5, camera: [{ t: 4.45, pos: [-0.5, 3.2, 3.4], look: [0, 4.2, -2.4], fov: 60, push: -0.12, arc: -3 }], update: P.camFx({ punch: [[T.ai, 0.06, 0.18]], hits: [T.sab], hitAmp: 0.04 }) }),
    // ---- B. THE RULE, THE STAMP, THE TAP
    cut({ id: 'niyam', set: 'yard', start: 5.5, camera: [{ t: 5.45, pos: [-11.0, 1.9, 5.8], look: [-10, 2.72, 0], fov: 54, push: 0.07, arc: 6 }], update: P.camFx({ shake: 0.01, punch: [[T.keh, 0.05, 0.2]] }) }),
    cut({ id: 'stamp', set: 'yard', start: 7.0, camera: [{ t: 6.95, pos: [-1.0, 2.5, 4.3], look: [0.05, 1.85, 0], fov: 50, push: 0.08, arc: 3 }, { t: 7.92, frames: 26, pos: [6.0, 2.5, 5.6], look: [7.2, 1.75, 0], fov: 56, push: 0.05, arc: 3, ease: 'inOutCubic' }], update: P.camFx({ hits: [T.nakli], hitAmp: 0.1, punch: [[T.nakli, 0.06, 0.14]] }) }),
    cut({ id: 'tap', set: 'yard', start: 8.95, camera: [{ t: 8.9, pos: [14.9, 2.1, 6.2], look: [16.2, 2.75, 0], fov: 54, push: 0.1, arc: 5 }], update: P.camFx({ hits: [T.karega + 0.05], hitAmp: 0.05 }) }),
    // ---- C. WHO WINS
    cut({ id: 'podium', set: 'hall', start: 10.25, camera: [{ t: 10.2, pos: [1.3, 0.9, 4.2], look: [0, 1.75, -1.6], fov: 54, push: 0.1, arc: -6 }], update: up(lampOff, P.camFx({ punch: [[T.kaun, 0.07, 0.2]] })) }),
    cut({ id: 'enter', set: 'hall', start: 11.5, camera: [{ t: 11.45, pos: [-0.35, 0.8, 0.0], look: [0, 1.35, -7], fov: 52, push: 0.06, arc: 2 }], update: up(L, P.camFx({ punch: [[T.asli3, 0.06, 0.2]] })),
      actors: { kabir: { at: [0, 0, -7.4], face: 0, track: [...P.walk({ from: [0, 0, -7.6], to: [0, 0, -3.3], t0: 11.3, t1: 12.7, every: 4 }).map((k) => ({ ...k, face: 0, expr: 'happy', pose: k.pose === 'walkA' || k.pose === 'walkB' ? [k.pose, { armR: [66, 24, 122, 26] }] : L0 }))] } } }),
    cut({ id: 'awaaz', set: 'hall', start: 12.78, camera: [{ t: 12.73, pos: [-0.9, 2.4, 1.5], look: [0, 2.6, -1.6], fov: 52, push: 0.08, arc: 7 }], update: up(L, P.camFx({ punch: [[T.awaaz2, 0.06, 0.18]] })), actors: kab(12.8, POD, 0, L1, 'excited', lp(12.9, 13.75), { talk: [[12.8, 13.7]] }) }),
    cut({ id: 'atak', set: 'hall', start: 13.75, camera: [{ t: 13.7, pos: [0.85, 2.55, 1.3], look: [0, 2.62, -1.5], fov: 52, push: 0.08, arc: -5 }], update: up(L, P.camFx({ hits: [T.atak], hitAmp: 0.03, dutch: 4 })), actors: kab(13.75, POD, 0, L2, 'happy', [{ t: T.atak - 0.3, pose: L3, expr: 'worried' }, { t: T.atak + 0.05, pose: mixR({ armL: [30, 55, -172, 38], headNod: 8 }), expr: 'worried' }]) }),
    cut({ id: 'kahani', set: 'hall', start: 14.65, camera: [{ t: 14.6, pos: [-0.7, 2.6, 2.5], look: [0, 2.92, -1.6], fov: 54, push: 0.06, arc: 8 }], update: up(L, P.camFx({ punch: [[T.kahani, 0.05, 0.18]] })), actors: kab(14.65, POD, 0, L1, 'happy', [{ t: T.kahani, pose: L3, expr: 'excited' }], { talk: [[14.7, 15.6]] }) }),
    // ---- D. ONE PROBLEM
    cut({ id: 'problem', set: 'hall', start: 15.87, camera: [{ t: 15.82, pos: [0.8, 1.9, 3.6], look: [0, 1.62, 0], fov: 50, push: 0.12, arc: -5 }], update: P.chain(heldPhone, P.camFx({ punch: [[T.problem, 0.08, 0.18]] })), actors: kab(15.87, O, 0, ['holdOut', { headNod: 10 }], 'worried', [{ t: T.problem, pose: ['holdOut', { headTilt: 10, headNod: -2 }], expr: 'skeptical' }]) }),
    cut({ id: 'record', set: 'hall', start: 17.38, camera: [{ t: 17.33, pos: [-1.0, 1.7, 3.7], look: [0.12, 1.5, 0.1], fov: 50, push: 0.08, arc: 6 }], update: up(lampOff, P.camFx({ hits: [T.record], hitAmp: 0.03, punch: [[T.aasaan, 0.05, 0.18]] })), actors: kab(17.38, [-0.22, 0, 0.1], 8, 'stand', 'happy', [{ t: 17.7, pose: ['mirror', { armR: [70, 30, 120, 20], headTilt: 4 }], expr: 'excited' }, { t: T.record - 0.03, pose: ['mirror', { armR: [55, 38, 62, 36], headNod: 6 }], expr: 'happy' }, { t: T.aasaan - 0.1, pose: 'cheer', expr: 'excited' }]) }),
    cut({ id: 'edit', set: 'hall', start: 19.5, camera: [{ t: 19.45, pos: [0.6, 1.5, 4.4], look: [0, 1.62, 0], fov: 52, push: 0.08, arc: -5 }], update: up(lampOff, P.camFx({ shake: 0.02, hits: [19.75, 20.0, T.nahi2], hitAmp: 0.06 })), actors: kab(19.5, O, 0, 'shock', 'surprised', [{ t: 19.85, pose: 'armsUp', expr: 'worried' }, { t: T.nahi2, pose: ['armsUp', { headTilt: 10 }], expr: 'sad' }]) }),
    // ---- E. SHIFUCUT
    cut({ id: 'rise', set: 'door', start: 20.85, camera: [{ t: 20.8, pos: [2.6, 0.9, 3.6], look: [0, 2.95, -4], fov: 50, push: 0.04, arc: -9 }], update: P.camFx({ hits: [T.shifu], hitAmp: 0.05 }) }),
    cut({ id: 'notFake', set: 'hall', start: 22.3, camera: [{ t: 22.25, pos: [0.7, 1.75, 2.9], look: [0, 1.7, 0], fov: 48, push: 0.08, arc: -5 }], update: up(L, P.camFx({ hits: [T.nahi3], hitAmp: 0.05, punch: [[T.nahi3, 0.06, 0.16]] })), actors: kab(22.3, O, 0, L0, 'suspicious', [{ t: T.nakli2, pose: mixR({ armL: [52, -12, -28, 18], lean: -7 }), expr: 'surprised' }, { t: T.nahi3, pose: mixR({ armL: [84, 30, 86, 32] }), expr: 'angry' }, { t: 23.55, pose: L0, expr: 'smug' }]) }),
    cut({ id: 'ed1', set: 'door', start: 24.0, camera: [{ t: 23.95, pos: [1.5, 2.1, 2.7], look: [0, 2.57, -4], fov: 50, push: 0.02, arc: -5 }], update: P.camFx({ hits: [T.umm], hitAmp: 0.03 }) }),
    cut({ id: 'ed2', set: 'door', start: 25.42, camera: [{ t: 25.37, pos: [-1.3, 3.2, 2.5], look: [0, 2.57, -4], fov: 50, push: 0.02, arc: 5 }], update: P.camFx({ hits: [T.pause, T.retakes, T.kaatta], hitAmp: 0.03 }) }),
    cut({ id: 'ed3', set: 'door', start: 27.7, camera: [{ t: 27.65, pos: [0.9, 2.4, 2.8], look: [0, 2.62, -4], fov: 50, push: 0.04, arc: -4 }], update: P.camFx({ punch: [[T.aage, 0.04, 0.2]], hits: [T.aage + 0.1], hitAmp: 0.04 }) }),
    cut({ id: 'caps', set: 'door', start: 30.0, camera: [{ t: 29.95, pos: [-1.1, 2.6, 2.6], look: [0, 2.72, -4], fov: 50, push: 0.05, arc: 6 }], update: P.camFx({ punch: [[T.captions, 0.03, 0.16]] }) }),
    // ---- F. ALL YOURS
    cut({ id: 'tumhara', set: 'screens', start: 31.58, camera: [{ t: 31.53, pos: [0.8, 3.0, 3.5], look: [0, 3.0, -3.6], fov: 54, push: 0.01, arc: -3 }], update: P.camFx({ punch: [[T.chehra2, 0.02, 0.16], [T.awaaz3, 0.02, 0.16], [T.kahani2, 0.02, 0.16]] }) }),
    cut({ id: 'gayab', set: 'hall', start: 34.9, camera: [{ t: 34.85, pos: [-0.7, 1.4, 4.4], look: [0, 1.55, 0], fov: 52, push: 0.08, arc: 5 }], update: up((c) => (c.t < T.gayab ? lampOff() : L(c)), P.camFx({ hits: [T.gayab], hitAmp: 0.05, punch: [[T.gayab, 0.05, 0.18]] })), actors: kab(34.9, O, 0, 'armsUp', 'worried', [{ t: T.gayab - 0.1, pose: 'crouch', expr: 'surprised' }, { t: T.gayab, pose: mixR({ armL: [118, 0, 150, 0] }), expr: 'excited' }]) }),
    // ---- G. ONE HUMAN IN THE CROWD
    cut({ id: 'bheed', set: 'hall', start: 36.68, camera: [{ t: 36.63, pos: [0.4, 8.6, 6.6], look: [0, 0.75, -0.3], fov: 52, push: 0.14, arc: 9 }], update: up(L, P.camFx({})), actors: kab(36.68, O, 0, L1, 'happy', lp(36.7, 37.8, [L1, L0], 9)) }),
    cut({ id: 'alag', set: 'hall', start: 37.75, camera: [{ t: 37.7, pos: [0.5, 1.7, 5.6], look: [0, 1.55, 0], fov: 48, push: 0.12, arc: -6 }], update: up(L, P.camFx({ punch: [[T.alag, 0.08, 0.2]] })), actors: kab(37.75, O, 4, L0, 'happy', [{ t: T.alag, pose: L1, expr: 'excited' }]) }),
    cut({ id: 'cta', set: 'hall', start: 39.4, camera: [{ t: 39.35, pos: [-0.25, 1.75, 4.55], look: [0, 1.84, 0], fov: 54, push: 0.03, arc: 3 }], update: up(L, P.camFx({ punch: [[T.key - 0.05, 0.04, 0.16]] })), actors: kab(39.4, O, 0, L2, 'happy', [{ t: T.ho - 0.3, pose: mixR({ armL: [18, 78, 18, 82] }), expr: 'happy' }, { t: T.key - 0.05, pose: L1, expr: 'excited' }]) }),
  ]),
  fx: [
    fx.flash({ t: T.nakli, frames: 3, strength: 0.05, bloom: 0.1, color: '#ffe0dc' }),
    fx.flash({ t: T.gayab, frames: 3, strength: 0.08, bloom: 0.15, color: '#ffe2b8' }),
  ],
  audio: {
    vo: 'audio/vo.mp3', tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 21, sections: [{ t: 11.5, gainDb: 1.5 }, { t: T.key - 0.1, gainDb: 2.5 }] },
    sfx: [
      { t: 0.02, file: 'audio/whoosh.wav', peakDb: -18 }, { t: T.khol, file: 'audio/thud.wav', peakDb: -14 }, { t: 1.45, file: 'audio/swoosh.wav', peakDb: -20 }, { t: T.chehra, file: 'audio/pop.wav', peakDb: -13 }, { t: 3.32, file: 'audio/click.wav', peakDb: -17 }, { t: T.sab, file: 'audio/punch.wav', peakDb: -14 },
      { t: 5.5, file: 'audio/swoosh.wav', peakDb: -20 }, { t: T.platforms, file: 'audio/bell.wav', peakDb: -21 }, { t: T.nakli, file: 'audio/hit.wav', peakDb: -10 }, { t: T.ek, file: 'audio/thud.wav', peakDb: -16 }, { t: T.ek + 0.22, file: 'audio/thud.wav', peakDb: -17 }, { t: T.ek + 0.44, file: 'audio/thud.wav', peakDb: -18 }, { t: T.ek + 0.66, file: 'audio/thud.wav', peakDb: -19 },
      { t: 8.95, file: 'audio/sparkle.wav', peakDb: -21 }, { t: T.nahi, file: 'audio/snip.wav', peakDb: -21 }, { t: T.karega + 0.06, file: 'audio/thud.wav', peakDb: -13 }, { t: 10.05, file: 'audio/ding.wav', peakDb: -21 }, { t: 10.35, file: 'audio/pop.wav', peakDb: -19 },
      { t: 11.52, file: 'audio/boom.wav', peakDb: -15 }, { t: T.asli3, file: 'audio/sparkle.wav', peakDb: -19 }, { t: T.awaaz2, file: 'audio/pop.wav', peakDb: -20 }, { t: T.atak - 0.28, file: 'audio/pop.wav', peakDb: -19 }, { t: T.atak + 0.04, file: 'audio/pop.wav', peakDb: -19 }, { t: 14.76, file: 'audio/shutter.wav', peakDb: -20 }, { t: 14.92, file: 'audio/shutter.wav', peakDb: -21 }, { t: 15.08, file: 'audio/shutter.wav', peakDb: -21 },
      { t: T.ek2, file: 'audio/fail.wav', peakDb: -20 }, { t: T.record, file: 'audio/click.wav', peakDb: -13 }, { t: T.aasaan - 0.28, file: 'audio/ding.wav', peakDb: -17 }, { t: 19.5, file: 'audio/whoosh.wav', peakDb: -16 }, { t: 19.78, file: 'audio/thud.wav', peakDb: -15 }, { t: 20.02, file: 'audio/thud.wav', peakDb: -14 }, { t: T.nahi2, file: 'audio/thud.wav', peakDb: -13 },
      { t: 20.9, file: 'audio/whoosh.wav', peakDb: -17 }, { t: T.shifu, file: 'audio/hit.wav', peakDb: -14 }, { t: 22.35, file: 'audio/swoosh.wav', peakDb: -20 }, { t: T.nahi3, file: 'audio/punch.wav', peakDb: -13 },
      { t: T.umm, file: 'audio/snip.wav', peakDb: -14 }, { t: T.pause, file: 'audio/snip.wav', peakDb: -14 }, { t: T.retakes, file: 'audio/snip.wav', peakDb: -14 }, { t: T.kaatta, file: 'audio/snip.wav', peakDb: -12 }, { t: T.dumdaar, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.aage + 0.1, file: 'audio/hit.wav', peakDb: -14 }, { t: T.captions, file: 'audio/pop.wav', peakDb: -20 }, { t: T.captions + 0.4, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.chehra2, file: 'audio/pop.wav', peakDb: -17 }, { t: T.awaaz3, file: 'audio/pop.wav', peakDb: -17 }, { t: T.kahani2, file: 'audio/pop.wav', peakDb: -17 }, { t: T.gayab, file: 'audio/poof.wav', peakDb: -11 }, { t: T.gayab + 0.1, file: 'audio/sparkle.wav', peakDb: -18 },
      { t: 36.68, file: 'audio/boom.wav', peakDb: -17 }, { t: T.alag, file: 'audio/ding.wav', peakDb: -17 }, { t: T.agar, file: 'audio/pop.wav', peakDb: -19 }, { t: T.key - 0.06, file: 'audio/hit.wav', peakDb: -12 }, { t: T.key, file: 'audio/bell.wav', peakDb: -20 },
    ],
  },
});
