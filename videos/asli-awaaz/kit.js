// Shared helpers for the "real human vs generated" pair (en-human, asli-awaaz): calm signs, dynamic
// signs, sculpted plastic heads (solid <-> wireframe cut), waveform bars, coins, comment card.
import { world, THREE, mulberry32, hash } from 'acs';
import * as P from '../_pro/pro.js';
const { rr, txt, fit, pop, setS, seg, E, clamp01, lerp, toon } = P;

export const WHITE = '#e6e4de';                       // paper white that stays under the bloom threshold
export const M = 0.86;                                // brightness of every sign
/** steady canvas sign, kept under the bloom threshold. */
export function S(w, h, draw, o = {}) { const q = P.sign(w, h, draw, { px: 240, order: 4, ...o }); q.material.color.setScalar(o.m ?? M); return q; }
export function pill(w, h, label, { bg = '#15323a', fg = '#ffffff', rim = '#ffffff', ...o } = {}) {
  return S(w, h, (g, W, H) => {
    rr(g, 5, 5, W - 10, H - 10, H / 2 - 5); g.fillStyle = rim; g.fill();
    rr(g, 15, 15, W - 30, H - 30, H / 2 - 15); g.fillStyle = bg; g.fill();
    txt(g, label, W / 2, H / 2 + 2, fit(g, label, H * 0.52, W * 0.82), fg);
  }, { px: 260, order: 6, ...o });
}
/** sign redrawn only when key(t) changes: { q, tick(t) }. */
export function dyn(w, h, key, draw, o = {}) {
  const px = o.px ?? 240, W = Math.round(w * px), H = Math.round(h * px);
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const q = world.quad({ size: [w, h], at: o.at ?? [0, 0, 0], rot: o.rot, material: world.flat({ map: tex, transparent: true, depthWrite: false }) });
  q.renderOrder = o.order ?? 4; q.material.color.setScalar(o.m ?? M);
  let last = null;
  return { q, tick(t) { const k = String(key(t)); if (k === last) return; last = k; g.clearRect(0, 0, W, H); draw(g, W, H, key(t), t); tex.needsUpdate = true; } };
}
export const pw = (t, pts) => { if (t <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return lerp(x, y, (t - a) / (b - a)); } return pts[pts.length - 1][1]; };
export const within = (t, a, b) => t >= a && t < b;
export const show = (o, t, a, b, d = 0.3) => setS(o, within(t, a, b) ? pop(t, a, d) : 0);
export const box = (size, at, color, extra = {}) => world.box({ size, at, color, ...extra });
export const cyl = (r1, r2, h, at, color, seg_ = 24, extra = {}) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg_), toon(color, extra)); m.position.set(...at); m.castShadow = m.receiveShadow = true; return m; };
export const ball = (r, at, color, sc) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), toon(color)); m.position.set(...at); if (sc) m.scale.set(...sc); m.castShadow = true; return m; };

// ---------------------------------------------------------------- waveform bars
/** row of rounded bars; amp(i, t) 0..1. Returns { group, tick(t, on) } */
export function waveBars({ n = 17, w = 2, h = 0.6, colors = ['#ffc94a'], amp, depth = 0.05, at = [0, 0, 0], rot = [0, 0, 0] }) {
  const group = new THREE.Group(); group.position.set(...at); group.rotation.set(...rot);
  const bw = (w / n) * 0.58, bars = [];
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(bw / 2, 1, 6, 12), world.flat({ color: new THREE.Color(colors[i % colors.length]).multiplyScalar(0.9) }));
    m.position.x = -w / 2 + (i + 0.5) * (w / n); m.scale.z = depth / bw; group.add(m); bars.push(m);
  }
  return { group, bars, tick(t, on = 1) { bars.forEach((b, i) => { const a = Math.max(0.05, amp(i, t) * on); b.scale.y = a * h; b.position.y = 0; }); } };
}
export const humanAmp = (seed) => (i, t) => { const k = hash(i, seed), f = 2.2 + k * 3.5; return clamp01(0.18 + 0.75 * Math.abs(Math.sin(t * f + k * 6.3)) * (0.35 + 0.65 * hash(i, seed + 3)) * (0.6 + 0.4 * Math.sin(t * 1.7 + i * 0.35))); };

