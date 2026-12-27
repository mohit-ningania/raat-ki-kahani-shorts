// christmas-clips: "Christmas khatam ho gaya, par phone mein abhi bhi do sau clips pade hain..." (keyword XMAS).
// One warm Indian living room the night after Christmas. Party lights go off, 200 clips burst out of Rohan's phone,
// editing puts him to sleep, he picks five clips, tells each story in ten seconds, ShifuCut cuts it, family laughs.
import { defineVideo, Set3D, world, fx, THREE, mulberry32, defineExpression } from 'acs';
import * as P from '../_pro/pro.js';
import * as A from '../_pro/app.js';
import { fr, hudGroup, hsign, wsign, cam, rbox, mesh, ball, cyl, torus, bulbs, livePhone, WHITE } from './kit.js';

const { pop, popOut, win, seg, E, setS, bob, rr, toon, clamp01, lerp } = P;
// a laughing face (the linter only knows the built-in names, so it takes the slot of one this story never uses)
const LOL = 'furious';
defineExpression(LOL, { eye: 'happy', brow: [-6, -6, 0.04], mouth: 'open' });

// ---------------------------------------------------------------- word times (words.json)
const T = {
  khatam: 0.52, phone: 1.76, abhi: 2.4, doo: 3.08, sau: 3.28, clips: 3.44,
  tree: 4.6, saj: 4.88, cake: 5.8, kaat: 6.08, cousins: 7.04, bekaar: 7.68, dance: 8.16,
  post: 9.04, ek: 9.76, nahi: 10.08, edit: 11.0, karna: 11.32, edit2: 12.2, neend: 13.24, jaati: 13.6,
  toh: 14.53, aaj: 14.72, raat: 14.96, ekk: 15.2, kaam: 15.33, sabse: 16.24, paanch: 17.0, clips2: 17.28, chuno: 17.56,
  har: 18.2, das: 19.0, second: 19.2, bolo: 19.52, us: 20.04, pal: 20.28, hua: 20.88,
  atke: 21.64, hanse: 22.36, ruk: 23.0, gaye: 23.2, chalega: 23.76,
  ab: 24.52, shifu: 25.04, daalo: 25.64, lambe: 26.4, umm: 27.68, gayab: 28.48, maz: 29.76, line: 30.24, sabse2: 30.64, aage: 31.04,
  captions: 31.56, khud: 32.24, naye: 32.92, pehle: 33.56, xmas: 34.11, reel: 34.68, live: 35.04,
  yaadein: 35.76, band: 36.64, nahi2: 37.32, video: 38.44, save: 38.8, comment: 39.72, key: 40.56,
};
const RED = '#c4262e', GREEN = '#1f6b46', GOLD = '#f3b53f', CREAM = '#fff1d8', INKC = '#2a1420', MAROON = '#7d1f2c', MARI = '#f58a1f';
const FT = '"Inter Display", Inter, "Arial Black", Arial, sans-serif';

// party lights: on for the hook, inside the "clip" memories, and again from "aaj raat"
const lit = (t) => (t < T.khatam ? 1 : t < 4.5 ? 1 - seg(t, T.khatam, T.khatam + 0.1) : t < 8.75 ? 1 : t < T.aaj ? 0 : seg(t, T.aaj, T.aaj + 0.12));
const DIM = '#b9b0dc', WARM = '#fff6ea';

// ---------------------------------------------------------------- places
const R0 = [-0.35, 0, 0.45];                          // Rohan standing
const PH0 = [R0[0] - 0.28, 1.1, R0[2] + 0.52];        // phone in his hand (holdOut)
const SEAT = [0.95, 0, -1.35];
const AP = [0, 1.75, 0.5];                            // the big app phone
const TREE = [-1.15, 0, -1.65];

// ---------------------------------------------------------------- 2D art
function tx(g, s, x, y, size, col, { maxW, w = 900, align = 'center', stroke, sw = 0 } = {}) {
  g.font = `${w} ${size}px ${FT}`; if (maxW) { const m = g.measureText(s).width; if (m > maxW) size *= maxW / m; g.font = `${w} ${size}px ${FT}`; }
  g.textAlign = align; g.textBaseline = 'middle';
  if (stroke) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(s, x, y); }
  g.fillStyle = col; g.fillText(s, x, y);
}
const circ = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const tri = (g, pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
function star5(g, x, y, r, c, k = 0.45) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * k : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.closePath(); g.fill(); }
/** little stick person (S = head radius). arms: 'up' | 'snake' | 'side' */
function guy(g, x, y, S, col, { arms = 'up', tilt = 0, hair = '#2a1a16', hat = false } = {}) {
  g.save(); g.translate(x, y); g.rotate(tilt); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = INKC; g.lineWidth = S * 0.22;
  const L = (...p) => { g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a * S, b * S) : g.moveTo(a * S, b * S))); g.stroke(); };
  L([-0.3, 3.0], [-0.7, 3.9], [-0.4, 4.8]); L([0.3, 3.0], [0.8, 3.8], [0.6, 4.8]);
  if (arms === 'snake') { L([-0.6, 1.5], [-1.3, 0.2], [-0.1, -1.5]); L([0.6, 1.5], [1.3, 0.2], [0.1, -1.5]); } else if (arms === 'up') { L([-0.6, 1.5], [-1.6, 0.8], [-1.8, -0.5]); L([0.6, 1.5], [1.6, 0.8], [1.8, -0.5]); } else { L([-0.6, 1.5], [-1.4, 2.2], [-0.6, 2.7]); L([0.6, 1.5], [1.5, 1.2], [2.3, 0.7]); }
  g.fillStyle = col; rr(g, -0.75 * S, 0.9 * S, 1.5 * S, 2.3 * S, 0.7 * S); g.fill(); g.lineWidth = S * 0.16; g.stroke();
  circ(g, 0, 0, S, '#fbf4e6'); g.beginPath(); g.arc(0, 0, S, 0, 7); g.stroke();
  g.fillStyle = hair; g.beginPath(); g.arc(0, -S * 0.12, S * 0.98, Math.PI * 1.05, Math.PI * 1.95); g.fill();
  g.lineWidth = S * 0.12; for (const s of [-1, 1]) { g.beginPath(); g.arc(s * S * 0.36, S * 0.08, S * 0.16, Math.PI, 0); g.stroke(); }
  g.fillStyle = '#7a1f28'; g.beginPath(); g.arc(0, S * 0.32, S * 0.3, 0, Math.PI); g.fill();
  if (hat) { tri(g, [[-S * 0.85, -S * 0.55], [S * 0.85, -S * 0.55], [S * 0.5, -S * 1.9]], RED); circ(g, S * 0.5, -S * 1.9, S * 0.25, CREAM); g.fillStyle = CREAM; rr(g, -S * 0.95, -S * 0.75, S * 1.9, S * 0.36, S * 0.18); g.fill(); }
  g.restore();
}
/** the clips: 0 tree, 1 cake, 2 dance, 3 selfie, 4 gift, 5 star lamp, 6 samosa plate, 7 dog */
function art(g, k, w, h, t = 0) {
  const bg = [['#24577a', '#14314e'], ['#f7b0a0', '#d86a6a'], ['#6a3fa0', '#d24d7a'], ['#f4c04e', '#e07a34'], ['#2f8a64', '#175040'], ['#1d2c58', '#4a3a86'], ['#e9a24a', '#a8482c'], ['#7ab8c8', '#38788e']][k];
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const cx = w / 2, m = Math.min(w, h * 0.62);
  if (k === 0) { for (let i = 0; i < 4; i++) tri(g, [[cx, h * (0.14 + i * 0.15)], [cx - m * (0.18 + i * 0.085), h * (0.38 + i * 0.15)], [cx + m * (0.18 + i * 0.085), h * (0.38 + i * 0.15)]], i % 2 ? '#2f9a5c' : '#23814a'); g.fillStyle = '#7a4a2a'; g.fillRect(cx - m * 0.07, h * 0.83, m * 0.14, h * 0.09); star5(g, cx, h * 0.14, m * 0.13, GOLD); [[-0.1, 0.36, RED], [0.14, 0.44, GOLD], [-0.16, 0.54, '#6fd0ff'], [0.06, 0.6, RED], [0.24, 0.72, GOLD], [-0.26, 0.75, '#ff8fb0'], [0, 0.77, '#6fd0ff']].forEach(([x, y, c]) => circ(g, cx + x * m, h * y, m * 0.045, c)); }
  if (k === 1) { g.fillStyle = '#fff4e4'; g.beginPath(); g.ellipse(cx, h * 0.74, m * 0.42, m * 0.1, 0, 0, 7); g.fill(); g.fillStyle = '#5c2c1c'; rr(g, cx - m * 0.32, h * 0.48, m * 0.64, h * 0.24, m * 0.06); g.fill(); g.fillStyle = '#fff4e4'; rr(g, cx - m * 0.34, h * 0.45, m * 0.68, h * 0.08, m * 0.06); g.fill(); for (let i = 0; i < 5; i++) { rr(g, cx - m * 0.32 + i * m * 0.135, h * 0.49, m * 0.08, h * (0.07 + (i % 2) * 0.05), m * 0.04); g.fill(); } for (const x of [-0.16, 0, 0.16]) circ(g, cx + x * m, h * 0.43, m * 0.05, RED); tri(g, [[cx + m * 0.2, h * 0.18], [cx + m * 0.28, h * 0.2], [cx + m * 0.06, h * 0.45]], '#e6ecf2'); }
  if (k === 2) { const s = Math.sin(t * 9), S = m * 0.085; circ(g, cx, h * 0.36, m * 0.48, 'rgba(255,220,120,0.22)'); guy(g, cx - m * 0.31, h * 0.46 - Math.abs(s) * h * 0.02, S * 0.85, '#f0b83a', { arms: 'side', tilt: -s * 0.12 }); guy(g, cx + m * 0.31, h * 0.46 - Math.abs(s) * h * 0.02, S * 0.9, '#58b8a0', { arms: 'up', tilt: s * 0.14 }); guy(g, cx, h * 0.4, S * 1.15, '#f0702c', { arms: 'snake', tilt: s * 0.2 }); }
  if (k === 3) { guy(g, cx - m * 0.12, h * 0.42, m * 0.2, GREEN, { arms: 'side', hat: true }); guy(g, cx + m * 0.27, h * 0.5, m * 0.14, '#b03a6b', { arms: 'side', tilt: 0.12 }); }
  if (k === 4) { g.fillStyle = RED; rr(g, cx - m * 0.32, h * 0.42, m * 0.64, h * 0.34, m * 0.04); g.fill(); g.fillStyle = '#e0444a'; rr(g, cx - m * 0.36, h * 0.36, m * 0.72, h * 0.1, m * 0.03); g.fill(); g.fillStyle = GOLD; g.fillRect(cx - m * 0.05, h * 0.36, m * 0.1, h * 0.4); g.lineWidth = m * 0.05; g.strokeStyle = GOLD; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * m * 0.13, h * 0.29, m * 0.12, m * 0.07, s * 0.5, 0, 7); g.stroke(); } }
  if (k === 5) { circ(g, cx, h * 0.42, m * 0.42, 'rgba(255,190,90,0.22)'); star5(g, cx, h * 0.42, m * 0.34, '#ff9a3c', 0.5); star5(g, cx, h * 0.42, m * 0.2, '#ffe08a', 0.5); g.strokeStyle = CREAM; g.lineWidth = m * 0.025; for (const x of [-0.1, 0, 0.1]) { g.beginPath(); g.moveTo(cx + x * m, h * 0.62); g.lineTo(cx + x * m * 1.3, h * 0.8); g.stroke(); } }
  if (k === 6) { g.fillStyle = '#fff0dc'; g.beginPath(); g.ellipse(cx, h * 0.62, m * 0.42, m * 0.2, 0, 0, 7); g.fill(); for (const [x, y] of [[-0.2, 0.56], [0.18, 0.56], [0, 0.44]]) tri(g, [[cx + x * m, h * y - m * 0.17], [cx + x * m - m * 0.17, h * y + m * 0.12], [cx + x * m + m * 0.17, h * y + m * 0.12]], '#d98a34'); }
  if (k === 7) { circ(g, cx - m * 0.24, h * 0.36, m * 0.12, '#8a5030'); circ(g, cx + m * 0.24, h * 0.36, m * 0.12, '#8a5030'); circ(g, cx, h * 0.48, m * 0.3, '#c98a54'); circ(g, cx, h * 0.55, m * 0.15, '#f4dcc0'); circ(g, cx, h * 0.51, m * 0.05, INKC); circ(g, cx - m * 0.11, h * 0.43, m * 0.035, INKC); circ(g, cx + m * 0.11, h * 0.43, m * 0.035, INKC); tri(g, [[cx - m * 0.2, h * 0.31], [cx + m * 0.2, h * 0.31], [cx + m * 0.14, h * 0.13]], RED); circ(g, cx + m * 0.14, h * 0.13, m * 0.05, CREAM); }
}
const DUR = ['0:14', '0:09', '0:52', '0:07', '0:21', '0:11', '0:06', '0:18'];
function cardArt(g, w, h, k, gold) {
  rr(g, 3, 3, w - 6, h - 6, 34); g.fillStyle = gold ? GOLD : '#fffaf0'; g.fill();
  g.save(); rr(g, 20, 20, w - 40, h - 40, 22); g.clip(); g.translate(20, 20); art(g, k, w - 40, h - 40); g.restore();
  g.fillStyle = 'rgba(20,10,20,0.72)'; rr(g, w - 138, h - 82, 104, 48, 14); g.fill(); tx(g, DUR[k], w - 86, h - 57, 32, '#fff');
  tri(g, [[40, h - 80], [40, h - 36], [76, h - 58]], '#ffffff');
}
const dancePreview = (g, x, y, w, h, t) => { g.save(); rr(g, x, y, w, h, 8); g.clip(); g.translate(x, y); art(g, 2, w, h, t); g.restore(); };

