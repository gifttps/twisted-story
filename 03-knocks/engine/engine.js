// Shared film engine: renderer + post (cartoon-3d style), light rig, keyframes, camera, captions, render wiring.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { makePost } from '/core/three/post.js';
import { clamp, lerp, seg, ss } from '/core/lib.js';
import { REST } from './chars.js';

export const W = innerWidth, H = innerHeight;
export const Q = new URLSearchParams(location.search);
const fonts = [['Prompt', 'Prompt-Medium.ttf', 500], ['Prompt', 'Prompt-SemiBold.ttf', 600], ['Prompt', 'Prompt-Bold.ttf', 700], ['Mali', 'Mali-Medium.ttf', 500]];
await Promise.all(fonts.map(async ([f, file, w]) => { const ff = new FontFace(f, `url(fonts/${file})`, { weight: String(w) }); await ff.load(); document.fonts.add(ff); }));

export const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H);
renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.getElementById('stage').appendChild(renderer.domElement);
const ov = document.getElementById('ov'); ov.width = W; ov.height = H; export const og = ov.getContext('2d');

export const scene = new THREE.Scene();
const pm = new THREE.PMREMGenerator(renderer);
scene.environment = pm.fromScene(new RoomEnvironment(), .04).texture; scene.environmentIntensity = .3;
export const camera = new THREE.PerspectiveCamera(40, W / H, .02, 700);
export const post = makePost(renderer, scene, camera, W, H, { ssaa: +(Q.get('ssaa') || 2), ao: true, aoRadius: .25, aoAmt: .7 });

export const hemi = new THREE.HemisphereLight('#cfe0ff', '#5a3b2c', 1.0); scene.add(hemi);
export const key = new THREE.DirectionalLight('#ffe2b8', 2.5); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; key.shadow.normalBias = .02; key.shadow.radius = 6;
scene.add(key, key.target);
export const rim = new THREE.DirectionalLight('#9fc3ff', 1.6); scene.add(rim, rim.target);
// practical lights (candle, lamp, TV, keyhole glow...) — films position and colour them per shot
export const PL = [0, 1, 2, 3].map(() => { const l = new THREE.PointLight('#ffb070', 0, 6, 1.6); scene.add(l); return l; });
export const faceL = PL[3];

export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function lerpAny(a, b, u) {
  if (typeof a === 'number') return lerp(a, b, u);
  if (Array.isArray(a)) return a.map((x, i) => lerpAny(x, b[i], u));
  const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o[k] = lerpAny(a[k] ?? REST[k] ?? b[k], b[k] ?? REST[k] ?? a[k], u); return o;
}
// keys: [[t, value, ease?], ...]; ease belongs to the segment that ends at that key
export function K(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) { const [ta, va] = keys[i - 1], [tb, vb, e] = keys[i]; return lerpAny(va, vb, (e || ss)((t - ta) / (tb - ta))); }
  return keys[keys.length - 1][1];
}
export function camAt(p, tg, fov = 40, focusAdj = 0) {
  camera.position.set(...p); camera.lookAt(...tg); camera.fov = fov; camera.updateProjectionMatrix();
  post.dof.focus = Math.max(.05, camera.position.distanceTo(V(...tg)) + focusAdj);
}
export const toScreen = (v) => { const p = v.clone().project(camera); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H, p.z]; };
export function setVis(map) { for (const [o, v] of map) if (o) o.visible = v; }
export function lightRig(o) {
  hemi.color.set(o.sky || '#cfe0ff'); hemi.groundColor.set(o.ground || '#5a3b2c'); hemi.intensity = o.hemi ?? 1;
  key.color.set(o.keyC || '#ffe2b8'); key.intensity = o.key ?? 2.5; key.position.set(...o.keyP); key.target.position.set(...o.at);
  const sc = o.shadow || 4; Object.assign(key.shadow.camera, { left: -sc, right: sc, top: sc, bottom: -sc, near: .5, far: 80 }); key.shadow.camera.updateProjectionMatrix();
  rim.color.set(o.rimC || '#9fc3ff'); rim.intensity = o.rim ?? 1.6; rim.position.set(...(o.rimP || [0, 5, -8])); rim.target.position.set(...o.at);
  renderer.toneMappingExposure = o.exp ?? 1; scene.environmentIntensity = o.env ?? .3;
}
export function grade(o = {}) { const u = post.vig.uniforms; u.amt.value = o.vig ?? .4; u.warm.value = o.warm ?? .3; u.sat.value = o.sat ?? 1.1; u.contrast.value = o.con ?? .12; u.fade.value = o.fade ?? 1; post.bloom.strength = o.bloom ?? .4; post.bloom.threshold = o.thr ?? .88; post.bloom.radius = .55; }
export const dof = (aper = 14, maxCoc = 18) => { post.dof.aper = aper; post.dof.maxCoc = maxCoc; };
export function handPos(ch, side) { const v = V(); ch.updateMatrixWorld(true); (side === 'L' ? ch.userData.armL : ch.userData.armR).userData.hand.getWorldPosition(v); return v; }
export function worldOf(o, off = [0, 0, 0]) { const v = V(...off); o.updateMatrixWorld(true); return o.localToWorld(v); }

