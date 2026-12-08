// เคาะสามครั้งตอนตีสาม — Three Knocks at 3 AM. 3D Cartoon, 1080x1920, 30 fps. render(t) is a pure function of t.
import * as THREE from 'three';
import { clamp, lerp, seg, ss, eio, eo, ei, back, hash } from '/core/lib.js';
import { scene, camera, post, PL, faceL, V, K, lerpAny, camAt, toScreen, setVis, lightRig, grade, dof, handPos, worldOf, txt, title, og, W, H, run } from './engine/engine.js';
import * as C from './engine/chars.js';
import * as P from './engine/props.js';
import * as T from './engine/tex.js';

const CAPS = await (await fetch('caps.json')).json();
const LN = (await (await fetch('lines.json')).json()).map(l => l.t0);
const DUR = 118.98;

// ---------------- world ----------------
const sky = P.makeSky(); scene.add(sky); sky.userData.set('#0c1434', '#1c2a55', '#3D5A80');
const spark = T.sparkSprite(), soft = T.softSprite(), smoke = T.smokeSprite();
const wood = (c, s = 3) => P.std('#fff', { map: T.woodTex(c, [2, 2], s), roughness: .85, side: THREE.DoubleSide });
// bedroom x[-1.6,1.6] z[-1.6,1.6]; hallway behind it z[-3.4,-1.6] x[-2.6,2.0]; outside the front door x < -2.6
const house = new THREE.Group(); scene.add(house);
function plane(w, h, mat, x, y, z, ry = 0, rx = 0) { const m = P.mesh(new THREE.PlaneGeometry(w, h), mat, false, true); m.position.set(x, y, z); m.rotation.set(rx, ry, 0); house.add(m); return m; }
const wallM = wood('#8a5a3a', 5), floorM = wood('#6b4228', 7), hallM = wood('#7a4e33', 9);
plane(3.2, 3.2, floorM, 0, 0, 0, 0, -Math.PI / 2); plane(3.2, 3.2, P.std('#5a3a26', { side: THREE.DoubleSide }), 0, 2.6, 0, 0, Math.PI / 2);
plane(3.2, 2.6, wallM, -1.6, 1.3, 0, Math.PI / 2); plane(3.2, 2.6, wallM, 1.6, 1.3, 0, -Math.PI / 2); plane(3.2, 2.6, wallM, 0, 1.3, 1.6, Math.PI);
// back wall with a door opening at x = .5 (width .9, height 2.05)
plane(1.65, 2.6, wallM, -.775, 1.3, -1.6); plane(.65, 2.6, wallM, 1.275, 1.3, -1.6); plane(.9, .55, wallM, .5, 2.325, -1.6);
const natDoor = P.makeDoor({ keyhole: true, color: '#7a4e33' }); natDoor.position.set(.5, 0, -1.6); house.add(natDoor);
const win = plane(.8, .9, new THREE.MeshBasicMaterial({ color: '#2a3f6a' }), 1.59, 1.5, .4, -Math.PI / 2);
const bed = P.makeBed('#6f8fd0'); bed.position.set(-.95, 0, .3); house.add(bed);
const clock = P.makeClock(.2); clock.position.set(-.8, 1.95, -1.58); house.add(clock);
const lampB = P.makeLamp('#ffcf9a'); lampB.position.set(1.2, 0, -1.2); lampB.scale.setScalar(.7); house.add(lampB);
// hallway
plane(4.6, 1.8, hallM, -.3, 0, -2.5, 0, -Math.PI / 2); plane(4.6, 1.8, P.std('#4a3020', { side: THREE.DoubleSide }), -.3, 2.6, -2.5, 0, Math.PI / 2);
plane(4.6, 2.6, wallM, -.3, 1.3, -3.4); plane(1.8, 2.6, wallM, 2.0, 1.3, -2.5, -Math.PI / 2);
plane(1.8, .55, wallM, -2.6, 2.325, -2.5, Math.PI / 2); plane(.45, 2.05, wallM, -2.6, 1.025, -1.825, Math.PI / 2); plane(.45, 2.05, wallM, -2.6, 1.025, -3.175, Math.PI / 2);
const granDoor = P.makeDoor({ color: '#6b4228' }); granDoor.position.set(-.6, 0, -3.4); house.add(granDoor);
const frontDoor = P.makeDoor({ w: .9, color: '#5a3826' }); frontDoor.rotation.y = Math.PI / 2; frontDoor.position.set(-2.6, 0, -2.5); house.add(frontDoor);
const hallLamp = P.mesh(new THREE.SphereGeometry(.08, 16, 12), P.glowM('#ffcf8a', 1.5)); hallLamp.position.set(-.6, 2.45, -2.5); house.add(hallLamp);
const outside = new THREE.Group(); scene.add(outside);
{ const g = P.ground('#26344f', 40); g.position.set(-22, -.01, 0); outside.add(g); for (let i = 0; i < 6; i++) { const tr = P.makeTree(i % 2 ? 'palm' : 'round', i + 4); tr.position.set(-4.5 - i * 1.3, 0, -1 - (i % 3) * 1.6); outside.add(tr); } }
// stilt house exterior (arrival) at x = 60, village (prologue) at x = 120
const exterior = new THREE.Group(); exterior.position.set(60, 0, 0); scene.add(exterior);
exterior.add(P.ground('#3a4a3a', 60)); const gHouse = P.makeStiltHouse({ seed: 5, lit: true, w: 3, d: 2.4 }); exterior.add(gHouse);
for (let i = 0; i < 7; i++) { const tr = P.makeTree(i % 2 ? 'palm' : 'round', 20 + i); tr.position.set(-6 + i * 2.2, 0, -3.5 - (i % 2) * 1.5); exterior.add(tr); }
const village = P.makeVillage('stilt', 12, 13, 15); village.position.set(120, 0, 0); scene.add(village); village.add(P.ground('#24344a', 120));
const vHouse = P.makeStiltHouse({ seed: 41, lit: true }); vHouse.position.set(120, 0, 6); scene.add(vHouse);