// ---------------------------------------------------------------- coins
export function coin(sym = '$', r = 0.13) {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, r * 0.28, 28), toon('#e8a92c')); c.rotation.x = Math.PI / 2; g.add(c);
  const tex = coin.tex ??= {}; tex[sym] ??= world.drawnTexture(128, 128, (x, w, h) => { x.fillStyle = '#ffcf4d'; x.beginPath(); x.arc(64, 64, 62, 0, 7); x.fill(); x.lineWidth = 8; x.strokeStyle = '#b8791a'; x.beginPath(); x.arc(64, 64, 50, 0, 7); x.stroke(); txt(x, sym, 64, 68, 70, '#8a5510'); });
  for (const s of [1, -1]) { const q = new THREE.Mesh(new THREE.CircleGeometry(r * 0.97, 28), world.flat({ map: tex[sym] })); q.material.color.setScalar(0.92); q.position.z = s * r * 0.15; if (s < 0) q.rotation.y = Math.PI; g.add(q); }
  return g;
}

// ---------------------------------------------------------------- sculpted heads (head space: |x| < 1, y -1.3..1.3, face +z)
const gauss = (x, s) => Math.exp(-((x / s) ** 2));
function deform(geo, feat = true) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const k = y < 0 ? 1 - 0.36 * Math.pow(-y, 1.7) : 1, X = x * 0.93 * k, Y = y * 1.27; let Z = z * (y < 0 ? 1 - 0.16 * y * y : 1);
    if (feat && z > 0.1) {
      const f = P.clamp01((z - 0.1) * 3);
      Z = Z * 0.95 + f * (0.21 * gauss(X, 0.12) * gauss(Y + 0.14, 0.17) + 0.1 * gauss(X, 0.09) * gauss(Y - 0.14, 0.22) - 0.07 * gauss(Math.abs(X) - 0.36, 0.2) * gauss(Y - 0.07, 0.14) + 0.05 * gauss(X, 0.24) * gauss(Y + 0.52, 0.11) + 0.05 * gauss(X, 0.22) * gauss(Y + 0.98, 0.18));
    }
    p.setXYZ(i, X, Y, Z);
  }
  geo.computeVertexNormals(); return geo;
}
const VERT = `varying vec3 vP; varying vec3 vN; varying float vD; varying vec3 vV; void main(){ mat4 im=mat4(1.0);
#ifdef USE_INSTANCING
 im=instanceMatrix;
#endif
 vP=position; vN=normalize(normalMatrix*mat3(im)*normal); vec4 mv=modelViewMatrix*im*vec4(position,1.0); vD=-mv.z; vV=normalize(-mv.xyz); gl_Position=projectionMatrix*mv; }`;
