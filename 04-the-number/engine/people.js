// The cast of "The Number Above His Head", drawn with the Mid-century Cartoon engine (toon.js).
// Limited animation: bodies are held drawings in a front 3/4 view; only arms, hands, eyes, mouth and props move.
// Local units: feet at (0,0), head centre about (0,-470). Angles: 0 = right, PI/2 = down.
import { PAL, shape, ink, ellipse, spline, xform, move, rrect, rect, TAU, clamp, lerp, text, reg, path, star, sparkle, seg, back } from './toon.js';

export const C = {
  paper: '#F2E4C8', ink: '#2A211C',
  mustard: '#E3A63A', mustardD: '#B9801C', mustardL: '#F2CF7E',
  coral: '#E07A5F', coralD: '#B85A41', coralL: '#F0A58F',
  teal: '#3E9C9A', tealD: '#2A6F6D', tealL: '#8CCBC6',
  olive: '#7D7A3C', oliveD: '#5C5A2A', oliveL: '#A9A66A',
  tomato: '#D9553B', tomatoD: '#A73C27',
  blue: '#A9C6CF', blueD: '#7FA2AD', blueL: '#D3E4E8',
  plum: '#6B4E71', plumD: '#4A3450', plumL: '#9A7C9F',
  grey: '#B9B1A3', greyD: '#8E877B',
  oat: '#EADBC0', cream: '#FBF4E4', brick: '#A8483A',
  skin: '#F2C7A0', skinD: '#DDA37C', skinO: '#E8B48E', hair: '#2E211C', white: '#FBF6EA', cocoa: '#8A5A3C', kraft: '#C9955D', kraftD: '#A2713F',
};

// ---------- glove hand (UPA four-finger), from the style's rig ----------
export function drawHand(ctx, x, y, a, kind = 'open', side = 1, k = 1, skin = C.skin) {
  const parts = [], seps = [];
  const E = (cx, cy, rx, ry, rot = 0) => parts.push(ellipse(cx, cy, rx, ry, 18, 0, TAU, rot));
  E(12, 0, 15, 13.5);
  if (kind === 'open') { [-0.62, 0, 0.62].forEach(r => E(12 + Math.cos(r) * 25, Math.sin(r) * 25, 12, 5, r)); E(4, -15 * side, 10, 5, -1.35 * side); }
  else if (kind === 'flat') { [-10, 0, 10].forEach((dy, i) => E(34 + (i === 1 ? 3 : 0), dy, 13, 4.8)); E(10, -15 * side, 9, 5, -0.9 * side); seps.push([[24, -5], [40, -5]], [[24, 5], [40, 5]]); }
  else if (kind === 'point') { E(38, -5 * side, 19, 4.8); E(25, 5 * side, 7, 6); E(20, 11 * side, 6, 5.5); E(8, -14 * side, 8.5, 5, -1.0 * side); }
  else { E(26, -8, 6.5, 6.5); E(28, 1, 6.5, 6.5); E(25, 10, 6, 6); E(12, -14 * side, 9, 5.5, -0.4 * side); seps.push([[22, -3.5], [30, -3.5]], [[22, 5.5], [29, 5.5]]); }
  const P = parts.map(p => xform(p, x, y, a, k));
  ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6 * k; ctx.lineJoin = 'round';
  for (const p of P) { path(ctx, p); ctx.stroke(); }
  const o = reg(77, 0.6); ctx.fillStyle = skin;
  for (const p of P) { path(ctx, move(p, o[0] * 0.5, o[1] * 0.5)); ctx.fill(); }
  ctx.lineWidth = 2.4 * k; ctx.lineCap = 'round';
  for (const s2 of seps) { const q = xform(s2, x, y, a, k); ctx.beginPath(); ctx.moveTo(...q[0]); ctx.lineTo(...q[1]); ctx.stroke(); }
  ctx.restore();
}

