// By the village's bridge, on the grass before the corn: somebody who holds up a stalk of corn. It does not need holding up.
// (Oscar, 2026-12-23: "a new character should be at the start of the corn field. doing something completely useless but
// funny"; what it is, is Claude's pick.) By himself he pushes with all his might, and now and then wipes his brow.
//   a tap      he waves, with one hand; the stalk sinks down on him, and he only just gets it up again
//   the next   he lets go of it, very carefully: it stands! Off he tiptoes, and behind his back it begins to lean
//   the next   its tassel tickles his nose. He sneezes himself onto his bottom, all the corn shivers, and the stalk swings to
//              and fro and stands there quite by itself. He looks at it for a while. Then he goes and holds it up again
// Nothing here needs the unicorn, and the picture does not move for it.
import { C, E, S as shape, U, piece, ink, line } from './cut.js';
import { CORN } from './corn.js';

const DARK = '#33262E',
  MOUTH = '#8A3D4C',
  SKIN = '#F4CDB0',
  SKIN2 = '#E2B293',
  SHIRT = '#F4ECDC',
  SHIRT2 = '#E2D6C1',
  VEST = '#E6B748',
  TROUSERS = '#6D6A92',
  TROUSERS2 = '#585678',
  SHOE = '#7A5A3E',
  HAIR = '#C4703F';
