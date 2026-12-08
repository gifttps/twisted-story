// Series frame for the psychology twist films (05+): timeline, shared cards, transitions, captions, sound events.
// A film supplies SHOTS ([id, first line, transition]), one draw function per shot id, its accent colour and its events.
import { setClock, shape, plane, ink, rays, ellipse, rect, rrect, spline, star, sparkle, text, fit, measure, dashed,
  paperFinish, clamp, lerp, seg, ss, eo, eio, back, twos, TAU } from './toon.js';
import { C, drawHand } from './figure.js';

export const W = 1080, H = 1920;
export const S = { LN: [], SH: [], EVS: [], DUR: 0, accent: C.mustard, accentD: C.mustardD, FN: {}, endFocus: [W / 2, H / 2] };

// ------------------------------------------------------------------ colour + motion helpers
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k)).toString(16).padStart(2, '0')).join(''); };
export const tint = (c, k) => mix(c, '#FFFFFF', k), shade = (c, k) => mix(c, '#2A211C', k);
export const lt = i => S.LN[Math.min(i, S.LN.length - 1)].t0, le = i => S.LN[Math.min(i, S.LN.length - 1)].t1;
export const shot = id => S.SH.find(s => s.id === id);
export const pop = (t, t0, d = 0.28) => back(seg(t, t0, t0 + d), 1.9);
export const T2 = t => twos(t);
export const blinkAt = (t, every = 3.1, off = 0) => ((t + off) % every) < 0.13 ? 1 : 0;
export const walkPh = (t, off = 0, rate = 2) => (T2(t) * rate + off) % 2;
export function cam(ctx, cx, cy, z = 1) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); }
export function bg(ctx, col) { ctx.fillStyle = col; ctx.fillRect(-4000, -4000, 9080, 9920); }
export function floor(ctx, col, y, k = 0.16) {
  plane(ctx, rect(-3000, y, 9000, 3000), shade(col, k), { grain: 0.3 });
  ink(ctx, [[-400, y], [W * 0.3, y + 1], [W * 0.38, y], [W + 400, y - 2]], 4, { breaks: 0.35, seed: 5, taper: true });
}
export function wall(ctx, col, k = 0.45) { bg(ctx, tint(col, k)); }
export function sun(ctx, x, y, r, t, col = C.cream, a = 0.55) { rays(ctx, x, y, 30, r, col, { rot: t * 0.04, alpha: a }); }
export function clip(ctx, x, y, w, h, fn) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); fn(); ctx.restore(); }

