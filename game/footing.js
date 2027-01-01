// What is drawn standing on the ground is solid (Oscar, 2026-12-23: "i still encounter a lot of buildings/fences/poles/whatnot
// that we can sort of (partly) walk through ... maybe we can fix this once and for all everywhere", and "do u really need to
// fix by hand all individual things? how do we prevent it for future things").
//
// Until then each thing's solid was typed in beside its drawing (S.solid, S.wall), and a thing without one was thin air.
// Here the shape comes from the drawing: every piece of a set that stands between her knees and her neck, above the floor
// it stands on, fills the cells of a fine grid, and her card's whole width is held against that grid (`hits`). Nobody has to
// say anything for a new thing to be solid. What she is meant to walk through says so: `userData.walkIn = true` on it or on
// the group it is in (tall grass, ferns, a leaf pile, a bead curtain).
//   - Land is no thing: a slab whose top is a floor is ground.
//   - What moves (a group marked `live`: a gate, a cart) is solid while it stands still, where it stands, and not while it
//     moves. A gate that swings open takes its solid along.
//   - Trees keep their own round solid at the trunk: their crowns are cards that turn to the camera.
// S.solid and S.wall stay for what is not drawn, or must be wider than it looks.
import { THREE } from './kit.js';

// a cell's width; from how high above the floor something is in her way (lower: a kerb, a rug, a flower), and up to where
const C = 0.1,
  LOW = 0.3,
  HIGH = 0.85,
  NEAR = 3.5;
const key = (x, z) => Math.round(x / C) * 100003 + Math.round(z / C);
const A = new THREE.Vector3(),
  B = new THREE.Vector3(),
  D = new THREE.Vector3(),
  AT = new THREE.Vector3();

/** P: { floors(s, x, z): the heights of the floors of set s there; range(s): the lowest and the highest of them;
 *  her(): [x, z] where she is; tell(s, mesh, cells): for the check, whose cells these are } */