// how he stands, frame by frame: hip, chest, head [x, y, turned], the far and the near foot, the far and the near hand,
// eyes, mouth, and drops of sweat. The stalk is in front of him, on the right
const POSES = [
  // 0-1 pushes with all his might
  {
    hip: [92, 184],
    chest: [116, 144],
    head: [134, 86, 0.14],
    feet: [
      [90, 242],
      [40, 238]
    ],
    hands: [
      [192, 118],
      [190, 146]
    ],
    mouth: 'tight'
  },
  {
    hip: [90, 188],
    chest: [115, 150],
    head: [134, 93, 0.2],
    feet: [
      [90, 242],
      [40, 238]
    ],
    hands: [
      [192, 118],
      [190, 146]
    ],
    eyes: 'shut',
    mouth: 'tight',
    sweat: 1
  },
  // 2-3 waves, one hand on the stalk
  {
    hip: [98, 184],
    chest: [110, 142],
    head: [116, 82, -0.04],
    feet: [
      [108, 242],
      [70, 242]
    ],
    hands: [
      [190, 122],
      [48, 84]
    ],
    eyes: 'glad',
    mouth: 'laugh'
  },
  {
    hip: [98, 184],
    chest: [110, 142],
    head: [116, 82, -0.04],
    feet: [
      [108, 242],
      [70, 242]
    ],
    hands: [
      [190, 122],
      [38, 112]
    ],
    eyes: 'glad',
    mouth: 'laugh'
  },
  // 4 it comes down on him
  {
    raised: true,
    hip: [88, 204],
    chest: [102, 172],
    head: [108, 118, -0.18],
    feet: [
      [122, 242],
      [58, 242]
    ],
    hands: [
      [164, 96],
      [146, 88]
    ],
    eyes: 'wide',
    mouth: 'oh',
    sweat: 1
  },
  // 5 wipes his brow
  {
    hip: [98, 184],
    chest: [112, 143],
    head: [118, 84, 0.02],
    feet: [
      [108, 242],
      [66, 242]
    ],
    hands: [
      [190, 124],
      [92, 48]
    ],
    eyes: 'shut',
    mouth: 'smile',
    sweat: 1
  },
  // 6 lets go of it: his hands still about it
  {
    hip: [98, 184],
    chest: [104, 142],
    head: [108, 82, 0.05],
    feet: [
      [110, 242],
      [78, 242]
    ],
    hands: [
      [164, 128],
      [158, 152]
    ],
    eyes: 'wide',
    mouth: 'small'
  },
  // 7-8 on tiptoe
  {
    hip: [106, 180],
    chest: [108, 138],
    head: [112, 78, 0],
    feet: [
      [146, 232],
      [92, 236]
    ],
    hands: [
      [152, 128],
      [128, 138]
    ],
    mouth: 'smile',
    tip: true
  },
  {
    hip: [106, 176],
    chest: [108, 134],
    head: [112, 74, 0],
    feet: [
      [118, 236],
      [104, 222]
    ],
    hands: [
      [150, 122],
      [126, 132]
    ],
    mouth: 'smile',
    tip: true
  },
  // 9-10 runs back to it
  {
    raised: true,
    hip: [92, 186],
    chest: [110, 146],
    head: [122, 88, 0.1],
    feet: [
      [144, 232],
      [44, 222]
    ],
    hands: [
      [190, 98],
      [176, 90]
    ],
    eyes: 'wide',
    mouth: 'oh'
  },
  {
    raised: true,
    hip: [94, 182],
    chest: [112, 142],
    head: [124, 84, 0.1],
    feet: [
      [78, 224],
      [112, 242]
    ],
    hands: [
      [190, 94],
      [176, 86]
    ],
    eyes: 'wide',
    mouth: 'oh'
  },
  // 11 it tickles
  {
    hip: [96, 184],
    chest: [106, 144],
    head: [102, 86, -0.32],
    feet: [
      [108, 242],
      [70, 242]
    ],
    hands: [
      [188, 122],
      [178, 146]
    ],
    eyes: 'shut',
    mouth: 'oh'
  },
  // 12-13 on his bottom, looking up at it; scratching his head
  {
    hip: [86, 226],
    chest: [84, 190],
    head: [94, 134, -0.24],
    feet: [
      [166, 242],
      [152, 244]
    ],
    hands: [
      [62, 238],
      [44, 238]
    ],
    eyes: 'wide',
    mouth: 'oh',
    sits: true
  },
  {
    hip: [86, 226],
    chest: [84, 190],
    head: [94, 134, -0.14],
    feet: [
      [166, 242],
      [152, 244]
    ],
    hands: [
      [62, 238],
      [62, 100]
    ],
    eyes: 'open',
    mouth: 'small',
    sits: true
  }
];
export const PROPPER = {
  w: 210,
  h: 254,
  size: 1.58,
  frames: POSES.length,
  still: true,
  draw(g, frame) {
    const p = POSES[frame] || POSES[0],
      [hx, hy] = p.hip,
      [cx, cy] = p.chest;
    // far leg, near leg: a bent knee, a round shoe
    p.feet.forEach(([x, y], i) => {
      const kx = (hx + x) / 2 + (p.sits ? 0 : 7),
        ky = (hy + y) / 2 - (p.sits ? 9 : 2);
      piece(g, i ? TROUSERS : TROUSERS2, U(C(hx + (i ? -7 : 7), hy + 4, kx, ky, 14, 11), C(kx, ky, x, y - 9, 11, 9)));
      piece(
        g,
        SHOE,
        p.sits
          ? C(x + 6, y - 14, x + 7, y - 2, 8, 9)
          : p.tip
            ? C(x - 5, y - 9, x + 9, y, 8, 7)
            : C(x - 2, y - 2, x + 13, y - 1, 8, 7)
      );
    });
    const arm = ([x, y], far) => {
      const sx = cx + (far ? 12 : -8),
        sy = cy - 12,
        ex = (sx + x) / 2 - (far ? 0 : 4),
        ey = (sy + y) / 2 + 9;
      piece(g, far ? SHIRT2 : SHIRT, U(C(sx, sy, ex, ey, 12, 10), C(ex, ey, x, y, 10, 8)));
      piece(g, far ? SKIN2 : SKIN, E(x, y, 10, 10));
    };
    arm(p.hands[0], true);
    // a round belly in a yellow waistcoat
    piece(g, TROUSERS, E(hx, hy, 29, 24));
    piece(g, SHIRT, C(cx, cy - 6, (cx + hx) / 2, (cy + hy) / 2, 27, 31));
    piece(g, VEST, C(cx - 1, cy + 4, (cx + hx) / 2, (cy + hy) / 2 + 6, 26, 31));
    for (const k of [0.3, 0.75]) ink(g, '#8D6A48', E(cx + (hx - cx) * k + 16, cy + (hy - cy) * k + 6, 3, 3));
    if (p.raised) arm(p.hands[1], false);
    // the head: bald, a wreath of red hair, a big moustache
    const [x, y, r] = p.head;
    g.save();
    g.translate(x, y);
    g.rotate(r);
    piece(g, HAIR, U(E(-34, 6, 17, 18), E(-28, 22, 14, 12)));
    piece(g, SKIN, E(0, 0, 44, 43));
    piece(g, HAIR, U(E(-35, 3, 11, 15), E(-31, 17, 10, 9)));
    piece(g, SKIN2, E(-25, 9, 8, 10), 0.6);
    for (const [dx, a] of [
      [-10, -11],
      [-2, 0],
      [6, 10]
    ])
      piece(g, HAIR, C(dx, -40, dx + a, -56, 2.6, 1.8), 0.4);
    for (const [ex, er] of [
      [28, 5.2],
      [6, 4.6]
    ]) {
      const how = p.eyes || 'open',
        k = how === 'wide' ? 1.35 : 1;
      if (how === 'shut' || how === 'glad') {
        const s = how === 'shut' ? 1 : -1;
        line(g, DARK, 2.6, [
          [ex - 6, -2 - s],
          [ex, -2 + s * 3],
          [ex + 6, -2 - s]
        ]);
      } else {
        ink(g, DARK, E(ex, -2, er * 0.9 * k, er * 1.1 * k));
        ink(g, '#fff', E(ex + 1.8, -4.2 * k, 1.7 * k, 1.7 * k));
      }
    }
    ink(g, 'rgba(240,120,140,.5)', E(36, 13, 7, 5.5));
    ink(g, 'rgba(240,120,140,.42)', E(-5, 13, 7, 5.5));
    const m = p.mouth;
    if (m === 'oh') ink(g, MOUTH, E(18, 30, 6.5, 7.5));
    else if (m === 'laugh') ink(g, MOUTH, E(18, 27, 10, 8));
    else if (m === 'tight')
      line(g, MOUTH, 3, [
        [11, 30],
        [16, 28],
        [21, 30],
        [26, 28]
      ]);
    else
      line(
        g,
        MOUTH,
        2.6,
        m === 'small'
          ? [
              [14, 29],
              [22, 29]
            ]
          : [
              [10, 26],
              [17, 30],
              [26, 26]
            ]
      );
    piece(
      g,
      HAIR,
      shape([
        [18, 13],
        [30, 13],
        [44, 20],
        [46, 14],
        [40, 26],
        [27, 25],
        [18, 20],
        [8, 25],
        [-6, 26],
        [-11, 14],
        [-8, 20],
        [6, 13]
      ]),
      0.5
    );
    piece(g, SKIN2, E(18, 9, 7.5, 6.5), 0.5);
    if (p.sweat)
      for (const [dx, dy] of [
        [-20, -50],
        [-42, -34]
      ])
        piece(g, '#9fd3dc', U(E(dx, dy, 4.6, 5.4), C(dx, dy, dx + 2, dy - 9, 3, 1)), 0.4);
    g.restore();
    // a red bow tie under his chin
    if (!p.sits) {
      const bx = cx + 14,
        by = cy - 14;
      piece(
        g,
        '#C8504A',
        U(
          shape([
            [bx, by],
            [bx - 13, by - 8],
            [bx - 13, by + 8]
          ]),
          shape([
            [bx, by],
            [bx + 13, by - 8],
            [bx + 13, by + 8]
          ])
        ),
        0.5
      );
    }
    if (!p.raised) arm(p.hands[1], false);
  }
};
const STALK = { ...CORN, frames: 1, n: undefined, size: 1.95, thing: true, draw: g => CORN.draw(g, 1) };

