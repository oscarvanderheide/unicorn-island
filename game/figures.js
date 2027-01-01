// The figures of the paper world in a simple cut-paper style: few, clean shapes glued onto a white backing card,
// each piece casting a small shadow on the one below. All face right (the world flips them).
// The sisters live in kids.js (poses and things to wear), the shapes and the backing card in cut.js.
import { E, S, C, U, piece, ink, line, eye, P, swing, WALK } from './cut.js';
import { kidDraw } from './kids.js';
import { drawWing } from './wing.js';
export { rng, paperCanvas, cutout, WALK } from './cut.js';
export * from './kids.js';

/* ---------- the unicorns ---------- */
const UNI = {
  body: '#FCF8F1',
  shade: '#E6DCEA',
  pink: '#F4A6C4',
  lilac: '#BBA6EA',
  mint: '#9ED9CF',
  horn: '#EBC35E',
  horn2: '#C9993A',
  hoof: '#C9A9DE',
  hoof2: '#AE8CC8',
  muzzle: '#F8DDE4'
};
/* Every round of the story hatches a baby of her own (Oscar, 2026-12-03: "different colors and things like that"):
   coat 0 is the first baby as she always was, the others each a colour, a mane and a little mark on her side. Rounds
   go through them in turn (gear.coat in paper.js); the babies of rounds gone by stand in the village's pen (pen.js).
   pink, lilac and mint are the mane's three colours (their old names kept), mark: what she has on her flank */
export const COATS = [
  { ...UNI, mark: null },
  {
    body: '#FCEBDD',
    shade: '#EFCFB9',
    pink: '#F39A86',
    lilac: '#F6CF6A',
    mint: '#F7B37C',
    horn: '#F2F0F6',
    horn2: '#BDB7CC',
    hoof: '#E8A890',
    hoof2: '#D48F78',
    muzzle: '#FAD4CB',
    mark: 'stars',
    markCol: '#EFAE3C'
  },
  {
    body: '#E2EEFB',
    shade: '#C3D5EF',
    pink: '#8DB2EA',
    lilac: '#FFFDF8',
    mint: '#B6A4EE',
    horn: '#EBC35E',
    horn2: '#C9993A',
    hoof: '#9FB3DC',
    hoof2: '#879CC8',
    muzzle: '#F4DCE8',
    mark: 'moon',
    markCol: '#F0BE45'
  },
  {
    body: '#DFF4EB',
    shade: '#BEE1D3',
    pink: '#F4A6C4',
    lilac: '#F6D06B',
    mint: '#FFFDF8',
    horn: '#F4B8CF',
    horn2: '#D9819F',
    hoof: '#8FCDB8',
    hoof2: '#76B7A1',
    muzzle: '#F8DDE4',
    mark: 'heart',
    markCol: '#F28DB0'
  },
  {
    body: '#ECE2F8',
    shade: '#D4C5EE',
    pink: '#FFFDF8',
    lilac: '#F4A6C4',
    mint: '#F6D06B',
    horn: '#F2F0F6',
    horn2: '#BDB7CC',
    hoof: '#B79FDE',
    hoof2: '#9F86C8',
    muzzle: '#F8DDE4',
    mark: 'spots',
    markCol: '#C2A8EE'
  },
  {
    body: '#FCF3CF',
    shade: '#EDDDA6',
    pink: '#F39A86',
    lilac: '#9ED9CF',
    mint: '#8DB2EA',
    horn: '#EBC35E',
    horn2: '#C9993A',
    hoof: '#E5BD6E',
    hoof2: '#CFA557',
    muzzle: '#FAD8D2',
    mark: 'flower',
    markCol: '#F39A86'
  }
];
let coatNow = 0;
/** which coat the baby of this round wears (paper.js sets it from the save; every baby drawing without its own coat takes it) */
export const setCoat = n => (coatNow = n);
export const coatIndex = (n = coatNow) => ((n % COATS.length) + COATS.length) % COATS.length;
export const coat = (n = coatNow) => COATS[coatIndex(n)];
let crownNow = false;
/** her baby wears the crown from the bottom of the duck pond (set-vijverduik.js); the pen's babies never do */
export const setCrown = v => (crownNow = !!v);
let starNow = false;
/** her baby wears the lost star on a ribbon round her neck, from the top of the cake to the castle's tower (loststar.js) */
export const setStarOn = v => (starNow = !!v);
let scarfNow = false;
/** her baby wears the scarf grandma knitted (scarf.js) */
export const setScarfOn = v => (scarfNow = !!v);
/** the scarf round her neck: `wrap` the piece round it, `end` the end that hangs, each [[x, y], ...] with its width */
function scarfOn(g, wrap, end, w = 17) {
  const band = pts => U(...pts.slice(1).map((q, i) => C(...pts[i], ...q, w / 2)));
  for (const [pts, k] of [
    [end, 0.5],
    [wrap, 0.8]
  ]) {
    piece(g, '#E8505B', band(pts), k);
    // (bands across it, cream and mustard by turns)
    let n = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1],
        [bx, by] = pts[i],
        L = Math.hypot(bx - ax, by - ay),
        ux = (bx - ax) / L,
        uy = (by - ay) / L;
      for (let d = 5; d < L; d += 10) {
        const x = ax + ux * d,
          y = ay + uy * d,
          h = w / 2 - 1.5;
        ink(g, n++ % 2 ? '#E6B748' : '#F4ECDC', C(x - uy * h, y + ux * h, x + uy * h, y - ux * h, 2));
      }
    }
  }
}
/** the lost star: fat, five points, each folded down its middle (one side of every point a shade darker) */
export function drawLostStar(g, x, y, r, lift = 0.6, a0 = -Math.PI / 2) {
  const pts = starPts(x, y, r, r * 0.54, a0 + Math.PI / 2);
  piece(g, '#F6D46A', P(pts), lift);
  for (let i = 0; i < 10; i += 2) ink(g, '#E8B84E', P([[x, y], pts[i], pts[(i + 1) % 10]]));
  ink(g, '#FFF3C4', P(starPts(x, y, r * 0.4, r * 0.216, a0 + Math.PI / 2)));
}
/** the star hanging at (x, y), on its ribbon from (x - a, y0) and (x + b, y0) */
function starOn(g, x, y, a, b, y0) {
  piece(
    g,
    '#E98FB0',
    S([
      [x - a, y0 - 4],
      [x, y - 15],
      [x + b, y0 - 4],
      [x + b + 2, y0 + 4],
      [x, y - 5],
      [x - a - 2, y0 + 4]
    ]),
    0.5
  );
  drawLostStar(g, x, y, 17, 0.8);
}
/** her crown, its foot at (x, y), tilted by `rot`: on her mane beside the horn and under it, for both are yellow */
function crown(g, x, y, rot) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(0.85, 0.85);
  piece(
    g,
    '#F2C65C',
    P([
      [-16, 3],
      [-19, -18],
      [-8, -9],
      [0, -23],
      [8, -9],
      [19, -18],
      [16, 3]
    ]),
    0.8
  );
  piece(g, '#E98FB0', E(0, -6, 4, 4.5), 0.3);
  g.restore();
}
const starPts = (x, y, R, r = R * 0.45, rot = 0) => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = rot - Math.PI / 2 + (i * Math.PI) / 5,
      q = i % 2 ? r : R;
    p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
  }
  return p;
};
/** her mark, small, at (x, y) on her flank (k: how big; back: the two sides of her bottom seen from behind) */
export function babyMark(g, u, x, y, k = 1) {
  const c = u.markCol;
  if (u.mark === 'stars') {
    piece(g, c, S(starPts(x, y, 8 * k)), 0.4);
    piece(g, c, S(starPts(x + 13 * k, y + 10 * k, 5 * k, 2.3 * k, 0.4)), 0.4);
    piece(g, c, S(starPts(x - 9 * k, y + 13 * k, 4 * k, 1.8 * k, -0.3)), 0.4);
  } else if (u.mark === 'moon') {
    const m = g => {
      g.beginPath();
      g.arc(x, y, 9 * k, 0, Math.PI * 2);
      g.arc(x + 5 * k, y - 3 * k, 7.5 * k, 0, Math.PI * 2, true);
    };
    piece(g, c, m, 0.4);
    piece(g, c, S(starPts(x + 12 * k, y + 8 * k, 4 * k, 1.8 * k)), 0.4);
  } else if (u.mark === 'heart')
    piece(
      g,
      c,
      U(
        E(x - 5 * k, y - 3 * k, 6.5 * k, 6.5 * k),
        E(x + 5 * k, y - 3 * k, 6.5 * k, 6.5 * k),
        S([
          [x - 11 * k, y - 1 * k],
          [x + 11 * k, y - 1 * k],
          [x, y + 12 * k]
        ])
      ),
      0.4
    );
  else if (u.mark === 'spots') {
    piece(g, c, E(x, y, 9 * k, 7 * k, 0.3), 0.3);
    piece(g, c, E(x + 16 * k, y + 9 * k, 6 * k, 5 * k), 0.3);
    piece(g, c, E(x - 10 * k, y + 14 * k, 5 * k, 4 * k), 0.3);
  } else if (u.mark === 'flower') {
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      piece(g, c, E(x + Math.cos(a) * 6 * k, y + Math.sin(a) * 6 * k, 4.6 * k, 4.6 * k), 0.3);
    }
    piece(g, '#F6CF6A', E(x, y, 3.6 * k, 3.6 * k), 0.3);
  }
}
/** her head from the side, where it is on the standing baby (the neck is at about 140, 108); `look`: how her eye is, 'open',
 *  'shut', 'wide' (startled) or 'dizzy' (the pen's foals put it elsewhere in their own poses: foals.js) */
