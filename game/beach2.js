// More to do on the beach (Oscar: "theres nothing to do on the beach. let us dig holes. use a vlieger. there should be more
// people"; "with the sea lion ... let us kick a ball towards him and he kicks it back to us"):
//   the spade        a tap: she picks it up, and holds it low by the shaft. A tap on the sand and
//                    she digs a whole hole there in one go (three scoops, the sand flung onto a heap), now and then with
//                    something in it. Under the ring of scallops a paper treasure chest
//                    comes up, once: in it the snorkel (the story: with it she dives for the boat's oars under the pier),
//                    and coins. A tap on her puts the spade down
//   the seal's ball  a beach ball on the pier's head. Kicked towards the seal on its rock, it flies to him: he catches it on
//                    his nose, balances it, and heads it back to her
//   the ice cream    the ice cream man at his cart: a tap and he scoops her a cone. A tap on her and she eats it; a tap on
//                    her unicorn and it gets it
//   the lifeguard    on her tall chair: a tap and she looks out through her binoculars, then waves and blows her whistle
//   the sunbather    asleep with her book over her face: three taps heap sand on her, the fourth tickles her toes
import { bubbleOver } from './bubble.js';
import { starPast } from './loststar.js';
import { THREE, paper, slab, blob, circlePts, whiteEdge, edgeMat } from './kit.js';
import { C, S, P, E, piece, ink } from './cut.js';
import { KID, SKINS, lookOf, GRAAF, kidPoints } from './kids.js';
import { ANIMALS2 } from './animals2.js';
import { CARDS3 } from './cards3.js';
import { ball } from './dog.js';
import { glued } from './gifts.js';
import { babyHeadPoint } from './figures.js';
import { gift, SNORKEL } from './gear.js';
import { scenes } from './steiger.js';

const SAND_H = '#ecd3a0';

/** the big beach spade, a paper card (Oscar, 2026-11-30: "the shovel itself is also small ... the shovel should stand out a bit
 *  more"): a red T-handle, a yellow shaft, a wide sunny blade with a white rim. It stands upright, blade down */
export const SPADE = {
  w: 120,
  h: 300,
  // 0 as it stands in the sand, 1 and 2 carried (a sister's fingers round it); 3 seen from the side, as she digs with it, its
  // blade a scoop, Anna's two fists on it; 4 the same with a load of damp sand; 5 and 6 with Fenna's
  frames: 7,
  size: 0.95,
  thing: true,
  draw(g, f) {
    if (f > 2) {
      const who = f > 4 ? 'fenna' : 'anna';
      sideSpade(g, f % 2 === 0);
      // (as far apart on the shaft as her arms have them: `grip` in kids.js, on this card's measure)
      fist(g, who, 60, GRIP + 2);
      fist(g, who, 59, GRIP + KID[who].arm * 1.2 * 1.58);
      return;
    }
    piece(g, '#D9534F', C(26, 26, 94, 26, 13), 0.6);
    piece(g, '#D9534F', C(60, 26, 60, 64, 11), 0.6); // the red T-grip
    piece(g, '#F2C65C', C(60, 56, 60, 200, 9), 0.6);
    ink(g, '#E2B04A', C(64, 70, 64, 196, 3)); // the shaft
    const blade = S([
      [22, 196],
      [98, 196],
      [106, 250],
      [60, 292],
      [14, 250]
    ]);
    piece(g, '#F6A23C', blade);
    ink(
      g,
      '#E98B2E',
      S([
        [60, 204],
        [94, 206],
        [98, 248],
        [60, 284]
      ])
    );
    piece(
      g,
      '#D9534F',
      round(
        [
          [48, 186],
          [72, 186],
          [72, 206],
          [48, 206]
        ],
        4
      ),
      0.5
    ); // the collar
    // Her fingers curl over the shaft on the near side of her dress.
    if (f) {
      fist(g, f === 1 ? 'anna' : 'fenna', 60, CARRY);
    }
  }
};
/** a sister's fingers round the shaft, in the skin she has in the mirror */
function fist(g, who, x, y) {
  const [skin, shade] = SKINS[lookOf(who).skin] || [KID[who].skin, KID[who].skin2];
  piece(g, shade, E(x, y + 2, 15, 13), 0.4);
  piece(g, skin, E(x, y, 14, 12), 0.4);
}
/** the spade from the side: the T-grip end on, the shaft, and the blade hollow towards the side that is up when she lifts it (the
 *  card's right). `load`: the sand it brings up, heaped over the hollow */
function sideSpade(g, load) {
  piece(g, '#D9534F', C(60, 28, 60, 64, 12), 0.6);
  piece(g, '#D9534F', E(60, 26, 17, 13), 0.6);
  piece(g, '#F2C65C', C(60, 56, 58, 204, 9), 0.6);
  ink(g, '#E2B04A', C(63, 70, 61, 196, 3));
  if (load) {
    piece(
      g,
      '#C79C5E',
      S([
        [60, 204],
        [82, 200],
        [100, 214],
        [106, 234],
        [100, 256],
        [88, 276],
        [66, 284],
        [54, 250]
      ])
    );
    ink(
      g,
      '#D9B47A',
      S([
        [82, 204],
        [97, 216],
        [102, 234],
        [96, 252],
        [88, 238],
        [84, 220]
      ])
    );
    for (const [x, y, q] of [
      [74, 222, 3],
      [84, 262, 2.6],
      [92, 230, 2.2],
      [72, 266, 2.4]
    ])
      ink(g, '#A67C45', E(x, y, q, q));
  }
  piece(
    g,
    '#F6A23C',
    S([
      [48, 194],
      [70, 194],
      [84, 204],
      [68, 226],
      [66, 250],
      [76, 290],
      [52, 276],
      [40, 246],
      [40, 216]
    ])
  );
  ink(
    g,
    '#E98B2E',
    S([
      [48, 200],
      [54, 202],
      [52, 246],
      [64, 278],
      [52, 270],
      [44, 244],
      [44, 216]
    ])
  );
  piece(g, '#D9534F', C(59, 188, 59, 202, 12), 0.5);
}
const round = (pts, r) =>
  S(
    pts.flatMap((p, i) => {
      const n = pts.length,
        to = q => {
          const dx = q[0] - p[0],
            dy = q[1] - p[1],
            l = Math.hypot(dx, dy) || 1,
            k = Math.min(r, l / 2) / l;
          return [p[0] + dx * k, p[1] + dy * k];
        };
      return [to(pts[(i + n - 1) % n]), p, to(pts[(i + 1) % n])];
    })
  );

/** where her hands hold the spade: on the red grip just under the T (drawing units, on the card's middle line) */
const GRIP = 44,
  CARRY = 164;

/** a little sparkle cut from paper: a four-pointed star */
const sparkle = (x, y, r) =>
  P([
    [x, y - r],
    [x + r * 0.28, y - r * 0.28],
    [x + r, y],
    [x + r * 0.28, y + r * 0.28],
    [x, y + r],
    [x - r * 0.28, y + r * 0.28],
    [x - r, y],
    [x - r * 0.28, y - r * 0.28]
  ]);

/** the treasure chest under the scallops, a paper card (Oscar, 2026-12-01: "the treasure with the snorkle should be paper
 *  style"): a round-lidded wooden chest with two mustard bands and a lock plate.
 *  Frames: 0 shut, 1 the lid lifting (a glow of gold in the slit), 2 open (the lid back, gold coins heaped inside) */
export const CHEST = {
  w: 170,
  h: 160,
  frames: 3,
  size: 0.62,
  thing: true,
  draw(g, f) {
    const wood = '#B57E50',
      dark = '#8D6A48',
      band = '#E6B748',
      band2 = '#CF9C35';
    if (f === 2) {
      // the lid thrown back: its inside, dark, standing up behind the box
      piece(
        g,
        dark,
        round(
          [
            [30, 82],
            [36, 26],
            [134, 26],
            [140, 82]
          ],
          8
        )
      );
      ink(
        g,
        '#7A5A3E',
        round(
          [
            [40, 78],
            [45, 34],
            [125, 34],
            [130, 78]
          ],
          6
        )
      );
      for (const x of [58, 112]) piece(g, band2, C(x, 30, x + (x < 85 ? -2 : 2), 80, 6), 0.4);
      // the inside of the box, and the gold heaped in it
      piece(g, '#5E4330', E(85, 86, 56, 9), 0.3);
      for (const [x, y, r] of [
        [56, 84, 10],
        [74, 79, 11],
        [94, 78, 11],
        [113, 83, 10],
        [84, 72, 9],
        [66, 74, 8],
        [104, 72, 8]
      ]) {
        piece(g, band, E(x, y, r, r * 0.8), 0.5);
        ink(g, '#F6E39A', E(x - r * 0.3, y - r * 0.25, r * 0.35, r * 0.25));
      }
      for (const [x, y, r] of [
        [30, 22, 9],
        [146, 30, 8],
        [86, 14, 7]
      ])
        piece(g, '#FFF3C4', sparkle(x, y, r), 0.4);
    }
    // the box
    piece(
      g,
      wood,
      round(
        [
          [24, 84],
          [146, 84],
          [144, 146],
          [26, 146]
        ],
        8
      )
    );
    ink(g, '#A06E45', C(30, 108, 140, 108, 1.6));
    ink(g, '#A06E45', C(30, 128, 140, 128, 1.6)); // its planks
    if (f !== 2) {
      // the lid, round on top (lifted a little and tipped back in frame 1, gold glowing in the slit)
      const up = f === 1 ? 12 : 0;
      if (f === 1)
        piece(
          g,
          '#F6E39A',
          S([
            [30, 86],
            [140, 86],
            [138, 70],
            [32, 70]
          ]),
          0.3
        );
      piece(
        g,
        dark,
        S([
          [22, 88 - up],
          [20, 60 - up],
          [40, 36 - up - (f === 1 ? 4 : 0)],
          [130, 36 - up - (f === 1 ? 4 : 0)],
          [150, 60 - up],
          [148, 88 - up]
        ])
      );
      ink(g, '#7E5C3E', C(30, 70 - up, 140, 70 - up, 1.6));
      for (const x of [56, 114]) piece(g, band, C(x, 44 - up, x, 86 - up, 7), 0.5);
      if (f === 1)
        for (const [x, y, r] of [
          [26, 62, 8],
          [144, 58, 9],
          [86, 30, 7]
        ])
          piece(g, '#FFF3C4', sparkle(x, y, r), 0.4);
    }
    // the bands down the box, the rim where the lid shuts, the lock
    for (const x of [56, 114]) piece(g, band, C(x, 88, x, 142, 7), 0.5);
    piece(g, band2, C(26, 88, 144, 88, 5), 0.5);
    piece(
      g,
      band,
      round(
        [
          [74, 84],
          [96, 84],
          [96, 110],
          [74, 110]
        ],
        5
      ),
      0.6
    );
    ink(g, '#4B3D3D', E(85, 94, 3.6, 3.6));
    ink(g, '#4B3D3D', C(85, 95, 85, 103, 1.8));
  }
};

