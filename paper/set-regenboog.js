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
import { findSpots, inOval, plantAt, sprinkle } from './flora.js';
import { cardField } from './cardfield.js';
import { POMPOM, FLOSS } from './flowercards.js';

const H_GRASS = 0,
  DECK = -0.12,
  H_PAL = 0.12;
const PERCH = [-13.9, 2.3, 1.25],
  DRUMS = [-15.9, 2.1]; // (the parrot's perch, and its stone with the drums round it, by the jetty south of the path: parrotoar.js; a step and a half further in from the jetty, Oscar 2026-12-01: "the drums are also kinda close to the jetty")
const GUMMY = [9.6, 9.3]; // (the giant gummy bear and his lemonade: further in from the shore, Oscar 2026-12-01: "too close to the edge and the yellow patch is partly floating")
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
    const { SAND, GRASS, POND, bridge: BR } = regenboogLand();

    // the rainbow island's own look (Oscar: the islands felt alike): 'candy land', ground of candy-floss pink, a striped path, clouds resting on the ground, giant sweets
    const CANDY = paper('#f4d2de', { map: grassMap, bump: grassBump }),
      MINT = paper('#c6ead8', { map: grassMap, bump: grassBump });
    // no sand round it (Oscar, 2026-12-01: "i also dont think the candy island [needs] a coast line"): the candy ground reaches
    // the sea all round, as deep as the sand went. (GRASS, the old edge of the candy, is still what planting keeps inside)
    shore(S, [[SAND, H_GRASS, 0.87, CANDY]]);
    root.add(slab(POND, H_GRASS + 0.02, 0.02, P('pond'), whiteEdge));
    // no bridge from the beach any more (Oscar: the boat, as in the pixel game): a short jetty where the boat comes in (boat.js, set-strand.js)
    const J0 = BR.x1 - 2.2;
    let JE = J0;
    while (JE < BR.x1 && !inPoly(SAND, JE, BR.z0) && !inPoly(SAND, JE, BR.z1)) JE += 0.05;
    JE = Math.min(BR.x1, JE + 0.2); // (its planks end where the land begins: the land is no longer lower than them)
    for (let x = J0; x < JE - 0.1; x += 0.32)
      root.add(slab(rect(x, BR.z0 - 0.05, x + 0.28, BR.z1 + 0.05), DECK, 0.06, P('plank'), edgeMat));
    for (const x of [J0 + 0.15, JE - 0.35])
      for (const z of [BR.z0, BR.z1]) {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.6, 8), P('post'));
        m.castShadow = true;
        m.position.set(x, DECK - 0.6, z);
        root.add(m);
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
    S.floorBox(DECK, J0, BR.z0, JE - 0.2, BR.z1);
    S.floorBox(H_GRASS, JE - 0.25, BR.z0, JE + 0.5, BR.z1); // (from the planks straight onto the land: the land's floor keeps back from its edge)
    // the macaron hill in the east, with its stair and its long slide (macarons.js): its floors before the grass's, so they count
    const HILL = [16.0, 1.9],
      HILLBOX = [HILL[0] - 4, HILL[1] - 2.4, HILL[0] + 4, HILL[1] + 5],
      hill = macaronHill(S, HILL[0], HILL[1], H_GRASS);
    S.water(H_GRASS, POND);
    // the painting corner lies on a big wooden palette, a step up from the lawn, with its thumb hole (wonders.js paint, below)
    const PALETTE = palette(-3.2, 6.9, 5.0, 2.9),
      THUMB = blob(0.1, 8.1, 0.42, 0.3, 812, 18, 0.04);
    S.floor(H_PAL, PALETTE);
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
    const stepping = (line, seed, cols = ['path']) => {
      const R2 = rng(seed);
      line.forEach(([x, z], i) => {
        const st = slab(
          circlePts(0.2 + R2() * 0.06, seed + i, 14).map(([px, pz]) => [px * 1.25, pz]),
          H_GRASS + 0.025,
          0.025,
          paper(cols[i % cols.length]),
          whiteEdge
        );
        st.position.set(x, 0, z);
        st.rotation.y = R2() * 3;
        root.add(st);
        laid.push(blob(x, z, 0.3, 0.3, 1, 8, 0));
      });
    };
    {
      const way = [
        [BR.x1 - 0.3, 0],
        [-12.04, 0.42],
        [-8.68, -0.42],
        [-5.04, 0.28],
        [-1.96, 0.84]
      ];
      lay(ribbon(way, 0.95, 631), 'path');
      lay(ribbon(way, 0.62, 631), '#cbb9f0');
      lay(ribbon(way, 0.3, 631), '#bfe8d8');
    } // from the bridge to the middle: a path in stripes
    lay(blob(-0.28, 1.26, 2.6, 1.9, 632, 36, 0.06), 'path'); // the round place in the middle
    stepping(
      [
        [-0.42, -1.12],
        [-0.28, -2.24],
        [-0.14, -3.36]
      ],
      640,
      BANDS
    ); // up to the rainbow: stones in its colours
    stepping(
      [
        [2.66, 1.82],
        [4.06, 2.38],
        [5.46, 2.94]
      ],
      646,
      BANDS
    ); // to the pond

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
      flora = cardField(S, { pompom: POMPOM, floss: FLOSS }, bunch);
    S.shared.rainbow = bow; // (the voyage throws her onto its top: voyage.js, boat.js)
    const fruitTree = rainbowTree(S, 2.52, H_GRASS, 2.24); // the rainbow tree, in the island's open middle: a rainbow fruit to give away (wonders.js; she no longer grows from it)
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
        [7.56, 7.28],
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
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.25, 6), P('post'));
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
      [7.56, 7.28],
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
      ['stamps', 15.7, -3.6],
      ['xylophone', 7.8, -10.6]
    ];
    const games = Object.fromEntries(HOUSES.map(([kind, hx, hz]) => [kind, gameHouse(S, hx, hz, H_GRASS, kind)]));
    for (const [, hx, hz] of HOUSES) {
      lay(blob(hx, hz + 1.55, 0.75, 0.45, 700 + Math.round(hx), 18, 0.06), 'path');
    } // a little paved spot at each door

    /* ---------------- trees in six colours, at the back and the sides; flowers everywhere ---------------- */
    const keepOff = [
      HILLBOX,
      [-16, 5, -9.5, 10.5],
      [10.4, 5.6, 15.4, 9.6], // (where the children played, by the cake's slide: kept calm)
      [-3.2, 10.4, 0.8, 14], // (the children's lawn, round their maypole: south of the palette, out of its high shot)
      [-13.4, 1.6, -8.6, 4.6],
      [DRUMS[0] - 3.4, DRUMS[1] - 1.2, DRUMS[0] + 2.6, DRUMS[1] + 3.6], // (the drums, her mat and the parrot's perch)
      [10.8, -2.2, 13.6, 0.8],
      [-7.56, -7.28, 7.56, 10.64],
      [-13.72, -6.44, -6.44, 4.76],
      [BR.x1 - 1, -2.2, -7.6, 2.2],
      [3.64, 0.84, 13.16, 10.36],
      [-8.96, 2.8, 3.08, 10.36],
      ...HOUSES.map(([, hx, hz]) => [hx - 2.2, hz - 1.8, hx + 2.2, hz + 3.0])
    ];
    // planted, not scattered (PLAN.md): groves of candy-floss trees of one colour, at the back and the sides
    const R = rng(661),
      feet = [],
      treeOk = (x, z) =>
        inPoly(GRASS, x, z) &&
        edgeDist(GRASS, x, z) > 0.7 &&
        !inPoly(POND, x, z) &&
        edgeDist(POND, x, z) > 1 &&
        !keepOff.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) &&
        !laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.7) &&
        !S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 1.3);
    let n = 0;
    findSpots(
      R,
      10,
      3.6,
      R2 => [-15.4 + R2() * 30.8, -10.6 + R2() * 21],
      (x, z) => treeOk(x, z) && (z < 6 || Math.abs(x) > 12)
    ).forEach(
      // (none at the front, between the camera and the island, but at the far sides)
      ([gx, gz], k) => {
        const a0 = R() * 6.283,
          many = 2 + (k % 2),
          mine = [];
        for (let i = 0; i < many; i++) {
          const a = a0 + (i / many) * 6.283,
            x = gx + Math.cos(a) * (0.75 + R() * 0.3),
            z = gz + Math.sin(a) * (0.5 + R() * 0.25);
          if (
            !inPoly(GRASS, x, z) ||
            edgeDist(GRASS, x, z) < 0.6 ||
            mine.some(([px, pz]) => Math.hypot(px - x, pz - z) < 0.9) ||
            inPoly(POND, x, z) ||
            edgeDist(POND, x, z) < 1 ||
            keepOff.some(([x0, z0, x1, z1]) => x > x0 - 0.3 && x < x1 + 0.3 && z > z0 - 0.3 && z < z1 + 0.3)
          )
            continue;
          /* (every tree of a grove kept off the houses' doors and the places, not only its middle) */ mine.push([
            x,
            z
          ]);
          flora.add('floss', x, H_GRASS, z, { v: k % BANDS.length, scale: 0.85 + R() * 0.3 });
          S.solid({ x, z, r: 0.12 });
          feet.push([x, z]);
          n++;
        }
      }
    );
    const sweetSpot = R2 => {
      const x = -15.4 + R2() * 30.8,
        z = -10.6 + R2() * 21.2;
      if (
        !inPoly(GRASS, x, z) ||
        edgeDist(GRASS, x, z) < 0.3 ||
        inPoly(POND, x, z) ||
        edgeDist(POND, x, z) < 0.3 ||
        laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.22) ||
        S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.5)
      )
        return null;
      if (
        [
          HILLBOX,
          [-8.4, 3.8, 2.0, 10.0],
          [-12.32, -5.46, -7.28, -1.12],
          [GUMMY[0] - 3, GUMMY[1] - 2, GUMMY[0] + 3.9, GUMMY[1] + 2.3],
          ...HOUSES.map(([, hx, hz]) => [hx - 1.8, hz - 1.4, hx + 1.8, hz + 2.6])
        ].some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1)
      )
        return null; // (clear ground round the paint and the mushrooms)
      return [x, H_GRASS, z];
    };
    // pompom flowers in plots of one colour each, on a cut of greener grass; sprinkles in a ring round every tree and round the middle
    {
      const spotAt = (x, z) => {
          const v = [(x + 15.4) / 30.8, (z + 10.6) / 21.2];
          let i = 0;
          return sweetSpot(() => v[i++]);
        },
        okAt = (x, z) => !!spotAt(x, z),
        roomy = (x, z) =>
          okAt(x, z) &&
          okAt(x + 1.2, z) &&
          okAt(x - 1.2, z) &&
          okAt(x, z + 0.7) &&
          okAt(x, z - 0.7) &&
          !feet.some(([fx, fz]) => Math.hypot(fx - x, (fz - z) * 1.4) < 2.2); // (no tree standing in a plot)
      findSpots(R, 14, 3.9, R2 => [-15.4 + R2() * 30.8, -10.6 + R2() * 21.2], roomy).forEach(([cx, cz], k) => {
        const col = BANDS[k % BANDS.length],
          up = 0.012 + layer++ * 0.003;
        root.add(slab(blob(cx, cz, 1.6, 1.0, 680 + k, 24, 0.09), H_GRASS + up, up, MINT, MINT));
        for (const [x, z] of inOval(R, cx, cz, 1.25, 0.75, 14, 0.2, okAt))
          flora.add('pompom', x, H_GRASS + up, z, { v: BANDS.indexOf(col), scale: 0.8 + R() * 0.45 });
        laid.push(blob(cx, cz, 1.6, 1.0, 680 + k, 24, 0.09));
      }); // (once planted, the plot is kept clear: no cloud, cane or lolly in it)
      const ring = (cx, cz, rx, rz, m) => {
        const out = [];
        for (let i = 0; i < m; i++) {
          const a = (i / m) * 6.283 + R() * 0.3,
            x = cx + Math.cos(a) * rx * (0.9 + R() * 0.25),
            z = cz + Math.sin(a) * rz * (0.9 + R() * 0.25);
          if (inPoly(GRASS, x, z) && edgeDist(GRASS, x, z) > 0.3 && !laid.some(o => inPoly(o, x, z)))
            out.push([x, H_GRASS, z]);
        }
        return out;
      };
      plantAt(
        S,
        [...feet.flatMap(([x, z]) => ring(x, z, 0.75, 0.55, 11)), ...ring(-0.28, 1.26, 2.95, 2.2, 40)],
        664,
        sprinkle
      );
    }
    // little clouds resting on the ground, and giant sweets: swirl lollipops and striped candy canes, in groups at the back and the sides
    const sweetTex = (draw, w = 128, h = 128) => {
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const swirl = (a, b) =>
      sweetTex((g, w) => {
        g.fillStyle = a;
        g.fillRect(0, 0, w, w);
        g.strokeStyle = b;
        g.lineWidth = 9;
        g.beginPath();
        for (let i = 0; i < 160; i++) {
          const t = (i / 160) * 6.283 * 3.2,
            r = 4 + (i / 160) * 58;
          g.lineTo(64 + Math.cos(t) * r, 64 + Math.sin(t) * r);
        }
        g.stroke();
      });
    const stripes = (a, b) => {
      const t = sweetTex((g, w, h) => {
        g.fillStyle = a;
        g.fillRect(0, 0, w, h);
        g.fillStyle = b;
        for (let y = -h; y < h * 2; y += 32) {
          g.beginPath();
          g.moveTo(0, y);
          g.lineTo(w, y + 24);
          g.lineTo(w, y + 40);
          g.lineTo(0, y + 16);
          g.fill();
        }
      });
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(1, 3);
      return t;
    };
    const SWIRLS = [
      ['#f4a6c4', '#fbf5ea'],
      ['#bba6ea', '#fbf5ea'],
      ['#9ed9cf', '#fbf5ea'],
      ['#f2d86b', '#e98f8f']
    ].map(([a, b]) => new THREE.MeshStandardMaterial({ map: swirl(a, b), roughness: 0.9, side: THREE.DoubleSide }));
    const CANE = new THREE.MeshStandardMaterial({ map: stripes('#fbf5ea', '#e9636f'), roughness: 0.9 });
    const lolly = (x, z, r, k) => {
      const g = new THREE.Group();
      g.position.set(x, H_GRASS, z);
      root.add(g);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.3, 8), paper('#fbf5ea'));
      st.position.y = 0.65;
      st.castShadow = true;
      g.add(st);
      const back = card(circlePts(r + 0.05, 900 + k, 28), 0.04, whiteEdge);
      back.position.set(0, 1.3 + r * 0.85, -0.03);
      back.castShadow = true;
      g.add(back);
      const face = new THREE.Mesh(new THREE.CircleGeometry(r, 32), SWIRLS[k % SWIRLS.length]);
      face.position.set(0, 1.3 + r * 0.85, 0.005);
      g.add(face);
      S.solid({ x, z, r: 0.2 });
    };
    const cane = (x, z, k) => {
      const g = new THREE.Group();
      g.position.set(x, H_GRASS, z);
      g.rotation.y = k % 2 ? 0.4 : -0.3;
      root.add(g);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 12), CANE);
      st.position.y = 0.75;
      st.castShadow = true;
      g.add(st);
      const hook = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.08, 10, 16, Math.PI), CANE);
      hook.position.set(0.26, 1.5, 0);
      hook.castShadow = true;
      g.add(hook);
      S.solid({ x, z, r: 0.18 });
    };
    const cloud = (x, z, s) => {
      const g = new THREE.Group();
      g.position.set(x, H_GRASS, z);
      root.add(g);
      for (const [dx, dy, dz, r] of [
        [0, 0.22, 0, 0.5],
        [-0.5, 0.14, 0.05, 0.36],
        [0.48, 0.16, 0, 0.38],
        [0.1, 0.4, -0.05, 0.34]
      ]) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(r * s, 14, 10), paper('#fdfaf4'));
        m.scale.y = 0.62;
        m.position.set(dx * s, dy * s, dz * s);
        m.castShadow = m.receiveShadow = true;
        g.add(m);
      }
      S.solid({ x, z, r: 0.55 * s });
    };
    const free = (x, z, r = 0.8) =>
      inPoly(GRASS, x, z) &&
      edgeDist(GRASS, x, z) > r &&
      !inPoly(POND, x, z) &&
      edgeDist(POND, x, z) > 0.8 &&
      !laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < r) &&
      !S.solids.some(q => Math.hypot(q.x - x, q.z - z) < r + 0.3);
    let k = 0;
    for (const [x, z, s] of [
      [-14.28, -5.04, 1.1],
      [13.44, -7.28, 1.2],
      [-14.56, 7.56, 1.0],
      [13.86, 8.54, 0.9],
      [-3.64, -9.24, 0.8],
      [9.52, -8.96, 0.7]
    ])
      if (free(x, z, 0.9)) cloud(x, z, s);
    for (const [x, z, r] of [
      [-12.04, -7.84, 0.42],
      [-10.64, -8.68, 0.32],
      [11.2, -5.88, 0.46],
      [12.46, -4.76, 0.34],
      [-13.16, 5.32, 0.38],
      [10.92, 7.28, 0.4]
    ])
      if (free(x, z, 0.5)) lolly(x, z, r, k++);
    for (const [x, z] of [
      [-9.24, -8.96],
      [14.56, -5.04],
      [-11.48, 8.82],
      [13.9, 9.4]
    ])
      if (free(x, z, 0.5)) cane(x, z, k++);
    const grass = meadow(S, 0, sweetSpot, 662, 0, undefined, bunch);
    flora.build();
    // the giant lollipop the monkey sits on
    const monkeyPole = new THREE.Group();
    {
      const g = monkeyPole;
      g.position.set(12.2, H_GRASS, -0.6);
      root.add(g);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 1.7, 8), paper('#fbf5ea'));
      st.position.y = 0.85;
      st.castShadow = true;
      g.add(st);
      const back = card(circlePts(0.62, 990, 28), 0.05, whiteEdge);
      back.position.set(0, 2.2, -0.03);
      back.castShadow = true;
      g.add(back);
      const face = new THREE.Mesh(new THREE.CircleGeometry(0.57, 32), SWIRLS[2]);
      face.position.set(0, 2.2, 0.005);
      g.add(face);
      S.solid({ x: 12.2, z: -0.6, r: 0.22 });
    }
    folk.aapje = monkey(S, 12.2, -0.5, H_GRASS + 2.62);

    const gumMachine = gumballs(S, 0.85, H_GRASS, 0.1); // the gumball machine on the round place in the middle (Oscar: it felt empty): off the line to the rainbow, the gumballs roll out over the place (gumball.js)
    const gummy = gummyBear(S, GUMMY[0], H_GRASS, GUMMY[1]); // (between the pond's place and the children's: straight south of the pond it stood between the camera and her there)
    hill.screens(root.children, [[monkeyPole, folk.aapje.f]]); // (what may stand in the way of the camera that goes round the cake with her)
    const mamaFilm = mamaFlies(S, () => true, hill); // the first time on the risen island: mama flies over to the castle's tower, and the baby wants to fly too (mamafly.js)   // the giant gummy bear in his pond of lemonade, in the south-east (gummy.js); (not straight south of the painting corner: from the camera he stood in front of it)
    return {
      start: [BR.x1 + 1.2, 0],
      uni: [BR.x1 + 0.4, 0.6],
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
          min: 4
        },
        { name: 'boog', zone: [-6.72, -7.56, 6.72, -1.68], span: 17, tall: 10, rise: 0.3 }, // by the rainbow: far enough back to see the whole arch
        { name: 'regenboog', span: 15, tall: 8.5, rise: 0.32 }
      ],
      spots: {
        snoeppot: gummy.spots.snoeppot,
        kauwgomautomaat: gumMachine.spots.kauwgomautomaat,
        gombeerhoofd: gummy.spots.gombeerhoofd,
        regenboog: [2.55, 2.55, -5.04],
        paddenstoel: [-10.08, 0.6, -2.1]
      },
      places: {
        hill: [HILL[0] + 1.9, HILL[1] + 2.6],
        hilltop: [HILL[0] - 0.5, HILL[1]],
        start: [BR.x1 + 1.2, 0],
        middle: [-0.28, 1.68],
        drums: [DRUMS[0] - 1.6, DRUMS[1] + 1.4],
        tree: [2.52, 4.2],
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
        monkey: [12.2, 0.6],
        stamps: [15.7, -1.4],
        xylophone: [7.8, -8.4]
      }
    };
  }
};
