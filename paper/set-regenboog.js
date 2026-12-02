// The rainbow island: east of the beach over a long bridge. Everything here has a colour of its own. Made for paper.
//   the rainbow     a real arch at the back of the island: a tap and she rides up one side, over the top and down the other
//   paint puddles   three of them: walk through one and her feet leave prints of that colour, which stay
//   mushrooms       four springy ones in a ring: walking onto one bounces her, the big one highest
//   who lives here  two flamingos in a pink pond (one does as the other does), the parrot on its perch, the rabbit and its holes
// The rainbow stands in the north, behind everything: nothing tall between her and the camera.
import {
  THREE,
  rng,
  paper,
  slab,
  card,
  blob,
  ribbon,
  circlePts,
  inPoly,
  edgeDist,
  edgeMat,
  whiteEdge,
  grassMap,
  grassBump
} from './kit.js';
import { shore, meadow, bouquet, pinwheel, bench, lantern, GROUND } from './props.js';
import { rainbow, paint, mushroom, rainbowTree, BANDS } from './wonders.js';
import { flamingo, parrot, rabbit } from './critters2.js';
import { drums } from './feathers.js';
import { oarThief } from './parrotoar.js';
import { candyFloss, alpaca, monkey, children } from './candy.js';
import { regenboogLand, BACK } from './lands.js';
import { gameHouse } from './games.js';
import { gummyBear } from './gummy.js';
import { gumballs } from './gumball.js';
import { mamaFlies } from './mamafly.js';
import { macaronHill } from './macarons.js';
import { inOval, plantAt, sprinkle } from './flora.js';
import { cardField } from './cardfield.js';
import { POMPOM, FLOSS } from './flowercards.js';
import { LOLLY, CANE, CLOUD } from './sweetcards.js';
import { E, P as PP, piece, ink } from './cut.js';

/** a gumdrop on the slopes: a sugared dome of one colour with a little shine and sugar grains (cut paper, cardfield.js) */
const GUMDROP_CARD = {
  w: 120,
  h: 100,
  size: 0.5,
  n: 5,
  border: 4,
  draw(g, v) {
    const col = ['#f08fa8', '#9ed9a0', '#f2c65c', '#bba6ea', '#8fc3e0'][v % 5],
      dome = [];
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI + (i / 24) * Math.PI;
      dome.push([60 + Math.cos(a) * 50, 88 + Math.sin(a) * 72 * (1 - 0.12 * Math.cos(a * 2))]);
    }
    piece(g, col, PP(dome), 0.8);
    ink(g, 'rgba(255,255,255,.45)', E(44, 42, 12, 18, -0.4));
    for (const [x, y] of [
      [70, 30],
      [84, 50],
      [36, 66],
      [62, 60],
      [92, 74],
      [50, 80]
    ])
      ink(g, 'rgba(255,255,255,.75)', E(x, y, 2.6, 2.2));
  }
};

/** a geometry with a crisp edge between every two faces (folded card, not a smooth round thing) */
const facet = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};

const H_GRASS = 0,
  DECK = -0.12,
  PAL_BASE = 0.5,
  H_PAL = PAL_BASE + 0.12; // (the palette lies on a terrace of its own)
const PERCH = [-13.9, 2.3, 1.25],
  DRUMS = [-15.9, 2.1]; // (the parrot's perch, and its stone with the drums round it, by the jetty south of the path: parrotoar.js; a step and a half further in from the jetty, Oscar 2026-12-01: "the drums are also kinda close to the jetty")
const MONKEY = [8.5, -4.5];
const GUMMY = [9.6, 9.3];
const GUM = [1.7, 1.4]; // (the gumball machine) // (the giant gummy bear and his lemonade: further in from the shore, Oscar 2026-12-01: "too close to the edge and the yellow patch is partly floating")
const COL = { plank: '#c9a878', post: '#8d6a48', path: '#f6ead8', pond: '#f08fba', hole: '#6f5a48' }; // (the flamingos' pond a deeper raspberry: in the old pale pink it hardly showed on the pink ground; now the syrup river's lake, of its syrup)

/** a painter's palette lying on the lawn, in the set's measure: an oval with a bite out of its east end */
function palette(cx, cz, rx, rz) {
  const pts = [];
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2,
      k = 1 - 0.3 * Math.exp(-((Math.atan2(Math.sin(a), Math.cos(a)) / 0.32) ** 2)) + 0.03 * Math.sin(a * 3 + 1);
    pts.push([cx + Math.cos(a) * rx * k, cz + Math.sin(a) * rz * k]);
  }
  return pts;
}

