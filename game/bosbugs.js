// The forest's ladybirds and caterpillars, one in each clearing, and no two do the same (Oscar, 2026-12-23: "they should all
// do something unique. that way it feels fun to find a new one"). Each does what such a small animal really does, a step
// further with every tap:
//   ladybirds     0 beech      climbs a stalk of grass, which bends down under it and flings it off
//                 1 oak        plays dead on its back, one eye open; then it cannot get up again
//                 2 bluebells  creeps into a big bellflower and rings it from inside
//                 3 fawn       lands with a wing hanging out, like a shirt tail, and folds it away
//                 4 glade      eats three greenflies and is then too round to take off
//   caterpillars  0 cabin      spins itself in; a butterfly comes out
//                 1 nook       stands up stiff between two twigs and is a twig
//                 2 picnic     eats a big leaf from the edge, looks out through it, leaves the rib
//                 3 boars      rolls itself up in a golden leaf and walks off in it
//                 4 witch      wriggles out of its coat, and has another colour underneath
// Every one is a flip book: a card with a few drawings, what it sits on drawn along with it, so nothing can slip apart.
import { piece, ink, line, C, E, S as R, U } from './cut.js';

/** one unit of a drawing in the world: much bigger than real ones, to be seen on a phone from the clearings' far cameras */
const K = 0.0047,
  DARK = '#432d36',
  GREEN = '#6f9a52',
  GREEN2 = '#8db565',
  clamp = k => Math.max(0, Math.min(1, k)),
  ease = k => k * k * (3 - 2 * k),
  TAU = Math.PI * 2;

/* ---------------- a ladybird ---------------- */
/** its feet's middle at (0, 0), its head to the right. o: col [case, spots, shine], step (legs), open (the wing cases),
 *  beat (the wings: 0 up, 1 out), tail (0 to 2 wings hanging out behind), fat, shut (eyes), back (looks behind it), bare (no legs) */
function beetle(g, x, y, o) {
  const { col, fat = 1 } = o;
  g.save();
  g.translate(x, y);
  g.rotate(o.rot || 0);
  const by = -20 * fat;
  if (!o.bare)
    for (const [i, lx] of [-20, -3, 14].entries()) {
      const s = o.step ? (i % 2 ? 4 : -4) : 0;
      piece(g, DARK, C(lx, -14, lx + 4 + s, -1, 3.2), 0.3);
    }
  for (let i = 0; i < (o.tail || 0); i++)
    piece(g, '#fff2dc', E(-50 + i * 5, -10 - i * 9, 27, 8.5, 0.12 + i * 0.34), 0.5);
  const hx = (fat - 1) * 34;
  if (!o.back) {
    piece(g, DARK, E(27 + hx, -21, 17, 16));
    for (const [ax, ay] of [
      [32, -50],
      [46, -44]
    ])
      piece(g, DARK, C(30 + hx, -32, ax + hx, ay, 1.9, 3), 0.2);
    face(g, 31 + hx, -24, 1, o.shut);
  }
  piece(g, DARK, E(-7, by, 32 * fat, 18 * fat));
  if (o.beat != null) piece(g, '#fff2dc', E(-14, o.beat ? -34 : -52, 41, 10, o.beat ? 0.14 : 0.7));
  g.translate(19 * (fat > 1 ? 1.1 : 1), by - 4);
  g.rotate(o.open || 0);
  g.scale(fat, fat);
  piece(g, col[0], E(-28, -5, 33, 22));
  ink(g, col[1], U(E(-43, -7, 6, 6), E(-19, -9, 6, 6), E(-31, 6, 5, 5)));
  ink(g, col[2], E(-32, -20, 9, 3, -0.2));
  g.restore();
  if (o.back) {
    // (it looks round, over its own back)
    g.save();
    g.translate(x, y);
    for (const ax of [2, 16]) piece(g, DARK, C(12, -46, ax, -66, 1.9, 3), 0.2);
    piece(g, DARK, E(14, -38, 17, 16));
    face(g, 9, -40, -1, o.shut);
    g.restore();
  }
}
function face(g, x, y, d, shut) {
  if (shut) {
    line(g, '#fff7da', 2.6, [
      [x - 5, y],
      [x, y + 3],
      [x + 5, y]
    ]);
    return;
  }
  ink(g, '#fff7da', E(x, y, 6.5, 7.5));
  ink(g, '#33262e', E(x + d * 2, y, 3, 4));
}
const RED = ['#e44538', '#382632', '#ffb39b'],
  YELLOW = ['#f2c53d', '#382632', '#fff0b0'],
  ORANGE = ['#ee8a2e', '#382632', '#ffd09a'],
  PLUM = ['#4a3542', '#e8524a', '#a98b9d'],
  PINK = ['#f07fae', '#5a2f4a', '#ffd0e2'];

/* ---------------- a caterpillar ---------------- */
/** `pts`: its five rings' middles, tail first, the head at the last. o: c [body, dark, spot], shut, look (-1, 1), bare (no feet), up
 *  (its head stands on top of an upright body), next: another coat from ring `from` on */
function worm(g, pts, o) {
  pts.forEach(([x, y], i) => {
    const c = o.next && i >= o.from ? o.next : o.c;
    if (!o.bare) piece(g, '#4a3b3f', C(x - 3, y + 8, x - 5, y + 16, 3), 0.3);
    piece(g, i % 2 ? c[1] : c[0], E(x, y, 14, 14), 0.6);
    ink(g, c[2], E(x, y - 6, 3.8, 3.8));
  });
  const [hx, hy] = pts[pts.length - 1];
  head(g, hx + (o.up ? 0 : 9), hy - (o.up ? 16 : 8), o.next || o.c, o);
}
function head(g, x, y, c, o = {}) {
  // (as a twig it holds its feelers like two leaves)
  if (o.twig) piece(g, GREEN2, U(E(x - 12, y - 20, 13, 6.5, 0.8), E(x + 12, y - 22, 13, 6.5, -0.8)), 0.5);
  else
    for (const s of [-1, 1]) {
      piece(g, '#4a3b3f', C(x + s * 5, y - 10, x + s * 10, y - 26, 1.8), 0.2);
      piece(g, c[2], E(x + s * 10, y - 27, 4, 4), 0.3);
    }
  piece(g, c[0], E(x, y, 17.5, 16.5), 0.7);
  if (o.shut)
    for (const s of [-1, 1])
      line(g, '#382632', 2.4, [
        [x + s * 7 - 4, y - 2],
        [x + s * 7, y + 0.5],
        [x + s * 7 + 4, y - 2]
      ]);
  else {
    // (one eye open, or both; `look` is where they look)
    for (const s of o.wink ? [1] : [-1, 1]) {
      ink(g, '#fff', E(x + s * 7, y - 3, 5, 5.6));
      ink(g, '#382632', E(x + s * 7 + (o.look || 0) * 2.2, y - 2.6, 2.8, 3.5));
    }
    if (o.wink)
      line(g, '#382632', 2.4, [
        [x - 11, y - 2],
        [x - 7, y + 0.5],
        [x - 3, y - 2]
      ]);
  }
  ink(g, '#e98f8f', U(E(x - 11, y + 5, 3.4, 2.4), E(x + 11, y + 5, 3.4, 2.4)));
  if (o.chew) ink(g, '#7a4a44', E(x, y + 7, 4, 3.4));
  else
    line(g, '#7a4a44', 2, [
      [x - 3.5, y + 6],
      [x, y + 8],
      [x + 3.5, y + 6]
    ]);
}
// creeping: stretched out, half drawn in, humped, on a floor at y
const creep = (x, y, k) =>
  [
    [
      [-40, 0],
      [-20, 0],
      [0, 0],
      [20, 0],
      [40, 0]
    ],
    [
      [-29, 0],
      [-16, -10],
      [0, -16],
      [17, -8],
      [33, 0]
    ],
    [
      [-18, 0],
      [-14, -17],
      [0, -28],
      [16, -17],
      [24, 0]
    ]
  ][k].map(([a, b]) => [x + a, y - 16 + b]);