export function babyHead(g, u, crowned = false, look = 'open') {
  // head and muzzle in one piece, then the pink nose on top
  piece(g, u.body, U(E(160, 92, 40, 38), E(184, 108, 26, 22)));
  piece(g, u.muzzle, E(192, 112, 18, 14), 0.5);
  ink(g, '#D99AAE', E(200, 108, 2.6, 2));
  // ear, mane tufts, horn
  piece(
    g,
    u.body,
    S([
      [138, 66],
      [144, 30],
      [162, 60]
    ])
  );
  ink(
    g,
    u.pink,
    S([
      [144, 62],
      [146, 40],
      [156, 60]
    ])
  );
  piece(g, u.lilac, E(128, 80, 16, 12, -1.1), 0.7);
  piece(g, u.mint, E(124, 100, 13, 10, -1.4), 0.7);
  piece(g, u.pink, E(140, 64, 19, 12, -0.5), 0.7);
  piece(g, u.pink, E(166, 58, 14, 9, 0.3), 0.7);
  if (crowned) crown(g, 139, 54, -0.42);
  piece(
    g,
    u.horn,
    S([
      [160, 56],
      [178, 22],
      [178, 22],
      [176, 58]
    ]),
    0.8
  );
  line(g, u.horn2, 2, [
    [164, 46],
    [176, 44]
  ]);
  line(g, u.horn2, 2, [
    [168, 36],
    [177, 34]
  ]);
  if (look === 'open') eye(g, 174, 90, 5.6);
  else if (look === 'wide') eye(g, 174, 89, 8);
  else if (look === 'shut')
    line(g, '#33262e', 3.2, [
      [167, 90],
      [171, 93.5],
      [176, 94],
      [181, 91]
    ]);
  else {
    // (a curl for an eye: round and round)
    const curl = [];
    for (let i = 0; i <= 22; i++) {
      const a = i * 0.55,
        r = 1 + i * 0.36;
      curl.push([174 + Math.cos(a) * r, 90 + Math.sin(a) * r]);
    }
    line(g, '#33262e', 2.4, curl);
  }
  ink(g, 'rgba(240,120,150,.4)', E(172, 108, 8, 5.5));
}
/** her head with its neck (140, 108 on the standing baby) at (x, y), turned by `rot` (clockwise), looking left if flip is -1 */
export function headAt(g, u, x, y, rot = 0, look = 'open', flip = 1) {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.scale(flip, 1);
  g.translate(-140, -108);
  babyHead(g, u, false, look);
  g.restore();
}
/** the same turn for a point of the standing head (for what she wears on it) */
export const headPoint = (px, py, x, y, rot = 0, flip = 1) => {
  const dx = (px - 140) * flip,
    dy = py - 108;
  return [x + dx * Math.cos(rot) - dy * Math.sin(rot), y + dx * Math.sin(rot) + dy * Math.cos(rot)];
};
/** the curly tail from (x, y) outwards along `a` (the standing one goes left and down) */
export function tail(g, u, x, y, a = 0) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  piece(g, u.pink, E(0, 0, 17, 11, -0.7));
  piece(g, u.lilac, E(-8, 16, 15, 10, -0.2));
  piece(g, u.mint, E(-2, 32, 12, 8, 0.5));
  g.restore();
}
/** a leg from (x, y) to its hoof at (hx, hy) */
export function leg(g, u, x, y, hx, hy, far = false) {
  const a = Math.atan2(hy - y, hx - x);
  piece(g, far ? u.shade : u.body, C(x, y, hx - Math.cos(a) * 7, hy - Math.sin(a) * 7, far ? 10.5 : 12));
  piece(g, far ? u.hoof2 : u.hoof, E(hx, hy, far ? 7 : 7.5, far ? 12 : 13.5, a));
}

/* What her own unicorn does when it is tapped (unipet.js), drawings 13 and on, from the side only. Each pose says where the
   parts of the standing baby go, so that every coat, the wings, the crown, the star and the scarf come along:
   body [x, y, how it is turned], legs [near hind, far hind, near front, far front] each [from x, y, hoof x, y], tail [x, y, a],
   head [x, y, turned, look] (as headAt); tip: she stands on the points of her hooves */
