// จุดแสงจุดเดียว / Just One Light — Mid-century Cartoon, 1080x1920.
// Every shot is drawn from line times (lt(i)), so the film re-times itself to the recorded narration.
import { shape, ink, plane, ellipse, rect, rrect, spline, star, sparkle, text, fit, hash, clamp, lerp, seg, ss, eo, back, TAU } from './engine/toon.js';
import { C, drawPerson, drawHand, mist, balloon, clock } from './engine/figure.js';
import { W, H, S, makeFilm, lt, pop, T2, blinkAt, walkPh, cam, bg, floor, wall, sun, clip, callout, tag, header, listCard, conceptCard,
  flipCard, caption2, tint, shade, mix, sitLegs, bubble, tableTop, popText, glow } from './engine/series.js';

// ------------------------------------------------------------------ cast
const DOT = '#FFF1C9', GOLD = '#E9C46A', HEAT = '#E8663A', NIGHT = '#2F3B66', SKY = '#9EC7E0', PEACH = '#F4B494';
const ME = { head: 'heart', hair: 'side', shirt: C.white, shirtD: '#DCD3C2', skirt: C.schoolNavy, skirtD: C.navyD, collar: C.white, bag: true, bagD: C.tomatoD };
const HOOD = { ...ME, shirt: '#9A9590', shirtD: '#76716B', hood: '#9A9590', collar: null, bag: false };
const PLOY = { head: 'oval', hair: 'plait', glasses: true, shirt: C.white, cardigan: C.lilac, cardiganD: C.lilacD, skirt: C.schoolNavy, skirtD: C.navyD };
const PHUM = { head: 'round', hair: 'short', tooth: true, shirt: C.green, shirtD: C.greenD, shorts: C.khaki, headScale: 1.15 };
const me = (ctx, t, o) => drawPerson(ctx, { look: o.hood ? HOOD : ME, s: 1.15, blink: blinkAt(t, 3.0), ...o }, t);
const ploy = (ctx, t, o) => drawPerson(ctx, { look: PLOY, s: 0.95, blink: blinkAt(t, 2.7, 1), seed: 2, ...o }, t);
const phum = (ctx, t, o) => drawPerson(ctx, { look: PHUM, s: 0.72, blink: blinkAt(t, 2.5, 2), seed: 3, ...o }, t);
const MIC = { a1: 1.6, a2: -1.0 }, WAVE = { a1: -0.9, a2: -1.6 }, ONE = { a1: 0.2, a2: -1.2 }, FACE = { a1: 2.3, a2: -1.3 };

