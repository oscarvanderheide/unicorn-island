// The forest's crossing (Oscar, 2026-11-29: "a signpost would be nice but it needs more. its just a weird place. you can
// redesign some paths and whatnot"). The paths from the bridge, to the cave, to the cabin and the witch, and east to the
// orchard and the oak all start at one round place now: an old silver beech at its back, a signpost on a ring of trodden
// earth where three of the ways meet, six berry plants in small groups at its rim and the wood's pines round it. It is where hide and seek is played:
//   a tap on the beech   she walks up to it and her sister comes running. She turns her back to the trunk, her hands over
//                        her eyes, and counts (ten notes, a paper number floating up with each), all of it in the picture.
//                        Her sister runs off towards the place she has in mind: which side she leaves by is the first clue
//   then                 the picture opens on the whole clearing. She is under a heap of leaves, up in the beech, behind a
//                        pine, the hollow stump, the big fern or the thin post of the signpost, or in the fallen log. Right
//                        away and every few seconds her place gives a sign: the heap trembles and a tuft of hair sticks out,
//                        two feet dangle out of the crown, she leans out beside the pine, looks over the fern. After a while
//                        she stays half out, giggling. A tap on a place (or a walk through a heap): she looks. The wrong one
//                        answers too: leaves fly, a bird flutters out of the pine, a beetle walks out of the log. The right
//                        one: her sister jumps up laughing (a coin, the first time)
//   again                her sister waits by the beech a while: a tap on the beech and she hides somewhere else, never twice
//                        running in the same kind of place. Walk off and she runs home
// The signpost is one card cut like the rest (STYLE.md): four boards with pictures, no words, pointing the way the paths go:
// the egg's cave (up and right), the witch (left), the treehouse (right), the village (down and right, the bridge).
import { THREE, rng } from './kit.js';
import { boughSwing } from './boughswing.js';
import { prints } from './walkfx.js';
import { standCard, partCard } from './cardfield.js';
import { E, S as SM, C, U, P, piece, ink, line } from './cut.js';
import { come, run, home, mine, seen } from './sister.js';

/* ---------------- the signpost card ---------------- */
const WOOD = '#B48A5E',
  WOOD2 = '#8D6A48',
  BOARD = '#F3E6CC',
  BOARD2 = '#D9C3A0';
/** an arrow board from (x, y) (its middle), `w` long, pointing `dir` (1 right, -1 left), tipped by `tilt` radians */
function board(g, x, y, w, dir, tilt, icon) {
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.scale(dir, 1);
  const h = 46,
    half = w / 2;
  piece(
    g,
    BOARD2,
    P([
      [-half, -h / 2],
      [half - 18, -h / 2],
      [half + 6, 0],
      [half - 18, h / 2],
      [-half, h / 2]
    ])
  );
  ink(
    g,
    BOARD,
    P([
      [-half + 4, -h / 2 + 4],
      [half - 20, -h / 2 + 4],
      [half - 1, 0],
      [half - 20, h / 2 - 4],
      [-half + 4, h / 2 - 4]
    ])
  );
  ink(g, WOOD2, E(-half + 9, 0, 3, 3));
  ink(g, WOOD2, E(half - 24, 0, 3, 3)); // two nails
  g.scale(dir, 1);
  icon(g, -dir * 6);
  g.restore();
}
const icons = {
  grot: (g, x) => {
    piece(
      g,
      '#A9A2B8',
      SM([
        [x - 27, 18],
        [x - 24, 2],
        [x - 13, -14],
        [x + 2, -20],
        [x + 17, -13],
        [x + 26, 2],
        [x + 28, 18]
      ])
    );
    ink(
      g,
      '#CBC5D6',
      SM([
        [x - 17, -3],
        [x - 8, -13],
        [x + 6, -16],
        [x + 1, -9],
        [x - 10, -1]
      ])
    );
    ink(
      g,
      '#3E3850',
      SM([
        [x - 11, 18],
        [x - 10, 3],
        [x - 5, -5],
        [x + 1, -7],
        [x + 7, -4],
        [x + 11, 4],
        [x + 12, 18]
      ])
    );
    ink(g, '#7FA676', E(x, 19, 28, 3));
  }, // the cave: a hump of rock with a big dark mouth (Oscar: show the cave, not the egg)
  heks: (g, x) => {
    piece(
      g,
      '#7A4F9A',
      P([
        [x - 20, 14],
        [x + 20, 14],
        [x + 8, 8],
        [x + 4, -18],
        [x - 4, -12],
        [x - 9, 8]
      ])
    );
    ink(
      g,
      '#C7B4EE',
      P([
        [x - 9, 6],
        [x + 8, 6],
        [x + 9, 10],
        [x - 10, 10]
      ])
    );
    ink(g, '#F2C83F', E(x + 1, -2, 3, 3));
  },
  hut: (g, x) => {
    piece(g, '#608449', U(E(x - 10, -5, 9, 10), E(x + 10, -5, 9, 10), E(x, -10, 12, 8)));
    ink(g, '#795035', C(x, 2, x, 16, 3));
    ink(
      g,
      '#f4cc87',
      P([
        [x - 10, -4],
        [x + 10, -4],
        [x + 10, 7],
        [x - 10, 7]
      ])
    );
    ink(
      g,
      '#ae4940',
      P([
        [x - 14, -3],
        [x, -14],
        [x + 14, -3]
      ])
    );
    ink(g, '#634131', U(C(x - 13, 7, x + 13, 7, 1.8), E(x, -0.5, 2.7, 2.7)));
    for (const dx of [-11, -5]) ink(g, WOOD2, C(x + dx, 8, x + dx, 17, 1));
    for (const y of [11, 15]) ink(g, WOOD2, C(x - 11, y, x - 5, y, 1));
  },
  dorp: (g, x) => {
    piece(
      g,
      '#F6EFE2',
      P([
        [x - 13, -2],
        [x + 13, -2],
        [x + 13, 16],
        [x - 13, 16]
      ])
    );
    piece(
      g,
      '#E98F8F',
      P([
        [x - 17, 0],
        [x, -16],
        [x + 17, 0]
      ])
    );
    ink(
      g,
      '#8D6A48',
      P([
        [x - 3, 6],
        [x + 4, 6],
        [x + 4, 16],
        [x - 3, 16]
      ])
    );
  }
};
/** the signpost with its boards as `boards` says, top to bottom: [icon, 1 right or -1 left, tilt] */
function drawWegwijzer(g, f, boards = SIGN0) {
  piece(
    g,
    WOOD2,
    P([
      [94, 300],
      [94, 30],
      [102, 22],
      [110, 30],
      [110, 300]
    ])
  );
  ink(
    g,
    WOOD,
    P([
      [98, 298],
      [98, 32],
      [102, 28],
      [106, 32],
      [106, 298]
    ])
  );
  ink(g, '#7FA676', E(102, 298, 30, 7)); // moss at its foot
  boards.forEach(([icon, dir, tilt], i) => board(g, dir > 0 ? 128 : 76, 62 + i * 55, 128, dir, tilt, icons[icon]));
}
// (as it was drawn for the old camera, before it knew where the camera is)
const SIGN0 = [
  ['grot', 1, -0.22],
  ['heks', -1, 0.04],
  ['hut', 1, 0.03],
  ['dorp', 1, 0.26]
];
export const WEGWIJZER = { w: 220, h: 310, draw: drawWegwijzer, frames: 1, size: 1.75, thing: true };

