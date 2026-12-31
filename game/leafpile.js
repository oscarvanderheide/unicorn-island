// Leaf piles in the forest: two at its entrance by the village's bridge (Oscar 2026-12-17), and the hedgehog's heap in its
// nook, which it dives under (woodland.js). Oscar picked them from a list of open play on 2026-12-17 ("leaf piles sounds nice"): she walks into a pile and
// its leaves burst up and flutter down wherever they will. Every leaf is a leaf of its own: it lies where it fell, and
// walking through it again kicks it up again, so a pile can be spread over the glade, kicked along and found again. The
// unicorn and her sister kick them too. Nothing to finish, nothing counted.
//
// The leaves are four instanced cards (one per colour of paper, so four draws for all piles). A heap is nothing but its
// leaves, the lowest ones flat and close together: a mound under them was seen shrinking as they flew off. Set coordinates throughout, as the rest of set-bos.js.
import { THREE, rng, paper, card } from './kit.js';

const LEAF = [
  [-0.08, 0],
  [-0.03, 0.035],
  [0.03, 0.03],
  [0.08, 0],
  [0.03, -0.03],
  [-0.03, -0.035]
];
const LEAVES = ['#d9a066', '#c98a5e', '#e2b56b', '#b9785a'];

/**
 * piles: [[x, z, leaves, size = 1], ...] where they lie (size: how wide and high the heap); ground(x, z): the floor's height there; free(x, z): may a leaf land there
 * (on the island's grass, not in the sea). kind: { shape, cols } for heaps of something else than leaves (the candy
 * island's sprinkles: set-regenboog.js, biscuit-gate.js); { fall }: how fast it comes down, a leaf 0.55; { tall }: so many times as high a heap; { away }: no heap lies there until `put`; { sound }: a kick's,
 * for the leaves' rustle; { land(x, z, colour) }: true when a leaf that comes down there sticks (glitter on paper: fair-glitter.js)
 */
