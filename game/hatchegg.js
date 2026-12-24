// How the unicorn's egg hatches (Oscar, 2026-12-24: "the cracking of the egg looks very childish. This is also already in the
// dream. I think we can do a much better job now"): one set of drawings and one way of playing them, for the nest on the
// mountain (hatch.js) and for the dream at the start (quest.js).
//   eggShell    the whole egg (EGG in quest.js draws itself with it too)
//   HATCHEGG    the card: a real crack that runs through the shell from one side to the other, with side cracks; light
//               behind it; a bit of shell gone and an eye in the hole; her horn through the top; the top of the shell
//               lifted, first on her eyes, then as a hat on her head
//   SHOWS       what comes when, in seconds from the first knock: `nest` takes its time, `dream` is the short one
//   hatcher     plays a show on a figure: bits of shell that fall and fold away, the glow behind it, the knocks
import { THREE, card, paper } from './kit.js';
import { E, P, U, piece, ink, line } from './cut.js';
import { FIGS, coat, frontEars, frontFace } from './figures.js';
import { glowTex } from './beach.js';

const SHELL = '#fbf5ea',
  SHADE = '#eee0c8', // (the shell's own shadow side)
  INSIDE = '#e3cda6', // (the back of the shell, seen over its broken edge)
  WARM = '#ffe49a',
  DARK = '#6d5040';

/* everything below in the egg's own measure: 124 wide, its foot at 138, its top at 26 */
const OVAL = Array.from({ length: 48 }, (_, i) => {
  const a = (i / 48) * Math.PI * 2,
    s = Math.sin(a);
  return [62 + Math.cos(a) * 40 * (s < 0 ? 0.86 + 0.14 * (1 + s) : 1), 84 + s * (s < 0 ? 58 : 52)];
});
const SPOTS = [
  [44, 62, 7],
  [78, 58, 6],
  [62, 96, 8],
  [86, 100, 6],
  [40, 104, 5],
  [64, 40, 4.5],
  [70, 122, 5]
];
const spotCols = u => [u.pink, u.lilac, u.mint, u.markCol || u.horn];
const clipped = (g, shape, draw) => {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  draw();
  g.restore();
};
/** what is printed on the shell: its shadow side and the spots, in the colours of the baby inside */
const print = (g, u) => {
  ink(g, SHADE, g2 => {
    P(OVAL)(g2);
    E(53, 78, 41, 55, 0.08)(g2);
  });
  ink(g, SHELL, E(53, 78, 41, 55, 0.08));
  const c = spotCols(u);
  SPOTS.forEach(([x, y, r], i) => ink(g, c[i % 4], E(x, y, r, r * 1.06)));
};
export function eggShell(g, u = coat(), cracked = 0) {
  piece(g, SHELL, P(OVAL));
  clipped(g, P(OVAL), () => {
    print(g, u);
    if (cracked) crackAt(g, 0.85, 2.6);
  });
}

/* the crack: it starts at the right of the middle, under the first knock, and runs both ways round. Uneven steps, as
   shell breaks: long and short, steep and flat */
const LEFT = [
    [77, 67],
    [71, 72],
    [68, 66],
    [59, 71],
    [55, 65],
    [49, 73],
    [41, 70],
    [37, 77],
    [30, 73],
    [21, 77]
  ],
  RIGHT = [
    [77, 67],
    [82, 73],
    [88, 69],
    [92, 76],
    [103, 74]
  ],
  // side cracks: [the points, when they come (as far along as the crack itself is)]
  TWIGS = [
    [
      [
        [77, 67],
        [80, 58],
        [77, 52],
        [82, 45]
      ],
      0.12
    ],
    [
      [
        [71, 72],
        [73, 80],
        [69, 86]
      ],
      0.3
    ],
    [
      [
        [49, 73],
        [52, 82],
        [47, 89],
        [50, 95]
      ],
      0.55
    ],
    [
      [
        [55, 65],
        [51, 57],
        [54, 50]
      ],
      0.6
    ],
    [
      [
        [88, 69],
        [87, 60]
      ],
      0.75
    ]
  ],
  // all of it from left to right: the broken edge
  EDGE = [...LEFT.slice().reverse(), ...RIGHT.slice(1)];
