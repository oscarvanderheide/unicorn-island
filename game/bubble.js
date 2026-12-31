// Thought bubbles, cut from paper (Oscar, 2026-11-29: "then show her thinking about the pumpkin"; and of the look up at
// the sky: "its not clear at all what we are looking for/at"). Children who cannot read know a thought bubble: a soft
// cloud over somebody's head, two little puffs down to them, and in it a picture of what they are thinking of.
// A bubble is one card (it faces the camera like every card), so whatever is in it is as sharp as she is.
//   thought(spec, frame)   the card of a bubble with spec's drawing in it
//   bubbleOver(S, name, spec, frame)   a bubble that shows over somebody for a while: { show(secs, fig, up), step(dt) }
// And the pictures that go in them: the pumpkin, the castle's tower with its light, a pair of wings.
import { E, S as SM, C, U, P, piece, ink, line } from './cut.js';
import { drawWing } from './wing.js';

const CLOUD = '#FCF9F2',
  CLOUD2 = '#DCE6F2';
/** a pumpkin, as on the bridge: fat lobes, a curly green stalk, a leaf */
function drawPompoen(g) {
  g.translate(21, 17.85);
  g.scale(0.79, 0.79);
  const o = '#EF8F3A',
    o2 = '#D9732A',
    o3 = '#F6A552';
  piece(g, o2, E(100, 110, 88, 58));
  for (const [x, rx, c] of [
    [34, 30, o],
    [166, 30, o],
    [64, 34, o3],
    [136, 34, o3],
    [100, 36, o]
  ])
    piece(g, c, E(x, 108, rx, 56), 0.4);
  for (const x of [50, 80, 120, 150])
    line(g, o2, 2.4, [
      [x, 66],
      [x + (x - 100) * 0.08, 108],
      [x, 156]
    ]);
  piece(
    g,
    '#6F8A45',
    SM([
      [92, 58],
      [96, 30],
      [104, 20],
      [116, 18],
      [110, 28],
      [106, 42],
      [108, 60]
    ]),
    0.6
  );
  piece(
    g,
    '#86A466',
    SM([
      [110, 52],
      [132, 34],
      [158, 34],
      [150, 50],
      [128, 60]
    ]),
    0.5
  );
  line(g, '#6F8A45', 2, [
    [118, 50],
    [148, 40]
  ]);
  ink(g, 'rgba(255,255,255,.3)', E(70, 86, 10, 18, 0.4));
}
// the big pumpkin where it is stuck: the piece of the meadow's bridge under it seen from the side, as in the game (pumpkin.js,
// the east bridge): grey planks on posts in the water, the pumpkin in slices of card, wider than its bridge leaves room for
function drawPompoenBrug(g) {
  // the water, in two cut waves
  piece(
    g,
    '#4FA39A',
    SM([
      [22, 146],
      [50, 140],
      [82, 146],
      [112, 140],
      [142, 146],
      [172, 140],
      [198, 146],
      [184, 162],
      [150, 170],
      [70, 170],
      [36, 162]
    ]),
    0.5
  );
  piece(
    g,
    '#2F7F7C',
    SM([
      [44, 160],
      [70, 155],
      [98, 160],
      [126, 155],
      [152, 160],
      [176, 156],
      [160, 172],
      [110, 178],
      [60, 172]
    ]),
    0.4
  );
  // posts, and the planks seen on their edge
  for (const x of [24, 78, 142, 196])
    piece(
      g,
      '#8A7A68',
      P([
        [x - 5, 120],
        [x + 5, 120],
        [x + 5, 152],
        [x - 5, 152]
      ]),
      0.5
    );
  piece(
    g,
    '#CFC5B4',
    P([
      [3, 117],
      [217, 117],
      [217, 129],
      [3, 129]
    ]),
    0.8
  );
  ink(
    g,
    '#B98A52',
    P([
      [3, 125],
      [217, 125],
      [217, 129],
      [3, 129]
    ])
  );
  for (let x = 21; x < 215; x += 18)
    ink(
      g,
      '#8F8473',
      P([
        [x, 117],
        [x + 1.8, 117],
        [x + 1.8, 125],
        [x, 125]
      ])
    );
  // the pumpkin: its slices one in front of the other, each with its white cut edge
  piece(
    g,
    '#5F8A46',
    P([
      [104, 26],
      [102, 8],
      [114, 4],
      [113, 11],
      [116, 26]
    ]),
    0.7
  );
  piece(g, '#E57A2C', E(110, 70, 68, 48));
  for (const [rx, col] of [
    [50, '#F6A552'],
    [31, '#EF8F3A'],
    [12, '#C9602A']
  ]) {
    ink(g, '#F6E6CC', E(110, 70, rx + 1.8, 47.5));
    ink(g, col, E(110, 70, rx, 47.5));
  }
}
/** the castle's tower far off, a warm light at its top: the place she wants to go */
function drawKasteel(g) {
  const wall = '#F6E7D8',
    wall2 = '#E2CDB6',
    roof = '#8FC3E0',
    roof2 = '#6FA6C6';
  piece(
    g,
    wall2,
    P([
      [30, 210],
      [30, 120],
      [170, 120],
      [170, 210]
    ])
  );
  for (let i = 0; i < 7; i++)
    piece(
      g,
      wall2,
      P([
        [30 + i * 20, 120],
        [30 + i * 20, 108],
        [42 + i * 20, 108],
        [42 + i * 20, 120]
      ]),
      0.3
    );
  piece(
    g,
    wall,
    P([
      [76, 210],
      [76, 76],
      [124, 76],
      [124, 210]
    ])
  );
  piece(
    g,
    roof,
    P([
      [68, 78],
      [100, 22],
      [132, 78]
    ])
  );
  ink(
    g,
    roof2,
    P([
      [100, 22],
      [132, 78],
      [112, 78]
    ])
  );
  piece(
    g,
    '#E98F8F',
    P([
      [100, 22],
      [100, 4],
      [118, 10],
      [100, 16]
    ]),
    0.3
  );
  line(g, '#8D6A48', 2, [
    [100, 24],
    [100, 4]
  ]);
  piece(
    g,
    '#8D6A48',
    U(
      E(100, 198, 14, 16),
      P([
        [86, 198],
        [86, 212],
        [114, 212],
        [114, 198]
      ])
    ),
    0.3
  );
  // its warm light: the window at the top glows
  piece(g, '#FFE7A6', E(100, 98, 13, 15), 0.2);
  ink(g, '#FFD27A', E(100, 98, 9, 11));
  ink(g, 'rgba(255,255,255,.8)', E(97, 94, 3, 4));
  for (const [x, y] of [
    [50, 150],
    [150, 150]
  ])
    piece(
      g,
      '#FFD27A',
      P([
        [x - 6, y - 8],
        [x + 6, y - 8],
        [x + 6, y + 8],
        [x - 6, y + 8]
      ]),
      0.2
    );
}
/** a pair of paper wings, pearl over lilac */
function drawVleugels(g) {
  drawWing(g, 102, 86, 76, 1);
  drawWing(g, 118, 86, 76, -1); // (round and soft: wing.js)
}
/** the night: a fat yellow moon with a sleepy face and three twinkling stars, on a bit of dark blue sky */
function drawNacht(g) {
  piece(g, '#3E4A7A', E(110, 92, 104, 80), 0.5);
  piece(g, '#F6D46A', U(E(88, 92, 52, 52)), 0.6);
  ink(g, '#3E4A7A', E(116, 76, 44, 46)); // the moon, a fat crescent
  ink(g, '#E8B84E', E(64, 104, 6, 3));
  ink(g, '#F29A7A', E(58, 116, 7, 4)); // its shut eye and its cheek
  for (const [x, y, r] of [
    [150, 52, 15],
    [176, 108, 11],
    [134, 128, 9]
  ]) {
    const st = Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        k = i % 2 ? r * 0.45 : r;
      return [x + Math.cos(a) * k, y + Math.sin(a) * k];
    });
    piece(g, '#FFF3C4', P(st), 0.4);
  }
}
/** the boat's two oars, down under the waves: what the boat is missing */
function drawRoeispanen(g) {
  for (const [a, c] of [[0.32, '#c79a66']]) {
    /* (one oar: the boat has one, Oscar 2026-11-30) */ g.save();
    g.translate(100, 112);
    g.rotate(a);
    piece(g, c, C(-74, 0, 40, 0, 5));
    piece(g, '#e98f8f', U(E(62, 0, 28, 12), C(40, 0, 60, 0, 6)), 0.5);
    g.restore();
  }
  for (const y of [26, 44])
    line(g, '#8fc3e0', 5, [
      [22, y],
      [48, y - 8],
      [74, y],
      [100, y - 8],
      [126, y],
      [152, y - 8],
      [178, y]
    ]);
}
/** just an oar: what she misses when she sits in the boat. Where it is she does not know yet */
function drawRoeispaan(g) {
  g.save();
  g.translate(100, 85);
  g.rotate(-0.55);
  piece(g, '#c79a66', C(-88, 0, 40, 0, 6));
  piece(g, '#8d6a48', C(-90, 0, -70, 0, 7.5), 0.4);
  piece(g, '#e98f8f', U(E(64, 0, 32, 15), C(40, 0, 60, 0, 7)), 0.5);
  g.restore();
}
/** the moon with a sleepy face and two stars: what the owl wants (she is awake only at night) */
function drawMaan(g) {
  piece(g, '#f6e7a6', E(96, 92, 60, 60));
  ink(g, '#efd37a', E(118, 112, 14, 10));
  ink(g, '#efd37a', E(74, 70, 9, 7));
  line(g, '#8d6a48', 3, [
    [70, 92],
    [78, 98],
    [86, 92]
  ]);
  line(g, '#8d6a48', 3, [
    [104, 92],
    [112, 98],
    [120, 92]
  ]);
  line(g, '#e98f8f', 3, [
    [88, 116],
    [96, 120],
    [104, 116]
  ]);
  for (const [x, y, r] of [
    [172, 38, 13],
    [168, 140, 9]
  ])
    piece(
      g,
      '#f2c65c',
      P([
        [x, y - r],
        [x + r * 0.3, y - r * 0.3],
        [x + r, y],
        [x + r * 0.3, y + r * 0.3],
        [x, y + r],
        [x - r * 0.3, y + r * 0.3],
        [x - r, y],
        [x - r * 0.3, y - r * 0.3]
      ]),
      0.4
    );
}
/** the little blue rowing boat, with its oars in */
function drawBoot(g) {
  piece(
    g,
    '#8fc3e0',
    P([
      [16, 92],
      [184, 92],
      [160, 130],
      [40, 130]
    ])
  );
  piece(
    g,
    '#fbf5ea',
    P([
      [12, 86],
      [188, 86],
      [184, 94],
      [16, 94]
    ]),
    0.4
  );
  piece(g, '#c79a66', C(40, 70, 150, 110, 4));
  piece(g, '#e98f8f', E(160, 114, 16, 7, 0.35), 0.4);
  piece(g, '#8d6a48', C(150, 92, 150, 34, 3));
  piece(
    g,
    '#f4a6c4',
    P([
      [150, 34],
      [116, 44],
      [150, 54]
    ]),
    0.4
  );
  for (const y of [146, 160])
    line(g, '#8fc3e0', 4, [
      [20, y],
      [50, y - 6],
      [80, y],
      [110, y - 6],
      [140, y],
      [170, y - 6]
    ]);
}
/** the gardens' well, as it stands there: two posts, the red roof, the bucket on its rope, the ring of pale stones with
 *  the water in it. Drawn about the middle of its 200 by 200 */
