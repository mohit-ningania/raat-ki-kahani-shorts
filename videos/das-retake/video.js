// #12 "10 retakes ka jaal" (Galti mat karna). Voiceover: ElevenLabs Rudra, 48.0 s.
import { defineVideo, Set3D, world, fx, orbit, THREE } from 'acs';

// ---------------------------------------------------------------- word times (from words.json)
const T = {
  pehla: 3.07, galti1: 4.28, doosra: 5.22, galti2: 6.57, paanch: 7.55, thak: 9.08,
  dasva: 10.47, pehchaan: 12.16,
  har: 13.54, conf: 14.57, girta: 16.05,
  ek: 18.23, ekTake: 19.32, ruke: 20.54,
  galti3: 21.31, dobara: 22.46, aage: 24.0, camera: 24.87, band: 25.14,
  lamba: 27.09, shifu: 27.95,
  pakad: 30.95, kaat: 32.58, umm: 33.89, gayab: 35.1,
  reel: 36.6, das: 37.95, behtar: 38.95,
  tum: 40.75, thake: 42.01,
  save: 43.87, retake: 46.55,
};

// ---------------------------------------------------------------- pure helpers (functions of t)
const F = 30;
const popS = (t, t0) => { if (t < t0) return 0; const u = (t - t0) * F; return u < 1 ? 0.55 : u < 2 ? 1.18 : u < 3 ? 0.96 : 1; };
const outS = (t, t1) => { if (t < t1) return 1; const u = (t - t1) * F; return u < 1 ? 1.2 : u < 2 ? 0.45 : 0; };
const bob = (t, a = 0.03, f = 0.6, ph = 0) => Math.sin((t * f + ph) * Math.PI * 2) * a;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const setS = (o, s) => { o.scale.setScalar(Math.max(1e-4, s)); o.visible = s > 0.001; };

// ---------------------------------------------------------------- canvas drawing helpers (page only)
const FONT = 'Arial, Helvetica, sans-serif';
const INK = '#2c1821';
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
function stampX(size, at, order = 3) {
  return sign(size, size, (g, w, h) => {
    g.lineCap = 'round'; g.strokeStyle = INK; g.lineWidth = w * 0.2;
    g.beginPath(); g.moveTo(w * 0.15, h * 0.15); g.lineTo(w * 0.85, h * 0.85); g.moveTo(w * 0.85, h * 0.15); g.lineTo(w * 0.15, h * 0.85); g.stroke();
    g.strokeStyle = '#ff3b3b'; g.lineWidth = w * 0.13; g.stroke();
  }, { px: 200, at, order });
}
// a clapperboard slab (3D box + printed front), numbered
const CLAP_C = ['#2fb8a8', '#f2b33d', '#e94b6a', '#7c5cff', '#3fa8e0', '#ff8a3c', '#2fd16f', '#ff5aa8', '#ffd84a', '#ff4d5e'];
function clapper(n, w = 0.9) {
  const g = new THREE.Group(); const h = w * 0.22;
  g.add(world.box({ size: [w, h, w * 0.7], color: CLAP_C[(n - 1) % 10] }));
  g.add(sign(w * 0.98, h * 0.9, (c, W, H) => {
    c.fillStyle = INK; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#fdf7ec' : INK; c.fillRect(i * W / 8, 0, W / 8, H * 0.32); }
    txt(c, `TAKE ${n}`, W / 2, H * 0.66, H * 0.46, '#fdf7ec');
  }, { px: 300, at: [0, 0, w * 0.35 + 0.006] }));
  return g;
}

