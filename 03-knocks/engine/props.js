// Sets and props for the three films: sky, houses and villages, rooms, furniture, candles, mirrors, clocks, particles.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mulberry, hash } from '/core/lib.js';
import * as T from './tex.js';

export const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: .65, ...o });
export const glowM = (color, k = 2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), toneMapped: false });
export function mesh(geo, mat, cast = true, recv = true) { const m = new THREE.Mesh(geo, mat); m.castShadow = cast; m.receiveShadow = recv; return m; }
export const box = (w, h, d, mat, r = 0) => mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), mat);
export const at = (m, x, y, z) => { m.position.set(x, y, z); return m; };
const grp = (...k) => { const g = new THREE.Group(); k.forEach(x => g.add(x)); return g; };

// ---------- sky dome with stars and moon ----------
export function makeSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { top: { value: new THREE.Color('#0f1535') }, mid: { value: new THREE.Color('#1E2E4F') }, bot: { value: new THREE.Color('#3b3f7a') } },
    vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: `varying vec3 vP; uniform vec3 top, mid, bot; void main(){ float h = vP.y; vec3 c = h > .1 ? mix(mid, top, smoothstep(.1, .7, h)) : mix(bot, mid, smoothstep(-.1, .1, h)); gl_FragColor = vec4(c, 1.); }`
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24), mat); dome.renderOrder = -10;
  const r = mulberry(21), N = 1200, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const u = r() * 6.283, v = .08 + r() * .92, rr = 280; pos[i * 3] = Math.cos(u) * Math.sqrt(1 - v * v) * rr; pos[i * 3 + 1] = v * rr; pos[i * 3 + 2] = Math.sin(u) * Math.sqrt(1 - v * v) * rr; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(g, new THREE.PointsMaterial({ size: 2.4, map: T.starSprite(), transparent: true, depthWrite: false, sizeAttenuation: false, fog: false, color: '#dfe6ff' }));
  const moon = new THREE.Mesh(new THREE.SphereGeometry(10, 32, 16), new THREE.MeshBasicMaterial({ color: '#fff3d6', fog: false }));
  moon.position.set(-80, 150, -200);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: T.softSprite(), color: '#9fb4ff', transparent: true, opacity: .35, depthWrite: false, fog: false })); halo.scale.setScalar(70); halo.position.copy(moon.position);
  const s = grp(dome, stars, moon, halo);
  s.userData = { mat, stars, moon, halo, set: (top, mid, bot) => { mat.uniforms.top.value.set(top); mat.uniforms.mid.value.set(mid); mat.uniforms.bot.value.set(bot); } };
  return s;
}

// ---------- ground ----------
export function ground(color = '#2a3350', size = 200) { const m = mesh(new THREE.PlaneGeometry(size, size), std(color, { roughness: .95 }), false, true); m.rotation.x = -Math.PI / 2; return m; }

// ---------- houses ----------
// a soft town house: rounded body, pitched roof, warm windows (windowsOn 0..1 per window via userData.win)
export function makeHouse(o = {}) {
  const r = mulberry(o.seed || 1);
  const w = o.w || 1.6 + r() * .6, h = o.h || 1.6 + r() * .9, d = o.d || 1.4;
  const wallC = o.wall || ['#e8c7a0', '#c98f78', '#9fb7c9', '#d9b26a', '#b9a3c9'][Math.floor(r() * 5)];
  const g = new THREE.Group();
  g.add(at(box(w, h, d, std(wallC, { roughness: .9 }), .08), 0, h / 2, 0));
  const roof = mesh(new THREE.CylinderGeometry(.05, w * .78, .9, 4, 1), std(o.roof || ['#8a3b3b', '#4a5a7a', '#6b4a3a'][Math.floor(r() * 3)], { roughness: .7 }));
  roof.rotation.y = Math.PI / 4; roof.scale.set(1, 1, d / w); roof.position.y = h + .43; g.add(roof);
  const win = [];
  const cols = Math.max(1, Math.round(w / .75)), rows = Math.max(1, Math.round((h - .3) / .8));
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const lit = r() > .25;
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(lit ? '#ffc46b' : '#2a3150').multiplyScalar(lit ? 1.6 : 1), toneMapped: !lit });
    const wn = mesh(new THREE.PlaneGeometry(.34, .42), m, false, false);
    wn.position.set(-w / 2 + (i + .5) * w / cols, .55 + j * .8, d / 2 + .01); g.add(wn);
    const fr = mesh(new THREE.PlaneGeometry(.42, .5), std('#4a3326'), false, false); fr.position.copy(wn.position); fr.position.z -= .005; g.add(fr);
    win.push({ m, lit, base: new THREE.Color(lit ? '#ffc46b' : '#2a3150') });
  }
  const door = mesh(new THREE.PlaneGeometry(.38, .62), std('#5a3a2a'), false, false); door.position.set(w * .25, .31, d / 2 + .012); g.add(door);
  g.userData = { win, w, h, d, setLit: (k) => win.forEach(x => x.m.color.copy(x.base).multiplyScalar(x.lit ? 1.6 * k : 1)) };
  return g;
}

