// The channel the children dug on the beach: from the lagoon up through the slope, past a dam of sand, to a small round pool where a
// little boat lies dry. All of it is the beach's own sand (sandfield.js), and she digs in it with the beach's own spade (beach2.js).
//   the dam     with the spade, a tap on it: she digs it away and throws the sand on the heap behind her. The lagoon runs in, washes
//               the gap wider and lifts the boat. A tap on the open gap: she takes the sand off the heap and throws it back in.
//               What stands in the pool then slowly sinks away. Without the spade she thinks of it
//   the boat    dry it lies on its side and rocks when tapped. Lifted, it sails out by itself, down the channel, and floats round
//               the lagoon, clear of who swims there. A tap on it out there: it comes home; with the dam shut it waits at the mouth
//   the water   a tap splashes
import { THREE, paper } from './kit.js';
import { pebble } from './props.js';
import { matOf } from './gifts.js';
import { P, C, S as SM, piece, ink } from './cut.js';

const X = -5.9, // where it runs, north to south
  DAM = 4.3,
  POOL = [-5.7, 3.2],
  R0 = 0.62,
  HEAP = [-8.04, 4.62], // where the sand of the dam goes, and comes from
  STAND = 0.72, // from her middle to the hole she digs, and to the heap behind her (beach2.js)
  BEHIND = 1.42,
  BED = -0.41, // how deep, from the dry sand
  DROPS = ['#cfeaf0', '#f6efe2', '#9ccfda'],
  SANDY = ['#ecd3a0', '#e3c48c'],
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  soft = (a, b, v) => {
    v = clamp((v - a) / (b - a), 0, 1);
    return v * v * (3 - 2 * v);
  };
/** the middle of the channel at z, and half its width */
const mid = z => X + 0.09 * Math.sin((z - 4) * 1.3) + 0.2 * soft(4, 3.2, z),
  half = z => 0.27 + 0.05 * Math.sin(z * 2.1) + 0.2 * soft(5.3, 6.3, z) + 0.42 * soft(5.9, 7.5, z) ** 1.5;
/** is this spot (the set's measure) in the channel, its pool or on its banks? */
export const inChannel = (x, z, m = 0.35) =>
  (z > 3 && z < 8 && Math.abs(x - mid(z)) < half(z) + m) || Math.hypot(x - POOL[0], z - POOL[1]) < R0 + m;

const BOAT = {
  w: 90,
  h: 92,
  draw(g) {
    piece(g, '#8a6a48', C(45, 70, 45, 10, 2.4));
    piece(g, '#f6efe2', P([[49, 12], [80, 54], [49, 58]]));
    ink(g, '#e98f8f', P([[49, 30], [64, 32], [73, 44], [49, 44]]));
    piece(g, '#c98a4e', SM([[10, 62], [45, 66], [80, 62], [70, 82], [45, 86], [20, 82]]));
  }
};
// its round over the lagoon: west of the paddle board, south of who swims, before the seals' rock and back
const ROUND = [
  [-6.4, 8.9],
  [-6.6, 11.2],
  [-4.6, 14.4],
  [0, 15.2],
  [3.4, 13.2],
  [7, 11.8],
  [11.6, 11.4],
  [8.6, 13.4],
  [3.2, 17],
  [-3, 17],
  [-8.4, 14.8],
  [-7, 11.6]
];

/** `y`: the dry sand's height; `sand`: the sand field; `slope`: the shore (shore.js), `dry(x, z)`: on the flat sand; `spade`: digging()
 *  of beach2.js; `pool`: the lagoon; `cheer()`: the small child is glad */