// round call-out (frame in frame) with a dashed leader to its subject
export function callout(ctx, t, t0, cx, cy, r, inner, bgc, leader, t1 = 1e9) {
  const k = back(seg(t, t0, t0 + 0.32), 1.5) * (1 - ss(seg(t, t1, t1 + 0.25))); if (k <= 0.01) return;
  const R = r * k;
  if (leader) { const a = Math.atan2(leader[1] - cy, leader[0] - cx); dashed(ctx, [[cx + Math.cos(a) * (R + 14), cy + Math.sin(a) * (R + 14)], leader], 4, 14, 10, -t * 40, C.ink, clamp(k)); shape(ctx, ellipse(leader[0], leader[1], 9, 9, 12), { fill: C.ink, line: 0, off: [0, 0], grain: 0 }); }
  shape(ctx, ellipse(cx, cy, R + 16, R + 16, 72), { fill: C.paper, line: 4.5, seed: 720, grain: 0.15, breaks: 0.05 });
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  ctx.fillStyle = bgc; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.translate(cx, cy); ctx.scale(k, k); inner(ctx); ctx.restore();
  ink(ctx, ellipse(cx, cy, R, R, 72), 4, { closed: true, seed: 721, breaks: 0.1 });
}
// paper tag with a star bullet: Thai over English
export function tag(ctx, t, t0, th, en, x, y, o = {}) {
  const k = pop(t, t0) * (1 - ss(seg(t, o.t1 ?? 1e9, (o.t1 ?? 1e9) + 0.2))); if (k <= 0.01) return;
  const ft = fit(ctx, th, '500 {px}px Mitr', o.px || 38, o.maxW || 560, 1, 24), fe = en ? fit(ctx, en, '500 {px}px Jost', (o.px || 38) * 0.66, o.maxW || 560, 1, 18) : null;
  const w = Math.max(measure(ctx, ft.lines[0], ft.font), fe ? measure(ctx, fe.lines[0], fe.font) : 0) + 96, h = 34 + ft.px * 1.25 + (fe ? fe.px * 1.3 : 0);
  const X = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 14), { fill: o.fill || C.paper, line: 3.6, seed: 710, grain: 0.15, off: [6, 5] });
  star(ctx, X + 38, y + h / 2, 16, { n: 8, inner: 0.42, fill: o.star || S.accent, off: [0, 0], rot: t * 0.6 });
  text(ctx, ft.lines[0], X + 66, y + 14 + ft.px * 1.0, { font: ft.font, fill: C.ink });
  if (fe) text(ctx, fe.lines[0], X + 66, y + 18 + ft.px * 1.25 + fe.px * 0.95, { font: fe.font, fill: C.inkSoft });
  ctx.restore();
}
// the numbered medallion stamp (rules and tips)
export function medal(ctx, t, tStamp, x, y, n, r = 92, col = S.accent) {
  const k = pop(t, tStamp, 0.24); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((1 - k) * 0.4);
  star(ctx, 0, 0, r * 1.22, { n: 16, inner: 0.84, fill: C.white, off: [0, 0], rot: n * 0.2 });
  shape(ctx, ellipse(0, 0, r, r, 64), { fill: col, line: 5, seed: 730 + n, grain: 0.3 });
  text(ctx, String(n), 0, r * 0.4, { font: `${Math.round(r * 1.1)}px Slab`, fill: C.ink, plate: C.white, off: [5, 5], align: 'center' });
  ctx.restore();
}
export function header(ctx, t, t0, th, en, y = 200, col = C.ink) {
  const k = eo(seg(T2(t), t0, t0 + 0.35)); if (k <= 0) return;
  ctx.save(); ctx.translate(-(1 - k) * 700, 0);
  const f = fit(ctx, th, '600 {px}px Mitr', 76, 940, 1, 40);
  text(ctx, f.lines[0], W / 2, y, { font: f.font, fill: col, plate: C.white, off: [4, 4], align: 'center' });
  if (en) text(ctx, en, W / 2, y + 58, { font: '34px Slab', fill: col, align: 'center', track: 3 });
  ctx.restore();
}
// a stamped list card: rules (at the start) and tips (at the end) share it, so the answer rhymes with the question
// rows: [t0, th, en, icon(ctx, t, k) drawn in a 220x200 box centred at (0,0)]
export function listCard(ctx, t, s, o) {
  bg(ctx, o.bg || C.oat);
  if (o.under) o.under(ctx, t);
  header(ctx, t, s.t0, o.th, o.en, 230);
  o.rows.forEach(([t0, th, en, icon], i) => {
    const y = 480 + i * 330;
    if (t < t0 - 0.1) return;
    medal(ctx, t, t0 - 0.1, 140, y + 60, i + 1, 76);
    const k = pop(t, t0 + 0.1);
    ctx.save(); ctx.translate(250, y); ctx.scale(1, k);
    shape(ctx, rrect(0, -40, 790, 200, 18), { fill: C.paper, line: 4, seed: 1300 + i, grain: 0.15, off: [6, 5] });
    const f = fit(ctx, th, '600 {px}px Mitr', 42, 500, 2, 28);
    f.lines.forEach((l, j) => text(ctx, l, 30, 20 + j * f.px * 1.15 + (f.lines.length === 1 ? 20 : 0), { font: f.font, fill: C.ink }));
    const fe = fit(ctx, en, '500 {px}px Jost', 27, 500, 1, 18);
    text(ctx, fe.lines[0], 30, 140, { font: fe.font, fill: C.inkSoft });
    if (icon) { ctx.save(); ctx.translate(670, 60); icon(ctx, t, seg(t, t0, t0 + 1.2)); ctx.restore(); }
    ctx.restore();
  });
  return { focus: [W / 2, 900] };
}
// the classroom title card naming the psychology
export function conceptCard(ctx, t, t0, thLines, enLines, col = S.accent) {
  sun(ctx, 540, 900, 1300, t, tint(col, 0.5), 0.45);
  const k = pop(t, t0, 0.35);
  ctx.save(); ctx.translate(540, 900); ctx.scale(k, k);
  shape(ctx, rrect(-480, -320, 960, 640, 24), { fill: C.paper, line: 5, seed: 1200, grain: 0.2, off: [8, 6] });
  thLines.forEach((l, i) => { const f = fit(ctx, l, '600 {px}px Mitr', 88, 880, 1, 44); text(ctx, f.lines[0], 0, -170 + i * 112, { font: f.font, fill: C.ink, plate: col, off: [5, 5], align: 'center' }); });
  const yl = -170 + thLines.length * 112 - 50;
  ink(ctx, [[-300, yl], [300, yl]], 4, { seed: 1201 });
  enLines.forEach((l, i) => { const f = fit(ctx, l, '{px}px Slab', 56, 860, 1, 30); text(ctx, f.lines[0], 0, yl + 90 + i * 68, { font: f.font, fill: shade(col, 0.45), align: 'center', track: 2 }); });
  ctx.restore();
}
// a card that flips over on its vertical axis at tFlip: front before, back after
export function flipCard(ctx, t, tFlip, x, y, w, h, front, back2, o = {}) {
  const u = seg(t, tFlip, tFlip + 0.45), sx = Math.abs(Math.cos(u * Math.PI)), isBack = u > 0.5;
  ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.02, sx), 1);
  shape(ctx, rrect(-w / 2, -h / 2, w, h, 18), { fill: isBack ? (o.backBg || C.cream) : (o.frontBg || '#D9D2C4'), line: 4.4, seed: 1400 + (o.seed || 0), grain: 0.2, off: [6, 5] });
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2 + 10, -h / 2 + 10, w - 20, h - 20); ctx.clip();
  (isBack ? back2 : front)(ctx, w, h);
  ctx.restore(); ctx.restore();
}
export function caption2(ctx, th, en, x, y, o = {}) { // a plain Thai-over-English label (no box)
  const f = fit(ctx, th, `${o.w || 600} {px}px Mitr`, o.px || 40, o.maxW || 700, 1, 22);
  text(ctx, f.lines[0], x, y, { font: f.font, fill: o.fill || C.ink, align: o.align || 'center', plate: o.plate, off: o.plate ? [3, 3] : undefined });
  if (en) text(ctx, en, x, y + f.px * 0.95, { font: `500 ${Math.round(f.px * 0.62)}px Jost`, fill: o.fillE || C.inkSoft, align: o.align || 'center' });
}
export function dayCard(ctx, t, t0, th, en, col) { // a calendar page that flips in
  const k = pop(t, t0, 0.3); if (k <= 0) return;
  ctx.save(); ctx.translate(540, 760); ctx.scale(1, k);
  shape(ctx, rrect(-220, -200, 440, 400, 22), { fill: C.paper, line: 5, seed: 1500, grain: 0.2, off: [7, 6] });
  shape(ctx, rrect(-220, -200, 440, 110, 22), { fill: col, line: 5, seed: 1501, grain: 0.2 });
  text(ctx, th, 0, 50, { font: '600 96px Mitr', fill: C.ink, align: 'center' });
  text(ctx, en, 0, 140, { font: '44px Slab', fill: C.inkSoft, align: 'center', track: 4 });
  ctx.restore();
}

