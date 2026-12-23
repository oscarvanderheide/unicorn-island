// The candy island's giant gummy bear (Oscar, 2026-11-29: the candy island "needs a memorable character"). A huge
// see-through gummy bear sits in a pond of lemonade, lemon slices floating round him, and next to the pond stands a bowl
// of gummy sweets in four colours.
//   the pond    a yellow patch of lemonade she walks on like the lawn (Oscar, 2026-12-01: never water)
//   a hug       a tap on him, or walking into him: she wraps her arms round his tummy, he hugs her back with both paws,
//               squishes all over and giggles, and hearts float up (Oscar: "i want to be able to hug the large gummy")
//   a sweet     a tap on the bowl and she takes one (the next colour); a tap on him then and he gobbles it up, and turns
//               that colour: red, green, yellow, and the rainbow one makes him a rainbow bear
//   his head    a tap: he lets her climb up, and she slides down his tummy into the lemonade, splash, and hops out
import { THREE, paper, slab, card, circlePts, blob, whiteEdge } from './kit.js';
import { E, S as SM, C, U, P, piece, ink, line, eye } from './cut.js';

const COLS = [
  ['#E8505B', '#F59AA0', '#B8323F'],
  ['#5DBB63', '#A6E3A0', '#3C8E46'],
  ['#F2C14E', '#FBE39A', '#C9962A'],
  null,
  ['#EAD8DA', '#FAF2F3', '#C4AEB2']
]; // red, green, yellow, rainbow, and pale (the candy town's bear before he has had his sweets): body, shine, shade
const PALE = 4;
// his frames (GOMBEER): calm, happy and the hug for each colour; pale has its own three at the end
const calmF = c => (c === PALE ? 12 : c * 2),
  happyF = c => (c === PALE ? 13 : c * 2 + 1),
  hugF = c => (c === PALE ? 14 : 8 + c);
const RAINBOW = ['#E8505B', '#F2994A', '#F2C14E', '#5DBB63', '#4FA3D8', '#9B72E8'];
const NAMES = ['rood', 'groen', 'geel', 'regenboog', 'bleek'];

/** a little gummy bear, cut from paper: see-through colour with a bright streak */
const gummyBit = (g, x, y, s, col, a = 0) => {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(s, s);
  piece(
    g,
    col,
    U(
      E(0, -16, 11, 10),
      E(-8, -24, 4.5, 4.5),
      E(8, -24, 4.5, 4.5),
      E(0, 4, 13, 15),
      E(-13, -2, 4.5, 6),
      E(13, -2, 4.5, 6),
      E(-7, 18, 5.5, 5),
      E(7, 18, 5.5, 5)
    ),
    0.4
  );
  ink(g, 'rgba(255,255,255,.45)', E(-4, -2, 3, 8));
  ink(g, 'rgba(255,255,255,.5)', E(-3, -19, 2.5, 2));
  g.restore();
};
/** the bowl of gummy sweets by his pond: a mint paper bowl with a white rim, heaped with little paper gummy bears */
const BOWLCARD = {
  w: 240,
  h: 200,
  frames: 1,
  size: 0.78,
  thing: true,
  draw(g) {
    const B = ['#E8505B', '#5DBB63', '#F2C14E', '#4FA3D8', '#F2994A', '#9B72E8'];
    [
      [70, 92, -0.4],
      [104, 74, 0.2],
      [138, 80, -0.1],
      [172, 92, 0.45],
      [88, 104, 0.3],
      [122, 98, -0.3],
      [156, 104, 0.1]
    ].forEach(([bx, by, a], i) => gummyBit(g, bx, by, 1.15, B[i % B.length], a));
    piece(
      g,
      '#9ED9CF',
      SM([
        [18, 118],
        [222, 118],
        [206, 162],
        [160, 184],
        [80, 184],
        [34, 162]
      ])
    );
    piece(
      g,
      '#FBF5EA',
      P([
        [12, 112],
        [228, 112],
        [226, 126],
        [14, 126]
      ]),
      0.4
    );
    for (let i = 0; i < 6; i++) ink(g, '#F4A6C4', E(42 + i * 31, 150 + (i % 2) * 6, 7, 7));
    piece(
      g,
      '#86C9BE',
      P([
        [92, 182],
        [148, 182],
        [160, 198],
        [80, 198]
      ]),
      0.3
    );
  }
};

