// The lion of the fair's jungle, as drawings (fair-lion.js). A big soft lion the colour of sand, his mane cut in long locks, seen a
// little from the side. All of them on one sheet, without the game: node cdp.mjs tests/t-fair-lion.mjs with ONLY=sheet
import { piece, ink, line, eye, E, S, C, U } from './cut.js';

const FUR = '#e9bd62',
  FUR2 = '#cf9c45',
  PALE = '#f7e3b4',
  MANE = '#c8713f',
  MANE2 = '#a85a35',
  NOSE = '#8a4a42',
  DARK = '#33262e';
/** one lock of the mane, from (x, y) along `a`, bent a little to one side */
const lock = (x, y, a, l, w, bend = 0) => {
  const at = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
  return S([at(-w, 0), at(0, -w), at(l * 0.55, -w * 0.95 + bend * 0.4), at(l, bend), at(l * 1.04, bend), at(l * 0.55, w * 0.95 + bend * 0.4), at(0, w)]);
};
/** the whole mane round (x, y): `r` how far the locks start, `l` how long they are; `flow`: how far they all blow to the right */
const mane = (g, x, y, r, l, flow = 0) => {
  for (const [n, k, c, turn] of [
    [13, 1, MANE2, 0.1],
    [12, 0.72, MANE, 0.36]
  ]) {
    const locks = [];
    for (let i = 0; i < n; i++) {
      let a = turn + (i / n) * Math.PI * 2;
      const px = x + Math.cos(a) * r,
        py = y + Math.sin(a) * r;
      // (blown: every lock turns towards the right)
      if (flow) a = Math.atan2(Math.sin(a) * (1 - flow * 0.75), Math.cos(a) + flow * 1.5);
      locks.push(lock(px, py, a, l * k * (i % 2 ? 1 : 0.86), 17, 6));
    }
    piece(g, c, U(E(x, y, r + 5, r + 5), ...locks), 0.9);
  }
};
const ear = (g, x, y, a) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  piece(g, FUR, E(0, 0, 15, 16));
  piece(g, '#eeb3a0', E(1, 2, 8, 9), 0.4);
  g.restore();
};
/** his face in the middle of the mane at (x, y), turned by `a`. look: 'shut' 'open' 'glad' 'tight' 'aside'; mouth: '' 'yawn' 'mew' 'puff' 'roar' */
const face = (g, x, y, a, look, mouth = '') => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  ear(g, -34, -37, -0.5);
  ear(g, 38, -36, 0.5);
  const wide = mouth === 'yawn' || mouth === 'roar';
  piece(
    g,
    FUR,
    S(
      wide
        ? [[-46, 0], [-38, -34], [4, -45], [44, -34], [50, 0], [44, 38], [8, 58], [-32, 40]] // prettier-ignore
        : [[-48, 4], [-38, -34], [4, -45], [44, -34], [52, 4], [38, 34], [6, 41], [-32, 34]] // prettier-ignore
    )
  );
  const up = wide ? -9 : 0;
  if (wide) {
    piece(g, '#7c3a44', S([[-15, 9], [10, 3], [37, 9], [38, 32], [11, 50], [-14, 32]]), 0.3); // prettier-ignore
    ink(g, '#ee8fa0', E(12, 36, 14, 9));
  }
  // one soft muzzle, the nose on top of it
  piece(g, PALE, E(12, 12 + up, mouth === 'puff' ? 31 : 25, wide ? 12 : mouth === 'puff' ? 18 : 16), 0.6);
  piece(g, NOSE, S([[1, -2 + up], [13, -5 + up], [25, -2 + up], [19, 8 + up], [13, 10 + up], [7, 8 + up]]), 0.4); // prettier-ignore
  if (mouth === 'mew') ink(g, '#7c3a44', E(13, 19, 4.4, 4.8));
  else if (!wide) line(g, NOSE, 2.6, [[7, 16], [13, 19], [19, 16]]); // prettier-ignore
  for (const s of [-1, 1]) {
    const ex = 10 + s * 25,
      ey = -11 + (wide ? -4 : 0);
    if (look === 'open') eye(g, ex, ey, 5);
    else if (look === 'aside') eye(g, ex - 5, ey + 2, 5);
    else {
      const d = look === 'glad' ? -5 : look === 'tight' ? -3 : 5;
      line(g, DARK, 3.2, [[ex - 8, ey], [ex - 3, ey + d], [ex + 3, ey + d], [ex + 8, ey]]); // prettier-ignore
    }
    ink(g, 'rgba(240,110,120,.34)', E(10 + s * 38, 7, 7, 5));
  }
  g.restore();
};
const tail = (g, pts) => {
  piece(g, FUR2, U(...pts.slice(1).map((p, i) => C(...pts[i], ...p, 6))));
  const [x, y] = pts.at(-1),
    [px, py] = pts.at(-2);
  piece(g, MANE, lock(x, y, Math.atan2(y - py, x - px), 26, 12, 4));
};
const paw = (g, x, y, col = FUR) => {
  piece(g, col, E(x, y, 24, 14));
  for (const d of [3, 12]) line(g, FUR2, 2.4, [[x + d, y - 3], [x + d + 1, y + 7]]); // prettier-ignore
};
/** lying: his long back to the left, his front paws to the right */
const lying = (g, wag) => {
  tail(g, wag ? [[42, 222], [22, 206], [16, 182], [26, 164]] : [[42, 226], [22, 232], [14, 218], [16, 200]]); // prettier-ignore
  piece(g, FUR, S([[28, 250], [24, 204], [56, 168], [120, 160], [190, 168], [226, 206], [222, 250], [120, 256]])); // prettier-ignore
  piece(g, FUR2, S([[40, 250], [38, 212], [66, 194], [98, 206], [106, 250]]), 0.5); // prettier-ignore
  paw(g, 104, 241);
};
/** sitting up; `chest` blown up: 0 .. 1 */
const sitting = (g, chest = 0, lean = 0) => {
  tail(g, [[70, 236], [40, 240], [22, 222], [24, 196]]); // prettier-ignore
  piece(g, FUR, S([[62, 252], [58, 204], [92, 150], [140, 112], [200 + chest * 12, 122], [214 + chest * 24, 184], [204, 252], [130, 256]])); // prettier-ignore
  piece(g, FUR2, S([[66, 252], [64, 214], [90, 192], [124, 206], [134, 252]]), 0.5); // prettier-ignore
  piece(g, PALE, E(180 + chest * 14 + lean, 178, 26 + chest * 12, 38 + chest * 6), 0.4);
  paw(g, 128, 243);
  piece(g, FUR, U(C(172, 190, 172, 240, 15, 14), C(202, 190, 204, 240, 15, 14)));
  paw(g, 180, 243);
  paw(g, 214, 243);
};