function drawPut(g) {
  for (const x of [46, 144])
    piece(
      g,
      '#9A6E47',
      P([
        [x, 60],
        [x + 10, 60],
        [x + 10, 140],
        [x, 140]
      ]),
      0.4
    );
  piece(
    g,
    '#D9706C',
    P([
      [22, 72],
      [100, 14],
      [178, 72],
      [166, 86],
      [100, 36],
      [34, 86]
    ]),
    0.8
  );
  line(g, '#EFE8DC', 3, [
    [100, 36],
    [100, 80]
  ]);
  piece(
    g,
    '#A07850',
    P([
      [86, 78],
      [114, 78],
      [110, 104],
      [90, 104]
    ]),
    0.6
  );
  piece(
    g,
    '#CFC9DA',
    P([
      [34, 122],
      [166, 122],
      [158, 184],
      [42, 184]
    ]),
    0.8
  );
  piece(g, '#DDD7E6', E(100, 122, 68, 18), 0.6);
  piece(g, '#9FD3DC', E(100, 123, 52, 11), 0.3);
  for (const [x, y] of [
    [50, 144],
    [94, 144],
    [128, 144],
    [66, 164],
    [112, 164]
  ])
    piece(
      g,
      '#BDB6C9',
      P([
        [x, y],
        [x + 30, y],
        [x + 30, y + 13],
        [x, y + 13]
      ]),
      0.3
    );
}