/** the spade, the holes, and the treasure under the shells. `sandOk(x, z)`: open sand where a hole may be (the set's measure);
 *  `y`: the sand's height. (Oscar, 2026-11-30: "the whole interaction with the shovel is weird ... shovelling should have a
 *  better mechanic"; and on putting it down: "by clicking on the shovel itself? so clicking on ground it digs then"; then
 *  2026-12-01: "holding the shovel is weird as fuck ... its just randomly floating next to her ... when i had to dig three
 *  times for the treasure chest i was getting quite frustrated"):
 *    the spade     stands upright in the sand by the sandcastle, a sparkle now and then until she has had it. A tap: she
 *                  picks it up
 *    holding it    one hand low on the shaft while walking, two hands apart to lift the sand
 *    a tap on sand she walks there and digs a whole hole in one go: three scoops. She lifts the spade, pushes it in with her
 *                  whole weight, heaves the load up, leans back from it a moment, turns round and throws it on the heap
 *                  behind her (Oscar, 2026-12-23: as the girl in the village's playground does, "because right now it
 *                  sucks"). The sand itself is sandfield.js: what the scoop takes out of the hole is what flies through the
 *                  air and lands on the heap, and she walks down into the one and over the other. A tap on the same hole
 *                  while she digs is one scoop more, a tap further on is the next hole.
 *                  The stick and the arrows walk without digging. A finished hole now and then has something in it: a
 *                  crab that scuttles off, a lost sock, a coin. After a good minute the wind levels hole and
 *                  heap again
 *    the shells    a tap on it without the spade: she thinks of it. With it she digs there, a little film:
 *                  on the second scoop the chest's lid shows, on the third it pops up out of the sand. She sticks the
 *                  spade in the sand, the lid lifts, opens: gold, and the snorkel flies to her
 *    putting down  a tap on her (or on the spade in her hands): she sticks it upright in the sand where she stands. Off the
 *                  beach it is back by the sandcastle the next time (the beach is built again) */
/** how long each drawing of her digging is held (GRAAF, kids.js), in seconds: a slow push, a heave, a wait with the load, a quick
 *  throw, a breath */
const HELD = [0.1, 0.13, 0.06, 0.07, 0.17, 0.15, 0.09, 0.1, 0.17, 0.11, 0.05, 0.08, 0.15, 0.1, 0.09],
  // (the drawings in which something happens: the blade goes in, all the way in, breaks the sand loose, has it out, she has
  // turned round, it flies)
  IN = 2,
  DEEP = 3,
  LOOSE = 5,
  OUT = 6,
  TURN = 9,
  THROW = 11,
  // from her middle to the middle of the hole, and to the heap behind her
  REACH = 0.72,
  BEHIND = 1.42,
  // each scoop: how wide and how deep a bite, and where in the hole
  BITES = [
    [0.27, 0.15, 0, 0],
    [0.33, 0.16, 0.05, 0.03],
    [0.38, 0.16, -0.01, -0.02]
  ];