/* ---------------- one bug and its book ---------------- */
/** `big`: drawn larger, where the clearing's camera stands furthest off. `book`: { w, h, draw: [one drawing each], roam (how far it creeps to and fro at rest), gait [frames], rest: [the drawings it
 *  shows while it waits, for every stage], beats(b): [what a tap plays, for every stage], alone (seconds after which it goes on by
 *  itself; without it, it waits until she has gone) }. A beat is a list of [drawing or drawings, seconds, at its start, all through] */
function bug(S, name, at, book) {
  const f = S.figure(name, {
      w: book.w,
      h: book.h,
      size: book.h * K * (book.big || 1),
      frames: book.draw.length,
      still: true,
      thing: true,
      // (who creeps about steps aside for her and the others; what sits on a plant stays, and the plant is solid)
      critter: !!book.critter,
      draw: (g, i) => book.draw[i](g)
    }),
    home = S.at(at);
  [f.x, f.z] = home;
  if (!book.critter) S.solid({ x: at[0], z: at[1], r: book.r || 0.2, of: [name] });
  const b = { f, S, home, stage: 0, tilt: 0, face: 1, lift: 0 };
  // (where a point of its drawing is in the world: [x, height])
  b.point = (px, py) => [f.x + f.face * (px - book.w / 2) * K, (book.h - py) * K];
  const beats = book.beats(b),
    GAIT = book.gait || [0];
  let list = null,
    i = 0,
    t = 0,
    age = Math.random() * 5,
    idle = 0,
    way = 1,
    pause = 1,
    frame = 0;
  const enter = () => {
    t = 0;
    const s = list[i];
    if (s[2]) s[2]();
  };
  const play = () => {
    if (list || S.playing()) return;
    list = beats[b.stage];
    i = idle = 0;
    enter();
  };
  const over = () => {
    list = null;
    b.stage = (b.stage + 1) % beats.length;
    b.tilt = b.lift = idle = 0;
  };
  b.play = play;
  f.onTap = play;
  f.act = () => {
    f.setFrame(frame);
    f.tilt = b.tilt;
  };
  const pick = (d, clock, per) => (Array.isArray(d) ? d[Math.floor(clock / per) % d.length] : d);
  b.state = () => ({ stage: b.stage, busy: !!list, frame });
  b.step = dt => {
    if (S.where() !== 'bos') return;
    age += dt;
    if (list) {
      t += dt;
      const s = list[i];
      frame = pick(s[0], t, 0.13);
      if (s[3]) s[3](clamp(t / s[1]), dt);
      if (t >= s[1]) {
        if (++i < list.length) enter();
        else over();
      }
    } else {
      idle += dt;
      const far = Math.hypot(S.girl.x - home[0], S.girl.z - home[1]) > 11;
      if (b.stage && far) {
        // (she has gone: it begins again)
        b.stage = 0;
        [f.x, f.z] = home;
        if (book.reset) book.reset();
      } else if (b.stage && book.alone && idle > book.alone) play();
      if (book.roam && !b.stage && !list) {
        pause -= dt;
        if (pause < -4 - (age % 3)) pause = 1 + (age % 2);
        if (pause > 0) frame = GAIT[0];
        else {
          const n = Math.floor(age * 4) % GAIT.length;
          frame = GAIT[n];
          f.x += way * dt * 0.1 * (book.push ? book.push[n] : 1);
          if ((f.x - home[0]) * way > book.roam) way = -way;
          f.face = way;
        }
      } else if (!list) frame = pick(book.rest[b.stage], idle, book.slow || 0.5);
    }
    f.lift = b.lift;
    f.floatY = f.y = (S.heightAt(f.x, f.z) ?? 0) + 0.015;
    if (book.after) book.after(dt);
  };
  return b;
}

/* ---------------- the ladybirds ---------------- */
// 0: the stalk of grass. `bend`: 0 upright, 1 its tip down by the ground; `at`: where on it the ladybird is, 0 to 1
const stalk = bend => {
  const pts = [[96, 236]];
  for (let k = 0; k < 20; k++) {
    const a = -Math.PI / 2 + bend * 2.45 * ((k + 1) / 20) ** 1.3,
      [x, y] = pts[k];
    pts.push([x + Math.cos(a) * 9.6, y + Math.sin(a) * 9.6]);
  }
  return pts;
};
const grass =
  (bend, at = null, step = 0, open = {}) =>
  g => {
    const p = stalk(bend);
    for (const [x, r] of [
      [70, -0.5],
      [120, 0.45],
      [84, -0.15]
    ])
      piece(g, GREEN, E(x, 218, 7, 24, r), 0.5);
    piece(g, GREEN2, U(...p.slice(1).map((q, i) => C(...p[i], ...q, 4.4))), 0.6);
    const [x, y] = p[20],
      a = Math.atan2(y - p[18][1], x - p[18][0]);
    for (let i = 0; i < 5; i++) {
      const d = i * 9 - 24,
        s = i % 2 ? 6 : -6;
      piece(
        g,
        '#d9b45f',
        E(x + Math.cos(a) * d - Math.sin(a) * s, y + Math.sin(a) * d + Math.cos(a) * s, 10, 6, a),
        0.4
      );
    }
    if (at !== null) {
      const i = Math.max(1, Math.round(at * 20)),
        [bx, by] = p[i],
        r = Math.atan2(by - p[i - 1][1], bx - p[i - 1][0]);
      beetle(g, bx + Math.sin(r) * 4, by - Math.cos(r) * 4, { col: RED, rot: r, step, ...open });
    } else if (at === null && step) beetle(g, 54, 234, { col: RED, step: step - 1 });
  };