/** "...": the first `n` of three round dots, cut from plum-grey paper (frame n) */
function drawDots(g, n) {
  for (let i = 0; i < n; i++) piece(g, '#8D7F8C', E(36 + i * 64, 38, 20, 20), 0.5);
}
/** what the fruit picker is after: an apple and a carrot */
function drawOogst(g) {
  piece(g, '#D9534F', U(E(66, 112, 34, 40), E(96, 112, 34, 40)));
  line(g, '#7A5A3E', 7, [
    [81, 78],
    [86, 56]
  ]);
  piece(
    g,
    '#6F8F4E',
    SM([
      [86, 64],
      [106, 52],
      [118, 60],
      [100, 72]
    ]),
    0.4
  );
  piece(
    g,
    '#E8893A',
    P([
      [132, 80],
      [172, 80],
      [152, 164]
    ])
  );
  for (const dx of [-14, 0, 14])
    piece(
      g,
      '#7BA05B',
      SM([
        [152, 82],
        [146 + dx, 58],
        [152 + dx * 1.6, 44],
        [158 + dx, 60]
      ]),
      0.4
    );
}

export const THOUGHTS = {
  oogst: { w: 220, h: 190, draw: drawOogst, frames: 1, size: 0.55 },
  // the well in the gardens: what an empty watering can wants (farm.js)
  put: { w: 200, h: 200, draw: drawPut },
  boot: { w: 200, h: 170, draw: drawBoot, frames: 1, size: 0.5 },
  maan: { w: 200, h: 180, draw: drawMaan, frames: 1, size: 0.5 },
  roeispaan: { w: 200, h: 170, draw: drawRoeispaan, frames: 1, size: 0.5 },
  roeispanen: { w: 200, h: 170, draw: drawRoeispanen, frames: 1, size: 0.5 },
  nacht: { w: 220, h: 180, draw: drawNacht, frames: 1, size: 0.55 },
  pompoen: { w: 200, h: 170, draw: drawPompoen, frames: 1, size: 0.5 },
  pompoenbrug: { w: 220, h: 180, draw: drawPompoenBrug, frames: 1, size: 0.5 },
  kasteel: { w: 200, h: 220, draw: drawKasteel, frames: 1, size: 0.6 },
  vleugels: { w: 220, h: 100, draw: drawVleugels, frames: 1, size: 0.4 },
  // "...": somebody thinking who does not know yet; frame n shows the first n dots (0 to 3), bubbleOver's `ponder` plays them
  dots: { w: 200, h: 70, draw: drawDots, frames: 4, size: 0.4 }
};