// ---------------------------------------------------------------- the film stage (stack of 10 + counter + confidence)
function stage() {
  const set = new Set3D({
    background: '#0f2a30', fog: { color: '#14373e', density: 0.022 },
    grade: { vignette: 0.34, vignetteColor: '#06161a', saturation: 1.05 },
    bloom: { strength: 0.75, radius: 0.5, threshold: 1.0 }, charTint: '#eefcff',
  });
  set.add(world.room({
    w: 8, h: 4.6, d: 8,
    wall: { map: world.brickTexture({ base: '#2d6670', cols: 3, rows: 8, jitter: 0.04 }), tile: 2.2 },
    floor: { map: world.tileTexture({ base: '#d9cbb0', grout: '#8a7a62', n: 4, line: 5 }), tile: 2 },
    ceiling: { color: '#1b3d44' }, open: ['front'],
  }));
  // ---- the stack of 10 clappers (left)
  const SX = -1.75, SZ = -1.3, SH = 0.2;
  const stack = [];
  for (let i = 0; i < 10; i++) {
    const c = clapper(i + 1, 1.0); set.add(c);
    const seed = Math.sin(i * 12.9898) * 43758.5453; const r = seed - Math.floor(seed);
    stack.push({ c, i, r, home: [SX + (r - 0.5) * 0.14, SH * 0.5 + i * SH + 0.02, SZ], ry: (r - 0.5) * 0.4 });
  }
  set.add(fx.burst({ at: [SX, 1.4, SZ], t0: T.ek, count: 60, speed: 3.0, gravity: 4, life: 0.9, color: '#ffe9a8', dir: [0, 1, 0.4], cone: 1.4, mote: 0.05 }));
  // ---- flip counter on the back wall
  const CNT = group([0.9, 3.3, -3.95]);
  CNT.add(world.box({ size: [2.3, 1.05, 0.08], color: '#111b22' }));
  const cntLabels = [['1', '#2fd16f'], ['2', '#b6e04a'], ['5', '#f2b33d'], ['10', '#ff4d5e'], ['1', '#2fd16f']].map(([s, col]) => {
    const q = sign(2.2, 0.95, (g, w, h) => {
      txt(g, 'RETAKE #', w * 0.05, h * 0.5, h * 0.3, '#9fd8d2', { align: 'left' });
      rr(g, w * 0.56, h * 0.1, w * 0.4, h * 0.8, 16); g.fillStyle = '#1e2a33'; g.fill();
      g.fillStyle = '#0b1116'; g.fillRect(w * 0.56, h * 0.49, w * 0.4, 4);
      txt(g, s, w * 0.76, h * 0.52, h * 0.62, col);
    }, { px: 260, at: [0, 0, 0.05], glowI: 1.15, order: 1 });
    CNT.add(q); return q;
  });
  set.add(CNT);
  // galti X marks under the counter
  const xs = [0, 1].map((i) => { const x = stampX(0.42, [0.5 + i * 0.5, 2.5, -3.9]); set.add(x); return x; });
  // ---- monitor showing a blurred, unrecognisable face
  const MON = group([1.65, 0, -1.4], -0.35);
  MON.add(cyl(0.04, 0.04, 1.6, [0, 0.8, 0], INK, 8));
  MON.add(world.box({ size: [1.2, 0.8, 0.08], at: [0, 1.95, 0], color: '#1a1726' }));
  const monBlur = sign(1.1, 0.7, (g, w, h) => {
    g.fillStyle = '#2b3b52'; g.fillRect(0, 0, w, h);
    g.filter = 'blur(10px)'; g.fillStyle = '#f08a3c'; g.beginPath(); g.ellipse(w / 2, h * 0.95, w * 0.22, h * 0.32, 0, 0, 7); g.fill();
    g.fillStyle = '#e6c0a0'; g.beginPath(); g.arc(w / 2, h * 0.45, h * 0.24, 0, 7); g.fill(); g.filter = 'none';
    txt(g, '?', w / 2, h * 0.45, h * 0.5, '#ffffff', { stroke: INK, sw: 10 });
  }, { px: 260, at: [0, 1.95, 0.045], glowI: 1.0, order: 1 });
  const monOk = sign(1.1, 0.7, (g, w, h) => {
    g.fillStyle = '#ffcf8a'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#f08a3c'; g.beginPath(); g.ellipse(w / 2, h * 0.95, w * 0.22, h * 0.32, 0, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke();
    g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.45, h * 0.24, 0, 7); g.fill(); g.stroke();
    g.fillStyle = INK; g.beginPath(); g.arc(w * 0.46, h * 0.42, 5, 0, 7); g.arc(w * 0.54, h * 0.42, 5, 0, 7); g.fill();
    g.beginPath(); g.lineWidth = 5; g.arc(w / 2, h * 0.48, h * 0.09, 0.2, Math.PI - 0.2); g.stroke();
    txt(g, 'YEH TUM HO', w / 2, h * 0.1, h * 0.12, INK);
  }, { px: 260, at: [0, 1.95, 0.046], glowI: 1.0, order: 2 });
  MON.add(monBlur); MON.add(monOk);
  set.add(MON);
  // speech bubble "KAUN?"
  const kaun = sign(1.0, 0.66, (g, w, h) => {
    g.fillStyle = INK; rr(g, 6, 6, w - 12, h * 0.75, 40); g.fill(); g.beginPath(); g.moveTo(w * 0.62, h * 0.7); g.lineTo(w * 0.78, h * 0.97); g.lineTo(w * 0.42, h * 0.75); g.fill();
    g.fillStyle = '#fdf7ec'; rr(g, 16, 16, w - 32, h * 0.75 - 20, 32); g.fill(); txt(g, 'YEH KAUN?', w / 2, h * 0.41, h * 0.2, INK);
  }, { px: 300, at: [1.0, 3.0, -1.2], order: 2 });
  set.add(kaun);
  // ---- confidence meter (right)
  const CM = group([-0.6, 1.95, -2.5], 0);
  CM.add(sign(0.9, 2.0, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 26); g.fillStyle = '#111b22'; g.fill();
    txt(g, 'CONFIDENCE', w / 2, h * 0.06, h * 0.045, '#ffd84a');
  }, { px: 240 }));
  const CC = ['#ff4d5e', '#ff8a3c', '#f2b33d', '#b6e04a', '#2fd16f'];
  const segs = CC.map((c, i) => { const q = world.quad({ size: [0.6, 0.27], at: [0, -0.78 + i * 0.33, 0.01], material: world.glow({ color: c, intensity: 1.3 }) }); q.renderOrder = 2; CM.add(q); return q; });
  const arrow = sign(0.5, 0.5, (g, w, h) => { g.fillStyle = INK; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.5); g.lineTo(w * 0.98, h * 0.5); g.lineTo(w / 2, h * 0.98); g.lineTo(w * 0.02, h * 0.5); g.lineTo(w * 0.2, h * 0.5); g.closePath(); g.fill(); g.fillStyle = '#ff4d5e'; g.beginPath(); g.moveTo(w * 0.28, h * 0.17); g.lineTo(w * 0.72, h * 0.17); g.lineTo(w * 0.72, h * 0.56); g.lineTo(w * 0.86, h * 0.56); g.lineTo(w / 2, h * 0.88); g.lineTo(w * 0.14, h * 0.56); g.lineTo(w * 0.28, h * 0.56); g.closePath(); g.fill(); }, { px: 240, at: [-0.7, 0.3, 0.05], order: 3 });
  CM.add(arrow);
  set.add(CM);
  // ---- camera on tripod with a softbox (no ring light)
  const CAMX = 2.9, CAMZ = 0.7;
  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.015, 0.015, 1.4, [CAMX + Math.sin(a) * 0.22, 0.68, CAMZ + Math.cos(a) * 0.22], INK, 8); leg.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); set.add(leg); }
  set.add(world.box({ size: [0.36, 0.26, 0.42], at: [CAMX, 1.5, CAMZ], color: '#1c1a26' }));
  { const lens = cyl(0.09, 0.09, 0.2, [CAMX, 1.5, CAMZ - 0.28], '#3a3550', 16); lens.rotation.x = Math.PI / 2; set.add(lens); }
  const rec = ball(0.035, [CAMX + 0.12, 1.68, CAMZ - 0.1], world.glow({ color: '#ff3040', intensity: 2.4 })); set.add(rec);
  set.add(world.spot({ from: [-2.5, 3.6, 2.0], to: [-0.5, 0.8, -1.2], color: '#fff1e0', intensity: 0.45, angle: 45, penumbra: 0.7 }));
  set.add(world.spot({ from: [2.0, 4.2, 0.5], to: [0.3, 0, -1.2], color: '#ffe0b8', intensity: 0.35, angle: 40, penumbra: 0.6 }));
  set.add(fx.lightCone({ at: [-1.75, 4.4, -1.3], length: 4.3, radius: 1.3, color: '#9ff0e8', opacity: 0.16 }));
  const amb = world.ambient({ sky: '#d8fff8', ground: '#2a5a60', intensity: 0.55 }); set.add(amb);
  set.add(plant([3.2, 0, -2.9], 1.2));
  set.add(plant([-3.3, 0, 1.6], 1.0));
  set.add(world.box({ size: [0.6, 0.6, 0.6], at: [3.1, 0.3, 1.4], color: '#c9553d' }));
  set.add(world.box({ size: [0.5, 0.5, 0.5], at: [3.0, 0.85, 1.4], color: '#e46a4f' }));
  set.add(fx.dust({ center: [0, 2, -1], size: [6, 3, 4], count: 60, color: '#d8fff8', mote: 0.025 }));
  // zzz (tired)
  const zzz = sign(0.7, 0.5, (g, w, h) => { txt(g, 'z', w * 0.25, h * 0.75, h * 0.35, '#9fd8ff', { stroke: INK, sw: 8 }); txt(g, 'z', w * 0.5, h * 0.5, h * 0.45, '#9fd8ff', { stroke: INK, sw: 8 }); txt(g, 'Z', w * 0.78, h * 0.25, h * 0.55, '#9fd8ff', { stroke: INK, sw: 8 }); }, { px: 240, at: [0, 2.35, -0.6], order: 2 });
  set.add(zzz);
  // ONE TAKE trophy card for the collapse
  const one = group([SX, 2.0, SZ + 0.2]);
  one.add(clapper(1, 1.1));
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.035, 10, 48), world.glow({ color: '#ffd84a', intensity: 2.0 }));
  halo.position.z = -0.45; one.add(halo);
  set.add(one);
  // bookmark + neon (CTA)
  const bookmark = group([1.25, 2.6, -0.4]);
  bookmark.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = INK; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, INK);
  }, { px: 300 }));
  set.add(bookmark);
  const neonOff = sign(2.3, 0.55, (g, w, h) => txt(g, 'RETAKE', w / 2, h / 2, h * 0.7, '#3a6a6a', { stroke: INK, sw: 6 }), { at: [-1.5, 3.75, -3.94], order: 1 });
  const neonOn = sign(2.3, 0.55, (g, w, h) => txt(g, 'RETAKE', w / 2, h / 2, h * 0.7, '#ffffff'), { at: [-1.5, 3.75, -3.93], glowI: 2.3, color: '#ff5aa8', order: 2 });
  set.add(neonOff); set.add(neonOn);
  set.add(fx.burst({ at: [-1.5, 3.6, -3.6], t0: T.retake, count: 50, speed: 2.4, gravity: 1.5, life: 1.0, color: '#ffb3e0', dir: [0, 0, 1], cone: 1.3, mote: 0.05 }));

  set.onUpdate((t) => {
    // counter state
    const ci = t < T.doosra ? 0 : t < T.paanch ? 1 : t < T.dasva ? 2 : t < T.ek ? 3 : 4;
    const flip = (t0) => t >= t0 && (t - t0) * F < 2;
    cntLabels.forEach((q, i) => { q.visible = i === ci; q.scale.y = flip([0, T.doosra, T.paanch, T.dasva, T.ek][i]) ? 0.4 : 1; });
    setS(xs[0], popS(t, T.galti1) * (t < T.dasva ? 1 : 0));
    setS(xs[1], popS(t, T.galti2) * (t < T.dasva ? 1 : 0));
    // stack: grows with the count until the collapse, then scatters
    const shown = t < T.pehla ? 10 : ci === 0 ? 1 : ci === 1 ? 2 : ci === 2 ? 5 : 10;
    const kc = t - T.ek;
    stack.forEach(({ c, i, r, home, ry }) => {
      if (kc < 0) {
        c.visible = i < shown;
        const wob = i * 0.012 * Math.sin(t * 2.2 + 0.3) * (shown >= 10 ? 1 : 0.3);
        c.position.set(home[0] + wob * i * 0.6, home[1], home[2]); c.rotation.set(0, ry, wob);
        if (i === shown - 1 && t > 3) { const dt = (t - [T.pehla, T.pehla, T.doosra, T.paanch, T.dasva][Math.min(ci + 1, 4)]) * F; if (dt >= 0 && dt < 3) c.position.y += [0.3, 0.12, 0.04][Math.floor(dt)]; }
      } else {
        const ang = (r - 0.5) * 5 + i * 0.6, sp = 1.4 + r * 1.6;
        const vx = Math.cos(ang) * sp, vz = Math.sin(ang) * sp * 0.4 + 0.6, vy = 2.0 + r * 1.5;
        const y = home[1] + vy * kc - 4.9 * kc * kc;
        c.visible = kc < 1.2 && y > -0.2;
        c.position.set(home[0] + vx * kc, Math.max(0.1, y), home[2] + vz * kc);
        c.rotation.set(kc * (3 + r * 4), ry + kc * 2, kc * (2 - r * 4));
      }
    });
    // the one take
    setS(one, popS(t, T.ek + 0.25) * (t < 21.0 ? 1 : 0));
    one.position.y = 2.0 + bob(t, 0.06, 0.5); one.rotation.y = Math.sin(t * 1.3) * 0.25;
    halo.material.color.set('#ffd84a').multiplyScalar(1.6 + 0.4 * Math.sin(t * 4));
    // monitor
    monBlur.visible = t < 20; monOk.visible = t >= 20;
    setS(kaun, popS(t, T.pehchaan) * (t < 13.4 ? 1 : 0)); kaun.position.y = 3.0 + bob(t, 0.03, 0.8);
    // confidence steps down word by word
    const lvl = t < T.har ? 5 : t < T.conf ? 4 : t < T.girta - 0.5 ? 3 : t < T.girta ? 2 : t < T.ek ? 1 : 5;
    segs.forEach((q, i) => { q.visible = i < lvl; });
    setS(arrow, popS(t, T.girta) * (t < T.ek ? 1 : 0)); arrow.position.y = 0.3 + (t >= T.girta && t < T.ek ? -((t - T.girta) % 0.6) * 0.3 : 0);
    // tired zzz from paanchwa until the collapse
    setS(zzz, popS(t, T.thak) * (t < 13.4 ? 1 : 0)); zzz.position.y = 2.35 + ((t * 0.4) % 0.3);
    rec.visible = Math.floor(t * 2) % 2 === 0;
    // CTA
    setS(bookmark, popS(t, T.save) * outS(t, T.retake - 0.1));
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.6 + bob(t, 0.05, 0.5);
    const on = t >= T.retake && !(t >= T.retake + 0.07 && t < T.retake + 0.14);
    neonOn.visible = on; neonOff.visible = !on;
    amb.intensity = t >= 40.0 ? 0.75 : 0.55;
  });
  return set;
}