const LEGS = [
  [66, 148, 64, 187],
  [80, 146, 78, 183],
  [122, 152, 122, 187],
  [136, 150, 136, 183]
];
const TIPS = [
  [64, 140, 64, 188],
  [80, 138, 82, 184],
  [122, 142, 122, 188],
  [136, 140, 138, 184]
];
const lift = (k, x, y) => TIPS.map((q, i) => (i === k ? [q[0], q[1], x, y] : q));
const tips = (legs, head) => ({ body: [98, 124, 0.03], legs, tail: [40, 100, 0.5], head, tip: true });
const leaning = (k, rub) => ({
  // her cheek against whoever scratches her, her hooves left behind: the more she leans the further
  body: [95 + k, 133 + k * 2, 0.02 + k * 0.05],
  legs: LEGS.map(([x, y, hx, hy]) => [x, y + k * 2, hx - k * 11, hy]),
  tail: [40, 118 - k * 9, k * 0.25],
  head: [139 + k, 104 + k * 5 + (rub ? 5 : 0), -0.06 - k * 0.07 + (rub ? 0.09 : 0), 'shut']
});
// (the last 1 of `head`: mirrored, so that lying on her back her crown is away from her feet and her nose to the sky)
const onBack = w => ({
  body: [84, 158, w * 0.05],
  legs: [
    [62, 140, 58 - w * 11, 104],
    [76, 138, 80 + w * 11, 102],
    [106, 140, 108 - w * 11, 104],
    [116, 142, 128 + w * 11, 108]
  ],
  tail: [46, 150, 1.0],
  head: [122, 160, Math.PI - 1.05 + w * 0.06, 'shut', -1]
});
const BABY_POSES = {
  lean1: leaning(1),
  rub1: leaning(1, true),
  lean2: leaning(2),
  rub2: leaning(2, true),
  lean3: leaning(3),
  rub3: leaning(3, true),
  // nobody there any more: on her nose, nearly, her hind hooves off the ground
  topple: {
    body: [102, 130, 0.42],
    legs: [
      [60, 120, 26, 144],
      [74, 118, 46, 152],
      [134, 156, 158, 185],
      [142, 150, 176, 180]
    ],
    tail: [48, 82, 1.1],
    head: [136, 144, 0.2, 'wide']
  },
  // caught: four hooves wide apart
  phew: {
    body: [98, 143, 0],
    legs: [
      [64, 158, 36, 187],
      [78, 154, 58, 183],
      [124, 160, 154, 187],
      [138, 156, 176, 183]
    ],
    tail: [40, 124, 0.15],
    head: [139, 114, -0.1, 'wide']
  },
  // her nose in the flowers
  sniff: { body: [94, 131, 0.16], legs: LEGS, tail: [38, 104, 0.3], head: [146, 144, 0.46, 'shut'] },
  sniff2: { body: [94, 131, 0.16], legs: LEGS, tail: [38, 100, 0.5], head: [146, 138, 0.36, 'shut'] },
  // up again, and what is that on her nose?
  nose: { body: [97, 136, 0], legs: LEGS, tail: [40, 118, 0], head: [138, 106, -0.14, 'wide'] },
  shake: { body: [97, 136, 0], legs: LEGS, tail: [40, 118, 0.3], head: [137, 104, -0.3, 'shut'] },
  shake2: { body: [97, 136, 0], legs: LEGS, tail: [40, 118, -0.2], head: [140, 110, 0.12, 'shut'] },
  // over the water's edge
  peer: { body: [94, 132, 0.12], legs: LEGS, tail: [38, 108, 0.2], head: [146, 128, 0.3, 'open'] },
  // who is that?! back on her haunches, her front hooves in the air
  start: {
    body: [82, 140, -0.42],
    legs: [
      [62, 160, 66, 187],
      [76, 158, 88, 183],
      [112, 134, 146, 150],
      [118, 124, 154, 128]
    ],
    tail: [24, 148, -0.2],
    head: [116, 92, -0.22, 'wide']
  },
  // on the points of her hooves
  tip1: tips(lift(2, 140, 160), [141, 94, 0.04, 'open']),
  tip2: tips(TIPS, [141, 97, 0.08, 'open']),
  tip3: tips(lift(0, 84, 164), [141, 94, 0.04, 'open']),
  tip4: tips(TIPS, [141, 97, 0.08, 'open']),
  // did that make a noise? one hoof in the air
  freeze: tips(lift(2, 140, 160), [139, 92, -0.08, 'wide']),
  // with the donkey's foal (foal.js): both hind legs out behind her
  kick: {
    body: [104, 132, 0.4],
    legs: [
      [70, 118, 22, 106],
      [82, 110, 30, 82],
      [130, 156, 134, 187],
      [142, 152, 150, 183]
    ],
    tail: [54, 92, 1.0],
    head: [146, 128, 0.12, 'shut']
  },
  // and on her back in the grass, her hooves in the air
  back: onBack(1),
  back2: onBack(-1),
  // in a chair of the swing ride (fair-swings.js): on her bottom like a child, her hind hooves over the edge; and flat out
  swing: {
    body: [88, 138, -0.75],
    legs: [
      [92, 166, 146, 174],
      [102, 160, 158, 166],
      [116, 128, 148, 146],
      [124, 118, 160, 132]
    ],
    tail: [40, 112, 0.5],
    head: [120, 84, -0.12, 'open']
  },
  swing2: {
    body: [88, 138, -0.7],
    legs: [
      [92, 166, 150, 168],
      [102, 160, 162, 156],
      [116, 126, 158, 112],
      [124, 116, 166, 92]
    ],
    tail: [36, 100, 0.9],
    head: [120, 86, -0.2, 'wide']
  },
  // in the rowing boat (boat.js): down on her haunches like a dog, her front hooves before her
  sit: {
    body: [96, 143, -0.8],
    legs: [
      [76, 172, 112, 187],
      [90, 168, 124, 183],
      [118, 140, 130, 187],
      [130, 136, 143, 183]
    ],
    tail: [52, 150, 0.5],
    head: [126, 92, -0.04, 'open']
  },
  // flapping in the boat (fair-cliff.js): on her haunches, her front hooves up and out, and down
  flapUp: {
    body: [88, 140, -0.72],
    legs: [
      [70, 170, 100, 187],
      [84, 166, 112, 183],
      [112, 134, 174, 138],
      [120, 126, 184, 120]
    ],
    tail: [44, 142, 0.7],
    head: [114, 86, -0.24, 'wide']
  },
  flapDown: {
    body: [90, 141, -0.72],
    legs: [
      [70, 170, 100, 187],
      [84, 166, 112, 183],
      [114, 138, 152, 174],
      [124, 130, 168, 162]
    ],
    tail: [46, 150, 0.3],
    head: [121, 92, -0.06, 'shut']
  },
  // trying as hard as she can: on the points of her hooves, her eyes shut tight
  strain: tips(TIPS, [141, 95, -0.02, 'shut']),
  // it did not work: down on her haunches, her head low
  sitLow: {
    body: [96, 145, -0.66],
    legs: [
      [76, 172, 112, 187],
      [90, 168, 124, 183],
      [118, 144, 132, 187],
      [130, 140, 146, 183]
    ],
    tail: [50, 158, 0.1],
    head: [130, 112, 0.34, 'open']
  },
  // sitting, her head turned round to her own back: no wings there? (fair-cliff.js)
  lookBack: {
    body: [96, 143, -0.8],
    legs: [
      [76, 172, 112, 187],
      [90, 168, 124, 183],
      [118, 140, 130, 187],
      [130, 136, 143, 183]
    ],
    tail: [52, 150, 0.5],
    head: [122, 96, 0.16, 'wide', -1]
  },
  // yes: her head up, and down (fair-jetty.js)
  nodUp: { body: [97, 136, 0], legs: LEGS, tail: [40, 118, 0.1], head: [138, 103, -0.2, 'open'] },
  nodDown: { body: [95, 134, 0.08], legs: LEGS, tail: [39, 112, 0.3], head: [146, 124, 0.34, 'shut'] },
  // on her hind legs, her front hooves in somebody's hands (fair-waltz.js), one step and the other. From the front: drawBabyUp
  dans1: {
    body: [94, 134, -1.05],
    legs: [
      [74, 160, 68, 187],
      [92, 162, 104, 178],
      [120, 124, 169, 90],
      [124, 114, 173, 86]
    ],
    tail: [46, 150, 0.1],
    head: [105, 98, -0.16, 'open']
  },
  dans2: {
    body: [94, 134, -1.05],
    legs: [
      [74, 160, 76, 178],
      [92, 162, 96, 187],
      [120, 124, 169, 90],
      [124, 114, 173, 86]
    ],
    tail: [44, 146, 0.4],
    head: [105, 97, -0.05, 'shut']
  }
};
const POSE_LIST = Object.values(BABY_POSES);
export const POSE_NAMES = Object.keys(BABY_POSES);
/** the drawing of a pose of hers: babyPose('sniff') */
export const babyPose = name => 1 + WALK + Object.keys(BABY_POSES).indexOf(name);
/** where a point of the standing baby's head is in drawing f */
export const babyHeadPoint = (px, py, f) => {
  const p = POSE_LIST[f - 1 - WALK];
  return p ? headPoint(px, py, ...p.head.slice(0, 3), p.head[4]) : [px, py];
};
function drawBabyPose(g, p, wing, u, crowned, starred, scarfed) {
  const [bx, by, br] = p.body,
    [nh, fh, nf, ff] = p.legs,
    [hx, hy, hr, look, mirror = 1] = p.head,
    on = p.tip
      ? (l, far) => {
          // (stretched thin, on the point of the hoof)
          const [x, y, X, Y] = l,
            a = Math.atan2(Y - y, X - x);
          piece(g, far ? u.shade : u.body, C(x, y, X - Math.cos(a) * 9, Y - Math.sin(a) * 9, far ? 9 : 10));
          piece(g, far ? u.hoof2 : u.hoof, E(X - Math.cos(a) * 3, Y - Math.sin(a) * 3, 9.5, 7.5, a));
        }
      : (l, far) => leg(g, u, ...l, far),
    turned = (x, y, a, x0, y0, draw, flip = 1) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.scale(flip, 1);
      g.translate(-x0, -y0);
      draw();
      g.restore();
    };
  on(fh, true);
  on(ff, true);
  tail(g, u, ...p.tail);
  piece(g, u.body, E(bx, by, 58, p.tip ? 35 : 38, br));
  on(nh);
  on(nf);
  turned(bx, by, br, 98, 136, () => {
    babyMark(g, u, 78, 124, 1.25);
    if (wing) drawWing(g, 128, 140, 52, 1, u.lilac);
  });
  // (what is round her neck goes with her head, half as far turned)
  if (scarfed || starred)
    turned(hx, hy, mirror < 0 ? 0 : hr * 0.5, 140, 108, () => {
      if (scarfed)
        scarfOn(
          g,
          [
            [118, 102],
            [130, 122],
            [150, 133],
            [176, 131]
          ],
          // (her head down: the end lies back over her shoulder, and the star hangs short, or they would drag on the ground)
          hy > 124
            ? [
                [128, 122],
                [112, 126],
                [98, 122]
              ]
            : [
                [136, 128],
                [132, 146],
                [134, 160]
              ]
        );
      if (starred) starOn(g, hy > 124 ? 138 : 152, hy > 124 ? 134 : 148, hy > 124 ? 14 : 26, hy > 124 ? 20 : 14, 124);
    });
  turned(hx, hy, hr, 140, 108, () => babyHead(g, u, crowned, look), mirror);
}
/** the baby: round and chubby, no neck, a little horn */
export function drawBaby(g, f, wing = false, u = coat(), crowned = crownNow, starred = starNow, scarfed = scarfNow) {
  if (f > WALK) return drawBabyPose(g, POSE_LIST[f - 1 - WALK], wing, u, crowned, starred, scarfed);
  const s = swing(f);
  piece(g, u.shade, C(82, 150, 84 - s * 6, 176, 10.5));
  piece(g, u.hoof2, E(86 - s * 6, 182, 12, 7));
  piece(g, u.shade, C(138, 150, 140 + s * 6, 176, 10.5));
  piece(g, u.hoof2, E(142 + s * 6, 182, 12, 7));
  // a curly tail
  piece(g, u.pink, E(40, 118, 17, 11, -0.7));
  piece(g, u.lilac, E(32, 134, 15, 10, -0.2));
  piece(g, u.mint, E(38, 150, 12, 8, 0.5));
  piece(g, u.body, E(98, 136, 58, 38));
  piece(g, u.body, C(70, 150, 66 - s * 6, 180, 12));
  piece(g, u.hoof, E(68 - s * 6, 186, 13.5, 7.5));
  piece(g, u.body, C(124, 152, 126 + s * 6, 180, 12));
  piece(g, u.hoof, E(128 + s * 6, 186, 13.5, 7.5));
  babyMark(g, u, 78, 124, 1.25);
  // her little folded wing, once the witch has brewed it (a pastel row under a pearl row, like her mama's)
  if (wing) drawWing(g, 128, 140, 52, 1, u.lilac); // (round and soft: wing.js)
  if (scarfed)
    scarfOn(
      g,
      [
        [118, 102],
        [130, 122],
        [150, 133],
        [176, 131]
      ],
      [
        [136, 128],
        [132 - s * 3, 150],
        [135 - s * 5, 168]
      ]
    );
  if (starred) starOn(g, 152, 148, 26, 14, 124);
  babyHead(g, u, crowned);
}
/** the baby's face straight on, its middle at (cx, 94), crown at 54, horn tip at 20: her ears, and over them (and over a
 *  scarf) her face. look: 'open' or 'shut'; side: she looks to our left (-1) or right (1); horned: false
 *  leaves her horn off (it is drawn by who puts something over it) */