/* what is in a cloud stays in it: a picture's drawn pixels are measured (w and h say little: planks, waves and pines
 * reach beyond them, or leave half of it empty) and it is made as big as the white of the cloud holds */
// the white of the cloud, as ellipses [across, down, half width, half height] from the cloud's middle
const WHITE = [
  [0, -2, 102, 73],
  [-68, 8, 46, 41],
  [72, 6, 44, 41],
  [-32, -50, 48, 39],
  [34, -52, 50, 39],
  [0, 48, 58, 35]
];
// (EDGE: the room left for a piece's shadow and the paper's rim)
const EDGE = 5;
const inCloud = (x, y) => WHITE.some(([u, v, a, b]) => ((x - u) / (a - EDGE)) ** 2 + ((y - v) / (b - EDGE)) ** 2 <= 1);
/** the outline of all that `spec` draws in these frames, as points in spec's own measure */
function outline(spec, frames) {
  const pad = Math.max(spec.w, spec.h) / 2,
    W = spec.w + 2 * pad,
    H = spec.h + 2 * pad,
    s = 320 / Math.max(W, H),
    c = document.createElement('canvas');
  c.width = Math.ceil(W * s);
  c.height = Math.ceil(H * s);
  const g = c.getContext('2d', { willReadFrequently: true });
  g.colour = true;
  for (const f of frames) {
    g.save();
    g.scale(s, s);
    g.translate(pad, pad);
    spec.draw(g, f);
    g.restore();
  }
  const d = g.getImageData(0, 0, c.width, c.height).data,
    ends = new Map(),
    pts = [];
  // the first and last drawn pixel of every row and every column (a soft shadow does not count)
  const see = (key, at, p) => {
    const e = ends.get(key);
    if (!e) ends.set(key, [at, p, at, p]);
    else if (at < e[0]) ((e[0] = at), (e[1] = p));
    else if (at > e[2]) ((e[2] = at), (e[3] = p));
  };
  for (let y = 0; y < c.height; y++)
    for (let x = 0; x < c.width; x++)
      if (d[(y * c.width + x) * 4 + 3] > 140) {
        const p = [x / s - pad, y / s - pad];
        see('r' + y, x, p);
        see('c' + x, y, p);
      }
  for (const e of ends.values()) pts.push(e[1], e[3]);
  return pts;
}
const FITS = new WeakMap();
/** where `spec`'s picture goes in the cloud: its scale k, and the place (x, y from the cloud's middle) of spec's own 0,0.
 *  A moving picture is measured over all its frames at once, so that it does not jump about.
 *  `stuck`: it would stick out if it were simply set in the middle by its w and h */
