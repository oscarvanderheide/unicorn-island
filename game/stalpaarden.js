// The three royal horses of the castle's stables (stallen.js), cut from paper by the same pair of scissors as the unicorns
// (docs/STYLE.md), and jointed like paper puppets: a neck and a head that turn on brass split pins.
//   OUD     the huge old grey: feathered feet, a grey nose, heavy eyelids. Body, tail, neck, head and ear are cards of their own
//   VEULEN  the shy foal, all legs, with a brush for a mane
//   IJDEL   the vain chestnut: body, neck and head in one, and an ear. His long flaxen mane is no drawing: its locks are
//           separate strips of paper that hang and are combed (stallen.js)
// 100 drawing units are one step in the world, in every drawing here. All face right.
import { THREE, PAPER, paperBump, lazyTex } from './kit.js';
import { cutout, E, S, C, U, piece, ink, line, eye } from './cut.js';

const DARK = '#33262E',
  PI = Math.PI,
  arc = (x, y, r, a0, a1, n = 7) =>
    Array.from({ length: n + 1 }, (_, i) => [
      x + Math.cos(a0 + ((a1 - a0) * i) / n) * r,
      y + Math.sin(a0 + ((a1 - a0) * i) / n) * r
    ]),
  /** a shut eye, its lid hanging down */
  shut = (g, x, y, r, w = 3) => line(g, DARK, w, arc(x, y - r * 0.4, r, 0.15 * PI, 0.85 * PI)),
  cheek = (g, x, y, rx, ry, a = 0.35) => ink(g, `rgba(240,120,150,${a})`, E(x, y, rx, ry)),
  /** draw something turned by `a` about (x, y), with (x, y) as its middle */
  turned = (g, x, y, a, fn) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    fn();
    g.restore();
  },
  PIN = '#E6B748',
  PIN2 = '#CF9C35',
  /** the split pin a joint turns on */
  pin = (g, x, y, r = 6) => {
    piece(g, PIN, E(x, y, r, r), 0.6);
    line(g, PIN2, 1.8, [
      [x - r * 0.5, y + r * 0.3],
      [x + r * 0.5, y - r * 0.3]
    ]);
  };

/** a paper puppet's piece: drawing D on a card that turns about its point `at`; `frame(i)` shows another of its drawings.
 *  Only what is drawn takes a finger, not the card's empty corners */
export function puppet(D, res = 2) {
  const W = D.w / 100,
    H = D.h / 100,
    maps = Array.from({ length: D.frames || 1 }, (_, i) => {
      const t = lazyTex(() => cutout(D.w, D.h, g => D.draw(g, i), PAPER, res));
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      return t;
    }),
    geo = new THREE.PlaneGeometry(W, H);
  geo.translate(W / 2 - D.at[0] / 100, D.at[1] / 100 - H / 2, 0);
  const m = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({
      map: maps[0],
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.9,
      bumpMap: paperBump,
      bumpScale: 0.6
    })
  );
  m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking,
    map: maps[0],
    alphaTest: 0.5
  });
  m.userData.live = true;
  const alpha = new Map(),
    cast = THREE.Mesh.prototype.raycast;
  let now = 0;
  m.raycast = function (rc, out) {
    const tmp = [];
    cast.call(this, rc, tmp);
    for (const h of tmp) {
      let cv = alpha.get(now);
      if (!cv) {
        const c = maps[now].image;
        alpha.set(now, (cv = c.getContext('2d').getImageData(0, 0, c.width, c.height)));
      }
      const px = Math.round(h.uv.x * (cv.width - 1)),
        py = Math.round((1 - h.uv.y) * (cv.height - 1));
      if (cv.data[(py * cv.width + px) * 4 + 3] > 128) out.push(h);
    }
  };
  m.frame = i => {
    if (i === now || !maps[i]) return;
    now = i;
    m.material.map = m.customDepthMaterial.map = maps[i];
  };
  return m;
}

