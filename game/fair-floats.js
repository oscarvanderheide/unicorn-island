// Paper lanterns on the sea beside the fair's boardwalk (docs/islands/regenboog-garden.md, "The boardwalk").
//   the box    low, against the rope, full of folded paper. A tap: she takes one, it unfolds in her hands, and she sets it on the water, where it lights up. Her
//              sister, if she is beside her, does the same. Each is the next of five shapes. A tap on the box meanwhile: one more after it
//   afloat     they drift off a little way and lie there, with light in the water behind them. A finger through the water pushes them along
//              (fair-sealight.js). Ten at most: the oldest goes out and sinks. All go out when she has left the boardwalk
import { THREE, card, paper, whiteEdge } from './kit.js';
import { piece, ink, line, eye, E as el, S as curve, P } from './cut.js';
import { partCard } from './cardfield.js';
import { glowing } from './fair-sealight.js';
import { come, mine as hers, run } from './sister.js';

const BOX = [-57.98, 15.7],
  STAND = [-57.2, 15.7],
  // her sister's: at the other end of the box, or on this side of her when the unicorn stands there. And how long she waits with hers
  BESIDE = [
    [-57.4, 14.2, 0.45],
    [-57.05, 17.15, 1.1]
  ],
  MOST = 10,
  SIZE = 0.66,
  LAST = 120,
  // where they end up, one after the other: between the jetty and the water where the cart comes home
  PLACES = [
    [-60.7, 13.4],
    [-61.3, 16.0],
    [-62.3, 11.8],
    [-63.2, 14.4],
    [-60.8, 11.0],
    [-63.0, 16.9],
    [-64.6, 12.4],
    [-59.9, 17.3],
    [-64.9, 15.6],
    [-63.9, 10.2]
  ],
  // where the finger may push them
  SEA = [-68, 9.2, -59.3, 18.1];
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  ease = k => ((k = clamp(k)), k * k * (3 - 2 * k)),
  mix = (a, b, k) => a + (b - a) * k;
const tray = g =>
  piece(
    g,
    '#b98a5c',
    P([
      [20, 104],
      [110, 104],
      [98, 120],
      [32, 120]
    ])
  );
const SHAPES = [
  // a house
  g => {
    piece(
      g,
      '#ffdf9e',
      P([
        [36, 106],
        [36, 58],
        [94, 58],
        [94, 106]
      ])
    );
    piece(
      g,
      '#d8765f',
      P([
        [24, 62],
        [65, 22],
        [106, 62]
      ])
    );
    for (const x of [45, 70])
      ink(
        g,
        '#fffbe8',
        P([
          [x, 72],
          [x + 15, 72],
          [x + 15, 90],
          [x, 90]
        ])
      );
  },
  // a duck
  g => {
    piece(
      g,
      '#f3c95f',
      curve([
        [24, 78],
        [46, 74],
        [66, 80],
        [96, 76],
        [104, 96],
        [86, 108],
        [42, 108]
      ])
    );
    piece(
      g,
      '#e2803e',
      P([
        [98, 48],
        [120, 57],
        [98, 64]
      ]),
      0.5
    );
    piece(g, '#ffe08c', el(82, 54, 22, 21));
    eye(g, 89, 50, 4);
  },
  // a tulip
  g => {
    piece(
      g,
      '#e88fa6',
      curve([
        [40, 106],
        [26, 70],
        [34, 30],
        [50, 50],
        [65, 26],
        [80, 50],
        [96, 30],
        [104, 70],
        [90, 106]
      ])
    );
    piece(
      g,
      '#ffd3a6',
      curve([
        [50, 106],
        [44, 76],
        [65, 50],
        [86, 76],
        [80, 106]
      ])
    );
  },
  // the moon
  g => {
    piece(
      g,
      '#ffe49c',
      curve([
        [82, 18],
        [46, 30],
        [32, 62],
        [44, 94],
        [76, 108],
        [102, 98],
        [76, 88],
        [64, 62],
        [70, 36]
      ])
    );
    line(g, '#8a6a3a', 2.8, [
      [44, 60],
      [48, 64],
      [53, 61]
    ]);
    ink(g, 'rgba(240,120,150,.4)', el(50, 74, 6, 4.5));
  },
  // a fish
  g => {
    piece(
      g,
      '#7fc3bd',
      P([
        [46, 76],
        [16, 50],
        [18, 102]
      ])
    );
    piece(
      g,
      '#c9efdf',
      curve([
        [34, 76],
        [60, 46],
        [94, 48],
        [114, 76],
        [92, 104],
        [58, 104]
      ])
    );
    ink(
      g,
      '#8fd3c8',
      curve([
        [62, 58],
        [72, 76],
        [62, 94],
        [68, 76]
      ])
    );
    eye(g, 95, 70, 4.4);
  }
];