// a Thai wooden stilt house: posts, raised floor, steep roof, warm or dark windows
export function makeStiltHouse(o = {}) {
  const r = mulberry(o.seed || 3), wood = std(o.wood || '#7a4e33', { map: T.woodTex(o.wood || '#7a4e33', [1, 1], o.seed || 3), roughness: .85 });
  const g = new THREE.Group(), w = o.w || 2.4, d = o.d || 2, h = 1.4;
  for (const x of [-w / 2 + .1, w / 2 - .1]) for (const z of [-d / 2 + .1, d / 2 - .1]) g.add(at(mesh(new THREE.CylinderGeometry(.06, .07, 1.2, 10), wood), x, .6, z));
  g.add(at(box(w + .2, .1, d + .2, wood, .02), 0, 1.2, 0));
  g.add(at(box(w, h, d, wood, .04), 0, 1.25 + h / 2, 0));
  const roof = mesh(new THREE.CylinderGeometry(.02, w * .85, 1.3, 4, 1), std(o.roof || '#5a2f22', { roughness: .7 })); roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 1, (d / w) * 1.15); roof.position.y = 1.25 + h + .63; g.add(roof);
  const win = [];
  for (const x of [-w / 4, w / 4]) { const lit = o.lit ?? r() > .5; const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(lit ? '#ffb85a' : '#1c2238').multiplyScalar(lit ? 1.5 : 1), toneMapped: !lit }); const wn = mesh(new THREE.PlaneGeometry(.4, .5), m, false, false); wn.position.set(x, 2.0, d / 2 + .01); g.add(wn); win.push({ m, lit }); }
  // stairs
  for (let i = 0; i < 5; i++) g.add(at(box(.5, .05, .25, wood), w / 2 + .3, .2 + i * .22, d / 2 - .2 - i * .18));
  g.userData = { win };
  return g;
}

export function makeVillage(kind = 'town', n = 14, seed = 4, radius = 18) {
  const g = new THREE.Group(), r = mulberry(seed), houses = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r() * .3, rr = radius * (.55 + r() * .45);
    const h = kind === 'stilt' ? makeStiltHouse({ seed: seed + i, lit: r() > .45 }) : makeHouse({ seed: seed + i * 7 });
    h.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); h.lookAt(0, 0, 0); h.scale.setScalar(.9 + r() * .4); g.add(h); houses.push(h);
  }
  for (let i = 0; i < n * 1.5; i++) { const a = r() * 6.28, rr = radius * (.4 + r() * .8); const tr = makeTree(r() > .5 ? 'round' : 'palm', seed + i); tr.position.set(Math.cos(a) * rr, 0, Math.sin(a) * rr); tr.scale.setScalar(.7 + r() * .6); g.add(tr); }
  g.userData = { houses };
  return g;
}