function springer(S, name, at) {
  const w = 300,
    fly = S.figure(name + 'los', {
      w: 130,
      h: 100,
      size: 100 * K,
      frames: 2,
      still: true,
      thing: true,
      draw: (g, i) => beetle(g, 66, 92, { col: RED, open: 0.6, beat: i })
    });
  fly.g.visible = false;
  let from = [0, 0],
    k = 0,
    high = 0,
    turns = 0,
    late = 0, // (the stalk's next drawing, without it, comes a moment later)
    tick = 0;
  fly.act = () => {
    fly.setFrame(tick++ % 2);
    fly.tilt = -turns * TAU * ease(clamp(k * 1.6));
  };
  const off = () => {
    late = 0;
    fly.g.visible = false;
  };
  const fling = (h, n) => [
    [
      [8, 9, 8, 9, 8, 9, 10],
      0.9,
      () => {
        high = h;
        turns = n;
        late = 0.1;
        S.sfx.boing();
      }
    ],
    [10, 1.1]
  ];
  let b;
  const book = {
    w,
    h: 244,
    draw: [
      grass(0, null, 1),
      grass(0, null, 2),
      grass(0.06, 0.2, 0),
      grass(0.12, 0.38, 1),
      grass(0.24, 0.56, 0),
      grass(0.42, 0.74, 1),
      grass(0.68, 0.9, 0),
      grass(0.92, 0.95, 1),
      grass(-0.28),
      grass(0.24),
      grass(0),
      grass(1.06, 0.95, 0, { shut: true })
    ],
    rest: [
      [0, 0, 0, 1],
      [0, 0, 1, 0]
    ],
    beats: () => {
      const climb = [
        [2, 0.4, () => S.sfx.tick()],
        [3, 0.4, () => S.sfx.tick()],
        [4, 0.4, () => S.sfx.tick()],
        [5, 0.45, () => S.sfx.rustle(0.3)],
        [6, 0.5],
        [7, 0.6]
      ];
      return [
        [...climb, [11, 0.5], ...fling(1.15, 1)],
        // the next time it means to: it rocks on the tip first, and goes twice as high
        [
          ...climb,
          ...[0, 1, 2].flatMap(i => [
            [6, 0.2, () => S.sfx.tune(['C5', 'E5', 'G5'][i], 'musicbox', 0.12, 0.2)],
            [i > 1 ? 11 : 7, 0.28]
          ]),
          ...fling(2.1, 3)
        ]
      ];
    },
    reset: off,
    after(dt) {
      if (late > 0 && (late -= dt) <= 0) fly.g.visible = true;
      if (!fly.g.visible) {
        k = 0;
        return;
      }
      if (!k) from = [b.f.x + 0.42, 0.62];
      k = Math.min(1, k + dt / 2);
      const to = b.f.x + (54 - w / 2) * K;
      fly.face = -1;
      fly.x = from[0] + (to - from[0]) * ease(k);
      fly.z = b.f.z + 0.03;
      fly.floatY = fly.y = b.f.y;
      fly.lift = from[1] * (1 - k) + 4 * high * k * (1 - k);
      fly.with = b.f;
      if (k >= 1) {
        off();
        S.sfx.hop();
      }
    }
  };
  b = bug(S, name, at, book);
  fly.onTap = () => {};
  return b;
}

// 1: dead as a doornail
const onBack = o => g => {
  // (upside down: its legs in the air, tucked in or paddling)
  const [cx, cy] = [66, 82];
  piece(g, YELLOW[0], E(cx, cy, 33, 21));
  ink(g, YELLOW[1], U(E(cx - 17, cy + 10, 6, 5), E(cx + 12, cy + 12, 6, 5)));
  piece(g, DARK, E(cx + 33, cy - 1, 16, 15));
  if (o.peek) face(g, cx + 36, cy - 4, o.peek, false);
  else face(g, cx + 36, cy - 3, 1, true);
  piece(g, DARK, E(cx - 1, cy - 9, 29, 12));
  for (const [i, x] of [-19, -1, 17].entries()) {
    const s = o.kick ? (i % 2 === o.kick - 1 ? 13 : -13) : 0;
    if (o.kick) piece(g, DARK, C(cx + x, cy - 15, cx + x + s, cy - 38, 3.4), 0.3);
    else {
      piece(g, DARK, C(cx + x, cy - 15, cx + x + 3, cy - 30, 3.4), 0.3);
      piece(g, DARK, C(cx + x + 3, cy - 30, cx + x - 5, cy - 34, 3), 0.2);
    }
  }
};
const onFeet = o => g => beetle(g, 66, 100, { col: YELLOW, ...o });
const deadOne = S => ({
  w: 136,
  h: 106,
  draw: [
    onFeet({}),
    onFeet({ step: 1 }),
    onFeet({ bare: true, shut: true }),
    onBack({}),
    onBack({ peek: -1 }),
    onBack({ peek: 1 }),
    onBack({ kick: 1, peek: 1 }),
    onBack({ kick: 2, peek: 1 }),
    onFeet({ open: 0.5, beat: 0 }),
    onFeet({ open: 0.5, beat: 1 })
  ],
  critter: true,
  gait: [0, 1],
  roam: 0.5,
  slow: 0.75,
  alone: 9,
  rest: [0, [3, 3, 4, 5, 3, 3], [6, 7]],
  beats: b => [
    [
      [2, 0.55, () => S.sfx.squeak()],
      [2, 0.4, null, k => (b.tilt = -1.5 * ease(k))],
      [3, 1.6, () => ((b.tilt = 0), S.sfx.thud(0.4))]
    ],
    // it has been seen: up again! but that is not so easy
    [
      [5, 0.8],
      [[6, 7], 2.6, () => S.sfx.rustle(0.4), k => (b.tilt = Math.sin(k * 19) * 0.3 * (0.4 + k))]
    ],
    [
      [[6, 7], 1.7, () => S.sfx.rustle(0.6), k => (b.tilt = Math.sin(k * 15.7) * 0.75 * (0.3 + k))],
      [2, 0.3, () => S.sfx.pop(), k => ((b.tilt = 1.2 * (1 - k)), (b.lift = Math.sin(k * Math.PI) * 0.25))],
      [[8, 9], 0.8, () => ((b.tilt = b.lift = 0), S.sfx.flutter())],
      [0, 0.5]
    ]
  ]
});

