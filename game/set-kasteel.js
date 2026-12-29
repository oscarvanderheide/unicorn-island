// The Sleeping Castle: the castle's island, east of the meadow, reached only on the winged unicorn (docs/islands/kasteel.md
// and kasteel-plan.md; the land itself is castleland.js). It is one adventure from the shore up to the keep, and each part
// hides the next:
//   the valley     where she comes down: the baby dragon, the mill on its stream, the old arch
//   the gardens    the swans' lake with its picnic island
//   the maze       up between hedges to the stairs
//   the court      the first sight of the whole castle: fountain, lion, moat; the fair in the east wing, the dragon's
//                  waterworks in the west one; two ramps back down
//   the castle     over the drawbridge: waterfall, stables, the great door
// The camera looks north all over the island; everything high stands north of where she walks.
import { THREE, rng, paper, slab, card, blob, circlePts, inPoly, edgeDist, whiteEdge, grassMap, grassBump } from './kit.js';
import { way, ground } from './paths.js';
import { meadow, bouquet, fountain } from './props.js';
import { castle } from './castle.js';
import { draaimolen } from './draaimolen.js';
import { rozendoolhof, mazePlants, WITROOS } from './rozendoolhof.js';
import { zwanenmeer, lakePlants, RIET, WILG } from './zwanenmeer.js';
import { drakenmolen, MILL_STAGE } from './drakenmolen.js';
import { stallen } from './stallen.js';
import { waterval } from './waterval.js';
import { warmebron, bronPlants, BLAD } from './warmebron.js';
import { gearworks } from './gearworks.js';
import { waterworks } from './waterworks.js';
import { ophaalbrug } from './ophaalbrug.js';
import { leeuw } from './leeuw.js';
import { musician } from './folk.js';
import { roseKeeper } from './castle-jokes.js';
import { PEOPLE2, PROPS2 } from './people2.js';
import { KK, BACK } from './lands.js';
import { roseHedge, goldBall } from './flora.js';
import { toymaker } from './toymaker.js';
import { cardField } from './cardfield.js';
import { leafPiles } from './leafpile.js';
import { BUD } from './sweetcards.js';
import { ROSE, CYPRESS, TOPIARY } from './flowercards.js';
import { sisters } from './kasteelzus.js';
import { wildGrass, byEdge, CASTLE } from './wildgrass.js';
import { castleLand, castleStage, castleMist, mayLand, mayStand, rect, STONE } from './castleland.js';

const { L, M, C } = KK,
  // the castle's own size, and where it stands
  CK = 1.45,
  CX = 2,
  CZ = -30;

