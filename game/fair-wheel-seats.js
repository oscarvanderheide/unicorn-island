// The eight seats of the big wheel (fair-wheel.js), no two alike, and what each does when it is tapped:
//   the bath      foam comes over the rim and drifts up            the teapot    bows, and pours its tea in the pond
//   the nest      the chick flies a round about it                 the cloud     rains
//   the basket    throws a balloon full of paint (below)           the shell     shuts over whoever is in it, and opens again
//   the rocket    fire out of its tail, and the whole wheel races  the drum      a boom, and every seat hops
// The balloons burst on the pond and leave a blot of colour. A blot on a blot of another colour and both turn into what the two make
// together: red, yellow and blue give orange, green and purple. They fade after a while. A tap on the water throws one there as well.
import { THREE, slab, card, circlePts, paper, whiteEdge, inPoly, edgeDist } from './kit.js';
import { standCard } from './cardfield.js';
import { E, S as Soft, C, U, P as Poly, piece, ink, line } from './cut.js';

const TAU = Math.PI * 2,
  row = (n, f) => Array.from({ length: n }, (_, i) => f(i));

/* ---------------- the drawings: `rim` is how far from the drawing's top the rider looks out ---------------- */
const BATH = {
    w: 200,
    h: 150,
    wide: 1.4,
    rim: 58,
    draw(g) {
      piece(g, '#d9b04c', U(E(48, 138, 13, 9), E(152, 138, 13, 9)), 0.5);
      piece(
        g,
        '#ffffff',
        Soft([
          [14, 62],
          [186, 62],
          [176, 118],
          [150, 134],
          [50, 134],
          [24, 118]
        ]),
        1
      );
      piece(
        g,
        '#cfe9f2',
        U(
          ...[
            [30, 58, 17],
            [56, 50, 20],
            [84, 58, 17],
            [112, 50, 20],
            [142, 56, 19],
            [168, 60, 15]
          ].map(([x, y, r]) => E(x, y, r, r))
        ),
        0.8
      );
      piece(g, '#f7c948', U(E(152, 38, 15, 12), E(163, 26, 9, 9)), 0.6);
      piece(
        g,
        '#ee8a3c',
        Poly([
          [170, 24],
          [181, 28],
          [170, 31]
        ]),
        0.3
      );
      ink(g, '#3a3036', E(165, 24, 2, 2));
    }
  },
  TEAPOT = {
    w: 240,
    h: 150,
    wide: 1.55,
    rim: 58,
    draw(g) {
      piece(g, '#8fd0c4', C(172, 86, 222, 44, 13, 8), 0.6);
      piece(g, '#8fd0c4', U(C(48, 66, 18, 76, 8), C(18, 76, 42, 112, 8)), 0.6);
      piece(
        g,
        '#a7dfd3',
        Soft([
          [38, 58],
          [184, 58],
          [188, 104],
          [152, 140],
          [72, 140],
          [34, 104]
        ]),
        1
      );
      for (const x of [70, 111, 152]) piece(g, '#fff3df', E(x, 98, 12, 12), 0.4);
      piece(
        g,
        '#fff3df',
        Soft([
          [30, 52],
          [192, 52],
          [192, 68],
          [30, 68]
        ]),
        0.5
      );
    }
  },
  NEST = {
    w: 200,
    h: 130,
    wide: 1.4,
    rim: 40,
    draw(g) {
      piece(
        g,
        '#a77b4f',
        Soft([
          [8, 40],
          [40, 32],
          [100, 38],
          [160, 32],
          [192, 40],
          [172, 104],
          [122, 122],
          [70, 120],
          [26, 100]
        ]),
        1
      );
      for (let i = 0; i < 16; i++)
        line(g, i % 2 ? '#d3a873' : '#8a6340', 5, [
          [14 + i * 8, 48 + (i % 5) * 9],
          [60 + i * 7, 60 + (i % 4) * 14]
        ]);
      for (const [x, y, a] of [
        [34, 40, -0.4],
        [168, 42, 0.5]
      ])
        piece(g, '#8fbf6a', E(x, y, 15, 7, a), 0.5);
    }
  },
  CLOUD = {
    w: 220,
    h: 130,
    wide: 1.6,
    rim: 62,
    draw(g) {
      piece(g, '#cfdcec', U(E(40, 88, 32, 28), E(172, 90, 36, 28), E(108, 102, 84, 22)), 0.6);
      piece(
        g,
        '#f4f7fc',
        U(E(46, 80, 30, 24), E(84, 72, 32, 30), E(128, 74, 34, 32), E(168, 82, 30, 24), E(108, 92, 76, 20)),
        1
      );
      ink(g, '#5a6478', E(94, 82, 3.4, 4.6));
      ink(g, '#5a6478', E(126, 82, 3.4, 4.6));
      line(g, '#5a6478', 3, [
        [102, 92],
        [110, 96],
        [118, 92]
      ]);
      ink(g, '#f6b8cd', E(84, 92, 7, 4.5));
      ink(g, '#f6b8cd', E(136, 92, 7, 4.5));
    }
  },
  BASKET = {
    w: 210,
    h: 160,
    wide: 1.4,
    rim: 74,
    draw(g) {
      [
        ['#e8505b', 30],
        ['#3f8fd8', 58],
        ['#ffc531', 154],
        ['#e8505b', 182]
      ].forEach(([c, x], i) => {
        piece(g, c, U(E(x, 48 - (i % 2) * 9, 17, 20)), 0.6);
        ink(g, '#ffffff', E(x - 6, 41 - (i % 2) * 9, 3.5, 6, 0.4));
      });
      piece(
        g,
        '#e5b36a',
        Soft([
          [18, 66],
          [192, 66],
          [176, 146],
          [34, 146]
        ]),
        1
      );
      for (let i = 0; i < 3; i++)
        line(g, '#c08d48', 5, [
          [28, 84 + i * 20],
          [182, 84 + i * 20]
        ]);
      for (let i = 0; i < 5; i++)
        line(g, '#c08d48', 4, [
          [50 + i * 28, 72],
          [54 + i * 26, 142]
        ]);
    }
  },
  SHELL = {
    w: 210,
    h: 120,
    wide: 1.45,
    rim: 30,
    draw(g) {
      piece(
        g,
        '#f4a9bd',
        Soft([
          [12, 34],
          [40, 24],
          [70, 38],
          [105, 24],
          [140, 38],
          [170, 24],
          [198, 34],
          [172, 86],
          [130, 110],
          [80, 110],
          [38, 86]
        ]),
        1
      );
      for (const x of [36, 70, 105, 140, 174])
        line(g, '#dd7f9b', 4, [
          [x, 40],
          [105 + (x - 105) * 0.35, 102]
        ]);
    }
  },
  // (its other half, seen from outside: it stands up behind the rider, and comes down before her)
  LID = {
    w: 210,
    h: 130,
    wide: 1.45,
    draw(g) {
      piece(
        g,
        '#f9c3d1',
        Soft([
          [14, 122],
          [10, 84],
          [34, 40],
          [70, 22],
          [105, 14],
          [140, 22],
          [176, 40],
          [200, 84],
          [196, 122],
          [150, 128],
          [105, 130],
          [60, 128]
        ]),
        1
      );
      for (const [x, y] of [
        [26, 66],
        [62, 34],
        [105, 24],
        [148, 34],
        [184, 66]
      ])
        line(g, '#ea94ac', 4, [
          [x, y],
          [105 + (x - 105) * 0.4, 118]
        ]);
    }
  },
  ROCKET = {
    w: 240,
    h: 130,
    wide: 1.7,
    rim: 40,
    draw(g) {
      piece(
        g,
        '#e2525c',
        Poly([
          [34, 42],
          [10, 18],
          [70, 42],
          [70, 98],
          [10, 124],
          [34, 98]
        ]),
        0.6
      );
      piece(
        g,
        '#8b8f9c',
        Soft([
          [18, 54],
          [36, 50],
          [36, 92],
          [18, 88]
        ]),
        0.5
      );
      piece(
        g,
        '#eef3fa',
        Soft([
          [32, 36],
          [170, 36],
          [234, 70],
          [170, 104],
          [32, 104]
        ]),
        1
      );
      piece(
        g,
        '#e2525c',
        Soft([
          [182, 42],
          [236, 70],
          [182, 99],
          [174, 70]
        ]),
        0.4
      );
      for (const x of [74, 128]) {
        piece(g, '#f3c65c', E(x, 72, 18, 18), 0.4);
        piece(g, '#7fc3e4', E(x, 72, 12, 12), 0.3);
      }
    }
  },
  DRUM = {
    w: 200,
    h: 130,
    wide: 1.35,
    rim: 32,
    draw(g) {
      piece(
        g,
        '#4f8fd0',
        Soft([
          [24, 34],
          [176, 34],
          [172, 118],
          [28, 118]
        ]),
        1
      );
      for (let i = 0; i < 6; i++)
        line(g, '#fff3df', 5, [
          [28 + i * 24, i % 2 ? 48 : 108],
          [52 + i * 24, i % 2 ? 108 : 48]
        ]);
      piece(
        g,
        '#f7dc8c',
        Soft([
          [14, 26],
          [186, 26],
          [186, 44],
          [14, 44]
        ]),
        0.5
      );
      piece(
        g,
        '#f7dc8c',
        Soft([
          [18, 108],
          [182, 108],
          [182, 124],
          [18, 124]
        ]),
        0.5
      );
    }
  },
  CHICK = {
    w: 90,
    h: 80,
    wide: 0.46,
    draw(g, f = 0) {
      piece(g, '#f3c65c', U(E(38, 48, 26, 22), E(62, 28, 17, 16)), 1);
      piece(
        g,
        '#ee8a3c',
        Poly([
          [76, 24],
          [89, 29],
          [76, 34]
        ]),
        0.3
      );
      piece(
        g,
        '#e0a93c',
        f
          ? Soft([
              [30, 44],
              [44, 42],
              [36, 14],
              [18, 8]
            ])
          : Soft([
              [24, 44],
              [44, 42],
              [42, 58],
              [16, 60]
            ]),
        0.5
      );
      ink(g, '#3a3036', E(66, 25, 2.8, 2.8));
    }
  },
  LUMP = {
    w: 80,
    h: 100,
    wide: 0.42,
    draw(g, f = 0) {
      const c = PAINT[f][0];
      piece(
        g,
        c,
        Poly([
          [34, 80],
          [46, 80],
          [52, 96],
          [28, 96]
        ]),
        0.4
      );
      piece(
        g,
        c,
        Soft([
          [40, 6],
          [68, 26],
          [66, 58],
          [40, 84],
          [14, 58],
          [12, 26]
        ]),
        1
      );
      ink(g, '#ffffff', E(28, 30, 5, 9, 0.4));
    }
  };
