// #14 "Pehle 3 second barbaad" (Galti mat karna). Voiceover: ElevenLabs Rudra, 45.9 s.
//   node engine/render.mjs videos/pehle-teen-second
import { defineVideo, Set3D, world, fx, orbit, walk, THREE } from 'acs';

// ---------------------------------------------------------------- word times (from words.json)
const T = {
  galti: 2.39,        // "galti"
  hiGuys: 4.8,       // "Hi guys"
  kaise: 5.69,        // "kaise ho sab"
  aaj: 6.33,          // "aaj main aapko..."
  bas: 8.51,          // "Bas."
  gaye: 8.95,         // "Teen second gaye."
  viewer: 10.48,       // "Aur viewer bhi gaya."
  pehle: 11.87,       // "Pehle teen second mein log decide..."
  decide: 13.31,       // "decide"
  rukna: 14.47,       // "rukna hai"
  nahi: 15.72,         // "ya nahi"
  intro: 16.1,       // "Aur hum wahan intro bhar dete hain."
  bhar: 17.33,         // "bhar"
  rule: 18.6,         // "Toh rule badlo."
  apni: 19.59,        // "Apni sabse dumdaar line pehle bolo."
  dumdaar: 20.69,     // "dumdaar"
  pehleBolo: 21.74,    // "pehle bolo"
  introBaad: 22.65,   // "Intro baad mein,"
  bilkul: 24.12,      // "ya bilkul nahi."
  agar: 25.07,        // "Aur agar record karte waqt bhool gaye,"
  bhool: 26.28,        // "bhool gaye"
  koi: 27.08,         // "koi baat nahi."
  shifu: 28.6,       // "ShifuCut pe raw video daalo."
  daalo: 29.41,        // "daalo"
  lamba: 30.03,       // "Lamba boring intro kat jaata hai,"
  kat: 31.51,          // "kat jaata"
  umm: 32.62,         // "umm gayab."
  gayab: 32.93,        // "gayab"
  captions: 33.43,    // "Captions shuru se hi lag jaate hain."
  shuru: 34.65,       // "shuru se hi"
  aurAb: 36.17,       // "Aur ab jo pehle teen second hain..."
  rokte: 38.99,        // "woh viewer ko rokte hain,"
  bhagate: 39.62,     // "bhagate nahi."
  save: 41.96,        // "Yeh video save kar lo..."
  hook: 44.99,         // "HOOK"
  end: 45.6,
};

// ---------------------------------------------------------------- pure helpers (functions of t)
const F = 30;
const popS = (t, t0) => { if (t < t0) return 0; const u = (t - t0) * F; return u < 1 ? 0.55 : u < 2 ? 1.18 : u < 3 ? 0.96 : 1; };
const outS = (t, t1) => { if (t < t1) return 1; const u = (t - t1) * F; return u < 1 ? 1.2 : u < 2 ? 0.45 : 0; };
const bob = (t, a = 0.03, f = 0.6, ph = 0) => Math.sin((t * f + ph) * Math.PI * 2) * a;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const setS = (o, s) => { o.scale.setScalar(Math.max(1e-4, s)); o.visible = s > 0.001; };

// ---------------------------------------------------------------- canvas drawing helpers (page only)
const FONT = 'Arial, Helvetica, sans-serif';
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function txt(g, s, x, y, size, color, { weight = 900, align = 'center', stroke, sw = 0 } = {}) {
  g.font = `${weight} ${size}px ${FONT}`; g.textAlign = align; g.textBaseline = 'middle';
  if (stroke) { g.lineJoin = 'round'; g.strokeStyle = stroke; g.lineWidth = sw; g.strokeText(s, x, y); }
  g.fillStyle = color; g.fillText(s, x, y);
}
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
function stampX(size, at, rotY = 0) {
  return sign(size, size, (g, w, h) => {
    g.lineCap = 'round'; g.strokeStyle = '#2c1821'; g.lineWidth = w * 0.2;
    g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke();
    g.strokeStyle = '#ff3b3b'; g.lineWidth = w * 0.13; g.stroke();
  }, { px: 200, at, rot: [0, rotY, 0], order: 4 });
}
function pill(w, h, label, { at = [0, 0, 0], rotY = 0, bg = '#2c1821', fg = '#ffffff', order = 3 } = {}) {
  return sign(w, h, (g, W, H) => {
    rr(g, 4, 4, W - 8, H - 8, H / 2 - 4); g.fillStyle = '#ffffff'; g.fill();
    rr(g, 12, 12, W - 24, H - 24, H / 2 - 12); g.fillStyle = bg; g.fill();
    g.font = `900 ${H * 0.5}px ${FONT}`; const fs = Math.min(H * 0.5, H * 0.5 * (W * 0.82) / g.measureText(label).width);
    txt(g, label, W / 2, H / 2, fs, fg);
  }, { px: 260, at, rot: [0, rotY, 0], order });
}
// stopwatch: one face per state, shown by time. states: '3','2','1','0','ok'
function stopwatch(size, at) {
  const g = group(at);
  const face = (label, ring, fill, fg) => {
    const q = sign(size, size * 1.18, (c, w, h) => {
      const cx = w / 2, cy = h * 0.57, r = w * 0.43;
      c.fillStyle = '#2c1821'; rr(c, cx - w * 0.09, h * 0.02, w * 0.18, h * 0.11, 8); c.fill();
      c.beginPath(); c.arc(cx, cy, r + 10, 0, 7); c.fill();
      c.fillStyle = ring; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.fill();
      c.fillStyle = fill; c.beginPath(); c.arc(cx, cy, r * 0.8, 0, 7); c.fill();
      if (label === 'ok') { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = '#ffffff'; c.lineWidth = w * 0.09; c.beginPath(); c.moveTo(cx - r * 0.42, cy); c.lineTo(cx - r * 0.1, cy + r * 0.32); c.lineTo(cx + r * 0.45, cy - r * 0.35); c.stroke(); }
      else { txt(c, label, cx, cy - r * 0.08, r * 1.0, fg); txt(c, 'SEC', cx, cy + r * 0.52, r * 0.24, fg); }
    }, { px: 240, order: 3 });
    g.add(q); return q;
  };
  const faces = {
    3: face('3', '#ffd84a', '#ffffff', '#2c1821'),
    2: face('2', '#ffb03a', '#ffffff', '#2c1821'),
    1: face('1', '#ff7a3a', '#ffffff', '#e94b3a'),
    0: face('0', '#ff3b4a', '#2c1821', '#ff5b6a'),
    ok: face('ok', '#2fd16f', '#1f9a4f', '#ffffff'),
  };
  const show = (k) => { for (const n in faces) faces[n].visible = String(n) === String(k); };
  return { g, show };
}
// countdown state for a 3-second window starting at t0
const countState = (t, t0) => (t < t0 + 1 ? 3 : t < t0 + 2 ? 2 : t < t0 + 3 ? 1 : 0);

