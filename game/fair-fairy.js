// The fairy of the fair (docs/islands/regenboog-fair-plan.md, steps 7, 13 and 14).
//   square   nobody. Two things stand under white covers left and right of the town hall's steps, like statues still to be
//            unveiled: one has her sister's shape, the other the unicorn's. She wanders about; after half a minute one of them stirs,
//            and now and then again. A tap on either: she takes hold of the cover, and only then the fairy comes, running, to stop
//            her. No, no! She fetches two folding screens of white card from behind the covers and folds them out before the two. Then
//            she shows her roll of wrapping paper (a present!) and holds out its end; the girl pulls it, by a finger. One small piece comes
//            off, and there is only the bare tube. She looks through it, and thinks of a full roll. The workshop's gate stands open from
//            then on: nobody points at it (fair-street.js)
//   asked    she stays by the screens with the empty tube: peers through it, toots on it. A tap: it is stuck on her nose, she pulls, and a
//            hiccup shoots it off; then she thinks of the full roll again
//   small    she stands out on the street with both arms out, where one sees her from the workshop's gate. The girl brings her the small
//            roll; only then it goes on: she hugs it (fair.parts.rollTaken), both go to their places, two waves of the wand, black, eyes, and
//            the surprise: scissors and paper in the dark, lamp after lamp comes on, the clock wakes, colour, and all of them come with the parcels
//            (docs/islands/regenboog-surprise.md)
//   party    her sister and her unicorn, each wrapped up tight in the girl's own paper: you see who it is, and nothing of them
//            sticks out (tests/t-fair-wrap.mjs measures that). Seen from close by. Any tap tears at
//            the nearest one, and whoever is in it goes on by itself. Then the hug, in turns, and one
//            thought: the star. They ask her: she holds out her empty hands, no idea. Then the boat, and she has never known
//            less about anything: hands behind her back, whistling, off on tiptoe, till a hiccup gives her away
//   ribbon   (together again) she stays there, whistling, and says nothing. Nothing points the way: they look round by themselves
// Now and then she has the hiccups. After the surprise a tap on her gives her one, and it is catching. While they look for the boat
// she then goes on knowing nothing; from the third tap on she leans towards the garden's gate for a moment, the only hint there is.
// Everything is read from the step (fair.at()), so any of it looks right in a save opened there.
import { E, S as SM, C, U, P, piece, ink, line, eye } from './cut.js';
import { FIGS, babyPose } from './figures.js';
import { THREE, card, paper, whiteEdge } from './kit.js';
import { drawKid } from './kids.js';
import { drawPrints, SAMPLE } from './paperworks.js';
import { STAR } from './loststar.js';
import { bubbleOver, bubbleOverTwo, thought, THOUGHTS } from './bubble.js';
import { come, mine, run } from './sister.js';
import { ARCH, COVERS, SPOTS, LINES } from './fair.js';
import { darkness } from './fair-dark.js';

const SCRAP = '#F6C445',
  SCRAP2 = '#E0567F',
  VIOLET = '#8A5FD0';

/* ---------------- her drawings ---------------- */
const star = (x, y, r, a = 0.35) =>
  SM(
    Array.from({ length: 10 }, (_, i) => {
      const t = -Math.PI / 2 + (i * Math.PI) / 5 + a,
        q = i % 2 ? r * 0.5 : r;
      return [x + Math.cos(t) * q, y + Math.sin(t) * q];
    })
  );
/** gay wrapping paper: `shape`, with dots all over `box` (x0, y0, x1, y1) */
const dotted = (g, shape, [x0, y0, x1, y1], step = 30, r = 6) => {
  piece(g, SCRAP, shape, 0.8);
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  for (let y = y0, j = 0; y < y1; y += step * 0.8, j++)
    for (let x = x0 + (j % 2 ? step / 2 : 0); x < x1; x += step) ink(g, SCRAP2, E(x, y, r, r));
  g.restore();
};
const CARD = '#C99F6E',
  HOLE = '#7d5836';
/** the cardboard tube from (x, y) to (u, v), `r` thick; you look a little into its far end */
const drawTube = (g, x, y, u, v, r) => {
  const a = Math.atan2(v - y, u - x),
    [nx, ny] = [-Math.sin(a) * r, Math.cos(a) * r];
  piece(g, CARD, P([[x + nx, y + ny], [u + nx, v + ny], [u - nx, v - ny], [x - nx, y - ny]]), 0.7);
  piece(g, CARD, E(x, y, r * 0.42, r, a), 0.2);
  piece(g, HOLE, E(u, v, r * 0.45, r * 0.96, a), 0.3);
};
/* a pose: her two hands (left, right as we see her), the wand's lean in the right one (null: it sticks in her hair), where she looks,
   her mouth, how she leans, her boots. `back`: that arm goes behind her */
const POSES = {
  stand: { l: [62, 178], r: [170, 128], wand: 0.5, look: [3, 1], mouth: 'smile' },
  oops: { l: [48, 120], r: [176, 112], wand: 0.9, look: 'wide', mouth: 'o', lean: -0.2, legs: [-14, 14] },
  // hands behind her back, looking the other way: who, me?
  innocent: { l: [78, 186], r: [146, 186], back: true, look: [-5, -7], mouth: 'whistle' },
  // the roll upright in both arms, its paper's end to the right; and what is left of it
  roll: { l: [160, 176], r: [184, 128], look: [7, 1], mouth: 'laugh', front: true, has: 'roll' },
  bare: { l: [160, 176], r: [184, 128], look: 'wide', mouth: 'o', front: true, has: 'bare' },
  // nothing in it? Shaken upside down; looked through; tooted on
  shake: { l: [52, 176], r: [186, 132], look: [8, 2], mouth: 'sad', has: 'shake' },
  peer: { l: [56, 172], r: [176, 104], look: [7, 0], mouth: 'smile', has: 'peer' },
  toot: { l: [150, 118], r: [178, 112], look: 'shut', mouth: 'o', front: true, lean: -0.1, has: 'toot' },
  // stuck on her nose
  nose: { l: [36, 132], r: [186, 150], look: 'wide', mouth: 'o', open: true, has: 'nose' },
  tug1: { l: [164, 108], r: [188, 104], look: 'shut', mouth: 'grit', front: true, lean: -0.1, has: 'nose' },
  tug2: { l: [168, 108], r: [192, 104], look: 'shut', mouth: 'grit', front: true, lean: -0.24, legs: [6, 26], has: 'nose' },
  arms: { l: [34, 112], r: [190, 112], look: [0, 0], mouth: 'laugh' },
  // no further: both arms wide before what nobody may see
  stop: { l: [30, 134], r: [194, 134], look: 'wide', mouth: 'o', open: true, legs: [-10, 10] },
  hug: { l: [150, 162], r: [172, 156], look: 'shut', mouth: 'smile', lean: 0.12, front: true },
  up: { l: [58, 172], r: [160, 88], wand: 0.15, look: [2, -5], mouth: 'smile' },
  swish: { l: [54, 160], r: [186, 158], wand: 1.8, look: [6, 3], mouth: 'o', lean: 0.08 },
  // empty hands held out: no idea
  dunno: { l: [32, 146], r: [192, 146], look: [0, -7], mouth: 'sad', open: true },
  // innocent, but with one look at whoever asked
  peek: { l: [78, 186], r: [146, 186], back: true, look: [8, 1], mouth: 'whistle' },
  // it nearly slipped out: both hands before her mouth
  hush: { l: [102, 117], r: [127, 117], look: 'wide', mouth: 'o', front: true },
  cheer: { l: [44, 92], r: [180, 92], wand: 0.4, look: 'shut', mouth: 'laugh' },
  run1: { l: [66, 160], r: [168, 138], wand: 0.9, look: [6, 0], mouth: 'smile', lean: 0.12, legs: [-20, 18], kick: 1 },
  run2: { l: [56, 172], r: [172, 122], wand: 0.6, look: [6, 0], mouth: 'smile', lean: 0.12, legs: [6, -6], kick: 0 },
  // she sees her own boots
  boots: { l: [52, 152], r: [174, 150], wand: 1.2, look: [0, 9], mouth: 'o' }
};
const NAMES = Object.keys(POSES),
  N = NAMES.length;
/** the drawing of a pose; `pink`: her boots have their colour back */
export const fairyPose = (name, pink = false) => NAMES.indexOf(name) + (pink ? N : 0);
function drawFairy(g, f) {
  const o = POSES[NAMES[f % N]],
    skin = '#EDC3A0',
    hair = '#E58A4E',
    dress = '#8FD0C2',
    boot = f >= N ? '#EF5F86' : '#F4F1EC',
    legs = o.legs || [0, 0],
    X = 112;
  const arm = (x, y, [hx, hy]) => {
    piece(g, skin, C(x, y, hx, hy, 8, 7));
    piece(g, skin, E(hx, hy, 9, 9), 0.4);
  };
  const wandAt = (x, y, a, long = 50) => {
    const ex = x + Math.sin(a) * long,
      ey = y - Math.cos(a) * long;
    piece(g, '#B98F68', C(x - Math.sin(a) * 10, y + Math.cos(a) * 10, ex, ey, 3.6));
    piece(g, '#F2CA62', star(ex, ey, 24, a));
    eye(g, ex - 5, ey - 1, 3);
    eye(g, ex + 6, ey - 1, 3);
    line(g, '#8A5A2A', 2, [
      [ex - 3, ey + 6],
      [ex + 1, ey + 8],
      [ex + 5, ey + 6]
    ]);
  };
  g.save();
  g.translate(38, 8);
  // (she leans about her boots)
  g.save();
  g.translate(X, 246);
  g.rotate(o.lean || 0);
  g.translate(-X, -246);
  for (const s of [-1, 1])
    piece(
      g,
      '#E9DDF6',
      SM(
        [
          [18, 150],
          [50, 112],
          [80, 116],
          [74, 146],
          [40, 164]
        ].map(([x, y]) => [X + s * x, y])
      )
    );
  g.restore();
  // her legs, and boots a few sizes too big
  for (const [i, s] of [-1, 1].entries()) {
    const bx = X + s * 17 + legs[i],
      up = o.kick !== undefined && o.kick === i ? 12 : 0;
    piece(g, skin, C(X + s * 13, 204, bx, 224 - up, 7));
    piece(
      g,
      boot,
      SM([
        [bx - 15, 216 - up],
        [bx + 14, 216 - up],
        [bx + 16, 232 - up],
        [bx + 26, 240 - up],
        [bx + 24, 251 - up],
        [bx - 17, 251 - up]
      ])
    );
    ink(g, f >= N ? '#C93F68' : '#D3CDC4', P([
      [bx - 17, 245 - up],
      [bx + 26, 245 - up],
      [bx + 26, 252 - up],
      [bx - 17, 252 - up]
    ]));
  }
  g.translate(X, 246);
  g.rotate(o.lean || 0);
  g.translate(-X, -246);
  if (o.back) {
    arm(90, 150, o.l);
    arm(134, 150, o.r);
  }
  piece(
    g,
    dress,
    SM([
      [92, 132],
      [132, 132],
      [146, 178],
      [166, 212],
      [112, 224],
      [58, 212],
      [78, 178]
    ])
  );
  for (const [x, y] of [
    [88, 196],
    [112, 206],
    [138, 194],
    [100, 174],
    [126, 170]
  ])
    ink(g, '#FFF6EA', E(x, y, 5.5, 5.5));
  if (!o.back && !o.front) {
    arm(88, 148, o.l);
    arm(136, 148, o.r);
  }
  // the wand, when she needs both hands: in her hair
  if (o.wand === undefined && !o.back) wandAt(150, 52, 0.55, 40);
  piece(g, hair, U(E(X, 74, 56, 52), E(74, 30, 20, 18), E(150, 30, 20, 18)));
  piece(g, skin, E(X, 88, 45, 41), 0.5);
  piece(
    g,
    hair,
    SM([
      [66, 82],
      [70, 44],
      [112, 30],
      [154, 44],
      [158, 82],
      [140, 62],
      [112, 58],
      [92, 72]
    ]),
    0.4
  );
  for (const s of [-1, 1]) {
    const x = X + s * 18;
    if (o.look === 'shut')
      line(g, '#4B3D3D', 4, [
        [x - 9, 90],
        [x - 4, 85],
        [x + 4, 85],
        [x + 9, 90]
      ]);
    else {
      const wide = o.look === 'wide',
        [dx, dy] = wide ? [0, 0] : o.look;
      ink(g, '#fff', E(x, 88, wide ? 14 : 12, wide ? 15 : 13));
      eye(g, x + dx * 0.8, 88 + dy * 0.8, wide ? 5 : 6.6);
    }
    ink(g, 'rgba(240,120,150,.45)', E(X + s * 34, 106, 9, 6));
  }
  const red = '#B4505A';
  if (o.mouth === 'o') piece(g, red, E(114, 114, 8, 9), 0.2);
  else if (o.mouth === 'whistle') piece(g, red, E(106, 112, 4.6, 5), 0.2);
  else if (o.mouth === 'laugh')
    piece(
      g,
      red,
      SM([
        [96, 106],
        [114, 108],
        [132, 106],
        [126, 122],
        [114, 126],
        [102, 122]
      ]),
      0.2
    );
  else if (o.mouth === 'grit')
    line(g, red, 4, [
      [101, 113],
      [107, 109],
      [113, 113],
      [119, 109],
      [126, 113]
    ]);
  else {
    const up = o.mouth === 'sad' ? -1 : 1;
    line(g, red, 4, [
      [101, 111 - 2 * up],
      [108, 112 + 3 * up],
      [118, 112 + 3 * up],
      [125, 111 - 2 * up]
    ]);
  }
  if (o.has === 'roll') {
    piece(g, CARD, C(186, 88, 186, 206, 9, 9));
    dotted(g, P([[166, 98], [206, 98], [206, 196], [166, 196]]), [172, 108, 212, 204], 24, 5.5);
  } else if (o.has === 'bare') {
    piece(g, CARD, P([[176, 92], [196, 92], [196, 206], [176, 206]]), 0.7);
    piece(g, HOLE, E(186, 92, 10, 5), 0.3);
  } else if (o.has === 'shake') {
    drawTube(g, 172, 100, 206, 178, 15);
    piece(g, skin, E(186, 134, 10, 9), 0.4);
  } else if (o.has === 'peer') {
    drawTube(g, 142, 88, 230, 78, 16);
    piece(g, skin, E(178, 100, 10, 9), 0.4);
  } else if (o.has === 'toot') drawTube(g, 126, 113, 224, 92, 13);
  else if (o.has === 'nose') drawTube(g, 116, 99, 218, 93, 12);
  if (o.front) {
    arm(88, 148, o.l);
    arm(136, 148, o.r);
  }
  if (o.wand !== undefined) wandAt(o.r[0], o.r[1], o.wand);
  // (open hands: flat, the thumb up)
  if (o.open)
    for (const [[x, y], s] of [[o.l, -1], [o.r, 1]]) piece(g, skin, U(E(x + s * 7, y - 2, 14, 7, s * -0.2), C(x + s * 2, y - 4, x - s * 1, y - 16, 4)), 0.4);
  g.restore();
}
/** the fairy: two buns, wings too small for her, boots too big, a star with a face of its own on her wand. She draws a little
 *  smaller than the younger girl */
