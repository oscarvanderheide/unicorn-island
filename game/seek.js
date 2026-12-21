// Hide and seek with her sister, all over an island (Oscar, 2026-12-03: "do rain. then hide and seek. make sure characters
// dont get into other objects"; the game itself is Claude's idea from the list he picked it from: "the sister hides
// somewhere on the island, and a giggle or a bit of her dress peeks out. Find her, and she runs off to hide again").
// The forest has its own round at the beech (crossing.js); this is every other island's.
//   hidden     when the girl has been on an island a little while, free and by day, her sister is there before her: crouched
//              behind one of three things of that island's own (`COVER`: a dog's kennel, apple crates and the washing line
//              by her house in the village; corn stooks by the farm and a rowing boat by the waterfall pool on the meadow;
//              giant cupcakes on the candy island; a flower urn, a striped tent and an archery target at the castle).
//              She was put there out of the picture, so nobody sees her come
//   clues      now and then the thing rustles and she giggles; when the girl comes near she peeks over the top, more often;
//              after half a minute unfound a few little hearts drift from the girl the way she is
//   found      a tap on her or on what she hides behind, or walking right up to it: she jumps up laughing, they hop. Then she
//              runs off (round things, as she always runs) to the next one, out of the picture if she can, and ducks
//   the end    the third time: they both hop, hearts, a coin the first time on each island, and she runs home to bed.
//              She hides again after a while (`REST`)
// Nobody stands inside anything: each thing is a solid where the girl cannot walk; her sister is placed behind it as the
// camera sees it, sunk just enough that her head stays under its top from the camera (worked out from where the camera
// stands every frame), and walking up to the back of it finds her, so the two girls never stand in one place.
// The spots were picked from each island's map by a script (flat lawn a step round, away from trees, walls, doors,
// figures, puddles, the birdwatcher and the places toys stand her, and nothing tall between it and the camera) and looked
// at in shots.
import { movers } from './walkfx.js';
import { dogHead, DOG } from './animals.js';
import { E, S as SM, U, P, piece, ink, line, eye } from './cut.js';
import { come, run, home, mine, seen } from './sister.js';

/* the things she hides behind: drawn like everything else, one kind per island or one per spot. `top`: the height (a share of the card's)
   up to which it is wider than she is: her head stays under it while she hides */