// a reel screen: talking person
function reelDraw(variant, { mouth = false, wave = false, top = null, caption = null } = {}) {
  return (g, w, h) => {
    const bgs = [['#3b2a8a', '#f08a3c'], ['#1f6f78', '#9fe0c8'], ['#7a2a5a', '#ffb36b']][variant];
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, bgs[0]); gr.addColorStop(1, bgs[1]);
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.lineWidth = 8; g.strokeStyle = '#2c1821';
    g.fillStyle = ['#f08a3c', '#e94b6a', '#3fa8a0'][variant]; rr(g, w * 0.3, h * 0.47, w * 0.4, h * 0.36, 60); g.fill(); g.stroke();
    if (wave) { g.fillStyle = '#fbfaf5'; g.beginPath(); g.ellipse(w * 0.78, h * 0.4, w * 0.06, h * 0.035, 0.4, 0, 7); g.fill(); g.stroke(); g.lineWidth = 14; g.beginPath(); g.moveTo(w * 0.68, h * 0.52); g.lineTo(w * 0.76, h * 0.43); g.stroke(); g.lineWidth = 8; }
    g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.36, w * 0.16, 0, 7); g.fill(); g.stroke();
    g.fillStyle = '#2c1821'; g.beginPath(); g.arc(w * 0.44, h * 0.35, w * 0.018, 0, 7); g.arc(w * 0.56, h * 0.35, w * 0.018, 0, 7); g.fill();
    if (mouth) { g.beginPath(); g.ellipse(w / 2, h * 0.405, w * 0.04, h * 0.018, 0, 0, 7); g.fill(); }
    else { g.lineWidth = 6; g.beginPath(); g.moveTo(w * 0.46, h * 0.405); g.lineTo(w * 0.54, h * 0.405); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(w * 0.88, h * (0.55 + i * 0.09), w * 0.035, 0, 7); g.fill(); }
    if (top) { rr(g, w * 0.08, h * 0.1, w * 0.84, h * 0.08, 22); g.fillStyle = 'rgba(20,12,40,0.75)'; g.fill(); txt(g, top, w / 2, h * 0.14, h * 0.034, '#ffffff', { weight: 700 }); }
    if (caption) { rr(g, w * 0.08, h * 0.12, w * 0.84, h * 0.09, 22); g.fillStyle = '#2c1821'; g.fill(); txt(g, caption, w / 2, h * 0.165, h * 0.04, '#ffd84a'); }
  };
}
function phoneBody(PH, edgeColor = '#8b6cff') {
  PH.add(world.box({ size: [2.15, 4.25, 0.2], color: '#1a1726' }));
  const edge = world.glow({ color: edgeColor, intensity: 1.5 });
  [[0, 2.13, 2.2, 0.04], [0, -2.13, 2.2, 0.04], [1.08, 0, 0.04, 4.3], [-1.08, 0, 0.04, 4.3]].forEach(([x, y, w, h]) => PH.add(world.box({ size: [w, h, 0.22], at: [x, y, 0], material: edge, shadow: false })));
  return edge;
}

