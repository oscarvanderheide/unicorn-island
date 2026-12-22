// How the toy theatre looks (set-kasteelpuzzel2.js): the game's own drawings sawn out of wood and painted, the six places
// painted on the roll, and the little pictures of the old playbill with the parts that wore away.
import { THREE, lazyTex, rng } from './kit.js';
import { E, S, C, U, P, piece, ink, line } from './cut.js';
import { FIGS, drawKid } from './figures.js';
import { STORY } from './story.js';
import { EGG } from './quest.js';
import { BITS } from './potion.js';
import { THINGS as CARDS } from './things.js';
import { THOUGHTS } from './bubble.js';
import { THINGS, PLACES, heldBy } from './theaterplay.js';

/* ---------------- the things, sawn out of wood ---------------- */
/** a hen's feather: short, soft and curly, all fluff at its foot (nothing to fly with) */
function drawHen(g) {
  piece(g, '#E9D3B4', U(E(46, 92, 20, 15), E(30, 84, 13, 11), E(62, 82, 13, 11), E(46, 76, 20, 16)), 0.6);
  piece(
    g,
    '#C98F5A',
    S([
      [30, 78],
      [22, 48],
      [36, 20],
      [62, 12],
      [76, 22],
      [66, 34],
      [68, 58],
      [58, 80]
    ])
  );
  ink(
    g,
    '#F4E4C8',
    S([
      [40, 74],
      [34, 50],
      [44, 30],
      [58, 24],
      [56, 40],
      [54, 72]
    ])
  );
  line(g, '#8D6A48', 2.6, [
    [46, 108],
    [44, 72],
    [48, 44],
    [58, 26]
  ]);
}
/** the owl's, the gull's and the parrot's feathers in one bunch, tied with a thread */
function drawBunch(g) {
  const one = (name, x, rot) => {
    g.save();
    g.translate(x, 134);
    g.rotate(rot);
    g.translate(-31, -116);
    CARDS[name].draw(g, 0);
    g.restore();
  };
  one('veer-uil', 62, -0.42);
  one('veer-papegaai', 78, 0.42);
  one('veer-meeuw', 70, 0);
  piece(g, '#F2C65C', E(70, 122, 11, 6), 0.6);
}
/** the nest from in front: hay, and twigs woven round it. Whoever sits in it stands behind this card */
function drawNest(g) {
  piece(
    g,
    '#E8CF86',
    S([
      [14, 40],
      [34, 18],
      [62, 26],
      [90, 14],
      [118, 26],
      [150, 16],
      [184, 34],
      [190, 56],
      [100, 74],
      [12, 58]
    ])
  );
  const tw = ['#9A7350', '#B88D5F', '#8D6A48'];
  [
    [10, 50, 96, 62],
    [104, 60, 192, 48],
    [22, 70, 120, 60],
    [84, 66, 184, 68],
    [34, 84, 110, 80],
    [92, 82, 168, 82],
    [18, 58, 60, 78],
    [186, 58, 142, 80]
  ].forEach(([a, b, c, d], i) => piece(g, tw[i % 3], C(a, b, c, d, 6.5, 5), 0.6));
  line(g, '#D4B76C', 3, [
    [60, 34],
    [48, 10]
  ]);
}
const kid = (who, pose) => g => drawKid(g, who, { view: 'front', pose });
const kidSpec = who => ({ w: FIGS[who].w, h: FIGS[who].h, frames: [kid(who, 'stand'), kid(who, 'up')] });
const of = (spec, ...fr) => ({ w: spec.w, h: spec.h, frames: fr.map(f => g => spec.draw(g, f)) });
/** H: how tall it stands on the stage. frames: her figures have a few (kids: standing, arms up; the witch: glad, holding
 *  out her hand, a gasp, stirring, her hat gone tiny; the egg: whole, cracked, a little head looking out, the empty half) */