const ease = k => (k <= 0 ? 0 : k >= 1 ? 1 : k * k * (3 - 2 * k));
/** S; at: [x, z] where the stalk stands (the set's measure); corn: the field behind him (cardfield.js) */
export function cornProp(S, at, corn) {
  const { sfx } = S,
    [X, Z] = S.at(at),
    // (he stands to its right as the camera sees it there: it looks north-east, set-wei.js `maisbrug`)
    R = [Math.cos(-0.98), -Math.sin(-0.98)],
    f = S.figure('steuner', PROPPER),
    stalk = S.figure('steunmais', STALK),
    // how far from the stalk's foot he stands with his hands on it, when it leans over to him by a
    under = a => 0.5 + 0.12 * Math.sin(a) + 0.88 * Math.tan(a);
  let phase = null, // wave, sneak, sneeze
    t = 0,
    turn = 0, // which of the three comes next
    a = 0, // how far the stalk leans over to him
    d = under(0),
    out = 0, // how far he dares to go
    clock = 0,
    shiver = 0,
    frame = 0;
  [stalk.x, stalk.z] = [X, Z];
  S.solid({ x: at[0], z: at[1], r: 0.2, of: ['steunmais', 'steuner'] });
  S.solid({ x: at[0] + R[0] * d, z: at[1] + R[1] * d, r: 0.3, of: ['steuner'] });
  f.with = stalk;
  stalk.with = f;
  const put = () => {
    f.x = X + R[0] * d;
    f.z = Z + R[1] * d;
  };
  put();
  f.face = -1;
  /** the way out from the stalk that is free: he does not walk into her, her sister or her unicorn */
  const room = () => {
    let free = 2.15;
    for (const q of [S.girl, S.uni, S.zus?.()]) {
      if (!q || q.away || !q.g.visible) continue;
      const dx = q.x - X,
        dz = q.z - Z,
        along = dx * R[0] + dz * R[1],
        beside = Math.abs(dx * R[1] - dz * R[0]);
      if (along > 0.3 && beside < 0.6) free = Math.min(free, along - (q === S.uni ? 0.9 : 0.65));
    }
    return Math.max(d, free);
  };
  const to = p => {
    phase = p;
    t = 0;
  };
  const tap = () => {
    if (S.playing()) return;
    if (phase) {
      shiver = 0.6;
      return void sfx.rustle();
    }
    out = room();
    to(['wave', 'sneak', 'sneeze'][turn]);
    turn = (turn + 1) % 3;
    if (phase === 'wave') sfx.hello();
    else sfx.rustle();
  };
  f.onTap = stalk.onTap = tap;
  f.act = () => f.setFrame(frame);
  stalk.act = () => {
    stalk.tilt = -a + (shiver > 0 ? Math.sin(shiver * 40) * 0.05 * shiver : 0);
  };
  const two = (n, v) => n + (Math.floor(t * v) % 2);
  return {
    state: () => ({ phase, t: +t.toFixed(2), turn, lean: +a.toFixed(2), from: +d.toFixed(2), frame }),
    step(e) {
      const dt = Math.min(e.dt, 0.05),
        was = t,
        q = v => was < v && t >= v;
      t += dt;
      clock += dt;
      shiver = Math.max(0, shiver - dt);
      f.walking = false;
      if (!phase) {
        // pushing: a heave every second or so; and once in a while he wipes his brow
        const k = clock % 9;
        frame = k > 7.4 ? 5 : k % 1.5 < 0.85 ? 0 : 1;
        a = k > 7.4 ? 0.02 : 0.03 + 0.025 * Math.sin(k * 4.2);
        d = under(a);
        f.face = -1;
      } else if (phase === 'wave') {
        // he waves; down it comes, he sees it late, and up with it again
        const down = ease((t - 0.7) / 1.5) * 0.45 + ease((t - 2.2) / 0.5) * 0.2,
          up = ease((t - 3.1) / 1.0);
        a = 0.03 + down * (1 - up);
        d = under(a);
        frame = t < 2.2 ? two(2, 4) : t < 3.1 ? 4 : t < 4.2 ? two(0, 5) : 5;
        if (q(2.2)) {
          sfx.squeeze();
          shiver = 0.5;
        }
        if (q(3.1)) sfx.rustle();
        if (q(4.2)) sfx.puff();
        if (t > 5.6) to(null);
      } else if (phase === 'sneak') {
        const AWAY = 1.1,
          SPEED = 0.85,
          far = Math.max(0.01, out - under(0)),
          there = AWAY + far / SPEED,
          // (it is caught at the height of his hands, wherever he had come to)
          low = Math.max(0.2, Math.min(0.72, Math.atan((out - 0.62) / 0.88) - 0.05)),
          back = there + 1.7,
          caught = back + 0.32;
        if (t < AWAY) {
          frame = t < 0.35 ? 0 : 6;
          a = 0.03 * (1 - ease(t / 0.4));
          d = under(0);
        } else if (t < there) {
          f.face = 1;
          frame = two(7, 3.4);
          if (Math.floor(t * 3.4) !== Math.floor(was * 3.4)) sfx.step?.();
          d = under(0) + (t - AWAY) * SPEED;
        } else if (t < back) {
          // so pleased with himself; and then he hears it
          d = out;
          f.face = t < there + 1.2 ? 1 : -1;
          frame = t < there + 1.2 ? 7 : 6;
          if (q(there + 1.2)) f.hopV = 1.8;
        } else if (t < caught) {
          f.face = -1;
          frame = two(9, 12);
          d = out + (under(low) - out) * ((t - back) / (caught - back));
        } else {
          f.face = -1;
          const up = ease((t - caught - 0.7) / 1.0);
          a = low * (1 - up) + 0.03 * up;
          d = under(a);
          frame = t < caught + 0.7 ? 4 : t < caught + 1.8 ? two(0, 5) : 5;
          if (q(caught + 0.7)) sfx.rustle();
          if (q(caught + 1.8)) sfx.puff();
          if (t > caught + 3.1) to(null);
        }
        if (phase && t >= AWAY && t < caught) {
          // slowly, and then faster and faster
          const k = Math.max(0, Math.min(1, (t - there + 0.3) / (caught - there + 0.3)));
          a = low * k * k * k;
          if (q(there + 0.5)) sfx.rustle();
        }
        if (phase && q(caught)) {
          a = low;
          sfx.squeeze();
          shiver = 0.5;
        }
      } else if (phase === 'sneeze') {
        const fall = Math.min(1.45, Math.max(out, under(0)));
        if (t < 1.5) {
          // (the tassel comes down to his nose, and goes to and fro)
          a = 0.03 + 0.2 * ease(t / 0.8) + 0.025 * Math.sin(t * 12) * ease(t / 0.8);
          d = under(a);
          frame = t < 0.6 ? 0 : 11;
        } else if (t < 5.6) {
          const k = t - 1.5;
          d = under(0.23) + (fall - under(0.23)) * ease(k / 0.35);
          a = 0.5 * Math.sin(k * 5.2 + 0.4) * Math.exp(-k * 1.25) * (1 - ease((k - 2.4) / 0.6));
          frame = k < 3.0 ? 12 : 13;
        } else if (d > under(0) + 0.02) {
          // (up, and back to work)
          if (q(5.6)) f.hopV = 1.6;
          a = 0;
          frame = two(7, 5);
          d = Math.max(under(0), d - 1.0 * dt);
        } else to(null);
        if (q(1.5)) {
          sfx.sneeze();
          f.hopV = 2.6;
          S.confetti(f.x, (f.y || 0) + 1.0, f.z + 0.1, ['#c9a24e', '#e9c552', '#fcf8f1'], 16, undefined, 2);
        }
        if (q(1.75)) {
          sfx.thud();
          corn?.shake(at[0] + 1.6, at[1] - 1.2, 4.5);
        }
      }
      put();
    }
  };
}
