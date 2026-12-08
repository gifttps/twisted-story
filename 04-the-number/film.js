// "เลขบนหัวลุงคนนั้น · The Number Above His Head" — Mid-century Cartoon, 1080x1920.
// Every shot starts on a narration line (lines.json: real voice times after tools/align.py, estimates before).
// Bodies are held drawings; hands, eyes, mouths, numbers and the camera move. Poses step on twos.
import { setClock, shape, plane, ink, rays, ellipse, rect, rrect, spline, move, xform, star, sparkle, text, fit, measure, dashed,
  paperFinish, kidney, boomerang, clamp, lerp, seg, ss, eo, eio, back, twos, TAU, hash } from './engine/toon.js';
import { C, drawPerson, drawMed, drawHand, chip, cup, napkin, clock, watch, balloon } from './engine/people.js';

const W = 1080, H = 1920;
let ST = [], LN = [], SH = [], EVS = [], DUR_ = 0;

// ------------------------------------------------------------------ colour helpers
const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, k) => { const A = hx(a), B = hx(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
const tint = (c, k) => mix(c, '#FFFFFF', k), shade = (c, k) => mix(c, '#2A211C', k);

// ------------------------------------------------------------------ timeline
// shots: [id, first line, transition into it]
const SHOTS = [
  ['hook', 0, 'none'], ['rules', 3, 'wipe'], ['rule1', 4, 'iris'], ['rule2', 5, 'iris'], ['rule3', 7, 'iris'], ['rule4', 8, 'wipeUp'],
  ['street', 9, 'wipe'], ['cafe', 10, 'cut'], ['wait', 19, 'wipe'], ['sorry', 21, 'cut'], ['run', 23, 'cut'],
  ['week', 25, 'wipe'], ['box', 26, 'cut'], ['hosp', 29, 'iris'], ['over', 33, 'iris'], ['monday', 35, 'wipe'],
  ['smile', 39, 'cut'], ['echo', 41, 'wipe'], ['psych', 42, 'wipeUp'], ['tips', 47, 'wipe'], ['final', 51, 'wipe'],
];
const TR = { iris: 0.55, wipe: 0.38, wipeUp: 0.42, cut: 0, none: 0 };
export function setup(story, lines) {
  ST = story; LN = lines.map((l, i) => ({ ...l, en: story[i].en, th: story[i].th }));
  DUR_ = +(LN[LN.length - 1].t1 + 4.2).toFixed(2);
  SH = SHOTS.map(([id, l, tr], k) => ({ id, l, tr, k, t0: k === 0 ? 0 : Math.max(0, LN[l].t0 - 0.12) }));
  SH.forEach((s, k) => s.t1 = k < SH.length - 1 ? SH[k + 1].t0 : DUR_);
  buildEvents();
}
export const DUR = () => DUR_;
const lt = i => LN[i].t0, le = i => LN[i].t1;
const shot = id => SH.find(s => s.id === id);
export function events() { return EVS; }

// ------------------------------------------------------------------ helpers
function cam(ctx, cx, cy, z = 1) { ctx.translate(W / 2, H / 2); ctx.scale(z, z); ctx.translate(-cx, -cy); }
function bg(ctx, col) { ctx.fillStyle = col; ctx.fillRect(-4000, -4000, 9080, 9920); }
const pop = (t, t0, d = 0.28) => back(seg(t, t0, t0 + d), 1.9);
const T2 = t => twos(t);                               // poses on twos
const blinkAt = (t, every = 3.1, off = 0) => ((t + off) % every) < 0.13 ? 1 : 0;
function floor(ctx, col, y) {
  plane(ctx, rect(-3000, y, 9000, 3000), shade(col, 0.16), { grain: 0.3 });
  ink(ctx, [[-400, y], [W * 0.3, y + 1], [W * 0.38, y], [W + 400, y - 2]], 4, { breaks: 0.35, seed: 5, taper: true });
}
function wall(ctx, col) { bg(ctx, tint(col, 0.45)); }
function sun(ctx, x, y, r, t, col = C.cream, a = 0.55) { rays(ctx, x, y, 30, r, col, { rot: t * 0.04, alpha: a }); }
// round call-out (frame in frame) with a dashed leader to its subject
function callout(ctx, t, t0, cx, cy, r, inner, bgc, leader, t1 = 1e9) {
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
function tag(ctx, t, t0, th, en, x, y, o = {}) {
  const k = pop(t, t0) * (1 - ss(seg(t, o.t1 ?? 1e9, (o.t1 ?? 1e9) + 0.2))); if (k <= 0.01) return;
  const ft = fit(ctx, th, '500 {px}px Mitr', o.px || 38, o.maxW || 560, 1, 24), fe = en ? fit(ctx, en, '500 {px}px Jost', (o.px || 38) * 0.66, o.maxW || 560, 1, 18) : null;
  const w = Math.max(measure(ctx, ft.lines[0], ft.font), fe ? measure(ctx, fe.lines[0], fe.font) : 0) + 96, h = 34 + ft.px * 1.25 + (fe ? fe.px * 1.3 : 0);
  const X = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 14), { fill: C.paper, line: 3.6, seed: 710, grain: 0.15, off: [6, 5] });
  star(ctx, X + 38, y + h / 2, 16, { n: 8, inner: 0.42, fill: o.star || C.tomato, off: [0, 0], rot: t * 0.6 });
  text(ctx, ft.lines[0], X + 66, y + 14 + ft.px * 1.0, { font: ft.font, fill: C.ink });
  if (fe) text(ctx, fe.lines[0], X + 66, y + 18 + ft.px * 1.25 + fe.px * 0.95, { font: fe.font, fill: '#5A4A40' });
  ctx.restore();
}
// the numbered medallion stamp (rules and tips)
function medal(ctx, t, tStamp, x, y, n, r = 92, col = C.mustard) {
  const k = pop(t, tStamp, 0.24); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.rotate((1 - k) * 0.4);
  star(ctx, 0, 0, r * 1.22, { n: 16, inner: 0.84, fill: C.white, off: [0, 0], rot: n * 0.2 });
  shape(ctx, ellipse(0, 0, r, r, 64), { fill: col, line: 5, seed: 730 + n, grain: 0.3 });
  text(ctx, String(n), 0, r * 0.4, { font: `${Math.round(r * 1.1)}px Slab`, fill: C.ink, plate: C.white, off: [5, 5], align: 'center' });
  ctx.restore();
}
function header(ctx, t, t0, th, en, y = 200, col = C.ink) {
  const k = eo(seg(T2(t), t0, t0 + 0.35)); if (k <= 0) return;
  ctx.save(); ctx.translate(-(1 - k) * 700, 0);
  const f = fit(ctx, th, '600 {px}px Mitr', 76, 940, 1, 40);
  text(ctx, f.lines[0], W / 2, y, { font: f.font, fill: col, plate: C.white, off: [4, 4], align: 'center' });
  if (en) text(ctx, en, W / 2, y + 58, { font: '34px Slab', fill: col, align: 'center', track: 3 });
  ctx.restore();
}

// ------------------------------------------------------------------ the townspeople
const TOWN = [
  { body: C.teal, bodyD: C.tealD, n: 100, hair: '#2E211C' }, { body: C.tomato, bodyD: C.tomatoD, n: 92, hair: '#6B4A2E' },
  { body: C.plumL, bodyD: C.plum, n: 87, hair: '#2E211C' }, { body: C.blue, bodyD: C.blueD, n: 76, hair: '#3A2A22' },
  { who: 'oldman', n: 3 }, { body: C.oliveL, bodyD: C.olive, n: 95, hair: '#2E211C' },
];
function townRow(ctx, t, o) {
  TOWN.forEach((p, i) => {
    const x = i * 340, isOld = p.who === 'oldman';
    const walk = o.still || (isOld && o.oldStops) ? null : (T2(t) * 2 + i * 0.5) % 2;
    const med = isOld ? { n: o.oldN ?? 3, crack: (o.oldN ?? 3) === 3, flick: (o.oldN ?? 3) === 3, grey: o.oldN === 0 } : { n: p.n, seed: i };
    drawPerson(ctx, { who: p.who || 'town', body: p.body, bodyD: p.bodyD, hair: p.hair, x, y: 1380, s: 1.05, seed: i,
      face: isOld ? (o.oldSmile ? 'smile' : 'tired') : 'neutral', blink: blinkAt(t, 2.7, i), walk, med, dir: 1 }, t);
  });
}

// ------------------------------------------------------------------ 1 HOOK
function sHook(ctx, t, s) {
  const u = t - s.t0;
  wall(ctx, C.coral); sun(ctx, 540, 700, 1400, t, C.cream, 0.35);
  const slide = ss(seg(u, 0, lt(1) + 1.6)), push = ss(seg(t, lt(2) - 0.2, lt(2) + 1.4));
  const cx = lerp(200, 1360, slide), cy = lerp(960, 820, push), z = lerp(1, 1.34, push);
  ctx.save(); cam(ctx, cx, cy, z);
  floor(ctx, C.coral, 1380);
  townRow(ctx, t, { oldStops: true });
  ctx.restore();
  // clock call-out on "ตั้งแต่เจ็ดโมงเช้า"
  callout(ctx, t, lt(2) + 1.3, 230, 330, 140, c => clock(c, 0, 0, 92, 7, 0), C.cream, null);
  return { focus: [540, 600] };
}
// ------------------------------------------------------------------ 2 RULES
const RULE_BG = { rules: C.oat, rule1: C.oat, rule2: C.oat, rule3: C.blueL, rule4: '#DCD5C8' };
function sRules(ctx, t, s) {
  bg(ctx, C.oat);
  for (let i = 0; i < 4; i++) medal(ctx, t, s.t0 + 0.25 + i * 0.22, 190 + i * 233, 820, i + 1, 86);
  header(ctx, t, s.t0, 'กฎของเมืองนี้มี 4 ข้อ', 'FOUR RULES', 520);
  // a small row of medallion heads, waiting
  for (let i = 0; i < 4; i++) drawMed(ctx, 190 + i * 233, 1180, 46, { n: [100, 64, 30, 0][i], grey: i === 3, seed: i }, t);
  return { focus: [190, 820] };
}
function ruleHead(ctx, t, s, n, th, en) {
  medal(ctx, t, s.t0 - 0.05, 150, 210, n, 78);
  const f = fit(ctx, th, '600 {px}px Mitr', 56, 760, 2, 34);
  f.lines.forEach((l, i) => text(ctx, l, 262, 196 + i * f.px * 1.2, { font: f.font, fill: C.ink }));
  text(ctx, en, 264, 196 + f.lines.length * f.px * 1.2 + 6, { font: '500 30px Jost', fill: '#5A4A40' });
}
function sRule1(ctx, t, s) {
  const u = t - s.t0; bg(ctx, C.oat); floor(ctx, C.oat, 1320);
  ruleHead(ctx, t, s, 1, 'ตื่นนอนทุกครั้ง เลขจะเต็ม 100', 'Every time you wake up: 100');
  // a bed, a figure sits up on the beat, the number rolls up like an odometer
  const up = ss(seg(T2(t), s.t0 + 0.8, s.t0 + 1.3));
  shape(ctx, rrect(150, 1110, 780, 210, 20), { fill: C.blueL, line: 4.4, seed: 801, grain: 0.3 });
  shape(ctx, rrect(130, 980, 60, 340, 12), { fill: C.kraft, line: 4, seed: 802, grain: 0.3 });
  shape(ctx, rrect(890, 1060, 60, 260, 12), { fill: C.kraft, line: 4, seed: 803, grain: 0.3 });
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1150); ctx.clip();
  drawPerson(ctx, { who: 'town', body: C.teal, bodyD: C.tealD, x: 380, y: 1430 - up * 180, s: 1.15, face: up > 0.5 ? 'smile' : 'closed', legs: false }, t);
  ctx.restore();
  shape(ctx, spline([[260, 1150], [920, 1130], [930, 1300], [250, 1300]], true, 4), { fill: C.blue, line: 4.4, seed: 804, grain: 0.3 });
  const n = Math.round(lerp(0, 100, ss(seg(t, s.t0 + 1.2, s.t0 + 2.4))));
  if (up > 0.2) drawMed(ctx, 380, 1430 - up * 180 - 640 * 1.15, 66, { n }, t);
  if (n === 100) for (let i = 0; i < 6; i++) sparkle(ctx, 380 + Math.cos(i) * 110, 560 + Math.sin(i * 1.7) * 90, 18 * pop(t, s.t0 + 2.4 + i * 0.05), { fill: C.white, rot: t });
  return { focus: [380, 560] };
}
function sRule2(ctx, t, s) {
  bg(ctx, C.oat);
  ruleHead(ctx, t, s, 2, 'คำร้าย −10   คำดี +1', 'Unkind word −10 · kind word +1');
  const kind = lt(6), split = 1120;
  // top block: tomato — the unkind sentence
  plane(ctx, rect(0, 420, W, split - 420), tint(C.tomato, 0.35), { grain: 0.3 });
  plane(ctx, rect(0, split, W, 1420 - split), tint(C.teal, 0.45), { grain: 0.3, alpha: ss(seg(t, kind - 0.3, kind)) });
  ink(ctx, [[0, split], [W, split]], 5, { seed: 811, breaks: 0.2 });
  // speakers: small figures, cropped at the waist
  const hit = s.t0 + 0.9, n1 = t < hit + 0.25 ? 100 : 90;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 420, W, split - 420); ctx.clip();
  drawPerson(ctx, { who: 'town', body: C.plumL, bodyD: C.plum, x: 230, y: 1300, s: 0.95, face: 'annoyed', legs: false, armF: { a1: 0.2, a2: -0.1 }, handF: 'point' }, t);
  drawPerson(ctx, { who: 'town', body: C.blue, bodyD: C.blueD, x: 830, y: 1300, s: 0.95, face: t > hit ? 'sad' : 'neutral', legs: false, dir: -1 }, t);
  ctx.restore();
  drawMed(ctx, 830, 1300 - 640 * 0.95, 56, { n: n1, seed: 2 }, t);
  if (t > hit - 0.3) balloon(ctx, 520, 610, 260 * pop(t, hit - 0.3), 150 * pop(t, hit - 0.3), 'jag', { tx: 340, ty: 760 });
  if (t > hit) { const k = seg(t, hit, hit + 1.2); text(ctx, '−10', 900, 560 + k * 80, { font: '86px Slab', fill: C.tomatoD, plate: C.white, off: [4, 4], align: 'center', alpha: 1 - ss(seg(t, hit + 2.2, hit + 2.8)) }); }
  // bottom block: turquoise — the kind sentence and the folded note
  if (t > kind - 0.3) {
    const n2 = t < kind + 0.8 ? 90 : 91;
    ctx.save(); ctx.beginPath(); ctx.rect(0, split, W, 1420 - split); ctx.clip();
    drawPerson(ctx, { who: 'town', body: C.mustardL, bodyD: C.mustard, x: 230, y: 1700, s: 0.9, face: 'smile', legs: false, armF: { a1: 0.1, a2: 0.0 }, handF: 'flat' }, t);
    drawPerson(ctx, { who: 'town', body: C.blue, bodyD: C.blueD, x: 830, y: 1700, s: 0.9, face: t > kind + 0.8 ? 'smile' : 'sad', legs: false, dir: -1 }, t);
    ctx.restore();
    drawMed(ctx, 830, 1700 - 640 * 0.9, 50, { n: n2, seed: 3 }, t);
    balloon(ctx, 500, 1220, 170 * pop(t, kind), 100 * pop(t, kind), 'soft', { tx: 340, ty: 1300 });
    const nk = ss(seg(t, kind + 1.6, kind + 2.6));
    if (t > kind + 1.4) napkin(ctx, lerp(380, 690, nk), 1300 - Math.sin(nk * Math.PI) * 60, 0.9, false, nk * 0.4);
    if (t > kind + 0.8) text(ctx, '+1', 700, 1390, { font: '44px Slab', fill: C.tealD, align: 'center', alpha: pop(t, kind + 0.8) });
  }
  return { focus: [W / 2, 900] };
}
function sRule3(ctx, t, s) {
  bg(ctx, C.blueL); floor(ctx, C.blueL, 1360);
  ruleHead(ctx, t, s, 3, 'เห็นเลขทุกคน ยกเว้นของตัวเอง', 'You see every number but your own');
  const others = [[150, 0.8, C.tomato, C.tomatoD, 72], [930, 0.8, C.olive, C.oliveD, 58]];
  others.forEach(([x, sc, b, bd, n], i) => drawPerson(ctx, { who: 'town', body: b, bodyD: bd, x, y: 1360, s: sc, face: 'neutral', blink: blinkAt(t, 2.4, i), med: { n, seed: 5 + i } }, t));
  const tilt = Math.sin(Math.floor(T2(t) * 2) * 1.3) * 0.04;
  ctx.save(); ctx.translate(540, 1360); ctx.rotate(tilt); ctx.translate(-540, -1360);
  drawPerson(ctx, { who: 'town', body: C.mustardL, bodyD: C.mustard, x: 540, y: 1360, s: 1.15, face: 'wow', armF: { a1: -0.4, a2: -1.2 }, handF: 'grip', hold: { kind: 'mirror' }, med: { dashed: true, q: true }, medY: -650 }, t);
  ctx.restore();
  callout(ctx, t, s.t0 + 1.0, 800, 640, 120, c => drawMed(c, 0, 0, 70, { dashed: true, q: true }, t), C.cream, [610, 600]);
  return { focus: [540, 610] };
}
function sRule4(ctx, t, s) {
  bg(ctx, '#DCD5C8'); floor(ctx, '#DCD5C8', 1360);
  ruleHead(ctx, t, s, 4, 'เหลือศูนย์ = ยิ้มไม่ออก จนกว่าจะมีคนให้แต้มคืน', 'At zero you can\'t smile, until someone gives a point back');
  drawPerson(ctx, { who: 'town', body: C.grey, bodyD: C.greyD, hair: '#5A4E46', x: 360, y: 1360, s: 1.2, face: 'flat', blink: 0, med: { n: 0, grey: true } }, t);
  const reach = ss(seg(T2(t), s.t0 + 1.2, s.t0 + 1.8));
  drawPerson(ctx, { who: 'town', body: C.teal, bodyD: C.tealD, x: 860, y: 1360, s: 1.0, dir: -1, face: 'neutral', armF: { a1: lerp(1.4, 0.15, reach), a2: lerp(1.5, 0.05, reach) }, handF: 'open', hold: reach > 0.6 ? { kind: 'chip' } : null }, t);
  return { focus: [360, 600] };
}
// ------------------------------------------------------------------ street (café | white building)
function streetSet(ctx, t, o = {}) {
  bg(ctx, tint(C.mustardL, 0.55)); sun(ctx, 820, 420, 1300, t, C.cream, 0.5);
  floor(ctx, C.oat, 1400);
  plane(ctx, rect(-400, 1400, 2000, 120), '#8E877B', { grain: 0.3 }); for (let i = 0; i < 6; i++) ink(ctx, [[i * 220 - 40, 1462], [i * 220 + 80, 1462]], 6, { seed: 820 + i, color: C.cream, taper: false });
  // the white building (powder blue) — across the street
  shape(ctx, rect(560, 280, 560, 1120), { fill: C.blueL, line: 5, seed: 821, grain: 0.3, shade: [{ pts: rect(960, 260, 200, 1160), color: C.blue, alpha: 0.6 }] });
  for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) shape(ctx, rrect(610 + c * 150, 350 + r * 140, 96, 90, 8), { fill: (r + c) % 4 ? C.blue : C.mustardL, line: 3, seed: 830 + r * 3 + c, grain: 0.2 });
  shape(ctx, rrect(740, 1170, 150, 230, 10), { fill: C.blueD, line: 4, seed: 850, grain: 0.3 });
  shape(ctx, rrect(930, 1180, 110, 70, 6), { fill: C.cream, line: 3, seed: 851, grain: 0.1 });
  ink(ctx, [[960, 1205], [1010, 1205]], 2.4, { seed: 852, taper: false }); ink(ctx, [[960, 1225], [1000, 1225]], 2.4, { seed: 853, taper: false });
  // the café (coral) — this side
  shape(ctx, rect(-80, 640, 560, 760), { fill: C.coral, line: 5, seed: 860, grain: 0.3, shade: [{ pts: rect(380, 620, 140, 800), color: C.coralD, alpha: 0.5 }] });
  for (let i = 0; i < 7; i++) shape(ctx, [[-80 + i * 80, 640], [i * 80, 640], [i * 80 - 10, 740], [-90 + i * 80, 740]], { fill: i % 2 ? C.cream : C.teal, line: 3.4, seed: 861 + i, grain: 0.2 });
  shape(ctx, rrect(30, 820, 320, 260, 10), { fill: tint(C.mustardL, 0.3), line: 4, seed: 870, grain: 0.2 });
  text(ctx, 'กาแฟ', 190, 800, { font: '600 54px Mitr', fill: C.cream, plate: C.coralD, off: [3, 3], align: 'center' });
  if (o.inside) o.inside(ctx);
  shape(ctx, rrect(380, 1080, 90, 320, 8), { fill: C.coralD, line: 4, seed: 871, grain: 0.3 });
}
function sStreet(ctx, t, s) {
  const u = t - s.t0, k = ss(seg(u, 0, s.t1 - s.t0));
  ctx.save(); cam(ctx, lerp(380, 700, k), lerp(980, 900, k), lerp(1.0, 1.12, k));
  streetSet(ctx, t);
  ctx.restore();
  return {};
}
// ------------------------------------------------------------------ the café counter (the stage)
const FY = 1400, CT = 1130;
function cafeSet(ctx, t, o = {}) {
  wall(ctx, C.coral);
  // window onto the street: the white building is always there
  shape(ctx, rrect(380, 300, 360, 300, 10), { fill: tint(C.mustardL, 0.55), line: 5, seed: 900, grain: 0.2 });
  ctx.save(); ctx.beginPath(); ctx.rect(384, 304, 352, 292); ctx.clip();
  shape(ctx, rect(520, 320, 260, 300), { fill: C.blueL, line: 3.4, seed: 901, grain: 0.2 });
  for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) shape(ctx, rrect(545 + c * 100, 350 + r * 100, 60, 56, 5), { fill: C.blue, line: 2.4, seed: 902 + r * 2 + c, grain: 0.1 });
  if (o.runner) o.runner(ctx);
  ctx.restore();
  ink(ctx, [[560, 300], [560, 600]], 4, { seed: 906 }); ink(ctx, [[380, 450], [740, 450]], 4, { seed: 907 });
  clock(ctx, 150, 400, 64, o.hh ?? 7, o.mm ?? 30);
  // door with a bell (right)
  shape(ctx, rect(950, 640, 200, 760), { fill: C.coralD, line: 4.6, seed: 910, grain: 0.3 });
  const sw = o.door || 0; if (sw > 0) shape(ctx, [[950, 640], [950 + 200 * (1 - sw), 640 + 30 * sw], [950 + 200 * (1 - sw), 1400 - 30 * sw], [950, 1400]], { fill: tint(C.mustardL, 0.4), line: 4, seed: 911, grain: 0.2 });
  const bell = o.bellT != null ? Math.sin((t - o.bellT) * 30) * Math.exp(-(t - o.bellT) * 4) * (t > o.bellT ? 0.5 : 0) : 0;
  ctx.save(); ctx.translate(940, 640); ctx.rotate(bell); shape(ctx, spline([[-20, 20], [20, 20], [14, -10], [0, -18], [-14, -10]], true, 4), { fill: C.mustard, line: 3, seed: 912, grain: 0.2 }); ctx.restore();
  floor(ctx, C.coral, FY);
}
function counter(ctx, t, o = {}) {
  // front of the counter, with the open shelf where the napkin box lives
  shape(ctx, rect(-200, CT, 900, FY - CT), { fill: C.teal, line: 5, seed: 920, grain: 0.3, shade: [{ pts: rect(560, CT - 10, 160, FY - CT + 20), color: C.tealD, alpha: 0.5 }] });
  shape(ctx, rect(-220, CT - 26, 940, 34), { fill: C.cream, line: 4.4, seed: 921, grain: 0.2 });
  shape(ctx, rrect(150, CT + 70, 330, 200, 6), { fill: shade(C.teal, 0.35), line: 4, seed: 922, grain: 0.3 });
  box(ctx, 315, CT + 262, o.pile ?? 0, o.boxOpen);
  // espresso machine + straw jar on the counter top
  if (o.machine !== false) {
    shape(ctx, rrect(-60, CT - 230, 170, 204, 14), { fill: C.white, line: 4.4, seed: 925, grain: 0.25, shade: [{ pts: rect(60, CT - 240, 70, 230), color: '#D9CBB0' }] });
    shape(ctx, ellipse(25, CT - 160, 34, 34, 24), { fill: C.mustard, line: 3.6, seed: 926, grain: 0.2 });
    shape(ctx, rrect(-10, CT - 90, 70, 30, 6), { fill: '#C9CFCB', line: 3, seed: 927, grain: 0.1 });
  }
  shape(ctx, spline([[600, CT - 26], [604, CT - 120], [676, CT - 120], [680, CT - 26]], true, 3), { fill: tint(C.blueL, 0.4), line: 3.6, seed: 928, grain: 0.1, alpha: 0.95 });
  for (let i = 0; i < 6; i++) ink(ctx, [[614 + i * 11, CT - 40], [608 + i * 12, CT - 160], [614 + i * 12 + (i % 2 ? 12 : -10), CT - 176]], 6, { seed: 930 + i, taper: false, color: i % 2 ? C.teal : C.cream });
}
function box(ctx, x, y, pile, open) {
  // kraft box on the shelf; pile = how many napkins inside
  const n = Math.min(pile, 47);
  for (let i = 0; i < Math.min(n, 30); i++) napkin(ctx, x - 90 + hash(i, 3) * 180, y - 96 - Math.min(n, 30) * 2.2 + i * 2.2 - hash(i, 5) * 20, 0.55, false, (hash(i, 7) - 0.5) * 0.8, { seed: i });
  shape(ctx, [[x - 130, y - 110], [x + 130, y - 110], [x + 120, y], [x - 120, y]], { fill: C.kraft, line: 4.2, seed: 940, grain: 0.35, shade: [{ pts: rect(x + 60, y - 120, 80, 130), color: C.kraftD, alpha: 0.6 }] });
  if (open) shape(ctx, [[x - 130, y - 110], [x - 160, y - 170], [x + 20, y - 176], [x, y - 110]], { fill: tint(C.kraft, 0.2), line: 3.6, seed: 941, grain: 0.3 });
  text(ctx, 'ของหาย', x, y - 46, { font: '500 28px Mitr', fill: shade(C.kraft, 0.55), align: 'center', alpha: 0.85 });
}
const BAR = { x: 300, s: 1.25 }, OLD = { x: 830, s: 1.25 };
function barista(ctx, t, o = {}) {
  drawPerson(ctx, { who: 'barista', x: o.x ?? BAR.x, y: FY, s: BAR.s, face: o.face || 'neutral', blink: blinkAt(t, 3.3), look: o.look || [4, 0],
    armF: o.armF, armB: o.armB, handF: o.handF, handB: o.handB, hold: o.hold, med: o.med === false ? null : { dashed: true, fill: o.fill || 0 } }, t);
}
function oldman(ctx, t, o = {}) {
  drawPerson(ctx, { who: 'oldman', x: o.x ?? OLD.x, y: FY, s: OLD.s, dir: -1, face: o.face || 'tired', blink: o.blink ?? blinkAt(t, 2.6, 1), look: o.look || [-4, 0],
    armF: o.armF, armB: o.armB, handF: o.handF, handB: o.handB, hold: o.hold, walk: o.walk, armband: o.armband,
    med: o.med === false ? null : { n: o.n ?? 3, crack: (o.n ?? 3) === 3, grey: (o.n ?? 3) === 0, flick: (o.n ?? 3) <= 3 && !o.steady } }, t);
}
// ------------------------------------------------------------------ café: lines 10–18 (one long stage, many beats)
function sCafe(ctx, t, s) {
  const enter = lt(10), order = lt(12), rude = lt(13), fon = lt(14), nap = lt(15), out = lt(16), toss = lt(17), think = lt(18);
  // old man position: walks in from the door, stands, leaves through the door
  const inK = ss(seg(T2(t), enter + 0.2, enter + 1.8)), outK = ss(seg(T2(t), out + 0.8, out + 2.2));
  const ox = lerp(1160, OLD.x, inK) + outK * 360;
  const walking = (t > enter + 0.2 && t < enter + 1.8) || (t > out + 0.8 && t < out + 2.2);
  const days = t < toss ? 0 : Math.floor(seg(t, toss + 0.3, think - 0.3) * 30);
  const pile = t < toss + 0.4 ? 0 : Math.max(1, days);
  // camera: wide → push on the two-shot for the rude line → tilt down to the box for the toss
  const pushK = ss(seg(t, rude - 0.25, rude + 0.15)) * (1 - ss(seg(t, fon - 0.3, fon + 0.4)));
  const boxK = ss(seg(t, toss - 0.2, toss + 0.8)) * (1 - ss(seg(t, think - 0.2, think + 0.6)));
  const thinkK = ss(seg(t, think - 0.2, think + 0.6));
  const cx = 540 + pushK * 40 - thinkK * 180, cy = 960 - pushK * 120 + boxK * 260 - thinkK * 140, z = 1 + pushK * 0.28 + boxK * 0.12 + thinkK * 0.45;
  ctx.save(); cam(ctx, cx, cy, z);
  cafeSet(ctx, t, { door: (t > enter && t < enter + 1.2) || (t > out + 1.6 && t < out + 2.8) ? 0.8 : 0, bellT: t > out ? out + 1.6 : enter, hh: 7, mm: t > nap ? 40 : 30 });
  if (t > fon - 0.2) drawPerson(ctx, { who: 'fon', x: 70, y: FY, s: 1.25, face: 'worried', blink: blinkAt(t, 2.9, .7), look: [6, 0], armF: t > fon && t < nap ? { a1: -0.6, a2: -1.9 } : null, handF: 'flat', med: { n: 88, seed: 9 }, legs: true }, t);
  // the barista: wipes a cup, makes the order, flinches, tosses napkins, smirks
  const wipe = Math.sin(T2(t) * 6) * 0.25;
  let bo = { armF: { a1: 0.9 + wipe, a2: 0.3 + wipe }, handF: 'grip', hold: { kind: 'rag' }, face: 'neutral' };
  if (t > order - 0.2 && t < rude) { const bend = ss(seg(T2(t), order + 2.0, order + 2.4)); bo = { armF: { a1: 0.5, a2: -0.4 - bend * 0.6 }, handF: 'grip', face: 'neutral' }; }
  if (t > rude && t < fon) bo = { face: 'sad', armF: { a1: 1.5, a2: 1.6 } };
  if (t > toss && t < think) { const fl = (T2(t) * 1.6) % 1; bo = { face: 'neutral', armF: { a1: 1.2 - fl * 0.6, a2: 1.0 + fl * 0.8 }, handF: 'open' }; }
  if (t > think) bo = { face: 'smirk', armF: { a1: 2.2, a2: -2.3 }, handF: 'point' };
  barista(ctx, t, { ...bo, med: { dashed: true } });
  // a faint −10 slides off his dashed circle on the rude line
  if (t > rude + 0.4 && t < rude + 2.2) text(ctx, '−10', BAR.x + 70, FY - 640 * BAR.s - 40 - seg(t, rude + 0.4, rude + 2.2) * 80, { font: '52px Slab', fill: C.tomatoD, align: 'center', alpha: 0.7 * (1 - seg(t, rude + 1.4, rude + 2.2)) });
  // the old man
  if (ox < 1150) {
    let oo = { face: 'tired', n: 3 };
    if (t > rude - 0.1 && t < fon) oo = { face: 'annoyed', n: 3, armF: { a1: 0.6, a2: 0.2 }, handF: 'point' };
    if (t > nap - 0.1 && t < out) oo = { face: 'tired', n: 3, armF: { a1: 0.9, a2: 0.4 }, handF: 'flat' };
    if (t > order + 3.5 && t < rude - 0.1) oo = { face: 'tired', n: 3, armB: { a1: 1.0, a2: -0.6 }, handB: 'grip' };
    oldman(ctx, t, { ...oo, x: ox, walk: walking ? (T2(t) * 2) % 2 : null, hold: t > out ? { kind: 'cocoa', hand: 'B', s: 0.7, dx: 10, dy: -20 } : null });
  }
  counter(ctx, t, { pile });
  // cups on the counter
  if (t > order + 0.3 && t < out + 0.8) { cup(ctx, 520, CT - 20, 0.9 * pop(t, order + 0.3), false, { steam: true }); cup(ctx, 640, CT - 20, 0.9 * pop(t, order + 1.3), true); }
  // napkin on the counter
  if (t > nap + 0.6 && t < toss) napkin(ctx, 600, CT - 30, 0.9 * pop(t, nap + 0.6));
  // the rude balloon
  if (t > rude && t < fon - 0.1) balloon(ctx, 700, 520, 400 * pop(t, rude), 170 * pop(t, rude), 'jag', { tx: 800, ty: 680, lines: [{ s: 'เร็วๆ หน่อย!', dy: 18, font: '600 50px Mitr' }] });
  // Fon's whisper balloon
  if (t > fon + 0.3 && t < nap) balloon(ctx, 260, 470, 330 * pop(t, fon + 0.3), 120 * pop(t, fon + 0.3), 'soft', { tx: 150, ty: 610, lines: [{ s: 'อย่าไปยุ่ง…', dy: 14, font: '500 40px Mitr' }] });
  // tossed napkins in the air
  if (t > toss && t < think) for (let i = 0; i < 3; i++) { const ph = ((T2(t) * 1.6) + i / 3) % 1; napkin(ctx, lerp(560, 330, ph), CT - 60 + ph * 140 - Math.sin(ph * Math.PI) * 120, 0.6, false, ph * 3); }
  ctx.restore();
  // call-outs and tags (screen space)
  if (t > order && t < rude) { tag(ctx, t, order + 0.5, 'กาแฟดำ', 'black coffee', 40, 1470, { px: 36, t1: rude - 0.1 }); tag(ctx, t, order + 1.4, 'โกโก้ร้อน หวานน้อย', 'hot cocoa, less sugar', 400, 1470, { px: 36, t1: rude - 0.1, star: C.teal }); }
  callout(ctx, t, order + 2.0, 820, 300, 150, c => { cup(c, -10, 80, 1.15, true); drawHand(c, 60, -60, -2.5, 'grip', 1, 1.3); }, C.cream, null, rude - 0.2);
  callout(ctx, t, lt(11) + 0.2, 230, 330, 140, c => drawPerson(c, { who: 'oldman', x: 0, y: 470 * 1.6, s: 1.6, face: 'tired', dir: -1, legs: false }, t), tint(C.coral, 0.4), [OLD.x - 20, 830], lt(11) + 2.4);
  callout(ctx, t, lt(11) + 1.6, 820, 330, 130, c => { drawPerson(c, { who: 'oldman', x: 0, y: 560, s: 1.4, dir: -1, legs: false, med: null }, t); }, tint(C.coral, 0.4), [OLD.x, 930], lt(12) - 0.1);
  if (t > lt(11) + 1.6 && t < lt(12)) { const d = [1, 12, 30][Math.min(2, Math.floor(seg(t, lt(11) + 1.9, le(11)) * 3))]; tag(ctx, t, lt(11) + 1.9, `วันที่ ${d}`, `day ${d}`, 640, 520, { px: 34, t1: lt(12) - 0.2, star: C.mustard }); }
  callout(ctx, t, nap + 1.2, 790, 360, 140, c => watch(c, 0, 0, 80, 7, 40), tint(C.olive, 0.4), null, toss - 0.2);
  if (t > toss + 0.3 && t < think) tag(ctx, t, toss + 0.3, `${Math.max(1, days)} แผ่น`, 'unread', 560, 470, { px: 40, t1: think - 0.2, star: C.mustard });
  return { focus: [OLD.x, 600] };
}
// ------------------------------------------------------------------ waiting: split frame
function sWait(ctx, t, s) {
  const u = t - s.t0, drop = lt(20);
  const mm = 38 + Math.min(3, Math.floor(seg(t, s.t0 + 0.4, drop + 2.5) * 4));
  const n = t < drop + 0.6 ? 3 : t < drop + 1.6 ? 2 : 1;
  // top: the old man waiting (olive block)
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 960); ctx.clip();
  bg(ctx, tint(C.olive, 0.45)); floor(ctx, C.olive, 900);
  clock(ctx, 820, 330, 110, 7, mm);
  const tap = Math.floor(T2(t) * 2) % 2;
  drawPerson(ctx, { who: 'oldman', x: 330, y: 900 + tap * 0, s: 1.05, face: n === 1 ? 'sad' : 'tired', blink: blinkAt(t, 2.5), look: [10, -4], armF: { a1: 1.1, a2: -0.2 - tap * 0.1 }, handF: 'grip', armB: { a1: 1.0, a2: -0.8 }, handB: 'open', med: { n, crack: true, flick: true } }, t);
  watch(ctx, 330 + 70, 720, 22, 7, mm);
  for (let i = 0; i < 3 - n; i++) { const t0 = drop + 0.6 + i; const k = seg(t, t0, t0 + 0.9); chip(ctx, 330 + 40 + i * 30, 900 - 640 * 1.05 + k * k * 560, 0.9, '1'); }
  ctx.restore();
  // bottom: the barista polishing, slowly, smugly (coral block)
  ctx.save(); ctx.beginPath(); ctx.rect(0, 960, W, H - 960); ctx.clip();
  bg(ctx, tint(C.coral, 0.45)); floor(ctx, C.coral, 1500);
  const pol = Math.sin(T2(t) * 1.4) * 0.3;
  drawPerson(ctx, { who: 'barista', x: 620, y: 1500, s: 1.0, face: 'smirk', look: [-12, 0], blink: blinkAt(t, 3.6), armF: { a1: 0.7 + pol, a2: -0.6 + pol }, handF: 'grip', hold: { kind: 'cup', s: 0.7, dx: 6, dy: -30 }, armB: { a1: 1.0 - pol, a2: -0.4 }, handB: 'grip', med: { dashed: true } }, t);
  ctx.restore();
  ink(ctx, [[-10, 960], [W + 10, 960]], 7, { seed: 990 });
  return { focus: [W / 2, 960] };
}
// ------------------------------------------------------------------ "I'm sorry, kid" (close)
function sSorry(ctx, t, s) {
  const u = t - s.t0, soft = lt(22);
  ctx.save(); cam(ctx, OLD.x - 60, 830, 1.9);
  cafeSet(ctx, t, { hh: 7, mm: 41 });
  oldman(ctx, t, { n: 1, face: t > soft ? 'sad' : 'tired', armF: t > soft + 1.6 ? { a1: 0.9, a2: 0.2 } : null, steady: true });
  counter(ctx, t, { pile: 30 });
  ctx.restore();
  if (t > soft) balloon(ctx, 360, 420, 520 * pop(t, soft), 190 * pop(t, soft), 'soft', { tx: 560, ty: 640, lines: [{ s: 'ขอโทษนะหนู', dy: 18, font: '500 54px Mitr' }] });
  // the shaking hands (call-out) on the take-away
  callout(ctx, t, soft + 1.6, 780, 1250, 140, c => { const sh = Math.sin(t * 40) * 3; cup(c, -30 + sh, 60, 1.0, false); cup(c, 50 + sh, 60, 1.0, true); drawHand(c, -40 + sh, -10, -2.0, 'grip', 1, 1.3, C.skinO); }, tint(C.olive, 0.4), null);
  return {};
}
// ------------------------------------------------------------------ run across the street, the sign
function sRun(ctx, t, s) {
  const u = t - s.t0, sign = lt(24);
  const k = ss(seg(T2(t), s.t0 + 0.1, sign - 0.2));
  const pull = ss(seg(u, 0, 1.2));
  ctx.save(); cam(ctx, lerp(420, 640, pull), lerp(1000, 940, pull), lerp(1.5, 1.18, pull));
  streetSet(ctx, t, { inside: c => drawPerson(c, { who: 'barista', x: 200, y: 1150, s: 0.66, face: t > sign + 0.8 ? 'sad' : 'wow', legs: false, med: { dashed: true } }, t) });
  if (k < 0.98) drawPerson(ctx, { who: 'oldman', x: lerp(470, 815, k), y: lerp(1420, 1400, k), s: 0.86, face: 'worried', walk: (T2(t) * 4) % 2, armF: { a1: 0.6, a2: 0.3 }, hold: { kind: 'cocoa', s: 0.8 }, med: { n: 1, flick: true } }, t);
  ctx.restore();
  callout(ctx, t, sign + 0.1, 760, 560, 200, c => {
    shape(c, rrect(-170, -90, 340, 180, 12), { fill: C.cream, line: 4.4, seed: 860, grain: 0.15 });
    text(c, 'เวลาเยี่ยมไข้', 0, -14, { font: '600 52px Mitr', fill: C.ink, align: 'center' });
    text(c, '07:45', 0, 62, { font: '64px Slab', fill: C.tomatoD, plate: C.white, off: [3, 3], align: 'center' });
  }, C.blueL, [985, 1215]);
  return {};
}
// ------------------------------------------------------------------ a week of empty mornings
const DAYS = [['จันทร์', 'MON'], ['อังคาร', 'TUE'], ['พุธ', 'WED'], ['พฤหัส', 'THU'], ['ศุกร์', 'FRI'], ['เสาร์', 'SAT'], ['อาทิตย์', 'SUN']];
function sWeek(ctx, t, s) {
  const d = Math.min(6, Math.floor(seg(t, s.t0 + 0.2, s.t1 - 0.3) * 7));
  cafeSet(ctx, t, { hh: 7, mm: 30 });
  barista(ctx, t, { face: 'worried', look: [12, 0] });
  counter(ctx, t, { pile: 47 });
  // the empty spot where he used to stand: a dashed outline
  for (let i = 0; i < 16; i++) { const a0 = i * TAU / 16; ink(ctx, ellipse(OLD.x, 1000, 90, 300, 6, a0, a0 + 0.22), 4, { seed: 1000 + i, taper: false, alpha: 0.45 }); }
  const k = pop(t, s.t0 + 0.2 + d * (s.t1 - s.t0 - 0.5) / 7, 0.22);
  ctx.save(); ctx.translate(780, 420); ctx.scale(k, k); ctx.rotate(-0.06);
  shape(ctx, rrect(-150, -110, 300, 220, 14), { fill: C.cream, line: 4.4, seed: 1020 + d, grain: 0.15, off: [6, 5] });
  shape(ctx, rect(-150, -110, 300, 56), { fill: C.tomato, line: 4, seed: 1030, grain: 0.2 });
  text(ctx, DAYS[d][1], 0, -66, { font: '34px Slab', fill: C.cream, align: 'center' });
  text(ctx, DAYS[d][0], 0, 50, { font: '600 64px Mitr', fill: C.ink, align: 'center' });
  ctx.restore();
  return { focus: [315, 1300] };
}
// ------------------------------------------------------------------ the box: 47 napkins, the note
function sBox(ctx, t, s) {
  const u = t - s.t0, read = lt(27), quote = lt(28);
  const fan = ss(seg(t, quote + 0.8, quote + 2.2));
  ctx.save(); cam(ctx, 420, lerp(1060, 1120, ss(seg(u, 0, 1))), 1.15);
  cafeSet(ctx, t, { hh: 7, mm: 30 });
  counter(ctx, t, { pile: 47, boxOpen: true });
  drawPerson(ctx, { who: 'barista', x: 330, y: 1500, s: 1.1, face: t > read ? 'sad' : 'wow', look: [0, 10], armF: { a1: 1.0, a2: 0.9 }, handF: 'grip', armB: { a1: 1.8, a2: 1.4 }, handB: 'grip', legs: false, med: { dashed: true } }, t);
  ctx.restore();
  const c47 = Math.round(lerp(0, 47, ss(seg(t, s.t0 + 0.6, s.t0 + 2.4))));
  if (t > s.t0 + 0.6 && t < read + 0.2) tag(ctx, t, s.t0 + 0.6, `${c47} แผ่น`, `${c47} napkins`, 600, 300, { px: 46, t1: read, star: C.mustard });
  // the note: handwriting writes itself on, then 47 napkins fan open
  if (t > read) {
    const k = pop(t, read, 0.3);
    for (let i = 0; i < 9; i++) { const a = (i - 4) * 0.18 * fan; ctx.save(); ctx.translate(540, 820); ctx.rotate(a); ctx.translate(0, -fan * 40); if (i !== 4) napkin(ctx, 0, 0, 2.6 * k, true, 0, { scribble: true, seed: i }); ctx.restore(); }
    ctx.save(); ctx.translate(540, 820); ctx.scale(k, k);
    shape(ctx, [[-430, -300], [430, -300], [430, 300], [-430, 300]], { fill: C.cream, line: 5, seed: 1050, grain: 0.15, off: [8, 6] });
    ink(ctx, [[0, -300], [0, 300]], 2, { seed: 1051, alpha: 0.3, taper: false }); ink(ctx, [[-430, 0], [430, 0]], 2, { seed: 1052, alpha: 0.3, taper: false });
    const w1 = 'ขอบใจที่ทำโกโก้ให้นะหนู', w2 = 'ป้าเขาบอกว่า', w3 = 'อร่อยกว่าที่ลุงทำ';
    const wr = seg(t, quote - 0.2, quote + 3.2);
    [[w1, -150], [w2, -20], [w3, 100]].forEach(([s2, y], i) => {
      const p = clamp(wr * 3 - i); if (p <= 0) return;
      ctx.save(); ctx.beginPath(); ctx.rect(-400, y - 80, 800 * p, 120); ctx.clip();
      const sh = Math.sin((t * 3 + i) * 7) * 1.2;
      text(ctx, s2, -380 + sh, y + sh, { font: '400 62px Mitr', fill: '#3B3A6B', rot: -0.02 });
      ctx.restore();
    });
    text(ctx, '— ลุง', 300, 230, { font: '400 44px Mitr', fill: '#3B3A6B', alpha: clamp(wr * 3 - 2.6) });
    ctx.restore();
  }
  return { focus: [690, 1110] };
}
// ------------------------------------------------------------------ the hospital (iris through the cocoa cup)
function sHosp(ctx, t, s) {
  const u = t - s.t0, straw = lt(30), night = lt(31), save = lt(32);
  bg(ctx, C.plum); sun(ctx, 820, 380, 900, t * 0.3, C.plumL, 0.25);
  // window with the moon
  shape(ctx, rrect(640, 240, 300, 280, 10), { fill: C.plumD, line: 4.4, seed: 1100, grain: 0.2 });
  shape(ctx, ellipse(790, 350, 50, 50, 30), { fill: C.cream, line: 3, seed: 1101, grain: 0.1 });
  shape(ctx, ellipse(812, 336, 44, 44, 30), { fill: C.plumD, line: 0, seed: 1102, grain: 0, off: [0, 0] });
  for (let i = 0; i < 5; i++) sparkle(ctx, 680 + hash(i, 2) * 220, 280 + hash(i, 4) * 200, 8 + hash(i) * 8, { fill: C.cream, alpha: 0.6 + 0.4 * Math.sin(t * 2 + i) });
  clock(ctx, 200, 380, 70, night > t ? 7 : 3, night > t ? 50 : 0, { rim: C.plumL });
  floor(ctx, C.plum, 1420);
  const push = ss(seg(u, 0, s.t1 - s.t0));
  ctx.save(); cam(ctx, 540, lerp(1000, 960, push), lerp(1.0, 1.1, push));
  // the bed, her head on the pillow
  shape(ctx, rrect(80, 1080, 640, 300, 18), { fill: C.cream, line: 4.6, seed: 1110, grain: 0.2 });
  shape(ctx, rrect(110, 940, 230, 120, 40), { fill: C.white, line: 4, seed: 1111, grain: 0.15 });
  shape(ctx, ellipse(230, 950, 30, 22, 20), { fill: C.grey, line: 3, seed: 1112, grain: 0.2 });
  shape(ctx, ellipse(230, 1000, 56, 52, 30), { fill: C.skin, line: 4, seed: 1113, grain: 0.15 });
  ink(ctx, [[208, 992], [220, 996]], 3.4, { seed: 1114 }); ink(ctx, [[242, 996], [254, 992]], 3.4, { seed: 1115 });
  ink(ctx, spline([[220, 1024], [232, 1030], [244, 1024]], false, 4), 3, { seed: 1116 });
  shape(ctx, spline([[300, 1040], [740, 1020], [760, 1200], [280, 1210]], true, 4), { fill: C.blue, line: 4.6, seed: 1117, grain: 0.3, shade: [{ pts: rect(600, 1000, 200, 240), color: C.blueD, alpha: 0.5 }] });
  ink(ctx, [[90, 1380], [90, 1430]], 10, { seed: 1118, taper: false }); ink(ctx, [[710, 1380], [710, 1430]], 10, { seed: 1119, taper: false });
  // her hand on his
  // him: in a chair, holding the cocoa to her lips; later just sitting, awake
  const holding = t < night;
  shape(ctx, rrect(760, 1080, 200, 340, 16), { fill: C.olive, line: 4.4, seed: 1120, grain: 0.3 });
  drawPerson(ctx, { who: 'oldman', x: 860, y: 1310, s: 1.05, dir: -1, legs: false, face: holding ? 'sad' : 'tired', blink: holding ? blinkAt(t, 3) : 0,
    armF: holding ? { a1: 0.05, a2: -0.25 } : { a1: 1.3, a2: 0.6 }, handF: 'grip', hold: holding ? { kind: 'cocoa', s: 0.8, dx: 8, dy: -20 } : null,
    med: { n: 3, crack: true, flick: true } }, t);
  // the chips he saves for her
  if (t > save) for (let i = 0; i < 3; i++) { const k = ss(seg(t, save + 0.3 + i * 0.6, save + 1.3 + i * 0.6)); const x = lerp(860, 300 + i * 50, k), y = lerp(1310 - 640 * 1.05, 900, k) - Math.sin(k * Math.PI) * 120; chip(ctx, x, y, 0.8, '+'); }
  ctx.restore();
  callout(ctx, t, straw + 0.3, 300, 560, 150, c => { cup(c, 30, 90, 1.3, true); shape(c, ellipse(-80, -60, 60, 56, 30), { fill: C.skin, line: 4, seed: 1130, grain: 0.1 }); }, C.plumL, null, night - 0.1);
  return { focus: [540, 900] };
}
// ------------------------------------------------------------------ overflow (the native move)
function sOver(ctx, t, s) {
  const u = t - s.t0, feel = lt(34);
  const fill = ss(seg(t, feel - 0.2, feel + 2.6));
  const crane = ss(seg(t, s.t0, s.t1 - 0.4));
  ctx.save(); cam(ctx, 400, lerp(1040, 780, crane), lerp(1.05, 0.98, crane));
  cafeSet(ctx, t, { hh: 8, mm: 5 });
  barista(ctx, t, { face: fill > 0.5 ? 'closed' : 'sad', armF: { a1: 2.3, a2: -2.6 }, handF: 'flat', armB: { a1: 0.8, a2: -2.6 }, handB: 'flat', med: false });
  counter(ctx, t, { pile: 0, boxOpen: true });
  for (let i = 0; i < 26; i++) { const a = hash(i, 9) * TAU, r = 160 + hash(i, 11) * 330; let nx = BAR.x + Math.cos(a) * r, ny = CT - 40 - Math.abs(Math.sin(a)) * r * 0.9;
    // keep the barista's face and medallion clear: push napkins out of a circle around the head
    const hx = BAR.x, hy = FY - 560 * BAR.s, dx = nx - hx, dy = ny - hy, d = Math.hypot(dx, dy) || 1, RX = 360; if (d < RX) { nx = hx + dx / d * RX; ny = hy + dy / d * RX; }
    napkin(ctx, nx, ny + Math.sin(t * 0.8 + i) * 6, 0.95, true, (hash(i, 13) - 0.5) * 0.7, { scribble: true, seed: i }); }
  const mx = BAR.x, my = FY - 640 * BAR.s, R = 66 + fill * 30;
  drawMed(ctx, mx, my, R, { dashed: true, fill }, t);
  if (fill > 0.95) { for (let i = 0; i < 14; i++) { const k = seg(t, feel + 2.4 + i * 0.07, feel + 3.6 + i * 0.07), a = i * TAU / 14 + 0.3; sparkle(ctx, mx + Math.cos(a) * (R + k * 220), my + Math.sin(a) * (R + k * 220), 22 * (1 - k * 0.6), { fill: i % 2 ? C.mustard : C.white, rot: t + i, alpha: 1 - k * 0.7 }); }
    rays(ctx, mx, my, 24, R + 160, C.mustardL, { rot: t * 0.1, alpha: 0.4 * ss(seg(t, feel + 2.4, feel + 3)), r0: R + 10 }); }
  ctx.restore();
  return { focus: [W / 2, 900] };
}
// ------------------------------------------------------------------ Monday: one cup
function sMonday(ctx, t, s) {
  const u = t - s.t0, one = lt(36), zero = lt(37), give = lt(38);
  const inK = ss(seg(T2(t), s.t0 + 0.2, s.t0 + 1.6)), ox = lerp(1160, OLD.x, inK);
  const push = ss(seg(t, give - 0.2, give + 1.2));
  ctx.save(); cam(ctx, lerp(540, 560, push), lerp(960, 880, push), lerp(1, 1.22, push));
  cafeSet(ctx, t, { door: t < s.t0 + 1.2 ? 0.8 : 0, bellT: s.t0, hh: 7, mm: 30 });
  const pushArm = ss(seg(T2(t), give + 0.3, give + 0.8));
  barista(ctx, t, { face: t > give ? 'smile' : 'worried', armF: { a1: lerp(1.3, 0.25, pushArm), a2: lerp(1.5, 0.15, pushArm) }, handF: 'flat', armB: { a1: lerp(1.7, 0.4, pushArm), a2: lerp(1.6, 0.25, pushArm) }, handB: 'flat' });
  oldman(ctx, t, { x: ox, n: 0, face: 'flat', armband: true, walk: inK < 1 && inK > 0 ? (T2(t) * 2) % 2 : null, steady: true });
  counter(ctx, t, { pile: 0 });
  const cx2 = lerp(520, 640, pushArm);
  if (t > one) { cup(ctx, cx2, CT - 20, 0.9 * pop(t, one), false, { steam: true }); cup(ctx, 760, CT - 20, 0.9, true, { dashedOnly: true }); }
  ctx.restore();
  if (t > give + 0.4) balloon(ctx, 360, 380, 440 * pop(t, give + 0.4), 160 * pop(t, give + 0.4), 'soft', { tx: 330, ty: 560, lines: [{ s: 'แก้วนี้ผมเลี้ยงครับ', dy: 16, font: '500 44px Mitr' }] });
  callout(ctx, t, one + 0.4, 800, 360, 140, c => { cup(c, -50, 70, 1.1, false); cup(c, 60, 70, 1.1, true, { dashedOnly: true }); }, tint(C.coral, 0.4), null, zero - 0.1);
  callout(ctx, t, zero + 0.2, 800, 360, 140, c => drawMed(c, 0, 0, 84, { n: 0, grey: true }, t), C.grey, [OLD.x, FY - 640 * OLD.s], give - 0.1);
  return {};
}
// ------------------------------------------------------------------ 0 -> 1, the first smile
function sSmile(ctx, t, s) {
  const roll = lt(39) + 0.5, smile = lt(40) + 0.2;
  const close = ss(seg(t, smile - 0.4, smile + 0.2));
  ctx.save(); cam(ctx, lerp(OLD.x - 60, OLD.x - 10, close), lerp(760, 800, close), lerp(1.5, 2.6, close));
  cafeSet(ctx, t, { hh: 7, mm: 31 });
  const n = t < roll + 0.3 ? 0 : 1;
  oldman(ctx, t, { n, face: t > smile ? 'smile' : 'flat', armband: true, steady: true, blink: 0, med: close > 0.5 ? false : undefined });
  ctx.restore();
  if (t > roll && t < smile) callout(ctx, t, roll - 0.2, 260, 380, 160, c => {
    const k = ss(seg(t, roll + 0.1, roll + 0.6));
    drawMed(c, 0, -k * 220, 110, { n: 0, grey: true }, t); drawMed(c, 0, 220 - k * 220, 110, { n: 1 }, t);
    if (k > 0.9) star(c, 0, 0, 160 * pop(t, roll + 0.6), { n: 12, inner: 0.7, fill: C.white, alpha: 0.5 });
  }, C.cream, null, smile - 0.2);
  if (t > smile) for (let i = 0; i < 6; i++) sparkle(ctx, 540 + Math.cos(i * 1.1) * 360, 760 + Math.sin(i * 1.9) * 320, 20 * pop(t, smile + 0.3 + i * 0.08), { fill: C.mustard, rot: t });
  return {};
}
// ------------------------------------------------------------------ the echo: the hook's row, in reverse
function sEcho(ctx, t, s) {
  const u = t - s.t0, k = ss(seg(u, 0, Math.max(1, s.t1 - s.t0 - 2.4)));
  wall(ctx, C.coral); sun(ctx, 540, 700, 1400, t, C.cream, 0.45);
  ctx.save(); cam(ctx, lerp(1700, 1360, k), 900, 1.1);
  floor(ctx, C.coral, 1380);
  townRow(ctx, t, { oldN: 1, oldSmile: true, still: k > 0.98 });
  drawPerson(ctx, { who: 'barista', x: 1700, y: 1380, s: 1.05, face: 'smile', blink: blinkAt(t, 3), med: { dashed: true, fill: 1 } }, t);
  drawMed(ctx, 1700, 1380 - 640 * 1.05, 60, { dashed: true, fill: 1 }, t);
  ctx.restore();
  return {};
}
// ------------------------------------------------------------------ the classroom card: the psychology
function sPsych(ctx, t, s) {
  const title = lt(43), them = lt(44), me = lt(45), scale = lt(46);
  bg(ctx, C.cream);
  if (t < title) { // a real street: nobody's number is visible
    floor(ctx, C.cream, 1300);
    [[160, C.tomato, C.tomatoD], [420, C.teal, C.tealD], [680, C.olive, C.oliveD], [930, C.plumL, C.plum]].forEach(([x, b, bd], i) => drawPerson(ctx, { who: 'town', body: b, bodyD: bd, x, y: 1300, s: 0.85, walk: (T2(t) * 2 + i * 0.5) % 2, blink: blinkAt(t, 2.8, i), med: { dashed: true, q: true }, medR: 50 }, t));
    header(ctx, t, s.t0 + 0.2, 'ในโลกจริง เรามองไม่เห็นเลข', 'IN REAL LIFE, NO NUMBERS', 330);
    return { focus: [W / 2, 900] };
  }
  if (t < them) {
    sun(ctx, 540, 900, 1300, t, C.mustardL, 0.45);
    const k = pop(t, title, 0.35);
    ctx.save(); ctx.translate(540, 900); ctx.scale(k, k);
    shape(ctx, rrect(-470, -300, 940, 600, 24), { fill: C.paper, line: 5, seed: 1200, grain: 0.2, off: [8, 6] });
    text(ctx, 'ความผิดพลาด', 0, -150, { font: '600 92px Mitr', fill: C.ink, plate: C.mustard, off: [5, 5], align: 'center' });
    text(ctx, 'ในการตัดสินคนอื่น', 0, -30, { font: '600 76px Mitr', fill: C.ink, plate: C.mustard, off: [5, 5], align: 'center' });
    ink(ctx, [[-300, 40], [300, 40]], 4, { seed: 1201 });
    text(ctx, 'FUNDAMENTAL', 0, 130, { font: '58px Slab', fill: C.tomatoD, align: 'center', track: 2 });
    text(ctx, 'ATTRIBUTION ERROR', 0, 200, { font: '50px Slab', fill: C.tomatoD, align: 'center', track: 2 });
    ctx.restore();
    return { focus: [W / 2, 900] };
  }
  if (t < scale) { // split: them vs me
    const split = 830;
    plane(ctx, rect(0, 0, W, split), tint(C.tomato, 0.4), { grain: 0.3 });
    plane(ctx, rect(0, split, W, H - split), tint(C.teal, 0.45), { grain: 0.3, alpha: ss(seg(t, me - 0.3, me)) });
    ink(ctx, [[0, split], [W, split]], 6, { seed: 1210 });
    drawPerson(ctx, { who: 'town', body: C.plumL, bodyD: C.plum, x: 240, y: 800, s: 1.0, face: 'annoyed', legs: false }, t);
    tag(ctx, t, them + 0.3, 'คนอื่นทำไม่ดี', 'others behave badly', 440, 200, { px: 50, star: C.tomatoD });
    tag(ctx, t, them + 1.3, '→ "เขาเป็นคนแบบนั้น"', '→ "that\'s who they are"', 440, 470, { px: 50, star: C.tomatoD });
    if (t > me - 0.3) {
      drawPerson(ctx, { who: 'barista', x: 240, y: 1460, s: 1.0, face: 'tired', legs: false, med: null }, t);
      tag(ctx, t, me + 0.2, 'เราทำเอง', 'when we do it', 440, 960, { px: 50, star: C.tealD });
      tag(ctx, t, me + 1.2, '→ "วันนี้แค่เหนื่อย"', '→ "I\'m just tired today"', 440, 1230, { px: 50, star: C.tealD });
    }
    return { focus: [W / 2, split] };
  }
  // the scale: one unkind word outweighs five kind ones
  const tip = ss(seg(T2(t), scale + 1.0, scale + 1.8)) * 0.22;
  floor(ctx, C.cream, 1380);
  header(ctx, t, scale, 'คำร้ายหนักกว่าคำดี', 'BAD WEIGHS MORE', 300);
  ink(ctx, [[540, 1380], [540, 820]], 14, { seed: 1220, taper: false });
  shape(ctx, [[460, 1380], [620, 1380], [540, 1320]], { fill: C.mustard, line: 4, seed: 1221, grain: 0.2 });
  ctx.save(); ctx.translate(540, 820); ctx.rotate(-tip);
  ink(ctx, [[-380, 0], [380, 0]], 12, { seed: 1222, taper: false });
  [[-340, 1], [340, -1]].forEach(([x, sd2], i) => { ctx.save(); ctx.translate(x, 0); ctx.rotate(tip); ink(ctx, [[0, 0], [-100, 180]], 3, { seed: 1223 + i, taper: false }); ink(ctx, [[0, 0], [100, 180]], 3, { seed: 1225 + i, taper: false }); shape(ctx, spline([[-130, 180], [130, 180], [90, 230], [-90, 230]], true, 3), { fill: C.kraft, line: 4, seed: 1227 + i, grain: 0.3 });
    if (i === 0) balloon(ctx, 0, 120, 150 * pop(t, scale + 0.4), 100 * pop(t, scale + 0.4), 'jag');
    else for (let j = 0; j < 5; j++) balloon(ctx, -80 + (j % 3) * 80, 140 - Math.floor(j / 3) * 60, 70 * pop(t, scale + 0.5 + j * 0.1), 50 * pop(t, scale + 0.5 + j * 0.1), 'soft');
    ctx.restore(); });
  ctx.restore();
  return { focus: [W / 2, 900] };
}
// ------------------------------------------------------------------ three things to do tomorrow
function sTips(ctx, t, s) {
  bg(ctx, C.oat);
  header(ctx, t, s.t0, 'ครั้งหน้า ลองทำ 3 อย่าง', 'TRY THREE THINGS', 220);
  const rows = [[lt(48), 'ถามว่า วันนี้เลขเขาเหลือเท่าไหร่', 'Ask: what\'s their number today?'], [lt(49), 'อย่าตอบกลับด้วยคำร้าย', 'Don\'t answer with something unkind'], [lt(50), 'ให้คำดีสักหนึ่งประโยค', 'Give one kind sentence']];
  rows.forEach(([t0, th, en], i) => {
    const y = 480 + i * 330;
    if (t < t0 - 0.1) return;
    medal(ctx, t, t0 - 0.1, 140, y + 60, i + 1, 76);
    const k = pop(t, t0 + 0.1);
    ctx.save(); ctx.translate(250, y); ctx.scale(1, k);
    shape(ctx, rrect(0, -40, 790, 200, 18), { fill: C.paper, line: 4, seed: 1300 + i, grain: 0.15, off: [6, 5] });
    const f = fit(ctx, th, '600 {px}px Mitr', 44, 470, 2, 30);
    f.lines.forEach((l, j) => text(ctx, l, 30, 20 + j * f.px * 1.15 + (f.lines.length === 1 ? 20 : 0), { font: f.font, fill: C.ink }));
    const fe = fit(ctx, en, '500 {px}px Jost', 28, 470, 1, 20);
    text(ctx, fe.lines[0], 30, 140, { font: fe.font, fill: '#5A4A40' });
    // icon at the right of each card
    if (i === 0) drawMed(ctx, 680, 60, 56, { dashed: true, q: true }, t);
    if (i === 1) { balloon(ctx, 680, 60, 150, 100, 'jag'); ink(ctx, [[600, -10], [760, 130]], 12, { seed: 1310, color: C.ink, taper: false }); }
    if (i === 2) { drawHand(ctx, 610, 80, -0.3, 'open', 1, 1.6); chip(ctx, 720, 40, 1.4, '+1'); }
    ctx.restore();
  });
  return { focus: [720, 1180] };
}
// ------------------------------------------------------------------ final: everyone carries something
function sFinal(ctx, t, s) {
  const u = t - s.t0, hop = ss(seg(t, s.t0 + 0.8, s.t0 + 2.6));
  wall(ctx, C.teal); sun(ctx, 540, 820, 1400, t, C.cream, 0.4);
  floor(ctx, C.teal, 1360);
  const P = [[150, C.tomato, C.tomatoD], [410, C.olive, C.oliveD], [670, C.plumL, C.plum], [930, C.mustardL, C.mustard]];
  P.forEach(([x, b, bd], i) => {
    // the weight each one carries: a soft shadow sack
    shape(ctx, ellipse(x - 40, 1080, 60, 70, 24), { fill: shade(C.teal, 0.35), line: 0, off: [0, 0], grain: 0.2, alpha: 0.5 });
    drawPerson(ctx, { who: 'town', body: b, bodyD: bd, x, y: 1360, s: 0.85, blink: blinkAt(t, 2.6, i), face: i === 2 && hop > 0.9 ? 'smile' : 'neutral', med: { dashed: true, fill: i === 2 ? 0.25 * ss(seg(t, s.t0 + 2.6, s.t0 + 3.2)) : 0 }, medR: 46 }, t);
  });
  // a +1 travels from one stranger to the next
  const x = lerp(410, 670, hop), y = 1360 - 640 * 0.85 - Math.sin(hop * Math.PI) * 200;
  if (hop < 1) chip(ctx, x, y, 1.2, '+1');
  sparkle(ctx, x, y, 30, { fill: C.white, rot: t, alpha: hop < 1 ? 1 : 0 });
  return { focus: [670, 1360 - 640 * 0.85] };
}