const VERTL = `varying vec3 vP; varying float vD; void main(){ vP=position; vec4 mv=modelViewMatrix*vec4(position,1.0); vD=-mv.z; gl_Position=projectionMatrix*mv; }`;
const FRAG = `uniform vec3 uCol; uniform sampler2D uMap; uniform float uFill,uMask,uLow,uHasMap,uHole,uCut,uGrey,uFogD,uRim,uDim; uniform vec3 uFogC,uGreyC,uEdge; varying vec3 vP; varying vec3 vN; varying float vD; varying vec3 vV;
void main(){
  if(vP.y>uCut){ if(uFill<0.5) discard; vec3 n=normalize(vN); float f=1.0-max(dot(n,vV),0.0); vec3 w=vec3(0.004,0.035,0.045)+uEdge*(0.10*max(n.y*0.5+0.5,0.0)+0.55*f*f); if(vP.z>0.02){ vec4 m=texture2D(uMap,vec2((vP.x+1.0)*0.5,(vP.y+1.3)/2.6)); w+=uEdge*0.62*m.a*(1.0-0.8*smoothstep(0.35,0.8,dot(m.rgb,vec3(0.33))))*smoothstep(0.12,0.5,distance(m.rgb,uCol)); } gl_FragColor=vec4(w*uDim,1.0); return; }
  if(vP.y<uLow) discard;
  if(uMask>0.5){ if(vP.z<0.0||pow(vP.x/0.72,2.0)+pow((vP.y+0.12)/0.92,2.0)>1.0) discard; }
  if(uHole>1.5 && vP.z>0.0){ if(pow(vP.x/0.72,2.0)+pow((vP.y+0.12)/0.92,2.0)<1.0) discard; } else if(uHole>0.5 && vP.z>0.0){ float e=pow(vP.x/0.80,2.0)+pow((vP.y+0.30)/1.02,2.0); if(e<1.0) discard; }
  vec3 c=uCol; if(uHasMap>0.5 && vP.z>0.02){ vec4 m=texture2D(uMap,vec2((vP.x+1.0)*0.5,(vP.y+1.3)/2.6)); c=mix(c,m.rgb,m.a*smoothstep(0.02,0.2,vP.z)); }
  float lum=dot(c,vec3(0.3,0.59,0.11)); c=mix(c,uGreyC*(0.25+lum*1.0),uGrey);
  vec3 N=normalize(vN); if(!gl_FrontFacing) N=-N; vec3 L=normalize(vec3(-0.45,0.65,0.75));
  float d=0.5+0.5*dot(N,L); vec3 col=c*(0.30+0.66*d*d);
  float s=pow(max(dot(N,normalize(L+vV)),0.0),46.0); col+=vec3(0.26)*s*(1.0-uGrey*0.5);
  col+=uEdge*pow(1.0-max(dot(N,vV),0.0),3.0)*uRim;
  col+=uEdge*0.9*smoothstep(0.07,0.0,uCut-vP.y);
  col*=uDim; float fg=1.0-exp(-pow(vD*uFogD,2.0)); gl_FragColor=vec4(mix(col,uFogC,fg),1.0); }`;
const FRAGL = `uniform float uCut,uFogD; uniform vec3 uEdge,uFogC; varying vec3 vP; varying float vD; void main(){ if(vP.y<uCut) discard; float a=mix(0.10,0.8,smoothstep(-0.25,0.35,vP.z)); float fg=1.0-exp(-pow(vD*uFogD,2.0)); gl_FragColor=vec4(mix(uEdge,uFogC,fg),a); }`;

