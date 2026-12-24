// A try of the folding cake (docs/islands/regenboog-party-plan.md, step 1): does it look like folded paper when it opens, is the
// joke funny the tenth time, and does it feel big when they stand on it? Not part of the game and not decorated.
//   a tap on the star or the cake   she reaches, it shoots up and sinks back with a sigh
//   a finger on the cake, dragging  it stretches and bends like the paper lantern it is, and springs back when let go
//   a tap on the bear               the three hop onto it. Every tap on the cake then opens one more tier under their feet;
//                                   up at the top a tap folds it back down
import { THREE, paper, slab, card, circlePts, cloudPts, wavyTop, whiteEdge, blob } from '../../../game/kit.js';
import { cutout } from '../../../game/cut.js';
import { PAPER } from '../../../game/kit.js';
import { FIGS, babyPose } from '../../../game/figures.js';
import { drawKid } from '../../../game/kids.js';
import { GOMBEER } from '../../../game/gummy.js';
import { LOSTSTAR } from '../../../game/loststar.js';
import { LOLLY, CANE } from '../../../game/sweetcards.js';
import { cottage } from '../../../game/biscuit-cards.js';
import { lanternCake } from '../../../game/lanterncake.js';
import { wake, sfx } from './snd.js';

const mix = (a, b, k) => a + (b - a) * k,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  ease = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k));
const cv = document.getElementById('c'),
  rd = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }),
  scene = new THREE.Scene(),
  cam = new THREE.PerspectiveCamera(26, 1, 0.5, 400);
rd.shadowMap.enabled = true;
rd.shadowMap.type = THREE.PCFShadowMap;
// (the game's own light: paper.js)
const hemi = new THREE.HemisphereLight('#e9f2f0', '#d9b9a6', 1.75),
  key = new THREE.DirectionalLight('#ffdcae', 3.1),
  fill = new THREE.DirectionalLight('#9fc4d8', 0.45);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.radius = 4;