export function frontEars(g, u, cx) {
  // ears, the head, the muzzle
  piece(
    g,
    u.body,
    S([
      [cx - 36, 70],
      [cx - 42, 36],
      [cx - 20, 58]
    ])
  );
  ink(
    g,
    u.pink,
    S([
      [cx - 34, 64],
      [cx - 38, 44],
      [cx - 26, 58]
    ])
  );
  piece(
    g,
    u.body,
    S([
      [cx + 36, 70],
      [cx + 42, 36],
      [cx + 20, 58]
    ])
  );
  ink(
    g,
    u.pink,
    S([
      [cx + 34, 64],
      [cx + 38, 44],
      [cx + 26, 58]
    ])
  );
}
export function frontFace(g, u, cx, look = 'open', side = 0, horned = true, crowned = false) {
  piece(g, u.body, E(cx, 94, 44, 40));
  piece(g, u.muzzle, E(cx + side * 3, 116, 24, 16), 0.5);
  ink(g, '#D99AAE', U(E(cx - 8 + side * 4, 114, 2.6, 2), E(cx + 8 + side * 4, 114, 2.6, 2)));
  // mane tufts on top, the horn in the middle
  piece(g, u.lilac, E(cx - 26, 64, 13, 10, -0.7), 0.7);
  piece(g, u.mint, E(cx + 24, 62, 12, 9, 0.6), 0.7);
  piece(g, u.pink, E(cx - 10, 58, 17, 11, -0.3), 0.7);
  piece(g, u.pink, E(cx + 10, 58, 14, 10, 0.3), 0.7);
  if (crowned) crown(g, cx - 24, 52, -0.35);
  if (horned) {
  piece(
    g,
    u.horn,
    S([
      [cx - 8, 56],
      [cx, 20],
      [cx, 20],
      [cx + 8, 56]
    ]),
    0.8
  );
  line(g, u.horn2, 2, [
    [cx - 5, 46],
    [cx + 5, 44]
  ]);
  line(g, u.horn2, 2, [
    [cx - 3, 36],
    [cx + 3, 34]
  ]);
  }
  if (look === 'shut')
    for (const d of [-1, 1])
      line(g, '#33262e', 3.2, [
        [cx + d * 18 - 7, 91],
        [cx + d * 18 - 3, 94.5],
        [cx + d * 18 + 3, 94.5],
        [cx + d * 18 + 7, 91]
      ]);
  else for (const d of [-1, 1]) eye(g, cx + d * 18 + side * 4, 92, 5.4);
  ink(g, 'rgba(240,120,150,.4)', U(E(cx - 30, 106, 7, 5), E(cx + 30, 106, 7, 5)));
  if (g.colour) {
    g.save();
    g.strokeStyle = '#c9788f';
    g.lineWidth = 2.2;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(cx + side * 4, 120, 6, 0.4, Math.PI - 0.4);
    g.stroke();
    g.restore();
  }
}
/** on her hind legs, seen from the front, a front hoof out to each side (fair-waltz.js) */
function drawBabyUp(g, second, wing, u, crowned, starred, scarfed) {
  const cx = 110,
    l1 = second ? 7 : 0,
    l2 = second ? 0 : 7;
  piece(g, u.pink, E(cx + 44, 152, 12, 9, 0.5));
  piece(g, u.lilac, E(cx + 48, 164, 9, 7, 0.2));
  if (wing) for (const d of [-1, 1]) piece(g, u.lilac, E(cx + d * 40, 124, 14, 22, d * 0.5), 0.7);
  for (const [d, l] of [
    [-1, l1],
    [1, l2]
  ]) {
    piece(g, u.body, C(cx + d * 17, 164, cx + d * 19, 182 - l, 12));
    piece(g, u.hoof, E(cx + d * 19, 188 - l, 12.5, 7));
  }
  piece(g, u.body, E(cx, 140, 38, 40));
  for (const d of [-1, 1]) {
    piece(g, u.body, C(cx + d * 24, 118, cx + d * 50, 92, 11, 9.5));
    piece(g, u.hoof, E(cx + d * 56, 88, 9.5, 8, d * 0.8));
  }
  g.save();
  g.translate(0, -16);
  frontEars(g, u, cx);
  if (scarfed)
    scarfOn(
      g,
      [
        [cx - 34, 122],
        [cx - 18, 135],
        [cx + 18, 135],
        [cx + 34, 122]
      ],
      [
        [cx + 20, 136],
        [cx + 24, 154],
        [cx + 22, 170]
      ]
    );
  if (starred) starOn(g, cx, 154, 30, 32, 128);
  frontFace(g, u, cx, second ? 'shut' : 'open', 0, true, crowned);
  g.restore();
}
/** the baby walking towards us: round chest, big face, two front legs stepping */
export function drawBabyFront(
  g,
  f,
  wing = false,
  u = coat(),
  crowned = crownNow,
  starred = starNow,
  scarfed = scarfNow
) {
  if (f > WALK) return drawBabyUp(g, f === babyPose('dans2'), wing, u, crowned, starred, scarfed);
  const s = swing(f),
    cx = 110,
    l1 = Math.max(0, s) * 8,
    l2 = Math.max(0, -s) * 8;
  piece(g, u.pink, E(cx + 50, 128, 12, 9, 0.5));
  piece(g, u.lilac, E(cx + 54, 140, 9, 7, 0.2)); // the tail peeks out behind
  piece(g, u.shade, C(cx - 26, 150, cx - 26, 174 - l2, 9.5));
  piece(g, u.hoof2, E(cx - 26, 180 - l2, 10, 6));
  piece(g, u.shade, C(cx + 26, 150, cx + 26, 174 - l1, 9.5));
  piece(g, u.hoof2, E(cx + 26, 180 - l1, 10, 6));
  if (wing)
    for (const d of [-1, 1]) {
      piece(g, u.lilac, E(cx + d * 46, 124, 15, 24, d * 0.45), 0.7);
      piece(g, '#FFFDF8', E(cx + d * 43, 119, 11, 19, d * 0.45), 0.6);
    }
  piece(g, u.body, E(cx, 140, 44, 36));
  piece(g, u.body, C(cx - 16, 156, cx - 16, 182 - l1, 11.5));
  piece(g, u.hoof, E(cx - 16, 188 - l1, 12.5, 7));
  piece(g, u.body, C(cx + 16, 156, cx + 16, 182 - l2, 11.5));
  piece(g, u.hoof, E(cx + 16, 188 - l2, 12.5, 7));
  frontEars(g, u, cx);
  if (scarfed)
    scarfOn(
      g,
      [
        [cx - 36, 120],
        [cx - 18, 133],
        [cx + 18, 133],
        [cx + 36, 120]
      ],
      [
        [cx + 20, 134],
        [cx + 24 + s * 2, 152],
        [cx + 22 + s * 3, 168]
      ]
    );
  if (starred) starOn(g, cx, 152, 32, 32, 126);
  frontFace(g, u, cx, 'open', 0, true, crowned);
}
/** the baby walking away: her round bottom with the curly tail, the back of her head and mane, the horn tip */
export function drawBabyBack(
  g,
  f,
  wing = false,
  u = coat(),
  crowned = crownNow,
  starred = starNow,
  scarfed = scarfNow
) {
  const s = swing(f),
    cx = 110,
    l1 = Math.max(0, s) * 8,
    l2 = Math.max(0, -s) * 8;
  piece(g, u.shade, C(cx - 24, 150, cx - 24, 174 - l2, 9.5));
  piece(g, u.hoof2, E(cx - 24, 180 - l2, 10, 6));
  piece(g, u.shade, C(cx + 24, 150, cx + 24, 174 - l1, 9.5));
  piece(g, u.hoof2, E(cx + 24, 180 - l1, 10, 6));
  piece(
    g,
    u.horn,
    S([
      [cx - 6, 60],
      [cx, 26],
      [cx, 26],
      [cx + 6, 60]
    ]),
    0.8
  );
  piece(
    g,
    u.body,
    S([
      [cx - 34, 70],
      [cx - 40, 38],
      [cx - 18, 58]
    ])
  );
  piece(
    g,
    u.body,
    S([
      [cx + 34, 70],
      [cx + 40, 38],
      [cx + 18, 58]
    ])
  );
  piece(g, u.body, E(cx, 90, 38, 34));
  // the mane runs down the back of her head
  piece(g, u.mint, E(cx - 12, 84, 10, 22, 0.15), 0.7);
  piece(g, u.lilac, E(cx + 12, 84, 10, 22, -0.15), 0.7);
  piece(g, u.pink, E(cx, 78, 12, 28), 0.7);
  if (wing)
    for (const d of [-1, 1]) {
      piece(g, u.lilac, E(cx + d * 48, 128, 15, 24, d * 0.45), 0.7);
      piece(g, '#FFFDF8', E(cx + d * 45, 123, 11, 19, d * 0.45), 0.6);
    }
  piece(g, u.body, E(cx, 142, 46, 38));
  piece(g, u.body, C(cx - 18, 158, cx - 18, 182 - l1, 11.5));
  piece(g, u.hoof, E(cx - 18, 188 - l1, 12.5, 7));
  piece(g, u.body, C(cx + 18, 158, cx + 18, 182 - l2, 11.5));
  piece(g, u.hoof, E(cx + 18, 188 - l2, 12.5, 7));
  if (u.mark) for (const d of [-1, 1]) babyMark(g, u, cx + d * 26 - 4, 136, 0.6);
  // the curly tail, swishing as she walks
  const k = s * 5;
  piece(g, u.mint, E(cx + 7 + k, 142, 9, 12, -0.3), 0.7);
  piece(g, u.lilac, E(cx - 7 + k, 134, 10, 12, 0.3), 0.7);
  piece(g, u.pink, E(cx + k, 120, 13, 15), 0.7);
  if (scarfed)
    scarfOn(
      g,
      [
        [cx - 34, 108],
        [cx - 14, 117],
        [cx + 14, 117],
        [cx + 34, 108]
      ],
      [
        [cx - 26, 112],
        [cx - 32 + s * 2, 130],
        [cx - 30 + s * 3, 146]
      ]
    );
  // (from behind only the ribbon's bow shows, at the back of her neck)
  if (starred) {
    piece(g, '#E98FB0', U(E(cx - 10, 106, 10, 6, 0.35), E(cx + 10, 106, 10, 6, -0.35)), 0.6);
    piece(g, '#D9749A', E(cx, 107, 4, 5), 0.4);
  }
  if (crowned) crown(g, cx + 24, 58, 0.35);
}
/** what the grown unicorn does beside walking, side on: her neck, her head [x, y, turned], her eyes; `open`: her folded wing is not
 *  drawn, for it is a card of its own then (mamacare.js) */
