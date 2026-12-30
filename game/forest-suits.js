// The clothes of the forest's shop, all that is their own; kids.js draws these pieces with her, in every pose (see beach-suits.js).
//   onesievos    a fox: its face on the hood, white cheeks, a white bib, a big tail with a white tip
//   onesieegel   a hedgehog: spines all down its back and round the hood, a small red apple caught in them
//   bladerjurk   a dress of fallen leaves, one over the other like tiles, and an acorn's cap for a hat
import { piece, ink, line, E, S, C, P } from './cut.js';

const PI = Math.PI,
  FOX = '#E2803E',
  FOX2 = '#BF6429',
  WHITE = '#FCF0DC',
  DARK = '#4B3D3D',
  HOG = '#C79A66',
  SPINE = '#7A5A3E',
  SPINE2 = '#94714E';
const within = (g, shape, draw) => {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  draw();
  g.restore();
};
/** a fan of short round-tipped spines about (x, y) from angle a0 to a1: `rx`, `ry` how far out their feet stand, `l` how long */
const spines = (g, x, y, rx, ry, l, n, a0, a1, c) => {
  for (let i = 0; i < n; i++) {
    const a = a0 + ((a1 - a0) * i) / Math.max(1, n - 1),
      u = Math.cos(a),
      v = Math.sin(a);
    piece(g, c, C(x + u * rx, y + v * ry, x + u * (rx + l), y + v * (ry + l), 5.4, 2), 0.35);
  }
};
const bib = (g, cx, y0, y1, view) => {
  if (view === 'back') return;
  const m = cx + (view === 'side' ? 7 : 0),
    w = view === 'side' ? 9 : 15;
  piece(g, WHITE, S([[m - w, y0 + 6], [m + w, y0 + 6], [m + w + 1, y0 + 24], [m + w * 0.5, y0 + 36], [m, y0 + (y1 - y0) * 0.72], [m - w * 0.5, y0 + 36], [m - w - 1, y0 + 24]]), 0.3);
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
          piece(g, FOX, S([at(10, -36), at(32, -76), at(41, -78), at(50, -20)]), 0.7);
          ink(g, DARK, S([at(25, -44), at(36, -68), at(44, -32)]));
        }
      },
      hood(g, x, y, r, tilt) {
        const k = r / 41;
        if (tilt) {
          piece(g, WHITE, S([[x - 34 * k, y + 6 * k], [x - 20 * k, y + 14 * k], [x - 12 * k, y + 40 * k], [x - 32 * k, y + 32 * k]]), 0.4);
          ink(g, '#33262E', E(x + 8 * k, y - 45 * k, 3.2 * k, 4 * k));
          piece(g, DARK, E(x + 30 * k, y - 37 * k, 6 * k, 5 * k), 0.4);
          return;
        }
        for (const s of [-1, 1]) {
          piece(g, WHITE, S([[x + s * 46 * k, y - 4 * k], [x + s * 56 * k, y + 22 * k], [x + s * 25 * k, y + 41 * k], [x + s * 35 * k, y + 24 * k]]), 0.4);
          ink(g, '#33262E', E(x + s * 17 * k, y - 40 * k, 3.4 * k, 4.2 * k));
        }
        piece(g, DARK, E(x, y - 32 * k, 6.6 * k, 5.2 * k), 0.5);
      },
      belly: bib,
      tail(g, x, y, d) {
        const shape = S([[x + d * 4, y + 4], [x - d * 18, y + 14], [x - d * 40, y - 2], [x - d * 46, y - 34], [x - d * 34, y - 58], [x - d * 24, y - 38], [x - d * 18, y - 16], [x + d * 2, y - 8]]);
        piece(g, FOX, shape, 0.7);
        within(g, shape, () => ink(g, WHITE, E(x - d * 37, y - 54, 20, 19)));
      }
    }
  },
  onesieegel: {
    kind: 'hog',
    c: HOG,
    c2: '#A97F54',
    belly: '#F4E0C0',
    btn: SPINE,
    own: {
      hoodBehind(g, x, y, r, tilt) {
        const [a0, a1] = tilt ? [0.66 * PI, 1.62 * PI] : [PI * 0.93, PI * 2.07],
          k = r / 41;
        spines(g, x - (tilt ? 3 : 0), y - 3 * k, r + 2 * k, r + 1 * k, 21 * k, tilt ? 15 : 18, a0, a1, SPINE);
        spines(g, x - (tilt ? 3 : 0), y - 3 * k, r, r, 14 * k, tilt ? 14 : 17, a0 + 0.08, a1 - 0.08, SPINE2);
      },
      hood(g, x, y, r, tilt) {
        const k = r / 41;
        for (const s of tilt ? [-0.2] : [-1, 1]) {
          piece(g, HOG, E(x + s * 34 * k, y - 34 * k, 11 * k, 11 * k), 0.6);
          ink(g, '#E8B9A0', E(x + s * 34 * k, y - 33 * k, 6 * k, 6 * k));
        }
        piece(g, DARK, E(x + (tilt ? 30 : 0) * k, y - (tilt ? 36 : 33) * k, 6.6 * k, 5.6 * k), 0.5);
        apple(g, x + (tilt ? -24 : 26) * k, y - 57 * k, k);
      },
      behind(g, o, cx, view) {
        const y = (o.neck + o.hem) / 2 + 2,
          h = (o.hem - o.neck) * 0.46;
        if (view === 'back') return;
        if (view === 'side') {
          for (const [l, c, q] of [[22, SPINE, 0], [14, SPINE2, 0.12]]) spines(g, cx - 4, y, 16, h, l, 11, PI * (0.62 + q * 0.3), PI * (1.4 - q * 0.3), c);
          return;
        }
        for (const s of [0, 1]) {
          spines(g, cx, y, 25, h, 24, 9, PI * s - 0.95, PI * s + 0.95, SPINE);
          spines(g, cx, y, 25, h, 16, 8, PI * s - 0.85, PI * s + 0.85, SPINE2);
        }
      },
      belly(g, cx, y0, y1, view) {
        if (view !== 'back') return void piece(g, '#F4E0C0', E(cx + (view === 'side' ? 8 : 0), (y0 + y1) / 2 + 8, view === 'side' ? 9 : 15, (y1 - y0) * 0.36), 0.3);
        quills(g, cx, y0 + 4, y1, 25);
      },
      headBack(g, x, y, r) {
        quills(g, x, y - r * 0.95, y + r * 0.62, r * 0.98, y - 2, r);
        apple(g, x + 16, y - r * 0.7, 1);
      },
      tail(g, x, y, d) {
        piece(g, SPINE2, C(x - d * 2, y + 6, x - d * 10, y + 8, 6, 3), 0.4);
      }
    }
  }
};
/** rows of spines lying over each other, seen from behind: down from y0 to y1, `w` half as wide; on a head as wide as it is round there */
function quills(g, cx, y0, y1, w, my, r) {
  const rows = Math.max(4, Math.round((y1 - y0) / 15));
  for (let k = rows; k >= 0; k--) {
    const y = y0 + ((y1 - y0) * k) / rows,
      half = r ? Math.sqrt(Math.max(0.1, 1 - ((y - my) / (r * 1.12)) ** 2)) * w : w,
      n = Math.max(2, Math.round(half / 5.2));
    for (let i = 0; i < n; i++) {
      const u = n > 1 ? (i + (k % 2) * 0.3) / (n - 0.7) - 0.5 : 0;
      piece(g, (k + i) % 2 ? SPINE : SPINE2, C(cx + u * 2 * half, y - 4, cx + u * 2.5 * half, y + 15, 5.4, 2), 0.35);
    }
  }
}
function apple(g, x, y, k) {
  piece(g, '#D8574F', E(x, y, 9.5 * k, 9 * k), 0.6);
  piece(g, '#6F9057', E(x + 6 * k, y - 9.5 * k, 6.5 * k, 3.2 * k, -0.5), 0.4);
}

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