// 2: the bellflower. `sw`: how each of its three bells hangs; `ins`: which it is in, `how`: legs out (0), head out (1), as the clapper (2)
const BELLS = [
    [62, 70, 0.95],
    [122, 40, 1.05],
    [182, 74, 1.15]
  ],
  bells =
    (sw, ins = -1, how = 0, o = {}) =>
    g => {
      for (const [x, r] of [
        [100, -0.9],
        [142, 0.9]
      ])
        piece(g, GREEN, E(x, 236, 9, 34, r), 0.5);
      piece(
        g,
        GREEN2,
        U(C(120, 246, 116, 130, 4.6), C(116, 130, 122, 30, 4.2), C(116, 130, 64, 62, 3.4), C(118, 118, 180, 66, 3.4)),
        0.6
      );
      // (the one it is in hangs in front)
      for (const i of [0, 1, 2].sort((a, b) => (a === ins) - (b === ins))) {
        const [x, y, k] = BELLS[i];
        g.save();
        g.translate(x, y);
        g.rotate(sw[i] * 0.42);
        g.scale(k, k);
        if (ins === i) {
          if (how === 0) {
            // (head first inside: its behind and its legs hang out)
            for (const [a, c] of [
              [-12, -20],
              [0, 2],
              [12, 21]
            ])
              piece(g, DARK, C(a, 62, c, 88, 3.4), 0.3);
            piece(g, ORANGE[0], E(0, 58, 18, 17));
            ink(g, ORANGE[1], U(E(-7, 64, 4.5, 4.5), E(8, 63, 4.5, 4.5)));
          } else {
            const d = how === 2 ? 14 : 8;
            for (const s of [-1, 1]) piece(g, DARK, C(s * 5, 64 + d, s * 13, 92 + d, 1.9, 3), 0.2);
            piece(g, DARK, E(0, 60 + d, 17, 18));
            face(g, -7, 62 + d, 0, o.shut);
            face(g, 7, 62 + d, 0, o.shut);
          }
        }
        piece(
          g,
          i % 2 ? '#8b83dc' : '#9f95e6',
          R([
            [0, -8],
            [22, 0],
            [22, 32],
            [36, 58],
            [16, 52],
            [0, 62],
            [-16, 52],
            [-36, 58],
            [-22, 32],
            [-22, 0]
          ])
        );
        ink(g, '#c3bcf4', E(-10, 22, 4, 17, 0.08));
        piece(g, GREEN, E(0, 0, 13, 7), 0.4);
        g.restore();
      }
      if (o.foot != null) beetle(g, 178, 246, { col: ORANGE, step: o.foot });
      if (o.air) beetle(g, ...o.air, { col: ORANGE, open: 0.6, beat: o.beat, rot: -0.3 });
    };
const ringer = S => {
  const ding = n => () => S.sfx.tune(n, 'musicbox', 0.16, 0.5);
  return {
    w: 246,
    h: 254,
    draw: [
      bells([0, 0, 0], -1, 0, { foot: 0 }),
      bells([0, 0, 0], -1, 0, { foot: 1 }),
      bells([0, 0, 0.1], -1, 0, { air: [206, 212], beat: 0 }),
      bells([0, 0, 0], -1, 0, { air: [188, 176], beat: 1 }),
      bells([0, 0, -1], 2, 0),
      bells([0, 0, 1], 2, 0),
      bells([0, 0, 0], 2, 0),
      bells([0, -0.9, 0.2], 1, 0),
      bells([0, 0.9, -0.1], 1, 0),
      bells([0, 0, 0], 1, 1),
      bells([0, 0, 0], 1, 1, { shut: true }),
      bells([-1, -0.9, -1], 0, 2),
      bells([1, 0.9, 1], 0, 2),
      bells([0, 0, 0], 0, 2),
      bells([0.3, 0, 0], -1, 0, { air: [96, 176], beat: 0 }),
      bells([0, 0, 0], -1, 0, { air: [140, 214], beat: 1 })
    ],
    alone: 14,
    rest: [[0, 0, 0, 1], [6], [9, 9, 9, 9, 10]],
    beats: () => [
      [
        [2, 0.3, () => S.sfx.flutter()],
        [3, 0.3],
        [4, 0.36, ding('C5')],
        [5, 0.36],
        [4, 0.36, ding('C5')],
        [5, 0.36],
        [6, 0.7]
      ],
      [
        [7, 0.4, ding('E5')],
        [8, 0.4],
        [7, 0.4, ding('E5')],
        [8, 0.4],
        [9, 1.1, () => S.sfx.peep()],
        [10, 0.2]
      ],
      // and all three together, itself the clapper
      [
        ...['G5', 'E5', 'C5', 'E5', 'G5', 'C6'].map((n, i) => [i % 2 ? 12 : 11, 0.42, ding(n)]),
        [13, 0.9],
        [14, 0.35, () => S.sfx.flutter()],
        [15, 0.35],
        [0, 0.4, () => S.sfx.hop()]
      ]
    ]
  };
};

// 3: a wing hangs out
const shirt = o => g => beetle(g, 84, 104, { col: PLUM, ...o });
const shirttail = S => ({
  w: 156,
  h: 110,
  draw: [
    shirt({}),
    shirt({ step: 1 }),
    shirt({ open: 0.6, beat: 0 }),
    shirt({ open: 0.6, beat: 1 }),
    shirt({ tail: 1 }),
    shirt({ tail: 1, back: true }),
    shirt({ tail: 2 }),
    shirt({ tail: 2, back: true }),
    shirt({ tail: 2, open: 0.35, shut: true }),
    shirt({ tail: 1, open: 0.35, shut: true }),
    shirt({ shut: true })
  ],
  critter: true,
  gait: [0, 1],
  roam: 0.45,
  slow: 1.1,
  alone: 11,
  rest: [0, [4, 5], [6, 7, 7]],
  beats: b => {
    let x0 = 0,
      face = 1;
    return [
      [
        [
          [2, 3],
          1.9,
          () => {
            x0 = b.f.x;
            S.sfx.flutter();
          },
          k => {
            // once round, over its own place, and down where it was
            const a = k * TAU,
              x = x0 + Math.sin(a) * 0.55;
            b.f.face = Math.cos(a) > 0 ? 1 : -1;
            b.f.x = x;
            b.lift = Math.sin(k * Math.PI) * 0.95;
          }
        ],
        [4, 0.8, () => ((b.lift = 0), S.sfx.hop())],
        [5, 0.9, () => S.sfx.squeak()]
      ],
      // it goes after it, round and round, and then there are two
      [
        [
          [4, 5],
          2.0,
          () => {
            face = b.f.face;
            S.sfx.rustle(0.4);
          },
          k => (b.f.face = Math.floor(k * 8) % 2 ? -face : face)
        ],
        [6, 0.7, () => S.sfx.pop()],
        [7, 0.9]
      ],
      // and tucks them in, one and the other
      [
        [8, 0.6, () => S.sfx.click(), k => (b.tilt = Math.sin(k * 25) * 0.09)],
        [9, 0.6, () => S.sfx.click(), k => (b.tilt = Math.sin(k * 25) * 0.09)],
        [10, 0.5, () => ((b.tilt = 0), S.sfx.click())],
        [0, 0.35, () => S.sfx.peep(), k => (b.lift = Math.sin(k * Math.PI) * 0.14)],
        [0, 0.5]
      ]
    ];
  }
});