/* ---------------- the old one ---------------- */
const O = {
  c: '#A9ABBA',
  c2: '#8F91A4',
  c3: '#BFC0CB',
  mane: '#62607A',
  mane2: '#545269',
  sock: '#F1E7D6',
  sock2: '#DDD0BC',
  hoof: '#6B6070',
  nose: '#D9C7C4',
  strap: '#C98F8A'
};
/** one of his feet: a great tuft of long hair over a round hoof */
const foot = (g, x, y, far) => {
  piece(g, far ? '#5A5162' : O.hoof, E(x + 4, y - 9, 33, 12));
  piece(
    g,
    far ? O.sock2 : O.sock,
    S([
      [x - 24, y - 72],
      [x + 22, y - 74],
      [x + 34, y - 34],
      [x + 42, y - 9],
      [x + 22, y - 15],
      [x + 10, y - 6],
      [x - 6, y - 14],
      [x - 20, y - 5],
      [x - 38, y - 12],
      [x - 34, y - 36]
    ])
  );
  if (!far)
    for (const [a, b] of [
      [-14, -20],
      [2, -24],
      [18, -22]
    ])
      line(g, O.sock2, 2.4, [
        [x + a, y - 46],
        [x + a * 1.25, y + b]
      ]);
};
export const OUD = {
  body: {
    w: 356,
    h: 330,
    at: [178, 320],
    draw(g) {
      // the far legs
      piece(g, O.c2, C(60, 200, 56, 276, 30, 24));
      foot(g, 54, 318, true);
      piece(g, O.c2, C(274, 190, 282, 276, 30, 23));
      foot(g, 284, 318, true);
      // the barrel, the great round behind, the chest
      piece(
        g,
        O.c,
        S([
          [26, 96],
          [58, 48],
          [120, 58],
          [186, 62],
          [250, 40],
          [304, 74],
          [318, 134],
          [286, 190],
          [214, 208],
          [130, 212],
          [52, 204],
          [18, 150]
        ])
      );
      // dapples, like big soft coins
      for (const [x, y, r] of [
        [70, 92, 15],
        [104, 112, 11],
        [58, 128, 11],
        [92, 146, 13],
        [140, 96, 10],
        [126, 134, 9]
      ])
        ink(g, O.c3, E(x, y, r, r * 0.86));
      // the near legs
      piece(g, O.c, U(E(72, 160, 48, 56), C(72, 180, 80, 276, 38, 25)));
      foot(g, 80, 320);
      piece(g, O.c, C(250, 160, 250, 276, 38, 25));
      foot(g, 252, 320);
    }
  },
  tail: {
    w: 110,
    h: 210,
    at: [74, 22],
    draw(g) {
      piece(
        g,
        O.mane2,
        S([
          [62, 12],
          [86, 16],
          [82, 60],
          [70, 120],
          [56, 176],
          [34, 196],
          [30, 150],
          [22, 104],
          [40, 48]
        ])
      );
      piece(
        g,
        O.mane,
        S([
          [68, 14],
          [88, 24],
          [88, 74],
          [84, 130],
          [70, 172],
          [58, 140],
          [54, 84],
          [58, 36]
        ]),
        0.7
      );
    }
  },
  // it points up; it turns on the pin at its foot, and the head on the other one, 130 above
  neck: {
    w: 200,
    h: 246,
    at: [100, 186],
    len: 1.3,
    draw(g) {
      piece(
        g,
        O.c,
        S([
          [40, 214],
          [44, 160],
          [62, 100],
          [68, 52],
          [96, 22],
          [130, 40],
          [138, 78],
          [146, 130],
          [166, 176],
          [158, 224],
          [100, 236]
        ])
      );
      // the mane falls over it in broad heavy locks
      for (const [x, y, l, k] of [
        [52, 178, 58, 1],
        [54, 146, 62, 0],
        [60, 114, 62, 1],
        [66, 84, 58, 0],
        [74, 54, 54, 1],
        [84, 30, 46, 0]
      ])
        piece(
          g,
          k ? O.mane2 : O.mane,
          S([
            [x - 16, y - 12],
            [x + 10, y - 16],
            [x + 26, y + l * 0.3],
            [x + 24, y + l * 0.72],
            [x + 8, y + l],
            [x - 2, y + l * 0.62],
            [x - 18, y + l * 0.3]
          ]),
          0.7
        );
      pin(g, 104, 188, 7);
    }
  },
  // it points right. Frames: the eyes (0 half shut, his own way of looking; 1 shut; 2 wide) + 3 for a chewing mouth
  head: {
    w: 196,
    h: 168,
    at: [52, 74],
    nose: [1.16, -0.2],
    frames: 6,
    draw(g, f = 0) {
      const eyes = f % 3,
        chew = f > 2;
      // the lower lip, hanging a little
      piece(g, O.nose, E(chew ? 142 : 148, chew ? 122 : 116, 22, 13, chew ? 0.3 : 0.12));
      piece(
        g,
        O.c,
        S([
          [24, 76],
          [34, 38],
          [72, 32],
          [116, 50],
          [156, 66],
          [176, 88],
          [170, 112],
          [140, 120],
          [104, 116],
          [78, 128],
          [44, 122]
        ])
      );
      // the broad blaze down his long nose, the soft grey muzzle
      piece(
        g,
        O.sock,
        S([
          [66, 32],
          [92, 38],
          [130, 54],
          [164, 72],
          [158, 84],
          [128, 74],
          [92, 58],
          [68, 46]
        ]),
        0.4
      );
      piece(g, O.nose, E(156, 94, 27, 24, 0.35), 0.5);
      ink(g, '#8C7478', E(170, 86, 4.6, 6.4, 0.5));
      line(g, '#8C6E74', 2.6, [
        [173, 109],
        [160, 115],
        [146, 112],
        [137, 104]
      ]);
      for (const [x, y] of [
        [150, 100],
        [156, 106],
        [146, 92]
      ])
        ink(g, '#B79F9E', E(x, y, 1.5, 1.5));
      // the halter
      line(g, O.strap, 6, [
        [50, 48],
        [62, 88],
        [76, 118]
      ]);
      line(g, O.strap, 6, [
        [122, 56],
        [124, 84],
        [116, 114]
      ]);
      line(g, O.strap, 6, [
        [65, 94],
        [122, 86]
      ]);
      piece(g, PIN, E(66, 95, 6, 6), 0.4);
      piece(g, PIN, E(122, 86, 6, 6), 0.4);
      // the eye under its heavy lid, with the wrinkles of somebody who smiles a lot
      if (eyes === 1) shut(g, 92, 74, 9, 3.4);
      else {
        eye(g, 92, 74, eyes === 2 ? 9.4 : 8.8);
        if (!eyes) {
          ink(g, O.c, U(E(92, 63.5, 12, 7.5)));
          line(g, '#6E6F83', 2.6, [
            [80, 75],
            [86, 69.6],
            [93, 68],
            [100, 70],
            [105, 75.6]
          ]);
        }
      }
      line(g, O.c2, 2.2, arc(90, 72, 15, 0.25 * PI, 0.6 * PI));
      cheek(g, 88, 100, 12, 8);
      // the forelock, between his ears and over his brow
      piece(
        g,
        O.mane,
        S([
          [26, 36],
          [44, 16],
          [66, 24],
          [86, 40],
          [92, 58],
          [74, 54],
          [62, 58],
          [48, 46]
        ]),
        0.7
      );
    }
  },
  ear: {
    w: 60,
    h: 84,
    at: [30, 68],
    draw(g) {
      piece(
        g,
        O.c,
        S([
          [12, 72],
          [8, 40],
          [28, 4],
          [34, 6],
          [48, 42],
          [44, 72],
          [28, 80]
        ])
      );
      ink(
        g,
        '#C9A9AE',
        S([
          [20, 62],
          [18, 42],
          [30, 20],
          [38, 44],
          [34, 64]
        ])
      );
    }
  }
};