export default {
  name: 'kasteel',
  build(S) {
    const root = S.root,
      stage = castleStage(S),
      [OX, OZ] = S.at([0, 0]);
    /* the floors over water: planks over the mill's stream, the little stone bridge behind the arch, the moon bridge to the
       picnic island (the boat goes under it) and the island itself, the hump of the north path over the grotto, the
       drawbridge (there only when it is down) */
    const moon = (x, z) => {
        const u = Math.max(0, Math.min(1, (z - 4) / 4.4));
        return L + 1.3 * (1 - (2 * u - 1) ** 2);
      },
      hump = x => {
        const u = Math.max(0, Math.min(1, (x - 10.3) / 4.6));
        return L + 0.85 * Math.sin(u * Math.PI) ** 1.4;
      };
    // what else stands higher than she flies (peaks.js): the keep and its high tower, the two buildings before it, the great blooms
    // by the springs and the little dome in the valley. (The hills say so themselves: castleland.js)
    for (const [x0, z0, x1, z1, h] of [
      [-5.3, -33.4, 9.3, -28.4, 10],
      [2.8, -33.4, 5.7, -30.4, 11.8],
      [-11.9, -27.4, -6.9, -23.8, 9.7],
      [13.2, -28.3, 18, -25.5, 8.7],
      [-23.8, -7.4, -21, -6.6, 7.5],
      [-10.4, 6.1, -9.4, 6.9, 5.6]
    ])
      S.peak(rect(x0, z0, x1, z1), h);
    const land = castleLand(S, {
      bridges: [
        { h: 0.09, pts: rect(-18.9, 9.4, -15.9, 10.6) },
        { h: L + 0.05, pts: rect(-10.6, 3.7, -9.2, 5.45) },
        { h: L, pts: rect(6.2, 4, 7.6, 8.4), fn: moon },
        { h: L, pts: blob(6.9, 9.4, 2.2, 1.25, 811, 30, 0.04) },
        { h: L, pts: rect(10.3, 1.5, 14.9, 4), fn: hump },
        { h: C, pts: rect(0.95, -22.4, 3.05, -19.1), off: true },
        { h: 0.1, pts: rect(...MILL_STAGE) }
      ]
    });
    const { box, P } = land,
      [, , , , , bridgeFloor] = land.bridges;

    /* ---------------- ways: raked gravel between kerbs ---------------- */
    let layer = 0;
    const gravel = []; // (every way and round, for the high grass that keeps off them)
    const GRAVEL_HEX = ground('gravel').color.getHexString(),
      layOn =
        h =>
        (pts, c, y = h) => {
          const up = 0.015 + (layer++ % 60) * 0.0015,
            m = typeof c === 'string' ? P(c) : c;
          root.add(slab(pts, y + up, up, m, m.color && m.color.getHexString() === GRAVEL_HEX ? m : whiteEdge));
          gravel.push(pts);
          return pts;
        },
      walk = (h, line, w, seed) => way(root, layOn(h), line, w, seed, 'gravel', h, 0),
      round = (h, cx, cz, rx, rz, seed) => layOn(h)(blob(cx, cz, rx, rz, seed, 44, 0.015), ground('gravel'));
    // the valley: from the landing over the planks, and past the mill, up to the arch
    walk(
      0,
      [
        [-20.4, 9.2],
        [-19.6, 9.9],
        [-18.9, 10]
      ],
      0.9,
      731
    );
    walk(
      0,
      [
        [-15.9, 10],
        [-13.6, 10],
        [-11.2, 9.2],
        [-9.9, 8],
        [-9.9, 7.1]
      ],
      0.9,
      732
    );
    // the gardens: from the arch over the little bridge, along the lake's north side to the foot of the eastern ramp
    walk(
      L,
      [
        [-9.9, 3.7],
        [-9.2, 2.9],
        [-7, 2.8],
        [-2, 2.9],
        [3, 2.8],
        [8, 3.1],
        [10.3, 2.8]
      ],
      1,
      734
    );
    walk(
      L,
      [
        [14.9, 2.8],
        [15, 2.4],
        [15, 1.9]
      ],
      1,
      735
    );
    walk(
      L,
      [
        [-9, 2.9],
        [-9, 1.9]
      ],
      1,
      736
    );
    // the court: the stairs' head, the round with the fountain, on to the bridge; out to both wings and the ramps
    const FZ = -15;
    walk(
      C,
      [
        [2, -12],
        [2, -13]
      ],
      1.7,
      740
    );
    walk(
      C,
      [
        [2, -17],
        [2, -19.2]
      ],
      1.7,
      741
    );
    walk(
      C,
      [
        [-0.6, FZ],
        [-9.4, FZ],
        [-14.6, -14.6]
      ],
      1.2,
      742
    );
    walk(
      C,
      [
        [4.6, FZ],
        [13.4, FZ],
        [18.2, -14.6],
        [20.6, -14.9],
        [21.5, -16.1]
      ],
      1.2,
      743
    );
    walk(
      C,
      [
        [-9, FZ + 0.6],
        [-9, -10.6]
      ],
      1,
      744
    );
    walk(
      C,
      [
        [15, FZ + 0.4],
        [15, -10.6]
      ],
      1,
      745
    );
    round(C, 2, FZ, 2.8, 2.2, 746);
    // the fair's own ground: from the toymaker's wall to the carousel
    round(C, 20.6, -12.9, 5.3, 2.7, 751);
    // to the stables and to the waterfall
    walk(
      C,
      [
        [4.8, -25],
        [7.6, -24.5],
        [10.7, -24.9]
      ],
      1,
      749
    );
    walk(
      C,
      [
        [-0.8, -25],
        [-3.4, -24.7],
        [-5.9, -23.7]
      ],
      1,
      750
    );
    // the inner court, from the bridge to the door
    walk(
      C,
      [
        [2, -22.3],
        [2, -24.6],
        [2, CZ + 1.5 * CK]
      ],
      1.8,
      747
    );
    round(C, 2, -25.2, 3, 1.5, 748);

    /* ---------------- plants: cut-paper cards that turn to the camera ---------------- */
    const flora = cardField(
        S,
        {
          rose: ROSE,
          cypress: CYPRESS,
          topiary: TOPIARY,
          bud: BUD,
          riet: RIET,
          wilg: WILG,
          witroos: WITROOS,
          blad: BLAD
        },
        () => bunch,
        { sway: ['riet', 'wilg'], part: { kinds: ['riet'], r: 3.4 } }
      ),
      topiary = (x, z, y, kind) => {
        flora.add('topiary', x, y, z, { v: { ball: 0, two: 1, cone: 2 }[kind], flip: false });
        S.solid({ x, z, r: 0.2 });
      },
      cypress = (x, z, y, h) => {
        flora.add('cypress', x, y, z, { v: Math.round(h * 10) % 2, scale: (h + 0.35) / 2.7 });
        S.solid({ x, z, r: 0.2 });
      },
      roses = (list, y, red) => {
        for (const [x, z] of list) flora.add('rose', x, y + 0.02, z, { v: red ? 1 : 0, scale: 0.95 });
      },
      HEDGE = P('#5f8665'),
      HEDGE2 = P('#6f9670');
    /** a tall clipped hedge along x or z, `h` high: nobody sees or walks through it */
    const hedge = (x0, z0, x1, z1, y, h = 1.35, w = 0.7) => {
      const W = Math.abs(x1 - x0) + w,
        D = Math.abs(z1 - z0) + w,
        cx = (x0 + x1) / 2,
        cz = (z0 + z1) / 2;
      box(W, h, D, HEDGE, cx, y, cz);
      box(W - 0.12, 0.08, D - 0.12, HEDGE2, cx, y + h, cz);
      return S.wall(cx, cz, W / 2, D / 2);
    };

    /* ---------------- the valley ---------------- */
    // planks over the stream
    for (let i = 0; i < 9; i++) box(0.3, 0.07, 1.2, i % 2 ? '#c9a878' : '#bd9a6a', -18.72 + i * 0.33, 0.02, 10);
    // cypresses against the rock at the back, a pair by the arch: tall at the back, nothing in front
    for (const [x, z, h] of [
      [-22.3, 5.2, 2.6],
      [-21.2, 4.7, 3.1],
      [-20.1, 4.9, 2.7],
      [-7.4, 7.3, 2.5]
    ])
      cypress(x, z, 0, h);
    // the landing: wild roses round it, open to the way
    const LAND = [-21.2, 9];
    roses(
      Array.from({ length: 13 }, (_, k) => (k / 13) * 6.283)
        .filter(a => !(Math.cos(a) > 0.3 && Math.sin(a) > -0.2 && Math.sin(a) < 0.97))
        .map(a => [LAND[0] + 0.1 + Math.cos(a) * 1.6, LAND[1] + Math.sin(a) * 1.25]),
      0
    );
    // the garden wall with the old arch in it: from the falls' ledge to the corner, the way through at x = -9.9
    const WZ = 6.15;
    box(0.55, 1.5, 0.5, STONE.side, -11.05, L, WZ);
    box(2.3, 1.05, 0.42, STONE.side, -7.75, L, WZ);
    box(2.4, 0.14, 0.56, STONE.cope, -7.75, L + 1.05, WZ);
    S.wall(-11.05, WZ, 0.3, 0.3);
    S.wall(-7.75, WZ, 1.2, 0.26);
    const archGate = arch(S, box, -9.9, L, WZ);
    // (its wall a little wider than it is: a drawing of her standing close is as broad as her arms)
    hedge(-6.5, 5.5, -6.5, 13.4, L, 1.2)[2] = 0.72;

    /* ---------------- the gardens ---------------- */
    // the little stone bridge behind the arch, the moon bridge, the hump over the grotto
    for (const s of [-1, 1]) box(0.14, 0.3, 1.7, STONE.cope, -9.9 + s * 0.68, L, 4.58);
    box(1.3, 0.1, 1.7, '#e6dccd', -9.9, L - 0.06, 4.58);
    planks(root, moon, 6.9, 4, 8.4);
    root.add(slab(blob(6.9, 9.4, 2.35, 1.4, 811, 30, 0.04), L, 0.45, land.TURF, P(STONE.rock)));
    for (let i = 0; i < 12; i++) {
      const x = 10.3 + (i + 0.5) * (4.6 / 12),
        h = hump(x),
        // (over the grotto only its deck: under it the lake runs into the dark)
        over = x > 11.7 && x < 13.5,
        d = over ? 0.14 : h - L + 0.12;
      box(4.6 / 12 + 0.02, d, 2.5, i % 2 ? '#e2d7c8' : '#dacdbd', x, h + 0.06 - d, 2.75);
      box(4.6 / 12 + 0.02, 0.26, 0.16, STONE.cope, x, h + 0.02, 3.98);
    }
    // the grotto: dark stone inside, a round of blocks about its mouth
    box(1.7, 1.08, 0.1, '#5e5560', 12.6, 0, 1.96);
    for (const s of [-1, 1]) box(0.1, 1.1, 2.0, '#6d636e', 12.6 + s * 0.92, 0, 2.95);
    {
      const arc = (rx, ry, n) =>
          Array.from({ length: n + 1 }, (_, i) => [Math.cos((Math.PI * i) / n) * rx, Math.sin((Math.PI * i) / n) * ry]),
        ring = [
          [1.12, -0.6],
          ...arc(1.12, 0.78, 12),
          [-1.12, -0.6],
          [-0.86, -0.6],
          ...arc(0.86, 0.52, 12).reverse(),
          [0.86, -0.6]
        ],
        m = card(ring, 0.22, paper('#d8cbba'), whiteEdge);
      m.position.set(12.6, L + 0.14, 4.06);
      root.add(m);
    }
    // (its two parapets, and the maze's hedge behind it)
    S.wall(12.6, 3.98, 2.3, 0.1);
    // (its willows, reeds, boat and birds: zwanenmeer.js)
    lakePlants(flora);
    for (const [x, z, h] of [
      [-5.6, 12.4, 2.6],
      [-4.2, 13.2, 2.2],
      [16.8, 11.2, 2.4],
      [17.6, 9.6, 2.7]
    ])
      cypress(x, z, L, h);

    /* ---------------- the maze's outer hedges ---------------- */
    // (low along the front: behind it runs the long way through the maze)
    hedge(-7.65, 0.9, 7.2, 0.9, M, 0.6);
    hedge(10.4, 0.9, 13.65, 0.9, M, 0.6);
    hedge(-7.65, 0.9, -7.65, -7.0, M);
    hedge(13.65, 0.9, 13.65, -7.0, M);
    hedge(-7.65, -7.05, 0.2, -7.05, M);
    hedge(3.8, -7.05, 13.65, -7.05, M);
    // (back to the stairs' cheeks on both sides: behind these tall hedges nobody would see her any more)
    hedge(-0.1, -7.05, -0.1, -8.2, M, 1.35, 0.5);
    hedge(4.1, -7.05, 4.1, -8.2, M, 1.35, 0.5);
    // the peacock's checkerboard lawn (the hedges, the turning planters and who lives there: rozendoolhof.js)
    const LAWN2 = paper('#78ad52', { map: grassMap, bump: grassBump });
    for (let a = 0; a < 4; a++)
      for (let b = 0; b < 5; b++)
        if ((a + b) % 2)
          root.add(
            slab(rect(3.9 + a * 0.75, -5.6 + b * 0.75, 4.65 + a * 0.75, -4.85 + b * 0.75), M + 0.03, 0.02, LAWN2, LAWN2)
          );
    mazePlants(flora);

    /* ---------------- the court ---------------- */
    // (beside the middle, not in it: on the way to the bridge nothing may stand between her and the camera. The fountain on
    //  one side, the stone lion on the other, close to the bridge and big; the ball on its pedestal well away from him)
    const FOUNT = fountain(S, -2.8, C, -15.6),
      ball = goldBall(S, -7.4, C, -14.6);
    S.solid({ x: -2.8, z: -15.6, r: 0.9 });
    // a low rose hedge along the drop to the maze, open at the stairs' head and the ramps
    roseHedge(S, -7.6, -11, 0.3, -11, C, 760, flora);
    roseHedge(S, 3.7, -11, 13.6, -11, C, 761, flora);
    // (a pair of clipped cones at the stairs' head, where the hedge ends)
    topiary(-0.3, -11.9, C, 'cone');
    topiary(4.3, -11.9, C, 'cone');
    // the bank of the moat: a kerb she cannot step over (the drop does that), roses in box against it
    for (const [x0, x1] of [
      [-9.4, 0.4],
      [3.6, 13.4]
    ])
      box(x1 - x0, 0.07, 0.24, STONE.cope, (x0 + x1) / 2, C, -19.2);

    /* ---------------- the wings ---------------- */
    const turn = draaimolen(S, {
      x: 19.6,
      y: C,
      z: -7.6,
      dragon: () => (valley.draak.state().friend ? valley.draak : null)
    });
    for (const [x, z, h] of [
      [25.9, -15.2, 2.7],
      [26.2, -13.8, 3.1],
      [-22.4, -17.6, 3.2],
      [-23.3, -16.6, 2.7]
    ])
      cypress(x, z, C, h);

    /* ---------------- the drawbridge and the castle ---------------- */
    const burg = castle(S, CX, C, CZ, 'kasteelzaal', CK);
    S.shared.keepAt = [...S.at([CX, CZ - 0.25 * CK]), C + 4.1 * CK];
    // (the floor at the top of the tall round tower: where mama lands, mamafly.js)
    S.shared.towerTop = [...S.at([CX + 1.55 * CK, CZ - 1.35 * CK]), C + 5.66 * CK];
    // (for the wisps of mist in the view from up there)
    S.shared.castleAir = { root, at: S.at([0, 0]) };
    // the west wing's warm springs (warmebron.js)
    const BRON = { x: -17, y: C, z: -7.4 };
    bronPlants(flora, BRON);
    const WERK = [21.7, -17.6],
      WATER = [-17, -17.6],
      bridge = ophaalbrug(S, {
        box,
        stage,
        floor: bridgeFloor,
        // (where each chain comes out of its wing: high out of the waterworks' rock, and low round the workshop's back, under the
        // picture of the stables)
        west: [WATER[0] + 4.05, C + 2.7, -18.2],
        east: [WERK[0] - 3.2, C + 1.3, -18.7]
      });
    for (const s of [-1, 1]) {
      roseHedge(S, CX + s * 2.4, -27, CX + s * 5.6, -27, C, 764 + s, flora);
      topiary(CX + s * 1.9, -24.2, C, 'two');
      for (const [dx, z, h] of [
        [7.5, -29.6, 3.4],
        [8.4, -28.8, 2.9]
      ])
        cypress(CX + s * dx, z, C, h);
    }

    /* ---------------- who lives here ---------------- */
    const valley = drakenmolen(S, { box, stage, archGate }),
      lake = zwanenmeer(S, { box, root }),
      bron = warmebron(S, { ...BRON, dragon: () => valley.draak, lamp: 5 }),
      maze = rozendoolhof(S, { box, root, stage, HEDGE, HEDGE2, lawn: LAWN2 }),
      bunch = bouquet(S),
      live = {
        draakje: valley.draak,
        pauw: maze.pauw,
        trompetter: musician(S, 'trompetter', PEOPLE2.trompetter, PROPS2.noot2, -2.4, -23.4, {
          sound: () => S.sfx.song('ode', 'trumpet'),
          play: [0, 1],
          rest: 2,
          end: 3,
          from: [0.68, 1.2],
          loop: 3.8,
          guests: () => [live.pauw, live.draakje]
        }),
        rozen: roseKeeper(S, 13.2, -12.4, 11.95, -12.45),
        zwanen: lake.big
      },
      // at the way in to the fair, beside his wall and never before it: the machine is looked at from the south
      maker = toymaker(S, 16.5, -12.5);
    /* ---------------- the lion, the two mechanisms, the herald over the water ---------------- */
    const heraut = herald(S, live.trompetter, stage, bridge, burg),
      // (the moat's singing swan is answered by him)
      hears = bridge.hears(heraut.answer),
      lion = leeuw(S, {
        x: 6.6,
        y: C,
        z: -17.2,
        stage,
        bridge,
        ball: valley.ball,
        dragon: valley.draak,
        onBridge: k => heraut.cheer(k)
      }),
      werk = gearworks(S, {
        x: WERK[0],
        y: C,
        z: WERK[1],
        done: () => stage.is.oost(),
        onDone: () => stage.earn('oost')
      }),
      water = waterworks(S, {
        x: WATER[0],
        y: C,
        z: WATER[1],
        done: () => stage.is.west(),
        onDone: () => stage.earn('west'),
        dragon: () => valley.draak
      }),
      // (the two of them: each does one chain)
      samen = sisters(S, {
        stage,
        bridge,
        machines: {
          oost: Object.assign(werk, { stand: S.at([WERK[0] + 2.35, WERK[1] + 1.35]), face: -1 }),
          west: Object.assign(water, { stand: S.at([WATER[0] + 1.75, WATER[1] + 1.5]), face: 1 })
        },
        wing: () => {
          const x = S.girl.x - OX;
          return x > 14.2 ? 'oost' : x < -8.6 ? 'west' : null;
        },
        lion: S.at([6.6, -17.2]),
        foot: S.at([2, -9.6]),
        hall: () => S.coins.had('kk-koning')
      });
    // the far bank: the royal stables on one side of the door, the waterfall on the other
    const stal = stallen(S, { x: 15.2, y: C, z: -26, lamp: 4 }),
      val = waterval(S, { x: -9, y: C, z: -22.2, moat: KK.MOAT });
    flora.build();
    const grass = meadow(S, 0, () => null, 762, 0, undefined, bunch),
      groundAt = (x, z) => S.heightAt(...S.at([x, z])) ?? 0,
      onLawn = (x, z) => S.heightAt(...S.at([x, z])) !== null,
      PETAL = [0, 1, 2, 3, 4, 5, 6, 7].map(k => {
        const a = (k / 8) * Math.PI * 2;
        return [Math.cos(a) * 0.05 * (1 + 0.25 * Math.cos(a)), Math.sin(a) * 0.038];
      }),
      petals = leafPiles(S, [[LAND[0] + 0.1, LAND[1] + 0.1, 40, 0.95]], groundAt, onLawn, {
        shape: PETAL,
        cols: ['#f4a6c4', '#f7c1d4', '#e98fb0', '#fbd9e4']
      });
    for (const [x, z] of [
      [-12.4, 12],
      [7.6, 9.9],
      [-6.6, -5.9],
      [9.4, -12.3]
    ])
      S.coinAt(x, z);

    // high grass at the wild edges (wildgrass.js, CASTLE), that swings aside for whoever walks through: off the ways and the
    // stepping stones, clear of the drops and the water, and low round the coin in the mill's meadow
    const TERRACES = [
        [land.COURT, C],
        [land.MAZE, M],
        [land.GARDEN, L],
        [land.RIM, 0]
      ],
      terrace = (x, z) => TERRACES.find(([p]) => inPoly(p, x, z)),
      highGrass = wildGrass(S, CASTLE, {
        ok: (x, z) => {
          const on = terrace(x, z);
          if (!on || land.feet.some(p => inPoly(p, x, z) && edgeDist(p, x, z) > 0.3)) return 0;
          if ([land.STREAM, land.LAKE, land.MOAT].some(p => inPoly(p, x, z) || edgeDist(p, x, z) < 0.45)) return 0;
          if (gravel.some(p => inPoly(p, x, z) || edgeDist(p, x, z) < 0.3)) return 0;
          if ([[-15.05, -13.3], [-15.65, -12.4], [-16.65, -10.9]].some(([a, b]) => Math.hypot(a - x, b - z) < 0.75)) return 0;
          if (S.solids.some(q => Math.hypot(q.x - x, q.z - z) < (q.r || 0.2) + 0.12)) return 0;
          return Math.min(1, 0.3 + Math.max(0, Math.hypot(x + 12.4, z - 12) - 0.3) * 0.9) * byEdge(edgeDist(on[0], x, z));
        },
        ground: (x, z) => terrace(x, z)?.[1] ?? 0,
        figs: () => [valley.draak.f].filter(Boolean),
        hues: ['#427029', '#588738', '#5f8f3d', '#87af58'],
        fine: true,
        apart: 0.27,
        // (lilac, as the mountains are)
        daisies: ['#cdb9ea', '#f0c96a']
      });

    /* ---------------- the order of things: gates, mist, landing ---------------- */
    const mist = castleMist(S, stage, land.RIM),
      rampW = S.wall(-9, 1.4, 1.25, 0.46),
      rampE = S.wall(15, 1.4, 1.25, 0.46),
      wickets = [wicket(S, box, -9, L, 1.95), wicket(S, box, 15, L, 1.95)],
      open = w => (w[2] = w[3] = -1);
    S.shared.openGround = { ...(S.shared.openGround || {}), kasteel: (wx, wz) => mayStand(stage)(wx - OX, wz - OZ) };
    const order = {
      state: () => ({
        level: stage.level(),
        mist: mist.state(),
        ...bridge.state(),
        swans: bridge.swans(),
        gate: archGate.state()
      }),
      /** (a look at this island by itself, and the tests: every gate open) */
      openGate: () => stage.earn('brug'),
      earn: n => stage.earn(n),
      step(e) {
        const { girl } = S,
          x = girl.x - OX,
          z = girl.z - OZ,
          here = S.where() === 'kasteel' && !S.flying();
        // up out of the maze by the stairs: the court is reached
        if (here && !stage.is.hof() && z < -11.4 && z > -19 && x > -1 && x < 5) stage.earn('hof');
        // (out of the castle's door she comes with the bridge down, whatever her save says)
        if (here && !stage.is.brug() && z < -23) stage.earn('brug');
        archGate.want(stage.is.boog());
        if (stage.is.hof()) {
          open(rampW);
          open(rampE);
        }
        for (const w of wickets) w.want(stage.is.hof());
        for (const q of [archGate, ...wickets, bridge]) q.step(e);
        // the stairs out of the maze: from close above her, looking down between the hedges, to low behind her, looking up:
        // only towers and sky stand over the last steps. On the court the picture draws back, and there is the whole castle
        if (here && !S.playing() && x > 0.7 && x < 3.3 && z < -7.0 && z > -12.4) {
          const k = Math.max(0, Math.min(1, (-8.8 - z) / 1.4)),
            q = k * k * (3 - 2 * k),
            mix = (a, b) => a + (b - a) * q;
          S.lens({
            ax: OX + 2,
            fx: 0.4,
            az: OZ - 12.4,
            fz: 1,
            span: mix(10.5, 8),
            tall: mix(7, 6.6),
            rise: mix(0.52, -0.09),
            riseTall: mix(0.65, 0.05),
            ly: mix(0, 1.5),
            min: 4,
            dof: mix(0.9, 0.12),
            range: mix(2, 12)
          });
        }
        // (until the bridge is down the court's picture is the castle's: closer, the far bank's stables out of it)
        if (here && !S.playing() && !stage.is.brug() && inHof(x, z))
          S.lens({ span: 15.5, tall: 11, ax: OX + 1, ly: 2.35 });
        mist.step(e);
      }
    };

    const V = (name, zone, o) => ({ name, zone, ...o }),
      HOF = [
        [-10.2, -22.6, 3.7, -10.6],
        [9.8, -22.6, 15.9, -10.6],
        [3.7, -13.8, 9.8, -10.6]
      ],
      BOOG = {
        ax: -9.9,
        fx: 0.4,
        az: 7.6,
        fz: 0.5,
        span: 13,
        tall: 7.5,
        rise: 0.2,
        ly: 1.35,
        pad: 0.5
      },
      inHof = (x, z) => HOF.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1) && z < -12.4;
    return {
      comes: 'level',
      start: LAND,
      uni: [-22.2, 9.5],
      pets: [live.pauw.f],
      shadow: { follow: 20 },
      back: BACK,
      sky: 3,
      beyond: 22,
      mayLand: mayLand(stage),
      mayStand: mayStand(stage),
      step(e) {
        order.step(e);
        valley.step(e);
        bron.step(e);
        lake.step(e);
        maze.step(e);
        stal.step(e);
        val.step(e);
        werk.step(e);
        maker.step(e);
        water.step(e);
        samen.step(e);
        lion.step(e);
        heraut.step(e);
        for (const q of [burg, turn, FOUNT, ball, bunch, flora, grass, highGrass, petals]) q.step(e);
        // (the dragon goes with his valley's story: drakenmolen.js)
        for (const q of Object.values(live))
          if (q !== live.draakje && q !== live.zwanen && q !== live.pauw && !q.f?.perched) q.step(e);
      },
      toys: {
        orde: order,
        ...live,
        drakenmolen: valley.molen,
        draakbal: valley.ball,
        molenbootje: valley.boot,
        zwaanboot: lake.boot,
        ...maze.toys,
        haasje: maze.haas,
        rozenblaadjes: petals,
        kasteel: burg,
        leeuw: lion,
        samen,
        heraut,
        werkplaats: werk,
        speelgoedmaker: maker,
        waterwerk: water,
        warmebron: bron,
        stallen: stal,
        waterval: val,
        draaimolen: turn,
        bal: ball,
        bos: bunch,
        gras: grass,
        bloemen: flora
      },
      shots: [
        // the mill: the dragon, his ball in the tub, the wheel and she herself in one picture, on both sides of the stream
        ...[
          [-19.5, 5, -17.6, 9.1],
          // (over the water behind the wheel too: the camera looks ahead of where she walks)
          [-17.2, 5, -11.3, 11.4]
        ].map(zone =>
          V('molen', zone, {
            ax: -15.2,
            fx: 0.1,
            az: 7.4,
            fz: 0.12,
            span: 11.4,
            tall: 7.2,
            rise: 0.2,
            riseTall: 0.32,
            ly: 0.95,
            dof: 0.5,
            range: 3,
            pad: 0.4
          })
        ),
        // the valley: low behind the landing's roses, the stream in front, the dragon by the tub to the right
        V('landing', [-26, 3, -17.2, 15], {
          ax: -19.9,
          fx: 0.12,
          az: 7.9,
          fz: 0.2,
          span: 10,
          tall: 7.4,
          rise: 0.2,
          ly: 0.3,
          pad: 0.3
        }),
        // (seen through the arch, also from the first steps behind it: from over the wall it was mostly the arch's own top)
        V('boog', [-11.3, 6.3, -6.6, 11], BOOG),
        // (before the mill only from well down in the grass: the way past the wheel keeps the mill's own picture)
        ...[
          [-17.2, 11.4, -11.3, 15],
          [-11.3, 9.6, -6.6, 15]
        ].map(zone => V('weide', zone, { ax: -12, fx: 0.4, fz: 0.6, span: 15, tall: 8.5, rise: 0.27, pad: 0.5 })),
        // the lake, wide, its water in front of her
        V('boog', [-11.4, 1.3, -8.6, 6.3], BOOG),
        V('meer', [-8.6, 1.3, 4.6, 5], {
          ax: 0,
          fx: 0.4,
          az: 6.4,
          fz: 0.25,
          span: 17,
          tall: 9.5,
          rise: 0.34,
          ly: 0.2,
          pad: 0.6
        }),
        V('picknick', [4.6, 4, 9.6, 11.4], { ax: 6.9, fx: 0.4, fz: 0.5, span: 14, tall: 8.5, rise: 0.36, pad: 0.4 }),
        V('grot', [4.6, 1.3, 16, 5], {
          ax: 11.2,
          fx: 0.35,
          az: 5.2,
          fz: 0.25,
          span: 15.5,
          tall: 9,
          rise: 0.34,
          pad: 0.4
        }),
        // the stairs: from close behind her to the whole castle over the last steps (order: `lens`, castle's reveal)
        V('trap', [0.7, -12.4, 3.3, -7.0], { ax: 2, fx: 0.4, fz: 1, span: 11, tall: 7, rise: 0.5, pad: 0.2 }),
        // (low, between the hedges: a bit lost. The picture goes up high whenever a hedge turns, rozendoolhof.js)
        V('doolhof', [-8, -7.4, 14, 1.4], { fx: 1, fz: 0.9, span: 9.2, tall: 6.6, rise: 0.47, riseTall: 0.6, ly: 0.3, pad: 0.2 }),
        // the two ramps down
        V('hellingwest', [-10, -10.6, -8, 1.3], { fx: 0.8, ax: -9, fz: 1, span: 12, tall: 7.5, rise: 0.44 }),
        V('hellingoost', [14, -10.6, 16, 1.3], { fx: 0.8, ax: 15, fz: 1, span: 12, tall: 7.5, rise: 0.44 }),
        // before the castle's door: low, looking up
        ...stal.shots,
        ...val.shots,
        // over the bridge the picture comes close and low: now the castle stands over her. (Two of them, so that the lion on
        // the near bank is never between: the door, and the way to the stables)
        // (by the trumpeter, west of the bridge's posts, a little higher: the chain's wheel hid her)
        V('poortwest', [-2.9, -36, 0.1, -22.6], {
          ax: -0.6,
          fx: 0.4,
          az: -25,
          fz: 0.4,
          span: 10.8,
          tall: 8.5,
          rise: 0.13,
          riseTall: 0.22,
          ly: 1.6,
          fy: 1,
          dof: 0.12,
          range: 12,
          pad: 0.25
        }),
        V('poort', [0.1, -36, 5.6, -22.6], {
          ax: 1,
          fx: 0.5,
          az: -25,
          fz: 0.4,
          // (low, from just above the bridge, looking up: the towers go up out of the picture's middle into the sky)
          span: 10.8,
          tall: 8.5,
          rise: -0.1,
          riseTall: 0.02,
          ly: 1.7,
          fy: 1,
          dof: 0.12,
          range: 12,
          pad: 0.3
        }),
        V('stalpad', [5.6, -36, 10.8, -22.6], {
          ax: 10.4,
          fx: 0.3,
          az: -25,
          fz: 0.4,
          span: 10.6,
          tall: 8.5,
          rise: 0.1,
          riseTall: 0.18,
          ly: 2.9,
          dof: 0.12,
          range: 12,
          pad: 0.3
        }),
        // the east wing: the carousel first, the workshop's lit front behind it; then close before the workshop. (The way
        // between the two goes past the carousel's side, and from before the workshop she is seen over its roof)
        V('oost', [15.9, -10.3, 27, -4.2], {
          ax: 19.6,
          fx: 0.35,
          az: -8.4,
          fz: 0.4,
          span: 13.5,
          tall: 9,
          rise: 0.2,
          ly: 1.3,
          dof: 0.3,
          range: 8,
          pad: 0.4
        }),
        V('werkplaats', [15.9, -19.3, 27, -10.3], {
          ax: 20.6,
          fx: 0.6,
          az: -12.4,
          fz: 0.7,
          span: 10,
          tall: 7.5,
          rise: 0.58,
          ly: 1.75,
          pad: 0.4
        }),
        // the west wing: before the waterworks' rock, and the warm terrace south of it
        V('waterwerk', [-25, -19.3, -10.2, -13], {
          ax: -16.8,
          fx: 0.42,
          az: -16.4,
          fz: 0.3,
          span: 11.6,
          tall: 8,
          rise: 0.17,
          ly: 1.5,
          pad: 0.4
        }),
        V('bron', [-25, -13, -10.2, -4.2], {
          ax: -17.5,
          fx: 0.3,
          az: -7.6,
          fz: 0.25,
          span: 14.4,
          tall: 8.6,
          rise: 0.24,
          riseTall: 0.42,
          ly: 2.05,
          dof: 0.35,
          range: 4,
          pad: 0.5
        }),
        // the lion by the bridge: low, his whole size, both chains and the castle behind him
        V('leeuw', [3.7, -19.3, 9.8, -13.8], {
          ax: 4.7,
          fx: 0.3,
          az: -15.6,
          fz: 0.3,
          span: 14.5,
          tall: 9,
          rise: 0.15,
          riseTall: 0.26,
          ly: 1.9,
          dof: 0.12,
          range: 12,
          pad: 0.5
        }),
        // the court: the whole castle over the moat
        ...HOF.map((zone, i) =>
          V(i ? 'hof' + i : 'hof', zone, {
            ax: 2,
            fx: 0.4,
            az: -16,
            fz: 0.4,
            span: 21,
            tall: 13,
            rise: 0.21,
            ly: 2.7,
            dof: 0.12,
            range: 12,
            pad: 0.6
          })
        ),
        { name: 'kasteel', span: 15, tall: 8.5, rise: 0.32 }
      ],
      spots: {
        draaimolen: [19.6, C + 1.4, -7.6],
        raam0: [CX - 1.95 * CK, C + 1.56 * CK, CZ + 0.57 * CK],
        raam1: [CX + 1.95 * CK, C + 1.56 * CK, CZ + 0.57 * CK],
        raam2: [CX, C + 2.86 * CK, CZ + 0.52 * CK]
      },
      places: {
        start: LAND,
        far: [-22, 9.2],
        mill: [-12.2, 9.2],
        arch: [-9.9, 7.8],
        lobby: [-8.6, 3],
        lake: [-1, 3],
        picnic: [6.9, 9.6],
        grotto: [12.6, 2.8],
        ...maze.places,
        stairs: [2, -12.6],
        court: [2, -17.2],
        herald: [-0.6, -17.4],
        lion: [5.4, -15.2],
        west: [-16, -11],
        spring: [-15.9, -9.6],
        cave: [-21.2, -7.4],
        ...stal.places,
        ...val.places,
        werk: [WATER[0] - 0.8, WATER[1] + 2.8],
        werkplaats: [WERK[0], WERK[1] + 2],
        dragon: [-18.2, 7.6],
        carousel: [17.4, -4.7],
        fair: [20.6, -11.6],
        toymaker: [17.1, -11.7],
        inner: [2, -23.4],
        gate: [2, CZ + 2.1 * CK]
      }
    };
  }
};