export function fitInCloud(spec, frames) {
  let byKey = FITS.get(spec.draw);
  if (!byKey) FITS.set(spec.draw, (byKey = new Map()));
  const key = [frames, spec.w, spec.h, spec.fill].join();
  if (byKey.has(key)) return byKey.get(key);
  // (k0: by w and h alone; a picture with little in it grows from there, but not without end)
  const k0 = Math.min(175 / spec.w, 150 / spec.h) * (spec.fill || 1),
    pts = outline(spec, frames);
  let best = { k: k0, x: (-spec.w * k0) / 2, y: (-spec.h * k0) / 2, stuck: false };
  if (pts.length) {
    const xs = pts.map(p => p[0]),
      ys = pts.map(p => p[1]),
      mx = (Math.min(...xs) + Math.max(...xs)) / 2,
      my = (Math.min(...ys) + Math.max(...ys)) / 2,
      stuck = pts.some(([px, py]) => !inCloud((px - spec.w / 2) * k0, (py - spec.h / 2) * k0));
    let score = 0;
    for (let oy = -24; oy <= 20; oy += 4)
      for (let ox = -12; ox <= 12; ox += 4) {
        let lo = 0,
          hi = k0 * 1.25;
        const holds = k => pts.every(([px, py]) => inCloud(ox + (px - mx) * k, oy + (py - my) * k));
        // (a place that cannot even hold the best size so far is not looked into: most cannot, and it saves the time)
        if (score && !holds(score)) continue;
        if (holds(hi)) lo = hi;
        else
          for (let i = 0; i < 9; i++) {
            const k = (lo + hi) / 2;
            if (holds(k)) lo = k;
            else hi = k;
          }
        // (of two that are about as big, the one nearer the middle)
        const sc = lo * (1 - 0.001 * (Math.abs(ox) + Math.abs(oy + 4)));
        if (sc > score) ((score = sc), (best = { k: lo, x: ox - mx * lo, y: oy - my * lo, stuck }));
      }
  }
  byKey.set(key, best);
  return best;
}
/** every bubble made so far, by name (for a sheet of them all) */
export const BUBBLES = new Map();

/** the card of a thought bubble with `spec`'s drawing in it (frame `frame`). The puffs go down to the left, towards the head
 *  (`flip`: down to the right, for a bubble that floats on the left of whoever thinks it). `live`: a drawing for each of
 *  spec's frames (the card's frame is the picture's), for a picture that moves: the dots of bubbleOver's `ponder` */
export function thought(spec, frame = 0, size = 0.95, flip = false, puffs = true, live = false) {
  const W = 300,
    H = 260,
    cx = !puffs ? 150 : flip ? 140 : 160,
    cy = 108,
    R = 96;
  return {
    w: W,
    h: H,
    frames: live ? spec.frames : 1,
    size,
    thing: true,
    coat: spec.coat, // (a baby in it: drawn again in each round's coat, paper.js wearCoat)
    draw(g, fr = 0) {
      const cloud = U(
        E(cx, cy, R * 1.12, R * 0.82),
        E(cx - 70, cy + 10, 52, 46),
        E(cx + 74, cy + 8, 50, 46),
        E(cx - 34, cy - 50, 54, 44),
        E(cx + 36, cy - 52, 56, 44),
        E(cx, cy + 52, 64, 40)
      );
      piece(g, CLOUD2, cloud, 0.6);
      // (night: the cloud itself is a piece of the night sky, for her mama in the stars: loststar.js)
      ink(g, spec.night ? '#46538A' : CLOUD, U(...WHITE.map(([u, v, a, b]) => E(cx + u, cy + v, a, b))));
      for (const [x0, y, r] of puffs
        ? [
            [58, 204, 15],
            [36, 232, 10],
            [20, 252, 6]
          ]
        : []) {
        const x = flip ? W - x0 : x0;
        piece(g, CLOUD2, E(x, y, r, r * 0.9), 0.4);
        ink(g, CLOUD, E(x, y - 1, r * 0.82, r * 0.72));
      }
      // (where is its foot? With puffs that is the last puff, whatever is in the cloud: so the picture need not be measured
      // yet. All the bubbles of all the islands were, while the game started)
      if (g.feet && puffs) return;
      const at = fitInCloud(spec, live ? [...Array(spec.frames).keys()] : [frame]);
      g.save();
      g.translate(cx + at.x, cy + at.y);
      g.scale(at.k, at.k);
      spec.draw(g, live ? fr : frame);
      g.restore();
    }
  };
}