// 4: the greenflies on their stem, and who eats them
const flies =
  (left, o = {}, mouth = 0) =>
  g => {
    piece(g, GREEN, U(E(196, 164, 8, 30, 0.9), E(150, 170, 8, 24, -0.8)), 0.5);
    piece(g, GREEN2, U(C(172, 184, 168, 110, 5), C(168, 110, 178, 40, 4.4)), 0.6);
    piece(g, '#f3e3a0', U(E(166, 32, 11, 11), E(190, 32, 11, 11), E(178, 20, 11, 11), E(178, 44, 11, 11)), 0.5);
    piece(g, '#e0a83f', E(178, 32, 8, 8), 0.4);
    // (they sit up the stem, the lowest is eaten first)
    for (let i = 3 - left; i < 3; i++) {
      const [x, y] = [
        [156, 144],
        [154, 113],
        [158, 82]
      ][i];
      piece(g, '#b9dc62', E(x, y, 13, 11), 0.5);
      piece(g, '#b9dc62', E(x - 11, y - 5, 8, 8), 0.4);
      ink(g, '#33262e', E(x - 14, y - 6, 2.4, 2.8));
    }
    const up = mouth ? -0.62 : 0;
    if (!o.none) beetle(g, mouth ? 104 : 72, mouth ? 178 : 182, { col: PINK, rot: up, ...o });
  };
const eater = S => {
  const fat = [1, 1.14, 1.3, 1.5];
  return {
    w: 224,
    h: 190,
    big: 1.75,
    r: 0.3,
    draw: [
      flies(3),
      flies(3, { step: 1 }),
      flies(2, { fat: fat[1] }),
      flies(1, { fat: fat[2] }),
      flies(0, { fat: fat[3] }),
      flies(3, { step: 1 }, 1),
      flies(2, { fat: fat[1], step: 1 }, 1),
      flies(1, { fat: fat[2], step: 1 }, 1),
      flies(0, { fat: fat[3], open: 0.5, beat: 0 }),
      flies(0, { fat: fat[3], open: 0.5, beat: 1 }),
      flies(0, { fat: fat[3], shut: true, bare: true }),
      flies(1, { fat: fat[1] }),
      flies(2)
    ],
    slow: 0.6,
    rest: [[0, 0, 1], 2, 3, 4, 10],
    beats: b => [
      ...[5, 6, 7].map((d, i) => [
        [d, 0.5],
        [[d, i + 2], 0.8, () => S.sfx.munch()],
        [i + 2, 0.4, () => (i > 1 ? S.sfx.burp() : S.sfx.pop())]
      ]),
      // up! ... no
      [
        [[8, 9], 1.0, () => S.sfx.flutter(), k => (b.tilt = Math.sin(k * 40) * 0.02)],
        [4, 0.7],
        [[8, 9], 1.7, () => S.sfx.flutter(), k => (b.tilt = Math.sin(k * 60) * 0.035)],
        [10, 1.2, () => ((b.tilt = 0), S.sfx.thud(0.6))],
        [10, 0.8, () => S.sfx.snore()]
      ],
      // slept it off, and there are new ones
      [
        [11, 0.6, () => S.sfx.peep()],
        [12, 0.6, () => S.sfx.peep()],
        [0, 0.6, () => S.sfx.peep()]
      ]
    ]
  };
};

/* ---------------- the caterpillars ---------------- */
const LIME = ['#a8cf5f', '#8fb54d', '#f2c65c'],
  BROWN = ['#b98f62', '#a37a50', '#e8cf9a'],
  LILAC = ['#b99ae0', '#a283cc', '#f2a7c0'],
  SKY = ['#7fc0d8', '#65a8c4', '#fff0b0'];