const GROWN_STANDS = {
  neck: [
    [158, 178],
    [166, 136],
    [184, 108],
    [206, 96],
    [226, 106],
    [222, 140],
    [214, 192]
  ],
  head: [220, 106, 0]
};
const BOWED = [
  [150, 172],
  [172, 136],
  [202, 122],
  [232, 134],
  [234, 164],
  [212, 198]
];
const GROWN_POSES = {
  // her nose in her baby's mane, and the stroke of it
  nuzzle: { neck: BOWED, head: [218, 146, 0.42], shut: true },
  nuzzle2: { neck: BOWED, head: [221, 154, 0.5], shut: true },
  // her wing out over her baby, her head a little down to it
  cover: { neck: GROWN_STANDS.neck, head: [221, 112, 0.2], open: true },
  cover2: { neck: GROWN_STANDS.neck, head: [221, 116, 0.26], open: true, shut: true }
};
const GROWN_LIST = Object.values(GROWN_POSES);
/** the drawing of a pose of hers: grownPose('nuzzle'), and all of them */
export const grownPose = name => 1 + WALK + Object.keys(GROWN_POSES).indexOf(name);
export const GROWN_POSE_NAMES = Object.keys(GROWN_POSES);
/** the grown unicorn: tall and slender, a long horn, a flowing mane and tail, wings folded on her side */
export function drawGrown(g, f, wing = true) {
  const p = f > WALK ? GROWN_LIST[f - 1 - WALK] : GROWN_STANDS,
    s = p === GROWN_STANDS ? swing(f) : 0,
    u = UNI;
  piece(g, u.shade, C(104, 196, 102 - s * 9, 262, 10, 8));
  piece(g, u.hoof2, E(105 - s * 9, 268, 12, 7));
  piece(g, u.shade, C(178, 196, 180 + s * 9, 262, 10, 8));
  piece(g, u.hoof2, E(183 + s * 9, 268, 12, 7));
  // the tail: three long strands
  piece(
    g,
    u.mint,
    S([
      [78, 170],
      [46, 188],
      [36, 236],
      [50, 262],
      [56, 232],
      [76, 196]
    ]),
    0.7
  );
  piece(
    g,
    u.lilac,
    S([
      [76, 166],
      [36, 176],
      [20, 222],
      [30, 250],
      [42, 218],
      [72, 188]
    ]),
    0.7
  );
  piece(
    g,
    u.pink,
    S([
      [80, 162],
      [44, 160],
      [22, 196],
      [24, 222],
      [40, 198],
      [76, 180]
    ]),
    0.7
  );
  piece(g, u.body, E(142, 184, 66, 40));
  // a short strong neck rising to the head
  piece(g, u.body, S(p.neck));
  piece(g, u.body, C(116, 196, 112 - s * 9, 266, 12, 9));
  piece(g, u.hoof, E(115 - s * 9, 272, 13, 8));
  piece(g, u.body, C(190, 196, 192 + s * 9, 266, 12, 9));
  piece(g, u.hoof, E(195 + s * 9, 272, 13, 8));
  // the folded wing: a rounded shoulder and long feathers sweeping back, a pastel row under a pearl row (only once she has her wings)
  if (wing && !p.open) drawWing(g, 176, 194, 80, 1, u.lilac); // (round and soft: wing.js)
  const [hx, hy, hr] = p.head;
  g.save();
  g.translate(hx, hy);
  g.rotate(hr);
  g.translate(-228, -82);
  // head and muzzle
  piece(g, u.body, U(E(228, 82, 35, 32, -0.1), E(250, 100, 21, 18, 0.3)));
  piece(g, u.muzzle, E(255, 102, 15, 12, 0.3), 0.5);
  ink(g, '#D99AAE', E(262, 98, 2.6, 2));
  // ear, mane down the neck, forelock, horn
  piece(
    g,
    u.body,
    S([
      [206, 60],
      [204, 26],
      [222, 54]
    ])
  );
  ink(
    g,
    u.pink,
    S([
      [208, 56],
      [207, 36],
      [217, 53]
    ])
  );
  piece(
    g,
    u.mint,
    S([
      [196, 70],
      [178, 92],
      [166, 140],
      [170, 168],
      [180, 132],
      [196, 96]
    ]),
    0.7
  );
  piece(
    g,
    u.lilac,
    S([
      [204, 60],
      [184, 78],
      [172, 120],
      [176, 150],
      [188, 112],
      [206, 80]
    ]),
    0.7
  );
  piece(
    g,
    u.pink,
    S([
      [212, 54],
      [194, 62],
      [182, 96],
      [186, 124],
      [198, 92],
      [216, 70]
    ]),
    0.7
  );
  piece(g, u.pink, E(222, 56, 13, 8, 0.4), 0.7);
  piece(
    g,
    u.horn,
    S([
      [218, 52],
      [246, 4],
      [246, 4],
      [232, 56]
    ]),
    0.8
  );
  for (let i = 0; i < 4; i++)
    line(g, u.horn2, 2, [
      [224 + i * 4.6, 44 - i * 9],
      [233 + i * 3.4, 42 - i * 9]
    ]);
  if (p.shut)
    line(g, '#33262e', 2.6, [
      [228, 78],
      [232, 82],
      [237, 83],
      [242, 80]
    ]);
  else {
    eye(g, 236, 78, 7);
    line(g, '#33262e', 2, [
      [230, 71],
      [225, 65]
    ]);
    line(g, '#33262e', 2, [
      [234, 69],
      [231, 62]
    ]);
  }
  ink(g, 'rgba(240,120,150,.5)', E(242, 96, 9, 6));
  if (g.colour) {
    g.save();
    g.strokeStyle = '#c9788f';
    g.lineWidth = 2.4;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(258, 104, 7, 0.5, Math.PI - 0.7);
    g.stroke();
    g.restore();
  }
  g.restore();
}