// ---------------------------------------------------------------- props
function santaHat() {
  const g = new THREE.Group(); g.add(torus(0.2, 0.05, '#e9e4da', [0, 0.17, 0], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.ConeGeometry(0.205, 0.26, 28), RED, [0, 0.29, 0])); const tip = mesh(new THREE.ConeGeometry(0.1, 0.24, 20), RED, [0.075, 0.42, 0], [0, 0, -0.75]); g.add(tip);
  g.add(ball(0.055, '#e9e4da', [0.17, 0.5, 0])); g.rotation.set(-0.12, 0, -0.08); return g;
}
function handPhone() {
  const g = new THREE.Group(), b = new THREE.Group(); g.add(b); b.position.set(0, 0.06, 0.05); b.rotation.x = -0.75;
  b.add(rbox(0.19, 0.37, 0.025, 0.035, '#17141c')); const s = world.quad({ size: [0.165, 0.335], at: [0, 0, 0.0145], material: world.glow({ color: '#ffe2b0', intensity: 0.95 }) }); b.add(s); return g;
}
function flatPhone() { const g = handPhone(); g.children[0].rotation.x = -0.1; return g; }

// ---------------------------------------------------------------- SET: the living room
function ghar() {
  const set = new Set3D({
    background: '#3a1c1c', fog: { color: '#4a2420', density: 0.006 },
    grade: { vignette: 0.34, vignetteColor: '#3a1018', saturation: 1.08, contrast: 1.03 },
    bloom: { strength: 0.4, radius: 0.5, threshold: 1.0 }, charTint: WARM,
  });
  const add = (o) => (set.add(o), o);
  // ---- shell: mustard wall with a block-print border, wood panelling, plank floor
  const wallTex = world.drawnTexture(512, 512, (g, w, h) => { g.fillStyle = '#d99a4e'; g.fillRect(0, 0, w, h); g.globalAlpha = 0.16; for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const cx = (x + (y % 2 ? 0.75 : 0.25)) * 128, cy = (y + 0.5) * 128; g.fillStyle = '#8a3a22'; for (let k = 0; k < 6; k++) { g.save(); g.translate(cx, cy); g.rotate((k * Math.PI) / 3); g.beginPath(); g.ellipse(0, -17, 7, 15, 0, 0, 7); g.fill(); g.restore(); } } g.globalAlpha = 1; }, { repeat: [3, 1.8] });
  add(world.quad({ size: [6, 3.6], at: [0, 1.8, -2.7], material: toon('#ffffff', { map: wallTex }) })).receiveShadow = true;
  for (const s of [-1, 1]) add(world.box({ size: [0.1, 3.6, 7], at: [s * 2.85, 1.8, 0.7], color: '#c5803f' }));
  add(world.box({ size: [6, 0.75, 0.06], at: [0, 0.37, -2.68], color: '#7c3b26' })); add(world.box({ size: [6, 0.06, 0.12], at: [0, 0.77, -2.66], color: '#a85a34' }));
  add(world.box({ size: [6, 0.1, 7], at: [0, 3.6, 0.7], color: '#8a4e30' }));
  const floor = add(world.quad({ size: [6, 8], at: [0, 0, 1.2], rot: [-Math.PI / 2, 0, 0], material: toon('#ffffff', { map: world.plankTexture({ base: '#8d4a2a', planks: 7, repeat: [1.4, 2] }) }) })); floor.receiveShadow = true;
  // round durrie rug
  const rug = add(mesh(new THREE.CircleGeometry(1.75, 56), toon('#ffffff', { map: world.drawnTexture(1024, 1024, (g, w) => { const c = w / 2; [[1, '#7d1f2c'], [0.93, GOLD], [0.89, RED], [0.66, CREAM], [0.63, GREEN], [0.4, GOLD], [0.36, RED]].forEach(([r, col]) => circ(g, c, c, c * r, col)); for (let k = 0; k < 28; k++) { const a = (k / 28) * Math.PI * 2; star5(g, c + Math.cos(a) * c * 0.775, c + Math.sin(a) * c * 0.775, 34, k % 2 ? CREAM : GOLD); } for (let k = 0; k < 14; k++) { const a = (k / 14) * Math.PI * 2; circ(g, c + Math.cos(a) * c * 0.515, c + Math.sin(a) * c * 0.515, 26, CREAM); } }) }), [0.1, 0.012, 0.25], [-Math.PI / 2, 0, 0])); rug.castShadow = false;
  // ---- window: night outside, neighbours' lights, a paper star lamp, marigold toran
  const WX = 0.95, WY = 2.05;
  add(world.quad({ size: [1.5, 1.2], at: [WX, WY, -2.66], material: world.flat({ map: world.drawnTexture(900, 720, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#141a40'); gr.addColorStop(1, '#5a3a78'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = mulberry32(4); for (let i = 0; i < 50; i++) circ(g, r() * w, r() * h * 0.6, 1.5 + r() * 2.5, '#ffeecb'); circ(g, w * 0.16, h * 0.24, 50, '#ffeec8'); circ(g, w * 0.185, h * 0.21, 44, '#1b2048');
    for (let i = 0; i < 6; i++) { const x = i * w / 6 - 10, bh = h * (0.28 + r() * 0.26); g.fillStyle = ['#271a44', '#33214f'][i % 2]; g.fillRect(x, h - bh, w / 6 + 14, bh); for (let y = 0; y < 4; y++) for (let k = 0; k < 3; k++) if (r() > 0.45) { g.fillStyle = r() > 0.4 ? '#ffc45e' : '#ff8a5a'; g.fillRect(x + 24 + k * 44, h - bh + 26 + y * 52, 24, 30); } }
  }) }) }));
  for (const [w, h, x, y] of [[1.66, 0.09, WX, WY + 0.62], [1.74, 0.09, WX, WY - 0.62], [0.09, 1.3, WX - 0.78, WY], [0.09, 1.3, WX + 0.78, WY], [0.045, 1.2, WX, WY]]) add(world.box({ size: [w, h, 0.12], at: [x, y, -2.62], color: '#f0dcc0' }));
  const starLamp = new THREE.Group(); starLamp.position.set(WX + 0.02, WY + 0.12, -2.4); set.add(starLamp);
  { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 0.15 : 0.32; i ? sh.lineTo(Math.cos(a) * q, Math.sin(a) * q) : sh.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.05, bevelSegments: 1 });
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: '#ff8f35', toneMapped: false })); starLamp.add(m); starLamp.userData.mat = m.material;
    starLamp.add(wsign(0.5, 0.5, (g, w, h) => { star5(g, w / 2, h / 2, w * 0.36, '#ffd98a', 0.48); star5(g, w / 2, h / 2, w * 0.2, RED, 0.48); }, { at: [0, 0, 0.13], order: 1 }));
    starLamp.add(cyl(0.006, 0.006, 0.5, INKC, [0, 0.55, 0])); for (const x of [-0.05, 0, 0.05]) starLamp.add(cyl(0.008, 0.012, 0.28, x ? GOLD : RED, [x, -0.38, 0.02])); }
  const tor = [], leaves = []; for (let i = 0; i <= 26; i++) { const u = i / 26, x = WX - 0.9 + u * 1.8, y = WY + 0.72 - Math.abs(Math.sin(u * Math.PI * 3)) * 0.16; tor.push([x, y, -2.5]); } 
  add(bulbs(tor, [MARI, '#ffc02e'], { r: 0.048, unlit: true }));
  for (const u of [0, 1 / 3, 2 / 3, 1]) for (let k = 1; k < 5; k++) leaves.push([WX - 0.9 + u * 1.8, WY + 0.72 - k * 0.085, -2.5]); add(bulbs(leaves, ['#ffc02e', MARI, '#ffc02e', RED], { r: 0.044, unlit: true }));
  // ---- string lights (swags on the wall)
  const strand = [], cols = ['#ff4a4a', '#ffc94a', '#4fd27a', '#5ab4ff', '#ff8a3c'];
  const wire = []; for (let s = 0; s < 4; s++) for (let i = 0; i <= 11; i++) { const u = i / 11, x = -2.7 + (s + u) * 1.35, y = 3.2 - Math.sin(u * Math.PI) * 0.3; strand.push([x, y - 0.03, -2.55]); wire.push(new THREE.Vector3(x, y, -2.56)); }
  const strandB = add(bulbs(strand, cols, { r: 0.034 })); add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(wire), new THREE.LineBasicMaterial({ color: '#3a2018' })));
  // pictures
  const pic = (x, y, w, h, d) => { add(rbox(w + 0.1, h + 0.1, 0.05, 0.02, '#8a5a24', [x, y, -2.64])); add(wsign(w, h, d, { at: [x, y, -2.6], order: 1, dim: 0.8 })); };
  pic(-0.25, 1.72, 0.44, 0.56, (g, w, h) => { g.fillStyle = '#f2dcb8'; g.fillRect(0, 0, w, h); guy(g, w * 0.35, h * 0.34, w * 0.12, '#b03a6b', { arms: 'side' }); guy(g, w * 0.67, h * 0.38, w * 0.1, GREEN, { arms: 'side' }); });
  pic(-0.25, 2.42, 0.44, 0.34, (g, w, h) => { g.fillStyle = '#8fc4d8'; g.fillRect(0, 0, w, h); tri(g, [[0, h], [w * 0.35, h * 0.25], [w * 0.7, h]], '#4d7a94'); tri(g, [[w * 0.4, h], [w * 0.72, h * 0.4], [w, h]], '#38627a'); circ(g, w * 0.8, h * 0.22, w * 0.07, '#ffd77a'); });
  // ---- sofa with block-print cushions
  const SF = new THREE.Group(); SF.position.set(SEAT[0], 0, -1.5); set.add(SF);
  SF.add(rbox(2.2, 0.26, 0.86, 0.1, MAROON, [0, 0.22, 0])); SF.add(rbox(1.06, 0.18, 0.8, 0.08, '#98293a', [-0.54, 0.37, 0.03])); SF.add(rbox(1.06, 0.18, 0.8, 0.08, '#98293a', [0.54, 0.37, 0.03]));
  SF.add(rbox(2.2, 0.72, 0.24, 0.12, MAROON, [0, 0.66, -0.42])); for (const s of [-1, 1]) SF.add(rbox(0.24, 0.62, 0.88, 0.1, '#8c2434', [s * 1.16, 0.36, 0]));
  for (const x of [-1.05, 1.05]) for (const z of [-0.32, 0.32]) SF.add(cyl(0.03, 0.02, 0.1, '#4a2618', [x, 0.05, z]));
  P.ink(SF, 0.011, INKC);
  const cushTex = (a, b) => world.drawnTexture(256, 256, (g, w) => { g.fillStyle = a; g.fillRect(0, 0, w, w); for (let k = 0; k < 8; k++) { g.save(); g.translate(w / 2, w / 2); g.rotate((k * Math.PI) / 4); g.fillStyle = b; g.beginPath(); g.ellipse(0, -52, 15, 38, 0, 0, 7); g.fill(); g.restore(); } circ(g, w / 2, w / 2, 20, CREAM); g.strokeStyle = b; g.lineWidth = 12; g.strokeRect(12, 12, w - 24, w - 24); });
  const cushion = (x, a, b, rz) => { const c = new THREE.Group(); c.position.set(x, 0.66, -0.2); c.rotation.set(-0.3, 0, rz); c.add(rbox(0.42, 0.42, 0.15, 0.09, a)); c.add(mesh(new THREE.PlaneGeometry(0.33, 0.33), toon('#ffffff', { map: cushTex(a, b) }), [0, 0, 0.079])); P.ink(c.children.length ? c : c, 0.009, INKC); SF.add(c); };
  cushion(-0.8, GOLD, RED, 0.18); cushion(0.8, '#2f8a64', GOLD, -0.2);
  // ---- coffee table: leftover plum cake, chai, samosa plate
  const TB = new THREE.Group(); TB.position.set(0.85, 0, -0.35); set.add(TB);
  TB.add(rbox(1.25, 0.07, 0.6, 0.05, '#a7683a', [0, 0.38, 0])); TB.children[0].geometry = new THREE.BoxGeometry(1.25, 0.06, 0.6); for (const x of [-0.54, 0.54]) for (const z of [-0.22, 0.22]) TB.add(cyl(0.03, 0.022, 0.36, '#7a4526', [x, 0.18, z]));
  P.ink(TB, 0.009, INKC);
  const CK = new THREE.Group(); CK.position.set(0, 0.41, 0); TB.add(CK);
  CK.add(cyl(0.27, 0.24, 0.025, '#e8dcc8', [0, 0.012, 0], undefined, 40));
  const wedge = 0.62; const cakeG = (r, h, c, y) => mesh(new THREE.CylinderGeometry(r, r, h, 40, 1, false, wedge, Math.PI * 2 - wedge), toon(c, { side: THREE.DoubleSide }), [0, y, 0]);
  CK.add(cakeG(0.2, 0.15, '#5c2a1a', 0.1)); CK.add(cakeG(0.21, 0.045, '#efe3d0', 0.195));
  for (const a of [0.12, 0.5]) { const s = mesh(new THREE.PlaneGeometry(0.2, 0.15), toon('#8a4a2c', { side: THREE.DoubleSide }), [Math.sin(a === 0.12 ? 0 : wedge) * 0.1, 0.1, Math.cos(a === 0.12 ? 0 : wedge) * 0.1], [0, (a === 0.12 ? 0 : wedge) - Math.PI / 2, 0]); CK.add(s); }
  for (let i = 0; i < 9; i++) { const a = wedge + 0.25 + (i / 9) * (Math.PI * 2 - wedge - 0.2); CK.add(rbox(0.045, 0.09 + (i % 3) * 0.03, 0.02, 0.018, '#efe3d0', [Math.sin(a) * 0.205, 0.15 - (i % 3) * 0.012, Math.cos(a) * 0.205], [0, a, 0])); }
  for (let i = 0; i < 6; i++) { const a = wedge + 0.35 + i * 0.93; CK.add(ball(0.026, RED, [Math.sin(a) * 0.14, 0.235, Math.cos(a) * 0.14])); }
  P.ink(CK, 0.006, INKC);
  const slice = new THREE.Group(); slice.add(mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.15, 12, 1, false, -wedge / 2, wedge), toon('#6b3220', { side: THREE.DoubleSide }), [0, 0, -0.12])); slice.add(mesh(new THREE.CylinderGeometry(0.205, 0.205, 0.04, 12, 1, false, -wedge / 2, wedge), toon('#efe3d0', { side: THREE.DoubleSide }), [0, 0.09, -0.12])); slice.add(ball(0.028, RED, [0, 0.125, 0.0])); set.add(slice);
  for (const [x, z] of [[-0.42, 0.12], [0.44, -0.05]]) { const c = new THREE.Group(); c.position.set(x, 0.41, z); c.add(cyl(0.05, 0.036, 0.1, '#e9d2a8', [0, 0.05, 0])); c.add(cyl(0.044, 0.044, 0.005, '#9a5a30', [0, 0.095, 0])); TB.add(c); }
  // ---- tree
  const TR = new THREE.Group(); TR.position.set(...TREE); set.add(TR);
  TR.add(cyl(0.2, 0.16, 0.26, '#a3442c', [0, 0.13, 0])); TR.add(torus(0.195, 0.02, GOLD, [0, 0.24, 0], [Math.PI / 2, 0, 0])); TR.add(cyl(0.06, 0.07, 0.3, '#6a3f26', [0, 0.36, 0]));
  const tiers = [[0.78, 0.8, 0.8], [0.64, 0.72, 1.18], [0.5, 0.64, 1.54], [0.35, 0.56, 1.9]];
  tiers.forEach(([r, h, y], i) => { const m = mesh(new THREE.ConeGeometry(r, h, 11, 1), toon(i % 2 ? '#2c8553' : '#22744a', {}), [0, y, 0], [0, i * 0.4, 0]); TR.add(m); });
  P.ink(TR, 0.012, '#12291e');
  const lights = [], orn = []; tiers.forEach(([r, h, y], i) => { const n = 13 - i * 2; for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + i * 0.7; lights.push([Math.cos(a) * r * 0.93, y - h / 2 + 0.06 + Math.sin(k * 2.1) * 0.02, Math.sin(a) * r * 0.93]); if (k % 2 === 0) { const b = a + 0.25, q = 0.6; orn.push([Math.cos(b) * r * q, y - h / 2 + h * (1 - q) - 0.01, Math.sin(b) * r * q, 0.9 + (k % 3) * 0.2]); } } });
  const treeB = bulbs(lights, ['#ffd98a', '#ff5a4a', '#ffd98a', '#6fc8ff'], { r: 0.032 }); TR.add(treeB); TR.add(bulbs(orn, [RED, GOLD, '#f2e6d4', '#d86a8a'], { r: 0.055, unlit: true }));
  const topStar = new THREE.Group(); set.add(topStar); { const sh = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? 0.07 : 0.16; i ? sh.lineTo(Math.cos(a) * q, Math.sin(a) * q) : sh.moveTo(Math.cos(a) * q, Math.sin(a) * q); } const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.02, bevelSegments: 1 }), new THREE.MeshBasicMaterial({ color: '#ffc648', toneMapped: false })); m.position.z = -0.02; topStar.add(m); topStar.userData.mat = m.material; }
  const STAR = [TREE[0], 2.28, TREE[2]];
  // gifts + torn wrapping paper on the floor
  const gift = (x, z, w, h, c, rib, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; g.add(world.box({ size: [w, h, w], at: [0, h / 2, 0], color: c })); g.add(world.box({ size: [w * 1.02, h * 1.01, w * 0.2], at: [0, h / 2, 0], color: rib })); g.add(world.box({ size: [w * 0.2, h * 1.012, w * 1.02], at: [0, h / 2, 0], color: rib })); for (const s of [-1, 1]) g.add(torus(w * 0.14, w * 0.045, rib, [s * w * 0.14, h + w * 0.09, 0], [0, 0, s * 0.5])); P.ink(g, 0.008, INKC); set.add(g); };
  gift(-1.75, -0.95, 0.38, 0.3, RED, GOLD, 0.3); gift(-1.3, -0.72, 0.28, 0.2, '#e8d4b0', GREEN, -0.4); gift(-2.05, -1.55, 0.36, 0.5, '#2f8a64', CREAM, 0.1);
  const rp = mulberry32(8); for (let i = 0; i < 16; i++) { const m = mesh(new THREE.IcosahedronGeometry(0.05 + rp() * 0.04, 0), [RED, GOLD, '#2f8a64', CREAM][i % 4], [-1.6 + rp() * 3.4, 0.05, 0.2 + rp() * 1.6], [rp() * 3, rp() * 3, 0]); m.scale.y = 0.6; if (Math.abs(m.position.x - R0[0]) > 0.3) set.add(m); }
  // side lamp
  const LP = new THREE.Group(); LP.position.set(2.42, 0, -1.9); set.add(LP); LP.add(cyl(0.2, 0.2, 0.03, '#6a3a22', [0, 0.55, 0])); LP.add(cyl(0.03, 0.05, 0.55, '#6a3a22', [0, 0.27, 0])); LP.add(cyl(0.06, 0.1, 0.3, GOLD, [0, 0.72, 0]));
  const shade = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.25, 0.32, 28, 1, true), new THREE.MeshBasicMaterial({ color: '#ffbf6e', side: THREE.DoubleSide, toneMapped: false })); shade.position.y = 1.02; LP.add(shade);
  // ladder (clip 1) + light string wrapped round Rohan
  const LD = new THREE.Group(); LD.position.set(-0.42, 0, -1.05); set.add(LD); for (const s of [-1, 1]) { LD.add(cyl(0.022, 0.022, 1.02, '#c98f4c', [s * 0.17, 0.5, 0.16], [-0.16, 0, 0])); LD.add(cyl(0.022, 0.022, 1.02, '#a8733a', [s * 0.17, 0.5, -0.16], [0.16, 0, 0])); } LD.add(world.box({ size: [0.46, 0.05, 0.3], at: [0, 1.02, 0], color: '#c98f4c' })); for (const y of [0.3, 0.62]) LD.add(world.box({ size: [0.36, 0.03, 0.06], at: [0, y, 0.24 - y * 0.14], color: '#c98f4c' })); P.ink(LD, 0.008, INKC);
  const TG = new THREE.Group(); TG.position.set(0.28, 0, -0.75); set.add(TG); { const p = []; for (let i = 0; i < 46; i++) { const a = i * 0.42, u = i / 45; p.push([Math.cos(a) * 0.215, 0.9 + u * 0.4 + Math.sin(a * 0.5) * 0.02, Math.sin(a) * 0.215]); } TG.add(bulbs(p, cols, { r: 0.024, lit: 1.1 })); const l = new THREE.Line(new THREE.BufferGeometry().setFromPoints(p.map((q) => new THREE.Vector3(q[0], q[1], q[2]))), new THREE.LineBasicMaterial({ color: '#1c3a28' })); TG.add(l); }

  // ---- tripod phone (talking shots)
  const TP = new THREE.Group(); TP.position.set(R0[0] + 0.5, 0, R0[2] + 0.75); TP.rotation.y = 0.45; set.add(TP); TP.add(cyl(0.014, 0.014, 1.2, INKC, [0, 0.62, 0])); for (let k = 0; k < 3; k++) TP.add(cyl(0.012, 0.012, 0.42, INKC, [Math.sin(k * 2.1) * 0.1, 0.17, Math.cos(k * 2.1) * 0.1], [-Math.cos(k * 2.1) * 0.55, 0, Math.sin(k * 2.1) * 0.55]));
  TP.add(rbox(0.21, 0.4, 0.03, 0.035, '#2b2634', [0, 1.36, 0])); TP.add(rbox(0.075, 0.09, 0.012, 0.02, '#4a4458', [-0.045, 1.49, 0.02])); TP.add(ball(0.018, '#0f0c14', [-0.045, 1.505, 0.03])); TP.add(ball(0.013, world.glow({ color: '#ff3b3b', intensity: 1 }), [0.06, 1.5, 0.018]));

  // ---- the EDIT tower
  const tower = ['CUTTING', 'CAPTIONS', 'HOOK'].map((s, i) => { const c = [RED, '#2f6f9a', '#b8641c'][i], g = new THREE.Group(); g.add(rbox(0.74, 0.25, 0.3, 0.05, c)); g.add(wsign(0.7, 0.22, (q, w, h) => tx(q, s, w / 2, h * 0.53, h * 0.62, CREAM, { maxW: w * 0.88 }), { at: [0, 0, 0.158], order: 2, px: 700 })); P.ink(g, 0.008, INKC); set.add(g); return g; });
  // ---- empty profile board (POST: 0)
  const BD = new THREE.Group(); set.add(BD); BD.add(rbox(1.3, 1.36, 0.06, 0.1, '#241826')); BD.add(wsign(1.24, 1.3, (g, w, h) => {
    rr(g, 0, 0, w, h, 40); g.fillStyle = '#33233a'; g.fill(); circ(g, w * 0.27, h * 0.2, w * 0.13, '#5a4464'); guy(g, w * 0.27, h * 0.15, w * 0.055, GREEN, { arms: 'side' });
    tx(g, 'POSTS', w * 0.66, h * 0.325, h * 0.075, '#cdb9d8'); g.setLineDash([18, 14]); g.lineWidth = 7; g.strokeStyle = '#7a6286';
    for (let y = 0; y < 2; y++) for (let x = 0; x < 3; x++) { rr(g, w * (0.05 + x * 0.31), h * (0.4 + y * 0.295), w * 0.28, h * 0.265, 18); g.stroke(); } g.setLineDash([]);
  }, { at: [0, 0, 0.036], order: 1 }));
  const zero = wsign(0.5, 0.5, (g, w, h) => tx(g, '0', w / 2, h * 0.53, h * 0.82, '#ff6a5a', { stroke: INKC, sw: 16 }), { at: [0.2, 0.44, 0.06], order: 3 }); BD.add(zero);
  const web = wsign(0.24, 0.24, (g, w, h) => { g.strokeStyle = '#d8c8e4'; g.lineWidth = 5; for (let k = 0; k <= 4; k++) { const a = (k / 4) * Math.PI / 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * w, Math.sin(a) * w); g.stroke(); } for (let r = 1; r < 5; r++) { g.beginPath(); for (let k = 0; k <= 4; k++) { const a = (k / 4) * Math.PI / 2; g.lineTo(Math.cos(a) * w * r * 0.2, Math.sin(a) * w * r * 0.2); } g.stroke(); } }, { at: [-0.5, 0.53, 0.05], order: 2 }); BD.add(web);
  // ---- Zzz
  const zzz = [0, 1, 2].map((i) => { const q = wsign(0.3, 0.3, (g, w, h) => tx(g, 'Z', w / 2, h / 2, h * 0.86, '#cfe0ff', { stroke: INKC, sw: 14 }), { order: 7 }); set.add(q); return q; });

  // ---- clip cards
  const backs = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => world.drawnTexture(300, 440, (g, w, h) => cardArt(g, w, h, k, false)));
  const N = 30, cards = []; for (let i = 0; i < N; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5), new THREE.MeshBasicMaterial({ map: backs[i % 8], transparent: true, side: THREE.DoubleSide, toneMapped: false })); m.renderOrder = 2; set.add(m); cards.push(m); }
  const picks = [0, 1, 2, 3, 4].map((k) => { const g = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.645), new THREE.MeshBasicMaterial({ map: world.drawnTexture(330, 484, (q, w, h) => cardArt(q, w, h, k, true)), transparent: true, side: THREE.DoubleSide, toneMapped: false, color: new THREE.Color(0.92, 0.92, 0.92) })); m.renderOrder = 6; g.add(m);
    const b = wsign(0.17, 0.17, (q, w) => { circ(q, w / 2, w / 2, w * 0.48, CREAM); circ(q, w / 2, w / 2, w * 0.41, RED); tx(q, String(k + 1), w / 2, w * 0.53, w * 0.58, CREAM); }, { at: [-0.19, 0.3, 0.012], order: 7, px: 900 }); g.add(b); set.add(g); return g; });
  const PP = [[-0.5, 2.36], [0, 2.4], [0.5, 2.36], [-0.52, 1.64], [0.52, 1.64]];

  // ---- app phone + reel phone
  const ED = { title: 'Christmas', hook: 'COUSIN KA NAAGIN DANCE', words: ['cousin', 'ka', 'naagin', 'dance'], cuts: 41, fillers: ['umm', 'pause', 'matlab', 'pause', 'umm', 'pause'], rawLength: 118, length: 46, clock: '11:20' };
  const ph = A.appPhone({ w: 1.0, at: AP, opts: { name: 'Rohan', clock: '11:20', title: 'Christmas', preview: dancePreview, count: 0, saved: '0 h 0 m' }, script: [
    { t: 0, screen: 'home', dur: 1.2 }, { t: 10, screen: 'editor', dur: 4, opts: ED }, { t: 20, screen: 'captions', dur: 1.3, opts: { words: ED.words } }, { t: 30, screen: 'export', dur: 1.3, opts: { doneText: 'Reel ready', length: 46 } },
  ] }); set.add(ph.group);
  const reel = livePhone(1.0, (g, w, h, t) => { art(g, 2, w, h, t); const s = g.createLinearGradient(0, h * 0.7, 0, h); s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(1, 'rgba(0,0,0,0.6)'); g.fillStyle = s; g.fillRect(0, h * 0.7, w, h * 0.3);
    tx(g, 'NAAGIN DANCE', w / 2, h * 0.17, 58, '#fff', { stroke: INKC, sw: 14, maxW: w * 0.84 });
    const n = Math.round(1240 + Math.max(0, t - 34.2) * 2600); g.fillStyle = '#ff4a5e'; const hx = w * 0.88, hy = h * 0.6; g.beginPath(); g.moveTo(hx, hy + 26); g.bezierCurveTo(hx - 50, hy - 8, hx - 24, hy - 42, hx, hy - 16); g.bezierCurveTo(hx + 24, hy - 42, hx + 50, hy - 8, hx, hy + 26); g.fill(); tx(g, `${(n / 1000).toFixed(1)}K`, hx, hy + 58, 30, '#fff');
    rr(g, w * 0.06, h * 0.045, 150, 56, 28); g.fillStyle = '#e8283c'; g.fill(); circ(g, w * 0.06 + 34, h * 0.045 + 28, 10, '#fff'); tx(g, 'LIVE', w * 0.06 + 90, h * 0.045 + 30, 32, '#fff'); });
  set.add(reel);
  // red filler chunks popping off the timeline
  const TLY = AP[1] - 2.08 * 0.2;
  const chunks = ['UMM', 'PAUSE', 'MATLAB', 'UMM', 'PAUSE', 'UMM'].map((s, i) => { const q = wsign(0.32, 0.18, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 16); g.fillStyle = CREAM; g.fill(); rr(g, 10, 10, w - 20, h - 20, 12); g.fillStyle = '#e8384e'; g.fill(); tx(g, s, w / 2, h * 0.53, h * 0.5, '#fff', { maxW: w * 0.78 }); }, { order: 8, px: 600 }); set.add(q); return { q, x0: -0.35 + i * 0.14, vx: (i % 2 ? 1 : -1) * (0.75 + (i % 3) * 0.25), vy: 0.9 + (i % 3) * 0.3, d: i * 0.04 }; });
  // hearts out of the reel
  const heartT = world.drawnTexture(128, 128, (g) => { g.fillStyle = '#ff5068'; g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(-24, 54, 22, -8, 64, 36); g.bezierCurveTo(106, -8, 152, 54, 64, 112); g.fill(); g.lineWidth = 8; g.strokeStyle = CREAM; g.stroke(); });
  const hearts = Array.from({ length: 14 }, (_, i) => { const m = world.quad({ size: [0.16, 0.16], material: world.flat({ map: heartT, transparent: true, depthWrite: false }) }); m.renderOrder = 8; m.material.color.setScalar(0.9); set.add(m); return m; });

  // ---- lights
  const amb = world.ambient({ sky: '#ffe2bc', ground: '#a8604a', intensity: 0.6 }); set.add(amb);
  const key = world.sun({ from: [-2.5, 4.6, 5], to: [0.2, 0.6, -0.8], color: '#ffd9a0', intensity: 0.4, area: 4, mapSize: 1536 }); set.add(key);
  const cWA = new THREE.Color('#ffe2bc'), cCA = new THREE.Color('#8f96d8'), gW = new THREE.Color('#a8604a'), gC = new THREE.Color('#4a3a6a'), kW = new THREE.Color('#ffd9a0'), kC = new THREE.Color('#8fa0e0');
  set.add(P.confetti({ at: [R0[0], 1.7, R0[2] - 0.5], t0: -0.35, count: 90, speed: 3.2, gravity: 2.4, life: 1.8, colors: [RED, '#d99a2e', '#2f9a62', '#cdbb98'], size: 0.05, seed: 5 }));
  set.add(fx.burst({ at: STAR, t0: 5.25, count: 36, speed: 1.4, gravity: 1.5, life: 0.8, color: '#ffd98a', mote: 0.035, intensity: 1.2, dir: [0, 0.3, 1], cone: 1.4 }));
  set.add(P.confetti({ at: [0.1, 2.3, -0.5], t0: T.live, count: 80, speed: 2.8, gravity: 2.6, life: 1.2, colors: [RED, '#d99a2e', '#2f9a62', '#cdbb98'], size: 0.045, seed: 9 }));
  set.add(P.confetti({ at: [0.9, 2.2, -0.9], t0: T.key, count: 110, speed: 3, gravity: 2.4, life: 1.6, colors: [RED, '#d99a2e', '#2f9a62', '#cdbb98'], size: 0.05, seed: 17 }));

  // ---- overlay
  const H = hudGroup(set), items = []; const hud = (q, a, b, o = {}) => { H.add(q); items.push({ q, a, b, ...o }); return q; };
  const tag = (s, w, h, { bg = RED, fg = CREAM, rim = GOLD, at, rot } = {}) => hsign(w, h, (g, W, HH) => { rr(g, 5, 5, W - 10, HH - 10, HH * 0.3); g.fillStyle = rim; g.fill(); rr(g, 15, 15, W - 30, HH - 30, HH * 0.24); g.fillStyle = bg; g.fill(); tx(g, s, W / 2, HH * 0.53, HH * 0.52, fg, { maxW: W * 0.84 }); }, { at, rot: rot ? [0, 0, rot] : undefined });
  // clip frame + REC + clip counter
  const rec = hsign(0.5, 0.86, (g, w, h) => { g.strokeStyle = '#fff6e6'; g.lineWidth = 9; g.lineCap = 'round'; const L = 90; for (const [x, y, sx, sy] of [[12, 12, 1, 1], [w - 12, 12, -1, 1], [12, h - 12, 1, -1], [w - 12, h - 12, -1, -1]]) { g.beginPath(); g.moveTo(x + sx * L, y); g.lineTo(x, y); g.lineTo(x, y + sy * L); g.stroke(); } circ(g, 62, 76, 17, '#ff3b3b'); tx(g, 'REC', 96, 78, 44, '#fff6e6', { align: 'left' }); }, { at: [0, 0.01, 0], px: 1500 }); hud(rec, 4.5, 8.75, { snap: 1 });
  [['CLIP 1 / 200', 4.5, 5.72], ['CLIP 57 / 200', 5.72, 6.95], ['CLIP 143 / 200', 6.95, 8.75]].forEach(([s, a, b]) => hud(hsign(0.26, 0.05, (g, w, h) => { rr(g, 0, 0, w, h, h / 2); g.fillStyle = 'rgba(30,14,24,0.78)'; g.fill(); tx(g, s, w / 2, h * 0.54, h * 0.6, '#fff6e6', { maxW: w * 0.86 }); }, { at: [0.09, 0.389, 0.001] }), a, b, { snap: 1 }));
  hud(tag('200 CLIPS', 0.44, 0.11, { at: [0, 0.38, 0] }), T.doo, 4.5);
  hud(tag('AAJ RAAT', 0.4, 0.1, { bg: '#27306a', at: [0, 0.36, 0] }), T.aaj, 16.1);
  hud(tag('SIRF 5 CLIPS', 0.44, 0.095, { bg: GREEN, at: [0, 0.435, 0] }), T.paanch, 18.1);
  const ten = tag('10 SECOND', 0.4, 0.095, { bg: '#27306a', at: [0, 0.43, 0] }); hud(ten, T.das, 21.5);
  const barBg = hsign(0.4, 0.022, (g, w, h) => { rr(g, 0, 0, w, h, h / 2); g.fillStyle = 'rgba(30,14,24,0.75)'; g.fill(); }, { at: [0, 0.366, 0] }); hud(barBg, T.das + 0.05, 21.5);
  const bar = new THREE.Mesh(new THREE.PlaneGeometry(0.388, 0.012), new THREE.MeshBasicMaterial({ color: GOLD, depthTest: false, transparent: true, toneMapped: false, fog: false })); bar.renderOrder = 61; H.add(bar);
  hud(hsign(0.24, 0.12, (g, w, h) => { g.fillStyle = CREAM; rr(g, 4, 4, w - 8, h * 0.76, 50); g.fill(); tri(g, [[w * 0.3, h * 0.72], [w * 0.5, h * 0.72], [w * 0.28, h * 0.98]], CREAM); tx(g, 'umm...', w / 2, h * 0.38, h * 0.42, INKC); }, { at: [0.13, 0.34, 0] }), T.atke, 22.25);
  hud(hsign(0.32, 0.11, (g, w, h) => tx(g, 'HAHAHA!', w / 2, h / 2, h * 0.62, GOLD, { stroke: INKC, sw: 20, maxW: w * 0.92 }), { at: [0, 0.37, 0], rot: [0, 0, 0.08] }), T.hanse, 22.92);
  hud(hsign(0.15, 0.15, (g, w) => { circ(g, w / 2, w / 2, w * 0.48, 'rgba(30,14,24,0.8)'); g.fillStyle = CREAM; rr(g, w * 0.3, w * 0.27, w * 0.13, w * 0.46, 12); g.fill(); rr(g, w * 0.57, w * 0.27, w * 0.13, w * 0.46, 12); g.fill(); }, { at: [0, 0.415, 0] }), T.ruk, 23.62);
  hud(tag('CHALEGA!', 0.42, 0.11, { bg: GREEN, at: [0, 0.37, 0], rot: -0.04 }), T.chalega, 24.4);
  hud(tag('NAYE SAAL SE PEHLE', 0.48, 0.08, { bg: '#27306a', at: [0, 0.42, 0] }), T.naye, 34.05);
  const bm = hsign(0.17, 0.25, (g, w, h) => { const p = (k) => { g.beginPath(); g.moveTo(w * (0.12 + k), h * (0.05 + k)); g.lineTo(w * (0.88 - k), h * (0.05 + k)); g.lineTo(w * (0.88 - k), h * (0.95 - k * 1.8)); g.lineTo(w * 0.5, h * (0.74 - k * 0.6)); g.lineTo(w * (0.12 + k), h * (0.95 - k * 1.8)); g.closePath(); }; p(0); g.fillStyle = CREAM; g.fill(); p(0.045); g.fillStyle = RED; g.fill(); tx(g, 'SAVE', w / 2, h * 0.36, h * 0.18, CREAM, { maxW: w * 0.6 }); }, { at: [0.14, 0.32, 0] }); hud(bm, T.video, 39.55);
  // end card
  hud(hsign(0.32, 0.075, (g, w, h) => { rr(g, 0, 0, w, h, h / 2); g.fillStyle = INKC; g.fill(); tx(g, 'Comment', w / 2, h * 0.53, h * 0.6, CREAM); }, { at: [0, 0.4, 0.002], order: 63 }), T.comment, null);
  const keyS = hsign(0.52, 0.2, (g, w, h) => {
    rr(g, 6, 6, w - 12, h - 12, 60); g.fillStyle = CREAM; g.fill(); g.save(); rr(g, 6, 6, w - 12, h - 12, 60); g.clip(); g.fillStyle = RED; for (let x = -h; x < w + h; x += 76) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 38, h); g.lineTo(x + 38 + h * 0.6, 0); g.lineTo(x + h * 0.6, 0); g.closePath(); g.fill(); } g.restore();
    rr(g, 34, 34, w - 68, h - 68, 40); g.fillStyle = GREEN; g.fill(); tx(g, 'XMAS', w / 2, h * 0.53, h * 0.62, CREAM, { maxW: w * 0.8 }); }, { at: [0, 0.27, 0], order: 61 }); hud(keyS, T.key, null);
  hud(hsign(0.46, 0.05, (g, w, h) => { rr(g, 0, 0, w, h, h / 2); g.fillStyle = 'rgba(30,14,24,0.82)'; g.fill(); tx(g, 'ShifuCut · on the App Store', w / 2, h * 0.53, h * 0.52, CREAM, { w: 700, maxW: w * 0.9 }); }, { at: [0, 0.137, 0], order: 61 }), T.key + 0.12, null);

  const hide = (o) => { o.visible = false; };
  set.onUpdate((t) => {
    // light state
    const L = lit(t); amb.intensity = lerp(0.42, 0.6, L) * Math.PI; amb.color.lerpColors(cCA, cWA, L); amb.groundColor.lerpColors(gC, gW, L);
    const kl = key.userData.light; kl.intensity = lerp(0.2, 0.4, L) * Math.PI; kl.color.lerpColors(kC, kW, L);
    treeB.userData.level(lerp(0.28, 1.12, L)); strandB.userData.level(lerp(0.28, 1.12, L)); topStar.userData.mat.color.set('#ffc648').multiplyScalar(lerp(0.45, 1.05, L)); starLamp.userData.mat.color.set('#ff8f35').multiplyScalar(lerp(0.6, 1.05, L)); shade.material.color.set('#ffbf6e').multiplyScalar(lerp(0.42, 1.0, L));
    starLamp.rotation.y = Math.sin(t * 0.8) * 0.18;
    // tree star: Chintu puts it on in clip 1
    if (t > 4.4 && t < 5.72) { const u = E.outBack(seg(t, T.saj, 5.25), 1.5); topStar.position.set(lerp(-0.62, STAR[0], u), lerp(2.34, STAR[1], u), lerp(-0.86, STAR[2], u)); topStar.rotation.z = (1 - u) * 0.6; } else { topStar.position.set(...STAR); topStar.rotation.z = 0; }
    LD.visible = TG.visible = t > 4.4 && t < 5.72;
    TP.visible = t > 18.05 && t < 24.4;
    // cake slice
    slice.visible = t > 5.6 && t < 6.95; { const a = Math.max(0, t - T.kaat); slice.position.set(0.85 + 0.02 - a * 0.28, 0.51 + Math.max(0, a * 1.7 - a * a * 2.2) * 0.9, -0.24 + a * 0.35); slice.rotation.set(-a * 1.6, 0.3 + a * 2, 0); }
    // POST board
    BD.visible = t > 8.7 && t < 10.6; setS(BD, BD.visible ? pop(t, 8.72, 0.3) : 0); BD.position.set(-0.05, 2.12 + bob(t, 0.015, 0.4), 0.05); setS(zero, pop(t, T.ek, 0.28)); 
    // EDIT tower falls block by block
    tower.forEach((g, i) => { const t0 = 10.76 + i * 0.3, u = seg(t, t0, t0 + 0.24), y = 0.41 + 0.117 + i * 0.236; g.visible = t > t0 && t < 12.08; const [sx, sy] = P.squash(t, t0 + 0.24, -0.25); g.position.set(0.42 + (i % 2 ? 0.03 : -0.02), y + (1 - u * u) * 2.2, -0.42); g.rotation.set(0, (i % 2 ? 1 : -1) * 0.12, (1 - u) * 0.3 * (i % 2 ? 1 : -1)); g.scale.set(sx * 0.94, sy * 0.94, sx * 0.94); });
    // Zzz
    zzz.forEach((q, i) => { const a = t - 13.35 - i * 0.28; q.visible = a > 0 && t < T.aaj; if (q.visible) { q.position.set(0.98 + i * 0.13 + Math.sin(a * 3) * 0.03, 1.42 + i * 0.2 + a * 0.12, -0.85); setS(q, pop(a, 0, 0.3) * (0.7 + i * 0.3)); q.rotation.z = Math.sin(a * 2.4 + i) * 0.15; } });

    // ---- cards
    cards.forEach(hide); picks.forEach(hide);
    if (t > 1.6 && t < 4.5) cards.forEach((m, i) => {
      const t0 = 1.72 + i * 0.055, a = t - t0; if (a <= 0) return; m.visible = true; const u = E.outCubic(clamp01(a / 0.75));
      const th = i * 2.399 + t * 0.55, r = 0.42 + 0.75 * Math.sqrt((i + 1) / N), x = R0[0] + 0.1 + Math.cos(th) * r * 0.92, y = 1.78 + Math.sin(th) * r * 1.15, z = -0.15 - (i % 5) * 0.09;
      m.position.set(lerp(PH0[0], x, u), lerp(PH0[1] + 0.05, y, u) + Math.sin(u * Math.PI) * 0.2, lerp(PH0[2] - 0.05, z, u)); m.scale.setScalar(Math.max(0.001, lerp(0.2, 1, u))); m.rotation.set(0, Math.sin(t * 1.1 + i) * 0.3, Math.sin(i * 3.1 + t) * 0.22 * u); m.material.color.setScalar(0.86);
    });
    if (t > 16.05 && t < 18.12) {
      const go = E.inOutCubic(seg(t, T.paanch - 0.05, T.clips2 + 0.1));
      cards.forEach((m, i) => { const c = i % 6, r = (i / 6) | 0; const x = -1.05 + c * 0.42, y = 0.78 + r * 0.53; m.visible = go < 0.98; m.position.set(x, y + bob(t, 0.02, 0.5, i * 0.13), -0.62 - go * 0.8); m.rotation.set(0, 0, bob(t, 0.04, 0.4, i * 0.2)); m.scale.setScalar(Math.max(0.001, pop(t, 16.0 + i * 0.006, 0.25) * (1 - go))); m.material.color.setScalar(lerp(0.85, 0.3, go)); });
      picks.forEach((g, k) => { const c = [1, 4, 0, 3, 5][k], r = [3, 1, 2, 4, 3][k], u = E.outBack(seg(t, T.paanch - 0.05 + k * 0.13, T.paanch + 0.35 + k * 0.13), 1.6); g.visible = u > 0; g.position.set(lerp(-1.05 + c * 0.42, PP[k][0] - 0.05, u), lerp(0.78 + r * 0.53, PP[k][1], u), lerp(-0.6, 0.05, u)); g.scale.setScalar(Math.max(0.001, lerp(0.5, 1, u))); g.rotation.set(0, 0, [0.1, 0, -0.1, 0.06, -0.06][k] + bob(t, 0.02, 0.6, k * 0.2)); });
    }
    if (t > 18.1 && t < 21.5) { // the story behind each clip: 1 .. 5
      const st = [18.1, 19.0, 19.52, 20.28, 20.88, 21.6]; let k = 0; while (k < 4 && t >= st[k + 1]) k++; const g = picks[k]; g.visible = true; const u = pop(t, st[k] - 0.02, 0.26); g.position.set(R0[0] - 0.45, 1.95, R0[2] - 0.3); g.rotation.set(0, 0.2, 0.08 - (1 - Math.min(1, u)) * 0.6); g.scale.setScalar(Math.max(0.001, u * 0.76));
    }
    if (t > 24.35 && t < 26.05) picks.forEach((g, k) => { const t0 = T.ab + 0.02 + k * 0.16, u = E.inOutCubic(seg(t, t0, t0 + 0.55)), a = PP[k]; if (u >= 1) return; g.visible = true; g.position.set(lerp([-0.72, 0.72, -0.78, 0.78, 0.1][k], AP[0], u), lerp([2.75, 2.7, 1.7, 1.65, 3.0][k], AP[1] - 0.05, u) + Math.sin(u * Math.PI) * 0.25, lerp(0.95, AP[2] + 0.12, u)); g.scale.setScalar(Math.max(0.001, pop(t, 24.3 + k * 0.03, 0.2) * (1 - 0.85 * u))); g.rotation.set(0, 0, u * 1.2 * (k % 2 ? -1 : 1)); });
    if (t > 35.45 && t < 38.3) cards.forEach((m, i) => { if (i > 21) return; const t0 = 35.5 + i * 0.07, a = t - t0; if (a <= 0) return; m.visible = true; const u = E.outCubic(clamp01(a / 1.1)); const th = i * 2.399 + a * 0.4, r = 0.95 + 0.6 * ((i % 7) / 7), sx = Math.cos(th) * r, sy = Math.abs(Math.sin(th)) * r * 0.95; m.position.set(lerp(SEAT[0], SEAT[0] + sx * 0.95, u), lerp(1.1, 1.75 + sy, u), lerp(-0.85, -0.95 - (i % 3) * 0.08, u)); m.scale.setScalar(Math.max(0.001, lerp(0.1, 0.78, u))); m.rotation.set(0, Math.sin(t * 2.4 + i) * 0.5, Math.sin(i * 2 + t * 1.2) * 0.25); m.material.color.setScalar(0.88); });

    // ---- phones
    const inApp = t > 24.35 && t < 34.05; ph.group.visible = inApp; if (inApp) { ph.tick(phoneV(t)); ph.group.position.set(AP[0], AP[1] + bob(t, 0.012, 0.5), AP[2]); ph.group.rotation.y = Math.sin(t * 0.5) * 0.03; }
    reel.visible = t > 34.0 && t < 35.52; if (reel.visible) { reel.userData.tick(t); const u = pop(t, 34.02, 0.35); reel.scale.setScalar(Math.max(0.001, u * 0.78)); reel.position.set(-0.2, 1.98, 0.15); reel.rotation.set(0, 0.14, 0.05); }
    chunks.forEach(({ q, x0, vx, vy, d }) => { const a = t - T.gayab - d; q.visible = a > 0 && a < 0.95; if (!q.visible) return; q.position.set(x0 + vx * a, TLY + vy * a - 1.9 * a * a, AP[2] + 0.08 + a * 0.7); q.rotation.z = -vx * a * 1.1; setS(q, E.outBack(seg(a, 0, 0.14), 2) * clamp01((0.95 - a) * 5)); });
    hearts.forEach((m, i) => { const a = t - 34.6 - i * 0.07; m.visible = a > 0 && t < 35.52; if (m.visible) { m.position.set(0.12 + Math.sin(i * 2.2 + a * 3) * 0.16 + (i % 4) * 0.07, 1.6 + a * 1.25, 0.45); setS(m, pop(a, 0, 0.2) * (0.7 + (i % 3) * 0.25)); m.rotation.z = Math.sin(a * 5 + i) * 0.25; } });

    // ---- overlay windows
    for (const { q, a, b, snap } of items) setS(q, snap ? (t >= a && t < b ? 1 : 0) : t < a ? 0 : b != null && t >= b ? 0 : pop(t, a - 0.03, 0.28));
    const bu = seg(t, T.das + 0.15, 21.4); bar.visible = t > T.das + 0.15 && t < 21.5; bar.scale.x = Math.max(0.001, bu); bar.position.set(-0.194 * (1 - bu), 0.366, 0.001);
    keyS.rotation.z = t > T.key ? Math.sin((t - T.key) * 16) * 0.05 * Math.exp(-(t - T.key) * 6) : 0;
  });
  return set;
}
// app clock: home (0) -> editor (10..14) -> captions (20) -> export (30)
const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [t0, a] = pts[i - 1], [t1, b] = pts[i]; return lerp(a, b, (t - t0) / (t1 - t0)); } return pts[pts.length - 1][1]; };
const phoneV = (t) => (t < 26.1 ? t - 24.6 : t < 31.4 ? 10 + 4 * pw(t, [[26.1, 0], [28.3, 0.28], [T.gayab, 0.31], [29.2, 0.6], [T.sabse2 - 0.05, 0.6], [T.aage + 0.08, 0.78], [31.4, 0.8]]) : t < 32.75 ? 20 + (t - 31.4) : 30 + (t - 32.75));

