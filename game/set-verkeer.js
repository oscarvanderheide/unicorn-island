// The traffic island (Oscar, 2026-12-05: "my kids like games where they can like drive around a bit in a car or scooter
// and wait for traffic lights and there's other characters in cars n bikes n whatnot ... feel free to be creative"; then
// "we should also be able to ride a scooter, maybe a skateboard. let there be a train going around on tracks that we have
// to wait for every now and then"). A bonus south-west of the village, reached by the flying unicorn. One idea: a little
// paper toy town, like a play mat, where everybody gets about on wheels (docs/islands/verkeer.md).
//   the roads      a ring, a main street east to west through it and a street north to south: five junctions. The
//                  crossroads in the middle has lights (a tap on a light's yellow button and it turns sooner); the others
//                  are give-way, one at a time. Everybody drives on the right (verkeer.js)
//   her car        pink, with the unicorn's trailer, parked by the landing. A tap: she climbs in, her unicorn hops into the
//                  trailer. Stick or arrows drive; a tap on a road drives there by the roads; it stops by itself at a red
//                  light, behind a car, before the closed crossing, and goes on when it may. A tap on the car: its horn.
//                  A tap on her: she pulls in at the kerb and hops out
//   the others     a fox, a pig and a mouse in their cars, a bear in his flower truck; a rabbit on her bicycle and a hedgehog
//                  on a kick scooter round the red bike path; a tap on any of them: a horn, a bell, a wave
//   the train      a little blue engine and two wagons on a loop through the east of the town, crossing the main street
//                  twice: the barriers come down, the lamps blink, the bell rings, and everybody waits. It stops at its
//                  station a while and toots before it goes
//   the geese      a mother goose and her goslings waddle from their pond over the zebra crossing to the shore and back;
//                  everybody stops for them
//   the boards     a kick scooter on a rack by the landing, a skateboard by a little ramp east of it (apart: they look
//                  alike, Oscar 2026-12-05): a tap and she rides it (stick, arrows, a finger); a tap on her and she steps
//                  off, and it waits where she left it
import { THREE, paper, slab, card, blob, edgeMat, whiteEdge, circlePts, facet, inPoly } from './kit.js';
import { makeNet, makeTraffic, loop, measure, pointAt, offset, smooth, lightOf, hurry, ROAD, LANE } from './verkeer.js';
import { VERKEER, PLANE, BOXBALL } from './verkeercards.js';
import { come, run, home, mine as sisterHas } from './sister.js';

const H = 0,
  SHORE = -0.32,
  RY = H + 0.03; // the road's top

export const VERKEER_LAND = () => ({
  RIM: blob(0, 1, 27.8, 18.8, 1301, 110, 0.03),
  LAND: blob(0, 0.9, 27, 18, 1302, 110, 0.03)
});

// the junctions and the roads between them (their bends), in the island's measure. C is the crossroads with lights
const NODES = { A: [-17, 1.5], C: [0, 1.5, true], B: [17, 1.5], D: [0, -8.5], F: [0, 10] };
const EDGES = [
  [
    'A',
    'C',
    [
      [-11, 1.3],
      [-5.5, 1.7]
    ]
  ],
  [
    'C',
    'B',
    [
      [5.5, 1.3],
      [11, 1.7]
    ]
  ],
  ['D', 'C', [[0.2, -4.5]]],
  ['C', 'F', [[-0.2, 5.8]]],
  [
    'A',
    'D',
    [
      [-17.3, -2.5],
      [-16.4, -6.4],
      [-13.4, -8.4],
      [-7, -8.9]
    ]
  ],
  [
    'D',
    'B',
    [
      [7, -8.9],
      [13.6, -8.4],
      [16.5, -6.3],
      [17.3, -2.5]
    ]
  ],
  [
    'B',
    'F',
    [
      [17.3, 5.2],
      [16.3, 8.6],
      [13, 10.2],
      [6.5, 10.3]
    ]
  ],
  [
    'F',
    'A',
    [
      [-6.5, 10.3],
      [-13, 10.2],
      [-16.3, 8.6],
      [-17.3, 5.2]
    ]
  ]
];
// the ring as one closed line (for the bike path round the outside of it)
const RING = [
  [-17, 1.5],
  [-17.3, -2.5],
  [-16.4, -6.4],
  [-13.4, -8.4],
  [-7, -8.9],
  [0, -8.5],
  [7, -8.9],
  [13.6, -8.4],
  [16.5, -6.3],
  [17.3, -2.5],
  [17, 1.5],
  [17.3, 5.2],
  [16.3, 8.6],
  [13, 10.2],
  [6.5, 10.3],
  [0, 10],
  [-6.5, 10.3],
  [-13, 10.2],
  [-16.3, 8.6],
  [-17.3, 5.2]
];
const TRAIN = { cx: 9, cz: 1.5, rx: 4.3, rz: 5.0 }; // the train's loop: an oval through the east of the town
const POND = blob(-8.5, 6.2, 2.0, 1.3, 1303, 36, 0.06);
const ZEBRA_X = -2.6; // where the zebra crossing is, on the south road
const LANDING = [-3.4, 15.6];
// the strip behind the houses, up to the north road: the camera looks over their roofs there
const BEHIND = [-18.5, -10.2, -0.9, -2.4];

