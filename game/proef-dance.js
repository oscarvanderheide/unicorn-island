// The dance by night on the court (?set=proef&deel=feest). It begins in the dark with one stamp of the king's foot. Everybody she
// taps lights their own lantern, dances the way only they dance, and brings their own part of the music (proef-band.js), so it is
// built up by her. When all are in, the cook's cake comes; then everything falls silent, one quail says pik, and all of it breaks
// loose at once: the castle itself jumps on the beat. After that it is slow, the lanterns go up into the sky, and she ends it
// herself by going to sit under mama's wing.
import { THREE } from './kit.js';
import { partCard } from './cardfield.js';
import { chapter, soft, mix, clamp } from './proef-kit.js';
import { band, V, hz } from './proef-band.js';
import { VOICES } from './proef-choir.js';
import { fireworks } from './fireworks.js';
import { grownPose } from './figures.js';
import { DOORZ, TALL } from './proef-land.js';
import { TRY } from './proef-cards.js';
import { PEOPLE } from './people.js';
import { PEOPLE2 } from './people2.js';
import { ANIMALS } from './animals.js';
import { CARDS3 } from './cards3.js';
import { KAPITEIN } from './captain.js';
import { LION } from './fair-lion-card.js';
import { FAIRY } from './fair-fairy.js';
import { GIANT_UP } from './giant.js';
import { WITCH_FLYING } from './mamafly.js';
import * as D from './proef-cards5.js';

const BPM = 116,
  ROOT = [36, 33, 41, 43],
  BASS = [[0, 0], [3, 0], [6, 7], [8, 12], [10, 7], [11, 0], [14, 5]],
  HOOK = [[0, 79], [3, 76], [6, 79], [8, 84], [11, 83], [14, 79], [16, 81], [19, 76], [22, 72], [24, 76], [32, 77], [35, 81], [38, 84], [40, 81], [43, 79], [46, 77], [48, 79], [51, 83], [54, 86], [56, 83], [59, 79], [62, 74]],
  MARIMBA = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
const PLAYERS = {
  bom(s, t, v, out) {
    if (s % 4 === 0) V.kick(t, 0.95 * v, out);
    if (s === 62) V.kick(t, 0.6 * v, out);
  },
  klap(s, t, v, out) {
    const k = s % 16;
    if (k === 4 || k === 12) (V.clap(t, 0.7 * v, out), V.clank(t, 0.8 * v, out));
    if (k === 15 || (k === 10 && s > 32)) V.clank(t, 0.55 * v, out, 1.25);
    if (s % 2 === 0) V.hat(t, 0.55 * v, out);
  },
  bas(s, t, v, out) {
    const n = BASS.find(q => q[0] === s % 16);
    if (n) V.bass(hz(ROOT[s >> 4] + n[1]), t, 0.2, 0.95 * v, out);
  },
  zoo: (s, t, v, out) => VOICES.tweeling(s, t, 0.95 * v, out, () => {}),
  bel(s, t, v, out) {
    const n = HOOK.find(q => q[0] === s);
    if (n) (V.bell(hz(n[1]), t, 0.9 * v, out), V.pluck(hz(n[1] - 12), t, 0.35, 0.7 * v, out));
  },
  blub(s, t, v, out) {
    const k = s % 16,
      i = [2, 5, 7, 10, 13].indexOf(k);
    if (i >= 0) V.squeak(hz(MARIMBA[s >> 4][i % 3] + 12), t, 0.55 * v, out);
    VOICES.tante(s, t, 0.7 * v, out, () => {});
  },
  woo(s, t, v, out) {
    if (s % 32 === 0) V.woo(hz(72), hz(79), t, 0.9, 0.9 * v, out);
    if (s % 32 === 16) V.woo(hz(77), hz(72), t, 0.9, 0.9 * v, out);
    if ([12, 14, 28, 44, 46, 60].includes(s)) V.woof(s % 4 ? 480 : 380, t, 0.6 * v, out);
  },
  // the slow end: a music box, and nothing under it but one long chord
  doos(s, t, v, out) {
    const m = [76, 0, 79, 0, 72, 0, 0, 0, 74, 0, 76, 0, 72, 0, 0, 0, 72, 0, 74, 0, 69, 0, 0, 0, 71, 0, 72, 0, 67, 0, 0, 0][(s / 2) | 0];
    if (s % 2 === 0 && m) V.bell(hz(m), t, 0.75 * v, out);
    if (s % 16 === 0) V.chord([[48, 55, 64], [45, 52, 60], [41, 48, 57], [43, 50, 59]][s >> 4].map(hz), t, 1.95, 0.5 * v, out);
  }
};
/** who dances where: their part of the music, their colour, the place of their lantern (cord, how far along it) */
const GROUPS = [
  { name: 'bom', c: '#F28C5C', cord: 0, k: 0.09, at: [-7.2, -5.4], r: 1.8 },
  { name: 'klap', c: '#7FB8D8', cord: 1, k: 0.33, at: [-4.0, -6.4], r: 1.5 },
  { name: 'bas', c: '#8FC97F', cord: 2, k: 0.42, at: [8.4, -4.7], r: 1.8 },
  { name: 'zoo', c: '#F2C65C', cord: 1, k: 0.09, at: [-5.2, -1.9], r: 2.0 },
  { name: 'bel', c: '#F4A6C4', cord: 1, k: 0.6, at: [2.9, -6.3], r: 1.5 },
  { name: 'blub', c: '#9ED9CF', cord: 2, k: 0.14, at: [6.5, -1.2], r: 1.8 },
  { name: 'woo', c: '#C9A6E4', cord: 1, k: 0.86, at: [5.7, -5.8], r: 1.5 }
];
const WINDOWS = [[494, 250, 36, 62], [494, 380, 36, 62], [494, 510, 36, 62], [350, 560, 62, 88], [140, 580, 38, 62], [622, 580, 38, 62], [246, 774, 52, 72], [518, 774, 52, 72]];