// ---------------------------------------------------------------- gear + acting
const G = {};
const hat = (ctx) => P.wear(ctx.cast.rohan, 'head', (G.h ??= santaHat()));
const noHat = () => { if (G.h?.userData._holder) G.h.userData._holder.removeFromParent(); };
const inHand = (ctx) => { const p = (G.p ??= handPhone()); p.visible = true; P.wear(ctx.cast.rohan, 'R', p); };
const inHandUp = (ctx) => { const p = (G.q ??= flatPhone()); p.visible = true; P.wear(ctx.cast.rohan, 'R', p); };
const drop = (ctx) => { for (const k of ['p', 'q', 'kn']) if (G[k]?.userData._holder) G[k].userData._holder.removeFromParent(); };
const knife = (ctx) => P.wear(ctx.cast.dadi, 'R', (G.kn ??= (() => { const g = new THREE.Group(); g.add(world.box({ size: [0.035, 0.09, 0.03], at: [0, 0, 0.03], color: '#6a3a22' })); g.add(world.box({ size: [0.012, 0.06, 0.26], at: [0, -0.02, 0.17], color: '#cfd6de' })); g.rotation.x = 0.5; return g; })()));
const clean = (ctx) => { drop(ctx); noHat(); };
const sweater = (base, a, b) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const zig = (y, c, lw) => { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + ((x / 32) % 2 ? 22 : 0)); g.stroke(); }; zig(h * 0.32, a, 13); zig(h * 0.6, a, 13); zig(h * 0.65, b, 9); for (let x = 32; x < w; x += 64) { g.fillStyle = b; g.save(); g.translate(x, h * 0.48); g.rotate(Math.PI / 4); g.fillRect(-13, -13, 26, 26); g.restore(); } };
const polka = (base, d) => (g, w, h) => { g.fillStyle = base; g.fillRect(0, 0, w, h); g.fillStyle = d; for (let y = 0; y < 9; y++) for (let x = 0; x < 9; x++) { g.beginPath(); g.arc((x + (y % 2) * 0.5) * 57, y * 57 + 20, 11, 0, 7); g.fill(); } };
const SNK_A = { armL: [150, 8, -158, 12], armR: [150, 8, -158, 12], tilt: 13, headTilt: -10, legL: [14, 20, 6, -24], legR: [6, 0, 4, 0] };
const SNK_B = { armL: [150, 8, -158, 12], armR: [150, 8, -158, 12], tilt: -13, headTilt: 10, legL: [6, 0, 4, 0], legR: [14, 20, 6, -24] };
const BEEN_A = { armL: [20, 60, -40, 80], armR: [20, 60, -40, 80], lean: -8, headNod: -8, legL: [10, 30, 6, -20], legR: [6, 0, 4, 0] }, BEEN_B = { ...BEEN_A, lean: 10, headNod: 10, legL: [6, 0, 4, 0], legR: [10, 30, 6, -20] };
const TW_A = { armL: [100, 10, 170, 10], armR: [40, 0, -30, 20], tilt: 10, legL: [16, 10, 12, -10], headTilt: 8 }, TW_B = { armR: [100, 10, 170, 10], armL: [40, 0, -30, 20], tilt: -10, legR: [16, 10, 12, -10], headTilt: -8 };
const SITPH = ['sit', { armR: [22, 48, 6, 96], armL: [22, 30, -30, 70], headNod: 9 }];
const LAUGH = [['sit', { headNod: -10, lean: -5 }], ['sit', { headNod: 6, lean: 5 }]];
const say = (t0, t1) => P.loop({ t0, t1, every: 8, poses: [['holdOut', { headTilt: 5 }], ['shrug', { headTilt: -4 }], ['point', { headTilt: 4 }], ['mirror', ['holdOut', { headTilt: 4 }]]], expr: 'happy' });
const cut = (o) => ({ ...o, transition: { type: 'cut' } });
const DEV = null;
const pickShots = (a) => (DEV ? a.filter((s, i) => DEV.some((t) => t >= s.start && (!a[i + 1] || t < a[i + 1].start))).map((s, i) => (i ? s : { ...s, start: 0 })) : a);   // DEV = times to preview; null = all shots
const FACE = [R0[0], 1.56, R0[2]], SFACE = [SEAT[0], 1.17, SEAT[2]];
const APc = [AP[0], AP[1], AP[2]];

