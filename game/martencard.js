// The pine marten of the treehouse and what lies in his chest of drawers (marten.js): long and brown, a yellow bib, round ears, a bushy
// tail. On top of the chest he is one drawing (MARTEN); in the drawers he comes in pieces, his head and neck (HEAD), his behind with
// the tail (BEHIND), the tail alone (TAIL), so that he can look out of one drawer while the rest of him is still in another.
import { E, C, S, U, P, piece, ink, line, eye } from './cut.js';

const M = { b: '#7B4E33', b2: '#5F3A26', tip: '#4A2C1E', bib: '#F3D48B', ear: '#EBCFAE', nose: '#3F2B2A' };
/** what follows, turned and scaled about (x, y); k: one scale, or [across, up] */
const at = (g, x, y, a, k, f) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(...(Array.isArray(k) ? k : [k, k]));
  f();
  g.restore();
};

/** his head, facing right, its middle at 0, 0. how: 'look', 'shut', 'wide' (startled) */
function head(g, how = 'look') {
  piece(g, M.b2, E(-15, -21, 10, 11, -0.3), 0.6);
  piece(g, M.b, S([[-32, 2], [-27, -22], [0, -31], [22, -20], [35, -3], [39, 9], [28, 18], [4, 23], [-22, 21]]));
  piece(g, M.b, E(3, -24, 10, 11.5, 0.15), 0.7);
  ink(g, M.ear, E(3.5, -23, 5.6, 7, 0.15));
  piece(g, M.nose, E(37, 5, 5, 4.2), 0.4);
  if (how === 'shut') line(g, '#33262e', 2.6, [[9, -5], [12, -2], [16, -2], [19, -5]]);
  else eye(g, 14, how === 'wide' ? -6 : -4, how === 'wide' ? 6 : 4.8);
  ink(g, 'rgba(240,120,150,.42)', E(7, 9, 6, 4));
}
/** his tail, from 0, 0 along +x, 122 long */
function tail(g) {
  piece(g, M.b2, S([[-8, -8], [22, -20], [58, -30], [94, -26], [122, -4], [96, 20], [60, 27], [22, 17], [-8, 8]]), 0.8);
  ink(g, M.tip, S([[86, -24], [104, -20], [122, -4], [98, 18], [84, 20], [96, -2]]));
}
const legs = (g, c, list) => {
  for (const [x, y, x2, y2] of list) piece(g, c, C(x, y, x2, y2, 10.5, 8.5), 0.6);
};
/** a sock with its foot to the right, its middle at 0, 0 */
function sock(g, c) {
  piece(g, c, U(C(-12, -20, -12, 12, 11), C(-12, 14, 14, 18, 11, 9.5)), 0.8);
  piece(g, '#F4ECDC', g2 => g2.roundRect(-25, -36, 26, 14, 5), 0.4);
}
export const SOCKS = ['#F4A6C4', '#9ED9CF', '#BBA6EA', '#E6B748'];
export const SOCK = i => ({
  w: 80,
  h: 84,
  draw: g => {
    g.save();
    g.translate(42, 46);
    sock(g, SOCKS[i % SOCKS.length]);
    g.restore();
  }
});

/** the tiniest mitten. Not red with white dots: that is the mushroom */
export const MITTEN = {
  w: 90,
  h: 100,
  frames: 1,
  size: 0.16,
  thing: true,
  draw(g) {
    piece(g, '#4FA79C', C(26, 52, 16, 38, 10, 8), 0.6);
    piece(g, '#4FA79C', S([[24, 72], [22, 34], [30, 12], [50, 6], [70, 14], [76, 38], [72, 72]]), 0.8);
    piece(g, '#F4ECDC', q => q.roundRect(20, 68, 56, 22, 9), 0.6);
    ink(g, '#F2C65C', P([[24, 44], [32, 36], [41, 44], [50, 36], [59, 44], [68, 36], [75, 42], [75, 50], [68, 45], [59, 53], [50, 45], [41, 53], [32, 45], [24, 53]]));
  }
};

/** all of him, facing right. Which drawing is which: STAND and so on, below */
export const STAND = 0,
  LOOK = 3,
  CROUCH = 4,
  LEAP = 5,
  SIT = 6,
  SLEEP = 7,
  HATTED = 8,
  SHAKE = 9;