export function digging(S, x, z, y, cross, sandOk, sand) {
  const { girl, uni, sfx } = S,
    me = {},
    spade = S.figure('schep', SPADE),
    chest = S.figure('schatkist', CHEST),
    think = bubbleOver(S, 'gedachte-schep', SPADE, 0, 1.0);
  spade.thing = chest.thing = true;
  chest.g.visible = false;
  const gH = (1 - GRIP / SPADE.h) * spade.H,
    SCOOPS = 3;
  let at = S.at([x, z]),
    held = false,
    digs = 0,
    found = [],
    dig = null,
    treasure = false,
    used = false,
    glint = 0,
    lean = 0,
    grip = CARRY,
    putting = null,
    queued = null,
    turnBack = null,
    primed = 0,
    primedFor = null,
    box = null;
  const holes = [],
    present = gift(S, 'duikbril-schat', SNORKEL, true),
    [ox, oz] = S.at([0, 0]);
  // The treasure's mark: a wind-scoured patch in a closed ring of scallops. They lie there before she digs and while she digs,
  // each on the sand as it is there; what a hole, a heap or the chest covers is gone (ringStep).
  const site = S.at(cross),
    shells = new THREE.Group();
  shells.visible = false;
  shells.userData.live = true;
  shells.position.set(cross[0], y + 0.009, cross[1]);
  S.root.add(shells);
  const patch = slab(blob(0, 0, 0.6, 0.54, 742), 0, 0.009, paper('#dfbd85'), whiteEdge);
  shells.add(patch);
  // a fan with a scalloped rim, its hinge to the middle of the ring
  const fan = (w, d) => [
    [-0.035, d * 0.5],
    ...Array.from({ length: 21 }, (_, i) => {
      const a = -1.15 + (i / 20) * 2.3,
        r = 1 - 0.09 * Math.abs(Math.sin((i / 20) * Math.PI * 5 + Math.PI / 2));
      return [Math.sin(a) * w * r, d * 0.5 - Math.cos(a * 0.8) * d * r];
    }),
    [0.035, d * 0.5]
  ];
  const RING = 14,
    COLS = [
      ['#f2ae93', '#f8cdb9'],
      ['#fff2d6', '#f3d9a8'],
      ['#e58f86', '#f4b9a8']
    ],
    scallops = Array.from({ length: RING }, (_, i) => {
      const a = (i / RING) * Math.PI * 2 + Math.sin(i * 2.3) * 0.05,
        r = 1 + Math.sin(i * 1.7) * 0.03,
        big = 1 + Math.sin(i * 4.1) * 0.12,
        g = new THREE.Group(),
        [under1, over1] = COLS[i % 3];
      g.add(slab(fan(0.16 * big, 0.27 * big), 0.025, 0.025, paper(under1), whiteEdge));
      g.add(slab(fan(0.1 * big, 0.18 * big), 0.037, 0.012, paper(over1), edgeMat));
      g.position.set(Math.sin(a) * 0.88 * r, 0, -Math.cos(a) * 0.86 * r);
      // (leaning up out of the sand towards whoever looks: flat on the ground only their rims showed)
      g.rotation.set(0.6, -a, 0, 'XYZ');
      shells.add(g);
      return g;
    });
  /** the ring lies there from the lost star until the chest is up and she has gone: never away before her eyes */
  const ringStep = () => {
    if (!treasure) shells.visible = there();
    else if (shells.visible && !box && Math.hypot(girl.x - site[0], girl.z - site[1]) > 10) shells.visible = false;
    if (!shells.visible) return;
    for (const g of scallops) {
      const lx = cross[0] + g.position.x,
        lz = cross[1] + g.position.z,
        up = lies(lx + ox, lz + oz);
      g.position.y = up + 0.055;
      g.visible =
        Math.abs(up) < 0.06 && !(chest.g.visible && treasure && Math.hypot(chest.x - ox - lx, chest.z - oz - lz) < 0.3);
    }
  };
  const down = spot => {
    putting = { x: spade.x, y: spade.y, z: spade.z, a: lean, t: 0 };
    held = false;
    dig = queued = null;
    girl.poseName = null;
    at = spot || [girl.x + girl.face * 0.4, girl.z + 0.12];
    sfx.thud();
    S.confetti(at[0], y + 0.1, at[1], [SAND_H, '#e2c58a'], 6, undefined, 1.2);
  };
  const take = () => {
    S.hands.take(me, down);
    held = true;
    putting = null;
    used = true;
    girl.face = 1;
    sfx.hop();
  };
  /** a tap while she digs: one scoop more */
  const another = () => {
    dig.many = Math.min(dig.many + 1, dig.scoop + 4);
    sand.crumbs(dig.o.x - ox, lies(dig.o.x, dig.o.z), dig.o.z - oz, 5, 1);
    sfx.scoop();
  };
  spade.onTap = () => {
    if (S.playing()) return;
    if (held) {
      // (her blade is in the hole: a tap there is a tap on the hole)
      if (dig) {
        another();
        return;
      }
      S.hands.free(me);
      down();
      return;
    }
    S.walkThen(at[0] - 0.35, at[1] + 0.1, take, 0.9);
  };
  /** the spade in her hands: its grip where her hands are, leaning `a` about its blade's tip (the card's foot), a little
   *  behind her card (`back`, towards the camera when less than 0) so her hands are seen round the grip */
  const inHands = (a, back, atGrip = GRIP) => {
    grip = atGrip;
    spade.with = girl;
    spade.setFrame(grip === CARRY && girl.view !== 'back' ? (girl.kid === 'anna' ? 1 : 2) : 0);
    const length = (1 - grip / SPADE.h) * spade.H;
    const h = S.hand(),
      phi = spade.g.rotation.y,
      cam = phi / 0.85,
      dx = -length * Math.sin(a);
    spade.x = h.x - dx * Math.cos(phi) - back * Math.sin(cam);
    spade.z = h.z + dx * Math.sin(phi) - back * Math.cos(cam);
    spade.floatY = spade.y = h.y - length * Math.cos(a);
    spade.lean = lean = a;
    spade.face = girl.face;
    // (at once, not on the next frame: she has already moved this frame, and the spade would trail her hands)
    spade.g.position.set(spade.x, spade.y, spade.z);
    spade.g.rotation.z = a;
  };
  /** how far the grip on the card is from her hands, in the world (for the tests: it should be about nothing) */
  const gripGap = () => {
    if (!held) return null;
    spade.g.updateMatrixWorld(true);
    const p = spade.point([SPADE.w / 2, grip]),
      h = S.hand();
    return +Math.hypot(p.x - h.x, p.y - h.y).toFixed(3);
  };
  /** how high the sand lies at a spot, the world's measure */
  const lies = (wx, wz) => sand.at(wx - ox, wz - oz);
  /** her drawing number n of the digging, at once, and the spade where that drawing has her hands */
  const show = n => {
    girl.view = 'side';
    girl.poseName = 'graaf';
    girl.stroke = n;
    girl.setFrame(n, 'side');
    girl.mesh.scale.x = girl.face;
    girl.pose.rotation.z = 0;
  };
  const inDrawing = load => {
    const f = girl,
      p = kidPoints(f.kid, 'side', 'graaf', f.stroke),
      a = GRAAF[f.stroke][4] * f.face,
      phi = spade.g.rotation.y,
      cam = phi / 0.85;
    f.g.updateMatrixWorld(true);
    const h = f.point(p.hold),
      dx = gH * Math.sin(a);
    grip = GRIP;
    spade.with = f;
    spade.setFrame((f.kid === 'anna' ? 3 : 5) + (load ? 1 : 0));
    spade.face = f.face;
    spade.mesh.scale.x = f.face;
    spade.x = h.x + dx * Math.cos(phi) + 0.03 * Math.sin(cam);
    spade.z = h.z - dx * Math.sin(phi) + 0.03 * Math.cos(cam);
    spade.floatY = spade.y = h.y - gH * Math.cos(a);
    spade.lean = lean = a;
    spade.g.position.set(spade.x, spade.y, spade.z);
    spade.g.rotation.z = a;
  };
  /** where the blade is (a little up from its tip), in the world */
  const bladeAt = () => {
    const k = 0.16 * spade.H,
      phi = spade.g.rotation.y,
      dx = -k * Math.sin(lean);
    return [spade.x + dx * Math.cos(phi), spade.floatY + k * Math.cos(lean), spade.z - dx * Math.sin(phi)];
  };
  // a hole and the heap of what came out of it, on either side of where she stands
  const hole = p => {
    const o = { ...p, deep: 0, pile: 0, age: 0 };
    holes.push(o);
    if (holes.length > 9) holes[0].age = Math.max(holes[0].age, LASTS);
    return o;
  };
  const LASTS = 80; // (then the wind levels it)
  /** may a hole or a heap (r wide) be here (the world's measure): on open sand all round, clear of what stands there */
  const room = (wx, wz, r) => {
    const lx = wx - ox,
      lz = wz - oz;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      if (!sandOk(lx + Math.cos(a) * r, lz + Math.sin(a) * r)) return false;
    }
    return !S.solids.some(q => q.r && Math.hypot(q.x - lx, q.z - lz) < q.r + r);
  };
  /** a shell of the row along the slope lies where the hole would be: it would hang over it */
  const shellsLie = (wx, wz) => sand.lying.some(([a, b]) => Math.hypot(a - wx + ox, b - wz + oz) < 0.44);
  /** the nearest spot to (wx, wz) where there is room for a hole */
  const nearest = (wx, wz) => {
    for (let r = 0; r < 0.75; r += 0.12)
      for (let k = 0; k < (r ? 12 : 1); k++) {
        const x1 = wx + Math.cos((k / 12) * Math.PI * 2) * r,
          z1 = wz + Math.sin((k / 12) * Math.PI * 2) * r;
        if (room(x1, z1, 0.3) && !shellsLie(x1, z1)) return [x1, z1];
      }
    return null;
  };
  /** which side of the hole she stands on, and where behind her the heap comes: where there is room, the sand is flat, and
   *  best the side she comes from */
  const layOut = (hx, hz) => {
    const from = girl.x < hx ? 1 : -1;
    let best = null;
    for (const dir of [from, -from])
      for (const dz of [0, -0.3, 0.3, -0.55]) {
        const sx = hx - dir * REACH,
          sz = hz + 0.03,
          px = sx - dir * BEHIND * (dz ? 0.95 : 1),
          pz = sz + dz,
          h = S.heightAt(sx, sz);
        const score =
          (h !== null && S.free(sx, sz, h) ? 0 : -20) +
          (room(px, pz, 0.34) ? 0 : -8) -
          Math.abs(lies(sx, sz)) * 30 -
          (dir === from ? 0 : 2) -
          Math.abs(dz) * 2;
        if (!best || score > best.score) best = { score, dir, x: hx, z: hz, sx, sz, px, pz };
      }
    return best;
  };
  // (the treasure is there only once they have seen the lost star from the lighthouse: before that they need no snorkel, and
  // the spade digs up crabs and socks. Oscar, 2026-12-22)
  const there = () => S.quest.stage !== 'baby' || starPast(S.gear, 'seen');
  const under = o => {
    const [cx, cz] = site;
    return !treasure && there() && Math.hypot(o.x - cx, o.z - cz) < 1.0;
  };
  // the film at the shells: the camera comes in on the hole while she digs and the chest comes up
  const film = {
    cinema: true,
    look: [0, 0],
    rate: 1.2,
    shot: { span: 6.2, tall: 4.4, rise: 0.22, riseTall: 0.32, ly: 0.45, fx: 1, fz: 1, lag: 1, dof: 0.8, range: 2.6 },
    step() {}
  };
  // a tap on the sand: walk there and dig a hole (the stage asks every set first: S.groundTap)
  const startDig = (wx, wz) => {
    // (the channel's dam: hole and heap have their own places there)
    const own = special?.(wx, wz);
    let o = own || holes.find(q => q.age < LASTS && Math.hypot(q.x - wx, q.z - wz) < 0.45);
    const [cx, cz] = site;
    if (!o && !treasure && there() && Math.hypot(wx - cx, wz - cz) < 1.0) [wx, wz] = [cx, cz];
    else if (!o) [wx, wz] = nearest(wx, wz) || [wx, wz];
    const p = o || layOut(wx, wz);
    S.walkThen(
      p.sx,
      p.sz,
      () => {
        if (!held || dig) return;
        if (!o) o = hole(p);
        o.age = 0;
        if (own) own.begin?.();
        // (exactly there: the blade must come down in the hole)
        dig = {
          o,
          n: 14,
          t: 0,
          scoop: 0,
          many: SCOOPS,
          cross: under(o),
          slip: [o.sx - girl.x, o.sz - girl.z],
          taken: 0
        };
        girl.face = o.dir;
        show(14);
        if (dig.cross) {
          film.look = [(girl.x + o.x) / 2, o.z];
          S.play(film);
        }
      },
      0.12
    );
  };
  /** she wants a spade there and has none: she goes and thinks of it, and it glints */
  const wish = (x, z, face) =>
    S.walkThen(
      x,
      z,
      () => {
        girl.face = face;
        think.show(3, girl);
        sfx.rustle();
        S.confetti(at[0], y + spade.H * 0.85, at[1] + 0.05, ['#fff3c4', '#f2c65c', '#fbf5ea'], 14, S.starGeo, 1.6);
      },
      0.2
    );
  let special = null;
  const groundTap = (wx, wz, fromHer = 99) => {
    if (S.playing()) return false;
    if (dig) {
      if (!held) return false;
      // (she has heard: a scoop more, or there next, as soon as this load is off her spade)
      if (fromHer < 34 || Math.hypot(wx - dig.o.x, wz - dig.o.z) < 0.5) {
        another();
        return true;
      }
      if (special?.(wx, wz) || sandOk(wx - ox, wz - oz)) queued = [wx, wz];
      else return true;
      sand.crumbs(wx - ox, lies(wx, wz), wz - oz, 5, 1);
      sfx.scoop();
      return true;
    }
    const lx = wx - ox,
      lz = wz - oz;
    const [cx, cz] = site;
    if (!held) {
      // the shells without the spade: she goes there and thinks of it. Fetching it is her own doing
      const own = special?.(wx, wz);
      if (own) {
        wish(own.sx, own.sz, own.dir);
        return true;
      }
      if (treasure || !shells.visible || Math.hypot(wx - cx, wz - cz) > 0.9) return false;
      wish(cx + 0.95, cz + 0.25, -1);
      return true;
    }
    if (!special?.(wx, wz) && !sandOk(lx, lz)) return false;
    // (a tap on her puts the spade down: the ground is asked before what is near the finger, so leave her the taps on her)
    if (fromHer < 34) return false;
    startDig(wx, wz);
    return true;
  };
  S.groundTap(groundTap);
  // one scoop's moment in the hole: the hole deeper (and under the shells the chest closer)
  const deeper = o => {
    o.deep = Math.min(3, o.deep + 1);
    o.age = 0;
    digs++;
    if (!dig || !dig.cross) return;
    chest.g.visible = o.deep >= 2;
    chest.x = o.x;
    chest.z = o.z - 0.06;
    chest.face = 1;
    chest.setFrame(0);
    chest.floatY = chest.y = y - chest.H * 0.62;
    if (o.deep === 2) {
      sfx.brass();
      S.confetti(o.x, y + 0.2, o.z, ['#f2c65c', '#fbf5ea'], 6, S.starGeo, 1.4);
    } // clonk: there is something down there!
  };
  // a finished hole: now and then something in it
  let sockless = 0;
  const finds = o => {
    const r = Math.random();
    // (the father on his towel has one bare foot: until his sock is found it is in one hole in three, and surely in the
    // fourth, beachkit.js)
    if (!S.gear.paSok && ++sockless && (sockless >= 4 || Math.random() < 0.34)) {
      sockless = 0;
      found.push('sok');
      S.dropFrom('sok', o.x - ox + o.dir * 0.5, o.z - oz, y + 0.15, 'sand');
      return;
    }
    if (r < 0.3) {
      found.push('krab');
      popUp('krab', o);
    } else if (r < 0.45) {
      found.push('sok');
      S.dropFrom('sok', o.x - ox + o.dir * 0.5, o.z - oz, y + 0.15, 'sand');
    } else if (r < 0.6) {
      found.push('munt');
      S.coins.earn(o.x, y + 0.3, o.z, 1);
    }
  };
  /** where the chest comes down: on the hole's far side, or a bit behind or before it, clear of who stands there */
  const beside = o => {
    const spots = [0, -0.35, 0.3, -0.7].map(dz => [o.x + o.dir * (0.86 - Math.abs(dz) * 0.3), o.z - 0.06 + dz]),
      clear = ([a, b]) =>
        room(a, b, 0.3) &&
        !S.everyone().some(
          f =>
            f !== chest &&
            f !== spade &&
            f.g.visible &&
            f.H > 0.15 &&
            Math.abs(f.x - a) < 0.75 &&
            Math.abs(f.z - b) < 0.35
        );
    return spots.find(clear) || spots[0];
  };
  // the chest out of the sand: it pops up, sits, the lid lifts, opens; then the snorkel and the coins
  const chestStep = dt => {
    box.t += dt;
    const t = box.t,
      [wx, wz] = [chest.x, chest.z];
    if (t < 0.5) {
      // up out of the hole, and down on the sand on its far side
      const k = t / 0.5;
      chest.x = box.x + (box.to[0] - box.x) * k;
      chest.z = box.z + (box.to[1] - box.z) * k;
      chest.floatY = chest.y = y - chest.H * 0.62 * (1 - k) + Math.sin(k * Math.PI) * 0.45 - 0.03 * k;
    } else chest.floatY = chest.y = y - 0.03;
    if (t > 0.5 && t - dt <= 0.5) {
      sfx.thud();
      S.confetti(wx, y + 0.15, wz, [SAND_H, '#e2c58a'], 10, undefined, 1.6);
    }
    if (t > 0.9 && t - dt <= 0.9) down([girl.x - box.dir * 0.35, girl.z - 0.35]);
    if (t > 1.5 && t - dt <= 1.5) {
      chest.setFrame(1);
      sfx.hinge();
    }
    if (t > 2.1 && t - dt <= 2.1) {
      chest.setFrame(2);
      sfx.hello();
      S.confetti(wx, y + 0.6, wz, ['#f2c65c', '#fbf5ea', SAND_H], 18, S.starGeo, 2.2);
    }
    if (t > 3.0 && !box.gave) {
      box.gave = true;
      if (S.playing() === film) S.stopPlay();
      S.hands.free(me);
      if (!S.gear.snorkel)
        present([wx, y + 0.45, wz], () => {
          S.gear.snorkel = true;
          S.coins.reward('snorkel', girl.x, girl.y + 1.1, girl.z);
          S.coins.earn(wx, y + 0.6, wz, 3);
        });
      else S.coins.earn(wx, y + 0.6, wz, 5);
    }
    if (t > 30) {
      chest.g.visible = false;
      box = null;
    }
  };
  // what comes up out of a hole: a crab that scuttles off sideways (a lost sock is a thing she can carry: S.dropFrom)
  const crab = S.figure('schep-krab', ANIMALS2.krab);
  let up = null;
  for (const f of [crab]) {
    f.g.visible = false;
    f.thing = true;
  }
  crab.act = tick => crab.setFrame(up && up.f === crab ? Math.floor(tick / 3) % 3 : 0);
  const popUp = (kind, o) => {
    const f = crab;
    f.g.visible = true;
    f.x = o.x;
    f.z = o.z + 0.05;
    f.y = y + lies(f.x, f.z);
    f.floatY = undefined;
    f.hopV = 3.4;
    up = { f, t: 0, dir: o.dir };
    sfx.peep();
  };
  const ease = k => {
    k = Math.max(0, Math.min(1, k));
    return k * k * (3 - 2 * k);
  };
  // The blade hangs just clear of her toes. Turn it through vertical as she changes direction.
  const carry = dt => {
    const side = girl.view === 'side' ? girl.face : girl.view === 'front' ? 1 : -1;
    const angle = side * (girl.view === 'side' ? 0.84 : 0.54);
    const step = Math.min(0.42, dt * 9);
    inHands(lean + Math.max(-step, Math.min(step, angle - lean)), -0.045, CARRY);
  };
  // a dig, drawing after drawing (GRAAF), each held for its time
  const digStep = dt => {
    const d = dig,
      o = d.o;
    d.t += dt;
    // (the last hand's width to her place, as she lifts the spade)
    const k = Math.min(1, dt / 0.08);
    for (const [i, ax] of ['x', 'z'].entries()) {
      girl[ax] += d.slip[i] * k;
      d.slip[i] *= 1 - k;
    }
    girl.g.position.x = girl.x;
    girl.g.position.z = girl.z;
    while (dig === d && d.t >= HELD[d.n]) {
      d.t -= HELD[d.n];
      enter(d, o, (d.n + 1) % HELD.length);
    }
    if (dig === d) inDrawing(d.n >= LOOSE && d.n < THROW);
  };
  const enter = (d, o, n) => {
    if (n === 0 && d.started) {
      // a load done
      d.scoop++;
      if (d.scoop >= d.many || queued) {
        endDig(d, o);
        return;
      }
    }
    d.started = true;
    d.n = n;
    girl.face = n >= TURN ? -o.dir : o.dir;
    show(n);
    const [r, deep, ax, az] = BITES[Math.min(d.scoop, 2)],
      bx = o.x - ox + ax * o.dir,
      bz = o.z - oz + az;
    if (n === IN) {
      sfx.scoop();
      sand.crumbs(bx - o.dir * 0.04, sand.at(bx, bz), bz + 0.03, 4, 0.7);
    } else if (n === DEEP) sfx.thud(0.6);
    else if (n === LOOSE || n === OUT) {
      // it breaks loose, and out it comes, the hole with it
      if (n === LOOSE) {
        if (d.cross) patch.visible = false;
        deeper(o);
        sfx.rustle(0.7);
      }
      d.taken += sand.scoop(bx + (n === OUT ? 0.03 * o.dir : 0), bz, r * (n === OUT ? 1 : 0.8), deep * 0.55);
      // (a little falls back over the rim all round)
      const spill = d.taken * 0.1;
      d.taken -= spill;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6 + Math.random() * 0.12) * Math.PI * 2;
        sand.pour(bx + Math.cos(a) * r * 1.22, bz + Math.sin(a) * r * 1.1, spill / 6, 0.7);
      }
      const [wx, wy, wz] = bladeAt();
      sand.crumbs(
        wx - ox,
        Math.max(sand.at(bx, bz), wy - y),
        wz - oz,
        n === OUT ? 7 : 5,
        n === OUT ? 0.6 : 1.3,
        0.8,
        0.4
      );
    } else if (n === THROW) {
      inDrawing(false);
      const [wx, wy, wz] = bladeAt();
      sand.throw([wx - ox, wy - y, wz - oz], [o.px - ox, o.pz - oz], d.taken, 0.56, 0.8);
      d.taken = 0;
      o.pile = Math.min(3, o.pile + 1);
      sfx.swish ? sfx.swish(0.5) : sfx.hop();
      thumps.push(0.5);
    }
  };
  const thumps = []; // (the loads on their way: when each lands)
  const endDig = (d, o) => {
    dig = null;
    // (she looks at her heap a moment, and then turns to the hole, the spade swinging round before her)
    turnBack = { t: 0.35, face: o.dir };
    girl.poseName = 'spade';
    girl.setFrame(0, 'side');
    girl.mesh.scale.x = girl.face;
    lean = GRAAF[14][4] * girl.face;
    if (d.cross && d.scoop >= SCOOPS) {
      treasure = true;
      found.push('schat');
      S.coins.had('schat', true);
      box = { t: 0, x: chest.x, z: chest.z, dir: o.dir, to: beside(o) };
      sfx.hello();
    } else if (o.done) o.done(d.scoop >= SCOOPS);
    else if (d.scoop >= SCOOPS) finds(o);
    if (queued) {
      const q = queued;
      queued = null;
      startDig(...q);
    }
  };
  /** her unicorn stands where the heap or the hole comes: it steps aside, up behind her */
  const makeWay = dt => {
    const o = dig.o;
    if (!uni || !uni.g.visible || uni.away || uni.busy || S.riding?.()) return;
    // (clear of the hole, and of the whole way the sand flies, from her to the heap)
    const wx = o.px - o.sx,
      wz = o.pz - o.sz,
      k = Math.max(0, Math.min(1, ((uni.x - o.sx) * wx + (uni.z - o.sz) * wz) / (wx * wx + wz * wz || 1))),
      off = Math.min(
        Math.hypot(uni.x - o.sx - wx * k, uni.z - o.sz - wz * k) - 0.95,
        Math.hypot(uni.x - o.x, uni.z - o.z) - 0.75
      );
    if (off > 0 && !dig.uniTo) return;
    dig.uniTo ||= [
      [o.sx + o.dir * 0.4, o.sz - 1.3],
      [o.sx - o.dir * 0.3, o.sz + 1.0],
      [o.px - o.dir * 1.3, o.pz - 0.3],
      [o.sx - o.dir * 0.3, o.sz - 1.15]
    ].find(([a, b]) => S.heightAt(a, b) !== null && S.free(a, b, S.heightAt(a, b))) || [uni.x, uni.z];
    uni.stay = 0.5;
    const dx = dig.uniTo[0] - uni.x,
      dz = dig.uniTo[1] - uni.z,
      l = Math.hypot(dx, dz);
    if (l < 0.05) return;
    const st = Math.min(l, 2.2 * dt);
    uni.x += (dx / l) * st;
    uni.z += (dz / l) * st;
    uni.dirX = dx / l;
    uni.dirZ = dz / l;
    if (Math.abs(dx) > 0.1) uni.face = Math.sign(dx);
    uni.walking = true;
  };
  return {
    tap: groundTap,
    /** fn(wx, wz) gives a hole of its own there: { x, z, dir, sx, sz, px, pz (the world's measure), begin(), done(whole) }, or null */
    special: fn => (special = fn),
    state: () => ({
      held,
      digs,
      found,
      treasure,
      holes: holes.length,
      deep: holes.map(o => o.deep),
      at,
      cross: site,
      spade: [spade.x, spade.z],
      digging: !!dig,
      scoop: dig ? dig.scoop + 1 : 0,
      many: dig ? dig.many : 0,
      stroke: dig ? dig.n : null,
      next: queued,
      // (how deep and how high, from the sand itself)
      sand: holes.map(o => [sand.range(o.x - ox, o.z - oz, 0.4)[0], sand.range(o.px - ox, o.pz - oz, 0.4)[1]]),
      heaps: holes.map(o => [o.px, o.pz]),
      field: sand.state(),
      lean: +lean.toFixed(2),
      grip: gripGap(),
      chest: chest.g.visible ? { frame: chest.frame, y: +(chest.y - y).toFixed(2), at: [chest.x, chest.z] } : null
    }),
    step({ dt, time }) {
      think.step(dt);
      if (held) think.hide();
      // (the snorkel is hers already: no clue needed)
      if (S.gear.snorkel) treasure = true;
      ringStep();
      if (dig && girl.walking && S.playing() !== film) {
        // (she was sent off somewhere else: what is on the spade falls where she stood)
        if (dig.taken) sand.pour(dig.o.px - ox, dig.o.pz - oz, dig.taken);
        dig.o.done?.(false);
        dig = queued = null;
        girl.poseName = null;
      }
      // (her drawings with the spade are made ahead while she holds it, one a frame: the first scoop must not stutter)
      const look = girl.kid + '|' + JSON.stringify(girl.wear);
      if (held && look !== primedFor) {
        primedFor = look;
        primed = 0;
      }
      if (held && primed < GRAAF.length) girl.prime(primed++, 'graaf');
      if (held) {
        if (dig) {
          makeWay(dt);
          digStep(dt);
          // (done this very frame: the spade goes along with her hands at once)
          if (!dig && held) carry(dt);
        } else {
          if (!S.playing() || S.playing() === film) girl.poseName = 'spade';
          if (turnBack && (girl.walking || (turnBack.t -= dt) <= 0)) {
            if (!girl.walking) girl.face = turnBack.face;
            turnBack = null;
          }
          carry(dt);
        }
      } else {
        if (spade.frame) spade.setFrame(0);
        if (putting) {
          const k = ease((putting.t += dt) / 0.36);
          spade.x = putting.x + (at[0] - putting.x) * k;
          spade.z = putting.z + (at[1] - putting.z) * k;
          spade.floatY = spade.y = putting.y + (y - 0.16 + lies(...at) - putting.y) * k + Math.sin(k * Math.PI) * 0.14;
          spade.lean = lean = putting.a + (0.08 - putting.a) * k;
          if (k === 1) putting = null;
        } else {
          spade.with = null;
          spade.x = at[0];
          spade.z = at[1];
          spade.floatY = spade.y = y - 0.16 + lies(...at);
          spade.lean = lean = 0.08;
        }
        spade.face = 1; // (upright, its blade pushed into the sand)
        if (!used) {
          glint -= dt;
          if (glint <= 0) {
            glint = 1.6;
            S.confetti(at[0], y + spade.H * 0.85, at[1] + 0.05, ['#fff3c4', '#f2c65c', '#fbf5ea'], 4, S.starGeo, 1.2);
          }
        }
      }
      for (let i = thumps.length - 1; i >= 0; i--)
        if ((thumps[i] -= dt) <= 0) {
          thumps.splice(i, 1);
          sfx.thud(0.45);
        }
      // whoever walks over a heap treads it down
      const zus = S.zus?.();
      for (const f of [girl, S.riding?.() ? null : uni, zus && zus.out ? zus : null])
        if (f && f.walking && !(f.lift > 0.05)) sand.tread(f.x - ox, f.z - oz, dt);
      // the wind fills the holes in again, slowly
      for (const o of [...holes]) {
        if (dig && dig.o === o) continue;
        o.age += dt;
        if (o.age < LASTS) continue;
        // (not while a newer one lies right beside it)
        if (
          holes.some(
            q =>
              q !== o &&
              q.age < LASTS &&
              Math.min(
                ...[
                  [q.x, q.z],
                  [q.px, q.pz]
                ].flatMap(([a, b]) => [Math.hypot(a - o.x, b - o.z), Math.hypot(a - o.px, b - o.pz)])
              ) < 1.5
          )
        )
          continue;
        o.gone = (o.gone || 0) + dt;
        const k = o.gone > 5 ? 1 : 1 - Math.exp(-1.2 * dt);
        sand.level(o.x - ox, o.z - oz, 1, k);
        sand.level(o.px - ox, o.pz - oz, 1.05, k);
        if (k === 1) holes.splice(holes.indexOf(o), 1);
      }
      sand.step(dt);
      if (box) chestStep(dt);
      if (up) {
        up.t += dt;
        if (up.f === crab) {
          if (up.t > 0.6) {
            crab.x += up.dir * dt * 1.4;
            crab.face = up.dir;
          }
          if (up.t > 3.4) {
            crab.g.visible = false;
            up = null;
          }
        }
      }
    }
  };
}

