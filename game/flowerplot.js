// The village's flower garden (docs/islands/dorp-market-garden-plan.md, 2026-12-22): heaps of dug earth along a path, to
// plant flowers in, and what the flowers do that stand there.
//   an empty heap    with a flower in her hand (one she made, ownflower.js, or any she picked): she plants it. It shoots up
//                    in three pops, taller than she is; the more rings of petals, the taller. With empty hands the earth
//                    only crumbles a little
//   a flower         a tap, and it plays, each after the petals on its outside: round ones bounce, pointed ones whirl,
//                    hearts send hearts up, bells ring (each paper its own note, so a row of them is a tune), and so on.
//                    Someone walking past close by sets it going softly, and it leans aside
//   planting over it with another flower in her hand they change places
//   pulled up        a finger that draws it upward stretches it, and pop: it is in her hand
// What stands where is kept in S.gear.tuin.spots, a kind and a variant for each heap.
import { THREE, paper, blob, slab } from './kit.js';
import { flowerFrom, headOf, doesOf, inHand, paperOf, STALK } from './ownflower.js';
import { holdOf } from './cardfield.js';
import { movers } from './walkfx.js';

const NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
/** a head's width in the world, and how tall the stalk is under it for one ring, two and three */
const HEAD = 1.02,
  TALL = [0.95, 1.3, 1.65];

/** spots: [[x, z], ...] in the set's measure; o: { y, bunch, first: { index: word }, taken } (taken: the index of a heap where
 *  somebody stands: nothing is planted in it) */
