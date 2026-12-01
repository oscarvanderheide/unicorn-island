// The castle's island: east of the meadow's waterfall over a long bridge. Made for paper; a first pass (no inside yet).
//   the castle      at the back: three windows with shutters, and somebody behind each (a tap opens one)
//   the carousel    she and the unicorn ride it; pushing turns it, and it keeps turning
//   who lives here  the peacock on the lawn (its tail opens into a fan), the baby dragon asleep by its rock (smoke rings, then fireworks)
//   the garden    one plan mirrored on the gate's axis: a round court, avenues, two rose beds, clipped bushes in pairs
// The castle stands in the north, behind everything.
import {
  THREE,
  rng,
  paper,
  slab,
  blob,
  ribbon,
  circlePts,
  inPoly,
  edgeDist,
  edgeMat,
  whiteEdge,
  sandMap,
  sandBump,
  grassMap,
  grassBump
} from './kit.js';
import { way } from './paths.js';
import { shore, meadow, bouquet, flowerBed, pinwheel, fountain, bench, lantern, GROUND } from './props.js';
import { castle, carousel } from './castle.js';
import { peacock, dragon } from './critters2.js';
import { befriend } from './companion.js';
import { musician } from './folk.js';
import { PEOPLE2, PROPS2 } from './people2.js';
import { kasteelLand, BACK } from './lands.js';
import { roseHedge, pennant, goldBall } from './flora.js';
import { cardField } from './cardfield.js';
import { BUD } from './sweetcards.js';
import { ROSE, CYPRESS, TOPIARY } from './flowercards.js';

const H_SAND = -0.32,
  H_GRASS = 0,
  DECK = -0.12;
const COL = { plank: '#c9a878', post: '#8d6a48', path: '#f7f2e9', court: '#efe8dc', rock: '#bdb6c9', rock2: '#cbc5d6' };