// where the smallest puff is on a bubble's card (thought(): at 20 of 300 across, 252 of 260 down), from the card's foot in
// the middle: across as a share of its width (towards the side it floats on), up as a share of its height
const TIP_X = 0.5 - 20 / 300,
  TIP_Y = 1 - 252 / 260;
/** by night a thought gives a little light of its own: in the dark the picture in it could not be seen */
export const nightlight = (f, eve) => {
  const m = f.mat;
  if (!m || !m.emissive) return;
  if (m.emissiveMap !== m.map) {
    m.emissiveMap = m.map;
    m.emissive.set('#ffffff');
    m.needsUpdate = true;
  }
  m.emissiveIntensity = 0.62 * eve;
};
/** a bubble that shows over somebody for a while. show(secs, fig, up): over `fig`'s head, `up` above its feet (default: its
 *  height); it pops up and floats a little, and pops away when the time is over.
 *  `ponder` (spec THOUGHTS.dots): she does not know yet, she is thinking hard (Oscar, 2026-12-04, of the purple swirl that
 *  stood here before: "its not clear to others at all this indicates thinking", and then: "some sort of facial expression
 *  with hand under chin and like "..." with the dots appearing and dissapearing"). In the cloud three dots come one by one
 *  and go again; she puts her hand under her chin and looks up (a sister's pose 'think', kids.js; the witch has a drawing
 *  of her own, set by her film), sways her head a little from side to side, and hums "hmm-mm" */
