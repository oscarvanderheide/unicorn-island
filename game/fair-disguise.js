// In disguise: behind the great doors a surprise for her is being made, so she is the one who may not come in. Animals may.
//   the lion      she pushes the leaves apart, hears steps, and ducks behind a bush. The lion strolls past, rings, two eyes look at him,
//                 and the doors slide open for him, and shut again
//   she           rings too: the eyes get a fright, shake no, and the hatch slams. The parrot puts up a mane and roars: aha
//   the outfit    three things, in any order, each on her at once (lion-suit.js):
//                   m   the mane, a big orange flower that hangs high up by the clearing: bounce by bounce over three round leaves
//                   s   the tail, the tassel under the swing on the path: a few good swings, and it comes off
//                   n   the nose, a berry by the doors: a shy chameleon shoots at it with his tongue, and it lands on her
//                 with half of it on she may ring as well: the eyes look at each thing, and doubt, and no
//   the doors     (fair-doors.js) with all of it on they fall for it. Inside she shakes it off, and the wind takes it
// Leaves and swing stay, to play with; the chameleon puts on another coat at every tap.
// It is a piece by itself. Taken out of set-regenboog.js, the doors open at the first ring.
import { THREE } from './kit.js';
import { piece, ink, line, rng, E, S as SM, C, P } from './cut.js';
import { LINES } from './fair.js';
import { picture } from './fair-jungle.js';
import { bubbleOver } from './bubble.js';
import { drawKid } from './kids.js';
import { maneBehind, maneFront, tuft } from './lion-suit.js';

const ALL = ['m', 's', 'n'],
  ease = u => ((u = Math.max(0, Math.min(1, u))), u * u * (3 - 2 * u)),
  // 1 between a and b, with soft ends of `s` long
  during = (t, a, b, s = 0.25) => ease((t - a) / s) * (1 - ease((t - b) / s));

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
/** a liana through `pts`, `r` thick, a leaf every `every` */
const vine = (g, pts, r = 8, every = 62) => {
  const q = through(pts);
  for (let i = 1; i < q.length; i++) piece(g, '#5f8a55', C(...q[i - 1], ...q[i], r), 0.7);
  for (let i = 1; i < q.length; i++)
    ink(g, '#7fae6e', C(q[i - 1][0], q[i - 1][1] - r * 0.3, q[i][0], q[i][1] - r * 0.3, r * 0.32));
  let far = every * 0.5,
    n = 0;
  for (let i = 1; i < q.length; i++) {
    const [dx, dy] = [q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]];
    far += Math.hypot(dx, dy);
    if (far < every) continue;
    far -= every;
    const s = n % 2 ? 1 : -1;
    piece(g, n++ % 2 ? '#6fa76b' : '#5f9c68', LEAFLET(...q[i], Math.atan2(dx, -dy) + s * 1.1, r / 9), 0.6);
  }
};
// the one she swings on: straight down, with a knot at the end to stand on; and under the knot its tassel, a card by itself
const dangling = {
  w: 110,
  h: 520,
  draw(g) {
    vine(g, [[55, 6], [58, 120], [52, 250], [57, 380], [55, 486]], 6, 74); // prettier-ignore
    piece(g, '#5f8a55', E(55, 492, 25, 15));
    ink(g, '#7fae6e', E(52, 488, 15, 6));
  }
};
const tasselPic = {
  w: 90,
  h: 90,
  draw(g) {
    piece(g, '#8fae5a', C(45, 8, 45, 30, 5));
    tuft(g, 45, 24, Math.PI, 1.35);
  }
};
// the big flower she makes her mane of: it hangs with its face to us
const FW = 170,
  bigFlower = {
    w: FW,
    h: FW,
    draw(g) {
      maneBehind(g, 85, 85, 42);
      maneFront(g, 85, 85, 42, false);
      piece(g, '#8f4a27', E(85, 85, 33, 33), 0.5);
      piece(g, '#e9b64c', E(85, 85, 25, 25), 0.4);
      for (let i = 0; i < 9; i++) ink(g, '#b9762c', E(85 + Math.cos(i * 2.4) * (4 + i * 2), 85 + Math.sin(i * 2.4) * (4 + i * 2), 3, 3));
    }
  },
  flowerStalk = { w: 110, h: 330, draw: g => vine(g, [[55, 6], [62, 100], [48, 200], [55, 322]], 7, 80) }; // prettier-ignore