// ---------------- cast ----------------
const nat = C.makePerson({ build: 'child', skin: '#e8b48e', hair: '#16100c', hairStyle: 'buzz', top: '#f4f1ea', shirtShort: true, bottom: '#4a5a7a', shorts: true, iris: '#3a2418' });
const gran = C.makePerson({ build: 'old', skin: '#e0ab88', hair: '#8a8580', hairSheen: '#cfcfcf', hairStyle: 'bun', top: '#e9dcc4', sarong: T.sarongTex('#2E6B4F', '#E7B84A'), shoes: '#5a3a2a', brow: '#9a948e', wrinkles: true, iris: '#3a2418' });
const villager = C.makePerson({ build: 'adult', skin: '#d9a07c', hair: '#1a1410', hairStyle: 'short', top: '#7a9ac0', bottom: '#3a3a4a' });
const pack = P.box(.24, .3, .12, P.std('#d0503a', { roughness: .6 }), .05); pack.position.set(0, .2, -.16); nat.userData.spine.add(pack);
const shadow = C.makeShadow(); scene.add(shadow);
[nat, gran].forEach(p => scene.add(p)); scene.add(villager);
const redSmoke = P.makePoints(140, smoke, .35, '#d0303a', false, .55); scene.add(redSmoke);
const flames = P.makePoints(40, spark, .09, '#FFD166'); scene.add(flames);
const dust = P.makePoints(60, soft, .03, '#d8c8b0', false, .7); scene.add(dust);
const sparkles = P.makePoints(80, spark, .05, '#FFD166'); scene.add(sparkles);
const granHair = gran.userData.hairM;

// ---------------- helpers ----------------
const ALL = [nat, gran, villager, shadow];
function only(list) { ALL.forEach(p => p.visible = list.includes(p)); }
function where(h, ex, vi) { setVis([[house, h], [outside, h], [exterior, ex], [village, vi], [vHouse, vi]]); }
function nightLight(o = {}) {
  lightRig({ keyP: [3, 3.5, 2.5], at: [0, .8, -.5], key: o.key ?? .7, keyC: '#8fa8ff', hemi: o.hemi ?? .3, sky: '#3D5A80', ground: '#2a1d18', rimP: [-2, 2.5, -2], rim: o.rim ?? .6, rimC: '#7f9fff', exp: o.exp ?? 1.28, shadow: 5, env: .12 });
}
function setClock(h) { clock.userData.set(h); }
function hairWhite(k) { granHair.color.set('#8a8580').lerp(new THREE.Color('#f4f4f2'), k); }
const lieOnBed = (p, o = {}) => { p.position.set(-.95, bed.userData.topY + .1, .85); p.rotation.set(-Math.PI / 2, 0, 0); C.poseRig(p, { lAbd: .2, rAbd: .2, ...o }); };
function knockShake(t, times, amp = .012) { let s = 0; for (const k of times) { const d = t - k; if (d > 0 && d < .25) s += Math.sin(d * 90) * Math.exp(-d * 18) * amp; } return s; }
const KN1 = [LN[8] + .05, LN[8] + .75, LN[8] + 1.45];   // the three knocks of the first night (with the words)