// ---------------------------------------------------------------- recording corner (bina ruke, camera band mat karo)
function corner() {
  const set = new Set3D({
    background: '#2a1a12', fog: { color: '#3a2418', density: 0.02 },
    grade: { vignette: 0.32, vignetteColor: '#140904', saturation: 1.05 },
    bloom: { strength: 0.7, radius: 0.5, threshold: 1.0 }, charTint: '#fff6ee',
  });
  set.add(world.room({
    w: 6.4, h: 4.0, d: 6.4,
    wall: { map: world.paintedTexture({ base: '#c9784a', count: 220, seed: 12 }), tile: 2 },
    floor: { map: world.plankTexture({ base: '#6b4a32', planks: 5 }), tile: 2 },
    ceiling: { color: '#5a3424' }, open: ['front'],
  }));
  // phone on a small tripod facing the creator, seen from the side
  const PX = -0.9, PZ = 0.2;
  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.012, 0.012, 1.2, [PX + Math.sin(a) * 0.18, 0.58, PZ + Math.cos(a) * 0.18], INK, 8); leg.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); set.add(leg); }
  const ph = group([PX, 1.45, PZ], 0.9); ph.add(world.box({ size: [0.3, 0.55, 0.03], color: '#1c1a26' })); set.add(ph);
  const rec = ball(0.04, [PX, 1.78, PZ], world.glow({ color: '#ff3040', intensity: 2.4 })); set.add(rec);
  // giant REC sign on the wall
  const REC = sign(1.8, 0.6, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2 - 4); g.fillStyle = '#111'; g.fill(); g.fillStyle = '#ff3040'; g.beginPath(); g.arc(h * 0.55, h / 2, h * 0.22, 0, 7); g.fill(); txt(g, 'REC  ON', w * 0.6, h / 2, h * 0.48, '#ffffff'); }, { px: 260, at: [0.3, 2.95, -3.15], glowI: 1.2, order: 1 });
  set.add(REC);
  // off switch with a hand-stop sign
  const SW = group([1.5, 1.9, -3.17]);
  SW.add(sign(0.7, 0.9, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 18); g.fillStyle = '#efe6d8'; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); rr(g, w * 0.3, h * 0.2, w * 0.4, h * 0.6, 10); g.fillStyle = '#ff4d5e'; g.fill(); txt(g, 'OFF', w / 2, h * 0.5, h * 0.16, '#ffffff'); }, { px: 240 }));
  const noX = stampX(0.95, [0, 0, 0.03]); SW.add(noX);
  set.add(SW);
  // bubbles: the wrong line, then the same line again
  const bub = (fill, s, c) => (g, w, h) => { g.fillStyle = INK; rr(g, 6, 6, w - 12, h * 0.75, 40); g.fill(); g.beginPath(); g.moveTo(w * 0.3, h * 0.7); g.lineTo(w * 0.22, h * 0.97); g.lineTo(w * 0.48, h * 0.75); g.fill(); g.fillStyle = fill; rr(g, 16, 16, w - 32, h * 0.75 - 20, 32); g.fill(); txt(g, s, w / 2, h * 0.41, h * 0.19, c); };
  const b1 = sign(1.0, 0.62, bub('#ff4d5e', 'LINE 3 ✗', '#ffffff'), { px: 300, at: [0.2, 2.75, -0.6], order: 2 });
  const b2 = sign(1.15, 0.62, bub('#2fd16f', '↺ LINE 3 ✓', '#ffffff'), { px: 300, at: [0.55, 2.95, -0.7], order: 2 });
  const fwd = sign(1.3, 0.5, (g, w, h) => { g.fillStyle = INK; g.beginPath(); g.moveTo(8, h * 0.25); g.lineTo(w * 0.65, h * 0.25); g.lineTo(w * 0.65, 6); g.lineTo(w - 6, h / 2); g.lineTo(w * 0.65, h - 6); g.lineTo(w * 0.65, h * 0.75); g.lineTo(8, h * 0.75); g.closePath(); g.fill(); g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(20, h * 0.33); g.lineTo(w * 0.68, h * 0.33); g.lineTo(w * 0.68, h * 0.14); g.lineTo(w - 26, h / 2); g.lineTo(w * 0.68, h * 0.86); g.lineTo(w * 0.68, h * 0.67); g.lineTo(20, h * 0.67); g.closePath(); g.fill(); txt(g, 'AAGE', w * 0.4, h / 2, h * 0.26, INK); }, { px: 260, at: [-0.4, 3.1, -1.4], order: 2 });
  [b1, b2, fwd].forEach((b) => set.add(b));
  set.add(world.spot({ from: [-1.5, 3.6, 2.2], to: [0.3, 0.8, -0.8], color: '#fff1e0', intensity: 0.5, angle: 45, penumbra: 0.7 }));
  set.add(world.ambient({ sky: '#ffe8d8', ground: '#6a3a2a', intensity: 0.55 }));
  set.add(world.box({ size: [1.8, 0.45, 0.8], at: [-2.1, 0.23, -2.6], color: '#2f8a8a' }));
  set.add(world.box({ size: [1.8, 0.6, 0.2], at: [-2.1, 0.6, -2.95], color: '#257070' }));
  set.add(plant([2.5, 0, -2.4], 1.1));
  set.add(plant([-2.6, 0, 1.8], 1.0));
  set.add(fx.dust({ center: [0, 2, -1], size: [3, 3, 3], count: 50, color: '#fff0e0', mote: 0.025 }));
  set.onUpdate((t) => {
    rec.visible = Math.floor(t * 2) % 2 === 0;
    setS(b1, popS(t, T.galti3) * outS(t, T.dobara)); b1.position.y = 2.75 + bob(t, 0.03, 0.8);
    setS(b2, popS(t, T.dobara + 0.1) * outS(t, T.camera - 0.1)); b2.position.y = 2.95 + bob(t, 0.03, 0.8, 0.3);
    setS(fwd, popS(t, T.aage)); fwd.position.x = -0.4 + (t >= T.aage ? ((t - T.aage) % 0.8) * 0.15 : 0);
    setS(REC, popS(t, T.camera - 0.1));
    setS(noX, popS(t, T.band));
  });
  return set;
}

