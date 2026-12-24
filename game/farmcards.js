// What the meadow's animals and its farmer need drawn for what they do when they are tapped (farm-jokes.js).
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';
import { ANIMALS } from './animals.js';

const PIG = ANIMALS.varken,
  MUD = { p: '#9C7757', p2: '#7F5F45' };
/** the piglet that loves its mud: 0-2 clean, 4 on its back in it, 5-7 brown all over (but for its nose), standing and walking */
export const MUDPIG = {
  ...PIG,
  frames: 10,
  still: true,
  draw(g, f) {
    if (f < 4) return PIG.draw(g, f);
    // (8, 9: lying in the straw, asleep and awake)
    if (f > 7) return PIG.draw(g, f - 4);
    if (f > 4) return PIG.draw(g, f - 5, MUD);
    g.save();
    g.translate(0, 134);
    g.scale(1, -1);
    PIG.draw(g, 0);
    g.restore();
    piece(g, '#8a7d6f', U(E(80, 118, 56, 13), E(128, 121, 34, 9), E(36, 122, 22, 7)));
  }
};
/** the piglet that runs: 4-5 at full speed, its tail straight behind it; 6 its curl half back, 7 wound up too tight */
export const RUNPIG = {
  ...PIG,
  frames: 10,
  still: true,
  draw(g, f) {
    if (f < 4) return PIG.draw(g, f);
    // (8, 9: lying in the straw, asleep and awake)
    if (f > 7) return PIG.draw(g, f - 4);
    PIG.draw(g, f === 4 ? 1 : f === 5 ? 2 : 0, { run: f < 6, tail: f < 6 ? 1 : f === 6 ? 0.55 : -0.35 });
  }
};

const FEATHER = '#FCF8F1',
  FEATHER2 = '#E2D6C1',
  HEN = ANIMALS.kip;
const tuft = (g, x, y, a, r = 13) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  piece(
    g,
    FEATHER,
    P([
      [-7, 6],
      [0, -r],
      [7, 6]
    ]),
    0.4
  );
  g.restore();
};
/** the yard's two hens. 4 squeezing out an egg; 5-6 on her side in the dust, a wing out; 7 every feather on end */
export const YARDHEN = {
  ...HEN,
  size: 0.78, // (they live far back in the farm's picture)
  frames: 8,
  still: true,
  draw(g, f) {
    if (f < 4) return HEN.draw(g, f);
    if (f === 4) {
      // (up on her toes over the nest, eyes shut tight)
      HEN.draw(g, 3);
      for (const [x, y, a] of [
        [26, 62, -1.1],
        [38, 46, -0.5],
        [54, 42, -0.1]
      ])
        tuft(g, x, y + 8, a, 15);
      ink(g, 'rgba(228,96,110,.5)', E(92, 66, 8, 6));
      return;
    }
    if (f < 7) {
      const up = f === 6;
      g.save();
      g.translate(6, up ? 4 : 6);
      g.rotate(up ? -0.12 : 0.06);
      HEN.draw(g, 3);
      g.restore();
      // the wing, flung up and down again
      piece(
        g,
        FEATHER2,
        up
          ? S([
              [42, 78],
              [22, 44],
              [36, 34],
              [52, 42],
              [66, 40],
              [76, 76]
            ])
          : S([
              [42, 78],
              [12, 82],
              [8, 96],
              [34, 102],
              [58, 98],
              [76, 84]
            ]),
        0.6
      );
      return;
    }
    // on end: tufts all round her, behind and in front
    piece(g, '#E2803E', U(C(56, 86, 56, 97, 2.2), E(59, 99.5, 7, 2.6), C(68, 86, 68, 97, 2.2), E(71, 99.5, 7, 2.6)));
    for (let i = 0; i < 15; i++) {
      const a = -2.75 + (i / 14) * 4.6;
      tuft(g, 60 + Math.cos(a - 0.2) * 32, 62 + Math.sin(a - 0.2) * 25, a - 0.2 + Math.PI / 2, 17);
    }
    HEN.draw(g, 0);
    for (const [x, y, a] of [
      [36, 58, -0.7],
      [52, 52, -0.4],
      [44, 72, -0.8],
      [62, 68, -0.5],
      [30, 74, -1.2],
      [56, 82, -0.9]
    ])
      tuft(g, x, y, a, 14);
  }
};