const COVER = {
  // the village: three things of its own, one per spot (Oscar, 2026-12-04: "only one [washing line] near starting house
  // is fine, use other things to hide behind"; the kennel and the crates are Claude's)
  dorp: [
    // east of grandma's house, past the forest's way: a dog's kennel, red roof, a bone on its plate and a bowl beside it
    // (large: the dog inside is drawn as big as the dog outside; at 0.92 high it shrank going in, Oscar, 2026-12-21)
    {
      w: 220,
      h: 200,
      size: 1.46,
      top: 0.55,
      // (1: the village dog lies inside, her head and front paws out of the door: dog.js, Oscar 2026-12-21)
      frames: 2,
      kennel: true,
      draw(g, fr = 0) {
        piece(
          g,
          '#C79A66',
          P([
            [44, 98],
            [176, 98],
            [176, 192],
            [44, 192]
          ])
        );
        for (const x of [77, 110, 143])
          line(g, '#A97E4E', 2, [
            [x, 104],
            [x, 190]
          ]);
        ink(
          g,
          '#4B3D3D',
          U(
            E(110, 146, 28, 26),
            P([
              [82, 146],
              [138, 146],
              [138, 192],
              [82, 192]
            ])
          )
        );
        if (fr === 1) {
          g.save();
          g.translate(108, 162);
          g.scale(0.72, 0.72);
          dogHead(g, 0, 0, 0, true, false);
          g.restore();
          piece(g, DOG.c, U(E(97, 188, 10, 5.5), E(121, 188, 10, 5.5)));
        }
        piece(
          g,
          '#C79A66',
          P([
            [42, 104],
            [110, 46],
            [178, 104]
          ])
        );
        piece(
          g,
          '#D9534F',
          P([
            [24, 108],
            [110, 28],
            [196, 108],
            [184, 116],
            [110, 48],
            [36, 116]
          ])
        );
        piece(g, '#F4ECDC', E(110, 92, 20, 9), 0.5);
        ink(
          g,
          '#C79A66',
          U(
            E(100, 89, 4, 4),
            E(100, 95, 4, 4),
            E(120, 89, 4, 4),
            E(120, 95, 4, 4),
            P([
              [100, 90],
              [120, 90],
              [120, 94],
              [100, 94]
            ])
          )
        );
        piece(
          g,
          '#7FB3CC',
          P([
            [176, 178],
            [206, 178],
            [200, 192],
            [182, 192]
          ])
        );
        ink(g, '#8D6A48', E(191, 179, 13, 3));
      }
    },
    // by the lane to the east bridge: apple crates, two on the grass and one on top, heaped with apples
    {
      w: 220,
      h: 200,
      size: 0.96,
      top: 0.42,
      draw(g) {
        const crate = (x0, y0, x1, y1) => {
          piece(
            g,
            '#E2C98A',
            P([
              [x0, y0],
              [x1, y0],
              [x1, y1],
              [x0, y1]
            ])
          );
          for (let y = y0 + 18; y < y1 - 6; y += 18)
            ink(
              g,
              '#B08552',
              P([
                [x0, y],
                [x1, y],
                [x1, y + 4],
                [x0, y + 4]
              ])
            );
          for (const x of [x0, x1 - 9])
            ink(
              g,
              '#C9A960',
              P([
                [x, y0],
                [x + 9, y0],
                [x + 9, y1],
                [x, y1]
              ])
            );
        };
        for (const [x, y] of [
          [30, 124],
          [56, 120],
          [84, 124],
          [136, 124],
          [162, 120],
          [188, 124]
        ])
          piece(g, '#D9534F', E(x, y, 13, 12), 0.6);
        crate(16, 126, 106, 192);
        crate(114, 126, 204, 192);
        for (const [x, y] of [
          [78, 58],
          [102, 52],
          [126, 56],
          [146, 60],
          [90, 46],
          [116, 44]
        ])
          piece(g, '#D9534F', E(x, y, 14, 13), 0.6);
        piece(
          g,
          '#6F8F4E',
          SM([
            [116, 32],
            [128, 24],
            [134, 30],
            [122, 36]
          ]),
          0.4
        );
        crate(64, 62, 160, 126);
      }
    },
    // at home, beside her house: a washing line with small clothes (a T-shirt, trousers, a dress, socks) and a laundry basket
    // under it, which she crouches behind (Oscar: "the things on it should be smaller and more recognizable")
    {
      // (2026-12-21, Oscar: "you can even make it wider, like 50% wider": the far post moved out, a towel and a small
      // red shirt more on the line)
      w: 375,
      h: 200,
      size: 1.06,
      top: 0.32,
      // (0 hangs still; 1 and 2 blow out on the line as she runs past: walkfx.js, Oscar 2026-12-19 "wasgoed aan de lijn ook")
      frames: 3,
      flutter: true,
      draw(g, fr = 0) {
        // each thing turns about where it is pegged, a little more the lighter it is
        const blow = (cx, cy, k, fn) => {
          const a = fr === 1 ? 0.2 * k : fr === 2 ? -0.09 * k : 0;
          g.save();
          g.translate(cx, cy);
          g.rotate(a);
          g.translate(-cx, -cy);
          fn();
          g.restore();
        };
        for (const x of [22, 353]) {
          piece(
            g,
            '#8D6A48',
            P([
              [x - 5, 22],
              [x + 5, 22],
              [x + 5, 192],
              [x - 5, 192]
            ])
          );
          piece(
            g,
            '#7A5A3E',
            P([
              [x - 12, 22],
              [x + 12, 22],
              [x + 12, 30],
              [x - 12, 30]
            ]),
            0.6
          );
        }
        line(g, '#E2D6C1', 2.4, [
          [22, 32],
          [125, 41],
          [187, 43],
          [250, 41],
          [353, 32]
        ]);
        blow(69, 38, 1, () => {
          // a pink T-shirt with a mint stripe
          piece(
            g,
            '#F4A6C4',
            P([
              [48, 36],
              [58, 36],
              [64, 42],
              [70, 36],
              [80, 36],
              [96, 50],
              [89, 60],
              [82, 55],
              [82, 90],
              [56, 90],
              [56, 55],
              [49, 60],
              [42, 50]
            ])
          );
          ink(
            g,
            '#9ED9CF',
            P([
              [40, 66],
              [98, 66],
              [98, 73],
              [40, 73]
            ])
          );
        });
        blow(122, 40, 0.7, () => {
          // blue trousers, hung by the waist
          piece(
            g,
            '#7FB3CC',
            P([
              [104, 39],
              [140, 39],
              [143, 112],
              [127, 112],
              [122, 62],
              [117, 112],
              [101, 112]
            ])
          );
          ink(
            g,
            '#6A9CB6',
            P([
              [100, 39],
              [144, 39],
              [144, 46],
              [100, 46]
            ])
          );
        });
        blow(175, 40, 1.1, () => {
          // a lilac dress with white dots
          piece(
            g,
            '#BBA6EA',
            P([
              [162, 38],
              [168, 38],
              [174, 44],
              [180, 38],
              [186, 38],
              [190, 52],
              [186, 56],
              [202, 100],
              [148, 100],
              [164, 56],
              [160, 52]
            ])
          );
          for (const [x, y] of [
            [166, 70],
            [182, 66],
            [174, 84],
            [160, 90],
            [190, 88]
          ])
            ink(g, '#FCF8F1', E(x, y, 3.5, 3.5));
        });
        blow(212, 36, 1.4, () => {
          // a pair of yellow socks
          for (const x of [204, 215])
            piece(
              g,
              '#E6B748',
              P([
                [x, 35],
                [x + 8, 35],
                [x + 8, 56],
                [x + 13, 62],
                [x + 11, 68],
                [x, 66]
              ])
            );
        });
        blow(262, 41, 0.6, () => {
          // a cream towel with a pink stripe
          piece(
            g,
            '#F4ECDC',
            P([
              [243, 40],
              [281, 40],
              [281, 104],
              [243, 104]
            ])
          );
          ink(
            g,
            '#F4A6C4',
            P([
              [243, 88],
              [281, 88],
              [281, 95],
              [243, 95]
            ])
          );
        });
        blow(314, 37, 1.2, () => {
          // a small red shirt
          piece(
            g,
            '#E98F8F',
            P([
              [298, 36],
              [306, 36],
              [311, 41],
              [316, 36],
              [324, 36],
              [337, 48],
              [331, 56],
              [326, 52],
              [326, 80],
              [304, 80],
              [304, 52],
              [299, 56],
              [293, 48]
            ])
          );
        });
        // pegs
        for (const x of [52, 76, 108, 136, 165, 183, 208, 219, 247, 277, 302, 320])
          piece(
            g,
            '#E2803E',
            P([
              [x - 2.5, 28],
              [x + 2.5, 28],
              [x + 2.5, 44],
              [x - 2.5, 44]
            ]),
            0.5
          );
        // the laundry basket on the grass, a mint towel folded on top
        piece(
          g,
          '#9ED9CF',
          SM([
            [70, 140],
            [76, 124],
            [118, 120],
            [134, 128],
            [132, 140]
          ])
        );
        piece(
          g,
          '#F4ECDC',
          SM([
            [124, 140],
            [134, 126],
            [168, 124],
            [180, 140]
          ])
        );
        piece(
          g,
          '#C79A66',
          P([
            [50, 140],
            [200, 140],
            [192, 192],
            [58, 192]
          ])
        );
        for (const y of [156, 170, 184])
          ink(
            g,
            '#A97E4E',
            P([
              [40, y],
              [210, y],
              [210, y + 2.5],
              [40, y + 2.5]
            ])
          );
        for (let x = 66; x < 190; x += 14)
          line(g, '#A97E4E', 1.6, [
            [x, 146],
            [x + 2, 190]
          ]);
        piece(
          g,
          '#A97E4E',
          P([
            [44, 134],
            [206, 134],
            [206, 146],
            [44, 146]
          ])
        );
        for (const x of [62, 188]) ink(g, '#7A5A3E', E(x, 140, 7, 3));
      }
    }
  ],
  // three sheaves of corn leant together, tied with a band
  wei: {
    w: 220,
    h: 210,
    size: 1.16,
    top: 0.7,
    draw(g) {
      piece(g, '#C79A66', E(110, 196, 98, 9));
      const sheaf = (pts, col, band) => {
        piece(g, col, SM(pts));
        ink(g, '#8D6A48', P(band));
      };
      sheaf(
        [
          [20, 198],
          [34, 110],
          [52, 52],
          [80, 36],
          [96, 84],
          [98, 198]
        ],
        '#CF9C35',
        [
          [30, 124],
          [96, 120],
          [96, 130],
          [28, 134]
        ]
      );
      sheaf(
        [
          [122, 198],
          [124, 84],
          [140, 36],
          [168, 52],
          [186, 110],
          [200, 198]
        ],
        '#CF9C35',
        [
          [124, 120],
          [190, 124],
          [192, 134],
          [124, 130]
        ]
      );
      sheaf(
        [
          [64, 200],
          [72, 78],
          [92, 22],
          [128, 22],
          [148, 78],
          [156, 200]
        ],
        '#E6B748',
        [
          [70, 116],
          [150, 116],
          [151, 127],
          [69, 127]
        ]
      );
      for (let i = 0; i < 9; i++) {
        const x = 88 + i * 5.5;
        line(g, '#F2D987', 2, [
          [x, 40],
          [x + (i - 4) * 2.4, 14 + (i % 3) * 4]
        ]);
      }
      for (let i = 0; i < 6; i++)
        line(g, '#B98C3A', 1.6, [
          [80 + i * 12, 150],
          [82 + i * 12, 192]
        ]);
    }
  },
  // a giant cupcake: a pleated pink case, cream swirls, sprinkles and a cherry
  regenboog: {
    w: 220,
    h: 214,
    size: 1.04,
    top: 0.6,
    draw(g) {
      piece(
        g,
        '#F4A6C4',
        P([
          [34, 118],
          [186, 118],
          [166, 204],
          [54, 204]
        ])
      );
      for (let i = 1; i < 8; i++) {
        const x = 34 + i * 19;
        line(g, '#E98FB0', 3, [
          [x, 122],
          [110 + (x - 110) * 0.86, 200]
        ]);
      }
      piece(g, '#FCF8F1', U(E(110, 112, 88, 26), E(110, 84, 70, 28), E(110, 56, 48, 26), E(110, 34, 24, 16)));
      ink(g, '#F4ECDC', E(96, 76, 40, 8, -0.1));
      for (const [x, y, c, a] of [
        [70, 104, '#9ED9CF', 0.6],
        [146, 98, '#BBA6EA', -0.5],
        [100, 70, '#E6B748', 0.3],
        [134, 62, '#F4A6C4', 1.1],
        [84, 50, '#BBA6EA', -0.9],
        [122, 112, '#E2803E', 0.2]
      ])
        piece(g, c, E(x, y, 7, 2.6, a), 0.3);
      line(g, '#6F8F4E', 2.6, [
        [112, 20],
        [124, 6]
      ]);
      piece(g, '#D9534F', E(110, 22, 12, 12));
      ink(g, '#F2A3A0', E(106, 18, 4, 3));
    }
  },
  // a round archery target on a bale of straw, an arrow in its gold
  kasteel: {
    w: 210,
    h: 224,
    size: 1.1,
    top: 0.78,
    draw(g) {
      piece(
        g,
        '#E2C98A',
        P([
          [22, 160],
          [188, 160],
          [192, 214],
          [18, 214]
        ])
      );
      for (const y of [176, 194])
        ink(
          g,
          '#C9A960',
          P([
            [20, y],
            [190, y],
            [190, y + 3],
            [20, y + 3]
          ])
        );
      piece(g, '#E2C98A', E(105, 92, 82, 80));
      ink(g, '#FCF8F1', E(105, 92, 68, 66));
      ink(g, '#4B3D3D', E(105, 92, 54, 52));
      ink(g, '#7FB3CC', E(105, 92, 40, 39));
      ink(g, '#E2803E', E(105, 92, 26, 25));
      ink(g, '#E6B748', E(105, 92, 12, 12));
      line(g, '#8D6A48', 3, [
        [112, 88],
        [176, 52]
      ]);
      piece(
        g,
        '#F4A6C4',
        P([
          [172, 46],
          [190, 40],
          [184, 58]
        ]),
        0.5
      );
    }
  }
};
// (more to come: the beach a striped windbreak, the snow island a snowman; their islands have too little open lawn yet)