export function floats(S, fair, light) {
  const { root, girl, sfx } = S,
    [ox, oz] = S.at([0, 0]);
  /* ---------------- the box ---------------- */
  const box = new THREE.Group(),
    rect = (w, h) => [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h],
      [-w / 2, h]
    ],
    put = (pts, hue, x, y, z, turn = 0, t = 0.03, lean = 0) => {
      const m = card(pts, t, paper(hue), whiteEdge);
      m.position.set(x, y, z);
      m.rotation.set(lean, turn, 0);
      m.castShadow = true;
      box.add(m);
    };
  box.position.set(BOX[0], 0.05, BOX[1]);
  for (const z of [-0.22, 0.2]) put(rect(0.56, 0.24), '#c08d58', 0, 0, z);
  for (const x of [-0.28, 0.26]) put(rect(0.4, 0.24), '#a8763f', x, 0, 0.0, Math.PI / 2);
  // (folded flat, one behind the other, a corner of each over the edge)
  ['#c9efdf', '#ffe49c', '#e88fa6', '#f3c95f', '#ffdf9e'].forEach((c, i) =>
    put(
      [
        [-0.2, 0],
        [0.2, 0],
        [0.18, 0.3],
        [0.02 + (i % 3) * 0.05, 0.4 + (i % 2) * 0.05],
        [-0.18, 0.31]
      ],
      c,
      (i % 2 ? 1 : -1) * 0.03,
      0.03,
      -0.14 + i * 0.065,
      0,
      0.012,
      -0.12
    )
  );
  for (const q of [box, fair.twin(box)]) {
    root.add(q);
    S.glue(q);
    S.tap(q, () => take(), 'lichtjes');
  }

  /* ---------------- the lanterns ---------------- */
  const kinds = SHAPES.map(f => ({ w: 130, h: 126, draw: g => (f(g), tray(g)) })),
    plain = [],
    afloat = [],
    flat = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2),
    up = new THREE.PlaneGeometry(1, 1);
  const made = kind => {
      const first = (plain[kind] ||= (() => {
          const m = partCard(kinds[kind], SIZE, 2);
          // (the light is in the paper: it shines with its own drawing)
          m.material.emissive = new THREE.Color('#ffffff');
          m.material.emissiveMap = m.material.map;
          return m;
        })()),
        m = first.clone(),
        g = new THREE.Group(),
        halo = new THREE.Mesh(up, glowing()),
        pool = new THREE.Mesh(flat, glowing());
      // (a card of its own for each: they do not all burn as bright)
      m.material = first.material.clone();
      m.material.emissiveMap = m.material.map;
      m.castShadow = false;
      halo.position.set(0, SIZE * 0.42, -0.04);
      halo.scale.setScalar(SIZE * 2.7);
      pool.scale.set(SIZE * 2.1, 1, SIZE * 2.6);
      halo.renderOrder = pool.renderOrder = 4;
      const turned = new THREE.Group();
      turned.add(halo, m);
      g.add(turned, pool);
      g.userData.live = g.userData.walkIn = true;
      root.add(g);
      const q = {
        g,
        m,
        halo,
        pool,
        turned,
        kind,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vz: 0,
        lit: 0,
        t: 0,
        open: 0,
        st: 'hand',
        place: null,
        trail: 0,
        a: Math.random() * 6
      };
      afloat.push(q);
      return q;
    },
    gone = q => {
      root.remove(q.g);
      for (const o of [q.m, q.halo, q.pool]) o.material.dispose();
      afloat.splice(afloat.indexOf(q), 1);
    };
  const show = q => {
    const eve = S.eve(),
      // (they flicker a little, each by itself)
      b = q.lit * (0.94 + 0.06 * Math.sin(q.t * 7 + q.a)) * (0.25 + 0.75 * eve);
    q.g.position.set(q.x, q.y, q.z);
    q.turned.quaternion.copy(S.camera.quaternion);
    q.turned.rotateZ(q.st === 'sea' || q.st === 'out' ? 0.05 * Math.sin(q.t * 1.3 + q.a) : 0);
    q.m.scale.x = mix(0.1, 1, q.open);
    q.m.material.emissiveIntensity = 0.85 * b;
    q.halo.material.color.set('#ff9d3c').multiplyScalar(0.5 * b * eve);
    q.pool.material.color.set('#ffab4a').multiplyScalar(0.6 * b * eve);
    q.pool.position.y = -0.38 - q.y;
    q.pool.visible = q.st === 'sea' || q.st === 'out';
  };
  let turn = 0,
    spot = 0;
  const float = q => {
    q.st = 'sea';
    q.t = 0;
    q.place = PLACES[spot++ % PLACES.length];
    sfx.splash(0.2);
    light.shine(q.x, q.z, 10, 0.35, 1);
    const on = afloat.filter(o => o.st === 'sea');
    if (on.length > MOST) on[0].st = 'out';
  };

  /* ---------------- she sets one on the water ---------------- */
  let mine = null;
  const SIS = { name: 'lichtjes' };
  const T = { hand: 0.4, open: 0.9, lets: 1.25, down: 2.0, end: 2.15 };
  const take = () => {
      if (S.playing()) return;
      S.walkThen(...S.at(STAND), begin, 0.25);
    },
    begin = () => {
      if (S.playing() || !light.here()) return;
      const u = S.uni && !S.uni.away ? S.uni : null,
        z = S.zus(),
        // (somebody of hers on both: then she only looks on)
        free = BESIDE.map(q => [...S.at(q), q[2]]).find(
          q => S.room(q[0], q[1]) && !(u && Math.hypot(u.x - q[0], u.z - q[1]) < 0.6)
        ),
        // (whose she was: she goes straight back there, from where she stands)
        was = z?.owner,
        near = !!free && !!z?.out && Math.hypot(z.x - girl.x, z.z - girl.z) < 4.5 && !!come(S, SIS, free);
      const who = [{ f: girl, late: 0 }];
      if (near) who.push({ f: z, late: free[2], goes: 0 });
      for (const w of who) {
        w.q = made(turn++ % SHAPES.length);
        w.n = 0;
      }
      let t = 0,
        again = false;
      const over = () => {
        for (const { f, q } of who) {
          if (f.poseName === 'hold') f.poseName = null;
          // (broken off halfway: what she had in her hands goes)
          if (q.st === 'hand') gone(q);
        }
        // (and she goes along with her again: fair-along.js)
        if (near && z.owner === SIS) z.owner = was || null;
        mine = null;
      };
      mine = {
        walks: false,
        touch: (_, cx, cy) => {
          const [bx, by] = S.onScreen(BOX[0] + ox, 0.25, BOX[1] + oz);
          if (t > 0.3 && Math.hypot(cx - bx, cy - by) < 44) again = true;
          return true;
        },
        step(dt) {
          t += dt;
          let busy = false;
          for (const w of who) {
            if (w.goes !== undefined) {
              if (!hers(S, SIS)) continue;
              w.goes += dt;
              if (!run(w.f, free[0], free[1], dt, 3) && w.goes < 2.5) {
                busy = true;
                w.late = Math.max(free[2], t + 0.1);
                w.q.g.visible = false;
                continue;
              }
              w.goes = undefined;
              w.f.walking = false;
            }
            const { f, q, late } = w,
              k = t - late,
              to = [SEA[2] - 0.15 - late, f.z - oz + (late ? 0.25 : -0.1)];
            if (k < T.end) busy = true;
            f.view = 'side';
            f.face = -1;
            f.poseName = k > 0.1 && k < T.down ? 'hold' : null;
            if (k > T.hand && w.n < 1) (w.n++, sfx.fold(0.7));
            if (q.st !== 'hand') continue;
            const h = S.hand(f),
              hx = h.x - ox - 0.24,
              hy = h.y - 0.1,
              hz = h.z - oz + 0.05,
              a = ease(k / T.hand),
              b = ease((k - T.lets) / (T.down - T.lets));
            q.x = mix(mix(BOX[0], hx, a), to[0], b);
            q.z = mix(mix(BOX[1], hz, a), to[1], b);
            // (over the rope, and down)
            q.y = mix(mix(0.2, hy, a), -0.5, b * b) + Math.sin(b * Math.PI) * 0.28;
            q.open = ease((k - T.hand) / (T.open - T.hand));
            q.g.visible = k > 0;
            if (k >= T.down) float(q);
          }
          if (busy) return;
          over();
          S.stopPlay();
          if (again) begin();
        }
      };
      const toy = mine;
      // (also when something else ends it)
      done = () => toy === mine && over();
      S.play(toy);
    };
  let done = null;

  /* ---------------- the water moves them ---------------- */
  light.onPush((x, z, dx, dz) => {
    for (const q of afloat) {
      if (q.st !== 'sea') continue;
      const ax = q.x - x,
        az = q.z - z,
        d = Math.hypot(ax, az);
      if (d > 0.95) continue;
      const k = 1 - d / 0.95,
        tap = !dx && !dz ? 1.1 : 0.25;
      q.vx += dx * 2.6 * k + (ax / (d || 1)) * tap * k;
      q.vz += dz * 2.6 * k + (az / (d || 1)) * tap * k;
      // (where the finger leaves it, there it stays)
      q.place = null;
    }
  });
  let away = 0;
  return {
    step({ dt }) {
      if (mine && S.playing() !== mine) done?.();
      if (!afloat.length) return;
      away = light.here() ? 0 : away + dt;
      if (away > (S.playing() ? 1 : 12)) for (const q of afloat) if (q.st === 'sea') q.st = 'out';
      for (const q of [...afloat]) {
        q.t += dt;
        if (q.st !== 'hand') {
          q.lit = clamp(q.lit + (q.st === 'sea' ? dt / 0.7 : -dt / 1.2));
          if (q.t > LAST) q.st = 'out';
          if (q.place) {
            const dx = q.place[0] - q.x,
              dz = q.place[1] - q.z,
              d = Math.hypot(dx, dz) || 1,
              v = Math.min(0.5, d * 0.5);
            q.vx += ((dx / d) * v - q.vx) * (1 - Math.exp(-dt * 1.2));
            q.vz += ((dz / d) * v - q.vz) * (1 - Math.exp(-dt * 1.2));
          } else {
            q.vx *= Math.exp(-dt * 0.9);
            q.vz *= Math.exp(-dt * 0.9);
          }
          for (const o of afloat) {
            if (o === q || o.st === 'hand') continue;
            const dx = q.x - o.x,
              dz = q.z - o.z,
              d = Math.hypot(dx, dz) || 1;
            if (d < 1.15) {
              q.vx += (dx / d) * dt * 1.6;
              q.vz += (dz / d) * dt * 1.6;
            }
          }
          const fast = Math.hypot(q.vx, q.vz),
            most = Math.min(1, 2.4 / (fast || 1));
          q.vx *= most;
          q.vz *= most;
          q.x = clamp(q.x + q.vx * dt, SEA[0], SEA[2]);
          q.z = clamp(q.z + q.vz * dt, SEA[1], SEA[3]);
          q.y = -0.5 + 0.025 * Math.sin(q.t * 1.5 + q.a) - (q.st === 'out' ? 0.75 * ease(1 - q.lit) : 0);
          if (fast > 0.12 && (q.trail -= fast * dt) < 0) {
            q.trail = 0.11;
            light.shine(q.x - (q.vx / fast) * 0.2, q.z - (q.vz / fast) * 0.2, 2, 0.16, 0.5);
          }
          if (q.st === 'out' && q.lit <= 0) {
            gone(q);
            continue;
          }
        }
        show(q);
      }
    },
    toys: {
      lichtjes: {
        state: () => ({
          afloat: afloat.filter(q => q.st === 'sea').length,
          at: afloat.map(q => [+q.x.toFixed(1), +q.z.toFixed(1)]),
          busy: !!mine
        }),
        take
      }
    },
    spots: { lichtjes: STAND }
  };
}
