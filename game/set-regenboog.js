// Candy Island (2026-12-18, Oscar: "when the gate opens we need to get to like the town square and it should have like two
// or three areas with different purposes"; "i want it to feel like different areas on the island. camera could help there
// because its outside of course so not separate rooms"). From the boat she lands in the walled bay in the south
// (biscuit-gate.js): the honey bear, his cubs, the doors. Behind the doors lies the town, flat but for one terrace and the
// cake, each area a place of its own with its own ground, its own things and a still camera of its own, kept out of sight
// of the others by bends, candy-floss woods and gumdrop hedges (docs/islands/regenboog-town-plan.md, its layout sketch):
//   the square         just inside the doors: the bears' home and bakery, the sweet shop, bunting; the cake over the roofs
//   the games quarter  west, up a stair onto a lilac terrace (Oscar's pick): the three game houses round the maypole, the
//                      monkey on his lollipop. Mushrooms to bounce on at the bend below it
//   the sweets quarter east, a fair: the stalls on their pavement (the candy floss lady, the gumball machine, the lemonade
//                      stand, the chocolate fountain), the gumball bath and the seesaw before them, the alpacas with their
//                      sugar, the painting corner by the sea. The flamingos' jelly at the bend before it
//   the cake garden    north, through the candy-floss woods: the cake with an open arch in its foot, the rainbow tree, the
//                      rabbit behind. Inside the cake sits the gummy bear in his lemonade (set-taart.js): he needs a sweet
//                      from each quarter before he can blow the bubble that takes her up inside it (cake-lift.js); the slide
//                      brings her down onto the garden
import { biscuitGate, cove } from './biscuit-gate.js';
import {
  THREE,
  rng,
  paper,
  slab,
  card,
  blob,
  circlePts,
  inPoly,
  edgeMat,
  whiteEdge,
  grassMap,
  grassBump
} from './kit.js';
import { shore, meadow, bouquet } from './props.js';
import { paint, mushroom, rainbowTree } from './wonders.js';
import { flamingo, parrot, rabbit } from './critters2.js';
import { butterfly } from './critters.js';
import { sugarBirds, lollySnail, marshLambs } from './candy-critters.js';
import { wobbles } from './wobble.js';
import { kickScooter } from './scooter.js';
import { drums } from './feathers.js';
import { oarThief } from './parrotoar.js';
import { candyFloss, alpaca, monkey, children } from './candy.js';
import { seesaw } from './toys.js';
import { chocolateFountain } from './chocfountain.js';
import { regenboogLand, BACK } from './lands.js';
import { gameHouse } from './games.js';
import { jumpingGrove } from './jumping-grove.js';
import { candySteps, raspberry } from './candysteps.js';
import { gumballs } from './gumball.js';
import { mamaFlies } from './mamafly.js';
import { macaronHill } from './macarons.js';
import { cardField } from './cardfield.js';
import { POMPOM, FLOSS } from './flowercards.js';
import { LOLLY, CANE, CLOUD } from './sweetcards.js';
import { E, P as PP, piece, ink } from './cut.js';
import { tree, hedge, cottage, garland, lemonadeStand, painting } from './biscuit-cards.js';
import { sugarRun } from './sugar.js';
import { leafPiles } from './leafpile.js';
import { marshmallows } from './walkfx.js';
import { cakeLift } from './cake-lift.js';

/** a gumdrop: a sugared dome of one colour with a little shine and sugar grains (cut paper, cardfield.js) */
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

const H_GRASS = 0;
// (the areas' cameras' give: shots below)
const NEAR = -0.5,
  SIDE = 1.8;
// the games quarter's terrace (Oscar, 2026-12-18: "games quarter on a terrace"), and the palette a step up in the sweets quarter
const H1 = 1.0,
  H_PAL = 0.12;
const TERR = blob(-19.5, 0.5, 6.6, 6.4, 741, 72, 0.03);
// the cake garden: the island's whole north end raised higher than the terrace, a sheet of sponge cake with the lawn on top,
// one stair of biscuits up from the end of the way through the woods (Oscar, 2026-12-18: "the area with the cake should be
// somewhat elevated. that makes it more natural to not be able to walk there directly when in the game house zone")
const GH = 1.5;
const GARDEN = (() => {
  const { SAND } = regenboogLand();
  // (along the north shore a little inside it, east to west)
  const arc = SAND.map(([x, z]) => [x * 0.975, z * 0.975])
    .filter(([x, z]) => z < -4 && x > -11.0 && x < 7.0)
    .sort((a, b) => b[0] - a[0]);
  return [
    ...arc,
    [-11.2, -6.0],
    [-11.1, -2.4],
    [-10.7, -0.3],
    [-9.9, 0.35],
    [-7.4, 0.45],
    [-5.8, 0.4],
    [-3.4, 0.4],
    [-1.0, 0.45],
    [2.4, 0.4],
    [5.6, 0.3],
    [6.7, -0.5],
    [7.1, -3.2]
  ];
})();
// its stair: biscuit slabs down from the cliff's face to the woods' end
const GSTAIR_X = -4.6,
  GFACE = 0.4,
  GTREAD = 0.5,
  GSTEPS = 5,
  GFOOT = [GSTAIR_X, GFACE + GSTEPS * GTREAD + 0.5],
  GTOP = [GSTAIR_X, GFACE - 0.7];
// the areas (the set's measure): the square's middle, the quarters', the cake's
const SQ = [-6, 22.5],
  GAMES = [-19.5, 0.5],
  SWEETS = [16.5, 2.5],
  // the sweets quarter's market (Oscar, 2026-12-18: "we gotta think like i dunno professional decorators. how to group
  // things"): the candy floss cart, the gumball machine and the lemonade stand in one
  // row along the back of the mint lawn under bunting on candy-cane poles. They stood spread over the quarter, 10 m apart.
  // Since 2026-12-22 a fair (Oscar: "The candy market"; docs/islands/regenboog.md, "The market"): the row stands on a
  // pavement the way runs into, the rides lie on the lawn before it, the alpacas bring the sugar in the west, and the
  // painting corner has the ground by the sea in the south
  MARKET = [
    [12.9, -0.7],
    [16.3, -1.7],
    [19.7, -0.6]
  ],
  // and at its east end the chocolate fountain
  CHOCO = [23.3, -0.9],
  // the rides: the gumball bath before its machine (candysteps.js), and the liquorice seesaw east of it (Oscar,
  // 2026-12-19: "put the seasaw in the east area"; it stood in the floss woods)
  WIP = [21.9, 4.4],
  // where the alpacas are loaded with sugar, by the way in: the sacks, and their trough
  SACKS = [11.0, 6.0],
  TROUGH = [9.95, 4.6],
  // the painting corner
  PAL = [17.4, 9.8],
  CAKE = [-2, -8.6];
// (a step in from the shore, so her mat in front of them lies on the island: Oscar 2026-12-18 "the matt near the drums is partly
// off the island")
const PERCH = [-22.9, 39.8, 1.25],
  DRUMS = [-25.0, 39.9]; // (the parrot's perch and its drums, in the bay by the jetty: parrotoar.js)
const COL = { plank: '#c9a878', post: '#8d6a48', hole: '#6f5a48' };

