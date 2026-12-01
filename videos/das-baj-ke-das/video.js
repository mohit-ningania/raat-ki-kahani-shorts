// #9 "Raat 10:10 ka 10-second rule" (Raat ka ritual). Voiceover: ElevenLabs Rudra, 50.4 s.
import { defineVideo, Set3D, world, fx, orbit, THREE } from 'acs';

// ---------------------------------------------------------------- beat times (from words.json)
const T = {
  das1: 0.38, second1: 2.78, dekhna: 5.05,
  lambi: 6.7, darr: 7.6, minute: 9.42, pahaad: 10.5,
  chhota: 12.12, shrink: 12.12, itna: 13.7, bahaana: 14.54, bache: 15.46,
  das2: 16.42, second2: 18.46, line: 19.37, baat: 20.27, idea: 21.23,
  atak: 22.14, chalega: 23.34,
  clip: 24.02, shifu: 24.59, caps: 26.54, khaali: 27.92, kat: 28.57,
  tees: 30.34, kisi: 31.61, zyada: 33.54, ekMin: 35.61,
  baad: 36.59, reels: 39.0, darrNahi: 41.41,
  das3: 42.27, second3: 44.22,
  save: 45.47, keyword: 48.95,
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
const easeInOut = (x) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const setS = (o, s) => { o.scale.setScalar(Math.max(1e-4, s)); o.visible = s > 0.001; };
const ping = (t, t0, w = 0.35) => Math.max(0, 1 - Math.abs(t - t0) / w);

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
const bub = (fill, s, c) => (g, w, h) => { g.fillStyle = '#2c1821'; rr(g, 6, 6, w - 12, h * 0.75, 40); g.fill(); g.beginPath(); g.moveTo(w * 0.3, h * 0.7); g.lineTo(w * 0.22, h * 0.97); g.lineTo(w * 0.48, h * 0.75); g.fill(); g.fillStyle = fill; rr(g, 16, 16, w - 32, h * 0.75 - 20, 32); g.fill(); txt(g, s, w / 2, h * 0.41, h * 0.22, c); };
const pill = (s, fill, color) => (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2 - 4); g.fillStyle = '#2c1821'; g.fill(); rr(g, 12, 12, w - 24, h - 24, h / 2 - 12); g.fillStyle = fill; g.fill(); txt(g, s, w / 2, h / 2, h * 0.46, color); };

// stopwatch: body + face with a hand (pivot) + digital readouts (one visible at a time)
function stopwatch(at, s, readouts) {
  const g = group(at); g.scale.setScalar(s);
  const body = cyl(0.5, 0.5, 0.16, [0, 0, 0], '#e94b6a', 48); body.rotation.x = Math.PI / 2; g.add(body);
  g.add(cyl(0.07, 0.07, 0.18, [0, 0.6, 0], '#2c1821', 16));
  g.add(cyl(0.13, 0.13, 0.08, [0, 0.72, 0], '#f2b33d', 20));
  const btn2 = cyl(0.06, 0.06, 0.14, [0.38, 0.46, 0], '#2c1821', 12); btn2.rotation.z = -0.7; g.add(btn2);
  g.add(sign(0.86, 0.86, (c, w, h) => {
    c.fillStyle = '#fdf7ec'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 7); c.fill();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 0.44 : 0.4;
      c.strokeStyle = '#2c1821'; c.lineWidth = i % 5 ? 3 : 7;
      c.beginPath(); c.moveTo(w / 2 + Math.sin(a) * w * r0, h / 2 - Math.cos(a) * h * r0); c.lineTo(w / 2 + Math.sin(a) * w * 0.47, h / 2 - Math.cos(a) * h * 0.47); c.stroke();
    }
    // the first 10 seconds glow as a wedge
    c.fillStyle = 'rgba(47,209,111,0.35)'; c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, w * 0.4, -Math.PI / 2, -Math.PI / 2 + Math.PI / 3); c.closePath(); c.fill();
  }, { px: 360, at: [0, 0, 0.085], order: 1 }));
  const hand = group([0, 0, 0.095]);
  const hm = world.box({ size: [0.03, 0.36, 0.01], at: [0, 0.16, 0], color: '#2c1821', shadow: false }); hand.add(hm);
  hand.add(ball(0.035, [0, 0, 0.005], world.toon({ color: '#e94b6a' })));
  g.add(hand);
  const reads = readouts.map((s2) => {
    const q = sign(0.46, 0.17, (c, w, h) => { rr(c, 3, 3, w - 6, h - 6, 10); c.fillStyle = '#1b1530'; c.fill(); txt(c, s2, w / 2, h / 2, h * 0.7, '#7ee0a0'); }, { px: 400, at: [0, -0.2, 0.1], order: 2 });
    g.add(q); return q;
  });
  g.userData = { hand, reads };
  return g;
}