const family = (t0, seatPose, ex = LOL) => {
  const L = (d, y = 0) => P.loop({ t0: t0 + d, t1: 41.6, every: 5, poses: LAUGH, expr: ex });
  return {
    rohan: { at: SEAT, face: 0, track: [{ t: t0, pose: seatPose, expr: ex }] },
    mummy: { at: [SEAT[0] - 0.56, 0, SEAT[2]], face: 16, track: [{ t: t0, pose: 'sit', expr: ex }, ...L(0.1)] },
    dadi: { at: [SEAT[0] + 0.55, 0.03, SEAT[2]], face: -16, track: [{ t: t0, pose: 'sit', expr: ex }, ...L(0.2)] },
    bunty: { at: [SEAT[0] - 0.3, 0, -2.28], face: 6, track: [{ t: t0, pose: 'stand', expr: ex }, ...P.loop({ t0, t1: 41.6, every: 6, poses: [['hips', { headNod: -8, lean: -4 }], ['hips', { headNod: 8, lean: 8 }]], expr: ex })] },
    pinky: { at: [SEAT[0] + 0.36, 0.28, -2.28], face: -8, track: [{ t: t0, pose: 'stand', expr: ex }, ...P.loop({ t0: t0 + 0.1, t1: 41.6, every: 5, poses: ['stand', ['cheer', { dy: 0.02 }]], expr: ex })] },
  };
};

