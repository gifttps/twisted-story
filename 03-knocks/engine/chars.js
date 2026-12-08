// Soft rounded cartoon people from primitives (technique from the cartoon-3d demo rig: shoulder abduction, then flexion).
import * as THREE from 'three';
import * as T from './tex.js';

export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .62, ...o });
export const skin = (c = '#f6c9a7') => new THREE.MeshPhysicalMaterial({ color: c, roughness: .55, sheen: .6, sheenColor: new THREE.Color('#ffb59a'), sheenRoughness: .5 });
const velvet = (c, sh) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .8, sheen: 1, sheenColor: new THREE.Color(sh || c), sheenRoughness: .4 });
function mesh(geo, mat, cast = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = true; return m; }
const sph = (r, mat, sx = 1, sy = 1, sz = 1, seg = 36) => { const m = mesh(new THREE.SphereGeometry(r, seg, Math.round(seg * .7)), mat); m.scale.set(sx, sy, sz); return m; };
const cap = (r, len, mat) => mesh(new THREE.CapsuleGeometry(r, len, 8, 20), mat);

export function makeEye(r, iris = '#6b3e22') {
  const g = new THREE.Group();
  g.add(sph(r, new THREE.MeshPhysicalMaterial({ color: '#fff', roughness: .15, clearcoat: 1 }), 1, 1.18, .55));
  const ir = sph(r * .72, new THREE.MeshPhysicalMaterial({ color: iris, roughness: .2, clearcoat: 1 }), 1, 1.1, .4); ir.position.z = r * .3; g.add(ir);
  const pu = sph(r * .4, std('#120c0c', { roughness: .2 }), 1, 1.1, .35); pu.position.z = r * .42; g.add(pu);
  const hl = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const h1 = sph(r * .2, hl, 1, 1, .4, 12); h1.position.set(r * .25, r * .32, r * .52); g.add(h1);
  const h2 = sph(r * .1, hl, 1, 1, .4, 10); h2.position.set(-r * .22, -r * .25, r * .5); g.add(h2);
  g.userData = { iris: ir, pupil: pu, h: [h1, h2] };
  return g;
}

function makeArm(side, upLen, loLen, r, sleeveMat, handMat) {
  const sh = new THREE.Group(); const fl = new THREE.Group(); sh.add(fl);
  const up = cap(r, upLen, sleeveMat); up.position.y = -upLen / 2 - r * .3; fl.add(up);
  const el = new THREE.Group(); el.position.y = -upLen - r * .4; fl.add(el);
  const lo = cap(r * .9, loLen, sleeveMat); lo.position.y = -loLen / 2; el.add(lo);
  const hand = sph(r * 1.15, handMat, 1, 1.05, .9); hand.position.y = -loLen - r * 1.1; el.add(hand);
  const wrist = new THREE.Group(); wrist.position.y = -loLen * .82; el.add(wrist);   // watches and counters sit here
  sh.userData = { fl, el, hand, wrist, side, lo, up };
  return sh;
}

function makeLeg(len, r, legMat, sockMat, shoeMat) {
  const hip = new THREE.Group();
  const th = cap(r, len * .5, legMat); th.position.y = -len * .3; hip.add(th);
  const kn = new THREE.Group(); kn.position.y = -len * .55; hip.add(kn);
  const sh = cap(r * .92, len * .5, sockMat); sh.position.y = -len * .27; kn.add(sh);
  const shoe = sph(r * 1.35, shoeMat, 1, .7, 1.6); shoe.position.set(0, -len * .55, r * .5); kn.add(shoe);
  hip.userData = { kn };
  return hip;
}

/* o: { skin, hair, hairStyle: messy|short|bun|braids|bob|buzz|side, top (color or texture), bottom, shoes, iris,
        build: child|teen|adult|old, belly, sarong (texture for a long wrap skirt), cardigan, shirtLong } */