// ---------------- shots ----------------
// S1 0–LN4: 3:00 → three knocks → the village under the moon, the Dream Eater takes a nightmare and a year
function s1(t) {
  if (t < 4.2) {
    where(true, false, false); only([]); nightLight({ key: .4, hemi: .2 });
    setClock(2 + 59.6 / 60 + seg(t, 0, 1.2) * .4 / 60);
    const kn = [1.6, 2.3, 3.0], sh = knockShake(t, kn, .02);
    natDoor.userData.hinge.position.x = -.45 + sh;
    dust.visible = t > 1.6; dust.userData.set(i => { const k = Math.min(2, Math.floor(hash(i) * 3)), d = Math.max(0, t - kn[k]); return [.5 + (hash(i + 1) - .5) * .8, 2.0 - d * .5 * (1 + hash(i + 2)), -1.55 + hash(i + 3) * .05 + d * .05]; });
    PL[1].position.set(-.3, 1.8, -.6); PL[1].color.set('#9fb4ff'); PL[1].intensity = 1.2; PL[1].distance = 3;
    if (t < 1.5) camAt([-.75, 1.9, -.75], [-.8, 1.95, -1.58], 38);
    else camAt(K(t, [[1.5, [.5, 1.25, -.4]], [4.2, [.45, 1.3, .1], ss]]), [.5, 1.1, -1.6], 40);
    dof(10, 16); grade({ warm: .25, vig: .6, bloom: .4 }); return;
  }
  where(false, false, true); only([villager, shadow]);
  lightRig({ keyP: [100, 40, 60], at: [120, 0, 0], key: .5, keyC: '#b9c6ff', hemi: .4, sky: '#6a7ad0', ground: '#1a2040', rimP: [140, 10, -20], rim: 1.0, exp: 1.2, shadow: 14, env: .05 });
  const porch = V(120, 1.25, 7.0);
  shadow.position.set(121.2, 0, 8.5); shadow.rotation.y = Math.PI + .5; shadow.scale.setScalar(.85);
  const open = seg(t, LN[2] - 1.5, LN[2] - .5);
  villager.position.copy(porch); villager.rotation.y = .5;
  const pay = seg(t, LN[3], LN[3] + 2.5);
  C.poseRig(villager, { eye: .6 * C.blink(t, .2), smile: .3, sad: .5 + pay * .3, rFlex: 1.0 * open, rEl: .3, headX: .1 + pay * .2, spineX: pay * .15 });
  C.poseShadow(shadow, t, { bow: seg(t, LN[2], LN[2] + 1.5) * .6, reach: seg(t, LN[2] - 1, LN[2] + .5) });
  const eat = seg(t, LN[2] + .3, LN[3] - .5);
  const hS = shadow.userData.arms[0].userData.hand.getWorldPosition(V());
  redSmoke.visible = eat > 0 && eat < 1; redSmoke.userData.set(i => { const u = (hash(i) + eat * 1.2) % 1; const from = porch.clone().add(V(0, .9, 0)); return from.lerp(hS, u).add(V(Math.sin(i + t * 3) * .12 * (1 - u), Math.cos(i * 2 + t * 2) * .1 * (1 - u), 0)).toArray(); });
  flames.visible = pay > 0 && pay < 1; flames.userData.set(i => { const c = worldOf(villager.userData.spine, [0, .25, .15]); const u = clamp(pay * 1.3 - hash(i) * .3); return c.lerp(hS, eio(u)).add(V((hash(i + 1) - .5) * .08, (hash(i + 2) - .5) * .08, 0)).toArray(); });
  PL[0].position.copy(porch).add(V(.2, 1.3, .6)); PL[0].color.set('#ffb85a'); PL[0].intensity = 2.5; PL[0].distance = 4;
  const a = lerp(-.4, .6, seg(t, 4.2, LN[2]));
  const cp = K(t, [[4.2, [120 + Math.sin(a) * 18, 12, 6 + Math.cos(a) * 18]], [LN[1] + 1, [121.8, 4.2, 17.5], eio], [LN[2] - .5, [122.4, 2.5, 13.0], eio], [LN[4], [122.0, 2.3, 12.2], ss]]);
  const tg = K(t, [[4.2, [120, 0, 6]], [LN[1] + 1, [120.6, 1.6, 7.6], eio], [LN[2] - .5, [120.7, 1.8, 7.8], eio]]);
  camAt(cp, tg, K(t, [[4.2, 50], [LN[2], 40]])); dof(K(t, [[LN[1], 4], [LN[2], 12]]), 16);
  grade({ warm: .2, bloom: .55, thr: .8, vig: .5, fade: 1 - (1 - seg(t, 4.2, 4.7)) * .5 });
}
// S2 LN4–LN7: dusk; Nat arrives with his backpack; Grandma's one rule
function s2(t) {
  where(false, true, false); only([nat, gran]);
  sky.userData.set('#3a3f7a', '#c07a6a', '#ffb878');
  lightRig({ keyP: [70, 6, 12], at: [60, 1, 0], key: 2.2, keyC: '#ffb070', hemi: .7, sky: '#c8a0c0', ground: '#3a2a20', rimP: [50, 4, -8], rim: 1.2, rimC: '#9fb0ff', exp: 1.1, shadow: 8, env: .2 });
  const walkU = seg(t, LN[4], LN[5] - .5);
  nat.position.set(60 + lerp(3.6, 1.95, ss(walkU)), 0, lerp(4.5, 1.9, ss(walkU))); nat.lookAt(60 + 1.5, 0, 0);
  C.poseRig(nat, { ...C.walk(t, walkU > 0 && walkU < 1 ? 1 : 0, 7), sad: .7, smile: .2, look: [0, .5], headX: -.15 * seg(t, LN[5] - .6, LN[5]) });
  gran.position.set(60 + 1.55, 1.3, 1.0); gran.rotation.y = .35;
  const wag = seg(t, LN[6], LN[7]) > 0 ? Math.sin(t * 9) * .25 : 0;
  const rule = K(t, [[LN[5] + .2, 0], [LN[5] + .8, 1, back]]);
  C.poseRig(gran, { rFlex: .7 * rule, rEl: 1.9 * rule + wag, rAbd: .15 + .85 * rule, brow: -.25 * rule, smile: lerp(1.2, .3, rule), eye: C.blink(t, .5), headX: .2 });
  const cp = K(t, [[LN[4], [64.5, 1.9, 9.0]], [LN[5] - .5, [63.8, 1.8, 6.4], ss], [LN[5] + .5, [62.3, 2.35, 3.6], eio], [LN[7], [62.1, 2.4, 3.2], ss]]);
  const tg = K(t, [[LN[4], [61.5, 1.2, 2]], [LN[5] - .5, [61.8, 1.0, 2.2], ss], [LN[5] + .5, worldOf(gran.userData.hc).toArray(), eio]]);
  camAt(cp, tg, 40); dof(8, 14);
  grade({ warm: .55, bloom: .4, thr: .88, vig: .4 });
}
// S3 LN7–LN13: the first night: knocks at his door, frozen; Grandma's door; her feet stop outside
function s3(t) {
  where(true, false, false); only([nat]); nightLight({ key: .45, hemi: .22 });
  setClock(3 + seg(t, LN[7], LN[13]) * .1);
  const terror = seg(t, LN[8], LN[8] + .3);
  lieOnBed(nat, { eye: 1 + terror * .2, brow: .5 * terror + .2, open: .15 * terror, smile: .3, look: [.6 * terror, .3], lFlex: .2, rFlex: .2, squash: 1 - terror * .03 });
  const sh = knockShake(t, KN1, .03);
  natDoor.userData.hinge.position.x = -.45 + sh * .4;
  const glow = seg(t, LN[11] + .3, LN[11] + 1.2), feet = seg(t, LN[12] + .8, LN[12] + 1.6);
  natDoor.userData.strip.material.opacity = glow * .9;
  PL[1].position.set(.5, .1, -1.8); PL[1].color.set('#ffb860'); PL[1].intensity = glow * 1.4; PL[1].distance = 2.5;
  const face = worldOf(nat.userData.hc);
  let cp, tg, fov = 40;
  if (t < LN[8]) { cp = K(t, [[LN[7], [-.95, 2.45, .8]], [LN[8], [-.95, 2.1, .7], ss]]); tg = face.toArray(); }
  else if (t < LN[10]) { cp = [face.x + .9 + sh * 3, face.y + .5, face.z + .6]; tg = [.5, 1.0, -1.5]; fov = 46; }
  else if (t < LN[11]) { cp = K(t, [[LN[10], [face.x + .1, face.y + .75, face.z + .25]], [LN[11], [face.x + .08, face.y + .6, face.z + .2], ss]]); tg = face.toArray(); }
  else { cp = K(t, [[LN[11], [.1, .45, 1.2]], [LN[13], [.35, .3, .3], ss]]); tg = [.5, .05, -1.55]; fov = 40; }
  camAt(cp, tg, fov); dof(12, 18);
  // feet: two dark shapes in the light strip
  feetShadow.visible = feet > 0; feetShadow.material.opacity = feet * .8;
  grade({ warm: .2, bloom: .45, thr: .82, vig: .62 });
}
const feetShadow = P.mesh(new THREE.PlaneGeometry(.38, .14), new THREE.MeshBasicMaterial({ map: T.canvasTex(128, 48, (g, w, h) => { g.fillStyle = '#000'; g.beginPath(); g.ellipse(36, 24, 22, 14, 0, 0, 7); g.ellipse(92, 24, 22, 14, 0, 0, 7); g.fill(); }), transparent: true, depthWrite: false }), false, false);
feetShadow.rotation.x = -Math.PI / 2; feetShadow.position.set(.5, .006, -1.5); house.add(feetShadow);
// S4 LN13–LN16: night after night; is Grandma feeding him to it?
function s4(t) {
  where(true, false, false);
  const n = Math.floor((t - LN[13]) / 1.25), ph = ((t - LN[13]) / 1.25) % 1;
  if (t < LN[15]) {
    only([nat]); nightLight({ key: .45, hemi: .22 }); setClock(3);
    lieOnBed(nat, { eye: 1.1, brow: .1, sad: .7, smile: .2, look: [.7, .2] });
    natDoor.userData.strip.material.opacity = .9 * (ph > .3 ? 1 : 0); feetShadow.visible = ph > .5; feetShadow.material.opacity = .8;
    PL[1].position.set(.5, .1, -1.8); PL[1].color.set('#ffb860'); PL[1].intensity = ph > .3 ? 1.4 : 0; PL[1].distance = 2.5;
    natDoor.userData.hinge.position.x = -.45 + knockShake(ph * 1.25, [.05, .35, .65], .02);
    const face = worldOf(nat.userData.hc);
    if (t < LN[14]) camAt([.2, .6, .2 + n * .05], [.5, .2, -1.55], 42);
    else camAt(K(t, [[LN[14], [face.x + .2, face.y + .9, face.z + .1]], [LN[15], [face.x + .12, face.y + .7, face.z + .1], ss]]), face.toArray(), 38);
    dof(10, 16); grade({ warm: .15, bloom: .4, vig: .6, fade: 1 - (ph < .08 ? .4 : 0) });
    return;
  }
  // daylight, low angle: Grandma looms in the hallway, backlit
  only([gran]); natDoor.userData.hinge.rotation.y = -1.2;
  lightRig({ keyP: [-3.5, 2, -2.5], at: [-.6, 1, -2.6], key: 3.0, keyC: '#ffe2b0', hemi: .3, sky: '#c8d8ff', ground: '#3a2a20', rimP: [-3, 2.5, -2.8], rim: 2.4, rimC: '#ffd9a0', exp: 1.05, shadow: 4, env: .2 });
  gran.position.set(-.2, 0, -2.5); gran.rotation.y = -.6 + Math.PI / 2 - Math.PI / 2 + .9;
  C.poseRig(gran, { brow: -.35, smile: .2, eye: .85, headX: .25, look: [0, -.6], lFlex: .2, rFlex: .2 });
  hairWhite(.2);
  camAt(K(t, [[LN[15], [.55, .35, -1.0]], [LN[16], [.45, .3, -1.2], ss]]), worldOf(gran.userData.hc).toArray(), 46); dof(8, 14);
  grade({ warm: .3, con: .2, vig: .65 });
}
// S5 LN16–LN20: before (nightmares) vs now (peace); Grandma's hair whitens week by week
function s5(t) {
  where(true, false, false); nightLight({ key: .4, hemi: .22 });
  if (t < LN[19]) {
    only([nat]);
    const nightmare = t < LN[18];
    const thrash = nightmare ? Math.sin(t * 7) : 0;
    lieOnBed(nat, nightmare ? { eye: .1, brow: .8, sad: 1, open: .25, smile: 0, headY: thrash * .4, lFlex: .6 + thrash * .4, rFlex: .6 - thrash * .4, lAbd: .5, rAbd: .5 } : { eye: 0, smile: 1.3, brow: -.05, ...C.breath(t, 2) });
    const face = worldOf(nat.userData.hc);
    redSmoke.visible = nightmare; redSmoke.userData.set(i => [face.x + Math.sin(i * 1.7 + t * 1.5) * .45, face.y + .15 + hash(i) * .5 + Math.sin(t * 2 + i) * .05, face.z + Math.cos(i * 2.3 + t * 1.2) * .4]);
    PL[0].position.copy(face).add(V(0, .6, .3)); PL[0].color.set(nightmare ? '#ff4a4a' : '#ffd08a'); PL[0].intensity = nightmare ? 1.3 : 1.0; PL[0].distance = 2;
    sparkles.visible = !nightmare; sparkles.userData.set(i => [face.x + (hash(i) - .5) * 1.2, face.y + .2 + hash(i + 1) * .8 + Math.sin(t + i) * .04, face.z + (hash(i + 2) - .5) * .9]);
    camAt(K(t, [[LN[16], [face.x + 1.6, face.y + 1.0, face.z + .6]], [LN[18], [face.x + 1.4, face.y + .85, face.z + .5], ss], [LN[19], [face.x + 1.3, face.y + .8, face.z + .45], ss]]), face.toArray(), 40); dof(10, 16);
    grade({ warm: nightmare ? .1 : .5, sat: nightmare ? 1.25 : 1.05, bloom: .5, thr: .8, vig: .6 });
    return;
  }
  // four quick brushings: grey → snow white, the back a little rounder each time
  only([gran]);
  const k = Math.min(3, Math.floor((t - LN[19]) / ((LN[20] - LN[19]) / 4)));
  hairWhite(.2 + k * .27);
  gran.position.set(1.0, .45 - .6 * gran.userData.B.s + .02, .9); gran.rotation.y = -Math.PI / 2 + .3;
  const br = Math.sin(t * 6);
  C.poseRig(gran, { ...C.SIT, spineX: .1 + k * .07, rAbd: 1.35, rFlex: .7, rEl: 1.9 + br * .2, lFlex: .9, lEl: 1.1, eye: .6 - k * .08, smile: .7, sad: .2 + k * .1, headX: .1 + k * .04, headZ: -.1 });
  const face = worldOf(gran.userData.hc);
  camAt([face.x - 1.25 - k * .05, face.y + .2, face.z + .7 - k * .12], face.clone().add(V(0, -.1, 0)).toArray(), 40); dof(10, 16);
  PL[0].position.copy(face).add(V(-.6, .3, .2)); PL[0].color.set('#ffd9a0'); PL[0].intensity = 1.8; PL[0].distance = 3;
  grade({ warm: .45, vig: .55, fade: .75 + .25 * Math.abs(Math.sin(((t - LN[19]) / ((LN[20] - LN[19]) / 4)) * Math.PI)) });
}
// S6 LN20–LN23: through the keyhole: Grandma opens the front door to the Dream Eater and pays with her years
function keyholeScene(t, k = 1) {
  where(true, false, false); only([gran, shadow]); hairWhite(.95);
  nightLight({ key: .3, hemi: .2 });
  frontDoor.userData.hinge.rotation.y = 1.4 * seg(t, LN[21] - .2, LN[21] + 1.2);
  shadow.position.set(-3.05, 0, -2.5); shadow.rotation.y = Math.PI / 2; shadow.scale.setScalar(.92);
  C.poseShadow(shadow, t, { bow: seg(t, LN[22] - 1, LN[22]) * .8, reach: seg(t, LN[22], LN[22] + 1.2) });
  gran.position.set(-2.05, 0, -2.08); gran.rotation.y = -Math.PI / 2 - .35;
  const give = seg(t, LN[22] + .3, LN[23]);
  C.poseRig(gran, { lFlex: .9 * give + .3, lEl: .4, rFlex: .9 * give + .3, rEl: .4, headX: -.2, smile: .8, sad: .4, eye: .8 });
  const hS = shadow.userData.arms[0].userData.hand.getWorldPosition(V()), chest = worldOf(gran.userData.spine, [0, .25, .15]);
  flames.visible = give > 0; flames.userData.set(i => { const u = clamp((hash(i) + t * .35) % 1); return chest.clone().lerp(hS, eio(u)).add(V(0, Math.sin(u * Math.PI) * .25, (hash(i + 1) - .5) * .1)).toArray(); });
  const draw = seg(t, LN[21] + 1.0, LN[23]);
  redSmoke.visible = draw > 0; redSmoke.userData.set(i => { const u = (hash(i) + t * .25) % 1; const from = V(.5, .05, -1.65), to = hS.clone(); return from.lerp(to, u).add(V(0, Math.sin(u * Math.PI) * .6, Math.sin(i + t * 2) * .1)).toArray(); });
  PL[0].position.set(-.6, 2.3, -2.5); PL[0].color.set('#ffc070'); PL[0].intensity = 1.6; PL[0].distance = 4;
  PL[2].position.set(-3.8, 2.5, -2.0); PL[2].color.set('#8fb0ff'); PL[2].intensity = 3 * seg(t, LN[21] - .2, LN[21] + 1); PL[2].distance = 6;   // moonlight through the door
  faceL.position.copy(chest).add(V(-.3, .2, 0)); faceL.color.set('#FFD166'); faceL.intensity = 1.5 * give; faceL.distance = 1.5;
}
function s6(t) {
  keyholeScene(t);
  const kh = V(.5 + .43, .92, -1.7);
  camAt(K(t, [[LN[20], [kh.x, kh.y + .2, kh.z + .02]], [LN[23], [kh.x - .05, kh.y + .25, kh.z - .3], ss]]), [-2.6, 1.45, -2.4], K(t, [[LN[20], 50], [LN[22], 40]])); dof(4, 10);
  grade({ warm: .4, bloom: .6, thr: .75, vig: .5 });
}
// S7 LN23–LN25: nights of peace, a flame each night; Nat's tears at the keyhole
function s7(t) {
  if (t < LN[24] + 2.5) {
    const k = Math.floor((t - LN[23]) / 1.5), ph = ((t - LN[23]) / 1.5) % 1;
    if (k % 2 === 0) { where(true, false, false); only([nat]); nightLight({ key: .4, hemi: .25 }); lieOnBed(nat, { eye: 0, smile: 1.3, ...C.breath(t, 2) }); const f = worldOf(nat.userData.hc); camAt([f.x + 1.45 - k * .04, f.y + .8, f.z + .5], f.toArray(), 40); PL[0].position.copy(f).add(V(0, .6, .3)); PL[0].color.set('#ffd08a'); PL[0].intensity = 1; PL[0].distance = 2; }
    else { keyholeScene(LN[22] + 2 + ph * 2); camAt([.93, 1.12, -1.7], [-2.6, 1.45, -2.4], 44); }
    dof(10, 16); grade({ warm: .5, bloom: .55, thr: .8, vig: .55, fade: .65 + .35 * Math.sin(ph * Math.PI) });
    return;
  }
  where(true, false, false); only([nat]); nightLight({ key: .3, hemi: .2 });
  lieOnBed(nat, { eye: .9, sad: 1, smile: .05, brow: .3, tear: seg(t, LN[24] + 2.5, LN[25]), look: [.5, .3] });
  const f = worldOf(nat.userData.hc);
  camAt(K(t, [[LN[24] + 2.5, [f.x + 1.45, f.y + .75, f.z + .45]], [LN[25], [f.x + 1.2, f.y + .6, f.z + .35], ss]]), f.toArray(), 40); dof(12, 18);
  PL[0].position.copy(f).add(V(0, .6, .3)); PL[0].color.set('#ffd08a'); PL[0].intensity = .9; PL[0].distance = 2;
  PL[1].position.set(.95, .9, -1.5); PL[1].color.set('#ffc070'); PL[1].intensity = .9; PL[1].distance = 1.2;   // keyhole glow on his eye
  grade({ warm: .35, bloom: .5, vig: .6 });
}
// S8 LN25–end: 3:00, the knocks; Nat opens the door himself; Grandma at her doorway
function s8(t) {
  where(true, false, false); only([nat, shadow, gran]); nightLight({ key: .45, hemi: .25 }); hairWhite(1);
  setClock(3);
  const kn = [LN[25] + 1.0, LN[25] + 1.6, LN[25] + 2.2], sh = knockShake(t, kn, .03);
  const up = seg(t, LN[26] - .3, LN[26] + .9), open = seg(t, LN[26] + 1.2, LN[26] + 2.2);
  natDoor.userData.hinge.rotation.y = -1.5 * eo(open); natDoor.userData.hinge.position.x = -.45 + sh;
  shadow.position.set(.4, 0, -2.6); shadow.rotation.y = 0; shadow.scale.setScalar(.82);
  const wide = seg(t, LN[26] + 2.3, LN[26] + 2.8);
  C.poseShadow(shadow, t, { bow: seg(t, LN[27] + .5, LN[27] + 2) * .5, eyeW: 1 + wide * .35, eyeOpen: 1 + wide * .4 });
  if (up < 1) lieOnBed(nat, { eye: 1, brow: .2, sad: .3, smile: .4, look: [.6, .2] });
  if (up > 0) { nat.rotation.set(0, Math.PI, 0); const w = seg(t, LN[26] + .3, LN[26] + 1.4);
    nat.position.set(lerp(-.4, .6, ss(w)), 0, lerp(.2, -1.25, ss(w)));
    C.poseRig(nat, { ...C.walk(t, w > 0 && w < 1 ? 1 : 0, 7), rFlex: 1.2 * seg(t, LN[26] + 1.0, LN[26] + 1.3) * (1 - open * .6), rEl: .3, brow: -.15, smile: lerp(.3, 1.1, seg(t, LN[27], LN[27] + 1)), eye: 1, headX: -.25, look: [0, .6], spineX: -.05 }); }
  gran.position.set(-.45, 0, -3.15); gran.rotation.y = .45;
  const gasp = seg(t, LN[26] + 1.8, LN[26] + 2.4);
  C.poseRig(gran, { rFlex: 2.0 * gasp, rEl: 2.2 * gasp, rAbd: .25, eye: 1, brow: .6 * gasp, open: .25 * gasp, smile: lerp(.4, 1.2, seg(t, LN[27] + .5, LN[27] + 1.5)), tear: seg(t, LN[27], LN[27] + 1.5) });
  granDoor.userData.hinge.rotation.y = -1.3 * seg(t, LN[26], LN[26] + 1.2);
  PL[0].position.set(-.6, 2.0, -3.0); PL[0].color.set('#ffc070'); PL[0].intensity = 1.6; PL[0].distance = 3;
  PL[2].position.set(.5, 2.3, -2.4); PL[2].color.set('#9fb4ff'); PL[2].intensity = 2.5 * open; PL[2].distance = 4;
  faceL.position.set(.5, 1.3, -1.9); faceL.color.set('#cfd8ff'); faceL.intensity = 1.3 * open; faceL.distance = 2;
  let cp, tg, fov = 40;
  if (t < LN[26]) { cp = K(t, [[LN[25], [-.8, 1.95, -1.15]], [LN[25] + .8, [.2, 1.2, .9], eio], [LN[26], [.3, 1.1, 1.0]]]); tg = K(t, [[LN[25], [-.8, 1.95, -1.58]], [LN[25] + .8, [.5, 1.0, -1.6], eio]]); }
  else if (t < LN[26] + 2.3) { cp = [-.5, 1.25, .9]; tg = [.3, 1.0, -1.4]; }
  else if (t < LN[27] + .3) { cp = K(t, [[LN[26] + 2.3, [1.75, 1.3, -3.0]], [LN[27] + .3, [1.6, 1.25, -2.85], ss]]); tg = worldOf(nat.userData.hc).toArray(); fov = 38; }
  else { cp = K(t, [[LN[27] + .3, [1.2, 1.25, .55]], [DUR, [1.3, 1.35, .8], ss]]); tg = [-.4, 1.15, -3.1]; fov = 44; }
  camAt(cp, tg, fov); dof(10, 16);
  grade({ warm: .4, bloom: .5, thr: .82, vig: .5, fade: 1 - seg(t, DUR - .7, DUR) });
}

