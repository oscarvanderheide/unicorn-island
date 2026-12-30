// The meadow's sleeping giant (Oscar, 2026-11-29: "meadow needs a memorable character to interact with ... not
// necessarily for story but just in general"). An old giant lies asleep in the grass on the meadow's south shore, on his
// back, his woolly hat fallen off behind his head, a mossy green jumper with flowers growing on his belly, patched
// trousers, and big boots with a hole that his big toe pokes out of. He breathes slowly; close by he can be heard snoring.
//   his nose    a tap: it twitches, twitches... ATCHOO! Petals fly everywhere and everybody near him jumps
//   his belly   a tap: she climbs up onto it and bounces, boing, boing (Oscar: "I want to be able to jump on the belly of the
//               sleeping giant"); a tap while she bounces, one more. Then it rumbles, and a little blue bird that lives in his
//               beard pops out, flies a loop, sings, and goes back
//   his toes    a tap: his big toe wiggles and he giggles in his sleep
// The bell (Oscar, 2026-12-01: "a hidden cave ... a special bell ... with the bell we should be able to wake up the giant. and
// then we should have some insane, magical interaction with it"): found in the chest in the cave behind the hanging flowers
// (set-grot.js). With it, any tap on him (or on the bell in her row at the top, near him) is a little film: she walks to her
// spot, the bell flies up over his face, wiggles and rings; he twitches, yawns, opens his eyes, and in a puff of paper smoke
// he stands up, his hat back on his head (GIANT_UP, his arms paper arms on pins at his shoulders). Standing:
//   his head or a hand   the toss: his hand down beside her, she hops into his palm; two flicks pop her up and he catches
//                        her; he crouches and springs up, his arm swinging up, and lets go: up she shoots, spinning, far
//                        into the sky; his red spotted hanky opens over her as a parachute and she floats down, steered left
//                        and right (stick, arrows, a finger beside her) through paper coins hanging in the air
//   his belly or feet    a stomp: he jumps, and lands with a THUMP that makes everybody near him hop
// Left alone a while he yawns, and in a puff lies down to sleep again, so the bell is worth ringing again. Nothing here can
// go wrong.
import { THREE } from './kit.js';
import { E, S as SM, C, U, P, piece, ink, line, eye } from './cut.js';
import { THINGS } from './things.js';

/** the bell's ring: two soft bright notes together, a little higher every other time (k) */
export function ding(sfx, k = 0) {
  const f = k % 2 ? 1174.7 : 1046.5;
  sfx.note(f);
  sfx.note(f * 1.26);
}

const SK = '#EBBD98',
  SK2 = '#D4A27C',
  BEARD = '#F4ECDC',
  BEARD2 = '#DCD2C0',
  JUMPER = '#7FA86A',
  JUMPER2 = '#6A9457',
  TROUSERS = '#8FA3C0',
  TROUSERS2 = '#7488A8',
  PATCH = '#E2B86A',
  BOOT = '#8D6A48',
  BOOT2 = '#6E4E34',
  HAT = '#D9534F',
  DARK = '#33262E',
  MOUTH = '#8A3D4C';