export function makeTree(kind = 'round', seed = 1) {
  const r = mulberry(seed), g = new THREE.Group();
  const trunk = mesh(new THREE.CylinderGeometry(.06, .1, 1.2, 8), std('#5a3a26')); trunk.position.y = .6; g.add(trunk);
  const leaf = new THREE.MeshPhysicalMaterial({ color: ['#2e5a4a', '#3a6b4f', '#2b4d5a'][Math.floor(r() * 3)], roughness: .8, sheen: .6, sheenColor: new THREE.Color('#7fb39a') });
  if (kind === 'palm') { trunk.scale.set(.7, 2.2, .7); trunk.position.y = 1.3; for (let i = 0; i < 7; i++) { const f = mesh(new THREE.SphereGeometry(.5, 12, 8), leaf); f.scale.set(1.2, .12, .35); const a = i / 7 * 6.28; f.position.set(Math.cos(a) * .45, 2.6 - .1, Math.sin(a) * .45); f.rotation.y = -a; f.rotation.z = -.4; g.add(f); } }
  else for (let i = 0; i < 4; i++) g.add(at(mesh(new THREE.SphereGeometry(.45 + r() * .25, 16, 12), leaf), (r() - .5) * .5, 1.4 + r() * .5, (r() - .5) * .5));
  return g;
}

// ---------- rooms ----------
// an open-front room: floor, back wall, two side walls, optional window(s) on the back wall showing a night sky glow
export function makeRoom(o = {}) {
  const w = o.w || 5, d = o.d || 4, h = o.h || 2.7, g = new THREE.Group();
  const floor = mesh(new THREE.PlaneGeometry(w, d), std('#fff', { map: T.woodTex(o.floor || '#9a6a48', [3, 3], 7), roughness: .7 }), false, true); floor.rotation.x = -Math.PI / 2; g.add(floor);
  const wallM = std('#fff', { map: T.wallTex(o.wall || '#e9d8c0', o.stripe || 'rgba(255,255,255,.08)', [4, 2]), roughness: .95 });
  const back = mesh(new THREE.PlaneGeometry(w, h), wallM, false, true); back.position.set(0, h / 2, -d / 2); g.add(back);
  const L = mesh(new THREE.PlaneGeometry(d, h), wallM, false, true); L.rotation.y = Math.PI / 2; L.position.set(-w / 2, h / 2, 0); g.add(L);
  const R = mesh(new THREE.PlaneGeometry(d, h), wallM, false, true); R.rotation.y = -Math.PI / 2; R.position.set(w / 2, h / 2, 0); g.add(R);
  const ceil = mesh(new THREE.PlaneGeometry(w, d), std(o.ceil || '#d8c8b0'), false, false); ceil.rotation.x = Math.PI / 2; ceil.position.y = h; g.add(ceil);
  const skirt = at(box(w, .12, .03, std('#6b4a36')), 0, .06, -d / 2 + .02); g.add(skirt);
  const windows = [];
  for (const wn of o.windows || []) {
    const [x, y, ww, wh] = wn;
    const glass = mesh(new THREE.PlaneGeometry(ww, wh), new THREE.MeshBasicMaterial({ color: new THREE.Color(o.night ?? true ? '#2a3a7a' : '#bcd3f5') }), false, false); glass.position.set(x, y, -d / 2 + .01); g.add(glass);
    const f = new THREE.Group(); const fm = std('#f2e8d8'); f.add(at(box(ww + .1, .06, .08, fm), 0, wh / 2, 0), at(box(ww + .1, .06, .08, fm), 0, -wh / 2, 0), at(box(.06, wh, .08, fm), ww / 2, 0, 0), at(box(.06, wh, .08, fm), -ww / 2, 0, 0), at(box(.04, wh, .06, fm), 0, 0, 0)); f.position.set(x, y, -d / 2 + .04); g.add(f);
    windows.push(glass);
  }
  g.userData = { floor, back, L, R, ceil, windows, w, d, h };
  return g;
}

export function makeSofa(color = '#c66a4a') {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness: .85, sheen: 1, sheenColor: new THREE.Color(color).offsetHSL(0, 0, .2) });
  const g = new THREE.Group();
  g.add(at(box(1.9, .42, .85, m, .12), 0, .32, 0));
  g.add(at(box(1.9, .62, .26, m, .12), 0, .72, -.32));
  for (const s of [1, -1]) g.add(at(box(.24, .55, .85, m, .1), s * .95, .46, 0));
  for (const s of [1, -1]) g.add(at(box(.86, .14, .66, m, .07), s * .44, .58, .06));
  for (const x of [-.85, .85]) for (const z of [-.33, .33]) g.add(at(mesh(new THREE.CylinderGeometry(.03, .02, .12, 8), std('#3a2418')), x, .06, z));
  g.userData.seatY = .62;
  return g;
}