export function makeFooting(P) {
  const grids = new Map(); // set -> { cells, live, job }
  const seen = m => {
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    return mats.some(q => q && q.visible !== false && q.opacity > 0.05 && q.colorWrite !== false);
  };

  // the floors at a cell, looked up once per filling
  const ROUND = [
    [0.2, 0],
    [-0.2, 0],
    [0, 0.2],
    [0, -0.2],
    [0.4, 0],
    [-0.4, 0],
    [0, 0.4],
    [0, -0.4]
  ];
  // (a lawn has one height: its hundred thousands of cells share one list, or those lists are 100 MB just when a new island is first drawn)
  const floorsOf = s => {
    const memo = new Map(),
      here = new Map(),
      level = new Map();
    const raw = (x, z) => {
      const k = key(x, z);
      let f = here.get(k);
      if (f === undefined) {
        f = P.floors(s, x, z);
        if (f.length === 1) {
          if (!level.has(f[0])) level.set(f[0], f);
          f = level.get(f[0]);
        }
        here.set(k, f);
      }
      return f;
    };
    return (x, z) => {
      const k = key(x, z);
      let f = memo.get(k);
      if (f === undefined) {
        f = raw(x, z);
        // (a thing on a hole in the floor, a house cut out of the lawn: it stands on what lies round it)
        for (let i = 0; !f.length && i < 8; i++) f = raw(x + ROUND[i][0], z + ROUND[i][1]);
        memo.set(k, f);
      }
      return f;
    };
  };
  /** the cells mesh `m` fills: [key, floor's height, key, floor's height, ...] */
  const fill = (m, floors, up) => {
    const job = filling(m, floors, up);
    for (;;) {
      const r = job.next();
      if (r.done) return r.value;
    }
  };
  /** (the same, a few triangles at a time: a wood's whole floor of litter can be one mesh) */
  function* filling(m, floors, up = 0) {
    // (its own: others are filled while this one waits)
    const A = new THREE.Vector3(),
      B = new THREE.Vector3(),
      D = new THREE.Vector3();
    const pos = m.geometry.attributes.position,
      uv = m.geometry.attributes.uv,
      idx = m.geometry.index,
      n = idx ? idx.count : pos.count,
      mat = Array.isArray(m.material) ? m.material[0] : m.material,
      // (a drawing on a sheet: its cut-away margins are not there)
      sheet = mat.alphaTest > 0 && uv,
      [lo, hi] = floors.range,
      out = [],
      had = new Set();
    let work = 0;
    for (let i = 0; i + 2 < n; i += 3) {
      if (++work > 400) {
        work = 0;
        yield;
      }
      const ia = idx ? idx.getX(i) : i,
        ib = idx ? idx.getX(i + 1) : i + 1,
        ic = idx ? idx.getX(i + 2) : i + 2;
      A.fromBufferAttribute(pos, ia).applyMatrix4(m.matrixWorld);
      B.fromBufferAttribute(pos, ib).applyMatrix4(m.matrixWorld);
      D.fromBufferAttribute(pos, ic).applyMatrix4(m.matrixWorld);
      A.y -= up;
      B.y -= up;
      D.y -= up;
      const top = Math.max(A.y, B.y, D.y),
        low = Math.min(A.y, B.y, D.y);
      if (top < lo + LOW || low > hi + HIGH) continue;
      const f0 = floors(A.x, A.z),
        long = Math.sqrt(Math.max(A.distanceToSquared(B), A.distanceToSquared(D), B.distanceToSquared(D)));
      // (a small piece well under or over the band where it stands: most of them)
      if (long < 0.5 && f0.length) {
        let off = true;
        for (let n = 0; off && n < f0.length; n++) off = top < f0[n] - 0.2 || low > f0[n] + HIGH + 0.4;
        if (off) continue;
      }
      const s = Math.min(400, Math.max(1, Math.ceil(long / (C * 0.8))));
      for (let u = 0; u <= s; u++) {
        work += (s - u) / 4;
        if (work > 400) {
          work = 0;
          yield;
        }
        for (let w = 0; w <= s - u; w++) {
          const p = u / s,
            q = w / s,
            y = A.y + (B.y - A.y) * p + (D.y - A.y) * q;
          if (sheet) {
            const t = uv.getX(ia) + (uv.getX(ib) - uv.getX(ia)) * p + (uv.getX(ic) - uv.getX(ia)) * q;
            if (t < 0.15 || t > 0.85) continue;
          }
          const x = A.x + (B.x - A.x) * p + (D.x - A.x) * q,
            z = A.z + (B.z - A.z) * p + (D.z - A.z) * q;
          const there = floors(x, z);
          for (let n = 0; n < there.length; n++) {
            const h = there[n];
            if (y > h + LOW && y < h + HIGH) {
              const k = key(x, z);
              if (!had.has(k)) {
                had.add(k);
                out.push(k, h);
              }
              break;
            }
          }
        }
      }
    }
    return out;
  }
  /** land: a slab she can stand on */
  const box = new THREE.Box3();
  function ground(m, floors, up = 0) {
    if (m.userData.slab === undefined) return false;
    box.setFromObject(m);
    const y = box.max.y,
      pos = m.geometry.attributes.position;
    if (y - up < floors.range[0] - 0.12 || y - up > floors.range[1] + 0.12) return false;
    let on = 0,
      all = 0;
    // (points well inside it: its top's triangles' middles)
    for (let i = 0; i + 2 < pos.count && all < 80; i += 3) {
      A.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      B.fromBufferAttribute(pos, i + 1).applyMatrix4(m.matrixWorld);
      D.fromBufferAttribute(pos, i + 2).applyMatrix4(m.matrixWorld);
      if (Math.min(A.y, B.y, D.y) < y - 0.01) continue;
      AT.copy(A).add(B).add(D).divideScalar(3);
      all++;
      if (floors(AT.x, AT.z).some(h => Math.abs(h - y + up) < 0.12)) on++;
    }
    // (marked for the check, tests/t-paper-solid.mjs)
    return (m.userData.land = on > 1 && on > all * 0.08);
  }
  function collect(s) {
    // (a place seen flat from the side, the moon or the deep sea: its ground is itself an upright card)
    if (s.sideOn) return { still: [], live: [] };
    const still = [],
      live = [],
      trees = new Set(s.trees.map(t => t.g));
    const walk = (o, moves) => {
      if (o.userData.walkIn || trees.has(o) || o.name === 'far trees' || o.name === 'sea') return;
      if (o.name === 'baked') return;
      // (a piece glued into another is hidden, but it is where the glued one shows it)
      if (!o.visible && !o.userData.baked && !moves) return;
      moves = moves || !!o.userData.live;
      if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry.attributes.position && seen(o))
        (moves ? live : still).push(o);
      for (const c of o.children) walk(c, moves);
    };
    for (const o of s.root.children) walk(o, false);
    return { still, live };
  }
  // the still things of a set, a few at a time
  function* build(s, g) {
    // (an island out of sight sleeps: its pieces' places are worked out first)
    s.root.updateMatrixWorld(true);
    // (the candy island before it rises lies under the sea, and its floors are where they will be)
    const up = s.root.position.y,
      { still, live } = collect(s),
      floors = floorsOf(s);
    floors.range = g.range = P.range(s);
    yield;
    // (what stands nearest to her first: a wood takes a phone a while)
    const [hx, hz] = P.her(),
      far = new Map();
    for (const m of still) {
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      AT.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld);
      far.set(m, Math.hypot(AT.x - hx, AT.z - hz));
    }
    still.sort((a, b) => far.get(a) - far.get(b));
    yield;
    for (const m of still) {
      box.setFromObject(m);
      if (box.max.y - up < g.range[0] + LOW || box.min.y - up > g.range[1] + HIGH) continue;
      if (!ground(m, floors, up)) {
        const f = yield* filling(m, floors, up);
        for (let i = 0; i < f.length; i += 2) {
          const l = g.cells.get(f[i]);
          if (l === undefined) g.cells.set(f[i], f[i + 1]);
        }
        if (P.tell && f.length) P.tell(s, m, f);
      }
      yield;
    }
    for (const m of live) {
      if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
      g.live.push({ m, was: new Float32Array(16), rest: 0, f: null, shown: false, fresh: true });
    }
    g.done = true;
  }
  function gridOf(s) {
    let g = grids.get(s);
    if (!g) {
      grids.set(s, (g = { cells: new Map(), moving: new Map(), live: [], done: false }));
      g.job = build(s, g);
    }
    return g;
  }
  const shownNow = (m, s) => {
    if (!m.visible && !m.userData.baked) return false;
    for (let o = m.parent; o && o !== s.root; o = o.parent) if (!o.visible) return false;
    return true;
  };
  const drop = (g, e) => {
    if (!e.f) return;
    for (let i = 0; i < e.f.length; i += 2) {
      const l = g.moving.get(e.f[i]);
      if (!l) continue;
      const k = l.indexOf(e.f[i + 1]);
      if (k >= 0) l.splice(k, 1);
      if (!l.length) g.moving.delete(e.f[i]);
    }
    e.f = null;
  };
  /** the things that move near (x, z): solid where they rest. `who`: [x, z] of those who walk: nothing turns solid on them */
  function settle(s, x, z, who, all) {
    const g = grids.get(s);
    if (!g || !g.done || !g.live.length) return;
    const floors = floorsOf(s);
    floors.range = g.range;
    for (const e of g.live) {
      const w = e.m.matrixWorld.elements,
        r =
          e.m.geometry.boundingSphere.radius *
            Math.max(Math.hypot(w[0], w[1], w[2]), Math.hypot(w[4], w[5], w[6]), Math.hypot(w[8], w[9], w[10])) +
          0.1;
      AT.copy(e.m.geometry.boundingSphere.center).applyMatrix4(e.m.matrixWorld);
      if (!all && !e.f && Math.hypot(AT.x - x, AT.z - z) > r + NEAR) continue;
      const shown = shownNow(e.m, s);
      let moved = e.fresh || shown !== e.shown;
      e.fresh = false;
      e.shown = shown;
      // (a breath of wind is no moving: 3 hundredths, a degree or two)
      for (let i = 0; i < 12 && !moved; i++) moved = Math.abs(w[i] - e.was[i]) > 0.04;
      for (let i = 12; i < 15 && !moved; i++) moved = Math.abs(w[i] - e.was[i]) > 0.04;
      if (moved) {
        e.was.set(w);
        e.rest = 0;
        drop(g, e);
        if (!all) continue;
      }
      if (e.f || !shown || (++e.rest < 5 && !all)) continue;
      const f =
          e.m.userData.slab !== undefined && ground(e.m, floors, s.root.position.y)
            ? []
            : fill(e.m, floors, s.root.position.y),
        own = new Set(f.filter((_, i) => i % 2 === 0));
      // (someone stands in it, or holds it: not yet)
      if (
        who.some(([a, b]) => {
          for (let d = -0.4; d <= 0.4; d += 0.1)
            for (let c = -0.2; c <= 0.2; c += 0.1) if (own.has(key(a + d, b + c))) return true;
          return false;
        })
      )
        continue;
      e.f = f;
      for (let i = 0; i < f.length; i += 2) {
        const l = g.moving.get(f[i]);
        if (l) l.push(f[i + 1]);
        else g.moving.set(f[i], [f[i + 1]]);
      }
      if (P.tell && f.length) P.tell(s, e.m, f);
    }
  }
  const at = (g, x, z, h, still) => {
    const k = key(x, z),
      c = g.cells.get(k);
    if (c !== undefined && Math.abs(c - h) < 0.4) return true;
    const l = !still && g.moving.get(k);
    return !!l && l.some(v => Math.abs(v - h) < 0.4);
  };
  return {
    /** how much of a card `half` wide to either side, standing at (x, z) on a floor at h and turned `yaw`, is in something:
     *  0 nothing. `wide`: a unicorn under her, this much to either side; what only touches her there on both sides at once
     *  is a narrow way, and she squeezes through. `still`: only what never moves (a car asks for itself, and it is drawn) */
    hits(s, x, z, h, half, yaw = 0, wide = 0, still = false) {
      const g = grids.get(s);
      if (!g) return 0;
      const cx = Math.cos(yaw),
        cz = -Math.sin(yaw);
      let n = at(g, x, z, h, still) ? 1 : 0,
        left = 0,
        right = 0;
      for (let d = C; d <= half + 0.001; d += C / 2) {
        if (at(g, x + cx * d, z + cz * d, h, still)) n++;
        if (at(g, x - cx * d, z - cz * d, h, still)) n++;
      }
      for (let d = half + C; d <= wide + 0.001; d += C / 2) {
        if (at(g, x + cx * d, z + cz * d, h, still)) right++;
        if (at(g, x - cx * d, z - cz * d, h, still)) left++;
      }
      return n + (left && right ? 0 : left + right);
    },
    /** every frame: a little more of what is still to be done (`first`: the set she is on), at most `ms` */
    step(sets, first, ms = 3) {
      const t0 = performance.now();
      for (const s of [first, ...sets]) {
        const g = gridOf(s);
        while (!g.done) {
          g.job.next();
          if (performance.now() - t0 > ms) return false;
        }
      }
      return true;
    },
    settle,
    ready: s => !!grids.get(s)?.done,
    forget: s => grids.delete(s),
    cells: s => grids.get(s)
  };
}