// ---------------------------------------------------------------- bedroom at night (clock 10:10)
function bedroom() {
  const set = new Set3D({
    background: '#141a3a', fog: { color: '#232c5e', density: 0.02 },
    grade: { vignette: 0.38, vignetteColor: '#0a0d2a', saturation: 1.05, tint: '#eef0ff' },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#e3e8ff',
  });
  set.add(world.room({
    w: 7.2, h: 4.2, d: 7.2,
    wall: { map: world.paintedTexture({ base: '#4a5aa0', count: 260, seed: 21 }), tile: 2.4 },
    floor: { map: world.plankTexture({ base: '#7a5640', planks: 4 }), tile: 2.2 },
    ceiling: { color: '#323d78' }, open: ['front'],
  }));
  const rug = new THREE.Mesh(new THREE.CircleGeometry(1.5, 40), world.toon({ color: '#b0704f' }));
  rug.rotation.x = -Math.PI / 2; rug.position.set(0.2, 0.006, -0.9); rug.receiveShadow = true; set.add(rug);
  // bed
  set.add(world.box({ size: [2.6, 0.3, 1.7], at: [-1.7, 0.15, -2.75], color: '#5b3b2e' }));
  set.add(world.box({ size: [2.5, 0.14, 1.6], at: [-1.7, 0.37, -2.75], color: '#f2efe9' }));
  set.add(world.box({ size: [2.52, 0.12, 1.0], at: [-1.7, 0.43, -2.35], color: '#3fa8a0' }));
  set.add(world.box({ size: [0.9, 0.16, 0.42], at: [-1.7, 0.53, -3.3], color: '#ffffff' }));
  set.add(world.box({ size: [2.6, 1.05, 0.12], at: [-1.7, 0.52, -3.56], color: '#5b3b2e' }));
  // bedside table + glowing phone
  set.add(world.box({ size: [0.62, 0.55, 0.55], at: [0.05, 0.275, -3.2], color: '#7a5440' }));
  const tp = group([0.05, 0.57, -3.15]);
  tp.add(world.box({ size: [0.17, 0.02, 0.32], color: '#1c1a26' }));
  const tpScreen = world.quad({ size: [0.15, 0.29], at: [0, 0.012, 0], rot: [-Math.PI / 2, 0, 0], material: world.glow({ color: '#9fd8ff', intensity: 1.3 }) });
  tp.add(tpScreen); set.add(tp);
  // window + moon
  const win = world.barredWindow({ w: 1.5, h: 1.0, bars: 1, cross: 1, frame: '#2c3566', bar: '#2c3566', glowColor: '#9fb6ff', intensity: 0.8, halo: 0.45 });
  win.position.set(-1.7, 2.6, -3.53); set.add(win);
  set.add(ball(0.13, [-1.35, 2.82, -3.57], world.glow({ color: '#fffbe8', intensity: 1.8 })));
  set.add(world.windowLight({ window: win, dir: [0.2, -0.55, 0.8], color: '#b9caff', intensity: 0.22 }));
  set.add(fx.lightShaft({ window: win, dir: [0.2, -0.55, 0.8], length: 5, color: '#c5d4ff', opacity: 0.14, spread: 1.3 }));

  // big wall clock at 10:10
  const clock = group([1.25, 2.6, -3.5]);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 48), world.toon({ color: '#2c1821' })); rim.rotation.x = Math.PI / 2; clock.add(rim);
  clock.add(sign(1.14, 1.14, (g, w, h) => {
    g.fillStyle = '#fbf3dc'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill();
    for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; txt(g, String(i), w / 2 + Math.sin(a) * w * 0.38, h / 2 - Math.cos(a) * h * 0.38, w * 0.1, i === 10 || i === 2 ? '#e94b6a' : '#2c1821'); }
    g.lineCap = 'round'; g.strokeStyle = '#2c1821';
    const ha = ((10 + 10 / 60) / 12) * Math.PI * 2; g.lineWidth = w * 0.045; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.sin(ha) * w * 0.22, h / 2 - Math.cos(ha) * h * 0.22); g.stroke();
    const ma = (10 / 60) * Math.PI * 2; g.lineWidth = w * 0.03; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w / 2 + Math.sin(ma) * w * 0.33, h / 2 - Math.cos(ma) * h * 0.33); g.stroke();
    g.fillStyle = '#e94b6a'; g.beginPath(); g.arc(w / 2, h / 2, w * 0.035, 0, 7); g.fill();
  }, { px: 400, at: [0, 0, 0.055] }));
  const clockGlow = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.03, 10, 64), world.glow({ color: '#ffd27a', intensity: 1.6 }));
  clockGlow.position.z = 0.04; clock.add(clockGlow);
  const secPivot = group([0, 0, 0.07]); secPivot.add(world.box({ size: [0.014, 0.42, 0.01], at: [0, 0.18, 0], color: '#e94b6a', shadow: false })); clock.add(secPivot);
  set.add(clock);
  // digital 10:10 label under the clock
  const digi = sign(1.0, 0.32, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 14); g.fillStyle = '#1b1530'; g.fill(); txt(g, '10:10 PM', w / 2, h / 2, h * 0.58, '#ff8ac6'); }, { px: 300, at: [1.25, 1.75, -3.5], order: 1 });
  set.add(digi);
  // the 10s stopwatch that pops beside the clock
  const sw = stopwatch([2.55, 2.75, -3.2], 0.75, ['0:10']); set.add(sw);
  const swLabel = sign(1.2, 0.34, pill('SIRF 10 SEC', '#2fd16f', '#ffffff'), { px: 300, at: [2.55, 3.65, -3.15], order: 2 }); set.add(swLabel);
  // question bubble (dekhna kya hota hai)
  const q = sign(0.6, 0.5, bub('#ffd84a', '?', '#2c1821'), { px: 300, at: [0.2, 2.45, -0.8], rot: [0, -0.1, 0] }); set.add(q);
  // neon 10SEC above the window
  const neonOff = sign(1.9, 0.5, (g, w, h) => txt(g, '10SEC', w / 2, h / 2, h * 0.72, '#8a4a78', { stroke: '#3a1f3a', sw: 6 }), { at: [-1.7, 3.6, -3.54] });
  const neonOn = sign(1.9, 0.5, (g, w, h) => txt(g, '10SEC', w / 2, h / 2, h * 0.72, '#ffffff'), { at: [-1.7, 3.6, -3.52], glowI: 2.4, color: '#ff6ab8', order: 1 });
  set.add(neonOff); set.add(neonOn);
  // bookmark (CTA)
  const bookmark = group([0.2, 2.35, -1.2]);
  bookmark.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300 }));
  set.add(bookmark);
  // shelf, plants
  set.add(world.box({ size: [1.2, 0.06, 0.3], at: [-3.0, 1.85, -1.2], color: '#6b4a38' }));
  set.add(plant([-2.9, 0, 2.3], 1.2));
  set.add(plant([2.9, 0, -2.6], 1.0));
  set.add(plant([1.6, 0, 2.7], 0.9));
  set.add(world.spot({ from: [1.2, 4.0, -1.0], to: [1.25, 2.4, -3.5], color: '#ffe0b0', intensity: 0.3, angle: 30, penumbra: 0.7 }));
  set.add(world.ambient({ sky: '#b9c6ff', ground: '#3a3f7a', intensity: 0.58 }));
  set.add(fx.dust({ center: [0, 1.8, -1.6], size: [3.5, 2.8, 3.5], count: 55, color: '#dfe6ff', mote: 0.026 }));
  set.add(fx.burst({ at: [2.55, 2.75, -3.0], t0: T.second1, count: 40, speed: 2.2, gravity: 2, life: 0.8, color: '#a8ffc8', dir: [0, 0.4, 1], cone: 1.2, mote: 0.045 }));
  set.add(fx.burst({ at: [2.55, 2.75, -3.0], t0: T.second3, count: 40, speed: 2.2, gravity: 2, life: 0.8, color: '#a8ffc8', dir: [0, 0.4, 1], cone: 1.2, mote: 0.045 }));

  set.onUpdate((t) => {
    secPivot.rotation.z = -Math.floor(t) * (Math.PI * 2 / 60);
    clockGlow.material.color.set('#ffd27a').multiplyScalar(1.3 + 1.8 * Math.max(ping(t, T.das1), ping(t, T.das3)));
    digi.scale.setScalar(1 + 0.15 * Math.max(ping(t, T.das1, 0.2), ping(t, T.das3, 0.2)));
    tpScreen.material.color.set('#9fd8ff').multiplyScalar(1.1 + 0.4 * (Math.sin(t * 6) > 0 ? 1 : 0));
    const swOn = (t >= T.second1 && t < 6.7) || (t >= T.second3 && t < 44.72);
    const t0 = t < 20 ? T.second1 : T.second3;
    setS(sw, swOn ? popS(t, t0) * 0.75 : 0);
    sw.userData.reads[0].visible = true;
    sw.userData.hand.rotation.z = -Math.min(10, Math.max(0, (t - t0) * 6)) * (Math.PI * 2 / 60);
    setS(swLabel, swOn ? popS(t, t0 + 0.2) : 0);
    swLabel.position.y = 3.65 + bob(t, 0.03, 0.6);
    setS(q, popS(t, T.dekhna) * (t < 6.7 ? 1 : 0)); q.position.y = 2.45 + bob(t, 0.04, 0.8);
    setS(bookmark, popS(t, T.save) * (t < T.keyword - 0.1 ? 1 : outS(t, T.keyword - 0.1)));
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.35 + bob(t, 0.05, 0.5);
    const on = t >= T.keyword && !(t >= T.keyword + 0.07 && t < T.keyword + 0.14);
    neonOn.visible = on; neonOff.visible = !on;
  });
  return set;
}