export default {
  name: 'regenboog',
  build(S) {
    const root = S.root,
      P = c => paper(COL[c] || c);
    const rect = (x0, z0, x1, z1) => [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1]
    ];
    const { SAND: SAND0, GRASS: GRASS0, POND, bridge: BR } = regenboogLand();
    // The candy island is candy hills and a syrup river (Oscar, 2026-12-02, paper/islands/regenboog.md): from the jetty one
    // striped candy way runs east to the round place in the middle, and from there a way goes to each thing: the rainbow,
    // the houses, the monkey, the slide and the cake, over the river on wafer bridges and up the hills in steps.
    // Where the jetty comes in, a notch is cut out of the land as wide as its planks and a step deep, as on the meadow
    // (set-wei.js): the planks run on into it and two treads of their own wood step up to the candy ground
    const N = { c: [-19.4, 0], u: [-1, 0], n: [0, -1], half: 0.68, path: 0.95 };
    N.at = (t, sv = 0) => [N.c[0] + N.u[0] * t + N.n[0] * sv, N.c[1] + N.u[1] * t + N.n[1] * sv];
    // where the line c + n s + u t leaves the polygon outward: [t, edge, point], or null
    const leave = (Pl, sv) => {
      let best = null;
      for (let i = 0; i < Pl.length; i++) {
        const [ax, az] = Pl[i],
          [bx, bz] = Pl[(i + 1) % Pl.length],
          ox = N.c[0] + N.n[0] * sv,
          oz = N.c[1] + N.n[1] * sv,
          ex = bx - ax,
          ez = bz - az,
          den = N.u[0] * ez - N.u[1] * ex;
        if (Math.abs(den) < 1e-9) continue;
        const t = ((ax - ox) * ez - (az - oz) * ex) / den,
          q = ((ax - ox) * N.u[1] - (az - oz) * N.u[0]) / den;
        if (q < 0 || q > 1 || t < 0) continue;
        if (!best || t > best.t) best = { t, i, q, pt: [ox + N.u[0] * t, oz + N.u[1] * t] };
      }
      return best;
    };
    N.shore = Math.min(leave(SAND0, -N.half).t, leave(SAND0, N.half).t);
    N.tIn = N.shore - 1.0; // (one step deep, from the shore's nearer side)
    N.deck = N.tIn + 0.6; // (the planks run on to the two treads)
    N.end = N.at(N.tIn - 0.02);
    const notch = Pl => {
      const A = leave(Pl, -N.half),
        B = leave(Pl, N.half);
      if (!A || !B) return Pl;
      const inner = sv => N.at(N.tIn, sv);
      A.inner = inner(-N.half);
      B.inner = inner(N.half);
      const L = Pl.length,
        fwd = (B.i - A.i + L) % L,
        back = (A.i - B.i + L) % L;
      let [f, g] = fwd < back || (fwd === 0 && A.q < B.q) ? [A, B] : [B, A];
      if (f.i === g.i && f.q > g.q) [f, g] = [g, f];
      const out = [f.pt, f.inner, g.inner, g.pt],
        m = f.i === g.i ? L : (f.i - g.i + L) % L;
      for (let k = 0; k < m; k++) out.push(Pl[(g.i + 1 + k) % L]);
      return out;
    };
    const SAND = notch(SAND0),
      GRASS = notch(GRASS0);

    // the rainbow island's own look (Oscar: the islands felt alike): 'candy land', ground of candy-floss pink, a striped path, clouds resting on the ground, giant sweets
    const CANDY = paper('#f4d2de', { map: grassMap, bump: grassBump }),
      MINT = paper('#c6ead8', { map: grassMap, bump: grassBump });
    // a line through the points as the ribbons draw it (a soft curve), at about one step apart, with `a` cut off its start and
    // `b` off its end
    const along = (line, a = 0, b = 0) => {
      const n = line.length,
        at = i => line[Math.max(0, Math.min(n - 1, i))],
        mid = [];
      for (let i = 0; i < n - 1; i++)
        for (let k = 0; k < 16; k++) {
          const t = k / 16,
            [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
          mid.push(
            [0, 1].map(
              j =>
                0.5 *
                (2 * p1[j] +
                  (p2[j] - p0[j]) * t +
                  (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t +
                  (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t)
            )
          );
        }
      mid.push(line[n - 1]);
      const d = [0];
      for (let i = 1; i < mid.length; i++)
        d.push(d[i - 1] + Math.hypot(mid[i][0] - mid[i - 1][0], mid[i][1] - mid[i - 1][1]));
      const L = d[d.length - 1],
        from = Math.min(a, L / 2 - 0.1),
        to = Math.max(L - b, L / 2 + 0.1),
        m = Math.max(2, Math.round((to - from) / 1.0)),
        pt = s => {
          let i = 1;
          while (i < d.length - 1 && d[i] < s) i++;
          const f = (s - d[i - 1]) / (d[i] - d[i - 1] || 1);
          return [mid[i - 1][0] + (mid[i][0] - mid[i - 1][0]) * f, mid[i - 1][1] + (mid[i][1] - mid[i - 1][1]) * f];
        };
      return Array.from({ length: m + 1 }, (_, i) => pt(from + ((to - from) * i) / m));
    };
    // the island's own kind of way: cream, with a lilac and a mint stripe down its middle. The stripes stop short of where it
    // meets the round place, another way, a door's paved spot or the jetty's landing (`a`, `b`), so only the cream runs into them
    // the ways' lines (drawn under paths, below): the valleys follow them
    const WAYS = {
      main: [N.at(N.tIn - 1.2), [-15.6, 0.15], [-12.0, 0.45], [-8.0, 0.55], [-4.6, 0.9], [-2.4, 1.1]],
      memory: [
        [-15.1, -0.22],
        [-15.5, -1.2],
        [-16.0, -2.4],
        [-16.2, -3.1]
      ],
      rainbow: [
        [-0.3, -0.2],
        [-0.2, -1.8],
        [-0.15, -3.5]
      ],
      xylo: [
        [0.24, -1.95],
        [2.4, -2.5],
        [4.9, -3.9],
        [6.5, -6.0],
        [7.5, -7.9],
        [7.8, -8.8]
      ],
      east: [
        [2.1, 0.3],
        [4.8, -0.3],
        [7.9, -1.1],
        [10.1, -2.4],
        [10.8, -3.3]
      ],
      se: [
        [0.9, 2.8],
        [3.4, 4.3],
        [6.2, 5.6],
        [9.2, 6.5],
        [12.0, 7.2],
        [14.0, 7.85],
        [16.3, 7.6],
        [17.8, 6.0],
        [18.2, 5.0]
      ],
      alpacas: [
        [-12.3, 0.95],
        [-12.7, 2.6],
        [-12.5, 4.2],
        [-12.6, 5.4]
      ],
      maypole: [
        [3.0, 8.6],
        [2.3, 9.9],
        [1.2, 10.9],
        [0.6, 11.3]
      ],
      climb: [
        [-6.4, 0.2],
        [-6.1, -2.3],
        [-5.0, -4.3],
        [-6.4, -5.9],
        [-8.4, -6.5],
        [-9.4, -7.9],
        [-8.4, -9.0],
        [-9.4, -10.0],
        [-10.4, -10.4]
      ]
    };
    // the round place in the middle, where the ways meet
    const MID = [-0.28, 1.26];
    // the syrup river: from its spring high on the hill behind the rainbow, down the terraces, along the valley into the
    // flamingos' pond (its lake), and out of it to the sea
    const RIVER = {
      spring: [
        [1.0, -12.6],
        [1.9, -11.2],
        [3.0, -9.6]
      ],
      valley: [
        [3.0, -9.6],
        [4.4, -8.2],
        [5.6, -6.6],
        [5.4, -4.9],
        [6.3, -2.9],
        [7.1, -1.0],
        [7.4, 0.7],
        [8.2, 2.6]
      ],
      out: [
        [9.6, 4.6],
        [9.4, 5.9],
        [8.4, 6.9],
        [6.9, 7.9],
        [6.0, 9.8],
        [5.8, 12.0],
        [5.6, 14.8]
      ]
    };
    // Candy hills and a syrup river (Oscar, 2026-12-02: the candy wood was too like the forest, "for candy island it should
    // have a different feel"; then, on the first hills: the land itself should roll). The island is one height that rises
    // to the back (the camera looks north over it), cut into terraces of card 0.25 high, so she walks up them anywhere
    // (she steps up 0.34). Big hills merge into each other; the ways and the river run in the valleys between them, and the
    // things sit in hollows, flat at the ground's own height (the rabbit, the flamingos, the paints, the rainbow and the cake
    // keep theirs)
    // hills [x, z, height, how far east-west, how far north-south]
    const BUMPS = [
      [-9.8, -9.8, 2.2, 5.0, 3.2],
      [-1.0, -11.8, 2.0, 5.4, 2.4],
      [12.2, -9.8, 2.0, 4.2, 3.0],
      [18.4, -5.6, 1.3, 2.6, 2.8],
      [-18.6, -7.6, 1.0, 2.6, 2.8],
      [-6.2, -3.6, 1.1, 2.0, 1.8],
      [3.6, -4.8, 1.0, 1.9, 1.8],
      [-17.4, 6.0, 0.9, 2.2, 2.2],
      [-7.6, 11.6, 0.8, 2.6, 1.8],
      [2.6, 12.4, 0.6, 2.2, 1.4],
      [15.0, 10.6, 0.6, 2.8, 1.6],
      [-7.6, 2.6, 0.6, 1.6, 1.0],
      [-13.6, -1.6, 0.6, 1.4, 1.0],
      [13.4, -1.8, 0.7, 1.4, 1.2]
    ];
    // hollows, flat at the ground [x, z, how far east-west, how far north-south]
    const HOLLOWS = [
      [-15.8, 3.6, 3.0, 2.3], // the parrot's drums and her mat
      [-11.0, 3.0, 1.6, 1.3], // the candy floss lady
      [-12.6, 7.6, 2.5, 2.0, 0.75], // the alpacas, on a terrace of their own (they walk on what is under them)
      [-10.0, -3.2, 2.5, 2.0], // the mushrooms
      [-3.6, 6.9, 6.3, 3.6, PAL_BASE], // the palette, on a terrace
      [-1.2, 12.2, 2.4, 2.0], // the maypole
      [4.2, 8.0, 2.3, 2.0], // the rabbit's holes
      [9.24, 3.64, 3.0, 2.2], // the flamingos' pond
      [10.2, 10.0, 3.4, 2.4], // the gummy bear's lemonade
      [0.0, -5.2, 5.6, 3.2], // the rainbow and its beds
      [0.6, 1.4, 4.2, 2.7], // the round place, the gumball machine, the rainbow tree
      [15.4, 3.2, 4.2, 4.2], // the cake, its stair and its slide
      [9.9, -4.6, 3.0, 2.2], // the stamp house and the monkey
      [7.2, -9.6, 2.6, 1.9], // the xylophone house
      [-15.6, -4.2, 2.8, 2.0], // the memory house
      [-19.6, 0, 2.2, 1.6] // the landing
    ];
    const segD = (x, z, line) => {
      let best = 1e9;
      for (let i = 0; i < line.length - 1; i++) {
        const [ax, az] = line[i],
          [bx, bz] = line[i + 1],
          ex = bx - ax,
          ez = bz - az,
          t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)));
        best = Math.min(best, Math.hypot(x - ax - ex * t, z - az - ez * t));
      }
      return best;
    };
    const VALLEYS = [
      ...['main', 'memory', 'rainbow', 'xylo', 'east', 'se', 'alpacas', 'maypole'].map(n => [along(WAYS[n]), 0.65]),
      [along(RIVER.valley), 1.0],
      [along(RIVER.out), 1.0]
    ];
    const SLOPE = 0.5; // (how fast the land may rise beside a valley or a hollow: a terrace half a step wide)
    const height = (x, z) => {
      if (!inPoly(GRASS, x, z)) return 0;
      let h = 0.8 + Math.max(0, Math.min(1, (14 - z) / 28)) * 0.8;
      for (const [bx, bz, a, sx, sz] of BUMPS) h += a * Math.exp(-(((x - bx) / sx) ** 2 + ((z - bz) / sz) ** 2));
      // (down to the shore in terraces: steep at the back, where the camera does not look, gentle at the front)
      h = Math.min(h, (0.45 + 0.6 * Math.max(0, Math.min(1, -z / 12))) * (edgeDist(GRASS, x, z) - 0.5));
      for (const [hx, hz, rx, rz, t = 0] of HOLLOWS) {
        const e = Math.hypot((x - hx) / rx, (z - hz) / rz);
        if (e < 3) h = Math.min(h, t + 0.1 + SLOPE * (e - 1) * Math.min(rx, rz));
      }
      for (const [line, w] of VALLEYS) h = Math.min(h, SLOPE * (segD(x, z, line) - w));
      // (a raised hollow is a flat terrace with its own sides stepping down round it)
      for (const [hx, hz, rx, rz, t = 0] of HOLLOWS) {
        if (!t) continue;
        const e = Math.hypot((x - hx) / rx, (z - hz) / rz);
        h = e < 1 ? t + 0.1 : Math.max(h, t + 0.1 - SLOPE * (e - 1) * Math.min(rx, rz));
      }
      return Math.max(0, h);
    };
    // the land itself, smooth (Oscar, on the terraced hills: "cant it be smooth hills ... its a bit too much visually
    // otherwise"): one sheet of card drawn over the land's height, soft pastel by height (candy pink in the valleys, lemon
    // cream, mint, lilac on the tops). Her floor follows it (a floor with `fn`, paper.js floorAt)
    const groundAt = (x, z) => height(x, z);
    {
      const GS = 0.3,
        X0 = -22.4,
        Z0 = -16,
        NX = Math.ceil(44.8 / GS) + 1,
        NZ = Math.ceil(32 / GS) + 1,
        HG = new Float32Array(NX * NZ);
      for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) HG[j * NX + i] = height(X0 + i * GS, Z0 + j * GS);
      const STOPS = [
          [0, new THREE.Color('#f4d2de')],
          [0.55, new THREE.Color('#fbe9b8')],
          [1.15, new THREE.Color('#cdeedd')],
          [1.8, new THREE.Color('#ddd2f5')],
          [2.6, new THREE.Color('#e9defa')]
        ],
        tint = h => {
          for (let k = 0; k < STOPS.length - 1; k++)
            if (h <= STOPS[k + 1][0]) {
              const f = (h - STOPS[k][0]) / (STOPS[k + 1][0] - STOPS[k][0]);
              return STOPS[k][1].clone().lerp(STOPS[k + 1][1], f * f * (3 - 2 * f));
            }
          return STOPS[STOPS.length - 1][1].clone();
        };
      const pos = [],
        col = [],
        uv = [],
        idx = [],
        vid = new Int32Array(NX * NZ).fill(-1),
        vert = (i, j) => {
          const n = j * NX + i;
          if (vid[n] < 0) {
            const x = X0 + i * GS,
              z = Z0 + j * GS,
              h = HG[n],
              c = tint(h);
            vid[n] = pos.length / 3;
            // (where the land meets the flat ground the sheet dips just under it, so the two meet on a smooth line)
            pos.push(x, h > 0.02 ? h + 0.004 : -0.03, z);
            col.push(c.r, c.g, c.b);
            uv.push(x / 4, z / 4);
          }
          return vid[n];
        };
      for (let j = 0; j < NZ - 1; j++)
        for (let i = 0; i < NX - 1; i++) {
          const q = [HG[j * NX + i], HG[j * NX + i + 1], HG[(j + 1) * NX + i + 1], HG[(j + 1) * NX + i]];
          // (where the land lies flat at the ground the candy ground itself shows: no sheet over it)
          if (Math.max(...q) < 0.02) continue;
          const a = vert(i, j),
            b = vert(i + 1, j),
            c = vert(i + 1, j + 1),
            d = vert(i, j + 1);
          idx.push(a, d, b, b, d, c);
        }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      geo.setIndex(idx);
      geo.computeVertexNormals();
      const land = new THREE.Mesh(
        geo,
        paper('#ffffff', {
          map: grassMap,
          bump: grassBump,
          extra: { vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1 }
        })
      );
      land.receiveShadow = land.castShadow = true;
      // (not glued with the rest: glueing repaints a piece in its paper's one colour, and this one carries its own)
      land.userData.live = true;
      root.add(land);
    }
    // a flat piece of card laid over the land, following its rise and fall (a way up a hill, the spring's stream)
    const drape = (pts, mat, lift) => {
      const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z))),
        geo = new THREE.ShapeGeometry(shape, 2);
      geo.rotateX(-Math.PI / 2);
      const pa = geo.attributes.position;
      for (let i = 0; i < pa.count; i++) pa.setY(i, height(pa.getX(i), pa.getZ(i)) + lift);
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, mat);
      m.receiveShadow = true;
      root.add(m);
      return m;
    };
    // no sand round it (Oscar, 2026-12-01: "i also dont think the candy island [needs] a coast line"): the candy ground reaches
    // the sea all round, as deep as the sand went. (GRASS, the old edge of the candy, is still what planting keeps inside)
    shore(S, [[SAND, H_GRASS, 0.87, CANDY]]);
    root.add(slab(POND, H_GRASS + 0.02, 0.02, P('pond'), whiteEdge));
    // (its bank, as the river's)
    root.add(slab(blob(9.24, 3.64, 2.68, 1.86, 603, 32, 0.06), H_GRASS + 0.008, 0.008, P('#fbd3e3'), P('#fbd3e3')));
    // no bridge from the beach any more (Oscar: the boat, as in the pixel game): a short jetty where the boat comes in (boat.js,
    // set-strand.js). Its planks run into the notch, up to the treads
    const J0 = BR.x1 - 2.2,
      JE = N.at(N.deck)[0];
    for (let x = J0; x < JE - 0.02; x += 0.32)
      root.add(slab(rect(x, BR.z0 - 0.05, Math.min(x + 0.28, JE), BR.z1 + 0.05), DECK, 0.06, P('plank'), edgeMat));
    for (const x of [J0 + 0.15, N.at(N.shore + 0.15)[0]])
      for (const z of [BR.z0, BR.z1]) {
        const m = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6)), P('post'));
        m.castShadow = true;
        m.position.set(x, DECK - 0.6, z);
        root.add(m);
      }
    // in the notch two treads of the planks' own wood, up from the deck to the candy ground
    const treads = [];
    {
      const w = N.half - 0.03;
      [
        [N.tIn - 0.05, N.tIn + 0.3, H_GRASS],
        [N.tIn + 0.3, N.deck, H_GRASS - 0.06]
      ].forEach(([t0, t1, h]) => {
        const pts = [N.at(t0, -w), N.at(t1, -w), N.at(t1, w), N.at(t0, w)];
        root.add(slab(pts, h, h + 0.7, P('plank'), edgeMat));
        treads.push([h, pts]);
      });
      // (the ground's floor keeps 0.22 in from its edge, so a floor of candy runs on up to the first tread: she walks on)
      treads.push([H_GRASS, [N.at(N.tIn - 0.4, -w), N.at(N.tIn, -w), N.at(N.tIn, w), N.at(N.tIn - 0.4, w)]]);
    }

    S.sea({ land: [SAND], x0: -48, x1: 40, z0: -30, z1: 32, deep: [230, 180, 0, 0], fine: 1.8 });
    // under the sea until she has rowed through all seven rings (voyage.js); then it rises (Oscar: "it would be awesome if we
    // could have candy island raise from out of the sea once we travelled with the boat through the seven rings")
    const SUNK = -5.2;
    S.sink('down');
    S.raise(SUNK);
    S.seaLand(false, false);
    let rising = -1,
      risen = false,
      first = true,
      rises = 0,
      riseT = 6.5;
    const [mx, mz] = S.at([0, 0]),
      shoreAt = i => {
        const [x, z] = SAND[Math.floor(i) % SAND.length];
        return S.at([x, z]);
      };
    const riseNow = () => {
      risen = true;
      rising = -1;
      S.sink(false);
      S.raise(0);
      S.seaLand(true);
      S.gear.island = true;
      for (const f of S.myFigures()) {
        f.g.visible = true;
      }
    };
    S.shared.island = {
      risen: () => risen,
      middle: [mx, mz],
      now: () => {
        if (!risen) riseNow();
      },
      rise: (fast = false) => {
        if (risen || rising >= 0) return false;
        rising = 0;
        riseT = fast ? 2.2 : 6.5;
        rises++;
        S.sink('rising');
        S.sfx.whoosh();
        return true;
      }
    }; // (fast: under her boat, which it throws up into the sky: voyage.js)
    S.floorBox(DECK, J0, BR.z0, JE, BR.z1);
    for (const [h, pts] of treads) S.floor(h, pts);
    // the macaron hill in the east, with its stair and its long slide (macarons.js): its floors before the grass's, so they count
    const HILL = [16.0, 1.9],
      HILLBOX = [HILL[0] - 4, HILL[1] - 2.4, HILL[0] + 4, HILL[1] + 5],
      hill = macaronHill(S, HILL[0], HILL[1], H_GRASS);
    S.water(H_GRASS, POND);
    // the painting corner lies on a big wooden palette, a step up from the lawn, with its thumb hole (wonders.js paint, below)
    const PALETTE = palette(-3.2, 6.9, 5.0, 2.9),
      THUMB = blob(0.1, 8.1, 0.42, 0.3, 812, 18, 0.04);

    /* ---------------- paths ---------------- */
    const laid = [];
    let layer = 0;
    const lay = (pts, c, y = H_GRASS) => {
      const up = 0.015 + layer++ * 0.003,
        mat = typeof c === 'string' ? P(c) : c;
      // (over a hill the piece follows the land; on the flat it is a card with its cut edge)
      // (the ways' cream gets a cut edge of its own colour: where a way runs into another, into the round place or into the
      // jetty's landing, a pale one drew a seam across the cream, one piece laid on top of another instead of one way)
      if (y === H_GRASS && pts.some(([x, z]) => height(x, z) > 0.02)) drape(pts, mat, up + 0.01);
      else root.add(slab(pts, y + up, up, mat, c === 'path' ? mat : whiteEdge));
      laid.push(pts);
      return pts;
    };
    // a line cut where the ground under it changes height: [y, points] for each run. A lower run reaches on a little under
    // the higher ground's cut edge, so the pieces meet with no gap; a higher one stops at its edge (Oscar: nothing floating)
    const runs = pts => {
      const fine = [];
      for (let i = 0; i < pts.length - 1; i++)
        for (let k = 0; k < 6; k++) {
          const t = k / 6;
          fine.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]);
        }
      fine.push(pts[pts.length - 1]);
      const ys = fine.map(([x, z]) => groundAt(x, z)),
        out = [];
      let i = 0;
      while (i < fine.length) {
        let j = i;
        while (j + 1 < fine.length && ys[j + 1] === ys[i]) j++;
        const run = fine.slice(i, j + 1);
        if (i > 0 && ys[i - 1] > ys[i]) run.unshift(fine[i - 1]);
        if (j + 1 < fine.length && ys[j + 1] > ys[i]) run.push(fine[j + 1]);
        // (thinned to about half a step apart: the ribbon makes its own soft curve between them)
        const thin = run.filter((q, n) => n === 0 || n === run.length - 1 || n % 3 === 0);
        if (thin.length > 1) out.push([ys[i], thin]);
        i = j + 1;
      }
      return out;
    };
    const candyWay = (line, seed, a = 0, b = 0, w = 0.95) => {
      lay(ribbon(along(line), w, seed, 0.01), 'path');
      const inner = along(line, a, b);
      lay(ribbon(inner, w * 0.65, seed, 0.01), '#cbb9f0');
      lay(ribbon(inner, w * 0.32, seed, 0.01), '#bfe8d8');
    };
    // where the way leaves the jetty it is as wide as the planks and narrows to its own width over a step or so (Oscar on the
    // meadow: "the bridge is wider than the start of the path. thats also kinda weird")
    const FLARE = 1.3; // (as WAYS.main's start)
    {
      const side = [],
        wide = f => N.half - 0.03 + (N.path / 2 - (N.half - 0.03)) * f * f * (3 - 2 * f); // (a soft curve in, not a straight funnel)
      for (let k = 0; k <= 8; k++) side.push([N.tIn - 0.06 - (k / 8) * FLARE, wide(k / 8)]);
      lay([...side.map(([t, h]) => N.at(t, h)), ...side.reverse().map(([t, h]) => N.at(t, -h))], 'path');
    }
    // How the ways join (Oscar, of the forest: "the connections for other paths also feel weird. like just things added on
    // top of each other instead of truly being connected"): a side way starts in the middle of the way it leaves and is laid
    // first, so that way's cream and stripes go on over it and no blunt end lies across them; the round place comes last,
    // over the ends of the ways that meet in it. (Only for laying: the valleys and the bridges keep WAYS as it is)
    const joined = (line, into) => {
      const [px, pz] = line[0],
        trunk = along(WAYS[into]);
      let best = null,
        bd = Infinity;
      for (let i = 0; i < trunk.length - 1; i++) {
        const [ax, az] = trunk[i],
          [bx, bz] = trunk[i + 1],
          l2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1,
          f = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (pz - az) * (bz - az)) / l2)),
          q = [ax + (bx - ax) * f, az + (bz - az) * f],
          d = Math.hypot(q[0] - px, q[1] - pz);
        if (d < bd) [best, bd] = [q, d];
      }
      // (a start just off the middle is moved onto it; one further away gets the middle as one more point)
      return bd < 0.8 ? [best, ...line.slice(1)] : [best, ...line];
    };
    // side ways that end at something to find: from the main way north-west to the memory house's door, past the candy floss
    // lady to the alpacas' meadow, and up over the gumdrop mound and the marshmallow hill's terraces to the lookout on its top
    candyWay(joined(WAYS.memory, 'main'), 633, 0.8, 0.4, 0.8);
    candyWay(joined(WAYS.alpacas, 'main'), 638, 0.7, 0, 0.75);
    candyWay(joined(WAYS.climb, 'main'), 641, 0.8, 0, 0.75);
    // and north-east off the rainbow's way, past the rainbow's east foot, to the xylophone house's door
    candyWay(joined(WAYS.xylo, 'rainbow'), 635, 0.8, 0.4, 0.8);
    // the main way: from the jetty east, past the parrot's drums and the candy floss lady, to the round place
    candyWay(WAYS.main, 631, 0.3, 0.9);
    // north, to the foot of the rainbow
    candyWay(WAYS.rainbow, 634, 0.7, 0);
    // east, to the stamp house's door, the monkey on his lollipop beside it
    candyWay(WAYS.east, 636, 0.7, 0.4, 0.85);
    // south-east, past the rabbit's holes and between the flamingos' pond and the lemonade, to the slide's end and the cake's stair
    candyWay(WAYS.se, 637, 0.7, 0, 0.85);
    // and from the rabbit's clearing on to the maypole
    candyWay(WAYS.maypole, 639, 0, 0, 0.75);
    // the round place in the middle, where the ways meet
    lay(blob(MID[0], MID[1], 2.6, 1.9, 632, 36, 0.06), 'path');

    /* ---------------- the syrup river ---------------- */
    // pink syrup springs high on the hill behind the rainbow, falls down its terraces, winds along the valley under the
    // xylophone's way and the stamp house's way into the flamingos' pond (its lake), and out of it under the slide's way to
    // the sea. She cannot walk in it (with the snorkel she swims, as in the pond): little arched wafer bridges carry the ways
    // over it where it bends
    const SYRUP = paper('#f08fba', { extra: { roughness: 0.3 } }),
      EDGE = paper('#fbd3e3'),
      SHINE = paper('#fde9f2', { extra: { roughness: 0.25 } }),
      syrupFloors = [];
    // a ribbon along the line, its width w(f) (f: 0 at the start, 1 at the end), as soft as the ways' (kit.js ribbon)
    const band = (line, w) => {
      const n = line.length,
        at = i => line[Math.max(0, Math.min(n - 1, i))],
        mid = [];
      for (let i = 0; i < n - 1; i++)
        for (let k = 0; k < 8; k++) {
          const t = k / 8,
            [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
          mid.push(
            [0, 1].map(
              j =>
                0.5 *
                (2 * p1[j] +
                  (p2[j] - p0[j]) * t +
                  (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t +
                  (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t * t * t)
            )
          );
        }
      mid.push(line[n - 1]);
      const L = [],
        R = [];
      mid.forEach(([x, z], i) => {
        const [px, pz] = mid[Math.max(0, i - 1)],
          [qx, qz] = mid[Math.min(mid.length - 1, i + 1)],
          l = Math.hypot(qx - px, qz - pz) || 1,
          h = w(i / (mid.length - 1)) / 2;
        L.push([x - ((qz - pz) / l) * h, z + ((qx - px) / l) * h]);
        R.push([x + ((qz - pz) / l) * h, z - ((qx - px) / l) * h]);
      });
      return [...L, ...R.reverse()];
    };
    // wider where it slows in the valley, narrower where it runs fast down the hill and under a bridge
    const wide = f => 1.05 + 0.4 * Math.sin(f * Math.PI * 3) ** 2;
    const water = (line, y, w, seed) => {
      root.add(
        slab(
          band(line, f => w(f) + 0.34),
          y + 0.01,
          0.01,
          EDGE,
          EDGE
        )
      );
      root.add(slab(band(line, w), y + 0.016, 0.006, SYRUP, SYRUP));
      if (line.length > 3)
        root.add(
          slab(
            band(line.slice(1, -1), f => 0.12 + 0.08 * Math.sin(f * 9 + seed)),
            y + 0.019,
            0.003,
            SHINE,
            SHINE
          )
        );
      const edge = band(line, f => w(f) + 0.34);
      laid.push(edge);
      syrupFloors.push([y, edge]);
    };
    // down the hill: a stream of syrup lying on the slope (a trickle she can step over)
    {
      const line = along(RIVER.spring);
      drape(
        band(line, () => 1.14),
        EDGE,
        0.03
      );
      drape(
        band(line, () => 0.8),
        SYRUP,
        0.04
      );
      laid.push(band(line, () => 1.14));
    }
    water(along(RIVER.valley), H_GRASS, wide, 653);
    water(along(RIVER.out), H_GRASS, wide, 654);

    // the wafer bridges: where a way crosses the river, a little arch of wafer along the way, with rails of rolled wafer on
    // candy-cane posts. Each slice of its deck is a floor a little higher than the last (she walks up and over)
    const WAFER = paper('#efcd92'),
      WAFER2 = paper('#d5a965'),
      CANE_R = paper('#e9636f'),
      CANE_W = paper('#fbf5ea'),
      bridgeFloors = [];
    const cross = (A, B) => {
      for (let i = 0; i < A.length - 1; i++)
        for (let j = 0; j < B.length - 1; j++) {
          const [ax, az] = A[i],
            [bx, bz] = A[i + 1],
            [cx, cz] = B[j],
            [dx, dz] = B[j + 1],
            den = (bx - ax) * (dz - cz) - (bz - az) * (dx - cx);
          if (Math.abs(den) < 1e-9) continue;
          const t = ((cx - ax) * (dz - cz) - (cz - az) * (dx - cx)) / den,
            u = ((cx - ax) * (bz - az) - (cz - az) * (bx - ax)) / den;
          if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return [ax + (bx - ax) * t, az + (bz - az) * t, bx - ax, bz - az];
        }
      return null;
    };
    const rod = (a, b, r, m) => {
      const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]),
        l = v.length(),
        c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, l, 6), m);
      c.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
      c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
      c.castShadow = true;
      root.add(c);
    };
    const BRIDGES = [];
    for (const w of ['xylo', 'east', 'se'])
      for (const r of [RIVER.valley, RIVER.out]) {
        const c = cross(along(WAYS[w]), along(r));
        if (c) BRIDGES.push(c);
      }
    for (const [x, z, dx, dz] of BRIDGES) {
      const l = Math.hypot(dx, dz),
        ux = dx / l,
        uz = dz / l,
        at = (t, sv) => [x + ux * t - uz * sv, z + uz * t + ux * sv],
        HL = 1.35,
        HW = 0.56,
        n = 9,
        hump = t => 0.04 + 0.26 * Math.cos((t / HL) * Math.PI * 0.5);
      for (let i = 0; i < n; i++) {
        const t0 = -HL + (2 * HL * i) / n,
          t1 = t0 + (2 * HL) / n,
          y = hump((t0 + t1) / 2),
          deck = [at(t0, -HW), at(t1, -HW), at(t1, HW), at(t0, HW)];
        root.add(slab(deck, y, y, WAFER, WAFER2));
        // (the wafer's grid pressed into the deck)
        root.add(
          slab(
            [at(t0 + 0.12, -HW), at(t0 + 0.16, -HW), at(t0 + 0.16, HW), at(t0 + 0.12, HW)],
            y + 0.003,
            0.003,
            WAFER2,
            WAFER2
          )
        );
        for (const sv of [-0.3, 0, 0.3])
          root.add(
            slab(
              [at(t0, sv - 0.02), at(t1, sv - 0.02), at(t1, sv + 0.02), at(t0, sv + 0.02)],
              y + 0.003,
              0.003,
              WAFER2,
              WAFER2
            )
          );
        bridgeFloors.push([y, deck]);
      }
      // the rails: a rolled wafer each side over striped posts at the ends and the middle
      for (const sv of [-HW + 0.05, HW - 0.05]) {
        const P3 = t => {
          const [px, pz] = at(t, sv);
          return [px, hump(Math.max(-HL + 0.01, Math.min(HL - 0.01, t))) + 0.32, pz];
        };
        for (let i = 0; i < 6; i++)
          rod(P3(-HL + 0.1 + (i * (2 * HL - 0.2)) / 6), P3(-HL + 0.1 + ((i + 1) * (2 * HL - 0.2)) / 6), 0.04, WAFER);
        for (const t of [-HL + 0.1, 0, HL - 0.1]) {
          const [px, py, pz] = P3(t),
            base = hump(t) - 0.02;
          for (let k2 = 0; k2 < 3; k2++) {
            const y0 = base + ((py - base) * k2) / 3,
              y1 = base + ((py - base) * (k2 + 1)) / 3;
            rod([px, y0, pz], [px, y1, pz], 0.045, k2 % 2 ? CANE_W : CANE_R);
          }
        }
      }
    }
    // the floors: the bridges first, then the syrup, the palette, the terraces from the top down, and last the ground
    for (const [y, deck] of bridgeFloors) S.floor(y, deck);
    for (const [y, pts] of syrupFloors) S.water(y, pts);
    S.floor(H_PAL, PALETTE);
    {
      const [ox, oz] = S.at([0, 0]);
      S.floor(H_GRASS, GRASS).fn = (x, z) => height(x - ox, z - oz);
    }
    S.floor(H_GRASS, SAND, 0.22);

    laid.push([
      [HILLBOX[0], HILLBOX[1]],
      [HILLBOX[2], HILLBOX[1]],
      [HILLBOX[2], HILLBOX[3]],
      [HILLBOX[0], HILLBOX[3]]
    ]); // (nothing else grows or stands round the hill)
    /* ---------------- things ---------------- */
    const bow = rainbow(S, 0, H_GRASS, -5.04),
      bunch = bouquet(S),
      // the pompom flowers and the candy-floss trees: cut-paper cards that turn to the camera; a pompom can be picked (cardfield.js)
      flora = cardField(
        S,
        { pompom: POMPOM, floss: FLOSS, lolly: LOLLY, cane: CANE, cloud: CLOUD, gumdrop: GUMDROP_CARD },
        bunch
      );
    S.shared.rainbow = bow; // (the voyage throws her onto its top: voyage.js, boat.js)
    // the rainbow tree, by the round place in the island's open middle: a rainbow fruit to give away (wonders.js; she no longer
    // grows from it). East of the place, off the line from the camera to her at the rainbow
    const fruitTree = rainbowTree(S, 3.9, H_GRASS, 2.3);
    // the painting corner (Oscar, 2026-12-01: "the paper could be moved down. the paint patches could be in some heightened
    // part ... it feels kinda flat ... maybe more arranged like a painters palette around the paper"): a big wooden palette a
    // step up from the lawn, the sheet of paper on it, the three paints in a curve round the sheet's west end, the water by
    // the thumb hole at its east end
    root.add(slab(PALETTE, H_PAL, 0.16, paper('#e8c99a'), paper('#c9a274')));
    root.add(slab(THUMB, H_PAL + 0.004, 0.004, paper('#e9c2d0'), paper('#a8845e')));
    root.add(slab(blob(0.1, 8.1, 0.3, 0.2, 813, 14, 0.04), H_PAL + 0.006, 0.002, paper('#f4d2de'), paper('#f4d2de')));
    laid.push(PALETTE);
    const pots = paint(
      S,
      [
        { x: -6.3, z: 5.5, r: 0.45, col: '#e98f8f' },
        { x: -7.0, z: 6.9, r: 0.45, col: '#f2d86b' },
        { x: -6.3, z: 8.3, r: 0.45, col: '#8fc3e0' }
      ],
      H_PAL,
      [-5.5, 5.4, -0.9, 8.4],
      { x: 0.0, z: 5.7, r: 0.42 }
    ); // the painting corner: a sheet of paper, the paints at its west side, water at its east (wonders.js)
    const shrooms = [
      mushroom(S, -9.8, H_GRASS, -4.48, 0.42, '#e98f8f', 0.6),
      mushroom(S, -8.4, H_GRASS, -3.22, 0.5, '#f2b56b', 1),
      mushroom(S, -10.08, H_GRASS, -2.1, 0.62, '#bba6ea', 1.6),
      mushroom(S, -11.48, H_GRASS, -3.5, 0.36, '#9ed9a0', 0.3)
    ];
    const live = {
      flamingo: flamingo(S, 8.68, 3.5),
      flamingo2: flamingo(S, 10.22, 4.06, 'flamingo2'),
      papegaai: parrot(S, PERCH[0], PERCH[1], PERCH[2]),
      konijn: rabbit(S, [
        [4.48, 6.44],
        [4.4, 9.4],
        [2.66, 7.84]
      ])
    };
    // four candy drums round the parrot's own stone (feathers.js): with the oar it plays a tune on them from the stone, and she copies it (parrotoar.js)
    const drumKit = drums(S, DRUMS[0], H_GRASS, DRUMS[1], live.papegaai);
    // by the jetty (Oscar: something on the candy island that keeps her there): the parrot takes an oar from the boat and plays the drums with it (parrotoar.js)
    const thief = oarThief(S, live.papegaai, drumKit, PERCH);
    live.flamingo.pair(live.flamingo2);
    live.flamingo2.pair(live.flamingo);
    live.flamingo2.f.face = -1;
    for (const q of [live.flamingo, live.flamingo2]) q.f.floatY = q.f.y = H_GRASS + 0.02;
    // the parrot's perch, and the rabbit's holes
    {
      const p = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.035, 0.04, 1.25, 6)), P('post'));
      p.position.set(PERCH[0], 0.625, PERCH[1]);
      p.castShadow = true;
      root.add(p);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.05), P('post'));
      bar.position.set(PERCH[0], 1.23, PERCH[1]);
      root.add(bar);
      S.solid({ x: PERCH[0], z: PERCH[1], r: 0.1 });
    }
    for (const [x, z] of [
      [4.48, 6.44],
      [4.4, 9.4],
      [2.66, 7.84]
    ]) {
      const h = slab(
        circlePts(0.3, 660 + Math.round(x * 10), 14).map(([a, b]) => [a * 1.3, b * 0.8]),
        H_GRASS + 0.03,
        0.03,
        P('hole'),
        paper('#c9a878')
      );
      h.position.set(x, 0, z);
      root.add(h);
      laid.push(blob(x, z, 0.5, 0.4, 1, 8, 0));
    }
    // and more of the island's own (candy.js): the candy floss lady, two alpacas, two children playing tag (the monkey sits on a lollipop, below)
    const folk = {
      suikerspin: candyFloss(S, -11.5, 3.0),
      alpaca: alpaca(S, [
        [-13, 6.5],
        [-11, 8.4],
        [-14.4, 8.6],
        [-12.2, 9.4]
      ]),
      alpaca2: alpaca(
        S,
        [
          [-11.6, 9.2],
          [-14, 7.2],
          [-12.6, 6.4]
        ],
        'alpaca2'
      ),
      // (on the open lawn south of the painting corner, Oscar 2026-12-01: by the cake "the two children ... just walk through the
      // slide. move them elsewhere. its too busy there now"; and they ran round nothing: now round a maypole, a ribbon each)
      kinderen: children(S, -1.2, 12.4, 1.35)
    };
    const benches = [],
      lamps = [],
      mills = []; // (benches, lanterns and windmills belong to the village)
    // the game houses (games.js; Oscar: "in pixel art game we had houses with games"): memory in the west, stamps in the east, the xylophone at the back
    const HOUSES = [
      ['memory', -16.2, -5.0],
      ['stamps', 10.8, -5.4], // (west of the cake, not behind it: from the camera the cake hid her at its door; and it stood a step from the wafers)
      ['xylophone', 7.8, -10.6]
    ];
    const games = Object.fromEntries(HOUSES.map(([kind, hx, hz]) => [kind, gameHouse(S, hx, hz, H_GRASS, kind)]));
    for (const [, hx, hz] of HOUSES) {
      lay(blob(hx, hz + 1.55, 0.75, 0.45, 700 + Math.round(hx), 18, 0.06), 'path');
    } // a little paved spot at each door

    /* ---------------- planted, not scattered: accents on the hills, a bed by each door, sweets in groups ---------------- */
    // candy-floss trees as accents, two of one colour: on the marshmallow hill, on the cloud hill, by the landing on its
    // lemon mound, and on the lemon hill behind the cake [x, z, colour]
    const GROVES = [
      [[-12.3, -10.0], [-11.5, -10.9], 0],
      [[-7.4, -9.9], [-7.0, -9.0], 5],
      [[-2.5, -11.6], [-1.5, -12.0], 3],
      [[-18.6, -3.3], [-18.0, -4.0], 4],
      [[18.2, -5.1], [18.8, -4.4], 1]
    ];
    const feet = [];
    for (const g of GROVES) {
      const v = g[g.length - 1],
        R2 = rng(661 + v);
      for (const [x, z] of g.slice(0, -1)) {
        flora.add('floss', x, groundAt(x, z), z, { v, scale: 0.85 + R2() * 0.3 });
        S.solid({ x, z, r: 0.12 });
        feet.push([x, z]);
      }
    }
    // pompom flowers in beds of one colour each, on a cut of greener grass: one by each house's door, a wild one on the
    // marshmallow hill, and behind the rainbow a row of little beds in its own colours, red to violet [x, z, rx, rz, colour]
    const R = rng(664),
      BEDS = [
        [-13.6, -3.2, 0.95, 0.55, 0],
        [12.6, -3.8, 0.75, 0.45, 4],
        [5.6, -10.4, 0.7, 0.4, 2],
        ...BANDS.map((c, i) => [-3.75 + i * 1.5, -7.45 - 0.35 * Math.cos(((i - 2.5) / 2.5) * 1.2), 0.55, 0.36, i])
      ];
    BEDS.forEach(([cx, cz, rx, rz, v], k) => {
      const y = groundAt(cx, cz),
        up = 0.012 + layer++ * 0.003,
        pts = blob(cx, cz, rx, rz, 680 + k, 24, 0.09);
      root.add(slab(pts, y + up, up, MINT, MINT));
      const m = Math.round(rx * rz * 22);
      for (const [x, z] of inOval(R, cx, cz, rx * 0.78, rz * 0.72, m, 0.2, () => true))
        flora.add('pompom', x, y + up, z, { v, scale: 0.8 + R() * 0.45 });
      laid.push(pts);
    });
    // sprinkles in a ring round every tree and round the middle
    {
      const ring = (cx, cz, rx, rz, m) => {
        const out = [];
        for (let i = 0; i < m; i++) {
          const a = (i / m) * 6.283 + R() * 0.3,
            x = cx + Math.cos(a) * rx * (0.9 + R() * 0.25),
            z = cz + Math.sin(a) * rz * (0.9 + R() * 0.25);
          if (inPoly(GRASS, x, z) && edgeDist(GRASS, x, z) > 0.3 && !laid.some(o => inPoly(o, x, z)))
            out.push([x, groundAt(x, z), z]);
        }
        return out;
      };
      plantAt(
        S,
        [...feet.flatMap(([x, z]) => ring(x, z, 0.75, 0.55, 11)), ...ring(MID[0], MID[1], 2.95, 2.2, 40)],
        664,
        sprinkle
      );
    }
    // little clouds resting on the ground, and giant sweets: swirl lollipops and striped candy canes. Cut from paper (Oscar,
    // 2026-12-01: "make everything but the world itself paper style"): cards in the island's plant piece (sweetcards.js),
    // turned to the camera, costing no draw of their own. In groups on the hills: clouds on the cloud hill and the
    // marshmallow hill, lollies and canes on the gumdrop hill between the xylophone and the stamps
    const lolly = (x, z, r, k) => {
      flora.add('lolly', x, groundAt(x, z), z, { v: k % 4, scale: (1.3 + r * 1.85) / 2.05, flip: false });
      S.solid({ x, z, r: 0.2 });
    };
    const cane = (x, z, k) => {
      flora.add('cane', x, groundAt(x, z), z, { flip: k % 2 === 1 });
      S.solid({ x, z, r: 0.18 });
    };
    const cloud = (x, z, s) => {
      flora.add('cloud', x, groundAt(x, z) - 0.04, z, { v: Math.round(s * 10) % 2, scale: s });
      S.solid({ x, z, r: 0.55 * s });
    };
    for (const [x, z, s] of [
      [-3.9, -10.3, 0.9],
      [2.9, -11.6, 0.8],
      [-13.0, -9.2, 0.75]
    ])
      cloud(x, z, s);
    let k = 0;
    for (const [x, z, r] of [
      [12.7, -9.6, 0.46],
      [11.2, -9.0, 0.32],
      [14.0, -8.7, 0.3]
    ])
      lolly(x, z, r, k++);
    for (const [x, z] of [
      [11.9, -8.3],
      [13.3, -8.2],
      [-5.6, -2.9]
    ])
      cane(x, z, k++);
    // gumdrops dotted on the slopes in little groups
    for (const [x, z, v] of [
      [-8.0, -7.6, 0],
      [-7.5, -7.1, 2],
      [-11.8, -7.4, 3],
      [-12.4, -7.0, 1],
      [-9.6, -10.6, 4],
      [-6.5, -2.0, 1],
      [-5.4, -3.6, 3],
      [-7.2, 11.4, 0],
      [-6.6, 11.9, 2],
      [-5.6, 11.3, 4],
      [-6.1, 11.0, 3],
      [10.8, -8.4, 2],
      [13.8, -9.8, 0],
      [17.4, -4.0, 3],
      [19.0, -5.6, 0],
      [-18.9, -2.9, 1],
      [-0.4, -9.6, 4],
      [-2.0, -9.9, 2],
      [1.0, -9.8, 0]
    ]) {
      flora.add('gumdrop', x, groundAt(x, z), z, { v, scale: 0.8 + ((((x * 7.3 + z * 3.1) % 1) + 1) % 1) * 0.5 });
      S.solid({ x, z, r: 0.18 });
    }
    // the monkey's giant lollipop keeps its round face of paper on a six-sided stick (he sits on it)
    const SWIRL_MONKEY = new THREE.MeshStandardMaterial({
      map: (() => {
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const g = c.getContext('2d');
        g.fillStyle = '#9ed9cf';
        g.fillRect(0, 0, 128, 128);
        g.strokeStyle = '#fbf5ea';
        g.lineWidth = 9;
        g.beginPath();
        for (let i = 0; i < 160; i++) {
          const t = (i / 160) * 6.283 * 3.2,
            r = 4 + (i / 160) * 58;
          g.lineTo(64 + Math.cos(t) * r, 64 + Math.sin(t) * r);
        }
        g.stroke();
        const t = new THREE.CanvasTexture(c);
        t.colorSpace = THREE.SRGBColorSpace;
        return t;
      })(),
      roughness: 0.9,
      side: THREE.DoubleSide
    });
    // the named places (the tests and the place shots go by them)
    const PLACES = {
      hill: [HILL[0] + 1.9, HILL[1] + 2.6],
      hilltop: [HILL[0] - 0.5, HILL[1]],
      start: [BR.x1 + 1.2, 0],
      middle: [-0.28, 1.68],
      drums: [DRUMS[0] - 1.6, DRUMS[1] + 1.4],
      tree: [3.9, 4.2],
      bow: [-0.14, -3.08],
      paint: [-8.9, 7.0],
      pond: [7.28, 5.04],
      shrooms: [-7.84, -1.68],
      rabbit: [4.76, 8.26],
      west: [BR.x0 + 2, 0],
      memory: [-16.2, -2.8],
      candyfloss: [-10.1, 3.9],
      alpacas: [-12.5, 5.2],
      children: [1.2, 10.6],
      monkey: [8.0, -2.6],
      stamps: [10.8, -2.8],
      xylophone: [7.8, -8.4],
      // (for the place shots: the marshmallow hill's foot and its lookout, the beds behind the rainbow, the slide's end, the
      // spring at the cloud hill, a wafer bridge)
      wood: [-7.0, -6.8],
      lookout: [-10.1, -10.2],
      spring: [1.2, -8.7],
      bridge: [7.0, -0.85],
      beds: [-2.0, -6.3],
      slide: [13.2, 7.6]
    };
    // (every tall card, the hand-planted ones too, is taken away while it stands between the camera and her)
    const tall = () => flora.cards.filter(c => c.kind === 'floss' || c.kind === 'lolly' || c.kind === 'cane');
    const grass = meadow(S, 0, () => null, 662, 0, undefined, bunch);
    flora.build();
    const tallCards = tall();
    // a tall card hides while the line from the camera to her (or to what a film looks at) passes through it below its top,
    // and comes back when it no longer does: the same rule as paper.js hideTreesInFront for the forest's trees
    const clearInFront = () => {
      const [cx, cz, cy] = S.camAt(),
        g = S.girl,
        gy = (g.y || 0) + (g.lift || 0) + 0.5,
        hx = g.x - cx,
        hz = g.z - cz,
        L = Math.hypot(hx, hz) || 1,
        ux = hx / L,
        uz = hz / L;
      for (const c of tallCards) {
        const tx = c.x + mx - cx,
          tz = c.z + mz - cz,
          a = tx * ux + tz * uz;
        let hide = false;
        if (a > -0.6 && a < L - 0.45 && Math.abs(tx * uz - tz * ux) < c.hw + 0.4) {
          const rayY = cy + ((gy - cy) * Math.max(0, a)) / L;
          hide = rayY < c.y + c.H * 1.05 + 0.3;
        }
        if (hide !== !!c.hid) {
          c.hid = hide;
          flora.show(c, !hide);
        }
      }
    };
    // the giant lollipop the monkey sits on, on the lawn west of the stamp house (it stood south-west of the cake, where the
    // slide hid him and her from the camera)
    const monkeyPole = new THREE.Group();
    {
      const g = monkeyPole;
      g.position.set(MONKEY[0], H_GRASS, MONKEY[1]);
      root.add(g);
      const st = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.06, 0.07, 1.7, 6)), paper('#fbf5ea'));
      st.position.y = 0.85;
      st.castShadow = true;
      g.add(st);
      const back = card(circlePts(0.62, 990, 28), 0.05, whiteEdge);
      back.position.set(0, 2.2, -0.03);
      back.castShadow = true;
      g.add(back);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.57, 32), SWIRL_MONKEY);
      face.position.set(0, 2.2, 0.005);
      g.add(face);
      S.solid({ x: MONKEY[0], z: MONKEY[1], r: 0.22 });
    }
    folk.aapje = monkey(S, MONKEY[0], MONKEY[1] + 0.1, H_GRASS + 2.62);

    // the gumball machine on the round place in the middle (Oscar: it felt empty), on its east side, off the line from the
    // camera to her at the rainbow; the gumballs roll out south-west over the place (gumball.js)
    const gumMachine = gumballs(S, GUM[0], H_GRASS, GUM[1]);
    const gummy = gummyBear(S, GUMMY[0], H_GRASS, GUMMY[1]); // (between the pond's place and the children's: straight south of the pond it stood between the camera and her there)
    hill.screens(root.children, [[monkeyPole, folk.aapje.f]]); // (what may stand in the way of the camera that goes round the cake with her)
    const mamaFilm = mamaFlies(S, () => true, hill); // the first time on the risen island: mama flies over to the castle's tower, and the baby wants to fly too (mamafly.js)   // the giant gummy bear in his pond of lemonade, in the south-east (gummy.js); (not straight south of the painting corner: from the camera he stood in front of it)
    return {
      start: [BR.x1 + 1.2, 0],
      uni: [BR.x1 + 1.0, 0.75],
      shadow: { follow: 20 },
      back: BACK,
      sky: 3,
      step(e) {
        if (first) {
          first = false;
          if (S.gear.island || S.where() === 'regenboog') riseNow();
        } // (risen already in this save, or the game starts here)
        if (risen && !S.gear.island && S.where() !== 'regenboog') {
          risen = false;
          rising = -1;
          S.sink('down');
          S.raise(SUNK);
          S.seaLand(false);
        } // (a new story round, paper.js goHome: down under the sea again, to rise under her boat once more)
        if (rising >= 0) {
          const was = rising;
          rising += e.dt;
          const k = Math.min(1, rising / riseT),
            ease = 1 - Math.pow(1 - k, 3);
          S.raise(SUNK * (1 - ease) + Math.sin(rising * 5) * 0.05 * (1 - k));
          if (Math.floor(was / 0.35) !== Math.floor(rising / 0.35)) {
            for (let i = 0; i < 3; i++) {
              const [x, z] = shoreAt(Math.random() * SAND.length);
              S.confetti(x, -0.6, z, ['#cfeaf0', '#ffffff', '#9fd3e0'], 10, undefined, 3.2);
            }
            S.sfx.splash();
          }
          if (k >= 1) {
            riseNow();
            S.sfx.chime();
            S.coins.reward('eiland', mx, 2, mz);
            for (const f of S.myFigures())
              S.confetti(f.x, (f.y || 0) + 0.6, f.z, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 6, S.starGeo, 1.6);
          }
        }
        if (!risen && rising < 0) return;
        clearInFront();
        gummy.step(e);
        hill.step(e);
        mamaFilm.step(e);
        gumMachine.step(e);
        drumKit.step(e);
        thief.step(e);
        bow.step(e);
        pots.step(e);
        bunch.step(e);
        flora.step(e);
        grass.step(e);
        fruitTree.step(e);
        for (const q of [...shrooms, ...benches, ...lamps, ...mills, ...Object.values(live), ...Object.values(folk)])
          q.step(e);
      },
      toys: {
        macaronberg: hill,
        mamavlucht: mamaFilm,
        gombeer: gummy,
        kauwgom: gumMachine,
        opkomst: { state: () => ({ risen, rising: rising >= 0, rises }), rise: () => S.shared.island.rise() },
        ...live,
        ...folk,
        trommels: drumKit,
        papegaairiem: thief,
        boom: fruitTree,
        regenboog: bow,
        verf: pots,
        paddenstoel: shrooms[2],
        bos: bunch,
        bloemen: flora,
        gras: grass,
        ...Object.fromEntries(Object.entries(games).map(([k, h]) => ['huisje-' + k, h]))
      },
      shots: [
        // the cake: on its top a closer look out over the island. On the stair the camera goes round with her, close and from the
        // side (macarons.js; Oscar, 2026-12-01: "the zooming out with the camera feels wrong. we should instead zoom in")
        {
          name: 'macarontop',
          zone: [HILL[0] - 1.4, HILL[1] - 1.4, HILL[0] + 1.4, HILL[1] + 1.4],
          span: 11,
          tall: 8,
          rise: 0.34,
          riseTall: 0.45,
          ly: 0.6,
          fy: 1,
          dof: 0.4,
          range: 4,
          clearView: true
        },
        {
          name: 'brug-regenboog',
          zone: [BR.x0 + 0.9, -1.5, BR.x1 - 0.2, 1.5],
          span: 26,
          tall: 13,
          rise: 0.42,
          dof: 0.7,
          range: 2.2,
          play: false,
          clearView: true
        },
        {
          name: 'trommels',
          zone: [DRUMS[0] - 2.6, DRUMS[1] - 1.6, DRUMS[0] + 3.4, DRUMS[1] + 3.3],
          ax: DRUMS[0] + 0.2,
          az: DRUMS[1],
          fx: 0.4,
          fz: 0.45,
          lag: 0.8,
          span: 6.2,
          tall: 4.2,
          rise: 0.42,
          riseTall: 0.5,
          min: 4,
          dof: 0.6,
          range: 2.4,
          clearView: true
        }, // by the drums: close, so the parrot and its oar read, and from higher up, so she on her mat in front does not hide the drums
        // on the palette: from high up and nearly still, so the sheet she paints on reads whole (Oscar, 2026-12-01: "the normal
        // camera angle is kinda shitty for this"). It leans only a little after her, so her prints do not slide about
        {
          name: 'palet',
          zone: [-8.3, 4.1, 1.7, 9.7],
          ax: -3.0,
          az: 6.9,
          fx: 0.3,
          fz: 0.25,
          span: 13,
          tall: 9,
          rise: 0.95,
          riseTall: 1.15,
          dof: 0.25,
          range: 4,
          min: 4,
          clearView: true
        },
        { name: 'boog', zone: [-6.72, -7.56, 6.72, -1.68], span: 17, tall: 10, rise: 0.3, clearView: true }, // by the rainbow: far enough back to see the whole arch
        { name: 'regenboog', span: 15, tall: 8.5, rise: 0.32, clearView: true }
      ],
      spots: {
        snoeppot: gummy.spots.snoeppot,
        kauwgomautomaat: gumMachine.spots.kauwgomautomaat,
        gombeerhoofd: gummy.spots.gombeerhoofd,
        regenboog: [2.55, 2.55, -5.04],
        paddenstoel: [-10.08, 0.6, -2.1]
      },
      places: PLACES
    };
  }
};
