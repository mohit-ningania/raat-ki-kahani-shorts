// _pro/app.js: the REAL ShifuCut app UI (from the client's screenshots), drawn on a canvas phone
// screen that animates per frame. Use it for every "ShifuCut moment" in the en-* videos.
//   import * as A from '../_pro/app.js';
//   const ph = A.appPhone({ w: 1.5, at: [0, 1.6, 0], script: [
//     { t: T.drop,  screen: 'home' },
//     { t: T.cuts,  screen: 'editor', dur: 3.2, opts: { words: ['the', 'sunset', 'is', 'blue'], hook: 'THE SUNSET IS BLUE' } },
//     { t: T.caps,  screen: 'styles', dur: 1.5 },
//     { t: T.saved, screen: 'stats', dur: 1.2, opts: { name: 'Rivera', saved: '2 h 26 m' } },
//   ]});
//   set.add(ph.group);  ...  in an update(ctx): ph.tick(ctx.t)
// Screens: home, editor, captions, styles, layouts, stats, export. Each gets u = 0..1 progress
// over its `dur` (default 2 s) and animates with it (no stepped flicker; QUALITY.md rule 1).
// opts.preview(g, x, y, w, h, t, u) may draw the video inside the editor's preview window;
// the default is a simple stylised creator (no real faces, no real names).
import { THREE, world } from 'acs';

export const C = {
  bg: '#0e0e13', panel: '#1b1b23', panel2: '#25252f', lav: '#cdb8f5', lavSoft: '#e3d8fb',
  purple: '#7c4ddb', purple2: '#6a3fc9', text: '#ffffff', grey: '#8b8b98', ink: '#15121f',
  red: '#ff5470', green: '#35d07f', gold: '#ffc94a',
};
const SANS = 'Helvetica Neue, Helvetica, Arial, sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';
const cl = (x) => Math.max(0, Math.min(1, x));
const sg = (u, a, b) => cl((u - a) / (b - a));
const eo = (x) => 1 - Math.pow(1 - cl(x), 3);
const eb = (x, s = 1.7) => { x = cl(x); const c = s + 1; return 1 + c * Math.pow(x - 1, 3) + s * Math.pow(x - 1, 2); };