/** the seal's ball: a beach ball at `ballAt` (the set's measure, height `y`), and the seal it is kicked to */
export function sealBall(S, theSeal, ballAt, y) {
  const { girl, sfx } = S,
    b = ball(S, ballAt[0], y, ballAt[1], undefined, 'strandbal'),
    sf = theSeal.f;
  let kicks = b.kicks,
    mode = null,
    t = 0,
    from = null,
    to = null,
    catches = 0,
    H0 = y;
  const own = sf.act;
  sf.act = tick => {
    if (mode === 'fly' || mode === 'hold') sf.setFrame(mode === 'hold' ? 2 : 0);
    else if (mode === 'back') sf.setFrame(1);
    else own(tick);
  };
  const nose = () => [sf.x + sf.face * sf.W * 0.3, sf.z + 0.05, (sf.y || 0) + sf.H * 0.95];
  return {
    ball: b,
    state: () => ({ mode, catches, kicks: b.kicks, at: [b.x, b.z] }),
    step({ dt }) {
      if (!mode) {
        b.step(dt);
        if (b.kicks !== kicks) {
          kicks = b.kicks;
          const [nx, nz] = nose(),
            dx = nx - b.x,
            dz = nz - b.z,
            d = Math.hypot(dx, dz),
            v = Math.hypot(b.vx, b.vz) || 1;
          if (d < 7 && (b.vx * dx + b.vz * dz) / (v * d) > 0.55) {
            mode = 'fly';
            t = 0;
            from = [b.x, b.z, b.lift + H0];
            sfx.boing();
          }
        } // towards him: it flies to his nose
        return;
      }
      t += dt;
      const f = b.f;
      if (mode === 'fly' || mode === 'back') {
        const T = mode === 'fly' ? 0.9 : 1.1,
          k = Math.min(1, t / T),
          [nx, nz, ny] = nose();
        if (mode === 'fly') to = [nx, nz, ny];
        const x = from[0] + (to[0] - from[0]) * k,
          z = from[1] + (to[1] - from[1]) * k,
          hy = from[2] + (to[2] - from[2]) * k + Math.sin(k * Math.PI) * 1.4;
        f.x = b.x = x;
        f.z = b.z = z;
        f.floatY = H0;
        f.lift = b.lift = hy - H0;
        f.tilt = b.roll -= dt * 9;
        f.g.visible = true;
        if (k >= 1) {
          if (mode === 'fly') {
            mode = 'hold';
            t = 0;
            catches++;
            sfx.seal();
            S.coins.reward('zeehondbal', nx, ny + 0.6, nz);
          } else {
            mode = null;
            f.floatY = undefined;
            b.lift = 0.05;
            b.vx = b.vy = b.vz = 0;
            sfx.thud();
          }
        }
        return;
      }
      if (mode === 'hold') {
        f.g.visible = false;
        sf.hopV = t < 0.1 ? 1.2 : 0; // (his own drawing has the ball on his nose)
        if (t > 1.5) {
          mode = 'back';
          t = 0;
          f.g.visible = true;
          const [nx, nz, ny] = nose();
          from = [nx, nz, ny];
          to = [girl.x + Math.sign(nx - girl.x) * 0.6, girl.z + 0.1, H0];
          sfx.boing();
          sfx.seal();
        }
      }
    }
  };
}

