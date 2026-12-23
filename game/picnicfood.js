// What the baker needs for the picnic cake (docs/islands/wei-farm-picnic-plan.md, steps 3 and 4): milk and strawberries.
// Wordless, like the rest. Made again on 2026-12-22 (Oscar, of the first try: "We click on the cow and then it wants a
// flower ... and then all of a sudden there's milk in the bucket ... weird and confusing"; "it's not clear at all that these
// are strawberries, and the way that it fills up the basket feels very strange"). The rule for both now: every bit of milk
// and every berry is seen going from where it grows, by her hands, into what she carries.
//   milking       a stool and a pail stand by the cow's hay. When she comes near, the cow walks up and stands over the pail,
//                 her udder above it. A tap (cow, pail or stool) and she sits down; every tap after that is one pull: a white
//                 stream from the udder into the pail, and the milk in it rises. Full: a tap on the pail and she has it
//   strawberries  a fenced bed with a big strawberry on its sign and red berries on every plant. The round bale lies against
//                 its gate; pushed off, the gate swings open towards her. A tap on a plant: she fetches the basket if she has
//                 not got it, then every tap picks one berry, held up and dropped in. With the basket full (or brought to the
//                 baker) she eats what she picks
import { THREE, paper, slab } from './kit.js';
import { E, C, P, piece, ink, line } from './cut.js';

/* ---------------- the drawings ---------------- */
export const PAIL_FULL = 6,
  BASKET_FULL = 6;