// ------------------------------------------------------------------ the motif: warm-white dots where a look lands
function dot(ctx, x, y, r, k = 1) {
  if (k <= 0.01) return;
  glow(ctx, x, y, r * 4 * k, GOLD, 0.35);
  shape(ctx, ellipse(x, y, r * back(clamp(k), 2), r * back(clamp(k), 2), 14), { fill: DOT, line: 2.4, seed: 500, grain: 0, off: [0, 0] });
}
// dots scattered over a person; n dots, popping in from t0 (stagger)
function dotsOn(ctx, t, p, n, t0 = -1, stag = 0.06, seed = 0) {
  const s = p.s ?? 1;
  for (let i = 0; i < n; i++) {
    const tx = (hash(i, seed, 1) - 0.5) * 120, ty = -60 - hash(i, seed, 2) * 480;
    dot(ctx, p.x + tx * s, p.y + ty * s, 7 * s, t0 < 0 ? 1 : pop(t, t0 + i * stag, 0.25));
  }
}
function heat(ctx, t, p, a) { if (a > 0.01) { glow(ctx, p.x, p.y - 300 * (p.s ?? 1), 420 * (p.s ?? 1), HEAT, 0.55 * a); mist(ctx, p.x, p.y, (p.s ?? 1) * 1.05, HEAT, 0.35 * a, t, 7, 1.05); } }
function beam(ctx, a, b, k = 1, w = 6) { if (k <= 0.01) return; const e = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; ctx.save(); ctx.globalAlpha = 0.35; ink(ctx, [a, e], w * 3, { seed: 510, color: GOLD, taper: false }); ctx.restore(); ink(ctx, [a, e], w * 0.6, { seed: 511, color: DOT, taper: false }); }
function cone(ctx, x, top, bottom, w0, w1, col = DOT, a = 0.35) {
  ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - w0 / 2, top); ctx.lineTo(x + w0 / 2, top); ctx.lineTo(x + w1 / 2, bottom); ctx.lineTo(x - w1 / 2, bottom); ctx.closePath(); ctx.fill(); ctx.restore();
  shape(ctx, ellipse(x, bottom, w1 / 2, w1 * 0.08, 30), { fill: col, line: 0, off: [0, 0], grain: 0, alpha: a * 1.2 });
}
const eyeOf = p => [p.x + (p.dir ?? 1) * 22 * (p.s ?? 1), p.y - 478 * (p.s ?? 1)];
const backOf = p => [p.x - (p.dir ?? 1) * 40 * (p.s ?? 1), p.y - 330 * (p.s ?? 1)];
// ------------------------------------------------------------------ places
function corridor(ctx, t, pan = 0) {
  bg(ctx, NIGHT);
  for (let i = 0; i < 8; i++) { const x = -100 + i * 220 - (pan % 220); shape(ctx, rrect(x, 380, 150, 220, 8), { fill: shade(NIGHT, 0.3), line: 4, seed: 520 + i, grain: 0.2 }); shape(ctx, rrect(x + 20, 400, 110, 60, 4), { fill: tint(NIGHT, 0.25), line: 0, off: [0, 0], grain: 0.2 }); }
  for (let i = 0; i < 5; i++) shape(ctx, rect(-100 + i * 300 - (pan * 0.5 % 300), 700, 90, 720), { fill: tint(NIGHT, 0.12), line: 4, seed: 530 + i, grain: 0.2 });
  floor(ctx, NIGHT, 1420);
}
function classroom(ctx, t) {
  wall(ctx, SKY, 0.35);
  shape(ctx, rrect(200, 200, 680, 340, 10), { fill: C.greenD, line: 6, seed: 540, grain: 0.3 });
  text(ctx, 'ม.3/2', 540, 390, { font: '600 70px Mitr', fill: tint(C.greenD, 0.6), align: 'center' });
  floor(ctx, SKY, 1420);
}
function hall(ctx, t) {
  bg(ctx, C.navyD);
  for (let i = 0; i < 6; i++) ink(ctx, [[i * 220 - 40, 0], [i * 220 + 40, 1000]], 2, { seed: 550 + i, color: NIGHT, alpha: 0.6 });
  shape(ctx, rect(-100, 900, 1300, 60), { fill: C.teak, line: 5, seed: 560, grain: 0.3 });     // the stage edge
  plane(ctx, rect(-100, 960, 1300, 1000), shade(C.navyD, 0.2), { grain: 0.3 });
}
function audience(ctx, t, o = {}) { // rows of round heads; o.eyes: 0..1 imagined eyes pop open row by row
  for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) {
    const x = 60 + c * 120 + (r % 2) * 60, y = 1080 + r * 100, i = r * 9 + c;
    shape(ctx, ellipse(x, y, 52, 56, 24), { fill: [C.navy, '#3B4878', '#2A3560'][i % 3], line: 3.6, seed: 570 + i, grain: 0.2 });
    const e = o.eyes != null ? seg(o.eyes * 5 - r, 0, 1) : 0;
    if (e > 0) [-16, 16].forEach(dx => { shape(ctx, ellipse(x + dx, y - 6, 12 * e, 14 * e, 12), { fill: C.white, line: 2.4, seed: 600, grain: 0 }); shape(ctx, ellipse(x + dx, y - 4, 5 * e, 6 * e, 10), { fill: C.ink, line: 0, off: [0, 0], grain: 0 }); });
  }
}
// ------------------------------------------------------------------ 1. hook: lines 0–3
function sHook(ctx, t, s) {
  const l0 = lt(0);
  corridor(ctx, t, T2(t) * 25);
  [[160, C.tomato, 'short'], [430, C.teal, 'bob'], [700, C.olive, 'buzz'], [940, C.plumL, 'bun']].forEach(([x0, col, hair], i) => {
    const p = { look: { head: ['oval', 'round', 'square', 'bean'][i], hair, shirt: col, shirtD: shade(col, 0.3), pants: '#3C3530' }, x: x0 + Math.sin(T2(t) * 0.5 + i) * 30, y: 1420, s: 0.9, dir: i % 2 ? -1 : 1, walk: walkPh(t, i * 0.5, 1.5), blink: blinkAt(t, 2.8, i), seed: 10 + i, look2: [i % 2 ? -8 : 8, 0] };
    drawPerson(ctx, p, t);
    dotsOn(ctx, t, p, 2 + (i % 3), l0 + 0.6 + i * 0.4, 0.3, i);
  });
  return { focus: [540, 1000] };
}
function sBurn(ctx, t, s) {
  const l1 = lt(1), l2 = lt(2);
  corridor(ctx, t, 0);
  const p = { hood: true, x: 540, y: 1460, s: 1.5, face: 'sad', look2: [0, 10], hunch: 0.5, armF: FACE, handF: 'fist' };
  const k = ss(seg(t, l2 - 0.2, l2 + 1.4));
  heat(ctx, t, p, 0.4 + k * 0.6);
  me(ctx, t, p);
  dotsOn(ctx, t, p, 90, l2, 0.012, 3);
  if (t > l2 + 0.4) { const k2 = pop(t, l2 + 0.4); ctx.save(); ctx.translate(820, 380); ctx.scale(k2, k2); text(ctx, '×1000', 0, 0, { font: '96px Slab', fill: DOT, align: 'center', plate: HEAT, off: [5, 5] }); ctx.restore(); }
  if (t < l2) tag(ctx, t, l1 + 0.3, 'หลังวันที่เสียงหลง', 'after my voice cracked', 70, 220, { px: 44, star: HEAT });
  return { focus: [540, 900] };
}
function sOne(ctx, t, s) {
  const l3 = lt(3);
  bg(ctx, PEACH); sun(ctx, 540, 820, 1300, t, C.cream, 0.4); floor(ctx, PEACH, 1420);
  phum(ctx, t, { x: 540, y: 1520, s: 1.55, face: 'smile', armF: ONE, handF: 'point', look2: [0, -2] });
  const k = pop(t, l3 + 0.6, 0.3); ctx.save(); ctx.translate(800, 520); ctx.scale(k, k); text(ctx, '1', 0, 0, { font: '220px Slab', fill: C.ink, align: 'center', plate: DOT, off: [8, 8] }); ctx.restore();
  return { focus: [540, 760] };
}
// ------------------------------------------------------------------ 2. rules: lines 4–7
function sRules(ctx, t, s) {
  return listCard(ctx, t, s, { th: 'กฎ 3 ข้อ', en: 'THREE RULES', bg: C.oat, rows: [
    [lt(5), 'ใครมองจริงๆ จุดแสงติดตัว จนตะวันตก', 'a real look leaves a dot till sunset', (c, tt, k) => { shape(c, spline([[-90, -20], [-60, -44], [-30, -20], [-60, 4]], true, 5), { fill: C.white, line: 3.4, seed: 612, grain: 0 }); shape(c, ellipse(-60, -20, 9, 9, 10), { fill: C.ink, line: 0, off: [0, 0], grain: 0 }); beam(c, [-30, -20], [50, 10], seg(k, 0.1, 0.4), 3); dot(c, 50, 10, 10, seg(k, 0.4, 0.5) * (1 - seg(k, 0.85, 1))); shape(c, ellipse(60, 70 - k * 30, 26, 26, 20), { fill: C.mustard, line: 3, seed: 613, grain: 0.1 }); }],
    [lt(6), 'เห็นจุดคนอื่น ไม่เห็นของตัวเอง', 'you see others\' dots, never yours', (c, tt, k) => { shape(c, rrect(-90, -70, 80, 130, 30), { fill: tint(C.blueL, 0.3), line: 4, seed: 614, grain: 0.1 }); shape(c, ellipse(-50, -20, 20, 22, 14), { fill: C.skin, line: 2.6, seed: 615, grain: 0 }); shape(c, ellipse(40, -20, 20, 22, 14), { fill: C.skin, line: 2.6, seed: 616, grain: 0 }); for (let i = 0; i < 4; i++) dot(c, 30 + (i % 2) * 22, 10 + Math.floor(i / 2) * 22, 6, seg(k, 0.2 + i * 0.1, 0.3 + i * 0.1)); }],
    [lt(7), 'จุดแสงยิ่งเยอะ ยิ่งร้อน', 'more dots, more heat', (c, tt, k) => { shape(c, rrect(-20, -80, 40, 140, 20), { fill: C.white, line: 4, seed: 617, grain: 0.1 }); shape(c, rect(-8, 50 - 110 * k, 16, 110 * k), { fill: HEAT, line: 0, off: [0, 0], grain: 0 }); shape(c, ellipse(0, 66, 26, 26, 20), { fill: HEAT, line: 4, seed: 618, grain: 0 }); for (let i = 0; i < 5; i++) dot(c, 60 + (i % 2) * 20, 40 - i * 22, 6, seg(k, i * 0.15, i * 0.15 + 0.1)); }],
  ] });
}
// ------------------------------------------------------------------ 3. Ploy: lines 8–11
function desk(ctx, x, y) { shape(ctx, rect(x - 150, y, 300, 26), { fill: C.kraft, line: 4, seed: 620, grain: 0.3 }); shape(ctx, rect(x - 130, y + 26, 22, 180), { fill: C.kraftD, line: 3, seed: 621, grain: 0.2 }); shape(ctx, rect(x + 108, y + 26, 22, 180), { fill: C.kraftD, line: 3, seed: 622, grain: 0.2 }); }
function sPloy(ctx, t, s) {
  const l8 = lt(8), l9 = lt(9), l10 = lt(10);
  classroom(ctx, t);
  const P = { x: 330, y: 1240 + 236 * 0.85, s: 0.85, legs: false, face: 'smile', look2: [10, 2] };
  ploy(ctx, t, P); desk(ctx, 330, 1240);
  const M = { x: 720, y: 1290 + 236 * 1.0, s: 1.0, legs: false, face: 'laugh', look2: [8, 0], dir: 1 };
  me(ctx, t, M); desk(ctx, 720, 1290);
  shape(ctx, rrect(800, 1170, 110, 120, 14), { fill: C.tomato, line: 4, seed: 623, grain: 0.3 }); ink(ctx, spline([[830, 1250], [856, 1200], [880, 1210]], false, 4), 5, { seed: 624, color: C.white });   // the bag with a guitar sticker
  dotsOn(ctx, t, M, 12, -1, 0, 5);
  if (t > l10) { const p = pop(t, l10 + 0.2); ctx.save(); ctx.translate(330, 760); ctx.scale(p, p); text(ctx, '0', 0, 0, { font: '120px Slab', fill: C.lilacD, align: 'center', plate: C.white, off: [5, 5] }); ctx.restore(); }
  tag(ctx, t, l8 + 0.3, 'พลอย', 'Ploy', 70, 220, { px: 52, star: C.lilac, t1: l9 + 2 });
  if (t > l9 && t < l10) tag(ctx, t, l9 + 0.2, 'นั่งหลังฉันเสมอ', 'always behind me', 520, 220, { px: 44, star: C.lilac });
  return { focus: [330, 900] };
}
function sStage(ctx, t, s) {
  const l11 = lt(11);
  hall(ctx, t);
  cone(ctx, 540, -100, 900, 120, 620, DOT, 0.3);
  const M = { x: 540, y: 920, s: 1.1, face: 'laugh', look2: [0, 0], armF: MIC, handF: 'fist', hold: { hand: 'F', draw: (c, x, y) => { shape(c, ellipse(x + 10, y - 34, 18, 22, 14), { fill: C.greyD, line: 3, seed: 630, grain: 0.2 }); ink(c, [[x + 10, y - 10], [x + 6, y + 40]], 7, { seed: 631, taper: false }); } } };
  me(ctx, t, M);
  dotsOn(ctx, t, M, 40, l11 + 0.2, 0.03, 6);
  audience(ctx, t);
  tag(ctx, t, l11 + 0.4, 'นักร้องนำ', 'lead singer', 70, 220, { px: 46, star: GOLD });
  return { focus: [540, 600] };
}
// ------------------------------------------------------------------ 4. the crack: lines 12–15
function sCrack(ctx, t, s) {
  const l12 = lt(12), l13 = lt(13), l14 = lt(14), l15 = lt(15);
  const shake = t > l12 + 2.2 && t < l12 + 2.8 ? Math.sin(t * 90) * 8 : 0;
  ctx.save(); ctx.translate(shake, 0);
  hall(ctx, t);
  cone(ctx, 540, -100, 900, 120, 620, DOT, 0.3);
  const M = { x: 540, y: 920, s: 1.1, face: t > l12 + 2.2 ? 'wow' : 'talk', look2: [0, 0], armF: MIC, handF: 'fist', hold: { hand: 'F', draw: (c, x, y) => { shape(c, ellipse(x + 10, y - 34, 18, 22, 14), { fill: C.greyD, line: 3, seed: 630, grain: 0.2 }); ink(c, [[x + 10, y - 10], [x + 6, y + 40]], 7, { seed: 631, taper: false }); } } };
  heat(ctx, t, M, ss(seg(t, l14 - 0.2, l14 + 0.8)) * 1.3);
  me(ctx, t, M);
  if (t > l15) dotsOn(ctx, t, M, 60, l15 + 0.4, 0.02, 7);
  audience(ctx, t, { eyes: t > l15 ? seg(t, l15 + 0.3, l15 + 2.3) : 0 });
  ctx.restore();
  if (t > l12 + 2.2) { const k = seg(t, l12 + 2.2, l12 + 2.6); ink(ctx, [[0, 640], [200, 600], [280, 700], [460, 560], [600, 720], [780, 590], [900, 690], [1080, 620]].slice(0, 1 + Math.ceil(k * 7)), 12, { seed: 640, color: C.white, taper: false }); }
  if (t > l12 + 2.4 && t < l13 + 1.5) for (let i = 0; i < 3; i++) ink(ctx, Array.from({ length: 12 }, (_, j) => [700 + j * 30, 300 + i * 40 + (j % 2 ? -16 : 16)]), 4, { seed: 641 + i, color: C.tomato, taper: false });
  if (t > l13 + 0.2) { const k = pop(t, l13 + 0.2); balloon(ctx, 220, 1000, 170 * k, 110 * k, 'jag', { col: C.white, tx: 260, ty: 1110, lines: k > 0.9 ? [{ s: 'ฮ่า', dy: 16, font: '600 48px Mitr', fill: C.ink }] : [] }); }
  return { focus: [540, 600] };
}
// ------------------------------------------------------------------ 5. hiding, Ploy behind: lines 16–19
function sHide(ctx, t, s) {
  const l16 = lt(16), l17 = lt(17), l18 = lt(18), l19 = lt(19);
  corridor(ctx, t, T2(t) * 30);
  shape(ctx, rrect(60 - (T2(t) * 30) % 1400, 1100, 120, 320, 40), { fill: C.teak, line: 4, seed: 650, grain: 0.3 });    // the guitar case left by the band-room door
  const M = { hood: true, x: 640, y: 1420, s: 1.1, dir: 1, walk: walkPh(t, 0, 1.4), hunch: 0.6, face: t > l18 ? 'annoyed' : 'sad', look2: t > l18 && t < l19 ? [-10, 4] : [0, 10], headTilt: t > l18 && t < l19 ? -0.15 : 0 };
  heat(ctx, t, M, 0.6);
  const P = { x: 300, y: 1420, s: 0.9, dir: 1, walk: walkPh(t, 0.4, 1.4), face: 'smile', look2: [10, -2] };
  ploy(ctx, t, P); me(ctx, t, M);
  if (t > l17 && t < l18 + 0.4) { const k = pop(t, l17 + 0.2); balloon(ctx, 330, 640, 560 * k, 220 * k, 'soft', { col: C.lilacD, tx: 300, ty: 900, lines: k > 0.9 ? [{ s: 'ไม่มีใครมองแกหรอก', dy: -6, font: '600 42px Mitr' }, { s: 'จริงๆ นะ', dy: 46, font: '500 36px Mitr' }] : [] }); }
  if (t > l18 + 0.3 && t < l19) { const k = pop(t, l18 + 0.3, 0.4); balloon(ctx, 720, 560, 460 * k, 380 * k, 'cloud', { col: C.cream, tx: 680, ty: 860 }); if (k > 0.9) clip(ctx, 520, 400, 400, 320, () => ploy(ctx, t, { x: 720, y: 870, s: 0.55, dir: -1, legs: false, face: 'annoyed', armF: FACE })); }
  if (t > l19) { tag(ctx, t, l19 + 0.2, 'เดินตามหลังตลอด', 'always behind me', 540, 240, { px: 44, star: C.lilac, align: 'center' }); ink(ctx, [[400, 960], [560, 960]], 5, { seed: 652, color: C.lilac }); }
  if (t < l17) tag(ctx, t, l16 + 0.3, 'ลาออกจากวง', 'I quit the band', 60, 220, { px: 44, star: HEAT });
  return { focus: [470, 1000] };
}
// ------------------------------------------------------------------ 6. the count: lines 20–22
function sCount(ctx, t, s) {
  const l20 = lt(20), l21 = lt(21), l22 = lt(22);
  bg(ctx, PEACH); sun(ctx, 820, 640, 1300, t, C.cream, 0.4);
  shape(ctx, rrect(640, 220, 340, 380, 10), { fill: tint(C.mustardL, 0.3), line: 5, seed: 660, grain: 0.2 }); ink(ctx, [[810, 220], [810, 600]], 4, { seed: 661 });
  floor(ctx, PEACH, 1420);
  const hoodDown = t > l22 + 0.6;
  const M = { hood: !hoodDown, x: 540, y: 1420, s: 1.15, dir: t > l21 ? -1 : 1, face: t > l22 + 1 ? 'smile' : t > l21 ? 'wow' : 'worried', look2: [0, 0] };
  heat(ctx, t, M, 0.7 * (1 - ss(seg(t, l22, l22 + 2.0))));
  // Phum circles her twice: in front when the phase is in its first half
  const ph = clamp((t - l20 - 0.4) / Math.max(0.1, l21 - l20 + 0.6)) * 2, a = ph * TAU, px = 540 + Math.cos(a) * 260, front = Math.sin(a) > 0;
  const Pm = { x: t < l21 + 0.3 ? px : 300, y: 1440, dir: t < l21 + 0.3 ? (Math.sin(a) > 0 ? -1 : 1) : 1, walk: t < l21 + 0.3 ? walkPh(t, 0, 2.2) : null, face: t > l21 + 0.3 ? 'smile' : 'worried', armF: t > l21 + 0.3 ? ONE : undefined, handF: t > l21 + 0.3 ? 'point' : 'open' };
  if (!front || t > l21 + 0.3) phum(ctx, t, Pm);
  me(ctx, t, M);
  if (front && t < l21 + 0.3) phum(ctx, t, Pm);
  if (t > l21 + 0.6) { const b = backOf(M); dot(ctx, b[0], b[1], 10, pop(t, l21 + 0.6)); callout(ctx, t, l21 + 0.9, 820, 520, 140, c => { shape(c, rrect(-90, -110, 180, 240, 40), { fill: '#9A9590', line: 4, seed: 665, grain: 0.3 }); dot(c, 0, 0, 18, 1); }, PEACH, b, l22 + 0.5); }
  if (t > l22 + 0.4) tag(ctx, t, l22 + 0.4, 'มันคือความอายของฉันเอง', 'it was my own embarrassment', 540, 230, { px: 40, star: HEAT, align: 'center' });
  return { focus: [540, 900] };
}
// ------------------------------------------------------------------ 7. canteen: lines 23–25
const WORRY = [(c, x, y) => { shape(c, ellipse(x, y, 30, 30, 18), { fill: C.skin, line: 3, seed: 670, grain: 0 }); shape(c, ellipse(x + 6, y + 4, 8, 8, 10), { fill: C.tomato, line: 0, off: [0, 0], grain: 0 }); },
  (c, x, y) => { shape(c, rrect(x - 24, y - 32, 48, 64, 4), { fill: C.white, line: 3, seed: 671, grain: 0 }); text(c, 'D', x, y + 18, { font: '40px Slab', fill: C.tomato, align: 'center' }); },
  (c, x, y) => { balloon(c, x, y, 70, 50, 'soft', { col: C.white }); ink(c, [[x - 20, y], [x - 4, y - 10], [x + 6, y + 8], [x + 20, y - 4]], 3, { seed: 672, color: C.tomato, taper: false }); },
  (c, x, y) => { shape(c, ellipse(x, y, 28, 20, 16), { fill: C.mustard, line: 3, seed: 673, grain: 0 }); text(c, '?', x, y + 12, { font: '34px Slab', fill: C.ink, align: 'center' }); }];