// ---------------------------------------------------------------- the fear plain (pahaad -> pebble -> 30 reels)
function fearPlain() {
  const set = new Set3D({
    background: '#1a1235', fog: { color: '#2a1c52', density: 0.03 },
    grade: { vignette: 0.4, vignetteColor: '#0a0620', saturation: 1.05 },
    bloom: { strength: 0.8, radius: 0.5, threshold: 1.0 }, charTint: '#f0ebff',
  });
  const fl = world.quad({ size: [40, 40], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: (() => { const tx = world.tileTexture({ base: '#3a2c66', grout: '#5a48a0', n: 4, line: 4 }); tx.repeat.set(20, 20); return tx; })() }) });
  fl.receiveShadow = true; set.add(fl);
  set.add(world.sun({ from: [-4, 8, 6], to: [0, 0, -2], color: '#ffe8d8', intensity: 0.4, area: 10 }));
  set.add(world.ambient({ sky: '#d0c8ff', ground: '#3a2a7a', intensity: 0.6 }));
  // stars on the far backdrop
  const sky = world.quad({ size: [30, 14], at: [0, 6, -12], material: world.flat({ map: world.drawnTexture(1024, 480, (g, w, h) => { g.fillStyle = '#1a1235'; g.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { const x = (i * 197) % w, y = (i * 113) % h; g.fillStyle = i % 7 ? '#8f86c8' : '#fff6d0'; g.fillRect(x, y, 3, 3); } }) }) });
  set.add(sky);
  // the mountain (pahaad) with a flag "1 MIN"
  const M = group([0, 0, -3.4]);
  const peak = new THREE.Mesh(new THREE.ConeGeometry(2.4, 4.6, 7), world.toon({ color: '#6b6390' })); peak.position.y = 2.3; peak.castShadow = true; M.add(peak);
  const snow = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.6, 7), world.toon({ color: '#f4f2ff' })); snow.position.y = 3.85; M.add(snow);
  M.add(cyl(0.025, 0.025, 0.9, [0, 4.95, 0], '#2c1821', 8));
  M.add(sign(0.9, 0.42, (g, w, h) => { g.fillStyle = '#2c1821'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff4d5e'; g.fillRect(6, 6, w - 12, h - 12); txt(g, '1 MIN', w / 2, h / 2, h * 0.55, '#ffffff'); }, { px: 300, at: [0.47, 5.15, 0.02] }));
  set.add(M);
  set.add(fx.burst({ at: [0, 0.3, -2.0], t0: T.pahaad, count: 60, speed: 3.0, gravity: 5, life: 0.8, color: '#cfc6f0', dir: [0, 1, 0.6], cone: 1.4, mote: 0.06 }));
  set.add(fx.burst({ at: [0, 1.0, -3.2], t0: T.shrink + 1.0, count: 50, speed: 2.6, gravity: 1, life: 0.9, color: '#ffe9a8', dir: [0, 1, 0.5], cone: 1.4, mote: 0.05 }));
  // "LAMBI VIDEO" strip + DARR sign
  const lambi = sign(2.4, 0.5, pill('LAMBI VIDEO', '#fdf7ec', '#2c1821'), { px: 260, at: [-0.7, 3.45, -1.0], order: 2 }); set.add(lambi);
  const darr = sign(1.2, 0.5, pill('DARR', '#ff4d5e', '#ffffff'), { px: 260, at: [1.5, 2.6, -1.0], order: 2 }); set.add(darr);
  // pebble label + bahaana
  const tiny = sign(1.5, 0.4, pill('SIRF 10 SEC', '#2fd16f', '#ffffff'), { px: 260, at: [0, 1.5, -3.2], order: 2 }); set.add(tiny);
  const bahaana = sign(1.6, 0.48, pill('BAHAANA?', '#f2b33d', '#2c1821'), { px: 260, at: [-0.5, 2.95, -1.2], order: 2 }); set.add(bahaana);
  const bX = stampX(0.75, [-0.5, 2.95, -1.15]); set.add(bX);
  // payoff: a wall of 30 reels (6 x 5), and the pebble stamped
  const REEL_C = ['#7c5cff', '#f08a3c', '#3fa8a0', '#e94b6a', '#ffd84a'];
  const reels = [];
  for (let i = 0; i < 30; i++) {
    const cx = (i % 6) - 2.5, cy = Math.floor(i / 6);
    const r = sign(0.42, 0.64, (g, w, h) => {
      rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#2c1821'; g.fill();
      rr(g, 12, 12, w - 24, h - 24, 12); g.fillStyle = REEL_C[i % 5]; g.fill();
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(w * 0.4, h * 0.34); g.lineTo(w * 0.66, h * 0.44); g.lineTo(w * 0.4, h * 0.54); g.fill();
      txt(g, `DAY ${i + 1}`, w / 2, h * 0.76, h * 0.11, '#ffffff');
    }, { px: 260, at: [cx * 0.5, 4.35 - cy * 0.72, -3.0], order: 1 });
    set.add(r); reels.push(r);
  }
  const thirty = sign(2.4, 0.46, pill('30 DIN = 30 REELS', '#ffd84a', '#2c1821'), { px: 260, at: [0, 4.95, -2.9], order: 2 }); set.add(thirty);
  const darr2 = sign(1.2, 0.46, pill('DARR', '#ff4d5e', '#ffffff'), { px: 260, at: [-0.9, 1.95, -0.6], order: 2 }); set.add(darr2);
  const dX = stampX(0.7, [-0.9, 1.95, -0.55]); set.add(dX);
  set.add(fx.burst({ at: [0, 3, -2.8], t0: T.reels, count: 80, speed: 3.0, gravity: 1.5, life: 1.2, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.4, mote: 0.05 }));
  set.add(plant([-3.4, 0, 1.2], 1.2)); set.add(plant([3.3, 0, 0.8], 1.0));
  const toks = [[-3.0, 3.2, -1.5, '#7c5cff'], [3.1, 3.6, -1.6, '#f08a3c'], [-2.4, 1.0, 1.6, '#3fa8a0'], [2.6, 0.9, 1.8, '#e94b6a']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -1.5], size: [8, 4, 5], count: 80, color: '#cbb8ff', mote: 0.03 }));

  set.onUpdate((t) => {
    // mountain: rises on 'lambi', full by 'pahaad', shrinks on 'chhota'
    let ms;
    if (t < 30) {
      const up = t < T.lambi ? 0.6 : 0.6 + 0.4 * easeOut((t - T.lambi) / 0.6);
      const thud = t >= T.pahaad && (t - T.pahaad) * F < 3 ? 1.07 : 1;
      const down = t < T.shrink ? 1 : 1 - 0.93 * easeInOut((t - T.shrink) / 1.0);
      ms = up * thud * down;
    } else ms = 0.07;
    M.scale.setScalar(ms);
    M.position.x = t >= T.pahaad && t < T.pahaad + 0.35 ? Math.sin(t * 70) * 0.06 : 0;
    setS(lambi, popS(t, T.lambi) * (t < 12.2 ? 1 : 0)); lambi.position.y = 3.45 + bob(t, 0.04, 0.5);
    setS(darr, popS(t, T.darr) * (t < 12.2 ? 1 : 0)); darr.position.y = 2.6 + bob(t, 0.04, 0.7, 0.3);
    setS(tiny, t < 30 ? popS(t, T.shrink + 1.0) : 0); tiny.position.y = 1.5 + bob(t, 0.03, 0.6);
    setS(bahaana, t < 30 ? popS(t, T.bahaana) : 0);
    setS(bX, t < 30 ? popS(t, T.bache) : 0);
    reels.forEach((r, i) => { setS(r, t > 30 ? popS(t, T.reels + i * 0.035) : 0); r.position.y = 4.35 - Math.floor(i / 6) * 0.72 + bob(t, 0.02, 0.5, i * 0.13); });
    setS(thirty, t > 30 ? popS(t, T.reels + 1.1) : 0);
    setS(darr2, t > 30 ? popS(t, T.baad + 0.3) : 0);
    setS(dX, t > 30 ? popS(t, T.darrNahi) : 0);
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; });
  });
  return set;
}