/* ---------------- two places to hide behind ---------------- */
/** a hollow stump, cut long ago: roots, a pale ring round a dark hole, moss on its side */
const STUMP = {
  w: 200,
  h: 130,
  draw(g) {
    piece(
      g,
      '#7d5a40',
      P([
        [40, 34],
        [160, 34],
        [164, 88],
        [192, 122],
        [150, 116],
        [126, 126],
        [98, 114],
        [70, 126],
        [48, 115],
        [8, 122],
        [36, 88]
      ])
    );
    for (const [x, y0, y1] of [
      [62, 58, 100],
      [92, 62, 92],
      [122, 60, 104],
      [146, 56, 88]
    ])
      line(g, '#64452f', 4, [
        [x, y0],
        [x + 3, y1]
      ]);
    piece(g, '#e6c392', E(100, 34, 62, 19), 0.6);
    ink(g, '#c79c67', E(100, 34, 50, 14));
    ink(g, '#4a3427', E(100, 35, 37, 10));
    lumps(g, '#89a653', [
      [44, 52, 15],
      [54, 68, 12],
      [40, 78, 10]
    ]);
  }
};
/** a big old fern: broad fronds arching out from one foot */
const BIGFERN = {
  w: 260,
  h: 180,
  draw(g) {
    const frond = (x, y, w, col) => {
      const [fx, fy] = [130, 174],
        mid = [(fx + x) / 2, Math.min(fy, y) + (fy - y) * 0.22],
        at = t => [
          (1 - t) ** 2 * fx + 2 * t * (1 - t) * mid[0] + t * t * x,
          (1 - t) ** 2 * fy + 2 * t * (1 - t) * mid[1] + t * t * y
        ],
        rim = [];
      for (const side of [1, -1])
        for (let k = 0; k <= 9; k++) {
          const t = (side > 0 ? k : 9 - k) / 9,
            [px, py] = at(t),
            [qx, qy] = at(Math.min(1, t + 0.02)),
            [bx, by] = at(Math.max(0, t - 0.02)),
            l = Math.hypot(qx - bx, qy - by),
            u = side * w * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) * (k % 2 ? 1 : 0.72);
          rim.push([px - ((qy - by) / l) * u, py + ((qx - bx) / l) * u]);
        }
      piece(g, col, P(rim), 0.6);
      line(g, 'rgba(240,250,210,.35)', 2.5, [at(0.12), at(0.5), at(0.92)]);
    };
    frond(66, 26, 20, '#4c7550');
    frond(196, 24, 20, '#4c7550');
    frond(130, 12, 22, '#557f55');
    frond(12, 82, 19, '#5f8a57');
    frond(248, 80, 19, '#5f8a57');
    frond(38, 134, 17, '#719a60');
    frond(222, 134, 17, '#719a60');
    frond(96, 62, 18, '#719a60');
    frond(166, 64, 18, '#6a9560');
  }
};

/* ---------------- the numbers she counts ---------------- */
// (Oscar, 2026-12-22: "there's counting in letters from 1 to 10. use the same style that is used for the z's when they are
// sleeping": paper letters on a cream one a little bigger, as set-huis.js's Z's, not quite straight)
const GLYPHS = {
  0: [[[50, 14], [72, 28], [74, 62], [50, 86], [28, 70], [26, 36], [50, 14]]],
  1: [[[32, 32], [54, 13], [52, 87]]],
  2: [[[27, 31], [48, 13], [72, 25], [70, 45], [26, 85], [76, 84]]],
  3: [[[27, 17], [70, 15], [46, 45], [73, 60], [65, 83], [27, 84]]],
  4: [[[62, 87], [64, 13], [23, 63], [80, 61]]],
  5: [[[71, 14], [33, 16], [30, 47], [61, 43], [74, 65], [57, 85], [27, 82]]],
  6: [[[66, 14], [37, 40], [28, 66], [46, 86], [69, 78], [70, 57], [48, 49], [31, 62]]],
  7: [[[25, 17], [75, 14], [43, 87]]],
  8: [[[50, 49], [30, 33], [50, 13], [70, 31], [50, 49], [27, 68], [50, 87], [73, 66], [50, 49]]],
  9: [[[69, 37], [50, 51], [30, 40], [35, 20], [57, 13], [71, 28], [69, 55], [58, 87]]]
};
const NUMBER_COLOURS = ['#e8707f', '#e79a4b', '#d9ad2f', '#82ab52', '#4aa6a0', '#6b93d0', '#9a7fd0'];
const NUMBERS = Array.from({ length: 10 }, (_, k) => {
  const text = String(k + 1),
    w = text.length === 1 ? 100 : 160;
  return {
    w,
    h: 100,
    frames: 1,
    size: 0.46,
    thing: true,
    draw(g) {
      const strokes = r =>
        U(
          ...[...text].flatMap((d, j) =>
            GLYPHS[d].flatMap(pts =>
              pts.slice(1).map((q, i) => C(pts[i][0] + j * 62, pts[i][1], q[0] + j * 62, q[1], r))
            )
          )
        );
      piece(g, '#FBF5EA', strokes(12));
      piece(g, NUMBER_COLOURS[k % NUMBER_COLOURS.length], strokes(6.5), 0.5);
    }
  };
});

/* ---------------- the old beech ---------------- */
/** a leafy lump of paper: one piece cut round a few overlapping ovals ([x, y, r], a little flatter than round) */
const lumps = (g, col, list, lift = 1, flat = 0.8) =>
  piece(g, col, U(...list.map(([x, y, r]) => E(x, y, r, r * flat))), lift);