export default defineVideo({
  cast: {
    rohan: { size: 0.5, body: { pattern: sweater('#1f7a50', '#fff1d8', '#d8323a'), color: '#1f7a50' }, hair: { style: 'bowl', color: '#2a1a16' }, expr: 'happy' },
    mummy: { size: 0.48, body: { color: '#b0346c', pattern: 'sash', accent: '#f3b53f', width: 0.62 }, hair: { style: 'bun', color: '#2a1a16' }, expr: 'happy' },
    dadi: { size: 0.44, body: { color: '#efe0c4', pattern: 'sash', accent: '#2f8a64', width: 0.66 }, hair: { style: 'bun', color: '#b9b4b0' }, expr: 'happy' },
    bunty: { size: 0.53, body: { color: '#f0702c', pattern: 'stripes', accent: '#ffc860', count: 6, width: 0.7 }, hair: { style: 'cap', color: '#1d1412' }, expr: 'happy' },
    pinky: { size: 0.4, body: { color: '#2fa39a', pattern: polka('#2f9c94', '#fff1d8') }, hair: { style: 'long', color: '#3a2018' }, expr: 'happy' },
    chintu: { size: 0.36, body: { color: '#f0b83a', pattern: 'belt', accent: '#c4262e', accent2: '#fff1d8' }, hair: { style: 'cap', color: '#2a1a16' }, expr: 'happy' },
  },
  sets: { ghar },

  shots: pickShots([
    // ---- A. THE PARTY IS OVER, THE CLIPS ARE NOT
    cut({ id: 'khatam', set: 'ghar', start: 0,
      camera: [fr(0, FACE, 2.7, 0.44, -14, { pitch: 0, push: 0.1, arc: 4 }), fr(T.khatam, FACE, 1.75, 0.46, -6, { pitch: 4, frames: 14, push: 0.05 })],
      update: cam({ hits: [T.khatam], hitAmp: 0.04 }, drop, hat),
      actors: { rohan: { at: R0, face: 0, track: [{ t: 0, pose: 'cheer', expr: 'excited', tint: WARM }, { t: 0.27, pose: ['armsUp', { headTilt: 8 }] }, { t: T.khatam, pose: ['shock', { lean: 0 }], expr: 'surprised' }, { t: T.khatam + 0.07, tint: DIM }, { t: 0.95, pose: ['stand', { headNod: 12, lean: 8 }], expr: 'sad' }, { t: 1.3, pose: ['stand', { headNod: 14, lean: 12, armL: [6, 14, 4, 22], armR: [6, 14, 4, 22] }] }] } },
    }),
    cut({ id: 'burst', set: 'ghar', start: 1.6,
      camera: [fr(1.6, [PH0[0] + 0.24, 1.5, PH0[2]], 1.5, 0.36, 8, { pitch: 8, push: 0.02, arc: -3 }), fr(2.15, [PH0[0] + 0.25, 1.5, PH0[2]], 1.7, 0.42, 4, { pitch: 14, frames: 16, push: -0.05 })],
      update: cam({ punch: [[T.phone, 0.06, 0.16]] }, drop, hat, inHand),
      actors: { rohan: { at: R0, face: 0, track: [{ t: 1.5, pose: ['holdOut', { headNod: 14 }], expr: 'bored', tint: '#d8cfee' }, { t: 1.95, pose: ['holdOut', { headNod: 0, lean: -6, armL: [60, 10, 120, 14] }], expr: 'surprised', tint: '#f0e6f2' }] } },
    }),
    cut({ id: 'dosau', set: 'ghar', start: 3.0,
      camera: [fr(3.0, [FACE[0] + 0.05, 1.56, FACE[2]], 2.55, 0.52, 8, { pitch: 2, push: 0.07, arc: -5 })],
      update: cam({ punch: [[T.sau, 0.08, 0.18]], hits: [T.doo], hitAmp: 0.03 }, drop, hat, inHand),
      actors: { rohan: { at: R0, face: 0, track: [{ t: 2.9, pose: ['holdOut', { lean: -6, armL: [62, 10, 122, 12], headTurn: -14 }], expr: 'worried', tint: '#f0e6f2' }, { t: 3.45, pose: ['holdOut', { lean: -4, armL: [62, 10, 122, 12], headTurn: 14 }] }, { t: 3.95, pose: ['holdOut', { armL: [38, 6, 118, 22], headTilt: 8 }], expr: 'sad' }] } },
    }),
    cut({ id: 'clipTree', set: 'ghar', start: 4.5,
      camera: [fr(4.5, [-0.28, 1.75, -0.95], 3.15, 0.44, 6, { pitch: -4, push: 0.08, arc: -4 })],
      update: cam({ shake: 0.012, hits: [5.25], hitAmp: 0.02 }, clean),
      actors: {
        chintu: { at: [-0.42, 1.045, -1.05], face: -20, track: [{ t: 4.4, pose: ['mirror', ['pointUp', { tilt: 6 }]], expr: 'excited' }, { t: 5.25, pose: 'cheer' }] },
        rohan: { at: [0.28, 0, -0.75], face: -14, track: [{ t: 4.4, pose: { armL: [6, 6, 4, 6], armR: [6, 6, 4, 6], tilt: 8 }, expr: 'worried' }, { t: 4.7, pose: { armL: [6, 6, 4, 6], armR: [6, 6, 4, 6], tilt: -8 } }, { t: 5.0, pose: { armL: [6, 6, 4, 6], armR: [6, 6, 4, 6], tilt: 9, headTilt: 8 } }, { t: 5.3, pose: { armL: [6, 6, 4, 6], armR: [6, 6, 4, 6], tilt: -6 }, expr: LOL }] },
      },
    }),
    cut({ id: 'clipCake', set: 'ghar', start: 5.72,
      camera: [fr(5.72, [0.86, 1.36, -0.95], 2.5, 0.38, -6, { pitch: 10, push: 0.1, arc: 5 })],
      update: cam({ shake: 0.012, punch: [[T.kaat, 0.08, 0.16]] }, clean, knife),
      actors: {
        dadi: { at: [0.88, 0, -0.98], face: 0, track: [{ t: 5.6, pose: { armR: [2, 48, -8, 84], headNod: 8 }, expr: 'happy' }, { t: T.kaat, pose: { armR: [10, 55, 14, 62], lean: 12, headNod: 8 }, expr: 'excited' }, { t: 6.5, pose: ['shrug'], expr: LOL }] },
        mummy: { at: [1.27, 0, -1.04], face: -14, track: [{ t: 5.6, pose: 'hips', expr: 'happy' }, { t: 6.1, pose: ['shock', { lean: -4 }], expr: 'surprised' }, { t: 6.5, pose: 'hips', expr: LOL }] },
        chintu: { at: [0.4, 0, -0.96], face: 14, track: [{ t: 5.6, pose: ['beg', { lean: 4 }], expr: 'excited' }, ...P.loop({ t0: 6.0, t1: 7, every: 5, poses: ['cheer', 'armsUp'], expr: 'excited' })] },
      },
    }),
    cut({ id: 'clipDance', set: 'ghar', start: 6.95,
      camera: [fr(6.95, [0, 1.2, 0.55], 2.75, 0.43, -10, { pitch: 1, push: 0.05, arc: 7 }), fr(T.bekaar + 0.1, [0, 1.45, 0.55], 2.35, 0.42, 8, { pitch: 3, frames: 10, push: 0.05, arc: -6 })],
      update: cam({ shake: 0.02, dutch: (t) => Math.sin(t * 5.2) * 3 }, clean),
      actors: {
        bunty: { at: [0, 0, 0.45], face: 0, track: P.loop({ t0: 6.85, t1: 8.8, every: 6, poses: [SNK_A, SNK_B], exprs: ['smug', LOL] }) },
        chintu: { at: [-0.5, 0, 0.75], face: 24, track: P.loop({ t0: 6.85, t1: 8.8, every: 5, poses: [BEEN_A, BEEN_B], expr: 'excited' }) },
        pinky: { at: [0.5, 0, 0.7], face: -20, track: P.loop({ t0: 6.85, t1: 8.8, every: 6, poses: [TW_A, TW_B], expr: LOL }) },
      },
    }),
    cut({ id: 'zeroPost', set: 'ghar', start: 8.75,
      camera: [fr(8.75, [-0.05, 1.56, 0.45], 2.4, 0.555, 5, { pitch: 1, push: 0.06, arc: -3 })],
      update: cam({ hits: [T.ek], hitAmp: 0.04, punch: [[T.nahi, 0.07, 0.18]] }, clean),
      actors: { rohan: { at: [0.02, 0, 0.55], face: 0, track: [{ t: 8.6, pose: ['shrug', { headTilt: 10 }], expr: 'worried', tint: DIM }, { t: 9.3, pose: ['shrug', { headTilt: -10 }] }, { t: T.ek, pose: ['facepalm', { lean: 4 }], expr: 'sad' }] } },
    }),
    // ---- B. EDITING = SLEEP
    cut({ id: 'tower', set: 'ghar', start: 10.55,
      camera: [fr(10.55, [0.66, 1.17, -1.0], 2.75, 0.4, -4, { pitch: 5, push: 0.06, arc: 4 })],
      update: cam({ hits: [11.0, 11.3, 11.6], hitAmp: 0.025 }, clean, inHandUp),
      actors: { rohan: { at: [1.12, 0, SEAT[2]], face: -8, track: [{ t: 10.4, pose: SITPH, expr: 'worried', tint: DIM }, { t: 10.96, pose: ['sit', { armR: [22, 48, 6, 96], armL: [62, 20, 122, 12], lean: -8 }], expr: 'surprised' }, { t: 11.4, pose: ['sit', { armR: [22, 48, 6, 96], armL: [40, 20, 130, 12], headNod: -10, lean: -8 }], expr: 'worried' }] } },
    }),
    cut({ id: 'neend', set: 'ghar', start: 12.08,
      camera: [fr(12.08, [1.12, 1.17, SEAT[2]], 1.3, 0.44, -16, { pitch: 5, push: 0.06, arc: 5 }), fr(13.3, [0.92, 1.12, SEAT[2]], 1.8, 0.46, -8, { pitch: 8, frames: 20, push: 0.03 })],
      update: cam({ hits: [T.jaati], hitAmp: 0.02 }, clean, inHandUp),
      actors: { rohan: { at: [1.12, 0, SEAT[2]], face: -8, track: [{ t: 12, pose: SITPH, expr: 'neutral', tint: DIM }, { t: 12.45, expr: 'bored', pose: ['sit', { armR: [22, 48, 6, 96], armL: [22, 30, -30, 70], headNod: 12 }] }, { t: 12.85, expr: 'closed', pose: ['sit', { armR: [22, 48, 6, 90], armL: [12, 20, 4, 40], headNod: 14, lean: 6 }] }, { t: 13.05, expr: 'bored', pose: ['sit', { armR: [22, 48, 6, 90], headNod: 2 }] }, { t: T.neend, expr: 'closed', pose: ['sit', { armR: [14, 34, 4, 70], tilt: 10, headTilt: 14, headNod: 8 }] }, { t: T.jaati, pose: ['sit', { armR: [10, 24, 4, 46], armL: [6, 14, 4, 26], tilt: 22, headTilt: 14, headNod: 6 }] }] } },
    }),
    cut({ id: 'aajRaat', set: 'ghar', start: 14.4,
      camera: [fr(14.4, [1.0, 1.17, SEAT[2]], 1.75, 0.47, 10, { pitch: 3, push: 0.05, arc: -4 }), fr(15.1, [0.7, 1.5, -0.6], 1.6, 0.44, -4, { pitch: 1, frames: 12, push: 0.06 })],
      update: cam({ hits: [T.aaj, 15.33], hitAmp: 0.03 }, clean),
      actors: { rohan: { at: [1.12, 0, SEAT[2]], face: -8, track: [{ t: 14.3, pose: ['sit', { tilt: 22, headTilt: 14, headNod: 6 }], expr: 'closed', tint: DIM }, { t: T.aaj + 0.07, tint: WARM, expr: 'surprised', pose: ['sit', { armL: [62, 10, 122, 12], armR: [62, 10, 122, 12] }] }, { t: 15.1, pose: 'squash', at: [0.7, 0, -0.62], face: 0 }, { t: 15.2, pose: ['pointUp', { headTilt: 6 }], expr: 'excited' }, { t: 15.6, pose: ['hips', { headTilt: -5 }], expr: 'smug' }] } },
    }),
    // ---- C. FIVE CLIPS, TEN SECONDS EACH
    cut({ id: 'paanch', set: 'ghar', start: 16.08,
      camera: [fr(16.08, [-0.05, 1.56, 0.45], 2.75, 0.57, -8, { pitch: 1, push: 0.05, arc: 4 }), fr(T.paanch, [-0.05, 1.56, 0.45], 2.7, 0.56, 0, { pitch: 1, frames: 14, push: 0.04, arc: 2 })],
      update: cam({ hits: [T.paanch], hitAmp: 0.02 }, clean),
      actors: { rohan: { at: [-0.05, 0, 0.45], face: 0, track: [{ t: 16, pose: ['think', { headTurn: -16, headNod: -10 }], expr: 'suspicious' }, { t: 16.6, pose: ['think', { headTurn: 16, headNod: -10 }] }, { t: T.paanch, pose: ['mirror', ['holdUp', { headNod: -6 }]], expr: 'excited' }, { t: T.chuno, pose: ['hips', { headTilt: 6 }], expr: 'happy' }] } },
    }),
    cut({ id: 'dasSecond', set: 'ghar', start: 18.1,
      camera: [fr(18.1, [FACE[0] + 0.02, 1.56, FACE[2]], 2.1, 0.49, 10, { u: 0.6, pitch: 3, push: 0.06, arc: -4 })],
      update: cam({ punch: [[T.das, 0.06, 0.16]] }, clean),
      actors: { rohan: { at: R0, face: 14, track: say(18.0, 20.1), talk: [[18.2, 19.95]] } },
    }),
    cut({ id: 'usPal', set: 'ghar', start: 20.02,
      camera: [fr(20.02, [FACE[0], 1.56, FACE[2]], 1.85, 0.49, -6, { u: 0.63, pitch: 3, push: 0.07, arc: 4 })],
      update: cam({ punch: [[T.hua, 0.06, 0.16]] }, clean),
      actors: { rohan: { at: R0, face: 0, track: [{ t: 19.9, pose: ['mirror', ['point', { headTilt: 5 }]], expr: 'excited' }, { t: 20.5, pose: ['shrug', { headTilt: -5 }], expr: 'happy' }, { t: 20.9, pose: ['mirror', ['holdUp', { headTilt: 5 }]], expr: LOL }], talk: [[20.0, 21.3]] } },
    }),
    cut({ id: 'atke', set: 'ghar', start: 21.5,
      camera: [fr(21.5, FACE, 1.15, 0.45, 10, { pitch: 2, push: 0.06, arc: -3 })], update: cam({ dutch: 4 }, clean),
      actors: { rohan: { at: R0, face: 0, track: [{ t: 21.4, pose: ['think', { headTurn: 14, headNod: -8 }], expr: 'skeptical' }] } },
    }),
    cut({ id: 'hanse', set: 'ghar', start: 22.26,
      camera: [fr(22.26, FACE, 1.7, 0.46, -14, { pitch: 1, push: 0.1, arc: 5 })], update: cam({ shake: 0.02 }, clean),
      actors: { rohan: { at: R0, face: 0, track: P.loop({ t0: 22.2, t1: 23, every: 3, poses: [['hips', { lean: -8, headNod: -12 }], ['hips', { lean: 6, headNod: 8 }]], expr: LOL }) } },
    }),
    cut({ id: 'ruk', set: 'ghar', start: 22.94,
      camera: [fr(22.94, FACE, 1.0, 0.45, 5, { pitch: 1, push: 0.02, arc: 1 })], update: cam({}, clean),
      actors: { rohan: { at: R0, face: 0, track: [{ t: 22.9, pose: ['holdUp', { headTilt: 8 }], expr: 'neutral', mouth: 'o' }] } },
    }),
    cut({ id: 'chalega', set: 'ghar', start: 23.64,
      camera: [fr(23.64, FACE, 1.65, 0.46, -10, { pitch: 1, push: 0.08, arc: 4 })], update: cam({ hits: [T.chalega], hitAmp: 0.03, punch: [[T.chalega, 0.08, 0.16]] }, clean),
      actors: { rohan: { at: R0, face: 0, track: [{ t: 23.5, pose: 'hips', expr: 'smug' }, { t: T.chalega, pose: ['cheer', { headTilt: 6 }], expr: LOL }] } },
    }),
    // ---- D. SHIFUCUT
    cut({ id: 'daalo', set: 'ghar', start: 24.4,
      camera: [fr(24.4, APc, 3.3, 0.42, -16, { pitch: 2, push: 0.04, arc: 6 }), fr(25.5, APc, 2.7, 0.41, -4, { pitch: 1, frames: 16, push: 0.04 })],
      update: cam({ punch: [[T.shifu, 0.05, 0.18]] }, clean),
    }),
    cut({ id: 'raw', set: 'ghar', start: 26.1,
      camera: [fr(26.1, APc, 2.55, 0.335, -10, { pitch: 0, push: 0.03, arc: 4 }), fr(T.umm - 0.1, [0, TLYc(), AP[2]], 1.75, 0.47, 6, { pitch: 0, frames: 14, push: 0.03, arc: -3 })],
      update: cam({ punch: [[T.lambe, 0.03, 0.16]] }, clean),
    }),
    cut({ id: 'gayab', set: 'ghar', start: 28.3,
      camera: [fr(28.3, APc, 2.6, 0.335, 6, { pitch: 0, push: 0.03, arc: -3 })],
      update: cam({ hits: [T.gayab], hitAmp: 0.03 }, clean),
    }),
    cut({ id: 'aage', set: 'ghar', start: 29.7,
      camera: [fr(29.7, APc, 2.5, 0.33, -12, { pitch: 0, push: 0.03, arc: 5 }), fr(T.sabse2, [0, TLYc(), AP[2]], 1.85, 0.46, -2, { pitch: 0, frames: 14, push: 0.03, arc: 2 })],
      update: cam({ hits: [T.aage], hitAmp: 0.03 }, clean),
    }),
    cut({ id: 'captions', set: 'ghar', start: 31.4,
      camera: [fr(31.4, [0, AP[1] + 0.35, AP[2]], 1.95, 0.36, 10, { pitch: 0, push: 0.05, arc: -5 })],
      update: cam({ punch: [[T.captions, 0.04, 0.16]] }, clean),
    }),
    cut({ id: 'export', set: 'ghar', start: 32.75,
      camera: [fr(32.75, APc, 2.7, 0.38, -8, { pitch: 0, push: 0.05, arc: 4 })],
      update: cam({}, clean),
    }),
    cut({ id: 'live', set: 'ghar', start: 34.05,
      camera: [fr(34.05, [0.12, 1.7, 0.2], 3.15, 0.47, 6, { pitch: 1, push: 0.07, arc: -4 })],
      update: cam({ hits: [T.live], hitAmp: 0.03, punch: [[T.live, 0.07, 0.18]] }, clean),
      actors: { rohan: { at: [0.5, 0, 0.4], face: -12, track: [{ t: 34, pose: ['hips', { headTurn: -14 }], expr: 'happy' }, { t: T.reel, pose: ['point', { headTilt: 6 }], expr: 'excited' }, { t: T.live, pose: 'cheer', expr: LOL }] } },
    }),
    // ---- E. FAMILY + CTA
    cut({ id: 'yaadein', set: 'ghar', start: 35.5,
      camera: [fr(35.5, [SEAT[0], 1.17, SEAT[2]], 3.0, 0.47, 10, { pitch: 4, push: 0.06, arc: -4 })],
      update: cam({}, clean, inHandUp),
      actors: { ...family(35.4, SITPH), chintu: { at: [SEAT[0] - 0.92, 0, -0.85], face: 34, track: P.loop({ t0: 35.4, t1: 38.4, every: 5, poses: ['cheer', ['hips', { headNod: -8 }]], expr: LOL }) } },
    }),
    cut({ id: 'yaadein2', set: 'ghar', start: 36.95,
      camera: [fr(36.95, [SEAT[0], 1.17, SEAT[2]], 2.6, 0.48, -5, { pitch: 3, push: 0.07, arc: 5 })],
      update: cam({ punch: [[T.nahi2, 0.05, 0.18]] }, clean, inHandUp),
      actors: family(36.8, ['sit', { armR: [22, 48, 6, 96], armL: [22, 30, -30, 70], headNod: -8 }]),
    }),
    cut({ id: 'save', set: 'ghar', start: 38.2,
      camera: [fr(38.2, [FACE[0], 1.56, FACE[2]], 1.6, 0.47, 6, { u: 0.44, pitch: 2, push: 0.07, arc: -4 })],
      update: cam({ hits: [T.save], hitAmp: 0.02, punch: [[T.save, 0.06, 0.16]] }, clean),
      actors: { rohan: { at: R0, face: 0, track: [{ t: 38.1, pose: 'wave1', expr: 'happy' }, { t: T.save - 0.05, pose: ['mirror', ['pointUp', { headTilt: 6 }]], expr: 'excited' }], talk: [[38.3, 39.4]] } },
    }),
    cut({ id: 'end', set: 'ghar', start: 39.55,
      camera: [fr(39.55, [SEAT[0], 1.17, SEAT[2]], 3.35, 0.6, -6, { pitch: 3, push: 0.05, arc: 4 })],
      update: cam({ hits: [T.key], hitAmp: 0.03, punch: [[T.key, 0.06, 0.18]] }, clean),
      actors: { ...family(39.4, ['sit', { armL: [118, 0, 150, 0], armR: [118, 0, 150, 0] }]), chintu: { at: [SEAT[0] - 0.95, 0, -0.85], face: 20, track: P.loop({ t0: 39.4, t1: 41.6, every: 6, poses: ['cheer', 'armsUp'], expr: LOL }) } },
    }),
  ]),

  fx: [
    fx.flash({ t: T.gayab, frames: 3, strength: 0.14, bloom: 0.2, color: '#ffe0c8' }),
    fx.flash({ t: T.live, frames: 3, strength: 0.14, bloom: 0.2, color: '#ffe8c0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3', tail: 0.35,
    music: { file: 'audio/music.mp3', underDb: 21, sections: [{ t: 12.6, gainDb: -6 }, { t: T.aaj, gainDb: 0 }, { t: T.key - 0.1, gainDb: 2 }] },
    sfx: [
      { t: 0.02, file: 'audio/sparkle.wav', peakDb: -18 }, { t: T.khatam, file: 'audio/click.wav', peakDb: -12 }, { t: T.khatam + 0.05, file: 'audio/fail.wav', peakDb: -22 },
      { t: 1.72, file: 'audio/poof.wav', peakDb: -18 }, { t: 2.0, file: 'audio/swoosh.wav', peakDb: -20 }, { t: T.doo, file: 'audio/hit.wav', peakDb: -17 },
      { t: 4.5, file: 'audio/shutter.wav', peakDb: -17 }, { t: 5.25, file: 'audio/sparkle.wav', peakDb: -20 }, { t: 5.72, file: 'audio/shutter.wav', peakDb: -17 }, { t: T.kaat, file: 'audio/punch.wav', peakDb: -21 },
      { t: 6.95, file: 'audio/shutter.wav', peakDb: -17 }, { t: 8.75, file: 'audio/swoosh.wav', peakDb: -21 }, { t: T.ek, file: 'audio/thud.wav', peakDb: -15 },
      { t: 11.0, file: 'audio/thud.wav', peakDb: -17 }, { t: 11.3, file: 'audio/thud.wav', peakDb: -18 }, { t: 11.6, file: 'audio/thud.wav', peakDb: -17 },
      { t: T.jaati, file: 'audio/bubble.wav', peakDb: -20 }, { t: T.aaj, file: 'audio/click.wav', peakDb: -13 }, { t: T.aaj + 0.05, file: 'audio/ding.wav', peakDb: -20 }, { t: 15.1, file: 'audio/whoosh.wav', peakDb: -21 },
      { t: 16.1, file: 'audio/swoosh.wav', peakDb: -21 }, ...[0, 1, 2, 3, 4].map((k) => ({ t: T.paanch + k * 0.13, file: 'audio/pop.wav', peakDb: -18 })),
      { t: 18.1, file: 'audio/swoosh.wav', peakDb: -23 }, { t: T.das, file: 'audio/bell.wav', peakDb: -21 }, { t: 19.52, file: 'audio/pop.wav', peakDb: -23 }, { t: 20.28, file: 'audio/pop.wav', peakDb: -23 }, { t: 20.88, file: 'audio/pop.wav', peakDb: -23 },
      { t: T.atke, file: 'audio/bubble.wav', peakDb: -19 }, { t: T.hanse, file: 'audio/pop.wav', peakDb: -19 }, { t: T.ruk, file: 'audio/click.wav', peakDb: -16 }, { t: T.chalega, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.ab + 0.2, file: 'audio/swoosh.wav', peakDb: -19 }, { t: 25.5, file: 'audio/poof.wav', peakDb: -18 }, { t: T.lambe, file: 'audio/click.wav', peakDb: -21 }, { t: 26.8, file: 'audio/click.wav', peakDb: -21 }, { t: T.umm, file: 'audio/click.wav', peakDb: -21 },
      { t: T.gayab, file: 'audio/snip.wav', peakDb: -12 }, { t: T.gayab + 0.12, file: 'audio/poof.wav', peakDb: -20 }, { t: T.sabse2, file: 'audio/swoosh.wav', peakDb: -18 }, { t: T.aage, file: 'audio/hit.wav', peakDb: -15 },
      { t: T.captions, file: 'audio/pop.wav', peakDb: -20 }, { t: T.captions + 0.33, file: 'audio/pop.wav', peakDb: -21 }, { t: T.khud, file: 'audio/pop.wav', peakDb: -20 }, { t: 33.7, file: 'audio/ding.wav', peakDb: -17 },
      { t: 34.05, file: 'audio/whoosh.wav', peakDb: -21 }, { t: T.live, file: 'audio/sparkle.wav', peakDb: -15 }, { t: 35.5, file: 'audio/swoosh.wav', peakDb: -21 }, { t: 36.0, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: T.video, file: 'audio/pop.wav', peakDb: -18 }, { t: T.comment, file: 'audio/pop.wav', peakDb: -18 }, { t: T.key, file: 'audio/hit.wav', peakDb: -13 }, { t: T.key + 0.08, file: 'audio/bell.wav', peakDb: -18 },
    ],
  },
});
function TLYc() { return AP[1] - 2.08 * 0.2; }