// ---------------------------------------------------------------- app space (giant ShifuCut phone, teal)
function appSpace() {
  const set = new Set3D({
    background: '#0b1f26', fog: { color: '#123038', density: 0.03 },
    grade: { vignette: 0.32, vignetteColor: '#03100f', saturation: 1.08 },
    bloom: { strength: 0.85, radius: 0.55, threshold: 1.0 }, charTint: '#eefcff',
  });
  const fl = world.quad({ size: [40, 40], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: (() => { const t = world.tileTexture({ base: '#173f48', grout: '#2fb8a8', n: 4, line: 4 }); t.repeat.set(20, 20); return t; })() }) });
  fl.receiveShadow = true; set.add(fl);
  set.add(world.sun({ from: [-4, 8, 6], to: [0, 0, 0], color: '#e0fff8', intensity: 0.35, area: 10 }));
  set.add(world.ambient({ sky: '#d0fff4', ground: '#1f5a5a', intensity: 0.6 }));
  const PH = group([0, 2.25, -1.6]);
  PH.add(world.box({ size: [2.15, 4.25, 0.2], color: '#1a1726' }));
  const edge = world.glow({ color: '#2fd1c0', intensity: 1.6 });
  [[0, 2.13, 2.2, 0.04], [0, -2.13, 2.2, 0.04], [1.08, 0, 0.04, 4.3], [-1.08, 0, 0.04, 4.3]].forEach(([x, y, w, h]) => PH.add(world.box({ size: [w, h, 0.22], at: [x, y, 0], material: edge, shadow: false })));
  const header = (g, w, h) => { g.fillStyle = '#0f0b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c5cff'; g.fillRect(0, 0, w, h * 0.1); txt(g, 'ShifuCut', w / 2, h * 0.055, h * 0.05, '#ffffff'); };
  const screens = [
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#2fd1c0'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'RAW TAKE', w / 2, h * 0.4, h * 0.055, '#bff3ec'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#bff3ec'); },
    (g, w, h) => { header(g, w, h); txt(g, 'DOBARA LINES', w / 2, h * 0.28, h * 0.055, '#ffffff'); txt(g, 'DHOONDH RAHA...', w / 2, h * 0.36, h * 0.04, '#bff3ec'); txt(g, '🔍', w / 2, h * 0.5, h * 0.1, '#ffffff'); },
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#1f6a70'); gr.addColorStop(1, '#ffb347'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.6, w * 0.15, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = INK; g.stroke(); g.fillStyle = INK; g.beginPath(); g.arc(w * 0.45, h * 0.58, 8, 0, 7); g.arc(w * 0.55, h * 0.58, 8, 0, 7); g.fill(); g.beginPath(); g.lineWidth = 7; g.arc(w / 2, h * 0.615, w * 0.06, 0.2, Math.PI - 0.2); g.stroke(); g.fillStyle = '#f08a3c'; rr(g, w * 0.32, h * 0.69, w * 0.36, h * 0.22, 60); g.fill(); g.stroke(); txt(g, 'FINAL REEL ✓', w / 2, h * 0.2, h * 0.05, '#ffffff', { stroke: INK, sw: 8 }); },
  ].map((d) => { const q = sign(1.92, 3.95, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  set.add(PH);
  // 1 > 10 comparison (reel shot): small dull pile vs glowing one
  const cmp = group([-2.6, 0, -1.0], 0.35);
  const pile = []; for (let i = 0; i < 10; i++) { const c = clapper(i + 1, 0.55); c.position.set((i % 2) * 0.05, 0.08 + i * 0.12, 0); c.rotation.y = (i % 3) * 0.2; cmp.add(c); pile.push(c); }
  const lbl10 = sign(1.2, 0.34, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 14); g.fillStyle = '#5a6670'; g.fill(); txt(g, '10 RETAKES', w / 2, h / 2, h * 0.5, '#ffffff'); }, { px: 260, at: [0, 1.65, 0.3], order: 2 });
  const gt = sign(0.7, 0.7, (g, w, h) => txt(g, '<', w / 2, h / 2, h * 0.85, '#ffd84a', { stroke: INK, sw: 12 }), { px: 240, at: [0.9, 1.1, 0.3], order: 2 });
  cmp.add(lbl10); cmp.add(gt);
  set.add(cmp);
  const best = group([-1.25, 1.45, -0.6]);
  best.add(clapper(1, 0.8));
  const bh = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.03, 10, 48), world.glow({ color: '#ffd84a', intensity: 2.0 })); bh.position.z = -0.3; best.add(bh);
  best.add(sign(1.1, 0.32, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2 - 4); g.fillStyle = '#ffd84a'; g.fill(); txt(g, '1 TAKE', w / 2, h / 2, h * 0.55, INK); }, { px: 260, at: [0, 0.5, 0.35], order: 2 }));
  set.add(best);
  set.add(fx.burst({ at: [-1.25, 1.6, -0.4], t0: T.behtar, count: 60, speed: 2.6, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));
  // timeline strip: one long take with the repeat and fillers inside it
  const TL = group([0, 1.05, -0.45]);
  TL.add(world.box({ size: [3.8, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => { const g2 = new THREE.Group(); g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = INK; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.42, '#ffffff'); }, { px: 300, at: [0, 0, 0.04], order: 1 })); TL.add(g2); return g2; };
  const greens = [seg(0.62, '#2fd16f', 'LINE 1'), seg(0.62, '#2fd16f', 'LINE 2'), seg(0.62, '#2fd16f', 'LINE 3'), seg(0.62, '#2fd16f', 'LINE 4')];
  const reds = [seg(0.62, '#ff4d5e', 'LINE 3 ✗'), seg(0.36, '#f2b33d', 'UMM'), seg(0.42, '#7a8a9a', 'PAUSE')];
  // before: L1 L2 [L3x] L3 [UMM] L4 [PAUSE]
  const before = { g: [-1.55, -0.91, 0.36, 1.32], r: [-0.27, 0.86, 1.73] }, after = { g: [-0.96, -0.32, 0.32, 0.96] };
  set.add(TL);
  reds.forEach((_, i) => set.add(fx.burst({ at: [before.r[i], 1.05, -0.35], t0: i === 0 ? T.kaat : T.gayab, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));
  // the long raw take strip that flies in
  const strip = sign(2.4, 0.42, (g, w, h) => { g.fillStyle = INK; g.fillRect(0, 0, w, h); for (let i = 0; i < 16; i++) { g.fillStyle = '#fdf7ec'; g.fillRect(8 + i * w / 16, 6, w / 32, h * 0.14); g.fillRect(8 + i * w / 16, h * 0.8, w / 32, h * 0.14); } g.fillStyle = '#2fb8a8'; g.fillRect(6, h * 0.25, w - 12, h * 0.5); txt(g, 'RAW TAKE · 1 LAMBA TAKE', w / 2, h / 2, h * 0.3, '#ffffff'); }, { px: 260, order: 2 });
  set.add(strip);
  const toks = [[-0.6, 3.6, 1.2, '#2fb8a8'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#7c5cff'], [1.6, 0.5, 2.4, '#e94b6a'], [-5.6, 2.2, 0.6, '#ffd84a'], [4.8, 2.6, 0.8, '#2fb8a8']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#bff3ec', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    const si = t < T.pakad - 0.3 ? 0 : t < T.reel ? 1 : 2;
    screens.forEach((q, i) => { q.visible = i === si; });
    // strip flight
    const t0 = T.shifu - 0.4, u = clamp01((t - t0) / 0.6), e = u * u;
    strip.visible = t >= 26.5 && u < 1;
    const a = [1.3, 2.9, 0.6], b = [0, 2.4, -1.4];
    const uu = t < t0 ? 0 : e;
    strip.position.set(a[0] + (b[0] - a[0]) * uu, a[1] + (b[1] - a[1]) * uu + Math.sin(u * Math.PI) * 0.4 + (t < t0 ? bob(t, 0.04, 0.8) : 0), a[2] + (b[2] - a[2]) * uu);
    strip.scale.setScalar(1 - 0.6 * uu); strip.rotation.z = (1 - u) * 0.25;
    // timeline
    const k1 = easeOut((t - T.kaat) / 0.45), k2 = easeOut((t - T.gayab) / 0.45);
    const pos = (i) => { // greens slide left as gaps close: L3 and L4 after the first cut, L4 after the second
      const b0 = before.g[i];
      const mid = i >= 2 ? b0 - 0.64 : b0; // after the LINE 3 ✗ cut
      const fin = after.g[i];
      return t < T.gayab ? b0 + (mid - b0) * k1 : mid + (fin - mid) * k2;
    };
    greens.forEach((g2, i) => { g2.position.x = pos(i); });
    reds.forEach((g2, i) => {
      g2.position.x = before.r[i] - (i >= 1 ? 0.64 * k1 : 0);
      const hit = [T.pakad, T.umm, T.umm + 0.6][i];
      const flash = t >= hit && (t - hit) * F < 3 ? 1.18 : 1;
      setS(g2, outS(t, i === 0 ? T.kaat : T.gayab) * flash);
      g2.position.y = t >= hit && t < (i === 0 ? T.kaat : T.gayab) ? Math.sin(t * 40 + i) * 0.015 : 0;
    });
    TL.visible = t < T.reel - 0.1;
    // comparison
    cmp.visible = t >= T.reel; best.visible = t >= T.reel;
    setS(lbl10, popS(t, T.das)); setS(gt, popS(t, T.behtar));
    pile.forEach((c, i) => { c.rotation.z = t >= T.das ? Math.sin(t * 3 + i) * 0.05 : 0; });
    best.position.y = 1.45 + bob(t, 0.06, 0.5); best.rotation.y = Math.sin(t * 1.2) * 0.25;
    bh.visible = t >= T.behtar;
    bh.material.color.set('#ffd84a').multiplyScalar(1.6 + 0.4 * Math.sin(t * 4));
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- the video
export default defineVideo({
  cast: {
    creator: {
      body: { color: '#2fb8a8', pattern: 'stripes', accent: '#fdf7ec' },
      hair: { style: 'cap', color: '#24181c' },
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
  sets: { stage, corner, app: appSpace },

  shots: [
    { // 0.0 Das baar retake karne wale, yeh sun lo.
      id: 'open', set: 'stage', start: 0,
      camera: [
        orbit({ t: 0, target: [-1.2, 1.6, -1.0], dist: 4.6, yaw: 18, pitch: 8, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 1.6, frames: 10, target: [-0.9, 1.9, -1.1], dist: 5.0, yaw: 10, pitch: 4, push: 0.04, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [-0.55, 0, -0.6], face: 15,
          track: [
            { t: 0, pose: 'sitSlump', expr: 'dead' },
            { t: 1.2, pose: ['pointUp', { headTurn: -30 }], expr: 'worried' },
            { t: 2.0, pose: 'pointFwd', expr: 'angry' },
          ],
        },
      },
    },
    { // 3.07 Pehla take, ek galti. Doosra take, do galtiyan.
      id: 'count', set: 'stage', start: 3.07, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 2.9, target: [0.2, 2.2, -2.0], dist: 5.4, yaw: -6, pitch: 4, fov: 58, push: 0.045, arc: 2 }),
        orbit({ t: 5.1, frames: 10, target: [0.0, 2.3, -2.0], dist: 5.0, yaw: -12, pitch: 3, push: 0.045, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.2, 0, -0.4], face: 0,
          track: [
            { t: 2.9, pose: 'wave1', expr: 'happy' },
            { t: T.galti1, pose: 'shock', expr: 'surprised' },
            { t: T.doosra, pose: 'pointFwd', expr: 'neutral' },
            { t: T.galti2, pose: 'facepalm', expr: 'angry' },
          ],
          talk: [[3.07, 4.0], [5.22, 6.2]],
        },
      },
    },
    { // 7.55 Paanchwa take, awaaz thak gayi.
      id: 'thak', set: 'stage', start: 7.55, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 7.4, target: [-0.5, 1.5, -0.8], dist: 3.6, yaw: 22, pitch: 6, fov: 58, push: 0.045, arc: -1.8 }),
        orbit({ t: 9.0, frames: 10, target: [-0.6, 1.4, -0.7], dist: 3.2, yaw: 28, pitch: 8, push: 0.04, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [-0.2, 0, -0.4], face: 10,
          track: [
            { t: 7.4, pose: ['stand', { headNod: -8 }], expr: 'bored' },
            { t: T.thak, pose: 'cower', expr: 'sad' },
          ],
          talk: [[7.55, 8.8]],
        },
      },
    },
    { // 10.19 Aur dasva take? Tum khud ko pehchaan nahi paate.
      id: 'dasva', set: 'stage', start: 10.19, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 10.0, target: [0.6, 2.2, -1.6], dist: 4.6, yaw: -18, pitch: 3, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 11.6, frames: 12, target: [1.2, 2.2, -1.3], dist: 3.6, yaw: -10, pitch: 2, push: 0.045, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [0.3, 0, -0.3], face: 30,
          track: [
            { t: 10.0, pose: 'sitSlump', expr: 'dead' },
            { t: 11.45, pose: ['think', { headTurn: 20 }], expr: 'suspicious' },
            { t: T.pehchaan, pose: 'shock', expr: 'surprised' },
          ],
        },
      },
    },
    { // 13.54 Har retake ke saath confidence thoda aur girta hai.
      id: 'conf', set: 'stage', start: 13.54, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 13.35, target: [-0.3, 1.9, -2.0], dist: 4.4, yaw: 6, pitch: 3, fov: 58, push: 0.045, arc: 2 }),
        orbit({ t: 15.6, frames: 10, target: [-0.2, 1.8, -2.0], dist: 3.9, yaw: 4, pitch: 2, push: 0.045, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [0.55, 0, -0.9], face: -15,
          track: [
            { t: 13.35, pose: ['point', { headTurn: 30 }], expr: 'worried' },
            { t: T.conf, pose: ['crossed', { headNod: -8 }], expr: 'sad' },
            { t: T.girta, pose: 'cower', expr: 'dead' },
          ],
        },
      },
    },
    { // 17.18 Toh das ki jagah ek karo. Ek take, bina ruke.
      id: 'collapse', set: 'stage', start: 17.18, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 17.0, target: [-1.2, 1.9, -1.0], dist: 5.2, yaw: 14, pitch: 5, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.ekTake, frames: 12, target: [-1.4, 2.0, -1.0], dist: 4.2, yaw: 8, pitch: 2, push: 0.05, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.15, 0, -0.3], face: -30,
          track: [
            { t: 17.0, pose: ['pointUp', { headTurn: -20 }], expr: 'skeptical' },
            { t: T.ek, pose: 'push', expr: 'angry' },
            { t: T.ek + 0.4, pose: 'shock', expr: 'surprised' },
            { t: T.ekTake, pose: ['pointUp', { headTurn: -25 }], expr: 'excited' },
            { t: T.ruke, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 21.31 Galti hui toh wahi line dobara bol do, aur aage badho. Camera band mat karo.
      id: 'dobara', set: 'corner', start: 21.31, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 21.15, target: [0.3, 1.9, -0.7], dist: 3.4, yaw: 22, pitch: 4, fov: 58, push: 0.045, arc: 2 }),
        orbit({ t: T.camera - 0.15, frames: 12, target: [0.8, 2.4, -2.0], dist: 4.4, yaw: 8, pitch: 0, push: 0.05, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [0.3, 0, -0.6], face: -55,
          track: [
            { t: 21.15, pose: 'pointFwd', expr: 'happy' },
            { t: T.galti3, pose: 'shock', expr: 'worried' },
            { t: T.dobara, pose: 'wave1', expr: 'happy' },
            { t: T.aage, pose: ['point', { headTurn: 10 }], expr: 'excited' },
            { t: T.camera, pose: ['push', { headTurn: 50 }], expr: 'angry' },
          ],
          talk: [[21.31, 23.5], [23.79, 24.45]],
        },
      },
    },
    { // 26.71 Phir woh lamba raw take ShifuCut pe daal do.
      id: 'import', set: 'app', start: 26.71, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 26.55, target: [0.4, 2.2, -1.0], dist: 5.6, yaw: 14, pitch: 5, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.shifu - 0.4, frames: 12, target: [0.1, 2.35, -1.4], dist: 4.6, yaw: -6, pitch: 2, push: 0.045, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [1.45, 0, -0.3], face: -35,
          track: [
            { t: 26.55, pose: ['point', { headTurn: -25 }], expr: 'excited' },
            { t: T.shifu + 0.25, pose: 'cheer' },
          ],
        },
      },
    },
    { // 29.49 Woh dobara boli hui lines pakadta hai, aur galat wali kaat deta hai. Umm aur pause bhi gayab.
      id: 'cut', set: 'app', start: 29.49, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 29.35, target: [0, 1.2, -0.5], dist: 3.0, yaw: 10, pitch: 10, fov: 58, push: 0.04, arc: 2 }),
        orbit({ t: 33.7, frames: 10, target: [0, 1.25, -0.6], dist: 3.5, yaw: -6, pitch: 13, push: 0.04, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [1.6, 0, -0.2], face: -35,
          track: [
            { t: 29.35, pose: 'think', expr: 'suspicious' },
            { t: T.pakad, pose: 'pointFwd', expr: 'excited' },
            { t: T.kaat, pose: 'cheer', expr: 'excited' },
            { t: T.umm, pose: 'hips', expr: 'smug' },
            { t: T.gayab, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
    { // 36.21 Aur jo reel bachti hai... woh das retakes se behtar hoti hai.
      id: 'reel', set: 'app', start: 36.21, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 36.05, target: [-0.9, 2.0, -1.0], dist: 5.4, yaw: 8, pitch: 3, fov: 58, push: 0.05, arc: -1.8 }),
        orbit({ t: T.das - 0.15, frames: 12, target: [-1.9, 1.3, -0.8], dist: 4.4, yaw: 12, pitch: 4, push: 0.05, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [1.4, 0, -0.4], face: -35,
          track: [
            { t: 36.05, pose: ['pointUp', { headTurn: -20 }], expr: 'happy' },
            { t: T.das, pose: ['point', { headTurn: -30 }], expr: 'smug' },
            { t: T.behtar, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 40.35 Kyunki usme tum ho, thake hue nahi.
      id: 'tum', set: 'stage', start: 40.35, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 40.2, target: [1.1, 1.7, -0.9], dist: 3.4, yaw: -14, pitch: 4, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: T.thake, frames: 10, target: [1.2, 1.8, -1.0], dist: 3.0, yaw: -22, pitch: 3, push: 0.045, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [0.6, 0, -0.5], face: -20,
          track: [
            { t: 40.2, pose: ['point', { headTurn: 25 }], expr: 'happy' },
            { t: T.thake, pose: 'armsUp', expr: 'excited' },
          ],
        },
      },
    },
    { // 43.29 Yeh video save kar lo ... comment mein RETAKE likho.
      id: 'cta', set: 'stage', start: 43.29, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 43.15, target: [0.4, 2.0, -0.6], dist: 4.2, yaw: 6, pitch: 2, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: T.retake - 0.3, frames: 10, target: [-0.9, 2.9, -2.2], dist: 5.0, yaw: 6, pitch: -4, push: 0.06, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.4, 0, 0.0], face: -5,
          track: [
            { t: 43.15, pose: 'pointFwd', expr: 'happy' },
            { t: T.save, pose: ['mirror', 'pointUp'], expr: 'excited' },
            { t: 45.85, pose: 'pointFwd', expr: 'smug' },
            { t: T.retake, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
  ],

  fx: [
    fx.flash({ t: T.ek, frames: 4, strength: 0.3, bloom: 0.5, color: '#fff2c0' }),
    fx.flash({ t: T.retake, frames: 4, strength: 0.4, bloom: 0.6, color: '#ffd6ec' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 10.19, gainDb: -6 }, { t: T.ek, gainDb: 0 }] },
    sfx: [
      { t: 0.1, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: 2.0, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.pehla, file: 'audio/click.wav', peakDb: -22 },
      { t: T.galti1, file: 'audio/punch.wav', peakDb: -16 },
      { t: T.doosra, file: 'audio/click.wav', peakDb: -22 },
      { t: T.galti2, file: 'audio/punch.wav', peakDb: -15 },
      { t: T.paanch, file: 'audio/click.wav', peakDb: -22 },
      { t: T.thak, file: 'audio/fail.wav', peakDb: -21 },
      { t: T.dasva, file: 'audio/thud.wav', peakDb: -17 },
      { t: T.pehchaan, file: 'audio/bubble.wav', peakDb: -21 },
      { t: T.conf, file: 'audio/pop.wav', peakDb: -24 },
      { t: T.girta, file: 'audio/fail.wav', peakDb: -19 },
      { t: T.ek, file: 'audio/boom.wav', peakDb: -13 },
      { t: T.ek + 0.25, file: 'audio/sparkle.wav', peakDb: -21 },
      { t: T.ruke, file: 'audio/ding.wav', peakDb: -21 },
      { t: 21.15, file: 'audio/whoosh.wav', peakDb: -19 },
      { t: T.galti3, file: 'audio/bubble.wav', peakDb: -22 },
      { t: T.dobara + 0.1, file: 'audio/ding.wav', peakDb: -22 },
      { t: T.aage, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: T.camera - 0.1, file: 'audio/shutter.wav', peakDb: -22 },
      { t: T.band, file: 'audio/punch.wav', peakDb: -15 },
      { t: 26.55, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: T.shifu + 0.2, file: 'audio/pop.wav', peakDb: -22 },
      { t: T.pakad, file: 'audio/click.wav', peakDb: -22 },
      { t: T.kaat, file: 'audio/snip.wav', peakDb: -18 },
      { t: T.gayab, file: 'audio/poof.wav', peakDb: -20 },
      { t: 36.05, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: T.behtar, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: T.thake, file: 'audio/ding.wav', peakDb: -21 },
      { t: T.save, file: 'audio/pop.wav', peakDb: -21 },
      { t: T.retake, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
