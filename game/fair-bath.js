// The ball bath in the garden of the fair (docs/islands/regenboog-garden.md): an oval pit dug into the lawn, full to the brim with
// loose balls, with a soft cushion round it.
//   walking   she hops over the cushion and sinks in up to her chest. She goes slowly, the balls press against her, well up before
//             her and flow back behind her
//   a tap     in the balls is a place to go, and every time she goes there another way: fair-bath-moves.js
//   the steps  three soft steps where the path runs up to the pit, bent like its cushion: a tap (or walking on against the lowest), and she goes
//             to their foot, hops up them block by block, and jumps off the highest into the balls. She goes right under, balls fly up and come
//             down round her, and up she comes. Her sister waits on the path, and then comes up them after her. Nobody walks through them
//   the horn  while her unicorn wades about, a ball sticks on its horn, and another; at three it shakes its head and off they fly
//   thrown    what lands on the cushion, the steps or the hedge rolls in again; what lands on the lawn stays there, close by, to be kicked about,
//             and the elephant sucks it up too. Nothing goes back by itself while anybody looks: that is done when she is far away
// Every ball is a plain round of cut paper that faces us. They move as real balls do: they weigh something, lie on each other, push each other away and even out like water. One that lies still sleeps
// and costs next to nothing, until somebody or another ball bumps into it. Under the loose ones lies a layer that never moves, so
// the pit is never empty. The animals in the hedge (fair-elephant.js, fair-hedgepals.js) use what is under
// `pit` at the end. Heights here are measured from the lawn.
import { THREE, paper, slab, circlePts, whiteEdge } from './kit.js';
import { SPOTS } from './fair.js';
import { bathMoves } from './fair-bath-moves.js';
import { run } from './sister.js';

const TAU = Math.PI * 2,
  // half its width, half its depth, how wide and high the cushion round it
  A = 3.3,
  B = 2.5,
  SOFT = 0.5,
  RIM = 0.14,
  // the balls: how large, how far apart, how many loose layers, and how deep the lowest of those lies
  R = 0.17,
  GAP = 0.342,
  LAYERS = 2,
  FLOOR = -0.45,
  COLOURS = ['#f8dd98', '#f3b1be', '#a8cfe8', '#b4d9ac', '#f8c8a4', '#cbbcec'],
  // how deep somebody sinks in, how wide she is among the balls, how fast she wades
  // (a girl: as a part of her height)
  DEEP = { girl: 0.27, uni: 0.22 },
  BODY = 0.17,
  WADE = 0.66,
  // the tip of her unicorn's horn on its drawing (figures.js), and how many it bears
  HORN = [172, 40],
  ON_HORN = 3,
  // the soft steps, from the highest, which stands in a gap in the cushion and is as wide as that, to the lowest on the path: [from, to (how far out from the pit's inside), how
  // high]; on which side of the pit (round from the east), and half how wide: the path with its rim
  BLOCKS = [
    [-0.2, 0.5, 0.82],
    [0.52, 1.02, 0.57],
    [1.04, 1.54, 0.32]
  ],
  SIDE = 0.1,
  HALF = 0.84;

/** the pit's outline, `r` wider, in the set's measure: the land has a hole of this shape */
export const pitOutline = (r = 0, n = 48) => circlePts(1, 41, n).map((_, i) => [SPOTS.bath[0] + Math.cos((i / n) * TAU) * (A + r), SPOTS.bath[1] + Math.sin((i / n) * TAU) * (B + r)]);

/** the hedge round its back and sides (fair-elephant.js): how far out from the pit's inside its middle is, half how thick, how high; from
 *  where to where it goes, round from the east over the north; and the three who are clipped out of it, evenly along it, with half how wide
 *  each is and how high, for the balls that fly against them */
export const HEDGE = { r: 0.9, half: 0.25, high: 0.72, from: 0.235, to: 3.0, at: { slak: 0.89, giraf: 1.6, olifant: 2.31 }, wide: 0.24, tall: 2.1 };
/** a spot `r` out from the pit's inside, at `a` round from the east over the north, from its middle; and how a card there turns to follow the edge */
export const pitAt = (a, r) => [Math.cos(a) * (A + r), -Math.sin(a) * (B + r)];
export const pitTurn = (a, r = HEDGE.r) => Math.atan2((B + r) * Math.cos(a), (A + r) * Math.sin(a)) * -1;

/** `layers` of balls, thrown in: no rows to be seen */
const heap = (layers, seed) => {
  const list = [];
  for (let l = 0; l < layers; l++)
    for (let j = -12; j <= 12; j++)
      for (let i = -14; i <= 14; i++) {
        const q = Math.sin(i * 12.9 + j * 78.2 + l * 37.7 + seed) * 43758.5,
          u = q - Math.floor(q),
          v = (u * 57.31) % 1,
          x = (i + (j & 1) / 2 + (l ? 0.5 : 0)) * GAP + (u - 0.5) * 0.2,
          z = (j + (l ? 0.334 : 0)) * GAP * 0.866 + (v - 0.5) * 0.2;
        if (Math.hypot(x / (A - R), z / (B - R)) < 1) list.push({ x, y: FLOOR + R + l * 0.29, z, u, c: Math.floor(((u * 313.7) % 1) * COLOURS.length) });
      }
  return list;
};