/** n: how much milk is in it, 0 to PAIL_FULL. Seen a little from above, so the milk shows from the first drop */
export function drawPail(g, n, x = 50, y = 0, k = 1) {
  const q = (px, py) => [x + (px - 50) * k, y + py * k];
  line(g, '#8d8f99', 3.5 * k, [q(18, 36), q(30, 12), q(50, 5), q(70, 12), q(82, 36)]);
  piece(g, '#b98d5e', P([q(15, 36), q(85, 36), q(76, 92), q(24, 92)]), 0.7);
  for (const h of [58, 80]) piece(g, '#8d8f99', P([q(19, h - 3), q(81, h - 3), q(80, h + 3), q(20, h + 3)]), 0.3);
  piece(g, '#c99f6e', E(...q(50, 36), 36 * k, 15 * k), 0.3);
  const mouth = E(...q(50, 36), 32 * k, 12 * k);
  ink(g, '#6b4c33', mouth);
  if (n > 0) {
    const u = n / PAIL_FULL;
    g.save();
    g.beginPath();
    mouth(g);
    g.clip();
    ink(g, '#fffdf6', E(...q(50, 49 - 13 * u), (25 + 7 * u) * k, (9 + 3 * u) * k));
    g.restore();
  }
}
export function drawBerry(g, x, y, r, col = '#d9434a') {
  piece(
    g,
    col,
    P([
      [x - r, y - r * 0.45],
      [x - r * 0.55, y - r * 0.85],
      [x + r * 0.55, y - r * 0.85],
      [x + r, y - r * 0.45],
      [x + r * 0.6, y + r * 0.6],
      [x, y + r * 1.2],
      [x - r * 0.6, y + r * 0.6]
    ]),
    0.6
  );
  for (const [dx, dy] of [
    [-0.5, -0.2],
    [0.02, -0.3],
    [0.5, -0.2],
    [-0.27, 0.2],
    [0.27, 0.2],
    [0, 0.65]
  ])
    ink(g, '#fbe3a0', E(x + dx * r, y + dy * r, r * 0.08, r * 0.13));
  piece(g, '#5f9450', E(x - r * 0.45, y - r * 0.9, r * 0.52, r * 0.22, 0.5), 0.3);
  piece(g, '#6fa35b', E(x + r * 0.45, y - r * 0.9, r * 0.52, r * 0.22, -0.5), 0.3);
  piece(g, '#5f9450', E(x, y - r * 1.05, r * 0.16, r * 0.34), 0.3);
}
/** n: how many berries lie in it, 0 to BASKET_FULL */
export function drawBasket(g, n, x = 60, y = 0, k = 1) {
  const q = (px, py) => [x + (px - 60) * k, y + py * k];
  line(g, '#a5764c', 5 * k, [q(22, 62), q(36, 18), q(60, 8), q(84, 18), q(98, 62)]);
  [
    [60, 40],
    [42, 44],
    [79, 44],
    [34, 56],
    [70, 57],
    [52, 57]
  ]
    .slice(0, n)
    .forEach(([bx, by]) => drawBerry(g, ...q(bx, by), 14 * k));
  piece(g, '#c99a63', P([q(16, 64), q(104, 64), q(90, 104), q(30, 104)]), 0.7);
  for (const h of [76, 90]) line(g, '#a5764c', 2.5 * k, [q(24, h), q(96, h)]);
  piece(g, '#d9ab73', P([q(14, 60), q(106, 60), q(104, 69), q(16, 69)]), 0.4);
}
const PAIL = { w: 100, h: 100, frames: PAIL_FULL + 1, size: 0.34, thing: true, draw: (g, f) => drawPail(g, f) };
const BASKET = { w: 120, h: 114, frames: BASKET_FULL + 1, size: 0.52, thing: true, draw: (g, f) => drawBasket(g, f) };
const leaf = (g, x, y, rx, ry, a, col) => {
  piece(g, col, E(x, y, rx, ry, a), 0.6);
  line(g, '#4f7d44', 1.6, [
    [x - Math.cos(a) * rx * 0.7, y - Math.sin(a) * rx * 0.7],
    [x + Math.cos(a) * rx * 0.7, y + Math.sin(a) * rx * 0.7]
  ]);
};
/** a strawberry plant: 0 two ripe ones, 1 one, 2 none, 3 none and a snail, 4 two green ones, coming up again */
const PLANT = {
  w: 150,
  h: 130,
  frames: 5,
  size: 0.74,
  thing: true,
  draw(g, f) {
    leaf(g, 40, 52, 27, 17, 0.5, '#5f9450');
    leaf(g, 110, 52, 27, 17, -0.5, '#5f9450');
    leaf(g, 75, 36, 26, 19, 0, '#6fa35b');
    leaf(g, 24, 78, 20, 13, 0.2, '#6fa35b');
    leaf(g, 126, 78, 20, 13, -0.2, '#6fa35b');
    leaf(g, 75, 66, 34, 20, 0, '#78ad62');
    // straw under the fruit, as under real ones
    for (const [x0, x1, y] of [
      [26, 66, 116],
      [60, 104, 118],
      [84, 128, 115]
    ])
      piece(g, '#e8cf7a', C(x0, y, x1, y - 2, 3.5), 0.3);
    if (f === 3) {
      piece(g, '#b9a27c', C(52, 108, 96, 110, 7, 5), 0.5);
      piece(g, '#c98a5a', E(78, 95, 17, 16), 0.7);
      line(g, '#8d5a38', 2, [
        [78, 95],
        [84, 93],
        [82, 86],
        [72, 87],
        [69, 96],
        [76, 106],
        [88, 103]
      ]);
      for (const dx of [0, 7]) line(g, '#8d7a58', 2, [[52 + dx, 106], [46 + dx, 92]]);
    }
    const col = f === 4 ? '#b9cf84' : undefined,
      r = f === 4 ? 12 : 19;
    if (f === 0 || f === 1 || f === 4) drawBerry(g, 48, 90, r, col);
    if (f === 0 || f === 4) drawBerry(g, 102, 90, r, col);
    // a white flower
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      piece(g, '#fbf5ea', E(75 + Math.cos(a) * 7, 58 + Math.sin(a) * 7, 5.5, 5.5), 0.3);
    }
    ink(g, '#f2c65c', E(75, 58, 4, 4));
  }
};
/** the sign by the gate: a strawberry on a post */
const SIGN = {
  w: 130,
  h: 220,
  frames: 1,
  size: 1.3,
  thing: true,
  draw(g) {
    piece(g, '#a5764c', C(65, 210, 65, 110, 6), 0.5);
    piece(g, '#e9d3a6', P([[12, 14], [118, 10], [116, 124], [14, 120]]));
    drawBerry(g, 65, 66, 37);
  }
};
const HAY = {
  w: 150,
  h: 100,
  frames: 1,
  size: 0.62,
  thing: true,
  draw(g) {
    piece(g, '#e3c461', E(75, 44, 56, 30));
    piece(g, '#f0d77a', E(52, 36, 30, 20), 0.5);
    piece(g, '#e8cc6e', E(98, 38, 28, 18), 0.5);
    for (const [x, y, a, b] of [
      [40, 20, 30, 8],
      [74, 16, 78, 4],
      [108, 22, 122, 10]
    ])
      piece(g, '#cfae4c', C(x, y + 10, a, b, 2.5), 0.3);
    piece(g, '#b98d5e', P([[14, 48], [136, 48], [122, 84], [28, 84]]));
    piece(g, '#8a5a36', C(32, 82, 26, 94, 5), 0.4);
    piece(g, '#8a5a36', C(118, 82, 124, 94, 5), 0.4);
    line(g, '#8a5a36', 2.5, [[18, 64], [132, 64]]);
  }
};
const LOOSE = { w: 60, h: 66, frames: 1, size: 0.24, thing: true, draw: g => drawBerry(g, 30, 32, 21) };