// (`wrap`: in somebody's paper she hiccups herself free, fair-wrap.js)
export const FAIRY = { w: 300, h: 268, size: 1.05, frames: 2 * N, still: true, person: true, draw: drawFairy, wrap: { out: 'hiccup' } };

/** what comes off the roll: its end out a little .. as far as it goes, and then loose, a scrap. From the left edge on */
const OUT = 6,
  PX = 0.0039; // (a step of the world in one dot of her drawing)
export const STRIP = {
  w: 150,
  h: 110,
  size: 110 * PX,
  frames: OUT + 1,
  still: true,
  thing: true,
  draw(g, f) {
    const x = 10 + 22 + (Math.min(f, OUT - 1) / (OUT - 1)) * 88,
      a = f === OUT ? [[10, 10], [18, 26], [9, 42], [17, 60], [8, 78], [12, 98]] : [[10, 10], [10, 98]];
    dotted(g, P([...a, [x, 96], [x + 6, 74], [x - 3, 54], [x + 6, 34], [x, 12]]), [22, 22, 150, 104], 24, 5.5);
  }
};
/** the tube by itself, as it flies */
export const TUBE = { w: 130, h: 50, size: 50 * PX, frames: 1, thing: true, draw: g => drawTube(g, 18, 25, 108, 25, 14) };

/* ---------------- the two white covers ---------------- */
const PAD = 26; // the room round a drawing for what lies over it
/** a white cover over somebody who stands still: thin cloth, so you see at once who it is. In the measure of their own drawing `F`; `who(g)` draws them.
 *    skirt   what hangs to the ground, from its lower left corner round to the lower right one; behind: what is behind it (a tail)
 *    head    lies over it (and over a ponytail, `tail`), all of it one piece of cloth; `s`: how far that is pushed aside
 *    folds   [from x, y, to x at the hem, how wide]; creases: lines on the head; foot: how low it hangs
 *  Frames: still, the two ways it stirs, and the hem lifted on the right, so far that feet are to be seen */
const cover = (F, who, { skirt, behind, head, tail, folds, creases, foot }) => ({
  w: F.w + 2 * PAD,
  h: F.h + PAD + 6,
  size: (F.size * (F.h + PAD + 6)) / F.h,
  frames: 4,
  still: true,
  thing: true,
  draw(g, f) {
    const s = [0, -5, 5, 0][f],
      [x0, x1] = [skirt[0][0], skirt.at(-1)[0]],
      // (the hem: soft waves, and as high as it is lifted)
      hem = up =>
        Array.from({ length: 13 }, (_, i) => {
          const x = x1 + ((x0 - x1) * i) / 12,
            k = Math.max(0, Math.min(1, ((x - x0) / (x1 - x0) - 0.36) / 0.24));
          return [x + up * k * 8, foot + (i % 2 ? -7 : 3) - up * 42 * k * k * (3 - 2 * k)];
        }),
      shape = up => U(...behind, SM([...skirt, ...hem(up)])),
      cloth = '#FFFFFF',
      crease = (a, b) => {
        line(g, 'rgba(104,112,168,.55)', 3.4, [a, b]);
      };
    g.save();
    g.translate(PAD, PAD);
    if (f === 3) {
      piece(g, '#5d5674', shape(0), 0.4);
      if (g.colour) {
        g.save();
        g.beginPath();
        P([[x0, foot - 60], [x1 + 30, foot - 60], [x1 + 30, foot + 12], [x0, foot + 12]])(g);
        g.clip();
        who(g);
        g.restore();
      }
    }
    const low = shape(f === 3 ? 1 : 0);
    piece(g, cloth, low);
    if (g.colour) {
      g.save();
      g.beginPath();
      low(g);
      g.clip();
      for (const [x, y, to, w] of folds)
        ink(g, 'rgba(104,112,168,.42)', SM([[x, y], [(x + to) / 2 + w * 0.7, (y + foot) / 2], [to + w, foot + 10], [to - w, foot + 10], [(x + to) / 2 - w * 0.2, (y + foot) / 2]]));
      g.restore();
    }
    g.translate(s, 0);
    if (tail) piece(g, cloth, tail, 1.2);
    piece(g, cloth, U(...head), 1.4);
    if (g.colour) for (const [a, b] of creases) crease(a, b);
    g.restore();
  }
});
export const unicornCover = () =>
  cover(FIGS.baby, g => FIGS.baby.draw(g, 0), {
    skirt: [[26, 194], [30, 150], [36, 112], [56, 92], [98, 86], [140, 90], [172, 112], [184, 150], [190, 194]],
    // (its tail)
    behind: [SM([[64, 152], [34, 176], [10, 176], [0, 150], [4, 122], [22, 98], [46, 90], [66, 104]])],
    // the head, the ear, and the horn: a cone of its own
    head: [
      SM([[150, 44], [178, 42], [201, 58], [210, 81], [225, 99], [225, 122], [208, 137], [178, 142], [144, 140], [116, 128], [102, 106], [103, 75], [122, 52]]),
      SM([[122, 66], [128, 32], [141, 12], [156, 32], [164, 62]]),
      P([[152, 60], [176, -12], [187, -12], [196, 62]])
    ],
    folds: [[50, 112, 42, 8], [78, 104, 74, 9], [104, 118, 106, 9], [136, 138, 138, 8], [164, 138, 170, 8]],
    creases: [[[181, 0], [178, 40]], [[141, 28], [142, 52]], [[118, 84], [134, 100]], [[200, 122], [184, 128]]],
    foot: 194
  });
export const sisterCover = who => {
  const F = FIGS[who],
    d = who === 'anna' ? 3 : 0,
    tail = who === 'anna' ? 122 : 142,
    foot = F.h - 5;
  return cover(F, g => drawKid(g, who, { view: 'front', pose: 'stand', f: 0, wear: {} }), {
    // her shoulders and her arms, and wide to the ground
    skirt: [[40, foot], [44, foot - 46], [54, 170], [70, 134 + d], [100, 126 + d], [130, 134 + d], [146, 170], [156, foot - 46], [160, foot]],
    behind: [],
    // her round head, and behind it her ponytail
    head: [SM([[100, 28 + d], [131, 33 + d], [152, 58 + d], [156, 92 + d], [146, 122 + d], [122, 140 + d], [78, 140 + d], [54, 122 + d], [45, 92 + d], [49, 58 + d], [69, 33 + d]])],
    tail: SM([[84, 44], [60, 30], [34, 38], [16, 66], [14, tail - 26], [0, tail + 6], [22, tail + 14], [42, tail + 2], [46, tail - 34], [62, 76]]),
    folds: [[70, 150, 58, 8], [92, 146, 88, 9], [114, 148, 116, 9], [136, 156, 144, 8]],
    creases: [[[42, 50], [28, 70]], [[32, tail - 34], [18, tail - 4]], [[112, 40 + d], [128, 54 + d]], [[126, 126 + d], [140, 112 + d]]],
    foot
  });
};

/** her thought in the white fair, cream on cream: the same cloud with a lilac rim round it */
const rimmed = (spec, size, flip) => {
  const t = thought(spec, 0, size, flip),
    X = flip ? 140 : 160;
  return {
    ...t,
    draw(g) {
      piece(
        g,
        '#9C8CCB',
        U(
          E(X, 108, 115, 86),
          E(X - 70, 118, 59, 53),
          E(X + 74, 116, 57, 53),
          E(X - 34, 58, 61, 51),
          E(X + 36, 56, 63, 51),
          E(X, 160, 71, 47),
          ...[[58, 204, 21], [36, 232, 16], [20, 252, 11]].map(([x, y, q]) => E(flip ? 300 - x : x, y, q, q))
        )
      );
      t.draw(g);
    }
  };
};
/** what she thinks of: a big parcel, all in gay paper, with a bow */
/** and what she needs for it: a full roll, its end hanging out */
export const ROLL = {
  w: 190,
  h: 150,
  size: 0.8,
  frames: 1,
  draw(g) {
    dotted(g, SM([[96, 70], [160, 70], [164, 118], [150, 138], [134, 126], [116, 140], [98, 126]]), [104, 84, 180, 150], 26, 6);
    dotted(g, U(P([[40, 22], [150, 22], [150, 100], [40, 100]]), E(150, 61, 17, 39)), [50, 30, 180, 104], 28, 6.5);
    piece(g, SCRAP, E(40, 61, 20, 39), 0.5);
    ink(g, '#D9A52F', E(40, 61, 14, 29));
    ink(g, SCRAP, E(40, 61, 11, 23));
    piece(g, CARD, E(40, 61, 8, 15), 0.3);
    ink(g, HOLE, E(40, 61, 4.5, 10));
  }
};
export const PARCEL = {
  w: 170,
  h: 160,
  size: 0.8,
  frames: 1,
  draw(g) {
    piece(
      g,
      SCRAP,
      P([
        [22, 52],
        [148, 52],
        [148, 148],
        [22, 148]
      ])
    );
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 4; x++)
        if (Math.abs(38 + x * 32 + (y % 2) * 8 - 85) > 16)
          ink(g, SCRAP2, E(38 + x * 32 + (y % 2) * 8 - 4, 70 + y * 30, 6.5, 6.5));
    piece(
      g,
      VIOLET,
      P([
        [76, 52],
        [94, 52],
        [94, 148],
        [76, 148]
      ]),
      0.4
    );
    piece(g, VIOLET, U(E(60, 36, 24, 15, 0.35), E(110, 36, 24, 15, -0.35)), 0.8);
    piece(g, '#6E46B4', E(85, 44, 11, 11), 0.6);
  }
};

/* ---------------- the two parcels ---------------- */
/** somebody wrapped up tight in the girl's own paper (`list`: the prints), limb by limb, as only a fairy wraps: you see at once who it is, and
 *  nothing of them sticks out. All in the measure of their own drawing, `F`; `who(g)` draws them.
 *    parts   the paper, back to front, each a little larger than what is in it: [shape, its creases]
 *    band    the ribbon round the middle, over the part it is on: [part, shape]; bow: where it is tied, and how large
 *    ties    small bows, round a ponytail or a tail
 *    hole    where a face looks out after the first tear; rim: the ragged edge after the second, from the left to the right */
const bundle = (F, who, { parts, band, bow, ties, hole, rim }, list, base = '#FBF8F0') => ({
  w: F.w + 2 * PAD,
  h: F.h + PAD + 6,
  size: (F.size * (F.h + PAD + 6)) / F.h,
  frames: 3,
  still: true,
  thing: true,
  draw(g, f) {
    const paper = () =>
      parts.forEach(([shape, creases], i) => {
        piece(g, base, shape, 0.8);
        if (!g.colour) return;
        g.save();
        g.beginPath();
        shape(g);
        g.clip();
        // (large: from the other side of the square they are still her prints. Every part was wrapped apart, so they do not run on)
        drawPrints(g, list, -60 - i * 47, -70 - i * 31, F.w + 460, F.h + 420, (PRINTS * F.h) / F.size);
        for (const [a, b] of creases) {
          line(g, 'rgba(140,130,165,.42)', 2.6, [a, b]);
          line(g, 'rgba(255,255,255,.7)', 1.6, [[a[0] + 2, a[1] + 1.4], [b[0] + 2, b[1] + 1.4]]);
        }
        if (band && band[0] === i && !f) {
          piece(g, VIOLET, band[1], 0.4);
        }
        g.restore();
      });
    g.save();
    g.translate(PAD, PAD);
    if (f < 2) {
      paper();
      if (f) {
        const [hx, hy, hr] = hole,
          rag = P(
            Array.from({ length: 18 }, (_, i) => {
              const a = (i / 18) * Math.PI * 2,
                r = hr * (i % 2 ? 1.1 : 0.9);
              return [hx + Math.cos(a) * r, hy + Math.sin(a) * r];
            })
          );
        ink(g, '#6b5a7a', rag);
        if (g.colour) {
          g.save();
          g.beginPath();
          rag(g);
          g.clip();
          who(g);
          g.restore();
        }
        // (the paper curls back from the hole)
        for (const [a, l] of [[-2.5, 20], [-0.9, 23], [0.5, 19], [2.2, 20]]) {
          const c = Math.cos(a),
            q = Math.sin(a),
            px = hx + c * hr * 0.98,
            py = hy + q * hr * 0.98;
          piece(g, '#ECE6F2', P([[px - q * 9, py + c * 9], [px + c * l, py + q * l], [px + q * 9, py - c * 9]]), 0.6);
        }
      }
      for (const [bx, by, k] of [...ties, bow]) {
      for (const s of [-1, 1]) {
        piece(g, VIOLET, SM([[bx, by + 1], [bx + s * 12 * k, by + 18 * k], [bx + s * 22 * k, by + 42 * k], [bx + s * 34 * k, by + 34 * k], [bx + s * 21 * k, by + 12 * k]]), 0.7);
        piece(g, VIOLET, E(bx + s * 27 * k, by - 4 * k, 27 * k, 16 * k, -s * 0.38), 0.9);
        ink(g, '#6E46B4', E(bx + s * 28 * k, by - 3 * k, 14 * k, 6.5 * k, -s * 0.38));
      }
      piece(g, '#A07BE0', E(bx, by, 11 * k, 10 * k), 0.8);
      }
    } else {
      who(g);
      // (torn off down to `rim`: what is under it is still in its paper)
      const [[x0, y0], [x1, y1]] = rim,
        n = 10,
        edge = Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n + (i % 2 ? 9 : -6)]);
      g.save();
      g.beginPath();
      P([...edge, [x1, F.h + 6], [x0, F.h + 6]])(g);
      g.clip();
      paper();
      g.restore();
    }
    g.restore();
  }
});
const PRINTS = 1.4; // how many steps wide her sheet is laid out over them
export const unicornParcel = (list, base) =>
  bundle(
    FIGS.baby,
    g => FIGS.baby.draw(g, 0),
    {
      parts: [
        // the far legs, the tail in a twist of its own
        [U(C(84, 150, 88, 178, 15), E(89, 184, 18, 11), C(140, 148, 144, 178, 15), E(146, 184, 18, 11)), []],
        [SM([[66, 104], [46, 92], [24, 102], [8, 126], [8, 146], [24, 164], [46, 168], [64, 152]]), [[[58, 118], [26, 122]], [[56, 132], [22, 140]], [[56, 144], [32, 156]]]],
        [E(98, 135, 66, 46), [[[48, 116], [62, 132]], [[44, 140], [62, 142]], [[112, 98], [106, 116]]]],
        [U(C(70, 150, 67, 180, 18), E(68, 187, 20, 11)), [[[60, 164], [78, 160]], [[58, 176], [70, 178]]]],
        [U(C(125, 152, 127, 180, 18), E(129, 187, 20, 11)), [[[117, 164], [135, 160]], [[118, 178], [130, 176]]]],
        // ear and horn, each in its own cone; then the head over their ends, the nose clear to be seen
        [SM([[124, 66], [130, 34], [142, 16], [154, 34], [162, 62]]), [[[142, 28], [140, 52]]]],
        [P([[152, 62], [177, 2], [185, 2], [194, 64]]), [[[172, 20], [186, 14]], [[166, 34], [188, 27]], [[161, 47], [190, 40]]]],
        [SM([[150, 46], [178, 44], [199, 60], [207, 82], [221, 100], [221, 120], [206, 134], [178, 139], [146, 137], [120, 126], [106, 106], [107, 76], [124, 54]]), [[[202, 84], [186, 96]], [[186, 96], [188, 112]], [[114, 96], [134, 104]], [[126, 120], [142, 108]], [[134, 58], [142, 74]]]]
      ],
      band: [2, P([[76, 80], [92, 80], [92, 190], [76, 190]])],
      bow: [84, 94, 0.86],
      ties: [],
      hole: [176, 92, 33],
      rim: [[0, 118], [170, 158]]
    },
    list,
    base
  );
