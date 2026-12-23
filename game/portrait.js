// The painter's portraits of the girl who stands before her (folk.js, painter; Oscar, 2026-12-23, of the idea: first one that
// looks nothing like her, then a lovely one). In her own colours, with her own hair and what she wears; the wrong ones too, for
// that is the joke: it is meant to be her. Painted big, for they are looked at from where the camera always is.
import { E, S, P, C, U, piece, ink, line, eye } from './cut.js';
import { drawKid, dollLook } from './kids.js';
import { easelPicture, EASEL_CANVAS } from './people.js';

const W = 170,
  H = 180,
  SHEET = P([
    [8, 8],
    [W - 8, 8],
    [W - 8, H - 8],
    [8, H - 8]
  ]);

/** what is painted stays on the canvas */
function on(g, back, fn) {
  piece(g, '#FFFDF6', SHEET, 0.5);
  if (!g.colour) return;
  const inner = P([
    [13, 13],
    [W - 13, 13],
    [W - 13, H - 13],
    [13, H - 13]
  ]);
  g.save();
  g.beginPath();
  inner(g);
  g.clip();
  if (back) ink(g, back, inner);
  fn();
  g.restore();
}
/** her dress, as wide as the shoulders of whoever that is */
const shoulders = (g, o, y = 142) =>
  ink(
    g,
    o.dress,
    S([
      [30, 190],
      [40, y + 10],
      [68, y],
      [102, y],
      [130, y + 10],
      [140, 190]
    ])
  );

/** the bow in her hair: that, the painter saw */
const bow = (g, o, x, y) => ink(g, o.clip, U(E(x - 9, y + 4, 10, 8, -0.4), E(x + 9, y - 4, 10, 8, -0.4)));

const WRONG = [
  // a duck, in her hair
  (g, o) => {
    shoulders(g, o, 140);
    ink(g, '#FFF6D8', U(E(85, 84, 42, 40), C(85, 110, 85, 146, 22)));
    ink(
      g,
      o.hair,
      U(E(66, 46, 26, 16, -0.4), E(100, 44, 28, 16, 0.35), E(40, 74, 12, 26, 0.25), E(132, 76, 12, 28, -0.25))
    );
    if (!o.boy) bow(g, o, 50, 42);
    ink(g, '#F39A3D', U(E(85, 100, 32, 11), E(85, 109, 24, 9)));
    line(g, '#B9662A', 2.6, [
      [56, 102],
      [85, 106],
      [114, 102]
    ]);
    eye(g, 68, 78, 6.5);
    eye(g, 102, 78, 6.5);
  },
  // the nose came out rather large
  (g, o) => {
    shoulders(g, o, 150);
    ink(g, o.hair, E(85, 66, 58, 46));
    ink(g, o.skin, E(85, 88, 50, 56));
    ink(g, o.hair, U(E(62, 38, 26, 12, -0.4), E(108, 38, 26, 12, 0.4)));
    eye(g, 66, 58, 4.5);
    eye(g, 104, 58, 4.5);
    ink(g, o.skin2, E(85, 98, 33, 37));
    ink(g, o.cheek || '#F0A08C', E(85, 101, 27, 29));
    ink(g, 'rgba(255,255,255,.55)', E(74, 84, 8, 6, -0.5));
    line(g, o.mouth || '#8a3d4c', 3, [
      [74, 139],
      [85, 142],
      [96, 139]
    ]);
  },
  // everything is there, but where
  (g, o) => {
    shoulders(g, o, 146);
    ink(
      g,
      o.skin,
      S([
        [38, 60],
        [80, 26],
        [134, 48],
        [126, 104],
        [140, 128],
        [92, 152],
        [50, 132]
      ])
    );
    for (const [x, y, a, b] of [
      [50, 46, 30, 14],
      [68, 32, 62, 10],
      [90, 26, 94, 6],
      [112, 32, 128, 12]
    ])
      line(g, o.hair, 11, [
        [x, y],
        [a, b]
      ]);
    ink(g, '#fff', E(66, 74, 19, 20));
    eye(g, 69, 77, 9);
    eye(g, 116, 116, 5);
    ink(
      g,
      o.skin2,
      P([
        [100, 58],
        [134, 90],
        [98, 92]
      ])
    );
    line(g, o.mouth || '#8a3d4c', 4.5, [
      [56, 116],
      [68, 124],
      [80, 114],
      [92, 126]
    ]);
    ink(g, o.cheek || '#ef9d88', E(54, 100, 8, 6));
  }
];
export const WRONGS = WRONG.length;

/** a canvas of the painter's: `what` 'own' (`n`: 1 to 3, a picture of her own, bit by bit), 'blank', 'begun' (patches of her colours), 'wrong' (`n`: which) or 'right' */
export function portrait(who, wear, what, n = 0) {
  const o = dollLook(who, wear);
  return {
    w: W,
    h: H,
    draw: g =>
      on(g, what === 'blank' || what === 'own' ? null : what === 'right' ? '#CDE8EE' : '#F6E3B8', () => {
        if (what === 'begun') {
          ink(
            g,
            o.dress,
            S([
              [44, 180],
              [52, 146],
              [86, 138],
              [122, 148],
              [130, 180]
            ])
          );
          ink(
            g,
            o.hair,
            S([
              [46, 72],
              [70, 40],
              [106, 42],
              [126, 78],
              [104, 60],
              [66, 62]
            ])
          );
          line(g, o.skin, 16, [
            [66, 86],
            [106, 82],
            [70, 102],
            [102, 106]
          ]);
        } else if (what === 'own') {
          const [cx, cy, cw, ch] = EASEL_CANVAS,
            k = Math.max((W - 24) / cw, (H - 24) / ch);
          g.save();
          g.translate(W / 2, H / 2);
          g.scale(k, k);
          g.translate(-cx - cw / 2, -cy - ch / 2);
          easelPicture(g, n);
          g.restore();
        } else if (what === 'wrong') WRONG[n % WRONG.length](g, o);
        else if (what === 'right') {
          ink(g, '#FFF3C4', E(85, 84, 66, 66));
          g.save();
          g.translate(85, 92);
          g.scale(1.28, 1.28);
          g.translate(-100, -o.headY);
          drawKid(g, who, { view: 'front', wear });
          g.restore();
        }
      })
  };
}
