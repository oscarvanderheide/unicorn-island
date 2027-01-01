// A drink she makes herself at the beach bar (docs/islands/strand-drinks-plan.md): what it is, how it mixes and how it is drawn, large on the
// counter (drinkbar.js) and later small in her hand.
// The measure of a glass: the middle of its foot is (0, 0), up is minus; its rim is at -RIM.
//   drink = { slices: [[red, yellow, blue, white], ...] from the bottom up, fizz: 0..1, straw, umb }
// One fruit is EACH slices of one juice. The blender lets the slices run into each other, so colours really mix, and a short whirl leaves streaks.
import { piece, ink, line, E, C, P, S, U } from './cut.js';

export const EACH = 8,
  FULL = 4 * EACH,
  RIM = 130,
  /** how high one slice is */
  THICK = 3.3,
  FOOT = 7,
  FOAM = '#fcf8f1';
const IN = [50, 40],
  OUT = [57, 45];
/** half the width of the inside at height y (minus is up) */
export const half = y => IN[1] + ((IN[0] - IN[1]) * (-y - FOOT)) / (RIM - FOOT);

/* ---------------- mixing, as with paint: red, yellow and blue, and white makes it paler ---------------- */
const CUBE = {
  '000': [251, 244, 228],
  100: [232, 104, 116],
  '010': [246, 205, 90],
  '001': [116, 158, 220],
  110: [242, 156, 74],
  '011': [140, 194, 112],
  101: [172, 132, 212],
  111: [178, 100, 112]
};
export function colourOf([r, y, b, w]) {
  const top = Math.max(r, y, b),
    all = r + y + b + w || 1,
    strong = top ? Math.min(1, 1.25 * (1 - w / all)) / top : 0,
    q = [r * strong, y * strong, b * strong],
    out = [0, 0, 0];
  for (const key in CUBE) {
    let k = 1;
    for (let i = 0; i < 3; i++) k *= key[i] === '1' ? q[i] : 1 - q[i];
    for (let i = 0; i < 3; i++) out[i] += CUBE[key][i] * k;
  }
  return `rgb(${out.map(Math.round).join()})`;
}
export const fresh = () => ({ slices: [], fizz: 0, straw: null, umb: null });
/** one slice of juice more: 0 melon, 1 pineapple, 2 grapes, 3 coconut. False when it is full */
export function pour(d, kind) {
  if (d.slices.length >= FULL) return false;
  d.slices.push([0, 1, 2, 3].map(i => +(i === kind)));
  return true;
}
/** how unlike its slices still are, 0..1 */
export function unlike(d) {
  let most = 0;
  for (let i = 0; i < 4; i++) {
    const v = d.slices.map(s => s[i]);
    if (v.length) most = Math.max(most, Math.max(...v) - Math.min(...v));
  }
  return most;
}
/** whirled, by `m` (1: nearly all mixed) */
export function mix(d, m) {
  const s = d.slices,
    n = s.length;
  if (n < 2) return;
  const mean = [0, 1, 2, 3].map(i => s.reduce((a, q) => a + q[i], 0) / n),
    near = Math.min(0.45, m * 3);
  for (let i = 0; i < n - 1; i++)
    for (let j = 0; j < 4; j++) {
      const d2 = (s[i + 1][j] - s[i][j]) * near * 0.5;
      s[i][j] += d2;
      s[i + 1][j] -= d2;
    }
  for (const q of s) for (let j = 0; j < 4; j++) q[j] += (mean[j] - q[j]) * Math.min(1, m);
}
/** the height of its surface, and how thick the foam on it is */
export const surface = d => -FOOT - d.slices.length * THICK;
export const foamOf = (d, shut = 0) => (d.slices.length ? Math.max(0, d.fizz - 0.04) * (58 - 20 * shut) : 0);

/* ---------------- drawn ---------------- */
export const straws = ['#e8707a', '#7fa6de', '#6fae7c'],
  umbs = [
    ['#f4a6c4', '#f8dde4'],
    ['#9ed9cf', '#d9eeea'],
    ['#f2c65c', '#fbebc0']
  ];
