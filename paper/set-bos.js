// The forest, as a blockout: real ground, real trees (as many as a forest has: this is the heaviest set for the phone), the
// cave's rock and the rest in grey card. Reached from the village over the north bridge, through the gate (paper.js).
// Places come from the pixel game's map (js/map.js) by T() below; shapes are cut by hand. Numbers copied, never imported.
import { THREE, rng, paper, slab, card, blob, ribbon, circlePts, inPoly, edgeDist, edgeMat, whiteEdge } from './kit.js';
import { jetty } from './jetty.js';
import { shore, meadow, bouquet, pinwheel, cabin, witchHouse, GROUND } from './props.js';
import { findSpots, inOval, plantAt, FERNCARD, TOADSTOOL, fallenLeaf } from './flora.js';
import { cardField } from './cardfield.js';
import { musician, witch } from './folk.js';
import { PEOPLE2, PROPS2 } from './people2.js';
import { hedgehog, owl, squirrel, butterfly, deer, boars } from './critters.js';
import { owlHoots } from './feathers.js';
import { befriend } from './companion.js';
import { way, ground } from './paths.js';
import { crossing } from './crossing.js';
import { picnic } from './picnic.js';
import { mushroom } from './potion.js';
import { treehouse } from './treehouse.js';
import { bosLand, BACK, SPREAD } from './lands.js';

/** a tile of the pixel game's map -> a place on this set (0.6 of a step per tile, the middle of the forest is 0, 0) */
const K = SPREAD,
  T = (x, z) => [(x - 33) * 0.6 * K, (z - 14) * 0.6 * K],
  kk = pts => pts.map(([x, z]) => [x * K, z * K]);
const GREY = {
  path: '#e6e1d6',
  thing: '#b4afa4',
  dark: '#8f8a80',
  rock: '#bdb6c9',
  rock2: '#cbc5d6',
  mouth: '#4a4458',
  bush: '#a9b59c'
};
const H_SAND = -0.32,
  H_GRASS = 0;