const arc = (cx, cy, r, a0, a1, n = 10) =>
  [...Array(n + 1)].map((_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const flower = (g, x, y, c) => {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    piece(g, c, E(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, 5), 0.3);
  }
  piece(g, '#F2D86B', E(x, y, 3.6, 3.6), 0.3);
};

/** frames: 0 breathing in, 1 breathing out, 2 the sneeze, 3 a giggle (his toe wiggled), 4 his belly pressed down (she lands on it),
 *  5 waking: his eyes open, smiling, 6 waking: an enormous yawn. (Awake he stands up: GIANT_UP.) The drawing starts PAD to the
 *  right on its card, so his hat can lie on the grass beside his head, not behind it (Oscar, 2026-12-01: "when lying the hat
 *  also looks weird") */
export const PAD = 80;
export const GIANT = {
  w: 720 + PAD,
  h: 270,
  frames: 7,
  size: 2.7,
  draw(g, f) {
    const lift = f === 0 ? 9 : f === 2 || f === 6 ? 14 : f === 4 ? -14 : 0,
      GY = 262;
    g.save();
    g.translate(PAD, 0);
    // the far boot, behind
    piece(
      g,
      BOOT2,
      P([
        [580, GY],
        [582, GY - 82],
        [604, GY - 122],
        [628, GY - 124],
        [638, GY - 96],
        [640, GY]
      ])
    );
    // his legs in patched trousers
    piece(g, TROUSERS, U(C(440, GY - 46, 612, GY - 52, 40, 34)));
    ink(g, TROUSERS2, C(450, GY - 22, 612, GY - 26, 10, 8));
    piece(
      g,
      PATCH,
      P([
        [516, GY - 86],
        [552, GY - 88],
        [556, GY - 56],
        [518, GY - 54]
      ]),
      0.3
    );
    for (const x of [522, 534, 546])
      line(g, '#B98A4A', 1.6, [
        [x, GY - 86],
        [x + 2, GY - 56]
      ]);
    // the near boot, toes up, with a hole: his big toe pokes out
    piece(
      g,
      BOOT,
      P([
        [604, GY],
        [606, GY - 92],
        [630, GY - 136],
        [664, GY - 140],
        [680, GY - 108],
        [682, GY]
      ])
    );
    piece(
      g,
      BOOT2,
      P([
        [604, GY],
        [604, GY - 12],
        [684, GY - 12],
        [684, GY]
      ]),
      0.4
    );
    ink(g, BOOT2, E(650, GY - 70, 14, 5));
    {
      const [tx, ty, ta] = f === 3 ? [666, GY - 150, 0.5] : [656, GY - 146, 0];
      g.save();
      g.translate(tx, ty);
      g.rotate(ta);
      piece(g, SK, E(0, 0, 12, 14), 0.6);
      ink(g, '#F8E3D2', E(-2, -7, 6, 4));
      g.restore();
    }
    // his body: a big mossy jumper, rising and falling as he breathes, flowers growing on it
    const bt = 96 - lift;
    piece(
      g,
      JUMPER,
      SM([
        [200, GY],
        [214, 168],
        [262, bt + 24],
        [330, bt],
        [404, bt + 6],
        [452, bt + 40],
        [476, 196],
        [480, GY]
      ])
    );
    for (let i = 0; i < 6; i++)
      ink(g, JUMPER2, C(232 + i * 38, GY - 8, 244 + i * 38, bt + 40 + Math.abs(i - 2.5) * 14, 2.4)); // the knit's ribs
    ink(g, 'rgba(255,255,255,.18)', E(330, bt + 22, 50, 12));
    for (const [x, dy] of [
      [288, 18],
      [312, 6],
      [356, 2],
      [392, 8],
      [420, 20]
    ]) {
      line(g, '#5E8A4A', 2.4, [
        [x, bt + dy + 4],
        [x - 4, bt + dy - 10]
      ]);
    }
    flower(g, 296, bt + 4, '#F4A6C4');
    flower(g, 352, bt - 10, '#FBF5EA');
    flower(g, 402, bt - 4, '#BBA6EA');
    flower(g, 430, bt + 12, '#F2B56B');
    // his arm, lying on his belly
    piece(g, JUMPER2, U(C(236, 214, 318, bt + 62, 22, 20)));
    piece(g, SK, E(330, bt + 56, 22, 20), 0.7);
    // his head, looking up at the sky
    piece(g, BEARD2, U(E(88, 182, 34, 46), E(110, 140, 30, 22))); // (his white hair, at the back of his head on the grass)
    piece(g, SK2, E(104, 188, 14, 18), 0.5);
    piece(g, SK, E(136, 186, 66, 62));
    // his woolly hat, on his head (Oscar: "make it look like the giant is actually wearing the hat"): he lies on his back
    // looking up, so the crown of his head is to the west. The hat is pulled down over it: its dome over his hair, its
    // turned-up brim across his forehead behind his brows, tilted as his head is, the pompom out on the grass side
    g.save();
    g.translate(110, 186);
    g.rotate(0.25);
    piece(
      g,
      HAT,
      SM([
        [0, -72],
        [-34, -66],
        [-62, -44],
        [-78, -10],
        [-76, 22],
        [-58, 52],
        [-30, 70],
        [0, 74]
      ])
    );
    for (const [y0, y1] of [
      [-60, -30],
      [-20, -8],
      [20, 8],
      [60, 30]
    ])
      ink(g, '#C4433F', C(-6, y0, -64, y1 * 0.6, 2));
    piece(g, BEARD, E(-84, -2, 18, 17), 0.6); // the pompom
    ink(g, BEARD2, E(-88, -6, 4, 3));
    ink(g, BEARD2, E(-78, 4, 4, 3));
    piece(
      g,
      '#B8433F',
      SM([
        [-12, -76],
        [8, -80],
        [18, -70],
        [20, 70],
        [10, 80],
        [-12, 76],
        [-16, 0]
      ]),
      0.5
    ); // the brim, turned up
    for (const y of [-56, -36, -16, 4, 24, 44, 64]) ink(g, '#D9534F', C(-10, y, 14, y, 1.6));
    g.restore();
    // the beard: a big soft cloud over his chin and down his chest
    piece(
      g,
      BEARD,
      SM([
        [146, 222],
        [170, 180],
        [204, 166],
        [246, 172],
        [282, 196],
        [276, 236],
        [228, 254],
        [160, 252]
      ])
    );
    for (const [x, y] of [
      [196, 206],
      [226, 214],
      [252, 206],
      [214, 236]
    ])
      line(g, BEARD2, 2.2, [
        [x, y],
        [x + 10, y + 12]
      ]);
    // eyes, brows, the nose, the mouth
    if (f === 5) {
      eye(g, 152, 144, 7);
      eye(g, 186, 146, 6.4);
    } else if (f === 2 || f === 6) {
      line(g, DARK, 3.2, [
        [140, 146],
        [152, 152],
        [162, 144]
      ]);
      line(g, DARK, 3.2, [
        [176, 148],
        [186, 154],
        [194, 146]
      ]);
    } else if (f === 3 || f === 4) {
      line(g, DARK, 3, arc(152, 148, 9, 1.15 * Math.PI, 1.85 * Math.PI, 6));
      line(g, DARK, 3, arc(186, 150, 8, 1.15 * Math.PI, 1.85 * Math.PI, 6));
    } else {
      line(g, DARK, 3, arc(152, 146, 9, 0.15 * Math.PI, 0.85 * Math.PI, 6));
      line(g, DARK, 3, arc(186, 148, 8, 0.15 * Math.PI, 0.85 * Math.PI, 6));
    }
    piece(g, BEARD, E(150, 132, 16, 7), 0.3);
    piece(g, BEARD, E(186, 134, 14, 6), 0.3);
    // the big round nose: in his face, under his eyes and over his mouth (Oscar: it stood on top of his head, "as if the nose
    // is on the eyebrows")
    piece(g, f === 2 ? '#E88F86' : '#EFAA8E', E(175, 173 - (f === 2 ? 2 : 0), 18, 15), 1);
    ink(g, 'rgba(255,235,220,.45)', E(168, 167, 6, 4, -0.4));
    ink(g, SK2, E(182, 182, 4.5, 2.6));
    ink(g, 'rgba(240,120,140,.45)', E(132, 172, 12, 8));
    if (f === 6) {
      ink(g, MOUTH, E(204, 196, 15, 20));
      ink(g, '#EE8FA6', E(204, 208, 8, 6));
    } else if (f === 5) line(g, MOUTH, 3.2, arc(203, 184, 11, 0.15 * Math.PI, 0.85 * Math.PI, 8));
    else if (f === 2) {
      ink(g, MOUTH, E(202, 192, 11, 12));
      ink(g, '#EE8FA6', E(202, 198, 6, 4));
    } else if (f === 3 || f === 4) line(g, MOUTH, 3, arc(200, 186, 10, 0.15 * Math.PI, 0.85 * Math.PI, 8));
    else ink(g, MOUTH, E(203, 191, f === 0 ? 5 : 7, f === 0 ? 4 : 6));
    g.restore();
  }
};
/** his near arm, awake: a paper arm on a pin, the pin at the bottom middle of the card (his shoulder), the arm pointing up
 *  out of it to a big open hand, cupped, that she can stand in. The world turns it about the pin (`lean`) */
export const GIANT_ARM = {
  w: 120,
  h: 300,
  frames: 1,
  size: 3.0,
  flat: true,
  draw(g) {
    piece(g, JUMPER2, U(C(60, 270, 60, 104, 25, 23)));
    for (const y of [150, 190, 230]) ink(g, JUMPER, C(42, y, 78, y - 4, 2.4)); // (the knit's ribs, round the sleeve)
    piece(g, JUMPER, E(60, 104, 27, 12), 0.4); // the cuff
    piece(
      g,
      SK,
      SM([
        [24, 60],
        [30, 92],
        [60, 102],
        [90, 92],
        [96, 60],
        [84, 72],
        [60, 76],
        [36, 72]
      ])
    );
    for (const x of [34, 50, 68, 84])
      piece(g, SK, C(x, 62, x + (x - 60) * 0.12, 36 + Math.abs(x - 59) * 0.4, 8.5), 0.5); // fingers, curled up
    piece(g, SK, C(98, 84, 108, 56, 9), 0.5); // his thumb
    ink(g, SK2, C(34, 84, 86, 84, 2));
    ink(g, 'rgba(240,120,140,.3)', E(60, 88, 14, 6));
    piece(g, JUMPER2, E(60, 276, 22, 22), 0.4); // his shoulder, where the pin is
    ink(g, '#E6B748', E(60, 276, 5, 5)); // (the brass pin)
  }
};
/** the giant awake, standing up, seen from the front (Oscar, 2026-12-01: "awake giant should not remain lying down. he should get
 *  up"): his woolly hat back on his head, his white beard over his mossy jumper with the flowers, patched trousers, the boot
 *  with the toe out. His arms are cards of their own on pins at his shoulders (GIANT_ARM, SHOULDERS). Frames: 0 smiling,
 *  1 laughing, 2 a yawn, 3 "hup!" (eyes squeezed, mouth round: the throw) */
export const SHOULDERS = [
  [126, 320],
  [294, 320]
];
export const GIANT_UP = {
  w: 420,
  h: 660,
  frames: 4,
  size: 6.2,
  draw(g, f) {
    // boots, the right one with his big toe out of the hole
    piece(
      g,
      BOOT,
      SM([
        [118, 650],
        [120, 612],
        [150, 598],
        [196, 604],
        [204, 650]
      ])
    );
    piece(
      g,
      BOOT,
      SM([
        [216, 650],
        [224, 604],
        [270, 598],
        [300, 612],
        [302, 650]
      ])
    );
    piece(
      g,
      BOOT2,
      P([
        [116, 650],
        [116, 640],
        [206, 640],
        [206, 650]
      ]),
      0.4
    );
    piece(
      g,
      BOOT2,
      P([
        [214, 650],
        [214, 640],
        [304, 640],
        [304, 650]
      ]),
      0.4
    );
    piece(g, SK, E(292, 606, 11, 10), 0.6);
    // his legs in patched trousers
    piece(g, TROUSERS, U(C(168, 500, 162, 612, 36), C(252, 500, 258, 612, 36)));
    ink(g, TROUSERS2, C(210, 520, 210, 600, 6));
    piece(
      g,
      PATCH,
      P([
        [142, 556],
        [176, 554],
        [178, 586],
        [144, 588]
      ]),
      0.3
    );
    for (const x of [150, 160, 170])
      line(g, '#B98A4A', 1.6, [
        [x, 558],
        [x + 1, 586]
      ]);
    // his body: the big mossy jumper, flowers growing on his belly
    piece(g, JUMPER, E(210, 420, 150, 150));
    piece(
      g,
      JUMPER2,
      SM([
        [86, 500],
        [210, 548],
        [334, 500],
        [320, 540],
        [210, 572],
        [100, 540]
      ]),
      0.4
    ); // (the hem)
    for (let i = 0; i < 7; i++) ink(g, JUMPER2, C(120 + i * 30, 380 + Math.abs(i - 3) * 16, 120 + i * 30, 540, 2.4));
    ink(g, 'rgba(255,255,255,.16)', E(240, 380, 70, 24));
    flower(g, 166, 432, '#F4A6C4');
    flower(g, 246, 452, '#BBA6EA');
    flower(g, 206, 486, '#FBF5EA');
    flower(g, 276, 412, '#F2B56B');
    // his head: white hair round it, ears, his face
    piece(g, BEARD2, U(E(124, 214, 30, 46), E(296, 214, 30, 46)));
    piece(g, SK, E(116, 214, 15, 21), 0.5);
    piece(g, SK, E(304, 214, 15, 21), 0.5);
    piece(g, SK, E(210, 204, 92, 88));
    // the beard: a big soft cloud from his cheeks down over his chest
    piece(
      g,
      BEARD,
      SM([
        [124, 214],
        [142, 262],
        [176, 318],
        [210, 352],
        [244, 318],
        [278, 262],
        [296, 214],
        [270, 244],
        [210, 258],
        [150, 244]
      ])
    );
    for (const [x, y] of [
      [164, 282],
      [196, 306],
      [228, 300],
      [258, 276]
    ])
      line(g, BEARD2, 2.2, [
        [x, y],
        [x + 6, y + 14]
      ]);
    // eyes and bushy white brows
    if (f === 0) {
      eye(g, 174, 186, 9);
      eye(g, 246, 186, 9);
    } else if (f === 1) {
      line(g, DARK, 3.4, arc(174, 192, 11, 1.15 * Math.PI, 1.85 * Math.PI, 6));
      line(g, DARK, 3.4, arc(246, 192, 11, 1.15 * Math.PI, 1.85 * Math.PI, 6));
    } else {
      line(g, DARK, 3.4, [
        [160, 184],
        [174, 192],
        [188, 184]
      ]);
      line(g, DARK, 3.4, [
        [232, 184],
        [246, 192],
        [260, 184]
      ]);
    }
    piece(g, BEARD, E(172, 162, 22, 9), 0.4);
    piece(g, BEARD, E(248, 162, 22, 9), 0.4);
    ink(g, 'rgba(240,120,140,.42)', E(150, 222, 16, 10));
    ink(g, 'rgba(240,120,140,.42)', E(270, 222, 16, 10));
    // the big round nose, the moustache, the mouth in the beard
    piece(g, '#EFAA8E', E(210, 214, 22, 19), 1);
    ink(g, 'rgba(255,235,220,.45)', E(202, 207, 7, 5));
    piece(g, BEARD, U(E(186, 244, 28, 12), E(234, 244, 28, 12)), 0.5);
    if (f === 1) {
      ink(
        g,
        MOUTH,
        SM([
          [190, 256],
          [230, 256],
          [224, 276],
          [210, 284],
          [196, 276]
        ])
      );
      ink(g, '#EE8FA6', E(210, 276, 9, 5));
    } else if (f === 2) {
      ink(g, MOUTH, E(210, 270, 15, 19));
      ink(g, '#EE8FA6', E(210, 282, 8, 5));
    } else if (f === 3) ink(g, MOUTH, E(210, 266, 10, 11));
    else line(g, MOUTH, 3.4, arc(210, 254, 14, 0.2 * Math.PI, 0.8 * Math.PI, 8));
    // his hat, back on his head
    piece(
      g,
      HAT,
      SM([
        [116, 150],
        [124, 96],
        [160, 62],
        [210, 52],
        [260, 62],
        [296, 96],
        [304, 150]
      ])
    );
    for (const x of [160, 210, 260]) ink(g, '#C4433F', C(x + (x - 210) * 0.1, 70, x + (x - 210) * 0.2, 138, 2));
    piece(
      g,
      '#B8433F',
      SM([
        [108, 130],
        [210, 122],
        [312, 130],
        [314, 162],
        [210, 156],
        [106, 162]
      ]),
      0.5
    );
    for (let i = 0; i < 11; i++) ink(g, '#D9534F', C(120 + i * 18, 132, 120 + i * 18, 156, 1.6));
    piece(g, BEARD, E(210, 42, 24, 22), 0.6); // the pompom
    ink(g, BEARD2, E(204, 38, 4, 3));
    ink(g, BEARD2, E(218, 48, 4, 3));
  }
};
/** a puff of paper smoke, for his getting up and lying down again (Oscar: "make him sort of dissapear and appear with
 *  smoke/confetti") */
const PUFF = {
  w: 220,
  h: 180,
  frames: 1,
  size: 2.2,
  thing: true,
  draw(g) {
    piece(g, '#E8E0F2', U(E(70, 110, 52, 48), E(150, 108, 56, 52), E(110, 70, 56, 50), E(110, 130, 74, 40)));
    piece(g, '#FBF7EE', U(E(74, 100, 40, 36), E(146, 98, 42, 38), E(110, 66, 42, 36)), 0.5);
    ink(g, 'rgba(187,166,234,.35)', E(110, 150, 60, 14));
  }
};
/** a Z floating up out of his snore */
export const ZED = {
  w: 60,
  h: 60,
  frames: 1,
  size: 0.26,
  thing: true,
  draw(g) {
    piece(
      g,
      '#FBF7EE',
      P([
        [8, 8],
        [52, 8],
        [52, 18],
        [24, 42],
        [52, 42],
        [52, 52],
        [8, 52],
        [8, 42],
        [36, 18],
        [8, 18]
      ])
    );
    ink(
      g,
      '#BBA6EA',
      P([
        [12, 11],
        [48, 11],
        [48, 15],
        [12, 15]
      ])
    );
  }
};
/** the little blue bird that lives in his beard: 0 wings down, 1 wings up */
const BIRD = {
  w: 90,
  h: 70,
  frames: 2,
  size: 0.42,
  draw(g, f) {
    piece(g, '#6FA8D8', E(44, 40, 24, 18));
    piece(g, '#FBF5EA', E(48, 46, 14, 10), 0.3);
    piece(g, '#6FA8D8', E(66, 28, 13, 12));
    piece(
      g,
      '#F2B56B',
      P([
        [76, 26],
        [88, 30],
        [76, 33]
      ]),
      0.3
    );
    ink(g, DARK, E(70, 26, 2.6, 3));
    piece(
      g,
      '#4F86B8',
      f
        ? P([
            [30, 34],
            [44, 4],
            [52, 32]
          ])
        : P([
            [30, 40],
            [50, 62],
            [56, 40]
          ]),
      0.5
    );
    piece(
      g,
      '#4F86B8',
      P([
        [22, 38],
        [4, 30],
        [8, 44]
      ]),
      0.4
    );
  }
};

/** the giant lying at (x, z) in the set's measure, his feet on the ground at height y; head to the west */
export function giant(S, x, y, z) {
  const { sfx, girl } = S,
    f = S.figure('reus', GIANT),
    [wx, wz] = S.at([x, z]),
    ox = wx - x,
    oz = wz - z,
    W = (GIANT.size * GIANT.w) / GIANT.h,
    cx0 = wx - (PAD / 2) * (W / GIANT.w); // (his card is wider for the hat by his head: it stands a little west, so he lies where he did)
  f.x = cx0;
  f.z = wz;
  f.floatY = f.y = y;
  f.face = 1;
  f.flat = true;
  // (he is huge: the usual finger's width round a drawing would be a wide ring of grass that wakes his answers)
  f.reach = 0.008;
  const at = (dx, dy) => [cx0 + ((dx + PAD) / GIANT.w - 0.5) * W, y + (1 - dy / GIANT.h) * GIANT.size]; // a point of the drawing, in the world
  for (let k = 0; k < 7; k++) S.solid({ x: x - 7.2 * 0.42 + k * 7.2 * 0.14, z, r: 0.6 });
  const zeds = [0, 1, 2].map(i => {
    const q = S.figure('reus-z' + i, ZED);
    q.g.visible = false;
    return { q, t: -1 };
  });
  const bird = S.figure('reus-vogel', BIRD);
  bird.g.visible = false;

  // awake, he stands: a card of his own, where his belly was, with his arms on pins at his shoulders
  const up = S.figure('reus-staand', GIANT_UP),
    UW = (GIANT_UP.size * GIANT_UP.w) / GIANT_UP.h,
    sx = at(330, 0)[0];
  up.flat = true;
  up.reach = 0.012;
  up.g.visible = false;
  up.x = sx;
  up.z = wz;
  up.floatY = up.y = y;
  const atU = (dx, dy) => [sx + (dx / GIANT_UP.w - 0.5) * UW, y + (1 - dy / GIANT_UP.h) * GIANT_UP.size];
  const ARMS = 0.95,
    REACH = 2.5 * ARMS,
    PINUP = 0.24 * ARMS;
  const arms = SHOULDERS.map(([dx, dy], i) => {
    const a = S.figure('reus-arm' + i, GIANT_ARM),
      [px, py] = atU(dx, dy);
    a.flat = true;
    a.reach = 0.03;
    a.thing = true;
    a.g.visible = false;
    a.g.scale.setScalar(ARMS);
    a.face = i ? 1 : -1; // (the left one is the right one turned over)
    a.x = px;
    a.z = wz + 0.12;
    a.pin = [px, py - PINUP];
    a.floatY = a.y = a.pin[1];
    a.rest = i ? -2.78 : 2.78; // (hanging down by his sides)
    a.lean = a.rest;
    return a;
  });
  const [armL, armR] = arms;
  const palm = (a, k = a.lean) => [a.pin[0] - Math.sin(k) * REACH, (a.floatY ?? a.pin[1]) + Math.cos(k) * REACH]; // where her feet go in his hand
  const k0 = -Math.acos(Math.max(-1, Math.min(1, (y + 0.8 - armR.pin[1]) / REACH))); // (his right hand down on the grass)
  const bell = S.figure('reus-bel', THINGS.bel),
    hanky = S.figure('reus-zakdoek', THINGS.zakdoek),
    puffs = [...Array(8)].map((_, i) => S.figure('reus-puf' + i, PUFF));
  for (const q of [bell, hanky, ...puffs]) {
    q.thing = true;
    q.flat = true;
    q.g.visible = false;
  }
  bell.g.scale.setScalar(2.1);
  // the coins that hang in the air on her way down (Oscar: "i dont want to collect stars during the parachute flight but coins
  // ... with coins thats nice because then we have incentive to go multiple times"): paper coins, turning
  // Two choices per row, with the same IDs on every flight for both sisters.
  const offsets = [-1.6, 1.2, -0.8, 1.5, -0.3, 1.8, -1.3, 2.1, -2, 0.4, -1.7, 0.9, -1, 1.5, -0.5, 1.8];
  const skyCoins = offsets.map((offset, i) => {
    const m = S.figure('reus-munt' + i, THINGS.munt);
    m.thing = true;
    m.flat = true;
    m.g.visible = false;
    return { m, offset, id: 'wei:reus:' + i, x: 0, y: 0 };
  });

  let mode = null,
    awake = false,
    alone = 0,
    wave = 9,
    t = 0,
    breath = 0,
    sneezes = 0,
    giggles = 0,
    rumbles = 0,
    wakes = 0,
    tosses = 0,
    stomps = 0,
    caught = 0,
    zi = 0,
    birdT = -1,
    jumps = 0,
    more = 0,
    from = null,
    squash = 0,
    puffT = -1,
    puffTo = false;
  const spots = {},
    lyingHits = [],
    standingHits = [];
  /** an invisible box for a finger, in the world's measure (x0, y0) to (x1, y1), just in front of him */
  const box = (name, x0, y0, x1, y1, fn, list) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(x1 - x0, y1 - y0, 0.5),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    m.position.set((x0 + x1) / 2 - ox, (y0 + y1) / 2, z + 0.3);
    m.userData.live = true;
    m.userData.partOf = list === lyingHits ? f : up;
    S.root.add(m);
    S.tap(
      m,
      () => {
        if (mode === 'jump') more = Math.min(more + 1, 6);
        else if (!mode) fn();
      },
      name
    );
    spots[name] = [m.position.x, m.position.y, m.position.z];
    list.push(m);
  };
  // (a tap anywhere on him while she holds something gives it to him first: gifts.js, his `onGift` below)
  const hit = (name, dx0, dy0, dx1, dy1, fn) => {
    const [ax, ay] = at(dx0, dy1),
      [bx, by] = at(dx1, dy0);
    box(name, ax, ay, bx, by, () => (S.give(f) ? null : fn()), lyingHits);
  };
  const hitUp = (name, dx0, dy0, dx1, dy1, fn) => {
    const [ax, ay] = atU(dx0, dy1),
      [bx, by] = atU(dx1, dy0);
    box(name, ax, ay, bx, by, () => (S.give(up) ? null : fn()), standingHits);
  };
  /** lying or standing: which card shows, which boxes take a finger */
  const stand = on => {
    f.g.visible = !on;
    up.g.visible = on;
    for (const a of arms) {
      a.g.visible = on;
      a.lean = a.rest;
    }
    for (const m of lyingHits) m.scale.setScalar(on ? 1e-4 : 1);
    for (const m of standingHits) m.scale.setScalar(on ? 1 : 1e-4);
    if (on) {
      for (const q of zeds) {
        q.t = -1;
        q.q.g.visible = false;
      }
      birdT = -1;
      bird.g.visible = false;
    }
  };
  /** a big puff of paper smoke over him; halfway, when it hides him, he is up (or down again) */
  const poof = toStand => {
    puffT = 0;
    puffTo = toStand;
    sfx.whoosh();
    sfx.rumble(0.6);
  };
  const PUFFAT = [
    [140, 0.7],
    [260, 1.1],
    [380, 0.8],
    [500, 1.0],
    [620, 0.7],
    [330, 2.6],
    [300, 4.0],
    [360, 5.3]
  ];
  const stepPuff = dt => {
    if (puffT < 0) return;
    puffT += dt;
    const k = puffT;
    puffs.forEach((q, i) => {
      const [px] = at(PUFFAT[i][0], 0),
        d = i * 0.05,
        s = k < 0.5 + d ? Math.max(0, (k - d) / 0.5) * 1.5 : Math.max(0, 1.5 - (k - 0.5 - d) * 1.4);
      q.g.visible = s > 0.02;
      q.g.scale.setScalar(Math.max(0.01, s));
      q.x = px + Math.sin(i * 2.1) * 0.3;
      q.z = wz + 0.6 + (i % 3) * 0.12;
      q.floatY = q.y = y + PUFFAT[i][1] - 0.6 + k * 0.5;
    });
    if (puffT - dt < 0.55 && puffT >= 0.55) {
      stand(puffTo);
      if (puffTo) up.setFrame(1);
      else f.setFrame(1);
      S.confetti(sx, y + 2, wz + 0.8, ['#F4A6C4', '#FBF5EA', '#BBA6EA', '#F2B56B', '#9ED9CF'], 30, S.starGeo, 4);
      sfx.boing();
    }
    if (puffT > 1.8) {
      puffT = -1;
      for (const q of puffs) q.g.visible = false;
    }
  };

  // asleep (without the bell): his nose sneezes, his belly bounces her, his toes giggle
  const nose = () => {
    mode = 'sneeze';
    t = 0;
    sneezes++;
  };
  const rumble = () => {
    mode = 'rumble';
    t = 0;
    rumbles++;
    sfx.rumble(0.5);
  };
  const BX = 350,
    FRONT = 0.95,
    UP = 0.75,
    HOP = 0.72,
    HIGH = 0.6;
  // The pets use his drawing's coordinates and the same sneeze clock as the petals.
  const [nx, ny] = at(175, 158), [bx, by] = at(BX, 96);
  const sleeping = () => !awake && !mode && puffT < 0 && f.g.visible;
  function landing(x, pet, pets) {
    // Leave earlier passengers on the grass where they landed.
    const z = wz + 1.32;
    for (const dx of [0, 1.1, -1.1, 2.2, -2.2, 3.3]) {
      const h = S.dropSpot(x + dx, z);
      if (h == null || [...pets].some(q => q !== pet && q.g.visible && Math.hypot(q.x - x - dx, q.z - z) < 0.95)) continue;
      return { name: 'rest:' + pet.name, x: x + dx, y: h, z };
    }
    return { name: 'rest:' + pet.name, x, y, z };
  }
  S.perch('nose', nx, ny, wz + 0.22, {
    available: sleeping,
    radius: 36,
    land(a, pet, pets) {
      a.exit = landing(nx - 0.85, pet, pets);
      nose();
    },
    tap() {},
    update(a) {
      if (mode !== 'sneeze') return false;
      const k = Math.max(0, (t - 1) / 0.78);
      if (k >= 1) return false;
      a.x = nx + (a.exit.x - nx) * k;
      a.z = wz + 0.22 + 1.1 * k;
      a.y = ny + (a.exit.y - ny) * k + 4 * k * (1 - k) * 1.45 + (k === 0 ? f.pose.position.y : 0);
      a.tilt = -0.22 * Math.sin(Math.PI * 2 * k);
    }
  });
  S.perch('belly', bx, by, wz + 0.09, {
    available: sleeping,
    target: [bx, by - 0.65, wz],
    radius: 48,
    land(a) { a.t = 0; sfx.hop(); },
    tap(a) { a.land(a); },
    update(a, pet, pets) {
      if (awake || !f.g.visible || mode === 'wake' || mode === 'jump') {
        a.exit = landing(bx + 1.25, pet, pets);
        return false;
      }
      const lift = f.frame === 0 ? 9 : f.frame === 2 || f.frame === 6 ? 14 : 0;
      const bounce = Math.max(0, 1 - a.t / 1.1);
      a.y = by + (lift - 6) * GIANT.size / GIANT.h + f.pose.position.y
        + 0.68 * bounce * Math.abs(Math.sin(a.t * Math.PI / 0.55));
    }
  });
  const jump = {
    look: [wx, wz],
    shot: { ly: 1.9, span: 12, tall: 9 },
    step(dt) {
      t += dt;
      const [bx, by] = at(BX, 96),
        top = by - girl.y,
        n = 4 + more;
      if (t < UP) {
        const k = t / UP;
        girl.x = from[0] + (bx - from[0]) * k;
        girl.z = from[1] + (wz + 0.1 - from[1]) * k;
        girl.lift = top * k + Math.sin(k * Math.PI) * 0.7;
        girl.poseName = 'up';
        girl.view = 'front';
        return;
      }
      const b = (t - UP) / HOP,
        i = Math.floor(b),
        p = b - i;
      if (i < n) {
        if (i !== jump.i) {
          jump.i = i;
          squash = 0.16;
          jumps++;
          sfx.boing();
          if (i % 2) (sfx.giggle || sfx.peep)();
          S.confetti(bx, by + 0.1, wz + 0.2, ['#F4A6C4', '#FBF5EA', '#BBA6EA', '#F2B56B'], 4, undefined, 1.2);
        }
        girl.x = bx;
        girl.z = wz + 0.1;
        girl.lift = top - (squash > 0 ? 0.12 : 0) + Math.sin(p * Math.PI) * HIGH * (i === n - 1 ? 1.3 : 1);
        girl.poseName = p < 0.5 ? 'up' : null;
        girl.view = 'front';
        return;
      }
      const k = Math.min(1, (t - UP - n * HOP) / 0.6);
      girl.x = bx + k * 0.4;
      girl.z = wz + 0.1 + (FRONT + 0.2) * k;
      girl.lift = top * (1 - k) + Math.sin(k * Math.PI) * 0.9;
      girl.poseName = 'up';
      if (k >= 1) {
        girl.lift = 0;
        girl.poseName = null;
        girl.hopV = 2.4;
        sfx.thud();
        S.stopPlay();
        rumble();
      }
    }
  };
  const belly = () => {
    S.walkThen(
      at(BX, 96)[0] - 0.3,
      wz + FRONT,
      () => {
        if (S.playing() || mode) return;
        mode = 'jump';
        t = 0;
        more = 0;
        jump.i = -1;
        from = [girl.x, girl.z];
        sfx.hop();
        S.play(jump);
      },
      1.0
    );
  };
  const toes = () => {
    mode = 'giggle';
    t = 0;
    giggles++;
  };

  /* the bell wakes him (Oscar, 2026-12-01: "when having the bell, and clicking on the giant somewhere, we should get like a
     movie where we walk to a fixed spot, the bell flies a bit into the air near/above giants face, it then wiggles left right
     and rings. then the giant should awake ... he should get up"). She walks to her spot in front of him and holds up her
     hands; the bell flies up over his face, wiggles and rings; it flies back to her. He twitches, yawns an enormous yawn,
     opens his eyes, and in a big puff of paper smoke he is up on his feet, his hat on his head, laughing, and waves */
  const SPOT = [at(262, 0)[0], wz + 1.9];
  const BELLAT = [at(178, 110)[0], at(178, 110)[1] + 0.75, wz + 0.6];
  const wake = {
    cinema: true,
    look: [sx - 0.6, wz],
    rate: 1.3,
    shot: { span: 12.5, tall: 9.5, rise: 0.26, riseTall: 0.4, ly: 1.1, fx: 1, fz: 1, lag: 1, dof: 0.35, range: 4 },
    step(dt) {
      t += dt;
      const sh = wake.shot;
      girl.walking = false;
      girl.view = 'front';
      const h = S.head(),
        hand = [h.x, h.y + 0.12, h.z + 0.05];
      // the bell: up from her hands, over to his face, wiggling and ringing, back to her and into her row
      if (t < 0.5) {
        girl.poseName = 'up';
        bell.g.visible = true;
        [bell.x, bell.floatY, bell.z] = hand;
        bell.y = bell.floatY;
      } else if (t < 1.4) {
        const k = (t - 0.5) / 0.9,
          e = k * k * (3 - 2 * k);
        girl.poseName = 'up';
        bell.x = hand[0] + (BELLAT[0] - hand[0]) * e;
        bell.z = hand[2] + (BELLAT[2] - hand[2]) * e;
        bell.floatY = bell.y = hand[1] + (BELLAT[1] - hand[1]) * e + Math.sin(k * Math.PI) * 0.9;
        bell.lean = Math.sin(t * 9) * 0.2;
      } else if (t < 3.5) {
        if (t > 1.8) girl.poseName = null;
        [bell.x, bell.floatY, bell.z] = BELLAT;
        bell.y = bell.floatY;
        const w = Math.sin((t - 1.4) * 11);
        bell.lean = w * 0.42;
        bell.setFrame(w > 0.3 ? 1 : w < -0.3 ? 2 : 0);
        const k = Math.floor((t - 1.4) * 3.5);
        if (k !== Math.floor((t - 1.4 - dt) * 3.5)) {
          ding(sfx, k);
          S.confetti(BELLAT[0], BELLAT[1] + 0.2, BELLAT[2], ['#fff3c4', '#f2c65c', '#fbf5ea'], 4, S.starGeo, 1.4);
        }
      } else if (t < 4.3) {
        const k = (t - 3.5) / 0.8,
          e = k * k;
        bell.lean = 0;
        bell.setFrame(0);
        bell.x = BELLAT[0] + (hand[0] - BELLAT[0]) * e;
        bell.z = BELLAT[2] + (hand[2] - BELLAT[2]) * e;
        bell.floatY = bell.y = BELLAT[1] + (hand[1] - BELLAT[1]) * e + Math.sin(k * Math.PI) * 0.5;
        bell.g.scale.setScalar(2.1 * (1 - k * 0.7));
      } else if (bell.g.visible) {
        bell.g.visible = false;
        bell.g.scale.setScalar(2.1);
        S.row('bel');
        sfx.peep();
      }
      // him: asleep, a twitch, the yawn, his eyes open; the puff, and up he is
      if (t < 3.0) f.setFrame(Math.sin(breath * 1.3) > 0 ? 0 : 1);
      else if (t < 3.7) {
        f.setFrame(Math.floor(t * 9) % 2);
        if (t - dt < 3.0) f.hopV = 0.5;
      } else if (t < 5.3) {
        if (t - dt < 3.7) sfx.foghorn();
        f.setFrame(6);
      } else if (t < 6.0) f.setFrame(t > 5.7 && t < 5.82 ? 1 : 5);
      else if (t - dt < 6.0) poof(true);
      if (t > 6.55 && t - dt <= 6.55) {
        awake = true;
        wakes++;
        up.hopV = 2.6;
        girl.hopV = 3;
        sfx.hoho();
      }
      if (t > 6.55) {
        up.setFrame(t < 7.6 ? 1 : 0);
        armL.lean = waveLean(t - 7.0, armL.rest, 1);
        sh.ly += (3.1 - sh.ly) * Math.min(1, dt * 2);
        sh.span += (17 - sh.span) * Math.min(1, dt * 2);
        sh.tall += (13 - sh.tall) * Math.min(1, dt * 2);
      }
      if (t > 9.4) {
        t = 0;
        mode = null;
        alone = 0;
        wave = 0;
        armL.lean = armL.rest;
        S.stopPlay();
      }
    }
  };
  /** an arm waving: up from his side, three waves, down again (w: seconds since it began; s: 1 for his left arm, -1 his right) */
  const waveLean = (w, rest, s) => {
    if (w < 0 || w > 2.4) return rest;
    const k = Math.sin(Math.min(1, w / 2.4) * Math.PI);
    return rest + (s * 0.35 - rest) * Math.min(1, k * 1.6) + Math.sin(w * 10) * 0.22 * k;
  };
  const wakeUp = () => {
    if (awake || mode || S.playing() || puffT >= 0) return false;
    S.walkThen(
      SPOT[0],
      SPOT[1],
      () => {
        if (S.playing() || mode || awake) return;
        mode = 'wake';
        t = 0;
        wake.shot.ly = 1.1;
        wake.shot.span = 12.5;
        wake.shot.tall = 9.5;
        girl.face = -1;
        S.play(wake);
      },
      0.4
    );
    return true;
  };
  /** asleep: with the bell, any tap on him wakes him; without, his own answer */
  const sleepy = fn => () => (S.gear.bell ? wakeUp() : fn());

  /* awake and standing, a tap on his head or a hand: the toss. His right hand comes down beside her and she hops into his
     palm. Two little flicks pop her up and he catches her, the second higher (Oscar: the swinging back and forth over his
     head "looks weird ... we need upwards motion"); then he crouches, his hand right down, and springs up on his toes as he
     swings it up past his side, and lets go at the top: up she shoots, spinning, far above the island (Oscar: "more
     fierce"). At the top his red spotted hanky opens over her; she floats down under it, swaying, steered left and right
     through paper coins hanging in the air (more than she can get in one go) */
  const G = 10,
    APEX = 30,
    FALL = 2.2,
    POPS = [
      [0.75, 1.2],
      [0.95, 2.2]
    ], // (each little pop: how long, how high above his palm)
    LOW = -3.05; // (his hand right down, crouching to throw)
  let fly = null;
  const toss = () => {
    if (mode || S.playing() || !awake) return;
    const [hx] = palm(armR, k0);
    S.walkThen(
      hx,
      wz + 0.95,
      () => {
        if (S.playing() || mode || !awake) return;
        mode = 'toss';
        t = 0;
        tosses++;
        alone = 0;
        fly = { ph: 'reach', z0: wz + 1.4, x0: hx, vy: 0, vx: 0, spin: 0, chute: 0, notes: 0, shake: 0, pop: 0 };
        throwToy.shot = {
          span: 16.5,
          tall: 12.5,
          rise: 0.24,
          riseTall: 0.38,
          ly: 2.8,
          fx: 1,
          fz: 1,
          lag: 1,
          dof: 0.3,
          range: 5
        };
        throwToy.rate = 1.6;
        girl.face = -1;
        S.play(throwToy);
      },
      0.5
    );
  };
  const dropCoins = (top, x0) => {
    skyCoins.forEach((q, i) => {
      q.x = x0 + q.offset;
      q.y = top - 3 - Math.floor(i / 2) * 2.9;
      q.m.x = q.x;
      q.m.z = fly.z0 - 0.05;
      q.m.floatY = q.m.y = q.y - 0.3;
      q.m.g.visible = !S.coins.taken(q.id);
    });
  };
  const SCALE = [523.3, 587.3, 659.3, 698.5, 784, 880, 987.8, 1046.5];
  const throwToy = {
    look: [sx, wz],
    rate: 1.6,
    shot: null,
    step(dt, inp) {
      t += dt;
      const q = fly,
        sh = throwToy.shot;
      girl.walking = false;
      const inHand = (k, zk, lean = 0) => {
        armR.lean = k;
        const [px, py] = palm(armR, k);
        girl.x = px;
        girl.z = wz + 0.95 + (wz + 0.34 - wz - 0.95) * zk;
        girl.lift = py - girl.y - 0.05;
        girl.lean = lean;
      };
      if (q.ph === 'reach') {
        // down comes his right hand onto the grass beside her
        const k = Math.min(1, t / 0.7);
        armR.lean = armR.rest + (k0 - armR.rest) * k * k * (3 - 2 * k);
        up.setFrame(0);
        if (k >= 1) {
          q.ph = 'lift';
          t = 0;
          sfx.hop();
        }
      } else if (q.ph === 'lift') {
        // she hops up into his palm
        const k = Math.min(1, t / 0.6);
        inHand(k0, Math.min(1, t / 0.35));
        if (t < 0.35) girl.lift = girl.lift * (t / 0.35) + Math.sin((t / 0.35) * Math.PI) * 0.5;
        girl.poseName = 'up';
        girl.view = 'front';
        up.setFrame(1);
        if (k >= 1) {
          q.ph = 'pop';
          t = 0;
        }
      } else if (q.ph === 'pop') {
        // a flick of his hand: she pops up out of it and he catches her; then once more, higher
        const [T, H] = POPS[q.pop],
          p = Math.min(1, t / T),
          flick = p < 0.12 ? p / 0.12 : Math.max(0, 1 - (p - 0.12) / 0.3);
        inHand(k0 + 0.55 * flick - (p > 0.92 ? 0.15 * Math.sin(((p - 0.92) / 0.08) * Math.PI) : 0), 1);
        girl.lift += 4 * H * p * (1 - p);
        girl.poseName = 'up';
        girl.view = 'front';
        up.setFrame(p < 0.5 ? 1 : 0);
        if (t - dt <= 0) {
          sfx.swish(2);
          (sfx.giggle || sfx.peep)();
        }
        sh.ly = 2.6 + Math.max(0, girl.lift - 2) * 0.5;
        if (p >= 1) {
          sfx.boing();
          t = 0;
          if (++q.pop >= POPS.length) q.ph = 'crouch';
        }
      } else if (q.ph === 'crouch') {
        // down he goes, his knees bent, his hand right down low with her in it
        const k = Math.min(1, t / 0.55),
          e = k * k * (3 - 2 * k);
        up.sink = 0.45 * e;
        inHand(k0 + (LOW - k0) * e, 1);
        girl.poseName = 'up';
        up.setFrame(3);
        if (t - dt <= 0) sfx.rumble(0.4);
        sh.ly += (2.4 - sh.ly) * Math.min(1, dt * 4);
        if (k >= 1) {
          q.ph = 'fling';
          t = 0;
          up.hopV = 3.2;
          sfx.hoho();
          sfx.whoosh();
        }
      } else if (q.ph === 'fling') {
        // and up! he springs onto his toes, his arm swings up past his side, faster and faster, and lets go at the top
        const k = Math.min(1, t / 0.34),
          e = k * k;
        up.sink = 0.45 * (1 - k);
        inHand(LOW + (-0.05 - LOW) * e, 1);
        girl.poseName = 'up';
        up.setFrame(1);
        if (k >= 1) {
          // and away she goes
          q.ph = 'up';
          t = 0;
          q.vy = Math.sqrt(2 * G * (APEX - girl.lift));
          q.vx = 0.3;
          q.shake = 0.5;
          up.sink = 0;
          sfx.boom();
          S.confetti(
            girl.x,
            girl.y + girl.lift,
            girl.z,
            ['#f2c65c', '#fbf5ea', '#f4a6c4', '#9ed9cf', '#bba6ea'],
            40,
            S.starGeo,
            5
          );
        }
      } else if (q.ph === 'up') {
        // up into the sky, spinning, a trail of stars behind her
        girl.lift += q.vy * dt;
        girl.x += q.vx * dt;
        q.vy -= G * dt;
        q.spin += dt * 10;
        girl.lean = -q.spin;
        girl.poseName = 'up';
        girl.view = 'front';
        if (Math.floor(t * 12) !== Math.floor((t - dt) * 12))
          S.confetti(
            girl.x,
            girl.y + girl.lift,
            girl.z,
            ['#fff3c4', '#f2c65c', '#f4a6c4', '#9ed9cf'],
            3,
            S.starGeo,
            0.8
          );
        if (q.vy <= 0) {
          // the top: pop! his hanky opens over her
          q.ph = 'down';
          t = 0;
          girl.lean = 0;
          hanky.g.visible = true;
          hanky.g.scale.setScalar(0.2);
          sfx.flutter();
          sfx.chime();
          dropCoins(girl.lift + girl.y, girl.x);
        }
      } else if (q.ph === 'down') {
        // down she floats, swaying under the hanky; a push steers her
        q.chute = Math.min(1, q.chute + dt * 3);
        hanky.g.scale.setScalar(0.2 + 0.8 * (1 - Math.pow(1 - q.chute, 3)));
        q.vy += (-FALL - q.vy) * Math.min(1, dt * 2.5);
        q.vx += ((inp.x || 0) * 2.4 - q.vx) * Math.min(1, dt * 2.2);
        let nx = girl.x + q.vx * dt;
        if (nx < sx - 5 || nx > sx + 6 || !S.dry(nx, q.z0)) {
          nx = girl.x;
          q.vx = 0;
        } // (she comes down on the grass in front of him, never in the sea)
        girl.x = nx;
        girl.z += (q.z0 - girl.z) * Math.min(1, dt * 1.5);
        girl.lift = Math.max(0, girl.lift + q.vy * dt);
        const sway = Math.sin(t * 1.7) * 0.14 - q.vx * 0.06;
        girl.lean = sway * 0.5;
        girl.poseName = 'up';
        girl.view = 'front';
        const hd = S.head();
        hanky.x = hd.x;
        hanky.z = girl.z - 0.04;
        hanky.floatY = hanky.y = hd.y + 0.05;
        hanky.lean = sway;
        hanky.setFrame(Math.floor(t * 1.7) % 2);
        for (const c of skyCoins)
          if (c.m.g.visible) {
            c.m.g.scale.set(1.7 * Math.cos(t * 2.6 + c.y), 1.7, 1.7); // (turning, as a coin on the ground does)
            if (Math.abs(c.x - girl.x) < 0.75 && Math.abs(c.y - (girl.y + girl.lift + 0.8)) < 0.9) {
              c.m.g.visible = false;
              if (!S.coins.claim(c.id)) continue;
              caught++;
              sfx.note(SCALE[Math.min(SCALE.length - 1, q.notes++)]);
              S.coins.earn(c.x, c.y, fly.z0, 1);
            }
          }
        if (girl.lift <= 0) {
          q.ph = 'land';
          t = 0;
          girl.lift = 0;
          girl.lean = 0;
          girl.hopV = 2.2;
          sfx.thud();
          (sfx.giggle || sfx.peep)();
          S.confetti(girl.x, girl.y + 0.1, girl.z, ['#d9534f', '#fbf5ea', '#9ed9cf'], 10, undefined, 1.6);
        }
      } else if (q.ph === 'land') {
        // the hanky settles and is gone; she giggles
        hanky.floatY = hanky.y = Math.max(girl.y, hanky.y - dt * 1.2);
        hanky.lean *= 0.9;
        hanky.g.scale.setScalar(Math.max(0.01, 1 - t * 1.2));
        if (t > 0.9) endToss();
        sh.ly += (2.8 - sh.ly) * Math.min(1, dt * 3);
        return;
      }
      if (q.ph === 'up' || q.ph === 'down') {
        // the camera goes up with her, looking a little ahead while she shoots up, and shakes as she is thrown
        const hgt = girl.lift;
        q.shake = Math.max(0, q.shake - dt);
        sh.ly = 0.8 + hgt * 0.92 + Math.max(0, q.vy) * 0.5;
        sh.span = 10 + Math.min(hgt, 14) * 0.3; // (back a little as she climbs, never so far she is lost in the sky)
        sh.tall = 8 + Math.min(hgt, 14) * 0.25;
        sh.rise = 0.28 - Math.min(hgt, APEX) * 0.007;
        throwToy.rate = 7;
        throwToy.look = [girl.x + Math.sin(t * 60) * q.shake * 0.5, wz];
        armR.lean += (armR.rest - armR.lean) * Math.min(1, dt * 2);
        armL.lean = q.ph === 'down' && girl.lift < 8 ? waveLean((t % 3) + 0.2, armL.rest, 1) : armL.lean; // (he waves her down)
        up.setFrame(q.ph === 'up' ? 1 : 0);
      } else {
        throwToy.look = [sx, wz];
        throwToy.rate = 1.6;
      }
    }
  };
  const endToss = () => {
    hanky.g.visible = false;
    hanky.lean = 0;
    hanky.g.scale.setScalar(1);
    for (const c of skyCoins) {
      c.m.g.visible = false;
    }
    up.sink = 0;
    girl.lean = 0;
    girl.lift = 0;
    girl.poseName = null;
    armR.lean = armR.rest;
    armL.lean = armL.rest;
    fly = null;
    mode = 'laugh';
    t = 0;
    alone = 0;
    if (S.playing() === throwToy) S.stopPlay();
    sfx.hoho();
  };
  /* his belly or his feet, standing: a stomp. He bends, jumps, and lands with a THUMP that makes the meadow jump: her, her
     baby, her sister, everybody near hops up */
  const stomp = () => {
    if (mode || !awake) return;
    mode = 'stomp';
    t = 0;
    stomps++;
    alone = 0;
  };

  hit('reusneus', -72, 40, 236, 262, sleepy(nose));
  hit('reusbuik', 236, 70, 500, 262, sleepy(belly));
  hit('reustenen', 560, 96, 700, 262, sleepy(toes));
  hitUp('reuskop', 100, 30, 320, 300, () => toss());
  hitUp('reusbuik2', 70, 300, 350, 560, stomp);
  hitUp('reusvoeten', 100, 560, 320, 655, stomp);
  for (const a of arms) a.onTap = () => !mode && toss();
  f.onTap = sleepy(belly);
  up.onTap = () => !mode && toss();
  /* something to eat, given to him (Oscar, 2026-12-03, every gift its own answer): asleep, his mouth finds it by itself,
     he chews and chews, and lets out an enormous burp that blows bubbles out over the grass, makes everybody near him
     hop and sends the little blue bird out of his beard. Awake, he gobbles it and stomps for joy */
  const EATS = new Set(['broodje', 'appel', 'denappel', 'wortel', 'regenboog', 'tomaat', 'kool', 'pompoen', 'mais']);
  let burps = 0;
  f.onGift = kind => {
    if (!EATS.has(kind) || mode || awake) return false;
    mode = 'burp';
    t = 0;
    burps++;
    return true;
  };
  up.onGift = kind => {
    if (!EATS.has(kind) || mode) return false;
    sfx.munch();
    stomp();
    return true;
  };
  stand(false);
  const onBell = () => Math.hypot(girl.x - wx, girl.z - wz) < 9 && wakeUp(); // (the bell in her row at the top, tapped: rung near him, it wakes him)
  if (S.bellHook) S.bellHook(onBell);
  return {
    f,
    spots,
    state: () => ({
      mode,
      awake,
      standing: up.g.visible,
      sneezes,
      burps,
      giggles,
      rumbles,
      jumps,
      wakes,
      tosses,
      stomps,
      caught,
      fly: fly && fly.ph,
      lift: girl.lift,
      frame: f.frame,
      bird: birdT >= 0
    }),
    step({ dt }) {
      if (mode !== 'jump' && mode !== 'wake' && mode !== 'toss') t += dt;
      breath += dt;
      squash = Math.max(0, squash - dt);
      stepPuff(dt);
      for (const a of arms) a.floatY = a.y = a.pin[1] - (up.sink || 0) + Math.round((up.hop || 0) * 24) / 24; // (his arms go up with him when he jumps, down when he crouches)
      const d = Math.hypot(girl.x - sx, girl.z - wz),
        near = d < 4.5;
      if (mode === 'jump' && S.playing() !== jump) mode = null; // (something else took her off him)
      if (mode === 'wake' && S.playing() !== wake) {
        mode = null;
        bell.g.visible = false;
        bell.g.scale.setScalar(2.1);
        if (puffT < 0 && !awake) f.setFrame(1);
      }
      if (mode === 'toss' && S.playing() !== throwToy) endToss();
      // standing, he is big: near him the camera steps back and looks up a little, so all of him is in the picture
      if (awake && !S.playing() && d < 10) S.lens({ ly: 3.0, span: 17, tall: 13, dist: 14, fov: 42, rise: 0.1 });
      // awake, left alone a while (or she is gone from him), he yawns and lies down to sleep again
      if (awake && !mode && puffT < 0) {
        alone += dt * (d < 10 ? 1 : 3);
        if (alone > 40) {
          mode = 'sleep';
          t = 0;
        }
      }
      if (mode === 'jump') f.setFrame(squash > 0 ? 4 : 1);
      else if (mode === 'wake' || mode === 'toss') {
        // (their toys move him)
      } else if (mode === 'sleep') {
        up.setFrame(t < 1.6 ? 2 : 0);
        if (t - dt < 0.05) sfx.foghorn();
        if (t > 1.6 && t - dt <= 1.6) poof(false);
        if (t > 2.4) {
          awake = false;
          mode = null;
        }
      } else if (mode === 'laugh') {
        up.setFrame(Math.floor(t * 6) % 2 ? 1 : 0);
        armL.lean = waveLean(t, armL.rest, 1);
        if (t > 2.4) {
          mode = null;
          armL.lean = armL.rest;
        }
      } else if (mode === 'stomp') {
        // down a little, up he jumps, his arms flung up, and THUMP
        up.setFrame(t < 0.3 ? 3 : t < 1.0 ? 1 : 0);
        if (t - dt < 0.3 && t >= 0.3) {
          up.hopV = 6;
          sfx.hoho();
        }
        const air = t > 0.3 && t < 1.1;
        armL.lean += ((air ? 0.9 : armL.rest) - armL.lean) * Math.min(1, dt * 8);
        armR.lean += ((air ? -0.9 : armR.rest) - armR.lean) * Math.min(1, dt * 8);
        if (t > 0.5 && !up.hop) {
          mode = 'stomped';
          t = 0;
          sfx.boom();
          sfx.thud();
          S.confetti(sx, y + 0.1, wz + 0.4, ['#9ED9CF', '#C9E39A', '#FBF5EA', '#F4A6C4'], 36, undefined, 4);
          for (const q of [girl, S.uni, S.zus && S.zus()].filter(Boolean))
            if (!q.away && !q.lift && Math.hypot(q.x - sx, q.z - wz) < 9) q.hopV = 5;
        }
      } else if (mode === 'stomped') {
        up.setFrame(Math.floor(t * 6) % 2 ? 1 : 0);
        armL.lean += (armL.rest - armL.lean) * Math.min(1, dt * 6);
        armR.lean += (armR.rest - armR.lean) * Math.min(1, dt * 6);
        if (t > 1.2) mode = null;
      } else if (mode === 'sneeze') {
        // a twitch, a twitch... ATCHOO
        f.setFrame(t < 0.35 ? 1 : t < 0.55 ? 0 : t < 0.8 ? 1 : t < 1.0 ? 0 : t < 1.9 ? 2 : 1);
        if ((t - dt < 0.35 && t >= 0.35) || (t - dt < 0.8 && t >= 0.8)) {
          sfx.peep();
          f.hopV = 0.4;
        }
        if (t - dt < 1.0 && t >= 1.0) {
          sfx.sneeze ? sfx.sneeze() : sfx.whoosh();
          const [nx, ny] = at(178, 160);
          S.confetti(nx, ny, wz + 0.3, ['#F4A6C4', '#FBF5EA', '#BBA6EA', '#F2B56B', '#F2D86B'], 40, S.starGeo, 5);
          for (const q of [girl, S.uni, S.zus && S.zus()].filter(Boolean))
            if (!q.away && Math.hypot(q.x - wx, q.z - wz) < 7) q.hopV = 4.2;
          f.hopV = 1.2;
        }
        if (t > 2.2) mode = null;
      } else if (mode === 'burp') {
        // munch, munch, munch ... a breath ... BURP
        f.setFrame(t < 1.4 ? Math.floor(t * 7) % 2 : t < 1.9 ? 0 : t < 2.5 ? 2 : 1);
        if ([0.25, 0.7, 1.15].some(k => t - dt < k && t >= k)) sfx.munch();
        if (t - dt < 1.9 && t >= 1.9) {
          (sfx.burp || sfx.rumble)(1);
          const [nx, ny] = at(190, 168);
          S.confetti(nx, ny + 0.2, wz + 0.3, ['#fbf5ea', '#dcefff', '#f8dde4', '#e2d8f4'], 34, undefined, 4.2, true);
          for (const q of [girl, S.uni, S.zus && S.zus()].filter(Boolean))
            if (!q.away && Math.hypot(q.x - wx, q.z - wz) < 7) q.hopV = 3.6;
          f.hopV = 1;
          birdT = 0;
        }
        if (t > 3.0) mode = null;
      } else if (mode === 'rumble') {
        // his tummy rumbles; the bird pops out of his beard
        f.setFrame(Math.floor(t * 10) % 2);
        f.g.rotation.z = Math.sin(t * 40) * 0.006 * Math.max(0, 1 - t);
        if (t - dt < 0.5 && t >= 0.5) birdT = 0;
        if (t > 1.2) {
          mode = null;
          f.g.rotation.z = 0;
        }
      } else if (mode === 'giggle') {
        // his toe wiggles, and he giggles in his sleep
        f.setFrame(Math.floor(t * 6) % 2 ? 3 : 1);
        if (Math.floor(t * 6) !== Math.floor((t - dt) * 6)) (sfx.giggle || sfx.peep)();
        if (t > 1.6) mode = null;
      } else if (awake) {
        // awake, standing, watching her; now and then, when she is close, a wave
        if (puffT < 0) up.setFrame(0);
        wave += dt;
        if (wave > 8 && near) wave = 0;
        armL.lean = waveLean(wave, armL.rest, 1);
      } else if (puffT < 0) {
        f.setFrame(Math.sin(breath * 1.3) > 0 ? 0 : 1);
        // close by, he can be heard snoring, and a Z floats up now and then
        if (near && Math.sin(breath * 1.3) > 0 && Math.sin((breath - dt) * 1.3) <= 0) {
          (sfx.snore || sfx.moo)();
          const z0 = zeds[zi++ % 3];
          z0.t = 0;
          z0.q.g.visible = true;
        }
      }
      for (const q of zeds)
        if (q.t >= 0) {
          q.t += dt;
          const [mx, my] = at(208, 182);
          q.q.x = mx + q.t * 0.25 + Math.sin(q.t * 3) * 0.08;
          q.q.z = wz + 0.2;
          q.q.floatY = q.q.y = my + q.t * 0.55;
          q.q.g.scale.setScalar(0.6 + q.t * 0.3);
          if (q.t > 2.2) {
            q.t = -1;
            q.q.g.visible = false;
          }
        }
      if (birdT >= 0) {
        birdT += dt;
        const k = Math.min(1, birdT / 3.2),
          [bx, by] = at(226, 196),
          a = k * Math.PI * 2;
        bird.g.visible = true;
        bird.x = bx + Math.sin(a) * 1.3;
        bird.z = wz + 0.35;
        bird.floatY = bird.y = by + Math.sin(k * Math.PI) * 1.2 + (1 - Math.cos(a)) * 0.2;
        bird.face = Math.cos(a) >= 0 ? 1 : -1;
        bird.setFrame(Math.floor(birdT * 10) % 2);
        if (Math.floor(birdT * 1.4) !== Math.floor((birdT - dt) * 1.4) && k < 0.9) sfx.peep();
        if (k >= 1) {
          birdT = -1;
          bird.g.visible = false;
        }
      }
    }
  };
}
