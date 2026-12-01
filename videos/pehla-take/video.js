// #11 "Pehla take delete mat karna" (Galti mat karna). Voiceover: ElevenLabs Rudra, 49.9 s.
import { defineVideo, Set3D, world, fx, orbit, THREE } from 'acs';


// ---------------------------------------------------------------- pure helpers (functions of t)
const F = 30;
// stepped pop-in: 0 before t0, then 0.55 -> 1.18 -> 0.96 -> 1 on consecutive frames
const popS = (t, t0) => { if (t < t0) return 0; const u = (t - t0) * F; return u < 1 ? 0.55 : u < 2 ? 1.18 : u < 3 ? 0.96 : 1; };
// stepped pop-out at t1: 1 -> 1.2 -> 0.45 -> 0
const outS = (t, t1) => { if (t < t1) return 1; const u = (t - t1) * F; return u < 1 ? 1.2 : u < 2 ? 0.45 : 0; };
const bob = (t, a = 0.03, f = 0.6, ph = 0) => Math.sin((t * f + ph) * Math.PI * 2) * a;
const clamp01 = (x) => Math.max(0, Math.min(1, x));
const easeOut = (x) => 1 - Math.pow(1 - clamp01(x), 3);
const setS = (o, s) => { o.scale.setScalar(Math.max(1e-4, s)); o.visible = s > 0.001; };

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
function takeCard(n, at, rotY = 0, w = 0.5) {
  return sign(w, w * 0.78, (g, W, H) => {
    rr(g, 6, 6, W - 12, H - 12, 18); g.fillStyle = '#2c1821'; g.fill();
    rr(g, 14, 14, W - 28, H - 28, 12); g.fillStyle = '#fdf7ec'; g.fill();
    for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? '#fdf7ec' : '#2c1821'; g.fillRect(14 + i * (W - 28) / 6, 14, (W - 28) / 6, H * 0.2); }
    txt(g, `TAKE ${n}`, W / 2, H * 0.62, H * 0.3, '#2c1821');
  }, { px: 300, at, rot: [0, rotY, 0] });
}

// ---------------------------------------------------------------- bedroom (night / morning)