// dark berries on a long stalk that hangs over out of the leaves; the lowest one is a card by itself
const BERRY = '#5b3448',
  berry = {
    w: 40,
    h: 40,
    draw(g) {
      piece(g, BERRY, E(20, 20, 15, 14));
      ink(g, 'rgba(255,255,255,.55)', E(15, 15, 4, 3));
    }
  },
  sprig = {
    w: 300,
    h: 300,
    draw(g) {
      vine(g, [[270, 292], [250, 190], [190, 100], [110, 58], [44, 76]], 6, 58); // prettier-ignore
      for (const [x, y, l] of [
        [84, 62, 22],
        [118, 58, 26],
        [150, 72, 22]
      ]) {
        piece(g, '#5f8a55', C(x, y, x, y + l, 2.4), 0.3);
        piece(g, BERRY, E(x, y + l + 13, 15, 14));
        ink(g, 'rgba(255,255,255,.55)', E(x - 5, y + l + 8, 4, 3));
      }
      piece(g, '#5f8a55', C(46, 74, 44, 94, 2.4), 0.3);
    }
  },
  tonguePic = {
    w: 200,
    h: 34,
    draw(g) {
      piece(g, '#e5738d', C(8, 17, 180, 17, 6, 8));
      piece(g, '#ee8fa6', E(184, 17, 14, 13));
    }
  };
// the bush she ducks behind: thick, round leaves in layers
const hideBush = {
  w: 330,
  h: 190,
  draw(g) {
    for (const [x, y, r, c] of [
      [70, 128, 52, '#3f7049'],
      [262, 130, 50, '#3f7049'],
      [122, 92, 56, '#4b8456'],
      [210, 90, 58, '#4b8456'],
      [166, 118, 62, '#5a9764'],
      [94, 144, 42, '#5a9764'],
      [240, 146, 42, '#5a9764']
    ]) {
      const q = [];
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2,
          k = r * (i % 2 ? 1 : 0.86);
        q.push([x + Math.cos(a) * k, Math.min(186, y + Math.sin(a) * k)]);
      }
      piece(g, c, SM(q), 0.8);
    }
    for (let i = 0; i < 13; i++)
      ink(g, i % 2 ? '#75ab70' : '#6fa76b', LEAFLET(62 + i * 17, 160 - ((i * 37) % 80), (i % 5) * 0.5 - 1, 0.62));
  }
};
// what she has to look like: frame n is how sister n would
const SISTERS = ['anna', 'fenna'],
  IDEA = {
    w: 200,
    h: 270,
    frames: 2,
    draw: (g, f = 0) => drawKid(g, SISTERS[f], { view: 'front', wear: { leeuw: 'msn' } })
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
        for (let k = 0; k < 5; k++)
          ink(g, i % 2 ? '#fff3e4' : '#f8d0dc', E(x + Math.cos(k * 1.257) * 8, y + Math.sin(k * 1.257) * 8, 7, 7));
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
    if (eye === 'shut' || eye === 'glad')
      line(g, stripe, 5, eye === 'glad' ? [[513, 103], [528, 91], [543, 103]] : [[513, 98], [528, 103], [543, 98]]); // prettier-ignore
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
  // the highest of the three leaves is the last: [x, z, how high it is]
  LEAVES = [
    [-26.35, 35.0, 0.62],
    [-25.0, 34.9, 1.12],
    [-23.6, 34.95, 1.62]
  ],
  // (the middle of the flower: where her hands are on her highest jump)
  BLOOM = 3.42,
  // the swing hangs from up here
  HOOK = [-18.2, 36.55, 5.4],
  ROPE = 4.95,
  SHY = [0.85, 29.65],
  // the berry he shoots at
  FRUIT = [-0.88, 1.62],
  // where the parrot sits by each, and where she comes to for it
  BY = {
    n: [1.75, 28.3, 1.4],
    s: [-21.05, 35.1, 1.95, 1],
    m: [-25.55, 33.65, 2.35, -1]
  },
  FROM = { n: [-1.75, 29.9], s: [-17.3, 37.2], m: [-25.9, 36.0] },
  // the bush she ducks behind, and where she sits
  BUSH = [-0.35, 32.5],
  HIDE = [-0.35, 33.05],
  // the lion's way past her to the bell, and in
  PAST = [[-11.2, 34.2], [-6.0, 34.0], [-4.5, 32.3], [-4.7, 30.5], [-5.2, 29.25]], // prettier-ignore
  IN = [[-5.2, 29.25], [-3.2, 28.6], [-3.0, 27.4], [-3.0, 21.5]]; // prettier-ignore
/** [x, z, which way he goes] after `d` steps along `way`; its whole length in `.long` */
const along = (way, d) => {
  for (let i = 1; i < way.length; i++) {
    const [ax, az] = way[i - 1],
      [bx, bz] = way[i],
      l = Math.hypot(bx - ax, bz - az);
    if (d <= l || i === way.length - 1) {
      const k = Math.min(1, d / l);
      return [ax + (bx - ax) * k, az + (bz - az) * k, Math.sign(bx - ax)];
    }
    d -= l;
  }
};
const long = way => way.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - way[i][0], q[1] - way[i][1]), 0);

