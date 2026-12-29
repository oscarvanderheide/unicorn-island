// The land of the Sleeping Castle (docs/islands/kasteel-plan.md; its outlines are in lands.js, kasteelLand): the terraces
// that rise to the north, the stairs between them, the mountains round them, the water's beds, and the two things that
// keep the island's story in order:
//   castleStage   how far she has come on this island, read from the marks in her save. Every gate, the mist and the places
//                 where she may land ask it, so they can never disagree
//   castleMist    the soft cloud over what is still closed: how high it lies where, and when each part of it goes (mist.js
//                 draws it). On foot it stands round the open ground, never over it
import { THREE, rng, paper, slab, circlePts, inPoly, edgeDist, grassMap, grassBump, whiteEdge } from './kit.js';
import { KK, kasteelLand } from './lands.js';
import { mistMap, MIST_FOOT } from './mist.js';

export const rect = (x0, z0, x1, z1) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1]
];

/* ---------------- how far she has come ---------------- */
/** the marks in her save, each earlier one held by the later ones (a new dream forgets them: paper.js RESET_KEYS) */
export const CASTLE_MARKS = [
  'kk-bal',
  'kk-zwaan-1',
  'kk-zwaan-2',
  'kk-zwaan-3',
  'kk-dal',
  'kk-boog',
  'kk-tuin',
  'kk-roos',
  'kk-hof',
  'kk-oost',
  'kk-west',
  'kk-brug',
  'kk-koning',
  'kk-schaal'
];
// (a save from before the island was rebuilt, or one that is inside already: whoever has done anything in the castle has
// crossed the bridge)
const INSIDE = [
  'trap-gezien',
  'poort-1',
  'poort-2',
  'poort-3',
  'poort-top',
  'sleutel-1',
  'sleutel-2',
  'sleutel-3',
  'magie',
  'feest'
];
export function castleStage(S) {
  const had = k => S.coins.had(k);
  const is = {
    brug: () => had('kk-brug') || INSIDE.some(had),
    hof: () => had('kk-hof') || is.brug(),
    boog: () => had('kk-boog') || is.hof(),
    // (she has walked from where she landed to the dragon and his tub)
    dal: () => had('kk-dal') || had('kk-bal') || is.boog(),
    // (she has walked in through the gate; the roses before the maze have opened)
    tuin: () => had('kk-tuin') || is.roos(),
    roos: () => had('kk-roos') || is.hof(),
    oost: () => had('kk-oost') || is.brug(),
    west: () => had('kk-west') || is.brug()
  };
  return {
    is,
    earn: name => S.coins.had('kk-' + name, true),
    /** 0 the valley, 1 the gardens too, 2 the court and its wings too, 3 all of it */
    level: () => (is.brug() ? 3 : is.hof() ? 2 : is.boog() ? 1 : 0)
  };
}

/* ---------------- where she may come down ---------------- */
/** the parts of the island, in the set's measure, each with the stage that opens it for landing. Only broad open ground:
 *  not the banks of the lake, not a stair */
export const ZONES = [
  // (until the arch is open only the spot that the cloud leaves free: the mill lies under it, seen from the air)
  { name: 'landing', level: 0, pts: rect(-24, 6, -20, 14.2) },
  {
    name: 'dal',
    level: 1,
    // (not the corner behind the arch: that is the gardens')
    pts: [
      [-20, 5],
      [-18.7, 5],
      [-18.7, 8.7],
      [-6.9, 8.7],
      [-6.9, 14.2],
      [-20, 14.2]
    ]
  },
  { name: 'tuin', level: 1, pts: rect(-11.2, 1.7, 15.6, 4) },
  { name: 'picknick', level: 1, pts: rect(4, 7, 9.6, 11) },
  { name: 'doolhof', level: 2, pts: rect(-8, -7.4, 14, 1.4) },
  { name: 'west', level: 2, pts: rect(-24, -19, -10, -4.4) },
  { name: 'hof', level: 2, pts: rect(-9.8, -19, 15.8, -10.8) },
  { name: 'oost', level: 2, pts: rect(16, -19, 26, -4.4) },
  { name: 'burcht', level: 3, pts: rect(-22, -35, 24, -22.3) }
];
export const zoneAt = (x, z) => ZONES.find(q => inPoly(q.pts, x, z)) || null;