const SHOTS = [['s1', 0, LN[4], s1], ['s2', LN[4], LN[7], s2], ['s3', LN[7], LN[13], s3], ['s4', LN[13], LN[16], s4], ['s5', LN[16], LN[20], s5], ['s6', LN[20], LN[23], s6], ['s7', LN[23], LN[25], s7], ['s8', LN[25], DUR, s8]];
function before(t) {
  [redSmoke, flames, dust, sparkles, feetShadow].forEach(o => o.visible = false); pack.visible = t >= LN[4] && t < LN[7];
  natDoor.userData.strip.material.opacity = 0; natDoor.userData.hinge.rotation.y = 0; natDoor.userData.hinge.position.x = -.45;
  granDoor.userData.hinge.rotation.y = 0; frontDoor.userData.hinge.rotation.y = 0;
  nat.rotation.set(0, 0, 0); sky.userData.set('#0c1434', '#1c2a55', '#3D5A80'); hairWhite(.15); setClock(3);
}
function overlay(t) {
  // keyhole mask during S6
  if (t >= LN[20] && t < LN[23]) {
    const a = 1 - seg(t, LN[23] - .4, LN[23]);
    og.save(); og.fillStyle = `rgba(6,5,12,${.96 * a})`; og.beginPath(); og.rect(0, 0, W, H);
    const cx = W / 2, cy = H * .42, r = W * .36; og.moveTo(cx + r, cy); og.arc(cx, cy, r, 0, Math.PI * 2, true);
    og.moveTo(cx - r * .38, cy + r * .55); og.lineTo(cx - r * .62, cy + r * 1.85); og.lineTo(cx + r * .62, cy + r * 1.85); og.lineTo(cx + r * .38, cy + r * .55); og.closePath();
    og.fill(); og.restore();
  }
  title('title', 'เคาะสามครั้งตอนตีสาม', 'Three Knocks at 3 AM', t, DUR - 2.4, DUR + 1, '#A78BFA', '#eef2ff');
}