/** the grown unicorn coming towards us: long legs stepping, a broad chest, her head lowered a little so that whoever
 *  rides her shows above it; her folded wings at her sides once she has them */
export function drawGrownFront(g, f, wing = true) {
  const s = swing(f),
    u = UNI,
    cx = 140,
    l1 = Math.max(0, s) * 10,
    l2 = Math.max(0, -s) * 10;
  piece(g, u.shade, C(cx - 32, 196, cx - 32, 258 - l2, 9.5));
  piece(g, u.hoof2, E(cx - 32, 264 - l2, 11, 6.5));
  piece(g, u.shade, C(cx + 32, 196, cx + 32, 258 - l1, 9.5));
  piece(g, u.hoof2, E(cx + 32, 264 - l1, 11, 6.5));
  if (wing)
    for (const d of [-1, 1]) {
      piece(g, u.lilac, E(cx + d * 56, 176, 20, 34, d * 0.35), 0.7);
      piece(g, '#FFFDF8', E(cx + d * 52, 170, 15, 28, d * 0.35), 0.6);
    }
  piece(g, u.body, E(cx, 190, 52, 42));
  piece(g, u.body, C(cx - 20, 206, cx - 20, 266 - l1, 12));
  piece(g, u.hoof, E(cx - 20, 272 - l1, 13, 7.5));
  piece(g, u.body, C(cx + 20, 206, cx + 20, 266 - l2, 12));
  piece(g, u.hoof, E(cx + 20, 272 - l2, 13, 7.5));
  // the mane falls down both sides of her neck
  piece(g, u.mint, E(cx - 34, 150, 12, 30, 0.25), 0.7);
  piece(g, u.lilac, E(cx + 34, 150, 12, 30, -0.25), 0.7);
  // ears, head, muzzle
  piece(
    g,
    u.body,
    S([
      [cx - 26, 96],
      [cx - 36, 58],
      [cx - 12, 86]
    ])
  );
  ink(
    g,
    u.pink,
    S([
      [cx - 25, 90],
      [cx - 31, 66],
      [cx - 17, 86]
    ])
  );
  piece(
    g,
    u.body,
    S([
      [cx + 26, 96],
      [cx + 36, 58],
      [cx + 12, 86]
    ])
  );
  ink(
    g,
    u.pink,
    S([
      [cx + 25, 90],
      [cx + 31, 66],
      [cx + 17, 86]
    ])
  );
  piece(g, u.body, E(cx, 124, 38, 38));
  piece(g, u.muzzle, E(cx, 148, 22, 15), 0.5);
  ink(g, '#D99AAE', U(E(cx - 8, 146, 2.6, 2), E(cx + 8, 146, 2.6, 2)));
  // forelock and horn
  piece(g, u.pink, E(cx - 12, 92, 16, 11, -0.4), 0.7);
  piece(g, u.lilac, E(cx + 12, 92, 14, 10, 0.4), 0.7);
  piece(
    g,
    u.horn,
    S([
      [cx - 8, 90],
      [cx, 40],
      [cx, 40],
      [cx + 8, 90]
    ]),
    0.8
  );
  for (let i = 0; i < 3; i++)
    line(g, u.horn2, 2, [
      [cx - 5 + i, 80 - i * 12],
      [cx + 5 - i, 78 - i * 12]
    ]);
  eye(g, cx - 16, 122, 6.5);
  eye(g, cx + 16, 122, 6.5);
  ink(g, 'rgba(240,120,150,.45)', U(E(cx - 28, 136, 8, 5.5), E(cx + 28, 136, 8, 5.5)));
  if (g.colour) {
    g.save();
    g.strokeStyle = '#c9788f';
    g.lineWidth = 2.4;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(cx, 152, 7, 0.4, Math.PI - 0.4);
    g.stroke();
    g.restore();
  }
}
/** the grown unicorn walking away: her round rump and long tail swishing, long legs; above, her head and mane from
 *  behind. `rider`: somebody rides her and hides her head, so only the tips of her ears and her horn show */