/** how they stand in the glass: [x, y of the foot, how far it leans, size]. The straw to the left, the umbrella over the right rim: clear of each other */
export const STRAW = [10, -56, -0.15, 0.86],
  UMB = [22, -96, 0.4, 0.86];
/** a straw on its foot (0, 0), its bend to the left */
export function drawStraw(g, i) {
  piece(g, FOAM, U(C(0, 0, 0, -152, 5.5), C(0, -152, -25, -166, 5.5)), 0.5);
  for (let y = 6; y < 146; y += 20) ink(g, straws[i], P([[-5.5, -y], [5.5, -y - 7], [5.5, -y - 16], [-5.5, -y - 9]])); // prettier-ignore
  // (the folds of the bend)
  for (const y of [-144, -149]) line(g, '#d8cfbd', 1.6, [[-5, y], [5, y]]); // prettier-ignore
}
/** a paper umbrella on the foot of its stick (0, 0). `o`: how far it is open, 0..1 and a little over */
export function drawUmb(g, i, o = 1) {
  const [a, b] = umbs[i],
    w = 7 + 35 * o,
    y = -56 - 22 * o,
    at = k => [(w * k) / 2, y + 3 * o * (Math.abs(k) - 1)],
    // the side of it, from the top to rib k: a little round
    rib = k => [w * k * 0.36, -108 + 6 * o, ...at(k)],
    part = (k, l) => q => {
      q.moveTo(0, -114);
      q.quadraticCurveTo(...rib(k));
      const [x0, y0] = at(k),
        [x1, y1] = at(l);
      q.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 7, x1, y1);
      q.quadraticCurveTo(w * l * 0.36, -108 + 6 * o, 0, -114);
    };
  piece(g, '#c79a66', C(0, 0, 0, -117, 2.5), 0.4);
  piece(g, a, U(part(-2, -1), part(-1, 0), part(0, 1), part(1, 2)), 0.7);
  ink(g, b, part(-1, 0));
  ink(g, b, part(1, 2));
  piece(g, '#c79a66', E(0, -115, 3.6, 3.6), 0.3);
}
/** the empty glass: pale paper with a thicker foot */
export function drawGlass(g) {
  piece(g, '#dcebe9', P([[-OUT[0], -RIM], [OUT[0], -RIM], [OUT[1], 0], [-OUT[1], 0]])); // prettier-ignore
  ink(g, '#eef6f3', P([[-IN[0], -RIM], [IN[0], -RIM], [IN[1], -FOOT], [-IN[1], -FOOT]])); // prettier-ignore
}
/** what is in it. o: { lean: how far the glass leans over (what is in it stays level), swirl: how wild it goes round (its middle sinks), t: seconds, shut: the lid is on, paper } */
export function drawJuice(g, d, o = {}) {
  const n = d.slices.length,
    { lean = 0, swirl = 0, t = 0, shut = 0 } = o;
  if (!n) return;
  const slope = Math.tan(Math.max(-0.7, Math.min(0.7, -lean))),
    top = surface(d),
    edge = (y, i, w) => {
      const pts = [];
      for (let x = -56; x <= 56; x += 7)
        pts.push([x, y + x * slope + swirl * 26 * Math.max(0, 1 - (x / 46) ** 2) - swirl * 9 + Math.sin(x * 0.085 + i * 0.5 + t * 7) * w + Math.sin(x * 0.16 - i * 0.31 - t * 4.3) * w * 0.5]);
      return pts;
    },
    foam = foamOf(d, shut);
  g.save();
  g.beginPath();
  P([[-IN[0], -RIM], [IN[0], -RIM], [IN[1], -FOOT], [-IN[1], -FOOT]])(g); // prettier-ignore
  g.clip();
  let last = null;
  for (let i = n - 1; i >= 0; i--) {
    const c = colourOf(d.slices[i]);
    if (c === last) continue;
    last = c;
    // (the surface itself goes up and down less than what whirls inside)
    const pts = edge(top + (n - 1 - i) * THICK, i, i === n - 1 ? 1 + swirl * 3 : 1.2 + swirl * 12);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(-58, 30);
    for (const p of pts) g.lineTo(...p);
    g.lineTo(58, 30);
    g.closePath();
    g.fill();
  }
  // the fizz
  g.fillStyle = 'rgba(255,255,255,.72)';
  for (let i = 0; i < Math.round(d.fizz * 24); i++) {
    const u = (i * 0.618 + 0.3 + t * (0.16 + (i % 5) * 0.05)) % 1,
      y = -FOOT - 4 + (top + FOOT + 8) * u;
    g.beginPath();
    E(Math.sin(i * i * 1.3 + u * 4) * (half(y) - 6), y, 1.7 + (i % 3) * 0.8, 1.7 + (i % 3) * 0.8)(g);
    g.fill();
  }
  if (foam > 1) {
    g.fillStyle = FOAM;
    g.beginPath();
    const low = edge(top + 2, 3, 2 + swirl * 2);
    g.moveTo(...low[0]);
    for (const p of low) g.lineTo(...p);
    for (const p of low.slice().reverse()) g.lineTo(p[0], p[1] - foam - 3);
    g.closePath();
    g.fill();
  }
  if (o.paper) {
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = o.paper;
    g.fillRect(-58, -RIM - 2, 116, RIM + 4);
  }
  g.restore();
}
/** the foam that stands out above the rim, as a build for piece(): null when it does not */
export function head(d, t = 0) {
  const over = foamOf(d) - (RIM + surface(d));
  if (over < 2) return null;
  const up = Math.min(44, over),
    puffs = [];
  for (let i = 0; i < 7; i++) {
    const x = (i - 3) * 17,
      h = up * (1 - (x / 68) ** 2);
    puffs.push(E(x, -RIM - h * 0.55 + Math.sin(t * 2 + i * 1.7) * 0.8, 15 + (i % 2) * 2.5, Math.max(6, h * 0.55 + 6)));
  }
  puffs.push(E(0, -RIM - up * 0.3, 51, up * 0.3 + 5));
  return U(...puffs);
}
/** the whole of it as one drawing for a card; its foot's middle at (FX, FY) */
export const FX = 105,
  FY = 234;