// All in autumn colours: brown in the shade below, orange and rust in the middle, yellow on top where the sun is.
// Over the trunk is a low pocket where her sister can hide.
const BEECH_CROWN = {
  w: 760,
  h: 290,
  draw(g) {
    // a bunch of leaves: a middle with round lobes all along its rim, each bunch turned a little differently
    const tuft = (x, y, r, col, lift = 0.8) => {
      const all = [[x, y, r * 0.72]],
        n = r > 70 ? 11 : 9;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + x * 0.7;
        all.push([x + Math.cos(a) * r * 0.76, y + Math.sin(a) * r * 0.48, r * (0.27 + 0.05 * Math.sin(i * 2.4 + y))]);
      }
      lumps(g, col, all, lift, 0.72);
    };
    const dark = '#8f5a34',
      copper = '#b9682f',
      amber = '#d98534',
      honey = '#e8a03c',
      sun = '#f5c955',
      rust = '#c9742f',
      orange = '#ea9536',
      gold = '#f3b844';
    // single leaves hang out of the golden end
    for (const [x, y, a] of [
      [62, 222, 0.5],
      [104, 236, -0.4],
      [150, 224, 0.4],
      [206, 190, -0.5]
    ])
      piece(g, gold, E(x, y, 6, 14, a));
    tuft(96, 176, 78, rust);
    tuft(176, 150, 80, rust);
    tuft(290, 112, 100, dark);
    tuft(440, 116, 108, dark);
    tuft(580, 150, 104, dark);
    tuft(664, 168, 78, dark);
    tuft(576, 184, 62, copper);
    tuft(640, 196, 58, amber);
    tuft(684, 140, 56, copper);
    tuft(74, 158, 58, orange);
    tuft(142, 168, 56, orange);
    tuft(186, 116, 72, gold);
    tuft(118, 124, 54, gold);
    tuft(268, 104, 70, honey);
    tuft(356, 122, 62, copper);
    tuft(446, 124, 70, copper);
    tuft(532, 128, 66, amber);
    tuft(612, 112, 66, honey);
    tuft(240, 72, 58, sun);
    tuft(330, 66, 70, honey);
    tuft(430, 64, 70, amber);
    tuft(522, 72, 62, honey);
    tuft(382, 42, 50, sun);
    tuft(480, 42, 46, sun);
    tuft(588, 78, 44, sun);
  }
};
// 100 units to a step. Keep the wood fixed so both knots meet the bough even
// as the camera moves and the crown shakes. Trunk at 440, swing at 230.
const BEECH_WOOD = {
  w: 680,
  h: 300,
  draw(g) {
    const dark = '#7f6d5c',
      bark = '#a8937c',
      light = '#c0ad95';
    piece(
      g,
      dark,
      SM([
        [301, 289],
        [382, 249],
        [424, 181],
        [483, 219],
        [518, 263],
        [579, 290],
        [480, 286],
        [430, 275]
      ])
    );
    piece(
      g,
      bark,
      U(
        SM([
          [327, 287],
          [401, 249],
          [417, 192],
          [388, 133],
          [337, 72],
          [389, 38],
          [413, 90],
          [447, 108],
          [486, 166],
          [480, 233],
          [548, 287],
          [468, 269],
          [427, 291],
          [403, 274]
        ]),
        SM([
          [438, 139],
          [361, 103],
          [298, 92],
          [233, 103],
          [190, 99],
          [117, 135],
          [54, 90],
          [124, 111],
          [184, 73],
          [256, 76],
          [318, 53],
          [397, 82]
        ]),
        SM([
          [426, 143],
          [467, 88],
          [532, 81],
          [609, 34],
          [575, 88],
          [510, 105],
          [463, 169]
        ]),
        C(293, 83, 234, 31, 12, 6),
        C(384, 92, 357, 29, 17, 7),
        C(493, 98, 505, 35, 13, 6)
      )
    );
    piece(
      g,
      light,
      SM([
        [337, 283],
        [406, 249],
        [441, 181],
        [395, 111],
        [310, 80],
        [218, 92],
        [301, 67],
        [406, 94],
        [459, 172],
        [441, 228],
        [406, 269]
      ]),
      0.5
    );
    piece(
      g,
      '#819543',
      SM([
        [457, 215],
        [487, 236],
        [510, 266],
        [553, 282],
        [494, 274],
        [469, 252]
      ])
    );
    piece(
      g,
      '#95ad50',
      SM([
        [312, 286],
        [377, 256],
        [410, 213],
        [392, 263]
      ])
    );
    for (const [x, y, r] of [
      [472, 163, 18],
      [485, 183, 12],
      [477, 195, 7]
    ]) {
      piece(g, '#f8d499', E(x, y, r, 5), 0.6);
      ink(g, '#cc6936', E(x, y - 2, r, 3.8));
    }
    for (const [x, y] of [
      [416, 143],
      [447, 205],
      [425, 247],
      [377, 98]
    ])
      line(g, dark, 2, [
        [x - 5, y],
        [x, y + 2],
        [x + 6, y]
      ]);
    // A little vine drapes down clear of the ropes.
    for (let i = 0; i < 8; i++) {
      const x = 280 + i * 12,
        y = 88 + Math.sin((i * Math.PI) / 7) * 38;
      if (i) piece(g, '#8a6440', C(x - 12, 88 + Math.sin(((i - 1) * Math.PI) / 7) * 38, x, y, 1.8));
      piece(g, i % 2 ? '#e39a3a' : '#f2c14e', E(x + 3, y + 7, 4, 10, i % 2 ? 0.54 : -0.55));
    }
  }
};
function beech(S, x, z, onTap) {
  const [wx, wz] = S.at([x, z]),
    g = new THREE.Group();
  g.userData.live = true;
  g.position.set(x, S.heightAt(wx, wz) ?? 0, z);
  S.root.add(g);
  const wood = standCard(BEECH_WOOD, 3),
    crown = new THREE.Group();
  wood.position.x = -1;
  crown.position.set(-1, 2.75, 0);
  const leaves = partCard(BEECH_CROWN, 2.9);
  leaves.position.set(0, -1.56, 0.3);
  crown.add(leaves);
  g.add(wood, crown);
  S.solid({ x, z, r: 0.6 });
  S.tap(g, onTap, 'beuk');
  let wob = 0;
  return {
    g,
    at: [wx, wz],
    shake() {
      wob = 1;
    },
    step(dt) {
      if (wob > 0) {
        wob = Math.max(0, wob - dt * 1.8);
        crown.rotation.z = Math.sin(wob * 20) * 0.03 * wob;
      }
    }
  };
}

/* ---------------- the berry plants ---------------- */
// Six small plants, one colour each, in two close groups of three at the clearing's rim (Oscar, 2026-12-24: the bushes with berries of
// every colour did not look like anything real; he liked the single stalks). A stalk out of a few broad leaves with a
// spike of berries at its top, make-believe, and nobody eats them. A tap: a berry drops and rolls off; step on it and her
// footsteps take its colour. What fell grows back.
const JUICE = ['#c93a4c', '#e2803e', '#e9bd3a', '#7fae45', '#3fa3a0', '#5273c4', '#9a5bb5'];
// two colours on her shoes make a third (Claude's idea): red and yellow orange, yellow and blue green, red and blue purple
const MIX = { '0,2': 1, '2,5': 3, '0,5': 6 };
const STALK = 0.95,
  UNIT = STALK / 190;
