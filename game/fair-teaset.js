// The tea set of the fair's teacups, as flat cut paper (fair-cups.js puts it together and lets it go round). A cup is three cards one
// behind the other: its inside with the tea, whoever sits in it, and its front; the ear is a card of its own that slides round.
// The pot is its body, its lid, and an ear and a spout that slide round in the same way. The dots go round in five drawings: there
// are eight of them round about, so after an eighth of a turn it looks the same again.
import { E, S as SM, C, U, piece, ink } from './cut.js';

const TAU = Math.PI * 2;
export const ROUND = 5; // drawings for an eighth of a turn
/** colours: a cup's side, its dots, its rim, the inside in the shade, the tea */
export const GAY = { rim: '#FFF4E2', tea: '#D99A6C', teaLight: '#E6B184', pot: '#B79BE3', potDark: '#8D72BC', potDots: '#F6E3A8', lid: '#F0C04E', knob: '#E8798F', dish: '#FFF4E2' };
export const PALE = { rim: '#FBFCFE', tea: '#DDE2EA', teaLight: '#E6EAF0', pot: '#F1F3F5', potDark: '#CDD3DD', potDots: '#E2E6ED', lid: '#F8F9FB', knob: '#EDF0F4', dish: '#FBFCFE' };
export const CUPS = [
  ['#E8798F', '#C4576F'],
  ['#7FCABB', '#5BA899'],
  ['#F0C04E', '#CC9C34'],
  ['#86BFE2', '#639CC1']
];
export const PALE_CUP = ['#F1F3F5', '#CDD3DD'];

const within = (g, shape, fn) => {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  fn();
  g.restore();
};
/** dots round a belly: rows of [y, half the width there, size], `f` of ROUND on their way; they hang lower in front */
const dots = (g, col, cx, rows, f) => {
  rows.forEach(([y, half, r], j) => {
    for (let i = 0; i < 8; i++) {
      const a = ((i + (j % 2) / 2 + f / ROUND) / 8) * TAU,
        k = Math.cos(a);
      if (k > 0.12) ink(g, col, E(cx + Math.sin(a) * half, y + (k - 1) * half * 0.12, r * (0.25 + 0.75 * k), r));
    }
  });
};
const half = (rx, ry, n, from) => Array.from({ length: n + 1 }, (_, i) => [Math.cos(from + (i / n) * Math.PI) * rx, Math.sin(from + (i / n) * Math.PI) * ry]);
/** an ear: a strip `w` wide along a round bow */
const bow = (cx, cy, rx, ry, w, from = -0.62, to = 0.62) =>
  U(...Array.from({ length: 12 }, (_, i) => {
    const at = k => (from + ((to - from) * k) / 12) * Math.PI,
      a = at(i),
      b = at(i + 1);
    return C(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry, cx + Math.cos(b) * rx, cy + Math.sin(b) * ry, w);
  }));
const poly = pts => g => pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));

/* ---- a cup: 240 x 176, its rim round (120, 46), 100 wide each way and 25 high ---- */
const X = 120,
  Y = 46,
  RX = 100,
  RY = 25;
export const cupBack = (c, [, dark]) => ({
  w: 240,
  h: 176,
  draw(g) {
    piece(g, c.rim, E(X, Y, RX + 5, RY + 5), 0.5);
    ink(g, dark, E(X, Y + 1, RX - 5, RY - 3));
    within(g, E(X, Y + 1, RX - 5, RY - 3), () => {
      ink(g, c.tea, E(X, Y + 12, RX - 9, RY - 3));
      ink(g, c.teaLight, E(X - 22, Y + 15, 34, 5));
    });
    // (behind the front card: only so that the two hang together)
    piece(g, dark, SM([[X - 88, Y + 14], [X + 88, Y + 14], [X + 60, Y + 84], [X - 60, Y + 84]]), 0.2);
    ink(g, c.tea, E(X, Y + 13, RX - 10, RY - 4));
    ink(g, c.teaLight, E(X - 22, Y + 15, 34, 5));
  }
});
export const cupFront = (c, [col, dark], dot, f) => ({
  w: 240,
  h: 176,
  draw(g) {
    piece(g, c.dish, E(X, 162, 74, 9), 0.5);
    piece(g, dark, E(X, 151, 40, 8), 0.4);
    const lip = half(RX, RY, 22, 0).map(([x, y]) => [X + x, Y + y]),
      // (steep under the rim, and then round in to the foot)
      side = Array.from({ length: 13 }, (_, i) => [40 + 60 * Math.sqrt(1 - ((i / 12) * 0.985) ** 2.6), Y + (i / 12) * 104]),
      belly = [...side.map(([x, y]) => [X - x, y]), ...side.reverse().map(([x, y]) => [X + x, y])],
      body = poly([...lip, ...belly]);
    piece(g, col, body, 0.7);
    within(g, body, () => {
      dots(g, dot, X, [[Y + 47, 92, 9.5], [Y + 78, 72, 8]], f);
    });
    // the front half of the rim, a band of its own
    piece(g, c.rim, poly([...half(RX + 5, RY + 5, 22, 0).map(([x, y]) => [X + x, Y + y]), ...half(RX - 4, RY - 5, 22, 0).reverse().map(([x, y]) => [X + x, Y + y])]), 0.5);
  }
});
/** the ear, its open side to the left */
export const cupEar = col => ({
  w: 74,
  h: 84,
  draw(g) {
    piece(g, col, bow(24, 42, 34, 28, 7.5), 0.6);
  }
});

/* ---- the pot: 260 x 236, 104 wide each way at its belly ---- */
const PX = 130;
export const potBody = (c, f) => ({
  w: 260,
  h: 236,
  draw(g) {
    piece(g, c.potDark, E(PX, 221, 60, 11), 0.5);
    const body = SM([[PX - 52, 26], [PX + 52, 26], [PX + 88, 66], [PX + 104, 118], [PX + 90, 176], [PX + 54, 214], [PX, 221], [PX - 54, 214], [PX - 90, 176], [PX - 104, 118], [PX - 88, 66]]);
    piece(g, c.pot, body, 0.8);
    within(g, body, () => dots(g, c.potDots, PX, [[82, 90, 11], [124, 102, 12.5], [168, 92, 11]], f));
    // its opening, for when the lid is off
    piece(g, c.rim, E(PX, 30, 58, 14), 0.5);
    ink(g, c.potDark, E(PX, 30, 49, 9));
  }
});
export const potLid = c => ({
  w: 132,
  h: 76,
  draw(g) {
    piece(g, c.lid, SM([[8, 60], [26, 38], [66, 26], [106, 38], [124, 60], [66, 71]]), 0.6);
    piece(g, c.knob, E(66, 19, 14, 14), 0.6);
  }
});
export const potEar = c => ({
  w: 92,
  h: 132,
  draw(g) {
    piece(g, c.pot, bow(30, 66, 46, 48, 10), 0.7);
  }
});
/** the spout, to the right and up */
export const potSpout = c => ({
  w: 112,
  h: 128,
  draw(g) {
    piece(g, c.pot, SM([[4, 62], [34, 58], [52, 34], [64, 12], [100, 18], [90, 44], [70, 86], [36, 112], [4, 118]]), 0.7);
    piece(g, c.rim, C(64, 13, 99, 19, 6), 0.4);
  }
});