// ---------------------------------------------------------------- app space: giant phone
function appSpace() {
  const set = new Set3D({
    background: '#140c2e', fog: { color: '#1e1446', density: 0.03 },
    grade: { vignette: 0.32, vignetteColor: '#07031a', saturation: 1.08 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const fl = world.quad({ size: [60, 40], at: [3, 0, 0], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: (() => { const t = world.tileTexture({ base: '#2a1d66', grout: '#6a55e6', n: 4, line: 4 }); t.repeat.set(30, 20); return t; })() }) });
  fl.receiveShadow = true; set.add(fl);
  set.add(world.sun({ from: [-4, 8, 6], to: [2, 0, 0], color: '#e8e0ff', intensity: 0.35, area: 14 }));
  set.add(world.ambient({ sky: '#d8d0ff', ground: '#3a2a8a', intensity: 0.6 }));

  const PH = group([0, 2.25, -1.6]);
  phoneBody(PH);
  const SW = 1.92, SH = 3.95, Z = 0.105;
  const header = (g, w, h) => { g.fillStyle = '#0f0b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c5cff'; g.fillRect(0, 0, w, h * 0.1); txt(g, 'ShifuCut', w / 2, h * 0.055, h * 0.05, '#ffffff'); };
  const scr = (d, z = Z) => { const q = sign(SW, SH, d, { px: 200, at: [0, 0, z] }); PH.add(q); return q; };
  // timeline screen: preview on top, strip in the middle (blocks are separate quads)
  const timelineDraw = (g, w, h) => {
    header(g, w, h);
    rr(g, w * 0.1, h * 0.14, w * 0.8, h * 0.3, 24); g.fillStyle = '#2b2160'; g.fill();
    txt(g, 'EDIT', w / 2, h * 0.29, h * 0.05, '#cbbcff');
    rr(g, w * 0.05, h * 0.47, w * 0.9, h * 0.1, 16); g.fillStyle = '#231a4e'; g.fill();
    for (let i = 0; i <= 10; i++) { g.fillStyle = '#6a55e6'; g.fillRect(w * (0.07 + i * 0.086), h * 0.585, 3, h * 0.015); }
    txt(g, '0s', w * 0.07, h * 0.62, h * 0.022, '#cbbcff'); txt(g, '3s', w * 0.33, h * 0.62, h * 0.022, '#ff9aa8');
  };
  const S = {
    hi: scr(reelDraw(0, { wave: true, top: 'Hi guys, kaise ho sab...' })),
    hiM: scr(reelDraw(0, { wave: true, mouth: true, top: 'Hi guys, kaise ho sab...' }), Z + 0.001),
    reel: scr(reelDraw(1)), reelM: scr(reelDraw(1, { mouth: true }), Z + 0.001),
    timeline: scr(timelineDraw),
    shifu: scr((g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'RAW VIDEO', w / 2, h * 0.4, h * 0.055, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#cbbcff'); }),
    shifuIn: scr((g, w, h) => { header(g, w, h); rr(g, w * 0.1, h * 0.22, w * 0.8, h * 0.12, 20); g.fillStyle = '#2b2160'; g.fill(); txt(g, 'RAW VIDEO  ✓', w / 2, h * 0.28, h * 0.045, '#7ee0a0'); txt(g, 'INTRO DHOONDH RAHE...', w / 2, h * 0.5, h * 0.036, '#ffffff'); }),
    cap: scr(reelDraw(2, { caption: 'Sabse dumdaar line!' })), capM: scr(reelDraw(2, { mouth: true, caption: 'Sabse dumdaar line!' }), Z + 0.001),
  };
  const postX = stampX(1.1, [0, 0.6, 0.2]); PH.add(postX);
  // timeline blocks: INTRO fills the first 3 seconds, then the real content
  const blockY = -0.0, bw = 0.36, IX = (i) => -0.74 + i * 0.37, CX0 = 0.55, CX1 = -0.57;
  const intro = [0, 1, 2].map((i) => { const q = sign(bw, 0.34, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 14); g.fillStyle = '#ff5b6a'; g.fill(); txt(g, i === 1 ? 'INTRO' : 'intro', w / 2, h / 2, h * 0.36, '#ffffff'); }, { px: 260, at: [IX(i), blockY, 0.13], order: 3 }); PH.add(q); return q; });
  const content = sign(0.72, 0.34, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 14); g.fillStyle = '#2fd16f'; g.fill(); txt(g, 'DUMDAAR LINE', w / 2, h / 2, h * 0.22, '#12331f'); }, { px: 260, at: [CX0, blockY, 0.13], order: 3 }); PH.add(content);
  const ummB = ['umm', 'aah'].map((s, i) => { const q = pill(0.55, 0.26, s, { at: [0.45 + i * 0.1, 1.2 + i * 0.36, 0.14], bg: '#ffffff', fg: '#2c1821' }); PH.add(q); return q; });
  const scissors = sign(0.55, 0.55, (g, w, h) => { txt(g, '✂', w / 2, h / 2, h * 0.9, '#ffd84a', { stroke: '#2c1821', sw: 10 }); }, { px: 200, at: [-0.15, 0.4, 0.16], order: 4 }); PH.add(scissors);
  const capPills = [pill(0.8, 0.28, '0:00 se', { at: [-0.5, 0.85, 0.14], bg: '#7c5cff' }), pill(0.95, 0.28, 'captions ON', { at: [0.45, 0.2, 0.14], bg: '#ff3fa4' })];
  capPills.forEach((p) => PH.add(p));
  set.add(PH);
  // big stopwatch to the left of the phone
  const sw = stopwatch(0.95, [-0.95, 4.05, -0.9]); set.add(sw.g);
  // side stage (x = 7): a viewer deciding
  const dRuk = pill(1.15, 0.36, 'RUKNA?', { at: [6.35, 2.55, 0.1], bg: '#2fd16f', fg: '#12331f' }); set.add(dRuk);
  const dScroll = pill(1.15, 0.36, 'SCROLL?', { at: [7.75, 2.55, 0.1], bg: '#ff5b6a' }); set.add(dScroll);
  const sw2 = stopwatch(0.8, [7.05, 3.25, -0.2]); set.add(sw2.g);
  set.add(world.box({ size: [1.4, 0.42, 0.6], at: [7.05, 0.21, -0.6], color: '#3a6fb5' }));
  // raw video card
  const raw = sign(0.9, 1.2, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 24); g.fillStyle = '#2c1821'; g.fill(); rr(g, 18, 18, w - 36, h - 36, 16); g.fillStyle = '#f08a3c'; g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.4, h * 0.38); g.lineTo(w * 0.66, h * 0.5); g.lineTo(w * 0.4, h * 0.62); g.fill(); txt(g, 'RAW', w / 2, h * 0.8, h * 0.1, '#ffffff'); }, { px: 260, order: 3 });
  set.add(raw);
  const finger = group([7.6, 1.6, 0.35]);
  finger.add(ball(0.13, [0, 0, 0], world.toon({ color: '#fbfaf5' })));
  set.add(finger);
  set.add(fx.burst({ at: [-0.35, 2.25, -1.3], t0: T.kat, count: 46, speed: 2.4, gravity: 4, life: 0.8, color: '#ffb3c0', dir: [0, 0.4, 1], cone: 1.2, mote: 0.05 }));
  set.add(fx.burst({ at: [0.5, 3.6, -1.3], t0: T.gayab, count: 36, speed: 2.0, gravity: 1.5, life: 0.8, color: '#ffffff', dir: [0, 0.3, 1], cone: 1.4, mote: 0.05 }));
  set.add(fx.burst({ at: [0, 3.8, -1.3], t0: T.captions, count: 50, speed: 2.6, gravity: 1.5, life: 1.0, color: '#ffb3e0', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));
  const toks = [[-2.2, 1.0, 1.4, '#7c5cff'], [2.1, 3.4, 1.2, '#f08a3c'], [-1.4, 0.5, 2.2, '#3fa8a0'], [1.7, 0.6, 2.4, '#e94b6a'], [5.4, 3.2, 1.6, '#ffd84a'], [8.8, 2.9, 1.4, '#7c5cff']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [3, 2.2, -0.5], size: [14, 4, 4], count: 110, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    const talk = Math.floor(t * 10) % 3 !== 0;
    const show = (k) => { for (const n in S) S[n].visible = n === k; };
    if (t < 11) show(talk ? 'hiM' : 'hi');
    else if (t < 16.05) show(talk ? 'reelM' : 'reel');
    else if (t < 18.25) show('timeline');
    else if (t < T.daalo + 0.4) show('shifu');
    else if (t < T.lamba - 0.15) show('shifuIn');
    else if (t < T.captions - 0.1) show('timeline');
    else show(talk && t < 36 ? 'capM' : 'cap');
    setS(postX, popS(t, T.galti) * (t < 4.5 ? 1 : 0));
    // stopwatch beside the phone: counting while the reel says hi (0-4.3), then 3s shown on the timeline, 0s on captions
    if (t < 4.5) sw.show(countState(t, 0.6));
    else if (t < T.captions - 0.1) sw.show(3);
    else sw.show('ok');
    setS(sw.g, (t < 4.5 || (t > T.intro - 0.3 && t < 19)) ? 1 : t > T.captions ? popS(t, T.shuru) : 0);
    sw.g.rotation.z = bob(t, 0.06, 1.2);
    // timeline: intro blocks stack in on "bhar", get cut on "kat"
    const firstTimeline = t < 19;
    const onTimeline = t < 19 || (t > T.lamba - 0.15 && t < T.captions - 0.1);
    intro.forEach((q, i) => {
      const x = IX(i);
      if (firstTimeline) { setS(q, popS(t, T.bhar - 0.35 + i * 0.22)); q.position.set(x, blockY, 0.13); q.rotation.z = 0; }
      else if (t < T.kat) { setS(q, 1); q.position.set(x, blockY, 0.13); q.rotation.z = 0; }
      else { const d = t - T.kat; q.visible = d < 1.2 && onTimeline; q.scale.setScalar(1); q.position.set(x - d * 0.3, blockY - d * d * 4, 0.16 + d * 0.3); q.rotation.z = d * (i - 1) * 2.5; }
    });
    // content block slides left to 0s after the cut
    const slide = clamp01((t - T.kat - 0.45) / 0.35);
    setS(content, !onTimeline ? 0 : firstTimeline ? popS(t, T.bhar + 0.5) : 1);
    content.position.x = firstTimeline || t < T.kat ? CX0 : CX0 + (CX1 - CX0) * slide;
    intro.forEach((q) => { if (!onTimeline) q.visible = false; });
    setS(scissors, (t > T.lamba && t < T.kat + 0.5) ? popS(t, T.lamba + 0.5) : 0);
    scissors.position.x = -0.15 + (t > T.kat ? 0 : Math.sin(t * 20) * 0.03);
    ummB.forEach((q, i) => { setS(q, t < T.umm ? 0 : popS(t, T.umm + i * 0.12) * outS(t, T.gayab + i * 0.06)); });
    capPills.forEach((p, i) => setS(p, popS(t, T.shuru + i * 0.25)));
    // side stage deciding viewer
    setS(dRuk, popS(t, T.rukna)); setS(dScroll, popS(t, T.nahi));
    dRuk.position.y = 2.55 + bob(t, 0.04, 0.7); dScroll.position.y = 2.55 + bob(t, 0.04, 0.7, 0.5);
    sw2.show(countState(t, T.pehle + 0.4)); sw2.g.rotation.z = bob(t, 0.06, 1.2);
    const fu = clamp01((t - 15.8) / 0.25);
    finger.visible = t > 15.7 && t < 16.1; finger.position.y = 1.6 + fu * 0.7;
    // raw card flies in and lands at daalo+0.4
    const r0 = T.daalo - 0.3, ru = clamp01((t - r0) / 0.7), re = ru * ru;
    raw.visible = t > r0 - 1.0 && t < T.daalo + 0.4;
    const from = [-1.4, 3.6, 0.8];
    raw.position.set(from[0] * (1 - re), from[1] + (2.4 - from[1]) * re + Math.sin(ru * Math.PI) * 0.4, from[2] + (-1.4 - from[2]) * re);
    raw.scale.setScalar(1 - 0.5 * re); raw.rotation.z = (1 - ru) * 0.5 + bob(t, 0.06, 1.1);
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- creator's room (tripod phone, no ring light)
function room() {
  const set = new Set3D({
    background: '#f3d7b8', fog: { color: '#f0d6bc', density: 0.02 },
    grade: { vignette: 0.24, vignetteColor: '#3a2030', saturation: 1.06 },
    bloom: { strength: 0.6, radius: 0.5, threshold: 1.0 }, charTint: '#ffffff',
  });
  set.add(world.room({ w: 6.4, h: 3.6, d: 6.4, wall: { map: world.paintedTexture({ base: '#e8a07a', count: 240, seed: 14 }), tile: 2.4 }, floor: { map: world.plankTexture({ base: '#9a6a48', planks: 4 }), tile: 2.2 }, ceiling: { color: '#f6e6d6' }, open: ['front'] }));
  const win = world.barredWindow({ w: 1.6, h: 1.1, bars: 1, cross: 1, frame: '#ffffff', bar: '#ffffff', glowColor: '#fff2d8', intensity: 0.95, halo: 0.3 });
  win.position.set(-1.8, 2.1, -3.15); set.add(win);
  set.add(world.windowLight({ window: win, dir: [0.35, -0.5, 0.8], color: '#fff2d8', intensity: 0.35 }));
  set.add(fx.lightShaft({ window: win, dir: [0.35, -0.5, 0.8], length: 4, color: '#fff6e8', opacity: 0.15, spread: 1.2 }));
  // shelf + poster
  set.add(world.box({ size: [1.4, 0.06, 0.3], at: [1.6, 1.9, -3.05], color: '#7a5440' }));
  [['#7c5cff', 1.2], ['#3fa8a0', 1.45], ['#f2b33d', 1.7], ['#e94b6a', 1.95]].forEach(([c, x]) => set.add(world.box({ size: [0.16, 0.34, 0.22], at: [x, 2.1, -3.05], color: c })));
  set.add(sign(0.9, 1.2, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 16); g.fillStyle = '#2c1821'; g.fill(); rr(g, 18, 18, w - 36, h - 36, 10); g.fillStyle = '#ffd84a'; g.fill(); txt(g, 'REC', w / 2, h * 0.4, h * 0.2, '#e94b3a'); txt(g, 'DAILY', w / 2, h * 0.62, h * 0.13, '#2c1821'); }, { px: 220, at: [0.3, 2.35, -3.17] }));
  set.add(world.box({ size: [1.6, 0.45, 0.8], at: [-2.1, 0.23, -2.6], color: '#3fa8a0' }));
  set.add(world.box({ size: [1.6, 0.6, 0.2], at: [-2.1, 0.6, -2.95], color: '#2f8a84' }));
  set.add(plant([2.4, 0, -2.4], 1.1)); set.add(plant([-2.6, 0, 1.6], 1.1));
  // tripod + phone on the creator's left, screen toward the creator (creator stands at x=-0.3, z=-1.5)
  const tri = group([0.95, 0, -0.55]); set.add(tri);
  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.015, 0.015, 1.4, [Math.sin(a) * 0.22, 0.68, Math.cos(a) * 0.22], '#2c1821', 8); leg.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); tri.add(leg); }
  const ph = group([0, 1.55, 0], -2.5); tri.add(ph);
  ph.add(world.box({ size: [0.28, 0.52, 0.03], color: '#1c1a26' }));
  ph.add(world.quad({ size: [0.24, 0.46], at: [0, 0, 0.017], material: world.glow({ color: '#9fd8ff', intensity: 1.3 }) }));
  const rec = ball(0.03, [0.09, 0.2, 0.02], world.glow({ color: '#ff3040', intensity: 2.4 })); ph.add(rec);
  // stopwatch on the wall counting the intro
  const sw = stopwatch(0.95, [1.35, 2.6, -2.6]); set.add(sw.g);
  // speech bubbles (intro) and shout lines (rule)
  const bub = (s, at, w = 1.25) => { const q = sign(w, 0.46, (g, W, H) => { rr(g, 6, 6, W - 12, H * 0.72, 22); g.fillStyle = '#2c1821'; g.fill(); rr(g, 14, 14, W - 28, H * 0.72 - 16, 16); g.fillStyle = '#ffffff'; g.fill(); g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(W * 0.2, H * 0.7); g.lineTo(W * 0.14, H * 0.98); g.lineTo(W * 0.34, H * 0.7); g.fill(); txt(g, s, W / 2, H * 0.37, H * 0.26, '#2c1821'); }, { px: 240, at, order: 3 }); set.add(q); return q; };
  const BY = [2.45, 2.88, 3.3];
  const bubbles = [bub('Hi guys!', [0.2, BY[0], -1.3], 1.0), bub('kaise ho sab?', [0.35, BY[1], -1.35], 1.3), bub('aaj main aapko...', [0.45, BY[2], -1.4], 1.5)];
  const yawn = sign(0.6, 0.4, (g, w, h) => txt(g, 'zzz', w / 2, h / 2, h * 0.7, '#7c5cff', { stroke: '#ffffff', sw: 10 }), { px: 200, at: [1.4, 1.9, -0.6], order: 3 }); set.add(yawn);
  const shout = sign(1.3, 1.3, (g, w, h) => { g.strokeStyle = '#ff3b4a'; g.lineCap = 'round'; g.lineWidth = 16; for (let i = 0; i < 7; i++) { const a = -0.9 + i * 0.3; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * w * 0.22, h / 2 + Math.sin(a) * h * 0.22); g.lineTo(w / 2 + Math.cos(a) * w * 0.46, h / 2 + Math.sin(a) * h * 0.46); g.stroke(); } }, { px: 200, at: [0.25, 1.75, -1.3], order: 2 });
  set.add(shout);
  const pills = {
    rule: pill(1.6, 0.42, 'RULE BADLO!', { at: [0.25, 3.2, -1.7], bg: '#ff3b4a' }),
    dumdaar: pill(1.85, 0.48, 'DUMDAAR LINE', { at: [0.2, 3.35, -1.7], bg: '#2fd16f', fg: '#12331f' }),
    pehle: pill(1.0, 0.34, 'PEHLE!', { at: [0.82, 2.88, -1.65], bg: '#ffd84a', fg: '#2c1821' }),
    intro: pill(1.5, 0.4, 'INTRO baad mein', { at: [0.05, 2.38, -1.6], bg: '#7c5cff' }),
  };
  Object.values(pills).forEach((p) => set.add(p));
  const introX = stampX(0.55, [-0.35, 2.38, -1.55]); set.add(introX);
  const qMark = sign(0.5, 0.5, (g, w, h) => { g.fillStyle = '#2c1821'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.46, 0, 7); g.fill(); g.fillStyle = '#ffd84a'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.4, 0, 7); g.fill(); txt(g, '?', w / 2, h * 0.53, h * 0.6, '#2c1821'); }, { px: 220, at: [-0.05, 2.55, -1.5], order: 3 }); set.add(qMark);
  const okP = pill(1.4, 0.4, 'koi baat nahi', { at: [0.2, 2.75, -1.6], bg: '#3fa8a0' }); set.add(okP);
  set.add(fx.burst({ at: [0.25, 3.1, -1.5], t0: T.dumdaar, count: 60, speed: 2.8, gravity: 1.5, life: 1.0, color: '#c8ffd8', dir: [0, 0.3, 1], cone: 1.4, mote: 0.05 }));
  set.add(world.sun({ from: [-4, 6, 4], to: [0, 0, -1], color: '#fff2e0', intensity: 0.32, area: 8 }));
  set.add(world.ambient({ sky: '#fff6ec', ground: '#c49070', intensity: 0.62 }));
  set.add(fx.dust({ center: [-1, 1.7, -1.6], size: [3, 2, 2], count: 40, color: '#fff6e8', mote: 0.02 }));
  set.onUpdate((t) => {
    rec.visible = Math.floor(t * 2) % 2 === 0;
    sw.show(countState(t, T.hiGuys)); setS(sw.g, t < 9 ? popS(t, T.hiGuys - 0.1) : 0); sw.g.rotation.z = bob(t, 0.05, 1.2);
    bubbles.forEach((b, i) => { setS(b, popS(t, [T.hiGuys, T.kaise, T.aaj][i]) * (t < 9 ? 1 : 0)); b.position.y = BY[i] + bob(t, 0.02, 0.6, i * 0.3); });
    setS(yawn, t > T.aaj + 0.6 && t < 9 ? popS(t, T.aaj + 0.6) : 0); yawn.position.y = 1.9 + ((t * 0.4) % 0.3);
    shout.visible = (t > T.rule && t < T.rule + 1.1 && Math.floor(t * 12) % 2 === 0) || (t > T.dumdaar && t < T.dumdaar + 0.7 && Math.floor(t * 12) % 2 === 0);
    setS(pills.rule, popS(t, T.rule + 0.1) * outS(t, T.dumdaar - 0.05));
    setS(pills.dumdaar, popS(t, T.dumdaar) * outS(t, T.agar - 0.4));
    setS(pills.pehle, popS(t, T.pehleBolo) * outS(t, T.agar - 0.4));
    setS(pills.intro, popS(t, T.introBaad) * outS(t, T.agar - 0.4));
    setS(introX, popS(t, T.bilkul) * outS(t, T.agar - 0.4));
    pills.dumdaar.rotation.z = t > T.dumdaar ? Math.sin(t * 6) * 0.04 : 0;
    setS(qMark, popS(t, T.bhool) * outS(t, T.koi)); qMark.position.y = 2.55 + bob(t, 0.04, 0.8);
    setS(okP, popS(t, T.koi + 0.1)); okP.position.y = 2.75 + bob(t, 0.03, 0.6);
  });
  return set;
}

