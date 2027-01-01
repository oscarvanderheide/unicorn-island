// The shore before the jungle (docs/islands/regenboog-fair-plan.md, step 2): the island has thrown her into the sea, and a wave rolls her onto the
// sand. One quiet way along the water, west and round the corner, to where the wood opens. A minute ago all this was the bottom of the sea: the sand
// still lies in ripples, coral and weed stand on it and drip.
//   film      under water, and up again like a cork; she floats, looks round, a small fish jumps over her; three waves, each higher than the one before.
//             The third takes her along and rolls her onto the sand; she sits up, spits out the small fish, and sees that there is nobody
//   the waves are rows of paper sea that only come up and go down, one after the other (`swell`): that is all that moves
//   holes     three holes in the sand with sea under them, which sigh by turns. She stands on one: all of it comes out of the next. She stays there: up
//             she goes. Now and then the small fish comes along
//   fair.parts.ashore = { film() }
import { THREE, WATER_Y, slab, card, blob, paper, whiteEdge, ribbon, rng } from './kit.js';
import { piece, line, E, S as SM, C, P } from './cut.js';
import { FIGS } from './figures.js';
import { drawKid } from './kids.js';
import { PROPS } from './people.js';
import { bubbleOver } from './bubble.js';
import { picture } from './fair-jungle.js';
import { inset } from './lands.js';
import { SPOTS } from './fair.js';
import { waterSheet } from './watersheet.js';
import { somersault, readySomersault, middleOf } from './somersault.js';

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
/* the waves that bring her in. `HIGH`: how high a row stands out of the sea in its middle, x steps from there */
const WIDE = 12,
  HIGH = x => Math.exp(-((x / 2.7) ** 2));
