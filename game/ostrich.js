// The ostrich of the fair's shop, who cannot choose between his bow ties, for there is so much neck (set-feestwinkel.js). His drawings: for
// every number of ties he has on, 0 .. TIES, two at rest and one with his head down in the box; then he looks up after them, and a wave.
import { piece, ink, line, E, S, C, U, P } from './cut.js';

export const TIES = 6,
  LOOKS_UP = (TIES + 1) * 3,
  WAVES = LOOKS_UP + 1;
export const HUES = ['#E6B748', '#9ED9CF', '#D8574F', '#8FB6E0', '#BBA6EA', '#F4A6C4'];
const SKIN = '#E8A48F',
  COAT = '#5E4A6E',
  WHITE = '#FCF8F1',
  BEAK = '#E2803E',
  PI = Math.PI;

/** one bow tie about (0, 0), `k` as large as on his neck */
export function bowTie(g, x, y, a, c, k = 1) {
  const m = (u, v) => [x + (u * Math.cos(a) - v * Math.sin(a)) * k, y + (u * Math.sin(a) + v * Math.cos(a)) * k];
  for (const s of [-1, 1]) {
    piece(g, c, S([m(0, 0), m(s * 25, -14), m(s * 30, 0), m(s * 25, 14)]), 0.6);
    ink(g, 'rgba(70,40,60,.18)', S([m(s * 4, 0), m(s * 16, -3), m(s * 17, 0), m(s * 16, 3)]));
  }
  piece(g, c, E(x, y, 7 * k, 7.5 * k), 0.6);
}
// his neck from his body up, as four points: at rest, leaning a little, over into the box, and up after the butterflies
const NECKS = {
  rest: [[166, 262], [168, 205], [160, 150], [170, 100]],
  lean: [[166, 262], [170, 205], [166, 150], [160, 101]],
  duck: [[166, 256], [176, 120], [262, 110], [276, 292]],
  up: [[166, 262], [172, 205], [158, 152], [160, 104]]
};
const on = (q, u) => {
  const v = 1 - u,
    w = [v * v * v, 3 * v * v * u, 3 * v * u * u, u * u * u],
    d = [-3 * v * v, 3 * v * v - 6 * v * u, 6 * v * u - 3 * u * u, 3 * u * u],
    sum = (k, i) => q.reduce((t, p, j) => t + p[i] * k[j], 0);
  return [sum(w, 0), sum(w, 1), Math.atan2(sum(d, 1), sum(d, 0)) + PI / 2];
};
function draw(g, f = 0) {
  const n = f < LOOKS_UP ? Math.floor(f / 3) : f === WAVES ? 3 : 0,
    how = f === LOOKS_UP ? 'up' : f === WAVES ? 'rest' : ['rest', 'lean', 'duck'][f % 3],
    N = NECKS[how],
    glad = f >= LOOKS_UP;
  for (const s of [-1, 1]) piece(g, SKIN, U(C(132 + s * 18, 320, 134 + s * 20, 404, 7), C(126 + s * 20, 408, 156 + s * 20, 408, 8)), 0.5);
  for (const [x, y, r, c] of [[58, 250, 30, WHITE], [46, 276, 26, '#F4ECDC'], [72, 284, 30, WHITE]]) piece(g, c, E(x, y, r, r * 0.8), 0.5);
  piece(g, COAT, S([[74, 236], [134, 220], [188, 246], [184, 310], [132, 336], [82, 314]]), 0.8);
  piece(g, WHITE, U(E(100, 306, 22, 18), E(130, 318, 22, 18), E(158, 308, 20, 17)), 0.5);
  if (f === WAVES) piece(g, '#4C3B5A', S([[104, 262], [92, 210], [58, 176], [66, 214], [48, 212], [70, 246], [92, 284]]), 0.7);
  else piece(g, '#4C3B5A', S([[96, 252], [140, 250], [158, 276], [132, 300], [98, 292]]), 0.5);
  piece(g, SKIN, U(...Array.from({ length: 12 }, (_, i) => C(...on(N, i / 12).slice(0, 2), ...on(N, (i + 1) / 12).slice(0, 2), 14.5 - i * 0.28, 14.2 - i * 0.28))), 0.7);
  if (how !== 'duck') {
    const [x, y] = N[3],
      up = how === 'up' ? -0.5 : 0;
    piece(g, SKIN, E(x + 2, y - 18, 30, 26), 0.8);
    const b = (u, v) => [x + 16 + u * Math.cos(up) - v * Math.sin(up), y - 14 + u * Math.sin(up) + v * Math.cos(up)];
    piece(g, BEAK, S([b(2, -10), b(46, -6), b(50, 6), b(2, 12)]), 0.6);
    line(g, '#B9632E', 2, [b(10, 2), b(42, 1)]);
    if (glad) line(g, '#3E3029', 3.2, [[x + 3, y - 21], [x + 9, y - 27], [x + 15, y - 21]]);
    else ink(g, '#3E3029', E(x + 10, y - 24, 4, 4.8));
    ink(g, 'rgba(240,120,150,.45)', E(x - 3, y - 7, 9, 6));
    piece(g, COAT, E(x - 6, y - 42, 42, 8), 0.8);
    piece(g, COAT, S([[x - 32, y - 42], [x - 34, y - 82], [x + 22, y - 82], [x + 20, y - 42]]), 0.7);
    ink(g, '#D8574F', P([[x - 30, y - 57], [x + 19, y - 57], [x + 18, y - 48], [x - 29, y - 48]]));
  }
  for (let i = 0; i < n; i++) {
    const [x, y, a] = on(N, 0.14 + i * 0.145);
    bowTie(g, x, y, a, HUES[i], 0.92);
  }
}
export const OSTRICH = { w: 320, h: 420, draw, frames: WAVES + 1, size: 1.72, still: true };
/** one of his ties by itself, as it flies */
export const TIE = i => ({ w: 72, h: 44, draw: g => bowTie(g, 36, 22, 0, HUES[i]) });
/** the round box they come out of, its lid leaning against it */
export const TIEBOX = {
  w: 220, h: 190,
  draw(g) {
    for (const [x, y, a, c] of [[74, 50, -0.5, HUES[3]], [112, 40, 0.1, HUES[2]], [150, 52, 0.6, HUES[0]]]) bowTie(g, x, y, a, c, 0.95);
    piece(g, '#F4A6C4', S([[30, 58], [194, 58], [190, 180], [112, 186], [34, 180]]), 1);
    for (let i = 0; i < 5; i++) ink(g, WHITE, P([[48 + i * 30, 72], [60 + i * 30, 72], [59 + i * 29.4, 180], [48 + i * 29.4, 180]]));
    piece(g, '#D8574F', C(30, 66, 194, 66, 8), 0.8);
  }
};
