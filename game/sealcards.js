// The lagoon's seals (see docs/STYLE.md): long and smooth, the thickest at the chest, with a small head that runs on into the
// neck. One body for the rock, the water and the air: it is drawn along a spine of six bits of a fixed length, so it bends
// and never stretches, and it can be turned about its own length (`roll`), which shows its pale belly. No water on the card:
// the bay is a sheet of paper, and what is under it does not show.
// Every drawing faces right and has the middle of the body at MID (in the water and in the air) or its belly on the line
// GROUND (on the rock). The sheet is seals.html, with the movements as strips; sealmoves.js says which drawing comes when.
import { E, S, C, U, piece, ink, line, eye } from './cut.js';

export const W = 250,
  H = 196,
  MID = [128, 98],
  GROUND = 176;
const RAD = Math.PI / 180,
  BIT = 25; // (one of the six bits of the spine)

/** who they are. `size` is the card's height in steps; `k` how thick the body is, `head` how big the head */
export const COATS = {
  // the big one: slate, with a scatter of darker spots
  a: { c: '#8b94a3', c2: '#6c7586', pale: '#d5d3cc', spot: '#6f7889', k: 1, head: 1, size: 1.46, spots: 9 },
  // the middle one: warm silver, a few large spots
  b: { c: '#a59c94', c2: '#857b74', pale: '#e6dccb', spot: '#867c75', k: 0.97, head: 1.02, size: 1.34, spots: 6 },
  // the young one: dark, no spots yet, a rounder head
  c: { c: '#6e7684', c2: '#555c6a', pale: '#bdbfc0', spot: null, k: 1.04, head: 1.16, size: 1.06, spots: 0 }
};
const DARK = '#33262E',
  MOUTH = '#a8505c';

/* ---------------- the poses ----------------
   a      the way each bit of the spine points, tail to neck, in degrees (0 forward, 90 straight up)
   head   the way the head points
   roll   turned about its own length: 0 belly down, 90 belly to us, 180 on its back, 270 its back to us
   fin    the near front flipper, against the body: 0 pointing back along it, 90 straight out from the belly
   far    the far one; tail: how the hind flippers point against the body's end; fan: how far they are spread
   dry    lying on the ground: put down until the lowest part of the belly touches it */
