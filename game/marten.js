// The pine marten in the treehouse, and his chest of drawers. He is so long that he looks out of one drawer while the rest of him is
// still in another.
//   a tap, any time       he dives into the top drawer, socks fly, and his head comes out of the third while his behind still sticks out
//                         of the top; the next: his head out of the top drawer, his tail out of the bottom one; the next: he sees that tail,
//                         goes after it, the whole chest rattles, and he comes out on top with a sock on his head, and shakes it off
//   the witch's wish      once she wants the tiniest mitten, the same search ends with the mitten on the tip of his tail. He does not see
//                         it, she does: a tap, and it is hers, in the little film of all the witch's things (potion.js giftFilm)
// The chest is folded card, for its drawers really slide and he really is in them; he himself is flat, as everybody.
import { THREE, card, whiteEdge } from './kit.js';
import { partCard } from './cardfield.js';
import { giftFilm } from './potion.js';
import { MARTEN, MITTEN, HEAD, BEHIND, TAIL, PAWS, SOCK, SOCKS, STAND, LOOK, CROUCH, LEAP, SIT, SLEEP, HATTED, SHAKE } from './martencard.js';

// one step of his drawings in the world, the same for all of him
const U = MARTEN.size / MARTEN.h,
  // the chest: how wide and deep, how high its lowest drawer lies, how high one drawer is, and its top
  W = 0.9,
  D = 0.42,
  LOW = 0.12,
  ROW = 0.21,
  // (low enough that he, on top of it, stays clear of the buttons in the corner of the screen)
  TOP = LOW + ROW * 4 + 0.05,
  FRONT = D / 2,
  COLS = ['#8fb7a6', '#e3b24c', '#d9807a', '#8fa3cc'];
/** how high the floor of drawer r lies (0 is the top one) */
const floorOf = r => LOW + (3 - r) * ROW + 0.02;