export function disguise(S, fair) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]);
  const live = (into = root) => {
    const g = new THREE.Group();
    g.userData.live = g.userData.walkIn = true;
    into.add(g);
    return g;
  };
  const loosePic = (key, D, high, into, res = 1.6) => {
    const m = picture(key, D, high, 4, res);
    m.userData.walkIn = true;
    into.add(m);
    return m;
  };
  /* ---- how far she is: `lion` she saw him go in, `seen` she was sent away, and the letters of what she has on ---- */
  const mine = () => ((S.gear.fair ||= {}).suit ||= {}),
    has = n => !!S.gear.fair?.suit?.[n],
    worn = () => ALL.filter(has).join(''),
    // (she has to have been sent away, or nothing that she finds would mean anything to her)
    ready = () => fair.at() === 'jungle' && has('seen');
  let bare = false;
  const at2 = (x, z) => ({ ax: S.at([x, 0])[0], az: S.at([0, z])[1], fx: 0, fz: 0, fy: 0, dof: 0.35, range: 5 });
  const wood = fair.parts.jungle,
    NOTES = { n: [523, 659, 784], s: [587, 740, 880], m: [659, 831, 988] };
  let tune = null,
    wait = 0;
  /** she has it, and it is on her */
  const got = n => {
    mine()[n] = true;
    S.save();
    sfx.pop();
    tune = { n, t: 0 };
  };
  const glad = () => {
    girl.view = 'front';
    girl.setFrame(0, 'front');
    girl.hopV = 2.4;
    sfx.giggle && sfx.giggle();
    fair.parts.parrot?.call();
    wait = 2;
  };

  /* ---------------- the three round leaves ---------------- */
  const pads = LEAVES.map(([x, z, h], i) => {
    const long = (h / 1.45) * PAD - 26,
      m = picture(
        'fair-rondblad' + i,
        roundLeaf(long, ...(i % 2 ? ['#7bb277', '#5a9764'] : ['#86b97c', '#639a63'])),
        ((60 + long) * 1.45) / PAD,
        4
      ),
      g = live(wood.wood);
    m.userData.walkIn = true;
    g.position.set(x, 0, z);
    g.add(m);
    return { g, x, z, h, dip: 0, v: 0 };
  });
  // the flower over the last of them, on its stalk out of the trees
  const stalk = live(wood.hang),
    bloom = live(wood.hang),
    bloomPic = loosePic('fair-manenbloem', bigFlower, 1.12, bloom, 2);
  loosePic('fair-bloemsteel', flowerStalk, 3, stalk, 1);
  bloomPic.position.y = -0.56;
  stalk.position.set(LEAVES[2][0], BLOOM + 0.1, LEAVES[2][1] - 0.1);
  bloom.position.set(LEAVES[2][0], BLOOM, LEAVES[2][1] - 0.06);
  const G = 13;
  let hop = null;
  const jump = (to, high) => {
    // from where her feet are to leaf `to` (-1: the ground), over the top
    const [tx, tz, ty] = to < 0 ? [FROM.m[0], FROM.m[1], 0] : LEAVES[to],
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
        // she has it by its petals; it bends; plop, over her head it is, and down she comes
        hop.grab += dt;
        const was = hop.grab - dt;
        girl.poseName = 'up';
        girl.view = 'front';
        if (hop.grab < 0.7) {
          hop.y = hop.gy - 0.12 * ease(hop.grab / 0.7);
          stalk.rotation.z = Math.sin(hop.grab * 22) * 0.03;
        } else {
          if (was < 0.7) {
            got('m');
            S.confetti(...world({ ...hop, y: hop.y + 1.1 }), ['#f0913f', '#cf6a2f', '#6fa65f'], 14, undefined, 2.2);
          }
          const k = Math.min(1, (hop.grab - 0.7) / 0.75);
          hop.y = (hop.gy - 0.12) * (1 - k * k);
          hop.z = hop.gz + (FROM.m[1] - hop.gz) * k;
          if (k >= 1) {
            sfx.thud();
            done();
            return glad();
          }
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
          else if (w === 2) hop.on < 2 ? jump(hop.on + 1, 0.55) : jump(2, 0.95);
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
        if (hop.big && hop.on === 2 && hop.to === 2 && goes < 0.5 && ready() && !has('m')) {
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
      ...S.at(FROM.m),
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
  S.tap(bloom, climb(2), 'manenbloem');

  /* ---------------- the swing ---------------- */
  const swing = live(wood.hang),
    swingPic = picture('fair-schommelrank', dangling, ROPE + 0.12, 4);
  swingPic.position.y = -ROPE - 0.12;
  swingPic.userData.walkIn = true;
  swing.position.set(HOOK[0], HOOK[2], HOOK[1]);
  swing.add(swingPic);
  // (a thin thing: a finger beside it is for it too)
  const wide = (into, w, h, y) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, transparent: true })
    );
    m.position.set(0, y, -0.03);
    m.userData.walkIn = true;
    into.add(m);
  };
  wide(swing, 1.1, 3.4, -ROPE + 1.6);
  const tassel = live(swing);
  loosePic('fair-schommelkwast', tasselPic, 0.5, tassel).position.y = -0.5;
  tassel.position.set(0, -ROPE - 0.06, 0.03);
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
        return void (gave && glad());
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
      // at the end of a good high swing the tassel comes off, and it is on her
      if (ride.n >= 3 && Math.abs(spin) < 0.25 && Math.abs(ang) > 0.3 && ready() && !has('s') && !ride.gave) {
        ride.gave = ride.t;
        got('s');
        S.confetti(girl.x, girl.lift + 0.3, girl.z, ['#b5622f', '#8fae5a', '#6fa76b'], 14, undefined, 2.4);
      }
      if (ride.gave || ride.off || ride.idle > 6.5) {
        // (off at the middle, forwards)
        if (Math.abs(ang) > 0.14) return;
        const go = Math.max(-1.3, Math.min(1.3, spin * 1.2)),
          up = 2.2;
        const y = girl.lift,
          T = (up + Math.sqrt(up * up + 2 * G * y)) / G;
        ride.fly = { x: girl.x, y, z: girl.z, tx: girl.x + go, tz: FROM.s[1] + oz, up, T, t: 0 };
      }
    }
  };
  const getOn = () => {
    if (wood.wood.position.y < -1) return 'on';
    if (S.playing()) return;
    S.walkThen(
      ...S.at(FROM.s),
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

  /* ---------------- the chameleon, and the berry ---------------- */
  const shy = S.figure('kameleon', CHAMELEON),
    stem = live(),
    fruit = live(),
    tongue = live();
  loosePic('fair-bessentak', sprig, 2.1, stem);
  loosePic('fair-bes', berry, 0.24, fruit).position.y = -0.12;
  {
    const m = loosePic('fair-tong', tonguePic, 0.25, tongue);
    // (from its root, one step long, so that it can be as long as it has to be)
    m.position.set(0.735, -0.125, 0);
  }
  tongue.visible = false;
  let mood = 0,
    since = 9,
    out = 0,
    blink = 0,
    shoot = null;
  const LICK = { hit: 0.95, nose: 1.65, end: 3.4 };
  /** he aims, out it shoots, and the berry is off: onto her nose */
  const licking = {
    cinema: false,
    step(dt) {
      const was = shoot.t,
        at = s => was < s && shoot.t >= s;
      shoot.t += dt;
      const t = shoot.t;
      if (at(0.8)) sfx.lick ? sfx.lick() : sfx.whoosh();
      if (at(LICK.hit)) {
        sfx.pluck ? sfx.pluck() : sfx.pop();
        shoot.from = [fruit.position.x, fruit.position.y, fruit.position.z];
      }
      if (at(1.2)) {
        girl.view = 'side';
        girl.face = 1;
      }
      if (at(LICK.nose)) {
        got('n');
        shy.hopV = 1.2;
        girl.hopV = 1.6;
      }
      if (at(2.4)) sfx.sneeze ? sfx.sneeze() : sfx.sniff();
      if (t >= LICK.end) {
        shoot = null;
        mood = 5;
        S.stopPlay();
        glad();
      }
    }
  };
  const touch = () => {
    if (S.playing()) return;
    since = 0;
    girl.view = 'side';
    girl.face = 1;
    if (has('n') || !ready()) {
      // another coat, as he likes it
      mood = mood < 6 || mood >= HOW.length - 1 ? 6 : mood + 1;
      shy.hopV = 1.5;
      sfx.pop();
      return sfx.chime();
    }
    if (mood < 2) {
      // among the leaves an eye opens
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
    mood = 4;
    shoot = { t: 0 };
    S.play(licking);
  };
  shy.onTap = () => {
    if (down() > 0.2 || S.playing()) return;
    S.walkThen(...S.at(FROM.n), touch, 0.5);
  };
  S.tap(stem, () => (down() > 0.2 ? 'on' : shy.onTap()), 'bessentak');
  S.tap(fruit, () => (down() > 0.2 ? 'on' : shy.onTap()), 'bes');
  const down = () => fair.parts.bell?.sunk() || 0;

  /* ---------------- the bush she hides behind, and the lion who may go in ---------------- */
  const bush = live(wood.wood);
  loosePic('fair-schuilbosje', hideBush, 0.98, bush, 2);
  bush.position.set(BUSH[0], 0, BUSH[1]);
  // from behind her: she and her bush at the bottom of the picture, the bell and the hatch over there
  const FAR = { ...at2(-3.1, 30.8), span: 15, tall: 14, rise: 0.17, riseTall: 0.2, ly: 1.25 },
    NEARER = { ...at2(-3.0, 30.4), span: 13.2, tall: 13.4, rise: 0.17, riseTall: 0.2, ly: 1.05 };
  // when what happens, in seconds
  const T = { steps: 0.7, run: 2.0, duck: 3.6, comes: 3.9 };
  T.there = T.comes + long(PAST) / 1.9;
  T.ring = T.there + 0.7;
  T.eyes = T.ring + 1.0;
  T.nice = T.eyes + 1.2;
  T.shut = T.nice + 1.5;
  T.open = T.shut + 0.9;
  T.goes = T.open + 1.7;
  // (he walks on, inside, till they are shut behind him)
  T.close = T.goes + 3.2;
  T.closed = T.close + 1.5;
  T.up = T.closed + 0.5;
  T.end = T.up + 2.6;
  let see = null;
  const door = () => fair.parts.bell;
  const watching = {
    cinema: true,
    rate: 1.5,
    shot: { ...FAR },
    step(dt) {
      const was = see.t,
        at = s => was < s && see.t >= s,
        lion = fair.parts.lion.f;
      see.t += dt;
      const t = see.t,
        d = door().drive;
      // (as he comes to the bell the picture goes a little nearer, her back still in it)
      const n = ease((t - T.there + 1.5) / 3);
      for (const k of ['ax', 'az', 'span', 'tall', 'rise', 'riseTall', 'ly'])
        watching.shot[k] = FAR[k] + (NEARER[k] - FAR[k]) * n;
      // she hears steps, looks round, and away behind the bush
      for (let i = 0; i < 3; i++) if (at(T.steps + i * 0.45)) sfx.thud(0.35 + i * 0.12);
      if (at(T.steps + 0.5)) {
        girl.view = 'side';
        girl.face = -1;
        girl.hopV = 2.2;
        sfx.peep();
      }
      if (at(T.run)) see.from = [girl.x - ox, girl.z - oz];
      if (t > T.run && t < T.duck) {
        const k = Math.min(1, (t - T.run) / (T.duck - T.run - 0.1));
        girl.walking = k < 1;
        girl.view = 'side';
        girl.face = HIDE[0] < see.from[0] ? -1 : 1;
        girl.x = see.from[0] + (HIDE[0] - see.from[0]) * k + ox;
        girl.z = see.from[1] + (HIDE[1] - see.from[1]) * k + oz;
      }
      if (at(T.duck)) {
        girl.walking = false;
        girl.view = 'back';
        girl.setFrame(0, 'back');
        sfx.rustle(0.7);
      }
      // (down, and once he is past a bit higher, to see)
      girl.sink = 0.42 * during(t, T.duck, T.up, 0.3) - 0.2 * during(t, T.there - 1.4, T.up, 0.5);

      // he strolls by, his nose in the air
      let go = null,
        f = 4;
      if (t < T.there) go = [PAST, 1.9 * Math.max(0, t - T.comes)];
      else if (t > T.goes) go = [IN, 1.8 * (t - T.goes)];
      lion.g.visible = t > T.comes && t < T.closed;
      if (go && t > T.comes) {
        const [x, z, way] = along(...go);
        lion.x = x + ox;
        lion.z = z + oz;
        if (way) lion.face = way;
        const step = Math.floor(go[1] / 0.42);
        f = 14 + (step % 4);
        if (step !== see.step && step % 2 === 0 && lion.g.visible) sfx.thud(0.3);
        see.step = step;
      } else {
        lion.face = -1;
        if (t < T.ring) f = 18;
        else if (t < T.ring + 0.6) f = 19;
        else if (t > T.eyes + 0.5 && t < T.open) f = 13;
      }
      if (t > T.goes && t < T.goes + 0.1) lion.face = 1;
      if (lion.frame !== f) lion.setFrame(f);

      // the bell, the eyes, and they are glad to see him
      d.pull = during(t, T.ring, T.ring + 0.5);
      if (at(T.ring + 0.1)) {
        door().chime(1);
        sfx.bell();
      }
      if (at(T.eyes)) sfx.door(true);
      if (at(T.nice)) sfx.giggle && sfx.giggle();
      if (at(T.shut)) sfx.thud(0.6);
      d.hatch = during(t, T.eyes, T.shut, 0.35);
      d.look = [-0.1 * ease((t - T.eyes - 0.5) / 0.25), -0.08 * ease((t - T.eyes - 0.5) / 0.25)];
      d.size = [
        1 + 0.1 * during(t, T.nice, T.shut),
        1 - 0.55 * during(t, T.nice, T.nice + 0.5, 0.12) - 0.55 * during(t, T.nice + 0.8, T.nice + 1.1, 0.12)
      ];
      if (at(T.open - 0.4)) {
        sfx.thud();
        mine().lion = true;
        S.save();
      }
      if (at(T.open)) sfx.whoosh();
      [523, 659, 784].forEach((n, i) => at(T.open + 0.2 + i * 0.25) && sfx.note(n));
      d.wide = 0.5 * ease((t - T.open) / 1.6) * (1 - ease((t - T.close) / 1.4));
      d.glow = d.wide * 2;
      if (at(T.closed)) sfx.thud();

      // and she? Up she comes: that looked good
      if (at(T.up)) sfx.rustle(0.6);
      if (at(T.up + 0.5)) {
        girl.hopV = 2.4;
        sfx.giggle && sfx.giggle();
        fair.parts.parrot?.to(3);
      }
      girl.poseName = t > T.up + 0.5 && t < T.up + 1.6 ? 'up' : null;
      if (t >= T.end) {
        stopSeeing();
        S.stopPlay();
      }
    }
  };
  const stopSeeing = () => {
    see = null;
    girl.sink = 0;
    girl.walking = false;
    girl.poseName = null;
    door().drive = null;
    mine().lion = true;
  };
  const watch = () => {
    see = { t: 0, step: -1, from: [girl.x - ox, girl.z - oz] };
    door().drive = { hatch: 0, look: [0, 0], size: [1, 1], wide: 0, glow: 0, pull: 0 };
    S.play(watching);
  };

  /* ---------------- she rings, and is not a lion ---------------- */
  const idea = bubbleOver(S, 'gedachte-leeuw', IDEA, 0, 1.55, 'pick'),
    // which way they look for each thing she has on: up at the mane, down past her at the tail, and nearer for the nose
    LOOK = { m: [-0.08, 0.02, 1], s: [-0.13, -0.13, 1], n: [-0.07, -0.08, 1.2] };
  let no = null;
  const refusing = {
    cinema: true,
    rate: 2.4,
    step(dt) {
      const was = no.t,
        at = s => was < s && no.t >= s,
        { on, first } = no,
        d = door().drive,
        // when they have looked at all of it; when they shake no; when the hatch goes
        looked = 3.5 + on.length * 1.05,
        shake = looked + (on.length ? 0.9 : 0.6) + (on.length === 2 ? 1.3 : 0),
        shut = shake + 1.4,
        over = shut + 1.3;
      no.t += dt;
      const t = no.t;
      if (was <= 0) {
        girl.face = -1;
        girl.view = 'side';
      }
      if (at(0.35)) {
        door().chime(1);
        sfx.bell();
      }
      d.pull = during(t, 0, 0.7, 0.35);
      if (at(1.4)) {
        girl.view = 'back';
        girl.setFrame(0, 'back');
      }
      if (at(2.3)) sfx.door(true);
      // there she is
      let look = [-0.07 * ease((t - 2.9) / 0.25), -0.1 * ease((t - 2.9) / 0.25)],
        big = 1,
        high = 1;
      if (!on.length) {
        // a fright: it is her!
        if (at(looked)) {
          sfx.peep();
          sfx.boing && sfx.boing();
        }
        big = high = 1 + 0.24 * ease((t - looked) / 0.12);
      } else {
        // hm. What is that on her? And that?
        const i = Math.floor((t - 3.5) / 1.05);
        if (i >= 0 && i < on.length) {
          const [x, y, near] = LOOK[on[i]];
          look = [x, y];
          big = near;
          if (at(3.5 + i * 1.05)) sfx.note([392, 440, 494][i]);
        }
        high = big * (1 - 0.42 * during(t, 3.3, shake - 0.1, 0.2));
        // (with two of them they are nearly sure: the hatch goes half shut, and open again)
        if (on.length === 2 && at(looked + 0.4)) sfx.door(true);
        if (at(shake - 0.1)) sfx.sigh();
      }
      if (t > shake) look = [Math.sin((t - shake) * 11) * 0.12 * during(t, shake, shut - 0.2, 0.1), -0.05];
      if (at(shake)) sfx.note(330);
      if (at(shake + 0.45)) sfx.note(262);
      d.look = look;
      d.size = [big, high];
      d.hatch =
        during(t, 2.3, shut, on.length ? 0.4 : 0.14) *
        (1 - 0.55 * (on.length === 2 ? during(t, looked + 0.2, looked + 0.9, 0.3) : 0));
      if (at(shut + 0.08)) {
        sfx.thud();
        if (!on.length) door().shiver(1);
      }
      girl.poseName = t < 1.1 || (t > looked - 0.9 && t < shake) ? 'up' : null;
      if (t < over) return;

      if (first) {
        // the parrot knows: petals round his head, and roar
        const u = t - over,
          then = s => was - over < s && u >= s,
          bird = fair.parts.parrot;
        if (then(0.5)) {
          bird.lion(1);
          sfx.pop();
        }
        if (then(0.7)) {
          girl.view = 'side';
          girl.face = -1;
        }
        if (then(1.7)) {
          bird.lion(2);
          bird.call();
          sfx.lion();
        }
        if (then(2.0)) girl.hopV = 2.4;
        if (then(3.2)) bird.lion(1);
        if (then(3.6)) idea.show(3.8, girl, null, 1, Math.max(0, SISTERS.indexOf(girl.kid)));
        if (then(6.4)) {
          girl.hopV = 2.4;
          sfx.giggle && sfx.giggle();
        }
        if (then(7.4)) {
          bird.lion(0);
          sfx.pop();
          S.confetti(bird.f.x, bird.f.y + 0.4, bird.f.z + 0.1, ['#f0913f', '#cf6a2f'], 10, undefined, 1.8);
        }
        if (u < 8) return;
      }
      stopNo();
      mine().seen = true;
      S.save();
      wait = 0.4;
      S.stopPlay();
    }
  };
  const stopNo = () => {
    no = null;
    girl.poseName = null;
    door().drive = null;
    fair.parts.parrot.lion(0);
  };

  /* ---------------- inside: she shakes it off, and the wind takes it ---------------- */
  const flying = [
    ['fair-manenbloem', bigFlower, 0.86, [0, 1.0], [3.4, 2.9]],
    ['fair-schommelkwast', tasselPic, 0.42, [-0.4, 0.5], [2.6, 3.6]],
    ['fair-bes', berry, 0.16, [0.1, 0.95], [4.4, 2.2]]
  ].map(([key, D, high, from, v]) => {
    const g = live();
    loosePic(key, D, high, g).position.y = -high / 2;
    g.visible = false;
    return { g, from, v };
  });
  let shedAt = -1;

  /* ---------------- who shows the way ---------------- */
  let aim = null,
    still = 0;
  const near = n => Math.hypot(girl.x - ox - FROM[n][0], girl.z - oz - FROM[n][1]);
  fair.parts.disguise = {
    /** the pieces she has on, for as long as she is out here (paper.js, stepAlone) */
    suit: () => (fair.at() === 'jungle' && !bare ? worn() : ''),
    /** the leaves are apart: steps behind her, and she hides */
    watch,
    /** she has rung: the film in which they send her away, or null when they fall for it */
    ask() {
      const on = worn();
      if (on.length === ALL.length) return null;
      no = { t: 0, on, first: !has('seen') };
      door().drive = { hatch: 0, look: [0, 0], size: [1, 1], wide: 0, glow: 0, pull: 0 };
      return { ...refusing, shot: { ...door().shot } };
    },
    /** in the white street, `u` seconds long: true till it is over */
    shed(u) {
      const was = shedAt;
      shedAt = u;
      const at = s => was < s && u >= s;
      if (at(0)) {
        girl.walking = false;
        girl.view = 'front';
        girl.setFrame(0, 'front');
      }
      girl.lean = Math.sin(u * 34) * 0.16 * during(u, 0.6, 1.7, 0.2);
      for (const s of [0.6, 1.0, 1.4]) if (at(s)) sfx.rustle(0.8);
      if (at(1.75)) {
        bare = true;
        girl.lean = 0;
        girl.hopV = 2.8;
        sfx.pop();
        sfx.whoosh();
        S.confetti(girl.x, 1.0, girl.z + 0.1, ['#f0913f', '#cf6a2f', '#6fa65f'], 16, undefined, 3);
      }
      if (at(2.3)) sfx.gust();
      flying.forEach(({ g, from, v }, i) => {
        const k = u - 1.75;
        g.visible = k > 0 && k < 3.4;
        // (up, and then the wind has it: away to the right, over the roofs)
        g.position.set(
          girl.x - ox + from[0] + v[0] * (k * 0.25 + Math.max(0, k - 0.8) ** 2 * 0.75),
          from[1] + v[1] * (1 - Math.exp(-k * 1.5)) + Math.sin(k * 5 + i) * 0.12 * Math.min(1, k),
          girl.z - oz + 0.12 + i * 0.03
        );
        g.rotation.z = -k * (3 + i);
      });
      if (u < 5.2) return true;
      for (const q of flying) q.g.visible = false;
      shedAt = -1;
      return false;
    },
    /** a tap on the parrot: to what he sits by */
    go: () => aim && { n: shy.onTap, s: getOn, m: climb(2) }[aim]()
  };
  for (const n of ALL) fair.parts.parrot.spot(n, BY[n], BY[n][3]);

  return {
    step({ dt }) {
      const here = S.where() === 'regenboog',
        now = S.playing(),
        jungle = fair.at() === 'jungle',
        first = here && jungle,
        sunk = down();
      idea.step(dt);
      // (a film that was broken off)
      if (hop && now !== bounce) hop = null;
      if (ride && now !== swinging) ride = null;
      if (shoot && now !== licking) shoot = null;
      if (see && now !== watching) stopSeeing();
      if (no && now?.step !== refusing.step) stopNo();
      if (tune) {
        const was = tune.t;
        tune.t += dt;
        NOTES[tune.n].forEach((f, i) => was < 0.15 + i * 0.2 && tune.t >= 0.15 + i * 0.2 && sfx.note(f));
        if (tune.t > 1) tune = null;
      }
      if (bare && !now && girl.z - oz > 26) bare = false;
      // he went in: he is not in the jungle any more until he comes back from the party
      fair.parts.lion.away(see ? 'film' : jungle ? has('lion') : fair.at() !== null && !fair.past('ribbon'));
      bush.visible = jungle;
      // the round leaves give under her, and come up again
      for (const q of pads) {
        q.v += (-q.dip * 160 - q.v * 7) * dt;
        q.dip += q.v * dt;
        q.g.position.y = Math.max(-0.3, q.dip);
      }
      still += dt;
      bloom.visible = !has('m');
      tassel.visible = !has('s');
      if (hop?.grab === undefined) {
        const a = Math.sin(still * 1.3) * 0.05;
        stalk.rotation.z = a * 0.4;
        bloom.rotation.z = a;
      }
      // the swing: a real one, that dies down
      for (let i = 0; i < 2; i++) {
        spin += (-(G / ROPE) * Math.sin(ang) - spin * (ride ? 0.1 : 1.6)) * (dt / 2);
        ang += spin * (dt / 2);
      }
      swing.rotation.z = ang + (ride ? 0 : Math.sin(still * 0.9) * 0.02);

      // the chameleon: in the leaves until he dares
      since += dt;
      blink += dt;
      if (has('n') && mood < 5 && !shoot) mood = 5;
      if (!has('n') && !shoot && mood && since > 25 && near('n') > 5) mood = 0;
      out += ((mood > 2 ? 1 : 0) - out) * Math.min(1, dt * 2.2);
      shy.x = SHY[0] + 0.8 - 0.8 * out + ox;
      shy.z = SHY[1] + oz;
      shy.face = -1;
      shy.y = 0;
      shy.floatY = -9.2 * sunk;
      shy.g.visible = sunk < 0.98;
      const f = shoot ? (shoot.t < 1.2 ? 3 : 4) : mood < 2 && near('n') < 4 && blink % 4 > 2.6 ? 1 : mood;
      if (shy.frame !== f) shy.setFrame(f);
      // his berries: beside him, hanging over to her
      stem.position.set(0.0, -9.2 * sunk, SHY[1] - 0.12);
      stem.visible = sunk < 0.98;
      const t = shoot ? shoot.t : -1,
        nose = [girl.x - ox + 0.12, girl.H * 0.6, girl.z - oz + 0.08];
      fruit.visible = sunk < 0.98 && (shoot ? t < LICK.nose : !has('n'));
      if (t > LICK.hit) {
        const k = Math.min(1, (t - LICK.hit) / (LICK.nose - LICK.hit)),
          a = shoot.from;
        fruit.position.set(
          a[0] + (nose[0] - a[0]) * k,
          a[1] + (nose[1] - a[1]) * k + Math.sin(k * Math.PI) * 0.75,
          a[2] + (nose[2] - a[2]) * k
        );
      } else fruit.position.set(FRUIT[0] + Math.sin(still * 1.7) * 0.015, FRUIT[1] - 9.2 * sunk, SHY[1] + 0.1);
      const lick = ease((t - 0.8) / 0.15) * (1 - ease((t - LICK.hit - 0.12) / 0.4));
      tongue.visible = lick > 0.02;
      if (tongue.visible) {
        const mx = shy.x - ox - 1.3,
          my = 0.86,
          dx = FRUIT[0] - mx,
          dy = FRUIT[1] - my;
        tongue.position.set(mx, my, SHY[1] + 0.05);
        tongue.rotation.z = Math.atan2(dy, dx);
        tongue.scale.x = (Math.hypot(dx, dy) / 1.47) * lick;
      }

      /* the first time the leaves are apart (the film broken off, or opened again): the lion still has to come by */
      const apart = !!S.gear.fair?.leaves;
      if (first && apart && !has('lion') && !now && Math.abs(girl.x - ox + 3) < 5 && girl.z - oz < 34 && !S.flying())
        return void watch();
      /* the parrot goes on ahead to what is nearest her, once she knows; and calls when she stands about */
      const bird = fair.parts.parrot;
      if (!first || !ready()) return void (aim = null);
      if (now || !has('seen')) return;
      wait = Math.max(0, wait - dt);
      if (wait) return;
      if (aim && has(aim)) aim = null;
      if (worn().length === ALL.length) return void (bird.at() !== 3 && bird.to(3));
      if (!aim) aim = ALL.filter(n => !has(n)).sort((a, b) => near(a) - near(b))[0];
      const i = bird.index(aim);
      if (bird.at() !== i && bird.at() >= 0) bird.to(i);
    },
    toys: {
      vermomming: {
        state: () => ({
          worn: worn(),
          lion: has('lion'),
          seen: has('seen'),
          aim,
          see: see ? +see.t.toFixed(1) : -1,
          no: no ? +no.t.toFixed(1) : -1,
          lick: shoot ? +shoot.t.toFixed(2) : -1,
          shed: +shedAt.toFixed(1),
          leaf: hop ? hop.on : null,
          grab: hop?.grab ?? -1,
          pushes: ride ? ride.n : null,
          swing: +ang.toFixed(2),
          mood
        }),
        /** (for tests) he has gone in already; and she was sent away */
        saw: () => (mine().lion = true),
        refused: () => (mine().lion = mine().seen = true),
        /** (for tests of what comes after them) all three on her, or this one; and the lion and the refusal behind her */
        wear: n => (n ? [n] : ALL).forEach(q => (mine()[q] = mine().seen = mine().lion = true))
      }
    },
    spots: {
      rondblad: [LEAVES[0][0], LEAVES[0][2], LEAVES[0][1]],
      schommelrank: [HOOK[0], 1.6, HOOK[1]],
      kameleon: [SHY[0], 0.8, SHY[1]]
    }
  };
}