const EV = [];
const ev = (t, type) => EV.push({ t: +t.toFixed(3), type });
ev(.05, 'tick'); ev(.6, 'tick'); ev(1.2, 'tick'); [1.6, 2.3, 3.0].forEach(x => ev(x, 'knock')); ev(4.2, 'whoosh_soft');
ev(LN[2] - 1.4, 'door_creak'); ev(LN[2] + .4, 'smoke'); ev(LN[3] + .2, 'flame');
for (let x = LN[4] + .2; x < LN[5] - .5; x += .55) ev(x, 'step'); ev(LN[5] + .3, 'thump_soft');
KN1.forEach(x => ev(x, 'knock')); ev(LN[11] + .2, 'door_creak'); for (let x = LN[12] + .1; x < LN[12] + 1.6; x += .5) ev(x, 'step_wood');
for (let x = LN[13]; x < LN[15]; x += 1.25) { ev(x + .05, 'knock_muffled'); ev(x + .35, 'knock_muffled'); ev(x + .65, 'knock_muffled'); }
for (let x = LN[19]; x < LN[20]; x += 1.6) ev(x + .3, 'brush');
ev(LN[21] - .1, 'door_creak'); ev(LN[21] + 1.1, 'smoke'); ev(LN[22] + .4, 'flame'); for (let x = LN[23]; x < LN[24] + 2.5; x += 3) ev(x + 1.6, 'flame');
kn8(); function kn8() { [LN[25] + 1.0, LN[25] + 1.6, LN[25] + 2.2].forEach(x => ev(x, 'knock')); }
ev(LN[26] + .3, 'rustle'); ev(LN[26] + 1.3, 'door_open'); ev(LN[26] + 1.4, 'wind_gust'); ev(LN[27] + .5, 'shimmer'); ev(DUR - 2.4, 'shimmer');
EV.sort((a, b) => a.t - b.t);
run({ DUR, SHOTS, CAPS, EV, before, overlay });