/** something of hers that she carries to the baker: it stands at `post`; in her hands, a tap on herself puts it back, a tap
 *  on the baker (or his table: hand()) hands it over once it is full, and it stands on the table at `top` */
function carried(S, { name, spec, kind, post, y, baker, top, full, had, onGiven }) {
  const { girl, sfx } = S,
    me = {},
    f = S.figure(name, spec),
    [hx, hz] = S.at(post),
    [tx, tz] = S.at([top[0], top[2]]);
  const way = S.glide();
  let inHand = false,
    held = false,
    n = had ? full : 0,
    down = 0;
  // where it belongs when she does not have it: on his table once given, at its post before
  const home = () => (had ? [tx, top[1], tz] : [hx, y, hz]);
  const rest = () => {
    f.with = null;
    f.face = 1;
  };
  const putBack = () => {
    held = false;
    girl.poseName = null;
    rest();
  };
  const take = () => {
    if (held || had || S.playing()) return;
    S.hands.take(me, putBack);
    held = true;
    f.with = girl;
    sfx.hop();
  };
  const hand = () => {
    if (!held || n < full) return false;
    held = false;
    had = true;
    S.hands.free(me);
    girl.poseName = null;
    rest();
    sfx.chime();
    S.confetti(tx, top[1] + 0.7, tz, ['#f4a6c4', '#f2c65c', '#fbf5ea'], 12, S.heartGeo, 2);
    onGiven();
    return kind;
  };
  S.offer(
    who => (who === baker.f ? hand() : null),
    who => (held && n >= full && (!who || who === baker.f) ? kind : null)
  );
  const had0 = baker.f.onGift;
  baker.f.onGift = k => k === kind || (had0 ? had0(k) : false);
  rest();
  [f.x, f.floatY, f.z] = home();
  f.y = f.floatY;
  return {
    f,
    take,
    hand,
    /** walk over to it, and take it */
    fetch: then =>
      S.walkBeside(
        hx,
        hz,
        () => {
          take();
          then?.();
        },
        0.55,
        0.35
      ),
    held: () => held,
    given: () => had,
    full: () => n >= full,
    add() {
      n = Math.min(full, n + 1);
      down = 1;
    },
    count: () => n,
    step({ dt }) {
      f.setFrame(n);
      f.g.visible = !(held && S.playing());
      if (held) girl.poseName = 'hold';
      // (a little dip as something lands in it)
      down = Math.max(0, down - dt * 4);
      const h = held && S.hand(),
        to = h ? [h.x + girl.face * 0.08, h.y - 0.25 - Math.sin(down * Math.PI) * 0.05, h.z + 0.05] : home();
      if (h) f.face = girl.face;
      const d = Math.hypot(to[0] - f.x, to[1] - f.floatY, to[2] - f.z);
      // (it swoops into her hand and is exactly there from then on; let go, it swoops home)
      if (h && !inHand) way.start([f.x, f.floatY, f.z], Math.max(0.22, d / 5));
      inHand = !!h;
      if (h) [f.x, f.floatY, f.z] = way.at(to, dt);
      else {
        const k = d > 0 ? Math.min(1, Math.min(0.35, Math.max(5, d * 4) * dt) / d) : 1;
        f.x += (to[0] - f.x) * k;
        f.z += (to[2] - f.z) * k;
        f.floatY += (to[1] - f.floatY) * k;
      }
      f.y = f.floatY;
    }
  };
}

