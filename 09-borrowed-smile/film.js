// รอยยิ้มที่ยืมมา / The Borrowed Smile — Mid-century Cartoon, 1080x1920.
// Every shot is drawn from line times (lt(i)), so the film re-times itself to the recorded narration.
import { shape, ink, plane, ellipse, rect, rrect, spline, star, text, hash, clamp, lerp, seg, ss, TAU } from './engine/toon.js';
import { C, drawPerson, drawHand, balloon } from './engine/figure.js';
import { W, H, S, makeFilm, lt, pop, T2, blinkAt, walkPh, bg, floor, wall, sun, clip, tag, header, listCard, conceptCard,
  flipCard, caption2, tint, shade, mix, sitLegs, popText, glow } from './engine/series.js';

// ------------------------------------------------------------------ cast
const GOLD = C.gold;
const BOY = { head: 'round', hair: 'short', mask: { kind: 'smile' }, shirt: C.blueL, shirtD: C.blue, collar: C.white, shorts: C.schoolNavy };
const BOYB = { ...BOY, badge: GOLD };
const GPA = { head: 'square', hair: 'grey', hairCol: C.greyHair, mask: { kind: 'giant' }, shirt: C.cream, shirtD: C.oat, bareArms: true, cloth: C.kraftD, pants: C.teak };
const GPA_YOUNG = { ...GPA, hair: 'short', hairCol: C.hair, mask: { kind: 'smile' } };
const MOM = { head: 'oval', hair: 'bob', mask: { kind: 'tired' }, shirt: C.teal, shirtD: C.tealD, bag: true, bagD: C.kraftD, pants: C.navy };
const AUNTY = { head: 'round', hair: 'bun', mask: { kind: 'round' }, shirt: C.coral, shirtD: C.coralD, apron: C.cream, apronD: C.oat, skirt: C.plumL, skirtD: C.plum };
const VILL = [
  { head: 'oval', hair: 'bob', mask: { kind: 'pretty' }, shirt: C.pink, shirtD: C.pinkD, skirt: C.teal, skirtD: C.tealD },
  { head: 'long', hair: 'short', mask: { kind: 'proud' }, shirt: C.mustard, shirtD: C.mustardD, pants: C.navy },
  { head: 'round', hair: 'bun', mask: { kind: 'sleepy' }, shirt: C.lilac, shirtD: C.lilacD, skirt: C.olive, skirtD: C.oliveD },
  { head: 'square', hair: 'short', mask: { kind: 'frown' }, shirt: C.olive, shirtD: C.oliveD, pants: '#4C4339' },
];
const boy = (ctx, t, o) => drawPerson(ctx, { look: BOY, s: 0.95, blink: blinkAt(t, 3.0), ...o }, t);
const gpa = (ctx, t, o) => drawPerson(ctx, { look: GPA, s: 1.3, blink: blinkAt(t, 3.4, 1), seed: 2, hunch: 0.3, ...o }, t);
const vill = (ctx, t, i, o) => drawPerson(ctx, { look: VILL[i % 4], s: 1.05, blink: blinkAt(t, 2.8, i), seed: 10 + i, ...o }, t);
const HUG = { a1: 0.15, a2: -0.45 }, REACH = { a1: 0.15, a2: -0.05 }, SHOVE = { a1: -0.1, a2: 0 };
// ------------------------------------------------------------------ props + places
function bike(ctx, x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  [-110, 110].forEach((dx, i) => { shape(ctx, ellipse(dx, -70, 70, 70, 40), { fill: 'rgba(0,0,0,0)', line: 6, seed: 700 + i, grain: 0 }); ink(ctx, [[dx, -70], [dx + 40, -100]], 2, { seed: 702 + i, alpha: 0.5 }); });
  ink(ctx, [[-110, -70], [-20, -70], [60, -170], [-60, -170], [-110, -70]], 7, { seed: 705, color: C.ink, taper: false });
  ink(ctx, [[60, -170], [110, -70]], 7, { seed: 706, taper: false }); ink(ctx, [[60, -170], [70, -210], [40, -220]], 6, { seed: 707, taper: false });
  shape(ctx, rrect(-80, -200, 50, 16, 6), { fill: C.teak, line: 3, seed: 708, grain: 0.2 });
  ctx.restore();
}
function market(ctx, t, pan = 0) {
  bg(ctx, tint(C.leaf, 0.6));
  for (let i = 0; i < 5; i++) {
    const x = -120 + i * 300 - pan;
    shape(ctx, rect(x, 760, 260, 660), { fill: i % 2 ? C.brick : tint(C.brick, 0.3), line: 4.4, seed: 720 + i, grain: 0.3 });
    for (let j = 0; j < 5; j++) shape(ctx, [[x - 10 + j * 56, 680], [x + 46 + j * 56, 680], [x + 46 + j * 56, 780], [x + 18 + j * 56, 810], [x - 10 + j * 56, 780]], { fill: (i + j) % 2 ? C.leaf : C.cream, line: 3.6, seed: 730 + i * 5 + j, grain: 0.2 });
    shape(ctx, rect(x + 20, 1000, 220, 40), { fill: C.kraft, line: 4, seed: 760 + i, grain: 0.3 });
    for (let j = 0; j < 4; j++) shape(ctx, ellipse(x + 50 + j * 52, 990, 22, 16, 14), { fill: [C.tomato, C.lemon, C.leaf, C.tang][(i + j) % 4], line: 3, seed: 770 + i * 4 + j, grain: 0.2 });
  }
  floor(ctx, C.oat, 1420);
}
function house(ctx, t, o = {}) { // teak wall, the pale rectangle where a mirror hung, the cabinet
  bg(ctx, C.teak);
  for (let i = 0; i < 12; i++) ink(ctx, [[i * 95, 0], [i * 95, 1420]], 3, { seed: 780 + i, color: shade(C.teak, 0.3), alpha: 0.6, taper: false });
  shape(ctx, rect(o.mirX ?? 640, 360, 220, 300), { fill: tint(C.teak, 0.35), line: 0, off: [0, 0], grain: 0.4 });
  ink(ctx, [[(o.mirX ?? 640) + 110, 330], [(o.mirX ?? 640) + 110, 360]], 3, { seed: 790 });
  floor(ctx, shade(C.teak, 0.2), 1420);
}
function cabinet(ctx, x, y, t, open = 0, photo = 'down') {
  shape(ctx, rect(x - 170, y - 560, 340, 560), { fill: shade(C.teak, 0.15), line: 5, seed: 800, grain: 0.35 });
  shape(ctx, rect(x - 150, y - 540, 300, 300), { fill: tint(C.blueL, 0.4), line: 4, seed: 801, grain: 0.1, alpha: 0.9 });
  shape(ctx, rect(x - 150, y - 300, 300, 14), { fill: C.kraftD, line: 3, seed: 802, grain: 0.2 });
  if (photo === 'down') shape(ctx, rrect(x - 60, y - 318, 120, 18, 3), { fill: C.ink, line: 2.6, seed: 803, grain: 0 });
  shape(ctx, rect(x - 150, y - 220, 300, 200), { fill: C.teak, line: 4, seed: 804, grain: 0.3 });
  shape(ctx, ellipse(x, y - 120, 9, 9, 12), { fill: GOLD, line: 2.4, seed: 805, grain: 0 });
  if (open > 0) { ctx.save(); ctx.globalAlpha = 0.85; shape(ctx, [[x + 150, y - 540], [x + 150 + 120 * open, y - 520], [x + 150 + 120 * open, y - 260], [x + 150, y - 240]], { fill: tint(C.blueL, 0.6), line: 4, seed: 806, grain: 0.1 }); ctx.restore(); }
}
function photo(ctx, x, y, w, h, t, side = 'front') { // the sepia photo: young Grandpa (smile mask) holding the newborn (giant mask)
  shape(ctx, rrect(x - w / 2 - 18, y - h / 2 - 18, w + 36, h + 36, 8), { fill: C.white, line: 5, seed: 810, grain: 0.15, off: [8, 6] });
  if (side === 'back') {
    plane(ctx, rect(x - w / 2, y - h / 2, w, h), tint(C.kraft, 0.6), { grain: 0.4 });
    text(ctx, '"วันที่ตาสลับหน้ากาก', x, y - 20, { font: `italic 600 ${Math.round(w / 14)}px Mitr`, fill: C.inkSoft, align: 'center' });
    text(ctx, 'ให้หลาน"', x, y + w / 14 + 10, { font: `italic 600 ${Math.round(w / 14)}px Mitr`, fill: C.inkSoft, align: 'center' });
    text(ctx, '— ยาย', x + w * 0.25, y + h * 0.36, { font: `${Math.round(w / 18)}px Mitr`, fill: C.inkSoft, align: 'center' });
    return;
  }
  clip(ctx, x - w / 2, y - h / 2, w, h, () => {
    plane(ctx, rect(x - w / 2, y - h / 2, w, h), '#D8C29A', { grain: 0.5 });
    shape(ctx, rect(x - w / 2 + w * 0.6, y - h / 2 + h * 0.08, w * 0.3, h * 0.3), { fill: '#E8D8B4', line: 3, seed: 811, grain: 0.2 });
    const s = h / 760;
    drawPerson(ctx, { look: GPA_YOUNG, x: x - w * 0.05, y: y + h * 0.5 + 236 * s * 0.6, s: s * 1.3, legs: false, eyesSmile: true, armF: { a1: 1.9, a2: -0.2 }, armB: { a1: 1.6, a2: 0.2 }, shadow: false, seed: 3 }, t);
    // the newborn, swaddled, in a tiny giant mask
    shape(ctx, ellipse(x + w * 0.02, y + h * 0.16, w * 0.17, h * 0.08, 24), { fill: C.white, line: 3.4, seed: 812, grain: 0.2 });
    drawPerson(ctx, { look: { head: 'round', hair: 'none', mask: { kind: 'giant' }, shirt: C.white, shirtD: C.oat }, x: x - w * 0.12, y: y + h * 0.16 + 470 * s * 0.42, s: s * 0.42, legs: false, blink: 1, shadow: false, seed: 4 }, t);
  });
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = C.kraftD; ctx.fillRect(x - w / 2, y - h / 2, w, h); ctx.restore();
}
function ricefield(ctx, t) {
  bg(ctx, mix(C.tang, C.coral, 0.4)); sun(ctx, 540, 820, 1400, t, C.lemon, 0.35);
  shape(ctx, ellipse(540, 860, 150, 150, 40), { fill: C.lemon, line: 0, off: [0, 0], grain: 0.2 });
  plane(ctx, rect(-100, 900, 1300, 600), C.leaf, { grain: 0.4 });
  for (let r = 0; r < 6; r++) for (let i = 0; i < 14; i++) ink(ctx, [[i * 80 + (r % 2) * 40, 930 + r * 70], [i * 80 + (r % 2) * 40 + 6, 900 + r * 70]], 4, { seed: 820 + r * 14 + i, color: C.leafD, alpha: 0.7 });
  shape(ctx, [[380, 1500], [700, 1500], [600, 900], [520, 900]], { fill: C.ochre, line: 0, off: [0, 0], grain: 0.4 });
  floor(ctx, C.ochre, 1440);
}
// ------------------------------------------------------------------ 1. hook: lines 0–3
function sHook(ctx, t, s) {
  const l1 = lt(1);
  market(ctx, t, T2(t) * 10);
  [[120, 0, 1], [330, 1, 1], [760, 2, -1], [960, 3, -1]].forEach(([x, i, d]) => vill(ctx, t, i, { x, y: 1420, dir: d, look2: [-d * 6, 0], armF: t > l1 && i === 2 ? { a1: 0.1, a2: -0.6 } : undefined }));
  const B = { x: 560, y: 1420, face: 'smile', eyesSmile: t > l1, hold: t > l1 + 1.2 ? { hand: 'F', draw: (c, x, y) => { shape(c, ellipse(x, y - 10, 16, 16, 14), { fill: C.tomato, line: 3, seed: 830, grain: 0 }); } } : null };
  boy(ctx, t, B);
  if (t > l1) { for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; star(ctx, 560 + Math.sin(i * 2 + u * 4) * 120, 900 - u * 240, 14 * (1 - u), { n: 5, inner: 0.45, fill: C.pink, off: [0, 0], alpha: 1 - u }); } }
  tag(ctx, t, lt(0) + 0.6, 'ทุกคนเกิดมาพร้อมหน้ากาก', 'everyone is born with a mask', 540, 230, { px: 44, star: GOLD, align: 'center', t1: l1 });
  if (t > l1 + 0.3) tag(ctx, t, l1 + 0.3, 'ใครเห็นก็รัก', 'everyone loves it', 540, 230, { px: 46, star: C.pink, align: 'center' });
  return { focus: [560, 900] };
}
function sGiant(ctx, t, s) {
  const l2 = lt(2), l3 = lt(3);
  market(ctx, t, 600 + T2(t) * 10);
  const part = ss(seg(t, l2 + 0.5, l2 + 1.8));
  vill(ctx, t, 1, { x: 200 - part * 80, y: 1420, dir: 1, look2: [8, 0], hunch: 0.3 });
  vill(ctx, t, 0, { x: 860 + part * 90, y: 1420, dir: -1, look2: [-8, 0], armF: { a1: 1.8, a2: 0.2 } });
  drawPerson(ctx, { look: { head: 'round', hair: 'pigtails', mask: { kind: 'frown' }, shirt: C.lemon, shirtD: C.lemonD, skirt: C.coral, skirtD: C.coralD }, x: 990 + part * 90, y: 1420, s: 0.6, dir: -1, look2: [-10, 0], seed: 20 }, t);
  gpa(ctx, t, { x: 540, y: 1420, walk: walkPh(t, 0, 1.1), look2: [0, 4] });
  bike(ctx, 640, 1420, 0.9);
  if (t > l3) { const k = pop(t, l3 + 0.2); balloon(ctx, 260, 560, 380 * k, 200 * k, 'jag', { col: C.leafD, tx: 380, ty: 720, lines: k > 0.9 ? [{ s: '"ไอ้ยักษ์"', dy: 18, font: '600 56px Mitr', fill: C.white }] : [] }); }
  return { focus: [540, 900] };
}
// ------------------------------------------------------------------ 2. rules: lines 4–8
function sRules(ctx, t, s) {
  const head = (c, kind, x, y, k = 0.42, o = {}) => drawPerson(c, { look: { head: 'round', hair: 'short', mask: { kind }, shirt: C.cream, shirtD: C.oat }, x, y: y + 470 * k, s: k, legs: false, shadow: false, seed: 30, ...o }, 0);
  const big = (f, k = 1.45) => (c, tt, kk) => { c.save(); c.scale(k, k); f(c, tt, kk); c.restore(); };
  const card = listCard(ctx, t, s, { th: 'กฎ 3 ข้อ', en: 'THREE RULES', bg: C.oat, rows: [
    [lt(5), 'หน้ากากเลือกไม่ได้ โผล่มาเองตอนเกิด', "you can't choose it", big((c, tt, k) => { shape(c, rrect(-60, 10, 120, 50, 10), { fill: C.kraft, line: 3.4, seed: 840, grain: 0.2 }); head(c, k > 0.3 ? 'sleepy' : 'round', 0, -40, 0.3, { blink: 1 }); if (k > 0.2 && k < 0.5) star(c, 0, -40, 50, { n: 8, inner: 0.5, fill: C.white, off: [0, 0] }); })],
    [lt(6), 'ทุกคนตัดสินจากหน้ากาก ก่อนได้ยินเราพูด', 'judged before you speak', big((c, tt, k) => { head(c, 'frown', -20, -10, 0.3); const sw = Math.sin(clamp(k * 3) * Math.PI) * 0.6; c.save(); c.translate(40, -50); c.rotate(-0.6 + sw); shape(c, rrect(-8, 0, 16, 60, 4), { fill: C.teak, line: 3, seed: 841, grain: 0.2 }); shape(c, rrect(-26, -16, 52, 26, 6), { fill: C.teak, line: 3, seed: 842, grain: 0.2 }); c.restore(); })],
    [lt(7), 'สลับหน้ากากกับคนอื่นได้ครั้งเดียว', 'swap once in a lifetime', big((c, tt, k) => { const m = ss(seg(k, 0.2, 0.7)); head(c, 'smile', lerp(-36, 36, m), -30 - Math.sin(m * Math.PI) * 30, 0.26); head(c, 'giant', lerp(36, -36, m), -30 + Math.sin(m * Math.PI) * 20, 0.26); })],
  ] });
  if (t > lt(8)) { const k = pop(t, lt(8) + 0.2); ctx.save(); ctx.translate(540, 1460); ctx.scale(k, k); text(ctx, 'แต่ไม่มีใครอยากได้หน้ากากที่แย่กว่า', 0, 0, { font: '600 40px Mitr', fill: C.tomatoD, align: 'center', plate: C.white }); ctx.restore(); }
  return card;
}
// ------------------------------------------------------------------ 3. moving in: lines 9–11
function sBus(ctx, t, s) {
  const l9 = lt(9);
  bg(ctx, tint(C.sun, 0.6)); floor(ctx, C.ochre, 1420);
  ink(ctx, [[-100, 1300], [1200, 1300]], 6, { seed: 850, color: C.ochreD, taper: false });
  shape(ctx, rect(820, 600, 70, 820), { fill: C.teak, line: 5, seed: 851, grain: 0.4 });
  for (let i = 0; i < 7; i++) shape(ctx, ellipse(860 + Math.cos(i) * 230, 520 + Math.sin(i * 1.7) * 120, 170, 120, 30), { fill: i % 2 ? C.leaf : C.leafD, line: 4, seed: 852 + i, grain: 0.3 });
  const lv = ss(seg(t, l9 + 2.5, l9 + 3.4));
  drawPerson(ctx, { look: MOM, x: 380 - lv * 120, y: 1420, s: 1.15, dir: 1, armF: lv < 0.5 ? HUG : undefined, armB: lv < 0.5 ? { a1: 0.5, a2: -0.2 } : undefined, seed: 5, blink: 1 }, t);
  shape(ctx, rrect(150 - lv * 120, 1280, 120, 140, 12), { fill: C.coral, line: 4, seed: 860, grain: 0.3 });
  boy(ctx, t, { x: 480, y: 1420, dir: -1, tears: true, blink: 1 });
  gpa(ctx, t, { x: 840, y: 1420, dir: -1, look2: [-8, 6] }); bike(ctx, 960, 1420, 0.8);
  tag(ctx, t, l9 + 0.4, 'แม่ไปทำงานต่างประเทศ', 'Mom went to work abroad', 80, 230, { px: 42, star: GOLD });
  return { focus: [480, 900] };
}
function sScared(ctx, t, s) {
  const l10 = lt(10);
  market(ctx, t, 1200);
  gpa(ctx, t, { x: 300, y: 1420, face: 'talk', look2: [8, 0], armF: { a1: -0.3, a2: -0.9 } });
  if (t > l10 + 0.3) { const k = pop(t, l10 + 0.3); popText(ctx, t, l10 + 0.3, 'เฮ้!', 420, 760, { font: '600 60px Mitr', fill: C.ink, plate: C.white, life: 1.6 }); }
  const run = ss(seg(t, l10 + 0.6, l10 + 3));
  [0, 2].forEach((i, j) => drawPerson(ctx, { look: { head: 'round', hair: j ? 'pigtails' : 'short', mask: { kind: 'frown' }, shirt: j ? C.lemon : C.tomato, shirtD: shade(j ? C.lemon : C.tomato, 0.3), shorts: C.navy }, x: 620 + j * 110 + run * 600, y: 1420, s: 0.6, dir: 1, walk: walkPh(t, j, 3), seed: 40 + j }, t));
  boy(ctx, t, { x: 880, y: 1420, dir: -1, look2: [-10, 0], hunch: 0.4, armF: { a1: 2.3, a2: -1.3 } });
  tag(ctx, t, l10 + 1.4, 'ผมเองก็กลัวตา', 'I was scared of him too', 540, 230, { px: 44, star: C.leafD, align: 'center' });
  return { focus: [600, 900] };
}
function sLeader(ctx, t, s) {
  const l11 = lt(11);
  wall(ctx, C.mint, 0.55); shape(ctx, rect(140, 300, 800, 380), { fill: C.leafD, line: 6, seed: 870, grain: 0.3 }); text(ctx, 'ป.6', 540, 520, { font: '600 120px Mitr', fill: tint(C.leafD, 0.6), align: 'center' });
  floor(ctx, C.oat, 1420);
  const pin = t > l11 + 1.2;
  drawPerson(ctx, { look: { head: 'oval', hair: 'bob', mask: { kind: 'kind' }, cardigan: C.olive, cardiganD: C.oliveD, shirt: C.cream, skirt: C.navy, lanyard: C.tomato }, x: 360, y: 1420, s: 1.15, dir: 1, armF: { a1: 0.2, a2: -0.3 }, seed: 6 }, t);
  boy(ctx, t, { look: pin ? BOYB : BOY, x: 640, y: 1420, s: 1.0, dir: -1, eyesSmile: pin });
  if (pin) { const k = pop(t, l11 + 1.2); ctx.save(); ctx.translate(640, 760); ctx.scale(k, k); shape(ctx, rrect(-140, -40, 280, 80, 16), { fill: GOLD, line: 4, seed: 871, grain: 0.2 }); text(ctx, 'หัวหน้าห้อง', 0, 14, { font: '600 44px Mitr', fill: C.ink, align: 'center' }); ctx.restore(); }
  tag(ctx, t, l11 + 2.0, 'ยังไม่ได้ทำอะไรเลย', "I hadn't done anything", 80, 230, { px: 42, star: GOLD });
  return { focus: [540, 900] };
}
// ------------------------------------------------------------------ 4. the plants: lines 12–14
function sHouse(ctx, t, s) {
  const l12 = lt(12), l13 = lt(13), l14 = lt(14);
  house(ctx, t);
  if (t < l13) { // the bare wall: where the mirror was
    const k = ss(seg(t, l12 + 0.3, l12 + 1.2));
    ctx.save(); ctx.globalAlpha = k; ink(ctx, spline([[600, 320], [960, 320], [960, 700], [600, 700]], true, 4), 6, { seed: 880, color: GOLD }); ctx.restore();
    boy(ctx, t, { x: 420, y: 1420, s: 1.05, dir: 1, look2: [10, -10] });
    tag(ctx, t, l12 + 0.8, 'ไม่มีกระจกสักบาน', 'not a single mirror', 80, 230, { px: 44, star: GOLD });
  } else if (t < l14) { // every morning
    sun(ctx, 900, 400, 1000, t, C.lemon, 0.3);
    boy(ctx, t, { x: 620, y: 1420, s: 1.0, dir: -1, look2: [-8, -10] });
    gpa(ctx, t, { x: 400, y: 1420, dir: 1, look2: [8, 6], armF: { a1: -0.12 + Math.sin(t * 3) * 0.05, a2: 0.15 }, blink: 0 });
    const k = pop(t, l13 + 1.0); if (t > l13 + 1.0) balloon(ctx, 300, 520, 440 * k, 200 * k, 'soft', { col: C.cream, tx: 360, ty: 700, lines: k > 0.9 ? [{ s: '"ยังยิ้มอยู่', dy: -8, font: '600 46px Mitr', fill: C.ink }, { s: 'ดีแล้ว"', dy: 46, font: '600 46px Mitr', fill: C.ink }] : [] });
  } else return sCabinet(ctx, t, s);
  return { focus: [540, 900] };
}
function sCabinet(ctx, t, s) {
  const l14 = lt(14);
  house(ctx, t, { mirX: 80 });
  cabinet(ctx, 700, 1300, t, 0, 'down');
  gpa(ctx, t, { x: 380, y: 1420, dir: 1, look2: [10, 0], armF: { a1: 0.0, a2: 0.1 }, hold: { hand: 'F', draw: (c, x, y) => { shape(c, ellipse(x + 6, y, 8, 8, 10), { fill: GOLD, line: 2, seed: 890, grain: 0 }); ink(c, [[x + 6, y], [x + 30, y]], 4, { seed: 891, color: GOLD, taper: false }); } } });
  boy(ctx, t, { x: 960, y: 1420, s: 0.95, dir: -1, look2: [-12, 0] });
  if (t > l14 + 1.5) { const k = pop(t, l14 + 1.5); ctx.save(); ctx.translate(700, 860); ctx.scale(k, k); shape(ctx, ellipse(0, 0, 70, 70, 30), { fill: C.white, line: 5, seed: 892, grain: 0 }); ink(ctx, [[-44, -44], [44, 44]], 10, { seed: 893, color: C.tomato, taper: false }); ctx.restore(); }
  tag(ctx, t, l14 + 0.4, 'รูปถ่ายใบหนึ่ง คว่ำไว้', 'a photo, face down', 80, 230, { px: 44, star: GOLD });
  return { focus: [700, 1000] };
}
// ------------------------------------------------------------------ 5. the rumour and the shove: lines 15–19
function sGossip(ctx, t, s) {
  const l15 = lt(15), l16 = lt(16);
  bg(ctx, tint(C.leaf, 0.5)); floor(ctx, C.oat, 1420);
  shape(ctx, ellipse(540, 1260, 190, 50, 30), { fill: C.grey, line: 5, seed: 900, grain: 0.3 }); shape(ctx, rect(350, 1260, 380, 160), { fill: C.grey, line: 5, seed: 901, grain: 0.35 });
  ink(ctx, [[380, 1260], [380, 900], [700, 900], [700, 1260]], 8, { seed: 902, color: C.teak, taper: false });
  vill(ctx, t, 3, { x: 220, y: 1420, dir: 1, face: 'talk', look2: [8, 0], armF: { a1: 2.3, a2: -1.3 } });
  vill(ctx, t, 1, { x: 860, y: 1420, dir: -1, look2: [-8, 0], hunch: 0.4 });
  // the boy behind a big jar
  boy(ctx, t, { x: 560, y: 1420, s: 0.8, dir: 1, look2: [-10, 0] });
  shape(ctx, spline([[440, 1420], [420, 1300], [470, 1200], [640, 1200], [690, 1300], [670, 1420]], true, 6), { fill: C.brick, line: 5, seed: 903, grain: 0.35 });
  const k = pop(t, l15 + 0.6);
  if (t > l15 + 0.6) { balloon(ctx, 540, 520, 640 * k, 380 * k, 'cloud', { col: C.cream, tx: 300, ty: 800 });
    if (k > 0.9) { ctx.save(); ctx.globalAlpha = 0.85; drawPerson(ctx, { look: { ...GPA, shirt: C.ink, shirtD: C.ink, pants: C.ink, cloth: C.ink }, x: 470, y: 690, s: 0.55, armF: { a1: -1.2, a2: -1.6 }, shadow: false, seed: 2 }, t); ctx.restore();
      ink(ctx, [[580, 680], [700, 660]], 30, { seed: 904, color: C.greyD, taper: false }); shape(ctx, ellipse(720, 650, 26, 26, 14), { fill: C.greyD, line: 3, seed: 905, grain: 0 }); } }
  if (t > l16) tag(ctx, t, l16 + 0.4, 'หน้าตาแบบนั้น จะเป็นคนดีได้ยังไง', 'with a face like that?', 540, 230, { px: 40, star: C.tomato, align: 'center' });
  return { focus: [540, 800] };
}
function sNight(ctx, t, s) {
  const l17 = lt(17), l18 = lt(18), l19 = lt(19);
  bg(ctx, C.indigoD);
  shape(ctx, rrect(120, 240, 260, 320, 8), { fill: C.indigo, line: 5, seed: 910, grain: 0.2 }); shape(ctx, ellipse(250, 370, 50, 50, 24), { fill: C.cream, line: 0, off: [0, 0], grain: 0.2 });
  glow(ctx, 250, 370, 600, C.blueL, 0.12);
  shape(ctx, rect(80, 1180, 920, 110), { fill: C.teak, line: 5, seed: 911, grain: 0.3 }); floor(ctx, C.indigo, 1420);
  const shove = t > l18, gone = t > l19 + 0.6;
  const B = { x: 700, y: 1180 + 236 * 0.85, s: 0.85, legs: false, dir: -1, look2: [-10, -6], armF: shove && t < l18 + 1.4 ? SHOVE : undefined };
  shape(ctx, rrect(440, 1110, 520, 90, 30), { fill: C.blueD, line: 4.4, seed: 912, grain: 0.3 });
  boy(ctx, t, B);
  if (!gone) {
    const back = shove ? ss(seg(t, l18, l18 + 0.5)) * 70 + ss(seg(t, l19 + 0.2, l19 + 0.6)) * -200 : 0;
    const G = { x: 380 - back, y: 1420, dir: 1, look2: [8, 8], blink: 0, armF: !shove ? { a1: 0.5 - ss(seg(t, l17, l17 + 1.5)) * 0.4, a2: -0.2 } : t > l19 ? undefined : { a1: 0.2, a2: 0 }, hunch: t > l19 ? 0.8 : 0.3 };
    gpa(ctx, t, G);
  } else { shape(ctx, rect(-20, 600, 100, 820), { fill: C.lemon, line: 0, off: [0, 0], grain: 0.3, alpha: 0.3 }); }
  if (shove) { const k = pop(t, l18 + 0.2); balloon(ctx, 720, 560, 520 * k, 240 * k, 'jag', { col: C.tomato, tx: 700, ty: 760, lines: k > 0.9 ? [{ s: '"อย่ามายุ่ง', dy: -10, font: '600 50px Mitr', fill: C.white }, { s: 'ไอ้ยักษ์!"', dy: 48, font: '600 50px Mitr', fill: C.white }] : [] }); }
  if (t > l19 + 0.2) tag(ctx, t, l19 + 0.2, 'ตาเงียบ', 'he went quiet', 540, 230, { px: 46, star: C.blueL, align: 'center' });
  return { focus: [560, 1000] };
}
// ------------------------------------------------------------------ 6. the photo: lines 20–23
function sPhoto(ctx, t, s) {
  const l20 = lt(20), l21 = lt(21), l22 = lt(22), l23 = lt(23);
  if (t < l21) {
    house(ctx, t, { mirX: 80 });
    cabinet(ctx, 540, 1400, t, ss(seg(t, l20 + 0.4, l20 + 1.4)), t > l20 + 2.4 ? 'none' : 'down');
    if (t > l20 + 1.6) { drawHand(ctx, 470, 1090, -0.3, 'open', 1, 1.2, C.skin); drawHand(ctx, 610, 1090, Math.PI + 0.3, 'open', -1, 1.2, C.skin); }
    tag(ctx, t, l20 + 0.4, 'แอบพลิกรูป', 'I turned it over', 80, 230, { px: 44, star: GOLD });
    return { focus: [540, 1000] };
  }
  bg(ctx, shade(C.teak, 0.35)); glow(ctx, 540, 900, 700, C.lemon, 0.2);
  const flip = ss(seg(t, l23, l23 + 0.6)), sx = Math.abs(Math.cos(flip * Math.PI)), side = flip < 0.5 ? 'front' : 'back';
  const z = lerp(0.85, 1, ss(seg(t, l21, l21 + 3)));
  ctx.save(); ctx.translate(540, 900); ctx.scale(sx * z, z); ctx.translate(-540, -900);
  photo(ctx, 540, 900, 760, 940, t, side);
  ctx.restore();
  if (t > l21 + 0.8 && t < l23) { const a = t < l22 ? [430, 1040, 'ทารก = หน้ายักษ์', 'the baby: a giant mask'] : [480, 560, 'คนอุ้ม = หน้ายิ้ม', 'the man holding him: a smile']; tag(ctx, t, t < l22 ? l21 + 0.8 : l22 + 0.4, a[2], a[3], 540, 230, { px: 44, star: GOLD, align: 'center' }); }
  return { focus: [540, 900] };
}
// ------------------------------------------------------------------ 7. the flip: lines 24–29
function sSwap(ctx, t, s) {
  const l24 = lt(24), l25 = lt(25);
  bg(ctx, C.oat); sun(ctx, 540, 900, 1200, t, C.cream, 0.3);
  header(ctx, t, l24, 'หน้ายักษ์เป็นของผม', 'THE GIANT FACE WAS MINE', 230);
  const m = ss(seg(t, l24 + 0.6, l24 + 2.4));
  const G = { ...GPA, mask: { kind: m > 0.5 ? 'giant' : 'smile' } }, B = { ...BOY, mask: { kind: m > 0.5 ? 'smile' : 'giant' } };
  drawPerson(ctx, { look: G, x: 330, y: 1420, s: 1.25, dir: 1, look2: [8, 4], hunch: 0.2, seed: 2, eyesSmile: t > l25 }, t);
  drawPerson(ctx, { look: { ...B, hair: 'none' }, x: 760, y: 1420, s: 0.9, dir: -1, legs: true, seed: 4 }, t);
  if (m > 0.05 && m < 0.95) { [0, 1].forEach(j => { const a = j ? m : 1 - m; ink(ctx, spline([[330, 820], [540, 600 - j * 60], [760, 960]], false, 6), 3, { seed: 950 + j, color: GOLD, alpha: 0.6 }); }); star(ctx, lerp(330, 760, m), 700 - Math.sin(m * Math.PI) * 120, 40, { n: 8, inner: 0.5, fill: C.white, off: [0, 0] }); }
  if (t > l25) tag(ctx, t, l25 + 0.3, 'เพื่อให้ผมเป็นเด็กที่ทุกคนรัก', 'so I could be a child everyone loved', 540, 400, { px: 40, star: C.pink, align: 'center' });
  return { focus: [540, 900] };
}
function sFlip(ctx, t, s) {
  const l26 = lt(26), l27 = lt(27), l28 = lt(28), l29 = lt(29);
  bg(ctx, C.oat);
  header(ctx, t, l26 - 0.4, 'ทุกอย่างมีความหมาย', 'EVERY CLUE FLIPS', 170);
  const mini = (c, o) => drawPerson(c, { look: GPA, s: 0.34, shadow: false, seed: 2, ...o }, t);
  const cards = [
    [l26 + 0.2, 430, c => { bg(c, C.teak); shape(c, rect(-120, -110, 140, 190), { fill: tint(C.teak, 0.35), line: 0, off: [0, 0], grain: 0.4 }); caption2(c, 'ไม่มีกระจก', 'no mirrors', 210, 10, { px: 44, fill: C.cream, fillE: C.cream }); },
                     c => { bg(c, tint(C.blueL, 0.5)); shape(c, ellipse(-200, 130, 160, 30, 24), { fill: C.blueD, line: 3, seed: 960, grain: 0.2 }); mini(c, { x: -200, y: 120, dir: -1, look2: [-10, 6], hunch: 0.6 }); caption2(c, 'ไม่อยากเห็นหน้าที่ทุกคนกลัว', "he didn't want to see it", 140, 10, { px: 36 }); }],
    [l27 + 0.2, 790, c => { bg(c, tint(C.lemon, 0.5)); caption2(c, '"ยังยิ้มอยู่ ดีแล้ว"', '"still smiling, good"', 0, 10, { px: 48 }); },
                     c => { bg(c, tint(C.lemon, 0.5)); mini(c, { x: -220, y: 140, dir: 1, tears: true, look2: [8, 6], armF: { a1: -0.55, a2: -0.25 } }); drawPerson(c, { look: BOY, x: -110, y: 140, s: 0.26, dir: -1, shadow: false, seed: 4 }, t); caption2(c, 'ดูว่ารอยยิ้มของตา ยังอยู่ดี', 'checking his smile was all right', 140, 10, { px: 34 }); }],
    [l28 + 0.2, 1150, c => { bg(c, C.cream); c.save(); c.globalAlpha = 0.85; mini(c, { x: -200, y: 140, look: { ...GPA, shirt: C.ink, shirtD: C.ink, pants: C.ink, cloth: C.ink }, armF: { a1: -1.2, a2: -1.6 } }); c.restore(); caption2(c, 'ตีคนจนเลือดออก?', 'he beat a man?', 140, 10, { px: 42 }); },
                     c => { bg(c, C.cream); drawPerson(c, { look: VILL[0], x: -330, y: 140, s: 0.3, dir: 1, hunch: 1, shadow: false, seed: 11 }, t); mini(c, { x: -210, y: 140, dir: 1, armF: { a1: -0.1, a2: 0 }, armB: { a1: 3.2, a2: 0 } }); drawPerson(c, { look: VILL[3], x: -90, y: 140, s: 0.32, dir: -1, headTilt: 0.3, shadow: false, seed: 13 }, t); caption2(c, 'ตาเข้าไปห้ามคนเมา', 'he stopped a drunk man', 160, 10, { px: 38 }); }],
  ];
  cards.forEach(([tf, y, fr, bk], i) => { if (t < tf - 0.8) return; const k = pop(t, tf - 0.8); ctx.save(); ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y); flipCard(ctx, t, tf, 540, y, 900, 330, fr, bk, { seed: i, frontBg: C.cream, backBg: C.cream }); ctx.restore(); });
  if (t > l29) tag(ctx, t, l29 + 0.3, 'ทุกคนเห็นแค่หน้ายักษ์', 'everyone only saw the giant face', 540, 1350, { px: 40, star: C.tomato, align: 'center' });
  return { focus: [540, 790] };
}
// ------------------------------------------------------------------ 8. the hug at sunset: lines 30–32
function sSunset(ctx, t, s) {
  const l30 = lt(30), l32 = lt(32);
  ricefield(ctx, t);
  const run = ss(seg(t, l30 + 0.3, l30 + 2.0)), hug = run >= 1;
  bike(ctx, 860, 1440, 0.85);
  gpa(ctx, t, { x: 620, y: 1440, dir: -1, look2: [-6, 8], armF: hug ? { a1: 0.45, a2: 0.35 } : undefined, eyesSmile: t > l32 + 0.8, blink: hug ? 0 : blinkAt(t, 3.4) });
  boy(ctx, t, { x: lerp(-60, 500, run), y: 1440, dir: 1, walk: hug ? null : walkPh(t, 0, 3), armF: hug ? HUG : undefined, armB: hug ? { a1: 0.5, a2: -0.2 } : undefined, eyesSmile: hug });
  if (t > l32) tag(ctx, t, l32 + 0.3, 'เป็นของตามาตั้งแต่แรก', 'his all along', 540, 230, { px: 46, star: GOLD, align: 'center' });
  return { focus: [560, 1000] };
}
// ------------------------------------------------------------------ 9. the psychology: lines 33–36
function halo(ctx, x, y, kind, t) {
  if (kind === 'halo') { ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.3); shape(ctx, ellipse(0, 0, 70, 70, 30), { fill: 'rgba(0,0,0,0)', line: 10, seed: 970, grain: 0 }); ctx.restore(); ink(ctx, spline([[x - 70, y], [x, y - 20], [x + 70, y], [x, y + 20]], true, 6), 8, { seed: 971, color: GOLD }); }
  else [-1, 1].forEach((d, i) => shape(ctx, [[x + d * 30, y + 40], [x + d * 70, y - 30], [x + d * 50, y + 50]], { fill: C.tomato, line: 3.4, seed: 972 + i, grain: 0.1 }));
}
function sPsych(ctx, t, s) {
  const l33 = lt(33), l34 = lt(34), l35 = lt(35), l36 = lt(36);
  bg(ctx, C.cream);
  if (t < l34) { header(ctx, t, l33, 'เราไม่มีหน้ากาก แต่มีหน้าตา', 'NO MASKS, BUT FACES', 230);
    drawPerson(ctx, { look: { head: 'round', hair: 'short', shirt: C.blueL, shirtD: C.blue, pants: C.navy }, x: 540, y: 1420, s: 1.3, face: 'smile', blink: blinkAt(t, 3), seed: 50 }, t);
    return { focus: [540, 900] }; }
  if (t < l35) { conceptCard(ctx, t, l34 + 0.2, ['ปรากฏการณ์', 'ฮาโลและฮอร์น'], ['THE HALO AND', 'HORNS EFFECT'], GOLD); return { focus: [540, 900] }; }
  header(ctx, t, l35, 'หน้าตาเดียว ตัดสินไปหมด', 'ONE TRAIT COLOURS THE REST', 230);
  const P = { head: 'round', hair: 'short', shirt: C.cream, shirtD: C.oat, pants: C.navy };
  [[300, 'halo', l35 + 0.4, '✓', C.leaf, 'smile'], [780, 'horns', l36 + 0.2, '✗', C.tomato, 'flat']].forEach(([x, kind, tk, mark, col, face], i) => {
    if (t < tk - 0.3) return;
    drawPerson(ctx, { look: { ...P, cheeks: kind === 'halo' }, x, y: 1200, s: 1.0, face, look2: [0, 0], blink: blinkAt(t, 3, i), seed: 51 }, t);
    halo(ctx, x, kind === 'halo' ? 600 : 650, kind, t);
    shape(ctx, rrect(x - 130, 1260, 260, 200, 10), { fill: C.white, line: 4, seed: 975 + i, grain: 0.1 });
    for (let r = 0; r < 4; r++) ink(ctx, [[x - 100, 1300 + r * 36], [x + 80 - r * 20, 1300 + r * 36]], 4, { seed: 977 + r, alpha: 0.4, taper: false });
    const k = pop(t, tk + 0.4); if (t > tk + 0.4) { ctx.save(); ctx.translate(x + 90, 1420); ctx.scale(k, k); shape(ctx, ellipse(0, 0, 52, 52, 24), { fill: col, line: 4, seed: 980 + i, grain: 0.1 }); text(ctx, mark, 0, 22, { font: '600 64px Mitr', fill: C.white, align: 'center' }); ctx.restore(); }
  });
  return { focus: [540, 900] };
}
// ------------------------------------------------------------------ 10. three things + final: lines 37–41
function sTips(ctx, t, s) {
  const big = (f, k = 1.45) => (c, tt, kk) => { c.save(); c.scale(k, k); f(c, tt, kk); c.restore(); };
  return listCard(ctx, t, s, { th: 'ชอบหรือไม่ชอบใครแรกเห็น ลองทำ 3 อย่าง', en: 'TRY THREE THINGS', bg: C.oat, rows: [
    [lt(38), 'แยกหน้าตา ออกจากสิ่งที่เขาทำจริงๆ', 'looks ≠ actions', big((c, tt, k) => { shape(c, rrect(-60, -40, 54, 80, 8), { fill: C.pink, line: 3.4, seed: 990, grain: 0.1 }); shape(c, rrect(6, -40, 54, 80, 8), { fill: C.leaf, line: 3.4, seed: 991, grain: 0.1 }); ink(c, [[0, -60], [0, 60]], 4, { seed: 992, taper: false, alpha: k > 0.3 ? 1 : 0 }); })],
    [lt(39), 'เห็นเอง หรือแค่ได้ยินมา?', 'did I see it, or hear it?', big((c, tt, k) => { shape(c, ellipse(-30, 0, 30, 18, 20), { fill: C.white, line: 3.4, seed: 993, grain: 0 }); shape(c, ellipse(-30, 0, 9, 9, 12), { fill: C.ink, line: 0, off: [0, 0], grain: 0 }); shape(c, spline([[24, -26], [50, -30], [56, 0], [40, 24], [26, 10]], false, 5), { fill: C.skin, line: 3.4, seed: 994, grain: 0 }); text(c, '?', 0, -36, { font: '34px Slab', fill: C.tomato, align: 'center' }); })],
    [lt(40), 'ให้เวลาเขา มากกว่าความประทับใจแรก', 'more time than a first impression', big((c, tt, k) => { shape(c, [[-30, -46], [30, -46], [0, 0], [30, 46], [-30, 46], [0, 0]], { fill: C.cream, line: 3.4, seed: 995, grain: 0 }); shape(c, [[-20 * (1 - k), -36 + 36 * k], [20 * (1 - k), -36 + 36 * k], [0, 0]], { fill: GOLD, line: 0, off: [0, 0], grain: 0 }); shape(c, [[-24 * k, 40], [24 * k, 40], [0, 40 - 30 * k]], { fill: GOLD, line: 0, off: [0, 0], grain: 0 }); })],
  ] });
}
function sFinal(ctx, t, s) {
  market(ctx, t, 300 + T2(t) * 6);
  [[120, 2, 1], [960, 3, -1]].forEach(([x, i, d]) => vill(ctx, t, i, { x, y: 1420, dir: d, look2: [-d * 8, 0], headTilt: Math.sin(t * 2 + i) * 0.06 }));
  gpa(ctx, t, { x: 420, y: 1420, dir: 1, look2: [8, 6], eyesSmile: true, armB: { a1: 1.3, a2: 0.1 } });
  boy(ctx, t, { look: BOYB, x: 640, y: 1420, dir: -1, look2: [-8, -10], eyesSmile: true, armB: { a1: 1.8, a2: -0.1 } });
  return { focus: [530, 1060] };
}

