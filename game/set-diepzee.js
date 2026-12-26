// The deep sea, seen from the side (Oscar, 2026-12-01: "when we enter we go down in some sort of 2d sideview (like when
// diving)"). A room far beside the world, like the dive under the beach and the moon. The yellow submarine from the
// submarine islet (set-duikboot.js) brings her here with her unicorn, her sister and its captain, the walrus, and takes them
// home. Everything below is Claude's pitch, which Oscar liked ("the sub part also sounds nice").
// The sea floor is a shelf that slopes down from the jetty on the left into the dark on the right, in three bands, darker
// as she goes and lighter again on the way up:
//   sunlit       turquoise, light coming down in rays: seaweed, a school of little fish, a sea star
//   twilight     blue: the old wreck on a ledge with the shy octopus in it, glowing jellyfish, and the whale, passing
//   the deep     dark: the coral garden that plays notes, the bubble vents, the anglerfish, a sea star
// Steering it: the stick, the arrows, or a finger in the water (it goes there). A tap on the submarine: ping! a sonar
// ring goes out and whatever it passes answers (glows, blinks, hums). Its headlight comes on by itself in the dark.
//   the claw     hangs under it on a cable and swings like a pendulum when the submarine moves (a small real sim). A tap on
//                it: it drops, grabs what it lands on, and reels up; a tap again lets go. A tap on a sea star: the
//                submarine goes over it and drops the claw. Catching the swing right is the skill
//   the octopus  a tap: it blushes another colour. Poked by the claw (or pinged up close) it takes fright: a puff of ink
//                and it ducks into the wreck. The third time it comes back out, it comes right out and waves all eight arms
//   the whale    a tap: it sings three notes. Answer with three pings and it sings them back, happy, and rolls its tail
//   the coral    six corals, each a note; the submarine or the claw brushing one plays it (a tap too)
//   the vents    streams of bubbles from the deep floor push the submarine up as it passes over
//   the angler   in the deep it takes the headlight for a friend and swims along in front of it
// Back up at the surface, pushing up (or a tap on the air above the water): home to the islet's jetty.
import { THREE, paper, card, edgeMat, sunPts, circlePts } from './kit.js';
import { makeSub, PORTS, NOSE, BELLY, haul } from './sub.js';
import { SEA } from './zee.js';

const SURF = 22, // the water's surface
  X0 = -14.2,
  X1 = 14.8, // how far the submarine goes, its middle
  SPEED = 2.6,
  AFLOAT = SURF - 0.95; // its keel when it floats
const SUN = 15,
  TWI = 7.5; // where the bands meet
/** the sea floor, left to right: [x, y] */
const BED = [
  [-17, 21.2],
  [-13, 20.0],
  [-10, 18.6],
  [-8, 17.4],
  [-6.6, 15.6],
  [-5.9, 12.6],
  [-5.2, 10.2],
  [-4.6, 9.7],
  [-1.0, 9.6],
  [0.2, 9.1],
  [1.2, 7.2],
  [2.2, 4.2],
  [3.2, 1.8],
  [4.4, 1.0],
  [8, 0.9],
  [12, 1.1],
  [17, 0.8]
];
const bedY = x => {
  if (x <= BED[0][0]) return BED[0][1];
  for (let i = 1; i < BED.length; i++)
    if (x <= BED[i][0]) {
      const [ax, ay] = BED[i - 1],
        [bx, by] = BED[i];
      return ay + ((by - ay) * (x - ax)) / (bx - ax);
    }
  return BED[BED.length - 1][1];
};
const NOTES = [523, 587, 659, 784, 880, 1047];
const CORALS = ['#f4a6c4', '#f2b56b', '#f2d86b', '#9ed9cf', '#bba6ea', '#e98f8f'];
const VENTS = [11.3, 12.9];
const WRECK = [-2.9, 9.62]; // the wreck's middle on the ledge
const OUT = [1.0, 11.25]; // where the octopus floats once it has come out, by the wreck's bow
const HOLE = [-2.55, 10.55, 0.52]; // the round hole in its side where the octopus lives
const SHOT = {
  span: 12,
  tall: 9,
  rise: 0.03,
  riseTall: 0.05,
  ly: 12,
  fy: 0,
  dof: 0.22,
  range: 5,
  fx: 1,
  fz: 1,
  lag: 1,
  min: 6
};