/* ---------------- the shy one ---------------- */
const V = {
  c: '#E3BE92',
  c2: '#CDA276',
  sock: '#FBF3E4',
  mane: '#8D6A52',
  mane2: '#775642',
  hoof: '#7C6256',
  nose: '#F2DCC8'
};
/** the foal's head, its neck's end in the middle of the drawing: eyes 0 open, 1 shut, 2 wide */
function foalHead(g, eyes, ears = 0) {
  piece(
    g,
    V.c2,
    S([
      [-14, -16],
      [-20 - ears * 4, -44],
      [-8, -50],
      [4, -20]
    ]),
    0.6
  );
  piece(g, V.c, U(E(6, -4, 27, 23), E(29, 7, 18, 14)));
  piece(g, V.nose, E(36, 10, 12.5, 10.5), 0.5);
  ink(g, '#A07F72', E(41, 6, 2.2, 2.6));
  line(g, '#A06A68', 1.9, arc(36, 11, 6, 0.2 * PI, 0.75 * PI));
  // a star on the forehead
  ink(g, V.sock, E(20, -16, 5.4, 4));
  piece(
    g,
    V.c,
    S([
      [-8, -18],
      [-10 - ears * 5, -50],
      [6, -52],
      [14, -20]
    ]),
    0.6
  );
  ink(
    g,
    '#EDB9A8',
    S([
      [-3, -24],
      [-4 - ears * 4, -42],
      [5, -43],
      [8, -24]
    ])
  );
  if (eyes === 1) shut(g, 14, -2, 6.4, 2.4);
  else eye(g, 14, -3, eyes === 2 ? 7.2 : 6);
  cheek(g, 12, 11, 7, 5, 0.42);
}
const hoofs = (g, x, y, far) => piece(g, far ? '#6B5349' : V.hoof, E(x + 1.5, y, 9, 5.6), 0.5),
  leg = (g, x0, y0, x1, y1, x2, far) => {
    piece(g, far ? V.c2 : V.c, U(C(x0, y0, x1, y1, 11, 7.4), C(x1, y1, x2, 176, 7.4, 6.4)));
    piece(g, far ? '#EADFCB' : V.sock, C(x2 + (x1 - x2) * 0.25, 166, x2, 182, 7.6, 8), 0.4);
    hoofs(g, x2, 188, far);
  };
