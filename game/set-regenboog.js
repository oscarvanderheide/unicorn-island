// Candy Island. The rainbow shore and lemonade grotto are linked by a wafer tunnel.
import { biscuitGate, cove } from './biscuit-gate.js';
import { bubbleBay } from './bubble-bay.js';
import {
  THREE,
  rng,
  paper,
  slab,
  card,
  blob,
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
import { climbWall } from './climbwall.js';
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
  DECK = -0.12;
const H1 = 1.6,
  H2 = 3.2,
  H_PAL = H1 + 0.12; // (the palette lies a step up from the lawn)

// the lawn: a broad ring round the garden, its cliff all round
const LAWN = blob(1.25, -1.5, 17.0, 13.0, 731, 96, 0.025);
// the garden on top: the cake
const GARDEN = blob(1.88, -4.0, 8.75, 6.75, 732, 64, 0.025);
/** the height of the land at (x, z), the set's measure: which level it is on */
const levelAt = (x, z) => (inPoly(GARDEN, x, z) ? H2 : inPoly(LAWN, x, z) ? H1 : H_GRASS);
const PERCH = [-17.38, 2.88, 1.25],
  DRUMS = [-19.88, 2.62]; // (the parrot's perch, and its stone with the drums round it, by the jetty south of the path: parrotoar.js; a step and a half further in from the jetty, Oscar 2026-12-01: "the drums are also kinda close to the jetty")
// (the monkey on his giant lollipop at the east end of the lollipop row, by the round place: west of the stamp house
// his lollipop stood between the camera and her at the xylophone house's door)
const MONKEY = [-12.0, 4.25];
const GUMMY = [19.0, 7.5];
const GUM = [15.0, -4.5]; // (the gumball machine) // (the giant gummy bear and his lemonade: further in from the shore, Oscar 2026-12-01: "too close to the edge and the yellow patch is partly floating")
const COL = { plank: '#c9a878', post: '#8d6a48', path: '#f6ead8', pond: '#f08fba', hole: '#6f5a48' }; // (the flamingos' pond a deeper raspberry: in the old pale pink it hardly showed on the pink ground)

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
    const { SAND: SAND0, GRASS: GRASS0, bridge: BR } = regenboogLand();
    // the flamingos' pond on the shore, south of the lawn's cliff (water lies at the bottom)
    const PONDC = [7.75, 14.5],
      POND = blob(PONDC[0], PONDC[1], 2.5, 1.5, 603, 32, 0.06);
    // The candy island is open candy ground with no ways on it (Oscar, 2026-12-02: the hills were "messy"; "i think the
    // paths are ugly"): giant sweets each with a place of their own (a row of lollipops from the jetty, a gate of two canes
    // before the rainbow), and the three game houses each on a low rise of coloured candy.
    // Where the jetty comes in, a notch is cut out of the land as wide as its planks and a step deep, as on the meadow
    // (set-wei.js): the planks run on into it and two treads of their own wood step up to the candy ground
    const N = { c: [-24.25, 0], u: [-1, 0], n: [0, -1], half: 0.68, path: 0.95 };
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
    // no sand round it (Oscar, 2026-12-01: "i also dont think the candy island [needs] a coast line"): the candy ground reaches
    // the sea all round, as deep as the sand went. (GRASS, the old edge of the candy, is still what planting keeps inside)
    shore(S, [[SAND, H_GRASS, 0.87, CANDY]]);
    root.add(slab(POND, H_GRASS + 0.02, 0.02, P('pond'), whiteEdge));
    // (its bank)
    root.add(
      slab(blob(PONDC[0], PONDC[1], 2.68, 1.66, 603, 32, 0.06), H_GRASS + 0.008, 0.008, P('#fbd3e3'), P('#fbd3e3'))
    );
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

    S.sea({ land: [SAND, cove], x0: -60, x1: 50, z0: -38, z1: 54, deep: [230, 180, 0, 0], fine: 1.8 });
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
      // (its figures show again by themselves, paper.js: each as it was; turning them all on put hidden thought bubbles
      // at the world's middle, the village fountain)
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
    const HILL = [3.75, -5.25],
      HILLBOX = [HILL[0] - 4, HILL[1] - 2.4, HILL[0] + 4, HILL[1] + 5],
      hill = macaronHill(S, HILL[0], HILL[1], H2);
    S.water(H_GRASS, POND);
    // the painting corner lies on a big wooden palette, a step up from the lawn, with its thumb hole (wonders.js paint, below)
    const PAL = [-1.25, 7.2],
      PALETTE = palette(PAL[0], PAL[1], 5.0, 2.6);

    /* ---------------- no ways: the candy ground is open all over ---------------- */
    // (Oscar, 2026-12-02: "i think the paths are ugly. how about no paths in candy island"). She walks where she likes; the
    // sweets, the houses and the rainbow are what she walks to
    const laid = [];
    let layer = 0;
    // the levels: each one card of its own colour with its cut edge, standing on the one below (the low rises under the game
    // houses are gone: the houses stand on the levels)
    const LEVELS = [
      [LAWN, H1, '#fbe6c8', '#e7bf9a'],
      [GARDEN, H2, '#e4d6f4', '#c4ade6']
    ];
    for (const [pts, h, c, e] of LEVELS) {
      root.add(slab(pts, h, h, paper(c, { map: grassMap, bump: grassBump }), paper(e)));
      laid.push(pts);
    }
    const riseAt = levelAt;

    // the floors: the palette, the garden, the lawn, then the shore (each level keeps her a step off the cliff above it)
    S.floor(H_PAL, PALETTE);
    S.floor(H2, GARDEN, 0, 0, 0.32);
    S.floor(H1, LAWN, 0, 0, 0.32);
    S.floor(H_GRASS, GRASS);
    S.floor(H_GRASS, SAND, 0.22);

    laid.push([
      [HILLBOX[0], HILLBOX[1]],
      [HILLBOX[2], HILLBOX[1]],
      [HILLBOX[2], HILLBOX[3]],
      [HILLBOX[0], HILLBOX[3]]
    ]); // (nothing else grows or stands round the hill)
    /* ---------------- things ---------------- */
    const BOW = [-11.25, 13.0, 3.4],
      bow = rainbow(S, BOW[0], H_GRASS, BOW[1], BOW[2]),
      bunch = bouquet(S),
      // the pompom flowers and the candy-floss trees: cut-paper cards that turn to the camera; a pompom can be picked (cardfield.js)
      flora = cardField(
        S,
        { pompom: POMPOM, floss: FLOSS, lolly: LOLLY, cane: CANE, cloud: CLOUD, gumdrop: GUMDROP_CARD },
        bunch
      );
    const biscuits = biscuitGate(S);
    S.shared.rainbow = biscuits.entry; // (the voyage throws her onto its top: voyage.js, boat.js)
    // the rainbow tree, by the round place in the island's open middle: a rainbow fruit to give away (wonders.js; she no longer
    // grows from it). East of the place, off the line from the camera to her at the rainbow
    const fruitTree = rainbowTree(S, -8.12, H1, 5.62);
    // the painting corner (Oscar, 2026-12-01: "the paper could be moved down. the paint patches could be in some heightened
    // part ... it feels kinda flat ... maybe more arranged like a painters palette around the paper"): a big wooden palette a
    // step up from the lawn, the sheet of paper on it, the three paints in a curve round the sheet's west end, the water by
    // the thumb hole at its east end
    // (no thumb hole drawn on it any more, Oscar 2026-12-17: "the sort of purple patch on the painters board is weird and
    // misleading since it doesnt do anything")
    root.add(slab(PALETTE, H_PAL, 0.16, paper('#e8c99a'), paper('#c9a274')));
    laid.push(PALETTE);
    const pots = paint(
      S,
      [
        { x: PAL[0] - 3.1, z: PAL[1] - 1.4, r: 0.45, col: '#e98f8f' },
        { x: PAL[0] - 3.8, z: PAL[1], r: 0.45, col: '#f2d86b' },
        { x: PAL[0] - 3.1, z: PAL[1] + 1.4, r: 0.45, col: '#8fc3e0' }
      ],
      H_PAL,
      [PAL[0] - 2.3, PAL[1] - 1.5, PAL[0] + 2.3, PAL[1] + 1.5],
      { x: PAL[0] + 3.2, z: PAL[1] - 1.2, r: 0.42 }
    ); // the painting corner: a sheet of paper, the paints at its west side, water at its east (wonders.js)
    const shrooms = [
      mushroom(S, -10.0, H1, -3.85, 0.42, '#e98f8f', 0.6),
      mushroom(S, -8.25, H1, -2.27, 0.5, '#f2b56b', 1),
      mushroom(S, -10.35, H1, -0.88, 0.62, '#bba6ea', 1.6),
      mushroom(S, -12.1, H1, -2.62, 0.36, '#9ed9a0', 0.3)
    ];
    // the rabbit's holes, on the lawn's north side behind the cake
    const HOLES = [
      [5.0, -12.25],
      [8.0, -11.25],
      [3.25, -12.75]
    ];
    const live = {
      flamingo: flamingo(S, PONDC[0] - 0.56, PONDC[1] - 0.14),
      flamingo2: flamingo(S, PONDC[0] + 0.98, PONDC[1] + 0.42, 'flamingo2'),
      papegaai: parrot(S, PERCH[0], PERCH[1], PERCH[2]),
      konijn: rabbit(S, HOLES)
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
    for (const [x, z] of HOLES) {
      const h = slab(
        circlePts(0.3, 660 + Math.round(x * 10), 14).map(([a, b]) => [a * 1.3, b * 0.8]),
        levelAt(x, z) + 0.03,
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
      suikerspin: candyFloss(S, -19.0, 8.0),
      // (the alpacas graze among the clouds on the shore's south, under the lawn's cliff)
      alpaca: alpaca(S, [
        [-3.0, 13.75],
        [0.0, 15.5],
        [2.0, 14.0],
        [-1.25, 16.0]
      ]),
      alpaca2: alpaca(
        S,
        [
          [-1.0, 13.5],
          [1.5, 15.75],
          [-2.75, 15.25]
        ],
        'alpaca2'
      ),
      // (on the open lawn south of the painting corner, Oscar 2026-12-01: by the cake "the two children ... just walk through the
      // slide. move them elsewhere. its too busy there now"; and they ran round nothing: now round a maypole, a ribbon each)
      kinderen: children(S, 8.1, 5.55, 1.35, H1)
    };
    const benches = [],
      lamps = [],
      mills = []; // (benches, lanterns and windmills belong to the village)
    // the game houses (games.js; Oscar: "in pixel art game we had houses with games"): memory in the west, stamps in the east, the xylophone at the back
    const HOUSES = [
      ['memory', -10.75, -8.0],
      ['stamps', 14.5, 0.75],
      ['xylophone', -3.25, -12.38]
    ];
    // (all three on the lawn, along the way round)
    const games = Object.fromEntries(
      HOUSES.map(([kind, hx, hz]) => [kind, gameHouse(S, hx, hz, levelAt(hx, hz), kind)])
    );

    /* ---------------- the climbs: gumdrop stones up the cliffs (climbwall.js), two up each level ---------------- */
    // where a level's cliff faces the camera at x: the southmost edge of its outline there
    const faceAt = (poly, x) => {
      let best = -99;
      for (let v = -15; v <= 15; v += 0.01) if (inPoly(poly, x, v)) best = v;
      return best;
    };
    const wall = (poly, x, y0, y1, seed) =>
      Object.assign(
        climbWall(S, { x, face: faceAt(poly, x), faceOf: q => faceAt(poly, q), colors: BANDS, y0, y1, seed }),
        { from: y0 }
      );
    // up from the shore in the south-east, past the gummy bear: the far side of the shore from the jetty; up to the garden
    // on its south face beside the slide, where its edge runs nearly straight across (on a slanting bit the wall's foot lies inside the garden)
    const walls = [wall(LAWN, 13.12, H_GRASS, H1, 740), wall(GARDEN, 5.25, H1, H2, 760)];
    // Short, playable trail leading round the bend. The same colours continue
    // up the cliff, so a child looking for the next foothold can follow them.
    const [ox, oz] = S.at([0, 0]);
    const sweets = [
      [7.05, 3.98],
      [6.39, 3.69],
      [5.85, 3.39],
      [5.42, 3.02]
    ].map(([x, z], i) => {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.27, 0.11, 18), paper(BANDS[i]));
      disc.userData.live = true;
      disc.position.set(x, H1 + 0.04, z);
      root.add(disc);
      const note = { disc, inside: false, t: 0 };
      note.play = () => {
        note.t = 0.38;
        S.sfx.note([392, 440, 523, 659][i]);
        S.confetti(ox + x, H1 + 0.2, oz + z, [BANDS[i]], 4, undefined, 1.3);
      };
      S.tap(disc, () => {
        if (!S.playing())
          S.walkThen(
            ox + x,
            oz + z,
            () => {
              if (!note.inside) note.play();
            },
            0.35
          );
      });
      return note;
    });
    const STEPS = [H_GRASS, H1, H2];
    {
      const { girl, sfx } = S;
      const levelOfY = y => {
        let k = 0;
        STEPS.forEach((h, i) => {
          if (Math.abs(h - y) < Math.abs(STEPS[k] - y)) k = i;
        });
        return k;
      };
      const here = () => levelOfY(girl.y || 0);
      // (on the island: the world's measure)
      const onIsland = (wx, wz) => ((wx - ox) / 27.0) ** 2 + ((wz - oz) / 19.0) ** 2 < 1.05;
      // the wall nearest her that goes from her level `l` up (dir 1) or down (dir -1) one
      const nearest = (l, dir) => {
        const from = STEPS[dir > 0 ? l : l - 1];
        let best = null,
          d0 = 1e9;
        for (const w of walls) {
          if (w.from !== from) continue;
          const [fx, fz] = dir > 0 ? w.foot : w.top,
            d = Math.hypot(fx - girl.x, fz - girl.z);
          if (d < d0) [best, d0] = [w, d];
        }
        return best;
      };
      // up or down wall by wall to level `k`, then `then`
      const toLevel = (k, then) => {
        const l = here();
        if (l === k) {
          if (then) then();
          return;
        }
        const dir = k > l ? 1 : -1,
          w = nearest(l, dir);
        if (!w) return;
        if (dir > 0) w.up(() => toLevel(k, then));
        else w.down(() => toLevel(k, then));
      };
      walls.forEach((w, i) =>
        S.tap(
          w.hit,
          () => {
            if (S.playing()) return;
            const l = here(),
              k = STEPS.indexOf(w.from);
            if (l <= k) toLevel(k, () => w.up());
            else toLevel(k + 1, () => w.down());
          },
          'klimwand' + (i + 1)
        )
      );
      // a tap on the land of another level, or on a thing standing there: she goes there by the walls. The cake's own floors
      // (its tiers, its stair) are not levels: up there it is the cake's own way
      const levelWhere = (wx, wz) => {
        const h = S.heightAt(wx, wz);
        if (h === null || !onIsland(wx, wz)) return -1;
        const k = levelOfY(h);
        return Math.abs(STEPS[k] - h) > 0.4 ? -1 : k;
      };
      S.groundTap((wx, wz) => {
        if (S.playing() || !onIsland(girl.x, girl.z)) return false;
        const k = levelWhere(wx, wz),
          l = here();
        if (k < 0 || k === l || Math.abs(STEPS[l] - (girl.y || 0)) > 0.4) return false;
        sfx.hop();
        toLevel(k, () => S.walkThen(wx, wz, () => {}));
        return true;
      });
      S.levelWay((wx, wz, again) => {
        if (S.playing() || !onIsland(girl.x, girl.z) || !onIsland(wx, wz)) return false;
        const k = levelWhere(wx, wz),
          l = here();
        if (k < 0 || k === l || Math.abs(STEPS[l] - (girl.y || 0)) > 0.4) return false;
        toLevel(k, again);
        return true;
      });
    }

    /* ---------------- planted, not scattered: a bed by each door, sweets each with a place of their own ---------------- */
    // candy-floss trees only along the back, two of one colour, framing the view north: behind the memory house, the
    // mushrooms and the rainbow, by the landing, and behind the cake [x, z, colour]
    const GROVES = [
      [[-5.0, -5.75], [-4.25, -6.88], 0],
      [[17.5, -11.25], [18.5, -10.5], 5],
      [[-23.75, 5.75], [-23.0, 6.62], 3],
      [[22.75, 4.5], [23.5, 3.5], 4]
    ];
    const feet = [];
    for (const g of GROVES) {
      const v = g[g.length - 1],
        R2 = rng(661 + v);
      for (const [x, z] of g.slice(0, -1)) {
        flora.add('floss', x, riseAt(x, z), z, { v, scale: 0.85 + R2() * 0.3 });
        S.solid({ x, z, r: 0.12 });
        feet.push([x, z]);
      }
    }
    // pompom flowers in beds of one colour each, on a cut of greener grass: one by each house's door, a wild one on the
    // marshmallow hill, and behind the rainbow a row of little beds in its own colours, red to violet [x, z, rx, rz, colour]
    const R = rng(664),
      BEDS = [
        [-8.25, -7.0, 0.75, 0.45, 0],
        [12.0, 1.25, 0.75, 0.45, 4],
        [-0.5, -12.0, 0.7, 0.4, 2],
        ...BANDS.map((c, i) => [
          BOW[0] - 2.4 + i * 0.95,
          BOW[1] - 1.6 - 0.25 * Math.cos(((i - 2.5) / 2.5) * 1.2),
          0.42,
          0.3,
          i
        ])
      ];
    BEDS.forEach(([cx, cz, rx, rz, v], k) => {
      const y = riseAt(cx, cz),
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
            out.push([x, riseAt(x, z), z]);
        }
        return out;
      };
      plantAt(
        S,
        feet.flatMap(([x, z]) => ring(x, z, 0.75, 0.55, 11)),
        664,
        sprinkle
      );
    }
    // little clouds resting on the ground, and giant sweets: swirl lollipops and striped candy canes. Cut from paper (Oscar,
    // 2026-12-01: "make everything but the world itself paper style"): cards in the island's plant piece (sweetcards.js),
    // turned to the camera, costing no draw of their own. Each kind has one place of its own: clouds along the back, giant
    // lollipops in a row from the jetty to the middle, two canes as a gate to the
    // rainbow, a stand of canes behind the xylophone house, gumdrops in three little heaps
    const lolly = (x, z, r, k) => {
      flora.add('lolly', x, riseAt(x, z), z, { v: k % 4, scale: (1.3 + r * 1.85) / 2.05, flip: false });
      S.solid({ x, z, r: 0.2 });
    };
    const cane = (x, z, flip) => {
      const c = flora.add('cane', x, riseAt(x, z), z, { flip });
      S.solid({ x, z, r: 0.18 });
      return c;
    };
    // the lollipop row: three giant lollies, each its own colour, in a row from the jetty to the middle, with a gap where the
    // mushroom ring opens onto it, and the monkey's, the biggest, at its end by the round place (an idea of the session's own, 2026-12-02: a row of them like lamp posts says candy land
    // at once, from the jetty on)
    let k = 0;
    for (const [x, z, r] of [
      [-14.12, 1.0, 0.42],
      [-14.38, -1.75, 0.34],
      [-14.0, -4.5, 0.42]
    ])
      lolly(x, z, r, k++);
    // a gate of two candy canes, hooks turned to each other, where the way to the rainbow leaves the round place (the
    // session's own idea): they frame the rainbow behind them. They stand beside the way, never in front of her, so they are
    // not among the cards that hide
    // two canes at the top of each climbing wall, hooks turned to each other, so from below she sees where the way up is
    for (const [x, z] of [
      [13.25, 5.5],
      [5.25, 0.88]
    ]) {
      cane(x - 0.9, z, false);
      cane(x + 0.9, z, true);
    }
    // a stand of three canes on the quiet shore at the back
    for (const [x, z, f] of [
      [-8.0, -15.25, false],
      [-6.75, -15.75, true],
      [-5.75, -15.12, false]
    ])
      cane(x, z, f);
    // gumdrops in three little heaps: behind the rainbow's beds, in the south-west corner, by the grove behind the memory
    // house
    for (const [x, z, v] of [
      [-2.25, -7.5, 4],
      [-1.5, -8.12, 2],
      [-3.0, -8.12, 0],
      [21.0, -5.25, 0],
      [21.75, -4.5, 2],
      [15.0, -7.25, 3],
      [15.75, -6.62, 1],
      [14.38, -6.5, 4]
    ]) {
      flora.add('gumdrop', x, riseAt(x, z), z, { v, scale: 0.8 + ((((x * 7.3 + z * 3.1) % 1) + 1) % 1) * 0.5 });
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
      middle: [0.62, -1.25],
      drums: [DRUMS[0] - 1.6, DRUMS[1] + 1.4],
      tree: [-6.0, 7.0],
      biscuit: [-6, 30],
      bow: [BOW[0] - 0.14, BOW[1] + 1.96],
      paint: [PAL[0] - 5.7, PAL[1] + 0.1],
      pond: [PONDC[0] - 1.96, PONDC[1] + 1.4],
      shrooms: [-8.25, 0.25],
      rabbit: [8.0, -11.0],
      west: [BR.x0 + 2, 0],
      memory: [-10.75, -5.62],
      candyfloss: [-17.5, 10.0],
      alpacas: [-0.62, 12.75],
      children: [8.1, 7.6],
      bubble: [-6.65, 13.8],
      tunnel: [-3.68, 13.5],
      lemonade: [17.4, 9.45],
      lift: [19.99, 11.3],
      ribbons: [10.3, 6.6],
      monkey: [-11.25, 6.25],
      stamps: [14.5, 3.0],
      xylophone: [-0.6, -11.8],
      // (for the place shots: the lollipop row, the beds behind the rainbow, the slide's end)
      lollies: [-12.25, -0.75],
      beds: [BOW[0], BOW[1] - 3.0],
      slide: [HILL[0] - 2.8, HILL[1] + 5.6],
      lowcamp: [-2.5, 13.0],
      climb: [14.38, 10.5],
      backshore: [1.25, -16.0],
      garden: [3.2, -0.8]
    };
    // (the tall candy stays standing when she is behind it: Oscar, 2026-12-02, trees disappearing "dont fucking do that")
    const grass = meadow(S, 0, () => null, 662, 0, undefined, bunch);
    flora.build();
    // the giant lollipop the monkey sits on, at the end of the lollipop row (MONKEY)
    const monkeyPole = new THREE.Group();
    {
      const g = monkeyPole;
      g.position.set(MONKEY[0], H1, MONKEY[1]);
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
    folk.aapje = monkey(S, MONKEY[0], MONKEY[1] + 0.1, H1 + 2.62);

    // the gumball machine on the round place in the middle (Oscar: it felt empty), on its east side, off the line from the
    // camera to her at the rainbow; the gumballs roll out south-west over the place (gumball.js)
    const gumMachine = gumballs(S, GUM[0], H1, GUM[1]);
    const gummy = gummyBear(S, GUMMY[0], H_GRASS, GUMMY[1]); // (between the pond's place and the children's: straight south of the pond it stood between the camera and her there)
    const bay = bubbleBay(S, folk, H1);
    hill.screens(root.children, [[monkeyPole, folk.aapje.f]]); // (what may stand in the way of the camera that goes round the cake with her)
    const mamaFilm = mamaFlies(S, () => true, hill); // the first time on the risen island: mama flies over to the castle's tower, and the baby wants to fly too (mamafly.js)   // the giant gummy bear in his pond of lemonade, in the south-east (gummy.js); (not straight south of the painting corner: from the camera he stood in front of it)
    return {
      start: [BR.x1 + 1.2, 0],
      uni: [BR.x1 + 1.0, 0.75],
      // the parrot keeps its stone (it has the oar) and the monkey its lollipop
      pets: [live.flamingo, live.flamingo2, live.konijn, folk.alpaca, folk.alpaca2].map(c => c.f),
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
              if (f.g.visible)
                S.confetti(f.x, (f.y || 0) + 0.6, f.z, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'], 6, S.starGeo, 1.6);
          }
        }
        if (!risen && rising < 0) return;
        gummy.step(e);
        bay.step(e);
        biscuits.step(e);
        // Only reveal the whole cake once she has pulled herself onto its lawn.
        if (
          !S.playing() &&
          S.where() === 'regenboog' &&
          Math.abs(S.girl.y - H2) < 0.16 &&
          S.girl.z - oz > -3 &&
          S.girl.z - oz < 2.85 &&
          Math.abs(S.girl.x - ox - 3.75) < 5.5
        ) {
          S.lens({
            span: 19.8,
            tall: 12,
            rise: 0.25,
            fy: 1,
            ly: 2.08,
            ax: ox + 3.75,
            az: oz - 3.4,
            fx: 0.3,
            fz: 0.28,
            range: 4.6
          });
        }
        for (const n of sweets) {
          const p = n.disc.position;
          const inside = Math.abs(S.girl.y - H1) < 0.27 && Math.hypot(S.girl.x - ox - p.x, S.girl.z - oz - p.z) < 0.34;
          if (inside && !n.inside) n.play();
          n.inside = inside;
          n.t = Math.max(0, n.t - e.dt);
          n.disc.scale.y = 1 + 0.8 * Math.sin((n.t / 0.38) * Math.PI);
        }
        hill.step(e);
        for (const w of walls) w.step(e);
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
          if (!q.f?.perched) q.step(e);
      },
      toys: {
        bellen: bay,
        koek: biscuits,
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
        regenboog: biscuits.entry,
        verf: pots,
        paddenstoel: shrooms[2],
        bos: bunch,
        bloemen: flora,
        gras: grass,
        ...Object.fromEntries(Object.entries(games).map(([k, h]) => ['huisje-' + k, h]))
      },
      shots: [
        ...biscuits.shots,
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
          range: 4
        },
        {
          name: 'brug-regenboog',
          zone: [BR.x0 + 0.9, -1.5, BR.x1 - 0.2, 1.5],
          span: 26,
          tall: 13,
          rise: 0.42,
          dof: 0.7,
          range: 2.2,
          play: false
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
          range: 2.4
        }, // by the drums: close, so the parrot and its oar read, and from higher up, so she on her mat in front does not hide the drums
        // on the palette: from high up and nearly still, so the sheet she paints on reads whole (Oscar, 2026-12-01: "the normal
        // camera angle is kinda shitty for this"). It leans only a little after her, so her prints do not slide about
        {
          name: 'palet',
          zone: [PAL[0] - 5.1, PAL[1] - 2.8, PAL[0] + 4.9, PAL[1] + 2.8],
          fy: 1,
          ax: PAL[0] + 0.2,
          az: PAL[1],
          fx: 0.3,
          fz: 0.25,
          span: 13,
          tall: 9,
          rise: 0.95,
          riseTall: 1.15,
          dof: 0.25,
          range: 4,
          min: 4
        },
        { name: 'boog', zone: [-17, 10, -8.4, 17], span: 12, tall: 8, rise: 0.32, ly: 0.6, pad: 0.2 },
        {
          name: 'wafel',
          zone: [-8.4, 11, -2.5, 17],
          ax: -6.05,
          az: 13.3,
          fx: 0.44,
          fz: 0.6,
          span: 9.6,
          tall: 6.5,
          rise: 0.26,
          ly: 0.54,
          pad: 0.18
        },
        {
          name: 'limonade',
          zone: [15.1, 5.3, 24, 12.3],
          ax: 18.9,
          az: 8.55,
          fx: 0.38,
          fz: 0.45,
          span: 11.4,
          tall: 7.6,
          rise: 0.32,
          ly: 0.68,
          pad: 0.3
        },
        {
          name: 'linten',
          zone: [5.5, 3.55, 12.2, 8.5],
          ax: 8.3,
          az: 5.7,
          fx: 0.45,
          fz: 0.55,
          span: 10.4,
          tall: 7.1,
          rise: 0.52,
          fy: 1,
          ly: 0.25,
          pad: 0.28
        },
        { name: 'wolken', zone: [-2.5, 11, 4.6, 18], span: 10.2, tall: 7.3, rise: 0.35, ly: 0.45 },
        // by the rainbow: far enough back to see the whole arch

        { name: 'regenboog', span: 11.6, tall: 8, fy: 1, ly: 0.48, rise: 0.48, riseTall: 0.32 }
      ],
      spots: {
        snoeppot: gummy.spots.snoeppot,
        kauwgomautomaat: gumMachine.spots.kauwgomautomaat,
        gombeerhoofd: gummy.spots.gombeerhoofd,
        regenboog: [BOW[0] + BOW[2] * 0.58, BOW[2] * 0.58, BOW[1]],
        paddenstoel: [-10.35, H1 + 0.6, -0.88]
      },
      places: PLACES
    };
  }
};