export const sisterParcel = (who, wear, list, base) => {
  const F = FIGS[who],
    // (Anna is a head shorter than Fenna: her head is as large, the rest is less long)
    d = who === 'anna' ? 3 : 0,
    hem = who === 'anna' ? 214 : 236,
    foot = F.h - 11,
    tail = who === 'anna' ? 122 : 142,
    hand = who === 'anna' ? 186 : 198,
    legs = [88, 112].map(x => U(C(x, hem - 6, x, foot - 6, 14), E(x + (x < 100 ? -2 : 2), foot - 1, 19, 12)));
  return bundle(
    F,
    g => drawKid(g, who, { view: 'front', pose: 'stand', f: 0, wear }),
    {
      parts: [
        [legs[0], [[[80, hem + 12], [94, hem + 9]]]],
        [legs[1], [[[106, hem + 9], [120, hem + 12]]]],
        // her ponytail, in a twist of its own
        [SM([[82, 46], [54, 38], [26, 50], [12, 82], [11, tail - 24], [0, tail + 1], [24, tail + 6], [48, tail - 6], [60, tail - 32], [68, 76]]), [[[52, 50], [30, 70]], [[54, 64], [32, tail - 40]], [[30, tail - 32], [18, tail - 8]]]],
        [SM([[80, 128 + d], [120, 128 + d], [130, 150 + d], [138, hem - 40], [148, hem - 6], [138, hem + 6], [100, hem + 9], [62, hem + 6], [52, hem - 6], [62, hem - 40], [70, 150 + d]]), [[[90, 150 + d], [78, 176]], [[110, 150 + d], [122, 178]], [[66, hem - 4], [76, hem - 24]], [[134, hem - 4], [124, hem - 24]]]],
        // her arms, down along her sides
        [C(70, 152 + d, 52, hand, 14), [[[54, 172], [70, 178]], [[46, 190], [60, 194]]]],
        [C(130, 152 + d, 148, hand, 14), [[[130, 178], [146, 172]], [[140, 194], [154, 190]]]],
        [SM([[100, 34 + d], [130, 39 + d], [152, 62 + d], [157, 94 + d], [146, 122 + d], [122, 139 + d], [78, 139 + d], [54, 122 + d], [45, 94 + d], [49, 62 + d], [70, 39 + d]]), [[[100, 128 + d], [92, 108 + d]], [[116, 126 + d], [128, 108 + d]], [[82, 126 + d], [66, 110 + d]], [[60, 62 + d], [78, 72 + d]], [[140, 60 + d], [126, 72 + d]]]]
      ],
      band: [3, P([[92, 120], [108, 120], [108, 260], [92, 260]])],
      bow: [100, 140 + d, 0.92],
      ties: [[64, 50 + d, 0.42]],
      hole: [100, 96 + d, 37],
      rim: [[34, hem - 52], [166, hem - 44]]
    },
    list,
    base
  );
};

const GAP = 1.02, // the two of them, left and right of the middle
  HEARTS = ['#ef6f8e', '#f7a8bd'],
  PARTY = ['#e98f8f', '#8fc3e0', '#f2d86b', '#8fcf7a', '#b79be3'];
const ease = u => ((u = Math.max(0, Math.min(1, u))), u * u * (3 - 2 * u));