const lazy = (f) => { let v; return () => (v ??= f()); };
const G = {
  head: lazy(() => deform(new THREE.SphereGeometry(1, 60, 46))),
  headLo: lazy(() => deform(new THREE.SphereGeometry(1, 34, 26))),
  shell: lazy(() => { const g = deform(new THREE.SphereGeometry(1, 40, 30), false); g.scale(1.1, 1.08, 1.12); g.translate(0, 0.03, -0.04); return g; }),
  wire: lazy(() => { const g = deform(new THREE.SphereGeometry(1, 60, 46)); const w = deform(new THREE.SphereGeometry(1, 30, 23)); g.dispose(); w.scale(1.012, 1.008, 1.02); return new THREE.WireframeGeometry(w); }),
  neck: lazy(() => { const g = new THREE.CylinderGeometry(0.36, 0.46, 1.0, 24); g.translate(0, -1.5, -0.12); return g; }),
  bust: lazy(() => { const g = new THREE.SphereGeometry(1, 36, 20); g.scale(1.62, 0.92, 0.8); g.translate(0, -2.62, -0.15); return g; }),
  bustW: lazy(() => { const g = new THREE.SphereGeometry(1, 22, 12); g.scale(1.75, 0.85, 0.82); g.translate(0, -2.55, -0.15); return new THREE.WireframeGeometry(g); }),
  long: lazy(() => { const g = new THREE.SphereGeometry(1, 32, 24); g.scale(1.22, 1.75, 0.72); g.translate(0, -0.62, -0.62); return g; }),
  bob: lazy(() => { const g = new THREE.SphereGeometry(1, 32, 24); g.scale(1.24, 1.08, 0.85); g.translate(0, -0.18, -0.4); return g; }),
};
/** symmetric doll face, drawn on a transparent map (planar projected on the front of the head). */
export function faceMap({ lip = '#d65a6c', eye = '#4a86a8', brow = '#4a2f22', skin = '#f0c3a0', blank = false, mono = false } = {}) {
  return world.drawnTexture(512, 666, (g, w, h) => {
    const X = (x) => (x + 1) * w / 2, Y = (y) => h - (y + 1.3) / 2.6 * h, U = w / 2;
    for (const s of [-1, 1]) {
      let gr = g.createRadialGradient(X(s * 0.5), Y(-0.2), 0, X(s * 0.5), Y(-0.2), U * 0.3); gr.addColorStop(0, mono ? 'rgba(90,100,108,0.25)' : 'rgba(235,110,110,0.35)'); gr.addColorStop(1, mono ? 'rgba(90,100,108,0)' : 'rgba(235,110,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      if (blank) continue;
      const ex = X(s * 0.36), ey = Y(0.06);
      g.fillStyle = mono ? 'rgba(70,78,86,0.4)' : 'rgba(120,70,80,0.35)'; g.beginPath(); g.ellipse(ex, ey - 12, U * 0.24, U * 0.15, 0, 0, 7); g.fill();
      g.save(); g.beginPath(); g.moveTo(ex - U * 0.2, ey + 3); g.quadraticCurveTo(ex, ey - U * 0.21, ex + U * 0.2, ey + (s > 0 ? -5 : 3)); g.quadraticCurveTo(ex, ey + U * 0.14, ex - U * 0.2, ey + (s < 0 ? -5 : 3)); g.closePath(); g.fillStyle = '#f2f2f0'; g.fill(); g.clip();
      g.fillStyle = eye; g.beginPath(); g.arc(ex, ey - 4, U * 0.105, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = 'rgba(0,0,0,0.45)'; g.stroke();
      g.fillStyle = '#10141a'; g.beginPath(); g.arc(ex, ey - 4, U * 0.05, 0, 7); g.fill(); g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex + 8, ey - 13, U * 0.03, 0, 7); g.fill(); g.restore();
      g.strokeStyle = '#1d1210'; g.lineCap = 'round'; g.lineWidth = 10; g.beginPath(); g.moveTo(ex - U * 0.21, ey + (s < 0 ? -8 : 3)); g.quadraticCurveTo(ex, ey - U * 0.22, ex + U * 0.21, ey + (s > 0 ? -8 : 3)); g.stroke();
      g.strokeStyle = brow; g.lineWidth = 15; g.beginPath(); g.moveTo(X(s * 0.17), Y(0.3)); g.quadraticCurveTo(X(s * 0.38), Y(0.44), X(s * 0.6), Y(0.3)); g.stroke();
    }
    if (blank) return;
    const lx = X(0), ly = Y(-0.53), lw = U * 0.29;
    g.fillStyle = lip; g.beginPath(); g.moveTo(lx - lw, ly - 7); g.quadraticCurveTo(lx - lw * 0.4, ly - 27, lx, ly - 16); g.quadraticCurveTo(lx + lw * 0.4, ly - 27, lx + lw, ly - 7); g.quadraticCurveTo(lx, ly + 46, lx - lw, ly - 7); g.fill();
    g.fillStyle = '#f4f0ea'; g.beginPath(); g.moveTo(lx - lw * 0.7, ly - 5); g.quadraticCurveTo(lx, ly + 4, lx + lw * 0.7, ly - 5); g.quadraticCurveTo(lx, ly + 24, lx - lw * 0.7, ly - 5); g.fill();
    g.fillStyle = 'rgba(120,50,40,0.28)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(X(s * 0.075), Y(-0.24), 9, 5, 0, 0, 7); g.fill(); }
  });
}
/**
 * head({ skin, hair, style: long|bob|short|none, shirt, map, hi }) -> { group, u, setCut(y) }
 * u = shared uniforms: uCut (solid below, wire above; 3 = all solid, -4 = all wire), uGrey, uDim.
 */
export function head({ skin = '#f0c3a0', hair = '#5a3520', style = 'long', shirt = '#d9dfe6', map, hi = false, wire = false, edge = '#4fe0d8', fog = ['#0b3038', 0.05], bust = true, rim = 0.35, greyC = '#a8b4b8', hollow = false } = {}) {
  const u = { uCut: { value: 3 }, uGrey: { value: 0 }, uDim: { value: 1 }, uFogC: { value: new THREE.Color(fog[0]) }, uFogD: { value: fog[1] }, uEdge: { value: new THREE.Color(edge) }, uRim: { value: rim }, uGreyC: { value: new THREE.Color(greyC) } };
  const mat = (color, o = {}) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { ...u, uCol: { value: new THREE.Color(color) }, uMap: { value: o.map ?? null }, uHasMap: { value: o.map ? 1 : 0 }, uHole: { value: +(o.hole ?? 0) }, uMask: { value: o.mask ? 1 : 0 }, uLow: { value: -99 }, uFill: { value: o.fill ? 1 : 0 } } });
  const group = new THREE.Group(); const add = (geo, m) => { const x = new THREE.Mesh(geo, m); x.castShadow = true; group.add(x); return x; };
  const face = add(hi ? G.head() : G.headLo(), mat(skin, { map, fill: wire, hole: hollow ? 2 : 0 }));
  const mask = hollow ? add(hi ? G.head() : G.headLo(), mat(skin, { map, mask: true })) : null;
  if (bust) { add(G.neck(), mat(skin)); add(G.bust(), mat(shirt)); }
  if (style !== 'none') { const hm = mat(hair, { hole: true }); add(G.shell(), hm); const hb = mat(hair); if (style === 'long') add(G.long(), hb); if (style === 'bob') add(G.bob(), hb); }
  if (wire) { const lm = new THREE.ShaderMaterial({ vertexShader: VERTL, fragmentShader: FRAGL, transparent: true, depthWrite: false, uniforms: u }); for (const k of bust ? ['wire', 'bustW'] : ['wire']) { const l = new THREE.LineSegments(G[k](), lm); l.renderOrder = 3; group.add(l); } }
  return { group, u, face, mask };
}

