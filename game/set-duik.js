// Under the bathing bay, seen from the side (Oscar, 2026-11-29: "when diving with the snorkle do we get a sideview or someting?").
// With the flippers and the snorkel from the beach's treasure she swims onto the ring of bubbles out in the bay, and
// she is down here: a cut-paper sea seen from the side, layer behind layer, the bay's line of floats far back at the surface
// with their ropes down to stones in the sand, light coming down from the surface. (It was under the pier; the pier moved
// west of the bay on 2026-11-30 and is nowhere near the ring any more.) The boat's oar lies on the bottom (the story: the boat has none, so it cannot go).
//   swimming     the stick, the arrows, or a finger beside her: she swims that way, up and down too, lying along the water
//                with her mask on; her baby unicorn paddles after her. Up at the surface, pushing up: back to the beach
//   the oyster   large, fast asleep on the bottom, blowing a bubble with every snore. A tap (on it, or on the crab on its lid):
//                its eyes go wide, its lid rises like a mouth, pink inside, and there lies the oar. It stays open until she has the oar.
//                On a later dive a tap opens it on its pearl (a coin, once), and it shuts again with one big bubble
//   the crab     naps on the oyster's lid; as that goes up it slides down it, off its end, and digs in
//   the ray      lies flat in the sand; a tap and it lifts off in a puff of sand and glides away
//   the oar      a tap on it, or on the open oyster: she swims down to its handle, closes her hand round it and draws it out, blade up,
//                all in one go, and the boat can go. It is one and the same oar all the time: the inside of the oyster is deep and cool, so
//                that the warm wood shows on it by itself
//   the eels     five garden eels stand in the sand like candles and stare at her, wherever she goes. A tap, or swimming by
//                close: down they shoot, and come back up: first only the smallest, to look; the next time the tall one
//                comes up tail first, and they all look at it; then it goes on and on, right up to the surface
//   the child    in her swimming ring, seen from below: two legs that paddle. A tap tickles them; the next, and she looks
//                under water, upside down, with her cheeks full of air
//   for fun      a school of fish (a tap: they dart apart, and come together again), seaweed that sways harder at a tap
import { THREE, paper, card, edgeMat } from './kit.js';
import { E, C, U, P, piece, ink, eye } from './cut.js';
import { ANIMALS2 } from './animals2.js';
import { kidPoints } from './kids.js';

const SURF = 3.6,
  X0 = -6.6,
  X1 = 6.6,
  SPEED = 1.9;
const SHOT = {
  name: 'duik',
  span: 12.5,
  tall: 8,
  rise: 0.03,
  riseTall: 0.05,
  ly: 1.75,
  dof: 0.25,
  range: 5,
  fx: 1,
  fz: 1,
  lag: 1,
  min: 6
};

/* ---------------- the cards of the sea ---------------- */
const fishSpec = (body, fin) => ({
  w: 120,
  h: 70,
  frames: 1,
  size: 0.28,
  draw(g) {
    piece(
      g,
      fin,
      P([
        [30, 35],
        [6, 14],
        [12, 35],
        [6, 56]
      ])
    );
    piece(g, body, E(66, 35, 42, 22));
    piece(
      g,
      fin,
      P([
        [60, 14],
        [78, 4],
        [84, 16]
      ]),
      0.5
    );
    ink(g, 'rgba(255,255,255,.45)', E(74, 28, 18, 7));
    eye(g, 92, 30, 4.2);
  }
});
const FISH = [fishSpec('#f2b56b', '#e98f6a'), fishSpec('#f2d86b', '#e9b84a'), fishSpec('#9ed9cf', '#6fb8b0')];
/** the ray, lying flat in the sand: a low hump with two eyes on its top and a long thin tail; 1: its wings up, gliding */
const ROG = {
  w: 240,
  h: 110,
  frames: 2,
  size: 0.62,
  draw(g, f) {
    const c = '#cdb48a',
      c2 = '#b89a6a';
    piece(g, c2, C(26, 88, 6, 70, 3, 2));
    if (f === 1)
      piece(
        g,
        c,
        U(
          E(120, 70, 92, 22),
          P([
            [40, 66],
            [92, 18],
            [150, 18],
            [204, 66],
            [150, 72],
            [92, 72]
          ])
        )
      );
    else piece(g, c, U(E(120, 82, 96, 24), E(120, 74, 62, 26)));
    for (const [x, y] of [
      [90, 74],
      [128, 66],
      [160, 78],
      [108, 86]
    ])
      ink(g, c2, E(x, y, 7, 4));
    eye(g, 150, f === 1 ? 56 : 58, 4.4);
    eye(g, 132, f === 1 ? 54 : 56, 4.4);
  }
};
/** the child in the ring (cards4.js zwemkind) from below, hung from the surface: 0, 1 she paddles; 2, 3 she kicks; 4, 5 her
 *  head is down here too, upside down, cheeks full of air, waving */
const BENEN = {
  w: 200,
  h: 200,
  frames: 6,
  size: 1.25,
  draw(g, f) {
    const sk = '#F4CDB0',
      sk2 = '#E2B293',
      suit = '#9ED9CF',
      hair = '#E2803E',
      hair2 = '#C96A2C';
    if (f < 4) {
      const [a, b] = [
        [8, -6],
        [-6, 10],
        [44, -40],
        [-34, 38]
      ][f];
      for (const [x, dx, c] of [
        [14, a, sk2],
        [-14, b, sk]
      ]) {
        piece(g, c, C(100 + x, 52, 100 + x + dx * 0.7, 98, 13, 11));
        piece(g, c, C(100 + x + dx * 0.7, 98, 100 + x + dx, 142 - Math.abs(dx) * 0.4, 11, 9));
        piece(g, c, E(110 + x + dx, 150 - Math.abs(dx) * 0.4, 18, 9.5, 0.15), 0.7);
      }
      piece(g, suit, E(100, 44, 33, 26));
    } else {
      const up = f === 5 ? 1 : 0;
      piece(g, sk2, C(124, 58, 156, 96 - up * 12, 9, 8));
      piece(g, sk2, C(156, 96 - up * 12, 172 - up * 4, 124 - up * 48, 8, 8));
      piece(g, suit, U(E(100, 48, 32, 30), C(100, 40, 100, 66, 27, 22)));
      for (const x of [-1, 1]) piece(g, hair2, E(100 + x * 27, 158, 14, 14));
      piece(g, hair2, E(100, 122, 40, 39));
      piece(g, sk, E(100, 112, 36, 34));
      piece(
        g,
        hair,
        P([
          [64, 120],
          [76, 128],
          [92, 124],
          [108, 130],
          [124, 123],
          [136, 120],
          [130, 146],
          [112, 160],
          [88, 160],
          [70, 146]
        ]),
        0.7
      );
      for (const x of [-1, 1]) {
        piece(g, sk, E(100 + x * 26, 98, 16, 14), 0.5);
        ink(g, 'rgba(240,120,150,.5)', E(100 + x * 28, 98, 9, 8));
        eye(g, 100 + x * 14, 114, 5);
      }
      ink(g, '#b5605f', E(100, 92, 5, 4));
      piece(g, sk, C(76, 58, 46, 92 - up * 8, 9, 8));
      piece(g, sk, C(46, 92 - up * 8, 30 + up * 4, 126 - up * 52, 8, 8));
    }
    piece(g, '#E48AAE', E(100, 26, 74, 17));
    piece(g, '#F4A6C4', E(100, 21, 74, 15), 0.5);
    for (const x of [-52, -18, 18, 52]) ink(g, '#FCF8F1', E(100 + x, 25 - Math.abs(x) * 0.05, 8, 6));
  }
};

