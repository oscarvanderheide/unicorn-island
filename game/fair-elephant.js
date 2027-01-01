// The low hedge round the back and the sides of the ball bath in the garden of the fair, all of separate leaves (fair-leaves.js), with three
// animals clipped out of its top, evenly along it: an elephant, a giraffe and a snail (docs/islands/regenboog-garden.md). They look at her
// from the beginning. Here is the hedge and the elephant; the other two are in fair-hedgepals.js.
//   a tap       the trunk comes down into the balls and sucks them up; it swells. Up goes the trunk, and it sprays them
//               over the bath in a fountain: whoever stands in there gets the shower
//   once more   while it is busy: it takes more, and blows harder
//   and again   that is too much. It holds its breath, its cheeks shake, and it sneezes: balls all over the garden. They come back by
//               themselves (fair-bath.js)
//   white       before the surprise it is blank card: it rustles
// It stays where it is, also while she walks along behind it.
import { THREE, card, circlePts, paper, slab, whiteEdge } from './kit.js';
import { HEDGE, pitAt, pitTurn } from './fair-bath.js';
import { GREENS, UNDER, along, leaves, onCard, wider } from './fair-leaves.js';
import { hedgePals } from './fair-hedgepals.js';

const LEAF = GREENS[1],
  LIGHT = GREENS[3],
  DARK = UNDER,
  FOOT = 0.66,
  // the elephant: how large; how many balls it takes the first time, and how many more for each tap
  BIG = 0.8,
  FIRST = 26,
  MORE = 26;

export const soft = (p, n = 4) =>
  new THREE.CatmullRomCurve3(
    p.map(([a, b]) => new THREE.Vector3(a, b, 0)),
    true,
    'catmullrom',
    0.32
  )
    .getPoints(p.length * n)
    .slice(0, -1)
    .map(v => [v.x, v.y]);
export const oval = (x, y, rx, ry, n = 22) => circlePts(1, 41, n).map((_, i) => [x + Math.cos((i / n) * Math.PI * 2) * rx, y + Math.sin((i / n) * Math.PI * 2) * ry]);
/** a trunk along `path`, `a` thick at its root and `b` at its tip */
export const trunk = (path, a, b) => {
  const c = new THREE.CatmullRomCurve3(
      path.map(([x, y]) => new THREE.Vector3(x, y, 0)),
      false,
      'centripetal'
    ),
    N = 14,
    left = [],
    right = [];
  for (let i = 0; i <= N; i++) {
    const p = c.getPoint(i / N),
      t = c.getTangent(i / N),
      w = a + (b - a) * (i / N);
    left.push([p.x - t.y * w, p.y + t.x * w]);
    right.push([p.x + t.y * w, p.y - t.x * w]);
  }
  return [...right, ...left.reverse()];
};

const ELEPHANT = [[-1.05, 0], [-0.6, 0], [-0.55, 0.55], [-0.1, 0.55], [-0.05, 0], [0.42, 0], [0.48, 0.66], [0.78, 0.84], [1.05, 0.82], [1.3, 0.98], [1.38, 1.24], [1.3, 1.54], [1.08, 1.78], [0.75, 1.86], [0.42, 1.72], [0.05, 1.64], [-0.5, 1.6], [-0.95, 1.36], [-1.12, 0.9]],
  EAR = [[0.46, 1.62], [0.34, 1.12], [0.52, 0.86], [0.82, 1.02], [0.9, 1.46], [0.72, 1.7]],
  TRUNKS = {
    rest: [[1.12, 1.12], [1.4, 0.86], [1.42, 0.5], [1.62, 0.3], [1.84, 0.42]],
    down: [[1.12, 1.12], [1.5, 1.0], [1.68, 0.55], [1.72, 0.1], [1.72, -0.12]],
    up: [[1.12, 1.12], [1.46, 0.98], [1.78, 1.12], [1.92, 1.46], [1.84, 1.78]]
  };

