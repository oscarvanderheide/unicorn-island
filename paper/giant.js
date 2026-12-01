// The meadow's sleeping giant (Oscar, 2026-11-29: "meadow needs a memorable character to interact with ... not
// necessarily for story but just in general"). An old giant lies asleep in the grass on the meadow's south shore, on his
// back, his woolly hat fallen off behind his head, a mossy green jumper with flowers growing on his belly, patched
// trousers, and big boots with a hole that his big toe pokes out of. He breathes slowly; close by he can be heard snoring.
//   his nose    a tap: it twitches, twitches... ATCHOO! Petals fly everywhere and everybody near him jumps
//   his belly   a tap: she climbs up onto it and bounces, boing, boing (Oscar: "I want to be able to jump on the belly of the
//               sleeping giant"); a tap while she bounces, one more. Then it rumbles, and a little blue bird that lives in his
//               beard pops out, flies a loop, sings, and goes back
//   his toes    a tap: his big toe wiggles and he giggles in his sleep
// The bell (Oscar, 2026-12-01: "a hidden cave ... a special bell ... with the bell we should be able to wake up the giant. and
// then we should have some insane, magical interaction with it"): found in the cave behind the waterfall (set-grot.js). With
// it, a tap on his head (not his nose: that still sneezes), or on the bell in her row at the top while she is near him, and
// she rings it by his ear. He stirs, yawns an enormous yawn and stretches, opens his eyes, and waves; his near arm is now a
// paper arm of its own on a pin at his shoulder. Awake:
//   his head or his hand   he scoops her up in his palm, lifts her high, and throws her up into the sky, somersaulting,
//                          far above the meadow; his red spotted hanky opens over her as a parachute and she floats down,
//                          steered left and right (stick, arrows, a finger beside her) through golden stars that each sing
//   his belly              she bounces on it, and he laughs her much higher each time
//   his toes               the giggle, awake
// Left alone a while he yawns and falls asleep again, so the bell is worth ringing again. Nothing here can go wrong.
import { THREE } from './kit.js';
import { E, S as SM, C, U, P, piece, ink, line, eye } from './cut.js';
import { THINGS } from './things.js';

/** the bell's ring: two soft bright notes together, a little higher every other time (k) */
export function ding(sfx, k = 0) {
  const f = k % 2 ? 1174.7 : 1046.5;
  sfx.note(f);
  sfx.note(f * 1.26);
}

const SK = '#EBBD98',
  SK2 = '#D4A27C',
  BEARD = '#F4ECDC',
  BEARD2 = '#DCD2C0',
  JUMPER = '#7FA86A',
  JUMPER2 = '#6A9457',
  TROUSERS = '#8FA3C0',
  TROUSERS2 = '#7488A8',
  PATCH = '#E2B86A',
  BOOT = '#8D6A48',
  BOOT2 = '#6E4E34',
  HAT = '#D9534F',
  DARK = '#33262E',
  MOUTH = '#8A3D4C';