export function makeTable(w = 1.4, d = .8, h = .74, color = '#8a5a3b') {
  const m = std('#fff', { map: T.woodTex(color, [1, 1], 9) }), g = new THREE.Group();
  g.add(at(box(w, .06, d, m, .02), 0, h, 0));
  for (const x of [-w / 2 + .08, w / 2 - .08]) for (const z of [-d / 2 + .08, d / 2 - .08]) g.add(at(mesh(new THREE.CylinderGeometry(.035, .03, h, 10), m), x, h / 2, z));
  g.userData.top = h + .03;
  return g;
}

export function makeChair(color = '#7a5038') {
  const m = std('#fff', { map: T.woodTex(color, [1, 1], 4) }), g = new THREE.Group();
  g.add(at(box(.42, .05, .42, m, .02), 0, .45, 0)); g.add(at(box(.42, .5, .05, m, .02), 0, .72, -.19));
  for (const x of [-.18, .18]) for (const z of [-.18, .18]) g.add(at(mesh(new THREE.CylinderGeometry(.022, .02, .45, 8), m), x, .225, z));
  return g;
}

// TV with a screen texture that shows soft moving colour shapes (an abstract cartoon, no real IP)
export function makeTV() {
  const g = new THREE.Group();
  g.add(at(box(1.1, .66, .08, std('#1b1b22', { roughness: .3 }), .03), 0, 0, 0));
  const tex = T.canvasTex(320, 190, (c, w, h, t = 0) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#6fc3ff'); gr.addColorStop(1, '#bdf0c8'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    const bx = w * (.3 + .25 * Math.sin(t * 2.2)), by = h * (.62 - .18 * Math.abs(Math.sin(t * 5)));
    c.fillStyle = '#ffd166'; c.beginPath(); c.ellipse(bx, by, 32, 32 * (1 - .15 * Math.abs(Math.cos(t * 5))), 0, 0, 7); c.fill();
    c.fillStyle = '#1b1b22'; c.beginPath(); c.arc(bx + 10, by - 8, 5, 0, 7); c.arc(bx - 8, by - 8, 5, 0, 7); c.fill();
    c.fillStyle = '#ff7a9a'; c.beginPath(); c.ellipse(w * .72, h * .66, 26, 34, Math.sin(t * 3) * .3, 0, 7); c.fill();
    c.fillStyle = '#5aa06a'; c.fillRect(0, h * .82, w, h * .18);
  });
  const scr = mesh(new THREE.PlaneGeometry(1.0, .58), new THREE.MeshBasicMaterial({ map: tex, toneMapped: true }), false, false); scr.position.z = .045; g.add(scr);
  g.add(at(box(.5, .05, .25, std('#1b1b22')), 0, -.36, 0));
  g.userData = { tex, scr };
  return g;
}

export function makeLamp(color = '#ffe2b0') {
  const g = new THREE.Group();
  g.add(at(mesh(new THREE.CylinderGeometry(.12, .15, .05, 20), std('#3a2a20')), 0, .025, 0));
  g.add(at(mesh(new THREE.CylinderGeometry(.015, .015, 1.3, 8), std('#3a2a20')), 0, .67, 0));
  const shade = mesh(new THREE.CylinderGeometry(.16, .24, .3, 24, 1, true), new THREE.MeshStandardMaterial({ color: '#f6e2c0', emissive: color, emissiveIntensity: .9, side: THREE.DoubleSide, roughness: .9 })); shade.position.y = 1.38; g.add(shade);
  return g;
}

