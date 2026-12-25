// The cards of the pasture's shed (shed.js): the three kittens in the hay.
import { E, S, C, U, P, piece, ink, line, eye } from './cut.js';

const DARK = '#33262E',
  HAY = '#E8CF7A',
  HAY2 = '#D3B457',
  COATS = [
    { c: '#F2B56B', d: '#E2955A' },
    { c: '#F6EFE2', d: '#D9CBB4' },
    { c: '#9A8F96', d: '#7F747C' }
  ],
  AT = [56, 112, 168];

/** one kitten's head, its chin at y. how: 'up' looks at us, 'mew' its mouth open, 'shut' asleep */
function kitten(g, x, y, k, how) {
  for (const s of [-1, 1]) {
    piece(
      g,
      k.c,
      P([
        [x + s * 25, y - 34],
        [x + s * 21, y - 62],
        [x + s * 5, y - 46]
      ])
    );
    ink(
      g,
      '#F4A6C4',
      P([
        [x + s * 21, y - 40],
        [x + s * 19, y - 53],
        [x + s * 11, y - 45]
      ])
    );
  }
  piece(g, k.c, E(x, y - 24, 27, 23));
  for (const dx of [-8, 0, 8]) ink(g, k.d, E(x + dx, y - 40, 2.4, 5));
  for (const s of [-1, 1]) {
    if (how === 'shut')
      line(g, DARK, 2.4, [
        [x + s * 11 - 5, y - 24],
        [x + s * 11, y - 21],
        [x + s * 11 + 5, y - 24]
      ]);
    else eye(g, x + s * 11, y - 25, 4.8);
    ink(g, 'rgba(240,120,150,.4)', E(x + s * 17, y - 15, 5, 3.5));
  }
  ink(g, '#E8808F', E(x, y - 17, 3.2, 2.4));
  if (how === 'mew') ink(g, '#B5495B', E(x, y - 9, 4.5, 5));
}
/** only its ears over the hay */
function ears(g, x, y, k) {
  for (const s of [-1, 1])
    piece(
      g,
      k.c,
      P([
        [x + s * 25, y],
        [x + s * 20, y - 25],
        [x + s * 4, y]
      ])
    );
}
/** three kittens in a heap of hay. 0 three pairs of ears, 1 the first looks out, 2 two do, 3 all three, mewing, 4 asleep on top */
export const KITTENS = {
  w: 224,
  h: 130,
  frames: 5,
  size: 0.7,
  thing: true,
  does: ['ears', 'one', 'two', 'three', 'asleep'],
  draw(g, f) {
    piece(g, HAY2, U(E(112, 92, 94, 24), E(60, 86, 40, 18), E(166, 86, 40, 18)));
    COATS.forEach((k, i) => {
      if (f === 4) kitten(g, AT[i] + [10, 0, -10][i], 88 + [0, 6, 0][i], k, 'shut');
      else if (f > i) kitten(g, AT[i], 80, k, f === 3 ? 'mew' : 'up');
      else ears(g, AT[i], 76, k);
    });
    piece(
      g,
      HAY,
      S([
        [12, 118],
        [14, 92],
        [36, 80],
        [64, 84],
        [88, 78],
        [112, 85],
        [138, 78],
        [164, 84],
        [190, 79],
        [211, 94],
        [212, 118]
      ])
    );
    for (const [x, y, d] of [
      [34, 96, 12],
      [70, 104, -10],
      [100, 94, 11],
      [134, 106, -12],
      [160, 95, 10],
      [190, 103, -9]
    ])
      line(g, HAY2, 2.6, [
        [x - 9, y - d / 3],
        [x + 9, y + d / 3]
      ]);
  }
};