/** somebody at a cart who gives her something to hold (the ice cream man on the beach, the candy floss lady on the rainbow
 *  island): a tap and she walks up, they make it and hold it out, and it is in her hands. A tap on her and she eats it; a tap
 *  on her unicorn and it gets it. `fr`: their frames { rest, make, give, wave }; `o`: what a tap does while she still holds one
 *  (`again`), the drawing it has just now (`card(it)`), and what happens when it is gone (`gone`) */
export function vendor(S, who, item, x, z, fr, o = {}) {
  const { girl, sfx, uni } = S,
    f = S.figure(who, CARDS3[who]),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  f.face = 1;
  // (she stands in her own cart's solids: her card is her and her cart, watch.js)
  S.solid({ x: x + 0.5, z, r: 0.7, of: [f.name] });
  // (and her own left side: the card is as wide there, and her sister running hide and seek cut through it: seek.js)
  S.solid({ x: x - 0.45, z, r: 0.42, of: [f.name] });
  const it = S.figure(item, CARDS3[item]);
  it.thing = true;
  it.g.visible = false;
  const me = {};
  let mode = null,
    t = 0,
    held = false,
    given = 0,
    eaten = 0;
  const eat = () => {
    held = false;
    o.gone?.();
    it.g.visible = false;
    eaten++;
    girl.poseName = null;
    girl.hopV = 2;
    sfx.chime();
    S.confetti(girl.x, girl.y + 1.1, girl.z, ['#f4a6c4', '#9ed9cf', '#fbf5ea'], 12, S.starGeo, 2);
  };
  S.offer(
    to => {
      if (!held || to !== uni) return null;
      held = false;
      o.gone?.();
      it.g.visible = false;
      S.hands.free(me);
      girl.poseName = null;
      uni.hopV = 3;
      sfx.neigh();
      S.confetti(uni.x, (uni.y || 0) + 1, uni.z, ['#f4a6c4', '#9ed9cf', '#f8dde4'], 12, undefined, 2.2);
      return o.kind || item;
    },
    to => (held && to === uni ? o.kind || item : null)
  );
  f.onTap = () => {
    if (held && o.again) return S.playing() ? undefined : o.again();
    if (S.playing() || mode || held) return;
    S.walkThen(
      wx + 1.4,
      wz + 0.9,
      () => {
        girl.face = -1;
        girl.view = 'side';
        mode = 'make';
        t = 0;
        sfx.click();
      },
      0.8
    );
  };
  f.act = () => f.setFrame(fr[mode || 'rest']);
  /** something takes it out of her hands (the gull on the beach: feathers.js): it is gone, and true if she had one */
  const steal = () => {
    if (!held) return false;
    held = false;
    o.gone?.();
    it.g.visible = false;
    S.hands.free(me);
    girl.poseName = null;
    return true;
  };
  return {
    f,
    steal,
    held: () => held,
    busy: () => mode === 'make' || mode === 'give',
    /** she waves at whoever comes by (the alpaca with her sugar: sugar.js) */
    wave() {
      if (mode) return;
      mode = 'wave';
      t = 0;
    },
    state: () => ({ mode, held, given, eaten, frame: f.frame }),
    step({ dt }) {
      if (mode) {
        t += dt;
        if (mode === 'make' && t > 1.1) {
          mode = 'give';
          t = 0;
          sfx.peep();
        } else if (mode === 'give' && t > 0.6) {
          mode = 'wave';
          t = 0;
          held = true;
          given++;
          S.hands.take(me, eat);
          sfx.hop();
        } else if (mode === 'wave' && t > 1.4) mode = null;
      }
      if (held) {
        if (!S.playing()) {
          girl.poseName = 'hold';
          const h = S.hand();
          it.x = h.x + girl.face * 0.04;
          it.z = h.z + 0.05;
          it.floatY = it.y = h.y - (o.grip || 0.15);
          it.face = girl.face;
          it.with = girl;
          o.card?.(it);
          it.g.visible = true;
        } else it.g.visible = false;
      }
    }
  };
}
/** the ice cream man at his cart (`x`, `z`: where he stands, the set's measure). Asked again while she still holds her cone he
 *  puts another scoop on it, and another: five at most, and it wobbles more with each. The fifth is one too many: the tower
 *  leans, and the top one falls, onto the unicorn's horn, or, when there is no unicorn by her, onto his own nose */