// ---------------------------------------------------------------- studio: the rule, the stopwatch, the streak
function studio() {
  const set = new Set3D({
    background: '#1d1640', fog: { color: '#2b2160', density: 0.02 },
    grade: { vignette: 0.3, vignetteColor: '#120a30', saturation: 1.05 },
    bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, charTint: '#f3eeff',
  });
  set.add(world.room({
    w: 6.4, h: 4.0, d: 6.4,
    wall: { map: world.tileTexture({ base: '#4b3a8a', n: 6, jitter: 0.05, line: 6 }), tile: 1.4 },
    floor: { map: world.plankTexture({ base: '#7b5638', planks: 4 }), tile: 2 },
    ceiling: { color: '#2f2462' }, open: ['front'],
  }));
  // big stopwatch on the back wall, left
  const SW = stopwatch([-0.55, 2.8, -3.0], 1.0, ['0:10', '0:25', '1:00']); set.add(SW);
  // rule pills, right of the stopwatch
  const pills = [['EK LINE', '#7ee0ff'], ['EK BAAT', '#ff8ac6'], ['EK IDEA', '#ffd84a']].map(([s, c], i) => {
    const p = sign(1.1, 0.36, pill(s, c, '#2c1821'), { px: 260, at: [0.78, 3.3 - i * 0.48, -3.1], order: 2 }); set.add(p); return p;
  });
  // streak counter (right wall)
  const NUMS = [1, 2, 3, 5, 8, 13, 19, 25, 30];
  const streak = group([3.15, 2.5, -1.0], -Math.PI / 2);
  streak.add(sign(1.7, 1.3, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 22); g.fillStyle = '#1b1530'; g.fill(); g.lineWidth = 8; g.strokeStyle = '#ffcf4a'; g.stroke();
    txt(g, 'STREAK', w / 2, h * 0.17, h * 0.13, '#ffd84a'); txt(g, 'DIN', w / 2, h * 0.84, h * 0.12, '#cbbcff');
  }, { px: 260 }));
  const nums = NUMS.map((n) => { const q = sign(1.2, 0.6, (g, w, h) => txt(g, String(n), w / 2, h / 2, h * 0.9, '#ffffff', { stroke: '#e94b6a', sw: 10 }), { px: 260, at: [0, 0.02, 0.01], order: 2 }); streak.add(q); return q; });
  set.add(streak);
  // tripod + phone (no ring light)
  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.015, 0.015, 1.4, [Math.sin(a) * 0.22, 0.68, 0.9 + Math.cos(a) * 0.22], '#2c1821', 8); leg.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); set.add(leg); }
  set.add(cyl(0.02, 0.02, 0.2, [0, 1.42, 0.9], '#2c1821', 8));
  set.add(world.box({ size: [0.3, 0.56, 0.03], at: [0, 1.62, 0.9], color: '#1c1a26' }));
  const rec = ball(0.035, [0.1, 1.86, 0.92], world.glow({ color: '#ff3040', intensity: 2.4 })); set.add(rec);
  set.add(world.spot({ from: [0, 3.9, 0.0], to: [0, 0, -0.9], color: '#ffe6c0', intensity: 0.5, angle: 40, penumbra: 0.6 }));
  set.add(world.ambient({ sky: '#e0d8ff', ground: '#5a4a9a', intensity: 0.55 }));
  set.add(plant([2.4, 0, -2.5], 1.1)); set.add(plant([-2.5, 0, 1.9], 1.2)); set.add(plant([-2.6, 0, -2.4], 0.9));
  set.add(fx.dust({ center: [0, 2, -1], size: [3, 3, 3], count: 60, color: '#efe6ff', mote: 0.026 }));
  // bubbles
  const atak = sign(0.85, 0.6, bub('#e2def0', 'ATAK...?', '#2c1821'), { px: 300, at: [-0.45, 2.35, -0.4], rot: [0, 0.6, 0], order: 3 });
  const ok = sign(0.95, 0.6, bub('#2fd16f', 'CHALEGA ✓', '#ffffff'), { px: 300, at: [0.3, 2.35, -0.4], rot: [0, 0.6, 0], order: 3 });
  set.add(atak); set.add(ok);
  set.add(fx.burst({ at: [-0.55, 2.8, -2.8], t0: T.second2, count: 40, speed: 2.2, gravity: 2, life: 0.8, color: '#a8ffc8', dir: [0, 0.4, 1], cone: 1.2, mote: 0.045 }));
  set.add(fx.burst({ at: [3.0, 2.5, -1.0], t0: T.tees + 0.6, count: 40, speed: 2.2, gravity: 2, life: 0.8, color: '#ffb36a', dir: [-1, 0.4, 0], cone: 1.2, mote: 0.045 }));

  set.onUpdate((t) => {
    rec.visible = Math.floor(t * 2) % 2 === 0;
    // stopwatch: 0 -> 10 s during the rule; then 10 -> 25 -> 60 in the streak part
    let sec, ri;
    if (t < 26) { sec = Math.min(10, Math.max(0, (t - T.second2) * 6)); ri = 0; } else if (t < T.zyada) { sec = 10; ri = 0; } else if (t < T.ekMin) { sec = 10 + 15 * easeOut((t - T.zyada) / 0.8); ri = 1; } else { sec = 25 + 35 * easeOut((t - T.ekMin) / 0.8); ri = 2; }
    SW.userData.hand.rotation.z = -sec * (Math.PI * 2 / 60);
    SW.userData.reads.forEach((q, i) => { q.visible = i === ri; });
    SW.scale.setScalar(1.0 * (1 + 0.08 * Math.max(ping(t, T.second2, 0.15), ping(t, T.zyada, 0.15), ping(t, T.ekMin, 0.15))));
    pills.forEach((p, i) => { setS(p, t < 26 ? popS(t, [T.line, T.baat, T.idea][i]) : 0); p.position.y = 3.3 - i * 0.48 + bob(t, 0.02, 0.5, i * 0.3); });
    // streak counts up from 'tees' over ~1.2 s
    const k = t < T.tees ? -1 : Math.min(NUMS.length - 1, Math.floor((t - T.tees) / 0.14));
    nums.forEach((q, i) => { q.visible = t > 26 && i === Math.max(0, k); });
    setS(atak, popS(t, T.atak) * (t < T.chalega ? 1 : 0));
    setS(ok, popS(t, T.chalega) * (t < 26 ? 1 : 0));
    [atak, ok].forEach((b, i) => { b.position.y = 2.35 + bob(t, 0.03, 0.8, i * 0.4); });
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
  const fl = world.quad({ size: [40, 40], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: (() => { const tx = world.tileTexture({ base: '#2a1d66', grout: '#6a55e6', n: 4, line: 4 }); tx.repeat.set(20, 20); return tx; })() }) });
  fl.receiveShadow = true; set.add(fl);
  set.add(world.sun({ from: [-4, 8, 6], to: [0, 0, 0], color: '#e8e0ff', intensity: 0.35, area: 10 }));
  set.add(world.ambient({ sky: '#d8d0ff', ground: '#3a2a8a', intensity: 0.6 }));
  const PH = group([0, 2.35, -1.6]);
  PH.add(world.box({ size: [2.15, 4.25, 0.2], color: '#1a1726' }));
  const edge = world.glow({ color: '#8b6cff', intensity: 1.6 });
  [[0, 2.13, 2.2, 0.04], [0, -2.13, 2.2, 0.04], [1.08, 0, 0.04, 4.3], [-1.08, 0, 0.04, 4.3]].forEach(([x, y, w, h]) => PH.add(world.box({ size: [w, h, 0.22], at: [x, y, 0], material: edge, shadow: false })));
  const header = (g, w, h) => { g.fillStyle = '#0f0b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c5cff'; g.fillRect(0, 0, w, h * 0.1); txt(g, 'ShifuCut', w / 2, h * 0.055, h * 0.05, '#ffffff'); };
  const screens = [
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'CLIP', w / 2, h * 0.4, h * 0.06, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#cbbcff'); },
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#3b2a8a'); gr.addColorStop(1, '#f08a3c'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.36, w * 0.15, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); g.fillStyle = '#f08a3c'; rr(g, w * 0.32, h * 0.44, w * 0.36, h * 0.2, 60); g.fill(); g.stroke(); },
  ].map((d) => { const q = sign(1.92, 3.95, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  const cap = sign(1.6, 0.36, pill('Ek line, ek idea', '#2c1821', '#ffd84a'), { px: 260, at: [0, 0.65, 0.12], order: 2 }); PH.add(cap);
  set.add(PH);
  // timeline strip: clip with an empty grey part that gets cut
  const TL = group([0, 3.65, -1.35]);
  TL.add(world.box({ size: [3.2, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => { const g2 = new THREE.Group(); g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.42, '#ffffff'); }, { px: 300, at: [0, 0, 0.04], order: 1 })); TL.add(g2); return g2; };
  const g1 = seg(1.0, '#2fd16f', 'BAAT'), gap = seg(0.9, '#7a7690', 'KHAALI'), g2b = seg(1.0, '#2fd16f', 'IDEA');
  set.add(TL);
  set.add(fx.burst({ at: [0, 3.65, -1.2], t0: T.kat, count: 26, speed: 2.2, gravity: 4, life: 0.6, color: '#d0cce0', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 }));
  set.add(fx.burst({ at: [0, 3.2, -1.3], t0: T.shifu + 0.4, count: 50, speed: 2.6, gravity: 1.5, life: 0.9, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));
  // flying clip card
  const fly = sign(0.55, 0.8, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#2c1821'; g.fill(); rr(g, 12, 12, w - 24, h - 24, 12); g.fillStyle = '#3fa8a0'; g.fill(); txt(g, '10s', w / 2, h * 0.45, h * 0.22, '#ffffff'); txt(g, 'CLIP', w / 2, h * 0.72, h * 0.12, '#ffffff'); }, { px: 300, order: 2 });
  set.add(fly);
  const toks = [[-0.6, 3.9, 1.2, '#7c5cff'], [2.1, 3.4, 1.2, '#f08a3c'], [-1.6, 0.5, 2.2, '#3fa8a0'], [1.6, 0.5, 2.4, '#e94b6a']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    const si = t < T.shifu + 0.4 ? 0 : 1;
    screens.forEach((q, i) => { q.visible = i === si; });
    setS(cap, popS(t, T.caps)); cap.position.y = 0.65 + bob(t, 0.02, 0.6);
    // timeline: grey gap pops out on 'kat' and the greens close up
    const k = easeOut((t - T.kat) / 0.4);
    g1.position.x = -0.95 + 0.45 * k; g2b.position.x = 0.95 - 0.45 * k;
    gap.position.x = 0; setS(gap, outS(t, T.kat) * (t >= T.khaali && (t - T.khaali) * F < 3 ? 1.15 : 1));
    gap.position.y = t >= T.khaali && t < T.kat ? Math.sin(t * 40) * 0.015 : 0;
    // clip flies from the creator into the phone
    const t0 = T.shifu - 0.1, u = clamp01((t - t0) / 0.5), e = u * u;
    fly.visible = t < T.shifu + 0.4;
    const a = [1.5, 2.4, 0.3], b = [0, 2.8, -1.4];
    fly.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + Math.sin(u * Math.PI) * 0.5 + (t < t0 ? bob(t, 0.04, 0.8) : 0), a[2] + (b[2] - a[2]) * e);
    fly.scale.setScalar(1 - 0.5 * e); fly.rotation.z = (1 - u) * 0.3;
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; });
  });
  return set;
}

