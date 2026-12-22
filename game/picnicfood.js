// What the baker needs for the picnic cake (docs/islands/wei-farm-picnic-plan.md, steps 3 and 4; Oscar, 2026-12-22:
// "Build both"): milk and strawberries. Wordless, like the rest.
//   milking       the cow thinks of a flower. With one, she comes to the gate and stands over the pail; each tap on her
//                 squirts milk in, three fill it, and the girl carries the pail to the baker
//   strawberries  a little fenced patch with a round bale against its gate. Pushed aside, the gate swings open; leaves
//                 hide three ripe strawberries (and a snail), and the full basket goes to the baker
import { THREE, paper, slab } from './kit.js';
import { E, C, P, piece, ink, line } from './cut.js';
import { bubbleOver } from './bubble.js';
import { THINGS } from './things.js';

/* ---------------- the drawings ---------------- */
export function drawPail(g, full, x = 50, y = 0, k = 1) {
  const q = (px, py) => [x + (px - 50) * k, y + py * k];
  line(g, '#8d8f99', 3.5 * k, [q(24, 40), q(34, 14), q(50, 9), q(66, 14), q(76, 40)]);
  piece(g, '#b98d5e', P([q(20, 36), q(80, 36), q(73, 92), q(27, 92)]), 0.7);
  for (const h of [50, 80]) piece(g, '#8d8f99', P([q(22, h - 3), q(78, h - 3), q(77, h + 3), q(23, h + 3)]), 0.3);
  piece(g, '#7a5a3e', E(...q(50, 36), 30 * k, 8 * k), 0.3);
  if (full > 0) piece(g, '#fcf8f1', E(...q(50, 41 - 2 * full), (20 + 3 * full) * k, (3 + full) * k), 0.3);
}
export function drawBerry(g, x, y, r) {
  piece(
    g,
    '#d9575a',
    P([
      [x - r, y - r * 0.5],
      [x - r * 0.4, y - r * 0.85],
      [x + r * 0.4, y - r * 0.85],
      [x + r, y - r * 0.5],
      [x + r * 0.45, y + r * 0.7],
      [x, y + r * 1.15],
      [x - r * 0.45, y + r * 0.7]
    ]),
    0.6
  );
  for (const [dx, dy] of [
    [-0.4, -0.2],
    [0.35, -0.25],
    [0, 0.2],
    [-0.2, 0.6],
    [0.3, 0.45]
  ])
    ink(g, '#f4d58a', E(x + dx * r, y + dy * r, r * 0.08, r * 0.11));
  piece(g, '#5f9450', E(x - r * 0.4, y - r * 0.9, r * 0.5, r * 0.22, 0.5), 0.3);
  piece(g, '#6fa35b', E(x + r * 0.4, y - r * 0.9, r * 0.5, r * 0.22, -0.5), 0.3);
}
export function drawBasket(g, n, x = 60, y = 0, k = 1) {
  const q = (px, py) => [x + (px - 60) * k, y + py * k];
  line(g, '#a5764c', 5 * k, [q(26, 58), q(40, 22), q(60, 14), q(80, 22), q(94, 58)]);
  [
    [44, 52],
    [76, 52],
    [60, 46]
  ]
    .slice(0, n)
    .forEach(([bx, by]) => drawBerry(g, ...q(bx, by), 13 * k));
  piece(g, '#c99a63', P([q(20, 56), q(100, 56), q(86, 92), q(34, 92)]), 0.7);
  for (const h of [66, 78]) line(g, '#a5764c', 2.5 * k, [q(26, h), q(94, h)]);
  piece(g, '#d9ab73', P([q(18, 53), q(102, 53), q(100, 61), q(20, 61)]), 0.4);
}
const PAIL = { w: 100, h: 100, frames: 4, size: 0.5, thing: true, draw: (g, f) => drawPail(g, f) };
const BASKET = { w: 120, h: 100, frames: 4, size: 0.5, thing: true, draw: (g, f) => drawBasket(g, f) };
const leaf = (g, x, y, rx, ry, a, col) => {
  piece(g, col, E(x, y, rx, ry, a), 0.6);
  line(g, '#4f7d44', 1.6, [
    [x - Math.cos(a) * rx * 0.7, y - Math.sin(a) * rx * 0.7],
    [x + Math.cos(a) * rx * 0.7, y + Math.sin(a) * rx * 0.7]
  ]);
};
/** a strawberry plant: 0 its leaves shut, 1 lifted on a ripe one, 2 lifted on a snail, 3 lifted on nothing */
const PLANT = {
  w: 130,
  h: 110,
  frames: 4,
  size: 0.55,
  thing: true,
  draw(g, f) {
    if (f === 1) drawBerry(g, 65, 78, 19);
    if (f === 2) {
      piece(g, '#b9a27c', C(42, 92, 86, 94, 7, 5), 0.5);
      piece(g, '#c98a5a', E(68, 79, 17, 16), 0.7);
      line(g, '#8d5a38', 2, [
        [68, 79],
        [74, 77],
        [72, 70],
        [62, 71],
        [59, 80],
        [66, 90],
        [78, 87]
      ]);
      for (const dx of [0, 7]) line(g, '#8d7a58', 2, [[42 + dx, 90], [36 + dx, 76]]);
    }
    const up = f ? -34 : 0;
    leaf(g, 36, 84 + up * 0.4, 28, 17, f ? -0.9 : 0.35, '#6fa35b');
    leaf(g, 96, 84 + up * 0.4, 28, 17, f ? 0.9 : -0.35, '#5f9450');
    leaf(g, 65, 70 + up, 31, 20, 0, '#78ad62');
    if (!f) {
      leaf(g, 50, 92, 22, 13, 0.1, '#5f9450');
      leaf(g, 82, 92, 22, 13, -0.15, '#6fa35b');
      ink(g, '#fbf5ea', E(98, 66, 6, 6));
      ink(g, '#f2c65c', E(98, 66, 2.4, 2.4));
    }
  }
};
const FLOWER_WISH = {
  w: 120,
  h: 140,
  draw(g) {
    line(g, '#5f9450', 5, [
      [60, 104],
      [60, 62]
    ]);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      piece(g, '#f4a6c4', E(60 + Math.cos(a) * 19, 52 + Math.sin(a) * 19, 13, 13), 0.5);
    }
    piece(g, '#f2c65c', E(60, 52, 11, 11), 0.5);
  }
};

