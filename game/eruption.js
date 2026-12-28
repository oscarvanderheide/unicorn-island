// The island comes up out of the sea (the end of the film after the last ring, starchase.js). All of it in one still picture from the south, far enough
// back to see the whole of it, like a pop-up book:
//   still    not a sound. The camera goes back a little, till there is sea all round the boat
//   blub     one bubble
//   bump     a rock comes up right under the boat, and there it stands, on dry land. They look round, and at each other
//   growl    very deep. The camera goes back, to where the whole island will be in the picture, and there it stays
//   pop      and up comes all the rest, much too high, and sinks back wobbling; everybody flies straight up, out of the picture. Tree after tree pops up
//   puff     nothing for a moment. A small cloud
//   down     behind it: her sister and the unicorn, and then the boat. And before it, close by: the girl. Splash, and the picture goes under water
//            (watersheet.js). Behind the water the real island takes the place of this one (set-regenboog.js), and she comes up by its shore (fair-ashore.js)
// This island is only a picture: a few cards, much smaller than the real one. It does not show what stands up there, for that is still a secret.
import { THREE, WATER_Y, blob, slab, paper, whiteEdge } from './kit.js';
import { piece, line, E, S as SM, C, P } from './cut.js';
import { picture, treetop } from './fair-jungle.js';
import { JET } from './fair-ashore.js';
import { waterSheet } from './watersheet.js';
import { somersault, readySomersault } from './somersault.js';