export function bubbleOver(S, name, spec, frame = 0, size = 0.95, ponder = false) {
  // (`ponder` 'pick': every frame of spec is there, and show()'s last argument says which: the houses of the letters)
  const pick = ponder === 'pick';
  // (`ponder` a number: a little story in pictures instead of the dots, that many seconds each)
  const beat = typeof ponder === 'number' ? ponder : 0.4;
  // (spec.film: a picture that moves by itself, its frames in that order, spec.beat seconds each: she knows what she
  // thinks of, so she stands still under it. The mama cloud, loststar.js)
  const film = !ponder && spec.film;
  BUBBLES.set(name, { spec, frame, live: !!(ponder || film) });
  // one card per side, so the puffs always point back at the head (both cut now: a figure is only made while its island is built)
  const cards = {
      1: S.figure(name, thought(spec, frame, size, false, true, ponder || !!film)),
      '-1': S.figure(name + '-links', thought(spec, frame, size, true, true, ponder || !!film))
    },
    card = s => cards[s];
  for (const c of Object.values(cards)) {
    c.thing = true;
    // (a thought reaches down to its thinker's head: the watchdog does not count that as cutting into her, watch.js)
    c.bubble = true;
    c.g.visible = false;
    c.mesh.castShadow = false;
  } // (a thought casts no shadow)
  let b = card(1),
    t = 0,
    over = null,
    up = 0,
    side = 1,
    upGiven = false,
    // (pondering: how long it has shown, and who thinks; she stands up straight again when it goes, and a sister lets
    // her chin go)
    pt = 0,
    swayed = null;
  const unsway = () => {
    if (swayed) {
      swayed.lean = 0;
      if (swayed.kid && swayed.poseName === 'think') {
        swayed.poseName = null;
        swayed.setFrame(0);
      }
    }
    swayed = null;
  };
  return {
    get fig() {
      return b;
    },
    // (seen from its shaded side by day, in a film that looks towards the sun: how much it lights up by itself, 0 to 1)
    backlit: 0,
    on: () => t > 0,
    show(secs, fig, u = null, s = 1, fr = 0) {
      unsway();
      t = secs;
      pt = 0;
      over = fig;
      upGiven = u != null;
      up = u ?? (fig.H || 1.2) * 1.05;
      side = s;
      b.g.visible = false;
      b = card(s < 0 ? -1 : 1);
      if (pick) b.setFrame(fr);
      b.hopV = 2.2;
      S.sfx.pop ? S.sfx.pop() : S.sfx.peep();
    },
    hide() {
      t = 0;
      b.g.visible = false;
      unsway();
    },
    /** keep it up a little longer without popping it again (shown already): for as long as she stands somewhere */
    keep(secs = 0.4) {
      if (t > 0) t = Math.max(t, secs);
    },
    step(dt) {
      if (t <= 0) {
        b.g.visible = false;
        unsway();
        return;
      }
      t -= dt;
      b.g.visible = t > 0;
      if (!over) return;
      if (S.eve) nightlight(b, Math.max(this.backlit, S.eve()));
      if (film) {
        pt += dt;
        const fr = film[Math.floor(pt / spec.beat) % film.length];
        if (b.frame !== fr) b.setFrame(fr);
      }
      if (ponder && !pick) {
        // the dots: none, one, two, three (held a little), and gone again, a step every 0.4 s
        const was = pt;
        pt += dt;
        const fr = [0, 1, 2, 3, 3][Math.floor(pt / beat) % 5];
        if (b.frame !== fr) b.setFrame(fr);
        // her head goes this way and that, a tilt every 0.9 s (the whole card leans about her feet, a little, and eases)
        const want = Math.floor(pt / 0.9) % 2 ? -0.05 : 0.05;
        over.lean = (over.lean || 0) + (want - (over.lean || 0)) * Math.min(1, dt * 5);
        // a sister: her hand under her chin, looking up (not while she walks: then her legs need the walk)
        if (over.kid && !over.walking && !over.poseName) {
          over.poseName = 'think';
          over.setFrame(0);
        }
        swayed = over;
        if (beat === 0.4 && Math.floor((pt - 0.3) / 1.8) !== Math.floor((was - 0.3) / 1.8) && pt > 0.3)
          S.sfx.hum ? S.sfx.hum(over.kid ? 1.6 : 1) : S.sfx.note(330);
      }
      // the last little puff ends just over the thinker's head (Oscar, 2026-11-30: the puffs must really lead to whoever
      // thinks it): the card is put so that its smallest puff, near its bottom corner, sits there, however big the card is
      let hx = over.x - Math.sin(over.lean || 0) * up,
        hy = (over.floatY ?? over.y ?? 0) + (over.lift || 0) + up;
      if (over.kid && S.head && !upGiven) {
        const p = S.head(over);
        hx = p.x;
        hy = p.y + 0.06;
      } // (a sister: the top of her own head)
      const k = b.g.scale.x || 1,
        W = b.W * k;
      // (beside the top of a head; right on a point, as the crystal ball's)
      const off = side * (W * TIP_X + (over.H ? 0.1 : 0));
      if (film && S.camAt) {
        // (to her side as the camera sees it, wherever it stands: the films look at her from all round)
        const [ex, ez] = S.camAt(),
          dx = ex - hx,
          dz = ez - over.z,
          l = Math.hypot(dx, dz) || 1;
        b.x = hx + (dz / l) * off + (dx / l) * 0.12;
        b.z = over.z - (dx / l) * off + (dz / l) * 0.12;
      } else {
        b.x = hx + off;
        b.z = over.z + 0.12;
      }
      b.floatY = b.y = hy - b.H * k * TIP_Y;
      b.face = 1;
    }
  };
}

/** a puff of a bubble's trail on a card of its own, `r` its radius in the world */
const puffCard = r => ({
  w: 44,
  h: 40,
  frames: 1,
  size: (2 * r * 40) / 36,
  thing: true,
  draw(g) {
    piece(g, CLOUD2, E(22, 20, 18, 16), 0.4);
    ink(g, CLOUD, E(22, 19, 14.8, 13));
  }
});
// where the cloud's lowest edge is on a bubble's card without puffs (thought(): its lowest lobe ends 200 of 260 down)
const CLOUD_FOOT = 1 - 202 / 260;
/** one bubble two think together (Oscar, 2026-12-02: "a single thining bubble with dots connected to both girls"): the cloud
 *  over and between their heads, and from it a trail of three puffs down to each head, the smallest just over it, as
 *  bubbleOver puts its own. show(secs, a, b). spec.film: frames played one after the other, spec.beat seconds each; the last
 *  two go on for as long as the cloud is there (and by night it lights up a little by itself, as bubbleOver's) */