/** the first `k` (0..1) of a line, as a sliver: widest where it starts, a point at its end */
const sliver = (pts, k, w) => {
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])),
    L = seg.reduce((a, b) => a + b, 0) * k,
    way = [[...pts[0], 0]];
  let d = 0;
  for (let i = 0; i < seg.length && d < L; i++) {
    const q = Math.min(1, (L - d) / seg[i]),
      [a, b] = [pts[i], pts[i + 1]];
    d += seg[i] * q;
    way.push([a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q, d]);
  }
  const side = s =>
    way.map(([x, y, at], i) => {
      const a = way[Math.max(0, i - 1)],
        b = way[Math.min(way.length - 1, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        h = (w / 2) * Math.pow(Math.max(0, 1 - at / (L || 1)), 0.55);
      return [x - ((b[1] - a[1]) / l) * h * s, y + ((b[0] - a[0]) / l) * h * s];
    });
  return P([...side(1), ...side(-1).reverse()]);
};
const crackAt = (g, c, w) => {
  const all = f => {
    ink(g, f[0], sliver(LEFT, Math.min(1, c), w + f[1]));
    ink(g, f[0], sliver(RIGHT, Math.min(1, c * 1.25), w + f[1]));
    for (const [pts, at] of TWIGS) if (c > at) ink(g, f[0], sliver(pts, Math.min(1, (c - at) / 0.3), w * 0.75 + f[1]));
  };
  all([DARK, 1.5]);
  if (w > 1.2) all([WARM, -0.4]);
};

/* the bits that fall out: first the right half of the hole she looks out of, then the left half. Wide enough for both her
   eyes (Oscar, 2026-12-24, on one eye in a small hole: "a differnt (kinda creepy) eye from what the baby unicorn actually has") */
export const BITS = [
  [
    [88, 69],
    [82, 73],
    [77, 67],
    [71, 72],
    [68, 66],
    [65, 78],
    [69, 90],
    [79, 89],
    [86, 80]
  ],
  [
    [68, 66],
    [59, 71],
    [55, 65],
    [49, 73],
    [40, 70],
    [38, 80],
    [45, 89],
    [58, 88],
    [69, 90],
    [65, 78]
  ],
  // (the top of the shell, when she shakes it off)
  [
    [30, 60],
    [38, 40],
    [52, 27],
    [66, 26],
    [82, 36],
    [94, 58],
    [88, 69],
    [77, 67],
    [68, 66],
    [55, 65],
    [41, 70]
  ]
];
const lower = [...EDGE, ...OVAL.filter(([, y]) => y > 78).sort((a, b) => Math.atan2(a[1] - 80, a[0] - 62) - Math.atan2(b[1] - 80, b[0] - 62))],
  upper = [
    ...EDGE,
    ...OVAL.filter(([, y]) => y < 72).sort((a, b) => Math.atan2(b[1] - 78, b[0] - 62) - Math.atan2(a[1] - 78, a[0] - 62))
  ];
const area = p => p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0);
/** a shape with holes in it (the holes cut the other way round, so that they stay open) */
const holed = (out, holes) => g => {
  P(out)(g);
  for (const h of holes) P(area(h) * area(out) > 0 ? h.slice().reverse() : h)(g);
};

/* the drawings. c: how far the crack is, w: how wide; bits: how many have fallen; eye: how her face looks out of the hole; horn: how
   far it is through the top; lift, tip: the top of the shell lifted off and tipped; head: how far her head is up out of the
   shell (0 hidden .. 1), look and side: her eyes; bare: the top is gone; shell: only what is left of it */