export const drinkCard = d => ({
  w: 200,
  h: 244,
  draw(g) {
    g.save();
    g.translate(FX, FY);
    drawGlass(g);
    for (const [v, [x, y, a, k], f] of [[d.umb, UMB, drawUmb], [d.straw, STRAW, drawStraw]]) // prettier-ignore
      if (v != null) (g.save(), g.translate(x, y), g.rotate(a), g.scale(k, k), f(g, v), g.restore());
    const h = head(d);
    if (h) piece(g, FOAM, h, 0.6);
    if (g.colour) drawJuice(g, d);
    g.restore();
  }
});

/* ---------------- the fruit: each stands on (0, 0) ---------------- */
export const FRUIT = [
  {
    // half a melon
    w: 176, h: 104, at: [88, 94],
    draw(g) {
      const bow = (r, x = 0) => q => (q.moveTo(r, -82), q.arc(x, -82, r, 0, Math.PI), q.closePath());
      piece(g, '#6fa96b', bow(78));
      ink(g, '#dde8b8', bow(69));
      ink(g, '#e8707a', bow(62));
      for (const [x, y] of [[-34, -64], [0, -68], [34, -64], [-18, -44], [18, -44], [0, -30]]) ink(g, '#4b3d3d', E(x, y, 3.2, 5)); // prettier-ignore
    }
  },
  {
    w: 124, h: 212, at: [62, 202],
    draw(g) {
      for (const [x, y, c] of [[-38, -172, '#5e9a63'], [38, -172, '#5e9a63'], [-22, -188, '#7fb573'], [22, -188, '#7fb573'], [0, -192, '#5e9a63']]) // prettier-ignore
        piece(g, c, S([[-10, -118], [x - 4, y + 20], [x, y], [x + 9, y + 22], [10, -118]]), 0.7); // prettier-ignore
      const body = S([[0, -130], [38, -110], [48, -64], [34, -14], [0, 0], [-34, -14], [-48, -64], [-38, -110]]); // prettier-ignore
      piece(g, '#f4cb5c', body);
      if (!g.colour) return;
      g.save();
      g.beginPath();
      body(g);
      g.clip();
      for (let i = -3; i < 8; i++) {
        line(g, '#d9a53e', 3, [[i * 24 - 80, -132], [i * 24 + 10, 2]]); // prettier-ignore
        line(g, '#d9a53e', 3, [[i * 24 - 10, -132], [i * 24 - 100, 2]]); // prettier-ignore
      }
      g.restore();
    }
  },
  {
    w: 136, h: 152, at: [68, 142],
    draw(g) {
      piece(g, '#7a5a3e', C(1, -106, 7, -128, 4), 0.5);
      piece(g, '#7fb573', S([[5, -110], [23, -128], [50, -126], [44, -106], [24, -98]]), 0.6); // prettier-ignore
      [4, 4, 3, 2, 1].forEach((n, r) => {
        for (let i = 0; i < n; i++) piece(g, (i + r) % 2 ? '#7fa6de' : '#6a90cc', E((i - (n - 1) / 2) * 25, -94 + r * 20, 14.5, 14), 0.5);
      });
    }
  },
  {
    // half a coconut, open: white inside
    w: 104, h: 92, at: [52, 82],
    draw(g) {
      piece(g, '#8d6a48', E(0, -36, 41, 36));
      ink(g, '#fcf8f1', E(0, -38, 33, 28.5));
      ink(g, '#e6ddca', E(1, -36, 20, 16));
    }
  }
];
/** what hops into the glass: a piece of each, some 16 round (0, 0) */
export const PIECES = [
  g => {
    const w = (r, y) => q => (q.moveTo(-r, y), q.arc(0, y, r, Math.PI, 0, true), q.closePath());
    piece(g, '#6fa96b', w(19, -8), 0.5);
    ink(g, '#dde8b8', w(16, -8));
    ink(g, '#e8707a', w(13.5, -8));
    for (const x of [-5, 5]) ink(g, '#4b3d3d', E(x, -3, 1.5, 2.3));
  },
  g => {
    piece(g, '#f4cb5c', E(0, 0, 16, 15), 0.5);
    for (let i = 0; i < 8; i++) line(g, '#d9a53e', 1.8, [[Math.cos(i * 0.785) * 7, Math.sin(i * 0.785) * 7], [Math.cos(i * 0.785) * 13, Math.sin(i * 0.785) * 12.5]]); // prettier-ignore
    ink(g, '#fbebb4', E(0, 0, 5, 4.7));
  },
  g => {
    for (const [x, y, c] of [[-8, -6, '#6a90cc'], [8, -6, '#7fa6de'], [0, 7, '#6a90cc']]) piece(g, c, E(x, y, 9.5, 9), 0.4); // prettier-ignore
  },
  g => {
    piece(g, '#8d6a48', S([[-16, -4], [0, -13], [16, -5], [13, 7], [0, 1], [-12, 9]]), 0.5); // prettier-ignore
    ink(g, '#fcf8f1', S([[-12, 6], [-1, -4], [13, 4], [8, 12], [-4, 13]])); // prettier-ignore
  }
];
/** half a coconut, the lid: it sits on the rim, whose middle is (0, 0) */
export function drawLid(g) {
  piece(g, '#8d6a48', S([[-50, 4], [-47, -24], [-23, -43], [0, -47], [23, -43], [47, -24], [50, 4]]), 0.9); // prettier-ignore
  piece(g, '#f4ecdc', C(-49, 3, 49, 3, 5.5), 0.5);
  for (const [x, y] of [[-20, -26], [2, -34], [22, -23]]) line(g, '#6e4a2c', 2.2, [[x - 5, y + 2], [x + 4, y - 2]]); // prettier-ignore
}