/** the shape of plant `v` (0..6): how far it leans and how high its stalk goes, in its drawing's points (120 x 190) */
const stalkOf = v => {
  const lean = [-8, 6, 0, 10, -5, 8, -10][v],
    H = 142 * [1, 0.86, 1.04, 0.9, 1, 0.82, 0.94][v];
  return t => [60 + lean * t * t, 176 - H * t];
};
// where its berries sit: how far up the stalk, how far to the side, how big. The later ones hang in front
const SPIKE = [
  [0.6, -11, 1],
  [0.62, 11, 1],
  [0.73, -11, 0.94],
  [0.75, 11, 0.94],
  [0.67, 0, 1],
  [0.86, -9, 0.86],
  [0.88, 9, 0.86],
  [0.8, 0, 0.94],
  [0.98, 0, 0.8]
];
const plantDrawing = v => ({
  w: 120,
  h: 190,
  draw(g) {
    const at = stalkOf(v);
    // one broad leaf from the plant's foot, pointing the way `a` (-PI/2 = up), `n` long, with its midrib
    const leaf = (col, a, n) => {
      const c = Math.cos(a),
        s = Math.sin(a),
        p = (u, w) => [60 + c * u * n - s * w * n, 176 + s * u * n + c * w * n];
      piece(g, col, SM([p(0, 0), p(0.25, 0.32), p(0.65, 0.29), p(1.08, 0), p(0.65, -0.29), p(0.25, -0.32)]), 0.7);
      line(g, 'rgba(255,250,215,.35)', 1.6, [p(0.15, 0), p(0.8, 0)]);
    };
    leaf('#5f8a57', -Math.PI / 2 - 0.95, 52);
    if (v % 2 === 0) leaf('#5f8a57', -Math.PI / 2 + 1, 48);
    piece(g, '#5f8a57', U(...Array.from({ length: 8 }, (_, i) => C(...at(i / 8), ...at((i + 1) / 8), 4 - i * 0.2))), 0.3);
    leaf('#86ad63', -Math.PI / 2 + (v % 2 ? 0.6 : -0.35), 44);
  }
});
// the beetle in the log
const BEETLE = {
  w: 90,
  h: 60,
  frames: 1,
  size: 0.22,
  thing: true,
  draw(g) {
    for (const x of [30, 44, 58])
      line(g, '#3f3a35', 4, [
        [x, 42],
        [x - 5, 54]
      ]);
    piece(g, '#4d4640', E(72, 36, 11, 10));
    piece(g, '#5f7f8d', E(42, 32, 28, 19));
    line(g, 'rgba(255,255,255,.35)', 3, [
      [24, 28],
      [38, 20],
      [54, 20]
    ]);
    ink(g, '#fbf7ee', E(76, 34, 3, 3));
  }
};
const dropGeo = new THREE.CircleGeometry(0.018, 7);
const ripe = color => ({
  w: 80,
  h: 80,
  draw(g) {
    piece(g, color, E(40, 40, 29, 28));
    ink(g, 'rgba(255,255,255,.13)', E(37, 37, 26, 24));
    ink(g, '#fff1ce', E(30, 29, 6, 4, -0.6));
  }
});
/** plant `v` at x, z (the set's measure; what it gives back, the world's); its berries roll towards `mid`, the open grass */
function plant(S, x, z, v, mid, others, onSquish) {
  const [wx, wz] = S.at([x, z]),
    ground = S.heightAt(wx, wz) ?? 0,
    color = JUICE[v],
    g = new THREE.Group();
  g.position.set(x, ground, z);
  g.userData.live = true;
  S.root.add(g);
  const turn = new THREE.Group();
  g.add(turn);
  const stalk = standCard(plantDrawing(v), STALK);
  // (the berries sit on the stalk as it is drawn, so they go by how far it went up to stand)
  const up = stalk.userData.foot;
  turn.add(stalk);
  S.solid({ x, z, r: 0.16 });
  S.tap(g, () => drop(), 'besplant' + v);
  const random = rng(700 + v * 57),
    at = stalkOf(v),
    open = Math.atan2(mid[0] - x, mid[1] - z);
  // a fan of landing spots on the open side, with room between neighbouring berries
  const landings = SPIKE.map((_, k) => {
    const a = open + ((k * 4) % 9) * 0.27 - 1.08,
      spot = d => [Math.sin(a) * d, Math.cos(a) * d];
    // (in a close group: on past a neighbour, never at its foot, where she cannot step)
    let d = [0.62, 0.98, 1.3][k % 3];
    while (others.some(([ox, oz]) => Math.hypot(x + spot(d)[0] - ox, z + spot(d)[1] - oz) < 0.45)) d += 0.1;
    return spot(d);
  });
  const card = partCard(ripe(color), 0.138);
  card.geometry.translate(0, -0.069, 0);
  let wob = 0,
    next = 0;
  const berries = SPIKE.map(([t, side, size], i) => {
    const mine = i ? card.clone() : card;
    mine.customDepthMaterial = card.customDepthMaterial;
    mine.raycast = card.raycast;
    const berry = new THREE.Group();
    berry.userData.live = true;
    berry.add(mine);
    const start = new THREE.Vector3(),
      end = new THREE.Vector3();
    let age = 0,
      spot = -1,
      squashed = false;
    function grow() {
      const [px, py] = at(t);
      turn.add(berry);
      berry.position.set((px + side - 60) * UNIT, (188 - py) * UNIT + up, 0.012 + i * 0.003);
      berry.rotation.set(0, 0, 0);
      berry.scale.setScalar(size);
      berry.visible = true;
      mine.rotation.z = 0;
      squashed = false;
      spot = -1;
    }
    grow();
    S.tap(
      berry,
      () => {
        if (spot === -1) return drop(i);
        if (!squashed) S.walkThen(...S.at([end.x, end.z]), () => {});
      },
      'bes' + v + '-' + i
    );
    return {
      get spot() {
        return spot;
      },
      state: () => (spot === -1 ? null : { at: S.at([berry.position.x, berry.position.z]), squash: squashed }),
      release(k) {
        spot = k;
        age = 0;
        S.root.attach(berry);
        start.copy(berry.position);
        end.set(x + landings[k][0], ground + 0.074, z + landings[k][1]);
      },
      step(dt) {
        if (spot === -1) return;
        age += dt;
        if (age >= (squashed ? 4 : 22)) return grow();
        if (squashed) return;
        const fall = Math.min(1, age / 0.32),
          roll = Math.min(1, Math.max(0, (age - 0.32) / 0.82)),
          bounce = Math.min(1, roll * 3.6),
          progress = 0.26 * fall + 0.74 * roll * (2 - roll);
        berry.position.lerpVectors(start, end, progress);
        berry.position.y = start.y + (end.y - start.y) * fall * fall + 0.072 * Math.sin(Math.PI * bounce);
        mine.rotation.z = (start.x - end.x) * roll * (2 - roll) * 13;
        const fx = wx + berry.position.x - x,
          fz = wz + berry.position.z - z;
        if (fall === 1 && S.girl.walking && !S.riding?.() && Math.hypot(S.girl.x - fx, S.girl.z - fz) < 0.25) {
          berry.visible = false;
          squashed = true;
          age = 0;
          S.sfx.pop();
          S.confetti(fx, ground + 0.08, fz, [color, '#fff1ce'], 7, dropGeo, 0.55);
          onSquish(v);
        }
      }
    };
  });
  /** one berry lets go: the one that was tapped, else the next one that still hangs */
  function drop(index) {
    wob = 1;
    S.sfx.rustle();
    let i = index ?? next;
    for (let n = 0; n < berries.length && berries[i].spot !== -1; n++) i = (i + 1) % berries.length;
    if (berries[i].spot !== -1) return;
    const free = landings.map((_, k) => k).filter(k => !berries.some(b => b.spot === k));
    berries[i].release(free[Math.floor(random() * free.length)]);
    next = (i + 1) % berries.length;
  }
  return {
    at: [wx, wz],
    fruit: () => berries.map(b => b.state()),
    step(dt) {
      for (const b of berries) b.step(dt);
      if (wob > 0) {
        wob = Math.max(0, wob - dt * 2.2);
        g.rotation.z = Math.sin(wob * 26) * 0.09 * wob;
      }
      const [cx, cz] = S.camAt();
      turn.rotation.y = Math.atan2(cx - wx, cz - wz) * 0.85;
    }
  };
}