/* a thing of its own where the island's own kind made no sense (Oscar, 2026-12-04, after the washing lines all over the
   village: "maybe you also did weird shit on other islands"; what stands there instead is Claude's) */
// by the meadow's waterfall pool: a little rowing boat pulled up on the bank, its oars across it
const BOAT = {
  w: 250,
  h: 150,
  size: 0.72,
  top: 0.7,
  draw(g) {
    // the far oar, leant against the hull
    line(g, '#A97E4E', 5, [
      [40, 30],
      [150, 92]
    ]);
    piece(g, '#A97E4E', E(36, 28, 16, 7, 0.5));
    piece(
      g,
      '#7FB3CC',
      SM([
        [14, 52],
        [236, 52],
        [222, 98],
        [190, 132],
        [120, 140],
        [56, 132],
        [26, 96]
      ])
    );
    ink(
      g,
      '#FCF8F1',
      P([
        [10, 76],
        [240, 76],
        [240, 84],
        [10, 84]
      ])
    );
    piece(
      g,
      '#8D6A48',
      P([
        [8, 46],
        [242, 46],
        [238, 58],
        [12, 58]
      ])
    );
    // her name painted on: a little heart
    ink(
      g,
      '#F4A6C4',
      U(
        E(176, 104, 6, 6),
        E(186, 104, 6, 6),
        P([
          [170, 106],
          [192, 106],
          [181, 118]
        ])
      )
    );
    // the near oar
    line(g, '#C79A66', 5, [
      [210, 24],
      [100, 98]
    ]);
    piece(g, '#C79A66', E(214, 22, 16, 7, -0.55));
  }
};
// in the castle's garden among the hedges: a stone urn on a plinth, roses spilling over it
const URN = {
  w: 200,
  h: 214,
  size: 1.1,
  top: 0.6,
  draw(g) {
    for (const [x, y, c] of [
      [58, 62, '#6F8F4E'],
      [142, 62, '#6F8F4E'],
      [100, 44, '#7FA05C'],
      [76, 46, '#7FA05C'],
      [124, 46, '#7FA05C']
    ])
      piece(g, c, E(x, y, 26, 20));
    for (const [x, y, c] of [
      [62, 52, '#F4A6C4'],
      [96, 34, '#D9534F'],
      [128, 40, '#F4A6C4'],
      [146, 64, '#D9534F'],
      [80, 66, '#D9534F'],
      [114, 60, '#F4A6C4'],
      [52, 74, '#F4A6C4']
    ]) {
      piece(g, c, E(x, y, 10, 9), 0.5);
      ink(g, 'rgba(255,255,255,.35)', E(x - 2, y - 2, 4, 3));
    }
    piece(
      g,
      '#D8D2E2',
      U(
        E(100, 96, 66, 30),
        P([
          [40, 92],
          [160, 92],
          [124, 138],
          [76, 138]
        ])
      )
    );
    ink(
      g,
      '#C3BBD2',
      P([
        [36, 86],
        [164, 86],
        [164, 94],
        [36, 94]
      ])
    );
    piece(
      g,
      '#D8D2E2',
      P([
        [82, 136],
        [118, 136],
        [114, 150],
        [86, 150]
      ])
    );
    piece(
      g,
      '#E2D6C1',
      P([
        [38, 150],
        [162, 150],
        [162, 204],
        [38, 204]
      ])
    );
    ink(
      g,
      '#CFC2A9',
      P([
        [38, 150],
        [162, 150],
        [162, 160],
        [38, 160]
      ])
    );
    ink(
      g,
      '#CFC2A9',
      P([
        [62, 170],
        [138, 170],
        [138, 194],
        [62, 194]
      ])
    );
  }
};
// by the castle's carousel: a striped tent with a pennant, its door flap tied open a little
const TENT = {
  w: 220,
  h: 190,
  size: 1.06,
  top: 0.58,
  draw(g) {
    piece(
      g,
      '#FCF8F1',
      P([
        [28, 72],
        [192, 72],
        [196, 180],
        [24, 180]
      ])
    );
    for (const x of [44, 88, 132, 176])
      ink(
        g,
        '#E98FB0',
        P([
          [x - 14, 72],
          [x + 8, 72],
          [x + 9, 180],
          [x - 15, 180]
        ])
      );
    ink(
      g,
      '#4B3D3D',
      P([
        [100, 180],
        [110, 104],
        [124, 180]
      ])
    );
    piece(
      g,
      '#F4A6C4',
      P([
        [110, 10],
        [200, 76],
        [20, 76]
      ])
    );
    for (const k of [-2, -1, 0, 1, 2])
      ink(
        g,
        '#FCF8F1',
        P([
          [110, 14],
          [110 + k * 36 - 8, 76],
          [110 + k * 36 + 8, 76]
        ])
      );
    for (let i = 0; i < 9; i++) piece(g, i % 2 ? '#F4A6C4' : '#FCF8F1', E(30 + i * 20, 78, 11, 9), 0.5);
  }
};
COVER.wei = [COVER.wei, COVER.wei, BOAT];
COVER.kasteel = [URN, TENT, COVER.kasteel];

