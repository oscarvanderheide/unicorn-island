// The forest's ladybirds and caterpillars, one to a clearing. Each creeps about on its own small round, and a tap brings a trick
// that no other one does, right where it is; then it goes on (Oscar, 2026-12-23: "they should all do something unique", "dont make them
// stick to plants. i like them walkin around a bit. and just have them do some trick or whatever").
//   ladybirds     0 beech      a leap, head over heels
//                 1 oak        plays dead on its back, peeps, and has trouble getting up again
//                 2 bluebells  spins like a top and stands there giddy
//                 3 fawn       lands with a wing hanging out, like a shirt tail, and folds it away
//                 (4, the first she meets, on the landing glade, hops and flies off as it always did: ladybug.js)
//   caterpillars  0 cabin      spins itself in; a butterfly comes out, and there was another one in there
//                 1 nook       stands up stiff and is a twig, sways and falls flat
//                 2 picnic     a leaf comes down and it eats it
//                 3 boars      walks a way rolled up in a golden leaf
//                 4 witch      wriggles out of its coat, and has another colour underneath
import { piece, ink, line, C, E, S as R, U } from './cut.js';

/** one unit of a drawing in the world, for the ladybirds and for the caterpillars: the size they have always had. Oscar, 2026-12-23,
 *  when they had been drawn larger for their tricks: "i never asked you to make them bigger" */
const LB = 0.31 / 90,
  RUPS = 0.24 / 84,
  DARK = '#432d36',
  GREEN = '#6f9a52',
  GREEN2 = '#8db565',
  clamp = k => Math.max(0, Math.min(1, k)),
  ease = k => k * k * (3 - 2 * k),
  TAU = Math.PI * 2;

/* ---------------- a ladybird ---------------- */
/** its feet's middle at (0, 0), its head to the right. o: col [case, spots, shine], step (legs), open (the wing cases),
 *  beat (the wings: 0 up, 1 out), tail (0 to 2 wings hanging out behind), fat, shut (eyes), back (looks behind it), bare (no legs) */
