// กอดหนึ่งนาที / The One-Minute Hug — Mid-century Cartoon, 1080x1920.
// Every shot is drawn from line times (lt(i)), so the film re-times itself to the recorded narration.
import { shape, ink, plane, ellipse, rect, rrect, spline, star, sparkle, text, fit, hash, clamp, lerp, seg, ss, eo, back, TAU } from './engine/toon.js';
import { C, drawPerson, drawHand, mist, balloon, clock } from './engine/figure.js';
import { W, H, S, makeFilm, lt, pop, T2, blinkAt, walkPh, cam, bg, floor, wall, sun, clip, callout, tag, header, listCard, conceptCard,
  flipCard, caption2, tint, shade, mix, sitLegs, bubble, tableTop, popText, glow } from './engine/series.js';

// ------------------------------------------------------------------ cast + moods
const SUN = '#F2C12E', SLATE = '#8A8F98', CHAR = '#3B3B44';
const BOY = { head: 'bean', hair: 'spiky', shirt: C.white, shirtD: '#DCD3C2', shorts: C.khaki, collar: C.white, bag: true, bagD: C.blueD };
const MOM = { head: 'round', hair: 'lowbun', shirt: C.pink, shirtD: C.pinkD, apron: SUN, apronD: C.sunD, apronDots: C.tang, skirt: C.teak, skirtD: shade(C.teak, 0.3) };
const DAD = { head: 'square', hair: 'short', moustache: C.hair, shirt: C.green, shirtD: C.greenD, collar: C.green, pants: '#4C4339' };
const AUNTY = { head: 'oval', hair: 'curlers', shirt: C.coral, shirtD: C.coralD, buttons: true, skirt: C.plumL, skirtD: C.plum };
const TEACH = { head: 'heart', hair: 'bob', cardigan: C.olive, cardiganD: C.oliveD, shirt: C.cream, lanyard: C.tomato, skirt: C.navy };
const BULLY = { head: 'long', hair: 'short', shirt: C.white, shirtD: '#DCD3C2', shorts: C.schoolNavy, collar: C.white };
const boy = (ctx, t, o) => drawPerson(ctx, { look: BOY, s: 1.1, blink: blinkAt(t, 3.0), ...o }, t);
const mom = (ctx, t, o) => drawPerson(ctx, { look: MOM, s: 1.15, blink: blinkAt(t, 2.7, 1), seed: 2, ...o }, t);
const big = (f, k = 1.55) => (c, tt, kk) => { c.save(); c.scale(k, k); f(c, tt, kk); c.restore(); };
const moodOf = k => k < 0.5 ? mix(SUN, SLATE, k * 2) : mix(SLATE, CHAR, (k - 0.5) * 2);   // 0 sunny, .5 grey, 1 near-black
function aura(ctx, t, p, k, a = 0.6, seed = 0) { mist(ctx, p.x, p.y, (p.s ?? 1) * 1.05, moodOf(k), a, t, seed, 1.0); }
const HUG_M = { a1: 0.15, a2: -0.45 }, HUG_MB = { a1: 0.5, a2: -0.2 }, HUG_B = { a1: 0.3, a2: -0.6 }, SIDE = undefined, MOUTH = { a1: 2.3, a2: -1.3 };
// the 60-second dial: frac 0..1 fills in sunflower
function dial(ctx, x, y, r, frac, col = SUN) {
  shape(ctx, ellipse(x, y, r + 10, r + 10, 48), { fill: C.cream, line: 4.4, seed: 500, grain: 0.2, off: [5, 4] });
  if (frac > 0) { ctx.save(); ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(frac)); ctx.closePath(); ctx.fill(); ctx.restore(); }
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ink(ctx, [[x + Math.cos(a) * r * 0.82, y + Math.sin(a) * r * 0.82], [x + Math.cos(a) * r * 0.96, y + Math.sin(a) * r * 0.96]], 3, { seed: 501 + i, taper: false }); }
  text(ctx, String(Math.min(60, Math.floor(frac * 60))), x, y + r * 0.2, { font: `${Math.round(r * 0.6)}px Slab`, fill: C.ink, align: 'center', plate: C.white });
}
// ------------------------------------------------------------------ places
function soi(ctx, t, pan = 0) {
  bg(ctx, tint(C.tomato, 0.75));
  for (let i = 0; i < 7; i++) {
    const x = -200 + i * 240 - pan % 240, c = i % 2 ? C.cream : tint(C.brick, 0.45);
    shape(ctx, rect(x, 460 + (i % 3) * 30, 230, 1000), { fill: c, line: 4.4, seed: 520 + i, grain: 0.3 });
    shape(ctx, [[x - 10, 470 + (i % 3) * 30], [x + 240, 470 + (i % 3) * 30], [x + 220, 400 + (i % 3) * 30], [x + 10, 400 + (i % 3) * 30]], { fill: C.brick, line: 4, seed: 530 + i, grain: 0.3 });
    shape(ctx, rect(x + 30, 600 + (i % 3) * 30, 170, 120), { fill: tint(C.teal, 0.4), line: 3.4, seed: 540 + i, grain: 0.2 });
    for (let j = 0; j < 6; j++) ink(ctx, [[x + 30 + j * 34, 600 + (i % 3) * 30], [x + 30 + j * 34, 720 + (i % 3) * 30]], 2.4, { seed: 550 + j, alpha: 0.5 });
  }
  floor(ctx, C.oat, 1420);
}
function doorway(ctx, t, o = {}) { // the front door with the 16:30 clock
  wall(ctx, C.cream, 0.1);
  shape(ctx, rect(200, 300, 680, 1130), { fill: C.teak, line: 6, seed: 560, grain: 0.3 });
  shape(ctx, rect(250, 360, 580, 1070), { fill: o.inside || tint(C.sun, 0.55), line: 4, seed: 561, grain: 0.2 });
  clock(ctx, 540, 200, 70, o.hh ?? 4, o.mm ?? 30);
  floor(ctx, C.oat, 1430);
}
function kitchen(ctx, t) {
  wall(ctx, C.mint, 0.5);
  for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) shape(ctx, rect(c * 130, 640 + r * 90, 126, 86), { fill: (r + c) % 2 ? C.cream : tint(C.mint, 0.3), line: 2, seed: 570 + r * 9 + c, grain: 0.1 });
  shape(ctx, rect(-100, 1000, 1300, 40), { fill: C.cream, line: 4.4, seed: 580, grain: 0.2 }); plane(ctx, rect(-100, 1040, 1300, 400), C.mintD, { grain: 0.3 });
  floor(ctx, C.mint, 1420);
}
function pan(ctx, x, y, t, smoke = 0) {
  shape(ctx, ellipse(x, y, 110, 26, 24), { fill: C.ink, line: 3, seed: 590, grain: 0.1 }); ink(ctx, [[x - 110, y], [x - 250, y - 20]], 14, { seed: 591, taper: false });
  for (let i = 0; i < 4 && smoke > 0; i++) { const u = (t * 0.4 + i * 0.25) % 1; shape(ctx, ellipse(x - 30 + i * 20 + Math.sin(u * 6 + i) * 30, y - 60 - u * 400, 40 + u * 60, 30 + u * 40, 20), { fill: CHAR, line: 0, off: [0, 0], grain: 0.5, alpha: (1 - u) * 0.55 * smoke }); }
}
// ------------------------------------------------------------------ 1. hook: lines 0–2
function sHook(ctx, t, s) {
  soi(ctx, t, T2(t) * 25);
  const P = [[160, C.pink, 0.05], [380, C.mint, 0.1], [700, C.blueL, 0.1], [900, C.pink, 0.1]];
  const meet = ss(seg(t, lt(0) + 1.5, lt(0) + 3.0));
  P.forEach(([x0, col, k], i) => {
    const x = i >= 2 ? x0 - (i === 2 ? 1 : -1) * 70 * meet : x0 + Math.sin(T2(t) * 0.6 + i) * 20;
    const c = i === 2 ? mix(col, C.pink, meet * 0.5) : i === 3 ? mix(col, C.blueL, meet * 0.5) : col;
    mist(ctx, x, 1420, 0.92, c, 0.55, t, i, 1.0);
    drawPerson(ctx, { look: { head: ['oval', 'round', 'square', 'heart'][i], hair: ['bob', 'short', 'grey', 'bun'][i], shirt: [C.teal, C.tomato, C.olive, C.plumL][i], shirtD: shade([C.teal, C.tomato, C.olive, C.plumL][i], 0.3), pants: '#4C4339' }, x, y: 1420, s: 0.9, dir: i === 2 ? 1 : i === 3 ? -1 : (i % 2 ? -1 : 1), walk: i < 2 || meet < 1 ? walkPh(t, i * 0.4, 1.4) : null, face: i >= 2 && meet > 0.8 ? 'talk' : 'smile', blink: blinkAt(t, 2.8, i), seed: 10 + i }, t);
  });
  return { focus: [540, 1000] };
}
function stall(ctx, t) {
  shape(ctx, rect(80, 960, 560, 40), { fill: C.cream, line: 4.4, seed: 600, grain: 0.2 }); plane(ctx, rect(100, 1000, 520, 420), C.brick, { grain: 0.3 });
  for (let i = 0; i < 6; i++) shape(ctx, [[60 + i * 100, 420], [160 + i * 100, 420], [160 + i * 100, 520], [110 + i * 100, 550], [60 + i * 100, 520]], { fill: i % 2 ? SUN : C.cream, line: 4, seed: 601 + i, grain: 0.2 });
  [[200, C.tomato], [330, C.leaf], [460, C.mustard]].forEach(([x, col], i) => { shape(ctx, ellipse(x, 950, 56, 20, 20), { fill: C.white, line: 3.4, seed: 610 + i, grain: 0.1 }); shape(ctx, ellipse(x, 940, 40, 12, 16), { fill: col, line: 0, off: [0, 0], grain: 0.3 }); });
}
function sStall(ctx, t, s) {
  const l1 = lt(1), l2 = lt(2), grey = t > l2;
  soi(ctx, t, 0);
  const M = { x: 360, y: 1300, s: 1.05, legs: false, face: grey ? 'tired' : 'laugh', look2: [6, 0], armF: grey ? undefined : { a1: 0.6, a2: -0.4 } };
  aura(ctx, t, M, grey ? 0.55 : 0, 0.65, 3);
  mom(ctx, t, M); stall(ctx, t);
  if (!grey) [[760, C.plumL], [930, C.olive]].forEach(([x, col], i) => { mist(ctx, x, 1420, 0.9, mix(SUN, C.pink, 0.4), 0.4, t, 20 + i); drawPerson(ctx, { look: { head: 'oval', hair: i ? 'grey' : 'bun', shirt: col, shirtD: shade(col, 0.3), pants: '#4C4339' }, x, y: 1420, s: 0.9, dir: -1, face: 'laugh', blink: blinkAt(t, 3, i), seed: 30 + i }, t); });
  else { // the boy in a doorway on the right, looking at his hands
    shape(ctx, rect(720, 640, 300, 790), { fill: shade(C.cream, 0.45), line: 5, seed: 620, grain: 0.3 });
    const B = { x: 870, y: 1420, s: 1.0, dir: -1, face: 'sad', look2: [0, 12], headTilt: 0.12, armF: { a1: 1.7, a2: -0.6 }, armB: { a1: 1.4, a2: -0.3 } };
    aura(ctx, t, B, 0.85, 0.45, 4); boy(ctx, t, B);
  }
  if (!grey) tag(ctx, t, l1 + 0.3, 'สีเหลืองสดที่สุดในซอย', 'the brightest yellow', 80, 230, { px: 42, star: SUN });
  else tag(ctx, t, l2 + 0.8, 'เป็นเพราะผม?', 'because of me?', 80, 230, { px: 46, star: SLATE });
  return { focus: [360, 900] };
}
// ------------------------------------------------------------------ 2. rules: lines 3–6
function sRules(ctx, t, s) {
  const fig = (c, x, col, a = 0.6) => { mist(c, x, 70, 0.28, col, a, 0, 1); shape(c, ellipse(x, -60, 18, 20, 14), { fill: C.skin, line: 2.6, seed: 630, grain: 0 }); shape(c, rrect(x - 16, -38, 32, 90, 8), { fill: C.white, line: 2.6, seed: 631, grain: 0 }); };
  return listCard(ctx, t, s, { th: 'กฎ 3 ข้อ', en: 'THREE RULES', bg: C.oat, rows: [
    [lt(4), 'สีลอยรอบตัว ทุกคนเห็น', 'your colour floats around you', big((c, tt, k) => fig(c, 0, C.pink, 0.6 * Math.min(1, k * 3)))],
    [lt(5), 'อยู่ใกล้กันนาน สีจะซึมเข้าหากัน', 'stay close: colours seep', big((c, tt, k) => { const m = ss(seg(k, 0.2, 0.8)); fig(c, -36, mix(C.pink, C.lilac, m)); fig(c, 36, mix(C.blueL, C.lilac, m)); })],
    [lt(6), 'กอดครบหนึ่งนาที สีสลับกัน', 'a one-minute hug: colours swap', big((c, tt, k) => { const m = ss(seg(k, 0.5, 0.8)); fig(c, -26, mix(SUN, CHAR, m)); fig(c, 26, mix(CHAR, SUN, m)); })],
  ] });
}
// ------------------------------------------------------------------ 3. school, walk home, the door: lines 7–10
function sSchool(ctx, t, s) {
  const l7 = lt(7), l8 = lt(8);
  bg(ctx, tint(C.olive, 0.55)); floor(ctx, C.olive, 1420);
  shape(ctx, rect(60, 300, 60, 1120), { fill: C.oliveD, line: 5, seed: 640, grain: 0.3 }); shape(ctx, rect(960, 300, 60, 1120), { fill: C.oliveD, line: 5, seed: 641, grain: 0.3 });
  shape(ctx, rrect(60, 240, 960, 110, 10), { fill: C.olive, line: 5, seed: 642, grain: 0.3 }); text(ctx, 'โรงเรียน', 540, 318, { font: '600 64px Mitr', fill: C.cream, align: 'center' });
  for (let i = 0; i < 9; i++) ink(ctx, [[160 + i * 90, 360], [160 + i * 90, 1000]], 6, { seed: 643 + i, color: C.oliveD, alpha: 0.6, taper: false });
  const toss = t > l8 ? (T2(t) - l8) * 0.9 : 0, ph = toss % 1, from = Math.floor(toss) % 2;
  const bx = lerp(from ? 720 : 370, from ? 370 : 720, ph), by = 640 - Math.sin(ph * Math.PI) * 260;
  [[220, 1], [860, -1], [980, -1]].forEach(([x, d], i) => drawPerson(ctx, { look: BULLY, x, y: 1420, s: 1.35, dir: d, face: 'smirk', look2: [d * 8, -6], blink: blinkAt(t, 3, i), seed: 40 + i, armF: { a1: -0.8, a2: -1.6 } }, t));
  const B = { x: 540, y: 1420, s: 1.0, look: { ...BOY, bag: t <= l8 }, face: t > l8 ? 'worried' : 'neutral', look2: [0, -12], armF: t > l8 ? { a1: -1.0, a2: -1.7 } : undefined };
  aura(ctx, t, B, 0.5 + 0.4 * ss(seg(t, l8, l8 + 4)), 0.4, 5); boy(ctx, t, B);
  if (t > l8) shape(ctx, rrect(bx - 50, by - 60, 100, 120, 18), { fill: C.blue, line: 4, seed: 650, grain: 0.3, shade: [{ pts: rect(bx + 10, by - 70, 50, 140), color: C.blueD, alpha: 0.6 }] });
  if (t > l8 + 0.5) { popText(ctx, t, l8 + 0.5 + Math.floor((t - l8) / 1.4) * 1.4, 'ฮ่าๆ', 900, 520, { font: '600 52px Mitr', fill: C.ink, plate: C.white }); }
  tag(ctx, t, l7 + 0.3, 'โรงเรียนใหม่', 'a new school', 80, 120, { px: 42, star: C.olive, t1: l8 });
  return { focus: [540, 900] };
}
function sWalk(ctx, t, s) {
  const l9 = lt(9);
  soi(ctx, t, T2(t) * 40);
  const B = { x: 520, y: 1420, s: 1.1, walk: walkPh(t, 0, 1.3), face: 'sad', look2: [0, 12], hunch: 0.5 };
  aura(ctx, t, B, 0.92, 0.7, 6); mist(ctx, B.x - 160, B.y, 0.9, CHAR, 0.35, t, 7, 0.8); mist(ctx, B.x - 320, B.y, 0.8, CHAR, 0.18, t, 8, 0.6);
  boy(ctx, t, B);
  const kick = seg(t, l9 + 1.6, l9 + 2.6); shape(ctx, rrect(640 + kick * 360, 1384 - Math.sin(kick * Math.PI) * 140, 30, 44, 4), { fill: C.greyD, line: 3, seed: 660, grain: 0.2 });
  tag(ctx, t, l9 + 0.4, 'เทาเข้ม เกือบดำ', 'dark grey, almost black', 80, 230, { px: 42, star: CHAR });
  return { focus: [520, 900] };
}
function sDoor(ctx, t, s) {
  const l10 = lt(10);
  doorway(ctx, t);
  const M = { x: 540, y: 1430, s: 1.25, face: 'smile', look2: [0, 4], armF: t > l10 + 1.4 && t < l10 + 2.4 ? { a1: 1.9, a2: 0.3 } : undefined };
  aura(ctx, t, M, 0.1, 0.6, 3); mom(ctx, t, M);
  tag(ctx, t, l10 + 0.3, '16:30 ทุกวัน', '4:30 every day', 80, 340, { px: 46, star: SUN });
  return { focus: [540, 220] };
}
// ------------------------------------------------------------------ 4. the hug: lines 11–14
function sHug(ctx, t, s) {
  const l11 = lt(11), l13 = lt(13), l14 = lt(14);
  const fr = seg(t, l11, l13 - 0.1), apart = t > l13;
  doorway(ctx, t);
  const bk = apart ? 0.35 : lerp(0.9, 0.4, fr), mk = apart ? 0.38 : lerp(0.05, 0.35, fr);
  if (t < l14) {
    const B = { x: apart ? 680 : 600, y: 1430, s: 1.05, dir: -1, face: apart ? 'wow' : 'annoyed', look2: apart ? [0, 0] : [6, -10], blink: apart ? blinkAt(t, 3) : 0, armF: apart ? undefined : (t > lt(12) + 0.6 && t < lt(12) + 1.1 ? HUG_B : { a1: 1.5, a2: 1.5 }) };
    const M = { x: apart ? 380 : 470, y: 1430, s: 1.15, dir: 1, face: apart ? 'smile' : 'closed', blink: apart ? 0 : 1, armF: apart ? undefined : HUG_M, armB: apart ? undefined : HUG_MB };
    aura(ctx, t, M, mk, 0.6, 3); aura(ctx, t, B, bk, 0.6, 5);
    if (apart) { mom(ctx, t, M); boy(ctx, t, B); } else { boy(ctx, t, B); mom(ctx, t, M); }
    if (!apart) for (let n = 1; n <= 60; n++) { const tn = l11 + (n - 1) * (l13 - l11 - 0.1) / 60; if (t > tn && t < tn + 1.0 && (n <= 3 || n % 5 === 0)) popText(ctx, t, tn, String(n), 500 + (n % 3) * 20, 820, { font: '40px Slab', fill: C.ink, life: 1.0, rise: 80 }); }
    if (apart) for (let i = 0; i < 3; i++) { const u = (t * 0.5 + i * 0.33) % 1; shape(ctx, ellipse(720 + i * 30, 900 - u * 200, 18, 8, 12, 0, TAU, 0.6), { fill: C.white, line: 2.6, seed: 670 + i, grain: 0, alpha: 1 - u }); }
  } else { // the bathroom door: the tap runs a long time
    wall(ctx, tint(C.blueL, 0.3), 0.2); floor(ctx, C.blueL, 1430);
    shape(ctx, rect(300, 360, 480, 1070), { fill: C.white, line: 6, seed: 680, grain: 0.2 });
    shape(ctx, ellipse(720, 900, 18, 18, 14), { fill: C.gold, line: 3, seed: 681, grain: 0.1 });
    for (let i = 0; i < 8; i++) { const u = (t * 1.6 + i / 8) % 1; shape(ctx, ellipse(170 + Math.sin(i) * 20, 700 + u * 500, 8, 14, 10), { fill: C.blueL, line: 2, seed: 682 + i, grain: 0, alpha: 1 - u * 0.5 }); }
    mist(ctx, 540, 1430, 1.2, SLATE, 0.35, t, 9, 1.0);
    tag(ctx, t, l14 + 0.5, 'เปิดน้ำทิ้งไว้นานๆ', 'the tap runs a long time', 540, 230, { px: 44, star: SLATE, align: 'center' });
  }
  if (t < l14) dial(ctx, 900, 380, 90, fr);
  if (apart && t < l14) tag(ctx, t, l13 + 0.4, 'เบาตัวแปลกๆ', 'strangely light', 80, 380, { px: 44, star: SUN });
  return { focus: [540, 900] };
}
// ------------------------------------------------------------------ 5. Mom changes: lines 15–18
function sKitchen(ctx, t, s) {
  const l15 = lt(15);
  kitchen(ctx, t);
  pan(ctx, 250, 990, t, 1);
  const M = { x: 460, y: 1420, s: 1.15, dir: 1, face: t > l15 + 1.6 ? 'shout' : 'angry', look2: [10, 0], armF: { a1: 0.3, a2: -0.3 } };
  aura(ctx, t, M, 0.55, 0.65, 3); mom(ctx, t, M);
  drawPerson(ctx, { look: DAD, x: 800, y: 1420, s: 1.2, dir: -1, face: 'wow', blink: 0, look2: [-8, 0], armF: { a1: -0.9, a2: -1.4 }, armB: { a1: -2.2, a2: -1.6 }, seed: 4 }, t);
  if (t > l15 + 1.6) { const k = pop(t, l15 + 1.6); balloon(ctx, 470, 560, 360 * k, 200 * k, 'jag', { col: SLATE, tx: 400, ty: 760, lines: k > 0.9 ? [{ s: 'ทำไม!', dy: 18, font: '600 60px Mitr' }] : [] }); }
  return { focus: [540, 900] };
}
function sAunty(ctx, t, s) {
  const l16 = lt(16);
  soi(ctx, t, 300);
  shape(ctx, rect(-100, 1080, 1300, 340), { fill: C.cream, line: 5, seed: 690, grain: 0.3 }); for (let i = 0; i < 12; i++) ink(ctx, [[i * 100, 1080], [i * 100, 1420]], 3, { seed: 691 + i, alpha: 0.4 });
  drawPerson(ctx, { look: AUNTY, x: 380, y: 1080 + 236 * 1.2, s: 1.2, legs: false, face: 'talk', look2: [10, 0], armF: { a1: -0.3, a2: -2.2 }, handF: 'flat', seed: 5, blink: blinkAt(t, 2.5) }, t);
  const B = { x: 820, y: 1080 + 236 * 1.0, s: 1.0, dir: -1, legs: false, face: 'worried', look2: [-8, 0] };
  aura(ctx, t, B, 0.8, 0.4, 5); boy(ctx, t, B);
  const k = pop(t, l16 + 0.4); balloon(ctx, 450, 420, 620 * k, 240 * k, 'soft', { col: C.coralD, tx: 420, ty: 620, lines: k > 0.9 ? [{ s: '"แม่แกเครียด', dy: -10, font: '600 44px Mitr' }, { s: 'เรื่องค่าเทอมแก"', dy: 46, font: '600 44px Mitr' }] : [] });
  return { focus: [600, 900] };
}
function sBurden(ctx, t, s) {
  const l17 = lt(17);
  bg(ctx, C.oat); sun(ctx, 540, 900, 1200, t, C.cream, 0.3);
  const k = pop(t, l17 + 0.2, 0.4);
  balloon(ctx, 540, 820, 860 * k, 900 * k, 'cloud', { col: C.cream });
  if (k > 0.9) {
    const M = { x: 420, y: 1180, s: 0.95, dir: 1, face: 'tired', hunch: 1.2, look2: [0, 10] };
    aura(ctx, t, M, 0.55, 0.5, 3);
    shape(ctx, rrect(580, 640, 200, 260, 30), { fill: C.kraft, line: 4.4, seed: 700, grain: 0.35 });
    text(ctx, 'ค่าเทอม', 680, 760, { font: '600 40px Mitr', fill: C.ink, align: 'center' }); text(ctx, 'FEES', 680, 810, { font: '34px Slab', fill: C.tomatoD, align: 'center' });
    mom(ctx, t, M);
  }
  tag(ctx, t, l17 + 0.8, 'ผมเป็นภาระ', "I'm a burden", 540, 1330, { px: 46, star: SLATE, align: 'center' });
  return { focus: [540, 900] };
}
function sLate(ctx, t, s) {
  const l18 = lt(18);
  bg(ctx, C.navyD); for (let i = 0; i < 10; i++) star(ctx, hash(i, 1) * 1080, 100 + hash(i, 2) * 500, 6, { n: 4, inner: 0.4, fill: C.cream, off: [0, 0] });
  floor(ctx, C.navy, 1420);
  shape(ctx, rect(140, 640, 700, 50), { fill: C.teal, line: 5, seed: 710, grain: 0.3 }); shape(ctx, rect(170, 690, 24, 730), { fill: C.tealD, line: 4, seed: 711, grain: 0.2 }); shape(ctx, rect(790, 690, 24, 730), { fill: C.tealD, line: 4, seed: 712, grain: 0.2 });
  shape(ctx, rect(240, 1180, 520, 30), { fill: C.kraft, line: 4, seed: 713, grain: 0.3 });
  sitLegs(ctx, 520, 1180, 1.0, 1, C.khaki, C.ink);
  const B = { x: 480, y: 1180 + 236 * 1.05, s: 1.05, legs: false, face: 'sad', look2: [0, 12], hunch: 0.5 };
  aura(ctx, t, B, 0.92, 0.6, 5); boy(ctx, t, B);
  clock(ctx, 900, 420, 70, 7, 30, { rim: C.teal });
  tag(ctx, t, l18 + 0.3, 'กลับบ้านดึก', 'home late', 80, 230, { px: 46, star: CHAR });
  return { focus: [480, 900] };
}
// ------------------------------------------------------------------ 6. the night without the hug: lines 19–20
function sNight(ctx, t, s) {
  const l19 = lt(19);
  bg(ctx, C.navyD);
  shape(ctx, rrect(700, 220, 260, 300, 8), { fill: C.navy, line: 5, seed: 720, grain: 0.2 }); shape(ctx, ellipse(830, 340, 50, 50, 24), { fill: C.cream, line: 0, off: [0, 0], grain: 0.2 });
  shape(ctx, rect(80, 1100, 920, 120), { fill: C.teak, line: 5, seed: 721, grain: 0.3 }); shape(ctx, rrect(100, 1040, 300, 80, 30), { fill: C.white, line: 4, seed: 722, grain: 0.2 });
  const fill = ss(seg(t, l19, l19 + 4));
  for (let i = 0; i < 7; i++) { const u = (t * 0.1 + i / 7) % 1; shape(ctx, ellipse(200 + hash(i, 4) * 700, 1040 - u * 900 * fill, 160 + u * 160, 110 + u * 90, 24), { fill: CHAR, line: 0, off: [0, 0], grain: 0.5, alpha: 0.4 * fill * (1 - u * 0.5) }); }
  // lying awake: a head on the pillow, eyes open
  ctx.save(); ctx.translate(250, 1030); ctx.rotate(-Math.PI / 2); drawPerson(ctx, { look: { ...BOY, bag: false }, x: 0, y: 470 * 0.8, s: 0.8, legs: false, face: 'annoyed', blink: 0, look2: [8, 0], shadow: false }, t); ctx.restore();
  shape(ctx, rrect(330, 980, 620, 130, 40), { fill: C.blueD, line: 4.4, seed: 723, grain: 0.3 });
  tag(ctx, t, l19 + 1.0, 'นอนไม่หลับทั้งคืน', 'awake all night', 540, 230, { px: 44, star: CHAR, align: 'center' });
  return { focus: [400, 900] };
}
function sMorning(ctx, t, s) {
  const l20 = lt(20);
  kitchen(ctx, t);
  sun(ctx, 300, 700, 1200, t, SUN, 0.35);
  pan(ctx, 250, 990, t, 0);
  const M = { x: 460, y: 1420, s: 1.15, dir: 1, face: 'smile', blink: 1, look2: [6, 4], armF: { a1: 0.3, a2: -0.3 } };
  aura(ctx, t, M, 0, 0.7, 3); mom(ctx, t, M);
  [0.4, 1.4, 2.4].forEach((d, i) => popText(ctx, t, l20 + d, '♪', 520 + i * 40, 700 - i * 30, { font: '60px Slab', fill: C.ink, life: 1.6 }));
  const B = { x: 860, y: 1420, s: 1.05, dir: -1, face: 'wow', blink: 0, look2: [-8, 0] };
  aura(ctx, t, B, 0.95, 0.5, 5); boy(ctx, t, B);
  tag(ctx, t, l20 + 1.0, 'แม่กลับมาเป็นสีเหลือง', 'Mom was yellow again', 540, 230, { px: 44, star: SUN, align: 'center' });
  return { focus: [360, 900] };
}
// ------------------------------------------------------------------ 7. the flip: lines 21–26
function sRule3(ctx, t, s) {
  const l21 = lt(21);
  bg(ctx, C.oat); sun(ctx, 540, 900, 1200, t, C.cream, 0.3);
  const k = pop(t, l21 + 0.2, 0.35);
  ctx.save(); ctx.translate(540, 860); ctx.scale(k, k);
  shape(ctx, rrect(-440, -300, 880, 600, 24), { fill: C.paper, line: 5, seed: 730, grain: 0.2, off: [8, 6] });
  star(ctx, -300, -180, 110, { n: 16, inner: 0.84, fill: C.white, off: [0, 0] }); shape(ctx, ellipse(-300, -180, 90, 90, 40), { fill: SUN, line: 5, seed: 731, grain: 0.3 }); text(ctx, '3', -300, -142, { font: '100px Slab', fill: C.ink, align: 'center', plate: C.white, off: [5, 5] });
  text(ctx, 'กอดครบหนึ่งนาที', 80, -170, { font: '600 62px Mitr', fill: C.ink, align: 'center' });
  text(ctx, 'สีสลับกัน', 80, -90, { font: '600 62px Mitr', fill: C.ink, align: 'center', plate: SUN, off: [4, 4] });
  dial(ctx, 0, 140, 110, seg(t, l21 + 0.6, l21 + 3.0));
  ctx.restore();
  return { focus: [540, 860] };
}
function sFlip(ctx, t, s) {
  const l22 = lt(22), l23 = lt(23), l24 = lt(24), l25 = lt(25);
  bg(ctx, C.oat);
  header(ctx, t, l22, 'แม่ไม่ได้แค่กอด', 'NOT JUST A HUG', 170);
  const hugCard = (c, flow) => { bg(c, tint(SUN, 0.55)); const M = { x: -80, y: 160, s: 0.42, dir: 1, face: 'closed', blink: 1, armF: HUG_M, armB: HUG_MB }, B = { x: 20, y: 160, s: 0.4, dir: -1, face: 'annoyed', blink: 0 };
    mist(c, M.x, M.y, 0.46, moodOf(lerp(0.05, 0.5, flow)), 0.6, t, 3); mist(c, B.x, B.y, 0.44, moodOf(lerp(0.9, 0.4, flow)), 0.6, t, 5); boy(c, t, B); mom(c, t, M);
    if (flow > 0) for (let i = 0; i < 5; i++) { const u = (t * 0.8 + i / 5) % 1; shape(c, ellipse(lerp(40, -100, u), -40 + Math.sin(u * 6) * 20, 10, 10, 10), { fill: CHAR, line: 0, off: [0, 0], grain: 0, alpha: 0.7 }); shape(c, ellipse(lerp(-100, 40, u), 0 + Math.cos(u * 6) * 20, 10, 10, 10), { fill: SUN, line: 2, seed: 740, grain: 0 }); }
    caption2(c, flow > 0 ? 'ดึงสีเทาไปไว้ที่ตัวเอง' : 'กอดทุกวัน', flow > 0 ? 'taking my grey into herself' : 'a hug every day', 230, 0, { px: 36 }); };
  const cards = [
    [l23 + 0.2, 430, c => hugCard(c, 0), c => hugCard(c, 1)],
    [l24 + 0.2, 790, c => { bg(c, C.cream); caption2(c, '1 2 3 … 60', 'counting', 0, 10, { px: 56 }); }, c => { bg(c, C.cream); dial(c, -220, 0, 90, 1); caption2(c, 'ต้องครบหนึ่งนาที', 'it had to be a full minute', 120, 10, { px: 40 }); }],
    [l25 + 0.2, 1150, c => { bg(c, C.white); for (let i = 0; i < 6; i++) shape(c, ellipse(-250, -100 + i * 40, 7, 12, 10), { fill: C.blueL, line: 2, seed: 741 + i, grain: 0 }); caption2(c, 'เปิดน้ำนานๆ', 'tap running', 100, 10, { px: 44 }); },
                     c => { bg(c, tint(C.blueL, 0.4)); mist(c, -220, 150, 0.4, SLATE, 0.6, t, 9); mom(c, t, { x: -220, y: 150, s: 0.4, legs: false, face: 'cry', tears: true, blink: 1, hunch: 0.8 }); for (let i = 0; i < 4; i++) shape(c, ellipse(-340, -90 + ((t * 120 + i * 40) % 160), 6, 10, 10), { fill: C.blueL, line: 2, seed: 750 + i, grain: 0 }); caption2(c, 'ไม่ให้ผมได้ยินเสียงร้องไห้', "so I wouldn't hear her cry", 120, 10, { px: 36 }); }],
  ];
  cards.forEach(([tf, y, fr, bk], i) => { if (t < tf - 0.8) return; const k = pop(t, tf - 0.8); ctx.save(); ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y); flipCard(ctx, t, tf, 540, y, 900, 330, fr, bk, { seed: i, frontBg: C.cream, backBg: C.cream }); ctx.restore(); });
  return { focus: [540, 790] };
}
function sChose(ctx, t, s) {
  const l26 = lt(26);
  kitchen(ctx, t);
  pan(ctx, 250, 990, t, 0.6);
  const M = { x: 460, y: 1420, s: 1.15, dir: 1, face: 'tired', look2: [6, 4] };
  aura(ctx, t, M, 0.55, 0.65, 3); mom(ctx, t, M);
  const B = { x: 860, y: 1420, s: 1.05, dir: -1, face: 'sad', tears: true, blink: 0, look2: [-8, 0], armF: t > l26 + 2.0 ? MOUTH : undefined };
  boy(ctx, t, B);
  // his grey, drawn as a thread from him to her
  for (let i = 0; i < 6; i++) { const u = (t * 0.4 + i / 6) % 1; shape(ctx, ellipse(lerp(820, 420, u), 900 + Math.sin(u * 8) * 40, 26, 18, 14), { fill: CHAR, line: 0, off: [0, 0], grain: 0.4, alpha: 0.5 }); }
  tag(ctx, t, l26 + 1.2, 'แม่เลือกเป็นสีเทาแทนผม', 'she chose to be grey instead of me', 540, 230, { px: 40, star: SUN, align: 'center' });
  return { focus: [600, 900] };
}
// ------------------------------------------------------------------ 8. echo: lines 27–31
function sOffice(ctx, t, s) {
  const l27 = lt(27), l28 = lt(28);
  wall(ctx, C.cream, 0.2); shape(ctx, rrect(320, 200, 440, 300, 10), { fill: tint(C.olive, 0.5), line: 5, seed: 760, grain: 0.2 });
  floor(ctx, C.oat, 1420);
  const B = { x: 230, y: 1140 + 236 * 0.95, s: 0.95, legs: false, face: 'talk', look2: [8, 0] };
  aura(ctx, t, B, lerp(0.7, 0.35, seg(t, l27, l28 + 2)), 0.45, 5); boy(ctx, t, B);
  const M = { x: 450, y: 1140 + 236 * 1.0, s: 1.0, legs: false, face: 'worried', look2: [-8, 0] };
  aura(ctx, t, M, 0.45, 0.45, 3); mom(ctx, t, M);
  drawPerson(ctx, { look: TEACH, x: 760, y: 1140 + 236 * 1.0, s: 1.0, legs: false, dir: -1, face: 'smile', look2: [-8, 0], seed: 6 }, t);
  tableTop(ctx, 1140, C.teak, 60, 1020);
  if (t > l28) [[880, 1], [990, -1]].forEach(([x, d], i) => drawPerson(ctx, { look: BULLY, x: x + 60, y: 1420, s: 0.85, dir: -1, face: 'sad', look2: [0, 12], headTilt: 0.15, seed: 40 + i }, t));
  tag(ctx, t, l27 + 0.4, 'เล่าให้แม่ฟังทั้งหมด', 'I told Mom everything', 80, 230, { px: 42, star: SUN, t1: l28 });
  return { focus: [450, 900] };
}
function sReturn(ctx, t, s) {
  const l29 = lt(29), l30 = lt(30), l31 = lt(31);
  doorway(ctx, t, { inside: tint(C.sun, 0.55) });
  const arrive = ss(seg(t, l29 + 0.6, l29 + 2.4)), hugK = seg(t, l30 + 0.2, l31), hugging = t > l30 + 0.2;
  const mk = hugging ? lerp(0.5, 0.15, hugK) : 0.5, bk = hugging ? lerp(0.15, 0.4, hugK) : 0.15;
  const B = { x: hugging ? 600 : 640, y: 1430, s: 1.05, dir: -1, face: hugging ? 'closed' : 'smile', blink: hugging ? 1 : blinkAt(t, 3), armF: hugging ? HUG_M : undefined, armB: hugging ? HUG_MB : undefined, headTilt: t > l31 + 1.0 ? Math.sin(t * 3) * 0.05 : 0 };
  const M = { x: hugging ? 470 : lerp(-120, 360, arrive), y: 1430, s: 1.15, dir: 1, face: hugging ? 'wow' : 'tired', blink: 0, walk: !hugging && arrive < 1 ? walkPh(t) : null, hold: hugging && hugK < 0.15 ? null : !hugging ? { hand: 'F', draw: (c, x, y) => shape(c, rrect(x - 30, y - 10, 70, 90, 12), { fill: C.white, line: 3.4, seed: 770, grain: 0.2 }) } : null, armF: hugging && hugK > 0.2 ? HUG_M : undefined };
  if (hugging && hugK < 0.3) shape(ctx, rrect(330, 1340, 80, 90, 12), { fill: C.white, line: 3.4, seed: 771, grain: 0.2 });
  aura(ctx, t, M, mk, 0.6, 3); aura(ctx, t, B, bk, 0.6, 5);
  if (hugging) { mom(ctx, t, M); boy(ctx, t, B); } else { boy(ctx, t, B); mom(ctx, t, M); }
  if (hugging) { for (let n = 1; n <= 60; n++) { const tn = l30 + 0.2 + (n - 1) * (l31 - l30 - 0.2) / 60; if (t > tn && t < tn + 1.0 && (n <= 3 || n % 5 === 0)) popText(ctx, t, tn, String(n), 620 + (n % 3) * 20, 820, { font: '40px Slab', fill: C.ink, life: 1.0, rise: 80 }); } dial(ctx, 900, 380, 90, hugK); }
  if (t > l31 + 0.4) tag(ctx, t, l31 + 0.4, 'หนักแค่ไหน', 'how heavy it was', 80, 380, { px: 46, star: SUN });
  return { focus: [540, 900] };
}
// ------------------------------------------------------------------ 9. the psychology: lines 32–35
function face(ctx, x, y, r, mood, k = 0) { shape(ctx, ellipse(x, y, r, r * 1.08, 30), { fill: C.skin, line: 4, seed: 780, grain: 0.1 }); [-1, 1].forEach(d => shape(ctx, ellipse(x + d * r * 0.36, y - r * 0.1, r * 0.08, r * 0.12, 10), { fill: C.ink, line: 0, off: [0, 0], grain: 0 })); const m = lerp(1, -1, mood); ink(ctx, spline([[x - r * 0.35, y + r * 0.4 - m * r * 0.08], [x, y + r * 0.4 + m * r * 0.16], [x + r * 0.35, y + r * 0.4 - m * r * 0.08]], false, 5), 4, { seed: 781 }); }
function sPsych(ctx, t, s) {
  const l32 = lt(32), l33 = lt(33), l34 = lt(34), l35 = lt(35);
  bg(ctx, C.cream);
  if (t < l33) {
    header(ctx, t, l32, 'อารมณ์ติดต่อกันได้จริงๆ', 'MOODS REALLY SPREAD', 230);
    const w = ss(seg(t, l32 + 1.0, l32 + 2.5));
    mist(ctx, 330, 1100, 0.9, mix(SUN, SLATE, w), 0.4, t, 1); mist(ctx, 750, 1100, 0.9, SLATE, 0.4, t, 2);
    face(ctx, 330, 800, 130, w); face(ctx, 750, 800, 130, 1);
    return { focus: [540, 900] };
  }
  if (t < l34) { conceptCard(ctx, t, l33 + 0.2, ['การแพร่กระจาย', 'ทางอารมณ์'], ['EMOTIONAL', 'CONTAGION'], SUN); return { focus: [540, 900] }; }
  header(ctx, t, l34, 'เลียนแบบโดยไม่รู้ตัว', 'WE MIRROR WITHOUT NOTICING', 230);
  for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) { const i = r * 4 + c, tg = l34 + 0.6 + i * 0.35, m = ss(seg(t, tg, tg + 0.3)); mist(ctx, 170 + c * 250, 900 + r * 380, 0.5, mix(SUN, SLATE, t > l35 ? m : m * 0.3), t > l35 ? 0.5 : 0.15, t, i); face(ctx, 170 + c * 250, 640 + r * 380, 90, m); }
  return { focus: [540, 900] };
}
// ------------------------------------------------------------------ 10. three things: lines 36–39, final 40
function sTips(ctx, t, s) {
  return listCard(ctx, t, s, { th: 'คนในบ้านหงุดหงิด ลองทำ 3 อย่าง', en: 'TRY THREE THINGS', bg: C.oat, rows: [
    [lt(37), 'เขารับอารมณ์ของใครมา อาจเป็นของเรา', 'whose mood did they pick up?', big((c, tt, k) => { mist(c, -30, 60, 0.28, SLATE, 0.6, tt, 1); text(c, '?', -30, -10, { font: '60px Slab', fill: C.ink, align: 'center' }); if (k > 0.4) { ink(c, spline([[0, -20], [36, -50], [50, 0]], false, 5), 4, { seed: 790, color: C.tomato }); text(c, 'เรา', 50, 36, { font: '600 24px Mitr', fill: C.tomato, align: 'center' }); } })],
    [lt(38), 'หายใจลึกๆ สักนาที ก่อนเข้าบ้าน', 'breathe a minute before you go in', big((c, tt, k) => { shape(c, rect(10, -60, 56, 110), { fill: C.teak, line: 4, seed: 791, grain: 0.3 }); mist(c, -34, 60, 0.26, mix(CHAR, SUN, k), 0.6, tt, 2); dial(c, -34, -40, 18, k); })],
    [lt(39), 'มีเรื่องหนัก พูดออกมา ให้ช่วยแบก', 'say it, carry it together', big((c, tt, k) => { shape(c, rrect(-36, -24, 72, 54, 12), { fill: C.kraft, line: 4, seed: 792, grain: 0.3 }); drawHand(c, -50, 4, 0, 'fist', 1, 0.8, C.skin); drawHand(c, 50, 4, Math.PI, 'fist', -1, 0.8, C.skin); })],
  ] });
}
function sFinal(ctx, t, s) {
  doorway(ctx, t, { inside: tint(C.sun, 0.45) });
  const M = { x: 400, y: 1430, s: 1.15, dir: 1, face: 'smile', look2: [6, 0] }, B = { x: 680, y: 1430, s: 1.05, dir: -1, face: 'smile', look2: [-6, 0] };
  aura(ctx, t, M, 0.22, 0.55, 3); aura(ctx, t, B, 0.22, 0.55, 5); mom(ctx, t, M); boy(ctx, t, B);
  return { focus: [540, 900] };
}