// ------------------------------------------------------------------ timeline + renderer
const TR = { iris: 0.55, wipe: 0.38, wipeUp: 0.42, cut: 0, none: 0 };
export function makeFilm(cfg) {
  return {
    setup(story, lines) {
      S.LN = lines.map((l, i) => ({ ...l, en: story[i].en, th: story[i].th }));
      S.DUR = +(S.LN[S.LN.length - 1].t1 + (cfg.tail ?? 4.2)).toFixed(2);
      S.SH = cfg.shots.map(([id, l, tr], k) => ({ id, l, tr, k, t0: k === 0 ? 0 : Math.max(0, S.LN[l].t0 - 0.12) }));
      S.SH.forEach((s, k) => s.t1 = k < S.SH.length - 1 ? S.SH[k + 1].t0 : S.DUR);
      S.accent = cfg.accent || C.mustard; S.accentD = cfg.accentD || shade(S.accent, 0.3); S.FN = cfg.FN;
      S.EVS = []; cfg.events(ev);
      S.SH.forEach(s => { if (s.k && s.tr === 'iris') ev(s.t0, 'iris', { gain: 0.6 }); else if (s.k && (s.tr === 'wipe' || s.tr === 'wipeUp')) ev(s.t0, 'swish', { gain: 0.5 }); });
      ev(S.DUR - 1.4, 'iris', { gain: 0.5 });
      S.EVS.sort((a, b) => a.t - b.t);
      S.endFocus = cfg.endFocus || [W / 2, H / 2];
    },
    DUR: () => S.DUR,
    events: () => S.EVS,
    renderFilm(ctx, t, Q) { renderFilm(ctx, t, Q); },
    texts(t) { const c = cueAt(t); return c ? [{ id: 'cap' + S.LN.indexOf(c), text: c.th + ' ' + c.en, x0: 80, y0: 1450, x1: 1000, y1: 1690, pass: true }] : []; },
  };
}
export const ev = (t, type, o = {}) => { if (t >= 0 && t <= S.DUR) S.EVS.push({ t: +t.toFixed(3), type, ...o }); };
function drawShot(ctx, t, s) { ctx.save(); const r = S.FN[s.id](ctx, t, s) || {}; ctx.restore(); return r; }
function renderFilm(ctx, t, Q) {
  setClock(t);
  const SH = S.SH;
  const k = SH.findIndex(s => t >= s.t0 && t < s.t1), idx = k < 0 ? SH.length - 1 : k, s = SH[idx], pv = SH[idx - 1];
  const d = TR[s.tr] || 0;
  if (pv && d > 0 && t < s.t0 + d) {
    const e = eio(seg(t, s.t0, s.t0 + d));
    const f = drawShot(ctx, pv.t1 - 1e-3, pv).focus || [W / 2, H / 2];
    ctx.save(); ctx.beginPath();
    if (s.tr === 'iris') { const r = lerp(60, 2300, e * e); ctx.arc(f[0], f[1], r, 0, TAU); ctx.clip(); drawShot(ctx, t, s); ctx.restore(); ink(ctx, ellipse(f[0], f[1], r, r, 90), 7, { closed: true, seed: 960 }); }
    else if (s.tr === 'wipe') { ctx.rect(W * (1 - e), 0, W, H); ctx.clip(); drawShot(ctx, t, s); ctx.restore(); ink(ctx, [[W * (1 - e), -10], [W * (1 - e), H + 10]], 7, { seed: 962 }); }
    else { ctx.rect(0, H * (1 - e), W, H); ctx.clip(); drawShot(ctx, t, s); ctx.restore(); ink(ctx, [[-10, H * (1 - e)], [W + 10, H * (1 - e)]], 7, { seed: 963 }); }
  } else drawShot(ctx, t, s);
  const end = S.DUR - 1.4;
  if (t > end) {
    const e = eio(seg(t, end, S.DUR - 0.2)), f = S.endFocus, r = lerp(2300, 0, e);
    ctx.save(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(f[0], f[1], Math.max(0.1, r), 0, TAU, true); ctx.fill('evenodd'); ctx.restore();
  }
  paperFinish(ctx, W, H, 1);
  if (!(Q && Q.has('nosubs'))) subtitle(ctx, t);
}
function cueAt(t) { const LN = S.LN; return LN.find((l, i) => t >= l.t0 - 0.05 && t < Math.max(l.t1 + 0.35, l.t0 + 1.8) && !(LN[i + 1] && t >= LN[i + 1].t0 - 0.05)); }
function subtitle(ctx, t) {
  const LN = S.LN, cue = cueAt(t); if (!cue) return;
  const nx = LN[LN.indexOf(cue) + 1];
  const t1 = nx ? Math.min(nx.t0 - 0.05, Math.max(cue.t1 + 0.35, cue.t0 + 1.8)) : Math.max(cue.t1 + 0.35, cue.t0 + 1.8);
  const a = Math.min(ss(seg(t, cue.t0 - 0.05, cue.t0 + 0.11)), 1 - ss(seg(t, t1 - 0.16, t1)));
  const ft = fit(ctx, cue.th, '500 {px}px Mitr', 44, 900, 2, 32), fe = fit(ctx, cue.en, '500 {px}px Jost', 30, 900, 2, 22);
  const w = Math.max(...ft.lines.map(l => measure(ctx, l, ft.font)), ...fe.lines.map(l => measure(ctx, l, fe.font))) + 130;
  const nT = ft.lines.length, nE = fe.lines.length, LT = ft.px * 1.36, LE = fe.px * 1.36;
  const h = 24 + nT * LT + 6 + nE * LE + 12, x = W / 2 - w / 2, y = 1700 - h;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 10);
  shape(ctx, rrect(x, y, w, h, 16), { fill: C.paper, line: 3.2, seed: 901, grain: 0.15, breaks: 0.08, off: [5, 5] });
  star(ctx, x + 32, y + 40, 13, { n: 8, inner: 0.4, fill: S.accent, off: [0, 0], rot: t * 0.8 });
  star(ctx, x + w - 32, y + 40, 13, { n: 8, inner: 0.4, fill: S.accent, off: [0, 0], rot: -t * 0.8 });
  ft.lines.forEach((l, i) => text(ctx, l, W / 2, y + 22 + ft.px * 1.02 + i * LT, { font: ft.font, fill: C.ink, align: 'center' }));
  fe.lines.forEach((l, j) => text(ctx, l, W / 2, y + 24 + nT * LT + 6 + fe.px * 0.98 + j * LE, { font: fe.font, fill: C.inkSoft, align: 'center' }));
  ctx.restore();
}
export { drawHand };