function draw(g, f = 0) {
  g.save();
  g.translate(16, 26);
  if (f === SIT) {
    // up on his hind legs, as martens do to look about
    at(g, 132, 168, Math.PI + 0.12, 0.86, () => tail(g));
    piece(g, M.b, S([[124, 186], [116, 150], [128, 104], [144, 62], [178, 58], [184, 100], [186, 150], [178, 186]]));
    piece(g, M.bib, S([[164, 66], [184, 72], [186, 104], [174, 124], [160, 102]]), 0.5);
    piece(g, M.b, E(158, 182, 25, 11), 0.6);
    piece(g, M.b, C(166, 118, 188, 132, 8.5, 7), 0.7);
    at(g, 168, 38, -0.05, 1.18, () => head(g));
  } else if (f === SLEEP) {
    at(g, 66, 164, Math.PI + 0.1, 0.62, () => tail(g));
    piece(g, M.b, S([[52, 188], [54, 160], [92, 144], [150, 142], [206, 148], [236, 166], [234, 188]]));
    piece(g, M.bib, E(228, 176, 15, 10), 0.5);
    piece(g, M.b, C(200, 184, 262, 186, 9, 8), 0.6);
    at(g, 254, 164, 0.12, 1.12, () => head(g, 'shut'));
  } else if (f === LEAP) {
    at(g, 62, 104, Math.PI + 0.1, 0.58, () => tail(g));
    legs(g, M.b2, [[84, 116, 40, 140], [218, 116, 268, 128]]);
    piece(g, M.b, S([[52, 114], [62, 92], [120, 82], [190, 80], [240, 78], [248, 108], [210, 124], [130, 124], [74, 132]]));
    piece(g, M.bib, E(238, 106, 17, 14, 0.4), 0.5);
    legs(g, M.b, [[92, 120, 50, 150], [220, 116, 276, 140]]);
    at(g, 262, 84, 0.1, 1.12, () => head(g));
  } else {
    const run = f === 1 ? 1 : f === 2 ? -1 : 0,
      low = f === CROUCH ? 22 : 0,
      y = 40 + low;
    at(g, 80, y + 88, Math.PI + (f === LOOK ? 0.75 : f === CROUCH ? -0.05 : 0.35), 0.72, () => tail(g));
    legs(g, M.b2, [[104 - run * 8, y + 98, 110 + run * 18, 172], [206 + run * 6, y + 96, 212 - run * 20, 172]]);
    const arch = f === 2 ? -16 : 0;
    piece(g, M.b, S([[66, y + 92], [74, y + 68], [116, y + 58 + arch], [164, y + 64 + arch], [200, y + 58], [226, y + 34], [252, y + 44], [250, y + 84], [226, y + 108], [180, y + 106 + arch * 0.6], [130, y + 104 + arch * 0.6], [84, y + 112]]));
    const hy = f === LOOK ? 40 : f === CROUCH ? 22 : 0;
    piece(g, M.bib, S([[232, y + 58], [256, y + 62], [252, y + 88], [232, y + 104], [218, y + 92]]), 0.5);
    legs(g, M.b, [[88 + run * 8, y + 100, 94 - run * 20, 174], [224 - run * 6, y + 100, 230 + run * 20, 174]]);
    at(g, 254 + (hy ? 8 : 0), y + 44 + hy, f === LOOK ? 0.42 : f === SHAKE ? 0.3 : 0, 1.12, () => head(g, f === SHAKE || f === HATTED ? 'shut' : 'look'));
    // (a sock has stayed on his head)
    if (f === HATTED) at(g, 240, y + 2, -0.35, 1.15, () => sock(g, SOCKS[0]));
  }
  g.restore();
}
export const MARTEN = {
  w: 350,
  h: 226,
  draw,
  frames: 10,
  still: true,
  size: 0.93,
  does: ['stand', 'run', 'run', 'looks down', 'crouch', 'leap', 'sits up', 'asleep', 'sock on its head', 'shakes it off']
};
/** for the witch's thought bubble: sitting up, on a card that is no wider than he is */
export const SITTING = {
  w: 230,
  h: 226,
  draw(g) {
    g.save();
    g.translate(-2, 0);
    draw(g, SIT);
    g.restore();
  }
};

/** head and neck out of a drawer, facing left, to her. 0 looks, 1 startled, looking down to the right, 2 eyes shut (shakes his
 *  head), 3 looks up */
export const HEAD = f => ({
  w: 190,
  h: 260,
  draw(g) {
    const right = f === 1;
    piece(g, M.b, S([[62, 262], [58, 190], [56, 110], [74, 66], [112, 64], [130, 110], [136, 190], [138, 262]]));
    piece(g, M.bib, S(right ? [[104, 92], [130, 100], [130, 170], [114, 200], [100, 150]] : [[86, 92], [58, 100], [58, 170], [74, 200], [90, 150]]), 0.5);
    at(g, right ? 104 : 86, f === 3 ? 58 : 62, right ? 0.5 : f === 3 ? 0.28 : 0.04, [right ? 1.3 : -1.3, 1.3], () => head(g, f === 2 ? 'shut' : right ? 'wide' : 'look'));
  }
});
/** two paws over the edge of a drawer */
export const PAWS = {
  w: 120,
  h: 44,
  draw(g) {
    for (const x of [32, 88]) {
      piece(g, M.b, E(x, 22, 15, 12), 0.7);
      for (const d of [-5, 4]) line(g, M.b2, 2, [[x + d, 24], [x + d, 31]]);
    }
  }
};
/** head first in a drawer: his back, two kicking feet and the tail in the air */
export const BEHIND = f => ({
  w: 200,
  h: 330,
  draw(g) {
    const k = f ? 14 : -6;
    for (const s of [-1, 1]) {
      const up = s < 0 ? k : 8 - k,
        x = 100 + s * 56;
      piece(g, M.b2, C(100 + s * 26, 176, x - s * 4, 142 - up, 11, 10), 0.6);
      piece(g, M.b2, E(x, 134 - up, 13, 17, s * 0.5), 0.6);
      ink(g, M.ear, E(x + s, 135 - up, 6.5, 9, s * 0.5));
    }
    piece(g, M.b, S([[58, 332], [60, 250], [54, 186], [70, 144], [100, 130], [130, 144], [146, 186], [140, 250], [142, 332]]));
    at(g, 100, 158, -Math.PI / 2 + (f ? 0.2 : -0.24), 1.15, () => tail(g));
  }
});
/** the tail, straight up out of a drawer; its root at the middle of the card's foot, its tip at TIP */
export const TAIL = {
  w: 110,
  h: 190,
  draw: g => at(g, 55, 192, -Math.PI / 2, [1.42, 1.15], () => tail(g))
};