function sCanteen(ctx, t, s) {
  const l23 = lt(23), l24 = lt(24), l25 = lt(25);
  const toPloy = ss(seg(t, l25 + 0.8, l25 + 2.4));
  ctx.save(); cam(ctx, lerp(540, 860, toPloy), lerp(960, 960, toPloy), lerp(1.0, 1.35, toPloy));
  wall(ctx, C.mustard, 0.5); floor(ctx, C.mustard, 1420);
  [[150, 0], [380, 1], [610, 2]].forEach(([x, w], i) => {
    cone(ctx, x, 200, 1250, 50, 260, DOT, 0.25);
    drawPerson(ctx, { look: { head: ['round', 'square', 'bean'][i], hair: ['bob', 'short', 'spiky'][i], shirt: C.white, shirtD: '#DCD3C2', collar: C.white }, x, y: 1250 + 236 * 0.85, s: 0.85, legs: false, face: 'worried', look2: [0, 12], headTilt: 0.15, blink: blinkAt(t, 3, i), seed: 30 + i }, t);
    if (t > l24) { const k = pop(t, l24 + i * 0.2); ctx.save(); ctx.translate(x, 780 + Math.sin(t * 2 + i) * 8); ctx.scale(1.7 * k, 1.7 * k); WORRY[w](ctx, 0, 0); ctx.restore(); }
  });
  tableTop(ctx, 1250, C.blue, -400, 1500);
  const M = { x: 540, y: 1540, s: 1.0, dir: -1, legs: false, face: 'wow', look2: [Math.sin(t * 0.8) * 10, 0], hood: false };
  cone(ctx, 860, 200, 1250, 50, 260, DOT, 0.25 * toPloy);
  ploy(ctx, t, { x: 860, y: 1250 + 236 * 0.85, s: 0.85, legs: false, face: 'smile', look2: [-10, 0], armF: t > l25 + 2 ? WAVE : undefined });
  ctx.restore();
  if (t < l25 + 0.8) me(ctx, t, { ...M, x: 540, y: 1780, s: 1.3 });
  if (t > l25 + 2.6) tag(ctx, t, l25 + 2.6, 'ยกเว้นคนเดียว', 'except one person', 540, 240, { px: 46, star: C.lilac, align: 'center' });
  return { focus: [540, 900] };
}
// ------------------------------------------------------------------ 8. the flip: lines 26–29
function sFlip(ctx, t, s) {
  const l26 = lt(26), l27 = lt(27);
  bg(ctx, C.oat);
  header(ctx, t, l26, 'จุดเดียว มาจากข้างหลัง', 'ONE DOT, FROM BEHIND', 170);
  const pair = (c, kBeam) => { bg(c, NIGHT); const P = { x: -230, y: 150, s: 0.42, dir: 1, face: 'smile', look2: [10, -2] }, M = { look: HOOD, x: 120, y: 150, s: 0.48, dir: 1, face: 'sad', hunch: 0.6, look2: [0, 8] }; ploy(c, t, P); drawPerson(c, M, t); if (kBeam > 0) { beam(c, eyeOf(P), backOf(M), kBeam, 4); dot(c, backOf(M)[0], backOf(M)[1], 7, seg(kBeam, 0.9, 1)); } };
  const cards = [[l26 + 0.6, 450], [l26 + 1.8, 810], [l27 + 0.4, 1170]];
  cards.forEach(([tf, y], i) => { if (t < tf - 0.8) return; const k = pop(t, tf - 0.8); ctx.save(); ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y); flipCard(ctx, t, tf, 540, y, 880, 320, c => pair(c, 0), c => pair(c, seg(t, tf + 0.3, tf + 1.0)), { seed: i, frontBg: NIGHT, backBg: NIGHT }); ctx.restore(); });
  if (t > l27 + 1.5) tag(ctx, t, l27 + 1.5, 'คอยดูว่าฉันจะไหวไหม', 'watching if I was okay', 540, 1300, { px: 40, star: C.lilac, align: 'center' });
  return { focus: [540, 810] };
}
function sAlone(ctx, t, s) {
  const l28 = lt(28), l29 = lt(29);
  bg(ctx, tint(C.lilac, 0.45)); sun(ctx, 540, 820, 1200, t, C.cream, 0.3); floor(ctx, C.lilac, 1420);
  ploy(ctx, t, { x: 540, y: 1520, s: 1.6, face: 'smile', look2: [0, 6], headTilt: 0.08, armB: { a1: 1.9, a2: 1.4 } });
  if (t > l28 + 0.6) { const k = pop(t, l28 + 0.6); ctx.save(); ctx.translate(840, 480); ctx.scale(k, k); text(ctx, '0', 0, 0, { font: '160px Slab', fill: C.lilacD, align: 'center', plate: C.white, off: [6, 6] }); ctx.restore(); }
  if (t > l29 + 0.2) tag(ctx, t, l29 + 0.2, 'สิบปี', 'ten years', 70, 230, { px: 56, star: C.lilac });
  return { focus: [540, 800] };
}
// ------------------------------------------------------------------ 9. echo: lines 30–31
function sEcho(ctx, t, s) {
  const l30 = lt(30), l31 = lt(31);
  bg(ctx, tint(SKY, 0.3)); sun(ctx, 540, 700, 1300, t, C.cream, 0.4);
  for (let i = 0; i < 6; i++) shape(ctx, rect(-40 + i * 40, 1100 + i * 60, 1200, 60), { fill: shade(C.oat, i * 0.04), line: 4, seed: 680 + i, grain: 0.3 });   // stairs
  const M = { x: 660, y: 1360, s: 1.05, dir: -1, legs: false, face: t > l31 + 1.6 ? 'laugh' : 'smile', look2: [-8, 0] };
  const P = { x: 330, y: 1360, s: 0.95, dir: 1, legs: false, face: t > l31 + 1.6 ? 'laugh' : 'wow', look2: t > l31 + 1.2 ? [8, 0] : [0, 6], armF: t > l31 + 1.2 ? FACE : undefined };
  ploy(ctx, t, P); me(ctx, t, M);
  if (t > l31 + 0.2) { const u = seg(t, l31 + 0.2, l31 + 1.1), a = eyeOf(M), b = [P.x + 34 * P.s, P.y - 452 * P.s]; beam(ctx, a, b, u, 5); dot(ctx, b[0], b[1], 10, seg(t, l31 + 1.1, l31 + 1.3)); }
  if (t > l31 + 1.6) popText(ctx, t, l31 + 1.6, 'ฮ่าๆ', 540, 640, { font: '600 54px Mitr', fill: C.ink, life: 2 });
  return { focus: [400, 900] };
}
// ------------------------------------------------------------------ 10. the psychology: lines 32–35
function sPsych(ctx, t, s) {
  const l32 = lt(32), l33 = lt(33), l34 = lt(34), l35 = lt(35);
  bg(ctx, C.cream);
  if (t < l33) {
    header(ctx, t, l32, 'มองไม่เห็น แต่รู้สึก', 'INVISIBLE, BUT FELT', 230);
    const p = { look: { head: 'oval', hair: 'short', shirt: C.slate, shirtD: C.slateD, pants: '#4C4339' }, x: 540, y: 1360, s: 1.2, face: 'worried', blink: blinkAt(t, 3) };
    heat(ctx, t, p, 0.4 + 0.3 * Math.sin(t * 2)); drawPerson(ctx, p, t);
    return { focus: [540, 900] };
  }
  if (t < l34) { conceptCard(ctx, t, l33 + 0.2, ['ปรากฏการณ์', 'สปอตไลต์'], ['THE SPOTLIGHT', 'EFFECT'], GOLD); return { focus: [540, 900] }; }
  bg(ctx, NIGHT); floor(ctx, NIGHT, 1360);
  header(ctx, t, l34, 'คนอื่นสังเกตน้อยกว่าที่คิด', 'OTHERS NOTICE LESS THAN WE THINK', 230, C.cream);
  const shrink = ss(seg(t, l35 + 0.3, l35 + 1.6));
  const xs = [180, 400, 640, 880];
  xs.forEach((x, i) => { const big = i === 1; cone(ctx, x, 380, 1360, 40, big ? lerp(700, 220, shrink) : 220, DOT, big ? 0.35 : 0.22 * (t > l35 ? 1 : 0.2)); });
  xs.forEach((x, i) => drawPerson(ctx, { look: { head: ['round', 'heart', 'square', 'bean'][i], hair: ['bob', 'side', 'short', 'spiky'][i], shirt: [C.teal, C.white, C.olive, C.plumL][i], shirtD: shade([C.teal, C.white, C.olive, C.plumL][i], 0.3), pants: '#4C4339', skirt: i === 1 ? C.schoolNavy : null }, x, y: 1360, s: 0.85, face: i === 1 ? (shrink > 0.5 ? 'smile' : 'worried') : 'worried', look2: [0, 10], blink: blinkAt(t, 3, i), seed: 40 + i }, t));
  return { focus: [400, 900] };
}
// ------------------------------------------------------------------ 11. three things: lines 36–39, final 40
function sTips(ctx, t, s) {
  return listCard(ctx, t, s, { th: 'พลาดครั้งหน้า ลองทำ 3 อย่าง', en: 'TRY THREE THINGS', bg: C.oat, rows: [
    [lt(37), 'ความร้อนคือความอายของเรา ไม่ใช่สายตาทุกคน', 'the heat is yours, not their eyes', (c, tt, k) => { shape(c, rrect(-20, -80, 40, 140, 20), { fill: C.white, line: 4, seed: 690, grain: 0.1 }); shape(c, rect(-8, 50 - 110 * (1 - k * 0.7), 16, 110 * (1 - k * 0.7)), { fill: mix(HEAT, C.teal, k), line: 0, off: [0, 0], grain: 0 }); shape(c, ellipse(0, 66, 26, 26, 20), { fill: mix(HEAT, C.teal, k), line: 4, seed: 691, grain: 0 }); shape(c, spline([[60, 30], [36, 4], [46, -14], [60, -4], [74, -14], [84, 4]], true, 6), { fill: C.tomato, line: 3, seed: 692, grain: 0.1 }); }],
    [lt(38), 'อย่าซ้ำเติมความพลาดของใคร', "don't pile on a mistake", (c, tt, k) => { if (k < 0.45) balloon(c, -20, -20, 120, 80, 'jag', { col: C.white, lines: [{ s: 'ฮ่า', dy: 12, font: '600 30px Mitr', fill: C.ink }] }); else { drawHand(c, -40, 10, 0, 'open', 1, 1.2, C.skin); drawHand(c, 60, 10, Math.PI, 'open', -1, 1.2, C.skinT); } }],
    [lt(39), 'มองหาคนที่อยู่ข้างเรา แล้วมองเขากลับ', 'find who stays, and look back', (c, tt, k) => { shape(c, ellipse(-70, 0, 30, 32, 18), { fill: C.skin, line: 3, seed: 693, grain: 0 }); shape(c, ellipse(70, 0, 30, 32, 18), { fill: C.skin, line: 3, seed: 694, grain: 0 }); beam(c, [-46, -6], [46, -6], seg(k, 0.1, 0.5), 3); beam(c, [46, 6], [-46, 6], seg(k, 0.5, 0.9), 3); dot(c, 70, 10, 7, seg(k, 0.5, 0.6)); dot(c, -70, 10, 7, seg(k, 0.9, 1)); }],
  ] });
}
function sFinal(ctx, t, s) {
  const l40 = lt(40);
  hall(ctx, t);
  cone(ctx, 640, -100, 900, 120, 560, DOT, 0.3);
  const M = { x: 640, y: 900, s: 0.95, dir: -1, face: 'smile', look2: [-8, 10], armF: { a1: 1.1, a2: 0.4 }, armB: { a1: 1.7, a2: 0.2 }, hold: { hand: 'F', draw: (c, x, y) => { shape(c, spline([[x - 60, y - 20], [x + 40, y - 60], [x + 80, y - 10], [x - 20, y + 40]], true, 6), { fill: C.teak, line: 4, seed: 700, grain: 0.3 }); ink(c, [[x + 40, y - 40], [x + 220, y - 160]], 10, { seed: 701, color: C.kraftD, taper: false }); } } };
  me(ctx, t, M);
  const P = { x: 280, y: 1330, s: 0.95, dir: 1, legs: false, face: 'smile', look2: [8, -10] };
  audience(ctx, t);
  ploy(ctx, t, P);
  const a = eyeOf(M), b = [P.x + 30, P.y - 450 * P.s], c2 = [M.x - 20 * M.s, M.y - 300 * M.s];
  beam(ctx, a, b, seg(t, l40 + 0.8, l40 + 1.8), 4); dot(ctx, b[0], b[1], 10, seg(t, l40 + 1.8, l40 + 2.0));
  beam(ctx, [P.x - 20, P.y - 478 * P.s], c2, seg(t, l40 + 0.3, l40 + 1.3), 4); dot(ctx, c2[0], c2[1], 10, seg(t, l40 + 1.3, l40 + 1.5));
  S.endFocus = b;
  return { focus: b };
}