// ------------------------------------------------------------------ renderer, transitions, captions
const FN = { hook: sHook, rules: sRules, rule1: sRule1, rule2: sRule2, rule3: sRule3, rule4: sRule4, street: sStreet, cafe: sCafe, wait: sWait, sorry: sSorry, run: sRun,
  week: sWeek, box: sBox, hosp: sHosp, over: sOver, monday: sMonday, smile: sSmile, echo: sEcho, psych: sPsych, tips: sTips, final: sFinal };
function drawShot(ctx, t, s) { ctx.save(); const r = FN[s.id](ctx, t, s) || {}; ctx.restore(); return r; }
export function renderFilm(ctx, t, Q) {
  setClock(t);
  const k = SH.findIndex(s => t >= s.t0 && t < s.t1), idx = k < 0 ? SH.length - 1 : k, s = SH[idx], pv = SH[idx - 1];
  const d = TR[s.tr] || 0;
  if (pv && d > 0 && t < s.t0 + d) {
    const e = eio(seg(t, s.t0, s.t0 + d));
    const f = drawShot(ctx, pv.t1 - 1e-3, pv).focus || [W / 2, H / 2];
    ctx.save(); ctx.beginPath();
    if (s.tr === 'iris') { const r = lerp(60, 2300, e * e); ctx.arc(f[0], f[1], r, 0, TAU); ctx.clip(); drawShot(ctx, t, s); ctx.restore(); ink(ctx, ellipse(f[0], f[1], lerp(60, 2300, e * e), lerp(60, 2300, e * e), 90), 7, { closed: true, seed: 960 }); }
    else if (s.tr === 'wipe') { ctx.rect(W * (1 - e), 0, W, H); ctx.clip(); drawShot(ctx, t, s); ctx.restore(); ink(ctx, [[W * (1 - e), -10], [W * (1 - e), H + 10]], 7, { seed: 962 }); }
    else { ctx.rect(0, H * (1 - e), W, H); ctx.clip(); drawShot(ctx, t, s); ctx.restore(); ink(ctx, [[-10, H * (1 - e)], [W + 10, H * (1 - e)]], 7, { seed: 963 }); }
  } else drawShot(ctx, t, s);
  // the iris-out at the very end, onto the travelling +1
  const end = DUR_ - 1.4;
  if (t > end) {
    const e = eio(seg(t, end, DUR_ - 0.2)), f = [670, 1360 - 640 * 0.85], r = lerp(2300, 0, e);
    ctx.save(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(f[0], f[1], Math.max(0.1, r), 0, TAU, true); ctx.fill('evenodd'); ctx.restore();
  }
  paperFinish(ctx, W, H, 1);
  if (!(Q && Q.has('nosubs'))) subtitle(ctx, t);
}
function cueAt(t) { return LN.find((l, i) => t >= l.t0 - 0.05 && t < Math.max(l.t1 + 0.35, l.t0 + 1.8) && !(LN[i + 1] && t >= LN[i + 1].t0 - 0.05)); }
function subtitle(ctx, t) {
  const cue = cueAt(t); if (!cue) return;
  const t1 = LN[LN.indexOf(cue) + 1] ? Math.min(LN[LN.indexOf(cue) + 1].t0 - 0.05, Math.max(cue.t1 + 0.35, cue.t0 + 1.8)) : Math.max(cue.t1 + 0.35, cue.t0 + 1.8);
  const a = Math.min(ss(seg(t, cue.t0 - 0.05, cue.t0 + 0.11)), 1 - ss(seg(t, t1 - 0.16, t1)));
  const ft = fit(ctx, cue.th, '500 {px}px Mitr', 44, 900, 2, 32), fe = fit(ctx, cue.en, '500 {px}px Jost', 30, 900, 2, 22);
  const w = Math.max(...ft.lines.map(l => measure(ctx, l, ft.font)), ...fe.lines.map(l => measure(ctx, l, fe.font))) + 130;
  const nT = ft.lines.length, nE = fe.lines.length, LT = ft.px * 1.36, LE = fe.px * 1.36;
  const h = 24 + nT * LT + 6 + nE * LE + 12, x = W / 2 - w / 2, y = 1700 - h;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 10);
  shape(ctx, rrect(x, y, w, h, 16), { fill: C.paper, line: 3.2, seed: 901, grain: 0.15, breaks: 0.08, off: [5, 5] });
  star(ctx, x + 32, y + 40, 13, { n: 8, inner: 0.4, fill: C.mustard, off: [0, 0], rot: t * 0.8 });
  star(ctx, x + w - 32, y + 40, 13, { n: 8, inner: 0.4, fill: C.mustard, off: [0, 0], rot: -t * 0.8 });
  ft.lines.forEach((l, i) => text(ctx, l, W / 2, y + 22 + ft.px * 1.02 + i * LT, { font: ft.font, fill: C.ink, align: 'center' }));
  fe.lines.forEach((l, j) => text(ctx, l, W / 2, y + 24 + nT * LT + 6 + fe.px * 0.98 + j * LE, { font: fe.font, fill: '#5A4A40', align: 'center' }));
  ctx.restore();
}
// readcheck: the caption card is the text to read
export function texts(t) { const c = cueAt(t); return c ? [{ id: 'cap' + LN.indexOf(c), text: c.th + ' ' + c.en, x0: 80, y0: 1450, x1: 1000, y1: 1690, pass: true }] : []; }
export function srtCues() { return LN.map((l, i) => ({ t0: l.t0, t1: LN[i + 1] ? Math.min(LN[i + 1].t0 - 0.05, Math.max(l.t1 + 0.35, l.t0 + 1.8)) : l.t1 + 0.6, th: l.th, en: l.en })); }