// a door with frame; keyhole optional; light strip under it (userData.strip opacity) and a hinge for opening
export function makeDoor(o = {}) {
  const w = o.w || .9, h = o.h || 2.05, g = new THREE.Group(), wood = std('#fff', { map: T.woodTex(o.color || '#7a4e33', [1, 2], 12), roughness: .7 });
  const fm = std(o.frame || '#5a3826');
  g.add(at(box(w + .16, .1, .14, fm), 0, h + .05, 0), at(box(.08, h, .14, fm), w / 2 + .04, h / 2, 0), at(box(.08, h, .14, fm), -w / 2 - .04, h / 2, 0));
  const hinge = new THREE.Group(); hinge.position.set(-w / 2, 0, 0); g.add(hinge);
  const leaf = box(w, h, .06, wood, .01); leaf.position.set(w / 2, h / 2, 0); hinge.add(leaf);
  for (const y of [.5, 1.35]) hinge.add(at(box(w * .7, .45, .02, std('#6a4230', { roughness: .8 }), .01), w / 2, y, .035));
  const knob = mesh(new THREE.SphereGeometry(.035, 16, 12), std('#E7B84A', { metalness: .85, roughness: .25 })); knob.position.set(w * .88, 1.0, .06); hinge.add(knob);
  let keyhole = null;
  if (o.keyhole) { keyhole = mesh(new THREE.CircleGeometry(.012, 12), new THREE.MeshBasicMaterial({ color: '#000' }), false, false); keyhole.position.set(w * .88, .92, .067); hinge.add(keyhole);
    const plate = mesh(new THREE.CircleGeometry(.03, 20), std('#c9a24a', { metalness: .8, roughness: .3 }), false, false); plate.position.set(w * .88, .92, .066); hinge.add(plate); }
  const strip = mesh(new THREE.PlaneGeometry(w * .95, .4), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffc46b').multiplyScalar(1.4), transparent: true, opacity: 0, depthWrite: false, toneMapped: false }), false, false);
  strip.rotation.x = -Math.PI / 2; strip.position.set(0, .004, .22); g.add(strip);
  g.userData = { hinge, leaf, strip, keyhole, w, h };
  return g;
}

export function makeBed(blanket = '#6f8fd0') {
  const g = new THREE.Group(), wood = std('#fff', { map: T.woodTex('#8a5a3b', [1, 1], 2) });
  g.add(at(box(1.0, .3, 2.0, wood, .03), 0, .25, 0));
  g.add(at(box(1.0, .8, .08, wood, .03), 0, .6, -1.0));
  g.add(at(box(.94, .16, 1.9, std('#f4efe6', { roughness: .95 }), .07), 0, .48, 0));
  const blanketM = new THREE.MeshPhysicalMaterial({ color: blanket, roughness: .9, sheen: 1, sheenColor: new THREE.Color(blanket).offsetHSL(0, 0, .25) });
  const bl = at(box(.98, .14, 1.25, blanketM, .07), 0, .58, .32); g.add(bl);
  const pil = at(box(.6, .14, .32, std('#fffaf0', { roughness: .95 }), .07), 0, .62, -.75); g.add(pil);
  g.userData = { blanket: bl, pillow: pil, topY: .56 };
  return g;
}

// candle: wax, flame (emissive, flickers), a light (supplied by the film), userData.flame(t, k)
export function makeCandle(h = .26, r = .045) {
  const g = new THREE.Group();
  const wax = mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 24), new THREE.MeshPhysicalMaterial({ color: '#fbf3e4', roughness: .45, sheen: .5, transmission: .1, emissive: '#ffb050', emissiveIntensity: .12 }));
  wax.position.y = h / 2; g.add(wax);
  const drip = mesh(new THREE.TorusGeometry(r * .9, r * .2, 8, 20), wax.material); drip.rotation.x = Math.PI / 2; drip.position.y = h - .005; g.add(drip);
  g.add(at(box(.004, .025, .004, std('#2a1a10')), 0, h + .012, 0));
  const flameG = new THREE.Group(); flameG.position.y = h + .03; g.add(flameG);
  const outer = mesh(new THREE.SphereGeometry(.018, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFB547').multiplyScalar(3), toneMapped: false, transparent: true, opacity: .9 }), false, false); outer.scale.set(1, 2.3, 1); flameG.add(outer);
  const inner = mesh(new THREE.SphereGeometry(.009, 12, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color('#fff4d0').multiplyScalar(4), toneMapped: false }), false, false); inner.scale.set(1, 1.8, 1); inner.position.y = -.008; flameG.add(inner);
  g.userData = { flameG, wax, h, flame: (t, k = 1, seed = 0) => { flameG.visible = k > .01; const f = 1 + Math.sin(t * 17 + seed) * .06 + Math.sin(t * 31 + seed) * .04; flameG.scale.set(k * (1 - (f - 1) * .5), k * f, k); flameG.rotation.z = Math.sin(t * 5 + seed) * .08; return f; } };
  return g;
}