export function leafPiles(S, piles, ground, free, kind = {}) {
  const SHAPE = kind.shape || LEAF,
    COLS = kind.cols || LEAVES,
    FALL = kind.fall || 0.55;
  const R = rng(4711),
    geo = card(SHAPE, 0.006, paper(COLS[0])).geometry,
    leaves = [];
  const UNDER = 0.75; // (how many more lie at the bottom, for each one of the heap)
  piles.forEach(([px, pz, n, size = 1], pile) => {
    for (let i = 0; i < n * (1 + UNDER); i++) {
      const low = i >= n;
      // a heap: most leaves near the middle, the top ones high on the mound
      const a = R() * 6.283,
        r = Math.sqrt(R()) * (low ? 0.8 : 0.95),
        x = px + Math.cos(a) * r * 0.62 * size,
        z = pz + Math.sin(a) * r * 0.44 * size,
        top = 0.2 * (kind.tall || 1) * Math.min(size, 2.2) * (1 - r * r), // (a wide heap is not a hill)
        home = {
          x,
          z,
          y: ground(x, z) + 0.012 + (low ? top * 0.4 * R() : top * (0.4 + 0.6 * R())),
          rx: -Math.PI / 2 + (R() - 0.5) * (low ? 0.3 : 0.5 + top * 4),
          ry: (R() - 0.5) * 0.4,
          rz: R() * 6.283
        };
      leaves.push({
        ...home,
        home,
        vx: 0,
        vy: 0,
        vz: 0,
        spin: [0, 0, 0],
        ph: R() * 6.283,
        s: 1.9 + R() * 0.7,
        // (the bottom of a heap of leaves lies in the shade: mostly its darkest paper)
        col: low && !kind.cols && R() < 0.6 ? COLS.length - 1 : Math.floor(R() * COLS.length),
        flying: false,
        back: null, // (on its way back into its heap: the hedgehog's leaves, woodland.js)
        gone: !!kind.away, // (not there: a heap that has yet to be put down)
        stuck: false,
        wet: null, // (afloat on a puddle in the rain: rain.js, through S.puddle)
        pile
      });
    }
  });
  const meshes = COLS.map((c, k) => {
    const m = paper(c),
      im = new THREE.InstancedMesh(geo, [m, m], leaves.filter(l => l.col === k).length);
    im.userData.live = true; // (moves: never glued with the set's still paper)
    im.receiveShadow = true;
    im.castShadow = false;
    im.frustumCulled = false;
    S.root.add(im);
    return im;
  });
  const slot = leaves.map(l => leaves.filter(o => o.col === l.col).indexOf(l));
  // the heaps: where, how many leaves, how wide, and whether something under it makes it tremble
  const heaps = piles.map(([px, pz, , size = 1], i) => ({
    n: leaves.filter(l => l.pile === i).length,
    px,
    pz,
    size,
    shiver: 0
  }));
  const inHeap = (l, p) => !l.flying && !l.back && !l.gone && Math.hypot((l.x - p.px) / (0.7 * p.size), (l.z - p.pz) / (0.5 * p.size)) < 1;
  let clock = 0,
    look = 0;
  const o = new THREE.Object3D();
  const draw = () => {
    leaves.forEach((l, i) => {
      // (a heap with something under it trembles)
      const { shiver, at } = heaps[l.pile],
        sh = shiver && !l.flying && !l.back && (!at || Math.hypot(l.x - at[0], l.z - at[1]) < 0.7) ? shiver : 0;
      o.position.set(l.x, l.y + (sh ? 0.012 * sh * Math.sin(clock * 23 + i) : 0), l.z);
      o.rotation.set(l.rx, l.ry, l.rz + (sh ? 0.12 * sh * Math.sin(clock * 17 + i * 1.7) : 0));
      o.scale.setScalar(l.gone || (l.back?.from && l.back.t <= 0) ? 0 : l.s);
      o.updateMatrix();
      meshes[l.col].setMatrixAt(slot[i], o.matrix);
    });
    for (const im of meshes) im.instanceMatrix.needsUpdate = true;
  };
  draw();

  // who kicks: her, the unicorn on its own feet, her sister when she is out playing (not when she hides: flying leaves would
  // tell where). Each one's last spot gives its speed
  const last = new Map();
  let rustle = 0,
    kicks = 0;
  const kick = (l, dx, dz, speed) => {
    const hard = Math.min(1, speed / 2.2),
      side = (R() - 0.5) * 1.4,
      up = 1.4 + R() * 1.3 + (l.y - ground(l.x, l.z)) * 5;
    l.flying = true;
    l.vx = dx * (0.5 + R() * 1.1) * (0.6 + hard) - dz * side;
    l.vz = dz * (0.5 + R() * 1.1) * (0.6 + hard) + dx * side;
    l.vy = up * (0.7 + 0.5 * hard);
    l.spin = [(R() - 0.5) * 14, (R() - 0.5) * 8, (R() - 0.5) * 12];
    kicks++;
  };
  const still = l => !l.flying && !l.back && !l.gone && !l.stuck;
  return {
    /** heap i is put down at (x, z): it comes pouring out of `from` ([x, y, z], or a function that says where that is by then), the bottom first,
     *  in `secs` seconds. Whatever was left of it elsewhere is gone */
    put(i, x, z, from, secs = 1.26) {
      const h = heaps[i],
        mine = leaves.filter(l => l.pile === i);
      mine.forEach((l, k) => {
        const q = l.home,
          up = q.y - ground(q.x, q.z);
        q.x += x - h.px;
        q.z += z - h.pz;
        q.y = ground(q.x, q.z) + up;
        // (the bottom ones are last in the list)
        const wait = (mine.length - 1 - k) / mine.length;
        const [fx, fy, fz] = typeof from === 'function' ? from() : from;
        Object.assign(l, { gone: false, stuck: false, flying: false, wet: null, x: fx, y: fy, z: fz });
        l.back = { x: fx, y: fy, z: fz, rz: l.rz, t: (-wait * secs) / 0.42, d: 0.42, from };
      });
      h.px = x;
      h.pz = z;
      draw();
    },
    /** something comes down at (x, z): every leaf within `r` flies up and out from there, of whichever heap */
    puff(x, z, r) {
      let n = 0;
      for (const l of leaves) {
        if (!still(l)) continue;
        const dx = l.x - x + (R() - 0.5) * 0.3,
          dz = l.z - z + (R() - 0.5) * 0.3,
          d = Math.hypot(dx, dz) || 1;
        if (Math.hypot(l.x - x, l.z - z) > r) continue;
        kick(l, dx / d, dz / d, 1.4 + R() * 1.4);
        n++;
      }
      if (n) (kind.sound || (() => S.sfx.tread('leaves')))();
      return n;
    },
    /** the leaves for which test(x, z) holds are there no longer */
    gone(test) {
      let n = 0;
      for (const l of leaves) if (!l.gone && test(l.x, l.z)) Object.assign(l, { gone: true, stuck: false, flying: false, back: null, wet: null }), n++;
      if (n) draw();
    },
    /** leaf number k (any number), if it lies still: [x, y, z], or null */
    some(k) {
      const l = leaves[k % leaves.length];
      return !l.gone && !l.flying && !l.back ? [l.x, l.y, l.z] : null;
    },
    count: () => ({ lie: leaves.filter(still).length, stuck: leaves.filter(l => l.stuck).length, fly: leaves.filter(l => l.flying).length }),
    /** how full heap i is (0..1) */
    heap: i => leaves.filter(l => l.pile === i && inHeap(l, heaps[i])).length / heaps[i].n,
    /** everything in heap i flies up and out from its middle (the hedgehog jumping out); `at`, `r`: only round that spot;
     *  `share`: only so much of it; `hard`: how much higher and further than a kick (a jump into the farm's hay) */
    burst(i, at, r = 1, { share = 1, hard = 1 } = {}) {
      const h = heaps[i],
        p = { ...h, ...(at && { px: at[0], pz: at[1] }) };
      for (const l of leaves) {
        if (!inHeap(l, h) || (at && Math.hypot(l.x - at[0], l.z - at[1]) > r)) continue;
        if (share < 1 && R() > share) continue;
        const dx = l.x - p.px + (R() - 0.5) * 0.2,
          dz = l.z - p.pz + (R() - 0.5) * 0.2,
          d = Math.hypot(dx, dz) || 1;
        kick(l, dx / d, dz / d, 1.2 + R() * 1.6);
        if (hard !== 1) {
          l.vy = Math.min(l.vy * hard, 4.6);
          l.vx *= Math.sqrt(hard);
          l.vz *= Math.sqrt(hard);
        }
      }
      h.shiver = 0;
      draw();
    },
    /** heap i's own leaves lying within `reach` skitter back into it over the ground, as if pulled in from under it (`quick`: so many times as fast) */
    gather(i, reach = 5, quick = 1) {
      const p = heaps[i];
      let n = 0;
      for (const l of leaves) {
        if (l.pile !== i || l.flying || l.back || Math.hypot(l.x - p.px, l.z - p.pz) > reach) continue;
        if (Math.hypot(l.x - l.home.x, l.z - l.home.z) < 0.05) continue;
        l.back = { x: l.x, z: l.z, y: l.y, rz: l.rz, t: -R() * 0.5, d: (0.7 + R() * 0.7) / quick };
        n++;
      }
      return n;
    },
    /** heap i's own leaves lying within r of x, z skitter back into it (a gnome's rake: tidygnomes.js); gives how many */
    sweep(i, x, z, r) {
      let n = 0;
      for (const l of leaves) {
        if (l.pile !== i || l.flying || l.back || Math.hypot(l.x - x, l.z - z) > r) continue;
        if (Math.hypot(l.x - l.home.x, l.z - l.home.z) < 0.05) continue;
        l.back = { x: l.x, z: l.z, y: l.y, rz: l.rz, t: -R() * 0.3, d: 0.6 + R() * 0.5 };
        n++;
      }
      return n;
    },
    /** the leaf of heap i nearest x, z that lies outside it, for which ok(x, z) holds: [x, z], or null */
    stray(i, x, z, ok = () => true) {
      let best = null,
        bd = 1e9;
      for (const l of leaves) {
        if (l.pile !== i || l.flying || l.back || inHeap(l, heaps[i])) continue;
        const d = Math.hypot(l.x - x, l.z - z);
        if (d < bd && ok(l.x, l.z)) [best, bd] = [[l.x, l.z], d];
      }
      return best;
    },
    /** how many of heap i's leaves are in the air, and how many on their way back */
    aloft: i => leaves.filter(l => l.pile === i && l.flying).length,
    coming: i => leaves.filter(l => l.pile === i && l.back).length,
    /** heap i trembles (something is hiding in it) or lies still; `at`: only round that spot */
    shiver(i, on, at = null) {
      heaps[i].shiver = on ? 1 : 0;
      heaps[i].at = at;
    },
    /** (for tests) n of heap i's leaves fall from a little above x, z (the world's measure) */
    drop(i, x, z, n = 4) {
      const [ox, oz] = S.at([0, 0]);
      for (const l of leaves.filter(l => l.pile === i && !l.flying).slice(0, n)) {
        Object.assign(l, { x: x - ox + (R() - 0.5) * 0.4, z: z - oz + (R() - 0.5) * 0.3, flying: true, vx: 0, vz: 0, vy: 0 });
        l.y = ground(l.x, l.z) + 0.8;
        l.spin = [2, 1, 3];
      }
    },
    state: () => ({
      afloat: leaves.filter(l => l.wet).length,
      flying: leaves.filter(l => l.flying).length,
      kicks,
      piles: piles.map(([x, z]) => S.at([x, z])),
      left: heaps.map((p, i) => leaves.filter(l => l.pile === i && inHeap(l, p)).length / p.n),
      leaves: leaves.map(l => [+l.x.toFixed(2), +l.z.toFixed(2)])
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      clock += dt;
      const [ox, oz] = S.at([0, 0]);
      const zus = S.zus?.();
      const movers = [S.girl, S.uni, zus && zus.out && !zus.hiding ? zus : null].filter(Boolean);
      let moved = false,
        kicked = 0;
      rustle -= dt;
      for (const f of movers) {
        const x = f.x - ox,
          z = f.z - oz,
          was = last.get(f);
        last.set(f, [x, z]);
        if (!was || !dt) continue;
        const dx = x - was[0],
          dz = z - was[1],
          d = Math.hypot(dx, dz),
          speed = d / dt;
        // (a jump in place, a ride or a cut: not a step through the leaves)
        if (speed < 0.35 || speed > 9 || Math.abs(f.y - ground(x, z)) > 0.35) continue;
        const reach = f === S.uni ? 0.42 : 0.3;
        for (const l of leaves) {
          if (!still(l) || l.wet || Math.abs(l.x - x) > reach || Math.abs(l.z - z) > reach) continue;
          if (Math.hypot(l.x - x, l.z - z) > reach) continue;
          kick(l, dx / d, dz / d, speed);
          kicked++;
        }
      }
      if (kicked && rustle <= 0) {
        (kind.sound || (() => S.sfx.tread('leaves')))();
        rustle = 0.35;
      }
      for (const l of leaves) {
        if (!l.flying) continue;
        moved = true;
        l.ph += dt;
        // paper in the air: it rises on the kick, slows hard, and comes down slowly, rocking side to side as it goes
        l.vy -= (kind.fall ? 7 : 4.5) * dt;
        const drag = Math.exp(-2.2 * dt);
        l.vx *= drag;
        l.vz *= drag;
        if (l.vy < -FALL) l.vy = -FALL - 0.1 * Math.sin(l.ph * 2.3);
        const sway = l.vy < 0 ? Math.sin(l.ph * 4.2) * 0.55 : 0;
        const nx = l.x + (l.vx + sway * Math.cos(l.rz)) * dt,
          nz = l.z + (l.vz + sway * Math.sin(l.rz)) * dt;
        if (free(nx, nz)) {
          l.x = nx;
          l.z = nz;
        } else {
          l.vx *= -0.3;
          l.vz *= -0.3;
        }
        l.y += l.vy * dt;
        const spinDown = l.vy < 0 ? 0.6 : 1;
        l.rx += l.spin[0] * dt * spinDown;
        l.ry += l.spin[1] * dt * spinDown;
        l.rz += l.spin[2] * dt * spinDown;
        const floor = ground(l.x, l.z) + 0.012;
        if (l.vy < 0 && l.y <= floor) {
          // it settles flat, as paper does, at whatever turn it came down with
          l.y = floor + R() * 0.006;
          l.flying = false;
          l.rx = -Math.PI / 2 + (R() - 0.5) * 0.3;
          l.ry = (R() - 0.5) * 0.2;
          l.stuck = !!kind.land?.(l.x, l.z, l.col);
        }
      }
      // a leaf in a puddle floats on it and bobs, and is pushed along by whoever wades past; it lies down on the ground
      // again when the puddle dries. (Every so often each leaf lying still looks whether a puddle has come up under it)
      const pud = S.puddle;
      if (pud && (look -= dt) <= 0) {
        look = 0.4;
        for (const l of leaves) if (still(l) && !l.wet && pud(l.x + ox, l.z + oz)) l.wet = { vx: 0, vz: 0 };
      }
      for (const l of leaves) {
        const w = l.wet;
        if (!w) continue;
        const p = pud && pud(l.x + ox, l.z + oz);
        moved = true;
        if (!p || l.flying || l.back) {
          l.wet = null;
          if (!l.flying && !l.back) l.y = ground(l.x, l.z) + 0.012;
          continue;
        }
        for (const f of movers) {
          const fx = f.x - ox - l.x,
            fz = f.z - oz - l.z,
            d = Math.hypot(fx, fz);
          if (d < 0.75 && d > 0.01 && f.walking) {
            w.vx -= (fx / d) * (0.75 - d) * 3 * dt;
            w.vz -= (fz / d) * (0.75 - d) * 3 * dt;
          }
        }
        w.vx *= Math.exp(-1.6 * dt);
        w.vz *= Math.exp(-1.6 * dt);
        const nx = l.x + w.vx * dt,
          nz = l.z + w.vz * dt;
        // (it stays on the water: at the edge it stops)
        if (pud(nx + ox, nz + oz)) {
          l.x = nx;
          l.z = nz;
        } else w.vx = w.vz = 0;
        const sp = Math.hypot(w.vx, w.vz);
        l.y = p.y + 0.07 + 0.008 * Math.sin(clock * 2.4 + l.ph) + Math.min(0.02, sp * 0.03) * Math.sin(clock * 9 + l.ph);
        l.rz += (0.15 * Math.sin(clock * 0.7 + l.ph) + sp * 1.5) * dt;
        l.rx = -Math.PI / 2 + 0.06 * Math.sin(clock * 2.1 + l.ph);
      }
      for (const l of leaves) {
        const b = l.back;
        if (!b) continue;
        moved = true;
        b.t += dt / b.d;
        if (b.t <= 0) {
          if (typeof b.from === 'function') [b.x, b.y, b.z] = b.from();
          continue;
        }
        const k = Math.min(1, b.t),
          e = k * k * (3 - 2 * k),
          h = l.home;
        // over the ground in little hops, turning as it goes, onto its place in the heap
        l.x = b.x + (h.x - b.x) * e;
        l.z = b.z + (h.z - b.z) * e;
        l.y = b.from ? b.y + (h.y - b.y) * k * k + Math.sin(k * Math.PI) * 0.12 : b.y + (h.y - b.y) * e + Math.abs(Math.sin(k * Math.PI * 3)) * 0.06 * (1 - k);
        l.rz = b.rz + (h.rz - b.rz) * e + Math.sin(k * Math.PI) * 1.2;
        l.rx = h.rx;
        l.ry = h.ry;
        if (k >= 1) l.back = null;
      }
      if (moved || kicked || heaps.some(p => p.shiver)) draw();
    }
  };
}
