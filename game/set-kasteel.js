// The castle's island: east of the meadow's waterfall, ringed by mountains, reached only on the winged unicorn.
//   the castle      at the back: three windows with shutters, and somebody behind each (a tap opens one)
//   the carousel    she and the unicorn ride it; pushing turns it, and it keeps turning
//   who lives here  the peacock on the lawn (its tail opens into a fan), the baby dragon asleep by its rock (smoke rings, then fireworks)
//   the garden    the king's garden on two axes (docs/islands/kasteel.md): the landing mount, the canal, the court, four low rises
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
import { way, ground } from './paths.js';
import { shore, meadow, bouquet, flowerBed, pinwheel, fountain, bench, lantern, GROUND } from './props.js';
import { castle, carousel } from './castle.js';
import { peacock, dragon, swans } from './critters2.js';
import { befriend } from './companion.js';
import { musician, roseKeeper } from './folk.js';
import { PEOPLE2, PROPS2 } from './people2.js';
import { kasteelLand, BACK } from './lands.js';
import { roseHedge, pennant, goldBall } from './flora.js';
import { cardField } from './cardfield.js';
import { leafPiles } from './leafpile.js';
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
    // (no beach round it any more, Oscar 2026-12-02: "the castle doesnt need a coastline": the gravel runs out to the
    // island's rim, the sand's outline, and the mountains stand on that rim, half on the gravel and half in the sea)
    const { SAND: RIM, bridge: BR } = kasteelLand();

    // the castle's own look (Oscar: the islands felt alike): 'the royal garden'. Grass all over now, gravel only for the
    // ways and the rounds (Oscar, 2026-12-02: "the entire castle area should be grass with paths and pool and the bushes
    // of course. now its white area")
    const GRAVEL = paper('#e4dac6', { map: sandMap, bump: sandBump }),
      TURF = paper('#a2c87c', { map: grassMap, bump: grassBump });
    shore(S, [[RIM, H_GRASS, 0.87, TURF]]);
    /* mountains all round the castle's island (Oscar: "add mountains around it. then players really need the flying unicorn to get there"):
       no bridge any more, and a ring of paper peaks on the rim, their feet overlapping, tall and snow-capped at the back
       and the sides, low rocky hills at the front so the garden shows over them. They are not ground to stand on: she can
       only come down inside, in the garden, on her winged unicorn */
    const peaks = [],
      MR = rng(781);
    // (Oscar, 2026-11-29: "the mountains are pointy and in the way": towards the meadow, the west, and at the front they are
    // low, so the castle shows over them from the meadow's mountain; tall ones only behind it)
    // (Oscar, 2026-12-02: "part of the castle surroundings spiky mountains and part of it flat things. those flat things are
    // ugly. the mountains are too spiky. make it cuter mountains everywhere": one family all the way round now, soft paper
    // mountains shaped like a bell, a round top with a snow cap that drips, and a baby mountain tucked in between. The
    // heights still follow the cameras: tall only at the back (behind the castle, below its tower's top, where mama lands),
    // middling at the sides, low towards the meadow, and little at the front. The front row stood half a metre high because
    // at .8 to 1.25 it hid her legs when she walked right up to it (2026-12-01); now she is kept a step further off it
    // there (a wider footprint inwards), and the little mountains stand a little out over the rim, so they can be cute ones again.)
    const SNOW = paper('#fbf7ee', { extra: { flatShading: true } });
    // the bell: wide at the foot, round at the top; s from the foot (0) to the top (1)
    const bellR = s => Math.pow(Math.log(0.1 + s * 0.9) / Math.log(0.1), 0.5);
    const mountain = (x, z, h, r, col, seed) => {
      const R = rng(seed),
        g = new THREE.Group(),
        prof = [new THREE.Vector2(r * 1.03, -0.06)];
      for (let i = 0; i <= 8; i++) prof.push(new THREE.Vector2(r * bellR(i / 8) + 0.001, (i / 8) * h));
      const m = new THREE.Mesh(new THREE.LatheGeometry(prof, 10), paper(col, { extra: { flatShading: true } }));
      m.castShadow = m.receiveShadow = true;
      g.add(m);
      // the snow cap, its edge dripping down in rounded tongues (only the top: the mountain's own colour shows)
      const sc = h > 2.5 ? 0.72 : h > 1.4 ? 0.7 : 0.66,
        drips = 5 + Math.floor(R() * 3),
        ph = R() * 6.28,
        J = 30,
        M = 3,
        pos = [],
        uv = [],
        idx = [];
      for (let j = 0; j <= J; j++) {
        const th = (j / J) * 6.283,
          s0 = sc - 0.1 * Math.pow(0.5 + 0.5 * Math.cos(th * drips + ph), 2);
        for (let i = 0; i <= M; i++) {
          const s = s0 + (1 - s0) * (i / M),
            rr = r * bellR(s) * 1.05 + 0.012;
          pos.push(Math.cos(th) * rr, s * h + 0.012, -Math.sin(th) * rr);
          uv.push(j / J, i / M);
        }
      }
      for (let j = 0; j < J; j++)
        for (let i = 0; i < M; i++) {
          const p = j * (M + 1) + i,
            q = p + M + 1;
          idx.push(p, q, p + 1, q, q + 1, p + 1);
        }
      const cg = new THREE.BufferGeometry();
      cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      // (with a uv, so the stage glues it with the rest: one draw for all the caps)
      cg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      cg.setIndex(idx);
      cg.computeVertexNormals();
      const cap = new THREE.Mesh(cg, SNOW);
      cap.castShadow = true;
      g.add(cap);
      g.position.set(x, -0.3, z);
      g.rotation.y = R() * 6.28;
      const sq = 0.88 + R() * 0.2;
      g.scale.set(sq, 1, 2 - sq);
      root.add(g);
    };
    const LILAC = ['#b7aed0', '#a99fc6', '#c3bbd8', '#b9b4d9'],
      SOFT = ['#b9acd8', '#aaa7d6', '#c5afd6', '#aeb5dd'];
    for (let a = 0; a < 6.283; a += 0.12) {
      // (the island is longer now, to the west: the ring with it)
      const c = Math.cos(a),
        s = Math.sin(a),
        x = -5 + c * 20.5,
        z = -0.1 + s * 11.6,
        south = s > 0.45,
        back = s < -0.3 && c > -0.5,
        west = c < -0.5 && !back,
        n = peaks.length,
        // outwards, across the rim
        nl = Math.hypot(c / 20.5, s / 11.6),
        ox = c / 20.5 / nl,
        oz = s / 11.6 / nl;
      // the height and width for each stretch of the ring (the ceilings: see above)
      const [h, r, out, foot] = back
        ? [2.7 + MR() * 1.0, 2.0 + MR() * 0.3, 0.1, 1.5]
        : south
          ? [0.9 + MR() * 0.18, 1.05 + MR() * 0.15, 0.45, 1.6]
          : west
            ? [1.0 + MR() * 0.25, 1.3 + MR() * 0.2, 0, 1.35]
            : [1.7 + MR() * 0.55, 1.55 + MR() * 0.25, 0, 1.4];
      mountain(x + ox * out, z + oz * out, h, r, (back ? LILAC : SOFT)[n % 4], 790 + n);
      // a baby mountain tucked in behind, between this one and the next
      const a2 = a + 0.06,
        bx = -5 + Math.cos(a2) * 20.5 + ox * (out + 0.7),
        bz = -0.1 + Math.sin(a2) * 11.6 + oz * (out + 0.7);
      if (n % 2 || back) mountain(bx, bz, h * (0.5 + MR() * 0.15), r * 0.7, SOFT[(n + 2) % 4], 990 + n);
      // where nobody walks: the foot, kept wider inwards at the front, so she cannot come right up to the little ones there
      peaks.push(circlePts(foot, 790 + n, 14).map(([px, pz]) => [x + px, z + pz]));
    }

    S.sea({ land: [RIM], x0: -50, x1: 32, z0: -24, z1: 26, deep: [230, 180, 0, 0], fine: 1.8 });

    /* ---------------- the garden, laid out on its map (docs/islands/kasteel.md; Oscar, 2026-12-01: "the paths sometimes
       feel random ... some areas perhaps could benefit from like little hills"). The king's garden on two axes: she lands
       on a round mount of lawn in the west, one walk takes her east past the canal to the court with the golden ball, and
       from there the castle's own axis runs north to the gate and south to a little lookout mount. On the cross walk two
       crossings, mirrored: from each a way north and one south. West: up onto the dragon's knoll, and to the peacock's lawn.
       East: to the carousel (tall, so at the back beside the castle), and up onto the low rose terrace. Every way ends at
       the rim of what it goes to. */
    const AX = 0,
      CZ = 0.6,
      XW = -8.2,
      XE = 8.0,
      CAR_Z = -2.6,
      CANAL = -14.9;
    const LAWN = paper('#9fcf73', { map: grassMap, bump: grassBump }),
      LAWN2 = paper('#78ad52', { map: grassMap, bump: grassBump }),
      KNOLL = paper('#a9c97e', { map: grassMap, bump: grassBump }),
      BOX = paper('#4f7a4f'),
      BOX2 = paper('#5f8a58');
    const roundRect = roundRectPts,
      ell = (cx, cz, rx, rz, n = 44) =>
        Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * 6.283) * rx, cz + Math.sin((i / n) * 6.283) * rz]);
    // (no raised patches any more, Oscar 2026-12-02: "i also dont like the heightened circular patch with the two plant
    // pots on top. at the west side there is also a heightened part with flowers dont do that": the landing, the dragon's
    // knoll, the rose terrace and the lookout mount are all on the lawn now)
    for (const p of peaks) S.floor(null, p); // (first: where a mountain stands there is no ground)
    S.floor(H_GRASS, RIM);
    const H_LAND = H_GRASS,
      H_KNOLL = H_GRASS,
      H_TERR = H_GRASS;

    // the mountains' foot all the way round the rim (Oscar, 2026-12-02: "not nice how the mountains at the bottom of the
    // island are not covering the side of the island itself"): a low lilac slope from just inside the rim down into the
    // sea, its top in little waves, so between two mountains there is more mountain, never the island's cut side
    {
      const n = RIM.length,
        pos = [],
        uv = [],
        idx = [],
        prof = [
          [-0.3, 0.012],
          [0.2, 0.16],
          [0.65, -0.06],
          [1.2, -0.62]
        ];
      let mx = 0,
        mz = 0;
      for (const [x, z] of RIM) {
        mx += x / n;
        mz += z / n;
      }
      for (let i = 0; i <= n; i++) {
        const [x, z] = RIM[i % n],
          [xa, za] = RIM[(i + n - 1) % n],
          [xb, zb] = RIM[(i + 1) % n];
        let nx = zb - za,
          nz = xa - xb;
        const l = Math.hypot(nx, nz) || 1;
        nx /= l;
        nz /= l;
        if (nx * (x - mx) + nz * (z - mz) < 0) {
          nx = -nx;
          nz = -nz;
        }
        const bump = 0.05 + 0.12 * Math.pow(0.5 + 0.5 * Math.sin(i * 1.3) * Math.cos(i * 0.47), 2);
        prof.forEach(([d, y], j) => {
          pos.push(x + nx * d, y + (j === 1 ? bump : 0), z + nz * d);
          uv.push(i / n, j / 3);
        });
      }
      for (let i = 0; i < n; i++)
        for (let j = 0; j < 3; j++) {
          const p = i * 4 + j,
            q = p + 4;
          idx.push(p, q, p + 1, q, q + 1, p + 1);
        }
      const fg = new THREE.BufferGeometry();
      fg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      fg.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      fg.setIndex(idx);
      fg.computeVertexNormals();
      const foot = new THREE.Mesh(fg, paper(SOFT[1], { side: THREE.DoubleSide, extra: { flatShading: true } }));
      foot.receiveShadow = true;
      root.add(foot);
    }

    const laid = [];
    let layer = 0;
    // (the gravel gets a cut edge of its own colour: where a walk runs into a round or the canal's apron, a pale one drew a
    // seam across the gravel, one piece laid on top of another instead of one raked floor)
    const GRAVEL_HEX = ground('gravel').color.getHexString();
    const lay = (pts, c, y = H_GRASS) => {
      const up = 0.015 + layer++ * 0.003;
      const m = typeof c === 'string' ? P(c) : c;
      root.add(slab(pts, y + up, up, m, m.color && m.color.getHexString() === GRAVEL_HEX ? m : whiteEdge));
      laid.push(pts);
      return pts;
    };
    // the rounds where ways meet are of the ways' own raked gravel
    const round = (cx, cz, rx, rz, seed) => lay(blob(cx, cz, rx, rz, seed, 44, 0.015), ground('gravel'));
    const walk = (line, w, seed) => way(root, lay, line, w, seed, 'gravel', undefined, 0);
    // the canal in a gravel apron she walks round on both sides (laid first: its stone rim, below, stands just above it)
    lay(roundRect(CANAL, CZ, 7.4, 3.5, 1.3), ground('gravel'));
    // the cross walk: the landing, the canal's apron, the west crossing, the court, the east crossing
    walk(
      [
        [-19.55, CZ],
        [-18.5, CZ]
      ],
      1.0,
      732
    );
    walk(
      [
        [-11.3, CZ],
        [XW - 0.9, CZ]
      ],
      1.0,
      738
    );
    walk(
      [
        [XW + 0.9, CZ],
        [-2.3, CZ]
      ],
      1.0,
      739
    );
    walk(
      [
        [2.3, CZ],
        [XE - 0.9, CZ]
      ],
      1.0,
      740
    );
    // up to the gate, and the long walk south to a little round at its end
    walk(
      [
        [AX, CZ - 1.85],
        [AX, -2.6],
        [AX, -3.75]
      ],
      1.1,
      735
    );
    walk(
      [
        [AX, CZ + 1.85],
        [AX, 5],
        [AX, 6.6]
      ],
      1.1,
      733
    );
    // from each crossing north up to its rise and south to its room
    walk(
      [
        [XW, CZ - 0.75],
        [XW, -1.6]
      ],
      0.8,
      741
    );
    walk(
      [
        [XW, CZ + 0.75],
        [XW, 3.0]
      ],
      0.8,
      742
    );
    walk(
      [
        [XE, CZ - 0.75],
        [XE, CAR_Z + 1.75]
      ],
      0.8,
      743
    );
    walk(
      [
        [XE, CZ + 0.75],
        [XE, 3.05]
      ],
      0.8,
      744
    );
    // the rounds are laid after the walks, over their ends: each walk's kerbs run up to the round and
    // stop there, and the gravel goes on as one floor (Oscar, of the forest: "the connections for other paths also feel
    // weird. like just things added on top of each other instead of truly being connected")
    round(AX, CZ, 2.4, 1.97, 731); // the round court before the gate
    round(XW, CZ, 1.0, 0.85, 736); // the west crossing
    round(XE, CZ, 1.0, 0.85, 737); // the east crossing
    round(AX, 7.35, 1.0, 0.8, 745); // the end of the long walk south

    // the canal: a stone rim, still water with lily pads
    const POND = roundRect(CANAL, CZ, 5.4, 1.5, 0.7);
    root.add(slab(roundRect(CANAL, CZ, 5.9, 2.0, 0.9), H_GRASS + 0.05, 0.05, P('rock2'), P('rock'))); // its stone rim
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
      [-16.8, CZ + 0.25, 0.22],
      [-15.5, CZ - 0.3, 0.18],
      [-13.8, CZ + 0.35, 0.2],
      [-12.8, CZ - 0.2, 0.16]
    ]) {
      const pad = slab(circlePts(r, 740 + px * 10, 12), H_GRASS + 0.08, 0.01, paper('#7fae6a'), whiteEdge);
      pad.position.set(px, 0, pz);
      root.add(pad);
    }
    S.solid({ x: CANAL, z: CZ, r: 0.01 });
    S.wall(CANAL, CZ, 2.95, 1.0); // (round it, not through it)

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
    // clipped cones along the canal's apron, a gap in the front row opposite its middle (a cone stood in front of her there)
    for (const s of [-1, 1])
      for (const x of s > 0 ? [-18.0, -16.5, -13.3, -11.8] : [-18.0, -16.5, -14.9, -13.3, -11.8])
        topiary(S, x, H_GRASS, CZ + s * 2.15, 'cone');

    /* ---------------- things ---------------- */
    S.shared.keepAt = [...S.at([0, -5.15]), H_GRASS + 4.1];
    S.shared.towerTop = [...S.at([1.55, -6.25]), H_GRASS + 5.66]; // (the floor at the top of the tall round tower, castle.js: where mama lands, mamafly.js)   // (where the top of the keep is, in the world: the meadow's mountain looks out at it, mountain.js)
    const burg = castle(S, 0, H_GRASS, -4.9, 'kasteelzaal'),
      turn = carousel(S, XE, H_GRASS, CAR_Z),
      well = goldBall(S, AX, H_GRASS + 0.015, CZ),
      bunch = bouquet(S);
    const beds = [];
    for (const s of [-1, 1]) {
      roseHedge(S, s * 1.3, -2.9, s * 3.9, -2.9, H_GRASS, 760 + s, flora);
      roseHedge(S, s * 3.9, -2.9, s * 3.9, -1.5, H_GRASS, 764 + s, flora);
    } // (the rose hedges round the castle's front, as they were: already mirrored)
    const pair = (x, z, k, y = H_GRASS) => {
      topiary(S, -x, y, z, k);
      topiary(S, x, y, z, k);
    };
    pair(1.25, -1.9, 'two'); // either side of the way to the gate
    for (const x of [4.4, 6.0]) for (const z of [CZ - 0.95, CZ + 0.95]) pair(x, z, 'cone'); // cones lining the cross walk (out from the court: the herald's audience sits on its west rim)
    // the dragon's rock on its knoll in the north-west; the dragon asleep at its foot
    root.add(slab(blob(XW - 0.1, -3.1, 1.2, 0.8, 735, 20, 0.08), H_KNOLL + 0.34, 0.34, P('rock2'), P('rock')));
    S.solid({ x: XW - 0.1, z: -3.1, r: 0.95 });
    for (const [cx, cz] of [
      [-4.4, 8.0],
      [4.4, 8.0],
      [AX, 7.85],
      [XE + 1.3, CZ]
    ])
      S.coinAt(cx, cz); // coins: by the two beds, on the round at the end of the long walk, where the cross walk ends in the east
    const live = {
      pauw: peacock(S, XW, 3.9),
      draakje: befriend(S, dragon(S, -6.7, -2.2), { speed: 2.2, hop: 1.3 }),
      /* the castle's companion (companion.js) */
      // the herald: on the court's north-west rim by the end of the rose hedge, facing the court, where his audience
      // sits round him on the open gravel (he stood squeezed between the hedge and the tower)
      trompetter: musician(S, 'trompetter', PEOPLE2.trompetter, PROPS2.noot2, -2.55, -2.15, {
        sound: () => S.sfx.song('ode', 'trumpet'),
        play: [0, 1],
        rest: 2,
        end: 3,
        from: [0.68, 1.2],
        loop: 3.8,
        guests: () => [live.pauw, live.draakje]
      }),
      // the rose keeper with her watering can on the court's north-east rim, the herald's partner across the gate's way
      // (2026-12-02, Oscar: "another animal and person to interact with in the castle courtyard"); and two swans on the canal
      rozen: roseKeeper(S, 2.6, -2.1),
      zwanen: swans(S, CANAL - 2.5, CANAL + 2.5, CZ)
    };
    const benches = [],
      lamps = [],
      mills = [];
    for (const s of [-1, 1]) pennant(S, s * 1.25, H_GRASS, -3.7, '#f2c65c'); // by the gate
    // the pink and the purple pennants: where the walk leaves the landing, like flags put out for her, and either side of
    // the carousel's front
    pennant(S, -19.05, H_GRASS, CZ - 0.85, '#e98f8f');
    pennant(S, -19.05, H_GRASS, CZ + 0.85, '#bba6ea');
    pennant(S, XE - 2.1, H_GRASS, CAR_Z + 1.2, '#e98f8f');
    pennant(S, XE + 2.1, H_GRASS, CAR_Z + 1.2, '#bba6ea');

    /* ---------------- cypresses; the parterres ---------------- */
    [
      [-5.7, -5.7, 3.0, H_GRASS],
      [-6.9, -5.1, 2.6, H_GRASS],
      [-8.1, -4.3, 2.2, H_KNOLL], // (the last of each row on its rise)
      [5.7, -5.7, 3.0, H_GRASS],
      [6.9, -5.1, 2.6, H_GRASS],
      [9.0, -5.0, 2.2, H_GRASS], // (behind the carousel)
      [-10.6, CZ - 1.55, 2.3, H_GRASS], // the pair closing the canal garden
      [-10.6, CZ + 1.55, 2.3, H_GRASS],
      [XE + 2.2, CZ - 1.0, 2.3, H_GRASS], // the pair closing the cross walk in the east
      [XE + 2.2, CZ + 1.0, 2.3, H_GRASS]
    ].forEach(([x, z, h, y]) => cypress(S, x, y, z, h));
    const hedgeRing = (outer, inner, y) => {
      const m = slab(outer, y + 0.14, 0.14, BOX, BOX2, [inner.slice().reverse()]);
      m.castShadow = true;
      root.add(m);
    };
    const spots = [];
    const parterre = (cx, cz, w, d, kind, rose, y = H_GRASS) => {
      const rr = kind === 'ring' ? Math.min(w, d) / 2 - 0.01 : 0.2;
      hedgeRing(roundRect(cx, cz, w + 0.32, d + 0.32, rr + 0.15), roundRect(cx, cz, w, d, rr), y);
      root.add(slab(roundRect(cx, cz, w, d, rr), y + 0.02, 0.02, LAWN, LAWN));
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
                  y + 0.024,
                  0.004,
                  LAWN2,
                  LAWN2
                )
              );
      }
      if (kind === 'cross') {
        // a cross of low hedge through the middle; in each quarter roses in two straight rows of three
        root.add(slab(roundRect(cx, cz, w, 0.18, 0.06), y + 0.12, 0.1, BOX, BOX2));
        root.add(slab(roundRect(cx, cz, 0.18, d, 0.06), y + 0.12, 0.1, BOX, BOX2));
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
                y + 0.02,
                cz + (qz * d) / 4 + ((b - 0.5) * d) / 5,
                { kind: 'rose', col: rose, big: 1.1 }
              ]);
      }
      if (kind === 'rows')
        // a long bed of roses in two straight rows (on the lawn the plain lawns in box were only an empty frame)
        for (let a = 0; a < Math.round(w / 0.55); a++)
          for (const b of [-1, 1])
            spots.push([
              cx - w / 2 + 0.3 + a * ((w - 0.6) / (Math.round(w / 0.55) - 1)),
              y + 0.02,
              cz + b * d * 0.22,
              { kind: 'rose', col: rose, big: 1.0 }
            ]);
      if (kind === 'ring')
        for (let k = 0; k < 10; k++) {
          const a = (k / 10) * 6.283;
          spots.push([
            cx + Math.cos(a) * (w / 2 - 0.3),
            y + 0.02,
            cz + Math.sin(a) * (d / 2 - 0.3),
            { kind: 'rose', col: rose, big: 1.05 }
          ]);
        }
    };
    for (const s of [-1, 1]) parterre(s * 3.4, 5.4, 3.6, 2.8, 'cross', '#f4a6c4');
    pair(5.5, 3.75, 'ball');
    pair(5.5, 7.05, 'ball'); // the two rose beds on the long walk south, mirrored
    parterre(XW, 4.4, 3.0, 2.4, 'checker'); // the peacock's checkerboard lawn in the west (the carousel stands as far out in the east)
    parterre(XE, 4.5, 2.0, 1.6, 'ring', '#d9706c', H_TERR);
    // (the red rose ring on its terrace in the south-east, low in front: the peacock's lawn is its partner. Nothing in its
    // middle: there she stands among the roses, and a clipped bush there hid her from the camera)
    // the two long rose beds in box either side of the canal garden, outside its cones: pink behind, red in front
    for (const s of [-1, 1]) parterre(CANAL, CZ + s * 3.45, 5.8, 1.4, 'rows', s < 0 ? '#f4a6c4' : '#d9706c');
    // the landing: a ring of pink roses round the mount's rim, open to the east where the walk leaves it
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * 6.283;
      if (Math.cos(a) > 0.75) continue;
      spots.push([
        -21.1 + Math.cos(a) * 1.42,
        H_LAND + 0.02,
        CZ + Math.sin(a) * 1.22,
        { kind: 'rose', col: '#f4a6c4', big: 1.0 }
      ]);
    }
    let si = 0;
    for (const [x, y, z, o] of spots.splice(0))
      flora.add('rose', x, y, z, { v: o.col === '#d9706c' ? 1 : 0, scale: o.big * 0.95 });
    flora.build();
    const grass = meadow(S, spots.length, () => spots[si++] || null, 762, 0, undefined, bunch);
    // fallen petals inside the two rose rings, the pink one round the landing and the red one on the terrace: run through
    // them and they whirl up and flutter down, as the forest's leaves (leafpile.js; Oscar, 2026-12-19: "de rozenblaadjes
    // vind ik zeker leuk")
    const groundAt = (x, z) => S.heightAt(...S.at([x, z])) ?? H_GRASS,
      onLawn = (x, z) => S.heightAt(...S.at([x, z])) !== null,
      PETAL = [0, 1, 2, 3, 4, 5, 6, 7].map(k => {
        const a = (k / 8) * Math.PI * 2;
        return [Math.cos(a) * 0.05 * (1 + 0.25 * Math.cos(a)), Math.sin(a) * 0.038];
      });
    const petals = [
      leafPiles(S, [[-21.0, CZ + 0.15, 40, 0.95]], groundAt, onLawn, {
        shape: PETAL,
        cols: ['#f4a6c4', '#f7c1d4', '#e98fb0', '#fbd9e4'],
        mound: '#f2b3c9'
      }),
      leafPiles(S, [[XE, 4.5, 28, 0.6]], groundAt, onLawn, {
        shape: PETAL,
        cols: ['#d9706c', '#e58a84', '#c85f5b'],
        mound: '#d47a74'
      })
    ];

    return {
      start: [-21.2, 0.6],
      uni: [-22.0, 1.3],
      // the dragon follows her and the swans keep their canal
      pets: [live.pauw.f],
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
        for (const p of petals) p.step(e);
        for (const q of [...beds, ...benches, ...lamps, ...mills, ...Object.values(live)]) if (!q.f?.perched) q.step(e);
      },
      toys: {
        ...live,
        rozenblaadjes: petals[0],
        rozenblaadjes2: petals[1],
        kasteel: burg,
        draaimolen: turn,
        bal: well,
        bos: bunch,
        gras: grass,
        bloemen: flora
      },
      shots: [
        { name: 'poort', zone: [-4.6, -4.2, 4.6, -0.9], span: 17, tall: 11, rise: 0.26, ly: 2.6 }, // before the castle: low and far enough back to see its roofs, and looking up a little: the tower's top shows
        { name: 'kasteel', span: 15, tall: 8.5, rise: 0.32 }
      ],
      spots: {
        draaimolen: [XE, 1.4, CAR_Z],
        raam0: [-1.95, 1.56, -4.33],
        raam1: [1.95, 1.56, -4.33],
        raam2: [0, 2.86, -4.38]
      },
      places: {
        start: [-21.2, 0.6],
        court: [0, 2.2],
        gate: [0, -3.4],
        carousel: [XE, -0.3],
        peacock: [-6.4, 4.4],
        dragon: [-5.4, -0.9],
        west: [-9.6, 0.6],
        pond: [CANAL, 2.0],
        far: [-21.6, 0.6],
        south: [0, 7.3],
        herald: [-1.4, 0.4],
        knoll: [XW, -1.9],
        terrace: [XE, 4.5]
      }
    };
  }
};