export function makePerson(o = {}) {
  const root = new THREE.Group();
  const SK = skin(o.skin || '#f6c9a7');
  const topM = o.top?.isTexture ? std('#fff', { map: o.top, roughness: .85 }) : velvet(o.top || '#e8b04a', o.topSheen);
  const botM = o.bottom?.isTexture ? std('#fff', { map: o.bottom, roughness: .85 }) : std(o.bottom || '#3d4a6b', { roughness: .8 });
  const sockM = o.bare ? SK : std(o.sock || '#f2efe8', { roughness: .9 });
  const shoeM = std(o.shoes || '#5a3a2a', { roughness: .45 });
  const hairM = new THREE.MeshPhysicalMaterial({ color: o.hair || '#2a1d18', roughness: .55, sheen: 1, sheenColor: new THREE.Color(o.hairSheen || '#7a5a48'), clearcoat: .1 });
  const B = { child: { s: 1, head: 1.05, w: 1 }, teen: { s: 1.22, head: .9, w: 1 }, adult: { s: 1.42, head: .78, w: 1.18 }, old: { s: 1.12, head: .92, w: 1.05 } }[o.build || 'child'];

  const body = new THREE.Group(); body.scale.setScalar(B.s); root.add(body);
  const hips = new THREE.Group(); hips.position.y = .6; body.add(hips);
  const pants = mesh(new THREE.CylinderGeometry(.15 * B.w, .19 * B.w, .2, 32), botM); pants.position.y = -.05; hips.add(pants);
  let skirt = null;
  if (o.sarong) { skirt = mesh(new THREE.CylinderGeometry(.15 * B.w, .2 * B.w, .56, 40, 1, true), std('#fff', { map: o.sarong, roughness: .85, side: THREE.DoubleSide })); skirt.position.y = -.26; hips.add(skirt); }
  const legMat = o.sarong ? sockM : botM;
  const legL = makeLeg(.56, .052 * B.w, legMat, o.sarong ? SK : (o.shorts ? SK : legMat), shoeM), legR = makeLeg(.56, .052 * B.w, legMat, o.sarong ? SK : (o.shorts ? SK : legMat), shoeM);
  legL.position.set(.085 * B.w, -.04, 0); legR.position.set(-.085 * B.w, -.04, 0); hips.add(legL, legR);

  const spine = new THREE.Group(); spine.position.y = .04; hips.add(spine);
  const torso = cap(.155 * B.w, .16, topM); torso.position.y = .17; torso.scale.set(1, 1, .82 + (o.belly || 0)); spine.add(torso);
  if (o.cardigan) { const cg = mesh(new THREE.CylinderGeometry(.168 * B.w, .19 * B.w, .3, 32, 1, true, Math.PI * .58, Math.PI * 1.84), velvet(o.cardigan)); cg.material.side = THREE.DoubleSide; cg.position.y = .16; cg.scale.z = .9; spine.add(cg); }
  const neck = cap(.05, .05, SK); neck.position.y = .39; spine.add(neck);
  const sleeve = o.cardigan ? velvet(o.cardigan) : topM;
  const armL = makeArm(1, .21, .19, .045 * B.w, o.shirtShort ? SK : sleeve, SK), armR = makeArm(-1, .21, .19, .045 * B.w, o.shirtShort ? SK : sleeve, SK);
  armL.position.set(.17 * B.w, .3, 0); armR.position.set(-.17 * B.w, .3, 0); spine.add(armL, armR);

  const head = new THREE.Group(); head.position.y = .44; spine.add(head);
  const hs = new THREE.Group(); hs.scale.setScalar(B.head); head.add(hs);
  const face = sph(.2, SK, 1, .97, .94, 48); face.position.y = .17; hs.add(face);
  const hc = new THREE.Group(); hc.position.y = .17; hs.add(hc);
  const st = o.hairStyle || 'short';
  if (st !== 'bald') {
    const capH = st === 'buzz' ? .203 : .214;
    const back = sph(capH, hairM, 1.02, 1, 1, 40); back.position.set(0, .015, -.045); hc.add(back);
    const bangs = mesh(new THREE.SphereGeometry(capH - .002, 40, 20, 0, Math.PI * 2, 0, st === 'buzz' ? .8 : 1.0), hairM); bangs.rotation.x = -.25; hc.add(bangs);
  }
  if (st === 'messy') for (const [x, y, z, r] of [[.08, .2, .06, .06], [-.06, .21, .08, .055], [.0, .22, -.02, .065], [.13, .14, .1, .045], [-.12, .15, .1, .05]]) { const s = sph(r, hairM, 1, .8, 1); s.position.set(x, y, z); hc.add(s); }
  if (st === 'side') { const s = sph(.1, hairM, 1.6, .55, 1); s.position.set(.06, .17, .1); s.rotation.z = -.3; hc.add(s); }
  if (st === 'bob') { const l = sph(.2, hairM, 1.12, .9, .9); l.position.set(0, -.07, -.05); hc.add(l); }
  if (st === 'bun') { const b = sph(.09, hairM); b.position.set(0, .17, -.14); hc.add(b); }
  if (st === 'short' || st === 'side' || st === 'messy') { const l = sph(.17, hairM, 1.12, .7, .8); l.position.set(0, -.05, -.1); hc.add(l); }
  const braids = [];
  if (st === 'braids') {
    const l = sph(.18, hairM, 1.1, .8, .8); l.position.set(0, -.06, -.09); hc.add(l);
    for (const s of [1, -1]) {
      const g = new THREE.Group(); g.position.set(s * .17, -.06, -.04); hc.add(g);
      for (let i = 0; i < 4; i++) { const k = sph(.045 - i * .004, hairM, 1, 1.15, 1); k.position.y = -i * .07; g.add(k); }
      const tie = sph(.025, std(o.tie || '#ff7a9a', { roughness: .4 })); tie.position.y = -.27; g.add(tie);
      braids.push(g);
    }
  }
  const eyes = [];
  for (const s of [1, -1]) { const e = makeEye(.05, o.iris || '#5a3420'); const d = new THREE.Vector3(s * .36, .0, .93).normalize().multiplyScalar(.175); e.position.copy(d); e.lookAt(d.clone().multiplyScalar(3)); hc.add(e); eyes.push(e); }
  const browM = std(o.brow || o.hair || '#2a1d18');
  const brows = [1, -1].map(s => { const b = cap(.011, .05, browM); b.rotation.z = Math.PI / 2; b.position.set(s * .075, .085, .18); hc.add(b); return b; });
  const nose = sph(.024, skin(o.nose || '#f0b592'), 1, .85, .9); nose.position.set(0, -.035, .195); hc.add(nose);
  const cheekM = new THREE.MeshBasicMaterial({ color: '#ff8f8f', transparent: true, opacity: o.cheek ?? .35, depthWrite: false });
  for (const s of [1, -1]) { const c = mesh(new THREE.CircleGeometry(.03, 20), cheekM, false); const d = new THREE.Vector3(s * .62, -.32, .72).normalize().multiplyScalar(.193); c.position.copy(d); c.lookAt(d.clone().multiplyScalar(3)); hc.add(c); }
  if (o.wrinkles) for (const s of [1, -1]) { const w = mesh(new THREE.TorusGeometry(.02, .003, 6, 12, Math.PI * .8), std('#c08a70'), false); w.position.set(s * .115, .005, .16); w.rotation.set(0, s * .5, s > 0 ? 2.4 : .6); hc.add(w); }
  if (o.mustache) { const m = sph(.05, hairM, 1.8, .55, .7); m.position.set(0, -.06, .19); hc.add(m); }
  const mouthM = std('#7a2030', { roughness: .4 });
  const smile = mesh(new THREE.TorusGeometry(.034, .0065, 10, 24, Math.PI), mouthM, false); smile.rotation.z = Math.PI; smile.position.set(0, -.075, .182); hc.add(smile);
  const frown = mesh(new THREE.TorusGeometry(.03, .006, 10, 24, Math.PI), mouthM, false); frown.position.set(0, -.1, .18); hc.add(frown);
  const open = sph(.035, mouthM, 1, 1, .4); open.position.set(0, -.088, .178); hc.add(open);
  const tongue = sph(.02, std('#e86b7a'), 1.2, .6, .4); tongue.position.set(0, -.103, .185); hc.add(tongue);
  // tears (hidden unless posed)
  const tearM = new THREE.MeshPhysicalMaterial({ color: '#bfe6ff', roughness: .05, transmission: .3, clearcoat: 1, emissive: '#2a5a7a', emissiveIntensity: .3 });
  const tears = [1, -1].map(s => { const t = sph(.012, tearM, 1, 1.4, .6, 12); t.position.set(s * .07, -.045, .19); hc.add(t); t.visible = false; return t; });

  root.userData = { SK, body, hips, spine, head, hc, hs, legL, legR, armL, armR, eyes, brows, smile, frown, open, tongue, torso, braids, tears, hairM, topM, B };
  return root;
}