/** frames: colour * 2 + (0 calm, 1 happy: mouth open, arms up); 8 + colour: the hug, eyes shut and his arms round her;
 *  12, 13, 14: pale, calm, happy and hugging */
export const GOMBEER = {
  w: 300,
  h: 340,
  frames: 15,
  still: true,
  size: 3.0,
  draw(g, f) {
    const hug = f >= 12 ? f === 14 : f >= 8,
      c = f >= 12 ? PALE : hug ? f - 8 : f >> 1,
      happy = f >= 12 ? f === 13 : !hug && f & 1,
      [body, shine, shade] = COLS[c] || ['#F2994A', '#FBD3A8', '#C9762A'];
    const fill = (build, base, lift = 1) => {
      if (c !== 3) {
        piece(g, base, build, lift);
        return;
      }
      piece(g, base, build, lift);
      g.save();
      g.beginPath();
      build(g);
      g.clip();
      RAINBOW.forEach((col, i) =>
        ink(
          g,
          col,
          P([
            [0, 30 + i * 52],
            [300, 30 + i * 52 - 30],
            [300, 30 + (i + 1) * 52 - 30],
            [0, 30 + (i + 1) * 52]
          ])
        )
      );
      g.restore();
    };
    // legs, sitting, his round feet towards us
    fill(U(E(98, 300, 44, 30), E(202, 300, 44, 30)), body);
    ink(g, shade, U(E(98, 304, 22, 14), E(202, 304, 22, 14)));
    // the arms: down on his tummy, or up for joy
    if (happy) {
      fill(U(C(78, 176, 28, 96, 26, 22), C(222, 176, 272, 96, 26, 22)), body);
    } else if (!hug) {
      fill(U(C(78, 170, 70, 240, 26, 22), C(222, 170, 230, 240, 26, 22)), body);
    }
    // the body, the round tummy
    fill(E(150, 222, 86, 92), body);
    ink(g, 'rgba(255,255,255,.25)', E(150, 238, 52, 54));
    // the head and ears
    fill(U(E(92, 62, 28, 28), E(208, 62, 28, 28)), body);
    ink(g, shade, U(E(92, 64, 14, 14), E(208, 64, 14, 14)));
    fill(E(150, 112, 74, 66), body);
    fill(E(150, 136, 34, 24), shine, 0.4); // the snout
    ink(g, '#4A2E36', E(150, 124, 10, 7));
    if (happy || hug) {
      ink(g, '#8A3D4C', gg => {
        gg.moveTo(166, 140);
        gg.arc(150, 140, 16, 0, Math.PI);
        gg.closePath();
      });
      ink(g, '#EE8FA6', E(150, 150, 8, 4));
    } else
      line(g, '#8A3D4C', 3, [
        [136, 142],
        [143, 148],
        [150, 142],
        [157, 148],
        [164, 142]
      ]);
    if (hug) {
      line(g, '#4A2E36', 4, [
        [110, 102],
        [120, 94],
        [130, 102]
      ]);
      line(g, '#4A2E36', 4, [
        [170, 102],
        [180, 94],
        [190, 102]
      ]);
    } // eyes shut tight, as in a real hug
    else {
      eye(g, 120, 100, 7);
      eye(g, 180, 100, 7);
    }
    ink(g, 'rgba(240,120,140,.45)', E(106, 128, 12, 8));
    ink(g, 'rgba(240,120,140,.45)', E(194, 128, 12, 8));
    // the gummy shine: bright streaks, as on a real gummy sweet
    ink(g, 'rgba(255,255,255,.75)', E(110, 76, 16, 7, -0.5));
    ink(g, 'rgba(255,255,255,.6)', E(98, 190, 10, 26, 0.3));
    ink(g, 'rgba(255,255,255,.5)', E(120, 290, 9, 5));
    // hugging: no arms on him here: they are the card in front of her (ARMS), from his shoulders round her back (Oscar,
    // 2026-12-01: "as if the gummy bear gets an extra pair of arms out of nowhere": there were arms here and paws on her)
  }
};
/** a piece of him in his colour; the rainbow bear's stripes lie where they lie on him (the same canvas as GOMBEER) */
function bearPiece(g, c, build, lift = 1) {
  const [body] = COLS[c] || ['#F2994A'];
  piece(g, body, build, lift);
  if (c !== 3) return;
  g.save();
  g.beginPath();
  build(g);
  g.clip();
  RAINBOW.forEach((col, i) =>
    ink(
      g,
      col,
      P([
        [0, 30 + i * 52],
        [300, 30 + i * 52 - 30],
        [300, 30 + (i + 1) * 52 - 30],
        [0, 30 + (i + 1) * 52]
      ])
    )
  );
  g.restore();
}
/** his arms while he hugs her: a card of their own in front of her, on his own canvas and at his size, so each arm starts at
 *  his shoulder and comes round her back to his paws. Frame: colour * 3 + how high she is in his arms (0 on her feet, 2 up) */
