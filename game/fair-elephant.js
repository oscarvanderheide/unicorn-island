// The low hedge behind the ball bath in the garden of the fair, with three animals clipped out of its top: an elephant, a giraffe and a
// snail (docs/islands/regenboog-garden.md). Only the elephant is more than a hedge, and nothing shows that until she taps it.
//   a tap       its eye opens, the trunk comes down into the balls and sucks them up; it swells. Up goes the trunk, and it sprays them
//               over the bath in a fountain: whoever stands in there gets the shower
//   once more   while it is busy: it takes more, and blows harder
//   and again   that is too much. It holds its breath, its cheeks shake, and it sneezes: balls all over the garden. They come back by
//               themselves (fair-bath.js)
//   white       before the surprise it is blank card: it rustles
// While she is behind it, it sinks away, or it would stand before her.
import { THREE, card, circlePts, paper, whiteEdge } from './kit.js';

const LEAF = ['#86bf90', '#93c998'],
  LIGHT = '#a9d8a6',
  DARK = '#5f9e6b',
  // along here it runs, as high as her knees
  LINE = [
    [-36.2, 22.8],
    [-35.7, 20.7],
    [-34.3, 19.4],
    [-28.2, 19.4]
  ],
  HIGH = 0.72,
  FOOT = 0.52,
  // the elephant: where its feet are, how large; how many balls it takes the first time, and how many more for each tap
  AT = [-33.0, 19.36],
  BIG = 0.82,
  FIRST = 26,
  MORE = 26;

const soft = (p, n = 4) =>
  new THREE.CatmullRomCurve3(
    p.map(([a, b]) => new THREE.Vector3(a, b, 0)),
    true,
    'catmullrom',
    0.32
  )
    .getPoints(p.length * n)
    .slice(0, -1)
    .map(v => [v.x, v.y]);
