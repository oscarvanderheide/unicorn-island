// The three vines in the fair's jungle: before she can go in, the great doors are tied shut by a yellow, a pink and a blue one, in a
// knot. Each runs off through the wood to where it is caught, and there she gets it loose, by playing. In any order:
//   yellow   by the clearing where she came down: three big round leaves, each higher than the last. A tap is a bounce; from the
//            highest one she reaches the vine's end and comes down with it
//   pink     over the path: it hangs down out of a tree, she stands on its knot and swings. A few good swings, and up there it gives
//   blue     beside the doors, in the curled-up tail of a big shy chameleon, who is as green as the leaves he stands in
// Leaves and swing stay, to play with; the chameleon puts on another coat at every tap.
// Each vine that comes loose is seen to slip out of the knot. After the third she rings the bell again, and the doors open.
// It is a piece by itself. Taken out of set-regenboog.js, the doors open at the first ring.
import { THREE } from './kit.js';
import { piece, ink, line, rng, E, S as SM, C, P } from './cut.js';
import { LINES } from './fair.js';
import { picture } from './fair-jungle.js';

const NAMES = ['blue', 'pink', 'yellow'],
  HUE = { yellow: '#f2b63d', pink: '#e77fa6', blue: '#6f9fe0' },
  ease = u => ((u = Math.max(0, Math.min(1, u))), u * u * (3 - 2 * u));

