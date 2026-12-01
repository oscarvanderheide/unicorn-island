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

/** a geometry with a crisp edge between every two faces (folded card, not a smooth round thing) */
const facet = geo => {
  const g = geo.index ? geo.toNonIndexed() : geo;
  g.computeVertexNormals();
  return g;
};

const H_GRASS = 0,
  DECK = -0.12,
  H_PAL = 0.12;
const PERCH = [-13.9, 2.3, 1.25],
  DRUMS = [-15.9, 2.1]; // (the parrot's perch, and its stone with the drums round it, by the jetty south of the path: parrotoar.js; a step and a half further in from the jetty, Oscar 2026-12-01: "the drums are also kinda close to the jetty")
const MONKEY = [8.5, -4.5];
const GUMMY = [9.6, 9.3];
const GUM = [1.7, 1.4]; // (the gumball machine) // (the giant gummy bear and his lemonade: further in from the shore, Oscar 2026-12-01: "too close to the edge and the yellow patch is partly floating")
const COL = { plank: '#c9a878', post: '#8d6a48', path: '#f6ead8', pond: '#e88fb4', hole: '#6f5a48' }; // (the flamingos' pond a deeper raspberry: in the old pale pink it hardly showed on the pink ground)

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
    // The candy island is a fair round a rainbow (Oscar, 2026-12-01, paper/islands/regenboog.md): from the jetty one striped
    // candy way runs east to the round place in the middle, and from there a way goes to each thing: the rainbow, the
    // houses, the monkey, the slide and the cake. Low rises at the back carry the candy-floss trees, the sweets and the clouds.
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
      MINT = paper('#c6ead8', { map: grassMap, bump: grassBump }),
      KNOLL = paper('#f8dfe8', { map: grassMap, bump: grassBump });
    // the rises at the back, low enough to walk onto anywhere (she steps up 0.34): the candy-floss wood in the north-west, the
    // cloud hill behind the rainbow, the lolly knoll between the xylophone and the stamps. Nothing that wanders stands on them
    const KNOLLS = [
      { pts: blob(-10.2, -8.7, 4.2, 1.6, 671, 40, 0.05), h: 0.26 },
      { pts: blob(-0.4, -10.9, 4.4, 1.35, 672, 40, 0.05), h: 0.2 },
      { pts: blob(12.2, -8.95, 2.7, 1.3, 673, 36, 0.05), h: 0.22 }
    ];
    const groundAt = (x, z) => {
      const k = KNOLLS.find(q => inPoly(q.pts, x, z));
      return k ? k.h : H_GRASS;
    };
    // no sand round it (Oscar, 2026-12-01: "i also dont think the candy island [needs] a coast line"): the candy ground reaches
    // the sea all round, as deep as the sand went. (GRASS, the old edge of the candy, is still what planting keeps inside)
    shore(S, [[SAND, H_GRASS, 0.87, CANDY], ...KNOLLS.map(q => [q.pts, q.h, q.h, KNOLL])]);
    root.add(slab(POND, H_GRASS + 0.02, 0.02, P('pond'), whiteEdge));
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
    S.floor(H_PAL, PALETTE);
    for (const q of KNOLLS) S.floor(q.h, q.pts);
    S.floor(H_GRASS, SAND, 0.22);

    /* ---------------- paths ---------------- */
    const laid = [];
    let layer = 0;
    const lay = (pts, c, y = H_GRASS) => {
      const up = 0.015 + layer++ * 0.003;
      root.add(slab(pts, y + up, up, typeof c === 'string' ? P(c) : c, whiteEdge));
      laid.push(pts);
      return pts;
    };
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
    const candyWay = (line, seed, a = 0, b = 0, w = 0.95) => {
      lay(ribbon(along(line), w, seed, 0.03), 'path');
      const inner = along(line, a, b);
      lay(ribbon(inner, w * 0.65, seed, 0.03), '#cbb9f0');
      lay(ribbon(inner, w * 0.32, seed, 0.03), '#bfe8d8');
    };
    // where the way leaves the jetty it is as wide as the planks and narrows to its own width over a step or so (Oscar on the
    // meadow: "the bridge is wider than the start of the path. thats also kinda weird")
    const FLARE = 1.3;
    {
      const side = [],
        wide = f => N.half - 0.03 + (N.path / 2 - (N.half - 0.03)) * f * f * (3 - 2 * f); // (a soft curve in, not a straight funnel)
      for (let k = 0; k <= 8; k++) side.push([N.tIn - 0.06 - (k / 8) * FLARE, wide(k / 8)]);
      lay([...side.map(([t, h]) => N.at(t, h)), ...side.reverse().map(([t, h]) => N.at(t, -h))], 'path');
    }
    const MID = [-0.28, 1.26]; // the round place in the middle, where the ways meet
    lay(blob(MID[0], MID[1], 2.6, 1.9, 632, 36, 0.06), 'path');
    // the main way: from the jetty east, past the parrot's drums and the candy floss lady, to the round place
    candyWay(
      [N.at(N.tIn - FLARE + 0.1), [-15.6, 0.15], [-12.0, 0.45], [-8.0, 0.55], [-4.6, 0.9], [-2.4, 1.1]],
      631,
      0.3,
      0.9
    );
    // north-west off it, to the memory house's door
    candyWay(
      [
        [-15.1, -0.22],
        [-15.5, -1.2],
        [-16.0, -2.4],
        [-16.2, -3.1]
      ],
      633,
      0.8,
      0.4,
      0.8
    );
    // north, to the foot of the rainbow
    candyWay(
      [
        [-0.3, -0.2],
        [-0.2, -1.8],
        [-0.15, -3.5]
      ],
      634,
      0.7,
      0
    );
    // and north-east off that, past the rainbow's east foot, to the xylophone house's door
    candyWay(
      [
        [0.24, -1.95],
        [2.4, -2.5],
        [4.9, -3.9],
        [6.5, -6.0],
        [7.5, -7.9],
        [7.8, -8.8]
      ],
      635,
      0.8,
      0.4,
      0.8
    );
    // east, to the stamp house's door, the monkey on his lollipop beside it
    candyWay(
      [
        [2.1, 0.3],
        [4.8, -0.3],
        [7.9, -1.1],
        [10.1, -2.4],
        [10.8, -3.3]
      ],
      636,
      0.7,
      0.4,
      0.85
    );
    // south-east, past the rabbit's holes and between the flamingos' pond and the lemonade, to the slide's end and the cake's stair
    candyWay(
      [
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
      637,
      0.7,
      0,
      0.85
    );
    // side ways that end at something to find in the candy wood: from the main way past the candy floss lady to the alpacas'
    // meadow, and from the rabbit's clearing on to the maypole
    candyWay(
      [
        [-12.3, 0.95],
        [-12.7, 2.6],
        [-12.5, 4.2],
        [-12.6, 5.4]
      ],
      638,
      0.7,
      0,
      0.75
    );
    candyWay(
      [
        [3.0, 8.6],
        [2.3, 9.9],
        [1.2, 10.9],
        [0.6, 11.3]
      ],
      639,
      0,
      0,
      0.75
    );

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
      flora = cardField(S, { pompom: POMPOM, floss: FLOSS, lolly: LOLLY, cane: CANE, cloud: CLOUD }, bunch);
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
        [6.0, 7.6],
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
      [6.0, 7.6],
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

    /* ---------------- planted, not scattered: groves on the rises, a bed by each door, sweets in groups ---------------- */
    // candy-floss trees in groves of one colour each: on the floss wood's rise, on the cloud hill behind the rainbow, two by the
    // jetty to greet her and two behind the cake [x, z, colour]
    const GROVES = [
      [[-12.9, -8.3], [-12.0, -9.3], [-13.6, -9.5], 0],
      [[-7.9, -9.1], [-7.0, -8.3], 5],
      [[-1.3, -11.3], [-0.2, -10.6], [0.9, -11.4], 3],
      [[-18.7, -2.1], [-19.3, -3.1], 4],
      [[18.3, -3.4], [18.9, -4.5], 1]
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
    // pompom flowers in beds of one colour each, on a cut of greener grass: one by each house's door, a wild one on the floss
    // wood's slope, and behind the rainbow a row of little beds in its own colours, red to violet [x, z, rx, rz, colour]
    const R = rng(664),
      BEDS = [
        [-13.6, -3.2, 0.95, 0.55, 0],
        [12.6, -3.8, 0.75, 0.45, 4],
        [5.4, -9.2, 0.8, 0.45, 2],
        [-10.0, -8.1, 1.0, 0.45, 1],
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
    // turned to the camera, costing no draw of their own. In groups on the rises at the back: clouds on the cloud hill and
    // in the floss wood, lollies and canes on their own knoll between the xylophone and the stamps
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
      [-3.6, -11.0, 1.0],
      [2.7, -11.1, 0.85],
      [-10.3, -9.4, 0.8]
    ])
      cloud(x, z, s);
    let k = 0;
    for (const [x, z, r] of [
      [10.8, -9.0, 0.36],
      [12.2, -9.6, 0.46],
      [13.6, -8.7, 0.32]
    ])
      lolly(x, z, r, k++);
    for (const [x, z] of [
      [11.5, -8.3],
      [12.9, -8.1],
      [-6.8, -9.7]
    ])
      cane(x, z, k++);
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
    /* ---------------- the candy wood ---------------- */
    // (Oscar, on the forest: "there's a lot of empty space ... the idea is to discover things walking through the trees"): the
    // island is a wood of candy-floss trees, lollies and canes in thick stands, each stand of one kind, and the ways wind
    // through it. Open ground only at the round place, the jetty's landing, the pond and the clearings where the things are:
    // she comes upon them. A tree between the camera and her is taken away while it stands there (below, in step)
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
      monkey: [7.4, -2.9],
      stamps: [10.8, -2.8],
      xylophone: [7.8, -8.4],
      // (for the place shots: the floss wood, the beds behind the rainbow, the slide's end)
      wood: [-7.0, -6.8],
      beds: [-2.0, -6.3],
      slide: [13.2, 7.6]
    };
    // the clearings [x, z, rx, rz]
    const CLEARINGS = [
      [MID[0], MID[1], 3.6, 2.9], // the round place
      [-19.5, 0, 2.4, 2.0], // the jetty's landing
      [DRUMS[0] - 0.3, DRUMS[1] + 1.6, 3.3, 2.6], // the parrot's drums and her mat
      [-11.0, 3.0, 1.9, 1.5], // the candy floss lady
      [-12.6, 7.8, 3.2, 2.4], // the alpacas' meadow
      [-10.0, -3.2, 2.8, 2.2], // the mushrooms
      [-3.2, 6.9, 6.3, 4.1], // the palette
      [-1.2, 12.3, 2.9, 2.3], // the maypole
      [4.3, 7.4, 2.5, 1.7], // the rabbit's holes
      [9.24, 3.64, 3.6, 2.8], // the flamingos' pond
      [10.0, 9.6, 3.6, 2.4], // the gummy bear's lemonade
      [0, -4.6, 5.6, 3.0], // the rainbow
      [3.9, 2.3, 1.4, 1.2], // the rainbow tree
      [MONKEY[0], MONKEY[1], 1.3, 1.2] // the monkey's lollipop
    ];
    const BOXES = [
      HILLBOX,
      ...HOUSES.map(([, hx, hz]) => [hx - 2.0, hz - 1.6, hx + 2.0, hz + 2.6]),
      [J0 - 1, -1.2, -18, 1.2]
    ];
    // the stands: each spot of the wood belongs to the nearest stand's middle [x, z, kind, colour]
    const STANDS = [
      [-16.5, 8.6, 'floss', 0],
      [-7.5, 11.0, 'lolly', 0],
      [-17.5, -2.5, 'floss', 4],
      [-6.5, -1.2, 'floss', 3],
      [-6.0, 2.6, 'cane', 0],
      [3.4, 12.0, 'floss', 2],
      [6.4, 10.4, 'lolly', 1],
      [14.8, 10.0, 'cane', 0],
      [5.2, 1.6, 'floss', 5],
      [6.0, -3.6, 'lolly', 2],
      [4.8, -8.2, 'floss', 1],
      [-11.0, -6.2, 'floss', 5],
      [16.8, -5.0, 'floss', 0],
      [12.4, -6.0, 'cane', 0]
    ];
    const keepClear = (x, z) =>
      !inPoly(GRASS, x, z) ||
      edgeDist(GRASS, x, z) < 0.8 ||
      CLEARINGS.some(([cx, cz, rx, rz]) => ((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 < 1) ||
      BOXES.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) ||
      Object.values(PLACES).some(([px, pz]) => Math.hypot(px - x, pz - z) < 1.3) ||
      laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.6) ||
      S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.9);
    const wood = [];
    {
      const R3 = rng(677),
        GAP = 1.3;
      for (let row = 0, z = -14.4; z < 14.4; z += GAP * 0.87, row++)
        for (let x = -20.8 + (row % 2) * GAP * 0.5; x < 20.8; x += GAP) {
          const px = x + (R3() - 0.5) * 0.85,
            pz = z + (R3() - 0.5) * 0.7,
            roll = R3();
          if (keepClear(px, pz)) continue;
          let st = STANDS[0],
            bd = 1e9;
          for (const q of STANDS) {
            const d = Math.hypot(q[0] - px, q[1] - pz);
            if (d < bd) [bd, st] = [d, q];
          }
          const [, , kind, v] = st,
            y = groundAt(px, pz),
            c =
              kind === 'floss'
                ? flora.add('floss', px, y, pz, { v, scale: 0.85 + roll * 0.35 })
                : kind === 'lolly'
                  ? flora.add('lolly', px, y, pz, {
                      v: (v + Math.floor(roll * 4)) % 4,
                      scale: 0.8 + roll * 0.3,
                      flip: false
                    })
                  : flora.add('cane', px, y, pz, { flip: roll > 0.5, scale: 0.85 + roll * 0.25 });
          wood.push(c);
          S.solid({ x: px, z: pz, r: 0.14 });
        }
    }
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