// ---------- overlay type ----------
export let TXT = [];
export function txt(id, text, x, y, font, color, alpha, o = {}) {
  if (alpha <= .001) return;
  og.save(); og.globalAlpha = alpha; og.font = font; og.textAlign = o.align || 'center'; og.textBaseline = 'alphabetic'; og.fillStyle = color;
  if (o.spacing) og.letterSpacing = o.spacing + 'px';
  if (o.glow) { og.shadowColor = o.glow; og.shadowBlur = o.blur || 28; }
  if (o.stroke) { og.lineWidth = o.stroke; og.strokeStyle = o.strokeC || 'rgba(20,16,40,.6)'; og.lineJoin = 'round'; og.strokeText(text, x, y); }
  og.fillText(text, x, y);
  const m = og.measureText(text); og.restore();
  const w = m.width, x0 = o.align === 'left' ? x : x - w / 2;
  if (alpha > .9) TXT.push({ id, text, x0: Math.round(x0), y0: Math.round(y - (o.size || 50)), x1: Math.round(x0 + w), y1: Math.round(y + 12), pass: o.pass });
}
// wrap at spaces (Thai phrases are space-separated in our scripts) to a max width
function wrap(text, font, maxW) {
  og.save(); og.font = font; const words = text.split(' '), lines = []; let cur = '';
  for (const w of words) { const t = cur ? cur + ' ' + w : w; if (og.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
  if (cur) lines.push(cur); og.restore();
  // balance two lines
  if (lines.length === 2) { const all = text.split(' '); let best = lines, bd = 1e9; og.save(); og.font = font;
    for (let i = 1; i < all.length; i++) { const a = all.slice(0, i).join(' '), b = all.slice(i).join(' '); const wa = og.measureText(a).width, wb = og.measureText(b).width; if (Math.max(wa, wb) <= maxW && Math.abs(wa - wb) < bd) { bd = Math.abs(wa - wb); best = [a, b]; } } og.restore(); return best; }
  return lines;
}
const FTH = '600 50px Prompt', FEN = '500 33px Prompt';
export function caption(t, CAPS) {
  for (const [i, [t0, t1, th, en]] of CAPS.entries()) {
    if (t < t0 - .15 || t > t1 + .15) continue;
    const a = Math.min(seg(t, t0 - .15, t0 + .05), 1 - seg(t, t1 - .05, t1 + .15));
    const tl = wrap(th.replace(/…/g, '… ').replace(/\s+/g, ' ').trim(), FTH, W - 220), el = wrap(en, FEN, W - 220);
    og.save(); og.font = FTH; let w = Math.max(...tl.map(s => og.measureText(s).width)); og.font = FEN; w = Math.max(w, ...el.map(s => og.measureText(s).width)); og.restore();
    const lh1 = 66, lh2 = 44, hh = tl.length * lh1 + el.length * lh2 + 34, bottom = H - 380, top = bottom - hh;
    og.save(); og.globalAlpha = a * .62; og.fillStyle = '#140f2a'; og.beginPath(); og.roundRect(W / 2 - w / 2 - 36, top, w + 72, hh, 30); og.fill(); og.restore();
    tl.forEach((s, k) => txt(`cap${i}th${k}`, s, W / 2, top + 64 + k * lh1, FTH, '#ffffff', a, { size: 50 }));
    el.forEach((s, k) => txt(`cap${i}en${k}`, s, W / 2, top + 22 + tl.length * lh1 + 30 + k * lh2, FEN, '#ffe2b8', a, { size: 33 }));
  }
}
// end-card title with soft glow
export function title(id, text, sub, t, t0, t1, glow = '#E8795A', color = '#fff6e8') {
  const a = Math.min(seg(t, t0, t0 + .6), 1 - seg(t, t1 - .4, t1));
  if (a <= 0) return;
  og.save(); og.globalAlpha = a * .45; const gr = og.createLinearGradient(0, 260, 0, 760); gr.addColorStop(0, 'rgba(14,12,36,.9)'); gr.addColorStop(1, 'rgba(14,12,36,0)'); og.fillStyle = gr; og.fillRect(0, 260, W, 500); og.restore();
  txt(id, text, W / 2, 470, '700 84px Prompt', color, a, { glow, blur: 40, size: 84, spacing: 1 });
  if (sub) txt(id + '-sub', sub, W / 2, 545, '500 38px Prompt', '#ffe2b8', a, { size: 38, stroke: 4 });
}

// ---------- wiring ----------
export function run({ DUR, SHOTS, CAPS, EV, before, overlay }) {
  function render(t) {
    t = clamp(t, 0, DUR - 1 / 60);
    PL.forEach(l => { l.intensity = 0; });
    before && before(t);
    const sh = SHOTS.find(([, a, b]) => t >= a && t < b) || SHOTS[SHOTS.length - 1];
    sh[3](t, seg(t, sh[1], sh[2]));
    post.composer.render();
    og.clearRect(0, 0, W, H); TXT = [];
    overlay && overlay(t);
    caption(t, CAPS);
  }
  const T0 = +(Q.get('t0') || 0), LEN = +(Q.get('len') || 0);
  window.DUR = LEN ? Math.min(LEN, DUR - T0) : DUR; window.EV = LEN ? EV.filter(e => e.t >= T0 && e.t < T0 + LEN).map(e => ({ ...e, t: e.t - T0 })) : EV;
  window.render = (t) => render(t + T0);
  window.TEXTS = (t) => { render(t + T0); return TXT; };
  render(T0);
  window.READY = true;
}