const REST = 75; // seconds after a round before she hides again
let rest = 20; // (shared by all islands: one sister)
// (not by herself in a test page: tests that stay a while on an island would find her out of bed; t-paper-seek turns it on)
let auto = typeof location === 'undefined' || !/[?&]test\b/.test(location.search);
export const seekAuto = on => {
  auto = on;
  if (on) rest = 0;
};

/** hide and seek on island `kind`, behind things at `spots` (the world's measure) */
export function seeker(S, kind, spots) {
  if (!COVER[kind]) return null;
  // (one kind for all three, or a list: a thing of its own at each spot)
  const DS = [].concat(COVER[kind]);
  const { girl, sfx } = S,
    [ox, oz] = S.at([0, 0]);
  const covers = spots.map(([x, z], i) => {
    const D = DS[i % DS.length],
      f = S.figure('verstop-' + kind + i, { ...D, frames: D.frames || 1, thing: true, draw: (g, fr) => D.draw(g, fr) });
    f.hideTop = D.top;
    f.x = x;
    f.z = z;
    f.face = i % 2 ? -1 : 1;
    f.wob = 0;
    // (the washing line's clothes blow out as someone runs past under them: a few flaps, then they hang still)
    let flap = 0;
    f.act = () => {
      f.tilt = Math.sin(f.wob * 22) * 0.05 * f.wob;
      if (!D.flutter) return;
      if (
        flap <= 0 &&
        movers(S).some(q => q.walking && Math.abs(q.x - f.x) < f.W * 0.55 && Math.abs(q.z - f.z) < 0.9)
      ) {
        flap = 12;
        sfx.swish(2);
      }
      f.setFrame(flap > 0 ? (Math.floor(flap-- / 2) % 2 ? 1 : 2) : 0);
    };
    // (the village's kennel: while the dog follows her, a tap sends it in, and a tap while it lies there brings it out, dog.js.
    // Her sister hiding behind it is found first)
    if (D.kennel) S.kennel = f;
    f.onTap = () => {
      if (!(me.mode === 'hide' && me.at === i) && f.tapFirst && f.tapFirst()) return;
      tapCover(i);
    };
    S.solid({ x: x - ox, z: z - oz, r: f.W * 0.36 });
    return f;
  });
  const me = { mode: null, at: -1, t: 0, round: 0, visit: 0, clue: 4, peek: 0, lost: 0, hints: 0 };
  const zs = () => (mine(S, me) ? S.zus() : null);
  // (behind it: just past its solid and the way-finder's margin round it, so her way can end right there, round things)
  const back = c => Math.max(0.62, c.W * 0.36 + 0.25);
  /** where she crouches behind cover i, as the camera sees it now, and how high her feet are: hidden or peeking (k 0..1) */
  function behind(i, k) {
    const c = covers[i],
      BACK = back(c),
      [cx, cz, cy] = S.camAt();
    let dx = c.x - cx,
      dz = c.z - cz;
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    const gy = S.heightAt(c.x, c.z) ?? 0,
      top = c.H * c.hideTop,
      // (from up where the camera is, what stands BACK behind the top shows above it: so lower by the camera's slope)
      slope = Math.max(0, (cy - gy - top) / l),
      z = S.zus(),
      H = z ? z.H : 1.3,
      // (her feet as high as leaves her head just under its top as the camera sees it; peeking, her eyes over it)
      base = top - BACK * slope - H,
      hidden = base - 0.1,
      peek = base + 0.9;
    // (never up off the ground: standing is as high as she peeks)
    return [c.x + dx * BACK, c.z + dz * BACK, gy, Math.min(0, hidden + (peek - hidden) * k)];
  }
  /** beside cover i, as the camera sees it: on the side away from the girl, a step clear of its edge */
  function beside(i) {
    const c = covers[i],
      [cx, cz] = S.camAt();
    let dx = c.x - cx,
      dz = c.z - cz;
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    const rx = -dz,
      rz = dx,
      side = (girl.x - c.x) * rx + (girl.z - c.z) * rz > 0 ? -1 : 1,
      out = c.W * 0.5 + 0.32;
    // (the side away from the girl if nothing stands there, a lamp post say; else the other side)
    const gy = S.heightAt(c.x, c.z) ?? 0;
    for (const sd of [side, -side]) {
      const x = c.x + rx * sd * out + dx * 0.15,
        z = c.z + rz * sd * out + dz * 0.15;
      if (S.free(x, z, gy) && S.free(x + rx * sd * 0.3, z + rz * sd * 0.3, gy)) return [x, z];
    }
    for (const sd of [side, -side]) {
      const x = c.x + rx * sd * out + dx * 0.15,
        z = c.z + rz * sd * out + dz * 0.15;
      if (S.heightAt(x, z) !== null) return [x, z];
    }
    return [c.x - dx * 0.9, c.z - dz * 0.9];
  }
  const far = i => {
    const [x, z, y] = behind(i, 0);
    return !seen(x, y + 0.6, z);
  };
  function place(z, i, k) {
    const [x, zz, y, lift] = behind(i, k);
    z.x = x;
    z.z = zz;
    z.y = y;
    z.lift = lift;
    z.walking = false;
    z.view = 'front';
  }
  function hideAt(i) {
    me.at = i;
    me.mode = 'hide';
    me.t = 0;
    me.clue = 5 + Math.random() * 3;
    me.peek = 0;
    me.lost = 0;
    me.duck = undefined;
  }
  function found() {
    const z = zs();
    if (!z || me.mode !== 'hide') return;
    me.mode = 'found';
    me.t = 0;
    me.round++;
  }
  function tapCover(i) {
    const c = covers[i];
    c.wob = 1;
    sfx.rustle();
    if (me.mode === 'hide' && i === me.at) found();
    else if (me.mode === 'hide') {
      // (not here: somewhere her sister giggles, and her own thing rustles)
      setTimeout(() => {
        if (me.mode !== 'hide') return;
        covers[me.at].wob = 0.6;
        sfx.giggle();
      }, 600);
    }
  }
  /** the next one to run to: not this one, out of the picture if one is, else the furthest from the girl */
  function next() {
    const others = covers.map((c, i) => i).filter(i => i !== me.at),
      out = others.filter(far),
      pool = out.length ? out : others;
    return pool.sort(
      (a, b) =>
        Math.hypot(covers[b].x - girl.x, covers[b].z - girl.z) - Math.hypot(covers[a].x - girl.x, covers[a].z - girl.z)
    )[0];
  }
  function stop() {
    me.mode = null;
    me.visit = 0;
    rest = REST;
  }
  return {
    covers,
    state: () => ({ mode: me.mode, at: me.at, to: me.to, round: me.round, peeking: me.peek > 0, sister: !!zs() }),
    /** tests: hide her now behind cover i */
    hideNow(i = 0) {
      const z = come(S, me, behind(i, 0));
      if (!z) return false;
      z.onTap = () => (me.mode === 'hide' ? found() : ((z.hopV = 2), sfx.giggle()));
      me.round = 0;
      hideAt(i);
      place(z, i, 0);
      return true;
    },
    /** tests: she is found at cover `from` and runs to cover `to` */
    runFrom(from, to) {
      if (!this.hideNow(from)) return false;
      const z = S.zus(),
        [x, zz] = beside(from);
      z.x = x;
      z.z = zz;
      z.lift = 0;
      me.round = 1;
      me.mode = 'run';
      me.t = 0;
      me.to = to;
      me.goal = behind(to, 0);
      return true;
    },
    /** tests: she peeks now */
    peekNow() {
      if (me.mode === 'hide') me.peek = 1;
    },
    behind,
    step({ dt }) {
      for (const c of covers) if (c.wob > 0) c.wob = Math.max(0, c.wob - dt * 2);
      const here = S.where() === kind;
      if (!me.mode) {
        if (!here) {
          me.visit = 0;
          return;
        }
        const z = S.zus();
        // (out with another moment, or just back from one: she rests a while before she hides)
        if (z && z.out) rest = Math.max(rest, 40);
        rest = Math.max(0, rest - dt);
        me.visit += dt;
        if (!auto || rest > 0 || me.visit < 12 || !z || z.out || S.playing() || S.eve() > 0.3 || S.riding()) return;
        // she is there before the girl: behind one of them that is out of the picture
        const free = covers.map((c, i) => i).filter(far);
        if (!free.length) return;
        const i = free[Math.floor(Math.random() * free.length)];
        if (!come(S, me, behind(i, 0))) return;
        z.onTap = () => (me.mode === 'hide' ? found() : ((z.hopV = 2), sfx.giggle()));
        me.round = 0;
        hideAt(i);
        place(z, i, 0);
        return;
      }
      const z = zs();
      if (!z) {
        stop();
        return;
      } // (another moment took her, or the girl left the island: she is home in bed)
      const toy = S.playing();
      if (toy && toy.cinema) {
        // a film: she is let go at once, in bed (hidden she is out of sight anyway); a film that wants her takes her itself
        z.out = false;
        z.owner = null;
        z.onTap = null;
        z.lift = 0;
        z.walking = false;
        stop();
        return;
      }
      me.t += dt;
      if (me.mode === 'hide' && toy) {
        // (while she plays with a toy: her sister stays hidden and still, no clues, not found by walking past)
        place(z, me.at, 0);
        return;
      }
      if (me.mode === 'hide') {
        const c = covers[me.at],
          d = Math.hypot(girl.x - c.x, girl.z - c.z),
          near = d < 3.4;
        // walking right up to it (round its back, too): found, so the two of them never stand in one place
        if (d < c.W * 0.36 + 0.55) {
          found();
          return;
        }
        me.clue -= dt * (near ? 2 : 1);
        if (me.clue <= 0) {
          me.clue = 6 + Math.random() * 4;
          c.wob = near ? 0.8 : 0.5;
          sfx.giggle();
          if (near) me.peek = 1;
        }
        if (me.peek > 0) me.peek = Math.max(0, me.peek - dt * 0.8);
        place(z, me.at, Math.sin(me.peek * Math.PI) ** 0.6);
        // (mine) not found for half a minute: a few little hearts drift from the girl the way she is
        me.lost += dt;
        if (me.lost > 30) {
          me.lost = 18;
          const dx = c.x - girl.x,
            dz = c.z - girl.z,
            l = Math.hypot(dx, dz) || 1;
          for (let k = 1; k <= 3; k++)
            setTimeout(
              () =>
                S.confetti(
                  girl.x + (dx / l) * k * 0.7,
                  (girl.y || 0) + 1.1,
                  girl.z + (dz / l) * k * 0.7,
                  ['#f2a7c0', '#f6c6d8'],
                  2,
                  S.heartGeo,
                  0.8,
                  true
                ),
              k * 260
            );
        }
      } else if (me.mode === 'found') {
        const c = covers[me.at];
        if (me.t < dt * 1.5) {
          me.from = [z.x, z.z, z.lift || 0];
          me.side = beside(me.at);
          z.hopV = 3.4;
          girl.hopV = 2.4;
          c.wob = 1;
          sfx.giggle();
          S.confetti(
            z.x,
            (z.y || 0) + 1,
            z.z + 0.3,
            ['#f2a7c0', '#f6c6d8', '#fbf7ee', '#eac15a'],
            12,
            S.heartGeo || S.starGeo,
            2.2
          );
        }
        // out she jumps, to the side away from the girl, into the open
        const e = Math.min(1, me.t / 0.4),
          k = e * e * (3 - 2 * e);
        z.x = me.from[0] + (me.side[0] - me.from[0]) * k;
        z.z = me.from[1] + (me.side[1] - me.from[1]) * k;
        z.y = S.heightAt(z.x, z.z) ?? z.y;
        z.lift = me.from[2] * (1 - k);
        z.walking = false;
        z.view = 'front';
        if (me.round >= 3) {
          if (me.t > 0.9 && me.t - dt <= 0.9) {
            z.hopV = 2.8;
            girl.hopV = 2.6;
            sfx.chime();
            S.confetti(
              z.x,
              (z.y || 0) + 1.2,
              z.z,
              ['#f2a7c0', '#f6c6d8', '#fbf7ee', '#eac15a'],
              22,
              S.heartGeo || S.starGeo,
              2.8
            );
            S.coins.reward('verstop-' + kind, z.x, (z.y || 0) + 1.4, z.z);
          }
          if (me.t > 2.6) {
            home(S, me, z.x < girl.x ? -1 : 1);
            stop();
          }
        } else if (me.t > 1.3) {
          me.mode = 'run';
          me.t = 0;
          me.to = next();
          // (where to run is fixed when she sets off, as the camera then sees it: the way round things is worked out once)
          me.goal = behind(me.to, 0);
          sfx.giggle();
        }
      } else if (me.mode === 'run') {
        // to its far side as the camera sees it, round things (it is a solid: she never runs through it)
        const [tx, tz] = me.goal;
        // (who walks about, a cow, may have stepped into her way since it was worked out: then it is worked out again)
        me.look = (me.look || 0) - dt;
        if (me.look <= 0 && z.way) {
          me.look = 0.3;
          const ax = z.x + (z.dirX || 0) * 0.7,
            az = z.z + (z.dirZ || 0) * 0.7;
          if (
            S.myFigures().some(
              f =>
                f !== z &&
                f.g.visible &&
                !covers.includes(f) &&
                f.H >= 0.35 &&
                Math.hypot(f.x - ax, f.z - az) < f.W * 0.5 + 0.3 &&
                Math.hypot(f.x - tx, f.z - tz) > f.W * 0.5 + 0.3
            )
          )
            z.way = null;
        }
        const there = run(z, tx, tz, dt, 3.3);
        z.lift = 0;
        if (there || (me.t > 12 && far(me.to))) {
          hideAt(me.to);
          me.duck = 0;
        }
      }
      if (me.mode === 'hide' && me.duck !== undefined && me.duck < 1) {
        // she has just got there: she ducks, not drops
        me.duck = Math.min(1, me.duck + dt * 3);
        const [, , , lift] = behind(me.at, 0);
        z.lift = lift * me.duck;
        if (me.duck >= 1) me.duck = undefined;
      }
    }
  };
}