/** something of hers that she carries to the baker: it stands at `post`, a tap and she has it, a tap on herself puts it
 *  back, a tap on the baker (or his table: give()) hands it over, and it stands on the table at `top` */
function carried(S, { name, spec, kind, post, y, baker, top, ready, had, onGiven }) {
  const { girl, sfx } = S,
    me = {},
    f = S.figure(name, spec),
    [hx, hz] = S.at(post),
    [tx, tz] = S.at([top[0], top[2]]);
  let held = false,
    n = had ? 3 : 0;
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
    if (held || S.playing()) return;
    had = false;
    S.hands.take(me, putBack);
    held = true;
    f.with = girl;
    sfx.hop();
  };
  const hand = () => {
    if (!held) return false;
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
    who => (held && (!who || who === baker.f) ? kind : null)
  );
  const had0 = baker.f.onGift;
  baker.f.onGift = k => k === kind || (had0 ? had0(k) : false);
  f.onTap = () => {
    if (held || had || !ready() || S.playing()) return;
    S.walkBeside(hx, hz, take, 0.55, 0.3);
  };
  rest();
  [f.x, f.floatY, f.z] = home();
  f.y = f.floatY;
  return {
    f,
    take,
    hand,
    held: () => held,
    fill(k) {
      n = k;
    },
    count: () => n,
    step({ dt }) {
      f.setFrame(n);
      f.g.visible = !(held && S.playing());
      if (held) girl.poseName = 'hold';
      const h = held && S.hand(),
        to = h ? [h.x + girl.face * 0.08, h.y - 0.25, h.z + 0.05] : home();
      if (h) f.face = girl.face;
      const d = Math.hypot(to[0] - f.x, to[1] - f.floatY, to[2] - f.z),
        // (in her hand it keeps up with her; on its way there it swoops)
        k = d > 0 ? Math.min(1, Math.min(0.35, Math.max(5, d * 4) * dt) / d) : 1;
      f.x += (to[0] - f.x) * k;
      f.z += (to[2] - f.z) * k;
      f.floatY = f.y = f.floatY + (to[1] - f.floatY) * k;
    }
  };
}

