// The meadow's sleeping giant (Oscar, 2026-11-29: "meadow needs a memorable character to interact with ... not
// necessarily for story but just in general"). An old giant lies asleep in the grass on the meadow's south shore, on his
// back, his woolly hat fallen off behind his head, a mossy green jumper with flowers growing on his belly, patched
// trousers, and big boots with a hole that his big toe pokes out of. He breathes slowly; close by he can be heard snoring.
//   his nose    a tap: it twitches, twitches... ATCHOO! Petals fly everywhere and everybody near him jumps
//   his belly   a tap: she climbs up onto it and bounces, boing, boing (Oscar: "I want to be able to jump on the belly of the
//               sleeping giant"); a tap while she bounces, one more. Then it rumbles, and a little blue bird that lives in his
//               beard pops out, flies a loop, sings, and goes back
//   his toes    a tap: his big toe wiggles and he giggles in his sleep
// He never wakes up. Nothing here can go wrong.
import { THREE } from './kit.js';
import { E, S as SM, C, U, P, piece, ink, line } from './cut.js';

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

/** frames: 0 breathing in, 1 breathing out, 2 the sneeze, 3 a giggle (his toe wiggled), 4 his belly pressed down (she lands on it) */
export const GIANT = {
  w: 720,
  h: 270,
  frames: 5,
  size: 2.7,
  draw(g, f) {
    const lift = f === 0 ? 9 : f === 2 ? 14 : f === 4 ? -14 : 0,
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
    // his arm, lying on his belly
    piece(g, JUMPER2, U(C(236, 214, 318, bt + 62, 22, 20)));
    piece(g, SK, E(330, bt + 56, 22, 20), 0.7);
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
    if (f === 2) {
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
    if (f === 2) {
      ink(g, MOUTH, E(202, 192, 11, 12));
      ink(g, '#EE8FA6', E(202, 198, 6, 4));
    } else if (f === 3 || f === 4) line(g, MOUTH, 3, arc(200, 186, 10, 0.15 * Math.PI, 0.85 * Math.PI, 8));
    else ink(g, MOUTH, E(203, 191, f === 0 ? 5 : 7, f === 0 ? 4 : 6));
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
    [wx, wz] = S.at([x, z]);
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
  let mode = null,
    t = 0,
    breath = 0,
    sneezes = 0,
    giggles = 0,
    rumbles = 0,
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
  // his belly: she climbs up onto it and bounces; it gives under her each time she lands, and he smiles in his sleep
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
        n = 4 + more;
      if (t < UP) {
        const k = t / UP;
        girl.x = from[0] + (bx - from[0]) * k;
        girl.z = from[1] + (wz + 0.1 - from[1]) * k;
        girl.lift = top * k + Math.sin(k * Math.PI) * 0.7;
        girl.poseName = 'up';
        girl.view = 'front';
        return;
      }
      const b = (t - UP) / HOP,
        i = Math.floor(b),
        p = b - i;
      if (i < n) {
        if (i !== jump.i) {
          jump.i = i;
          squash = 0.16;
          jumps++;
          sfx.boing();
          if (i % 2) (sfx.giggle || sfx.peep)();
          S.confetti(bx, by + 0.1, wz + 0.2, ['#F4A6C4', '#FBF5EA', '#BBA6EA', '#F2B56B'], 4, undefined, 1.2);
        }
        girl.x = bx;
        girl.z = wz + 0.1;
        girl.lift = top - (squash > 0 ? 0.12 : 0) + Math.sin(p * Math.PI) * HIGH * (i === n - 1 ? 1.3 : 1);
        girl.poseName = p < 0.5 ? 'up' : null;
        girl.view = 'front';
        return;
      }
      const k = Math.min(1, (t - UP - n * HOP) / 0.6);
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
        rumble();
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
        from = [girl.x, girl.z];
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
  hit('reusneus', 90, 70, 236, 236, nose);
  hit('reusbuik', 236, 70, 500, 262, belly);
  hit('reustenen', 560, 96, 700, 262, toes);
  f.onTap = belly;
  return {
    f,
    spots,
    state: () => ({ mode, sneezes, giggles, rumbles, jumps, frame: f.frame, bird: birdT >= 0 }),
    step({ dt }) {
      if (mode !== 'jump') t += dt;
      breath += dt;
      squash = Math.max(0, squash - dt);
      const near = Math.hypot(girl.x - wx, girl.z - wz) < 4.5;
      if (mode === 'jump' && S.playing() !== jump) mode = null; // (something else took her off him)
      if (mode === 'jump')
        f.setFrame(squash > 0 ? 4 : 1); // (her toy moves her; his belly gives each time she lands)
      else if (mode === 'sneeze') {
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
        // his toe wiggles, and he giggles in his sleep
        f.setFrame(Math.floor(t * 6) % 2 ? 3 : 1);
        if (Math.floor(t * 6) !== Math.floor((t - dt) * 6)) (sfx.giggle || sfx.peep)();
        if (t > 1.6) mode = null;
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