/** which hangs where on the wheel, one after the other */
export const SEATS = [
  ['bad', BATH],
  ['theepot', TEAPOT],
  ['nest', NEST],
  ['wolk', CLOUD],
  ['mand', BASKET],
  ['schelp', SHELL],
  ['raket', ROCKET],
  ['trom', DRUM]
];
// [colour, name]; two of the first three make one of the others
const PAINT = [
    ['#e8505b', 'red'],
    ['#ffc531', 'yellow'],
    ['#3f8fd8', 'blue'],
    ['#fb9440', 'red yellow'],
    ['#63bd62', 'blue yellow'],
    ['#9a70d8', 'blue red']
  ],
  mixed = (a, b) => (a < 3 && b < 3 && a !== b ? [, 3, 5, 4][a + b] : -1);

const stands = (D, z, f = 0) => {
  const m = standCard({ w: D.w, h: D.h, draw: g => D.draw(g, f) }, (D.wide * D.h) / D.w, 2),
    high = (D.wide * D.h) / D.w;
  m.position.set(0, D.rim ? -high * (1 - D.rim / D.h) : 0, z);
  return m;
};

/** the eight, each a group that hangs from its rim ([0, 0, 0]: where the rider looks out) */
export const seats = () =>
  SEATS.map(([, D]) => {
    const g = new THREE.Group();
    g.add(stands(D, 0.14));
    return g;
  });