const arc = (cx, cy, r, a0, a1, n = 10) =>
  [...Array(n + 1)].map((_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const flower = (g, x, y, c) => {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    piece(g, c, E(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 5, 5), 0.3);
  }
  piece(g, '#F2D86B', E(x, y, 3.6, 3.6), 0.3);
};

/** frames: 0 breathing in, 1 breathing out, 2 the sneeze, 3 a giggle (his toe wiggled), 4 his belly pressed down (she lands on it);
 *  awake, his near arm is a card of its own (GIANT_ARM), so these have none: 5 awake, smiling, 6 laughing, 7 an enormous yawn,
 *  8 laughing with his belly pressed down */
export const GIANT = {
  w: 720,
  h: 270,
  frames: 9,
  size: 2.7,
  draw(g, f) {
    const lift = f === 0 || f === 6 ? 9 : f === 2 || f === 7 ? 14 : f === 4 || f === 8 ? -14 : 0,
      awake = f >= 5,
      GY = 262;
    // his hat, fallen off behind his head
    piece(
      g,
      HAT,
      P([
        [14, GY - 30],
        [86, GY - 74],
        [104, GY - 6],
        [36, GY - 2]
      ])
    );
    piece(
      g,
      '#B8433F',
      P([
        [64, GY - 12],
        [100, GY - 22],
        [104, GY - 6],
        [60, GY - 2]
      ]),
      0.4
    );
    piece(g, BEARD, E(16, GY - 30, 15, 14), 0.5);
    // the far boot, behind
    piece(
      g,
      BOOT2,
      P([
        [580, GY],
        [582, GY - 82],
        [604, GY - 122],
        [628, GY - 124],
        [638, GY - 96],
        [640, GY]
      ])
    );
    // his legs in patched trousers
    piece(g, TROUSERS, U(C(440, GY - 46, 612, GY - 52, 40, 34)));
    ink(g, TROUSERS2, C(450, GY - 22, 612, GY - 26, 10, 8));
    piece(
      g,
      PATCH,
      P([
        [516, GY - 86],
        [552, GY - 88],
        [556, GY - 56],
        [518, GY - 54]
      ]),
      0.3
    );
    for (const x of [522, 534, 546])
      line(g, '#B98A4A', 1.6, [
        [x, GY - 86],
        [x + 2, GY - 56]
      ]);
    // the near boot, toes up, with a hole: his big toe pokes out
    piece(
      g,
      BOOT,
      P([
        [604, GY],
        [606, GY - 92],
        [630, GY - 136],
        [664, GY - 140],
        [680, GY - 108],
        [682, GY]
      ])
    );
    piece(
      g,
      BOOT2,
      P([
        [604, GY],
        [604, GY - 12],
        [684, GY - 12],
        [684, GY]
      ]),
      0.4
    );
    ink(g, BOOT2, E(650, GY - 70, 14, 5));
    {
      const [tx, ty, ta] = f === 3 ? [666, GY - 150, 0.5] : [656, GY - 146, 0];
      g.save();
      g.translate(tx, ty);
      g.rotate(ta);
      piece(g, SK, E(0, 0, 12, 14), 0.6);
      ink(g, '#F8E3D2', E(-2, -7, 6, 4));
      g.restore();
    }
    // his body: a big mossy jumper, rising and falling as he breathes, flowers growing on it
    const bt = 96 - lift;
    piece(
      g,
      JUMPER,
      SM([
        [200, GY],
        [214, 168],
        [262, bt + 24],
        [330, bt],
        [404, bt + 6],
        [452, bt + 40],
        [476, 196],
        [480, GY]
      ])
    );
    for (let i = 0; i < 6; i++)
      ink(g, JUMPER2, C(232 + i * 38, GY - 8, 244 + i * 38, bt + 40 + Math.abs(i - 2.5) * 14, 2.4)); // the knit's ribs
    ink(g, 'rgba(255,255,255,.18)', E(330, bt + 22, 50, 12));
    for (const [x, dy] of [
      [288, 18],
      [312, 6],
      [356, 2],
      [392, 8],
      [420, 20]
    ]) {
      line(g, '#5E8A4A', 2.4, [
        [x, bt + dy + 4],
        [x - 4, bt + dy - 10]
      ]);
    }
    flower(g, 296, bt + 4, '#F4A6C4');
    flower(g, 352, bt - 10, '#FBF5EA');
    flower(g, 402, bt - 4, '#BBA6EA');
    flower(g, 430, bt + 12, '#F2B56B');
    // his arm, lying on his belly (awake it is a card of its own, on a pin at his shoulder)
    if (!awake) {
      piece(g, JUMPER2, U(C(236, 214, 318, bt + 62, 22, 20)));
      piece(g, SK, E(330, bt + 56, 22, 20), 0.7);
    } else piece(g, JUMPER2, E(238, 212, 24, 24), 0.5);
    // his head, looking up at the sky
    piece(g, BEARD2, U(E(88, 182, 34, 46), E(110, 140, 30, 22))); // (his white hair, at the back of his head on the grass)
    piece(g, SK2, E(104, 188, 14, 18), 0.5);
    piece(g, SK, E(136, 186, 66, 62));
    // the beard: a big soft cloud over his chin and down his chest
    piece(
      g,
      BEARD,
      SM([
        [146, 222],
        [170, 180],
        [204, 166],
        [246, 172],
        [282, 196],
        [276, 236],
        [228, 254],
        [160, 252]
      ])
    );
    for (const [x, y] of [
      [196, 206],
      [226, 214],
      [252, 206],
      [214, 236]
    ])
      line(g, BEARD2, 2.2, [
        [x, y],
        [x + 10, y + 12]
      ]);
    // eyes, brows, the nose, the mouth
    if (f === 5) {
      eye(g, 152, 144, 7);
      eye(g, 186, 146, 6.4);
    } else if (f === 6 || f === 8) {
      line(g, DARK, 3, arc(152, 150, 9, 1.15 * Math.PI, 1.85 * Math.PI, 6));
      line(g, DARK, 3, arc(186, 152, 8, 1.15 * Math.PI, 1.85 * Math.PI, 6));
    } else if (f === 2 || f === 7) {
      line(g, DARK, 3.2, [
        [140, 146],
        [152, 152],
        [162, 144]
      ]);
      line(g, DARK, 3.2, [
        [176, 148],
        [186, 154],
        [194, 146]
      ]);
    } else if (f === 3 || f === 4) {
      line(g, DARK, 3, arc(152, 148, 9, 1.15 * Math.PI, 1.85 * Math.PI, 6));
      line(g, DARK, 3, arc(186, 150, 8, 1.15 * Math.PI, 1.85 * Math.PI, 6));
    } else {
      line(g, DARK, 3, arc(152, 146, 9, 0.15 * Math.PI, 0.85 * Math.PI, 6));
      line(g, DARK, 3, arc(186, 148, 8, 0.15 * Math.PI, 0.85 * Math.PI, 6));
    }
    piece(g, BEARD, E(150, 132, 16, 7), 0.3);
    piece(g, BEARD, E(186, 134, 14, 6), 0.3);
    // the big round nose: in his face, under his eyes and over his mouth (Oscar: it stood on top of his head, "as if the nose
    // is on the eyebrows")
    piece(g, f === 2 ? '#E88F86' : '#EFAA8E', E(175, 173 - (f === 2 ? 2 : 0), 18, 15), 1);
    ink(g, 'rgba(255,235,220,.45)', E(168, 167, 6, 4, -0.4));
    ink(g, SK2, E(182, 182, 4.5, 2.6));
    ink(g, 'rgba(240,120,140,.45)', E(132, 172, 12, 8));
    if (f === 7) {
      ink(g, MOUTH, E(204, 196, 15, 20));
      ink(g, '#EE8FA6', E(204, 208, 8, 6));
    } else if (f === 6 || f === 8) {
      ink(
        g,
        MOUTH,
        SM([
          [190, 186],
          [218, 186],
          [212, 200],
          [204, 205],
          [196, 200]
        ])
      );
      ink(g, '#EE8FA6', E(204, 200, 6, 3.5));
    } else if (f === 5) line(g, MOUTH, 3.2, arc(203, 184, 11, 0.15 * Math.PI, 0.85 * Math.PI, 8));
    else if (f === 2) {
      ink(g, MOUTH, E(202, 192, 11, 12));
      ink(g, '#EE8FA6', E(202, 198, 6, 4));
    } else if (f === 3 || f === 4) line(g, MOUTH, 3, arc(200, 186, 10, 0.15 * Math.PI, 0.85 * Math.PI, 8));
    else ink(g, MOUTH, E(203, 191, f === 0 ? 5 : 7, f === 0 ? 4 : 6));
  }
};
/** his near arm, awake: a paper arm on a pin, the pin at the bottom middle of the card (his shoulder), the arm pointing up
 *  out of it to a big open hand, cupped, that she can stand in. The world turns it about the pin (`lean`) */
export const GIANT_ARM = {
  w: 120,
  h: 300,
  frames: 1,
  size: 3.0,
  flat: true,
  draw(g) {
    piece(g, JUMPER2, U(C(60, 270, 60, 104, 25, 23)));
    for (const y of [150, 190, 230]) ink(g, JUMPER, C(42, y, 78, y - 4, 2.4)); // (the knit's ribs, round the sleeve)
    piece(g, JUMPER, E(60, 104, 27, 12), 0.4); // the cuff
    piece(
      g,
      SK,
      SM([
        [24, 60],
        [30, 92],
        [60, 102],
        [90, 92],
        [96, 60],
        [84, 72],
        [60, 76],
        [36, 72]
      ])
    );
    for (const x of [34, 50, 68, 84])
      piece(g, SK, C(x, 62, x + (x - 60) * 0.12, 36 + Math.abs(x - 59) * 0.4, 8.5), 0.5); // fingers, curled up
    piece(g, SK, C(98, 84, 108, 56, 9), 0.5); // his thumb
    ink(g, SK2, C(34, 84, 86, 84, 2));
    ink(g, 'rgba(240,120,140,.3)', E(60, 88, 14, 6));
    piece(g, JUMPER2, E(60, 276, 22, 22), 0.4); // his shoulder, where the pin is
    ink(g, '#E6B748', E(60, 276, 5, 5)); // (the brass pin)
  }
};
/** a Z floating up out of his snore */
const ZED = {
  w: 60,
  h: 60,
  frames: 1,
  size: 0.26,
  thing: true,
  draw(g) {
    piece(
      g,
      '#FBF7EE',
      P([
        [8, 8],
        [52, 8],
        [52, 18],
        [24, 42],
        [52, 42],
        [52, 52],
        [8, 52],
        [8, 42],
        [36, 18],
        [8, 18]
      ])
    );
    ink(
      g,
      '#BBA6EA',
      P([
        [12, 11],
        [48, 11],
        [48, 15],
        [12, 15]
      ])
    );
  }
};
/** the little blue bird that lives in his beard: 0 wings down, 1 wings up */
const BIRD = {
  w: 90,
  h: 70,
  frames: 2,
  size: 0.42,
  draw(g, f) {
    piece(g, '#6FA8D8', E(44, 40, 24, 18));
    piece(g, '#FBF5EA', E(48, 46, 14, 10), 0.3);
    piece(g, '#6FA8D8', E(66, 28, 13, 12));
    piece(
      g,
      '#F2B56B',
      P([
        [76, 26],
        [88, 30],
        [76, 33]
      ]),
      0.3
    );
    ink(g, DARK, E(70, 26, 2.6, 3));
    piece(
      g,
      '#4F86B8',
      f
        ? P([
            [30, 34],
            [44, 4],
            [52, 32]
          ])
        : P([
            [30, 40],
            [50, 62],
            [56, 40]
          ]),
      0.5
    );
    piece(
      g,
      '#4F86B8',
      P([
        [22, 38],
        [4, 30],
        [8, 44]
      ]),
      0.4
    );
  }
};

/** the giant lying at (x, z) in the set's measure, his feet on the ground at height y; head to the west */
export function giant(S, x, y, z) {
  const { sfx, girl } = S,
    f = S.figure('reus', GIANT),
    [wx, wz] = S.at([x, z]),
    ox = wx - x,
    oz = wz - z;
  f.x = wx;
  f.z = wz;
  f.floatY = f.y = y;
  f.face = 1;
  f.flat = true;
  const W = (GIANT.size * GIANT.w) / GIANT.h,
    at = (dx, dy) => [wx + (dx / GIANT.w - 0.5) * W, y + (1 - dy / GIANT.h) * GIANT.size]; // a point of the drawing, in the world
  for (let k = 0; k < 7; k++) S.solid({ x: x - W * 0.42 + k * W * 0.14, z, r: 0.6 });
  const zeds = [0, 1, 2].map(i => {
    const q = S.figure('reus-z' + i, ZED);
    q.g.visible = false;
    return { q, t: -1 };
  });
  const bird = S.figure('reus-vogel', BIRD);
  bird.g.visible = false;
  // awake: his near arm on its pin at his shoulder; the bell she rings; his hanky; the stars in the sky
  const arm = S.figure('reus-arm', GIANT_ARM),
    [shX, shY] = at(238, 212),
    PIN = [shX, shY - 0.24],
    REACH = 2.5, // (from the pin to where she stands in his palm)
    REST = -1.2; // (lying across his belly)
  arm.flat = true;
  arm.thing = true;
  arm.g.visible = false;
  arm.x = PIN[0];
  arm.z = wz + 0.14;
  arm.floatY = arm.y = PIN[1];
  arm.lean = REST;
  const palm = (a = arm.lean) => [PIN[0] - Math.sin(a) * REACH, PIN[1] + Math.cos(a) * REACH]; // where her feet go in his hand
  const bell = S.figure('reus-bel', THINGS.bel),
    hanky = S.figure('reus-zakdoek', THINGS.zakdoek);
  for (const q of [bell, hanky]) {
    q.thing = true;
    q.flat = true;
    q.g.visible = false;
  }
  bell.g.scale.setScalar(1.5);
  const starGeo = (() => {
      // a five-pointed star a hand across, cut from gold card, with a thin edge
      const sh = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const a = Math.PI / 2 + (i / 10) * Math.PI * 2,
          r = i % 2 ? 0.15 : 0.36;
        sh[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      return new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false });
    })(),
    starMat = new THREE.MeshStandardMaterial({
      color: '#f2c65c',
      emissive: '#f2b640',
      emissiveIntensity: 0.9,
      roughness: 0.6,
      flatShading: true,
      side: THREE.DoubleSide
    }),
    stars = [];
  let mode = null,
    awake = false,
    alone = 0,
    wave = 0,
    t = 0,
    breath = 0,
    sneezes = 0,
    giggles = 0,
    rumbles = 0,
    wakes = 0,
    tosses = 0,
    caught = 0,
    zedT = 0,
    zi = 0,
    birdT = -1,
    jumps = 0,
    more = 0,
    from = null,
    squash = 0;
  const spots = {};
  const hit = (name, dx0, dy0, dx1, dy1, fn) => {
    // an invisible box over a part of him, just in front of the card, for a finger
    const [ax, ay] = at(dx0, dy1),
      [bx, by] = at(dx1, dy0),
      m = new THREE.Mesh(
        new THREE.BoxGeometry(bx - ax, by - ay, 0.5),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
    m.position.set((ax + bx) / 2 - wx + x, (ay + by) / 2, z + 0.3);
    m.userData.live = true;
    S.root.add(m);
    S.tap(
      m,
      () => {
        if (mode === 'jump') more = Math.min(more + 1, 6);
        else if (!mode) fn();
      },
      name
    );
    spots[name] = [m.position.x, m.position.y, m.position.z];
  };
  const nose = () => {
    if (awake) return toss();
    mode = 'sneeze';
    t = 0;
    sneezes++;
  };
  const rumble = () => {
    mode = 'rumble';
    t = 0;
    rumbles++;
    sfx.rumble(0.5);
  };
  // his belly: she climbs up onto it and bounces; it gives under her each time she lands, and he smiles in his sleep. Awake, he
  // laughs, and his laugh throws her higher every time
  const BX = 350,
    FRONT = 0.95,
    UP = 0.75,
    HOP = 0.72,
    HIGH = 0.6;
  const jump = {
    look: [wx, wz],
    shot: { ly: 1.3 },
    step(dt) {
      t += dt;
      const [bx, by] = at(BX, 96),
        top = by - girl.y,
        n = 4 + more,
        hop = awake ? HOP * 1.45 : HOP;
      if (t < UP) {
        const k = t / UP;
        girl.x = from[0] + (bx - from[0]) * k;
        girl.z = from[1] + (wz + 0.1 - from[1]) * k;
        girl.lift = top * k + Math.sin(k * Math.PI) * 0.7;
        girl.poseName = 'up';
        girl.view = 'front';
        return;
      }
      const b = (t - UP) / hop,
        i = Math.floor(b),
        p = b - i;
      if (i < n) {
        if (i !== jump.i) {
          jump.i = i;
          squash = 0.16;
          jumps++;
          sfx.boing();
          if (awake) sfx.hoho();
          else if (i % 2) (sfx.giggle || sfx.peep)();
          S.confetti(bx, by + 0.1, wz + 0.2, ['#F4A6C4', '#FBF5EA', '#BBA6EA', '#F2B56B'], 4, undefined, 1.2);
        }
        const high = awake ? 1.2 + i * 0.55 : HIGH * (i === n - 1 ? 1.3 : 1);
        girl.x = bx;
        girl.z = wz + 0.1;
        girl.lift = top - (squash > 0 ? 0.12 : 0) + Math.sin(p * Math.PI) * high;
        girl.poseName = p < 0.5 ? 'up' : null;
        girl.view = 'front';
        girl.lean = awake && i === n - 1 && p < 0.92 ? -p * Math.PI * 2 : 0; // (the last one, awake: a somersault)
        jump.shot.ly = awake ? 1.3 + girl.lift * 0.5 : 1.3;
        return;
      }
      girl.lean = 0;
      const k = Math.min(1, (t - UP - n * hop) / 0.6);
      girl.x = bx + k * 0.4;
      girl.z = wz + 0.1 + (FRONT + 0.2) * k;
      girl.lift = top * (1 - k) + Math.sin(k * Math.PI) * 0.9;
      girl.poseName = 'up';
      if (k >= 1) {
        girl.lift = 0;
        girl.poseName = null;
        girl.hopV = 2.4;
        sfx.thud();
        S.stopPlay();
        if (awake) {
          mode = 'laugh';
          t = 0;
          sfx.hoho();
        } else rumble();
      }
    }
  };
  const belly = () => {
    S.walkThen(
      at(BX, 96)[0] - 0.3,
      wz + FRONT,
      () => {
        if (S.playing() || mode) return;
        mode = 'jump';
        t = 0;
        more = 0;
        jump.i = -1;
        jump.shot.ly = 1.3;
        from = [girl.x, girl.z];
        alone = 0;
        sfx.hop();
        S.play(jump);
      },
      1.0
    );
  };
  const toes = () => {
    mode = 'giggle';
    t = 0;
    giggles++;
  };

  /* the bell: she stands by his head, holds it up and rings it by his ear; he stirs, yawns an enormous yawn and stretches his
     arm up, opens his eyes and waves to her. A little film (bars, the camera back to see all of him) */
  const RING = 1.9;
  const wake = {
    cinema: true,
    look: [at(330, 0)[0], wz],
    rate: 1.4,
    shot: { span: 12.5, tall: 9, rise: 0.3, riseTall: 0.44, ly: 1.2, fx: 1, fz: 1, lag: 1, dof: 0.4, range: 3 },
    step(dt) {
      t += dt;
      girl.walking = false;
      const h = S.head();
      if (t < RING + 0.4) {
        // up goes the bell, over her head, and it rings: ding, dong, ding
        girl.view = 'front';
        girl.poseName = 'up';
        bell.g.visible = true;
        bell.x = h.x;
        bell.z = h.z + 0.05;
        bell.floatY = bell.y = h.y + 0.08;
        const k = Math.floor((t - 0.3) * 3.4);
        if (t > 0.3 && k !== Math.floor((t - 0.3 - dt) * 3.4) && t < RING) {
          bell.setFrame(k % 2 ? 1 : 2);
          ding(sfx, k);
          const [ex, ey] = at(120, 150);
          S.confetti(ex, ey, wz + 0.4, ['#fff3c4', '#f2c65c'], 3, S.starGeo, 1);
        }
        if (t >= RING) bell.setFrame(0);
      } else if (bell.g.visible) {
        bell.g.visible = false;
        girl.poseName = null;
      }
      // him: a twitch, a twitch, then the yawn and the stretch, then his eyes open and he waves
      const Y0 = RING + 0.3,
        Y1 = Y0 + 2.2;
      if (t < Y0) f.setFrame(t > RING - 0.5 ? Math.floor(t * 8) % 2 : Math.sin(breath * 1.3) > 0 ? 0 : 1);
      else if (t < Y1) {
        if (!arm.g.visible) {
          arm.g.visible = true;
          arm.lean = REST;
          sfx.foghorn();
          f.hopV = 0.6;
        }
        f.setFrame(7);
        const k = (t - Y0) / (Y1 - Y0);
        arm.lean =
          REST + (0.25 - REST) * Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5) * (k < 0.75 ? 1 : (1 - k) / 0.25 + 0.0);
      } else {
        if (!awake) {
          awake = true;
          wakes++;
          sfx.hoho();
          S.confetti(...at(150, 120), wz + 0.4, ['#f2c65c', '#fbf5ea', '#f4a6c4', '#9ed9cf'], 18, S.starGeo, 2.4);
          f.hopV = 0.8;
        }
        f.setFrame(5);
        wave = t - Y1;
        arm.lean = waveLean(wave);
        if (t > Y1 + 2.2) {
          t = 0;
          mode = null;
          alone = 0;
          arm.lean = REST;
          S.stopPlay();
        }
      }
    }
  };
  /** his arm waving: up from his belly, three waves, down again (w: seconds since it began) */
  const waveLean = w =>
    w > 2
      ? REST
      : REST +
        (-0.15 - REST) * Math.sin(Math.min(1, w / 2) * Math.PI) +
        Math.sin(w * 9) * 0.18 * Math.sin(Math.min(1, w / 2) * Math.PI);
  const ring = () => {
    if (!S.gear.bell || awake || mode || S.playing()) return false;
    const [hx] = at(150, 0);
    S.walkThen(
      hx,
      wz + 1.15,
      () => {
        if (S.playing() || mode || awake) return;
        mode = 'wake';
        t = 0;
        girl.face = -1;
        S.play(wake);
      },
      0.9
    );
    return true;
  };
  const head = () => {
    if (awake) return toss();
    if (!ring()) nose();
  };

  /* the toss: he scoops her into his palm, lifts her high over him, winds back and throws her up, up, up into the sky,
     somersaulting. At the top his red hanky opens over her and she floats down under it, swaying; a push left or right
     steers her (through the golden stars that hang in the air: each one sings) */
  const G = 6,
    APEX = 14,
    FALL = 1.5;
  let fly = null;
  const toss = () => {
    if (mode || S.playing()) return;
    const sx = palm(-1.72)[0];
    S.walkThen(
      sx,
      wz + FRONT,
      () => {
        if (S.playing() || mode || !awake) return;
        mode = 'toss';
        t = 0;
        tosses++;
        alone = 0;
        fly = { ph: 'reach', x0: girl.x, z0: girl.z, vy: 0, vx: 0, spin: 0, chute: 0, notes: 0 };
        throwToy.shot = {
          span: 9,
          tall: 7,
          rise: 0.3,
          riseTall: 0.44,
          ly: 0.8,
          fx: 1,
          fz: 1,
          lag: 1,
          dof: 0.35,
          range: 4
        };
        girl.face = -1;
        S.play(throwToy);
      },
      1.0
    );
  };
  const dropStars = (top, x0) => {
    for (const q of stars) q.m.visible = false;
    for (let i = 0; i < 6; i++) {
      let q = stars[i];
      if (!q) {
        const m = new THREE.Mesh(starGeo, starMat);
        m.userData.live = true;
        S.root.add(m);
        q = stars[i] = { m };
      }
      q.x = x0 + [-1.6, 1.4, -0.4, 2.0, -1.9, 0.8][i];
      q.y = top - 2.2 - i * 1.9;
      q.m.position.set(q.x - ox, q.y, fly.z0 - 0.05 - oz);
      q.m.visible = true;
      q.got = false;
    }
  };
  const SCALE = [523.3, 587.3, 659.3, 784, 880, 1046.5];
  const throwToy = {
    look: [wx, wz],
    rate: 2.2,
    shot: null,
    step(dt, inp) {
      t += dt;
      const q = fly,
        sh = throwToy.shot;
      girl.walking = false;
      const inHand = (a, zk) => {
        arm.lean = a;
        const [px, py] = palm(a);
        girl.x = px;
        girl.z = q.z0 + (wz + 0.32 - q.z0) * zk;
        girl.lift = py - girl.y - 0.05;
      };
      if (q.ph === 'reach') {
        // down comes his hand beside her; she climbs into his palm
        const k = Math.min(1, t / 0.9);
        arm.lean = REST + (-1.72 - REST) * k * k * (3 - 2 * k);
        f.setFrame(5);
        if (k >= 1) {
          q.ph = 'lift';
          t = 0;
          sfx.hop();
          girl.view = 'front';
        }
      } else if (q.ph === 'lift') {
        // up she goes in his hand, high over him; he laughs
        const k = Math.min(1, t / 1.6),
          e = k * k * (3 - 2 * k);
        inHand(-1.72 + (0.12 + 1.72) * e, Math.min(1, t / 0.4));
        girl.poseName = k > 0.3 ? 'up' : null;
        girl.view = 'front';
        f.setFrame(k > 0.5 ? 6 : 5);
        if (Math.floor(t * 2) !== Math.floor((t - dt) * 2)) (sfx.giggle || sfx.peep)();
        sh.ly = 0.8 + girl.lift * 0.6;
        if (k >= 1) {
          q.ph = 'wind';
          t = 0;
        }
      } else if (q.ph === 'wind') {
        // back he winds... and throws!
        const k = Math.min(1, t / 0.5);
        inHand(0.12 + 0.38 * Math.sin(k * Math.PI * 0.5), 1);
        if (k >= 1) {
          q.ph = 'throw';
          t = 0;
        }
      } else if (q.ph === 'throw') {
        const k = Math.min(1, t / 0.2);
        inHand(0.5 - 1.0 * k, 1);
        if (k >= 1) {
          q.ph = 'up';
          t = 0;
          q.vy = Math.sqrt(2 * G * (APEX - girl.lift));
          q.vx = 0.25;
          sfx.whoosh();
          sfx.hoho();
          f.setFrame(6);
          S.confetti(
            girl.x,
            girl.y + girl.lift,
            girl.z,
            ['#f2c65c', '#fbf5ea', '#f4a6c4', '#9ed9cf', '#bba6ea'],
            20,
            S.starGeo,
            3
          );
        }
      } else if (q.ph === 'up') {
        // up into the sky, somersaulting
        girl.lift += q.vy * dt;
        girl.x += q.vx * dt;
        q.vy -= G * dt;
        q.spin += dt * 4.2;
        girl.lean = -q.spin;
        girl.poseName = 'up';
        girl.view = 'front';
        if (Math.floor(t * 6) !== Math.floor((t - dt) * 6))
          S.confetti(girl.x, girl.y + girl.lift, girl.z, ['#fff3c4', '#f2c65c', '#f4a6c4'], 2, S.starGeo, 0.6);
        if (q.vy <= 0) {
          // the top: pop! his hanky opens over her
          q.ph = 'down';
          t = 0;
          girl.lean = 0;
          hanky.g.visible = true;
          hanky.g.scale.setScalar(0.2);
          sfx.flutter();
          sfx.chime();
          dropStars(girl.lift + girl.y, girl.x);
        }
      } else if (q.ph === 'down') {
        // down she floats, swaying under the hanky; a push steers her
        q.chute = Math.min(1, q.chute + dt * 3);
        hanky.g.scale.setScalar(0.2 + 0.8 * (1 - Math.pow(1 - q.chute, 3)));
        q.vy += (-FALL - q.vy) * Math.min(1, dt * 2.5);
        q.vx += ((inp.x || 0) * 2.2 - q.vx) * Math.min(1, dt * 2.2);
        let nx = girl.x + q.vx * dt;
        if (nx < q.x0 - 3.5 || nx > q.x0 + 4.5 || !S.dry(nx, q.z0)) {
          nx = girl.x;
          q.vx = 0;
        } // (she comes down on the grass in front of him, never in the sea)
        girl.x = nx;
        girl.z += (q.z0 - girl.z) * Math.min(1, dt * 1.5);
        girl.lift = Math.max(0, girl.lift + q.vy * dt);
        const sway = Math.sin(t * 1.7) * 0.14 - q.vx * 0.06;
        girl.lean = sway * 0.5;
        girl.poseName = 'up';
        girl.view = 'front';
        const hd = S.head();
        hanky.x = hd.x;
        hanky.z = girl.z - 0.04;
        hanky.floatY = hanky.y = hd.y + 0.05;
        hanky.lean = sway;
        hanky.setFrame(Math.floor(t * 1.7) % 2);
        for (const s of stars)
          if (s.m.visible && !s.got) {
            s.m.rotation.z = Math.sin(t * 2 + s.x) * 0.3;
            s.m.scale.setScalar(1 + Math.sin(t * 5 + s.y) * 0.1); // (they twinkle)
            if (Math.abs(s.x - girl.x) < 0.75 && Math.abs(s.y - (girl.y + girl.lift + 0.8)) < 0.9) {
              s.got = true;
              s.m.visible = false;
              caught++;
              sfx.note(SCALE[Math.min(SCALE.length - 1, q.notes++)]);
              S.confetti(s.x, s.y, fly.z0, ['#fff3c4', '#f2c65c', '#fbf5ea'], 10, S.starGeo, 2);
            }
          }
        if (girl.lift <= 0) {
          q.ph = 'land';
          t = 0;
          girl.lift = 0;
          girl.lean = 0;
          girl.hopV = 2.2;
          sfx.thud();
          (sfx.giggle || sfx.peep)();
          S.confetti(girl.x, girl.y + 0.1, girl.z, ['#d9534f', '#fbf5ea', '#9ed9cf'], 10, undefined, 1.6);
        }
      } else if (q.ph === 'land') {
        // the hanky settles over her and blows away up to him; she giggles
        hanky.floatY = hanky.y = Math.max(girl.y, hanky.y - dt * 1.2);
        hanky.lean *= 0.9;
        hanky.g.scale.setScalar(Math.max(0.01, 1 - t * 1.2));
        if (t > 0.9) endToss();
        sh.ly += (0.8 - sh.ly) * Math.min(1, dt * 3);
        return;
      }
      if (q.ph === 'up' || q.ph === 'down') {
        // the camera goes up with her, a little back, and lets her lead a little higher in the picture
        const hgt = girl.lift;
        sh.ly = 0.8 + hgt * 0.92 + Math.max(0, q.vy) * 0.55; // (going up fast, it looks ahead of her)
        throwToy.rate = 5;
        sh.span = 9 + Math.min(hgt, APEX) * 0.45;
        sh.tall = 7 + Math.min(hgt, APEX) * 0.35;
        sh.rise = 0.3 - Math.min(hgt, APEX) * 0.012;
        throwToy.look = [girl.x, wz];
        if (q.ph === 'up') arm.lean += (REST - arm.lean) * Math.min(1, dt * 2);
        else arm.lean = REST + Math.sin(t * 2.4) * 0.25 + 0.6; // (he watches her and waves her down)
        f.setFrame(q.ph === 'up' ? 6 : 5);
      } else {
        throwToy.look = [wx, wz];
        throwToy.rate = 2.2;
      }
    }
  };
  const endToss = () => {
    hanky.g.visible = false;
    hanky.lean = 0;
    hanky.g.scale.setScalar(1);
    for (const s of stars) s.m.visible = false;
    girl.lean = 0;
    girl.lift = 0;
    girl.poseName = null;
    arm.lean = REST;
    fly = null;
    mode = 'laugh';
    t = 0;
    alone = 0;
    if (S.playing() === throwToy) S.stopPlay();
    sfx.hoho();
  };
  const hand = () => {
    if (awake && !mode) toss();
  };
  arm.onTap = hand;

  hit('reusoor', 0, 40, 150, 262, head);
  hit('reusneus', 150, 70, 236, 236, nose);
  hit('reusbuik', 236, 70, 500, 262, belly);
  hit('reustenen', 560, 96, 700, 262, toes);
  f.onTap = belly;
  const onBell = () => Math.hypot(girl.x - wx, girl.z - wz) < 8 && ring(); // (the bell in her row at the top, tapped: rung near him, it wakes him)
  if (S.bellHook) S.bellHook(onBell);
  return {
    f,
    spots,
    ring,
    state: () => ({
      mode,
      awake,
      sneezes,
      giggles,
      rumbles,
      jumps,
      wakes,
      tosses,
      caught,
      stars: stars
        .filter(q => q.m.visible)
        .map(q => {
          const v = q.m.getWorldPosition(new THREE.Vector3());
          return [+v.x.toFixed(1), +v.y.toFixed(1), +v.z.toFixed(1)];
        }),
      fly: fly && fly.ph,
      lift: girl.lift,
      frame: f.frame,
      bird: birdT >= 0
    }),
    step({ dt }) {
      if (mode !== 'jump' && mode !== 'wake' && mode !== 'toss') t += dt;
      breath += dt;
      squash = Math.max(0, squash - dt);
      const near = Math.hypot(girl.x - wx, girl.z - wz) < 4.5;
      if (mode === 'jump' && S.playing() !== jump) {
        mode = null;
        girl.lean = 0;
      } // (something else took her off him)
      if (mode === 'wake' && S.playing() !== wake) {
        mode = null;
        bell.g.visible = false;
        if (!awake) arm.g.visible = false;
      }
      if (mode === 'toss' && S.playing() !== throwToy) endToss();
      arm.g.visible = awake || mode === 'wake' ? arm.g.visible || awake : false;
      // awake, left alone a while (or she is gone from him), he yawns and falls asleep again
      if (awake && !mode) {
        alone += dt * (Math.hypot(girl.x - wx, girl.z - wz) < 9 ? 1 : 3);
        if (alone > 40) {
          mode = 'sleep';
          t = 0;
        }
      }
      if (mode === 'jump') f.setFrame(awake ? (squash > 0 ? 8 : 6) : squash > 0 ? 4 : 1);
      else if (mode === 'wake' || mode === 'toss') {
        // (their toys move him)
      } else if (mode === 'sleep') {
        f.setFrame(t < 1.8 ? 7 : 1);
        arm.lean = REST;
        if (t - dt < 0.1 && t >= 0.1) sfx.foghorn();
        if (t > 1.8) {
          awake = false;
          arm.g.visible = false;
          mode = null;
        }
      } else if (mode === 'laugh') {
        f.setFrame(Math.floor(t * 6) % 2 ? 6 : 5);
        arm.lean = waveLean(t);
        if (t > 1.6) {
          mode = null;
          arm.lean = REST;
        }
      } else if (mode === 'sneeze') {
        // a twitch, a twitch... ATCHOO
        f.setFrame(t < 0.35 ? 1 : t < 0.55 ? 0 : t < 0.8 ? 1 : t < 1.0 ? 0 : t < 1.9 ? 2 : 1);
        if ((t - dt < 0.35 && t >= 0.35) || (t - dt < 0.8 && t >= 0.8)) {
          sfx.peep();
          f.hopV = 0.4;
        }
        if (t - dt < 1.0 && t >= 1.0) {
          sfx.sneeze ? sfx.sneeze() : sfx.whoosh();
          const [nx, ny] = at(178, 160);
          S.confetti(nx, ny, wz + 0.3, ['#F4A6C4', '#FBF5EA', '#BBA6EA', '#F2B56B', '#F2D86B'], 40, S.starGeo, 5);
          for (const q of [girl, S.uni, S.zus && S.zus()].filter(Boolean))
            if (!q.away && Math.hypot(q.x - wx, q.z - wz) < 7) q.hopV = 4.2;
          f.hopV = 1.2;
        }
        if (t > 2.2) mode = null;
      } else if (mode === 'rumble') {
        // his tummy rumbles; the bird pops out of his beard
        f.setFrame(Math.floor(t * 10) % 2);
        f.g.rotation.z = Math.sin(t * 40) * 0.006 * Math.max(0, 1 - t);
        if (t - dt < 0.5 && t >= 0.5) birdT = 0;
        if (t > 1.2) {
          mode = null;
          f.g.rotation.z = 0;
        }
      } else if (mode === 'giggle') {
        // his toe wiggles, and he giggles (in his sleep, or awake)
        f.setFrame(awake ? (Math.floor(t * 6) % 2 ? 6 : 5) : Math.floor(t * 6) % 2 ? 3 : 1);
        if (Math.floor(t * 6) !== Math.floor((t - dt) * 6)) (sfx.giggle || sfx.peep)();
        if (t > 1.6) mode = null;
      } else if (awake) {
        // awake and watching her; now and then, when she is close, a wave
        f.setFrame(5);
        wave += dt;
        if (wave > 7 && near) wave = 0;
        arm.lean = wave < 2.2 ? waveLean(wave) : REST;
      } else {
        f.setFrame(Math.sin(breath * 1.3) > 0 ? 0 : 1);
        // close by, he can be heard snoring, and a Z floats up now and then
        if (near && Math.sin(breath * 1.3) > 0 && Math.sin((breath - dt) * 1.3) <= 0) {
          (sfx.snore || sfx.moo)();
          zedT = 0;
          const z0 = zeds[zi++ % 3];
          z0.t = 0;
          z0.q.g.visible = true;
        }
      }
      for (const q of zeds)
        if (q.t >= 0) {
          q.t += dt;
          const [mx, my] = at(208, 182);
          q.q.x = mx + q.t * 0.25 + Math.sin(q.t * 3) * 0.08;
          q.q.z = wz + 0.2;
          q.q.floatY = q.q.y = my + q.t * 0.55;
          q.q.g.scale.setScalar(0.6 + q.t * 0.3);
          if (q.t > 2.2) {
            q.t = -1;
            q.q.g.visible = false;
          }
        }
      if (birdT >= 0) {
        birdT += dt;
        const k = Math.min(1, birdT / 3.2),
          [bx, by] = at(226, 196),
          a = k * Math.PI * 2;
        bird.g.visible = true;
        bird.x = bx + Math.sin(a) * 1.3;
        bird.z = wz + 0.35;
        bird.floatY = bird.y = by + Math.sin(k * Math.PI) * 1.2 + (1 - Math.cos(a)) * 0.2;
        bird.face = Math.cos(a) >= 0 ? 1 : -1;
        bird.setFrame(Math.floor(birdT * 10) % 2);
        if (Math.floor(birdT * 1.4) !== Math.floor((birdT - dt) * 1.4) && k < 0.9) sfx.peep();
        if (k >= 1) {
          birdT = -1;
          bird.g.visible = false;
        }
      }
    }
  };
}