// ---------------------------------------------------------------- reel theatre: viewers face camera (camera = their phone screen)
const SEATS = [-1.8, -0.6, 0.6, 1.8];
const VIEWERS = ['v1', 'v2', 'v3', 'v4'];
function theatre() {
  const set = new Set3D({
    background: '#101634', fog: { color: '#1a2350', density: 0.03 },
    grade: { vignette: 0.32, vignetteColor: '#060a1c', saturation: 1.06 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#eef2ff',
  });
  set.add(world.room({ w: 9, h: 3.4, d: 6, wall: { map: world.tileTexture({ base: '#3a3f8a', n: 6, jitter: 0.04, line: 5 }), tile: 1.5 }, floor: { map: world.plankTexture({ base: '#6a4a3a', planks: 4 }), tile: 2 }, ceiling: { color: '#262c5e' }, open: ['front'] }));
  // velvet seats
  SEATS.forEach((x) => {
    set.add(world.box({ size: [0.9, 0.42, 0.7], at: [x, 0.21, -1.25], color: '#b8324a' }));
    set.add(world.box({ size: [0.9, 0.85, 0.16], at: [x, 0.62, -1.62], color: '#9a2a3e' }));
  });
  // screen glow on the viewers (from the camera side)
  set.add(world.spot({ from: [0, 1.8, 2.5], to: [0, 1.0, -1.2], color: '#cfe0ff', intensity: 0.55, angle: 50, penumbra: 0.7 }));
  set.add(world.ambient({ sky: '#c9d4ff', ground: '#3a2a5a', intensity: 0.55 }));
  // marquee lights on the back wall
  const bulbs = [];
  for (let i = 0; i < 14; i++) { const b = ball(0.05, [-3.9 + i * 0.6, 3.05, -2.95], world.glow({ color: '#ffd38a', intensity: 1.8 })); set.add(b); bulbs.push(b); }
  set.add(sign(2.6, 0.5, (g, w, h) => { rr(g, 6, 6, w - 12, h - 12, 18); g.fillStyle = '#2c1821'; g.fill(); txt(g, 'REEL TIME', w / 2, h / 2, h * 0.5, '#ffd84a'); }, { px: 240, at: [0, 2.6, -2.95] }));
  // big stopwatch over the seats
  const sw = stopwatch(0.9, [2.85, 2.15, -2.4]); set.add(sw.g);
  const gone = pill(1.7, 0.44, 'VIEWER GAYA', { at: [0, 2.05, -2.6], bg: '#ff3b4a' }); set.add(gone);
  const hearts = SEATS.map((x) => { const q = sign(0.36, 0.34, (g, w, h) => { g.fillStyle = '#ff3fa4'; g.beginPath(); g.moveTo(w / 2, h * 0.92); g.bezierCurveTo(-w * 0.1, h * 0.45, w * 0.22, -h * 0.05, w / 2, h * 0.28); g.bezierCurveTo(w * 0.78, -h * 0.05, w * 1.1, h * 0.45, w / 2, h * 0.92); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); }, { px: 220, at: [x, 2.1, -1.1], order: 3 }); set.add(q); return q; });
  set.add(fx.dust({ center: [0, 1.8, -1], size: [7, 2.4, 3], count: 60, color: '#dfe6ff', mote: 0.022 }));
  set.add(plant([-3.8, 0, -2.3], 1.0)); set.add(plant([3.8, 0, -2.3], 1.0));
  set.onUpdate((t) => {
    bulbs.forEach((b, i) => { b.visible = (Math.floor(t * 4) + i) % 3 !== 0; });
    // first visit: 0 seconds left on "Bas"; second visit: 3 s and a green check on "rokte"
    if (t < 20) sw.show(0); else sw.show(t < T.rokte ? 3 : 'ok');
    setS(sw.g, t < 20 ? popS(t, T.bas) : popS(t, T.aurAb + 0.3)); sw.g.rotation.z = bob(t, 0.06, 1.3);
    setS(gone, t < 20 ? popS(t, T.viewer + 0.25) : 0);
    hearts.forEach((h, i) => { setS(h, t > 20 ? popS(t, T.rokte + 0.25 + i * 0.12) : 0); h.position.y = 2.1 + bob(t, 0.04, 0.7, i * 0.3); });
  });
  return set;
}