// ------------------------------------------------------------------ timeline + sound events
const SHOTS = [['hook', 0, 'none'], ['giant', 2, 'wipe'], ['rules', 4, 'iris'], ['bus', 9, 'wipe'], ['scared', 10, 'cut'], ['leader', 11, 'wipe'],
  ['house', 12, 'iris'], ['gossip', 15, 'wipe'], ['night', 17, 'iris'], ['photo', 20, 'iris'], ['swap', 24, 'cut'], ['flip', 26, 'wipeUp'],
  ['sunset', 30, 'iris'], ['psych', 33, 'wipe'], ['tips', 37, 'wipeUp'], ['final', 41, 'iris']];
const FN = { hook: sHook, giant: sGiant, rules: sRules, bus: sBus, scared: sScared, leader: sLeader, house: sHouse, gossip: sGossip, night: sNight, photo: sPhoto, swap: sSwap, flip: sFlip, sunset: sSunset, psych: sPsych, tips: sTips, final: sFinal };
function cues(ev) {
  ev(lt(1) + 0.2, 'giggle', { gain: 0.4 }); ev(lt(1) + 1.2, 'pop', { gain: 0.4 });
  for (let k = 0; k < 6; k++) ev(lt(2) + k * 0.55, 'step', { gain: 0.35 }); ev(lt(2) + 0.6, 'whoosh_soft', { gain: 0.4 }); ev(lt(3) + 0.2, 'thump_card');
  [5, 6, 7].forEach(i => { ev(lt(i) - 0.1, 'stamp'); ev(lt(i) + 0.1, 'thump_card', { gain: 0.6 }); }); ev(lt(7) + 1.0, 'shimmer', { gain: 0.5 }); ev(lt(8) + 0.2, 'pop', { gain: 0.5 });
  ev(lt(9) + 0.2, 'bus'); ev(lt(9) + 2.5, 'whoosh_soft', { gain: 0.4 });
  ev(lt(10) + 0.3, 'thump_card', { gain: 0.5 }); for (let k = 0; k < 6; k++) ev(lt(10) + 0.6 + k * 0.3, 'step', { gain: 0.3 });
  ev(lt(11) + 1.2, 'pin'); ev(lt(11) + 1.3, 'shimmer', { gain: 0.5 });
  ev(lt(12) + 0.3, 'chime_soft', { gain: 0.5 }); ev(lt(13) + 1.0, 'pop', { gain: 0.4 }); ev(lt(14) + 0.3, 'lock'); ev(lt(14) + 1.5, 'stamp', { gain: 0.6 });
  ev(lt(15) + 0.6, 'pop', { gain: 0.5 }); ev(lt(17) + 0.4, 'rustle', { gain: 0.4 }); ev(lt(18) + 0.1, 'thump_card'); ev(lt(18) + 0.2, 'pop');
  for (let k = 0; k < 3; k++) ev(lt(19) + 0.3 + k * 0.5, 'step', { gain: 0.3 }); ev(lt(19) + 1.6, 'door', { gain: 0.5 });
  ev(lt(20) + 0.4, 'creak'); ev(lt(21), 'shimmer'); ev(lt(23), 'flip');
  ev(lt(24) + 0.6, 'whoosh_soft'); ev(lt(24) + 1.5, 'shimmer');
  [26, 27, 28].forEach(i => { ev(lt(i) - 0.6, 'pop', { gain: 0.4 }); ev(lt(i) + 0.2, 'flip'); });
  for (let k = 0; k < 6; k++) ev(lt(30) + 0.3 + k * 0.28, 'step', { gain: 0.35 }); ev(lt(30) + 2.0, 'rustle', { gain: 0.5 }); ev(lt(32) + 0.8, 'chime_soft');
  ev(lt(34) + 0.2, 'stamp'); ev(lt(35) + 0.8, 'ding', { gain: 0.5 }); ev(lt(36) + 0.6, 'buzz', { gain: 0.4 });
  [38, 39, 40].forEach(i => { ev(lt(i) - 0.1, 'stamp'); ev(lt(i) + 0.1, 'thump_card', { gain: 0.6 }); });
}
const F = makeFilm({ shots: SHOTS, FN, accent: GOLD, events: cues, endFocus: [530, 1060] });
export const setup = F.setup, DUR = F.DUR, renderFilm = F.renderFilm, texts = F.texts, events = F.events;