export function flowerGarden(S, spots, o) {
  const { girl, sfx } = S,
    { y, bunch } = o,
    EARTH = paper('#8d6748'),
    CRUMB = paper('#a37c58'),
    plane = new THREE.PlaneGeometry(1, 1),
    foot = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0),
    blank = new THREE.MeshBasicMaterial({ visible: false });
  let seen = null,
    planted = 0,
    pulled = 0,
    played = 0;
  const card = (geo, parent) => {
    const m = new THREE.Mesh(geo, blank);
    m.castShadow = true;
    m.userData.live = true;
    parent.add(m);
    return m;
  };
  const plots = spots.map(([x, z], i) => {
    const [wx, wz] = S.at([x, z]),
      g = new THREE.Group(),
      heap = new THREE.Group(),
      top = new THREE.Group();
    heap.add(slab(blob(0, 0, 0.36, 0.26, 300 + i, 22, 0.09), 0.05, 0.05, EARTH, EARTH));
    heap.add(slab(blob(0.02, -0.02, 0.2, 0.14, 330 + i, 16, 0.12), 0.09, 0.05, CRUMB, EARTH));
    heap.position.set(x, y, z);
    heap.userData.live = true;
    g.position.set(x, y + 0.06, z);
    g.userData.live = true;
    g.visible = false;
    S.root.add(heap, g);
    const stem = card(foot, g);
    g.add(top);
    const head = card(plane, top);
    head.position.z = 0.03;
    const p = {
      i,
      x,
      z,
      wx,
      wz,
      g,
      heap,
      stem,
      top,
      head,
      has: null,
      v: 0,
      does: 'bounce',
      own: null,
      high: 0,
      grow: 1,
      pops: 3,
      spin: 0,
      turn: 0,
      t: 9,
      bend: 0,
      bendV: 0,
      sq: 0,
      sqV: 0,
      pull: 0,
      near: false,
      crumb: 0
    };
    if (i !== o.taken) S.tap(heap, () => use(p));
    S.drag(g, {
      start(cx, cy) {
        if (S.playing() || !p.has || p.grow < 1) return false;
        p.from = [cx, cy];
        p.pull = 0;
        return true;
      },
      move(cx, cy) {
        if (!p.from) return;
        const up = p.from[1] - cy;
        p.pull = Math.max(0, Math.min(1, (up - 10) / 110));
        if (p.pull >= 1) {
          p.from = null;
          p.pull = 0;
          pull(p);
        }
      },
      end(cx, cy) {
        if (!p.from) return;
        const [ax, ay] = p.from;
        p.from = null;
        if (p.pull > 0.12) {
          p.sqV = -p.pull * 9;
          p.pull = 0;
          sfx.boing();
        } else if (Math.hypot(cx - ax, cy - ay) < 14) use(p);
        p.pull = 0;
      },
      cancel() {
        p.from = null;
        p.pull = 0;
      }
    });
    return p;
  });

  /** flower `kind` (variant v) stands in plot p; `now`: already grown */
  function stand(p, kind, v, now) {
    const own = flowerFrom(kind);
    p.has = kind;
    p.v = v;
    p.own = own;
    p.grow = now ? 1 : 0;
    p.pops = now ? 3 : 0;
    p.spin = p.turn = 0;
    p.head.scale.set(1, 1, 1);
    p.top.position.set(0, 0, 0);
    if (own) {
      p.does = doesOf(kind);
      p.high = TALL[own.rings.length - 1] + ((p.i * 37) % 10) * 0.012;
      const s = paperOf('steel', STALK),
        h = paperOf('kop|' + kind, headOf(kind), 1.4);
      Object.assign(p.stem, { material: s.mat, customDepthMaterial: s.depth });
      Object.assign(p.head, { material: h.mat, customDepthMaterial: h.depth, visible: true });
      p.stem.scale.set((p.high * STALK.w) / STALK.h, p.high, 1);
      p.head.scale.setScalar(HEAD);
      p.top.position.y = p.high - 0.02;
    } else {
      // (a flower from the grass, as it was in her hand, half as big again)
      const D = holdOf(kind);
      if (!D) {
        p.has = null;
        p.g.visible = false;
        return;
      }
      const m = paperOf('hand|' + kind + '|' + v, { w: D.w, h: D.h, draw: g => D.draw(g, v) });
      p.does = 'bounce';
      p.high = D.size * 1.5;
      Object.assign(p.stem, { material: m.mat, customDepthMaterial: m.depth });
      p.stem.scale.set((p.high * D.w) / D.h, p.high, 1);
      p.head.visible = false;
    }
    p.g.visible = true;
  }
  const clear = p => {
    p.has = p.own = null;
    p.g.visible = false;
  };
  const load = () => {
    seen = S.gear.tuin;
    const list = seen && seen.spots;
    plots.forEach(p => {
      const q = p.i === o.taken ? null : list ? list[p.i] : o.first[p.i] && [o.first[p.i], 0];
      if (q) stand(p, q[0], q[1] || 0, true);
      else clear(p);
    });
  };
  const keep = () => {
    seen = S.gear.tuin = { ...(S.gear.tuin || {}), spots: plots.map(p => (p.has ? [p.has, p.v] : (p.i === o.taken && S.gear.tuin?.spots?.[p.i]) || 0)) };
    S.save();
  };
  const toHand = (kind, v) => {
    const D = inHand(kind);
    if (D) return D;
    const H = holdOf(kind),
      m = paperOf('hand|' + kind + '|' + v, { w: H.w, h: H.h, draw: g => H.draw(g, v) });
    return {
      kind,
      v,
      card(big) {
        const h = H.size * big,
          w = (h * H.w) / H.h,
          q = new THREE.Mesh(new THREE.PlaneGeometry(w, h).translate(0, h / 2, 0), m.mat),
          g = new THREE.Group();
        q.castShadow = true;
        q.customDepthMaterial = m.depth;
        g.add(q);
        Object.assign(g.userData, { h, w, card: true });
        return g;
      }
    };
  };

  const crumbs = p => {
    p.crumb = 0.35;
    sfx.rustle();
    S.confetti(p.wx, y + 0.12, p.wz, ['#8d6748', '#a37c58', '#6f4e36'], 6, undefined, 1);
  };
  function pull(p) {
    p.sqV = 6;
    S.walkBeside(
      p.wx,
      p.wz,
      () => {
        if (!p.has || S.hands.busy(bunch.me)) return;
        const f = toHand(p.has, p.v);
        clear(p);
        crumbs(p);
        sfx.pluck();
        bunch.add(p.wx, y, p.wz, f);
        pulled++;
        keep();
      },
      0.45,
      0.45
    );
  }
  function use(p) {
    if (S.playing()) return;
    if (!bunch.holds()) {
      if (p.has) play(p, 1);
      else crumbs(p);
      return;
    }
    S.walkBeside(
      p.wx,
      p.wz,
      () => {
        const f = bunch.takeOut();
        if (!f) return;
        const old = p.has && toHand(p.has, p.v);
        crumbs(p);
        stand(p, f.kind, f.v || 0, false);
        planted++;
        if (old) bunch.add(p.wx, y, p.wz, old);
        keep();
      },
      0.5,
      0.45
    );
  }

  /** the flower does what its petals do. k: 1 for a tap, less for someone walking by */
  function play(p, k) {
    if (p.grow < 1 || (k < 1 && p.t < 1.2)) return;
    const hx = p.wx,
      hy = y + p.high,
      hz = p.wz + 0.1,
      c = p.own ? p.own.rings[0].c : p.i % 8;
    p.t = 0;
    p.k = k;
    if (k === 1) played++;
    if (p.does === 'whirl') {
      p.spin = Math.max(p.spin, 15 * k);
      if (k === 1) sfx.whoosh();
    } else if (p.does === 'ring') sfx.note(NOTES[c] / 2);
    else if (p.does === 'rattle') {
      for (let i = 0; i < (k === 1 ? 5 : 2); i++) setTimeout(() => sfx.tick(), i * 70);
    } else if (p.does === 'hearts') {
      if (k === 1) sfx.pop();
      S.confetti(hx, hy + 0.2, hz, ['#f4a6c4', '#f8dde4', '#e98f8f'], k === 1 ? 10 : 3, S.heartGeo, 1.8);
    } else if (p.does === 'sparks') {
      if (k === 1) sfx.chime();
      S.confetti(hx, hy + 0.1, hz, ['#f2c65c', '#fcf8f1', '#ee9150'], k === 1 ? 14 : 4, S.starGeo, 2.6);
      p.spin = 3 * k;
    } else if (p.does === 'puff') {
      sfx.puff();
      S.confetti(hx, hy + 0.1, hz, ['#fcf8f1', '#e9e0d0', '#ffffff'], k === 1 ? 12 : 4, S.circleGeo, 1.3);
      p.sqV = 5 * k;
    } else if (p.does === 'fly') {
      if (k === 1) sfx.swish(2);
    } else {
      p.sqV = -7 * k;
      if (k === 1) sfx.boing();
    }
  }

  load();
  return {
    plots,
    state: () => ({
      has: plots.map(p => p.has),
      does: plots.map(p => (p.has ? p.does : null)),
      at: plots.map(p => [p.wx, p.wz]),
      free: plots.findIndex(p => !p.has && p.i !== o.taken),
      grown: plots.every(p => !p.has || p.grow >= 1),
      planted,
      pulled,
      played
    }),
    use: i => use(plots[i]),
    pull: i => pull(plots[i]),
    step({ dt }) {
      if (S.gear.tuin !== seen) load();
      if (!S.root.visible) return;
      dt = Math.min(dt, 0.05);
      const who = movers(S),
        [cx, cz] = S.camAt();
      for (const p of plots) {
        if (p.crumb > 0) {
          p.crumb = Math.max(0, p.crumb - dt);
          p.heap.scale.set(1 + 0.12 * Math.sin(p.crumb * 40) * p.crumb * 3, 1, 1);
        }
        if (!p.has) continue;
        p.t += dt;
        // three pops out of the earth
        if (p.grow < 1) {
          p.grow = Math.min(1, p.grow + dt / 1.5);
          const at = Math.min(3, Math.floor(p.grow * 3) + 1);
          if (at > p.pops) {
            p.pops = at;
            p.sqV = 5;
            sfx.pop();
            sfx.note(NOTES[at + 1]);
            if (at === 3)
              S.confetti(p.wx, y + p.high, p.wz + 0.1, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#fcf8f1'], 12, undefined, 2);
          }
        }
        const step3 = p.grow >= 1 ? 1 : [0.3, 0.62, 1][Math.max(0, p.pops - 1)],
          u = p.grow >= 1 ? 1 : Math.min(1, ((p.grow * 3) % 1) / 0.25),
          prev = p.grow >= 1 ? 1 : [0, 0.3, 0.62][Math.max(0, p.pops - 1)],
          size = prev + (step3 - prev) * u;
        // it leans aside for whoever walks past, and a soft touch sets it going
        let push = 0,
          near = false;
        for (const f of who) {
          const dx = p.wx - f.x,
            dz = p.wz - f.z,
            d = Math.hypot(dx, dz);
          if (d < 0.85 && f.walking) {
            // (far enough to be seen: they are tall, and one that hardly moves seems to stand in her way)
            push += (dx >= 0 ? 1 : -1) * Math.min(1, (0.85 - d) * 2) * 20;
            if (f === girl) near = true;
          }
        }
        if (near && !p.near) play(p, 0.35);
        p.near = near;
        p.bendV += (push - p.bend * 45 - p.bendV * 3.4) * dt;
        p.bend = Math.max(-0.5, Math.min(0.5, p.bend + p.bendV * dt));
        p.sqV += (-p.sq * 120 - p.sqV * 5) * dt;
        p.sq = Math.max(-0.35, Math.min(0.4, p.sq + p.sqV * dt));
        const sq = p.sq + p.pull * 0.35;
        p.g.rotation.set(0, Math.atan2(cx - p.wx, cz - p.wz) * 0.85, 0);
        p.g.rotation.z = -p.bend;
        p.g.scale.set(size * (1 - sq * 0.4), size * (1 + sq), size);
        if (!p.own) continue;
        // the head: it turns, swings, flaps or flies round after what it is
        p.spin *= Math.exp(-0.8 * dt);
        if (p.spin < 0.05) p.spin = 0;
        p.turn += p.spin * dt;
        const k = p.k || 0,
          fade = Math.max(0, 1 - p.t / 1.6);
        let rz = -p.turn,
          sx = 1,
          sy = 1,
          tx = 0,
          ty = 0;
        if (p.does === 'ring') rz = Math.sin(p.t * 11) * 0.55 * fade * k;
        else if (p.does === 'rattle') rz = Math.sin(p.t * 48) * 0.22 * fade * k;
        else if (p.does === 'hearts') sx = sy = 1 + 0.16 * Math.abs(Math.sin(p.t * 7)) * fade * k;
        else if (p.does === 'fly' && k > 0) {
          const T = k === 1 ? 3.2 : 0.9,
            q = Math.min(1, p.t / T),
            up = Math.sin(q * Math.PI);
          if (q < 1) {
            sx = 0.35 + 0.65 * Math.abs(Math.cos(p.t * 13));
            ty = up * (k === 1 ? 0.75 : 0.12);
            tx = Math.sin(q * Math.PI * 4) * 0.5 * up * (k === 1 ? 1 : 0);
            rz = -Math.cos(q * Math.PI * 4) * 0.35 * up;
          }
        }
        p.top.position.set(tx, p.high - 0.02 + ty, 0);
        p.head.rotation.z = rz;
        p.head.scale.set(HEAD * sx, HEAD * sy, 1);
      }
    }
  };
}
