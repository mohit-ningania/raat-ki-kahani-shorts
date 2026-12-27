// kit.js: small helpers for this video (frame-locked overlay, exact framing, rounded boxes, labels).
import { THREE, world } from 'acs';
import * as P from '../_pro/pro.js';

export const WHITE = 0.88;                      // paper white: stays under the bloom threshold
const D2R = Math.PI / 180;

/** camera key from "where is this point in the frame": h = visible height (units) at the point, v = its height in the frame (0 top .. 1 bottom), u = horizontal (0 left .. 1 right). */
export function fr(t, p, h, v = 0.42, yaw = 0, { u = 0.5, pitch = 3, fov = 44, frames, ease, push = 0.05, arc = 2, roll = 0 } = {}) {
  const d = h / (2 * Math.tan((fov * D2R) / 2)), a = yaw * D2R, b = pitch * D2R;
  const up = (0.5 - v) * h, rt = (0.5 - u) * h * 0.5625;       // target relative to p, in screen axes
  const right = [Math.cos(a), 0, -Math.sin(a)], upv = [-Math.sin(a) * Math.sin(b), Math.cos(b), -Math.cos(a) * Math.sin(b)];
  const look = [0, 1, 2].map((i) => p[i] + right[i] * rt - upv[i] * up);
  const dir = [Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)];
  return { t, pos: look.map((x, i) => x + dir[i] * d), look, fov, push, arc, roll, ...(frames ? { frames } : {}), ...(ease ? { ease } : {}) };
}

/** frame-locked overlay group: children use frame units (height = 1, width = 0.5625, origin = centre). */
export function hudGroup(set) {
  const o = new THREE.Group(), i = new THREE.Group(); o.add(i); i.position.z = -0.5; o.userData.inner = i;
  set.add(o, 'hud'); return i;
}
export const hudSync = (ctx) => {
  const o = ctx.set.get('hud'); if (!o) return; const c = ctx.camera;
  o.position.copy(c.position); o.quaternion.copy(c.quaternion);
  o.userData.inner.scale.setScalar(Math.tan((c.fov * D2R) / 2));
};
/** canvas sign for the overlay (always on top). */
export function hsign(w, h, draw, { at = [0, 0, 0], order = 60, px = 1700, rot, dim = WHITE } = {}) {
  const q = P.sign(w, h, draw, { px, at, rot, order }); q.material.depthTest = false; q.material.fog = false; q.material.color.setScalar(dim); return q;
}
/** in-world sign, paper white kept under the bloom threshold. */
export function wsign(w, h, draw, o = {}) { const q = P.sign(w, h, draw, { px: 420, ...o }); q.material.color.setScalar(o.dim ?? WHITE); return q; }

/** shot update = extra fns + camera language + overlay sync. */
export const cam = (o = {}, ...fns) => P.chain(...fns, P.camFx(o), hudSync);

export function rshape(w, h, r) {
  const s = new THREE.Shape(), a = w / 2, b = h / 2; r = Math.min(r, a * 0.99, b * 0.99);
  s.moveTo(-a + r, -b); s.lineTo(a - r, -b); s.quadraticCurveTo(a, -b, a, -b + r); s.lineTo(a, b - r); s.quadraticCurveTo(a, b, a - r, b);
  s.lineTo(-a + r, b); s.quadraticCurveTo(-a, b, -a, b - r); s.lineTo(-a, -b + r); s.quadraticCurveTo(-a, -b, -a + r, -b); return s;
}
/** rounded box, centred. */
export function rbox(w, h, d, r, material, at = [0, 0, 0], rot) {
  const bv = Math.min(r * 0.6, d * 0.3);
  const g = new THREE.ExtrudeGeometry(rshape(w - bv * 2, h - bv * 2, r), { depth: d - bv * 2, bevelEnabled: true, bevelSize: bv, bevelThickness: bv, bevelSegments: 3, curveSegments: 8 });
  g.translate(0, 0, -(d - bv * 2) / 2);
  const m = new THREE.Mesh(g, typeof material === 'string' ? P.toon(material) : material); m.position.set(...at); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; return m;
}
export function mesh(geo, material, at = [0, 0, 0], rot) {
  const m = new THREE.Mesh(geo, typeof material === 'string' ? P.toon(material) : material); m.position.set(...at); if (rot) m.rotation.set(...rot); m.castShadow = m.receiveShadow = true; return m;
}
export const ball = (r, material, at) => mesh(new THREE.SphereGeometry(r, 20, 14), material, at);
export const cyl = (r0, r1, h, material, at, rot, n = 24) => mesh(new THREE.CylinderGeometry(r0, r1, h, n), material, at, rot);
export const torus = (r, k, material, at, rot, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(r, k, 10, 36, arc), material, at, rot);

/** instanced balls: pts [[x,y,z,s]], colors[]; userData.level(k) scales brightness. */
export function bulbs(pts, colors, { r = 0.03, lit = 1.12, unlit = false } = {}) {
  const mat = unlit ? P.toon('#ffffff') : new THREE.MeshBasicMaterial({ color: new THREE.Color(1, 1, 1).multiplyScalar(lit), toneMapped: false });
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(r, 10, 8), mat, pts.length); im.frustumCulled = false;
  const M = new THREE.Matrix4(), c = new THREE.Color();
  pts.forEach(([x, y, z, s = 1], i) => { M.makeScale(s, s, s); M.setPosition(x, y, z); im.setMatrixAt(i, M); im.setColorAt(i, c.set(colors[i % colors.length])); });
  im.userData.level = (k) => mat.color.setScalar(k);
  return im;
}
/** phone body with a live canvas screen (for anything that is not the app itself). draw(g, w, h, t). */
export function livePhone(w, draw, { W = 540, H = 1120, body = '#17141c', bright = 0.9 } = {}) {
  const g = new THREE.Group(), h = (w * H) / W;
  g.add(rbox(w * 1.09, h * 1.045, w * 0.09, w * 0.13, body, [0, 0, -w * 0.05]));
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const q = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, fog: false, color: new THREE.Color(bright, bright, bright) }));
  q.position.z = w * 0.012; q.renderOrder = 3; g.add(q);
  let last = null;
  g.userData.tick = (t) => { const k = t.toFixed(3); if (k === last) return; last = k; x.clearRect(0, 0, W, H); x.save(); P.rr(x, 0, 0, W, H, W * 0.12); x.clip(); draw(x, W, H, t); x.restore(); tex.needsUpdate = true; };
  g.userData.tick(0);
  return g;
}