// mirror: frame + reflective-looking glass (a plane the film fills); cloth cover with a slide-off control
export function makeMirror(w = .7, h = 1.3) {
  const g = new THREE.Group(), fm = std('#8a6a3a', { metalness: .4, roughness: .4 });
  g.add(at(box(w + .12, .08, .06, fm, .02), 0, h / 2 + .04, 0), at(box(w + .12, .08, .06, fm, .02), 0, -h / 2 - .04, 0), at(box(.08, h, .06, fm, .02), w / 2 + .02, 0, 0), at(box(.08, h, .06, fm, .02), -w / 2 - .02, 0, 0));
  const glass = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshPhysicalMaterial({ color: '#9fb4c8', metalness: .9, roughness: .08 }), false, false); glass.position.z = .005; g.add(glass);
  const clothM = new THREE.MeshPhysicalMaterial({ color: '#f4f0e6', roughness: .95, sheen: .8, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide });
  const cg = new THREE.PlaneGeometry(w + .3, h + .35, 12, 18);
  const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, .05 + Math.sin(x * 14) * .02 * (1 - (y + h / 2) / h) + .02); } cg.computeVertexNormals();
  const cloth = mesh(cg, clothM); cloth.position.set(0, -.05, .03); g.add(cloth);
  g.userData = { glass, cloth, w, h };
  return g;
}

export function makePlate(label = null) {
  const g = new THREE.Group();
  const pts = [[0, 0], [.1, 0], [.13, .012], [.14, .02], [.135, .022], [.1, .01], [0, .008]].map(([x, y]) => new THREE.Vector2(x, y));
  g.add(mesh(new THREE.LatheGeometry(pts, 40), new THREE.MeshPhysicalMaterial({ color: '#f8f6f0', roughness: .2, clearcoat: 1 })));
  if (label) {
    const tex = T.canvasTex(256, 128, (c, w, h) => { c.font = '500 64px Mali'; c.fillStyle = '#5a3a2a'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(label, w / 2, h / 2); });
    const tag = mesh(new THREE.PlaneGeometry(.14, .07), new THREE.MeshStandardMaterial({ map: tex, transparent: true, roughness: .9 }), false, false); tag.rotation.x = -Math.PI / 2; tag.position.set(0, .012, .0); g.add(tag);
    g.userData.tag = tag;
  }
  return g;
}

export function makeCake(text = '18') {
  const g = new THREE.Group();
  g.add(at(mesh(new THREE.CylinderGeometry(.2, .2, .16, 40), new THREE.MeshPhysicalMaterial({ color: '#f6d7e4', roughness: .5, sheen: .6 })), 0, .08, 0));
  g.add(at(mesh(new THREE.TorusGeometry(.2, .02, 10, 40), std('#ffffff', { roughness: .5 })), 0, .16, 0)).rotation.x = Math.PI / 2;
  for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28; g.add(at(mesh(new THREE.SphereGeometry(.018, 10, 8), std(['#ff5a6a', '#ffd166', '#6fc3ff'][i % 3])), Math.cos(a) * .17, .17, Math.sin(a) * .17)); }
  const candles = [];
  text.split('').forEach((ch, i) => {
    const c = makeCandle(.08, .012); c.position.set((i - (text.length - 1) / 2) * .08, .16, 0); g.add(c); candles.push(c);
    const tex = T.canvasTex(128, 128, (cx, w, h) => { cx.font = '700 96px Prompt'; cx.fillStyle = '#ffd166'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(ch, w / 2, h / 2 + 6); });
    const pl = mesh(new THREE.PlaneGeometry(.07, .07), new THREE.MeshStandardMaterial({ map: tex, transparent: true }), false, false); pl.position.set((i - (text.length - 1) / 2) * .08, .26, .02); g.add(pl);
  });
  g.userData = { candles };
  return g;
}

