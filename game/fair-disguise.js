// In disguise: behind the great doors a surprise for her is being made, so she is the one who may not come in. Animals may.
//   the lion      she pushes the leaves apart, hears steps, and ducks behind a bush. The lion strolls past, rings, two eyes look at him,
//                 and the doors slide open for him, and shut again
//   she           rings too: the eyes get a fright, shake no, and the hatch slams. The parrot puts up a mane and roars: aha
//   the outfit    three things, in any order, each on her at once (lion-suit.js):
//                   m   the mane, a big orange flower that hangs high up by the clearing: bounce by bounce over three round leaves.
//                       Until she has been sent away they are still shut, low shoots: nobody gets up near the flower. Then they come up and open
//                   s   the tail, a tassel high up beside the liana on the path: she holds on, swings higher with every tap, and grabs it up there
//                   n   the nose, a berry by the doors: a shy chameleon picks it with his tongue, and puts it on her
//                 with half of it on she may ring as well: the eyes look at each thing, and doubt, and no.
//                 And every time it is no she thinks of herself as a whole lion
//   the doors     (fair-doors.js) with all of it on they fall for it. Inside she shakes it off, and it goes up in sparkles
// Leaves and swing stay, to play with; the chameleon puts on another coat at every tap.
// It is a piece by itself. Taken out of set-regenboog.js, the doors open at the first ring.
import { THREE } from './kit.js';
import { piece, ink, line, rng, E, S as SM, C, P } from './cut.js';
import { LINES } from './fair.js';
import { picture } from './fair-jungle.js';
import { bubbleOver } from './bubble.js';
import { drawKid, LIAAN, liaanPoints } from './kids.js';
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
const vine = (g, pts, r = 8, every = 62, bare = 1e6) => {
  const q = through(pts);
  for (let i = 1; i < q.length; i++) piece(g, '#5f8a55', C(...q[i - 1], ...q[i], r), 0.7);
  for (let i = 1; i < q.length; i++)
    ink(g, '#7fae6e', C(q[i - 1][0], q[i - 1][1] - r * 0.3, q[i][0], q[i][1] - r * 0.3, r * 0.32));
  let far = every * 0.5,
    n = 0;
  for (let i = 1; i < q.length; i++) {
    const [dx, dy] = [q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]];
    far += Math.hypot(dx, dy);
    if (far < every || q[i][1] > bare) continue;
    far -= every;
    const s = n % 2 ? 1 : -1;
    piece(g, n++ % 2 ? '#6fa76b' : '#5f9c68', LEAFLET(...q[i], Math.atan2(dx, -dy) + s * 1.1, r / 9), 0.6);
  }
};
// the one she swings on: straight down, with a knot at the end to stand on
const dangling = {
  w: 110,
  h: 520,
  draw(g) {
    // (no leaves where her hands and her face are)
    vine(g, [[55, 6], [57, 120], [54, 250], [55, 360], [55, 486]], 5, 92, 330); // prettier-ignore
    piece(g, '#5f8a55', E(55, 492, 25, 15));
    ink(g, '#7fae6e', E(52, 488, 15, 6));
  }
};
// and beside it, high up, a thin one with the tassel at its end
const tasselVine = { w: 90, h: 300, draw: g => vine(g, [[45, 6], [50, 90], [40, 190], [45, 292]], 5, 84) }; // prettier-ignore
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

// the same leaf before it is open: a short shoot with the leaf rolled up tight round itself, its tip a little bent
const shutLeaf = (c1, c2) => ({
  w: 120,
  h: 230,
  draw(g) {
    piece(g, '#5f8a55', C(60, 222, 60, 140, 10, 8));
    piece(g, '#5f9c68', SM([[58, 214], [34, 196], [20, 170], [40, 182], [60, 204]]), 0.6); // prettier-ignore
    piece(g, '#6fa76b', SM([[62, 218], [86, 202], [102, 178], [80, 188], [62, 206]]), 0.6); // prettier-ignore
    piece(g, c2, SM([[60, 176], [34, 146], [30, 104], [46, 58], [74, 14], [78, 58], [92, 104], [88, 146]])); // prettier-ignore
    piece(g, c1, SM([[56, 174], [34, 144], [31, 104], [47, 60], [73, 18], [66, 66], [70, 112], [66, 150]]), 0.6); // prettier-ignore
    line(g, c2, 3, [[50, 156], [45, 112], [56, 66]]); // prettier-ignore
    line(g, '#5f8a55', 3, [[80, 150], [82, 110], [76, 66]]); // prettier-ignore
  }
});