const P = {
  // on the rock
  lie: { a: [24, 17, 4, 2, 14, 24], head: 4, fin: 28, tail: -38, fan: 8, dry: true },
  alert: { a: [24, 17, 4, 8, 42, 62], head: 8, fin: 36, tail: -38, fan: 9, dry: true },
  curl0: { a: [-46, -22, -2, 10, 38, 58], head: 14, fin: 30, tail: -22, fan: 12, dry: true },
  curl1: { a: [-54, -28, -2, 12, 42, 62], head: 18, fin: 30, tail: -34, fan: 34, dry: true },
  sleep: { a: [24, 17, 3, -5, -13, -14], head: -4, fin: 14, tail: -38, fan: 6, eyes: 'shut', dry: true },
  itch0: { a: [18, 14, 4, 2, 10, 20], head: -2, roll: 52, fin: 58, far: 8, tail: -30, fan: 10, dry: true },
  itch1: { a: [18, 14, 4, 2, 12, 24], head: 6, roll: 52, fin: 92, far: 8, tail: -32, fan: 18, eyes: 'shut', dry: true },
  bark: { a: [24, 17, 4, 12, 50, 66], head: 34, fin: 44, tail: -38, fan: 14, mouth: 1, dry: true },
  hump: { a: [42, 58, 18, -46, -38, 4], head: 6, fin: 40, tail: -56, fan: 7, dry: true },
  heave: { a: [12, 14, 26, 34, 34, 28], head: 14, fin: 66, tail: -26, fan: 7, dry: true },
  flop: { a: [16, 10, -8, -8, 6, 20], head: 0, fin: 60, tail: -28, fan: 12, dry: true },
  // in the water
  swim0: { a: [-13, -9, -3, 4, 20, 36], head: 3, fin: 22, tail: 12, fan: 10 },
  swim1: { a: [-1, -8, -7, 2, 21, 37], head: 3, fin: 34, tail: 20, fan: 16 },
  swim2: { a: [13, 5, -2, 2, 20, 36], head: 3, fin: 26, tail: -12, fan: 10 },
  swim3: { a: [2, 7, 5, 5, 19, 35], head: 3, fin: 14, tail: -20, fan: 16 },
  peek: { a: [80, 84, 88, 88, 80, 64], head: 6, fin: 20, tail: 0, fan: 10 },
  roll1: { a: [-6, -6, -2, 2, 6, 10], head: 4, roll: 48, fin: 40, far: 80, tail: 8, fan: 16 },
  roll2: { a: [-2, -4, -2, 0, 4, 6], head: 4, roll: 95, fin: 62, far: 62, tail: 0, fan: 26 },
  roll3: { a: [4, 2, 0, 0, 0, 4], head: 2, roll: 140, fin: 70, far: 40, tail: 0, fan: 20 },
  back0: { a: [10, 4, 0, -2, 4, 14], head: 14, roll: 180, fin: 40, far: 58, tail: 14, fan: 22, eyes: 'shut' },
  back1: { a: [12, 5, 0, -2, 5, 16], head: 18, roll: 180, fin: 66, far: 84, tail: 24, fan: 34, eyes: 'shut' },
  roll5: { a: [4, 2, 0, 0, 0, 4], head: 2, roll: 225, fin: 30, far: 40, tail: 0, fan: 20 },
  roll6: { a: [-2, -4, -2, 0, 4, 6], head: 4, roll: 270, fin: 30, far: 30, tail: 0, fan: 26 },
  roll7: { a: [-6, -6, -2, 2, 6, 10], head: 4, roll: 318, fin: 26, far: 30, tail: 8, fan: 14 },
  // through the air, and down
  glide: { a: [0, 0, 0, 0, 0, 0], head: 0, fin: 8, tail: 0, fan: 8 },
  launch: { a: [-14, -8, 0, 5, 9, 10], head: 8, fin: 10, tail: -14, fan: 8 },
  arch: { a: [36, 24, 9, -8, -22, -32], head: -30, fin: 26, tail: 6, fan: 12 },
  arch1: { a: [22, 20, 10, -8, -24, -36], head: -36, fin: 44, tail: -26, fan: 30 },
  tuck: { a: [96, 62, 20, -20, -60, -92], head: -112, fin: 50, tail: 30, fan: 14 },
  // (flat out, all four flippers wide: the little one's belly flop)
  flat0: { a: [26, 14, 2, 2, 10, 24], head: 12, fin: 78, far: 100, tail: 12, fan: 34 },
  flat1: { a: [30, 16, 2, 2, 14, 30], head: 20, fin: 104, far: 128, tail: 4, fan: 44, mouth: 1 },
  // face to face (drawn apart, below)
  face0: { face: 'water' },
  face1: { face: 'water', eyes: 'shut' },
  face2: { face: 'water', tilt: 13 },
  front: { face: 'rock' },
  front1: { face: 'rock', eyes: 'shut' }
};
export const NAMES = Object.keys(P);
/** the number of the drawing called `name` */
export const F = Object.fromEntries(NAMES.map((n, i) => [n, i]));

/* ---------------- the body along its spine ---------------- */
// how thick it is, from the tail's root (0) to the middle of the skull (1)
const THICK = [
  [0, 7.5],
  [0.12, 11.5],
  [0.28, 18.5],
  [0.46, 25],
  [0.62, 27],
  [0.76, 23.5],
  [0.88, 18.5],
  [1, 16]
];
const thick = (u, k) => {
  let i = 1;
  while (i < THICK.length - 1 && THICK[i][0] < u) i++;
  const [u0, r0] = THICK[i - 1],
    [u1, r1] = THICK[i],
    q = Math.max(0, Math.min(1, (u - u0) / (u1 - u0))),
    s = q * q * (3 - 2 * q);
  return (r0 + (r1 - r0) * (q * 0.6 + s * 0.4)) * k;
};
/** the spine as a row of [x, y, way (radians, up is plus), thickness, u], put where the pose belongs */
function spine(p, coat) {
  const N = 48,
    pts = [];
  // (the way it points goes over smoothly from bit to bit, so the back is one curve)
  const way = u => {
    const f = u * 6 - 0.5,
      i = Math.round(f),
      q = f - i + 0.5,
      a = j => p.a[Math.max(0, Math.min(5, j))];
    return (a(i - 1) * 0.5 * (1 - q) ** 2 + a(i) * (0.5 + q - q * q) + a(i + 1) * 0.5 * q * q) * RAD;
  };
  let x = 0,
    y = 0;
  for (let i = 0; i <= N; i++) {
    const u = i / N,
      w = way(u);
    pts.push([x, y, w, thick(u, coat.k), u]);
    x += (Math.cos(w) * BIT * 6) / N;
    y -= (Math.sin(w) * BIT * 6) / N;
  }
  const m = pts[Math.round(N * 0.52)],
    dx = MID[0] - m[0] - 6,
    dy = p.dry ? GROUND - Math.max(...pts.map(q => q[1] + q[3])) : MID[1] - m[1];
  for (const q of pts) {
    q[0] += dx;
    q[1] += dy;
  }
  return pts;
}
/** where a bit of the body is in a drawing: `u` along it, 0 the tail to 1 the head */
export function pointOf(name, u, coat = COATS.a) {
  if (P[name].face) return [...MID];
  const s = spine(P[name], coat),
    q = s[Math.round(u * (s.length - 1))];
  return [q[0], q[1]];
}

