// The boars dig up the red mushroom for the witch (potion.js has the other two things). Once she wants it, a tap on one of
// them, and beat by beat, each with its cause:
//   the mother sniffs along the grass till she smells it, and grunts: here!
//   she draws back, pushes her snout in, shoves, and up flies her head with the earth; the second time a clod of turf lands
//   on the piglet behind her. It looks, shakes it off, and comes round to help
//   its first push, and a bit of red shows. All of them look
//   they dig it free, she heaves, twice in vain, and the third time it pops out and the piglet sits down on its bottom
// It all plays in the glade's own picture: no camera of its own, and she may walk off meanwhile. If she is still there the
// mushroom is hers in the little film of the witch's things (giftFilm), else it lies there till she taps it.
// The hole, its heap and the clods stay as long as she is on the island: something was dug up here.
import { THREE, card, blob, paper } from './kit.js';
import { E, S as R, U, P, piece, ink } from './cut.js';

// (a good deal darker than the boars, or they are lost against it)
const EARTH = '#5e4634',
  LIGHT = '#7b5f49',
  DARK = '#35261e',
  TURF = '#86a850';
/** the heap of earth round the hole, four sizes: loose lumps, and torn turf with its grass still on */
const HEAP = {
  w: 220,
  h: 84,
  frames: 4,
  still: true,
  size: 0.34,
  thing: true,
  draw(g, f) {
    const k = [0.45, 0.7, 0.9, 1][f],
      X = x => 110 + (x - 110) * (0.55 + 0.45 * k),
      Y = y => 76 - (76 - y) * k,
      lump = (x, y, r, col) => piece(g, col, E(X(x), Y(y), r * (0.6 + 0.4 * k), r * 0.78 * (0.6 + 0.4 * k)), 0.5);
    piece(
      g,
      EARTH,
      R([
        [X(10), 76],
        [X(28), Y(50)],
        [X(58), Y(36)],
        [X(84), Y(46)],
        [X(118), Y(30)],
        [X(152), Y(40)],
        [X(186), Y(48)],
        [X(210), 76],
        [X(110), 78]
      ])
    );
    lump(56, 50, 12, LIGHT);
    lump(150, 54, 13, LIGHT);
    lump(108, 48, 9, '#4f3a2b');
    lump(84, 64, 8, LIGHT);
    lump(184, 62, 8, '#4f3a2b');
    if (f > 0) sod(g, X(34), Y(50), 0.75, -0.35);
    if (f > 1) sod(g, X(176), Y(46), 0.85, 0.4);
  }
};
/** a torn-off piece of turf: earth below, a comb of grass on top */
function sod(g, x, y, k, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.scale(k, k);
  piece(
    g,
    '#6f523c',
    R([
      [-19, -4],
      [18, -5],
      [20, 6],
      [9, 12],
      [4, 19],
      [-8, 15],
      [-18, 9]
    ]),
    0.5
  );
  ink(g, '#8a6a50', U(E(-7, 6, 3.4, 2.6), E(8, 4, 2.6, 2)));
  piece(
    g,
    TURF,
    P([
      [-21, 0],
      [-18, -10],
      [-12, -5],
      [-5, -13],
      [0, -5],
      [8, -11],
      [11, -4],
      [18, -8],
      [20, 0]
    ]),
    0.4
  );
  g.restore();
}
/** what flies through the air: a clod of turf, big enough to follow with your eyes */
const SOD = { w: 56, h: 50, frames: 1, size: 0.21, thing: true, draw: g => sod(g, 28, 22, 1, 0) };

// where they are is told as [to the right of the mother's own spot, towards us]
const SPOT = 0.78, // the hole
  AT_MA = 0.33,
  AT_PIG = SPOT + 0.45,
  OUT = [0.34, 0.6]; // (and where the mushroom lands, from the hole)
// when a push of the snout begins (it draws back, in it goes, a shove, and the toss), whose it is, how big the heap is after it, how much
// of the mushroom it lays bare (`up`), and where its clod lands: there, how high it goes, in how many seconds. The mother's fly over
// her back; the piglet's, small as it is, just past its bottom
const IN = 0.33,
  SHOVE = 0.5,
  TOSS = 0.83,
  DONE = 1.25;
const MA = 0,
  PIG = 1;