export function bubbleOverTwo(S, name, spec, frame = 0, size = 1.25) {
  const film = spec.film,
    cloud = S.figure(name, thought(spec, frame, size, false, false, !!film));
  BUBBLES.set(name, { spec, frame, live: !!film });
  // (the puffs as thought() draws its own, 15, 10 and 6 of the card's 260 high, and a little bigger: the trails are longer)
  const R = [15, 10, 6].map(r => (r * size * 1.4) / 260),
    trails = [0, 1].map(s =>
      R.map((r, i) => {
        const q = S.figure(`${name}-puf${s}${i}`, puffCard(r));
        q.r = r;
        return q;
      })
    ),
    all = [cloud, ...trails.flat()];
  for (const c of all) {
    c.thing = true;
    c.bubble = true;
    c.g.visible = false;
    if (c.mesh) c.mesh.castShadow = false;
  }
  let t = 0,
    pt = 0,
    a = null,
    b = null;
  const head = f => {
    if (f.kid && S.head) {
      const p = S.head(f);
      return { x: p.x, y: p.y + 0.06, z: f.z };
    }
    return { x: f.x, y: (f.floatY ?? f.y ?? 0) + (f.lift || 0) + (f.H || 1.2) * 1.02, z: f.z };
  };
  return {
    get fig() {
      return cloud;
    },
    on: () => t > 0,
    /** which picture of its film shows now */
    frame: () => cloud.frame,
    show(secs, fa, fb) {
      t = secs;
      pt = 0;
      a = fa;
      b = fb;
      for (const c of all) c.hopV = 2.2;
      S.sfx.pop ? S.sfx.pop() : S.sfx.peep();
    },
    hide() {
      t = 0;
      for (const c of all) c.g.visible = false;
    },
    step(dt) {
      if (t <= 0 || !a || !b) {
        for (const c of all) c.g.visible = false;
        return;
      }
      t -= dt;
      const on = t > 0;
      for (const c of all) c.g.visible = on;
      if (!on) return;
      if (film) {
        const n = Math.floor(pt / spec.beat),
          fr = film[n < film.length ? n : film.length - 2 + (n % 2)];
        pt += dt;
        if (cloud.frame !== fr) cloud.setFrame(fr);
        if (S.eve) for (const c of all) nightlight(c, S.eve());
      }
      // (measured across the picture and towards the camera, so it also stands right where the camera looks another way than
      //  north: up the lighthouse)
      const hs = [head(a), head(b)],
        [ex, ez] = film ? S.camAt() : [0, 1],
        mx = film ? (a.x + b.x) / 2 : 0,
        mz = film ? (a.z + b.z) / 2 : 0,
        l = Math.hypot(ex - mx, ez - mz) || 1,
        tx = (ex - mx) / l,
        tz = (ez - mz) / l,
        us = hs.map(h => h.x * tz - h.z * tx),
        vs = hs.map(h => h.x * tx + h.z * tz),
        cu = (us[0] + us[1]) / 2,
        cv = Math.max(...vs) + 0.14,
        top = Math.max(hs[0].y, hs[1].y),
        foot = top + 0.33 * size,
        put = (q, u, v) => {
          q.x = u * tz + v * tx;
          q.z = v * tz - u * tx;
          q.face = 1;
        };
      put(cloud, cu, cv);
      cloud.floatY = cloud.y = foot - cloud.H * CLOUD_FOOT;
      // each trail: from under the cloud, a little out towards that head, down to just over it
      hs.forEach((h, s) => {
        const side = Math.sign(us[s] - cu) || (s ? 1 : -1),
          u0 = cu + side * 0.2 * size,
          y0 = foot + 0.02;
        trails[s].forEach((q, i) => {
          const k = [0.16, 0.56, 1][i],
            py = y0 + (h.y + q.r - y0) * k;
          put(q, u0 + (us[s] - u0) * k, cv - 0.01);
          q.floatY = q.y = py - q.r;
        });
      });
    }
  };
}