export const REST = { y: 0, hipX: 0, spineX: 0, spineY: 0, spineZ: 0, headX: 0, headY: 0, headZ: 0,
  lAbd: .12, lFlex: 0, lEl: .15, rAbd: .12, rFlex: 0, rEl: .15, lLeg: 0, lKnee: 0, rLeg: 0, rKnee: 0,
  eye: 1, eyeL: 1, eyeR: 1, look: [0, 0], brow: 0, smile: 1, open: 0, squash: 1, sad: 0, tear: 0 };

export function poseRig(ch, p) {
  p = { ...REST, ...p }; const u = ch.userData;
  u.hips.rotation.x = p.hipX; u.spine.rotation.set(p.spineX, p.spineY, p.spineZ);
  u.spine.scale.y = p.squash; u.spine.scale.x = u.spine.scale.z = 1 / Math.sqrt(p.squash);
  u.head.rotation.set(p.headX, p.headY, p.headZ);
  u.legL.rotation.x = p.lLeg; u.legL.userData.kn.rotation.x = p.lKnee; u.legR.rotation.x = p.rLeg; u.legR.userData.kn.rotation.x = p.rKnee;
  for (const [a, abd, fl, el] of [[u.armL, p.lAbd, p.lFlex, p.lEl], [u.armR, p.rAbd, p.rFlex, p.rEl]]) { a.rotation.z = a.userData.side * abd; a.userData.fl.rotation.x = -fl; a.userData.el.rotation.x = -el; }
  u.eyes.forEach((e, i) => {
    e.scale.y = Math.max(.06, p.eye * (i ? p.eyeR : p.eyeL));
    e.userData.iris.position.x = p.look[0] * .012; e.userData.iris.position.y = p.look[1] * .012;
    e.userData.pupil.position.x = p.look[0] * .014; e.userData.pupil.position.y = p.look[1] * .014;
  });
  // brow: + raised/surprised, sad: inner ends up (worried), negative brow = angry/stern
  u.brows.forEach((b, i) => { b.position.y = .085 + p.brow * .015 + p.sad * .006; b.rotation.z = Math.PI / 2 + (i ? 1 : -1) * (p.brow * .25 - p.sad * .45); });
  const sm = p.smile;
  u.smile.visible = p.open < .35 && sm > .15; u.smile.scale.set(1, Math.max(.2, sm), 1);
  u.frown.visible = p.open < .35 && sm <= .15; u.frown.scale.set(1, .4 + (.15 - Math.min(sm, .15)) * 3, 1);
  u.open.scale.set(1 - p.open * .2, .15 + p.open * 1.1, .4); u.open.visible = p.open > .05; u.tongue.visible = p.open > .3;
  u.tears.forEach((t, i) => { t.visible = p.tear > 0; t.position.y = -.045 - p.tear * .06 - (i ? .01 : 0); });
}