export const WOOD = {
  anna: { ...kidSpec('anna'), H: 0.76 },
  fenna: { ...kidSpec('fenna'), H: 0.85 },
  witch: { ...of(STORY.heks, 3, 2, 12, 0, 7), H: 0.98 },
  egg: { ...of(EGG, 0, 1, 2, 3), H: 0.54 },
  baby: { w: 220, h: 200, frames: [g => FIGS.baby.front(g, 0)], H: 0.7 },
  pumpkin: { ...of(THOUGHTS.pompoen, 0), H: 0.6 },
  nest: { w: 202, h: 96, frames: [drawNest], H: 0.35 },
  apple: { ...of(CARDS.appel, 0), H: 0.37 },
  mushroom: { ...of(BITS.paddenstoel, 0), H: 0.4 },
  feathers: { w: 140, h: 146, frames: [drawBunch], H: 0.46 },
  hen: { w: 92, h: 118, frames: [drawHen], H: 0.42 },
  wings: { ...of(THOUGHTS.vleugels, 0), H: 0.42 }
};
/** a drawing sawn out of a plank and painted: the edge is bare wood, and the grain shows through the paint */
function woodCut(w, h, draw, S2) {
  const W = Math.round(w * S2),
    H = Math.round(h * S2),
    mk = () => {
      const c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      return c;
    },
    one = colour => {
      const c = mk(),
        g = c.getContext('2d');
      g.scale(S2, S2);
      g.colour = colour;
      g.save();
      draw(g);
      g.restore();
      return c;
    },
    shape = one(false),
    col = one(true),
    out = mk(),
    o = out.getContext('2d'),
    r = 6.5 * S2;
  o.drawImage(shape, 0, 0);
  for (let i = 0; i < 24; i++) o.drawImage(shape, Math.cos((i / 24) * 6.2832) * r, Math.sin((i / 24) * 6.2832) * r);
  o.globalCompositeOperation = 'source-in';
  o.fillStyle = '#C99A62';
  o.fillRect(0, 0, W, H);
  o.globalCompositeOperation = 'source-atop';
  o.globalAlpha = 0.95;
  o.drawImage(col, 0, 0);
  o.globalAlpha = 1;
  // the grain: long wavering lines from head to foot
  const R = rng(w * 31 + h);
  for (let x = -6; x < w; x += 5 + R() * 7) {
    o.strokeStyle = R() < 0.3 ? 'rgba(255,240,210,.16)' : 'rgba(96,58,28,.15)';
    o.lineWidth = (0.8 + R() * 1.6) * S2;
    o.beginPath();
    o.moveTo(x * S2, 0);
    o.bezierCurveTo((x + R() * 16) * S2, H * 0.3, (x - R() * 12) * S2, H * 0.7, (x + R() * 14) * S2, H);
    o.stroke();
  }
  return out;
}
const canvases = {};
export const woodOf = (n, f = 0) => {
  const key = n + f,
    q = WOOD[n];
  return canvases[key] || (canvases[key] = woodCut(q.w, q.h, q.frames[f], Math.min(2, 260 / q.h)));
};
const texOf = {};
export function woodTex(n, f = 0) {
  const key = n + f;
  if (!texOf[key]) {
    texOf[key] = lazyTex(() => woodOf(n, f));
    texOf[key].colorSpace = THREE.SRGBColorSpace;
    texOf[key].anisotropy = 4;
  }
  return texOf[key];
}
export const widthOf = n => (WOOD[n].H * WOOD[n].w) / WOOD[n].h;