// 0 stands, 1 and 2 walk, 3 stretches its nose forward and down, 4 lies curled up asleep, 5 stands with its eyes shut,
// 6 startled: legs wide, ears up, 7 eats off the ground, 8 its nose up, to somebody taller
export const VEULEN = {
  w: 200,
  h: 200,
  frames: 9,
  size: 1.06,
  draw(g, f = 0) {
    if (f === 4) {
      // folded up small in the straw
      piece(g, V.c2, C(118, 176, 158, 184, 10, 7));
      piece(g, V.sock, C(152, 183, 166, 185, 7), 0.4);
      piece(g, V.mane, U(E(38, 158, 12, 10), E(30, 172, 10, 11)));
      piece(g, V.c, E(88, 158, 56, 33));
      piece(g, V.c, C(60, 178, 108, 186, 11, 7));
      piece(g, V.sock, C(104, 185, 116, 186, 7), 0.4);
      hoofs(g, 124, 187);
      piece(g, V.mane, U(E(108, 122, 10, 11), E(100, 134, 10, 10)), 0.7);
      turned(g, 134, 152, 0.34, () => foalHead(g, 1));
      return;
    }
    const st = f === 1 ? 1 : f === 2 ? -1 : 0,
      wide = f === 6 ? 1 : 0,
      low = f === 3 || f === 7;
    leg(g, 66, 120, 64 - st * 9 - wide * 10, 150, 62 - st * 17 - wide * 15, true);
    leg(g, 116, 120, 120 + st * 9 + wide * 8, 150, 120 + st * 17 + wide * 16, true);
    // a fluffy brush of a tail
    piece(
      g,
      V.mane,
      wide
        ? U(E(32, 84, 11, 9), E(24, 74, 10, 9), E(18, 62, 8, 8))
        : U(E(34, 104, 10, 11), E(28, 118, 10, 11), E(26, 132, 8, 9))
    );
    piece(g, V.c, E(86, 110, 50, 29));
    leg(g, 54, 122, 50 + st * 9 - wide * 6, 150, 52 + st * 17 - wide * 12);
    leg(g, 110, 124, 108 - st * 9 + wide * 6, 150, 108 - st * 17 + wide * 12);
    // the neck, the head on it, the brush of a mane along its back
    const [hx, hy, a] =
      f === 7
        ? [150, 150, 0.95]
        : f === 3
          ? [152, 86, 0.36]
          : f === 8
            ? [138, 52, -0.42]
            : wide
              ? [132, 62, -0.1]
              : [138, 62, 0.08];
    const nx = 116,
      ny = 98;
    for (let i = 0; i < 6; i++) {
      const k = 0.1 + i * 0.17,
        x = nx + (hx - nx) * k,
        y = ny + (hy - ny) * k,
        l = Math.hypot(hx - nx, hy - ny) || 1,
        px = (hy - ny) / l,
        py = -(hx - nx) / l;
      piece(g, i % 2 ? V.mane2 : V.mane, E(x + px * 18, y + py * 18, 9.5, 8.5), 0.5);
    }
    piece(g, V.c, C(nx - 4, ny + 4, hx - 4, hy + 4, 21, 15));
    turned(g, hx, hy, a, () => {
      foalHead(g, f === 5 ? 1 : wide ? 2 : 0, wide);
      piece(g, V.mane, U(E(-6, -26, 8, 7), E(4, -25, 7, 6)), 0.5);
    });
    if (low) return;
  }
};