// the foam on top of the last one: it comes up from behind the row
const CREST = {
  w: 640,
  h: 150,
  draw(g) {
    for (let i = 0; i < 15; i++) {
      const x = (i - 7) / 2.15;
      piece(g, '#fbf7ee', E(320 + x * 84, 118 - 84 * (HIGH(x) - 0.12), 34 - Math.abs(i - 7) * 1.6, 27 - Math.abs(i - 7) * 1.4), i ? 0.5 : 0);
    }
  }
};
// a jet out of a hole: strips of paper that go up side by side and fall over at the top, each with a white end
export const JET = {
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
export const FALL = [2.6, 53.6];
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
  S.floor(LOW / 2, STEP).tread = 'sand';
  S.floor(LOW + 0.025, BEACH, 0.3).tread = 'sand';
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
  /* a wave is ten rows of card, each just before a row of the sea, in its colours. They come up and go down again by turns, from far out to the shore */
  const ROWS = 10,
    // (how far such a row lies under water at rest, its middle)
    DEEP = 1.9,
    rows = [...Array(ROWS)].map((_, i) => {
      const pts = [[-WIDE / 2, -1.7]];
      for (let k = 0; k <= 60; k++) {
        const x = (k / 60 - 0.5) * WIDE;
        pts.push([x, HIGH(x) + Math.sin(x * 2.1 + i * 2.3) * 0.05 + Math.sin(x * 0.8 + i * 1.3) * 0.03]);
      }
      pts.push([WIDE / 2, -1.7]);
      const g = new THREE.Group(),
        m = card(pts, 0.05, paper(['#5f9fae', '#6fb0b8', '#4f8ea2', '#7fbcc0', '#5a97a8'][i % 5]), whiteEdge),
        foam = picture('fair-schuimkop', CREST, 150 / 84, 3);
      foam.position.z = -0.05;
      m.castShadow = foam.castShadow = false;
      g.add(m, foam);
      g.userData.live = g.userData.walkIn = true;
      for (const q of [m, foam]) {
        q.userData.live = q.userData.walkIn = true;
        q.raycast = () => {};
      }
      g.visible = false;
      root.add(g);
      return { g, foam };
    });
  // the water that runs up the sand with her and back: a sheet and its white rim. It swells out of the water's edge and shrinks back into it, so it has no
  // sides of its own
  const tongue = ['#fbf7ee', '#93cbcf'].map((col, i) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 30, 18), paper(col, { side: THREE.DoubleSide }));
    m.receiveShadow = true;
    m.userData.live = m.userData.walkIn = true;
    m.raycast = () => {};
    m.frustumCulled = false;
    m.visible = false;
    root.add(m);
    return { m, i };
  });
  /** the water's edge at `x` */
  const all = inset(BEACH, -0.45);
  const coast = x => {
    let z = -1e9;
    for (let i = 0; i < all.length; i++) {
      const [a, b] = [all[i], all[(i + 1) % all.length]];
      if (a[0] === b[0] || (x - a[0]) * (x - b[0]) > 0) continue;
      z = Math.max(z, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]));
    }
    return z;
  };
  /** so far up the sand (in steps), round `x0` */
  const runUp = (x0, far) => {
    for (const { m, i } of tongue) {
      m.visible = far > 0.02;
      if (!m.visible) continue;
      const p = m.geometry.attributes.position,
        rim = i ? 0 : 0.17;
      for (let c = 0; c <= 30; c++) {
        const u = c / 15 - 1,
          x = x0 + u * (3.5 + rim * 1.5),
          foot = coast(x) + 0.12,
          // (round in front, with small scallops, and thin at both ends)
          h = (far + rim) * (1 - Math.abs(u) ** 2.6) ** 1.5 * (1 + 0.035 * Math.cos(u * 14));
        for (let r = 0; r <= 18; r++) {
          const z = foot - h * (1 - r / 18),
            // (over the edge of the dry land and down to the water)
            down = soft(between(z, foot - 0.75, foot - 0.3));
          p.setXYZ(r * 31 + c, x, LOW + 0.05 - 0.13 * down + i * 0.012, z);
        }
      }
      p.needsUpdate = true;
      m.geometry.computeVertexNormals();
    }
  };
  const missing = bubbleOver(S, 'gedachte-alleen', MISSED, 0, 1.55, 'pick'),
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
    // (over her head it goes slower: a jump to look at)
    hopT += dt / (hops[0][4] || 0.62);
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

  /* She has come down in the sea, and the picture is under water (watersheet.js). It sinks away, and up she comes, a big breath; she floats, looks one way
     and the other, and round at the island that was not there before. A small fish jumps over her. Then the waves: one that lifts her, a higher one, and
     one that takes her along and rolls her onto the sand, and goes back without her. She lies there; sits up; something is in her cheeks: the small
     fish, which hops off into the water. She shakes the sea out of her hair, gets up, and looks one way and the other. Nobody. She thinks of whom she
     misses. Then she looks up again, glad: along the water there is a way */
  const [HX, HZ] = SPOTS.ashore,
    T = {
      clear: 0.7,
      up: 1.7,
      left: 2.9,
      right: 4.1,
      back: 5.3,
      fish: 6.7,
      waves: [
        // [when it comes up far out, how high, how long it takes to the shore]
        [7.5, 0.34, 2.7],
        [9.6, 0.56, 2.7],
        [11.9, 1.05, 3.0]
      ],
      roll: 14.45,
      sand: 15.75,
      sits: 17.9,
      spit: 19.4,
      shake: 21.5,
      stand: 22.7,
      other: 23.7,
      miss: 25.4,
      glad: 30.1,
      end: 31.7
    },
    // first the sea, where she came down; and as the wave takes her, the sand
    OUT = {
      ax: ox + 1.9,
      az: oz + 51.6,
      fx: 0.4,
      fz: 0.4,
      lag: 1,
      span: 11,
      tall: 9,
      rise: 0.25,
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
  /** the waves at time `t`: every row as high as the wave that passes there. How high she is lifted at (x, z); `row0` the row of the sea right before her */
  let row0 = 0;
  const ROW = 0.75,
    FAR = 4.0,
    LAST = -5.1,
    where = ([from, , long], t) => FAR + (LAST - FAR) * between(t, from, from + long),
    swell = (at, t) =>
      T.waves.reduce((sum, q, i) => {
        const p = between(t, q[0], q[0] + q[2]);
        if (p <= 0 || p >= 1) return sum;
        const high = q[1] * soft(between(p, 0, 0.26)) * (1 - soft(between(p, 0.86, 1)));
        return sum + high * Math.exp(-(((at - where(q, t)) / (i === 2 ? 1.15 : 1)) ** 2));
      }, 0),
    seaRows = t =>
      rows.forEach(({ g, foam }, i) => {
        const at = (i - 5) * ROW,
          high = swell(at, t);
        g.visible = high > 0.015;
        g.position.set(FALL[0], -0.56 - DEEP + 0.9 * between(high, 0, 0.12) + high, row0 + at + 0.05);
        // (the last one carries foam)
        foam.position.y = -0.62 - 0.55 * (1 - soft(between(high, 0.55, 0.95)));
        foam.visible = high > 0.5;
      });
  const washed = {
    cinema: true,
    shot: OUT,
    rate: 1.1,
    step(dt) {
      const was = film,
        at = s => was < s && film >= s;
      film += dt;
      const t = film;
      washed.shot = t < T.roll - 0.5 ? OUT : SEEN;
      // (all under water, and it sinks away)
      waterSheet().show(t < 0.25 ? 1 : 1 - soft(between(t, 0.25, 0.25 + T.clear)), t + 1);
      const [fx, fz] = FALL;
      if (!row0) {
        // (right behind a row of the sea, which hides her as far as her shoulders)
        row0 = (S.seaCrest(ox + fx, oz + fz)?.z ?? oz + fz) - oz;
        readySomersault(girl);
      }
      const hz = row0 - 0.08;
      girl.walking = false;
      girl.view = 'side';
      seaRows(t);
      if (t < T.roll) {
        // under, and up again like a cork
        const v = t - T.up,
          last = where(T.waves[2], t),
          taken = t > T.waves[2][0] + 0.5 && last < -0.1,
          deep = v < -0.3 ? -1.6 : v < 0 ? -1.6 + 1.6 * soft((v + 0.3) / 0.3) : 0.42 * Math.exp(-2.6 * v) * Math.sin(v * 7),
          z = taken ? Math.max(LAST + 0.6, last) : 0,
          calm = 1 - 0.7 * between(t, T.waves[2][0], T.waves[2][0] + 1);
        to(fx, hz + z, WATER_Y - 0.5 + deep + swell(z, t) + (v > 0.8 ? Math.sin((v - 0.8) * 2.6) * 0.06 * calm : 0));
        girl.lean = v > 0.6 ? Math.sin((v - 0.6) * 1.9) * 0.08 : 0;
        girl.poseName = (v > -0.3 && v < 0.9) || last < 1.2 ? 'up' : null;
        girl.face = t < T.right ? -1 : t < T.back ? 1 : -1;
        if (t < T.left && v > 0.9) girl.view = 'front';
        if (t > T.back && t < T.fish - 0.15) girl.view = 'back';
        // (after the fish, as it goes over; and out to sea: what is coming there?)
        if (t > T.fish - 0.15 && t < T.fish + 0.55) girl.face = 1;
        if (t > T.waves[2][0] - 0.2 && last > 1.2) girl.view = 'front';
        if (at(T.up - 0.1)) {
          sfx.splash();
          drops(fx, hz + 0.1, WATER_Y + 0.3, 24, 3.2);
        }
        if (at(T.up + 0.9)) sfx.sigh();
        if (at(T.fish - 0.3)) {
          sfx.splash(0.6);
          drops(fx + 1.9, hz + 0.3, WATER_Y + 0.2, 8, 1.8);
          send([
            [fx + 1.9, hz + 0.25, WATER_Y - 0.35, 1.75, 1.25],
            [fx - 1.7, hz + 0.25, WATER_Y - 0.35, 0]
          ]);
        }
        if (at(T.waves[0][0] + 0.9)) sfx.swish(1.5);
        if (at(T.waves[1][0] + 0.9)) sfx.swish(3);
        if (at(T.waves[2][0] + 0.3)) sfx.gust();
        if (taken && at(T.waves[2][0] + 1.6)) sfx.giggle();
        // (bubbles, where she is)
        if (t < T.up && Math.floor(t * 5) !== Math.floor((t - dt) * 5)) sfx.blub();
      }
      // it breaks: up the sand it runs with her, over and over, and slides back into the sea
      {
        const q = between(t, T.roll - 0.35, T.sand + 0.1),
          home_ = between(t, T.sand + 0.55, T.sand + 2.6);
        if (q > 0 && home_ < 1) runUp(1.2, 4.3 * (1 - (1 - q) ** 1.7) * (1 - soft(home_)));
        else for (const { m } of tongue) m.visible = false;
      }
      if (at(T.roll)) {
        sfx.splash(1.8);
        drops(fx, 49.4, WATER_Y + 0.7, 22, 2.8);
      }
      if (t >= T.roll && t < T.sand) {
        // (one turn and a quarter: she ends flat on her front, her head to the left. Her card turns about her middle)
        const q = between(t, T.roll, T.sand),
          e = 1 - (1 - q) ** 1.5,
          mid = middleOf(girl),
          // (from where the wave has her)
          w0 = Math.max(LAST + 0.6, where(T.waves[2], T.roll)),
          z0 = hz + w0,
          y0 = WATER_Y - 0.5 + swell(w0, T.roll),
          y1 = LOW + 0.185 - mid;
        girl.face = -1;
        to(fx + (HX - mid - fx) * e, z0 + (HZ - z0) * e, y0 + (y1 - y0) * soft(between(q, 0, 0.55)) + Math.sin(Math.min(1, q / 0.5) * Math.PI) * 0.12);
        somersault(girl, 0.06 + 0.94 * q, 1.25);
        if (Math.floor(t * 8) !== Math.floor((t - dt) * 8)) drops(girl.x - ox, girl.z - oz + 0.1, LOW + 0.25, 4, 1.8);
      }
      if (at(T.sand)) somersault(girl, null);
      if (at(T.sand)) {
        sfx.puff();
        drops(HX - 0.6, HZ, LOW + 0.1, 10, 1.6);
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
        girl.face = t < T.other ? -1 : t < T.other + 1.2 ? 1 : -1;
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
      // (she shakes it off: a hop, and on along the water)
      if (at(T.glad + 0.35)) {
        girl.hopV = 2.2;
        sfx.hop();
      }
      if (t > T.end) over();
    }
  };
  const over = () => {
    film = -1;
    row0 = 0;
    waterSheet().show(0);
    somersault(girl, null);
    for (const { g } of rows) g.visible = false;
    for (const { m } of tongue) m.visible = false;
    girl.poseName = null;
    girl.lean = girl.lift = 0;
    girl.face = -1;
    if (S.playing() === washed) S.stopPlay();
  };
  fair.parts.ashore = {
    /** the holes in the sand, and the sea out of hole `i` (the flatfish swims over them) */
    holes: HOLES,
    blow: i => blow(holes[i], 1.25, 0.6),
    /** she thinks of her sister and her unicorn (fair.js `mood`) */
    sad: () => film > T.miss - 0.5 && film < T.glad,
    film() {
      film = 0;
      row0 = 0;
      waterSheet().show(1, 1);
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
        // (its west end has a picture of its own: fair-flatfish.js)
        zone: [-22.2, 41.4, 9, 53],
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