// ---------------------------------------------------------------- neon studio for the end card
function studio() {
  const set = new Set3D({
    background: '#1d1640', fog: { color: '#2b2160', density: 0.02 },
    grade: { vignette: 0.3, vignetteColor: '#120a30', saturation: 1.05 },
    bloom: { strength: 0.8, radius: 0.5, threshold: 1.0 }, charTint: '#f3eeff',
  });
  set.add(world.room({ w: 6.4, h: 4.0, d: 6.4, wall: { map: world.tileTexture({ base: '#4b3a8a', n: 6, jitter: 0.05, line: 6 }), tile: 1.4 }, floor: { map: world.plankTexture({ base: '#7b5638', planks: 4 }), tile: 2 }, ceiling: { color: '#2f2462' }, open: ['front'] }));
  const neonOff = sign(2.6, 0.8, (g, w, h) => txt(g, 'HOOK', w / 2, h / 2, h * 0.78, '#6a3a3a', { stroke: '#2a1520', sw: 8 }), { at: [0, 2.95, -3.17] });
  const neonOn = sign(2.6, 0.8, (g, w, h) => txt(g, 'HOOK', w / 2, h / 2, h * 0.78, '#ffffff'), { at: [0, 2.95, -3.15], glowI: 2.3, color: '#ffb03a', order: 2 });
  set.add(neonOff); set.add(neonOn);
  set.add(sign(2.2, 0.32, (g, w, h) => txt(g, 'comment mein likho', w / 2, h / 2, h * 0.6, '#cbbcff'), { at: [0, 2.35, -3.16], order: 2 }));
  set.add(world.spot({ from: [0, 3.9, 0.0], to: [0, 0, -0.9], color: '#ffe6c0', intensity: 0.5, angle: 38, penumbra: 0.6 }));
  set.add(fx.lightCone({ at: [0, 3.95, -0.6], length: 3.9, radius: 1.4, color: '#b49cff', opacity: 0.22 }));
  set.add(world.ambient({ sky: '#e0d8ff', ground: '#5a4a9a', intensity: 0.6 }));
  set.add(world.box({ size: [1.8, 0.45, 0.8], at: [-2.1, 0.23, -2.6], color: '#e46a4f' }));
  set.add(world.box({ size: [1.8, 0.6, 0.2], at: [-2.1, 0.6, -2.95], color: '#c9553d' }));
  set.add(plant([2.4, 0, -2.5], 1.1)); set.add(plant([-2.5, 0, 1.9], 1.2)); set.add(plant([2.3, 0, 2.0], 0.8));
  const bookmark = group([-0.8, 2.05, -0.9]);
  bookmark.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300 }));
  set.add(bookmark);
  const sw = stopwatch(0.6, [0.85, 1.95, -1.0]); set.add(sw.g);
  set.add(fx.dust({ center: [0, 2, -1], size: [3, 3, 3], count: 60, color: '#efe6ff', mote: 0.026 }));
  set.onUpdate((t) => {
    const on = t >= T.hook && !(t >= T.hook + 0.07 && t < T.hook + 0.14);
    neonOn.visible = on; neonOff.visible = !on;
    setS(bookmark, popS(t, T.save + 0.3) * (t < T.hook - 0.3 ? 1 : outS(t, T.hook - 0.3)));
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.05 + bob(t, 0.05, 0.5);
    sw.show(countState(t, T.save + 0.2)); setS(sw.g, popS(t, T.save + 0.2) * (t < T.hook - 0.3 ? 1 : outS(t, T.hook - 0.3)));
    sw.g.position.y = 1.95 + bob(t, 0.04, 0.6);
  });
  return set;
}