export function drawGrownBack(g, f, wing = true, rider = false) {
  const s = swing(f),
    u = UNI,
    cx = 140,
    l1 = Math.max(0, s) * 10,
    l2 = Math.max(0, -s) * 10;
  piece(g, u.shade, C(cx - 16, 196, cx - 16, 258 - l2, 9.5));
  piece(g, u.hoof2, E(cx - 16, 264 - l2, 11, 6.5));
  piece(g, u.shade, C(cx + 16, 196, cx + 16, 258 - l1, 9.5));
  piece(g, u.hoof2, E(cx + 16, 264 - l1, 11, 6.5));
  if (rider) {
    for (const d of [-1, 1]) {
      piece(
        g,
        u.body,
        S([
          [cx + d * 34, 70],
          [cx + d * 46, 34],
          [cx + d * 24, 60]
        ])
      );
      ink(
        g,
        u.pink,
        S([
          [cx + d * 34, 64],
          [cx + d * 42, 42],
          [cx + d * 28, 60]
        ])
      );
    }
    piece(
      g,
      u.horn,
      S([
        [cx - 5, 30],
        [cx, 2],
        [cx, 2],
        [cx + 5, 30]
      ]),
      0.8
    );
  } else {
    piece(
      g,
      u.horn,
      S([
        [cx - 6, 70],
        [cx, 26],
        [cx, 26],
        [cx + 6, 70]
      ]),
      0.8
    );
    for (const d of [-1, 1])
      piece(
        g,
        u.body,
        S([
          [cx + d * 26, 84],
          [cx + d * 34, 48],
          [cx + d * 12, 72]
        ])
      );
    piece(g, u.body, C(cx, 100, cx, 150, 26, 30));
    piece(g, u.body, E(cx, 100, 34, 32));
    piece(g, u.mint, E(cx - 12, 108, 10, 30, 0.12), 0.7);
    piece(g, u.lilac, E(cx + 12, 108, 10, 30, -0.12), 0.7);
    piece(g, u.pink, E(cx, 98, 13, 36), 0.7);
  }
  if (wing)
    for (const d of [-1, 1]) {
      piece(g, u.lilac, E(cx + d * 58, 168, 20, 32, d * 0.4), 0.7);
      piece(g, '#FFFDF8', E(cx + d * 54, 162, 15, 26, d * 0.4), 0.6);
    }
  piece(g, u.body, E(cx, 182, 56, 46));
  piece(g, u.body, C(cx - 24, 206, cx - 24, 266 - l1, 12));
  piece(g, u.hoof, E(cx - 24, 272 - l1, 13, 7.5));
  piece(g, u.body, C(cx + 24, 206, cx + 24, 266 - l2, 12));
  piece(g, u.hoof, E(cx + 24, 272 - l2, 13, 7.5));
  // the long tail, three strands, swishing as she walks
  const k = s * 8;
  piece(
    g,
    u.mint,
    S([
      [cx + 6, 156],
      [cx + 18 + k, 196],
      [cx + 12 + k, 244],
      [cx + 2 + k, 222]
    ]),
    0.7
  );
  piece(
    g,
    u.lilac,
    S([
      [cx - 6, 156],
      [cx - 18 + k, 196],
      [cx - 12 + k, 244],
      [cx - 2 + k, 222]
    ]),
    0.7
  );
  piece(
    g,
    u.pink,
    S([
      [cx - 8, 150],
      [cx + 8, 150],
      [cx + 10 + k, 200],
      [cx + k, 252],
      [cx - 10 + k, 200]
    ]),
    0.7
  );
}