export default {
  name: 'kasteel',
  build(S) {
    const root = S.root,
      P = c => paper(COL[c] || c);
    const rect = (x0, z0, x1, z1) => [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1]
    ];
    const roundRectPts = (cx, cz, w, d, r) => {
      const p = [];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 6.283,
          sx = Math.sign(Math.cos(a)) * (w / 2 - r) + Math.cos(a) * r,
          sz = Math.sign(Math.sin(a)) * (d / 2 - r) + Math.sin(a) * r;
        p.push([cx + sx, cz + sz]);
      }
      return p;
    };
    const { SAND, GRASS, bridge: BR } = kasteelLand();

    // the castle's own look (Oscar: the islands felt alike): 'the royal garden', pale gravel underfoot and on it formal lawns in box hedges
    const GRAVEL = paper('#e4dac6', { map: sandMap, bump: sandBump });
    shore(S, [
      [SAND, H_SAND, 0.55, GROUND.sand],
      [GRASS, H_GRASS, 0.32, GRAVEL]
    ]);
    /* mountains all round the castle's island (Oscar: "add mountains around it. then players really need the flying unicorn to get there"):
       no bridge any more, and a ring of paper peaks on the beach, their feet overlapping, tall and snow-capped at the back
       and the sides, low rocky hills at the front so the garden shows over them. They are not ground to stand on: she can
       only come down inside, in the garden, on her winged unicorn */
    const peaks = [],
      MR = rng(781);
    // (Oscar, 2026-11-29: "the mountains are pointy and in the way": towards the meadow, the west, and at the front they are
    // low round hills now, so the castle shows over them from the meadow's mountain; tall snowy peaks only behind it)
    for (let a = 0; a < 6.283; a += 0.12) {
      // (the island is longer now, to the west: the ring with it)
      const x = -5 + Math.cos(a) * 20.5,
        z = -0.1 + Math.sin(a) * 11.6,
        south = Math.sin(a) > 0.45,
        back = Math.sin(a) < -0.3 && Math.cos(a) > -0.5,
        west = Math.cos(a) < -0.5 && !back;
      const col = ['#b7aed0', '#a99fc6', '#c3bbd8'][peaks.length % 3];
      if (back) {
        const h = 3.4 + MR() * 1.8,
          r = 1.55 + MR() * 0.45;
        const m = new THREE.Mesh(
          new THREE.ConeGeometry(r, h, 5 + Math.floor(MR() * 3)),
          paper(col, { extra: { flatShading: true } })
        );
        m.position.set(x, h / 2 - 0.3, z);
        m.rotation.y = MR() * 6.28;
        m.castShadow = m.receiveShadow = true;
        root.add(m);
        const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.32, h * 0.3, 5), paper('#fbf7ee'));
        cap.position.set(x, h - 0.3 - h * 0.15 + 0.02, z);
        cap.rotation.y = m.rotation.y;
        root.add(cap);
        peaks.push(circlePts(r * 0.92, 790 + peaks.length, 14).map(([px, pz]) => [x + px, z + pz]));
        continue;
      }
      // a round paper hill: low at the front and towards the meadow, a little higher at the sides
      const h = south ? 0.38 + MR() * 0.2 : west ? 0.8 + MR() * 0.45 : 1.5 + MR() * 0.7,
        r = 1.45 + MR() * 0.35; // (the front row half as high: at .8 to 1.25 it hid her legs at the garden's south places, 2026-12-01)
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(r, 9, 5, 0, 6.283, 0, Math.PI / 2),
        paper(['#b9c7a0', '#a9bb92', '#c4cfae'][peaks.length % 3], { extra: { flatShading: true } })
      );
      m.scale.y = h / r;
      m.position.set(x, -0.3, z);
      m.rotation.y = MR() * 6.28;
      m.castShadow = m.receiveShadow = true;
      root.add(m);
      peaks.push(circlePts(r * 0.9, 790 + peaks.length, 14).map(([px, pz]) => [x + px, z + pz]));
    }

    S.sea({ land: [SAND], x0: -50, x1: 32, z0: -24, z1: 26, deep: [230, 180, 0, 0], fine: 1.8 });
    for (const p of peaks) S.floor(null, p); // (first: where a mountain stands there is no ground)
    S.floor(H_GRASS, GRASS);
    S.floor(H_SAND, SAND, 0.22);

    /* ---------------- the garden: one plan, mirrored on the gate's axis (Oscar: "random patches of plants ... not as if
       someone thought it through"). A round court before the gate with the golden ball; a long avenue from it to the south;
       a cross avenue east and west to where she lands. In the two quarters south of the cross avenue a pair of box-hedged
       beds of roses planted in rows, a clipped ball at their outer corners; clipped cones line the cross avenue. Further
       out the peacock's checkerboard lawn in the west and the carousel in the east, the same distance off. Cypresses in rows
       behind the castle and a pair at each end of the cross avenue */
    const laid = [];
    let layer = 0;
    const lay = (pts, c, y = H_GRASS) => {
      const up = 0.015 + layer++ * 0.003;
      root.add(slab(pts, y + up, up, typeof c === 'string' ? P(c) : c, whiteEdge));
      laid.push(pts);
      return pts;
    };
    const AX = 0,
      CZ = 0.6,
      SOUTH = 9.0;
    lay(
      circlePts(2.4, 731, 48).map(([x, z]) => [AX + x, CZ + z * 0.82]),
      'court'
    ); // the round court before the gate
    way(
      root,
      lay,
      [
        [-20.6, CZ],
        [-6, CZ],
        [6, CZ],
        [10.4, CZ]
      ],
      1.0,
      732,
      'gravel',
      undefined,
      0.015
    ); // the cross avenue, from the far west (the meadow's side) to the east
    /* the garden in front, towards the meadow (Oscar: "we can also make the castle area larger with like more garden"): the
       cross avenue runs on west between two long lawns, a long still pond in the middle of it with lily pads, clipped
       cones in a row on each side, and at its far end a round lawn with a ring of lavender where she can land */
    const POND = roundRectPts(-15.8, CZ, 6.2, 1.5, 0.7);
    root.add(slab(roundRectPts(-15.8, CZ, 6.7, 2.0, 0.9), H_GRASS + 0.05, 0.05, P('rock2'), P('rock'))); // its stone rim
    root.add(
      slab(
        POND,
        H_GRASS + 0.065,
        0.04,
        paper('#7fbcc0', { extra: { emissive: '#7fbcc0', emissiveIntensity: 0.08 } }),
        whiteEdge
      )
    );
    for (const [px, pz, r] of [
      [-17.8, CZ + 0.25, 0.22],
      [-16.4, CZ - 0.3, 0.18],
      [-14.5, CZ + 0.35, 0.2],
      [-13.3, CZ - 0.2, 0.16]
    ]) {
      const pad = slab(circlePts(r, 740 + px * 10, 12), H_GRASS + 0.08, 0.01, paper('#7fae6a'), whiteEdge);
      pad.position.set(px, 0, pz);
      root.add(pad);
    }
    S.solid({ x: -15.8, z: CZ, r: 0.01 });
    S.wall(-15.8, CZ, 3.35, 1.0); // (round it, not through it)
    // the roses, the cypresses and the clipped bushes in pots: cut-paper cards that turn to the camera (cardfield.js; Oscar,
    // 2026-12-01: paper, not 3D); a rose can be picked. (`bunch` is made further down: it is asked for once all is planted)
    const flora = cardField(S, { rose: ROSE, cypress: CYPRESS, topiary: TOPIARY, bud: BUD }, () => bunch),
      topiary = (S_, x, y, z, kind) => {
        flora.add('topiary', x, y, z, { v: { ball: 0, two: 1, cone: 2 }[kind], flip: false });
        S.solid({ x, z, r: 0.2 });
      },
      cypress = (S_, x, y, z, h) => {
        flora.add('cypress', x, y, z, { v: Math.round(h * 10) % 2, scale: (h + 0.35) / 2.7 });
        S.solid({ x, z, r: 0.2 });
      };
    for (const s of [-1, 1])
      for (const x of s > 0 ? [-19.2, -17.4, -14.0, -12.0] : [-19.2, -17.4, -15.6, -13.8, -12.0])
        topiary(S, x, H_GRASS, CZ + s * 1.75, 'cone'); // (a gap in the front row opposite the pond's middle: a cone stood right in front of her there)
    lay(
      circlePts(2.0, 741, 40).map(([x, z]) => [-21.6 + x, CZ + z * 0.85]),
      'court'
    );
    way(
      root,
      lay,
      [
        [AX, CZ + 1.6],
        [AX, 5],
        [AX, SOUTH]
      ],
      1.1,
      733,
      'gravel',
      undefined,
      0.015
    ); // the long avenue south
    lay(
      circlePts(0.95, 734, 28).map(([x, z]) => [AX + x, SOUTH + z]),
      'court'
    ); // a little round at its end
    way(
      root,
      lay,
      [
        [0, -1.4],
        [0, -2.6],
        [0, -3.75]
      ],
      1.1,
      735,
      'gravel',
      undefined,
      0.015
    ); // up to the gate

    /* ---------------- things ---------------- */
    S.shared.keepAt = [...S.at([0, -5.15]), H_GRASS + 4.1];
    S.shared.towerTop = [...S.at([1.55, -6.25]), H_GRASS + 5.66]; // (the floor at the top of the tall round tower, castle.js: where mama lands, mamafly.js)   // (where the top of the keep is, in the world: the meadow's mountain looks out at it, mountain.js)
    const burg = castle(S, 0, H_GRASS, -4.9, 'kasteelzaal'),
      turn = carousel(S, 8.0, H_GRASS, 4.4),
      well = goldBall(S, AX, H_GRASS + 0.015, CZ),
      bunch = bouquet(S);
    const beds = [];
    for (const s of [-1, 1]) {
      roseHedge(S, s * 1.3, -2.9, s * 3.9, -2.9, H_GRASS, 760 + s, flora);
      roseHedge(S, s * 3.9, -2.9, s * 3.9, -1.5, H_GRASS, 764 + s, flora);
    } // (the rose hedges round the castle's front, as they were: already mirrored)
    const pair = (x, z, k) => {
      topiary(S, -x, H_GRASS, z, k);
      topiary(S, x, H_GRASS, z, k);
    };
    pair(1.25, -1.9, 'two'); // either side of the way to the gate
    for (const x of [3.4, 5.8]) for (const z of [CZ - 0.95, CZ + 0.95]) pair(x, z, 'cone'); // cones lining the cross avenue
    pair(0.95, SOUTH - 1.3, 'cone'); // two at the end of the long avenue
    root.add(slab(blob(-7.2, -2.7, 1.3, 0.9, 735, 20, 0.08), 0.34, 0.34, P('rock2'), P('rock')));
    S.solid({ x: -7.2, z: -2.7, r: 1.0 }); // the dragon's rock in the north-west
    for (const [cx, cz] of [
      [-4.4, 8.0],
      [4.4, 8.0],
      [AX, SOUTH + 0.1],
      [9.6, CZ]
    ])
      S.coinAt(cx, cz); // coins lying about: by the two beds, at the end of the avenue, at the east end
    const live = {
      pauw: peacock(S, -8.2, 3.9),
      draakje: befriend(S, dragon(S, -4.6, -1.7), { speed: 2.2, hop: 1.3 }),
      /* the castle's companion (companion.js) */ trompetter: musician(
        S,
        'trompetter',
        PEOPLE2.trompetter,
        PROPS2.noot2,
        -2.45,
        -3.7,
        {
          sound: () => S.sfx.song('ode', 'trumpet'),
          play: [0, 1],
          rest: 2,
          end: 3,
          from: [0.68, 1.2],
          loop: 3.8,
          guests: () => [live.pauw, live.draakje]
        }
      )
    };
    const benches = [],
      lamps = [],
      mills = [];
    for (const s of [-1, 1]) {
      pennant(S, s * 1.25, H_GRASS, -3.7, '#f2c65c');
      pennant(S, s < 0 ? -8.6 : 9.4, H_GRASS, CZ - 1.2, '#e98f8f');
      pennant(S, s < 0 ? -8.6 : 9.4, H_GRASS, CZ + 1.2, '#bba6ea');
    } // (the west two off the spot where she stands)

    /* ---------------- trees in rows; the parterres ---------------- */
    [
      [-5.7, -5.7, 3.0],
      [-6.9, -5.1, 2.6],
      [-8.1, -4.3, 2.2],
      [5.7, -5.7, 3.0],
      [6.9, -5.1, 2.6],
      [8.1, -4.3, 2.2],
      [-10.6, CZ - 1.5, 2.3],
      [-10.6, CZ + 1.5, 2.3],
      [10.6, CZ - 1.5, 2.3],
      [10.6, CZ + 1.5, 2.3]
    ].forEach(([x, z, h]) => cypress(S, x, H_GRASS, z, h));
    const LAWN = paper('#9fcf73', { map: grassMap, bump: grassBump }),
      LAWN2 = paper('#78ad52', { map: grassMap, bump: grassBump }),
      BOX = paper('#4f7a4f'),
      BOX2 = paper('#5f8a58');
    const roundRect = (cx, cz, w, d, r) => {
      const p = [];
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * 6.283,
          sx = Math.sign(Math.cos(a)) * (w / 2 - r) + Math.cos(a) * r,
          sz = Math.sign(Math.sin(a)) * (d / 2 - r) + Math.sin(a) * r;
        p.push([cx + sx, cz + sz]);
      }
      return p;
    };
    const hedgeRing = (outer, inner) => {
      const m = slab(outer, H_GRASS + 0.14, 0.14, BOX, BOX2, [inner.slice().reverse()]);
      m.castShadow = true;
      root.add(m);
    };
    const spots = [];
    const parterre = (cx, cz, w, d, kind, rose) => {
      const rr = kind === 'ring' ? Math.min(w, d) / 2 - 0.01 : 0.2;
      hedgeRing(roundRect(cx, cz, w + 0.32, d + 0.32, rr + 0.15), roundRect(cx, cz, w, d, rr));
      root.add(slab(roundRect(cx, cz, w, d, rr), H_GRASS + 0.02, 0.02, LAWN, LAWN));
      if (kind === 'checker') {
        const n = Math.round(w / 0.7),
          m = Math.round(d / 0.7),
          tw = w / n,
          td = d / m;
        for (let a = 0; a < n; a++)
          for (let b = 0; b < m; b++)
            if ((a + b) % 2)
              root.add(
                slab(
                  [
                    [cx - w / 2 + a * tw, cz - d / 2 + b * td],
                    [cx - w / 2 + (a + 1) * tw, cz - d / 2 + b * td],
                    [cx - w / 2 + (a + 1) * tw, cz - d / 2 + (b + 1) * td],
                    [cx - w / 2 + a * tw, cz - d / 2 + (b + 1) * td]
                  ],
                  H_GRASS + 0.024,
                  0.004,
                  LAWN2,
                  LAWN2
                )
              );
      }
      if (kind === 'cross') {
        // a cross of low hedge through the middle; in each quarter roses in two straight rows of three
        root.add(slab(roundRect(cx, cz, w, 0.18, 0.06), H_GRASS + 0.12, 0.1, BOX, BOX2));
        root.add(slab(roundRect(cx, cz, 0.18, d, 0.06), H_GRASS + 0.12, 0.1, BOX, BOX2));
        for (const [qx, qz] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1]
        ])
          for (let a = 0; a < 3; a++)
            for (let b = 0; b < 2; b++)
              spots.push([
                cx + (qx * w) / 4 + ((a - 1) * w) / 8.5,
                H_GRASS + 0.02,
                cz + (qz * d) / 4 + ((b - 0.5) * d) / 5,
                { kind: 'rose', col: rose, big: 1.1 }
              ]);
      }
      if (kind === 'ring')
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * 6.283;
          spots.push([
            cx + Math.cos(a) * (w / 2 - 0.3),
            H_GRASS + 0.02,
            cz + Math.sin(a) * (d / 2 - 0.3),
            { kind: 'rose', col: rose, big: 1.05 }
          ]);
        }
    };
    for (const s of [-1, 1]) parterre(s * 3.4, 5.4, 3.6, 2.8, 'cross', '#f4a6c4');
    pair(5.5, 3.75, 'ball');
    pair(5.5, 7.05, 'ball'); // the two rose beds, mirrored
    parterre(-8.2, 4.4, 3.0, 2.4, 'checker'); // the peacock's checkerboard lawn in the west (the carousel stands as far out in the east)
    parterre(7.2, -2.7, 2.0, 1.6, 'ring', '#d9706c');
    topiary(S, 7.2, H_GRASS + 0.02, -2.7, 'two'); // a ring of red roses in the north-east (the dragon's rock is its partner in the north-west)
    let si = 0;
    for (const [x, y, z, o] of spots.splice(0))
      flora.add('rose', x, y, z, { v: o.col === '#d9706c' ? 1 : 0, scale: o.big * 0.95 });
    flora.build();
    const grass = meadow(S, spots.length, () => spots[si++] || null, 762, 0, undefined, bunch);

    return {
      start: [-21.2, 0.6],
      uni: [-22.0, 1.3],
      shadow: { follow: 20 },
      back: BACK,
      sky: 3,
      step(e) {
        burg.step(e);
        turn.step(e);
        well.step(e);
        bunch.step(e);
        flora.step(e);
        grass.step(e);
        for (const q of [...beds, ...benches, ...lamps, ...mills, ...Object.values(live)]) q.step(e);
      },
      toys: { ...live, kasteel: burg, draaimolen: turn, bal: well, bos: bunch, gras: grass, bloemen: flora },
      shots: [
        { name: 'poort', zone: [-4.6, -4.2, 4.6, -0.9], span: 17, tall: 11, rise: 0.26, ly: 2.6 }, // before the castle: low and far enough back to see its roofs, and looking up a little: the tower's top shows
        { name: 'kasteel', span: 15, tall: 8.5, rise: 0.32 }
      ],
      spots: {
        draaimolen: [8.0, 1.4, 4.4],
        raam0: [-1.95, 1.56, -4.33],
        raam1: [1.95, 1.56, -4.33],
        raam2: [0, 2.86, -4.38]
      },
      places: {
        start: [-21.2, 0.6],
        court: [0, 2.2],
        gate: [0, -3.4],
        carousel: [8.0, 7.0],
        peacock: [-6.4, 4.4],
        dragon: [-5.0, -0.4],
        west: [-9.2, 0.6],
        pond: [-15.8, 2.0],
        far: [-21.6, 0.6],
        south: [0, 8.6]
      }
    };
  }
};
