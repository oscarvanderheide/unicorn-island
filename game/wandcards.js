// What the witch's wand makes of things (set-heksenkamer.js): each thing, and the animal that still looks like it. The teapot's
// spout is the elephant's trunk, its lid the elephant's hat; the stool's seat is the tortoise's shell; the book's pages are a
// bird's wings; the clock's face is the owl's; the pumpkin in the roof is a pig that is stuck there. Two drawings each.
import { E, C, S, U, P, piece, ink, line, eye } from './cut.js';
import { dollLook } from './kids.js';

const PINK = '#E09AB6',
  PINK2 = '#C9789A',
  GOLD = '#F2D06B',
  WOOD = '#A9825C',
  WOOD2 = '#7A5A3E',
  TEAL = '#4F7F86',
  OWL = '#9A7B62',
  OWL2 = '#7D624D';
const thing = (w, h, size, draw, frames = 1) => ({ w, h, size, draw, frames, still: true, res: 1.6 });

export const TEAPOT = thing(170, 120, 0.46, g => {
  piece(g, PINK2, C(116, 76, 150, 42, 10, 7), 0.5);
  piece(g, PINK2, E(34, 70, 20, 22), 0.4);
  ink(g, '#6d5a78', E(34, 70, 10, 12));
  piece(g, PINK, E(80, 74, 46, 34), 0.9);
  piece(g, PINK2, E(80, 40, 25, 8), 0.5);
  piece(g, GOLD, E(80, 28, 7, 7), 0.4);
});
/** frame 1: the trunk up, tooting */
export const ELEPHANT = thing(
  200,
  170,
  0.66,
  (g, f) => {
    piece(g, PINK2, C(40, 92, 22, 112, 4), 0.3);
    for (const x of [62, 110]) piece(g, PINK2, C(x, 124, x, 148, 12), 0.4);
    piece(g, PINK, E(88, 100, 52, 39), 0.9);
    for (const x of [74, 122]) piece(g, PINK, C(x, 126, x, 150, 12), 0.5);
    piece(g, PINK, f === 1 ? U(C(150, 94, 172, 72, 11, 8), C(172, 72, 172, 34, 8, 8)) : U(C(150, 98, 172, 116, 11, 8), C(172, 116, 180, 98, 8, 7)), 0.5);
    piece(g, PINK, E(132, 86, 30, 28), 0.7);
    piece(g, PINK2, E(112, 86, 18, 24, f === 1 ? 0.45 : 0.12), 0.8);
    piece(g, PINK2, E(128, 58, 21, 7, 0.1), 0.5);
    piece(g, GOLD, E(130, 47, 6.5, 6.5), 0.4);
    eye(g, 142, 80, 4.8);
    ink(g, 'rgba(240,90,130,.4)', E(143, 97, 7, 4.5));
  },
  2
);

export const BOOK = thing(130, 120, 0.42, g => {
  piece(g, '#D8574F', P([[18, 88], [112, 84], [113, 106], [18, 108]]), 0.6);
  ink(g, '#F4ECDC', P([[84, 90], [110, 89], [110, 101], [84, 102]]));
  piece(g, TEAL, P([[40, 16], [100, 12], [104, 80], [42, 84]]), 0.8);
  ink(g, '#FCF8F1', P([[97, 17], [101, 17], [104, 76], [100, 77]]));
  ink(g, GOLD, E(69, 47, 14, 14));
  ink(g, TEAL, E(75, 44, 12, 12));
});
/** the covers and pages beat: 0 up, 1 down */
export const BOOKBIRD = thing(
  200,
  180,
  0.62,
  (g, f) => {
    const d = f ? 1 : -1,
      wing = (x, w, y) => [[96, 98], [x, 98 + d * y], [x + w, 98 + d * (y - 34)], [104, 82]];
    piece(g, '#D8574F', P([[72, 100], [30, 116], [40, 126], [80, 112]]), 0.4);
    piece(g, TEAL, P(wing(44, -8, 78)), 0.6);
    piece(g, '#F4ECDC', P(wing(52, -4, 68)), 0.4);
    piece(g, TEAL, E(102, 100, 34, 18), 0.7);
    piece(g, GOLD, P([[152, 86], [174, 94], [152, 100]]), 0.4);
    piece(g, TEAL, E(138, 90, 19, 18), 0.6);
    piece(g, TEAL, P([[90, 98], [116, 96], [128, 98 + d * 74], [92, 98 + d * 80]]), 0.6);
    piece(g, '#FCF8F1', P([[94, 97], [112, 96], [121, 98 + d * 65], [96, 98 + d * 70]]), 0.4);
    for (const k of [0.3, 0.5, 0.7]) line(g, '#C9BEAA', 2, [[99, 98 + d * 80 * k], [113, 98 + d * 78 * k]]);
    eye(g, 143, 86, 4.6);
  },
  2
);