// ------------------------------------------------------------------ timeline + sound events
const SHOTS = [['hook', 0, 'none'], ['burn', 1, 'cut'], ['one', 3, 'cut'], ['rules', 4, 'iris'], ['ploy', 8, 'wipe'], ['stage', 11, 'cut'], ['crack', 12, 'iris'],
  ['hide', 16, 'wipe'], ['count', 20, 'iris'], ['canteen', 23, 'wipe'], ['flip', 26, 'iris'], ['alone', 28, 'cut'], ['echo', 30, 'iris'], ['psych', 32, 'wipe'], ['tips', 36, 'wipeUp'], ['final', 40, 'iris']];
const FN = { hook: sHook, burn: sBurn, one: sOne, rules: sRules, ploy: sPloy, stage: sStage, crack: sCrack, hide: sHide, count: sCount, canteen: sCanteen, flip: sFlip, alone: sAlone, echo: sEcho, psych: sPsych, tips: sTips, final: sFinal };
function cues(ev) {
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2 + (i % 3); j++) ev(lt(0) + 0.6 + i * 0.4 + j * 0.3, 'twinkle', { gain: 0.4 });
  ev(lt(2), 'whoosh_soft'); ev(lt(2) + 0.2, 'sizzle'); ev(lt(2) + 0.4, 'pop'); ev(lt(3) + 0.6, 'ping');
  [5, 6, 7].forEach(i => { ev(lt(i) - 0.1, 'stamp'); ev(lt(i) + 0.1, 'thump_card', { gain: 0.6 }); });
  ev(lt(8) + 0.3, 'pop', { gain: 0.5 }); ev(lt(10) + 0.2, 'pop', { gain: 0.5 }); for (let i = 0; i < 6; i++) ev(lt(11) + 0.2 + i * 0.15, 'twinkle', { gain: 0.4 });
  ev(lt(12) + 2.2, 'crack'); ev(lt(12) + 2.3, 'feedback'); ev(lt(13) + 0.2, 'pop'); ev(lt(14) - 0.1, 'sizzle'); for (let r = 0; r < 4; r++) ev(lt(15) + 0.3 + r * 0.4, 'blink_pop', { gain: 0.6 });
  for (let k = 0; k < 8; k++) ev(lt(16) + k * 0.6, 'step', { gain: 0.35 });
  ev(lt(17) + 0.2, 'pop', { gain: 0.5 }); ev(lt(18) + 0.3, 'pop', { gain: 0.5 });
  for (let k = 0; k < 6; k++) ev(lt(20) + 0.4 + k * 0.4, 'step', { gain: 0.3 });
  ev(lt(21) + 0.6, 'twinkle'); ev(lt(21) + 0.9, 'pop', { gain: 0.5 }); ev(lt(22) + 0.6, 'rustle', { gain: 0.5 });
  ev(lt(24), 'pop', { gain: 0.4 }); ev(lt(25) + 2.2, 'ping', { gain: 0.6 });
  [lt(26) + 0.6, lt(26) + 1.8, lt(27) + 0.4].forEach(tf => { ev(tf - 0.8, 'pop', { gain: 0.4 }); ev(tf, 'flip'); ev(tf + 1.0, 'twinkle', { gain: 0.5 }); });
  ev(lt(28) + 0.6, 'pop', { gain: 0.5 });
  ev(lt(31) + 0.2, 'whoosh_soft', { gain: 0.5 }); ev(lt(31) + 1.1, 'twinkle', { gain: 1.0 }); ev(lt(31) + 1.3, 'shimmer', { gain: 0.6 });
  ev(lt(33) + 0.2, 'stamp'); ev(lt(35) + 0.3, 'whistle_down', { gain: 0.4 });
  [37, 38, 39].forEach(i => { ev(lt(i) - 0.1, 'stamp'); ev(lt(i) + 0.1, 'thump_card', { gain: 0.6 }); });
  ev(lt(40) + 1.3, 'twinkle'); ev(lt(40) + 1.8, 'twinkle');
}
const F = makeFilm({ shots: SHOTS, FN, accent: GOLD, events: cues, endFocus: [600, 900] });
export const setup = F.setup, DUR = F.DUR, renderFilm = F.renderFilm, texts = F.texts, events = F.events;