export default {
  name: 'diepzee',
  build(S) {
    const root = S.root,
      { girl, uni, sfx } = S,
      [ox, oz] = S.at([0, 0]);
    const P3 = c => paper(c),
      put = (m, x, y, z) => {
        m.position.set(x, y, z);
        root.add(m);
        return m;
      };
    const flat = (pts, color, z, o = {}) => {
      const m = new THREE.Mesh(
        new THREE.ShapeGeometry(new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)))),
        new THREE.MeshBasicMaterial({ color, fog: false, ...o })
      );
      m.position.z = z;
      m.userData.live = true;
      root.add(m);
      return m;
    };
    const wavy = (x0, x1, top, seed, amp, n, bottom) => {
      const pts = [[x0, bottom]];
      for (let i = 0; i <= n; i++) {
        const x = x0 + ((x1 - x0) * i) / n;
        pts.push([x, top + Math.sin(i * 0.7 + seed) * amp + Math.sin(i * 0.31 + seed * 2) * amp * 0.6]);
      }
      pts.push([x1, bottom]);
      return pts;
    };
    const rect = (x0, y0, x1, y1) => [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1]
    ];
    const mine = new Set();
    const tap = (obj, fn, name) => {
      S.tap(obj, fn, name);
      mine.add(obj);
    };

    /* ---------------- the sea: flat bands far back, darker downwards, the air and the islet above ---------------- */
    // (the air far back is moved up or down with the camera's height, so from wherever it looks its lower edge lies on the
    // near surface's line: without that, from under the water a band of air showed below the surface)
    const farAir = flat(rect(-70, SURF, 70, SURF + 40), '#c4e6e6', -8.5);
    // (pale at the horizon, bluer above, as the islet's own sky)
    farAir.add(flat(rect(-70, SURF + 1.2, 70, SURF + 40), '#9fd6e0', 0.05));
    flat(rect(-70, SUN - 1, 70, SURF + 40), '#a6dcd8', -8.9);
    flat(wavy(-70, 70, SUN + 0.4, 2, 0.35, 40, TWI - 1), '#6c9cbc', -8.8);
    flat(wavy(-70, 70, TWI + 0.3, 3, 0.35, 40, -30), '#2b3f68', -8.7);
    // far ridges, paper, a band darker each (they give the depth its layers). Each reaches down behind the next: a gap
    // between them showed the flat bands behind, much lighter than the paper
    put(card(wavy(-40, 40, SUN + 1.6, 4, 0.9, 50, TWI - 1), 0.1, P3('#8cc6c8'), edgeMat), 0, 0, -6.2);
    put(card(wavy(-40, 40, TWI + 2.4, 5, 0.8, 50, -6), 0.1, P3('#56809f'), edgeMat), 0, 0, -6);
    put(card(wavy(-40, 40, 2.6, 6, 0.7, 50, -6), 0.1, P3('#24345a'), edgeMat), 0, 0, -5.8);
    // light coming down in rays through the sunlit water
    {
      const ray = new THREE.MeshBasicMaterial({
        color: '#fffbea',
        transparent: true,
        opacity: 0.07,
        depthWrite: false,
        fog: false
      });
      for (const [x, w, lean] of [
        [-11, 0.9, 0.5],
        [-6.5, 1.2, 0.4],
        [-1.2, 1.0, 0.45],
        [4.6, 1.3, 0.35],
        [10.2, 0.9, 0.5]
      ]) {
        const m = new THREE.Mesh(
          new THREE.ShapeGeometry(
            new THREE.Shape([
              new THREE.Vector2(x - w / 2, SURF),
              new THREE.Vector2(x + w / 2, SURF),
              new THREE.Vector2(x + w / 2 + lean * 5, SUN - 2),
              new THREE.Vector2(x - w / 2 + lean * 5 - 0.8, SUN - 2)
            ])
          ),
          ray
        );
        m.position.z = -2.5;
        m.userData.live = true;
        root.add(m);
      }
    }
    // above the water at the left: the islet's grey rock with its shingle, and the jetty's end on its posts
    put(
      card(
        [
          [-30, SURF - 2],
          [-9.6, SURF - 2],
          [-10.2, SURF + 0.6],
          [-11.4, SURF + 1.5],
          [-14, SURF + 1.9],
          [-30, SURF + 2.1]
        ],
        0.4,
        P3('#9aa3ad'),
        edgeMat
      ),
      0,
      0,
      -2.2
    );
    put(card(wavy(-30, -11.2, SURF + 1.9, 7, 0.08, 20, SURF + 1.5), 0.42, P3('#ddd5c4'), edgeMat), 0, 0, -2.21);
    put(card(rect(-9.95, SURF + 0.42, -8.7, SURF + 0.54), 0.6, P3('#8a7663'), edgeMat), 0, 0, -1.2);
    for (const x of [-9.85, -8.8])
      put(card(rect(x - 0.07, bedY(x) - 0.2, x + 0.07, SURF + 0.45), 0.14, P3('#5f5248'), edgeMat), 0, 0, -1.1);
    // the surface: a wavy strip of pale paper across the top, in front
    const surf = put(
      card(wavy(-30, 30, SURF + 0.05, 2, 0.035, 80, SURF - 0.07), 0.03, P3('#e2f4f2'), P3('#cfeaf0')),
      0,
      0,
      1.25
    );
    // the water over everything below the surface: lighter at the top, darker as she goes down (the light comes back on the
    // way up). Over it, what glows: the headlight, the coral, the angler's lamp, the jellyfish
    const tintMat = new THREE.MeshBasicMaterial({
      color: '#7fc0c8',
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
      fog: false
    });
    const tint = new THREE.Mesh(new THREE.PlaneGeometry(80, SURF + 30), tintMat);
    tint.geometry.translate(0, (SURF - 30) / 2, 0);
    tint.position.set(0, 0, 1.2);
    tint.userData.live = true;
    root.add(tint);
    // a soft round glow: bright in the middle, fading to nothing at its rim (a flat disc read as a grey coin)
    const soft = (() => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      const x = cv.getContext('2d'),
        gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)');
      gr.addColorStop(0.35, 'rgba(255,255,255,0.55)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = gr;
      x.fillRect(0, 0, 64, 64);
      return new THREE.CanvasTexture(cv);
    })();
    const softMat = (c, o) => {
      const m = glowMat(c, o);
      m.map = soft;
      return m;
    };
    const glowMat = (c, o = 0.3) =>
      new THREE.MeshBasicMaterial({
        color: c,
        transparent: true,
        opacity: o,
        depthWrite: false,
        fog: false,
        blending: THREE.AdditiveBlending
      });

    /* ---------------- the sea floor: one long card, sand on the shelf, mud in the deep ---------------- */
    const bedPts = [[-17, -4], ...BED, [17, -4]];
    const bed = put(card(bedPts, 0.5, P3('#c9b48a'), edgeMat), 0, 0, 0.55);
    // its colour darkens down the slope: a darker card over its lower part
    put(
      card(
        [[-1, -4], [0.2, 9.0], ...BED.filter(([x]) => x > 0.2), [17, -4]].map(([x, y]) => [x, y - 0.05]),
        0.5,
        P3('#6d6a7e'),
        edgeMat
      ),
      0,
      0,
      0.56
    );
    put(
      card(
        [[3.4, -4], [4.4, 0.95], ...BED.filter(([x]) => x > 4.4), [17, -4]].map(([x, y]) => [x, y - 0.08]),
        0.5,
        P3('#4a4866'),
        edgeMat
      ),
      0,
      0,
      0.57
    );
    // rocks along it, and seaweed on the sunlit shelf (a tap: it sways harder)
    for (const [x, rx, ry, c] of [
      [-12, 0.8, 0.5, '#a99fc0'],
      [-7.4, 0.6, 0.4, '#bdb6c9'],
      [0.8, 0.5, 0.35, '#7d7896'],
      [6.0, 0.7, 0.4, '#4f4c6e'],
      [15.2, 0.9, 0.55, '#4f4c6e']
    ]) {
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const a = (Math.PI * i) / 20;
        pts.push([Math.cos(a) * rx, Math.sin(a) * ry * (1 + Math.sin(i * 1.7 + x) * 0.08)]);
      }
      put(card(pts, 0.2, P3(c), edgeMat), x, bedY(x) - 0.08, 0.2);
    }
    const weeds = [];
    for (const [x, z, h, c, ph] of [
      [-15.0, 0.1, 2.0, '#7fa86a', 0],
      [-14.6, 0.0, 1.5, '#93b97c', 1],
      [-11.3, 0.1, 1.8, '#6f9a5c', 2],
      [-9.3, 0.0, 1.3, '#93b97c', 3],
      [-8.9, 0.1, 1.7, '#7fa86a', 4],
      [-6.9, -0.1, 1.2, '#6f9a5c', 5]
    ]) {
      const pts = [],
        n = 10;
      for (let i = 0; i <= n; i++) pts.push([0.06 + Math.sin(i * 0.9 + ph) * 0.1 - (0.02 * i) / n, (h * i) / n]);
      for (let i = n; i >= 0; i--) pts.push([-0.06 + Math.sin(i * 0.9 + ph) * 0.1, (h * i) / n]);
      const g = new THREE.Group();
      g.position.set(x, bedY(x) - 0.1, z);
      g.userData.live = true;
      root.add(g);
      g.add(card(pts, 0.03, P3(c), edgeMat));
      const w = { g, ph, kick: 0, x, top: bedY(x) + h };
      weeds.push(w);
      tap(g, () => {
        w.kick = 1;
        sfx.rustle();
      });
    }

    /* ---------------- the wreck on the ledge: an old wooden ship, tipped over, a round hole in its side ---------------- */
    const wreck = new THREE.Group();
    wreck.position.set(WRECK[0], WRECK[1], -0.1);
    wreck.userData.live = true;
    root.add(wreck);
    {
      const HULLW = [
        [-1.9, 0.5],
        [-1.6, 0.05],
        [1.3, 0.05],
        [1.9, 0.6],
        [2.05, 1.7],
        [-1.85, 1.6]
      ];
      const hole = circlePts(HOLE[2], 9, 24).map(([x, y]) => [x + HOLE[0] - WRECK[0], y + HOLE[1] - WRECK[1]]);
      const add = (m, z) => {
        m.position.z = z;
        wreck.add(m);
        return m;
      };
      add(card(HULLW, 0.05, P3('#2f2a3e')), -0.45);
      add(card(HULLW, 0.08, P3('#7a6656'), edgeMat, [hole.slice().reverse()]), 0.35);
      for (let y = 0.35; y < 1.6; y += 0.28)
        add(
          card(
            [
              [-1.8, y],
              [1.95, y + 0.04],
              [1.95, y + 0.06],
              [-1.8, y + 0.02]
            ],
            0.01,
            P3('#5f5048')
          ),
          0.44
        );
      add(
        card(circlePts(HOLE[2] + 0.1, 3, 24), 0.03, P3('#a9906a'), edgeMat, [circlePts(HOLE[2], 9, 24).reverse()]),
        0.44
      ).position.set(HOLE[0] - WRECK[0], HOLE[1] - WRECK[1], 0.44);
      // the broken mast with a scrap of sail, and the rail along the deck
      const mast = add(
        card(
          [
            [-0.08, 1.6],
            [0.08, 1.6],
            [0.12, 3.1],
            [0.0, 2.9],
            [-0.1, 3.2]
          ],
          0.08,
          P3('#6a5848'),
          edgeMat
        ),
        0
      );
      mast.position.x = 0.4;
      add(
        card(
          [
            [0.5, 2.8],
            [1.4, 2.6],
            [1.2, 2.0],
            [0.5, 2.1]
          ],
          0.02,
          P3('#cfc3ae'),
          edgeMat
        ),
        0
      );
      for (const x of [-1.6, -1.0, -0.4, 0.8, 1.4])
        add(
          card(
            [
              [x - 0.03, 1.6],
              [x + 0.03, 1.6],
              [x + 0.03, 1.95],
              [x - 0.03, 1.95]
            ],
            0.03,
            P3('#6a5848')
          ),
          0.2
        );
      // barnacles and a weed or two
      for (let k = 0; k < 6; k++)
        add(card(circlePts(0.05, k, 8), 0.01, P3('#d8d2c2')), 0.5).position.set(
          -1.6 + k * 0.6,
          0.2 + (k % 3) * 0.25,
          0.5
        );
    }

    /* ---------------- the creatures ---------------- */
    const octo = S.figure('octopus', SEA.octopus);
    octo.thing = false;
    const whale = S.figure('walvis', SEA.whale);
    whale.thing = false;
    const angler = S.figure('hengelvis', SEA.angler);
    angler.thing = false;
    const jellies = [0, 1, 2].map(i => {
      const f = S.figure('kwal' + i, SEA.jelly);
      f.thing = false;
      return { f, x: 4 + i * 3.6, y: 10 + (i % 2) * 2.2, vy: 0, ph: i * 2, pulse: 0, home: 10 + (i % 2) * 2.2 };
    });
    const stars = [
      ['zeester-rood', SEA.starRed, -11.0],
      ['zeester-geel', SEA.starGold, -0.4],
      ['zeester-lila', SEA.starLilac, 14.9]
    ].map(([n, spec, x]) => {
      const f = S.figure(n, spec);
      return { f, x, y: bedY(x) - 0.04, held: false, vy: 0, wave: 0, rot: 0, home: x };
    });
    // the treasure chest, in the octopus's hole: it shows once the octopus has come out (it was sitting on it). The claw
    // lifts it like a sea star; brought up, the walrus opens it on the jetty: the mermaid tail. Once she has the tail, no
    // chest. It is one more thing the claw picks up, after the stars (stars[3])
    const CHEST_Y = HOLE[1] - 0.42;
    const chest = {
      f: S.figure('kist-zee', SEA.chest),
      x: HOLE[0],
      y: CHEST_Y,
      held: false,
      vy: 0,
      wave: 0,
      rot: 0,
      home: HOLE[0],
      chest: true,
      inHole: true
    };
    stars.push(chest);
    const chestHere = () => !S.gear.tail && (!chest.inHole || octoS.mode === 'out');
    const school = [...Array(7)].map((_, i) => {
      const f = S.figure('visje' + i, i % 2 ? SEA.fishA : SEA.fishB);
      f.thing = false;
      f.z = oz - 0.45 + (i % 3) * 0.1;
      return {
        f,
        dx: ((i % 4) - 1.5) * 0.45,
        dy: (Math.floor(i / 4) - 0.5) * 0.4 + (i % 2) * 0.08,
        ph: i * 1.3,
        sx: -4,
        sy: 18,
        vx: 0,
        vy: 0
      };
    });
    const walrus = S.figure('walrus-zee', SEA.walrus);
    walrus.thing = false;
    // glows: the angler's lamp, the jellyfish, the corals
    const lureGlow = put(new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), softMat('#fff3c4', 0.3)), 0, 0, 1.35);
    lureGlow.userData.live = true;
    const jellyGlows = jellies.map(() => {
      const m = put(new THREE.Mesh(new THREE.CircleGeometry(0.65, 24), softMat('#f2b8d4', 0)), 0, 0, 1.32);
      m.userData.live = true;
      return m;
    });

    /* ---------------- the coral garden in the deep: six corals, a note each ---------------- */
    const corals = CORALS.map((c, i) => {
      const x = 5.6 + i * 0.9,
        h = 0.8 + ((i * 3) % 4) * 0.18,
        y = bedY(x) - 0.06;
      const pts = [
        [0, 0],
        [-0.05, h * 0.45],
        [-0.32, h * 0.82],
        [-0.25, h * 0.88],
        [-0.02, h * 0.58],
        [0.02, h],
        [0.1, h],
        [0.08, h * 0.55],
        [0.33, h * 0.78],
        [0.39, h * 0.72],
        [0.1, h * 0.38],
        [0.08, 0]
      ];
      const g = new THREE.Group();
      g.position.set(x, y, 0.3);
      g.userData.live = true;
      root.add(g);
      g.add(card(i % 2 ? pts.map(([px, py]) => [-px, py]) : pts, 0.06, P3(c), edgeMat));
      const halo = put(new THREE.Mesh(new THREE.CircleGeometry(0.85, 24), softMat(c, 0.12)), x, y + h * 0.6, 1.34);
      halo.userData.live = true;
      const co = { g, x, y, h, halo, hit: 0, cool: 0, i };
      tap(g, () => strike(co), 'koraal' + i);
      return co;
    });
    const strike = co => {
      if (co.cool > 0) return;
      co.cool = 0.35;
      co.hit = 1;
      sfx.note(NOTES[co.i]);
      S.confetti(ox + co.x, co.y + co.h, oz + 0.5, [CORALS[co.i], '#fff3c4'], 3, S.starGeo, 0.9, true);
    };

    /* ---------------- the bubble vents ---------------- */
    for (const x of VENTS) {
      const y = bedY(x) - 0.05;
      put(
        card(
          [
            [-0.32, 0],
            [0.32, 0],
            [0.18, 0.42],
            [0.12, 0.42],
            [0.08, 0.3],
            [-0.08, 0.3],
            [-0.12, 0.42],
            [-0.18, 0.42]
          ],
          0.2,
          P3('#3d3a52'),
          edgeMat
        ),
        x,
        y,
        0.25
      );
    }

    /* ---------------- the submarine, its claw, its headlight ---------------- */
    const sub = makeSub(S);
    root.add(sub.g);
    sub.g.position.z = 0;
    // the headlight's beam: three cones, each shorter and narrower than the last, so it is brightest by the nose and
    // fades out into the dark
    const beamMats = [1, 0.7, 0.42].map(() => glowMat('#fff6cf', 0));
    [1, 0.7, 0.42].forEach((f, i) => {
      const beam = new THREE.Mesh(
        new THREE.ShapeGeometry(
          new THREE.Shape([
            new THREE.Vector2(0, 0.07),
            new THREE.Vector2(4.4 * f, 1.1 * f),
            new THREE.Vector2(4.8 * f, 0),
            new THREE.Vector2(4.4 * f, -1.1 * f),
            new THREE.Vector2(0, -0.07)
          ])
        ),
        beamMats[i]
      );
      beam.position.set(NOSE[0], NOSE[1], 1.36 + i * 0.01);
      beam.userData.live = true;
      sub.g.add(beam);
    });
    const lamp = S.lamp(0, '#fff2c8', 7, 1.2);
    // the claw: a cable and a grabber with two jaws
    const claw = { th: 0, w: 0, L: 0.55, Lv: 0, mode: 'up', t: 0, got: null, px: 0, py: 0, cx: 0, cy: 0 };
    const cable = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.035), P3('#4b3d3d'));
    cable.geometry.translate(0, -0.5, 0);
    cable.userData.live = true;
    root.add(cable);
    const grab = new THREE.Group();
    grab.userData.live = true;
    root.add(grab);
    grab.add(
      card(
        [
          [-0.16, 0],
          [0.16, 0],
          [0.2, 0.16],
          [-0.2, 0.16]
        ],
        0.12,
        P3('#8F8AA0'),
        edgeMat
      )
    );
    const jaws = [-1, 1].map(s => {
      const j = new THREE.Group();
      j.position.set(0.13 * s, 0.02, 0);
      j.add(
        card(
          [
            [0, 0],
            [0.05 * s, 0],
            [0.1 * s, -0.22],
            [0.02 * s, -0.36],
            [-0.04 * s, -0.33],
            [0.02 * s, -0.22]
          ],
          0.06,
          P3('#E2803E'),
          edgeMat
        )
      );
      grab.add(j);
      return j;
    });
    {
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.9, 0.6),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.set(0, -0.1, 0);
      grab.add(hit);
    }
    tap(grab, () => clawTap(), 'grijper');

    /* ---------------- state ---------------- */
    let mode = null, // 'sink' | 'drive' | 'leave'
      t = 0,
      sx = -4.4,
      sy = AFLOAT,
      vx = 0,
      vy = 0,
      flip = 1, // the way its nose points
      fl = 1, // and the card's turn, following
      goal = null,
      topT = 0,
      pings = [],
      pingN = 0,
      depthK = 0,
      clock = 0;
    const octoS = { ci: 0, mode: 'in', t: 0, frights: 0, out: false, blush: 0, hide: 0 };
    const whaleS = {
      x: 9,
      dir: -1,
      sing: -1,
      phrase: [],
      heard: 0,
      wait: 0,
      happy: 0,
      duets: 0,
      notesAt: [],
      nextHum: 12
    };
    const anglerS = { x: 9, y: 3.6, face: -1, happy: 0, flash: 0 };
    const got = { octo: false, whale: false, angler: false, coral: false };
    const ring = (() => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 48), glowMat('#cfeaf0', 0));
      m.position.z = 1.37;
      m.userData.live = true;
      root.add(m);
      return m;
    })();
    const W = lx => lx + ox;
    const z = () => (S.zus().out ? S.zus() : null);
    /** someone at porthole i (0 the walrus, 1 her, 2 her sister, 3 the unicorn's head) */
    const atPort = (f, i) => {
      const [px, py] = PORTS[i];
      const x = sx + px * fl;
      if (i === 0) {
        f.x = W(x - 0.17 * flip);
        f.lift = sy + py - 0.79;
        f.face = flip;
        f.view = 'side';
      } else {
        f.x = W(x);
        f.lift = sy + py + (i === 3 ? 0.38 : 0.36) - f.H;
        f.view = 'front';
        f.face = flip;
      }
      f.z = oz - 0.22;
      f.walking = false;
      f.lean = 0;
      // (as the submarine's card turns, the faces in its portholes turn with it: thin, not piled up full width)
      if (f.g) f.g.scale.x = Math.max(0.05, Math.abs(fl));
    };
    const crew = () => {
      atPort(walrus, 0);
      atPort(girl, 1);
      const q = z();
      if (q) atPort(q, 2);
      if (!uni.away) {
        uni.busy = true;
        atPort(uni, 3);
      }
    };
    /** the highest the sea floor comes under the submarine (its keel must stay above it) */
    const floorUnder = x => {
      let m = -1;
      for (let k = -2.2; k <= 2.2; k += 0.4) m = Math.max(m, bedY(x + k));
      return m;
    };

    /* ---------------- the ping ---------------- */
    const ping = () => {
      if (mode !== 'drive') return;
      pings.push({ x: sx + 0.1 * flip, y: sy + 0.8, r: 0.3, done: new Set() });
      pingN++;
      sfx.sonar(whaleS.wait > 0 ? whaleS.phrase[whaleS.heard] * 2 : 1480);
      // (answering the whale: each ping is the next of its notes, an octave up)
      if (whaleS.wait > 0 && whaleS.heard < whaleS.phrase.length) {
        whaleS.heard++;
        whaleS.wait = 6;
        whaleS.nod = 0.6;
        if (whaleS.heard >= whaleS.phrase.length) {
          whaleS.happy = 3.4;
          whaleS.wait = 0;
          whaleS.duets++;
          setTimeout(() => whaleSings([...whaleS.phrase, whaleS.phrase[0] * 1.5]), 700);
          if (!got.whale) {
            got.whale = true;
            S.coins.reward('walvislied', W(whaleS.x), 13.5, oz - 0.6);
          }
        }
      }
    };
    const whaleSings = notes => {
      notes.forEach((f, i) => setTimeout(() => sfx.whale(f / 2), i * 620));
      whaleS.sing = notes.length * 0.62 + 0.4;
    };
    const whaleCall = () => {
      if (whaleS.sing > 0) return;
      const scale = [262, 294, 330, 392, 440];
      const n = 3 + Math.min(2, whaleS.duets);
      whaleS.phrase = [...Array(n)].map((_, i) => scale[(i * 2 + whaleS.duets * 3 + (i % 2)) % scale.length]);
      whaleS.heard = 0;
      whaleSings(whaleS.phrase);
      whaleS.wait = whaleS.sing + 6;
    };
    whale.onTap = whaleCall;

    /* ---------------- the claw ---------------- */
    const clawTap = () => {
      if (mode !== 'drive') return;
      if (claw.mode === 'up') {
        if (claw.got) {
          // let go: what it holds drifts down
          const s = claw.got;
          s.held = false;
          s.vy = 0;
          claw.got = null;
          sfx.click();
          claw.mode = 'open';
          claw.t = 0;
          return;
        }
        claw.mode = 'down';
        claw.t = 0;
        sfx.whirr();
      }
    };
    const clawTip = () => [claw.px + Math.sin(claw.th) * claw.L, claw.py - Math.cos(claw.th) * claw.L];
    const fright = () => {
      if (octoS.mode !== 'in' || octoS.hide > 0) return;
      octoS.hide = 4.5;
      octoS.frights++;
      sfx.squeeze ? sfx.squeeze() : sfx.boing();
      // a puff of ink
      for (let k = 0; k < 3; k++)
        setTimeout(
          () =>
            S.confetti(
              W(HOLE[0] + 0.3),
              HOLE[1] - 0.1,
              oz + 0.4,
              ['#33262e', '#4b3d3d', '#5a4a62'],
              14,
              undefined,
              1.4,
              true
            ),
          k * 120
        );
    };
    for (const s of stars)
      s.f.onTap = () => {
        if (mode !== 'drive') return;
        if (s.held) return clawTap();
        // over it, and down goes the claw
        goal = { x: s.x - BELLY[0] * flip, y: Math.max(s.y + 2.2, floorUnder(s.x) + 0.38), then: () => clawTap() };
        s.wave = 1.2;
      };
    octo.onTap = () => {
      if (octoS.mode === 'out') {
        octoS.wave = 2;
        sfx.giggle();
        octoS.ci = (octoS.ci + 1) % 4;
        return;
      }
      if (octoS.hide > 0) return;
      octoS.ci = (octoS.ci + 1) % 4;
      octoS.blush = 0.5;
      sfx.octopus();
    };
    angler.onTap = () => {
      anglerS.happy = 1.4;
      anglerS.flash = 1;
      sfx.angler();
      if (!got.angler) {
        got.angler = true;
        S.coins.reward('hengelvis', angler.x, angler.y + 0.8, angler.z);
      }
    };
    jellies.forEach(j => {
      j.f.onTap = () => {
        j.pulse = 0.5;
        j.vy = 1.6;
        sfx.jellyfish();
      };
    });
    for (const q of school)
      q.f.onTap = () => {
        scatter = 1;
        sfx.school();
        for (const p of school) {
          const a = Math.random() * Math.PI * 2;
          p.vx = Math.cos(a) * 3;
          p.vy = Math.sin(a) * 2;
        }
      };
    let scatter = 0;
    tap(sub.g, ping, 'duikboot-zee');

    // a finger in the water: there it goes (an invisible sheet just behind everything that swims)
    const sea = new THREE.Mesh(
      new THREE.PlaneGeometry(80, SURF + 10),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    sea.geometry.translate(0, (SURF - 10) / 2, 0);
    sea.position.set(0, 0, -1.0);
    sea.userData.live = true;
    root.add(sea);
    const goTo = hit => {
      if (mode !== 'drive' || !hit || !hit.point) return;
      const lx = hit.point.x - ox,
        ly = hit.point.y;
      goal = { x: Math.max(X0, Math.min(X1, lx)), y: ly - 0.8 };
    };
    tap(sea, goTo, 'zeewater');
    tap(bed, goTo, 'zeebodem');
    // above the water: up, and home
    const air = new THREE.Mesh(
      new THREE.PlaneGeometry(80, 12),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    air.position.set(0, SURF + 6.1, 1.0);
    air.userData.live = true;
    root.add(air);
    tap(
      air,
      () => {
        if (mode !== 'drive') return;
        goal = { x: sx, y: AFLOAT + 1, then: () => leave() };
      },
      'luchtzee'
    );
    for (const f of [
      octo,
      whale,
      angler,
      walrus,
      ...jellies.map(j => j.f),
      ...stars.map(s => s.f),
      ...school.map(q => q.f)
    ])
      mine.add(f.g);

    const leave = () => {
      if (mode !== 'drive') return;
      mode = 'leave';
      t = 0;
      goal = null;
      sfx.splash();
      S.confetti(W(sx), SURF + 0.1, oz + 0.6, ['#fbf7ee', '#cfeaf0'], 14, undefined, 2);
    };

    const toy = {
      cinema: false,
      look: [ox, oz],
      shot: { ...SHOT },
      rate: 1.4,
      lets: o => {
        for (let p = o; p; p = p.parent) if (mine.has(p)) return true;
        return false;
      },
      step(dt, inp) {
        clock += dt;
        t += dt;
        let mx = 0,
          my = 0;
        if (mode === 'sink') {
          // the waterline: half above, half below, as it sinks; then the camera goes down after it
          toy.cinema = true;
          const k = Math.max(0, Math.min(1, (t - 1.4) / 4.5)),
            e = k * k * (3 - 2 * k);
          sy = AFLOAT + (16.8 - AFLOAT) * e;
          if ((t * 5) % 1 < ((t - dt) * 5) % 1 && t > 1.2 && t < 5)
            S.confetti(
              W(sx + (Math.random() - 0.5) * 3),
              sy + 1.4,
              oz + 0.5,
              ['#f6efe2', '#cfeaf0'],
              3,
              undefined,
              1,
              true
            );
          if (t > 1.3 && t - dt <= 1.3) sfx.blub();
          const down = Math.max(0, t - 3.8);
          // (the camera keeps the tower in the picture as it goes under, then settles on the submarine as in driving)
          const settle = Math.max(0, Math.min(1, (t - 4) / 2));
          toy.shot.ly = Math.min(SURF - 0.5, sy + 0.9 - 1.5 * settle);
          toy.shot.span = 8.5 + Math.min(3.5, down * 1.2);
          toy.shot.tall = toy.shot.span * 0.75;
          toy.look = [W(sx + 0.6), oz];
          vx = 0;
          vy = 0;
          if (t > 6 && toy.shot.ly <= sy - 0.55) {
            mode = 'drive';
            toy.cinema = false;
            t = 0;
          }
        } else if (mode === 'leave') {
          // up through the surface with a splash, bobbing; the picture dips, and the islet
          toy.cinema = true;
          sy = Math.min(AFLOAT, sy + dt * 1.5);
          if (t > 1.6 && t - dt <= 1.6)
            S.dip(() => {
              // (not null: until the door has taken her out of here, which takes a moment, `startHere` would see her
              // here with nothing going on and start her down here again)
              mode = 'gone';
              for (const f of [girl, uni, walrus, S.zus()]) if (f && f.g) f.g.scale.x = 1;
              claw.L = 0.55;
              claw.mode = 'up';
              if (claw.got === chest) haul.chest = true;
              for (const s of stars) if (s.held) s.held = false;
              claw.got = null;
              const q = S.zus();
              if (q.out) q.owner = null;
              uni.busy = false;
              S.stopPlay();
              S.through('diepzee');
            }, 1.0);
        } else if (mode === 'drive') {
          toy.cinema = false;
          mx = inp.x || 0;
          my = -(inp.y || 0);
          if (inp.act) ping();
          if (mx || my) goal = null;
          if (goal) {
            const dx = goal.x - sx,
              dy = goal.y - sy,
              d = Math.hypot(dx, dy);
            if (
              d < (g0 => (g0.then ? 0.4 : 0.25))(goal) ||
              (Math.abs(dx) < 0.25 && Math.abs(vy) < 0.05 && dy < 0 && sy <= floorUnder(sx) + 0.33)
            ) {
              const g2 = goal;
              goal = null;
              if (g2.then) g2.then();
            } else {
              const sl = Math.min(1, d / 1.2);
              mx = (dx / d) * sl;
              my = (dy / d) * sl;
            }
          }
          // at the top and still pushing up: home
          topT = sy >= AFLOAT - 0.05 && my > 0.3 ? topT + dt : 0;
          if (topT > 0.8) leave();
        }
        if (mode === 'drive') {
          const l = Math.hypot(mx, my);
          if (l > 1) {
            mx /= l;
            my /= l;
          }
          const ax = (mx * SPEED - vx) * Math.min(1, dt * 1.6),
            ay = (my * SPEED * 0.8 - vy) * Math.min(1, dt * 1.6);
          vx += ax;
          vy += ay;
          // over a vent the bubbles push it up
          for (const v of VENTS) if (Math.abs(sx - v) < 1.4 && sy < 8) vy += dt * 3.2 * (1 - Math.abs(sx - v) / 1.4);
          const nx = Math.max(X0, Math.min(X1, sx + vx * dt));
          let ny = sy + vy * dt;
          const fl0 = floorUnder(nx) + 0.3;
          if (ny < fl0) {
            ny = fl0;
            vy = Math.max(0, vy);
          }
          if (floorUnder(nx) + 0.3 > sy + 0.3) vx = 0;
          else sx = nx;
          if (ny > AFLOAT) {
            ny = AFLOAT;
            vy = Math.min(0, vy);
          }
          sy = ny;
          if (Math.abs(vx) > 0.25 && Math.sign(vx) !== flip) flip = Math.sign(vx);
          claw.ax = ax / Math.max(dt, 1e-3);
          claw.ay = ay / Math.max(dt, 1e-3);
        } else {
          claw.ax = claw.ay = 0;
        }
        // the crew at their portholes
        crew();
        // the camera: following, ahead a little the way it goes
        if (mode === 'drive' || mode === 'leave') {
          toy.look = [W(sx + flip * 0.8 + vx * 0.3), oz];
          // (and going up, at the waterline: half sea, half sky, as on the way down)
          const want = mode === 'leave' ? SURF - 0.5 : sy - 0.6 + vy * 0.2;
          toy.shot.ly += (want - toy.shot.ly) * Math.min(1, dt * 3);
          toy.shot.span += (12 - toy.shot.span) * Math.min(1, dt);
          toy.shot.rise += (0.03 - toy.shot.rise) * Math.min(1, dt);
          toy.shot.tall = toy.shot.span * 0.75;
        }
      }
    };

    /* ---------------- coming and going ---------------- */
    const reset = () => {
      sx = -4.4;
      sy = AFLOAT;
      vx = vy = 0;
      flip = fl = 1;
      goal = null;
      claw.th = claw.w = 0;
      claw.L = 0.55;
      claw.mode = 'up';
      claw.got = null;
      for (const s of stars) {
        s.held = false;
        s.x = s.home;
        s.y = bedY(s.x) - 0.04;
      }
      chest.inHole = true;
      chest.y = CHEST_Y;
      octoS.mode = 'in';
      octoS.hide = 0;
      girl.poseName = null;
    };
    const begin = () => {
      reset();
      mode = 'sink';
      t = 0;
      toy.shot = { ...SHOT, span: 8.5, tall: 6.4, ly: SURF - 0.5, rise: 0.0, riseTall: 0.0, dof: 0.12 };
      toy.look = [W(sx + 0.6), oz];
      toy.cinema = true;
      crew();
      S.play(toy);
      S.cut('film: the deep sea, a new shot');
    };
    const startHere = () => {
      // (here by a test's jump or the story book: down in the sunlit band at once)
      reset();
      sy = 16.5;
      sx = -3;
      mode = 'drive';
      t = 0;
      toy.shot = { ...SHOT, ly: sy + 0.3 };
      crew();
      S.play(toy);
      S.cut('film: the deep sea, a new shot');
    };
    S.floor(0, rect(-18, -1.5, 18, 1.5));
    S.door('diepzee', [-17.9, 1.4, -17.8, 1.5], [0, 0.5], [0, 1], false, begin);

    return {
      // (seen flat from the side: its ground is an upright card, footing.js)
      sideOn: true,
      start: [0, 0.5],
      uni: [-1, 0.5],
      shadow: { follow: 20 },
      step({ dt, time }) {
        if (mode === 'gone' && S.where() !== 'diepzee') mode = null;
        if (S.where() === 'diepzee' && !S.playing() && !mode) startHere();
        // the submarine: where it is, its turn (a card flipping over when it turns round), its propeller, its light
        fl += (flip - fl) * Math.min(1, dt * 5);
        sub.g.position.set(sx, sy + Math.sin(time * 1.1) * 0.03, 0);
        sub.g.scale.x = Math.abs(fl) < 0.05 ? 0.05 * Math.sign(fl || 1) : fl;
        sub.g.rotation.z = mode === 'drive' ? Math.max(-0.12, Math.min(0.12, vy * 0.05)) * flip : 0;
        // the captain is always at his porthole: away from it he stood at the world's middle, the village fountain
        if (!mode || mode === 'gone') atPort(walrus, 0);
        sub.spin(dt, mode === 'drive' ? 0.3 + Math.min(1, Math.hypot(vx, vy) / SPEED) : mode === 'sink' ? 0.6 : 0);
        const d = sy < TWI ? 1 : sy < SUN ? (SUN - sy) / (SUN - TWI) : 0;
        depthK += ((S.where() === 'diepzee' ? d : 0) - depthK) * Math.min(1, dt * 1.5);
        sub.light(depthK);
        beamMats.forEach(m => (m.opacity = depthK * 0.055));
        {
          const [nx, ny] = NOSE;
          lamp.position.set(sx + nx * fl + 0.8 * flip, sy + ny, 1.4);
          lamp.intensity = depthK * 1.6;
          lamp.color = '#fff2c8';
        }
        // the water over it all: from light turquoise at the top to deep navy (where the camera looks)
        {
          const ly = toy.shot.ly,
            k = Math.max(0, Math.min(1, (SURF - 2 - ly) / (SURF - 4)));
          tintMat.color.set('#7fc0c8').lerp(new THREE.Color('#141a3c'), k);
          tintMat.opacity = 0.05 + Math.pow(k, 1.5) * 0.35;
        }
        surf.position.x = Math.sin(time * 0.6) * 0.12;
        {
          // where the camera stands (paper.js: it looks 0.5 above `ly`, and stands `rise` higher for each step back)
          const sh = toy.shot,
            dist = Math.max(sh.min || 6, sh.span / 2 / (Math.tan((12 * Math.PI) / 180) * 2.4)),
            camY = sh.ly + 0.5 + dist * (sh.rise || 0),
            dn = Math.max(1, dist - 1.25),
            df = dist + 8.5;
          farAir.position.y = camY + (SURF - camY) * (df / dn) - SURF;
        }
        // the claw: a pendulum hanging from the submarine's belly, swung by how it speeds up and slows down
        {
          const bx = BELLY[0] * fl,
            by = BELLY[1];
          claw.px = sx + bx;
          claw.py = sy + by + Math.sin(time * 1.1) * 0.03;
          const G = 6,
            damp = 0.9;
          for (let n = 0; n < 4; n++) {
            const h = dt / 4;
            const acc =
              (-(claw.ax || 0) * Math.cos(claw.th) - (G + (claw.ay || 0)) * Math.sin(claw.th)) / claw.L -
              (2 * claw.Lv * claw.w) / claw.L -
              damp * claw.w;
            claw.w += acc * h;
            claw.th += claw.w * h;
          }
          claw.th = Math.max(-1.3, Math.min(1.3, claw.th));
          claw.t += dt;
          let Lv = 0;
          if (claw.mode === 'down') {
            Lv = 2.4;
            const [tx, ty] = clawTip();
            const toChest = chestHere() && chest.inHole && Math.abs(tx - chest.x) < 0.45 && ty - 0.42 <= chest.y + 0.35;
            if (toChest || ty - 0.42 <= bedY(tx) || claw.L > 9) {
              claw.mode = 'grab';
              claw.t = 0;
              sfx.click();
              S.confetti(W(tx), bedY(tx) + 0.1, oz + 0.4, ['#c9b48a', '#a99a7a'], 5, undefined, 0.9);
            }
            // the octopus: poked
            if (octoS.mode === 'in' && Math.hypot(tx - HOLE[0], ty - 0.4 - HOLE[1]) < 0.8) {
              claw.mode = 'grab';
              claw.t = 0;
              fright();
            }
          } else if (claw.mode === 'grab') {
            if (claw.t > 0.35 && !claw.got) {
              const [tx, ty] = clawTip();
              const s = stars.find(
                q => !q.held && (!q.chest || chestHere()) && Math.hypot(q.x - tx, q.y + 0.2 - (ty - 0.4)) < 0.6
              );
              if (s) {
                s.held = true;
                claw.got = s;
                sfx.chime();
                if (s.chest) {
                  s.inHole = false;
                  S.confetti(W(s.x), s.y + 0.6, oz + 0.5, ['#E6B748', '#fff3c4', '#BBA6EA'], 18, S.starGeo, 1.6);
                }
              } else sfx.thud();
            }
            if (claw.t > 0.5) claw.mode = 'reel';
          } else if (claw.mode === 'reel') {
            Lv = -2.0;
            if (claw.L <= 0.55) {
              claw.L = 0.55;
              claw.mode = 'up';
              Lv = 0;
            }
          } else if (claw.mode === 'open') {
            if (claw.t > 0.5) claw.mode = 'up';
          }
          claw.Lv = Lv;
          claw.L = Math.max(0.55, claw.L + Lv * dt);
          const [tx, ty] = clawTip();
          cable.position.set(claw.px, claw.py, 0.05);
          cable.scale.y = claw.L;
          cable.rotation.z = claw.th;
          grab.position.set(tx, ty, 0.05);
          grab.rotation.z = claw.th;
          const open =
            claw.mode === 'down' || claw.mode === 'open'
              ? 0.5
              : claw.mode === 'grab' && claw.t < 0.3
                ? 0.5 - claw.t
                : 0;
          jaws.forEach((j, i) => (j.rotation.z = (i ? 1 : -1) * open));
          cable.visible = grab.visible = S.where() === 'diepzee';
          // brushing the corals: they play (the claw's jaws, or the submarine's keel)
          for (const co of corals) {
            co.cool = Math.max(0, co.cool - dt);
            const tipNear = Math.abs(tx - co.x) < 0.35 && ty - 0.35 < co.y + co.h && ty > co.y - 0.2,
              keelNear = Math.abs(sx - co.x) < 2.0 && sy < co.y + co.h + 0.05;
            if ((tipNear && Math.abs(claw.w) + Math.abs(vx) > 0.4) || (keelNear && Math.abs(vx) > 0.3)) {
              strike(co);
              if (!got.coral && corals.filter(c => c.hit > 0).length >= 4) {
                got.coral = true;
                S.coins.reward('koraal', W(co.x), co.y + co.h + 0.5, oz + 0.4);
              }
            }
            co.hit = Math.max(0, co.hit - dt * 0.9);
            co.halo.material.opacity = 0.1 + depthK * 0.1 + co.hit * 0.55;
            co.halo.scale.setScalar(1 + co.hit * 0.5);
            co.g.rotation.z = Math.sin(co.hit * 20) * co.hit * 0.08;
          }
        }
        // the sea stars: on the floor, in the claw, or drifting down where it let go
        for (const s of stars) {
          if (s.held) {
            const [tx, ty] = clawTip();
            s.x = tx;
            s.y = ty - 0.62;
            s.rot = claw.th;
          } else {
            const fy = s.chest && s.inHole ? CHEST_Y : bedY(s.x) - 0.04;
            if (s.y > fy) {
              s.vy = Math.max(-0.9, s.vy - dt * 1.2);
              s.y = Math.max(fy, s.y + s.vy * dt);
              s.rot += dt * 1.5;
              if (s.y <= fy) {
                s.rot = 0;
                sfx.click();
                S.confetti(W(s.x), fy + 0.1, oz + 0.4, ['#c9b48a', '#a99a7a'], 4, undefined, 0.8);
              }
            } else s.rot *= 0.9;
          }
          s.wave = Math.max(0, s.wave - dt);
          s.f.x = W(s.x);
          s.f.z = s.chest && s.inHole ? oz - 0.05 : oz + 0.3;
          s.f.floatY = s.f.y = s.y;
          s.f.lean = s.rot;
          if (s.chest) {
            s.f.g.visible = chestHere();
            s.f.setFrame(0);
          } else s.f.setFrame(s.wave > 0 || s.held ? 1 : 0);
        }
        // the pings: rings going out, and whatever they pass answers
        {
          let big = null;
          for (const p of pings) {
            p.r += dt * 6.5;
            if (!big || p.r < big.r) big = p;
            const reach = (x, y) => Math.hypot(x - p.x, y - p.y) < p.r;
            const once = (k, fn, x, y) => {
              if (!p.done.has(k) && reach(x, y)) {
                p.done.add(k);
                fn();
              }
            };
            once(
              'octo',
              () => (Math.hypot(HOLE[0] - p.x, HOLE[1] - p.y) < 3 ? fright() : (octoS.blush = 0.6)),
              HOLE[0],
              HOLE[1]
            );
            once('angler', () => (anglerS.flash = 1), anglerS.x, anglerS.y);
            corals.forEach(co => once('c' + co.i, () => (co.hit = Math.max(co.hit, 0.5)), co.x, co.y + co.h / 2));
            jellies.forEach((j, i) => once('j' + i, () => (j.pulse = 0.5), j.x, j.y));
            stars.forEach((s, i) => once('s' + i, () => (s.wave = 1), s.x, s.y));
            once(
              'whale',
              () => {
                if (whaleS.wait <= 0 && whaleS.sing <= 0) setTimeout(() => sfx.whaleReply(196), 500);
              },
              whaleS.x,
              12.5
            );
          }
          pings = pings.filter(p => p.r < 11);
          ring.visible = !!big;
          if (big) {
            ring.position.set(big.x, big.y, 1.37);
            ring.scale.setScalar(big.r);
            ring.material.opacity = 0.55 * (1 - big.r / 11);
          }
        }
        // the octopus in the wreck's hole: shy colours, ducking at a fright, and out at last
        {
          octoS.hide = Math.max(0, octoS.hide - dt);
          octoS.blush = Math.max(0, octoS.blush - dt);
          octoS.wave = Math.max(0, (octoS.wave || 0) - dt);
          if (octoS.mode === 'in' && octoS.frights >= 3 && octoS.hide <= 0) {
            octoS.mode = 'coming';
            octoS.t = 0;
          }
          let x = HOLE[0],
            y = HOLE[1] - 0.67,
            fz = oz - 0.05,
            fr = octoS.ci;
          if (octoS.mode === 'in') {
            // ducked right down after a fright; then up again slowly, peeking over the rim of its hole
            const want = octoS.hide > 1.2 ? 1 : octoS.hide > 0 ? octoS.hide / 1.2 : 0;
            octoS.k = (octoS.k || 0) + (want - (octoS.k || 0)) * Math.min(1, dt * (want > (octoS.k || 0) ? 10 : 2));
            y -= octoS.k * 0.85 + Math.sin(octoS.blush * 12) * 0.04;
          } else if (octoS.mode === 'coming') {
            // out over the rim of its hole and up beside the wreck, floating there by the submarine's nose where she sees it
            // (down on the ledge it was below the picture)
            octoS.t += dt;
            const k = Math.min(1, octoS.t / 1.6),
              e = k * k * (3 - 2 * k);
            x = HOLE[0] + (OUT[0] - HOLE[0]) * e;
            y = HOLE[1] - 0.67 + Math.sin(k * Math.PI) * 0.6 + (OUT[1] - (HOLE[1] - 0.67)) * e;
            fz = oz - 0.05 + 0.4 * e;
            if (k >= 1) {
              octoS.mode = 'out';
              octoS.wave = 3;
              sfx.giggle();
              S.confetti(W(OUT[0]), OUT[1] + 1.2, oz + 0.5, ['#f4a6c4', '#fff3c4', '#9ed9cf'], 16, S.starGeo, 1.8);
              if (!got.octo) {
                got.octo = true;
                S.coins.reward('octopus', W(OUT[0]), OUT[1] + 1.5, oz + 0.4);
              }
            }
          }
          if (octoS.mode === 'out') {
            x = OUT[0];
            y = OUT[1] + Math.sin(time * 1.3) * 0.08;
            fz = oz + 0.35;
            if (octoS.wave > 0) fr = 4;
            else if (Math.sin(time * 0.4) > 0.97) octoS.wave = 1.5;
          }
          octo.x = W(x);
          octo.z = fz;
          octo.floatY = octo.y = y;
          octo.face = 1;
          octo.setFrame(fr);
          octo.lean = octoS.mode === 'out' && fr === 4 ? Math.sin(time * 6) * 0.06 : 0;
        }
        // the whale: slowly to and fro across the twilight, singing now and then when she is near
        {
          whaleS.sing = Math.max(0, whaleS.sing - dt);
          whaleS.wait = Math.max(0, whaleS.wait - dt);
          whaleS.happy = Math.max(0, whaleS.happy - dt);
          whaleS.nod = Math.max(0, (whaleS.nod || 0) - dt);
          const sp = whaleS.sing > 0 || whaleS.wait > 0 ? 0.15 : 0.55;
          whaleS.x += whaleS.dir * sp * dt;
          if (whaleS.x < -1) whaleS.dir = 1;
          if (whaleS.x > 17) whaleS.dir = -1;
          whaleS.nextHum -= dt;
          if (whaleS.nextHum <= 0 && mode === 'drive' && Math.abs(sx - whaleS.x) < 7 && sy < SUN && sy > TWI - 2) {
            whaleS.nextHum = 25;
            whaleCall();
          }
          whale.x = W(whaleS.x);
          whale.z = oz - 0.75;
          whale.floatY = whale.y =
            11.35 + Math.sin(time * 0.35) * 0.3 + (whaleS.happy > 0 ? Math.sin(whaleS.happy * 2) * 0.3 : 0);
          whale.face = whaleS.dir;
          whale.lean =
            whaleS.happy > 0
              ? Math.sin(whaleS.happy * 3) * 0.12
              : whaleS.nod > 0
                ? Math.sin(whaleS.nod * 10) * 0.05
                : Math.sin(time * 0.5) * 0.025;
          whale.setFrame(whaleS.happy > 0 && Math.floor(whaleS.happy * 2) % 2 ? 2 : whaleS.sing > 0 ? 1 : 0);
          if (whaleS.happy > 0 && Math.floor(whaleS.happy * 3) !== Math.floor((whaleS.happy + dt) * 3))
            S.confetti(W(whaleS.x + whaleS.dir * 1.2), 13.4, oz - 0.4, ['#f6efe2', '#cfeaf0'], 4, undefined, 1.6, true);
        }
        // the anglerfish: lazy round its home, or in front of the headlight like a friend
        {
          anglerS.happy = Math.max(0, anglerS.happy - dt);
          anglerS.flash = Math.max(0, anglerS.flash - dt * 1.5);
          let gx = 9 + Math.sin(time * 0.23) * 3,
            gy = 3.6 + Math.sin(time * 0.41) * 0.8;
          if (mode === 'drive' && sy < TWI + 1) {
            gx = sx + flip * 3.4;
            gy = sy + 0.5 + Math.sin(time * 0.9) * 0.25;
          }
          gx = Math.max(4.2, Math.min(16, gx));
          gy = Math.max(bedY(gx) + 0.6, Math.min(TWI, gy));
          const ddx = gx - anglerS.x;
          anglerS.x += ddx * Math.min(1, dt * 0.9);
          anglerS.y += (gy - anglerS.y) * Math.min(1, dt * 0.9);
          if (Math.abs(ddx) > 0.15) anglerS.face = Math.sign(ddx);
          if (mode === 'drive' && sy < TWI + 1 && Math.abs(sx - anglerS.x) < 4.5) anglerS.face = -flip; // (looking at the light)
          angler.x = W(anglerS.x);
          angler.z = oz + 0.1;
          angler.floatY = angler.y = anglerS.y + (anglerS.happy > 0 ? Math.abs(Math.sin(anglerS.happy * 6)) * 0.2 : 0);
          angler.face = anglerS.face;
          angler.setFrame(anglerS.happy > 0 ? 2 : Math.floor(time * 2) % 2);
          // its lamp's glow, at the bulb on its stalk
          const bx = 178 / 200 - 0.5;
          lureGlow.position.set(
            anglerS.x + bx * angler.W * anglerS.face * 0.98,
            angler.y + (1 - 26 / 150) * angler.H,
            1.35
          );
          lureGlow.material.opacity = 0.35 + Math.sin(time * 2.2) * 0.08 + anglerS.flash * 0.5;
          lureGlow.scale.setScalar(1 + anglerS.flash * 0.8);
        }
        // the jellyfish: a pulse up, a slow sink, glowing softly
        jellies.forEach((j, i) => {
          j.pulse = Math.max(0, j.pulse - dt);
          if (j.pulse <= 0 && Math.random() < dt * 0.25) {
            j.pulse = 0.4;
            j.vy = 0.9;
          }
          j.vy = Math.max(-0.25, j.vy - dt * 1.2);
          j.y = Math.max(TWI + 0.6, Math.min(SUN - 0.8, j.y + j.vy * dt + (j.home - j.y) * dt * 0.05));
          j.x += Math.sin(time * 0.2 + j.ph) * dt * 0.15;
          j.f.x = W(j.x);
          j.f.z = oz - 0.5;
          j.f.floatY = j.f.y = j.y;
          j.f.setFrame(j.pulse > 0.2 ? 1 : 0);
          const gm = jellyGlows[i];
          gm.position.set(j.x - 0.05, j.y + 0.7, 1.32);
          gm.material.opacity = depthK * depthK * (0.25 + j.pulse * 0.4);
        });
        // the school in the sunlit band
        {
          scatter = Math.max(0, scatter - dt * 0.45);
          const tx = -3 + Math.sin(clock * 0.15) * 7,
            ty = 18.2 + Math.sin(clock * 0.45) * 0.9,
            dir = Math.cos(clock * 0.15) >= 0 ? 1 : -1;
          for (const q of school) {
            const gx = tx + q.dx + Math.sin(time * 1.3 + q.ph) * 0.12,
              gy = ty + q.dy + Math.cos(time * 1.1 + q.ph) * 0.08;
            q.vx += ((gx - q.sx) * 1.6 - q.vx) * Math.min(1, dt * (scatter > 0.2 ? 0.4 : 2.5));
            q.vy += ((gy - q.sy) * 1.6 - q.vy) * Math.min(1, dt * (scatter > 0.2 ? 0.4 : 2.5));
            q.sx += q.vx * dt;
            q.sy += q.vy * dt;
            if (mode === 'drive' && Math.hypot(q.sx - sx, q.sy - sy - 0.8) < 1.8 && scatter < 0.3) {
              scatter = 1;
              for (const p of school) {
                const a = Math.atan2(p.sy - sy, p.sx - sx) + (Math.random() - 0.5);
                p.vx = Math.cos(a) * 3;
                p.vy = Math.sin(a) * 2;
              }
            }
            q.f.x = W(q.sx);
            q.f.floatY = q.f.y = q.sy;
            q.f.face = Math.abs(q.vx) > 0.15 ? Math.sign(q.vx) : dir;
          }
        }
        for (const w of weeds) {
          if (Math.abs(w.x - sx) < 2.2 && sy < w.top && Math.abs(vx) > 0.5) w.kick = Math.max(w.kick, 0.6);
          w.kick = Math.max(0, w.kick - dt * 0.8);
          w.g.rotation.z = Math.sin(time * 1.1 + w.ph) * (0.07 + w.kick * 0.3);
        }
        // the vents' bubbles
        for (const v of VENTS)
          if (Math.random() < dt * 5)
            S.confetti(W(v), bedY(v) + 0.4, oz + 0.3, ['#cfeaf0', '#e8f4f6'], 2, undefined, 1.2, true);
      },
      toys: {
        diepzee: {
          state: () => ({
            mode,
            sx,
            sy,
            vx,
            vy,
            flip,
            depth: depthK,
            pings: pingN,
            claw: claw.mode,
            clawL: claw.L,
            clawTh: claw.th,
            holding: claw.got ? stars.indexOf(claw.got) : -1,
            chest: chestHere() ? (chest.held ? 'held' : chest.inHole ? 'hole' : 'out') : 'none',
            octo: octoS.mode,
            frights: octoS.frights,
            colour: octoS.ci,
            whale: {
              x: whaleS.x,
              singing: whaleS.sing > 0,
              waiting: whaleS.wait > 0,
              heard: whaleS.heard,
              duets: whaleS.duets
            },
            angler: [anglerS.x, anglerS.y],
            playing: S.playing() === toy
          }),
          // (the tests' hooks: what a finger would do, wherever the camera is)
          ping: () => ping(),
          go: (x, y) => mode === 'drive' && (goal = { x, y }),
          claw: () => clawTap(),
          star: i => stars[i].f.onTap(),
          whale: () => whaleCall(),
          octo: () => octo.onTap(),
          coral: i => strike(corals[i]),
          up: () => leave(),
          at: (x, y) => {
            sx = x;
            sy = y;
            vx = vy = 0;
            goal = null;
          }
        }
      },
      shots: [{ name: 'diepzee', ...SHOT }],
      spots: {
        'duikboot-zee': [0, 12, 0],
        grijper: [0, 11, 0]
      },
      places: { start: [0, 0.5] }
    };
  }
};