/** what they do. at(i): { x, y, z } of seat i in the world; `groups`: the coloured seats; hop(i, v): it leaps up; tilt: how far each is turned besides
 *  its swinging; race(): the whole wheel goes as fast as it can; splash(): something fell in the water near the flamingos */
export function seatPlay(S, { water, at, groups, hop, tilt, race, splash }) {
  const { root, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    index = Object.fromEntries(SEATS.map(([n], i) => [n, i])),
    since = SEATS.map(() => 99),
    LONG = { bad: 2, theepot: 1.7, nest: 1.9, wolk: 2.6, mand: 0.3, schelp: 1.9, raket: 1.5, trom: 0.5 };

  /* ---------------- bits that fly: foam, drops, fire ---------------- */
  const round = new THREE.CircleGeometry(1, 12),
    drop = new THREE.ShapeGeometry(
      new THREE.Shape(
        [
          [0, 1.5],
          [0.62, 0.1],
          [0.45, -0.7],
          [0, -1],
          [-0.45, -0.7],
          [-0.62, 0.1]
        ].map(p => new THREE.Vector2(...p))
      )
    ),
    bits = row(90, () => {
      const m = new THREE.Mesh(round, paper('#ffffff'));
      m.visible = false;
      m.userData.live = m.userData.walkIn = true;
      m.raycast = () => {};
      root.add(m);
      return { m, t: 0 };
    });
  let next = 0;
  /** one of them: where (the world), how fast, how large, its colour, how long, how hard it falls */
  const fly = (x, y, z, vx, vy, vz, r, c, life, g, geo = round) => {
    const b = bits[(next = (next + 1) % bits.length)];
    Object.assign(b, { x, y, z, vx, vy, vz, r, life, g, t: life, w: Math.random() * TAU });
    b.m.geometry = geo;
    b.m.material = paper(c);
    b.m.rotation.z = geo === drop && vx ? Math.atan2(-vx, Math.max(0.1, -vy)) * 0.5 : 0;
    b.m.visible = true;
  };

  /* ---------------- parts of their own: the shell's other half, the chick ---------------- */
  const shell = groups[index.schelp],
    back = stands(LID, -0.2),
    front = stands(LID, 0.2);
  back.position.y = front.position.y = -0.12;
  shell.add(back, front);
  const chicks = [0, 1].map(f => stands(CHICK, 0.19, f));
  groups[index.nest].add(...chicks);

  /* ---------------- paint: balloons through the air, blots on the water ---------------- */
  const balloons = row(4, () => {
      const g = new THREE.Group();
      g.userData.live = g.userData.walkIn = true;
      g.visible = false;
      g.add(...[0, 1, 2].map(f => stands(LUMP, 0, f)));
      g.traverse(o => (o.raycast = () => {}));
      root.add(g);
      return { g, t: -1 };
    }),
    shapes = row(4, k => {
      // (a blot with arms, and some drops round it)
      const pts = row(64, i => {
          const a = (i / 64) * TAU,
            q = 0.72 + 0.16 * Math.sin(a * 5 + k) + 0.12 * Math.sin(a * 8 + k * 2);
          return [Math.cos(a) * q, Math.sin(a) * q * 0.85];
        }),
        g = new THREE.Group();
      g.add(slab(pts, 0, 0.004, paper('#ffffff')));
      for (let i = 0; i < 6; i++) {
        const a = i * 1.05 + k;
        g.add(
          slab(
            circlePts(0.08 + (i % 3) * 0.035, i, 12).map(([x, z]) => [x + Math.cos(a) * 1.06, z + Math.sin(a) * 0.9]),
            0,
            0.004,
            paper('#ffffff')
          )
        );
      }
      return g;
    }),
    blots = row(18, i => {
      const g = shapes[i % 4].clone(true);
      g.userData.live = g.userData.walkIn = true;
      g.visible = false;
      g.traverse(o => {
        o.castShadow = false;
        o.raycast = () => {};
      });
      root.add(g);
      return { g, t: -1, c: 0 };
    });
  let paint = 0,
    turn = 0,
    burst = 0;
  const dye = (b, c) => {
    b.c = c;
    b.g.traverse(o => {
      if (o.isMesh) o.material = paper(PAINT[c][0]);
    });
  };
  const free = (x, z, r) =>
    inPoly(water, x, z) && edgeDist(water, x, z) > r && !(Math.abs(x + 19.4) < 0.9 + r * 0.6 && z > 7.2);
  /** a balloon from [x, y, z] (the world) to a spot on the water ([x, z] in the set's measure; none: anywhere) */
  const toss = (from, to = null) => {
    const b = balloons.find(q => q.t < 0);
    if (!b) return false;
    for (let i = 0; !to && i < 40; i++) {
      const p = [from.x - ox + (Math.random() - 0.5) * 5, 4.2 + Math.random() * 5];
      if (free(...p, 0.7)) to = p;
    }
    to ||= [-21.3, 6.4];
    b.c = paint++ % 3;
    b.from = [from.x - ox, from.y + 0.35, from.z - oz + 0.35];
    b.to = to;
    b.t = 0;
    b.long = 0.6 + from.y * 0.12;
    b.g.children.forEach((m, i) => (m.visible = i === b.c));
    b.g.visible = true;
    sfx.swish();
    return true;
  };
  const land = b => {
    const [x, z] = b.to,
      n = turn++ % blots.length,
      q = blots[n];
    Object.assign(q, { t: 0, x, z, r: 0.75 + Math.random() * 0.25, pulse: 0, mix: null });
    q.g.position.set(x, 0.046 + n * 0.0014, z);
    q.g.rotation.y = Math.random() * TAU;
    q.g.visible = true;
    dye(q, b.c);
    // (they make a third colour together, after a moment to see the two)
    for (const o of blots) {
      if (o === q || o.t < 0 || o.mix || Math.hypot(o.x - x, o.z - z) > (o.r + q.r) * 0.72) continue;
      const m = mixed(o.c, q.c);
      if (m >= 0) o.mix = q.mix = { c: m, t: 0.55 };
    }
    burst++;
    sfx.splash(0.45);
    sfx.pop();
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU;
      fly(
        x + ox,
        0.15,
        z + oz,
        Math.cos(a) * 1.3,
        2 + Math.random() * 1.3,
        Math.sin(a) * 0.8,
        0.075,
        PAINT[b.c][0],
        0.9,
        6,
        drop
      );
    }
    splash?.();
  };

  /* ---------------- a tap ---------------- */
  const trick = i => {
    const [name] = SEATS[i],
      p = at(i);
    // (once more while it is still busy: only the balloons fly as fast as she taps)
    if (since[i] < LONG[name] * 0.8 && name !== 'mand') return hop(i, 1.2);
    since[i] = 0;
    if (name === 'bad') sfx.blub();
    else if (name === 'theepot') sfx.ratchet();
    else if (name === 'nest') sfx.flutter();
    else if (name === 'wolk') sfx.rustle(0.5);
    else if (name === 'mand') {
      hop(i, 1);
      toss(p);
    } else if (name === 'schelp') sfx.knock();
    else if (name === 'raket') {
      sfx.swish();
      race();
    } else {
      sfx.thud();
      sfx.thud(1.4);
      for (let j = 0; j < 8; j++) setTimeout(() => hop(j, 2.6), Math.min((j - i + 8) % 8, (i - j + 8) % 8) * 70);
    }
  };
  let tick = 0;
  return {
    trick,
    toss,
    step(dt) {
      tick += dt;
      const now = tick > 0.05;
      if (now) tick %= 0.05;
      SEATS.forEach(([name], i) => {
        const was = since[i];
        if (was > 9) return;
        since[i] += dt;
        const s = since[i],
          k = s / LONG[name],
          p = k < 1 ? at(i) : null,
          R = Math.random;
        if (name === 'bad') {
          if (p && now && k < 0.8)
            for (let n = 0; n < 2; n++)
              fly(
                p.x + (R() - 0.5) * 1.1,
                p.y + 0.05,
                p.z + 0.3 + R() * 0.2,
                (R() - 0.5) * 0.7,
                0.5 + R() * 0.8,
                0.1,
                0.07 + R() * 0.11,
                ['#ffffff', '#dcf1f7', '#f9d9e6'][n + (R() < 0.3 ? 1 : 0)],
                1.6 + R(),
                -0.1
              );
        } else if (name === 'theepot') {
          const e = Math.min(1, Math.max(0, Math.min(k * 5, (1 - k) * 5)));
          tilt[i] = -0.62 * e;
          if (p && now && e > 0.8)
            for (let n = 0; n < 2; n++)
              fly(
                p.x + 0.72,
                p.y - 0.42 - R() * 0.1,
                p.z + 0.2,
                0.9 + R() * 0.25,
                0.1,
                0.15,
                0.075,
                R() < 0.5 ? '#c98a5c' : '#dba375',
                1.6,
                6,
                drop
              );
        } else if (name === 'wolk') {
          if (p && now && k < 0.95)
            for (let n = 0; n < 2; n++)
              fly(
                p.x + (R() - 0.5) * 1.2,
                p.y - 0.5,
                p.z + 0.1,
                0,
                -1,
                0,
                0.065,
                R() < 0.5 ? '#7fc3e4' : '#a8dbef',
                1.5,
                5,
                drop
              );
        } else if (name === 'raket') {
          if (p && now)
            for (let n = 0; n < 2; n++)
              fly(
                p.x - 0.75,
                p.y - 0.28 + (R() - 0.5) * 0.2,
                p.z + 0.1,
                -1.6 - R() * 1.6,
                (R() - 0.5) * 0.7,
                0,
                0.09 + R() * 0.1,
                ['#ffcf4a', '#fb8f3c', '#e8505b', '#eee6e0'][Math.floor(R() * 4)],
                0.55 + R() * 0.3,
                -0.3
              );
        } else if (name === 'schelp') {
          if (was < 1.25 && s >= 1.25) {
            sfx.pop();
            sfx.giggle();
            const q = at(i);
            S.confetti(q.x, q.y + 0.5, q.z + 0.3, ['#ffe9a8', '#fff6d0', '#f9c3d1'], 12, S.starGeo, 1.8);
          }
        } else if (name === 'nest') {
          if (was < 1 && s >= 1) sfx.squeak();
          if (p && now && R() < 0.35)
            fly(p.x + (R() - 0.5), p.y + 0.5, p.z + 0.3, (R() - 0.5) * 0.5, 0.2, 0, 0.05, '#fbe3a0', 1.4, 0.5);
        }
      });
      // the shell: its half goes down behind her and comes over before her; and back
      {
        const s = since[index.schelp],
          e = s > 1.9 ? 0 : Math.min(1, s * 6, Math.max(0, (1.45 - s) * 5));
        back.scale.y = Math.max(0.01, 1 - e * 2);
        back.visible = e < 0.5;
        front.scale.y = Math.max(0.01, e * 2 - 1);
        front.visible = e > 0.5;
      }
      // the chick sits on the rim, or flies round
      {
        const k = Math.min(1, since[index.nest] / LONG.nest),
          a = k * TAU,
          up = k < 1;
        chicks.forEach((m, f) => {
          m.visible = up ? Math.floor(k * 22) % 2 === f : !f;
          m.position.set(
            0.48 + (Math.cos(a) - 1) * 0.62,
            -0.08 + (up ? Math.sin(a) * 0.35 + Math.sin(k * Math.PI) * 0.75 : 0),
            Math.sin(a) > 0 || !up ? 0.2 : -0.18
          );
          m.scale.x = up && Math.sin(a) > -0.1 ? -1 : 1;
        });
      }
      for (const b of bits) {
        if (b.t <= 0) continue;
        b.t -= dt;
        b.vy -= b.g * dt;
        b.x += (b.vx + (b.g < 0 ? Math.sin(b.t * 3 + b.w) * 0.25 : 0)) * dt;
        b.y += b.vy * dt;
        b.z += b.vz * dt;
        if (b.t <= 0 || b.y < 0.04) {
          b.t = 0;
          b.m.visible = false;
          continue;
        }
        const e = Math.min(1, b.t / (b.life * 0.25), ((b.life - b.t) / b.life) * 8 + 0.3);
        b.m.position.set(b.x - ox, b.y, b.z - oz);
        b.m.scale.setScalar(b.r * e);
      }
      for (const b of balloons) {
        if (b.t < 0) continue;
        b.t += dt / b.long;
        const k = Math.min(1, b.t);
        b.g.position.set(
          b.from[0] + (b.to[0] - b.from[0]) * k,
          b.from[1] * (1 - k) + 1.15 * Math.sin(k * Math.PI) * (1 - k * 0.4),
          b.from[2] + (b.to[1] - b.from[2]) * k
        );
        b.g.rotation.z = Math.sin(b.t * 9) * 0.4;
        if (k >= 1) {
          b.t = -1;
          b.g.visible = false;
          land(b);
        }
      }
      for (const q of blots) {
        if (q.t < 0) continue;
        q.t += dt;
        q.pulse = Math.max(0, q.pulse - dt * 1.4);
        if (q.mix && (q.mix.t -= dt / 2) <= 0) {
          const { c } = q.mix;
          for (const o of blots)
            if (o.mix === q.mix && o !== q) {
              dye(o, c);
              o.pulse = 1;
              o.mix = null;
              o.t = Math.min(o.t, 5);
            }
          dye(q, c);
          q.pulse = 1;
          q.mix = null;
          sfx.blub();
        }
        const grow = Math.min(1, q.t / 0.35),
          k =
            q.r *
            (grow * (2 - grow)) *
            (1 + Math.sin(q.pulse * Math.PI) * 0.22) *
            Math.min(1, Math.max(0, (70 - q.t) / 6));
        q.g.scale.set(k, 1, k);
        if (q.t > 70) {
          q.t = -1;
          q.g.visible = false;
        }
      }
    },
    state: () => ({
      busy: SEATS.map(([n], i) => (since[i] < LONG[n] ? n : null)).filter(Boolean),
      blots: blots.filter(q => q.t >= 0).map(q => PAINT[q.c][1]),
      burst
    })
  };
}