const D = {
  whole: {},
  crack1: { c: 0.1, w: 1 },
  crack2: { c: 0.2, w: 1.4 },
  crack3: { c: 0.3, w: 1.6 },
  crack4: { c: 0.45, w: 1.8 },
  crack5: { c: 0.58, w: 2 },
  crack6: { c: 0.7, w: 2.2 },
  crack7: { c: 0.85, w: 2.6 },
  crack8: { c: 1, w: 3 },
  split: { lift: 2.5 },
  hole: { lift: 2.5, bits: 1 },
  hole2: { lift: 3, bits: 2 },
  peek0: { lift: 3, bits: 2, eye: 'low' },
  peek: { lift: 3, bits: 2, eye: 'open' },
  blink: { lift: 3, bits: 2, eye: 'shut' },
  glance: { lift: 3, bits: 2, eye: 'left' },
  horn1: { lift: 4, bits: 2, horn: 0.35, eye: 'shut' },
  horn2: { lift: 4, bits: 2, horn: 0.75, eye: 'shut' },
  up2: { head: 0.72, tip: 0.05, bits: 2 },
  up2shut: { head: 0.72, tip: 0.05, bits: 2, look: 'shut' },
  up3: { head: 0.86, tip: 0.1, bits: 2, look: 'shut' },
  hat: { head: 1, tip: 0.16, bits: 2 },
  hatleft: { head: 1, tip: 0.12, bits: 2, side: -1 },
  hatright: { head: 1, tip: 0.2, bits: 2, side: 1 },
  shake1: { head: 0.94, tip: -0.12, bits: 2, look: 'shut', turn: -0.12 },
  shake2: { head: 0.94, tip: 0.3, bits: 2, look: 'shut', turn: 0.12 },
  bare: { head: 1, bits: 2, bare: true },
  bareleft: { head: 1, bits: 2, bare: true, side: -1 },
  bareright: { head: 1, bits: 2, bare: true, side: 1 },
  bareshut: { head: 1, bits: 2, bare: true, look: 'shut' },
  duck: { head: 0.55, bits: 2, bare: true, look: 'shut' },
  empty: { bits: 2, bare: true, gone: true },
  // (the empty shell in two cards, while she leaps up out of it between them: its front, and the inside of its back)
  cup: { bits: 2, bare: true, gone: true, part: 'front' },
  back: { bits: 2, bare: true, gone: true, part: 'back' }
};
export const POSES = Object.keys(D);
const HEAD = 0.76; // (her head in the egg against the baby's own drawing, both in drawing units)
const OX = 38,
  OY = 92;