// ------------------------------------------------------------------ sound events (same times drive the pictures)
const ev = (t, type, o = {}) => { if (t >= 0 && t <= DUR_) EVS.push({ t: +t.toFixed(3), type, ...o }); };
function buildEvents() {
  EVS = [];
  for (let i = 0; i < 9; i++) ev(0.2 + i * 0.5, 'step', { gain: 0.35 });
  ev(lt(2) + 1.3, 'stamp'); ev(lt(2) + 1.3, 'pop', { gain: 0.5 });
  const R = shot('rules'); for (let i = 0; i < 4; i++) ev(R.t0 + 0.25 + i * 0.22, 'stamp', { gain: 0.7 }); ev(R.t0, 'swish');
  ['rule1', 'rule2', 'rule3'].forEach(id => { ev(shot(id).t0, 'iris'); ev(shot(id).t0, 'stamp'); });
  ev(shot('rule1').t0 + 2.4, 'ping');
  ev(shot('rule2').t0 + 0.9, 'whistle_down'); ev(lt(6) + 0.8, 'ping'); ev(lt(6) + 1.6, 'swish', { gain: 0.5 });
  ev(shot('rule3').t0 + 1.0, 'pop', { gain: 0.6 });
  ev(shot('rule4').t0, 'swish'); ev(shot('rule4').t0, 'stamp');
  ev(shot('street').t0, 'swish');
  const c = shot('cafe');
  ev(lt(10), 'bell'); ev(lt(10) + 0.2, 'step', { gain: 0.4 }); ev(lt(10) + 0.7, 'step', { gain: 0.4 }); ev(lt(10) + 1.2, 'step', { gain: 0.4 });
  ev(lt(11) + 0.2, 'pop', { gain: 0.5 }); ev(lt(11) + 1.6, 'pop', { gain: 0.5 });
  ev(lt(12) + 0.3, 'pour', { dur: 0.8 }); ev(lt(12) + 1.1, 'clink'); ev(lt(12) + 1.4, 'clink'); ev(lt(12) + 2.2, 'squeak');
  ev(lt(13) + 0.05, 'tap'); ev(lt(13) + 0.35, 'tap');
  ev(lt(15) + 0.6, 'swish', { gain: 0.5 }); ev(lt(15) + 1.2, 'pop', { gain: 0.5 }); ev(lt(16) + 1.6, 'bell');
  for (let k = 0; k < 6; k++) ev(lt(17) + 0.4 + k * 0.62, 'thump_card', { gain: 0.5 });
  const wt = shot('wait'); ev(wt.t0, 'swish');
  for (let k = 0; k < 3; k++) ev(lt(20) + 0.6 + k, 'drop');
  ev(lt(22) + 1.6, 'pop', { gain: 0.4 });
  for (let k = 0; k < 8; k++) ev(lt(23) + 0.2 + k * 0.28, 'step', { gain: 0.5 });
  ev(lt(23) + 2.6, 'door'); ev(lt(24) + 0.1, 'pop', { gain: 0.5 });
  const wk = shot('week'); for (let k = 0; k < 7; k++) ev(wk.t0 + 0.2 + k * (wk.t1 - wk.t0 - 0.5) / 7, 'swish', { gain: 0.45 });
  ev(shot('box').t0 + 0.3, 'thump_card'); ev(lt(27), 'rustle'); ev(lt(28) + 0.8, 'rustle');
  ev(shot('hosp').t0, 'iris'); ev(lt(32) + 0.3, 'ping', { gain: 0.5 }); ev(lt(32) + 0.9, 'ping', { gain: 0.5 }); ev(lt(32) + 1.5, 'ping', { gain: 0.5 });
  ev(shot('over').t0, 'iris'); ev(lt(34) + 2.4, 'shimmer');
  ev(shot('monday').t0, 'bell'); ev(lt(36) + 0.1, 'clink'); ev(lt(37) + 0.2, 'pop', { gain: 0.4 }); ev(lt(38) + 0.5, 'slide');
  ev(lt(39) + 0.8, 'ping'); ev(lt(40) + 0.5, 'shimmer', { gain: 0.6 });
  ev(shot('echo').t0, 'swish'); ev(shot('psych').t0, 'swish'); ev(lt(43), 'stamp'); ev(lt(44), 'swish', { gain: 0.5 }); ev(lt(45), 'swish', { gain: 0.5 });
  ev(lt(46) + 1.0, 'thump_card', { gain: 0.6 });
  ev(shot('tips').t0, 'swish'); [48, 49, 50].forEach(i => ev(lt(i) - 0.1, 'stamp'));
  ev(shot('final').t0, 'swish'); ev(shot('final').t0 + 2.6, 'ping'); ev(DUR_ - 1.4, 'iris', { dur: 1.2 });
  EVS.sort((a, b) => a.t - b.t);
}