const leaf = (x, y, way, len, wide) => {
  // a flipper: narrow where it leaves the body, broad and rounded at its end
  const c = Math.cos(way),
    s = -Math.sin(way),
    at = (l, w) => [x + c * l - s * w, y + s * l + c * w];
  return S([
    at(-4, -wide * 0.34),
    at(len * 0.4, -wide * 0.52),
    at(len * 0.88, -wide * 0.56),
    at(len * 1.05, -wide * 0.1),
    at(len * 0.98, wide * 0.42),
    at(len * 0.5, wide * 0.52),
    at(-4, wide * 0.36)
  ]);
};
function within(g, shape, fn) {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  fn();
  g.restore();
}

function drawBody(g, p, coat) {
  const { c, c2, pale, spot } = coat,
    s = spine(p, coat),
    at = u => s[Math.round(Math.max(0, Math.min(1, u)) * (s.length - 1))],
    roll = (p.roll || 0) * RAD,
    /** a place on the skin: `u` along the body, `th` round it from the middle of the belly (degrees, plus is our side).
     *  Gives [x, y, how much it faces us] */
    skin = (u, th, r = 1) => {
      const [x, y, w, t] = at(u),
        a = th * RAD + roll,
        d = Math.cos(a) * t * r;
      return [x + Math.sin(w) * d, y + Math.cos(w) * d, Math.sin(a)];
    };
  // the hind flippers, two of them, spread like a fan
  const [tx, ty, tw] = s[0],
    back = tw + Math.PI + (p.tail || 0) * RAD;
  piece(g, c2, leaf(tx, ty, back + (p.fan + 6) * RAD, 34, 15), 0.7);
  // the front flippers: where they leave the body, and which way (0 back along it)
  const flip = (side, ang) => {
    const [x, y, f] = skin(0.7, side * 48),
      [, , w] = at(0.7),
      // which way is out from the body on the card: down for a seal on its belly, up for one on its back
      out = Math.cos(side * 48 * RAD + roll) >= 0 ? 1 : -1;
    let to = w + Math.PI + out * ang * RAD;
    // (on the rock its end rests on the ground, pointing back, or it is held up)
    if (p.dry && out > 0 && ang < 90 && (side < 0 || roll < 0.5))
      to = Math.PI + (side < 0 ? 0.12 : 0) + Math.asin(Math.min(0.9, Math.max(0.05, (GROUND - 9 - y) / 38)));
    return { f, shape: leaf(x, y, to, 37, 17) };
  };
  const near = flip(1, p.fin ?? 25),
    far = flip(-1, p.far ?? (p.fin ?? 25) + 14);
  for (const q of [near, far]) if (q.f <= 0) piece(g, c2, q.shape, 0.7);
  // the body, its neck and its head: one piece
  const hd = p.head * RAD,
    [hx, hy] = s[s.length - 1],
    hk = coat.head,
    head = (x, y) => {
      // (a place on the head: x towards the nose, y down)
      const cs = Math.cos(hd),
        sn = -Math.sin(hd);
      return [hx + (cs * x - sn * y) * hk, hy + (sn * x + cs * y) * hk];
    },
    up = Math.cos(roll) >= 0 ? 1 : -1, // (on its back its head is upside down too)
    trunk = U(...s.map(([x, y, , t]) => E(x, y, t, t))),
    skull = U(
      E(...head(2, -1 * up), 17.5 * hk, 16 * hk, -hd),
      // (the snout is no ball stuck on: a short blunt wedge)
      C(...head(7, 2.5 * up), ...head(18, 4 * up), 12.5 * hk, 8.2 * hk)
    ),
    body = U(trunk, skull);
  if (p.mouth) {
    piece(g, c2, C(...head(4, 9 * up), ...head(17, 19 * up), 8 * hk, 5 * hk), 0.4);
    ink(g, MOUTH, C(...head(6, 7 * up), ...head(16, 14.5 * up), 6 * hk, 3.6 * hk));
  }
  piece(g, leafCol(c), leaf(tx, ty, back - (p.fan - 2) * RAD, 36, 16), 0.7);
  piece(g, c, body);
  within(g, body, () => {
    // the belly, a sheet of pale paper round its underside: as much of it as is turned to us
    const band = [],
      other = [];
    for (let i = 5; i <= 48; i++) {
      const u = i / 48,
        wide = 58 * Math.min(1, (i - 4) / 8, 1 - Math.max(0, i - 38) / 22);
      let a0 = (((p.roll || 0) - wide) % 360 + 360) % 360,
        a1 = a0 + 2 * wide;
      if (a1 > 360 && a0 >= 180) {
        a0 -= 360;
        a1 -= 360;
      }
      a0 = Math.max(0, Math.min(180, a0));
      a1 = Math.max(0, Math.min(180, a1));
      const [x, y, w, t] = at(u),
        put = a => {
          const d = Math.cos(a * RAD) * t * 1.04;
          return [x + Math.sin(w) * d, y + Math.cos(w) * d];
        };
      if (a1 - a0 < 1) continue;
      band.push(put(a0));
      other.unshift(put(a1));
    }
    if (band.length > 2) piece(g, pale, S([...band, ...other]), 0.5);
    // the spots, along its back and sides
    for (let i = 0; i < coat.spots; i++) {
      const u = 0.2 + ((i * 0.618) % 1) * 0.6,
        th = 100 + ((i * 97) % 150),
        [x, y, f] = skin(u, th),
        [, , w] = at(u),
        r = 3.6 + ((i * 7) % 5) * 0.75;
      if (f > 0.25) ink(g, spot, E(x, y, r * 1.35, r * Math.max(0.45, f), -w));
    }
  });
  for (const q of [near, far]) if (q.f > 0) piece(g, c2, q.shape, 0.7);
  // the face
  const rr = roll / RAD,
    side = ((rr % 360) + 360) % 360;
  if (side < 60 || side > 300 || (side > 130 && side < 235)) {
    within(g, body, () => {
      // (the pale of its throat runs on under the chin to the snout)
      if (side < 90 || side > 300) {
        const [x, y, w, t] = at(0.9);
        ink(g, pale, C(x + Math.sin(w) * t * 0.98, y + Math.cos(w) * t * 0.98, ...head(14, 12 * up), 7, 5 * hk));
      }
      ink(g, pale, E(...head(17, 8 * up), 12 * hk, 7.4 * hk, -hd));
    });
    const e = head(7.5, -3.5 * up);
    if (p.eyes === 'shut')
      line(
        g,
        DARK,
        2.2,
        [
          [-4.6, -1],
          [-2, 1.4],
          [1.4, 1.6],
          [4.4, -0.6]
        ].map(([x, y]) => head(7.5 + x, -3 * up + y))
      );
    else eye(g, ...e, 4.5 * hk);
    for (const dy of [5.4, 9])
      line(g, c2, 1.1, [head(17, dy * up), head(8.5, (dy + 1.6 + (dy - 5) * 0.5) * up)]);
  } else if (side < 180) {
    // (its throat to us: only the pale chin)
    within(g, body, () => ink(g, pale, E(...head(10, 0), 14 * hk, 9 * hk, -hd)));
  }
  piece(g, DARK, E(...head(22.4, 0.2 * up), 4.2 * hk, 3.4 * hk, -hd), 0.3);
}
const leafCol = c => c;

