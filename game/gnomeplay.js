// What the gnomes do with whoever is as small as they are (gnomesize.js; docs/islands/bos.md, the bluebells): behind each of
// the four doors is another thing to do, and all four gnomes join in every time. She is never held: a tap on the grass walks her
// off in the middle of it, and they carry on until she is out of the yard or knocks at another door.
//   blue   the campfire: a twig from each, dusk, the big one strikes his stones, and they sit round it. A tap on the
//          fire throws another twig on, and its sparks draw something in the air, each time something else
//   yellow the dance: to the music of a bluebell on a box they all sway in two rows. A tap on somebody, gnome, girl or unicorn,
//          and that one shows its own silly move, and then everybody does it. The same one again: madder, until they are dizzy
//   red    the plank over a stone: she stands on the low end. A tap on a gnome, and he jumps on the other: up she goes, the
//          bigger he is the higher, and when she comes down on it he flies himself, on to the others' heads. With all four
//          up there the next jump (her unicorn's) throws her right on top, and down they all come
// Set coordinates, unless it says world.
import { THREE } from './kit.js';
import { partCard, standCard } from './cardfield.js';
import { GNOMES, SHOULDER, TALL } from './gnometower.js';
import { C, E, P, S as curve, U, ink, piece } from './cut.js';

const clamp = k => Math.max(0, Math.min(1, k)),
  ease = k => ((k = clamp(k)), k * k * (3 - 2 * k)),
  lerp = (a, b, k) => a + (b - a) * k,
  arc = k => 4 * k * (1 - k),
  TAU = Math.PI * 2;
const WOOD = '#9a6e47',
  BARK = '#7a5a3e',
  SPARK = ['#ffd98a', '#ffb55c', '#ffe9b0', '#ff9d63'];

/* ---------------- the drawings ---------------- */
const twig = {
  w: 90,
  h: 26,
  draw(g) {
    piece(g, WOOD, C(8, 17, 82, 11, 5, 4));
    piece(g, BARK, C(50, 13, 64, 5, 2.6), 0.4);
  }
};
// the pile, from no twig to four: they lean together like a little tent
const LEAN = [
  [18, 66],
  [104, 54],
  [42, 74],
  [84, 48]
];
const pile = n => ({
  w: 122,
  h: 84,
  draw(g) {
    for (const [i, [a, b]] of LEAN.slice(0, n).entries()) piece(g, i % 2 ? BARK : WOOD, C(a, 76, b, 24 + (i % 3) * 5, 6, 5), 0.8);
  }
});
const tongue = (x, y, w, h, bend) =>
  curve([
    [x - w * 0.5, y - h * 0.16],
    [x - w * 0.42, y - h * 0.44],
    [x - w * 0.12 + bend * 0.5, y - h * 0.72],
    [x + bend, y - h],
    [x + w * 0.24 + bend * 0.4, y - h * 0.62],
    [x + w * 0.48, y - h * 0.36],
    [x + w * 0.44, y - h * 0.1],
    [x, y]
  ]);
const flame = i => {
  const b = [-9, 7, 1][i],
    s = [1, 0.93, 1.05][i];
  return {
    w: 110,
    h: 130,
    draw(g) {
      piece(g, '#ea6f38', U(tongue(56, 122, 62, 110 * s, b), tongue(26 - b * 0.3, 120, 34, 74 / s, -b - 3), tongue(86, 120, 32, 62 * s, 5 - b * 0.7)));
      piece(g, '#f6b64a', tongue(56, 121, 50, 72 / s, -b * 0.8), 0.3);
      ink(g, '#fdeba8', tongue(55, 120, 24, 42 * s, b * 0.5));
    }
  };
};
const puffCard = {
  w: 60,
  h: 50,
  draw(g) {
    piece(g, '#d9d5cf', U(E(22, 28, 15, 13), E(38, 25, 16, 15), E(30, 34, 18, 10)));
  }
};
/** the thing before a door that says what is behind it */
const BUNDLE = {
  w: 100,
  h: 60,
  draw(g) {
    for (const [a, b, c, d, col] of [
      [10, 50, 88, 44, BARK],
      [14, 41, 90, 52, WOOD],
      [20, 33, 80, 36, BARK],
      [12, 34, 86, 29, WOOD]
    ])
      piece(g, col, C(a, b, c, d, 5.5, 5), 0.7);
    piece(g, '#D8574F', C(50, 26, 51, 54, 3.4), 0.5);
  }
};
const BELLBOX = {
  w: 110,
  h: 128,
  draw(g) {
    piece(g, '#5d8f52', C(48, 92, 40, 60, 5, 4));
    // the bell, its mouth to us and a little up
    piece(
      g,
      '#8f86d8',
      curve([
        [36, 64],
        [34, 40],
        [48, 14],
        [70, 4],
        [88, 10],
        [98, 28],
        [96, 50],
        [80, 64],
        [56, 70]
      ])
    );
    piece(g, '#b3abf0', U(E(76, 18, 13, 11), E(89, 34, 12, 13), E(78, 51, 14, 12), E(62, 42, 13, 15), E(62, 26, 12, 13)), 0.6);
    ink(g, '#5b4f9e', E(75, 34, 13, 15));
    piece(g, '#f6d98a', E(75, 35, 5, 6), 0.4);
    piece(g, '#b9824f', P([[16, 90], [92, 88], [95, 122], [13, 123]]));
    piece(g, '#d9a468', P([[10, 84], [98, 82], [99, 93], [10, 95]]), 0.6);
    ink(g, '#E6B748', E(53, 108, 9, 8));
    piece(g, '#6b5140', C(94, 106, 106, 100, 3, 3), 0.4);
    piece(g, '#6b5140', C(105, 101, 105, 90, 3.4, 3.4), 0.4);
  }
};
const PLANK = {
  w: 300,
  h: 22,
  draw(g) {
    piece(g, '#c98f58', P([[6, 5], [294, 5], [296, 17], [4, 17]]));
    ink(g, '#a8713f', C(60, 11, 120, 11, 1, 1));
    ink(g, '#a8713f', C(180, 12, 250, 11, 1, 1));
    // (a stripe at either end: where to stand)
    ink(g, '#D8574F', U(P([[14, 5.5], [34, 5.5], [34, 16.5], [14, 16.5]]), P([[266, 5.5], [286, 5.5], [286, 16.5], [266, 16.5]])));
  }
};
const STONE = {
  w: 90,
  h: 56,
  draw(g) {
    piece(
      g,
      '#a59d95',
      curve([
        [6, 50],
        [12, 26],
        [30, 9],
        [54, 6],
        [76, 22],
        [84, 50]
      ])
    );
    piece(g, '#c2bab1', E(38, 21, 15, 7, -0.4), 0.5);
    piece(g, '#799443', E(66, 45, 15, 6, 0.1), 0.5);
  }
};
const SEESAW = {
  w: 130,
  h: 70,
  draw(g) {
    piece(g, '#a59d95', curve([[42, 66], [46, 48], [62, 38], [80, 46], [88, 66]]));
    piece(g, '#c98f58', C(8, 58, 122, 22, 6, 6), 0.8);
    piece(g, '#D8574F', C(14, 56, 26, 52.5, 6.5, 6.5), 0.4);
    piece(g, '#D8574F', C(104, 27.5, 116, 24, 6.5, 6.5), 0.4);
  }
};
/* how the gnomes hold what they have (gnometower.js `body`) */
const HOLD = {
  // a twig before his tummy, a hand round it on either side
  twig: {
    w: 160,
    h: 122,
    front: true,
    tilt: 1.36,
    hands: [
      [-19, -36],
      [21, -44]
    ],
    tool: g => {
      piece(g, WOOD, C(-60, -28, 62, -53, 5, 4));
      piece(g, BARK, C(38, -48, 52, -64, 2.6), 0.4);
    }
  },
  // two stones, apart and together
  stones: apart(1),
  strike: apart(0),
  // on the grass, his hands to the warmth
  sit: {
    w: 130,
    h: 122,
    sit: 15,
    front: true,
    hands: [
      [-35, -45],
      [35, -45]
    ]
  }
};
function apart(k) {
  const x = 11 + 19 * k,
    stone = (g, s) => piece(g, s < 0 ? '#8f8a86' : '#aaa39b', E(s * (x - 3), -50 - 2 * k, 10, 8, s * 0.4), 0.6);
  return {
    w: 130,
    h: 122,
    front: true,
    hands: [
      [-x - 7, -44],
      [x + 7, -44]
    ],
    tool: g => {
      stone(g, -1);
      stone(g, 1);
    }
  };
}