/** canvas sizes (drawing units) and how tall each stands in the world */
export const FIGS = {
  anna: {
    w: 200,
    h: 240,
    kid: 'anna',
    draw: kidDraw('anna', 'side'),
    front: kidDraw('anna', 'front'),
    back: kidDraw('anna', 'back'),
    frames: 1 + WALK,
    size: 1.2
  },
  fenna: {
    w: 200,
    h: 276,
    kid: 'fenna',
    draw: kidDraw('fenna', 'side'),
    front: kidDraw('fenna', 'front'),
    back: kidDraw('fenna', 'back'),
    frames: 1 + WALK,
    size: 1.38
  },
  baby: {
    w: 220,
    h: 200,
    draw: drawBaby,
    front: drawBabyFront,
    back: drawBabyBack,
    frames: 1 + WALK,
    size: 0.95,
    wingAt: [118, 112, 128, 0.55],
    seat: [0.44, 0.46, 0.36, 0.12]
  },
  // the baby with the wings the witch brewed (she stays a baby: Oscar, "the baby unicorn can definitly carry one girl")
  babyWings: {
    w: 220,
    h: 200,
    draw: (g, f) => drawBaby(g, f, true),
    front: (g, f) => drawBabyFront(g, f, true),
    back: (g, f) => drawBabyBack(g, f, true),
    // her drawings while her paper wings beat: the folded wing is not painted on then, or she has two pairs (Oscar,
    // 2026-12-03: "she gets like additional wings that are used in the flying animation")
    bare: { draw: drawBaby, front: drawBabyFront, back: drawBabyBack },
    frames: 1 + WALK,
    size: 0.95,
    wingAt: [124, 124, 128, 0.6],
    seat: [0.44, 0.46, 0.36, 0.12]
  },
  // the grown unicorn is the baby's mama (Oscar, 2026-11-28): she waits at the top of the castle's tower
  // (wingAt: where the beating wings sit, side [u, v] and front v in drawing units, and how big; seat: a rider's lift from the side, the front, the back, and how far back along her)
  grown: {
    w: 280,
    h: 284,
    draw: drawGrown,
    front: drawGrownFront,
    back: drawGrownBack,
    bare: {
      draw: (g, f) => drawGrown(g, f, false),
      front: (g, f) => drawGrownFront(g, f, false),
      back: (g, f) => drawGrownBack(g, f, false)
    },
    frames: 1 + WALK,
    size: 1.75,
    wingAt: [168, 150, 170, 1],
    seat: [0.8, 0.84, 0.56, 0.2]
  },
  groot: {
    w: 280,
    h: 284,
    draw: (g, f) => drawGrown(g, f, false),
    front: (g, f) => drawGrownFront(g, f, false),
    back: (g, f) => drawGrownBack(g, f, false),
    frames: 1 + WALK,
    size: 1.75
  }, // grown, before she has her wings
  // the same two while she is ridden: from behind, her rider hides her head
  grownRide: {
    w: 280,
    h: 284,
    draw: drawGrown,
    front: drawGrownFront,
    back: (g, f) => drawGrownBack(g, f, true, true),
    bare: {
      draw: (g, f) => drawGrown(g, f, false),
      front: (g, f) => drawGrownFront(g, f, false),
      back: (g, f) => drawGrownBack(g, f, false, true)
    },
    frames: 1 + WALK,
    size: 1.75,
    wingAt: [168, 150, 170, 1],
    seat: [0.8, 0.84, 0.56, 0.08]
  },
  grootRide: {
    w: 280,
    h: 284,
    draw: (g, f) => drawGrown(g, f, false),
    front: (g, f) => drawGrownFront(g, f, false),
    back: (g, f) => drawGrownBack(g, f, false, true),
    frames: 1 + WALK,
    size: 1.75
  }
};

/** the baby of one round in particular (her coat n), with or without her wings: the pen's babies, and her own on the
   night she is brought home while the next round's coat is already chosen */
const babySpecs = new Map();
export function babySpec(n, wings = false) {
  const i = coatIndex(n),
    key = i + (wings ? 'w' : '');
  if (!babySpecs.has(key)) {
    const u = COATS[i],
      base = FIGS[wings ? 'babyWings' : 'baby'];
    babySpecs.set(key, {
      ...base,
      draw: (g, f) => drawBaby(g, f, wings, u, false, false, false),
      front: (g, f) => drawBabyFront(g, f, wings, u, false, false, false),
      back: (g, f) => drawBabyBack(g, f, wings, u, false, false, false),
      ...(wings
        ? {
            bare: {
              draw: (g, f) => drawBaby(g, f, false, u, false, false, false),
              front: (g, f) => drawBabyFront(g, f, false, u, false, false, false),
              back: (g, f) => drawBabyBack(g, f, false, u, false, false, false)
            }
          }
        : {}),
      coatOf: i
    });
  }
  return babySpecs.get(key);
}