// ---------------------------------------------------------------- comment card (end card)
/** "Comment <KEY>" box with the small app line. Returns { group, tick(t) }. */
export function commentCard({ w = 2.5, key, tKey, tIn, bg = '#0f2b33', accent = '#ffc94a', ink = '#1a1420', label = 'Comment', sub = 'ShifuCut · on the App Store' }) {
  const h = w * 0.62, group = new THREE.Group();
  const card = S(w, h, (g, W, H) => {
    rr(g, 8, 8, W - 16, H - 16, H * 0.14); g.fillStyle = accent; g.fill(); rr(g, 22, 22, W - 44, H - 44, H * 0.115); g.fillStyle = bg; g.fill();
    txt(g, label, W / 2, H * 0.2, H * 0.15, '#ffffff');
    rr(g, W * 0.09, H * 0.34, W * 0.82, H * 0.38, H * 0.19); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill(); g.lineWidth = 6; g.strokeStyle = 'rgba(255,255,255,0.4)'; g.stroke();
    txt(g, sub, W / 2, H * 0.84, H * 0.074, '#ffffff', { weight: 700 });
  }, { px: 300, order: 6 });
  group.add(card);
  const kw = S(w * 0.82, h * 0.38, (g, W, H) => { rr(g, 4, 4, W - 8, H - 8, H / 2 - 4); g.fillStyle = accent; g.fill(); txt(g, key, W / 2, H * 0.54, fit(g, key, H * 0.76, W * 0.84), ink); }, { px: 330, at: [0, h * (0.5 - 0.53), 0.05], order: 8 });
  group.add(kw);
  return { group, tick(t) { setS(card, t >= tIn ? pop(t, tIn, 0.3) : 0); setS(kw, t >= tKey ? pop(t, tKey, 0.26, 1.6) : 0); } };
}