// 0: its cocoon on a forked twig
const fork = g => {
  piece(
    g,
    '#8d6a48',
    U(C(58, 232, 66, 120, 8, 6), C(66, 120, 60, 34, 6, 4), C(66, 116, 176, 78, 5.4, 4), C(62, 64, 30, 40, 4, 3)),
    0.7
  );
  piece(
    g,
    GREEN2,
    U(E(48, 26, 16, 8, 0.7), E(76, 22, 16, 8, -0.7), E(22, 32, 14, 7, 0.4), E(190, 70, 15, 8, -0.4)),
    0.6
  );
};
const silk = (g, k, rot = 0, open = false) => {
  g.save();
  g.translate(128, 98);
  g.rotate(rot);
  piece(g, '#f1e6cf', C(0, -4, 0, 12, 2.5), 0.3);
  piece(
    g,
    '#f1e6cf',
    R(
      [
        [0, 4],
        [22, 18],
        [25, 50],
        [14, 84],
        [0, 96],
        [-14, 84],
        [-25, 50],
        [-22, 18]
      ].map(([x, y]) => [x * k, y])
    )
  );
  for (const y of [28, 44, 60, 76])
    line(g, '#d2bf9a', 2.4, [
      [-17 * k, y],
      [0, y + 6],
      [17 * k, y - 2]
    ]);
  if (open) ink(g, '#6b5445', E(0, 62, 10, 24));
  g.restore();
};
const onBough = k => {
  // (along the bough, which slants up a little)
  const p = creep(122, 102, k);
  return p.map(([x, y]) => [x, y - (x - 122) * 0.33]);
};
const wings = (g, x, y, k, col, col2) => {
  for (const s of [-1, 1]) {
    piece(g, col, E(x + s * 25 * k, y - 15, 26 * k, 27, s * 0.45), 0.6);
    piece(g, col2, E(x + s * 19 * k, y + 17, 18 * k, 19, -s * 0.4), 0.5);
    ink(g, '#fff0b0', E(x + s * 28 * k, y - 18, 9 * k, 10));
  }
  piece(g, DARK, C(x, y - 20, x, y + 24, 5), 0.4);
  for (const s of [-1, 1]) piece(g, DARK, C(x, y - 24, x + s * 10, y - 44, 1.7, 3), 0.2);
  piece(g, DARK, E(x, y - 24, 8, 8), 0.4);
};
function spinner(S, name, at) {
  const moth = S.figure(name + 'vlinder', {
    w: 124,
    h: 104,
    size: 104 * K,
    frames: 3,
    still: true,
    thing: true,
    draw: (g, i) => wings(g, 62, 56, [1, 0.6, 0.2][i], '#7fc0d8', '#f2a7c0')
  });
  moth.g.visible = false;
  let b,
    mode = null, // sits on its cocoon, flies off
    k = 0,
    clock = 0;
  moth.act = () =>
    moth.setFrame(
      mode === 'fly' ? [0, 1, 2, 1][Math.floor(clock * 14) % 4] : [0, 0, 1, 2, 1][Math.floor(clock * 3) % 5]
    );
  const worms = k => g => {
    fork(g);
    worm(g, onBough(k), { c: SKY });
  };
  const book = {
    w: 214,
    h: 240,
    draw: [
      worms(0),
      worms(1),
      worms(2),
      g => {
        fork(g);
        worm(
          g,
          [
            [128, 104],
            [128, 122],
            [130, 141],
            [136, 158],
            [148, 170]
          ],
          { c: SKY, bare: true }
        );
      },
      g => {
        fork(g);
        silk(g, 1);
        head(g, 128, 122, SKY, {});
      },
      g => (fork(g), silk(g, 1)),
      g => (fork(g), silk(g, 1.04, 0.2)),
      g => (fork(g), silk(g, 1.04, -0.2)),
      g => (fork(g), silk(g, 0.8, 0, true)),
      // (the next one climbs up the stem)
      g => {
        fork(g);
        worm(
          g,
          [
            [44, 214],
            [47, 195],
            [48, 176],
            [50, 157],
            [52, 139]
          ],
          { c: SKY, bare: true, up: true }
        );
      },
      fork
    ],
    slow: 0.45,
    rest: [[0, 0, 1, 2, 1], [5], 8, 10],
    beats: () => [
      [
        [[1, 2], 0.6],
        [3, 1.0, () => S.sfx.squeak()],
        [[3, 4], 1.0, () => S.sfx.rustle(0.4)],
        [4, 0.8],
        [5, 0.8, () => S.sfx.pop()]
      ],
      [
        [[6, 7], 1.0, () => S.sfx.knock()],
        [5, 0.7],
        [[6, 7], 1.2, () => S.sfx.rustle(0.7)],
        [
          8,
          1.8,
          () => {
            mode = 'sit';
            k = 0;
            moth.g.visible = true;
            S.sfx.chime();
          }
        ]
      ],
      [
        [
          8,
          4.2,
          () => {
            mode = 'fly';
            k = 0;
            S.sfx.flutter();
          }
        ],
        [10, 0.6]
      ],
      [
        [9, 1.3, () => S.sfx.peep()],
        [0, 0.4]
      ]
    ],
    alone: 9,
    reset() {
      mode = null;
      moth.g.visible = false;
    },
    after(dt) {
      if (!mode) return;
      clock += dt;
      const [x, y] = b.point(128, 176);
      moth.floatY = moth.y = b.f.y;
      moth.with = b.f;
      if (mode === 'sit') {
        moth.x = x;
        moth.z = b.f.z + 0.04;
        moth.lift = y;
        return;
      }
      // up in a widening spiral, away over the trees
      k = Math.min(1, k + dt / 4.2);
      const a = k * TAU * 1.75,
        r = 0.9 * Math.min(1, k * 3) + k * 0.6;
      moth.x = x + Math.sin(a) * r;
      moth.z = b.f.z + 0.04 - k * 0.8;
      moth.lift = y + ease(k) * 4.6;
      if (k >= 1) book.reset();
    }
  };
  return (b = bug(S, name, at, book));
}

// 1: a twig between twigs. Its two neighbours are real ones
const twigs = g => {
  piece(g, BROWN[1], U(C(44, 176, 38, 66, 9, 7), C(40, 104, 20, 76, 5, 3.5)), 0.6);
  piece(g, BROWN[0], U(C(150, 176, 158, 78, 9, 7), C(155, 118, 176, 94, 5, 3.5)), 0.6);
  piece(g, GREEN2, U(E(14, 68, 13, 7, 0.7), E(184, 86, 13, 7, -0.6)), 0.5);
};
const twigged = (pts, o) => g => {
  twigs(g);
  worm(g, pts, { c: BROWN, ...o });
};
const POLE = d => [0, 1, 2, 3, 4].map(i => [98 + d * i * i * 0.9, 160 - i * 19]);
const stiff = S => ({
  w: 200,
  h: 180,
  big: 1.2,
  draw: [
    twigged(creep(98, 176, 0)),
    twigged(creep(98, 176, 1)),
    twigged(creep(98, 176, 2)),
    twigged(
      [
        [76, 160],
        [94, 158],
        [107, 144],
        [112, 125],
        [112, 106]
      ],
      { up: true, bare: true }
    ),
    twigged(POLE(0.15), { twig: true, up: true, bare: true, shut: true }),
    twigged(POLE(0.15), { twig: true, up: true, bare: true, wink: true, look: -1 }),
    twigged(POLE(0.15), { twig: true, up: true, bare: true, wink: true, look: 1 }),
    twigged(POLE(1.6), { twig: true, up: true, bare: true }),
    twigged(POLE(-1.6), { twig: true, up: true, bare: true })
  ],
  slow: 0.5,
  alone: 10,
  rest: [
    [0, 0, 1, 2, 1, 0],
    [4, 4, 4, 5, 4, 4, 6],
    [4, 4, 5, 6]
  ],
  beats: () => [
    [
      [3, 0.3, () => S.sfx.squeak()],
      [4, 1.6, () => S.sfx.click()]
    ],
    // caught looking
    [
      [5, 0.7, () => S.sfx.peep()],
      [6, 0.7],
      [4, 0.9, () => S.sfx.click()]
    ],
    // so stiff for so long: it sways, further and further, and down it goes
    [
      [7, 0.4, () => S.sfx.rustle(0.3)],
      [8, 0.4],
      [7, 0.45, () => S.sfx.rustle(0.3)],
      [8, 0.4],
      [3, 0.2],
      [0, 0.9, () => S.sfx.thud(0.5)]
    ]
  ]
});