export function dance(S, K, L, I) {
  if (I.P.at !== 'feest') return {};
  const { girl, uni, sfx, confetti, root } = S,
    { princess, queen, quails } = I,
    F = fireworks(S),
    B = band(PLAYERS, { bpm: BPM, bars: 4 }),
    mama = S.mama();
  const put = (spec, tall, x, y, z, to = root, res = 1.4) => {
    const m = partCard(spec, tall, res);
    m.position.set(x, y, z);
    m.userData.live = m.userData.walkIn = true;
    to.add(m);
    return m;
  };
  const soften = (() => {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d'),
      q = g.createRadialGradient(32, 32, 2, 32, 32, 32);
    q.addColorStop(0, 'rgba(255,255,255,1)');
    q.addColorStop(0.45, 'rgba(255,255,255,.5)');
    q.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = q;
    g.fillRect(0, 0, 64, 64);
    return new THREE.CanvasTexture(c);
  })();
  const glow = (x, y, z, size, color) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: soften, color, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    s.position.set(x, y, z);
    s.scale.setScalar(size);
    s.userData.live = true;
    s.raycast = () => {};
    root.add(s);
    return s;
  };
  /* ---------------- the cords with the lanterns ---------------- */
  const CORDS = [
    [[-6.2, 7.0, -8.6], [-13.2, 5.6, -0.6], 1.3],
    [[-6.0, 7.0, -8.5], [6.4, 7.0, -8.5], 1.6],
    [[6.6, 7.0, -8.6], [13.6, 5.6, -0.6], 1.3]
  ];
  const on = (c, k) => {
    const [a, b, sag] = CORDS[c];
    return [mix(a[0], b[0], k), mix(a[1], b[1], k) - Math.sin(k * Math.PI) * sag, mix(a[2], b[2], k)];
  };
  for (let c = 0; c < 3; c++) {
    const pts = Array.from({ length: 21 }, (_, i) => new THREE.Vector3(...on(c, i / 20))),
      m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 30, 0.028, 5), new THREE.MeshStandardMaterial({ color: '#e8d9c2', roughness: 0.9 }));
    m.userData.live = m.userData.walkIn = true;
    m.raycast = () => {};
    root.add(m);
  }
  for (const x of [-13.2, 13.6]) put(D.pole, 5.7, x, 0, -0.62);
  for (const g of GROUPS) {
    const [x, y, z] = on(g.cord, g.k);
    g.hang = new THREE.Group();
    g.hang.position.set(x, y, z);
    g.hang.userData.live = true;
    root.add(g.hang);
    g.dark = put(D.lampion(g.c, false), 1.5, 0, -1.42, 0.03, g.hang);
    g.bright = put(D.lampion(g.c, true), 1.5, 0, -1.42, 0.03, g.hang);
    for (const m of [g.dark, g.bright]) m.castShadow = false;
    // (lit, it shines by itself)
    g.bright.traverse(o => {
      if (o.material) o.material = new THREE.MeshBasicMaterial({ map: o.material.map, alphaTest: 0.5, side: THREE.DoubleSide, fog: false });
    });
    g.shine = glow(x, y - 0.85, z + 0.1, 4.2, g.c);
    g.pool = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: soften, color: g.c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
    g.pool.position.set(g.at[0], 0.05, g.at[1]);
    g.pool.scale.set(g.r * 3, 1, g.r * 2.6);
    g.pool.userData.live = g.pool.userData.walkIn = true;
    g.pool.raycast = () => {};
    root.add(g.pool);
    g.k0 = [x, y, z];
    g.lit = 0;
    g.on = false;
    g.who = [];
    g.sway = 0;
  }
  const windows = WINDOWS.map(([x, y, w, h], i) => glow(((x - 380) / 900) * TALL, ((880 - y + h / 2) / 900) * TALL, DOORZ + 0.14, 2.2 + w * 0.01, ['#ffcf80', '#ffb7c9', '#ffe08a'][i % 3]));

  const warm = S.lamp(0, '#ffe2b4', 17, 0.9),
    disco = S.lamp(1, '#ffffff', 9, 1);

  /* ---------------- everybody ---------------- */
  const of = n => GROUPS.find(g => g.name === n),
    folk = (name, spec, show = 0) => K.folk('dans-' + name, spec, { show, bob: 0, sway: 0 }),
    add = (g, f, x, z, move, o = {}) => {
      const q = { f, x, z, move, ph: of(g).who.length * 0.5, y: o.y || 0, a: o.a ?? f.show, b: o.b ?? f.show, big: 0, face: o.face || (x > 0 ? -1 : 1) };
      of(g).who.push(q);
      f.g.visible = true;
      f.thing = false;
      K.put(f, x, z);
      f.onTap = () => {};
      return q;
    };
  for (const f of [I.king, I.neck, I.hut, I.knob]) f.g.visible = false;
  const sn = I.M.snails,
    snailCards = [0, 1].map(i => folk('slak' + i, TRY.snail, i)),
    giant = folk('reus', { ...GIANT_UP, size: 6.6 }),
    lion = folk('leeuw', LION, 2),
    cow = folk('koe', CARDS3.koe),
    captain = folk('kapitein', KAPITEIN),
    oma = folk('oma', PEOPLE.oma),
    harpist = folk('harpist', PEOPLE2.harpist),
    fairy = folk('fee', { ...FAIRY, size: 0.95 }),
    frog = folk('kikker', { ...TRY.frog, size: 0.7 }),
    cook = folk('kok', { ...TRY.cook, size: 1.8 }),
    pups = [0, 1].map(i => folk('hond' + i, TRY.pup, i)),
    witch = folk('heks', { ...WITCH_FLYING, size: 1.9 }),
    owl = folk('uil', { ...ANIMALS.uil, size: 0.8 }, 2);
  add('bom', I.up, -6.7, -4.9, 'stamp', { a: 0, b: 4 });
  add('bom', giant, -8.9, -8.0, 'knees', { a: 0, b: 1 });
  sn.knights.forEach((f, i) => add('klap', f, -4.7 + i * 1.5, -6.6 - i * 0.1, 'flip'));
  snailCards.forEach((f, i) => add('bas', f, 7.7 + i * 1.7, -4.4 - i * 1.5, 'wave', { a: i, b: 1 - i }));
  add('bas', I.M.mattress.jester, 6.3, -3.5, 'flip', { a: 0, b: 1 });
  add('zoo', lion, -5.9, -1.3, 'rock', { a: 2, b: 3 });
  add('zoo', cow, -5.6, -3.2, 'hop', { a: 0, b: 1 });
  add('zoo', captain, -4.0, -3.2, 'rock', { a: 0, b: 2 });
  add('zoo', oma, -4.1, -0.9, 'hop', { a: 0, b: 2 });
  add('bel', harpist, 2.1, -6.9, 'rock', { a: 0, b: 1 });
  add('bel', princess, 3.6, -6.4, 'spin');
  add('bel', fairy, 2.9, -7.0, 'float', { y: 1.9, a: 0, b: 3 });
  add('blub', queen, 6.1, -1.4, 'tub');
  add('blub', frog, 7.9, -0.9, 'hop', { a: 0, b: 1 });
  add('woo', I.M.washing.ghost, 5.6, -6.8, 'float', { y: 0.35 });
  pups.forEach((f, i) => add('woo', f, 4.7 + i * 1.7, -5.2, 'hop', { a: 0, b: 1 }));
  for (const f of [cook, witch, owl]) f.g.visible = false;
  // (the puppies of the beard are the ghost's dogs tonight)
  for (const f of I.M.king.pups || []) f.g.visible = false;
  quails.forEach((f, i) => {
    f.g.visible = true;
    K.put(f, [0.2, -2.3, 2.6][i], [-3.6, -4.4, -4.3][i]);
    f.face = i ? 1 : -1;
  });

  /* ---------------- the cake and the tables ---------------- */
  const cakeG = new THREE.Group();
  cakeG.userData.live = true;
  root.add(cakeG);
  const whole = put(D.cake(false), 2.9, 0, 0, 0, cakeG, 2),
    eaten = put(D.cake(true), 2.9, 0, 0, 0, cakeG, 2);
  eaten.visible = false;
  cakeG.position.set(0, -9, -6.2);
  cakeG.visible = false;
  const slices = [0, 1, 2, 3, 4, 5].map(i => ({ m: put(D.slice(['#F4A6C4', '#9ED9CF', '#FCF8F1'][i % 3]), 0.5, 0, 0, 0), t: 9, to: null }));
  for (const s of slices) s.m.visible = false;
  const feed = q => {
    const s = slices.find(e => e.t >= 1) || slices[0];
    s.t = 0;
    s.to = q;
    s.m.visible = true;
    sfx.fwoop?.();
  };

  /* ---------------- the girls, mama and the baby ---------------- */
  const HOME = [[-0.5, -1.5], [0.75, -1.2], [-2.1, -1.0], [2.9, -1.2]];
  let stage = 'donker', // donker | lagen | allen | stil | alles | zacht | mama | uit
    t = 0,
    first = true,
    since = 0,
    beat = 0,
    was = 0,
    wasHalf = 0,
    light = 0.32,
    all = 0, // (how much of a show it is: the coloured lamps, everybody's jump)
    jump = 0,
    place = [-0.5, -1.5],
    span = 19,
    ly = 1.9,
    lookZ = -3.4,
    cakeT = -1,
    bites = 0,
    copy = 0,
    sleepy = 0,
    under = 0,
    fw = 0;
  const go = s => {
    stage = s;
    t = 0;
    since = 0;
  };
  const wake = g => {
    if (g.on) return;
    g.on = true;
    since = 0;
    if (!B.playing()) B.start();
    B.on(g.name, 1);
    sfx.pop();
    for (const q of g.who) {
      q.f.hopV = 3.2;
      q.big = 1;
    }
    confetti(g.at[0], 1.6, g.at[1], [g.c, '#fcf8f1', '#fff3c4'], 16, S.starGeo, 3);
    for (const f of [girl, K.sis()]) f.hopV = 2.6;
  };
  const show = q => {
    // that one's own big move, and all the others do it after him
    q.big = 1;
    q.f.hopV = 3.6;
    copy = 1.2;
    sfx.giggle();
    confetti(q.f.x, q.f.H * 0.8 + q.y, q.f.z, ['#fcf8f1', '#f2c65c', '#f4a6c4'], 8, S.starGeo, 2);
  };
  const seen = new THREE.Vector3(),
    cam = new THREE.Vector3();
  /** whose card is under the finger: the nearest in the picture, with some room round it */
  const under2 = (cx, cy) => {
    let best = null,
      far = 1;
    const try_ = (f, h, y, r, give) => {
      seen.set(f.x, (f.floatY || 0) + (f.hop || 0) + y + h / 2, f.z);
      root.localToWorld(seen);
      cam.copy(seen).project(S.camera);
      const px = ((cam.x + 1) / 2) * innerWidth,
        py = ((1 - cam.y) / 2) * innerHeight,
        dist = S.camera.position.distanceTo(seen),
        unit = (S.camera.projectionMatrix.elements[5] * innerHeight) / 2 / dist,
        d = Math.max(Math.abs(px - cx) / (Math.max(26, r * unit)), Math.abs(py - cy) / Math.max(26, (h / 2) * unit * 1.1));
      if (d < far) ((far = d), (best = give));
    };
    for (const g of GROUPS) for (const q of g.who) try_(q.f, q.f.H, 0, (q.f.W || q.f.H) / 2, { g, q });
    for (const g of GROUPS) try_({ x: g.hang.position.x, z: g.hang.position.z, floatY: g.hang.position.y - 1.5 }, 1.5, 0, 0.7, { g });
    for (const f of quails) try_(f, f.H, 0, 0.4, { f });
    try_(mama, 2.1, 0, 1.0, { mama });
    try_(uni, 1.1, 0, 0.6, { uni });
    if (cakeG.visible) try_({ x: cakeG.position.x, z: cakeG.position.z, floatY: cakeG.position.y }, 2.9, 0, 1.4, { cake: true });
    return best;
  };
  const toy = {
    name: 'dans',
    mama: true,
    rate: 1.6,
    look: [0.4, -3.4],
    shot: { span: 19, tall: 12, rise: 0.2, ly: 1.9, fx: 1, fz: 1, lag: 1, yaw: 0, fy: 0, dof: 0.05, range: 9, haze: 0.2 },
    touch(d, cx, cy) {
      const h = under2(cx, cy);
      if (stage === 'donker' || stage === 'stil' || stage === 'uit' || stage === 'mama') return true;
      if (stage === 'zacht') {
        if (h?.mama || h?.uni || t > 6) go('mama');
        return true;
      }
      if (h?.g && !h.g.on) wake(h.g);
      else if (h?.q) show(h.q);
      else if (h?.g) ((h.g.sway = 1), sfx.chime(), confetti(...h.g.hang.position.toArray(), [h.g.c, '#fff3c4'], 12, S.starGeo, 2.4));
      else if (h?.cake) bite();
      else if (h?.f) ((h.f.hopV = 3), sfx.peep());
      else if (h?.mama) (sfx.neigh(0.85, 0.6), (mama.hopV = 2));
      else if (h?.uni) (sfx.neigh(1.5, 0.6), (uni.hopV = 3.2));
      else {
        const p = S.groundAt?.(cx, cy);
        if (cy < innerHeight * 0.34 && B.playing()) rocket(cx, cy);
        else if (p) place = [clamp(p.x, -5.4, 5.6), clamp(p.z, -5.6, 0.2)];
      }
      return true;
    },
    step(dt, q) {
      if (q && (q.x || q.y) && ['lagen', 'allen', 'alles'].includes(stage)) place = [clamp(place[0] + q.x * dt * 3.4, -5.4, 5.6), clamp(place[1] + q.y * dt * 3.4, -5.6, 0.2)];
      if (q?.act) for (const f of [girl, K.sis()]) f.hopV = 3;
    }
  };
  const rocket = (cx, cy) => {
    const [o, unit] = F.at((cx / innerWidth) * 2 - 1, 1 - (cy / innerHeight) * 2, 34);
    F.shoot(o, unit * (0.2 + 0.1 * Math.random()), { kind: ['flower', 'star', 'heart', 'willow', 'ring'][fw++ % 5] });
  };
  const bite = () => {
    if (cakeT < 2) return;
    bites++;
    sfx.munch();
    whole.visible = false;
    eaten.visible = true;
    cakeG.rotation.z = 0.1;
    const everyone = GROUPS.flatMap(g => g.who);
    feed(everyone[(bites * 5) % everyone.length]);
    feed({ f: bites % 2 ? girl : K.sis(), y: 0 });
  };

  /* ---------------- how each of them dances: b beats since the start, `k` how much he is in it ---------------- */
  const moves = {
    stamp: (q, b, k) => ((q.lean = Math.sin(b * Math.PI) * 0.13 * k), (q.hopY = Math.max(0, Math.sin((b % 1) * Math.PI * 2)) * 0.22 * k)),
    knees: (q, b, k) => ((q.hopY = -0.35 * Math.abs(Math.sin(b * Math.PI)) * k), (q.lean = Math.sin((b * Math.PI) / 2) * 0.05 * k)),
    flip: (q, b, k) => ((q.turn = Math.floor(b / 2) % 2 ? -1 : 1), (q.hopY = Math.abs(Math.sin(b * Math.PI)) * 0.26 * k), (q.lean = (Math.floor(b) % 2 ? 0.12 : -0.12) * k)),
    wave: (q, b, k) => ((q.lean = Math.sin(b * Math.PI + q.ph * 3) * 0.16 * k), (q.dx = Math.sin((b * Math.PI) / 2) * 0.45 * k)),
    rock: (q, b, k) => ((q.lean = Math.sin(b * Math.PI + q.ph) * 0.12 * k), (q.hopY = Math.abs(Math.sin(b * Math.PI)) * 0.12 * k)),
    hop: (q, b, k) => ((q.hopY = Math.abs(Math.sin((b + q.ph) * Math.PI)) * 0.42 * k), (q.lean = Math.sin(b * Math.PI) * 0.08 * k)),
    spin: (q, b, k) => ((q.turn = Math.floor(b * 2) % 8 < 4 && Math.floor(b * 2) % 2 ? -1 : 1), (q.hopY = Math.abs(Math.sin(b * Math.PI)) * 0.2 * k), (q.dx = Math.sin((b * Math.PI) / 4) * 0.5 * k)),
    float: (q, b, k) => ((q.hopY = (0.3 + 0.3 * Math.sin((b * Math.PI) / 2)) * k), (q.dx = Math.cos((b * Math.PI) / 4) * 0.5 * k), (q.lean = Math.sin((b * Math.PI) / 2) * 0.16 * k)),
    tub: (q, b, k) => ((q.dx = (Math.floor(b / 2) % 2 ? 0.35 : -0.35) * soft(0, 0.5, (b / 2) % 1) * 2 * k - 0.0), (q.lean = Math.sin(b * Math.PI) * 0.09 * k), (q.hopY = Math.abs(Math.sin(b * Math.PI)) * 0.1 * k))
  };
  const everyone = dt => {
    const frozen = stage === 'stil',
      slow = ['zacht', 'mama', 'uit'].includes(stage);
    copy = Math.max(0, copy - dt);
    GROUPS.forEach((g, gi) => {
      const k = g.on ? (slow ? 0.35 : 1) : 0,
        b = slow ? beat / 2 : beat;
      for (const q of g.who) {
        const f = q.f;
        q.big = Math.max(0, q.big - dt * 0.9);
        if (!frozen) {
          q.lean = q.hopY = q.dx = 0;
          q.turn = 1;
          moves[q.move](q, b, k);
          // (not in it yet: he stands there and taps along a little once there is music, and looks at her)
          if (!g.on && B.playing()) q.lean = Math.sin(beat * Math.PI) * 0.03;
          if (all > 0.5 && !slow) q.hopY += Math.abs(Math.sin(beat * Math.PI)) * 0.35;
        }
        q.x0 = (q.x0 ?? 0) + ((q.dx || 0) - (q.x0 ?? 0)) * Math.min(1, dt * 7);
        f.x = q.x + q.x0;
        f.z = q.z;
        f.floatY = q.y + Math.max(q.f === giant ? -0.6 : 0, q.hopY || 0) + (frozen ? 0.0 : 0);
        f.lean = (q.lean || 0) + (frozen ? 0.16 * (gi % 2 ? 1 : -1) : 0);
        f.face = q.face * (q.turn || 1);
        f.show = frozen ? q.b : g.on ? (q.big > 0 || Math.floor(b * (q.a === q.b ? 1 : 1)) % 2 ? q.b : q.a) : q.a;
        // (the ghost in another cloth every bar)
        if (q.f === I.M.washing.ghost) f.show = 1 + (Math.floor(b / 4) % 4);
        if (q.f === I.up) f.show = g.on ? [0, 4][Math.floor(b) % 2] : 0;
        if (copy > 0 && copy < 1.1 && K.at(1.1 - ((q.ph + gi * 0.1) % 0.6), 1.1 - copy, dt)) f.hopV = 3.2;
      }
    });
    // the girls: they floss once there is enough to floss to
    const z = K.sis(),
      n = GROUPS.filter(g => g.on).length;
    [[girl, 0], [z, 1.25]].forEach(([f, dx], i) => {
      if (under > 0) return;
      const gx = place[0] + dx,
        gz = place[1] + (i ? 0.3 : 0);
      if (Math.hypot(f.x - gx, f.z - gz) > 0.12) {
        if (f.poseName) f.poseName = null;
        f.flossT = 0;
        f.view = 'side';
        K.go(f, gx, gz, dt, 3.1);
      } else {
        K.walks(f, false);
        f.toMusic = true;
        if (frozen) {
          f.flossT = 0;
          f.poseName = 'up';
          f.lean = i ? 0.14 : -0.14;
        } else if (slow) {
          f.flossT = 0;
          f.poseName = null;
          f.view = 'front';
          f.lean = Math.sin(beat * Math.PI * 0.5 + i) * 0.07;
        } else {
          f.lean = 0;
          if (n >= 3 && Math.floor(beat / 16) % 2 === i % 1) {
            if (f.poseName === 'up') f.poseName = null;
            f.flossT = Math.max(f.flossT || 0, 0.4);
          } else if (n) {
            f.flossT = 0;
            f.poseName = Math.floor(beat + i) % 2 ? 'up' : null;
            f.view = 'front';
            if (Math.floor(beat) !== Math.floor(was) && Math.floor(beat + i) % 2) f.hopV = 2.3;
          } else {
            f.poseName = null;
            f.view = 'front';
          }
        }
      }
    });
    // the baby turns round and round, mama steps from side to side
    mama.keep = mama.g.visible = mama.busy = uni.busy = true;
    mama.x = HOME[3][0] + (slow || frozen ? 0 : Math.sin((beat * Math.PI) / 4) * 0.35 * Math.min(1, n));
    mama.z = HOME[3][1];
    mama.view = 'side';
    mama.face = -1;
    mama.lean = frozen ? 0 : Math.sin((beat * Math.PI) / 2) * 0.06 * Math.min(1, n);
    mama.act = under > 0.4 ? () => mama.setFrame(grownPose(Math.floor(K.time() / 1.6) % 2 ? 'nuzzle' : 'nuzzle2'), 'side') : null;
    if (under <= 0) {
      uni.x = HOME[2][0];
      uni.z = HOME[2][1];
      uni.view = 'side';
      uni.face = n && !slow && !frozen && Math.floor(beat / 2) % 2 ? -1 : 1;
      if (n && !slow && !frozen && Math.floor(beat) !== Math.floor(was) && Math.floor(beat) % 2 === 0) uni.hopV = 2.5;
    }
  };
  const lights = dt => {
    const slow = ['zacht', 'mama', 'uit'].includes(stage),
      dark = stage === 'stil',
      pulse = B.playing() && !slow ? Math.max(0, 1 - (beat % 1) * 2.2) : 0;
    GROUPS.forEach((g, i) => {
      const want = dark ? 0 : g.on ? 1 : 0;
      g.lit += (want - g.lit) * Math.min(1, dt * (dark ? 14 : 5));
      g.bright.visible = g.lit > 0.4;
      g.dark.visible = !g.bright.visible;
      g.sway = Math.max(0, g.sway - dt * 0.5);
      // who is next swings its lantern
      const next = ['lagen'].includes(stage) && !g.on && GROUPS.find(q => !q.on) === g && since > 2.6;
      g.hang.rotation.z = Math.sin(K.time() * (next ? 7 : 1.3) + i) * (next ? 0.2 : 0.035) + Math.sin(K.time() * 9) * 0.3 * g.sway;
      if (next && K.every(1.1, since, dt)) for (const q of g.who.slice(0, 1)) ((q.f.hopV = 2.4), i === 0 && sfx.thud(0.8));
      // up into the sky at the end, one after the other
      if (slow || stage === 'uit') {
        g.up = (g.up || 0) + dt * soft(0.6 + i * 0.7, 2.6 + i * 0.7, stage === 'zacht' ? t : 99) * 0.75;
        g.hang.position.set(g.k0[0] + Math.sin(K.time() * 0.5 + i) * 0.5 * Math.min(1, g.up), g.k0[1] + g.up, g.k0[2]);
      }
      g.shine.position.set(g.hang.position.x, g.hang.position.y - 0.85, g.hang.position.z + 0.1);
      g.shine.material.opacity = g.lit * (slow ? 0.42 : 0.24 + 0.2 * pulse);
      const others = all > 0.5 && !slow ? 0.35 + 0.65 * (Math.floor(beat + i) % 2) : 1;
      g.pool.material.opacity = g.lit * (slow ? 0.14 : 0.42 + 0.3 * pulse) * others;
      g.pool.scale.set(g.r * (3 + 0.5 * pulse), 1, g.r * (2.6 + 0.4 * pulse));
    });
    const n = GROUPS.filter(g => g.on).length;
    windows.forEach((w, i) => {
      const lit = dark ? 0 : clamp(n * 1.2 - i, 0, 1) * (slow ? 0.4 : 0.62 + 0.3 * pulse * (Math.floor(beat + i) % 2));
      w.material.opacity += (lit - w.material.opacity) * Math.min(1, dt * 9);
    });
    // the castle jumps, right on the beat
    const j = jump * Math.max(0, Math.sin((beat % 1) * Math.PI));
    L.bounce(j * 0.9, all);
  };
  const cakes = dt => {
    if (cakeT >= 0) {
      cakeT += dt;
      cakeG.visible = true;
      // carried in by the cook, over his head, and put down with a wobble
      const k = soft(0, 1.9, cakeT),
        x = mix(-14, 0, k);
      cakeG.position.set(x, cakeT < 1.9 ? 1.75 + Math.abs(Math.sin(cakeT * 9)) * 0.12 : mix(1.75, 0, soft(1.9, 2.3, cakeT)), -6.2);
      if (K.at(2.28, cakeT, dt)) (sfx.thud(1), confetti(0, 0.3, -6, ['#fcf8f1', '#f4a6c4', '#9ed9cf'], 20, S.bitGeo, 3));
      cakeG.rotation.z += ((cakeT < 1.9 ? Math.sin(cakeT * 8) * 0.12 : Math.exp(-(cakeT - 2.3) * 1.6) * Math.sin(cakeT * 13) * 0.16) - cakeG.rotation.z) * Math.min(1, dt * 12);
      cook.g.visible = true;
      K.put(cook, cakeT < 2.4 ? x - 0.05 : mix(0, -1.9, soft(2.4, 3.4, cakeT)), -6.35);
      cook.floatY = undefined;
      cook.goes = cakeT < 3.4;
      cook.face = 1;
      cook.lean = B.playing() && cakeT > 3.4 && stage !== 'stil' ? Math.sin(beat * Math.PI) * 0.1 : 0;
    }
    for (const s of slices) {
      if (s.t >= 1) continue;
      s.t += dt * 1.25;
      const [ax, ay, az] = [cakeG.position.x + 0.9, 2.2, -6],
        [bx, by, bz] = [s.to.f.x, (s.to.f.floatY || 0) + s.to.f.H * 0.62, s.to.f.z + 0.15],
        k = Math.min(1, s.t);
      s.m.position.set(mix(ax, bx, k), mix(ay, by, k) + Math.sin(k * Math.PI) * 2.0, mix(az, bz, k));
      s.m.rotation.z = Math.sin(s.t * 9) * 0.5;
      if (s.t >= 1) {
        s.m.visible = false;
        sfx.munch();
        s.to.f.hopV = 2.6;
        confetti(bx, by, bz, ['#f6d9a8', '#f4a6c4', '#fcf8f1'], 7, S.bitGeo, 1.4);
      }
    }
  };
  const flyers = dt => {
    // the witch and the owl go round over the court from the moment the animals sing
    const up = of('zoo').on && !['mama', 'uit'].includes(stage);
    for (const [f, r, sp, y, ph] of [[witch, 9.5, 0.36, 7.4, 0], [owl, 7.5, 0.5, 6.4, 2.4]]) {
      f.in = clamp((f.in || 0) + (up ? dt : -dt) * 0.4, 0, 1);
      f.g.visible = f.in > 0.01;
      const a = K.time() * sp + ph;
      K.put(f, Math.sin(a) * r + (1 - f.in) * 16 * Math.sign(Math.cos(a) || 1), -4.6 + Math.cos(a * 2) * 0.9);
      f.floatY = y + Math.sin(a * 3) * 0.5;
      f.face = Math.cos(a) > 0 ? 1 : -1;
      f.lean = 0.08 * Math.sin(a * 3);
    }
  };
  return {
    debug: { go, wake, all: () => GROUPS.forEach(wake), bite },
    info: () => ({ dans: stage, t: +t.toFixed(1), in: GROUPS.filter(g => g.on).map(g => g.name).join(), beat: +beat.toFixed(1) }),
    step(dt) {
      if (first) {
        first = false;
        for (const g of GROUPS) for (const q of g.who) q.f.solid = null;
        K.put(uni, ...HOME[2]);
        K.put(girl, ...HOME[0]);
        K.put(K.sister(...HOME[1]), ...HOME[1]);
        L.grow(1);
        L.openDoor(true);
        K.buttons(false);
        S.play(toy);
        S.cut?.('on the court, by night');
        const at = new URLSearchParams(location.search).get('vanaf');
        if (at === 'stil' || at === 'zacht') {
          GROUPS.forEach(wake);
          cakeT = 0;
          go(at === 'stil' ? 'allen' : 'alles');
          t = at === 'stil' ? 24 : 26;
        }
      }
      if (!S.playing() && stage !== 'weg') S.play(toy);
      t += dt;
      since += dt;
      was = beat;
      wasHalf = beat * 2;
      beat = B.playing() ? B.beat() : beat;
      void wasHalf;
      S.sunset(1);
      const lightWant = { donker: 0.06, lagen: 0.08 + 0.035 * GROUPS.filter(g => g.on).length, allen: 0.34, stil: 0.02, alles: 0.42, zacht: 0.16, mama: 0.16, uit: 0.14 }[stage] ?? 0.2;
      light += (lightWant - light) * Math.min(1, dt * (stage === 'stil' || stage === 'alles' ? 8 : 1.6));
      S.gala(light);
      if (stage === 'donker') {
        // everybody stands there and is still; the king's foot
        if (K.at(2.2, t, dt) || K.at(3.3, t, dt)) {
          I.up.hopV = 2.4;
          setTimeout(() => sfx.thud(1.2), 230);
        }
        if (t > 4.4) go('lagen');
      } else if (stage === 'lagen') {
        const left = GROUPS.filter(g => !g.on);
        // (nobody is tapped for a while: then the next one cannot wait any longer)
        if (left.length && since > (left.length === 7 ? 11 : 8)) wake(left[0]);
        if (!left.length && since > 4) (go('allen'), (cakeT = 0), sfx.cheer());
      } else if (stage === 'allen') {
        if (t > 25 && beat % 16 > 15.2) {
          go('stil');
          B.stop(0.05);
        }
      } else if (stage === 'stil') {
        const q = quails[0];
        if (K.at(1.9, t, dt)) (q.hopV = 1.5), sfx.peep();
        if (K.at(3.1, t, dt)) (q.hopV = 1.5), sfx.peep();
        q.face = t > 2.6 ? 1 : -1;
        if (t > 4.3) {
          go('alles');
          B.start();
          for (const g of GROUPS) B.on(g.name, 1);
          sfx.boom();
          sfx.cheer();
          jump = 1;
          for (const [x, y] of [[-0.55, 0.62], [0.5, 0.7], [0.02, 0.82]]) rocket(((x + 1) / 2) * innerWidth, ((1 - y) / 2) * innerHeight);
        }
      } else if (stage === 'alles') {
        all = Math.min(1, all + dt * 2);
        if (K.every(1.15, t, dt) && t < 25) {
          const x = [-0.7, 0.55, -0.35, 0.75, 0.12, -0.55, 0.35][fw % 7],
            y = [0.55, 0.72, 0.84, 0.5, 0.9, 0.78, 0.62][fw % 7];
          rocket(((x + 1) / 2) * innerWidth, ((1 - y) / 2) * innerHeight);
        }
        if (K.every(0.52 * 4, t, dt)) confetti(Math.sin(t * 3) * 8, 7, -4, ['#f2c65c', '#e9849f', '#9ed9cf', '#7fb8d8', '#fcf8f1'], 26, S.bitGeo, 3.5);
        if (t > 30) {
          go('zacht');
          B.stop(1.4);
          setTimeout(() => {
            if (stage !== 'zacht' && stage !== 'mama') return;
            for (const g of GROUPS) B.on(g.name, 0);
            B.on('doos', 1);
            B.start();
          }, 1700);
        }
      } else if (stage === 'zacht') {
        all = Math.max(0, all - dt);
        jump = Math.max(0, jump - dt * 0.7);
        // a yawn, and it goes round
        if (t > 6 && t < 12 && K.every(1.5, t, dt)) ((sleepy = (sleepy + 1) % 4), sfx.yawn?.());
        if (K.at(8, t, dt)) sfx.neigh(0.8, 0.5);
        if (t > 14) go('mama');
      } else if (stage === 'mama' || stage === 'uit') {
        // to mama: they go and sit under her wing, the baby with them
        jump = all = 0;
        under = Math.min(1, under + dt * 0.5);
        const z = K.sis(),
          spots = [[girl, mama.x - 0.62, mama.z + 0.3], [z, mama.x + 0.42, mama.z + 0.34]];
        for (const [f, x, zz] of spots) {
          f.flossT = 0;
          if (f.poseName !== 'sit' && f.poseName) f.poseName = null;
          if (f.sat || K.go(f, x, zz, dt, 1.9)) {
            f.sat = true;
            f.poseName = 'sit';
            f.view = 'front';
            f.lean = f === girl ? 0.08 : -0.06;
          }
        }
        if (K.go(uni, mama.x - 1.55, mama.z + 0.36, dt, 1.7)) K.stand(uni, 'side', 1);
        if (stage === 'mama' && t > 8.5) {
          go('uit');
          B.stop(2.5);
        }
        if (stage === 'uit' && t > 1.6) {
          stage = 'weg';
          for (const [f] of spots) ((f.sat = false), (f.poseName = null), (f.lean = 0), (f.toMusic = false));
          mama.act = null;
          chapter(S, 'thuis');
          return;
        }
      }
      if (stage === 'weg') return;
      everyone(dt);
      lights(dt);
      cakes(dt);
      flyers(dt);
      F.step(dt);
    for (const f of I.M.king.pups || []) f.g.visible = false;
      // one warm lamp over the middle; the other follows the beat from colour to colour
      const busy = ['lagen', 'allen', 'alles'].includes(stage) && B.playing();
      const end = under > 0 ? soft(0, 1, under) : 0;
      warm.position.set(mix(0.4, mama.x - 0.4, end), mix(4.4, 2.6, end), mix(-0.6, 1.9, end));
      warm.intensity = { donker: 5, stil: 0.5, mama: 7, uit: 7, zacht: 8 }[stage] ?? 9 + 0.6 * GROUPS.filter(g => g.on).length;
      const g = GROUPS[Math.floor(beat / 2) % GROUPS.length];
      disco.color = g.c;
      disco.position.set(g.at[0], 2.6, g.at[1] + 1.8);
      disco.intensity = busy && g.on ? 9 * (1 - 0.6 * ((beat / 2) % 1)) : 0;
      // the picture: the court; further back when the castle itself dances; close at the end
      const wide = { alles: t < 14 ? [33, 5.8, -5] : [20, 2.1, -3.4], zacht: [21, 2.8, -3.6], mama: [9, 1.15, -1.0], uit: [9, 1.15, -1.0], donker: [18, 1.8, -3.4], stil: [15, 1.4, -3.4] }[stage] || [19.5, 2.0, -3.4],
        sp = Math.min(1, dt * (stage === 'alles' && t < 3 ? 1.8 : 0.8));
      span += (wide[0] - span) * sp;
      ly += (wide[1] - ly) * sp;
      lookZ += (wide[2] - lookZ) * sp;
      toy.look = [stage === 'mama' || stage === 'uit' ? mix(0.4, mama.x - 0.5, soft(0, 3, t)) : 0.4, lookZ];
      Object.assign(toy.shot, { span, ly });
      if (stage === 'mama' && t < dt * 1.5) under = 0.01;
    }
  };
}
