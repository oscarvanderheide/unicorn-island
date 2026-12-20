// The egg's cave: in through the dark mouth in the forest's rock (S.door). A room of its own far beside the world.
// Not scary (Oscar): warm sand-coloured stone, moss, glowing mushrooms, fireflies, a soft amber light that goes with her.
// Four rooms in a row, left to right, each a room of its own behind tall rock walls (Oscar: "the rooms are too small. i
// should not see the next room when in the previous room"): the camera shows only the room she is in, and the gate in
// the wall is the only way on. Three things to work out; nothing can go wrong and nothing is timed:
//   1. three big mushrooms: a tap lights one (it sings); all three alight, and the curtain of vines lifts
//   2. a round stone: walk into it and it rolls the way she walks (Oscar: not in a straight line from the goal), and the
//      golden plate lies across the room, off its line; rolled onto the plate, the stone door sinks away. It always stops
//      a little short of the walls, so she can always get behind it
//   3. water for the bud (Oscar picked it: the sunbeam on a crystal was too hard to understand). The way on is a big flower
//      bud, pale and drooping. Water trickles out of the back wall and runs along a groove in the floor towards it, but
//      three stones lie in the groove and it stops and pools at each. A tap on a stone: she lifts it out and puts it
//      aside, and the water runs on to the next (any order). At the bud it drinks: it stands up, its colour comes back,
//      and it opens
//   4. the nest, and in it the egg. A tap: she takes it, holds it up, and from then on it hops along behind her
import { THREE, paper, slab, card, blob, circlePts, facet, edgeMat, whiteEdge, PAPER, paperBump } from './kit.js';
import { cutout, E, piece, ink } from './cut.js';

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
import { EGG } from './quest.js';
import { gift } from './gear.js';
import { nestModel } from './hatch.js';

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
    root.add(slab(FLOOR, 0, 0.14, P('floor'), P('floor2')));
    for (const [x, z, rx, rz, c] of [
      [-13.6, -1.9, 1.5, 0.7, 'moss'],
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
    for (const s of [-1, 1]) {
      const m = card(wavy(D + 1.6, 2.4, 5 + s, 0.2), 0.1, P('rock'), edgeMat);
      m.rotation.y = s * (Math.PI / 2 - 0.3);
      m.position.set(s * (W / 2 + 0.5), 0, -0.1);
      root.add(m);
    }
    S.floor(
      0,
      FLOOR.map(([x, z]) => [x * 0.975, z * 0.93])
    );
    root.add(slab(rect(-14.9, D / 2 - 0.95, -13.5, D / 2 - 0.45), 0.02, 0.02, P('moss2'), whiteEdge)); // the mat of moss at the way out
    // The way out (Oscar, 2026-12-20: "changing rooms and walking out of the cave is kinda tricky for my kids on phone"):
    // daylight falls in on the moss mat from the mouth behind the camera, a pool of it that breathes, and a tap anywhere on
    // it or near it takes her out. Its door is as big as the pool: the old one was a strip at the floor's very edge that a
    // walk often stopped short of
    S.door('eihol', [-15.6, D / 2 - 1.4, -12.3, D / 2 + 0.3], [-14.2, D / 2 - 2.05], [0, 1], true);
    // (its middle a little to the right of the mat, clear of the camera's button in the picture's corner)
    const OUT = [-13.7, D / 2 - 1.0];
    const daylight = new THREE.Mesh(
      new THREE.CircleGeometry(1, 32),
      new THREE.MeshBasicMaterial({ color: '#fff1c4', transparent: true, opacity: 0.5, depthWrite: false })
    );
    daylight.rotation.x = -Math.PI / 2;
    daylight.scale.set(1.35, 0.7, 1);
    daylight.position.set(OUT[0], 0.03, OUT[1]);
    daylight.userData.live = true;
    root.add(daylight);
    // (flat on the floor: a finger on the light; standing up, it caught taps meant for the mushrooms behind it)
    const outTap = new THREE.Mesh(new THREE.BoxGeometry(3, 0.12, 1.8), new THREE.MeshBasicMaterial({ visible: false }));
    outTap.position.set(OUT[0], 0.06, OUT[1] + 0.1);
    root.add(outTap);
    S.tap(outTap, () => S.walkThen(...S.at([OUT[0], OUT[1] + 0.35]), () => {}, 0.5), 'holuit');

    /* ---------------- little glowing mushrooms and fireflies: the cave's own light ---------------- */
    // (paper cards that glow; each colour's drawing is cut once)
    for (const [x, z, r, c] of [
      [-15.2, -2.3, 0.1, '#bfe9c9'],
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
      root.add(m);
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
    const FL = [5.7, 1.85],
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

    /* ---------------- 1: the three mushrooms ---------------- */
    const shrooms = [
      [-13.0, -1.6, 0.36, '#f4a6c4'],
      [-11.2, -2.2, 0.44, '#f6e3a0'],
      [-9.6, -0.6, 0.32, '#bfe9c9']
    ].map(([x, z, r, c], i) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.userData.live = true;
      root.add(g);
      // a paper card, lit by its own material when tapped
      const card1 = shroomCard(c, r * 2.6, 0.05),
        mat = card1.material;
      g.add(card1);
      S.solid({ x, z, r: r * 0.5 });
      const q = { g, mat, lit: false, squash: 0, t: 0 };
      S.tap(g, () => {
        q.squash = 1;
        q.t = 0;
        sfx.note(NOTES[i]);
        if (!q.lit) {
          q.lit = true;
          S.confetti(...at(x, r * 2, z), [c, '#fbf7ee'], 8, S.starGeo, 1.8);
          if (shrooms.every(o => o.lit)) unlock(0);
        }
      });
      return q;
    });

    /* ---------------- 2: the stone in its groove, and the plate ---------------- */
    const R = 0.4,
      PX = -2.4,
      PZ = -1.5,
      BX = [-7.0, -1.2],
      BZ = [-D / 2 + 1.25, D / 2 - 1.25]; // the plate; how far the stone can roll (a little short of every wall)
    const plate = new THREE.Group();
    plate.position.set(PX, 0, PZ);
    plate.userData.live = true;
    root.add(plate);
    {
      // (flat sheets of card: gold, a round of stone in it)
      const p = slab(circlePts(0.5, 433, 28), 0.075, 0.06, P('gold'), P('gold'));
      delete p.userData.slab;
      plate.add(p);
      const q = slab(circlePts(0.36, 434, 24), 0.08, 0.07, P('stone'), P('stone2'));
      delete q.userData.slab;
      plate.add(q);
      S.glue(plate);
    }
    const stone = new THREE.Group();
    stone.userData.live = true;
    root.add(stone);
    {
      const b = new THREE.Mesh(new THREE.SphereGeometry(R, 14, 10), P('stone'));
      b.castShadow = true;
      stone.add(b);
      for (const [a, e] of [
        [0.6, 1.0],
        [2.6, 1.8],
        [4.4, 0.8]
      ]) {
        const d = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), P('moss'));
        d.scale.z = 0.3;
        d.position.set(Math.cos(a) * Math.sin(e) * R, Math.cos(e) * R, Math.sin(a) * Math.sin(e) * R);
        d.lookAt(0, 0, 0);
        stone.add(d);
      }
      S.glue(stone);
    }
    let sx = -5.6,
      sz = 1.5,
      rolled = 0,
      onPlate = false,
      rx = 0,
      rzz = 0;
    const sWall = S.wall(sx, sz, R, R),
      [wx0, wz0] = S.at([0, 0]);

    /* ---------------- 3: water for the bud ---------------- */
    // the groove: from the spring at the back wall, across the room,
    // to a little basin at the flower's foot
    const WAY = new THREE.CatmullRomCurve3(
      [
        [1.2, -2.5],
        [1.45, -1.75],
        [2.2, -1.05],
        [3.2, -0.55],
        [4.0, 0.25],
        [4.8, 1.15],
        [5.6, 1.8]
      ].map(([x, z]) => new THREE.Vector3(x, 0, z))
    );
    const WL = WAY.getLength(),
      WN = 120,
      BASIN = [5.7, 1.85];
    const ribbon = (w, y, mat) => {
      const pos = [],
        idx = [];
      for (let i = 0; i <= WN; i++) {
        const u = i / WN,
          p = WAY.getPointAt(u),
          t = WAY.getTangentAt(u),
          l = Math.hypot(t.x, t.z) || 1,
          nx = ((-t.z / l) * w) / 2,
          nz = ((t.x / l) * w) / 2;
        pos.push(p.x + nx, y, p.z + nz, p.x - nx, y, p.z - nz);
        if (i < WN) idx.push(2 * i, 2 * i + 2, 2 * i + 1, 2 * i + 1, 2 * i + 2, 2 * i + 3);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, mat);
      m.receiveShadow = true;
      root.add(m);
      return m;
    };
    ribbon(0.4, 0.012, P('floor2')); // the groove, dug a little darker
    const waterMat = new THREE.MeshStandardMaterial({
      color: '#8fc3e0',
      emissive: '#6fa8cc',
      emissiveIntensity: 0.35,
      roughness: 0.35
    });
    const water = ribbon(0.24, 0.024, waterMat);
    water.userData.live = true;
    water.geometry.setDrawRange(0, 0);
    // the spring: a lip of stone in the back wall, a thin fall of water, a little pool at its foot
    {
      const lip = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.1, 0.22), P('stone'));
      lip.position.set(1.2, 1.05, -D / 2 + 0.1);
      lip.castShadow = true;
      root.add(lip);
      const fall = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 1.02), waterMat);
      fall.position.set(1.2, 0.52, -D / 2 + 0.16);
      root.add(fall);
      root.add(slab(blob(1.2, -2.5, 0.34, 0.2, 977, 18, 0.08), 0.015, 0.015, waterMat, whiteEdge));
    }
    // the basin at the bud's foot: fills when the water gets there
    const basin = new THREE.Group();
    basin.position.set(BASIN[0], 0, BASIN[1]);
    basin.userData.live = true;
    root.add(basin);
    root.add(slab(blob(BASIN[0], BASIN[1], 0.55, 0.42, 978, 20, 0.06), 0.012, 0.012, P('floor2'), P('floor2')));
    basin.add(slab(blob(0, 0, 0.48, 0.35, 979, 20, 0.06), 0.026, 0.01, waterMat, whiteEdge));
    basin.scale.setScalar(0.01);
    // little white flecks that ride the water, so it is seen to run
    const flecks = [...Array(7)].map(() => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.035, 6), new THREE.MeshBasicMaterial({ color: '#f4fbff' }));
      m.rotation.x = -Math.PI / 2;
      m.scale.set(1.8, 1, 1);
      m.userData.live = true;
      m.visible = false;
      root.add(m);
      return m;
    });
    // where it waits behind a stone, it pools
    const pool = new THREE.Group();
    pool.userData.live = true;
    root.add(pool);
    pool.add(slab(blob(0, 0, 0.3, 0.22, 980, 16, 0.08), 0.026, 0.01, waterMat, whiteEdge));
    pool.scale.setScalar(0.01);
    // the three stones in the groove
    const SR = 0.27,
      stones = [0.3, 0.55, 0.8].map((u, i) => {
        const p = WAY.getPointAt(u),
          t = WAY.getTangentAt(u),
          l = Math.hypot(t.x, t.z),
          nx = -t.z / l,
          nz = t.x / l,
          back = Math.abs(p.z - nz * 0.8) < Math.abs(p.z + nz * 0.8) ? -1 : 1; // put aside: off the groove, on the side away from the walls
        const g = new THREE.Group();
        g.position.set(p.x, SR * 0.62, p.z);
        g.userData.live = true;
        root.add(g);
        // (a boulder of folded card: twenty flat faces)
        const b = new THREE.Mesh(facet(new THREE.IcosahedronGeometry(SR, 0)), P(i % 2 ? 'stone2' : 'stone'));
        b.scale.set(1.15, 0.7, 1);
        b.rotation.y = i * 1.3;
        b.castShadow = true;
        g.add(b);
        const d = new THREE.Mesh(new THREE.CircleGeometry(0.1, 6), P('moss'));
        d.rotation.x = -Math.PI / 2;
        d.position.set(0.04, SR * 0.6, 0.03);
        g.add(d);
        const q = {
          g,
          u,
          at: [p.x, p.z],
          to: [p.x + nx * 0.8 * back, p.z + nz * 0.8 * back],
          t: -1,
          out: false,
          wob: 0,
          wall: S.wall(p.x, p.z, SR * 0.8, SR * 0.8)
        };
        S.tap(g, () => lift(q), 'kei' + i);
        return q;
      });
    let reach = 0,
      drink = 0,
      lifting = null,
      drank = false;
    // (a tap on another stone while she is still on her way changes her mind; one she cannot get to is let go after a while)
    const lift = q => {
      if (q.out || (lifting && lifting.t >= 0) || S.playing()) return;
      lifting = q;
      q.wait = 6;
      S.walkBeside(
        ...S.at(q.at),
        () => {
          if (lifting !== q) return;
          girl.poseName = 'hold';
          q.t = 0;
          sfx.hop();
        },
        0.55
      );
    };
    const blocker = () => stones.find(q => !q.out);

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
      glowT = 0;
    nestEgg.act = tick => {
      nestEgg.setFrame(0);
      nestEgg.tilt = Math.sin(tick * 0.5) * 0.05;
    };
    nestEgg.onTap = () => {
      if (S.playing() || taking || S.quest.stage !== 'zoek') return;
      taking = true;
      S.walkThen(
        nwx - 1.0,
        nwz + 0.35,
        () => {
          nestEgg.g.visible = false;
          present([nwx, 0.5, nwz], () => {
            S.findEgg(nwx - 0.2, nwz + 0.5);
            taking = false;
          });
        },
        1.3
      );
    };

    const openAll = () => {
      for (const q of shrooms) q.lit = true;
      for (let i = 0; i < 3; i++) {
        opened[i] = true;
        walls[i][2] = 0;
      }
      sx = PX;
      sz = PZ;
      onPlate = true;
      lifting = null;
      for (const q of stones) {
        q.out = true;
        q.g.position.set(q.to[0], SR * 0.62, q.to[1]);
        q.g.rotation.y = q.u * 9 + 2.4;
        const [wx, wz] = S.at(q.to);
        q.wall[0] = wx;
        q.wall[1] = wz;
      }
      reach = WL;
      drink = 1;
      drank = true;
    };
    return {
      start: [-14.2, D / 2 - 1.5],
      uni: [-13.4, D / 2 - 1.4],
      shadow: { follow: 20 },
      step({ dt, time, eve }) {
        if (!(dt > 0)) return;
        if (S.quest.stage !== 'zoek' && S.quest.stage !== 'dream') {
          nestEgg.g.visible = false;
          if (!opened[2]) openAll();
        }
        light.position.set(girl.x, 2.3, S.at([0, 0.6])[1]);
        light.intensity += (1.5 + (eve || 0) * 1.3 - light.intensity) * Math.min(1, dt * 4);
        for (const b of bugs)
          b.m.position.set(
            b.x + Math.sin(time * 0.5 + b.p) * 0.7,
            b.y + Math.sin(time * 0.8 + b.p * 2) * 0.25,
            b.z + Math.cos(time * 0.4 + b.p) * 0.5
          );
        // 1
        for (const q of shrooms) {
          q.mat.emissiveIntensity += ((q.lit ? 0.95 : 0.05) - q.mat.emissiveIntensity) * Math.min(1, dt * 5);
          if (q.squash > 0.01) {
            q.t += dt;
            q.squash *= Math.exp(-dt * 5);
            const k = Math.sin(q.t * 20) * q.squash;
            q.g.scale.set(1 + k * 0.12, 1 - k * 0.2, 1 + k * 0.12);
          } else q.g.scale.set(1, 1, 1);
        }
        // 2: she walks into the stone and it rolls the way she walks (along the bigger of her two directions); onto the plate
        if (!onPlate && !S.playing()) {
          const p = S.pushing(),
            dx = sx - (girl.x - wx0),
            dz = sz - (girl.z - wz0),
            d = Math.hypot(dx, dz);
          if (d < R + 0.55 && Math.hypot(p[0], p[1]) > 0.5 && (p[0] * dx + p[1] * dz) / d > 0.6) {
            const ax = Math.abs(p[0]) >= Math.abs(p[1]),
              step = 1.25 * dt,
              nx = ax ? Math.max(BX[0], Math.min(BX[1], sx + Math.sign(p[0]) * step)) : sx,
              nz = ax ? sz : Math.max(BZ[0], Math.min(BZ[1], sz + Math.sign(p[1]) * step));
            const moved = Math.abs(nx - sx) + Math.abs(nz - sz);
            rolled += moved;
            if (Math.floor(rolled / 0.6) !== Math.floor((rolled - moved) / 0.6)) sfx.thud();
            rx += (nz - sz) / R;
            rzz -= (nx - sx) / R;
            sx = nx;
            sz = nz;
            if (Math.hypot(sx - PX, sz - PZ) < 0.3) {
              sx = PX;
              sz = PZ;
              onPlate = true;
              sfx.click();
              unlock(1);
            }
          }
        }
        sWall[0] = wx0 + sx;
        sWall[1] = wz0 + sz;
        stone.position.set(sx, R + (onPlate ? -0.02 : 0), sz);
        stone.rotation.set(rx, 0, rzz);
        plate.position.y += ((onPlate ? -0.03 : 0) - plate.position.y) * Math.min(1, dt * 8);
        // 3: the stone she lifts: up into her hands, then over to the side of the groove with a thud
        if (lifting && lifting.t < 0 && (lifting.wait -= dt) < 0) lifting = null;
        if (lifting && lifting.t >= 0) {
          const q = lifting;
          q.t += dt;
          const [x0, z0] = q.at,
            [x1, z1] = q.to;
          if (q.t < 0.35) {
            const e = q.t / 0.35;
            q.g.position.set(x0, SR * 0.62 + e * 0.42, z0);
          } else {
            const e = Math.min(1, (q.t - 0.35) / 0.5),
              k = e * e * (3 - 2 * e);
            q.g.position.set(
              x0 + (x1 - x0) * k,
              SR * 0.62 + 0.42 * (1 - k) + Math.sin(e * Math.PI) * 0.35,
              z0 + (z1 - z0) * k
            );
            q.g.rotation.y = q.u * 9 + k * 2.4;
            if (e >= 1) {
              q.out = true;
              lifting = null;
              girl.poseName = null;
              const [wx, wz] = S.at(q.to);
              q.wall[0] = wx;
              q.wall[1] = wz;
              sfx.thud();
              S.confetti(...at(x1, 0.1, z1), ['#d8c9a8', '#efe6d4'], 6, undefined, 1.2);
              if (!blocker() || blocker().u > q.u) sfx.splash();
            }
          }
        }
        // the water runs along the groove up to the first stone still in it, and pools there; past the last, into the basin
        {
          const b = blocker(),
            limit = b ? b.u * WL - SR - 0.08 : WL;
          reach = Math.min(limit, reach + dt * 0.95);
          water.geometry.setDrawRange(0, Math.floor((Math.max(0, reach) / WL) * WN) * 6);
          const waiting = b && reach >= limit - 0.01,
            pp = WAY.getPointAt(Math.max(0, reach) / WL);
          pool.position.set(pp.x, 0, pp.z);
          pool.scale.setScalar(
            Math.max(0.01, pool.scale.x + ((waiting ? 1 : 0) - pool.scale.x) * Math.min(1, dt * (waiting ? 1.2 : 4)))
          );
          for (const q of stones) {
            q.wob = q === b && waiting && !q.out && q !== lifting ? q.wob + dt : 0;
            if (!q.out && q.t < 0) q.g.rotation.z = Math.sin(q.wob * 7) * 0.06 * Math.min(1, q.wob);
          } // the stone it waits at jiggles a little
          flecks.forEach((m, k) => {
            m.visible = reach > 0.4;
            if (!m.visible) return;
            const s = (time * 0.8 + (k * WL) / flecks.length) % reach,
              p = WAY.getPointAt(s / WL),
              t = WAY.getTangentAt(s / WL);
            m.position.set(p.x, 0.03, p.z);
            m.rotation.z = Math.atan2(-t.z, t.x);
          });
          basin.scale.setScalar(
            Math.max(0.01, basin.scale.x + ((reach >= WL - 0.01 ? 1 : 0) - basin.scale.x) * Math.min(1, dt * 1.5))
          );
        }
        // the bud drinks: it stands up, its colour comes back, three rising notes, and it opens
        if (reach >= WL - 0.01 && !drank) {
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
        for (let i = 0; i < 3; i++) {
          open[i] += ((opened[i] ? 1 : 0) - open[i]) * Math.min(1, dt * 3.5);
          gateGlow[i].material.opacity = open[i] * (0.24 + 0.07 * Math.sin(time * 1.6 + i));
          gateGlow[i].hit.position.y = opened[i] ? 1.2 : -50;
        }
        daylight.material.opacity = 0.4 + 0.1 * Math.sin(time * 1.2);
        vines.position.y = open[0] * 2.3;
        door.position.y = -open[1] * 2.6;
        for (const { hold, s } of petals) hold.rotation.y = s * open[2] * 1.45;
        // the egg glows a little in its nest
        glowT += dt;
      },
      toys: {
        hol: {
          openGate: openAll,
          state: () => ({
            lit: shrooms.map(q => q.lit),
            stone: [sx, sz],
            plate: [PX, PZ],
            onPlate,
            water: reach / WL,
            stones: stones.map(q => q.out),
            drink,
            opened: [...opened],
            egg: nestEgg.g.visible,
            taking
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
          az: 0.2,
          fx: 0.18,
          fz: 0.5,
          lag: 1,
          span: 8.4,
          tall: 6.2,
          rise: 0.42,
          riseTall: 0.55
        })),
        { name: 'hol', span: 8.4, tall: 6.2, rise: 0.42, riseTall: 0.55 }
      ],
      spots: {
        uit: [OUT[0], 0.3, OUT[1]],
        ...Object.fromEntries(GX.map((x, i) => ['poort' + i, [x, 0.8, 0]])),
        zwam0: [-13.0, 0.5, -1.6],
        zwam1: [-11.2, 0.62, -2.2],
        zwam2: [-9.6, 0.45, -0.6],
        ...Object.fromEntries(stones.map((q, i) => ['kei' + i, [q.at[0], 0.3, q.at[1]]])),
        nest: [NX, 0.4, NZ]
      },
      places: {
        start: [-14.2, D / 2 - 1.5],
        one: [-11.4, 0.4],
        two: [-4.6, 1.0],
        three: [4.4, 1.0],
        nest: [11.6, 0.4],
        stone: [-5.6, 1.5]
      }
    };
  }
};
