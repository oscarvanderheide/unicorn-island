// The fairy of the fair (docs/islands/regenboog-fair-plan.md, steps 7, 13 and 14).
//   square   she pulls a scrap of wrapping paper over a big lump under a white sheet; it pops off on the other side, she runs
//            round and pulls again. Somebody comes: the sheet giggles, she jumps in front of it and looks innocent. A bubble:
//            a big parcel. Then she runs to the stage door in the row of fronts and opens it with a hiccup of her wand
//   small    she waits outside that door, both arms out. She has the roll: a push to the middle, two waves of the wand, black,
//            eyes, a giggle, and the surprise (who turns round, and when: fair-square.js)
//   party    two parcels in the girl's own paper, her unicorn and her sister in them. A tap tears some of it off, and whoever is
//            in it goes on by itself. Then all three together, and one thought: the star
//   ribbon   her finger to her lips
// Everything is read from the step (fair.at()), so any of it looks right in a save opened there.
import { E, S as SM, C, U, P, piece, ink, line, eye } from './cut.js';
import { FIGS } from './figures.js';
import { drawKid } from './kids.js';
import { drawPrints, SAMPLE } from './paperworks.js';
import { STAR } from './loststar.js';
import { bubbleOver, bubbleOverTwo } from './bubble.js';
import { come, mine, run } from './sister.js';
import { SPOTS, LINES } from './fair.js';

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
/** the scrap: gay wrapping paper, torn off along two sides, much too small */
const scrapShape = (x, y, w, h) => {
  const n = 6,
    pts = [
      [x, y],
      [x + w, y + 3]
    ];
  for (let i = 1; i < n; i++) pts.push([x + w - (i % 2 ? 6 : -2), y + (h * i) / n]);
  for (let i = 0; i <= n; i++) pts.push([x + w - (w * i) / n, y + h - (i % 2 ? 7 : -1)]);
  return P(pts);
};
const drawScrap = (g, x, y, w, h) => {
  piece(g, SCRAP, scrapShape(x, y, w, h), 0.7);
  for (const [u, v] of [
    [0.2, 0.28],
    [0.55, 0.2],
    [0.84, 0.42],
    [0.36, 0.64],
    [0.68, 0.72]
  ])
    ink(g, SCRAP2, E(x + w * u, y + h * v, w * 0.07, w * 0.07));
};
/* a pose: her two hands (left, right as we see her), the wand's lean in the right one (null: it sticks in her hair), where she looks,
   her mouth, how she leans, her boots. `back`: that arm goes behind her */
const POSES = {
  stand: { l: [62, 178], r: [170, 128], wand: 0.5, look: [3, 1], mouth: 'smile' },
  // both hands on a corner of the scrap, pulling it towards her
  pull: { l: [166, 118], r: [176, 104], look: [6, -2], mouth: 'grit', lean: -0.1 },
  strain: { l: [160, 124], r: [170, 110], look: 'shut', mouth: 'grit', lean: -0.27, legs: [6, 26] },
  oops: { l: [48, 120], r: [176, 112], wand: 0.9, look: 'wide', mouth: 'o', lean: -0.2, legs: [-14, 14] },
  // hands behind her back, looking the other way: who, me?
  innocent: { l: [78, 186], r: [146, 186], back: true, look: [-5, -7], mouth: 'whistle' },
  scrap: { l: [44, 116], r: [150, 180], wand: 2.5, scrap: true, look: [-6, 0], mouth: 'sad' },
  point: { l: [58, 158], r: [184, 146], wand: 1.5, scrap: true, look: [7, 0], mouth: 'smile' },
  arms: { l: [34, 112], r: [190, 112], look: [0, 0], mouth: 'laugh' },
  hug: { l: [150, 162], r: [172, 156], look: 'shut', mouth: 'smile', lean: 0.12, front: true },
  up: { l: [58, 172], r: [160, 88], wand: 0.15, look: [2, -5], mouth: 'smile' },
  swish: { l: [54, 160], r: [186, 158], wand: 1.8, look: [6, 3], mouth: 'o', lean: 0.08 },
  shush: { l: [76, 182], r: [118, 124], look: [4, 0], mouth: 'smile', front: true, ribbon: true },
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
  if (o.front) {
    arm(88, 148, o.l);
    arm(136, 148, o.r);
  }
  if (o.wand !== undefined) wandAt(o.r[0], o.r[1], o.wand);
  if (o.scrap) drawScrap(g, o.l[0] - 40, o.l[1] - 22, 54, 40);
  if (o.ribbon) {
    piece(g, VIOLET, U(C(76, 182, 52, 206, 5), C(52, 206, 40, 240, 5), E(66, 178, 13, 9), E(88, 178, 13, 9)));
  }
  g.restore();
}
/** the fairy: two buns, wings too small for her, boots too big, a star with a face of its own on her wand. She draws a little
 *  smaller than the younger girl */
