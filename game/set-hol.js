// The egg's cave: in through the dark mouth in the forest's rock (S.door). A room of its own far beside the world.
// Not scary (Oscar): warm sand-coloured stone, moss, glowing mushrooms, fireflies, a soft amber light that goes with her.
// Four rooms in a row, left to right, each a room of its own behind tall rock walls (Oscar: "the rooms are too small. i
// should not see the next room when in the previous room"): the camera shows only the room she is in, and the gate in
// the wall is the only way on. Three things to work out; nothing can go wrong and nothing is timed (Oscar, 2026-12-20: the
// old ones were "too stupid"):
//   1. a picture on a stone stand: a tap opens it over the game (holpuzzle.js), four jigsaw pieces to drag into place; all
//      in, and the curtain of vines lifts
//   2. a round stone cut from paper: walk into it and it rolls on the way from her to it, slowing; rolled into the golden
//      plate's hollow, the stone door sinks away. It always stops a little short of the walls, so she can get behind it
//   3. water for the bud: it runs from the back wall along a groove cut in three, a round stone with a bit of groove in
//      each gap. A wall wheel turns its matching tile; the water runs as far as the bits join up. All joined: the bud drinks
//      and opens
//   4. the nest, and in it the egg. A tap: she takes it, holds it up, and from then on it hops along behind her
//   5. an old drawing on that room's wall (mural.js): the way to the mountain. Her sister comes running in, is glad of the
//      egg, finds the drawing and beckons her over. The way there turns red, dash by dash, and fades. Then she jumps up and touches the egg on its mountain: there it must go! Then
//      the girl walks up to the bridge on it, points, and thinks of the big pumpkin that is in the way
import { THREE, paper, slab, card, blob, circlePts, facet, edgeMat, whiteEdge, PAPER, paperBump } from './kit.js';
import { cutout, E, C, U, S as shape, piece, ink } from './cut.js';

/** a mushroom cut from paper: a domed cap of colour `c` with pale spots on a white stem. A card, its foot at its bottom;
 *  it glows in its own colour (emissiveMap), as much as its material's emissiveIntensity says */
const shroomTex = new Map();
function shroomCard(c, height, intensity) {
  let t = shroomTex.get(c);
  if (!t) {
    t = new THREE.CanvasTexture(
      cutout(
        100,
        100,
        g => {
          piece(g, '#fbf5ea', q => q.roundRect(38, 46, 24, 48, 10), 0.5);
          piece(g, c, q => q.ellipse(50, 50, 44, 40, 0, Math.PI, 0), 0.8);
          piece(g, c, q => q.roundRect(6, 44, 88, 10, 5), 0.6);
          for (const [x, y, r] of [
            [30, 34, 6],
            [56, 22, 7],
            [74, 38, 5],
            [46, 42, 4]
          ])
            ink(g, 'rgba(251,247,238,.85)', E(x, y, r, r * 0.8));
        },
        PAPER,
        1.5,
        4
      )
    );
    t.colorSpace = THREE.SRGBColorSpace;
    shroomTex.set(c, t);
  }
  const geo = new THREE.PlaneGeometry(height, height);
  geo.translate(0, height / 2, 0);
  const mat = new THREE.MeshStandardMaterial({
    map: t,
    alphaTest: 0.5,
    side: THREE.DoubleSide,
    roughness: 0.8,
    bumpMap: paperBump,
    bumpScale: 0.6,
    emissive: c,
    emissiveMap: t,
    emissiveIntensity: intensity
  });
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  return m;
}
/** a flat drawing cut from paper (cut.js), standing up to the camera: `size` wide in the world, its middle at its middle */
function paperCard(w, h, draw, size) {
  const t = new THREE.CanvasTexture(cutout(w, h, draw, PAPER, 2, 4));
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(size, (size * h) / w),
    new THREE.MeshStandardMaterial({
      map: t,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.85,
      bumpMap: paperBump,
      bumpScale: 0.6
    })
  );
  m.castShadow = true;
  m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: t, alphaTest: 0.5 });
  return m;
}
import { EGG } from './quest.js';
import { gift } from './gear.js';
import { openPuzzle, pictureCanvas, paintStone, PW, PH } from './holpuzzle.js';
import { nestModel } from './hatch.js';
import { bubbleOver, THOUGHTS } from './bubble.js';
import { come, home, mine, run } from './sister.js';
import { mural } from './mural.js';
import { reachOf } from './kids.js';

// A ring of cut paper with open spaces between the spokes. The pale handle
// travels with the wheel so even a quarter turn is easy to follow.
function wheelDrawing(col) {
  return g => {
    const point = (a, r) => [100 + r * Math.sin(a), 100 - r * Math.cos(a)];
    const rim = Array.from({ length: 24 }, (_, j) =>
      C(...point((j * Math.PI) / 12, 72), ...point(((j + 1) * Math.PI) / 12, 72), 10)
    );
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      piece(g, '#ad7449', C(100, 100, ...point(a, 73), 6, 9));
    }
    piece(g, col, U(...rim));
    for (let j = 0; j < 6; j++) {
      const a = (j * Math.PI) / 3;
      piece(g, col, E(...point(a, 78), 10, 14, a), 0.5);
      ink(g, '#fff1c8', E(...point(a, 74), 3.7, 3.7));
      piece(g, '#86a658', E(...point(a + 0.29, 30), 7, 14, a + 0.65), 0.5);
    }
    piece(g, '#fff0bd', E(100, 100, 21, 21));
    piece(g, '#e8b34e', E(100, 100, 14, 14));
    ink(g, '#fff0bd', E(96, 96, 4, 4));
    piece(g, '#fbefca', E(100, 27, 11, 13));
    ink(g, '#70bbbe', E(100, 29, 6, 7));
  };
}
function springDrawing(g) {
  piece(g, '#877564', E(80, 60, 54, 45));
  piece(g, '#574948', E(80, 62, 32, 28));
  for (const [x, y, a] of [
    [34, 59, -0.35],
    [49, 30, 0.65],
    [86, 21, -0.1],
    [124, 41, 0.95],
    [132, 74, 1.8]
  ])
    piece(g, '#c8af94', E(x, y, 21, 14, a));
  piece(g, '#89a65e', U(E(47, 20, 20, 8, -0.3), E(66, 16, 12, 8), E(119, 28, 16, 8, 0.3)));
  piece(
    g,
    '#8bd3d2',
    shape([
      [52, 64],
      [77, 48],
      [99, 59],
      [94, 109],
      [109, 164],
      [53, 164],
      [68, 110]
    ])
  );
  ink(g, '#e1f7ed', C(76, 67, 80, 138, 4, 2));
  ink(g, '#62b6bf', C(88, 80, 88, 119, 2, 3));
  piece(g, '#d7f0e6', U(E(61, 155, 17, 8), E(91, 151, 16, 12), E(104, 158, 17, 6)));
}

const W = 33,
  D = 6,
  G = 1.2; // (G: half the width of the gap a gate fills)
const COL = {
  dark: '#3a2f33',
  floor: '#e6cfb2',
  floor2: '#d4b894',
  rock: '#d9b896',
  rock2: '#e8cdb0',
  rock3: '#c4a27e',
  moss: '#9fbf8a',
  moss2: '#86a86e',
  vine: '#7fa676',
  vine2: '#93b071',
  stone: '#cbbfae',
  stone2: '#b3a595',
  gold: '#f2c65c',
  twig: '#a97a4e'
};
const NOTES = [392, 523.3, 659.3];
// at a wheel: how long her hands take to get up to it before it gives, and how long she heaves it round
const ARMS_UP = 0.6,
  TURN = 0.75;