export function milking(S, { cow, post, stand, y, baker, top, onGiven }) {
  const { girl, sfx } = S,
    c = cow.f,
    [sx, sz] = S.at(stand),
    think = bubbleOver(S, 'koe-denkt', FLOWER_WISH, 0, 0.95);
  let phase = null, // null: grazing; 'milk': standing over the pail
    wet = 0;
  const pail = carried(S, {
    name: 'emmer',
    spec: PAIL,
    kind: 'melk',
    post,
    y,
    baker,
    top,
    had: !!S.gear.melk,
    ready: () => pail.count() === 3 || phase === 'milk',
    onGiven: () => {
      pail.fill(3);
      onGiven();
    }
  });
  const squirt = () => {
    if (phase !== 'milk' || c.walking || wet > 0 || S.playing()) return;
    wet = 0.6;
    c.hopV = 1.4;
    sfx.gulp();
    S.confetti(pail.f.x, pail.f.y + 0.45, pail.f.z, ['#fcf8f1', '#eef1f6'], 10, undefined, 0.8);
    pail.fill(pail.count() + 1);
    if (pail.count() >= 3) {
      phase = null;
      sfx.moo();
      pail.take();
    }
  };
  // (close enough already, she milks where she stands: walking round for every squirt would be a chore)
  const milk = () => {
    if (Math.hypot(girl.x - pail.f.x, girl.z - pail.f.z) > 1.7) return S.walkBeside(pail.f.x, pail.f.z, squirt, 0.55, 0.3);
    girl.face = pail.f.x < girl.x ? -1 : 1;
    squirt();
  };
  const tapPail = pail.f.onTap;
  pail.f.onTap = () => (phase === 'milk' ? milk() : tapPail());
  const tapCow = c.onTap,
    had = c.onGift;
  c.onTap = () => {
    if (S.playing()) return;
    if (phase === 'milk') return milk();
    tapCow?.();
    if (!S.gear.melk && pail.count() < 3) think.show(3.5, c, c.H * 0.8);
  };
  c.onGift = kind => {
    if (kind === 'bloem' && pail.count() < 3) {
      phase = 'milk';
      think.hide();
      sfx.moo();
    }
    return had ? had(kind) : false;
  };
  const walk = cow.step;
  cow.step = e => {
    if (phase !== 'milk') return walk(e);
    const dx = sx - c.x,
      dz = sz - c.z,
      d = Math.hypot(dx, dz);
    if (d > 0.08) {
      const v = Math.min(d, 1.2 * e.dt);
      if (!S.move(c, (dx / d) * v, (dz / d) * v)) {
        c.x += (dx / d) * v;
        c.z += (dz / d) * v;
      }
      c.walking = true;
      c.face = dx < 0 ? -1 : 1;
    } else {
      c.walking = false;
      c.face = pail.f.x < c.x ? -1 : 1;
    }
  };
  return {
    pail,
    squirt,
    state: () => ({ phase, fill: pail.count(), held: pail.held(), given: !!S.gear.melk }),
    step(e) {
      wet = Math.max(0, wet - e.dt);
      think.step(e.dt);
      pail.step(e);
    }
  };
}

/** at: the middle of the patch. bale: the round bale's rollable against the gate, `home` its home spot (moved aside once
 *  the gate has opened, so it never shuts her out again) */
