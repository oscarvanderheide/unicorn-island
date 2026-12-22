// The tower stair's third room: the impossible staircase (docs/islands/kasteel-plan.md, beat 10, third landing). A tall
// playroom nobody has played in for years. High up on a shelf lies the pink key. In the middle hangs a balcony, over it a
// lift on a rope with a basket on the other end. Everything else is loose: the red footstool and the toy chest from the
// old room, a blue and a yellow block, a low cart, a plank, a seesaw, and an iron weight up on the balcony.
//   the pieces   behave by stairphysics.js (what stands on what, what tips, what balances); nothing here knows a solution.
//                A finger picks them up and puts them down; the chest and the iron weight only slide. She pushes what is too
//                high to step on by walking into it, or on a tap
//   her way      a tap anywhere sends her there, or as near as she can climb by what stands there now (P.way). A step up
//                of 0.34 is a step; over a higher edge she hops down
//   the lift     its height is the difference between what lies in the basket and what stands on the platform. The rope with
//                the pink ring brings the platform down onto its hook, wherever she is; her step on it frees the hook
//   the key      is hers when she can really reach it, however she got there
// After that the room is hers to build in. The camera never moves while she plays; it only starts at the key when she
// comes in and settles back.
import { THREE, paper, slab, card, edgeMat, circlePts } from './kit.js';
import { roomShell, roomShot } from './rooms.js';
import { keyCard, carriedKey, KEYCOL } from './castlekey.js';
import { keyReward } from './keyreward.js';
import { makeStairs, ROOM, BALC, LIFT, BASK, PLANK, SEE, HER } from './stairphysics.js';

const NAME = 'kasteelpuzzel3',
  W = 11,
  D = 2.4,
  H = 4.8,
  Z0 = ROOM.z0,
  GOLD = '#d9a94f',
  WOOD = '#c39a6b',
  WOOD2 = '#a57d52',
  CREAM = '#fbf5ea',
  ROPE = '#d8c39a';