export default {
  name: 'hol',
  build(S) {
    const root = S.root,
      P = c => paper(COL[c] || c),
      { girl, sfx } = S;
    const rect = (x0, z0, x1, z1) => [
      [x0, z0],
      [x1, z0],
      [x1, z1],
      [x0, z1]
    ];
    const at = (x, y, z) => {
      const [wx, wz] = S.at([x, z]);
      return [wx, y, wz];
    };
    const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), P('dark'));
    table.rotation.x = -Math.PI / 2;
    table.position.set(0, -0.06, 0);
    root.add(table);
    const behind = new THREE.Mesh(new THREE.PlaneGeometry(60, 18), P('dark'));
    behind.position.set(0, 7, -D / 2 - 1.8);
    root.add(behind);
    // the floor: a long room with round corners, its edge a little uneven
    const FLOOR = [];
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * 6.283,
        c = Math.cos(a),
        sn = Math.sin(a),
        k = 1 + 0.02 * Math.cos(a * 11);
      FLOOR.push([
        ((Math.sign(c) * Math.pow(Math.abs(c), 0.35) * W) / 2) * k,
        ((Math.sign(sn) * Math.pow(Math.abs(sn), 0.6) * D) / 2) * k
      ]);
    }
    // The way out is in the left wall (Oscar, 2026-12-22: she walked in rightwards, so out is to the left; no arrow). That
    // wall stands turned towards the camera, so its opening is seen. EXIT: its foot's middle and how far it is turned
    const EXIT = { x: -15.33, z: -0.1, a: 0.62 },
      wallX = z => EXIT.x - (z - EXIT.z) * Math.tan(EXIT.a),
      GAP = 0.7, // (the middle of the opening, in z)
      inside = d => FLOOR.map(([x, z]) => [x < 0 ? Math.max(x, wallX(z) + d) : x, z]);
    root.add(slab(inside(-0.15), 0, 0.14, P('floor'), P('floor2')));
    root.add(
      slab(rect(wallX(GAP) - 1.7, GAP - 0.75, wallX(GAP) + 0.35, GAP + 0.75), 0.004, 0.02, P('floor'), P('floor'))
    );
    for (const [x, z, rx, rz, c] of [
      [-11.7, -2.0, 1.2, 0.6, 'moss'],
      [-9.6, 2.0, 1.3, 0.6, 'moss2'],
      [-5.2, -2.1, 1.4, 0.6, 'moss'],
      [-1.6, 2.1, 1.1, 0.5, 'moss2'],
      [2.2, -2.2, 1.3, 0.6, 'moss'],
      [12.6, -0.4, 1.8, 1.2, 'moss2'],
      [10.2, -2.2, 0.9, 0.4, 'moss']
    ])
      root.add(slab(blob(x, z, rx, rz, 900 + Math.round(x * 3), 22, 0.1), 0.02, 0.02, P(c), P(c)));
    // the walls: rows of rock, cut wavy, one behind the other
    const wavy = (w, h, seed, amp) => {
      const pts = [[-w / 2, 0]];
      for (let i = 0; i <= 36; i++) {
        const x = -w / 2 + (i / 36) * w;
        pts.push([x, h + Math.sin(i * 0.7 + seed) * amp + Math.sin(i * 0.31 + seed * 2) * amp * 0.7]);
      }
      pts.push([w / 2, 0]);
      return pts;
    };
    [
      [W + 4, 3.5, 1, 0.24, 'rock3', -D / 2 - 0.75],
      [W + 2.6, 2.7, 2, 0.22, 'rock', -D / 2 - 0.4],
      [W + 1.2, 1.75, 3, 0.16, 'rock2', -D / 2 - 0.05]
    ].forEach(([w, h, sd, amp, c, z]) => {
      const m = card(wavy(w, h, sd, amp), 0.1, P(c), edgeMat);
      m.position.set(0, 0, z);
      root.add(m);
    });
    {
      const m = card(wavy(D + 1.6, 2.4, 6, 0.2), 0.1, P('rock'), edgeMat);
      m.rotation.y = Math.PI / 2 - 0.3;
      m.position.set(W / 2 + 0.5, 0, -0.1);
      root.add(m);
    }
    // the left wall, with the way out cut through it (u: along the card, its front end to the left)
    const AR = 1.05,
      U0 = -(GAP - EXIT.z) / Math.cos(EXIT.a),
      arch = (r, h) =>
        [...Array(13)].map((_, i) => {
          const a = (i / 12) * Math.PI;
          return [U0 + Math.cos(a) * r, Math.pow(Math.sin(a), 0.6) * h];
        });
    {
      const m = card([...wavy(D + 1.6, 2.4, 4, 0.2), ...arch(AR, 1.75)], 0.12, P('rock'), edgeMat);
      m.rotation.y = Math.PI / 2 - EXIT.a;
      m.position.set(EXIT.x, 0, EXIT.z);
      root.add(m);
    }
    // behind it only dark (Oscar, 2026-12-22: the sky, bank and pine seen through it looked childish)
    {
      const dark = new THREE.MeshBasicMaterial({ color: '#3a343c' }),
        m = card(arch(AR + 0.35, 2.15), 0.02, dark, dark);
      m.rotation.y = Math.PI / 2 - EXIT.a;
      m.position.set(EXIT.x - 0.32 * Math.cos(EXIT.a), 0, EXIT.z - 0.32 * Math.sin(EXIT.a));
      m.castShadow = false;
      // (she walks out into it, footing.js)
      m.userData.walkIn = true;
      root.add(m);
    }
    // The first floor under a foot wins, so register the stream before the cave.
    const streamFloor = S.floor(0.074, rect(0.82, -2.75, 6.65, 2.52));
    S.floor(
      0,
      inside(0.25).map(([x, z]) => [x * 0.975, z * 0.93])
    );
    S.floor(0, rect(wallX(GAP) - 1.7, GAP - 0.6, wallX(GAP) + 0.6, GAP + 0.6));
    // out into the daylight: through the opening in the left wall
    const OUT = [wallX(GAP) - 1.0, GAP];
    S.door('eihol', [OUT[0] - 0.7, GAP - 0.65, OUT[0] + 0.45, GAP + 0.65], [OUT[0] + 2.2, GAP], [-1, 0], true).byTap = 0.6;
    // the daylight that falls in on the floor, breathing
    const daylight = slab(
      blob(wallX(GAP) + 0.45, GAP + 0.1, 0.85, 0.6, 611, 30, 0.04),
      0.02,
      0.008,
      new THREE.MeshBasicMaterial({ color: '#fff6cc', transparent: true, depthWrite: false }),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    daylight.userData.live = true;
    delete daylight.userData.slab;
    daylight.castShadow = false;
    root.add(daylight);
    // (a finger's target: the whole opening and the light before it)
    const outTap = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.5, 1.4),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    outTap.position.set(wallX(GAP) - 0.1, 0.75, GAP);
    root.add(outTap);
    S.tap(outTap, () => S.out('eihol'), 'holuit');

    /* ---------------- little glowing mushrooms and fireflies: the cave's own light ---------------- */
    // (paper cards that glow; each colour's drawing is cut once)
    // (a tap: it blinks and bobs, with a little note of its own. Oscar, 2026-12-22)
    const shrooms = [];
    for (const [x, z, r, c] of [
      [-12.4, -2.5, 0.1, '#bfe9c9'],
      [-8.9, -2.5, 0.12, '#f6e3a0'],
      [-7.1, -2.5, 0.09, '#bfe9c9'],
      [-0.9, -2.5, 0.11, '#f4c6d4'],
      [1.0, 2.5, 0.1, '#f6e3a0'],
      [9.2, 2.4, 0.12, '#bfe9c9'],
      [15.2, -1.6, 0.1, '#f6e3a0'],
      [-12.3, 2.5, 0.09, '#f6e3a0'],
      [6.8, -2.5, 0.1, '#bfe9c9']
    ]) {
      const m = shroomCard(c, r * 2.3, 0.7);
      m.position.set(x, 0, z);
      m.userData.live = true;
      root.add(m);
      const q = { m, t: 9 },
        note = 660 + shrooms.length * 55,
        hit = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 0.5), new THREE.MeshBasicMaterial({ visible: false }));
      hit.position.set(x, 0.25, z);
      root.add(hit);
      S.tap(
        hit,
        () => {
          q.t = 0;
          sfx.note(note);
          setTimeout(() => sfx.note(note * 1.5), 140);
          S.confetti(...at(x, r * 2.3, z), [c, '#fbf7ee'], 6, S.starGeo, 1);
        },
        'zwam' + shrooms.length
      );
      shrooms.push(q);
    }
    const flies = new THREE.Group();
    flies.userData.live = true;
    root.add(flies);
    const flyMat = new THREE.MeshBasicMaterial({ color: '#fff3b0' });
    const bugs = [...Array(16)].map((_, i) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(0.03, 6, 5), flyMat);
      flies.add(m);
      return { m, x: -15 + i * 2.0, y: 1 + (i % 3) * 0.45, z: -1.6 + (i % 4) * 0.9, p: i * 1.9 };
    });
    const light = S.lamp(0, '#ffd9a0', 9, 1.2);

    /* ---------------- the gates ---------------- */
    const GX = [-8.2, 0, 8.2];
    // the rock walls between the rooms: tall at the back, lower at the front (so she is never hidden), the gate's gap in the middle
    for (const x of GX)
      for (const s of [-1, 1]) {
        const len = D / 2 + 0.4 - G,
          mid = s * (G + len / 2),
          tall = s < 0 ? 3.6 : 1.5;
        const m = card(wavy(len + 0.2, tall, 7 + x + s, 0.15), 0.5, P(s < 0 ? 'rock' : 'rock2'), edgeMat);
        m.rotation.y = Math.PI / 2;
        m.position.set(x, 0, mid);
        root.add(m);
        S.wall(x, mid, 0.3, len / 2);
      }
    // every room's far corners above its doors: the tall walls are seen slantwise there, and close to one she looked to be
    // standing up in the rock, so the floor she walks on ends a step short of each. Short on both sides of a wall: with one
    // side only, a tap on the rock was nearest to the floor behind it and took her into the next room (beside the ball it
    // is shorter, so she can still get behind the ball)
    for (const [i, near] of [
      [0, -1.8],
      [1, -1.8],
      [2, -1.45]
    ])
      S.wall(GX[i] + 0.1, (near - 3.5) / 2, 1.0, (near + 3.5) / 2);
    const walls = GX.map(x => S.wall(x, 0, 0.26, G + 0.05)),
      open = [0, 0, 0],
      opened = [false, false, false];
    // An open gate takes a tap: she walks through it, on into the next room (or back), and the camera goes with her (Oscar,
    // 2026-12-20: "changing rooms ... is kinda tricky for my kids on phone": the next room is not in the picture, so a tap
    // could only reach the gap itself). A pool of light lies in each gap once it is open, where the finger goes
    const gateGlow = GX.map((x, i) => {
      const m = new THREE.Mesh(
        new THREE.CircleGeometry(1, 28),
        new THREE.MeshBasicMaterial({ color: '#ffe9b0', transparent: true, opacity: 0, depthWrite: false })
      );
      m.rotation.x = -Math.PI / 2;
      m.scale.set(1.25, G * 0.9, 1);
      m.position.set(x, 0.03, 0);
      m.userData.live = true;
      root.add(m);
      // (what a finger finds: only while the gate is open, else it lies out of reach under the floor, so a tap near a
      // shut gate still walks her there)
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 2.4, 2 * G + 0.3),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      hit.position.set(x, -50, 0);
      root.add(hit);
      m.hit = hit;
      S.tap(
        hit,
        () => {
          if (!opened[i] || S.playing()) return;
          const [wx] = S.at([x, 0]),
            side = girl.x < wx ? 1 : -1;
          S.walkThen(...S.at([x + side * 1.7, 0.3]), () => {}, 0.5);
        },
        'holpoort' + i
      );
      return m;
    });
    const unlock = i => {
      if (opened[i]) return;
      opened[i] = true;
      walls[i][2] = 0;
      sfx.hello();
      S.coins.reward('hol' + i, ...at(GX[i] - 1, 1.4, 0));
      S.confetti(...at(GX[i], 1.2, 0), ['#f6e3a0', '#bfe9c9', '#fbf5ea'], 16, S.starGeo, 2.2);
    };
    const petalWalls = [-1, 1].map(k => {
      const w = S.wall(7.53, k * 1.2, 0.67, 0.1);
      w[0] = 999; // (away until they stand open)
      return w;
    });
    // 1: a curtain of vines hanging from a root
    const vines = new THREE.Group();
    vines.position.set(GX[0], 0, 0);
    vines.userData.live = true;
    root.add(vines);
    {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2 * G + 0.6, 7), P('twig'));
      beam.rotation.x = Math.PI / 2;
      beam.position.y = 2.35;
      beam.castShadow = true;
      vines.add(beam);
      for (let i = 0; i < 7; i++) {
        const z = -G + 0.2 + (i * (2 * G - 0.4)) / 6,
          h = 2.2 + (i % 3) * 0.08,
          hold = new THREE.Group();
        hold.position.set((i % 2) * 0.08 - 0.04, 2.32, z);
        const v = card(
          [
            [-0.11, 0],
            [0.11, 0],
            [0.14, -h * 0.5],
            [0.05, -h],
            [-0.08, -h * 0.96],
            [-0.15, -h * 0.45]
          ],
          0.02,
          paper(i % 2 ? COL.vine : COL.vine2, { side: THREE.DoubleSide })
        );
        v.rotation.y = Math.PI / 2;
        hold.add(v);
        for (let k = 0; k < 3; k++) {
          const lf = card(
            [
              [0, 0],
              [0.12, 0.05],
              [0.2, 0],
              [0.12, -0.05]
            ],
            0.012,
            paper(COL.moss, { side: THREE.DoubleSide })
          );
          lf.position.set(0, -0.4 - k * 0.55, k % 2 ? 0.12 : -0.12);
          lf.rotation.y = Math.PI / 2;
          hold.add(lf);
        }
        vines.add(hold);
      }
    }
    // 2: a door of stone
    const door = new THREE.Group();
    door.position.set(GX[1], 0, 0);
    door.userData.live = true;
    root.add(door);
    {
      const pts = [[-G - 0.1, 0]];
      for (let i = 0; i <= 14; i++) {
        const a = Math.PI - (i / 14) * Math.PI;
        pts.push([Math.cos(a) * (G + 0.1), 1.5 + Math.sin(a) * 0.85]);
      }
      pts.push([G + 0.1, 0]);
      const m = card(pts, 0.3, P('stone'), P('stone2'));
      m.rotation.y = Math.PI / 2;
      m.position.x = -0.15;
      m.castShadow = true;
      door.add(m);
      const sw = card(
        circlePts(0.32, 5, 20).map(([x, y], i) => [
          x * (1 + 0.12 * Math.cos(i * 1.57)),
          y * (1 + 0.12 * Math.cos(i * 1.57))
        ]),
        0.03,
        P('stone2')
      );
      sw.rotation.y = -Math.PI / 2;
      sw.position.set(-0.17, 1.3, 0);
      door.add(sw);
    }
    // 3: the bud: two big petals closed over the gap, pale and drooping until the water reaches them (their own paper, not
    // the shared kind, so its colour can come back; not glued for the same reason)
    const petals = [-1, 1].map(s => {
      const hold = new THREE.Group();
      hold.position.set(GX[2], 0, s * (G + 0.1));
      hold.userData.live = true;
      root.add(hold);
      const pts = [[0, 0]];
      for (let i = 0; i <= 12; i++) {
        const a = ((i / 12) * Math.PI) / 2;
        pts.push([Math.sin(a) * (G + 0.15), 2.5 * Math.cos(a) * (1 - 0.25 * Math.sin(a * 2))]);
      }
      pts.push([G + 0.15, 0]);
      const wet = new THREE.Color(s < 0 ? '#f4a6c4' : '#f8c6d8'),
        dry = new THREE.Color(s < 0 ? '#cdb7b2' : '#dccbc5'),
        mat = paper(s < 0 ? '#f4a6c4' : '#f8c6d8', { side: THREE.DoubleSide }).clone();
      mat.color.copy(dry);
      const m = card(pts, 0.06, mat, paper('#e98f8f'));
      m.rotation.y = s < 0 ? -Math.PI / 2 : Math.PI / 2;
      m.castShadow = true;
      hold.add(m);
      return { hold, s, mat, wet, dry };
    });
    // the flower that drinks: a tall stem at the front right of the room, clear of the door (Oscar: in front of it was a bad place; here, where a patch of moss was), its big closed head hanging down to the
    // left. Watered, it stands up and opens to the camera (lilac, so it shows against the pink door), and the door opens with it
    const FL = [5.7, 1.42],
      flower = new THREE.Group();
    flower.position.set(FL[0], 0, FL[1]);
    flower.scale.setScalar(0.6);
    flower.userData.live = true;
    root.add(flower);
    S.solid({ x: FL[0], z: FL[1], r: 0.14 });
    const stemMat = paper(COL.moss2),
      top = new THREE.Group();
    top.position.y = 1.15;
    flower.add(top);
    {
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1.15, 7), stemMat);
      st.position.y = 0.575;
      st.castShadow = true;
      flower.add(st);
      const st2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.85, 7), stemMat);
      st2.position.y = 0.425;
      st2.castShadow = true;
      top.add(st2);
    }
    const leaves = [-1, 1].map((s, k) => {
      const hold = new THREE.Group();
      hold.position.y = 0.35 + k * 0.25;
      flower.add(hold);
      const lf = card(
        [
          [0, 0],
          [0.16, 0.1],
          [0.42, 0.06],
          [0.6, 0.14],
          [0.38, -0.06],
          [0.14, -0.06]
        ],
        0.015,
        paper(k ? COL.moss : COL.vine, { side: THREE.DoubleSide })
      );
      lf.scale.x = s;
      lf.castShadow = true;
      hold.add(lf);
      return { hold, s };
    });
    const head = new THREE.Group();
    head.position.y = 0.85;
    top.add(head);
    for (const s of [-1, 1]) {
      const sp = card(
        [
          [0, 0],
          [s * 0.2, 0.12],
          [s * 0.12, 0.3],
          [0, 0.1]
        ],
        0.015,
        paper(COL.moss, { side: THREE.DoubleSide })
      );
      sp.position.z = 0.05;
      head.add(sp);
    } // the green cup
    const fMat = paper('#bba6ea', { side: THREE.DoubleSide }).clone(),
      fMat2 = paper('#ddd0f6', { side: THREE.DoubleSide }).clone(),
      FWET = [new THREE.Color('#bba6ea'), new THREE.Color('#ddd0f6')],
      FDRY = [new THREE.Color('#cdb7b2'), new THREE.Color('#dccbc5')];
    const fpetals = [...Array(7)].map((_, i) => {
      const h = new THREE.Group();
      h.position.set(0, 0.08, 0.02 + (i % 2) * 0.012);
      head.add(h);
      const pc = card(
        [
          [0, 0],
          [0.13, 0.12],
          [0.15, 0.36],
          [0.07, 0.52],
          [0, 0.56],
          [-0.07, 0.52],
          [-0.15, 0.36],
          [-0.13, 0.12]
        ],
        0.012,
        i % 2 ? fMat2 : fMat
      );
      pc.castShadow = true;
      h.add(pc);
      return { h, closed: (i - 3) * 0.09, open: ((i - 3) / 7) * 6.283 };
    });
    const heart = new THREE.Mesh(new THREE.CircleGeometry(0.13, 16), paper('#f2c65c'));
    heart.position.set(0, 0.08, 0.05);
    heart.scale.setScalar(0.01);
    head.add(heart);
    S.glue(vines);
    S.glue(door);

    /* ---------------- 1: the picture on the stone ---------------- */
    // A stone stand at the back of the room with a slab on top, an old picture worn faint on it (holpuzzle.js: the egg in
    // its nest under the moon). A tap: she walks up beside it and the picture opens over the game, its four pieces to drag
    // into place (Oscar: "maybe an actual puzzle they need to make on some pedestal (like a 2d screen appears then)"; the
    // mushrooms to tap were too like the harpist's). A piece put in shows on the slab in the room too. All four in: the
    // sheet closes, the slab glows, and the vines lift
    const PDX = -11.6,
      PDZ = -1.35,
      pic = pictureCanvas(2),
      picState = { placed: [false, false, false, false], pos: null },
      slabCv = document.createElement('canvas');
    slabCv.width = PW * 2;
    slabCv.height = PH * 2;
    const slabTex = new THREE.CanvasTexture(slabCv);
    slabTex.colorSpace = THREE.SRGBColorSpace;
    let picGlow = 0,
      picOpen = false;
    const paintSlab = () => {
      const g = slabCv.getContext('2d');
      g.setTransform(2, 0, 0, 2, 0, 0);
      paintStone(g, pic, picState.placed, picGlow);
      slabTex.needsUpdate = true;
    };
    paintSlab();
    const stand = new THREE.Group();
    stand.position.set(PDX, 0, PDZ);
    root.add(stand);
    {
      // the stand: a folded card of stone, wide at its foot and its top
      const m = card(
        [
          [-0.46, 0],
          [0.46, 0],
          [0.46, 0.1],
          [0.3, 0.17],
          [0.25, 0.66],
          [0.42, 0.74],
          [0.42, 0.82],
          [-0.42, 0.82],
          [-0.42, 0.74],
          [-0.25, 0.66],
          [-0.3, 0.17],
          [-0.46, 0.1]
        ],
        0.5,
        P('stone'),
        P('stone2')
      );
      stand.add(m);
      for (const [x, y, rx, ry] of [
        [-0.18, 0.12, 0.16, 0.06],
        [0.2, 0.7, 0.12, 0.05]
      ]) {
        const mo = new THREE.Mesh(new THREE.CircleGeometry(1, 14), P('moss'));
        mo.scale.set(rx, ry, 1);
        mo.position.set(x, y, 0.255);
        stand.add(mo);
      }
      // the slab on top, leaning back a little towards the wall, its picture to the camera
      const sl = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.7, 0.06), [
        P('stone2'),
        P('stone2'),
        P('stone2'),
        P('stone2'),
        new THREE.MeshStandardMaterial({ map: slabTex, roughness: 0.9 }),
        P('stone2')
      ]);
      sl.position.set(0, 0.82 + 0.33, -0.05);
      sl.rotation.x = -0.22;
      sl.castShadow = true;
      stand.add(sl);
    }
    S.wall(PDX, PDZ, 0.48, 0.3);
    const solve1 = () => {
      picState.placed = [true, true, true, true];
      picGlow = 1;
      paintSlab();
    };
    S.tap(
      stand,
      () => {
        if (S.playing() || picOpen || opened[0]) {
          if (!picOpen) {
            sfx.hop();
            S.confetti(...at(PDX, 1.3, PDZ), ['#f6e3a0', '#fbf5ea'], 6, S.starGeo, 1.4);
          }
          return;
        }
        S.walkThen(
          ...S.at([PDX + (girl.x - S.at([PDX, 0])[0] < 0 ? -0.95 : 0.95), PDZ + 0.45]),
          () => {
            if (picOpen) return;
            S.faceTo(...S.at([PDX, PDZ]));
            picOpen = true;
            openPuzzle({
              state: picState,
              sfx,
              onPlace: () => paintSlab(),
              done: solved => {
                picOpen = false;
                paintSlab();
                if (!solved || opened[0]) return;
                picGlow = 0.01;
                sfx.chime();
                // (a beat after the sheet closes, so the vines are seen to lift)
                setTimeout(() => unlock(0), 500);
              }
            });
          },
          0.5
        );
      },
      'steen'
    );

    /* ---------------- 2: the ball and the plate ---------------- */
    // A round stone cut from paper (Oscar: "dont make the ball 3d. but make it a paper style"): a flat disc standing up to
    // the camera, turning as it rolls. It is not a wall: she walks into it and it is shoved the way from her middle to its
    // middle, rolls on and slows, bounces softly off the room's sides a little short of the walls (so she can always get
    // behind it), and the golden plate is a hollow that catches it as it rolls over. A tap on it: she walks into it, so a
    // finger pushes it too (the old stone was a wall she slid round, and a tap could never push it)
    const R = 0.42,
      PX = -2.4,
      PZ = -1.5,
      BX = [-7.0, -1.2],
      BZ = [-D / 2 + 1.25, D / 2 - 1.25]; // the plate; how far the ball can roll (a little short of every wall)
    const plate = new THREE.Group();
    plate.position.set(PX, 0, PZ);
    plate.userData.live = true;
    root.add(plate);
    {
      // (flat sheets of card: gold, a dark hollow in it)
      const p = slab(circlePts(0.56, 433, 28), 0.075, 0.06, P('gold'), P('gold'));
      delete p.userData.slab;
      plate.add(p);
      const q = slab(circlePts(0.4, 434, 24), 0.08, 0.07, P('rock3'), P('stone2'));
      delete q.userData.slab;
      plate.add(q);
      S.glue(plate);
    }
    const ball = paperCard(
      120,
      120,
      g => {
        piece(g, '#b8a68e', E(60, 60, 50, 50), 1);
        piece(g, '#cdbda6', E(55, 54, 40, 40), 0.3);
        for (const [x, y, rx, ry] of [
          [36, 34, 14, 9],
          [82, 80, 11, 7],
          [76, 28, 7, 5],
          [40, 86, 6, 5]
        ])
          piece(g, COL.moss2, E(x, y, rx, ry), 0.5);
        for (const [x, y] of [
          [62, 44],
          [70, 64],
          [50, 66],
          [58, 90]
        ])
          ink(g, 'rgba(110,90,70,.35)', E(x, y, 2.6, 2.2));
      },
      2 * R + 0.06
    );
    const stone = new THREE.Group();
    stone.userData.live = true;
    stone.add(ball);
    root.add(stone);
    const [wx0, wz0] = S.at([0, 0]);
    let sx = -5.6,
      sz = 1.5,
      vx = 0,
      vz = 0,
      spin = 0,
      rolled = 0,
      touching = false,
      onPlate = false;
    S.tap(
      ball,
      () => {
        if (onPlate || S.playing()) return;
        // (into it, on a line from where she stands through its middle: it rolls on that line)
        const gx = girl.x - wx0,
          gz = girl.z - wz0,
          d = Math.hypot(sx - gx, sz - gz) || 1;
        S.walkThen(...S.at([sx + ((sx - gx) / d) * 0.4, sz + ((sz - gz) / d) * 0.4]), () => {}, 0.5);
      },
      'bal'
    );

    /* ---------------- 3: water for the bud ---------------- */
    // Water trickles out of the back wall and runs along a groove in the floor towards the bud, but the groove is cut in
    // three: in each gap lies a round stone set in the floor with its own bit of groove on it, bent inwards. A tap on
    // the wheel of the same colour: she walks up and turns it a quarter round (a grind, a thud). The water runs as far as the bits join up; where they
    // do not, it just ends at the edge, and that stone's wheel pulses. Before a stone turns the water runs back off it. All three right and it reaches the bud, which drinks and
    // opens (Oscar: the puzzles were "too stupid", the three stones to lift aside were three taps in any order; this one is
    // worked out by watching where the water goes)
    const ribbonOn = (curve, w, y, mat, parent = root, N = 40) => {
      const pos = [],
        idx = [];
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          p = curve.getPointAt(u),
          t = curve.getTangentAt(u),
          l = Math.hypot(t.x, t.z) || 1,
          // Slightly uneven scissor cuts, tapering to the same width at each join.
          half = w / 2 + 0.013 * Math.sin(u * 5 * Math.PI) * Math.sin(u * Math.PI),
          nx = (-t.z / l) * half,
          nz = (t.x / l) * half;
        pos.push(p.x + nx, y, p.z + nz, p.x - nx, y, p.z - nz);
        if (i < N) idx.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat);
      m.receiveShadow = true;
      m.N = N;
      parent.add(m);
      return m;
    };
    const curve = pts => new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    const waterMat = paper('#83cdce');
    const bed = (c, parent = root) => {
      ribbonOn(c, 0.44, 0.051, paper('#f6e8cd'), parent);
      ribbonOn(c, 0.365, 0.056, paper('#698c90'), parent);
    };
    const BASIN = FL,
      SPRING = [1.8, -2.58],
      DR = 0.62,
      SIDE = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0]
      ]; // (north, east, south, west: north is the back wall)
    // the stones: where, the shape of the bit of groove on it (its two ends' sides when not turned), the side the water comes
    // in by and the side it must leave by, and how it lies at first
    const DISCS = [
      { at: [1.8, -1.1], ends: [0, 1], inn: 0, out: 1, r: 2 },
      { at: [4.0, -1.1], ends: [0, 1], inn: 3, out: 2, r: 3 },
      { at: [4.0, 1.42], ends: [0, 1], inn: 0, out: 1, r: 3 }
    ];
    // the fixed bits of groove: spring to the first stone, between the stones, the last stone to the basin
    const rim = (d, side) => [DISCS[d].at[0] + SIDE[side][0] * DR, DISCS[d].at[1] + SIDE[side][1] * DR];
    const SEGS = [
      [SPRING, [1.8, -2.0], rim(0, 0)],
      [rim(0, 1), [2.9, -1.1], rim(1, 3)],
      [rim(1, 2), [4, -0.2], rim(2, 0)],
      [rim(2, 1), [5.1, 1.42], BASIN]
    ].map(pts => {
      const c = curve(pts);
      bed(c);
      const w = ribbonOn(c, 0.295, 0.062, waterMat);
      w.userData.live = true;
      w.geometry.setDrawRange(0, 0);
      return { c, len: c.getLength(), water: [w], f: 0 };
    });
    const wheelColors = ['#e78a56', '#89b762', '#b08ad4'];
    // Support both feet on the paper stream, even while the channel fills or
    // a tile turns. The fixed links run along the two axes of the floor.
    streamFloor.fn = (wx, wz) => {
      const x = wx - wx0,
        z = wz - wz0;
      let gap = Infinity;
      for (const q of DISCS) gap = Math.min(gap, Math.hypot(x - q.at[0], z - q.at[1]) - DR);
      for (const q of SEGS) {
        const a = q.c.points[0],
          b = q.c.points.at(-1);
        gap = Math.min(
          gap,
          Math.hypot(
            Math.max(0, Math.min(a.x, b.x) - x, x - Math.max(a.x, b.x)),
            Math.max(0, Math.min(a.z, b.z) - z, z - Math.max(a.z, b.z))
          ) - 0.25
        );
      }
      for (const [px, pz] of [SPRING, BASIN]) gap = Math.min(gap, Math.hypot(x - px, z - pz) - 0.5);
      return 0.074 * Math.max(0, Math.min(1, (0.32 - gap) / 0.2));
    };
    const discs = DISCS.map((q, i) => {
      const g = new THREE.Group();
      g.position.set(q.at[0], 0, q.at[1]);
      g.userData.live = true;
      root.add(g);
      const top = slab(circlePts(DR, 440 + i, 30), 0.045, 0.045, paper('#f2dfbc'), whiteEdge);
      delete top.userData.slab;
      g.add(top);
      const ring = new THREE.Mesh(new THREE.RingGeometry(DR - 0.115, DR - 0.025, 30), paper(wheelColors[i]));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 0.047;
      g.add(ring);
      // End tangents meet the fixed channels head-on. Bend through the tile centre.
      const [a, b] = q.ends.map(e => SIDE[e].map(v => v * DR)),
        channel = (u, v) =>
          new THREE.CubicBezierCurve3(
            new THREE.Vector3(u[0], 0, u[1]),
            new THREE.Vector3(u[0] * 0.18, 0, u[1] * 0.18),
            new THREE.Vector3(v[0] * 0.18, 0, v[1] * 0.18),
            new THREE.Vector3(v[0], 0, v[1])
          ),
        c = channel(a, b),
        rc = channel(b, a);
      bed(c, g);
      // (two waters, one for each way it can come in)
      const water = [c, rc].map(cc => {
        const w = ribbonOn(cc, 0.295, 0.062, waterMat, g, 24);
        w.geometry.setDrawRange(0, 0);
        return w;
      });
      const d = {
        g,
        ...q,
        i,
        len: c.getLength(),
        water,
        f: 0,
        from: 0,
        rot: -q.r * (Math.PI / 2),
        turning: 0,
        due: false,
        wob: 0
      };
      const wheel = paperCard(200, 200, wheelDrawing(wheelColors[i]), 0.66); // (half the size: Oscar, 2026-12-22)
      wheel.position.set(3.95 + i * 1.24, 0.66, -D / 2 + 0.32);
      // (a finger's target about as big as the wheel was before)
      const hit = new THREE.Mesh(
        new THREE.CircleGeometry(0.56, 16),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      wheel.add(hit);
      wheel.userData.live = true;
      root.add(wheel);
      d.wheel = wheel;
      S.tap(wheel, () => turn(d), 'schijf' + i);
      return d;
    });
    /** which sides of stone d are open now */
    const opens = d => d.ends.map(e => (e + d.r) % 4);
    const solved3 = d => {
      const o = opens(d);
      return o.includes(d.inn) && o.includes(d.out);
    };
    let turningOne = null;
    const turn = d => {
      if (d.turning > 0 || d.due || S.playing()) return;
      turningOne = d;
      // right up beside it, on the side she comes from, so her hands are at its rim and she does not stand before it (a
      // spot a step in front of the wheel left her reaching at nothing)
      const [wx, wz] = S.at([d.wheel.position.x, d.wheel.position.z]),
        side = girl.x < wx ? -1 : 1;
      S.walkThen(
        wx + side * 0.46,
        wz + 0.22,
        () => {
          if (turningOne !== d || d.turning > 0 || d.due) return;
          S.faceTo(wx, wz);
          girl.poseName = 'hold';
          // (the stone moves once the water has run back off it: it never turns with water on it)
          d.due = true;
          d.wait = ARMS_UP;
          sfx.whirr();
        },
        0.5
      );
    };
    // the spring: a lip of stone in the back wall, a thin fall of water, a little pool at its foot
    {
      const [x, z] = SPRING;
      // (nobody goes behind it, where she is not seen)
      S.solid({ x, z, r: 0.5 });
      const spring = paperCard(160, 180, springDrawing, 1.22);
      spring.position.set(x, 0.56, z);
      root.add(spring);
      root.add(slab(blob(x, z, 0.55, 0.4, 977, 32, 0.03), 0.049, 0.049, P('stone'), P('stone2')));
      root.add(slab(blob(x, z, 0.45, 0.32, 977, 32, 0.03), 0.065, 0.02, waterMat, whiteEdge));
    }
    // at the bud's foot the earth drinks: it turns dark and wet, and rings run out over it (Claude's, for Oscar 2026-12-22,
    // "the way that when the water gets to the plant and it sort of fills up the area ... doesn't look so nice": it was a
    // blob of water swelling up)
    // (it lies over the end of the groove, so the water stops at its round edge: Oscar, 2026-12-22)
    const soil = slab(blob(BASIN[0], BASIN[1], 0.55, 0.42, 978, 40, 0.02), 0.08, 0.08, P('floor2'), P('floor2'));
    const soilMat = paper('#e3c58f').clone(),
      SOIL = [new THREE.Color('#e3c58f'), new THREE.Color('#a5835c')];
    soil.material = soilMat;
    delete soil.userData.slab;
    soil.userData.live = true;
    root.add(soil);
    const ripples = [0, 1].map(() => {
      const m = new THREE.Mesh(
        new THREE.RingGeometry(0.86, 1, 28),
        new THREE.MeshBasicMaterial({ color: '#f4fbff', transparent: true, depthWrite: false })
      );
      m.rotation.x = -Math.PI / 2;
      m.position.set(BASIN[0], 0.087, BASIN[1]);
      m.userData.live = true;
      m.visible = false;
      root.add(m);
      return m;
    });
    // little white flecks that ride the water where it runs, so it is seen to run
    const flecks = SEGS.map(() => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.035, 6), new THREE.MeshBasicMaterial({ color: '#f4fbff' }));
      m.rotation.x = -Math.PI / 2;
      m.scale.set(1.8, 1, 1);
      m.userData.live = true;
      m.visible = false;
      root.add(m);
      return m;
    });
    // the water's way, in order: a bit of groove, a stone, a bit, a stone, a bit, a stone, the last bit
    const CHAIN = [SEGS[0], discs[0], SEGS[1], discs[1], SEGS[2], discs[2], SEGS[3]];
    let basinF = 0,
      drink = 0,
      drank = false;

    /* ---------------- 4: the nest and the egg ---------------- */
    const NX = 12.4,
      NZ = -0.5;
    // the mountain's nest, the same twigs and hay (hatch.js; Oscar, 2026-12-20: "the nest design in the cave is kinda
    // shitty. the one on the mountain is better. use the same design there"), a little bigger: it sits alone in its room
    {
      const nest = nestModel();
      nest.position.set(NX, 0, NZ);
      nest.scale.setScalar(1.25);
      root.add(nest);
      S.solid({ x: NX, z: NZ, r: 0.4 });
    }
    const nestEgg = S.figure('nestei', EGG),
      [nwx, nwz] = S.at([NX, NZ]),
      present = gift(S, 'eicadeau', EGG);
    nestEgg.x = nwx;
    nestEgg.z = nwz + 0.05;
    nestEgg.floatY = nestEgg.y = 0.12;
    let taking = false,
      glowT = 0,
      // (part 5: her sister strolls in meanwhile)
      sisterIn = () => {},
      // (part 5: the last gate's petals folded shut again, until the drawing is seen)
      shut = false;
    nestEgg.act = tick => {
      nestEgg.setFrame(0);
      nestEgg.tilt = Math.sin(tick * 0.5) * 0.05;
    };
    nestEgg.onTap = () => {
      if (S.playing() || taking || S.quest.stage !== 'zoek') return;
      // (taken only once she is there: a tap elsewhere on the way used to leave the egg untouchable and the way back shut)
      S.walkThen(
        nwx - 1.0,
        nwz + 0.35,
        () => {
          if (taking) return;
          taking = true;
          nestEgg.g.visible = false;
          sisterIn();
          const landing = [nwx - 1.0, nwz + 1.16];
          present(
            [nwx, 0.5, nwz],
            () => {
              S.findEgg(...landing);
              taking = false;
            },
            landing
          );
        },
        1.3
      );
    };

    /* ---------------- 5: the drawing on the wall ---------------- */
    // Oscar, 2026-12-24: "the other sister should actually be going to the wall where there are like mural drawings ... she
    // sort of urges the other sister to come and look. And they look at it together. And then they will realize there's an
    // issue because they have crossed on the way to the forest the bridge with the large pumpkin. So they think, but they
    // don't know the solution." She is free meanwhile: the film starts when she comes to her sister, or on a tap on her
    // sister or the drawing. Seen once a story round (S.gear.sawMural); a tap on it later is a look of her own
    // This room's back wall, of cut paper as everything here (Oscar, 2026-12-24: a smooth card was "very bland", painted rock
    // "way too realistic"): one big bare face for the drawing, and laid over it a few plates of rock in three sands, a brow of
    // rock hanging over it, moss and fallen stones cut from card.
    const MU = [13.45, -D / 2 + 0.078],
      FOOT = 0.08,
      ease = k => {
        const c = Math.max(0, Math.min(1, k));
        return c * c * (3 - 2 * c);
      },
      wall = mural(3.875),
      rockCard = (pts, z, c, t = 0.07) => {
        const m = card(pts, t, P(c), edgeMat);
        m.position.z = -D / 2 + z;
        root.add(m);
      };
    // the bare face
    rockCard(
      [
        [8.5, 0],
        [16.5, 0],
        [16.4, 1.6],
        [16.6, 2.9],
        [8.4, 2.9],
        [8.6, 1.4]
      ],
      -0.02,
      'rock2',
      0.1
    );
    // the whole of it in pieces of slightly different sand, hardly thicker than paper under the drawing
    [
      ['#dfc3a2', [10.1, 0], [12.1, 0], [12.35, 0.62], [11.6, 0.95], [10.4, 0.7]],
      ['#e9d0b4', [12.1, 0], [14.0, 0], [13.8, 0.5], [13.2, 0.85], [12.35, 0.62]],
      ['#d9ba96', [14.0, 0], [15.9, 0], [15.7, 0.9], [14.7, 0.75], [13.8, 0.5]],
      ['#e6caaa', [10.4, 0.7], [11.6, 0.95], [11.9, 1.7], [10.7, 1.65]],
      ['#dcbe9b', [11.6, 0.95], [12.35, 0.62], [13.2, 0.85], [13.35, 1.55], [12.6, 1.85], [11.9, 1.7]],
      ['#e4c8a8', [13.2, 0.85], [13.8, 0.5], [14.7, 0.75], [14.8, 1.45], [13.35, 1.55]],
      ['#ddc09e', [14.7, 0.75], [15.7, 0.9], [15.9, 1.7], [14.8, 1.45]],
      ['#d8b893', [10.7, 1.65], [11.9, 1.7], [12.6, 1.85], [12.4, 2.9], [10.6, 2.9]],
      ['#e8ceb1', [12.6, 1.85], [13.35, 1.55], [14.8, 1.45], [14.5, 2.9], [12.4, 2.9]],
      ['#dabb97', [14.8, 1.45], [15.9, 1.7], [15.9, 2.9], [14.5, 2.9]]
    ].forEach(([c, ...pts], i) => {
      const mx = pts.reduce((a, p) => a + p[0], 0) / pts.length,
        my = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      // (each a little over its neighbours, no gaps, and each at a depth of its own: two at the same depth flicker where
      //  they overlap)
      rockCard(
        pts.map(([x, y]) => [mx + (x - mx) * 1.03, Math.max(0, my + (y - my) * 1.03)]),
        0.02 + i * 0.004,
        c,
        0.03
      );
    });
    // thicker plates left of it, behind the two of them, and right of it
    rockCard(
      [
        [8.4, 0],
        [10.2, 0],
        [10.45, 0.55],
        [10.05, 1.0],
        [9.2, 1.15],
        [8.4, 0.95]
      ],
      0.08,
      'rock3'
    );
    rockCard(
      [
        [8.4, 1.1],
        [9.3, 1.25],
        [10.3, 1.05],
        [10.95, 1.45],
        [10.75, 2.1],
        [10.9, 2.9],
        [8.4, 2.9]
      ],
      0.07,
      'rock'
    );
    rockCard(
      [
        [8.4, 1.75],
        [9.1, 1.65],
        [9.65, 2.0],
        [9.5, 2.9],
        [8.4, 2.9]
      ],
      0.13,
      'rock3'
    );
    rockCard(
      [
        [16.6, 0],
        [15.75, 0],
        [15.5, 0.45],
        [15.75, 0.95],
        [16.6, 1.1]
      ],
      0.12,
      'rock3'
    );
    rockCard(
      [
        [16.6, 0.9],
        [15.95, 1.05],
        [15.5, 1.55],
        [15.7, 2.2],
        [15.45, 2.9],
        [16.6, 2.9]
      ],
      0.07,
      'rock'
    );
    // the brow over it, with a few drips of stone
    rockCard(
      [
        [8.3, 3.25],
        [8.3, 2.45],
        [8.9, 2.3],
        [9.15, 1.95],
        [9.4, 2.35],
        [10.3, 2.5],
        [10.75, 2.3],
        [11.0, 2.0],
        [11.2, 2.4],
        [12.2, 2.55],
        [13.3, 2.45],
        [14.4, 2.58],
        [15.2, 2.42],
        [15.5, 2.05],
        [15.75, 2.35],
        [16.6, 2.4],
        [16.6, 3.25]
      ],
      0.14,
      'rock'
    );
    // moss along its foot
    rockCard(
      [
        [8.5, 0],
        [9.6, 0],
        [9.5, 0.12],
        [9.25, 0.24],
        [9.0, 0.2],
        [8.8, 0.32],
        [8.5, 0.28]
      ],
      0.15,
      'moss2',
      0.04
    );
    rockCard(
      [
        [15.2, 0],
        [16.4, 0],
        [16.4, 0.34],
        [16.1, 0.3],
        [15.9, 0.18],
        [15.6, 0.22],
        [15.35, 0.1]
      ],
      0.19,
      'moss',
      0.04
    );
    // the floor goes on to the wall here, and the stones that fell
    root.add(
      slab(
        [
          [10.5, -2.95],
          [16.3, -2.95],
          [16.1, -1.7],
          [15.2, -0.9],
          [12, -1.2]
        ],
        -0.012,
        0.05,
        P('floor2'),
        P('floor2')
      )
    );
    rockCard(
      [
        [15.3, 0],
        [15.95, 0],
        [16.01, 0.2],
        [15.85, 0.4],
        [15.55, 0.44],
        [15.33, 0.26]
      ],
      0.5,
      'rock3'
    );
    rockCard(
      [
        [15.7, 0],
        [16.15, 0],
        [16.16, 0.16],
        [16.0, 0.28],
        [15.76, 0.22]
      ],
      0.66,
      'rock'
    );
    // two flat boulders under the mountain, one lying on the other: her sister hops onto them to get at the egg up there
    const STONE = [14.84, -2.5],
      STONE_UP = 0.5;
    root.add(slab(blob(STONE[0] + 0.06, STONE[1] + 0.02, 0.64, 0.36, 77, 13, 0.12), 0.28, 0.28, P('rock2'), P('rock3')));
    root.add(slab(blob(STONE[0] - 0.02, STONE[1], 0.42, 0.27, 78, 11, 0.13), STONE_UP, 0.22, P('rock2'), P('rock')));
    wall.g.position.set(MU[0], FOOT, MU[1]);
    root.add(wall.g);
    const me = {},
      // (where they look at it from: beside it, so nobody stands in front of it)
      SIS = S.at([10.95, -2.1]),
      HER = S.at([10.2, -2.0]),
      // (in through the opening and out again, never through the rock beside it)
      IN = [S.at([8.2, 0.1]), S.at([9.4, -0.6]), SIS],
      // (from before the drawing round the front of the nest, so she does not go through the girl or the egg)
      OUT_WAY = [S.at([13.7, 0.7]), S.at([9.6, 0.7]), S.at([8.2, 0.1]), S.at([6.9, 0.2])],
      mineOnly = bubbleOver(S, 'hol-pompoen-een', THOUGHTS.pompoenbrug, 0, 1.05),
      dotsHer = bubbleOver(S, 'hol-weetniet-zij', THOUGHTS.dots, 0, 0.92, true),
      dotsSis = bubbleOver(S, 'hol-weetniet-zus', THOUGHTS.dots, 0, 0.92, true),
      lookZ = S.at([0, -2.4])[1],
      lookToy = {
        cinema: true,
        look: [0, lookZ],
        rate: 1.1,
        shot: {
          span: 4.4,
          tall: 3.6,
          rise: 0.16,
          riseTall: 0.2,
          ly: 1.2,
          fx: 1,
          fz: 1,
          lag: 1,
          min: 3,
          dof: 0.3,
          range: 3
        },
        step() {}
      };
    /** the camera on (x, y) of the wall, `span` steps wide */
    const aim = (x, y, span) => {
      lookToy.look = [x, lookZ];
      lookToy.shot.ly = y - 0.5;
      lookToy.shot.span = span;
      lookToy.shot.tall = span * 0.85;
      lookToy.shot.rise = 0.16;
      lookToy.shot.riseTall = 0.2;
      lookToy.shot.dof = 0.3;
    };
    /** the camera before the drawing, level with it: all of it lying down (the film bars take a tenth off at the top and the
     *  bottom); upright the half they are at, from the bridge to the mountain. It stays there from the first finger to the
     *  end, so there is only what they do to look at; it only lifts a little for the bubbles (`higher`) */
    const before = (higher = 0) => {
      const up = S.upright();
      aim(S.at([up ? 13.5 : 13.3, 0])[0], up ? 1.35 : 1.1 + higher, 6.3);
      lookToy.shot.tall = 3.7;
      lookToy.shot.rise = lookToy.shot.riseTall = 0.05;
      lookToy.shot.dof = 0;
    };
    let flyK = 1,
      // how clearly the drawing is seen, and how red the egg and the bridge on it are (mural.js, light)
      show = 0;
    const lit = { egg: 0, bridge: 0, way: 0, wayRed: 0 },
      unlit = () => Object.assign(lit, { egg: 0, bridge: 0, way: 0, wayRed: 0 });
    // The look, beat by beat. (Oscar, 2026-12-28: it starts with the long red way. Then one of them walks up and points at the
    // egg on the mountain: there they must go, and they are glad. Then the other one walks up and points at the bridge, and
    // thinks of the pumpkin. They think, and do not know yet.) The red way is quite gone before anybody walks: from then on
    // red is only what a finger touches.
    // A beat begins when the one before it is over, by its time or when who walks is there (or after the wait's own end)
    const TWO = ['look', 'way', 'along', 'up', 'reach', 'joy', 'turn', 'cross', 'bridge', 'pumpkin', 'down', 'dots', 'rest'],
      // (by herself, later: from the floor she only points up at the egg)
      ONE = ['look', 'way', 'along', 'aim', 'joy', 'turn', 'cross', 'bridge', 'pumpkin', 'dots', 'rest'],
      LASTS = {
        look: 1.4,
        way: 11,
        along: 6,
        up: 0.6,
        reach: 4.0,
        aim: 2.4,
        joy: 3.0,
        turn: 1.1,
        cross: 3,
        bridge: 2.4,
        pumpkin: 5.0,
        down: 4,
        dots: 4.6,
        rest: 0.9
      },
      // (in 'way': when the red sets out from the cave, is at the nest, starts to fade, is gone)
      WAY = [1.0, 7.8, 9.0, 10.3],
      // (when in 'reach' she jumps: a try that is just too low, then the one that gets there)
      TRY = 1.0,
      JUMP = 2.0,
      AIR = 0.56;
    let beats = TWO,
      beat = 0,
      beatT = 0,
      hopped = null;
    /** where somebody's middle must be for her finger to be on a spot of the drawing, as the camera sees it, when she stands at
     *  depth z facing `face`: [x, how high her feet are] */
    const fingerOn = (name, f, pose, face, z) => {
      const [px, py] = wall.spots[name],
        [ahead, high] = reachOf(f.kid, pose),
        [cx, cz, cy] = S.camAt(),
        wx = S.at([MU[0] + px, 0])[0],
        wz = S.at(MU)[1],
        k = (cz - z) / (cz - wz);
      return [cx + (wx - cx) * k - face * ahead, cy + (py + FOOT - cy) * k - high];
    };
    /** the pose that gets her finger up to the egg, or before her to the bridge: the little one is shorter */
    const UP = f => (f.kid === 'anna' ? 'reikm' : 'reik'),
      AHEAD = f => (f.kid === 'anna' ? 'reikm' : 'reikv');
    /** quietly themselves again, whatever the look was at */
    const settle = () => {
      lookToy.walks = girl.ownMood = false;
      hopped = null;
      if (S.zus()) S.zus().floatY = undefined;
      for (const f of [girl, S.zus()]) f?.feel?.(null);
    };
    let act = null, // her sister: null, 'in', 'watch', 'see', 'call', 'away'; the look: 'film', 'own'
      actT = 0,
      leg = 0,
      going = false;
    const fresh = () => !S.gear.sawMural && !S.gear.metWitch && !S.gear.potion && !S.coins.had('pompoen');
    const wanted = () => S.quest.stage === 'ei' && fresh();
    const to = q => {
      act = q;
      actT = 0;
      leg = 0;
    };
    // Nobody leaves with the egg before the drawing is seen: else she stands at the pumpkin without knowing where to go. The
    // flower's petals fold shut behind her sister (`shut`), and open again after the look. The gap itself holds the girl from
    // the moment she takes the egg (`held`), not her sister, who still has to come in
    let held = false;
    const hold = () => {
      const x = girl.x - wx0;
      held =
        opened[2] && !!S.zus() && fresh() && (taking || S.quest.stage === 'ei') && x > (held ? GX[2] : GX[2] + 0.6);
      shut = held && mine(S, me) && S.zus().x - wx0 > GX[2] + 0.7;
      if (opened[2]) walls[2][2] = held ? 0.26 : 0;
    };
    /** her sister walks along these spots; true once she is at the last */
    const follow = (q, spots, dt, v) => {
      const w = walls[2][2];
      if (opened[2]) walls[2][2] = 0;
      if (leg < spots.length && run(q, ...spots[leg], dt, v)) leg++;
      walls[2][2] = w;
      return leg >= spots.length;
    };
    sisterIn = () => {
      const q = fresh() && come(S, me, S.at([7.0, 0.2]));
      if (!q) return;
      to('in');
      // (inside already: on to her spot, not back to the opening first)
      if (q.x - wx0 > 9) leg = 2;
    };
    const lookNow = () => {
      if (S.playing() || going || taking) return;
      going = true;
      // (she has not come in yet, or it is seen already: a look of her own)
      const two = (act === 'call' || act === 'see') && mine(S, me);
      if (act === 'away') home(S, me, -1);
      S.walkThen(
        ...HER,
        () => {
          going = false;
          if (S.playing()) return;
          S.faceTo(...S.at(MU));
          aim((HER[0] + S.at(MU)[0]) / 2 + 0.4, 1.3, 6.6);
          to(two ? 'film' : 'own');
          beats = two ? TWO : ONE;
          beat = beatT = 0;
          unlit();
          S.play(lookToy);
        },
        0.4
      );
      // (stopped on her way: the next tap starts it again)
      setTimeout(() => (going = false), 6000);
    };
    S.tap(wall.g, lookNow, 'muurtekening');
    const stepMural = dt => {
      for (const b of [mineOnly, dotsHer, dotsSis]) b.step(dt);
      if (S.where() !== 'hol') {
        if (act === 'film' || act === 'own') settle();
        act = null;
        going = false;
        held = shut = false;
        return;
      }
      hold();
      wall.draw();
      const was = actT;
      actT += dt;
      const at = b => was < b && actT >= b,
        looking = act === 'film' || act === 'own';
      // (faint while nobody looks; clear for the look, and slowly faint again after it, the red with it)
      show += Math.sign((looking ? 1 : 0) - show) * Math.min(Math.abs((looking ? 1 : 0) - show), dt / 1.4);
      if (!looking && show < 0.01) unlit();
      wall.light(ease(show), lit);
      if (act && !looking && !mine(S, me)) act = null;
      if (!act) {
        // (her sister comes after her, once the egg is hers and she is in this room)
        if (wanted() && !S.playing() && !taking && girl.x > S.at([GX[2] + 0.6, 0])[0]) {
          sisterIn();
        }
        return;
      }
      const q = mine(S, me) ? S.zus() : null;
      if (q && !looking) q.onTap = lookNow;
      if (act === 'in') {
        // a quiet walk in, while the egg is being picked up, to the spot from where they will look
        if (follow(q, IN, dt, 1.35)) to('watch');
      } else if (act === 'watch') {
        // she watches her sister with the egg until that is done
        q.view = 'side';
        q.face = Math.sign(girl.x - q.x) || 1;
        q.poseName = 'wacht';
        if (taking || S.playing()) actT = 0;
        if (actT > 0.5) to('see');
      } else if (act === 'see') {
        // glad of the egg; a breath; then she looks round, at the wall, and only then points
        q.view = 'side';
        if (actT < 2.2) q.face = Math.sign(S.eggAt()[0] - q.x) || 1;
        else q.face = 1;
        if (at(0.2)) {
          q.hopV = 1.8;
          q.poseName = 'up';
          (sfx.giggle || sfx.peep)();
        }
        if (at(1.2)) q.poseName = null;
        if (at(3.2)) q.poseName = 'wacht';
        if (at(6.2)) {
          q.poseName = 'wijs';
          q.hopV = 1.6;
          sfx.peep();
        }
        if (actT > 7.8) to('call');
      } else if (act === 'away') {
        // out through the opening, and only behind it out of the picture
        if (follow(q, OUT_WAY, dt, 2.0)) {
          home(S, me, -1);
          act = null;
        }
      } else if (act === 'call') {
        // come and look! Three curls of her hand, then she looks at the wall again a while, and back
        const u = actT % 5.2,
          toHer = u < 2.7;
        q.view = 'side';
        q.face = toHer ? Math.sign(girl.x - q.x) || -1 : 1;
        q.poseName = toHer ? (Math.floor(u / 0.42) % 2 ? 'wenk1' : 'wenk0') : u < 4.4 ? 'wijs' : 'wacht';
        if (Math.floor(actT / 5.2) !== Math.floor(was / 5.2) || was === 0) {
          q.hopV = 1.7;
          (sfx.hello || sfx.peep)();
        }
        // (she wants to go: not yet! Come and look first)
        if (shut && !S.playing() && !going && actT > 2.7 && girl.x - wx0 < GX[2] + 1.2) to('call');
        if (!S.playing() && !going && Math.hypot(girl.x - q.x, girl.z - q.z) < 1.25) lookNow();
      } else if (looking) {
        if (S.playing() !== lookToy) {
          settle();
          act = null;
          return;
        }
        look(q, dt);
      }
    };
    /** one frame of the look: `q` her sister, or null when she looks by herself */
    const look = (q, dt) => {
      const now = beats[beat],
        was = beatT;
      beatT += dt;
      const at = b => was <= b && beatT > b,
        // (the pumpkin is still in the way; only before the witch does she not know what to do)
        stuck = act === 'film' || (S.gear.sawPumpkin && S.quest.stage === 'ei' && !S.coins.had('pompoen')),
        stand = (f, face, pose = null) => {
          f.view = 'side';
          f.face = face;
          f.walking = false;
          f.poseName = pose;
        },
        walk = (f, spot, v) => {
          f.poseName = null;
          const there = run(f, ...spot, dt, v);
          if (f === girl) lookToy.walks = !there;
          return there;
        },
        redden = name => (lit[name] = Math.min(1, lit[name] + dt / 0.5));
      let over = beatT >= LASTS[now];
      if (now === 'look') {
        stand(girl, 1);
        if (q) stand(q, 1, 'wijs');
      } else if (now === 'way') {
        // the way they must go, from this cave to the mountain, red piece by piece; a moment to look; and it fades away
        if (at(0)) {
          before();
          // (lying down the two of them are in the picture, beside it)
          if (!S.upright()) lookToy.look = [S.at([12.62, 0])[0], lookZ];
        }
        stand(girl, 1);
        if (q) stand(q, 1, 'wijs');
        const [go, there, fade, gone] = WAY;
        lit.way = ease((beatT - go) / (there - go)) * 1.03;
        lit.wayRed = 1 - ease((beatT - fade) / (gone - fade));
      } else if (now === 'along') {
        // up to it, along the wall: her sister first, she a little after her
        if (at(0)) {
          before();
          lit.way = lit.wayRed = 0;
        }
        const a = !q || walk(q, S.at([14.2, -2.15]), 1.6),
          b = (!q || beatT > 0.7) && walk(girl, S.at(q ? [13.6, -2.2] : [13.95, -2.2]), 1.5);
        if (q && a) stand(q, 1);
        if (b) stand(girl, 1);
        over ||= a && b;
      } else if (now === 'up') {
        // a hop up onto the flat stone, and round
        if (!hopped) {
          hopped = [q.x, q.z, 0];
          sfx.hop();
        }
        const k = ease(beatT / 0.45),
          [x] = fingerOn('egg', q, UP(q), -1, S.at(STONE)[1]);
        stand(q, k < 0.6 ? 1 : -1);
        q.x = hopped[0] + (x - hopped[0]) * k;
        q.z = hopped[1] + (S.at(STONE)[1] - hopped[1]) * k;
        q.floatY = STONE_UP * k + 0.22 * Math.sin(Math.PI * k);
        stand(girl, 1);
      } else if (now === 'reach') {
        // her arm up to the egg. Not high enough! Once more: there
        stand(q, -1, UP(q));
        stand(girl, 1);
        const [x, feet] = fingerOn('egg', q, UP(q), -1, q.z),
          high = Math.max(0.12, feet - 0.05 - STONE_UP),
          arc = t0 => {
            const u = (beatT - t0) / AIR;
            return u > 0 && u < 1 ? 4 * u * (1 - u) : 0;
          };
        q.x += (x - q.x) * Math.min(1, dt * 6);
        q.floatY = STONE_UP + high * (0.35 * arc(TRY) + arc(JUMP));
        if (at(TRY) || at(JUMP)) sfx.hop();
        if (at(JUMP + AIR / 2)) {
          S.eggHop(2.2);
          sfx.chime();
        }
        if (beatT > JUMP + AIR / 2) redden('egg');
      } else if (now === 'aim') {
        stand(girl, 1, beatT > 0.3 ? UP(girl) : null);
        if (at(1.0)) {
          S.eggHop(2.2);
          sfx.chime();
        }
        if (beatT > 1.0) redden('egg');
      } else if (now === 'joy') {
        // there it must go! Both glad
        hopped = null;
        const up = (beatT > 0.3 && beatT < 1.1) || (beatT > 1.3 && beatT < 2.1);
        stand(girl, 1, up ? 'up' : null);
        if (q) stand(q, -1, up ? 'up' : null);
        if (at(0.3) || at(1.3)) {
          girl.hopV = 1.9;
          if (q) q.hopV = 1.7;
          S.eggHop(2.2);
        }
        if (at(0.3)) (sfx.giggle || sfx.peep)();
        if (!stuck && beatT > 2.6) return finish(q);
      } else if (now === 'turn') {
        // a breath; then she looks along the way, at the bridge
        if (at(0)) before(0.13);
        stand(girl, beatT > 0.6 ? -1 : 1);
      } else if (now === 'cross') {
        const z = S.at([0, -2.5])[1],
          [x] = fingerOn('bridge', girl, AHEAD(girl), -1, z);
        // (at its near end, so that all of it stays in sight)
        if (walk(girl, [x + 0.12, z], 1.2)) over = true;
        if (over) stand(girl, -1);
      } else if (now === 'bridge' || now === 'pumpkin') {
        // her finger on the bridge, and it stays there while she thinks of what is on it
        stand(girl, -1, now === 'pumpkin' || beatT > 0.2 ? AHEAD(girl) : null);
        if (now === 'bridge') {
          if (at(0.6)) sfx.thud();
          if (beatT > 0.6) redden('bridge');
          if (at(1.5)) {
            girl.ownMood = true;
            girl.feel('sad');
          }
        } else {
          if (at(0)) {
            S.gear.sawPumpkin = true;
            mineOnly.show(LASTS.pumpkin - 0.6, girl, null, -1);
          }
          // (she up there sees it too, and is not glad any more)
          if (q && at(2.0)) q.feel('sad');
        }
      } else if (now === 'down') {
        // her sister hops down and comes to her
        const k = ease((beatT - 0.3) / 0.45),
          [fx, fz] = S.at([14.3, -2.1]);
        if (beatT >= 0.3 && !hopped) {
          hopped = [q.x, q.z];
          sfx.hop();
        }
        const b = walk(girl, S.at([13.0, -2.1]), 1.1);
        if (b) stand(girl, 1);
        if (beatT < 0.3) stand(q, -1);
        else if (k < 1) {
          stand(q, -1);
          q.x = hopped[0] + (fx - hopped[0]) * k;
          q.z = hopped[1] + (fz - hopped[1]) * k;
          q.floatY = STONE_UP * (1 - k) + 0.16 * Math.sin(Math.PI * k);
        } else {
          q.floatY = undefined;
          const a = walk(q, S.at([13.75, -2.1]), 1.1);
          if (a) stand(q, -1);
          over ||= a && b;
        }
        if (over) q.floatY = undefined;
      } else if (now === 'dots') {
        // what now? They do not know yet
        if (at(0)) {
          for (const f of [girl, q]) {
            if (!f) continue;
            f.walking = false;
            f.poseName = null;
            f.view = 'side';
            f.feel(null);
          }
          lookToy.walks = false;
          girl.face = q ? 1 : -1;
          if (q) q.face = -1;
          if (q || !S.gear.metWitch) {
            dotsHer.show(LASTS.dots - 0.4, girl, null, -1);
            if (q) dotsSis.show(LASTS.dots - 0.4, q, null, 1);
          } else return finish(q);
        }
      }
      if (over && S.playing() === lookToy) {
        beat++;
        beatT = 0;
        if (beat >= beats.length) finish(q);
      }
    };
    const finish = q => {
      settle();
      if (act === 'film') S.gear.sawMural = true;
      act = null;
      girl.poseName = null;
      S.save();
      S.stopPlay();
      if (q) {
        q.poseName = null;
        to('away');
      }
    };

    const openAll = () => {
      solve1();
      for (let i = 0; i < 3; i++) {
        opened[i] = true;
        walls[i][2] = 0;
      }
      sx = PX;
      sz = PZ;
      vx = vz = 0;
      onPlate = true;
      for (const d of discs) {
        while (!solved3(d)) d.r++;
        d.turning = 0;
        d.due = false;
        d.from = d.ends.findIndex(e => (e + d.r) % 4 === d.inn);
        d.rot = -d.r * (Math.PI / 2);
      }
      for (const q of CHAIN) q.f = 1;
      basinF = 1;
      drink = 1;
      drank = true;
    };
    return {
      start: [-13.6, 0.7],
      uni: [-12.7, 0.8],
      shadow: { follow: 20 },
      step({ dt, time, eve }) {
        if (!(dt > 0)) return;
        if (S.quest.stage !== 'zoek' && S.quest.stage !== 'dream') {
          nestEgg.g.visible = false;
          if (!opened[2]) openAll();
        }
        light.position.set(girl.x, 2.3, S.at([0, 0.6])[1]);
        light.intensity += (1.5 + (eve || 0) * 1.3 - light.intensity) * Math.min(1, dt * 4);
        // (none of them over the drawing while they look at it, part 5)
        flyK += ((act === 'film' || act === 'own' ? 0.001 : 1) - flyK) * Math.min(1, dt * 4);
        for (const b of bugs) {
          b.m.scale.setScalar(flyK);
          b.m.position.set(
            b.x + Math.sin(time * 0.5 + b.p) * 0.7,
            b.y + Math.sin(time * 0.8 + b.p * 2) * 0.25,
            b.z + Math.cos(time * 0.4 + b.p) * 0.5
          );
        }
        // 1
        if (picGlow > 0 && picGlow < 1) {
          picGlow = Math.min(1, picGlow + dt / 1.2);
          paintSlab();
        }
        // 2: the ball: shoved by her, rolling on, slowing, caught by the plate's hollow
        if (!onPlate) {
          const gx = girl.x - wx0,
            gz = girl.z - wz0,
            p = S.pushing(),
            CR = R + 0.3;
          let dx = sx - gx,
            dz = sz - gz,
            d = Math.hypot(dx, dz);
          const was = touching;
          touching = d < CR && !S.playing();
          if (touching) {
            if (d < 1e-3) {
              dx = 1;
              dz = 0;
              d = 1;
            }
            const nx = dx / d,
              nz = dz / d,
              into = Math.max(0, p[0] * nx + p[1] * nz),
              along = vx * nx + vz * nz,
              kick = 2.7 * into;
            // (out of her way, and at least as fast as she walks into it)
            sx = gx + nx * CR;
            sz = gz + nz * CR;
            if (along < kick) {
              vx += nx * (kick - along);
              vz += nz * (kick - along);
            } else if (along < 0) {
              vx -= nx * along * 1.6;
              vz -= nz * along * 1.6;
            }
            if (!was && kick > 0.5) sfx.thud();
          }
          // (it rolls and slows; the hollow pulls it in a little when it passes near)
          const k = Math.exp(-dt * 1.15),
            hx = PX - sx,
            hz = PZ - sz,
            hd = Math.hypot(hx, hz);
          if (hd < 0.9) {
            vx += hx * 4 * dt;
            vz += hz * 4 * dt;
          }
          vx *= k;
          vz *= k;
          const ox = sx,
            oz = sz;
          sx += vx * dt;
          sz += vz * dt;
          // (soft bounces off the room's sides; held back there, it holds her back too)
          let hit = false;
          if (sx < BX[0] || sx > BX[1]) {
            sx = Math.max(BX[0], Math.min(BX[1], sx));
            if (Math.abs(vx) > 0.4) hit = true;
            vx *= -0.45;
          }
          if (sz < BZ[0] || sz > BZ[1]) {
            sz = Math.max(BZ[0], Math.min(BZ[1], sz));
            if (Math.abs(vz) > 0.4) hit = true;
            vz *= -0.45;
          }
          if (hit) sfx.stone();
          if (Math.hypot(sx - gx, sz - gz) < CR - 0.02) {
            const e = Math.hypot(sx - gx, sz - gz) || 1;
            girl.x = wx0 + sx - ((sx - gx) / e) * CR;
            girl.z = wz0 + sz - ((sz - gz) / e) * CR;
          }
          const moved = Math.hypot(sx - ox, sz - oz);
          rolled += moved;
          spin -= (sx - ox - 0.4 * (sz - oz) * Math.sign(vx || 1)) / R;
          if (hd < 0.3) {
            onPlate = true;
            vx = vz = 0;
            sfx.stone();
            sfx.note(NOTES[2]);
            unlock(1);
          }
        } else {
          // (in the hollow: it settles in its middle)
          sx += (PX - sx) * Math.min(1, dt * 6);
          sz += (PZ - sz) * Math.min(1, dt * 6);
        }
        stone.position.set(
          sx,
          R + Math.max(0, Math.min(1, (0.72 - Math.hypot(sx - PX, sz - PZ)) / 0.32)) * (0.08 + plate.position.y),
          sz
        );
        ball.rotation.z = spin;
        plate.position.y += ((onPlate ? -0.03 : 0) - plate.position.y) * Math.min(1, dt * 8);
        // 3: the wheels turn their matching stones; the water runs along the way as far as it is joined up, and drains back where it is not
        for (const d of discs) {
          if (d.wait > 0) d.wait -= dt;
          if (d.due && d.wait <= 0 && CHAIN.slice(2 * d.i + 1).every(q => q.f === 0)) {
            d.due = false;
            d.r++;
            d.turning = TURN;
          }
          if (d.turning > 0) {
            d.turning -= dt;
            // (she heaves it round: a lean into it and back)
            if (turningOne === d && !girl.walking) girl.lean = girl.face * 0.16 * Math.sin(Math.PI * Math.max(0, d.turning / TURN));
            if (d.turning <= 0) {
              d.turning = 0;
              girl.lean = 0;
              sfx.thud();
              girl.poseName = null;
              if (turningOne === d) turningOne = null;
            }
          }
          const goal = -d.r * (Math.PI / 2);
          d.rot += (goal - d.rot) * Math.min(1, dt * (d.turning > 0 ? 6 : 14));
          d.g.rotation.y = d.rot;
          d.wheel.rotation.z = d.rot;
        }
        {
          // how far the water may go (an index in CHAIN), and the stone it stops at. Nothing leaks: where the bits do not
          // join up it simply ends at the edge (Oscar, 2026-12-22: "maybe have no water leaks at all")
          let may = CHAIN.length - 1,
            stop = null;
          for (let k = 1; k < CHAIN.length; k += 2) {
            const d = CHAIN[k];
            if (d.due || d.turning > 0 || !opens(d).includes(d.inn)) {
              may = k - 1;
              stop = d;
              break;
            }
            if (d.f === 0) d.from = d.ends.findIndex(e => (e + d.r) % 4 === d.inn);
            if (!opens(d).includes(d.out)) {
              may = k;
              stop = d;
              break;
            }
          }
          const v = 1.1;
          CHAIN.forEach((q, k) => {
            const before = k === 0 ? 1 : CHAIN[k - 1].f;
            if (k <= may && before >= 1) q.f = Math.min(1, q.f + (dt * v) / q.len);
            // (it runs back from its far end, one bit after the other)
            else if (k === CHAIN.length - 1 || CHAIN[k + 1].f === 0) q.f = Math.max(0, q.f - (dt * 12) / q.len);
            if (q.g) {
              // (a stone: the water on its bit, from the side it comes in by)
              q.water.forEach((w, j) => w.geometry.setDrawRange(0, j === q.from ? Math.floor(q.f * w.N) * 6 : 0));
            } else q.water[0].geometry.setDrawRange(0, Math.floor(q.f * q.water[0].N) * 6);
          });
          const front = CHAIN[may],
            waiting = stop && front.f >= 1;
          // (the wheel it waits at pulses a little, and goes on doing so now and then: this one)
          for (const d of discs) {
            d.wob = stop === d && waiting && !d.due && d.turning <= 0 ? d.wob + dt : 0;
            const w = d.wob % 3.2;
            d.wheel.scale.setScalar(1 + (w > 0.4 && w < 1.2 ? Math.sin(((w - 0.4) * Math.PI) / 0.8) * 0.08 : 0));
          }
          const last = CHAIN[CHAIN.length - 1];
          basinF = Math.max(0, Math.min(1, basinF + (last.f >= 1 ? dt * 1.5 : -dt * 2)));
          soilMat.color.lerpColors(SOIL[0], SOIL[1], basinF);
          ripples.forEach((m, i) => {
            const k = (time * 0.8 + i * 0.5) % 1;
            m.visible = basinF > 0 && !drank;
            m.scale.setScalar(0.12 + k * 0.4);
            m.material.opacity = (1 - k) * 0.85 * basinF;
          });
          SEGS.forEach((q, k) => {
            const m = flecks[k];
            m.visible = q.f >= 1;
            if (!m.visible) return;
            const u = ((time * 0.8) / q.len + k * 0.37) % 1,
              p = q.c.getPointAt(u),
              t = q.c.getTangentAt(u);
            m.position.set(p.x, 0.068, p.z);
            m.rotation.z = Math.atan2(-t.z, t.x);
          });
        }
        // the bud drinks: it stands up, its colour comes back, three rising notes, and it opens
        if (basinF >= 1 && !drank) {
          const d0 = drink;
          drink = Math.min(1, drink + dt / 2.6);
          for (let k = 0; k < 3; k++) if (d0 < (k + 1) / 3.4 && drink >= (k + 1) / 3.4) sfx.note(NOTES[k]);
          if (d0 === 0) sfx.splash();
          if (drink >= 1) {
            drank = true;
            S.confetti(...at(GX[2] - 0.3, 2.2, 0), ['#f4a6c4', '#f8c6d8', '#fbf5ea'], 14, S.starGeo, 2);
            unlock(2);
          }
        }
        {
          const e = drink * drink * (3 - 2 * drink);
          for (const pt of petals) {
            pt.mat.color.lerpColors(pt.dry, pt.wet, e);
          }
          top.rotation.z = 1.35 * (1 - e) + Math.sin(time * 1.3) * 0.03;
          head.rotation.z = 0.5 * (1 - e); // hanging its head to the left, then up
          for (const lf of leaves) lf.hold.rotation.z = lf.s * (-0.75 * (1 - e) + 0.25 * e);
          const o = Math.max(0, (drink - 0.55) / 0.45),
            oe = o * o * (3 - 2 * o);
          fMat.color.lerpColors(FDRY[0], FWET[0], e);
          fMat2.color.lerpColors(FDRY[1], FWET[1], e);
          for (const fp of fpetals) fp.h.rotation.z = fp.closed + (fp.open - fp.closed) * oe;
          heart.scale.setScalar(Math.max(0.01, oe));
        }
        // the gates, and the light in each open gap; the daylight at the way out breathes
        const isOpen = i => opened[i] && !(i === 2 && shut);
        for (let i = 0; i < 3; i++) {
          open[i] += ((isOpen(i) ? 1 : 0) - open[i]) * Math.min(1, dt * 3.5);
          gateGlow[i].material.opacity = open[i] * (0.24 + 0.07 * Math.sin(time * 1.6 + i));
          gateGlow[i].hit.position.y = isOpen(i) ? 1.2 : -50;
        }
        for (const q of shrooms) {
          if (q.t > 1.6) continue;
          q.t += dt;
          const u = Math.max(0, 1 - q.t / 1.6);
          q.m.material.emissiveIntensity = 0.7 + u * (1.4 + 1.4 * Math.cos(q.t * 16));
          const k = 1 + u * 0.3 * Math.sin(q.t * 18);
          q.m.scale.set(2 - k, k, 1);
        }
        // (the two petals, open, are walls: she could walk through them up and down the screen. Oscar, 2026-12-22)
        if (
          isOpen(2) &&
          petalWalls[0][0] > 100 &&
          !(Math.abs(girl.x - at(7.5, 0, 0)[0]) < 1.1 && Math.abs(Math.abs(girl.z - at(0, 0, 0)[2]) - 1.2) < 0.45)
        )
          for (const w of petalWalls) w[0] = at(7.53, 0, 0)[0];
        if (!isOpen(2)) for (const w of petalWalls) w[0] = 999;
        daylight.material[0].opacity = 0.62 + 0.12 * Math.sin(time * 1.2);
        vines.position.y = open[0] * 2.3;
        door.position.y = -open[1] * 2.6;
        for (const { hold, s } of petals) hold.rotation.y = s * open[2] * 1.45;
        // the egg glows a little in its nest
        glowT += dt;
        stepMural(dt);
      },
      toys: {
        hol: {
          openGate: openAll,
          unlock: i => unlock(i),
          state: () => ({
            picture: [...picState.placed],
            picOpen,
            stone: [sx, sz],
            speed: Math.hypot(vx, vz),
            plate: [PX, PZ],
            onPlate,
            water: CHAIN.map(q => +q.f.toFixed(2)),
            turned: discs.map(d => d.r % 4),
            right: discs.map(solved3),
            drink,
            opened: [...opened],
            egg: nestEgg.g.visible,
            mural: act,
            muralT: actT,
            beat: act === 'film' || act === 'own' ? beats[beat] : null,
            red: { ...lit },
            zusAt: S.zus() && S.zus().out ? [S.zus().x - wx0, S.zus().z - wz0] : null,
            wonders: dotsHer.on(),
            taking,
            shut,
            held
          })
        }
      },
      // one shot per room: the camera stays on the room she is in, so the next one is not seen until she goes through its gate
      shots: [
        ...[-12.3, -4.1, 4.1, 12.3].map((cx, i) => ({
          name: 'kamer' + (i + 1),
          zone: [cx - 4.1, -D, cx + 4.1, D],
          pad: 0.5,
          ax: cx,
          az: i === 2 ? 0 : 0.2,
          ...(i === 2 ? { side: 1.8 } : {}),
          fx: i === 2 ? 0 : 0.18,
          fz: i === 2 ? 0 : 0.5,
          lag: 1,
          span: i === 2 ? 8.5 : 8.4,
          tall: 6.2,
          // (the last room: a little higher, for the drawing on its wall)
          ...(i === 3 ? { ly: 0.6 } : {}),
          rise: i === 2 ? 0.55 : 0.42,
          riseTall: 0.55
        })),
        { name: 'hol', span: 8.4, tall: 6.2, rise: 0.42, riseTall: 0.55 }
      ],
      spots: {
        uit: [wallX(GAP), 0.6, GAP],
        ...Object.fromEntries(GX.map((x, i) => ['poort' + i, [x, 0.8, 0]])),
        steen: [PDX, 0.6, PDZ + 0.26],
        ...Object.fromEntries(DISCS.map((q, i) => ['schijf' + i, discs[i].wheel.position.toArray()])),
        nest: [NX, 0.4, NZ],
        muurtekening: [MU[0] + 0.3, 1.0, MU[1]]
      },
      places: {
        start: [-13.6, 0.7],
        one: [-11.4, 0.4],
        two: [-4.6, 1.0],
        three: [4.4, 1.0],
        nest: [11.6, 0.4],
        stone: [-5.6, 1.5]
      }
    };
  }
};