// 2: the leaf. `bites`: [x, y, r] out of its edge
const LEAF = [];
for (let i = 0; i < 72; i++) {
  // (a big round leaf with a point at its top)
  const a = (i / 72) * TAU,
    s = Math.sin(a),
    c = Math.cos(a);
  LEAF.push([112 + c * 74 * (1 - 0.16 * Math.max(0, s) ** 2), 100 + s * 80 - (s < 0 ? 12 * (-s) ** 6 : 0)]);
}
const BITES = [
  [44, 126, 26],
  [38, 92, 24],
  [62, 62, 25],
  [158, 38, 27],
  [184, 72, 26],
  [186, 112, 25]
];
const leaf =
  (n, more = () => {}, size = 1) =>
  g => {
    piece(g, GREEN2, U(C(112, 236, 112, 170, 6, 5), E(88, 226, 24, 7, 0.4), E(138, 226, 24, 7, -0.4)), 0.6);
    g.save();
    g.translate(112, 184);
    g.scale(size, size);
    g.translate(-112, -184);
    if (n === 'rib') {
      piece(g, '#c5d98c', C(112, 184, 112, 26, 5, 2.6), 0.6);
      for (const [y, l] of [
        [150, 34],
        [118, 40],
        [86, 36],
        [58, 24]
      ])
        piece(g, '#c5d98c', U(C(112, y, 112 - l, y - 24, 3, 2), C(112, y, 112 + l, y - 24, 3, 2)), 0.4);
    } else {
      const eaten = BITES.slice(0, n),
        // (a point within a bite is pushed back to the bite's edge, towards the leaf's middle)
        pts = LEAF.map(([x, y]) => {
          for (const [bx, by, r] of eaten) {
            if (Math.hypot(x - bx, y - by) >= r) continue;
            const a = Math.atan2(y - 100, x - 112),
              dx = -Math.cos(a),
              dy = -Math.sin(a),
              q = (x - bx) * dx + (y - by) * dy,
              c = (x - bx) ** 2 + (y - by) ** 2 - r * r,
              s = -q + Math.sqrt(Math.max(0, q * q - c));
            x += dx * s;
            y += dy * s;
          }
          return [x, y];
        });
      piece(g, '#79b356', c => {
        c.moveTo(...pts[0]);
        for (const p of pts) c.lineTo(...p);
        c.closePath();
      });
      line(g, '#c5d98c', 4, [
        [112, 182],
        [112, 34]
      ]);
      for (const [y, l] of [
        [150, 30],
        [118, 34],
        [86, 28]
      ])
        for (const s of [-1, 1])
          line(g, '#c5d98c', 2.6, [
            [112, y],
            [112 + s * l, y - 20]
          ]);
    }
    g.restore();
    more(g);
  };
const LEFT = o => g =>
    worm(
      g,
      [
        [94, 214],
        [76, 206],
        [58, 194],
        [44, 178],
        [38, 160]
      ],
      { c: LILAC, bare: true, up: true, ...o }
    ),
  RIGHT = o => g =>
    worm(
      g,
      [
        [130, 214],
        [150, 206],
        [168, 194],
        [180, 178],
        [186, 160]
      ],
      { c: LILAC, bare: true, up: true, ...o }
    ),
  THROUGH = o => g => {
    ink(g, '#3f6b38', E(112, 104, 31, 31));
    head(g, 112, 106, LILAC, o);
  },
  FAT = o => g => worm(g, creep(112, 236, 0), { c: LILAC, bare: true, ...o });
const gnawer = S => ({
  w: 224,
  h: 242,
  big: 1.25,
  draw: [
    leaf(0, LEFT({})),
    leaf(0, LEFT({ look: 1 })),
    leaf(1, LEFT({ chew: true })),
    leaf(3, LEFT({ shut: true })),
    leaf(4, RIGHT({ chew: true })),
    leaf(6, RIGHT({ shut: true })),
    leaf(6),
    leaf(6, THROUGH({})),
    leaf(6, THROUGH({ look: -1 })),
    leaf(6, THROUGH({ look: 1, chew: true })),
    leaf('rib', FAT({})),
    leaf('rib', FAT({ shut: true })),
    leaf(0, FAT({}), 0.3),
    leaf(0, FAT({}), 0.7)
  ],
  slow: 0.7,
  rest: [[0, 0, 1], 3, 5, [7, 8, 7, 9], [10, 11, 11]],
  beats: () => {
    const munch = () => S.sfx.munch();
    return [
      [
        [2, 0.35, munch],
        [3, 0.4],
        [2, 0.35, munch],
        [3, 0.5]
      ],
      [
        [4, 0.35, munch],
        [5, 0.4],
        [4, 0.35, munch],
        [5, 0.5]
      ],
      // where has it gone? ... peekaboo
      [
        [6, 1.3, () => S.sfx.nibble()],
        [7, 1.2, () => (S.sfx.pop(), S.sfx.peep())],
        [9, 0.4]
      ],
      [
        [9, 0.5, munch],
        [7, 0.3],
        [9, 0.5, munch],
        [10, 1.0, () => S.sfx.burp()]
      ],
      // a new leaf comes up
      [
        [12, 0.6, () => S.sfx.rustle(0.5)],
        [13, 0.6],
        [0, 0.5, () => S.sfx.pop()]
      ]
    ];
  }
});

// 3: rolled up in a leaf that fell from the boars' golden tree
const GOLD = '#e3b94c',
  GOLD2 = '#c99a35';
const flatLeaf = g => {
  piece(g, GOLD2, C(150, 92, 176, 84, 3), 0.4);
  piece(
    g,
    GOLD,
    R([
      [12, 94],
      [38, 80],
      [92, 76],
      [140, 82],
      [162, 92],
      [140, 102],
      [92, 106],
      [38, 104]
    ])
  );
  line(g, GOLD2, 3, [
    [30, 93],
    [150, 92]
  ]);
};
const roll =
  (o = {}) =>
  g => {
    const y = o.step == null ? 78 : 72;
    if (o.step != null)
      for (const [i, x] of [52, 72, 92, 112].entries())
        piece(g, '#4a3b3f', C(x, 88, x + (i % 2 === o.step ? 6 : -6), 104, 4), 0.3);
    if (o.out)
      worm(
        g,
        [
          [118, 82],
          [130, 82]
        ],
        { c: LIME, bare: true, ...o }
      );
    piece(g, GOLD, C(42, y, 116, y, 25, 25));
    piece(g, GOLD2, E(118, y, 13, 23), 0.4);
    ink(g, '#8a6420', E(118, y, 8, 17));
    line(g, GOLD2, 3, [
      [32, y - 14],
      [98, y - 12]
    ]);
    line(g, GOLD2, 3, [
      [30, y + 5],
      [98, y + 8]
    ]);
    if (!o.empty && !o.out) head(g, 124, y - 1, LIME, o);
  };
