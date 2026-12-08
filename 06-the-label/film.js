// ป้ายบนหลังน้อง / The Label on Her Back — Mid-century Cartoon, 1080x1920.
// Every shot is drawn from line times (lt(i)), so the film re-times itself to the recorded narration.
import { shape, ink, plane, ellipse, rect, rrect, spline, star, sparkle, text, fit, hash, clamp, lerp, seg, ss, eo, back, TAU } from './engine/toon.js';
import { C, drawPerson, drawHand, phone, balloon, clock } from './engine/figure.js';
import { W, H, S, makeFilm, lt, pop, T2, blinkAt, walkPh, cam, bg, floor, wall, sun, clip, callout, tag, header, listCard, conceptCard,
  flipCard, caption2, tint, shade, mix, sitLegs, bubble, tableTop, popText, glow } from './engine/series.js';

// ------------------------------------------------------------------ cast
const BRO = { head: 'long', hair: 'messy', shirt: C.white, shirtD: '#DCD3C2', shorts: C.schoolNavy, collar: C.white };
const MINT = { head: 'round', hair: 'pigtails', clip: C.lemon, shirt: C.white, shirtD: '#DCD3C2', skirt: C.schoolNavy, skirtD: C.navyD, collar: C.white, bag: true, bagD: C.mintD };
const GPA = { head: 'long', hair: 'grey', moustache: C.white, cardigan: C.kraft, cardiganD: C.kraftD, shirt: C.cream, pants: '#5A4A40', wrinkles: true, browCol: C.greyD };
const FIX = { head: 'round', hair: 'fringe', hairCol: C.white, glasses: true, shirt: C.cream, apron: C.blueL, apronD: C.blueD, pants: '#5A4A40', wrinkles: true };
const bro = (ctx, t, o) => drawPerson(ctx, { look: BRO, s: 1.2, blink: blinkAt(t, 3.1), ...o }, t);
const mint = (ctx, t, o) => drawPerson(ctx, { look: { ...MINT, ...(o.lk || {}) }, s: 1.0, blink: blinkAt(t, 2.8, 1), seed: 2, ...o }, t);
const BRASS = '#C9A34A', BRASSD = '#9C7A2A', TAPE = C.lemon;
const REACH = { a1: 0.15, a2: -0.05 }, REACH_B = { a1: 0.5, a2: 0.0 }, CHEST = { a1: 1.7, a2: -0.3 };