// wall clock: live dial, hands posed by time (hours in 0..12)
export function makeClock(r = .22) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r * 1.12, r * 1.12, .05, 40), std('#6b3a26', { roughness: .4 })).rotateX(Math.PI / 2));
  const face = mesh(new THREE.CircleGeometry(r, 48), new THREE.MeshStandardMaterial({ map: T.clockFaceTex(), roughness: .6 }), false, false); face.position.z = .027; g.add(face);
  const hm = std('#2a1a12');
  const hh = new THREE.Group(), mh = new THREE.Group(); hh.position.z = mh.position.z = .035; g.add(hh, mh);
  const hb = at(box(.018, r * .55, .006, hm), 0, r * .25, 0); hh.add(hb); const mb = at(box(.012, r * .8, .006, hm), 0, r * .38, 0); mh.add(mb);
  g.add(at(mesh(new THREE.CylinderGeometry(.015, .015, .02, 12), std('#E7B84A', { metalness: .8 })).rotateX(Math.PI / 2), 0, 0, .04));
  g.userData.set = (hours) => { hh.rotation.z = -(hours % 12) / 12 * Math.PI * 2; mh.rotation.z = -(hours % 1) * Math.PI * 2; };
  return g;
}

// framed picture with a canvas drawing
export function makeFrame(w, h, draw) {
  const g = new THREE.Group(), tex = T.canvasTex(Math.round(256 * w / h), 256, draw);
  g.add(at(box(w + .06, h + .06, .03, std('#6b4a36'), .01), 0, 0, 0));
  const pic = mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: .8 }), false, false); pic.position.z = .017; g.add(pic);
  g.userData = { tex };
  return g;
}

// ---------- particles ----------
export function makePoints(n, sprite, size, color = '#ffffff', additive = true, opacity = 1) {
  const pos = new Float32Array(n * 3), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({ size, map: sprite, color: new THREE.Color(color).multiplyScalar(additive ? 2 : 1), transparent: true, opacity, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending, toneMapped: !additive });
  const p = new THREE.Points(g, mat); p.frustumCulled = false;
  p.userData.set = (fn) => { for (let i = 0; i < n; i++) { const v = fn(i); pos[i * 3] = v[0]; pos[i * 3 + 1] = v[1]; pos[i * 3 + 2] = v[2]; } g.attributes.position.needsUpdate = true; };
  p.userData.n = n;
  return p;
}
// a mint "laugh ribbon": particles streaming along a curve a -> b (u in 0..1 = how far the stream has travelled)
export function ribbon(points, a, b, t, k = 1, lift = .12) {
  const mid = a.clone().lerp(b, .5); mid.y += lift;
  const n = points.userData.n;
  points.userData.set(i => {
    const f = ((hash(i) + t * (.55 + hash(i + 3) * .5)) % 1);
    const u = f, s = new THREE.Vector3();
    s.copy(a).multiplyScalar((1 - u) * (1 - u)).addScaledVector(mid, 2 * u * (1 - u)).addScaledVector(b, u * u);
    const sp = .02 + .03 * Math.sin(u * Math.PI);
    return i / n < k ? [s.x + (hash(i + 7) - .5) * sp, s.y + (hash(i + 8) - .5) * sp, s.z + (hash(i + 9) - .5) * sp] : [0, -999, 0];
  });
}
// rain as short streaks (LineSegments), box [x0,x1,y0,y1,z0,z1]
export function makeRain(n = 1400) {
  const pos = new Float32Array(n * 6), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#a8c4ff', transparent: true, opacity: .45 })); l.frustumCulled = false;
  l.userData.update = (t, bx) => { const [x0, x1, y0, y1, z0, z1] = bx, H = y1 - y0;
    for (let i = 0; i < n; i++) { const x = x0 + hash(i) * (x1 - x0), z = z0 + hash(i + 11) * (z1 - z0); const y = y0 + (((hash(i + 5) * H - t * 9 * (.8 + hash(i + 2) * .4)) % H) + H) % H;
      pos.set([x, y, z, x + .02, y + .22, z], i * 6); } g.attributes.position.needsUpdate = true; };
  return l;
}