/* ---------------- who is where on the stage ---------------- */
// where somebody holds a thing: how far beside their middle and how high (the thing's foot); over their head for a kid
const HOLD = {
  anna: [0, 0.7],
  fenna: [0, 0.79],
  witch: [0.23, 0.36],
  baby: [0.24, 0.0],
  egg: [0, 0.47],
  pumpkin: [0.02, 0.42]
};
// how high their wings sit
const WING = { anna: 0.2, fenna: 0.24, witch: 0.36, baby: 0.16, egg: 0.13, pumpkin: 0.14, nest: 0.06 };
/** every thing of scene `sc` with its foot at [x, y] and z (a little in front of the others: more) */
export function layoutOf(sc) {
  const out = {},
    place = n => {
      if (out[n]) return out[n];
      const [x, by] = sc[n];
      if (!by || !sc[by]) return (out[n] = { x, y: 0, z: n === 'nest' ? 0.02 : 0, root: n });
      const h = place(by);
      if (n === 'wings') return (out[n] = { x: h.x, y: h.y + WING[by], z: h.z - 0.03, root: h.root, on: by });
      if (by === 'nest')
        return (out[n] = { x: h.x, y: THINGS[n].item ? 0.18 : 0.1, z: h.z - 0.05, root: h.root, on: by });
      const [dx, dy] = HOLD[by] || [0, 0.3];
      return (out[n] = { x: h.x + dx, y: h.y + dy, z: h.z + 0.04, root: h.root, on: by });
    };
  for (const n of Object.keys(sc)) place(n);
  return out;
}
/** which of its drawings a thing shows while nothing happens */
export function frameOf(sc, n) {
  if (n === 'witch') return heldBy(sc, n) ? 1 : 0;
  if (n === 'anna' || n === 'fenna') return heldBy(sc, n) ? 1 : 0;
  return 0;
}

/* ---------------- the places on the roll ---------------- */
export const PANEL_W = 680,
  PANEL_H = 232;
const box = (x0, y0, x1, y1) =>
  P([
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1]
  ]);
const star = (x, y, r) =>
  P(
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        k = i % 2 ? r * 0.45 : r;
      return [x + Math.cos(a) * k, y + Math.sin(a) * k];
    })
  );
/** a long hill: its top through `pts`, down to the bottom of the picture */
const land = pts => g => {
  g.moveTo(-10, PANEL_H + 10);
  g.lineTo(-10, pts[0][1]);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i],
      [x1, y1] = pts[i + 1],
      m = (x0 + x1) / 2;
    g.bezierCurveTo(m, y0, m, y1, x1, y1);
  }
  g.lineTo(PANEL_W + 10, PANEL_H + 10);
  g.closePath();
};
const cloud = (x, y, k) =>
  U(E(x, y, 46 * k, 15 * k), E(x - 20 * k, y - 11 * k, 19 * k, 16 * k), E(x + 8 * k, y - 17 * k, 23 * k, 20 * k));