export const FAIRY = { w: 300, h: 268, size: 1.05, frames: 2 * N, still: true, person: true, draw: drawFairy };

/** the scrap by itself, while it lies over the lump or flies */
export const LAP = { w: 90, h: 66, size: 0.5, frames: 1, thing: true, draw: g => drawScrap(g, 10, 10, 68, 46) };

/** the big white sheet over something. Frames: still, and the two ways it wriggles */
export const DOEK = {
  w: 330,
  h: 214,
  size: 1.62,
  frames: 3,
  still: true,
  thing: true,
  draw(g, f) {
    const s = [0, -9, 9][f],
      up = [0, 7, -6][f];
    // two of them under it: a tall one, and a lower one with something sharp on its head
    const shape = SM([
      [14, 202],
      [30, 120],
      [44 + s, 40 - up],
      [84 + s, 10 - up],
      [128 + s, 34 - up],
      [152, 92],
      [178 - s, 78 + up],
      [206 - s, 62 + up],
      [226 - s, 34 + up],
      [231 - s, 32 + up],
      [246 - s, 68 + up],
      [286 - s, 84 + up],
      [306, 130],
      [318, 202],
      [290, 194],
      [262, 206],
      [230, 194],
      [198, 206],
      [166, 194],
      [134, 206],
      [102, 194],
      [70, 206],
      [42, 194]
    ]);
    piece(g, '#FBFAF7', shape);
    if (!g.colour) return;
    g.save();
    g.beginPath();
    shape(g);
    g.clip();
    // folds, falling from the two heads
    for (const [x0, y0, x1, x2, w] of [
      [70 + s, 60 - up, 48, 40, 12],
      [100 + s, 56 - up, 96, 100, 9],
      [122 + s, 70 - up, 136, 150, 13],
      [200 - s, 98 + up, 188, 180, 11],
      [232 - s, 84 + up, 232, 236, 9],
      [262 - s, 104 + up, 276, 286, 12]
    ])
      ink(
        g,
        'rgba(128,132,168,.26)',
        SM([
          [x0, y0],
          [x1 + w, 150],
          [x2 + w, 212],
          [x2 - w, 212],
          [x1 - w * 0.2, 150]
        ])
      );
    g.restore();
  }
};

/** what she thinks of: a big parcel, all in gay paper, with a bow */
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
/** somebody (`who`: how they are drawn) wrapped in paper with the prints `list`: horn, tail and hooves stick out, or a
 *  ponytail and shoes. Frames: whole, torn down to the eyes, torn down to the middle */
const wrapped = ({ w, h, size }, who, wraps, bow, bowCol, list) => ({
  w,
  h,
  size,
  frames: 3,
  still: true,
  thing: true,
  draw(g, f) {
    who(g);
    const shape = wraps[f];
    piece(g, '#FBF8F0', shape);
    if (g.colour) {
      g.save();
      g.beginPath();
      shape(g);
      g.clip();
      // (large: seen from the other side of the square they must still be her prints)
      drawPrints(g, list, 0, 0, w, h, w * 1.35);
      if (!f) ink(g, bowCol, P([[bow[0] - 6, 0], [bow[0] + 7, 0], [bow[0] + 7, h], [bow[0] - 6, h]]));
      g.restore();
    }
    const [bx, by, x0, x1] = bow;
    piece(
      g,
      bowCol,
      P([
        [x0, by - 6],
        [x1, by - 6],
        [x1, by + 7],
        [x0, by + 7]
      ]),
      0.3
    );
    piece(g, bowCol, U(E(bx - 25, by - 8, 27, 16, 0.35), E(bx + 25, by - 8, 27, 16, -0.35)), 0.8);
    piece(g, bowCol, E(bx, by - 2, 11, 11), 0.7);
  }
});
/** a ragged edge from (x0, y0) to (x1, y1) */
const torn = (x0, y0, x1, y1, n = 9) =>
  Array.from({ length: n + 1 }, (_, i) => [
    x0 + ((x1 - x0) * i) / n,
    y0 + ((y1 - y0) * i) / n + (i % 2 ? 8 : -5) * (i > 0 && i < n ? 1 : 0)
  ]);
export const unicornParcel = list =>
  wrapped(
    FIGS.baby,
    g => FIGS.baby.draw(g, 0),
    [
      SM([
        [52, 172],
        [44, 130],
        [54, 98],
        [90, 88],
        [104, 56],
        [128, 40],
        [164, 40],
        [206, 70],
        [220, 112],
        [182, 134],
        [158, 142],
        [152, 172],
        [104, 180]
      ]),
      P([...torn(60, 96, 206, 118), [184, 136], [158, 144], [150, 174], [104, 178], [56, 172], [46, 130]]),
      P([...torn(48, 128, 158, 136, 8), [152, 174], [104, 178], [56, 172]])
    ],
    [102, 148, 50, 156],
    '#EF6F8E',
    list
  );