/* the chameleon. His coats: [body, darker, stripe, what is on it] */
const COATS = [
  ['#5f9c68', '#417350', '#2f5a3c', 'leaves'],
  ['#ee9dbb', '#cf6f92', '#9c4a68', 'plain'],
  ['#e98fae', '#c96a8c', '#9c4a68', 'flowers'],
  ['#8d6654', '#6b4a3f', '#40302e', 'door'],
  ['#d8543f', '#a93d3a', '#6d2a33', 'parrot'],
  ['#efe9dc', '#cfc8ba', '#9a9388', 'plain']
];
/* how he is, one for every `mood`: [coat, eye, how far his tail is let go (0 rolled up .. 4), a bow] */
const HOW = [
  // 0 as green as the leaves, his eye shut; 1 it opens; 2 he looks at her
  [0, 'shut', 0, 0],
  [0, 'away', 0, 0],
  [0, 'open', 0, 0],
  // 3 in her pink, with a bow as she has; 4 the same, pleased
  [1, 'open', 0, 1],
  [1, 'glad', 0, 1],
  // 5 in flowers, his tail let go
  [2, 'glad', 4, 0],
  // after that a coat for every tap
  [3, 'open', 4, 0],
  [4, 'open', 4, 0],
  [5, 'open', 4, 0],
  [1, 'glad', 4, 1],
  [0, 'open', 4, 0]
];
// his drawings, made when they are first needed: [coat, the coat it was, how far over him the new one has come (0..WASH), eye, tail, bow, step (0..3), mouth open]
const WASH = 5,
  drawn = new Map(),
  drawings = [],
  drawing = q => {
    const k = q.join();
    if (!drawn.has(k)) drawn.set(k, drawings.push(q) - 1);
    return drawn.get(k);
  };
drawing([0, 0, WASH, 'shut', 0, 0, 0, 0]);
export { drawing };
/** the middle line of his tail, let go by `u`: 0 a big roll, 1 hanging down to the ground with only its tip still curled */
const tailLine = u => {
  const n = 40,
    step = (410 - 60 * u) / n,
    out = [[232, 176]];
  let a = 3.15 - 0.5 * u;
  for (let i = 1; i <= n; i++) {
    const v = i / n,
      roll = v < 0.27 ? 0 : -step / (60 - 49 * Math.pow((v - 0.27) / 0.73, 0.8)),
      hang = v < 0.55 ? 0.012 : -step / (34 - (20 * (v - 0.55)) / 0.45),
      l = out[i - 1];
    a += roll * (1 - u) + hang * u;
    out.push([l[0] + Math.cos(a) * step, l[1] + Math.sin(a) * step]);
  }
  return out;
};
const MOUTH = [608, 156],
  // (how high on a sister's drawing her nose is)
  NOSE = { anna: 107, fenna: 105 };