export function channel(S, { y, sand, slope, dry, spade, pool, cheer }) {
  const { root, sfx } = S,
    [ox, oz] = S.at([0, 0]),
    TOP = pool.top,
    FULL = TOP + 0.02,
    LOW = y + BED - 0.05;
  /* ---------------- the sand: channel and pool dug out, a dam left standing, the heap of what came out ---------------- */
  const hollow = (x, z) => {
      const ends = soft(3.0, 3.3, z),
        c = ends * (1 - soft(half(z), half(z) + 0.26, Math.abs(x - mid(z)))),
        p = 1 - soft(R0 - 0.12, R0 + 0.16, Math.hypot(x - POOL[0], (z - POOL[1]) * 1.06)),
        // (a little deeper at the dam: there the water shows first)
        deep = BED + 0.045 * soft(3.9, 3, z);
      // (on the slope its bed stays level, so the slope runs down to meet it and it ends by itself)
      const low = dry(x, z) ? 0 : Math.min(0, slope.at(x, z) - y);
      return Math.min(0, deep - low) * Math.max(c, p);
    },
    ridge = (x, z) => 1 - soft(0.13, 0.36, Math.abs(z - DAM - 0.03 * Math.sin(x * 5))),
    damAt = (x, z) => {
      const k = ridge(x, z),
        across = 1 - soft(0.3, 0.62, Math.abs(x - mid(z)));
      return hollow(x, z) * (1 - k) + 0.07 * k * across;
    },
    BOX = [X - 1.7, 2.3, X + 1.6, 7.9],
    GAP = [X - 0.75, DAM - 0.5, X + 0.75, DAM + 0.5];
  sand.carve(BOX, damAt);
  sand.carve([HEAP[0] - 0.5, HEAP[1] - 0.4, HEAP[0] + 0.5, HEAP[1] + 0.4], (x, z) => {
    const d = Math.hypot((x - HEAP[0]) / 0.5, (z - HEAP[1]) / 0.4);
    return 0.25 * Math.max(0, 1 - d) ** 0.8 * (1 + 0.12 * Math.sin(x * 9 + z * 7));
  });
  // pebbles pressed in round the pool, all but where the channel comes in
  [-3.05, -2.5, -1.95, -1.5, -0.95, -0.4, 0.15, 0.7].forEach((a, i) =>
    pebble(
      root,
      POOL[0] + Math.cos(a) * 0.95,
      y - 0.01,
      POOL[1] + Math.sin(a) * 0.9,
      0.07 + (i % 3) * 0.016,
      0.045,
      i * 1.9,
      i,
      ['#cfc8ba', '#bdb5a6', '#ddd6c8']
    )
  );

  /* ---------------- the water: one flat sheet at the lagoon's height, seen wherever the sand lies lower ---------------- */
  // (from the pool to just over the lagoon's own first sheet, whose colour it has: no seam to see)
  const Z0 = 2.4,
    Z1 = 6.5,
    N = 68,
    zs = Array.from({ length: N + 1 }, (_, i) => Z0 + ((Z1 - Z0) * i) / N),
    pos = new Float32Array((N + 1) * 6),
    uv = [],
    ix = [];
  zs.forEach((z, i) => {
    // (wider towards the lagoon, whose edge runs aslant here: a dark wedge showed between the two)
    const w = 0.95 + 0.75 * soft(4.9, 5.5, z),
      x = i < N * 0.4 ? POOL[0] : X;
    pos.set([x - w, LOW, z, x + w, LOW, z], i * 6);
    uv.push(x - w, -z, x + w, -z);
    if (i) ix.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2, i * 2 + 1, i * 2 - 1);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setAttribute(
    'normal',
    new THREE.Float32BufferAttribute(Array.from({ length: (N + 1) * 6 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3)
  );
  geo.setIndex(ix);
  const water = new THREE.Mesh(geo, paper(pool.shallow, { side: THREE.DoubleSide }));
  water.name = 'geulwater';
  water.receiveShadow = true;
  water.frustumCulled = false;
  water.userData.live = water.userData.walkIn = true;
  root.add(water);

  /* ---------------- the boat ---------------- */
  const boat = new THREE.Group(),
    hull = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.82), matOf('geulboot', BOAT, 0));
  hull.position.y = 0.36;
  hull.castShadow = true;
  boat.add(hull);
  boat.userData.live = boat.userData.walkIn = true;
  root.add(boat);
  // (while it lies in the pool nobody stands in it: they walk round)
  const berth = S.solid({ x: POOL[0], z: POOL[1], r: 0.44 });

  let level = 0, // how full the pool is, 0 .. 1
    open = false,
    busy = null, // 'open' or 'shut' while she digs at the dam
    settle = 0,
    mode = 'pool', // pool, out, round, home, wait, in
    leg = 0,
    b = [...POOL],
    v = [0, 0],
    face = 1,
    rock = 0,
    aground = 1,
    since = 0,
    freed = false,
    look = 0,
    t = 0;
  const COUNT = { opened: 0, shut: 0, sailed: 0 };
  const drops = (x, z, n, s) => S.confetti(x + ox, FULL + 0.06, z + oz, DROPS, n, S.circleGeo, s);
  /** can water pass? the highest sill along the way through the dam, measured in the sand itself */
  const passes = () => {
    let sill = -9;
    for (let z = DAM - 0.4; z <= DAM + 0.4; z += 0.05) {
      let low = 9;
      for (let d = -0.35; d <= 0.36; d += 0.07) low = Math.min(low, sand.at(mid(z) + d, z));
      sill = Math.max(sill, low);
    }
    return y + sill < TOP - 0.035;
  };
  /** the dam under a tap: where she stands, where she digs and where it goes. Standing: out of the dam, onto the heap. Gone: off the heap, into the gap */
  spade.special((wx, wz) => {
    const x = wx - ox,
      z = wz - oz;
    if (Math.abs(x - mid(DAM)) > 0.62 || Math.abs(z - DAM) > 0.45) return null;
    const [gx, gz] = [mid(DAM), DAM],
      shut = open,
      dir = shut ? -1 : 1,
      hole = shut ? HEAP : [gx, gz],
      sx = hole[0] - dir * STAND,
      to = shut ? [gx, gz] : HEAP,
      W = ([a, c]) => [a + ox, c + oz],
      [hx, hz] = W(hole),
      [px, pz] = W(to);
    return {
      x: hx,
      z: hz,
      dir,
      sx: sx + ox,
      sz: hz + 0.03,
      px,
      pz,
      deep: 0,
      pile: 0,
      age: 0,
      begin: () => (busy = shut ? 'shut' : 'open'),
      done(whole) {
        busy = null;
        // (three loads are the dam: what is still missing slides in, or washes away)
        if (whole) settle = shut ? 1.6 : -1.6;
        if (whole && shut) COUNT.shut++;
      }
    };
  });
  S.tap(
    water,
    hit => {
      const p = hit?.point ? [hit.point.x - ox, hit.point.z - oz] : POOL;
      if (spade.state().held || Math.hypot(p[0] - mid(DAM), p[1] - DAM) < 0.5) {
        if (spade.tap(p[0] + ox, p[1] + oz)) return;
      }
      drops(...p, 8, 1.6);
      sfx.splash(0.35);
      rock = Math.max(rock, 0.5);
    },
    'geulwater'
  );
  const off = () => {
    mode = 'out';
    leg = 0;
    COUNT.sailed++;
    drops(...b, 6, 1.3);
    sfx.splash(0.3);
    cheer();
  };
  S.tap(
    boat,
    () => {
      rock = 1;
      if (mode === 'pool') {
        if (open && level > 0.7) off();
        else sfx.woodTap(0.7);
      } else if (mode === 'round' || mode === 'out') {
        // (home)
        mode = 'home';
        sfx.whoosh();
        drops(...b, 6, 1.4);
      } else {
        // (tapped again on its way: about it goes)
        sfx.splash(0.3);
        drops(...b, 6, 1.4);
        if (mode === 'home' || mode === 'wait') mode = 'round';
      }
    },
    'geulboot'
  );

  // from the pool down the channel to the open water
  const WAY = [[...POOL], [mid(3.9), 3.9], [mid(4.7), 4.7], [mid(5.8), 5.8], [mid(7), 7], [-6.05, 8.3]],
    MOUTH = [-6.1, 8.5];
  /** a step towards a spot; true when it is there */
  const steer = ([x, z], speed, dt, near, free) => {
    const dx = x - b[0],
      dz = z - b[1],
      d = Math.hypot(dx, dz) || 1;
    let wx = (dx / d) * speed,
      wz = (dz / d) * speed;
    if (free)
      for (const f of pool.afloat()) {
        const ax = b[0] - (f.x - ox),
          az = b[1] - (f.z - oz),
          l = Math.hypot(ax, az) || 1;
        // (past them, not back the way it came)
        if (l < 1.7) {
          const k = ((1.7 - l) / 1.7) * 1.5,
            side = Math.sign(ax * wz - az * wx) || 1;
          wx += (ax / l) * k + (az / l) * side * -k * 0.5;
          wz += (az / l) * k + (ax / l) * side * k * 0.5;
        }
      }
    const k = Math.min(1, dt * 1.6);
    v[0] += (wx - v[0]) * k;
    v[1] += (wz - v[1]) * k;
    const nx = b[0] + v[0] * dt,
      nz = b[1] + v[1] * dt;
    if (!free) b = [nx, nz];
    else {
      const r0 = pool.sailRoom(...b),
        ok = (p, q) => {
          const r = pool.sailRoom(p, q);
          return r > 0 || r > r0;
        };
      if (ok(nx, nz)) b = [nx, nz];
      else if (ok(nx, b[1])) b = [nx, b[1]];
      else if (ok(b[0], nz)) b = [b[0], nz];
      else {
        // (stuck behind something: along its edge, whichever side is open)
        const s = speed * dt,
          a0 = Math.atan2(dz, dx);
        for (const a of [0.8, -0.8, 1.6, -1.6, 2.4, -2.4, 3.1])
          if (ok(b[0] + Math.cos(a0 + a) * s, b[1] + Math.sin(a0 + a) * s)) {
            b = [b[0] + Math.cos(a0 + a) * s, b[1] + Math.sin(a0 + a) * s];
            break;
          }
      }
    }
    if (Math.abs(v[0]) > 0.12) face = Math.sign(v[0]);
    return d < near;
  };

  return {
    state: () => ({
      ...COUNT,
      open,
      full: +level.toFixed(2),
      mode,
      leg,
      room: +pool.sailRoom(...b).toFixed(2),
      boat: [boat.position.x + ox, boat.position.y, boat.position.z + oz].map(q => +q.toFixed(2)),
      dam: [mid(DAM) + ox, y + 0.05, DAM + oz],
      heap: [HEAP[0] + ox, y + 0.1, HEAP[1] + oz]
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      t += dt;
      /* the dam */
      if (settle > 0) {
        settle = Math.max(0, settle - dt);
        sand.ease(GAP, damAt, 1 - Math.exp(-4 * dt));
      } else if (settle < 0) {
        settle = Math.min(0, settle + dt);
        sand.ease(GAP, hollow, 1 - Math.exp(-3 * dt));
      }
      if ((look -= dt) < 0) {
        look = 0.15;
        const was = open;
        open = settle > 0 ? false : passes();
        if (open && !was) {
          COUNT.opened++;
          freed = false;
          sfx.splash(0.6);
          drops(mid(DAM), DAM, 12, 1.5);
        }
      }
      // (running water takes the edges of the gap along; not while she is filling it)
      if (open && busy !== 'shut' && !settle) sand.ease(GAP, hollow, 1 - Math.exp(-0.9 * dt));
      /* the water */
      if (open) {
        level = Math.min(1, level + dt * 0.24);
        if (level < 0.95 && Math.random() < dt * 9) {
          const z = DAM - 0.1 - Math.random() * 0.4;
          drops(mid(z), z, 2, 0.8);
          if (Math.random() < 0.3) sfx.splash(0.15);
        }
      } else level = Math.max(0, level - dt / 45);
      const inner = LOW + (FULL - LOW) * level,
        // (through the open gap it slopes down to what stands in the pool; the shut dam hides the step)
        run = open ? 0.45 : 0.1;
      for (let i = 0; i <= N; i++) {
        const z = zs[i],
          k = soft(DAM - run, DAM + (open ? 0.25 : 0.1), z);
        pos[i * 6 + 1] = pos[i * 6 + 4] =
          inner +
          (FULL - 0.007 * soft(4.9, 5.4, z) - inner) * k + Math.sin(t * 2.1 + z * 2.4) * 0.006 * soft(5, 4.4, z) * Math.min(1, level * 3);
      }
      geo.attributes.position.needsUpdate = true;
      /* the boat */
      rock = Math.max(0, rock - dt * 0.8);
      if (mode === 'pool') {
        const wet = soft(0.3, 0.55, level);
        aground += (1 - wet - aground) * Math.min(1, dt * 3);
        // (turning about a little; and the first time the water lifts it, it goes)
        const to = [POOL[0] + Math.sin(t * 0.45) * 0.14 * wet, POOL[1] + Math.cos(t * 0.6) * 0.08 * wet];
        b = b.map((q, i) => q + (to[i] - q) * Math.min(1, dt * 2));
        since = open && level > 0.98 ? since + dt : 0;
        if (since > 1.2 && !freed) {
          freed = true;
          off();
        }
      } else {
        aground = Math.max(0, aground - dt * 3);
        if (mode === 'out') {
          // (shut in half way: back to the pool)
          if (!open && b[1] < DAM + 0.3) mode = 'in';
          else if (steer(WAY[leg], 0.75, dt, 0.25)) {
            if (++leg >= WAY.length) {
              mode = 'round';
              leg = 0;
            }
          }
        } else if (mode === 'round') {
          if (steer(ROUND[leg], 0.6, dt, 0.9, true)) leg = (leg + 1) % ROUND.length;
        } else if (mode === 'home') {
          if (steer(MOUTH, 1.2, dt, 0.35, true)) mode = 'wait';
        } else if (mode === 'wait') {
          steer([MOUTH[0] + Math.sin(t * 0.5) * 0.15, MOUTH[1]], 0.15, dt, 0.1);
          if (open && level > 0.9) {
            mode = 'in';
            leg = WAY.length - 1;
          }
        } else if (mode === 'in') {
          if (!open && b[1] > DAM - 0.3) mode = 'wait';
          else {
            leg = Math.min(leg, WAY.length - 1);
            if (steer(WAY[Math.max(0, leg)], 0.7, dt, leg > 0 ? 0.25 : 0.12) && --leg < 0) {
              mode = 'pool';
              freed = true;
              cheer();
            }
          }
        }
      }
      const lies =
        mode === 'pool' &&
        (berth.r > 0 ||
          ![S.girl, S.uni, S.zus?.()].some(f => f && Math.hypot(f.x - ox - POOL[0], f.z - oz - POOL[1]) < 0.75));
      if (lies !== berth.r > 0) berth.move(...POOL, lies ? 0.44 : 0);
      boat.scale.x += (face - boat.scale.x) * Math.min(1, dt * 6);
      const inside = b[1] < DAM,
        h = inside ? inner : FULL,
        bed = y + Math.max(sand.at(b[0], b[1]), BED);
      boat.position.set(
        b[0],
        Math.max(inside ? bed : -9, h - 0.075) + Math.sin(t * 2.6) * 0.013 * (1 - aground),
        b[1] + 0.02
      );
      boat.rotation.z =
        aground * -0.38 + Math.sin(t * 1.9) * 0.055 * (1 - aground) + Math.sin(t * 16) * 0.16 * rock;
    }
  };
}
