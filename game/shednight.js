// The night in the shed (docs/islands/wei.md, "The story here"): the first time she comes out of the waterfall with the egg,
// the mountain is not for today.
//   the mountain on the last stones before the waterfall the film bars slide in, bit by bit, while she still walks on. Out in
//                the open it is a film: the whole mountain in the sun, slowly up to the nest, and in one move back to her
//   the storm    the same film goes on: single drops, more and more, till it pours and is dark. Her sister comes running, and
//                both stand shivering, close by. The lamb she brought home comes running to them out of the waterfall and
//                thinks of the shed
//   the way back she walks it herself: the lamb trots ahead and waits, her sister in front. She may climb
//                the mountain in the rain first: the two wait below, and up at the nest the egg does not go in (hatch.js notNow)
//   the night    at the shed's doors: the girls lie down in the straw inside, their heads on the cow, the egg and the lamb with
//                them, and sleep. It rains on until the picture is dark
//   the morning  a paper sun comes up out of the sea behind the shed and everybody walks out. A large rainbow draws itself over
//                the sea to behind the mountain. The girls hug the lamb in turns, that came for them in the
//                rain; and then they think of the mountain's top. The rainbow stands there some minutes longer
// S.gear.storm: nothing yet, 'dark' (from the first film to the morning), 'done'. Everything here follows from it, frame by
// frame, so a game opened again in the middle goes on where it was. A film that is broken off is played again.
import { THREE, paper, card, circlePts, sunPts, whiteEdge } from './kit.js';
import { E, C, P, S as SM, piece, ink } from './cut.js';
import { come, home, mine } from './sister.js';
import { KID } from './kids.js';
import { bubbleOver, bubbleOverTwo } from './bubble.js';
import { go } from './farm-jokes.js';
import { paperBow } from './bow.js';

const ease = k => k * k * (3 - 2 * k),
  part = (t, a, b) => ease(Math.max(0, Math.min(1, (t - a) / (b - a)))),
  LIG = 20;

/** the shed with its doors open and warm light inside */
export const SHED_THOUGHT = {
  w: 200,
  h: 176,
  draw(g) {
    piece(
      g,
      '#C4634C',
      P([
        [24, 76],
        [100, 26],
        [176, 76],
        [176, 166],
        [24, 166]
      ])
    );
    for (const s of [-1, 1])
      piece(
        g,
        '#8D4636',
        P([
          [100, 8],
          [100 + s * 92, 70],
          [100 + s * 84, 86],
          [100, 28]
        ]),
        0.7
      );
    piece(
      g,
      '#F4ECDC',
      P([
        [44, 76],
        [156, 76],
        [156, 166],
        [44, 166]
      ]),
      0.4
    );
    piece(
      g,
      '#FFD98A',
      P([
        [52, 84],
        [148, 84],
        [148, 166],
        [52, 166]
      ]),
      0.3
    );
    ink(g, '#FFEFC0', E(100, 112, 34, 28));
    piece(
      g,
      '#DCB95E',
      SM([
        [54, 166],
        [58, 146],
        [80, 138],
        [104, 143],
        [128, 137],
        [144, 148],
        [147, 166]
      ]),
      0.5
    );
    // (the lantern on its cord)
    piece(
      g,
      '#4B4450',
      P([
        [97, 78],
        [103, 78],
        [103, 96],
        [97, 96]
      ]),
      0.3
    );
    piece(
      g,
      '#4B4450',
      P([
        [88, 95],
        [112, 95],
        [109, 118],
        [91, 118]
      ]),
      0.4
    );
    ink(
      g,
      '#FFB84D',
      P([
        [93, 99],
        [107, 99],
        [105, 114],
        [95, 114]
      ])
    );
  }
};
/** the mountain's top with the nest on it, golden light round it */
export const TOP_THOUGHT = {
  w: 200,
  h: 196,
  draw(g) {
    // (its light goes straight up into the sky, as it does on the island)
    piece(
      g,
      '#FFE08A',
      P([
        [88, 4],
        [112, 4],
        [122, 60],
        [78, 60]
      ]),
      0.2
    );
    // (one rock with uneven shoulders, a tree on the low one: steps of the same width looked like a cake)
    piece(
      g,
      '#7F739E',
      P([
        [118, 96],
        [150, 84],
        [176, 100],
        [194, 192],
        [96, 192]
      ]),
      0.5
    );
    piece(
      g,
      '#7FA05A',
      SM([
        [116, 92],
        [150, 78],
        [180, 94],
        [182, 106],
        [158, 98],
        [140, 106],
        [118, 102]
      ]),
      0.4
    );
    piece(
      g,
      '#9C90B8',
      P([
        [70, 66],
        [128, 66],
        [136, 120],
        [146, 192],
        [44, 192],
        [60, 122]
      ]),
      0.6
    );
    piece(
      g,
      '#7A5A3E',
      P([
        [30, 112],
        [36, 112],
        [37, 146],
        [29, 146]
      ]),
      0.4
    );
    piece(
      g,
      '#5F8550',
      SM([
        [6, 114],
        [16, 98],
        [34, 92],
        [52, 98],
        [60, 114],
        [34, 118]
      ]),
      0.5
    );
    piece(
      g,
      '#8C80A8',
      P([
        [8, 146],
        [66, 142],
        [78, 192],
        [4, 192]
      ]),
      0.5
    );
    piece(
      g,
      '#7FA05A',
      SM([
        [2, 142],
        [36, 134],
        [70, 138],
        [72, 150],
        [50, 152],
        [30, 148],
        [4, 154]
      ]),
      0.4
    );
    for (const [x1, y1, x2, y2] of [
      [74, 104, 104, 100],
      [92, 142, 134, 148],
      [84, 172, 112, 168]
    ])
      ink(g, '#7F739E', C(x1, y1, x2, y2, 2.4, 1.4));
    piece(
      g,
      '#7FA05A',
      SM([
        [62, 64],
        [80, 56],
        [120, 56],
        [136, 64],
        [130, 78],
        [112, 72],
        [96, 82],
        [82, 72],
        [66, 78]
      ]),
      0.5
    );
    piece(
      g,
      '#9A6A34',
      SM([
        [72, 40],
        [128, 40],
        [122, 62],
        [100, 68],
        [78, 62]
      ]),
      0.6
    );
    piece(g, '#D3A45C', C(73, 44, 127, 44, 5, 5), 0.4);
  }
};