const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k)),
  part = (t, a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
/** when what happens, in seconds from the moment everything is still */
const T = {
  near: 2.2,
  blub: 2.6,
  bump: 3.8,
  look: 5.0,
  growl: 7.3,
  back: 7.1,
  wide: 9.0,
  pop: 9.4,
  puff: 11.8,
  mate: 12.8,
  boat: 14.1,
  fall: 15.6,
  splash: 17.3,
  under: 17.75,
  gone: 18.4
};
// how many dots of a drawing go in a step of the world, and how much of every card stays under water when it is up
const DOTS = 74,
  UNDER = 1.35;
// a hill with leaves all round its edge
const leafy = (cx, base, w, h, n) => {
  const q = [[cx - w, base]];
  for (let i = 0; i <= n * 2; i++) {
    const a = -Math.PI / 2 + (i / (n * 2)) * Math.PI,
      r = i % 2 ? 1 : 0.9;
    q.push([cx + Math.sin(a) * w * r, base - Math.cos(a) * h * r]);
  }
  q.push([cx + w, base]);
  return P(q);
};
/** a layer: `wide` and `high` (above the water) in steps; draw(g, X, Y) with X(x) from its middle, Y(y) from the water up */
const layer = (wide, high, draw) => {
  const w = Math.round(wide * DOTS),
    h = Math.round((high + UNDER + 0.12) * DOTS),
    X = x => w / 2 + x * DOTS,
    Y = y => h - (UNDER + y) * DOTS;
  return { wide, high, D: { w, h, draw: g => draw(g, X, Y, DOTS) } };
};
const HILL = layer(13.6, 6.0, (g, X, Y, u) => {
  for (const [x, w, h, c] of [
    [1.6, 4.4, 5.9, '#3f7049'],
    [-3.4, 3.2, 4.4, '#4b8456'],
    [4.3, 2.3, 3.3, '#4b8456'],
    [0.2, 3.7, 3.9, '#5a9764']
  ])
    piece(g, c, leafy(X(x), Y(-UNDER), w * u, (h + UNDER) * u, 15), 0.8);
});
const ROCK_TOP = 3.1;
const ROCK = layer(12.4, ROCK_TOP, (g, X, Y, u) => {
  const sheet = (...q) => P(q.map(([x, y]) => [X(x), Y(y)])),
    F = -UNDER;
  piece(g, '#8b829b', sheet([-6.0, F], [-5.8, 0.6], [-4.7, 1.7], [-3.3, 1.5], [-2.5, 2.2], [-1.6, 2.0], [-0.5, F]), 0);
  piece(g, '#8b829b', sheet([0.8, F], [1.6, 2.1], [2.9, 2.4], [3.9, 1.5], [5.2, 1.7], [5.9, 0.5], [6.0, F]), 0.6);
  // (its flat top: the boat stands on it)
  piece(g, '#a096ae', sheet([-3.1, F], [-2.7, 1.2], [-2.0, 2.6], [-1.6, ROCK_TOP], [1.7, ROCK_TOP], [2.2, 2.3], [2.7, 1.0], [3.0, F]), 0.9);
  piece(g, '#b1a8be', sheet([-1.5, F], [-1.2, 1.0], [-0.4, 2.0], [1.0, 1.7], [1.6, 0.6], [1.8, F]), 0.8);
  for (const [x, y, l, c] of [
    [-1.5, 3.05, 0.8, '#5d7f56'],
    [-1.15, 3.05, 1.25, '#6b8f5e'],
    [-0.8, 3.05, 0.7, '#5d7f56'],
    [1.0, 3.05, 1.0, '#6b8f5e'],
    [1.38, 3.05, 0.65, '#5d7f56'],
    [-4.6, 1.6, 0.8, '#6b8f5e'],
    [-4.2, 1.55, 0.5, '#5d7f56'],
    [4.4, 1.5, 0.75, '#6b8f5e']
  ])
    piece(g, c, C(X(x), Y(y), X(x + 0.05), Y(y - l), 0.17 * u, 0.08 * u), 0.6);
});
const BEACH = layer(15.6, 0.95, (g, X, Y, u) => {
  const F = -UNDER,
    lie = (...q) => SM(q.map(([x, y]) => [X(x), Y(y)]));
  // (a coral and some weed that stood on the bottom of the sea a moment ago)
  for (const [x, col] of [
    [-5.4, '#e79a90'],
    [4.9, '#d9b3d6']
  ])
    for (const [a, l] of [
      [-0.7, 0.62],
      [0.66, 0.6],
      [-0.2, 0.86],
      [0.3, 0.8]
    ])
      piece(g, col, C(X(x), Y(0.05), X(x + Math.sin(a) * l), Y(0.05 + Math.cos(a) * l), 0.12 * u, 0.1 * u), 0.4);
  piece(g, '#d9c4a2', lie([-7.6, F], [-7.3, -0.1], [-5.4, 0.34], [-2.6, 0.2], [0.4, 0.42], [3.4, 0.22], [5.9, 0.36], [7.3, -0.1], [7.6, F], [0, F - 0.2]), 0);
  piece(g, '#eadabc', lie([-6.9, F], [-6.4, -0.25], [-4.2, 0.08], [-1.2, -0.02], [2.0, 0.14], [4.6, -0.02], [6.5, -0.25], [6.9, F], [0, F - 0.2]), 0.7);
});
// the foam at its foot
const FOAM = layer(17.2, 0.45, (g, X, Y, u) => {
  piece(g, '#a9d5d6', E(X(0), Y(-UNDER * 0.6), 8.3 * u, 0.9 * u), 0);
  for (let i = 0; i < 25; i++) {
    const a = (i - 12) / 12;
    piece(g, '#fbf7ee', E(X(a * 8), Y(0.02 - a * a * 0.42), (0.42 + (i % 3) * 0.07) * u, (0.3 + (i % 2) * 0.06) * u), i ? 0.4 : 0);
  }
});
const TREE = (c1, c2, rib) => {
  const top = treetop(c1, c2, rib);
  return {
    w: 420,
    h: 640,
    draw(g) {
      piece(g, '#7a5a3e', C(214, 660, 206, 200, 30, 20), 0);
      line(g, '#5f4530', 5, [
        [206, 600],
        [203, 420]
      ]);
      top.draw(g);
    }
  };
};
const CLOUD = {
  w: 260,
  h: 180,
  draw(g) {
    for (const [x, y, r, c] of [
      [78, 112, 54, '#e4dfe2'],
      [184, 108, 58, '#e4dfe2'],
      [130, 74, 58, '#f4ecdc'],
      [128, 122, 56, '#fbf7ee']
    ])
      piece(g, c, E(x, y, r, r * 0.88), 0.5);
  }
};
// [x, its foot above the water, how high it is, z, when it pops up after the island]
const TREES = [
  [-3.9, 2.5, 3.3, -1.75, 0.95],
  [3.6, 2.6, 3.0, -1.75, 1.25],
  [1.2, 4.1, 3.5, -1.95, 0.55],
  [-1.5, 2.9, 3.0, -1.7, 1.5],
  [5.4, 1.4, 2.3, -1.65, 1.75]
];
const JETS = [
  [-8.2, 0.9, 3.0, 0],
  [8.3, 0.9, 3.2, 0.05],
  [-5.6, 1.7, 2.2, 0.16],
  [6.0, 1.7, 2.0, 0.2],
  [-9.7, 0.3, 1.8, 0.3],
  [9.9, 0.3, 1.9, 0.34]
];
const WATER = ['#cfeaf0', '#ffffff', '#9fd3e0'],
  LEAVES = ['#3f7049', '#5a9764', '#4b8456'];
// up like a cork: too high, and then it rocks until it lies still
const cork = t => (t <= 0 ? 0 : 1 - Math.exp(-3.4 * t) * Math.cos(8.5 * t));

export function eruption(S, ferry, over) {
  const { girl, sfx } = S,
    root = new THREE.Group();
  root.position.set(over.x, WATER_Y, over.z);
  root.visible = false;
  S.world(root);
  const loose = (key, D, high, z) => {
    const m = picture('uitbarsting-' + key, D, high, 4);
    m.userData.live = m.userData.walkIn = true;
    m.raycast = () => {};
    m.position.z = z;
    root.add(m);
    return m;
  };
  const up = [
    [HILL, 'heuvel', -1.5, 0.1],
    [ROCK, 'rots', 0.5, 0],
    [BEACH, 'strand', 1.15, 0.14],
    [FOAM, 'schuim', 1.5, 0.05]
  ].map(([L, key, z, late]) => ({ L, late, m: loose(key, L.D, L.high + UNDER + 0.12, z) }));
  const trees = TREES.map(([x, y, h, z, late], i) => {
    const m = loose('boom' + (i % 2), i % 2 ? TREE('#4b8456', '#3b6e47', '#32603c') : TREE('#5a9764', '#47804f', '#3b6e47'), h, z);
    m.position.x = x;
    return { m, y, late, wob: -1 };
  });
  const jets = JETS.map(([x, z, h, late]) => {
    const m = loose('straal', JET, h, z);
    m.position.x = x;
    m.position.y = -0.3;
    return { m, late };
  });
  const clouds = [0, 1, 2].map(i => ({ m: loose('wolk', CLOUD, 1.5, -2.05 - i * 0.05), i }));
  // everybody where they sat when it began: [x, z, height]
  const sat = f => [f.x, f.z, f.y + (f.lift || 0)];
  /** how far layer `i` is up at `t` (0 .. 1), and with that its foot */
  const raised = (t, late, high, first) => first + (1 - first) * cork(t - T.pop - late),
    low = (high, r) => -(high + 0.4) * (1 - r);
  let hump = 0;

  let was = -1,
    sheet = null,
    from = null;
  const hit = at => was < at && now >= at;
  let now = 0;
  const show = t => {
    // the rock, first only its top under the boat
    const b = ease((t - T.bump) / 0.55),
      over_ = b + Math.sin(Math.min(1, (t - T.bump) / 1.1) * Math.PI * 3) * 0.1 * (t > T.bump && t < T.bump + 1.1 ? 1 : 0),
      shiver = t > T.growl && t < T.pop ? Math.sin(t * 47) * 0.03 : 0;
    root.visible = t > T.bump - 0.1;
    for (const { L, late, m } of up) {
      const first = L === ROCK ? (over_ * 1.5) / (ROCK_TOP + 0.4) : 0,
        r = raised(t, late, L.high, first);
      m.position.y = -UNDER + low(L.high, r) + (L === ROCK ? shiver : 0);
      m.visible = r > 0.01;
      if (L === ROCK) hump = low(L.high, r) + ROCK_TOP + shiver;
      if (L === FOAM) m.scale.x = 1 + 0.025 * Math.sin(t * 2.2);
    }
    for (const q of trees) {
      const k = cork((t - T.pop - q.late) * 1.15);
      q.m.visible = k > 0.02;
      q.m.scale.set(0.4 + 0.6 * Math.min(1, k), Math.max(0.01, k), 1);
      q.m.position.y = q.y - 0.4 + low(HILL.high, raised(t, 0.1, HILL.high, 0));
      if (q.wob >= 0) q.wob += t - was;
      q.m.rotation.z = q.wob >= 0 ? Math.sin(q.wob * 13) * 0.16 * Math.exp(-q.wob * 2.6) : 0;
    }
    for (const { m, late } of jets) {
      const v = t - T.pop - late,
        k = v < 0.35 ? ease(v / 0.35) : 1 - ease((v - 0.5) / 0.8);
      m.visible = v > 0 && k > 0.02;
      m.scale.set(0.7 + 0.5 * ease(v / 1.2), Math.max(0.01, k), 1);
    }
    // a small cloud out of its top, and two smaller ones after it
    for (const { m, i } of clouds) {
      const v = t - T.puff - i * 0.32,
        k = part(v, 0, 3.6);
      m.visible = v > 0 && k < 1;
      const s = (1 - i * 0.22) * (v < 0.4 ? ease(v / 0.4) : 1 - ease((k - 0.55) / 0.45));
      m.scale.setScalar(Math.max(0.01, s));
      m.position.set(1.7 + Math.sin(v * 1.1 + i) * 0.25 + i * 0.3, 5.7 + v * 1.0, m.position.z);
    }
  };
  /** in the air: up out of the picture in half a second, and from `down` seconds on it comes back, `long` seconds from `high` above `foot`.
   *  [height, how far it has come down 0 .. 1 (under 0: not yet)] */
  // (from above the picture's edge: upright that is much higher)
  const flight = (t, y0, down, long, foot, high = S.upright() ? 30 : 12.5, fast = 1.6) => {
    if (t < down) return [y0 + 23 * (t - T.pop) + 1.2 * Math.sin(part(t, T.pop, T.pop + 0.3) * Math.PI), -1];
    const k = (t - down) / long;
    return [foot + high * (1 - Math.min(1, k) ** fast), k];
  };
  const between = (a, b, k) => a + (b - a) * k;

  return {
    T,
    /** beside the boat while it is still, near enough to see their faces, for starchase.js to go back to; and then the wide one */
    NEAR: {
      look: [over.x, over.z],
      shot: { span: 14, tall: 10, rise: 0.13, riseTall: 0.2, ly: 1.15, yaw: 0, fx: 1, fz: 1, lag: 1, dof: 0.2, range: 9 }
    },
    WIDE: {
      look: [over.x, over.z],
      shot: {
        span: 27,
        tall: 18,
        rise: 0.1,
        riseTall: 0.12,
        ly: 2.7,
        yaw: 0,
        fx: 1,
        fz: 1,
        lag: 1,
        fy: 0,
        dof: 0.12,
        range: 14,
        // (a haze over the far sea: the castle and the other islands behind it made two islands of one)
        get mist() {
          return S.upright() ? 0.36 : 0.48;
        }
      }
    },
    /** `t` seconds since everything is still. What the boat does (boat.js, `auto`); null when all of it is over */
    step(t, dt, a) {
      was = now > t ? -1 : now;
      now = t;
      if (was < 0 || !from) {
        from = {};
        sheet = waterSheet();
        readySomersault(girl);
        // (the real island is made ready behind all this, a little every frame, so nothing stands still when it takes this one's place)
        S.shared.island.ready();
      }
      if ((t > T.near && t < T.bump) || (t > T.look && t < T.back) || t > T.puff) S.shared.island.paint(3);
      const { x, z } = over;
      show(t);
      if (hit(T.blub)) {
        sfx.blub();
        S.confetti(x + 1.9, WATER_Y + 0.15, z + 0.9, WATER, 5, undefined, 1.2);
      }
      if (hit(T.bump)) {
        sfx.squeeze();
        S.confetti(x - 1.5, WATER_Y + 0.4, z + 0.9, WATER, 14, undefined, 2.2);
        S.confetti(x + 1.5, WATER_Y + 0.4, z + 0.9, WATER, 14, undefined, 2.2);
      }
      if (hit(T.bump + 0.5)) sfx.thud(0.7);
      if (hit(T.look + 0.3)) sfx.peep();
      if (hit(T.growl)) sfx.rumble(0.7);
      if (hit(T.pop)) {
        sfx.rumble(1);
        sfx.fwoop(0.8);
        sfx.splash(2);
        from.y = WATER_Y + Math.max(0, hump);
      }
      if (hit(T.pop + 0.12))
        for (const dx of [-7, -4.5, 4.5, 7]) S.confetti(x + dx, WATER_Y + 0.6, z + 1.8, WATER, 12, undefined, 4.6);
      if (hit(T.pop + 0.4)) sfx.splash(1.6);
      for (const q of trees) if (hit(T.pop + q.late)) sfx.pop();
      if (hit(T.puff)) sfx.puff();
      if (hit(T.mate - 0.35)) sfx.whistle(1.2);
      if (hit(T.mate + 1.0)) {
        // (into the trees, and not hurt at all)
        trees[0].wob = trees[3].wob = 0;
        sfx.rustle(1.6);
        S.confetti(x - 2.9, WATER_Y + 5.4, z - 1.4, LEAVES, 16, undefined, 2);
      }
      if (hit(T.mate + 1.35)) sfx.giggle();
      if (hit(T.boat + 0.85)) {
        trees[1].wob = trees[4].wob = 0;
        sfx.thud(1);
        S.confetti(x + 4.2, WATER_Y + 4.6, z - 1.4, LEAVES, 12, undefined, 2);
      }
      if (hit(T.fall - 0.5)) sfx.whistle(1.9);
      if (hit(T.splash)) {
        sfx.splash(2);
        sfx.whoosh();
      }
      if (t > T.splash - 0.12) sheet.show(ease((t - T.splash + 0.12) / (T.under - T.splash)), t);
      if (t > T.under && Math.floor(t * 5) !== Math.floor(was * 5)) sfx.blub();
      if (t >= T.gone) {
        root.visible = false;
        from = null;
        now = 0;
        return null;
      }
      const fly = t >= T.pop,
        fx = Math.sign(Math.cos(a)) || 1,
        v = t - T.look,
        // (on dry land: left, right, at us, and at each other)
        atUs = v > 1.3 && v < 2.0,
        [by, bk] = fly ? flight(t, from.y - 0.1, T.boat, 0.95, 1.2) : [0, -1];
      return {
        x: x + (fly ? between(0, 4.4, part(t, T.pop + 1, T.boat)) : 0),
        z: z + (fly ? between(0, -2.9, part(t, T.pop + 1, T.boat)) : 0),
        a: a + (fly ? (t - T.pop) * 0.9 : 0),
        up: fly ? by - WATER_Y : Math.max(0, hump - 0.1),
        rock: fly ? (bk < 0 ? (t - T.pop) * 1.2 : 2.6 + bk * 2.4) : -0.07 * ease((t - T.bump - 0.4) / 0.4),
        gone: bk >= 1,
        pull: 0,
        free: true,
        shake: 0,
        view: atUs ? 'front' : null,
        after() {
          const mate = ferry.mate(),
            uni = S.uni;
          if (!fly) {
            // (where the film left the unicorn: behind the girl, or in the bow when there are only the two of them)
            if (mate) {
              uni.x += Math.cos(a) * 0.15;
              uni.z -= Math.sin(a) * 0.15;
            } else {
              uni.x = x + Math.cos(a) * 0.77;
              uni.z = z - Math.sin(a) * 0.77;
            }
            girl.lean = 0;
            if (t < T.bump) {
              girl.poseName = 'hold';
              girl.face = mate ? -fx : fx;
              uni.view = 'front';
              if (mate) mate.view = 'front';
            } else {
              girl.face = v < 0.6 ? -fx : fx;
              if (!atUs) uni.view = 'side';
              else uni.view = 'front';
              if (mate) {
                mate.view = atUs ? 'front' : 'side';
                mate.face = v < 0.6 ? fx : -fx;
              }
            }
            from.girl = sat(girl);
            from.uni = sat(uni);
            from.mate = mate && sat(mate);
            return;
          }
          // up go all three, each a little to another side
          const s = t - T.pop,
            out = part(t, T.pop + 1, T.mate - 0.5);
          if (mate) {
            const at = from.mate || from.girl,
              [y, k] = flight(t, at[2], T.mate, 1.05, 1.4);
            mate.x = between(at[0] + fx * s * 0.8, x - 2.6, out);
            mate.z = between(at[1], z - 2.8, out);
            mate.lift = y - (mate.y || 0);
            mate.poseName = 'up';
            mate.view = 'side';
            mate.face = k < 0 ? 1 : -1;
            mate.lean = k < 0 ? -0.5 * Math.min(1, s * 2) : Math.sin(t * 9) * 0.16;
          }
          {
            const [y, k] = flight(t, from.uni[2], T.mate + 0.12, 1.05, 1.4);
            uni.inBoat = false;
            uni.x = between(from.uni[0] - fx * s * 0.8, x - 3.7, out);
            uni.z = between(from.uni[1], z - 2.75, out);
            uni.lift = y - uni.y;
            uni.view = 'side';
            uni.lean = k < 0 ? 0.5 * Math.min(1, s * 2) : Math.sin(t * 8 + 1) * 0.2;
          }
          {
            const back = part(t, T.pop + 1, T.fall - 0.4),
              [y, k] = flight(t, from.girl[2], T.fall, 2.0, WATER_Y - 2.2, S.upright() ? 29 : 11.2, 1.3);
            girl.view = 'side';
            // (down she comes close to us, head over heels, and under the picture's edge into the sea)
            girl.x = between(from.girl[0], x + 2.6, back) - 1.8 * Math.max(0, k);
            girl.z = between(from.girl[1], z + 10, back) + 1.2 * Math.max(0, k);
            girl.face = k < 0 ? 1 : -1;
            girl.lift = y - girl.y;
            if (k < 0) {
              girl.poseName = 'up';
              girl.lean = 0.12 * Math.sin(s * 9);
            } else somersault(girl, 0.08 + 0.92 * Math.min(1, k * 0.95), 1);
          }
        }
      };
    },
    /** everybody as they were (the film is over, or broken off) */
    clear() {
      root.visible = false;
      from = null;
      now = 0;
      S.uni.inBoat = false;
      somersault(girl, null);
    }
  };
}
