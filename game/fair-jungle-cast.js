// Who lives in the fair's jungle, as drawings (fair-jungle.js, fair-doors.js): the small snake who ties himself in a bow, the
// parrot's two faces of his own here (his head tilted, listening; laughing like her sister), and what sticks out of the little door.
// All of them on one sheet, without the game: node cdp.mjs tests/t-fair-jungle-cast.mjs
import { piece, ink, line, eye, E, S, C, U } from './cut.js';
import { ANIMALS2 } from './animals2.js';
import { drawKid, dollLook } from './kids.js';

/* ---------------- the snake ---------------- */
const SN = '#e58f62',
  SN2 = '#f4d08c',
  SN3 = '#cf7850',
  DARK = '#33262e';
/** a smooth line through `pts`, as many small steps */
const through = pts => {
  const out = [],
    at = i => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 8; k++) {
      const t = k / 8,
        f = n =>
          0.5 *
          (2 * b[n] +
            (c[n] - a[n]) * t +
            (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t +
            (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  out.push(at(pts.length - 1));
  return out;
};
/** a length of snake through `pts`, r0 thick where it begins and r1 where it ends, with its pale bands */
const length = (g, pts, r0 = 11, r1 = r0) => {
  const q = through(pts),
    r = i => r0 + ((r1 - r0) * i) / (q.length - 1);
  piece(g, SN, U(...q.slice(1).map((p, i) => C(...q[i], ...p, r(i), r(i + 1)))), 0.9);
  for (let i = 4; i < q.length - 2; i += 6) {
    const [x, y] = q[i],
      a = Math.atan2(q[i + 1][1] - q[i - 1][1], q[i + 1][0] - q[i - 1][0]) + Math.PI / 2,
      l = r(i) - 1.4;
    line(g, SN2, Math.max(2, r(i) * 0.5), [
      [x - Math.cos(a) * l, y - Math.sin(a) * l],
      [x + Math.cos(a) * l, y + Math.sin(a) * l]
    ]);
  }
};
/** his head, its neck at (x, y), looking to the right along `a`; way -1: to the left. look: 'open' | 'shut' (pleased) | 'tight' | 'wide' */
const head = (g, x, y, a = 0, way = 1, look = 'open', tongue = false) => {
  g.save();
  g.translate(x, y);
  g.scale(way, 1);
  g.rotate(a);
  if (tongue) {
    piece(g, '#d8456e', C(34, 7, 48, 9, 1.7), 0.3);
    piece(g, '#d8456e', U(C(48, 9, 55, 5, 1.5), C(48, 9, 55, 13, 1.5)), 0.3);
  }
  piece(
    g,
    SN,
    S([
      [-12, 14],
      [-15, -8],
      [0, -21],
      [18, -19],
      [36, -7],
      [41, 6],
      [30, 15],
      [6, 17]
    ])
  );
  ink(g, SN2, E(-3, -13, 8, 4, -0.5));
  if (look === 'shut')
    line(g, DARK, 2.8, [
      [8, -4],
      [12, -8],
      [17, -8],
      [21, -4]
    ]);
  else if (look === 'tight') {
    line(g, DARK, 2.8, [
      [8, -9],
      [17, -5],
      [8, -1]
    ]);
  } else {
    if (look === 'wide') ink(g, '#fdf6e6', E(14, -6, 8.4, 9));
    eye(g, 14, -6, look === 'wide' ? 4 : 5.2);
  }
  ink(g, SN3, E(35, 1, 1.9, 1.5));
  if (look === 'wide') ink(g, '#8a3d4c', E(28, 9, 4, 3.4));
  else
    line(g, '#8a3d4c', 2.4, [
      [14, 7],
      [21, 10],
      [29, 9],
      [35, 5]
    ]);
  ink(g, 'rgba(240,90,110,.38)', E(3, 5, 6, 3.8));
  g.restore();
};
// one half of the bow: out of the knot, round and back into it; `s` its side, `k` how big
const loop = (g, s, k, dy = 0) => {
  const at = (x, y) => [130 + s * x * k, 96 + y * k + dy];
  length(g, [at(2, 2), at(26, 16), at(56, 24), at(78, 6), at(74, -26), at(50, -34), at(24, -18), at(2, -2)], 10.5);
};
const knot = g => {
  piece(
    g,
    SN,
    S([
      [117, 84],
      [130, 79],
      [143, 84],
      [146, 98],
      [140, 111],
      [128, 114],
      [116, 109],
      [113, 96]
    ])
  );
  line(g, SN2, 5, [
    [121, 86],
    [120, 107]
  ]);
  line(g, SN2, 5, [
    [135, 84],
    [136, 109]
  ]);
};
export const SNAKE = {
  w: 290,
  h: 170,
  frames: 8,
  does: ['lies', 'looks up', 'crosses over', 'a bow, and looks at it', 'proud of it', 'pulls', 'loose', 'dozes'],
  size: 0.8,
  still: true,
  thing: true,
  critter: true,
  res: 2,
  draw(g, f = 0) {
    if (f === 0 || f === 7) {
      length(g, [[16, 158], [40, 154], [66, 140], [92, 142], [112, 156], [138, 157], [160, 143], [184, 141], [200, 148]], 4, 12); // prettier-ignore
      head(g, 206, 147, 0.06, 1, f === 7 ? 'shut' : 'open');
    } else if (f === 1) {
      length(g, [[16, 158], [42, 156], [66, 144], [90, 144], [112, 156], [140, 157], [162, 142], [168, 114], [176, 92]], 4, 12); // prettier-ignore
      head(g, 182, 82, -0.12, 1, 'open', true);
    } else if (f === 2) {
      // (his head goes one way over, his tail the other)
      length(g, [[62, 74], [84, 92], [118, 116], [158, 146], [186, 152], [200, 130], [188, 108], [160, 104]], 4.5, 11); // prettier-ignore
      length(g, [[160, 104], [126, 112], [92, 140], [70, 156], [54, 140], [64, 116], [94, 96], [126, 78], [150, 62]], 11, 12); // prettier-ignore
      head(g, 160, 54, -0.1, 1, 'wide');
    } else if (f === 3 || f === 4) {
      // his tail out of the knot to the left, his neck to the right, and round to have a look at it
      length(
        g,
        [
          [74, 158],
          [92, 156],
          [110, 138],
          [126, 102]
        ],
        4.5,
        10
      );
      length(
        g,
        [
          [134, 102],
          [148, 134],
          [176, 157],
          [218, 156],
          [246, 136],
          [250, 110]
        ],
        10.5,
        12
      );
      loop(g, -1, 1);
      loop(g, 1, 1);
      knot(g);
      if (f === 3) head(g, 250, 94, 0.1, -1, 'open');
      else head(g, 250, 92, -0.24, -1, 'shut');
    } else if (f === 5) {
      length(
        g,
        [
          [40, 156],
          [66, 152],
          [96, 128],
          [124, 102]
        ],
        4.5,
        10
      );
      length(
        g,
        [
          [134, 100],
          [160, 116],
          [186, 128],
          [206, 134]
        ],
        10.5,
        11
      );
      loop(g, -1, 0.52, 2);
      loop(g, 1, 0.52, 2);
      knot(g);
      head(g, 214, 137, 0.16, 1, 'tight');
    } else {
      length(g, [[14, 132], [30, 150], [50, 138], [62, 108], [80, 104], [92, 132], [106, 154], [124, 140], [136, 106], [154, 102], [166, 130], [184, 140], [198, 122]], 4.5, 12); // prettier-ignore
      head(g, 204, 110, -0.1, 1, 'wide');
    }
  }
};

/* ---------------- the parrot: his own three drawings (animals2.js), and here two more ---------------- */
const bird = ANIMALS2.papegaai;
/** his head as it is in his first drawing, cut off at the neck, turned by `a`; laughing: his eye shut, his beak open */
const birdHead = (g, a, laugh) => {
  g.save();
  g.translate(100, 82);
  g.rotate(a);
  g.translate(-100, -82);
  const r = '#D8574F',
    horn = '#F0D6AC';
  const up = laugh ? -0.3 : 0,
    beak = (col, pts, lift, turn) => {
      g.save();
      g.translate(122, 72);
      g.rotate(turn);
      piece(g, col, S(pts.map(([x, y]) => [x - 18, y - 6])), lift);
      g.restore();
    };
  if (laugh) piece(g, '#EE8FA6', E(130, 82, 7, 5.5, 0.5), 0.4);
  beak('#4B3D3D', [[17, 9], [31, 14], [28, 24], [17, 20]], 1, laugh ? 0.75 : 0); // prettier-ignore
  piece(g, r, E(104, 66, 27, 25));
  piece(g, '#FBF7EE', E(113, 68, 14, 12.5), 0.4);
  beak(horn, [[18, -12], [34, -10], [42, 4], [36, 20], [30, 14], [22, 8]], 0.8, up); // prettier-ignore
  if (laugh)
    line(g, DARK, 3, [
      [105, 67],
      [109, 62],
      [115, 62],
      [119, 67]
    ]);
  else eye(g, 112, 65, 4.8);
  ink(g, 'rgba(240,90,110,.4)', E(109, 76, 5.5, 3.6));
  g.restore();
};
export const PARROT = {
  ...bird,
  frames: 6,
  does: [...bird.does, 'listens, his head tilted', 'laughs', 'laughs, bent over'],
  size: 0.8,
  draw(g, f = 0) {
    if (f < 3) return bird.draw(g, f);
    // (his body is his first drawing's, without its head: that part is cut away)
    g.save();
    const y = 84;
    g.beginPath();
    g.rect(-50, y, 400, 400);
    g.clip();
    bird.draw(g, 0);
    g.restore();
    if (f === 3) birdHead(g, 0.42, false);
    else birdHead(g, f === 4 ? -0.3 : 0.1, true);
  }
};

/* ---------------- what sticks out of the little door while she is stuck: her skirt from behind, and her legs ---------------- */
/** a drawing of sister `who` in what she wears, bent over into the door: only her round behind. Frames: her feet on the ground,
 *  then one leg kicking out to the left, to the right, and both */
export const stuckIn = (who, wear) => {
  const o = dollLook(who, wear),
    // (all in one, or in trousers: her own legs, walking)
    plain = !o.boy && !['onesie', 'kerstpak', 'verband'].includes(wear?.dress);
  return {
    w: 200,
    h: 120,
    frames: 4,
    draw(g, f = 0) {
      const top = o.hem - 50;
      g.save();
      g.translate(0, 107 - o.foot);
      if (plain && f)
        for (const s of [-1, 1]) {
          const kick = f === 3 || (f === 1) === s < 0,
            x = 100 + s * (kick ? 44 : 12),
            y = kick ? o.hem + 4 : o.foot - 4;
          piece(g, o.skin, C(100 + s * 13, o.hem - 12, x, y, 8, 7));
          piece(g, o.shoe, E(x + s * (kick ? 8 : 1), y + 1, 11, 9, kick ? s * 0.9 : 0));
          if (kick) piece(g, o.shoe2 || o.shoe, E(x + s * 9, y + 2, 7, 5.5, s * 0.9), 0.3);
        }
      g.beginPath();
      // (without her arms, which are in there already)
      const low = plain && f ? o.hem + 4 : 400;
      g.ellipse(100, top + 24, 33, 24, 0, Math.PI, 0);
      g.lineTo(plain ? 143 : 138, o.hem + 4);
      g.lineTo(plain ? 143 : 138, low);
      g.lineTo(plain ? 57 : 62, low);
      g.lineTo(plain ? 57 : 62, o.hem + 4);
      g.clip();
      drawKid(g, who, { view: 'back', pose: f && !plain ? 'walk' : 'stand', f: plain ? 0 : [0, 4, 10, 4][f], wear });
      g.restore();
    }
  };
};