/* ---------------- looking straight at you ---------------- */
function drawFace(g, p, coat) {
  const { c, c2, pale } = coat,
    k = coat.head,
    dry = p.face === 'rock',
    x = MID[0],
    y = dry ? 104 : 62; // the middle of its head
  if (dry) {
    // lying towards us: the round chest, a flipper on either side, the hips a hump behind it
    piece(g, c2, E(x, GROUND - 27, 30, 26));
    for (const s of [-1, 1]) piece(g, c2, leaf(x + s * 20, GROUND - 16, s > 0 ? -0.22 : Math.PI + 0.22, 32, 16), 0.7);
    piece(
      g,
      c,
      S([
        [x - 13 * k, y],
        [x - 25, GROUND - 34],
        [x - 30, GROUND - 8],
        [x - 14, GROUND + 1],
        [x + 14, GROUND + 1],
        [x + 30, GROUND - 8],
        [x + 25, GROUND - 34],
        [x + 13 * k, y]
      ])
    );
    piece(
      g,
      pale,
      S([
        [x - 9, y + 20],
        [x - 17, GROUND - 14],
        [x - 9, GROUND - 1],
        [x + 9, GROUND - 1],
        [x + 17, GROUND - 14],
        [x + 9, y + 20]
      ]),
      0.5
    );
  } else {
    // upright in the water: the neck widens into the shoulders, and the rest is under
    for (const s of [-1, 1])
      piece(g, c2, leaf(x + s * 20, y + 62, s > 0 ? -0.9 : Math.PI + 0.9, 34, 16), 0.7);
    piece(
      g,
      c,
      S([
        [x - 14 * k, y],
        [x - 19 * k, y + 26],
        [x - 27, y + 56],
        [x - 24, y + 96],
        [x - 8, y + 124],
        [x + 8, y + 124],
        [x + 24, y + 96],
        [x + 27, y + 56],
        [x + 19 * k, y + 26],
        [x + 14 * k, y]
      ])
    );
    piece(
      g,
      pale,
      S([
        [x - 9, y + 18],
        [x - 15, y + 44],
        [x - 14, y + 84],
        [x, y + 104],
        [x + 14, y + 84],
        [x + 15, y + 44],
        [x + 9, y + 18]
      ]),
      0.5
    );
  }
  g.save();
  g.translate(x, y + 4);
  g.rotate((p.tilt || 0) * RAD);
  g.scale(k, k);
  piece(g, c, U(E(0, -3, 18, 17), E(0, 4, 17, 13)), 0.6);
  piece(g, pale, U(E(-5.5, 7.5, 8, 6.6), E(5.5, 7.5, 8, 6.6)), 0.4);
  for (const s of [-1, 1]) {
    if (p.eyes === 'shut')
      line(g, DARK, 2.2, [
        [s * 9.5 - 3.8, -4],
        [s * 9.5 - 1.5, -2],
        [s * 9.5 + 1.5, -2],
        [s * 9.5 + 3.8, -4]
      ]);
    else eye(g, s * 9.5, -4, 4.3);
    for (const dy of [7, 10])
      line(g, c2, 1.1, [
        [s * 5, dy],
        [s * 12, dy + 0.8]
      ]);
  }
  piece(
    g,
    DARK,
    S([
      [-5, 0.5],
      [5, 0.5],
      [3.6, 4.6],
      [0, 6.4],
      [-3.6, 4.6]
    ]),
    0.3
  );
  line(g, c2, 1.3, [
    [0, 5.5],
    [0, 10]
  ]);
  g.restore();
}

/** the card of one of them ('a', 'b', 'c'), for S.figure */
export const sealCard = who => ({
  w: W,
  h: H,
  frames: NAMES.length,
  res: 1, // (as big as they come on a phone's screen: there are many drawings)
  still: true,
  size: COATS[who].size,
  does: NAMES,
  // (where a flower or a sock on its head sits, by drawing: wear.js. On its back there is no top to it)
  heads: NAMES.map(n => {
    const p = P[n],
      k = COATS[who].head;
    if (p.face) return [MID[0], (p.face === 'rock' ? 104 : 62) - 17 * k];
    if (Math.cos((p.roll || 0) * RAD) < 0) return null;
    const [x, y] = pointOf(n, 1, COATS[who]);
    return [x, y - 15 * k];
  }),
  draw: (g, f) => (P[NAMES[f]].face ? drawFace : drawBody)(g, P[NAMES[f]], COATS[who])
});