/* ---------------- the land ---------------- */
const LILAC = ['#b7aed0', '#a99fc6', '#c3bbd8', '#b9b4d9'],
  SOFT = ['#b9acd8', '#aaa7d6', '#c5afd6', '#aeb5dd'];
export const STONE = { side: '#d9cdbd', cope: '#ebe1d2', dark: '#c3b6aa', rock: '#bdb6c9', rock2: '#cbc5d6' };

/** the soft bell-shaped mountain with its dripping cap of snow (as they were: Oscar, 2026-12-02, "make it cuter mountains") */
export function mountainMaker(root) {
  const SNOW = paper('#fbf7ee', { extra: { flatShading: true } }),
    bellR = s => Math.pow(Math.log(0.1 + s * 0.9) / Math.log(0.1), 0.5);
  return (x, z, h, r, col, seed, y = -0.3) => {
    const R = rng(seed),
      g = new THREE.Group(),
      prof = [new THREE.Vector2(r * 1.03, -0.06)];
    for (let i = 0; i <= 8; i++) prof.push(new THREE.Vector2(r * bellR(i / 8) + 0.001, (i / 8) * h));
    const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 10), paper(col, { extra: { flatShading: true } }));
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    const sc = h > 2.5 ? 0.72 : h > 1.4 ? 0.7 : 0.66,
      drips = 5 + Math.floor(R() * 3),
      ph = R() * 6.28,
      J = 30,
      M = 3,
      pos = [],
      uv = [],
      idx = [];
    for (let j = 0; j <= J; j++) {
      const th = (j / J) * 6.283,
        s0 = sc - 0.1 * Math.pow(0.5 + 0.5 * Math.cos(th * drips + ph), 2);
      for (let i = 0; i <= M; i++) {
        const s = s0 + (1 - s0) * (i / M),
          rr = r * bellR(s) * 1.05 + 0.012;
        pos.push(Math.cos(th) * rr, s * h + 0.012, -Math.sin(th) * rr);
        uv.push(j / J, i / M);
      }
    }
    for (let j = 0; j < J; j++)
      for (let i = 0; i < M; i++) {
        const p = j * (M + 1) + i,
          q = p + M + 1;
        idx.push(p, q, p + 1, q, q + 1, p + 1);
      }
    const cg = new THREE.BufferGeometry();
    cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    cg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    cg.setIndex(idx);
    cg.computeVertexNormals();
    const cap = new THREE.Mesh(cg, SNOW);
    cap.castShadow = true;
    g.add(cap);
    g.position.set(x, y, z);
    g.rotation.y = R() * 6.28;
    const sq = 0.88 + R() * 0.2;
    g.scale.set(sq, 1, 2 - sq);
    g.traverse(o => (o.userData.mountain = true));
    root.add(g);
  };
}
/** the mountains' foot along the whole rim: more mountain between two mountains, never the island's cut side */
function skirt(root, RIM) {
  const n = RIM.length,
    pos = [],
    uv = [],
    idx = [],
    prof = [
      [-0.3, 0.012],
      [0.2, 0.16],
      [0.65, -0.06],
      [1.2, -0.62]
    ];
  for (let i = 0; i <= n; i++) {
    const [x, z] = RIM[i % n],
      [xa, za] = RIM[(i + n - 1) % n],
      [xb, zb] = RIM[(i + 1) % n];
    let nx = zb - za,
      nz = xa - xb;
    const l = Math.hypot(nx, nz) || 1;
    nx /= l;
    nz /= l;
    if (inPoly(RIM, x + nx * 0.3, z + nz * 0.3)) {
      nx = -nx;
      nz = -nz;
    }
    const bump = 0.05 + 0.12 * Math.pow(0.5 + 0.5 * Math.sin(i * 1.3) * Math.cos(i * 0.47), 2);
    prof.forEach(([d, y], j) => {
      pos.push(x + nx * d, y + (j === 1 ? bump : 0), z + nz * d);
      uv.push(i / n, j / 3);
    });
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 3; j++) {
      const p = i * 4 + j,
        q = p + 4;
      idx.push(p, q, p + 1, q, q + 1, p + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  const m = new THREE.Mesh(g, paper(SOFT[1], { side: THREE.DoubleSide, extra: { flatShading: true } }));
  m.receiveShadow = true;
  root.add(m);
}

/** builds the land. o: { bridges: [{ pts, h, fn, off }] floors that go over water, asked first }. Gives { box, stair, wall, feet (the mountains'),
 *  bridges } to build with */
export function castleLand(S, o = {}) {
  const root = S.root,
    A = kasteelLand(),
    P = c => paper(c),
    TURF = paper('#a2c87c', { map: grassMap, bump: grassBump }),
    TURF2 = paper('#97c073', { map: grassMap, bump: grassBump }),
    SIDE = P(STONE.side),
    hill = mountainMaker(root),
    // (the high ones she flies over: peaks.js)
    mountain = (x, z, h, r, col, seed, y = -0.3) => {
      hill(x, z, h, r, col, seed, y);
      if (h + y > 4.4) S.peak([x, z, r * 0.5], h + y);
    };
  const box = (w, h, d, c, x, y, z, ry = 0, to = root) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? P(c) : c);
    m.position.set(x, y + h / 2, z);
    m.rotation.y = ry;
    m.castShadow = m.receiveShadow = true;
    to.add(m);
    return m;
  };

  /* the floors that lie over water or climb a wall go first: in a set the first floor that holds a spot counts */
  const bridges = (o.bridges || []).map(b => {
    const f = S.floor(b.h, b.pts);
    if (b.fn) {
      const [ox, oz] = S.at([0, 0]);
      f.fn = (wx, wz) => b.fn(wx - ox, wz - oz);
    }
    if (b.off) f.off = true;
    return f;
  });
  /** broad stone steps going up northwards between two heights */
  const stair = (x0, x1, zTop, zBot, hTop, hBot, n, cheeks = true) => {
    const d = (zBot - zTop) / n,
      up = (hTop - hBot) / n;
    for (let i = 0; i < n; i++) {
      const z1 = zBot - i * d,
        z0 = z1 - d,
        h = hBot + (i + 1) * up;
      // (each a hair over its neighbours: between two that only touch she would fall through to what is below)
      S.floor(h, rect(x0, z0 - 0.02, x1, z1 + 0.02));
      root.add(slab(rect(x0, z0, x1, z1), h, h - Math.max(-0.05, hBot - 0.6), P(i % 2 ? '#e6dccd' : '#ded3c3'), SIDE));
    }
    // (the cheeks: a low stone border going down with the steps on either side)
    if (cheeks)
      for (const x of [x0 - 0.11, x1 + 0.11]) {
        const L = Math.hypot(zBot - zTop, hTop - hBot),
          m = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.34, L + 0.1), P(STONE.cope));
        m.position.set(x, (hTop + hBot) / 2 + 0.16, (zTop + zBot) / 2);
        m.rotation.x = Math.atan2(hTop - hBot, zBot - zTop);
        m.castShadow = m.receiveShadow = true;
        root.add(m);
      }
  };
  stair(0.9, 3.1, -12, -7.2, KK.C, KK.M, 8);
  stair(-9.8, -8.2, -10.6, 1.9, KK.C, KK.L, 13);
  stair(14.2, 15.8, -10.6, 1.9, KK.C, KK.L, 13);
  stair(-10.7, -9.1, 6.4, 7.1, KK.L, KK.V, 2);
  stair(7.9, 9.7, 1.4, 2.3, KK.M, KK.L, 3);

  /* ---------------- the mountains ---------------- */
  // walked along the rim. Low where a camera looks in over them (the south) and towards the meadow, so the keep shows from
  // the meadow's mountain; high behind the castle. Each keeps her off its foot (a floor with no height)
  const feet = [],
    MR = rng(781);
  {
    const R = A.RIM,
      n = R.length;
    let next = 0,
      s = 0,
      k = 0;
    for (let i = 0; i < n; i++) {
      const [x, z] = R[i],
        [xb, zb] = R[(i + 1) % n],
        seg = Math.hypot(xb - x, zb - z);
      while (next <= s + seg) {
        const t = (next - s) / seg,
          px = x + (xb - x) * t,
          pz = z + (zb - z) * t;
        let nx = zb - z,
          nz = x - xb;
        const l = Math.hypot(nx, nz) || 1;
        nx /= l;
        nz /= l;
        if (inPoly(R, px + nx * 0.3, pz + nz * 0.3)) {
          nx = -nx;
          nz = -nz;
        }
        const north = pz < -24,
          high = pz < -4,
          south = nz > 0.55 && pz > 6;
        const [h, r, out, foot] = north
          ? [7.6 + MR() * 1.6, 3.1 + MR() * 0.4, 0.5, 2.5]
          : high
            ? px < 0
              ? [5.0 + MR() * 0.8, 2.5 + MR() * 0.3, 0.6, 2.1]
              : [5.8 + MR() * 1.0, 2.6 + MR() * 0.3, 0.6, 2.2]
            : south
              ? [1.0 + MR() * 0.2, 1.1 + MR() * 0.15, 0.4, 1.35]
              : [1.8 + MR() * 0.5, 1.5 + MR() * 0.2, 0.1, 1.45];
        // (the stream runs out to the sea between two of them)
        const mouth = Math.hypot(px + 17.1, pz - 14.2) < 1.5;
        if (!mouth) {
          const y = px > -6.6 && pz > -4 ? 0.1 : -0.3;
          mountain(px + nx * out, pz + nz * out, h, r, (north ? LILAC : SOFT)[k % 4], 790 + k, y);
          if (k % 2 || north)
            mountain(
              px + nx * (out + r * 0.5) - nz * r * 0.7,
              pz + nz * (out + r * 0.5) + nx * r * 0.7,
              h * (0.5 + MR() * 0.15),
              r * 0.66,
              SOFT[(k + 2) % 4],
              990 + k,
              y
            );
          feet.push(circlePts(foot, 790 + k, 14).map(([qx, qz]) => [px + qx, pz + qz]));
        }
        k++;
        next += r * 1.05;
      }
      s += seg;
    }
  }
  // the spur between the valley and the waterworks above it, from the western rim to the ledge over the falls; and the
  // rocks that close the gully east of the lake
  for (const [x, z, h, r, foot] of [
    [-22.6, 0.2, 3.3, 2.2, 1.9],
    [-19.4, -0.6, 3.7, 2.4, 2.1],
    [-16.2, 0.3, 3.4, 2.2, 1.9],
    [-13.0, -1.6, 3.2, 2.1, 1.8],
    [-21.0, 2.0, 1.9, 1.5, 1.35],
    [-17.9, 2.1, 2.1, 1.5, 1.35],
    [-11.6, 0.2, 2.2, 1.35, 1.2],
    [-23.6, 3.3, 1.5, 1.3, 1.25],
    [18.4, 0.6, 2.4, 1.6, 1.4],
    [20.4, -2.2, 3.4, 2.1, 1.8],
    [17.6, 4.6, 1.5, 1.3, 1.2]
  ]) {
    mountain(x, z, h, r, SOFT[Math.floor(Math.abs(x * 3)) % 4], 1200 + Math.round(x * 10), x > 0 ? 0.3 : -0.1);
    feet.push(circlePts(foot, 1200 + Math.round(x * 10), 14).map(([qx, qz]) => [x + qx, z + qz]));
  }
  for (const p of feet) S.floor(null, p);
  // (what lies between the spur, the falls' ledge and the ramp, and the gully: rock, nobody walks there)
  S.floor(null, rect(-24, -4.2, -9.95, 1.4));
  S.floor(null, rect(-13.4, 1.4, -11.3, 5.5));
  S.floor(null, rect(15.95, -4.2, 27, 5));
  skirt(root, A.RIM);

  /* ---------------- the water's beds and the terraces ---------------- */
  // the far banks of the lake are the swans': reeds and willows, nobody walks there; the picnic island is one of the bridges'
  S.floor(null, rect(-6.6, 5.3, 21, 16));
  S.floor(null, A.LAKE);
  S.floor(null, A.STREAM);
  S.floor(null, A.MOAT);
  S.floor(KK.C, A.COURT);
  S.floor(KK.M, A.MAZE);
  S.floor(KK.L, A.GARDEN);
  S.floor(KK.V, A.RIM);
  root.add(slab(A.RIM, 0, 0.87, TURF, P(STONE.rock), [A.STREAM.slice().reverse()]));
  root.add(slab(A.GARDEN, KK.L, 0.52, TURF, SIDE, [A.LAKE.slice().reverse()]));
  root.add(slab(A.MAZE, KK.M, 1.1, TURF2, SIDE));
  root.add(slab(A.COURT, KK.C, 3.1, TURF, SIDE, [A.MOAT.slice().reverse()]));
  const water = (pts, y, col, depth = 0.05) => {
    const m = slab(pts, y, depth, paper(col, { extra: { emissive: col, emissiveIntensity: 0.08 } }), whiteEdge);
    m.castShadow = false;
    root.add(m);
    return m;
  };
  water(A.STREAM, KK.STREAM, '#7fbcc0');
  water(A.LAKE, KK.LAKE, '#79b6c2');
  water(A.MOAT, KK.MOAT, '#5f9fb4');

  /** a coping of pale stone along the top of a retaining wall, and its blocks below: from (x0, z) to (x1, z), facing south */
  const face = (x0, x1, z, top, foot, seed = 1) => {
    const R = rng(seed * 31 + 7);
    box(x1 - x0, 0.14, 0.34, STONE.cope, (x0 + x1) / 2, top - 0.02, z - 0.06);
    // (a few blocks stand a little proud of the wall: laid stone, not a sheet of card)
    for (let row = 0; row * 0.42 + 0.3 < top - foot; row++)
      for (let x = x0 + 0.3 + (row % 2) * 0.45; x < x1 - 0.6; x += 0.9 + R() * 0.5)
        if (R() < 0.42)
          box(
            0.5 + R() * 0.3,
            0.3,
            0.06,
            R() < 0.5 ? '#e2d7c8' : '#cfc2b2',
            x + 0.3,
            foot + 0.08 + row * 0.42,
            z + 0.02
          );
  };
  face(-8, 7.7, 1.4, KK.M, KK.L, 1);
  face(9.9, 14, 1.4, KK.M, KK.L, 2);
  face(-8, 0.7, -10.6, KK.C, KK.M, 3);
  face(3.3, 14, -10.6, KK.C, KK.M, 4);
  face(-23.5, -9.95, -4.2, KK.C, 0, 5);
  face(15.95, 25.5, -4.2, KK.C, 0.3, 6);
  return { ...A, box, stair, face, mountain, bridges, feet, P, TURF, TURF2 };
}