/** on his four feet, a stroll: `k` 0 .. 3 which step. His head high, his tail up */
const strolling = (g, k) => {
  const up = [0, 5, 0, 5][k],
    step = [
      [-13, 12, 12, -12],
      [-4, 3, 4, -3],
      [12, -12, -13, 12],
      [4, -3, -4, 3]
    ][k];
  tail(g, k % 2 ? [[58, 172 - up], [32, 160], [22, 134], [34, 112]] : [[58, 172], [30, 166], [16, 142], [22, 116]]); // prettier-ignore
  // (the far legs in the shade)
  for (const [x, d] of [
    [84, step[1]],
    [184, step[3]]
  ]) {
    piece(g, FUR2, C(x, 196 - up, x + d, 236, 14, 11));
    piece(g, FUR2, E(x + d + 6, 244, 18, 11));
  }
  piece(g, FUR, S([[50, 190 - up], [58, 160 - up], [104, 150 - up], [176, 146 - up], [212, 168 - up], [208, 204 - up], [130, 216 - up], [68, 214 - up]])); // prettier-ignore
  for (const [x, d] of [
    [70, step[0]],
    [196, step[2]]
  ]) {
    piece(g, FUR, C(x, 192 - up, x + d, 238, 17, 13));
    paw(g, x + d + 7, 244);
  }
};