const ARMS = {
  w: 300,
  h: 340,
  frames: 15,
  still: true,
  size: 3.0,
  thing: true,
  draw(g, f) {
    const c = Math.floor(f / 3),
      py = [282, 258, 234][f % 3],
      [, , shade] = COLS[c] || ['#F2994A', '#FBD3A8', '#C9762A'];
    for (const s of [-1, 1]) {
      const sx = 150 + s * 66,
        ex = 150 + s * 80,
        px = 150 + s * 19;
      bearPiece(g, c, U(C(sx, 176, ex, py - 22, 25, 22), C(ex, py - 22, px, py, 22, 19)), 0.8);
      ink(g, shade, U(E(px - s * 2, py + 4, 5, 4), E(px + s * 6, py - 4, 4, 3)));
      ink(g, 'rgba(255,255,255,.45)', E(sx - s * 2, 196, 5, 13, -0.4 * s));
    }
  }
};
/** a gummy sweet she carries: one per colour */
const SWEET = {
  w: 70,
  h: 80,
  frames: 5,
  size: 0.3,
  thing: true,
  draw(g, f) {
    if (f === 4) {
      // (the bear's gumball from the sweets quarter's machine: a round green ball with a shine; green as he turns with it, and
      //  as Oscar calls it, "big green ball". It was sky blue, and the machine's own blue ones looked just like it)
      piece(g, '#4CAF50', E(35, 48, 26, 26));
      ink(g, 'rgba(255,255,255,.7)', E(26, 38, 7, 9, -0.5));
      return;
    }
    const [body, shine] = COLS[f] || ['#F2994A', '#FBD3A8'];
    piece(
      g,
      body,
      U(E(22, 16, 10, 10), E(48, 16, 10, 10), E(35, 30, 20, 18), E(35, 58, 22, 22), E(18, 70, 9, 8), E(52, 70, 9, 8))
    );
    if (f === 3) {
      g.save();
      g.beginPath();
      E(35, 58, 22, 22)(g);
      g.clip();
      RAINBOW.forEach((c, i) =>
        ink(
          g,
          c,
          P([
            [0, 36 + i * 8],
            [70, 36 + i * 8],
            [70, 44 + i * 8],
            [0, 44 + i * 8]
          ])
        )
      );
      g.restore();
    }
    ink(g, 'rgba(255,255,255,.6)', E(28, 50, 4, 9));
    ink(g, '#4A2E36', U(E(29, 28, 2.4, 2.4), E(41, 28, 2.4, 2.4)));
  }
};