/** the straw nest: its back and eggs (0 to 3 of them), and its front rim, a card before the hen */
export const NEST = {
  w: 150,
  h: 80,
  frames: 4,
  still: true,
  size: 0.54,
  thing: true,
  draw(g, f) {
    piece(g, '#cfae4c', E(75, 56, 62, 18));
    ink(g, '#a98a3a', E(75, 53, 50, 11));
    for (const [x, y] of [
      [75, 44],
      [52, 46],
      [98, 46]
    ].slice(0, f))
      piece(g, '#f3dfc4', E(x, y, 13, 17), 0.6);
  }
};
export const NESTRIM = {
  w: 150,
  h: 80,
  frames: 1,
  size: 0.54,
  thing: true,
  draw(g) {
    piece(
      g,
      '#e3c461',
      S([
        [10, 52],
        [40, 62],
        [75, 64],
        [110, 62],
        [140, 52],
        [128, 72],
        [100, 78],
        [50, 78],
        [22, 72]
      ])
    );
    for (const [x0, y0, x1, y1] of [
      [18, 58, 44, 72],
      [52, 66, 84, 74],
      [90, 74, 124, 62],
      [30, 74, 66, 68],
      [104, 66, 136, 58]
    ])
      line(g, '#b8963c', 2.2, [
        [x0, y0],
        [x1, y1]
      ]);
  }
};

/** the enormous turnip, leaves and all; planted, all but its shoulders is under the ground */
export const TURNIP = {
  w: 210,
  h: 260,
  frames: 1,
  size: 1.5,
  thing: true,
  draw(g) {
    const leaf = (a, l, w, col) => {
      g.save();
      g.translate(105, 122);
      g.rotate(a);
      piece(
        g,
        col,
        S([
          [-5, 0],
          [-w * 0.7, -l * 0.4],
          [-w, -l * 0.72],
          [0, -l],
          [w, -l * 0.72],
          [w * 0.7, -l * 0.4],
          [5, 0]
        ]),
        0.7
      );
      line(g, '#dfe8b8', 2.4, [
        [0, -4],
        [0, -l * 0.85]
      ]);
      g.restore();
    };
    leaf(-0.95, 84, 17, '#5f8f4c');
    leaf(0.95, 84, 17, '#5f8f4c');
    leaf(-0.45, 106, 20, '#6fa35b');
    leaf(0.48, 104, 20, '#6fa35b');
    leaf(0, 114, 21, '#7db067');
    piece(g, '#e9dcc8', C(105, 224, 118, 252, 9, 2));
    const body = U(E(105, 172, 84, 58), E(105, 188, 58, 50));
    piece(g, '#fbf3e6', body);
    g.save();
    g.beginPath();
    body(g);
    g.clip();
    ink(
      g,
      '#b98ac6',
      S([
        [0, 90],
        [210, 90],
        [210, 156],
        [170, 166],
        [140, 158],
        [105, 168],
        [72, 158],
        [40, 167],
        [0, 156]
      ])
    );
    g.restore();
    for (const [x, y, w] of [
      [52, 196, 16],
      [142, 204, 18],
      [92, 222, 14]
    ])
      line(g, '#d9cbb4', 2.4, [
        [x, y],
        [x + w, y + 1]
      ]);
  }
};
/** the farmer's hoe, stuck in the soil while his hands are full */
export const HOE = {
  w: 60,
  h: 150,
  frames: 1,
  size: 1.05,
  thing: true,
  draw(g) {
    piece(g, '#8D6A48', C(36, 8, 26, 138, 4.2));
    piece(g, '#8B979C', C(12, 142, 28, 140, 6));
  }
};
/** the field mouse from the corn: 0 stands, 1-2 runs, 3 pulls, 4 sits */
export const MOUSE = {
  w: 130,
  h: 100,
  frames: 5,
  still: true,
  size: 0.34,
  draw(g, f) {
    const c = '#B98F6A',
      c2 = '#9A7352',
      pull = f === 3,
      s = f === 1 ? 9 : f === 2 ? -9 : 0;
    line(g, c2, 4, [
      [34, 74],
      [16, 72],
      [6, 58],
      [10, 46]
    ]);
    if (f === 4) {
      piece(g, c2, C(62, 84, 92, 90, 6));
      piece(g, c, C(56, 88, 84, 94, 7));
    } else
      for (const [x, d, col] of [
        [46, s, c2],
        [80, -s, c2],
        [52, -s, c],
        [86, s, c]
      ])
        piece(g, col, C(x, 78, x + d + (pull ? 8 : 0), 92, 5.5));
    piece(g, c, E(58, 66, 32, 22));
    piece(g, '#F0DEC6', E(62, 78, 20, 9), 0.3);
    piece(g, c2, E(98, 28, 14, 15));
    piece(
      g,
      c,
      S([
        [66, 54],
        [78, 34],
        [98, 34],
        [122, 56],
        [104, 72],
        [78, 72]
      ])
    );
    piece(g, c2, E(80, 28, 15, 16));
    ink(g, '#F0B8BE', E(80, 29, 9, 10));
    piece(g, '#E8788A', E(121, 56, 4.5, 4), 0.3);
    eye(g, 100, 50, 4.6);
    if (pull) piece(g, c, C(82, 70, 108, 74, 5));
  }
};