// ---------------------------------------------------------------- shot list packing
/**
 * Merge consecutive hard-cut shots that use the same set into one engine shot (step camera keys, joined
 * tracks). The picture is the same; the engine warms up one frame per shot, so start-up is much faster.
 */
export function packShots(list) {
  const out = [];
  for (const s of list) { const g = out[out.length - 1]; if (g && g[0].set === s.set) g.push(s); else out.push([s]); }
  return out.map((g) => {
    const names = [...new Set(g.flatMap((s) => Object.keys(s.actors ?? {})))], actors = {};
    for (const n of names) {
      const track = [], talk = [];
      g.forEach((s, i) => {
        const a = s.actors?.[n], t0 = i ? s.start : s.start - 0.3;
        if (!a) { track.push({ t: t0, visible: false }); return; }
        track.push({ t: t0, visible: true, at: a.at, face: a.face ?? 0, rot: null, look: null, mouth: null, scale: a.scale ?? 1 });
        for (const k of a.track) track.push({ ...k, t: Math.max(k.t, t0) });
        talk.push(...(a.talk ?? []));
      });
      actors[n] = { at: g.find((s) => s.actors?.[n]).actors[n].at, track, talk };
    }
    const camera = g.flatMap((s, i) => s.camera.map((k, j) => (i && !j ? { ...k, t: s.start - 0.04, frames: 1, ease: 'step' } : k)));
    return { id: g.map((s) => s.id).join('+'), set: g[0].set, start: g[0].start, transition: { type: 'cut' }, camera, actors, update: (ctx) => { let s = g[0]; for (const x of g) if (ctx.t >= Math.round(x.start * 30) / 30 - 1e-3) s = x; s.update?.(ctx); } };
  });
}

// ---------------------------------------------------------------- mannequin field (instanced, one plastic mould)
/** n identical shop mannequins. full = torso, pole and foot too. place(i, x, y, z, yaw, scale): y = head centre. */
export function mannequins(n, { map, skin = '#bcc3c7', suit = '#8b949a', full = false, low = -99, fog = ['#3a4147', 0.04], rim = 0.3, edge = '#dfe8ee' } = {}) {
  const u = { uLow: { value: low }, uCut: { value: 9 }, uGrey: { value: 0 }, uDim: { value: 1 }, uFogC: { value: new THREE.Color(fog[0]) }, uFogD: { value: fog[1] }, uEdge: { value: new THREE.Color(edge) }, uRim: { value: rim }, uGreyC: { value: new THREE.Color('#a8b4b8') } };
  const mat = (color, m) => new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: { ...u, uCol: { value: new THREE.Color(color) }, uMap: { value: m ?? null }, uHasMap: { value: m ? 1 : 0 }, uHole: { value: 0 }, uMask: { value: 0 }, uFill: { value: 0 } } });
  const parts = [[G.headLo(), mat(skin, map)], [G.neck(), mat(skin)], [G.bust(), mat(suit)]];
  if (full) {
    const t = new THREE.SphereGeometry(1, 24, 18); t.scale(1.12, 1.75, 0.72); t.translate(0, -3.7, -0.15); parts.push([t, parts[2][1]]);
    const p = new THREE.CylinderGeometry(0.1, 0.1, 1.9, 10); p.translate(0, -5.9, -0.15); parts.push([p, mat('#596168')]);
    const b = new THREE.CylinderGeometry(0.95, 1.05, 0.16, 28); b.translate(0, -6.8, -0.15); parts.push([b, parts[4][1]]);
  }
  const group = new THREE.Group(), ims = parts.map(([g, m]) => { const im = new THREE.InstancedMesh(g, m, n); im.frustumCulled = false; group.add(im); return im; });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), C = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0);
  return { group, u, place(i, x, y, z, yaw = 0, s = 0.25) { M4.compose(V.set(x, y, z), Q.setFromAxisAngle(Y, yaw), C.setScalar(Math.max(1e-4, s))); for (const im of ims) { im.setMatrixAt(i, M4); im.instanceMatrix.needsUpdate = true; } } };
}