export function fairy(S, fair) {
  const { girl, sfx } = S,
    me = {},
    [sx, sz] = SPOTS.parcels,
    [ax, az, ar] = ARCH.work,
    W = (x, z) => S.at([x, z]);
  // where she stands: out on the street where she who comes out of the workshop's gate with the roll sees her; right of the parcels
  const AT = {
    wait: [-1.9, 18.4],
    party: [sx + 2.75, sz + 0.1],
    // (where she tiptoes to when they ask her about the boat; and where she stays after that: in sight between the zebra and the
    // man on stilts, not on the way to either gate)
    aside: [sx + 3.35, sz + 0.1],
    after: [0.35, 18.5]
  };
  // where the girl stands by the parcels, and how much of the square is in the picture when only the four of them are
  const spot = [sx - 2.75, sz + 0.5],
    CLOSE = 6.5;
  const f = S.figure('fee', FAIRY),
    covers = COVERS.map(([x, z], i) => {
      const q = S.figure('laken-' + i, i ? unicornCover() : sisterCover(S.sister()));
      [q.x, q.z] = W(x, z);
      // (they look at each other)
      q.face = i ? -1 : 1;
      q.reach = 0.02;
      q.stir = 0;
      q.held = false;
      return q;
    }),
    strip = S.figure('fee-strook', STRIP),
    tube = S.figure('fee-koker', TUBE);
  f.turns = 0.6;
  strip.g.visible = tube.g.visible = false;
  // (the paper comes off the roll in her arms: the two belong together)
  strip.with = f;
  // (what stands under the covers is in her way, and then what is in the parcels; gone when they are out)
  const hidden = COVERS.map(([x, z], i) => S.solid({ x, z, r: i ? 0.55 : 0.45 }));
  const lumps = [-GAP, GAP].map(d => S.solid({ x: sx + d, z: sz, r: 0.7 }));
  /* ---- the folding screens, one before each of the two: four leaves of white card each. `out` 0: folded up, 1: they stand ---- */
  const LEAF = 0.62,
    SCREENS = COVERS.map(([x, z], i) => [x + (i ? 0.12 : -0.12), z + 0.66]);
  const screens = SCREENS.map(([sx0, sz0], i) => {
    const g = new THREE.Group(),
      HI = 1.62,
      top = Array.from({ length: 13 }, (_, k) => [LEAF * (0.5 - k / 12), HI - 0.13 + 0.13 * Math.sin((k / 12) * Math.PI)]),
      leaves = [0, 1, 2, 3].map(() => {
        const q = new THREE.Group(),
          m = (pts, t, col, z) => {
            const c = card(pts, t, paper(col), whiteEdge);
            c.position.z = z;
            c.castShadow = c.receiveShadow = true;
            q.add(c);
          };
        m([[-LEAF / 2, 0.02], [LEAF / 2, 0.02], ...top], 0.035, '#f4efe4', 0);
        m([[-0.21, 0.2], [0.21, 0.2], [0.21, 1.22], [0.1, 1.34], [-0.1, 1.34], [-0.21, 1.22]], 0.014, '#fffdf7', 0.036);
        g.add(q);
        return q;
      });
    g.userData.live = g.userData.walkIn = g.userData.tapWhenVisible = true;
    g.visible = false;
    S.root.add(g);
    const q = { g, out: 0, up: 1, stir: 0, x: sx0, z: sz0, solids: [-0.8, 0, 0.8].map(d => S.solid({ x: sx0 + d, z: -400, r: 0.36 })) };
    q.lay = () => {
      g.position.set(q.x, -1.7 * (1 - ease(q.up)), q.z);
      // (as a real one: the leaves zigzag, folded they stand edge to us)
      const a = 1.5 + (0.36 - 1.5) * ease(q.out),
        w = LEAF * Math.cos(a);
      leaves.forEach((l, k) => {
        l.position.x = (k - 1.5) * Math.max(w, 0.045);
        l.rotation.y = (k % 2 ? -1 : 1) * (a + (q.stir > 0 ? Math.sin(q.stir * 22) * 0.07 : 0));
      });
    };
    S.tap(g, () => behindIt(i), 'kamerscherm' + i);
    return q;
  });
  /** they stand there, folded out, or they are not there at all */
  const setScreens = there =>
    screens.forEach((q, i) => {
      [q.x, q.z] = SCREENS[i];
      q.out = q.up = 1;
      q.g.visible = there;
      q.lay();
    });
  const wants = bubbleOver(S, 'gedachte-pakje', ROLL, 0, 1.35),
    both = bubbleOverTwo(S, 'gedachte-ster-samen', STAR, 0, 1.3),
    boat = bubbleOverTwo(S, 'gedachte-boot-samen', THOUGHTS.boot, 0, 1.3),
    dark = darkness(S);

  const think = (secs, side, what = ROLL) => {
    wants.show(secs, f, null, side);
    const c = wants.fig;
    if (c.shows === what) return;
    c.shows = what;
    c.become(rimmed(what, 1.35, side < 0));
    // (over the paper lamps, that hang between it and us in the wide picture of the street)
    c.mesh.renderOrder = 20;
    c.mesh.onBeforeRender = (r, sc, cam, geo, mat) => (mat.depthFunc = THREE.AlwaysDepth);
    c.mesh.onAfterRender = (r, sc, cam, geo, mat) => (mat.depthFunc = THREE.LessEqualDepth);
  };

  /* the roll of her own paper, from the moment the fairy has it (till then it is in the girl's arms: fair-workshop.js, which lets go
     at fair.parts.rollTaken) */
  const arm = new THREE.Group(),
    rollDrawn = Object.assign(document.createElement('canvas'), { width: 512, height: 512 }),
    rollMap = new THREE.CanvasTexture(rollDrawn),
    ends = []; // (the paper seen from its end)
  rollMap.colorSpace = THREE.SRGBColorSpace;
  /** her prints laid out large, the same on the roll and on the two parcels */
  const ownPrints = () => {
    const own = fair.parts.wrapping?.() ?? fair.prints();
    return own.length ? own : SAMPLE;
  };
  const printRoll = () => {
    const g = rollDrawn.getContext('2d');
    g.fillStyle = fair.paper();
    g.fillRect(0, 0, 512, 512);
    for (const m of ends) m.color.set(fair.paper());
    drawPrints(g, ownPrints(), 0, 0, 512, 512, 640);
    rollMap.needsUpdate = true;
  };
  {
    // (as large as in the girl's arms: fair-workshop.js)
    const R = 0.12,
      LONG = 0.7,
      geo = new THREE.CylinderGeometry(R, R, LONG, 26, 1, true),
      uv = geo.attributes.uv;
        const body = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: rollMap, roughness: 0.93 }));
    body.castShadow = true;
    arm.add(body);
    for (const e of [-1, 1])
      for (const [q, c] of [[1, '#efe9dc'], [0.62, '#cbb892'], [0.5, '#efe9dc'], [0.2, '#8a7450']]) {
        const d = new THREE.Mesh(new THREE.CircleGeometry(R * q, 22), new THREE.MeshStandardMaterial({ color: c, roughness: 0.95 }));
        d.position.y = e * (LONG / 2 + (1 - q) * 0.004);
        d.rotation.x = (-e * Math.PI) / 2;
        if (c === '#efe9dc') ends.push(d.material);
        arm.add(d);
      }
    arm.rotation.z = Math.PI / 2;
    arm.userData.live = arm.userData.walkIn = true;
    arm.visible = false;
    S.root.add(arm);
  }
  /** `at`: 'her' (still in the girl's arms), 'fee' (in the fairy's), 'floor' (before the fairy's feet), 'up' (away over the street, to the covers) */
  const spotOf = at => {
    const [ox, oz] = W(0, 0);
    if (at === 'her') {
      const h = S.hand();
      return [h.x - ox, h.y + 0.06, h.z - oz + 0.14, 0.12];
    }
    if (at === 'fee') return [f.x - ox + f.face * 0.1, f.g.position.y + 0.44, f.z - oz + 0.2, 0.1 * f.face];
    if (at === 'floor') return [sx + 3.3, 0.13, sz + 0.9, 0];
    return [sx + 0.2, 3.5, sz - 3.4, 0.5];
  };
  /** the roll on its way from one place to another, `k` 0 .. 1, in a bow `high` up */
  const rollTo = (a, b, k, high = 0.35, turns = 0) => {
    const p = spotOf(a),
      q = spotOf(b),
      e = ease(k),
      mix = i => p[i] + (q[i] - p[i]) * e;
    arm.visible = true;
    arm.position.set(mix(0), mix(1) + Math.sin(Math.min(1, k) * Math.PI) * high, mix(2));
    arm.rotation.z = Math.PI / 2 + mix(3) + e * turns * Math.PI * 2;
  };

  const pose = n => {
    // (in the middle of a hiccup, whatever she was at)
    const i = fairyPose(hic > 0 && !film ? 'oops' : n, pink);
    if (f.frame !== i) f.setFrame(i);
  };
  let pink = false,
    // (a hiccup lasts so long still, and the next one of her own comes so long from now)
    hic = 0,
    toHic = 5,
    // the film that is on: { name, t, step(t, dt) }, and what she does by herself in between
    film = null,
    busy = null,
    idle = 0,
    gone = false,
    seen = null,
    puff = 0,
    stride = 0,
    // (how often she was tapped while they look for the boat, and how much longer she whistles about it)
    asked = 0,
    coy = 0;
  const near = (x, z, d) => Math.hypot(girl.x - x, girl.z - z) < d;
  const place = ([x, z], face = 1) => {
    [f.x, f.z] = W(x, z);
    f.face = face;
    f.lean = 0;
    f.lift = 0;
  };
  // (somewhere on the fair from the start: a figure nobody has placed stands at the world's zero, by the village fountain. A game opened
  // again after the parcels stayed so till she came to the fair)
  place(AT.after, -1);
  /** one step of somebody along `way` (the set's measure; what is reached is taken off it); true once there */
  const walk = (who, way, v, dt) => {
    let left = v * dt;
    while (way.length && left > 0) {
      const [tx, tz] = W(...way[0]),
        ax = tx - who.x,
        az = tz - who.z,
        d = Math.hypot(ax, az);
      if (d <= left) {
        who.x = tx;
        who.z = tz;
        left -= d;
        way.shift();
        continue;
      }
      who.x += (ax / d) * left;
      who.z += (az / d) * left;
      who.dirX = ax / d;
      who.dirZ = az / d;
      if (Math.abs(ax) > 0.15) who.face = Math.sign(ax);
      left = 0;
    }
    if (who === f) pose(Math.floor((stride += dt) / 0.13) % 2 ? 'run1' : 'run2');
    else who.walking = way.length > 0;
    return !way.length;
  };
  const hiccup = (big = 1) => {
    f.hopV = 1.9 * big;
    sfx.squeak();
    S.confetti(f.x + f.face * 0.35, f.y + 1.1, f.z + 0.1, PARTY, Math.round(12 * big), undefined, 1.8);
  };

  /* ---- by herself, with the empty tube, before the left screen: she peers through it, one way and the other, looks into it, toots on it. A tap:
     it is stuck on her nose. She pulls, and pulls, a hiccup shoots it off, it turns in the air, and she catches it ---- */
  const REST = [-3.95, 12.15],
    SHOT = 2.7, // the hiccup
    CAUGHT = 3.75,
    heard = () => S.audible(f.x, f.z, 8);
  let pt = 0,
    nose = -1; // (how long it has been on her nose; -1: it is not)
  const work = dt => {
    pt += dt;
    if (nose >= 0) return stuck(dt);
    const c = pt % 13,
      at = k => c >= k && c - dt < k;
    if (c < 8.2 || c > 11.6) f.lean += (0 - f.lean) * Math.min(1, dt * 8);
    if (near(f.x, f.z, 3.2) && c < 6.6) {
      // (somebody there: through the tube, right at her, closer and closer)
      f.face = Math.sign(girl.x - f.x) || 1;
      f.lean = f.face * 0.09 * (1 + Math.sin(pt * 2.2));
      return pose('peer');
    }
    if (c < 6.6) {
      f.face = c < 3.3 ? 1 : -1;
      f.lean = f.face * 0.12 * Math.sin(((c % 3.3) / 3.3) * Math.PI);
      if (at(0) || at(3.3)) f.hopV = 1;
      pose('peer');
    } else if (c < 8.2) {
      f.face = 1;
      pose(c < 7.2 ? 'bare' : 'shake');
    } else if (c < 11.6) {
      if (at(8.2) && heard()) sfx.tune('C4 C4 E4 G3:3', 'trumpet', 0.3, 1.1);
      f.lean = -0.07 * Math.abs(Math.sin((c - 8.2) * 5));
      if (at(8.2) || at(9.4)) f.hopV = 1.2;
      pose(c < 10.2 ? 'toot' : 'bare');
    } else pose('bare');
  };
  const stuck = dt => {
    const was = nose,
      on = k => was < k && nose >= k,
      [ox, oz] = [f.x + f.face * 0.42, f.z + 0.06];
    nose += dt;
    if (nose < 0.8) pose('nose');
    else if (nose < SHOT) {
      const n = Math.floor(nose / 0.28) % 2;
      pose(n ? 'tug2' : 'tug1');
      if (n && Math.floor(was / 0.28) % 2 === 0) sfx.rustle(0.4);
    } else if (nose < CAUGHT) {
      const u = (nose - SHOT) / (CAUGHT - SHOT);
      pose('oops');
      tube.g.visible = true;
      tube.x = ox + f.face * Math.sin(u * Math.PI) * 0.5;
      tube.z = oz;
      tube.floatY = tube.y = 0.6 + Math.sin(u * Math.PI) * 1.25;
      tube.lean = -f.face * u * Math.PI * 4.5;
    } else {
      tube.g.visible = false;
      pose('bare');
    }
    if (on(SHOT)) {
      hiccup(1.5);
      sfx.boing();
      girl.hopV = near(f.x, f.z, 4) ? 1.6 : 0;
    }
    if (on(CAUGHT)) {
      sfx.pop();
      f.hopV = 1.4;
    }
    // (and that is what she wants. Where to find it she does not say)
    if (on(CAUGHT + 0.7)) think(3.2, f.face);
    if (nose > CAUGHT + 3.4) {
      nose = -1;
      pt = 6.6;
    }
  };
  const onNose = () => {
    if (nose < 0) {
      nose = 0;
      f.lean = 0;
      wants.hide();
      f.face = Math.sign(girl.x - f.x) || 1;
      f.hopV = 1.5;
      sfx.pop();
      sfx.squeak();
    } else if (nose < SHOT) {
      // (the girl's finger helps: that much sooner it is off)
      nose = Math.min(SHOT - 0.05, nose + 0.45);
      f.hopV = 1.1;
      sfx.boing();
    }
  };
  /** a tap on a screen: whoever is behind it giggles, and the fairy thinks of what it takes */
  const behindIt = i => {
    if (film) return;
    screens[i].stir = 0.6;
    sfx.giggle();
    const at = fair.at();
    if ((at === 'asked' || at === 'paper') && nose < 0 && near(f.x, f.z, 8)) {
      f.hopV = 1.8;
      sfx.squeak();
      think(3, 1);
    }
  };

  /* ---- she who comes in sees nobody. She wanders about; if she has not touched a cover after half a minute one of them stirs, a little,
     where she sees it, and now and then again ---- */
  const QUIET = 30;
  let alone = 0,
    turn = 1;
  const stirs = dt => {
    if (S.playing() || girl.z > W(0, LINES.wall.z - 0.6)[1]) return;
    alone += dt;
    if (alone < QUIET) return;
    const seen = i => {
      const [x, y] = S.onScreen(covers[i].x, 0.6, covers[i].z) || [-1, -1];
      return x > 40 && y > 20 && x < innerWidth - 40 && y < innerHeight - 20;
    };
    const i = [turn, 1 - turn].find(seen);
    if (i === undefined) return;
    covers[i].stir = 0.55;
    if (S.audible(covers[i].x, covers[i].z, 9)) sfx.crumple(0.3);
    turn = 1 - i;
    alone = QUIET - 8 - Math.random() * 5;
  };

  /* ---- films ---- */
  const cam = { x: 0, z: 0 };
  /** `most`: after so many seconds the film is over, whatever is still to come in it, and `then` makes the story go on as it would have: a step that
   *  never comes to its end, or that breaks, must not hold her in a film for ever (as long as her own finger holds something it does not count) */
  const play = (name, step, { touch, most = Infinity, then, ...o } = {}) => {
    if (film || S.playing()) return;
    [cam.x, cam.z] = [girl.x, girl.z];
    const toy = {
      cinema: true,
      name: 'fee-' + name,
      rate: 1.5,
      look: [girl.x, girl.z],
      shot: { fx: 1, fz: 1, lag: 0.9, min: 4, rise: 0.32, ly: 0.8, ...o },
      touch: touch ?? (() => true),
      step(dt) {
        film.t += dt;
        // (a jump in the story book, or a new round: no film goes on over that)
        if (!fair.at() || S.where() !== 'regenboog') return stop();
        let broke = null;
        try {
          step(film.t, dt);
        } catch (e) {
          if (!then) throw e;
          broke = e;
        }
        if (film && !film.held) film.age += dt;
        if (broke || film?.age > most) {
          console.error('the film', name, 'is ended early', broke || 'it took too long');
          stop();
          return then();
        }
        const k = 1 - Math.exp(-dt * 2.4);
        if (film?.lookX !== undefined) {
          cam.x += (film.lookX - cam.x) * k;
          cam.z += (film.lookZ - cam.z) * k;
        }
        toy.look = [cam.x, cam.z];
      }
    };
    film = { name, t: 0, age: 0, done: new Set() };
    girl.walking = false;
    busy = null;
    S.play(toy);
  };
  /** how much of the fair is in the film's picture: so wide, and looking so high */
  const frame = (span, ly = 0.8) => Object.assign(S.playing().shot, { span, ly });
  const stop = () => {
    if (film?.name === 'samen') {
      if (S.uni) {
        S.uni.busy = S.uni.strolling = false;
        S.uni.lean = 0;
      }
      const z = S.zus();
      if (z) {
        z.poseName = null;
        z.lean = 0;
        z.with = undefined;
      }
      girl.poseName = null;
      girl.lean = 0;
      f.lean = 0;
      letBaby();
      girl.with = undefined;
      heart.visible = false;
      heartT = -1;
      both.hide();
      boat.hide();
    }
    if (film?.name === 'vraagt') {
      girl.poseName = null;
      girl.lean = 0;
      f.lean = 0;
      for (const q of covers) q.held = false;
      wants.hide();
      strip.g.visible = false;
      girl.walking = false;
      setScreens(fair.past('asked') && !fair.past('party'));
    }
    film = null;
    if (!fair.past('party')) fair.parts.rollTaken = false;
    arm.visible = false;
    girl.walking = false;
    dark.show(0);
    // (the surprise is over, or was broken off: the street is as the step of the story says)
    fair.white(null);
    const sq = fair.parts.square;
    sq?.reveal.set(null);
    sq?.peek(0);
    sq?.unstage();
    home();
    if (S.playing()?.name?.startsWith('fee-')) S.stopPlay();
  };
  const lookAt = (x, z) => ([film.lookX, film.lookZ] = W(x, z));
  /** what happens once, as the film passes `at` */
  const once = (at, fn) => {
    if (film && film.t >= at && !film.done.has(at)) {
      film.done.add(at);
      fn();
    }
  };
  const faceTo = (who, x) => {
    who.view = 'side';
    who.face = Math.sign(x - who.x) || 1;
  };

  /* the asking. She takes hold of the cover and lifts it, feet are to be seen, and there the fairy comes running: no! Down with it. Behind each
     cover stands a folding screen: out with them, and nobody is to be seen any more. Then her roll of wrapping paper: a present, that is what
     it is to be. She holds out its end, and the girl pulls: one small piece, and the roll is a bare tube. A full one, that is what she needs.
     `i`: which cover it was */
  const LEFT = [-3.62, 12.3], // where the fairy stands with her roll, and the girl to the right of her
    EDGE = 0.29, // (from her middle to the edge of the roll, where its paper comes off)
    LONG = 0.34, // how much paper there is
    ARM = 0.44, // how far before her the girl's hands are
    REACH = 90; // so many dots of the screen the finger pulls
  const ask = (i = 0) => {
    if (fair.at() !== 'square') return;
    const c = covers[i],
      [cx, cz] = COVERS[i],
      // (the girl on the side of the steps, between the two; `d` is where the cover is from her)
      d = i ? 1 : -1,
      hers = W(cx - d * 1.12, cz + 0.42),
      guard = [cx - d * 0.95, cz + 0.4],
      stand = [LEFT[0] + EDGE + 0.09 + ARM, LEFT[1]];
    let run1 = null,
      aside = null,
      part = 0,
      since = 0;
    /** the screen `n` comes out from behind its cover, pushed along by the fairy, and folds out; true when it stands. `v`: since when */
    const fetch = (n, v, dt) => {
      const [x, z] = COVERS[n],
        [tx, tz] = SCREENS[n],
        e = n ? 1 : -1,
        q = screens[n],
        way = [[x, z - 0.4], [x + e * 1.15, z - 0.4], [x + e * 1.15, tz], [tx, tz]],
        // (so far along it)
        spot = k => {
          for (let j = 1; j < way.length; j++) {
            const [a, b] = [way[j - 1], way[j]],
              len = Math.hypot(b[0] - a[0], b[1] - a[1]);
            if (k <= len) return [a[0] + ((b[0] - a[0]) * k) / len, a[1] + ((b[1] - a[1]) * k) / len];
            k -= len;
          }
          return way.at(-1).slice();
        };
      if (!film.push) {
        // (round behind it, where they stand folded up)
        film.run ??= [[-3 + e * 0.4, z + 0.5], [-3 + e * 0.4, z - 0.6], [x - e * 0.35, z - 0.6]];
        if (!walk(f, film.run, 5.2, dt)) return false;
        film.push = v;
        film.run = null;
        q.out = q.up = 0;
        sfx.crumple(1);
      }
      const k = (v - film.push) * 2.5,
        end = 1.15 + (tz - z + 0.4) + 1.15 - e * (tx - x);
      if (k < end + 0.55) {
        [q.x, q.z] = spot(Math.min(k, end));
        // (it lay flat behind there: up it comes)
        q.up = Math.min(1, k / 0.8);
        const [fx, fz] = spot(Math.max(0, Math.min(k, end) - 0.5));
        [f.x, f.z] = W(fx, fz);
        f.face = k < 1.15 ? e : -e;
        pose(Math.floor(v / 0.13) % 2 ? 'run1' : 'run2');
        q.g.visible = true;
      } else {
        // clack, clack, clack
        const w = (v - film.push - (end + 0.55) / 2.5) / 0.75,
          was = q.out;
        [q.x, q.z] = SCREENS[n];
        q.out = Math.min(1, w);
        for (const at of [0.15, 0.5, 0.85]) if (was < at && q.out >= at) sfx.knock();
        // (she steps back before it as it grows)
        const [fx, fz] = [tx + e * 0.62, tz + 0.55 * Math.min(1, w * 2)];
        [f.x, f.z] = W(fx, fz);
        f.face = -e;
        pose('arms');
        if (w > 1.35) {
          film.push = 0;
          return true;
        }
      }
      return false;
    };
    play('vraagt', (t, dt) => {
      const k = 1 - Math.exp(-dt * 7);
      if (part < 4) {
        frame(t < 2.6 ? 7.2 : 8.4, part ? 0.6 : 0.8);
        lookAt(-3 + (part ? 0 : d * 0.5), cz + (part ? 1.4 : 0.4));
      } else {
        frame(6.9, 0.93);
        lookAt(LEFT[0] + 0.6, LEFT[1] + 0.35);
      }
      if (t < 2.8) {
        // (right beside it, and she looks at it for a breath)
        girl.x += (hers[0] - girl.x) * k;
        girl.z += (hers[1] - girl.z) * k;
        faceTo(girl, c.x);
      }
      once(0.7, () => {
        c.stir = 0.5;
        sfx.crumple(0.4);
      });
      // both hands on it...
      once(1.7, () => (girl.poseName = 'hold'));
      if (t > 1.7 && t < 5) girl.lean += ((film.b ? 0 : -d * 0.13) - girl.lean) * k;
      // ...and up it goes
      once(2.7, () => {
        c.held = true;
        sfx.crumple(1);
      });
      once(3.9, () => {
        // (somebody, far away; and there she is, from the side of the workshop)
        sfx.squeak();
        film.here = true;
        place([ax - 0.8, az - 0.6], -1);
        run1 = [...(i ? [[cx + 1.1, cz + 1.0]] : [[-0.5, cz + 1.4], [cx + 1.4, cz + 1.05]]), guard.slice()];
      });
      if (!run1) return;
      if (!film.b) {
        if (!walk(f, run1, 6.2, dt)) return;
        film.b = t;
        // no! Down with it, and the girl a step back
        c.held = false;
        c.stir = 0.3;
        girl.poseName = null;
        girl.hopV = 1.9;
        f.hopV = 2;
        sfx.squeak();
        sfx.thud(0.4);
        S.confetti(f.x, 0.15, f.z + 0.2, ['#fbf8f0', '#e6e4ec'], 14, undefined, 1.4);
      }
      const u = t - film.b,
        // (seconds in this part of it, and what happens once in it)
        v = u - since,
        beat = (at, fn) => {
          const key = 'u' + part + '/' + at;
          if (v >= at && !film.done.has(key)) {
            film.done.add(key);
            fn();
          }
        },
        on = () => {
          part++;
          since = u;
          film.part = part;
        };
      // the girl walks backwards out of the way, to the middle of the paving, and looks on
      if (u > 0.05 && part < 4) {
        aside ??= [[-3 - d * 0.4, cz + 1.3], stand.slice()];
        girl.lean += (0 - girl.lean) * k;
        if (u < 1) {
          const [bx, bz] = W(cx - d * 1.8, cz + 0.5);
          girl.x += (bx - girl.x) * k;
          girl.z += (bz - girl.z) * k;
        }
        if (u < 1 || !aside.length) faceTo(girl, part < 1 ? c.x : f.x);
        else if (walk(girl, aside, 2.2, dt)) girl.walking = false;
      }
      if (part === 0) {
        beat(0, () => {
          faceTo(f, girl.x);
          pose('stop');
        });
        // (she shakes all of herself: no, no, no)
        f.lean = v > 0.7 && v < 2 ? Math.sin((v - 0.7) * 14.5) * 0.12 : 0;
        // whoever is under it giggles, right behind her back
        beat(2.4, () => {
          c.stir = 0.8;
          sfx.giggle();
        });
        beat(3.0, () => pose('oops'));
        // and she knows what to do
        beat(3.9, () => {
          pose('up');
          f.hopV = 1.8;
          sfx.ding();
        });
        if (v > 4.7) on();
      } else if (part === 1) {
        if (fetch(i, v, dt)) on();
      } else if (part === 2) {
        if (fetch(1 - i, v, dt)) on();
      } else if (part === 3) {
        // who, me? There is nobody here. (A giggle)
        beat(0, () => {
          film.run = [[SCREENS[1 - i][0], cz + 1.35], LEFT.slice()];
        });
        if (film.run) {
          if (!walk(f, film.run, 4.4, dt)) return;
          film.run = null;
          film.stood = v;
          faceTo(f, girl.x);
          pose('innocent');
          sfx.whistle(0.7);
        }
        const w = v - film.stood;
        if (w > 1.1 && !film.done.has('wiggle')) {
          film.done.add('wiggle');
          screens[i].stir = 0.7;
          sfx.giggle();
        }
        if (w > 1.5) pose(w < 2.5 ? 'hush' : 'innocent');
        if (w > 3.1) on();
      } else if (part === 4) {
        // out from behind her back: her roll of wrapping paper; and what it is for
        if (aside.length) {
          aside = [];
          girl.walking = false;
        }
        faceTo(girl, f.x);
        faceTo(f, girl.x);
        beat(0, () => {
          pose('roll');
          f.hopV = 1.8;
          sfx.crumple(0.8);
        });
        beat(1.1, () => {
          sfx.ding();
          think(3, 1, PARCEL);
        });
        if (v > 4.5) on();
      } else if (part === 5) {
        // here, pull! The girl's finger does it; a tap is enough. Nobody does: the fairy shakes it, and in the end the girl pulls by herself
        beat(0, () => {
          film.pull = 0;
          film.by = null;
          film.idle = 0;
          girl.poseName = 'hold';
          sfx.crumple(0.5);
        });
        const w = (v + 1.4) % 2.6;
        f.lean = !film.by && !film.held && w < 0.7 ? 0.09 * Math.sin((w / 0.7) * Math.PI * 3) : 0;
        if (!film.by && !film.held && w - dt < 0) sfx.crumple(0.3);
        // (as long as no finger is at it)
        film.idle = film.held ? 0 : film.idle + dt;
        if (film.idle > 15) film.by ??= 'self';
        if (film.by) film.pull = Math.min(1, film.pull + dt / 0.55);
        const p = film.pull;
        strip.g.visible = true;
        strip.setFrame(Math.min(OUT - 1, Math.round(p * (OUT - 1))));
        girl.lean = 0.12 * p;
        [girl.x, girl.z] = W(stand[0] + LONG * p, stand[1]);
        if (Math.floor(p * 5) > (film.heard ?? 0)) {
          film.heard = Math.floor(p * 5);
          sfx.crumple(0.6);
        }
        if (p >= 1) on();
      } else if (part === 6) {
        // plop
        beat(0, () => {
          sfx.pop();
          sfx.boing();
          strip.setFrame(OUT);
          pose('bare');
          f.hopV = 2;
          girl.hopV = 2.2;
          film.from = girl.x;
        });
        girl.x += (film.from + 0.32 - girl.x) * k;
        girl.lean += (0 - girl.lean) * k;
        // is there nothing more in it?
        beat(1.5, () => (girl.poseName = null));
        beat(1.7, () => pose('shake'));
        f.lift = v > 1.9 && v < 3 ? Math.abs(Math.sin(v * 13)) * 0.05 : 0;
        if (v > 1.9 && v < 3 && Math.floor(v / 0.24) !== Math.floor((v - dt) / 0.24)) sfx.knock();
        // she looks through it: right at the girl
        beat(3.4, () => pose('peer'));
        if (v > 3.4 && v < 5.2) f.lean = 0.1 * Math.sin(((v - 3.4) / 1.8) * Math.PI);
        beat(5.3, () => {
          f.lean = 0;
          pose('oops');
          hiccup(1.3);
          // (the scrap goes up in bits)
          strip.g.visible = false;
          S.confetti(strip.x, 0.2, strip.z, [SCRAP, SCRAP2], 22, undefined, 1.8);
        });
        beat(6.3, () => pose('bare'));
        // a new one, a full one: that is what it takes
        beat(7.1, () => {
          sfx.ding();
          think(4, 1);
        });
        // (somewhere behind them the workshop's gate stands open now. Nobody says so)
        beat(11.3, () => {
          fair.go('asked');
          f.hopV = 1.4;
          film.run = [REST.slice()];
        });
        if (v > 11.6 && walk(f, film.run, 2.4, dt)) {
          f.face = 1;
          stop();
          pt = 0;
          nose = -1;
        }
      }
      if (strip.g.visible) {
        const [ox, oz] = W(...LEFT);
        // (its left edge at the roll; torn off, in the girl's hands, and then down on the ground)
        const drop = part === 6 ? Math.max(0, v - 1.5) : 0;
        strip.x = part === 6 ? girl.x - 0.36 - (22 + 88) * PX * 0.5 + 10 * PX : ox + EDGE + (75 - 10) * PX;
        strip.z = oz + 0.08 + Math.min(0.2, drop * 0.3);
        strip.floatY = strip.y = Math.max(0.02, 0.2 + (part === 6 ? 0.06 : 0) - drop * 0.35);
        strip.lean = drop ? Math.sin(Math.min(drop, 0.7) * 6) * 0.25 : f.lean;
      }
    }, {
      most: 90,
      then: () => fair.go('asked'),
      touch(far, x, y) {
        if (part !== 5 || film.by) return true;
        // (to the right, away from the roll; let go halfway it stays as it is, and a short tap pulls all of it)
        const x0 = x,
          from = film.pull;
        film.held = true;
        let most = 0;
        return {
          move(q) {
            most = Math.max(most, Math.abs(q - x0));
            if (film?.part === 5) film.pull = Math.max(film.pull, Math.min(1, from + (q - x0) / REACH));
          },
          end() {
            if (!film) return;
            film.held = false;
            if (most < 10) film.by = 'tap';
          },
          cancel() {
            if (film) film.held = false;
          }
        };
      }
    });
  };

  /* the giving, out on the street: she hugs the roll, both go to their places, she waves, waves again, black, eyes, and light */
  const give = () => {
    if (fair.at() !== 'small') return;
    let hers = null,
      mine2 = null;
    play('krijgt', (t, dt) => {
      const [ox, oz] = W(0, 0);
      once(0, () => {
        faceTo(girl, f.x);
        faceTo(f, girl.x);
        pose('arms');
        f.hopV = 2.4;
        sfx.cheer();
      });
      if (t > 0.25 && t < 0.95) {
        const to = girl.x + (f.x < girl.x ? -0.62 : 0.62);
        if (Math.hypot(to - f.x, girl.z + 0.05 - f.z) > 0.03) walk(f, [[to - ox, girl.z + 0.05 - oz]], 5, dt);
      }
      once(0.95, () => {
        // (right up against it, both arms round the roll)
        pose('hug');
        faceTo(f, girl.x);
        f.hopV = 1.4;
        sfx.heart();
        S.confetti(f.x, 1.1, f.z, HEARTS, 8, S.heartGeo, 1.6);
      });
      // it is hers now: out of the girl's arms into her own, and she squeezes it
      once(2.3, () => {
        fair.parts.rollTaken = true;
        printRoll();
        girl.poseName = null;
        sfx.crumple(1);
      });
      if (t >= 2.3 && t < 2.85) rollTo('her', 'fee', (t - 2.3) / 0.55, 0.25);
      else if (t >= 2.85 && (!hers || hers.length || mine2.length)) rollTo('fee', 'fee', 1, 0);
      once(2.9, () => {
        pose('hug');
        f.hopV = 2;
        girl.hopV = 1.8;
        sfx.squeak();
        S.confetti(f.x, 1.1, f.z, HEARTS, 8, S.heartGeo, 1.6);
      });
      once(3.7, () => (f.hopV = 1.6));
      once(4.8, () => {
        // (the girl to the left, along the front; the fairy to the right behind her)
        hers = [[sx - 0.6, sz + 1.4], spot.slice()];
        mine2 = [AT.party.slice()];
        sfx.hop();
      });
      if (hers) {
        if (hers.length) {
          if (walk(girl, hers, 3.5, dt)) {
            girl.walking = false;
            faceTo(girl, f.x);
          }
        }
        if (mine2.length) {
          if (t > 5.15) walk(f, mine2, 3.5, dt);
          if (!mine2.length) faceTo(f, girl.x);
        }
        lookAt(sx + 0.1, sz + 0.5);
        frame(CLOSE, 0.6);
      } else {
        frame(6, 0.45);
        lookAt(girl.x - ox - 0.3, girl.z - oz + 0.3);
      }
      if (!hers || hers.length || mine2.length) {
        film.b = t;
        return;
      }
      // from here on counted from when both stand in their places
      const u = t - film.b,
        beat = (at, fn) => {
          const key = 'u' + at;
          if (u >= at && !film.done.has(key)) {
            film.done.add(key);
            fn();
          }
        };
      // (near by for her waves; the whole street from the dark on; up to the clock as it wakes, and wide again as the colour comes down;
      // and with the parcels nearer and nearer, till it is only them)
      const sq = fair.parts.square,
        wide = u > DARK && u < ARRIVE,
        // (a little nearer while they turn round; then up to its face, till it has struck and beamed)
        face = u > WAKE - 0.4 && u < STRIKE + 1.6,
        near2 = ease((u - TURN - 0.8) / 4) * (u < STRIKE ? 1 : 0),
        k = ease((u - COME - 1.8) / (ARRIVE - COME - 1.8));
      if (face) frame(9.5, 4.1);
      else if (wide) frame(20.6 - 5.4 * near2 + (CLOSE - 20.6) * k, 3.0 + (0.6 - 3.0) * k);
      else frame(CLOSE, 0.6);
      S.playing().shot.rise = face ? 0.16 : wide ? 0.26 + 0.06 * k : 0.32;
      if (face) lookAt(sx, 9.5);
      else lookAt(sx + 0.1, sz + (wide ? 1.1 - 0.6 * k - 2.4 * near2 : 0.5));
      beat(DARK, () => {
        [cam.x, cam.z] = [film.lookX, film.lookZ];
        S.cut('in the black');
      });
      // the roll lies ready on the ground; it rises with the wand, and at the second wave it is up and away, up the street, to the two under their covers
      if (u < 0.4) rollTo('fee', 'floor', u / 0.4, 0.2);
      else if (u < WAVE2) {
        rollTo('floor', 'floor', 1, 0);
        arm.position.y += Math.max(0, Math.sin((u - WAVE1) * 8)) * 0.14 * Math.max(0, 1 - Math.abs(u - WAVE1 - 0.2) * 2) + LIFT * ease((u - RAISE - 0.3) / 1.2) + (u > RAISE ? Math.sin(u * 13) * 0.04 : 0);
      } else if (u < WAVE2 + 0.6) {
        rollTo('floor', 'up', (u - WAVE2) / 0.6, 0.3, 2);
        arm.position.y += LIFT * (1 - (u - WAVE2) / 0.6);
      }
      else arm.visible = false;
      if (u < WAVE1) {
        f.face = -1;
        pose(u < 0.7 ? 'stand' : 'up');
      }
      beat(WAVE1, () => {
        // the first wave goes wrong: only her own boots
        pink = true;
        pose('swish');
        hiccup(1.1);
        S.confetti(f.x, 0.2, f.z + 0.2, ['#ef5f86', '#f7a8bd'], 16, undefined, 1.6);
      });
      // (time to see them: she looks, and the girl has to laugh)
      if (u > WAVE1 + 0.7 && u < RAISE) pose('boots');
      beat(WAVE1 + 1.6, () => {
        girl.hopV = 1.6;
        sfx.giggle();
      });
      beat(RAISE, () => {
        pose('up');
        sfx.whirr();
      });
      if (u > RAISE && u < WAVE2) f.lean = Math.sin(u * 14) * 0.08;
      beat(WAVE2, () => {
        f.lean = 0;
        pose('swish');
        sfx.whoosh();
      });
      // and with that same swing it gets dark: the night closes in round the star on her wand, and then that goes out as well
      beat(WAVE2 + 0.25, () => sfx.tune('G5 E5 C5 G4 E4 C4:3', 'harp', 0.12, 0.8));
      beat(DARK - 0.2, () => sfx.pop());
      beat(DARK + 0.05, () => {
        film.dim = true;
        S.cut('they go to their places in the black');
        sq?.stage();
        fair.go('party');
        place(AT.party, -1);
        pose('stand');
        girl.view = 'front';
      });
      if (u < DARK + 0.05) {
        const v = u - WAVE2;
        if (v < 0) return;
        const q = ease(v / 0.3),
          c = ease((v - 0.15) / 1.15),
          out = Math.min(1, Math.max(0, (DARK - u) / 0.2));
        // (the star: from over her head to beside her, as she swings)
        return dark.show(Math.min(1, v / 0.4), [], [0, 0], 0, [[f.x + f.face * (0.22 + 0.26 * q), 0.87 - 0.5 * q, f.z + 0.02, 0.5 + 14 * (1 - c) ** 2, out, c]]);
      }
      // (white until the clock strikes)
      if (u < STRIKE) fair.white(true);
      surprise(u, beat, sq);
      if (u > END) stop();
    }, { most: END + 30, then: () => fair.past('party') || fair.go('party') });
  };

  /* ---- the surprise itself, `u` seconds after both have come to their places ----
     nothing; her own eyes, looking about; the fairy's; scissors go through paper, paper is folded, and somebody giggles; everybody's eyes, and all of
     them look at her. They shut. Then, all by themselves, the lights, and nothing but the lights: lantern, lantern, lantern, lantern, along the string,
     and window by window up the street, faster and faster, to the clock. A breath; and there is the whole street, still white. Then they turn round, one
     after the other, each with the houses beside it, quicker and quicker. The clock is the last: one eye, the other, and it strikes. And
     then they come to her, with the two parcels before them */
  const WAVE1 = 1.5, // the one that goes wrong
    RAISE = 4.6, // the wand up again, and the roll with it
    LIFT = 0.75,
    WAVE2 = 6.4, // the swing that makes it dark
    DARK = 8.3, // black; and for a breath nothing at all
    HERS = 9.3, // the girl's eyes
    FAIRYS = 11.0, // the fairy's
    CUT = 12.0, // up the street somebody is being wrapped: scissors through paper, and one more every .62
    FOLD = 14.5, // and the paper folded round, three times
    GIGGLE = 17.1,
    ALL = 18.5, // everybody's eyes, one pair after the other
    SHUT = 22.0,
    LAMPS = 23.4, // the lanterns, so long after each other:
    POSTS = [0, 1.0, 1.85, 2.55],
    STRING = LAMPS + 3.15, // the lamps on the string
    STRUNG = 2.5,
    WINDOWS = STRING + STRUNG + 0.1, // the windows, all of them in so long
    ROWED = 4.4,
    CLOCK = WINDOWS + ROWED + 0.5, // its face, the last light of all
    FULL = CLOCK + 1.7, // everything
    TURN = FULL + 2.2, // they turn round, so long after each other:
    TURNS = [0, 1.5, 2.8, 3.8, 4.6, 5.2],
    WAKE = TURN + 6.6, // before its face
    STRIKE = WAKE + 3.0,
    COME = STRIKE + 3.6,
    ARRIVE = COME + 4.8,
    END = ARRIVE + 2.8;
  // (how far up the street the colour is after each of them has turned)
  const TO = [22.6, 19.2, 15.4, 12.1, 9.3, 4];
  const SCALE = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319, 1568, 1760, 2093];
  const LANDING = [sx, 7.75];
  const surprise = (u, beat, sq) => {
    if (!sq) return;
    const [ox, oz] = W(0, 0);
    /* the eyes */
    let list = [],
      look = [0, 0];
    if (u > HERS && u < SHUT) {
      const more = sq.eyes(),
        n = u < ALL ? 0 : Math.floor((u - ALL) / 0.14),
        hers = [girl.x, girl.H * 0.72, girl.z];
      list = [hers, u > FAIRYS ? [f.x, f.H * 0.68, f.z] : null, ...more.map((e, i) => (i < n ? e : null))];
      // (about her, left and right; up the street, where the scissors are; and then everybody at her)
      look = u < CUT ? [Math.sin((u - HERS) * 3), 0] : u < ALL ? [0.6, u < FOLD ? -0.6 + 0.25 * Math.sin((u - CUT) * 10) : -0.6] : hers;
    }
    beat(HERS, () => sfx.pop());
    beat(FAIRYS, () => (sfx.pop(), hiccup(1.1)));
    // (three long cuts and a short one; and then it goes round them, fold by fold)
    [0, 0.62, 1.24, 1.8].forEach((s, i) => beat(CUT + s, () => sfx.snip(i < 3 ? 0.4 : 0.18)));
    [0, 0.9, 1.8].forEach((s, i) => beat(FOLD + s, () => sfx.fold(i < 2 ? 1 : 0.8)));
    beat(GIGGLE, () => sfx.giggle());
    beat(GIGGLE + 0.6, () => sfx.neigh(1.25, 0.4));
    for (let i = 0; i < 14; i++) beat(ALL + i * 0.14, () => i % 2 || sfx.note([392, 440, 494, 587, 659, 740, 784][i >> 1]));
    beat(SHUT - 0.05, () => sfx.giggle());
    /* the lights, one after the other */
    const holes = [],
      since = at => Math.max(0, Math.min(1, (u - at) / 0.16)),
      // (it flares up a little as it comes on, and settles)
      glow = (at, [x, y, z], r, b) => u > at && holes.push([W(x, z)[0], y, W(x, z)[1], r * (1 + 0.55 * Math.max(0, 1 - (u - at) / 0.5)), b * since(at)]),
      // (the later, the closer together)
      windows = sq.reveal.windows(),
      strungAt = i => STRING + STRUNG * (i / 13) ** 0.85,
      windowAt = i => WINDOWS + ROWED * (i / windows.length) ** 0.62;
    let turned = 0;
    while (turned < 6 && u >= TURN + TURNS[turned]) turned++;
    const c0 = turned > 1 ? TO[turned - 2] : 30,
      colour = turned ? c0 + (TO[turned - 1] - c0) * ease((u - TURN - TURNS[turned - 1]) / 0.6) : 99;
    if (u < STRIKE) sq.reveal.set({ lamps: u < LAMPS ? -1 : 15, string: u < STRING ? 0 : 13, colour });
    // (one beat for each moment: a second one at the same second would never come)
    else beat(STRIKE + 0.001, () => sq.reveal.set(null));
    if (u < FULL + 0.8) {
      sq.reveal.LANTERNS.forEach(([x, z], i) => glow(LAMPS + POSTS[i], [x, 1.8, z], 1.1, 1));
      for (let i = 0; i < 13; i++) glow(strungAt(i), sq.rope.at(1 - (i + 0.5) / 13), 0.5, 1);
      windows.forEach((w, i) => glow(windowAt(i), w, 0.78, 1));
      // (the clock's own face, the last of them)
      const face = sq.clock();
      if (u > CLOCK) holes.push([face[0], face[1], face[2], 1.9 * (1 + 0.4 * Math.max(0, 1 - (u - CLOCK) / 0.6)), 0.95 * since(CLOCK), 2.2]);
    }
    POSTS.forEach((s, i) =>
      beat(LAMPS + s, () => {
        sfx.tick();
        sfx.note(SCALE[i]);
        // (she follows it)
        if (i === 0) girl.hopV = 1.2;
        faceTo(girl, W(sq.reveal.LANTERNS[i][0], 0)[0]);
      })
    );
    for (let i = 0; i < 13; i += 1) beat(strungAt(i), () => sfx.note(SCALE[3 + Math.floor(i / 2)]));
    beat(WINDOWS - 0.05, () => (girl.view = 'back'));
    // (a note for each window; where they come too close together, for as many as one can hear)
    windows.forEach((w, i) =>
      beat(windowAt(i), () => {
        if (u - (film.rang ?? 0) < 0.085) return;
        film.rang = u;
        sfx.note(SCALE[Math.min(15, 5 + Math.floor((i / windows.length) * 11))]);
      })
    );
    beat(CLOCK, () => sfx.tune('G4+C5+E5+G5:3'.replaceAll('+', ' '), 'harp', 0.045));
    /* and there it all is: white, and everybody with their backs to her */
    beat(FULL, () => {
      sfx.tune('C4 G4 C5 E5 G5 C6:3', 'harp', 0.05, 1.2);
      girl.hopV = 1.8;
    });
    beat(FULL + 1.2, () => sfx.giggle());
    /* they turn round */
    TURNS.forEach((s, i) =>
      beat(TURN + s, () => {
        const at = sq.turnOne();
        sfx.whoosh();
        sfx.tune(['C4 E4 G4:2', 'D4 F4 A4:2', 'E4 G4 B4:2', 'F4 A4 C5:2', 'G4 B4 D5:2', 'A4 C5 E5:2'][i], 'trumpet', 0.07, 0.8 + i * 0.08);
        if (!at) return;
        S.confetti(at[0], at[1] + 0.2, at[2] + 0.2, PARTY, 16, undefined, 2);
        girl.hopV = 1.2 + i * 0.12;
      })
    );
    /* all of them but one */
    beat(WAKE + 0.7, () => {
      sq.peek(1);
      sfx.tick();
    });
    beat(WAKE + 1.7, () => {
      sq.peek(2);
      sfx.tick();
    });
    /* it strikes */
    beat(STRIKE, () => {
      fair.white(null);
      sq.turn();
      sfx.cheer();
      sfx.tune('C5 E5 G5 C6:2 G5 C6:3', 'trumpet', 0.16);
      girl.hopV = 2.6;
      const c = sq.clock();
      S.confetti(c[0], c[1], c[2] + 0.4, PARTY, 40, undefined, 3);
    });
    for (let i = 0; i < 5; i++)
      beat(STRIKE + 1.5 + i * 0.28, () => {
        const [x, z] = W(sx, 8.5 + i * 3.4);
        for (const d of [-3.4, 0, 3.4]) S.confetti(x + d, 3.4, z, PARTY, 14, undefined, 2);
      });
    beat(STRIKE + 1.9, () => {
      sfx.clap();
      sq.cheer(3);
    });
    beat(LAMPS + 0.3, () => {
      f.face = -1;
      pose('arms');
    });
    if (u > STRIKE + 0.4 && u < END) pose(Math.floor(u / 0.3) % 2 ? 'cheer' : 'arms');
    /* they come, the two parcels before them */
    film.dim = u < STRIKE;
    beat(COME, () => {
      sq.come();
      sfx.tune('G4 C5 E5 G5 E5 G5 C6:2', 'accordion', 0.17);
    });
    boxes.forEach((b, i) => {
      const k = Math.max(0, Math.min(1, (u - COME - 0.2) / (ARRIVE - COME - 0.2))),
        a = W(LANDING[0] + (i ? 0.72 : -0.72), LANDING[1]),
        z = W(sx + (i ? GAP : -GAP), sz),
        // (it hops: whoever is in it helps)
        p = u * 6.2 + i * 1.3,
        up = k > 0 && k < 1 ? Math.abs(Math.sin(p)) : 0;
      b.x = a[0] + (z[0] - a[0]) * Math.min(1, k * 1.6);
      b.z = a[1] + (z[1] - a[1]) * k;
      b.lift = up * 0.3;
      b.lean = k > 0 && k < 1 ? Math.cos(p) * 0.09 : u < COME ? Math.sin(u * 22 + i) * 0.04 : 0;
      if (up < 0.12 && k > 0 && k < 1 && !b.down) sfx.thud(0.18);
      b.down = up < 0.12;
      if (u > COME + 0.2 && !b.home) {
        b.home = k >= 1;
        sq.push(i, k, Math.abs(Math.cos(p)) * 0.12 * (k < 1 ? 1 : 0));
      }
    });
    beat(COME + 1.8, () => (girl.hopV = 1.8));
    beat(ARRIVE, () => {
      faceTo(girl, W(sx, sz)[0]);
      for (const b of boxes) b.hopV = 1.6;
      sfx.giggle();
      sq.cheer(2);
    });
    // how dark it is: black, whatever lights there are; till all of them are on
    dark.show(1 - ease((u - FULL) / 0.8), list, look, u, holes);
  };

  /* ---- the two parcels: her sister left, her unicorn right ---- */
  const boxes = [-GAP, GAP].map((d, i) => {
    const b = S.figure('pakje-' + i, i ? unicornParcel([]) : sisterParcel(S.sister(), {}, []));
    [b.x, b.z] = W(sx + d, sz);
    b.turns = 0.6;
    // (they look at each other)
    b.face = i ? -1 : 1;
    b.g.visible = false;
    b.onTap = () => tear(i);
    return b;
  });
  /** the parcels where they are unwrapped */
  const home = () =>
    boxes.forEach((b, i) => {
      [b.x, b.z] = W(sx + (i ? GAP : -GAP), sz);
      b.lift = b.lean = 0;
      b.home = false;
    });
  let torn = [0, 0],
    next = [0, 0],
    wrap = null,
    hold = 0,
    // (the last one is out: a moment to see who that is, before they fall into each other's arms)
    seenOut = 0;
  const open = () => torn.map(n => n > 2);
  // (how she feels: fair.mood)
  let lent = false;
  fair.parts.fairy = {
    /** she, and whether somebody else moves her now (at the jetty: fair-jetty.js) */
    f,
    lend: b => (lent = b),
    both: () => open()[0] && open()[1],
    /** from the fairy's no until both screens stand: what is going on here? */
    puzzling: () => film?.name === 'vraagt' && !!film.b && (film.part || 0) < 3 && film.t - film.b > 0.9
  };
  const tear = i => {
    if (torn[i] > 2 || fair.at() !== 'party' || film) return;
    torn[i]++;
    // (whoever is in it goes on by itself: one tap is enough, more go faster)
    next[i] = 1.9;
    const b = boxes[i];
    b.hopV = 1.7;
    S.confetti(b.x, b.H * 0.8, b.z + 0.1, ['#fbf8f0', '#fbf8f0', ...PARTY], torn[i] > 2 ? 34 : 14, undefined, torn[i] > 2 ? 3 : 2);
    sfx.tearOpen();
    if (torn[i] < 3) {
      fair.parts.square?.breath(2);
      b.setFrame(torn[i]);
      if (i) sfx.neigh(1.2, 0.5);
      else sfx.giggle();
      return;
    }
    b.g.visible = false;
    seenOut = 1.4;
    sfx.pop();
    sfx.cheer();
    fair.parts.square?.hurray(b.x, b.z);
    if (!i) {
      const z0 = come(S, me, [b.x, b.z]);
      if (z0) {
        // (she was in it: right there, not from outside the picture)
        S.cut('out of the parcel');
        z0.x = b.x;
        z0.z = b.z;
        z0.hopV = 3;
        z0.view = 'front';
      }
      sfx.giggle();
    } else {
      fair.together();
      hold = 0.35;
      if (S.uni) S.uni.hopV = 3;
      sfx.neigh();
    }
  };
  /** near by: the girl, the two parcels and the fairy, and any tap tears at the parcel nearest to it */
  let way0 = null,
    slow = 0,
    nudge = 0;
  const unwrap = () => {
    const [ox, oz] = W(0, 0);
    [cam.x, cam.z] = W(sx + 0.1, sz + 0.5);
    slow = 0;
    // (a save opened here: she comes to her place on the left of them)
    way0 =
      Math.hypot(girl.x - ox - spot[0], girl.z - oz - spot[1]) > 0.3
        ? [...(girl.x - ox > sx - 2 ? [[sx + 1.6, sz + 1.5], [sx - 1.6, sz + 1.5]] : []), spot.slice()]
        : [];
    girl.walking = false;
    S.play({
      name: 'fee-uitpakken',
      rate: 1.5,
      look: [cam.x, cam.z],
      shot: { fx: 1, fz: 1, lag: 0.9, min: 4, rise: 0.32, ly: 0.75, span: CLOSE },
      touch(d, x) {
        const left = boxes.map((b, i) => [Math.abs(S.onScreen(b.x, 0.8, b.z)[0] - x), i]).filter(([, i]) => torn[i] < 3);
        if (left.length) tear(left.sort((a, b) => a[0] - b[0])[0][1]);
        slow = 0;
        return true;
      },
      step(dt) {
        if (fair.at() !== 'party' || S.where() !== 'regenboog') return S.stopPlay();
        if (way0.length && walk(girl, way0, 3.4, dt)) {
          girl.walking = false;
          faceTo(girl, W(sx, sz)[0]);
        }
        // (nobody comes? They jump about in there, and in the end the paper gives way by itself)
        slow += dt;
        if ((nudge -= dt) < 0) {
          nudge = slow > 6 ? 1.5 : 2.6;
          const i = torn[0] ? 1 : torn[1] ? 0 : Math.random() < 0.5 ? 0 : 1;
          if (!torn[i]) {
            boxes[i].hopV = slow > 6 ? 2.4 : 1.2;
            if (slow > 6) i ? sfx.neigh(1.2, 0.5) : sfx.giggle();
          }
        }
        if (slow > 22) {
          // (the second one waits as long as the first)
          slow = 0;
          tear(torn[0] ? 1 : 0);
        }
      }
    });
  };

  /* all three together; and then they ask her about the star, and about the boat.
     The hug is the one after the hatching (hatch.js): in turns, cheek to cheek, eyes shut, and time for it. First the two sisters; then the
     unicorn trots to her, and she goes down on her knees for it while her sister waits with her hands together. It has a clock of its own (`k`,
     from when the sisters hold each other); the film's stands still till it is over */
  const SISTERS = 4.4,
    TROT = 1.1, // (they let go, and the unicorn comes)
    BABY = 4.8,
    AFTER = SISTERS + TROT + BABY,
    BESIDE = 0.44, // how close two sisters stand in it, and how close the unicorn does
    NEAR = 0.68,
    AFTERWARDS = 0.86,
    ASK = { glad: 6.4, apart: 8.4, turn: 9.2, star: 10.2, dunno: 14.4, look: 17.6, boat: 19, startle: 22.4, innocent: 23.6, after: 25.8, peek: 27.2, hic: 28.6, laugh: 30, end: 32.2 };
  // the baby's drawing in the hug, or null: its own
  let shows = null,
    babyAct = null;
  const takeBaby = u => {
      if (babyAct) return;
      babyAct = { u, act: u.act };
      u.act = tick => (shows && !u.walking ? u.setFrame(babyPose(shows), 'side') : babyAct?.act?.(tick));
    },
    letBaby = () => {
      if (!babyAct) return;
      babyAct.u.act = babyAct.act;
      babyAct.u.with = girl.with = undefined;
      babyAct = shows = null;
    };
  // one paper heart that goes up slowly, swaying, out of the hug
  const heart = new THREE.Mesh(S.heartGeo, new THREE.MeshStandardMaterial({ color: '#f29ab4', emissive: '#f29ab4', emissiveIntensity: 0.35, side: THREE.DoubleSide, roughness: 0.95 }));
  heart.userData.live = heart.userData.walkIn = true;
  heart.visible = false;
  S.root.add(heart);
  let heartT = -1,
    heartAt = [0, 0, 0];
  const heartUp = (x, y, z) => {
      const [ox, oz] = W(0, 0);
      heartAt = [x - ox, y, z - oz];
      heartT = 0;
    },
    heartStep = dt => {
      if (heartT < 0) return;
      heartT += dt;
      const k = heartT / 2.2;
      heart.visible = k < 1;
      if (k >= 1) heartT = -1;
      heart.position.set(heartAt[0] + Math.sin(heartT * 2.6) * 0.06, heartAt[1] + heartT * 0.13, heartAt[2]);
      heart.rotation.z = Math.sin(heartT * 2.6 + 0.6) * 0.18;
      heart.scale.setScalar(Math.max(0.01, 1.3 * Math.min(1, k * 6) * (1 - ease((k - 0.65) / 0.35))));
    };
  let k = -1;
  const PATIENCE = 2.5; // (how long one of them is waited for, and no longer: then it goes on with everybody where they are)
  const reunite = () => {
    const z = S.zus();
    let meet = [],
      waited = 0,
      came = false;
    k = -1;
    const to = (q, x, v, dt) => {
      const d = x - q.x;
      q.walking = Math.abs(d) > 0.02;
      q.x += Math.sign(d) * Math.min(Math.abs(d), v * dt);
      // (seen from the side: walking, her view goes by where she is going)
      if (q.walking) [q.dirX, q.dirZ] = [Math.sign(d), 0];
      // (the stage itself says whether the unicorn's legs go: this tells it)
      if (q === S.uni) q.strolling = q.walking;
      return !q.walking;
    };
    /** the hug, till `k` is at its end */
    const hug = (u, dt) => {
      if (k >= AFTER) return;
      const near2 = !meet.length && !girl.walking,
        was = k,
        at = q => was < q && k >= q;
      if (k < 0) {
        // she runs in before her sister, who turns to her: arms open, and into each other's
        const there = near2 && (!z || to(z, girl.x - BESIDE, 2.2, dt));
        if (z) {
          z.view = 'side';
          z.face = 1;
          // (the smaller of the two before the taller one: both faces to be seen)
          if (near2) z.z += (girl.z + (z.H < girl.H ? 0.05 : -0.05) - z.z) * Math.min(1, dt * 8);
          z.poseName = z.walking ? null : 'omA';
        }
        if (near2) girl.poseName = 'omA';
        if (near2) waited += dt;
        if (there || waited > PATIENCE) {
          k = z ? 0 : SISTERS;
          waited = 0;
        }
      } else k += dt;
      const m = k - SISTERS - TROT,
        squeeze = (q, a) => Math.floor(q / a) % 2 === 1;
      if (k >= 0 && k < SISTERS) {
        for (const q of [girl, z]) q.poseName = squeeze(k, 1.1) ? 'om2' : 'om1';
        z.walking = false;
        // (rocking a little, together)
        z.lean = girl.lean = Math.sin(k * 2.2) * 0.035;
        girl.with = z;
        z.with = girl;
      } else if (k >= SISTERS) {
        // her sister a step back, her hands together; and the girl turns to the unicorn
        if (z) {
          z.lean = 0;
          z.with = undefined;
          const back = to(z, girl.x - 1.0, 1.5, dt);
          z.face = 1;
          z.poseName = back ? 'wacht' : null;
        }
        girl.lean = 0;
        girl.view = 'side';
        girl.face = 1;
        const held = u && m > 0 && m < BABY - 0.6;
        girl.poseName = held ? (squeeze(m, 1.1) ? 'hug2' : 'hug1') : u && m > -0.75 && m < BABY - 0.3 ? 'hugA' : null;
        shows = held ? (squeeze(m, 1.1) ? 'rub2' : 'lean2') : null;
      }
      if (u) {
        u.busy = true;
        u.view = 'side';
        // (it waits a little to the side till it is its turn)
        const its = k >= SISTERS + 0.25 && m < BABY - 0.5;
        // (not before the girl is there, or it went along with her; and afterwards one small step back, to where it stays)
        const there = (near2 || k >= 0) && to(u, girl.x + (its ? NEAR : m > 0 ? AFTERWARDS : 1.35), its ? 1.3 : m > 0 ? 0.6 : 1.6, dt);
        // (the hug waits till it is there, once: what has begun is never taken back)
        if (its && !came && m > -dt) {
          waited += dt;
          came = there || waited > PATIENCE;
          if (!came) k = SISTERS + TROT - dt;
        }
        u.face = -1;
        u.z += (girl.z - 0.14 - u.z) * Math.min(1, dt * 6);
        if (its) {
          u.with = girl;
          girl.with = u;
        }
      }
      if (at(0.25) && z) sfx.giggle();
      if (at(1.1) && z) heartUp(girl.x - BESIDE / 2, 1.42, girl.z + 0.1);
      if (at(1.4) && z) sfx.heart();
      if (at(SISTERS + TROT + 0.3)) sfx.giggle();
      if (at(SISTERS + TROT + 1.2)) heartUp(girl.x + 0.36, 1.12, girl.z + 0.1);
      if (at(SISTERS + TROT + 2.2)) sfx.neigh(1.15, 0.5);
      if (at(SISTERS + TROT + 3.3)) heartUp(girl.x + 0.36, 1.12, girl.z + 0.1);
      if (k >= AFTER) {
        letBaby();
        girl.poseName = null;
        if (z) z.poseName = null;
      }
    };
    play('samen', (now, dt) => {
      const u = S.uni,
        // as long as they hold each other the film's own clock stands still, just before they are glad. Held here, before anything looks at it:
        // on a slow phone one step is long enough to go past that point, and what comes after the hug pulled the unicorn out of it again
        t = (film.t = k < AFTER ? Math.min(now, ASK.glad - 0.05) : now);
      if (u) takeBaby(u);
      heartStep(dt);
      // (close by: this is what it was all for)
      const close = t < ASK.glad;
      frame(close ? 4.9 : t < ASK.apart ? 5.4 : 7.4, close ? 0.28 : t < ASK.apart ? 0.4 : 0.88);
      S.playing().shot.rise = t < ASK.apart ? 0.24 : 0.32;
      lookAt(t < ASK.apart ? sx + (k < SISTERS ? -0.05 : 0.15) : t < ASK.innocent ? sx + 1.15 : sx + 1.5, sz + 0.45);
      once(0, () => {
        sfx.cheer();
        fair.parts.square?.cheer(2.6);
        meet = [[sx - 1.6, sz + 0.95], [sx - 0.02, sz + 0.6]];
      });
      // the girl runs in between the two of them
      if (meet.length && t > 0.1 && walk(girl, meet, 3.6, dt)) {
        girl.walking = false;
        faceTo(girl, girl.x - 1);
      }
      hug(u, dt);
      if (u && !close) {
        // (beside her, and glad)
        to(u, girl.x + AFTERWARDS, 1.6, dt);
        u.view = 'side';
        u.face = t < ASK.turn ? -1 : 1;
        u.lean = 0;
      }
      once(ASK.glad, () => {
        if (u) u.hopV = 2.2;
        sfx.neigh(1.1, 0.7);
        fair.parts.square?.cheer(2.4);
      });
      once(ASK.glad + 0.8, () => {
        girl.view = 'side';
        if (z) z.hopV = 1.8;
        girl.hopV = 2;
      });
      // but... the star! She will know: they turn to the fairy, all three
      const [l, r2] = z && girl.x < z.x ? [girl, z] : [z, girl];
      once(ASK.turn, () => {
        for (const q of [girl, z]) if (q) [q.view, q.face] = ['side', 1];
      });
      if (t < ASK.star) pose(Math.floor(t / 0.45) % 6 < 2 && t < ASK.turn ? 'cheer' : 'arms');
      once(ASK.star, () => {
        if (z) both.show(3.8, l, r2);
        pose('stand');
      });
      // the star? She looks at her one empty hand and at the other. No idea
      once(ASK.dunno, () => {
        pose('dunno');
        f.hopV = 1.1;
        sfx.squeak();
      });
      if (t > ASK.dunno && t < ASK.look) f.lean = Math.sin(Math.min(1, (t - ASK.dunno) / 3) * Math.PI * 2) * 0.11;
      // the two look at each other
      once(ASK.look, () => {
        f.lean = 0;
        pose('stand');
        if (z) [l.face, r2.face] = [1, -1];
      });
      once(ASK.boat - 0.5, () => {
        for (const q of [girl, z]) if (q) q.face = 1;
      });
      // and our boat, then?
      once(ASK.boat, () => z && boat.show(3.4, l, r2));
      // (as it pops, and no sooner: first everybody has seen what they mean)
      once(ASK.startle, () => {
        pose('oops');
        f.hopV = 1.8;
        sfx.squeak();
      });
      // a boat? She has never heard of boats. Hands behind her back, a little tune, and off she goes on tiptoe
      once(ASK.innocent, () => {
        pose('innocent');
        sfx.tune('G5 E5 A5 G5:2 E5 C5 D5 G5:2', 'flute', 0.24, 0.6);
      });
      if (t > ASK.innocent && t < ASK.hic) {
        const k = Math.min(1, Math.max(0, (t - ASK.innocent - 0.5) / 1.9)),
          [x0] = W(...AT.party),
          [x1] = W(...AT.aside);
        f.x = x0 + (x1 - x0) * k;
        f.lift = k > 0 && k < 1 ? Math.abs(Math.sin(k * Math.PI * 4)) * 0.07 : 0;
        f.lean = t < ASK.peek ? Math.sin((t - ASK.innocent) * 4) * 0.13 : 0;
      }
      // the sisters come a step closer, and look at her very hard
      if (t > ASK.after && t < ASK.after + 1) {
        const on = t < ASK.after + 0.6;
        for (const q of [girl, z])
          if (q) {
            q.walking = on;
            if (on) q.x += dt * 1.1;
          }
      }
      if (t > ASK.after + 1 && t < ASK.hic) for (const q of [girl, z]) if (q) q.lean += (-0.1 - q.lean) * Math.min(1, dt * 5);
      // are they still looking? They are
      once(ASK.peek, () => pose('peek'));
      once(ASK.peek + 0.8, () => {
        pose('innocent');
        sfx.tune('G5 E5 C6', 'flute', 0.14, 0.6);
      });
      // and there it nearly slips out
      once(ASK.hic, () => {
        hiccup(1.7);
        pose('hush');
        for (const q of [girl, z]) if (q) q.lean = 0;
      });
      once(ASK.laugh, () => {
        for (const q of [girl, z]) if (q) q.hopV = 1.8;
        sfx.giggle();
        fair.parts.square?.cheer(1.6);
      });
      if (t > ASK.end) {
        stop();
        fair.go('ribbon');
      }
    }, { most: ASK.end + AFTER + 12, then: () => fair.go('ribbon') });
  };

  f.onTap = () => {
    const at = fair.at();
    if (film) return;
    if (at === 'asked' || at === 'paper') {
      return onNose();
    }
    if (at === 'small') return S.walkThen(f.x + 0.7 * (Math.sign(girl.x - f.x) || 1), f.z + 0.1, give, 0.9);
    hic = 0.5;
    hiccup(1.3);
    if (!fair.past('party')) return;
    if (at === 'ribbon') {
      coy = 3.2;
      asked++;
      sfx.tune('G5 E5 A5 G5:2', 'flute', 0.2, 0.5);
    }
    // (and it is catching: whoever stands near hops along)
    fair.parts.square?.cheer(0.7);
    for (const q of [girl, S.uni, S.zus()?.out && S.zus()]) if (q && Math.hypot(q.x - f.x, q.z - f.z) < 7) q.hopV = 1.8;
  };
  covers.forEach((c, i) => {
    c.onTap = () => {
      if (film) return;
      c.stir = 0.5;
      const at = fair.at();
      if (at === 'square') {
        sfx.crumple(0.4);
        alone = 0;
        return S.walkThen(...W(COVERS[i][0] - (i ? 1 : -1) * 1.12, COVERS[i][1] + 0.5), () => ask(i), 0.5);
      }
      behindIt(i);
    };
  });

  // where she is, when a save opens at this step
  const settle = at => {
    busy = null;
    nose = -1;
    strip.g.visible = tube.g.visible = false;
    setScreens(fair.past('asked') && !fair.past('party'));
    idle = 0;
    pt = 0;
    f.lean = 0;
    torn = [0, 0];
    next = [0, 0];
    if (at !== 'party' && S.uni) S.uni.busy = false;
    if (film && !(at === 'party' && film.name === 'krijgt') && !(at === 'asked' && film.name === 'vraagt')) stop();
    if (film) return;
    alone = 0;
    if (at === 'asked' || at === 'paper') {
      place(REST);
    }
    else if (at === 'small') {
      place(AT.wait);
    }
    else if (at === 'party') place(AT.party, -1);
  };
  const byHerself = (at, dt) => {
    idle += dt;
    hic = Math.max(0, hic - dt);
    // (every now and then one gets her, in the middle of everything)
    if (!busy && (toHic -= dt) < 0) {
      toHic = 6 + Math.random() * 6;
      hic = 0.45;
      // (with the roll in her arms the girl hears her from the workshop: that is where she is)
      if (S.audible(f.x, f.z, at === 'small' ? 18 : 8)) hiccup();
      else hic = 0;
    }
    if (busy) {
      if (walk(f, busy, 3.8, dt)) {
        busy = null;
        idle = 0;
      }
      return;
    }
    if (fair.past('ribbon') && Math.hypot(f.x - W(...AT.after)[0], f.z - W(...AT.after)[1]) > 0.1) {
      // (straight from the film: she whistles on till the lion has gone, and then makes off)
      if (Math.hypot(f.x - W(...AT.aside)[0], f.z - W(...AT.aside)[1]) > 0.3) place(AT.after, -1);
      else if (idle > 4) busy = [[1.0, sz - 0.8], AT.after.slice()];
    }
    if (at === 'ribbon') {
      // (she knows nothing. Who taps her again and again sees her lean and look towards the garden's gate)
      f.face = -1;
      coy = Math.max(0, coy - dt);
      const tells = asked > 2 && coy < 2.4 && coy > 1,
        looks = tells || (!coy && idle % 7 > 6);
      // (with all of her: from the square her eyes are too small to be seen going there)
      f.lean += ((tells ? 0.34 : coy > 0 ? Math.sin(coy * 5) * 0.1 : 0) - f.lean) * Math.min(1, dt * 9);
      pose(looks ? 'peek' : 'innocent');
      return;
    }
    if (at === 'party') {
      f.face = -1;
      pose(Math.floor(idle / 0.45) % 6 < 2 ? 'cheer' : 'arms');
      return;
    }
    if (at === 'boat' || at === 'done') {
      pose('stand');
      return;
    }
    // out on the street she waits with open arms, and hops now and then: for the roll. As the girl comes near she cannot keep still
    if (at !== 'small') return;
    f.face = Math.sign(girl.x - f.x) || 1;
    const comes = near(f.x, f.z, 5),
      every = comes ? 0.7 : 2.2;
    pose(comes && Math.floor(idle / 0.35) % 4 === 3 ? 'cheer' : 'arms');
    if (Math.floor(idle / every) !== Math.floor((idle - dt) / every)) f.hopV = comes ? 1.6 : 1.2;
  };

  // (the drawings of the hug, made one by one while she unwraps them)
  let soon = [],
    pause = 0;
  const ahead = dt => {
    if (!soon.length || (pause -= dt) > 0) return;
    pause = 0.2;
    soon.shift()();
  };

  return {
    step({ dt }) {
      wants.step(dt);
      both.step(dt);
      boat.step(dt);
      const at = fair.at();
      if (at !== seen) {
        seen = at;
        pink = fair.past('party');
        settle(at);
        if (at === 'party') {
          const who = S.sister(),
            prints = ownPrints();
          boxes[0].become(sisterParcel(who, S.zus()?.wear || {}, prints, fair.paper()));
          boxes[1].become(unicornParcel(prints, fair.paper()));
          for (const b of boxes) b.setFrame(0);
          soon = [
            ...['omA', 'om1', 'om2', 'hugA', 'hug1', 'hug2'].map(n => () => girl.prime(0, n)),
            ...['omA', 'om1', 'om2', 'wacht'].map(n => () => S.zus()?.prime(0, n)),
            ...['lean2', 'rub2'].map(n => () => S.uni?.prime(babyPose(n)))
          ];
        }
        const under = !fair.past('party');
        if (under) covers[0].become(sisterCover(S.sister()));
        hidden.forEach((q, i) => q.move(COVERS[i][0], under ? COVERS[i][1] : -400));
        lumps.forEach((q, i) => q.move(sx + (i ? GAP : -GAP), at === 'party' ? sz : sz - 400));
      }
      // (nobody has seen her yet, till she comes running)
      const unseen = (at === null || at === 'jungle' || at === 'square') && !film?.here;
      if (unseen) f.g.visible = false;
      else if (gone) f.g.visible = true;
      gone = unseen;
      for (const c of covers) {
        c.g.visible = at !== null && !fair.past('party');
        c.stir = Math.max(0, c.stir - dt);
        const n = c.held ? 3 : c.stir > 0 ? 1 + (Math.floor(c.stir / 0.13) % 2) : 0;
        if (c.frame !== n) c.setFrame(n);
      }
      for (const q of screens) {
        const was = q.stir;
        q.stir = Math.max(0, q.stir - dt);
        if (q.g.visible && (was || film)) q.lay();
        q.solids.forEach((o, k) => o.move(q.x + (k - 1) * 0.8, q.g.visible && !film ? q.z : -400));
      }
      // (not before the light has come to them)
      boxes.forEach((b, i) => (b.g.visible = at === 'party' && torn[i] < 3 && !film?.dim));
      if (S.where() !== 'regenboog') return;
      if (film) return;
      if (at === 'square') stirs(dt);
      else if (at === 'asked' || at === 'paper') work(dt);
      else if (at !== null && at !== 'jungle' && !lent) byHerself(at, dt);
      // (she has brought it all the way: near enough to give it to her)
      if (at === 'small' && near(f.x, f.z, 1.5) && !S.playing()) give();
      if (at === 'party') {
        ahead(dt);
        boxes.forEach((b, i) => {
          if (torn[i] > 2) return;
          if (torn[i]) {
            next[i] -= dt;
            if (next[i] <= 0) tear(i);
          } else {
            // (it cannot keep still)
            puff += dt * 0.5;
            const w = (puff + i * 0.5) % 1;
            b.lean = w < 0.4 ? Math.sin(w * 48) * 0.07 : 0;
          }
        });
        // (out first, she waits beside the other parcel)
        if (S.uni && open()[1]) S.uni.busy = true;
        if (hold > 0 && S.uni) {
          hold -= dt;
          S.uni.x = boxes[1].x;
          S.uni.z = boxes[1].z;
        }
        const z = S.zus();
        if (open()[0] && z && !open()[1]) {
          z.view = 'front';
          if (!z.hop && Math.random() < dt * 1.4) z.hopV = 1.8;
        }
        // (what is out of the paper is not in the way any more)
        lumps.forEach((q, i) => q.move(sx + (i ? GAP : -GAP), torn[i] > 2 ? sz - 400 : sz));
        if (open()[0] && open()[1] && hold <= 0 && (seenOut -= dt) <= 0) {
          if (S.playing()?.name === 'fee-uitpakken') S.stopPlay();
          reunite();
        } else if (!S.playing() && near(...W(sx, sz), 5)) unwrap();
      }
    },
    toys: {
      fee: {
        state: () => ({ alone: +alone.toFixed(1), stirs: covers.map(c => c.stir > 0), here: f.g.visible, film: film?.name ?? null, t: +(film?.t ?? 0).toFixed(1), beat: +(film?.b ? film.t - film.b : 0).toFixed(1), part: film?.part ?? 0, pull: +(film?.pull ?? 0).toFixed(2), by: film?.by ?? null, nose: +nose.toFixed(1), hug: +k.toFixed(2), torn: [...torn], at: [f.x, f.z].map(n => +n.toFixed(1)) }),
        ask,
        give,
        tear
      }
    },
    spots: {
      kamerscherm0: [SCREENS[0][0], 0.8, SCREENS[0][1]],
      kamerscherm1: [SCREENS[1][0], 0.8, SCREENS[1][1]],
      laken0: [COVERS[0][0], 0.7, COVERS[0][1]],
      laken1: [COVERS[1][0], 0.6, COVERS[1][1]],
      pakje0: [sx - 0.95, 0.6, sz],
      pakje1: [sx + 0.95, 0.6, sz]
    }
  };
}
