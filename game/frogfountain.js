// The castle's fountain (docs/islands/kasteel.md, the court): the frog king on his stone lily leaf, in the lion's stone, in
// the middle of the round. Low, so that he does not hide whoever goes by behind him. Two small frogs on the rim of his pool spit a thin arc of water each.
//   a tap        both spit into his mouth, and his cheeks swell; the next one: enormous
//   the third    it comes out under his crown, which dances on top of the jet; it lands crooked, and the next tap begins again
//   left alone   with his cheeks full he swallows it after a while
import { THREE, slab, paper } from './kit.js';
import { piece, ink, line, E, S as SM, P, U } from './cut.js';
import { STONE } from './castleland.js';
import { ribbon, WATER } from './paperwater.js';
import { sheet } from './leeuw.js';

const ST = '#cdc5c4',
  ST2 = '#a69ca1',
  ST3 = '#e6dfd8',
  INK = '#5d5259',
  MOSS = '#a9b98a',
  GOLD = '#e2a94a',
  GOLD2 = '#f2c65c',
  PX = 180,
  // (the king and his crown: so many drawn points to a step, and how much smaller than drawn at 170 that is)
  KPX = 210,
  Q = 170 / KPX,
  // his leaf over the lawn, how high he is on it, and where his mouth and the top of his head are
  LEAF = 0.5,
  MOUTH = LEAF + 0.47 * Q,
  HEAD = LEAF + 0.8 * Q,
  POOL = 0.27,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  oval = (rx, rz, n = 26) =>
    Array.from({ length: n }, (_, i) => [Math.cos((i / n) * Math.PI * 2) * rx, Math.sin((i / n) * Math.PI * 2) * rz]);

/* ---------------- how they are cut (y down) ---------------- */
/** v: 0 at rest, 1 his mouth full, 2 fuller than full, 3 out it comes */
function king(g, v) {
  const puff = [0, 15, 30, 4][v];
  // haunches, belly, front feet
  for (const s of [-1, 1]) {
    piece(g, ST2, E(110 + s * 58, 124, 34, 30));
    piece(g, ST, E(110 + s * 64, 150, 32, 10));
  }
  piece(g, ST, E(110, 116, 54, 44));
  piece(g, ST3, E(110, 124, 36, 34), 0.5);
  for (const s of [-1, 1]) {
    piece(g, ST, E(110 + s * 32, 134, 11, 24, -s * 0.12));
    piece(g, ST3, U(E(110 + s * 26, 155, 8, 6), E(110 + s * 36, 157, 8, 6), E(110 + s * 46, 155, 8, 6)), 0.6);
  }
  // the eyes stand up on the head
  for (const s of [-1, 1]) piece(g, ST, E(110 + s * 36, 40, 20, 20));
  piece(g, ST, E(110, 68, 62, 35));
  for (const s of [-1, 1]) if (puff) piece(g, ST3, E(110 + s * (50 + puff * 0.35), 78, 17 + puff, 15 + puff * 0.7), 0.8);
  for (const s of [-1, 1]) {
    const x = 110 + s * 36;
    if (v === 3)
      line(g, INK, 4, [
        [x - 10, 35],
        [x + s * 5, 41],
        [x - 10 * s, 47]
      ].map(([a, b], i) => (i === 1 ? [x - s * 7, b] : [x + s * 9, b])));
    else {
      ink(g, '#f2ece1', E(x, 40, 13, v === 2 ? 14 : 11));
      ink(g, INK, E(x - s * (v === 2 ? 5 : 1), 41, v === 2 ? 5 : 6, v === 2 ? 5 : 7));
      if (!v)
        line(g, ST2, 5, [
          [x - 13, 32],
          [x, 28],
          [x + 13, 32]
        ]);
    }
    ink(g, ST2, E(110 + s * 6, 60, 2, 2));
  }
  if (v === 1 || v === 2) ink(g, INK, E(110, 78, 9 - v * 2, 6 - v));
  else
    line(
      g,
      INK,
      4,
      Array.from({ length: 13 }, (_, i) => [74 + i * 6, 74 + Math.sin((i / 12) * Math.PI) * 13])
    );
  piece(g, MOSS, E(64, 104, 13, 6, 0.6), 0.4);
}
/** one of the two on the rim, looking to the right; `left`: the other way (drawn so: a card turned round has the light wrong) */
function small(g, left) {
  if (left) {
    g.translate(100, 0);
    g.scale(-1, 1);
  }
  piece(g, ST2, E(38, 50, 24, 17, -0.3));
  piece(g, ST, E(34, 64, 24, 7));
  piece(g, ST, E(54, 42, 20, 24, 0.5));
  piece(g, ST, E(64, 60, 7, 13));
  piece(g, ST, E(66, 20, 11, 11));
  piece(g, ST, E(68, 32, 23, 15, -0.12));
  ink(g, '#f2ece1', E(69, 19, 7, 7));
  ink(g, INK, E(71, 19, 3.6, 4));
  ink(g, INK, E(89, 32, 3.5, 4));
}
function crown(g) {
  piece(
    g,
    GOLD2,
    P([
      [10, 50],
      [6, 14],
      [24, 30],
      [38, 6],
      [52, 30],
      [70, 14],
      [66, 50]
    ])
  );
  piece(
    g,
    GOLD,
    SM([
      [9, 42],
      [38, 47],
      [67, 42],
      [66, 54],
      [38, 58],
      [10, 54]
    ]),
    0.5
  );
  ink(g, '#c96f6a', E(38, 36, 5, 6));
}