export const HATCHEGG = {
  w: 200,
  h: 242,
  frames: 1,
  // (as big as the egg's own card: EGG, 150 high, is .56)
  size: (0.56 * 242) / 150,
  res: 2.4,
  thing: true,
  coat: true, // (drawn again when another round's baby is in it: paper.js wearCoat)
  draw(g, f) {
    const u = coat(),
      o = D[POSES[f]] || D.whole;
    g.save();
    g.translate(OX, OY);
    if (o.lift === undefined && o.head === undefined && !o.gone) {
      eggShell(g, u);
      if (o.c) clipped(g, P(OVAL), () => crackAt(g, o.c, o.w));
      g.restore();
      return;
    }
    const bits = BITS.slice(0, o.bits || 0),
      up = o.head || 0,
      // where her head is: its middle, from down in the shell to well above the edge
      hy = 104 - up * 56,
      lid = o.head === undefined ? o.lift || 0 : Math.max(3, 82 - hy);
    // the inside: the back of the shell, warm light in it
    if (o.part !== 'front') {
      piece(g, INSIDE, U(P(lower), E(62, 74, 39.5, 9)));
      ink(g, WARM, E(62, 78, 35, 9));
    }
    if (o.part === 'back') {
      g.restore();
      return;
    }
    if (!o.gone) ink(g, '#ffd46e', E(62, 92, 31, 19)); // (light, not a dark hole: with two spots over it that was a laughing mouth)
    const lidAt = draw => {
      g.save();
      g.translate(62, 68 - lid);
      g.rotate(o.tip || 0);
      g.translate(-62, -68);
      draw();
      g.restore();
    };
    const top = () =>
      lidAt(() => {
        piece(g, SHELL, P(upper));
        clipped(g, P(upper), () => {
          print(g, u);
          crackAt(g, 0.02, 0.4);
          for (const [pts, at] of TWIGS) if (pts[1][1] < 66 && at < 1) ink(g, DARK, sliver(pts, 1, 2));
        });
      });
    const horn = k => {
      // (out through a little star of cracks in the top)
      for (const [x, y] of [
        [44, 38],
        [80, 36],
        [52, 48],
        [72, 50]
      ])
        ink(
          g,
          DARK,
          sliver(
            [
              [62, 31],
              [(62 + x) / 2 + 2, (31 + y) / 2 - 1],
              [x, y]
            ],
            1,
            2.4
          )
        );
      ink(g, DARK, E(62, 31, 8, 4.5));
      const h = 34 * k;
      piece(
        g,
        u.horn,
        P([
          [62 - 6.5 * Math.min(1, k + 0.25), 32],
          [62, 32 - h],
          [62 + 6.5 * Math.min(1, k + 0.25), 32]
        ]),
        0.6
      );
      if (k > 0.5) {
        ink(g, u.horn2, P([[57.5, 25], [66, 23], [66, 24.6], [57.2, 26.6]]));
        ink(g, u.horn2, P([[59, 17], [64.4, 15.5], [64.6, 17], [58.7, 18.6]]));
      }
    };
    if (o.head !== undefined) {
      const face = draw => {
        g.save();
        g.translate(62, hy);
        g.rotate(o.turn || 0);
        g.scale(HEAD, HEAD);
        g.translate(-110, -94);
        draw();
        g.restore();
      };
      // her neck, and then her head, the hat on it with her horn through
      if (up > 0.6) piece(g, u.shade, E(62, 92, 23, 26));
      face(() => {
        frontEars(g, u, 110);
        frontFace(g, u, 110, o.look || 'open', o.side || 0, !!o.bare);
      });
      if (!o.bare) {
        top();
        lidAt(() => horn(1));
      }
    }
    // the shell's lower part before her, the hole in it
    const low = holed(lower, bits);
    if (o.eye)
      // (her own face, the one that comes up out of the shell, seen through the hole)
      clipped(g, U(...bits.map(b => P(b))), () => {
        ink(g, u.body, E(62, 82, 40, 24));
        g.translate(62, o.eye === 'low' ? 91 : 82);
        g.scale(HEAD, HEAD);
        g.translate(-110, -94);
        frontFace(g, u, 110, o.eye === 'shut' ? 'shut' : 'open', o.eye === 'left' ? -1 : 0, false);
      });
    if (o.head !== undefined && bits.length)
      clipped(g, U(...bits.map(b => P(b))), () => {
        ink(g, u.body, E(58, 82, 34, 24));
        ink(g, u.shade, E(44, 86, 12, 14, 0.3));
      });
    piece(g, SHELL, low);
    clipped(g, low, () => {
      print(g, u);
      for (const [pts] of TWIGS) if (pts[1][1] > 72) ink(g, DARK, sliver(pts, 1, 2));
    });
    // (the lid on again over the lower part's edge, when there is no head between them)
    if (o.lift !== undefined) {
      top();
      if (o.horn) lidAt(() => horn(o.horn));
    }
    g.restore();
  }
};

/** what comes when, in seconds from the first knock: [when, drawing, what else]. knock: it rocks, that hard; bit: which bit
 *  of shell falls (HATCHEGG's BITS) and which way; hop: a little jump of the whole egg; light: how bright it is behind it from here on;
 *  peep, chime: a sound. `out`: the moment she jumps out */