// the key on its shelf; how high her hands come above her feet
const KEY = [0.98, 3.56],
  REACH = 1.06,
  // the pulleys under the ceiling, and the ring of the rope that calls the lift
  PULLEY = 4.42,
  RING = [3.02, 2.42];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export default {
  name: NAME,
  build(S) {
    const { girl, uni, sfx } = S,
      root = S.root,
      P = makeStairs(),
      her = P.her,
      had = n => S.coins.had(n);
    P.reset();
    const here = () => S.where() === NAME,
      [OX, OZ] = S.at([0, 0]);

    /* ---------------- where she can stand: one floor whose height is what the pieces make of it ---------------- */
    let glide = null, // she steps aside for something: { x, z, t, id }
      hopper = null; // she hops down over an edge
    const height = (wx, wz) => {
      const x = wx - OX,
        z = wz - OZ;
      if (glide || hopper) return her.feet;
      // (right where she is she always stands on what she stands on, also in the frame something shifts under her)
      if (Math.abs(x - her.x) < 1e-3 && Math.abs(z - her.z) < 1e-3) return her.feet;
      if (z < Z0 - 0.06 || Math.abs(x) > W / 2 - 0.2) return 99;
      const s = P.stepTo(x, z);
      return s ? s.t : 99;
    };
    const {
      put,
      box,
      rect,
      back,
      P: C
    } = roomShell(S, {
      W,
      D,
      H,
      floor: '#e3d8ca',
      boards: '#cdbfae',
      wall: '#d9d0ea',
      side: '#c6bbdf',
      dark: '#2e2635',
      skirt: '#b7a6cf',
      windows: [
        [-3.75, 2.95, 0.95, 1.7],
        [-1.75, 2.95, 0.95, 1.7]
      ],
      sky: '#e8c6d8',
      frame: '#efe3cf',
      door: 'puzzel3',
      mat: '#c96f7b',
      before: () => {
        S.floor(0, [
          [-W / 2 + 0.05, -D / 2 + 0.05],
          [W / 2 - 0.05, -D / 2 + 0.05],
          [W / 2 - 0.05, D / 2 - 0.02],
          [-W / 2 + 0.05, D / 2 - 0.02]
        ]).fn = height;
      },
      arrive: () => {
        girl.lift = 0;
        girl.poseName = null;
        her.feet = 0;
        her.sup = 'vloer';
        nav = hopper = glide = shove = null;
      }
    });

    /* ---------------- the room ---------------- */
    const live = (g, x = 0, y = 0, z = 0, to = root) => {
      g.userData.live = true;
      return put(g, x, y, z, to);
    };
    const star = (r, r2 = r * 0.48) =>
      Array.from({ length: 10 }, (_, i) => {
        const a = Math.PI / 2 + (i * Math.PI) / 5,
          q = i % 2 ? r2 : r;
        return [Math.cos(a) * q, Math.sin(a) * q];
      });
    const flat = (pts, t, c, x, y, z, to = root) => put(card(pts, t, C(c)), x, y, z, to);
    const sq = (w, h, r = 0) =>
      r
        ? [
            [-w / 2 + r, -h / 2],
            [w / 2 - r, -h / 2],
            [w / 2, -h / 2 + r],
            [w / 2, h / 2 - r],
            [w / 2 - r, h / 2],
            [-w / 2 + r, h / 2],
            [-w / 2, h / 2 - r],
            [-w / 2, -h / 2 + r]
          ]
        : [
            [-w / 2, -h / 2],
            [w / 2, -h / 2],
            [w / 2, h / 2],
            [-w / 2, h / 2]
          ];
    const WZ = -D / 2 + 0.05;
    {
      // panelling along the foot of the wall, faded wallpaper stripes over it
      flat(sq(W - 0.02, 1.12), 0.03, '#cbbfe0', 0, 0.56, WZ + 0.005);
      flat(sq(W - 0.02, 0.07), 0.06, '#efe3cf', 0, 1.15, WZ + 0.02);
      for (let i = 0; i < 9; i++) flat(sq(0.92, 0.72, 0.04), 0.02, '#d5cae8', -4.8 + i * 1.2, 0.62, WZ + 0.03);
      for (let i = 0; i < 12; i++) {
        const x = -5.2 + i * 0.94;
        if ([-3.75, -1.75].some(w => Math.abs(w - x) < 0.62)) continue;
        flat(sq(0.2, H - 1.25), 0.012, '#e1d9ef', x, 1.2 + (H - 1.25) / 2, WZ);
      }
      // a garland that has come loose at one end, and a cobweb in the corner over the chest
      const F = ['#e2a3ab', '#f0dfae', '#a9d3c8', '#b9add9'];
      for (let i = 0; i < 9; i++) {
        const u = i / 8,
          x = -0.6 - u * 4.3,
          y = 4.42 - Math.sin(u * Math.PI * 0.85) * 0.34 - (i > 6 ? (i - 6) * 0.13 : 0);
        const f = flat(
          [
            [-0.13, 0],
            [0.13, 0],
            [0, -0.27]
          ],
          0.015,
          F[i % 4],
          x,
          y,
          WZ + 0.07
        );
        f.rotation.z = Math.cos(u * Math.PI * 0.85) * 0.22;
      }
      const web = new THREE.Group();
      put(web, -5.44, H - 0.03, WZ + 0.05);
      for (const a of [0.12, 0.52, 0.95, 1.4]) {
        const l = flat(sq(0.86, 0.012), 0.006, '#f2edf6', Math.sin(a) * 0.43, -Math.cos(a) * 0.43, 0, web);
        l.rotation.z = a - Math.PI / 2;
        l.castShadow = false;
      }
      for (const r of [0.3, 0.52, 0.74])
        for (const [a, b] of [
          [0.12, 0.52],
          [0.52, 0.95],
          [0.95, 1.4]
        ]) {
          const m = (a + b) / 2,
            q = r * Math.cos((b - a) / 2) * 0.95,
            l = flat(
              sq(2 * r * Math.sin((b - a) / 2), 0.01),
              0.006,
              '#f2edf6',
              Math.sin(m) * q,
              -Math.cos(m) * q,
              0,
              web
            );
          l.rotation.z = m;
          l.castShadow = false;
        }
      root.add(slab(rect(-3.3, 0.02, 1.5, 0.66), 0.012, 0.01, C('#c98d9d'), C(CREAM)));
      root.add(slab(rect(-3.15, 0.1, 1.35, 0.58), 0.016, 0.01, C('#dcaab4'), C(CREAM)));
    }
    // (more of the dark table it stands on, for a phone held upright, which sees far down in front of the room)
    const table = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), C('#2e2635'));
    table.rotation.x = -Math.PI / 2;
    put(table, 0, -0.07, 14);
    const lamp = S.lamp(0, '#ffdcae', 11, 1.1);
    lamp.position.set(-0.4, 3.6, 0.7);

    // the balcony: a thick floor of planks on carved brackets from the wall, nothing before or under it
    const stand = [];
    {
      const g = new THREE.Group(),
        w = BALC.x1 - BALC.x0,
        x = (BALC.x0 + BALC.x1) / 2,
        front = Z0 + BALC.half,
        deep = front + D / 2 - 0.04;
      root.add(g);
      const top = box(w, BALC.t, deep, WOOD);
      put(top, x, BALC.y - BALC.t / 2, front - deep / 2, g);
      for (let i = 1; i < 5; i++) {
        const l = box(w - 0.02, 0.006, 0.012, WOOD2);
        put(l, x, BALC.y + 0.001, front - (i * deep) / 5, g);
        l.castShadow = false;
      }
      flat(sq(w + 0.05, BALC.t + 0.05), 0.04, GOLD, x, BALC.y - BALC.t / 2 - 0.02, front + 0.012, g);
      for (const bx of [BALC.x0 + 0.22, x, BALC.x1 - 0.22]) {
        const br = card(
          [
            [0, 0],
            [0.95, 0],
            [0.9, -0.12],
            [0.52, -0.2],
            [0.22, -0.42],
            [0.12, -0.78],
            [0, -0.86]
          ],
          0.09,
          C('#b9a7d2'),
          C('#a492c2')
        );
        br.rotation.y = -Math.PI / 2;
        put(br, bx, BALC.y - BALC.t, WZ + 0.02, g);
      }
      stand.push(g);
    }
    // the key's shelf, high on the wall, in a little painted alcove of its own so the pink stands out
    {
      const [x, y] = [KEY[0], KEY[1] - 0.27];
      const arch = (w, h) =>
        [
          [-w, 0],
          [w, 0]
        ].concat(
          Array.from({ length: 15 }, (_, i) => [
            Math.cos((i / 14) * Math.PI) * w,
            h + Math.sin((i / 14) * Math.PI) * w * 0.62
          ])
        );
      flat(arch(0.64, 0.42), 0.02, GOLD, x, y - 0.02, WZ + 0.012);
      flat(arch(0.57, 0.42), 0.03, '#6f6597', x, y, WZ + 0.014);
      put(box(0.92, 0.07, 0.34, WOOD2), x, y, WZ + 0.18);
      for (const s of [-0.32, 0.32]) {
        const br = card(
          [
            [0, 0],
            [0.24, 0],
            [0, -0.26]
          ],
          0.05,
          C(WOOD2)
        );
        br.rotation.y = -Math.PI / 2;
        put(br, x + s, y - 0.035, WZ + 0.02);
      }
      put(box(0.48, 0.1, 0.26, '#c96f7b'), x, y + 0.085, WZ + 0.19);
    }

    /* ---------------- the loose pieces ---------------- */
    const G = {},
      wheels = [];
    const group = id => {
      const g = new THREE.Group();
      live(g);
      G[id] = g;
      return g;
    };
    {
      const g = group('krukje'),
        w = 0.62,
        h = 0.31,
        d = 0.56;
      put(box(w, 0.09, d, '#c9545a'), 0, h - 0.045, 0, g);
      put(box(w - 0.06, 0.03, d - 0.05, CREAM), 0, h - 0.105, 0, g);
      for (const [a, b] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1]
      ])
        put(box(0.08, h - 0.1, 0.08, WOOD2), a * (w / 2 - 0.08), (h - 0.1) / 2, b * (d / 2 - 0.08), g);
    }
    const block = (id, w, h, d, c, sign, c2) => {
      const g = group(id);
      put(box(w - 0.02, h - 0.02, d - 0.02, c), 0, h / 2, 0, g);
      // white edges, as on an old painted block
      for (const y of [0.022, h - 0.022]) put(box(w, 0.044, d, CREAM), 0, y, 0, g);
      const s = card(sign, 0.02, C(c2));
      put(s, 0, h / 2, d / 2 + 0.004, g);
      return g;
    };
    const crescent = Array.from({ length: 20 }, (_, i) => {
      const a = (i / 19) * Math.PI * 1.4 + Math.PI * 0.3;
      return [Math.cos(a) * 0.17, Math.sin(a) * 0.17];
    }).concat(
      Array.from({ length: 14 }, (_, i) => {
        const a = Math.PI * 1.7 - (i / 13) * Math.PI * 1.4;
        return [0.07 + Math.cos(a) * 0.13, 0.03 + Math.sin(a) * 0.13];
      })
    );
    block('blok', 0.62, 0.62, 0.56, '#7ba4cf', crescent, '#f0d083');
    block('geel', 0.46, 0.31, 0.48, '#e9c161', circlePts(0.075, 5, 20), '#c96f7b');
    {
      // the toy chest: far too heavy to shift, with a small dark gap under it between its feet
      const g = group('kist'),
        w = 1.0,
        h = 0.93,
        d = 0.72;
      put(box(w - 0.04, h - 0.14, d - 0.04, '#b28560'), 0, 0.07 + (h - 0.14) / 2, 0, g);
      put(box(w, 0.09, d, '#94694a'), 0, h - 0.045, 0, g);
      for (const s of [-0.34, 0.34]) put(box(0.08, h - 0.1, d + 0.01, GOLD), s, 0.06 + (h - 0.1) / 2, 0, g);
      for (const s of [-1, 1]) put(box(0.16, 0.08, d - 0.04, '#94694a'), s * (w / 2 - 0.1), 0.04, 0, g);
      flat(star(0.18), 0.02, '#f0d083', 0, h * 0.5, d / 2 + 0.005, g);
      put(box(0.16, 0.12, 0.03, GOLD), 0, h - 0.13, d / 2 + 0.01, g);
    }
    {
      // the low cart: a mint board on four red wheels
      const g = group('kar'),
        w = 0.9,
        h = 0.31,
        d = 0.68;
      put(box(w, 0.1, d, '#9ccfc2'), 0, h - 0.05, 0, g);
      put(box(w - 0.1, 0.05, d - 0.12, '#7fb5a8'), 0, h - 0.12, 0, g);
      for (const x of [-0.29, 0.29])
        for (const z of [d / 2 - 0.02, -d / 2 + 0.02]) {
          const q = new THREE.Group();
          q.userData.live = true;
          put(q, x, 0.13, z, g);
          q.add(card(circlePts(0.13, 7, 22), 0.06, C('#c9545a'), C(CREAM)));
          put(card(sq(0.2, 0.035), 0.075, C(CREAM)), 0, 0, 0, q);
          put(card(sq(0.035, 0.2), 0.075, C(CREAM)), 0, 0, 0, q);
          wheels.push(q);
        }
    }
    {
      // the iron weight: from a pair of scales as big as a house
      const g = group('ijzer'),
        w = 0.46,
        h = 0.46;
      const pts = [
        [-w / 2, 0],
        [w / 2, 0],
        [w / 2, 0.08],
        [w / 2 - 0.05, 0.13],
        [w / 2 - 0.07, h],
        [-w / 2 + 0.07, h],
        [-w / 2 + 0.05, 0.13],
        [-w / 2, 0.08]
      ];
      put(card(pts, 0.44, C('#77718a'), C('#5f5a72')), 0, 0, 0, g);
      put(card(circlePts(0.11, 3, 24), 0.03, C(GOLD), C(GOLD), [circlePts(0.065, 4, 18).reverse()]), 0, 0.22, 0.24, g);
    }
    const board = new THREE.Group();
    {
      // the seesaw: two gabled trestles and a long board
      const g = group('wip');
      for (const z of [-0.3, 0.3])
        put(
          card(
            [
              [-0.34, 0],
              [0.34, 0],
              [0.3, 0.09],
              [0.07, SEE.hp - 0.03],
              [-0.07, SEE.hp - 0.03],
              [-0.3, 0.09]
            ],
            0.07,
            C('#a493c9'),
            C('#8f7eb6')
          ),
          0,
          0,
          z,
          g
        );
      const axle = box(0.1, 0.1, 0.78, GOLD);
      put(axle, 0, SEE.hp - 0.07, 0, g);
      live(board, 0, SEE.hp, 0, g);
      put(box(SEE.L, SEE.t, SEE.half * 2, '#e0b9a0'), 0, 0, 0, board);
      for (const s of [-1, 1])
        put(box(0.3, SEE.t + 0.012, SEE.half * 2 + 0.01, '#c96f7b'), s * (SEE.L / 2 - 0.15), 0, 0, board);
      put(box(0.05, SEE.t + 0.012, SEE.half * 2 + 0.01, CREAM), 0, 0, 0, board);
    }
    {
      const g = group('plank');
      put(box(PLANK.L, PLANK.t, PLANK.half * 2, '#d3ad7c'), 0, -PLANK.t / 2, 0, g);
      for (const z of [-0.13, 0.12]) {
        const l = box(PLANK.L - 0.1, 0.006, 0.014, WOOD2);
        put(l, 0, 0.001, z, g);
        l.castShadow = false;
      }
      for (const s of [-1, 1])
        put(box(0.06, PLANK.t + 0.012, PLANK.half * 2 + 0.01, WOOD2), s * (PLANK.L / 2 - 0.1), -PLANK.t / 2, 0, g);
    }

    /* ---------------- the lift, its basket and their rope ---------------- */
    const rope = (w = 0.022, to = root) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(w, w, 1, 7), C(ROPE));
      m.castShadow = true;
      m.userData.live = true;
      to.add(m);
      return m;
    };
    /** a rope stretched from a to b */
    const stretch = (m, ax, ay, az, bx, by, bz) => {
      const dx = bx - ax,
        dy = by - ay,
        dz = bz - az,
        l = Math.max(0.01, Math.hypot(dx, dy, dz));
      m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      m.scale.set(1, l, 1);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx / l, dy / l, dz / l));
    };
    const liftG = new THREE.Group(),
      baskG = new THREE.Group(),
      hookG = new THREE.Group(),
      RZ = Z0 - LIFT.half + 0.05,
      YOKE = 1.38;
    live(liftG, LIFT.x, 0, Z0);
    live(baskG, BASK.x, 0, Z0);
    {
      put(box(LIFT.hw * 2, LIFT.t, LIFT.half * 2, '#c96f7b'), 0, -LIFT.t / 2, 0, liftG);
      put(box(LIFT.hw * 2 - 0.16, 0.012, LIFT.half * 2 - 0.14, '#e2a3ab'), 0, 0.002, 0, liftG);
      // (the ropes and the bar at the back, so that nothing hangs in front of her)
      put(box(LIFT.hw * 2 + 0.06, 0.07, 0.08, GOLD), 0, YOKE, RZ - Z0, liftG);
      for (const s of [-1, 1]) {
        const r = rope(0.02, liftG);
        stretch(r, s * (LIFT.hw - 0.03), 0, RZ - Z0, s * (LIFT.hw - 0.03), YOKE, RZ - Z0);
      }
      live(hookG, LIFT.x - LIFT.hw - 0.04, BALC.y + 0.03, Z0 + LIFT.half - 0.03);
      put(
        card(
          [
            [-0.03, 0],
            [0.03, 0],
            [0.03, 0.12],
            [0.13, 0.12],
            [0.13, 0.17],
            [-0.03, 0.17]
          ],
          0.05,
          C(GOLD)
        ),
        0,
        0,
        0,
        hookG
      );
      // the basket: woven, low, open
      const w = BASK.hw * 2,
        d = BASK.half * 2;
      put(box(w - 0.04, 0.04, d - 0.04, WOOD2), 0, -0.02, 0, baskG);
      const weave = (len, n) => {
        const q = new THREE.Group();
        for (let r = 0; r < 3; r++)
          for (let i = 0; i < n; i++) {
            const c = (i + r) % 2 ? '#cfa56e' : '#b98c57';
            flat(
              sq(len / n + 0.004, 0.09),
              0.03 + ((i + r) % 2) * 0.012,
              c,
              -len / 2 + ((i + 0.5) * len) / n,
              0.045 + r * 0.088,
              0,
              q
            );
          }
        put(box(len + 0.04, 0.045, 0.07, '#a57d52'), 0, 0.285, 0, q);
        return q;
      };
      put(weave(w, 8), 0, 0, d / 2, baskG);
      put(weave(w, 8), 0, 0, -d / 2, baskG);
      for (const s of [-1, 1]) {
        const q = weave(d, 6);
        q.rotation.y = Math.PI / 2;
        put(q, (s * w) / 2, 0, 0, baskG);
      }
      for (const s of [-1, 1]) {
        const r = rope(0.018, baskG);
        stretch(r, s * (w / 2 - 0.02), 0.28, -d / 2, 0, YOKE + 0.35, RZ - Z0);
      }
    }
    // the beam under the ceiling with its two wheels
    const pulleys = [];
    {
      put(box(3.1, 0.13, 0.16, WOOD2), (LIFT.x + BASK.x) / 2, PULLEY + 0.27, RZ - 0.02);
      for (const x of [LIFT.x + 0.17, BASK.x - 0.17]) {
        put(box(0.07, 0.3, 0.05, GOLD), x, PULLEY + 0.12, RZ - 0.08);
        const q = new THREE.Group();
        live(q, x, PULLEY, RZ);
        q.add(card(circlePts(0.17, 9, 26), 0.06, C('#a493c9'), C(CREAM)));
        for (const a of [0, Math.PI / 2]) put(card(sq(0.27, 0.035), 0.075, C(CREAM)), 0, 0, 0, q).rotation.z = a;
        pulleys.push(q);
      }
    }
    const rA = rope(),
      rB = rope(),
      rTop = rope(),
      rCall = rope(0.02),
      ring = new THREE.Group();
    live(ring);
    {
      const m = card(circlePts(0.17, 21, 28), 0.05, C('#d98a9c'), C('#c4748a'), [circlePts(0.095, 22, 20).reverse()]);
      put(m, 0, -0.17, 0, ring);
      put(box(0.09, 0.08, 0.09, GOLD), 0, 0.02, 0, ring);
    }

    /* ---------------- the key ---------------- */
    const key = keyCard(KEYCOL[3]);
    key.scale.setScalar(1.55);
    live(key, KEY[0], KEY[1], WZ + 0.22);
    const carried = carriedKey(S, NAME),
      reward = keyReward(S, 3);
    let keyWob = 0;

    /* ---------------- a finger on a piece ---------------- */
    // Generous hands: every piece has an unseen sheet behind it, at least 0.7 each way (44 points on a phone lying down). What
    // is really seen under the finger is nearer the camera than any sheet, so it comes first
    const ghost = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false, colorWrite: false });
    const pad = (g, w, h, y, z, small = 0.72, more = 0.1) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(Math.max(small, w + more), Math.max(small, h + more)), ghost);
      m.castShadow = m.receiveShadow = false;
      m.position.set(0, y, z);
      g.add(m);
      return m;
    };
    const v3 = new THREE.Vector3();
    /** the finger in the room's x and y, on the upright plane `z` */
    const finger = (cx, cy, z = Z0) => {
      const p = S.fingerAt(cx, cy, v3.set(OX, 1, OZ + z));
      return p ? [p.x - OX, p.y] : null;
    };
    const busy = () => reward.busy() || !!S.playing();
    let held = null; // the piece at the finger: { id, dx, dy, tx, ty, sx, sy, moved, up }
    const out = {}; // how far each piece is held out of the row, towards us
    const lowOf = id => (id === 'plank' ? P.plank.y : P.B[id].y),
      midOf = id => (id === 'plank' ? P.plank.x : P.B[id].x);
    const handle = id => ({
      start(cx, cy) {
        if (!here() || busy() || held || pull) return false;
        const f = finger(cx, cy);
        if (!f) return false;
        held = { id, dx: midOf(id) - f[0], dy: lowOf(id) - f[1], tx: midOf(id), ty: lowOf(id), sx: cx, sy: cy, at: f };
        return true;
      },
      move(cx, cy) {
        const q = held;
        if (!q || q.id !== id) return;
        if (!q.moved) {
          if (Math.hypot(cx - q.sx, cy - q.sy) < 9) return;
          q.moved = true;
          idle = 0;
          q.up = P.grab(id);
          if (q.up) sfx.pop();
          // (what she was on her way to may have changed: she waits and sees)
          nav = shove = null;
          if (!q.up && P.herOn(P.carried(id)) && id !== 'kar' && id !== 'kist') {
            // she stands on it: low down she steps off it and lets it go; high up it only creaks under her
            if (her.feet < 0.7) {
              q.wait = 1.6;
              goTo({ x: her.x, y: 0, z: ROOM.front, lane: 2 });
            } else {
              shakes[id] = 1;
              sfx.squeak();
            }
          }
        }
        const f = finger(cx, cy);
        if (f) {
          q.tx = f[0] + q.dx;
          q.ty = f[1] + q.dy + (q.up ? 0.1 : 0);
        }
      },
      end() {
        const q = held;
        held = null;
        if (!q) return;
        if (!q.moved) return tapPiece(id, q.at);
        // (it lands where the finger let go, also after a quick move it had not caught up with yet)
        if (q.up) P.carry(id, q.tx, q.ty, 0.1);
        P.drop(id);
      },
      cancel() {
        const q = held;
        held = null;
        if (q && q.moved) P.drop(id);
      }
    });
    const padOf = {
      kist: [1, 0.93],
      kar: [0.9, 0.31],
      krukje: [0.62, 0.31],
      blok: [0.62, 0.62],
      geel: [0.46, 0.31],
      ijzer: [0.46, 0.46]
    };
    for (const id of Object.keys(G)) {
      out[id] = 0;
      S.glue(G[id]);
      if (padOf[id]) pad(G[id], ...padOf[id], padOf[id][1] / 2, -0.3);
      // (between the stool's legs and the cart's wheels it is still the stool and the cart)
      if (id === 'krukje' || id === 'kar') pad(G[id], ...padOf[id], padOf[id][1] / 2, 0.29, 0, 0);
      if (id === 'plank') pad(G[id], PLANK.L, 0.1, 0, -0.36);
      if (id === 'wip') {
        S.glue(board);
        pad(board, SEE.L - 0.1, 0.1, 0, -0.45);
      }
      S.drag(G[id], handle(id));
    }
    for (const g of [liftG, baskG, ring, key, hookG]) S.glue(g);
    for (const w of [...wheels, ...pulleys]) S.glue(w);

    /* ---------------- the rope that calls the lift ---------------- */
    let pull = null, // the finger on the ring: { y0, h0, hook, got }
      tug = null; // she pulls it herself: { t, free }
    let ringY = 0; // how far the ring is drawn down now
    pad(ring, 0.5, 0.6, -0.16, -0.05);
    S.drag(ring, {
      start(cx, cy) {
        if (!here() || busy() || held || tug) return false;
        const f = finger(cx, cy, RZ);
        if (!f) return false;
        pull = { y0: f[1], h0: P.lift.h, hook: P.lift.hook, sx: cx, sy: cy, d: 0 };
        return true;
      },
      move(cx, cy) {
        if (!pull) return;
        if (Math.hypot(cx - pull.sx, cy - pull.sy) > 9) pull.moved = true;
        const f = finger(cx, cy, RZ);
        if (!f || !pull.moved) return;
        idle = 0;
        pull.d = clamp(pull.y0 - f[1], 0, 0.62);
        if (pull.hook) {
          // (hooked already: a tug lets it go)
          if (pull.d > 0.3 && !pull.got) {
            pull.got = true;
            P.lift.hook = false;
            sfx.click();
          }
        } else P.lift.pull = clamp(pull.h0 * (1 - pull.d / 0.5), 0, 1);
      },
      end() {
        const q = pull;
        pull = null;
        P.lift.pull = null;
        if (q && !q.moved) tapRing();
      },
      cancel() {
        pull = null;
        P.lift.pull = null;
      }
    });
    const tapRing = () => {
      if (busy()) return;
      idle = 0;
      // standing on the lift she pulls the lift's own rope; else she goes to the ring
      if (her.sup === 'lift') {
        tug = { t: 0, free: P.lift.hook };
        return;
      }
      goTo({ x: RING[0], y: BALC.y, z: null }, left => {
        if (Math.abs(her.x - RING[0]) < 0.7 && her.feet > BALC.y - 0.1 && her.feet < BALC.y + 0.7)
          tug = { t: 0, free: P.lift.hook };
        else ringNod = 1;
      });
    };
    let ringNod = 0;

    /* ---------------- her way ---------------- */
    let nav = null, // { goal, then, pts, k, age, stuck }
      shove = null, // she pushes a piece: { id, dir, left }
      raw = [0, 0],
      own = false,
      edge = 0,
      pushing = 0,
      idle = 0,
      tip = -1; // on tiptoe under the key
    /** off to the place nearest goal = { x, y, z, id }; then(left): there, and how far off it still is */
    function goTo(goal, then = null) {
      if (busy()) return;
      shove = null;
      tip = -1;
      const w = P.way(her, goal);
      if (!w) return;
      nav = { goal, then, pts: w.pts, k: 0, age: 0, left: w.left, tries: 0 };
    }
    const beside = (id, side) => {
      const b = P.B[id];
      return { x: b.x + side * (b.w / 2 + 0.24), y: b.y, z: null, lane: 0 };
    };
    /** a tap on a piece: she gets onto it if there is a way up; else she goes and gives it a push */
    function tapPiece(id, f) {
      if (busy()) return;
      idle = 0;
      const top =
          id === 'plank'
            ? { x: f[0], y: P.plankAt(f[0]), z: null, id: 'plank' }
            : id === 'wip'
              ? { x: f[0], y: P.seeAt(f[0]), z: null, id: 'wipplank' }
              : { x: clamp(f[0], P.B[id].x - 0.15, P.B[id].x + 0.15), y: P.B[id].y + P.B[id].h, z: null, id },
        w = P.way(her, top);
      if (w && w.end.id === top.id) return goTo(top);
      if (id === 'plank' || id === 'wip') return goTo({ x: f[0], y: 0, z: ROOM.front });
      const b = P.B[id],
        side = her.x < b.x ? -1 : 1;
      for (const s of [side, -side]) {
        const to = beside(id, s),
          q = P.way(her, to);
        if (!q || Math.abs(q.end.x - to.x) > 0.16 || Math.abs(q.end.t - b.y) > 0.1 || q.end.l !== 0) continue;
        return goTo(to, () => {
          if (Math.abs(her.x - P.B[id].x) > P.B[id].w / 2 + 0.6) return;
          shove = { id, dir: -s, left: 0.75, t: 0 };
          girl.face = -s;
          girl.dirX = -s;
          girl.dirZ = 0;
          girl.view = 'side';
        });
      }
      // (no room beside it: she goes and stands before it)
      goTo({ x: b.x, y: 0, z: ROOM.front });
    }
    const wallTap = hit => {
      if (!here() || !hit || !hit.point) return;
      const x = hit.point.x - OX,
        y = hit.point.y;
      goTo({ x, y: Math.max(0, y - 0.25), z: null });
    };
    S.tap(back, wallTap);
    for (const g of stand)
      S.tap(
        g,
        hit => here() && goTo({ x: hit && hit.point ? hit.point.x - OX : 2.6, y: BALC.y, z: null, id: 'balkon' }),
        'balkon'
      );
    S.tap(liftG, () => here() && goTo({ x: LIFT.x, y: P.liftTop(), z: null, id: 'lift' }), 'lift');
    S.tap(baskG, () => here() && goTo({ x: BASK.x, y: P.baskTop(), z: null, id: 'mand' }), 'mand');
    const tryKey = () => {
      if (!here() || busy() || had('sleutel-3')) return;
      idle = 0;
      goTo({ x: KEY[0], y: KEY[1] - REACH, z: null }, () => {
        if (canReach()) return;
        tip = 0;
        girl.poseName = 'up';
        girl.view = 'back';
        girl.hopV = 2.2;
        sfx.hop();
        keyWob = 1;
      });
    };
    S.tap(key, tryKey, 'sleutel');
    const canReach = () => her.feet >= KEY[1] - REACH && Math.abs(her.x - KEY[0]) < 1.3 && her.on;

    // every tap on the floor goes by her own way over the pieces, not by the island's way-finding
    S.levelWay((wx, wz, then) => {
      if (!here()) return false;
      if (busy()) return true;
      const x = wx - OX,
        z = wz - OZ;
      idle = 0;
      if (z > ROOM.front - 0.12) {
        // (on the mat, or anywhere along the front edge: out)
        const zz = z > D / 2 - 0.46 ? D / 2 + 0.1 : z;
        goTo({ x, y: 0, z: ROOM.front, front: zz }, null);
      } else goTo({ x, y: 0, z });
      return true;
    });
    S.guide((ix, iz, ownPush, goal) => {
      if (!here()) return null;
      raw = [ix, iz];
      own = ownPush || !!goal;
      if (reward.busy() || glide || hopper || shove || tug) return [0, 0];
      if (own && (ix || iz)) {
        nav = null;
        tip = -1;
        if (pushing > 0) return [0, 0];
        // (along the row she keeps to its middle, so a stick held to the right climbs a stair and does not walk past it)
        return null;
      }
      if (!nav) return tip >= 0 ? [0, 0] : null;
      const q = nav.pts[nav.k];
      if (!q) {
        // the last bit, over the open floor
        const n = nav,
          fx = n.goal.front !== undefined ? clamp(n.goal.x, -W / 2 + 0.25, W / 2 - 0.25) : her.x,
          fz = n.goal.front !== undefined ? n.goal.front : her.z;
        const dx = fx - her.x,
          dz = fz - her.z,
          d = Math.hypot(dx, dz);
        if (d < 0.07 || n.goal.front === undefined || (n.last || 0) > 4) {
          nav = null;
          if (n.then) n.then(n.left);
          return [0, 0];
        }
        n.last = (n.last || 0) + 1 / 60;
        return [dx / d, dz / d];
      }
      if (q.hop) {
        hop(q);
        nav.k++;
        return [0, 0];
      }
      const dx = q.x - her.x,
        dz = q.z - her.z,
        d = Math.hypot(dx, dz);
      if (d < 0.05) {
        nav.k++;
        return [dx, dz];
      }
      return [dx / d, dz / d];
    });
    /** she hops down to q = { x, z, t, id } */
    function hop(q) {
      hopper = { from: [her.x, her.feet, her.z], to: q, t: 0, T: 0.3 + 0.13 * Math.max(0.3, her.feet - q.t) };
      if (Math.abs(q.x - her.x) > 0.05) girl.face = Math.sign(q.x - her.x);
      sfx.hop();
    }

    /* ---------------- pushing ---------------- */
    /** the piece right in front of her in direction dir that she can push from where she stands, or null */
    const ahead = (dir, far = 0.14) => {
      if (Math.abs(her.z - Z0) > 0.36) return null;
      let best = null,
        bd = far + HER.side;
      for (const b of P.boxes) {
        if (b.held || b.y > her.feet + 0.8 || b.y + b.h < her.feet + HER.step + 0.01) continue;
        const gap = dir > 0 ? b.x - b.w / 2 - her.x : her.x - b.x - b.w / 2;
        if (gap > -0.1 && gap < bd) {
          bd = gap;
          best = b.id;
        }
      }
      return best;
    };
    let rolled = 0;
    const pushIt = (id, dir, dt) => {
      const m = P.slide(id, dir * dt * (P.B[id].wt > 3 && !P.rolls(id) ? 0.8 : 1.15));
      her.x += m;
      // (she keeps right behind it)
      const b = P.B[id],
        at = b.x - dir * (b.w / 2 + HER.side + 0.02),
        d = clamp(at - her.x, -dt * 1.6, dt * 1.6);
      if (P.stepTo(her.x + d, her.z)) her.x += d;
      pushing = 0.12;
      rolled += Math.abs(m);
      if (rolled > 0.34) {
        rolled = 0;
        sfx.swish(0.8);
      }
      return Math.abs(m);
    };
    // the chest without wheels: it creaks and gives a little, and stays where it is
    const strain = {};
    girl.stairAct = girl.act;
    const walkPush = tick => {
      if (here() && pushing > 0) girl.setFrame(1 + (tick % 12), 'side');
    };

    /* ---------------- a frame ---------------- */
    let parked = false,
      cycle = S.gear.cycle || 0,
      was = false,
      intro = 0,
      best = 0,
      hint = 0,
      sway = 0,
      feet0 = 0,
      rung = 0,
      turn = 0,
      lastKar = P.B.kar.x,
      lastH = 0,
      baskSwing = 0,
      baskV = 0;
    function step({ dt }) {
      const on = here();
      if (on && uni) {
        parked = true;
        uni.away = true;
        uni.busy = true;
      } else if (parked && uni) {
        parked = false;
        uni.away = false;
        uni.busy = false;
      }
      lamp.intensity += (2.1 - lamp.intensity) * Math.min(1, dt * 3);
      if ((S.gear.cycle || 0) !== cycle) {
        // (a new story round: everything stands as it stood)
        cycle = S.gear.cycle || 0;
        P.reset();
      }
      if (!on) {
        if (was) {
          if (held && held.moved) P.drop(held.id);
          held = pull = tug = nav = shove = hopper = glide = null;
          P.lift.pull = null;
          girl.floatY = undefined;
          if (girl.act === walkPush) girl.act = girl.stairAct;
        }
        was = false;
        reward.step(dt);
        carried.step(true);
        return;
      }
      if (!was) {
        was = true;
        // first the key, high up; then the whole room
        intro = had('sleutel-3') ? 0 : 1.9;
        girl.stairAct = girl.act;
        girl.act = walkPush;
        her.feet = 0;
        her.sup = 'vloer';
      }
      if (intro > 0) {
        intro -= dt;
        const [kx] = S.at([KEY[0] + 0.5, 0]);
        S.lens({ ax: kx, span: 5.4, tall: 5.4, ly: 2.75 });
      }
      // where the walking took her
      her.x = girl.x - OX;
      her.z = girl.z - OZ;
      her.on = !hopper && !reward.busy();
      if (!hopper && !glide) P.feet();
      const x0 = her.x;
      if (held && held.wait > 0) {
        held.wait -= dt;
        if (!P.herOn(P.carried(held.id)) && her.z > Z0 + 0.45) {
          held.wait = 0;
          held.up = P.grab(held.id);
          if (held.up) sfx.pop();
        }
      } else if (held && held.moved) P.carry(held.id, held.tx, held.ty, dt);

      // pushing: by walking into something, or after a tap on it
      pushing = Math.max(0, pushing - dt);
      if (shove) {
        shove.t += dt;
        const b = P.B[shove.id],
          near = Math.abs(her.x - b.x) < b.w / 2 + 0.42,
          m = near ? pushIt(shove.id, shove.dir, dt) : 0;
        shove.left -= m;
        if (m < 1e-4) heave(shove.id, dt);
        if (!near || shove.left <= 0 || (m < 1e-4 && shove.t > 0.7)) shove = null;
      } else if (own && !hopper && !glide && !tug && Math.hypot(...raw) > 0.5) {
        const dir = Math.sign(raw[0]),
          side = Math.abs(raw[0]) > Math.abs(raw[1]);
        const id = side ? ahead(dir) : null;
        let m = 0;
        if (id) {
          m = pushIt(id, dir, dt);
          if (m < 1e-4) {
            heave(id, dt);
            pushing = Math.max(pushing, 0.05);
          }
        }
        // over an edge that is too high to step off she hops, once she has pushed on for a moment
        const l = Math.hypot(...raw),
          ux = raw[0] / l,
          uz = raw[1] / l,
          ways = side ? [[dir, 0]] : [[0, Math.sign(uz)]];
        let to = null;
        if (!id && !P.stepTo(her.x + ux * 0.06, her.z + uz * 0.06))
          for (const [dx, dz] of ways)
            for (const far of dz ? [0.5, 0.75, 1.0] : [0.2, 0.3, 0.4]) {
              const s = !to && P.dropTo(her.x + dx * far, clamp(her.z + dz * far, Z0, D / 2 - 0.4));
              if (s) to = { x: her.x + dx * far, z: clamp(her.z + dz * far, Z0, D / 2 - 0.4), t: s.t, id: s.id };
            }
        edge = to ? edge + dt : 0;
        if (edge > 0.22) {
          edge = 0;
          hop(to);
        }
        // (a stick held along the row keeps her in the middle of it, so she climbs a stair and does not walk off its side)
        if (side && !id && her.z < Z0 + 0.42 && Math.abs(her.z - Z0) > 0.02 && her.feet > 0.05) {
          const d = clamp(Z0 - her.z, -dt * 0.8, dt * 0.8);
          if (P.stepTo(her.x, her.z + d)) her.z += d;
        }
      } else edge = 0;

      P.step(dt);

      // something comes down where she is, or has shut her in: she steps aside
      if (!glide && !hopper && P.squeezed()) {
        const a = P.aside();
        if (a) {
          if (her.feet - a.t > HER.step) hop(a);
          else glide = { ...a, t0: 0 };
          nav = shove = tug = null;
        }
      }
      if (glide) {
        const dx = glide.x - her.x,
          dz = glide.z - her.z,
          d = Math.hypot(dx, dz),
          m = Math.min(d, dt * 3);
        glide.t0 += dt;
        if (d > 0.01) {
          her.x += (dx / d) * m;
          her.z += (dz / d) * m;
          pushing = 0.05;
        }
        her.feet += clamp(glide.t - her.feet, -dt * 3, dt * 3);
        if (d < 0.02 || glide.t0 > 1.2) {
          her.feet = glide.t;
          her.sup = glide.id;
          glide = null;
        }
      }
      if (hopper) {
        const h = hopper,
          u = Math.min(1, (h.t += dt) / h.T),
          [ax, ay, az] = h.from,
          q = h.to,
          up = 0.34;
        her.x = ax + (q.x - ax) * u;
        her.z = az + (q.z - az) * u;
        const y = ay + (q.t - ay) * u * u + Math.sin(Math.PI * Math.min(1, u * 1.15)) * up * (1 - u);
        her.feet = y;
        girl.floatY = y;
        girl.y = y;
        if (u >= 1) {
          her.feet = q.t;
          her.sup = q.id;
          her.on = true;
          girl.floatY = undefined;
          girl.y = q.t;
          hopper = null;
          sfx.thud();
          S.confetti(girl.x, q.t + 0.04, girl.z, ['#e6dccf', '#d5cae8'], 5, undefined, 1.0);
          if (nav) replan();
        }
      }
      girl.x = OX + her.x;
      girl.z = OZ + her.z;
      // (up a step: a little bounce, so a climb is seen)
      if (!hopper && her.feet - feet0 > 0.17 && her.sup !== 'lift') {
        girl.hopV = Math.max(girl.hopV || 0, 1.5);
        sfx.hop();
      }
      feet0 = her.feet;

      // her way: look again when it changed under her
      if (nav && !hopper) {
        nav.age += dt;
        const still = Math.hypot(her.x - (nav.lx ?? 99), her.z - (nav.lz ?? 99)) < 0.004;
        nav.lx = her.x;
        nav.lz = her.z;
        nav.stuck = still ? (nav.stuck || 0) + dt : 0;
        if (nav.stuck > 0.18) {
          nav.stuck = 0;
          if (nav.tries++ > 5) {
            const n = nav;
            nav = null;
            if (n.then) n.then(n.left);
          } else replan();
        }
      }
      rope3(dt);
      if (tip >= 0) {
        tip += dt;
        if (tip > 0.9) {
          tip = -1;
          girl.poseName = null;
        }
      }

      // the key, when her hands really come that high
      if (!reward.has() && canReach() && !hopper && !tug) {
        nav = shove = null;
        girl.poseName = 'up';
        girl.view = 'back';
        reach += dt;
        if (reach > 0.5) {
          girl.poseName = null;
          reward.give([KEY[0], KEY[1], WZ + 0.22]);
        }
      } else reach = 0;

      const posing = girl.poseName === 'hold';
      if (pushing > 0 && !girl.poseName) {
        girl.poseName = 'hold';
        posed = true;
      } else if (posed && pushing <= 0) {
        if (posing) girl.poseName = null;
        posed = false;
      }
      sounds();
      clue(dt, Math.abs(her.x - x0) > 1e-4);
      reward.step(dt);
      carried.step(reward.busy() || tug !== null || tip >= 0);
      draw(dt);
    }
    let reach = 0,
      posed = false;
    function replan() {
      const w = P.way(her, nav.goal);
      if (!w) return;
      nav.pts = w.pts;
      nav.k = 0;
      nav.left = w.left;
    }
    const heave = (id, dt) => {
      strain[id] = (strain[id] || 0) + dt;
      if (strain[id] > 0.45) {
        strain[id] = 0;
        shakes[id] = 1;
        sfx.squeak();
      }
    };
    const shakes = {};
    /** she pulls the ring down herself */
    function rope3(dt) {
      if (tug) {
        tug.t += dt;
        const down = clamp(tug.t / 0.35, 0, 1);
        girl.poseName = 'up';
        girl.view = 'back';
        if (tug.free) {
          if (tug.t > 0.35) {
            P.lift.hook = false;
            sfx.click();
            tug = null;
          }
        } else {
          P.lift.pull = clamp(1 - tug.t * 0.7, 0, 1);
          if ((P.lift.hook && tug.t > 0.5) || tug.t > 4) {
            P.lift.pull = null;
            tug = null;
          }
        }
        if (tug) ringY += (0.42 * down - ringY) * Math.min(1, dt * 7);
        else girl.poseName = null;
      } else ringY += ((pull ? pull.d : 0) - ringY) * Math.min(1, dt * (pull ? 20 : 5));
      ringNod = Math.max(0, ringNod - dt * 1.3);
    }
    function sounds() {
      for (const e of P.ev) {
        if (e.kind === 'thud' && e.v > 1.4) {
          sfx.thud();
          if (e.on === 'mand') {
            baskV += 1.4;
            sfx.boing();
          }
        } else if (e.kind === 'hook') sfx.click();
        else if (e.kind === 'unhook') {
          sfx.click();
          sfx.whoosh();
        } else if (e.kind === 'top') sfx.note(523.3);
        else if (e.kind === 'dock') sfx.thud();
        else if (e.kind === 'wheels') {
          sfx.click();
          sfx.boing();
        }
      }
      P.ev.length = 0;
    }
    /** a long while without getting any higher: the light catches the key, and the empty rope creaks. No more than that */
    function clue(dt, moving) {
      const high = Math.max(her.feet, P.lift.h * 0.5);
      if (high > best + 0.25) {
        best = high;
        idle = 0;
      }
      idle += dt;
      if (idle > 80 && !reward.has()) {
        idle = 20;
        hint = 1;
        keyWob = 0.6;
        baskV += 0.7;
        sfx.squeak();
      }
      hint = Math.max(0, hint - dt * 0.4);
    }

    function draw(dt) {
      for (const b of P.boxes) {
        const g = G[b.id],
          z = held && held.id === b.id && held.up ? 0.5 : 0;
        let o = out[b.id];
        // (and what stands on it comes along)
        const on = held && held.up && P.carried(held.id).includes(b.id) ? 0.5 : z;
        o = out[b.id] += (on - o) * Math.min(1, dt * 11);
        shakes[b.id] = Math.max(0, (shakes[b.id] || 0) - dt * 2.4);
        const s = shakes[b.id];
        g.position.set(b.x + Math.sin(s * 34) * 0.018 * s, b.y, Z0 + o);
        g.rotation.z = b.id === 'wip' ? 0 : b.tilt + Math.sin(s * 34) * 0.012 * s;
      }
      // (what stands on a block that lies askew on the seesaw lies askew with it)
      const lean = b => {
        const u = P.B[b.sup];
        if (!u || u.id === 'wip' || b.held) return b.tilt;
        const t = lean(u);
        if (!t) return b.tilt;
        const g = G[b.id],
          o = G[u.id].position,
          dx = b.x - u.x,
          dy = b.y - u.y;
        g.position.x = o.x + dx * Math.cos(t) - dy * Math.sin(t);
        g.position.y = o.y + dx * Math.sin(t) + dy * Math.cos(t);
        g.rotation.z = t;
        return t;
      };
      for (const b of P.boxes) lean(b);
      board.rotation.z = P.see.a;
      const op = held && held.id === 'plank' && held.up ? 0.5 : 0;
      out.plank += (op - out.plank) * Math.min(1, dt * 11);
      G.plank.position.set(P.plank.x, P.plank.y, Z0 + out.plank);
      G.plank.rotation.z = P.plank.a;
      const dk = P.B.kar.x - lastKar;
      lastKar = P.B.kar.x;
      if (P.B.kar.y < 0.05 || !P.B.kar.held) for (const w of wheels) w.rotation.z -= dk / 0.13;

      // the lift, the basket (it swings a little when something drops in) and all the rope between them
      const yl = P.liftTop(),
        yb = P.baskTop(),
        dh = P.lift.h - lastH;
      lastH = P.lift.h;
      turn += (dh * LIFT.travel) / 0.17;
      pulleys.forEach(p => (p.rotation.z = -turn));
      baskV += (-baskSwing * 38 - baskV * 2.2) * dt;
      baskSwing += baskV * dt * 0.4;
      liftG.position.y = yl;
      baskG.position.y = yb;
      baskG.rotation.z = baskSwing * 0.12;
      hookG.rotation.z += ((P.lift.hook ? 0 : 0.9) - hookG.rotation.z) * Math.min(1, dt * 12);
      stretch(rA, LIFT.x, yl + YOKE, RZ, LIFT.x, PULLEY, RZ);
      stretch(rB, BASK.x + baskSwing * 0.1, yb + YOKE + 0.35, RZ, BASK.x, PULLEY, RZ);
      stretch(rTop, LIFT.x + 0.17, PULLEY + 0.17, RZ, BASK.x - 0.17, PULLEY + 0.17, RZ);
      const ry = RING[1] - ringY - Math.sin(ringNod * 16) * 0.05 * ringNod + dh * 0;
      ring.position.set(RING[0], ry, RZ);
      stretch(rCall, RING[0], ry + 0.04, RZ, BASK.x - 0.3, PULLEY - 0.05, RZ);

      key.visible = !reward.has();
      keyWob = Math.max(0, keyWob - dt * 0.8);
      key.position.y = KEY[1] + 0.03 * hint;
      key.rotation.z = 0.1 + Math.sin(keyWob * 26) * keyWob * 0.22;
    }
    draw(0.001);

    /* ---------------- for the tests ---------------- */
    const state = () => ({
      her: { x: her.x, z: her.z, feet: her.feet, sup: her.sup },
      pieces: Object.fromEntries(P.boxes.map(b => [b.id, [+b.x.toFixed(3), +b.y.toFixed(3), b.sup]])),
      plank: { x: P.plank.x, y: P.plank.y, a: P.plank.a, sup: P.plank.sup },
      see: P.see.a,
      lift: { h: P.lift.h, hook: P.lift.hook, basket: P.lift.Wb, load: P.lift.Wp },
      held: held && held.id,
      nav: !!nav,
      key: had('sleutel-3'),
      reward: reward.busy()
    });
    /** where on the page piece `id` (or 'ring') can be taken hold of, and where the room's (x, y) is in the row */
    const screenOf = (x, y, z = Z0) => S.onScreen(OX + x, y, OZ + z);
    const toy = {
      state,
      screenAt: (id, x, y) => {
        if (id === 'ring') return screenOf(RING[0], RING[1] - ringY - 0.17, RZ);
        if (id === 'plank') return screenOf(P.plank.x, P.plank.y, Z0 + PLANK.half);
        if (id === 'wip') return screenOf(P.B.wip.x, P.B.wip.y + 0.3, Z0 + 0.3);
        if (id) return screenOf(P.B[id].x, P.B[id].y + P.B[id].h / 2, Z0 + P.B[id].half);
        return screenOf(x, y);
      },
      wait: () => {
        idle = 79;
      },
      reset: () => P.reset()
    };
    return {
      start: [0, D / 2 - 0.95],
      uni: [-2.2, D / 2 - 0.7],
      shadow: { follow: 20 },
      step,
      toys: { puzzel3: toy },
      shots: [
        {
          ...roomShot(NAME, 12.2, 11.9),
          ax: 0,
          az: 0.33,
          fx: 0,
          fy: 0,
          fz: 0,
          lag: 1,
          rise: 0.27,
          riseTall: 0.36,
          ly: 1.78,
          dof: 0.35,
          range: 3
        }
      ],
      spots: { sleutel: [KEY[0], KEY[1], WZ + 0.22], lift: [LIFT.x, BALC.y, Z0], ring: [RING[0], RING[1], RZ] },
      places: { start: [0, D / 2 - 0.95], middle: [1.9, 0.35] }
    };
  }
};
