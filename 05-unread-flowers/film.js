// ดอกไม้ที่ไม่เคยบาน / The Flower That Never Bloomed — Mid-century Cartoon, 1080x1920.
// Every shot is drawn from line times (lt(i)), so the film re-times itself to the recorded narration.
import { shape, ink, plane, ellipse, rect, rrect, spline, star, sparkle, text, fit, hash, clamp, lerp, seg, ss, eo, back, TAU } from './engine/toon.js';
import { C, drawPerson, drawHand, phone, balloon, clock } from './engine/figure.js';
import { W, H, S, makeFilm, lt, le, pop, T2, blinkAt, walkPh, cam, bg, floor, wall, sun, clip, callout, tag, header, listCard, conceptCard,
  flipCard, caption2, dayCard, tint, shade, mix } from './engine/series.js';

// ------------------------------------------------------------------ cast
const ME = { head: 'oval', hair: 'bob', shirt: C.white, shirtD: '#DCD3C2', cardigan: C.mustard, cardiganD: C.mustardD, lanyard: C.tealD, skirt: C.tealD, skirtD: '#21595A', shoes: C.ink };
const DAD = { head: 'square', hair: 'grey', skin: C.skinT, skinD: C.skinTD, shirt: C.indigo, shirtD: C.indigoD, pants: '#5A4A40', glasses: 'thick', wrinkles: true, browCol: '#8E877B' };
const TON = { head: 'round', hair: 'buzz', skin: C.skinO, shirt: C.tomato, shirtD: C.tomatoD, number: 7, shorts: C.schoolNavy, headScale: 1.08 };
const TERRA = '#C46A45', TERRAD = '#9A4E31', BUD = '#7E9A6A';
const me = (ctx, t, o) => drawPerson(ctx, { look: ME, s: 1.2, blink: blinkAt(t, 3.2), ...o }, t);
const dad = (ctx, t, o) => drawPerson(ctx, { look: { ...DAD, ...(o.lk || {}) }, s: 1.2, blink: blinkAt(t, 2.7, 1), seed: 2, ...o }, t);
const ton = (ctx, t, o) => drawPerson(ctx, { look: TON, s: 0.95, blink: blinkAt(t, 2.9, 2), seed: 3, ...o }, t);
const PH_EAR = { a1: -0.5, a2: -2.7 }, PH_CHEST = { a1: 1.7, a2: -0.3 }, WAVE = { a1: -0.9, a2: -1.6 }, REACH = { a1: 0.15, a2: -0.05 }, MOUTH = { a1: 2.3, a2: -1.3 };
const holdPhone = (o = {}) => ({ hand: 'F', draw: (c, x, y) => phone(c, x + 6, y - 20, 0.7, { lit: true, rot: 0.1, ...o }) });