/* ---------------- the vain one ---------------- */
const Y = {
  c: '#C98B6B',
  c2: '#B07557',
  sock: '#FBF1DF',
  nose: '#EBC9B4',
  strap: '#B79FDE'
};
// the locks of his mane hang from these points of his neck's crest (in the neck's drawing), from behind his ears to his
// shoulder; the last two are the forelock
export const CREST = [
  [111, 42],
  [100, 47],
  [90, 55],
  [82, 65],
  [76, 77],
  [71, 90],
  [67, 104],
  [62, 118],
  [56, 132],
  [49, 146]
];
export const LOK = [
  [122, 38],
  [128, 40]
];
export const IJDEL = {
  body: {
    w: 250,
    h: 240,
    at: [125, 230],
    draw(g) {
      piece(g, Y.c2, C(64, 150, 60, 212, 18, 11));
      piece(g, Y.c2, C(196, 150, 200, 212, 17, 11));
      // his tail, tied up in a bow
      piece(g, '#F3E2BF', U(E(24, 92, 15, 20, 0.3), E(18, 122, 13, 24), E(22, 156, 11, 20)));
      piece(g, Y.strap, U(E(20, 100, 11, 7, 0.6), E(34, 102, 10, 7, -0.6)), 0.7);
      piece(
        g,
        Y.c,
        S([
          [24, 88],
          [48, 52],
          [104, 60],
          [160, 58],
          [206, 40],
          [232, 80],
          [228, 132],
          [180, 156],
          [100, 160],
          [36, 148]
        ])
      );
      piece(g, Y.c, C(58, 140, 66, 212, 22, 12));
      piece(g, Y.c, C(188, 140, 186, 212, 20, 12));
    }
  },
  neck: {
    w: 214,
    h: 220,
    at: [66, 184],
    nose: [1.2, 0.72],
    // Frames: 0 looks down his nose, 1 eyes shut, 2 put out: eyes wide; + 3 chewing
    frames: 6,
    draw(g, f = 0) {
      const eyes = f % 3,
        chew = f > 2;
      piece(
        g,
        Y.c,
        S([
          [22, 206],
          [34, 150],
          [62, 104],
          [82, 62],
          [112, 34],
          [146, 44],
          [146, 86],
          [122, 118],
          [112, 156],
          [104, 200],
          [62, 216]
        ])
      );
      piece(g, Y.nose, E(chew ? 180 : 184, chew ? 128 : 123, 14, 9, 0.5), 0.6);
      piece(
        g,
        Y.c,
        S([
          [106, 52],
          [122, 26],
          [152, 36],
          [178, 72],
          [204, 104],
          [200, 126],
          [178, 124],
          [152, 106],
          [128, 102],
          [108, 84]
        ])
      );
      // a narrow blaze, a pink nose held high
      piece(
        g,
        Y.sock,
        S([
          [146, 34],
          [158, 42],
          [184, 74],
          [200, 98],
          [190, 98],
          [170, 74],
          [148, 48]
        ]),
        0.4
      );
      piece(g, Y.nose, E(194, 112, 14, 14, 0.4), 0.5);
      ink(g, '#96645A', E(202, 107, 2.8, 3.8, 0.4));
      line(g, '#8F5A55', 2.2, [
        [203, 121],
        [193, 122],
        [184, 117]
      ]);
      line(g, Y.strap, 4.6, [
        [112, 58],
        [128, 82],
        [134, 102]
      ]);
      line(g, Y.strap, 4.6, [
        [178, 72],
        [172, 92],
        [162, 110]
      ]);
      line(g, Y.strap, 4.6, [
        [130, 86],
        [172, 92]
      ]);
      piece(g, PIN, E(130, 86, 4.6, 4.6), 0.4);
      piece(g, PIN, E(172, 92, 4.6, 4.6), 0.4);
      if (eyes === 1) shut(g, 148, 68, 7, 2.8);
      else {
        eye(g, 148, 66, eyes === 2 ? 7.4 : 6.4);
        // (he looks down his nose at everybody: the lid half over it)
        if (!eyes)
          line(g, '#7E4C3C', 3, [
            [139, 62],
            [148, 59.5],
            [157, 63]
          ]);
      }
      cheek(g, 146, 86, 8, 5.6, 0.4);
      pin(g, 66, 184, 6);
    }
  },
  ear: {
    w: 46,
    h: 64,
    at: [23, 52],
    draw(g) {
      piece(
        g,
        Y.c,
        S([
          [9, 56],
          [8, 32],
          [22, 4],
          [27, 5],
          [38, 32],
          [35, 56],
          [22, 62]
        ])
      );
      ink(
        g,
        '#EDB9A8',
        S([
          [16, 48],
          [15, 32],
          [24, 15],
          [30, 34],
          [27, 49]
        ])
      );
    }
  }
};