export default {
  name: 'bos',
  build(S) {
    const root = S.root,
      P = c => paper(GREY[c]);
    const put = (m, x, y, z) => {
      m.position.set(x, y, z);
      root.add(m);
      return m;
    };
    const box = (w, h, d, c = 'thing') => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P(c));
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    const cyl = (r, h, c = 'thing', n = 10) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, n), P(c));
      m.castShadow = m.receiveShadow = true;
      return m;
    };
    const rect = (x0, z0, x1, z1) => [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1]
    ];

    /* ---------------- the land ---------------- */
    const { SAND, GRASS, SAND_E, GRASS_E, bridge: BR } = bosLand();
    shore(S, [
      [SAND, H_GRASS, 0.87, GROUND.wood],
      [SAND_E, H_GRASS, 0.87, GROUND.wood]
    ]); // (no beach round the forest: the forest floor goes right to the water. Oscar)
    // the bridge from the village is the village's (set-dorp.js): it lands on this shore at bosLand().bridge

    S.sea({ land: [SAND, SAND_E], x0: -58, x1: 62, z0: -25, z1: 19, deep: [230, 180, 0, 0], fine: 1.8 });

    /* ---------------- the cave's rock: three slabs of pale stone and a dark mouth ---------------- */
    const [rx, rz] = T(36, 6.3),
      ROCK = blob(rx, rz, 2.7, 1.15, 221, 40, 0.06);
    root.add(slab(ROCK, 1.1, 1.1, P('rock'), P('rock2')));
    root.add(slab(blob(rx - 0.15, rz - 0.1, 2.05, 0.85, 222, 36, 0.06), 1.85, 0.75, P('rock2'), P('rock')));
    root.add(slab(blob(rx + 0.2, rz - 0.2, 1.3, 0.58, 223, 30, 0.06), 2.45, 0.6, P('rock'), P('rock2')));
    const mouthZ = (() => {
      let z = rz;
      for (let v = rz; v < rz + 2; v += 0.01) if (inPoly(ROCK, rx, v)) z = v;
      return z;
    })();
    {
      const arch = [
        [-0.5, 0],
        [0.5, 0],
        [0.5, 0.55]
      ];
      for (let i = 1; i < 12; i++)
        arch.push([Math.cos((i / 12) * Math.PI) * 0.5, 0.55 + Math.sin((i / 12) * Math.PI) * 0.42]);
      arch.push([-0.5, 0.55]);
      const m = put(card(arch, 0.04, P('mouth')), rx, 0, mouthZ + 0.03);
      m.castShadow = false;
    }

    S.door('eihol', [rx - 0.6, mouthZ - 0.15, rx + 0.6, mouthZ + 0.45], [rx, mouthZ + 1.0], [0, -1]); // the dark mouth: the way into the egg's cave (set-hol.js)
    // where she can stand
    S.floor(null, ROCK);
    S.floor(H_GRASS, GRASS);
    S.floor(H_GRASS, GRASS_E);
    S.floor(H_GRASS, SAND, 0.22);
    S.floor(H_GRASS, SAND_E, 0.22);

    /* ---------------- clearings and paths, cut by hand ---------------- */
    const laid = [];
    // (each piece lies a hair higher than the one before: two flat cards at exactly the same height flicker where they overlap)
    let layer = 0;
    const lay = (pts, c, y = H_GRASS) => {
      const up = 0.015 + layer++ * 0.003;
      root.add(slab(pts, y + up, up, typeof c === 'string' ? P(c) : c, whiteEdge));
      laid.push(pts);
      return pts;
    };
    const stones = (line, seed) => {
      const R2 = rng(seed);
      line.forEach(([x, z], i) => {
        const st = slab(
          circlePts(0.19 + R2() * 0.06, seed + i, 14).map(([px, pz]) => [px * 1.25, pz]),
          H_GRASS + 0.025,
          0.025,
          P('path'),
          whiteEdge
        );
        st.position.set(x, 0, z);
        st.rotation.y = R2() * 3;
        root.add(st);
        laid.push(blob(x, z, 0.3, 0.3, 1, 8, 0));
      });
    };
    const [cx, cz] = T(30, 12.5),
      [ox, oz] = T(45, 12),
      [nx, nz] = T(16.5, 16.5),
      [ax, az] = T(23.5, 8);
    // the crossing (crossing.js): a round clearing, a ring of trodden earth round the old beech, and every path starts at the ring
    const CR = [-2.9, -1.7];
    lay(blob(CR[0], CR[1] + 0.1, 3.4, 2.6, 231, 44, 0.06), GROUND.grass); // the clearing
    lay(blob(ox, oz, 2.6, 2.2, 232, 40, 0.06), GROUND.grass); // the orchard
    lay(blob(nx, nz, 1.9, 1.7, 233, 36, 0.06), GROUND.grass); // the nook
    // (Oscar, 2026-11-30: "the paths around it dont form a nice circle". The ring is a true circle now, laid over the paths'
    // ends, and every path comes in straight at it, as spokes to a hub: the bridge's from below on the right, the cave's from
    // above on the right, the stepping stones west and east start just off its edge)
    const RING = 1.75,
      spoke = (deg, r) => [CR[0] + Math.cos((deg / 180) * Math.PI) * r, CR[1] + Math.sin((deg / 180) * Math.PI) * r];
    way(
      root,
      lay,
      [
        [BR[0], BR[1] + 0.3],
        ...kk([
          [4.4, 3.7],
          [3.1, 2.3],
          [1.3, 1.1]
        ]),
        spoke(40, 2.75),
        spoke(40, 1.45)
      ],
      0.85,
      234,
      'trail'
    ); // from the bridge to the ring
    way(
      root,
      lay,
      [
        spoke(-32, 1.45),
        spoke(-32, 2.45),
        ...kk([
          [0.7, -2.2],
          [1.5, -2.7]
        ]),
        [rx, mouthZ + 0.35]
      ],
      0.8,
      235,
      'trail'
    ); // from the ring up to the mouth of the cave
    lay(blob(CR[0], CR[1], RING, RING, 239, 56, 0), ground('trail')); // the ring of earth round the beech
    lay(blob(CR[0], CR[1], 1.0, 1.0, 241, 44, 0), GROUND.grass); // (moss in the middle, round its roots)
    stones(
      [
        spoke(181, RING + 0.3),
        [-5.65, -1.95],
        [-6.35, -2.3],
        [-7.05, -2.7],
        [-7.75, -3.1],
        [-8.45, -3.5],
        [-9.2, -3.9]
      ],
      240
    ); // west to the cabin
    stones(
      [
        [-9.95, -4.0],
        [-10.7, -3.75],
        [-11.45, -3.5],
        [-12.2, -3.25],
        [-12.9, -3.0]
      ],
      245
    ); // and on past it to the witch's corner
    stones(
      [
        spoke(-1, RING + 0.3),
        [0.05, -1.66],
        [0.85, -1.54],
        [1.65, -1.4],
        [2.45, -1.25],
        [3.25, -1.1],
        [4.05, -0.98],
        [4.85, -0.9],
        [5.65, -0.88],
        [6.45, -0.95],
        [7.25, -1.12],
        [8.05, -1.32],
        [8.7, -1.5],
        [9.3, -1.66]
      ],
      250
    ); // east to the orchard
    {
      const [tx0, tz0] = T(56.5, 13);
      lay(blob(tx0 - 0.2, tz0 + 2.0, 3.0, 1.9, 236, 40, 0.06), GROUND.grass);
      stones(
        kk([
          [8.9, -1.0],
          [9.4, -0.8],
          [9.9, -0.55],
          [10.4, -0.3],
          [10.9, -0.05],
          [11.4, 0.25],
          [11.9, 0.5]
        ]),
        255
      );
    } // the glade under the big oak, and the way to it

    // the picnic's glade: off every path, in the trees south-west of the clearing, a ring of pines round it and open to the south
    // (Oscar, 2026-11-27: "it should be more like within the forest in some area surrounded by trees not with paths")
    const [gx, gz] = [-9.2, 3.5];
    lay(blob(gx, gz, 2.5, 1.8, 237, 40, 0.06), GROUND.grass);
    for (let i = 0; i < 10; i++) {
      if (i === 4 || i === 5) continue;
      /* (the two at the back stood between the camera and the atelier and hid her there) */ const a =
          ((-172 + i * 18.2) / 180) * Math.PI,
        x = gx + Math.cos(a) * (3.35 + (i % 2) * 0.5),
        z = gz + Math.sin(a) * (2.5 + (i % 3) * 0.35);
      S.pine(x, z, H_GRASS, 1.9 + (i % 3) * 0.5, ['#5f8665', '#6f9670', '#547a5c'][i % 3]);
    }
    // the harp's glade: hidden far in the east of the forest, off every path, pines all round it but for a gap in front.
    // Out at the island's east end, east of the zipline: where it was, the cable from the treehouse ran right across the
    // picture in front of her (Oscar, 2026-12-01). No pine on the glade's west side where it would stand in the oak's view
    const [hx, hz] = [26.6, 5.4],
      oakX = T(56.5, 13)[0] - 0.6;
    lay(blob(hx, hz, 2.1, 1.5, 238, 36, 0.06), GROUND.grass);
    for (let i = 0; i < 12; i++) {
      if (Math.abs(hx + Math.cos(((-200 + i * 20) / 180) * Math.PI) * 2.9 - oakX) < 1.9) continue;
      const a = ((-200 + i * 20) / 180) * Math.PI,
        x = hx + Math.cos(a) * (2.9 + (i % 2) * 0.45),
        z = hz + Math.sin(a) * (2.1 + (i % 3) * 0.3);
      S.pine(x, z, H_GRASS, 2.0 + (i % 3) * 0.55, ['#547a5c', '#5f8665', '#6f9670'][i % 3]);
    }
    // the witch's own corner: off every path, deep in the north-west among the pines, behind the hedgehog's nook. Nothing lies
    // north of it, so her tall house stands in front of nothing (the camera looks from the south); from the picnic it shows
    // over the trees at the back. (Oscar, 2026-11-29: "the picknick is behind the witches house which makes it difficult to
    // see"; before, it stood straight south of the picnic's cloth)
    const [hwx, hwz] = [-15.6, -3.2];
    lay(blob(hwx - 0.3, hwz + 0.6, 2.8, 1.9, 239, 40, 0.06), paper('#7f9e6a'));

    /* ---------------- things, in grey: the atelier, the bushes somebody hides in, the big oak with the treehouse ---------------- */
    const theCabin = cabin(S, ax, H_GRASS, az); // a cabin of logs where the pixel game had the atelier (Oscar: a log cabin, not a normal house)
    // (none in front, on the camera's side: they would stand between us and her counting at the trunk)
    // the old beech, its signpost and the bushes round the clearing, for hide and seek (crossing.js; they were grey balls)
    const BUSHES = [
      [-80, 3.0, 2.4],
      [-130, 3.0, 2.4],
      [152, 3.1, 2.4],
      [120, 3.1, 2.5]
    ].map(([a, rx2, rz2]) => [
      CR[0] + Math.cos((a / 180) * Math.PI) * rx2,
      CR[1] + Math.sin((a / 180) * Math.PI) * rz2
    ]);
    const cross = crossing(S, CR, BUSHES);
    const [tx, tz] = T(56.5, 13),
      theTree = treehouse(S, tx, tz); // the big oak and its treehouse (treehouse.js)

    /* ---------------- trees: a forest's worth ---------------- */
    const sights = [
      [CR[0], CR[1]],
      [CR[0] - 2.2, CR[1] + 0.4],
      [CR[0] + 2.2, CR[1] + 0.4],
      [ox - 0.4, oz + 0.2],
      [ox + 2.6, oz - 2.4],
      [ox - 3.4, oz - 2.2],
      [nx + 5.2, nz + 2.6],
      [nx + 0.3, nz + 0.2],
      [gx, gz],
      [gx, gz + 5],
      [gx + 2.3, gz + 0.4],
      [hx, hz],
      [cx - 0.2, cz - 0.25],
      [cx - 2.1, cz - 0.25],
      [cx + 1.7, cz - 0.25],
      [ax, az + 1.2],
      [hwx - 1.0, hwz + 0.4],
      [hwx + 0.6, hwz + 0.4],
      [tx - 0.6, tz + 0.8],
      [ax + 3.0, az - 0.3],
      [ox + 4.6, oz + 2.8]
    ];
    const greens = [
        ['#7fa676', '#a3c08c'],
        ['#93b071', '#b3c98d'],
        ['#6f9670', '#8fb089']
      ],
      R = rng(271);
    let n = 0;
    for (let i = 0; i < 3600 && n < 84; i++) {
      const x = (-15 + R() * 35) * K,
        z = (-7.6 + R() * 15.2) * K,
        pineTree = R() < 0.62,
        c = greens[Math.floor(R() * greens.length)];
      const on = inPoly(GRASS, x, z) ? GRASS : inPoly(GRASS_E, x, z) ? GRASS_E : null;
      if (
        !on ||
        edgeDist(on, x, z) < 0.5 ||
        inPoly(ROCK, x, z) ||
        edgeDist(ROCK, x, z) < 0.7 ||
        laid.some(o => inPoly(o, x, z) || edgeDist(o, x, z) < 0.55)
      )
        continue;
      if (
        (Math.abs(x - ax) < 1.9 && Math.abs(z - az) < 1.9) ||
        (Math.abs(x - BR[0]) < 1.3 && z > BR[1] - 3.4) ||
        (Math.abs(x - rx) < 2.6 && z > rz)
      )
        continue; // nothing between the cave's mouth and the camera: the shot there is close and low, and a tree in front would hide her
      if (Math.abs(x - CR[0]) < 4.6 && z > CR[1] + 1.2 && z < CR[1] + 11) continue; // the crossing is seen from the south, over open grass (Oscar: no trees folding away)
      if (sights.some(([px, pz]) => Math.abs(x - px) < 1.9 && z > pz - 0.4 && z < pz + 5.5)) continue; // a clear view from the camera (in the south) to each place where something lives: no trees folding away here (Oscar), so none are planted in the way
      if (S.solids.some(s => Math.hypot(s.x - x, s.z - z) < 1.15)) continue;
      S.pine(
        x,
        z,
        H_GRASS,
        pineTree ? 1.4 + R() * 0.8 : 2.1 + R() * 0.9,
        ['#5f8665', '#6f9670', '#547a5c', '#7fa676'][n % 4]
      ); // a forest of pines, small and tall (the round trees are the village's)
      n++;
    }

    // the forest floor: tufts (darker than the village's) and a few flowers, thicker in the clearings
    const floorSpot = R2 => {
      const x = (-15 + R2() * 35) * K,
        z = (-7.6 + R2() * 15.2) * K,
        on = inPoly(GRASS, x, z) ? GRASS : inPoly(GRASS_E, x, z) ? GRASS_E : null;
      if (
        !on ||
        edgeDist(on, x, z) < 0.3 ||
        inPoly(ROCK, x, z) ||
        edgeDist(ROCK, x, z) < 0.25 ||
        (Math.abs(x - ax) < 1.5 && Math.abs(z - az) < 1.2) ||
        S.solids.some(q => Math.hypot(q.x - x, q.z - z) < 0.45)
      )
        return null;
      if (laid.some(o => edgeDist(o, x, z) < 0.35)) return null; // (never astride a path's edge or a stepping stone: ferns grew onto them)
      return [x, H_GRASS + (laid.some(o => inPoly(o, x, z)) ? 0.018 : 0), z];
    };
    // the forest's own floor (flora.js): ferns, toadstools, fallen leaves; and a few flowers to pick, no tufts
    // planted, not scattered (PLAN.md): beds of ferns, fairy rings of toadstools, carpets of fallen leaves, three plots of bluebells
    const spotAt = (x, z) => {
        const v = [(x / K + 15) / 35, (z / K + 7.6) / 15.2];
        let i = 0;
        return floorSpot(() => v[i++]);
      },
      okAt = (x, z) => !!spotAt(x, z),
      anywhere = R2 => [(-15 + R2() * 35) * K, (-7.6 + R2() * 15.2) * K],
      FR = rng(403);
    const fernBeds = findSpots(FR, 18, 3.1, anywhere, okAt),
      rings = findSpots(FR, 7, 4.6, anywhere, okAt, fernBeds),
      carpets = findSpots(FR, 12, 3.4, anywhere, okAt, rings),
      bells = findSpots(FR, 3, 7, anywhere, (x, z) => okAt(x, z) && okAt(x + 1.3, z) && okAt(x - 1.3, z), fernBeds);
    // the ferns and the fairy rings' toadstools cut from paper, all of them one piece (cardfield.js)
    const shrooms = cardField(S, { toadstool: TOADSTOOL, fern: FERNCARD }),
      TR = rng(404);
    for (const [cx, cz] of fernBeds)
      for (const [x, z] of inOval(FR, cx, cz, 1.0, 0.7, 8, 0.3, okAt)) {
        const at = spotAt(x, z);
        if (at) shrooms.add('fern', at[0], at[1], at[2], { scale: 0.8 + TR() * 0.45 });
      }
    for (const [cx, cz] of rings)
      for (let i = 0; i < 7; i++) {
        const at = spotAt(cx + Math.cos((i / 7) * 6.283) * 0.55, cz + Math.sin((i / 7) * 6.283) * 0.42);
        if (at) shrooms.add('toadstool', at[0], at[1], at[2], { scale: 0.75 + TR() * 0.4 });
      }
    shrooms.build();
    plantAt(
      S,
      carpets.flatMap(([cx, cz]) => inOval(FR, cx, cz, 1.1, 0.75, 11, 0.16, okAt).map(([x, z]) => spotAt(x, z))),
      405,
      fallenLeaf
    );
    const flowers = bells.flatMap(([cx, cz]) =>
      inOval(FR, cx, cz, 1.2, 0.7, 12, 0.26, okAt).map(([x, z, rr]) => [
        ...spotAt(x, z),
        { kind: 'spike', col: '#bba6ea', big: 1.25 - rr * 0.35 }
      ])
    );
    let fi = 0;
    const bunch = bouquet(S),
      grass = meadow(S, flowers.length, () => flowers[fi++] || null, 402, 0, ['#7a9a5c', '#8fae6e', '#6f9057'], bunch);

    // a tree each for the two squirrels that live away from the oak
    S.lollipop(ax + 2.5, az - 0.5, H_GRASS, 0.7, '#7fa676', '#a3c08c', 480, 1.5);
    S.lollipop(ox + 5.1, oz + 2.6, H_GRASS, 0.65, '#93b071', '#b3c98d', 481, 1.4);

    // who lives here (critters.js): the shy hedgehog in the nook, the owl asleep on the cave's ledge, the squirrel at the oak
    const live = {
      egel: hedgehog(S, nx + 0.3, nz + 0.2),
      uil: owl(S, rx - 2.3, rz + 0.45, 1.1),
      eekhoorn: squirrel(S, tx - 0.8, tz + 0.6, 1.4, 'eekhoorn', [tx, tz - 0.15, 0.5]),
      // more of the forest's own (Oscar: deer, boar, squirrels): a shy fawn that grazes in the orchard, a row of boar piglets rooting in the west, two more squirrels
      hert: deer(S, [
        [ox - 0.4, oz + 0.2],
        [ox + 2.6, oz - 2.4],
        [ox - 3.4, oz - 2.2]
      ]),
      zwijn: boars(S, nx + 5.2, nz + 2.6),
      eekhoorn2: squirrel(S, ax + 3.0, az - 0.3, 1.3, 'eekhoorn2', [ax + 2.5, az - 0.5, 0.1]),
      eekhoorn3: squirrel(S, ox + 4.6, oz + 2.8, 1.2, 'eekhoorn3', [ox + 5.1, oz + 2.6, 0.1])
    };
    // her feather at night: she leads the way with hoots, branch by branch, to her nest by the big oak; the lantern finds
    // fireflies by the beech, glowing toadstools by the orchard and a fox's eyes on the way to the oak (feathers.js)
    const hoots = owlHoots(S, live.uil, {
      way: [
        [CR[0] + 1.0, CR[1] - 1.2, 2.1],
        [ox + 0.9, oz - 0.9, 1.7],
        [tx + 1.8, tz + 1.3, 0.95]
      ],
      sights: [
        [CR[0] - 0.6, CR[1] + 0.9, 'vuurvliegjes'],
        [ox - 1.0, oz + 0.8, 'paddenstoelen'],
        [(ox + tx) / 2, (oz + tz) / 2 - 1.2, 'vos']
      ]
    }); // her feather for the wings comes at night, when the girl hoots back to her (feathers.js)
    befriend(S, live.hert, {
      byTap: false,
      isFriend: (
        st => () =>
          st().mode === 'friend'
      )(live.hert.state),
      own: false,
      speed: 2.4,
      gap: 1.4
    }); // the forest's companion: the fawn, once it has come to her (she waits quietly), comes along (companion.js)
    // the picnic in the clearing: she sits down and the hedgehog and the squirrel come and sit with her (picnic.js); butterflies about
    // the witch's house in her own corner (laid above, before the trees: Oscar, "she needs her own little house")
    const house = witchHouse(S, hwx, H_GRASS, hwz);
    for (const [cx, cz] of [
      [hx + 0.6, hz - 0.4],
      [nx + 0.8, nz + 0.6],
      [ox + 1.4, oz - 1.2],
      [gx + 1.6, gz - 0.8]
    ])
      S.coinAt(cx, cz); // coins lying about: in the harp's glade, the nook, the orchard, the picnic's glade
    const heks = witch(S, hwx - 2.0, hwz + 1.5, house); // the witch and her pot, outside her door, left of it (folk.js)
    const harp = musician(S, 'harpist', PEOPLE2.harpist, PROPS2.noot2, hx - 0.2, hz - 0.2, {
      sound: () => S.sfx.song('twinkle', 'harp'),
      play: [0, 1],
      rest: 0,
      end: 3,
      from: [0.33, 1.0],
      sink: 0.09,
      solid: 0.5,
      loop: 4.6,
      guests: () => [live.egel, live.eekhoorn, live.eekhoorn2, live.eekhoorn3, live.hert, live.zwijn]
    }); // she sits and listens, and all the forest's animals come and sit round the harp (not the owl on her ledge)   // (folk.js)
    const thePicnic = picnic(S, gx - 0.1, H_GRASS + 0.02, gz + 0.1, [live.egel, live.eekhoorn]);
    const flies = {
      vlinder1: butterfly(S, cx + 1.4, cz - 0.6, 'v1'),
      vlinder2: butterfly(S, ox, oz + 0.3, 'v2', '#bba6ea', '#f6efe2')
    };

    jetty(S, 'bos', [-17.7, 10.2], [-0.866, 0.5]); // a jetty of round logs in the west: the boat comes in here too (boat.js, jetty.js)
    // the red mushroom with white dots the witch's shrinking potion wants: once she has asked for it, the boar piglets root it
    // up (potion.js). (It used to stand in the clearing where the paths meet, found before the witch was ever met. Oscar)
    const theShroom = mushroom(S, live.zwijn);
    return {
      step: e => {
        hoots.step(e);
        cross.step(e);
        theShroom.step(e);
        for (const c of Object.values(live)) c.step(e);
        for (const b of Object.values(flies)) b.step(e);
        bunch.step(e);
        grass.step(e);
        shrooms.step(e);
        harp.step(e);
        heks.step(e);
        house.step(e);
        theTree.step(e);
        theCabin.step(e);
        thePicnic.step(e);
      },
      toys: {
        ...live,
        ...flies,
        uilroep: hoots,
        heks,
        verstoppertje: cross,
        rodepaddenstoel: theShroom,
        harpist: harp,
        boomhut: theTree,
        picknick: thePicnic,
        hut: theCabin,
        bos: bunch,
        gras: grass
      },
      start: [BR[0] - 0.3, BR[1] - 2.2],
      uni: [BR[0] + 0.6, BR[1] - 1.6],
      shadow: { follow: 20 },
      back: BACK,
      sky: 2,
      shots: [
        {
          name: 'kruispunt',
          zone: [CR[0] - 3.6, CR[1] - 3.0, CR[0] + 3.6, CR[1] + 3.0],
          span: 10,
          tall: 7,
          rise: 0.2,
          ly: 0.3
        }, // at the crossing the camera comes closer: the signpost's pictures, the bushes
        { name: 'grot', zone: [rx - 1.9, mouthZ - 0.2, rx + 1.9, mouthZ + 1.9], span: 8.5, tall: 6, rise: 0.22 }, // at the cave's mouth the camera comes close and low
        {
          name: 'eik',
          clearView: true,
          zone: [tx - 2.4, tz + 0.5, tx + 2.4, tz + 3.6],
          ax: tx,
          az: tz + 1.1,
          fx: 0.55,
          fz: 0.5,
          lag: 1,
          span: 9.5,
          tall: 7,
          min: 3,
          rise: -0.16,
          riseTall: -0.12,
          ly: 1.4,
          yaw: -0.25,
          dof: 1.2,
          range: 1.4
        }, // at the oak's foot the camera is already low on the grass, looking up at the treehouse
        { name: 'bos', span: 13, rise: 0.3 }
      ],
      spots: { grot: [rx, 0.6, mouthZ] },
      places: {
        start: [BR[0] - 0.3, BR[1] - 2.2],
        hert: [ox - 0.4, oz + 2.4],
        zwijn: [nx + 5.2, nz + 4.4],
        picnic: [gx - 0.2, gz + 1.3],
        witch: [hwx - 2.3, hwz + 2.85],
        harp: [hx - 0.9, hz + 1.2],
        clearing: [CR[0] + 0.3, CR[1] + 1.4],
        crossing: [CR[0] + 0.3, CR[1] + 1.4],
        grot: [rx, mouthZ + 0.5],
        atelier: [ax, az + 2.3],
        orchard: [ox, oz],
        nook: [nx, nz],
        oak: [tx, tz + 1.1]
      }
    };
  }
};