export const sisterParcel = (who, wear, list) => {
  const F = FIGS[who],
    k = F.h / 276;
  return wrapped(
    F,
    g => drawKid(g, who, { view: 'side', pose: 'stand', f: 0, wear }),
    [
      SM([
        [54, 236 * k],
        [48, 170 * k],
        [60, 128 * k],
        [62, 78 * k],
        [78, 26 * k],
        [126, 24 * k],
        [156, 64 * k],
        [150, 122 * k],
        [150, 170 * k],
        [146, 236 * k],
        [100, 244 * k]
      ]),
      P([...torn(58, 112 * k, 152, 112 * k, 7), [150, 170 * k], [142, 238 * k], [100, 242 * k], [58, 238 * k], [50, 170 * k]]),
      P([...torn(52, 158 * k, 150, 162 * k, 7), [142, 238 * k], [100, 242 * k], [58, 238 * k]])
    ],
    [100, 180 * k, 50, 150],
    '#4FB3A5',
    list
  );
};

/* ---------------- the black: a dark sheet over the picture, with pairs of eyes on it ---------------- */
function darkness(S) {
  const el = document.body.appendChild(document.createElement('div')),
    pairs = [];
  el.style.cssText = 'position:fixed;inset:0;background:#17131c;opacity:0;visibility:hidden;pointer-events:none;z-index:4;';
  const make = () => {
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;transform:translate(-50%,-50%);transition:none;';
    d.innerHTML =
      '<svg width="44" height="30" viewBox="-22 -15 44 30" style="display:block"><g fill="#fbf8f0"><ellipse cx="-9.5" rx="7.4" ry="10"/><ellipse cx="9.5" rx="7.4" ry="10"/></g><g fill="#2c2433"><circle r="3.9"/><circle r="3.9"/></g></svg>';
    el.append(d);
    const [white, dots] = d.querySelectorAll('g');
    return { d, white, dots };
  };
  return {
    /** `k` how dark (0 .. 1); list: where eyes are open, [x, y, z] in the world, null for a pair that is still shut */
    show(k, list = [], look = [0, 0], t = 0) {
      el.style.visibility = k > 0 ? 'visible' : 'hidden';
      el.style.opacity = k;
      if (k <= 0) return;
      while (pairs.length < list.length) pairs.push(make());
      const big = Math.min(innerWidth, innerHeight * 2) / 640;
      pairs.forEach((p, i) => {
        const at = list[i],
          on = !!at;
        p.d.style.display = on ? 'block' : 'none';
        if (!on) return;
        const [x, y] = S.onScreen(...at),
          // (each blinks in its own time)
          b = (t * 0.55 + i * 0.37) % 1.3,
          shut = b < 0.07 ? 0.12 : 1;
        p.d.style.left = Math.max(26, Math.min(innerWidth - 26, x)) + 'px';
        p.d.style.top = Math.max(24, Math.min(innerHeight - 24, y)) + 'px';
        p.d.style.transform = `translate(-50%,-50%) scale(${big * (i < 2 ? 1.1 : 0.85 + (i % 3) * 0.13)})`;
        p.white.setAttribute('transform', `scale(1 ${shut})`);
        [...p.dots.children].forEach((c, j) => {
          c.setAttribute('cx', (j ? 9.5 : -9.5) + look[0] * 2.8);
          c.setAttribute('cy', look[1] * 4);
          c.setAttribute('r', shut < 1 ? 0 : 3.9);
        });
      });
    }
  };
}

const HEARTS = ['#ef6f8e', '#f7a8bd'],
  PARTY = ['#e98f8f', '#8fc3e0', '#f2d86b', '#8fcf7a', '#b79be3'];
const ease = u => ((u = Math.max(0, Math.min(1, u))), u * u * (3 - 2 * u));

