// The clothes of the forest's shop, all that is their own; kids.js draws these pieces with her, in every pose (see beach-suits.js).
//   onesievos    a fox: two pointed ears, a white tummy, a big tail with a white tip, and nothing more
//   onesielieveheer  a ladybird: two feelers, black dots all over
//   onesiebeer   a bear: two round ears, a pale tummy, a stub of a tail
//   kabouterjurk a gnome: a green dress with a belt, and a pointed red hat
//   bladerjurk   a dress of fallen leaves, one over the other like tiles, and an acorn's cap for a hat
import { piece, ink, line, E, S, C, P } from './cut.js';

const PI = Math.PI,
  FOX = '#E2803E',
  FOX2 = '#BF6429',
  WHITE = '#FCF0DC',
  RED = '#D8574F',
  DARK = '#4B3D3D',
  BEAR = '#A87850',
  BEAR2 = '#8D6A48',
  HONEY = '#F0DDB4';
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
  },
  onesielieveheer: {
    kind: 'ladybird',
    c: RED,
    c2: '#B9443E',
    belly: '#F3C9B8',
    btn: DARK,
    own: {
      hoodBehind(g, x, y, r, tilt) {
        const k = r / 41;
        for (const s of tilt ? [0.1, 0.8] : [-1, 1]) {
          piece(g, DARK, C(x + s * 15 * k, y - 36 * k, x + s * 25 * k, y - 60 * k, 2.8 * k), 0.4);
          piece(g, DARK, E(x + s * 26 * k, y - 63 * k, 7 * k, 7 * k), 0.5);
        }
      },
      hood() {},
      headBack(g, x, y, r) {
        for (const [a, b] of [[0, -0.55], [-0.52, -0.02], [0.52, -0.02], [0, 0.42]]) ink(g, DARK, E(x + a * r, y + b * r, r * 0.17, r * 0.17));
      },
      belly(g, cx, y0, y1, view) {
        const h = y1 - y0;
        for (const [a, b] of view === 'side' ? [[-7, 0.26], [6, 0.52], [-9, 0.8]] : [[-12, 0.24], [12, 0.24], [0, 0.52], [-14, 0.8], [14, 0.8]]) ink(g, DARK, E(cx + a, y0 + h * b, 6.4, 6.4));
      },
      tail() {}
    }
  },
  onesiebeer: {
    kind: 'bear',
    c: BEAR,
    c2: BEAR2,
    belly: HONEY,
    btn: BEAR2,
    own: {
      hoodBehind(g, x, y, r, tilt) {
        const k = r / 41;
        for (const [a, b] of tilt ? [[-32, -36], [8, -46]] : [[-31, -37], [31, -37]]) {
          piece(g, BEAR, E(x + a * k, y + b * k, 15 * k, 15 * k), 0.7);
          ink(g, HONEY, E(x + a * k, y + b * k, 8 * k, 8 * k));
        }
      },
      hood() {},
      belly(g, cx, y0, y1, view) {
        if (view !== 'back') piece(g, HONEY, E(cx + (view === 'side' ? 8 : 0), (y0 + y1) / 2 + 6, view === 'side' ? 9 : 15, (y1 - y0) * 0.36), 0.3);
      },
      tail(g, x, y, d) {
        piece(g, BEAR2, E(x - d * 7, y + 5, 9, 9), 0.5);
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
  kabouterjurk: {
    cols: ['#7E9A52', '#5F7A3C'],
    hat: 'kabouterhoed',
    over(g, o, cx, view, waist) {
      const y = waist + 3,
        w = o.boy ? 20 : 23;
      piece(g, '#7A5A3E', P([[cx - w, y - 5], [cx + w, y - 5], [cx + w + 1, y + 5], [cx - w - 1, y + 5]]), 0.3);
      if (view !== 'back') piece(g, '#E6B748', P([[cx - 7, y - 7], [cx + 7, y - 7], [cx + 7, y + 7], [cx - 7, y + 7]]), 0.4);
    }
  },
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
  kabouterhoed(g, x, y, r) {
    const k = r / 41,
      top = Math.max(y - 86 * k, 7),
      at = (a, b) => [x + a * k, y + b * k];
    piece(g, RED, S([at(-46, -14), at(-34, -44), at(-13, -68), [x + 4 * k, top], [x + 12 * k, top + 3], at(22, -64), at(37, -44), at(46, -14), at(22, -23), at(0, -26), at(-22, -23)]), 0.9);
  },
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