export function walk(t, amt = 1, speed = 8) {
  const s = Math.sin(t * speed) * amt, c = Math.cos(t * speed) * amt;
  return { lLeg: s * .5, rLeg: -s * .5, lKnee: Math.max(0, c) * .75, rKnee: Math.max(0, -c) * .75, lFlex: -s * .4, rFlex: s * .4, lEl: .35, rEl: .35, y: Math.abs(c) * .025, spineX: .05 * amt };
}
export const SIT = { lLeg: -1.5, rLeg: -1.5, lKnee: 1.45, rKnee: 1.45 };
export const blink = (t, seed = 0) => { const p = (t + seed) % 3.1; return p < .12 ? Math.abs(p - .06) / .06 : 1; };
// breathing: subtle chest rise for alive holds
export const breath = (t, k = 1) => ({ squash: 1 + Math.sin(t * 2.1) * .008 * k });

// ---------- the Dream Eater: a tall velvet shadow with two soft violet eyes ----------
export function makeShadow() {
  const root = new THREE.Group();
  const m = new THREE.MeshPhysicalMaterial({ color: '#07060c', roughness: .9, sheen: 1, sheenColor: new THREE.Color('#3a2a6a'), sheenRoughness: .35 });
  const body = cap(.36, 1.6, m); body.position.y = 1.3; body.scale.set(1, 1, .75); root.add(body);
  const hem = mesh(new THREE.ConeGeometry(.55, .9, 32, 1, true), m); hem.position.y = .45; hem.material.side = THREE.DoubleSide; root.add(hem);
  const head = new THREE.Group(); head.position.y = 2.45; root.add(head);
  head.add(sph(.34, m, 1, 1.1, .9));
  const eyeM = new THREE.MeshBasicMaterial({ color: new THREE.Color('#A78BFA').multiplyScalar(2.4), toneMapped: false });
  const eyes = [1, -1].map(s => { const e = sph(.055, eyeM, 1.3, .8, .4, 16); e.position.set(s * .12, .02, .3); head.add(e); return e; });
  const arms = [1, -1].map(s => { const sh = new THREE.Group(); sh.position.set(s * .36, 1.95, 0); root.add(sh); const a = cap(.07, 1.1, m); a.position.y = -.6; sh.add(a); const h = sph(.1, m, 1, 1.4, .7); h.position.y = -1.2; sh.add(h); sh.userData = { s, hand: h }; return sh; });
  root.userData = { head, eyes, arms, body, m };
  return root;
}
export function poseShadow(sd, t, p = {}) {
  const u = sd.userData;
  u.head.rotation.x = (p.bow || 0) * .5; u.head.rotation.z = Math.sin(t * .7) * .04;
  u.body.rotation.z = Math.sin(t * .6) * .03;
  u.arms.forEach((a, i) => { a.rotation.z = a.userData.s * (.15 + (p.reach || 0) * .2); a.rotation.x = -(p.reach || 0) * (i ? .9 : 1.25) + Math.sin(t * .9 + i) * .04; });
  const w = p.eyeW ?? 1; u.eyes.forEach(e => e.scale.set(1.3 * w, .8 * (p.eyeOpen ?? 1), .4));
}