export const STOOL = thing(130, 110, 0.5, g => {
  for (const [a, b] of [[34, 24], [96, 106]]) piece(g, WOOD2, C(a, 34, b, 98, 6), 0.5);
  piece(g, WOOD2, C(65, 36, 65, 100, 6), 0.5);
  piece(g, WOOD, E(65, 30, 52, 15), 0.8);
  ink(g, '#8D6A48', U(E(46, 28, 9, 3), E(78, 33, 11, 3)));
});
/** 0 and 1 its steps, 2 in its shell */
export const TORTOISE = thing(
  180,
  120,
  0.52,
  (g, f) => {
    const s = f === 1 ? 7 : -5;
    if (f < 2) {
      for (const [x, k] of [[48, 1], [104, -1]]) piece(g, '#7F9A62', C(x, 82, x + s * k, 104, 10), 0.4);
      piece(g, '#93AE73', U(C(118, 78, 140, 66, 9), E(148, 62, 19, 16)), 0.6);
      eye(g, 154, 58, 4.4);
      ink(g, 'rgba(240,120,150,.4)', E(152, 69, 5, 3.4));
    } else piece(g, '#3E3029', E(120, 86, 10, 11), 0.2);
    piece(g, WOOD, S([[16, 98], [22, 48], [72, 18], [122, 48], [130, 98]]), 0.9);
    for (const [x, y] of [[50, 66], [74, 48], [96, 70], [70, 80]]) ink(g, '#8D6A48', E(x, y, 10, 7));
  },
  3
);

const dial = (g, x, y, r, a) => {
  ink(g, '#FCF8F1', E(x, y, r, r));
  for (let i = 0; i < 4; i++) ink(g, OWL2, E(x + Math.cos((i * Math.PI) / 2) * r * 0.76, y + Math.sin((i * Math.PI) / 2) * r * 0.76, r * 0.09, r * 0.09));
  line(g, '#4B3D3D', 4, [[x, y], [x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5]]);
  line(g, '#4B3D3D', 4, [[x, y], [x + Math.cos(a + 2) * r * 0.64, y + Math.sin(a + 2) * r * 0.64]]);
};
/** the pendulum swings: 0 left, 1 right */
export const CLOCK = thing(
  130,
  190,
  0.78,
  (g, f) => {
    const x = f ? 78 : 52;
    piece(g, GOLD, U(C(65, 100, x, 150, 3), E(x, 160, 12, 12)), 0.4);
    piece(g, OWL2, P([[14, 50], [65, 10], [116, 50], [108, 58], [22, 58]]), 0.6);
    piece(g, OWL, P([[24, 48], [106, 48], [106, 128], [24, 128]]), 0.8);
    dial(g, 65, 86, 32, -1.9);
  },
  2
);
/** its two eyes are two small dials; the head goes left, right, as the clock ticked. 2: eyes shut, hooting */
export const CLOCKOWL = thing(
  150,
  190,
  0.8,
  (g, f) => {
    const t = f === 1 ? 5 : f === 0 ? -5 : 0;
    for (const x of [58, 92]) piece(g, GOLD, E(x, 174, 11, 7), 0.4);
    for (const s of [-1, 1]) piece(g, OWL2, E(75 + s * 41, 122, 14, 38, -s * 0.16), 0.5);
    piece(g, OWL, E(75, 120, 42, 54), 0.9);
    for (const [x, y] of [[62, 126], [88, 126], [75, 142], [58, 152], [92, 152]]) ink(g, '#D9C1A0', E(x, y, 7, 5));
    piece(g, OWL2, P([[28 + t, 44], [30 + t, 12], [75 + t, 32], [120 + t, 12], [122 + t, 44]]), 0.5);
    piece(g, OWL, E(75 + t, 62, 48, 38), 0.8);
    for (const s of [-1, 1]) {
      const x = 75 + t + s * 22;
      ink(g, '#FCF8F1', E(x, 60, 20, 20));
      if (f === 2) line(g, '#33262E', 4, [[x - 9, 60], [x, 65], [x + 9, 60]]);
      else eye(g, x + t * 0.6, 60, 6);
    }
    piece(g, GOLD, P([[68 + t, 72], [82 + t, 72], [75 + t, 86]]), 0.4);
  },
  3
);