export default {
  name: 'duik',
  build(S) {
    // (air bubbles, not flakes of paper: those turned black when their backs were to the light)
    const bubble = new THREE.IcosahedronGeometry(0.04, 1);
    const root = S.root,
      { girl, uni, sfx } = S,
      [ox, oz] = S.at([0, 0]);
    const P3 = c => paper(c),
      put = (m, x, y, z) => {
        m.position.set(x, y, z);
        root.add(m);
        return m;
      };
    const wavy = (x0, x1, top, seed, amp, n = 30, bottom = -0.4) => {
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

    /* ---------------- the sea, layer behind layer ---------------- */
    put(card(rect(-16, SURF, 16, 9), 0.05, P3('#f6efe2')), 0, 0, -3.4); // the air above the water, far back
    put(card(rect(-16, -0.4, 16, SURF), 0.05, P3('#a9dcdc')), 0, 0, -3.3); // the water: light near the top
    put(card(wavy(-16, 16, 2.5, 1, 0.14, 40), 0.05, P3('#86c3c9'), edgeMat), 0, 0, -3.1); // deeper, bluer
    put(card(wavy(-16, 16, 1.25, 4, 0.12, 40), 0.05, P3('#69a9b6'), edgeMat), 0, 0, -2.9); // and deepest down
    {
      const ray = new THREE.MeshBasicMaterial({
        color: '#fffbea',
        transparent: true,
        opacity: 0.16,
        depthWrite: false
      }); // light coming down through the water
      for (const [x, w, lean] of [
        [-4.6, 0.7, 0.5],
        [-1.2, 1.0, 0.35],
        [2.4, 0.8, 0.45],
        [5.4, 0.6, 0.3]
      ]) {
        const m = new THREE.Mesh(
          new THREE.ShapeGeometry(
            new THREE.Shape([
              new THREE.Vector2(x - w / 2, SURF),
              new THREE.Vector2(x + w / 2, SURF),
              new THREE.Vector2(x + w / 2 + lean * 2.6, 0.2),
              new THREE.Vector2(x - w / 2 + lean * 2.6 - 0.5, 0.2)
            ])
          ),
          ray
        );
        m.position.z = -2.4;
        m.userData.live = true;
        root.add(m);
      }
    }
    put(card(wavy(-16, 16, 0.62, 7, 0.1, 40), 0.05, P3('#d9bc85'), edgeMat), 0, 0, -2.0); // the sand far back, in dunes
    // the surface: a wavy strip of pale paper across the top, in front
    const surf = put(
      card(wavy(-16, 16, SURF + 0.05, 2, 0.035, 60, SURF - 0.07), 0.03, P3('#e2f4f2'), P3('#cfeaf0')),
      0,
      0,
      0.95
    );
    // the bay's floats, far back: orange and cream on a rope along the surface, and the ropes that hold it down to stones
    put(card(rect(-16, SURF - 0.012, 16, SURF + 0.012), 0.02, P3('#f4ecdc')), 0, 0, -1.6);
    // (each float a flat card with round corners, as everything down here is: Oscar, 2026-12-01, "just do it all")
    const floatPts = [];
    for (let k = 0; k < 4; k++)
      for (let j = 0; j <= 4; j++) {
        const a = ((k + j / 4) * Math.PI) / 2;
        floatPts.push([
          (k === 0 || k === 3 ? 0.06 : -0.06) + Math.cos(a) * 0.06,
          (k < 2 ? 0.03 : -0.03) + Math.sin(a) * 0.06
        ]);
      }
    for (let i = 0, x = -15.6; x < 16; i++, x += 0.62)
      put(card(floatPts, 0.04, P3(i % 2 ? '#fcf8f1' : '#e2803e')), x, SURF + 0.02, -1.6);
    for (const x of [-4.3, 2.9]) {
      /* (between the rocks and the weed) */
      put(card(rect(x - 0.012, 0.45, x + 0.012, SURF), 0.02, P3('#d8c9a8')), 0, 0, -1.62);
      const st = [];
      for (let k = 0; k <= 12; k++) {
        const a = (Math.PI * k) / 12;
        st.push([x + Math.cos(a) * 0.3, 0.15 + Math.sin(a) * 0.32]);
      }
      put(card(st, 0.14, P3('#a99fc0'), edgeMat), 0, 0, -1.7);
    }
    // the sand in front, the bottom she swims above
    put(card(wavy(-16, 16, 0.24, 3, 0.06, 50), 0.3, P3('#ecd3a0'), edgeMat), 0, 0, 0.8);
    for (const [x, c] of [
      [-5.2, '#fbf5ea'],
      [-1.6, '#f4c6b8'],
      [3.2, '#cbc5d6'],
      [6.1, '#f6dfa6']
    ])
      put(
        card(
          [
            [-0.08, 0],
            [0.08, 0],
            [0.05, 0.07],
            [-0.05, 0.07]
          ],
          0.03,
          P3(c)
        ),
        x,
        0.26,
        0.97
      );
    // rocks and a coral
    for (const [x, z, rx, ry, c] of [
      [-3.0, -1.4, 0.7, 0.45, '#bdb6c9'],
      [4.4, -1.5, 0.9, 0.55, '#a99fc0'],
      [-0.4, -1.6, 0.45, 0.3, '#cbc5d6']
    ]) {
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const a = (Math.PI * i) / 20;
        pts.push([Math.cos(a) * rx, Math.sin(a) * ry * (1 + Math.sin(i * 1.7) * 0.08)]);
      }
      put(card(pts, 0.2, P3(c), edgeMat), x, 0.1, z);
    }
    {
      const coral = [
        [0, 0],
        [-0.05, 0.5],
        [-0.35, 0.9],
        [-0.28, 0.95],
        [-0.02, 0.62],
        [0.02, 1.1],
        [0.1, 1.1],
        [0.08, 0.6],
        [0.36, 0.86],
        [0.42, 0.8],
        [0.1, 0.42],
        [0.08, 0]
      ];
      put(card(coral, 0.06, P3('#f4a6c4'), edgeMat), -1.65, 0.2, -1.3);
      put(
        card(
          coral.map(([x, y]) => [-x * 0.8, y * 0.8]),
          0.06,
          P3('#f2b56b'),
          edgeMat
        ),
        -5.0,
        0.2,
        -1.25
      );
    }
    // seaweed: tall ribbons that sway, in clumps; a tap and one sways harder
    const weeds = [];
    for (const [x, z, h, c, ph] of [
      [-5.6, -1.6, 2.4, '#7fa86a', 0],
      [-5.3, -1.5, 1.8, '#93b97c', 1],
      [-0.9, -1.7, 2.8, '#6f9a5c', 2],
      [-0.6, -1.6, 2.0, '#93b97c', 3],
      [3.7, -1.7, 2.2, '#7fa86a', 4],
      [6.0, -1.5, 2.6, '#6f9a5c', 5],
      [-6.4, 0.55, 0.9, '#93b97c', 6],
      [6.5, 0.55, 0.8, '#7fa86a', 7]
    ]) {
      const pts = [],
        n = 10;
      for (let i = 0; i <= n; i++) {
        const y = (h * i) / n;
        pts.push([0.06 + Math.sin(i * 0.9 + ph) * 0.1 - (0.02 * i) / n, y]);
      }
      for (let i = n; i >= 0; i--) {
        const y = (h * i) / n;
        pts.push([-0.06 + Math.sin(i * 0.9 + ph) * 0.1, y]);
      }
      const g = new THREE.Group();
      g.position.set(x, 0.15, z);
      g.userData.live = true;
      root.add(g);
      const m = card(pts, 0.03, P3(c), edgeMat);
      g.add(m);
      const w = { g, ph, kick: 0, top: h };
      weeds.push(w);
      S.tap(g, () => {
        w.kick = 1;
        sfx.rustle();
        S.confetti(ox + x, 1.0, oz + z, ['#fbf7ee', '#cfeaf0'], 4, bubble, 1, true);
      });
    }

    /* ---------------- the oyster with the oar in it, the crab on its lid, the ray ---------------- */
    const oar = () => {
      const g = new THREE.Group();
      g.add(card(rect(-0.75, -0.025, 0.45, 0.025), 0.04, P3('#c79a66'), edgeMat));
      g.add(
        card(
          [
            [0.45, -0.07],
            [0.82, -0.08],
            [0.86, 0],
            [0.82, 0.08],
            [0.45, 0.07]
          ],
          0.03,
          P3('#e98f8f'),
          edgeMat
        )
      );
      // (the dark end she holds it by, as on the oar in the boat)
      g.add(card(rect(-0.76, -0.038, -0.56, 0.038), 0.05, P3('#8d6a48'), edgeMat));
      g.userData.live = true;
      root.add(g);
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 0.55, 0.6),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.set(0.05, 0, -0.36);
      g.add(hit);
      g.userData.hit = hit;
      return g;
    }; // (a finger's worth round the thin oar: an invisible box to tap)
    // (its handle to the left, where she comes from. GRIP: how far along it her hand goes)
    const GRIP = -0.62,
      oars = [{ g: oar(), x: 1.82, y: 0.76, a: 0.1, held: false }];
    oars.forEach(o => {
      o.g.position.set(o.x, o.y, 0.12);
      o.g.rotation.z = o.a;
    });
    // the oyster, seen from the front: a lower shell and a lid of glued paper sheets, joined at both ends whatever it does. Its hinge
    // is at the back, so opening is not a lid tipping round a corner: the lid leans back and rises, and from between the lips its
    // inside comes up, one soft pink fan that follows the lid's own shape, with a purple rim left all round. The bed it lies on
    // lifts the oar. (Layers, from the back: lid, inside, bed, she, the oar, the lower shell)
    const HX = 2.95,
      HY = 0.5,
      LONG = 2.15,
      MID = -LONG / 2;
    const dome = u => Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), 0.62);
    // a sheet of the shell `k` as wide as the oyster and `high` high in its middle, round its middle, with a wavy rim
    const sheet = (k, high, frill, waves = 11) => {
      const pts = [],
        n = 88;
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        pts.push([
          MID + (0.5 - u) * LONG * k,
          high * dome(u) + Math.sin(u * waves * Math.PI * 2) * frill * Math.min(1, dome(u) * 1.2)
        ]);
      }
      return high < 0 ? pts.reverse() : pts;
    };
    const oyster = new THREE.Group(),
      lid = new THREE.Group(),
      inside = new THREE.Group(),
      bed = new THREE.Group();
    oyster.position.set(HX, HY, 0);
    oyster.userData.live = true;
    root.add(oyster);
    oyster.add(lid, inside, bed);
    const lay = (into, pts, c, z) => {
      const m = card(pts, 0.02, P3(c), edgeMat);
      m.position.z = z;
      into.add(m);
      return m;
    };
    // (the lid is 1 high here and stretched to what it is: LID shut, WIDE open; the inside likewise, to INNER)
    const LID = 0.62,
      WIDE = 1.2,
      INNER = 1.02;
    [
      [1, 1, '#8d5f88', 0.03],
      [0.85, 0.83, '#a878a2', 0.028],
      [0.68, 0.64, '#c49abd', 0.024],
      [0.48, 0.43, '#dfc0d9', 0.02]
    ].forEach(([k, high, c, frill], i) => {
      lay(lid, sheet(k, high, frill), c, -0.24 + i * 0.022);
      lay(oyster, sheet(k, -0.45 * high, frill * 0.7), c, 0.16 + i * 0.022).position.y = 0.055;
    });
    [
      // (mother-of-pearl: a pale rim, and cooler and deeper towards the back, so that the oar's warm wood and pink blade show on it)
      [0.95, 1, '#fbe9ee', 0.022],
      [0.87, 0.89, '#d9cdee', 0.018],
      [0.78, 0.78, '#9a97d0', 0.014],
      [0.68, 0.66, '#5f629f', 0.01]
    ].forEach(([k, high, c, frill], i) => lay(inside, sheet(k, high, frill), c, -0.15 + i * 0.022));
    // the soft bed on the lower shell: deep at the back, paler in front, and a lip before the oar that keeps it in
    lay(bed, sheet(0.84, 0.24, 0.02, 5), '#7f80ba', -0.055);
    lay(bed, sheet(0.8, 0.17, 0.016, 7), '#a9a5d6', 0.05);
    lay(bed, sheet(0.74, 0.12, 0.014, 6), '#e6d8f0', 0.13);
    const pearl = card(
      Array.from({ length: 24 }, (_, i) => [
        Math.cos((i / 24) * Math.PI * 2) * 0.17,
        Math.sin((i / 24) * Math.PI * 2) * 0.17
      ]),
      0.04,
      P3('#fcf8f1'),
      edgeMat
    );
    pearl.position.set(-1.08, 0.24, 0.08);
    oyster.add(pearl);
    const ring = (rx, ry, n = 20) =>
      Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * rx, Math.sin((i / n) * Math.PI * 2) * ry]);
    const awake = new THREE.Group(),
      asleep = new THREE.Group();
    const eyes = new THREE.Group();
    eyes.position.z = 0.21;
    oyster.add(eyes);
    eyes.add(awake, asleep);
    for (const x of [MID - 0.19, MID + 0.19]) {
      const put2 = (into, pts, c, dx, dy, z) => {
        const m = card(pts, 0.015, P3(c));
        m.position.set(x + dx, 0.29 + dy, z);
        into.add(m);
      };
      put2(awake, ring(0.13, 0.15), '#fcf8f1', 0, 0, -0.26);
      put2(awake, ring(0.065, 0.085), '#33262e', -0.02, -0.01, -0.24);
      put2(awake, ring(0.022, 0.026), '#fcf8f1', 0.005, 0.025, -0.22);
      const lash = [];
      for (let i = 0; i <= 10; i++) lash.push([-0.12 + i * 0.024, -Math.sin((i / 10) * Math.PI) * 0.07]);
      for (let i = 10; i >= 0; i--) lash.push([-0.12 + i * 0.024, -Math.sin((i / 10) * Math.PI) * 0.07 - 0.03]);
      put2(asleep, lash.reverse(), '#33262e', 0, 0.02, -0.26);
    }
    // open: how far it wants to be; gape: how far it is; shut: how long until it closes by itself (with the pearl)
    let open = false,
      gape = 0,
      shut = 0,
      breath = 0,
      burp = 0,
      pearly = false;
    const crab = S.figure('krab-duik', ANIMALS2.krab);
    /** how the oyster lies at this gape: 0 shut, 1 wide open */
    const lie = () => {
      const k = Math.min(1, gape / 0.8);
      lid.scale.y = LID + (WIDE - LID) * k;
      inside.scale.y = Math.max(0.02, INNER * k);
      bed.scale.y = Math.max(0.02, k);
      // (the eyes ride up on the rim, half over its edge)
      eyes.position.y = inside.scale.y * 0.94 - 0.13 * k;
    };
    lie();
    // (its seat on the lid, from the right end; as the lid goes up it slides down the rim to that end)
    let seat = 0.27;
    const sitCrab = () => {
      crab.x = ox + HX - seat * LONG;
      crab.floatY = crab.y = HY + dome(seat) * lid.scale.y - 0.05;
      crab.lean = -Math.max(0, 0.27 - seat) * 2.2;
    };
    crab.z = oz - 0.18;
    sitCrab();
    crab.setFrame(0);
    const openUp = () => {
      open = true;
      sfx.clam();
      S.confetti(W(HX + MID), HY + 0.4, oz + 0.3, ['#f6efe2', '#cfeaf0'], 14, bubble, 1.6, true);
      if (S.gear.oars) {
        pearly = true;
        shut = 2.8;
        if (!S.coins.had('parel-duik')) {
          S.coins.had('parel-duik', true);
          pearls++;
          S.coins.earn(W(HX - 1.15), 1.0, oz + 0.3);
        }
      }
      if (crabMode === 'on') {
        crabMode = 'off';
        crabT = 0;
        sfx.shell();
      }
    };
    const toOar = () => {
      if (reach) return;
      // (always from the left, where the handle is)
      const go = () => {
        reach = 0.001;
      };
      if (x < oars[0].x - 1.5) go();
      else goal = { x: oars[0].x - 1.8, h: 1.6, then: go };
    };
    const tapOyster = () => {
      if (!open) openUp();
      else if (!S.gear.oars) toOar();
      else shut = Math.min(shut, 0.01);
    };
    S.tap(oyster, tapOyster, 'oester');
    const ray = S.figure('rog-duik', ROG);
    ray.x = ox + 5.0;
    ray.z = oz + 0.36;
    ray.floatY = ray.y = 0.2;
    ray.face = -1;
    let crabMode = 'on',
      crabT = 0,
      rayMode = 'on',
      rayT = 0,
      held = 0,
      pearls = 0;
    crab.onTap = () => {
      if (crabMode === 'on') return tapOyster();
      crab.hopV = 1.6;
      sfx.shell();
    };
    ray.onTap = () => {
      if (rayMode !== 'on') return;
      rayMode = 'off';
      rayT = 0;
      sfx.ray();
      S.confetti(ray.x, 0.4, ray.z, ['#ecd3a0', '#d9bc85', '#f7ecd0'], 16, undefined, 1.8);
    };
    oars.forEach((o, i) =>
      S.tap(
        o.g,
        () => {
          if (o.held || S.gear.oars) return;
          toOar();
        },
        'roeispaan' + (i + 1)
      )
    );

    /* ---------------- the garden eels ---------------- */
    const EX = -3.2,
      eels = [],
      eelBox = new THREE.Group();
    eelBox.position.set(EX, 0.1, -0.15);
    eelBox.userData.live = true;
    root.add(eelBox);
    [
      [-0.78, 0.72],
      [-0.4, 0.98],
      [0, 1.3],
      [0.4, 0.62],
      [0.76, 1.02]
    ].forEach(([ex, tall], i) => {
      const e = new THREE.Group(),
        body = new THREE.Group(),
        end = new THREE.Group(),
        face = new THREE.Group(),
        tail = new THREE.Group();
      e.position.set(ex, 0, (i % 2) * 0.05);
      eelBox.add(e);
      e.add(body, end);
      end.add(face, tail);
      const add = (into, pts, c, x, y, z) => {
        const m = card(pts, 0.025, P3(c), edgeMat);
        m.position.set(x, y, z);
        into.add(m);
      };
      const main = i === 2 ? '#f6dfa6' : '#fcf1dc',
        spot = i === 2 ? '#e2803e' : '#e98f6a';
      // (its body is one unit long, and is drawn out to how far it stands out of the sand)
      add(body, rect(-0.07, -0.02, 0.07, 1), main, 0, 0, 0);
      for (let k = 0; k < 6; k++) add(body, rect(-0.072, 0.1 + k * 0.155, 0.072, 0.15 + k * 0.155), spot, 0, 0, 0.012);
      const oval = (rx, ry) =>
        Array.from({ length: 18 }, (_, k) => [Math.cos((k / 9) * Math.PI) * rx, Math.sin((k / 9) * Math.PI) * ry]);
      add(face, oval(0.17, 0.115), main, 0.06, 0.02, 0.02);
      add(face, oval(0.062, 0.07), '#fcf8f1', 0.07, 0.075, 0.045);
      add(face, oval(0.034, 0.042), '#33262e', 0.088, 0.075, 0.06);
      add(face, rect(0, -0.009, 0.09, 0.009), '#8d5a48', 0.125, -0.02, 0.05);
      add(
        tail,
        [
          [-0.07, -0.03],
          [0.07, -0.03],
          [0.045, 0.16],
          [0.0, 0.3],
          [-0.045, 0.16]
        ],
        main,
        0,
        0,
        0.02
      );
      add(tail, rect(-0.058, 0.06, 0.058, 0.11), spot, 0, 0, 0.04);
      tail.visible = false;
      eels.push({ e, body, end, face, tail, tall, up: tall, to: tall, ph: i * 1.7, look: 1 });
    });
    // (the low heap of sand they live in)
    {
      const heap = [];
      for (let i = 0; i <= 24; i++)
        heap.push([-1.15 + (i / 24) * 2.3, 0.16 * Math.sin((i / 24) * Math.PI) + Math.sin(i * 1.3) * 0.012]);
      const m = card([[-1.15, -0.2], ...heap, [1.15, -0.2]].reverse(), 0.06, P3('#e6cb94'), edgeMat);
      m.position.z = 0.12;
      eelBox.add(m);
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(2.2, 1.5, 0.3),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.y = 0.7;
      eelBox.add(hit);
    }
    // eelT: how long ago they shot down (-1: they stand and stare); beat: how they come back up
    let eelT = -1,
      beat = -1,
      brushed = false;
    const eelsDown = next => {
      if (eelT >= 0 && eelT < 1.3) return;
      if (next) beat = (beat + 1) % 3;
      eelBeat = next ? beat : 0;
      eelT = 0;
      sfx.swish();
      S.confetti(W(EX), 0.35, oz, ['#ecd3a0', '#f7ecd0'], 12, undefined, 1.3);
    };
    let eelBeat = 0;
    S.tap(eelBox, () => eelsDown(true), 'tuinalen');
    const stepEels = (dt, time) => {
      if (eelT >= 0) eelT += dt;
      const T = eelT,
        // (the tall one's moment: the others look at it)
        show = T > 2.5 && T < 5 && eelBeat > 0;
      eels.forEach((q, i) => {
        if (T >= 0) {
          const back = eelBeat === 0 ? (i === 3 ? 1.3 : 2.7 + i * 0.14) : i === 2 ? 2.1 : 1.3 + i * 0.13;
          let to = T < 0.05 * i ? q.tall : T < back ? -0.45 : q.tall;
          if (i === 2 && eelBeat === 1) {
            if (T > 4.4 && T < 5.1) to = -0.45;
            const wrong = T > 1 && T < 4.75;
            q.tail.visible = wrong;
            q.face.visible = !wrong;
          }
          if (i === 2 && eelBeat === 2 && T > 2.6 && T < 5) to = 2.95;
          if (to !== q.to) {
            if (to > q.to) sfx.pop();
            q.to = to;
          }
        }
        q.up += (q.to - q.up) * Math.min(1, dt * (q.to < 0 ? 13 : q.to > 2 ? 2.6 : 8));
        const stand = Math.max(0.001, q.up);
        q.body.scale.y = stand;
        q.end.position.y = q.up;
        q.e.visible = q.up > -0.4;
        q.e.rotation.z = Math.sin(time * 1.3 + q.ph) * (q.up > 1.6 ? 0.03 : 0.07);
        const dx = (show && i !== 2 ? EX + eels[2].e.position.x : x) - (EX + q.e.position.x),
          dy = (show && i !== 2 ? eels[2].up : h) - q.up;
        if (Math.abs(dx) > 0.12) q.look = Math.sign(dx);
        q.face.scale.x = q.look;
        q.face.rotation.z = q.look * Math.max(-0.35, Math.min(0.75, Math.atan2(dy, Math.abs(dx) + 0.4)));
      });
      if (T > 5.8) eelT = -1;
      // (she swims by close: they shoot down as well, once each time she comes)
      const near = S.playing() === toy && Math.abs(x - EX) < 1.1 && h < 1.5;
      if (near && !brushed && eelT < 0) eelsDown(false);
      brushed = near;
    };

    /* ---------------- the child in the ring, from below ---------------- */
    const legs = S.figure('benen-duik', BENEN);
    legs.x = ox + 4.7;
    legs.z = oz - 0.5;
    legs.floatY = legs.y = SURF - 1.13;
    legs.face = -1;
    // (a finger's worth round the two thin legs)
    const legBox = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 1.05, 0.2),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    legBox.position.y = 0.5;
    legs.g.add(legBox);
    let legT = -1,
      peeks = 0;
    legs.onTap = () => {
      if (legT >= 0 && legT < 1) return;
      peeks++;
      legT = 0;
      sfx.giggle();
      S.confetti(legs.x, SURF - 0.7, legs.z + 0.2, ['#f6efe2', '#cfeaf0'], 10, bubble, 1.4, true);
    };
    const stepLegs = (dt, time) => {
      legs.x = ox + 4.7 + Math.sin(time * 0.35) * 0.25;
      if (legT < 0) return legs.setFrame(Math.floor(time * 1.6) % 2);
      legT += dt;
      // (the first tap: only a tickle; the second she comes to see who that was)
      const peek = peeks % 2 === 0;
      if (peek && legT > 0.6 && legT - dt <= 0.6) sfx.blub();
      if (peek && legT > 0.6) legs.setFrame(4 + (Math.floor(legT * 4) % 2));
      else legs.setFrame(2 + (Math.floor(legT * 9) % 2));
      if (legT > (peek ? 3.8 : 1.5)) legT = -1;
    };

    /* ---------------- the fish ---------------- */
    const school = [...Array(6)].map((_, i) => {
      const f = S.figure('vis-duik' + i, FISH[i % 3]);
      f.thing = false;
      f.z = oz - 0.8 + (i % 3) * 0.12;
      return {
        f,
        dx: ((i % 3) - 1) * 0.5,
        dy: (Math.floor(i / 3) - 0.5) * 0.35 + (i % 2) * 0.08,
        ph: i * 1.3,
        sx: 0,
        sy: 0,
        vx: 0,
        vy: 0
      };
    });
    let schoolT = 0,
      scatter = 0,
      sx = -2,
      sy = 2.2;
    const scare = () => {
      if (scatter > 0.5) return;
      scatter = 1;
      sfx.splash();
      for (const p of school) {
        const a = Math.random() * Math.PI * 2;
        p.vx = Math.cos(a) * 3;
        p.vy = Math.sin(a) * 2;
      }
    };
    for (const q of school) q.f.onTap = scare;

    /* ---------------- she swims ---------------- */
    let rise = -1,
      upX = 0,
      topT = 0,
      clock = 0,
      x = 0,
      h = SURF - 0.3,
      vx = 0,
      vh = 0,
      intro = 0,
      down = false,
      goal = null,
      bub = 0,
      leaving = 0,
      dives = 0,
      done = false,
      // reach: how long she has been reaching for the oar's handle (0: she is not); drawn: how long she has had it
      reach = 0,
      drawn = 0;
    const W = lx => lx + ox,
      mine = new Set([crab.g, ray.g, oyster, eelBox, legs.g, ...oars.map(o => o.g)]);
    // the beam of light down from the surface where she goes up with the oar: the way out, plain to see
    const beamM = new THREE.MeshBasicMaterial({
      color: '#fffbea',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      side: THREE.DoubleSide
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(1.1, SURF + 0.2), beamM);
    beam.geometry.translate(0, (SURF + 0.2) / 2 - 0.1, 0);
    beam.position.set(0, 0, -0.7);
    beam.userData.live = true;
    root.add(beam);
    const glow = new THREE.Mesh(
      new THREE.CircleGeometry(0.5, 24),
      new THREE.MeshBasicMaterial({ color: '#fffbea', transparent: true, opacity: 0.55, depthWrite: false })
    );
    glow.scale.set(1.8, 0.5, 1);
    glow.position.set(0, SURF - 0.05, -0.6);
    glow.userData.live = true;
    root.add(glow);
    // a finger anywhere above the water (or on the light on it): up she swims, and out (an invisible sheet over the air)
    const air = new THREE.Mesh(
      new THREE.PlaneGeometry(40, 6),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    air.position.set(0, SURF + 2.85, 0.9);
    air.userData.live = true;
    root.add(air);
    S.tap(
      air,
      () => {
        goal = { x, h: SURF, then: () => {} };
      },
      'luchtboven'
    );
    mine.add(air);
    const lamp = S.lamp(0, '#e8f6ff', 14, 1.1);
    lamp.position.set(0, SURF + 0.5, 1.5); // (down here it is light at night too)
    const soft = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));
    /** her near hand, where it is drawn this very frame (her card is only put in its place after this) */
    const handNow = () => {
      girl.g.position.set(girl.x, girl.y + (girl.lift || 0), girl.z);
      girl.g.rotation.z = girl.lean || 0;
      girl.g.updateMatrixWorld(true);
      return girl.point(kidPoints(girl.kid, 'side', 'duik', 0).hand);
    };
    /** where her hand has to go: the handle of the oar as it lies there */
    const handle = o => [o.g.position.x + Math.cos(o.a) * GRIP, o.g.position.y + Math.sin(o.a) * GRIP];
    // her fingers close round the handle: the round bit of her own drawing where her hand is, once more, before the oar. Brought towards the
    // camera along its own line of sight, so it lies exactly over itself (as boat.js does it when she rows)
    const fist = new THREE.Mesh(new THREE.CircleGeometry(1, 18), girl.mat),
      eyeAt = new THREE.Vector3(),
      nearer = new THREE.Matrix4();
    fist.matrixAutoUpdate = false;
    fist.frustumCulled = false;
    fist.visible = false;
    fist.raycast = () => {};
    girl.mesh.add(fist);
    let fistOf = '';
    const closeFist = z => {
      fist.visible = true;
      if (fistOf !== girl.kid) {
        fistOf = girl.kid;
        const [px, py] = kidPoints(girl.kid, 'side', 'duik', 0).hand,
          { position, uv } = fist.geometry.attributes;
        for (let i = 0; i < position.count; i++) {
          const a = ((i - 1) / 18) * Math.PI * 2,
            u = (px + (i ? Math.cos(a) * 8.6 : 0)) / girl.w,
            v = 1 - (py + (i ? -Math.sin(a) * 8.6 : 0)) / girl.h;
          position.setXYZ(i, (u - 0.5) * girl.W, v * girl.H, 0);
          uv.setXY(i, u, v);
        }
        position.needsUpdate = uv.needsUpdate = true;
      }
      girl.mesh.worldToLocal(S.camera.getWorldPosition(eyeAt));
      const k = 1 - z / eyeAt.length();
      fist.matrix.makeTranslation(eyeAt.x, eyeAt.y, eyeAt.z);
      fist.matrix.multiply(nearer.makeScale(k, k, k)).multiply(nearer.makeTranslation(-eyeAt.x, -eyeAt.y, -eyeAt.z));
      fist.matrixWorldNeedsUpdate = true;
    };
    const take = i => {
      const o = oars[i];
      if (o.held) return;
      o.held = true;
      held++;
      drawn = 0;
      {
        // (what little there still is between her hand and the handle goes while she lifts it: nothing jumps)
        const hand = handNow(),
          [gx, gy] = handle(o);
        o.off = [gx - (hand.x - ox), gy - hand.y];
      }
      mine.delete(o.g); // (in her hands it takes no finger: a finger above her steers her up)
      sfx.hello();
      S.confetti(W(o.x), o.y + 0.3, oz + 0.3, ['#fbf7ee', '#f2c65c'], 8, bubble, 1.6);
      if (held === oars.length && !S.gear.oars) {
        S.gear.oars = true;
        S.shared.oarFresh = true;
        done = true;
        rise = 0;
        // (a little further the way she faces: she does not turn round with it)
        upX = Math.max(X0 + 1.5, Math.min(X1 - 1.5, x + 0.5));
        sfx.chime();
        S.coins.reward('roeispanen', girl.x, girl.lift + 1.0, girl.z);
      }
    };
    const toy = {
      mask: true,
      look: [ox, oz],
      shot: SHOT,
      rate: 1.4,
      lets: o => {
        for (let p = o; p; p = p.parent) if (mine.has(p)) return true;
        return false;
      },
      step(dt, inp) {
        // (only the oyster, the crab, the ray, the eels, the child's legs and the oar take a finger: anywhere else it steers her)
        intro = Math.max(0, intro - dt);
        clock += dt;
        if (inp.act && !intro) {
          // ✕ on the controller (or a tap on her): the nearest thing down here that waits for her
          const cands = [];
          if (!open) cands.push([HX - 1.2, openUp]);
          if (eelT < 0) cands.push([EX, () => eelsDown(true)]);
          if (legT < 0) cands.push([4.7, () => legs.onTap()]);
          if (rayMode === 'on') cands.push([5.0, () => ray.onTap()]);
          oars.forEach(o => {
            if (!o.held && !S.gear.oars && open) cands.push([o.x, toOar]);
          });
          if (!cands.length && done) goal = { x, h: SURF, then: () => {} }; // (nothing left: up she goes)
          cands.sort((a, b) => Math.abs(a[0] - x) - Math.abs(b[0] - x));
          if (cands.length) cands[0][1]();
        }
        let mx = inp.x || 0,
          my = -(inp.y || 0);
        // with the oar she goes up by herself (Oscar: "its not clear how to get out"): a moment to look at it, then she kicks up
        // along the beam of light that comes down from the surface, out, and back to the beach
        if (done && rise >= 0) {
          rise += dt;
          mx = my = 0;
          if (rise > 1.4) goal = { x: upX, h: SURF + 0.2, then: () => {} };
        }
        if (mx || my) {
          goal = null;
          reach = 0;
        }
        if (goal) {
          const dx = goal.x - x,
            dy = goal.h - h,
            d = Math.hypot(dx, dy);
          if (d < 0.3) {
            const g2 = goal;
            goal = null;
            g2.then();
          } else {
            mx = dx / d;
            my = dy / d;
          }
        }
        if (intro > 0) {
          mx = 0;
          my = -0.7;
        } // (coming down from the surface, by herself, a moment)
        const l = Math.hypot(mx, my);
        if (l > 1) {
          mx /= l;
          my /= l;
        }
        vx += (mx * SPEED - vx) * Math.min(1, dt * 3.5);
        vh += (my * SPEED * 0.85 - vh) * Math.min(1, dt * 3.5);
        if (reach) {
          // head down, her hand to the handle: her body goes where her hand asks for it, slower as it gets there
          reach += dt;
          const hand = handNow(),
            [gx, gy] = handle(oars[0]),
            ex = gx - (hand.x - ox),
            ey = gy - hand.y,
            far = Math.hypot(ex, ey),
            k = Math.min(SPEED, far * 3.2) / Math.max(0.001, far);
          vx += (ex * k - vx) * Math.min(1, dt * 7);
          vh += (ey * k - vh) * Math.min(1, dt * 7);
          if ((far < 0.05 && reach > 0.5) || reach > 5) {
            reach = 0;
            vx = vh = 0;
            take(0);
          }
        }
        x = Math.max(X0, Math.min(X1, x + vx * dt));
        h = Math.max(0.55, Math.min(SURF - 0.3, h + vh * dt + Math.sin(clock * 2.2) * 0.002));
        if (h < SURF - 1.2) down = true;
        // up at the surface, still pushing up: out of the water, back to the beach
        topT = down && h >= SURF - 0.34 ? topT + dt : 0;
        if (down && !leaving && h >= SURF - 0.34 && (my > 0.1 || topT > 1.2)) {
          leaving = 1;
          fist.visible = false;
          rise = -1;
          dives++;
          S.stopPlay();
          uni.busy = false;
          uni.lean = 0;
          girl.z = oz + 0.45;
          // (she stays up there, the oar in her hand, while it goes dark: the door puts her on her feet on the other side)
          girl.floatY = girl.y = h;
          sfx.splash();
          S.confetti(girl.x, SURF, girl.z, ['#fbf7ee', '#cfeaf0'], 12, undefined, 2);
          return;
        }
        // she lies along the way she swims, head first; still, she treads water nearly upright
        const sp = Math.hypot(vx, vh);
        if (reach) girl.face = 1;
        else if (Math.abs(vx) > 0.2) girl.face = Math.sign(vx);
        const drawing = held && drawn < 1.2,
          want = drawing
            ? -girl.face * 0.3
            : sp > 0.35 ? -girl.face * Math.max(0.25, Math.PI / 2 - Math.atan2(vh, Math.abs(vx))) : -girl.face * 0.3;
        girl.lean =
          (girl.lean || 0) +
          ((reach ? -1.7 : Math.max(-1.45, Math.min(1.45, want))) - (girl.lean || 0)) * Math.min(1, dt * (drawing ? 2.6 : 5));
        girl.view = 'side';
        girl.poseName = Math.abs(girl.lean || 0) > 0.8 ? 'duik' : 'up'; // (lying along, she looks ahead)
        girl.x = W(x);
        girl.z = oz;
        girl.lift = h;
        // her baby paddles after her
        if (!uni.away) {
          const up = done && h < SURF - 0.8,
            ux = up ? W(upX) + 0.4 : girl.x - girl.face * 1.0,
            uh = up ? SURF - 0.45 : Math.max(0.4, h - 0.25); // (with both oars it swims up to the light and waits there: the way out)
          uni.busy = true;
          uni.view = 'side';
          uni.walking = true;
          uni.face = up ? Math.sign(girl.x - uni.x) || 1 : girl.face;
          uni.x += (ux - uni.x) * Math.min(1, dt * 2.2);
          uni.z = oz - 0.2;
          uni.lift = (uni.lift || 0) + (uh - (uni.lift || 0)) * Math.min(1, dt * 2.2);
          uni.lean = up ? 0 : -girl.face * 0.22;
          if (up && Math.random() < dt * 1.5) uni.hopV = 1.2;
        }
        // the oar in her hand: from the very place and slant it lay in, handle first, out of the oyster and up, until its blade points the way
        // she looks up. It comes nearer to us only when it is clear of the shell's front
        oars.forEach(o => {
          if (!o.held) return;
          drawn += dt;
          o.g.userData.hit.visible = false;
          const hand = handNow(),
            k = soft(drawn / 1.1),
            rest = 1 - soft(drawn / 0.35),
            a = o.a + ((girl.lean || 0) + Math.PI / 2 - girl.face * 0.34 - o.a) * k,
            z = 0.09 + 0.1 * soft((drawn - 0.35) / 0.4);
          o.g.rotation.z = a;
          o.g.position.set(
            hand.x - ox + o.off[0] * rest - Math.cos(a) * GRIP,
            hand.y + o.off[1] * rest - Math.sin(a) * GRIP,
            z
          );
          closeFist(z + 0.08);
        });
        bub -= dt;
        if (bub <= 0) {
          bub = sp > 0.3 ? 0.35 : 0.8;
          const top = S.head();
          S.confetti(
            top.x + girl.face * 0.1,
            top.y,
            top.z + 0.1,
            ['#f6efe2', '#cfeaf0'],
            done ? 4 : 2,
            bubble,
            0.9,
            true
          );
        }
        for (const q of school) if (Math.hypot(q.sx - x, q.sy - h) < 0.7) scare(); // (she swims into the school: they dart apart)
        for (const w of weeds)
          if (Math.abs(w.g.position.x - x) < 0.3 && h < w.top + 0.3 && Math.hypot(vx, vh) > 0.5)
            w.kick = Math.max(w.kick, 0.6); // (and through the seaweed: it sways)
        toy.look = [girl.x, oz];
      }
    };
    const begin = () => {
      x = Math.max(X0, Math.min(X1, girl.x - ox));
      h = SURF - 0.3;
      vx = vh = 0;
      intro = 1.1;
      down = false;
      goal = null;
      leaving = 0;
      reach = 0;
      // (the oar of an earlier dive is in the boat by now)
      for (const o of oars) o.held = false;
      girl.lean = 0;
      if (!uni.away) {
        uni.x = girl.x - 1;
        uni.lift = h;
      }
      S.play(toy);
      sfx.splash();
    };
    S.floor(0, rect(-7.2, -0.6, 7.2, 0.6));
    S.door('duik', [-7.2, 0.3, 7.2, 0.6], [0, 0], [0, 1], true, begin); // (the front strip: swum out of at the surface, the toy puts her there; arriving, she starts at the top)

    return {
      // (seen flat from the side: its ground is an upright card, footing.js)
      sideOn: true,
      start: [0, 0],
      uni: [-1, 0],
      shadow: { follow: 20 },
      step({ dt, time }) {
        if (leaving) {
          leaving = Math.max(0, leaving - dt);
        } else if (S.where() === 'duik' && !S.playing()) begin(); // (here by a test's jump, not the door: dive at once)
        for (const w of weeds) {
          w.kick = Math.max(0, w.kick - dt * 0.8);
          w.g.rotation.z = Math.sin(time * 1.1 + w.ph) * (0.07 + w.kick * 0.3);
        }
        stepEels(dt, time);
        stepLegs(dt, time);
        surf.position.x = Math.sin(time * 0.6) * 0.12;
        lamp.intensity += (1.4 - lamp.intensity) * Math.min(1, dt * 4);
        beam.position.x = glow.position.x;
        beamM.opacity +=
          ((done && !S.gear.oarsLaid ? 0.26 + Math.sin(time * 2.4) * 0.06 : 0) - beamM.opacity) * Math.min(1, dt * 2);
        {
          glow.position.x += (upX - glow.position.x) * Math.min(1, dt * 1.5);
          const k = done ? 1 : 0.45;
          glow.material.opacity = (0.35 + Math.sin(time * 2.4) * 0.15) * (0.6 + k * 0.6);
          glow.scale.set(1.8 + Math.sin(time * 2.4) * 0.15 * k, 0.5, 1);
        }
        // the oyster: asleep it breathes, and blows a bubble; open, wide awake
        breath += dt;
        if (open && S.gear.oars) {
          if (shut <= 0) shut = 2.6;
          shut -= dt;
          if (shut <= 0) {
            open = false;
            burp = 0.35;
          }
        }
        if (burp > 0) {
          burp -= dt;
          if (burp <= 0) {
            sfx.blub();
            S.confetti(W(HX + MID), HY + 0.2, oz + 0.3, ['#f6efe2', '#cfeaf0', '#fbf7ee'], 18, bubble, 1.8, true);
          }
        }
        const snore = 0.5 + 0.5 * Math.sin(breath * 1.7);
        gape +=
          ((open ? 0.8 + Math.sin(breath * 2) * 0.012 : 0.02 + snore * 0.07) - gape) * Math.min(1, dt * (open ? 4 : 8));
        lie();
        // the oar lies on the bed and comes up with it from behind the lower shell
        for (const o of oars) {
          if (!o.held) o.g.position.set(o.x, o.y - 0.3 * (1 - bed.scale.y), 0.09);
        }
        pearl.visible = gape > 0.2 && pearly;
        awake.visible = open;
        asleep.visible = !open;
        if (!open && breath % 3.7 < dt)
          S.confetti(W(HX + MID), HY + 0.05, oz + 0.35, ['#f6efe2', '#cfeaf0'], 3, bubble, 0.9, true);
        // the crab: rides the lid up, slides down it, off the hinge into the sand, and digs in there
        if (crabMode === 'on') sitCrab();
        if (crabMode === 'off') {
          crabT += dt;
          crab.setFrame(1 + (Math.floor(crabT * 8) % 2));
          if (crabT < 1.1) {
            const k = Math.max(0, (crabT - 0.35) / 0.75);
            seat = 0.27 - 0.25 * k * k;
            sitCrab();
          } else {
            const k = Math.min(1, (crabT - 1.1) / 0.7);
            crab.lean = 0;
            crab.x = W(HX + 0.1 + k * 0.6);
            crab.floatY = crab.y = 0.62 - k * k * 0.4 + Math.sin(k * Math.PI) * 0.25;
            if (k >= 1) {
              crab.setFrame(3);
              crabMode = 'gone';
            }
          }
        }
        // the ray lifts off and glides away, out of the picture to the left and up
        if (rayMode === 'off') {
          rayT += dt;
          const k = Math.min(1, rayT / 4);
          ray.setFrame(1);
          ray.x = ox + 5.0 - k * 13;
          ray.floatY = ray.y = 0.2 + Math.sin((Math.min(1, k * 3) * Math.PI) / 2) * 1.6 + k * 0.6;
          ray.g.scale.y = 1 + Math.sin(rayT * 5) * 0.12;
          if (k >= 1) {
            rayMode = 'gone';
            ray.g.visible = false;
          }
        }
        // the school: along together, slowly to and fro; scattered, they swim back into their places
        schoolT += dt;
        scatter = Math.max(0, scatter - dt * 0.45);
        const tx = Math.sin(schoolT * 0.18) * 4.6,
          ty = 2.2 + Math.sin(schoolT * 0.5) * 0.5,
          dir = Math.cos(schoolT * 0.18) >= 0 ? 1 : -1;
        sx = tx;
        sy = ty;
        for (const q of school) {
          const gx = sx + q.dx + Math.sin(time * 1.3 + q.ph) * 0.12,
            gy = sy + q.dy + Math.cos(time * 1.1 + q.ph) * 0.08;
          q.vx += ((gx - q.sx) * 1.6 - q.vx) * Math.min(1, dt * (scatter > 0.2 ? 0.4 : 2.5));
          q.vy += ((gy - q.sy) * 1.6 - q.vy) * Math.min(1, dt * (scatter > 0.2 ? 0.4 : 2.5));
          q.sx += q.vx * dt;
          // (never up out of the water, nor into the sand)
          q.sy = Math.max(0.5, Math.min(SURF - 0.4, q.sy + q.vy * dt));
          q.f.x = ox + q.sx;
          q.f.floatY = q.f.y = q.sy;
          q.f.face = Math.abs(q.vx) > 0.15 ? Math.sign(q.vx) : dir;
        }
        fist.visible = S.playing() === toy && oars.some(o => o.held);
        for (const o of oars) o.g.visible = o.held || (gape > 0.2 && !S.gear.oars); // (in the shut oyster it is not to be seen; hers already, from another dive: it is in the boat)
      },
      toys: {
        duik: {
          state: () => ({
            x,
            h,
            held,
            oars: !!S.gear.oars,
            down,
            dives,
            playing: S.playing() === toy,
            crab: crabMode,
            ray: rayMode,
            pearls
          })
        },
        duikkrab: { f: crab, state: () => ({ mode: crabMode }) },
        tuinalen: { state: () => ({ beat: eelBeat, t: eelT, up: eels.map(q => +q.up.toFixed(2)) }) },
        ringbenen: { f: legs, state: () => ({ peeks, t: legT }) },
        duikrog: { f: ray, state: () => ({ mode: rayMode }) },
        duikoester: { state: () => ({ open, gape, pearls }) }
      },
      shots: [SHOT],
      spots: {
        tuinalen: [-3.2, 0.7, 0],
        oester: [1.5, 0.75, 0.3],
        duikrog: [5.0, 0.3, 0.36],
        roeispaan1: [1.5, 0.68, 0.12]
      },
      places: { start: [0, 0] }
    };
  }
};