/** the bear in his pond at (x, z) in the set's measure (the pond's middle), the ground at height y */
export function gummyBear(S, x, y, z, o = {}) {
  const { sfx, girl } = S,
    [ox, oz] = S.at([0, 0]),
    // (o.rx, o.rz: a smaller pond, inside the candy town's cake)
    RX = o.rx || 2.5,
    RZ = o.rz || 1.5,
    q = RX / 2.5,
    P3 = c => paper(c);
  // the pond of lemonade, with a white rim and lemon slices floating
  const pond = blob(x, z, RX, RZ, 771, 40, 0.05);
  S.root.add(slab(blob(x, z, RX + 0.18, RZ + 0.14, 771, 40, 0.05), y + 0.02, 0.02, P3('#FBF5EA'), whiteEdge));
  S.root.add(slab(pond, y + 0.035, 0.02, P3('#F6E58A'), whiteEdge));
  const lemons = [
    [-1.6, 0.5],
    [1.4, 0.7],
    [1.9, -0.2],
    [-1.0, 0.9]
  ].map(([dx, dz], i) => {
    const g = new THREE.Group();
    g.position.set(x + dx * q, y + 0.05, z + dz * (RZ / 1.5));
    g.userData.live = true;
    S.root.add(g);
    // (a slice cut from paper: two round cards lying flat, the segments on top)
    const rind = card(circlePts(0.22, 310 + i, 20), 0.03, P3('#F2C14E'));
    rind.rotation.x = -Math.PI / 2;
    g.add(rind);
    const flesh = card(circlePts(0.18, 320 + i, 18), 0.035, P3('#FBF0A8'));
    flesh.rotation.x = -Math.PI / 2;
    g.add(flesh);
    for (let k = 0; k < 6; k++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.04, 0.015), P3('#F7E27A'));
      s.rotation.y = (k * Math.PI) / 6;
      g.add(s);
    }
    S.glue(g); // (rind, flesh and segments one piece: one draw)
    return { g, ph: i * 1.7 };
  });
  // the pond is ground, not water (Oscar: "the yellow patch ... behaves like water. dont do that"). Solid are only the bear
  // himself and the strip of lemonade behind him, so she never disappears behind his card
  S.solid({ x, z: z - 0.35, r: 0.72 });
  for (const dx of [-1.3, -0.65, 0, 0.65, 1.3]) S.solid({ x: x + dx * q, z: z - 1.05 * (RZ / 1.5), r: 0.55 });
  // the bear, sitting in the back half of the pond, his feet in the lemonade
  const f = S.figure('gombeer', GOMBEER),
    [bx, bz] = S.at([x, z - 0.35]);
  f.x = bx;
  f.z = bz;
  f.floatY = f.y = y - 0.05;
  f.face = 1;
  f.thing = true; // (thing: what she holds goes to his own tap, not the gift system)
  const paws = S.figure('gombeerpoten', ARMS);
  paws.g.visible = false;
  paws.face = 1;
  // the bowl of sweets by the pond, on her side
  // (cut from paper like him, Oscar: it was a 3D bowl of balls)
  // (`o.bowl === false`: no bowl; his sweets are found about the town, cake-lift.js gives her them)
  const hasBowl = o.bowl !== false,
    BOWL = [x + RX + 0.7, z + 0.7],
    bowl = S.figure('snoeppot', BOWLCARD);
  [bowl.x, bowl.z] = S.at(BOWL);
  bowl.floatY = bowl.y = y;
  bowl.face = 1;
  if (hasBowl) S.solid({ x: BOWL[0], z: BOWL[1], r: 0.45 });
  else bowl.g.visible = false;
  const sweet = S.figure('gombeersnoep', SWEET);
  sweet.with = girl; // (in her hands: it belongs against her)
  sweet.g.visible = false;
  const me = {};
  let colour = o.pale ? PALE : 0,
    holding = -1,
    nextSweet = 1,
    mode = null,
    t = 0,
    jiggles = 0,
    eaten = 0,
    slides = 0,
    slideFrom = null,
    eatC = 0;
  f.setFrame(calmF(colour));
  const drop = () => {
    holding = -1;
    sweet.g.visible = false;
    girl.poseName = null;
  };
  bowl.onTap = () => {
    if (S.playing() || mode || !hasBowl) return;
    S.walkThen(
      S.at(BOWL)[0] + 0.2,
      S.at(BOWL)[1] + 0.6,
      () => {
        holding = nextSweet;
        nextSweet = (nextSweet + 1) % 4;
        S.hands.take(me, drop);
        sweet.setFrame(holding);
        sweet.g.visible = true;
        sfx.peep();
        bowl.hopV = 1.2;
      },
      0.9
    );
  };
  // the hug: she steps up to his tummy (her back to us), wraps her arms round him; he shuts his eyes, hugs her back with both
  // paws, squishes and giggles, and hearts float up. A tap on him or walking into him, the same hug (one rule per thing)
  const HUG = [bx, bz + 0.3],
    HUGUP = 0.55,
    OUT = bz + 1.0; // (close in front of his tummy for the hug; out of his reach again after it)
  let hugs = 0,
    rest = 0,
    hugFrom = null;
  const hugToy = {
    look: [bx, bz + 0.6],
    step(dt) {
      t += dt;
      const was = t - dt;
      if (t < 0.3) {
        const k = t / 0.3;
        girl.x = hugFrom[0] + (HUG[0] - hugFrom[0]) * k;
        girl.z = hugFrom[1] + (HUG[1] - hugFrom[1]) * k;
        girl.walking = true;
        girl.view = 'back';
        girl.poseName = null;
        return;
      }
      girl.x = HUG[0];
      girl.z = HUG[1];
      girl.walking = false;
      girl.view = 'back';
      if (t < 2.1) {
        girl.poseName = 'up';
        f.setFrame(hugF(colour));
        const sq = Math.sin((t - 0.3) * 9) * 0.045 * Math.max(0, 1 - (t - 0.3) / 1.8),
          up = Math.min(1, (t - 0.3) / 0.35) * (1 - Math.max(0, (t - 1.8) / 0.3));
        f.g.scale.set(1 + sq, 1 - sq, 1);
        girl.lift = HUGUP * up + sq * 0.6;
        paws.setFrame(colour * 3 + Math.round(up * 2));
        paws.g.visible = true; // he lifts her up into his arms, her feet off the lemonade
        // his arms stand a little in front of her, nearer the camera than he is: drawn smaller and moved towards the camera by
        // just as much, they meet the screen where his shoulders are
        {
          const [cx, cz, cy] = S.camAt(),
            b = [bx, f.y, bz],
            d = Math.hypot(cx - b[0], cy - b[1], cz - b[2]) || 1,
            k = 1 - (girl.z + 0.1 - bz) / d;
          paws.x = cx + (b[0] - cx) * k;
          paws.z = cz + (b[2] - cz) * k;
          paws.floatY = paws.y = cy + (b[1] - cy) * k;
          paws.g.scale.set((1 + sq) * k, (1 - sq) * k, k);
        }
        if (was < 0.3) {
          sfx.boing();
          (sfx.giggle || sfx.peep)();
        }
        if (Math.floor(was / 0.45) !== Math.floor(t / 0.45))
          S.confetti(
            bx + (Math.random() - 0.5) * 0.8,
            f.y + GOMBEER.size * 0.55,
            bz + 0.5,
            ['#f4a6c4', '#e98f8f', '#f8dde4', '#fbf5ea'],
            4,
            S.heartGeo || S.starGeo,
            1.4
          );
        return;
      }
      paws.g.visible = false;
      f.g.scale.set(1, 1, 1);
      f.setFrame(happyF(colour));
      girl.poseName = null;
      girl.lift = 0;
      if (was < 2.1) {
        girl.view = 'front';
        girl.z = OUT;
        girl.hopV = 2.4;
        f.hopV = 1.2;
        sfx.hop();
      }
      if (t > 2.6) {
        mode = null;
        rest = 0.8;
        f.setFrame(calmF(colour));
        S.stopPlay();
      }
    }
  };
  const hug = () => {
    if (mode || S.playing()) return;
    mode = 'hug';
    t = 0;
    hugs++;
    jiggles++;
    hugFrom = [girl.x, girl.z];
    S.play(hugToy);
  };
  const eat = () => {
    const c = holding;
    S.hands.free(me);
    drop();
    mode = 'eat';
    t = 0;
    eaten++;
    sweet.setFrame(c);
    sweet.g.visible = true;
    eatC = c;
    sfx.munch();
  };
  f.onTap = () => {
    if (mode || S.playing()) return;
    if (holding >= 0) {
      S.walkThen(bx + 1.6 * q, bz + 1.9 * (RZ / 1.5), eat, 1.2);
      return;
    }
    // (o.hug === false: the candy town's bear inside the cake gives no hug, Oscar 2026-12-18 "get rid of the hugging
    //  interaction"; a tap on him is o.onTap's, the bubble up)
    if (o.hug === false) {
      if (o.onTap) o.onTap();
      return;
    }
    S.walkThen(HUG[0], OUT, hug, 0.5);
  };
  // his head: a tap and she climbs up and slides down his tummy into the lemonade
  const slideToy = {
    look: [bx, bz + 0.6],
    step(dt) {
      t += dt;
      const top = [bx, f.y + GOMBEER.size * 0.82],
        k1 = Math.min(1, t / 0.9),
        k2 = Math.max(0, Math.min(1, (t - 1.2) / 0.8));
      if (t < 0.9) {
        girl.x = slideFrom[0] + (top[0] - slideFrom[0]) * k1;
        girl.z = slideFrom[1] + (bz + 0.12 - slideFrom[1]) * k1;
        girl.lift = (top[1] - girl.y) * k1 + Math.sin(k1 * Math.PI) * 0.6;
        girl.poseName = 'up';
        girl.view = 'front';
      } else if (t < 1.2) {
        girl.poseName = 'sit';
        girl.view = 'front';
      } else {
        const e = k2 * k2;
        girl.z = bz + 0.12 + e * 1.5;
        girl.lift = (top[1] - girl.y) * (1 - e) - Math.sin(k2 * Math.PI) * 0.05;
        girl.poseName = 'sit';
        f.setFrame(happyF(colour));
        if (k2 >= 1 && !slideToy.splashed) {
          slideToy.splashed = true;
          sfx.splash();
          S.confetti(girl.x, y + 0.2, girl.z, ['#F6E58A', '#FBF5EA', '#FBF0A8'], 26, undefined, 3);
        }
      }
      if (t > 2.4) {
        girl.lift = 0;
        girl.poseName = null;
        girl.z = bz + RZ + 1.0;
        girl.hopV = 3;
        sfx.hop();
        mode = null;
        f.setFrame(calmF(colour));
        S.stopPlay();
      }
    }
  };
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.9, 0.5),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  head.position.set(x, y + GOMBEER.size * 0.72, z - 0.1);
  head.userData.live = true;
  S.root.add(head);
  S.tap(
    head,
    () => {
      if (mode || S.playing()) return;
      if (holding >= 0) {
        f.onTap();
        return;
      }
      S.walkThen(
        bx + 0.2,
        bz + RZ + 1.0,
        () => {
          if (S.playing()) return;
          mode = 'slide';
          t = 0;
          slides++;
          slideToy.splashed = false;
          slideFrom = [girl.x, girl.z];
          sfx.hop();
          S.play(slideToy);
        },
        1.4
      );
    },
    'gombeerhoofd'
  );
  const spots = {
    gombeer: null,
    snoeppot: [BOWL[0], y + 0.4, BOWL[1]],
    gombeerhoofd: [x, y + GOMBEER.size * 0.72, z - 0.1]
  };
  return {
    f,
    spots,
    /** put a sweet in her hands (its SWEET frame: 0-3 his colours, 4 a gumball), to be given to him */
    give(c) {
      holding = c;
      S.hands.take(me, drop);
      sweet.setFrame(c);
      sweet.g.visible = true;
      sfx.peep();
    },
    holding: () => holding,
    colour: () => colour,
    /** his colour as it was saved (cake-lift.js) */
    setColour(c) {
      colour = c;
      if (!mode) f.setFrame(calmF(colour));
    },
    busy: () => !!mode,
    mouth: () => [f.x, f.y + GOMBEER.size * 0.62, f.z + 0.2],
    state: () => ({ colour: NAMES[colour], holding, jiggles, hugs, eaten, slides, mode, paws: paws.g.visible }),
    step({ dt, time }) {
      // walking into him is a hug too (with a sweet in her hand: he gets the sweet); not again straight after one, so she can walk away
      rest = Math.max(0, rest - dt);
      if (mode !== 'hug') paws.g.visible = false;
      if (holding < 0 && mode !== 'eat') sweet.g.visible = false; // (what waits unseen stays hidden)
      if (
        !mode &&
        !rest &&
        girl.walking &&
        !S.playing() &&
        girl.z > bz + 0.3 &&
        Math.hypot(girl.x - bx, girl.z - bz) < 1.12 &&
        Math.abs(girl.x - bx) < 0.7
      ) {
        if (holding >= 0) {
          girl.walking = false;
          eat();
        } else if (o.hug !== false) hug();
      }
      for (const l of lemons) {
        l.g.position.y = y + 0.05 + Math.sin(time * 1.4 + l.ph) * 0.012;
        l.g.rotation.y += dt * 0.1;
      }
      if (holding >= 0) {
        // (her arms out for it: it hung before her with her arms down)
        if (!S.playing()) girl.poseName = 'hold';
        const h = S.hand();
        sweet.x = h.x;
        sweet.z = h.z + 0.05;
        sweet.floatY = sweet.y = h.y - 0.05;
      }
      if (mode === 'eat') {
        t += dt;
        const k = Math.min(1, t / 0.6),
          h = S.hand(),
          mouth = [f.x, f.y + GOMBEER.size * 0.62, f.z + 0.2];
        sweet.x = h.x + (mouth[0] - h.x) * k;
        sweet.z = h.z + (mouth[2] - h.z) * k;
        sweet.floatY = sweet.y = h.y + (mouth[1] - h.y) * k + Math.sin(k * Math.PI) * 0.5;
        if (t > 0.6 && sweet.g.visible) {
          sweet.g.visible = false;
          colour = o.colourFor ? o.colourFor(eatC) : eatC;
          if (o.ate) o.ate(eatC, colour);
          f.setFrame(happyF(colour));
          sfx.chime();
          S.confetti(
            f.x,
            f.y + GOMBEER.size * 0.5,
            f.z + 0.3,
            colour === 3 ? RAINBOW : [COLS[colour][0], COLS[colour][1], '#FBF5EA'],
            26,
            S.starGeo,
            3
          );
          f.hopV = 1.5;
        }
        if (t > 0.6) {
          const k2 = Math.max(0, 1 - (t - 0.6) / 1.2);
          f.g.scale.set(1 + Math.sin(t * 20) * 0.06 * k2, 1 - Math.sin(t * 20) * 0.06 * k2, 1);
        }
        if (t > 1.9) {
          mode = null;
          f.setFrame(calmF(colour));
          f.g.scale.set(1, 1, 1);
        }
      }
    }
  };
}
/** the little gummy sweet she carries to him (frames 0-3 his colours, 4 a gumball): for sweets lying about the candy town */
export const GUMSWEET = SWEET;