export function fairy(S, fair) {
  const { girl, sfx } = S,
    me = {},
    [sx, sz] = SPOTS.parcels,
    [dx, dz] = SPOTS.stage,
    W = (x, z) => S.at([x, z]);
  // where she stands: beside the lump, at the stage door pointing into it, on its workshop side with open arms (where she who
  // comes with the roll sees her), right of the parcels
  const AT = {
    left: [sx - 1.75, sz + 0.1],
    right: [sx + 1.75, sz + 0.1],
    door: [dx - 2.3, dz - 0.7],
    wait: [dx + 2.1, dz - 0.1],
    party: [sx + 2.7, sz - 0.1],
    // (a step aside of where the three of them have just hugged, behind the end of the ribbon)
    ribbon: [SPOTS.fairy[0] - 1.2, SPOTS.fairy[1] - 0.1]
  };
  // straight through the stage door, which stands askew: a step before it, a step past it
  const DOOR = [
      [dx - 0.8, dz + 0.74],
      [dx + 0.66, dz - 0.61]
    ],
    /** the way from one spot to another, through the door if it lies between them */
    via = (a, b) => [...(a[0] > dx === b[0] > dx ? [] : a[0] > dx ? [DOOR[1], DOOR[0]] : DOOR).map(p => p.slice()), b.slice()];
  const f = S.figure('fee', FAIRY),
    doek = S.figure('laken', DOEK),
    lap = S.figure('lapje', LAP);
  f.turns = 0.6;
  doek.reach = 0.02;
  [doek.x, doek.z] = W(sx, sz);
  lap.g.visible = false;
  // (what stands under the sheet, and then in the parcels, is in her way; gone when they are out)
  const lumps = [-0.95, 0.95].map(d => S.solid({ x: sx + d, z: sz, r: 0.55 }));
  const wants = bubbleOver(S, 'gedachte-pakje', PARCEL, 0, 1.35),
    both = bubbleOverTwo(S, 'gedachte-ster-samen', STAR, 0, 1.3),
    dark = darkness(S);

  const pose = n => {
    const i = fairyPose(n, pink);
    if (f.frame !== i) f.setFrame(i);
  };
  let pink = false,
    // the film that is on: { name, t, step(t, dt) }, and what she does by herself in between
    film = null,
    busy = null,
    idle = 0,
    seen = null,
    puff = 0,
    stride = 0,
    // (her sister beside her on the way to the station: on which side, and is she on her way there)
    hand = 1,
    trots = false,
    // (where the girl has just walked, the newest last: over the narrow bridge her sister comes after her)
    trail = [];
  const near = (x, z, d) => Math.hypot(girl.x - x, girl.z - z) < d;
  const place = ([x, z], face = 1) => {
    [f.x, f.z] = W(x, z);
    f.face = face;
    f.lean = 0;
    f.lift = 0;
  };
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

  /* ---- the lump: she pulls, it pops off on the other side, she runs round it, and pulls there ---- */
  let side = -1,
    pt = 0,
    way = null;
  const work = dt => {
    const c = W(sx, sz);
    pt += dt;
    if (way) {
      if (walk(f, way, 2.5, dt)) {
        way = null;
        side = -side;
        // (it turned once round in the air)
        lap.lean -= side * Math.PI * 2;
        pt = 0;
        f.face = -side;
      }
      return;
    }
    lap.g.visible = true;
    const x0 = c[0] + side * 1.0;
    if (pt < 2.1) {
      // (pulled over it from her side; it creeps, and it is never enough)
      const k = Math.floor(pt / 0.3) % 2;
      place(side < 0 ? AT.left : AT.right, -side);
      pose(k ? 'strain' : 'pull');
      // (from where it came down she pulls it up against the lump again)
      const near = pt < 0.45 ? 1 - Math.exp(-dt * 9) : 1;
      lap.x += (x0 + side * (k ? 0.1 : 0) - lap.x) * near;
      lap.z += (c[1] + 0.12 - lap.z) * near;
      lap.y += (0.62 + (k ? 0.02 : 0) - lap.y) * near;
      lap.floatY = lap.y;
      lap.lean += (side * (0.5 + 0.1 * k) - lap.lean) * near;
      if (pt - dt < 0.02 || (k && Math.floor((pt - dt) / 0.3) % 2 === 0)) S.audible(f.x, f.z, 7) && sfx.rustle(0.4);
    } else if (pt < 2.75) {
      const u = (pt - 2.1) / 0.65;
      if (pt - dt < 2.1) {
        sfx.boing();
        f.hopV = 1.2;
      }
      pose('oops');
      lap.x = x0 + (c[0] - side * 2.0 - x0) * u;
      lap.floatY = lap.y = 0.65 * (1 - u) + 1.5 * Math.sin(u * Math.PI) + 0.02;
      lap.lean = side * 0.5 - side * u * 6.8;
    } else if (pt < 4.0) {
      pose(pt < 3.3 ? 'oops' : 'boots');
      if (pt - dt < 3.3 && pt >= 3.3) hiccup();
    } else way = [[sx + side * 1.75, sz - 0.75], [sx - side * 1.75, sz - 0.75], side < 0 ? AT.right.slice() : AT.left.slice()];
  };

  /* ---- films ---- */
  const cam = { x: 0, z: 0 };
  const play = (name, step, o = {}) => {
    if (film || S.playing()) return;
    [cam.x, cam.z] = [girl.x, girl.z];
    const toy = {
      cinema: true,
      name: 'fee-' + name,
      rate: 1.5,
      look: [girl.x, girl.z],
      shot: { fx: 1, fz: 1, lag: 0.9, ...o },
      touch: () => true,
      step(dt) {
        film.t += dt;
        // (a jump in the story book, or a new round: no film goes on over that)
        if (!fair.at() || S.where() !== 'regenboog') return stop();
        step(film.t, dt);
        const k = 1 - Math.exp(-dt * 2.4);
        if (film?.lookX !== undefined) {
          cam.x += (film.lookX - cam.x) * k;
          cam.z += (film.lookZ - cam.z) * k;
        }
        toy.look = [cam.x, cam.z];
      }
    };
    film = { name, t: 0, done: new Set() };
    girl.walking = false;
    busy = null;
    S.play(toy);
  };
  const stop = () => {
    if (film?.name === 'samen' && S.uni) S.uni.busy = false;
    film = null;
    fair.parts.doorWaits = false;
    girl.walking = false;
    dark.show(0);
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
  let wriggle = 0;

  /* the asking: the sheet giggles, she jumps in front of it; a big parcel; and off to the stage door */
  const ask = () => {
    if (fair.at() !== 'square') return;
    let run1 = null;
    play('vraagt', (t, dt) => {
      if (t < 6) lookAt(sx + 0.2, sz + 1.1);
      once(0, () => {
        faceTo(girl, doek.x);
        // (the door is open from `asked` on; to see it open, it waits for her wand)
        fair.parts.doorWaits = true;
        lap.g.visible = false;
        wriggle = 1.3;
        sfx.giggle();
        way = null;
        pose('oops');
        run1 = [[sx + side * 1.75, sz + 0.75], [sx + 0.15, sz + 0.75]];
      });
      if (t > 0.75 && t < 3.0 && run1.length) {
        if (walk(f, run1, 4.6, dt)) f.hopV = 1.6;
      } else if (t > 0.75 && t < 3.0) {
        faceTo(f, girl.x);
        pose('innocent');
      }
      once(1.7, () => sfx.whistle(0.7));
      once(2.3, () => {
        // (and there it goes again, behind her back)
        wriggle = 0.6;
        sfx.giggle();
      });
      once(3.0, () => {
        faceTo(f, girl.x);
        pose('scrap');
        wants.show(3.1, f, null, 1);
      });
      once(5.6, () => fair.go('asked'));
      once(6.2, () => {
        // (an idea: she knows where there is paper)
        f.face = 1;
        pose('cheer');
        f.hopV = 2.2;
        sfx.ding();
        // (nearer by: from further back the rails of the ride hang in front of the door)
        S.playing().shot.span = 8.4;
        run1 = [[sx + 1.9, sz + 0.8], AT.door.slice()];
      });
      if (t > 6.8 && t < 9.6) {
        if (run1.length) {
          walk(f, run1, 4.6, dt);
          lookAt((f.x - W(0, 0)[0]) * 0.8 + dx * 0.2, dz + 1);
        } else {
          f.face = 1;
          pose('up');
        }
      }
      once(9.6, () => {
        f.face = 1;
        pose('swish');
        hiccup(1.2);
        fair.parts.doorWaits = false;
        sfx.door(1);
        const [x, z] = W(dx, dz);
        S.confetti(x - 0.2, 1.0, z + 0.2, PARTY, 34, undefined, 3);
      });
      if (t > 10.4) pose(Math.floor(t / 0.5) % 2 ? 'point' : 'scrap');
      once(10.5, () => sfx.chime());
      if (t > 12.2) {
        stop();
        idle = 0;
      }
    });
  };

  /* the giving: she hugs the roll, pushes the girl to the middle, waves, waves again, black, eyes, and light */
  const give = () => {
    if (fair.at() !== 'small') return;
    let hers = null,
      mine2 = null;
    const spot = [sx - 2.35, sz + 0.55];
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
      once(1.5, () => (f.hopV = 1.6));
      once(2.3, () => {
        const gx = girl.x - ox,
          gz = girl.z - oz;
        hers = via([gx, gz], [sx + 1.9, sz + 1.5]).slice(gx > sx + 1.5 ? 0 : -1);
        if (gx <= sx + 1.5) hers = [];
        hers.push([sx - 1.2, sz + 1.5], spot.slice());
        // (she pushes: a step behind)
        mine2 = [...via([gx, gz], [sx + 3.2, sz + 1.2]), AT.party.slice()];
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
          if (t > 2.65) walk(f, mine2, 3.5, dt);
          if (!mine2.length) faceTo(f, girl.x);
        }
        // (with them, a little ahead; nearer by at the door, where the rails of the ride hang in front of it)
        const x = girl.x - ox;
        lookAt(Math.max(x - 1.6, sx + 0.2), x > sx + 4 ? girl.z - oz + 0.6 : sz + 1.1);
        if (x < sx + 6) delete S.playing().shot.span;
      } else {
        S.playing().shot.span = 8.4;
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
      lookAt(sx + 0.2, sz + 1.1);
      if (u < 0.9) {
        f.face = -1;
        pose('up');
      }
      beat(0.9, () => {
        // the first wave goes wrong: only her own boots
        pink = true;
        pose('swish');
        hiccup(1.1);
        S.confetti(f.x, 0.2, f.z + 0.2, ['#ef5f86', '#f7a8bd'], 16, undefined, 1.6);
      });
      if (u > 1.5 && u < 3.0) pose('boots');
      beat(3.0, () => {
        pose('up');
        sfx.whirr();
      });
      if (u > 3.0 && u < 4.0) f.lean = Math.sin(u * 14) * 0.08;
      beat(4.0, () => {
        f.lean = 0;
        pose('swish');
        sfx.whoosh();
      });
      // black, within a third of a second
      const k = ease((u - 4.2) / 0.3) * (1 - ease((u - 7.9) / 0.22));
      beat(4.6, () => {
        fair.parts.square?.hold();
        fair.go('party');
        place(AT.party, -1);
        pose('cheer');
        girl.view = 'front';
      });
      if (u > 4.2) {
        const v = u - 4.6,
          n = v < 0.5 ? 0 : v < 1.05 ? 1 : v < 1.6 ? 2 : v < 2.1 ? 4 : 99,
          eyes = [
            [girl.x, girl.H * 0.72, girl.z],
            [f.x, f.H * 0.68, f.z],
            ...(fair.parts.square?.eyes() || [])
          ];
        const list = eyes.map((e, i) => (i < n ? e : null));
        // (they look left, right, and then straight at us)
        dark.show(k, list, [v < 2.2 ? Math.sin(v * 3.4) : 0, 0], v);
      }
      beat(5.3, () => sfx.pop());
      beat(6.2, () => sfx.pop());
      beat(7.0, () => sfx.giggle());
      beat(8.0, () => {
        fair.parts.square?.turn();
        S.cut('the light comes on');
        sfx.cheer();
        sfx.tune('C5 E5 G5 C6:2 G5 C6:3', 'flute', 0.16);
        const [x, z] = W(sx, sz);
        for (const d of [-4, 0, 4]) S.confetti(x + d, 3.0, z - 0.6, PARTY, 34, undefined, 3);
        girl.hopV = 2.6;
      });
      beat(8.9, () => {
        sfx.clap();
        fair.parts.square?.cheer(4);
        const [x, z] = W(sx, sz);
        S.confetti(x, 3.2, z, PARTY, 40, undefined, 3.4);
      });
      if (u > 8 && u < 10.6) pose(Math.floor(u / 0.3) % 2 ? 'cheer' : 'arms');
      if (u > 10.6) {
        faceTo(girl, W(sx, sz)[0]);
        stop();
      }
    });
  };

  /* ---- the two parcels: her sister left, her unicorn right ---- */
  const boxes = [-0.95, 0.95].map((d, i) => {
    const b = S.figure('pakje-' + i, i ? unicornParcel([]) : sisterParcel(S.sister(), {}, []));
    [b.x, b.z] = W(sx + d, sz);
    b.turns = 0.6;
    b.g.visible = false;
    b.onTap = () => tear(i);
    return b;
  });
  let torn = [0, 0],
    next = [0, 0],
    wrap = null,
    hold = 0;
  const open = () => torn.map(n => n > 2);
  const tear = i => {
    if (torn[i] > 2 || fair.at() !== 'party' || film) return;
    torn[i]++;
    // (whoever is in it goes on by itself: one tap is enough, more go faster)
    next[i] = 1.15;
    const b = boxes[i];
    b.hopV = 1.7;
    S.confetti(b.x, b.H * 0.8, b.z + 0.1, ['#fbf8f0', '#fbf8f0', ...PARTY], torn[i] > 2 ? 34 : 14, undefined, torn[i] > 2 ? 3 : 2);
    sfx.rustle(1);
    if (torn[i] < 3) {
      b.setFrame(torn[i]);
      if (i) sfx.neigh(1.2, 0.5);
      else sfx.giggle();
      return;
    }
    b.g.visible = false;
    sfx.pop();
    fair.parts.square?.cheer(2);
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
  /* all three together, and one thought */
  const reunite = () => {
    const z = S.zus();
    play('samen', (t, dt) => {
      const u = S.uni,
        [ox] = W(0, 0);
      lookAt(girl.x - ox + 0.4, sz + 0.9);
      once(0, () => {
        girl.view = 'side';
        sfx.cheer();
        fair.parts.square?.cheer(5);
      });
      // (they run to her: her sister on one side, her unicorn close on the other)
      const zx = girl.x + 0.72,
        zz = girl.z + 0.04;
      if (z && t < 6.5) {
        const there = run(z, zx, zz, dt, 3.4);
        if (there) {
          z.walking = false;
          faceTo(z, girl.x);
          faceTo(girl, z.x);
        }
      }
      if (u) u.busy = true;
      if (u) {
        const tx = girl.x - 0.78,
          tz = girl.z + 0.12,
          d = Math.hypot(tx - u.x, tz - u.z),
          st = Math.min(d, 3.2 * dt);
        u.walking = d > 0.05;
        if (d > 0.01) {
          u.x += ((tx - u.x) / d) * st;
          u.z += ((tz - u.z) / d) * st;
          u.dirX = (tx - u.x) / d;
          u.dirZ = (tz - u.z) / d;
          if (Math.abs(tx - u.x) > 0.1) faceTo(u, tx);
        }
        if (d < 0.05) faceTo(u, girl.x);
      }
      once(1.7, () => {
        S.confetti(girl.x + 0.3, 1.5, girl.z + 0.1, HEARTS, 14, S.heartGeo, 2);
        sfx.heart();
        girl.hopV = 2;
      });
      once(2.2, () => z && (z.hopV = 2));
      once(2.6, () => {
        if (u) u.hopV = 2.4;
        sfx.neigh(1.1, 0.7);
      });
      // but... the star!
      once(4.0, () => z && both.show(3.4, girl.x < z.x ? girl : z, girl.x < z.x ? z : girl));
      if (t > 7.6) {
        if (u) u.busy = false;
        stop();
        fair.go('ribbon');
      }
    });
  };

  f.onTap = () => {
    const at = fair.at();
    if (film) return;
    if (at === 'square') return S.walkThen(...W(sx - 1.6, sz + 1.2), ask, 1.6);
    if (at === 'asked' || at === 'paper') {
      wants.show(3, f, null, -1);
      f.hopV = 1.6;
      sfx.squeak();
      return;
    }
    if (at === 'small') return S.walkThen(f.x + 0.7, f.z + 0.1, give, 1.4);
    hiccup();
  };
  doek.onTap = () => {
    wriggle = 0.8;
    sfx.giggle();
    if (fair.at() === 'square') S.walkThen(...W(sx - 1.6, sz + 1.2), ask, 1.6);
  };

  // where she is, when a save opens at this step
  const settle = at => {
    busy = way = null;
    idle = 0;
    pt = 0;
    side = -1;
    f.lean = 0;
    torn = [0, 0];
    next = [0, 0];
    if (film && !(at === 'party' && film.name === 'krijgt') && !(at === 'asked' && film.name === 'vraagt')) stop();
    if (film) return;
    if (at === 'jungle' || at === 'square') place(AT.left);
    else if (at === 'asked' || at === 'paper') place(AT.door);
    else if (at === 'small') {
      // (she has heard it: through the door, and there she is)
      place(AT.door);
      busy = via(AT.door, AT.wait);
    }
    else if (at === 'party') place(AT.party, -1);
    else if (at === 'ribbon' && Math.hypot(f.x - W(...AT.party)[0], f.z - W(...AT.party)[1]) < 1)
      // (from the parcels she runs there, where somebody can see it)
      busy = [[sx - 0.6, sz - 0.9], [sx - 2.6, sz - 0.9], AT.ribbon.slice()];
    if (at === 'asked' || at === 'small') idle = 9;
  };
  const byHerself = (at, dt) => {
    idle += dt;
    const [ox, oz] = W(0, 0),
      gx = girl.x - ox,
      gz = girl.z - oz,
      inside = gx < dx - 0.5 && gz < LINES.wall.z;
    if (busy) {
      if (walk(f, busy, 3.8, dt)) {
        busy = null;
        idle = 0;
      }
      return;
    }
    if (at === 'ribbon') {
      if (Math.hypot(f.x - W(...AT.ribbon)[0], f.z - W(...AT.ribbon)[1]) > 0.3) place(AT.ribbon);
      faceTo(f, girl.x);
      f.face = -1;
      pose('shush');
      return;
    }
    if (at === 'party') {
      f.face = -1;
      pose(Math.floor(idle / 0.45) % 6 < 2 ? 'cheer' : 'arms');
      return;
    }
    if (at === 'boat' || at === 'done') {
      if (Math.hypot(f.x - W(...AT.ribbon)[0], f.z - W(...AT.ribbon)[1]) > 0.3) place(AT.ribbon);
      pose('stand');
      return;
    }
    // at the door. She who does not come is fetched: into the picture, a squeak, and back to the door
    const home = at === 'small' ? AT.wait : AT.door,
      far = Math.hypot(f.x - W(...home)[0], f.z - W(...home)[1]) > 0.2;
    if (far) {
      if (idle < 1.9) {
        f.face = at === 'small' ? Math.sign(girl.x - f.x) || 1 : 1;
        pose(at === 'small' ? 'arms' : Math.floor(idle / 0.45) % 2 ? 'point' : 'scrap');
      } else if (at === 'small') {
        if (!inside) busy = via([f.x - ox, f.z - oz], home);
      } else busy = [home.slice()];
      return;
    }
    f.face = at === 'small' ? Math.sign(girl.x - f.x) || 1 : 1;
    if (at === 'small') {
      pose('arms');
      if (Math.floor(idle / 0.7) !== Math.floor((idle - dt) / 0.7)) f.hopV = 1.3;
    } else if (at === 'paper') pose(Math.floor(idle / 0.4) % 2 ? 'arms' : 'cheer');
    else pose(Math.floor(idle / 0.8) % 2 ? 'point' : 'scrap');
    if (inside && idle > 11 && gx < dx - 4.2 && !S.playing()) {
      busy = via([f.x - ox, f.z - oz], [Math.min(gx + 1.7, dx - 3), Math.max(LINES.fronts.north + 1.4, gz + 0.35)]);
      sfx.squeak();
    }
  };

  return {
    step({ dt }) {
      wants.step(dt);
      both.step(dt);
      const at = fair.at();
      if (at !== seen) {
        seen = at;
        pink = fair.past('party');
        settle(at);
        if (at === 'party') {
          const who = S.sister();
          boxes[0].become(sisterParcel(who, S.zus()?.wear || {}, fair.prints().length ? fair.prints() : SAMPLE));
          boxes[1].become(unicornParcel(fair.prints().length ? fair.prints() : SAMPLE));
          for (const b of boxes) b.setFrame(0);
        }
        const lying = !fair.past('ribbon');
        lumps.forEach((q, i) => q.move(sx + (i ? 0.95 : -0.95), lying ? sz : sz - 400));
      }
      doek.g.visible = at !== null && !fair.past('party');
      boxes.forEach((b, i) => (b.g.visible = at === 'party' && torn[i] < 3));
      if (S.where() !== 'regenboog') return;
      if (at !== 'square' || film) lap.g.visible = false;
      // the sheet
      wriggle = Math.max(0, wriggle - dt);
      const n = wriggle > 0 ? 1 + (Math.floor(wriggle / 0.13) % 2) : 0;
      if (doek.frame !== n) doek.setFrame(n);
      if (film) return;
      if (at === 'square') {
        work(dt);
        const [x, z] = W(sx, sz);
        if (near(x, z, 2.9) && !S.playing()) ask();
      } else if (at !== null && at !== 'jungle') byHerself(at, dt);
      // (well within sight of each other is near enough: she comes running the last bit)
      if (at === 'small' && near(f.x, f.z, 2.7) && !S.playing()) give();
      if (at === 'party') {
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
        if (open()[0] && open()[1] && hold <= 0) reunite();
      }
      // (her sister runs along with them, from the parcels to the boat)
      if ((at === 'ribbon' || at === 'boat') && !S.playing()) {
        if (!mine(S, me)) come(S, me, [girl.x + 1.2, girl.z + 0.6]);
        const z = S.zus();
        if (z && mine(S, me)) {
          // (on the side of her where the unicorn is not)
          const u = S.uni && !S.uni.away ? S.uni.x - girl.x : -1;
          if (u * hand > 0.45) hand = -hand;
          const end = trail[trail.length - 1];
          if (!end || Math.hypot(end[0] - girl.x, end[1] - girl.z) > 0.35) trail.push([girl.x, girl.z]);
          if (end && Math.hypot(end[0] - girl.x, end[1] - girl.z) > 2) trail.length = 0;
          if (trail.length > 14) trail.shift();
          const gap = Math.hypot(z.x - girl.x, z.z - girl.z),
            wrong = (z.x - girl.x) * hand < 0.3,
            [tx, tz] = [girl.x + hand * 1.2, girl.z + 0.3],
            C = LINES.canal,
            [wx] = W(C.x, 0),
            narrow = Math.abs(girl.x - wx) < C.half + 1.7 || !S.room(tx, tz);
          // (at the station not before the boat: a tap on it would be for her)
          const [bx, bz] = W(SPOTS.platform[0] + 2.4, SPOTS.platform[1] + 0.3);
          if (Math.hypot(girl.x - bx, girl.z - bz) < 3.4 && Math.hypot(z.x - bx, z.z - bz) < 5) {
            if (trots || Math.hypot(z.x - bx, z.z - bz) > 0.5) trots = !run(z, bx, bz, dt, 3.4);
            else z.walking = false;
          } else if (narrow) {
            const back = trail.findLast(([x, z1]) => Math.hypot(x - girl.x, z1 - girl.z) > 1.1);
            if (back && gap > 1.3) trots = !run(z, back[0], back[1], dt, 3.4);
            else z.walking = trots = false;
          } else if (gap > 2 || wrong || trots) trots = !run(z, tx, tz, dt, 3.4);
          else z.walking = false;
        }
      }
    },
    toys: {
      fee: {
        state: () => ({ film: film?.name ?? null, t: +(film?.t ?? 0).toFixed(1), beat: +(film?.b ? film.t - film.b : 0).toFixed(1), torn: [...torn], at: [f.x, f.z].map(n => +n.toFixed(1)) }),
        ask,
        give,
        tear
      }
    },
    spots: {
      fee: [AT.left[0], 0.6, AT.left[1]],
      laken: [sx, 0.8, sz],
      pakje0: [sx - 0.95, 0.6, sz],
      pakje1: [sx + 0.95, 0.6, sz]
    }
  };
}
