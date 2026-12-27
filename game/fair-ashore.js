// The shore before the jungle (docs/islands/regenboog-fair-plan.md, step 2): the island has thrown her into the sea, and a wave rolls her onto the
// sand. One quiet way along the water, west and round the corner, to where the wood opens. A minute ago all this was the bottom of the sea: the sand
// still lies in ripples, coral and weed stand on it and drip.
//   film      down she comes, under and up again; the wave; she sits up, spits out a small fish, and sees that there is nobody
//   holes     three holes in the sand with sea under them, which sigh by turns. She stands on one: all of it comes out of the next. She stays there: up
//             she goes. Now and then the small fish comes along
//   fair.parts.ashore = { film() }
import { THREE, WATER_Y, slab, blob, paper, whiteEdge, ribbon, rng } from './kit.js';
import { piece, line, E, S as SM, C, P } from './cut.js';
import { FIGS } from './figures.js';
import { drawKid } from './kids.js';
import { PROPS } from './people.js';
import { bubbleOver } from './bubble.js';
import { picture } from './fair-jungle.js';
import { inset } from './lands.js';
import { SPOTS } from './fair.js';

/* ---------------- flat drawings ---------------- */
const SISTERS = ['anna', 'fenna'];
// whom she misses: her sister and their unicorn. Frame n: what sister n of SISTERS sees
const MISSED = {
  w: 330,
  h: 260,
  frames: 2,
  coat: true,
  draw(g, f = 0) {
    g.save();
    g.translate(0, 6);
    drawKid(g, SISTERS[1 - f], { view: 'front' });
    g.restore();
    g.save();
    g.translate(104, 40);
    g.scale(1.05, 1.05);
    FIGS.baby.draw(g, 0);
    g.restore();
  }
};
// a coral like a small bare tree
const branchCoral = (c1, c2) => ({
  w: 220,
  h: 230,
  draw(g) {
    const arm = (col, x, y, a, l, r, n) => {
      const x1 = x + Math.sin(a) * l,
        y1 = y - Math.cos(a) * l;
      if (n)
        for (const d of [-0.55, 0.5]) arm(col, x + (x1 - x) * 0.8, y + (y1 - y) * 0.8, a + d, l * 0.72, r * 0.8, n - 1);
      piece(g, col, C(x, y, x1, y1, r, r * 0.82), 0.4);
    };
    for (const [x, a] of [
      [84, -0.5],
      [142, 0.55]
    ])
      arm(c2, x, 214, a, 64, 12, 1);
    arm(c1, 112, 216, 0.02, 80, 15, 2);
    piece(
      g,
      c2,
      SM([
        [56, 230],
        [70, 206],
        [112, 198],
        [156, 208],
        [170, 230],
        [112, 236]
      ]),
      0.6
    );
  }
});
// a coral like a fan: one short foot, and arms side by side that fork at the end
const fanCoral = (c1, c2) => ({
  w: 250,
  h: 210,
  draw(g) {
    for (const [back, col] of [
      [1, c2],
      [0, c1]
    ])
      for (let i = 0; i < 7 - back; i++) {
        const a = -1.25 + (i + back * 0.5) * 0.417,
          l = (back ? 150 : 132) - Math.abs(a) * 26 + (i % 2) * 12,
          x = 125 + Math.sin(a) * l,
          y = 186 - Math.cos(a) * l;
        piece(g, col, C(125, 180, x, y, 7, 9), 0.4);
        for (const d of [-0.34, 0.3])
          piece(g, col, C(x, y, x + Math.sin(a + d) * 24, y - Math.cos(a + d) * 24, 9, 8), 0.3);
      }
    piece(g, c1, C(125, 176, 125, 206, 13, 18), 0.5);
  }
});
// long weed, fallen over now that no water holds it up
const weed = {
  w: 260,
  h: 90,
  draw(g) {
    for (const [x, x1, y1, col] of [
      [120, 14, 60, '#5d7f56'],
      [136, 246, 58, '#6b8f5e'],
      [126, 60, 26, '#6b8f5e'],
      [132, 204, 24, '#5d7f56'],
      [128, 128, 12, '#7da06a']
    ])
      piece(
        g,
        col,
        SM([
          [x - 12, 88],
          [(x + x1) / 2 - 8, y1 - 16],
          [x1, y1 - 4],
          [x1 + (x1 < x ? -6 : 6), y1 + 12],
          [(x + x1) / 2 + 6, y1 + 14],
          [x + 14, 90]
        ]),
        0.5
      );
  }
};
// a rock out of the sea: three uneven sheets of card, cut with straight edges, and weed hanging over its top
const rock = (v, wet) => ({
  w: 300,
  h: 230,
  draw(g) {
    const R = rng(v * 17 + 5),
      n = () => (R() - 0.5) * 20,
      // [the left foot, the top's two corners, the right shoulder and foot]
      sheet = (x0, x1, top, lean) => {
        const w = x1 - x0;
        return P([
          [x0, 236],
          [x0 + w * 0.04 + n() * 0.4, top + (236 - top) * 0.52],
          [x0 + w * 0.2, top + 30 + n()],
          [x0 + w * (0.42 + lean), top + n() * 0.3],
          [x0 + w * (0.64 + lean), top + 12 + n() * 0.5],
          [x0 + w * 0.88, top + 52 + n()],
          [x1 - 4 + n() * 0.3, top + (236 - top) * 0.62],
          [x1, 236]
        ]);
      };
    piece(g, '#8b829b', sheet(8, 292, 14, 0), 0);
    piece(g, '#a096ae', sheet(20, 200, 74, -0.08), 0.8);
    piece(g, '#b1a8be', sheet(118, 284, 124, 0.06), 0.8);
    if (wet)
      for (const [x, y, l, c] of [
        [104, 36, 58, '#5d7f56'],
        [130, 24, 88, '#6b8f5e'],
        [158, 24, 62, '#5d7f56'],
        [184, 34, 76, '#6b8f5e']
      ])
        piece(g, c, C(x, y, x + (x - 145) * 0.3, y + l, 13, 6), 0.7);
  }
});
// the wave that brings her in: a high back, its top curling over to the left
const WAVE = {
  w: 460,
  h: 190,
  draw(g) {
    piece(
      g,
      '#5f9fae',
      SM([
        [0, 190],
        [40, 128],
        [120, 62],
        [230, 26],
        [330, 40],
        [410, 104],
        [460, 190],
        [230, 200]
      ]),
      0
    );
    piece(
      g,
      '#7fbcc0',
      SM([
        [10, 192],
        [70, 136],
        [150, 86],
        [240, 60],
        [320, 78],
        [380, 130],
        [430, 192],
        [220, 200]
      ]),
      0.8
    );
    for (const [x, y, r] of [
      [34, 138, 18],
      [62, 108, 22],
      [96, 80, 24],
      [134, 56, 26],
      [178, 38, 27],
      [224, 28, 26],
      [268, 28, 23],
      [308, 38, 19]
    ])
      piece(g, '#fbf7ee', E(x, y, r, r * 0.86), 0.5);
    for (const [x, y] of [
      [130, 140],
      [230, 118],
      [320, 146]
    ])
      line(g, '#a9d5d6', 6, [
        [x - 26, y + 10],
        [x, y],
        [x + 28, y + 8]
      ]);
  }
};
// a jet out of a hole: strips of paper that go up side by side and fall over at the top, each with a white end
const JET = {
  w: 200,
  h: 260,
  draw(g) {
    const strip = (to, top, col, r) => {
      const at = k => [100 + to * k * k, 262 - top * (1 - (1 - 1.28 * k) ** 2)];
      for (let i = 0; i < 14; i++)
        piece(g, col, C(...at(i / 14), ...at((i + 1) / 14), r * (0.8 + i / 40), r * (0.8 + (i + 1) / 40)), i ? 0 : 0.5);
      piece(g, '#fbf7ee', E(...at(1), r * 1.25, r * 1.25), 0.4);
    };
    for (const [to, top, col, r] of [
      [-80, 178, '#7fbcc0', 9],
      [80, 172, '#7fbcc0', 9],
      [-54, 214, '#a9d5d6', 10],
      [56, 208, '#a9d5d6', 10],
      [-24, 238, '#cfe8ea', 10],
      [22, 242, '#e8f4f6', 11]
    ])
      strip(to, top, col, r);
  }
};