export const PUMPKIN = thing(150, 110, 0.6, g => {
  for (const [dx, rx, c] of [[-40, 27, '#D9782F'], [40, 27, '#D9782F'], [-18, 30, '#E8893A'], [18, 30, '#E8893A'], [0, 26, '#EF9A4C']]) piece(g, c, E(75 + dx, 52, rx, 40), 0.5);
});
/** its back end sticks out of the roof, two feet and a curly tail that wags */
export const PUMPIG = thing(
  150,
  150,
  0.82,
  (g, f) => {
    const s = f ? 7 : -7;
    for (const q of [-1, 1]) {
      piece(g, '#D9782F', C(75 + q * 27, 76, 75 + q * 32 + s * q, 116, 13, 11), 0.5);
      ink(g, '#8A4B25', E(75 + q * 32 + s * q, 122, 10, 6));
    }
    for (const [dx, rx, c] of [[-40, 27, '#E8893A'], [40, 27, '#E8893A'], [-18, 30, '#EF9A4C'], [18, 30, '#EF9A4C'], [0, 26, '#F4A95F']]) piece(g, c, E(75 + dx, 52, rx, 40), 0.5);
    piece(g, '#6F9057', U(C(75, 56, 75 + s, 68, 5), C(75 + s, 68, 75 + s * 2.2, 60, 5), C(75 + s * 2.2, 60, 75 + s * 1.4, 50, 4.5)), 0.4);
  },
  2
);

/** a sister as a frog, in her own hair and dress, with her ponytail. 0 sits, 1 leaps, 2 puffs up and croaks */
export const frogOf = (kid, wear) => {
  const { hair, hair2, dress } = dollLook(kid, wear),
    A = '#8FC48A',
    B = '#6FA873';
  return thing(
    190,
    190,
    0.78,
    (g, f) => {
      const up = f === 1 ? 12 : 0;
      piece(g, hair2, S([[52, 66], [18, 62 - up], [8, 96 - up], [18, 128], [36, 120], [44, 92]]), 0.6);
      if (f === 1) for (const s of [-1, 1]) piece(g, B, U(C(95 + s * 34, 124, 95 + s * 58, 146, 13, 9), C(95 + s * 58, 146, 95 + s * 40, 172, 9, 8)), 0.5);
      else for (const s of [-1, 1]) piece(g, B, E(95 + s * 44, 140, 31, 24, s * 0.4), 0.5);
      piece(g, dress, S([[64, 100], [126, 100], [144, 158], [95, 168], [46, 158]]), 0.7);
      if (f !== 1) for (const s of [-1, 1]) piece(g, A, E(95 + s * 42, 164, 20, 9), 0.5);
      if (f === 2) piece(g, '#CFE6B4', E(95, 106, 32, 22), 0.6);
      for (const s of [-1, 1]) piece(g, A, E(95 + s * 27, 46, 18, 18), 0.6);
      piece(g, A, E(95, 76, 54, 35), 0.9);
      piece(g, hair, S([[56, 54], [74, 32], [116, 32], [134, 54], [110, 49], [95, 56], [76, 49]]), 0.5);
      for (const s of [-1, 1]) eye(g, 95 + s * 27, 62, 6);
      line(g, '#33262E', 3.4, f === 2 ? [[80, 88], [95, 91], [110, 88]] : [[70, 84], [82, 91], [95, 93], [108, 91], [120, 84]]);
      for (const s of [-1, 1]) ink(g, 'rgba(240,120,150,.5)', E(95 + s * 41, 80, 8, 5));
    },
    3
  );
};