const appleTree = (g, x, y, k) => {
  piece(g, '#9A7350', C(x, y, x - 2 * k, y - 60 * k, 8 * k, 6 * k), 0.8);
  piece(
    g,
    '#7FA765',
    U(
      E(x, y - 88 * k, 46 * k, 36 * k),
      E(x - 32 * k, y - 72 * k, 27 * k, 23 * k),
      E(x + 33 * k, y - 73 * k, 27 * k, 23 * k)
    )
  );
  piece(g, '#93B877', U(E(x - 10 * k, y - 98 * k, 26 * k, 18 * k), E(x + 24 * k, y - 82 * k, 18 * k, 13 * k)), 0.4);
  for (const [a, b] of [
    [-34, -74],
    [-14, -88],
    [6, -72],
    [22, -96],
    [36, -70],
    [-4, -108]
  ])
    piece(g, '#D8574F', E(x + a * k, y + b * k, 5.6 * k, 5.6 * k), 0.4);
};
const PAINT = {
  orchard(g) {
    ink(g, '#CBE4E2', box(0, 0, PANEL_W, PANEL_H));
    piece(g, '#F7F1E5', cloud(150, 52, 1), 0.5);
    piece(g, '#F7F1E5', cloud(520, 40, 0.8), 0.5);
    piece(
      g,
      '#B9D3A2',
      land([
        [0, 128],
        [180, 104],
        [380, 132],
        [560, 102],
        [680, 126]
      ]),
      0.5
    );
    // a farmhouse a good way off
    piece(g, '#F4E7D2', box(330, 94, 376, 128), 0.5);
    piece(
      g,
      '#C7614F',
      P([
        [324, 96],
        [353, 70],
        [382, 96]
      ]),
      0.5
    );
    ink(g, '#8D6A48', box(348, 108, 358, 128));
    piece(
      g,
      '#A3C486',
      land([
        [0, 164],
        [220, 152],
        [450, 166],
        [680, 154]
      ]),
      0.7
    );
    appleTree(g, 92, 196, 1.2);
    appleTree(g, 236, 186, 0.92);
    appleTree(g, 452, 188, 0.98);
    appleTree(g, 594, 198, 1.22);
    piece(
      g,
      '#8DB26F',
      land([
        [0, 200],
        [300, 194],
        [680, 202]
      ]),
      0.8
    );
  },
  night(g) {
    ink(g, '#333E6E', box(0, 0, PANEL_W, PANEL_H));
    ink(g, '#3E4A7E', E(340, 210, 420, 120));
    for (const [x, y, r] of [
      [60, 40, 5],
      [122, 92, 4],
      [176, 34, 6],
      [236, 74, 4],
      [292, 30, 5],
      [352, 62, 7],
      [410, 28, 4],
      [446, 84, 5],
      [630, 104, 5],
      [650, 40, 4],
      [84, 128, 4],
      [300, 104, 4],
      [500, 118, 4]
    ])
      piece(g, '#FFF0BE', star(x, y, r), 0.2);
    piece(
      g,
      '#F6D983',
      g => {
        g.arc(560, 62, 30, 0.6, 5.0);
        g.bezierCurveTo(540, 44, 546, 78, 584.8, 78.9);
        g.closePath();
      },
      0.6
    );
    // the sea far down, and the mountain's top she stands on
    ink(g, '#2B3560', box(0, 146, PANEL_W, PANEL_H));
    piece(
      g,
      '#6D659A',
      land([
        [0, 158],
        [70, 122],
        [150, 176],
        [420, 182],
        [560, 132],
        [680, 170]
      ]),
      0.8
    );
    piece(
      g,
      '#E3E1F0',
      P([
        [40, 138],
        [70, 118],
        [102, 142],
        [84, 138],
        [70, 146],
        [56, 138]
      ]),
      0.4
    );
    piece(
      g,
      '#5B7A72',
      land([
        [0, 200],
        [200, 192],
        [480, 196],
        [680, 188]
      ]),
      0.8
    );
  },
  cave(g) {
    ink(g, '#6A5F7C', box(0, 0, PANEL_W, PANEL_H));
    // the way in, far behind, with a bit of day in it
    piece(g, '#57506B', E(340, 160, 330, 146), 0.8);
    piece(g, '#4A4460', E(350, 168, 250, 118), 0.8);
    piece(g, '#CFE3D4', E(176, 150, 34, 48), 0.6);
    ink(g, '#A9C998', E(176, 182, 34, 18));
    for (const [x, w, h] of [
      [40, 40, 74],
      [116, 28, 48],
      [262, 34, 62],
      [334, 22, 36],
      [436, 36, 70],
      [540, 26, 46],
      [628, 44, 82]
    ])
      piece(
        g,
        '#7A6E8E',
        S([
          [x - w, -14],
          [x + w, -14],
          [x + w * 0.45, h * 0.5],
          [x, h],
          [x - w * 0.45, h * 0.5]
        ]),
        0.8
      );
    piece(
      g,
      '#7A6E8E',
      land([
        [0, 186],
        [160, 206],
        [430, 204],
        [600, 192],
        [680, 180]
      ]),
      0.8
    );
    // crystals and little glowing toadstools
    for (const [x, y, k, c] of [
      [500, 200, 1.1, '#9ED9CF'],
      [522, 204, 0.8, '#BBA6EA'],
      [482, 206, 0.7, '#F4A6C4'],
      [74, 200, 0.9, '#BBA6EA'],
      [92, 204, 0.7, '#9ED9CF']
    ])
      piece(
        g,
        c,
        P([
          [x - 9 * k, y],
          [x - 11 * k, y - 32 * k],
          [x, y - 52 * k],
          [x + 11 * k, y - 32 * k],
          [x + 9 * k, y]
        ]),
        0.6
      );
    for (const [x, y] of [
      [270, 208],
      [290, 212],
      [600, 198]
    ]) {
      piece(g, '#F4E9D6', C(x, y, x, y - 14, 3, 3), 0.4);
      piece(g, '#F6E3A0', E(x, y - 16, 11, 7), 0.5);
    }
  },
  sky(g) {
    ink(g, '#B5DBE8', box(0, 0, PANEL_W, PANEL_H));
    ink(g, '#C9E6EC', box(0, 110, PANEL_W, PANEL_H));
    piece(g, '#F7F1E5', cloud(120, 60, 1.1), 0.6);
    piece(g, '#F7F1E5', cloud(330, 40, 0.8), 0.6);
    // the sea, and the castle on its mountains a long way off
    piece(g, '#86BCCB', box(-10, 172, PANEL_W + 10, PANEL_H + 10), 0.4);
    piece(
      g,
      '#B9AED2',
      P([
        [424, 176],
        [462, 128],
        [484, 146],
        [520, 100],
        [552, 138],
        [580, 116],
        [640, 176]
      ]),
      0.7
    );
    piece(
      g,
      '#F7F1E5',
      P([
        [506, 118],
        [520, 100],
        [536, 119],
        [526, 116],
        [518, 122]
      ]),
      0.3
    );
    piece(g, '#F1E4D6', U(box(498, 108, 542, 150), box(512, 74, 528, 120)), 0.6);
    piece(
      g,
      '#E08FA6',
      P([
        [507, 76],
        [520, 48],
        [533, 76]
      ]),
      0.5
    );
    piece(
      g,
      '#E08FA6',
      P([
        [492, 110],
        [502, 90],
        [512, 110]
      ]),
      0.4
    );
    piece(
      g,
      '#E08FA6',
      P([
        [528, 110],
        [538, 90],
        [548, 110]
      ]),
      0.4
    );
    ink(g, '#F6D46A', E(520, 88, 3.4, 5));
    piece(g, '#F7F1E5', cloud(236, 128, 0.7), 0.5);
    piece(g, '#F7F1E5', cloud(620, 66, 0.8), 0.5);
  },
  wood(g) {
    ink(g, '#A9C9A6', box(0, 0, PANEL_W, PANEL_H));
    ink(g, '#C4DAB4', E(360, 150, 220, 90));
    for (const [x, w, c] of [
      [36, 13, '#8E7A66'],
      [250, 11, '#A3907A'],
      [300, 9, '#A3907A'],
      [420, 10, '#A3907A'],
      [646, 15, '#8E7A66'],
      [568, 11, '#99866F']
    ])
      piece(g, c, C(x, 226, x + 4, 10, w, w * 0.7), 0.6);
    // the witch's house: crooked, purple, a warm window
    piece(
      g,
      '#CDB49A',
      P([
        [112, 206],
        [104, 126],
        [196, 120],
        [204, 206]
      ]),
      0.8
    );
    piece(
      g,
      '#7E6096',
      S([
        [84, 134],
        [116, 96],
        [140, 44],
        [172, 26],
        [166, 48],
        [184, 90],
        [222, 126],
        [150, 128]
      ]),
      1
    );
    piece(g, '#F6D46A', E(172, 154, 14, 15), 0.5);
    line(g, '#8D6A48', 3, [
      [172, 139],
      [172, 169]
    ]);
    piece(
      g,
      '#7A5A3E',
      S([
        [120, 210],
        [118, 160],
        [134, 146],
        [150, 160],
        [150, 210]
      ]),
      0.5
    );
    // the leaves overhead: nobody flies out through these
    piece(
      g,
      '#6F9A66',
      U(
        E(30, 4, 90, 40),
        E(140, -6, 80, 34),
        E(250, 2, 84, 40),
        E(360, -4, 90, 36),
        E(470, 4, 84, 42),
        E(580, -2, 90, 40),
        E(670, 6, 70, 44)
      ),
      1
    );
    piece(g, '#86AE76', U(E(90, 0, 60, 24), E(300, -4, 66, 26), E(424, 0, 50, 22), E(616, -2, 60, 26)), 0.6);
    piece(
      g,
      '#87A86E',
      land([
        [0, 200],
        [240, 206],
        [460, 198],
        [680, 204]
      ]),
      0.8
    );
  },
  hill(g) {
    ink(g, '#CFE6E6', box(0, 0, PANEL_W, PANEL_H));
    ink(g, '#F6E6BE', E(470, 110, 190, 120));
    piece(g, '#F2C65C', E(486, 78, 38, 38), 0.8);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * 6.2832;
      piece(
        g,
        '#F6D983',
        C(486 + Math.cos(a) * 48, 78 + Math.sin(a) * 48, 486 + Math.cos(a) * 60, 78 + Math.sin(a) * 60, 4, 3),
        0.3
      );
    }
    piece(g, '#F7F1E5', cloud(230, 46, 0.8), 0.5);
    piece(g, '#93C4CF', box(-10, 146, PANEL_W + 10, PANEL_H + 10), 0.3);
    piece(
      g,
      '#B6A6CE',
      land([
        [0, 104],
        [60, 74],
        [140, 160],
        [380, 178],
        [600, 150],
        [680, 108]
      ]),
      0.9
    );
    piece(
      g,
      '#F7F1E5',
      P([
        [-10, 96],
        [30, 80],
        [60, 70],
        [96, 108],
        [76, 102],
        [60, 114],
        [40, 100],
        [16, 112],
        [-10, 104]
      ]),
      0.5
    );
    piece(
      g,
      '#F7F1E5',
      P([
        [690, 98],
        [640, 122],
        [612, 142],
        [634, 140],
        [650, 148],
        [690, 126]
      ]),
      0.5
    );
    piece(
      g,
      '#A9C98A',
      land([
        [0, 194],
        [230, 186],
        [470, 192],
        [680, 182]
      ]),
      0.8
    );
    for (const [x, y] of [
      [250, 192],
      [276, 194],
      [404, 196]
    ]) {
      piece(g, '#F4A6C4', E(x, y - 8, 5, 5), 0.3);
      ink(g, '#F6D46A', E(x, y - 8, 2, 2));
    }
  }
};
/** the witch's pot over its fire, and the bank of cloud one stands on in the sky: cards of their own on the stage */
export const POT = {
  w: 200,
  h: 210,
  draw(g) {
    for (const [x, h, c] of [
      [58, 34, '#F2B56B'],
      [100, 44, '#F2D86B'],
      [140, 30, '#E98F6F']
    ])
      piece(
        g,
        c,
        S([
          [x - 16, 204],
          [x - 12, 204 - h * 0.5],
          [x, 200 - h * 1.5],
          [x + 12, 204 - h * 0.5],
          [x + 16, 204]
        ]),
        0.4
      );
    piece(g, '#5E4A6E', U(C(60, 160, 52, 192, 8, 6), C(140, 160, 148, 192, 8, 6)), 0.6);
    piece(
      g,
      '#8A6F9C',
      S([
        [26, 36],
        [8, 86],
        [22, 134],
        [60, 172],
        [140, 172],
        [178, 134],
        [192, 86],
        [174, 36]
      ])
    );
    ink(g, 'rgba(255,245,255,.22)', E(58, 84, 14, 30, -0.3));
    piece(g, '#6F5A80', E(100, 36, 86, 15), 0.8);
    ink(g, '#A8D8B4', E(100, 34, 68, 8));
  }
};
export const CLOUDS = {
  w: 880,
  h: 90,
  draw(g) {
    const b = [];
    for (let i = 0; i < 16; i++) b.push(E(30 + i * 55, 56 + (i % 2) * 6, 40, 26 + (i % 3) * 5));
    piece(g, '#DCE8EE', U(...b.map((_, i) => E(52 + i * 52, 50, 36, 28))));
    piece(g, '#F7F1E5', U(...b));
  }
};
const panels = [];
/** one place, painted once: a canvas PANEL_W x PANEL_H */
export function panelOf(p) {
  if (!panels[p]) {
    const c = document.createElement('canvas');
    c.width = PANEL_W;
    c.height = PANEL_H;
    const g = c.getContext('2d');
    g.colour = true;
    PAINT[PLACES[p].name](g);
    panels[p] = c;
  }
  return panels[p];
}
/** the whole roll: the six places side by side */
export function rollTex() {
  const t = lazyTex(() => {
    const c = document.createElement('canvas');
    c.width = PANEL_W * PLACES.length;
    c.height = PANEL_H;
    const g = c.getContext('2d');
    PLACES.forEach((_, p) => {
      g.drawImage(panelOf(p), p * PANEL_W, 0);
      // (a seam where two sheets are glued together)
      g.fillStyle = 'rgba(244,234,214,.9)';
      g.fillRect(p * PANEL_W - 3, 0, 6, PANEL_H);
    });
    g.fillRect(c.width - 3, 0, 3, PANEL_H);
    return c;
  });
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.repeat.set(1 / PLACES.length, 1);
  t.anisotropy = 4;
  return t;
}