// ------------------------------------------------------------------ the motif: a flower that blooms when a message is read
function bud(ctx, x, y, s = 1, shake = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(shake); ctx.scale(s, s);
  shape(ctx, spline([[0, 8], [17, -8], [11, -36], [0, -50], [-11, -36], [-17, -8]], true, 5), { fill: BUD, line: 3.6, seed: 300, grain: 0.3, shade: [{ pts: [[4, 10], [24, 10], [20, -50], [4, -50]], color: '#5F7A50', alpha: 0.6 }] });
  ink(ctx, [[0, -2], [0, -40]], 2.4, { seed: 301, color: '#5F7A50' });
  ctx.restore();
}
function flower(ctx, x, y, r, k, o = {}) {
  if (k <= 0.02) { bud(ctx, x, y + r * 0.2, r / 46, o.shake || 0); return; }
  const kk = back(clamp(k), 1.8), droop = o.wilt || 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot || 0) + droop * 0.9); ctx.scale(kk, kk * (1 - droop * 0.35));
  const col = droop > 0.3 ? mix(C.tang, '#B59A82', droop) : (o.col || C.tang);
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + i * TAU / 5 + (o.spin || 0);
    shape(ctx, ellipse(Math.cos(a) * r * 0.58, Math.sin(a) * r * 0.58 + droop * r * 0.4, r * 0.54, r * 0.36, 22, 0, TAU, a), { fill: col, line: 3.6, seed: 310 + i, grain: 0.25, shade: [{ pts: rect(0, 0, r, r), color: shade(col, 0.2), alpha: 0.35 }] });
  }
  shape(ctx, ellipse(0, droop * r * 0.3, r * 0.3, r * 0.3, 20), { fill: C.mustard, line: 3.4, seed: 316, grain: 0.3 });
  for (let i = 0; i < 5; i++) shape(ctx, ellipse(Math.cos(i * 1.3) * r * 0.12, droop * r * 0.3 + Math.sin(i * 1.3) * r * 0.12, 3, 3, 8), { fill: C.mustardD, line: 0, off: [0, 0], grain: 0 });
  ctx.restore();
}
// pot: y = the pot's foot. o.bloom 0..1, o.label, o.wilt, o.shake, o.big (flower radius)
function pot(ctx, x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const st = o.stem ?? 120, wl = o.wilt || 0, tipX = Math.sin(wl) * 44 + (o.shake || 0) * 30, tipY = -120 - st + wl * 40;
  ink(ctx, spline([[0, -110], [3, -110 - st * 0.5], [tipX, tipY]], false, 6), 7, { seed: 320, color: C.leafD, taper: false });
  shape(ctx, ellipse(-24, -116 - st * 0.35, 26, 10, 16, 0, TAU, -0.5), { fill: C.leaf, line: 3, seed: 321, grain: 0.2 });
  shape(ctx, ellipse(24, -110 - st * 0.6, 24, 9, 16, 0, TAU, 0.5), { fill: C.leaf, line: 3, seed: 322, grain: 0.2 });
  shape(ctx, [[-62, -112], [62, -112], [48, 0], [-48, 0]], { fill: TERRA, line: 4, seed: 323, grain: 0.35, shade: [{ pts: [[20, -120], [70, -120], [56, 6], [16, 6]], color: TERRAD, alpha: 0.6 }] });
  shape(ctx, rrect(-72, -132, 144, 28, 7), { fill: TERRA, line: 4, seed: 324, grain: 0.3 });
  if (o.label) { shape(ctx, rrect(-36, -86, 72, 44, 6), { fill: C.paper, line: 3, seed: 325, grain: 0.15 }); text(ctx, o.label, 0, -53, { font: '600 28px Mitr', fill: C.ink, align: 'center' }); }
  flower(ctx, tipX, tipY, o.big || 46, o.bloom ?? 1, { wilt: wl, shake: o.shake || 0 });
  ctx.restore();
}
function popBurst(ctx, t, t0, x, y, r = 60, col = C.cream) {
  const k = seg(t, t0, t0 + 0.6); if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8; sparkle(ctx, x + Math.cos(a) * r * (0.6 + k), y + Math.sin(a) * r * (0.6 + k), 12 * (1 - k), { fill: col, rot: a }); }
}
function msgBubble(ctx, x, y, str, k, o = {}) { // a chat bubble (Thai), popping in by k
  if (k <= 0.01) return;
  const f = fit(ctx, str, '500 {px}px Mitr', o.px || 34, o.maxW || 460, 1, 22);
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = f.font; const ww = ctx.measureText(f.lines[0]).width + 56, hh = f.px * 1.7;
  shape(ctx, rrect(-ww / 2, -hh / 2, ww, hh, hh / 2), { fill: o.fill || C.tealL, line: 3.6, seed: 340 + (o.seed || 0), grain: 0.15, off: [4, 4] });
  text(ctx, f.lines[0], 0, f.px * 0.36, { font: f.font, fill: C.ink, align: 'center' });
  ctx.restore();
}
function desk(ctx, y, col = C.teal) { // a long desk band (top at y)
  shape(ctx, rect(-600, y, 2300, 40), { fill: C.cream, line: 4.4, seed: 350, grain: 0.2 });
  plane(ctx, rect(-600, y + 40, 2300, 1400), shade(col, 0.35), { grain: 0.3 });
  ink(ctx, [[-600, y + 40], [1700, y + 40]], 4, { seed: 351 });
}
function sitLegs(ctx, x, seat, s, dir, col, shoe = C.ink) { // knees forward + shins down, for people sitting
  ctx.save(); ctx.translate(x, seat); ctx.scale(s * dir, s);
  shape(ctx, rrect(-40, -26, 130, 52, 22), { fill: col, line: 3.8, seed: 360, grain: 0.3 });
  shape(ctx, rrect(60, -10, 44, 170, 18), { fill: col, line: 3.8, seed: 361, grain: 0.3 });
  shape(ctx, ellipse(92, 164, 30, 13, 16), { fill: shoe, line: 0, off: [0, 0], grain: 0 });
  ctx.restore();
}
// ------------------------------------------------------------------ places
function office(ctx, t) {
  wall(ctx, C.teal, 0.42);
  shape(ctx, rrect(120, 200, 360, 420, 10), { fill: C.blueL, line: 5, seed: 370, grain: 0.2 });           // window: city blocks
  clip(ctx, 124, 204, 352, 412, () => { for (let i = 0; i < 5; i++) shape(ctx, rect(130 + i * 70, 380 - hash(i, 3) * 140, 58, 400), { fill: i % 2 ? C.blue : C.blueD, line: 3, seed: 371 + i, grain: 0.2 }); });
  ink(ctx, [[300, 200], [300, 620]], 4, { seed: 377 });
  shape(ctx, rrect(640, 260, 300, 200, 8), { fill: C.cream, line: 4, seed: 378, grain: 0.2 });               // a wall calendar
  shape(ctx, rect(640, 260, 300, 50), { fill: C.tomato, line: 4, seed: 379, grain: 0.2 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) shape(ctx, rect(660 + c * 46, 330 + r * 40, 30, 24), { fill: tint(C.teal, 0.5), line: 0, off: [0, 0], grain: 0 });
}
function village(ctx, t, o = {}) { // ochre rice fields, a teak stilt house on the left
  bg(ctx, o.sky || tint(C.ochre, 0.55));
  sun(ctx, 820, 620, 900, t, C.cream, 0.35);
  shape(ctx, ellipse(820, 620, 80, 80, 40), { fill: C.cream, line: 0, off: [0, 0], grain: 0.2, alpha: 0.9 });
  plane(ctx, rect(-600, 880, 2400, 600), C.ochre, { grain: 0.35 });
  for (let i = 0; i < 9; i++) ink(ctx, [[-200 + i * 160, 900 + i * 6], [-260 + i * 170, 1400]], 3, { seed: 380 + i, color: C.ochreD, alpha: 0.5 });
  // the house
  const hx = o.hx ?? 40;
  shape(ctx, rect(hx, 640, 400, 300), { fill: C.teak, line: 5, seed: 390, grain: 0.35, shade: [{ pts: rect(hx + 300, 630, 110, 320), color: shade(C.teak, 0.3), alpha: 0.6 }] });
  shape(ctx, [[hx - 50, 650], [hx + 200, 470], [hx + 450, 650]], { fill: shade(C.teak, 0.25), line: 5, seed: 391, grain: 0.3 });
  shape(ctx, rect(hx + 250, 700, 110, 240), { fill: shade(C.teak, 0.55), line: 4, seed: 392, grain: 0.2 });      // doorway
  for (let i = 0; i < 4; i++) shape(ctx, rect(hx + 10 + i * 120, 940, 26, 300), { fill: shade(C.teak, 0.15), line: 4, seed: 393 + i, grain: 0.2 });
  plane(ctx, rect(-600, 1240, 2400, 800), shade(C.ochre, 0.2), { grain: 0.3 });
  ink(ctx, [[-600, 1240], [1700, 1240]], 4, { seed: 399 });
}
function porch(ctx, t, o = {}) { // the bench (แคร่) under a bare bulb
  wall(ctx, C.teak, o.wall ?? 0.55);
  for (let i = 0; i < 9; i++) ink(ctx, [[i * 130, -400], [i * 130 + 6, 2400]], 3, { seed: 400 + i, color: shade(C.teak, 0.1), alpha: 0.35 });
  if (o.night) { ctx.save(); ctx.globalAlpha = 0.5; sun(ctx, o.bx ?? 540, o.bulbY ?? 290, 1200, t, C.mustardL, 0.6); ctx.restore(); }
  const bY = o.bulbY ?? 290;
  ink(ctx, [[o.bx ?? 540, bY - 500], [o.bx ?? 540, bY - 30]], 3, { seed: 409 });
  shape(ctx, ellipse(o.bx ?? 540, bY, 26, 34, 20), { fill: C.mustardL, line: 3.6, seed: 410, grain: 0.1 });
  if (o.clockAt) clock(ctx, o.clockAt[0], o.clockAt[1], 56, 8, 0, { rim: C.teak });
  floor(ctx, shade(C.teak, 0.1), o.floor ?? 1420);
  const by = o.seat ?? 1240;
  shape(ctx, rect(o.b0 ?? 140, by, (o.b1 ?? 940) - (o.b0 ?? 140), 34), { fill: C.kraft, line: 4, seed: 411, grain: 0.3 });
  for (let i = 0; i < 9; i++) ink(ctx, [[(o.b0 ?? 140) + i * 100, by + 4], [(o.b0 ?? 140) + i * 100, by + 30]], 2.4, { seed: 412 + i, color: C.kraftD });
  [[o.b0 ?? 140], [(o.b1 ?? 940) - 30]].forEach(([x], i) => shape(ctx, rect(x + 10, by + 34, 24, (o.floor ?? 1420) - by - 34), { fill: C.kraftD, line: 3.6, seed: 422 + i, grain: 0.2 }));
}

// ------------------------------------------------------------------ 1. hook: lines 0–2
const ROW = [170, 310, 450, 590, 730], DADX = 930, DESK = 1180;
function sHook(ctx, t, s) {
  const l0 = lt(0), l1 = lt(1), l2 = lt(2);
  const pull = ss(seg(t, l1 - 0.3, l1 + 1.6)), toDad = ss(seg(t, l2 - 0.2, l2 + 1.5));
  const cx = lerp(lerp(330, 540, pull), DADX - 60, toDad), cy = lerp(lerp(1000, 960, pull), 980, toDad), z = lerp(lerp(1.7, 1.0, pull), 1.6, toDad);
  ctx.save(); cam(ctx, cx, cy, z);
  office(ctx, t); desk(ctx, DESK);
  phone(ctx, 80, DESK - 70, 0.9, { lit: t > l0 + 0.4, lines: t > l0 + 0.4 ? 3 : 0, rot: -0.12 + (t > l0 + 0.4 && t < l0 + 0.9 ? Math.sin(t * 60) * 0.05 : 0) });
  ROW.forEach((x, i) => {
    const tb = i === 1 ? l0 + 1.5 : i === 2 ? l0 + 3.2 : l1 + 0.2 + i * 0.25;
    pot(ctx, x + 40, DESK + 10, 0.72, { bloom: seg(t, tb, tb + 0.3), stem: 90 + hash(i) * 50 });
    popBurst(ctx, t, tb, x + 40, DESK - 160);
  });
  if (t > l0 + 0.9 && t < l0 + 2.2) msgBubble(ctx, lerp(120, 300, seg(t, l0 + 0.9, l0 + 1.5)), lerp(DESK - 180, DESK - 330, seg(t, l0 + 0.9, l0 + 1.5)), 'อ่านแล้ว ✓', 1 - seg(t, l0 + 1.6, l0 + 2.2), { px: 28, fill: C.white });
  pot(ctx, DADX, DESK + 10, 0.8, { bloom: 0, label: 'พ่อ', stem: 130, shake: t > l2 + 2 ? Math.sin(t * 1.3) * 0.03 : 0 });
  if (t > l2 + 1.4) { // her hand hovers by Dad's pot, then pulls back
    const k = ss(seg(t, l2 + 1.4, l2 + 2.2)) * (1 - ss(seg(t, l2 + 3.0, l2 + 3.8)));
    ink(ctx, spline([[1200, 1500], [1100, 1260], [lerp(1150, 1010, k), lerp(1260, 1060, k)]], false, 5), 34, { seed: 430, taper: false, color: C.mustard });
    drawHand(ctx, lerp(1150, 1010, k), lerp(1260, 1060, k), -2.6, 'open', 1, 1.2, C.skin);
  }
  ctx.restore();
  if (t > l2 + 0.6) tag(ctx, t, l2 + 0.6, 'หนึ่งปี ไม่เคยบาน', 'not once in a year', 80, 260, { px: 44, star: C.tang });
  return { focus: [540, 760] };
}
// ------------------------------------------------------------------ 2. rules: lines 3–6
function eyeIcon(ctx, x, y, r, open = 1) {
  shape(ctx, spline([[x - r, y], [x, y - r * 0.62 * open], [x + r, y], [x, y + r * 0.62 * open]], true, 6), { fill: C.white, line: 4, seed: 440, grain: 0.1 });
  if (open > 0.3) shape(ctx, ellipse(x, y, r * 0.32, r * 0.32, 16), { fill: C.ink, line: 0, off: [0, 0], grain: 0 });
}
function sRules(ctx, t, s) {
  return listCard(ctx, t, s, { th: 'กฎ 3 ข้อ', en: 'THREE RULES', bg: C.oat, rows: [
    [lt(4), 'อ่านด้วยตาตัวเอง ดอกไม้จึงบาน', 'read with your own eyes: it blooms', (c, tt, k) => { phone(c, -40, 10, 0.75, { lit: true, lines: 2 }); eyeIcon(c, -40, -80, 36); flower(c, 50, 0, 34, seg(k, 0.4, 0.6)); }],
    [lt(5), 'คนอื่นอ่านแทน ไม่บาน', 'someone reads it for you: nothing', (c, tt, k) => { phone(c, -40, 10, 0.75, { lit: true, lines: 2 }); balloon(c, -40, -80, 110, 60, 'soft', { col: C.tealL, lines: [{ s: 'อ่านให้', dy: 10, font: '500 24px Mitr', fill: C.ink }] }); bud(c, 50, 30, 0.8); if (k > 0.4) { ink(c, [[24, -20], [76, 40]], 7, { seed: 445, color: C.greyD }); ink(c, [[76, -20], [24, 40]], 7, { seed: 446, color: C.greyD }); } }],
    [lt(6), 'ทุกดอกเหี่ยวก่อนเช้า', 'every flower wilts by morning', (c, tt, k) => { shape(c, ellipse(-50, -40, 34, 34, 24), { fill: C.cream, line: 3.6, seed: 447, grain: 0.2 }); shape(c, ellipse(-36, -50, 30, 30, 24), { fill: C.paper, line: 0, off: [0, 0], grain: 0 }); flower(c, 40, 0, 34, 1, { wilt: seg(k, 0.3, 0.9) }); }],
  ] });
}
// ------------------------------------------------------------------ 3. the bus: lines 7–9
function bus(ctx, x, y, t, o = {}) { // y = road line; x = the bus's left edge
  ctx.save(); ctx.translate(x, y + (o.moving ? Math.sin(t * 40) * 2 : 0));
  shape(ctx, rrect(0, -400, 620, 340, 30), { fill: C.blue, line: 5, seed: 450, grain: 0.3, shade: [{ pts: rect(0, -170, 640, 120), color: C.blueD, alpha: 0.7 }] });
  shape(ctx, rect(0, -150, 620, 26), { fill: C.cream, line: 3.4, seed: 451, grain: 0.2 });
  for (let i = 0; i < 4; i++) shape(ctx, rrect(140 + i * 116, -350, 96, 110, 10), { fill: tint(C.blueL, 0.4), line: 4, seed: 452 + i, grain: 0.1 });
  shape(ctx, rrect(24, -360, 92, 280, 10), { fill: tint(C.blueL, 0.2), line: 4, seed: 457, grain: 0.1 });     // door
  if (o.inWindow) clip(ctx, 144, -346, 88, 102, () => o.inWindow(ctx, 188, -246));
  [120, 500].forEach((wx, i) => { shape(ctx, ellipse(wx, -54, 56, 56, 28), { fill: C.ink, line: 0, off: [0, 0], grain: 0 }); shape(ctx, ellipse(wx, -54, 22, 22, 16), { fill: C.grey, line: 0, off: [0, 0], grain: 0 }); });
  ctx.restore();
}
function suitcase(ctx, x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shape(ctx, rrect(-60, -110, 120, 110, 12), { fill: C.tomato, line: 4, seed: 460, grain: 0.3 });
  ink(ctx, spline([[-24, -110], [-20, -134], [20, -134], [24, -110]], false, 4), 6, { seed: 461, taper: false });
  ctx.restore();
}
function sBus(ctx, t, s) {
  const l7 = lt(7), l8 = lt(8), l9 = lt(9);
  const turn = t > l9 + 0.3, walkK = ss(seg(t, l9 + 0.5, l9 + 2.8)), go = ss(seg(t, l9 + 1.4, l9 + 5.0));
  ctx.save(); cam(ctx, 540, 960, 1.0);
  village(ctx, t);
  const ROAD = 1380;
  bus(ctx, 540 + go * 900, ROAD, t, { moving: go > 0, inWindow: t > l9 + 0.2 ? (c, x, y) => { bg(c, tint(C.blueL, 0.4)); me(c, t, { x, y: y + 330, s: 0.62, legs: false, face: 'sad', armF: t > l9 + 1.6 ? WAVE : undefined, look2: [-6, 0] }); } : null });
  // Dad: hands at his sides; then turns and feels for the doorframe
  const dx = lerp(300, 330, walkK), dy = lerp(ROAD, 1250, walkK);
  dad(ctx, t, { x: dx, y: dy, s: lerp(1.15, 1.0, walkK), dir: turn ? -1 : 1, face: t > l8 && t < l8 + 2.6 ? 'talk' : 'flat', lk: { hat: 'straw' }, look2: [6, 0], walk: turn && walkK < 1 ? walkPh(t) : null, armF: turn && walkK > 0.7 ? REACH : undefined });
  if (t < l9 + 0.3) { // her at the bus door, suitcase in hand
    me(ctx, t, { x: lerp(760, 610, ss(seg(t, l7, l7 + 1.5))), y: ROAD, s: 1.15, dir: -1, face: t > l8 + 1 ? 'sad' : 'neutral', look2: [-6, 0], walk: t < l7 + 1.5 ? walkPh(t) : null, hold: { hand: 'B', draw: (c, x, y) => suitcase(c, x, y + 100, 0.9) } });
  }
  ctx.restore();
  if (t > l8 + 0.2 && t < l9 + 0.2) { const k = pop(t, l8 + 0.2); balloon(ctx, 300, 470, 400 * k, 210 * k, 'jag', { col: C.indigo, tx: 300, ty: 640, lines: k > 0.9 ? [{ s: 'ไปเลย!', dy: -6, font: '600 54px Mitr' }, { s: 'ไม่ต้องกลับมาบ่อย', dy: 46, font: '500 30px Mitr' }] : [] }); }
  if (t > l7 + 0.2 && t < l8) tag(ctx, t, l7 + 0.2, 'ปีที่แล้ว', 'last year', 80, 220, { px: 46, star: C.tang });
  if (t > l9 + 2.2) tag(ctx, t, l9 + 2.2, 'พ่อไม่โบกมือ', "he didn't wave", 560, 220, { px: 44, star: C.indigo });
  return { focus: [380, 900] };
}
// ------------------------------------------------------------------ 4. every morning a message: lines 10–12
function sTexts(ctx, t, s) {
  const l10 = lt(10), l11 = lt(11), l12 = lt(12);
  const z = lerp(1.0, 1.25, ss(seg(t, l12 - 0.2, l12 + 1.5)));
  ctx.save(); cam(ctx, lerp(540, 680, ss(seg(t, l12 - 0.2, l12 + 1.5))), 960, z);
  office(ctx, t);
  me(ctx, t, { x: 330, y: 1500, s: 1.25, legs: false, face: t > l12 + 0.4 ? 'sad' : t > l11 ? 'smile' : 'neutral', look2: t > l12 ? [8, 2] : [4, 6], armF: PH_CHEST, hold: holdPhone({ lines: 2 }) });
  desk(ctx, DESK + 40);
  [[110, 1], [250, 1]].forEach(([x], i) => pot(ctx, x, DESK + 50, 0.6, { bloom: 1, stem: 80 + i * 20 }));
  pot(ctx, 860, DESK + 50, 0.85, { bloom: 0, label: 'พ่อ', stem: 130 });
  const msgs = [[l10 + 0.6, 'อรุณสวัสดิ์ค่ะพ่อ'], [l11 + 0.1, 'กินข้าวหรือยัง'], [l11 + 1.4, 'วันนี้ฝนตกไหม'], [l11 + 2.6, 'หนูได้ขึ้นเงินเดือนแล้วนะ']];
  msgs.forEach(([tb, m], i) => { const u = seg(t, tb, tb + 3.2); if (u <= 0 || u >= 1) return; msgBubble(ctx, lerp(480, 760, eo(u)), lerp(1000, 300, eo(u)) , m, Math.min(pop(t, tb), 1 - seg(u, 0.75, 1)), { seed: i }); });
  ctx.restore();
  if (t > l10 + 0.1 && t < l12) tag(ctx, t, l10 + 0.1, 'ทุกเช้า', 'every morning', 80, 220, { px: 46, star: C.tang });
  if (t > l12 + 0.4) tag(ctx, t, l12 + 0.4, 'เงียบ', 'silent', 600, 260, { px: 52, star: C.greyD });
  return { focus: [860, 1000] };
}
// ------------------------------------------------------------------ 5. 8 p.m.: lines 13–16
const SPLIT = 760;
function sCalls(ctx, t, s) {
  const l13 = lt(13), l14 = lt(14), l15 = lt(15), l16 = lt(16);
  // top: her tiny apartment at night
  clip(ctx, 0, 0, W, SPLIT, () => {
    bg(ctx, C.navy);
    shape(ctx, rrect(640, 120, 300, 260, 8), { fill: C.navyD, line: 4, seed: 470, grain: 0.2 });
    for (let i = 0; i < 6; i++) star(ctx, 680 + hash(i, 1) * 220, 160 + hash(i, 2) * 180, 6, { n: 4, inner: 0.4, fill: C.cream, off: [0, 0] });
    me(ctx, t, { x: 340, y: SPLIT + 260, s: 1.05, legs: false, face: t > l15 ? 'worried' : t > l14 ? 'wow' : 'smile', look2: [6, 0], armF: PH_EAR, handF: 'fist', hold: { hand: 'F', draw: (c, x, y) => phone(c, x - 8, y + 6, 0.55, { lit: true, rot: 0.6 }) } });
  });
  // bottom: the porch, Dad + Ton
  clip(ctx, 0, SPLIT, W, H - SPLIT, () => {
    porch(ctx, t, { night: true, bx: 700, bulbY: SPLIT + 110, clockAt: [900, SPLIT + 170], seat: 1290, floor: 1440, b0: 80, b1: 760 });
    sitLegs(ctx, 300, 1290, 0.9, 1, DAD.pants);
    dad(ctx, t, { x: 260, y: 1290 + 236 * 0.95, s: 0.95, legs: false, face: t > l16 && t < l16 + 2 ? 'talk' : t > l14 ? 'smile' : 'neutral', blink: 1, armF: PH_EAR, handF: 'fist', hold: { hand: 'F', draw: (c, x, y) => phone(c, x - 8, y + 6, 0.55, { lit: true, rot: 0.6 }) } });
    sitLegs(ctx, 560, 1290, 0.7, 1, TON.shorts, C.white);
    ton(ctx, t, { x: 530, y: 1290 + 236 * 0.75, s: 0.75, legs: false, face: t > l15 && t < l16 ? 'laugh' : 'talk', look2: [4, 8], armF: PH_CHEST, hold: holdPhone({ lines: 3 }) });
  });
  ink(ctx, [[-10, SPLIT], [W + 10, SPLIT]], 7, { seed: 471 });
  if (t > l13 + 0.2) tag(ctx, t, l13 + 0.2, 'สองทุ่มตรง', '8 p.m. sharp', 60, 80, { px: 44, star: C.mustard });
  if (t > l14 + 0.3 && t < l15) msgBubble(ctx, 560, SPLIT + 120, 'วันนี้ฝนตกไหม…', pop(t, l14 + 0.3), { fill: C.white, px: 30 });
  if (t > l15 + 0.3) text(ctx, 'ฮ่าๆ', 700, SPLIT + 250 - (t - l15) * 8, { font: '600 48px Mitr', fill: C.cream, align: 'center', alpha: 1 - seg(t, l16, l16 + 0.6) });
  if (t > l16 + 0.2) { const k = pop(t, l16 + 0.2); ctx.save(); ctx.translate(560, SPLIT + 190); ctx.scale(k, k); for (let i = 0; i < 3; i++) ink(ctx, spline([[-30 - i * 22, -i * 18], [0, -24 - i * 24], [30 + i * 22, -i * 18]], false, 6), 7, { seed: 472 + i, color: C.cream, taper: false }); shape(ctx, ellipse(0, 10, 9, 9, 12), { fill: C.cream, line: 0, off: [0, 0], grain: 0 }); ctx.restore(); }
  return { focus: [W / 2, SPLIT] };
}
// ------------------------------------------------------------------ 6. the story she told herself: lines 17–21
function sDoubt(ctx, t, s) {
  const l17 = lt(17), l18 = lt(18), l19 = lt(19), l20 = lt(20), l21 = lt(21);
  bg(ctx, C.navyD);
  sun(ctx, 300, 560, 900, t, C.mustardL, 0.25);
  shape(ctx, [[220, 460], [380, 460], [440, 620], [160, 620]], { fill: C.mustard, line: 4, seed: 480, grain: 0.3 });        // the lamp
  ink(ctx, [[300, 620], [300, 1100]], 8, { seed: 481, taper: false });
  me(ctx, t, { x: 220, y: 1380, s: 1.15, legs: false, face: t > l20 ? 'flat' : t > l18 ? 'annoyed' : 'worried', look2: [8, -4] });
  desk(ctx, 1100, C.navy);
  pot(ctx, 640, 1110, 0.9, { bloom: 0, label: t > l18 ? '' : 'พ่อ', stem: 130 });   // turned to the wall after the anger
  if (t < l20) { // the thought cloud with the story she wrote for him
    const k = pop(t, l17 + 0.2, 0.4);
    balloon(ctx, 640, 470, 620 * k, 520 * k, 'cloud', { col: C.cream, tx: 330, ty: 820 });
    if (k > 0.9) clip(ctx, 360, 240, 560, 460, () => {
      if (t < l19) dad(ctx, t, { x: 640, y: 690, s: 0.6, dir: t > l18 ? 1 : -1, face: t > l18 ? 'angry' : 'flat', legs: false, armF: t > l18 ? { a1: 2.6, a2: -0.2 } : undefined, lk: { hat: 'straw' } });
      else { dad(ctx, t, { x: 540, y: 690, s: 0.55, face: 'smirk', legs: false }); ton(ctx, t, { x: 730, y: 690, s: 0.5, legs: false, face: 'talk', armF: PH_CHEST, hold: holdPhone() }); text(ctx, 'สรุปๆ', 760, 330, { font: '600 40px Mitr', fill: C.tomatoD, align: 'center' }); }
    });
  } else { // a week of silence: days flip; three calls she lets ring
    const d = Math.min(7, 1 + Math.floor((t - l20) / ((l21 - l20) / 7)));
    dayCard(ctx, t, l20, `วันที่ ${d}`, 'NO TEXT', C.navy);
    const on = t > l21 && [0, 1, 2].some(i => t > l21 + 0.3 + i * 1.0 && t < l21 + 1.1 + i * 1.0);
    phone(ctx, 860, 1060, 1.1, { lit: on, label: on ? 'พ่อ' : '', screen: C.tealL, rot: on ? Math.sin(t * 70) * 0.08 : 0 });
    if (t > l21 + 0.3) text(ctx, '×3', 960, 900, { font: '64px Slab', fill: C.tomato, align: 'center', alpha: seg(t, l21 + 2.3, l21 + 2.6) });
  }
  return { focus: [640, 1000] };
}
// ------------------------------------------------------------------ 7. going home: lines 22–26
function sHome(ctx, t, s) {
  const l22 = lt(22), l23 = lt(23), l24 = lt(24), l25 = lt(25), l26 = lt(26);
  if (t < l23) { // the gate, late afternoon, suitcase
    ctx.save(); cam(ctx, 540, 960, 1.0); village(ctx, t, { hx: 520 });
    me(ctx, t, { x: lerp(-100, 300, ss(seg(t, l22, l22 + 2.4))), y: 1420, s: 1.15, walk: walkPh(t), hold: { hand: 'B', draw: (c, x, y) => suitcase(c, x, y + 100, 0.9) } });
    ctx.restore();
    tag(ctx, t, l22 + 0.2, 'วันศุกร์', 'Friday', 80, 220, { px: 46, star: C.tang });
    return { focus: [700, 900] };
  }
  const close = ss(seg(t, l26 - 0.2, l26 + 1.0));
  ctx.save(); cam(ctx, lerp(540, 300, close), lerp(960, 1000, close), lerp(1.0, 2.1, close));
  porch(ctx, t, { bx: 540, seat: 1240, floor: 1420, b0: 120, b1: 900 });
  sitLegs(ctx, 330, 1240, 1.0, 1, DAD.pants);
  dad(ctx, t, { x: 290, y: 1240 + 236 * 1.05, s: 1.05, legs: false, face: t > l26 ? 'wow' : 'smile', blink: t > l26 + 0.4 ? 0 : 1, lk: { cloudy: t > l26 + 0.4 }, look2: [8, 0] });
  if (t > l24 - 0.1) { sitLegs(ctx, 620, 1240, 0.78, 1, TON.shorts, C.white); ton(ctx, t, { x: 590, y: 1240 + 236 * 0.8, s: 0.8, legs: false, face: 'talk', look2: [4, 8], armF: PH_CHEST, hold: holdPhone({ lines: 4 }) }); }
  // her at the gate (right), suitcase slipping at the eyes
  const slip = seg(t, l26 + 0.6, l26 + 1.0);
  me(ctx, t, { x: 960, y: 1430, s: 1.1, dir: -1, face: t > l26 + 0.4 ? 'wow' : 'neutral', hold: slip < 1 ? { hand: 'B', draw: (c, x, y) => suitcase(c, x, y + 100 + slip * 60, 0.9, slip * 0.4) } : null });
  if (slip >= 1) suitcase(ctx, 900, 1430, 1.0, 1.3);
  ctx.restore();
  if (t > l25 && t < l26) { const k = pop(t, l25); balloon(ctx, 620, 560, 760 * k, 280 * k, 'soft', { col: C.cream, tx: 640, ty: 900, lines: k > 0.9 ? [{ s: '"วันนี้ฝนตกไหม', dy: -10, font: '500 40px Mitr', fill: C.ink }, { s: 'หนูคิดถึงกลิ่นนาตอนฝนตก"', dy: 46, font: '500 36px Mitr', fill: C.ink }] : [] }); }
  if (t > l24 + 0.4 && t < l25) tag(ctx, t, l24 + 0.4, 'อ่านออกเสียง', 'reading it aloud', 540, 220, { px: 44, star: C.tomato });
  return { focus: [300, 820] };
}
// ------------------------------------------------------------------ 8. the flip: lines 27–30
function sFlip(ctx, t, s) {
  const l27 = lt(27), l28 = lt(28), l29 = lt(29), l30 = lt(30);
  bg(ctx, C.oat);
  if (t < l28) { // "ลูกมาเหรอ": close on Dad, cloudy eyes, finding her sleeve by touch
    sun(ctx, 540, 700, 1100, t, C.cream, 0.4);
    dad(ctx, t, { x: 440, y: 1560, s: 1.9, legs: false, face: 'smile', blink: 0, lk: { cloudy: true }, look2: [10, -2], armF: { a1: 0.2, a2: -0.2 + Math.sin(t * 2) * 0.06 } });
    ink(ctx, spline([[1200, 1100], [1040, 1060], [900, 1060]], false, 5), 60, { seed: 490, taper: false, color: C.mustard });
    const k = pop(t, l27 + 0.3);
    balloon(ctx, 560, 380, 860 * k, 300 * k, 'soft', { col: C.indigo, tx: 470, ty: 640, lines: k > 0.9 ? [{ s: 'ลูกมาเหรอ', dy: -14, font: '600 60px Mitr' }, { s: 'พ่อมองไม่ค่อยชัดแล้ว', dy: 52, font: '500 38px Mitr' }] : [] });
    return { focus: [440, 700] };
  }
  header(ctx, t, l28, 'ทุกอย่างกลับด้าน', 'EVERY CLUE FLIPS', 150);
  const cards = [
    [l28 + 0.8, 430, (c, w, h) => { balloon(c, -40, -10, 440, 170, 'jag', { col: C.indigo, lines: [{ s: 'ไม่ต้องกลับมาบ่อย', dy: 12, font: '600 40px Mitr' }] }); },
                (c, w, h) => { dad(c, t, { x: -230, y: 190, s: 0.55, legs: false, face: 'worried', lk: { cloudy: true } }); caption2(c, 'กลัวลูกทิ้งงาน', 'afraid she\'d quit her job', 90, -10, { px: 46 }); }],
    [l29 + 0.5, 800, (c, w, h) => { dad(c, t, { x: 0, y: 200, s: 0.55, dir: -1, legs: false, face: 'flat' }); caption2(c, 'ไม่โบกมือ', 'no wave', 200, -20, { px: 42 }); },
                (c, w, h) => { c.save(); c.globalAlpha = 0.55; bus(c, -300, 150, t); c.restore(); for (let i = 0; i < 9; i++) shape(c, ellipse(-300 + hash(i, 4) * 600, -120 + hash(i, 6) * 240, 60, 40, 20), { fill: tint(C.blueL, 0.3), line: 0, off: [0, 0], grain: 0.4, alpha: 0.6 }); caption2(c, 'มองไม่เห็นรถ', "he couldn't see the bus", 120, -20, { px: 42, plate: C.white }); }],
    [l30 + 0.5, 1170, (c, w, h) => { clock(c, -220, 0, 80, 8, 0); caption2(c, 'สองทุ่มทุกคืน', '8 p.m. every night', 120, 0, { px: 42 }); },
                (c, w, h) => { clock(c, -260, 0, 60, 8, 0); ton(c, t, { x: -80, y: 180, s: 0.5, legs: false, face: 'smile', armF: PH_CHEST, hold: holdPhone() }); caption2(c, 'รอต้นมาอ่านให้', 'waiting for Ton to read', 170, 0, { px: 40 }); }],
  ];
  cards.forEach(([tf, y, fr, bk], i) => { if (t < tf - 0.9) return; const k = pop(t, tf - 0.9); ctx.save(); ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y); flipCard(ctx, t, tf, 540, y, 900, 330, fr, bk, { seed: i, backBg: C.cream }); ctx.restore(); });
  return { focus: [540, 760] };
}
// ------------------------------------------------------------------ 9. why it never bloomed: lines 31–32
function sWhy(ctx, t, s) {
  const l31 = lt(31), l32 = lt(32);
  bg(ctx, C.oat); sun(ctx, 540, 900, 1100, t, C.cream, 0.35);
  pot(ctx, 540, 1330, 1.6, { bloom: 0, label: 'พ่อ', stem: 120 });
  const k = pop(t, l31 + 0.3);
  ctx.save(); ctx.translate(540, 470); ctx.scale(k, k);
  eyeIcon(ctx, 0, 0, 130, 1);
  if (t > l32 + 0.4) { const c2 = ss(seg(t, l32 + 0.4, l32 + 1.4)); ctx.save(); ctx.globalAlpha = c2; for (let i = 0; i < 7; i++) shape(ctx, ellipse(-90 + i * 30, -10 + Math.sin(i * 2) * 26, 46, 34, 20), { fill: '#C9C6BE', line: 0, off: [0, 0], grain: 0.4 }); ctx.restore(); }
  ctx.restore();
  if (t > l31 + 0.8 && t < l32) caption2(ctx, 'ไม่ใช่เพราะไม่อ่าน', 'not because he didn\'t read', 540, 760, { px: 50 });
  if (t > l32 + 1.0) caption2(ctx, 'แต่อ่านด้วยตาตัวเองไม่ได้', 'he couldn\'t read with his own eyes', 540, 760, { px: 50, fill: C.tomatoD });
  return { focus: [540, 1000] };
}
// ------------------------------------------------------------------ 10. echo: lines 33–34
function sClinic(ctx, t, s) {
  const l33 = lt(33);
  wall(ctx, C.mint, 0.5);
  shape(ctx, rrect(620, 220, 340, 400, 10), { fill: C.blueL, line: 5, seed: 500, grain: 0.2 }); ink(ctx, [[790, 220], [790, 620]], 4, { seed: 501 });
  floor(ctx, C.mint, 1420);
  sitLegs(ctx, 360, 1240, 1.0, 1, DAD.pants);
  shape(ctx, rect(140, 1240, 420, 30), { fill: C.white, line: 4, seed: 502, grain: 0.2 });
  dad(ctx, t, { x: 320, y: 1240 + 236 * 1.05, s: 1.05, legs: false, face: 'smile', lk: { patch: true }, look2: [8, 0], armF: { a1: 0.3, a2: 0.1 } });
  me(ctx, t, { x: 760, y: 1420, s: 1.12, dir: -1, face: 'smile', eyesSmile: true, armF: { a1: 0.4, a2: 0.4 }, hold: { hand: 'F', draw: (c, x, y) => phone(c, x, y - 30, 0.6, { lit: true }) } });
  if (t > l33 + 2.2) { const u = seg(t, l33 + 2.2, l33 + 4.5); msgBubble(ctx, lerp(760, 540, eo(u)), lerp(820, 300, eo(u)), 'รักพ่อ ❤', pop(t, l33 + 2.2), { fill: C.white, px: 44 }); }
  tag(ctx, t, l33 + 0.2, 'หลังผ่าตัดตา', 'after the surgery', 60, 160, { px: 44, star: C.tang });
  return { focus: [540, 760] };
}
function sBloom(ctx, t, s) {
  const l34 = lt(34), open = seg(t, l34 + 1.6, l34 + 3.6);
  const z = lerp(1.0, 1.45, ss(seg(t, l34, l34 + 3)));
  ctx.save(); cam(ctx, 600, lerp(960, 860, ss(seg(t, l34, l34 + 3))), z);
  bg(ctx, tint(C.mustardL, 0.3)); sun(ctx, 640, 700, 1400, t, C.cream, 0.5);
  desk(ctx, DESK, C.teal);
  ROW.slice(0, 3).forEach((x, i) => pot(ctx, x - 20, DESK + 10, 0.6, { bloom: 0.9, stem: 80 + i * 20, wilt: 0.1 }));
  const shake = t < l34 + 1.6 && t > l34 + 0.4 ? Math.sin(t * 30) * 0.06 : 0;
  pot(ctx, 640, DESK + 10, 1.0, { bloom: open, label: 'พ่อ', stem: 140, big: lerp(46, 70, open), shake });
  if (open > 0.3) for (let i = 0; i < 12; i++) { const a = i * TAU / 12 + t * 0.2, r = 130 + 40 * Math.sin(t * 2 + i); sparkle(ctx, 640 + Math.cos(a) * r, DESK - 290 + Math.sin(a) * r, 14 * open, { fill: i % 2 ? C.cream : C.tang, rot: t + i }); }
  ctx.restore();
  return { focus: [640, 740] };
}
// ------------------------------------------------------------------ 11. the psychology: lines 35–38
function sPsych(ctx, t, s) {
  const l35 = lt(35), l36 = lt(36), l37 = lt(37), l38 = lt(38);
  bg(ctx, C.cream);
  if (t < l37) {
    header(ctx, t, l35, 'ในโลกจริง ไม่มีดอกไม้', 'IN REAL LIFE, NO FLOWERS', 230);
    const k = pop(t, l35 + 0.3);
    ctx.save(); ctx.translate(540, 900); ctx.scale(k, k);
    shape(ctx, rrect(-250, -420, 500, 840, 50), { fill: C.ink, line: 4, seed: 510, grain: 0.1 });
    shape(ctx, rrect(-220, -370, 440, 740, 20), { fill: C.white, line: 0, off: [0, 0], grain: 0.1 });
    msgBubble(ctx, 60, -200, 'พรุ่งนี้ว่างไหม', 1, { fill: C.tealL, px: 34 });
    if (t > l36 + 0.2) text(ctx, 'อ่านแล้ว  ✓✓', 150, -140, { font: '500 24px Mitr', fill: C.greyD, align: 'right' });
    if (t > l36 + 0.8) { const dots = Math.floor(t * 2) % 4; text(ctx, '.'.repeat(dots), -150, 120, { font: '80px Slab', fill: C.grey }); }
    ctx.restore();
    if (t > l36 + 1.0) tag(ctx, t, l36 + 1.0, 'อ่านแล้วไม่ตอบ', 'seen, no reply', 560, 1380, { px: 42, star: C.greyD, align: 'center' });
    return { focus: [540, 900] };
  }
  if (t < l38) { conceptCard(ctx, t, l37 + 0.2, ['อคติตีความ', 'ว่าเป็นเจตนาร้าย'], ['HOSTILE', 'ATTRIBUTION BIAS'], C.tang); return { focus: [540, 900] }; }
  // a gap in the sentence, filled with the worst story
  header(ctx, t, l38, 'สมองเติมช่องว่าง', 'THE BRAIN FILLS THE GAP', 230);
  text(ctx, 'เขาไม่ตอบ เพราะ', 540, 560, { font: '600 64px Mitr', fill: C.ink, align: 'center' });
  const g = ss(seg(t, l38 + 1.4, l38 + 2.8));
  ink(ctx, [[260, 860], [820, 860]], 5, { seed: 520, alpha: 1 - g });
  const k = lerp(0.4, 1.0, g) * pop(t, l38 + 1.2);
  balloon(ctx, 540, 880 - g * 20, 560 * k, 300 * k, 'cloud', { col: C.slate, lines: k > 0.9 ? [{ s: 'เขาโกรธเรา', dy: 18, font: '600 56px Mitr', fill: C.white }] : [] });
  if (t > l38 + 0.6) { const u = seg(t, l38 + 0.6, l38 + 1.2); drawHand(ctx, lerp(1000, 860, eo(u)), lerp(1100, 900, eo(u)), -2.4, 'point', 1, 1.6, C.white); }
  return { focus: [540, 800] };
}
// ------------------------------------------------------------------ 12. three things: lines 39–42, final 43
function cloudlet(c, x, y, r, col, str) { balloon(c, x, y, r * 2, r * 1.4, 'cloud', { col, lines: str ? [{ s: str, dy: 8, font: '500 18px Mitr', fill: C.ink }] : [] }); }
function sTips(ctx, t, s) {
  return listCard(ctx, t, s, { th: 'ครั้งหน้า ลองทำ 3 อย่าง', en: 'TRY THREE THINGS', bg: C.oat, rows: [
    [lt(40), 'คิดเหตุผลอื่นอีก 3 ข้อ', 'three other reasons first', (c, tt, k) => { cloudlet(c, -60, -40, 44, C.slate); [[30, -60, 'ยุ่ง'], [50, 20, 'เหนื่อย'], [-30, 50, 'มือถือพัง']].forEach(([x, y, w], i) => { if (k > 0.2 + i * 0.2) cloudlet(c, x, y, 40, C.cream, w); }); }],
    [lt(41), 'ถามตรงๆ ด้วยความเป็นห่วง', 'ask out of care, not blame', (c, tt, k) => { balloon(c, 0, 0, 170 * back(clamp(k * 2)), 120 * back(clamp(k * 2)), 'soft', { col: C.tealL }); if (k > 0.4) shape(c, spline([[0, 30], [-34, -4], [-18, -30], [0, -16], [18, -30], [34, -4]], true, 6), { fill: C.tomato, line: 3, seed: 530, grain: 0.1 }); }],
    [lt(42), 'อย่าเงียบใส่เขากลับ', "don't answer silence with silence", (c, tt, k) => { phone(c, -60, 0, 0.8, { lit: true, lines: 2 }); phone(c, 60, 0, 0.8, { lit: k > 0.5, lines: k > 0.5 ? 2 : 0 }); if (k > 0.3) ink(c, spline([[-24, -40], [0, -80], [24, -40]], false, 5), 5, { seed: 531, color: C.tang }); }],
  ] });
}
function sFinal(ctx, t, s) {
  const l43 = lt(43);
  ctx.save(); cam(ctx, 640, lerp(900, 840, ss(seg(t, l43, l43 + 4))), lerp(1.2, 1.4, ss(seg(t, l43, l43 + 5))));
  bg(ctx, tint(C.mustardL, 0.25)); sun(ctx, 640, 700, 1400, t, C.cream, 0.5);
  desk(ctx, DESK, C.teal);
  pot(ctx, 640, DESK + 10, 1.0, { bloom: 1, label: 'พ่อ', stem: 140, big: 70 });
  phone(ctx, 330, DESK - 70, 0.9, { lit: true, lines: 4, rot: -0.1 });
  ctx.restore();
  return { focus: [640, 640] };
}