/** `x, z`: where the chest stands, in the set's measure; `turn`: its front turned; `stand`: where she stands to ask him */
export function martenChest(S, { x, z, turn = 0, stand }, { put, box, P }) {
  const { girl, sfx } = S,
    chest = new THREE.Group();
  chest.position.set(x, 0, z);
  chest.rotation.y = turn;
  S.root.add(chest);
  const add = (m, a, b, c) => put(m, a, b, c, chest);

  /* ---------------- the chest: open at the front, a shelf under every drawer ---------------- */
  const WOOD = '#a97a4e',
    DARK = '#6b4a35';
  for (const s of [-1, 1]) {
    add(box(0.05, TOP - 0.1, D, WOOD), s * (W / 2 - 0.025), 0.1 + (TOP - 0.1) / 2 - 0.02, 0);
    for (const d of [-1, 1]) add(box(0.07, 0.12, 0.07, '#7a5a3e'), s * (W / 2 - 0.07), 0.06, d * (D / 2 - 0.06));
  }
  add(box(W - 0.06, TOP - 0.12, 0.03, DARK), 0, 0.1 + (TOP - 0.1) / 2, -D / 2 + 0.015);
  for (let r = 0; r <= 4; r++) add(box(W - 0.09, 0.025, D - 0.02, r ? DARK : WOOD), 0, LOW + (4 - r) * ROW, 0);
  add(box(W + 0.08, 0.05, D + 0.07, '#c2925f'), 0, TOP - 0.025, 0.01);
  const flat = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]],
    knob = Array.from({ length: 10 }, (_, i) => [Math.cos(i * 0.6283) * 0.036, Math.sin(i * 0.6283) * 0.036]);
  const drawers = COLS.map((c, r) => {
    const g = new THREE.Group(),
      w = W - 0.12,
      h = ROW - 0.035;
    g.position.y = floorOf(r);
    // (not in the bake: it slides)
    g.userData.live = true;
    put(card(flat(w, h), 0.03, P(c), whiteEdge), 0, h / 2, FRONT - 0.01, g);
    put(card(knob, 0.03, P('#f4ecdc'), whiteEdge), 0, h / 2, FRONT + 0.03, g);
    put(box(w - 0.04, 0.015, D - 0.06, DARK), 0, 0.01, 0, g);
    for (const s of [-1, 1]) put(box(0.02, h - 0.05, D - 0.06, '#c79a66'), s * (w / 2 - 0.03), h / 2 - 0.02, 0, g);
    chest.add(g);
    return { g, out: 0, to: 0, h };
  });
  const open = (r, k) => {
    const q = drawers[r];
    if (!q.to !== !k) k ? sfx.hinge(0.7) : sfx.woodTap(0.8);
    q.to = k;
  };
  // she stays clear of the drawers' way, also while they are shut
  S.wall(x - 0.05, z + 0.17, W / 2 + 0.04, D / 2 + 0.22);

  /* ---------------- him: whole on top, in pieces in the drawers ---------------- */
  const f = S.figure('marter', MARTEN),
    // (a little to the left: his tail stays out of the wall, his head clear of the corner's buttons)
    home = [-0.08, TOP, 0.02],
    // (what is in the set's measure turned with the chest, and then in the world's)
    world = ([a, b, c]) => {
      const [wx, wz] = S.at([x + a * Math.cos(turn) + c * Math.sin(turn), z - a * Math.sin(turn) + c * Math.cos(turn)]);
      return [wx, b, wz];
    },
    place = p => {
      const [a, b, c] = world(p);
      f.x = a;
      f.z = c;
      f.floatY = f.y = b;
    };
  f.face = -1;
  place(home);
  /** a piece of him that comes up out of a drawer: a few drawings, cut off at the drawer's floor */
  const part = specs => {
    const g = new THREE.Group(),
      floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    g.userData.live = g.userData.walkIn = true;
    g.visible = false;
    const cards = specs.map(s => {
      const m = partCard(s, s.h * U);
      m.material.clippingPlanes = m.customDepthMaterial.clippingPlanes = [floor];
      g.add(m);
      return m;
    });
    chest.add(g);
    // (r: its drawer; x: where in it; up: how far it has come up, to: how far it goes; rate: how fast)
    return { g, cards, floor, r: 0, x: 0, up: 0, to: 0, rate: 9, H: specs[0].h * U, show: i => cards.forEach((m, j) => (m.visible = j === i)) };
  };
  const head = part([0, 1, 2, 3].map(HEAD)),
    behind = part([0, 1].map(BEHIND)),
    tail = part([TAIL]),
    pieces = [head, behind, tail];
  const loose = (spec, h) => {
    const g = new THREE.Group(),
      m = partCard(spec, h);
    g.userData.live = g.userData.walkIn = true;
    g.visible = false;
    // (turned about its middle)
    m.position.y = -h / 2;
    g.add(m);
    return g;
  };
  const paws = loose(PAWS, PAWS.h * U);
  chest.add(paws);
  const socks = SOCKS.map((_, i) => {
    const g = loose(SOCK(i), 0.25);
    chest.add(g);
    return { g, t: -1, side: 1, off: false };
  });
  // the mitten on the tip of his tail, askew as a cap
  const mitten = loose(MITTEN, 0.27);
  mitten.position.set(0.02, TAIL.h * U - 0.02, 0.02);
  mitten.rotation.z = -0.3;
  tail.g.add(mitten);

  /* ---------------- what he does: a list of [when, what], one after the other ---------------- */
  const film = giftFilm(S, 'wantje');
  let state = 'top', // top, third (his head out of the third drawer), long (head out of the top one, tail out of the bottom one), offer
    list = null,
    clock = 0,
    next = 0,
    after = null,
    pose = STAND,
    jump = null, // on his way through the air: { t, from, to, dur, high }
    kick = false,
    rattle = 0,
    idle = 0,
    asked = false,
    time = 0,
    given = 0;
  const run = (what, then, from = 0) => {
    list = what;
    clock = from;
    next = what.findIndex(([t]) => t >= from);
    after = then;
    idle = 0;
  };
  const rise = (p, r, px, to, rate = 9) => {
    p.r = r;
    p.x = px;
    p.to = to;
    p.rate = rate;
    // (out of sight it begins at the bottom)
    if (!p.g.visible) p.up = 0;
    p.g.visible = true;
  };
  const sink = (p, rate = 11) => {
    p.to = 0;
    p.rate = rate;
  };
  // (off: from his head, not out of the drawer)
  const toss = (i, off = false) => {
    const q = socks[i % socks.length];
    q.t = 0;
    q.off = off;
    q.side = i % 2 ? 1 : -1;
    sfx.cloth();
  };
  // head first into the top drawer; the socks go round over it and fall back in
  const DIVE = [
    [0, () => ((pose = CROUCH), open(0, 0.24))],
    [0.35, () => ((pose = LEAP), (jump = { t: 0, from: home, to: [0.08, TOP + 0.02, FRONT + 0.14], dur: 0.36, high: 0.3 }), sfx.swish())],
    [0.71, () => ((f.g.visible = false), rise(behind, 0, 0.12, 0.66), (behind.up = 0.85), (kick = true), sfx.rustle())],
    ...[0.95, 1.2, 1.45, 1.75].map((t, i) => [t, () => toss(i)])
  ];
  // his head out of the third drawer, the rest of him still in the top one
  const THIRD = [
    [2.1, () => ((kick = false), open(2, 0.36))],
    [2.4, () => (head.show(0), rise(head, 2, -0.16, 0.78), sfx.pop())]
  ];
  const GONE = [
    [0, () => (sink(head), sink(behind), (kick = true))],
    [0.4, () => (open(0, 0), open(2, 0), (kick = false))]
  ];
  // so long that his tail hangs out of the bottom drawer when his head is out of the top one
  const LONG = [
    [0.6, () => ((rattle = 0.5), sfx.rattle())],
    [1.15, () => open(3, 0.34)],
    [1.4, () => (rise(tail, 3, 0.1, 1), sfx.swish())],
    [1.7, () => open(0, 0.24)],
    [1.95, () => (head.show(0), rise(head, 0, -0.14, 0.7), sfx.pop())]
  ];
  // he sees that tail and goes after it, through every drawer, and out on top
  const CHASE = [
    [0, () => (head.show(1), sfx.squeak())],
    [0.75, () => sink(head, 16)],
    [0.95, () => (sink(tail, 16), (rattle = 1.5), sfx.rattle())],
    [1.2, () => (open(3, 0), open(0, 0), open(1, 0.24))],
    [1.45, () => (open(1, 0), open(2, 0.24))],
    [1.7, () => (open(2, 0), open(1, 0.24), sfx.knock())],
    [1.95, () => (open(1, 0), open(0, 0.24))]
  ];
  const out = hat => [
    [2.3, () => {
      pose = LEAP;
      f.g.visible = true;
      jump = { t: 0, from: [0.05, TOP - 0.1, FRONT + 0.1], to: home, dur: 0.42, high: 0.42 };
      sfx.whoosh();
    }],
    [2.72, () => ((pose = hat ? HATTED : SIT), sfx.thud())],
    ...(hat
      ? [
          [3.7, () => ((pose = SHAKE), (f.shaking = true), toss(0, true), sfx.flutter())],
          [4.3, () => ((f.shaking = false), (pose = SIT))]
        ]
      : []),
    [hat ? 4.5 : 3.2, () => open(0, 0)]
  ];
  const HOME = () => ((state = 'top'), (pose = SIT));

  // for the witch: he looks everywhere, shakes his head, and there it is, where he does not look
  const NO = [
    [2.9, () => (head.show(2), (head.shake = true))],
    [3.7, () => ((head.shake = false), head.show(0))]
  ];
  const SEARCH = [...DIVE, ...THIRD, ...NO, ...[...GONE, ...LONG].map(([t, fn]) => [t + 4.4, fn])];
  const FROM = { top: 0, third: 2.85, long: 0 };
  const search = () => {
    asked = false;
    const now = state;
    state = 'offer';
    mitten.visible = true;
    run(SEARCH, null, FROM[now]);
    // (his tail was out already, without anything on it: it goes in for it first)
    if (now === 'long') {
      mitten.visible = false;
      run([[0, () => sink(tail)], [0.5, () => ((mitten.visible = true), rise(tail, 3, 0.1, 1), sfx.swish())], [0.9, () => {}]], null);
    }
  };
  /** she has seen it: he turns round, startled, and lets her have it */
  const hand = () =>
    run(
      [
        [0, () => (head.show(1), sfx.squeak())],
        [0.9, () => {
          const p = mitten.getWorldPosition(new THREE.Vector3());
          mitten.visible = false;
          given++;
          film.give(p.x, p.y, p.z);
        }],
        [1.0, () => head.show(0)]
      ],
      () => (state = 'given')
    );

  const tapped = () => {
    if (S.playing() || film.busy()) return;
    if (list) return;
    if (state === 'offer') return hand();
    if (state === 'given') return;
    if (S.bits.wants('wantje')) {
      const [wx, wz] = S.at(stand);
      asked = true;
      S.walkThen(
        wx,
        wz,
        () => {
          if (!asked || list || state === 'offer' || !S.bits.wants('wantje')) return;
          girl.face = 1;
          girl.view = 'side';
          search();
        },
        0.4
      );
      return;
    }
    if (state === 'top') run([...DIVE, ...THIRD, [2.9, () => {}]], () => (state = 'third'));
    else if (state === 'third') run([...GONE, ...LONG, [2.4, () => {}]], () => (state = 'long'));
    else run([...CHASE, ...out(true)], HOME);
  };
  f.onTap = tapped;
  S.tap(chest, tapped, 'marterkast');
  f.act = tick => {
    f.setFrame(pose);
    f.tilt = f.shaking ? (tick % 2 ? 0.07 : -0.07) : 0;
  };

  const step = ({ dt }) => {
    time += dt;
    if (list) {
      clock += dt;
      while (list && next < list.length && list[next][0] <= clock) list[next++][1]();
      if (next >= list.length) {
        const then = after;
        list = after = null;
        if (then) then();
      }
    } else {
      idle += dt;
      if (state === 'top') {
        // by himself: stands, sits up, looks down over the edge, and has a nap
        const k = idle % 26;
        pose = k < 4 ? SIT : k < 9 ? STAND : k < 12 ? LOOK : k < 15 ? STAND : SLEEP;
      } else if (state === 'offer') {
        // he looks about for it, everywhere but behind him; if she does not see it either he finds it himself, once she is there
        head.show(Math.floor(idle / 1.3) % 3 === 2 ? 3 : 0);
        if (idle > 20 && !S.playing() && Math.hypot(...S.at(stand).map((v, i) => v - [girl.x, girl.z][i])) < 1.4) hand();
      } else if (state === 'given') {
        if (!film.busy()) run([...CHASE, ...out(false)], HOME);
      } else if (idle > 16) run(state === 'third' ? [...GONE.map(([t, fn]) => [t, fn]), ...out(false)] : [...CHASE, ...out(true)], HOME);
    }
    if (jump) {
      jump.t += dt;
      const k = Math.min(1, jump.t / jump.dur),
        [a, b] = [jump.from, jump.to];
      place([a[0] + (b[0] - a[0]) * k - Math.sin(k * Math.PI) * 0.1, a[1] + (b[1] - a[1]) * k + Math.sin(k * Math.PI) * jump.high, a[2] + (b[2] - a[2]) * k]);
      if (k >= 1) jump = null;
    }
    rattle = Math.max(0, rattle - dt);
    chest.rotation.z = rattle ? Math.sin(time * 34) * 0.012 : 0;
    for (const q of drawers) {
      q.out += (q.to - q.out) * Math.min(1, dt * 13);
      q.g.position.z = q.out;
    }
    for (const p of pieces) {
      p.up += (p.to - p.up) * Math.min(1, dt * p.rate);
      if (!p.to && p.up < 0.04) p.g.visible = false;
      const bob = p === behind && kick ? Math.abs(Math.sin(time * 11)) * 0.05 : 0;
      // (at the back of its drawer's front, and no lower than its floor)
      p.g.position.set(p.x, floorOf(p.r) - p.H * (1 - p.up) + bob, FRONT + drawers[p.r].out - 0.075);
      p.floor.constant = -(floorOf(p.r) + 0.02);
    }
    behind.show(kick ? Math.floor(time * 7) % 2 : 0);
    head.g.rotation.z = head.shake ? Math.sin(time * 15) * 0.09 : 0;
    tail.g.rotation.z = Math.sin(time * 3.2) * 0.08 - 0.34;
    paws.visible = head.g.visible && head.up > 0.6;
    paws.position.set(head.x + 0.03, floorOf(head.r) + drawers[head.r].h + 0.005, FRONT + drawers[head.r].out + 0.04);
    for (const [i, q] of socks.entries()) {
      if (q.t < 0) continue;
      q.t += dt;
      const k = q.t / 0.95;
      q.g.visible = k > 0.06 && k < 0.95;
      if (q.off) q.g.position.set(home[0] - 0.42 - k * 0.45, TOP + 0.62 + 0.9 * k - 2.2 * k * k, FRONT + 0.12);
      else q.g.position.set(0.12 + q.side * Math.sin(k * Math.PI) * (0.34 + i * 0.03), TOP - 0.05 + (0.5 + (i % 3) * 0.1) * 4 * k * (1 - k), FRONT + 0.12 + i * 0.015);
      q.g.rotation.z = q.side * -k * 7;
      if (k >= 1) q.t = -1;
    }
  };
  return {
    f,
    step,
    state: () => ({ state, busy: !!list || film.busy(), given, mitten: mitten.visible, pose })
  };
}
