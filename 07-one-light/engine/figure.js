// Cast builder for the psychology twist series (films 05+), drawn with the Mid-century Cartoon engine (toon.js).
// Grown out of film 04's people.js: the same held-body rig, but every character is a data "look" instead of a hard-coded name.
// Local units: feet at (0,0), head centre about (0,-470). Angles: 0 = right, PI/2 = down.
import { shape, ink, ellipse, spline, xform, move, rrect, rect, TAU, clamp, lerp, text, reg, path, star, sparkle } from './toon.js';

export const C = {
  paper: '#F2E4C8', ink: '#2A211C', inkSoft: '#5A4A40', white: '#FBF6EA', cream: '#FBF4E4', oat: '#EADBC0',
  skin: '#F2C7A0', skinD: '#DDA37C', skinT: '#D9A27A', skinTD: '#B98160', skinO: '#E8B48E', hair: '#2E211C', greyHair: '#CFC8BC',
  mustard: '#E3A63A', mustardD: '#B9801C', mustardL: '#F2CF7E', coral: '#E07A5F', coralD: '#B85A41', tomato: '#D9553B', tomatoD: '#A73C27',
  teal: '#3E9C9A', tealD: '#2A6F6D', tealL: '#8CCBC6', blue: '#A9C6CF', blueD: '#7FA2AD', blueL: '#D3E4E8', navy: '#2F3B66', navyD: '#1F2747',
  olive: '#7D7A3C', oliveD: '#5C5A2A', plum: '#6B4E71', plumL: '#9A7C9F', lilac: '#B7A6C9', lilacD: '#8E7BA3', grey: '#B9B1A3', greyD: '#8E877B',
  kraft: '#C9955D', kraftD: '#A2713F', brick: '#A8483A', mint: '#8FC1A9', mintD: '#5E9A80', lemon: '#F2C94C', lemonD: '#C9A02A',
  tang: '#E8833A', tangD: '#B95F1F', sun: '#F2C12E', sunD: '#C99812', slate: '#8A8F98', slateD: '#61656E', char: '#3B3B44',
  indigo: '#3D4F7C', indigoD: '#2A3758', ochre: '#D9A441', ochreD: '#A87A24', leaf: '#6E9E5A', leafD: '#4E7640', teak: '#7A5236', gold: '#D8A23A', goldD: '#A87A1E',
  khaki: '#B9A77A', khakiD: '#8F7E55', pink: '#E9A7A0', pinkD: '#C47F78', green: '#5E8C4A', greenD: '#41683A', schoolNavy: '#2E3A5C',
};

// ---------- glove hand (UPA four-finger) ----------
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
// world position of a hand (for props held across characters, hugs, etc.)
export function handAt(p, which = 'F') {
  const J = armJoints(p, which), s = p.s ?? 1, d = p.dir ?? 1;
  return [p.x + J.ha[0] * s * d, p.y + J.ha[1] * s];
}
function sleeve(ctx, J, seed, col, colD, bare, skin) {
  const P = spline([J.sh, [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2], J.el, [(J.el[0] + J.ha[0]) / 2, (J.el[1] + J.ha[1]) / 2], J.ha], false, 6);
  ink(ctx, P, 27, { seed, taper: false, wob: 0.08 });
  const o = reg(seed, 1);
  ink(ctx, move(P, o[0] * 0.6, o[1] * 0.6), 18, { seed: seed + 1, taper: false, wob: 0.05, color: bare ? skin : col });
  if (bare) { const Q = spline([J.sh, [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2], [(J.sh[0] + J.el[0] * 2) / 3, (J.sh[1] + J.el[1] * 2) / 3]], false, 4); ink(ctx, move(Q, o[0] * 0.6, o[1] * 0.6), 19, { seed: seed + 3, taper: false, wob: 0.05, color: col }); }
  const a = J.a2, cx = J.ha[0] - Math.cos(a) * 8, cy = J.ha[1] - Math.sin(a) * 8;
  if (!bare) ink(ctx, [[cx + Math.cos(a + 1.57) * 12, cy + Math.sin(a + 1.57) * 12], [cx - Math.cos(a + 1.57) * 12, cy - Math.sin(a + 1.57) * 12]], 3, { seed: seed + 2, taper: false, color: colD });
}