export const SHOWS = {
  nest: {
    out: 14.6,
    beats: [
      [0, 'crack1', { knock: 0.7, light: 0.2 }],
      [0.12, 'crack2'],
      [0.24, 'crack3'],
      [1.6, 'crack4', { knock: 0.9, light: 0.35 }],
      [1.75, 'crack5'],
      [1.95, 'crack6'],
      [3.2, 'crack7', { knock: 1.1, light: 0.6 }],
      [3.35, 'crack8', { chime: 1 }],
      [3.6, 'split', { light: 0.8 }],
      [4.7, 'hole', { bit: [0, 0.5], knock: 0.4 }],
      [5.6, 'hole2', { bit: [1, -0.6], knock: 0.5 }],
      [6.3, 'peek0', { peep: 1 }],
      [6.45, 'peek'],
      [7.2, 'blink'],
      [7.38, 'peek'],
      [7.9, 'glance'],
      [8.6, 'peek'],
      [9.1, 'horn1', { knock: 0.5 }],
      [9.25, 'horn2'],
      [10.1, 'peek', { light: 1 }],
      [10.25, 'up2', { peep: 1 }],
      [10.95, 'up2shut'],
      [11.12, 'up2'],
      [11.6, 'up3'],
      [11.75, 'hat', { chime: 1 }],
      [12.35, 'hatleft'],
      [12.95, 'hatright'],
      [13.45, 'shake1'],
      [13.57, 'shake2'],
      [13.69, 'shake1'],
      [13.81, 'bareshut', { bit: [2, 0.9] }],
      [14.0, 'bare', { light: 0.6 }],
      [14.4, 'duck']
    ]
  },
  dream: {
    out: 7.6,
    beats: [
      [0, 'crack1', { knock: 0.7, light: 0.15 }],
      [0.12, 'crack2'],
      [0.24, 'crack3'],
      [1.2, 'crack4', { knock: 0.9, light: 0.3 }],
      [1.35, 'crack5'],
      [1.5, 'crack6'],
      [1.65, 'crack7'],
      [1.8, 'crack8'],
      [2.0, 'split'],
      [2.6, 'hole', { bit: [0, 0.5] }],
      [3.0, 'hole2', { bit: [1, -0.6], knock: 0.4 }],
      [3.4, 'peek0'],
      [3.55, 'peek', { peep: 1 }],
      [4.2, 'blink'],
      [4.38, 'peek'],
      [5.0, 'horn2', { knock: 0.5 }],
      [5.5, 'up2'],
      [6.0, 'up3'],
      [6.15, 'hat'],
      [6.75, 'shake1'],
      [6.87, 'shake2'],
      [7.0, 'bareshut', { bit: [2, 0.9] }],
      [7.15, 'bare'],
      [7.45, 'duck']
    ]
  }
};

const BABY_UNIT = FIGS.baby.size / FIGS.baby.h,
  CROUCH = 0.2,
  FLY = 0.95;
/** when she is down on the ground, and when the whole leap is over, in seconds from its start */
export const LEAP_DOWN = CROUCH + FLY,
  LEAP = LEAP_DOWN + 0.8;
const G = 5.5; // (bits of card, not stones: they fall a little slower)
/** plays a show on the figure `f` (made from HATCHEGG). o: { unit (how big a drawing unit is in the world), lift (how far a
 *  bit falls: the ground under the egg's foot), add(mesh) puts one in the world, sfx, keep (the bits stay lying), lit
 *  (a bit's own light, so that it shows at night), back (the glow stands this far behind it), behind
 *  (a second figure from HATCHEGG: the back of the shell while she leaps out) } */
