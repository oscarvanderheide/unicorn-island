// The channel the children dug on the beach below the playground: from the sea, past a dam of sand, to a round pool where a little boat lies dry.
//   the dam     a tap opens it: the sea runs in, all the way to the pool, and lifts the boat. A tap shuts it: what is inside stays, and
//               slowly sinks away in the sand. Shut it halfway and there is only half as much
//   the boat    dry it lies on its side. Afloat it turns about in the pool; a tap sends it down the channel and back, as far as there is
//               water: to the dam, or with the dam open out of the mouth
//   the water   a tap splashes
import { THREE, slab, blob, ribbon, paper, edgeMat, whiteEdge } from './kit.js';
import { inset } from './lands.js';
import { pebble } from './props.js';
import { matOf } from './gifts.js';
import { E, P, C, S as SM, piece, ink } from './cut.js';

const LINE = [
    [-41.5, -9.0],
    [-40.6, -9.1],
    [-39.5, -9.5],
    [-38.4, -10.2],
    [-37.3, -10.7],
    [-36.2, -10.8]
  ],
  POOL = [-37.0, -10.7],
  R0 = 1.15,
  wide = (x, z) => {
    const d = Math.hypot(x - POOL[0], z - POOL[1]);
    // (it opens out towards the sea)
    const mouth = Math.max(0, -39.9 - x);
    return Math.max(0.68 + mouth * 0.42, d < R0 ? 2 * Math.sqrt(R0 * R0 - d * d) : 0);
  },
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  DROPS = ['#cfeaf0', '#f6efe2', '#9ccfda'];
/** its outline, to cut out of the sand (it runs out into the sea at the mouth) */
export const channelCut = ribbon(LINE, wide, 611, 0.03);

const BOAT = {
    w: 90,
    h: 92,
    draw(g) {
      piece(g, '#8a6a48', C(45, 70, 45, 10, 2.4));
      piece(g, '#f6efe2', P([[49, 12], [80, 54], [49, 58]]));
      ink(g, '#e98f8f', P([[49, 30], [64, 32], [73, 44], [49, 44]]));
      piece(g, '#c98a4e', SM([[10, 62], [45, 66], [80, 62], [70, 82], [45, 86], [20, 82]]));
    }
  },
  SPADE = {
    w: 50,
    h: 110,
    draw(g) {
      piece(g, '#c79a66', C(25, 16, 25, 70, 3.4));
      piece(g, '#d9604f', C(15, 13, 35, 13, 4.5));
      piece(g, '#d9604f', SM([[12, 66], [38, 66], [38, 90], [25, 104], [12, 90]]));
    }
  };