// ---------------------------------------------------------------- the video
export default defineVideo({
  cast: {
    creator: {
      body: { color: '#3fa8a0', pattern: 'stripes', accent: '#fff3e0' },
      hair: { style: 'bowl', color: '#24181c' },
      expr: 'neutral',
    },
  },
  props: {
    phone: () => {
      const g = new THREE.Group();
      g.add(world.box({ size: [0.13, 0.24, 0.025], at: [0, 0.1, 0.02], color: '#1c1a26' }));
      g.add(world.quad({ size: [0.11, 0.21], at: [0, 0.1, 0.034], material: world.glow({ color: '#9fd8ff', intensity: 1.2 }) }));
      return world.outlineProp(g, { width: 0.008 });
    },
  },
  sets: { night: bedroom, fear: fearPlain, studio, app: appSpace },

  shots: [
    { // 0.0 Raat das baj ke das minute pe, sirf das second bolna.
      id: 'open', set: 'night', start: 0,
      camera: [
        orbit({ t: 0, target: [1.2, 2.1, -2.2], dist: 4.6, yaw: -8, pitch: 2, fov: 58, push: 0.06, arc: 2 }),
        orbit({ t: 2.6, frames: 10, target: [1.7, 2.2, -2.2], dist: 5.0, yaw: -14, pitch: 4, push: 0.04, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [0.9, 0, -1.2], face: 10,
          track: [
            { t: 0, pose: ['pointUp', { headTurn: 30 }], expr: 'smug' },
            { t: T.second1, pose: ['point', { headTurn: 40 }], expr: 'excited' },
          ],
        },
      },
    },
    { // 4.36 Aur phir dekhna kya hota hai.
      id: 'dekhna', set: 'night', start: 4.36, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 4.2, target: [0.5, 1.7, -1.1], dist: 3.0, yaw: 18, pitch: 3, fov: 58, push: 0.05, arc: 2 })],
      actors: {
        creator: {
          at: [0.6, 0, -1.2], face: 0,
          track: [
            { t: 4.2, pose: ['think', { headTilt: -8 }], expr: 'smug' },
            { t: 5.4, pose: 'hips', expr: 'happy' },
          ],
          talk: [[4.36, 6.16]],
        },
      },
    },
    { // 6.73 Lambi video ka darr sabko hota hai. Ek minute bolna bhi pahaad lagta hai.
      id: 'pahaad', set: 'fear', start: 6.73, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 6.5, target: [0.2, 2.2, -1.5], dist: 6.4, yaw: 14, pitch: -4, fov: 58, push: 0.04, arc: 2 }),
        orbit({ t: 9.4, frames: 12, target: [0.3, 2.6, -2.0], dist: 6.8, yaw: 22, pitch: -8, push: 0.04, arc: -2 }),
      ],
      actors: {
        creator: {
          at: [1.4, 0, 0.6], face: -30,
          track: [
            { t: 6.5, pose: ['stand', { headTurn: -30 }], expr: 'worried' },
            { t: T.darr, pose: 'shock', expr: 'surprised' },
            { t: T.minute, pose: ['beg', { headTurn: -20 }], expr: 'worried' },
            { t: T.pahaad, pose: 'cower', expr: 'dead' },
          ],
        },
      },
    },
    { // 11.76 Isliye chhota shuru karo. Itna chhota ki bahaana hi na bache.
      id: 'chhota', set: 'fear', start: 11.76, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 11.62, target: [0.3, 2.3, -1.8], dist: 6.6, yaw: 8, pitch: -2, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 13.6, frames: 12, target: [0.3, 1.9, -1.4], dist: 5.4, yaw: 6, pitch: 5, push: 0.04, arc: 1.8 }),
      ],
      actors: {
        creator: {
          at: [1.0, 0, 0.3], face: -30,
          track: [
            { t: 11.62, pose: 'cower', expr: 'worried' },
            { t: T.chhota, pose: ['pointFwd', { headTurn: -30 }], expr: 'surprised' },
            { t: T.itna, pose: ['hips', { headTurn: -30 }], expr: 'smug' },
            { t: T.bache, pose: 'push', expr: 'angry' },
          ],
        },
      },
    },
    { // 16.4 Das baj ke das pe, das second. Ek line, ek baat, ek idea.
      id: 'rule', set: 'studio', start: 16.4, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 16.25, target: [-0.3, 2.4, -2.4], dist: 4.4, yaw: 4, pitch: 2, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 19.2, frames: 12, target: [0.15, 2.4, -2.4], dist: 4.6, yaw: -4, pitch: 2, push: 0.04, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [0.2, 0, -1.6], face: 15,
          track: [
            { t: 16.25, pose: ['pointUp', { headTurn: 20 }], expr: 'excited' },
            { t: T.second2, pose: ['point', { headTurn: -40 }], expr: 'happy' },
            { t: T.line, pose: ['point', { headTurn: 40 }], expr: 'smug' },
            { t: T.idea, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 22.1 Atak gaye? Chalega.
      id: 'atak', set: 'studio', start: 22.1, transition: { type: 'dissolve', frames: 6 },
      camera: [orbit({ t: 21.95, target: [0, 1.9, -0.7], dist: 3.2, yaw: 34, pitch: 2, fov: 58, push: 0.045, arc: -1.6 })],
      actors: {
        creator: {
          at: [0, 0, -0.9], face: 0,
          track: [
            { t: 21.95, pose: ['think', { headTilt: -8 }], expr: 'worried' },
            { t: T.chalega, pose: 'shrug', expr: 'happy' },
          ],
        },
      },
    },
    { // 23.98 Phir woh clip ShifuCut pe daal do. Captions lag jaate hain, khaali hissa kat jaata hai.
      id: 'app', set: 'app', start: 23.98, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 23.85, target: [0.4, 2.3, -1.0], dist: 5.6, yaw: 14, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 27.6, frames: 12, target: [0, 3.1, -0.8], dist: 4.4, yaw: -4, pitch: 2, push: 0.04, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [1.5, 0, -0.1], face: -35,
          track: [
            { t: 23.85, pose: ['holdUp', { headTurn: -25 }], expr: 'excited' },
            { t: T.shifu, pose: ['point', { headTurn: -25 }], expr: 'happy' },
            { t: T.kat, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 29.71 Aur yeh tees din karo. Kisi din das second, das second se zyada ho jaayenge. Kisi din ek minute.
      id: 'streak', set: 'studio', start: 29.71, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 29.5, target: [2.4, 2.2, -1.0], dist: 3.8, yaw: -50, pitch: 2, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 31.5, frames: 12, target: [-0.6, 2.5, -2.4], dist: 4.2, yaw: 10, pitch: 2, push: 0.05, arc: 1.8 }),
      ],
      actors: {
        creator: {
          at: [0.9, 0, -1.3], face: 30,
          track: [
            { t: 29.5, pose: ['pointUp', { headTurn: 30 }], expr: 'excited' },
            { t: T.kisi, pose: ['point', { headTurn: -50 }], expr: 'happy' },
            { t: T.zyada, pose: ['shock', { headTurn: -30 }], expr: 'surprised' },
            { t: T.ekMin, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 36.5 Aur tees din baad... tumhare paas tees reels hongi, aur bolne ka darr nahi.
      id: 'baad', set: 'fear', start: 36.5, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 36.35, target: [0.3, 2.4, -1.6], dist: 6.6, yaw: 10, pitch: 0, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 40.3, frames: 12, target: [0.0, 2.0, -0.4], dist: 4.6, yaw: 4, pitch: 3, push: 0.04, arc: 1.8 }),
      ],
      actors: {
        creator: {
          at: [0.8, 0, 0.6], face: -25,
          track: [
            { t: 36.35, pose: ['hips', { headTurn: 20 }], expr: 'smug' },
            { t: T.reels, pose: 'armsUp', expr: 'excited' },
            { t: T.darrNahi, pose: ['crossed', { headTurn: -30 }], expr: 'smug' },
          ],
        },
      },
    },
    { // 42.22 Das baj ke das, das second.
      id: 'outro', set: 'night', start: 42.22, transition: { type: 'dissolve', frames: 10 },
      camera: [orbit({ t: 42.1, target: [1.6, 2.2, -2.3], dist: 5.0, yaw: -12, pitch: 2, fov: 58, push: 0.05, arc: 2 })],
      actors: {
        creator: {
          at: [0.9, 0, -1.2], face: 10,
          track: [
            { t: 42.1, pose: ['pointUp', { headTurn: 30 }], expr: 'smug' },
            { t: T.second3, pose: ['point', { headTurn: 40 }], expr: 'excited' },
          ],
        },
      },
    },
    { // 44.72 Yeh video save kar lo ... comment mein 10SEC likho.
      id: 'cta', set: 'night', start: 44.72, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 44.6, target: [0.0, 2.0, -1.3], dist: 4.2, yaw: 6, pitch: 2, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.keyword - 0.3, frames: 10, target: [-1.3, 2.9, -2.6], dist: 5.2, yaw: 4, pitch: -3, push: 0.06, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.4, 0, -0.6], face: -5,
          track: [
            { t: 44.6, pose: 'pointFwd', expr: 'happy' },
            { t: T.save, pose: ['mirror', 'pointUp'], expr: 'excited' },
            { t: 47.4, pose: 'pointFwd', expr: 'smug' },
            { t: T.keyword, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
  ],

  fx: [
    fx.flash({ t: T.pahaad, frames: 3, strength: 0.25, bloom: 0.4, color: '#e0d8ff' }),
    fx.flash({ t: T.reels, frames: 4, strength: 0.3, bloom: 0.5, color: '#fff2c0' }),
    fx.flash({ t: T.keyword, frames: 4, strength: 0.4, bloom: 0.6, color: '#ffe6b0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 6.7, gainDb: -5 }, { t: 11.76, gainDb: 0 }, { t: T.reels, gainDb: 0 }] },
    sfx: [
      { t: 0.1, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.das1, file: 'audio/click.wav', peakDb: -22 },
      { t: T.second1, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.dekhna, file: 'audio/bubble.wav', peakDb: -22 },
      { t: 6.6, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.darr, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.pahaad, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.shrink, file: 'audio/poof.wav', peakDb: -18 },
      { t: T.shrink + 1.0, file: 'audio/sparkle.wav', peakDb: -21 },
      { t: T.bahaana, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.bache, file: 'audio/punch.wav', peakDb: -15 },
      { t: 16.25, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.second2, file: 'audio/ding.wav', peakDb: -19 },
      { t: T.line, file: 'audio/pop.wav', peakDb: -23 },
      { t: T.baat, file: 'audio/pop.wav', peakDb: -23 },
      { t: T.idea, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.atak, file: 'audio/bubble.wav', peakDb: -21 },
      { t: T.chalega, file: 'audio/ding.wav', peakDb: -21 },
      { t: 23.85, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.shifu + 0.4, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.caps, file: 'audio/bubble.wav', peakDb: -23 },
      { t: T.kat, file: 'audio/snip.wav', peakDb: -18 },
      { t: 29.5, file: 'audio/whoosh.wav', peakDb: -19 },
      { t: T.tees, file: 'audio/click.wav', peakDb: -22 },
      { t: T.tees + 1.2, file: 'audio/bell.wav', peakDb: -21 },
      { t: T.zyada, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.ekMin, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: 36.35, file: 'audio/whoosh.wav', peakDb: -19 },
      { t: T.reels, file: 'audio/hit.wav', peakDb: -13 },
      { t: T.darrNahi, file: 'audio/punch.wav', peakDb: -15 },
      { t: 42.1, file: 'audio/swoosh.wav', peakDb: -21 },
      { t: T.second3, file: 'audio/ding.wav', peakDb: -20 },
      { t: T.save, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.keyword, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