/** the old arch: two piers and a round of stones, a grating of wood in it that rises. A lantern hangs over its middle */
function arch(S, box, x, y, z) {
  for (const s of [-1, 1]) {
    box(0.5, 1.9, 0.6, STONE.side, x + s * 1.05, y, z);
    box(0.6, 0.12, 0.7, STONE.cope, x + s * 1.05, y + 1.9, z);
    S.wall(x + s * 1.05, z, 0.26, 0.3);
  }
  // the round: seven stones
  for (let i = 0; i < 7; i++) {
    const a = Math.PI * (0.06 + (i / 6) * 0.88),
      m = box(0.44, 0.4, 0.5, i % 2 ? '#e2d7c8' : '#cfc2b2', x + Math.cos(a) * 1.02, 0, z);
    m.position.y = y + 2.0 + Math.sin(a) * 0.82;
    m.rotation.z = a - Math.PI / 2;
  }
  const g = new THREE.Group();
  g.userData.live = true;
  g.position.set(x, y, z);
  S.root.add(g);
  for (let i = 0; i < 6; i++) box(0.1, 2.2, 0.07, '#8d6a48', -0.68 + i * 0.272, 0.02, 0, 0, g);
  for (const h of [0.45, 1.1, 1.75]) box(1.6, 0.1, 0.09, '#a07c55', 0, h, 0, 0, g);
  S.glue(g);
  // the paper lantern on its top: eight folds of card, a ring at its foot, and the rope from it to the gate's top bar
  const L = new THREE.Group();
  L.userData.live = true;
  S.root.add(L);
  const glow = ['#e98f7a', '#f3dcc0'].map(
    c =>
      new THREE.MeshStandardMaterial({
        color: c,
        roughness: 0.9,
        flatShading: true,
        emissive: '#f2a04a',
        emissiveIntensity: 0
      })
  );
  for (let i = 0; i < 8; i++) {
    const m = new THREE.Mesh(
      new THREE.LatheGeometry(
        [
          [0.17, 0],
          [0.36, 0.26],
          [0.4, 0.5],
          [0.3, 0.76],
          [0.1, 0.88]
        ].map(p => new THREE.Vector2(...p)),
        1,
        (i * Math.PI) / 4,
        Math.PI / 4
      ),
      glow[i % 2]
    );
    m.castShadow = true;
    L.add(m);
  }
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.06, 8), paper('#8d6a48'));
  L.add(foot);
  const rope = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1, 0.045), paper('#a98a62'));
  rope.userData.live = true;
  S.root.add(rope);
  const lamp = S.lamp(0, '#ffb765', 7, 1.6),
    REST = y + 2.52;
  let lit = 0,
    litGoal = 0,
    time = 0;
  const w = S.wall(x, z, 0.85, 0.22);
  let up = -1,
    goal = 0,
    tug = 0;
  // a tap on the gate or the lantern: she goes there and gives it a shake. The bars are heavy, the lantern sags cold on its
  // rope over them
  const [OX, OZ] = S.at([0, 0]),
    shake = () => {
      if (S.playing()) return;
      S.walkThen(
        x + OX,
        z + OZ + 1.15,
        () => {
          tug = 1;
          S.sfx.thud();
        },
        0.8
      );
    };
  S.tap(g, shake);
  S.tap(L, shake);
  return {
    g,
    state: () => +up.toFixed(2),
    lantern: () => [L.position.x, L.position.y, L.position.z],
    light: () => (litGoal = 1),
    want: v => (goal = v ? 1 : 0),
    step({ dt }) {
      if (up < 0) {
        up = goal;
        if (up) lit = litGoal = 1;
      }
      // (slowly: it is a paper lantern that lifts it)
      up += Math.sign(goal - up) * Math.min(Math.abs(goal - up), dt / 3.6);
      const e = up * up * (3 - 2 * up);
      tug *= Math.exp(-dt * 2.6);
      const jolt = Math.abs(Math.sin(time * 13)) * 0.09 * tug * (1 - e);
      g.position.y = y + e * 2.15 + jolt;
      g.scale.y = 1 - e * 0.78;
      w[2] = up > 0.8 ? -1 : 0.85;
      time += dt;
      lit += (litGoal - lit) * Math.min(1, dt * 2.2);
      for (const m of glow) m.emissiveIntensity = lit * (0.62 + Math.sin(time * 5.3) * 0.05);
      const sway = Math.sin(time * 0.9) * 0.07 * e + Math.sin(time * 13) * 0.06 * tug;
      L.position.set(x + sway, REST + e * 1.75 - jolt * 0.6 + Math.sin(time * 1.4) * 0.05 * e, z + 0.36);
      L.rotation.z = -sway * 0.6;
      // (the rope from its foot to the gate's top)
      const y0 = y + e * 2.15 + 2.02 * (1 - e * 0.78),
        y1 = L.position.y;
      rope.position.set(x + sway / 2, (y0 + y1) / 2, z + 0.34);
      rope.scale.y = Math.max(0.05, y1 - y0);
      rope.rotation.z = -Math.atan2(sway, y1 - y0);
      if (lamp.position.set) {
        const [wx, wz] = S.at([L.position.x, L.position.z]);
        lamp.position.set(wx, L.position.y + 0.3, wz + 0.4);
        lamp.intensity = lit * (0.6 + S.eve() * 1.6);
      }
    }
  };
}
/** a low garden gate of two leaves: shut from below until she has come round from above */
function wicket(S, box, x, y, z) {
  const leaves = [-1, 1].map(s => {
    const g = new THREE.Group();
    g.userData.live = true;
    g.position.set(x + s * 0.8, y, z);
    S.root.add(g);
    for (let i = 0; i < 4; i++) box(0.09, 0.8 + (i % 2) * 0.1, 0.05, '#f0e6d6', -s * (0.1 + i * 0.2), 0, 0, 0, g);
    for (const h of [0.2, 0.62]) box(0.78, 0.07, 0.06, '#e2d5c1', -s * 0.4, h, 0.01, 0, g);
    S.glue(g);
    return { g, s };
  });
  let k = -1,
    goal = 0;
  return {
    want: v => (goal = v ? 1 : 0),
    step({ dt }) {
      if (k < 0) k = goal;
      k += (goal - k) * Math.min(1, dt * 2.5);
      for (const q of leaves) q.g.rotation.y = -q.s * k * 1.7;
    }
  };
}
/** the moon bridge's planks and rails, along z from z0 to z1 at x */
function planks(root, h, x, z0, z1) {
  const n = 18,
    d = (z1 - z0) / n,
    mk = (w, hh, dd, c, px, py, pz, rx = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, dd), paper(c));
      m.position.set(px, py, pz);
      m.rotation.x = rx;
      m.castShadow = m.receiveShadow = true;
      root.add(m);
    };
  for (let i = 0; i < n; i++) {
    const z = z0 + (i + 0.5) * d,
      a = h(x, z - d / 2),
      b = h(x, z + d / 2),
      tilt = -Math.atan2(b - a, d),
      len = Math.hypot(d, b - a) + 0.02;
    mk(1.4, 0.07, len, i % 2 ? '#d98f86' : '#cf837b', x, (a + b) / 2 - 0.03, z, tilt);
    for (const s of [-1, 1]) {
      mk(0.07, 0.07, len, '#fbf5ea', x + s * 0.68, (a + b) / 2 + 0.5, z, tilt);
      if (i % 3 === 1) mk(0.07, 0.55, 0.07, '#f0e6d6', x + s * 0.68, (a + b) / 2 + 0.24, z);
    }
  }
}
/**
 * The trumpeter while the bridge is still up: he stands across the water, behind the low wall. A tap: a proud fanfare, a
 * dreadful creak, the bridge hardly stirs, something falls off it; he shakes his head and ducks. When the lion lets it down
 * he comes up again and blows as never before, and the shutters fly open. Over the bridge he is the musician he was.
 */