/* ---------------- the old playbill ---------------- */
export const PIC_W = 236,
  PIC_H = 196;
// what each little picture shows (her own adventure, as it was), and where the paint wore away: [x, y, rx, ry] of the
// picture's size. What is left asks the question: what lay there, that she holds up her arms? What was the egg warm in?
const BILL = [
  {
    sc: { fenna: [-0.42, 0], egg: [0.36, 0] },
    arms: 'fenna',
    worn: [
      [0.72, 0.66, 0.25, 0.3],
      [0.1, 0.12, 0.16, 0.14]
    ]
  },
  {
    sc: { witch: [-0.42, 0], mushroom: [-0.42, 'witch'], pumpkin: [0.92, 0] },
    tiny: 'pumpkin',
    pot: 0.4,
    steam: ['#A8D8B4', '#CFEBC6'],
    worn: [
      [0.42, 0.5, 0.15, 0.2],
      [0.86, 0.14, 0.2, 0.16]
    ]
  },
  {
    sc: { nest: [0, 0], egg: [0, 'nest'] },
    worn: [
      [0.5, 0.9, 0.36, 0.17],
      [0.08, 0.5, 0.13, 0.2]
    ]
  },
  { sc: { nest: [0, 0], egg: [0, 'nest'] }, open: true, rays: true, worn: [[0.5, 0.7, 0.27, 0.33]] },
  {
    sc: { baby: [-0.1, 0], apple: [-0.1, 'baby'] },
    hearts: true,
    worn: [
      [0.68, 0.86, 0.17, 0.17],
      [0.2, 0.2, 0.24, 0.24],
      [0.8, 0.2, 0.2, 0.24]
    ]
  },
  {
    sc: { witch: [-0.5, 0], feathers: [-0.5, 'witch'], baby: [1.02, 0] },
    pot: 0.3,
    steam: ['#D9C7F2', '#F6D3E2'],
    worn: [
      [0.4, 0.5, 0.16, 0.22],
      [0.1, 0.14, 0.18, 0.18]
    ]
  },
  {
    sc: { baby: [0, 0], wings: [0, 'baby'] },
    up: 0.42,
    worn: [
      [0.2, 0.46, 0.17, 0.24],
      [0.8, 0.46, 0.17, 0.24]
    ]
  }
];
/** the little picture of scene `sc` in place `p`, painted from the very figures on the stage */
function paintPic(p, sc, o = {}) {
  const c = document.createElement('canvas');
  c.width = PIC_W;
  c.height = PIC_H;
  const g = c.getContext('2d'),
    k = PIC_H / PANEL_H,
    lay = layoutOf(sc),
    xs = Object.values(lay).map(q => q.x),
    mid = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : 0,
    wide = xs.length ? Math.max(...xs) - Math.min(...xs) : 0,
    // (everybody fits, and as big as that allows)
    s = Math.min(1.34, 1.9 / (wide + 0.75)) * (PIC_H / 1.5),
    X = x => PIC_W / 2 + (x - mid) * s,
    foot = PIC_H - 12;
  g.colour = true;
  g.drawImage(panelOf(p), PIC_W / 2 - (PANEL_W / 2 + (PLACES[p].name === 'hill' ? 90 : 0)) * k, 0, PANEL_W * k, PIC_H);
  if (o.rays)
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.2832,
        r = i % 2 ? 92 : 78;
      piece(
        g,
        '#F6D983',
        P([
          [118 + Math.cos(a - 0.09) * 40, 128 + Math.sin(a - 0.09) * 40],
          [118 + Math.cos(a) * r, 128 + Math.sin(a) * r],
          [118 + Math.cos(a + 0.09) * 40, 128 + Math.sin(a + 0.09) * 40]
        ]),
        0.2
      );
    }
  if (o.pot !== undefined) {
    const [px, w] = [X(o.pot), 74];
    const pc = potPic();
    for (const [dx, dy, r, i] of [
      [-6, -78, 15, 0],
      [12, -96, 18, 1],
      [-10, -118, 20, 0],
      [14, -134, 15, 1]
    ])
      piece(g, o.steam[i], E(px + dx, foot + dy, r, r * 0.9), 0.4);
    g.drawImage(pc, px - w / 2, foot - w * 1.05, w, w * 1.05);
  }
  for (const n of Object.keys(lay).sort((a, b) => lay[a].z - lay[b].z)) {
    const f = o.arms === n ? 1 : o.open && n === 'egg' ? 2 : frameOf(sc, n),
      small = o.tiny === n ? 0.5 : 1,
      h = WOOD[n].H * s * small,
      w = widthOf(n) * s * small,
      q = lay[n];
    g.drawImage(woodOf(n, f), X(q.x) - w / 2, foot - (q.y + (o.up || 0)) * s - h, w, h);
  }
  if (o.hearts)
    for (const [x, y, r] of [
      [64, 74, 9],
      [178, 62, 8],
      [152, 40, 6]
    ])
      piece(
        g,
        '#F28DB0',
        U(
          E(x - r * 0.5, y, r * 0.62, r * 0.62),
          E(x + r * 0.5, y, r * 0.62, r * 0.62),
          P([
            [x - r, y + 2],
            [x + r, y + 2],
            [x, y + r * 1.3]
          ])
        ),
        0.3
      );
  return c;
}
let potC = null;
const potPic = () => {
  if (potC) return potC;
  potC = document.createElement('canvas');
  potC.width = 200;
  potC.height = 210;
  const g = potC.getContext('2d');
  g.colour = true;
  POT.draw(g);
  return potC;
};
/** picture k of the playbill as it once was */
export const oldPic = (k, p) => paintPic(p, BILL[k].sc, BILL[k]);
/** and as she played it herself: her own scene, with whoever she put in it */
export const herPic = (k, p, sc) => paintPic(p, sc, { ...BILL[k], arms: null, tiny: null, up: k === 6 ? 0.3 : 0 });
/** the wear over picture k: bare board where the paint came off, its edge torn, and the rest gone pale */
export function wearPic(k) {
  const c = document.createElement('canvas');
  c.width = PIC_W;
  c.height = PIC_H;
  const g = c.getContext('2d'),
    R = rng(k * 77 + 5);
  g.fillStyle = 'rgba(226,206,170,.34)';
  g.fillRect(0, 0, PIC_W, PIC_H);
  const torn = ([x, y, rx, ry], grow) => {
    const Q = rng(Math.round(x * 100) + k * 9);
    g.beginPath();
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * 6.2832,
        r = 0.86 + Q() * 0.28;
      g.lineTo(
        (x + Math.cos(a) * rx * r) * PIC_W + Math.cos(a) * grow,
        (y + Math.sin(a) * ry * r) * PIC_H + Math.sin(a) * grow
      );
    }
    g.closePath();
    g.fill();
  };
  const worn = BILL[k].worn;
  g.fillStyle = '#F6EDDC';
  for (const q of worn) torn(q, 6);
  g.fillStyle = '#C9AC7E';
  for (const q of worn) torn(q, 0);
  // the board's grain, and a few cracks in the paint
  g.globalCompositeOperation = 'source-atop';
  for (let y = 4; y < PIC_H; y += 9 + R() * 8) {
    g.strokeStyle = 'rgba(120,84,48,.13)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(0, y);
    g.bezierCurveTo(80, y + R() * 8, 160, y - R() * 8, PIC_W, y + R() * 6);
    g.stroke();
  }
  return c;
}
/** a sheet of paint for a picture's card, from a canvas made when it is first shown */
export function picTex(make) {
  const t = lazyTex(make);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