export function rr(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function T(g, s, x, y, size, color, { w = 700, align = 'left', font = SANS, italic = false } = {}) {
  g.font = `${italic ? 'italic ' : ''}${w} ${size}px ${font}`; g.textAlign = align; g.textBaseline = 'middle'; g.fillStyle = color; g.fillText(s, x, y);
}
function fill(g, c) { g.fillStyle = c; g.fill(); }
function icon(g, kind, x, y, s, col) {
  g.save(); g.strokeStyle = col; g.fillStyle = col; g.lineWidth = Math.max(4, s * 0.12); g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath();
  if (kind === 'x') { g.moveTo(x - s / 2, y - s / 2); g.lineTo(x + s / 2, y + s / 2); g.moveTo(x + s / 2, y - s / 2); g.lineTo(x - s / 2, y + s / 2); g.stroke(); }
  else if (kind === 'plus') { g.moveTo(x - s / 2, y); g.lineTo(x + s / 2, y); g.moveTo(x, y - s / 2); g.lineTo(x, y + s / 2); g.stroke(); }
  else if (kind === 'play') { g.moveTo(x - s * 0.35, y - s / 2); g.lineTo(x + s * 0.5, y); g.lineTo(x - s * 0.35, y + s / 2); g.closePath(); g.fill(); }
  else if (kind === 'rec') { g.arc(x, y, s / 2, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, s / 4, 0, 7); g.fill(); }
  else if (kind === 'cut') { g.arc(x - s * 0.3, y + s * 0.3, s * 0.18, 0, 7); g.moveTo(x + s * 0.12, y + s * 0.3); g.arc(x + s * 0.3, y + s * 0.3, s * 0.18, 3.14, 10); g.moveTo(x - s * 0.2, y + s * 0.15); g.lineTo(x + s * 0.45, y - s * 0.4); g.moveTo(x + s * 0.2, y + s * 0.15); g.lineTo(x - s * 0.45, y - s * 0.4); g.stroke(); }
  else if (kind === 'cc') { rr(g, x - s / 2, y - s * 0.4, s, s * 0.7, s * 0.15); g.stroke(); g.beginPath(); g.moveTo(x - s * 0.25, y - s * 0.08); g.lineTo(x + s * 0.25, y - s * 0.08); g.moveTo(x - s * 0.25, y + s * 0.1); g.lineTo(x + s * 0.1, y + s * 0.1); g.stroke(); }
  else if (kind === 'spark') { for (const [r, a] of [[s / 2, 0], [s / 2, Math.PI / 2], [s / 2, Math.PI], [s / 2, 1.5 * Math.PI]]) { g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.stroke(); }
  else if (kind === 'share') { g.moveTo(x, y - s / 2); g.lineTo(x, y + s * 0.1); g.moveTo(x - s * 0.22, y - s * 0.28); g.lineTo(x, y - s / 2); g.lineTo(x + s * 0.22, y - s * 0.28); g.moveTo(x - s * 0.3, y - s * 0.05); g.lineTo(x - s * 0.35, y + s / 2); g.lineTo(x + s * 0.35, y + s / 2); g.lineTo(x + s * 0.3, y - s * 0.05); g.stroke(); }
  else if (kind === 'check') { g.moveTo(x - s * 0.4, y); g.lineTo(x - s * 0.1, y + s * 0.3); g.lineTo(x + s * 0.45, y - s * 0.35); g.stroke(); }
  else if (kind === 'grid') { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { rr(g, x + a * s * 0.27 - s * 0.2, y + b * s * 0.27 - s * 0.2, s * 0.4, s * 0.4, s * 0.1); } g.stroke(); }
  else if (kind === 'doc') { rr(g, x - s * 0.35, y - s / 2, s * 0.7, s, s * 0.12); g.stroke(); g.beginPath(); for (const k of [-0.2, 0, 0.2]) { g.moveTo(x - s * 0.18, y + k * s); g.lineTo(x + s * 0.18, y + k * s); } g.stroke(); }
  g.restore();
}

// ------------------------------------------------------------------ shared chrome
function statusBar(g, W, clock = '9:41') {
  T(g, clock, W * 0.13, 52, 34, C.text, { w: 700, align: 'center' });
  rr(g, W * 0.33, 22, W * 0.34, 58, 29); fill(g, '#000');
  rr(g, W * 0.82, 40, 52, 26, 7); fill(g, C.gold); T(g, '80', W * 0.82 + 26, 54, 20, '#000', { w: 800, align: 'center' });
}
function editorTop(g, W, title) {
  g.beginPath(); g.arc(70, 160, 38, 0, 7); fill(g, C.panel2); icon(g, 'x', 70, 160, 28, C.text);
  T(g, title, W * 0.44, 160, 30, C.grey, { w: 500, align: 'center' });
  g.beginPath(); g.arc(W * 0.68, 160, 38, 0, 7); fill(g, C.panel2); icon(g, 'share', W * 0.68, 160, 34, C.text);
  rr(g, W * 0.76, 122, W * 0.2, 76, 38); fill(g, C.purple); T(g, 'Export', W * 0.86, 161, 32, '#fff', { w: 700, align: 'center' });
}
/** default preview: a stylised creator (round head, hoodie) talking in a warm room. */
export function creatorPreview(g, x, y, w, h, t = 0, { skin = '#e8b48f', hair = '#2b1d16', shirt = '#c96f6a', room = '#e9d9c4' } = {}) {
  g.save(); rr(g, x, y, w, h, 6); g.clip();
  const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, room); gr.addColorStop(1, '#b89e86'); g.fillStyle = gr; g.fillRect(x, y, w, h);
  g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(x + w * 0.62, y + h * 0.12, w * 0.22, h * 0.16);
  const cx = x + w / 2, cy = y + h * 0.5 + Math.sin(t * 2.2) * h * 0.006;
  g.beginPath(); g.ellipse(cx, y + h * 1.02, w * 0.42, h * 0.3, 0, 0, 7); fill(g, shirt);
  g.beginPath(); g.ellipse(cx, cy, w * 0.19, h * 0.15, 0, 0, 7); fill(g, skin);
  g.beginPath(); g.ellipse(cx, cy - h * 0.09, w * 0.2, h * 0.075, 0, Math.PI, 0); fill(g, hair);
  g.fillStyle = '#2a1c18'; g.beginPath(); g.arc(cx - w * 0.07, cy - h * 0.01, w * 0.017, 0, 7); g.arc(cx + w * 0.07, cy - h * 0.01, w * 0.017, 0, 7); g.fill();
  const mo = 0.4 + 0.6 * Math.abs(Math.sin(t * 9));
  g.beginPath(); g.ellipse(cx, cy + h * 0.065, w * 0.045, h * 0.012 * mo + h * 0.004, 0, 0, 7); fill(g, '#7a2e2e');
  g.restore();
}
/** caption on the preview, editorial style (small sans + big italic serif), like the app. */
function editorialCaption(g, cx, cy, small, big, s, a = 1) {
  g.save(); g.globalAlpha = a; g.shadowColor = 'rgba(0,0,0,0.55)'; g.shadowBlur = 10;
  if (small) T(g, small, cx - s * 0.6, cy - s * 0.55, s * 0.32, '#fff', { w: 700, align: 'center' });
  T(g, big, cx, cy, s, '#fff', { w: 400, align: 'center', font: SERIF, italic: true });
  g.restore();
}

// ------------------------------------------------------------------ screens
const SCREENS = {
  home(g, W, H, u, o) {
    statusBar(g, W, o.clock);
    T(g, o.greeting ?? 'Good evening', 60, 225, 32, C.grey, { w: 500 });
    T(g, o.name ?? 'Alex', 60, 278, 50, C.text, { w: 800 });
    rr(g, W * 0.55, 205, W * 0.27, 78, 39); fill(g, C.panel2); T(g, o.saved ?? '2 h 26 m', W * 0.685, 245, 32, C.text, { w: 700, align: 'center' });
    g.beginPath(); g.arc(W * 0.9, 245, 44, 0, 7); fill(g, C.lav); T(g, (o.name ?? 'A')[0], W * 0.9, 246, 40, C.purple2, { w: 800, align: 'center' });
    rr(g, 40, 330, W - 80, 500, 50); fill(g, C.lav);
    T(g, 'Start a new', 90, 420, 64, C.ink, { w: 800 }); T(g, 'video', 90, 495, 64, C.ink, { w: 800 });
    T(g, 'Drop a clip. We cut the pauses and', 90, 565, 28, '#3b3450', { w: 500 }); T(g, 'add captions for you.', 90, 603, 28, '#3b3450', { w: 500 });
    // "Drop a clip" pill; u drives a tap pulse
    const pul = Math.sin(sg(u, 0.4, 0.8) * Math.PI);
    rr(g, 80, 660, W - 160, 120, 60); fill(g, '#fff');
    g.beginPath(); g.arc(150, 720, 50 + pul * 8, 0, 7); fill(g, C.ink); icon(g, 'plus', 150, 720, 36, '#fff');
    T(g, 'Drop a clip', W * 0.52, 721, 38, C.ink, { w: 700, align: 'center' }); T(g, '›››', W - 140, 719, 40, '#9d97b0', { w: 700, align: 'center' });
    const tiles = [['rec', 'Record', 'Camera'], ['cut', 'Auto-cut', 'Trim pauses'], ['cc', 'Captions', 'Subtitles']];
    tiles.forEach(([ic, a, b], i) => {
      const x = 40 + i * ((W - 80) / 3 + 0), tw = (W - 80) / 3 - 18;
      rr(g, x, 870, tw, 230, 36); fill(g, C.panel);
      g.beginPath(); g.arc(x + 70, 935, 40, 0, 7); fill(g, C.panel2); icon(g, ic, x + 70, 935, 38, C.lav);
      T(g, a, x + 30, 1030, 32, C.text, { w: 700 }); T(g, b, x + 30, 1070, 25, C.grey, { w: 500 });
    });
    T(g, 'Your videos', 50, 1165, 44, C.text, { w: 800 }); T(g, `${o.count ?? 5} videos`, W - 50, 1168, 28, C.grey, { w: 500, align: 'right' });
        navBar(g, W, H, 0);
  },
  editor(g, W, H, u, o, t) {
    statusBar(g, W, o.clock); editorTop(g, W, o.title ?? 'My new video');
    // preview window
    const px = W * 0.26, py = 235, pw = W * 0.48, ph = 500;
    (o.preview ?? creatorPreview)(g, px, py, pw, ph, t, u);
    g.lineWidth = 5; g.strokeStyle = C.purple; rr(g, px, py, pw, ph, 6); g.stroke();
    // caption word on the preview once cuts are done
    const words = o.words ?? ['so', 'here', 'is', 'my', 'best', 'line'];
    const cu = sg(u, 0.78, 1);
    if (cu > 0) { const wi = Math.min(words.length - 1, Math.floor(cu * words.length)); T(g, words[wi], W / 2, py + ph * 0.8, 38, '#fff', { w: 800, align: 'center' }); }
    icon(g, 'play', 72, 815, 44, C.text);
    const secs = o.length ?? 37, nowS = Math.floor(lerp(0, secs * 0.3, u));
    T(g, `00:${String(nowS).padStart(2, '0')}`, W / 2, 800, 36, C.text, { w: 700, align: 'center' });
    const outLen = Math.round(lerp(o.rawLength ?? 92, secs, sg(u, 0.3, 0.62)));
    T(g, `${String(Math.floor(outLen / 60)).padStart(2, '0')}:${String(outLen % 60).padStart(2, '0')}`, W / 2, 842, 26, C.grey, { w: 500, align: 'center' });
    g.fillStyle = '#2b2b33'; g.fillRect(0, 880, W, 3);
    // ruler
    for (let i = 0; i <= 5; i++) { const x = 20 + i * 115; T(g, `${i}s`, x, 915, 24, C.grey, { w: 500, align: 'center' }); g.fillStyle = '#6d6d78'; g.fillRect(x - 2, 935, 4, 26); }
    // clips: segments with red filler chunks that snip out, then the hook flies to the front
    const segs = o.segments ?? [[1.2, 0], [0.5, 1], [1.6, 0], [0.4, 1], [1.0, 2], [0.6, 1], [1.3, 0], [0.45, 1], [1.1, 0]]; // [len, kind] kind 0 clip, 1 filler, 2 hook
    const fillerLabels = o.fillers ?? ['um', 'pause', 'uh', 'retake', 'like', 'pause'];
    const snip = eo(sg(u, 0.3, 0.6)), hookFly = eb(sg(u, 0.6, 0.78));
    const unit = 105, y0 = 985, hgt = 130;
    let x = 20, fi = 0; const placed = [];
    for (const [len, kind] of segs) {
      const wv = len * unit * (kind === 1 ? 1 - snip : 1);
      placed.push({ x, w: wv, kind, label: kind === 1 ? fillerLabels[fi++ % fillerLabels.length] : null }); x += wv + (kind === 1 && snip > 0.98 ? 0 : 6);
    }
    const hook = placed.find((p) => p.kind === 2);
    if (hook) { const gap = hook.w + 6; for (const p of placed) if (p !== hook && p.x < hook.x) p.x += gap * hookFly; hook.x = lerp(hook.x, 20, hookFly); hook.lift = Math.sin(hookFly * Math.PI) * 60; }
    // thumbnail strip above
    g.save(); g.beginPath(); g.rect(0, y0 - 6, W, hgt + 160); g.clip();
    for (const p of placed) {
      if (p.w < 2) continue;
      const yy = y0 + 150 - (p.lift ?? 0);
      rr(g, p.x, y0, p.w, 120, 14); fill(g, p.kind === 1 ? '#4a2330' : '#3a3550');
      rr(g, p.x, yy, p.w, hgt, 16); fill(g, p.kind === 1 ? C.red : p.kind === 2 ? C.gold : C.purple);
      // waveform bars
      g.fillStyle = p.kind === 1 ? 'rgba(255,255,255,0.35)' : 'rgba(255,255,255,0.75)';
      for (let k = 10; k < p.w - 10; k += 12) { const a = p.kind === 1 ? 0.15 : 0.35 + 0.55 * Math.abs(Math.sin(k * 0.37 + p.x * 0.01)); g.fillRect(p.x + k, yy + hgt - 18 - a * 70, 6, a * 70); }
      if (p.kind === 1 && p.w > 40) T(g, p.label, p.x + p.w / 2, yy + 34, 28, '#fff', { w: 800, align: 'center' });
      else if (p.kind === 2 && p.w > 60) T(g, o.hookLabel ?? 'HOOK', p.x + p.w / 2, yy + 34, 28, C.ink, { w: 800, align: 'center' });
      else if (p.w > 90) T(g, 'IMG 5790', p.x + 14, yy + 34, 24, '#fff', { w: 700 });
    }
    g.restore();
    // playhead
    const phx = 20 + lerp(0.15, 0.6, u) * (W - 40); g.fillStyle = '#fff'; g.fillRect(phx - 3, 945, 6, 330); g.beginPath(); g.arc(phx, 948, 12, 0, 7); g.fill();
    // hook line banner
    if (o.hook && hookFly > 0.05) {
      const a = cl(hookFly * 1.5); g.save(); g.globalAlpha = a;
      const bw = Math.min(W - 80, 60 + o.hook.length * 21); rr(g, (W - bw) / 2, 1290, bw, 96, 48); fill(g, C.gold);
      T(g, o.hook, W / 2, 1339, Math.min(36, (bw - 60) / (o.hook.length * 0.56)), C.ink, { w: 800, align: 'center' }); g.restore();
    }
    // cut counter chip
    const cuts = Math.round((o.cuts ?? 42) * snip);
    rr(g, 40, 1410, W - 80, 90, 45); fill(g, C.panel);
    icon(g, 'cut', 100, 1455, 40, C.lav); T(g, snip < 1 ? 'Removing fillers & pauses…' : 'Fillers & pauses removed', 140, 1455, 27, C.text, { w: 600 });
    T(g, `${cuts} cuts`, W - 75, 1455, 28, C.lav, { w: 800, align: 'right' });
    // bottom tools
    const tools = [['Fill'], ['Layer'], ['Captions'], ['Look'], ['Animate']];
    tools.forEach(([n], i) => { const xx = 70 + i * ((W - 140) / 4); rr(g, xx - 28, 1720, 56, 56, 12); g.lineWidth = 5; g.strokeStyle = C.text; g.stroke(); T(g, n, xx, 1810, 24, C.text, { w: 500, align: 'center' }); });
  },
  captions(g, W, H, u, o, t) {
    statusBar(g, W, o.clock); editorTop(g, W, o.title ?? 'My new video');
    const px = W * 0.25, py = 235, pw = W * 0.5, ph = 520;
    (o.preview ?? creatorPreview)(g, px, py, pw, ph, t, u);
    const words = o.words ?? ['my', 'best', 'work'];
    const wi = Math.min(words.length - 1, Math.floor(u * words.length * 0.999));
    editorialCaption(g, W / 2, py + ph * 0.55, wi > 0 ? words[wi - 1] : '', words[wi], 74);
    rr(g, 0, 830, W, H - 830, 50); fill(g, '#1f1f28'); rr(g, W / 2 - 40, 850, 80, 8, 4); fill(g, '#55555f');
    T(g, 'Edit captions ⌄', 50, 920, 38, C.text, { w: 700 });
    rr(g, W - 210, 885, 160, 70, 18); fill(g, C.panel2); T(g, '+  Add', W - 130, 921, 30, C.text, { w: 600, align: 'center' });
    rr(g, 40, 990, W - 80, 130, 28); fill(g, C.panel2);
    rr(g, 64, 1012, 70, 86, 12); fill(g, '#8c6f62'); T(g, 'Caption style', 160, 1035, 26, C.grey, { w: 500 }); T(g, o.style ?? 'Editorial', 160, 1078, 36, C.text, { w: 700 });
    T(g, 'Change ›', W - 70, 1058, 30, C.purple, { w: 700, align: 'right' });
    [['Language', 'As spoken'], ['On screen', '1 word'], ['Fine-tune', 'Font & col…']].forEach(([a, b], i) => {
      const bw = (W - 110) / 3, x = 40 + i * (bw + 15); rr(g, x, 1145, bw, 120, 24); fill(g, C.panel2);
      T(g, a, x + 24, 1185, 24, C.grey, { w: 500 }); T(g, b, x + 24, 1228, 30, C.text, { w: 600 });
    });
    T(g, 'Select words', 50, 1320, 34, C.text, { w: 600 }); T(g, 'Select all', W - 50, 1320, 32, C.purple, { w: 600, align: 'right' });
    const shown = Math.min(words.length, 2);
    for (let i = 0; i < shown; i++) {
      const a = eo(sg(u, i * 0.15, i * 0.15 + 0.25)); if (a <= 0) continue;
      g.save(); g.globalAlpha = a; const y = 1355 + i * 100 + (1 - a) * 30;
      rr(g, 40, y, W - 80, 90, 24); fill(g, i === wi ? '#33333f' : C.panel2);
      T(g, `00:0${i}`, 70, y + 45, 28, C.grey, { w: 500 });
      g.font = `600 32px ${SANS}`; const tw = g.measureText(words[i]).width;
      rr(g, 190, y + 12, tw + 80, 66, 33); fill(g, '#43434f'); g.beginPath(); g.arc(225, y + 45, 13, 0, 7); g.lineWidth = 4; g.strokeStyle = '#fff'; g.stroke();
      T(g, words[i], 250, y + 46, 32, C.text, { w: 600 }); g.restore();
    }
  },
  styles(g, W, H, u, o, t) {
    statusBar(g, W, o.clock);
    const px = W * 0.3, py = 120, pw = W * 0.4, ph = 200; (o.preview ?? creatorPreview)(g, px, py, pw, ph, t, u);
    rr(g, 0, 330, W, H - 330, 50); fill(g, '#1f1f28');
    g.beginPath(); rr(g, 40, 380, 76, 76, 18); fill(g, C.purple); icon(g, 'spark', 78, 418, 36, '#fff');
    T(g, 'Caption styles', 140, 418, 40, C.text, { w: 700 }); icon(g, 'x', W - 80, 418, 34, C.text);
    [['All', 1], ['Minimal'], ['Animated'], ['Creative']].forEach(([n, on], i) => { const x = 40 + [0, 115, 295, 485][i], w = [95, 165, 175, 165][i]; rr(g, x, 490, w, 76, 22); fill(g, on ? C.lav : C.panel2); T(g, n, x + w / 2, 529, 28, on ? C.ink : '#c9c9d2', { w: 600, align: 'center' }); });
    // style cards, carousel slides so the selected one lands in the middle
    const names = o.styles ?? ['Note', 'Editorial', 'Signature', 'Vogue'];
    const sel = o.pick ?? 1, slide = eo(sg(u, 0.1, 0.6));
    const cw = 230, ch = 360, gap = 30, cx0 = W / 2 - cw / 2 - lerp(0, sel, slide) * (cw + gap) + (cw + gap) * 0;
    names.forEach((n, i) => {
      const x = cx0 + i * (cw + gap) + (cw + gap) * (sel - 1) * 0, y = 610;
      creatorPreview(g, x, y, cw, ch, t);
      const on = i === sel && slide > 0.9;
      if (on) { g.lineWidth = 8; g.strokeStyle = C.lav; rr(g, x - 6, y - 6, cw + 12, ch + 12, 30); g.stroke(); }
      if (i === 0) { rr(g, x + 60, y + 150, 110, 100, 10); fill(g, '#fff'); T(g, 'bio', x + 115, y + 202, 52, C.ink, { font: SERIF, italic: true, w: 400, align: 'center' }); T(g, 'link in', x + 115, y + 135, 20, '#fff', { w: 700, align: 'center' }); }
      else if (i === 1) editorialCaption(g, x + cw / 2, y + ch * 0.5, 'my', 'best', 64);
      else if (i === 2) T(g, 'fonts', x + cw / 2, y + ch * 0.48, 66, '#fff', { font: SERIF, italic: true, w: 400, align: 'center' });
      else T(g, 'se', x + cw / 2, y + ch * 0.5, 70, '#fff', { font: SERIF, italic: true, w: 400, align: 'center' });
      if (i !== 1) { g.beginPath(); g.arc(x + 30, y + 30, 24, 0, 7); fill(g, C.purple); }
      T(g, n, x + cw / 2, y + ch + 50, 32, on ? C.text : C.grey, { w: 700, align: 'center' });
    });
    rr(g, 40, 1080, W - 80, 86, 22); fill(g, C.panel2); rr(g, 48, 1088, (W - 96) / 2, 70, 18); fill(g, '#3a3a46');
    T(g, 'A  Headline font', 48 + (W - 96) / 4, 1124, 28, C.text, { w: 600, align: 'center' }); T(g, 'A  Text font', W * 0.73, 1124, 28, C.grey, { w: 600, align: 'center' });
    T(g, 'Big words go behind you', 50, 1250, 34, C.text, { w: 600 });
    const on = sg(u, 0.55, 0.7); rr(g, W - 170, 1212, 120, 76, 38); fill(g, on > 0.5 ? C.green : '#4a4a55'); g.beginPath(); g.arc(W - 132 + 44 * on, 1250, 30, 0, 7); fill(g, '#fff');
    const pr = Math.sin(sg(u, 0.75, 0.95) * Math.PI) * 8;
    rr(g, 40 - pr, 1340 - pr / 2, W - 80 + pr * 2, 100 + pr, 30); fill(g, C.purple);
    icon(g, 'spark', W * 0.3, 1390, 34, '#fff'); T(g, 'Restyle captions', W * 0.55, 1391, 38, '#fff', { w: 700, align: 'center' });
  },
  layouts(g, W, H, u, o) {
    statusBar(g, W, o.clock);
    T(g, 'Caption layouts', 50, 220, 64, C.text, { w: 800 });
    rr(g, 40, 290, W - 80, 520, 50); fill(g, C.lav);
    T(g, 'Place every', 90, 390, 66, C.ink, { w: 800 }); T(g, 'word', 90, 470, 66, C.ink, { w: 800 });
    T(g, 'Build a layout once, reuse it on any video.', 90, 545, 27, '#3b3450', { w: 500 });
    rr(g, 80, 630, W - 160, 120, 60); fill(g, '#fff'); g.beginPath(); g.arc(150, 690, 50, 0, 7); fill(g, C.ink); icon(g, 'plus', 150, 690, 36, '#fff');
    T(g, 'Create new layout', W * 0.53, 691, 36, C.ink, { w: 700, align: 'center' });
    rr(g, 40, 850, W - 80, 150, 36); fill(g, C.panel); g.beginPath(); g.arc(120, 925, 42, 0, 7); fill(g, C.panel2); icon(g, 'spark', 120, 925, 34, C.lav);
    T(g, 'Get templates', 190, 905, 36, C.text, { w: 700 }); T(g, 'Ready-made, fully editable', 190, 952, 26, C.grey, { w: 500 });
    rr(g, 40, 1040, W - 180, 100, 50); fill(g, C.panel); rr(g, 50, 1050, 200, 80, 40); fill(g, C.lav); T(g, 'All', 150, 1091, 32, C.ink, { w: 700, align: 'center' });
    T(g, 'Mine', 320, 1091, 32, C.grey, { w: 600, align: 'center' }); T(g, 'Imported', 480, 1091, 32, C.grey, { w: 600, align: 'center' });
    T(g, 'My layouts', 50, 1210, 44, C.text, { w: 800 }); T(g, '2 layouts', W - 50, 1212, 28, C.grey, { w: 500, align: 'right' });
    [0, 1].forEach((i) => { const x = 40 + i * 255, a = eo(sg(u, 0.2 + i * 0.2, 0.5 + i * 0.2)); g.save(); g.globalAlpha = a; rr(g, x, 1255, 230, 280, 30); fill(g, '#24232b'); if (i === 0) { editorialCaption(g, x + 115, 1400, 'is never', 'trying', 58); } else { editorialCaption(g, x + 115, 1400, '', 'Hey', 64); T(g, o.name ?? 'Alex', x + 115, 1420, 30, '#fff', { w: 800, align: 'center' }); } g.restore(); });
  },
  stats(g, W, H, u, o) {
    statusBar(g, W, o.clock);
    g.beginPath(); g.arc(90, 160, 46, 0, 7); fill(g, C.panel2); T(g, (o.name ?? 'A')[0], 90, 162, 40, C.lav, { w: 800, align: 'center' });
    const saved = o.savedLong ?? '2 hours 26 minutes', vids = o.videos ?? 8;
    const lines = [`${o.name ?? 'Alex'}, ShifuCut has`, `saved you ${saved}`, `of editing across ${vids} videos.`];
    lines.forEach((l, i) => T(g, l, 50, 280 + i * 70, 46, i === 0 ? '#b9b9c4' : C.text, { font: SERIF, w: 400 }));
    rr(g, 40, 500, W - 80, 560, 40); fill(g, C.panel);
    T(g, 'Total time saved', 80, 560, 32, C.text, { w: 600 }); T(g, o.since ?? 'This month', 80, 600, 26, C.grey, { w: 500 });
    const cnt = eo(sg(u, 0, 0.7)); const [hh, mm] = (o.saved ?? '2 h 26 m').match(/\d+/g).map(Number);
    const tot = Math.round((hh * 60 + mm) * cnt);
    T(g, `${Math.floor(tot / 60)} h ${tot % 60} m`, 80, 710, 120, C.text, { w: 800 });
    const months = o.months ?? ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
    months.forEach((m, i) => { const x = 75 + i * 90; const last = i === months.length - 1; const bh = last ? 230 * eo(sg(u, 0.2, 0.8)) : 8; rr(g, x, 1000 - bh, 76, bh, 10); fill(g, last ? C.lav : '#2c2c36'); T(g, m, x + 38, 1030, 24, last ? C.text : C.grey, { w: 500, align: 'center' }); });
    [[String(vids), 'Videos'], [String(Math.round((o.cuts ?? 186) * cnt)), 'Cuts made'], [(Math.round((o.captionWords ?? 2411) * cnt)).toLocaleString('en-US'), 'Caption words']].forEach(([a, b], i) => {
      const x = 40 + (i % 2) * ((W - 80) / 2 + 10), y = 1090 + Math.floor(i / 2) * 225, w = (W - 80) / 2 - 10;
      rr(g, x, y, w, 205, 36); fill(g, C.panel); T(g, a, x + w / 2, y + 85, 72, C.text, { w: 800, align: 'center' }); T(g, b, x + w / 2, y + 160, 30, C.grey, { w: 500, align: 'center' });
    });
  },
  export(g, W, H, u, o, t) {
    statusBar(g, W, o.clock); editorTop(g, W, o.title ?? 'My new video');
    const px = W * 0.2, py = 240, pw = W * 0.6, ph = 760;
    (o.preview ?? creatorPreview)(g, px, py, pw, ph, t, u);
    if (o.hook) editorialCaption(g, W / 2, py + ph * 0.7, '', o.hook.split(' ').slice(-1)[0], 70);
    const p = eo(sg(u, 0, 0.7)), done = u > 0.72;
    rr(g, 40, 1080, W - 80, 380, 40); fill(g, C.panel);
    g.lineWidth = 16; g.strokeStyle = '#33333f'; g.beginPath(); g.arc(W / 2, 1220, 80, 0, 7); g.stroke();
    g.strokeStyle = done ? C.green : C.purple; g.beginPath(); g.arc(W / 2, 1220, 80, -Math.PI / 2, -Math.PI / 2 + p * Math.PI * 2); g.stroke();
    if (done) icon(g, 'check', W / 2, 1220, 70, C.green); else T(g, `${Math.round(p * 100)}%`, W / 2, 1222, 44, C.text, { w: 800, align: 'center' });
    T(g, done ? (o.doneText ?? 'Ready to post') : 'Exporting…', W / 2, 1370, 42, C.text, { w: 700, align: 'center' });
    T(g, done ? `${o.length ?? 37} s · captions on · hook first` : 'Captions burned in', W / 2, 1420, 28, C.grey, { w: 500, align: 'center' });
  },
};
const lerp = (a, b, u) => a + (b - a) * u;
function navBar(g, W, H, on) {
  rr(g, 30, H - 200, W - 60, 150, 50); fill(g, '#16161d'); g.lineWidth = 3; g.strokeStyle = '#2c2c36'; g.stroke();
  rr(g, W / 2 - 55, H - 250, 110, 110, 28); fill(g, C.purple); icon(g, 'plus', W / 2, H - 195, 46, '#fff');
  [['grid', 'Projects', 90], ['play', 'B-roll', 210], ['doc', 'Layouts', W - 210], ['spark', 'Plans', W - 90]].forEach(([ic, n, x], i) => {
    const act = (i === 0 && on === 0) || (i === 2 && on === 3); const col = act ? C.lav : C.grey;
    icon(g, ic, x, H - 140, 40, col); T(g, n, x, H - 85, 24, col, { w: 600, align: 'center' });
  });
}

/** draw one screen into a canvas context (also handy for flat cards in 2D shots). */
export function drawScreen(g, W, H, name, u = 1, opts = {}, t = 0) {
  g.save(); g.fillStyle = C.bg; g.fillRect(0, 0, W, H); (SCREENS[name] ?? SCREENS.home)(g, W, H, u, opts, t); g.restore();
}

/**
 * A 3D phone (dark rounded body + live screen). Returns { group, screen, tick(t) }.
 * script: [{ t, screen, dur = 2, opts }] sorted by t; before the first entry the first screen shows at u=0.
 * w = phone width in world units (height = w * 2.08). Screen texture: 600 x 1300 px (px >= 220 rule ok).
 * brightness: screen material intensity (<= 0.95 keeps it below the bloom threshold: no blow-out).
 */
export function appPhone({ w = 1.4, at = [0, 0, 0], rot = [0, 0, 0], script = [{ t: 0, screen: 'home' }], opts = {}, brightness = 0.92, body = '#121218', rim = '#3a3a46' } = {}) {
  const W = 600, H = 1300, h = w * 2.08;
  const group = new THREE.Group(); group.position.set(...at); group.rotation.set(...rot);
  const shape = new THREE.Shape(); const r = w * 0.16, bw = w * 1.05, bh = h * 1.03;
  shape.moveTo(-bw / 2 + r, -bh / 2); shape.lineTo(bw / 2 - r, -bh / 2); shape.quadraticCurveTo(bw / 2, -bh / 2, bw / 2, -bh / 2 + r); shape.lineTo(bw / 2, bh / 2 - r); shape.quadraticCurveTo(bw / 2, bh / 2, bw / 2 - r, bh / 2); shape.lineTo(-bw / 2 + r, bh / 2); shape.quadraticCurveTo(-bw / 2, bh / 2, -bw / 2, bh / 2 - r); shape.lineTo(-bw / 2, -bh / 2 + r); shape.quadraticCurveTo(-bw / 2, -bh / 2, -bw / 2 + r, -bh / 2);
  const geo = new THREE.ExtrudeGeometry(shape, { depth: w * 0.07, bevelEnabled: true, bevelSize: w * 0.012, bevelThickness: w * 0.012, bevelSegments: 2, curveSegments: 8 });
  geo.translate(0, 0, -w * 0.07);
  const bodyMesh = new THREE.Mesh(geo, world.toon ? world.toon({ color: body }) : new THREE.MeshStandardMaterial({ color: body }));
  group.add(bodyMesh);
  const rimMesh = new THREE.Mesh(new THREE.EdgesGeometry(geo, 30), new THREE.LineBasicMaterial({ color: rim })); group.add(rimMesh);
  let canvas = null, ctx = null, tex = null;
  if (typeof document !== 'undefined') {
    canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H; ctx = canvas.getContext('2d');
    tex = new THREE.CanvasTexture(canvas); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  }
  const mat = new THREE.MeshBasicMaterial({ map: tex, color: new THREE.Color('#ffffff').multiplyScalar(brightness), toneMapped: false, fog: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); screen.position.z = 0.012 + w * 0.012; screen.renderOrder = 3; group.add(screen);
  const sorted = [...script].sort((a, b) => a.t - b.t);
  let lastKey = '';
  function tick(t) {
    if (!ctx) return;
    let k = 0; while (k + 1 < sorted.length && t >= sorted[k + 1].t) k++;
    const s = sorted[k]; const u = cl((t - s.t) / (s.dur ?? 2));
    const key = `${k}|${u.toFixed(3)}|${t.toFixed(2)}`; if (key === lastKey) return; lastKey = key;
    // rounded screen corners
    ctx.clearRect(0, 0, W, H); ctx.save(); rr(ctx, 0, 0, W, H, 70); ctx.clip();
    // canvas is drawn at 1080-ish logical size then scaled to 600 px wide
    const S = W / 720; ctx.scale(S, S); drawScreen(ctx, 720, H / S, s.screen, u, { ...opts, ...(s.opts ?? {}) }, t);
    ctx.restore(); tex.needsUpdate = true;
  }
  tick(sorted[0]?.t ?? 0);
  return { group, screen, tick };
}