export function bath(S, fair) {
  const { girl, sfx, root } = S,
    [bx, bz] = SPOTS.bath,
    [wx, wz] = S.at(SPOTS.bath),
    // how far out [x, z] from its middle is: 1 is the inside of the cushion
    far = (x, z) => Math.hypot(x / A, z / B),
    // the same in steps: 0 is the inside of the cushion, SOFT its outside, below 0 in among the balls
    past = (x, z) => {
      const k = far(x, z) || 1e-6;
      return Math.hypot(x, z) * (1 - 1 / k);
    },
    // is somebody in it, or still on the cushion? Below 1: clear of the cushion with the whole of her card, so that it never goes through it
    inner = (x, z, wide = 0.25) => Math.hypot(x / (A - 0.2 - wide), z / (B - 0.35));

  /* ---------------- the pit's wall and floor, and the cushion in pieces of two colours ---------------- */
  const floor = new THREE.Group();
  floor.add(slab(pitOutline(0.05), FLOOR - 0.18, 0.04, paper('#93afd8'), whiteEdge), slab(pitOutline(0.05), 0.02, 0.72, paper('#a9c0e2'), paper('#a9c0e2'), [pitOutline(0)]));
  // (from the one side of the steps round to the other: they stand in the gap, its ends close against them)
  for (let i = 0, n = 24; i < n; i++) {
    const at = (r, k) => {
        const half = (HALF + 0.015) / Math.hypot((A + r) * Math.sin(SIDE), (B + r) * Math.cos(SIDE)),
          t = SIDE + half + (TAU - 2 * half) * k;
        return [bx + Math.cos(t) * (A + r), bz + Math.sin(t) * (B + r)];
      },
      a = i / n,
      w = (i < n - 1 ? 0.97 : 1) / n,
      c = paper(i % 2 ? '#fff4e0' : '#efaaa9'),
      bit = (r0, r1, top, thick) => floor.add(slab([at(r0, a), at(r1, a), at(r1, a + w / 2), at(r1, a + w), at(r0, a + w), at(r0, a + w / 2)], top, thick, c, whiteEdge));
    // (it slopes in, and lies a little over the pit's edge)
    bit(-0.2, SOFT, 0.08, 0.07);
    bit(0.02, SOFT - 0.06, RIM, 0.06);
  }
  root.add(floor, fair.twin(floor));
  // (what her feet stand on when they are on it: a ring nobody sees. The cushion itself is there twice, in colour and in white, and what
  // comes and goes is no ground: her feet went into it)
  {
    const none = new THREE.MeshBasicMaterial({ visible: false }),
      ring = slab(pitOutline(SOFT), RIM, 0.02, none, none, [circlePts(1, 41, 48).map((_, i) => [bx + Math.cos((i / 48) * TAU) * (A - 0.43), bz + Math.sin((i / 48) * TAU) * (B - 0.33)])]);
    ring.castShadow = ring.receiveShadow = false;
    root.add(ring);
  }
  // (what a finger in the balls points at: a sheet nobody sees, level with the lawn. Without it the finger found the pit's floor,
  // and she waded to a spot far behind it. It is a `live` group, or her feet would stand on it)
  {
    const top = slab(pitOutline(0.05), 0.02, 0.01, paper('#ffffff').clone(), paper('#ffffff').clone()),
      sheet = new THREE.Group();
    for (const m of top.material) m.visible = false;
    top.castShadow = top.receiveShadow = false;
    sheet.userData.live = sheet.userData.walkIn = true;
    sheet.add(top);
    root.add(sheet);
  }

  /* ---------------- the soft blocks to jump from: three steps, covered like the cushion ---------------- */
  const out = [Math.cos(SIDE), Math.sin(SIDE)],
    /** `r` out from the pit's inside, `v` beside the steps' middle: from the pit's middle */
    step = (r, v = 0) => {
      const t = SIDE + v / Math.hypot((A + r) * out[1], (B + r) * out[0]);
      return [Math.cos(t) * (A + r), Math.sin(t) * (B + r)];
    },
    /** the other way round: how far out and how far beside is [x, z] */
    onSteps = (x, z) => {
      if (x < 0) return [past(x, z), 99];
      const dx = x - A * out[0],
        dz = z - B * out[1];
      return [past(x, z), dz * out[0] - dx * out[1]];
    },
    // where they get on: before the lowest, in the middle of the path
    ON = [wx + step(2.06)[0], wz + step(2.06)[1]],
    blocks = new THREE.Group();
  BLOCKS.forEach(([r0, r1, h], i) => {
    const b = new THREE.Group(),
      N = 8,
      box = (d, top, thick, c, edge) => {
        const line = r => Array.from({ length: N + 1 }, (_, j) => step(r, (HALF - d) * ((j / N) * 2 - 1))).map(([x, z]) => [bx + x, bz + z]);
        b.add(slab([...line(r0 + d), ...line(r1 - d).reverse()], top, thick, paper(c), edge));
      };
    b.name = 'block' + i;
    // (its cover, a white seam, and a softer cushion on top)
    // (the highest goes down into the pit: its front is the pit's edge there)
    box(0, h - 0.05, h - 0.05 + (i ? 0 : 0.5), i % 2 ? '#fff4e0' : '#efaaa9', paper(i % 2 ? '#fff4e0' : '#efaaa9'));
    box(0.03, h, 0.05, i % 2 ? '#fff4e0' : '#efaaa9', whiteEdge);
    blocks.add(b);
  });
  const blocks2 = fair.twin(blocks),
    soft = BLOCKS.map(() => ({ all: [], dent: 0, to: 0 }));
  // (whoever walks goes round them, her sister and the unicorn too: what is only drawn stops nobody but the girl who is played,
  // and not even her in a toy. One wall for each, as wide as somebody's shoulder)
  for (const [r0, r1] of BLOCKS) {
    const pts = [Math.max(r0 + 0.15, 0.2), r1].flatMap(r => [-HALF, 0, HALF].map(v => step(r, v))),
      [x0, x1] = [Math.min(...pts.map(p => p[0])), Math.max(...pts.map(p => p[0]))],
      [z0, z1] = [Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[1]))];
    S.wall(bx + (x0 + x1) / 2, bz + (z0 + z1) / 2, (x1 - x0) / 2 + 0.2, (z1 - z0) / 2 + 0.2);
  }
  for (const g of [blocks, blocks2]) {
    g.traverse(o => o.name.startsWith('block') && soft[+o.name.slice(5)].all.push(o));
    root.add(g);
  }
  /** they sink in under whoever stands on them, and swell again */
  const swell = dt => {
    for (const b of soft) {
      if (!b.dent && !b.to) continue;
      b.dent += (b.to - b.dent) * Math.min(1, dt * (b.to ? 22 : 7));
      if (!b.to && b.dent < 0.004) b.dent = 0;
      for (const o of b.all) o.scale.y = 1 - b.dent;
      b.to = 0;
    }
  };

  /* ---------------- the balls ---------------- */
  const HOME = heap(LAYERS, 0),
    UNDER = heap(1, 5),
    N = HOME.length,
    P = new Float32Array(N * 3),
    O = new Float32Array(N * 3),
    V = new Float32Array(N * 3),
    // in the pit, or somewhere over the cushion and the lawn
    ins = new Uint8Array(N).fill(1),
    // for how long it has lain still
    still = new Float32Array(N),
    // 0 loose, 1 on its way into the trunk, 2 inside it, 3 on the horn, 4 in somebody's hands
    kept = new Uint8Array(N),
    from = new Float32Array(N * 3),
    kt = new Float32Array(N),
    dip = new THREE.Group(),
    // (a round of card with its cut edge, and on it the coloured paper)
    rims = new THREE.InstancedMesh(new THREE.CylinderGeometry(R, R, 0.03, 20).rotateX(Math.PI / 2), whiteEdge, N + UNDER.length),
    balls = new THREE.InstancedMesh(new THREE.CircleGeometry(R * 0.86, 20).translate(0, 0, 0.017), paper('#ffffff').clone(), N + UNDER.length),
    // which way we look at them
    eye = new THREE.Quaternion(),
    laid = new THREE.Quaternion(9, 0, 0, 0);
  dip.position.set(bx, 0, bz);
  dip.userData.live = dip.userData.walkIn = true;
  rims.castShadow = rims.receiveShadow = balls.receiveShadow = true;
  rims.frustumCulled = balls.frustumCulled = false;
  balls.onBeforeRender = (_, __, camera) => camera.getWorldQuaternion(eye);
  dip.add(rims, balls);
  root.add(dip);
  HOME.forEach((h, i) => P.set([h.x, h.y, h.z], i * 3));
  const m4 = new THREE.Matrix4(),
    at4 = new THREE.Vector3(),
    k4 = new THREE.Vector3(),
    put = (i, x, y, z, k) => {
      m4.compose(at4.set(x, y, z), laid, k4.set(k, k, k));
      rims.setMatrixAt(i, m4);
      balls.setMatrixAt(i, m4);
    };
  let gay = null;
  const colour = is => {
    if (gay === is) return;
    gay = is;
    const c = new THREE.Color();
    [...HOME, ...UNDER].forEach((h, i) => {
      balls.setColorAt(i, c.set(is ? COLOURS[h.c] : h.c % 3 ? '#eef0f5' : '#dfe3ec'));
    });
    balls.instanceColor.needsUpdate = true;
  };
  const lay = () => {
    // (the lowest layer lies still: only when we look from elsewhere)
    if (laid.angleTo(eye) > 0.01) {
      laid.copy(eye);
      UNDER.forEach((h, i) => put(N + i, h.x, FLOOR - 0.1 + (h.u - 0.5) * 0.06, h.z, 1));
    }
    for (let i = 0; i < N; i++) put(i, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], kept[i] === 2 ? 0 : kept[i] === 1 ? 1 - 0.55 * Math.max(0, kt[i]) : 1);
    rims.instanceMatrix.needsUpdate = balls.instanceMatrix.needsUpdate = true;
  };

  /* ---- how they move: each step they fall, and are then pushed out of each other, out of the floor, the wall and whoever is in there ---- */
  const CELL = R * 2,
    W = 44,
    head = new Int32Array(W * W),
    next = new Int32Array(N),
    cell = v => Math.max(0, Math.min(W - 1, Math.floor(v / CELL + W / 2)));
  const asleep = i => still[i] > 0.4;
  /** does ball `i` lie on another? (asked of those that sleep: what lay under it may be gone, and then it hung in the air) */
  const borne = i => {
    const a = i * 3,
      cx = cell(P[a]),
      cz = cell(P[a + 2]);
    for (let gz = Math.max(0, cz - 1); gz <= Math.min(W - 1, cz + 1); gz++)
      for (let gx = Math.max(0, cx - 1); gx <= Math.min(W - 1, cx + 1); gx++)
        for (let j = head[gx + W * gz]; j >= 0; j = next[j]) {
          const b = j * 3;
          if (j !== i && P[b + 1] < P[a + 1] && (P[a] - P[b]) ** 2 + (P[a + 1] - P[b + 1]) ** 2 + (P[a + 2] - P[b + 2]) ** 2 < (CELL * 1.05) ** 2) return true;
        }
    return false;
  };
  const apart = () => {
    head.fill(-1);
    for (let i = 0; i < N; i++) {
      if (kept[i]) continue;
      const c = cell(P[i * 3]) + W * cell(P[i * 3 + 2]);
      next[i] = head[c];
      head[c] = i;
    }
    for (let i = 0; i < N; i++) {
      if (kept[i] || asleep(i)) continue;
      const a = i * 3,
        cx = cell(P[a]),
        cz = cell(P[a + 2]);
      for (let gz = Math.max(0, cz - 1); gz <= Math.min(W - 1, cz + 1); gz++)
        for (let gx = Math.max(0, cx - 1); gx <= Math.min(W - 1, cx + 1); gx++)
          for (let j = head[gx + W * gz]; j >= 0; j = next[j]) {
            if (j === i || (j < i && !asleep(j))) continue;
            const b = j * 3,
              dx = P[b] - P[a],
              dy = P[b + 1] - P[a + 1],
              dz = P[b + 2] - P[a + 2],
              d2 = dx * dx + dy * dy + dz * dz;
            if (d2 >= CELL * CELL || d2 < 1e-9) continue;
            const d = Math.sqrt(d2),
              k = ((CELL - d) / d) * 0.5;
            hit[i] = hit[j] = 1;
            // (what flies up takes along what lies on it)
            if (aloft[i] && !aloft[j] && V[a + 1] > 0.9 && dy > 0) [aloft[j], free[j]] = [1.3, free[i]];
            else if (aloft[j] && !aloft[i] && V[b + 1] > 0.9 && dy < 0) [aloft[i], free[i]] = [1.3, free[j]];
            if (asleep(j) && CELL - d > 0.012) still[j] = 0;
            P[a] -= dx * k;
            P[a + 1] -= dy * k;
            P[a + 2] -= dz * k;
            P[b] += dx * k;
            P[b + 1] += dy * k;
            P[b + 2] += dz * k;
            // (they rub a little)
            for (const e of [0, 2]) {
              const r = (P[b + e] - O[b + e] - (P[a + e] - O[a + e])) * 0.08;
              P[a + e] += r;
              P[b + e] -= r;
            }
          }
    }
  };
  /* where there are many they flow to where there are few, as water finds its level: how many lie in each square, spread softly */
  const Q = 0.5,
    G = 18,
    fill = new Float32Array(G * G),
    open = new Uint8Array(G * G);
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) open[i + G * j] = far((i - G / 2 + 0.5) * Q, (j - G / 2 + 0.5) * Q) < 0.96 ? 1 : 0;
  const pour = () => {
    fill.fill(0);
    for (let i = 0; i < N; i++) {
      if (kept[i] || !ins[i]) continue;
      const x = P[i * 3] / Q + G / 2 - 0.5,
        z = P[i * 3 + 2] / Q + G / 2 - 0.5,
        x0 = Math.floor(x),
        z0 = Math.floor(z),
        u = x - x0,
        v = z - z0,
        c = x0 + G * z0;
      fill[c] += (1 - u) * (1 - v);
      fill[c + 1] += u * (1 - v);
      fill[c + G] += (1 - u) * v;
      fill[c + G + 1] += u * v;
    }
  };
  const slope = (c, e) => {
    const here = fill[c],
      a = open[c - e] ? fill[c - e] : here,
      b = open[c + e] ? fill[c + e] : here;
    return a - b;
  };
  // (which of them were thrown and are still in the air: nothing holds those but their own weight, until they come down on something:
  // 2 just thrown, and then down to 1, from where on the first thing they touch ends it.
  // And which touched another ball or somebody in this step)
  // (`free`: that one may land anywhere, on the lawn too)
  const aloft = new Float32Array(N),
    free = new Uint8Array(N),
    hit = new Uint8Array(N);
  /** the push ball `i` just got brings it down in the pit: decided as it is pushed, so nothing has to stop it on its way */
  const aim = i => {
    const a = i * 3,
      t = (V[a + 1] + Math.sqrt(V[a + 1] ** 2 + 19.6 * Math.max(0, P[a + 1]))) / 9.8,
      x = P[a] + V[a] * t,
      z = P[a + 2] + V[a + 2] * t,
      k = far(x, z),
      most = 0.7 + 0.25 * HOME[i].u;
    if (k <= most || t < 0.1) return;
    V[a] = ((x * most) / k - P[a]) / t;
    V[a + 2] = ((z * most) / k - P[a + 2]) / t;
  };
  // (the lawn round the bath, from its middle, up to the flowers: no ball gets off it. They rolled on for ever, under the teacups and over the water)
  // (each a little sooner or later, or they lie there in a row)
  const LAWN = [-5, -5.2, 6, 3.8],
    lawn = HOME.map(h => LAWN.map((v, e) => v * (e === 3 ? 0.88 + 0.12 * h.u : 0.88 + 0.12 * ((h.u * 91.7) % 1))));
  /** the same for one that may fly out on to the lawn: not far, so that she finds it again */
  const aimNear = i => {
    const a = i * 3,
      t = (V[a + 1] + Math.sqrt(V[a + 1] ** 2 + 19.6 * Math.max(0, P[a + 1]))) / 9.8,
      u = 0.75 + 0.2 * HOME[i].u,
      in2 = (v, lo, hi) => Math.max(lo * u, Math.min(hi * u, v));
    if (t < 0.1) return;
    V[a] = (in2(P[a] + V[a] * t, LAWN[0], LAWN[2] - 0.5) - P[a]) / t;
    V[a + 2] = (in2(P[a + 2] + V[a + 2] * t, LAWN[1], 3.4) - P[a + 2]) / t;
  };
  /** ball `i` has just been thrown */
  const thrown = (i, anywhere = false) => {
    aloft[i] = 2;
    still[i] = 0;
    free[i] = anywhere ? 1 : 0;
    if (anywhere) aimNear(i);
    else aim(i);
  };
  /** the hedge: is [x, z] along it, and how high is it there? (the three clipped out of it reach higher) */
  const hedgeAt = (x, z) => {
    const a = Math.atan2(-z / (B + HEDGE.r), x / (A + HEDGE.r)),
      b = a < -2 ? a + TAU : a;
    if (b < 0.15 || b > HEDGE.to + 0.05) return 0;
    for (const w in HEDGE.at) if (Math.abs(b - HEDGE.at[w]) < HEDGE.wide) return HEDGE.tall;
    return HEDGE.high;
  };
  /** ball `i` over the cushion or the lawn: pushed out of what stands there. How low its middle may be */
  const outsidePit = i => {
    const a = i * 3,
      x = P[a],
      z = P[a + 2],
      l = Math.hypot(x, z) || 1,
      o = past(x, z),
      from = past(O[a], O[a + 2]),
      /** along the line from the middle: to `d` out */
      to = d => {
        P[a] *= 1 + (d - o) / l;
        P[a + 2] *= 1 + (d - o) / l;
      };
    // (the soft blocks: what comes from above lands on them and rolls off towards the pit, the rest goes round them)
    const [u, v] = onSteps(x, z),
      w = BLOCKS[2][1] + R,
      d = HALF + R,
      top = Math.abs(v) < d ? BLOCKS.find(b => u > b[0] - R && u < b[1] + 0.02) : null;
    if (top && P[a + 1] > top[2] - 0.12) return top[2] + R;
    if (u > BLOCKS[0][0] - R && u < w && Math.abs(v) < d) {
      // (the nearest way out: also back to the pit it came from)
      const ways = [w - u, u - BLOCKS[0][0] + R, d - Math.abs(v)],
        n = ways.indexOf(Math.min(...ways)),
        b = (Math.sign(v) || 1) * ways[2];
      if (n === 0) to(w);
      else if (n === 1) to(BLOCKS[0][0] - R);
      else {
        P[a] -= b * out[1];
        P[a + 2] += b * out[0];
      }
      return past(P[a], P[a + 2]) < SOFT ? RIM + R * 0.9 : R;
    }
    // (what an animal has just thrown comes over the hedge)
    const high = aloft[i] > 1 && from > o && P[a + 1] > HEDGE.high + 0.1 ? 0 : hedgeAt(x, z),
      front = HEDGE.r - HEDGE.half,
      back = HEDGE.r + HEDGE.half + R;
    if (high && o > near - R && o < back) {
      if (P[a + 1] > high - 0.04) return high + R;
      // (there is no gap between hedge and cushion: whatever is on this side of it is on its way in)
      if (from < HEDGE.r) to(near - R);
      else to(back);
      return from < HEDGE.r ? RIM + R * 0.9 : R;
    }
    if (o < SOFT + R * 0.9) {
      // over the cushion: from above it rolls in; along the lawn it bumps against it, and with a good kick it goes over
      const into = -(V[a] * x + V[a + 2] * z) / l;
      if (P[a + 1] < R + 0.06 && into < 1.4 && o > SOFT - 0.12) {
        to(SOFT + R * 0.9);
        return R;
      }
      return o < SOFT ? RIM + R * 0.9 : R;
    }
    return R;
  };
  let clack = 0,
    turnOf = 0,
    // how many of them are on their way somewhere outside the pit, or in the air
    going = 0;
  const roll = (feet, dt) => {
    hit.fill(0);
    let most = 0;
    O.set(P);
    pour();
    // (a twelfth of the sleepers at a time)
    turnOf = (turnOf + 1) % 12;
    for (let i = turnOf; i < N; i += 12)
      if (!kept[i] && asleep(i) && P[i * 3 + 1] > (ins[i] ? FLOOR : 0) + R + 0.03 && !borne(i)) still[i] = 0;
    for (let i = 0; i < N; i++) {
      if (kept[i]) continue;
      const a = i * 3;
      if (ins[i] && P[a + 1] < 0.25) {
        const c = Math.max(1, Math.min(G - 2, Math.floor(P[a] / Q + G / 2))) + G * Math.max(1, Math.min(G - 2, Math.floor(P[a + 2] / Q + G / 2))),
          sx = slope(c, 1),
          sz = slope(c, G),
          s = Math.hypot(sx, sz);
        if (s > 2) still[i] = 0;
        if (s > 1.1 && !asleep(i)) {
          V[a] += sx * 1.5 * dt;
          V[a + 2] += sz * 1.5 * dt;
        }
      }
      if (asleep(i)) continue;
      V[a + 1] -= 9.8 * dt;
      for (let e = 0; e < 3; e++) P[a + e] += V[a + e] * dt;
    }
    for (let it = 0; it < 2; it++) {
      apart();
      for (let i = 0; i < N; i++) {
        if (kept[i]) continue;
        const a = i * 3;
        for (const f of feet) {
          const dx = P[a] - f.x,
            dz = P[a + 2] - f.z,
            d = Math.hypot(dx, dz) || 0.001,
            near = (f.in ? BODY : 0.24) + R;
          if (d > near || P[a + 1] > f.y + f.tall || P[a + 1] < f.y - R) continue;
          const k = (near - d) / d;
          still[i] = 0;
          hit[i] = 1;
          P[a] += dx * k;
          P[a + 2] += dz * k;
          // (what she wades into wells up before her)
          if (it === 0 && f.in && f.v > 0.6 && P[a + 1] < 0.2 && (dx * f.u + dz * f.w) / d > 0.4 * f.v) P[a + 1] += dt * Math.min(3, f.v) * 0.45;
        }
        if (asleep(i)) continue;
        const k = far(P[a], P[a + 2]) || 1e-6,
          edge = 1 - R / 2.9;
        let low = R;
        if (ins[i]) {
          low = FLOOR + R;
          const [u, v] = k > 0.8 ? onSteps(P[a], P[a + 2]) : [-9, 9],
            front = BLOCKS[0][0] - R * 0.8;
          if (u > front && Math.abs(v) < HALF + R * 0.5 && P[a + 1] < BLOCKS[0][2]) {
            const l = Math.hypot(P[a], P[a + 2]);
            P[a] *= 1 + (front - u) / l;
            P[a + 2] *= 1 + (front - u) / l;
          } else if (k > edge) {
            // (only what was thrown goes over the cushion)
            if (aloft[i] && P[a + 1] > RIM + R * 0.6) ins[i] = 0;
            else {
              P[a] *= edge / k;
              P[a + 2] *= edge / k;
            }
          } else if (P[a + 1] > 0.2 && hit[i] && !aloft[i]) {
            // (no heap against the edge: it leans in and comes down)
            const lean = edge - (P[a + 1] - 0.2) * 0.8;
            if (k > lean) {
              // (it rolls down, it is not put there)
              const l = Math.hypot(P[a], P[a + 2]) || 1,
                g = Math.min(1, (k - lean) * 4) * 3 * dt * dt;
              P[a] -= (P[a] / l) * g;
              P[a + 2] -= (P[a + 2] / l) * g;
            }
          }
        } else if (k < edge) ins[i] = 1;
        else {
          low = outsidePit(i);
          const [x0, z0, x1, z1] = lawn[i];
          P[a] = Math.max(x0, Math.min(x1, P[a]));
          P[a + 2] = Math.max(z0, Math.min(z1, P[a + 2]));
        }
        if (P[a + 1] < low) P[a + 1] = low;
      }
    }
    going = 0;
    for (let i = 0; i < N; i++) {
      if (kept[i] || asleep(i)) continue;
      const a = i * 3,
        fell = V[a + 1],
        o = ins[i] ? 0 : past(P[a], P[a + 2]),
        [u, v2] = ins[i] ? [0, 9] : onSteps(P[a], P[a + 2]),
        block = Math.abs(v2) < HALF + R && BLOCKS.find(b => u > b[0] - R && u < b[1] + 0.02 && P[a + 1] > b[2]),
        // (on the cushion, on a block or on top of the hedge: from all of those it rolls into the pit)
        over = !ins[i] && !block && o > HEDGE.r - HEDGE.half - R && o < HEDGE.r + HEDGE.half + R && P[a + 1] > HEDGE.high && hedgeAt(P[a], P[a + 2]),
        soft = !ins[i] && (o < SOFT || !!block || !!over),
        low = ins[i] ? FLOOR + R : block ? block[2] + R : over ? over + R : o < SOFT ? RIM + R * 0.9 : R,
        lies = P[a + 1] <= low + 0.006,
        drag = Math.exp(-(lies ? (ins[i] ? 2.4 : soft ? 1.1 : 2.2) : ins[i] && P[a + 1] < 0.1 ? 1.4 : 0.2) * dt);
      for (let e = 0; e < 3; e++) V[a + e] = Math.max(-7, Math.min(7, (P[a + e] - O[a + e]) / dt));
      V[a] *= drag;
      V[a + 2] *= drag;
      if (soft && lies) {
        const l = Math.hypot(P[a], P[a + 2]) || 1;
        V[a] -= (P[a] / l) * 3.4 * dt;
        V[a + 2] -= (P[a + 2] / l) * 3.4 * dt;
      }
      // (squeezed together they well up, but do not shoot up: only what is thrown flies)
      if (!aloft[i] && ins[i] && V[a + 1] > 0.9) V[a + 1] = 0.9;
      if (aloft[i] > 1) aloft[i] = Math.max(1, aloft[i] - dt);
      else if (aloft[i] && fell <= 0 && (hit[i] || lies)) aloft[i] = 0;
      // (another ball pushed it: off it goes from there, and still not out of the pit)
      if (aloft[i] && !free[i] && hit[i] && V[a + 1] > 0.3) aim(i);
      // (they are light: from high up they bounce)
      if (lies && fell < -1.6) {
        V[a + 1] = -fell * (ins[i] ? 0.25 : 0.42);
        clack++;
      } else if (V[a + 1] > 0 && fell < 0) V[a + 1] *= 0.5;
      const v = Math.abs(V[a]) + Math.abs(V[a + 2]) + Math.abs(V[a + 1]);
      still[i] = v < 0.24 && !soft ? still[i] + dt : 0;
      if (asleep(i)) V[a] = V[a + 1] = V[a + 2] = 0;
      else if (!ins[i] || aloft[i]) going++;
      most = Math.max(most, v);
    }
    return most;
  };
  let busy = 0.1,
    // who has balls of it: as long as anybody has, nothing is tidied
    hold = new Set(),
    jumps = 0;
  // (thrown in, they have settled by the time anybody sees them)
  HOME.forEach((h, i) => {
    P[i * 3 + 1] += h.u * 0.5;
    V.set([Math.sin(h.u * 91) * 2.4, 0, Math.cos(h.u * 173) * 2.4], i * 3);
  });
  for (let i = 0; i < 110; i++) roll([], 0.016);
  still.fill(1);
  V.fill(0);
  colour(false);
  lay();

  /** somebody lands in it at (x, z), from its middle: up they fly, and most come down where they were */
  const splash = (x, z, big = 1) => {
    busy = 4;
    for (let i = 0; i < N; i++) {
      const a = i * 3,
        dx = P[a] - x,
        dz = P[a + 2] - z,
        d = Math.max(0.12, Math.hypot(dx, dz)),
        reach = 0.9 + big * 0.7;
      // (what is up in the air already is not touched by it)
      if (d > reach || kept[i] || !ins[i] || (aloft[i] && P[a + 1] > 0.4)) continue;
      still[i] = 0;
      const k = big * (1 - (d / reach) * 0.8),
        up = P[a + 1] > FLOOR + R * 2 ? 1 : 0.55,
        side = (0.5 + HOME[i].u) * 1.3 * k;
      V[a] += (dx / d) * side;
      V[a + 2] += (dz / d) * side;
      V[a + 1] = Math.max(V[a + 1], (2.6 + 3.4 * ((HOME[i].u * 7.3) % 1)) * k * up);
      // (only her jump off the steps sends them over the cushion and on to the lawn)
      thrown(i, big > 0.6);
    }
    sfx.thud(0.4 + 0.3 * big);
    sfx.pop();
  };

  /** the ones on top round (x, z) hop up a little: something goes by there */
  const stir = (x, z, k) => {
    busy = Math.max(busy, 2);
    for (let i = 0; i < N; i++) {
      const a = i * 3;
      if (kept[i] || !ins[i] || P[a + 1] < -0.2 || (aloft[i] && P[a + 1] > 0.4) || Math.hypot(P[a] - x, P[a + 2] - z) > 0.5) continue;
      const u = (HOME[i].u * 7.3) % 1;
      still[i] = 0;
      V[a] += (HOME[i].u - 0.5) * 2.4 * k;
      V[a + 1] = Math.max(V[a + 1], (3 + 4 * u) * k);
      thrown(i);
    }
  };

  /* ---------------- how deep everybody has sunk in ---------------- */
  const was = new Map();
  let near = [],
    leans = 0,
    before = [0, 0];
  const deep = f => (f === S.uni || (f === girl && S.riding?.()) ? DEEP.uni : DEEP.girl * (f.H || 1.2));
  const sunk = f => was.get(f)?.s || 0;
  const sinkTo = (f, s) => {
    const w = was.get(f);
    if (w) w.s = s;
    f.sink = s;
  };

  /* ---------------- a ball on somebody's head or on the horn: it goes there in a small curve, it is not there at once ---------------- */
  const lift = (i, how) => {
      kept[i] = how;
      kt[i] = 0;
      from.set(P.subarray(i * 3, i * 3 + 3), i * 3);
    },
    bear = (i, to, dt) => {
      const k = (kt[i] = Math.min(1, kt[i] + dt / 0.3)),
        e = k * k * (3 - 2 * k);
      for (let q = 0; q < 3; q++) P[i * 3 + q] = from[i * 3 + q] + (to[q] - from[i * 3 + q]) * e;
      P[i * 3 + 1] += Math.sin(k * Math.PI) * 0.2;
    };

  /** one from the top, close to (x, z): it is hers (or an animal's) till she lets it go. -1: none there */
  const grab = (x, z, reach = 1) => {
      let best = -1,
        d0 = reach;
      for (let i = 0; i < N; i++) {
        const d = Math.hypot(P[i * 3] - x, P[i * 3 + 2] - z) - P[i * 3 + 1] * 0.6;
        if (!kept[i] && ins[i] && d < d0) [best, d0] = [i, d];
      }
      if (best >= 0) lift(best, 4);
      return best;
    },
    keep = (i, x, y, z, dt) => {
      busy = Math.max(busy, 1);
      bear(i, [x, y, z], dt);
    },
    /** an animal behind the pit lets go of ball `i` with speed `v`: wherever it goes, it comes down in the pit */
    toss = (i, v) => {
      kept[i] = 0;
      ins[i] = 0;
      V.set(v, i * 3);
      thrown(i);
      busy = Math.max(busy, 3);
    };

  /** after a tap on an animal of the hedge: she stays where she is and sees it (a tapped thing has her walk up to it, and behind the
   *  hedge she saw nothing). From far off she comes and stands before the bath */
  const watch = () => (Math.hypot(girl.x - wx, girl.z - wz) < 7 ? S.walkThen(girl.x, girl.z, () => {}) : S.walkThen(wx - 0.6, wz + B + 1.3, () => {}));

  /* ---------------- how they go about in it ---------------- */
  const moves = bathMoves(S, {
    mid: [wx, wz],
    far: (x, z) => inner(x, z, S.riding?.() ? 0.45 : 0.25),
    R,
    WADE,
    deep,
    splash,
    stir,
    // (one from the top, close to (x, z))
    grab,
    keep,
    let(i, v) {
      kept[i] = 0;
      still[i] = 0;
      ins[i] = far(P[i * 3], P[i * 3 + 2]) < 1 ? 1 : 0;
      V.set(v, i * 3);
      thrown(i, !ins[i]);
      busy = Math.max(busy, 3);
    }
  });
  let ready = false;

  /* ---------------- a tap on the soft blocks: up them and into the balls, and her sister after her ---------------- */
  // (`h`: how high she stands when she jumps)
  const leap = (who, to) => ({ who, to, from: [who.x, who.z], s: sunk(who), h: who.lift || 0, t: 0, down: false });
  /** one step of a jump; true once she is up again */
  const fly = (j, dt) => {
    j.t += dt;
    const { who } = j,
      k = Math.min(1, j.t / 0.85),
      ease = v => v * v * (3 - 2 * v);
    who.walking = false;
    who.poseName = 'up';
    if (k < 1) {
      who.x = j.from[0] + (j.to[0] - j.from[0]) * k;
      who.z = j.from[1] + (j.to[1] - j.from[1]) * k;
      who.lift = 4 * 1.45 * k * (1 - k) + j.h * (1 - k);
      sinkTo(who, j.s * (1 - k));
      return false;
    }
    if (!j.down) {
      j.down = true;
      who.lift = 0;
      who.view = 'front';
      splash(who.x - wx, who.z - wz, 1);
      sfx.rustle(1.4);
      setTimeout(() => sfx.giggle(), 1100);
    }
    // (right under, only her hands to be seen; there she is a moment, and up she comes)
    const t = j.t - 0.85,
      d = deep(who),
      under = 1.22;
    sinkTo(who, t < 0.2 ? under * Math.sin((t / 0.2) * (Math.PI / 2)) : t < 0.85 ? under : under + (d - under) * ease(Math.min(1, (t - 0.85) / 0.45)));
    if (t > 0.85 && !j.up) {
      j.up = true;
      splash(who.x - wx, who.z - wz, 0.38);
    }
    if (t < 1.9) return false;
    who.poseName = null;
    return true;
  };
  /** how high somebody on block `i` stands: it gives under her */
  const topOf = i => BLOCKS[i][2] * (1 - soft[i].dent);
  /** her drawing, in this very frame */
  const show = (who, pose) => {
    who.walking = false;
    if (who.poseName === pose && who.drawnPose === pose && who.drawnView === 'side') return;
    who.view = 'side';
    who.poseName = pose;
    who.drawNow();
  };
  // (`i`: the block she is on or on her way to; -1 is the path)
  const turn = (who, to) => ({ who, to, from: null, i: BLOCKS.length, t: 0, leap: null });
  /** one step of somebody's turn: to the foot of the steps, up block by block, a moment on the highest, and the jump; true once she
   *  is up again among the balls */
  const go = (q, dt) => {
    if (q.leap) return fly(q.leap, dt);
    const { who } = q;
    if (!q.from) {
      if (!run(who, ...ON, dt, 2.3)) return false;
      q.from = [...ON, 0];
      q.i--;
      sfx.hop();
    }
    q.t += dt;
    who.face = -1;
    const [r0, r1] = BLOCKS[q.i],
      [dx, dz] = step((r0 + r1) / 2),
      x = wx + dx,
      z = wz + dz,
      // (in the air, then she lands and stands a moment)
      AIR = 0.42,
      k = Math.min(1, q.t / AIR);
    who.x = q.from[0] + (x - q.from[0]) * k;
    who.z = q.from[1] + (z - q.from[1]) * k;
    if (k < 1) {
      // (one foot ahead of the other, over the edge of the next one)
      show(who, 'sprong');
      who.lift = q.from[2] + (BLOCKS[q.i][2] - q.from[2]) * k + 0.95 * k * (1 - k);
      return false;
    }
    if (!q.on) {
      q.on = true;
      sfx.thud(0.2);
    }
    const stood = q.t - AIR;
    soft[q.i].to = stood < 0.1 ? 0.3 : 0.12;
    who.lift = topOf(q.i);
    if (q.i) {
      show(who, null);
      if (stood < 0.22) return false;
      q.from = [x, z, who.lift];
      q.on = false;
      q.i--;
      q.t = 0;
      sfx.hop();
      return false;
    }
    // (on the highest she stands, sinks into it, and off she goes)
    show(who, stood < 0.25 ? null : 'up');
    if (stood > 0.4) soft[0].to = 0.24;
    if (stood < 0.72) return false;
    sfx.hop();
    q.leap = leap(who, q.to);
    return false;
  };
  const jump = () => {
    if (S.playing()) return;
    jumps++;
    const z = S.zus(),
      along = z && z.out && Math.hypot(z.x - girl.x, z.z - girl.z) < 9,
      // (she waits a step behind her on the path)
      wait = [wx + step(2.98)[0], wz + step(2.98)[1]],
      hers = turn(girl, [wx + 0.9, wz + 0.1]);
    let mine2 = null,
      t = 0,
      done = false,
      done2 = !along;
    const toy = {
      name: 'ballenbak',
      walks: true,
      rate: 2,
      look: [wx + 1.5, wz],
      shot: { fx: 1, fz: 1, lag: 0.9, min: 4, rise: 0.4, ly: 0.6, span: 10.5 },
      touch: () => true,
      step(dt) {
        t += dt;
        done = done || go(hers, dt);
        toy.walks = !hers.from;
        if (along && !done2) {
          if (!mine2) {
            // (till the steps are free. If she cannot get there, this time she does not jump: she never goes through anything)
            const there = hers.from && run(z, ...wait, dt, 2.8);
            if (hers.leap && hers.leap.t > 0.5 && there) mine2 = turn(z, [wx + 1.9, wz + 1.1]);
            else if (t > 14) done2 = true;
          } else done2 = go(mine2, dt);
        }
        if (!done || !done2) return;
        S.stopPlay();
        for (const q of [girl, along ? z : null]) if (q) [q.poseName, q.lift] = [null, 0];
      }
    };
    S.play(toy);
  };
  const tapBlocks = () => {
    if (S.playing()) return;
    // (blank card before the surprise: it is stiff)
    if (fair.white()) return sfx.knock();
    S.walkThen(...ON, jump, 0.3);
  };
  for (const g of [blocks, blocks2]) S.tap(g, tapBlocks, 'springblok');

  /* ---------------- taken out of it for a while: by the elephant's trunk, and by the unicorn's horn ---------------- */
  /** the `n` loose balls nearest to `tip`, those on the lawn first, go to it one after the other, and are gone; how many */
  const take = (n, tip) => {
    const near = [];
    for (let i = 0; i < N; i++) if (!kept[i]) {
        const d = Math.hypot(P[i * 3] - tip[0], P[i * 3 + 2] - tip[2]);
        near.push([ins[i] ? d - P[i * 3 + 1] * 0.8 : d < 7 ? d * 0.15 - 2 : 99, i]);
      }
    near.sort((a, b) => a[0] - b[0]);
    near.slice(0, n).forEach(([, i], j) => {
      kept[i] = 1;
      kt[i] = -(j / n) * 0.85;
      from.set(P.subarray(i * 3, i * 3 + 3), i * 3);
    });
    // (what lay on them comes down)
    for (const [d, i] of near) if (d < 1.6) still[i] = 0;
    mouth = tip;
    busy = Math.max(busy, 2);
    return Math.min(n, near.length);
  };
  let mouth = [0, 1, 0];
  /** one of them out of the trunk again at `tip`, with speed `v`; false when it is empty */
  const blow = (tip, v) => {
    const i = kept.indexOf(2);
    if (i < 0) return false;
    kept[i] = 0;
    still[i] = 0;
    ins[i] = far(tip[0], tip[2]) > 1 ? 0 : 1;
    P.set(tip, i * 3);
    V.set(v, i * 3);
    thrown(i);
    busy = Math.max(busy, 3);
    return true;
  };
  const swallow = dt => {
    for (let i = 0; i < N; i++) {
      if (kept[i] !== 1) continue;
      kt[i] += dt / 0.4;
      const k = Math.max(0, kt[i]),
        e = k * k;
      for (let q = 0; q < 3; q++) P[i * 3 + q] = from[i * 3 + q] + (mouth[q] - from[i * 3 + q]) * e;
      P[i * 3 + 1] += Math.sin(k * Math.PI) * 0.25;
      if (k >= 1) {
        kept[i] = 2;
        V.fill(0, i * 3, i * 3 + 3);
        if (Math.random() < 0.4) sfx.pop();
      }
    }
  };
  /* the horn: a ball more for every so long that it wades about */
  let wade = 0,
    shake = 0;
  const horn = [];
  const onHorn = (dt, u, inside) => {
    if (!u) return;
    const p = u.point(HORN, 0.03),
      at = i => [p.x - wx, p.y + 0.1 + i * R * 1.45, p.z - wz];
    if (shake > 0) {
      shake -= dt;
      u.lean = Math.sin(shake * 34) * 0.22;
      if (shake <= 0) {
        u.lean = 0;
        horn.forEach((i, n) => {
          kept[i] = 0;
          still[i] = 0;
          ins[i] = inside ? 1 : 0;
          V.set([(n - 1) * 1.9, 3.6 + n * 0.7, 1.4 - n], i * 3);
          thrown(i, !inside);
        });
        horn.length = 0;
        busy = Math.max(busy, 3);
        sfx.pop();
      }
    } else if (inside && horn.length < ON_HORN) {
      // (only while it really wades)
      if (near.some(f => f.in && f.v > 0.4)) wade += dt;
      if (wade > 1) {
        wade = 0;
        let best = -1,
          d0 = 1.2;
        for (let i = 0; i < N; i++) {
          const d = Math.hypot(P[i * 3] - p.x + wx, P[i * 3 + 2] - p.z + wz);
          if (!kept[i] && ins[i] && d < d0) [best, d0] = [i, d];
        }
        if (best >= 0) {
          horn.push(best);
          lift(best, 3);
          sfx.pop();
        }
      }
    } else if (horn.length) {
      // (three of them, or out on the lawn with fewer: a moment, and off with them)
      wade += dt;
      if (wade > 1.1) {
        wade = 0;
        shake = 0.7;
        sfx.neigh(1.3, 0.5);
      }
    }
    horn.forEach((i, n) => bear(i, at(n), dt));
  };

  /** what lies on the lawn goes back while nobody is there to see it */
  const tidy = () => {
    let any = false;
    for (let i = 0; i < N; i++) {
      if (ins[i] || kept[i]) continue;
      any = true;
      ins[i] = 1;
      still[i] = aloft[i] = 0;
      P.set([HOME[i].x * 0.95, 0.3 + HOME[i].u, HOME[i].z * 0.95], i * 3);
      V.fill(0, i * 3, i * 3 + 3);
    }
    if (any) busy = 4;
  };
  const outside = () => ins.reduce((n, k, i) => n + (!k && !kept[i] ? 1 : 0), 0);

  /** for the tests: the balls that do not lie in the pit or loose on the lawn, and why: [x, y, z] from its middle */
  const where = () => {
    const odd = { air: [], cushion: [], hedge: [], steps: [], lawn: [], held: 0, awake: 0 };
    for (let i = 0; i < N; i++) {
      const [x, y, z] = P.subarray(i * 3, i * 3 + 3),
        at = [x, y, z].map(v => +v.toFixed(2)),
        o = past(x, z),
        [u, v] = onSteps(x, z);
      if (kept[i]) odd.held++;
      else {
        if (!asleep(i)) odd.awake++;
        let rests = y < (ins[i] ? FLOOR : o < SOFT + 0.02 ? RIM : 0) + R + 0.04;
        for (let j = 0; j < N && !rests; j++) rests = j !== i && !kept[j] && P[j * 3 + 1] < y && Math.hypot(P[j * 3] - x, P[j * 3 + 1] - y, P[j * 3 + 2] - z) < R * 2.12;
        if (!rests) odd.air.push(at);
        if (ins[i]) continue;
        if (u > BLOCKS[0][0] && u < BLOCKS[2][1] + R && Math.abs(v) < HALF) odd.steps.push(at);
        else if (o < SOFT + 0.02) odd.cushion.push(at);
        else if (o < HEDGE.r + HEDGE.half + R && hedgeAt(x, z)) odd.hedge.push(at);
        else odd.lawn.push(at);
      }
    }
    return (seen = odd);
  };
  let seen = null;

  return {
    step(dt) {
      const white = fair.white();
      colour(!white);
      if (S.where() !== 'regenboog') for (const f of [girl, S.zus()]) f && moves.step(f, dt, false);
      if (S.where() !== 'regenboog' || !dt) return;
      if (!ready && !white && Math.hypot(girl.x - wx, girl.z - wz) < 9) {
        ready = true;
        moves.ready([girl, S.zus()].filter(Boolean));
      }
      const feet = [],
        jumping = S.playing()?.name === 'ballenbak',
        plays = !white && !S.playing() && !S.riding();
      let pace = WADE;
      for (const f of [girl, S.uni, S.zus()?.out && S.zus()]) {
        if (!f) continue;
        const x = f.x - wx,
          z = f.z - wz,
          k = far(x, z),
          o = past(x, z),
          old = was.get(f),
          gone = f.away || Math.abs(f.y || 0) > 0.35 || k > 1.6;
        if (gone) {
          if (f !== S.uni) moves.step(f, dt, false);
          f.wade = undefined;
          if (old?.s) f.sink = 0;
          was.delete(f);
          continue;
        }
        const wide = f === S.uni || (f === girl && S.riding()) ? 0.45 : 0.25,
          inn = inner(x, z, wide) < 1,
          now = { x, z, o, inn, s: old?.s || 0 };
        was.set(f, now);
        const does = f !== S.uni && moves.busy(f),
          m = f === S.uni ? null : moves.step(f, dt, inn && plays);
        if (m || does) now.s = f.sink;
        if (f === girl && m) pace = m.pace;
        if (f !== girl) f.wade = inn ? 2.3 * (m ? m.pace : 0.8) : undefined;
        if (!jumping && !m) {
          // (from before the cushion over it with a hop, and down she goes among the balls; out of them with a larger one. Who stops on it
          // stands on it)
          const edge = SOFT + 0.14;
          if (old && old.o > edge && o <= edge && !(f.lift > 0.05)) {
            f.hopV = 2.7;
            sfx.hop();
          }
          if (old && !old.inn && inn && !(f.lift > 0.05)) setTimeout(() => splash(f.x - wx, f.z - wz, 0.3), 90);
          else if (old?.inn && !inn) f.hopV = 2.6;
          const to = inn ? deep(f) : 0;
          if (now.s || to) {
            now.s += (to - now.s) * Math.min(1, dt * (inn ? 6 : 18));
            if (!to && now.s < 0.01) now.s = 0;
            f.sink = now.s;
          }
        }
        if (old) {
          const u = (x - old.x) / dt,
            w = (z - old.z) / dt;
          feet.push({ x, z, y: (m ? f.lift : Math.max(0, f.lift || 0)) - now.s, tall: f === S.uni ? 0.8 : 1.15, u, w, v: Math.min(6, Math.hypot(u, w)), in: inn, f });
        }
      }
      near = feet;
      const inside = feet.some(f => f.in);
      if (!jumping && !S.playing() && feet.some(f => f.in && f.f === girl)) S.slow(pace);
      if (inside || feet.some(f => f.v > 0.1)) busy = Math.max(busy, 1.5);
      if (S.uni?.away && horn.length) {
        // (it has gone off: they do not stay behind in the air)
        for (const i of horn) kept[i] = 0;
        horn.length = 0;
        busy = Math.max(busy, 3);
      }
      if (!white) onHorn(dt, S.uni && !S.uni.away ? S.uni : null, feet.find(f => f.in && f.f === S.uni));
      if (!hold.size && Math.hypot(girl.x - wx, girl.z - wz) > 17) tidy();
      // (a tap on the balls right by the cushion: she goes in among them, not on to its edge)
      const goal = !S.playing() && S.goal();
      if (goal && !goal[2]) {
        const x = goal[0] - wx,
          z = goal[1] - wz,
          k = inner(x, z, S.riding() ? 0.45 : 0.25);
        if (k > 0.94 && past(x, z) < -0.2) {
          S.goal(null);
          S.walkThen(wx + (x * 0.92) / k, wz + (z * 0.92) / k, () => {});
        }
      }
      // (walking on against the lowest step takes her up, as a tap on it does)
      const [px, pz] = S.pushing(),
        [on, beside] = onSteps(girl.x - wx, girl.z - wz),
        stuck = Math.hypot(girl.x - before[0], girl.z - before[1]) < 0.4 * dt;
      before = [girl.x, girl.z];
      leans =
        !white && !S.playing() && !S.riding() && on > 1.48 && on < 2.23 && Math.abs(beside) < HALF * 0.8 && px * out[0] + pz * out[1] < -0.8 && stuck
          ? leans + dt
          : 0;
      if (leans > 0.25) jump();
      swallow(dt);
      swell(dt);
      if (busy <= 0) {
        // (they lie still, but we look from elsewhere: they turn with us)
        if (laid.angleTo(eye) > 0.01) lay();
        return;
      }
      busy -= dt;
      clack = 0;
      const n = Math.min(3, Math.max(1, Math.ceil(dt * 70)));
      let most = 0;
      for (let i = 0; i < n; i++) most = roll(feet, Math.min(0.016, dt / n));
      if (most > 1.2 || going) busy = Math.max(busy, 0.5);
      if (clack && Math.random() < 0.5) sfx.tick();
      lay();
    },
    /** for whoever plays along: in the pit's own measure, from its middle */
    pit: { at: [bx, bz], A, B, R, take, blow, splash, feet: () => near, full: () => kept.reduce((n, k) => n + (k === 2 || k === 1), 0), hold: (who, is) => void hold[is ? 'add' : 'delete'](who), grab, keep, toss, watch, mid: [wx, wz] },
    toys: { ballenbak: { state: () => ({ jumps, balls: N, out: outside(), awake: still.filter(q => q <= 0.4).length, horn: horn.length, inside: kept.filter(q => q === 2).length, moves: moves.state(), where: seen }), jump, only: moves.only, where } },
    spots: { ballenbak: [bx, 0.15, bz], springblok: [bx + step(0.2)[0], 0.7, bz + step(0.2)[1]] }
  };
}