const PUSH = [
  { t: 3.1, who: MA, heap: 0, sod: [-0.12, 0.42, 0.95, 0.75] },
  { t: 4.6, who: MA, heap: 1, sod: 'hits' },
  { t: 9.1, who: PIG, heap: 2, sod: [SPOT + 0.95, -0.2, 0.55, 0.6], up: 0.13 },
  { t: 11.2, who: MA, heap: 2, sod: [-0.42, 0.55, 0.85, 0.75], up: 0.22 },
  { t: 11.95, who: PIG, heap: 3, sod: [SPOT + 0.8, 0.5, 0.5, 0.55], up: 0.3 }
];
const HIT = 6.1, // the clod lands on the piglet's head
  SHAKE = 7.1,
  RED = 9.1 + TOSS, // the red shows
  HEAVE = [13.4, 14.5],
  POP = 15.55 + TOSS,
  LAND = POP + 0.62,
  TAKE = LAND + 1.9;
const clamp = k => Math.max(0, Math.min(1, k)),
  ease = k => k * k * (3 - 2 * k),
  passed = (t, dt, at) => t >= at && t - dt < at;

export function mushroom(S, pigs, BIT, giftFilm) {
  const { girl, sfx } = S,
    [ma, pig, last] = pigs.figs,
    film = giftFilm(S, 'paddenstoel', { shot: { yaw: -0.36, min: 5.4, rise: 0.25, ly: 0.8 } }),
    f = S.figure('paddenstoel', BIT),
    front = S.figure('wroethoop', HEAP),
    rear = S.figure('wroethoop2', HEAP),
    sods = PUSH.map((_, i) => S.figure('zode' + (i + 1), SOD)),
    // (as big as in the film, so that it goes over into it unseen)
    BIG = 1.5;
  f.g.scale.setScalar(BIG);
  front.g.scale.setScalar(0.72);
  for (const q of [f, front, rear, ...sods]) {
    q.thing = true;
    q.g.visible = false;
    q.with = ma;
  }
  // the hole, two sheets of paper on the grass
  const hole = new THREE.Group(),
    sheet = (rx, rz, seed, col, y) => {
      const m = card(blob(0, 0, rx, rz, seed, 40, 0.09), 0.006, paper(col));
      m.rotation.x = -Math.PI / 2;
      m.position.y = y;
      m.castShadow = false;
      hole.add(m);
    };
  sheet(0.5, 0.29, 41, EARTH, 0.012);
  sheet(0.34, 0.18, 47, DARK, 0.026);
  hole.userData.live = hole.userData.walkIn = true;
  hole.visible = false;
  S.root.add(hole);
  // the crumbs that fly up with a clod, gone where they fall
  const CRUMB = card(
      [
        [-0.04, -0.01],
        [-0.015, 0.035],
        [0.03, 0.025],
        [0.04, -0.015],
        [0, -0.035]
      ],
      0.006,
      paper(EARTH)
    ).geometry,
    crumbs = Array.from({ length: 18 }, (_, i) => {
      const m = new THREE.Mesh(CRUMB, paper([EARTH, LIGHT, '#a98f6f'][i % 3], { side: THREE.DoubleSide }));
      m.castShadow = m.visible = false;
      m.userData.live = m.userData.walkIn = true;
      S.root.add(m);
      return { m, k: 2 };
    });

  let t = -1,
    dug = 0,
    lies = false, // it is out, on the grass
    gone = 0,
    home = null, // the way back of each, once it is over
    ran = false,
    right = [1, 0],
    near = [0, 1],
    from = [0, 0],
    ground = 0,
    starts = [],
    nSod = 0,
    nCrumb = 0;
  const [ox, oz] = S.at([0, 0]),
    /** a place, `r` to the right of the mother's own spot and `n` towards us, as the picture sees it */
    at = (r, n) => [from[0] + right[0] * r + near[0] * n, from[1] + right[1] * r + near[1] * n],
    put = (q, r, n, up) => {
      [q.x, q.z] = at(r, n);
      q.floatY = q.y = ground + up;
    };
  /** something thrown from the hole to (r, n), `high`, in `secs` */
  const fly = (o, r0, r, n, high, secs) => Object.assign(o, { k: 0, r0, r, n, high, secs });
  const throwUp = (who, sod) => {
    const s = who === MA ? -1 : 1;
    for (let i = 0; i < 6; i++) {
      const c = crumbs[nCrumb++ % crumbs.length];
      fly(c, SPOT + s * 0.1, SPOT + s * (0.1 + 0.16 * i), 0.12 + ((nCrumb * 5) % 7) * 0.06, 0.45 + (i % 3) * 0.16, 0.6 + (i % 2) * 0.12);
    }
    if (!sod) return;
    const q = sods[nSod++],
      [r, n, high, secs] = sod === 'hits' ? [starts[1][0] + 0.16, starts[1][1] + 0.06, 1.05, HIT - t] : sod;
    q.g.visible = true;
    q.hits = sod === 'hits';
    fly(q, SPOT + s * 0.12, r, n, high, secs);
  };
  const rest = () => {
    t = -1;
    for (const p of pigs.figs) {
      p.tilt = p.lean = 0;
      p.walking = false;
    }
    pig.with = last.with = null;
  };
  /** out of the earth and on the grass, whatever was still to come */
  const out = () => {
    lies = true;
    f.g.visible = true;
    f.lean = 0;
    put(f, SPOT + OUT[0], OUT[1], 0);
  };
  const take = () => {
    if (!lies || film.busy() || S.playing()) return;
    lies = false;
    dug++;
    // (the film's own card shows a frame later: this one goes only then, or it blinks)
    gone = 0.08;
    film.give(f.x, f.y, f.z);
  };
  f.onTap = () => {
    if (lies) S.walkThen(f.x + 0.35, f.z + 0.1, take, 0.7);
  };
  const begin = () => {
    if (!S.bits.wants('paddenstoel') || t >= 0 || lies) return;
    const a = S.camYaw();
    right = [Math.cos(a), -Math.sin(a)];
    near = [Math.sin(a), Math.cos(a)];
    from = [ma.x, ma.z];
    ground = S.heightAt(...at(SPOT, 0)) ?? ma.y ?? 0;
    starts = pigs.figs.map(p => {
      const dx = p.x - from[0],
        dz = p.z - from[1];
      return [dx * right[0] + dz * right[1], dx * near[0] + dz * near[1]];
    });
    nSod = 0;
    for (const q of [f, front, rear, ...sods]) q.g.visible = false;
    for (const q of [...sods, ...crumbs]) q.k = 2;
    hole.visible = false;
    home = null;
    // (they work close together, before and behind each other's cards)
    pig.with = last.with = ma;
    t = 0;
    // (she looks at them, also when she came walking up from the front)
    girl.face = -1;
    girl.view = 'side';
    [girl.dirX, girl.dirZ] = [-right[0], -right[1]];
    sfx.oink();
  };
  const dig = own => () => {
    if (t >= 0) {
      sfx.oink();
      return;
    }
    if (S.playing() || film.busy()) return;
    if (lies) return f.onTap();
    if (home || !S.bits.wants('paddenstoel')) {
      if (own && !home) own();
      return;
    }
    // (they hear her at once)
    sfx.boar();
    ma.hopV = 1.2;
    const a = S.camYaw(),
      r = SPOT + 1.2,
      n = 0;
    S.walkThen(
      ma.x + Math.cos(a) * r + Math.sin(a) * n,
      ma.z - Math.sin(a) * r + Math.cos(a) * n,
      begin,
      0.9
    );
  };

  /* who does what when: each gives [drawing, which way it looks, [right, near], tilt] */
  const walk = Symbol('walk');
  const along = (keys, now) => {
    let i = 0;
    while (i < keys.length - 1 && now >= keys[i + 1][0]) i++;
    const a = keys[i],
      b = keys[i + 1];
    if (!b) return [a[1], a[2], 0];
    const k = (now - a[0]) / (b[0] - a[0]);
    return [a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k, Math.sign(b[1] - a[1]) * (a[1] !== b[1] || a[2] !== b[2])];
  };
  /** the drawing of who pushes its snout in now, and how far it leans into it; null when it does not */
  const pushing = (who, now) => {
    for (const p of PUSH) {
      const u = now - p.t;
      if (p.who !== who || u < 0 || u >= DONE) continue;
      return u < IN
        ? [10, -0.05 * ease(u / IN)]
        : u < SHOVE
          ? [11, 0]
          : u < TOSS
            ? [12, 0.08 * ease((u - SHOVE) / (TOSS - SHOVE))]
            : [13, -0.03];
    }
    return null;
  };
  const heaving = now => HEAVE.findIndex(h => now >= h && now < h + 1);
  const mother = now => {
    const [r, n, dir] = along(
      [
        [0, 0, 0],
        [0.6, 0, 0],
        [0.95, 0.13, 0.01],
        [1.2, 0.13, 0.01],
        [1.55, 0.25, 0.02],
        [1.8, 0.25, 0.02],
        [2.1, AT_MA, 0.03]
      ],
      now
    );
    const p = pushing(MA, now);
    if (p) return [p[0], 1, [r + p[1], n], 0];
    const h = heaving(now);
    if (h >= 0) {
      const u = now - HEAVE[h];
      return u < 0.2 ? [11, 1, [r, n], 0] : u < 0.72 ? [12, 1, [r + 0.05, n], Math.sin(u * 40) * 0.03] : [11, 1, [r, n], 0];
    }
    if (now >= POP - TOSS && now < POP + 0.5) {
      // the last one: a long way back, and up with all she has
      const u = now - POP + TOSS;
      return u < 0.33 ? [10, 1, [r - 0.09, n], 0] : u < 0.5 ? [11, 1, [r, n], 0] : u < TOSS ? [12, 1, [r + 0.09, n], 0] : [13, 1, [r - 0.03, n], 0];
    }
    if (now < 0.6) return [0, 1, [r, n], 0];
    if (now < 2.55) return [Math.floor(now * 5) % 2 ? 9 : 8, 1, [r, n], dir ? Math.sin(now * 16) * 0.03 : 0];
    // (she looks round at what she has hit)
    if (now > HIT + 0.35 && now < SHAKE + 0.9) return [0, -1, [r, n], 0];
    return [0, 1, [r, n], 0];
  };
  const helper = now => {
    const [r0, n0] = starts[1],
      go = SHAKE + 0.7,
      [r, n, dir] = along(
        [
          [0, r0, n0],
          [go, r0, n0],
          [go + 0.25, r0 + 0.3, 0.42],
          [go + 0.95, SPOT - 0.1, 0.5],
          [go + 1.3, AT_PIG + 0.12, 0.34],
          [go + 1.5, AT_PIG, 0.05]
        ],
        now
      );
    if (dir) return [walk, now < go + 1.3 ? 1 : -1, [r, n], 0];
    if (now < HIT) return [0, 1, [r, n], 0];
    if (now < SHAKE) return [15, 1, [r, n], 0];
    if (now < go) return [now < SHAKE + 0.45 ? 4 : 0, 1, [r, n], now < SHAKE + 0.45 ? Math.sin(now * 38) * 0.13 : 0];
    const p = pushing(PIG, now);
    if (p) return [p[0], -1, [r - p[1], n], 0];
    // (the second heave it pushes along, and it is still at it when the thing gives)
    if ((now > HEAVE[1] && now < HEAVE[1] + 0.9) || (now > POP - 0.5 && now < POP))
      return [Math.floor(now * 6) % 2 ? 12 : 11, -1, [r - 0.03, n], 0];
    if (now >= POP && now < LAND + 1.0) return [14, -1, [r + 0.2 * ease(clamp((now - POP) / 0.2)), n], 0];
    return [0, -1, [now >= POP ? r + 0.2 : r, n], 0];
  };
  const watcher = now => {
    const [r0, n0] = starts[2],
      [r, n, dir] = along(
        [
          [0, r0, n0],
          [SHAKE + 1.1, r0, n0],
          [SHAKE + 1.9, -0.56, 0.16]
        ],
        now
      );
    return [dir ? walk : 0, 1, [r, n], 0];
  };
  const ROLES = [mother, helper, watcher];
  let show = [0, 0, 0];
  pigs.figs.forEach((p, i) => {
    p.onTap = dig(p.onTap);
    const act = p.act;
    p.act = tick => {
      if (t < 0 && !home) return act(tick);
      p.setFrame(show[i] === walk ? 1 + (Math.floor(tick / 2) % 2) : show[i]);
      p.tilt = p.dug || 0;
    };
  });

  const own = pigs.step;
  pigs.step = e => {
    ran = true;
    const { dt } = e;
    if (t < 0 && !home) return own.call(pigs, e);
    if (t < 0) {
      // it is over, and once she has her mushroom they trot back to their own spots
      let busy = false;
      pigs.figs.forEach((p, i) => {
        const w = home[i];
        p.dug = 0;
        show[i] = 0;
        if (film.busy() || !w.length) return (busy ||= film.busy());
        busy = true;
        const [r, n] = w[0],
          [x, z] = at(r, n),
          d = Math.hypot(x - p.x, z - p.z),
          s = Math.min(d, 1.5 * dt);
        if (d < 0.03) {
          w.shift();
          if (!w.length) p.face = 1;
          return;
        }
        const side = ((x - p.x) * right[0] + (z - p.z) * right[1]) / d;
        if (Math.abs(side) > 0.2) p.face = Math.sign(side);
        p.x += ((x - p.x) / d) * s;
        p.z += ((z - p.z) / d) * s;
        show[i] = walk;
      });
      if (!busy) {
        home = null;
        pig.with = last.with = null;
      }
      return;
    }
    pigs.figs.forEach((p, i) => {
      const [draw, face, spot, tilt] = ROLES[i](t);
      show[i] = draw;
      p.face = face;
      p.dug = tilt;
      [p.x, p.z] = at(...spot);
    });
  };

  /** what is in the air: up, over and down */
  const flying = dt => {
    for (const c of crumbs) {
      c.m.visible = c.k < 1;
      if (c.k >= 1) continue;
      c.k += dt / c.secs;
      const [x, z] = at(c.r0 + (c.r - c.r0) * c.k, c.n * c.k);
      c.m.position.set(x - ox, ground + 0.12 + 4 * c.high * c.k * (1 - c.k) - 0.1 * c.k, z - oz);
      c.m.rotation.set(0, 0, c.k * 5);
    }
    for (const q of sods) {
      if (!(q.k < 1)) continue;
      q.k = Math.min(1, q.k + dt / q.secs);
      const k = q.k,
        end = q.hits ? pig.H * 0.72 : 0;
      put(q, q.r0 + (q.r - q.r0) * k, q.n * k, 0.1 + (end - 0.1) * k + 4 * q.high * k * (1 - k));
      q.lean = (q.r < q.r0 ? 1 : -1) * k * Math.PI * 2;
      if (k < 1) continue;
      q.lean = 0;
      if (q.hits) q.g.visible = false;
      else sfx.scoop(0.4);
    }
  };

  /** her egg hopped after her, and stands between us and the hole: it goes and sits on her other side, to look on */
  const egg = dt => {
    const q = S.eggCard();
    if (!q || !q.g.visible || q.waits || girl.walking || S.playing()) return;
    const dx = q.x - from[0],
      dz = q.z - from[1],
      r = dx * right[0] + dz * right[1],
      n = dx * near[0] + dz * near[1],
      her = (girl.x - from[0]) * right[0] + (girl.z - from[1]) * right[1];
    if (r > her + 0.55 || r < -1 || her < SPOT + 0.8 || Math.abs(n) > 1.6) return;
    // (round before her feet, not through her)
    const to = r < her - 0.35 && n < 0.72 ? [r + 0.05, 0.85] : [her + 0.9, r < her + 0.2 ? 0.8 : 0.1],
      [x, z] = at(...to),
      d = Math.hypot(x - q.x, z - q.z) || 1,
      s = Math.min(d, 2.2 * dt);
    if (S.move(q, ((x - q.x) / d) * s, ((z - q.z) / d) * s) && !(q.hop > 0)) q.hopV = 2;
  };

  return {
    f,
    state: () => ({ here: f.g.visible, dug, digging: t >= 0, lies, t: +t.toFixed(2), giving: film.busy() }),
    step({ dt }) {
      flying(dt);
      if (gone > 0 && (gone -= dt) <= 0) f.g.visible = false;
      if (t < 0) {
        ran = false;
        return;
      }
      // (somebody else has the boars now, a concert: what they were digging for lies on the grass)
      if (t > 0.2 && !ran) {
        if (hole.visible) out();
        rest();
        return;
      }
      ran = false;
      t += dt;
      egg(dt);
      const now = at => passed(t, dt, at);
      if (now(0.6) || now(1.2) || now(1.8)) sfx.rustle(0.4);
      if (now(2.55)) {
        // here it is!
        ma.hopV = 1.7;
        sfx.boar();
      }
      for (const p of PUSH) {
        // (a tick later than the drawing: her snout is in before there is a hole)
        if (now(p.t + IN + 0.1)) {
          sfx.scoop();
          if (!hole.visible) {
            hole.rotation.y = Math.atan2(near[0], near[1]);
            hole.visible = front.g.visible = rear.g.visible = true;
            rear.face = -1;
          }
        }
        if (now(p.t + TOSS)) {
          sfx.rustle();
          front.setFrame(Math.max(0, p.heap - 1));
          rear.setFrame(p.heap);
          throwUp(p.who, p.sod);
        }
      }
      if (hole.visible) {
        // (the first shove pushes it up)
        const grow = ease(clamp((t - PUSH[0].t - IN - 0.1) / (TOSS - IN - 0.1)));
        if (t < PUSH[1].t) {
          // (from her snout outwards)
          const r = SPOT - 0.14 * (1 - grow),
            [x, z] = at(r, 0);
          hole.position.set(x - ox, ground, z - oz);
          put(front, r, 0.06 + 0.14 * grow, 0);
          put(rear, r + 0.04, -0.03 - 0.14 * grow, 0);
          front.floatY = rear.floatY = undefined;
        }
        front.g.scale.setScalar(0.72 * (0.3 + 0.7 * grow));
        rear.g.scale.setScalar(0.3 + 0.7 * grow);
        const n = PUSH.filter(p => t >= p.t + TOSS).length,
          k = [0.45, 0.68, 0.86, 1, 1.05, 1.1][n];
        if (n) hole.scale.x += (k - hole.scale.x) * Math.min(1, dt * 14);
        else hole.scale.x = k * (0.3 + 0.7 * grow);
        hole.scale.z = hole.scale.x;
      }
      if (now(HIT)) {
        sfx.thud(0.5);
        sfx.squeak();
      }
      if (now(SHAKE)) {
        sfx.rustle();
        for (let i = 0; i < 6; i++) {
          const c = crumbs[nCrumb++ % crumbs.length];
          fly(c, starts[1][0] + 0.15, starts[1][0] + 0.15 + (i - 2.5) * 0.2, 0.3, 0.5, 0.5 + (i % 3) * 0.08);
        }
      }
      // the mushroom: a bit more of it with every push, loose at the heaves, and out
      const H = f.H * BIG;
      let up = 0;
      for (const p of PUSH)
        if (p.up && t >= p.t + TOSS) up += (p.up - up) * ease(clamp((t - p.t - TOSS) / 0.3));
      if (t >= RED && t < POP) {
        f.g.visible = true;
        const h = heaving(t),
          u = h < 0 ? 0 : t - HEAVE[h] - 0.2,
          pull = h < 0 || u < 0 ? 0 : u < 0.5 ? ease(u / 0.5) : 1 - ease(clamp((u - 0.5) / 0.16));
        // (before the snouts, behind the heap: it is what everybody looks at)
        put(f, SPOT, 0.1, up - H + pull * (h ? 0.13 : 0.08));
        f.lean = -pull * (h ? 0.45 : 0.3) + (pull > 0.5 ? Math.sin(t * 40) * 0.03 : 0);
      }
      if (now(RED + 0.35)) {
        sfx.chime();
        S.confetti(f.x, ground + 0.3, f.z, ['#fff3c4', '#fbf5ea'], 4, S.starGeo, 1);
      }
      if (now(HEAVE[0] + 0.25) || now(HEAVE[1] + 0.25)) sfx.boar();
      if (now(POP)) {
        sfx.popfree();
        throwUp(MA);
        throwUp(PIG);
        front.setFrame(2);
        last.hopV = 2;
        if (Math.hypot(girl.x - f.x, girl.z - f.z) < 3 && !S.playing() && !girl.walking) girl.hopV = 2.2;
      }
      if (now(POP + 0.12)) sfx.thud(0.6);
      if (t >= POP && t < LAND) {
        const k = (t - POP) / (LAND - POP);
        put(f, SPOT + OUT[0] * k, 0.1 + (OUT[1] - 0.1) * k, (up - H) * (1 - k) + 4 * 0.95 * k * (1 - k));
        f.lean = -ease(k) * Math.PI * 2;
      }
      if (now(LAND)) {
        out();
        sfx.hop();
      }
      if (lies && t < LAND + 0.5) put(f, SPOT + OUT[0], OUT[1], Math.max(0, Math.sin(((t - LAND) / 0.26) * Math.PI)) * 0.1 * (t < LAND + 0.26));
      if (now(LAND + 0.6)) {
        ma.hopV = 1.8;
        sfx.oink();
      }
      if (now(LAND + 1.1)) pig.hopV = 2;
      if (t >= TAKE) {
        rest();
        pig.with = last.with = ma;
        home = [[[0, 0.02]], [[AT_PIG, 0.4], [SPOT - 0.2, 0.52], [starts[1][0] + 0.2, 0.44], starts[1]], [starts[2]]];
        if (Math.hypot(girl.x - f.x, girl.z - f.z) < 2.2 && !girl.walking) take();
      }
    }
  };
}