export function beetle(g, x, y, o) {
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
  piece(g, col[0], E(-28, -5, 32, 22));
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
export const RED = ['#e44538', '#382632', '#ffb39b'],
  YELLOW = ['#f2c53d', '#382632', '#fff0b0'],
  ORANGE = ['#ee8a2e', '#382632', '#ffd09a'],
  PLUM = ['#4a3542', '#e8524a', '#a98b9d'];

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

/* ---------------- one bug, its round and its trick ---------------- */
/** `at`: [x, z, how wide its round is]. `book`: { w, h, draw: [one drawing each], trick(b): gives the list a tap plays }. The first drawing
 *  is the ladybird at rest, or the first three the caterpillar creeping (`b.first` moves them on: a new coat). A list has
 *  [drawing or drawings, seconds, at its start, all through]. The drawings' middle is the bug's middle: it is turned over it */
function bug(S, name, i, [cx, cz, radius], book) {
  const worm = name.startsWith('rups'),
    K = worm ? RUPS : LB,
    f = S.figure(name, {
      w: book.w,
      h: book.h,
      size: book.h * K,
      frames: book.draw.length,
      still: true,
      thing: true,
      critter: true,
      draw: (g, n) => book.draw[n](g)
    }),
    [x, z] = S.at([cx, cz]),
    deep = worm ? 0.7 : 1,
    b = { f, S, K, tilt: 0, lift: 0, turn: null, first: 0 };
  let angle = i * (worm ? 2.3 : 1.7),
    age = i * 0.37,
    speed = 0.18,
    rethink = 0,
    frame = 0,
    list = null,
    n = 0,
    t = 0,
    off = 0,
    up = 0;
  const way = i % 2 ? 1 : -1;
  // (a caterpillar moves while it draws itself in and while it stretches, not all the time: that is what makes it creep)
  const creepOn = (dt, k = 1) => {
    age += dt * k;
    const q = Math.floor(age * 3.2) % 4;
    angle += (way * dt * k * 0.11 * [1.6, 0.2, 1.6, 0.6][q]) / radius;
    return b.first + [0, 1, 2, 1][q];
  };
  /** goes on along its round during a trick, k times as fast */
  b.walk = (dt, k) => void creepOn(dt, k);
  f.onTap = () => {
    if (list || S.playing()) return;
    list = book.trick(b);
    n = t = 0;
    if (list[0][2]) list[0][2]();
  };
  f.act = () => {
    f.setFrame(frame);
    f.tilt = b.tilt;
    // (turned over in the air it turns about its own middle, not its feet; in step with the drawing)
    const a = b.turn === null ? 0 : b.turn,
      c = 24 * K;
    if (b.turn !== null) f.tilt = a;
    off = Math.sin(a * f.face) * c;
    up = c * (1 - Math.cos(a));
  };
  b.state = () => ({ busy: !!list, frame });
  b.step = dt => {
    if (S.where() !== 'bos') return;
    if (list) {
      t += dt;
      const [d, secs, , all] = list[n];
      frame = Array.isArray(d) ? d[Math.floor(t / 0.13) % d.length] : d;
      if (all) all(clamp(t / secs), dt);
      if (t >= secs) {
        t = 0;
        if (++n < list.length) {
          if (list[n][2]) list[n][2]();
        } else {
          list = b.turn = null;
          b.tilt = b.lift = 0;
        }
      }
    } else if (worm) frame = creepOn(dt);
    else {
      age += dt;
      rethink -= dt;
      if (rethink < 0) {
        speed = Math.random() < 0.25 ? 0 : (Math.random() < 0.5 ? -1 : 1) * (0.12 + Math.random() * 0.22);
        rethink = 1.2 + Math.random() * 2.5;
      }
      angle += dt * speed;
      frame = 0;
    }
    put();
    if (book.after) book.after(dt);
  };
  /** puts its card where its round has got to */
  const put = () => {
    const nx = x + radius * Math.cos(angle),
      nz = z + radius * deep * Math.sin(angle);
    if (Math.abs(nx - (b.x ?? nx)) > 0.0005) f.face = nx > b.x ? 1 : -1;
    b.x = nx;
    f.x = nx + off + (b.dx || 0);
    f.z = nz;
    f.lift = b.lift + up;
    f.floatY = f.y =
      (S.heightAt(nx, nz) ?? 0) + (worm ? 0.02 : 0.035 + (list ? 0 : 0.012 * Math.abs(Math.sin(age * 12))));
  };
  // (from the start, not from the first step: the forest is there before she is in it, and a figure without a place stands at 0, 0,
  // which is the village square)
  put();
  return b;
}

/* ---------------- the ladybirds ---------------- */
const stand =
  (col, o = {}) =>
  g =>
    beetle(g, 66, 100, { col, ...o });

// 0: head over heels
const leaper = S => ({
  w: 132,
  h: 106,
  draw: [
    stand(RED),
    stand(RED, { shut: true, bare: true }),
    stand(RED, { open: 0.5, beat: 0 }),
    stand(RED, { open: 0.5, beat: 1 })
  ],
  trick: b => [
    [1, 0.35, () => S.sfx.squeak()],
    [
      0,
      1.1,
      () => S.sfx.boing(),
      k => {
        b.lift = 4 * 0.95 * k * (1 - k);
        b.turn = -TAU * 2 * ease(k);
      }
    ],
    [1, 0.3, () => ((b.turn = null), (b.lift = 0), S.sfx.thud(0.4))],
    [[2, 3], 0.6, () => S.sfx.insect()],
    [0, 0.4]
  ]
});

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
const deadOne = S => ({
  w: 132,
  h: 106,
  draw: [
    stand(YELLOW),
    stand(YELLOW, { bare: true, shut: true }),
    onBack({}),
    onBack({ peek: -1 }),
    onBack({ peek: 1 }),
    onBack({ kick: 1, peek: 1 }),
    onBack({ kick: 2, peek: 1 })
  ],
  trick: b => [
    [1, 0.4, () => S.sfx.squeak()],
    [1, 0.35, null, k => (b.tilt = -1.5 * ease(k))],
    [2, 1.7, () => ((b.tilt = 0), S.sfx.thud(0.4))],
    // is she still there?
    [3, 0.6],
    [4, 0.6],
    [2, 0.7],
    [[5, 6], 2.6, () => S.sfx.rustle(0.5), k => (b.tilt = Math.sin(k * 25) * 0.7 * k)],
    [1, 0.3, () => S.sfx.pop(), k => ((b.tilt = 1.2 * (1 - k)), (b.lift = Math.sin(k * Math.PI) * 0.25))],
    [0, 0.6, () => (b.tilt = b.lift = 0)]
  ]
});

// 2: a top
const spinning = S => ({
  w: 132,
  h: 106,
  draw: [
    stand(ORANGE),
    stand(ORANGE, { bare: true, shut: true }),
    stand(ORANGE, { shut: true }),
    stand(ORANGE, { step: 1 })
  ],
  trick: b => {
    const face = b.f.face;
    return [
      [1, 0.4, () => S.sfx.squeak()],
      // (its card turns round on its middle: seen from the side it is narrow)
      [
        1,
        2.2,
        () => S.sfx.whirr(),
        k => ((b.f.face = face * Math.cos(k * TAU * 6) || 0.05), (b.lift = 0.05 * Math.sin(k * Math.PI)))
      ],
      [[2, 3], 1.7, () => ((b.f.face = face), (b.lift = 0)), k => (b.tilt = Math.sin(k * 14) * 0.3 * (1 - k))],
      [0, 0.4, () => ((b.tilt = 0), S.sfx.hop())]
    ];
  }
});

// 3: a wing hangs out
const shirt = o => g => beetle(g, 84, 104, { col: PLUM, ...o });
const shirttail = S => ({
  w: 168,
  h: 110,
  draw: [
    shirt({}),
    shirt({ open: 0.6, beat: 0 }),
    shirt({ open: 0.6, beat: 1 }),
    shirt({ tail: 1 }),
    shirt({ tail: 1, back: true }),
    shirt({ tail: 1, open: 0.35, shut: true }),
    shirt({ shut: true })
  ],
  trick: b => {
    let face = 1;
    return [
      [
        [1, 2],
        1.7,
        () => S.sfx.insect(),
        k => {
          // once round, over its own place, and down where it was
          const a = k * TAU;
          b.f.face = Math.cos(a) > 0 ? 1 : -1;
          b.dx = Math.sin(a) * 0.5;
          b.lift = Math.sin(k * Math.PI) * 0.9;
        }
      ],
      [3, 0.6, () => ((b.dx = b.lift = 0), S.sfx.hop())],
      [4, 0.9, () => ((face = b.f.face), S.sfx.squeak())],
      // it goes after it, round and round
      [3, 1.4, () => S.sfx.rustle(0.4), k => (b.f.face = Math.floor(k * 6) % 2 ? face : -face)],
      [5, 0.9, () => ((b.f.face = face), S.sfx.click()), k => (b.tilt = Math.sin(k * 38) * 0.09)],
      [6, 0.5, () => ((b.tilt = 0), S.sfx.click())],
      [0, 0.35, () => S.sfx.peep(), k => (b.lift = Math.sin(k * Math.PI) * 0.12)]
    ];
  }
});

/* ---------------- the caterpillars ---------------- */
const LIME = ['#a8cf5f', '#8fb54d', '#f2c65c'],
  BROWN = ['#b98f62', '#a37a50', '#e8cf9a'],
  LILAC = ['#b99ae0', '#a283cc', '#f2a7c0'],
  SKY = ['#7fc0d8', '#65a8c4', '#fff0b0'];
const walks = (x, y, c) => [0, 1, 2].map(k => g => worm(g, creep(x, y, k), { c }));

// 0: its cocoon
const silk = (g, rot = 0, o = {}) => {
  g.save();
  g.translate(70, 104);
  g.rotate(rot);
  if (o.out) head(g, 0, -84, SKY, {});
  piece(
    g,
    '#f1e6cf',
    R([
      [0, 4],
      [24, -4],
      [28, -36],
      [16, -72],
      [0, -84],
      [-16, -72],
      [-28, -36],
      [-24, -4]
    ])
  );
  for (const y of [-16, -32, -48, -64])
    line(g, '#d2bf9a', 2.4, [
      [-18, y],
      [0, y + 6],
      [18, y - 2]
    ]);
  if (o.face) head(g, 0, -50, SKY, {});
  g.restore();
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
function spinner(S, name, i, at) {
  const moth = S.figure(name + 'vlinder', {
    w: 124,
    h: 104,
    size: 104 * RUPS,
    frames: 3,
    still: true,
    thing: true,
    draw: (g, n) => wings(g, 62, 56, [1, 0.6, 0.2][n], '#7fc0d8', '#f2a7c0')
  });
  moth.g.visible = false;
  moth.noAside = true;
  let b,
    k = -1,
    from = [0, 0, 0];
  moth.act = tick => moth.setFrame([0, 1, 2, 1][tick % 4]);
  return (b = bug(S, name, i, at, {
    w: 140,
    h: 128,
    draw: [
      ...walks(70, 124, SKY),
      g => silk(g, 0, { face: true }),
      g => silk(g),
      g => silk(g, 0.16),
      g => silk(g, -0.16),
      g => silk(g, 0, { out: true })
    ],
    trick: () => [
      [2, 0.4, () => S.sfx.squeak()],
      [[2, 3], 0.8, () => S.sfx.rustle(0.4)],
      [3, 0.7],
      [4, 1.0, () => S.sfx.pop()],
      [[5, 6], 1.2, () => S.sfx.knock()],
      [
        4,
        2.2,
        () => {
          k = 0;
          from = [b.f.x, b.f.y, b.f.z];
          moth.g.visible = true;
          S.sfx.chime();
          S.sfx.insect();
        }
      ],
      // and there was another one in there
      [7, 1.2, () => S.sfx.peep()],
      [2, 0.4, () => S.sfx.pop(), q => (b.lift = Math.sin(q * Math.PI) * 0.15)]
    ],
    after(dt) {
      if (k < 0) return;
      // up in a widening spiral, away over the trees
      k = Math.min(1, k + dt / 4.2);
      const a = k * TAU * 1.75,
        r = 0.8 * Math.min(1, k * 3) + k * 0.6;
      moth.x = from[0] + Math.sin(a) * r;
      moth.floatY = moth.y = from[1];
      moth.z = from[2] + 0.04 - k * 0.8;
      moth.lift = 0.2 + ease(k) * 4.8;
      moth.with = b.f;
      if (k >= 1) {
        k = -1;
        moth.g.visible = false;
      }
    }
  }));
}

// 1: a twig
const POLE = d => [0, 1, 2, 3, 4].map(n => [70 + d * n * n * 0.9, 134 - n * 19]),
  twig = (d, o) => g => worm(g, POLE(d), { c: BROWN, twig: true, up: true, bare: true, ...o });
const stiff = S => ({
  w: 140,
  h: 154,
  draw: [
    ...walks(70, 150, BROWN),
    g =>
      worm(
        g,
        [
          [48, 134],
          [66, 132],
          [79, 118],
          [84, 99],
          [84, 80]
        ],
        { c: BROWN, up: true, bare: true }
      ),
    twig(0.15, { shut: true }),
    twig(0.15, { wink: true, look: -1 }),
    twig(0.15, { wink: true, look: 1 }),
    twig(1.6),
    twig(-1.6)
  ],
  trick: () => [
    [3, 0.3, () => S.sfx.squeak()],
    [4, 1.6, () => S.sfx.click()],
    [5, 0.7, () => S.sfx.peep()],
    [6, 0.7],
    [4, 0.8, () => S.sfx.click()],
    // so stiff for so long: it sways, and down it goes
    [7, 0.4, () => S.sfx.rustle(0.3)],
    [8, 0.4],
    [7, 0.4, () => S.sfx.rustle(0.3)],
    [8, 0.4],
    [3, 0.2],
    [0, 0.9, () => S.sfx.thud(0.5)]
  ]
});

// 2: a leaf comes down, and goes
const leaf = (x, y, rot, left) => g => {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  // (three bites, from the caterpillar's side)
  const edge = [-24, -8, 6, 18][3 - left];
  piece(
    g,
    '#79b356',
    R([
      [edge, -12],
      [6 + edge / 3, -19],
      [24, -10],
      [31, 0],
      [24, 10],
      [6 + edge / 3, 19],
      [edge, 12],
      [edge + 9, 0]
    ])
  );
  line(g, '#c5d98c', 3, [
    [edge + 10, 0],
    [26, 0]
  ]);
  g.restore();
};
const gnaw =
  (l, k, o = {}) =>
  g => {
    if (l) l(g);
    worm(g, creep(110, 124, k), { c: LILAC, ...o });
  };
const gnawer = S => ({
  w: 220,
  h: 128,
  draw: [
    ...walks(110, 124, LILAC),
    gnaw(leaf(186, 26, -0.4, 3), 0),
    gnaw(leaf(178, 64, 0.4, 3), 0),
    gnaw(leaf(184, 104, 0, 3), 0),
    gnaw(leaf(184, 104, 0, 2), 0, { chew: true }),
    gnaw(leaf(184, 104, 0, 1), 0, { chew: true }),
    gnaw(null, 0, { chew: true }),
    gnaw(null, 1, { shut: true })
  ],
  trick: () => {
    const munch = () => S.sfx.munch();
    return [
      [3, 0.35, () => S.sfx.rustle(0.4)],
      [4, 0.35],
      [5, 0.7],
      [6, 0.45, munch],
      [6, 0.2],
      [7, 0.5, munch],
      [8, 0.5, munch],
      [9, 1.1, () => S.sfx.burp()]
    ];
  }
});

// 3: rolled up in a leaf
const GOLD = '#e3b94c',
  GOLD2 = '#c99a35';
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
  w: 168,
  h: 112,
  draw: [
    ...walks(84, 108, LIME),
    // (the leaf comes down on it)
    g => {
      worm(g, creep(84, 108, 0), { c: LIME });
      piece(
        g,
        GOLD,
        R([
          [36, 26],
          [62, 12],
          [110, 14],
          [134, 30],
          [104, 42],
          [60, 42]
        ])
      );
      line(g, GOLD2, 3, [
        [52, 27],
        [118, 28]
      ]);
    },
    g => {
      worm(g, creep(84, 108, 0), { c: LIME, shut: true });
      piece(
        g,
        GOLD,
        R([
          [20, 104],
          [22, 76],
          [60, 62],
          [104, 66],
          [112, 88],
          [108, 106],
          [60, 110]
        ])
      );
    },
    roll(),
    roll({ shut: true }),
    roll({ step: 0 }),
    roll({ step: 1 }),
    roll({ empty: true })
  ],
  trick: b => [
    [3, 0.5, () => S.sfx.rustle(0.4)],
    [4, 0.4, () => S.sfx.rustle(0.6)],
    [6, 1.1, () => S.sfx.snore(), k => (b.tilt = Math.sin(k * 12) * 0.06)],
    [5, 0.5, () => ((b.tilt = 0), S.sfx.pop())],
    // off it goes, leaf and all
    [[7, 8], 2.6, () => S.sfx.rustle(0.4), (k, dt) => b.walk(dt, 2.5)],
    [9, 0.8, () => S.sfx.squeak()],
    [2, 0.4, () => S.sfx.boing(), k => (b.lift = Math.sin(k * Math.PI) * 0.2)]
  ]
});