/** `pit`: the ball bath's (fair-bath.js) */
export function elephant(S, fair, pit) {
  const { girl, sfx, root } = S,
    all = new THREE.Group(),
    put = (g, pts, col, z = 0, thick = 0.06, edge = whiteEdge) => {
      const m = card(pts, thick, paper(col), edge);
      m.position.z = z;
      g.add(m);
      return m;
    };
  all.userData.live = true;
  root.add(all);

  /* ---------------- the hedge: a dark core, and leaves all over the side she sees ---------------- */
  const low = new THREE.Group(),
    N = 44,
    arc = Array.from({ length: N + 1 }, (_, i) => HEDGE.from + ((HEDGE.to - HEDGE.from) * i) / N),
    out = a => {
      // (which way its front looks: in over the bath)
      const y = pitTurn(a);
      return [Math.sin(y), Math.cos(y)];
    },
    // round an end, from its front to its back
    end = (a, way) => {
      const [x, z] = pitAt(a, HEDGE.r),
        [nx, nz] = out(a);
      return Array.from({ length: 9 }, (_, i) => {
        const t = (i / 8) * Math.PI,
          ux = nx * Math.cos(t) + nz * Math.sin(t) * way,
          uz = nz * Math.cos(t) - nx * Math.sin(t) * way;
        return [x + ux * HEDGE.half, z + uz * HEDGE.half, ux, uz];
      });
    },
    front = arc.map(a => {
      const [x, z] = pitAt(a, HEDGE.r),
        [nx, nz] = out(a);
      return [x + nx * HEDGE.half, z + nz * HEDGE.half, nx, nz];
    }),
    // (from behind its right end round to behind its left)
    line = [...end(HEDGE.from, 1).reverse(), ...front.slice(1, -1), ...end(HEDGE.to, -1)],
    back = arc.slice(1, -1).map(a => {
      const [x, z] = pitAt(a, HEDGE.r),
        [nx, nz] = out(a);
      return [x - nx * HEDGE.half, z - nz * HEDGE.half];
    });
  low.position.set(pit.at[0], 0, pit.at[1]);
  low.add(slab([...line.map(p => [p[0], p[1]]), ...back.reverse()], HEDGE.high - 0.08, HEDGE.high - 0.08, paper(UNDER), paper(UNDER)));
  low.add(leaves(along(line, { high: HEDGE.high, deep: HEDGE.half * 1.7, seed: 11 })));
  all.add(low, fair.twin(low));
  for (let i = 0; i <= 18; i++) {
    const [x, z] = pitAt(HEDGE.from + ((HEDGE.to - HEDGE.from) * i) / 18, HEDGE.r);
    S.solid({ x: pit.at[0] + x, z: pit.at[1] + z, r: 0.34 });
  }
  /** one of the three on the hedge: `make(g)` draws it. It and its blank twin, and `to`: a spot on it, from the bath's middle */
  const clipped = (a, big, make) => {
    const g = new THREE.Group(),
      [x, z] = pitAt(a, HEDGE.r);
    make(g);
    const both = [g, fair.twin(g)],
      // (less than the hedge does: they are cards, to be seen from the front)
      turn = pitTurn(a) * 0.6,
      v = new THREE.Vector3();
    for (const q of both) {
      q.position.set(pit.at[0] + x, FOOT, pit.at[1] + z);
      q.rotation.order = 'YXZ';
      q.rotation.y = turn;
      q.scale.set(big, big, 1);
      all.add(q);
    }
    return {
      both,
      big,
      /** [x, y] on its drawing, `off` before it */
      to: (px, py, off = 0) => {
        v.set(px, py, off).applyMatrix4((g.updateMatrix(), g.matrix));
        return [v.x - pit.at[0], v.y, v.z - pit.at[1]];
      },
      /** a speed: along its drawing, up, and out over the bath */
      way: (vx, vy, vz) => [vx * Math.cos(turn) + vz * Math.sin(turn), vy, -vx * Math.sin(turn) + vz * Math.cos(turn)]
    };
  };

  /* ---------------- the elephant: its body, and three trunks of which one is there ---------------- */
  const it = clipped(HEDGE.at.olifant, BIG, body => {
      const shape = soft(ELEPHANT);
      put(body, wider(shape, 0.07), '#fcf8f1', 0, 0.12);
      put(body, shape, UNDER, 0.06, 0.04);
      body.add(leaves(onCard(shape, { z: 0.08, seed: 3 })));
      for (const [name, path] of Object.entries(TRUNKS)) {
        const p = trunk(path, 0.27, 0.13),
          // (down, it hangs before the hedge)
          m = put(body, wider(p, 0.06), '#fcf8f1', name === 'down' ? 0.42 : 0.14, 0.06);
        m.name = name;
        m.add(leaves(onCard(p, { z: 0.03, size: 0.14, seed: 4 })));
      }
      const ear = soft(EAR);
      put(body, wider(ear, 0.05), '#fcf8f1', 0.19, 0.03);
      body.add(leaves(onCard(ear, { z: 0.205, size: 0.14, seed: 5, tone: () => 3 })));
      // (on a round of lighter green, or nobody sees it on the dark leaves)
      put(body, oval(1.03, 1.42, 0.17, 0.18, 18), LIGHT, 0.2, 0.03, paper(LIGHT));
      put(body, oval(1.02, 1.42, 0.085, 0.11, 14), '#33262e', 0.24, 0.03, paper('#33262e')).name = 'eye-open';
      put(body, oval(1.05, 1.46, 0.028, 0.034, 8), '#fcf8f1', 0.26, 0.02).name = 'eye-shine';
      put(body, trunk([[0.9, 1.44], [1.02, 1.37], [1.14, 1.44]], 0.026, 0.026), '#33262e', 0.24, 0.03, paper('#33262e')).name = 'eye-shut';
    }),
    pair = it.both;
  /** `pose` of the trunk; the eye open or shut */
  const look = (pose, eye) => {
    for (const g of pair)
      g.traverse(o => {
        if (o.name in TRUNKS) o.visible = o.name === pose;
        else if (o.name === 'eye-shut') o.visible = eye === 'shut';
        else if (o.name.startsWith('eye-')) o.visible = eye === 'open';
      });
  };
  look('rest', 'open');
  /** the trunk's tip, from the bath's middle; `out`: how far over the bath */
  const tip = (pose, out = 0) => it.to(...TRUNKS[pose].at(-1), out);

  let ph = null,
    t = 0,
    level = 0,
    owed = 0,
    fat = 0;
  const go = to => {
    ph = to;
    t = 0;
  };
  const suck = () => {
    go('suck');
    pit.hold('olifant', true);
    pit.take(level ? MORE : FIRST, tip('down', 0.5));
    level++;
    sfx.whoosh();
  };
  const tap = () => {
    if (S.playing()) return;
    pit.watch();
    if (fair.white()) return sfx.rustle();
    if (ph === 'sneeze' || ph === 'hold' || level >= 3) return sfx.rustle();
    if (ph === 'suck' && t < 0.5) return;
    suck();
  };
  for (const g of pair) S.tap(g, tap, 'olifant');
  const pals = hedgePals(S, fair, pit, clipped);

  /** where a finger goes for it, the set's measure */
  const spot = q => (([x, y, z]) => [pit.at[0] + x, y, pit.at[1] + z])(q.to(0, 1));
  return {
    step(dt) {
      if (S.where() !== 'regenboog' || !dt) return;
      pals.step(dt);
      t += dt;
      const full = pit.full() / (FIRST + 2 * MORE);
      fat += (full - fat) * Math.min(1, dt * 7);
      let sx = 1 + fat * 0.24,
        sy = 1 + fat * 0.06,
        lean = 0;
      if (ph === 'suck') {
        look('down', 'open');
        sy *= 1 + Math.sin(t * 22) * 0.012;
        if (t > 1.45) {
          go(level >= 3 ? 'hold' : 'spray');
          owed = 0;
          if (ph === 'spray') sfx.toot?.();
        }
      } else if (ph === 'hold') {
        // (it holds its breath)
        look('up', 'shut');
        lean = 0.1 * Math.min(1, t / 0.9) + Math.sin(t * 45) * 0.012 * t;
        sx *= 1 + 0.06 * Math.min(1, t);
        if (t > 1.3) {
          go('sneeze');
          sfx.sneeze();
        }
      } else if (ph === 'sneeze') {
        look('up', t < 0.8 ? 'shut' : 'open');
        lean = -0.2 * Math.max(0, 1 - t * 1.6);
        // (all of them, also on a slow phone: what stayed in was gone for good)
        if (pit.full())
          for (let i = 0; i < 6 + dt * 260; i++) if (!pit.blow(it.to(TRUNKS.up.at(-1)[0] + (Math.random() - 0.5) * 0.5, TRUNKS.up.at(-1)[1] + Math.random() * 0.3), it.way((Math.random() - 0.4) * 9, 2.5 + Math.random() * 4.2, 1.5 + Math.random() * 5.4))) break;
        if (t > 0.05 && !owed) {
          owed = 1;
          const [cx, , cz] = tip('up', 0.4);
          S.confetti(pit.mid[0] + cx, 2.4, pit.mid[1] + cz, [LEAF[0], LIGHT, DARK], 24, undefined, 2.4);
          for (const f of pit.feet()) if (f.in) f.f.hopV = 2.4;
          setTimeout(() => sfx.giggle(), 500);
        }
        if (t > 1.6 && !pit.full()) go('rest');
      } else if (ph === 'spray') {
        look('up', 'open');
        const hard = 0.75 + level * 0.25;
        lean = -0.05;
        owed += dt * 20 * hard;
        while (owed > 1) {
          owed--;
          const a = Math.random() * Math.PI * 2,
            r = Math.sqrt(Math.random()) * 0.9;
          if (!pit.blow(tip('up'), it.way(-0.1 + Math.cos(a) * r * 1.5, 3.1 * hard + Math.random() * 0.9, (3 + Math.sin(a) * r) / Math.sqrt(hard)))) {
            if (!pit.full()) go('rest');
            break;
          }
          if (Math.random() < 0.3) sfx.pop();
        }
        if (t > 0.9 && t - dt <= 0.9 && pit.feet().some(f => f.in)) sfx.giggle();
      } else if (ph === 'rest') {
        look('rest', 'open');
        if (t > 1.2) {
          go(null);
          level = 0;
          pit.hold('olifant', false);
        }
      }
      for (const g of pair) {
        g.scale.set(BIG * sx, BIG * sy, 1);
        g.rotation.z = lean;
      }
    },
    toys: { olifant: { state: () => ({ ph, level, full: pit.full() }), tap }, ...pals.toys },
    spots: { olifant: spot(it), ...pals.spots }
  };
}