export function iceCream(S, x, z) {
  const { girl, sfx, uni } = S,
    fr = { rest: 0, make: 1, give: 2, wave: 3, more: 1, put: 4, dear: 5, nose: 6, lick: 7 },
    me = vendor(S, 'ijsverkoper', 'ijstoren', x, z, fr, {
      kind: 'ijsje',
      grip: 0.27,
      again: () => more(),
      // (which drawing of the cone: how many scoops, and which way it hangs just now)
      card: it => it.setFrame(n - 2 + (bend > 0.33 ? 4 : bend < -0.33 ? 8 : 0)),
      gone: () => {
        n = 2;
        shake = 0;
        if (mode === 'more' || mode === 'put' || mode === 'dear') mode = null;
      }
    }),
    { f } = me,
    MAX = 5,
    ball = S.figure('ijsbol', CARDS3.ijsbol),
    horn = glued(uni, fr => babyHeadPoint(177, 40, fr), 0.27, [0.5, 0.78], 0.12, 0.018);
  ball.thing = true;
  ball.g.visible = false;
  ball.turns = 0;
  ball.with = f;
  let mode = null, // more | put | dear | nose | lick
    t = 0,
    n = 2, // scoops on her cone
    bend = 0,
    shake = 0,
    wind = 0,
    fly = null, // the scoop in the air
    onHorn = 0,
    horns = 0,
    noses = 0,
    offLater = 0;
  const go = m => {
    mode = m;
    t = 0;
  };
  const near = () => Math.hypot(girl.x - f.x, girl.z - f.z) < 2.6;
  const more = () => {
    if (mode || fly || me.busy()) return;
    if (n >= MAX) return;
    S.walkThen(
      f.x + 1.4,
      f.z + 0.9,
      () => {
        if (mode || fly || !me.held()) return;
        girl.face = -1;
        girl.view = 'side';
        go('more');
        sfx.click();
      },
      0.8
    );
  };
  /** the top of her tower */
  const top = () => {
    const h = S.hand();
    return [h.x + girl.face * 0.04, h.y - 0.27 + (0.155 + (n - 0.4) * 0.0496) * 1.8, h.z + 0.07];
  };
  const throwBall = (from, to, secs, high, then) => {
    fly = { from, to, secs, high, then, t: 0 };
    ball.g.visible = true;
  };
  const uniHere = () =>
    uni.g.visible &&
    !uni.away &&
    !uni.busy &&
    !S.riding() &&
    !uni.perched &&
    Math.hypot(uni.x - girl.x, uni.z - girl.z) < 2.6;
  const drop = () => {
    n--;
    ball.setFrame(MAX - 1);
    shake = 1;
    sfx.whoosh();
    if (uniHere() && !onHorn) {
      throwBall(
        top(),
        () => {
          const p = uni.point(babyHeadPoint(177, 34, uni.frame));
          return [p.x, p.y, uni.z + 0.05];
        },
        0.75,
        0.5,
        () => {
          horn.set('ijsbol', CARDS3.ijsbol, MAX - 1);
          // (off again even when she goes so far that this island is put away: then nothing here steps any more)
          clearTimeout(offLater);
          offLater = setTimeout(() => horn.off(), 15000);
          onHorn = 7;
          horns++;
          uni.hopV = 1.4;
          sfx.pop();
          go(null);
        }
      );
      go('dear');
    } else {
      throwBall(
        top(),
        () => {
          const p = f.point([174, 90]);
          return [p.x, p.y, f.z + 0.05];
        },
        0.75,
        0.55,
        () => {
          noses++;
          sfx.pop();
          f.hopV = 1;
          go('nose');
        }
      );
      go('dear');
    }
  };
  f.act = () => f.setFrame(mode ? fr[mode] : fr[me.state().mode || 'rest']);
  const step0 = me.step;
  return {
    ...me,
    state: () => ({
      ...me.state(),
      more: mode,
      scoops: n,
      horn: onHorn > 0,
      horns,
      noses,
      flying: !!fly,
      frame: f.frame
    }),
    step(e) {
      const { dt } = e;
      step0(e);
      t += dt;
      horn.step();
      // the tower sways: hardly with three, with five it can only end one way; walking sets it going
      wind += dt * (n === MAX ? 7.5 : 5.2);
      shake = Math.max(0, shake - dt * 0.7);
      const calm = [0, 0, 0, 0.36, 0.6, 1][n];
      bend =
        Math.sin(wind) * Math.min(1, calm * (mode === 'dear' || girl.walking ? 1.3 : 0.85) + (n > 2 ? shake * 0.6 : 0));
      if (mode === 'more' && t > 0.9) {
        go('put');
        sfx.peep();
        // (the new scoop on his spoon, in the colour it will have on the cone)
        ball.setFrame(n);
      } else if (mode === 'put' && t <= 0.6 && !fly) {
        const p = f.point([272, 74]);
        ball.x = p.x;
        ball.floatY = ball.y = p.y - 0.13;
        ball.z = f.z + 0.06;
        ball.g.visible = f.frame === fr.put;
      } else if (mode === 'put' && !fly) {
        ball.g.visible = false;
        if (!near() || S.playing()) go(null);
        else
          throwBall([f.point([272, 74]).x, f.point([272, 74]).y, f.z + 0.06], top, 0.45, 0.28, () => {
            if (!me.held()) return go(null);
            n++;
            shake = 1;
            sfx.hop();
            go(n === MAX ? 'dear' : null);
          });
      } else if (mode === 'dear' && n === MAX && !fly) {
        // one too many: everybody holds their breath
        if (uniHere()) uni.stay = 2;
        if (t > 2 && !S.playing()) drop();
      } else if (mode === 'nose' && t > 2.6) {
        go('lick');
        sfx.lick();
      } else if (mode === 'lick' && t > 1.5) go(null);
      if (fly) {
        fly.t += dt;
        if (uniHere()) uni.stay = 2;
        const k = Math.min(1, fly.t / fly.secs),
          q = typeof fly.to === 'function' ? fly.to() : fly.to;
        ball.x = fly.from[0] + (q[0] - fly.from[0]) * k;
        ball.floatY = ball.y = fly.from[1] + (q[1] - fly.from[1]) * k + Math.sin(k * Math.PI) * fly.high - 0.13;
        ball.z = fly.from[2] + (q[2] - fly.from[2]) * k;
        if (k >= 1) {
          const { then } = fly;
          fly = null;
          ball.g.visible = false;
          then();
        }
      }
      if (onHorn > 0) {
        onHorn -= dt;
        if (onHorn <= 0 || !uni.g.visible || uni.away) {
          // it shakes its head, and off it goes
          if (uni.g.visible && !uni.away) {
            const p = uni.point(babyHeadPoint(177, 34, uni.frame));
            S.confetti(p.x, p.y, p.z + 0.05, ['#ee8c7e', '#f8dde4', '#fbf5ea'], 9, undefined, 1.5);
            sfx.yum();
          }
          onHorn = 0;
          horn.off();
        }
      }
    }
  };
}