/** the crossing: `c` the beech's foot, `SP` the signpost's, `mid` the clearing's middle, `spots` the berry plants (null: none in that colour), all in the set's measure; `ways`: [dx, dz, x, z] which way each board's path
 *  leaves the crossing, { grot, heks, hut, dorp: [dx, dz] }. hideBehind(trees), once the wood stands: the pines for hide and
 *  seek */
export function crossing(S, c, SP, mid, spots, ways) {
  const { girl, sfx } = S,
    [cx, cz] = S.at(c),
    [mx, mz] = S.at(mid);
  const sign = S.figure('wegwijzer', WEGWIJZER);
  [sign.x, sign.z] = S.at(SP);
  sign.face = 1;
  S.solid({ x: SP[0], z: SP[1], r: 0.16 });
  let signWob = 0;
  // a board is a way: a tap on it and she sets off down that path (it stands before the ways to the cave and the treehouse,
  // and a tap on those only made it wobble)
  sign.onTap = hit => {
    if (me.mode === 'seek') return look(hides.indexOf(signPlace));
    signWob = 1;
    sfx.click();
    const v = hit?.uv ? ((1 - hit.uv.y) * WEGWIJZER.h - 62) / 55 : 0,
      to = ways[boards[Math.max(0, Math.min(boards.length - 1, Math.round(v)))][0]];
    S.walkThen(...S.at(to.slice(2)), () => {}, 0.6);
  };
  // The crossing has a fixed view. Project the exits once in that view.
  const yaw = -0.08;
  const boards = Object.keys(ways)
    .sort((a, b) => ways[a][1] - ways[b][1])
    .map(icon => {
      const [x, z] = ways[icon],
        side = x * Math.cos(yaw) - z * Math.sin(yaw),
        forward = -x * Math.sin(yaw) - z * Math.cos(yaw),
        dir = side >= 0 ? 1 : -1;
      return [icon, dir, -dir * Math.max(-0.45, Math.min(0.45, Math.atan2(forward, Math.abs(side)) * 0.5))];
    });
  const shown = boards.map(b => b.join()).join('|');
  sign.views.side = g => drawWegwijzer(g, 0, boards);
  sign.redress();
  sign.act = () => {
    sign.tilt = Math.sin(signWob * 18) * 0.05 * signWob;
  };

  const me = { mode: null, t: 0, at: -1, last: -1, peek: 0, peekT: 0, gone: false, next: null, idle: 0, found: 0, rounds: 0, bird: 0 };
  // (paper.js puts a sister who is out back on her feet every frame, then asks who has her out: so her pose in a place is
  // set here)
  me.stepSister = () => {
    const z = S.zus();
    if (me.mode === 'seek' || (me.mode === 'count' && me.gone)) {
      hides[me.at].put(z, me.out || 0);
      [me.lift, me.lean] = [z.lift, z.lean];
    } else if (me.mode === 'found') [z.lift, z.lean] = [me.lift, me.lean];
  };
  const tree = beech(S, c[0], c[1], () => start());
  const forestSwing = boughSwing(S, c[0] - 2.1, tree.g.position.y, c[1] + 0.08, {
    busy: () => ['meet', 'count', 'seek', 'found'].includes(me.mode)
  });
  let stepsLeft = 0,
    juice = 0,
    juiceOf = -1,
    juiceColor;
  const trail = prints(S, {
    walker: girl,
    col: '#c53356',
    tint: () => juiceColor,
    ground: '#b4c376',
    // (seconds: a print keeps its colour for the first 6/10 of it, about twenty, and then fades away)
    life: 32.4,
    max: 60,
    lift: 0.042,
    on: () => {
      if (!stepsLeft || S.where() !== 'bos' || S.riding?.()) return false;
      stepsLeft--;
      return true;
    }
  });
  // (a colour without a spot has no plant: green comes only from yellow and blue)
  const plants = spots.map((q, v) =>
    q && plant(S, q[0], q[1], v, [q[2], q[3]], spots.filter(o => o && o !== q), k => {
      // (still wet from another berry: the two colours mix)
      juiceOf = juice > 0 ? (MIX[[juiceOf, k].sort().join()] ?? k) : k;
      juiceColor = new THREE.Color(JUICE[juiceOf]);
      stepsLeft = 18;
      juice = 24;
    })
  );
  // where she may hide (hideIn)
  let hides = [];
  const COUNT = [523, 587, 659, 698, 784, 880, 988, 1047, 1175, 1319]; // ten notes up: one, two, three ... ten
  // (seconds from one number to the next: slow enough to count along)
  const BEAT = 0.62;
  // where she counts: just in front of the trunk's roots, which reach about 0.8 out (at 0.62 her feet stood in them)
  const SPOT = [cx, cz + 1.02];
  const numbers = NUMBERS.map((spec, k) => {
    const f = S.figure('tel' + k, spec);
    f.thing = f.fx = true;
    f.g.visible = false;
    return f;
  });
  /** each number comes up over her head with its note and floats away, to one side and the other in turn */
  const count = t => {
    const head = t !== null && S.head(girl);
    numbers.forEach((f, k) => {
      const age = head ? (t - 0.5 - k * BEAT) / 1.25 : -1;
      f.g.visible = age > 0 && age < 1;
      if (!f.g.visible) return;
      const side = k % 2 ? 1 : -1;
      f.x = head.x + side * (0.16 + age * 0.34);
      f.z = head.z + 0.14;
      f.floatY = f.y = head.y + 0.02 + age * 0.55;
      f.tilt = side * (0.12 - age * 0.3);
      f.g.scale.setScalar(Math.min(1, age * 9, (1 - age) * 5));
    });
  };
  const countToy = {
    look: [cx, cz + 0.9],
    rate: 1,
    shot: null,
    step() {}
  };
  // while her sister comes running, and a little nearer while she counts: she is seen whole, with the numbers over her head
  const MEET = { span: 6.4, tall: 5, rise: 0.2, riseTall: 0.3, ly: 0.5, min: 4, fx: 1, fz: 1, lag: 1, dof: 1, range: 1.6 },
    COUNTING = { ...MEET, span: 6.8, tall: 4.6, rise: 0.14, riseTall: 0.24, ly: 0.68, dof: 0.6, range: 4 };
  // beside the beech, where her sister stands before she runs off and after she is found
  const BESIDE = [cx + 1.0, cz + 0.55];
  const zs = () => (mine(S, me) ? S.zus() : null);
  const smoothTo = (a, b, d) => a + Math.max(-d, Math.min(d, b - a));
  const groundAt = (x, z) => S.heightAt(x, z) ?? 0;
  const FALLING = new THREE.CircleGeometry(0.05, 5);
  // the beetle that lives in the log: out at its end when she looks in for nothing, a small round, and back in
  const beetle = S.figure('logkever', BEETLE);
  beetle.thing = beetle.fx = true;
  beetle.g.visible = false;
  let beetleT = 0;

  /* A place: kind; x, z; `spot` where the girl stands to look there; `put(z, out)` her sister in it, `out` 0 (nothing of her
     shows) to 1 (its sign); `sign()` what else moves then; `to` where she jumps out to; `miss()` she is not here */
  const pinePlace = t => {
    const [x, z] = S.at([t.x, t.z]),
      side = x < mx ? 1 : -1,
      LOW = -0.5; // (crouching behind its trunk, away from the camera)
    return {
      kind: 'pine',
      t,
      x,
      z,
      spot: [x + side * 1.1, z + 0.35],
      to: [x + side * 0.55, z - 0.5],
      put(q, out) {
        q.x = x + side * out * 0.42;
        q.z = z - 0.5;
        q.lift = LOW + out * 0.12;
        q.lean = 0;
      },
      sign() {
        t.wob = 0.6;
        sfx.rustle();
      },
      touch() {
        t.wob = 1;
        sfx.rustle();
      },
      miss() {
        S.confetti(x, groundAt(x, z) + 1.3, z, ['#b58a5e', '#e2c08a', '#7fa676'], 6, undefined, 2.2);
        sfx.flutter ? sfx.flutter() : sfx.peep();
      }
    };
  };
  const heapPlace = (leaves, i, [hx, hz]) => {
    const [x, z] = S.at([hx, hz]),
      side = x < mx ? 1 : -1;
    return {
      kind: 'heap',
      x,
      z,
      spot: [x + side * 0.8, z + 0.3],
      // (she jumps up in the middle of it, the girl at its edge)
      to: [x - side * 0.25, z - 0.1],
      ready: () => leaves.gather(i, 9),
      inside: g => Math.hypot(g.x - x, g.z - z) < 0.75,
      put(q, out) {
        q.x = x - side * 0.25;
        q.z = z - 0.1;
        q.lift = -q.H - 0.06 + out * 0.78;
        q.lean = 0;
        leaves.shiver(i, out > 0, [hx, hz]);
      },
      sign: () => sfx.rustle(),
      touch() {},
      found() {
        leaves.burst(i, [hx, hz], 1.3);
      },
      miss: () => sfx.rustle()
    };
  };
  const crownPlace = {
    kind: 'beech',
    x: cx,
    z: cz,
    // (round behind the trunk and up)
    run: [cx + 0.1, cz - 0.85],
    spot: SPOT,
    to: BESIDE,
    put(q, out) {
      q.x = cx + 0.91;
      q.z = cz + 0.12;
      q.lift = 2.3 - out * 0.98;
      q.lean = 0;
    },
    sign() {
      tree.shake();
      crownPlace.drop(1);
    },
    drop: n => S.confetti(cx + 0.91, groundAt(cx, cz) + 2.1, cz + 0.4, ['#f5b741', '#d67132'], n, FALLING, 0.3),
    touch() {
      tree.shake();
      sfx.rustle();
    },
    miss: () => crownPlace.drop(5)
  };
  const logPlace = c => {
    const x = c.wx,
      z = c.wz,
      END = x + 0.72;
    return {
      kind: 'log',
      x,
      z,
      // (to its open end)
      run: [END + 0.2, z + 0.4],
      spot: [x + 0.75, z + 0.75],
      to: [x + 0.2, z - 0.3],
      // (lying in it, her feet to its open end; found, she jumps up behind it)
      put(q, out) {
        q.x = END - 0.16 + out * 0.7;
        q.z = z - 0.05;
        q.lift = 0.1;
        q.lean = Math.PI / 2 + out * Math.sin(me.t * 14) * 0.03;
      },
      sign() {
        c.shake(0.4);
        sfx.rustle();
      },
      touch() {
        c.shake(0.8);
        sfx.rustle();
      },
      miss() {
        beetleT = 4.2;
        beetle.home = [END - 0.1, z + 0.14];
      }
    };
  };

  // behind something that stands on the grass by itself: her eyes come up over it
  const behindPlace = (kind, card, run) => {
    const { x, z, top } = card,
      side = x < mx ? 1 : -1;
    return {
      kind,
      x,
      z,
      run: [x, z - 0.4],
      spot: [x + side * 1.05, z + 0.3],
      to: [x + side * 0.35, z - 0.45],
      put(q, out) {
        q.x = x;
        q.z = z - 0.38;
        q.lift = top - q.H - 0.1 + out * 0.52;
        q.lean = 0;
      },
      sign() {
        card.shake(0.6);
        sfx.rustle();
      },
      touch() {
        card.shake(1);
        sfx.rustle();
      },
      miss: () => card.miss()
    };
  };
  // the thin post of the signpost hides next to nothing of her: the easy one, and the joke
  const signPlace = {
    kind: 'sign',
    x: sign.x,
    z: sign.z,
    run: [sign.x, sign.z - 0.45],
    spot: [sign.x - 1.05, sign.z + 0.3],
    to: [sign.x + 0.55, sign.z - 0.3],
    put(q, out) {
      q.x = sign.x + out * 0.28;
      q.z = sign.z - 0.4;
      q.lift = q.lean = 0;
    },
    sign() {
      signWob = 0.6;
      sfx.giggle();
    },
    touch() {
      signWob = 1;
      sfx.click();
    },
    miss: () => S.confetti(sign.x, groundAt(sign.x, sign.z) + 1.7, sign.z, ['#fbf7ee', '#9fd3dc'], 5, undefined, 1.6)
  };
  /* the two that stand there for it: a hollow stump and a big fern */
  const covers = [];
  const coverCard = (D, height, [px, pz], r, name, onTap, miss) => {
    const [x, z] = S.at([px, pz]),
      g = new THREE.Group();
    g.position.set(px, groundAt(x, z), pz);
    g.userData.live = true;
    S.root.add(g);
    const turn = new THREE.Group();
    g.add(turn);
    turn.add(standCard(D, height));
    S.solid({ x: px, z: pz, r });
    let wob = 0;
    const c = {
      x,
      z,
      top: height,
      miss: () => miss(x, z),
      shake: k => (wob = Math.max(wob, k)),
      step(dt) {
        wob = Math.max(0, wob - dt * 2.2);
        g.rotation.z = Math.sin(wob * 26) * 0.05 * wob;
        const [ax, az] = S.camAt();
        turn.rotation.y = Math.atan2(ax - x, az - z) * 0.85;
      }
    };
    S.tap(g, onTap, name);
    covers.push(c);
    return c;
  };
  const tapCover = kind => () => {
    const i = hides.findIndex(h => h.kind === kind);
    if (me.mode === 'seek') return look(i);
    hides[i].touch();
    hides[i].miss();
  };

  function start() {
    if (me.mode === 'seek') return look(hides.indexOf(crownPlace));
    if (S.playing() || ['meet', 'count', 'found'].includes(me.mode)) {
      tree.shake();
      sfx.rustle();
      return;
    }
    me.going = 6;
    S.walkThen(
      SPOT[0],
      SPOT[1],
      () => {
        if (S.playing()) return;
        // (never twice running the same kind of place, each kind as likely as the others. By night the log is the owl's)
        const free = hides.filter(
            h => h.kind !== hides[me.last]?.kind && !(h.kind === 'log' && S.eve() > 0.5 && S.feathers.wants('uil'))
          ),
          kinds = [...new Set(free.map(h => h.kind))],
          kind = kinds[Math.floor(Math.random() * kinds.length)],
          those = free.filter(h => h.kind === kind),
          i = me.next ?? hides.indexOf(those[Math.floor(Math.random() * those.length)]);
        me.next = null;
        const z = come(S, me, [cx + 4.5, cz + 2.2]);
        if (!z) {
          tree.shake();
          sfx.rustle();
          return;
        }
        z.onTap = () => {
          if (me.mode === 'seek') look(me.at);
          else {
            z.hopV = 1.6;
            sfx.giggle();
          }
        };
        z.hiding = true;
        me.at = i;
        me.mode = 'meet';
        me.t = me.peek = me.idle = 0;
        me.gone = false;
        countToy.shot = MEET;
        countToy.rate = 1;
        S.play(countToy);
        sfx.hello();
      },
      0.5
    );
  }
  function find() {
    me.mode = 'found';
    me.t = 0;
    me.found++;
    hides[me.at].found?.();
  }
  function look(i) {
    const b = hides[i];
    b.touch();
    S.walkThen(
      ...b.spot,
      () => {
        // (beside it, on the clearing's side, with room between for her sister to jump out)
        if (me.mode !== 'seek') return;
        if (b.kind !== 'beech') girl.face = girl.x < b.x ? 1 : -1;
        b.touch();
        if (i === me.at) return find();
        // not here: something else comes out, and her sister giggles and shows where she is
        b.miss();
        me.peekT = 1.5;
        setTimeout(() => me.mode === 'seek' && sfx.giggle(), 700);
      },
      0.6
    );
  }
  const goHome = () => {
    const z = S.zus();
    if (z) z.hiding = false;
    home(S, me, 1);
    me.mode = null;
  };

  return {
    tree,
    sign,
    /** where her sister may hide: pines (S.pine's own, so each can be tapped and shaken by itself), the leaf heaps
     *  (leafpile.js: which ones, and where), the log (owlseek.js cover), and always the beech's crown */
    hideIn({ pines, leaves, heaps, log, stump, fern }) {
      hides = [
        ...pines.map(pinePlace),
        ...heaps.map(([i, at]) => heapPlace(leaves, i, at)),
        crownPlace,
        logPlace(log),
        behindPlace(
          'stump',
          coverCard(STUMP, 0.82, stump, 0.42, 'holle-stronk', tapCover('stump'), (x, z) => {
            beetleT = 4.2;
            beetle.home = [x + 0.45, z + 0.2];
          })
        ),
        behindPlace(
          'fern',
          coverCard(BIGFERN, 0.95, fern, 0.4, 'grote-varen', tapCover('fern'), (x, z) => {
            S.confetti(x, groundAt(x, z) + 0.9, z, ['#f2c94c', '#f3a6c0', '#9fd3dc'], 6, undefined, 1.6);
            sfx.flutter ? sfx.flutter() : sfx.peep();
          })
        ),
        signPlace
      ];
    },
    /** a tap on the log: while she seeks she looks into it (true), else it is a seat */
    tapLog() {
      if (me.mode !== 'seek') return false;
      look(hides.findIndex(h => h.kind === 'log'));
      return true;
    },
    /** (for tests) the next round she hides in place i */
    next: i => (me.next = i),
    look,
    /** her sister, who came along down the lane, runs ahead to the beech and waits there: come and play (boslane.js) */
    invite() {
      const z = !me.mode && !S.playing() && come(S, me, [cx + 1, cz + 0.55]);
      if (!z) return;
      z.onTap = () => {
        z.hopV = 1.6;
        sfx.giggle();
      };
      sfx.giggle();
      me.mode = 'again';
      me.t = me.idle = 0;
    },
    state: () => ({
      mode: me.mode,
      at: me.at,
      found: me.found,
      peeking: me.peek > 0,
      sister: !!zs(),
      sign: shown,
      swing: forestSwing.state(),
      hides: hides.map(b => [b.x, b.z]),
      kinds: hides.map(b => b.kind),
      gone: me.gone,
      seen: !!zs() && (seen(S.zus().x, (S.zus().y || 0) + 0.1, S.zus().z) || seen(S.zus().x, (S.zus().y || 0) + 1, S.zus().z)),
      plants: plants.map(b => b?.at),
      berries: plants.map(b => b?.fruit() || []),
      juice: juice > 0 ? juiceOf : -1,
      prints: trail.state(),
      stepsLeft
    }),
    step({ dt }) {
      tree.step(dt);
      forestSwing.step({ dt });
      for (const b of plants) b?.step(dt);
      for (const c of covers) c.step(dt);
      // (while she seeks, a tap on one of those pines looks behind it; else it is a tree like the others)
      hides.forEach((b, i) => b.t && (b.t.onShake = me.mode === 'seek' ? () => look(i) : null));
      if (beetleT > 0) {
        beetleT = Math.max(0, beetleT - dt);
        const k = 1 - beetleT / 4.2,
          far = Math.sin(k * Math.PI);
        beetle.x = beetle.home[0] + far * 0.7;
        beetle.z = beetle.home[1] + far * 0.3;
        beetle.y = groundAt(beetle.x, beetle.z);
        beetle.view = 'side';
        beetle.face = k < 0.5 ? 1 : -1;
        beetle.tilt = Math.sin(beetleT * 22) * 0.05;
        beetle.g.visible = beetleT > 0;
      }
      juice = Math.max(0, juice - dt);
      if (!juice || S.where() !== 'bos') stepsLeft = 0;
      trail.step({ dt });
      if (signWob > 0) signWob = Math.max(0, signWob - dt * 2);
      const z = zs();
      if (me.mode !== 'count') {
        count(null);
        if (girl.poseName === 'hide') {
          girl.poseName = null;
          girl.setFrame(0, 'front');
        }
      }
      if (me.mode && !z) {
        if (S.playing() === countToy) S.stopPlay();
        S.zus().hiding = false;
        me.mode = null;
        return;
      } // (she was taken away: home, or another moment)
      // her unicorn steps aside to wait beside the trunk, a step to her left, from the tap on the beech until the counting
      // is over: following her there, it ran into her, and while she counts it stood in front of her (not to her right:
      // there her sister waits between rounds)
      me.going = Math.max(0, (me.going || 0) - dt);
      const u = S.uni && !S.uni.away && !S.riding?.() ? S.uni : null;
      if (u && (me.going > 0 || me.mode === 'meet' || me.mode === 'count')) {
        u.busy = true;
        if (me.uni !== u) me.via = u.x > SPOT[0] - 0.4 && u.z < SPOT[1] + 1.3;
        me.uni = u;
        // (from the trunk's right it goes round in front, past her and her sister, not through them)
        const [wx, wz] = me.via ? [SPOT[0] + 0.1, SPOT[1] + 1.5] : [SPOT[0] - 0.95, SPOT[1] + 0.35];
        if (me.via && Math.hypot(wx - u.x, wz - u.z) < 0.15) me.via = false;
        const dx = wx - u.x,
          dz = wz - u.z,
          d = Math.hypot(dx, dz),
          k = Math.min(1, (dt * 2.6) / Math.max(0.01, d));
        u.x += dx * k;
        u.z += dz * k;
        u.walking = d > 0.05;
        u.face = d > 0.05 ? (dx > 0 ? 1 : -1) : 1;
      } else if (me.uni) {
        me.uni.busy = false;
        me.uni.walking = false;
        me.uni = null;
      }
      if (!me.mode) return;
      me.t += dt;
      if (me.mode === 'meet' || me.mode === 'count') {
        girl.view = 'front';
        girl.x += (SPOT[0] - girl.x) * Math.min(1, dt * 6);
        girl.z += (SPOT[1] - girl.z) * Math.min(1, dt * 6);
      }
      if (me.mode === 'meet') {
        // her sister comes up beside her, and then the counting begins
        if (run(z, ...BESIDE, dt, 3.4) || me.t > 5) {
          z.view = 'side';
          z.face = -1;
          z.hopV = 2;
          sfx.giggle();
          countToy.shot = COUNTING;
          countToy.rate = 1.4;
          me.mode = 'count';
          me.t = 0;
        }
      } else if (me.mode === 'count') {
        girl.poseName = 'hide';
        count(me.t);
        COUNT.forEach((hz, k) => {
          const at = 0.5 + k * BEAT;
          if (me.t >= at && me.t - dt < at) sfx.note(hz);
        });
        me.out = 0;
        if (!me.gone && me.t > 0.9) {
          // off she runs towards her place, so a child sees which way; out of the picture or there, she is in it
          const b = hides[me.at],
            there = run(z, ...(b.run || b.to), dt, 3.6);
          if (
            there ||
            (me.t > 1.6 && !seen(z.x, z.y || 0, z.z) && !seen(z.x, (z.y || 0) + 0.6, z.z) && !seen(z.x, (z.y || 0) + z.H, z.z))
          ) {
            if (there) b.sign();
            me.gone = true;
            z.walking = false;
            z.view = 'front';
            z.way = null;
            hides[me.at].ready?.();
          }
        }
        if (me.t >= 1.2 + 10 * BEAT && me.gone) {
          if (S.playing() === countToy) S.stopPlay();
          girl.view = 'front';
          girl.poseName = null;
          count(null);
          girl.hopV = 2;
          sfx.chime();
          me.mode = 'seek';
          me.t = 0;
          me.peekT = 1.2;
        }
      } else if (me.mode === 'seek') {
        const b = hides[me.at];
        z.walking = false;
        z.view = 'front';
        me.peekT -= dt;
        if (me.peekT <= 0 && me.peek <= 0) {
          me.peek = 1;
          me.peekT = 3.6;
          b.sign();
        }
        if (me.peek > 0) me.peek = Math.max(0, me.peek - dt * 0.45);
        me.out = me.peek > 0 ? Math.min(1, Math.sin((1 - me.peek) * Math.PI) * 1.6) : 0;
        // (not found for a while: she stays half out, too curious to keep hidden)
        me.out = Math.max(me.out, 0.75 * Math.max(0, Math.min(1, (me.t - 16) / 1.5)));
        // (the whole clearing in the picture, every place in it)
        if (Math.hypot(girl.x - mx, girl.z - mz) < 7.5) S.lens({ az: mz + 1.3, span: 12.8, tall: 8, rise: 0.42, fx: 0.3, fz: 0.1, dof: 0.1, range: 9 });
        // (she walks right into the heap her sister is under)
        if (girl.walking && b.inside?.(girl)) return find();
        // she walked off: her sister gives up and runs home
        if (Math.hypot(girl.x - mx, girl.z - mz) > 11) goHome();
      } else if (me.mode === 'found') {
        // up or down to her feet, and out beside the girl
        const b = hides[me.at];
        me.lift = smoothTo(me.lift, 0, dt * 4.5);
        me.lean = smoothTo(me.lean, 0, dt * 6);
        z.x = smoothTo(z.x, b.to[0], dt * 2);
        z.z = smoothTo(z.z, b.to[1], dt * 2);
        if (me.t < dt * 1.5) {
          z.hopV = 3.4;
          girl.hopV = 2.6;
          sfx.giggle();
          S.confetti(
            z.x,
            (z.y || 0) + 1,
            z.z + 0.3,
            ['#f2a7c0', '#f6c6d8', '#fbf7ee', '#eac15a'],
            16,
            S.heartGeo || S.starGeo,
            2.4
          );
          S.coins.reward('verstoppertje', z.x, (z.y || 0) + 1.4, z.z);
        }
        if (me.t > 0.9 && me.t - dt <= 0.9) {
          z.hopV = 2.6;
          girl.hopV = 2.2;
          sfx.giggle();
        }
        if (me.t > 1.6) {
          me.last = me.at;
          me.rounds++;
          me.mode = 'again';
          me.t = 0;
          z.lift = z.lean = 0;
          z.hiding = false;
        }
      } else if (me.mode === 'again') {
        // she waits by the beech: a tap on it and she hides again
        run(z, ...BESIDE, dt, 2.6);
        if (Math.hypot(z.x - cx - 1.0, z.z - cz - 0.55) < 0.1) {
          z.face = -1;
          z.view = 'side';
        }
        me.idle += dt;
        if (me.idle > 25 || Math.hypot(girl.x - mx, girl.z - mz) > 9.5) {
          goHome();
        }
      }
    }
  };
}