/* ---------------- milking ---------------- */
// the two teats, on the cow's drawing (cards3.js bovine)
const TEATS = [
    [114, 180],
    [130, 180]
  ],
  SEAT_H = 0.24;
export function milking(S, { cow, post, stool, stand, hay, y, G, baker, top, onGiven }) {
  const { girl, sfx } = S,
    c = cow.f,
    [sx, sz] = S.at(stand),
    [qx, qz] = S.at(stool),
    me = {},
    seat = new THREE.Group();
  // the stool: three legs and a round top, folded card
  seat.position.set(stool[0], G(...stool), stool[1]);
  S.root.add(seat);
  const wood = paper('#b98d5e'),
    lid = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 8), paper('#d9ab73'));
  lid.position.y = SEAT_H - 0.025;
  lid.castShadow = lid.receiveShadow = true;
  seat.add(lid);
  for (const a of [0.5, 2.6, 4.7]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, SEAT_H, 0.045), wood);
    leg.position.set(Math.cos(a) * 0.13, SEAT_H / 2 - 0.02, Math.sin(a) * 0.13);
    leg.castShadow = true;
    seat.add(leg);
  }
  // the low wooden stand the cow steps up on, so that the pail fits under her
  const [bx, bz] = stand,
    STEP = 0.15;
  S.root.add(
    slab(
      [
        [bx - 0.82, bz - 0.3],
        [bx + 0.72, bz - 0.3],
        [bx + 0.72, bz + 0.16],
        [bx - 0.82, bz + 0.16]
      ],
      G(bx, bz) + STEP,
      STEP + 0.05,
      paper('#c99f6e'),
      paper('#a5764c')
    )
  );
  // (the cow stands on it)
  S.wall(bx - 0.05, bz - 0.07, 0.7, 0.2).of = [c.name];
  // her hay, which is why she likes to stand here
  const rack = S.figure('hooibak', HAY);
  [rack.x, rack.z] = S.at(hay);
  S.solid({ x: hay[0], z: hay[1], r: 0.3 });
  rack.onTap = () => {
    rack.hopV = 1.4;
    sfx.rustle();
  };
  const jet = new THREE.Mesh(new THREE.BoxGeometry(0.045, 1, 0.03), paper('#fffdf6'));
  jet.userData.live = true;
  jet.visible = false;
  S.scene ? S.scene.add(jet) : S.root.add(jet);
  let sits = false,
    ready = false, // the cow stands over the pail
    pull = 0, // the stream, 1 to 0
    side = 0,
    pulls = 0,
    frozen = false,
    chew = 0;
  const pail = carried(S, {
    name: 'emmer',
    spec: PAIL,
    kind: 'melk',
    post,
    y,
    baker,
    top,
    full: PAIL_FULL,
    had: !!S.gear.melk,
    onGiven
  });
  const wanted = () => !pail.given() && !pail.held();
  const up = () => {
    if (!sits) return;
    sits = false;
    girl.lift = 0;
    girl.lean = 0;
    girl.poseName = null;
  };
  const sit = () => {
    if (sits || !wanted()) return;
    S.hands.take(me, up);
    sits = true;
    girl.x = qx;
    girl.z = qz;
    girl.view = 'side';
    girl.face = 1;
    girl.walking = false;
    sfx.hop();
  };
  const squeeze = () => {
    if (!ready || pull > 0.35) return;
    if (pail.full()) {
      // (no more will go in: the pail gives a hop, it wants to be carried)
      pail.f.hopV = 1.6;
      return void sfx.click();
    }
    pull = 1;
    side = 1 - side;
    pulls++;
    sfx.swish(4);
  };
  /** a tap on the cow, the pail or the stool */
  const work = what => {
    if (S.playing() || !wanted()) return false;
    if (what === 'pail' && pail.full()) {
      if (sits) {
        up();
        S.hands.free(me);
        pail.take();
      } else pail.fetch();
      return true;
    }
    if (sits) squeeze();
    else S.walkThen(qx, qz, sit, 0.3);
    return true;
  };
  pail.f.onTap = () => work('pail');
  S.tap(seat, () => work('stool'));
  const tapCow = c.onTap;
  c.onTap = () => {
    if (S.playing()) return;
    // (far off in her paddock she only says hello, and then comes along by herself)
    if (ready && work('cow')) return;
    tapCow?.();
  };
  const walk = cow.step;
  cow.step = e => {
    // (while she licks the girl she stays where she is, farm-jokes.js)
    if (cow.joke?.state().phase && !sits) return walk(e);
    // up on the stand and down again
    const on = Math.abs(c.x - sx) < 0.8 && Math.abs(c.z - sz) < 0.35 ? STEP : 0;
    c.lift = (c.lift || 0) + (on - (c.lift || 0)) * Math.min(1, e.dt * 10);
    const near = wanted() && !S.playing() && Math.hypot(girl.x - qx, girl.z - qz) < (ready ? 4.2 : 3.2);
    if (!near) {
      ready = false;
      return walk(e);
    }
    const dx = sx - c.x,
      dz = sz - c.z,
      d = Math.hypot(dx, dz);
    if (d > 0.05) {
      ready = false;
      // (the girl in her way: she waits for her, instead of walking through her)
      if (!sits && Math.abs(girl.z - c.z) < 0.45 && (girl.x - c.x) * dx > 0 && Math.abs(girl.x - c.x) < 1.35) {
        c.walking = false;
        return;
      }
      const v = Math.min(d, 1.3 * e.dt);
      // (round behind the pail and the stool, never through them)
      if (!S.move(c, (dx / d) * v, (dz / d) * v)) {
        c.x += (dx / d) * v;
        c.z += (dz / d) * v;
      }
      c.walking = true;
      if (Math.abs(dx) > 0.05) c.face = dx < 0 ? -1 : 1;
    } else {
      if (!ready) sfx.moo();
      ready = true;
      c.walking = false;
      c.face = 1;
    }
  };
  const UP = new THREE.Vector3(0, 1, 0),
    a = new THREE.Vector3(),
    b = new THREE.Vector3();
  return {
    pail,
    /** (for tests: __p.toyDo('melk', 'freeze')) the stream held still half way, to look at; again and it runs on */
    freeze() {
      frozen = !frozen;
      if (frozen) pull = 0.6;
    },
    state: () => ({ ready, sits, fill: pail.count(), held: pail.held(), given: pail.given(), pulls }),
    step(e) {
      const { dt } = e;
      if (sits && (S.playing() || Math.hypot(girl.x - qx, girl.z - qz) > 0.12 || !wanted())) {
        up();
        S.hands.free(me);
      }
      if (sits) {
        girl.poseName = 'sit';
        girl.lift = SEAT_H;
        girl.lean = -0.1 * Math.sin(Math.min(1, pull) * Math.PI);
        // close by, so the milk is big enough to follow
        S.lens({ span: 4.6, tall: 3.8, rise: 0.36, riseTall: 0.42, ly: 0.55 });
      }
      if (!pail.held() && !pail.given()) pail.f.with = c;
      if (ready && !pail.full() && (chew -= dt) < 0) {
        chew = 2.6;
        if (sits) sfx.nibble?.();
      }
      if (pull > 0) {
        const was = pull;
        if (!frozen) pull = Math.max(0, pull - dt / 0.75);
        // out of the teat, down into the pail's mouth; its lower end runs ahead, its upper end follows
        c.g.updateMatrixWorld(true);
        const [tx, ty] = TEATS[side],
          f = pail.f;
        a.copy(c.mesh.localToWorld(new THREE.Vector3((tx / c.w - 0.5) * c.W, (1 - ty / c.h) * c.H, 0.03)));
        b.set(f.x, f.y + f.H * 0.62, f.z + 0.03);
        const u = 1 - pull,
          p0 = a.clone().lerp(b, Math.max(0, (u - 0.6) / 0.4)),
          p1 = a.clone().lerp(b, Math.min(1, u / 0.3));
        jet.visible = p0.distanceTo(p1) > 0.01;
        jet.position.copy(p0).add(p1).multiplyScalar(0.5);
        if (!S.scene) jet.position.sub(S.root.position);
        jet.scale.y = p0.distanceTo(p1);
        jet.quaternion.setFromUnitVectors(UP, p1.clone().sub(p0).normalize());
        if (was > 0.55 && pull <= 0.55) {
          pail.add();
          sfx.gulp();
          if (pail.full()) {
            sfx.moo();
            c.hopV = 1.2;
          }
        }
        if (pull <= 0) jet.visible = false;
      }
      pail.step(e);
    }
  };
}