// ------------------------------------------------------------------ small shared props (films 06+)
export function sitLegs(ctx, x, seat, s, dir, col, shoe = C.ink) { // knees forward + shins down, for people sitting
  ctx.save(); ctx.translate(x, seat); ctx.scale(s * dir, s);
  shape(ctx, rrect(-40, -26, 130, 52, 22), { fill: col, line: 3.8, seed: 360, grain: 0.3 });
  shape(ctx, rrect(60, -10, 44, 170, 18), { fill: col, line: 3.8, seed: 361, grain: 0.3 });
  shape(ctx, ellipse(92, 164, 30, 13, 16), { fill: shoe, line: 0, off: [0, 0], grain: 0 });
  ctx.restore();
}
export function bubble(ctx, x, y, str, k, o = {}) { // a rounded chat/word bubble, popping in by k
  if (k <= 0.01) return;
  const f = fit(ctx, str, `${o.w || 500} {px}px Mitr`, o.px || 34, o.maxW || 520, 1, 20);
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = f.font; const ww = ctx.measureText(f.lines[0]).width + 56, hh = f.px * 1.7;
  shape(ctx, rrect(-ww / 2, -hh / 2, ww, hh, hh / 2), { fill: o.fill || C.white, line: 3.6, seed: 340 + (o.seed || 0), grain: 0.15, off: [4, 4] });
  text(ctx, f.lines[0], 0, f.px * 0.36, { font: f.font, fill: o.ink || C.ink, align: 'center' });
  ctx.restore();
}
export function tableTop(ctx, y, col, x0 = -600, x1 = 1700) { // a long table/desk band, top at y
  shape(ctx, rect(x0, y, x1 - x0, 40), { fill: C.cream, line: 4.4, seed: 350, grain: 0.2 });
  plane(ctx, rect(x0, y + 40, x1 - x0, 1400), shade(col, 0.35), { grain: 0.3 });
  ink(ctx, [[x0, y + 40], [x1, y + 40]], 4, { seed: 351 });
}
export function popText(ctx, t, t0, str, x, y, o = {}) { // a word that pops and floats up (ticks, laughs)
  const k = pop(t, t0, 0.22), u = seg(t, t0, t0 + (o.life || 1.2)); if (k <= 0 || u >= 1) return;
  ctx.save(); ctx.globalAlpha = 1 - ss(seg(u, 0.6, 1)); ctx.translate(x, y - u * (o.rise ?? 40)); ctx.scale(k, k); ctx.rotate(o.rot || 0);
  text(ctx, str, 0, 0, { font: o.font || '600 52px Mitr', fill: o.fill || C.ink, align: 'center', plate: o.plate, off: o.plate ? [3, 3] : undefined });
  ctx.restore();
}
export function glow(ctx, x, y, r, col, a = 0.5) {
  ctx.save(); ctx.globalAlpha = a; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, 2 * r, 2 * r); ctx.restore();
}
