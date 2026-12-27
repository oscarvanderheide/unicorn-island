// The channel the children dug on the beach below the playground: from the sea, past a dam of sand, to a round pool where a little boat lies dry.
//   the dam     a tap opens it: the sea runs in, all the way to the pool, and lifts the boat. A tap shuts it: what is inside stays, and
//               slowly sinks away in the sand. Shut it halfway and there is only half as much
//   the boat    dry it lies on its side. Afloat it turns about in the pool; a tap sends it down the channel and back, as far as there is
//               water: to the dam, or with the dam open out of the mouth
//   the water   a tap splashes
import { THREE, slab, blob, ribbon, paper, edgeMat } from './kit.js';
import { matOf } from './gifts.js';
import { E, P, C, S as SM, piece, ink } from './cut.js';

const LINE = [
    [-41.2, -8.9],
    [-40.0, -9.1],
    [-39.1, -9.6],
    [-38.2, -10.3],
    [-37.2, -10.7],
    [-36.1, -10.8]
  ],
  POOL = [-37.0, -10.7],
  R0 = 1.15,
  wide = (x, z) => {
    const d = Math.hypot(x - POOL[0], z - POOL[1]);
    return Math.max(0.68, d < R0 ? 2 * Math.sqrt(R0 * R0 - d * d) : 0);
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
    DAM = 1.75,
    HOME = near(...POOL);

  /* the bed: darker, wet sand */
  root.add(slab(channelCut, BED, 0.3, paper('#c9a873'), edgeMat));
  /* the water: one strip, each row at its own height */
  const N = 60,
    pos = new Float32Array((N + 1) * 6),
    ix = [];
  for (let i = 0; i <= N; i++) {
    const p = at((i / N) * L),
      w = (wide(p.x, p.z) + 0.16) / 2;
    pos.set([p.x - p.uz * w, BED, p.z + p.ux * w, p.x + p.uz * w, BED, p.z - p.ux * w], i * 6);
    if (i) ix.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2, i * 2 + 1, i * 2 - 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: (N + 1) * 6 }, (_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  geo.setIndex(ix);
  const water = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: '#8fc7d0', roughness: 0.9, side: THREE.DoubleSide }));
  water.receiveShadow = true;
  water.frustumCulled = false;
  water.userData.live = water.userData.walkIn = true;
  root.add(water);
  // the front of it as it runs in: a curl of white paper
  const foam = new THREE.Mesh(new THREE.CircleGeometry(0.2, 9), new THREE.MeshBasicMaterial({ color: '#f6fbfb' }));
  foam.rotation.x = -Math.PI / 2;
  foam.scale.set(1.2, 0.7, 1);
  foam.visible = false;
  foam.userData.live = foam.userData.walkIn = true;
  root.add(foam);

  /* the dam, and the heap beside it where its sand goes, with the spade in it */
  const D = at(DAM),
    heap = (x, z, s, seed) => {
      const g = new THREE.Group();
      [[0.44, 0.34, 0.13], [0.33, 0.25, 0.24], [0.2, 0.15, 0.33]].forEach(([rx, rz, h], i) =>
        g.add(slab(blob(0, 0, rx, rz, seed + i, 16, 0.08), h, i ? 0.11 : 0.5, paper(['#e3c48c', '#ecd3a0', '#f2dfb4'][i]), paper(['#c9a56a', '#d6b57c', '#dfc391'][i])))
      );
      g.position.set(x, sand - 0.04, z);
      g.scale.setScalar(s);
      g.userData.live = g.userData.walkIn = true;
      root.add(g);
      return g;
    },
    dam = heap(D.x, D.z, 1.25, 621),
    side = heap(D.x + D.uz * 1.05 + 0.25, D.z - D.ux * 1.05, 0.7, 631);
  dam.rotation.y = 0.5;
  const spade = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.88), matOf('geulschep', SPADE, 0));
  spade.position.set(side.position.x + 0.12, sand + 0.48, side.position.z + 0.06);
  spade.rotation.z = -0.22;
  spade.castShadow = true;
  spade.userData.live = spade.userData.walkIn = true;
  root.add(spade);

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
      side.scale.setScalar(0.7 + 0.35 * ajar);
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
        const d = (i / N) * L,
          h = level(d),
          y = h < 0.02 ? BED - 0.05 : BED + (FULL - BED) * h + Math.sin(t * 2.1 + d * 2.4) * 0.012;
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