/** the lifeguard on her tall chair, looking out to sea. A tap: she turns her binoculars on whoever stands below: two enormous
 *  eyes in the lenses. Again: she blows her whistle, and everybody in the bay puts a hand up (`hands`: lagoon.js), as if they
 *  were counted. Then the bay's gull (`gull`: critters2.js) comes to look, on the parasol beside her (`post`: [x, z, height]).
 *  Tapped there it takes the whistle out of her hands; every tap after that and it blows it, up go the hands, and she looks at
 *  the empty end of her cord. A tap on her and it brings it back; it does so by itself when nobody is left to look.
 *  `held` says who has the whistle, and only this file changes it; none of it is saved, so a new day starts with hers */
export function lifeguard(S, x, z, { hands, gull, post }) {
  const { sfx, girl } = S,
    f = S.figure('badmeester', CARDS3.badmeester),
    [wx, wz] = S.at([x, z]),
    perch = [...S.at([post[0], post[1]]), post[2]];
  f.x = wx;
  f.z = wz;
  f.face = 1;
  S.solid({ x, z, r: 0.5 });
  let mode = null, // eyes | blow | given (she has it back)
    t = 0,
    looks = 0,
    blows = 0,
    seen = 0, // (how long her last look at you still counts: the next tap blows the whistle)
    held = 'her', // her | gull
    missing = 0, // she looks at the end of her cord
    alone = 0;
  const LOOK = 7.4; // how long the hands in the bay are up
  const go = m => {
    mode = m;
    t = 0;
  };
  const near = d => Math.hypot(girl.x - wx, girl.z - wz) < d;
  /** where the gull hangs in the air when it takes the whistle: its beak before her chest */
  const chest = () => {
    const p = f.point([126, 150]);
    return [p.x + 0.42, wz + 0.14, p.y - 0.4];
  };
  const up = () => {
    hands();
  };
  const visit = {
    tap() {
      if (held === 'her') {
        // over to her, the whistle out of her hands, and back to the parasol
        if (mode) return;
        gull.fly(chest(), {
          secs: 1,
          high: 0.35,
          then() {
            held = 'gull';
            gull.carry = true;
            missing = 2.6;
            sfx.pop();
            gull.fly(perch, { secs: 1.1, high: 0.5 });
          }
        });
        return;
      }
      blows++;
      gull.blow(1.3);
      sfx.note(1760);
      setTimeout(() => sfx.note(1660), 170);
      setTimeout(() => sfx.note(1760), 420);
      gull.f.hopV = 1;
      missing = 2.6;
      up();
    }
  };
  const back = then => {
    if (gull.flying()) return;
    gull.fly(chest(), {
      secs: 1,
      high: 0.35,
      then() {
        held = 'her';
        missing = 0;
        gull.carry = false;
        go('given');
        sfx.hello();
        gull.home();
        then?.();
      }
    });
  };
  f.onTap = () => {
    if (held === 'gull') return back();
    if (mode === 'eyes' && t > 0.9) return whistle();
    if (mode || gull.flying()) return;
    if (seen > 0) return whistle();
    looks++;
    seen = 14;
    go('eyes');
    sfx.boing();
  };
  /** the hands go up out of the water: from behind her chair they would be below the picture, so she walks to its front first */
  const whistle = () => {
    if (S.girl.z > S.at([x, z])[1] + 0.9) return blow();
    S.walkThen(...S.at([x - 2, z + 1.15]), () => held === 'her' && mode !== 'blow' && blow(), 0.6);
  };
  const blow = () => {
    if (gull.flying() && gull.away()) return;
    go('blow');
    blows++;
    seen = 0;
    sfx.note(1568);
    setTimeout(() => sfx.note(1568), 180);
    f.hopV = 1.2;
    up();
  };
  f.act = () =>
    f.setFrame(
      mode === 'eyes'
        ? (t > 1.3 && t < 1.5) || (t > 2.5 && t < 2.68)
          ? 4
          : 3
        : mode === 'blow'
          ? t < 1.3
            ? 2
            : 1
          : mode === 'given'
            ? 2
            : held === 'gull'
              ? missing > 0
                ? 6
                : 5
              : 0
    );
  return {
    f,
    state: () => ({ looks, blows, mode, held, frame: f.frame }),
    step({ dt }) {
      t += dt;
      if (seen > 0) seen -= dt;
      if (missing > 0) missing -= dt;
      if (mode === 'eyes' && t > 3.6) mode = null;
      if (mode === 'given' && t > 1.3) mode = null;
      if (mode === 'blow' && t > LOOK - 0.4) {
        mode = null;
        if (!gull.away() && !gull.flying() && !gull.f.perched && near(11)) gull.call(perch, visit);
      }
      // nobody here any more: it gives it back, and goes home
      alone = near(14) ? 0 : alone + dt;
      if (alone > 3 && gull.away() && !gull.flying()) {
        if (held === 'gull') back();
        else gull.home();
      }
      gull.f.with = gull.away() && gull.flying() ? f : null;
    }
  };
}

/** the lady asleep on her towel, her book over her face, going up and down as she snores. A tap: she (the girl) goes down on her
 *  knees at her feet and throws two hands full of sand on her; the next tap more, and after the third only her head and ten
 *  toes stick out, and the toes wiggle. The fourth tap tickles them: up she comes out of the sand, shakes it off like a dog,
 *  laughs, waves, and lies down with her book again. Left under the sand she shakes it off by herself in a while.
 *  Nothing holds the girl there: a step away and she stops (cards3.js LADY, kids.js SANDY) */