export const CHAMELEON = {
  w: 660,
  h: 335,
  frames: 1,
  size: 1.5,
  draw(g, f = 0) {
    const [coat, was, wash, ...how] = drawings[f];
    if (wash >= WASH || coat === was) return chameleon(g, coat, ...how);
    // the new colour comes over him from his nose to the tip of his tail, with a wavy edge
    chameleon(g, was, ...how);
    const x = 640 - (wash / WASH) * 640;
    g.save();
    g.beginPath();
    g.moveTo(700, -40);
    for (let y = -40; y <= 400; y += 20) g.lineTo(x + Math.sin(y * 0.055 + wash) * 14, y);
    g.lineTo(700, 400);
    g.closePath();
    g.clip();
    chameleon(g, coat, ...how);
    g.restore();
  }
};
function chameleon(g, coat, eye, tail, bow, step, open) {
  {
    const [body, dark, stripe, on] = COATS[coat],
      // (walking: two feet go forward while the other two stand)
      s = [0, 1, 0, -1][step] * 16,
      up = [0, 0, 1, 0][step] * 9;
    const leg = (x, y, dx, c, s = 0, up = 0) => {
      piece(g, c, C(x, y, x + dx + s * 0.6, 268 - up, 20, 15));
      piece(g, c, C(x + dx + s * 0.6, 268 - up, x + dx + 6 + s, 306 - up, 15, 12));
      piece(g, c, C(x + dx - 12 + s, 314 - up, x + dx + 26 + s, 314 - up, 9, 9));
    };
    leg(440, 190, 30, dark, -s, 0);
    leg(250, 200, -30, dark, s, up);
    {
      const q = tailLine(tail / 4);
      // (from the tip inwards, so that every turn of the roll lies on the one inside it)
      for (let i = q.length - 1; i > 0; i--) {
        const w = k => 33 - 24 * Math.pow(k / q.length, 0.8);
        piece(g, i % 7 === 5 ? dark : body, C(...q[i - 1], ...q[i], w(i - 1), w(i)), i % 7 === 5 ? 0 : 0.4);
      }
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
    if (on === 'door') {
      // (the great doors, hatch and all: and there are eyes in it)
      for (const x of [222, 258, 294, 330, 366, 402, 438]) line(g, '#6b4a3f', 4, [[x, 84], [x, 210]]); // prettier-ignore
      for (const y of [106, 190]) {
        ink(g, '#40383c', P([[206, y - 7], [410, y - 7], [434, y], [410, y + 7], [206, y + 7]])); // prettier-ignore
        for (let x = 226; x < 410; x += 34) ink(g, '#8a7c81', E(x, y - 1, 3.4, 3.4));
      }
      ink(g, '#40383c', P([[288, 124], [372, 124], [372, 174], [288, 174]])); // prettier-ignore
      ink(g, '#1d1724', P([[295, 131], [365, 131], [365, 167], [295, 167]])); // prettier-ignore
      for (const x of [314, 346]) {
        ink(g, '#fff8e8', E(x, 149, 15, 17));
        ink(g, '#2c2433', E(x + 5, 152, 8, 8));
        ink(g, '#ffffff', E(x + 7, 149, 2.4, 2.4));
      }
    }
    if (on === 'parrot')
      for (const [x, c] of [
        [236, '#3f73b8'],
        [268, '#f2c65c'],
        [300, '#6ea56c']
      ])
        ink(g, c, SM([[x - 26, 96 + (300 - x) * 0.3], [x + 16, 112], [x + 22, 160], [x - 14, 204], [x - 34, 158]])); // prettier-ignore
    leg(410, 200, 6, body, s, up);
    leg(280, 206, 4, body, -s, 0);
    // his head with its crest, a long smile, and one eye that goes its own way
    piece(g, body, SM([[430, 140], [440, 60], [500, 28], [548, 78], [618, 118], [628, 146], [570, 176], [480, 186]])); // prettier-ignore
    if (open) {
      piece(g, '#6d2a33', SM([[626, 136], [600, 146], [566, 152], [572, 166], [604, 168], [624, 158]]), 0.3); // prettier-ignore
      line(g, stripe, 4, [[566, 152], [540, 154], [512, 146]]); // prettier-ignore
    } else line(g, stripe, 5, eye === 'glad' ? [[624, 138], [592, 156], [540, 158], [504, 138]] : [[622, 146], [590, 153], [540, 153], [512, 146]]); // prettier-ignore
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
}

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
  // she can reach the tassel from here on (rad), to the left; and a push further than the last one makes her go
  HIGH = 0.8,
  SHY = [0.85, 29.65],
  // the berry he shoots at
  FRUIT = [-1.0, 1.92],
  // where the parrot sits by each, and where she comes to for it
  BY = {
    n: [1.75, 28.3, 1.4],
    s: [-22.95, 35.1, 2.45, -1],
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
  let bare = false,
    gone = '';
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
      colours = i % 2 ? ['#7bb277', '#5a9764'] : ['#86b97c', '#639a63'],
      m = picture(
        'fair-rondblad' + i,
        roundLeaf(long, ...colours),
        ((60 + long) * 1.45) / PAD,
        4
      ),
      g = live(wood.wood);
    m.userData.walkIn = true;
    g.position.set(x, 0, z);
    // (`open`: 0 a shoot, 1 a leaf to jump on)
    const low = 0.62 + i * 0.1,
      shoot = picture('fair-rondblad-dicht' + (i % 2), shutLeaf(...colours), low, 4, 1.6, true);
    shoot.userData.walkIn = true;
    g.add(m, shoot);
    return { g, x, z, h, dip: 0, v: 0, leaf: m, shoot, low, open: 0, shake: 0 };
  });
  /* shut until she has been sent away from the doors, so nobody is up by the flower before it means anything. Then they open as she comes back to them,
     one after the other, for her to see; and they stay open, also after the story */
  const UNROLL = 1.1;
  let unroll = -1;
  const mayOpen = () => fair.at() !== 'jungle' || has('seen'),
    leavesStep = (dt, here) => {
      if (!mayOpen()) unroll = -1;
      else if (unroll < 0 && (fair.at() !== 'jungle' || has('m'))) unroll = 99;
      else if (unroll < 0 && here && !S.playing() && near('m') < 7.5) unroll = 0;
      const was = unroll;
      if (unroll >= 0) unroll += dt;
      pads.forEach((q, i) => {
        const from = 0.3 + i * 0.55,
          u = unroll < 0 ? 0 : Math.max(0, Math.min(1, (unroll - from) / UNROLL)),
          up = ease(u / 0.55),
          wide = Math.max(0, (u - 0.55) / 0.45);
        if (was >= 0 && was < 90) {
          if (was < from && unroll >= from) sfx.rustle(0.6);
          if (was < from + UNROLL * 0.55 && unroll >= from + UNROLL * 0.55) {
            sfx.pop();
            sfx.note([523, 659, 784][i]);
            q.v = -2.2;
          }
        }
        q.open = u;
        q.shake = Math.max(0, q.shake - dt * 1.6);
        // the shoot grows as high as the leaf will be, and there it opens, a bit too wide and back
        q.shoot.visible = u < 0.55;
        q.leaf.visible = !q.shoot.visible;
        q.shoot.scale.set(1 - 0.25 * up, 1 + (q.h / q.low - 1) * up, 1);
        q.shoot.rotation.z = Math.sin(still * 1.2 + i * 2) * 0.03 + Math.sin(still * 24) * 0.14 * q.shake;
        q.leaf.scale.x = wide >= 1 ? 1 : 0.2 + 0.8 * ease(wide / 0.6) + 0.14 * Math.sin(Math.PI * Math.max(0, (wide - 0.5) / 0.5));
      });
    };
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
    // (a tap on her is up and on; the button: down off the leaves, rideoff.js)
    mine: true,
    get off() {
      return hop && hop.on >= 0 && hop.grab === undefined && hop.want !== -1
        ? () => {
            hop.want = -1;
            hop.quit = true;
          }
        : null;
    },
    tip: {},
    look: S.at([-24.7, 35.6]),
    rate: 1.4,
    shot: { ...at2(-24.0, 35.7), span: 11.5, tall: 8.4, rise: 0.17, riseTall: 0.24, ly: 1.7, dof: 0.45, range: 4 },
    step(dt, inp) {
      hop.idle += dt;
      const pushed = !!(inp.x || inp.y || inp.act);
      if (pushed && !hop.held && !hop.quit) {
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
  let nods = 0;
  const climb = i => () => {
    if (wood.wood.position.y < -1) return 'on';
    if (S.playing()) return;
    if (!mayOpen()) {
      // (rolled up still: they shiver, and the flower nods high above them)
      for (const q of pads) q.shake = 1;
      nods = 1;
      return sfx.rustle(0.6);
    }
    S.walkThen(
      ...S.at(FROM.m),
      () => {
        if (S.playing()) return;
        // (there already, and they are still at it)
        unroll = Math.max(unroll, 9);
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
  let ang = 0,
    spin = 0,
    yawed = false,
    ride = null;
  /** her card on the liana at angle `a`, turned to `face`: where she is, how high and how she leans, and where drawing point `q` of hers is then (the set's measure) */
  const onIt = (a, face, q) => {
    const { foot } = liaanPoints(girl.kid),
      { w, h } = girl.spec,
      u = girl.H / h,
      lean = a + face * LIAAN.lean,
      [c, n] = [Math.cos(lean), Math.sin(lean)],
      off = ([x, y]) => {
        const [X, Y] = [face * (x - w / 2) * u, (h - y) * u];
        return [X * c - Y * n, X * n + Y * c];
      },
      [fx, fy] = off(foot),
      x = HOOK[0] + Math.sin(a) * ROPE - fx,
      y = HOOK[2] - Math.cos(a) * ROPE - fy,
      [qx, qy] = q ? off(q) : [0, 0];
    return { x, y, lean, at: [x + qx, y + qy] };
  };
  /* the tassel hangs where her hand is at the end of a high swing to the left */
  const hangs = live(wood.hang),
    tassel = live(wood.hang),
    // (her hand closes round its lower end)
    GRIP = 0.27,
    grip = a => {
      const [x, y] = onIt(a, -1, liaanPoints(girl.kid).reach).at;
      return [x, y + GRIP];
    };
  loosePic('fair-kwastrank', tasselVine, 3, hangs, 1).position.y = -3;
  loosePic('fair-schommelkwast', tasselPic, 0.5, tassel, 2).position.y = -0.5;
  {
    // (there from the start: until she comes near nothing moves here, and it would lie in the middle of the street)
    const [x, y] = grip(-HIGH - 0.02);
    hangs.position.set(x, y + 2.96, HOOK[1] + 0.02);
    tassel.position.set(x, y + 0.06, HOOK[1] + 0.03);
  }
  let waves = 0;
  const hold = () => {
    // (she faces the tassel all the way, forth and back, as on any swing)
    girl.face = -1;
    const q = onIt(ang, girl.face);
    girl.x = q.x + ox;
    girl.z = HOOK[1] + 0.09 + oz;
    // (square to it: turned after the camera, one side of her goes through the liana)
    girl.yaw = 0;
    girl.lift = q.y;
    girl.lean = q.lean;
    girl.view = 'side';
    girl.poseName = ride.reach ? 'liaanr' : 'liaan';
    girl.drawNow();
  };
  const swinging = {
    // (rideoff.js; off in the middle of a swing, as when she has waited)
    get off() {
      return ride && ride.t > 0.4 && !ride.fly && !ride.gave && !ride.off ? () => (ride.off = true) : null;
    },
    tip: {},
    look: S.at([HOOK[0] - 1.4, HOOK[1]]),
    rate: 1.4,
    shot: {
      ...at2(HOOK[0] - 1.4, 36.8),
      span: 12.2,
      tall: 9.4,
      rise: 0.15,
      riseTall: 0.22,
      ly: 1.95,
      dof: 0.45,
      range: 4
    },
    step(dt, inp) {
      ride.t += dt;
      ride.idle += dt;
      const pushed = !!(inp.x || inp.y || inp.act || inp.tap);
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
      if (pushed && !ride.held && inp.y > 0 && !inp.x && !inp.tap && inp.held == null) ride.off = true;
      else if (pushed && !ride.held) {
        // every push is one, whenever it comes: it goes along with the way she swings, or the way she pushes when she hangs still
        const s = Math.abs(spin) > 0.15 ? Math.sign(spin) : Math.sign(inp.x || -ang || 1);
        // (and every one takes her as much higher as the last, wherever in her swing it comes)
        const high = Math.min(0.98, Math.sqrt(ang * ang + (spin * spin * ROPE) / G) + 0.15);
        spin = s * Math.sqrt((Math.max(0, high * high - ang * ang) * G) / ROPE);
        ride.n++;
        ride.idle = 0;
        sfx.whoosh();
      }
      ride.held = pushed;
      const top = Math.sqrt(ang * ang + (spin * spin * ROPE) / G),
        there = ready() && !has('s');
      if (top > 0.98 || (ride.gave && top > 0.45)) spin *= 1 - dt * 1.5;
      // on her way up to it her hand goes out; too low yet, and it only waves at her
      ride.reach = there && ang < -0.38 && (spin < 0.1 || !!ride.grab);
      if (there && ang < -0.38 && Math.abs(spin) < 0.12 && !ride.grab && ride.t > 1) waves = Math.max(waves, 0.6);
      if (there && ang <= -HIGH && !ride.grab) {
        // she has it: she hangs on to it, one, two pulls, and it is hers
        ride.grab = 0.001;
        ride.idle = 0;
        sfx.pluck ? sfx.pluck() : sfx.pop();
      }
      if (ride.grab && !ride.gave) {
        ride.grab += dt;
        spin = 0;
        ang = -HIGH - 0.02 + Math.sin(Math.max(0, ride.grab - 0.25) * 15) * 0.025 * during(ride.grab, 0.25, 0.95, 0.1);
        if (ride.grab > 1.1) {
          ride.gave = ride.t;
          ride.reach = false;
          got('s');
          S.confetti(girl.x, girl.lift + 0.5, girl.z, ['#b5622f', '#8fae5a', '#6fa76b'], 14, undefined, 2.4);
        }
      }
      hold();
      if (ride.t < 0.4) {
        // (up onto it)
        const k = ease(ride.t / 0.4);
        girl.x = ride.from[0] + (girl.x - ride.from[0]) * k;
        girl.z = ride.from[1] + (girl.z - ride.from[1]) * k;
        girl.lean *= k;
        girl.lift = girl.lift * k + Math.sin(k * Math.PI) * 0.35;
      }
      if ((ride.gave && ride.t - ride.gave > 1) || ride.off || ride.idle > 6.5) {
        // (off at the middle, forwards; after a high swing first a bit lower)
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
        spin = -0.45;
        S.play(swinging);
        sfx.hop();
      },
      0.6
    );
  };
  S.tap(swing, getOn, 'schommelrank');
  S.tap(tassel, getOn, 'kwast');

  /* ---------------- the chameleon, and the berry ---------------- */
  const shy = S.figure('kameleon', CHAMELEON),
    stem = live(),
    fruit = live(),
    tongue = live();
  loosePic('fair-bessentak', sprig, 2.5, stem);
  loosePic('fair-bes', berry, 0.24, fruit).position.y = -0.12;
  {
    const m = loosePic('fair-tong', tonguePic, 0.25, tongue);
    // (from its root, one step long, so that it can be as long as it has to be)
    m.position.set(0.735, -0.125, 0);
  }
  tongue.visible = false;
  // (these too)
  stem.position.set(-0.05, 0, SHY[1] - 0.12);
  fruit.position.set(FRUIT[0], FRUIT[1], SHY[1] + 0.1);
  // (he stands square: turned after the camera, as others are, his head came out before his stalk of berries and beside his own tongue)
  shy.yaw = 0;
  let coat = [0, 0],
    washed = WASH,
    tail = 0,
    mood = 0,
    since = 9,
    out = 0,
    blink = 0,
    shoot = null;
  // out at `out`, on the berry at `hit`, with it over to her from `go` to `nose`, and in again at `back`
  const LICK = { out: 0.7, hit: 0.86, go: 1.2, nose: 1.75, back: 1.95, end: 3.7 };
  /** he aims, out it shoots, the berry sticks to it, and with his tongue he puts it on her nose */
  const licking = {
    cinema: false,
    step(dt) {
      const was = shoot.t,
        at = s => was < s && shoot.t >= s;
      shoot.t += dt;
      const t = shoot.t;
      if (at(LICK.out)) sfx.lick ? sfx.lick() : sfx.whoosh();
      if (at(LICK.hit)) {
        sfx.pluck ? sfx.pluck() : sfx.pop();
        shoot.from = [fruit.position.x, fruit.position.y, fruit.position.z];
      }
      if (at(0.01)) {
        girl.view = 'side';
        girl.face = 1;
      }
      if (at(LICK.nose)) {
        got('n');
        sfx.pop();
      }
      if (at(LICK.back)) {
        girl.hopV = 1.6;
        shy.hopV = 1.2;
      }
      if (at(2.7)) sfx.sneeze ? sfx.sneeze() : sfx.sniff();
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
      d.pull = door().tug(t);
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
      if (t >= 1.15) girl.poseName = t > looked - 0.9 && t < shake ? 'up' : null;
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
      } else {
        // any other time they say no, she thinks of it again: herself as a whole lion
        const u = t - over,
          then = s => was - over < s && u >= s;
        if (then(0.3)) {
          girl.view = 'side';
          girl.face = -1;
          idea.show(3.8, girl, null, 1, Math.max(0, SISTERS.indexOf(girl.kid)));
        }
        if (then(3.5)) girl.hopV = 2.4;
        if (u < 4.4) return;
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

  /* ---------------- inside: she shakes it off, and it is gone in sparkles ---------------- */
  const SPARK = (() => {
      // a star of four long points
      const q = new THREE.Shape();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4,
          l = i % 2 ? 0.017 : 0.075;
        q[i ? 'lineTo' : 'moveTo'](Math.cos(a) * l, Math.sin(a) * l);
      }
      return new THREE.ShapeGeometry(q);
    })(),
    // (light by themselves: they sparkle, they are no snippets of paper)
    GLOW = ['#ffc83d', '#ffe08a', '#ff9d3c', '#ffffff', '#ff86ab'].map(
      c => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })
    ),
    sky = live(),
    sparks = [];
  // where on her each piece of it is: her head all round, her tail, her nose
  const SPREAD = {
    m: () => {
      const a = Math.random() * 6.283,
        l = 0.2 + Math.random() * 0.24;
      return [Math.cos(a) * l, girl.H * 0.62 + Math.sin(a) * l];
    },
    s: () => [0.2 + Math.random() * 0.22, 0.22 + Math.random() * 0.3],
    n: () => [(Math.random() - 0.5) * 0.24, girl.H * 0.55 + (Math.random() - 0.5) * 0.12]
  };
  /** `n` sparkles where piece `k` of it is (or was): each lights up, twinkles, drifts up a little and is gone */
  const sparkle = (k, n, late = 0) => {
    for (let i = 0; i < n; i++) {
      const [x, y] = SPREAD[k](),
        m = sparks.find(q => q.t >= q.life) || { m: new THREE.Mesh(SPARK, GLOW[0]) };
      if (!m.m.parent) (sky.add(m.m), sparks.push(m));
      m.m.material = GLOW[Math.floor(Math.random() * GLOW.length)];
      Object.assign(m, {
        t: -Math.random() * late,
        life: 0.7 + Math.random() * 1.1,
        x: girl.x - ox + x,
        y: y + 0.02,
        z: girl.z - oz + 0.1 + Math.random() * 0.1,
        vx: x * (0.5 + Math.random() * 0.6),
        vy: 0.16 + Math.random() * 0.42,
        size: 0.6 + Math.random() * 1.3,
        beat: 7 + Math.random() * 9
      });
    }
  };
  const twinkle = dt => {
    for (const q of sparks) {
      q.t += dt;
      const k = q.t / q.life;
      q.m.visible = k > 0 && k < 1;
      if (!q.m.visible) continue;
      q.m.position.set(q.x + q.vx * k * (2 - k), q.y + q.vy * k, q.z);
      q.m.rotation.z = Math.sin(q.t * 2 + q.beat) * 0.35;
      q.m.scale.setScalar(q.size * Math.sin(Math.PI * Math.sqrt(k)) * (0.6 + 0.4 * Math.sin(q.t * q.beat)) + 0.001);
    }
  };
  let shedAt = -1;

  /* ---------------- who shows the way ---------------- */
  let aim = null,
    still = 0;
  const near = n => Math.hypot(girl.x - ox - FROM[n][0], girl.z - oz - FROM[n][1]);
  fair.parts.disguise = {
    /** the pieces she has on, for as long as she is out here (paper.js, stepAlone) */
    suit: () => (fair.at() === 'jungle' && !bare ? [...worn()].filter(q => !gone.includes(q)).join('') : ''),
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
      girl.lean = Math.sin(u * 34) * 0.16 * during(u, 0.6, 1.95, 0.2);
      for (const s of [0.6, 1.0, 1.4]) if (at(s)) sfx.rustle(0.8);
      // it glitters as she shakes, more and more; and piece after piece it is nothing but sparkles: her tail, her nose, her mane
      for (let i = 0; i < 9; i++) if (at(0.65 + i * 0.12)) sparkle('m', 1 + (i >> 1));
      for (const [k, s, n] of [
        ['s', 1.25, 22],
        ['n', 1.6, 12],
        ['m', 2.0, 70]
      ])
        if (at(s)) {
          gone += k;
          sparkle(k, n);
          sparkle(k, n >> 1, 0.7);
          sfx.chime();
        }
      if (at(2.0)) {
        girl.lean = 0;
        girl.hopV = 2.8;
        sfx.pop();
      }
      if (u < 4.2) return true;
      bare = true;
      gone = '';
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
      if (ride) yawed = true;
      else if (yawed) {
        yawed = false;
        girl.yaw = null;
      }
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
      if (sparks.length) twinkle(dt);
      // he went in: he is not in the jungle any more until he comes back from the party
      fair.parts.lion.away(see ? 'film' : jungle ? has('lion') : fair.at() !== null && !fair.past('ribbon'));
      bush.visible = jungle;
      // the round leaves give under her, and come up again
      leavesStep(dt, here);
      for (const q of pads) {
        q.v += (-q.dip * 160 - q.v * 7) * dt;
        q.dip += q.v * dt;
        q.g.position.y = Math.max(-0.3, q.dip);
      }
      still += dt;
      bloom.visible = !has('m');
      {
        // it hangs where her hand can be; held, it goes along with her hand; and when it is off, its thin liana springs back
        const [tx, ty] = grip(-HIGH - 0.02),
          held = ride?.grab && !ride.gave,
          hand = held ? grip(ang) : null;
        waves = Math.max(0, waves - dt * 0.8);
        const a = held
          ? Math.atan2(hand[0] - tx, ty + 2.96 - hand[1])
          : Math.sin(still * 1.1) * 0.03 + Math.sin(still * 11) * 0.09 * waves;
        hangs.position.set(tx, ty + 2.96, HOOK[1] + 0.02);
        hangs.rotation.z = a;
        tassel.position.set(tx + Math.sin(a) * 2.96, ty + 2.96 - Math.cos(a) * 2.96 + 0.06, HOOK[1] + 0.03);
        tassel.rotation.z = a * 1.6;
        tassel.visible = !has('s');
      }
      if (hop?.grab === undefined) {
        nods = Math.max(0, nods - dt * 0.9);
        const a = Math.sin(still * 1.3) * 0.05 + Math.sin(still * 9) * 0.16 * nods;
        stalk.rotation.z = a * 0.4;
        bloom.rotation.z = a;
      }
      // the swing: a real one, that dies down
      for (let i = 0; i < 2 && !(ride?.grab && !ride.gave); i++) {
        spin += (-(G / ROPE) * Math.sin(ang) - spin * (ride ? 0.03 : 1.6)) * (dt / 2);
        ang += spin * (dt / 2);
      }
      swing.rotation.z = ang + (ride ? 0 : Math.sin(still * 0.9) * 0.02);

      // the chameleon: in the leaves until he dares
      since += dt;
      blink += dt;
      if (has('n') && mood < 5 && !shoot) mood = 5;
      if (!has('n') && !shoot && mood && since > 25 && near('n') > 5) mood = 0;
      // (out on his own four feet, a step and a rock back, as they walk)
      const goal = mood > 2 ? 1 : 0,
        walks = out !== goal;
      if (walks) out = goal > out ? Math.min(goal, out + dt * 0.85) : Math.max(goal, out - dt * 0.6);
      const rock = walks ? Math.sin(out * 8 * Math.PI) * 0.035 : 0;
      shy.x = SHY[0] + 0.8 - 0.8 * out + rock + ox;
      shy.z = SHY[1] + oz;
      shy.face = -1;
      shy.y = 0;
      shy.floatY = -9.2 * sunk;
      shy.g.visible = sunk < 0.98;
      const t = shoot ? shoot.t : -1;
      {
        const m = shoot ? (t < LICK.back ? 3 : 4) : mood < 2 && near('n') < 4 && blink % 4 > 2.6 ? 1 : mood,
          [c, eye, lets, bow] = HOW[m];
        if (c !== coat[0]) {
          // (a tap in the middle of it: from what most of him is by now)
          coat = [c, washed > WASH / 2 ? coat[0] : coat[1]];
          washed = 0;
        }
        washed = Math.min(WASH, washed + dt * 9);
        tail += Math.max(-dt * 7, Math.min(dt * 7, lets - tail));
        const w = Math.floor(washed),
          step = walks ? Math.floor(out * 16) % 4 : 0,
          // (he looks along his tongue)
          e = t > 0.15 && t < LICK.back ? 'away' : eye,
          f = drawing([
            c,
            w < WASH ? coat[1] : c,
            w,
            e,
            Math.round(tail),
            bow,
            step,
            t > LICK.out - 0.12 && t < LICK.back + 0.12 ? 1 : 0
          ]);
        if (shy.frame !== f) shy.setFrame(f);
      }
      // his berries: they grow behind him, and hang over his head to her
      stem.position.set(-0.05, -9.2 * sunk, SHY[1] - 0.12);
      stem.visible = sunk < 0.98;
      fruit.visible = sunk < 0.98 && (shoot ? t < LICK.nose : !has('n'));
      // (where on her it goes: kids.js draws the nose there)
      const at0 = [FRUIT[0], FRUIT[1], SHY[1] + 0.1];
      let tip = at0;
      if (t > LICK.go) {
        const q = girl.point([122, NOSE[girl.kid] || 106], 0.03),
          k = ease((t - LICK.go) / (LICK.nose - LICK.go));
        tip = [
          at0[0] + (q.x - ox - at0[0]) * k,
          at0[1] + (q.y - at0[1]) * k + Math.sin(k * Math.PI) * 0.16,
          at0[2] + (q.z - oz - at0[2]) * k
        ];
      } else if (t > LICK.hit)
        tip = [at0[0], at0[1] + Math.sin((t - LICK.hit) * 40) * 0.03 * Math.exp(-(t - LICK.hit) * 9), at0[2]];
      if (t > LICK.hit) fruit.position.set(...tip);
      else fruit.position.set(FRUIT[0] + Math.sin(still * 1.7) * 0.015, FRUIT[1] - 9.2 * sunk, SHY[1] + 0.1);
      const lick =
        t < 0
          ? 0
          : Math.min(1, Math.max(0, (t - LICK.out) / (LICK.hit - LICK.out))) * (1 - ease((t - LICK.back) / 0.16));
      tongue.visible = lick > 0.02;
      if (tongue.visible) {
        // from his mouth, wherever that is, to the berry
        const m = shy.point(MOUTH, 0.02),
          dx = tip[0] - (m.x - ox),
          dy = tip[1] - m.y;
        tongue.position.set(m.x - ox, m.y, SHY[1] + 0.05);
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
          open: +Math.min(...pads.map(q => q.open)).toFixed(2),
          grab: hop?.grab ?? -1,
          pushes: ride ? ride.n : null,
          grabs: ride?.grab ?? -1,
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