/* ---------------- the mist ---------------- */
/* One soft cloud over the whole island and a little way out over the sea, its mountains too; mist.js draws it. It leaves free
   only the spot where she lands and the castle's towers. It lies in four parts, and each sinks away when its ground opens:
   the swans' gardens, the maze, the court with its two wings, and the castle's own bank. Over the mill's valley (`valley`) it
   gives way at her first steps from the landing spot */
const mistTop = (rim, ashore, valley) => {
  const soft = (a, b, x) => {
      const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    },
    out = (r, x, z) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3])),
    // (what stays free, and the sea before it that the camera looks over: the landing spot with the dragon at the cloud's edge,
    // or the whole valley)
    FREE = valley
      ? [[-24.5, 6.3, -20, 24]]
      : [
          [-31, 4, -9.4, 24],
          [-10, 8.7, -6.9, 24]
        ],
    [thin, thick] = valley ? [0, 1.9] : [0.6, 6],
    // (where she may walk once the arch is open: the maze is hers on foot before she may land in it)
    WALKED = [
      [-11.3, 1.4, 26, 16],
      [-8, -10.6, 14, 1.4]
    ];
  return (x, z) => {
    const edge = edgeDist(rim, x, z) * (inPoly(rim, x, z) ? 1 : -1),
      // (`ashore`: it keeps to its own side where the cliff stands before the island, fair-cliff.js)
      behind = ashore ? soft(-7, -3, z) : 0,
      over =
        ((0.55 * soft(-8, -2, edge) + 0.45 * soft(-4, 0.5, edge)) * (1 - behind) + soft(-0.6, 3.4, edge) * behind) *
        soft(thin, thick, Math.min(...FREE.map(r => out(r, x, z)))),
      // (as high as what stands there: over the trees, up to the snow of the mountains, low round the towers)
      high = soft(1.6, -6, z),
      hills = soft(4.5, 0.5, edge) * soft(4, -8, z),
      keep = soft(7.2, 4, Math.hypot(x - 3, z + 31)),
      // (the rocks of the waterfall and the stables' roof stand high beside the castle)
      falls = soft(4.5, 1.5, Math.hypot(x + 10.5, z + 26)),
      stables = soft(5.5, 2.5, Math.hypot(x - 13, z + 27)),
      top =
        (4.4 +
          1.1 * high +
          (1 + 1.6 * soft(-18, -28, z)) * hills +
          0.9 * soft(-18, -21.5, z) +
          2.4 * falls +
          1.2 * stables -
          1.4 * keep -
          MIST_FOOT) *
        over,
      // (one part hands over to the next, so that there is never a gutter between two)
      d = soft(-19.2, -22, z),
      c = soft(0.2, 3.4, Math.min(...WALKED.map(r => out(r, x, z)))) * soft(-1, -3.6, z) * (1 - d),
      b = soft(0.9, -1.6, z) * (1 - d) * (1 - c);
    return [(1 - b - c - d) * top, b * top, c * top, d * top];
  };
};
/** rim: the island's edge */
export function castleMist(S, stage, rim) {
  const PARTS = ['tuin', 'doolhof', 'hof', 'burcht'],
    wide = mistMap(mistTop(rim, false, false)),
    near = mistMap(mistTop(rim, true, false)).image.data,
    far = wide.image.data.slice(),
    // (the same two with the mill's valley under it)
    nearV = mistMap(mistTop(rim, true, true)).image.data,
    farV = mistMap(mistTop(rim, false, true)).image.data,
    // (what is left of the cloud over the castle's bank once she stands before it: a bank of it on either side of the castle,
    // from the moat on, over the waterfall's rocks and the stables' roof)
    beside = mistMap((x, z) => {
      const soft = (a, b, v) => {
          const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
          return t * t * (3 - 2 * t);
        },
        side = Math.max(soft(-3.4, -4.9, x), soft(9.2, 12.2, x)),
        rimmed = soft(-3, 1, edgeDist(rim, x, z) * (inPoly(rim, x, z) ? 1 : -1));
      return [0, 0, 0, (x < 0 ? 15 : 10.6) * side * (x < 0 ? soft(-18.5, -19.5, z) : soft(-19, -21.6, z)) * rimmed];
    }).image.data,
    cloud = { map: wide, k: [0, 0, 0, 0], at: S.at([0, 0]), time: 0 },
    k = [-1, -1, -1, -1];
  let drawn = 0,
    part = -1,
    mill = -1;
  S.shared.castleMist = cloud;
  return {
    state: () => ({ dal: +mill.toFixed(2), ...Object.fromEntries(PARTS.map((n, i) => [n, +k[i].toFixed(2)])) }),
    step({ dt }) {
      cloud.time += dt;
      // (before the cliff has come up out of the sea the cloud has drawn back behind it, and it rolls out again afterwards)
      const back = Math.max(0, Math.min(1, drawn + (S.shared.cliffUp ? dt : -dt) / 1.5));
      const lv = stage.level(),
        up = S.where() === 'kasteel' && !S.flying(),
        // (until she has climbed the maze's stairs the castle stays in its cloud: from the valley and the gardens there are
        // only the towers. Her own last steps lift it)
        below = lv < 2 && S.girl.z - cloud.at[1] > -7.4,
        // (on foot a part clears when she herself goes in: the gardens at her first steps past the gate, the maze as its roses open)
        // (on the court the cloud goes from before the castle only: the waterfall and the stables beside it stay in it until the
        // bridge is down)
        front = up && !below && lv < 3 ? 1 : 0,
        aside = part < 0 ? front : part + Math.sign(front - part) * Math.min(Math.abs(front - part), dt / 2.4),
        // (over the mill: from outside until the arch is open; on foot until she walks up to it)
        over = (up ? !stage.is.dal() : lv < 1) ? 1 : 0,
        milled = mill < 0 ? over : mill + Math.sign(over - mill) * Math.min(Math.abs(over - mill), dt / 2.4),
        want = up ? [!stage.is.tuin(), !stage.is.roos(), below, lv < 3] : [lv < 1, lv < 2, lv < 2, lv < 3];
      if (back !== drawn || aside !== part || milled !== mill) {
        drawn = back;
        part = aside;
        mill = milled;
        const e = part * part * (3 - 2 * part),
          m = mill * mill * (3 - 2 * mill);
        for (let i = 0; i < far.length; i++) {
          const a = far[i] + (farV[i] - far[i]) * m,
            v = a + (near[i] + (nearV[i] - near[i]) * m - a) * drawn;
          wide.image.data[i] = i % 4 === 3 ? v + (beside[i] - v) * e : v;
        }
        wide.needsUpdate = true;
      }
      want.forEach((w, i) => {
        // (there or not there at once when it starts; afterwards it sinks into the ground, or rises out of it)
        if (k[i] < 0) k[i] = +w;
        k[i] += Math.sign(w - k[i]) * Math.min(Math.abs(w - k[i]), dt / 2.4);
        cloud.k[i] = k[i] * k[i] * (3 - 2 * k[i]);
      });
    }
  };
}

/** may she land at (x, z) of the set at this stage? (paper.js asks: mayLand) */
export const mayLand = stage => (x, z) => {
  const q = zoneAt(x, z);
  return !!q && q.level <= stage.level() && edgeDist(q.pts, x, z) > 0.2;
};

/** may she be found standing at (x, z) at this stage: a place kept in a save (paper.js, mayStand). Coarser than the above:
 *  every spot of the island belongs to a part */
export const mayStand = stage => (x, z) => needAt(x, z) <= stage.level();
function needAt(x, z) {
  return z < -21 ? 3 : z < -10.6 || (z < 1.4 && (x < -8 || x > 14)) ? 2 : x > -6.6 || (z < 6.4 && x > -11.3) ? 1 : 0;
}