function herald(S, m, stage, bridge, burg) {
  const { f } = m,
    { sfx } = S,
    play = f.onTap,
    act = f.act,
    DUCK = 1.45;
  let t = -1,
    gags = 0,
    party = -1,
    toot = -1,
    y0 = null;
  f.onTap = () => {
    if (stage.is.brug()) return play();
    if (t >= 0) return;
    t = 0;
    gags++;
    sfx.song('fanfare', 'trumpet');
  };
  f.act = tick => {
    if (toot >= 0) f.setFrame(toot < 0.75 ? Math.floor(tick / 2) % 2 : 2);
    else if (party >= 0) f.setFrame(party < 3.4 || (party > 7.6 && party < 11) ? Math.floor(tick / 3) % 2 : 2);
    else if (t >= 0) f.setFrame(t < 2.2 ? Math.floor(tick / 3) % 2 : 2);
    else act(tick);
  };
  return {
    f: null,
    state: () => ({ gag: +t.toFixed(1), gags, party: +party.toFixed(1) }),
    /** the swan before him sang like a ship: one short note back, when he is there and not busy */
    answer() {
      if (t >= 0 || party >= 0 || !f.g.visible || S.playing() || m.state().mode) return false;
      toot = 0;
      sfx.toot();
      return true;
    },
    cheer(k) {
      if (k === 0) t = -1;
      if (k === 0) toot = -1;
      if (k === 0) party = 0;
      if (k === 0) f.hopV = 2.4;
      if (k === 1) burg.wins.forEach((w, i) => setTimeout(() => burg.open(i), i * 260));
      if (k === 2) sfx.song('fanfare', 'trumpet');
    },
    step({ dt }) {
      if (y0 === null) y0 = f.y || KK.C;
      // (he is one man: while he stands on the stage in the hall, and the king has yet to wake, he is not here)
      f.g.visible = !(S.gear.orkest && S.gear.orkest.blazer) || S.coins.had('kk-koning');
      if (toot >= 0 && (toot += dt) > 1.5) toot = -1;
      if (party >= 0) {
        const p0 = party;
        party += dt;
        if (p0 === 0) sfx.song('fanfare', 'trumpet');
        if (party > 12) party = -1;
      }
      if (t < 0) return;
      const t0 = t,
        at = s => t0 < s && t >= s;
      t += dt;
      if (at(2.3)) bridge.stir();
      // he looks round at it, shakes his head
      f.lean = t > 3.9 && t < 5.2 ? Math.sin((t - 3.9) * 9.6) * 0.07 : 0;
      if (at(4.4)) sfx.nope();
      // down behind the wall; after a while his hat, and then all of him
      const down =
          t < 5.3
            ? 0
            : t < 5.7
              ? (t - 5.3) / 0.4
              : t < 7.6
                ? 1
                : t < 8
                  ? 1 - (t - 7.6) * 0.8
                  : t < 9
                    ? 0.68
                    : 0.68 * (1 - Math.min(1, (t - 9) * 2.4)),
        k = down * down * (3 - 2 * down);
      f.floatY = f.y = y0 - k * DUCK;
      if (t > 9.6) {
        t = -1;
        f.floatY = undefined;
        f.y = y0;
        f.lean = 0;
      }
    }
  };
}
