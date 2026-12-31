// The clothes of the forest's shop, all that is their own; kids.js draws these pieces with her, in every pose (see beach-suits.js).
//   onesievos    a fox: two pointed ears, a white tummy, a big tail with a white tip, and nothing more
//   bladerjurk   a dress of fallen leaves, one over the other like tiles, and an acorn's cap for a hat
import { piece, ink, line, E, S, C, P } from './cut.js';

const PI = Math.PI,
  FOX = '#E2803E',
  FOX2 = '#BF6429',
  WHITE = '#FCF0DC';
const within = (g, shape, draw) => {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  draw();
  g.restore();
};
export const FOREST_SUITS = {
  onesievos: {
    kind: 'fox',
    c: FOX,
    c2: FOX2,
    belly: WHITE,
    btn: FOX2,
    own: {
      hoodBehind(g, x, y, r, tilt) {
        const k = r / 41;
        for (const s of tilt ? [-1, 0.35] : [-1, 1]) {
          const at = (a, b) => [x + (s * a - (tilt ? 8 : 0)) * k, y + b * k];
          piece(g, FOX, S([at(8, -36), at(26, -66), at(35, -71), at(42, -60), at(46, -20)]), 0.7);
          ink(g, WHITE, S([at(24, -44), at(33, -60), at(39, -36)]));
        }
      },
      hood() {},
      belly(g, cx, y0, y1, view) {
        if (view !== 'back') piece(g, WHITE, E(cx + (view === 'side' ? 8 : 0), (y0 + y1) / 2 + 6, view === 'side' ? 9 : 14, (y1 - y0) * 0.36), 0.3);
      },
      tail(g, x, y, d) {
        const shape = S([[x + d * 4, y + 6], [x - d * 16, y + 12], [x - d * 34, y - 4], [x - d * 37, y - 32], [x - d * 27, y - 52], [x - d * 17, y - 34], [x - d * 13, y - 14], [x + d * 2, y - 8]]);
        piece(g, FOX, shape, 0.7);
        within(g, shape, () => ink(g, WHITE, E(x - d * 28, y - 50, 18, 18)));
      }
    }
  }
};

const LEAVES = ['#D8574F', '#E2803E', '#E6B748', '#B96A2C'];
const leaf = (g, x, y, l, a, c) => {
  const m = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
  piece(g, c, S([m(-4, 0), m(l * 0.3, -l * 0.36), m(l * 0.75, -l * 0.25), m(l * 1.1, 0), m(l * 0.75, l * 0.25), m(l * 0.3, l * 0.36)]), 0.5);
  line(g, 'rgba(90,50,30,.32)', 1.6, [m(2, 0), m(l * 0.86, 0)]);
};
export const FOREST_DRESSES = {
  bladerjurk: {
    cols: ['#D98A3A', '#B96A2C'],
    hat: 'eikelhoed',
    over(g, o, cx, view, waist) {
      const low = o.boy ? waist + 2 : o.hem + 4,
        rows = o.boy ? 2 : low - o.neck > 90 ? 4 : 3,
        step = (low - o.neck - 34) / (rows - 1);
      for (let r = rows - 1; r >= 0; r--) {
        const n = o.boy ? 3 : 3 + Math.min(2, r),
          wide = o.boy ? 27 : 26 + (r / (rows - 1)) * (18 + (o.hem - o.neck) * 0.12);
        for (let i = 0; i < n; i++) {
          const u = i / (n - 1) - 0.5;
          leaf(g, cx + u * wide, o.neck + 5 + r * step, 29, PI / 2 - u * 0.5, LEAVES[(i * 3 + r) % 4]);
        }
      }
      // (two green ones for a collar)
      for (const s of [-1, 1]) leaf(g, cx + s * 2, o.neck + 1, 22, s > 0 ? 0.35 : PI - 0.35, '#7E9A52');
    }
  }
};
export const FOREST_HATS = {
  eikelhoed(g, x, y, r, side) {
    const k = r / 41,
      top = Math.max(y - 84 * k, 7),
      at = (a, b) => [x + (a + (side ? 1 : 0)) * k, y + b * k],
      cap = S([at(-50, -15), at(-47, -44), at(-24, -61), at(24, -61), at(47, -44), at(50, -15), at(24, -23), at(0, -26), at(-24, -23)]);
    piece(g, '#7A5A3E', C(...at(0, -56), x + 7 * k, top, 5.2 * k, 4.4 * k), 0.6);
    piece(g, '#8D6A48', cap, 0.9);
    within(g, cap, () => {
      for (let q = 0; q < 5; q++) for (let i = 0; i < 9; i++) line(g, '#6B4C33', 2 * k, [at(-56 + i * 14 + (q % 2) * 7, -58 + q * 10), at(-49 + i * 14 + (q % 2) * 7, -51 + q * 10), at(-42 + i * 14 + (q % 2) * 7, -58 + q * 10)]);
    });
  }
};