/** a painter's palette lying on the ground, in the set's measure: an oval with a bite out of its east end */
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
    const put = (o, x, y, z) => {
      o.position.set(x, y, z);
      root.add(o);
      return o;
    };
    const { SAND, GRASS, bridge: BR } = regenboogLand();
    const CANDY = paper('#f4d2de', { map: grassMap, bump: grassBump });
    // (no sand round it, Oscar 2026-12-01: the candy ground reaches the sea all round)
    shore(S, [[SAND, H_GRASS, 0.87, CANDY]]);
    // the jetty where the boat comes in (boat.js, set-strand.js), on the walled bay's west shore past the rainbow
    const BMZ = (BR.z0 + BR.z1) / 2,
      J0 = BR.x0,
      JE = BR.x1 + 0.9;
    for (let x = J0; x < JE - 0.02; x += 0.32)
      root.add(slab(rect(x, BR.z0 - 0.05, Math.min(x + 0.28, JE), BR.z1 + 0.05), 0.02, 0.06, P('plank'), edgeMat));
    for (const x of [J0 + 0.15, BR.x1 - 0.4])
      for (const z of [BR.z0, BR.z1]) {
        const m = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 6)), P('post'));
        m.castShadow = true;
        m.position.set(x, -0.5, z);
        root.add(m);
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
    S.floorBox(0.02, J0, BR.z0, JE, BR.z1);

    /* ---------------- the ground: every area its own colour ---------------- */
    const ground = (pts, h, col, edge) => root.add(slab(pts, h, h, paper(col), edge ? paper(edge) : whiteEdge));
    // the square: biscuit paving with a ring of icing round it
    ground(blob(SQ[0], SQ[1], 4.5, 3.3, 801, 56, 0.02), 0.012, '#f3c99a');
    ground(blob(SQ[0], SQ[1], 4.2, 3.05, 801, 56, 0.02), 0.022, '#fff0cc');
    // the band's floor in the bay, a biscuit iced round its rim as the square's: the drums, their mat and the parrot
    ground(blob(DRUMS[0] - 0.35, DRUMS[1] + 1.1, 3.3, 2.65, 804, 56, 0.02), 0.012, '#d9b8ec');
    ground(blob(DRUMS[0] - 0.35, DRUMS[1] + 1.1, 3.05, 2.42, 804, 56, 0.02), 0.018, '#fff0cc');
    // the sweets quarter: a mint lawn for the rides, the market's pavement on it of the square's biscuit; and beside it the
    // alpacas' stop, white with spilled sugar, and the painting corner's yellow ground
    const bend = pts => {
      const c = new THREE.CatmullRomCurve3(
        pts.map(([x, z]) => new THREE.Vector3(x, 0, z)),
        true
      );
      return c
        .getPoints(pts.length * 7)
        .slice(0, -1)
        .map(v => [v.x, v.z]);
    };
    ground(
      bend([
        [10.3, -3.0],
        [14.0, -3.9],
        [19.0, -4.1],
        [24.0, -3.6],
        [26.0, -1.5],
        [25.8, 1.5],
        [25.0, 4.6],
        [22.0, 6.7],
        [17.5, 6.9],
        [14.4, 6.2],
        [12.9, 4.4],
        [12.6, 2.4],
        [10.4, 1.6],
        [9.7, -0.8]
      ]),
      0.012,
      '#c6ead8'
    );
    const street = k =>
      bend([
        [10.9 + k, -2.0 + k],
        [13.0, -2.5 + k],
        [18.0, -2.55 + k],
        [23.0, -2.5 + k],
        [25.1 - k, -1.9 + k],
        [25.2 - k, 0.3],
        [23.4, 1.1 - k],
        [18.0, 1.2 - k],
        [13.0, 1.25 - k],
        [11.0 + k, 0.9 - k]
      ]);
    ground(street(0), 0.016, '#f3c99a');
    ground(street(0.22), 0.024, '#fff0cc');
    ground(blob(10.95, 4.2, 1.55, 2.35, 806, 48, 0.04), 0.012, '#fbf4ee');
    ground(blob(PAL[0] + 0.1, PAL[1] - 0.2, 4.15, 2.4, 807, 56, 0.03), 0.012, '#fbe3ae');
    ground(blob(WIP[0], WIP[1] + 0.2, 2.25, 1.25, 808, 48, 0.02), 0.016, '#d9b8ec');
    ground(blob(WIP[0], WIP[1] + 0.2, 2.05, 1.07, 808, 48, 0.02), 0.024, '#fff0cc');
    // the cake garden: a lawn of pale green
    root.add(slab(GARDEN, GH, GH, paper('#f4d2de', { map: grassMap, bump: grassBump }), paper('#f0cf98')));
    // (a band of cream along the sponge's top edge, as on a sheet cake: the cliff a little lower, the band over it)
    root.add(slab(GARDEN, GH + 0.006, 0.14, paper('#fff6e6'), paper('#fff6e6')));
    ground(blob(CAKE[0], CAKE[1] + 0.8, 7.8, 6.4, 803, 64, 0.04), GH + 0.012, '#d5ecb4');
    // the games quarter: a lilac terrace, one step up a stair of biscuits
    root.add(slab(TERR, H1, H1, paper('#e4d6f4', { map: grassMap, bump: grassBump }), paper('#c4ade6')));
    const faceAt = (poly, x) => {
      let best = -99;
      for (let v = -15; v <= 15; v += 0.01) if (inPoly(poly, x, v)) best = v;
      return best;
    };
    const STAIR_X = -19.1,
      STAIR_W = 1.15,
      FACE = faceAt(TERR, STAIR_X),
      TREAD = 0.55;
    // (on the terrace's edge over the top step she is up on the terrace: that slab reaches in under the edge, and as its floor
    //  came first her feet were a step down inside the lilac, Oscar 2026-12-18 "feet go through the purple when walking onto
    //  the plateau". And a hand's width out from the edge: her card turns after the camera, and half of it went in behind the
    //  cliff. Before the stair's own floors, as a set's first floor at a spot is the one she stands on)
    {
      let far = FACE;
      for (let x = STAIR_X - STAIR_W; x <= STAIR_X + STAIR_W; x += 0.1) far = Math.max(far, faceAt(TERR, x));
      S.floor(H1, rect(STAIR_X - STAIR_W, FACE - 0.4, STAIR_X + STAIR_W, far + 0.3));
    }
    const stairs = [];
    for (let i = 1; i <= 3; i++) {
      const z0 = FACE + (3 - i) * TREAD - (i === 3 ? 0.25 : 0),
        z1 = FACE + (4 - i) * TREAD,
        h = i * 0.25,
        pts = rect(STAIR_X - STAIR_W, z0, STAIR_X + STAIR_W, z1);
      root.add(slab(pts, h, h, paper(['#f6d79a', '#ecc27a', '#e2b066'][i - 1]), paper('#c38a52')));
      S.floor(h, pts);
      stairs.push(pts);
    }
    // (its floors and the palette's before the land's: a set's floors count in the order they are made)
    // the cake (macarons.js) with no stair: the bubble takes her up inside it (cake-lift.js), and the slide brings her down
    // round its east side onto the garden's lawn south-east of it (Oscar, 2026-12-18: "the slide from the cake should end on
    // the raised platform of the cake itself"; it ran down over the cliff to the square), east of the rainbow tree
    const hill = macaronHill(S, CAKE[0], CAKE[1], GH, {
      stair: false,
      slide: [
        [CAKE[0] + 3.9, GH + 3.3, CAKE[1] - 1.8],
        [CAKE[0] + 5.9, GH + 2.5, CAKE[1] - 0.6],
        [CAKE[0] + 7.6, GH + 1.6, CAKE[1] + 1.6],
        [CAKE[0] + 7.9, GH + 0.8, CAKE[1] + 4.4],
        [CAKE[0] + 7.1, GH + 0.2, CAKE[1] + 6.2],
        [CAKE[0] + 6.2, GH + 0.04, CAKE[1] + 6.9]
      ],
      rideT: 4.6,
      groundAt: (x, z) => (inPoly(GARDEN, x, z) ? GH : 0)
    });
    // the palette in the sweets quarter, a step up, where she paints with three colours (wonders.js paint)
    const PALETTE = palette(PAL[0], PAL[1], 3.6, 1.9);
    S.floor(H_PAL, PALETTE);
    // the floors: the terrace (from below it keeps her a step off its cliff), the land
    S.floor(H1, TERR, 0, 0, 0.32);
    S.floor(GH, GARDEN, 0, 0, 0.32);
    // the garden's stair (after the garden: its top slab reaches in under the cliff's edge)
    // (as at the terrace's stair: up on the garden a hand's width out from its cliff)
    S.floor(GH, rect(GSTAIR_X - 1.15, GFACE - 0.4, GSTAIR_X + 1.15, GFACE + 0.3));
    for (let i = 1; i <= GSTEPS; i++) {
      const z0 = GFACE + (GSTEPS - i) * GTREAD - (i === GSTEPS ? 0.3 : 0),
        z1 = GFACE + (GSTEPS + 1 - i) * GTREAD,
        h = (i * GH) / (GSTEPS + 1),
        pts = rect(GSTAIR_X - 1.15, z0, GSTAIR_X + 1.15, z1);
      root.add(
        slab(pts, h, h, paper(['#f6d79a', '#f0cc88', '#ecc27a', '#e6b86e', '#e2b066'][i - 1]), paper('#c38a52'))
      );
      S.floor(h, pts);
    }
    S.floor(H_GRASS, GRASS);
    S.floor(H_GRASS, SAND, 0.22);
    const levelAt = (x, z) => (inPoly(TERR, x, z) ? H1 : inPoly(GARDEN, x, z) ? GH : H_GRASS);
    // the foot of the stair and its top (the set's measure)
    const FOOT = [STAIR_X, FACE + 3 * TREAD + 0.5],
      TOPSTEP = [STAIR_X, FACE - 0.6];

    /* ---------------- things ---------------- */
    const bunch = bouquet(S),
      flora = cardField(
        S,
        { pompom: POMPOM, floss: FLOSS, lolly: LOLLY, cane: CANE, cloud: CLOUD, gumdrop: GUMDROP_CARD },
        bunch
      );
    const biscuits = biscuitGate(S);
    S.shared.rainbow = biscuits.entry; // (the voyage throws her onto its top: voyage.js, boat.js)

    /* the square: the bears' home with its bakery on the west, the sweet shop on the east, the way north between them.
       Flat cut-paper fronts like the doors' (biscuit-cards.js), each with a body of card behind it */
    const house = (x, z, size, roof, wall, body) => {
      put(cottage(size, roof, wall), x, 0, z + 0.62);
      const w = size * 0.8,
        b = new THREE.Mesh(new THREE.BoxGeometry(w, size * 0.42, 1.2), paper(body));
      b.position.set(x, size * 0.21, z);
      b.castShadow = true;
      root.add(b);
      S.wall(x, z, w / 2 + 0.05, 0.72);
    };
    house(-10.6, 19.0, 3.5, '#e36277', '#ed9d59', '#d98a52');
    house(-1.4, 19.0, 3.2, '#58afac', '#f6cf8f', '#e2b36e');
    // bunting across the square, from house to house
    put(garland(), SQ[0], 3.0, 19.9).scale.set(1.25, 1, 1);
    // the gingerbread lane (Oscar, 2026-12-18: "the island ... feel kinda ... boring ... we gotta think like i dunno
    // professional decorators. how to group things"; and the scooter "in the area with the two gingerbread houses"): the
    // two houses face each other across the square's paving as across a lane. Each front is framed by a short fence of
    // candy canes along its outer side, two big lollipops stand like street lamps either side of the way north between
    // them, and the kick scooter waits near the south wall, to ride round the paving
    const scooter = kickScooter(S, -8.55, 25.1, H_GRASS);
    for (const [x0, z0, x1, z1] of [
      [-12.35, 19.8, -12.35, 21.6],
      [0.15, 19.8, 0.15, 21.6]
    ])
      for (let k = 0; k <= 5; k++) {
        const x = x0 + ((x1 - x0) * k) / 5,
          z = z0 + ((z1 - z0) * k) / 5;
        flora.add('cane', x, H_GRASS, z, { v: k % 2, scale: 0.55, flip: x0 > 0 });
      }
    for (const x of [-7.75, -4.25])
      flora.add('lolly', x, H_GRASS, 19.25, { v: x < -6 ? 0 : 2, scale: 1.05, flip: x > -6 });
    // the lanes: biscuits laid like stepping stones, as in the bay (a lane is ground she walks, never a drawn path)
    const steps = new THREE.Group();
    steps.userData.live = true;
    root.add(steps);
    const chimes = [];
    const lane = (pts, gap = 1.15, seed = 0) => {
      const out = [];
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i],
          [bx, bz] = pts[i + 1],
          L = Math.hypot(bx - ax, bz - az),
          n = Math.max(1, Math.round(L / gap));
        for (let k = i ? 1 : 0; k <= n; k++) {
          const t = k / n,
            x = ax + (bx - ax) * t,
            z = az + (bz - az) * t;
          out.push([x, z]);
          const d = slab(
            blob(x, z, 0.44, 0.34, 130 + seed + out.length, 14),
            levelAt(x, z) + 0.026,
            0.026,
            paper('#fff0c8'),
            whiteEdge
          );
          steps.add(d);
          if (out.length % 2 === 0) {
            const [wx, wz] = S.at([x, z]);
            const note = (seed / 20 + out.length / 2) % 6;
            const icing = new THREE.Mesh(
              new THREE.CircleGeometry(0.105, 12),
              paper(['#ee829e', '#f9b85b', '#a1ce79', '#83d2d7', '#aa96db', '#eb8fc1'][note])
            );
            icing.rotation.x = -Math.PI / 2;
            icing.position.set(x, levelAt(x, z) + 0.034, z);
            steps.add(icing);
            chimes.push({ wx, wz, y: levelAt(x, z), note, near: false });
          }
        }
      }
      return out;
    };
    const WEST = [
        [-10.4, 22.6],
        [-14.5, 21.6],
        [-17.6, 18.8],
        [FOOT[0], FOOT[1] + 1.4]
      ],
      EAST = [
        [-1.6, 22.6],
        [3, 21.8],
        [7.6, 19.2],
        [11.6, 13.6],
        [12.6, 9.4],
        [13.1, 5.4],
        [13.7, 1.6]
      ],
      NORTH = [
        [-6, 18.6],
        [-5.6, 14],
        [-4.7, 8.5],
        [GSTAIR_X, GFOOT[1] + 0.2]
      ];
    lane(WEST, 1.15, 0);
    lane(EAST, 1.15, 40);
    lane(NORTH, 1.2, 80);
    // (and on up there, from the stair's top towards the cake)
    lane(
      [
        [GSTAIR_X, GTOP[1] - 0.2],
        [-3.6, -2.8]
      ],
      1.2,
      120
    );
    S.glue(steps);

    /* what keeps the areas apart: candy-floss woods along the way north, trees at each bend, gumdrop hedges between the
       quarters and the garden. Tall cut-paper trees as at the doors (biscuit-cards.js), each solid at its foot */
    const TINTS = ['#ffaabd', '#93d1c2', '#ffb4b3', '#b799d0', '#efa77e', '#9ed8c8'];
    const R = rng(805);
    // (each shakes when tapped, wobble.js)
    const shaker = wobbles(S);
    let climbingTree;
    const tall = (x, z, size, k, climb) => {
      if (climb) size = 4.25;
      const o = put(tree(size, TINTS[k % TINTS.length]), x, levelAt(x, z), z);
      if (climb) {
        const [wx, wz] = S.at([x, z]);
        climbingTree = {
          obj: o,
          x: wx,
          z: wz + 0.14,
          height: () => size * 0.98,
          land() {
            S.sfx.rustle();
            S.confetti(wx, size * 0.83, wz, [TINTS[k % TINTS.length], '#fff0f6'], 8);
          }
        };
      } else shaker.add(o, ...S.at([x, z]), { top: size * 0.8, cols: [TINTS[k % TINTS.length], '#fff0f6', '#f2c65c'] });
      S.solid({ x, z, r: 0.22 });
    };
    // the woods: two rows along the way north, a little staggered, so the garden only shows at their end
    [
      [-9.4, 15.2],
      [-10.6, 12.6],
      [-9.0, 10.0],
      [-10.2, 7.2],
      [1.2, 9.0],
      [0.0, 10.2],
      [-0.4, 7.4],
      // (at the bends, inside them: they hide each quarter from the square; inside the gumdrops, where she cannot walk
      //  behind them)
      [-10.6, 15.4],
      [-11.2, 13.6],
      [-22.4, 16.6, true],
      [2.6, 16.4],
      [3.8, 9.4],
      [6.6, 8.35], // Keep the overlapping crowns on separate planes at the east bend.
      [8.4, 8.6],
      // (behind the cake and between the garden and the quarters)
      [-12.8, -9.2],
      [-14.0, -12.0],
      [8.6, -8.2],
      [9.6, -11.0],
      // (deep in the woods' west side)
      [-11.8, 10.4]
    ].forEach(([x, z, climb], i) => tall(x, z, 4.2 + R() * 1.8, i, climb));
    // gumdrop hedges: between the garden and the terrace, and between the garden and the sweets quarter
    const drop = (x, z, v) => {
      flora.add('gumdrop', x, levelAt(x, z), z, { v, scale: 0.85 + R() * 0.4 });
      S.solid({ x, z, r: 0.2 });
    };
    // (the west one runs on up to the woods, so the way from the terrace to the garden is round by the square and the woods)
    // (close enough together that she cannot slip between two: 0.8 apart she could)
    for (let i = 0; i <= 18; i++) drop(-11.6 - (0.8 / 18) * i, -6.8 + i * (12 / 18), i);
    for (let i = 0; i <= 14; i++) drop(7.2 + (1.2 / 14) * i, -6.0 + i * (9.6 / 14), i + 2);
    // the way through the woods to the garden's stair, fenced with gumdrops where it may be left no further (Oscar,
    // 2026-12-18: "there's some invisible walls between the areas. dont like that. we can place the colored sort of stones
    // more carefully to sort of make a path to the plateau with the cake and large gummy bear"). The woods' camera looks
    // along the way, and outside the two rows she was lost behind them: the gumdrops close off the woods on either side.
    // West: from the hedge below the terrace round the west wood and down inside its row to the garden's cliff; east: up
    // inside the row and round the trees of the east bend to the hedge between the garden and the sweets quarter
    const fence = (pts, k0) => {
      let k = k0;
      for (let i = 0; i < pts.length - 1; i++) {
        const [ax, az] = pts[i],
          [bx, bz] = pts[i + 1],
          n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 0.68));
        for (let j = i ? 1 : 0; j <= n; j++) drop(ax + ((bx - ax) * j) / n, az + ((bz - az) * j) / n, k++);
      }
    };
    fence(
      [
        // (from behind the bears' house, so the way from the west bend to the square is in front of it, never behind it)
        [-12.9, 18.6],
        [-11.6, 16.3],
        [-11.75, 15.85],
        [-11.9, 15.4],
        [-12.2, 13.0],
        [-12.9, 9.2],
        [-12.4, 5.6]
      ],
      3
    );
    fence(
      [
        [-11.6, 16.3],
        [-8.6, 16.0],
        [-8.4, 11.0],
        [-8.0, 6.0],
        [-8.0, 1.0]
      ],
      3
    );
    fence(
      [
        [-1.1, 1.0],
        [-1.0, 5.0],
        [-1.1, 10.6],
        [2.6, 11.0],
        [6.0, 11.0],
        [9.4, 10.0],
        [9.6, 7.6],
        [8.4, 4.2]
      ],
      7
    );
    // low hedges along the backs of the two houses, and either side of the stair
    for (const [x, z, s, pink] of [
      [-13.4, 18.8, 1.6, true],
      [1.6, 18.8, 1.5, false],
      [-21.6, FACE + 1.2, 1.3, false],
      [-16.6, FACE + 1.2, 1.3, true]
    ]) {
      const o = put(hedge(s, pink), x, 0, z);
      shaker.add(o, ...S.at([x, z]), { top: s * 0.6, bush: true });
      S.solid({ x, z, r: 0.3 });
    }

    /* ---------------- the games quarter, up on its terrace ---------------- */
    // the three game houses (games.js) along its back, their doors to the maypole in its middle
    const HOUSES = [
      ['memory', -23.6, -3.0],
      ['xylophone', -19.5, -4.3],
      ['stamps', -15.4, -3.0]
    ];
    // the games terrace dressed as a fair (Oscar, 2026-12-18, decorating: "how to group things"): bunting from roof to roof
    // over the maypole's ring, and two wafer benches either side in front of it, turned to the dance. A tap on a bench and
    // she sits on it, until she is sent off somewhere
    for (const [mx, mz] of [
      [-21.55, -3.2],
      [-17.45, -3.2]
    ])
      put(garland(), mx, H1 + 1.95, mz).scale.set(0.52, 0.8, 1);
    const benches = [
      [GAMES[0] - 3.0, GAMES[1] + 3.0, 0.5],
      [GAMES[0] + 3.0, GAMES[1] + 3.0, -0.5]
    ].map(([bx, bz, a], i) => {
      const g = new THREE.Group();
      g.position.set(bx, H1, bz);
      g.rotation.y = a;
      g.userData.live = true;
      root.add(g);
      const wafer = (w, h, d, col, px, py, pz) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
        m.position.set(px, py, pz);
        m.castShadow = true;
        g.add(m);
      };
      // a seat and a back of wafer, its grid scored in, on four wafer legs
      wafer(1.2, 0.1, 0.42, '#f0cc88', 0, 0.42, 0);
      wafer(1.2, 0.36, 0.08, '#f0cc88', 0, 0.68, -0.2);
      for (let k = 0; k < 7; k++) wafer(0.012, 0.34, 0.09, '#c9984f', -0.51 + k * 0.17, 0.68, -0.2);
      for (let k = 0; k < 7; k++) wafer(0.012, 0.11, 0.43, '#c9984f', -0.51 + k * 0.17, 0.42, 0);
      for (const lx of [-0.5, 0.5]) for (const lz of [-0.15, 0.15]) wafer(0.08, 0.4, 0.08, '#e6b86e', lx, 0.2, lz);
      S.glue(g);
      const [wx, wz] = S.at([bx, bz]);
      S.solid({ x: bx, z: bz, r: 0.42 });
      return { g, x: wx, z: wz, a, i };
    });
    const { girl, sfx } = S;
    let sitting = null,
      sits = 0,
      sitT = 0,
      sitFrom = null,
      gettingUp = false;
    const sitToy = {
      // (any touch, on her or anywhere: up she gets)
      touch: () => {
        if (sitT >= 0.3 && !gettingUp) {
          gettingUp = true;
          sitT = 0;
        }
        return true;
      },
      step(dt, inp) {
        const b = sitting,
          seat = [b.x + Math.sin(b.a) * 0.05, b.z + Math.cos(b.a) * 0.05],
          front = [b.x + Math.sin(b.a) * 0.6, b.z + Math.cos(b.a) * 0.6];
        sitT += dt;
        // (a little hop back onto the seat, and off it again forwards)
        const k = Math.min(1, sitT / 0.3),
          e = k * k * (3 - 2 * k),
          [ax, az] = gettingUp ? seat : sitFrom,
          [cx, cz] = gettingUp ? front : seat;
        girl.x = ax + (cx - ax) * e;
        girl.z = az + (cz - az) * e;
        girl.lift = (gettingUp ? 1 - e : e) * 0.28 + Math.sin(k * Math.PI) * 0.12;
        girl.poseName = gettingUp ? (k < 1 ? 'sit' : null) : 'sit';
        girl.view = 'front';
        girl.walking = false;
        if (gettingUp && k >= 1) {
          girl.lift = 0;
          sitting = null;
          gettingUp = false;
          S.stopPlay();
          return;
        }
        // (the stick or a key too)
        if (!gettingUp && k >= 1 && (inp.act || inp.x || inp.y)) {
          gettingUp = true;
          sitT = 0;
        }
      }
    };
    for (const b of benches)
      S.tap(
        b.g,
        () => {
          if (S.playing()) return;
          S.walkThen(
            b.x + Math.sin(b.a) * 0.6,
            b.z + Math.cos(b.a) * 0.6,
            () => {
              if (S.playing()) return;
              sitting = b;
              sitT = 0;
              gettingUp = false;
              sitFrom = [girl.x, girl.z];
              sits++;
              sfx.hop();
              S.play(sitToy);
            },
            0.4
          );
        },
        'bankje' + b.i
      );
    // (gingerbread fronts like the square's two, each its own shade of biscuit)
    const GINGER = {
      memory: ['#ed9d59', '#d98a52'],
      xylophone: ['#f6cf8f', '#e2b36e'],
      stamps: ['#e9b07a', '#d4955e']
    };
    const games = Object.fromEntries(
      HOUSES.map(([kind, hx, hz]) => [
        kind,
        gameHouse(S, hx, hz, H1, kind, undefined, { ginger: true, wall: GINGER[kind][0], body: GINGER[kind][1] })
      ])
    );
    // the monkey on his giant lollipop at the terrace's west end
    const MONKEY = [-24.4, 3.4];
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
    // three lollipops round the terrace's edge, like lamp posts at a fair
    for (const [x, z, r, k] of [
      [-25.2, -0.6, 0.38, 0],
      [-13.6, 2.6, 0.36, 1],
      [-14.4, 5.4, 0.3, 2]
    ]) {
      flora.add('lolly', x, H1, z, { v: k, scale: (1.3 + r * 1.85) / 2.05, flip: false });
      S.solid({ x, z, r: 0.2 });
    }
    // the mushrooms to bounce on, in a ring at the bend under the terrace (wonders.js)
    const shrooms = [
      mushroom(S, -20.45, H_GRASS, 18.05, 0.52, '#e98f8f', 0.6),
      mushroom(S, -22.9, H_GRASS, 20.45, 0.55, '#f2b56b', 1),
      mushroom(S, -20.6, H_GRASS, 21.2, 0.62, '#bba6ea', 1.6),
      mushroom(S, -24, H_GRASS, 18.15, 0.48, '#9ed9a0', 0.3)
    ];

    const grove = jumpingGrove(S, shrooms, climbingTree);
    /* ---------------- the sweets quarter ---------------- */
    const folk = {
      suikerspin: candyFloss(S, MARKET[0][0], MARKET[0][1]),
      // (the alpacas carry the sugar, sugar.js; between two errands one stands at the trough, the other beside it)
      alpaca: alpaca(S, [
        [10.0, 3.5],
        [10.15, 3.2]
      ]),
      alpaca2: alpaca(
        S,
        [
          [11.25, 4.0],
          [11.15, 4.3]
        ],
        'alpaca2'
      ),
      kinderen: children(S, GAMES[0], GAMES[1] + 1.4, 1.35, H1),
      // the liquorice seesaw in the sweets quarter (Oscar, 2026-12-19, picked from
      // Claude's list instead of a second mushroom ring: "Liquorice seesaw"): she on the west end, her baby on the east one
      // the chocolate fountain at the market row's east end (chocfountain.js; Oscar, 2026-12-19, picked from Claude's list
      // instead of a candyfloss machine)
      chocola: chocolateFountain(S, CHOCO[0], CHOCO[1], H_GRASS),
      dropwip: seesaw(S, WIP[0], H_GRASS, WIP[1], { candy: true, partner: 'uni', name: 'dropwip' }),
      bankjes: { state: () => ({ sitting: sitting ? sitting.i : null, sits }), step() {} }
    };
    // the gumball machine in the market row (gumball.js)
    const GUM = MARKET[1];
    const gumMachine = gumballs(S, GUM[0], H_GRASS, GUM[1]);
    // the lemonade stand (a tap: she gets a glass and drinks it up)
    const STAND = MARKET[2];
    const stand = put(lemonadeStand(), STAND[0], 0, STAND[1]);
    S.solid({ x: STAND[0], z: STAND[1], r: 0.5 });
    S.wall(STAND[0], STAND[1], 0.85, 0.25);
    let drinks = 0,
      sip = -1;
    const lemonade = {
      cinema: false,
      look: S.at([STAND[0], STAND[1] + 1]),
      step(dt) {
        sip += dt;
        S.girl.poseName = sip < 1.4 ? 'hold' : null;
        if (sip > 0.5 && sip - dt <= 0.5) S.sfx.munch();
        if (sip > 1.4 && sip - dt <= 1.4) {
          S.sfx.chime();
          const [wx, wz] = S.at([STAND[0], STAND[1] + 0.9]);
          S.confetti(wx, 1.1, wz, ['#ffe36e', '#fff7c4', '#ffd23f'], 14, undefined, 1.8);
          S.girl.hopV = 2.2;
        }
        if (sip > 2) {
          sip = -1;
          S.girl.poseName = null;
          S.stopPlay();
        }
      }
    };
    stand.userData.mobileTarget = true;
    S.tap(
      stand,
      () => {
        if (S.playing()) return;
        const [wx, wz] = S.at([STAND[0], STAND[1] + 0.95]);
        S.walkThen(
          wx,
          wz,
          () => {
            if (S.playing()) return;
            drinks++;
            sip = 0;
            S.girl.view = 'back';
            stand.scale.y = 1.06;
            setTimeout(() => (stand.scale.y = 1), 160);
            S.play(lemonade);
          },
          0.4
        );
      },
      'limonade'
    );
    // the sugar for the candy floss, which the alpacas carry (sugar.js)
    const sugar = sugarRun(S, {
      sacks: SACKS,
      bin: TROUGH,
      cart: [MARKET[0][0] - 1.55, MARKET[0][1] + 0.35],
      alpacas: [folk.alpaca, folk.alpaca2],
      lady: folk.suikerspin
    });
    // the painting corner: three paintings hung up to dry between two short candy canes behind the palette, low, so the rides
    // behind show over them (a tap: they swing)
    const LINE = [PAL[0] + 1.75, PAL[1] - 2.0],
      hung = [];
    for (const s of [-1, 1]) {
      flora.add('cane', LINE[0] + s * 1.05, H_GRASS, LINE[1], { v: 0, scale: 0.5, flip: s > 0 });
      S.solid({ x: LINE[0] + s * 1.05, z: LINE[1], r: 0.12 });
    }
    S.wall(LINE[0], LINE[1], 0.95, 0.08);
    {
      const rope = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.02, 0.02), P('post'));
      rope.position.set(LINE[0], 0.64, LINE[1]);
      root.add(rope);
      [-0.56, 0, 0.56].forEach((dx, k) => {
        const g = new THREE.Group(),
          sheet = painting(k);
        g.position.set(LINE[0] + dx, 0.66, LINE[1] + 0.03);
        g.userData.live = true;
        sheet.position.y = -0.5;
        g.add(sheet);
        root.add(g);
        const q = { g, t: 0 };
        hung.push(q);
        S.tap(
          sheet,
          () => {
            hung.forEach((o, i) => (o.t = Math.max(o.t, 1 - Math.abs(i - k) * 0.35)));
            S.sfx.rustle();
            S.sfx.note([523, 659, 784][k]);
          },
          'schilderij' + k
        );
      });
    }
    // the palette, a step up, where she paints with three colours (wonders.js paint)
    root.add(slab(PALETTE, H_PAL, 0.12, paper('#e8c99a'), paper('#c9a274')));
    const pots = paint(
      S,
      [
        { x: PAL[0] - 2.4, z: PAL[1] - 1.0, r: 0.38, col: '#e98f8f' },
        { x: PAL[0] - 2.9, z: PAL[1], r: 0.38, col: '#f2d86b' },
        { x: PAL[0] - 2.4, z: PAL[1] + 1.0, r: 0.38, col: '#8fc3e0' }
      ],
      H_PAL,
      [PAL[0] - 1.6, PAL[1] - 1.1, PAL[0] + 1.7, PAL[1] + 1.1],
      { x: PAL[0] + 2.3, z: PAL[1] - 0.9, r: 0.34 }
    );
    // a heap of sprinkles to kick through, as the forest's leaves (leafpile.js), by the square's sweet shop
    const sprinkles = leafPiles(
      S,
      [[1.4, 23.4, 36, 0.8]],
      () => 0,
      (x, z) => S.heightAt(x, z) !== null,
      {
        shape: [
          [-0.075, -0.016],
          [0.075, -0.016],
          [0.085, 0],
          [0.075, 0.016],
          [-0.075, 0.016],
          [-0.085, 0]
        ],
        cols: ['#ff8fb4', '#ffd166', '#7fd1c7', '#b69cf0'],
        mound: '#fbe3ea'
      }
    );
    // Walk-through things (walkfx.js; Oscar, 2026-12-19: "spekkies-tegels, klinkt leuk ... probeer maar", and instead of a
    // heap of icing sugar, which would not read as such, "iets van glitters"): a heap of glitter stars by the way west to
    // the games quarter, kicked up like the sprinkles; and a patch of big marshmallows on the lawn north of the way east,
    // each one squashing under her with a squeak and puffing up again
    const glitter = leafPiles(
      S,
      [[-15.45, 16.67, 48, 0.9]],
      () => 0,
      (x, z) => S.heightAt(...S.at([x, z])) !== null,
      {
        shape: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => {
          const a = (k / 10) * Math.PI * 2 - Math.PI / 2,
            r = k % 2 ? 0.026 : 0.062;
          return [Math.cos(a) * r, Math.sin(a) * r];
        }),
        cols: ['#f2c65c', '#eef2f8', '#ff9ec4', '#c7b3ff', '#9fe3d6'],
        mound: '#f6e3ee'
      }
    );
    const mallows = marshmallows(S, 5.95, 15.97, H_GRASS);

    /* ---------------- the cake garden ---------------- */
    const fruitTree = rainbowTree(S, 4.0, GH, -5.0);
    // the rabbit's holes, on the garden's north side behind the cake
    const HOLES = [
      [-5.6, -14.6],
      [0.4, -15.4],
      [3.6, -13.6]
    ];
    for (const [x, z] of HOLES) {
      const h = slab(
        circlePts(0.3, 660 + Math.round(x * 10), 14).map(([a, b]) => [a * 1.3, b * 0.8]),
        0.03,
        0.03,
        P('hole'),
        paper('#c9a878')
      );
      h.position.set(x, GH, z);
      root.add(h);
    }
    const live = {
      flamingo: flamingo(S, raspberry[0] - 0.56, raspberry[1] - 0.75),
      flamingo2: flamingo(S, raspberry[0] + 0.98, raspberry[1] + 0.73, 'flamingo2'),
      papegaai: parrot(S, PERCH[0], PERCH[1], PERCH[2]),
      konijn: rabbit(S, HOLES)
    };
    // butterflies in sweet-wrapper colours (Oscar, 2026-12-18: "im also missing some animals and things to make the world feel
    // alive"; the colours and the spots are Claude's): along the way through the floss woods, round the rainbow tree by the
    // cake's door and over the floss stall. Each lands on her head if she stands still near it
    // the town's own animals (candy-critters.js): sugar birds on the square's two gingerbread roofs (their ridges, slopes and
    // the west one's chimney: on the bunting's string they sat above the square's picture), the lollipop snail among the west
    // bend's mushrooms, two marshmallow lambs grazing the garden's lawn west of the cake, beyond the bear (north of it the
    // garden's camera cannot see them; east of it the slide comes down), clear of the film's lawn by the door
    // (a little in front of the roof's card, which is printed in layers)
    const roof = (hx, hz, size, px, py) => [
      hx + ((px - 170) / 340) * size * (340 / 345),
      hz + 0.95,
      size * (1 - py / 345)
    ];
    // (low on the slopes and the eaves, and on the west roof's chimney: the east roof's top is under the buttons up right)
    const PERCH_BIRDS = [
      roof(-10.6, 19.0, 3.5, 48, 128),
      roof(-10.6, 19.0, 3.5, 100, 84),
      roof(-10.6, 19.0, 3.5, 256, 40),
      roof(-10.6, 19.0, 3.5, 238, 92),
      roof(-1.4, 19.0, 3.2, 48, 128),
      roof(-1.4, 19.0, 3.2, 104, 80)
    ];
    const lambs = marshLambs(S, [
      [
        [-9.4, -7.4],
        [-10.0, -9.6],
        [-8.4, -10.4]
      ],
      [
        [-9.2, -1.8],
        [-6.6, -1.2],
        [-9.8, -3.0]
      ]
    ]);
    Object.assign(live, {
      baaivogels: sugarBirds(
        S,
        [
          [-30.3, 37.3, 0.04],
          [-28.8, 38.8, 0.04],
          [-25.4, 35.5, 0.04],
          [-24.6, 36.9, 0.04]
        ],
        2,
        'baaivogel'
      ),
      baaislak: lollySnail(
        S,
        [
          [-12.4, 33.5],
          [-10.6, 33.9],
          [-11.4, 32.9]
        ],
        'baaislak'
      ),
      suikervogels: sugarBirds(S, PERCH_BIRDS, 3),
      lollyslak: lollySnail(S, [
        [-22.2, 21.9],
        [-20.4, 22.3],
        [-21.4, 22.9]
      ]),
      spekschaap1: lambs[0],
      spekschaap2: lambs[1],
      vlinder1: butterfly(S, -6.4, 12.2, 'snoepvlinder1', '#f7a8c8', '#fff0a6'),
      vlinder2: butterfly(S, -2.8, 6.4, 'snoepvlinder2', '#9ed9cf', '#f4a6c4'),
      vlinder3: butterfly(S, 2.4, -3.8, 'snoepvlinder3', '#c9b6f0', '#ffd28a'),
      vlinder4: butterfly(S, 14.2, 0.6, 'snoepvlinder4', '#ffb4b3', '#c6ead8')
    });
    const drumKit = drums(S, DRUMS[0], H_GRASS, DRUMS[1], live.papegaai);
    const thief = oarThief(S, live.papegaai, drumKit, PERCH);
    live.flamingo.pair(live.flamingo2);
    live.flamingo2.pair(live.flamingo);
    live.flamingo2.f.face = -1;
    const stepCandy = candySteps(S, [live.flamingo.f, live.flamingo2.f]);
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
    // the cake's way up and what the gummy bear inside it needs (cake-lift.js; he sits in the cake, set-taart.js)
    const lift = cakeLift(S, {
      hill,
      games,
      gumMachine,
      gum: GUM,
      // (on its south-west side, facing the bear: the lawn south of it is the mama film's)
      door: [CAKE[0] - 1.79, CAKE[1] + 1.79],
      dir: [-Math.SQRT1_2, Math.SQRT1_2],
      y: GH
    });
    // pompom beds by each game house's door and round the cake's door (cardfield.js)
    {
      const MINT = paper('#c6ead8', { map: grassMap, bump: grassBump }),
        RB = rng(664);
      [
        [-21.6, -1.2, 0.6, 0.36, 0, H1],
        [-17.4, -1.2, 0.6, 0.36, 4, H1],
        [-4.0, -5.4, 0.55, 0.34, 2, GH],
        [0.0, -5.4, 0.55, 0.34, 1, GH]
      ].forEach(([cx, cz, rx, rz, v, y], k) => {
        const pts = blob(cx, cz, rx, rz, 680 + k, 24, 0.09);
        root.add(slab(pts, y + 0.02, 0.02, MINT, MINT));
        for (let i = 0; i < Math.round(rx * rz * 26); i++) {
          const a = RB() * 6.283,
            r = Math.sqrt(RB());
          flora.add('pompom', cx + Math.cos(a) * rx * 0.75 * r, y + 0.02, cz + Math.sin(a) * rz * 0.7 * r, {
            v,
            scale: 0.8 + RB() * 0.45
          });
        }
      });
    }
    // little clouds resting on the ground along the island's back, behind the rabbit
    for (const [x, z, s] of [
      [-9.0, -16.2, 1],
      [6.4, -16.0, 0.9],
      [12.0, -13.6, 1.1]
    ])
      flora.add('cloud', x, levelAt(x, z), z, { scale: s });

    // the named places (the tests and the place shots go by them)
    const PLACES = {
      start: [BR.x1 + 1.2, BMZ],
      west: [BR.x0 + 2, BMZ],
      drums: [DRUMS[0] - 1.6, DRUMS[1] + 1.4],
      biscuit: [-6, 30],
      bow: [-27.4, 35.4],
      square: [SQ[0], SQ[1] + 0.6],
      shop: [-1.4, 21.4],
      westbend: [-18.2, 17.2],
      shrooms: [-21.6, 20.6],
      stairs: FOOT,
      games: [GAMES[0], GAMES[1] + 3.6],
      memory: [-23.6, -1.6],
      stamps: [-15.4, -1.6],
      xylophone: [-19.5, -2.9],
      children: [GAMES[0] + 2.6, GAMES[1] + 3.6],
      monkey: [MONKEY[0] + 1.2, MONKEY[1] + 1.2],
      eastbend: [8.2, 16.6],
      pond: [raspberry[0] - 1.8, raspberry[1] + 1.0],
      sweets: [SWEETS[0] - 2.9, SWEETS[1] + 4.6],
      candyfloss: [MARKET[0][0], MARKET[0][1] + 1.4],
      gumball: [GUM[0] - 0.4, GUM[1] + 1.6],
      lemonade: [STAND[0], STAND[1] + 1.0],
      paint: [PAL[0] - 4.0, PAL[1] + 0.2],
      alpacas: [12.4, 3.8],
      sprinkles: [0.2, 24.0],
      bath: [16.4, 6.6],
      woods: [-4.8, 9.0],
      fountain: [CHOCO[0] - 1.3, CHOCO[1] + 1.1],
      seesaw: [WIP[0] - 1.4, WIP[1] + 1.4],
      garden: [-3.4, -1.4],
      door: [CAKE[0] - 2.9, CAKE[1] + 2.9],
      tree: [4.0, -3.4],
      rabbit: [0.4, -13.6],
      hilltop: [CAKE[0] - 0.5, CAKE[1]],
      slide: [CAKE[0] + 5.0, CAKE[1] + 7.6]
    };
    const grass = meadow(S, 0, () => null, 662, 0, undefined, bunch);
    // the market's bunting, on candy-cane poles at either end and between the stalls
    for (const px of [11.2, 14.6, 18.0, 21.4, 24.8]) {
      flora.add('cane', px, H_GRASS, -1.9, { v: 0, scale: 1.25, flip: px > 16 });
      S.solid({ x: px, z: -1.9, r: 0.12 });
    }
    for (const mx of [12.9, 16.3, 19.7, 23.1]) put(garland(), mx, 1.95, -1.95).scale.set(0.44, 0.7, 1);
    flora.build();
    // (it comes down only to her up on the terrace, and cartwheels only over the terrace's open ground)
    folk.aapje = monkey(S, MONKEY[0], MONKEY[1] + 0.1, H1 + 2.62, H1, (wx, wz) => {
      const [ox, oz] = S.at([0, 0]);
      return inPoly(TERR, wx - ox, wz - oz) && Math.abs((S.heightAt(wx, wz) ?? -9) - H1) < 0.05 && S.free(wx, wz, H1);
    });
    const mamaFilm = mamaFlies(S, () => true, hill);

    // three levels: the land, the terrace, the garden. A tap on another level than hers takes her there by the stairs, the
    // land's way between them in hops short enough for her way-finding (it looks some 8 m round): from a stair's foot along
    // the bends and the square
    {
      let routing = false;
      const NODES = {
        tt: TOPSTEP, // the terrace's top step
        tf: FOOT, // its foot
        wb: [-14.6, 18.4], // the west bend
        sq: [-5.4, 19.6], // the square's north side
        eb: [2.6, 20.2], // the east bend
        em: [8.2, 15.2],
        sw: [11.4, 12.2], // the sweets quarter's south side, past the end of its fence along the woods
        wd: [-4.6, 10.2], // the middle of the woods
        gf: GFOOT, // the garden stair's foot
        gt: GTOP // its top
      };
      const EDGES = [
        ['tt', 'tf'],
        ['tf', 'wb'],
        ['wb', 'sq'],
        ['sq', 'eb'],
        ['eb', 'em'],
        ['em', 'sw'],
        ['sq', 'wd'],
        ['wd', 'gf'],
        ['gf', 'gt']
      ];
      const LAND = ['tf', 'wb', 'sq', 'eb', 'em', 'sw', 'wd', 'gf'];
      // which level a spot is on (a figure's: by her height too, so the cliff's edge never counts her up there from below)
      const levelOf = (x, z, y = null) =>
        inPoly(TERR, x, z) && (y === null || y > H1 - 0.5)
          ? 'terrace'
          : inPoly(GARDEN, x, z) && (y === null || y > GH - 0.5)
            ? 'garden'
            : 'land';
      const nearest = (x, z) =>
        LAND.reduce((a, b) =>
          Math.hypot(NODES[a][0] - x, NODES[a][1] - z) <= Math.hypot(NODES[b][0] - x, NODES[b][1] - z) ? a : b
        );
      const route = (from, to) => {
        const prev = { [from]: null },
          q = [from];
        while (q.length) {
          const n = q.shift();
          if (n === to) break;
          for (const [a, b] of EDGES)
            for (const [u, v] of [
              [a, b],
              [b, a]
            ])
              if (u === n && !(v in prev)) {
                prev[v] = n;
                q.push(v);
              }
        }
        const out = [];
        for (let n = to; n; n = prev[n]) out.unshift(n);
        return out;
      };
      S.levelWay((wx, wz, again) => {
        if (routing || S.playing()) return false;
        const [ox, oz] = S.at([0, 0]),
          g = S.girl,
          want = levelOf(wx - ox, wz - oz),
          here = levelOf(g.x - ox, g.z - oz, g.y || 0);
        if (want === here || S.heightAt(wx, wz) === null) return false;
        const from = here === 'terrace' ? 'tt' : here === 'garden' ? 'gt' : nearest(g.x - ox, g.z - oz),
          to = want === 'terrace' ? 'tt' : want === 'garden' ? 'gt' : nearest(wx - ox, wz - oz);
        const hops = route(from, to).map(n => NODES[n]);
        // (each hop is an ordinary walk, not routed again; a new tap on the way simply takes over)
        const next = () => {
          const h = hops.shift();
          if (!h) return again();
          routing = true;
          S.walkThen(ox + h[0], oz + h[1], next, 0.45);
          routing = false;
        };
        next();
        return true;
      });
    }

    return {
      start: [BR.x1 + 1.2, BMZ],
      uni: [BR.x1 + 1.0, BMZ + 0.75],
      // (and the town's own animals, carried and stacked as the others are, Oscar 2026-12-19: "cant stack new animals on each
      // other or my head": the marshmallow lambs, both lollipop snails and the sugar birds, of the roofs and of the bay)
      pets: [
        ...[live.flamingo, live.flamingo2, live.konijn, folk.alpaca, folk.alpaca2].map(c => c.f),
        ...[live.spekschaap1, live.spekschaap2, live.lollyslak, live.baaislak].map(c => c.f),
        ...live.suikervogels.birds,
        ...live.baaivogels.birds
      ],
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
        lift.step(e);
        biscuits.step(e);
        sprinkles.step(e);
        glitter.step(e);
        mallows.step(e);
        // From the last biscuit steps, look up past her at the tiers. Keep the
        // camera in the gap between the trees. The cake stairs take over below.
        const gx = S.girl.x - mx,
          gz = S.girl.z - mz;
        if (!S.playing() && !S.flying() && gx > -6.7 && gx < 0.1 && gz < 2.6 && gz > -7.3 && S.girl.y < GH + 0.45) {
          const aspect = innerWidth / innerHeight;
          S.lens({
            ax: mx - 3.1,
            az: mz - 5,
            fx: 0.42,
            fz: 0.6,
            lag: 1,
            span: Math.max(9, 6.7 * aspect),
            tall: Math.max(6.7, 6.7 * aspect),
            rise: -0.045,
            riseTall: -0.035,
            ly: 2.05,
            fy: 1,
            yaw: -0.065,
            near: -0.45,
            side: 2,
            dof: 0.35,
            range: 5
          });
        }
        hill.step(e);
        mamaFilm.step(e);
        gumMachine.step(e);
        stepCandy(e);
        if (S.where() === 'regenboog' && !S.playing()) {
          for (const c of chimes) {
            const d = Math.hypot(girl.x - c.wx, girl.z - c.wz);
            if (d > 0.96) c.near = false;
            if (d < 0.64 && !c.near && girl.walking && Math.abs(girl.y - c.y) < 0.35) {
              c.near = true;
              sfx.tune(['C5', 'D5', 'E5', 'G5', 'A5', 'G5'][c.note], 'musicbox', 0.32, 0.25);
              S.confetti(c.wx, c.y + 0.08, c.wz, ['#ffafbb', '#fff0ad'], 4, S.starGeo, 0.55);
            }
          }
        }
        drumKit.step(e);
        thief.step(e);
        pots.step(e);
        sugar.step(e);
        for (const q of hung)
          if (q.t > 0) {
            q.t = Math.max(0, q.t - e.dt * 0.6);
            q.g.rotation.z = Math.sin(q.t * 22) * 0.16 * q.t;
          }
        bunch.step(e);
        flora.step(e);
        shaker.step(e);
        grass.step(e);
        fruitTree.step(e);
        for (const q of [...shrooms, ...Object.values(live), ...Object.values(folk)]) if (!q.f?.perched) q.step(e);
      },
      toys: {
        koek: biscuits,
        step: scooter,
        macaronberg: hill,
        mamavlucht: mamaFilm,
        taartlift: lift,
        kauwgom: gumMachine,
        opkomst: { state: () => ({ risen, rising: rising >= 0, rises }), rise: () => S.shared.island.rise() },
        ...live,
        ...folk,
        trommels: drumKit,
        papegaairiem: thief,
        boom: fruitTree,
        regenboog: biscuits.entry,
        verf: pots,
        suiker: sugar,
        paddenstoel: shrooms[2],
        springbos: grove,
        hagel: sprinkles,
        glitter,
        spekjes: mallows,
        limonade: { state: () => ({ drinks }) },
        bos: bunch,
        bloemen: flora,
        bomen: shaker,
        gras: grass,
        ...Object.fromEntries(Object.entries(games).map(([k, h]) => ['huisje-' + k, h]))
      },
      // (every area's camera stands still while she is well inside the picture, and follows her once she comes within reach of
      //  its near edge or its sides: there is always ground beyond her to tap the way on, Oscar 2026-12-18)
      shots: [
        ...biscuits.shots,
        ...lift.shots,
        // the cake's top: a closer look out over the island
        {
          name: 'macarontop',
          zone: [CAKE[0] - 1.4, CAKE[1] - 1.4, CAKE[0] + 1.4, CAKE[1] + 1.4],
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
          zone: [BR.x0 + 0.9, BMZ - 1.5, BR.x1 - 0.2, BMZ + 1.5],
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
        },
        // A, the square: still, low, looking north past the bunting; the cake over the roofs
        {
          name: 'plein',
          zone: [-11.6, 17.4, -0.4, 28.3],
          ax: SQ[0],
          az: SQ[1] - 1.0,
          fx: 0.25,
          fz: 0.45,
          lag: 0.6,
          span: 11.5,
          tall: 8,
          rise: 0.28,
          riseTall: 0.36,
          // (looking up a little: the cake's top over the woods at the end of the way north, Oscar's "glimpsed over roofs")
          ly: 1.0,
          fy: 1,
          near: -1.15,
          side: SIDE,
          dof: 0.6,
          range: 3
        },
        // B, the west bend: the mushrooms, and the terrace showing above the stair for the first time
        {
          name: 'westbocht',
          zone: [-26, FOOT[1] - 0.2, -11.6, 28.3],
          ax: -18.4,
          az: 15.0,
          fx: 0.3,
          fz: 0.3,
          lag: 0.7,
          span: 10,
          tall: 7.5,
          rise: 0.32,
          riseTall: 0.4,
          ly: 0.3,
          fy: 1,
          near: NEAR,
          side: SIDE,
          dof: 0.6,
          range: 3
        },
        // C, the games quarter: from a little higher, the houses along its back and the maypole in front of them
        {
          name: 'spellen',
          zone: [-27, -8, -11.8, FOOT[1] - 0.2],
          ax: GAMES[0],
          az: GAMES[1] + 0.6,
          fx: 0.3,
          fz: 0.25,
          lag: 0.7,
          span: 13.2,
          tall: 9,
          rise: 0.42,
          riseTall: 0.5,
          ly: 0.8,
          fy: 1,
          near: NEAR,
          side: SIDE,
          dof: 0.5,
          range: 3.5
        },
        // D, the east bend: past the flamingos' jelly (two zones, one picture: by the way to the market it ends sooner, or the
        // way on lay under the buttons, out of a finger's reach)
        ...[
          [-0.4, 10.4, 9.5, 28.3],
          [9.5, 14.0, 15, 28.3]
        ].map(zone => ({
          name: 'oostbocht',
          zone,
          ax: 7.8,
          az: 16.2,
          fx: 0.3,
          fz: 0.3,
          lag: 0.7,
          span: 10,
          tall: 7.5,
          rise: 0.32,
          riseTall: 0.4,
          ly: 0.0,
          fy: 1,
          near: NEAR,
          side: SIDE,
          dof: 0.6,
          range: 3
        })),
        // the painting corner: from higher up while she is on the palette, so the whole sheet lies in the picture (Oscar,
        // 2026-12-01: "the normal camera angle is kinda shitty for this")
        {
          name: 'palet',
          zone: [13.6, 7.7, 22.4, 14.0],
          ax: PAL[0],
          az: PAL[1] - 0.3,
          fx: 0.15,
          fz: 0.2,
          lag: 0.8,
          span: 9.4,
          tall: 7.5,
          rise: 0.62,
          riseTall: 0.7,
          dof: 0.3,
          range: 4
        },
        // E, the sweets quarter: the market and its rides, and the way up to them past the palette (two zones, one picture: the
        // painting corner beside the way has a camera of its own, and a shot holds as long as she is in its zone)
        ...[
          [8.0, -6, 26, 7.7],
          [8.0, 7.7, 13.6, 14.0]
        ].map((zone, i) => ({
          name: i ? 'snoepweg' : 'snoep',
          zone,
          ax: SWEETS[0],
          az: SWEETS[1] + 0.4,
          fx: 0.3,
          fz: 0.25,
          lag: 0.7,
          span: 13.2,
          tall: 9,
          rise: 0.38,
          riseTall: 0.46,
          ly: 0.3,
          fy: 1,
          near: NEAR,
          side: SIDE,
          dof: 0.5,
          range: 3.5
        })),
        // F, the way north through the woods: it goes along with her, the garden ahead only at the woods' end
        {
          name: 'bospad',
          zone: [-11.8, 0.5, -0.2, 17.4],
          ax: -4.6,
          az: 8.4,
          fx: 0.5,
          fz: 0.7,
          lag: 0.8,
          span: 9,
          tall: 7,
          rise: 0.34,
          riseTall: 0.42,
          ly: 0.3,
          fy: 1,
          near: NEAR,
          side: SIDE,
          dof: 0.6,
          range: 3
        },
        // G, the cake garden: wide and still, the cake in the middle, the bear on its left, the tree on its right
        {
          name: 'taarttuin',
          zone: [-12, -18, 8.4, 0.5],
          ax: CAKE[0] - 0.6,
          az: CAKE[1] + 2.6,
          fx: 0.45,
          fz: 0.3,
          lag: 0.6,
          span: 14,
          tall: 8.5,
          rise: 0.54,
          riseTall: 0.6,
          ly: 0.6,
          fy: 1,
          near: NEAR,
          side: SIDE,
          dof: 0.5,
          range: 4
        },
        { name: 'regenboog', span: 11.6, tall: 8, fy: 1, ly: 0.48, rise: 0.48, riseTall: 0.32 }
      ],
      spots: {
        kauwgomautomaat: gumMachine.spots.kauwgomautomaat,
        scooter: [-8.55, H_GRASS + 0.4, 25.1],
        taartdeur: [CAKE[0] - 1.79, GH + 0.55, CAKE[1] + 1.79],
        regenboog: [-25.2, 1.97, 33.6],
        paddenstoel: [-20.6, 0.6, 21.2]
      },
      places: PLACES
    };
  }
};