export function hatcher(f, o) {
  const { sfx } = o,
    bits = [];
  let show = null,
    t = -1,
    at = 0,
    pose = 'whole',
    rock = 0,
    hard = 0,
    want = 0,
    light = 0,
    wide = 0; // (how big the light behind it is)
  const glow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex(),
      color: '#ffe2a0',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false
    })
  );
  glow.userData.live = true;
  glow.visible = false;
  o.add(glow);
  const shell = paper(SHELL, { side: THREE.DoubleSide, extra: { emissive: SHELL, emissiveIntensity: o.lit ?? 0.3 } }),
    geos = BITS.map(b => {
      const cx = b.reduce((s, p) => s + p[0], 0) / b.length,
        cy = b.reduce((s, p) => s + p[1], 0) / b.length;
      return { cx, cy, pts: b.map(([x, y]) => [(x - cx) * o.unit, (cy - y) * o.unit]) };
    });
  const drop = (i, way) => {
    const q = geos[i],
      k = f.g.scale.x,
      m = card(q.pts, 0.012, shell);
    m.userData.live = true;
    m.castShadow = true;
    m.scale.setScalar(k);
    // (where it sat in the shell; the hat, where it sat on her head)
    const y0 = (138 - q.cy) * o.unit * k + (i === 2 ? 0.2 * k : 0);
    m.position.set(f.x + (q.cx - 62) * o.unit * k, f.g.position.y + y0, f.z + 0.05);
    o.add(m);
    bits.push({
      m,
      vx: way * (i === 2 ? 0.75 : 0.4),
      vy: i === 2 ? 1.5 : 0.35,
      vz: i === 2 ? 0.25 : 0.34,
      rx: i === 2 ? -1.4 : -2.4,
      rz: -way * 2.2,
      floor: f.g.position.y + (o.floor ? o.floor(i) : 0.03),
      down: false,
      t: 0
    });
  };
  const clear = () => {
    for (const b of bits) {
      b.m.removeFromParent();
      b.m.geometry.dispose();
    }
    bits.length = 0;
  };
  /* her leap out of the shell. She comes up from inside it, between its back and its front: crouched where her head just
     went down, then up in one stretch, over the edge only when her hooves are clear of it, down in front, a soft bend of
     the knees, and then her card turns side on. All of it moves every frame, not in the steps the drawings change in */
  let leap = null;
  // (a card that glows by itself: its light goes with its new drawing at once, or it is dark for a moment)
  const lights = q => {
    if (q.mat.emissiveMap) q.mat.emissiveMap = q.mat.map;
  };
  const leapStep = dt => {
    const L = leap,
      b = L.baby,
      U = o.unit * L.k,
      ease = q => q * q * (3 - 2 * q),
      mix = (a, c, q) => a + (c - a) * Math.max(0, Math.min(1, q)),
      s0 = (HEAD * U) / BABY_UNIT,
      face = 106 * BABY_UNIT * s0; // (how high her face is over her hooves)
    L.t += dt;
    const y0 = f.g.position.y,
      low = q => y0 + 76.8 * U - 0.05 * q - face * mix(0.72, 0.64, q),
      p = Math.min(1, (L.t - CROUCH) / FLY),
      after = L.t - LEAP_DOWN;
    let sx, sy, y, h = 0;
    if (p <= 0) {
      const q = ease(Math.max(0, L.t) / CROUCH);
      [sx, sy, y] = [mix(0.85, 0.9, q), mix(0.72, 0.64, q), low(q)];
    } else {
      const top = y0 + 78 * U + 0.07; // (just clear of the edge: higher, and her head left the picture)
      y = p < 0.42 ? mix(low(1), top, Math.sin((p / 0.42) * (Math.PI / 2))) : mix(top, L.to[1], ((p - 0.42) / 0.58) ** 2);
      sx = mix(0.9, 1, p / 0.45);
      sy = p < 0.14 ? mix(0.64, 1.1, ease(p / 0.14)) : mix(1.1, 1, (p - 0.14) / 0.35);
      h = p < 0.32 ? 0 : (p - 0.32) / 0.68;
      h = h * (1.6 - 0.6 * h);
    }
    if (after > 0) {
      const q = Math.sin(Math.min(1, after / 0.3) * Math.PI) * 0.16,
        w = Math.max(0, Math.min(1, (after - 0.42) / 0.32));
      sy = 1 - q;
      sx = (1 + q * 0.7) * Math.max(0.06, Math.abs(Math.cos(w * Math.PI)));
      if (w >= 0.5 && b.view !== 'side') {
        b.view = 'side';
        b.face = L.face;
        b.setFrame(0, 'side');
        lights(b);
        b.mesh.scale.x = L.face;
      }
    }
    const s = mix(s0, L.size, p);
    b.g.scale.set(s * sx, s * sy, s);
    b.x = mix(f.x, L.to[0], h);
    b.z = mix(f.z - 0.03, L.to[2], h);
    b.y = b.floatY = y;
    if (L.t >= LEAP) {
      b.g.scale.setScalar(L.size);
      leap = null;
    }
  };
  const me = {
    /** baby: her figure; to: [x, y, z] where she lands; size: how big she is there; face: which way she then looks */
    leap(baby, to, size, face = 1) {
      leap = { baby, to, size, face, t: 0, k: f.g.scale.x };
      pose = 'cup';
      f.setFrame(me.frame());
      lights(f);
      baby.with = f;
      baby.walking = false;
      baby.hop = baby.hopV = 0;
      baby.view = 'front';
      baby.setFrame(0, 'front');
      baby.g.visible = true;
      leapStep(0);
      // (there in this same frame, or she is seen for one frame where she was last)
      baby.g.position.set(baby.x, baby.y, baby.z);
      baby.g.rotation.copy(f.g.rotation);
    },
    leaping: () => !!leap,
    pose: () => pose,
    on: () => t >= 0,
    t: () => t,
    /** how far it leans now, from the knocks (for the figure's tilt) */
    tilt: () => (rock > 0 ? Math.sin(rock * 21) * 0.13 * hard * rock : 0),
    frame: () => POSES.indexOf(pose),
    light: () => light,
    set(p) {
      pose = p;
    },
    start(name) {
      show = SHOWS[name];
      t = 0;
      at = 0;
      clear();
      pose = 'whole';
      want = 0;
    },
    stop() {
      t = -1;
      want = 0;
    },
    /** the light behind it goes to this, slowly */
    dim(k) {
      want = k;
    },
    clear,
    bits: () => bits,
    out: () => t >= 0 && t >= show.out,
    step(dt) {
      if (leap) leapStep(dt);
      const back = o.behind;
      if (back) {
        back.g.visible = f.g.visible && pose === 'cup';
        back.x = f.x;
        back.z = f.z - 0.06;
        back.y = back.floatY = f.floatY;
        back.with = f;
        back.g.scale.copy(f.g.scale);
      }
      if (t >= 0) {
        t += dt;
        while (at < show.beats.length && t >= show.beats[at][0]) {
          const [, p, x] = show.beats[at++];
          pose = p;
          if (!x) continue;
          if (x.knock) {
            rock = 1;
            hard = x.knock;
            sfx.click();
          }
          if (x.bit) {
            drop(...x.bit);
            sfx.click();
          }
          if (x.light !== undefined) want = x.light;
          if (x.peep) sfx.peep();
          if (x.chime) sfx.chime();
        }
      }
      rock = Math.max(0, rock - dt * 1.7);
      light += (want - light) * Math.min(1, dt * 2.2);
      glow.visible = light > 0.01;
      if (!glow.visible) wide = 0;
      if (glow.visible) {
        // (`hold`: it stays when the shell folds away)
        const k = (wide = o.hold ? Math.max(wide, f.g.scale.x) : f.g.scale.x);
        glow.position.set(f.x, f.g.position.y + 0.33 * k, f.z - (o.back ?? 0.1));
        glow.scale.setScalar(k * (1.2 + light * 0.9));
        glow.material.opacity = light * 0.55 * (o.dim ?? 1);
      }
      for (let i = bits.length - 1; i >= 0; i--) {
        const b = bits[i],
          m = b.m;
        b.t += dt;
        if (!b.down) {
          b.vy -= G * dt;
          m.position.x += b.vx * dt;
          m.position.y += b.vy * dt;
          m.position.z += b.vz * dt;
          m.rotation.x += b.rx * dt;
          m.rotation.z += b.rz * dt;
          if (m.position.y <= b.floor) {
            m.position.y = b.floor;
            // (one small bounce, then it lies there, nearly flat)
            if (b.vy < -0.9 && !b.bounced) {
              b.vy *= -0.28;
              b.vx *= 0.5;
              b.vz *= 0.5;
              b.bounced = true;
            } else b.down = true;
          }
        } else m.rotation.x += (-1.25 - m.rotation.x) * Math.min(1, dt * 9);
        if (!o.keep) {
          const k = 1 - Math.max(0, b.t - 0.7) / 0.5;
          if (k <= 0) {
            m.removeFromParent();
            m.geometry.dispose();
            bits.splice(i, 1);
          } else m.scale.setScalar(f.g.scale.x * Math.min(1, k));
        }
      }
    }
  };
  return me;
}