// 4: a new coat under the old one. Its coats, in turn
const COATS = [
  ['#efb34a', '#d99a37', '#8d5a9a'],
  ['#f07fae', '#ffd0e2', '#a13f6e'],
  ['#5fa8d8', '#f6f1e4', '#2f5f8a'],
  ['#5a4a68', '#8a78a0', '#ffe27a'],
  ['#e8645a', '#f2c53d', '#fff6d8']
];
const SHEDS = 4,
  POSES = 6;
function changer(S, name, i, at) {
  // (the empty coat, lying where it wriggled out: rings gone flat)
  const old = S.figure(name + 'jasje', {
    w: 120,
    h: 40,
    size: 40 * RUPS,
    frames: COATS.length,
    still: true,
    thing: true,
    draw: (g, n) => {
      for (let k = 0; k < 4; k++)
        piece(g, COATS[n][k % 2], E(24 + k * 23, 27 - (k % 2) * 4, 15, 8, k % 2 ? 0.2 : -0.15), 0.5);
      ink(g, COATS[n][2], U(E(24, 26, 3, 2), E(47, 22, 3, 2), E(70, 26, 3, 2), E(93, 22, 3, 2)));
    }
  });
  old.g.visible = false;
  let b,
    coat = 0,
    lying = 0,
    left = 0;
  old.act = () => old.setFrame(lying);
  const draw = COATS.flatMap((c, n) => {
    const next = COATS[(n + 1) % COATS.length];
    return [
      ...walks(70, 82, c),
      g => worm(g, creep(70, 82, 1), { c, shut: true }),
      g => worm(g, creep(70, 82, 0), { c, next, from: 3 }),
      g => worm(g, creep(70, 82, 2), { c, next, from: 1 })
    ];
  });
  return (b = bug(S, name, i, at, {
    w: 140,
    h: 86,
    draw,
    trick: () => {
      const a = coat * POSES,
        n = ((coat + 1) % COATS.length) * POSES;
      return [
        [[a, a + 3], 1.2, () => S.sfx.squeak(), k => (b.tilt = Math.sin(k * 38) * 0.1)],
        [a + 4, 0.7, () => ((b.tilt = 0), S.sfx.pop())],
        [a + 5, 0.6, () => S.sfx.rustle(0.4)],
        [
          [n, n + 1, n + 2, n + 1],
          1.3,
          () => {
            [old.x, old.z] = [b.f.x, b.f.z - 0.05];
            old.floatY = old.y = b.f.y;
            old.face = b.f.face;
            old.with = b.f;
            old.noAside = true;
            lying = coat;
            coat = (coat + 1) % COATS.length;
            b.first = n;
            left = SHEDS;
            old.g.visible = true;
            S.sfx.chime();
          },
          (k, dt) => b.walk(dt, 2.5)
        ]
      ];
    },
    after(dt) {
      if (left > 0 && (left -= dt) <= 0) old.g.visible = false;
    }
  }));
}

