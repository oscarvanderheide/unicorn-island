// The clothes of the beach's shop, all that is their own; kids.js draws these pieces with her, in every pose (`SUITS`: what hangs on a onesie,
// `DRESSES`: on a dress, `HATS`: what comes with a dress as long as she has nothing else on her head).
//   onesiehaai   a friendly shark: the hood is its head, with a row of round teeth over her fringe, a fin on top, a tail that sweeps
//   zwempak      a striped swimsuit with a little skirt, a duck ring round her middle, a bathing cap with flowers
//   kwaljurk     a jellyfish: a dome with a frilled edge on her head, arms like ribbons hanging from it
import { piece, ink, line, eye, E, S, C, U, P } from './cut.js';

const PI = Math.PI,
  GREY = '#7FA3B8',
  GREY2 = '#5F8399',
  CREAM = '#FCF8F1',
  RED = '#D8574F',
  NAVY = '#4E759F',
  GOLD = '#E6B748',
  PINK = '#F4A6C4',
  PALE = '#F8DDE4',
  LILAC = '#BBA6EA';
const within = (g, shape, draw) => {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  draw();
  g.restore();
};
const flower = (g, x, y, r, c, heart) => {
  piece(g, c, U(...[0, 1, 2, 3, 4].map(i => E(x + Math.cos(i * 1.257 - 0.3) * r, y + Math.sin(i * 1.257 - 0.3) * r, r * 0.86, r * 0.86))), 0.5);
  ink(g, heart, E(x, y, r * 0.6, r * 0.6));
};

export const BEACH_SUITS = {
  onesiehaai: {
    kind: 'shark',
    c: GREY,
    c2: GREY2,
    belly: '#F4ECDC',
    btn: GREY2,
    own: {
      /** the fin, behind the hood */
      hoodBehind(g, x, y, r, tilt) {
        const k = r / 41;
        piece(g, GREY2, S([[x - (tilt ? 26 : 15) * k, y - 36 * k], [x - (tilt ? 20 : 8) * k, y - 66 * k], [x + (tilt ? -18 : 14) * k, y - 78 * k], [x + (tilt ? -4 : 13) * k, y - 60 * k], [x + (tilt ? 12 : 18) * k, y - 38 * k]]), 0.7);
      },
      hood(g, x, y, r, tilt) {
        const k = r / 41;
        if (tilt) {
          for (let i = 0; i < 4; i++) {
            const a = 1.4 * PI + i * 0.13 * PI;
            piece(g, CREAM, E(x - 2 + Math.cos(a) * (r - 7 * k), y + Math.sin(a) * (r - 7 * k), 6.5 * k, 6 * k), 0.3);
          }
          ink(g, '#33262E', E(x + 5 * k, y - 45 * k, 4 * k, 5 * k));
          ink(g, '#fff', E(x + 6.4 * k, y - 47 * k, 1.5 * k, 1.5 * k));
          for (let i = 0; i < 3; i++) line(g, GREY2, 2.4 * k, [[x - (40 + i * 1.2) * k, y + (4 + i * 8) * k], [x - (30 + i) * k, y + (6 + i * 8) * k]]);
          return;
        }
        piece(g, GREY, S([[x - 41 * k, y - 18 * k], [x - 38 * k, y - 42 * k], [x, y - 56 * k], [x + 38 * k, y - 42 * k], [x + 41 * k, y - 18 * k], [x + 22 * k, y - 25 * k], [x, y - 28 * k], [x - 22 * k, y - 25 * k]]), 0.5);
        for (const s of [-1, 1]) {
          ink(g, '#33262E', E(x + s * 26 * k, y - 38 * k, 4.2 * k, 5.2 * k));
          ink(g, '#fff', E(x + (s * 26 + 1.5) * k, y - 40 * k, 1.5 * k, 1.5 * k));
        }
        for (let i = 0; i < 5; i++) piece(g, CREAM, E(x + (i - 2) * 13.5 * k, y - (24 + 4 * Math.sin(((i + 0.5) / 5) * PI)) * k, 6.8 * k, 6 * k), 0.3);
      },
      /** its two side fins stand out behind her arms */
      behind(g, o, cx, view) {
        const y = o.neck;
        for (const s of view === 'side' ? [-1] : [-1, 1])
          piece(g, GREY2, S([[cx + s * 12, y + 14], [cx + s * 44, y + 30], [cx + s * 57, y + 52], [cx + s * 40, y + 52], [cx + s * 16, y + 40]]), 0.6);
      },
      belly(g, cx, y0, y1, view) {
        if (view !== 'back') piece(g, '#F4ECDC', E(cx + (view === 'side' ? 7 : 0), (y0 + y1) / 2 + 8, view === 'side' ? 9 : 14, (y1 - y0) * 0.36), 0.3);
      },
      tail(g, x, y, d) {
        piece(g, GREY2, S([[x + d * 6, y - 4], [x - d * 14, y + 4], [x - d * 28, y - 16], [x - d * 40, y - 28], [x - d * 37, y - 6], [x - d * 43, y + 18], [x - d * 26, y + 12], [x - d * 12, y + 16], [x + d * 6, y + 12]]), 0.7);
      },
      headBack(g, x, y, r) {
        // (the fin stands before us here)
        piece(g, GREY2, S([[x - 7, y - r * 0.2], [x - 6, y - r * 1.3], [x + 3, y - r * 1.72], [x + 8, y - r * 1.2], [x + 7, y - r * 0.2]]), 0.7);
      }
    }
  }
};