/* ---------------- where ---------------- */
/** where she comes down in the sea (the set's measure) */
export const FALL = [5.4, 52.6];
export const LOW = -0.24;
const HOLES = [
    [-8.6, 46.6],
    [-11.4, 45.5],
    [-14.0, 47.0]
  ],
  WATER = ['#cfeaf0', '#ffffff', '#9fd3e0'];

export function ashore(S, fair, BEACH) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]);
  const lie = (pts, top, thick, col, edge = whiteEdge) => {
    const m = slab(pts, top, thick, paper(col), edge);
    root.add(m);
    return m;
  };
  /* ---- the sand: wet at the water, a dry sheet on it, and a sheet as a step up into the wood ---- */
  lie(inset(BEACH, -0.75), LOW - 0.17, 0.5, '#bfa98c');
  lie(BEACH, LOW, 0.5, '#e4d2b4');
  lie(inset(BEACH, 1.15), LOW + 0.025, 0.02, '#eee0c6');
  const STEP = blob(-26.9, 41.7, 2.5, 1.5, 871, 40, 0.05);
  lie(STEP, LOW / 2, 0.2, '#eadabc');
  S.floor(LOW / 2, STEP);
  S.floor(LOW + 0.025, BEACH, 0.3);
  // the ripples of the sea's bottom
  for (const [x, z, l, k] of [
    [-2.6, 47.6, 2.6, 1],
    [-1.8, 47.95, 2.0, 2],
    [-3.0, 48.3, 1.6, 3],
    [-6.0, 44.6, 2.2, 4],
    [-5.6, 44.95, 2.8, 5],
    [-17.6, 47.4, 2.8, 6],
    [-18.4, 47.75, 2.2, 7],
    [-17.8, 48.1, 1.5, 8],
    [-23.4, 45.2, 2.2, 9],
    [-24.0, 45.55, 1.7, 10]
  ])
    lie(
      ribbon(
        [
          [x - l / 2, z + 0.06],
          [x - l / 5, z - 0.07],
          [x + l / 5, z + 0.07],
          [x + l / 2, z - 0.05]
        ],
        0.12,
        880 + k
      ),
      LOW + 0.045,
      0.02,
      '#d9c4a2'
    );

  /* ---- what the sea left: rocks that shut the shore in the east, and along it three small groups, each of its own kind ---- */
  const put = (key, D, x, z, h, flip, border = 4) => {
    const m = picture('fair-' + key, D, h, border, 1, true);
    m.position.set(x, LOW, z);
    if (flip) m.rotation.y = Math.PI;
    root.add(m);
    return m;
  };
  const pink = branchCoral('#e79a90', '#cf7d78'),
    lilac = fanCoral('#d9b3d6', '#bb8fbd'),
    amber = branchCoral('#e6b878', '#cc9857');
  put('rots1', rock(1, true), 5.7, 43.9, 2.7);
  put('rots2', rock(2, false), 7.0, 45.2, 2.1, true);
  put('rots3', rock(3, true), 5.5, 46.6, 1.45);
  put('rots2', rock(2, false), 3.9, 44.0, 1.25);
  put('koraal1', pink, 2.75, 44.3, 1.15);
  put('wier', weed, 3.7, 47.7, 0.5);
  put('koraal2', lilac, -5.2, 43.75, 1.35);
  put('koraal2', lilac, -4.2, 43.95, 0.8, true);
  put('wier', weed, -6.4, 44.0, 0.42, true);
  put('rots3', rock(3, true), -18.6, 43.8, 1.0, true);
  put('koraal3', amber, -19.9, 44.0, 1.3);
  put('koraal1', pink, -17.6, 44.05, 0.75, true);
  // out in the water in the west the same rocks, high: behind them lie the wall and the garden, which are still a secret
  for (const [k, x, z, h, flip] of [
    [2, -38.2, 36.6, 4.3, false],
    [1, -33.9, 37.4, 5.0, true],
    [3, -36.2, 38.4, 2.0, false]
  ])
    put('rots' + k, rock(k, k !== 2), x, z, h, flip).position.y = WATER_Y - 0.3;
  // (nobody lands on them, and the boat keeps off)
  S.floor(WATER_Y, [
    [-41.0, 36.2],
    [-31.4, 36.2],
    [-31.4, 38.8],
    [-41.0, 38.8]
  ]);
  S.wall(-36.2, 37.5, 5.0, 1.5);
  // (the rocks, as far as the water)
  S.wall(6.2, 45.6, 2.9, 2.0);
  S.wall(6.6, 48.6, 1.9, 1.6);

  /* ---- the water's edge: two thin sheets that slide up the wet sand and back, by turns ---- */
  // (from the rocks round to the corner in the west)
  const edge = inset(BEACH, -0.45).filter((p, i) => i > 3 && i < 80 && i % 3 === 0),
    wash = [0, 1].map(i => {
      const m = slab(
        ribbon(edge, 0.95 - i * 0.2, 895 + i, 0.2),
        LOW - 0.13 + i * 0.03,
        0.03,
        paper(i ? '#e8f4f6' : '#a9d5d6'),
        whiteEdge
      );
      m.castShadow = false;
      m.userData.live = m.userData.walkIn = true;
      root.add(m);
      return m;
    });

  /* ---- what moves in the film ---- */
  const loose = (key, D, h, border) => {
    const m = picture(key, D, h, border);
    m.userData.live = m.userData.walkIn = true;
    m.visible = false;
    m.raycast = () => {};
    root.add(m);
    return m;
  };
  // (the splash where she goes in: the jet of the holes, but wide)
  const plons = loose('fair-plons', JET, 2.1, 4);
  const wave = loose('fair-golf', WAVE, 1.75, 4),
    missing = bubbleOver(S, 'gedachte-alleen', MISSED, 0, 1.55, 'pick'),
    fish = S.figure('kustvisje', { ...PROPS.vis, size: 0.42 });
  fish.thing = true;
  fish.g.visible = false;
  let clock = 0,
    film = -1,
    // the small fish on its way: [[x, z, y], ...] hop by hop
    hops = null,
    hopT = 0;
  const between = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a))),
    soft = k => k * k * (3 - 2 * k),
    drops = (x, z, y, n, up) => S.confetti(ox + x, y, oz + z, WATER, n, undefined, up),
    to = (x, z, y) => {
      girl.x = ox + x;
      girl.z = oz + z;
      girl.lift = y - girl.y;
    },
    send = way => {
      hops = way;
      hopT = 0;
      fish.g.visible = true;
      fish.face = way[1][0] < way[0][0] ? -1 : 1;
    };
  const fishStep = dt => {
    if (!hops) return;
    hopT += dt / 0.62;
    if (hopT >= 1) {
      hops = hops.slice(1);
      hopT = 0;
      if (hops.length < 2) {
        const [x, z] = hops[0];
        drops(x, z, WATER_Y + 0.2, 10, 2);
        sfx.blub();
        hops = null;
        fish.g.visible = false;
        return;
      }
      sfx.hop();
      fish.face = hops[1][0] < hops[0][0] ? -1 : 1;
    }
    const [a, b] = hops,
      k = hopT;
    fish.x = ox + a[0] + (b[0] - a[0]) * k;
    fish.z = oz + a[1] + (b[1] - a[1]) * k;
    fish.floatY = fish.y = a[2] + (b[2] - a[2]) * k + Math.sin(k * Math.PI) * (a[3] || 0.45);
    fish.lean = (k - 0.5) * 1.3 * -fish.face;
  };

  /* She has come down in the sea: gone under; up again, a big breath, and a look round; then the wave takes her along and rolls her onto the
     sand, and goes back without her. She lies there; sits up; something is in her cheeks: a small fish, which hops off into the water. She shakes the
     sea out of her hair, gets up, and looks one way and the other. Nobody. She thinks of whom she misses */
  const [HX, HZ] = SPOTS.ashore,
    T = {
      up: 1.5,
      wave: 4.0,
      take: 5.0,
      sand: 7.2,
      sits: 9.4,
      spit: 11.0,
      shake: 13.2,
      stand: 14.4,
      miss: 17.2,
      end: 22.2
    },
    // first the sea, where she came down; and as the wave takes her, the sand
    OUT = {
      ax: ox + 3.4,
      az: oz + 51.4,
      fx: 0.4,
      fz: 0.4,
      lag: 1,
      span: 10,
      tall: 8.5,
      rise: 0.24,
      riseTall: 0.36,
      ly: 0.25,
      fy: 0,
      dof: 0.4,
      range: 5
    },
    SEEN = {
      ax: ox + 1.6,
      az: oz + 47.6,
      fx: 0.25,
      fz: 0.15,
      lag: 1,
      span: 11,
      tall: 8.5,
      rise: 0.23,
      riseTall: 0.36,
      ly: 0.75,
      fy: 0,
      dof: 0.4,
      range: 4
    };
  const washed = {
    cinema: true,
    shot: OUT,
    rate: 1.5,
    step(dt) {
      const was = film,
        at = s => was < s && film >= s;
      film += dt;
      const t = film;
      washed.shot = t < T.take ? OUT : SEEN;
      const [fx, fz] = FALL;
      girl.walking = false;
      girl.view = 'side';
      if (t < T.take) {
        // under, and up again like a cork
        const deep = t < 0.5 ? -1.5 * soft(between(t, 0, 0.5)) : -1.5 * (1 - soft(between(t, T.up - 0.35, T.up + 0.2)));
        to(fx, fz, WATER_Y - 0.5 + deep + (t > T.up ? Math.sin((t - T.up) * 3.2) * 0.07 : 0));
        girl.lean = t > T.up ? Math.sin((t - T.up) * 2.3) * 0.09 : 0;
        girl.poseName = t > T.up && t < T.up + 0.9 ? 'up' : null;
        girl.face = t < 2.7 ? -1 : t < 3.7 ? 1 : -1;
        if (at(0.05)) drops(fx, fz, WATER_Y + 0.2, 34, 4.2);
        if (at(T.up)) {
          sfx.splash();
          drops(fx, fz, WATER_Y + 0.3, 18, 3);
        }
        // (bubbles, where she is)
        if (t > 0.6 && t < T.up && Math.floor(t * 5) !== Math.floor((t - dt) * 5)) sfx.blub();
      }
      {
        // up fast, and falling back slower
        const k = t < 0.22 ? soft(t / 0.22) : 1 - soft(between(t, 0.35, 1.15));
        plons.visible = t < 1.15;
        plons.position.set(fx, WATER_Y - 0.35, fz + 0.1);
        plons.scale.set(0.8 + 0.7 * soft(between(t, 0, 0.9)), Math.max(0.02, k), 1);
      }
      if (at(T.wave)) sfx.gust();
      {
        const k = between(t, T.wave - 0.6, T.sand),
          e = k < 0.42 ? k * 0.72 : 0.3024 + (k - 0.42) * 1.2028,
          high = between(t, T.wave - 0.6, T.take) * (1 - soft(between(t, T.sand - 0.7, T.sand + 0.3)));
        wave.visible = high > 0.02;
        if (wave.visible) {
          wave.position.set(
            fx + 3.4 + (HX + 1.1 - fx - 3.4) * e,
            WATER_Y - 0.5 + e * 0.25,
            fz + 0.5 + (HZ + 0.45 - fz - 0.5) * e
          );
          wave.scale.set(1 + 0.25 * (1 - high), 0.12 + 0.88 * high, 1);
        }
        if (t >= T.take && t < T.sand) {
          // over and over in its foam
          const q = soft(between(t, T.take, T.sand));
          to(
            fx + (HX - fx) * q,
            fz + (HZ - fz) * q,
            WATER_Y - 0.45 + Math.sin(q * Math.PI) * 0.75 + (LOW - WATER_Y + 0.45) * q
          );
          girl.poseName = 'up';
          girl.face = -1;
          girl.lean = q * (Math.PI * 2 + Math.PI / 2);
          if (Math.floor(t * 7) !== Math.floor((t - dt) * 7)) drops(girl.x - ox, girl.z - oz, WATER_Y + 0.4, 4, 2);
        }
      }
      if (at(T.sand)) {
        sfx.splash();
        sfx.puff();
        drops(HX, HZ, LOW + 0.1, 20, 2.4);
      }
      if (t >= T.sand) to(HX, HZ, LOW + 0.025 + (t < T.sits ? 0.16 : 0));
      if (t >= T.sand && t < T.sits) {
        // flat on her front, one breath, two
        girl.poseName = null;
        girl.face = -1;
        girl.lean = Math.PI / 2 - 0.02 * Math.sin((t - T.sand) * 4);
      }
      if (t >= T.sits) {
        girl.lean =
          t < T.spit
            ? 0
            : t < T.spit + 0.35
              ? 0.16
              : t > T.shake && t < T.stand - 0.2
                ? Math.sin((t - T.shake) * 26) * 0.13
                : 0;
        girl.poseName = t < T.stand ? 'sit' : null;
        girl.face = t < 15.4 ? -1 : t < 16.6 ? 1 : -1;
        if (at(T.sits)) sfx.squeeze();
        if (at(T.spit - 0.7)) sfx.gulp();
        if (at(T.spit)) {
          (sfx.ptoo || sfx.pop)();
          drops(HX - 0.3, HZ, LOW + 0.75, 12, 1.6);
          send([
            [HX - 0.3, HZ + 0.05, LOW + 0.72, 0.4],
            [HX - 1.3, HZ + 0.5, LOW + 0.05, 0.5],
            [HX - 1.7, HZ + 1.6, LOW + 0.02, 0.55],
            [HX - 1.5, HZ + 3.6, WATER_Y, 0.4]
          ]);
        }
        if (t > T.shake && t < T.stand - 0.2 && Math.floor(t * 12) !== Math.floor((t - dt) * 12))
          drops(HX, HZ, LOW + 0.8, 5, 1.8);
        if (at(T.shake)) sfx.shake ? sfx.shake() : sfx.rustle();
      }
      if (at(T.miss)) missing.show(4.2, girl, null, 1, Math.max(0, SISTERS.indexOf(girl.kid)));
      if (t > T.end) over();
    }
  };
  const over = () => {
    film = -1;
    wave.visible = false;
    girl.poseName = null;
    girl.lean = girl.lift = 0;
    girl.face = -1;
    if (S.playing() === washed) S.stopPlay();
  };
  fair.parts.ashore = {
    film() {
      film = 0;
      S.play(washed);
    }
  };

  /* ---------------- the holes: the sea is still under the sand, and breathes ---------------- */
  const holes = HOLES.map(([x, z], i) => {
    const g = new THREE.Group(),
      jet = picture('fair-straal', JET, 1.5, 3),
      rim = slab(blob(x, z, 0.46, 0.34, 901 + i, 44, 0.05), LOW + 0.07, 0.06, paper('#d9c4a2'), whiteEdge),
      hole = slab(blob(x, z, 0.21, 0.13, 905 + i, 32, 0.05), LOW + 0.078, 0.02, paper('#6d5a49'), paper('#6d5a49'));
    rim.userData.walkIn = hole.userData.walkIn = jet.userData.walkIn = true;
    jet.userData.live = true;
    jet.raycast = () => {};
    jet.position.set(x, LOW + 0.06, z + 0.02);
    jet.visible = false;
    g.add(rim, hole);
    root.add(g, jet);
    // `high`: how high its water stands; `goal`: how high it wants to; `left`: for how long
    const q = { i, x, z, g, jet, high: 0, goal: 0, left: 0, n: 0 };
    S.tap(g, () => !S.playing() && S.walkThen(ox + x, oz + z, () => {}, 0.12), 'zeegat' + i);
    return q;
  });
  let turn = 0,
    wait = 2,
    held = 0,
    on_ = -1;
  const blow = (q, high, secs) => {
    q.goal = high;
    q.left = secs;
    q.n++;
    drops(q.x, q.z, LOW + 0.15, high > 0.6 ? 10 : 4, 1.2 + high * 1.6);
    high > 0.6 ? sfx.whoosh() : sfx.puff();
  };
  const holesStep = dt => {
    const here = S.playing() ? -1 : holes.findIndex(q => Math.hypot(girl.x - ox - q.x, girl.z - oz - q.z) < 0.42);
    if (here !== on_) {
      // (she steps off it: what was kept in comes out)
      if (on_ >= 0) blow(holes[on_], 0.75, 0.5);
      if (here >= 0) {
        holes[here].goal = holes[here].left = 0;
        sfx.squeeze();
        wait = 0.45;
      }
      on_ = here;
      held = 0;
    }
    wait -= dt;
    if (here >= 0) {
      held += dt;
      if (wait <= 0) {
        // all of it out of another one, each time a little higher
        const q = holes[(here + 1 + (turn++ % 2)) % holes.length];
        blow(q, Math.min(1.25, 0.85 + held * 0.12), 1.1);
        wait = 1.7;
        if (turn % 3 === 0 && !hops) {
          const r = holes[3 - here - q.i];
          send([
            [q.x, q.z, LOW + 0.9, 0.9],
            [r.x, r.z, LOW + 0.05, 0]
          ]);
        }
      }
      // too much for one girl: up she goes
      if (held > 4.6) {
        held = 0;
        girl.hopV = 5;
        blow(holes[here], 0.9, 0.55);
        sfx.boing();
      }
    } else if (wait <= 0) {
      const near = Math.abs(girl.x - ox - holes[1].x) < 9 && girl.z - oz > 41;
      if (near) blow(holes[turn++ % holes.length], 0.32, 0.45);
      wait = 1.5 + (turn % 3) * 0.5;
    }
    for (const q of holes) {
      q.left -= dt;
      if (q.left <= 0) q.goal = 0;
      q.high += (q.goal - q.high) * Math.min(1, dt * (q.goal > q.high ? 9 : 5));
      q.jet.visible = q.high > 0.04;
      if (q.jet.visible) q.jet.scale.set(0.45 + q.high * 0.55, q.high * (1 + Math.sin(clock * 17 + q.i) * 0.05), 1);
    }
  };

  return {
    step({ dt }) {
      missing.step(dt);
      clock += dt;
      if (S.where() !== 'regenboog') return;
      if (film >= 0 && S.playing() !== washed) over();
      wash.forEach((m, i) => (m.position.z = -0.42 + 0.5 * Math.sin(clock * 0.75 + i * 2.4)));
      fishStep(dt);
      holesStep(dt);
    },
    toys: {
      aangespoeld: {
        state: () => ({
          film: +film.toFixed(2),
          standing: on_,
          high: holes.map(q => +q.high.toFixed(2)),
          blown: holes.map(q => q.n),
          fish: !!hops
        }),
        film: () => fair.parts.ashore.film()
      }
    },
    spots: Object.fromEntries(HOLES.map(([x, z], i) => ['zeegat' + i, [x, LOW + 0.1, z]])),
    shots: [
      {
        name: 'aangespoeld',
        zone: [-33, 41.4, 9, 53],
        pad: 0.3,
        ax: -10,
        az: 45.6,
        fx: 1,
        fz: 0.35,
        lag: 0.9,
        span: 13,
        tall: 8.5,
        rise: 0.21,
        riseTall: 0.34,
        ly: 0.7,
        fy: 1,
        dof: 0.45,
        range: 4
      }
    ]
  };
}