// ------------------------------------------------------------------ timeline + sound events
const SHOTS = [['hook', 0, 'none'], ['rules', 3, 'iris'], ['bus', 7, 'wipe'], ['texts', 10, 'wipe'], ['calls', 13, 'iris'], ['doubt', 17, 'wipeUp'],
  ['home', 22, 'iris'], ['flip', 27, 'cut'], ['why', 31, 'wipe'], ['clinic', 33, 'iris'], ['bloom', 34, 'cut'], ['psych', 35, 'wipe'], ['tips', 39, 'wipeUp'], ['final', 43, 'iris']];
const FN = { hook: sHook, rules: sRules, bus: sBus, texts: sTexts, calls: sCalls, doubt: sDoubt, home: sHome, flip: sFlip, why: sWhy, clinic: sClinic, bloom: sBloom, psych: sPsych, tips: sTips, final: sFinal };
function cues(ev) {
  // hook: a buzz, then flowers pop
  ev(lt(0) + 0.4, 'ring', { gain: 0.5 }); ev(lt(0) + 1.5, 'bloom'); ev(lt(0) + 3.2, 'bloom');
  for (let i = 0; i < 5; i++) if (i > 2 || i === 0) ev(lt(1) + 0.2 + i * 0.25, 'bloom', { gain: 0.6 });
  ev(lt(2) + 1.4, 'rustle', { gain: 0.5 });
  [4, 5, 6].forEach(i => { ev(lt(i) - 0.1, 'stamp'); ev(lt(i) + 0.1, 'thump_card', { gain: 0.6 }); });
  ev(lt(4) + 0.6, 'bloom', { gain: 0.6 }); ev(lt(6) + 0.6, 'whistle_down', { gain: 0.5 });
  // bus
  for (let k = 0; k < 4; k++) ev(lt(7) + k * 0.4, 'step', { gain: 0.5 });
  ev(lt(8) + 0.2, 'pop'); ev(lt(9) + 1.2, 'bus'); ev(lt(9) + 2.6, 'door', { gain: 0.5 });
  // texts
  [[lt(10) + 0.6], [lt(11) + 0.1], [lt(11) + 1.4], [lt(11) + 2.6]].forEach(([tb]) => ev(tb, 'send'));
  ev(lt(12) + 0.4, 'pop', { gain: 0.5 });
  // calls
  ev(lt(13) - 0.1, 'ring'); ev(lt(15) + 0.3, 'giggle'); ev(lt(16) + 0.2, 'ping');
  // doubt
  ev(lt(17) + 0.2, 'pop'); ev(lt(18), 'pop', { gain: 0.5 }); ev(lt(19), 'pop', { gain: 0.5 }); ev(lt(20), 'thump_card');
  for (let d = 1; d < 7; d++) ev(lt(20) + d * (lt(21) - lt(20)) / 7, 'slide', { gain: 0.5 });
  [0, 1, 2].forEach(i => ev(lt(21) + 0.3 + i * 1.0, 'ring', { gain: 0.8 }));
  // home
  for (let k = 0; k < 6; k++) ev(lt(22) + k * 0.4, 'step', { gain: 0.5 });
  ev(lt(25), 'pop', { gain: 0.5 }); ev(lt(26) + 1.0, 'drop'); ev(lt(26) - 0.2, 'swish', { gain: 0.4 });
  // flip
  ev(lt(27) + 0.3, 'pop', { gain: 0.6 }); ev(lt(28), 'thump_card', { gain: 0.6 });
  [lt(28) + 0.8, lt(29) + 0.5, lt(30) + 0.5].forEach(tf => { ev(tf - 0.9, 'pop', { gain: 0.5 }); ev(tf, 'flip'); });
  ev(lt(31) + 0.3, 'pop'); ev(lt(32) + 0.4, 'whoosh_soft');
  // echo
  ev(lt(33) + 2.2, 'send'); ev(lt(34) + 0.4, 'rustle', { gain: 0.4 }); ev(lt(34) + 1.6, 'bloom', { gain: 1.2 }); ev(lt(34) + 1.8, 'shimmer');
  // psych + tips
  ev(lt(35) + 0.3, 'pop'); ev(lt(36) + 0.2, 'tap'); ev(lt(37) + 0.2, 'stamp'); ev(lt(38) + 0.6, 'swish', { gain: 0.4 }); ev(lt(38) + 1.4, 'pop');
  [40, 41, 42].forEach(i => { ev(lt(i) - 0.1, 'stamp'); ev(lt(i) + 0.1, 'thump_card', { gain: 0.6 }); });
  ev(lt(43) + 0.2, 'shimmer', { gain: 0.6 });
}
const F = makeFilm({ shots: SHOTS, FN, accent: C.tang, events: cues, endFocus: [640, 640] });
export const setup = F.setup, DUR = F.DUR, renderFilm = F.renderFilm, texts = F.texts, events = F.events;