export const LION = {
  w: 320,
  h: 280,
  frames: 20,
  does: ['asleep', 'asleep, breathing in', 'lies awake', 'yawns', 'sits', 'takes a breath', 'a tiny mew', 'was that me?', 'a very deep breath', 'roars', 'his mane over his face', 'shakes it', 'shakes it', 'proud', 'strolls', 'strolls', 'strolls', 'strolls', 'a paw to the rope', 'pulls it'], // prettier-ignore
  size: 1.6,
  still: true,
  thing: true,
  critter: true,
  wrap: {},
  res: 2,
  draw(g, f = 0) {
    // (room above for the deepest breath)
    g.translate(0, 18);
    if (f < 2) {
      // (his chin on his paws)
      lying(g, false);
      paw(g, 262, 242);
      mane(g, 208, 174, 44, 34 + f * 6);
      paw(g, 232, 244);
      face(g, 212, 190, 0.1, 'shut');
    } else if (f < 4) {
      lying(g, true);
      paw(g, 262, 242);
      paw(g, 232, 244);
      if (f === 2) {
        mane(g, 204, 158, 46, 42);
        face(g, 210, 160, 0, 'open');
      } else {
        mane(g, 200, 150, 46, 46);
        face(g, 204, 146, -0.3, 'shut', 'yawn');
      }
    } else if (f > 13 && f < 18) {
      const k = f - 14,
        up = k % 2 ? 5 : 0;
      strolling(g, k);
      mane(g, 214, 122 - up, 44, 38);
      face(g, 220, 124 - up, -0.04, 'glad');
    } else if (f > 17) {
      // (at the bell: his near paw up to the rope, and down with it)
      const y = f === 18 ? 60 : 108;
      sitting(g);
      piece(g, FUR, C(206, 172, 262, y, 15, 14));
      mane(g, 184, 100, 42, 38);
      face(g, 190, 102, f === 18 ? -0.14 : 0, f === 18 ? 'open' : 'glad');
      piece(g, FUR, E(264, y, 19, 17));
      for (const d of [-5, 4]) line(g, FUR2, 2.4, [[264 + d, y - 13], [264 + d, y - 4]]); // prettier-ignore
    } else if (f === 10 || f === 11 || f === 12) {
      sitting(g);
      const s = f === 11 ? -1 : f === 12 ? 1 : 0;
      mane(g, 188 + s * 5, 98, 44, 40);
      ear(g, 154 + s * 8, 56, -0.5);
      ear(g, 228 + s * 8, 58, 0.5);
      piece(g, FUR, E(194 + s * 6, 98, 46, 42));
      piece(g, PALE, E(205 + s * 8, 122, 24, 16), 0.6);
      // the locks hang down from his crown, over his eyes
      for (const [x, a, l, c] of [
        [160, 1.95, 62, MANE2],
        [228, 1.2, 62, MANE2],
        [174, 1.75, 62, MANE],
        [216, 1.36, 60, MANE],
        [195, 1.56, 52, MANE]
      ])
        piece(g, c, lock(x, 62, a - s * 0.75, l, 19, 5), 0.8);
      piece(g, NOSE, S([[194 + s * 8, 111], [206 + s * 8, 108], [218 + s * 8, 111], [212 + s * 8, 121], [206 + s * 8, 123], [200 + s * 8, 121]]), 0.4); // prettier-ignore
    } else {
      const [chest, x, y, l, a, look, mouth, flow] = {
        4: [0, 190, 98, 42, 0, 'open', '', 0],
        5: [0.6, 184, 94, 50, -0.12, 'tight', 'puff', 0],
        6: [0, 194, 102, 40, 0.06, 'shut', 'mew', 0],
        7: [0, 188, 104, 38, 0.1, 'aside', '', 0],
        8: [1.2, 178, 92, 60, -0.24, 'tight', 'puff', 0],
        9: [0.4, 200, 96, 68, -0.06, 'tight', 'roar', 1],
        13: [0.5, 188, 94, 44, -0.1, 'glad', '', 0]
      }[f];
      sitting(g, chest);
      mane(g, x, y, 45, l, flow);
      face(g, x + 6, y + 2, a, look, mouth);
      // (a paw before his mouth)
      if (f === 7) {
        piece(g, FUR, C(168, 196, 204, 142, 15, 15));
        paw(g, 208, 136);
      }
    }
    g.translate(0, -18);
  }
};