export default {
  name: 'verkeer',
  build(S) {
    const root = S.root,
      { girl, uni, sfx } = S,
      [ox, oz] = S.at([0, 0]),
      P = c => paper(c),
      put = (m, x, y, z) => {
        m.position.set(x, y, z);
        root.add(m);
        return m;
      },
      box = (w, h, d, c) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), P(c));
        m.castShadow = m.receiveShadow = true;
        return m;
      };
    const { RIM, LAND } = VERKEER_LAND();

    /* ---------------- the land ---------------- */
    root.add(slab(RIM, SHORE, 0.6, P('#d9cfb4'), P('#c7bb9c')));
    root.add(slab(LAND, H, 0.32, P('#a9c98e'), P('#93b178')));
    S.sea({ land: [RIM], x0: -34, x1: 34, z0: -26, z1: 28, deep: [140, 110, 0, 0], fine: 1.8 });
    S.floor(H, LAND);
    S.floor(SHORE, RIM, 0.22).tread = 'sand';

    /* ---------------- the roads, drawn from the network ---------------- */
    const net = makeNet(NODES, EDGES);
    const T = makeTraffic(net);
    const asphalt = P('#8a8693'),
      white = P('#f4eee2');
    const strip = (pts, w, closed = false) => {
      const l = offset(pts, -w / 2, closed),
        r = offset(pts, w / 2, closed);
      return [...l, ...r.reverse()];
    };
    for (const e of net.edges) root.add(slab(strip(e.mid.pts, ROAD), RY, 0.03, asphalt, edgeMat));
    for (const n of Object.values(net.nodes)) {
      root.add(
        slab(
          circlePts(1.2, 3, 28).map(([x, z]) => [n.x + x, n.z + z]),
          RY + 0.002,
          0.03,
          asphalt,
          edgeMat
        )
      );
    }
    // the dashed line down each road's middle (not through the junctions)
    for (const e of net.edges) {
      const L = e.mid;
      for (let s = 1.6; s < L.len - 1.6; s += 0.75) {
        const a = pointAt(L, s),
          b = pointAt(L, s + 0.36);
        root.add(slab(strip([a.slice(0, 2), b.slice(0, 2)], 0.07), RY + 0.006, 0.004, white, white));
      }
    }
    // the stop lines at the lights
    const C = net.nodes.C;
    for (const L of C.in) {
      const [x, z, hx, hz] = pointAt(L, L.len);
      const a = [x + hz * 0.42 - hx * 0.05, z - hx * 0.42 - hz * 0.05],
        b = [x - hz * 0.42 - hx * 0.05, z + hx * 0.42 - hz * 0.05];
      root.add(slab(strip([a, b], 0.12), RY + 0.007, 0.004, white, white));
    }
    // the zebra crossing on the south road, by the landing
    const south = net.edges.find(e => e.a.name === 'F' && e.b.name === 'A').mid;
    let zebraZ = 10.2;
    {
      let bd = 1e9;
      for (const [x, z] of south.pts)
        if (Math.abs(x - ZEBRA_X) < bd) {
          bd = Math.abs(x - ZEBRA_X);
          zebraZ = z;
        }
      for (let k = -3; k <= 3; k++) {
        const x = ZEBRA_X + k * 0.36;
        root.add(
          slab(
            [
              [x - 0.11, zebraZ - 0.82],
              [x + 0.11, zebraZ - 0.82],
              [x + 0.11, zebraZ + 0.82],
              [x - 0.11, zebraZ + 0.82]
            ],
            RY + 0.008,
            0.004,
            white,
            white
          )
        );
      }
    }

    /* ---------------- the bike path round the outside, and the paths ---------------- */
    const ringLine = smooth(RING, 0.2, true);
    const bikeLine = offset(ringLine, -3.0, true);
    const bikeLoop = loop(
      bikeLine.filter((_, i) => i % 3 === 0),
      0.2
    );
    root.add(slab(strip(bikeLoop.pts, 0.9, true), H + 0.02, 0.02, P('#c98a76'), edgeMat));
    const lay = (pts, k = 0) => root.add(slab(pts, H + 0.012 + k * 0.003, 0.012 + k * 0.003, P('#e4dac6'), whiteEdge));
    const ribbonOf = (line, w) => strip(smooth(line, 0.2), w);
    // the landing, and the path from it over the zebra into the town; the pavement in front of the houses
    lay(blob(LANDING[0], LANDING[1], 1.5, 0.9, 1304, 30, 0.06));
    // (in two pieces: the bike path runs between them)
    {
      const bz = pointAt(
        bikeLoop,
        (() => {
          let b = 0,
            bd = 1e9;
          for (let k = 0; k < bikeLoop.pts.length; k++) {
            const [x, z] = bikeLoop.pts[k],
              d = Math.abs(x - ZEBRA_X) + (z < 5 ? 99 : 0);
            if (d < bd) {
              bd = d;
              b = bikeLoop.cum[k];
            }
          }
          return b;
        })()
      )[1];
      lay(ribbonOf([LANDING, [ZEBRA_X - 0.3, 14.6], [ZEBRA_X, bz + 0.5]], 0.9), 1);
      lay(
        ribbonOf(
          [
            [ZEBRA_X, bz - 0.5],
            [ZEBRA_X, 11.6]
          ],
          0.9
        ),
        1
      );
    }
    lay(
      ribbonOf(
        [
          [ZEBRA_X, 8.8],
          [ZEBRA_X - 0.4, 7.6],
          [-5.6, 6.6]
        ],
        0.8
      ),
      1
    );
    lay(
      [
        [-15.2, 0.35],
        [-1.6, 0.6],
        [-1.6, -0.75],
        [-15.2, -0.75]
      ],
      1
    );

    /* ---------------- the lights at the crossroads ---------------- */
    const LIT = { r: '#e0574f', a: '#f2b544', g: '#6cc08b' },
      OFF = { r: '#5c4848', a: '#5c5240', g: '#3f5a48' };
    const lightMats = {};
    for (const ax of ['ns', 'ew']) {
      lightMats[ax] = {};
      for (const c of ['r', 'a', 'g']) lightMats[ax][c] = new THREE.MeshBasicMaterial({ color: OFF[c], fog: false });
    }
    const showLights = () => {
      for (const ax of ['ns', 'ew']) {
        const on = lightOf(C, ax);
        for (const c of ['r', 'a', 'g']) lightMats[ax][c].color.set(c === on ? LIT[c] : OFF[c]);
      }
    };
    const poles = [];
    for (const L of C.in) {
      const [x, z, hx, hz] = pointAt(L, L.len - 0.2),
        px = x - hz * 0.72,
        pz = z + hx * 0.72;
      const g = new THREE.Group();
      g.position.set(px, H, pz);
      root.add(g);
      const post = box(0.07, 1.6, 0.07, '#4b4655');
      post.position.y = 0.8;
      g.add(post);
      const head = card(
        [
          [-0.13, 0],
          [0.13, 0],
          [0.13, 0.6],
          [-0.13, 0.6]
        ],
        0.08,
        P('#3d3946'),
        edgeMat
      );
      head.position.set(0, 1.4, 0.05);
      g.add(head);
      ['r', 'a', 'g'].forEach((c, i) => {
        const d = new THREE.Mesh(new THREE.CircleGeometry(0.075, 16), lightMats[L.axis][c]);
        d.position.set(0, 1.9 - i * 0.19, 0.095);
        g.add(d);
      });
      // the yellow box with the button: a tap and the lights turn sooner
      const btn = box(0.12, 0.16, 0.08, '#e6b748');
      btn.position.set(0, 0.85, 0.07);
      g.add(btn);
      S.tap(g, () => {
        S.walkThen(ox + px, oz + pz + 0.45, () => {
          sfx.tick();
          hurry(C);
          girl.face = 1;
        });
      });
      S.solid({ x: px, z: pz, r: 0.15 });
      poles.push(g);
    }
    // box balls in square planters on the crossroads' four outer corners
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1]
    ]) {
      const x = sx * 2.7,
        z = 1.5 + sz * 2.6;
      if (x > 4) continue;
      const pl = box(0.62, 0.34, 0.62, '#c9705c');
      put(pl, x, H + 0.17, z);
      S.cardTree(x, z, H + 0.3, 'boxball', BOXBALL, 0.62, { r: 0.36, tap: () => sfx.rustle() });
    }

    /* ---------------- the houses along the main street: tall and narrow, gables to the street ---------------- */
    const HOUSES = [
      [-14.2, '#c9705c', 2.9, 'step'],
      [-12.4, '#f4ecdc', 3.3, 'bell'],
      [-10.6, '#8fb0c9', 2.7, 'neck'],
      [-8.8, '#e6b748', 3.1, 'step'],
      [-7.0, '#f4a6c4', 2.8, 'bell'],
      [-5.2, '#9ed9cf', 3.2, 'neck'],
      [-3.4, '#d9a37e', 2.6, 'step']
    ];
    for (const [hx0, col, hh, kind] of HOUSES) {
      const w = 0.82,
        z0 = -1.0,
        depth = 1.5;
      // the gable's outline, by its kind: stepped, a bell, a neck
      const pts =
        kind === 'step'
          ? [
              [-w, 0],
              [w, 0],
              [w, hh * 0.72],
              [w * 0.66, hh * 0.72],
              [w * 0.66, hh * 0.84],
              [w * 0.33, hh * 0.84],
              [w * 0.33, hh * 0.95],
              [-w * 0.33, hh * 0.95],
              [-w * 0.33, hh * 0.84],
              [-w * 0.66, hh * 0.84],
              [-w * 0.66, hh * 0.72],
              [-w, hh * 0.72]
            ]
          : kind === 'bell'
            ? [
                [-w, 0],
                [w, 0],
                [w, hh * 0.7],
                [w * 0.8, hh * 0.76],
                [w * 0.45, hh * 0.86],
                [w * 0.3, hh],
                [-w * 0.3, hh],
                [-w * 0.45, hh * 0.86],
                [-w * 0.8, hh * 0.76],
                [-w, hh * 0.7]
              ]
            : [
                [-w, 0],
                [w, 0],
                [w, hh * 0.7],
                [w * 0.45, hh * 0.8],
                [w * 0.45, hh],
                [-w * 0.45, hh],
                [-w * 0.45, hh * 0.8],
                [-w, hh * 0.7]
              ];
      const body = card(pts, depth, P(col), edgeMat);
      body.position.set(hx0, H, z0 - depth / 2);
      root.add(body);
      // windows, two to a floor, and a door
      const win = P('#fcf8f1'),
        glass = P('#7fa6c4');
      for (let fl = 0; fl < 3; fl++) {
        const y = 0.95 + fl * 0.62;
        if (y > hh * 0.7) break;
        for (const sx of [-0.34, 0.34]) {
          if (fl === 0 && sx > 0) continue;
          const fr = card(
            [
              [-0.17, 0],
              [0.17, 0],
              [0.17, 0.4],
              [-0.17, 0.4]
            ],
            0.03,
            win
          );
          put(fr, hx0 + sx, H + y, z0 + 0.015);
          const gl = card(
            [
              [-0.12, 0.04],
              [0.12, 0.04],
              [0.12, 0.36],
              [-0.12, 0.36]
            ],
            0.03,
            glass
          );
          put(gl, hx0 + sx, H + y, z0 + 0.03);
        }
      }
      const door = card(
        [
          [-0.18, 0],
          [0.18, 0],
          [0.18, 0.62],
          [0, 0.72],
          [-0.18, 0.62]
        ],
        0.04,
        P('#5f8fb0')
      );
      put(door, hx0 + 0.32, H + 0.03, z0 + 0.02);
      // a round window high in the gable
      put(card(circlePts(0.12, 7, 18), 0.03, win), hx0, H + hh * 0.78, z0 + 0.015);
      S.wall(hx0, z0 - depth / 2, w, depth / 2);
    }
    // tulips in boxes under the houses' ground-floor windows
    for (const [hx0] of HOUSES) {
      put(box(0.4, 0.12, 0.16, '#7a5a3e'), hx0 - 0.34, H + 0.8, -0.92);
      for (let k = 0; k < 3; k++)
        put(
          card(circlePts(0.05, k + 3, 10), 0.02, P(['#e98f8f', '#f4a6c4', '#e6b748'][k])),
          hx0 - 0.46 + k * 0.12,
          H + 0.93,
          -0.88
        );
    }

    /* ---------------- the houses' back gardens, each in a low white picket fence ----------------
       (right behind the tall gables the camera cannot see her, so that strip is the houses' own: she walks round it) */
    {
      const GX0 = HOUSES[0][0] - 0.9,
        GX1 = HOUSES[HOUSES.length - 1][0] + 0.9,
        GZ0 = -2.5,
        GZ1 = -5.6,
        fenceMat = P('#f4eee2');
      // one cut-out card per run of fence: a bottom rail with pointed pickets standing on it
      const fence = len => {
        const pts = [
            [0, 0],
            [len, 0]
          ],
          n = Math.max(2, Math.round(len / 0.24)),
          step = len / n;
        for (let i = n - 1; i >= 0; i--) {
          const c = (i + 0.5) * step,
            pw = step * 0.32;
          pts.push([c + pw, 0.1], [c + pw, 0.38], [c, 0.47], [c - pw, 0.38], [c - pw, 0.1]);
        }
        return card(pts, 0.04, fenceMat, edgeMat);
      };
      const run = (x0, z0, x1, z1) => {
        const m = fence(Math.hypot(x1 - x0, z1 - z0));
        m.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
        put(m, x0, H, z0);
      };
      run(GX0, GZ1, GX1, GZ1);
      run(GX0, GZ0, GX0, GZ1);
      run(GX1, GZ0, GX1, GZ1);
      for (let i = 1; i < HOUSES.length; i++) run(HOUSES[i][0] - 0.9, GZ0, HOUSES[i][0] - 0.9, GZ1);
      S.wall((GX0 + GX1) / 2, (GZ0 + GZ1) / 2, (GX1 - GX0) / 2 + 0.05, (GZ0 - GZ1) / 2 + 0.05);
      // washing out to dry in two of the gardens: two poles, a line, a few things pegged on it
      const cloth = ['#f4a6c4', '#8fb0c9', '#e6b748', '#9ed9cf', '#f4eee2'];
      for (const [gi, seed] of [
        [1, 0],
        [4, 2]
      ]) {
        const gx = HOUSES[gi][0],
          gz = -4.1;
        for (const sx of [-0.62, 0.62]) put(box(0.05, 1.05, 0.05, '#8a6a4a'), gx + sx, H + 0.52, gz);
        put(box(1.3, 0.012, 0.012, '#5c4a3a'), gx, H + 1.0, gz);
        for (let k = 0; k < 3; k++) {
          const w = 0.22 + ((k + seed) % 2) * 0.08,
            h = 0.26 + ((k + seed) % 3) * 0.05,
            c = card(
              [
                [-w / 2, 0],
                [w / 2, 0],
                [w / 2, -h],
                [-w / 2, -h]
              ],
              0.02,
              P(cloth[(k + seed) % cloth.length])
            );
          put(c, gx - 0.36 + k * 0.36, H + 1.0, gz);
        }
      }
    }

    /* ---------------- the plane trees: a row along the north road, on its far side ---------------- */
    {
      let i = 0;
      // (the ring from A over D to B goes round clockwise: its outside is on the left)
      for (const e of net.edges.filter(
        q => (q.a.name === 'A' && q.b.name === 'D') || (q.a.name === 'D' && q.b.name === 'B')
      ))
        for (let s = 2.2; s < e.mid.len - 2.2; s += 3.1) {
          const [x, z, hx, hz] = pointAt(e.mid, s),
            tx = x + hz * 1.75,
            tz = z - hx * 1.75;
          if (tz > -4) continue;
          S.cardTree(tx, tz, H, 'plane', PLANE, 3.4 + (i++ % 3) * 0.25, { r: 0.22, tap: () => sfx.rustle() });
        }
    }

    /* ---------------- the pond in the south-west, where the geese live ---------------- */
    root.add(slab(POND, H + 0.005, 0.1, P('#7fbcc0'), P('#9fd3e0')));
    S.floor(null, POND);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      put(
        card(circlePts(0.08, i, 10), 0.02, P('#6f9a62')),
        -8.5 + Math.cos(a) * 2.25,
        H + 0.06 + (i % 3) * 0.05,
        6.2 + Math.sin(a) * 1.5
      );
    }

    /* ---------------- vehicles: folded card ---------------- */
    const wheelGeo = (() => {
      const g = new THREE.CylinderGeometry(0.15, 0.15, 0.1, 8);
      g.rotateX(Math.PI / 2);
      return facet(g);
    })();
    const hubGeo = (() => {
      const g = new THREE.CylinderGeometry(0.06, 0.06, 0.12, 6);
      g.rotateX(Math.PI / 2);
      return facet(g);
    })();
    const addWheels = (g, xs, wid, col = '#4b3d3d', hub = '#f4ecdc', r = 1) => {
      const ws = [];
      for (const x of xs)
        for (const sz of [-1, 1]) {
          const w = new THREE.Mesh(wheelGeo, P(col));
          w.scale.set(r, r, 1);
          w.position.set(x, 0.15 * r, sz * wid * 0.5);
          w.castShadow = true;
          const h = new THREE.Mesh(hubGeo, P(hub));
          h.scale.set(r, r, 1);
          h.position.copy(w.position);
          g.add(w, h);
          ws.push(w);
        }
      return ws;
    };
    /** an open car: a tub with a dip where they sit, a windscreen frame, four wheels. kind 'truck': a flat bed behind */
    const makeCar = (body, trim, o = {}) => {
      const g = new THREE.Group();
      g.userData.live = true;
      const L = o.len || 1.36,
        h = L / 2,
        wid = o.wid || 0.66,
        k = o.k || 1;
      const prof = o.truck
        ? [
            [-h, 0.12],
            [-h - 0.02, 0.44],
            [-h + 0.05, 0.46],
            [-0.12, 0.46],
            [-0.1, 0.62],
            [0.0, 0.64],
            [0.02, 0.3],
            [0.3, 0.3],
            [0.36, 0.42],
            [h - 0.1, 0.42],
            [h, 0.32],
            [h + 0.01, 0.16],
            [h - 0.05, 0.12]
          ]
        : [
            [-h, 0.12],
            [-h - 0.02, 0.34],
            [-h + 0.08, 0.44],
            [-0.4 * k, 0.46],
            [-0.34 * k, 0.3],
            [0.16 * k, 0.3],
            [0.22 * k, 0.4],
            [h - 0.1, 0.4],
            [h, 0.32],
            [h + 0.01, 0.16],
            [h - 0.05, 0.12]
          ];
      const tub = card(prof, wid, P(body), P(body));
      g.add(tub);
      if (o.truck) {
        // the bed's low sides, and what it carries (flowers in pots)
        for (const sz of [-1, 1]) {
          const side = card(
            [
              [-h, 0.44],
              [-0.14, 0.44],
              [-0.14, 0.58],
              [-h, 0.58]
            ],
            0.03,
            P(trim)
          );
          side.position.z = sz * (wid / 2 - 0.02);
          g.add(side);
        }
        for (let i = 0; i < 3; i++) {
          const pot = box(0.16, 0.14, 0.16, '#c9705c');
          pot.position.set(-h + 0.2 + i * 0.2, 0.53, (i % 2 ? 1 : -1) * 0.12);
          g.add(pot);
          const fl = card(circlePts(0.1, 11 + i, 12), 0.02, P(['#e98f8f', '#f4a6c4', '#bba6ea'][i]));
          fl.position.set(-h + 0.2 + i * 0.2, 0.72, (i % 2 ? 1 : -1) * 0.12);
          g.add(fl);
        }
      }
      // the sides by the seat: a door's top edge in the trim colour
      for (const sz of [-1, 1]) {
        const d = card(
          [
            [-0.36 * k, 0.26],
            [0.18 * k, 0.26],
            [0.18 * k, 0.4],
            [-0.36 * k, 0.4]
          ],
          0.03,
          P(trim)
        );
        d.position.z = sz * (wid / 2 + 0.005);
        if (!o.truck) g.add(d);
        const stripe = card(
          [
            [-h + 0.04, 0.2],
            [h - 0.06, 0.2],
            [h - 0.06, 0.25],
            [-h + 0.04, 0.25]
          ],
          0.01,
          P(trim)
        );
        stripe.position.z = sz * (wid / 2 + 0.006);
        g.add(stripe);
        if (o.dots)
          for (const [x, y] of [
            [-0.5, 0.34],
            [0.38, 0.32],
            [0.52, 0.3]
          ]) {
            const dot = card(circlePts(0.04, 5, 10), 0.01, P(o.dots));
            dot.position.set(x * k, y, sz * (wid / 2 + 0.008));
            g.add(dot);
          }
      }
      // the windscreen's frame
      const wf = card(
        [
          [-wid / 2 + 0.04, 0],
          [wid / 2 - 0.04, 0],
          [wid / 2 - 0.06, 0.2],
          [-wid / 2 + 0.06, 0.2]
        ],
        0.03,
        P('#f4ecdc'),
        edgeMat,
        [
          [
            [-wid / 2 + 0.1, 0.04],
            [-wid / 2 + 0.12, 0.16],
            [wid / 2 - 0.12, 0.16],
            [wid / 2 - 0.1, 0.04]
          ]
        ]
      );
      wf.rotation.y = Math.PI / 2;
      wf.rotation.x = 0;
      wf.position.set((o.truck ? 0.34 : 0.22 * k) + 0.02, o.truck ? 0.42 : 0.4, 0);
      g.add(wf);
      // lamps: cream at the front, red at the back
      for (const sz of [-1, 1]) {
        const f = box(0.03, 0.07, 0.1, '#fcf8f1');
        f.position.set(h + 0.01, 0.26, sz * (wid / 2 - 0.12));
        g.add(f);
        const b = box(0.03, 0.06, 0.08, '#e0574f');
        b.position.set(-h - 0.02, 0.3, sz * (wid / 2 - 0.12));
        g.add(b);
      }
      const wheels = addWheels(g, [-h + 0.3, h - 0.3], wid + 0.02);
      return { g, wheels, len: L };
    };

    /* ---------------- the train: a little blue engine and two wagons ---------------- */
    const makeEngine = () => {
      const g = new THREE.Group();
      g.userData.live = true;
      const base = box(1.5, 0.16, 0.68, '#4b3d3d');
      base.position.set(0, 0.3, 0);
      g.add(base);
      const boiler = new THREE.Mesh(
        facet(new THREE.CylinderGeometry(0.27, 0.27, 0.85, 6).rotateZ(Math.PI / 2)),
        P('#5f8fb0')
      );
      boiler.castShadow = true;
      boiler.position.set(0.3, 0.64, 0);
      g.add(boiler);
      const band = new THREE.Mesh(
        facet(new THREE.CylinderGeometry(0.285, 0.285, 0.08, 6).rotateZ(Math.PI / 2)),
        P('#e6b748')
      );
      band.position.set(0.42, 0.64, 0);
      g.add(band);
      const chim = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.11, 0.08, 0.34, 6)), P('#4b3d3d'));
      chim.position.set(0.6, 1.04, 0);
      g.add(chim);
      const front = card(circlePts(0.2, 9, 14), 0.03, P('#e0574f'));
      front.rotation.y = Math.PI / 2;
      front.position.set(0.74, 0.64, 0);
      g.add(front);
      // the cab: a floor, a back wall, posts and a roof (open at the sides, so the frog driving shows)
      const back = box(0.06, 0.62, 0.68, '#5f8fb0');
      back.position.set(-0.72, 0.68, 0);
      g.add(back);
      for (const sz of [-1, 1]) {
        const post = box(0.05, 0.6, 0.05, '#5f8fb0');
        post.position.set(-0.18, 0.68, sz * 0.31);
        g.add(post);
        const low = box(0.56, 0.2, 0.04, '#5f8fb0');
        low.position.set(-0.45, 0.48, sz * 0.32);
        g.add(low);
      }
      const roof = box(0.72, 0.05, 0.8, '#e0574f');
      roof.position.set(-0.44, 1.0, 0);
      g.add(roof);
      const cow = card(
        [
          [0, 0],
          [0.2, 0.18],
          [0.2, 0.26],
          [0, 0.26]
        ],
        0.6,
        P('#e0574f')
      );
      cow.position.set(0.74, 0.12, 0);
      g.add(cow);
      addWheels(g, [-0.48, 0, 0.48], 0.72, '#e0574f', '#4b3d3d', 1.15);
      return g;
    };
    const makeWagon = (col, load) => {
      const g = new THREE.Group();
      g.userData.live = true;
      const base = box(1.1, 0.14, 0.66, '#4b3d3d');
      base.position.set(0, 0.3, 0);
      g.add(base);
      for (const [x, z, w, d] of [
        [0, 0.31, 1.08, 0.04],
        [0, -0.31, 1.08, 0.04],
        [0.52, 0, 0.04, 0.62],
        [-0.52, 0, 0.04, 0.62]
      ]) {
        const s = box(w, 0.3, d, col);
        s.position.set(x, 0.52, z);
        g.add(s);
      }
      if (load === 'logs')
        for (let i = 0; i < 3; i++) {
          const lg = new THREE.Mesh(
            facet(new THREE.CylinderGeometry(0.1, 0.1, 0.95, 6).rotateZ(Math.PI / 2)),
            P('#8d6a48')
          );
          lg.position.set(0, 0.5 + (i === 2 ? 0.16 : 0), i === 2 ? 0 : i ? 0.12 : -0.12);
          g.add(lg);
        }
      else
        for (let i = 0; i < 3; i++) {
          const can = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.09, 0.1, 0.32, 6)), P('#dfe3f2'));
          can.position.set(-0.3 + i * 0.3, 0.55, 0);
          g.add(can);
        }
      addWheels(g, [-0.34, 0.34], 0.7, '#e0574f', '#4b3d3d', 1.0);
      return g;
    };

    // the coach she rides in: open, red, a bench at each end facing forward (her at the front one, her unicorn behind)
    const COACH = 1.75;
    const makeCoach = () => {
      const g = new THREE.Group();
      g.userData.live = true;
      const h = COACH / 2;
      const base = box(COACH, 0.14, 0.7, '#4b3d3d');
      base.position.set(0, 0.3, 0);
      g.add(base);
      const floor = box(COACH - 0.06, 0.04, 0.64, '#c9a27a');
      floor.position.set(0, 0.39, 0);
      g.add(floor);
      // low sides with a cream stripe, and the ends a little higher
      for (const sz of [-1, 1]) {
        const side = box(COACH, 0.2, 0.04, '#e0574f');
        side.position.set(0, 0.5, sz * 0.33);
        g.add(side);
        const st = box(COACH - 0.1, 0.04, 0.045, '#fcf8f1');
        st.position.set(0, 0.52, sz * 0.335);
        g.add(st);
      }
      for (const sx of [-1, 1]) {
        const end = box(0.05, 0.3, 0.7, '#e0574f');
        end.position.set(sx * (h - 0.02), 0.55, 0);
        g.add(end);
      }
      // the benches: a seat and a back each
      for (const bx of [0.42, -0.42]) {
        const seat = box(0.3, 0.06, 0.6, '#8d6a48');
        seat.position.set(bx, 0.5, 0);
        const back = box(0.05, 0.26, 0.6, '#8d6a48');
        back.position.set(bx - 0.17, 0.62, 0);
        g.add(seat, back);
      }
      addWheels(g, [-h + 0.35, h - 0.35], 0.72, '#e0574f', '#4b3d3d', 1.0);
      return g;
    };

    /* ---------------- the train's track: its bed, sleepers and rails, the crossings, the station ---------------- */
    const trackPts = [];
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 2;
      trackPts.push([TRAIN.cx + Math.cos(a) * TRAIN.rx, TRAIN.cz + Math.sin(a) * TRAIN.rz]);
    }
    const track = loop(trackPts, 0.15);
    // (inside a road the bed stays under the asphalt; the rails go over it)
    const roadNear = (x, z) => {
      const n = net.nearest(x, z);
      return n.d < LANE + 0.05; // (the nearest lane's middle is LANE from the road's)
    };
    root.add(slab(strip(track.pts, 1.0, true), H + 0.015, 0.015, P('#b5ada3'), edgeMat));
    for (let s = 0; s < track.len; s += 0.34) {
      const [x, z, hx, hz] = pointAt(track, s);
      if (roadNear(x, z)) continue;
      root.add(
        slab(
          [
            [x - hz * 0.42 - hx * 0.06, z + hx * 0.42 - hz * 0.06],
            [x - hz * 0.42 + hx * 0.06, z + hx * 0.42 + hz * 0.06],
            [x + hz * 0.42 + hx * 0.06, z - hx * 0.42 + hz * 0.06],
            [x + hz * 0.42 - hx * 0.06, z - hx * 0.42 - hz * 0.06]
          ],
          H + 0.04,
          0.025,
          P('#8d6a48'),
          edgeMat
        )
      );
    }
    for (const d of [-0.26, 0.26])
      root.add(slab(strip(offset(track.pts, d, true), 0.05, true), RY + 0.025, 0.04, P('#7a7480'), P('#9a94a0')));
    // where the track crosses a road: a stop on each lane before it, and barriers that come down
    const crossings = [];
    {
      const cut = (a, b, c, d) => {
        const den = (b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]);
        if (Math.abs(den) < 1e-9) return null;
        const t = ((c[0] - a[0]) * (d[1] - c[1]) - (c[1] - a[1]) * (d[0] - c[0])) / den,
          u = ((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / den;
        return t >= 0 && t <= 1 && u >= 0 && u <= 1 ? t : null;
      };
      for (const e of net.edges) {
        const M = e.mid;
        for (let i = 1; i < M.pts.length; i++)
          for (let j = 1; j < track.pts.length; j++) {
            const t = cut(M.pts[i - 1], M.pts[i], track.pts[j - 1], track.pts[j]);
            if (t === null) continue;
            const sRoad = M.cum[i - 1] + t * (M.cum[i] - M.cum[i - 1]),
              [x, z] = pointAt(M, sRoad);
            // the track's own place there
            let best = 0,
              bd = 1e9;
            for (let k = 0; k < track.pts.length; k++) {
              const dd = Math.hypot(track.pts[k][0] - x, track.pts[k][1] - z);
              if (dd < bd) {
                bd = dd;
                best = track.cum[k];
              }
            }
            crossings.push({ x, z, edge: e, sRoad, sTrack: best, open: 1, arms: [], lamps: [] });
          }
      }
    }
    const trainLen = 1.5 + 0.2 + COACH + 0.2 + 1.1 + 0.2 + 1.1;
    let trainS = 0;
    const isClosed = X => {
      // from a while before the engine gets there until the last wagon is past
      let d = X.sTrack - trainS;
      d = ((d % track.len) + track.len) % track.len; // how far ahead of the engine the crossing is
      return d < 4.2 || d > track.len - trainLen - 1.0;
    };
    for (const X of crossings) {
      X.la = new THREE.MeshBasicMaterial({ color: '#5c4848', fog: false });
      X.lb = new THREE.MeshBasicMaterial({ color: '#5c4848', fog: false });
      // a stop on each lane of the road before the track
      for (const lane of X.edge.lanes) {
        let sx = 0,
          bd = 1e9;
        for (let k = 0; k < lane.pts.length; k++) {
          const dd = Math.hypot(lane.pts[k][0] - X.x, lane.pts[k][1] - X.z);
          if (dd < bd) {
            bd = dd;
            sx = lane.cum[k];
          }
        }
        lane.stops.push({ s: sx - 1.35, closed: () => X.shut });
        X.stopOn = X.stopOn || [];
        X.stopOn.push([lane, sx]);
        // the barrier on the right of the lane, before the track: a post, an arm, two lamps facing the camera
        const [lx, lz, hx, hz] = pointAt(lane, sx - 0.85),
          px = lx - hz * 0.85,
          pz = lz + hx * 0.85;
        const g = new THREE.Group();
        g.position.set(px, H, pz);
        root.add(g);
        const post = box(0.08, 0.9, 0.08, '#fcf8f1');
        post.position.y = 0.45;
        g.add(post);
        const lampBoard = card(
          [
            [-0.2, 0],
            [0.2, 0],
            [0.2, 0.16],
            [-0.2, 0.16]
          ],
          0.04,
          P('#3d3946')
        );
        lampBoard.position.set(0, 0.92, 0.05);
        g.add(lampBoard);
        for (const [dx, m] of [
          [-0.1, X.la],
          [0.1, X.lb]
        ]) {
          const d = new THREE.Mesh(new THREE.CircleGeometry(0.06, 14), m);
          d.position.set(dx, 1.0, 0.075);
          g.add(d);
        }
        // the arm: pivots at the post's top and swings down across the lane (towards the road's middle)
        const pivot = new THREE.Group();
        pivot.userData.live = true;
        pivot.position.set(0, 0.78, 0);
        pivot.rotation.y = Math.atan2(-hx, -hz) + Math.PI / 2; // (its +x towards the road's middle: the lane's left)
        g.add(pivot);
        const arm = new THREE.Group();
        pivot.add(arm);
        for (let k = 0; k < 5; k++) {
          const seg = card(
            [
              [k * 0.22, -0.04],
              [(k + 1) * 0.22, -0.04],
              [(k + 1) * 0.22, 0.04],
              [k * 0.22, 0.04]
            ],
            0.03,
            P(k % 2 ? '#fcf8f1' : '#e0574f')
          );
          arm.add(seg);
        }
        X.arms.push(arm);
        S.solid({ x: px, z: pz, r: 0.12 });
      }
    }
    // the station: a platform by the track's north bend, a little house behind it with a clock
    {
      const st = TRAIN.cz - TRAIN.rz - 0.95;
      root.add(
        slab(
          [
            [TRAIN.cx - 2.0, st + 0.45],
            [TRAIN.cx + 2.0, st + 0.45],
            [TRAIN.cx + 2.0, st - 0.55],
            [TRAIN.cx - 2.0, st - 0.55]
          ],
          H + 0.18,
          0.18,
          P('#d8cfc0'),
          edgeMat
        )
      );
      S.floor(H + 0.18, [
        [TRAIN.cx - 2.0, st + 0.45],
        [TRAIN.cx + 2.0, st + 0.45],
        [TRAIN.cx + 2.0, st - 0.55],
        [TRAIN.cx - 2.0, st - 0.55]
      ]);
      const hs = card(
        [
          [-1.1, 0],
          [1.1, 0],
          [1.1, 1.3],
          [0, 1.9],
          [-1.1, 1.3]
        ],
        1.0,
        P('#f4ecdc'),
        edgeMat
      );
      hs.position.set(TRAIN.cx, H, st - 1.15);
      root.add(hs);
      const roofL = box(1.3, 0.06, 1.2, '#c9705c');
      roofL.position.set(TRAIN.cx - 0.55, H + 1.62, st - 1.15);
      roofL.rotation.z = Math.atan2(0.6, 1.1);
      root.add(roofL);
      const roofR = roofL.clone();
      roofR.position.x = TRAIN.cx + 0.55;
      roofR.rotation.z = -Math.atan2(0.6, 1.1);
      root.add(roofR);
      put(card(circlePts(0.2, 4, 20), 0.03, P('#fcf8f1')), TRAIN.cx, H + 1.35, st - 0.64);
      put(
        card(
          [
            [-0.01, 0],
            [0.01, 0],
            [0.01, 0.15],
            [-0.01, 0.15]
          ],
          0.01,
          P('#4b3d3d')
        ),
        TRAIN.cx,
        H + 1.35,
        st - 0.62
      );
      put(
        card(
          [
            [0, -0.01],
            [0.11, -0.01],
            [0.11, 0.01],
            [0, 0.01]
          ],
          0.01,
          P('#4b3d3d')
        ),
        TRAIN.cx,
        H + 1.35,
        st - 0.62
      );
      const dr = card(
        [
          [-0.22, 0],
          [0.22, 0],
          [0.22, 0.7],
          [-0.22, 0.7]
        ],
        0.03,
        P('#5f8fb0')
      );
      put(dr, TRAIN.cx - 0.5, H + 0.18, st - 0.64);
      S.wall(TRAIN.cx, st - 1.15, 1.1, 0.5);
    }
    // where on the track the station's stop is (its north bend: the top of the oval)
    let stationS = 0;
    {
      let bz = 1e9;
      for (let k = 0; k < track.pts.length; k++)
        if (track.pts[k][1] < bz) {
          bz = track.pts[k][1];
          stationS = track.cum[k];
        }
    }
    // (the engine stops a little past the platform's middle, so that the coach behind it stands at the platform)
    const GAP = [
      1.5 / 2 + 0.2 + COACH / 2,
      1.5 / 2 + 0.2 + COACH + 0.2 + 1.1 / 2,
      1.5 / 2 + 0.2 + COACH + 0.2 + 1.1 + 0.2 + 1.1 / 2
    ];
    stationS = (stationS + GAP[0] - 0.2) % track.len;

    /* ---------------- everybody on wheels ---------------- */
    const laneOf = (a, b) => net.lanes.find(L => L.from.name === a && L.to.name === b);
    const drivers = [];
    const addDriver = (name, spec, body, trim, lane, s, o = {}) => {
      const car = makeCar(body, trim, o);
      root.add(car.g);
      S.glue(car.g);
      const f = S.figure(name, spec);
      // (level in the seat, as the car is: not up and down with the road's paint under it)
      f.floatY = RY;
      const v = T.add({ name, len: car.len, vmax: o.vmax || 2.1, car, fig: f, seat: o.truck ? 0.12 : -0.05 }, lane, s);
      v.solid = S.solid({ x: v.x, z: v.z, r: 0.5, of: [name] });
      f.onTap = () => greet(v);
      S.tap(car.g, () => greet(v));
      drivers.push(v);
      return v;
    };
    let waveT = new Map();
    const greet = v => {
      sfx.beep(v.pitch || 1);
      waveT.set(v, 1.4);
    };
    const fox = addDriver('vos', VERKEER.fox, '#d9675a', '#fcf8f1', laneOf('A', 'C'), 3);
    fox.pitch = 1.1;
    addDriver('varken', VERKEER.pig, '#9ed9cf', '#f4a6c4', laneOf('D', 'B'), 6);
    const mouse = addDriver('muis', VERKEER.mouse, '#e6b748', '#fcf8f1', laneOf('B', 'F'), 4, {
      len: 1.0,
      wid: 0.54,
      k: 0.75,
      vmax: 1.8
    });
    mouse.pitch = 1.5;
    const bear = addDriver('beer', VERKEER.bear, '#e6b748', '#c9705c', laneOf('F', 'A'), 8, {
      truck: true,
      len: 1.6,
      vmax: 1.8
    });
    bear.pitch = 0.7;

    // the bike path: the rabbit on her bicycle and the hedgehog on his kick scooter, round and round
    const riders = [];
    for (const [name, spec, s, vmax] of [
      ['konijn', VERKEER.rabbit, 0, 1.5],
      ['egel', VERKEER.hedgehog, bikeLoop.len / 2, 1.2]
    ]) {
      const f = S.figure(name, spec);
      const v = T.add({ name, len: 0.9, vmax, track: 'bike', fig: f, wide: 0.4 }, bikeLoop, s);
      f.onTap = () => {
        sfx.bell();
        v.ring = 1.2;
      };
      riders.push(v);
    }

    // the train: the engine drives its loop; the wagons follow it at their distance
    const engine = makeEngine();
    root.add(engine);
    S.glue(engine);
    const coach = makeCoach();
    const wagons = [coach, makeWagon('#e6b748', 'logs'), makeWagon('#9ed9cf', 'cans')];
    for (const w of wagons) {
      root.add(w);
      S.glue(w);
    }
    const frog = S.figure('kikker', VERKEER.frog);
    let dwell = 0,
      departed = true,
      chug = 0;
    const train = T.add(
      {
        name: 'trein',
        len: 1.5,
        vmax: 2.0,
        track: 'rail',
        seesAll: true,
        seenByAll: true,
        wide: 0.55,
        want: v => {
          // the station: it slows and stops at the platform, waits, toots, and goes
          let d = stationS - v.s;
          d = ((d % track.len) + track.len) % track.len;
          if (!departed && d < 0.05 + v.v * 0.02) {
            if (dwell <= 0) dwell = rmode === 'ride' ? (offWanted ? 6 : 5) : 20;
            return 0;
          }
          if (departed && d > 3 && d < track.len - 3) departed = false;
          return Math.min(v.vmax, Math.sqrt(2 * 2.5 * Math.max(0, d - 0.02)) + (departed ? 9 : 0));
        }
      },
      track,
      stationS + track.len * 0.5
    );
    const wagonV = wagons.map((g, i) =>
      T.add(
        { name: 'wagon' + i, len: i ? 1.1 : COACH, track: 'rail', frozen: true, seenByAll: true, wide: 0.55, g },
        track,
        0
      )
    );
    // (a tap on the train: a toot or a chug, and she goes to the platform to ride it: below)
    S.tap(engine, () => {
      sfx.toot();
      board();
    });
    wagons.forEach((w, i) =>
      S.tap(
        w,
        () => {
          if (i) sfx.chug();
          board();
        },
        i ? undefined : 'koets'
      )
    );

    /* ---------------- her car, and the unicorn's trailer ---------------- */
    const mine = makeCar('#f4a6c4', '#fcf8f1', { dots: '#fcf8f1' });
    root.add(mine.g);
    // her car's filler cap, on its back deck on the kerb side
    {
      const cap = new THREE.Mesh(facet(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 8)), P('#8a8693'));
      cap.position.set(-0.47, 0.45, 0.2);
      mine.g.add(cap);
    }
    for (const w of mine.wheels) w.userData.live = true;
    S.glue(mine.g);
    const trailer = (() => {
      const g = new THREE.Group();
      g.userData.live = true;
      const floor = box(1.2, 0.08, 0.72, '#bba6ea');
      floor.position.set(0, 0.26, 0);
      g.add(floor);
      for (const [x, z, w, d] of [
        [0, 0.34, 1.2, 0.04],
        [0, -0.34, 1.2, 0.04],
        [-0.58, 0, 0.04, 0.68]
      ]) {
        const s = box(w, 0.36, d, '#bba6ea');
        s.position.set(x, 0.46, z);
        g.add(s);
      }
      const bar = box(0.5, 0.04, 0.04, '#4b3d3d');
      bar.position.set(0.82, 0.24, 0);
      g.add(bar);
      for (const sz of [-1, 1]) {
        const w = new THREE.Mesh(wheelGeo, P('#4b3d3d'));
        w.position.set(0, 0.15, sz * 0.4);
        g.add(w);
        const st = card(
          [
            [-0.5, 0.36],
            [0.5, 0.36],
            [0.5, 0.42],
            [-0.5, 0.42]
          ],
          0.01,
          P('#fcf8f1')
        );
        st.position.z = sz * 0.365;
        g.add(st);
      }
      return g;
    })();
    root.add(trailer);
    S.glue(trailer);
    const startLane = laneOf('A', 'F'),
      startS = (() => {
        let best = 0,
          bd = 1e9;
        for (let k = 0; k < startLane.pts.length; k++) {
          const d = Math.abs(startLane.pts[k][0] - (ZEBRA_X - 3.2));
          if (d < bd) {
            bd = d;
            best = startLane.cum[k];
          }
        }
        return best;
      })();
    let mode = null, // null (parked), 'in', 'drive', 'park', 'out'
      t = 0,
      route = null, // { lanes: [...], to: lane, s }: on her way to the garage by the roads
      push = null, // her stick, in the world's measure
      tpush = null, // (the tests' stick)
      aim = null, // a place the car drives itself towards (the tests; off the road towards it, after a tap on the garage)
      wantOut = false,
      honks = 0,
      drives = 0,
      bumps = 0;
    const me = T.add(
      {
        name: 'auto',
        len: mine.len,
        vmax: 3.0,
        lat: 0.75,
        latTo: 0.75,
        seenByAll: true,
        want: v => {
          if (mode !== 'drive') return 0;
          if (gmode) return garageWant(v);
          // (out where the car may stand: on from the crossing a little first)
          if (wantOut) return me.seg.kind === 'lane' && !nearStop() ? 0 : 1.2;
          if (route) {
            if (v.seg === route.to) {
              const d = route.s - v.s;
              if (d < 0.1) {
                route = null;
                return 0;
              }
              return Math.min(v.vmax, Math.sqrt(2 * 3 * d));
            }
            return v.vmax;
          }
          return 0;
        },
        choose: lane => chooseNext(lane)
      },
      startLane,
      startS
    );
    const trailV = T.add({ name: 'aanhanger', len: 1.2, frozen: true, seenByAll: true }, startLane, startS);
    const mySolid = S.solid({ x: 0, z: 0, r: 0 }),
      trailSolid = S.solid({ x: 0, z: 0, r: 0 });
    // which way at the next junction: the way to the garage, or straight on
    function chooseNext(lane) {
      const outs = lane.to.out.filter(n => n !== lane.rev);
      if (!outs.length) return lane.rev;
      if (route) {
        const i = route.lanes.indexOf(lane);
        const n = i >= 0 ? route.lanes[i + 1] : route.lanes[0];
        if (n && outs.includes(n)) return n;
      }
      const [, , hx, hz] = pointAt(lane, lane.len);
      let best = outs[0],
        bs = -9;
      for (const n of outs) {
        const [x0, z0] = pointAt(n, 0),
          [x1, z1] = pointAt(n, Math.min(n.len, 2.5)),
          l = Math.hypot(x1 - x0, z1 - z0) || 1,
          sc = ((x1 - x0) * hx + (z1 - z0) * hz) / l;
        if (sc > bs) {
          bs = sc;
          best = n;
        }
      }
      return best;
    }

    /* ---------------- driving freely ----------------
       (Oscar, 2026-12-05: "we can only stay on the road, the controls are counterintuitive, why not let us drive freely")
       Her car goes where the stick points, or towards a finger held on the ground, or to where a tap was: anywhere the
       ground is flat and free, on the roads and over the grass. It turns as a car does, a little even standing still, and
       backs up by itself when she points away from a wall it stands against. It stops for houses, fences, trees, the others
       and whoever walks, for a red light and a shut crossing while it drives along a road towards them (steering away
       always works), and a shut barrier is solid. Only the garage visit, the way to it after a tap, and pulling in at the
       kerb put it on a lane of the traffic; her next push takes it off again. */
    const FREE = { kind: 'free', stops: [], len: 1e9 };
    trailV.seg = FREE;
    const VMAX = 3.0,
      TL = 0.79; // (from the car's back to the trailer's middle)
    const wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    let drawnA = Math.atan2(-me.hz, me.hx), // the way the car is drawn (it turns smoothly when a lane takes it over)
      camH = [me.hx, me.hz], // the camera's sense of where she is heading (eased: a quick turn never swings the camera)
      backT = 0,
      stuckT = 0,
      outT = 0,
      outAt = null;
    const detach = () => {
      for (const n of Object.values(net.nodes)) n.busy.delete(me);
      Object.assign(me, { frozen: true, seg: FREE, s: 0, going: false, lat: 0, latTo: 0, waiting: null });
      route = null;
    };
    const attach = (lane, s, lat, latTo = 0) => {
      Object.assign(me, { frozen: false, seg: lane, s, lat, latTo, going: false, v: Math.max(0, me.v), waiting: null });
      me.next = chooseNext(lane);
    };
    // where on a lane a point is: how far along, and how far to its right (as `lat`)
    const fit = (L, x, z) => {
      let bs = 0,
        bd = 1e9,
        bx = 0,
        bz = 0;
      for (let i = 1; i < L.pts.length; i++) {
        const [ax, az] = L.pts[i - 1],
          [cx, cz] = L.pts[i],
          ex = cx - ax,
          ez = cz - az,
          l2 = ex * ex + ez * ez || 1,
          k = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / l2)),
          px = ax + ex * k,
          pz = az + ez * k,
          d = Math.hypot(px - x, pz - z);
        if (d < bd) {
          bd = d;
          bs = L.cum[i - 1] + k * Math.sqrt(l2);
          bx = px;
          bz = pz;
        }
      }
      const [, , hx, hz] = pointAt(L, bs);
      return { lane: L, s: bs, d: bd, hx, hz, lat: (x - bx) * -hz + (z - bz) * hx };
    };
    // the lane of the road she is on that goes her way (the nearest one), or null
    const laneHere = (need = 0.6) => {
      const n = net.nearest(me.x, me.z);
      if (!n || n.d > 1.4) return null;
      let best = null;
      for (const L of [n.lane, n.lane.rev]) {
        if (!L) continue;
        const f = fit(L, me.x, me.z),
          dot = f.hx * me.hx + f.hz * me.hz;
        if (dot > need && (!best || dot > best.dot)) best = { ...f, dot };
      }
      return best;
    };
    // what she stops for while she drives along a road: a red light, a shut crossing, geese on the zebra
    const stopFor = f => {
      me.waiting = null;
      if (!f || Math.abs(f.lat) > 0.55) return 9;
      let cap = 9;
      const L = f.lane;
      if (L.to.lit) {
        const d = L.len - f.s - me.len / 2 + 0.25,
          c = lightOf(L.to, L.axis);
        if (d > -0.2 && d < 3.5 && (c === 'r' || (c === 'a' && d > (me.v * me.v) / 10 + 0.15))) {
          cap = Math.sqrt(10 * Math.max(0, d));
          me.waiting = 'light';
        }
      }
      for (const st of L.stops || []) {
        const d = st.s - f.s;
        if (d > -0.05 && d < 4 && st.closed()) {
          cap = Math.min(cap, Math.sqrt(10 * Math.max(0, d)));
          me.waiting = 'train';
        }
      }
      return cap;
    };
    // (how near a point is to a line: the rails, the bike path)
    const lineD = (L, x, z) => {
      let d = 1e9;
      for (let i = 0; i < L.pts.length; i += 2) d = Math.min(d, Math.hypot(L.pts[i][0] - x, L.pts[i][1] - z));
      return d;
    };
    // (a car left here would stop the train or the bikes for ever)
    // (every end and middle of the car and the trailer: the others brake for anything this near their way, and the geese
    // walk their line whatever stands on it. At the kerb a car stands 0.75 from its lane's middle: out of the way)
    const inTheWay = () =>
      [
        [me.x, me.z],
        [me.x + me.hx * 0.62, me.z + me.hz * 0.62],
        [me.x - me.hx * 0.62, me.z - me.hz * 0.62],
        [trailV.x, trailV.z],
        [trailV.x + trailV.hx * 0.5, trailV.z + trailV.hz * 0.5],
        [trailV.x - trailV.hx * 0.58, trailV.z - trailV.hz * 0.58]
      ].some(
        ([x, z]) =>
          lineD(track, x, z) < 0.9 ||
          lineD(bikeLoop, x, z) < 0.75 ||
          lineD(gooseLine, x, z) < 0.7 ||
          net.nearest(x, z).d < 0.65 ||
          Object.values(net.nodes).some(n => Math.hypot(n.x - x, n.z - z) < 2.1)
      );
    // (sticks: from a back to a front)
    const ptSeg = (px, pz, ax, az, bx, bz) => {
      const ex = bx - ax,
        ez = bz - az,
        l2 = ex * ex + ez * ez || 1,
        k = Math.max(0, Math.min(1, ((px - ax) * ex + (pz - az) * ez) / l2));
      return Math.hypot(ax + ex * k - px, az + ez * k - pz);
    };
    const side = (ax, az, bx, bz, px, pz) => Math.sign((bx - ax) * (pz - az) - (bz - az) * (px - ax));
    const segSeg = (a, b) => {
      if (
        side(a[0], a[1], a[2], a[3], b[0], b[1]) * side(a[0], a[1], a[2], a[3], b[2], b[3]) < 0 &&
        side(b[0], b[1], b[2], b[3], a[0], a[1]) * side(b[0], b[1], b[2], b[3], a[2], a[3]) < 0
      )
        return 0;
      return Math.min(
        ptSeg(a[0], a[1], b[0], b[1], b[2], b[3]),
        ptSeg(a[2], a[3], b[0], b[1], b[2], b[3]),
        ptSeg(b[0], b[1], a[0], a[1], a[2], a[3]),
        ptSeg(b[2], b[3], a[0], a[1], a[2], a[3])
      );
    };
    const stick = o => [
      o.x - o.hx * o.len * 0.5,
      o.z - o.hz * o.len * 0.5,
      o.x + o.hx * o.len * 0.5,
      o.z + o.hz * o.len * 0.5
    ];
    // can the car stand here: flat ground, nothing solid, no shut barrier
    const groundOk = (x, z) => {
      const h = S.heightAt(ox + x, oz + z);
      if (h === null || h === undefined || Math.abs(h - H) > 0.08 || !S.free(ox + x, oz + z, H)) return false;
      for (const X of crossings)
        if (X.open < 0.9 && Math.hypot(x - X.x, z - X.z) < 1.6 && lineD(track, x, z) < 0.55) return false;
      return true;
    };
    const BODY = [
        [0.64, 0.26],
        [0.64, -0.26],
        [-0.62, 0.26],
        [-0.62, -0.26],
        [0, 0.26],
        [0, -0.26]
      ],
      TBODY = [
        [0.5, 0.3],
        [0.5, -0.3],
        [-0.58, 0.3],
        [-0.58, -0.3]
      ];
    // how much the car and its trailer would run into things standing at (x, z) heading `a`: points in something solid,
    // and how far into the others' cars and whoever walks
    const trailerFor = (x, z, hx, hz) => {
      const bx = x - hx * 0.66,
        bz = z - hz * 0.66,
        dx = bx - trailV.x,
        dz = bz - trailV.z,
        l = Math.hypot(dx, dz) || 1;
      return [bx - (dx / l) * TL, bz - (dz / l) * TL, dx / l, dz / l];
    };
    const clash = (x, z, a) => {
      const hx = Math.cos(a),
        hz = -Math.sin(a),
        [tx, tz, thx, thz] = trailerFor(x, z, hx, hz);
      let solid = 0,
        pen = 0;
      for (const [u, w] of BODY) if (!groundOk(x + hx * u - hz * w, z + hz * u + hx * w)) solid++;
      for (const [u, w] of TBODY) if (!groundOk(tx + thx * u - thz * w, tz + thz * u + thx * w)) solid++;
      const car = [x - hx * 0.62, z - hz * 0.62, x + hx * 0.62, z + hz * 0.62],
        tr = [tx - thx * 0.55, tz - thz * 0.55, tx + thx * 0.5, tz + thz * 0.5];
      for (const o of T.all) {
        if (o === me || o === trailV || o.ghost) continue;
        if (Math.abs(o.x - x) > 4 || Math.abs(o.z - z) > 4) continue;
        const need = 0.3 + (o.wide || 0.5) * 0.6,
          os = stick(o);
        pen += Math.max(0, need - segSeg(car, os)) + Math.max(0, need - 0.04 - segSeg(tr, os));
      }
      for (const p of T.peds) {
        const r = (p.r || 0.3) + 0.3;
        pen += Math.max(0, r - ptSeg(p.x, p.z, ...car)) + Math.max(0, r - 0.05 - ptSeg(p.x, p.z, ...tr));
      }
      return { solid, pen };
    };
    // one step of driving: towards `dir` (a way in the world's measure, or null: let go)
    const freeStep = (dt, dir, vcap = 9) => {
      const ha = Math.atan2(-me.hz, me.hx),
        cap = stopFor(laneHere());
      let tv = 0,
        d = 0;
      if (dir) {
        d = wrap(Math.atan2(-dir[1], dir[0]) - ha);
        // (pointing far behind her: round in a tight turn)
        tv = Math.abs(d) < 2.3 ? VMAX * Math.max(0.33, Math.cos(d)) : 1.0;
        tv = Math.min(tv, cap, vcap);
      }
      if (backT > 0) {
        backT -= dt;
        tv = -0.8;
      }
      me.v += Math.sign(tv - me.v) * Math.min(Math.abs(tv - me.v), (tv > me.v && me.v >= 0 ? 2.4 : 5) * dt);
      const rate = Math.min(2.6, 1.0 + Math.abs(me.v) * 0.8),
        turn = Math.sign(d) * Math.min(Math.abs(d), rate * dt),
        ds = me.v * dt;
      if (Math.abs(ds) < 1e-5 && Math.abs(turn) < 1e-5) return;
      const now = clash(me.x, me.z, ha);
      const tryPose = (a, s) => {
        const x = me.x + Math.cos(a) * s,
          z = me.z - Math.sin(a) * s,
          c = clash(x, z, a);
        // (a graze is let by: sliding past a stopped train, the trailer's corner came that near its engine)
        return c.solid <= now.solid && (c.pen <= now.pen + 1e-4 || c.pen < 0.1) ? { x, z, a, s } : null;
      };
      // straight on as she steers; along a wall (a little more turned, either way); turning where it stands
      const sd = Math.sign(d) || 1;
      const p =
        tryPose(ha + turn, ds) ||
        (Math.abs(ds) > 1e-5 &&
          (tryPose(ha + turn + sd * rate * dt, ds * 0.6) || tryPose(ha + turn - sd * rate * dt, ds * 0.6))) ||
        (Math.abs(turn) > 1e-5 && tryPose(ha + turn, 0));
      if (p) {
        me.x = p.x;
        me.z = p.z;
        me.hx = Math.cos(p.a);
        me.hz = -Math.sin(p.a);
        if (p.s !== ds) me.v *= 0.6;
        if (p.s === 0) me.v = 0;
        stuckT = 0;
        return;
      }
      // against something: stop (a bump if she was going), and if she points away from it, back up a little
      if (Math.abs(me.v) > 0.8) {
        sfx.tick();
        bumps++;
      }
      me.v = 0;
      if (backT > 0) backT = 0;
      else if (dir && Math.abs(d) > 0.5 && (stuckT += dt) > 0.4) {
        backT = 0.8;
        stuckT = 0;
      }
    };

    // the trailer: pulled along by its bar, it follows where the car's back has been and cuts the corners a little
    const resetTrail = () => {
      trailV.x = me.x - me.hx * (0.66 + TL);
      trailV.z = me.z - me.hz * (0.66 + TL);
      drawnA = Math.atan2(-me.hz, me.hx);
    };
    resetTrail();
    const placeTrailer = () => {
      const [tx, tz, thx, thz] = trailerFor(me.x, me.z, Math.cos(drawnA), -Math.sin(drawnA));
      trailV.x = tx;
      trailV.z = tz;
      trailV.hx = thx;
      trailV.hz = thz;
      trailV.lat = me.lat;
      trailer.position.set(tx, RY - 0.02, tz);
      trailer.rotation.y = Math.atan2(-thz, thx);
    };

    // getting in: she walks to the free side of her car, climbs in, her unicorn hops into the trailer
    let from = null,
      ufrom = null;
    const walkable = ([x, z]) => {
      const h = S.heightAt(ox + x, oz + z);
      return h !== null && h !== undefined && S.free(ox + x, oz + z, h);
    };
    const kerbSpot = () => {
      const r = [me.x - me.hz * 0.85, me.z + me.hx * 0.85],
        l = [me.x + me.hz * 0.85, me.z - me.hx * 0.85];
      return walkable(r) || !walkable(l) ? r : l;
    };
    const getIn = () => {
      if (mode || S.playing()) return;
      const [kx, kz] = kerbSpot();
      S.walkThen(
        ox + kx,
        oz + kz,
        () => {
          if (mode || S.playing()) return;
          mode = 'in';
          t = 0;
          from = [girl.x, girl.z];
          ufrom = [uni.x, uni.z, uni.y || 0];
          drives++;
          toy.look = [ox + me.x, oz + me.z];
          S.play(toy);
        },
        0.5
      );
    };
    S.tap(mine.g, getIn, 'auto');
    S.tap(trailer, getIn);
    let seated = null;
    const seat = (girlToo = true) => {
      seated = girlToo;
      if (girlToo) seatGirl();
      if (!uni.away) {
        uni.busy = true;
        uni.x = ox + trailV.x;
        uni.z = oz + trailV.z;
        uni.lift = 0.3;
        uni.view = 'side';
        uni.walking = false;
        if (Math.abs(trailV.hx) > 0.25) uni.face = Math.sign(trailV.hx);
      }
    };
    const seatGirl = () => {
      const hx = Math.cos(drawnA),
        hz = -Math.sin(drawnA);
      girl.x = ox + me.x - hx * 0.12;
      girl.z = oz + me.z - hz * 0.12 + 0.02;
      girl.lift = 0.16;
      girl.poseName = 'sit';
      girl.view = 'side';
      girl.walking = false;
      if (Math.abs(hx) > 0.25) girl.face = Math.sign(hx);
    };
    // out, off the road: where she stops is where the car stays, unless that is on the rails or by nothing she can hop to
    // a way along a lane, drawing her `to` its middle (0) or its kerb (0.75)
    const along = (f, to) => {
      const k = to - f.lat,
        x = f.hx * 1.6 - f.hz * k,
        z = f.hz * 1.6 + f.hx * k,
        l = Math.hypot(x, z) || 1;
      return [x / l, z / l];
    };
    // first somewhere she may leave the car. On a road: onto the middle of her lane, and from there the lane pulls in
    // at the kerb as the others park (past a junction or a crossing first, waiting its turn there). Off the road: on a
    // little while the car or trailer is near a road, the rails, the bike path or the geese's way, or she has no room to
    // hop out. Stuck on the way (against a wall, say): she stays in
    const outFree = dt => {
      // (stuck, that is: not going and not waiting for a light, a train or the geese)
      if (Math.abs(me.v) < 0.05 && !me.waiting) outT += dt;
      if (outT > 3) {
        wantOut = false;
        sfx.tick();
        return;
      }
      const f = laneHere(-2);
      if (f && f.d < 1.4) {
        if (Math.abs(f.lat) < 0.3 && f.dot > 0.8 && f.s > 0.3 && f.s < f.lane.len - 0.3)
          attach(f.lane, f.s, f.lat, f.lat);
        else freeStep(dt, along(f, 0), 1.2);
        return;
      }
      if (inTheWay() || !walkable(kerbSpot())) {
        freeStep(dt, [me.hx, me.hz], 1.2);
        return;
      }
      freeStep(dt, null);
      if (Math.abs(me.v) < 0.02) {
        outT = 0;
        mode = 'out';
        t = 0;
        outAt = kerbSpot();
        from = [ox + me.x - me.hx * 0.12, oz + me.z - me.hz * 0.12];
      }
    };
    const DRIVE = { span: 12.5, tall: 8.5, rise: 0.36, riseTall: 0.5, dof: 0.4, range: 4, fx: 1, fz: 1, lag: 1 },
      HIGH = { span: 12.5, tall: 8.5, rise: 0.72, riseTall: 0.85, dof: 0.4, range: 4, fx: 1, fz: 1, lag: 1 },
      WAIT = { span: 9, tall: 7, rise: 0.22, riseTall: 0.32, ly: 0.6, dof: 0.5, range: 3, fx: 1, fz: 1, lag: 1 };
    const toy = {
      look: [0, 0],
      shot: DRIVE,
      rate: 1,
      steer: true,
      at: () => [ox + me.x, oz + me.z],
      get off() {
        return mode === 'drive' && !gmode ? () => ((wantOut = true), (outT = 0)) : null;
      },
      tip: {},
      // a tap near her is hers (out); on her car or trailer the horn; on the pump or the wash: there; on the ground: drive
      // there (the game steers her towards it, as it steers the boat)
      touch(d, cx, cy) {
        if (mode !== 'drive') return false;
        const [sx, sy] = S.onScreen(ox + me.x, 0.4, oz + me.z) || [-999, -999],
          [tx, ty] = S.onScreen(ox + trailV.x, 0.5, oz + trailV.z) || [-999, -999];
        if (Math.hypot(cx - sx, cy - sy) < 46 || Math.hypot(cx - tx, cy - ty) < 40) {
          sfx.beep();
          honks++;
          for (const v of drivers) if (Math.hypot(v.x - me.x, v.z - me.z) < 5) waveT.set(v, 1.4);
          return true;
        }
        if (gmode) return true;
        if (garageTapped(cx, cy)) {
          goGarage();
          return true;
        }
        aim = null;
        return false;
      },
      step(dt, inp) {
        t += dt;
        if (mode !== 'drive' && mode !== 'park') T.step(dt);
        if (mode === 'in') {
          const k = Math.min(1, t / 0.55),
            sx = ox + me.x - me.hx * 0.12,
            sz = oz + me.z - me.hz * 0.12 + 0.02;
          girl.x = from[0] + (sx - from[0]) * k;
          girl.z = from[1] + (sz - from[1]) * k;
          girl.lift = Math.sin(k * Math.PI) * 0.45 + 0.16 * k;
          girl.poseName = k > 0.5 ? 'sit' : null;
          girl.view = 'side';
          if (!uni.away) {
            const ku = Math.min(1, t / 0.8);
            uni.busy = true;
            uni.x = ufrom[0] + (ox + trailV.x - ufrom[0]) * ku;
            uni.z = ufrom[1] + (oz + trailV.z - ufrom[1]) * ku;
            uni.lift = Math.sin(ku * Math.PI) * 0.8 + 0.3 * ku;
            if (ku >= 1) uni.lift = 0.3;
          }
          if (t > 0.85) {
            mode = 'drive';
            t = 0;
            wantOut = false;
            aim = null;
            if (!me.frozen) detach();
            sfx.beep();
          }
          follow(dt);
          return;
        }
        if (mode === 'drive' || mode === 'park') {
          if (inp.act && mode === 'drive' && !gmode && !wantOut) {
            wantOut = true;
            outT = 0;
          }
          const stick = inp.move || tpush;
          push = stick && !wantOut && !gmode ? stick : null;
          if (push) {
            aim = null;
            gwant = false;
            // (her own push takes the car off a lane the way to the garage had put it on)
            if (!me.frozen && mode === 'drive') detach();
          }
          if (me.frozen) {
            // driving freely
            if (wantOut && mode === 'drive') outFree(dt);
            else {
              let dir = push;
              if (!dir && gwant) {
                // (after a tap on the garage: to the nearest road, onto the middle of its lane her way, and only then
                // along the roads on the lane)
                const f = laneHere(-2);
                if (f && f.d < 0.3 && Math.abs(f.lat) < 0.3 && f.dot > 0.8 && f.s > 0.3 && f.s < f.lane.len - 0.3) {
                  attach(f.lane, f.s, f.lat, 0);
                  goTo(GL, PUMP_S - 3.4);
                  gwant = true;
                } else if (f && f.d < 1.4) dir = along(f, 0);
                else {
                  const n = net.nearest(me.x, me.z),
                    [px, pz] = pointAt(n.lane, n.s),
                    l = Math.hypot(px - me.x, pz - me.z) || 1;
                  dir = [(px - me.x) / l, (pz - me.z) / l];
                }
              }
              if (!dir && aim) {
                const dx = aim[0] - me.x,
                  dz = aim[1] - me.z,
                  l = Math.hypot(dx, dz);
                if (l < 1.0) aim = null;
                else dir = [dx / l, dz / l];
              }
              if (me.frozen) freeStep(dt, dir);
              // the garage: she drives onto its lay-by, going west along the south road
              if (me.frozen && mode === 'drive' && !gmode) {
                const g = fit(GL, me.x, me.z);
                if (
                  g.s > PUMP_S - 4.6 &&
                  g.s < PUMP_S - 0.9 &&
                  g.lat > 0.9 &&
                  g.lat < 2.4 &&
                  g.hx * me.hx + g.hz * me.hz > 0.7 &&
                  me.v > 0.1
                ) {
                  attach(GL, g.s, g.lat, LAY);
                  startGarage();
                }
              }
            }
          }
          if (!me.frozen) {
            // on a lane: on the way to the garage, at the garage, pulling in at the kerb
            const byGarage = me.seg === GL && me.s > PUMP_S - 4.4 && me.s < PUMP_S - 1.2 && mode === 'drive' && !gmode;
            if (byGarage && gwant) startGarage();
            if (me.seg.kind === 'lane' && !me.going) me.next = chooseNext(me.seg);
          }
          T.step(dt);
          for (const w of mine.wheels) w.rotation.z -= (me.v * dt) / 0.15;
          const atPump = gmode ? garageStep(dt) : false;
          if (wantOut) gwant = false;
          if (!me.frozen) {
            // out: once on a plain stretch of road, she pulls in at the kerb, stops, and hops out
            if (wantOut && mode === 'drive' && !gmode && me.seg.kind === 'lane' && !nearStop()) {
              mode = 'park';
              me.latTo = 0.75;
            }
            if (mode === 'park' && me.v < 0.02 && Math.abs(me.lat - 0.75) < 0.02) {
              mode = 'out';
              t = 0;
              outAt = kerbSpot();
              from = [ox + me.x - me.hx * 0.12, oz + me.z - me.hz * 0.12];
            }
            // (the lane's work done: free again)
            if (mode === 'drive' && !gmode && !route && !wantOut && !gwant) detach();
          }
          seat(!atPump);
          follow(dt);
          return;
        }
        if (mode === 'out') {
          const [kx, kz] = outAt,
            k = Math.min(1, t / 0.55);
          girl.x = from[0] + (ox + kx - from[0]) * k;
          girl.z = from[1] + (oz + kz - from[1]) * k;
          girl.lift = Math.sin(k * Math.PI) * 0.45 + 0.16 * (1 - k);
          girl.poseName = k < 0.5 ? 'sit' : null;
          if (!uni.away) {
            const ku = Math.min(1, t / 0.8),
              ux = kx - me.hx * 1.1,
              uz = kz - me.hz * 1.1;
            uni.x = ox + trailV.x + (ux - trailV.x) * ku;
            uni.z = oz + trailV.z + (uz - trailV.z) * ku;
            uni.lift = Math.sin(ku * Math.PI) * 0.8 + 0.3 * (1 - ku);
          }
          if (t > 0.85) {
            mode = null;
            me.v = 0;
            girl.lift = 0;
            girl.poseName = null;
            uni.lift = 0;
            uni.busy = false;
            S.stopPlay();
          }
          follow(dt);
        }
      }
    };
    // (not where the road must stay clear: the junctions' squares, before a crossing, on the zebra)
    const nearStop = () => me.seg.stops.some(st => st.s - me.s < 2.6 && st.s - me.s > -4.4);
    // the way to the garage along the roads, from the lane she is on
    const goTo = (lane, s) => {
      gwant = false;
      let from = me.seg,
        s0 = me.s;
      if (from.kind !== 'lane') {
        s0 = from.kind === 'turn' ? from.toS : 0;
        from = from.to;
      }
      const long = w => (w ? w.reduce((a, L) => a + L.len, 0) : 1e9);
      let way = net.route(from, s0, lane, s);
      // (behind her on this road, or much nearer that way: turn round first, if she can turn here)
      const canTurn = me.seg.kind === 'lane' && me.s > 0.2 && me.s < me.seg.len - 0.3 && !me.going;
      if (canTurn && from.rev) {
        const back = net.route(from.rev, from.rev.len - s0, lane, s);
        if (back && long(back) + 3 < long(way)) {
          T.uturn(me);
          from = me.seg.to;
          way = back;
        }
      }
      if (way === null) return;
      route = {
        lanes: [from, ...way],
        to: lane,
        s: Math.max(0.8, Math.min(lane.len - 1.2, s))
      };
      if (me.seg.kind === 'lane' && !me.going) me.next = chooseNext(me.seg);
      sfx.tick();
    };
    // the camera: following the car, a little ahead of it; closer and lower while she waits at a light or a crossing
    const GSHOT = {
      span: 8.5,
      tall: 6.5,
      rise: 0.3,
      riseTall: 0.42,
      ly: 0.5,
      dof: 0.5,
      range: 3,
      fx: 1,
      fz: 1,
      lag: 1
    };
    const follow = (dt = 0) => {
      // (the car drawn turning smoothly to where the lane points, when a lane takes it over)
      const da = wrap(Math.atan2(-me.hz, me.hx) - drawnA);
      drawnA = me.frozen ? Math.atan2(-me.hz, me.hx) : drawnA + Math.sign(da) * Math.min(Math.abs(da), dt * 3);
      const k = Math.min(1, dt * 1.2);
      camH = [
        camH[0] + (me.hx * Math.sign(me.v || 1) - camH[0]) * k,
        camH[1] + (me.hz * Math.sign(me.v || 1) - camH[1]) * k
      ];
      if (gmode && gmode !== 'in' && gmode !== 'pull') {
        toy.look = [ox + me.x - me.hx * 0.75 - me.hz * 0.5, oz + me.z - me.hz * 0.75 + me.hx * 0.5];
        toy.shot = GSHOT;
        toy.rate = 0.6;
        return;
      }
      const waiting = mode === 'drive' && me.v < 0.15 && (me.waiting === 'light' || me.waiting === 'train');
      if (waiting) {
        toy.look = [ox + me.x + me.hx * 1.2, oz + me.z + me.hz * 1.2];
        toy.shot = WAIT;
        toy.rate = 0.5;
      } else {
        const behind = me.x > BEHIND[0] && me.x < BEHIND[2] && me.z > BEHIND[1] && me.z < BEHIND[3];
        toy.look = [ox + me.x + camH[0] * 1.6, oz + me.z + camH[1] * 1.0];
        toy.shot = behind ? HIGH : DRIVE;
        toy.rate = 0.9;
      }
    };

    /* ---------------- the garage: a lay-by on the south road, a pump at its east end, a car wash at its west end ----------------
       Driving west along the south road she steers onto the lay-by, or a tap on the pump or the wash from anywhere takes
       her there by the roads. On the lay-by her car is put on the road's lane, slid sideways (the kerb's own move, deeper:
       at that depth the others pass her by and she them), and the visit drives it. At the pump she hops out and fills it up; at the wash a frame rolls over
       car and trailer and back, foam, water, dryer; then it waits for a gap and pulls out onto the road again. */
    const GL = laneOf('B', 'F'),
      LAY = 1.6;
    const sAtX = (L, x) => {
      let best = 0,
        bd = 1e9;
      for (let k = 0; k < L.pts.length; k++) {
        const d = Math.abs(L.pts[k][0] - x) + (L.pts[k][1] < 7 ? 99 : 0);
        if (d < bd) {
          bd = d;
          best = L.cum[k];
        }
      }
      return best;
    };
    const PUMP_S = sAtX(GL, 11.7),
      WASH_S = sAtX(GL, 6.3);
    /** a spot by the lay-by: `s` along the lane, `lat` to its right (north) */
    const layAt = (s, lat) => {
      const [x, z, hx, hz] = pointAt(GL, s);
      return [x - hz * lat, z + hx * lat, hx, hz];
    };
    {
      // the lay-by: asphalt from the road's edge, tapering in at both ends; a dashed line between it and the road
      const s0 = PUMP_S - 3.6,
        s1 = WASH_S + 2.4,
        outer = [],
        inner = [];
      for (let s = s0; s <= s1 + 0.01; s += 0.3) {
        const e = Math.min(1, (s - s0) / 1.4, (s1 - s) / 1.4),
          w = 0.85 + (2.3 - 0.85) * Math.max(0, e);
        inner.push(layAt(s, 0.85));
        outer.push(layAt(s, w));
      }
      const poly = [...inner.map(p => [p[0], p[1]]), ...outer.reverse().map(p => [p[0], p[1]])];
      root.add(slab(poly, RY - 0.002, 0.03, asphalt, edgeMat));
      for (let s = s0 + 1.2; s < s1 - 1.2; s += 0.7) {
        const [ax, az] = layAt(s, 0.88),
          [bx, bz] = layAt(s + 0.35, 0.88);
        root.add(
          slab(
            strip(
              [
                [ax, az],
                [bx, bz]
              ],
              0.06
            ),
            RY + 0.002,
            0.004,
            white,
            white
          )
        );
      }
      // the car wash's rails, on the lay-by
      for (const l of [LAY - 0.62, LAY + 0.62]) {
        const pts = [];
        for (let s = WASH_S - 3.4; s <= WASH_S + 1.9; s += 0.3) pts.push(layAt(s, l).slice(0, 2));
        root.add(slab(strip(pts, 0.05), RY + 0.004, 0.006, P('#5c4848'), P('#5c4848')));
      }
    }
    // the pump: red, a round dial on its front with a needle that goes round while it fills, a nozzle on a hose
    const pumpAt = layAt(PUMP_S + 0.3, LAY + 1.15);
    const pump = new THREE.Group();
    {
      const kerb = box(0.8, 0.1, 0.45, '#d8cfc0');
      kerb.position.y = 0.05;
      const body = box(0.42, 0.82, 0.28, '#e0574f');
      body.position.y = 0.51;
      const top = box(0.48, 0.1, 0.32, '#fcf8f1');
      top.position.y = 0.97;
      const lamp = new THREE.Mesh(facet(new THREE.SphereGeometry(0.1, 8, 6)), P('#f6d55c'));
      lamp.position.y = 1.1;
      pump.add(kerb, body, top, lamp);
      const face = card(circlePts(0.13, 3, 18), 0.02, P('#fcf8f1'));
      face.position.set(0, 0.68, 0.15);
      pump.add(face);
      // (the needle turns about the dial's middle)
      const needle = new THREE.Group();
      needle.userData.live = true;
      needle.position.set(0, 0.68, 0.165);
      const nd = card(
        [
          [-0.012, 0],
          [0.012, 0],
          [0.006, 0.1],
          [-0.006, 0.1]
        ],
        0.01,
        P('#4b3d3d')
      );
      needle.add(nd);
      pump.add(needle);
      pump.userData.needle = needle;
      for (let k = 0; k < 4; k++) {
        const tk = box(0.012, 0.03, 0.01, '#4b3d3d');
        const a = (k / 4) * Math.PI * 2;
        tk.position.set(Math.sin(a) * 0.1, 0.68 + Math.cos(a) * 0.1, 0.165);
        tk.rotation.z = -a;
        pump.add(tk);
      }
      pump.position.set(pumpAt[0], H, pumpAt[1]);
      // its front (the dial) towards the camera
      root.add(pump);
      S.solid({ x: pumpAt[0], z: pumpAt[1], r: 0.32 });
    }
    // where the nozzle hangs on the pump (its east side), in the island's measure
    const hook = [pumpAt[0] + 0.27, 0.62, pumpAt[1] + 0.05];
    const nozzle = new THREE.Group();
    nozzle.userData.live = true;
    {
      const grip = box(0.08, 0.18, 0.08, '#4b3d3d');
      const trig = box(0.09, 0.05, 0.1, '#e6b748');
      trig.position.set(0, -0.03, 0.06);
      const spout = box(0.05, 0.05, 0.16, '#8a8693');
      spout.position.set(0, -0.07, 0.11);
      nozzle.add(grip, trig, spout);
      nozzle.position.set(...hook);
      root.add(nozzle);
    }
    const hoseMat = P('#4b3d3d');
    const hoseG = new THREE.Group();
    hoseG.userData.live = true;
    root.add(hoseG);
    let hose = null;
    const drawHose = () => {
      const a = new THREE.Vector3(pumpAt[0] + 0.22, 0.6, pumpAt[1] + 0.02),
        b = nozzle.position.clone().add(new THREE.Vector3(0, 0.05, 0)),
        m = a.clone().lerp(b, 0.5);
      m.y = Math.min(a.y, b.y) - 0.1;
      const geo = new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, m, b), 10, 0.022, 5, false);
      if (hose) {
        hose.geometry.dispose();
        hose.geometry = geo;
      } else {
        hose = new THREE.Mesh(geo, hoseMat);
        hose.castShadow = true;
        hoseG.add(hose);
      }
    };
    drawHose();
    S.tap(pump, () => {
      if (!S.playing()) sfx.ding();
    });
    // the car wash: a blue frame on wheels that rolls along its rails, two brushes standing and one lying, all striped
    const gantry = new THREE.Group();
    gantry.userData.live = true;
    const brushes = [];
    {
      const blue = '#5f8fb0';
      for (const x of [-0.42, 0.42])
        for (const z of [-0.66, 0.66]) {
          const post = box(0.07, 1.55, 0.07, blue);
          post.position.set(x, 0.78, z);
          gantry.add(post);
          const w = new THREE.Mesh(wheelGeo, P('#4b3d3d'));
          w.scale.set(0.35, 0.35, 0.5);
          w.position.set(x, 0.05, z);
          gantry.add(w);
        }
      const beam = box(0.95, 0.14, 1.42, blue);
      beam.position.y = 1.6;
      gantry.add(beam);
      // a sign on its camera side: blue with white bubbles
      const sign = card(
        [
          [-0.5, 0],
          [0.5, 0],
          [0.5, 0.26],
          [0.3, 0.36],
          [-0.3, 0.36],
          [-0.5, 0.26]
        ],
        0.03,
        P('#8fb0c9'),
        edgeMat
      );
      sign.position.set(0, 1.62, -0.73);
      sign.rotation.y = Math.PI;
      gantry.add(sign);
      for (const [x, y, r] of [
        [-0.28, 1.76, 0.07],
        [-0.08, 1.82, 0.05],
        [0.1, 1.75, 0.08],
        [0.3, 1.8, 0.05]
      ]) {
        const b = card(circlePts(r, 7, 12), 0.02, P('#fcf8f1'));
        b.position.set(x, y, -0.755);
        gantry.add(b);
      }
      // the brushes: slats round an axis, in turns of colour, so it shows when they spin
      const cols = ['#f4a6c4', '#e6b748', '#8fb0c9'];
      const brush = (len, axis) => {
        const g = new THREE.Group();
        for (let k = 0; k < 6; k++) {
          const a = (k / 6) * Math.PI * 2,
            sl = axis === 'y' ? box(0.05, len, 0.2) : box(0.2, 0.05, len);
          sl.material = P(cols[k % 3]);
          if (axis === 'y') {
            sl.position.set(Math.cos(a) * 0.08, 0, Math.sin(a) * 0.08);
            sl.rotation.y = -a;
          } else {
            sl.position.set(Math.cos(a) * 0.08, Math.sin(a) * 0.08, 0);
            sl.rotation.z = a;
          }
          g.add(sl);
        }
        g.userData.axis = axis;
        brushes.push(g);
        return g;
      };
      // (the two standing brushes hang folded up under the beam while it waits, and come down to wash: so that she is
      // never hidden behind an idle frame)
      for (const z of [-0.5, 0.5]) {
        const b = brush(0.8, 'y');
        b.position.set(0, 1.32, z);
        b.scale.y = 0.3;
        gantry.add(b);
      }
      const tb = brush(1.0, 'x');
      tb.position.set(0, 1.36, 0);
      gantry.add(tb);
      root.add(gantry);
      S.glue(gantry);
    }
    const IDLE = WASH_S + 1.35;
    let gp = IDLE,
      spin = 0,
      down = 0;
    const gantrySolid = S.solid({ x: 0, z: 0, r: 0.75 });
    const placeGantry = () => {
      const [x, z, hx, hz] = layAt(gp, LAY);
      gantry.position.set(x, H, z);
      gantry.rotation.y = Math.atan2(-hz, hx);
      gantrySolid.move(x, z, 0.75);
    };
    placeGantry();
    S.tap(gantry, () => {
      if (S.playing()) return;
      spin = 1.2;
      sfx.swish(1);
    });
    // foam: white bubbles that pile up where the frame has passed (on the car, the trailer, her and her unicorn), and blow off
    // (in a group of their own that is never baked into the island: they move)
    const fxG = new THREE.Group();
    fxG.userData.live = true;
    root.add(fxG);
    const bubbles = [];
    {
      const R = (k, a, b) => a + ((((Math.sin(k * 91.7) * 43758.5) % 1) + 1) % 1) * (b - a);
      const mk = (k, who, ds, dl, y, r) => {
        const m = card(circlePts(r, 20 + k, 10), 0.02, P(k % 4 ? '#fcf8f1' : '#e4f0f7'));
        m.visible = false;
        fxG.add(m);
        bubbles.push({ m, who, ds, dl, y, r, k: 0, fly: 0, vx: R(k + 5, -0.8, 0.8) });
      };
      let k = 0;
      // on the car (along it, across it), on the trailer, on her head, on the unicorn's back
      for (let i = 0; i < 15; i++, k++)
        mk(k, 'car', R(k, -0.62, 0.64), R(k + 1, -0.34, 0.34), R(k + 2, 0.4, 0.58), R(k + 3, 0.08, 0.15));
      for (let i = 0; i < 11; i++, k++)
        mk(k, 'trail', R(k, -0.58, 0.58), R(k + 1, -0.35, 0.35), R(k + 2, 0.45, 0.66), R(k + 3, 0.08, 0.14));
      for (let i = 0; i < 5; i++, k++) mk(k, 'her', R(k, -0.16, 0.16), 0, R(k + 2, 0.92, 1.1), R(k + 3, 0.06, 0.1));
      for (let i = 0; i < 6; i++, k++) mk(k, 'uni', R(k, -0.34, 0.34), 0, R(k + 2, 0.9, 1.22), R(k + 3, 0.06, 0.11));
    }
    // where a bubble sits now, and how far along the lane that is (the frame foams it as it passes over)
    const bubbleAt = b => {
      if (b.who === 'car') return [me.x + me.hx * b.ds - me.hz * b.dl, me.z + me.hz * b.ds + me.hx * b.dl, me.s + b.ds];
      if (b.who === 'trail')
        return [
          trailV.x + trailV.hx * b.ds - trailV.hz * b.dl,
          trailV.z + trailV.hz * b.ds + trailV.hx * b.dl,
          me.s - 1.45 + b.ds
        ];
      if (b.who === 'her') return [girl.x - ox + b.ds, girl.z - oz + 0.05, me.s - 0.12];
      return [uni.x - ox + b.ds, uni.z - oz + 0.05, me.s - 1.45 + b.ds];
    };
    // water: drops falling from the frame's beam while it rinses
    const drops = [];
    for (let i = 0; i < 20; i++) {
      const d = card(
        [
          [0, 0.11],
          [0.045, 0],
          [0, -0.05],
          [-0.045, 0]
        ],
        0.015,
        P(i % 2 ? '#6f9fc9' : '#a9cfe6')
      );
      d.visible = false;
      d.position.set(((i * 37) % 9) / 10 - 0.4, 1.4 - ((i * 0.37) % 1), ((i * 53) % 13) / 10 - 0.6);
      gantry.add(d);
      drops.push(d);
    }
    // twinkles on the clean car
    const twinkles = [];
    for (let i = 0; i < 5; i++) {
      const pts = [];
      for (let j = 0; j < 8; j++) {
        const r = j % 2 ? 0.035 : 0.11,
          a = (j / 8) * Math.PI * 2;
        pts.push([Math.sin(a) * r, Math.cos(a) * r]);
      }
      const tw = card(pts, 0.015, P('#f6d55c'));
      tw.visible = false;
      fxG.add(tw);
      twinkles.push(tw);
    }
    let gmode = null, // null, 'in' (onto the lay-by), 'pump', 'roll' (on to the wash), 'wash', 'pull' (out onto the road)
      gt = 0,
      gwant = false,
      fills = 0,
      washes = 0,
      sndT = 0;
    const startGarage = () => {
      gmode = 'in';
      gt = 0;
      gwant = false;
      route = null;
      push = null;
      wantOut = false;
      me.latTo = LAY;
      sfx.tick();
    };
    // the speed her car wants while it is at the garage
    const garageWant = v => {
      if (gmode === 'in') return v.s < PUMP_S ? Math.min(1.3, Math.sqrt(2 * 2.2 * Math.max(0, PUMP_S - v.s))) : 0;
      if (gmode === 'roll') return v.s < WASH_S ? Math.min(1.1, Math.sqrt(2 * 2.2 * Math.max(0, WASH_S - v.s))) : 0;
      if (gmode === 'pull') return me.latTo === 0 ? 1.0 : 0;
      return 0;
    };
    // is the road free behind and beside her for pulling out
    const gapFree = () =>
      !T.all.some(
        o =>
          o !== me &&
          o !== trailV &&
          !o.frozen &&
          !o.ghost &&
          !o.track &&
          o.lat < 0.5 &&
          ((o.seg === GL && o.s > me.s - 7 && o.s < me.s + 2.5) || (o.seg.kind === 'turn' && o.seg.to === GL))
      );
    const ease = k => (k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k));
    // one step of the visit; true while it has her (she is out of her seat)
    const garageStep = dt => {
      gt += dt;
      sndT -= dt;
      if (gmode === 'in' && me.v < 0.02 && me.s > PUMP_S - 0.1 && Math.abs(me.lat - LAY) < 0.03) {
        gmode = 'pump';
        gt = 0;
        from = [girl.x, girl.z];
      }
      if (gmode === 'pump') {
        // out of her seat, to her spot by the car's back beside the pump; the nozzle; filling; back; in
        const [sx, sz] = layAt(me.s - 0.45, LAY + 0.7),
          seatX = ox + me.x - me.hx * 0.12,
          seatZ = oz + me.z - me.hz * 0.12 + 0.02;
        const hand = [sx, 0.5, sz + 0.22];
        if (gt < 0.6) {
          const k = ease(gt / 0.55);
          girl.x = seatX + (ox + sx - seatX) * k;
          girl.z = seatZ + (oz + sz - seatZ) * k;
          girl.lift = Math.sin(k * Math.PI) * 0.45 + 0.16 * (1 - k);
          girl.poseName = k < 0.5 ? 'sit' : null;
          girl.view = 'side';
          girl.face = 1;
        } else if (gt < 5.6) {
          girl.x = ox + sx;
          girl.z = oz + sz;
          girl.lift = 0;
          girl.walking = false;
          // the nozzle off its hook, into her hands and to the car; back on the hook at the end
          const kn = gt < 1.4 ? ease((gt - 0.7) / 0.6) : gt > 4.7 ? 1 - ease((gt - 4.75) / 0.6) : 1;
          girl.poseName = kn > 0.3 ? 'hold' : null;
          girl.view = gt < 0.9 || gt > 5.2 ? 'side' : 'front';
          if (kn > 0.3) {
            // (between her hands and the filler cap on the car's back deck, its spout in the cap)
            const h = S.hand(),
              [cx, cz] = layAt(me.s - 0.47, LAY + 0.2);
            hand[0] = (h.x - ox) * 0.4 + cx * 0.6;
            hand[1] = 0.56;
            hand[2] = (h.z - oz) * 0.4 + cz * 0.6;
          }
          nozzle.position.set(
            hook[0] + (hand[0] - hook[0]) * kn,
            hook[1] + (hand[1] - hook[1]) * kn,
            hook[2] + (hand[2] - hook[2]) * kn
          );
          nozzle.rotation.x = kn * 0.9;
          drawHose();
          girl.poseName = kn > 0.3 ? 'hold' : null;
          girl.view = gt < 0.9 || gt > 5.2 ? 'side' : 'front';
          girl.face = gt > 5.2 ? -1 : 1;
          // filling: glug glug, the needle once round, a ding
          if (gt > 1.5 && gt < 4.5) {
            pump.userData.needle.rotation.z = -((gt - 1.5) / 3) * Math.PI * 2;
            if (sndT <= 0) {
              sndT = 0.5;
              sfx.blub();
            }
          }
          if (gt > 4.5 && gt - dt <= 4.5) {
            sfx.ding();
            fills++;
          }
        } else {
          const k = ease((gt - 5.6) / 0.55);
          girl.x = ox + sx + (seatX - ox - sx) * k;
          girl.z = oz + sz + (seatZ - oz - sz) * k;
          girl.lift = Math.sin(k * Math.PI) * 0.45 + 0.16 * k;
          girl.poseName = k > 0.5 ? 'sit' : null;
          girl.view = 'side';
          if (k >= 1) {
            gmode = 'roll';
            gt = 0;
            pump.userData.needle.rotation.z = 0;
          }
        }
        return gmode === 'pump';
      }
      if (gmode === 'roll' && me.v < 0.02 && me.s > WASH_S - 0.1) {
        gmode = 'wash';
        gt = 0;
        sfx.ding();
        for (const b of bubbles) {
          b.k = 0;
          b.fly = 0;
        }
      }
      if (gmode === 'wash') {
        // three passes of the frame: foam going (east), water coming back, the dryer going again
        const P1 = [1.0, 4.6],
          P2 = [5.0, 8.8],
          P3 = [9.2, 13.0],
          far = me.s - 2.75;
        const pass = (p, a, b) => a + (b - a) * ease((gt - p[0]) / (p[1] - p[0]));
        const was = gp;
        gp = gt < P1[1] ? pass(P1, IDLE, far) : gt < P2[1] ? pass(P2, far, IDLE) : pass(P3, IDLE, far);
        const moving = Math.abs(gp - was) > 1e-4;
        const stage = gt < P2[0] ? 'foam' : gt < P3[0] ? 'water' : 'dry';
        if (moving) spin = 0.3;
        if (moving && sndT <= 0) {
          sndT = stage === 'dry' ? 0.9 : 0.45;
          if (stage === 'foam') sfx.swish(0.8);
          else if (stage === 'water') sfx.splash(0.5);
          else sfx.whoosh();
        }
        if (gt > P1[1] && gt - dt <= P1[1]) sfx.giggle();
        for (const b of bubbles) {
          const [, , bs] = bubbleAt(b);
          const under = Math.abs(bs - gp) < 0.3;
          if (stage === 'foam' && under && b.k === 0) b.k = 0.01;
          if (stage === 'dry' && under && b.k > 0 && !b.fly) b.fly = 0.01;
        }
        for (const [i, d] of drops.entries()) {
          d.visible = stage === 'water' && moving;
          if (d.visible) {
            d.position.y -= dt * 2.4;
            if (d.position.y < 0.35) d.position.y = 1.45 - (i % 3) * 0.05;
          }
        }
        if (gt > P3[1]) {
          gmode = 'shine';
          gt = 0;
          washes++;
          sfx.chime();
        }
        return false;
      }
      if (gmode === 'shine') {
        // a moment of twinkles on the clean car and trailer, and then out
        twinkles.forEach((tw, i) => {
          const ph = (gt * 1.6 + i * 0.37) % 1,
            sc = Math.sin(ph * Math.PI);
          tw.visible = gt < 2.2;
          const ds = -2.4 + i * 0.75;
          tw.position.set(
            me.x + me.hx * ds - me.hz * -0.36,
            0.55 + ((i * 0.19) % 0.35),
            me.z + me.hz * ds + me.hx * -0.36
          );
          tw.scale.setScalar(Math.max(0.01, sc));
        });
        if (gt > 2.2) {
          gmode = 'pull';
          gt = 0;
        }
        return false;
      }
      if (gmode === 'pull') {
        if (me.latTo !== 0 && gapFree()) {
          me.latTo = 0;
          sfx.beep();
        }
        if (me.latTo === 0 && me.lat < 0.3) gmode = null;
      }
      return false;
    };
    // the frame back to its place once the car is out of it, the brushes, the foam (every frame)
    const garageFrame = dt => {
      if (gmode !== 'wash' && Math.abs(gp - IDLE) > 1e-3 && (me.s > WASH_S + 2.6 || me.seg !== GL || me.lat < 0.5))
        gp += Math.sign(IDLE - gp) * Math.min(Math.abs(IDLE - gp), dt * 0.8);
      placeGantry();
      // the standing brushes down while it washes, folded up again after
      const want = gmode === 'wash' && gt < 12.8 ? 1 : 0;
      if (down !== want) {
        down += Math.sign(want - down) * Math.min(Math.abs(want - down), dt * 1.6);
        for (const b of brushes)
          if (b.userData.axis === 'y') {
            b.position.y = 1.32 - 0.8 * ease(down);
            b.scale.y = 0.3 + 0.7 * ease(down);
          }
      }
      if (spin > 0) {
        spin -= dt;
        for (const b of brushes) {
          if (b.userData.axis === 'y') b.rotation.y += dt * 9;
          else b.rotation.z += dt * 9;
        }
      }
      for (const b of bubbles) {
        if (b.k <= 0) {
          b.m.visible = false;
          continue;
        }
        // (they stay with what they sit on; blown off, they float up and away and shrink)
        if (!b.fly && (gmode === null || gmode === 'pull') && b.who !== 'car' && b.who !== 'trail') b.fly = 0.01;
        b.k = Math.min(1, b.k + dt * 4);
        let [x, z] = bubbleAt(b),
          y = b.y;
        if (b.fly) {
          b.fly += dt;
          x += b.vx * b.fly;
          y += b.fly * 1.6;
          if (b.fly > 0.7) {
            b.k = 0;
            b.fly = 0;
            continue;
          }
        }
        b.m.visible = true;
        b.m.position.set(x, y, z + 0.02);
        b.m.scale.setScalar(
          Math.max(0.01, (b.fly ? 1 - b.fly / 0.7 : b.k) * (0.85 + 0.15 * Math.sin(b.r * 90 + gt * 3)))
        );
      }
      if (gmode !== 'shine') for (const tw of twinkles) tw.visible = false;
    };
    // a tap from her car on the pump, the frame or the lay-by: there by the roads, and in
    const garageTapped = (cx, cy) => {
      for (const [x, y, z] of [
        [pumpAt[0], 0.6, pumpAt[1]],
        [...layAt(WASH_S - 1, LAY).slice(0, 1), 0.9, layAt(WASH_S - 1, LAY)[1]],
        [gantry.position.x, 1.0, gantry.position.z]
      ]) {
        const p = S.onScreen(ox + x, y, oz + z);
        if (p && Math.hypot(cx - p[0], cy - p[1]) < 60) return true;
      }
      return false;
    };
    const goGarage = () => {
      if (gmode) return;
      S.unsteer();
      aim = null;
      if (me.frozen) {
        // (onto a lane first, see the car's step)
        gwant = true;
        return;
      }
      if (me.seg === GL && me.s > PUMP_S - 4.4 && me.s < PUMP_S - 1.2) return startGarage();
      goTo(GL, PUMP_S - 3.4);
      gwant = true;
    };

    /* ---------------- the geese: over the zebra to the shore and back ---------------- */
    const goose = S.figure('gans', VERKEER.goose);
    const goslings = [0, 1, 2].map(i => S.figure('gansje' + i, VERKEER.gosling));
    const GOOSE_WAY = [
      [-6.6, 6.9],
      [ZEBRA_X - 0.2, 8.4],
      [ZEBRA_X, 12.0],
      [ZEBRA_X + 0.6, 13.8],
      [ZEBRA_X + 1.8, 16.4]
    ];
    const gooseLine = measure(smooth(GOOSE_WAY, 0.15));
    // (the mother always at the shore's end of the family, her goslings strung out behind her on the way: to the shore she
    // leads, home again they go first. So nobody is ever put somewhere else when they turn round)
    const BACK = [0, 0.62, 1.04, 1.46],
      G0 = BACK[3] + 0.05;
    let gs = G0,
      gdir = 0, // 1 going to the shore, -1 coming home, 0 resting
      grest = 6,
      gface = 1,
      gheld = false;
    // (is a car's or a trailer's body this near a point: any of them, her own too, which drives freely on no lane and
    // stands where she leaves it)
    const byCar = (x, z, r) =>
      T.all.some(
        v =>
          !v.track &&
          !v.ghost &&
          Math.abs(v.x - x) < 3 &&
          Math.abs(v.z - z) < 3 &&
          ptSeg(x, z, ...stick(v)) < r + (v.wide || 0.5) * 0.7
      );
    // (the zebra: their way over the road, and a little either side)
    const zebraPts = [];
    for (let k = 0; k <= gooseLine.len; k += 0.25) {
      const [x, z] = pointAt(gooseLine, k);
      if (Math.abs(z - zebraZ) < 1.3) zebraPts.push([x, z]);
    }
    const placeGeese = dt => {
      if (gdir) {
        // (the one in front waits at the kerb while a car comes near the zebra or anything stands on it, her car and its
        // trailer too; on the road, on they go. And whoever's next step would be into a car or a trailer stops, all of
        // them with it, till it has gone: Oscar's girl stopped for them with her trailer on the zebra, and they walked
        // through it)
        const lead = gdir > 0 ? gs : gs - BACK[3],
          nextLead = lead + gdir * 0.55 * dt,
          onRoadNext = Math.abs(pointAt(gooseLine, nextLead)[1] - zebraZ) < 1.2,
          onRoadNow = Math.abs(pointAt(gooseLine, lead)[1] - zebraZ) < 1.2;
        const carNear =
          T.all.some(
            v =>
              !v.track && (v.frozen || v.lat < 0.5) && Math.hypot(v.x - ZEBRA_X, v.z - zebraZ) < 2.6 && Math.abs(v.v) > 0.2
          ) || zebraPts.some(([x, z]) => byCar(x, z, 0.3));
        const into = BACK.some(b => {
          const [x, z] = pointAt(gooseLine, Math.max(0, Math.min(gooseLine.len, gs - b + gdir * 0.35)));
          return byCar(x, z, 0.2);
        });
        gheld = into || (onRoadNext && !onRoadNow && carNear);
        if (!gheld) gs += gdir * 0.55 * dt;
        if (gs >= gooseLine.len) {
          gs = gooseLine.len;
          gdir = 0;
          grest = 9;
        } else if (gs <= G0) {
          gs = G0;
          gdir = 0;
          grest = 20;
        }
      } else if ((grest -= dt) <= 0) {
        gdir = gs > G0 + 0.1 ? -1 : 1;
        if (gdir === 1 && S.audible(goose.x, goose.z, 4) && !S.playing()) sfx.goose();
      }
      if (gdir) gface = gdir;
      const walking = !!gdir && !gheld;
      [goose, ...goslings].forEach((f, i) => {
        const [x, z, hx] = pointAt(gooseLine, gs - BACK[i]);
        f.x = ox + x;
        f.z = oz + z;
        if (Math.abs(hx) > 0.1) f.face = Math.sign(hx) * gface;
        f.walking = false;
        f.act = tick => f.setFrame(walking ? 1 + ((Math.floor(tick / 3) + i) % 2) : 0);
      });
    };
    // (at home by their pond from the start: the frame step moves them only while she is on this island, and a figure is
    // made at the world's middle, which is the village square, where Oscar found the goose beside the dog)
    placeGeese(0);

    /* ---------------- the boards: a kick scooter on a rack by the landing, a skateboard by its ramp east of it ----------------
       (not side by side: Oscar, 2026-12-05, "they look too much alike") */
    const RACK = [-6.6, 15.2],
      RAMP = [4.2, 15.4];
    {
      // the ramp: a little wooden launch, low on the west where the skateboard lies, a plank wall at its high end
      const slope = box(1.1, 0.05, 0.8, '#c9a77a');
      slope.rotation.z = 0.24;
      put(slope, RAMP[0], H + 0.14, RAMP[1]);
      put(box(0.06, 0.28, 0.8, '#a9845a'), RAMP[0] + 0.55, H + 0.14, RAMP[1]);
      S.solid({ x: RAMP[0] + 0.15, z: RAMP[1], r: 0.45 });
    }
    put(box(1.6, 0.08, 0.1, '#8d6a48'), RACK[0], H + 0.55, RACK[1] - 0.25);
    for (const dx of [-0.75, 0.75]) put(box(0.08, 0.6, 0.08, '#8d6a48'), RACK[0] + dx, H + 0.3, RACK[1] - 0.25);
    S.solid({ x: RACK[0], z: RACK[1] - 0.25, r: 0.2 });
    const makeBoard = kind => {
      const g = new THREE.Group();
      g.userData.live = true;
      const deck = card(
        [
          [-0.34, 0],
          [0.34, 0],
          [0.4, 0.03],
          [0.34, 0.06],
          [-0.34, 0.06],
          [-0.4, 0.03]
        ],
        0.24,
        P(kind === 'step' ? '#e98f8f' : '#bba6ea'),
        edgeMat
      );
      deck.position.y = 0.07;
      g.add(deck);
      for (const x of [-0.26, 0.26])
        for (const sz of kind === 'step' ? [0] : [-1, 1]) {
          const w = new THREE.Mesh(wheelGeo, P(kind === 'step' ? '#4b3d3d' : '#e6b748'));
          w.scale.set(0.42, 0.42, kind === 'step' ? 0.9 : 0.6);
          w.position.set(x, 0.065, sz * 0.1);
          g.add(w);
        }
      if (kind === 'step') {
        const stem = box(0.05, 0.85, 0.05, '#4b3d3d');
        stem.position.set(0.36, 0.5, 0);
        stem.rotation.z = -0.15;
        g.add(stem);
        const bars = box(0.05, 0.05, 0.46, '#4b3d3d');
        bars.position.set(0.42, 0.92, 0);
        g.add(bars);
        for (const sz of [-1, 1]) {
          const grip = box(0.07, 0.07, 0.1, '#e98f8f');
          grip.position.set(0.42, 0.92, sz * 0.23);
          g.add(grip);
        }
      }
      root.add(g);
      S.glue(g);
      return g;
    };
    const boards = [
      { kind: 'step', g: makeBoard('step'), x: RACK[0] - 0.4, z: RACK[1] + 0.15, a: 0, speed: 2.9 },
      { kind: 'skate', g: makeBoard('skate'), x: RAMP[0] - 1.1, z: RAMP[1] + 0.1, a: 0, speed: 3.1 }
    ];
    const putBoard = b => {
      b.g.position.set(b.x, (S.heightAt(ox + b.x, oz + b.z) ?? 0) - 0.0, b.z);
      b.g.rotation.y = b.a;
    };
    boards.forEach(putBoard);
    let riding = null,
      rv = 0,
      ra = 0,
      kick = 0,
      rides = 0,
      bmode = null,
      offNext = false;
    const ride = {
      look: [0, 0],
      shot: { span: 12, tall: 8.5, rise: 0.32, riseTall: 0.48, dof: 0.45, range: 4, fx: 1, fz: 1, lag: 1 },
      rate: 1,
      steer: true,
      at: () => [girl.x, girl.z],
      get off() {
        return bmode === 'ride' ? () => (offNext = true) : null;
      },
      tip: {},
      step(dt, inp) {
        t += dt;
        const b = riding;
        if (bmode === 'on') {
          const k = Math.min(1, t / 0.35);
          girl.lift = Math.sin(k * Math.PI) * 0.3 + 0.13 * k;
          girl.x = from[0] + (ox + b.x - from[0]) * k;
          girl.z = from[1] + (oz + b.z - from[1]) * k;
          if (k >= 1) bmode = 'ride';
          ride.look = [girl.x, girl.z];
          return;
        }
        if (bmode === 'off') {
          const k = Math.min(1, t / 0.35);
          girl.lift = Math.sin(k * Math.PI) * 0.3 + 0.13 * (1 - k);
          girl.x = from[0] + (from[2] - from[0]) * k;
          girl.z = from[1] + (from[3] - from[1]) * k;
          if (k >= 1) {
            bmode = null;
            riding = null;
            girl.lift = 0;
            S.stopPlay();
          }
          return;
        }
        if (inp.act || offNext) {
          offNext = false;
          // off: a little hop to the side, and the board stays there
          bmode = 'off';
          t = 0;
          rv = 0;
          const sx = -Math.sin(b.a) * 0,
            side = [girl.x + Math.sin(ra) * 0.45 + sx, girl.z + Math.cos(ra) * 0.45];
          from = [
            girl.x,
            girl.z,
            ...(S.free(side[0], side[1]) ? side : [girl.x - Math.sin(ra) * 0.45, girl.z - Math.cos(ra) * 0.45])
          ];
          return;
        }
        if (inp.move) {
          const want = Math.atan2(-inp.move[1], inp.move[0]);
          let d = want - ra;
          d = Math.atan2(Math.sin(d), Math.cos(d));
          ra += Math.sign(d) * Math.min(Math.abs(d), dt * 4.5);
          const target = b.speed * Math.max(0.3, Math.cos(d));
          if (rv < target - 0.3 && kick <= 0) {
            kick = 0.32;
            sfx.swish(0.6);
          }
          rv += (target - rv) * Math.min(1, dt * 1.6);
        } else rv *= Math.exp(-dt * 1.3);
        kick -= dt;
        const fx = Math.cos(ra),
          fz = -Math.sin(ra);
        if (rv > 0.02 && !S.move(girl, fx * rv * dt, fz * rv * dt)) rv *= 0.3;
        b.x = girl.x - ox;
        b.z = girl.z - oz;
        b.a = ra;
        putBoard(b);
        girl.lift = 0.13;
        girl.poseName = null;
        // a kick is a step of her walk for a moment; gliding she stands still on it
        girl.walking = kick > 0;
        girl.view = 'side';
        if (Math.abs(fx) > 0.2) girl.face = Math.sign(fx);
        ride.look = [girl.x + fx * 1.2, girl.z + fz * 0.8];
      }
    };
    for (const b of boards)
      S.tap(
        b.g,
        () => {
          if (S.playing() || mode) return;
          S.walkThen(
            ox + b.x,
            oz + b.z + 0.3,
            () => {
              if (S.playing()) return;
              riding = b;
              bmode = 'on';
              t = 0;
              rv = 0;
              ra = b.a;
              from = [girl.x, girl.z];
              rides++;
              ride.look = [girl.x, girl.z];
              S.play(ride);
              sisBoardStart();
            },
            0.5
          );
        },
        b.kind === 'step' ? 'step' : 'skateboard'
      );

    /* ---------------- riding the train: in the coach, round the town ----------------
       A tap on the train: she goes to the platform and waits; when it stands there she climbs onto the coach's front
       bench and her unicorn onto the back one. Round the town it goes, a little stop at the station, and round again. A
       tap on the get-off button: off at the next stop (at once if it stands at the platform). A tap on the engine: the frog toots. */
    const STOPC = pointAt(track, stationS - GAP[0]),
      SPOT = [STOPC[0] + 0.42, TRAIN.cz - TRAIN.rz - 0.75];
    let rmode = null, // null, 'wait' (on the platform for it), 'in', 'ride', 'out'
      rt = 0,
      rfrom = null,
      rufrom = null,
      offWanted = false,
      rGoing = false,
      rounds = 0,
      trips = 0,
      frogWave = 0;
    const coachV = wagonV[0];
    const atStation = () => dwell > 0 && train.v < 0.05;
    const bench = d => [ox + coachV.x + coachV.hx * d, oz + coachV.z + coachV.hz * d + 0.02];
    const board = () => {
      if (S.playing() || rmode || mode) return;
      S.walkThen(
        ox + SPOT[0],
        oz + SPOT[1],
        () => {
          rGoing = false;
          if (!S.playing()) rmode = 'wait';
        },
        0.3
      );
      rGoing = true;
      sisTrainCome();
    };
    const RIDE = { span: 11, tall: 8, rise: 0.34, riseTall: 0.48, ly: 0.4, dof: 0.45, range: 4, fx: 1, fz: 1, lag: 1 };
    const hop = (f, a, b, k, high, lift0, lift1) => {
      f.x = a[0] + (b[0] - a[0]) * k;
      f.z = a[1] + (b[1] - a[1]) * k;
      f.lift = Math.sin(k * Math.PI) * high + lift0 + (lift1 - lift0) * k;
    };
    const GLIFT = 0.39,
      ULIFT = 0.42;
    const rit = {
      look: [0, 0],
      shot: RIDE,
      rate: 0.8,
      steer: false,
      at: () => [girl.x, girl.z],
      get off() {
        return rmode === 'ride' && !offWanted ? () => ((offWanted = true), sfx.tick()) : null;
      },
      // a tap near her is hers (off at the next stop); on the engine a toot and the frog waves
      touch(d, cx, cy) {
        const p = S.onScreen(ox + train.x, 0.7, oz + train.z);
        if (p && Math.hypot(cx - p[0], cy - p[1]) < 60) {
          sfx.toot();
          frogWave = 1.4;
        }
        return true;
      },
      step(dt, inp) {
        rt += dt;
        if (inp.act && rmode === 'ride' && !offWanted) {
          offWanted = true;
          sfx.tick();
        }
        const front = bench(0.5),
          back = bench(-0.5),
          face = Math.abs(coachV.hx) > 0.2 ? Math.sign(coachV.hx) : girl.face;
        if (zt && zt.z) {
          const z = zt.z,
            seat = sisSeat(dt);
          if (zt.mode === 'in') {
            const k = Math.min(1, Math.max(0, rt - 0.15) / 0.6);
            hop(z, zt.from, seat, ease(k), 0.45, 0, GLIFT);
            z.poseName = k > 0.5 ? 'sit' : null;
            z.view = 'side';
            z.walking = false;
            z.with = girl;
            if (k >= 1) zt.mode = 'ride';
          } else if (zt.mode === 'ride') {
            z.x = seat[0];
            z.z = seat[1];
            z.lift = GLIFT;
            z.poseName = 'sit';
            z.view = 'side';
            z.face = face;
            z.walking = false;
            if (rmode === 'out') {
              zt.mode = 'out';
              zt.from = seat;
            }
          } else if (zt.mode === 'out') {
            const k = Math.min(1, Math.max(0, rt - 0.1) / 0.6);
            hop(z, zt.from, [ox + SPOT2[0], oz + SPOT2[1]], ease(k), 0.45, GLIFT, 0.18);
            z.poseName = k < 0.5 ? 'sit' : null;
            if (k >= 1) {
              z.lift = 0;
              z.poseName = null;
              z.with = null;
              home(S, ZT, -1);
              zt = null;
            }
          }
        }
        if (rmode === 'in') {
          const k = Math.min(1, rt / 0.6),
            ku = Math.min(1, rt / 0.85);
          hop(girl, rfrom, front, ease(k), 0.45, 0, GLIFT);
          girl.poseName = k > 0.5 ? 'sit' : null;
          girl.view = 'side';
          if (!uni.away) hop(uni, rufrom, back, ease(ku), 0.8, 0, ULIFT);
          if (ku >= 1) rmode = 'ride';
        } else if (rmode === 'ride') {
          girl.x = front[0];
          girl.z = front[1];
          girl.lift = GLIFT;
          girl.poseName = 'sit';
          girl.view = 'side';
          girl.walking = false;
          girl.face = face;
          if (!uni.away) {
            uni.x = back[0];
            uni.z = back[1];
            uni.lift = ULIFT;
            uni.view = 'side';
            uni.walking = false;
            uni.face = face;
          }
          if (offWanted && atStation()) {
            rmode = 'out';
            rt = 0;
            rfrom = front;
            rufrom = back;
          }
        } else if (rmode === 'out') {
          const k = Math.min(1, rt / 0.6),
            ku = Math.min(1, rt / 0.85),
            to = [ox + SPOT[0], oz + SPOT[1]],
            uto = [ox + SPOT[0] - 1.0, oz + SPOT[1] - 0.15];
          hop(girl, rfrom, to, ease(k), 0.45, GLIFT, 0.18);
          girl.poseName = k < 0.5 ? 'sit' : null;
          if (!uni.away) hop(uni, rufrom, uto, ease(ku), 0.8, ULIFT, 0.18);
          if (ku >= 1) {
            rmode = null;
            offWanted = false;
            girl.lift = 0;
            girl.poseName = null;
            uni.lift = 0;
            uni.busy = false;
            S.stopPlay();
          }
        }
        rit.look = [ox + coachV.x + coachV.hx * 1.4, oz + coachV.z + coachV.hz * 1.0];
      }
    };
    // (every frame: she waits on the platform until it stands there, and climbs in)
    const trainFrame = () => {
      if (rmode !== 'wait') return;
      if (S.playing() || Math.hypot(girl.x - ox - SPOT[0], girl.z - oz - SPOT[1]) > 1.2) {
        rmode = null;
        return;
      }
      if (!atStation()) return;
      // (the train waits for her sister too, while she comes running; not for ever)
      if (zt && zt.mode === 'run' && zt.t < 12) {
        dwell = Math.max(dwell, 1.5);
        return;
      }
      if (zt && zt.mode === 'run') {
        home(S, ZT, -1);
        zt = null;
      }
      rmode = 'in';
      sisLat = Math.abs(coachV.hx) > 0.15 ? -0.17 * Math.sign(coachV.hx) : sisLat;
      if (zt) {
        zt.mode = 'in';
        zt.from = [zt.z.x, zt.z.z];
      }
      rt = 0;
      trips++;
      rfrom = [girl.x, girl.z];
      rufrom = [uni.x, uni.z];
      if (!uni.away) uni.busy = true;
      // (it waits for her to sit down, and then goes soon)
      dwell = 3.5;
      rit.look = [girl.x, girl.z];
      S.play(rit);
    };

    /* ---------------- her sister along ----------------
       On a board: when the girl takes one, her sister comes running (wherever the other one is), takes it and rides behind
       her along the way the girl went, 1.8 back; when the girl steps off, she rolls up, steps off and runs home, and her
       board stays where she left it. Her unicorn waits meanwhile where it stood, watching them, and comes along again
       once her sister has gone (Oscar, 2026-12-05: "otherwise the sister and the unicorn get in each others way"). On the train: when the girl goes to the platform her sister
       comes running too; the train waits for both, she sits beside her on the front bench, and off they get together. */
    const ZB = 'verkeer-plank',
      ZT = 'verkeer-trein',
      ztrail = [];
    let zb = null,
      zt = null,
      sisRides = 0,
      uniHeld = false;
    const sisBoardStart = () => {
      const other = boards.find(q => q !== riding);
      if (!other || zb || Math.hypot(other.x - (girl.x - ox), other.z - (girl.z - oz)) > 45) return;
      const z = come(S, ZB, [ox + other.x, oz + other.z]);
      if (!z) return;
      zb = { mode: 'run', b: other, t: 0, z };
      ztrail.length = 0;
      if (!uni.away && !uni.busy) {
        uni.busy = true;
        uniHeld = true;
      }
    };
    // the point `d` back along the way the girl went
    const trailBack = d => {
      let px = girl.x,
        pz = girl.z;
      for (let i = ztrail.length - 1; i >= 0; i--) {
        const l = Math.hypot(ztrail[i][0] - px, ztrail[i][1] - pz);
        if (l >= d) {
          const k = d / l;
          return [px + (ztrail[i][0] - px) * k, pz + (ztrail[i][1] - pz) * k];
        }
        d -= l;
        px = ztrail[i][0];
        pz = ztrail[i][1];
      }
      // (the girl has not gone that far yet)
      return null;
    };
    const stepSisBoard = dt => {
      if (uniHeld) {
        if (S.playing() && S.playing() !== ride) {
          // (her car or the train has taken the unicorn over: theirs now)
          uniHeld = false;
        } else if (!zb) {
          uniHeld = false;
          uni.busy = false;
        } else {
          // waiting: it stands and watches them
          uni.walking = false;
          if (Math.abs(girl.x - uni.x) > 0.4) uni.face = Math.sign(girl.x - uni.x);
        }
      }
      if (!zb) return;
      const z = zb.z,
        b = zb.b;
      if (!sisterHas(S, ZB)) {
        zb = null;
        return;
      }
      zb.t += dt;
      if (riding && bmode === 'ride') {
        const last = ztrail[ztrail.length - 1];
        if (!last || Math.hypot(girl.x - last[0], girl.z - last[1]) > 0.06) {
          ztrail.push([girl.x, girl.z]);
          if (ztrail.length > 300) ztrail.shift();
        }
      }
      if (zb.mode === 'run') {
        if (!riding) {
          home(S, ZB, 1);
          zb = null;
          return;
        }
        // (to the near side of her board, out of the way of the girl and her unicorn by the rack)
        if (
          run(z, ox + b.x, oz + b.z + (zb.near ?? (zb.near = S.free(ox + b.x, oz + b.z + 0.95) ? 0.95 : 0.3)), dt, 3.4)
        ) {
          zb.mode = 'on';
          zb.t = 0;
          zb.from = [z.x, z.z];
          // (she puts her board down half a step nearer, out of the girl's way, and hops on)
          const nz = S.free(ox + b.x, oz + b.z + 0.65) ? 0.65 : 0;
          zb.bfrom = [b.x, b.z];
          zb.bto = [b.x, b.z + nz];
        }
        return;
      }
      if (zb.mode === 'on') {
        const k = Math.min(1, zb.t / 0.35);
        b.x = zb.bfrom[0] + (zb.bto[0] - zb.bfrom[0]) * k;
        b.z = zb.bfrom[1] + (zb.bto[1] - zb.bfrom[1]) * k;
        putBoard(b);
        z.lift = Math.sin(k * Math.PI) * 0.3 + 0.13 * k;
        z.x = zb.from[0] + (ox + b.x - zb.from[0]) * k;
        z.z = zb.from[1] + (oz + b.z - zb.from[1]) * k;
        z.walking = false;
        if (k >= 1) {
          zb.mode = 'ride';
          zb.t = 0;
          sisRides++;
        }
        return;
      }
      if (zb.mode === 'ride') {
        const [tx, tz] = trailBack(1.8) || [z.x, z.z],
          dx = tx - z.x,
          dz = tz - z.z,
          d = Math.hypot(dx, dz);
        let moving = false;
        if (d > 0.05) {
          const st = Math.min(d, (d > 1 ? 4.0 : 3.3) * dt);
          moving = S.move(z, (dx / d) * st, (dz / d) * st);
          if (d > 0.2) b.a = Math.atan2(-dz, dx);
          if (Math.abs(dx) > 0.15) z.face = Math.sign(dx);
        }
        b.x = z.x - ox;
        b.z = z.z - oz;
        putBoard(b);
        z.lift = 0.13;
        z.poseName = null;
        z.view = 'side';
        // (a kick now and then while she rolls)
        z.walking = moving && zb.t % 1.1 < 0.3;
        if (!riding) zb.since = (zb.since || 0) + dt;
        if (!riding && (d < 0.1 || zb.since > 2) && !zb.stop) {
          zb.stop = true;
          zb.mode = 'off';
          zb.t = 0;
          const sx = z.x - Math.sin(b.a) * 0.45,
            sz = z.z - Math.cos(b.a) * 0.45;
          zb.from = [
            z.x,
            z.z,
            ...(S.free(sx, sz) ? [sx, sz] : [z.x + Math.sin(b.a) * 0.45, z.z + Math.cos(b.a) * 0.45])
          ];
        }
        return;
      }
      if (zb.mode === 'off') {
        const k = Math.min(1, zb.t / 0.35);
        z.lift = Math.sin(k * Math.PI) * 0.3 + 0.13 * (1 - k);
        z.x = zb.from[0] + (zb.from[2] - zb.from[0]) * k;
        z.z = zb.from[1] + (zb.from[3] - zb.from[1]) * k;
        if (k >= 1 && zb.t > 0.9) {
          z.lift = 0;
          home(S, ZB, z.face || 1);
          zb = null;
        }
      }
    };
    // on the train: she runs to her own spot on the platform beside the girl's, and waits there
    // (on the coach's side of the girl, a little further back: not behind the engine's cab)
    const SPOT2 = [SPOT[0] - 0.75, SPOT[1] - 0.3];
    const sisTrainCome = () => {
      if (zt) return;
      const z = come(S, ZT, [ox + SPOT2[0] - 3, oz + SPOT2[1]]);
      if (z) zt = { mode: 'run', z, t: 0 };
    };
    const sisTrainStep = dt => {
      if (!zt) return;
      const z = zt.z;
      if (!sisterHas(S, ZT)) {
        z.with = null;
        zt = null;
        return;
      }
      zt.t += dt;
      // (the girl went off somewhere else before the train came: home again)
      if (!rmode && (!rGoing || zt.t > 25 || S.playing())) {
        rGoing = false;
        z.with = null;
        z.poseName = null;
        z.lift = 0;
        home(S, ZT, -1);
        zt = null;
        return;
      }
      if (zt.mode === 'run' && run(z, ox + SPOT2[0], oz + SPOT2[1], dt, 3.4)) {
        zt.mode = 'wait';
        z.view = 'front';
      }
    };
    // her seat: on the front bench beside the girl, a little behind her, on the side away from the camera (so the girl
    // is in front; at the oval's ends she slides over along the bench, never in one jump)
    let sisLat = 0.17;
    const sisSeat = (dt = 0) => {
      const want = Math.abs(coachV.hx) > 0.15 ? -0.17 * Math.sign(coachV.hx) : sisLat;
      sisLat += Math.sign(want - sisLat) * Math.min(Math.abs(want - sisLat), dt * 0.5);
      const [x, z] = [
        coachV.x + coachV.hx * 0.34 - coachV.hz * sisLat,
        coachV.z + coachV.hz * 0.34 + coachV.hx * sisLat
      ];
      return [ox + x, oz + z];
    };

    /* ---------------- every frame ---------------- */
    const floated = new Set();
    let lastPhase = -1,
      bellT = 0,
      flash = 0;
    return {
      start: LANDING,
      uni: [LANDING[0] - 1.2, LANDING[1] + 0.2],
      shadow: { follow: 24 },
      step({ dt, time }) {
        const here = S.where() === 'verkeer' || S.playing() === toy || S.playing() === ride || S.playing() === rit;
        // who walks, for the drivers to stop for: her (not in her car), her unicorn, the geese
        T.peds.length = 0;
        if (S.playing() !== toy && S.playing() !== rit) {
          T.peds.push({ x: girl.x - ox, z: girl.z - oz, r: 0.3 });
          if (!uni.away) T.peds.push({ x: uni.x - ox, z: uni.z - oz, r: 0.45 });
        }
        T.peds.push({ x: goose.x - ox, z: goose.z - oz, r: 0.35 });
        const zz = S.zus();
        if (zz && zz.out && !(zt && zt.mode !== 'run' && zt.mode !== 'wait'))
          T.peds.push({ x: zz.x - ox, z: zz.z - oz, r: 0.3 });
        stepSisBoard(dt);
        sisTrainStep(dt);
        for (const f of goslings) T.peds.push({ x: f.x - ox, z: f.z - oz, r: 0.2 });
        // her unicorn gives way to the geese as everybody does: walking after her it goes in front of or behind each one it
        // passes, never through it (after waiting for the girls on their boards it may have far to go, over their way)
        if (here && !uni.busy && !uni.away)
          for (const f of [goose, ...goslings]) {
            const ex = uni.x - f.x,
              ez = uni.z - f.z;
            if (Math.abs(ex) < 1.3 && Math.abs(ez) < 0.45) {
              const need = (ez >= 0 ? 0.45 : -0.45) - ez;
              S.move(uni, 0, Math.sign(need) * Math.min(Math.abs(need), dt * 3));
            }
          }
        if (here) {
          if (S.playing() !== toy) T.step(dt);
          placeGeese(dt);
        }
        trainS = train.s;
        for (const X of crossings) X.shut = isClosed(X);
        // the train's wagons behind the engine, its station stop
        wagonV.forEach((w, i) => {
          const [x, z, hx, hz] = pointAt(track, train.s - GAP[i]);
          w.x = x;
          w.z = z;
          w.hx = hx;
          w.hz = hz;
          w.g.position.set(x, RY - 0.03, z);
          w.g.rotation.y = Math.atan2(-hz, hx);
        });
        // (on the train: in their seats where the coach is drawn now, as in her car below)
        const onTrain = S.playing() === rit && rmode === 'ride';
        if (onTrain) {
          [girl.x, girl.z] = bench(0.5);
          if (!uni.away) [uni.x, uni.z] = bench(-0.5);
        }
        const sisOnTrain = !!(zt && zt.z && zt.mode === 'ride' && rmode);
        if (sisOnTrain) [zt.z.x, zt.z.z] = sisSeat(0);
        if (dwell > 0 && here) {
          dwell -= dt;
          if (dwell <= 0) {
            departed = true;
            if (rmode === 'ride') rounds++;
            if (Math.hypot(girl.x - ox - TRAIN.cx, girl.z - oz - TRAIN.cz) < 16) sfx.toot();
          }
        }
        engine.position.set(train.x, RY - 0.03, train.z);
        engine.rotation.y = Math.atan2(-train.hz, train.hx);
        frog.x = ox + train.x - train.hx * 0.45;
        frog.z = oz + train.z - train.hz * 0.45;
        frog.lift = 0.28;
        frogWave -= dt;
        frog.act = () => frog.setFrame(frogWave > 0 ? 1 : 0);
        trainFrame(dt);
        if (Math.abs(train.hx) > 0.2) frog.face = Math.sign(train.hx);
        if (train.v > 0.3 && here && (chug -= dt) <= 0) {
          chug = 0.45;
          if (Math.hypot(girl.x - ox - train.x, girl.z - oz - train.z) < 9) sfx.chug();
        }
        // the crossings: arms down while it is shut, the lamps blink in turn, the bell rings when she is near
        let ringing = false;
        flash += dt;
        for (const X of crossings) {
          X.open += ((X.shut ? 0 : 1) - X.open) * Math.min(1, dt * 2.2);
          for (const a of X.arms) a.rotation.z = (X.open * Math.PI) / 2.05;
          if (X.shut && Math.hypot(girl.x - ox - X.x, girl.z - oz - X.z) < 7) ringing = true;
        }
        const on = Math.floor(flash * 2.4) % 2;
        for (const X of crossings) {
          X.la.color.set(X.shut && on ? '#e0574f' : '#5c4848');
          X.lb.color.set(X.shut && !on ? '#e0574f' : '#5c4848');
        }
        if (ringing && here && (bellT -= dt) <= 0) {
          bellT = 0.6;
          sfx.ding();
        }
        // the lights
        if (C.phase !== lastPhase) {
          lastPhase = C.phase;
          showLights();
          if (here && Math.hypot(girl.x - ox, girl.z - oz - 1.5) < 9) sfx.tick();
        }
        // the cars and their drivers
        for (const v of drivers) {
          v.car.g.position.set(v.x, RY - 0.03, v.z);
          v.car.g.rotation.y = Math.atan2(-v.hz, v.hx);
          const f = v.fig;
          f.x = ox + v.x + v.hx * v.seat;
          f.z = oz + v.z + v.hz * v.seat;
          f.lift = 0.12;
          if (Math.abs(v.hx) > 0.2) f.face = Math.sign(v.hx);
          const w = waveT.get(v) || 0;
          if (w > 0) waveT.set(v, w - dt);
          f.act = () => f.setFrame(w > 0 ? 1 : 0);
        }
        for (const v of riders) {
          const f = v.fig;
          f.x = ox + v.x;
          f.z = oz + v.z;
          if (Math.abs(v.hx) > 0.15) f.face = Math.sign(v.hx);
          v.ring = (v.ring || 0) - dt;
          v.turn = ((v.turn || 0) + v.v * dt * 2.2) % 3;
          const fr =
            v.name === 'konijn'
              ? v.ring > 0
                ? 3
                : Math.floor(v.turn) % 3
              : v.v > 0.2
                ? Math.floor((time * 2.5) % 3)
                : 0;
          f.act = () => f.setFrame(fr);
        }
        // cars are solid: she walks round a stopped one, never into it (hers only while it stands parked)
        for (const v of drivers) v.solid.move(v.x, v.z, 0.55);
        mySolid.move(me.x, me.z, mode ? 0 : 0.55);
        trailSolid.move(trailV.x, trailV.z, mode ? 0 : 0.55);
        // her car and trailer
        mine.g.position.set(me.x, RY - 0.03, me.z);
        mine.g.rotation.y = drawnA;
        placeTrailer();
        // her and her unicorn in their seats where the car and the trailer are drawn now (the toy's step, which runs
        // before this, put them where the trailer was a frame ago: Oscar saw the unicorn jitter in it), and level with
        // them, as the drivers are: not up and down over the road's paint and kerbs
        const sat = S.playing() === toy && (mode === 'drive' || mode === 'park') && seated !== null;
        if (sat) seat(seated);
        for (const [f, on] of [
          [girl, (sat && seated) || onTrain],
          [uni, (sat || onTrain) && !uni.away],
          [S.zus(), sisOnTrain]
        ])
          if (!f) continue;
          else if (on) {
            f.floatY = RY;
            floated.add(f);
          } else if (floated.has(f)) {
            f.floatY = undefined;
            floated.delete(f);
          }
        garageFrame(dt);
      },
      toys: {
        auto: {
          state: () => ({
            mode,
            seg: me.seg.kind,
            from: me.seg.from && me.seg.from.name,
            to: me.seg.to && me.seg.to.name,
            s: me.s,
            v: me.v,
            x: me.x + ox,
            z: me.z + oz,
            lat: me.lat,
            waiting: me.waiting,
            route: !!route,
            free: !!me.frozen,
            sx: me.x,
            sz: me.z,
            bumps,
            aim,
            honks,
            push,
            h: [me.hx, me.hz],
            drives,
            gmode,
            fills,
            washes,
            gp,
            gt,
            noz: nozzle.position.toArray(),
            pump: S.onScreen(ox + pumpAt[0], 0.6, oz + pumpAt[1]),
            gwant,
            trail: [trailV.x + ox, trailV.z + oz],
            // (the south road beside the pump: a tap there is a way, not the garage)
            layRoad: (p => S.onScreen(ox + p[0], 0.03, oz + p[1]))(layAt(WASH_S - 0.6, -0.45)),
            playing: S.playing() === toy,
            // (for the tests: how far the unicorn and the drivers are drawn from their seats, as last drawn)
            jit: [
              Math.hypot(uni.g.position.x - ox - trailer.position.x, uni.g.position.z - oz - trailer.position.z),
              Math.max(
                0,
                ...drivers.map(v =>
                  Math.hypot(
                    v.fig.g.position.x - ox - v.car.g.position.x - v.hx * v.seat,
                    v.fig.g.position.z - oz - v.car.g.position.z - v.hz * v.seat
                  )
                )
              ),
              uni.g.position.y,
              drivers[0].fig.g.position.y,
              girl.g.position.y
            ],
            // (where on the screen: her car, and a spot on the main street in front of the houses)
            scr: S.onScreen(ox + me.x, 0.35, oz + me.z),
            road: S.onScreen(ox - 9, 0.03, oz + 1.9)
          }),
          // (for the tests: push as the stick would, or let go)
          push: m => {
            tpush = m;
          },
          // (drive by itself towards a place, in the set's measure: as a tap on the ground there)
          to: (x, z) => {
            aim = [x, z];
          },
          // (the car, driving, put somewhere by hand: at x, z heading `a` (0 east, π/2 north))
          put: (x, z, a) => {
            if (mode !== 'drive' || gmode) return;
            detach();
            Object.assign(me, { x, z, hx: Math.cos(a), hz: -Math.sin(a), v: 0 });
            resetTrail();
            S.unsteer();
            aim = null;
            tpush = null;
          },
          out: () => {
            if (mode === 'drive' && !wantOut) {
              wantOut = true;
              outT = 0;
            }
          },
          // (a tap on the road far east, by B; on the north road; back by the landing)
          east: () => {
            aim = [15.5, 2.0];
          },
          // (on the south road's eastbound lane, just east of the garage)
          south: () => {
            aim = [14.6, 10.7];
          },
          north: () => {
            aim = [-8, -9.4];
          },
          home: () => {
            aim = [-6, 10.8];
          },
          // (as a tap on the pump while she drives)
          garage: () => {
            if (mode === 'drive') goGarage();
          },
          // (for the test: the parked car back at its spot by the landing, so every part starts alike)
          back: () => {
            if (mode !== null) return;
            for (const n of Object.values(net.nodes)) n.busy.delete(me);
            Object.assign(me, { frozen: false, seg: startLane, s: startS, v: 0, going: false, lat: 0.75, latTo: 0.75 });
            me.next = chooseNext(startLane);
            const [x, z, hx, hz] = pointAt(startLane, startS);
            Object.assign(me, { hx, hz, x: x - hz * 0.75, z: z + hx * 0.75 });
            resetTrail();
          }
        },
        lichten: { state: () => ({ phase: C.phase, ns: lightOf(C, 'ns'), ew: lightOf(C, 'ew') }) },
        trein: {
          state: () => ({
            s: train.s,
            v: train.v,
            x: train.x + ox,
            z: train.z + oz,
            dwell,
            rmode,
            sis: zt && zt.mode,
            rounds,
            trips,
            offWanted,
            girlAt: [girl.x, girl.z, girl.lift],
            shut: crossings.map(X => X.shut),
            crossings: crossings.map(X => [X.x + ox, X.z + oz])
          }),
          // (as a tap on her while she rides)
          off: () => {
            if (rmode === 'ride') offWanted = true;
          }
        },
        verkeer: {
          state: () => ({
            cars: T.all
              .filter(v => !v.frozen)
              .map(v => ({ name: v.name, x: v.x + ox, z: v.z + oz, v: v.v, waiting: v.waiting, dist: v.dist || 0 })),
            geese: [goose.x, goose.z, gdir],
            gheld,
            // (how near the geese come to her car and its trailer)
            gnear: Math.min(
              ...[goose, ...goslings].map(f =>
                Math.min(ptSeg(f.x - ox, f.z - oz, ...stick(me)), ptSeg(f.x - ox, f.z - oz, ...stick(trailV)))
              )
            ),
            zebra: [ZEBRA_X, zebraZ],
            riding: riding && riding.kind,
            rides,
            sisBoard: zb && zb.mode,
            uniWaits: uniHeld,
            boards: boards.map(b => [b.kind, b.x + ox, b.z + oz]),
            sisRides,
            zus: S.zus() && [S.zus().x, S.zus().z, !!S.zus().out]
          }),
          off: () => {
            if (riding) offNext = true;
          },
          // (for the tests: the geese set off from their pond to the shore now)
          geese: () => {
            gs = G0 + 0.01;
            gdir = 1;
          }
        }
      },
      // (the picture runs ahead of her: `ahead` in paper.js)
      leads: true,
      shots: [
        // behind the houses (their gardens, the north road behind them): from higher up, over their roofs
        { name: 'achter', zone: BEHIND, span: 13, tall: 9, rise: 0.85, riseTall: 0.95, ly: 0.3 },
        { name: 'verkeer', span: 13.5, tall: 9, rise: 0.3, riseTall: 0.45, ly: 0.4 }
      ],
      places: {
        start: LANDING,
        kruispunt: [-2.6, 4.0],
        straat: [-9, 3.4],
        noord: [0, -12.6],
        oost: [20.8, 1.5],
        west: [-20.8, 1.5],
        station: [TRAIN.cx + 1.2, TRAIN.cz - TRAIN.rz - 0.9],
        vijver: [-5.6, 6.8],
        rek: [RACK[0] + 1.7, RACK[1] + 0.9],
        achter: [-9, -6.8],
        garage: layAt(WASH_S + 1.6, 3.0).slice(0, 2),
        pomp: [pumpAt[0], pumpAt[1] - 0.9],
        wasstraat: layAt(IDLE, LAY + 1.25).slice(0, 2)
      }
    };
  }
};