/** o: { set, lamb (its toy), bleat, shed (shed.js), abed (bedtime.js), first (is it the egg's story), ready (is the lamb home),
 *  way (gorge.js hopWay), fall (the waterfall's x), eastPicture, lookWest (eastcam.js now, west), mid (x => the gorge's middle line), nest ([x, y, z]) }, all in the set's measure */
export function shedNight(S, o) {
  const { girl, sfx } = S,
    lam = o.lamb.f,
    [OX, OZ] = S.at([0, 0]),
    [FX, FZ] = o.shed.front,
    W = ([x, z]) => [x + OX, z + OZ],
    dark = () => S.gear.storm === 'dark' && o.first(),
    think = bubbleOver(S, 'lam-denkt-schuur', SHED_THOUGHT, 0, 1.15),
    herself = bubbleOver(S, 'zij-denkt-schuur', SHED_THOUGHT, 0, 1.0),
    both = bubbleOverTwo(S, 'samen-denken-top', TOP_THOUGHT, 0, 1.55);
  const lamWith = lam.with;
  let film = null,
    t = 0,
    beats = [],
    out = false, // (the lamb is with her now)
    waited = 0,
    called = false,
    bars = 0,
    hugging = 0, // (which drawing the lamb has while it is hugged)
    slept = 0;

  /* ---------------- the way back ---------------- */
  // out of the basin, stone by stone through the gorge, over the lane and through the pasture's gate to the shed's doors
  const ROUTE = [
      [57.0, -0.8],
      [54.4, -0.9],
      ...[...o.way.stones].reverse().map(q => [q.x, q.z]),
      [36.4, 0.1],
      [33.4, -1.0],
      [31.8, -1.7],
      [31.8, -3.2],
      [33.8, -6.9],
      [36.3, -7.3]
    ].map(W),
    FAR = [0];
  for (let i = 1; i < ROUTE.length; i++)
    FAR.push(FAR[i - 1] + Math.hypot(ROUTE[i][0] - ROUTE[i - 1][0], ROUTE[i][1] - ROUTE[i - 1][1]));
  const END = FAR[FAR.length - 1],
    at = s => {
      s = Math.max(0, Math.min(END, s));
      const i = Math.max(
          1,
          FAR.findIndex(f => f >= s - 1e-6)
        ),
        k = (s - FAR[i - 1]) / (FAR[i] - FAR[i - 1]);
      return [0, 1].map(c => ROUTE[i - 1][c] + (ROUTE[i][c] - ROUTE[i - 1][c]) * k);
    },
    along = f => {
      let best = { d: 1e9, s: 0 };
      for (let i = 1; i < ROUTE.length; i++) {
        const [ax, az] = ROUTE[i - 1],
          dx = ROUTE[i][0] - ax,
          dz = ROUTE[i][1] - az,
          l = FAR[i] - FAR[i - 1],
          k = Math.max(0, Math.min(1, ((f.x - ax) * dx + (f.z - az) * dz) / (l * l))),
          d = Math.hypot(f.x - ax - dx * k, f.z - az - dz * k);
        if (d < best.d) best = { d, s: FAR[i - 1] + l * k };
      }
      return best;
    };
  let lamS = 0,
    waits = false;
  const FOOT = [W([56.8, -3.7]), W([58.2, -3.8])];
  // over the stones the lamb leaps: from the middle of one to the middle of the next, a moment on each, and never anywhere between
  // two of them. PADS: how far along the way the stones are, with the bank before the first and after the last
  const N = o.way.stones.length,
    PADS = [FAR[2] - 1.3, ...FAR.slice(2, 2 + N), FAR[1 + N] + 1.3];
  let leap = null;
  /** from pad to pad: `long` in the air, `rest` on the stone */
  const jump = (from, to, long, rest) => {
    leap = { a: [lam.x, lam.z], b: at(PADS[to]), to, t: 0, long, rest };
    lam.face = Math.sign(leap.b[0] - lam.x) || lam.face;
  };
  /** true: it has landed, and stood there a moment */
  const leaping = dt => {
    leap.t += dt;
    const { a, b, to, long, rest } = leap,
      u = Math.min(1, leap.t / long),
      was = (leap.t - dt) / long;
    [lam.x, lam.z] = a.map((v, i) => v + (b[i] - v) * u);
    lam.lift = 0.38 * 4 * u * (1 - u);
    // (its nose up as it goes, down as it lands)
    lam.lean = u < 1 ? -lam.face * 0.28 * Math.cos(u * Math.PI) * Math.min(1, u * 6, (1 - u) * 6) : 0;
    lam.walking = u < 1;
    if (was < 1 && u >= 1) {
      lam.hop = lam.hopV = 0;
      if (to > 0 && to <= N) o.way.land(N - to);
    }
    if (leap.t < long + rest) return false;
    leap = null;
    return true;
  };
  /** the lamb over the stones to about lamS; false: it is on land, and goes there on foot */
  const overStones = dt => {
    if (leap) return (leaping(dt), true);
    const last = PADS.length - 1,
      s = along(lam).s;
    if ((s <= PADS[0] + 0.12 && lamS <= PADS[0] + 0.5) || (s >= PADS[last] - 0.12 && lamS >= PADS[last] - 0.5))
      return false;
    const i = PADS.reduce((b, p, j) => (Math.abs(p - s) < Math.abs(PADS[b] - s) ? j : b), 0),
      [x, z] = at(PADS[i]);
    // (to the bank's edge first, or onto the stone it stands beside)
    if (Math.hypot(x - lam.x, z - lam.z) > 0.12) {
      go(S, lam, x, z, 2.7, dt);
      if (i === 0 || i === last) {
        if (!(lam.hop > 0)) lam.hopV = 1.3;
      }
      lam.lift = 0;
      return true;
    }
    const to = lamS > PADS[i] + 0.5 ? i + 1 : lamS < PADS[i] - 0.5 ? i - 1 : i;
    if (to === i || to < 0 || to > last) return false;
    jump(i, to, 0.3, 0.06);
    return true;
  };
  /** where on the way somebody who waits stands: on a stone, not between two */
  const stand = s =>
    s > PADS[0] && s < PADS[PADS.length - 1] ? PADS.reduce((b, p) => (Math.abs(p - s) < Math.abs(b - s) ? p : b)) : s;
  const lead = dt => {
    const her = along(girl),
      near = Math.hypot(girl.x - lam.x, girl.z - lam.z),
      up = (girl.y || 0) > 1,
      // (up on the mountain: the lamb and her sister come back to its foot and wait there)
      want = up ? 0 : her.d < 6 ? Math.min(END - 1.35, her.s + 2.0) : lamS;
    // (it does not run off: too far ahead it stands and looks round at her)
    if (lamS < want - 0.05 && near < 6) lamS = Math.min(want, lamS + 3 * dt);
    // (back along the way first, then beside the first wall's foot, where she sees them from above)
    if (up) lamS = Math.max(0, lamS - 2.4 * dt);
    waits = up && lamS === 0;
    if (overStones(dt)) {
      waited = 0;
      called = false;
      return;
    }
    const [x, z] = waits ? FOOT[0] : at(stand(lamS));
    if (Math.hypot(x - lam.x, z - lam.z) > 0.12) {
      go(S, lam, x, z, 2.7, dt);
      if (!(lam.hop > 0)) lam.hopV = 1.3;
      waited = 0;
      called = false;
    } else {
      lam.walking = false;
      if (waited > 0.6 && Math.abs(girl.x - lam.x) > 0.2) lam.face = Math.sign(girl.x - lam.x);
      waited += dt;
      // (once, if she dawdles)
      if (!called && waited > 7 && near < 9) {
        called = true;
        lam.hopV = 2.2;
        o.bleat();
      }
    }
    lam.lift = 0;
  };
  // her sister goes on ahead, the lamb between the two (behind her she stood before the camera all through the gorge, and
  // between them she hid the lamb)
  let zusS = 0,
    stood = 0; // (how long she has been standing)
  const owner = {
    stepSister(dt) {
      const z = S.zus();
      if (film || !out || !mine(S, owner)) return;
      const want = Math.min(END, lamS + 1.35);
      if (Math.abs(want - zusS) > 0.02) zusS += Math.sign(want - zusS) * Math.min(Math.abs(want - zusS), 3.1 * dt);
      const [x, y] = waits ? FOOT[1] : at(stand(zusS)),
        dx = x - z.x,
        dz = y - z.z,
        d = Math.hypot(dx, dz),
        far = d > 0.12;
      z.walking = far;
      stood = far ? 0 : stood + dt;
      if (far) {
        const st = Math.min(d, 3.2 * dt);
        z.x += (dx / d) * st;
        z.z += (dz / d) * st;
        // (which way she is drawn follows from this: she went off with her face to the camera)
        z.dirX = dx / d;
        z.dirZ = dz / d;
        z.face = Math.sign(dx) || z.face;
      } else if (stood > 0.6) {
        // (waiting, she looks round at her; not on every stone she passes)
        z.view = 'side';
        z.face = Math.sign(girl.x - z.x) || z.face;
      }
      z.lift = o.way.lift(z);
    }
  };
  /** the two of them by her side: after a game opened again, or when she has been away from the island */
  const join = () => {
    if (!out) {
      out = true;
      const { s, d } = along(girl);
      // (higher up on the mountain: at its foot)
      lamS = d < 6 ? Math.min(END - 1.35, s + 1.9) : girl.x - OX > 53 ? 1.9 : END - 1.35;
      [lam.x, lam.z] = at(lamS);
      lam.floatY = undefined;
    }
    const z = S.zus();
    if (z && !z.out) {
      zusS = Math.min(END, lamS + 1.35);
      come(S, owner, at(zusS));
    }
  };

  /* ---------------- the sun of the morning ---------------- */
  // [how far east of the shed, how high it starts, how far it climbs, how far north, how big]
  const SUN = [12.5, -4.5, 12, -46, 3];
  const sun = new THREE.Group();
  sun.userData.live = true;
  sun.visible = false;
  S.root.add(sun);
  {
    const lit = (c, k) => paper(c, { side: THREE.DoubleSide, extra: { emissive: c, emissiveIntensity: k } }),
      rays = card(sunPts(1.35, 14), 0.06, lit('#f2b94e', 0.6), whiteEdge),
      disc = card(circlePts(0.88, 7, 30), 0.02, lit('#f9d676', 0.6));
    disc.position.z = 0.06;
    sun.add(rays, disc);
    sun.rays = rays;
    sun.scale.setScalar(SUN[4]);
    // (that far off the haze over the sea would swallow it)
    for (const m of [rays, disc]) for (const q of [m.material].flat()) q.fog = false;
  }

  /* ---------------- the rainbow of the morning ---------------- */
  // far out over the sea behind the shed: from there to behind the mountain (bow.js). `bow.k`: how much of it is there, drawn from
  // its foot in the west; `bow.off`: how much is gone again, from the same foot
  const BOW = { x: 9, y: -19, z: -60, stays: 170 };
  const RAD = Math.PI / 180,
    bow = paperBow({
      r: 44,
      band: 1.7,
      clouds: [
        [141 * RAD, 1.35],
        [50 * RAD, 1.25]
      ]
    });
  Object.assign(bow, { k: 0, off: 0, t: -1 });
  bow.position.set(FX - OX + BOW.x, BOW.y, FZ - OZ + BOW.z);
  S.root.add(bow);
  const bowStep = dt => {
    if (bow.t < 0) return;
    bow.t += dt;
    bow.k = part(bow.t, 0, 4.2);
    bow.off = part(bow.t, BOW.stays, BOW.stays + 6);
    bow.visible = bow.off < 1;
    if (!bow.visible) bow.t = -1;
    bow.draw(bow.k, bow.off);
  };

  /* ---------------- a heart out of the hug ---------------- */
  const heart = new THREE.Mesh(
    S.heartGeo || S.starGeo,
    paper('#f29ab4', { side: THREE.DoubleSide, extra: { emissive: '#f29ab4', emissiveIntensity: 0.45 } })
  );
  heart.userData.live = true;
  heart.visible = false;
  S.world(heart);
  let heartT = -1,
    heartAt = [0, 0, 0];
  const heartUp = (...p) => {
    heartAt = p;
    heartT = 0;
  };
  const heartStep = dt => {
    if (heartT < 0) return;
    heartT += dt;
    heart.visible = heartT < 2;
    if (!heart.visible) heartT = -1;
    heart.position.set(heartAt[0] + Math.sin(heartT * 2.6) * 0.06, heartAt[1] + heartT * 0.12, heartAt[2]);
    heart.rotation.z = Math.sin(heartT * 2.6 + 0.6) * 0.18;
    heart.scale.setScalar(Math.max(0.01, Math.min(1, heartT * 3) * (1 - part(heartT, 1.3, 2))));
  };

  /* ---------------- the films ---------------- */
  const play = (name, list) => {
    t = 0;
    beats = [...list];
    film = {
      cinema: true,
      name,
      rate: 1,
      look: [girl.x, girl.z],
      aim: null,
      letOut: false,
      letIn: true,
      step: dt => run(Math.min(dt, 0.05))
    };
    S.play(film);
  };
  // (where it looks glides by itself, from her and at the end back to her. With a fixed spot in the shot, `ax` and fx 0, the
  // camera swung through the rock on the way: the place's own `ax` is somewhere else altogether)
  const shot = (x, z, q, rate = 1) => {
    film.shot = { fx: 1, fz: 1, fy: 0, lag: 1, dof: 0.35, range: 3, ...q, riseTall: q.rise };
    film.aim = [x, z];
    film.rate = rate;
  };
  // who is on the way somewhere: each its spot, its speed, and what then
  const walks = new Map();
  const send = (f, [x, z], v, then, plain) => walks.set(f, { x, z, v, then, plain });
  const run = dt => {
    const was = t;
    t += dt;
    const a = film.aim || [girl.x, girl.z],
      k = 1 - Math.exp(-dt * (film.aim ? film.rate : 4));
    film.look = film.look.map((v, i) => v + (a[i] - v) * k);
    for (const [f, w] of walks) {
      let there;
      const dx = w.x - f.x,
        dz = w.z - f.z;
      if (w.plain) {
        const d = Math.hypot(dx, dz),
          s = Math.min(1, (w.v * dt) / (d || 1));
        // (which way she is drawn follows from this)
        f.dirX = dx / (d || 1);
        f.dirZ = dz / (d || 1);
        f.x += dx * s;
        f.z += dz * s;
        there = d < 0.03;
        f.walking = !there;
      } else there = go(S, f, w.x, w.z, w.v, dt);
      if (f.kid && !there) {
        if (Math.abs(dx) > Math.abs(dz) * 0.7) {
          f.view = 'side';
          f.face = Math.sign(dx);
        } else f.view = dz > 0 ? 'front' : 'back';
      } else if (f === lam && !there) {
        if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
        if (!o.way.lift(f) && !(f.hop > 0)) f.hopV = 1.3;
      }
      f.lift = o.way.lift(f);
      if (there) {
        walks.delete(f);
        f.walking = false;
        f.lift = 0;
        w.then?.();
      }
    }
    const mineFilm = film;
    for (const [when, fn] of beats) if (when > was && when <= t) fn(dt);
    if (film === mineFilm) mineFilm?.each?.(dt);
  };
  const stop = () => {
    walks.clear();
    leap = null;
    lam.lean = 0;
    film = null;
    S.eggInNest(null);
    S.under(null);
    o.shed.warm(0);
    S.stopPlay();
    const z = S.zus();
    girl.asleep = false;
    girl.lift = girl.lean = 0;
    girl.pose.scale.x = 1;
    if (z?.out) {
      z.dozing = false;
      z.poseName = null;
      z.lift = z.lean = 0;
      z.pose.scale.x = 1;
    }
  };
  const shiver = on => {
    [girl, S.zus()].forEach((f, i) => {
      if (!f) return;
      // (in little fits, not on and on)
      const fit = on && Math.sin(t * 2.3 + i * 1.9) > -0.25;
      f.lean = fit ? Math.sin(t * 40 + i) * 0.022 : 0;
    });
  };

  /** out of the waterfall for the first time: the whole mountain and the nest, and then the storm, all of it one film */
  // One camera on one rail (STOPS), each stretch setting off and arriving softly, never two moves at once. The last one ends in
  // exactly the picture she walks on in (eastcam.js), so nothing moves when the film is over
  const HER = W([57.2, -1.0]),
    SIS = W([58.35, -0.95]),
    LAMB = W([56.05, -0.8]);
  const mountain = () => {
    const k0 = S.eve(),
      z = S.zus(),
      here = () => {
        const { yaw, dist, rise, ly, fov, dof, range } = o.eastPicture();
        return { x: girl.x, z: girl.z, yaw, dist, rise, ly, fov, dof, range };
      },
      pic = (at, q) => {
        const [x, z] = W(at),
          { wide = 0, ...p } = { x, z, yaw: 0.04, rise: 0.12, fov: 36, dof: 0.3, range: 3, ...q };
        return () => {
          if (!wide || !S.upright()) return p;
          // (a phone held upright: a wider lens, and then further off, until `wide` steps are in the picture)
          const tan = f => Math.tan((f * Math.PI) / 360),
            side = (wide / 2) * tan(S.fovFor(90)),
            fov = Math.min(60, (Math.atan(side / p.dist) * 360) / Math.PI);
          return { ...p, fov: Math.max(p.fov, fov), dist: Math.max(p.dist, side / tan(60)) };
        };
      },
      // from, to: the seconds it is on its way there; till the next one sets off it stands still
      STOPS = [
        // from behind her back until all of the mountain is in the picture
        {
          from: 3.0,
          to: 6.6,
          pic: pic([60.4, -5], { yaw: -0.08, dist: 22.5, rise: 0.02, ly: 5.0, fov: 46, dof: 0.12 })
        },
        // slowly up to the nest
        {
          from: 7.8,
          to: 12.4,
          pic: pic([o.nest[0] + 0.5, o.nest[2]], {
            yaw: -0.08,
            dist: 5.8,
            rise: 0.27,
            ly: o.nest[1] + 0.1,
            fov: 40,
            dof: 0.2
          })
        },
        // down to her, out over the open grass (`out`: how much further off half way)
        { from: 15.0, to: 20.0, out: 5, pic: pic([57.5, -1.0], { dist: 5.4, ly: 0.75, wide: 2.6 }) },
        // the two of them, cold
        { from: 27.6, to: 31.0, pic: pic([57.75, -1.0], { dist: 3.85, ly: 0.36, wide: 2.6 }) },
        // back, until the waterfall is in the picture: there it comes
        { from: 36.6, to: 39.6, pic: pic([55.7, -1.0], { dist: 6.6, ly: 0.95, wide: 7.8 }) },
        // the three of them
        { from: 42.2, to: 45.0, pic: pic([57.0, -1.0], { dist: 6.3, ly: 0.7, wide: 4.0 }) },
        { from: 51.4, to: 55.0, pic: here }
      ];
    let cold = false,
      start = null;
    play('berg', [
      [0.05, () => send(girl, HER, 1.5, () => (girl.view = 'back'))],
      [0.9, () => eggTo(W([54.4, -0.75]))],
      [1.8, () => eggTo(W([55.4, -0.8]))],
      [2.7, () => eggTo(W([56.35, -0.75]))],
      [6.4, () => S.eggHop(1.6)],
      [7.0, () => (girl.hopV = 2)],
      // (while the nest is in the picture: the egg between where the two will stand)
      [11.0, () => eggTo(W([57.75, -0.45]))],
      [19.0, () => (girl.view = 'front')],
      // a few drops: she looks up
      [21.4, () => (girl.hopV = 1.4)],
      [22.6, () => S.eggHop(1.0)],
      // more and more. Her sister comes running out of the waterfall
      [23.4, () => sfx.rumble(0.25)],
      [23.8, () => z && come(S, owner, W([51.6, o.mid(51.6)]))],
      // (round behind her, not through her)
      [23.9, () => z && send(z, W([57.0, -1.9]), 2.9, () => send(z, SIS, 2.4, () => (z.view = 'front')))],
      [27.4, () => sfx.rumble(0.35)],
      // and it pours: they stand with their arms round themselves, shivering
      [
        29.4,
        () => {
          cold = true;
          for (const f of [girl, z])
            if (f) {
              walks.delete(f);
              f.walking = false;
              f.view = 'front';
              f.poseName = 'koud';
            }
        }
      ],
      [32.6, () => S.eggHop(1.1)],
      [34.6, () => sfx.rumble(0.3)],
      // the lamb: they hear it, and it comes running to them out of the waterfall
      [36.8, () => o.bleat()],
      [
        37.4,
        () => {
          cold = false;
          for (const f of [girl, z])
            if (f) {
              f.poseName = null;
              f.view = 'side';
              f.face = -1;
            }
        }
      ],
      [
        38.6,
        () => {
          out = true;
          // (stone by stone out of the waterfall: from the last but three, and off the last one onto the grass)
          [lam.x, lam.z] = at(PADS[4]);
          lam.floatY = undefined;
          o.bleat();
          jump(4, 3, 0.44, 0.16);
        }
      ],
      [43.0, () => (girl.hopV = 1.6)],
      [45.2, () => think.show(4.8, lam, lam.H * 0.95, 1)],
      [48.6, () => (girl.hopV = 2)],
      [49.0, () => z && (z.hopV = 2)],
      [50.4, () => o.bleat()],
      // (from here on the way is west, back through the waterfall: the last picture has it before her)
      [51.0, () => o.lookWest()],
      [
        55.2,
        () => {
          S.gear.storm = 'dark';
          lamS = along(lam).s;
          zusS = 0;
          stop();
          S.save();
        }
      ]
    ]);
    film.byWay = true;
    film.each = dt => {
      // (all that is to be drawn for the storm, while the picture is far from them)
      if (t > 6) ahead(dt);
      if (t > 20.4) {
        // (some seconds of single drops, while it is still light; and not so dark yet that they are hard to see shivering)
        S.storm(Math.max(k0, part(t, 24, 41)), 0.07 + 0.93 * part(t, 23.5, 33) ** 1.5);
        o.abed.guests(true);
      }
      shiver(cold);
      if (leap) {
        const { to } = leap;
        if (leaping(dt)) {
          if (to) jump(to, to - 1, 0.44, 0.16);
          else
            send(lam, LAMB, 1.9, () => {
              lam.hopV = 2.2;
              lam.face = 1;
              o.bleat();
            });
        }
      }
      const i = STOPS.findLastIndex(p => t >= p.from);
      if (i < 0) return;
      if (film.byWay) {
        // (it sets off from the picture there is)
        start = here();
        film.byWay = false;
      }
      const q = STOPS[i],
        a = i ? STOPS[i - 1].pic() : start,
        b = q.pic(),
        u = Math.max(0, Math.min(1, (t - q.from) / (q.to - q.from))),
        k = u * u * u * (u * (6 * u - 15) + 10),
        now = {};
      for (const n of Object.keys(b)) now[n] = a[n] + (b[n] - a[n]) * k;
      // (as many times nearer in every step, or the last steps rush)
      now.dist = a.dist * (b.dist / a.dist) ** k + (q.out || 0) * 4 * k * (1 - k);
      const { x, z: far, ...rest } = now;
      shot(x, far, { ...rest, glide: 6 }, 1000);
      film.look = [x, far];
    };
  };

  // in the straw, well inside: their heads on the cow in the middle, their feet out to the sides. Each sits down with her
  // back to the cow, lies back (kids.js 'lig'), and turns over on her side ('slaap')
  const F = (x, z) => [FX + x, FZ + z],
    SEATS = [
      [F(-1.2, -0.8), -1],
      [F(1.18, -0.74), 1]
    ],
    EGGBED = F(0.02, -0.42),
    LAMBED = F(-0.82, -0.4),
    // how far she lies back: her head stays up on the cow's side
    FLAT = 0.93;
  /** u: 0 she sits, 1 she lies on her back; `side`: she has turned over */
  const recline = (f, u, face, side, [sx, sz]) => {
    const n = Math.round(ease(u) * FLAT * LIG),
      k = n / LIG,
      seat = (1 - (KID[f.kid].hem + 10) / f.h) * f.H;
    f.z = sz;
    f.lean = (face * k * Math.PI) / 2;
    if (side) {
      // (that drawing lies about her feet, the others about where she sits)
      f.view = 'front';
      f.poseName = face > 0 ? 'slaapL' : 'slaapR';
      f.x = sx + face * seat;
      f.lift = 0.25;
      f.pose.scale.x = 1 + 0.018 * Math.sin(t * 1.9 + face);
    } else {
      f.view = 'side';
      f.face = face;
      f.poseName = 'lig' + n;
      f.x = sx;
      f.lift = 0.03 + 0.2 * k;
      f.pose.scale.x = 1;
    }
    f.drawNow();
  };
  const eggTo = ([x, z]) => S.eggInNest([x, S.heightAt(x, z) ?? 0, z]);
  const night = () => {
    const z = S.zus(),
      two = [girl, z].filter(Boolean);
    // (who sits on which side: whoever stands there)
    if (z && z.x < girl.x) two.reverse();
    let down = null, // when each began to lie back
      up = null,
      morning = 0, // when it became morning
      glow = 0;
    const sit = i => () => (down[i] = t);
    down = [null, null];
    // the lamb's place on the level grass before the shed, one of them on either side of it (on the slope to the mud her legs
    // were hidden by the ground); how long the lamb is on its way and in her arms; when they have both had it
    const MID = F(-3.9, 2.95),
      stand = [F(-4.85, 3.05), F(-2.95, 3.05)],
      TROT = 0.9,
      TURN = 4.4,
      HUGGED = 40 + two.length * (TROT + TURN);
    play('schuurnacht', [
      [
        0.05,
        () => {
          o.shed.set(true);
          herself.hide();
          think.hide();
          o.bleat();
          shot(FX, FZ, { yaw: 0, dist: 8, fov: 36, rise: 0.3, ly: 0.85 }, 1.1);
          send(lam, F(-0.1, 1.2), 2, () => send(lam, LAMBED, 1.4, () => ((lam.face = 1), (lam.with = two[0])), true));
        }
      ],
      [1.2, () => send(two[0], F(-0.6, 1.3), 1.5, () => send(two[0], SEATS[0][0], 1.2, sit(0), true))],
      [2.0, () => two[1] && send(two[1], F(0.7, 1.3), 1.5, () => send(two[1], SEATS[1][0], 1.2, sit(1), true))],
      [3.0, () => o.abed.look(1)],
      [3.8, () => o.abed.look(3)],
      [5.0, () => S.eggInNest([EGGBED[0], (S.heightAt(...F(0, 0.6)) ?? 0) + 0.03, EGGBED[1]])],
      [6.4, () => o.abed.look(0)],
      [8.6, () => shot(FX, FZ, { yaw: 0, dist: 4.9, fov: 36, rise: 0.25, ly: 0.62 }, 0.35)],
      [
        10.4,
        () => {
          for (const f of two) f === girl ? (girl.asleep = true) : (f.dozing = true);
          slept = 1;
          sfx.snore?.();
        }
      ],
      [12.6, () => S.eggHop(1)],
      // (dark first, with the rain still falling; dark a moment; and then the next day)
      [
        17.0,
        () =>
          S.dip(
            () => {
              morning = t;
              slept = 0;
              S.rainOver();
              shot(FX + 0.6, FZ + 1.0, { yaw: 0, dist: 12.5, fov: 38, rise: 0.15, ly: 2.6, dof: 0.2 }, 1);
              film.look = [...film.aim];
            },
            1.4,
            1.5
          )
      ],
      [24.0, () => (up = t)],
      [24.4, () => o.bleat()],
      [25.0, () => (girl.asleep = false)],
      [25.6, () => z && (z.dozing = false)],
      // (the lamb first; the girls come and stand on either side of it)
      [26.6, () => send(lam, F(-0.1, 1.3), 1.8, () => send(lam, MID, 2.0, () => (lam.face = 1)), true)],
      [27.4, () => walkOut(0)],
      [28.0, () => two[1] && walkOut(1)],
      // (it does not follow by itself while a film plays: in three leaps it goes and stands beside them)
      [28.2, () => eggTo(F(0.1, 1.4))],
      [29.0, () => eggTo(F(-1.2, 2.0))],
      [30.0, () => eggTo(F(-2.3, 2.5))],
      // the rainbow: the whole sky in the picture, and they turn round to it
      [29.6, () => shot(FX + 0.2, FZ + 2, { yaw: 0, dist: 14, fov: 40, rise: 0.0, ly: 3.0, dof: 0.1 }, 0.7)],
      [
        32.0,
        () => {
          bow.t = 0;
          sfx.chime();
        }
      ],
      [32.8, () => two.forEach(f => (f.view = 'back'))],
      [33.6, () => (two[0].hopV = 1.8)],
      [34.0, () => two[1] && (two[1].hopV = 1.8)],
      [35.2, () => (lam.hopV = 2)],
      // (the others lift their heads: they come out after the hug, or they walked through it)
      [34.4, () => o.abed.look(0)],
      [35.0, () => o.abed.look(2)],
      [42.8, () => o.abed.look(1)],
      [43.4, () => o.abed.look(3)],
      // the lamb between them, and then the hug (hugStep): it goes to the one, up into her arms, and then to her sister
      [38.0, () => (lam.hopV = 1.6)],
      [38.1, () => o.bleat()],
      [38.2, () => shot(MID[0] + 0.45, MID[1], { yaw: 0, dist: 3.4, fov: 34, rise: 0.12, ly: 0.62, dof: 0.35 }, 0.8)],
      [38.8, () => two.forEach((f, i) => ((f.view = 'side'), (f.face = i ? -1 : 1), (f.poseName = 'wacht')))],
      [40.0, () => (hugT = t)],
      [HUGGED + 0.3, () => (lam.hopV = 2.6)],
      [HUGGED + 0.8, () => two.forEach(f => (f.view = 'front'))],
      [HUGGED + 0.9, () => (film.letOut = true)],
      // and now: the mountain
      [
        HUGGED + 1.1,
        () => shot(FX - 1.2, FZ + 3, { yaw: 0, dist: 9.8, fov: 38, rise: 0.04, ly: 2.05, dof: 0.15 }, 0.7)
      ],
      [HUGGED + 2.5, () => z && both.show(5.4, two[0], two[1])],
      [HUGGED + 2.6, () => !z && herself.show(5, girl)],
      [HUGGED + 7.5, () => (film.aim = null)],
      [
        HUGGED + 8.7,
        () => {
          S.gear.storm = 'done';
          sun.visible = false;
          o.abed.guests(false);
          out = false;
          lam.with = lamWith;
          stop();
          home(S, owner, -1);
          S.save();
        }
      ]
    ]);
    // (their drawings for it, one by one while the picture is still)
    const soon = two.flatMap(f => ['wacht', 'hugA', 'hug1', 'hug2'].map(p => () => f.prime(0, p)));
    // the hug, as after the hatching (hatch.js): in turns. The lamb goes to her while she kneels down, leaps up into her arms and
    // lays its cheek against hers; then down again, and to her sister. Who is not hugging waits with her hands together
    let hugT = -1;
    const hugStep = dt => {
      if (hugT < 0) return;
      const k = t - hugT,
        n = Math.floor(k / (TROT + TURN)),
        m = k - n * (TROT + TURN) - TROT,
        was = m - dt,
        at = q => m >= q && was < q;
      if (n >= two.length) {
        hugT = -1;
        hugging = 0;
        lam.lift = 0;
        two.forEach(f => (f.poseName = null));
        send(lam, MID, 1.2, () => (lam.face = 1), true);
        return;
      }
      const who = two[n],
        s = n ? 1 : -1,
        tall = who.kid === 'fenna',
        dx = who.x - s * (tall ? 0.47 : 0.46) - lam.x,
        // (up into her arms, and down again)
        up = Math.min(part(m, 0, 0.4), 1 - part(m, TURN - 0.7, TURN - 0.35)),
        held = up >= 1;
      if (m < 0 && Math.abs(dx) > 0.02) {
        lam.x += Math.sign(dx) * Math.min(Math.abs(dx), 1.7 * dt);
        lam.walking = true;
      } else lam.walking = false;
      lam.view = 'side';
      lam.face = s;
      lam.lift = (tall ? 0.21 : 0.13) * up + 0.12 * Math.sin(Math.PI * up);
      const close = held && Math.floor((m - 0.4) / 1.1) % 2 === 1;
      hugging = held ? (close ? 7 : 6) : up > 0 ? 3 : 0;
      two.forEach(
        (f, i) =>
          (f.poseName =
            i !== n ? 'wacht' : held ? (close ? 'hug2' : 'hug1') : m > -0.6 && m < TURN - 0.1 ? 'hugA' : 'wacht')
      );
      if (at(0.5)) sfx.giggle();
      if (at(1.3)) heartUp(lam.x - s * 0.05, (lam.y || 0) + 0.8, lam.z + 0.05);
      if (at(2.2)) o.bleat();
    };
    const walkOut = i => {
      const f = two[i],
        to = stand[i];
      f.poseName = null;
      f.lean = f.lift = 0;
      f.pose.scale.x = 1;
      down[i] = null;
      send(f, F(i ? 0.4 : -0.5, 1.2), 1.4, () => send(f, to, 1.6, () => (f.view = 'front')), true);
    };
    film.each = dt => {
      hugStep(dt);
      two.forEach((f, i) => {
        if (down[i] == null) return;
        const u = up
          ? 1 - Math.min(1, Math.max(0, t - up - 0.5) / 1.6)
          : Math.max(0, Math.min(1, (t - down[i] - 0.7) / 1.8));
        // (over on her side once she has lain a moment, and on her back again before she sits up)
        const side = up ? t < up : t > down[i] + 3.1;
        recline(f, u, SEATS[i][1], side, SEATS[i][0]);
      });
      glow += ((slept ? 0.55 + 0.3 * Math.sin(t * 1.6) : 0) - glow) * Math.min(1, dt * 1.2);
      S.eggGlow(glow);
      if (morning && t > morning + 1 && Math.floor(t * 5) !== Math.floor((t - dt) * 5)) soon.shift()?.();
      const k = morning ? 1 - part(t, morning + 1.5, morning + 9) : 1;
      S.storm(k, !morning, !!morning);
      S.under(morning ? null : [FX - 2, FZ - 2.6, FX + 2, FZ + 0.7]);
      o.shed.warm(morning ? 0 : part(t, 0.5, 4));
      if (!morning) S.gala(0.28 * part(t, 1, 5));
      sun.visible = !!morning;
      if (morning) {
        // (out of the sea, far off, between the shed and the mountain)
        const r = part(t, morning + 1.2, morning + 11);
        sun.position.set(FX - OX + SUN[0], SUN[1] + SUN[2] * r, FZ - OZ + SUN[3]);
        sun.rays.rotation.z = Math.floor(t * 4) * 0.03;
      }
    };
  };

  /* ---------------- the lamb's card, and a tap on it ---------------- */
  const act = lam.act,
    tap = lam.onTap;
  lam.act = tick => {
    if (!out) return act?.(tick);
    lam.tilt = 0;
    const lies = film?.name === 'schuurnacht' && !lam.walking && t > 7 && t < 24.4;
    lam.setFrame(hugging ? hugging : lies ? 4 : lam.walking ? 1 + (Math.floor(tick / 3) % 2) : 0);
  };
  lam.onTap = (...a) => {
    if (!out || film) return tap?.(...a);
    lam.hopV = 2.2;
    o.bleat();
    think.show(3.4, lam, lam.H * 0.95, girl.x < lam.x ? 1 : -1);
  };
  // (seconds she still stands shivering at the nest)
  let cold = 0;
  const last = [0, 0],
    due = () => S.gear.storm !== 'dark' && S.gear.storm !== 'done' && o.first() && o.ready();
  // her sister's steps and how both shiver, drawn one by one before the storm: each made the moment it was first shown, the
  // picture stood still as she came running
  const todo = [
    ...Array.from({ length: 12 }, (_, i) => z => z.prime(i + 1, 'walk')),
    z => z.prime(0, 'koud', 'front'),
    () => girl.prime(0, 'koud', 'front')
  ];
  let pause = 0;
  const ahead = dt => {
    if (!todo.length || (pause -= dt) > 0) return;
    pause = 0.15;
    const z = S.zus();
    if (z) todo.shift()(z);
  };
  return {
    /** the lamb is with her: its own step rests */
    has: q => out && q === o.lamb,
    dark,
    /** the egg does not go into the nest before the night in the shed is over */
    early: () => dark() || due(),
    /** (for a test) the rainbow as the morning's film shows it, without the night before it */
    showBow() {
      play('boog', [
        [0.05, () => shot(FX + 0.2, FZ + 2, { yaw: 0, dist: 14, fov: 40, rise: 0.0, ly: 3.0, dof: 0.1 }, 50)]
      ]);
      bow.t = 0;
    },
    /** up at the nest in the storm: it is wet and cold there, the egg shivers and stays with her, she thinks of the shed */
    atNest() {
      if (cold > 0) return;
      cold = 3.6;
      S.eggHop(1.4);
      sfx.rustle();
      herself.show(3.6, girl);
    },
    /** what the shed's own tap may not do now: shut its doors */
    keeps: () => dark(),
    state: () => ({
      storm: S.gear.storm || null,
      film: film?.name || null,
      t: +t.toFixed(2),
      out,
      lamS: +lamS.toFixed(2),
      bow: +bow.k.toFixed(2),
      hugging,
      END
    }),
    step({ dt }) {
      think.step(dt);
      herself.step(dt);
      both.step(dt);
      bowStep(dt);
      heartStep(dt);
      if (S.where() !== o.set) {
        bow.t = -1;
        bow.visible = false;
        if (out && !film) out = false;
        return;
      }
      if (film) {
        [last[0], last[1]] = [girl.x, girl.z];
        // (somebody else stopped it: a way out of the island, a test)
        if (S.playing() !== film) {
          film = null;
          S.under(null);
          o.shed.warm(0);
          walks.clear();
          sun.visible = false;
          if (hugging) girl.poseName = null;
          hugging = 0;
          lam.lift = 0;
          out = dark();
        }
        return;
      }
      const jump = Math.hypot(girl.x - last[0], girl.z - last[1]) > 3;
      [last[0], last[1]] = [girl.x, girl.z];
      if (dark()) {
        S.storm(1, true);
        o.abed.guests(true);
        if (jump) out = false;
        if (S.playing()) return;
        join();
        if (cold > 0) {
          cold = girl.walking ? 0 : cold - dt;
          girl.view = 'front';
          girl.poseName = cold > 0 ? 'koud' : null;
          girl.lean = cold > 0 && Math.sin(cold * 2.3) > -0.25 ? Math.sin(cold * 40) * 0.022 : 0;
        }
        lead(Math.min(dt, 0.05));
        if (Math.hypot(girl.x - FX, girl.z - FZ - 1.95) < 1.5) night();
        return;
      }
      if (out) out = false;
      if (!due() || S.playing()) return;
      const x = girl.x - OX,
        z = girl.z - OZ;
      // the first time to the mountain: the film is near, so the bars slide in while she is still walking there
      const by = z > -4.6 && z < 3.4 && Math.abs(girl.y || 0) < 1 && x > o.fall - 4 && x < 66,
        want = by ? Math.min(1, (x - o.fall + 4) / 5.6) : 0,
        d = Math.min(dt, 0.05);
      bars += Math.max(-0.6 * d, Math.min(0.42 * d, want - bars));
      if (bars > 0) S.barsIn(bars);
      if (Math.abs(girl.y || 0) < 1 && x > o.fall + 2.1 && x < 70) {
        bars = 0;
        mountain();
      }
    }
  };
}