const roller = S => ({
  w: 184,
  h: 112,
  draw: [
    g => (flatLeaf(g), worm(g, creep(84, 98, 0), { c: LIME })),
    g => (flatLeaf(g), worm(g, creep(84, 98, 1), { c: LIME })),
    g => (flatLeaf(g), worm(g, creep(84, 98, 2), { c: LIME })),
    g => {
      worm(g, creep(84, 98, 0), { c: LIME, shut: true });
      piece(
        g,
        GOLD,
        R([
          [20, 100],
          [22, 72],
          [60, 58],
          [104, 62],
          [112, 84],
          [108, 102],
          [60, 106]
        ])
      );
      line(g, GOLD2, 3, [
        [34, 86],
        [100, 84]
      ]);
    },
    roll(),
    roll({ shut: true }),
    roll({ step: 0 }),
    roll({ step: 1 }),
    roll({ empty: true }),
    roll({ step: 0, look: 1 })
  ],
  slow: 0.55,
  alone: 12,
  rest: [
    [0, 0, 1, 2, 1],
    [4, 5, 5, 5],
    [4, 4, 9]
  ],
  beats: b => {
    let x0 = 0;
    return [
      [
        [2, 0.3],
        [3, 0.5, () => S.sfx.rustle(0.6)],
        [4, 0.5, () => S.sfx.rustle(0.6), k => (b.tilt = Math.sin(k * 12) * 0.12)],
        [5, 0.9, () => ((b.tilt = 0), S.sfx.snore())]
      ],
      // up, and off, coat and all
      [
        [9, 0.6, () => S.sfx.pop()],
        [[6, 7], 2.8, () => ((x0 = b.f.x), (b.f.face = 1), S.sfx.rustle(0.4)), k => (b.f.x = x0 + 0.75 * k)],
        [4, 0.4]
      ],
      // back again, faster; it is not in it any more ... and the leaf springs open
      [
        [
          [6, 7],
          1.7,
          () => ((x0 = b.f.x), (b.f.face = -1), S.sfx.rustle(0.6)),
          k => (b.f.x = x0 + (b.home[0] - x0) * k)
        ],
        [4, 0.4],
        [8, 1.1, () => S.sfx.squeak()],
        [3, 0.25, () => S.sfx.boing()],
        [2, 0.4, () => (b.f.face = 1), k => (b.lift = Math.sin(k * Math.PI) * 0.22)],
        [0, 0.5, () => S.sfx.hop()]
      ]
    ];
  }
});

// 4: a new coat under the old one. Its coats, in turn; the last has all the colours
const COATS = [
  ['#efb34a', '#d99a37', '#8d5a9a'],
  ['#f07fae', '#ffd0e2', '#a13f6e'],
  ['#5fa8d8', '#f6f1e4', '#2f5f8a'],
  ['#5a4a68', '#8a78a0', '#ffe27a'],
  ['#e8645a', '#f2c53d', '#fff6d8']
];
const SHEDS = 4;
function changer(S, name, at) {
  // (the empty coat, lying where it wriggled out: rings gone flat)
  const old = S.figure(name + 'jasje', {
    w: 120,
    h: 40,
    size: 40 * K * 1.35,
    frames: COATS.length,
    still: true,
    thing: true,
    draw: (g, i) => {
      for (let k = 0; k < 4; k++)
        piece(g, COATS[i][k % 2], E(24 + k * 23, 27 - (k % 2) * 4, 15, 8, k % 2 ? 0.2 : -0.15), 0.5);
      ink(g, COATS[i][2], U(E(24, 26, 3, 2), E(47, 22, 3, 2), E(70, 26, 3, 2), E(93, 22, 3, 2)));
    }
  });
  old.g.visible = false;
  old.onTap = () => b.play();
  let b,
    coat = 0,
    left = 0;
  const draw = [];
  COATS.forEach((c, i) => {
    const next = COATS[(i + 1) % COATS.length];
    for (const k of [0, 1, 2]) draw.push(g => worm(g, creep(70, 82, k), { c }));
    draw.push(g => worm(g, creep(70, 82, 1), { c, shut: true }));
    draw.push(g => worm(g, creep(70, 82, 0), { c, next, from: 3 }));
    draw.push(g => worm(g, creep(70, 82, 2), { c, next, from: 1 }));
  });
  const N = 6,
    sheds = Array.from({ length: COATS.length }, (_, i) => [
      [[i * N, i * N + 3], 1.2, () => S.sfx.squeak(), k => (b.tilt = Math.sin(k * 38) * 0.1)],
      [i * N + 4, 0.7, () => ((b.tilt = 0), S.sfx.pop())],
      [i * N + 5, 0.6, () => S.sfx.rustle(0.4)],
      [
        ((i + 1) % COATS.length) * N,
        0.9,
        () => {
          old.x = b.f.x - b.f.face * 0.12;
          old.z = b.f.z - 0.05;
          old.floatY = old.y = b.f.y;
          old.face = b.f.face;
          old.with = b.f;
          coat = i;
          left = SHEDS;
          old.g.visible = true;
          S.sfx.chime();
        },
        (k, dt) => (b.f.x += b.f.face * dt * 0.5)
      ],
      [[1, 2].map(q => ((i + 1) % COATS.length) * N + q), 0.5, null, (k, dt) => (b.f.x += b.f.face * dt * 0.3)]
    ]);
  old.act = () => old.setFrame(coat);
  const book = {
    w: 140,
    h: 90,
    big: 1.35,
    critter: true,
    draw,
    slow: 0.4,
    rest: COATS.map((_, i) => [0, 0, 1, 2, 1].map(q => i * N + q)),
    beats: () =>
      sheds.map(l => [
        // (it turns back when it has come far enough from its own spot)
        [l[0][0], 0.05, () => Math.abs(b.f.x - b.home[0]) > 0.3 && (b.f.face = b.f.x > b.home[0] ? -1 : 1)],
        ...l
      ]),
    reset: () => (old.g.visible = false),
    after(dt) {
      if (left > 0 && (left -= dt) <= 0) old.g.visible = false;
    }
  };
  return (b = bug(S, name, at, book));
}

/** all ten. `spots`: { beech: [x, z], ... } in the set's measure; gives { step(dt), state() } */
export function bosBugs(S, spots) {
  const beetleOf = (i, name, book) => bug(S, 'lieveheersbeestje' + i, spots[name], book),
    wormOf = (i, name, book) => bug(S, 'rups' + i, spots[name], book);
  const all = {
    lieveheersbeestje0: springer(S, 'lieveheersbeestje0', spots.beech),
    lieveheersbeestje1: beetleOf(1, 'oak', deadOne(S)),
    lieveheersbeestje2: beetleOf(2, 'bluebells', ringer(S)),
    lieveheersbeestje3: beetleOf(3, 'fawn', shirttail(S)),
    lieveheersbeestje4: beetleOf(4, 'glade', eater(S)),
    rups0: spinner(S, 'rups0', spots.cabin),
    rups1: wormOf(1, 'nook', stiff(S)),
    rups2: wormOf(2, 'picnic', gnawer(S)),
    rups3: wormOf(3, 'boars', roller(S)),
    rups4: changer(S, 'rups4', spots.witch)
  };
  return {
    step: dt => {
      for (const b of Object.values(all)) b.step(dt);
    },
    state: () => Object.fromEntries(Object.entries(all).map(([k, b]) => [k, b.state()]))
  };
}