/* ---------------- what the sparks draw ---------------- */
/** n places along the lines (each a list of points), evenly: x from -1 to 1, y up. A line of one point is a dot: an eye */
function along(lines, n) {
  const dots = lines.filter(q => q.length === 1).map(q => q[0]);
  n -= dots.length;
  const legs = lines.flatMap(q => q.slice(1).map((p, i) => [q[i], p, Math.hypot(p[0] - q[i][0], p[1] - q[i][1])])),
    all = legs.reduce((s, q) => s + q[2], 0);
  const on = Array.from({ length: n }, (_, i) => {
    let d = ((i + 0.5) / n) * all;
    for (const [a, b, l] of legs) {
      if (d <= l) return [lerp(a[0], b[0], d / l), lerp(a[1], b[1], d / l)];
      d -= l;
    }
    return legs.at(-1)[1];
  });
  return [...on, ...dots];
}
const round = (fn, n = 40) => Array.from({ length: n + 1 }, (_, i) => fn((i / n) * TAU));
const SHAPES = {
  star: [round(a => [0, 0].map((_, j) => (j ? Math.cos(a) : Math.sin(a)) * (Math.round((a / TAU) * 10) % 2 ? 0.44 : 1)), 10)],
  heart: [round(a => [Math.sin(a) ** 3 * 0.95, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15 + 0.1])],
  fish: [
    round(a => [0.28 + 0.66 * Math.cos(a), 0.5 * Math.sin(a)]),
    [
      [-0.36, 0.04],
      [-0.95, 0.5],
      [-0.8, 0],
      [-0.95, -0.5],
      [-0.36, -0.04]
    ],
    [[0.6, 0.14]]
  ],
  moon: [
    Array.from({ length: 25 }, (_, i) => 0.62 + (i / 24) * (TAU - 1.24)).map(a => [0.15 + 0.95 * Math.cos(a), 0.95 * Math.sin(a)]),
    Array.from({ length: 19 }, (_, i) => 1.02 + (i / 18) * (TAU - 2.04)).map(a => [0.55 + 0.72 * Math.cos(a), 0.66 * Math.sin(a)])
  ],
  gnome: [
    [
      [-0.72, -0.05],
      [-0.35, 0.5],
      [0.2, 1.2],
      [0.42, 0.5],
      [0.72, -0.05],
      [-0.72, -0.05],
      [-0.6, -0.55],
      [0, -1],
      [0.6, -0.55],
      [0.72, -0.05]
    ],
    [[-0.23, -0.34]],
    [[0.23, -0.34]]
  ],
  unicorn: [
    [
      [-0.85, -0.95],
      [-0.85, -0.2],
      [-0.62, 0.32],
      [-0.3, 0.52],
      [-0.28, 0.85],
      [-0.06, 0.56]
    ],
    [
      [0.0, 0.62],
      [0.4, 1.35],
      [0.28, 0.5]
    ],
    [
      [0.34, 0.42],
      [0.95, -0.02],
      [0.95, -0.32],
      [0.7, -0.44],
      [0.1, -0.22],
      [0.02, -0.95]
    ],
    [[0.24, 0.12]]
  ]
};

/* ---------------- the moves of the dance ---------------- */
// k: how far through it, 0 to 1; n: how mad, 1 to 3. What it gives: `tilt` from the feet, `lift`, `over` (turns about the middle),
// `turn` (turns on the spot), `arms` up, `flap` (beats of the arms), `leg` (on one leg)
const frac = k => k - Math.floor(k),
  STILL = { tilt: 0, lift: 0, over: 0, turn: 0 },
  MOVES = {
    spin: (k, n) => ({ turn: ease(k) * n, arms: true, lift: 0.05 * arc(frac(k * 2 * n)) }),
    head: (k, n) => {
      const u = ease(k / 0.22) * (1 - ease((k - 0.78) / 0.22));
      return { over: 0.5 * u + 0.014 * n * Math.sin(k * TAU * 2 * n) * u, lift: n > 1 ? 0.07 * n * u * arc(frac(k * 2 * n)) : 0 };
    },
    shake: (k, n) => ({ tilt: (0.17 + 0.05 * n) * Math.sin(k * TAU * (2 + n)) }),
    jump: (k, n) => ({ lift: (0.2 + 0.14 * n) * arc(frac(k * 2)), arms: true }),
    flap: (k, n) => ({ flap: k * (2 + n), lift: 0.06 * n * arc(frac(k * (2 + n))) }),
    leg: (k, n) => ({ leg: true, arms: true, tilt: 0.3 * Math.sin(k * TAU * n), lift: 0.17 * arc(frac(k * 2 * n)) }),
    rear: (k, n) => {
      const u = ease(k / 0.25) * (1 - ease((k - 0.75) / 0.25));
      return { tilt: 0.42 * u + 0.05 * Math.sin(k * TAU * 3) * u, back: true, arms: k > 0.12 && k < 0.88, lift: n > 1 ? 0.06 * n * u * arc(frac(k * 3)) : 0 };
    },
    roll: (k, n) => ({ over: ease(k) * n })
  },
  WHOSE = ['head', 'spin', 'shake', 'jump']; // (red, yellow, blue, pink)

/** `crew`: the gnomes (gnometower.js), `mid`: the middle of their yard; `sister()` and `pal()` who came along (`pal`: the unicorn or
 *  the egg), each null when not there; `done()`: they are free again */