const oval = (x, y, rx, ry, n = 22) => circlePts(1, 41, n).map((_, i) => [x + Math.cos((i / n) * Math.PI * 2) * rx, y + Math.sin((i / n) * Math.PI * 2) * ry]);
/** a trunk along `path`, `a` thick at its root and `b` at its tip */
const trunk = (path, a, b) => {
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
    down: [[1.12, 1.12], [1.5, 1.0], [1.68, 0.55], [1.72, 0.1], [1.72, -0.2]],
    up: [[1.12, 1.12], [1.46, 0.98], [1.78, 1.12], [1.92, 1.46], [1.84, 1.78]]
  },
  GIRAFFE = [[-0.75, 0], [-0.45, 0], [-0.38, 0.95], [0.18, 0.95], [0.24, 0], [0.54, 0], [0.58, 1.2], [0.78, 1.9], [0.95, 2.75], [1.35, 2.72], [1.5, 2.9], [1.42, 3.08], [1.1, 3.22], [1.06, 3.5], [0.96, 3.5], [0.94, 3.26], [0.76, 3.2], [0.62, 2.6], [0.4, 1.95], [0.1, 1.7], [-0.5, 1.6], [-0.76, 1.25]],
  SNAIL = [[-1, 0], [1.15, 0], [1.3, 0.35], [1.5, 0.95], [1.62, 1.3], [1.52, 1.32], [1.36, 1.02], [1.28, 1.34], [1.17, 1.32], [1.14, 0.98], [0.98, 0.7], [0.86, 0.52], [0.78, 0.95], [0.5, 1.35], [0.05, 1.5], [-0.4, 1.38], [-0.72, 1.05], [-0.8, 0.6], [-0.76, 0.36], [-1.25, 0.1]];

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

  /* ---------------- the hedge: cushions of green side by side ---------------- */
  const low = new THREE.Group();
  for (let i = 0; i + 1 < LINE.length; i++) {
    const [a, b] = LINE[i],
      [c, d] = LINE[i + 1],
      l = Math.hypot(c - a, d - b),
      n = Math.max(1, Math.round(l / 0.95)),
      w = l / n;
    for (let j = 0; j < n; j++) {
      const q = new THREE.Group(),
        k = (j + 0.5) / n;
      q.position.set(a + (c - a) * k, 0, b + (d - b) * k);
      q.rotation.y = Math.atan2(-(d - b), c - a);
      put(q, soft([[-w * 0.56, 0], [w * 0.56, 0], [w * 0.58, HIGH * 0.6], [w * 0.36, HIGH * 1.02], [-w * 0.36, HIGH * 1.02], [-w * 0.58, HIGH * 0.6]]), LEAF[(i + j) % 2], 0.03 * (j % 2), 0.5);
      low.add(q);
      S.solid({ x: q.position.x, z: q.position.z, r: 0.42 });
    }
  }
  const clipped = (x, k, outline, more) => {
    const g = new THREE.Group();
    g.position.set(x, FOOT, 19.4);
    g.scale.set(k, k, 1);
    put(g, soft(outline), LEAF[0], 0, 0.28);
    for (const [pts, col, z] of more) put(g, pts, col, z, 0.03);
    low.add(g);
  };
  clipped(
    -30.55,
    0.62,
    GIRAFFE,
    [
      [-0.42, 1.3, 0.13],
      [-0.05, 1.35, 0.15],
      [0.3, 1.45, 0.13],
      [0.52, 1.95, 0.11],
      [0.7, 2.4, 0.09]
    ].map(([x, y, r]) => [oval(x, y, r, r * 0.9, 7), LIGHT, 0.16])
  );
  clipped(-28.9, 0.6, SNAIL, [
    [oval(0, 0.82, 0.52, 0.5), LIGHT, 0.16],
    [oval(0.04, 0.8, 0.3, 0.28), LEAF[0], 0.19],
    [oval(0.06, 0.78, 0.13, 0.12), '#c0e2b4', 0.22]
  ]);
  all.add(low, fair.twin(low));

  /* ---------------- the elephant: its body, and three trunks of which one is there ---------------- */
  const body = new THREE.Group(),
    trunks = {},
    eyes = {};
  put(body, soft(ELEPHANT), LEAF[0], 0, 0.3);
  for (const [name, path] of Object.entries(TRUNKS)) (trunks[name] = put(body, trunk(path, 0.27, 0.13), LEAF[0], 0.03, 0.27)).name = name;
  put(body, soft(EAR), LIGHT, 0.2, 0.05);
  eyes.open = put(body, oval(1.02, 1.42, 0.075, 0.1, 14), '#33262e', 0.18, 0.03, paper('#33262e'));
  eyes.shine = put(body, oval(1.045, 1.46, 0.025, 0.03, 8), '#fcf8f1', 0.2, 0.02);
  eyes.shut = put(body, trunk([[0.9, 1.44], [1.02, 1.37], [1.14, 1.44]], 0.022, 0.022), '#33262e', 0.18, 0.03, paper('#33262e'));
  for (const e in eyes) eyes[e].name = 'eye-' + e;
  const twin = fair.twin(body),
    pair = [body, twin];
  for (const g of pair) {
    g.position.set(AT[0], FOOT, AT[1]);
    all.add(g);
  }
  /** `pose` of the trunk; the eye open, shut, or (null) no eye: then it is a hedge */
  const look = (pose, eye) => {
    for (const g of pair)
      g.traverse(o => {
        if (o.name in TRUNKS) o.visible = o.name === pose;
        else if (o.name === 'eye-shut') o.visible = eye === 'shut';
        else if (o.name.startsWith('eye-')) o.visible = eye === 'open';
      });
  };
  look('rest', null);
  /** the trunk's tip, from the bath's middle; `out`: how far over the bath */
  const tip = (pose, out = 0) => {
    const [x, y] = TRUNKS[pose].at(-1);
    return [AT[0] + x * BIG - pit.at[0], FOOT + y * BIG, AT[1] - pit.at[1] + out];
  };

  let ph = null,
    t = 0,
    level = 0,
    owed = 0,
    fat = 0,
    sunk = 0;
  const go = to => {
    ph = to;
    t = 0;
  };
  const suck = () => {
    go('suck');
    pit.hold(true);
    pit.take(level ? MORE : FIRST, tip('down', 1.5));
    level++;
    sfx.whoosh();
  };
  const tap = () => {
    if (S.playing()) return;
    // (sunk away, as she walks along behind it: a tap there is for the path)
    if (sunk > 0.4) return 'on';
    if (fair.white()) return sfx.rustle();
    if (ph === 'sneeze' || ph === 'hold' || level >= 3) return sfx.rustle();
    if (ph === 'suck' && t < 0.5) return;
    suck();
  };
  for (const g of pair) S.tap(g, tap, 'olifant');

  return {
    step(dt) {
      if (S.where() !== 'regenboog' || !dt) return;
      // (she is behind it: it sinks away)
      const x = girl.x - S.at([0, 0])[0],
        z = girl.z - S.at([0, 0])[1],
        want = z < 19.2 && z > 15 && x > -37 && x < -27.6 && !ph ? 1 : 0;
      sunk += (want - sunk) * Math.min(1, dt * 6);
      all.position.y = -sunk * 2.8;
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
        if (t < 0.4)
          for (let i = 0; i < 6; i++) if (!pit.blow([tip('up')[0] + (Math.random() - 0.5) * 0.5, tip('up')[1] + Math.random() * 0.3, tip('up')[2]], [(Math.random() - 0.4) * 9, 2.5 + Math.random() * 4.2, 1.5 + Math.random() * 5.4])) break;
        if (t > 0.05 && !owed) {
          owed = 1;
          const [cx, cz] = S.at(AT);
          S.confetti(cx + 1.4, 2.6, cz + 0.4, [LEAF[0], LIGHT, DARK], 24, undefined, 2.4);
          for (const f of pit.feet()) if (f.in) f.f.hopV = 2.4;
          setTimeout(() => sfx.giggle(), 500);
        }
        if (t > 1.6) go('rest');
      } else if (ph === 'spray') {
        look('up', 'open');
        const hard = 0.75 + level * 0.25;
        lean = -0.05;
        owed += dt * 20 * hard;
        while (owed > 1) {
          owed--;
          const a = Math.random() * Math.PI * 2,
            r = Math.sqrt(Math.random()) * 0.9;
          if (!pit.blow(tip('up'), [-0.35 + Math.cos(a) * r * 1.5, 3.1 * hard + Math.random() * 0.9, (2.5 + Math.sin(a) * r) / Math.sqrt(hard)])) {
            if (!pit.full()) go('rest');
            break;
          }
          if (Math.random() < 0.3) sfx.pop();
        }
        if (t > 0.9 && t - dt <= 0.9 && pit.feet().some(f => f.in)) sfx.giggle();
      } else if (ph === 'rest') {
        look('rest', 'open');
        if (t > 1.2) {
          look('rest', null);
          go(null);
          level = 0;
          pit.hold(false);
        }
      }
      for (const g of pair) {
        g.scale.set(BIG * sx, BIG * sy, 1);
        g.rotation.z = lean;
      }
    },
    toys: { olifant: { state: () => ({ ph, level, full: pit.full() }), tap } },
    spots: { olifant: [AT[0], 1.3, AT[1]] }
  };
}