// ------------------------------------------------------------------ the motif: a paper label held on with lemon tape
function label(ctx, t, x, y, w, h, th, en, o = {}) {
  const k = o.k ?? 1; if (k <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot || 0) + Math.sin(T2(t) * 2.6 + (o.ph || 0)) * 0.025); ctx.scale(k, k);
  shape(ctx, rrect(-w / 2, -h / 2, w, h, 8), { fill: o.fill || C.paper, line: Math.max(2.6, Math.min(5, w / 60)), seed: 600 + (o.seed || 0), grain: 0.2, off: [5, 4] });
  [[-w / 2 + 6, -h / 2], [w / 2 - 6, -h / 2]].forEach(([tx, ty], i) => { ctx.save(); ctx.translate(tx, ty); ctx.rotate(i ? 0.6 : -0.6); shape(ctx, rect(-w * 0.09, -h * 0.07, w * 0.18, h * 0.14), { fill: TAPE, line: 0, off: [0, 0], grain: 0.2, alpha: 0.9 }); ctx.restore(); });
  const ft = fit(ctx, th, '600 {px}px Mitr', h * (en ? 0.42 : 0.55), w * 0.84, 1, 10);
  text(ctx, ft.lines[0], 0, en ? h * 0.08 : ft.px * 0.36, { font: ft.font, fill: o.ink || C.ink, align: 'center' });
  if (en) text(ctx, en, 0, h * 0.34, { font: `${Math.round(h * 0.17)}px Slab`, fill: o.inkE || C.tomatoD, align: 'center', track: 2 });
  ctx.restore();
}
// a label stuck on someone's back: drawn BEFORE the person, so it sticks out behind them as it grows
function backLabel(ctx, t, p, size, th, en, o = {}) {
  const s = p.s ?? 1, d = p.dir ?? 1;
  const w = 150 * size * s, h = 96 * size * s;
  label(ctx, t, p.x - d * (40 + 22 * size) * s, p.y - (320 + 10 * size) * s, w, h, th, en, { rot: -d * 0.08, ...o });
}
function pocketWatch(ctx, t, x, y, r, o = {}) {
  ink(ctx, spline([[x, y - r - 30], [x - r * 0.4, y - r - 110], [x - r * 1.2, y - r - 80]], false, 6), 4, { seed: 610, color: BRASSD, taper: false });
  shape(ctx, rrect(x - r * 0.18, y - r - 34, r * 0.36, 34, 6), { fill: BRASS, line: 3.6, seed: 611, grain: 0.2 });
  shape(ctx, ellipse(x, y - r - 40, r * 0.16, r * 0.12, 16), { fill: BRASS, line: 3, seed: 612, grain: 0.2 });
  const sec = o.ticking ? Math.floor(t) % 60 : null;
  clock(ctx, x, y, r, o.hh ?? 3, o.mm ?? 15, { rim: BRASS, face: o.dull ? '#D9CFB8' : C.cream, sec });
  if (o.shine) for (let i = 0; i < 6; i++) { const a = i * TAU / 6 + t * 0.4; sparkle(ctx, x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 1.5, 14 * o.shine, { fill: i % 2 ? C.cream : C.lemon, rot: t + i }); }
}
function kraftBox(ctx, x, y, s = 1, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, rrect(-70, -60, 140, 70, 6), { fill: C.kraft, line: 4, seed: 620, grain: 0.35, shade: [{ pts: rect(30, -70, 50, 90), color: C.kraftD, alpha: 0.6 }] });
  ctx.save(); ctx.translate(-74, -60); ctx.rotate(-open * 1.9); shape(ctx, rrect(0, -20, 148, 24, 6), { fill: tint(C.kraft, 0.15), line: 4, seed: 621, grain: 0.3 }); ctx.restore();
  ink(ctx, [[0, -60], [0, 10]], 6, { seed: 622, color: C.tomato, taper: false, alpha: open > 0.1 ? 0 : 1 });
  ctx.restore();
}
function pig(ctx, x, y, s = 1, coins = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  shape(ctx, ellipse(0, 0, 80, 60, 30), { fill: C.pink, line: 4, seed: 630, grain: 0.3 });
  shape(ctx, ellipse(78, -4, 20, 22, 16), { fill: C.pinkD, line: 3.4, seed: 631, grain: 0.2 });
  [[-40, 50], [30, 50]].forEach(([lx, ly], i) => shape(ctx, rect(lx, ly - 10, 22, 30), { fill: C.pinkD, line: 3, seed: 632 + i, grain: 0.2 }));
  ink(ctx, [[-20, -58], [20, -58]], 5, { seed: 634, taper: false }); shape(ctx, ellipse(40, -18, 5, 6, 8), { fill: C.ink, line: 0, off: [0, 0], grain: 0 });
  for (let i = 0; i < coins; i++) shape(ctx, ellipse(-60 + i * 30, 90, 18, 8, 14), { fill: C.gold, line: 2.6, seed: 635 + i, grain: 0.2 });
  ctx.restore();
}
function hand2(ctx, x, y, s = 1, oily = false) { // a hand seen from above, fingertips blackened with oil
  drawHand(ctx, x, y, -Math.PI / 2, 'open', 1, s, C.skin);
  if (oily) [[-0.62, 25], [0, 25], [0.62, 25]].forEach(([r, d], i) => shape(ctx, ellipse(x + Math.sin(r) * 37 * s, y - Math.cos(r) * 37 * s, 7 * s, 6 * s, 12), { fill: '#2A2520', line: 0, off: [0, 0], grain: 0.3 }));
}
function board(ctx, x, y, w, h) { // the detective cork board
  shape(ctx, rrect(x, y, w, h, 10), { fill: C.kraft, line: 5, seed: 640, grain: 0.5, off: [7, 6], shade: [{ pts: rect(x + w - 80, y - 10, 100, h + 20), color: C.kraftD, alpha: 0.5 }] });
  for (let i = 0; i < 40; i++) shape(ctx, ellipse(x + 20 + hash(i, 2) * (w - 40), y + 20 + hash(i, 3) * (h - 40), 3, 3, 6), { fill: C.kraftD, line: 0, off: [0, 0], grain: 0, alpha: 0.6 });
}
function pin(ctx, x, y) { shape(ctx, ellipse(x, y, 11, 11, 14), { fill: C.tomato, line: 3, seed: 645, grain: 0.1 }); }
function clueCard(ctx, t, t0, x, y, w, h, draw, o = {}) {
  const k = pop(t, t0, 0.3); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(k, k);
  shape(ctx, rrect(-w / 2, -h / 2, w, h, 8), { fill: o.fill || C.cream, line: 4, seed: 650 + (o.seed || 0), grain: 0.2, off: [5, 4] });
  clip(ctx, -w / 2 + 6, -h / 2 + 6, w - 12, h - 12, () => draw(ctx));
  pin(ctx, 0, -h / 2 + 8);
  ctx.restore();
}
// ------------------------------------------------------------------ places
function street(ctx, t, pan = 0) {
  bg(ctx, tint(C.mint, 0.45));
  for (let i = 0; i < 7; i++) {
    const x = -200 + i * 260 - pan % 260, c = [C.cream, tint(C.mint, 0.2), C.oat, tint(C.lemon, 0.5)][i % 4];
    shape(ctx, rect(x, 420 + hash(i, 1) * 80, 240, 1000), { fill: c, line: 4.4, seed: 700 + i, grain: 0.3 });
    shape(ctx, rect(x + 40, 560 + hash(i, 1) * 80, 70, 90), { fill: C.mintD, line: 3.4, seed: 710 + i, grain: 0.2 });
    shape(ctx, rect(x + 140, 560 + hash(i, 1) * 80, 70, 90), { fill: C.mintD, line: 3.4, seed: 720 + i, grain: 0.2 });
    shape(ctx, rect(x + 90, 1120, 70, 300), { fill: shade(c, 0.3), line: 3.6, seed: 730 + i, grain: 0.2 });
  }
  floor(ctx, C.mint, 1420);
}
function kitchen(ctx, t) {
  wall(ctx, C.mint, 0.5);
  for (let i = 0; i < 10; i++) ink(ctx, [[i * 120, 0], [i * 120, 900]], 2, { seed: 740 + i, color: C.mintD, alpha: 0.25 });
  shape(ctx, rrect(380, 220, 320, 260, 8), { fill: tint(C.lemon, 0.5), line: 5, seed: 750, grain: 0.2 }); ink(ctx, [[540, 220], [540, 480]], 4, { seed: 751 });
}
function living(ctx, t, o = {}) {
  wall(ctx, o.night ? C.navy : C.lemon, o.night ? 0.1 : 0.6);
  shape(ctx, rrect(90, 260, 260, 320, 8), { fill: o.night ? C.navyD : C.cream, line: 4.6, seed: 760, grain: 0.2 });   // a framed photo of Grandpa
  if (!o.night) clip(ctx, 94, 264, 252, 312, () => { bg(ctx, tint(C.lemon, 0.4)); drawPerson(ctx, { look: GPA, x: 220, y: 700, s: 0.5, legs: false, face: 'smile', blink: 0 }, t); });
  floor(ctx, o.night ? C.navy : C.kraft, 1420);
}
// ------------------------------------------------------------------ 1. hook: lines 0–3
const PASSERS = [[C.tomato, 'ขี้เกียจ', 'LAZY'], [C.teal, 'เก่ง', 'SMART'], [C.plumL, 'ใจดี', 'KIND']];
function sHook(ctx, t, s) {
  const l0 = lt(0);
  street(ctx, t, T2(t) * 30);
  PASSERS.forEach(([col, th, en], i) => {
    const x = ((T2(t) * 70 + i * 380) % 1400) - 160, p = { look: { head: ['oval', 'square', 'heart'][i], hair: ['short', 'grey', 'bob'][i], shirt: col, shirtD: shade(col, 0.3), pants: '#4C4339' }, x, y: 1420 - i * 10, s: 0.95, dir: 1, walk: walkPh(t, i * 0.6), blink: blinkAt(t, 2.9, i), seed: 10 + i };
    backLabel(ctx, t, p, 1.5, th, en, { k: pop(t, l0 + 0.6 + i * 0.5), seed: i, ph: i });
    drawPerson(ctx, p, t);
  });
  return { focus: [540, 1000] };
}
function sHouse(ctx, t, s) {
  const l2 = lt(2), l3 = lt(3);
  if (t < l3) {
    kitchen(ctx, t); floor(ctx, C.mint, 1420);
    const p = { look: MINT, x: lerp(640, 420, ss(seg(t, l2, l2 + 3.5))), y: 1420, s: 1.05, dir: -1, walk: walkPh(t), hunch: 0.6, blink: 1, face: 'sad' };
    backLabel(ctx, t, p, 3.4, 'ขี้ขโมย', 'THIEF', { k: pop(t, l2 + 0.6, 0.4), seed: 9 });
    mint(ctx, t, p);
    return { focus: [540, 900] };
  }
  // the doorway: the brother, a roll of lemon tape in his hand
  wall(ctx, C.mint, 0.45);
  shape(ctx, rect(260, 260, 560, 1200), { fill: shade(C.mint, 0.5), line: 6, seed: 770, grain: 0.3 });
  floor(ctx, C.mint, 1420);
  bro(ctx, t, { x: 540, y: 1460, s: 1.6, face: 'sad', look2: [4, 10], headTilt: 0.12, armF: { a1: 1.9, a2: -0.6 }, hold: { hand: 'F', draw: (c, x, y) => { shape(c, ellipse(x + 10, y - 16, 34, 34, 24), { fill: TAPE, line: 4, seed: 771, grain: 0.2 }); shape(c, ellipse(x + 10, y - 16, 14, 14, 16), { fill: tint(C.mint, 0.3), line: 3, seed: 772, grain: 0 }); } } });
  tag(ctx, t, l3 + 0.4, 'คนแปะ คือผม', 'I stuck it there', 80, 230, { px: 48, star: TAPE });
  return { focus: [540, 760] };
}
// ------------------------------------------------------------------ 2. rules: lines 4–8
function sRules(ctx, t, s) {
  return listCard(ctx, t, s, { th: 'กฎ 3 ข้อ', en: 'THREE RULES', bg: C.oat, rows: [
    [lt(5), 'เชื่อปุ๊บ ป้ายโผล่ปั๊บ', 'believe it: a label appears', (c, tt, k) => { balloon(c, -50, -30, 110 * Math.min(1, k * 3), 80 * Math.min(1, k * 3), 'cloud', { col: C.white }); label(c, tt, lerp(-50, 50, ss(seg(k, 0.3, 0.7))), lerp(-30, 40, ss(seg(k, 0.3, 0.7))), 90, 56, 'ป้าย', '', { k: seg(k, 0.25, 0.35) }); }],
    [lt(6), 'เรื่องที่เข้า ทำป้ายใหญ่ขึ้น เรื่องที่ไม่เข้า ไม่ทำให้เล็กลง', 'fits: it grows. doesn\'t fit: never shrinks', (c, tt, k) => { label(c, tt, 0, -10, 60 + 50 * ss(seg(k, 0.2, 0.5)), 40 + 30 * ss(seg(k, 0.2, 0.5)), 'ป้าย', ''); const b = seg(k, 0.55, 0.9); shape(c, ellipse(80, -60 + Math.abs(Math.sin(b * 6)) * -40 + b * 120, 16, 16, 14), { fill: C.greyD, line: 3, seed: 660, grain: 0.1 }); }],
    [lt(8), 'ป้ายหลุด เมื่อไปถามตรงๆ', 'it falls off when you ask', (c, tt, k) => { bubble(c, -40, -60, '?', Math.min(1, k * 3), { px: 40 }); label(c, tt, 40, 10 + ss(seg(k, 0.4, 0.9)) * 70, 80, 52, 'ป้าย', '', { rot: seg(k, 0.4, 0.9) * 0.9 }); }],
  ] });
}
// ------------------------------------------------------------------ 3. Grandpa's watch: lines 9–12
function shelf(ctx, y) { shape(ctx, rect(140, y, 800, 34), { fill: C.teak, line: 4.4, seed: 780, grain: 0.3 }); }
function sWatch(ctx, t, s) {
  const l9 = lt(9), l10 = lt(10), l11 = lt(11), l12 = lt(12);
  if (t < l10) { // sepia memory: Grandpa gives him the watch
    bg(ctx, tint(C.lemon, 0.55)); sun(ctx, 540, 700, 1200, t, C.cream, 0.5); floor(ctx, tint(C.kraft, 0.3), 1420);
    drawPerson(ctx, { look: GPA, x: 330, y: 1420, s: 1.2, face: 'smile', eyesSmile: true, blink: 0, armF: REACH, hold: { hand: 'F', draw: (c, x, y) => pocketWatch(c, t, x + 40, y - 10, 34, { hh: 10, mm: 10, ticking: true }) } }, t);
    bro(ctx, t, { x: 760, y: 1420, s: 1.05, dir: -1, face: 'wow', look2: [-4, 4] });
    tag(ctx, t, l9 + 0.3, 'ก่อนปู่เสีย', 'before Grandpa died', 80, 230, { px: 44, star: BRASS });
    return { focus: [440, 1000] };
  }
  if (t < l11) { // stopped at 3:15
    bg(ctx, C.oat); shelf(ctx, 1080);
    pocketWatch(ctx, t, 540, 860, 150, { hh: 3, mm: 15, dull: true });
    tag(ctx, t, l10 + 0.6, 'หยุดที่ 3:15', 'stopped at 3:15', 540, 300, { px: 48, star: BRASS, align: 'center' });
    return { focus: [540, 860] };
  }
  if (t < l12) { // little Mint, watch to her ear
    bg(ctx, tint(C.lemon, 0.55)); sun(ctx, 540, 800, 1200, t, C.cream, 0.4); floor(ctx, tint(C.kraft, 0.3), 1420);
    mint(ctx, t, { x: 540, y: 1420, s: 0.85, lk: { headScale: 1.15, skirt: C.tomato, shirt: C.cream, bag: false }, face: 'smile', blink: 1, headTilt: 0.15, armF: { a1: -0.5, a2: -2.7 }, hold: { hand: 'F', draw: (c, x, y) => pocketWatch(c, t, x - 6, y + 6, 22, { hh: 3, mm: 15 }) } });
    [0.5, 1.3, 2.1, 2.9].forEach((d, i) => popText(ctx, t, l11 + d, 'ติ๊ก', 760 + (i % 2) * 60, 720 - i * 30, { font: '600 50px Mitr', fill: C.kraftD }));
    return { focus: [540, 900] };
  }
  bg(ctx, C.oat); shelf(ctx, 1080);
  shape(ctx, ellipse(540, 1078, 120, 14, 24), { fill: '#BFAE90', line: 0, off: [0, 0], grain: 0.6, alpha: 0.7 });
  const k = ss(seg(t, l12 + 0.4, l12 + 1.4));
  drawHand(ctx, lerp(1100, 600, k), 1040, Math.PI, 'open', 1, 1.6, C.skin);
  ink(ctx, [[lerp(1100, 600, k) + 30, 1040], [1300, 1060]], 44, { seed: 790, color: C.white, taper: false });
  popText(ctx, t, l12 + 1.6, '?', 540, 820, { font: '120px Slab', fill: C.tomato, life: 3, rise: 10 });
  return { focus: [540, 1000] };
}
// ------------------------------------------------------------------ 4. breakfast: lines 13–14
function sLabel(ctx, t, s) {
  const l13 = lt(13), l14 = lt(14);
  kitchen(ctx, t);
  const m = { x: 330, y: 1500, s: 1.1, dir: 1, legs: false, face: 'smile', look2: [6, 4], armF: t > l14 + 1.6 ? REACH : CHEST, hold: t > l14 + 1.6 ? { hand: 'F', draw: (c, x, y) => shape(c, rrect(x - 4, y - 60, 30, 70, 6), { fill: C.ink, line: 3, seed: 795, grain: 0.1 }) } : null };
  const grow = pop(t, l14 + 0.4, 0.4);
  if (t > l14 + 0.2) { const u = ss(seg(t, l14 + 0.2, l14 + 0.8)); if (u < 1) label(ctx, t, lerp(900, 230, u), lerp(400, 1100, u), 120, 76, 'ขี้ขโมย', 'THIEF', { rot: u * 0.3 }); else backLabel(ctx, t, m, 0.75, 'ขี้ขโมย', 'THIEF', { k: grow }); }
  mint(ctx, t, m);
  bro(ctx, t, { x: 790, y: 1530, s: 1.15, dir: -1, legs: false, face: 'annoyed', look2: [-8, 2] });
  tableTop(ctx, 1180, C.mint);
  shape(ctx, ellipse(420, 1170, 90, 30, 24), { fill: C.white, line: 4, seed: 796, grain: 0.1 });
  shape(ctx, ellipse(720, 1170, 90, 30, 24), { fill: C.white, line: 4, seed: 797, grain: 0.1 });
  tag(ctx, t, l13 + 0.4, 'คนเดียวที่เข้าห้องผม', 'the only one in my room', 80, 230, { px: 44, star: TAPE, t1: l14 });
  return { focus: [330, 1000] };
}
// ------------------------------------------------------------------ 5. evidence: lines 15–20
function sEvidence(ctx, t, s) {
  const l15 = lt(15), l16 = lt(16), l17 = lt(17), l18 = lt(18), l19 = lt(19), l20 = lt(20);
  bg(ctx, tint(C.mint, 0.35));
  board(ctx, 50, 120, 980, 760);
  header(ctx, t, l15, 'หลักฐาน', 'EVIDENCE', 200, C.ink);
  clueCard(ctx, t, l16 + 0.3, 210, 480, 290, 330, c => { bg(c, C.navy); clock(c, -60, -40, 60, 6, 30, { rim: C.mustard }); text(c, '18:30', 60, -26, { font: '44px Slab', fill: C.cream, align: 'center' }); shape(c, rrect(-120, 50, 240, 90, 6), { fill: C.cream, line: 3, seed: 801, grain: 0.1 }); text(c, 'ห้องสมุด ปิด 17:00', 0, 108, { font: '600 26px Mitr', fill: C.ink, align: 'center' }); }, { rot: -0.05 });
  clueCard(ctx, t, l18 + 0.2, 540, 480, 290, 330, c => { bg(c, C.cream); pig(c, -40, -30, 0.8); kraftBox(c, 60, 110, 0.7); }, { rot: 0.04, seed: 1 });
  clueCard(ctx, t, l19 + 0.2, 870, 480, 290, 330, c => { bg(c, C.mint); hand2(c, 0, 60, 2.4, true); }, { rot: -0.03, seed: 2 });
  if (t > l17) { // red string between the clues
    ink(ctx, [[210, 330], [540, 330]], 3, { seed: 805, color: C.tomato, alpha: seg(t, l17, l17 + 0.5) });
    if (t > l19) ink(ctx, [[540, 330], [870, 330]], 3, { seed: 806, color: C.tomato, alpha: seg(t, l19, l19 + 0.5) });
  }
  // the counter-card: a shared snack, bouncing off
  if (t > l20 + 0.4) { const u = seg(t, l20 + 0.9, l20 + 2.4), y = 800 + (u > 0 ? -Math.sin(u * Math.PI) * 120 + u * u * 900 : 0);
    clueCard(ctx, t, l20 + 0.4, 540 + u * 300, y, 260, 150, c => { bg(c, tint(C.lemon, 0.4)); shape(c, rrect(-60, -30, 120, 60, 10), { fill: C.tomato, line: 3, seed: 807, grain: 0.2 }); text(c, 'ขนม', 0, 12, { font: '600 30px Mitr', fill: C.white, align: 'center' }); }, { rot: u * 1.4, seed: 3, fill: C.white }); }
  // Mint below: the label grows on every fitting clue
  const size = 0.75 + [l17 + 1.2, l18 + 1.4, l19 + 1.6].reduce((a, tg, i) => a + back(seg(t, tg, tg + 0.35), 2.2) * [0.5, 0.45, 0.5][i], 0);
  const m = { x: 360, y: 1440, s: 0.95, dir: -1, face: 'neutral', look2: [-6, 0] };
  backLabel(ctx, t, m, size, 'ขี้ขโมย', 'THIEF', { seed: 9 });
  mint(ctx, t, m);
  if (t > l17 + 1.2) popText(ctx, t, l17 + 1.2, 'ใหญ่ขึ้น!', 820, 1050, { font: '600 46px Mitr', fill: C.tomatoD });
  if (t > l19 + 1.6) popText(ctx, t, l19 + 1.6, 'ใหญ่ขึ้นอีก!', 820, 1050, { font: '600 46px Mitr', fill: C.tomatoD });
  if (t > l20 + 2.0) popText(ctx, t, l20 + 2.0, 'ไม่เล็กลง', 820, 1080, { font: '600 44px Mitr', fill: C.inkSoft, life: 2.4 });
  return { focus: [540, 900] };
}
// ------------------------------------------------------------------ 6. what a label costs: lines 21–22
function sWeight(ctx, t, s) {
  const l21 = lt(21), l22 = lt(22);
  street(ctx, t, 0);
  const hk = ss(seg(t, l22, l22 + 1.2));
  const m = { x: lerp(220, 640, seg(t, l21, l22 + 4)), y: 1420, s: 0.95 - hk * 0.08, dir: 1, walk: walkPh(t, 0, 1.6), hunch: 0.4 + hk * 1.2, face: 'sad', blink: blinkAt(t, 2.4), look2: [0, 8] };
  backLabel(ctx, t, m, 3.6 + hk * 0.6, 'ขี้ขโมย', 'THIEF', { seed: 9 });
  mint(ctx, t, m);
  [[860, C.coral], [980, C.olive]].forEach(([x, col], i) => drawPerson(ctx, { look: { head: 'oval', hair: i ? 'bun' : 'short', shirt: col, shirtD: shade(col, 0.3), pants: '#4C4339' }, x, y: 1410, s: 0.9, dir: -1, face: 'wow', look2: [-8, 0], blink: 0, seed: 20 + i }, t));
  callout(ctx, t, l21 + 1.0, 250, 420, 130, c => { shape(c, rect(-80, -90, 160, 180), { fill: C.teak, line: 4, seed: 820, grain: 0.3 }); shape(c, ellipse(30, 0, 16, 16, 12), { fill: BRASS, line: 3, seed: 821, grain: 0 }); drawHand(c, 40, 10, Math.PI * (0.5 + 0.25 * ss(seg(t, l21 + 1.4, l21 + 2))), 'fist', 1, 1.3, C.skin); }, tint(C.mint, 0.4), null, l22);
  callout(ctx, t, l21 + 2.6, 760, 420, 130, c => { shape(c, rrect(-60, -80, 120, 160, 10), { fill: C.cream, line: 4, seed: 822, grain: 0.2 }); shape(c, ellipse(0, 0, 26, 26, 16), { fill: C.lemon, line: 3, seed: 823, grain: 0.1 }); text(c, '…', 0, 70, { font: '60px Slab', fill: C.greyD, align: 'center' }); }, tint(C.mint, 0.4), null, l22);
  if (t > l21 + 1.0 && t < l22) caption2(ctx, 'แม่ล็อกตู้', 'Mom locks up', 250, 640, { px: 34, plate: C.white });
  if (t > l21 + 2.6 && t < l22) caption2(ctx, 'เพื่อนเลิกมา', 'no friends come', 760, 640, { px: 34, plate: C.white });
  return { focus: [m.x, 1000] };
}
// ------------------------------------------------------------------ 7. the birthday: lines 23–27
function cake(ctx, t, x, y) {
  shape(ctx, rrect(x - 90, y - 90, 180, 90, 12), { fill: C.cream, line: 4, seed: 830, grain: 0.2 });
  shape(ctx, rrect(x - 90, y - 96, 180, 26, 10), { fill: C.pink, line: 3.4, seed: 831, grain: 0.2 });
  shape(ctx, rect(x - 6, y - 150, 12, 56), { fill: C.lemon, line: 3, seed: 832, grain: 0.1 });
  const f = 1 + Math.sin(t * 17) * 0.12; shape(ctx, spline([[x, y - 190 * f + 20], [x + 12, y - 162], [x, y - 152], [x - 12, y - 162]], true, 4), { fill: C.mustard, line: 2.6, seed: 833, grain: 0 });
}
function sAsk(ctx, t, s) {
  const l23 = lt(23), l24 = lt(24), l25 = lt(25);
  living(ctx, t);
  shape(ctx, rect(380, 1260, 320, 30), { fill: C.teak, line: 4, seed: 840, grain: 0.3 }); shape(ctx, rect(420, 1290, 24, 130), { fill: C.teak, line: 3.4, seed: 841, grain: 0.2 }); shape(ctx, rect(636, 1290, 24, 130), { fill: C.teak, line: 3.4, seed: 842, grain: 0.2 });
  cake(ctx, t, 540, 1260);
  const nod = t > l25 && t < l25 + 0.9 ? Math.sin((t - l25) * 14) * 0.12 : 0, open = ss(seg(t, l25 + 1.0, l25 + 2.0));
  mint(ctx, t, { x: 240, y: 1420, s: 1.05, face: t > l24 ? 'sad' : 'smile', look2: [6, 8], headTilt: 0.1 + nod, armF: REACH, armB: REACH_B, hold: { hand: 'F', draw: (c, x, y) => kraftBox(c, x + 40, y + 10, 0.9, open) } });
  if (open > 0.5) glow(ctx, 330, 1020, 220, C.lemon, 0.5 * open);
  bro(ctx, t, { x: 850, y: 1420, s: 1.15, dir: -1, face: t > l24 && t < l25 ? 'talk' : 'annoyed', look2: [-8, 4] });
  if (t > l24 + 0.3 && t < l25 + 0.4) { const k = pop(t, l24 + 0.3); balloon(ctx, 690, 460, 640 * k, 260 * k, 'jag', { col: C.tomato, tx: 820, ty: 720, lines: k > 0.9 ? [{ s: 'เอานาฬิกาปู่ไป', dy: -8, font: '600 52px Mitr' }, { s: 'ใช่ไหม', dy: 52, font: '600 44px Mitr' }] : [] }); }
  tag(ctx, t, l23 + 0.3, 'วันเกิดผม', 'my birthday', 80, 230, { px: 44, star: TAPE, t1: l24 });
  return { focus: [330, 1020] };
}
function sTick(ctx, t, s) {
  const l26 = lt(26), l27 = lt(27);
  bg(ctx, C.kraftD); sun(ctx, 540, 860, 1300, t, C.lemon, 0.45);
  kraftBox(ctx, 540, 1300, 3.2, 1);
  pocketWatch(ctx, t, 540, 860, 190, { hh: 4, mm: 38, ticking: true, shine: ss(seg(t, l26 + 0.5, l26 + 1.5)) });
  [0, 1, 2].forEach(i => popText(ctx, t, l27 + i * 0.6, 'ติ๊ก', 240 + i * 300, 460 - i * 20, { font: '600 76px Mitr', fill: C.cream, plate: C.ink }));
  tag(ctx, t, l26 + 1.2, 'มันกำลังเดิน', "it's ticking", 540, 230, { px: 48, star: TAPE, align: 'center' });
  return { focus: [540, 860] };
}
// ------------------------------------------------------------------ 8. the flip: lines 28–32
function shop(ctx, t) {
  bg(ctx, tint(C.mint, 0.3));
  for (let i = 0; i < 9; i++) shape(ctx, [[i * 130 - 20, 140], [i * 130 + 110, 140], [i * 130 + 110, 260], [i * 130 + 45, 300], [i * 130 - 20, 260]], { fill: i % 2 ? TAPE : C.cream, line: 4, seed: 850 + i, grain: 0.2 });
  shape(ctx, rect(60, 320, 960, 560), { fill: C.teak, line: 5, seed: 860, grain: 0.35 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { const i = r * 6 + c; clock(ctx, 150 + c * 156, 420 + r * 170, 54 - (i % 3) * 8, (i * 5) % 12, (i * 17 + Math.floor(t)) % 60, { rim: [BRASS, C.tomato, C.mint, C.cream][i % 4], sec: (Math.floor(t * 1) + i * 7) % 60 }); }
  shape(ctx, rect(60, 1080, 960, 40), { fill: C.cream, line: 4.4, seed: 870, grain: 0.2 });
  plane(ctx, rect(60, 1120, 960, 300), C.teak, { grain: 0.3 }); ink(ctx, [[60, 1120], [1020, 1120]], 4, { seed: 871 });
  floor(ctx, C.mint, 1420);
}
function broom(c, x, y) { ink(c, [[x, y - 40], [x - 10, y + 300]], 8, { seed: 880, color: C.kraftD, taper: false }); shape(c, [[x - 60, y + 290], [x + 40, y + 290], [x + 60, y + 360], [x - 80, y + 360]], { fill: C.ochre, line: 3.6, seed: 881, grain: 0.3 }); }
function sFlip(ctx, t, s) {
  const l28 = lt(28), l29 = lt(29), l30 = lt(30), l31 = lt(31);
  if (t < l30) {
    shop(ctx, t);
    drawPerson(ctx, { look: FIX, x: 760, y: 1310, s: 1.0, legs: false, face: 'smile', blink: blinkAt(t, 3), look2: [-6, 6], armF: CHEST, hold: { hand: 'F', draw: (c, x, y) => pocketWatch(c, t, x + 20, y - 20, 26, { hh: 3, mm: 15 }) } }, t);
    const sweep = t > l29 ? Math.sin(T2(t) * 5) * 0.25 : 0;
    mint(ctx, t, { x: 300, y: 1440, s: 0.95, face: 'smile', look2: [4, 10], walk: null, armF: t < l29 + 2.5 ? { a1: 1.4 + sweep, a2: 1.0 + sweep } : CHEST, hold: { hand: 'F', draw: (c, x, y) => t < l29 + 2.5 ? broom(c, x, y) : shape(c, ellipse(x + 10, y - 10, 30, 22, 16), { fill: '#3A332C', line: 3, seed: 882, grain: 0.4 }) } });
    tag(ctx, t, l28 + 0.4, 'ร้านซ่อมนาฬิกา', 'the watch-repair stall', 80, 340, { px: 42, star: TAPE });
    if (t > l29 + 0.5) tag(ctx, t, l29 + 0.5, 'ทำงานทุกเย็น', 'working every evening', 520, 940, { px: 40, star: C.tomato });
    return { focus: [540, 900] };
  }
  bg(ctx, tint(C.mint, 0.35)); board(ctx, 50, 220, 980, 1120);
  header(ctx, t, l30, 'หลักฐานพลิก', 'THE CLUES FLIP', 160);
  const cards = [
    [l30 + 0.4, 420, c => { bg(c, C.navy); clock(c, -200, 0, 70, 6, 30, { rim: C.mustard }); caption2(c, 'กลับมืด', 'home late', 120, 10, { px: 46, fill: C.cream, fillE: C.blueL }); },
                    c => { bg(c, tint(C.mint, 0.4)); mint(c, t, { x: -240, y: 200, s: 0.55, legs: false, face: 'smile', armF: { a1: 1.4, a2: 1.0 } }); caption2(c, 'เพราะทำงาน', 'from work', 120, 10, { px: 46 }); }],
    [l30 + 1.8, 780, c => { bg(c, C.cream); pig(c, -220, 0, 0.8); caption2(c, 'กระปุกว่าง', 'empty bank', 120, 10, { px: 46 }); },
                    c => { bg(c, C.cream); for (let i = 0; i < 6; i++) shape(c, ellipse(-280 + i * 34, 30 - (i % 2) * 14, 24, 10, 14), { fill: C.gold, line: 2.6, seed: 890 + i, grain: 0.2 }); caption2(c, 'จ่ายค่าซ่อม', 'paying for the repair', 120, 10, { px: 44 }); }],
    [l31 + 0.3, 1140, c => { bg(c, C.mint); hand2(c, -220, 80, 1.6, true); caption2(c, 'นิ้วดำ', 'black fingers', 120, 10, { px: 46 }); },
                    c => { bg(c, C.cream); shape(c, rrect(-280, -50, 70, 110, 10), { fill: C.olive, line: 3.6, seed: 896, grain: 0.2 }); shape(c, ellipse(-170, 30, 50, 30, 16), { fill: '#3A332C', line: 3, seed: 897, grain: 0.4 }); caption2(c, 'น้ำมันนาฬิกา', 'watch oil', 120, 10, { px: 46 }); }],
  ];
  cards.forEach(([tf, y, fr, bk], i) => { if (t < tf - 0.8) return; const k = pop(t, tf - 0.8); ctx.save(); ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y); flipCard(ctx, t, tf, 540, y, 880, 300, fr, bk, { seed: i, frontBg: C.cream, backBg: C.cream }); pin(ctx, 540, y - 140); ctx.restore(); });
  return { focus: [540, 780] };
}
function sMint(ctx, t, s) {
  const l32 = lt(32);
  living(ctx, t); sun(ctx, 480, 900, 1100, t, C.cream, 0.3);
  mint(ctx, t, { x: 470, y: 1760, s: 2.0, legs: false, face: 'sad', tears: true, blink: 0, look2: [4, -6], headTilt: -0.05, armF: REACH, hold: { hand: 'F', draw: (c, x, y) => pocketWatch(c, t, x + 30, y - 10, 40, { hh: 4, mm: 38, ticking: true }) } });
  const k = pop(t, l32 + 0.3);
  balloon(ctx, 560, 330, 880 * k, 280 * k, 'soft', { col: C.mintD, tx: 470, ty: 560, lines: k > 0.9 ? [{ s: 'มิ้นอยากให้พี่ได้ยิน', dy: -10, font: '600 48px Mitr' }, { s: 'เสียงปู่อีกครั้ง', dy: 50, font: '600 48px Mitr' }] : [] });
  return { focus: [470, 800] };
}
// ------------------------------------------------------------------ 9. echo: lines 33–35
function sFall(ctx, t, s) {
  const l33 = lt(33), l34 = lt(34);
  living(ctx, t);
  const up = ss(seg(t, l33 + 0.6, l33 + 2.0));
  const m = { x: 420, y: 1420, s: 1.05, dir: -1, hunch: 0.9 * (1 - up), face: up > 0.6 ? 'wow' : 'sad', look2: [-4, 0] };
  const f = seg(t, l33 + 0.2, l33 + 3.2);
  if (f <= 0) backLabel(ctx, t, m, 3.6, 'ขี้ขโมย', 'THIEF', { seed: 9 });
  mint(ctx, t, m);
  if (f > 0) label(ctx, t, 560 + Math.sin(f * 7) * 120, lerp(980, 1390, f), 300 * (1 - f * 0.3), 190 * (1 - f * 0.3), 'ขี้ขโมย', 'THIEF', { rot: Math.sin(f * 7) * 0.5 + f * 1.3 });
  bro(ctx, t, { x: 820, y: 1420, s: 1.15, dir: -1, face: 'sad', look2: [-6, 2] });
  if (t > l34) { const k = pop(t, l34 + 0.2); ctx.save(); ctx.translate(540, 420); ctx.scale(k, k);
    text(ctx, '3 อาทิตย์', -200, 0, { font: '600 64px Mitr', fill: C.ink, align: 'center', plate: C.white, off: [4, 4] });
    text(ctx, '→', 0, 0, { font: '64px Slab', fill: C.tomato, align: 'center' });
    text(ctx, '1 ประโยค', 200, 0, { font: '600 64px Mitr', fill: C.ink, align: 'center', plate: TAPE, off: [4, 4] }); ctx.restore(); }
  return { focus: [540, 900] };
}
function sNight(ctx, t, s) {
  const l35 = lt(35);
  living(ctx, t, { night: true });
  glow(ctx, 760, 900, 500, C.mustardL, 0.35);
  shape(ctx, [[700, 700], [820, 700], [860, 800], [660, 800]], { fill: C.mustard, line: 4, seed: 900, grain: 0.3 });
  const m = { x: 420, y: 1560, s: 1.05, dir: 1, legs: false, face: 'closed', headTilt: 0.5, look2: [0, 0], armF: { a1: 0.6, a2: -0.2 } };
  const u = ss(seg(t, l35 + 1.0, l35 + 2.6));
  if (u >= 1) backLabel(ctx, t, m, 1.6, 'น้องที่ดีที่สุด', 'BEST SISTER', { seed: 11, k: 1 });
  mint(ctx, t, m);
  tableTop(ctx, 1120, C.navy, 100, 1100);
  pocketWatch(ctx, t, 880, 1060, 40, { hh: 11, mm: 50, ticking: true });
  if (u < 1 && t > l35 + 1.0) label(ctx, t, lerp(900, 330, u), lerp(400, 1010, u), 240, 154, 'น้องที่ดีที่สุด', 'BEST SISTER', { rot: (1 - u) * 0.6 });
  bro(ctx, t, { x: 860, y: 1420, s: 1.1, dir: -1, face: 'smile', eyesSmile: true, armF: REACH });
  for (let i = 0; i < 5; i++) sparkle(ctx, 200 + hash(i, 3) * 700, 260 + hash(i, 5) * 300, 10, { fill: C.cream, alpha: 0.5 + 0.5 * Math.sin(t * 2 + i) });
  return { focus: [330, 1000] };
}
// ------------------------------------------------------------------ 10. the psychology: lines 36–39
function sPsych(ctx, t, s) {
  const l36 = lt(36), l37 = lt(37), l38 = lt(38), l39 = lt(39);
  bg(ctx, C.cream);
  if (t < l37) { // a head in profile with a label inside
    header(ctx, t, l36, 'ป้ายอยู่ในหัวเรา', 'THE LABELS LIVE IN OUR HEADS', 230);
    const k = pop(t, l36 + 0.3, 0.4);
    ctx.save(); ctx.translate(540, 900); ctx.scale(k, k);
    shape(ctx, spline([[-200, 300], [-220, 0], [-160, -220], [20, -300], [200, -200], [240, -40], [290, 40], [240, 80], [250, 160], [200, 200], [180, 300]], true, 8), { fill: tint(C.mint, 0.3), line: 5, seed: 910, grain: 0.3 });
    label(ctx, t, 20, -60, 220, 140, 'ขี้ขโมย', 'THIEF');
    ctx.restore();
    return { focus: [540, 900] };
  }
  if (t < l38) { conceptCard(ctx, t, l37 + 0.2, ['อคติยืนยัน', 'ความเชื่อ'], ['CONFIRMATION', 'BIAS'], TAPE); return { focus: [540, 900] }; }
  header(ctx, t, l38, 'เห็นแต่ที่เข้ากับป้าย', 'WE SEE ONLY WHAT FITS', 230);
  const cards = [[230, 560, true, 'เข้า'], [800, 560, false, 'ค้าน'], [270, 1040, false, 'ค้าน'], [780, 1040, true, 'เข้า']];
  const gx = lerp(150, 900, 0.5 + 0.5 * Math.sin((t - l38) * 1.1)), gy = lerp(500, 1100, 0.5 + 0.5 * Math.sin((t - l38) * 0.7));
  const dim = t > l39 ? ss(seg(t, l39, l39 + 0.8)) : 0;
  cards.forEach(([x, y, fits, w], i) => {
    clueCard(ctx, t, l38 + 0.2 + i * 0.15, x, y, 300, 220, c => { bg(c, fits ? tint(C.lemon, 0.3) : C.grey); text(c, w, 0, 20, { font: '600 56px Mitr', fill: fits ? C.ink : C.greyD, align: 'center' }); }, { seed: 10 + i, fill: fits ? C.cream : C.grey });
    if (fits) glow(ctx, x, y, 220, C.lemon, 0.45); else { ctx.save(); ctx.globalAlpha = 0.35 + dim * 0.35; ctx.fillStyle = C.ink; ctx.fillRect(x - 160, y - 120, 320, 240); ctx.restore(); }
  });
  ctx.save(); ctx.translate(gx, gy); shape(ctx, ellipse(0, 0, 80, 80, 32), { fill: tint(C.blueL, 0.3), line: 8, seed: 920, grain: 0.1, alpha: 0.85 }); ink(ctx, [[56, 56], [140, 140]], 22, { seed: 921, taper: false, color: C.teak }); ctx.restore();
  if (t > l39 + 0.3) tag(ctx, t, l39 + 0.3, 'มองข้ามสิ่งที่ค้าน', 'overlooks what doesn\'t', 540, 1300, { px: 40, star: C.greyD, align: 'center' });
  return { focus: [540, 800] };
}
// ------------------------------------------------------------------ 11. three things: lines 40–43, final 44
function sTips(ctx, t, s) {
  return listCard(ctx, t, s, { th: 'ครั้งหน้า ลองทำ 3 อย่าง', en: 'TRY THREE THINGS', bg: C.oat, rows: [
    [lt(41), 'มีอะไรบอกว่าเราอาจคิดผิด', 'what says you might be wrong?', (c, tt, k) => { shape(c, rrect(-70, -60, 140, 110, 8), { fill: k > 0.4 ? tint(C.lemon, 0.4) : C.grey, line: 3.6, seed: 930, grain: 0.2 }); text(c, 'ค้าน', 0, 10, { font: '600 34px Mitr', fill: C.ink, align: 'center' }); if (k > 0.4) glow(c, 0, 0, 120, C.lemon, 0.4); shape(c, ellipse(lerp(80, 30, k), 30, 36, 36, 24), { fill: tint(C.blueL, 0.3), line: 5, seed: 931, grain: 0.1, alpha: 0.8 }); }],
    [lt(42), 'แยกสิ่งที่เห็น ออกจากที่เดา', 'what you saw vs what you guessed', (c, tt, k) => { shape(c, rrect(-90, -55, 88, 110, 8), { fill: C.cream, line: 3.4, seed: 932, grain: 0.2 }); shape(c, rrect(2, -55, 88, 110, 8), { fill: C.grey, line: 3.4, seed: 933, grain: 0.2 }); text(c, 'เห็น', -46, 12, { font: '600 28px Mitr', fill: C.ink, align: 'center' }); text(c, 'เดา', 46, 12, { font: '600 28px Mitr', fill: C.inkSoft, align: 'center' }); }],
    [lt(43), 'ถามตรงๆ ด้วยความอยากรู้', 'ask, wanting to know', (c, tt, k) => { bubble(c, 20, -30, '?', Math.min(1, k * 2.5), { px: 48, fill: tint(C.lemon, 0.4) }); drawHand(c, -60, 40, -0.6, 'point', 1, 1.0, C.skin); }],
  ] });
}
function sFinal(ctx, t, s) {
  const l44 = lt(44);
  street(ctx, t, T2(t) * 40);
  mint(ctx, t, { x: 420, y: 1420, s: 1.0, walk: walkPh(t, 0, 1.6), face: 'smile', look2: [6, 0] });
  bro(ctx, t, { x: 650, y: 1420, s: 1.15, walk: walkPh(t, 0.5, 1.6), face: 'smile', look2: [-4, 0] });
  tag(ctx, t, l44 + 0.6, 'ไม่มีป้ายแล้ว', 'no label now', 540, 260, { px: 46, star: TAPE, align: 'center' });
  return { focus: [420, 1100] };
}

// ------------------------------------------------------------------ timeline + sound events
const SHOTS = [['hook', 0, 'none'], ['house', 2, 'cut'], ['rules', 4, 'iris'], ['watch', 9, 'wipe'], ['label', 13, 'wipe'], ['evidence', 15, 'wipeUp'], ['weight', 21, 'iris'],
  ['ask', 23, 'iris'], ['tick', 26, 'cut'], ['flip', 28, 'iris'], ['mint', 32, 'cut'], ['fall', 33, 'wipe'], ['night', 35, 'iris'], ['psych', 36, 'wipe'], ['tips', 40, 'wipeUp'], ['final', 44, 'iris']];
const FN = { hook: sHook, house: sHouse, rules: sRules, watch: sWatch, label: sLabel, evidence: sEvidence, weight: sWeight, ask: sAsk, tick: sTick, flip: sFlip, mint: sMint, fall: sFall, night: sNight, psych: sPsych, tips: sTips, final: sFinal };
function cues(ev) {
  for (let i = 0; i < 3; i++) ev(lt(0) + 0.6 + i * 0.5, 'tape', { gain: 0.6 });
  ev(lt(2) + 0.6, 'tape'); ev(lt(3) + 0.4, 'pop', { gain: 0.5 });
  [5, 6, 8].forEach(i => { ev(lt(i) - 0.1, 'stamp'); ev(lt(i) + 0.1, 'thump_card', { gain: 0.6 }); });
  ev(lt(9) + 0.3, 'pop', { gain: 0.5 }); ev(lt(10), 'clink', { gain: 0.6 });
  [0.5, 1.3, 2.1, 2.9].forEach(d => ev(lt(11) + d, 'tick', { gain: 0.8 }));
  ev(lt(12) + 0.4, 'slide', { gain: 0.5 }); ev(lt(12) + 1.6, 'whistle_down', { gain: 0.4 });
  ev(lt(13) + 0.4, 'pop', { gain: 0.5 }); ev(lt(14) + 0.2, 'swish', { gain: 0.5 }); ev(lt(14) + 0.8, 'tape');
  ev(lt(16) + 0.3, 'pin'); ev(lt(18) + 0.2, 'pin'); ev(lt(19) + 0.2, 'pin');
  [lt(17) + 1.2, lt(18) + 1.4, lt(19) + 1.6].forEach(tg => ev(tg, 'grow'));
  ev(lt(20) + 0.4, 'pin', { gain: 0.6 }); ev(lt(20) + 0.9, 'boing');
  for (let k = 0; k < 8; k++) ev(lt(21) + k * 0.55, 'step', { gain: 0.4 });
  ev(lt(21) + 1.0, 'pop', { gain: 0.5 }); ev(lt(21) + 1.5, 'lock'); ev(lt(21) + 2.6, 'pop', { gain: 0.5 });
  ev(lt(24) + 0.3, 'pop'); ev(lt(25) + 1.0, 'rustle', { gain: 0.6 }); ev(lt(26) + 0.5, 'shimmer');
  for (let k = 0; k < 6; k++) ev(lt(26) + 0.2 + k, 'tick', { gain: 0.5 });
  [0, 1, 2].forEach(i => ev(lt(27) + i * 0.6, 'tick', { gain: 1.2 }));
  ev(lt(28) + 0.4, 'pop', { gain: 0.5 }); for (let k = 0; k < 4; k++) ev(lt(29) + 0.3 + k * 0.6, 'brush', { gain: 0.6 });
  ev(lt(30), 'thump_card', { gain: 0.6 }); [lt(30) + 0.4, lt(30) + 1.8, lt(31) + 0.3].forEach(tf => { ev(tf - 0.8, 'pin', { gain: 0.5 }); ev(tf, 'flip'); });
  ev(lt(32) + 0.3, 'pop', { gain: 0.5 });
  ev(lt(33) + 0.2, 'leaf'); ev(lt(34) + 0.2, 'pop');
  ev(lt(35) + 1.0, 'swish', { gain: 0.4 }); ev(lt(35) + 2.6, 'tape'); for (let k = 0; k < 6; k++) ev(lt(35) + 0.5 + k, 'tick', { gain: 0.3 });
  ev(lt(36) + 0.3, 'pop'); ev(lt(37) + 0.2, 'stamp'); [0, 1, 2, 3].forEach(i => ev(lt(38) + 0.2 + i * 0.15, 'pin', { gain: 0.4 }));
  [41, 42, 43].forEach(i => { ev(lt(i) - 0.1, 'stamp'); ev(lt(i) + 0.1, 'thump_card', { gain: 0.6 }); });
  for (let k = 0; k < 6; k++) ev(lt(44) + k * 0.5, 'step', { gain: 0.35 });
}
const F = makeFilm({ shots: SHOTS, FN, accent: TAPE, events: cues, endFocus: [420, 1100] });
export const setup = F.setup, DUR = F.DUR, renderFilm = F.renderFilm, texts = F.texts, events = F.events;