const stripes = (g, body, cx, y0, y1) => within(g, body, () => {
  for (let y = y0 + 4; y < y1 + 20; y += 15) ink(g, NAVY, P([[cx - 60, y], [cx + 60, y], [cx + 60, y + 7], [cx - 60, y + 7]]));
});
/** the ring, its hole gone behind her: `w` half as wide, the duck looks to the right */
function duckRing(g, x, y, w, view) {
  piece(g, GOLD, E(x, y, w, 14.5), 0.9);
  ink(g, '#F7D98A', E(x - 3, y - 4.5, w * 0.78, 4));
  if (view === 'back') {
    // (its little tail)
    piece(g, '#CF9C35', S([[x - w * 0.5, y - 8], [x - w * 0.62, y - 24], [x - w * 0.32, y - 10]]), 0.5);
    return;
  }
  const hx = x + w * 0.86;
  piece(g, GOLD, C(hx, y - 2, hx, y - 23, 8, 11), 0.7);
  piece(g, '#E2803E', E(hx + 14, y - 22, 7.5, 4), 0.5);
  eye(g, hx + 2, y - 26, 2.8);
}
export const BEACH_DRESSES = {
  zwempak: {
    cols: ['#F4ECDC', RED],
    hat: 'badmuts',
    print: stripes,
    over(g, o, cx, view, waist) {
      duckRing(g, cx, waist + (o.boy ? 2 : 7), (view === 'side' ? 35 : 40) + (o.boy ? 0 : 3), view);
    }
  },
  kwaljurk: {
    cols: [PINK, '#E58BB0'],
    hat: 'kwalhoed',
    over(g, o, cx, view, waist) {
      const y = o.boy ? waist : o.hem + 2,
        w = o.boy ? 21 : 28 + (o.hem - o.neck) * 0.07,
        n = 5;
      for (let i = 0; i < n; i++) piece(g, i % 2 ? LILAC : PALE, E(cx + (i - 2) * ((w * 2 - 8) / (n - 1)), y, 8.4, 8), 0.4);
    }
  }
};

export const BEACH_HATS = {
  badmuts(g, x, y, r, side) {
    const k = r / 41,
      at = (a, b) => [x + a * k, y + b * k];
    piece(g, RED, side ? S([at(-42, -4), at(-41, -34), at(-6, -53), at(34, -42), at(45, -14), at(30, -21), at(4, -24), at(-20, -14)]) : S([at(-44, -10), at(-41, -40), at(0, -54), at(41, -40), at(44, -10), at(22, -23), at(0, -27), at(-22, -23)]), 0.8);
    for (const [a, b, c] of side ? [[-24, -30, CREAM], [2, -41, '#F7D04A'], [27, -31, CREAM]] : [[-27, -29, CREAM], [1, -41, '#F7D04A'], [29, -29, CREAM]])
      flower(g, ...at(a, b), 7 * k, c, c === CREAM ? GOLD : '#E2803E');
  },
  kwalhoed(g, x, y, r, side) {
    const k = Math.min(r / 41, 1),
      at = (a, b) => [x + a * k, y + b * k];
    // (the ribbons hang beside her face, from the side only down her back)
    for (const [i, [a, len]] of (side ? [[-50, 78], [-37, 96], [-25, 66]] : [[-55, 72], [-46, 92], [46, 88], [55, 66]]).entries())
      for (let q = 0; q < 6; q++) piece(g, i % 2 ? LILAC : PINK, C(...at(a + Math.sin(q * 1.6 + i) * 4, -20 + (q * len) / 6), ...at(a + Math.sin((q + 1) * 1.6 + i) * 4, -20 + ((q + 1) * len) / 6), 4.6 * k), 0.3);
    piece(g, PINK, S([at(-60, -18), at(-58, -48), at(-34, -72), at(0, -80), at(34, -72), at(58, -48), at(60, -18), at(30, -25), at(0, -23), at(-30, -25)]), 1);
    for (const [a, b, q] of [[-30, -45, 8], [4, -58, 9.5], [34, -42, 7]]) ink(g, PALE, E(...at(a, b), q * k, q * k));
    for (let i = 0; i < 9; i++) piece(g, i % 2 ? PALE : LILAC, E(...at(-54 + i * 13.5, -19 - 3 * Math.sin((i / 8) * PI)), 8.4 * k, 7.4 * k), 0.4);
  }
};