key.shadow.bias = -0.0006;
key.shadow.normalBias = 0.025;
fill.position.set(8, 4, -6);
scene.add(hemi, key, key.target, fill);
scene.fog = new THREE.Fog('#f3dccb', 40, 150);
const skyM = new THREE.ShaderMaterial({
  uniforms: { eve: { value: 0 } },
  vertexShader: 'varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `uniform float eve; varying vec3 p; void main(){ float h=clamp((normalize(p).y+.08)/.5,0.,1.);
    vec3 d=mix(vec3(.98,.88,.8),vec3(.62,.84,.86),smoothstep(0.,.8,h)); vec3 e=mix(vec3(.98,.68,.52),vec3(.48,.44,.72),smoothstep(0.,.9,h));
    gl_FragColor=vec4(pow(mix(d,e,eve),vec3(2.2)),1.); #include <colorspace_fragment>
  }`.replace('#include', '\n#include'),
  side: THREE.BackSide,
  depthWrite: false,
  fog: false
});
scene.add(new THREE.Mesh(new THREE.SphereGeometry(190, 32, 20), skyM));

/* ---- cards ---- */
const cards = []; // everything that turns to the camera
function cut(D, height, f = 0, o = {}) {
  const t = new THREE.CanvasTexture(cutout(D.w, D.h, g => D.draw(g, f), PAPER, o.res || 2, D.border || 5));
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  const geo = new THREE.PlaneGeometry((height * D.w) / D.h, height);
  geo.translate(0, height * (0.5 - 0.03), 0);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.9, ...(o.glow ? { emissive: '#fff2c4', emissiveMap: t, emissiveIntensity: o.glow } : {}) }));
  m.castShadow = !o.glow;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  return m;
}
/** somebody with a few poses, one shown at a time */
function who(name, height, poses) {
  const g = new THREE.Group(),
    all = {};
  for (const [k, [D, f]] of Object.entries(poses)) {
    all[k] = cut(D, height, f);
    all[k].visible = false;
    g.add(all[k]);
  }
  const q = {
    g,
    name,
    pose(k) {
      if (q.now === k) return;
      if (q.now) all[q.now].visible = false;
      all[(q.now = k)].visible = true;
    }
  };
  q.pose(Object.keys(poses)[0]);
  cards.push(g);
  return q;
}
const kid = (n, o) => [{ w: FIGS[n].w, h: FIGS[n].h, draw: g => drawKid(g, n, o) }, 0];
const still = (D, h, x, y, z, f = 0, o = {}) => {
  const m = cut(D, h, f, o),
    g = new THREE.Group();
  g.add(m);
  g.position.set(x, y, z);
  if (o.flip) m.scale.x = -1;
  scene.add(g);
  cards.push(g);
  return g;
};

/* ---- the place: a biscuit square, the bears' houses, an island in the sea ---- */
const lay = (pts, y, d, c, e = whiteEdge) => {
  const m = slab(pts, y, d, paper(c), e);
  scene.add(m);
  return m;
};
lay(circlePts(150, 2, 60), -3, 0.1, '#7fbfc2').castShadow = false;
lay(blob(0, -4, 33, 25, 5, 90, 0.05), 0, 0.6, '#f1cfd0');
lay(circlePts(9.6, 5, 70), 0.05, 0.05, '#f6e2bf');
for (const [r, c] of [[7.5, '#ecd2a6'], [7.3, '#f6e2bf']]) lay(circlePts(r, 6, 60), 0.055 + (9 - r) * 0.004, 0.02, c).castShadow = false;
for (const [x, z, s, r, w, a] of [[-12.6, -7.5, 4.4, '#c9605e', '#f0b97a', 0.3], [-6.4, -11.5, 3.8, '#7fbdb0', '#f3c9b0', 0.12], [7.4, -11.8, 3.8, '#a88fd8', '#efc08a', -0.12], [13.4, -7.6, 4.4, '#d77f8f', '#f2b98a', -0.3]]) {
  const h = cottage(1, r, w);
  const bx = new THREE.Box3().setFromObject(h),
    k = s / (bx.max.y - bx.min.y);
  h.scale.multiplyScalar(k);
  h.position.set(x, -bx.min.y * k, z);
  h.rotation.y = a;
  scene.add(h);
}
for (const [x, z, h, f, fl] of [[-9.4, -2.6, 4.6, 0, 0], [9.8, -3, 4.6, 0, 1]]) still(CANE, h, x, 0.03, z, f, { flip: fl });
for (const [x, z, h, f] of [[-13, 1, 2.6, 1], [-14.4, 0.2, 3.2, 2], [14.6, 0.6, 2.8, 3]]) still(LOLLY, h, x, 0, z, f);
// far away and small: the other islands
for (const [x, z, r, c, c2] of [[-46, -40, 9, '#a9cf8f', '#7fb573'], [-20, -78, 12, '#8fbf9a', '#6fa57e'], [38, -58, 8, '#f3deb0', '#e2c88e'], [66, -30, 10, '#c9d6e6', '#aebfd6'], [-70, -8, 9, '#f3deb0', '#d9bd84']]) {
  lay(blob(x, z, r, r * 0.66, Math.abs(x), 40, 0.09), -2.6, 0.5, c).castShadow = false;
  const h = card(wavyTop(r * 0.9, r * 0.16, r, r * 0.06, 2), 0.2, paper(c2), whiteEdge);
  h.position.set(x, -2.6, z);
  scene.add(h);
}
const clouds = [];
for (const [x, y, z, w, s] of [[-11, 6.6, -9, 4.4, 1], [10, 7.6, -10, 5, 2], [3, 9.4, -24, 7, 5], [-27, 7, -30, 8, 8], [31, 8, -34, 9, 9]]) {
  const c = card(cloudPts(w, s), 0.1, paper('#fffdf8', { extra: { emissive: '#fff4ea', emissiveIntensity: 0.42 } }), whiteEdge);
  c.castShadow = false;
  c.position.set(x, y, z);
  scene.add(c);
  clouds.push([c, x, s, y]);
}

/* ---- the cake, on its foot ---- */
const cake = lanternCake(),
  SMALL = 0.4,
  FOOT = 0.62;
scene.add(cake.g);
const foot = new THREE.Group();
{
  const st = card([[-0.55, 0], [0.55, 0], [0.32, FOOT], [-0.32, FOOT]], 0.06, paper('#fbf5ea'), whiteEdge),
    s2 = st.clone(),
    pl = slab(circlePts(1.72, 4, 50), FOOT + 0.05, 0.06, paper('#fbf5ea'), whiteEdge);
  s2.rotation.y = Math.PI / 2;
  foot.add(st, s2, pl);
}
scene.add(foot);
const star = new THREE.Group(),
  starCard = cut(LOSTSTAR, 1.5, 0, { glow: 0.35 });
star.add(starCard);
// (stuck in a dollop of icing)
const dollop = new THREE.Group();
// (it glows a little by itself, or its steps go grey in their own shade)
const cream = new THREE.MeshLambertMaterial({ color: '#fffaf2', emissive: '#fff0dc', emissiveIntensity: 0.45 });
for (const [rr, y] of [[0.46, 0.1], [0.4, 0.18], [0.33, 0.27], [0.25, 0.36], [0.16, 0.45], [0.08, 0.53]]) dollop.add(slab(circlePts(rr, 8, 24), y, 0.1, cream, cream));
star.add(dollop);
starCard.position.y = 0.4;
{
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const q = c.getContext('2d'),
    r = q.createRadialGradient(64, 64, 2, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,226,150,.5)');
  r.addColorStop(0.4, 'rgba(255,214,130,.16)');
  r.addColorStop(1, 'rgba(255,220,140,0)');
  q.fillStyle = r;
  q.fillRect(0, 0, 128, 128);
  const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), depthWrite: false, blending: THREE.AdditiveBlending }));
  h.scale.setScalar(4.2);
  h.position.set(0, 1.15, -0.7); // (behind the star, whichever way she looks at it)
  star.add(h);
}
scene.add(star);

/* ---- who is there ---- */
const anna = who('anna', 1.75, { hold: kid('anna', { pose: 'hold' }), stand: kid('anna', {}), up: kid('anna', { pose: 'up' }) }),
  fenna = who('fenna', 2.0, { stand: kid('fenna', { view: 'side' }), front: kid('fenna', {}), up: kid('fenna', { pose: 'up' }) }),
  baby = who('baby', 1.3, Object.fromEntries(['peer', 'start', 'freeze', 'tip2'].map(n => [n, [FIGS.baby, babyPose(n)]]))),
  bear = who('bear', 4.2, { hide: [GOMBEER, 8], calm: [GOMBEER, 0], glad: [GOMBEER, 1] });
const HOME = { anna: [-2.5, 0.06, 1.7], fenna: [-4.0, 0.06, 2.1], baby: [2.7, 0.06, 2.3], bear: [6.3, 0.06, -0.6] },
  RIDE = { anna: [-1.2, 0.3], fenna: [1.2, 0.25], baby: [0.06, 1.12] };
for (const q of [anna, fenna, baby, bear]) scene.add(q.g), q.g.position.set(...HOME[q.name]);
baby.g.scale.x = -1;
fenna.g.scale.x = 1;
const lolly = still(LOLLY, 5.9, 6.3, 0.06, -0.1, 0);

/* ---- how it moves: a spring in every tier ---- */
const ks = [0, 0, 0, 0],
  vs = [0, 0, 0, 0],
  rest = [0, 0, 0, 0];
let lean = 0,
  vl = 0,
  size = SMALL,
  mode = 'joke', // 'joke' | 'hop' | 'ride' | 'top' | 'fold' | 'off'
  open = 0,
  t = 0,
  since = 0, // seconds since the last thing she did
  pump = null, // the joke: seconds since the cake was set off
  grab = null,
  jumps = [],
  eve = 0,
  reach = 0,
  giggled = 0,
  jokes = 0;
const later = [];
const wait = (s, f) => later.push({ at: t + s, f });
function fwoop() {
  // (once it is folding down, taps leave it alone: they would start the folding over and over)
  if (mode !== 'joke' && mode !== 'ride' && mode !== 'top') return;
  since = 0;
  if (mode === 'joke') {
    if (pump !== null && pump < 0.5) return;
    pump = 0;
    reach = 1.5;
    jokes++;
    vl += (Math.random() - 0.5) * 1.6;
    sfx.fwoop(1.15);
    wait(0.9, sfx.sigh);
    if (jokes === 1 || Math.random() < 0.4) wait(2.7, () => ((giggled = 1), sfx.giggle()));
  } else if (mode === 'ride') {
    if (open > 3) return;
    rest[open] = 1;
    vs[open] = 9;
    open++;
    vl += open % 2 ? 1 : -1;
    sfx.fwoop(0.7 + open * 0.12);
    for (const q of [anna, fenna]) q.pose('up');
    wait(1.1, () => mode === 'ride' && (anna.pose('stand'), fenna.pose('front')));
    if (open === 4) wait(1.6, () => ((mode = 'top'), (since = 0)));
  } else if (mode === 'top') {
    mode = 'fold';
    since = 0;
    sfx.sigh();
    wait(1.4, sfx.sigh);
  }
}
function hopOn() {
  if (mode !== 'joke') return;
  since = 0;
  pump = null;
  mode = 'hop';
  bear.pose('glad');
  sfx.hop();
  [anna, fenna, baby].forEach((q, i) => jumps.push({ q, t: -0.25 - i * 0.32, to: 'top', from: q.g.position.clone() }));
  wait(1.9, () => ((mode = 'ride'), (open = 0), (since = 0)));
}
function hopOff() {
  mode = 'off';
  [baby, anna, fenna].forEach((q, i) => jumps.push({ q, t: -i * 0.3, to: 'home', from: q.g.position.clone() }));
  wait(1.7, () => {
    mode = 'joke';
    since = 0;
    bear.pose('hide');
    baby.pose('peer');
    fenna.pose('stand');
  });
}
const V = new THREE.Vector3(),
  Q = new THREE.Vector3();
/** the place on the cake's top where somebody stands, in the world */
function onTop(x, z, out) {
  out.set((x * SMALL) / Math.max(size, SMALL) + x * (1 - SMALL / Math.max(size, SMALL)) * 0.9, cake.ice, z).applyMatrix4(cake.top.matrixWorld);
  return out;
}
const seat = (q, out) => {
  const [x, z] = RIDE[q.name],
    k = 1 / size;
  // (their own measure stays as it is while the cake grows: they stand a little further apart when there is room)
  const f = Math.min(1.35, 0.62 * (size / SMALL) ** 0.8);
  out.set(x * f * k, cake.ice, z * f * k).applyMatrix4(cake.top.matrixWorld);
  return out;
};
function step(dt) {
  t += dt;
  since += dt;
  for (let i = later.length - 1; i >= 0; i--) if (t >= later[i].at) later.splice(i, 1)[0].f();
  if (mode === 'joke') {
    if (pump !== null) {
      pump += dt;
      // the tiers go off one after the other from the bottom, stay a breath, and sink from the top down
      for (let i = 0; i < 4; i++) {
        const up = pump > i * 0.07,
          down = pump - 0.85 - (3 - i) * 0.14;
        rest[i] = up ? 1 - ease(down / 1.5) : 0;
      }
      if (pump > 3.4) pump = null;
    } else rest.fill(0);
  }
  if (mode === 'fold') {
    let all = true;
    for (let i = 0; i < 4; i++) {
      rest[i] = 1 - ease((since - (3 - i) * 0.75) / 1.5);
      if (rest[i] > 0.001) all = false;
    }
    if (all && since > 4) hopOff();
  }
  const g = grab && mode === 'joke' ? grab : null;
  for (let i = 0; i < 4; i++) {
    if (g) {
      // pulled by hand: every tier takes its share, the top one first
      const want = clamp(g.k * 4 - (3 - i) * 0.55, 0, 1.12);
      vs[i] = 0;
      ks[i] += (want - ks[i]) * (1 - Math.exp(-16 * dt));
      rest[i] = 0;
      continue;
    }
    const slow = (mode === 'joke' && pump !== null && pump > 1.2) || mode === 'fold',
      w = slow ? 70 : 210,
      c = slow ? 15 : 9.5;
    vs[i] += (-w * (ks[i] - rest[i]) - c * vs[i]) * dt;
    ks[i] += vs[i] * dt;
    if (ks[i] < 0) (ks[i] = 0), (vs[i] *= -0.25);
    if (ks[i] > 1.13) (ks[i] = 1.13), (vs[i] *= -0.3);
  }
  if (g) lean += (g.lean - lean) * (1 - Math.exp(-14 * dt)), (vl = 0);
  else {
    vl += (-60 * lean - 3.2 * vl) * dt;
    lean += vl * dt;
  }
  const big = mode === 'ride' ? (open ? 1 : 0) : mode === 'top' ? 1 : mode === 'fold' ? 1 - ease((since - 2.6) / 1.8) : 0;
  size += (mix(SMALL, 1, big) - size) * (1 - Math.exp(-(big ? 4.5 : 9) * dt));
  eve += ((mode === 'ride' ? open / 4 : mode === 'top' ? 1 : 0) - eve) * (1 - Math.exp(-1.2 * dt));
  reach = Math.max(0, reach - dt);
}
function place(dt) {
  const s = (size - SMALL) / (1 - SMALL),
    fy = mix(FOOT + 0.05, 0.05, ease(s * 1.6));
  foot.scale.set(1, Math.max(0.02, 1 - ease(s * 1.6)), 1);
  foot.visible = s < 0.6;
  cake.g.position.y = fy;
  cake.g.scale.setScalar(size);
  cake.pose(ks, lean);
  cake.g.updateMatrixWorld(true);
  // the star stands in the middle, behind them when they are up there
  const st = mix(0.62, 1, s);
  V.set(0, cake.ice, mode === 'joke' || mode === 'off' ? 0 : -0.25 / size).applyMatrix4(cake.top.matrixWorld);
  star.position.copy(V);
  star.scale.setScalar(st);
  star.rotation.order = 'YXZ';
  star.rotation.z = (lean * 10) / 7; // (it leans with the top tier: a share from every tier)
  starCard.rotation.z = Math.sin(t * 1.7) * 0.05;
  for (const j of jumps) {
    j.t += dt;
    const k = clamp(j.t / 0.62, 0, 1);
    if (j.t >= 0 && !j.on) (j.on = 1), sfx.hop();
    j.to === 'top' ? seat(j.q, Q) : Q.set(...HOME[j.q.name]);
    if (j.t >= 0) {
      j.q.g.position.lerpVectors(j.from, Q, ease(k));
      j.q.g.position.y = mix(j.from.y, Q.y, k) + Math.sin(k * Math.PI) * 1.5;
    }
  }
  const busy = jumps.filter(j => j.t < 0.62);
  if (['hop', 'ride', 'top', 'fold'].includes(mode))
    for (const q of [anna, fenna, baby]) {
      if (busy.some(j => j.q === q) || (mode === 'hop' && !jumps.some(j => j.q === q))) continue;
      seat(q, q.g.position);
      // a tier that shoots up throws them a little into the air
      q.air = Math.max(0, (q.air || 0) + (q.va = (q.va || 0) - 16 * dt) * dt);
      const v = vs.reduce((a, b) => a + b, 0);
      if (v > 5 && q.air <= 0) q.va = 2.6 + (q === baby ? 0.9 : 0);
      if (q.air <= 0 && q.va < 0) q.va = 0;
      q.g.position.y += q.air;
    }
  if (!busy.length && mode !== 'hop') jumps = [];
  if (mode === 'joke') {
    anna.pose(reach > 0.9 ? 'up' : 'hold');
    anna.g.position.y = HOME.anna[1] + (reach > 0.95 ? Math.sin(((1.5 - reach) / 0.55) * Math.PI) * 0.45 : 0);
    baby.pose(reach > 0.2 ? 'start' : 'peer');
    baby.g.position.y = HOME.baby[1] + (reach > 1.05 ? Math.sin(((1.5 - reach) / 0.45) * Math.PI) * 0.3 : 0);
    giggled = Math.max(0, giggled - dt);
    bear.g.position.y = HOME.bear[1] + Math.abs(Math.sin(giggled * 18)) * 0.07;
    lolly.children[0].rotation.z = Math.sin(giggled * 24) * 0.04 * giggled;
  } else if (mode === 'top') baby.pose('start');
  for (const [c, x, s2, y] of clouds) (c.position.x = x + Math.sin(t * 0.12 + s2) * 0.5), (c.position.y = y + Math.sin(t * 0.3 + s2 * 2) * 0.08);
  // eyes behind the doors blink, not all at once
  cake.tiers.forEach((q, i) => q.doors.forEach((d, k) => cake.look(i, k, (t * 0.9 + i * 1.7 + k * 2.3) % 4.1 < 0.14 ? 2 : (i * 3 + k) % 4 === 1 ? 1 : 0)));
  key.color.set('#ffdcae').lerp(new THREE.Color('#ffb27a'), eve * 0.7);
  hemi.color.set('#e9f2f0').lerp(new THREE.Color('#b9a6d6'), eve * 0.7);
  skyM.uniforms.eve.value = eve;
  scene.fog.color.set('#f3dccb').lerp(new THREE.Color('#e9a98f'), eve);
}
/* ---- the camera: low and near while they look up at it, then up with them ---- */
const eye = new THREE.Vector3(0, 3.4, 17),
  aim = new THREE.Vector3(0, 1.7, 0);
function shot(dt) {
  const top = star.position.y,
    goal = [0.4, 2.2, 3.95, 5.6, 7.15][open], // (where the top is going, so that the picture sets off with it)
    wide = clamp(1.95 / cam.aspect, 1, 2.6); // further back in a narrow window
  let e, a;
  if (mode === 'joke' || mode === 'off' || mode === 'hop') (e = [0.7, 3.2, 16.6 * wide]), (a = [0.7, 2.2, 0]);
  else if (mode === 'ride' && open < 3) (e = [3.2, 0.9, 21 * wide]), (a = [0, 1.1 + goal * 0.56, 0]);
  else if (mode === 'ride' || mode === 'top') (e = [mode === 'top' ? 2.6 : 3.6, goal + 3.0, 15 * wide]), (a = [0, goal - (mode === 'top' ? 0.5 : 0.7), 0]);
  else (e = [1.5, top * 0.6 + 2.6, 18 * wide]), (a = [0, top * 0.6 + 0.4, 0]);
  const s = 1 - Math.exp(-dt * (mode === 'ride' ? 1.9 : 1.5));
  eye.lerp(V.set(...e), s);
  aim.lerp(V.set(...a), 1 - Math.exp(-dt * 2.4));
  // nobody's head out of the picture, however fast it goes up
  if (mode === 'ride' || mode === 'top') {
    const far = Math.hypot(eye.x, eye.z),
      lift = Math.tan(Math.atan2(top + 2.7 - eye.y, far) - (cam.fov * Math.PI) / 360) * far + eye.y;
    aim.y = Math.max(aim.y, lift);
  }
  cam.position.copy(eye);
  cam.lookAt(aim);
  for (const c of cards) c.rotation.y = Math.atan2(cam.position.x - c.position.x, cam.position.z - c.position.z) * (c.scale.x < 0 ? 1 : 1);
  star.rotation.y = Math.atan2(cam.position.x, cam.position.z);
  const r = 9 + size * 4;
  key.position.set(-7, 12 + top * 0.5, 9);
  key.target.position.set(0, top * 0.45, 0);
  Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 50 });
  key.shadow.camera.updateProjectionMatrix();
}

/* ---- her finger ---- */
const ray = new THREE.Raycaster(),
  P = new THREE.Vector2();
const under = e => {
  const r = cv.getBoundingClientRect();
  P.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
  ray.setFromCamera(P, cam);
  const has = (o, w = true) => ray.intersectObject(o, w).length > 0;
  // (a generous part: round the star and the flat cake, not only on them)
  V.copy(star.position).setY(star.position.y + 0.5).project(cam);
  const near = Math.hypot((V.x - P.x) * cam.aspect, V.y - P.y) < 0.34;
  if (has(bear.g) || has(lolly)) return 'bear';
  if (near || has(cake.g) || (foot.visible && has(foot))) return 'cake';
  return [anna, fenna, baby].find(q => has(q.g)) || null;
};
let press = null;
cv.addEventListener('pointerdown', e => {
  e.preventDefault();
  wake();
  try {
    cv.setPointerCapture(e.pointerId);
  } catch {}
  press = { id: e.pointerId, x: e.clientX, y: e.clientY, on: under(e), k0: ks.reduce((a, b) => a + b, 0) / 4 };
});
cv.addEventListener('pointermove', e => {
  if (!press || press.id !== e.pointerId || press.on !== 'cake' || mode !== 'joke') return;
  const dx = e.clientX - press.x,
    dy = press.y - e.clientY,
    h = cv.clientHeight;
  if (!grab && Math.hypot(dx, dy) < 8) return;
  if (!grab) (pump = null), (grab = {});
  grab.k = clamp(press.k0 + (dy / h) * 2.3, 0, 1.25);
  grab.lean = clamp((-dx / h) * 2.6, -1, 1) * (0.25 + 0.75 * Math.min(1, grab.k * 1.4));
  since = 0;
  const q = Math.floor(grab.k * 12);
  if (q !== grab.q) (grab.q = q), sfx.tick();
});
const let_go = e => {
  if (!press || press.id !== e.pointerId) return;
  if (grab) {
    const k = grab.k;
    grab = null;
    // it snaps shut like a spring, bounces, and wobbles out
    if (k > 0.25) sfx.boing();
    reach = k > 0.5 ? 0.9 : 0;
  } else if (e.type === 'pointerup') {
    if (press.on === 'cake') fwoop();
    else if (press.on === 'bear') mode === 'joke' ? hopOn() : ((giggled = 1), sfx.giggle());
    else if (press.on && mode !== 'joke') fwoop();
    else if (press.on) (giggled = giggled || 0), sfx.hop(), (reach = 0.9);
  }
  press = null;
};
cv.addEventListener('pointerup', let_go);
cv.addEventListener('pointercancel', let_go);

function sizeUp() {
  const w = cv.clientWidth,
    h = cv.clientHeight;
  rd.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  rd.setSize(w, h, false);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
let last = 0,
  running = false;
function tick(dt) {
  const n = Math.max(1, Math.ceil(dt * 240));
  for (let i = 0; i < n; i++) step(dt / n);
  place(dt);
  shot(dt);
  // left alone on top of the flat cake, it goes on by itself (in the game her sister reaches)
  if (mode === 'ride' && since > (open ? 2.6 : 4)) fwoop();
}
export function start() {
  sizeUp();
  addEventListener('resize', sizeUp);
  running = true;
  requestAnimationFrame(function f(n) {
    if (!running) return;
    requestAnimationFrame(f);
    const dt = Math.min(0.05, (n - last) / 1000 || 0);
    last = n;
    tick(dt);
    rd.render(scene, cam);
  });
}
window.__c = { stop: () => (running = false), tick, draw: () => rd.render(scene, cam), fwoop, hopOn, ks, state: () => ({ mode, open, size, lean, top: star.position.y, ks: ks.map(k => +k.toFixed(2)) }), calls: () => rd.info.render,
  // where to put a finger, in the page's pixels
  where: () => Object.fromEntries([['star', star.position.clone().add(new THREE.Vector3(0, 0.6, 0))], ['bear', bear.g.position.clone().add(new THREE.Vector3(-0.7, 1.4, 0))]].map(([n, v]) => (v.project(cam), [n, [((v.x + 1) / 2) * cv.clientWidth, ((1 - v.y) / 2) * cv.clientHeight]]))) };