export function channel(S, sand) {
  const { root, sfx, girl } = S,
    [ox, oz] = S.at([0, 0]),
    BED = sand - 0.34,
    FULL = sand - 0.1;
  /* the way of the water, by distance from the mouth */
  const way = [];
  {
    const pts = ribbonMid(LINE);
    let d = 0;
    pts.forEach(([x, z], i) => {
      if (i) d += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
      way.push({ d, x, z });
    });
  }
  const L = way.at(-1).d,
    at = d => {
      const i = clamp(way.findIndex(p => p.d >= d), 1, way.length - 1),
        [a, b] = [way[i - 1], way[i]],
        k = clamp((d - a.d) / (b.d - a.d || 1), 0, 1),
        l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      return { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, ux: (b.x - a.x) / l, uz: (b.z - a.z) / l };
    },
    near = (x, z) => way.reduce((a, p) => (Math.hypot(p.x - x, p.z - z) < Math.hypot(a.x - x, a.z - z) ? p : a)).d,
    DAM = 2.35,
    HOME = near(...POOL);

  /* the bed: darker, wet sand */
  root.add(slab(channelCut, BED, 0.3, paper('#c9a873'), edgeMat));
  /* the water: one strip, each row at its own height. It begins out in the sea with a round end, so channel and first sheet are one */
  const REACH = 0.5, // (how far past the channel's line the round end comes)
    ROUND = 0.42, // (from here outwards it rounds off)
    OUT = 18,
    N = 60 + OUT,
    rows = Array.from({ length: N + 1 }, (_, i) => {
      // (close together at the tip, where it is roundest)
      const d = i < OUT ? ROUND - (ROUND + REACH) * Math.cos((i / OUT) * (Math.PI / 2)) : ROUND + ((i - OUT) / (N - OUT)) * (L - ROUND),
        p = at(Math.max(0, d)),
        q = { d, x: p.x + p.ux * Math.min(0, d), z: p.z + p.uz * Math.min(0, d), ux: p.ux, uz: p.uz },
        full = (wide(Math.max(q.x, at(0).x), q.z) + 0.16) / 2;
      q.w = d < ROUND ? full * Math.sqrt(Math.max(0, 1 - ((ROUND - d) / (ROUND + REACH)) ** 2)) : full;
      return q;
    }),
    pos = new Float32Array((N + 1) * 6),
    uv = new Float32Array((N + 1) * 4),
    ix = [];
  rows.forEach(({ x, z, ux, uz, w }, i) => {
    pos.set([x - uz * w, BED, z + ux * w, x + uz * w, BED, z - ux * w], i * 6);
    // (the paper's grain as on every other sheet: kit.js slab)
    uv.set([x - uz * w, -z - ux * w, x + uz * w, -z + ux * w], i * 4);
    if (i) ix.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2, i * 2 + 1, i * 2 - 1);
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: (N + 1) * 6 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  geo.setIndex(ix);
  const water = new THREE.Mesh(geo, paper('#8fc7d0', { side: THREE.DoubleSide }));
  water.receiveShadow = true;
  water.frustumCulled = false;
  water.userData.live = water.userData.walkIn = true;
  root.add(water);
  // under its round end a white rim, and outside it goes over into the sea: a sheet over a sheet, each lower, wider and nearer the sea's
  // own colour (as at the brook's mouth)
  const end = rows.filter(q => q.d < 1.3),
    first = [...end.map(q => [q.x - q.uz * q.w, q.z + q.ux * q.w]), ...end.slice(1).reverse().map(q => [q.x + q.uz * q.w, q.z - q.ux * q.w])],
    sheet = (x, rx, rz, i) => grow => blob(x, -9.0, rx + grow, rz + grow, 640 + i, 44, 0.04);
  [
    [grow => (grow ? inset(first, -grow) : first), '#8fc7d0'],
    [sheet(-41.45, 1.1, 0.92, 1), '#7fbcc2'],
    [sheet(-41.75, 1.45, 1.16, 2), '#6caaae']
  ].forEach(([line, col], i) => {
    const y = FULL + 0.004 - i * 0.07;
    // (the first is the water itself)
    if (i) root.add(slab(line(0), y, 0.02, paper(col), whiteEdge));
    root.add(slab(line(0.045), y - 0.012, 0.02, paper('#f6f3e6'), whiteEdge));
    // (down to the bottom of the sea, so no hollow shows under it)
    root.add(slab(line(0.03), y - 0.033, 0.7, paper(col), paper('#5d9c9f')));
  });
  // the front of it as it runs in: a curl of white paper
  const foam = new THREE.Mesh(new THREE.CircleGeometry(0.2, 9), new THREE.MeshBasicMaterial({ color: '#f6fbfb' }));
  foam.rotation.x = -Math.PI / 2;
  foam.scale.set(1.2, 0.7, 1);
  foam.visible = false;
  foam.userData.live = foam.userData.walkIn = true;
  root.add(foam);

  /* the dam, and the heap beside it where its sand goes, with the spade in it */
  const D = at(DAM),
    // sand patted together: many thin rounds, each smaller than the one below, so it has a slope and a soft top
    heap = (x, z, rx, rz, high, seed) => {
      const g = new THREE.Group(),
        N = 6;
      for (let i = 0; i < N; i++) {
        const k = i / N,
          w = Math.sqrt(1 - k ** 1.6),
          side = paper(['#c9a56a', '#cfac72', '#d5b47b', '#dbbc85', '#e0c38e', '#e5ca98'][i]);
        g.add(slab(blob(0.03 * Math.sin(i * 2.3 + seed), 0.02 * Math.cos(i * 1.7), rx * w, rz * w, seed + i, 34, 0.05), (high * (i + 1)) / N, i ? high / N : 0.45, paper(i % 2 ? '#ecd3a0' : '#e6c991'), side));
      }
      g.position.set(x, sand - 0.03, z);
      g.userData.live = g.userData.walkIn = true;
      root.add(g);
      return g;
    },
    // (the dam lies across the channel, a hand into both its banks)
    dam = heap(D.x, D.z, 0.27, 0.62, 0.2, 621),
    // (what they dug lies on the wide sand behind the channel)
    side = heap(-38.95, -11.35, 0.52, 0.4, 0.34, 631);
  dam.rotation.y = -Math.atan2(D.uz, D.ux);
  const spade = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.88), matOf('geulschep', SPADE, 0));
  spade.position.set(side.position.x + 0.1, sand + 0.6, side.position.z + 0.1);
  spade.rotation.z = -0.22;
  spade.castShadow = true;
  spade.userData.live = spade.userData.walkIn = true;
  root.add(spade);
  // pebbles the children pressed into the sand round the pool, all but where the channel comes in
  [-2.75, -2.2, -1.62, -1.1, -0.5, 0.05, 0.62, 1.15, 1.7].forEach((a, i) =>
    pebble(root, POOL[0] + Math.cos(a) * 1.42, sand - 0.01, POOL[1] + Math.sin(a) * 1.36, 0.085 + (i % 3) * 0.018, 0.05, i * 1.9, i, ['#cfc8ba', '#bdb5a6', '#ddd6c8'])
  );

  /* the boat */
  const boat = new THREE.Group(),
    hull = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.88), matOf('geulboot', BOAT, 0));
  hull.position.y = 0.39;
  hull.castShadow = true;
  boat.add(hull);
  boat.userData.live = boat.userData.walkIn = true;
  root.add(boat);

  let open = false,
    ajar = 0, // (how far the dam is down, 0 .. 1)
    front = 0, // how far the sea has run in
    left = 0, // what stands in it when the dam is shut, 0 .. 1
    trip = null,
    t = 0,
    turn = 0,
    float = 0;
  const COUNT = { opened: 0, trips: 0 };
  /** how full it is at d, 0 .. 1 */
  const level = d => (d < DAM ? 1 : Math.max(left, ajar > 0.4 ? clamp((front - d) / 1.1, 0, 1) : 0));
  const drops = (x, z, n, v) => S.confetti(x + ox, FULL + 0.1, z + oz, DROPS, n, S.circleGeo, v);
  const move = () => {
    open = !open;
    girl.hopV = 1.6;
    sfx.rustle(1);
    sfx.thud(0.4);
    S.confetti(D.x + ox, sand + 0.2, D.z + oz, ['#ecd3a0', '#e3c48c'], 10, S.circleGeo, 1.6);
    if (open) {
      COUNT.opened++;
      front = DAM;
      sfx.splash(0.5);
    } else {
      // (as much as came in, spread out over all of it)
      left = Math.max(left, clamp((front - DAM) / (L + 1.1 - DAM), 0, 1));
      front = 0;
    }
  };
  const tapDam = () => {
    if (Math.hypot(girl.x - ox - D.x, girl.z - oz - D.z) < 2.6) move();
    else S.walkThen(D.x + 0.75 + ox, D.z + 0.85 + oz, move, 1);
  };
  for (const q of [dam, side, spade]) S.tap(q, tapDam);
  const sail = () => {
    if (level(HOME) < 0.35) {
      // (dry: it only rocks)
      turn = 1;
      sfx.woodTap(0.7);
      return;
    }
    if (trip) return void (trip.v = Math.min(2.4, trip.v + 0.7));
    trip = { k: 0, v: 1.1 };
    COUNT.trips++;
    drops(POOL[0], POOL[1], 6, 1.3);
    sfx.splash(0.3);
  };
  S.tap(boat, sail);
  S.tap(water, hit => {
    const p = hit?.point ? [hit.point.x - ox, hit.point.z - oz] : POOL;
    // (where the dam stood, or stands)
    if (Math.hypot(p[0] - D.x, p[1] - D.z) < 0.6) return tapDam();
    drops(...p, 8, 1.6);
    sfx.splash(0.35);
    turn = Math.max(turn, 0.6);
  });

  return {
    state: () => ({ ...COUNT, open, full: +level(HOME).toFixed(2), boat: [boat.position.x, boat.position.y, boat.position.z].map(v => +v.toFixed(2)), dam: [D.x, open ? FULL : sand + 0.15, D.z] }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      t += dt;
      ajar += ((open ? 1 : 0) - ajar) * Math.min(1, dt * 7);
      dam.position.y = sand - 0.04 - 0.62 * ajar;
      side.scale.setScalar(1 + 0.12 * ajar);
      if (open && ajar > 0.4) {
        front = Math.min(L + 1.2, front + dt * 1.5);
        if (front > L + 1.1) left = 1;
      } else if (!open) left = Math.max(0, left - dt / 45);
      foam.visible = open && front > DAM + 0.1 && front < L - 0.3;
      if (foam.visible) {
        const p = at(front - 0.15);
        foam.position.set(p.x, BED + (FULL - BED) * 0.3 + 0.03, p.z);
        if (Math.random() < dt * 9) drops(p.x, p.z, 2, 0.8);
      }
      for (let i = 0; i <= N; i++) {
        const { d } = rows[i],
          h = level(d),
          // (still over its white rim, further in it moves)
          y = h < 0.02 ? BED - 0.05 : BED + (FULL - BED) * h + 0.004 + Math.sin(t * 2.1 + d * 2.4) * 0.012 * clamp((d - 1.2) / 0.8, 0, 1);
        pos[i * 6 + 1] = pos[i * 6 + 4] = y;
      }
      geo.attributes.position.needsUpdate = true;
      /* the boat: down the channel and back, or turning about in its pool */
      const wet = level(HOME);
      float += ((wet > 0.25 ? 1 : 0) - float) * Math.min(1, dt * 4);
      turn = Math.max(0, turn - dt * 0.8);
      let x = POOL[0] + Math.sin(t * 0.45) * 0.45 * float,
        z = POOL[1] + Math.cos(t * 0.6) * 0.2 * float,
        face = Math.cos(t * 0.45);
      if (trip) {
        const end = open ? 0.3 : DAM + 0.65,
          far = HOME - end;
        trip.k += (dt * trip.v) / far;
        const k = trip.k < 1 ? trip.k : 2 - trip.k,
          e = clamp(k, 0, 1),
          p = at(HOME - far * e),
          near1 = Math.min(1, e * 5);
        x += (p.x - x) * near1;
        z += (p.z - z) * near1;
        face = trip.k < 1 ? -1 : 1;
        if (trip.k >= 2 || wet < 0.2) trip = null;
      }
      boat.scale.x += (Math.sign(face || 1) - boat.scale.x) * Math.min(1, dt * 6);
      const y = BED + (FULL - BED) * level(trip ? near(x, z) : HOME);
      boat.position.set(x, float > 0.05 ? y - 0.07 + Math.sin(t * 2.6) * 0.015 : BED, z + 0.02);
      boat.rotation.z = (1 - float) * -0.42 + Math.sin(t * 1.9) * 0.06 * float + Math.sin(t * 16) * 0.16 * turn;
    }
  };
}

/** the middle line of a ribbon, as kit.js rounds it */
function ribbonMid(line) {
  const c = new THREE.CatmullRomCurve3(
    line.map(([x, z]) => new THREE.Vector3(x, 0, z)),
    false,
    'catmullrom',
    0.5
  );
  return c.getPoints(80).map(p => [p.x, p.z]);
}