// ---------- mood mist (film 08) ----------
export function mist(ctx, x, y, s, col, a = 0.55, t = 0, seed = 0, r = 1) {
  if (a <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= a;
  for (let k = 0; k < 3; k++) {
    const pts = []; const n = 28;
    for (let i = 0; i < n; i++) {
      const ang = i * TAU / n, w = 1 + 0.12 * Math.sin(ang * 3 + Math.floor(t * 6) * 0.9 + seed + k) + 0.07 * Math.sin(ang * 5 - seed);
      pts.push([x + Math.cos(ang) * 175 * s * r * w * (1 - k * 0.18), y - 300 * s + Math.sin(ang) * 380 * s * r * w * (1 - k * 0.14)]);
    }
    shape(ctx, pts, { fill: col, line: 0, off: [0, 0], grain: 0.35, alpha: 0.38 + k * 0.18 });
  }
  ctx.restore();
}

// ---------- the person ----------
// p: { look, x, y, s, dir, face, blink, look2:[dx,dy] eyes, armF, armB, handF, handB, walk, legs:false, hold, med, headTilt, hunch }
export function drawPerson(ctx, p, t = 0) {
  const L = p.look || {};
  const skin = L.skin || C.skin;
  const sd = (p.seed || 0) * 17;
  ctx.save(); ctx.translate(p.x, p.y); ctx.scale((p.s ?? 1) * (p.dir ?? 1), p.s ?? 1);
  if (p.shadow !== false && p.legs !== false) { ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.ellipse(6, 2, 90, 11, 0, 0, TAU); ctx.fill(); ctx.restore(); }
  if (L.plait) drawHairBack(ctx, L, sd, p);
  drawArm(ctx, p, 'B', L, 70 + sd, skin);
  if (p.legs !== false) {
    const ph = p.walk ?? null;
    const sw = ph == null ? 0 : Math.sin(ph * Math.PI) * 26;
    [[-1, -sw], [1, sw]].forEach(([sgn, dx], i) => {
      const lx = sgn * 22;
      const leg = [[lx - 22, -250], [lx + 22, -250], [lx + 16 + dx, -24], [lx - 16 + dx, -24]];
      shape(ctx, leg, { fill: L.skirt || L.shorts ? skin : (L.pants || '#4C4339'), line: 3.8, seed: 42 + i + sd, grain: 0.3, breaks: 0.15 });
      shape(ctx, ellipse(lx + dx + sgn * 6, -10, 26, 12, 16), { fill: L.shoes || C.ink, line: 0, off: [0, 0], grain: 0 });
    });
    if (L.shorts) shape(ctx, [[-50, -250], [50, -250], [52, -170], [4, -170], [0, -200], [-4, -170], [-52, -170]], { fill: L.shorts, line: 3.6, seed: 47 + sd, grain: 0.3 });
    if (L.skirt) shape(ctx, [[-50, -250], [50, -250], [68, -150], [-68, -150]], { fill: L.skirt, line: 3.6, seed: 48 + sd, grain: 0.3, shade: [{ pts: [[20, -260], [80, -260], [80, -140], [30, -140]], color: L.skirtD || L.skirt, alpha: 0.5 }] });
  }
  if (p.hunch) { ctx.translate(0, -236); ctx.rotate(p.hunch * 0.16); ctx.translate(0, 236); }
  // torso
  const torso = spline([[-56, -384], [-44, -404], [44, -404], [56, -384], [50, -300], [52, -236], [-52, -236], [-50, -300]], true, 6);
  shape(ctx, torso, { fill: L.shirt || C.coral, line: 4.2, seed: 50 + sd, grain: 0.35, breaks: 0.2, shade: [{ pts: [[22, -410], [70, -410], [70, -230], [26, -230]], color: L.shirtD || C.coralD, alpha: 0.6 }] });
  if (L.number) text(ctx, String(L.number), 0, -300, { font: '58px Slab', fill: C.white, align: 'center', alpha: 0.9 });
  if (L.stripes) for (let i = 0; i < 4; i++) ink(ctx, [[-48, -380 + i * 36], [48, -380 + i * 36]], 4, { seed: 55 + i + sd, color: L.stripes, taper: false });
  if (L.buttons) for (let i = 0; i < 3; i++) shape(ctx, ellipse(0, -380 + i * 40, 4, 4, 8), { fill: C.ink, line: 0, off: [0, 0], grain: 0 });
  if (L.cardigan) {
    const cL = spline([[-58, -386], [-20, -404], [-12, -330], [-16, -220], [-60, -216], [-58, -300]], true, 5);
    const cR = spline([[58, -386], [20, -404], [12, -330], [16, -220], [60, -216], [58, -300]], true, 5);
    shape(ctx, cL, { fill: L.cardigan, line: 4, seed: 61 + sd, grain: 0.35 });
    shape(ctx, cR, { fill: L.cardigan, line: 4, seed: 62 + sd, grain: 0.35, shade: [{ pts: [[26, -410], [70, -410], [70, -210], [32, -210]], color: L.cardiganD || L.cardigan, alpha: 0.6 }] });
  }
  if (L.apron) {
    shape(ctx, spline([[-40, -350], [40, -350], [46, -190], [-46, -190]], true, 3), { fill: L.apron, line: 3.6, seed: 64 + sd, grain: 0.3, shade: [{ pts: [[18, -360], [60, -360], [60, -180], [22, -180]], color: L.apronD || L.apron, alpha: 0.5 }] });
    ink(ctx, [[-34, -350], [-26, -404]], 4, { seed: 66, color: L.apronD || C.ink, taper: false });
    ink(ctx, [[34, -350], [26, -404]], 4, { seed: 67, color: L.apronD || C.ink, taper: false });
    if (L.apronDots) for (let i = 0; i < 6; i++) star(ctx, -24 + (i % 3) * 24, -320 + Math.floor(i / 3) * 50, 9, { n: 8, inner: 0.5, fill: L.apronDots, off: [0, 0] });
  }
  if (L.collar) shape(ctx, [[-24, -404], [0, -382], [24, -404], [10, -414], [-10, -414]], { fill: L.collar, line: 3, seed: 63 + sd, grain: 0.2 });
  if (L.cloth) { ink(ctx, spline([[-46, -400], [-10, -330], [30, -260], [50, -230]], false, 5), 20, { seed: 65 + sd, color: L.cloth, taper: false }); }
  if (L.lanyard) { ink(ctx, [[-22, -402], [0, -320], [22, -402]], 3, { seed: 68 + sd, color: L.lanyard, taper: false }); shape(ctx, rrect(-16, -324, 32, 40, 4), { fill: C.white, line: 2.6, seed: 69 + sd, grain: 0.1 }); }
  if (L.badge) { shape(ctx, ellipse(30, -360, 14, 14, 16), { fill: L.badge, line: 2.6, seed: 70 + sd, grain: 0.1 }); }
  if (L.bag) { ink(ctx, [[-44, -396], [-56, -250]], 6, { seed: 71 + sd, color: L.bagD || C.ink, taper: false }); }
  if (L.armband) shape(ctx, rrect(-66, -360, 22, 30, 4), { fill: C.ink, line: 0, off: [0, 0], grain: 0 });
  ctx.save();
  if (p.headTilt) { ctx.translate(0, -420); ctx.rotate(p.headTilt); ctx.translate(0, 420); }
  if (L.headScale) { ctx.translate(0, -420); ctx.scale(L.headScale, L.headScale); ctx.translate(0, 420); }
  drawHead(ctx, p, L, t, sd, skin);
  ctx.restore();
  drawArm(ctx, p, 'F', L, 60 + sd, skin);
  ctx.restore();
}
function drawArm(ctx, p, which, L, seed, skin) {
  const J = armJoints(p, which);
  sleeve(ctx, J, seed, L.sleeve || L.cardigan || L.shirt || C.coral, L.sleeveD || L.cardiganD || L.shirtD || C.coralD, L.bareArms, skin);
  drawHand(ctx, J.ha[0], J.ha[1], J.a2, p[which === 'F' ? 'handF' : 'handB'] || 'open', which === 'F' ? -1 : 1, 1, skin);
  const hold = p.hold && (p.hold.hand || 'F') === which ? p.hold : null;
  if (hold && hold.draw) { ctx.save(); hold.draw(ctx, J.ha[0], J.ha[1], J.a2); ctx.restore(); }
  return J;
}
function drawHairBack(ctx, L, sd, p) {
  const col = L.hairCol || C.hair;
  if (L.plait) { const P = spline([[40, -500], [62, -440], [58, -380], [64, -320], [56, -270]], false, 6); ink(ctx, P, 30, { seed: 140 + sd, taper: true }); ink(ctx, P, 22, { seed: 141 + sd, taper: true, color: col }); for (let i = 0; i < 4; i++) ink(ctx, [[46, -430 + i * 40], [72, -420 + i * 40]], 2.4, { seed: 142 + i, taper: false, alpha: 0.6 }); shape(ctx, ellipse(56, -266, 9, 7, 12), { fill: L.clip || C.lilacD, line: 2, seed: 147, grain: 0 }); }
}

// ---------- masks (film 09): a flat painted face that replaces the features; the eyes still show through ----------
function drawMask(ctx, L, p, t, sd) {
  const M = L.mask, k = M.kind, ey = -478, look = p.look2 || [0, 0];
  const base = k === 'giant' ? (M.col || C.leaf) : (M.col || C.cream);
  const outline = k === 'giant'
    ? spline([[-70, -520], [-40, -556], [0, -548], [40, -556], [70, -520], [72, -460], [56, -414], [0, -396], [-56, -414], [-72, -460]], true, 6)
    : ellipse(0, -468, 60, 70, 40);
  shape(ctx, outline, { fill: base, line: 4.4, seed: 600 + sd, grain: 0.25, shade: [{ pts: [[24, -560], [80, -560], [80, -390], [30, -390]], color: M.colD || '#E2D3B6', alpha: 0.5 }] });
  if (k === 'giant') { // crown points, knotted brows, fangs, gold trims
    shape(ctx, [[-46, -548], [-34, -590], [-20, -552], [0, -600], [20, -552], [34, -590], [46, -548]], { fill: C.gold, line: 3.6, seed: 610, grain: 0.2 });
    ink(ctx, spline([[-54, -500], [-30, -516], [-8, -496]], false, 5), 9, { seed: 611, color: C.ink });
    ink(ctx, spline([[54, -500], [30, -516], [8, -496]], false, 5), 9, { seed: 612, color: C.ink });
    shape(ctx, spline([[-36, -432], [36, -432], [30, -414], [-30, -414]], true, 4), { fill: C.tomatoD, line: 3.4, seed: 613, grain: 0.1 });
    shape(ctx, [[-26, -432], [-18, -432], [-22, -408]], { fill: C.white, line: 2.6, seed: 614, grain: 0 });
    shape(ctx, [[18, -432], [26, -432], [22, -408]], { fill: C.white, line: 2.6, seed: 615, grain: 0 });
    ink(ctx, [[-10, -470], [-4, -450], [10, -452]], 3.4, { seed: 616 });
    shape(ctx, ellipse(-46, -446, 9, 6, 12), { fill: C.gold, line: 0, off: [0, 0], grain: 0 }); shape(ctx, ellipse(46, -446, 9, 6, 12), { fill: C.gold, line: 0, off: [0, 0], grain: 0 });
  } else {
    if (k === 'smile') { shape(ctx, spline([[-34, -442], [34, -442], [22, -414], [-22, -414]], true, 6), { fill: C.tomato, line: 3.4, seed: 620, grain: 0 }); shape(ctx, ellipse(-38, -450, 13, 9, 14), { fill: C.pink, line: 0, off: [0, 0], grain: 0, alpha: 0.9 }); shape(ctx, ellipse(38, -450, 13, 9, 14), { fill: C.pink, line: 0, off: [0, 0], grain: 0, alpha: 0.9 }); }
    else if (k === 'frown') ink(ctx, spline([[-18, -424], [0, -434], [18, -424]], false, 5), 4, { seed: 621 });
    else if (k === 'proud') { ink(ctx, [[-16, -428], [16, -432]], 4, { seed: 622, taper: false }); ink(ctx, [[-32, -506], [-10, -510]], 5, { seed: 623 }); ink(ctx, [[32, -506], [10, -510]], 5, { seed: 624 }); }
    else if (k === 'sleepy') { ink(ctx, spline([[-10, -428], [0, -424], [10, -428]], false, 4), 3.4, { seed: 625 }); }
    else if (k === 'pretty') { shape(ctx, ellipse(0, -428, 10, 7, 14), { fill: C.coral, line: 2.4, seed: 626, grain: 0 }); shape(ctx, ellipse(-38, -450, 10, 7, 14), { fill: C.pink, line: 0, off: [0, 0], grain: 0 }); shape(ctx, ellipse(38, -450, 10, 7, 14), { fill: C.pink, line: 0, off: [0, 0], grain: 0 }); }
    else if (k === 'kind' || k === 'tired') { ink(ctx, spline([[-14, -430], [0, -424], [14, -430]], false, 4), 3.4, { seed: 627 }); if (k === 'tired') { ink(ctx, [[-34, -458], [-12, -456]], 2.4, { seed: 628, alpha: 0.6 }); ink(ctx, [[34, -458], [12, -456]], 2.4, { seed: 629, alpha: 0.6 }); } }
    else if (k === 'round') ink(ctx, [[-12, -428], [12, -428]], 3.4, { seed: 630, taper: false });
  }
  // eye holes with the real eyes inside
  [-22, 22].forEach((x, i) => {
    shape(ctx, ellipse(x, ey, 15, 11, 16), { fill: '#1E1712', line: 0, off: [0, 0], grain: 0 });
    const X = x + look[0] * 0.5;
    if (p.eyesSmile) ink(ctx, [[X - 8, ey + 3], [X, ey - 4], [X + 8, ey + 3]], 3.6, { seed: 640 + i, taper: false, color: C.white });
    else if ((p.blink ?? 0) > 0.5) ink(ctx, [[X - 8, ey], [X + 8, ey]], 3, { seed: 640 + i, taper: false, color: C.greyD });
    else { shape(ctx, ellipse(X, ey + look[1] * 0.3, 5, 6.5, 12), { fill: C.white, line: 0, off: [0, 0], grain: 0 }); shape(ctx, ellipse(X, ey + 1 + look[1] * 0.3, 3, 4, 10), { fill: '#3A2A22', line: 0, off: [0, 0], grain: 0 }); }
    if (p.tears) shape(ctx, ellipse(x + 4, ey + 22 + (t * 40 % 30), 4, 6, 10), { fill: C.blueL, line: 1.6, seed: 645 + i, grain: 0 });
  });
}

function drawHead(ctx, p, L, t, sd, skin) {
  const face = p.face || 'neutral', blink = p.blink ?? 0, look = p.look2 || [0, 0];
  const hairCol = L.hairCol || C.hair, hs = L.hair || 'short';
  shape(ctx, rect(-14, -424, 28, 26), { fill: skin, line: 0, seed: 69 + sd, grain: 0 });
  // hair behind the head
  if (hs === 'bob') shape(ctx, spline([[-62, -500], [-50, -548], [0, -560], [50, -548], [62, -500], [64, -420], [36, -414], [-36, -414], [-64, -420]], true, 6), { fill: hairCol, line: 0, seed: 110 + sd, grain: 0.3 });
  if (hs === 'side') shape(ctx, spline([[-60, -500], [-48, -548], [0, -560], [50, -548], [64, -500], [66, -400], [40, -398], [-40, -398], [-64, -410]], true, 6), { fill: hairCol, line: 0, seed: 111 + sd, grain: 0.3 });
  if (hs === 'bun') shape(ctx, ellipse(0, -548, 30, 24, 24), { fill: hairCol, line: 3, seed: 112 + sd, grain: 0.3 });
  if (hs === 'lowbun') shape(ctx, ellipse(-46, -440, 26, 22, 24), { fill: hairCol, line: 3, seed: 113 + sd, grain: 0.3 });
  if (hs === 'pigtails') [-1, 1].forEach((g, i) => { shape(ctx, spline([[g * 50, -480], [g * 84, -470], [g * 92, -430], [g * 70, -420], [g * 52, -446]], true, 5), { fill: hairCol, line: 3, seed: 114 + i + sd, grain: 0.3 }); shape(ctx, ellipse(g * 54, -478, 8, 6, 10), { fill: L.clip || C.lemon, line: 2, seed: 116 + i, grain: 0 }); });
  // skull
  const hd = L.head || 'oval';
  const head = hd === 'round' ? ellipse(0, -468, 58, 60, 40)
    : hd === 'square' ? spline([[-54, -520], [54, -520], [58, -440], [40, -410], [-40, -410], [-58, -440]], true, 5)
    : hd === 'long' ? ellipse(0, -474, 48, 70, 40)
    : hd === 'heart' ? spline([[-54, -500], [-40, -536], [0, -534], [40, -536], [54, -500], [40, -440], [0, -404], [-40, -440]], true, 6)
    : hd === 'bean' ? spline([[-50, -500], [-10, -540], [44, -526], [56, -470], [44, -422], [0, -406], [-42, -420], [-56, -460]], true, 6)
    : ellipse(0, -470, 52, 62, 40);
  shape(ctx, head, { fill: skin, line: 4, seed: 73 + sd, grain: 0.15, breaks: 0.2 });
  if (L.mask) { drawMask(ctx, L, p, t, sd); drawHairTop(ctx, L, hs, hairCol, sd); return; }
  drawHairTop(ctx, L, hs, hairCol, sd);
  // eyes
  const ey = -478 + look[1];
  [-20, 20].forEach((x, i) => {
    const X = x + look[0];
    if (L.cloudy && face !== 'closed' && blink <= 0.5) { shape(ctx, ellipse(X, ey, 8, 9, 14), { fill: '#C9C6BE', line: 2.4, seed: 80 + i, grain: 0 }); shape(ctx, ellipse(X, ey + 1, 4, 4, 10), { fill: '#9C988F', line: 0, off: [0, 0], grain: 0 }); }
    else if (face === 'smile' || face === 'closed' || face === 'laugh' || blink > 0.5) {
      const up = face === 'smile' || face === 'laugh';
      ink(ctx, up ? [[X - 8, ey + 3], [X, ey - 5], [X + 8, ey + 3]] : [[X - 9, ey + 1], [X, ey + 4], [X + 9, ey + 1]], 4, { seed: 80 + i, taper: false });
    } else {
      const r = face === 'wow' ? 8 : 6.4;
      shape(ctx, ellipse(X, ey, r * 0.8, r * 1.3, 14), { fill: C.ink, line: 0, grain: 0, off: [0, 0] });
      shape(ctx, ellipse(X + 1.5, ey - 3.5, 2, 2.4, 8), { fill: C.white, line: 0, grain: 0, off: [0, 0] });
    }
    if (p.tears && (face === 'sad' || face === 'closed' || face === 'cry')) shape(ctx, ellipse(X + 6, ey + 16 + ((t * 30 + i * 13) % 26), 4, 6, 10), { fill: C.blueL, line: 1.6, seed: 85 + i, grain: 0 });
    const by = ey - 20, innerK = i === 0 ? 1 : 0;
    const d = (face === 'annoyed' || face === 'smirk' || face === 'angry') ? 6 : (face === 'sad' || face === 'worried' || face === 'tired' || face === 'cry') ? -7 : 0;
    ink(ctx, [[X - 10, by + (innerK === 0 ? d : 0)], [X + 10, by + (innerK === 1 ? d : 0)]], L.browW || 3.4, { seed: 90 + i, taper: true, color: L.browCol || C.ink });
  });
  if (L.glasses) { [-20, 20].forEach((x, i) => ink(ctx, ellipse(x + look[0] * 0.5, ey, L.glasses === 'thick' ? 19 : 16, L.glasses === 'thick' ? 17 : 14, 24), L.glasses === 'thick' ? 5 : 3.4, { closed: true, seed: 92 + i, taper: false })); ink(ctx, [[-4, ey], [4, ey]], 3, { seed: 94, taper: false }); }
  if (L.patch) { shape(ctx, ellipse(20, ey, 18, 16, 16), { fill: C.white, line: 3, seed: 95, grain: 0.1 }); ink(ctx, [[2, ey - 8], [-52, -500]], 2.4, { seed: 96, taper: false }); }
  // nose
  ink(ctx, spline([[3, -476], [-6, -452], [6, -449]], false, 4), 3.4, { seed: 64 + sd });
  if (L.moustache) shape(ctx, spline([[-22, -440], [0, -446], [22, -440], [14, -432], [0, -436], [-14, -432]], true, 5), { fill: L.moustache, line: 2, seed: 97, grain: 0.2 });
  if (L.wrinkles) { ink(ctx, [[-30, -438], [-24, -430]], 2.2, { seed: 98, color: L.skinD || C.skinD }); ink(ctx, [[30, -438], [24, -430]], 2.2, { seed: 99, color: L.skinD || C.skinD }); }
  if (L.tooth && (face === 'smile' || face === 'laugh' || face === 'talk')) { /* gap drawn in mouth below */ }
  const my = -430;
  if (face === 'smile') shape(ctx, spline([[-14, my - 4], [14, my - 4], [6, my + 9], [-8, my + 8]], true, 6), { fill: C.coralD, line: 3, seed: 95, grain: 0, breaks: 0 });
  else if (face === 'laugh') { shape(ctx, spline([[-18, my - 6], [18, my - 6], [10, my + 14], [-10, my + 14]], true, 6), { fill: C.coralD, line: 3, seed: 95, grain: 0, breaks: 0 }); if (!L.tooth) shape(ctx, rect(-12, my - 6, 24, 6), { fill: C.white, line: 0, off: [0, 0], grain: 0 }); }
  else if (face === 'smirk') ink(ctx, spline([[-12, my + 2], [2, my + 2], [14, my - 6]], false, 5), 3.4, { seed: 96 });
  else if (face === 'annoyed' || face === 'flat' || face === 'angry') ink(ctx, [[-13, my + 1], [13, my + 1]], 3.6, { seed: 97, taper: false });
  else if (face === 'sad' || face === 'tired' || face === 'cry') ink(ctx, spline([[-12, my + 4], [0, my - 2], [12, my + 4]], false, 5), 3.4, { seed: 100 });
  else if (face === 'wow' || face === 'talk' || face === 'shout') shape(ctx, ellipse(0, my + 2, face === 'wow' ? 7 : face === 'shout' ? 12 : 9, face === 'wow' ? 10 : face === 'shout' ? 12 : 6, 16), { fill: C.coralD, line: 3, seed: 101, grain: 0, breaks: 0 });
  else ink(ctx, spline([[-11, my - 1], [0, my + 4], [10, my - 2]], false, 5), 3.4, { seed: 102 });
  if (L.tooth && (face === 'smile' || face === 'laugh')) shape(ctx, rect(-5, my - 4, 10, 6), { fill: C.coralD, line: 0, off: [0, 0], grain: 0 });
  const ca = L.cheeks ?? 0.8;
  shape(ctx, ellipse(-34, -452, 10, 7, 14), { fill: '#F0B4A8', line: 0, grain: 0, seed: 103, alpha: ca });
  shape(ctx, ellipse(34, -452, 10, 7, 14), { fill: '#F0B4A8', line: 0, grain: 0, seed: 104, alpha: ca });
}
function drawHairTop(ctx, L, hs, hairCol, sd) {
  const H = (pts, seed, col = hairCol) => shape(ctx, spline(pts, true, 6), { fill: col, line: 0, seed: seed + sd, grain: 0.3 });
  if (hs === 'short' || hs === 'bun' || hs === 'lowbun' || hs === 'pigtails' || hs === 'plait') H([[-54, -484], [-44, -528], [0, -540], [46, -528], [56, -486], [20, -508], [-22, -506]], 120);
  else if (hs === 'bob') H([[-58, -470], [-50, -530], [0, -548], [50, -530], [58, -470], [44, -500], [10, -508], [-30, -498]], 121);
  else if (hs === 'side') H([[-60, -470], [-48, -530], [0, -548], [50, -530], [60, -480], [30, -490], [-10, -512], [-40, -470]], 122);
  else if (hs === 'buzz') H([[-52, -486], [-44, -522], [0, -534], [44, -522], [52, -486], [30, -510], [-30, -510]], 123, L.hairCol || '#4A3A32');
  else if (hs === 'spiky') H([[-56, -482], [-52, -530], [-36, -520], [-26, -556], [-8, -530], [6, -566], [20, -532], [36, -556], [44, -524], [58, -484], [20, -508], [-22, -506]], 124);
  else if (hs === 'messy') H([[-56, -484], [-50, -534], [-20, -548], [10, -556], [40, -540], [58, -496], [48, -490], [30, -512], [0, -500], [-20, -514], [-40, -496]], 125);
  else if (hs === 'grey') H([[-54, -490], [-44, -526], [0, -536], [46, -526], [56, -490], [20, -510], [-22, -508]], 126, L.hairCol || C.greyHair);
  else if (hs === 'fringe') { H([[-58, -470], [-56, -502], [-44, -510], [-40, -478]], 127, L.hairCol || C.white); H([[58, -470], [56, -502], [44, -510], [40, -478]], 128, L.hairCol || C.white); }
  else if (hs === 'curlers') { H([[-54, -484], [-44, -528], [0, -540], [46, -528], [56, -486], [20, -508], [-22, -506]], 129); for (let i = 0; i < 4; i++) shape(ctx, rrect(-44 + i * 24, -548, 18, 26, 6), { fill: C.pink, line: 2.4, seed: 130 + i, grain: 0.1 }); }
  if (L.hat === 'straw') shape(ctx, spline([[-96, -512], [96, -512], [56, -540], [40, -576], [-40, -576], [-56, -540]], true, 4), { fill: C.ochre, line: 3.6, seed: 135, grain: 0.3 });
  if (L.hood) shape(ctx, spline([[-70, -420], [-74, -500], [-50, -560], [0, -578], [50, -560], [74, -500], [70, -420], [56, -430], [58, -500], [0, -548], [-58, -500], [-56, -430]], true, 6), { fill: L.hood, line: 4, seed: 136 + sd, grain: 0.3 });
}

// ---------- shared props ----------
export function phone(ctx, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  shape(ctx, rrect(-34, -62, 68, 124, 12), { fill: C.ink, line: 3, seed: 500, grain: 0.1 });
  shape(ctx, rrect(-28, -52, 56, 100, 6), { fill: o.lit ? (o.screen || C.blueL) : '#3A4350', line: 0, off: [0, 0], grain: 0 });
  if (o.label) text(ctx, o.label, 0, 6, { font: '600 18px Mitr', fill: C.ink, align: 'center' });
  if (o.lines) for (let i = 0; i < o.lines; i++) shape(ctx, rrect(-20 + (i % 2) * 8, -40 + i * 16, 32, 9, 4), { fill: i % 2 ? C.white : C.tealL, line: 0, off: [0, 0], grain: 0 });
  ctx.restore();
}
export function balloon(ctx, x, y, w, h, kind, o = {}) {
  const col = o.col || (kind === 'jag' ? C.tomato : C.teal);
  let pts;
  if (kind === 'jag') { pts = []; const n = 22; for (let i = 0; i < n; i++) { const a = i * TAU / n, rr = i % 2 ? 0.82 : 1.06; pts.push([x + Math.cos(a) * w / 2 * rr, y + Math.sin(a) * h / 2 * rr]); } }
  else if (kind === 'cloud') { pts = []; const n = 40; for (let i = 0; i < n; i++) { const a = i * TAU / n, rr = 1 + 0.08 * Math.abs(Math.sin(a * 4)); pts.push([x + Math.cos(a) * w / 2 * rr, y + Math.sin(a) * h / 2 * rr]); } }
  else pts = ellipse(x, y, w / 2, h / 2, 48);
  if (o.tx != null && kind !== 'cloud') { const a = Math.atan2(o.ty - y, o.tx - x), bx = x + Math.cos(a) * w * 0.38, by = y + Math.sin(a) * h * 0.38;
    shape(ctx, [[bx + Math.cos(a + 1.6) * 26, by + Math.sin(a + 1.6) * 26], [o.tx, o.ty], [bx + Math.cos(a - 1.6) * 26, by + Math.sin(a - 1.6) * 26]], { fill: col, line: 4, seed: 400, grain: 0.2 }); }
  if (kind === 'cloud' && o.tx != null) for (let i = 1; i <= 2; i++) shape(ctx, ellipse(lerp(x, o.tx, 0.5 + i * 0.2), lerp(y + h / 2, o.ty, 0.3 + i * 0.3), 16 - i * 4, 12 - i * 3, 14), { fill: col, line: 3, seed: 402 + i, grain: 0.2 });
  shape(ctx, pts, { fill: col, line: 4.4, seed: 401, grain: 0.25 });
  if (o.lines) o.lines.forEach(l => text(ctx, l.s, x + (l.dx || 0), y + l.dy, { font: l.font, fill: l.fill || (kind === 'jag' ? C.white : kind === 'cloud' ? C.ink : C.cream), align: 'center' }));
}
export function clock(ctx, x, y, r, hh, mm, o = {}) {
  shape(ctx, ellipse(x, y, r + 10, r + 10, 48), { fill: o.rim || C.mustard, line: 4, seed: 370, grain: 0.2 });
  shape(ctx, ellipse(x, y, r, r, 48), { fill: o.face || C.cream, line: 3, seed: 371, grain: 0.1 });
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; ink(ctx, [[x + Math.cos(a) * r * 0.78, y + Math.sin(a) * r * 0.78], [x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9]], i % 3 ? 2.2 : 4, { seed: 372 + i, taper: false }); }
  const am = (mm / 60) * TAU - Math.PI / 2, ah = ((hh % 12) / 12 + mm / 720) * TAU - Math.PI / 2;
  ink(ctx, [[x, y], [x + Math.cos(ah) * r * 0.5, y + Math.sin(ah) * r * 0.5]], 7, { seed: 385, taper: false });
  ink(ctx, [[x, y], [x + Math.cos(am) * r * 0.76, y + Math.sin(am) * r * 0.76]], 4.5, { seed: 386, taper: false });
  if (o.sec != null) { const as = (o.sec / 60) * TAU - Math.PI / 2; ink(ctx, [[x, y], [x + Math.cos(as) * r * 0.82, y + Math.sin(as) * r * 0.82]], 2, { seed: 387, taper: false, color: C.tomato }); }
  shape(ctx, ellipse(x, y, 7, 7, 10), { fill: C.tomato, line: 0, grain: 0, off: [0, 0] });
}
export { star, sparkle };