// ---------------------------------------------------------------- the video
const viewer = (color, extra) => ({ body: { color, pattern: 'plain' }, ...extra });
const theatreActors = (mood) => {
  const out = {};
  VIEWERS.forEach((n, i) => { out[n] = { at: [SEATS[i], 0, -1.05], face: 0, hold: { R: 'phone' }, track: mood(i) }; });
  return out;
};

export default defineVideo({
  cast: {
    creator: { body: { color: '#7c5cff', pattern: 'buttons', accent: '#efe6ff' }, hair: { style: 'spiky', color: '#24181c' }, expr: 'neutral' },
    v1: viewer('#3fa8a0', { hat: { style: 'cap', color: '#2f7fd1' }, expr: 'bored' }),
    v2: viewer('#f08a3c', { hair: { style: 'long', color: '#3a2420' }, expr: 'bored' }),
    v3: viewer('#f2b33d', { hair: { style: 'bun', color: '#24181c' }, expr: 'bored' }),
    v4: viewer('#e94b6a', { hat: { style: 'beanie', color: '#2c1821', band: '#4a3a40' }, expr: 'bored' }),
  },
  props: {
    phone: () => {
      const g = new THREE.Group();
      g.add(world.box({ size: [0.13, 0.24, 0.025], at: [0, 0.1, 0.02], color: '#1c1a26' }));
      g.add(world.quad({ size: [0.11, 0.21], at: [0, 0.1, 0.034], material: world.glow({ color: '#9fd8ff', intensity: 1.2 }) }));
      return world.outlineProp(g, { width: 0.008 });
    },
  },
  sets: { app: appSpace, room, theatre, studio },

  shots: [
    { // 0.0 Reel ke pehle teen second mein, yeh galti zyaadatar creators karte hain.
      id: 'hook', set: 'app', start: 0,
      camera: [
        orbit({ t: 0, target: [0.15, 2.3, -1.2], dist: 6.0, yaw: 10, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.galti - 0.1, frames: 10, target: [0.35, 1.9, -1.1], dist: 5.2, yaw: -6, pitch: 2, push: 0.05, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [1.3, 0, -0.4], face: -35,
          track: [
            { t: 0, pose: ['pointUp', { headTurn: -20 }], expr: 'skeptical' },
            { t: 1.3, pose: ['point', { headTurn: -25 }], expr: 'smug' },
            { t: T.galti, pose: 'shock', expr: 'surprised' },
            { t: T.galti + 0.4, pose: 'facepalm', expr: 'sad' },
          ],
        },
      },
    },
    { // 4.3 Hi guys, kaise ho sab, aaj main aapko batane wala hoon.
      id: 'intro', set: 'room', start: 4.3, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 4.1, target: [0.1, 1.55, -1.3], dist: 4.0, yaw: -14, pitch: 4, fov: 58, push: 0.05, arc: 2.2 }),
        orbit({ t: T.aaj, frames: 12, target: [0.4, 1.8, -1.4], dist: 3.6, yaw: 10, pitch: 3, push: 0.05, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.3, 0, -1.5], face: 30,
          track: [
            { t: 4.1, pose: 'stand', expr: 'happy' },
            { t: T.hiGuys, pose: 'wave1', expr: 'excited' },
            { t: T.hiGuys + 0.2, pose: 'wave2' },
            { t: T.hiGuys + 0.4, pose: 'wave1' },
            { t: T.kaise, pose: 'armsUp', expr: 'happy' },
            { t: T.aaj, pose: ['hips', { headTilt: 8 }], expr: 'smug' },
            { t: T.aaj + 0.9, pose: ['point', { headTurn: 10 }], expr: 'happy' },
          ],
          talk: [[T.hiGuys, 8.0]],
        },
      },
    },
    { // 8.3 Bas. Teen second gaye. Aur viewer bhi gaya.
      id: 'gone', set: 'theatre', start: 8.3, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 8.1, target: [0, 1.25, -1.2], dist: 5.4, yaw: 8, pitch: 6, fov: 60, push: 0.04, arc: -2.4 }),
      ],
      actors: theatreActors((i) => {
        const side = i < 2 ? -1 : 1;
        const tGo = T.viewer + 0.1 + (i % 2 === 0 ? 0 : 0.2) + (i === 1 || i === 2 ? 0.25 : 0);
        return [
          { t: 8.1, pose: ['sit', { headNod: -8 }], expr: 'bored' },
          { t: T.bas + i * 0.06, pose: ['sit', { headNod: -8, headTilt: 6 }], expr: 'skeptical' },
          { t: T.gaye + i * 0.08, pose: ['sitSlump', { headTurn: side * 20 }], expr: 'bored' },
          { t: tGo - 0.25, pose: 'stand', expr: 'bored', face: side * 90 },
          ...walk({ from: [SEATS[i], 0, -1.05], to: [SEATS[i] + side * 4.2, 0, -0.75], t0: tGo, t1: tGo + 1.4, every: 4 }),
        ];
      }),
    },
    { // 12.0 Pehle teen second mein log decide karte hain, rukna hai ya nahi.
      id: 'decide', set: 'app', start: 11.8, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 11.6, target: [7.05, 1.8, -0.1], dist: 4.8, yaw: 4, pitch: 4, fov: 58, push: 0.045, arc: 2 }),
        orbit({ t: T.rukna - 0.2, frames: 10, target: [7.05, 2.0, 0.0], dist: 4.2, yaw: -6, pitch: 3, push: 0.04, arc: -1.6 }),
      ],
      actors: {
        v1: {
          at: [7.05, 0, -0.35], face: 0, hold: { R: 'phone' },
          track: [
            { t: 11.6, pose: ['sit', { headNod: -10 }], expr: 'neutral' },
            { t: T.decide, pose: ['think', { headTilt: 10 }], expr: 'skeptical' },
            { t: T.rukna, pose: ['think', { headTurn: -20 }], expr: 'suspicious' },
            { t: T.nahi, pose: ['think', { headTurn: 20 }], expr: 'bored' },
            { t: 15.78, pose: 'holdUp', expr: 'bored' },
          ],
        },
      },
    },
    { // 16.3 Aur hum wahan intro bhar dete hain.
      id: 'fill', set: 'app', start: 16.05, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 15.85, target: [0.3, 2.4, -1.3], dist: 5.4, yaw: 8, pitch: 2, fov: 58, push: 0.05, arc: -1.8 })],
      actors: {
        creator: {
          at: [1.4, 0, -0.5], face: -35,
          track: [
            { t: 15.85, pose: ['point', { headTurn: -25 }], expr: 'neutral' },
            { t: T.bhar + 0.2, pose: 'shrug', expr: 'worried' },
            { t: T.bhar + 0.9, pose: 'facepalm', expr: 'sad' },
          ],
        },
      },
    },
    { // 18.5 Toh rule badlo. Apni sabse dumdaar line pehle bolo. Intro baad mein, ya bilkul nahi.
      id: 'rule', set: 'room', start: 18.25, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 18.05, target: [-0.1, 1.6, -1.4], dist: 3.0, yaw: -8, pitch: 2, fov: 58, push: 0.06, arc: 1.6 }),
        orbit({ t: T.apni - 0.1, frames: 10, target: [0.1, 2.1, -1.5], dist: 4.4, yaw: 6, pitch: 3, push: 0.05, arc: -1.8 }),
        orbit({ t: T.introBaad - 0.1, frames: 10, target: [0.1, 1.9, -1.5], dist: 4.0, yaw: -10, pitch: 3, push: 0.05, arc: 1.8 }),
      ],
      actors: {
        creator: {
          at: [-0.3, 0, -1.5], face: 10,
          track: [
            { t: 18.05, pose: 'hips', expr: 'skeptical' },
            { t: T.rule, pose: 'pointFwd', expr: 'furious' },
            { t: T.rule + 0.5, pose: ['push', { headNod: -6 }], expr: 'angry' },
            { t: T.apni, pose: 'pointUp', expr: 'excited' },
            { t: T.dumdaar, pose: 'armsUp', expr: 'furious' },
            { t: T.pehleBolo, pose: 'pointFwd', expr: 'excited' },
            { t: T.introBaad, pose: ['point', { headTurn: 15 }], expr: 'smug' },
            { t: T.bilkul, pose: 'push', expr: 'angry' },
          ],
          talk: [[T.rule, 24.6]],
        },
      },
    },
    { // 25.1 Aur agar record karte waqt bhool gaye, koi baat nahi.
      id: 'forgot', set: 'room', start: 24.85, transition: { type: 'dissolve', frames: 8 },
      camera: [orbit({ t: 24.75, target: [-0.1, 1.7, -1.4], dist: 3.8, yaw: 14, pitch: 4, fov: 58, push: 0.05, arc: -2 })],
      actors: {
        creator: {
          at: [-0.3, 0, -1.5], face: 25,
          track: [
            { t: 24.75, pose: 'stand', expr: 'neutral' },
            { t: T.bhool, pose: ['think', { headTilt: 12 }], expr: 'worried' },
            { t: T.koi, pose: 'shrug', expr: 'happy' },
            { t: T.koi + 0.4, pose: 'hips', expr: 'smug' },
          ],
        },
      },
    },
    { // 28.1 ShifuCut pe raw video daalo.
      id: 'shifu', set: 'app', start: 28.5, transition: { type: 'dissolve', frames: 8 },
      camera: [orbit({ t: 28.3, target: [0.2, 2.2, -1.2], dist: 5.4, yaw: 12, pitch: 5, fov: 58, push: 0.05, arc: -2 })],
      actors: {
        creator: {
          at: [1.45, 0, -0.3], face: -35,
          track: [
            { t: 28.3, pose: 'hips', expr: 'smug' },
            { t: T.shifu + 0.3, pose: ['point', { headTurn: -25 }], expr: 'happy' },
            { t: T.daalo + 0.4, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 30.1 Lamba boring intro kat jaata hai, umm gayab.
      id: 'cut', set: 'app', start: 29.95, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 29.75, target: [-0.1, 2.4, -1.5], dist: 3.6, yaw: 6, pitch: 1, fov: 58, push: 0.05, arc: -1.6 }),
        orbit({ t: T.umm - 0.15, frames: 10, target: [0.2, 3.0, -1.5], dist: 3.8, yaw: -6, pitch: 0, push: 0.04, arc: 1.4 }),
      ],
      actors: {},
    },
    { // 34.1 Captions shuru se hi lag jaate hain.
      id: 'caps', set: 'app', start: 33.35, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 33.15, target: [-0.3, 2.3, -1.4], dist: 5.0, yaw: -8, pitch: 3, fov: 58, push: 0.05, arc: 1.8 })],
      actors: {
        creator: { at: [1.45, 0, -0.5], face: -35, track: [{ t: 33.15, pose: ['pointUp', { headTurn: -30 }], expr: 'happy' }, { t: T.shuru + 0.3, pose: 'cheer', expr: 'excited' }] },
      },
    },
    { // 36.2 Aur ab jo pehle teen second hain... woh viewer ko rokte hain, bhagate nahi.
      id: 'stay', set: 'theatre', start: 36.05, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 35.85, target: [0, 1.3, -1.1], dist: 6.0, yaw: -10, pitch: 6, fov: 60, push: 0.04, arc: 2.4 }),
        orbit({ t: T.rokte - 0.2, frames: 12, target: [0.3, 1.4, -1.1], dist: 4.4, yaw: 8, pitch: 5, push: 0.04, arc: -1.8 }),
      ],
      actors: theatreActors((i) => {
        const side = i < 2 ? -1 : 1;
        const t0 = 35.9 + i * 0.15, t1 = t0 + 1.3;
        return [
          ...walk({ from: [SEATS[i] + side * 4.2, 0, -0.75], to: [SEATS[i], 0, -1.05], t0, t1, every: 4 }),
          { t: t1 + 0.05, pose: ['sit', { headNod: -8 }], expr: 'neutral', face: 0 },
          { t: T.rokte + i * 0.1, pose: ['sit', { headNod: -4, headTilt: (i - 1.5) * 4 }], expr: 'surprised' },
          { t: T.rokte + 0.5 + i * 0.1, pose: 'holdUp', expr: 'happy' },
          { t: T.bhagate + i * 0.08, pose: ['sit', { headNod: -4 }], expr: i % 2 ? 'excited' : 'happy' },
        ];
      }),
    },
    { // 41.6 Yeh video save kar lo taaki bhool na jao, aur comment mein HOOK likho.
      id: 'cta', set: 'studio', start: 41.25, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 41.05, target: [0, 1.75, -1.3], dist: 4.4, yaw: 2, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.hook - 0.35, frames: 12, target: [0, 2.3, -2.0], dist: 4.6, yaw: -4, pitch: 0, push: 0.06, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.15, 0, -0.9], face: 0,
          track: [
            { t: 41.05, pose: 'pointFwd', expr: 'happy' },
            { t: T.save + 0.3, pose: 'pointUp', expr: 'excited' },
            { t: 43.2, pose: 'pointFwd', expr: 'smug' },
            { t: T.hook - 0.5, pose: ['pointUp', { headTurn: -10 }], expr: 'excited' },
            { t: T.hook + 0.4, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
  ],

  fx: [
    fx.flash({ t: T.dumdaar, frames: 4, strength: 0.25, bloom: 0.4, color: '#d8ffe0' }),
    fx.flash({ t: T.hook, frames: 4, strength: 0.4, bloom: 0.6, color: '#ffe0b0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 41.3, gainDb: -6 }, { t: T.hook - 0.2, gainDb: 0 }] },
    sfx: [
      { t: 0.6, file: 'audio/click.wav', peakDb: -24 },
      { t: 1.6, file: 'audio/click.wav', peakDb: -24 },
      { t: T.galti, file: 'audio/punch.wav', peakDb: -15 },
      { t: 4.15, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.hiGuys, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.hiGuys + 1, file: 'audio/click.wav', peakDb: -22 },
      { t: T.hiGuys + 2, file: 'audio/click.wav', peakDb: -22 },
      { t: T.bas, file: 'audio/thud.wav', peakDb: -13 },
      { t: T.viewer + 0.25, file: 'audio/fail.wav', peakDb: -20 },
      { t: T.viewer + 0.6, file: 'audio/swoosh.wav', peakDb: -20 },
      { t: T.rukna, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.nahi, file: 'audio/pop.wav', peakDb: -22 },
      { t: 15.8, file: 'audio/swoosh.wav', peakDb: -18 },
      { t: T.bhar - 0.35, file: 'audio/pop.wav', peakDb: -24 },
      { t: T.bhar - 0.13, file: 'audio/pop.wav', peakDb: -24 },
      { t: T.bhar + 0.09, file: 'audio/pop.wav', peakDb: -24 },
      { t: T.rule, file: 'audio/hit.wav', peakDb: -14 },
      { t: T.dumdaar, file: 'audio/boom.wav', peakDb: -14 },
      { t: T.pehleBolo, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.bilkul, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.bhool, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.koi + 0.1, file: 'audio/ding.wav', peakDb: -20 },
      { t: 28.35, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.daalo + 0.4, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.kat, file: 'audio/snip.wav', peakDb: -16 },
      { t: T.gayab, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.captions, file: 'audio/sparkle.wav', peakDb: -21 },
      { t: 35.95, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.rokte, file: 'audio/ding.wav', peakDb: -18 },
      { t: T.save + 0.3, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.hook, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