const UA = 98, FA = 90;
export function armJoints(p, which) {
  const sh = [which === 'F' ? 50 : -50, -384];
  const rest = which === 'F' ? { a1: 1.38, a2: 1.52 } : { a1: 1.76, a2: 1.62 };
  const arm = p[which === 'F' ? 'armF' : 'armB'] || rest;
  const el = [sh[0] + Math.cos(arm.a1) * UA, sh[1] + Math.sin(arm.a1) * UA];
  const ha = [el[0] + Math.cos(arm.a2) * FA, el[1] + Math.sin(arm.a2) * FA];
  return { sh, el, ha, a2: arm.a2 };
}
function sleeve(ctx, J, seed, col, colD) {
  const P = spline([J.sh, [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2], J.el, [(J.el[0] + J.ha[0]) / 2, (J.el[1] + J.ha[1]) / 2], J.ha], false, 6);
  ink(ctx, P, 27, { seed, taper: false, wob: 0.08 });
  const o = reg(seed, 1);
  ink(ctx, move(P, o[0] * 0.6, o[1] * 0.6), 18, { seed: seed + 1, taper: false, wob: 0.05, color: col });
  const a = J.a2, cx = J.ha[0] - Math.cos(a) * 8, cy = J.ha[1] - Math.sin(a) * 8;
  ink(ctx, [[cx + Math.cos(a + 1.57) * 12, cy + Math.sin(a + 1.57) * 12], [cx - Math.cos(a + 1.57) * 12, cy - Math.sin(a + 1.57) * 12]], 3, { seed: seed + 2, taper: false, color: colD });
}