/* ---------------- the strawberry bed ---------------- */
/** at: the middle of the patch. bale: the round bale's rollable against the gate, `home` its home spot (moved aside once
 *  the gate has opened, so it never shuts her out again) */
export function strawberries(S, { at, y, G, bale, home, aside, fence, baker, top, onGiven, root }) {
  const { girl, sfx } = S,
    [ax, az] = at,
    [ox, oz] = S.at([0, 0]);
  const rect = (x0, z0, x1, z1, h, d, col) =>
    root.add(slab([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], h, d, paper(col), paper(col)));
  // dug soil with two raised rows
  rect(ax - 2.0, az - 1.15, ax + 2.0, az + 1.15, y + 0.03, 0.05, '#9c7553');
  for (const dz of [-0.62, 0.42]) rect(ax - 1.85, az + dz - 0.2, ax + 1.85, az + dz + 0.24, y + 0.07, 0.05, '#86613f');
  const [W, E_, N, F] = [ax - 2.15, ax + 2.15, az - 1.3, az + 1.35];
  fence(S, G, [
    [ax - 0.85, F],
    [W, F],
    [W, N],
    [E_, N],
    [E_, F],
    [ax + 0.85, F]
  ]);
  const sign = S.figure('aardbei-bord', SIGN);
  [sign.x, sign.z] = S.at([ax - 2.55, F + 0.15]);
  S.solid({ x: ax - 2.55, z: F + 0.15, r: 0.1 });
  sign.onTap = () => {
    sign.hopV = 1.6;
    sfx.click();
  };
  // the gate: hinged on the left, it opens outwards, to the south, and stands square to the fence, as solid as that
  const HX = ax - 0.8,
    LEN = 1.6,
    hinge = new THREE.Group();
  hinge.position.set(HX, G(ax, F), F);
  S.root.add(hinge);
  hinge.userData.live = true;
  const bar = (w, h, d, px, py) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper('#d9ab73'));
    m.position.set(px, py, 0);
    m.castShadow = true;
    hinge.add(m);
    return m;
  };
  for (const h of [0.2, 0.42]) bar(LEN, 0.07, 0.05, LEN / 2, h);
  for (const px of [0.05, 0.55, 1.05, 1.55]) bar(0.07, 0.5, 0.05, px, 0.27);
  const wall = S.wall(ax, F, 0.85, 0.16),
    leaf = S.wall(HX, F + LEN / 2 + 0.05, 0.12, LEN / 2);
  leaf[2] = leaf[3] = 0;
  let open = false,
    swing = 0,
    rattle = 0,
    solid = false;
  const unlatch = quiet => {
    open = true;
    home[0] = aside[0];
    home[1] = aside[1];
    S.gear.strawgate = true;
    if (!quiet) {
      S.save();
      sfx.squeeze?.();
      // (well out of the way, so it hides neither the basket nor the plants)
      bale.shove(2.3, 1.7);
    }
  };
  if (S.gear.strawgate) {
    unlatch(true);
    swing = 1;
  }
  S.tap(hinge, () => {
    // shut: it rattles against the bale
    if (open || S.playing()) return;
    rattle = 0.5;
    sfx.click();
  });
  // six plants in two rows
  const berry = S.figure('aardbei-los', LOOSE);
  berry.g.visible = false;
  const basket = carried(S, {
    name: 'mandje',
    spec: BASKET,
    kind: 'aardbeien',
    post: [ax + 1.35, F + 0.35],
    y: G(ax + 1.35, F + 0.35),
    baker,
    top,
    full: BASKET_FULL,
    had: !!S.gear.aardbei,
    onGiven
  });
  let pick = null, // the berry on its way: { p, t, eat }
    snail = Math.floor(Math.random() * 6);
  basket.f.onTap = () => {
    if (!basket.held() && !basket.given() && !S.playing()) basket.fetch();
  };
  const plants = [];
  const pluck = p => {
    if (S.playing() || pick || p.left < 1 || p.green) return;
    pick = { p, t: 0, eat: basket.given() || basket.full() || !basket.held() };
    girl.face = p.f.x < girl.x ? -1 : 1;
  };
  // (well apart: she stands between two of them without standing on one)
  [-1.25, 0, 1.25].forEach((dx, i) =>
    [-0.6, 0.45].forEach((dz, k) => {
      const f = S.figure('aardbeiplant' + (i * 2 + k), PLANT);
      [f.x, f.z] = S.at([ax + dx, az + dz]);
      f.floatY = f.y = y + 0.08;
      f.thing = true;
      const p = { f, n: i * 2 + k, left: 2, back: 0, green: false, wob: 0 };
      f.act = tick => {
        f.setFrame(p.green ? 4 : p.left === 2 ? 0 : p.left === 1 ? 1 : p.n === snail ? 3 : 2);
        f.tilt = p.wob > 0 ? Math.sin(tick * 2) * 0.09 : 0;
      };
      const go = () => {
        if (Math.hypot(girl.x - f.x, girl.z - f.z) < 0.95) return pluck(p);
        S.walkBeside(f.x, f.z, () => pluck(p), 0.6, 0.35);
      };
      f.onTap = () => {
        if (S.playing() || pick) return;
        p.wob = 0.4;
        sfx.rustle();
        // (not over the fence: while the bale holds the gate shut, a tap only rustles)
        if (!open || swing < 1 || p.left < 1 || p.green) return;
        // first the basket, then the berries
        if (!basket.held() && !basket.given()) return basket.fetch(go);
        go();
      };
      plants.push(p);
    })
  );
  /** is the gate's way free of the bale? */
  const clear = () => {
    const [bx, bz] = bale.state().at;
    return Math.hypot(bx - HX, bz - F) > LEN + 0.45 || bx < HX - 0.45 || bz < F - 0.3;
  };
  return {
    basket,
    plants,
    state: () => ({
      open,
      swing,
      left: plants.map(p => p.left),
      at: plants.map(p => [p.f.x, p.f.z]),
      n: basket.count(),
      held: basket.held(),
      given: basket.given(),
      picking: !!pick
    }),
    step({ dt }) {
      if (!open) {
        const [bx, bz] = bale.state().at;
        if (Math.hypot(bx - home[0], bz - home[1]) > 0.5) {
          if (clear() && !bale.moving()) unlatch();
          // (still in the gate's way: it gives it a shove as it opens)
          else if (!bale.moving()) bale.shove(1.8, 0.9);
        }
      } else if (swing < 1) {
        swing = Math.min(1, swing + dt / 1.1);
        if (swing >= 1) sfx.chime();
      }
      rattle = Math.max(0, rattle - dt);
      const turn = swing * swing * (3 - 2 * swing) * (Math.PI / 2);
      hinge.rotation.y = -turn - Math.sin(rattle * 40) * 0.05 * rattle;
      // she steps aside for the gate as it comes round
      if (open && !solid) {
        const gx = girl.x - ox - HX,
          gz = girl.z - oz - F,
          r = Math.hypot(gx, gz),
          a = Math.atan2(gz, gx);
        if (swing < 1 && r < LEN + 0.2 && a > turn - 0.1 && a < turn + 0.35) S.move(girl, -Math.sin(turn) * 2.2 * dt, Math.cos(turn) * 2.2 * dt);
        if (swing > 0.5) wall[2] = wall[3] = 0;
        // solid once it stands still and nobody is in it
        if (swing >= 1) {
          if (Math.abs(gx) > 0.2 || gz < -0.05 || gz > LEN + 0.15) {
            leaf[2] = 0.12;
            leaf[3] = LEN / 2;
            solid = true;
          } else S.move(girl, (gx < 0 ? -1 : 1) * 1.5 * dt, 0);
        }
      }
      // close by, for the berries are small
      if (!S.playing() && swing >= 1 && girl.x - ox > W - 0.1 && girl.x - ox < E_ + 0.1 && girl.z - oz > N && girl.z - oz < F + 0.5)
        S.lens({ span: 7, tall: 5.4, rise: 0.42, riseTall: 0.48, ly: 0.7 });
      // the unicorn waits outside by the corner post: behind her in the bed it stood over the berries and the basket
      const uni = S.uni,
        gz1 = girl.z - oz;
      if (swing >= 1 && uni && !uni.busy && !uni.away && !S.riding() && Math.abs(girl.x - ox - ax) < 2.2 && gz1 > N && gz1 < F) {
        uni.stay = 3;
        const ux = uni.x - ox,
          uz = uni.z - oz,
          // out by the gate first, then along the fence
          to = uz < F + 0.6 && ux < E_ + 0.3 ? [uz < F + 0.25 ? HX + LEN / 2 : ux, F + 0.75] : [E_ + 0.65, F + 0.3],
          dx = to[0] - ux,
          dz = to[1] - uz,
          l = Math.hypot(dx, dz);
        if (l > 0.1) {
          const s = Math.min(l, 2.2 * dt);
          uni.walking = S.move(uni, (dx / l) * s, (dz / l) * s);
          if (Math.abs(dx) > 0.1) uni.face = Math.sign(dx);
        } else uni.face = -1;
      }
      for (const p of plants) {
        p.f.with = basket.held() ? basket.f : null;
        p.wob = Math.max(0, p.wob - dt);
        if (p.back > 0 && (p.back -= dt) < 12) {
          p.green = true;
          if (p.back <= 0) {
            p.green = false;
            p.left = 2;
          }
        }
      }
      if (pick) {
        const p = pick.p,
          t0 = pick.t,
          h = S.hand(),
          bf = basket.f;
        pick.t += dt;
        const t = pick.t,
          past = q => t0 < q && t >= q,
          k = (a, b) => Math.max(0, Math.min(1, (t - a) / (b - a)));
        // she bends to the plant, and it gives
        girl.lean = -girl.face * 0.22 * Math.sin(k(0, 0.7) * Math.PI);
        if (t < 0.4) p.wob = 0.1;
        if (past(0.4)) {
          p.left--;
          if (!p.left) p.back = 45;
          sfx.pop();
          pick.from = [p.f.x + (p.left ? 0.2 : -0.2), p.f.y + 0.25, p.f.z + 0.1];
        }
        if (pick.from) {
          // up in front of her, a moment there to look at, then down into the basket (or to her mouth)
          const [fx, fy, fz] = pick.from,
            hold = [h.x + girl.face * 0.12, h.y + 0.42, h.z + 0.1],
            end = pick.eat ? [girl.x + girl.face * 0.14, girl.y + girl.H * 0.62, girl.z + 0.09] : [bf.x, bf.y + 0.24, bf.z + 0.03],
            u = k(0.4, 0.85),
            w = k(1.15, 1.45),
            e = u * u * (3 - 2 * u);
          berry.g.visible = true;
          berry.with = girl;
          berry.x = fx + (hold[0] - fx) * e + (end[0] - hold[0]) * w;
          berry.z = fz + (hold[2] - fz) * e + (end[2] - hold[2]) * w;
          berry.floatY = berry.y = fy + (hold[1] - fy) * e + (end[1] - hold[1]) * w * w;
        }
        if (t >= 1.45) {
          berry.g.visible = false;
          girl.lean = 0;
          if (pick.eat) {
            sfx.munch();
            S.confetti(end0(), girl.y + girl.H * 0.6, girl.z + 0.12, ['#d9434a', '#f4a6c4'], 6, undefined, 1);
            girl.hopV = 1.6;
          } else {
            basket.add();
            sfx.thud(0.6);
            if (basket.full()) sfx.chime();
          }
          pick = null;
        }
      }
      basket.step({ dt });
    }
  };
  function end0() {
    return girl.x + girl.face * 0.14;
  }
}
