// What the gnomes do with whoever is as small as they are (gnomesize.js; docs/islands/bos.md, the bluebells): behind each of
// the four doors is another thing to do, and all four gnomes join in every time. She is never held: a tap on the grass walks her
// off in the middle of it, and they carry on until she is out of the yard or knocks at another door.
//   blue   the campfire: a twig from each, dusk, the big one strikes his stones, and they sit round it. A tap on the
//          fire throws another twig on, and its sparks draw something in the air, each time something else
// Set coordinates, unless it says world.
import { THREE } from './kit.js';
import { partCard, standCard } from './cardfield.js';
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
    a = { i, f, x, z, lift: 0, tilt: 0, cheer: false, to: null, then: null, wait: 0, steps: 0 };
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
      // (small in his doorway, as ever)
      const out = clamp(dist([a.x, a.z], stoop(a.i, 0.06)) / 0.45);
      crew.put(a.f, a.x, ground(a.x, a.z) + a.lift + (a.moves ? 0.045 * Math.abs(Math.sin(a.steps)) : 0), a.z, a.wait > 0 && out < 0.05 ? 0.01 : 0.55 + 0.45 * out);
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

  /* ---------------- the doors ---------------- */
  // by gnome: what is behind his door, and what stands before it to say so
  const HOUSES = { 2: { scene: fire, D: BUNDLE, h: 0.22 } };
  for (const [i, q] of Object.entries(HOUSES)) {
    q.m = card(q.D, q.h, true);
    const [x, z] = stoop(+i, 0.24, 0.46);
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
    if (now) now.end();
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
    for (const a of guests) {
      a.guest.poseName = null;
      a.guest.lift = a.guest.lean = 0;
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
      turn(q.m);
    }
    if (now) {
      for (const a of [...gnomes, ...guests]) walk(a, dt, now.round);
      now.step(dt);
      show(dt);
      // (gone off to the edge of the yard: they pack up)
      if (dist(her(), FIRE) > 2.1 && t > 4) stop();
    }
    burn(dt);
  }
  return {
    step,
    knock,
    open,
    stop,
    /** the things before the doors: only while she is small */
    show(on) {
      shown = on;
    },
    on: () => !!now,
    state: () => ({
      scene: now && Object.keys(HOUSES).find(i => HOUSES[i].scene === now),
      ph: now && now.ph,
      heat,
      laid,
      fed,
      draws: draws && draws.name,
      drawT: draws ? draws.t : 0,
      fire: S.at(FIRE),
      hearth: [ox + FIRE[0], ground(...FIRE) + 0.3, oz + FIRE[1]]
    })
  };
}