// ---------- the person ----------
// p: { who:'barista'|'oldman'|'fon'|'wife'|'town', x, y, s, face, blink, look:[dx,dy], armF, armB, handF, handB,
//      body (town colour), med:{n, grey, crack, dashed, fill, alpha, chips}, armband, walk(phase), legs:false, hold:{kind,...} }
const LOOK = {
  barista: { shirt: C.cream, shirtD: '#E5D7BB', apron: C.teal, apronD: C.tealD, pants: '#3B4766', sleeve: C.cream, sleeveD: '#CDBFA2' },
  oldman: { shirt: C.brick, shirtD: '#7E3127', coat: C.olive, coatD: C.oliveD, pants: '#4C4339', sleeve: C.olive, sleeveD: C.oliveD },
  fon: { shirt: C.cream, shirtD: '#E5D7BB', apron: C.tomato, apronD: C.tomatoD, pants: '#3B4766', sleeve: C.cream, sleeveD: '#CDBFA2' },
  wife: { shirt: C.blueL, shirtD: C.blue, pants: C.blue, sleeve: C.blueL, sleeveD: C.blueD },
};
export function drawPerson(ctx, p, t = 0) {
  const who = p.who || 'town', L = LOOK[who] || { shirt: p.body || C.coral, shirtD: p.bodyD || C.coralD, pants: p.pants || '#4C4339', sleeve: p.body || C.coral, sleeveD: p.bodyD || C.coralD };
  const sd = (p.seed || 0) * 17;
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale((p.s ?? 1) * (p.dir ?? 1), p.s ?? 1);
  if (p.shadow !== false && p.legs !== false) { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(6, 2, 90, 11, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  drawArm(ctx, p, 'B', L, 70 + sd);
  if (p.legs !== false) {
    const ph = p.walk ?? null;
    const sw = ph == null ? 0 : Math.sin(ph * Math.PI) * 26;
    [[-1, -sw], [1, sw]].forEach(([sgn, dx], i) => {
      const lx = sgn * 22;
      const leg = [[lx - 22, -250], [lx + 22, -250], [lx + 16 + dx, -24], [lx - 16 + dx, -24]];
      shape(ctx, leg, { fill: L.pants, line: 3.8, seed: 42 + i + sd, grain: 0.3, breaks: 0.15 });
      shape(ctx, ellipse(lx + dx + sgn * 6, -10, 26, 12, 16), { fill: C.ink, line: 0, off: [0, 0], grain: 0 });
    });
  }
  // torso
  const torso = spline([[-56, -384], [-44, -404], [44, -404], [56, -384], [50, -300], [52, -236], [-52, -236], [-50, -300]], true, 6);
  shape(ctx, torso, { fill: L.shirt, line: 4.2, seed: 50 + sd, grain: 0.35, breaks: 0.2, shade: [{ pts: [[22, -410], [70, -410], [70, -230], [26, -230]], color: L.shirtD, alpha: 0.6 }] });
  if (who === 'oldman') {
    // checked shirt lines, then the open coat
    for (let i = 0; i < 4; i++) ink(ctx, [[-20, -392 + i * 38], [20, -392 + i * 38]], 2.4, { seed: 55 + i, color: '#7E3127', taper: false });
    for (let i = -1; i <= 1; i++) ink(ctx, [[i * 14, -400], [i * 14, -250]], 2.2, { seed: 59 + i, color: '#7E3127', taper: false });
    const coatL = spline([[-58, -386], [-24, -404], [-18, -330], [-26, -200], [-64, -196], [-60, -300]], true, 5);
    const coatR = spline([[58, -386], [24, -404], [18, -330], [26, -200], [64, -196], [60, -300]], true, 5);
    shape(ctx, coatL, { fill: L.coat, line: 4, seed: 61, grain: 0.35 });
    shape(ctx, coatR, { fill: L.coat, line: 4, seed: 62, grain: 0.35, shade: [{ pts: [[30, -410], [70, -410], [70, -190], [36, -190]], color: L.coatD, alpha: 0.6 }] });
    // collar of the same checked shirt
    shape(ctx, [[-22, -404], [0, -384], [22, -404], [10, -414], [-10, -414]], { fill: C.brick, line: 3, seed: 63, grain: 0.2 });
    if (p.armband) shape(ctx, rrect(-66, -360, 22, 30, 4), { fill: C.ink, line: 0, off: [0, 0], grain: 0 });
  } else if (L.apron) {
    shape(ctx, spline([[-40, -350], [40, -350], [46, -190], [-46, -190]], true, 3), { fill: L.apron, line: 3.6, seed: 64 + sd, grain: 0.3, shade: [{ pts: [[18, -360], [60, -360], [60, -180], [22, -180]], color: L.apronD, alpha: 0.5 }] });
    ink(ctx, [[-34, -350], [-26, -404]], 4, { seed: 66, color: L.apronD, taper: false });
    ink(ctx, [[34, -350], [26, -404]], 4, { seed: 67, color: L.apronD, taper: false });
    shape(ctx, rrect(-20, -300, 40, 30, 6), { fill: L.apronD, line: 2.4, seed: 68 + sd, grain: 0.2 });
  }
  drawHead(ctx, p, who, t, sd);
  drawArm(ctx, p, 'F', L, 60 + sd);
  ctx.restore();
  if (p.med) drawMed(ctx, p.x, p.y + (p.medY ?? -640) * (p.s ?? 1), (p.medR ?? 58) * (p.s ?? 1), p.med, t);
}
function drawArm(ctx, p, which, L, seed) {
  const J = armJoints(p, which);
  sleeve(ctx, J, seed, L.sleeve, L.sleeveD);
  drawHand(ctx, J.ha[0], J.ha[1], J.a2, p[which === 'F' ? 'handF' : 'handB'] || 'open', which === 'F' ? -1 : 1, 1, p.who === 'oldman' ? C.skinO : C.skin);
  const hold = p.hold && (p.hold.hand || 'F') === which ? p.hold : null;
  if (hold) drawHeld(ctx, hold, J);
  return J;
}
function drawHeld(ctx, h, J) {
  const [hx, hy] = J.ha;
  if (h.kind === 'cup' || h.kind === 'cocoa') cup(ctx, hx + (h.dx ?? 20), hy + (h.dy ?? 6), h.s ?? 0.9, h.kind === 'cocoa');
  else if (h.kind === 'napkin') napkin(ctx, hx + 14, hy - 6, 0.8, h.open);
  else if (h.kind === 'rag') shape(ctx, spline([[hx - 10, hy - 18], [hx + 34, hy - 22], [hx + 40, hy + 18], [hx - 6, hy + 20]], true, 4), { fill: C.white, line: 3, seed: 160, grain: 0.2 });
  else if (h.kind === 'mirror') { ink(ctx, [[hx + 10, hy], [hx + 10, hy - 60]], 8, { seed: 161, taper: false }); shape(ctx, ellipse(hx + 10, hy - 100, 34, 44, 24), { fill: C.blueL, line: 4, seed: 162, grain: 0.1 }); sparkle(ctx, hx, hy - 116, 14, { fill: C.white }); }
  else if (h.kind === 'chip') chip(ctx, hx + 26, hy - 10, h.s ?? 1, h.label || '+1');
}

function drawHead(ctx, p, who, t, sd) {
  const face = p.face || 'neutral', blink = p.blink ?? 0, look = p.look || [0, 0];
  const skin = who === 'oldman' ? C.skinO : C.skin;
  // neck
  shape(ctx, rect(-14, -424, 28, 26), { fill: skin, line: 0, seed: 69 + sd, grain: 0 });
  // hair behind
  if (who === 'fon') { shape(ctx, spline([[-46, -520], [0, -548], [50, -520], [58, -470], [44, -470], [0, -500], [-44, -470], [-58, -470]], true, 6), { fill: C.hair, line: 0, seed: 70, grain: 0.3 });
    shape(ctx, spline([[30, -540], [70, -580], [96, -560], [78, -520], [50, -520]], true, 6), { fill: C.hair, line: 0, seed: 71, grain: 0.3 }); }
  if (who === 'wife') shape(ctx, ellipse(0, -538, 38, 26, 24), { fill: C.grey, line: 3, seed: 72, grain: 0.2 });
  // the skull: one outline
  const head = who === 'oldman' ? ellipse(0, -468, 54, 64, 40) : who === 'barista' ? spline([[-50, -500], [-10, -540], [44, -526], [56, -470], [44, -422], [0, -406], [-42, -420], [-56, -460]], true, 6) : ellipse(0, -470, 52, 62, 40);
  shape(ctx, head, { fill: skin, line: 4, seed: 73 + sd, grain: 0.15, breaks: 0.2 });
  // hair on top
  if (who === 'barista') {
    shape(ctx, spline([[-54, -486], [-44, -530], [0, -548], [48, -532], [58, -490], [36, -506], [4, -500], [-24, -506]], true, 6), { fill: C.hair, line: 0, seed: 74, grain: 0.3 });
    if (p.cap !== false) shape(ctx, spline([[-46, -520], [-36, -566], [36, -566], [46, -520]], true, 3), { fill: C.cream, line: 3.4, seed: 75, grain: 0.2, shade: [{ pts: [[-50, -530], [50, -530], [50, -518], [-50, -518]], color: C.teal, alpha: 1 }] });
  } else if (who === 'oldman') {
    shape(ctx, spline([[-58, -470], [-56, -502], [-44, -510], [-40, -478]], true, 5), { fill: C.white, line: 2.6, seed: 76, grain: 0.2 });
    shape(ctx, spline([[58, -470], [56, -502], [44, -510], [40, -478]], true, 5), { fill: C.white, line: 2.6, seed: 77, grain: 0.2 });
  } else if (who === 'fon') shape(ctx, spline([[-54, -484], [-40, -528], [10, -538], [54, -500], [20, -508], [-20, -500]], true, 6), { fill: C.hair, line: 0, seed: 78, grain: 0.3 });
  else if (who === 'town') shape(ctx, spline([[-54, -484], [-44, -528], [0, -540], [46, -528], [56, -486], [20, -508], [-22, -506]], true, 6), { fill: p.hair || C.hair, line: 0, seed: 79 + sd, grain: 0.3 });
  // eyes
  const ey = -478 + look[1];
  [-20, 20].forEach((x, i) => {
    const X = x + look[0];
    if (who === 'oldman' && p.redEyes !== false) shape(ctx, ellipse(X, ey, 13, 11, 16), { fill: '#E9A0A0', line: 0, off: [0, 0], grain: 0, alpha: 0.85 });
    if (face === 'smile' || face === 'closed' || blink > 0.5) {
      const up = face === 'smile';
      ink(ctx, up ? [[X - 8, ey + 3], [X, ey - 5], [X + 8, ey + 3]] : [[X - 9, ey + 1], [X, ey + 4], [X + 9, ey + 1]], 4, { seed: 80 + i, taper: false });
    } else {
      const r = face === 'wow' ? 8 : 6.4;
      shape(ctx, ellipse(X, ey, r * 0.8, r * 1.3, 14), { fill: C.ink, line: 0, grain: 0, off: [0, 0] });
      shape(ctx, ellipse(X + 1.5, ey - 3.5, 2, 2.4, 8), { fill: C.white, line: 0, grain: 0, off: [0, 0] });
    }
    // brows: the expression lives here (check direction!)
    // inner end of the brow (towards the nose): down = cross, up = sad
    const by = ey - 20, innerK = i === 0 ? 1 : 0;
    const d = (face === 'annoyed' || face === 'smirk') ? 6 : (face === 'sad' || face === 'worried' || face === 'tired') ? -7 : 0;
    const bw = who === 'oldman' ? 5 : 3.4;
    ink(ctx, [[X - 10, by + (innerK === 0 ? d : 0)], [X + 10, by + (innerK === 1 ? d : 0)]], bw, { seed: 90 + i, taper: true, color: who === 'oldman' ? '#8E877B' : C.ink });
  });
  // nose
  ink(ctx, spline([[3, -476], [-6, -452], [6, -449]], false, 4), 3.4, { seed: 64 + sd });
  if (who === 'oldman') { ink(ctx, [[-30, -438], [-24, -430]], 2.2, { seed: 98, color: C.skinD }); ink(ctx, [[30, -438], [24, -430]], 2.2, { seed: 99, color: C.skinD }); }
  // mouth
  const my = -430;
  if (face === 'smile') shape(ctx, spline([[-14, my - 4], [14, my - 4], [6, my + 9], [-8, my + 8]], true, 6), { fill: C.coralD, line: 3, seed: 95, grain: 0, breaks: 0 });
  else if (face === 'smirk') ink(ctx, spline([[-12, my + 2], [2, my + 2], [14, my - 6]], false, 5), 3.4, { seed: 96 });
  else if (face === 'annoyed' || face === 'flat') ink(ctx, [[-13, my + 1], [13, my + 1]], 3.6, { seed: 97, taper: false });
  else if (face === 'sad' || face === 'tired') ink(ctx, spline([[-12, my + 4], [0, my - 2], [12, my + 4]], false, 5), 3.4, { seed: 100 });
  else if (face === 'wow' || face === 'talk') shape(ctx, ellipse(0, my + 2, face === 'wow' ? 7 : 9, face === 'wow' ? 10 : 6, 16), { fill: C.coralD, line: 3, seed: 101, grain: 0, breaks: 0 });
  else ink(ctx, spline([[-11, my - 1], [0, my + 4], [10, my - 2]], false, 5), 3.4, { seed: 102 });
  shape(ctx, ellipse(-34, -452, 10, 7, 14), { fill: '#F0B4A8', line: 0, grain: 0, seed: 103, alpha: who === 'oldman' ? 0.4 : 0.8 });
  shape(ctx, ellipse(34, -452, 10, 7, 14), { fill: '#F0B4A8', line: 0, grain: 0, seed: 104, alpha: who === 'oldman' ? 0.4 : 0.8 });
}

// ---------- the medallion (the number above a head): the film's one constant colour ----------
// m: { n (number or string), grey, crack, dashed (own number: unseen), fill 0..1 (dashed fill level), alpha, flick }
export function drawMed(ctx, x, y, r, m, t = 0) {
  ctx.save(); ctx.globalAlpha *= m.alpha ?? 1;
  if (m.dashed) {
    if ((m.fill ?? 0) > 0) {
      ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.clip();
      const h = 2 * r * clamp(m.fill); shape(ctx, rect(x - r - 10, y + r - h, 2 * r + 20, h + 10), { fill: C.mustard, line: 0, grain: 0.3, off: [0, 0] });
      ctx.restore();
    }
    const N = 22; for (let i = 0; i < N; i++) { const a0 = i * TAU / N, a1 = a0 + TAU / N * 0.55; ink(ctx, ellipse(x, y, r, r, 6, a0, a1), 4.2, { seed: 300 + i, taper: false, wob: 0.1 }); }
    if (m.q) text(ctx, '?', x, y + r * 0.36, { font: `${Math.round(r * 1.0)}px Slab`, fill: C.ink, align: 'center', alpha: 0.5 });
    ctx.restore(); return;
  }
  const col = m.grey ? C.grey : C.mustard;
  shape(ctx, ellipse(x, y, r, r, 48), { fill: col, line: 4.4, seed: 310 + (m.seed || 0), grain: 0.3, shade: [{ pts: ellipse(x + r * 0.35, y + r * 0.25, r * 0.8, r * 0.8, 24), color: m.grey ? C.greyD : C.mustardD, alpha: 0.35 }] });
  const s = String(m.n), fs = s.length >= 3 ? r * 0.82 : s.length === 2 ? r * 1.0 : r * 1.2;
  const fl = m.flick ? (Math.floor(t * 12) % 7 === 0 ? 0.45 : 1) : 1;
  text(ctx, s, x, y + fs * 0.36, { font: `${Math.round(fs)}px Slab`, fill: C.ink, plate: C.white, off: [r * 0.06, r * 0.06], align: 'center', alpha: fl });
  if (m.crack) ink(ctx, [[x + r * 0.5, y - r * 0.86], [x + r * 0.3, y - r * 0.5], [x + r * 0.52, y - r * 0.28], [x + r * 0.34, y - r * 0.02]], 3.2, { seed: 320, taper: true });
  ctx.restore();
}
export function chip(ctx, x, y, s = 1, label = '+1', grey = false) {
  shape(ctx, ellipse(x, y, 26 * s, 26 * s, 24), { fill: grey ? C.grey : C.mustard, line: 3.4 * s, seed: 330, grain: 0.2 });
  text(ctx, label, x, y + 9 * s, { font: `${Math.round(24 * s)}px Slab`, fill: C.ink, align: 'center' });
}

// ---------- props ----------
export function cup(ctx, x, y, s = 1, cocoa = false, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (o.dashedOnly) { const P = spline([[-34, -86], [34, -86], [26, 0], [-26, 0]], true, 3); for (let i = 0; i < 14; i++) ink(ctx, P.slice(i * P.length / 14 | 0, (i + 0.6) * P.length / 14 | 0), 3.2, { seed: 340 + i, taper: false, alpha: 0.7 }); ctx.restore(); return; }
  if (cocoa) { // the bendy straw: turquoise/cream stripes, bend near the top
    const st = [[10, -70], [12, -130], [18, -146], [40, -156]];
    ink(ctx, st, 11, { seed: 341, taper: false, wob: 0 });
    ink(ctx, st, 7, { seed: 342, taper: false, wob: 0, color: C.cream });
    for (let i = 0; i < 6; i++) { const yy = -80 - i * 10; ink(ctx, [[8, yy], [14, yy - 3]], 3, { seed: 343 + i, color: C.teal, taper: false }); }
    for (let i = 0; i < 3; i++) ink(ctx, [[12 + i * 3, -134 - i * 4], [18 + i * 3, -136 - i * 4]], 2, { seed: 350 + i, taper: false });
  }
  shape(ctx, spline([[-34, -86], [34, -86], [26, 0], [-26, 0]], true, 3), { fill: cocoa ? C.cream : C.white, line: 4, seed: 352 + (cocoa ? 1 : 0), grain: 0.2, shade: [{ pts: [[10, -90], [40, -90], [40, 2], [8, 2]], color: '#E5D7BB', alpha: 0.8 }] });
  shape(ctx, rrect(-30, -60, 60, 24, 4), { fill: cocoa ? C.cocoa : C.ink, line: 0, seed: 354, grain: 0.25, alpha: 0.9 });
  shape(ctx, ellipse(0, -86, 34, 8, 24), { fill: cocoa ? C.cocoa : '#3A2A22', line: 3, seed: 355, grain: 0.2 });
  if (o.steam) for (let i = 0; i < 2; i++) ink(ctx, spline([[-10 + i * 18, -100], [-18 + i * 18, -124], [-6 + i * 18, -146], [-14 + i * 18, -170]], false, 5), 3, { seed: 356 + i, color: C.inkSoft || '#6A5B50', alpha: 0.5 });
  ctx.restore();
}
export function napkin(ctx, x, y, s = 1, open = false, rot = 0, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (!open) {
    shape(ctx, [[-40, -24], [40, -24], [40, 24], [-40, 24]], { fill: C.cream, line: 3.2, seed: 360 + (o.seed || 0), grain: 0.15 });
    ink(ctx, [[-40, -24], [40, 24]], 2, { seed: 361, alpha: 0.5, taper: false });
  } else {
    shape(ctx, [[-110, -80], [110, -80], [110, 80], [-110, 80]], { fill: C.cream, line: 3.4, seed: 362 + (o.seed || 0), grain: 0.15 });
    ink(ctx, [[0, -80], [0, 80]], 1.6, { seed: 363, alpha: 0.35, taper: false });
    ink(ctx, [[-110, 0], [110, 0]], 1.6, { seed: 364, alpha: 0.35, taper: false });
    if (o.scribble) for (let i = 0; i < 3; i++) { const pts = []; for (let k = 0; k <= 24; k++) pts.push([-86 + k * 7, -40 + i * 34 + Math.sin(k * 1.7 + i) * 4]); ink(ctx, pts, 2.6, { seed: 365 + i, alpha: 0.8 }); }
  }
  ctx.restore();
}
export function clock(ctx, x, y, r, hh, mm, o = {}) {
  shape(ctx, ellipse(x, y, r + 10, r + 10, 48), { fill: o.rim || C.mustard, line: 4, seed: 370, grain: 0.2 });
  shape(ctx, ellipse(x, y, r, r, 48), { fill: C.cream, line: 3, seed: 371, grain: 0.1 });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ink(ctx, [[x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78], [x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9]], i % 3 ? 2.2 : 4, { seed: 372 + i, taper: false }); }
  const am = (mm / 60) * TAU - Math.PI / 2, ah = ((hh % 12) / 12 + mm / 720) * TAU - Math.PI / 2;
  ink(ctx, [[x, y], [x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5]], 7, { seed: 385, taper: false });
  ink(ctx, [[x, y], [x + Math.cos(am) * r * 0.76, y + Math.sin(am) * r * 0.76]], 4.5, { seed: 386, taper: false });
  shape(ctx, ellipse(x, y, 7, 7, 10), { fill: C.tomato, line: 0, grain: 0, off: [0, 0] });
}
export function watch(ctx, x, y, r, hh, mm) { shape(ctx, rrect(x - r * 0.5, y - r * 1.6, r, r * 3.2, 6), { fill: '#6B4A2E', line: 3, seed: 390, grain: 0.2 }); clock(ctx, x, y, r, hh, mm, { rim: '#C9CFCB' }); }
export function balloon(ctx, x, y, w, h, kind, o = {}) {
  // kind 'jag' (unkind: tomato, spiky) or 'soft' (kind: turquoise, round). Tail points to (o.tx, o.ty).
  const col = kind === 'jag' ? C.tomato : C.teal;
  let pts;
  if (kind === 'jag') { pts = []; const n = 22; for (let i = 0; i < n; i++) { const a = i * TAU / n, rr = i % 2 ? 0.82 : 1.06; pts.push([x + Math.cos(a) * w / 2 * rr, y + Math.sin(a) * h / 2 * rr]); } }
  else pts = ellipse(x, y, w / 2, h / 2, 48);
  if (o.tx != null) { const a = Math.atan2(o.ty - y, o.tx - x), bx = x + Math.cos(a) * w * 0.38, by = y + Math.sin(a) * h * 0.38;
    shape(ctx, [[bx + Math.cos(a + 1.6) * 26, by + Math.sin(a + 1.6) * 26], [o.tx, o.ty], [bx + Math.cos(a - 1.6) * 26, by + Math.sin(a - 1.6) * 26]], { fill: col, line: 4, seed: 400, grain: 0.2 }); }
  shape(ctx, pts, { fill: col, line: 4.4, seed: 401, grain: 0.25 });
  if (o.lines) o.lines.forEach((l, i) => text(ctx, l.s, x, y + l.dy, { font: l.font, fill: kind === 'jag' ? C.white : C.cream, align: 'center' }));
}
export { star, sparkle };