export function strawberries(S, { at, y, G, bale, home, aside, fence, baker, top, onGiven, root }) {
  const { girl, sfx } = S,
    [ax, az] = at;
  // dug soil, the fence with its gate to the south
  const soil = paper('#9c7553');
  root.add(
    slab(
      [
        [ax - 2.0, az - 1.15],
        [ax + 2.0, az - 1.15],
        [ax + 2.0, az + 1.15],
        [ax - 2.0, az + 1.15]
      ],
      y + 0.03,
      0.05,
      soil,
      soil
    )
  );
  const [W, E_, N, F] = [ax - 2.15, ax + 2.15, az - 1.3, az + 1.35];
  fence(S, G, [
    [ax - 0.85, F],
    [W, F],
    [W, N],
    [E_, N],
    [E_, F],
    [ax + 0.85, F]
  ]);
  const hinge = new THREE.Group();
  hinge.position.set(ax - 0.8, G(ax, F), F);
  S.root.add(hinge);
  hinge.userData.live = true;
  for (const h of [0.2, 0.42]) {
    const r = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.07, 0.05), paper('#d9ab73'));
    r.position.set(0.8, h, 0);
    r.castShadow = true;
    hinge.add(r);
  }
  for (const px of [0.05, 0.55, 1.05, 1.55]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 0.05), paper('#d9ab73'));
    p.position.set(px, 0.27, 0);
    hinge.add(p);
  }
  const wall = S.wall(ax, F, 0.83, 0.1);
  let open = false,
    swing = 0;
  const unlatch = quiet => {
    open = true;
    wall[2] = wall[3] = 0;
    home[0] = aside[0];
    home[1] = aside[1];
    S.gear.strawgate = true;
    if (!quiet) {
      S.save();
      sfx.squeeze?.();
      sfx.chime();
    }
  };
  if (S.gear.strawgate) {
    unlatch(true);
    swing = 1;
  }
  // six plants in two rows; under three of them a ripe one
  const bag = [1, 1, 1, 2, 3, 3];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  const berry = S.figure('aardbei-los', {
    w: 60,
    h: 60,
    frames: 1,
    size: 0.26,
    thing: true,
    draw: g => drawBerry(g, 30, 30, 20)
  });
  berry.g.visible = false;
  const plants = [];
  let flying = null;
  const basket = carried(S, {
    name: 'mandje',
    spec: BASKET,
    kind: 'aardbeien',
    post: [ax + 1.45, az + 1.0],
    y,
    baker,
    top,
    had: !!S.gear.aardbei,
    ready: () => basket.count() === 3,
    onGiven: () => {
      basket.fill(3);
      onGiven();
    }
  });
  // (well apart: she stands between two of them without standing on one)
  [-1.25, 0, 1.25].forEach((dx, i) =>
    [-0.65, 0.5].forEach((dz, k) => {
      const f = S.figure('aardbeiplant' + (i * 2 + k), PLANT);
      [f.x, f.z] = S.at([ax + dx, az + dz]);
      f.floatY = f.y = y + 0.04;
      f.thing = true;
      const p = { f, under: bag[i * 2 + k], shown: 0, t: 0 };
      f.act = () => f.setFrame(p.shown);
      f.onTap = () => {
        if (S.playing() || flying || p.shown) return;
        // (not over the fence: while the bale holds the gate shut, a tap only rustles)
        if (!open) return void sfx.rustle();
        S.walkBeside(
          f.x,
          f.z,
          () => {
            if (p.shown || flying) return;
            p.shown = p.under;
            p.t = p.under === 1 ? 0.8 : 2.4;
            sfx.rustle();
            if (p.under === 2) sfx.peep();
          },
          0.6,
          0.1
        );
      };
      plants.push(p);
    })
  );
  return {
    basket,
    plants,
    state: () => ({
      open,
      under: plants.map(p => p.under),
      shown: plants.map(p => p.shown),
      at: plants.map(p => [p.f.x, p.f.z]),
      n: basket.count(),
      held: basket.held(),
      given: !!S.gear.aardbei
    }),
    step({ dt }) {
      if (!open) {
        const [bx, bz] = bale.state().at;
        if (Math.hypot(bx - home[0], bz - home[1]) > 0.8) unlatch();
      } else if (swing < 1) swing = Math.min(1, swing + dt / 0.8);
      hinge.rotation.y = swing * 1.7;
      for (const p of plants) {
        if (!p.t || (p.t -= dt) > 0) continue;
        p.t = 0;
        if (p.under === 1) {
          // picked: it hops into the basket
          p.under = p.shown = 3;
          flying = { from: [p.f.x, p.f.y + 0.25, p.f.z], k: 0 };
          sfx.pop();
        } else p.shown = 0;
      }
      if (flying) {
        flying.k = Math.min(1, flying.k + dt / 0.5);
        const k = flying.k,
          [fx, fy, fz] = flying.from;
        berry.g.visible = true;
        berry.x = fx + (basket.f.x - fx) * k;
        berry.z = fz + (basket.f.z + 0.02 - fz) * k;
        berry.floatY = berry.y = fy + (basket.f.y + 0.2 - fy) * k + Math.sin(k * Math.PI) * 0.6;
        berry.with = basket.f;
        if (k >= 1) {
          flying = null;
          berry.g.visible = false;
          basket.fill(basket.count() + 1);
          if (basket.count() >= 3) basket.take();
        }
      }
      basket.step({ dt });
    }
  };
}