// ---------------------------------------------------------------- the delete room (giant trash bin)
function trashRoom() {
  const set = new Set3D({
    background: '#1a1030', fog: { color: '#2a1640', density: 0.022 },
    grade: { vignette: 0.36, vignetteColor: '#0c0518', saturation: 1.05 },
    bloom: { strength: 0.8, radius: 0.5, threshold: 1.0 }, charTint: '#f2ecff',
  });
  set.add(world.room({
    w: 8, h: 4.4, d: 8,
    wall: { map: world.paintedTexture({ base: '#4a2f6e', count: 260, seed: 31 }), tile: 2.4 },
    floor: { map: world.tileTexture({ base: '#3a2c52', n: 4, jitter: 0.04, line: 6 }), tile: 2 },
    ceiling: { color: '#2a1d48' }, open: ['front'],
  }));
  // the bin
  const BIN = [0, 0, -1.2];
  const bin = group(BIN);
  bin.add(cyl(0.95, 0.8, 1.7, [0, 0.85, 0], '#8d97ad', 40));
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const rib = world.box({ size: [0.07, 1.55, 0.05], at: [Math.sin(a) * 0.89, 0.85, Math.cos(a) * 0.89], color: '#6b7488' });
    rib.rotation.y = a; rib.rotation.x = Math.cos(a) * 0.08; rib.rotation.z = -Math.sin(a) * 0.08; bin.add(rib);
  }
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.06, 10, 48), world.toon({ color: '#6b7488' }));
  rim.rotation.x = Math.PI / 2; rim.position.y = 1.7; bin.add(rim);
  const mouth = new THREE.Mesh(new THREE.CircleGeometry(0.9, 40), world.glow({ color: '#ff5a3c', intensity: 1.9 }));
  mouth.rotation.x = -Math.PI / 2; mouth.position.y = 1.62; bin.add(mouth);
  // lid hinged at the back, open
  const lidPivot = group([0, 1.74, -0.95]);
  const lid = cyl(1.0, 1.0, 0.08, [0, 0, 0.95], '#7c859b', 40); lidPivot.add(lid);
  lidPivot.add(cyl(0.08, 0.08, 0.14, [0, 0.07, 0.95], '#2c1821', 12));
  lidPivot.rotation.x = -1.15; lidPivot.visible = false;
  for (const sx of [-1, 1]) bin.add(world.box({ size: [0.08, 0.3, 0.22], at: [sx * 0.98, 1.35, 0], color: '#6b7488' }));
  bin.add(sign(1.1, 0.36, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 14); g.fillStyle = '#2c1821'; g.fill(); txt(g, 'DELETE', w / 2, h / 2, h * 0.6, '#ff5a5a'); }, { px: 260, at: [0, 1.0, 0.9] }));
  set.add(bin);
  set.add(world.spot({ from: [0, 4.2, -1.2], to: [0, 0, -1.2], color: '#ff8a6a', intensity: 0.35, angle: 40, penumbra: 0.7 }));
  set.add(world.spot({ from: [-3, 4, 3], to: [0, 0.5, -0.8], color: '#e8e0ff', intensity: 0.45, angle: 45, penumbra: 0.6 }));
  set.add(world.ambient({ sky: '#d8ccff', ground: '#4a2a5a', intensity: 0.55 }));
  set.add(fx.dust({ center: [0, 2.7, -1.2], size: [1.6, 2.0, 1.6], count: 50, color: '#ffb08a', mote: 0.03, intensity: 1.3 }));
  set.add(fx.dust({ center: [0, 2, 0], size: [6, 3, 5], count: 40, color: '#e8e0ff', mote: 0.022 }));

  // delete button on a pedestal
  set.add(cyl(0.34, 0.38, 1.0, [2.3, 0.5, -0.7], '#3b3f63'));
  const btn = cyl(0.24, 0.24, 0.12, [2.3, 1.06, -0.7], '#ff3040'); btn.material = world.glow({ color: '#ff3040', intensity: 1.5 }); set.add(btn);
  set.add(sign(0.62, 0.22, (g, w, h) => { txt(g, 'DELETE', w / 2, h / 2, h * 0.7, '#ffffff'); }, { px: 300, at: [2.3, 0.75, -0.33], order: 1 }));

  // crumpled paper + discarded cards (foreground)
  const paper = world.toon({ color: '#f2eee6' });
  [[-2.6, 2.3], [-2.2, 2.6], [2.9, 2.2], [-1.0, -2.6], [1.3, -2.4], [3.1, 1.2]].forEach(([x, z], i) => set.add(ball(0.13 + (i % 3) * 0.03, [x, 0.13, z], paper)));
  [[-2.8, 1.6, 0.4], [2.6, 2.9, -0.5]].forEach(([x, z, r], i) => { const c = takeCard(i + 5, [x, 0.012, z], 0, 0.5); c.rotation.set(-Math.PI / 2, 0, r); set.add(c); });
  set.add(plant([-3.2, 0, 2.7], 1.1));

  // neon TAKE1 on the back wall
  const neonOff = sign(1.9, 0.5, (g, w, h) => txt(g, 'TAKE1', w / 2, h / 2, h * 0.72, '#7a5a3a', { stroke: '#2c1821', sw: 6 }), { at: [-1.9, 3.5, -3.97] });
  const neonOn = sign(1.9, 0.5, (g, w, h) => txt(g, 'TAKE1', w / 2, h / 2, h * 0.72, '#ffffff'), { at: [-1.9, 3.5, -3.95], glowI: 2.3, color: '#ffc94a', order: 1 });
  set.add(neonOff); set.add(neonOn);

  // take 1: the hero card, with a halo when it is saved
  const card1 = group([0, 2.6, -1.0]);
  card1.add(takeCard(1, [0, 0, 0], 0, 0.62));
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 10, 48), world.glow({ color: '#ffd84a', intensity: 2.0 }));
  halo.position.z = -0.03; card1.add(halo);
  set.add(card1);
  // takes 2-4 dropped in
  const drops = [2, 3, 4].map((n) => { const c = takeCard(n, [0, 4, -1.1], 0, 0.55); set.add(c); return c; });
  const dropT = [10.30, 11.14, 11.76];
  dropT.forEach((t0) => set.add(fx.burst({ at: [0, 1.75, -1.1], t0, count: 26, speed: 2.2, gravity: 5, life: 0.6, color: '#ffb08a', dir: [0, 1, 0.3], cone: 0.8, mote: 0.045 })));
  set.add(fx.burst({ at: [0, 2.6, -1.0], t0: 17.0, count: 50, speed: 2.4, gravity: 1, life: 1.0, color: '#ffe9a8', dir: [0, 1, 0.4], cone: 1.3, mote: 0.05 }));
  set.add(fx.burst({ at: [0, 2.9, -1.0], t0: 43.66, count: 70, speed: 3.0, gravity: 1.5, life: 1.2, color: '#ffe9a8', dir: [0, 1, 0.5], cone: 1.4, mote: 0.055 }));

  // battery FULL (shot sach)
  const batt = group([-1.3, 2.45, -0.7], 0.25);
  batt.add(sign(0.8, 1.2, (g, w, h) => {
    g.fillStyle = '#2c1821'; rr(g, w * 0.32, 4, w * 0.36, h * 0.1, 8); g.fill(); rr(g, 8, h * 0.08, w - 16, h * 0.9, 24); g.fill();
    g.fillStyle = '#1b1530'; rr(g, 24, h * 0.08 + 16, w - 48, h * 0.9 - 32, 14); g.fill();
  }, { px: 240 }));
  const cells = [0, 1, 2, 3].map((i) => { const c = world.quad({ size: [0.56, 0.2], at: [0, -0.4 + i * 0.25, 0.01], material: world.glow({ color: '#2fd16f', intensity: 1.4 }) }); c.renderOrder = 2; batt.add(c); return c; });
  batt.add(sign(0.9, 0.24, (g, w, h) => txt(g, 'ASLI ENERGY', w / 2, h / 2, h * 0.55, '#ffffff', { stroke: '#2c1821', sw: 8 }), { px: 300, at: [0, -0.78, 0.02], order: 2 }));
  set.add(batt);
  // BEST TAKE ribbon
  const ribbon = sign(1.5, 0.42, (g, w, h) => {
    g.fillStyle = '#2c1821'; rr(g, 4, 4, w - 8, h - 8, h / 2 - 4); g.fill(); g.fillStyle = '#ffd84a'; rr(g, 12, 12, w - 24, h - 24, h / 2 - 12); g.fill();
    txt(g, '★ BEST TAKE ★', w / 2, h / 2, h * 0.5, '#2c1821');
  }, { px: 300, at: [0, 3.25, -0.95], order: 2 });
  set.add(ribbon);
  // bookmark (CTA)
  const bookmark = group([1.35, 2.55, -0.3]);
  bookmark.add(sign(0.5, 0.62, (g, w, h) => {
    g.fillStyle = '#2c1821'; g.beginPath(); g.moveTo(w * 0.12, h * 0.04); g.lineTo(w * 0.88, h * 0.04); g.lineTo(w * 0.88, h * 0.96); g.lineTo(w / 2, h * 0.7); g.lineTo(w * 0.12, h * 0.96); g.closePath(); g.fill();
    g.fillStyle = '#ffd84a'; g.beginPath(); g.moveTo(w * 0.2, h * 0.1); g.lineTo(w * 0.8, h * 0.1); g.lineTo(w * 0.8, h * 0.84); g.lineTo(w / 2, h * 0.62); g.lineTo(w * 0.2, h * 0.84); g.closePath(); g.fill();
    txt(g, 'SAVE', w / 2, h * 0.36, h * 0.13, '#2c1821');
  }, { px: 300 }));
  set.add(bookmark);

  const A = [1.7, 3.0, 0.4], M = [0, 1.95, -1.1];
  set.onUpdate((t) => {
    mouth.material.color.set('#ff5a3c').multiplyScalar(1.6 + 0.35 * Math.sin(t * 5.3) + 0.2 * Math.sin(t * 13.1));
    // card 1 state machine
    let vis = false, saved = false;
    if (t < 3.4) {
      vis = true; const u = 0.72 * easeOut(Math.min(t, 2.3) / 2.3);
      card1.position.set(A[0] + (M[0] - A[0]) * u, A[1] + (M[1] - A[1]) * u, A[2] + (M[2] - A[2]) * u);
      const sh = t >= 2.3 && t < 2.5 ? Math.sin(t * 90) * 0.04 : 0;
      card1.position.x += sh; card1.rotation.z = t < 2.3 ? -t * 1.2 : -2.76; card1.scale.setScalar(1);
    } else if ((t >= 16.9 && t < 24.9) || (t >= 41.9)) {
      const t0 = t < 24.9 ? 17.0 : 42.07; vis = t >= t0 - 0.1; saved = t >= t0 + 0.35;
      const u = easeOut((t - t0) / 0.55);
      card1.position.set(0, 1.4 + 1.25 * u + (u >= 1 ? bob(t, 0.05, 0.5) : 0), -1.05 + 0.1 * u);
      card1.rotation.z = (1 - u) * 1.4 + bob(t, 0.04, 0.4); card1.scale.setScalar(0.8 + 0.5 * u);
    }
    card1.visible = vis; halo.visible = saved;
    halo.material.color.set('#ffd84a').multiplyScalar(1.6 + 0.4 * Math.sin(t * 4));
    drops.forEach((c, i) => {
      const t1 = dropT[i], t0 = t1 - 0.4, u = clamp01((t - t0) / 0.4);
      c.visible = t >= t0 - 0.5 && t < t1 && t > 9.4 && t < 12.6;
      c.position.set(0.05 * (i - 1), 3.9 - 2.0 * u * u, -1.1); c.rotation.z = (i - 1) * 0.5 + u * 1.5;
    });
    setS(batt, popS(t, 18.57) * (t < 24.9 ? 1 : 0));
    cells.forEach((c, i) => { c.visible = t >= 18.57 + i * 0.06; });
    batt.position.y = 2.45 + bob(t, 0.03, 0.5);
    setS(ribbon, popS(t, 43.66)); ribbon.position.y = 3.25 + bob(t, 0.04, 0.5, 0.2);
    setS(bookmark, popS(t, 45.63) * (t < 48.8 ? 1 : outS(t, 48.8)));
    bookmark.rotation.y = Math.sin(t * 1.4) * 0.35; bookmark.position.y = 2.55 + bob(t, 0.05, 0.5);
    const on = t >= 48.85 && !(t >= 48.92 && t < 48.99);
    neonOn.visible = on; neonOff.visible = !on;
    btn.material.color.set('#ff3040').multiplyScalar(t >= 39.15 && t < 39.9 ? 2.4 + Math.sin(t * 30) * 0.6 : 1.5);
  });
  return set;
}

