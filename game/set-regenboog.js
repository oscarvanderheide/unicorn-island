// The candy island: a surprise party to welcome the girls and the baby unicorn (docs/islands/regenboog.md). From the boat she lands in
// the walled bay in the south (biscuit-gate.js): the honey bear, his cubs, the doors. Behind the doors lies the town, flat, each
// place with a still camera of its own and one thing to look at:
//   the square         the low round stage with the cake folded into it (foldcake.js), the gummy bear hiding something, the party
//                      table (partytable.js), the bears' home with the bakery (sweetroad.js) and the sweet shop, bunting between them
//   the balloon wood   west, by the sea: balloons on a candyfloss tree, the lamb on its cloud (cloudwood.js), two marshmallow lambs
//   the floss corner   south of it: the candy floss lady at her cart, the alpacas who bring her sugar (sugar.js)
//   the hopscotch      east of the square (hopscotch.js), the flamingos' jelly south of it (candysteps.js). After the party the
//                      maypole and the lemonade stand are behind it
//   the gumball bath   just inside the doors, on the right: a bath of loose balls to walk through (candysteps.js), the gumball
//                      machine at its shoulder (gumball.js)
//   the paper works    in the far east, by the sea: paint, the sheet, the roll (paperworks.js)
import { hairdos, bubbleGum, atHome, sugarTrail } from './candy-jokes.js';
import { biscuitGate, cove } from './biscuit-gate.js';
import { THREE, rng, paper, slab, card, blob, edgeMat, whiteEdge, grassMap, grassBump } from './kit.js';
import { shore, meadow, bouquet } from './props.js';
import { rainbowTree } from './wonders.js';
import { paperWorks } from './paperworks.js';
import { flamingo, parrot } from './critters2.js';
import { butterfly } from './critters.js';
import { sugarBirds, lollySnail, marshLambs } from './candy-critters.js';
import { wobbles } from './wobble.js';
import { kickScooter } from './scooter.js';
import { drums } from './feathers.js';
import { oarThief } from './parrotoar.js';
import { candyFloss, alpaca, children } from './candy.js';
import { regenboogLand, BACK } from './lands.js';
import { doily, gumHouse, crust } from './gumhouse.js';
import { candySteps, raspberry, BATH } from './candysteps.js';
import { gumballs } from './gumball.js';
import { mamaFlies } from './mamafly.js';
import { foldingCake } from './foldcake.js';
import { openWorks } from './sweetroad.js';
import { sweetMood } from './sweetmood.js';
import { cloudWood } from './cloudwood.js';
import { WEIGHT } from './lift.js';
import { partyTable } from './partytable.js';
import { cardField } from './cardfield.js';
import { POMPOM, FLOSS } from './flowercards.js';
import { LOLLY, CANE, CLOUD } from './sweetcards.js';
import { E, P as PP, piece, ink } from './cut.js';
import { tree, hedge, cottage, garland, ladder, painting } from './biscuit-cards.js';
import { sugarRun } from './sugar.js';
import { lemonadeBear } from './lemonade.js';
import { hopscotch } from './hopscotch.js';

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
// the palette, a step up
const H_PAL = 0.12;
// the areas (the set's measure): the square's middle, the quarters', the cake's
const SQ = [-6, 15],
  // on it the folding cake, the bear beside it, the party table on its other side
  FOLD = [-6, 14.6],
  BEAR = [-1.9, 14.0],
  TABLE = [-12, 12.2], // (left of the way to the bakery's door)
  // the candy floss cart, and where the alpacas are loaded with sugar: the sacks, and their trough
  CART = [-21.2, 16.9],
  SACKS = [-25.0, 20.6],
  TROUGH = [-26.05, 19.2],
  // after the party: the maypole and the honey bear's lemonade stand, behind the hopscotch
  POLE = [7.6, 9.0],
  STAND = [3.4, 10.7],
  // the gumball machine, at the bath's north-east shoulder: its balls roll out towards the bath, and it stands out of the
  // hopscotch's picture
  GUM = [30, 45],
  // the painting corner
  PAL = [17.4, 9.8];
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
    ground(blob(SQ[0], SQ[1], 7.0, 5.3, 801, 64, 0.02), 0.012, '#f3c99a');
    ground(blob(SQ[0], SQ[1], 6.7, 5.05, 801, 64, 0.02), 0.022, '#fff0cc');
    // the band's floor in the bay, a biscuit iced round its rim as the square's: the drums, their mat and the parrot
    ground(blob(DRUMS[0] - 0.35, DRUMS[1] + 1.1, 3.3, 2.65, 804, 56, 0.02), 0.012, '#d9b8ec');
    ground(blob(DRUMS[0] - 0.35, DRUMS[1] + 1.1, 3.05, 2.42, 804, 56, 0.02), 0.018, '#fff0cc');
    // the alpacas' ground, white with spilled sugar, the floss cart's biscuit, and the painting corner's yellow
    ground(blob(SACKS[0] - 0.05, SACKS[1] - 1.8, 1.55, 2.35, 806, 48, 0.04), 0.012, '#fbf4ee');
    ground(blob(CART[0], CART[1] + 0.3, 2.3, 1.35, 808, 48, 0.02), 0.012, '#f3c99a');
    ground(blob(CART[0], CART[1] + 0.3, 2.1, 1.17, 808, 48, 0.02), 0.022, '#fff0cc');
    ground(blob(PAL[0] + 0.1, PAL[1] - 0.2, 4.15, 2.4, 807, 56, 0.03), 0.012, '#fbe3ae');
    // the gumball bath's mint lawn, by the doors
    ground(doily(BATH[0], BATH[1] - 1.3, 3.5), 0.014, '#fffaf0');
    crust(S, raspberry[0], raspberry[1], 2.1, 1.32);
    gumHouse(S, BATH[0], H_GRASS, BATH[1] - 3.2);
    S.solid({ x: BATH[0], z: BATH[1] - 3.2, r: 1.2 });
    // the folding cake (foldcake.js): its top is a floor while it stands tall
    let mamaFilm = null;
    const cake = foldingCake(S, FOLD[0], FOLD[1], BEAR, () => mamaFilm),
      table = partyTable(S, TABLE[0], TABLE[1]),
      mood = sweetMood(S, cake.bear);
    // the palette in the sweets quarter, a step up, where she paints with three colours (paperworks.js)
    const PALETTE = palette(PAL[0], PAL[1], 3.6, 1.9);
    S.floor(H_PAL, PALETTE);
    // (the palette's floor before the land's: a set's floors count in the order they are made)
    S.floor(H_GRASS, GRASS);
    S.floor(H_GRASS, SAND, 0.22);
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
      const front = put(cottage(size, roof, wall), x, 0, z + 0.62);
      const w = size * 0.8,
        b = new THREE.Mesh(new THREE.BoxGeometry(w, size * 0.42, 1.2), paper(body));
      b.position.set(x, size * 0.21, z);
      b.castShadow = true;
      root.add(b);
      S.wall(x, z, w / 2 + 0.05, 0.72);
      return front;
    };
    // (the bears' bakery: a tap, she goes to its door and in, to the sweets' road, sweetroad.js)
    const bakery = house(-10.9, 7.6, 3.5, '#e36277', '#ed9d59', '#d98a52');
    let atWorks = false;
    const toWorks = () => {
      if (S.playing() || atWorks) return;
      const [dx, dz] = S.at([-10.9, 9.35]);
      S.walkThen(
        dx,
        dz,
        () => {
          if (atWorks) return;
          atWorks = true;
          S.girl.view = 'back';
          S.sfx.hop();
          openWorks({
            kid: S.girl.kid,
            wear: S.closet.worn(),
            look: S.looks.of(),
            tint: mood.tint(),
            done(made, ate) {
              atWorks = false;
              S.girl.view = 'front';
              table.bring(made, [-10.9, 0.5, 8.6]);
              mood.take(ate);
            }
          });
        },
        0.45
      );
    };
    S.tap(bakery, toWorks, 'snoepwerk');
    house(-1.1, 7.6, 3.2, '#58afac', '#f6cf8f', '#e2b36e');
    // bunting from house to house, only just hung: the ladder still leans against the east house, by its end
    {
      const g = put(garland(), SQ[0] - 0.35, 1.8, 8.75);
      g.scale.set(0.78, 0.9, 1);
      g.rotation.z = -0.1;
      const l = put(ladder(), -2.95, 0, 8.85);
      l.rotation.set(-0.16, 0, -0.27);
    }
    // the kick scooter waits on the open lawn by the doors, where there is room to ride
    const scooter = kickScooter(S, -8.55, 25.1, H_GRASS);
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
            H_GRASS + 0.026,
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
            icing.position.set(x, H_GRASS + 0.034, z);
            steps.add(icing);
            chimes.push({ wx, wz, y: H_GRASS, note, near: false });
          }
        }
      }
      return out;
    };
    const DOORS = [
        [-6, 27.2],
        [-6.3, 24.4],
        [-6, 21.4]
      ],
      WEST = [
        [-10.9, 19.4],
        [-14.4, 19.7],
        [-17.6, 17.4],
        [-18.3, 13.6],
        [-18.8, 11.0]
      ],
      EAST = [
        [-1.0, 19.4],
        [3, 20.6],
        [7.6, 19.2],
        [11.4, 15.6],
        [13.0, 11.6]
      ],
      // (between the houses, to the fruit tree)
      NORTH = [
        [-5.8, 9.4],
        [-6, 7.6]
      ];
    lane(DOORS, 1.15, 20);
    lane(WEST, 1.15, 0);
    lane(EAST, 1.15, 40);
    lane(NORTH, 1.2, 80);
    S.glue(steps);

    /* what keeps the places apart: candy-floss trees at the bends and behind the houses. Tall cut-paper trees as at the doors
       (biscuit-cards.js), each solid at its foot */
    const TINTS = ['#ffaabd', '#93d1c2', '#ffb4b3', '#b799d0', '#efa77e', '#9ed8c8'];
    const R = rng(805);
    // (each shakes when tapped, wobble.js)
    const shaker = wobbles(S);
    const tall = (x, z, size, k) => {
      const o = put(tree(size, TINTS[k % TINTS.length]), x, H_GRASS, z);
      shaker.add(o, ...S.at([x, z]), { top: size * 0.8, cols: [TINTS[k % TINTS.length], '#fff0f6', '#f2c65c'] });
      S.solid({ x, z, r: 0.22 });
    };
    [
      // (behind the two houses)
      [-12.6, 4.4],
      [-9.9, 3.2],
      [-2.0, 3.4],
      [0.6, 4.6],
      // (at the bends, between the square and its neighbours)
      [-14.2, 8.6],
      [-15.3, 6.4],
      [4.4, 5.6],
      [11.2, 7.0]
    ].forEach(([x, z], i) => tall(x, z, 4.2 + R() * 1.8, i));
    // gumdrops where she would disappear behind the houses: from their outer corners to the sea, and round behind the fruit tree
    // between them (close enough together that she cannot slip between two: 0.8 apart she could)
    const drop = (x, z, v) => {
      flora.add('gumdrop', x, H_GRASS, z, { v, scale: 0.85 + R() * 0.4 });
      S.solid({ x, z, r: 0.2 });
    };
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
        [-12.9, 7.4],
        [-13.4, 4.8],
        [-13.2, 1.5]
      ],
      3
    );
    fence(
      [
        [-9.2, 7.0],
        [-8.5, 5.4],
        [-7.0, 4.4],
        [-5.0, 4.4],
        [-3.4, 5.4],
        [-2.6, 7.0]
      ],
      5
    );
    fence(
      [
        [0.4, 7.4],
        [1.4, 4.8],
        [1.6, 1.7]
      ],
      7
    );
    // low hedges along the backs of the two houses, and either side of the stair
    for (const [x, z, s, pink] of [
      [-13.6, 8.5, 1.6, true],
      [1.3, 9.0, 1.5, false]
    ]) {
      const o = put(hedge(s, pink), x, 0, z);
      shaker.add(o, ...S.at([x, z]), { top: s * 0.6, bush: true });
      S.solid({ x, z, r: 0.3 });
    }

    const { girl, sfx } = S;
    /* ---------------- the candy floss corner ---------------- */
    const folk = {
      suikerspin: candyFloss(S, CART[0], CART[1]),
      // (the alpacas carry the sugar, sugar.js; between two errands one stands at the trough, the other beside it)
      alpaca: alpaca(
        S,
        [
          [TROUGH[0] + 0.05, TROUGH[1] - 1.1],
          [TROUGH[0] + 0.2, TROUGH[1] - 1.4]
        ],
        'alpaca',
        hairdos(S)
      ),
      alpaca2: alpaca(
        S,
        [
          [TROUGH[0] + 1.3, TROUGH[1] - 0.6],
          [TROUGH[0] + 1.2, TROUGH[1] - 0.3]
        ],
        'alpaca2',
        bubbleGum(S)
      )
    };
    const sugar = sugarRun(S, {
      sacks: SACKS,
      bin: TROUGH,
      cart: [CART[0] - 1.55, CART[1] + 0.35],
      alpacas: [folk.alpaca, folk.alpaca2],
      lady: folk.suikerspin
    });
    /* ---------------- only after the party: the children round their maypole, the honey bear at the lemonade stand ---------- */
    const later = (() => {
      const g = new THREE.Group(),
        solids = [],
        walls = [];
      g.userData.live = true;
      root.add(g);
      // (what they build goes into one group, and is only solid while it is there)
      const T = Object.create(S, {
        root: { value: g },
        solid: {
          value: o => {
            solids.push([o, o.x, o.z, o.r]);
            return S.solid(o);
          }
        },
        wall: {
          value: (...a) => {
            const w = S.wall(...a);
            walls.push([w, w[2], w[3]]);
            return w;
          }
        }
      });
      const kids = children(T, POLE[0], POLE[1], 1.35, H_GRASS),
        lemonade = lemonadeBear(T, STAND[0], STAND[1], biscuits, () => !!S.gear.sawMama);
      let is = null;
      return {
        kids,
        lemonade,
        step(e) {
          const now = !!S.gear.sawMama;
          if (now !== is) {
            is = now;
            g.visible = now;
            for (const [o, x, z, r] of solids) o.move(x, z, now ? r : 0);
            for (const [w, hx, hz] of walls) [w[2], w[3]] = now ? [hx, hz] : [-9, -9];
            for (const f of S.myFigures()) if (f.name === 'kind' || f.name === 'kind2') f.g.visible = now;
          }
          lemonade.step(e);
          if (now) kids.step(e);
        }
      };
    })();
    // the gumball machine by the bath: a turn of its crank, and a gumball rolls out (gumball.js)
    const gumMachine = gumballs(S, GUM[0], H_GRASS, GUM[1]);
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
    // the palette, a step up, where she paints with three colours (paperworks.js)
    root.add(slab(PALETTE, H_PAL, 0.12, paper('#e8c99a'), paper('#c9a274')));
    const pots = paperWorks(
      S,
      PAL,
      H_PAL,
      [
        { x: PAL[0] - 2.4, z: PAL[1] - 1.0, r: 0.38, col: '#e98f8f' },
        { x: PAL[0] - 2.9, z: PAL[1], r: 0.38, col: '#f2d86b' },
        { x: PAL[0] - 2.4, z: PAL[1] + 1.0, r: 0.38, col: '#8fc3e0' }
      ],
      { x: PAL[0] + 2.75, z: PAL[1] - 0.7, r: 0.32 },
      [TABLE[0] - 0.98, 0.62, TABLE[1] + 0.14]
    );
    // (the patch of marshmallows is a hopscotch since 2026-12-23, Oscar: "maybe we can have hopscotch somewhere else. i think
    // candy island would be a great fit"; on a lilac floor of its own, as the band's and the seesaw's)
    ground(blob(6.4, 14.55, 3.75, 1.85, 809, 56, 0.02), 0.012, '#d9b8ec');
    ground(blob(6.4, 14.55, 3.55, 1.68, 809, 56, 0.02), 0.018, '#eee0f8');
    const hink = hopscotch(S, 4.4, 14.95, [3.45, 14.95], [10.0, 13.6]);

    // the fruit tree, between the two houses under the bunting
    const fruitTree = rainbowTree(S, -6, H_GRASS, 5.9);
    const live = {
      flamingo: flamingo(S, raspberry[0] - 0.56, raspberry[1] - 0.75),
      flamingo2: flamingo(S, raspberry[0] + 0.98, raspberry[1] + 0.73, 'flamingo2', 'neck'),
      papegaai: parrot(S, PERCH[0], PERCH[1], PERCH[2])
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
      roof(-10.9, 7.6, 3.5, 48, 128),
      roof(-10.9, 7.6, 3.5, 100, 84),
      roof(-10.9, 7.6, 3.5, 256, 40),
      roof(-10.9, 7.6, 3.5, 238, 92),
      roof(-1.1, 7.6, 3.2, 48, 128),
      roof(-1.1, 7.6, 3.2, 104, 80)
    ];
    const lambs = marshLambs(S, [
      [
        [-26.2, 9.6],
        [-27.0, 8.2],
        [-25.6, 7.6]
      ],
      [
        [-16.3, 11.0],
        [-16.9, 9.9],
        [-15.9, 9.5]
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
        'baaislak',
        sugarTrail(S)
      ),
      suikervogels: sugarBirds(S, PERCH_BIRDS, 3),
      lollyslak: lollySnail(
        S,
        [
          [-17.6, 23.0],
          [-15.8, 23.4],
          [-16.8, 24.0]
        ],
        'lollyslak',
        atHome(S)
      ),
      spekschaap1: lambs[0],
      spekschaap2: lambs[1],
      vlinder1: butterfly(S, -11.6, 14.6, 'snoepvlinder1', '#f7a8c8', '#fff0a6'),
      vlinder2: butterfly(S, -4.0, 4.6, 'snoepvlinder2', '#9ed9cf', '#f4a6c4'),
      vlinder3: butterfly(S, 9.4, 11.6, 'snoepvlinder3', '#c9b6f0', '#ffd28a'),
      vlinder4: butterfly(S, -20.4, 18.6, 'snoepvlinder4', '#ffb4b3', '#c6ead8')
    });
    // the balloon wood, on the open ground by the sea (cloudwood.js)
    const wood = cloudWood(S, {
      mid: [-20.5, 8.6],
      rx: 6,
      rz: 5,
      trees: [[-23.2, 6.7, '#f8c6d8', '#fff0f5']],
      clouds: [[-19.2, 2.9, 7.6, 1.15]],
      lambAt: [-21.4, 10.0],
      table: [TABLE[0] - 1.08, 1.2, TABLE[1] - 0.1]
    });
    wood.also([
      [S.uni, WEIGHT.uni],
      [live.lollyslak.f, WEIGHT.slak],
      [lambs[0], WEIGHT.lam],
      [lambs[1], WEIGHT.lam],
      [cake.bear, WEIGHT.beer]
    ]);
    const drumKit = drums(S, DRUMS[0], H_GRASS, DRUMS[1], live.papegaai);
    const thief = oarThief(S, live.papegaai, drumKit, PERCH);
    live.flamingo.pair(live.flamingo2);
    live.flamingo2.pair(live.flamingo);
    live.flamingo2.f.face = -1;
    const stepCandy = candySteps(S, [live.flamingo.f, live.flamingo2.f]);
    live.flamingo.splash = stepCandy.fall;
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
    for (const [x, z, s] of [
      [-11.4, 2.4, 0.9],
      [6.6, 4.4, 1]
    ])
      flora.add('cloud', x, H_GRASS, z, { scale: s });
    // a row of candy canes behind the flamingos' pond, with a gap in it: there stands the man who hides, being one
    // (his spot, the world's measure: `WATCH` in paper.js, the gap at [14.1, 16.2])
    for (const [x, z] of [
      [12.95, 16.3],
      [14.1, 16.2],
      [16.4, 16.2],
      [17.55, 16.35]
    ])
      flora.add('cane', x, H_GRASS, z, { v: 0, scale: 0.8, flip: false });

    // the named places (the tests and the place shots go by them)
    const PLACES = {
      start: [BR.x1 + 1.2, BMZ],
      west: [BR.x0 + 2, BMZ],
      drums: [DRUMS[0] - 1.6, DRUMS[1] + 1.4],
      biscuit: [-6, 30],
      bow: [-27.4, 35.4],
      square: [SQ[0] - 1.6, SQ[1] + 2.2],
      bear: [BEAR[0] - 1.6, BEAR[1] + 1.2],
      table: [TABLE[0] + 1.9, TABLE[1] + 0.62],
      lawn: [SQ[0], 23.6],
      shop: [-2.4, 9.6],
      westbend: [-18.2, 18.6],
      cloudwood: [-19.6, 9.8],
      children: [POLE[0] + 1.0, POLE[1] + 2.2],
      eastbend: [8.2, 16.6],
      pond: [raspberry[0] - 1.8, raspberry[1] + 1.0],
      bath: [BATH[0] - 2.6, BATH[1]],
      gumball: [GUM[0] - 0.4, GUM[1] + 1.6],
      candyfloss: [CART[0], CART[1] + 1.4],
      lemonade: [STAND[0] - 1.0, STAND[1] + 1.1],
      paint: [PAL[0] - 4.0, PAL[1] + 0.2],
      alpacas: [SACKS[0] + 1.4, SACKS[1] - 2.2],
      tree: [-6, 7.6]
    };
    const grass = meadow(S, 0, () => null, 662, 0, undefined, bunch);
    flora.build();
    mamaFilm = mamaFlies(S, () => true, cake, table);

    return {
      start: [BR.x1 + 1.2, BMZ],
      uni: [BR.x1 + 1.0, BMZ + 0.75],
      // (and the town's own animals, carried and stacked as the others are, Oscar 2026-12-19: "cant stack new animals on each
      // other or my head": the marshmallow lambs, both lollipop snails and the sugar birds, of the roofs and of the bay)
      pets: [
        ...[live.flamingo, live.flamingo2, folk.alpaca, folk.alpaca2].map(c => c.f),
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
        biscuits.step(e);
        hink.step(e);
        cake.step(e);
        table.step(e);
        mood.step(e.dt);
        wood.step(e);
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
        later.step(e);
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
        for (const q of [...Object.values(live), ...Object.values(folk)]) if (!q.f?.perched) q.step(e);
      },
      toys: {
        koek: biscuits,
        step: scooter,
        vouwtaart: cake,
        snoepwerk: { state: () => ({ open: atWorks, ...mood.state() }) },
        feesttafel: table,
        wolkenbos: wood,
        mamavlucht: mamaFilm,
        opkomst: { state: () => ({ risen, rising: rising >= 0, rises }), rise: () => S.shared.island.rise() },
        ...live,
        ...folk,
        trommels: drumKit,
        papegaairiem: thief,
        boom: fruitTree,
        regenboog: biscuits.entry,
        verf: pots,
        kauwgom: gumMachine,
        suiker: sugar,
        hinkelen: hink,
        kinderen: later.kids,
        limonade: later.lemonade,
        bos: bunch,
        bloemen: flora,
        bomen: shaker,
        gras: grass
      },
      // (every area's camera stands still while she is well inside the picture, and follows her once she comes within reach of
      //  its near edge or its sides: there is always ground beyond her to tap the way on, Oscar 2026-12-18)
      shots: [
        ...biscuits.shots,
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
        // A, the square: still and low, looking north: the cake in the middle, the bear on its right, the table on its left, the
        // houses behind. The star on the cake stays in the picture when it shoots up
        {
          name: 'plein',
          // (and in under the bunting to the fruit tree)
          zone: [-13.4, 1.0, 1.4, 28.3],
          ax: SQ[0],
          az: SQ[1] + 0.4,
          fx: 0.25,
          fz: 0.45,
          lag: 0.6,
          span: 13,
          tall: 9,
          rise: 0.32,
          riseTall: 0.36,
          ly: 1.0,
          fy: 1,
          near: -1.15,
          side: SIDE,
          dof: 0.5,
          range: 4.5
        },
        // the cloud wood: wide and low, a little up into the trees; when she hangs from her balloons it goes up with her
        {
          name: 'wolkenbos',
          zone: [-31, 1.0, -13.4, 12.8],
          ax: -21.2,
          az: 9.2,
          fx: 0.45,
          fz: 0.9,
          lag: 0.8,
          span: 13,
          tall: 9,
          rise: 0.3,
          riseTall: 0.36,
          ly: 1.6,
          fy: 1,
          near: NEAR,
          side: SIDE,
          dof: 0.5,
          range: 4
        },
        // B, the candy floss corner
        {
          name: 'westbocht',
          zone: [-31, 12.8, -13.4, 28.3],
          ax: -21.4,
          az: 17.6,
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
        // C, the hopscotch, and the maypole behind it later on (two zones, one picture: by the way to the paper works it ends
        // sooner, or the way on lay under the buttons, out of a finger's reach)
        ...[
          [1.4, 1.0, 12.4, 21.0],
          [12.4, 13.6, 19.4, 21.0]
        ].map(zone => ({
          name: 'oostbocht',
          zone,
          ax: 7.4,
          az: 14.6,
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
        // the gumball bath by the doors: near and from above, over the biscuit wall, which would hide the balls from further off
        {
          name: 'ballenbad',
          zone: [1.4, 21.0, 17.4, 28.3],
          ax: 10.6,
          az: 24.6,
          fx: 0.4,
          fz: 0.15,
          lag: 0.7,
          span: 12.4,
          tall: 7.5,
          rise: 0.33,
          ly: 1.5,
          riseTall: 0.6,
          fy: 1,
          near: 3.2,
          side: SIDE,
          dof: 0.4,
          range: 4
        },
        // the painting corner: from higher up while she is on the palette, so the whole sheet lies in the picture (Oscar,
        // 2026-12-01: "the normal camera angle is kinda shitty for this")
        {
          name: 'palet',
          zone: [12.4, 4.0, 24, 13.6],
          // (lets go at once on the way out: held on longer, she stood at the picture's edge without ground before her to tap)
          pad: 0,
          ax: PAL[0],
          az: PAL[1] - 0.3,
          fx: 0.4,
          fz: 0.2,
          lag: 0.8,
          span: 9.4,
          tall: 7.5,
          rise: 0.62,
          riseTall: 0.7,
          dof: 0.3,
          range: 4
        },
        { name: 'regenboog', span: 11.6, tall: 8, fy: 1, ly: 0.48, rise: 0.48, riseTall: 0.32 }
      ],
      spots: {
        scooter: [-8.55, H_GRASS + 0.4, 25.1],
        vouwtaart: [FOLD[0], 0.8, FOLD[1]],
        gombeer: [BEAR[0], 1.6, BEAR[1]],
        kauwgomautomaat: gumMachine.spots.kauwgomautomaat,
        regenboog: [-25.2, 1.97, 33.6]
      },
      places: PLACES
    };
  }
};