/* ---------------- drawings ---------------- */
/** a smooth line through `pts` */
const through = pts => {
  const out = [],
    at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 9; k++) {
      const t = k / 9,
        f = n =>
          0.5 *
          (2 * b[n] +
            (c[n] - a[n]) * t +
            (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
            (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  out.push(at(pts.length - 1));
  return out;
};
const LEAFLET = (x, y, a, k) => {
  const f = (u, v) => [x + Math.sin(a) * u * k + Math.cos(a) * v * k, y - Math.cos(a) * u * k + Math.sin(a) * v * k];
  return SM([f(0, 0), f(12, -9), f(30, -8), f(44, 0), f(30, 8), f(12, 9)]);
};
const flower = (g, x, y, col, r = 1, turn = 0) => {
  for (let i = 0; i < 5; i++) {
    const a = i * 1.257 + turn;
    piece(g, col, E(x + Math.cos(a) * 9 * r, y + Math.sin(a) * 9 * r, 8 * r, 8 * r), 0.4);
  }
  ink(g, '#fbe9b4', E(x, y, 5.5 * r, 5.5 * r));
};
/** a vine through `pts`, `r` thick, with a flower of its own colour every `every` */
const vine = (g, pts, col, r = 8, every = 62) => {
  const q = through(pts);
  for (let i = 1; i < q.length; i++) piece(g, '#5f8a55', C(...q[i - 1], ...q[i], r), 0.7);
  for (let i = 1; i < q.length; i++) ink(g, '#7fae6e', C(q[i - 1][0], q[i - 1][1] - r * 0.3, q[i][0], q[i][1] - r * 0.3, r * 0.32));
  let far = every * 0.5,
    n = 0;
  for (let i = 1; i < q.length; i++) {
    const [dx, dy] = [q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]];
    far += Math.hypot(dx, dy);
    if (far < every / 2) continue;
    far -= every / 2;
    const s = n % 4 < 2 ? 1 : -1,
      a = Math.atan2(dx, -dy) + s * 1.1;
    if (n++ % 2) piece(g, n % 4 ? '#6fa76b' : '#5f9c68', LEAFLET(...q[i], a, r / 9), 0.6);
    else flower(g, q[i][0], q[i][1], col, r / 8, n);
  }
};
// over the doors, in the measure of the doors: x from their middle, y from the ground. Each goes twice round in the knot
const M = 90,
  W0 = 700,
  H0 = 480,
  over = (col, pts) => ({
    w: W0,
    h: H0,
    draw: g => vine(g, pts.map(([x, y]) => [W0 / 2 + x * M, H0 - y * M]), col, 9, 66)
  });
const OVER = {
  yellow: over(HUE.yellow, [
    [-3.55, 4.6],
    [-2.6, 3.3],
    [-1.3, 2.3],
    [-0.2, 1.7],
    [0.55, 1.2],
    [0.15, 0.75],
    [-0.5, 1.15],
    [-0.1, 1.75],
    [0.7, 1.35],
    [1.6, 0.6],
    [2.6, 0.35],
    [3.6, 0.5]
  ]),
  pink: over(HUE.pink, [
    [-3.6, 1.0],
    [-2.4, 1.05],
    [-1.3, 1.6],
    [-0.3, 1.05],
    [0.4, 0.9],
    [0.5, 1.6],
    [-0.25, 1.85],
    [-0.45, 1.2],
    [0.3, 1.45],
    [0.95, 2.5],
    [1.7, 3.35],
    [3.5, 4.5]
  ]),
  blue: over(HUE.blue, [
    [-3.55, 2.6],
    [-2.3, 2.2],
    [-1.1, 1.0],
    [0.0, 0.85],
    [0.45, 1.45],
    [-0.1, 1.6],
    [-0.35, 1.0],
    [0.4, 1.1],
    [1.05, 1.15],
    [1.6, 1.0]
  ])
};
// the blue one's last bit, from the doors forward to his tail
const lead = {
  w: 220,
  h: 140,
  draw: g =>
    vine(
      g,
      [
        [12, 12],
        [70, 34],
        [130, 78],
        [204, 112]
      ],
      HUE.blue,
      9,
      66
    )
};
// a length of it, hung from tree to tree along the path
const sling = col => ({
  w: 300,
  h: 92,
  draw: g =>
    vine(
      g,
      [
        [12, 24],
        [70, 48],
        [150, 62],
        [230, 48],
        [288, 24]
      ],
      col,
      6,
      58
    )
});
// the one she swings on: straight down, with a knot at the end to stand on
const dangling = {
  w: 110,
  h: 520,
  draw(g) {
    vine(
      g,
      [
        [55, 6],
        [58, 120],
        [52, 250],
        [57, 380],
        [55, 486]
      ],
      HUE.pink,
      6,
      92
    );
    piece(g, '#5f8a55', E(55, 492, 25, 15));
    ink(g, '#7fae6e', E(52, 488, 15, 6));
  }
};
// the end of the yellow one, with a tassel of flowers for her to take hold of
const tassel = {
  w: 120,
  h: 330,
  draw(g) {
    vine(
      g,
      [
        [60, 6],
        [66, 90],
        [54, 180],
        [60, 262]
      ],
      HUE.yellow,
      6,
      110
    );
    for (const [x, y, r] of [
      [40, 268, 1.1],
      [80, 268, 1.1],
      [60, 292, 1.35]
    ])
      flower(g, x, y, HUE.yellow, r, x);
  }
};
// a big round leaf on its stalk, seen a little from above: `k` how long the stalk is, in the leaf's own measure
const PAD = 260,
  roundLeaf = (long, c1, c2) => ({
    w: PAD,
    h: 60 + long,
    draw(g) {
      piece(
        g,
        '#5f8a55',
        SM([
          [122, 34],
          [138, 34],
          [142, long * 0.5 + 40],
          [152, long + 62],
          [112, long + 62],
          [124, long * 0.5 + 40]
        ])
      );
      piece(g, c2, E(130, 34, 118, 23));
      ink(g, c1, E(130, 29, 111, 18));
      for (const x of [-92, -58, -20, 20, 58, 92])
        line(g, c2, 3, [
          [130, 32],
          [130 + x, 27 - 8 * Math.cos(x / 60)]
        ]);
    }
  });

/* the chameleon. His coats: [body, darker, stripe, what is on it]; and how he is: [coat, eye, tail curled up, a bow] */
const COATS = [
  ['#5f9c68', '#417350', '#2f5a3c', 'leaves'],
  ['#ee9dbb', '#cf6f92', '#9c4a68', 'plain'],
  ['#e98fae', '#c96a8c', '#9c4a68', 'flowers'],
  ['#e8a04e', '#c8743a', '#8f4a3c', 'sun'],
  ['#d8543f', '#a93d3a', '#6d2a33', 'parrot'],
  ['#efe9dc', '#cfc8ba', '#9a9388', 'plain']
];
const HOW = [
  // 0 as green as the leaves, his eye shut; 1 it opens; 2 he looks at her
  [0, 'shut', 1, 0],
  [0, 'away', 1, 0],
  [0, 'open', 1, 0],
  // 3 in her pink, with a bow as she has; 4 the same, pleased
  [1, 'open', 1, 1],
  [1, 'glad', 1, 1],
  // 5 in flowers, his tail let go
  [2, 'glad', 0, 0],
  // after that a coat for every tap
  [3, 'open', 0, 0],
  [4, 'open', 0, 0],
  [5, 'open', 0, 0],
  [1, 'glad', 0, 1],
  [0, 'open', 0, 0]
];
const CHAMELEON = {
  w: 660,
  h: 335,
  frames: HOW.length,
  still: true,
  size: 1.5,
  draw(g, f = 0) {
    const [coat, eye, curled, bow] = HOW[f],
      [body, dark, stripe, on] = COATS[coat];
    const leg = (x, y, dx, c) => {
      piece(g, c, C(x, y, x + dx, 268, 20, 15));
      piece(g, c, C(x + dx, 268, x + dx + 6, 306, 15, 12));
      piece(g, c, C(x + dx - 12, 314, x + dx + 26, 314, 9, 9));
    };
    leg(440, 190, 30, dark);
    leg(250, 200, -30, dark);
    if (curled) {
      piece(g, body, C(230, 178, 120, 138, 34, 20));
      piece(g, body, E(96, 196, 62, 62));
      ink(g, dark, E(96, 196, 45, 45));
      piece(g, body, E(102, 202, 27, 27), 0.6);
      ink(g, dark, E(104, 204, 10, 10));
    } else {
      // (let go: a long lazy line with its tip up)
      const q = through([
        [240, 176],
        [170, 196],
        [100, 262],
        [44, 270],
        [22, 232],
        [44, 212]
      ]);
      for (let i = 1; i < q.length; i++) piece(g, body, C(...q[i - 1], ...q[i], 34 - (i / q.length) * 25), 0.8);
    }
    piece(g, body, SM([[170, 190], [200, 110], [300, 52], [410, 70], [480, 130], [470, 200], [380, 232], [250, 228]])); // prettier-ignore
    for (let i = 0; i < 9; i++) {
      const y = k => 108 - Math.sin((k / 8) * 3.14) * 52;
      piece(g, dark, P([[214 + i * 28, y(i)], [230 + i * 28, y(i) - 30], [246 + i * 28, y(i + 0.6)]]), 0.4); // prettier-ignore
    }
    ink(g, body, SM([[190, 180], [214, 118], [300, 66], [404, 82], [462, 136], [450, 190], [370, 216], [250, 212]])); // prettier-ignore
    const R = rng(41),
      spot = () => {
        const a = R() * 6.3,
          r = Math.sqrt(R());
        return [325 + Math.cos(a) * r * 118, 146 + Math.sin(a) * r * 56];
      };
    if (on === 'leaves')
      for (let i = 0; i < 12; i++) ink(g, i % 2 ? '#75ab70' : '#4e8759', LEAFLET(...spot(), (i % 5) * 0.5 - 1, 0.95));
    if (on === 'flowers')
      for (let i = 0; i < 17; i++) {
        const [x, y] = spot();
        for (let k = 0; k < 5; k++) ink(g, i % 2 ? '#fff3e4' : '#f8d0dc', E(x + Math.cos(k * 1.257) * 8, y + Math.sin(k * 1.257) * 8, 7, 7));
        ink(g, '#f7dc8a', E(x, y, 5, 5));
      }
    if (on === 'sun') {
      for (const x of [222, 256, 404, 438]) line(g, '#c87238', 4, [[x, 112], [x, 206]]); // prettier-ignore
      for (let i = 0; i < 10; i++) {
        const a = i * 0.628;
        ink(g, '#f4c65a', P([[330 + Math.cos(a - 0.2) * 36, 142 + Math.sin(a - 0.2) * 36], [330 + Math.cos(a) * 64, 142 + Math.sin(a) * 64], [330 + Math.cos(a + 0.2) * 36, 142 + Math.sin(a + 0.2) * 36]])); // prettier-ignore
      }
      ink(g, '#f9dc8c', E(330, 142, 37, 37));
      for (const x of [317, 343]) line(g, '#a5633a', 3.5, [[x - 6, 138], [x, 142], [x + 6, 138]]); // prettier-ignore
      line(g, '#a5633a', 3.5, [[320, 156], [330, 160], [340, 156]]); // prettier-ignore
    }
    if (on === 'parrot')
      for (const [x, c] of [
        [236, '#3f73b8'],
        [268, '#f2c65c'],
        [300, '#6ea56c']
      ])
        ink(g, c, SM([[x - 26, 96 + (300 - x) * 0.3], [x + 16, 112], [x + 22, 160], [x - 14, 204], [x - 34, 158]])); // prettier-ignore
    leg(410, 200, 6, body);
    leg(280, 206, 4, body);
    // his head with its crest, a long smile, and one eye that goes its own way
    piece(g, body, SM([[430, 140], [440, 60], [500, 28], [548, 78], [618, 118], [628, 146], [570, 176], [480, 186]])); // prettier-ignore
    line(g, stripe, 5, eye === 'glad' ? [[624, 138], [592, 156], [540, 158], [504, 138]] : [[622, 146], [590, 153], [540, 153], [512, 146]]); // prettier-ignore
    piece(g, dark, E(528, 98, 34, 33));
    piece(g, body, E(528, 98, 26, 25), 0.5);
    if (eye === 'shut' || eye === 'glad') line(g, stripe, 5, eye === 'glad' ? [[513, 103], [528, 91], [543, 103]] : [[513, 98], [528, 103], [543, 98]]); // prettier-ignore
    else {
      const x = eye === 'away' ? 534 : 522;
      piece(g, '#fffaf0', E(528, 98, 16, 16), 0.3);
      ink(g, '#2c2433', E(x, 100, 9, 9));
      ink(g, '#ffffff', E(x + 3, 96, 3, 3));
    }
    ink(g, 'rgba(240,120,120,.4)', E(562, 138, 13, 7));
    if (bow) {
      piece(g, '#d8456e', SM([[494, 34], [452, 8], [444, 44], [490, 42]])); // prettier-ignore
      piece(g, '#d8456e', SM([[502, 34], [544, 10], [550, 46], [506, 42]])); // prettier-ignore
      piece(g, '#e9668a', E(498, 38, 11, 11), 0.5);
    }
  }
};

/* ---------------- where ---------------- */
const D = LINES.doors,
  DOOR = LINES.wall.z + 0.66,
  // the highest of the three leaves is the last: [x, z, how high it is]
  LEAVES = [
    [-26.35, 35.0, 0.62],
    [-25.0, 34.9, 1.12],
    [-23.6, 34.95, 1.62]
  ],
  // (how high the yellow one is caught; it is 2.6 long)
  END = 6.1,
  // the swing hangs from up here
  HOOK = [-18.2, 36.55, 5.4],
  ROPE = 4.95,
  SHY = [0.75, 29.65],
  // where the parrot sits by each, and where she comes to for it
  BY = {
    blue: [1.75, 28.3, 1.4],
    pink: [-21.05, 35.1, 1.95, 1],
    yellow: [-25.55, 33.65, 2.35, -1]
  },
  FROM = { blue: [-1.15, 29.9], pink: [-17.3, 37.2], yellow: [-25.9, 36.0] };

export function vines(S, fair) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]);
  const live = (into = root) => {
    const g = new THREE.Group();
    g.userData.live = g.userData.walkIn = true;
    into.add(g);
    return g;
  };
  /* ---- how far she is ---- */
  const mine = () => ((S.gear.fair ||= {}).vines ||= {}),
    loose = n => fair.gate('doors') || !!S.gear.fair?.vines?.[n],
    tied = () => NAMES.some(n => !loose(n)),
    // (she has to have seen the doors, or nothing that comes loose would mean anything to her)
    ready = () => fair.at() === 'jungle' && !!S.gear.fair?.leaves;

  /* ---- over the doors ---- */
  const wall = live(),
    knot = {};
  NAMES.forEach((n, i) => {
    const m = picture('fair-over-' + n, OVER[n], H0 / M, 4, 1.6);
    const g = live(wall);
    g.position.set(D.x, 0, DOOR + 0.16 + i * 0.05);
    m.userData.walkIn = true;
    g.add(m);
    knot[n] = { g, k: 0, z: g.position.z, side: n === 'blue' ? 1 : -1 };
  });
  const tail = live(),
    tailPic = picture('fair-blauweind', lead, 1.5, 4, 1.6);
  tailPic.position.y = -0.3;
  tailPic.userData.walkIn = true;
  tail.add(tailPic);
  /* ---- along the path: the yellow one all the way, the pink one from the swing ---- */
  const wood = fair.parts.jungle,
    lines = { yellow: [], pink: [], blue: [] },
    hangUp = (n, pts) => {
      for (const [x, z, y] of pts) {
        const m = picture('fair-sling-' + n, sling(HUE[n]), 0.78, 4),
          g = live(wood.wood);
        m.position.y = -0.55;
        m.userData.walkIn = true;
        m.castShadow = false;
        g.position.set(x, y, z);
        g.add(m);
        lines[n].push({ g, y });
      }
    };
  hangUp('yellow', [
    [-21.9, 35.35, 2.75],
    [-19.5, 36.28, 2.85],
    [-17.1, 36.28, 2.75],
    [-14.7, 35.3, 2.75],
    [-12.3, 33.42, 2.7],
    [-9.9, 33.42, 2.75],
    [-7.5, 32.95, 2.7]
  ]);
  hangUp('pink', [
    [-16.2, 36.34, 2.2],
    [-13.8, 34.6, 2.3],
    [-11.4, 33.5, 2.15],
    [-9.0, 33.36, 2.25],
    [-6.7, 32.85, 2.2]
  ]);

  /* ---- a vine comes loose: she has it, and at the doors it slips out of the knot. Cut there, and back ---- */
  const at2 = (x, z) => ({ ax: S.at([x, 0])[0], az: S.at([0, z])[1], fx: 0, fz: 0, fy: 0, dof: 0.35, range: 5 }),
    KNOT = { ...at2(D.x, 28.6), span: 10.4, tall: 7.2, rise: 0.15, riseTall: 0.2, ly: 1.75 };
  let slip = null;
  const away = q => {
    q.g.visible = q.k < 1;
    // first it only tugs and shakes, then it goes slack, and off to the side behind the bushes
    const tug = Math.sin(Math.min(1, q.k / 0.3) * Math.PI) * Math.sin(q.k * 95) * 0.02,
      e = ease((q.k - 0.28) / 0.72);
    q.g.rotation.z = tug - q.side * 0.12 * e;
    q.g.position.x = D.x + q.side * 9 * e * e;
    q.g.scale.y = 1 - 0.55 * e;
  };
  const release = (n, there) => {
    if (loose(n)) return;
    mine()[n] = true;
    S.save();
    slip = { n, t: 0, cut: !there };
    S.play(film);
  };
  const NOTES = { blue: [523, 659, 784], pink: [587, 740, 880], yellow: [659, 831, 988] };
  const film = {
    cinema: true,
    shot: undefined,
    step(dt) {
      const { n, cut } = slip,
        was = slip.t,
        at = s => was < s && slip.t >= s,
        from = cut ? 1.5 : 0.6;
      slip.t += dt;
      const u = slip.t - from,
        rest = NAMES.filter(q => !loose(q)).length;
      if (at(0.1)) sfx.whoosh();
      // (what hung along the path drops, the nearest first)
      lines[n].forEach((q, i) => (q.g.position.y = q.y - 4.2 * ease((slip.t - 0.15 - i * 0.12) / 0.9)));
      if (at(from)) {
        film.shot = KNOT;
        if (cut) S.cut('to the doors, where her vine slips out of the knot');
      }
      if (at(from + 0.8)) sfx.squeeze();
      knot[n].k = Math.max(0, Math.min(1, (u - 0.7) / 2.6));
      if (at(from + 1.6)) sfx.rustle(1.2);
      NOTES[n].forEach((f, i) => at(from + 2.3 + i * 0.24) && sfx.note(f));
      // the last one: the great doors can move again
      if (!rest && at(from + 3.3)) {
        sfx.thud();
        sfx.boom && sfx.boom();
        fair.parts.bell?.shiver(1);
      }
      const end = from + (rest ? 3.9 : 4.9);
      if (at(end)) {
        film.shot = undefined;
        if (cut) S.cut('back to her');
        knot[n].k = 1;
        girl.hopV = 2.2;
        sfx.giggle && sfx.giggle();
      }
      if (slip.t > end + 0.9) {
        slip = null;
        S.stopPlay();
        fair.parts.parrot?.call();
        wait = 1.2;
      }
    }
  };

  /* ---------------- the three round leaves ---------------- */
  const pads = LEAVES.map(([x, z, h], i) => {
    const long = (h / 1.45) * PAD - 26,
      m = picture('fair-rondblad' + i, roundLeaf(long, ...(i % 2 ? ['#7bb277', '#5a9764'] : ['#86b97c', '#639a63'])), ((60 + long) * 1.45) / PAD, 4),
      g = live(wood.wood);
    m.userData.walkIn = true;
    g.position.set(x, 0, z);
    g.add(m);
    return { g, x, z, h, dip: 0, v: 0 };
  });
  const end = live(wood.hang),
    endPic = picture('fair-kwast', tassel, 2.6, 4);
  endPic.position.y = -2.6;
  endPic.userData.walkIn = true;
  end.add(endPic);
  const endAt = [LEAVES[2][0], LEAVES[2][1] - 0.06];
  const G = 13;
  let hop = null;
  const jump = (to, high) => {
    // from where her feet are to leaf `to` (-1: the ground), over the top
    const [tx, tz, ty] = to < 0 ? [FROM.yellow[0], FROM.yellow[1], 0] : LEAVES[to],
      top = Math.max(hop.y, ty) + high,
      up = Math.sqrt(2 * G * (top - hop.y)),
      T = up / G + Math.sqrt((2 * (top - ty)) / G);
    Object.assign(hop, { to, up, T, t: 0, from: [hop.x, hop.y, hop.z], tx, ty, tz, big: high > 0.9 });
    if (hop.on >= 0) pads[hop.on].v = 3;
    sfx.boing();
  };
  const bounce = {
    look: S.at([-24.7, 35.6]),
    rate: 1.4,
    shot: { ...at2(-24.0, 35.7), span: 11.5, tall: 8.4, rise: 0.17, riseTall: 0.24, ly: 1.7, dof: 0.45, range: 4 },
    step(dt, inp) {
      hop.idle += dt;
      const pushed = !!(inp.x || inp.y || inp.act);
      if (pushed && !hop.held) {
        // (up, to the right, or on her: on; to the left: one back; straight down: off)
        hop.want = inp.y < 0 || inp.x > 0 || inp.act ? 2 : inp.x < 0 ? Math.max(0, hop.on - 1) : -1;
        hop.idle = 0;
      }
      hop.held = pushed;
      if (hop.grab !== undefined) {
        // she has it: down she comes with it, slowly, and it comes along out of the tree
        hop.grab += dt;
        const k = ease((hop.grab - 0.35) / 1.7);
        hop.y = hop.gy * (1 - k);
        hop.z = hop.gz + (FROM.yellow[1] - hop.gz) * k;
        end.position.y = END - (hop.gy - hop.y);
        end.position.z = endAt[1] + (hop.z - hop.gz) * 0.9;
        end.rotation.z = Math.sin(hop.grab * 4) * 0.05;
        girl.poseName = 'up';
        girl.view = 'front';
        if (k >= 1) {
          done();
          return release('yellow');
        }
      } else if (hop.sag >= 0) {
        // the leaf gives under her, and up she goes again
        hop.sag += dt;
        const q = pads[hop.on];
        q.dip = -Math.sin(Math.min(1, hop.sag / 0.2) * Math.PI) * (hop.big ? 0.3 : 0.18);
        q.v = 0;
        hop.y = q.h + q.dip;
        girl.poseName = null;
        if (hop.sag > 0.2) {
          hop.sag = -1;
          hop.y = q.h;
          const w = hop.want;
          hop.want = null;
          // a tap: on to the next leaf, and from the last one up, high. No tap: small bounces, and after a while she hops off
          if (w === -1 || (hop.idle > 5 && w === null)) jump(-1, 0.35);
          else if (w === 2) hop.on < 2 ? jump(hop.on + 1, 0.55) : jump(2, 1.05);
          else if (w !== null) jump(w, w === hop.on ? 0.6 : 0.45);
          else jump(hop.on, 0.2);
          if (hop.big) S.confetti(...world(hop), ['#86b97c', '#a9cf8f', '#5a9764'], 6, undefined, 1.8);
        }
      } else {
        hop.t += dt;
        const k = Math.min(1, hop.t / hop.T);
        hop.x = hop.from[0] + (hop.tx - hop.from[0]) * k;
        hop.z = hop.from[2] + (hop.tz + 0.04 - hop.from[2]) * k;
        hop.y = hop.from[1] + hop.up * hop.t - (G * hop.t * hop.t) / 2;
        const goes = hop.up - G * hop.t;
        girl.view = Math.abs(hop.tx - hop.from[0]) > 0.3 ? 'side' : 'front';
        if (Math.abs(hop.tx - hop.from[0]) > 0.3) girl.face = Math.sign(hop.tx - hop.from[0]);
        girl.poseName = goes > -1 ? 'up' : null;
        // (on her highest jump from the highest leaf her hands are at it)
        if (hop.big && hop.on === 2 && hop.to === 2 && goes < 0.5 && ready() && !loose('yellow')) {
          hop.grab = 0;
          hop.gy = hop.y;
          hop.gz = hop.z;
          sfx.pluck ? sfx.pluck() : sfx.pop();
        } else if (k >= 1) {
          if (hop.to < 0) {
            sfx.thud();
            return done();
          }
          hop.on = hop.to;
          hop.y = hop.ty;
          hop.sag = 0;
        }
      }
      put();
    }
  };
  const world = q => [q.x + ox, q.y + 0.1, q.z + oz];
  const put = () => {
    girl.x = hop.x + ox;
    girl.z = hop.z + oz;
    girl.lift = Math.max(0, hop.y);
  };
  const done = () => {
    hop.y = 0;
    put();
    hop = null;
    girl.lift = 0;
    girl.poseName = null;
    S.stopPlay();
  };
  const climb = i => () => {
    if (wood.wood.position.y < -1) return 'on';
    if (S.playing()) return;
    S.walkThen(
      ...S.at(FROM.yellow),
      () => {
        if (S.playing()) return;
        hop = { x: girl.x - ox, y: 0, z: girl.z - oz, on: -1, sag: -1, want: null, idle: 0, held: true };
        S.play(bounce);
        jump(0, 0.45);
      },
      0.6
    );
  };
  pads.forEach((q, i) => S.tap(q.g, climb(i), 'rondblad' + i));
  S.tap(end, climb(2), 'gele rank');

  /* ---------------- the swing ---------------- */
  const swing = live(wood.hang),
    swingPic = picture('fair-schommelrank', dangling, ROPE + 0.12, 4);
  swingPic.position.y = -ROPE - 0.12;
  swingPic.userData.walkIn = true;
  swing.position.set(HOOK[0], HOOK[2], HOOK[1]);
  swing.add(swingPic);
  // (a thin thing: a finger beside it is for it too)
  const wide = (into, w, h, y) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true }));
    m.position.set(0, y, -0.03);
    m.userData.walkIn = true;
    into.add(m);
  };
  wide(swing, 1.1, 3.4, -ROPE + 1.6);
  wide(end, 1.1, 1.9, -2.1);
  let ang = 0,
    spin = 0,
    ride = null;
  const hold = () => {
    girl.x = HOOK[0] + Math.sin(ang) * ROPE + ox;
    girl.z = HOOK[1] + 0.05 + oz;
    girl.lift = HOOK[2] - Math.cos(ang) * ROPE;
    girl.lean = ang;
    girl.view = 'side';
    girl.poseName = 'hold';
    if (Math.abs(spin) > 0.12) girl.face = Math.sign(spin);
  };
  const swinging = {
    look: S.at([HOOK[0], HOOK[1]]),
    rate: 1.4,
    shot: { ...at2(HOOK[0], 36.8), span: 11.5, tall: 8.4, rise: 0.17, riseTall: 0.24, ly: 1.7, dof: 0.45, range: 4 },
    step(dt, inp) {
      ride.t += dt;
      ride.idle += dt;
      const pushed = !!(inp.x || inp.y || inp.act);
      if (ride.fly) {
        // (off it: on with the swing she had, and down on the path)
        const f = ride.fly;
        f.t += dt;
        const k = Math.min(1, f.t / f.T);
        girl.x = f.x + (f.tx - f.x) * k;
        girl.z = f.z + (f.tz - f.z) * k;
        girl.lift = Math.max(0, f.y + f.up * f.t - (G * f.t * f.t) / 2);
        girl.lean *= 1 - Math.min(1, dt * 6);
        girl.poseName = 'up';
        if (k < 1) return;
        const gave = ride.gave;
        ride = null;
        girl.lift = girl.lean = 0;
        girl.poseName = null;
        sfx.thud();
        S.stopPlay();
        return void (gave && release('pink'));
      }
      if (pushed && !ride.held && inp.y > 0 && !inp.x) ride.off = true;
      else if (pushed && !ride.held) {
        // every push is one, whenever it comes: it goes along with the way she swings, or the way she pushes when she hangs still
        const s = Math.abs(spin) > 0.15 ? Math.sign(spin) : Math.sign(inp.x || -ang || 1);
        spin += s * (ride.n < 6 ? 0.62 : 0.4);
        ride.n++;
        ride.idle = 0;
        sfx.whoosh();
      }
      ride.held = pushed;
      const top = Math.sqrt(ang * ang + (spin * spin * ROPE) / G);
      if (top > 0.82) spin *= 1 - dt * 1.5;
      hold();
      if (ride.t < 0.4) {
        // (up onto it)
        const k = ease(ride.t / 0.4);
        girl.x = ride.from[0] + (girl.x - ride.from[0]) * k;
        girl.z = ride.from[1] + (girl.z - ride.from[1]) * k;
        girl.lift = girl.lift * k + Math.sin(k * Math.PI) * 0.35;
      }
      // at the end of a good high swing it gives, up there in the tree
      if (ride.n >= 3 && Math.abs(spin) < 0.25 && Math.abs(ang) > 0.3 && ready() && !loose('pink') && !ride.gave) {
        ride.gave = ride.t;
        S.confetti(HOOK[0] + ox, 3.4, HOOK[1] + oz, ['#e77fa6', '#f6c0d0', '#6fa76b'], 16, undefined, 2.6);
        sfx.pop();
      }
      if (ride.gave || ride.off || ride.idle > 6.5) {
        // (off at the middle, forwards)
        if (Math.abs(ang) > 0.14) return;
        const go = Math.max(-1.3, Math.min(1.3, spin * 1.2)),
          up = 2.2;
        const y = girl.lift,
          T = (up + Math.sqrt(up * up + 2 * G * y)) / G;
        ride.fly = { x: girl.x, y, z: girl.z, tx: girl.x + go, tz: FROM.pink[1] + oz, up, T, t: 0 };
      }
    }
  };
  const getOn = () => {
    if (wood.wood.position.y < -1) return 'on';
    if (S.playing()) return;
    S.walkThen(
      ...S.at(FROM.pink),
      () => {
        if (S.playing()) return;
        ride = { t: 0, n: 0, idle: 0, held: true, from: [girl.x, girl.z] };
        ang = -0.02;
        spin = 0.75;
        S.play(swinging);
        sfx.hop();
      },
      0.6
    );
  };
  S.tap(swing, getOn, 'schommelrank');

  /* ---------------- the chameleon ---------------- */
  const shy = S.figure('kameleon', CHAMELEON);
  let mood = 0,
    since = 9,
    out = 0,
    blink = 0,
    reach = false;
  const touch = () => {
    if (S.playing()) return;
    since = 0;
    girl.view = 'side';
    girl.face = 1;
    if (loose('blue')) {
      // another coat, as he likes it
      mood = mood < 6 || mood >= HOW.length - 1 ? 6 : mood + 1;
      shy.hopV = 1.5;
      sfx.pop();
      return sfx.chime();
    }
    if (mood < 2) {
      // she pulls at the blue one, and among the leaves an eye opens
      girl.poseName = 'hold';
      reach = true;
      knot.blue.tug = 1;
      mood = 2;
      sfx.rustle();
      return sfx.peep();
    }
    if (mood === 2) {
      // out he comes: he wants to look like her
      mood = 3;
      shy.hopV = 1.4;
      sfx.pop();
      return sfx.giggle && sfx.giggle();
    }
    // she strokes him, and he is so pleased that he lets go
    girl.poseName = 'hold';
    reach = true;
    if (!ready()) return void (mood = 4);
    mood = 5;
    shy.hopV = 1.8;
    sfx.chime();
    release('blue', true);
  };
  shy.onTap = () => {
    if (wall.position.y < -1 || S.playing()) return;
    S.walkThen(...S.at(FROM.blue), touch, 0.5);
  };

  /* ---------------- who shows the way ---------------- */
  let aim = null,
    wait = 0,
    seen = false,
    still = 0;
  const near = n => Math.hypot(girl.x - ox - FROM[n][0], girl.z - oz - FROM[n][1]);
  fair.parts.vines = {
    tied,
    /** at the doors she has seen that they are held: the parrot goes to the nearest vine */
    held: () => {
      seen = mine().seen = true;
      S.save();
      wait = 0.4;
    },
    /** the whole knot pulls tight (0 .. 1), as the doors try to move */
    strain: k => {
      for (const n of NAMES) if (!loose(n)) knot[n].g.position.z = knot[n].z + 0.1 * k;
    },
    /** a tap on the parrot: to the vine he sits by */
    go: () => aim && { blue: shy.onTap, pink: getOn, yellow: climb(2) }[aim]()
  };
  for (const n of NAMES) fair.parts.parrot.spot(n, BY[n], BY[n][3]);

  return {
    step({ dt }) {
      const here = S.where() === 'regenboog',
        now = S.playing(),
        first = here && fair.at() === 'jungle',
        down = fair.parts.bell?.sunk() || 0;
      if (slip && now !== film) slip = null;
      if (hop && now !== bounce) hop = null;
      if (ride && now !== swinging) ride = null;
      wall.position.y = -6.3 * down;
      wall.visible = down < 1;
      for (const n of NAMES) {
        const q = knot[n];
        if (slip?.n !== n) q.k = loose(n) ? 1 : 0;
        away(q);
        if (q.tug > 0) {
          q.tug = Math.max(0, q.tug - dt * 1.4);
          q.g.rotation.z += Math.sin(q.tug * 34) * 0.012 * q.tug;
        }
        for (const l of lines[n]) {
          if (slip?.n !== n) l.g.position.y = loose(n) ? -9 : l.y;
          l.g.visible = l.g.position.y > l.y - 4;
        }
      }
      // the round leaves give under her, and come up again
      for (const q of pads) {
        q.v += (-q.dip * 160 - q.v * 7) * dt;
        q.dip += q.v * dt;
        q.g.position.y = Math.max(-0.3, q.dip);
      }
      if (!hop) {
        end.position.set(endAt[0], END, endAt[1]);
        end.rotation.z = Math.sin(still * 1.3) * 0.05;
      }
      end.visible = !loose('yellow') || hop?.grab !== undefined;
      // the swing: a real one, that dies down
      still += dt;
      for (let i = 0; i < 2; i++) {
        spin += (-(G / ROPE) * Math.sin(ang) - spin * (ride ? 0.1 : 1.6)) * (dt / 2);
        ang += spin * (dt / 2);
      }
      swing.rotation.z = ang + (ride ? 0 : Math.sin(still * 0.9) * 0.02);
      // the chameleon: half behind the leaves until he dares
      since += dt;
      blink += dt;
      if (reach && since > 0.9) {
        reach = false;
        if (girl.poseName === 'hold') girl.poseName = null;
      }
      if (loose('blue') && mood < 5) mood = 5;
      if (!loose('blue') && mood > 4) mood = 0;
      // (nobody there any more: he is green again)
      if (!loose('blue') && mood && since > 25 && near('blue') > 5) mood = 0;
      out += ((mood > 2 ? 1 : 0) - out) * Math.min(1, dt * 2.2);
      shy.x = SHY[0] + 0.45 - 0.45 * out + ox;
      shy.z = SHY[1] + oz;
      shy.face = 1;
      // (its last bit is in his tail; once he lets go it goes with the rest)
      {
        const q = knot.blue;
        tail.visible = q.k < 1 && wall.visible;
        tail.position.set(SHY[0] - 2.02 + 0.45 * (1 - out) * 0.6 + 4 * ease((q.k - 0.28) / 0.6), wall.position.y - 1.6 * ease((q.k - 0.2) / 0.6), SHY[1] + 0.06);
        tail.rotation.z = q.tug > 0 ? Math.sin(q.tug * 34) * 0.03 * q.tug : 0;
      }
      // (he goes down with the leaves he stands in)
      shy.y = 0;
      shy.floatY = -9.2 * down;
      shy.g.visible = down < 0.98;
      const f = mood < 2 && near('blue') < 4 && blink % 4 > 2.6 ? 1 : mood;
      if (shy.frame !== f) shy.setFrame(f);

      /* the parrot goes on ahead to the vine nearest her, once she knows; and calls when she stands about */
      const bird = fair.parts.parrot;
      if (!first || !ready()) return void (aim = null);
      seen ||= !!mine().seen;
      if (now || !seen) return;
      wait = Math.max(0, wait - dt);
      if (wait) return;
      if (aim && loose(aim)) aim = null;
      if (!tied()) return void (bird.at() !== 3 && bird.to(3));
      if (!aim) aim = NAMES.filter(n => !loose(n)).sort((a, b) => near(a) - near(b))[0];
      const i = bird.index(aim);
      if (bird.at() !== i && bird.at() >= 0) bird.to(i);
    },
    toys: {
      ranken: {
        state: () => ({
          loose: NAMES.filter(loose),
          aim,
          slip: slip ? +slip.t.toFixed(1) : -1,
          leaf: hop ? hop.on : null,
          pushes: ride ? ride.n : null,
          swing: +ang.toFixed(2),
          mood
        }),
        /** (for tests of what comes after them) all three loose, or this one */
        free: n => (n ? [n] : NAMES).forEach(q => (mine()[q] = mine().seen = true))
      }
    },
    spots: {
      rondblad: [LEAVES[0][0], LEAVES[0][2], LEAVES[0][1]],
      schommelrank: [HOOK[0], 1.6, HOOK[1]],
      kameleon: [SHY[0], 0.8, SHY[1]]
    }
  };
}