/** all nine. `spots`: { beech: [x, z, how wide its round is], ... } in the set's measure; gives { step(dt), state() } */
export function bosBugs(S, spots) {
  const beetleOf = (i, place, book) => bug(S, 'lieveheersbeestje' + i, i, spots[place], book),
    wormOf = (i, place, book) => bug(S, 'rups' + i, i, spots[place], book);
  const all = {
    lieveheersbeestje0: beetleOf(0, 'beech', leaper(S)),
    lieveheersbeestje1: beetleOf(1, 'oak', deadOne(S)),
    lieveheersbeestje2: beetleOf(2, 'bluebells', spinning(S)),
    lieveheersbeestje3: beetleOf(3, 'fawn', shirttail(S)),
    rups0: spinner(S, 'rups0', 0, spots.cabin),
    rups1: wormOf(1, 'nook', stiff(S)),
    rups2: wormOf(2, 'picnic', gnawer(S)),
    rups3: wormOf(3, 'boars', roller(S)),
    rups4: changer(S, 'rups4', 4, spots.witch)
  };
  return {
    figs: Object.values(all).map(b => b.f).filter(Boolean),
    step: dt => {
      for (const b of Object.values(all)) b.step(dt);
    },
    state: () => Object.fromEntries(Object.entries(all).map(([k, b]) => [k, b.state()]))
  };
}