// ---------------------------------------------------------------- studio (recording + energy meter)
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
  // energy meter panel
  const P = group([0, 2.7, -3.17]);
  P.add(sign(2.7, 1.8, (g, w, h) => {
    rr(g, 4, 4, w - 8, h - 8, 20); g.fillStyle = '#1b1530'; g.fill();
    txt(g, 'ENERGY ⚡', w / 2, h * 0.12, h * 0.12, '#ffd84a');
    g.fillStyle = '#3a2f66'; g.fillRect(w * 0.1, h * 0.84, w * 0.8, 4);
  }, { px: 260 }));
  const BH = [1.0, 0.72, 0.46, 0.22], BC = ['#2fd16f', '#b6e04a', '#f2b33d', '#ff4d5e'];
  const bars = BH.map((hh, i) => {
    const g2 = group([-0.9 + i * 0.6, -0.62, 0.01]);
    const b = world.quad({ size: [0.4, 1.0], at: [0, 0.5, 0], material: world.glow({ color: BC[i], intensity: 1.25 }) });
    b.renderOrder = 2; g2.add(b); g2.userData.h = hh;
    g2.add(sign(0.5, 0.18, (g, w, h) => txt(g, `TAKE ${i + 1}`, w / 2, h / 2, h * 0.7, '#ffffff'), { px: 300, at: [0, -0.12, 0.01], order: 2 }));
    P.add(g2); return g2;
  });
  const frameMat = world.glow({ color: '#ffcf4a', intensity: 1.6 });
  [[0, 0.92, 2.78, 0.05], [0, -0.92, 2.78, 0.05], [1.37, 0, 0.05, 1.89], [-1.37, 0, 0.05, 1.89]].forEach(([x, y, w, h]) => P.add(world.box({ size: [w, h, 0.03], at: [x, y, 0.01], material: frameMat, shadow: false })));
  set.add(P);
  // tripod + phone + ring
  for (const a of [0, 2.1, 4.2]) { const leg = cyl(0.015, 0.015, 1.4, [Math.sin(a) * 0.22, 0.68, 0.9 + Math.cos(a) * 0.22], '#2c1821', 8); leg.rotation.set(Math.cos(a) * 0.18, 0, -Math.sin(a) * 0.18); set.add(leg); }
  set.add(cyl(0.02, 0.02, 0.2, [0, 1.42, 0.9], '#2c1821', 8));
  set.add(world.box({ size: [0.3, 0.56, 0.03], at: [0, 1.62, 0.9], color: '#1c1a26' }));
  const rec = ball(0.035, [0.1, 1.86, 0.92], world.glow({ color: '#ff3040', intensity: 2.4 })); set.add(rec);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.035, 12, 64), world.glow({ color: '#fff6e8', intensity: 1.2 }));
  ring.position.set(0, 1.62, 0.93); set.add(ring);
  set.add(world.spot({ from: [0, 1.7, 1.2], to: [0, 1.0, -0.9], color: '#fff1e0', intensity: 0.35, angle: 45, penumbra: 0.8 }));
  set.add(world.spot({ from: [0, 3.9, 0.0], to: [0, 0, -0.9], color: '#ffe6c0', intensity: 0.45, angle: 38, penumbra: 0.6 }));
  set.add(fx.lightCone({ at: [0, 3.95, -0.6], length: 3.9, radius: 1.4, color: '#b49cff', opacity: 0.22 }));
  set.add(world.ambient({ sky: '#e0d8ff', ground: '#5a4a9a', intensity: 0.55 }));
  set.add(world.box({ size: [1.8, 0.45, 0.8], at: [-2.1, 0.23, -2.6], color: '#e46a4f' }));
  set.add(world.box({ size: [1.8, 0.6, 0.2], at: [-2.1, 0.6, -2.95], color: '#c9553d' }));
  set.add(plant([2.4, 0, -2.5], 1.1));
  set.add(plant([-2.5, 0, 1.9], 1.2));
  set.add(plant([2.2, 0, 2.2], 0.8));
  set.add(fx.dust({ center: [0, 2, -1], size: [3, 3, 3], count: 60, color: '#efe6ff', mote: 0.026 }));
  const bub = (fill, s, c) => (g, w, h) => { g.fillStyle = '#2c1821'; rr(g, 6, 6, w - 12, h * 0.75, 40); g.fill(); g.beginPath(); g.moveTo(w * 0.3, h * 0.7); g.lineTo(w * 0.22, h * 0.97); g.lineTo(w * 0.48, h * 0.75); g.fill(); g.fillStyle = fill; rr(g, 16, 16, w - 32, h * 0.75 - 20, 32); g.fill(); txt(g, s, w / 2, h * 0.41, h * 0.22, c); };
  const atak = sign(0.85, 0.6, bub('#e2def0', 'ATAK...?', '#2c1821'), { px: 300, at: [-0.7, 2.4, -0.6], rot: [0, 0.15, 0] });
  const del = sign(0.85, 0.6, bub('#ff4d5e', 'DELETE ✗', '#ffffff'), { px: 300, at: [0.7, 2.45, -0.6], rot: [0, 0.15, 0] });
  set.add(atak); set.add(del);
  set.add(fx.burst({ at: [0.7, 2.45, -0.5], t0: 9.75, count: 30, speed: 2.0, gravity: 2, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.2, mote: 0.045 }));
  set.onUpdate((t) => {
    rec.visible = t > 5.47 && Math.floor(t * 2) % 2 === 0;
    bars.forEach((g2, i) => {
      const s = popS(t, [13.03, 13.39, 13.61, 14.18][i]);
      let hh = g2.userData.h;
      if (i === 3 && t >= 15.24) hh *= (t - 15.24) * F < 6 && Math.floor((t - 15.24) * F) % 2 === 0 ? 0.3 : 0.6;
      g2.visible = s > 0.001; g2.children[0].scale.y = Math.max(1e-3, hh * s); g2.children[0].position.y = 0.5 * hh * s;
    });
    setS(atak, popS(t, 7.32) * (t < 9.12 ? 1 : 0));
    setS(del, popS(t, 9.12) * outS(t, 9.75));
    [atak, del].forEach((b, i) => { b.position.y = 2.42 + bob(t, 0.03, 0.8, i * 0.4); });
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
  const fl = world.quad({ size: [40, 40], at: [0, 0, 0], rot: [-Math.PI / 2, 0, 0], material: world.toon({ map: (() => { const t = world.tileTexture({ base: '#2a1d66', grout: '#6a55e6', n: 4, line: 4 }); t.repeat.set(20, 20); return t; })() }) });
  fl.receiveShadow = true; set.add(fl);
  set.add(world.sun({ from: [-4, 8, 6], to: [0, 0, 0], color: '#e8e0ff', intensity: 0.35, area: 10 }));
  set.add(world.ambient({ sky: '#d8d0ff', ground: '#3a2a8a', intensity: 0.6 }));
  const PH = group([0, 2.25, -1.6]);
  PH.add(world.box({ size: [2.15, 4.25, 0.2], color: '#1a1726' }));
  const edge = world.glow({ color: '#8b6cff', intensity: 1.6 });
  [[0, 2.13, 2.2, 0.04], [0, -2.13, 2.2, 0.04], [1.08, 0, 0.04, 4.3], [-1.08, 0, 0.04, 4.3]].forEach(([x, y, w, h]) => PH.add(world.box({ size: [w, h, 0.22], at: [x, y, 0], material: edge, shadow: false })));
  const header = (g, w, h) => { g.fillStyle = '#0f0b22'; g.fillRect(0, 0, w, h); g.fillStyle = '#7c5cff'; g.fillRect(0, 0, w, h * 0.1); txt(g, 'ShifuCut', w / 2, h * 0.055, h * 0.05, '#ffffff'); };
  const screens = [
    (g, w, h) => { header(g, w, h); g.setLineDash([24, 18]); g.lineWidth = 8; g.strokeStyle = '#8b6cff'; rr(g, w * 0.1, h * 0.25, w * 0.8, h * 0.4, 30); g.stroke(); g.setLineDash([]); txt(g, 'TAKE', w / 2, h * 0.4, h * 0.06, '#cbbcff'); txt(g, 'YAHAN DAALO', w / 2, h * 0.48, h * 0.045, '#cbbcff'); },
    (g, w, h) => { header(g, w, h); rr(g, w * 0.1, h * 0.3, w * 0.8, h * 0.14, 20); g.fillStyle = '#2b2160'; g.fill(); txt(g, 'TAKE 1  ✓', w / 2, h * 0.37, h * 0.06, '#7ee0a0'); txt(g, 'POORA TAKE LOADED', w / 2, h * 0.55, h * 0.04, '#ffffff'); },
    (g, w, h) => { header(g, w, h); txt(g, 'AUTO CUT', w / 2, h * 0.3, h * 0.07, '#ffffff'); txt(g, '✂', w / 2, h * 0.45, h * 0.12, '#ff8ac6'); rr(g, w * 0.1, h * 0.62, w * 0.8, h * 0.04, 12); g.fillStyle = '#2b2160'; g.fill(); rr(g, w * 0.1, h * 0.62, w * 0.6, h * 0.04, 12); g.fillStyle = '#2fd16f'; g.fill(); },
    (g, w, h) => { header(g, w, h); const gr = g.createLinearGradient(0, h * 0.12, 0, h); gr.addColorStop(0, '#3b2a8a'); gr.addColorStop(1, '#f08a3c'); g.fillStyle = gr; g.fillRect(w * 0.06, h * 0.13, w * 0.88, h * 0.82); g.fillStyle = '#fbfaf5'; g.beginPath(); g.arc(w / 2, h * 0.64, w * 0.15, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#2c1821'; g.stroke(); g.fillStyle = '#f08a3c'; rr(g, w * 0.32, h * 0.72, w * 0.36, h * 0.22, 60); g.fill(); g.stroke(); txt(g, '⚡ ASLI ENERGY ⚡', w / 2, h * 0.2, h * 0.04, '#ffd84a'); },
  ].map((d) => { const q = sign(1.92, 3.95, d, { px: 200, at: [0, 0, 0.105] }); PH.add(q); return q; });
  const pills = ['Saaf,', 'captions', 'ke saath'].map((s, i) => {
    const q = sign(1.5, 0.34, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, h / 2); g.fillStyle = '#2c1821'; g.fill(); txt(g, s, w / 2, h / 2, h * 0.55, i === 1 ? '#ffd84a' : '#ffffff'); }, { px: 260, at: [0, 1.25 - i * 0.42, 0.12], order: 2 });
    PH.add(q); return q;
  });
  set.add(PH);
  set.add(fx.burst({ at: [0, 2.6, -1.3], t0: 37.15, count: 60, speed: 2.8, gravity: 1.5, life: 1.0, color: '#ffe9a8', dir: [0, 0.4, 1], cone: 1.3, mote: 0.05 }));
  // timeline strip: one long take with the stumbles inside it
  const TL = group([0, 1.05, -0.45]);
  TL.add(world.box({ size: [3.6, 0.38, 0.06], color: '#0f0b22', shadow: false }));
  const seg = (w, color, label) => { const g2 = new THREE.Group(); g2.add(sign(w, 0.3, (g, W, H) => { rr(g, 3, 3, W - 6, H - 6, 14); g.fillStyle = color; g.fill(); g.lineWidth = 6; g.strokeStyle = '#2c1821'; g.stroke(); txt(g, label, W / 2, H / 2, H * 0.42, '#ffffff'); }, { px: 300, at: [0, 0, 0.04], order: 1 })); TL.add(g2); return g2; };
  const greens = [seg(0.75, '#2fd16f', 'TAKE 1'), seg(0.75, '#2fd16f', 'TAKE 1'), seg(0.75, '#2fd16f', 'TAKE 1')];
  const reds = [seg(0.42, '#ff4d5e', 'ATKA'), seg(0.38, '#ff4d5e', 'UMM'), seg(0.38, '#ff4d5e', 'AAH')];
  const before = { g: [-1.36, -0.13, 1.18], r: [-0.76, 0.47, 1.6] }, after = { g: [-0.78, 0.0, 0.78] };
  set.add(TL);
  reds.forEach((_, i) => set.add(fx.burst({ at: [before.r[i], 1.05, -0.35], t0: 32.44 + i * 0.07, count: 22, speed: 2.2, gravity: 4, life: 0.6, color: '#ff8a96', dir: [0, 0.5, 1], cone: 1.0, mote: 0.045 })));
  const fly = takeCard(1, [0, 0, 0], 0, 0.6); set.add(fly);
  // problem corner (left)
  const pc = group([-3.3, 0, -0.9], 0.3);
  const s1 = sign(2.2, 0.55, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 16); g.fillStyle = '#ff4d5e'; g.fill(); txt(g, 'GALTIYAN', w / 2, h / 2, h * 0.55, '#ffffff'); }, { px: 260, at: [0, 3.15, 0] });
  const s2 = sign(2.4, 0.5, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 16); g.fillStyle = '#fdf7ec'; g.fill(); txt(g, '= EDITING KI PROBLEM', w / 2, h / 2, h * 0.42, '#2c1821'); }, { px: 260, at: [0, 2.55, 0] });
  const s3 = sign(2.4, 0.5, (g, w, h) => { rr(g, 4, 4, w - 8, h - 8, 16); g.fillStyle = '#7c5cff'; g.fill(); txt(g, 'TUMHARI PROBLEM?', w / 2, h / 2, h * 0.45, '#ffffff'); }, { px: 260, at: [0, 1.98, 0] });
  const px3 = stampX(0.9, [0, 1.98, 0.05]);
  [s1, s2, s3, px3].forEach((s) => pc.add(s));
  set.add(pc);
  const toks = [[-0.6, 3.6, 1.2, '#7c5cff'], [2.1, 3.2, 1.2, '#f08a3c'], [-1.4, 0.6, 2.2, '#3fa8a0'], [1.6, 0.5, 2.4, '#e94b6a'], [-5.6, 2.2, 0.6, '#ffd84a'], [4.8, 2.6, 0.8, '#7c5cff']].map(([x, y, z, c]) => { const m = world.box({ size: [0.36, 0.5, 0.06], at: [x, y, z], color: c }); set.add(m); return [m, y]; });
  set.add(fx.dust({ center: [0, 2.2, -0.5], size: [9, 4, 4], count: 90, color: '#cbb8ff', mote: 0.03, intensity: 1.2 }));

  set.onUpdate((t) => {
    const si = t < 29.02 ? 0 : t < 29.4 ? 1 : t < 34.0 ? 2 : 3;
    screens.forEach((q, i) => { q.visible = i === si; });
    pills.forEach((q, i) => setS(q, popS(t, [37.15, 37.78, 38.33][i])));
    const k = easeOut((t - 32.48) / 0.45);
    greens.forEach((g2, i) => { g2.position.x = before.g[i] + (after.g[i] - before.g[i]) * k; });
    reds.forEach((g2, i) => {
      g2.position.x = before.r[i];
      const hit = [29.41, 30.89, 31.19][i];
      const flash = t >= hit && (t - hit) * F < 3 ? 1.18 : 1;
      setS(g2, outS(t, 32.44 + i * 0.07) * flash);
      g2.position.y = t >= hit && t < 32.44 ? Math.sin(t * 40 + i) * 0.015 : 0;
    });
    const t0 = 28.5, u = clamp01((t - t0) / 0.52), e = u * u;
    fly.visible = t >= 27.2 && t < 29.02;
    const a = [1.6, 2.7, 0.3], b = [0, 2.6, -1.4];
    const uu = t < t0 ? 0 : e;
    fly.position.set(a[0] + (b[0] - a[0]) * uu, a[1] + (b[1] - a[1]) * uu + Math.sin(u * Math.PI) * 0.5 + (t < t0 ? bob(t, 0.04, 0.8) : 0), a[2] + (b[2] - a[2]) * uu);
    fly.scale.setScalar(1 - 0.55 * uu); fly.rotation.z = (1 - u) * 0.4;
    setS(s1, popS(t, 19.8)); setS(s2, popS(t, 20.63)); setS(s3, popS(t, 22.99)); setS(px3, popS(t, 24.44));
    toks.forEach(([m, y], i) => { m.position.y = y + bob(t, 0.12, 0.25, i * 0.17); m.rotation.y = t * 0.6 + i; m.rotation.z = bob(t, 0.2, 0.3, i * 0.2); });
  });
  return set;
}