export function frogFountain(S, x, y, z) {
  const { sfx } = S,
    g = new THREE.Group(),
    side = paper(STONE.side),
    cope = paper(STONE.cope),
    [wx, wz] = S.at([x, z]);
  g.position.set(x, y, z);
  S.root.add(g);
  const put = (m, px, py, pz) => {
    m.position.set(px, py, pz);
    g.add(m);
    return m;
  };
  /* the pool: a foot, a wall and its rim, the water; in it the stalk and the leaf he sits on */
  g.add(slab(oval(1.4, 0.8), 0.1, 0.1, cope, cope));
  g.add(slab(oval(1.27, 0.68), 0.3, 0.2, side, side, [oval(1.12, 0.54)]));
  g.add(slab(oval(1.34, 0.75), 0.38, 0.08, cope, cope, [oval(1.1, 0.52)]));
  g.add(slab(oval(1.13, 0.55), POOL, 0.02, paper(WATER.mid), paper(WATER.deep)));
  g.add(slab(oval(0.78, 0.36), POOL + 0.012, 0.01, paper(WATER.light), paper(WATER.light)));
  g.add(slab(oval(0.2, 0.18, 8), LEAF - 0.06, LEAF - 0.2, side, side));
  g.add(slab(oval(0.62, 0.34, 20), LEAF, 0.08, cope, side));
  const kings = [0, 1, 2, 3].map(v => {
    const m = put(
      sheet(220, 172, c => king(c, v), KPX),
      0,
      LEAF + (172 / 2 - 8) / KPX,
      0.02
    );
    m.userData.live = true;
    m.visible = !v;
    return m;
  });
  for (const s of [-1, 1]) {
    put(sheet(100, 80, c => small(c, s > 0), PX), s * 1.2, 0.38 + (80 / 2 - 7) / PX, 0.1);
  }
  const hat = put(sheet(76, 64, crown, KPX), 0, HEAD, 0.05);
  hat.userData.live = true;
  S.wall(x, z, 1.34, 0.74);

  /* ---------------- the water ---------------- */
  const arcs = [-1, 1].map(s => ({ s, r: ribbon(g, { w: 0.055, seed: 40 + s, speed: 1.5, foam: true, splash: 1.5, slivers: 4 }) })),
    jet = ribbon(g, { w: 0.2, seed: 51, speed: 2.2, slivers: 6 }),
    falls = [-1, 1].map(s => ({ s, r: ribbon(g, { w: 0.1, seed: 55 + s, speed: 1.4, foam: true, slivers: 5 }) }));
  // how full his mouth is (0, 1, 2; 3: out it comes), how long already, and how far the arcs aim at his mouth
  let full = 0,
    t = 0,
    aim = 0,
    spits = 0,
    high = 0,
    vy = 0,
    hatY = 0,
    tilt = 0,
    taps = 0,
    blown = 0;
  const FILL = 0.55,
    BLOW = 3.4,
    show = v => kings.forEach((m, i) => (m.visible = i === v));
  S.tap(g, () => {
    // (she comes up beside the pool, on her own side: before it she would hide him)
    const to = S.girl.x < wx ? -1 : 1;
    S.walkThen(wx + to * 1.8, wz + 0.75, () => S.faceTo(wx, wz), 0.3);
    if (full === 3 || spits > 0) return;
    taps++;
    t = 0;
    tilt = 0;
    spits = full === 2 ? 0.7 : 1.1;
    sfx.blub();
  });
  /** pushing straight on at the pool brings her round it, on the side she is on already: it stands in the way from the stairs to
   *  the bridge, and nobody should get stuck at it */
  const round = dt => {
    const { girl } = S,
      [px, pz] = S.pushing(),
      l = Math.hypot(px, pz);
    if (l < 0.4 || S.playing() || S.flying() || Math.abs((girl.y || 0) - y) > 0.4) return;
    const ex = (girl.x - wx) / 1.75,
      ez = (girl.z - wz) / 1.12,
      d = Math.hypot(ex, ez);
    if (d > 1.12 || d < 0.3) return;
    // (out of the oval here, and along it)
    let nx = ex / 1.75,
      nz = ez / 1.12;
    const n = Math.hypot(nx, nz);
    nx /= n;
    nz /= n;
    const into = -(px * nx + pz * nz) / l;
    if (into < 0.3) return;
    let tx = -nz,
      tz = nx;
    const way = (px * tx + pz * tz) / l;
    if (way < -0.02 || (Math.abs(way) <= 0.02 && tx * (girl.x - wx) + tz * (girl.z - wz) < 0)) [tx, tz] = [-tx, -tz];
    const st = 2.6 * into * dt;
    S.move(girl, (tx + nx * 0.25) * st, (tz + nz * 0.25) * st);
  };
  return {
    state: () => ({ full, taps, blown, crown: +hatY.toFixed(2) }),
    step({ dt }) {
      t += dt;
      if (Math.hypot(S.girl.x - wx, S.girl.z - wz) > 34) return;
      round(dt);
      const was = spits;
      spits = Math.max(0, spits - dt);
      aim += ((spits > 0 ? 1 : 0) - aim) * Math.min(1, dt * 7);
      if (was > FILL && spits <= FILL && full < 2) {
        full++;
        show(full);
        sfx.gulp();
      } else if (was > 0 && !spits && full === 2 && was !== spits && t < 0.9) {
        // (the third: no room for more)
        full = 3;
        t = 0;
        blown++;
        show(3);
        sfx.splash();
        S.confetti(wx, y + HEAD + 0.5, wz, [WATER.light, WATER.foam, WATER.mid], 14, S.circleGeo, 2.4);
      } else if (full && full < 3 && t > 11) {
        full = 0;
        show(0);
        sfx.gulp();
      }
      if (full === 3 && t > BLOW) {
        full = 0;
        show(0);
      }
      // the crown: up on the jet, dancing; when that stops it drops, and sits crooked
      const up = full === 3 && t < BLOW - 0.5;
      high += ((up ? 0.85 + Math.sin(t * 7) * 0.09 : 0) - high) * Math.min(1, dt * (up ? 6 : 9));
      if (up) {
        hatY = high;
        vy = 0;
        hat.rotation.z = Math.sin(t * 5.2) * 0.22;
      } else {
        if (hatY > 0) {
          vy -= 9 * dt;
          hatY += vy * dt;
          if (hatY <= 0) {
            hatY = 0;
            if (vy < -1.2) {
              hatY = 0.001;
              vy *= -0.3;
            }
            tilt = 0.24;
            sfx.knock();
          }
        }
        hat.rotation.z += (tilt - hat.rotation.z) * Math.min(1, dt * 9);
      }
      hat.position.set(hat.rotation.z * -0.25, HEAD + hatY + 0.06, 0.05);
      for (const { s, r } of arcs) {
        const x0 = s * 1.03,
          x1 = s * (0.72 - 0.66 * aim),
          y0 = 0.38 + 0.2,
          y1 = POOL + 0.02 + (MOUTH - POOL - 0.02) * aim,
          h = 0.26 + 0.24 * aim;
        r.step(dt, true, u => [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + 4 * h * u * (1 - u), 0.12 + 0.14 * u], 1 + aim * 0.5);
      }
      const top = HEAD + Math.max(0.05, hatY) - 0.02;
      jet.step(dt, up, u => [Math.sin(u * 5 + t * 8) * 0.012, HEAD - 0.08 + (top - HEAD + 0.08) * u, 0.03], 1);
      for (const { s, r } of falls)
        r.step(
          dt,
          up && t > 0.25,
          u => [s * (0.06 + 0.86 * Math.sqrt(u) * (0.55 + 0.45 * u)), top - 0.06 + 0.5 * u - (top + 0.42 - POOL) * u * u, 0.16 + 0.1 * u],
          1
        );
    }
  };
}