export function sunbather(S, x, z, sand) {
  const { sfx, girl } = S,
    f = S.figure('zonnebader', CARDS3.zonnebader),
    load = S.figure('schepzand', CARDS3.schepzand),
    play = scenes(f, CARDS3.zonnebader.does),
    [wx, wz] = S.at([x, z]),
    // (on her knees at the toes, clear of the card)
    SPOT = [wx + 1.2, wz + 0.05],
    // when her hands are full, when she throws, when it lands, when she is done
    FULL = 0.38,
    THROW = 0.62,
    LAND = 1.0,
    DONE = 1.3;
  f.x = wx;
  f.z = wz;
  f.face = -1;
  f.turns = 0;
  load.thing = load.fx = true;
  load.g.visible = false;
  // (she lies the long way, her card two wide: three rounds along her length)
  for (const dx of [-0.55, 0, 0.5]) S.solid({ x: x + dx, z, r: 0.4 });
  let stage = 0, // how many loads lie on her
    does = null, // what the girl is doing: { what: 'throw' | 'tickle', t, slip }
    fly = null, // the load in the air: { t, from }
    more = false, // tapped again meanwhile
    alone = 0,
    clock = 0,
    wakes = 0;
  const close = () => Math.hypot(girl.x - f.x, girl.z - f.z) < 7,
    say = (name, ...a) => close() && sfx[name](...a),
    /** crumbs of sand springing up from a point in the world, and from a point of her drawing */
    spray = (p, n, up, wide) => sand.crumbs(p.x - (wx - x), p.y - f.y, p.z + 0.08 - (wz - z), n, up, 0.5, wide),
    crumbs = (px, py, n, up, wide) => spray(f.point([px, py]), n, up, wide);
  const out = () => {
    wakes++;
    more = false;
    play.play(
      [
        [
          'omhoog',
          0.9,
          () => {
            stage = 0;
            say('boing');
            say('giggle');
            for (const px of [90, 130, 180, 230]) crumbs(px, 80, 16, 2.6, 1.3);
            if (does || Math.hypot(girl.x - SPOT[0], girl.z - SPOT[1]) < 0.5) {
              stop();
              if (!girl.walking) girl.hopV = 2.4;
            }
          }
        ],
        [['schud1', 'schud2'], 1.5, () => say('rustle')],
        ['lacht', 1.2, () => say('giggle')],
        ['zwaait', 1.1, () => say('hello')],
        ['boek', 0.9, () => say('rustle')]
      ],
      () => (clock = 0)
    );
  };
  const stop = () => {
    if (!does) return;
    does = null;
    if (!fly) load.g.visible = false;
    if (Object.values(HANDS).includes(girl.poseName)) girl.poseName = null;
  };
  const HANDS = { scoop: 'zand0', full: 'zand1', thrown: 'zand2', left: 'kietel0', right: 'kietel1' };
  const begin = () => {
    if (does || fly || play.busy() || S.playing()) return;
    more = false;
    // (what she carries goes down first: she needs both hands)
    S.hands.take(f, () => {});
    S.hands.free(f);
    S.faceTo(f.x, f.z);
    does = { what: stage < 3 ? 'throw' : 'tickle', t: 0, slip: [SPOT[0] - girl.x, SPOT[1] - girl.z] };
    girl.poseName = stage < 3 ? HANDS.scoop : HANDS.left;
    if (stage < 3) sfx.scoop();
    else
      play.play(
        [
          [['kriebel1', 'kriebel2'], 0.8, () => say('giggle')],
          [['kriebel1', 'kriebel2'], 0.8, () => (say('giggle'), crumbs(190, 40, 12, 1.2, 0.7))]
        ],
        out
      );
  };
  f.onTap = () => {
    if (S.playing() || S.flying()) return;
    if (does || fly || play.now()?.startsWith('plof')) {
      more = true;
      return;
    }
    if (play.busy()) return;
    // (from her unicorn's back she gets off first, as for every toy)
    if (S.riding()) {
      S.play({ step() {} });
      S.stopPlay();
    }
    S.walkThen(...SPOT, begin, 0.3);
    pony = { way: null, since: 0 };
  };
  // her unicorn, at her heels, came to stand before the lady, and the next tap was for it: it looks on from behind the girl
  const PONY = [wx + 2.05, wz - 0.1];
  let pony = null; // { way: the corners still to walk, since: how long nothing was asked of her }
  const lookOn = dt => {
    const u = S.uni;
    if (!pony) return;
    if (!u?.g.visible || u.away || S.riding() || S.flying() || S.playing()) {
      if (u && !S.riding() && !S.flying() && !S.playing()) u.busy = false;
      pony = null;
      return;
    }
    pony.since = does || fly || play.busy() ? 0 : pony.since + dt;
    const here = Math.hypot(girl.x - SPOT[0], girl.z - SPOT[1]) < 0.7;
    pony.came ||= here;
    if (pony.came ? !here : pony.since > 6) {
      pony = null;
      u.busy = u.walking = false;
      return;
    }
    u.busy = true;
    pony.way ||= [...(S.wayFor(u, ...PONY) || []), PONY];
    const [gx, gz] = pony.way[0] || PONY,
      dx = gx - u.x,
      dz = gz - u.z,
      d = Math.hypot(dx, dz),
      v = Math.min(d, 2.8 * dt);
    u.walking = d > 0.05;
    if (u.walking) {
      const [ux, uz] = [u.x, u.z];
      S.move(u, (dx / d) * v, (dz / d) * v);
      if (Math.abs(dx) > 0.1) u.face = Math.sign(dx);
      // (something in its way: it stays where it is)
      if (Math.hypot(u.x - ux, u.z - uz) < v * 0.1) pony.way = [[u.x, u.z]];
    } else if (pony.way.length > 1) pony.way.shift();
    else {
      u.view = 'side';
      u.face = -1;
    }
  };
  f.act = tick => {
    const scene = play.frame(tick);
    if (scene !== null) return f.setFrame(scene);
    const c = clock % 4.8;
    if (stage === 3 && c > 3.4) return f.setFrame(play.at[Math.floor(tick / 2) % 2 ? 'teen1' : 'teen2']);
    f.setFrame(play.at[(c % 2.4 < 1.2 ? 'in' : 'uit') + stage]);
  };
  const girlStep = dt => {
    const was = does.t;
    does.t += dt;
    if (girl.walking || girl.lift || S.playing() || S.riding()) return stop();
    // (the last hand's width to her place, as she goes down on her knees)
    const k = Math.min(1, dt / 0.1);
    girl.x += does.slip[0] * k;
    girl.z += does.slip[1] * k;
    does.slip = does.slip.map(q => q * (1 - k));
    const t = does.t;
    if (does.what === 'tickle') {
      girl.poseName = Math.floor(t / 0.14) % 2 ? HANDS.right : HANDS.left;
      return;
    }
    girl.poseName = t < FULL ? HANDS.scoop : t < THROW ? HANDS.full : HANDS.thrown;
    if (t >= FULL && t < THROW) {
      const h = S.hand();
      load.x = h.x;
      load.z = h.z + 0.06;
      load.floatY = load.y = h.y - 0.06;
      // (there at once: shown before it was moved, it lay a moment where the last one came down)
      load.g.position.set(load.x, load.y, load.z);
      load.g.visible = true;
      if (was < FULL) spray(h, 10, 0.5, 0.3);
    }
    if (was < THROW && t >= THROW) {
      sfx.swish(1);
      load.g.visible = true;
      fly = { t: 0, from: [load.x, load.floatY, load.z] };
    }
    if (t >= DONE) {
      stop();
    }
  };
  // where each load comes down, on her drawing
  const DOWN = [
    [128, 100],
    [205, 84],
    [186, 40]
  ];
  return {
    f,
    state: () => ({
      mode: play.now() || (does ? does.what : fly ? 'fly' : null),
      stage,
      wakes,
      frame: f.frame,
      at: [f.x, f.z],
      pose: girl.poseName
    }),
    step({ dt }) {
      clock += dt;
      const shaking = play.now() === 'schud1';
      play.step(dt);
      if (shaking && Math.floor(clock / 0.16) !== Math.floor((clock - dt) / 0.16))
        crumbs(150 + Math.random() * 130, 40 + Math.random() * 60, 10, 1.8, 1.4);
      if (does) girlStep(dt);
      lookOn(dt);
      // (tapped again while the last load was coming down)
      if (more && !does && !fly && !play.busy()) {
        more = false;
        if (!girl.walking && Math.hypot(girl.x - SPOT[0], girl.z - SPOT[1]) < 0.3) begin();
      }
      if (fly) {
        fly.t += dt;
        const k = Math.min(1, fly.t / (LAND - THROW)),
          to = f.point(DOWN[stage]);
        load.x = fly.from[0] + (to.x - fly.from[0]) * k;
        load.z = fly.from[2] + (f.z + 0.06 - fly.from[2]) * k;
        load.floatY = load.y = fly.from[1] + (to.y - load.H / 2 - fly.from[1]) * k + Math.sin(k * Math.PI) * 0.4;
        if (k >= 1) {
          fly = null;
          load.g.visible = false;
          crumbs(...DOWN[stage], 26, 1.4, 0.9);
          stage++;
          clock = 0;
          say('thud', 0.7);
          say('snore');
          play.play([[`plof${stage}`, 0.55]]);
        }
      }
      // left under the sand, she shakes it off by herself
      alone = stage && !does && !fly && Math.hypot(girl.x - f.x, girl.z - f.z) > 4.5 ? alone + dt : 0;
      if (alone > 14 && !play.busy()) {
        alone = 0;
        out();
      }
    }
  };
}