// ------------------------------------------------------------------ timeline + sound events
const SHOTS = [['hook', 0, 'none'], ['stall', 1, 'cut'], ['rules', 3, 'iris'], ['school', 7, 'wipe'], ['walk', 9, 'wipe'], ['door', 10, 'cut'], ['hug', 11, 'iris'],
  ['kitchen', 15, 'wipe'], ['aunty', 16, 'cut'], ['burden', 17, 'cut'], ['late', 18, 'wipe'], ['night', 19, 'iris'], ['morning', 20, 'wipe'], ['rule3', 21, 'iris'], ['flip', 22, 'cut'], ['chose', 26, 'cut'],
  ['office', 27, 'wipe'], ['return', 29, 'iris'], ['psych', 32, 'wipe'], ['tips', 36, 'wipeUp'], ['final', 40, 'iris']];
const FN = { hook: sHook, stall: sStall, rules: sRules, school: sSchool, walk: sWalk, door: sDoor, hug: sHug, kitchen: sKitchen, aunty: sAunty, burden: sBurden, late: sLate, night: sNight, morning: sMorning, rule3: sRule3, flip: sFlip, chose: sChose, office: sOffice, return: sReturn, psych: sPsych, tips: sTips, final: sFinal };
function cues(ev) {
  for (let k = 0; k < 6; k++) ev(lt(0) + k * 0.5, 'step', { gain: 0.3 });
  ev(lt(1) + 0.3, 'pop', { gain: 0.5 }); ev(lt(2), 'whoosh_soft', { gain: 0.5 });
  [4, 5, 6].forEach(i => { ev(lt(i) - 0.1, 'stamp'); ev(lt(i) + 0.1, 'thump_card', { gain: 0.6 }); });
  for (let k = 0; k < 4; k++) ev(lt(8) + 0.4 + k * 1.1, 'swish', { gain: 0.4 });
  for (let k = 0; k < 6; k++) ev(lt(9) + k * 0.7, 'step', { gain: 0.35 }); ev(lt(9) + 1.6, 'can');
  ev(lt(10) + 0.2, 'door', { gain: 0.5 }); ev(lt(10) + 0.4, 'tick', { gain: 0.5 });
  ev(lt(11), 'rustle', { gain: 0.5 }); for (let n = 0; n < 12; n++) ev(lt(11) + n * (lt(13) - lt(11)) / 12, 'tick', { gain: 0.35 });
  ev(lt(13), 'chime_soft'); ev(lt(14) + 0.2, 'door', { gain: 0.4 }); ev(lt(14) + 0.3, 'tap_water');
  ev(lt(15) + 0.3, 'sizzle'); ev(lt(15) + 1.6, 'pop'); ev(lt(16) + 0.4, 'pop', { gain: 0.5 }); ev(lt(17) + 0.2, 'whoosh_soft', { gain: 0.5 }); ev(lt(17) + 0.4, 'thump_card', { gain: 0.5 });
  ev(lt(19) + 2.0, 'thump_card', { gain: 0.4 }); ev(lt(20) + 0.4, 'chime_soft');
  ev(lt(21) + 0.2, 'stamp'); for (let n = 0; n < 6; n++) ev(lt(21) + 0.6 + n * 0.4, 'tick', { gain: 0.35 });
  [lt(23) + 0.2, lt(24) + 0.2, lt(25) + 0.2].forEach(tf => { ev(tf - 0.8, 'pop', { gain: 0.4 }); ev(tf, 'flip'); });
  ev(lt(25) + 0.3, 'tap_water', { gain: 0.6 });
  for (let k = 0; k < 5; k++) ev(lt(29) + 0.6 + k * 0.4, 'step', { gain: 0.35 }); ev(lt(30) + 0.2, 'rustle', { gain: 0.5 }); ev(lt(30) + 0.3, 'drop', { gain: 0.5 });
  for (let n = 0; n < 12; n++) ev(lt(30) + 0.2 + n * (lt(31) - lt(30)) / 12, 'tick', { gain: 0.35 }); ev(lt(31), 'chime_soft');
  ev(lt(33) + 0.2, 'stamp'); for (let i = 0; i < 8; i++) ev(lt(34) + 0.6 + i * 0.35, 'tap', { gain: 0.4 });
  [37, 38, 39].forEach(i => { ev(lt(i) - 0.1, 'stamp'); ev(lt(i) + 0.1, 'thump_card', { gain: 0.6 }); });
}
const F = makeFilm({ shots: SHOTS, FN, accent: SUN, events: cues, endFocus: [540, 900] });
export const setup = F.setup, DUR = F.DUR, renderFilm = F.renderFilm, texts = F.texts, events = F.events;