// ---------------------------------------------------------------- the video
export default defineVideo({
  cast: {
    creator: {
      body: { color: '#f08a3c', pattern: 'buttons', accent: '#fff3e0' },
      hair: { style: 'bowl', color: '#24181c' },
      expr: 'neutral',
    },
  },
  props: {
    take1: () => {
      const g = new THREE.Group();
      const c = takeCard(1, [0, 0.22, 0.03], 0, 0.42); g.add(c);
      return g;
    },
    phone: () => {
      const g = new THREE.Group();
      g.add(world.box({ size: [0.13, 0.24, 0.025], at: [0, 0.1, 0.02], color: '#1c1a26' }));
      g.add(world.quad({ size: [0.11, 0.21], at: [0, 0.1, 0.034], material: world.glow({ color: '#9fd8ff', intensity: 1.2 }) }));
      return world.outlineProp(g, { width: 0.008 });
    },
  },
  sets: { trash: trashRoom, studio, app: appSpace },

  shots: [
    { // 0.0 Pehla take, galti se bhi delete mat karna.
      id: 'open', set: 'trash', start: 0,
      camera: [
        orbit({ t: 0, target: [0.7, 2.1, -0.5], dist: 4.6, yaw: 16, pitch: 4, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 2.2, frames: 10, target: [0.7, 1.8, -0.4], dist: 5.0, yaw: 6, pitch: 6, push: 0.04, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [1.45, 0, 0.4], face: -30,
          track: [
            { t: 0, pose: ['stand', { headTurn: -25 }], expr: 'worried' },
            { t: 1.65, pose: 'shock', expr: 'surprised' },
            { t: 2.3, pose: ['push', { headTurn: -20 }], expr: 'angry' },
            { t: 2.95, pose: ['point', { headTurn: -20 }], expr: 'angry' },
          ],
        },
      },
    },
    { // 3.3 Hum sab yahi karte hain. Pehla take record karte hain,
      id: 'record', set: 'studio', start: 3.3, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 3.1, target: [0, 1.4, -0.4], dist: 3.6, yaw: 40, pitch: 5, fov: 58, push: 0.04, arc: 2.4 }),
        orbit({ t: 5.4, frames: 12, target: [-0.1, 1.6, -0.8], dist: 2.6, yaw: 44, pitch: 3, push: 0.04, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0, 0, -0.9], face: 0,
          track: [
            { t: 3.1, pose: 'hips', expr: 'smug' },
            { t: 4.79, pose: 'wave1', expr: 'happy' },
            { t: 5.47, pose: 'pointFwd', expr: 'excited' },
            { t: 6.1, pose: 'point' },
          ],
          talk: [[4.79, 6.6]],
        },
      },
    },
    { // 6.6 ek jagah atak jaate hain, aur seedha delete.
      id: 'atak', set: 'studio', start: 6.6, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 6.45, target: [0, 1.85, -0.7], dist: 2.6, yaw: 46, pitch: 2, fov: 58, push: 0.045, arc: -1.6 }),
        orbit({ t: 9.0, frames: 10, target: [0.3, 1.9, -0.7], dist: 2.7, yaw: 52, pitch: 2, push: 0.04, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0, 0, -0.9], face: 0,
          track: [
            { t: 6.45, pose: 'pointFwd', expr: 'happy' },
            { t: 7.32, pose: 'shock', expr: 'surprised' },
            { t: 7.6, pose: ['think', { headTilt: -8 }], expr: 'worried' },
            { t: 8.53, pose: 'facepalm', expr: 'angry' },
            { t: 9.12, pose: ['pointFwd', { lean: 6 }], expr: 'furious' },
          ],
          talk: [[6.6, 7.32]],
        },
      },
    },
    { // 9.9 Phir doosra, teesra, chautha.
      id: 'pile', set: 'trash', start: 9.9, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 9.7, target: [0.5, 2.2, -0.8], dist: 5.4, yaw: -14, pitch: 5, fov: 58, push: 0.05, arc: 2 }),
        orbit({ t: 11.1, frames: 10, target: [0.4, 2.3, -0.9], dist: 4.6, yaw: -22, pitch: 6, push: 0.05, arc: 2 }),
      ],
      actors: {
        creator: {
          at: [1.15, 0, 0.35], face: -40,
          track: [
            { t: 9.7, pose: ['point', { headTurn: -20 }], expr: 'bored' },
            { t: 10.3, pose: ['pointFwd', { headTurn: -20 }] },
            { t: 11.14, pose: ['point', { headTurn: -20 }], expr: 'sad' },
            { t: 11.76, pose: 'shrug', expr: 'sad' },
          ],
        },
      },
    },
    { // 12.52 Aur har take ke saath energy thodi kam.
      id: 'energy', set: 'studio', start: 12.52, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 12.35, target: [0, 2.1, -2.4], dist: 4.1, yaw: 12, pitch: 4, fov: 58, push: 0.045, arc: -1.8 }),
        orbit({ t: 14.9, frames: 10, target: [-0.15, 2.05, -2.6], dist: 3.6, yaw: 6, pitch: 2, push: 0.05, arc: 1.5 }),
      ],
      actors: {
        creator: {
          at: [-0.6, 0, -1.9], face: 12,
          track: [
            { t: 12.35, pose: ['stand', { headTurn: 30 }], expr: 'neutral' },
            { t: 13.61, pose: ['stand', { headNod: -6 }], expr: 'bored' },
            { t: 14.18, pose: ['crossed', { headNod: -10 }], expr: 'sad' },
            { t: 15.24, pose: 'cower', expr: 'dead' },
          ],
        },
      },
    },
    { // 15.49 Sach yeh hai ki pehle take mein energy sabse asli hoti hai.
      id: 'sach', set: 'trash', start: 15.49, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 15.3, target: [0, 1.8, -1.0], dist: 4.6, yaw: 6, pitch: 4, fov: 58, push: 0.045, arc: -2 }),
        orbit({ t: 16.9, frames: 14, target: [-0.75, 2.4, -0.9], dist: 4.2, yaw: 4, pitch: -2, push: 0.045, arc: 1.8 }),
      ],
      actors: {
        creator: {
          at: [1.35, 0, 0.1], face: -35,
          track: [
            { t: 15.3, pose: ['crossed', { headTurn: -20 }], expr: 'skeptical' },
            { t: 17.0, pose: 'shock', expr: 'surprised' },
            { t: 17.63, pose: ['pointUp', { headTurn: -25 }], expr: 'excited' },
            { t: 19.3, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 19.8 Galtiyan toh bas editing ki problem hain. Aur woh problem ab tumhari nahi.
      id: 'problem', set: 'app', start: 19.8, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 19.6, target: [-3.0, 2.1, -0.6], dist: 5.2, yaw: 14, pitch: 4, fov: 58, push: 0.045, arc: 2 }),
        orbit({ t: 22.9, frames: 12, target: [-3.1, 2.0, -0.6], dist: 4.4, yaw: 20, pitch: 2, push: 0.045, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [-2.05, 0, 0.35], face: -20,
          track: [
            { t: 19.6, pose: ['think', { headTurn: -30 }], expr: 'skeptical' },
            { t: 20.63, pose: ['point', { headTurn: -30 }], expr: 'neutral' },
            { t: 22.99, pose: 'shrug', expr: 'worried' },
            { t: 24.44, pose: 'crossed', expr: 'smug' },
          ],
        },
      },
    },
    { // 24.93 Pehla take rakho, poora.
      id: 'rakho', set: 'trash', start: 24.93, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 24.75, target: [0.6, 1.6, 0.0], dist: 3.4, yaw: -10, pitch: 6, fov: 58, push: 0.05, arc: 2.2 }),
        orbit({ t: 26.4, frames: 10, target: [0.6, 1.7, 0.0], dist: 2.8, yaw: -2, pitch: 2, push: 0.05, arc: -1.6 }),
      ],
      actors: {
        creator: {
          at: [0.65, 0, 0.2], face: -8,
          track: [
            { t: 24.75, pose: 'holdUp', expr: 'happy', hold: { R: 'take1' } },
            { t: 25.81, pose: ['holdUp', { headTurn: -15 }], expr: 'smug' },
            { t: 26.53, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 27.27 Phir ShifuCut pe daal do.
      id: 'import', set: 'app', start: 27.27, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 27.1, target: [0.4, 2.1, -1.0], dist: 5.6, yaw: 14, pitch: 5, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 28.6, frames: 12, target: [0.1, 2.35, -1.4], dist: 4.4, yaw: -6, pitch: 2, push: 0.045, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [1.45, 0, -0.3], face: -35,
          track: [
            { t: 27.1, pose: ['point', { headTurn: -25 }], expr: 'excited' },
            { t: 29.02, pose: 'cheer' },
          ],
        },
      },
    },
    { // 29.41 Atke hue hisse, umm, aah, sab khud kat jaate hain.
      id: 'cut', set: 'app', start: 29.41, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 29.25, target: [0, 1.15, -0.5], dist: 2.9, yaw: 10, pitch: 10, fov: 58, push: 0.04, arc: 2 }),
        orbit({ t: 32.3, frames: 10, target: [0, 1.2, -0.6], dist: 3.4, yaw: -6, pitch: 13, push: 0.04, arc: -1.6 }),
      ],
      actors: { creator: { at: [1.45, 0, -0.3], face: -35, track: [{ t: 29.25, pose: 'hips', expr: 'smug' }, { t: 32.44, pose: 'cheer', expr: 'excited' }] } },
    },
    { // 34.02 Jo bachta hai, woh tumhari asli energy hai. Saaf, captions ke saath.
      id: 'asli', set: 'app', start: 34.02, transition: { type: 'dissolve', frames: 8 },
      camera: [
        orbit({ t: 33.85, target: [0.3, 2.2, -1.4], dist: 4.6, yaw: 10, pitch: 2, fov: 58, push: 0.06, arc: -1.8 }),
        orbit({ t: 37.0, frames: 12, target: [0, 2.7, -1.5], dist: 3.6, yaw: 4, pitch: 0, push: 0.05, arc: 1.4 }),
      ],
      actors: {
        creator: {
          at: [1.45, 0, -0.6], face: -30,
          track: [
            { t: 33.85, pose: ['pointUp', { headTurn: -30 }], expr: 'happy' },
            { t: 36.1, pose: 'cheer', expr: 'excited' },
            { t: 37.15, pose: 'hips', expr: 'smug' },
          ],
        },
      },
    },
    { // 38.66 Toh agli baar delete se pehle yaad rakhna... pehla take hi tumhara best take tha.
      id: 'yaad', set: 'trash', start: 38.66, transition: { type: 'dissolve', frames: 10 },
      camera: [
        orbit({ t: 38.5, target: [1.9, 1.3, -0.5], dist: 3.0, yaw: -24, pitch: 8, fov: 58, push: 0.045, arc: 2 }),
        orbit({ t: 41.95, frames: 14, target: [0.4, 2.3, -0.8], dist: 4.4, yaw: -8, pitch: 2, push: 0.045, arc: -1.8 }),
      ],
      actors: {
        creator: {
          at: [1.6, 0, -0.1], face: -60,
          track: [
            { t: 38.5, pose: ['point', { headTurn: 10 }], expr: 'bored' },
            { t: 39.9, pose: 'shock', expr: 'surprised' },
            { t: 40.55, pose: 'think', expr: 'smug' },
            { t: 42.07, pose: ['pointUp', { headTurn: -30 }], expr: 'excited' },
            { t: 43.66, pose: 'cheer', expr: 'excited' },
          ],
        },
      },
    },
    { // 44.91 Yeh video save kar lo ... comment mein TAKE1 likho.
      id: 'cta', set: 'trash', start: 44.91, transition: { type: 'dissolve', frames: 6 },
      camera: [
        orbit({ t: 44.75, target: [0.5, 2.0, -0.5], dist: 4.2, yaw: 8, pitch: 2, fov: 58, push: 0.05, arc: -2 }),
        orbit({ t: 48.55, frames: 10, target: [-0.4, 2.7, -1.8], dist: 5.0, yaw: 2, pitch: -4, push: 0.06, arc: 1.6 }),
      ],
      actors: {
        creator: {
          at: [0.85, 0, 0.3], face: -10,
          track: [
            { t: 44.75, pose: 'pointFwd', expr: 'happy' },
            { t: 45.63, pose: ['mirror', 'pointUp'], expr: 'excited' },
            { t: 47.7, pose: 'pointFwd', expr: 'smug' },
            { t: 48.85, pose: 'cheer', expr: 'happy' },
          ],
        },
      },
    },
  ],

  fx: [
    fx.flash({ t: 43.66, frames: 4, strength: 0.3, bloom: 0.5, color: '#fff2c0' }),
    fx.flash({ t: 48.85, frames: 4, strength: 0.4, bloom: 0.6, color: '#ffe6b0' }),
  ],

  audio: {
    vo: 'audio/vo.mp3',
    tail: 0.28,
    music: { file: 'audio/music.mp3', underDb: 23, sections: [{ t: 38.66, gainDb: -7 }, { t: 43.66, gainDb: 0 }] },
    sfx: [
      { t: 0.1, file: 'audio/swoosh.wav', peakDb: -22 },
      { t: 2.3, file: 'audio/punch.wav', peakDb: -14 },
      { t: 5.47, file: 'audio/shutter.wav', peakDb: -24 },
      { t: 7.32, file: 'audio/bubble.wav', peakDb: -21 },
      { t: 9.12, file: 'audio/bubble.wav', peakDb: -21 },
      { t: 9.75, file: 'audio/poof.wav', peakDb: -20 },
      { t: 10.3, file: 'audio/thud.wav', peakDb: -20 },
      { t: 11.14, file: 'audio/thud.wav', peakDb: -18 },
      { t: 11.76, file: 'audio/thud.wav', peakDb: -16 },
      { t: 13.03, file: 'audio/pop.wav', peakDb: -24 },
      { t: 14.18, file: 'audio/pop.wav', peakDb: -24 },
      { t: 15.24, file: 'audio/fail.wav', peakDb: -20 },
      { t: 17.0, file: 'audio/sparkle.wav', peakDb: -20 },
      { t: 18.57, file: 'audio/ding.wav', peakDb: -20 },
      { t: 19.62, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 20.63, file: 'audio/pop.wav', peakDb: -22 },
      { t: 22.99, file: 'audio/pop.wav', peakDb: -22 },
      { t: 24.44, file: 'audio/punch.wav', peakDb: -15 },
      { t: 26.53, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 27.1, file: 'audio/whoosh.wav', peakDb: -18 },
      { t: 29.02, file: 'audio/pop.wav', peakDb: -22 },
      { t: 29.41, file: 'audio/click.wav', peakDb: -24 },
      { t: 30.89, file: 'audio/bubble.wav', peakDb: -24 },
      { t: 32.44, file: 'audio/snip.wav', peakDb: -18 },
      { t: 32.48, file: 'audio/poof.wav', peakDb: -21 },
      { t: 37.15, file: 'audio/sparkle.wav', peakDb: -22 },
      { t: 38.5, file: 'audio/whoosh.wav', peakDb: -20 },
      { t: 39.9, file: 'audio/click.wav', peakDb: -22 },
      { t: 43.66, file: 'audio/boom.wav', peakDb: -12 },
      { t: 45.63, file: 'audio/pop.wav', peakDb: -21 },
      { t: 48.85, file: 'audio/hit.wav', peakDb: -12 },
    ],
  },
});
