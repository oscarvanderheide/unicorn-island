// The land of the Sleeping Castle (docs/islands/kasteel-plan.md; its outlines are in lands.js, kasteelLand): the terraces
// that rise to the north, the stairs between them, the mountains round them, the water's beds, and the two things that
// keep the island's story in order:
//   castleStage   how far she has come on this island, read from the marks in her save. Every gate, the mist and the places
//                 where she may land ask it, so they can never disagree
//   castleMist    the banks of paper cloud over what is still closed, seen from the air and from the meadow. On foot they
//                 hang high overhead and the picture is clear
import { THREE, rng, paper, slab, card, circlePts, inPoly, edgeDist, grassMap, grassBump, whiteEdge } from './kit.js';
import { KK, ORIGIN, kasteelLand } from './lands.js';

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
  'kk-boog',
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
  {
    name: 'dal',
    level: 0,
    // (not the corner behind the arch: that is the gardens')
    pts: [
      [-24, 5],
      [-18.7, 5],
      [-18.7, 8.7],
      [-6.9, 8.7],
      [-6.9, 14.2],
      [-24, 14.2]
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
/** a bank of cloud cut from paper: rows of flat puffs. zone name -> the rectangle it covers (x0, z0, x1, z1), how high */
const BANKS = [
  { zone: 'tuin', level: 1, box: [-6, 5, 17, 14], y: 1.2 },
  { zone: 'doolhof', level: 2, box: [-9, -9, 15.5, 2.5], y: 1.8 },
  { zone: 'west', level: 2, box: [-24, -19, -10, -5], y: 3.8 },
  { zone: 'hof', level: 2, box: [-10, -19, 15, -11], y: 3.8 },
  { zone: 'oost', level: 2, box: [15, -19, 26, -5], y: 3.8 },
  { zone: 'burcht', level: 3, box: [-22, -33, 24, -21.5], y: 3.8 }
];
/* The same cloud, seen from the top of the meadow's mountain, where mama's stars stand over the castle: that is a look from
   the west to the east, and the banks above, cut to be seen from the south, showed only their thin sides and the gardens
   between them. So while she is on the meadow other banks hang here, their faces to that mountain, over the whole island
   within its mountains: only the castle and the mountains stand out of them */
// (the mountain's top and the castle, in this set's measure)
const TOP = [ORIGIN.wei[0] + 58.1 - ORIGIN.kasteel[0], ORIGIN.wei[1] - 14.7 - ORIGIN.kasteel[1]],
  KEEP = [2, -30];
const PUFF = 1.75; // (how high a puff covers what is behind it, over its foot)
/** what stands on the island, each with its top: [x, z, half its width, top], in the set's measure */
const standing = (root, rim) => {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(),
    m4 = new THREE.Matrix4(),
    box = new THREE.Box3(),
    out = [];
  root.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry?.attributes.position) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    box.copy(o.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(inv, o.matrixWorld));
    const x = (box.min.x + box.max.x) / 2,
      z = (box.min.z + box.max.z) / 2,
      r = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) / 2;
    // (not the ground itself; not the castle or the mountains: those may show. And only the west: what stands behind the
    // first rows is hidden by them already, and a cloud as high as that further on hid the castle and the mountains too)
    if (r > 6 || x > -6 || box.max.y < 1.5 || box.max.y > 11 || Math.hypot(x - KEEP[0], z - KEEP[1]) < 7) return;
    if (inPoly(rim, x, z) && edgeDist(rim, x, z) > 0.6 && !o.userData.mountain)
      out.push([x, z, r, Math.min(box.max.y + 0.5, z < -20 ? 6.3 : 8)]);
  });
  return out;
};
const viewSpots = (rim, things, trees) => {
  const l = Math.hypot(KEEP[0] - TOP[0], KEEP[1] - TOP[1]),
    d = [(KEEP[0] - TOP[0]) / l, (KEEP[1] - TOP[1]) / l],
    out = [];
  let row = 0;
  for (let a = -34; a <= 36; a += 2.8, row++)
    for (let s = -36 + (row % 2) * 2.1; s <= 36; s += 4.2) {
      const x = d[0] * a - d[1] * s,
        z = -10 + d[1] * a + d[0] * s,
        far = Math.hypot(x - KEEP[0], z - KEEP[1]);
      if (!inPoly(rim, x, z) || edgeDist(rim, x, z) < 1.4 || far < 7) continue;
      const need = needAt(x, z),
        ground = z < -10.6 || (z < -4.2 && (x < -8 || x > 14)) ? KK.C : KK.M;
      // (lower right before the castle, and at the back, so that the mountains there still look over them)
      const low = (far < 13 && x < KEEP[0] ? 1 : 0) + (x > 15 ? 0.7 : 0);
      const y = ground + 0.5 - low;
      // (as high as what stands close behind it, puff over puff, so that nothing looks out)
      let top = y;
      for (const [tx, tz, r, h] of things) {
        const u = (tx - x) * d[0] + (tz - z) * d[1],
          w = Math.abs((tz - z) * d[0] - (tx - x) * d[1]);
        if (u > -r - 0.3 && u < 3.6 && w < 2.3 + r) top = Math.max(top, h - PUFF - Math.max(0, u) * 0.12);
      }
      const n = Math.ceil((top - y) / 1.3);
      for (let i = 0; i <= n; i++) out.push({ x, z, y: n ? y + ((top - y) * i) / n : y, level: Math.max(1, need) });
    }
  // (a tree close to the edge has no row before it: a few puffs of its own)
  for (const [x, z, r, h] of trees)
    if (x < -6 && z > -20)
      for (let y = h - PUFF + 0.4; y > -0.6; y -= 1.3)
        out.push({ x: x - d[0] * (r + 0.5), z: z - d[1] * (r + 0.5), y, level: Math.max(1, needAt(x, z)) });
  // (the rocks of the waterfall stand high before the castle: a heap of puffs in front of them, narrower going up, no
  // wider than the rocks, so that the tower beside them stays free)
  for (let i = 0; i < 6; i++) {
    const x = -9.4 - d[0] * 5 + d[1] * 0.4,
      z = -25 - d[1] * 5 - d[0] * 0.4;
    out.push({ x, z, y: 3.4 + i * 0.98, wide: 1 - i * 0.075, level: 3 });
  }
  return { spots: out, yaw: Math.atan2(-d[0], -d[1]), side: [-d[1], d[0]] };
};
/** rim: the island's edge; trees: what stands there and is no mesh yet, [[x, z, half its width, top], ...] */
export function castleMist(S, stage, rim, trees = []) {
  const puff = seed => {
      const R = rng(seed),
        n = 5,
        pts = [];
      // (a flat foot, a row of round heads)
      for (let i = 0; i < n; i++) {
        const cx = -2.6 + (i / (n - 1)) * 5.2,
          r = 0.9 + Math.sin((i / (n - 1)) * Math.PI) * 0.75 + R() * 0.25;
        for (let k = 0; k <= 6; k++) {
          const a = Math.PI - (k / 6) * Math.PI;
          pts.push([cx + Math.cos(a) * r * 0.72, 0.35 + Math.sin(a) * r]);
        }
      }
      // (only its upper outline: from left to right, always the highest)
      const top = [];
      for (let x = -3.4; x <= 3.4; x += 0.2) {
        let y = 0.3;
        for (let i = 0; i < pts.length - 1; i++) {
          const [ax, ay] = pts[i],
            [bx, by] = pts[i + 1];
          if ((ax <= x && bx >= x) || (bx <= x && ax >= x))
            y = Math.max(y, ay + ((by - ay) * (x - ax)) / (bx - ax || 1));
        }
        top.push([x, y]);
      }
      // (and a soft underside: from the air it shows over the grass)
      const under = [];
      for (let x = 3.4; x > -3.4; x -= 0.2) under.push([x, -0.34 * Math.abs(Math.sin((x + 3.4) * 0.92 + seed)) ** 0.7]);
      return [[-3.4, 0], ...top, [3.4, 0], ...under].reverse();
    },
    SHAPES = [11, 12, 13, 14].map(puff),
    TINTS = ['#fbf6f2', '#f3edf6', '#eae3f2'];
  const puffCard = (tint, R) => {
      const m = card(
        SHAPES[Math.floor(R() * 4)],
        0.05,
        paper(tint, { extra: { emissive: tint, emissiveIntensity: 0.42 } }),
        whiteEdge
      );
      m.castShadow = false;
      return m;
    },
    glowing = g => {
      const glows = new Set();
      g.traverse(o => {
        for (const m of [o.material].flat()) if (m?.emissiveIntensity > 0.1 && m.emissive?.getHex()) glows.add(m);
      });
      return [...glows].map(m => [m, m.emissiveIntensity]);
    };
  const banks = BANKS.map((b, i) => {
    const g = new THREE.Group(),
      R = rng(500 + i),
      [x0, z0, x1, z1] = b.box;
    g.userData.live = true;
    // (mist is no thing: what it closes off is closed by its own rule, footing.js)
    g.userData.walkIn = true;
    let row = 0;
    for (let z = z0; z <= z1 + 0.1; z += 2.6, row++)
      for (let x = x0 + 2 + (row % 2) * 1.9; x <= x1 - 1; x += 4.6) {
        const tint = TINTS[(row + Math.floor(R() * 2)) % 3];
        const m = puffCard(tint, R);
        m.scale.setScalar(0.9 + R() * 0.3);
        m.position.set(x + (R() - 0.5) * 1.2, b.y + (R() - 0.5) * 0.7, z + (R() - 0.5) * 0.6);
        g.add(m);
      }
    S.root.add(g);
    S.glue(g);
    return { ...b, g, k: -1, ph: i * 1.7, glows: glowing(g) };
  });
  // (measured now, with the whole island built and nothing glued together yet)
  const V = viewSpots(rim, standing(S.root, rim), trees),
    VR = rng(640);
  for (const level of [1, 2, 3]) {
    const g = new THREE.Group();
    g.userData.live = true;
    g.userData.walkIn = true;
    for (const q of V.spots) {
      if (q.level !== level) continue;
      const m = puffCard(TINTS[Math.floor(VR() * 3)], VR);
      m.scale.set(q.wide ?? 1.1 + VR() * 0.3, q.wide ? 1.1 : 1.2 + VR() * 0.35, 1);
      m.rotation.y = V.yaw + (VR() - 0.5) * 0.16;
      const loose = q.wide ? 0.3 : 1;
      m.position.set(
        q.x + (VR() - 0.5) * 0.8 * loose,
        q.y + (VR() - 0.5) * 0.5 * loose,
        q.z + (VR() - 0.5) * 0.8 * loose
      );
      g.add(m);
    }
    S.root.add(g);
    S.glue(g);
    banks.push({ zone: 'zicht' + level, level, y: 0, view: true, g, k: -1, ph: level * 1.7, glows: glowing(g) });
  }
  let time = 0,
    turn = -1; // (1: the banks that face the meadow, 0: the others)
  return {
    state: () => Object.fromEntries(banks.map(b => [b.zone, +b.k.toFixed(2)])),
    step({ dt }) {
      time += dt;
      const lv = stage.level(),
        here = S.where() === 'kasteel',
        up = here && !S.flying(),
        meadow = S.where() === 'wei' && !S.flying(),
        // (on foot the picture is clear, but until she has climbed the maze's stairs the castle stays in its cloud: from the
        // valley and the gardens there is only a flag, the tops of the towers. Her own last steps lift it)
        below = up && lv < 2 && S.girl.z - S.at([0, 0])[1] > -7.4;
      // (seen from another island in the evening it does not shine by itself: a white wall behind the candy island's party)
      const dim = here ? 1 : 1 - 0.85 * S.eve();
      for (const b of banks) for (const [m, k] of b.glows) m.emissiveIntensity = k * dim;
      // (from the one to the other when she flies off: first the new ones come up between the old, then the old sink away, so
      // that it is never bare in between)
      const to = meadow ? 1 : 0;
      turn = turn < 0 ? to : turn + Math.sign(to - turn) * Math.min(Math.abs(to - turn), dt / 5);
      for (const b of banks) {
        const want = b.level > lv && (!up || (below && b.y > 3)) ? 1 : 0;
        // (there or not there at once when it starts; afterwards it rises and thins away, or settles)
        if (b.k < 0) b.k = want;
        b.k += Math.sign(want - b.k) * Math.min(Math.abs(want - b.k), dt / 1.6);
        const e = b.k * b.k * (3 - 2 * b.k);
        const s = Math.max(0, Math.min(1, 2 * (b.view ? turn : 1 - turn))),
          shown = s * s * (3 - 2 * s);
        b.g.visible = b.k > 0.01 && s > 0.01;
        const drift = Math.sin(time * 0.16 + b.ph) * 0.7,
          [dx, dz] = b.view ? V.side : [1, 0];
        b.g.position.set(dx * drift, (1 - e) * 11, dz * drift);
        // (up and away as a bank, thinning only at the very end)
        b.g.scale.set(1, Math.max(0.02, Math.min(1, e * 4) * shown), 1);
      }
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