export function gnomePlay(S, { crew, mid, ground, sister, pal, done }) {
  const { root, sfx, girl } = S,
    [ox, oz] = S.at([0, 0]),
    near = (x, z) => [mid[0] + x, mid[1] + z],
    her = () => [girl.x - ox, girl.z - oz],
    stoop = (i, d, side = 0) => {
      const q = crew.door(i);
      return [q.x + q.out[0] * d + q.out[1] * side, q.z + q.out[1] * d - q.out[0] * side];
    },
    dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  /** a card of ours in the yard; nobody walks into it */
  const card = (D, h, stands) => {
    const m = (stands ? standCard : partCard)(D, h);
    m.visible = false;
    m.userData.live = m.userData.walkIn = true;
    root.add(m);
    return m;
  };
  const turn = m => {
    const [cx, cz] = S.camAt();
    m.rotation.y = Math.atan2(cx - ox - m.position.x, cz - oz - m.position.z) * 0.85;
  };

  /* ---------------- who joins in ---------------- */
  // Each gnome of the moment: where he is, where he goes (`to`) and what he does when he is there. And the guests, her sister and the
  // unicorn or the egg, the same; she herself goes where the finger says
  const blocks = GNOMES.map(() => S.solid({ x: mid[0], z: mid[1], r: 0 }));
  let gnomes = [],
    guests = [],
    now = null, // the scene that is on
    t = 0;
  function gnome(i) {
    let a = gnomes.find(q => q.i === i);
    if (a) return a;
    const f = crew.take(i);
    if (!f) return null;
    const [x, z] = stoop(i, 0.06);
    a = { i, f, x, z, lift: 0, tilt: 0, side: 0, cheer: false, to: null, then: null, wait: 0, steps: 0 };
    gnomes.push(a);
    return a;
  }
  const guest = f => {
    if (!f) return null;
    let a = guests.find(q => q.guest === f);
    if (!a) guests.push((a = { guest: f, x: f.x - ox, z: f.z - oz, to: null, then: null, wait: 0, lift: 0 }));
    return a;
  };
  const go = (a, to, then = null, { wait = 0, v = 1.35 } = {}) => a && Object.assign(a, { to, then, wait, v });
  /** one step on his way, round what lies in the middle (`round`: [x, z, r]) */
  function walk(a, dt, round) {
    a.moves = false;
    if (!a.to) return;
    if (a.wait > 0) return void (a.wait -= dt);
    const d = dist([a.x, a.z], a.to);
    if (d < 0.03) {
      [a.x, a.z] = a.to;
      a.to = null;
      const then = a.then;
      a.then = null;
      then?.();
      return;
    }
    const st = Math.min(d, a.v * dt);
    let x = a.x + ((a.to[0] - a.x) / d) * st,
      z = a.z + ((a.to[1] - a.z) / d) * st;
    if (round && dist(a.to, round) > round[2]) {
      const q = Math.hypot(x - round[0], z - round[1]);
      if (q < round[2]) {
        // (along its edge, the short way)
        const ax = (x - round[0]) / q,
          az = (z - round[1]) / q,
          s = Math.sign(ax * (a.to[1] - z) - az * (a.to[0] - x)) || 1;
        x = round[0] + ax * round[2] - az * s * st;
        z = round[1] + az * round[2] + ax * s * st;
      }
    }
    a.dx = x - a.x;
    a.dz = z - a.z;
    [a.x, a.z] = [x, z];
    a.moves = true;
  }
  function show(dt) {
    for (const a of gnomes) {
      a.steps += a.moves ? dt * 10 : 0;
      a.f.tilt = a.moves ? (Math.floor(a.steps / Math.PI) % 2 ? 0.09 : -0.09) : a.tilt;
      a.f.cheer = a.cheer && !a.moves;
      if (a.moves) a.side = a.f.turn = 0;
      // (small in his doorway, as ever)
      const out = clamp(dist([a.x, a.z], stoop(a.i, 0.06)) / 0.45);
      crew.put(a.f, a.x + (a.side || 0), ground(a.x, a.z) + a.lift + (a.moves ? 0.045 * Math.abs(Math.sin(a.steps)) : 0), a.z, a.wait > 0 && out < 0.05 ? 0.01 : 0.55 + 0.45 * out);
      // (she walks round who stands or sits there)
      blocks[a.i].move(a.x, a.z, !a.moves && !a.to && dist(her(), [a.x, a.z]) > 0.4 ? 0.12 : 0);
    }
    for (const a of guests) {
      const f = a.guest;
      f.x = ox + a.x;
      f.z = oz + a.z;
      f.y = S.heightAt(f.x, f.z) ?? f.y;
      f.lift = a.lift;
      f.walking = a.moves && f !== S.eggCard();
      if (a.moves) {
        f.poseName = null;
        if (Math.abs(a.dx) > Math.abs(a.dz) * 0.6 || !f.kid) {
          f.view = 'side';
          if (Math.abs(a.dx) > 1e-4) f.face = Math.sign(a.dx);
        } else f.view = a.dz > 0 ? 'front' : 'back';
        if (f === S.eggCard() && !(f.hop > 0)) f.hopV = 1.9;
      }
    }
  }
  /** which doors stand open: somebody on his way out or in */
  const open = i => gnomes.some(a => a.i === i && !(a.wait > 0) && a.moves && dist([a.x, a.z], stoop(i, 0.06)) < 0.5);

  /* ---------------- the campfire ---------------- */
  const FIRE = near(0.3, -0.62),
    by = (x, z) => [FIRE[0] + x, FIRE[1] + z],
    // where each gnome lays his twig, and where he sits: the big ones behind it, so that nobody hides anybody
    LAY = [by(0.3, -0.24), by(-0.2, -0.26), by(-0.38, -0.02), by(0.42, 0.04)],
    SEAT = [by(0.42, -0.72), by(-0.38, -0.78), by(-1.02, -0.34), by(0.98, -0.28)],
    // (theirs on this side of it: she and who came along on the side she comes from, so that no two cross)
    HERS = d => by(0.72 * d, 0.42),
    SISTERS = d => by(-0.7 * d, 0.46),
    PALS = d => by(1.42 * d, 0.14);
  const piles = [1, 2, 3, 4].map(n => card(pile(n), 0.3, true)),
    flames = [0, 1, 2].map(i => card(flame(i), 0.57)),
    smoke = [0, 1, 2].map(() => card(puffCard, 0.13)),
    thrown = card(twig, 0.085),
    glow = S.lamp(13, '#ff9450', 5, 1.1),
    block = S.solid({ x: FIRE[0], z: FIRE[1], r: 0 }),
    sparks = Array.from({ length: 46 }, (_, i) => {
      const m = new THREE.Mesh(S.starGeo, new THREE.MeshBasicMaterial({ color: SPARK[i % 4], side: THREE.DoubleSide }));
      m.visible = false;
      m.userData.live = m.userData.walkIn = true;
      root.add(m);
      return m;
    });
  for (const m of flames) {
    // (it is light itself: dusk does not dull it)
    m.material.emissive.set('#ffffff');
    m.material.emissiveMap = m.material.map;
    m.material.emissiveIntensity = 0.42;
    m.castShadow = false;
  }
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.5), new THREE.MeshBasicMaterial({ visible: false }));
  hearth.position.set(FIRE[0], ground(...FIRE) + 0.36, FIRE[1]);
  hearth.visible = false;
  hearth.userData.live = hearth.userData.walkIn = hearth.userData.tapWhenVisible = true;
  root.add(hearth);
  S.tap(hearth, () => fire.feed(), 'kampvuur');

  let laid = 0, // twigs on the pile
    heat = 0, // how high it burns: 0 out, 1 as it burns by itself, more after a twig
    want = 0,
    dusk = 0,
    smokeT = 9,
    throwT = 9,
    from = [0, 0, 0],
    fed = 0,
    draws = null, // what the sparks draw now: { spots, t }
    next = false;
  const names = Object.keys(SHAPES);
  const fire = {
    at: FIRE,
    round: [FIRE[0], FIRE[1], 0.34],
    start() {
      laid = fed = 0;
      heat = want = 0;
      fire.ph = 'twigs';
      block.move(...FIRE, 0.2);
      for (const [n, i] of [2, 3, 1, 0].entries()) {
        const a = gnome(i);
        if (!a) continue;
        crew.pose(a.f, 'twig', HOLD.twig);
        a.cheer = false;
        go(
          a,
          LAY[i],
          () => {
            laid++;
            sfx.click();
            sfx.thud(0.3);
            // (the big one stays: he has the stones)
            if (i) {
              crew.pose(a.f, null);
              go(a, SEAT[i]);
            } else crew.pose(a.f, 'stones', HOLD.stones);
          },
          { wait: n * 0.42 }
        );
      }
      const d = Math.sign(her()[0] - FIRE[0]) || 1;
      go(guest(sister()), SISTERS(d), null, { wait: 0.3 });
      go(guest(pal()), PALS(d), null, { wait: 0.9 });
      S.walkThen(...S.at(HERS(d)), () => {}, 0.6);
    },
    step(dt) {
      const seated = fire.ph === 'burn';
      dusk = Math.min(1, dusk + dt / 3);
      if (fire.ph === 'twigs' && laid === 4 && gnomes.every(a => !a.i || !a.to)) {
        fire.ph = 'light';
        fire.t = 0;
      } else if (fire.ph === 'light') {
        // two strikes and a puff of smoke; everybody bends over it; two more, and there it is
        const q = (fire.t += dt),
          hit = [0.45, 0.85, 2.3, 2.65],
          big = gnomes.find(a => !a.i),
          strikes = hit.some(h => q > h - 0.02 && q < h + 0.14);
        crew.pose(big.f, strikes ? 'strike' : 'stones', strikes ? HOLD.strike : HOLD.stones);
        for (const h of hit)
          if (q >= h && q - dt < h) {
            sfx.tick();
            sfx.click();
            S.confetti(ox + FIRE[0], ground(...FIRE) + 0.3, oz + FIRE[1], SPARK, 4, S.starGeo, 0.9);
          }
        if (q >= 0.95 && q - dt < 0.95) {
          smokeT = 0;
          sfx.puff();
        }
        const bend = ease((q - 1.3) / 0.35) * (1 - ease((q - 2.6) / 0.15));
        for (const a of gnomes) if (a.i) a.tilt = 0.2 * bend * Math.sign(FIRE[0] - a.x);
        if (q >= 2.75) {
          fire.ph = 'lit';
          fire.t = 0;
          want = 1;
          heat = 1.7;
          sfx.whoosh();
          sfx.cheer();
          crew.pose(big.f, null);
          for (const a of gnomes) a.cheer = true;
          S.confetti(ox + FIRE[0], ground(...FIRE) + 0.5, oz + FIRE[1], SPARK, 14, S.starGeo, 2);
        }
      } else if (fire.ph === 'lit') {
        fire.t += dt;
        for (const a of gnomes) a.lift = 0.1 * Math.abs(Math.sin(fire.t * 7 + a.i)) * (1 - ease((fire.t - 0.9) / 0.2));
        if (fire.t > 1.15) {
          fire.ph = 'burn';
          fire.t = 0;
          hearth.visible = true;
          const big = gnomes.find(a => !a.i);
          for (const a of gnomes) a.cheer = false;
          go(big, SEAT[0]);
          sfx.tune('G3:2 C4 E4 G4:2 E4 C4 D4:2 G3:2', 'guitar', 0.42, 0.5);
        }
      }
      // they sit down once they are at their place, and sway together
      if (seated)
        for (const a of gnomes) {
          if (a.to) continue;
          const up = a.cheerT > 0;
          a.cheerT = Math.max(0, (a.cheerT || 0) - dt);
          a.cheer = up;
          crew.pose(a.f, up ? null : 'sit', HOLD.sit);
          a.lift = up ? 0.06 * Math.abs(Math.sin(a.cheerT * 9)) : 0;
          a.tilt = up ? 0 : 0.055 * Math.sin(t * 1.9);
        }
      const z = guests.find(a => a.guest.kid);
      if (z && !z.to) sit(z.guest);
      const p = guests.find(a => !a.guest.kid);
      if (p && !p.to) p.guest.face = Math.sign(FIRE[0] - p.x) || 1;
      // (she too, when she stands at the fire and is not on her way)
      const d = dist(her(), FIRE);
      if (!girl.walking && !S.playing() && d < 1.15 && !girl.poseName && fire.ph !== 'twigs') sit(girl);
      if (girl.poseName === 'sit') girl.face = Math.sign(ox + FIRE[0] - girl.x) || 1;
      // the thrown twig on its way
      if (throwT < 0.45) {
        throwT += dt;
        const k = clamp(throwT / 0.45),
          y = ground(...FIRE) + 0.15;
        thrown.visible = k < 1;
        thrown.position.set(lerp(from[0], FIRE[0], k), lerp(from[1], y, k) + 0.4 * arc(k), lerp(from[2], FIRE[1] + 0.05, k));
        turn(thrown);
        thrown.rotation.z = k * 5;
        if (k >= 1) flare();
      }
      if (next && (!draws || draws.t > 1.7) && throwT >= 0.45) throwOne();
    },
    /** another twig: whoever's turn it is throws it. While something still hangs in the air it only flares up, and the next comes after */
    feed() {
      if (now !== fire || fire.ph !== 'burn') return;
      heat = Math.max(heat, 1.45);
      sfx.rustle(0.7);
      if (throwT < 0.45 || (draws && draws.t < 1.7)) next = true;
      else throwOne();
    },
    end() {
      want = 0;
      next = false;
      hearth.visible = false;
      block.move(...FIRE, 0);
      smokeT = 0;
      sfx.sigh();
      if (girl.poseName === 'sit') girl.poseName = null;
    }
  };
  function sit(f) {
    f.poseName = 'sit';
    f.view = 'side';
    f.face = Math.sign(ox + FIRE[0] - f.x) || 1;
  }
  function throwOne() {
    next = false;
    const who = [3, 2, 'zus', 1, 'zij', 0][fed % 6],
      a = typeof who === 'number' ? gnomes.find(q => q.i === who) : who === 'zus' ? guests.find(q => q.guest.kid) : null,
      [x, z] = a ? [a.x, a.z] : her();
    if (a?.f) a.cheerT = 0.5;
    from = [x, ground(x, z) + 0.3, z];
    throwT = 0;
    sfx.swish?.();
  }
  /** it lands: up go the sparks, and they draw something */
  function flare() {
    const name = names[fed++ % names.length],
      spots = along(SHAPES[name], sparks.length);
    heat = 2.1;
    sfx.whoosh();
    [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => sfx.note(f), 260 + i * 110));
    draws = { name, spots, t: 0, oh: false };
  }
  /** the fire itself, also while it dies down after the scene */
  function burn(dt) {
    if (want === 0 && heat < 0.02 && dusk <= 0 && !laid) return;
    heat += (want - heat) * Math.min(1, dt * (heat > want ? 0.9 : 3));
    if (now !== fire) dusk = Math.max(0, dusk - dt / 1.8);
    if (dusk > 0) S.twilight(ease(dusk), 'fire');
    const y = ground(...FIRE),
      beat = Math.floor(t * 7);
    piles.forEach((m, n) => {
      m.visible = laid === n + 1;
      m.position.set(FIRE[0], y, FIRE[1]);
      m.scale.setScalar(now === fire ? 1 : Math.max(0.01, clamp(dusk * 1.6)));
      turn(m);
    });
    flames.forEach((m, n) => {
      m.visible = heat > 0.04 && beat % 3 === n;
      m.position.set(FIRE[0], y + 0.03, FIRE[1] + 0.03);
      m.scale.set(0.55 + 0.45 * Math.min(1.3, heat), Math.max(0.05, 0.3 + 0.7 * heat) * Math.min(1, heat * 3), 1);
      turn(m);
    });
    // (a little towards us, so that it falls on the faces of who sits on this side too)
    glow.position.set(FIRE[0], y + 0.75, FIRE[1] + 0.72);
    glow.intensity = heat * (2.1 + 0.35 * Math.sin(beat * 2.4) + 0.2 * Math.sin(beat * 5.1)) * (0.35 + 0.65 * dusk);
    smokeT += dt;
    smoke.forEach((m, n) => {
      const k = (smokeT - n * 0.22) / 1.3;
      m.visible = k > 0 && k < 1;
      if (!m.visible) return;
      m.position.set(FIRE[0] + 0.07 * Math.sin(k * 5 + n * 2), y + 0.22 + 0.75 * k, FIRE[1] + 0.06);
      m.scale.setScalar(0.5 + 0.8 * ease(k * 2) - 0.9 * ease((k - 0.6) / 0.4));
      turn(m);
    });
    if (draws) {
      draws.t += dt;
      const [cx, cz] = S.camAt(),
        yaw = Math.atan2(cx - ox - FIRE[0], cz - oz - FIRE[1]) * 0.85;
      let left = false;
      sparks.forEach((m, i) => {
        const [sx, sy] = draws.spots[i],
          k = clamp((draws.t - (i % 9) * 0.035) / 0.95),
          off = clamp((draws.t - 2.4 - (i % 7) * 0.06) / 0.8),
          u = ease(k),
          x = sx * 0.56 * u + 0.09 * Math.sin(k * 9 + i) * (1 - u) + 0.12 * off * Math.sin(i * 3),
          h = lerp(0.3, 1.46 + sy * 0.5, u) + 0.35 * off;
        m.visible = k > 0 && off < 1;
        if (!m.visible) return;
        left = true;
        m.position.set(FIRE[0] + x * Math.cos(yaw), y + h, FIRE[1] + 0.1 - x * Math.sin(yaw));
        m.rotation.set(0, yaw, Math.floor(t * 6 + i) * 0.5);
        m.scale.setScalar(0.5 * (1 - 0.95 * off) * (0.85 + 0.3 * ((beat + i) % 3 === 0)));
      });
      if (draws.t > 0.95 && !draws.oh) {
        draws.oh = true;
        // ("ooh!")
        for (const a of gnomes) if (now === fire) a.cheerT = 0.7 + 0.08 * a.i;
        sfx.giggle();
        const p = pal();
        if (p && now === fire) p.hopV = 2.2;
      }
      if (draws.t > 1.5 && !left) draws = null;
    }
    if (now !== fire && dusk <= 0 && heat < 0.03) {
      laid = 0;
      heat = 0;
      for (const m of [...piles, ...flames, ...smoke, thrown]) m.visible = false;
      glow.intensity = 0;
    }
  }

  /* ---------------- the dance ---------------- */
  const FLOOR = near(0.1, -0.5),
    on = (x, z) => [FLOOR[0] + x, FLOOR[1] + z],
    // the gnomes behind, in the order of their doors; before them she and the others, her unicorn on the side she comes from
    ROW = [on(0.36, -0.42), on(-0.36, -0.42), on(-1.04, -0.3), on(1.04, -0.3)],
    FRONT = d => [on(-0.74 * d, 0.36), on(0, 0.44), on(0.84 * d, 0.36)],
    BEAT = 0.48,
    TUNE = 'G4 B4 D5 B4 C5 E5 D5:2 A4 C5 B4 G4 A4 D4 G4:2',
    ALONE = [1, 3, 0, 2]; // (who shows something by himself, when nobody is tapped for a while)
  let beat = 0,
    song = null,
    turnOf = null, // whose move it is: { who, move, n, from, len }
    wants = [],
    last = null, // who was tapped last, and how often in a row
    times = 0,
    dizzy = 0, // until which beat they sit
    rest = 0,
    alone = 0,
    mine = false; // she dances: her card is ours
  const pads = [0, 1, 2, 3, 'zus', 'zij', 'pal'].map(who => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.62, 0.2), new THREE.MeshBasicMaterial({ visible: false }));
    m.visible = false;
    m.userData.live = m.userData.walkIn = m.userData.tapWhenVisible = m.userData.mobileTarget = true;
    root.add(m);
    S.tap(m, () => now?.poke?.(who));
    return { who, m };
  });
  /** what a finger finds of `who`: a good deal more than he is, a little before him */
  const padAt = ({ m }, x, y, z) => {
    const [cx, cz] = S.camAt(),
      far = Math.hypot(cx - ox - x, cz - oz - z);
    m.position.set(x + ((cx - ox - x) / far) * 0.14, y + 0.3, z + ((cz - oz - z) / far) * 0.14);
  };
  /** her card, or another's, turned about its own middle */
  const about = (f, p) => {
    f.pivot = p * f.g.scale.y;
    f.mesh.position.y = -p;
  };
  const upright = f => {
    about(f, 0);
    f.lift = f.lean = 0;
    f.poseName = null;
  };
  /** `who` as he stands in the dance now: { a } a gnome or a guest, { f } the figure */
  const dancer = who => {
    if (typeof who === 'number') {
      const a = gnomes.find(q => q.i === who);
      return a && !a.to ? { a } : null;
    }
    if (who === 'zij') return !girl.walking && !S.playing() && dist(her(), FLOOR) < 2.3 ? { f: girl } : null;
    const a = guests.find(q => !!q.guest.kid === (who === 'zus'));
    return a && !a.to ? { a, f: a.guest } : null;
  };
  const moveOf = who => (typeof who === 'number' ? WHOSE[who] : who === 'zus' ? 'flap' : who === 'zij' ? 'leg' : pal() === S.eggCard() ? 'roll' : 'rear');
  /** the figure takes the move on */
  function strike({ a, f }, m, sits) {
    const over = m.over * TAU;
    if (!f) {
      const h = GNOMES[a.i].size / 2;
      a.tilt = m.tilt + over;
      a.lift = m.lift + h * (1 - Math.cos(over));
      a.side = h * Math.sin(over);
      a.cheer = !sits && (m.arms || (m.flap != null && frac(m.flap) < 0.5));
      a.f.turn = m.turn;
      crew.pose(a.f, sits ? 'sit' : null, HOLD.sit);
      return;
    }
    const q = Math.floor(frac(m.turn) * 4 + 0.5) % 4;
    about(f, over ? f.H / 2 : 0);
    if (f.kid) {
      // (hopping on one leg and flapping are drawn from the side)
      f.view = sits || m.leg || m.flap != null || q % 2 ? 'side' : q ? 'back' : 'front';
      if (q % 2) f.face = 2 - q;
      f.poseName = sits ? 'sit' : m.leg ? 'hink' : m.flap != null ? 'vlap' + [0, 1, 2, 1][Math.floor(frac(m.flap) * 4)] : m.arms ? 'up' : null;
    } else if (q) f.face = q > 1 ? -1 : 1;
    f.lean = over + m.tilt * (m.back && !f.kid ? f.face : 1);
    if (a) {
      a.lift = m.lift;
      a.lean = f.lean;
    } else f.lift = m.lift;
  }
  const dance = {
    at: FLOOR,
    start() {
      const d = Math.sign(her()[0] - FLOOR[0]) || 1,
        [z, h, p] = FRONT(d);
      dance.ph = 'gather';
      beat = dizzy = rest = alone = times = 0;
      turnOf = last = null;
      wants = [];
      for (const [n, i] of [1, 0, 2, 3].entries()) go(gnome(i), ROW[i], null, { wait: n * 0.3 });
      go(guest(sister()), z, null, { wait: 0.1 });
      S.walkThen(...S.at(h), () => {}, 0.6);
      go(guest(pal()), p, null, { wait: 0.6 });
      song = sfx.tune(TUNE, 'accordion', BEAT, 0.8);
    },
    step(dt) {
      const was = Math.floor(beat);
      beat += dt / BEAT;
      const n = Math.floor(beat);
      if (n !== was) {
        if (n % 16 === 0) song = sfx.tune(TUNE, 'accordion', BEAT, 0.8);
        sfx.thud(n % 2 ? 0.12 : 0.3);
        if (dance.ph === 'gather' && t > 1 && [...gnomes, ...guests].every(a => !a.to)) {
          dance.ph = 'dance';
          rest = 9;
        }
        if (dance.ph === 'dance' && !turnOf && beat > dizzy) {
          let q = wants.shift();
          if (!q && ++rest > 5) q = { who: ALONE[alone++ % 4], n: 1 };
          if (q && dancer(q.who)) {
            rest = 0;
            turnOf = { ...q, move: moveOf(q.who), from: n, len: q.n > 2 ? 3 : 2 };
            sfx.squeak();
          }
        }
      }
      const c = turnOf,
        k = c ? (beat - c.from) / c.len : 0;
      if (c && k >= 2) {
        turnOf = null;
        if (c.n > 2) {
          // (all of them dizzy: down on the grass, and laughing)
          dizzy = beat + 4;
          last = null;
          sfx.thud(0.8);
          sfx.giggle();
        }
      } else if (c && k >= 1 && !c.all) {
        c.all = true;
        ({ jump: sfx.hop, head: sfx.whoosh, rear: sfx.neigh, spin: sfx.whoosh }[c.move] || sfx.boing)();
      }
      for (const { who, m } of pads) {
        const d = dancer(who),
          i = typeof who === 'number' ? who : 4 + 'zus,zij,pal'.split(',').indexOf(who);
        m.visible = !!d && dance.ph === 'dance';
        if (!d) {
          if (who === 'zij' && mine) {
            mine = false;
            upright(girl);
          }
          continue;
        }
        if (who === 'zij') mine = true;
        const own = c && c.who === who,
          sits = beat < dizzy,
          does = c && beat >= dizzy && (own ? k < 1 || k < 2 : k >= 1 && k < 2),
          // (one after the other, a tiny bit: it runs through them like a wave)
          kk = own && k < 1 ? k : clamp(frac(k) * 1.2 - (i % 4) * 0.055),
          sway = { ...STILL, tilt: 0.075 * Math.sin(beat * Math.PI + (i % 2) * 0.5), lift: 0.03 * Math.abs(Math.sin(beat * Math.PI)) };
        strike(d, does ? { ...STILL, ...MOVES[c.move](kk, c.n) } : sits ? { ...sway, lift: 0, tilt: 0.05 * Math.sin(beat * 5 + i) } : sway, sits);
        const [x, z] = d.a ? [d.a.x, d.a.z] : her();
        padAt({ m }, x, ground(x, z), z);
      }
    },
    /** a tap on somebody: it is his turn */
    poke(who) {
      if (now !== dance || !dancer(who)) return;
      const d = dancer(who),
        [x, z] = d.a ? [d.a.x, d.a.z] : her();
      times = last === who ? Math.min(3, times + 1) : 1;
      last = who;
      S.confetti(ox + x, ground(x, z) + 0.62, oz + z, SPARK, 5, S.starGeo, 0.9);
      sfx.pop();
      const has = wants.find(q => q.who === who);
      if (has) has.n = times;
      else if (wants.length < 3) wants.push({ who, n: times });
    },
    feed: () => dance.poke(ALONE[alone++ % 4]),
    end() {
      song?.stop(0.7);
      song = null;
      turnOf = null;
      for (const q of pads) q.m.visible = false;
      if (mine) upright(girl);
      mine = false;
    }
  };

  /* ---------------- the plank over the stone ---------------- */
  const HIGH = 0.17, // the stone: so high is the plank's middle
    MIDST = near(0.15, -0.05),
    pt = (x, z) => [MIDST[0] + x, MIDST[1] + z],
    MINE = pt(-0.56, 0.02), // her end
    THEIRS = pt(0.56, 0.02),
    RUN = pt(1.05, 0), // from where he jumps on
    PILE = pt(1.62, -0.12), // where they come down on each other
    STAND = [pt(0.16, -0.84), pt(-0.5, -0.84), pt(-1.14, -0.72), pt(0.78, -0.78)],
    UP = [1.4, 1.08, 0.8, 0.52], // how high she goes for each of them
    PULL = 5.6; // (they come down as fast as paper does)
  const plank = card(PLANK, 0.095),
    stone = card(STONE, HIGH + 0.02, true);
  let tip = 1, // the plank: 1 her end down, -1 the other
    tipTo = 1,
    here = 0, // how far it stands there
    act = null, // { who, a, ph, t }: whose jump it is, and how far he is
    heap = [], // the gnomes on each other
    wishes = null,
    stands = false, // she stands on her end: her card is ours
    ask = 0;
  const endY = side => ground(...MIDST) + HIGH * (1 - side * tip) + 0.075, // (side 1: hers)
    flightOf = h => 2 * Math.sqrt((2 * h) / PULL),
    /** how high the feet of the n-th on the pile are */
    level = n => heap.slice(0, n).reduce((s, a) => s + (GNOMES[a.i].size * SHOULDER) / TALL, 0),
    /** the pile sways: how far to the side, at a height */
    sways = h => (0.03 + 0.012 * heap.length) * Math.sin(t * 2.1) * h * h,
    turned = (f, over) => {
      about(f, over ? f.H / 2 : 0);
      f.lean = over;
    },
    leapTo = (a, from, to, k, h) => {
      a.x = lerp(from[0], to[0], k);
      a.z = lerp(from[2], to[2], k);
      a.lift = lerp(from[1], to[1], k) + h * arc(k) - ground(a.x, a.z);
    };
  /** she is held only while she is in the air */
  const flight = { touch: () => true, lets: o => pads.some(q => q.m === o), step() {} };
  const seesaw = {
    at: MIDST,
    round: [MIDST[0], MIDST[1], 0.8],
    start() {
      seesaw.ph = 'gather';
      heap = [];
      act = wishes = null;
      tip = tipTo = 1;
      ask = 0;
      for (const [n, i] of [0, 1, 3, 2].entries()) go(gnome(i), STAND[i], null, { wait: n * 0.25 });
      go(guest(sister()), pt(-1.16, 0.2), null, { wait: 0.4 });
      go(guest(pal()), pt(-1.8, -0.12), null, { wait: 0.8 });
      S.walkThen(...S.at(MINE), () => {}, 0.1);
      sfx.thud(0.6);
    },
    /** a tap on somebody: he jumps. While somebody else is busy he comes after */
    poke(who) {
      if (now !== seesaw || who === 'zij') return;
      if (seesaw.ph !== 'ready' || act) return void (wishes = who);
      const a = typeof who === 'number' ? gnomes.find(q => q.i === who) : dancer(who)?.a;
      if (!a) return;
      if (heap.includes(a)) {
        // (up there he only laughs, and it sways)
        sfx.giggle();
        a.cheerT = 0.8;
        return;
      }
      if (!stands) S.walkThen(...S.at(MINE), () => {}, 0.1);
      ask = 0;
      sfx.pop();
      act = { who, a, ph: 'run', t: 0, back: [a.x, a.z] };
      if (a.guest) a.guest.poseName = null;
      go(a, RUN, null, { v: 2 });
    },
    feed: () => seesaw.poke(seesaw.next()),
    /** who has not been yet: the smallest first; with all of them up, her unicorn */
    next: () => [3, 2, 1, 0].find(i => !heap.some(a => a.i === i)) ?? (dancer('pal') ? 'pal' : 'zus'),
    step(dt) {
      if (seesaw.ph.startsWith('gather') && [...gnomes, ...guests].every(a => !a.to)) {
        // (the first time the smallest shows how it goes)
        ask = seesaw.ph === 'gather' ? 9 : 0;
        seesaw.ph = 'ready';
      }
      // she on her end
      const on = !girl.walking && (S.playing() === flight || (!S.playing() && dist(her(), MINE) < 0.24));
      if (on && S.playing() !== flight) {
        const q = Math.min(1, dt * 10);
        girl.x += (ox + MINE[0] - girl.x) * q;
        girl.z += (oz + MINE[1] - girl.z) * q;
        girl.view = 'front';
        girl.lift = endY(1) - ground(...MINE);
        girl.poseName = null;
      } else if (stands && !on) upright(girl);
      stands = on;
      tip += clamp(dt * 16) * (tipTo - tip);
      if (seesaw.ph === 'ready' && !act) {
        if (wishes != null) {
          const w = wishes;
          wishes = null;
          seesaw.poke(w);
        } else if (stands && (ask += dt) > 9 && !heap.length) seesaw.feed();
        // (whose turn it could be hops and waves)
        else if (stands && ask % 3.2 < dt) {
          const w = seesaw.next(),
            a = typeof w === 'number' ? gnomes.find(q => q.i === w) : dancer(w)?.a;
          if (a?.f) a.cheerT = 0.7;
          else if (a) a.guest.hopV = 2;
        }
      }
      if (act) seesaw.jump(dt);
      // everybody else stands and looks; on the pile each stands on the one below
      for (const a of gnomes) {
        if (a.to || (act && act.a === a && act.ph !== 'run') || seesaw.ph === 'tumble') continue;
        const n = heap.indexOf(a);
        a.cheerT = Math.max(0, (a.cheerT || 0) - dt);
        a.cheer = a.cheerT > 0 || n >= 0;
        a.f.under = n >= 0 && (n < heap.length - 1 || !!(act && act.ph === 'top'));
        crew.pose(a.f, null);
        if (n < 0) {
          a.lift = 0.07 * Math.abs(Math.sin(a.cheerT * 9));
          a.tilt = 0;
          a.side = 0;
          continue;
        }
        const h = level(n);
        [a.x, a.z] = [PILE[0], PILE[1] + 0.024 * n];
        a.lift = h;
        a.side = sways(h);
        a.tilt = -0.09 * Math.sin(t * 2.1) * (0.4 + h) + (a.cheerT > 0 ? 0.08 * Math.sin(t * 22) : 0);
      }
      for (const q of pads) {
        const d = q.who === 'zij' ? null : typeof q.who === 'number' ? { a: gnomes.find(a => a.i === q.who) } : dancer(q.who);
        q.m.visible = !!d?.a && seesaw.ph === 'ready' && !(act && act.a === d.a);
        if (q.m.visible) padAt(q, d.a.x, ground(d.a.x, d.a.z) + d.a.lift, d.a.z);
      }
    },
    jump(dt) {
      const q = act,
        a = q.a,
        f = a.guest,
        was = q.t;
      q.t += dt;
      const past = s => q.t >= s && was < s,
        phase = ph => {
          q.ph = ph;
          q.t = 0;
        },
        ends = [THEIRS[0], endY(-1), THEIRS[1]],
        arms = up => {
          if (!f) a.cheer = up;
          else if (f.kid) {
            f.view = 'front';
            f.poseName = up ? 'up' : null;
          }
        };
      if (q.ph === 'run') {
        if (a.to) return;
        if (!stands) {
          // (she has walked off: nobody to throw)
          sfx.giggle();
          act = null;
          go(a, q.back);
          return;
        }
        phase('leap');
        S.play(flight);
        girl.lift = endY(1) - ground(...MINE);
        sfx.hop();
        q.last = heap.length === 4;
        q.high = q.last ? 0.75 : typeof q.who === 'number' ? UP[q.who] : q.who === 'zus' ? 0.95 : pal() === S.eggCard() ? 0.4 : 1.2;
        q.turns = q.last ? 2 : q.high > 1.3 ? 2 : q.high > 0.7 ? 1 : 0;
      } else if (q.ph === 'leap') {
        const k = clamp(q.t / 0.5);
        arms(true);
        if (f && !f.kid) f.face = -1;
        leapTo(a, [RUN[0], ground(...RUN), RUN[1]], ends, k, 0.5);
        if (k < 1) return;
        phase('fly');
        tipTo = -1;
        sfx.thud(q.high);
        sfx.boing();
        sfx.whoosh();
        q.y0 = endY(1);
        // (all the way up: on to the head of the one on top)
        q.goal = q.last ? [PILE[0], ground(...PILE) + level(4), PILE[1] + 0.12] : [MINE[0], endY(1), MINE[1]];
        q.secs = q.last ? 1.5 : flightOf(q.high);
      } else if (q.ph === 'fly') {
        const k = clamp(q.t / q.secs);
        arms(false);
        leapTo(a, ends, ends, 1, 0);
        const x = lerp(MINE[0], q.goal[0] + (q.last ? sways(level(4)) : 0), k),
          z = lerp(MINE[1], q.goal[2], k);
        girl.x = ox + x;
        girl.z = oz + z;
        girl.lift = lerp(q.y0, q.goal[1], k) + q.high * arc(k) - ground(x, z);
        girl.view = 'front';
        girl.poseName = 'up';
        turned(girl, -TAU * q.turns * ease((k - 0.12) / 0.76));
        if (past(q.secs * 0.45)) sfx.giggle();
        if (k < 1) return;
        turned(girl, 0);
        if (q.last) {
          phase('top');
          sfx.cheer();
          S.confetti(girl.x, ground(...PILE) + level(4) + 0.4, girl.z, SPARK, 22, S.starGeo, 2);
          return;
        }
        phase('toss');
        tipTo = 1;
        sfx.thud(0.7);
        sfx.boing();
        q.from = ends;
      } else if (q.ph === 'toss') {
        // she is down again, and up goes he
        girl.poseName = null;
        girl.lift = endY(1) - ground(...MINE);
        const k = clamp(q.t / 0.85),
          to = f ? [RUN[0], ground(...RUN), RUN[1]] : [PILE[0] + sways(level(heap.length)), ground(...PILE) + level(heap.length), PILE[1] + 0.024 * heap.length];
        arms(true);
        leapTo(a, q.from, to, k, f ? 0.6 : 0.75);
        if (!f) {
          // (head over heels, about his middle)
          const h = GNOMES[a.i].size / 2,
            over = -TAU * ease((k - 0.1) / 0.75);
          a.tilt = over;
          a.lift += h * (1 - Math.cos(over));
          a.side = h * Math.sin(over);
        }
        if (past(0.3)) S.stopPlay();
        if (k < 1) return;
        a.lift = a.side = a.tilt = 0;
        act = null;
        sfx.pop();
        if (f) {
          if (f.kid) f.poseName = null;
          go(a, q.back);
          return;
        }
        heap.push(a);
        a.cheerT = 0.9;
        if (heap.length === 4) sfx.chime();
      } else if (q.ph === 'top') {
        // on the very top, all arms in the air; who threw her hops off
        const h = level(4),
          k = clamp(q.t / 0.5);
        girl.x = ox + PILE[0] + sways(h);
        girl.lift = h;
        girl.lean = -0.1 * Math.sin(t * 2.1);
        if (!a.to && !q.off) leapTo(a, ends, [RUN[0], ground(...RUN), RUN[1]], k, 0.3);
        if (k >= 1 && !q.off) {
          q.off = true;
          a.lift = 0;
          go(a, q.back);
        }
        if (past(1.1)) sfx.squeak();
        if (q.t < 1.9) return;
        phase('fall');
        seesaw.ph = 'tumble';
        tipTo = 1;
        sfx.whoosh();
        q.from = [girl.x - ox, ground(...PILE) + h, PILE[1] + 0.12];
        q.each = heap.map((b, n) => ({ b, from: [b.x + b.side, ground(b.x, b.z) + b.lift, b.z], to: [pt(0.95, 0.3), pt(1.45, 0.46), pt(1.98, 0.3), pt(2.3, -0.1)][n] }));
      } else if (q.ph === 'fall') {
        const k = clamp(q.t / 1.05);
        for (const { b, from, to } of q.each) {
          leapTo(b, from, [to[0], ground(...to), to[1]], k, 0.55);
          const h = GNOMES[b.i].size / 2,
            over = k < 1 ? -TAU * ease(k / 0.9) : 0;
          b.f.under = false;
          b.tilt = over;
          b.lift += h * (1 - Math.cos(over));
          b.side = h * Math.sin(over);
          b.cheer = k < 1;
          // (down on their bottoms, and laughing)
          crew.pose(b.f, k < 1 ? null : 'sit', HOLD.sit);
          if (k >= 1) b.tilt = 0.07 * Math.sin(t * 9 + b.i);
        }
        if (q.t < 1.2) {
          const u = clamp(q.t / 1.2),
            x = lerp(q.from[0], MINE[0], u),
            z = lerp(q.from[2], MINE[1], u);
          girl.x = ox + x;
          girl.z = oz + z;
          girl.lift = lerp(q.from[1], endY(1), u) + 0.5 * arc(u) - ground(x, z);
          girl.poseName = 'up';
          turned(girl, TAU * ease((u - 0.1) / 0.8));
        }
        if (past(1.05)) {
          sfx.thud(1);
          sfx.giggle();
        }
        if (past(1.2)) {
          turned(girl, 0);
          sfx.boing();
          S.stopPlay();
        }
        if (q.t < 2.9) return;
        for (const b of gnomes) {
          crew.pose(b.f, null);
          Object.assign(b, { tilt: 0, lift: 0, side: 0, cheer: false });
          go(b, STAND[b.i], null, { wait: 0.18 * (3 - b.i) });
        }
        heap = [];
        act = null;
        ask = 0;
        seesaw.ph = 'gather2';
      }
    },
    end() {
      if (S.playing() === flight) S.stopPlay();
      if (stands) upright(girl);
      stands = false;
      act = wishes = null;
      heap = [];
      for (const q of pads) q.m.visible = false;
    }
  };
  /** the plank itself, also while it goes away again */
  function lay(dt) {
    here = clamp(here + (now === seesaw ? dt : -dt) / 0.45);
    const y = ground(...MIDST),
      u = Math.max(0.02, ease(here) + 0.12 * arc(here));
    plank.visible = stone.visible = here > 0.02;
    stone.position.set(MIDST[0], y, MIDST[1] - 0.02);
    plank.position.set(MIDST[0], y + (HIGH - 0.02) * u, MIDST[1]);
    plank.rotation.z = Math.asin((HIGH * tip) / 0.6);
    for (const m of [plank, stone]) m.scale.setScalar(u);
  }

  /* ---------------- the doors ---------------- */
  // by gnome: what is behind his door, and what stands before it to say so
  const HOUSES = {
    0: { scene: seesaw, D: SEESAW, h: 0.26 },
    1: { scene: dance, D: BELLBOX, h: 0.42 }, 2: { scene: fire, D: BUNDLE, h: 0.22 } };
  for (const [i, q] of Object.entries(HOUSES)) {
    q.m = card(q.D, q.h, true);
    const [x, z] = stoop(+i, 0.24, +i ? 0.46 : -0.5);
    q.m.position.set(x, ground(x, z), z);
    q.m.userData.tapWhenVisible = true;
    q.k = 0;
    S.tap(q.m, () => knock(+i));
  }
  let shown = false;
  function knock(i) {
    sfx.knock();
    crew.rattle(i);
    const q = HOUSES[i];
    if (!q) return void sfx.giggle();
    if (now === q.scene) return void q.scene.feed?.();
    if (S.playing()) return;
    if (now) {
      now.end();
      for (const a of gnomes) {
        Object.assign(a, { tilt: 0, lift: 0, side: 0, cheer: false, cheerT: 0 });
        a.f.turn = 0;
        a.f.under = false;
        crew.pose(a.f, null);
      }
      for (const a of guests) {
        a.lift = a.lean = 0;
        upright(a.guest);
      }
    }
    now = q.scene;
    t = 0;
    sfx.door(true);
    now.start();
  }
  function stop() {
    if (!now) return;
    now.end();
    now = null;
    for (const a of gnomes) crew.send(a.f);
    gnomes = [];
    for (const b of blocks) b.move(...mid, 0);
    for (const a of guests) {
      upright(a.guest);
      a.guest.walking = false;
    }
    guests = [];
    done();
  }
  function step(dt) {
    t += dt;
    for (const q of Object.values(HOUSES)) {
      q.k = clamp(q.k + (shown ? dt : -dt) / 0.4);
      q.m.visible = q.k > 0.02;
      q.m.scale.setScalar(Math.max(0.02, ease(q.k) + 0.18 * arc(q.k)));
      // (the box plays: it bounces along)
      if (now === dance && q.scene === dance) q.m.scale.y *= 1 + 0.09 * Math.abs(Math.sin(beat * Math.PI));
      turn(q.m);
    }
    if (now) {
      for (const a of [...gnomes, ...guests]) walk(a, dt, now.round);
      now.step(dt);
      show(dt);
      // (gone off to the edge of the yard: they pack up)
      if (dist(her(), now.at) > 2.3 && t > 4) stop();
    }
    burn(dt);
    lay(dt);
  }
  return {
    step,
    toys: new Set([flight]),
    knock,
    open,
    stop,
    /** the things before the doors: only while she is small */
    show(on) {
      shown = on;
    },
    on: () => !!now,
    /** her sister as the game wants her: the stage sets her upright every frame (paper.js `stepSister`), and then asks here */
    holdSister(z) {
      const a = now && guests.find(q => q.guest === z);
      if (!a || a.moves) return;
      z.lean = a.lean || 0;
      z.lift = a.lift;
    },
    state: () => ({
      scene: now && Object.keys(HOUSES).find(i => HOUSES[i].scene === now),
      ph: now && now.ph,
      heat,
      laid,
      fed,
      draws: draws && draws.name,
      beat,
      move: turnOf && { who: turnOf.who, move: turnOf.move, n: turnOf.n, all: !!turnOf.all },
      dizzy: beat < dizzy,
      act: act && { who: act.who, ph: act.ph },
      pile: heap.map(a => a.i),
      stands,
      pads: pads.filter(q => q.m.visible).map(q => [q.who, ox + q.m.position.x, q.m.position.y, oz + q.m.position.z]),
      drawT: draws ? draws.t : 0,
      fire: S.at(FIRE),
      hearth: [ox + FIRE[0], ground(...FIRE) + 0.3, oz + FIRE[1]]
    })
  };
}
