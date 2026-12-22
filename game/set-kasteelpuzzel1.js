// The tower stair's room 1: the enchanted paintings (docs/islands/kasteel-plan.md, beat 10, first landing). A gallery wall:
// four paintings on a rail and, screwed to the wall at the end, the painting of a castle. A little painted unicorn lives in
// them. It walks by itself, but only where the paths of two paintings really meet at their edges; anywhere else it paces,
// puts its nose out over the frame, shakes its head and turns back.
//   slide   a finger drags a painting along the rail; the others move over for it. Whoever is in it goes along
//   turn    the brass key on top of a frame: a tap, or a drag to the side, turns the painting round on its hook. We see it
//           from behind then, so left is right: the same place, the other way about, never upside down
//   inside  what the unicorn does when it gets there: it pushes the dead birch over the ravine, it bumps the apple tree and
//           an apple falls in the river. The apple floats on into the next painting where the waters meet, and the goat on
//           the mountain's ledge, who lets nobody by, comes down for it
//   absurd  the river pours out of its frame, down the wall into a puddle, where the next painting has no water for it; and
//           who lives next door looks up, puzzled
//   won     the castle's little gate opens and the unicorn pushes a real gold key out through the paper. The paintings stay
//           a toy; the key comes once
// The rules (which ends meet, what follows from what) are in paintings.js, the drawings in paintcards.js. What she has done
// is kept in the save as `gear.schilderij`, with the story round it belongs to, so a new dream starts with new paintings.
// Help: only when nothing was touched for a good while something in the paintings stirs (the birch creaks, an apple
// trembles, the goat sniffs, the castle's flag waves), and then is still again.
// Her own unicorn stays at the bottom of the stair, as in the other rooms.
import { THREE, paper, slab, card, lazyTex, circlePts, PAPER } from './kit.js';
import { cutout, E as El, U, piece } from './cut.js';
import { roomShell, roomShot } from './rooms.js';
import { COATS, drawBaby } from './figures.js';
import { ANIMALS } from './animals.js';
import { carriedKey, keyCard, KEYCOL } from './castlekey.js';
import { keyReward } from './keyreward.js';
import * as RULES from './paintings.js';
import {
  PW,
  PH,
  RIM,
  WALK,
  GAP,
  FLOW,
  WATERY,
  endY,
  endH,
  curve,
  paintPicture,
  CARDS,
  cardCanvas
} from './paintcards.js';

const NAME = 'kasteelpuzzel1',
  W = 13,
  D = 3.2,
  H = 5.4;
/** units of a painting to one of the room's; a frame's size; from the middle of one place on the rail to the next */
const UN = 150,
  FW = PW / UN,
  FH = PH / UN,
  PITCH = FW + 0.02,
  CY = 1.9,
  WALLZ = -D / 2 + 0.04,
  HANG = WALLZ + 0.12;
const slotX = i => (i - 2) * PITCH;
const GOLD = '#bd8636',
  GOLD2 = '#d8a550',
  BRASS = '#a8743a';
const { KINDS, FIXED, ENDS } = RULES;
/** the goat's way down from its ledge to the tarn */
const DOWN = [
  [168, 143],
  [142, 200],
  [166, 241],
  [186, 303]
];
const SHORE = 224;

/* ---------------- the lines things go along ---------------- */
const LINES = Object.fromEntries(Object.entries(WALK).map(([k, p]) => [k, curve(p)]));
/** how high the path is at x in painting k */
const pathY = (k, x) => {
  const l = LINES[k];
  if (x <= l[0][0]) return l[0][1];
  for (let i = 1; i < l.length; i++)
    if (x <= l[i][0]) {
      const [ax, ay] = l[i - 1],
        [bx, by] = l[i];
      return ay + ((by - ay) * (x - ax)) / (bx - ax || 1);
    }
  return l[l.length - 1][1];
};
/** a point at u (0..1) of a line */
const along = (pts, u) => {
  const f = Math.max(0, Math.min(0.9999, u)) * (pts.length - 1),
    i = Math.floor(f),
    t = f - i;
  return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
};
const FALL = [
    [150, 112],
    [150, 134],
    [150, 156]
  ],
  RUN = curve([
    [156, 214],
    [178, 256],
    [214, 288],
    [262, 308],
    [328, 320]
  ]);

/* ---------------- cards inside a painting ---------------- */
const texOf = make => {
  const t = lazyTex(make);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const matOf = (map, cut = true) =>
  new THREE.MeshStandardMaterial({ map, roughness: 0.95, side: THREE.DoubleSide, ...(cut ? { alphaTest: 0.5 } : {}) });
/** a card standing on its foot in a painting: w x h units of drawing at scale k, its foot at (fx, fy) of the drawing */
const sprite = (frames, w, h, k, [fx, fy]) => {
  const geo = new THREE.PlaneGeometry((w * k) / UN, (h * k) / UN);
  geo.translate((k * (w / 2 - fx)) / UN, (k * (fy - h / 2)) / UN, 0);
  const mats = frames.map(m => matOf(texOf(m))),
    m = new THREE.Mesh(geo, mats[0]);
  m.receiveShadow = true;
  m.userData.live = true;
  m.userData.show = f => (m.material = mats[f] || mats[0]);
  return m;
};
const cardSprite = (n, k = 1, frames = [0]) =>
  sprite(
    frames.map(f => () => cardCanvas(CARDS[n], f)),
    CARDS[n].w,
    CARDS[n].h,
    k,
    CARDS[n].foot
  );
const put2 = (m, x, y, z) => m.position.set((x - PW / 2) / UN, (PH / 2 - y) / UN, z);

function build(S) {
  const { girl, uni, sfx } = S,
    root = S.root,
    P = c => paper(c),
    kids0 = root.children.length;
  const { put, box, rect } = roomShell(S, {
    W,
    D,
    H,
    floor: '#d9c6ae',
    boards: '#c4ae94',
    wall: '#a98598',
    side: '#977488',
    dark: '#2e2635',
    skirt: '#efe2cc',
    door: 'puzzel1',
    mat: '#8f6bb0',
    arrive: () => {
      girl.lift = 0;
      girl.poseName = null;
      wake();
    }
  });
  // (the box's own sides throw no shadow: a dark slant over the first painting made it hard to read)
  root.children.slice(kids0).forEach(o =>
    o.traverse(m => {
      if (m.isMesh) m.castShadow = false;
    })
  );
  // (held upright the phone looks from much further back, past the end of the table the box stands on)
  {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(60, 74), P('#2e2635'));
    t.rotation.x = -Math.PI / 2;
    put(t, 0, -0.08, 0);
  }
  const here = () => S.where() === NAME,
    had = n => S.coins.had(n),
    ORG = () => S.at([0, 0]);

  /* ---------------- the gallery ---------------- */
  // pale panelling below the paintings, a moulding over it; the rail they hang on; a runner; a rope that keeps noses off
  const DADO = 0.62;
  put(box(W - 0.1, DADO, 0.05, '#e9dcc6'), 0, DADO / 2, WALLZ + 0.01);
  put(box(W - 0.1, 0.06, 0.1, '#f4ead6'), 0, DADO, WALLZ + 0.03);
  for (let i = -5; i <= 5; i++) put(box(0.9, DADO - 0.3, 0.03, '#cdb797'), i * 1.14, DADO / 2 + 0.05, WALLZ + 0.04);
  const railL = slotX(0) - FW / 2 - 0.12,
    railR = slotX(3) + FW / 2 + 0.03,
    RAILY = CY + FH / 2 + 0.2;
  put(box(railR - railL, 0.07, 0.07, BRASS), (railL + railR) / 2, RAILY, WALLZ + 0.05);
  for (const x of [railL, railR]) {
    const k = card(circlePts(0.09, 41, 16), 0.12, P(GOLD));
    put(k, x, RAILY, WALLZ + 0.07);
  }
  root.add(slab(rect(-4.6, 0.36, 4.6, 1.24), 0.014, 0.012, P('#8c5f86'), P('#f0e2cc')));
  root.add(slab(rect(-4.42, 0.46, 4.42, 1.14), 0.02, 0.008, P('#a8789c'), P('#f0e2cc')));
  const ROPEZ = -0.32,
    POSTS = [-5.7, -3.42, -1.14, 1.14, 3.42, 5.7];
  for (const x of POSTS) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 8), P(BRASS)),
      pole = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.44, 6), P(GOLD)),
      ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.05, 0), P(GOLD2));
    put(foot, x, 0.03, ROPEZ);
    put(pole, x, 0.25, ROPEZ);
    put(ball, x, 0.49, ROPEZ);
    for (const m of [foot, pole, ball]) m.castShadow = true;
  }
  for (let i = 0; i < POSTS.length - 1; i++) {
    const a = POSTS[i],
      b = POSTS[i + 1],
      top = [],
      low = [];
    for (let j = 0; j <= 14; j++) {
      const u = j / 14,
        y = 0.42 - Math.sin(u * Math.PI) * 0.16;
      top.push([a + (b - a) * u, y + 0.025]);
      low.unshift([a + (b - a) * u, y - 0.025]);
    }
    put(card([...top, ...low], 0.035, P('#8a3f56')), 0, 0, ROPEZ);
  }
  S.wall(0, (ROPEZ - D / 2) / 2, W / 2, (ROPEZ + D / 2) / 2 + 0.22);
  const light = S.lamp(0, '#ffe2b8', 9, 1.2);
  light.position.set(0, 3.6, 1.6);

  /* ---------------- the frames ---------------- */
  const pics = {};
  const makeFrame = k => {
    const outer = new THREE.Group(),
      spin = new THREE.Group(),
      inner = new THREE.Group();
    outer.userData.live = true;
    root.add(outer);
    outer.add(spin);
    const pic = new THREE.Mesh(
      new THREE.PlaneGeometry(FW, FH),
      matOf(
        texOf(() => paintPicture(k)),
        false
      )
    );
    pic.receiveShadow = true;
    pic.userData.live = true;
    spin.add(pic);
    spin.add(inner);
    inner.userData.live = true;
    // the moulding: gold bars, cut open where a path or the water runs out, so the drawing goes on to the very edge
    const rim = new THREE.Group(),
      r = RIM / UN;
    const bar = (w, h, x, y) => {
      const a = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), P(GOLD)),
        b = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.02, w - 0.06), Math.max(0.02, h - 0.06), 0.13), P(GOLD2));
      a.position.set(x, y, 0);
      b.position.set(x, y, 0);
      a.castShadow = true;
      rim.add(a, b);
    };
    bar(FW, r, 0, FH / 2 - r / 2);
    bar(FW, r, 0, -FH / 2 + r / 2);
    for (const side of ['a', 'b']) {
      const x = side === 'a' ? -FW / 2 + r / 2 : FW / 2 - r / 2;
      let from = RIM;
      for (const e of [...ENDS[k][side]].sort((p, q) => endY(p) - endY(q))) {
        const to = endY(e) - endH(e);
        bar(r, (to - from) / UN, x, (PH / 2 - (from + to) / 2) / UN);
        from = endY(e) + endH(e) + (e[0] === 'path' ? 4 : 0);
      }
      const end = PH - RIM;
      if (end - from > 4) bar(r, (end - from) / UN, x, (PH / 2 - (from + end) / 2) / UN);
    }
    spin.add(rim);
    S.glue(rim);
    const q = { k, pic, outer, spin, inner, x: 0, y: 0, z: 0, th: 0, turns: 0, swing: 0, lift: 0, i: 0 };
    outer.position.set(0, CY, HANG);
    pics[k] = q;
    return q;
  };
  for (const k of [...KINDS, FIXED]) makeFrame(k);
  /* the castle's painting is the grand one: roses at its corners, and no hook: it stays where it is */
  {
    const g = pics[FIXED].spin;
    for (const a of [-1, 1])
      for (const b of [-1, 1]) {
        const c = card(circlePts(0.115, 51, 8), 0.16, P(GOLD));
        c.position.set(a * (FW / 2 - 0.055), b * (FH / 2 - 0.055), 0);
        g.add(c);
        const d = card(circlePts(0.055, 52, 6), 0.18, P('#d77f92'));
        d.position.copy(c.position);
        g.add(d);
      }
  }
  /* on the others: a strap over the rail and a brass key with two wings on top, that turns the painting */
  for (const k of KINDS) {
    const q = pics[k];
    const strap = box(0.05, 0.3, 0.03, BRASS);
    strap.position.set(0, FH / 2 + 0.12, 0.02);
    q.spin.add(strap);
    const knob = new THREE.Group();
    knob.position.set(0, FH / 2 + 0.17, 0.06);
    const wing = s => {
      const c = card(
        circlePts(1, 43, 20).map(([x, y]) => [s * 0.17 + x * 0.135, y * 0.1]),
        0.05,
        P(GOLD2),
        P(BRASS),
        [
          circlePts(1, 44, 12)
            .map(([x, y]) => [s * 0.18 + x * 0.062, y * 0.045])
            .reverse()
        ]
      );
      return c;
    };
    knob.add(wing(-1), wing(1));
    knob.add(card(circlePts(0.075, 45, 14), 0.08, P(GOLD)));
    q.spin.add(knob);
    S.glue(q.spin);
  }

  /* ---------------- who and what lives in them ---------------- */
  const add = (k, m, x, y, z) => {
    pics[k].inner.add(m);
    put2(m, x, y, z);
    return m;
  };
  const birch = add('bos', cardSprite('birch'), 104, 262, 0.03),
    appleTree = add('rivier', cardSprite('appleTree'), 245, 187, 0.022),
    apple = add('rivier', cardSprite('apple', 0.95), 196, 138, 0.045),
    goat = add('berg', cardSprite('goat', 0.62, [0, 1, 2]), ...DOWN[0], 0.05),
    gate = add(FIXED, cardSprite('gate', 0.72), 178, 203, 0.02),
    flagA = add(FIXED, cardSprite('flag', 0.62), 168, 73, 0.02),
    flagB = add(FIXED, cardSprite('flag', 0.62), 290, 85, 0.02);
  // (the owl sleeps in the oak's hole; the duck floats on the pond)
  const spriteOf = (spec, k, frames, foot) =>
    sprite(
      frames.map(f => () => cutout(spec.w, spec.h, g => spec.draw(g, f), PAPER, 1.4, 4)),
      spec.w,
      spec.h,
      k,
      foot
    );
  const owl = add('bos', spriteOf(ANIMALS.uil, 0.27, [0, 1, 2], [78, 128]), 38, 166, 0.02),
    duck = add('weide', spriteOf(ANIMALS.eend, 0.36, [0, 1], [70, 104]), 62, 330, 0.03);
  owl.userData.show(1);
  // the light on the fall and the river: slips of paper that go down with the water
  const slips = Array.from({ length: 9 }, (_, i) => {
    const fall = i < 3,
      m = new THREE.Mesh(
        new THREE.PlaneGeometry(fall ? 0.03 : 0.13, fall ? 0.14 : 0.022),
        new THREE.MeshStandardMaterial({ color: '#f1fbf8', roughness: 0.95, side: THREE.DoubleSide })
      );
    m.userData.live = true;
    pics.rivier.inner.add(m);
    return { m, fall, u: fall ? i / 3 : (i - 3) / 6, dx: ((i * 37) % 17) - 8 };
  });
  // the little unicorn: a baby as they come out of the egg, with twelve drawings to its walk
  const UK = 0.42,
    walker = sprite(
      Array.from({ length: 13 }, (_, f) => () => cutout(220, 200, g => drawBaby(g, f, false, COATS[0], false, false), PAPER, 1.4, 6)),
      220,
      200,
      UK,
      [108, 194]
    );
  // the goat's thought: an apple
  const thought = sprite(
    [
      () =>
        cutout(
          110,
          100,
          g => {
            piece(g, '#fdf8ee', U(El(58, 40, 40, 27), El(34, 38, 20, 19), El(80, 36, 20, 20), El(58, 24, 26, 17)), 0.5);
            piece(g, '#fdf8ee', El(36, 77, 8, 6.4), 0.4);
            piece(g, '#fdf8ee', El(24, 91, 4.6, 4), 0.4);
            g.save();
            g.translate(37, 16);
            CARDS.apple.draw(g, 0);
            g.restore();
          },
          PAPER,
          2,
          2
        )
    ],
    110,
    100,
    0.78,
    [22, 94]
  );
  add('berg', thought, 206, 84, 0.075);
  thought.visible = false;
  let think = 0;

  /* ---------------- how things stand (the rules' own state), and keeping it ---------------- */
  let s = RULES.fresh(),
    cycle = S.gear.cycle || 0,
    asleep = true;
  const me = { k: 'weide', x: 200, y: 0, dir: 1, gone: 0, hop: 0, hopV: 0, wait: 1, shake: 0, goal: null, act: null };
  const flo = { k: 'rivier', u: 0, t: 0, from: null };
  let tip = 0,
    tipV = 0,
    creak = 0,
    shakeT = 0,
    fall = -1,
    goatAt = 0,
    goatT = -1,
    eatT = -1,
    goatF = 0,
    odd = 0,
    winT = -1,
    gateA = 0,
    idle = 0,
    hint = -1,
    owlT = 0,
    duckT = 0,
    wave = 0;
  const keep = () => {
    const lay = S.loadLayout();
    S.saveLayout({ ...lay, schilderij: { cycle, s: RULES.copy(s) } });
  };
  const whole = q =>
    q &&
    Array.isArray(q.slots) &&
    KINDS.every(k => q.slots.includes(k)) &&
    q.slots.length === 4 &&
    q.flip &&
    Array.isArray(q.at) &&
    ENDS[q.at[0]];
  /** everything put where the rules say it is, at once */
  const lay = () => {
    for (const k of KINDS) {
      const q = pics[k];
      q.i = s.slots.indexOf(k);
      q.x = slotX(q.i);
      q.turns = q.th = s.flip[k] ? 1 : 0;
      q.lift = q.swing = 0;
    }
    pics[FIXED].x = slotX(4);
    tip = s.tree ? 1 : 0;
    tipV = 0;
    fall = goatT = eatT = winT = -1;
    goatAt = s.fed ? DOWN.length - 1 : 0;
    goatF = s.fed ? 2 : 0;
    gateA = s.won ? 1 : 0;
    flo.k = s.apple === 'tree' || s.apple === 'eaten' ? 'rivier' : s.apple;
    flo.u = 1;
    flo.from = null;
    const [k, side] = s.at,
      [lo, hi] = range();
    me.k = k;
    me.x = side === 'a' ? lo + (hi - lo) * 0.35 : lo + (hi - lo) * 0.65;
    me.act = me.goal = null;
    me.wait = 1;
    me.hop = me.hopV = me.shake = 0;
    held = null;
    idle = 0;
  };
  /** she comes in: the paintings as she left them (a new dream: new ones; the key won in an older game: all is done) */
  function wake() {
    const kept = S.loadLayout().schilderij;
    cycle = S.gear.cycle || 0;
    s =
      kept && (kept.cycle || 0) === cycle && whole(kept.s)
        ? { ...RULES.fresh(), ...RULES.copy(kept.s) }
        : RULES.fresh();
    // (won, and the key never reached her: the game was closed while it flew. The unicorn, at the gate, brings it again)
    const has = had('sleutel-1') || had('poort-1');
    if (s.won && !has) s.won = false;
    else if (has) s.won = true;
    asleep = false;
    lay();
  }
  const happen = e => {
    s = RULES.did(s, e);
    keep();
  };

  /* ---------------- her finger: sliding and turning ---------------- */
  let held = null;
  const loose = () =>
    KINDS.filter(k => {
      const q = pics[k];
      return (
        (held && held.k === k) || Math.abs(q.x - slotX(s.slots.indexOf(k))) > 0.01 || Math.abs(q.th - q.turns) > 0.01
      );
    });
  const fingerX = (x, y) => {
    const [ox, oz] = ORG(),
      p = S.fingerAt(x, y, new THREE.Vector3(ox, CY, oz + HANG));
    return p ? p.x - ox : null;
  };
  const row = () => (held && held.row) || s.slots;
  const settle = n => {
    const was = s;
    s = RULES.settle(was, n);
    if (s.want && s.want !== was.want) {
      me.hopV = 1.5;
      me.wait = 0.35;
    }
    keep();
  };
  const touched = () => {
    idle = 0;
    hint = -1;
  };
  const comeSee = x => {
    if (S.playing() || !here()) return;
    const [wx, wz] = S.at([Math.max(-5.4, Math.min(5.4, x)), 0.78]);
    if (Math.abs(girl.x - wx) > 0.8) S.walkThen(wx, wz, () => {}, 1);
  };
  /** the hop of whoever is in it, and the swing on its hook, when a painting is taken up or put down */
  const jolt = (q, v = 0.05) => {
    q.swing = v;
    if (me.k === q.k && !me.act) me.hopV = Math.max(me.hopV, 1);
  };
  const grab = (k, knob) => ({
    start(x, y) {
      if (!here() || S.playing() || held) return false;
      touched();
      held = { k, knob, x, y, moved: false, grab: (fingerX(x, y) ?? 0) - pics[k].x, row: null, to: pics[k].x, turn: 0 };
      return true;
    },
    move(x, y) {
      if (!held) return;
      touched();
      if (!held.moved) {
        if (Math.hypot(x - held.x, y - held.y) < 11) return;
        if (k === FIXED) return;
        held.moved = true;
        if (!knob) {
          sfx.swish(2);
          jolt(pics[k]);
        } else sfx.tick();
      }
      const fx = fingerX(x, y);
      if (fx === null) return;
      if (knob) {
        // (the painting turns under her finger: half a frame's width is a quarter turn)
        held.turn = Math.max(-1, Math.min(1, (fx - held.grab - pics[k].x) / (FW * 0.9)));
        return;
      }
      held.to = Math.max(slotX(0) - 0.25, Math.min(slotX(3) + 0.25, fx - held.grab));
      const i = Math.max(0, Math.min(3, Math.round((held.to - slotX(0)) / PITCH))),
        r = s.slots.filter(q => q !== k);
      r.splice(i, 0, k);
      if ((held.row || s.slots).join() !== r.join()) sfx.tick();
      held.row = r;
    },
    end(x, y) {
      const h = held,
        q = pics[k];
      held = null;
      if (!h) return;
      touched();
      if (!h.moved) {
        if (knob) turn(k, 1);
        else tapped(k, x, y);
        comeSee(q.x);
        return;
      }
      if (knob) {
        q.th += h.turn;
        if (Math.abs(h.turn) > 0.3) turn(k, Math.sign(h.turn));
        else sfx.tick();
        return;
      }
      sfx.thud();
      jolt(q, 0.04);
      if (h.row && h.row.join() !== s.slots.join()) settle({ ...s, slots: h.row });
      comeSee(slotX(s.slots.indexOf(k)));
    },
    cancel() {
      held = null;
    }
  });
  const turn = (k, d) => {
    const q = pics[k];
    q.turns += d;
    sfx.swish(3);
    settle({ ...s, flip: { ...s.flip, [k]: !s.flip[k] } });
  };
  const hot = (w, h, y, z, q) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(0, y, z);
    m.userData.live = true;
    q.outer.add(m);
    return m;
  };
  for (const k of [...KINDS, FIXED]) {
    S.drag(hot(FW, FH, 0, 0.2, pics[k]), grab(k, false));
    if (k !== FIXED) S.drag(hot(0.95, 0.8, FH / 2 + 0.17, 0.3, pics[k]), grab(k, true));
  }
  /** a tap in a painting: what lives nearest the finger answers */
  const tapped = (k, cx, cy) => {
    const fx = fingerX(cx, cy),
      [ox, oz] = ORG(),
      p = S.fingerAt(cx, cy, new THREE.Vector3(ox, CY, oz + HANG));
    if (fx === null) return;
    const sgn = Math.cos(pics[k].th * Math.PI) < 0 ? -1 : 1,
      x = PW / 2 + (fx - pics[k].x) * sgn * UN,
      y = PH / 2 - (p.y - CY) * UN,
      near = (ax, ay, r) => Math.hypot(x - ax, y - ay) < r;
    if (me.k === k && near(me.x, me.y - 34, 52)) {
      if (me.hop <= 0) me.hopV = 2.2;
      sfx.neigh(1.5);
      return;
    }
    if (k === 'berg') {
      const [gx, gy] = goatPos();
      if (near(gx + 10, gy - 34, 56)) {
        sfx.bleat();
        odd = 1.2;
        if (!s.fed) think = 2.4;
        return;
      }
    }
    if (k === 'bos' && near(38, 146, 48)) return wakeOwl();
    if (k === 'bos' && !s.tree && near(112, 190, 60)) {
      creak = 1;
      sfx.squeak();
      return;
    }
    if (k === 'rivier' && near(235, 110, 72)) {
      shakeT = 1.1;
      sfx.rustle();
      return;
    }
    if (k === 'weide' && near(62, 318, 48)) return dip();
    if (k === 'rivier' && y > 200) {
      sfx.splash(0.5);
      gush = 6;
    } else if (k === FIXED) {
      wave = 1.6;
      sfx.flutter();
    } else sfx.rustle();
    pics[k].swing = 0.03;
  };
  const wakeOwl = () => {
    if (owlT > 0) return;
    owlT = 2.4;
    sfx.hoot();
  };
  const dip = () => {
    if (duckT > 0) return;
    duckT = 1.3;
    sfx.quack();
  };
  /** something odd at the edge of a neighbour's painting: who lives there looks up */
  const puzzled = k => {
    if (k === 'berg' && !(eatT >= 0) && !(goatT >= 0)) {
      if (odd <= 0) sfx.bleat();
      odd = 1.8;
    } else if (k === 'bos') wakeOwl();
    else if (k === 'weide') dip();
    else if (k === FIXED) wave = 1.2;
    else shakeT = 0.4;
  };

  /* ---------------- the little unicorn ---------------- */
  /** how far it can walk in the painting it is in, as the rules have it now */
  function range() {
    const [k, side] = s.at;
    if (k === 'weide') return [116, PW];
    if (k === FIXED) return [0, 150];
    const g = GAP[k];
    if (!g || RULES.through(s, k)) return [0, PW];
    return side === 'a' ? [0, g[0]] : [g[1], PW];
  }
  const NOSE = 26;
  /** walks towards x in its painting; true when it is there */
  const stepTo = (x, v, dt) => {
    const d = x - me.x;
    if (Math.abs(d) < 1) return true;
    me.dir = Math.sign(d);
    const m = Math.min(Math.abs(d), v * dt);
    me.x += me.dir * m;
    me.gone += m;
    return Math.abs(d) - m < 1;
  };
  const edgeOf = side => (side === 'a' ? 0 : PW);
  const stepMe = dt => {
    // the hop
    if (me.hopV || me.hop > 0) {
      me.hopV -= 9 * dt;
      me.hop += me.hopV * dt;
      if (me.hop <= 0) me.hop = me.hopV = 0;
    }
    me.shake = Math.max(0, me.shake - dt);
    if (me.act) return stepAct(dt);
    const away = loose();
    // (its painting is on the move: it stands and holds on)
    if (away.includes(me.k)) {
      me.goal = null;
      me.still = true;
      return;
    }
    me.still = false;
    if (me.wait > 0) {
      me.wait -= dt;
      return;
    }
    const e = RULES.nextWalk(s, away);
    if (e && e.do) {
      if (e.do === 'win' && (reward.busy() || winT >= 0)) return;
      const at = e.do === 'tree' ? GAP.bos[0] - 22 : e.do === 'apple' ? 278 : 146;
      if (stepTo(at, 78, dt)) {
        me.act = { do: e.do, t: 0 };
        me.dir = e.do === 'apple' ? -1 : 1;
      }
      return;
    }
    if (e && e.go) {
      const [k, side] = e.go;
      if (k === me.k) return happen(e);
      if (stepTo(edgeOf(s.at[1]), 88, dt)) {
        // over the edge: from here on it is in the other painting
        const was = flipped(me.k);
        happen(e);
        me.k = k;
        me.x = edgeOf(side);
        if (was !== flipped(k)) me.dir = -me.dir;
        me.goal = null;
        sfx.hop();
      }
      return;
    }
    // nothing to go to: up and down in here, a look over each end
    const [lo, hi] = range();
    if (me.goal === null)
      me.goal =
        me.x - lo > hi - me.x ? (me.dir > 0 && hi - me.x > 20 ? hi : lo) : me.dir < 0 && me.x - lo > 20 ? lo : hi;
    const end = me.goal === lo ? lo + (lo === 0 ? NOSE : 0) : hi - (hi === PW ? NOSE : me.k === 'berg' ? 14 : 0);
    if (stepTo(end, 46, dt)) {
      const open = (me.goal === 0 && me.k !== 'weide') || me.goal === PW;
      me.wait = open ? 1.7 : 1;
      if (open) {
        const side = me.goal === 0 ? 'a' : 'b',
          j = RULES.pairs(s, away).find(q => q.l.join() === [me.k, side].join() || q.r.join() === [me.k, side].join());
        if (!j || !j.path) {
          me.shake = 1.5;
          if (j) puzzled(j.l[0] === me.k ? j.r[0] : j.l[0]);
        }
      } else if (me.k === 'berg' && !s.fed) {
        // (face to face with the goat, who does not move, and thinks of something else)
        think = 3;
        odd = 0;
        me.wait = 2.4;
        me.shake = 1.5;
        sfx.bleat();
      }
      me.goal = me.goal === lo ? hi : lo;
    }
  };
  const flipped = k => Math.cos(pics[k].th * Math.PI) < 0;
  /** what it does with a thing in a painting: three bumps, and the thing gives way; and the key at the castle */
  const stepAct = dt => {
    const a = me.act,
      was = a.t;
    a.t += dt;
    const at = t => was < t && a.t >= t;
    if (a.do === 'tree') {
      for (const t of [0.35, 0.95, 1.55])
        if (at(t)) {
          creak = 0.5 + t * 0.4;
          sfx.knock();
        }
      a.push = Math.max(0, Math.sin(Math.max(0, a.t - 0.1) * Math.PI * (1 / 0.6))) * (a.t < 1.9 ? 1 : 0);
      if (a.t > 1.6 && tip < 1) {
        tipV += dt * (0.5 + tip * 5);
        tip += tipV * dt;
        if (tip >= 1) {
          tip = 1;
          sfx.thud();
          sfx.rustle();
          jolt(pics.bos, 0.05);
          bits(GAP.bos[1] - 6, 236, 'bos', ['#e2b04c', '#e9e2d2', '#86b374']);
          a.done = a.t;
        }
      }
      if (a.done && a.t > a.done + 0.7) {
        me.act = null;
        me.hopV = 1.6;
        happen({ do: 'tree' });
      }
    }
    if (a.do === 'apple') {
      for (const t of [0.35, 0.95, 1.55])
        if (at(t)) {
          shakeT = 0.5;
          sfx.knock();
          sfx.rustle();
        }
      a.push = Math.max(0, Math.sin(Math.max(0, a.t - 0.1) * Math.PI * (1 / 0.6))) * (a.t < 1.9 ? 1 : 0);
      if (at(1.6)) fall = 0;
      if (a.t > 2.9) {
        me.act = null;
        happen({ do: 'apple' });
      }
    }
    if (a.do === 'win') {
      if (at(0.2)) {
        winT = 0;
        me.hopV = 1.8;
        sfx.neigh(1.4);
      }
      a.push = winT > 1.7 && winT < 4.1 ? Math.max(0, Math.sin((winT - 1.7) * Math.PI * (1 / 0.6))) : 0;
      if (a.done) me.act = null;
    }
  };
  const bits = (x, y, k, cols, n = 8) => {
    const p = worldOf(k, x, y);
    S.confetti(p[0], p[1], p[2] + 0.12, cols, n, undefined, 1.1);
  };
  /** where a point of a painting is in the world just now */
  const worldOf = (k, x, y) => {
    const [ox, oz] = ORG(),
      q = pics[k],
      sg = Math.cos(q.th * Math.PI);
    return [ox + q.x + ((x - PW / 2) / UN) * sg, CY + (PH / 2 - y) / UN, oz + HANG + q.z];
  };

  /* ---------------- the apple and the goat ---------------- */
  const HANGS = [196, 138];
  const goatPos = () => {
    if (goatT < 0) return DOWN[goatAt];
    const i = Math.min(DOWN.length - 2, Math.floor(goatT / 0.75)),
      u = Math.min(1, goatT / 0.75 - i),
      [ax, ay] = DOWN[i],
      [bx, by] = DOWN[i + 1],
      e = u * u * (3 - 2 * u);
    return [ax + (bx - ax) * e, ay + (by - ay) * e - Math.sin(u * Math.PI) * 26];
  };
  const stepApple = dt => {
    const t = performance.now() / 1000;
    apple.visible = s.apple !== 'eaten';
    if (s.apple === 'tree') {
      if (apple.parent !== pics.rivier.inner) pics.rivier.inner.add(apple);
      if (fall < 0) {
        put2(apple, HANGS[0], HANGS[1], 0.045);
        apple.rotation.z = Math.sin(t * 24 - 0.8) * Math.min(1, shakeT) * 0.6;
        return;
      }
      const was = fall;
      fall += dt;
      const [wx, wy] = FLOW.rivier[0],
        d = Math.min(1, fall / 0.62);
      put2(apple, HANGS[0] + (wx - HANGS[0]) * d, HANGS[1] + (wy - HANGS[1]) * d * d, 0.045);
      apple.rotation.z = -fall * 5 * (d < 1 ? 1 : 0);
      if (was < 0.62 && fall >= 0.62) {
        sfx.splash();
        bits(wx, wy, 'rivier', ['#cbe9ea', '#f1fbf8', '#8fcad4'], 9);
        flo.k = 'rivier';
        flo.u = 0;
      }
      return;
    }
    if (s.apple === 'eaten') return;
    fall = -1;
    if (flo.k !== s.apple) {
      flo.k = s.apple;
      flo.u = 0;
    }
    const q = pics[flo.k];
    if (apple.parent !== q.inner) q.inner.add(apple);
    // (over the edge into the next one's water, when it has got to the end of its own)
    const e = RULES.nextFloat(s, loose());
    let line = FLOW[flo.k];
    const out = e && e.float && flo.k === 'weide' ? [...line].reverse() : line;
    if (e && e.float && flo.k === 'weide' && !flo.back) {
      flo.back = true;
      flo.u = 1 - flo.u;
    }
    if (!(e && e.float) && flo.back) {
      flo.back = false;
      flo.u = 1 - flo.u;
    }
    line = out;
    flo.u = Math.min(1, flo.u + dt / 2.6);
    const [x, y] = along(line, flo.u);
    put2(apple, x, y + 6 + Math.sin(t * 2.6) * 1.8, 0.045);
    apple.rotation.z = Math.sin(t * 1.9) * 0.16;
    if (e && e.float && flo.u >= 1) {
      flo.back = false;
      happen(e);
      sfx.blub();
      return;
    }
    if (e && e.do === 'eat' && goatT < 0 && eatT < 0 && flo.u > 0.35) {
      goatT = 0;
      think = 0;
      sfx.bleat();
    }
  };
  const stepGoat = dt => {
    odd = Math.max(0, odd - dt);
    if (goatT >= 0) {
      const was = goatT;
      goatT += dt;
      if (Math.floor(was / 0.75) !== Math.floor(goatT / 0.75)) sfx.hop();
      if (goatT >= 0.75 * (DOWN.length - 1)) {
        goatT = -1;
        goatAt = DOWN.length - 1;
        eatT = 0;
      }
    }
    let f = s.fed ? 0 : odd > 0 ? 1 : 0;
    if (eatT >= 0) {
      const was = eatT;
      eatT += dt;
      f = eatT % 0.5 < 0.32 ? 2 : 0;
      for (const t of [0.4, 0.9, 1.4]) if (was < t && eatT >= t) sfx.munch();
      apple.scale.setScalar(Math.max(0.3, 1 - Math.floor(eatT / 0.5) * 0.24));
      if (eatT > 1.7) {
        eatT = -1;
        apple.scale.setScalar(1);
        happen({ do: 'eat' });
        sfx.yum();
      }
    } else if (s.fed) f = odd > 0 ? 1 : (performance.now() / 1000) % 7 < 3 ? 2 : 0;
    if (f !== goatF) {
      goatF = f;
      goat.userData.show(f);
    }
    const [x, y] = goatPos();
    put2(goat, x, y, 0.05);
    goat.rotation.z = odd > 0 && f === 1 ? Math.sin(odd * 9) * 0.03 : 0;
    goat.scale.x = goatT < 0 && !s.fed && eatT < 0 ? -1 : 1;
    // (up on its ledge it looks towards whoever comes up the path)
    think = Math.max(0, think - dt);
    const k = Math.min(1, think * 4, 1);
    thought.visible = think > 0 && !s.fed;
    thought.scale.setScalar(Math.max(0.01, k));
  };

  /* ---------------- the water that has nowhere to go ---------------- */
  const drops = Array.from({ length: 44 }, (_, i) => {
    const m = new THREE.Mesh(
      new THREE.CircleGeometry(0.045 + (i % 3) * 0.018, 7),
      P(['#7cc0d0', '#a9dbe2', '#cdeef0'][i % 3])
    );
    m.visible = false;
    m.userData.live = true;
    root.add(m);
    return { m, t: -1, x: 0, y: 0, z: 0, vx: 0, vy: 0 };
  });
  const puddle = new THREE.Mesh(new THREE.CircleGeometry(0.62, 24), P('#8fcbd8'));
  puddle.rotation.x = -Math.PI / 2;
  puddle.scale.set(1, 0.42, 1);
  puddle.userData.live = true;
  puddle.visible = false;
  root.add(puddle);
  // (while it hangs still the water makes a fall of its own, two strips of paper down the wall)
  const FALLH = CY + (PH / 2 - WATERY - 8) / UN - 0.03,
    falls = [
      ['#7cc0d0', 0.17, 0],
      ['#c6e9ec', 0.06, 0.012]
    ].map(([c, w, z]) => {
      const n = 12,
        side = q =>
          Array.from({ length: n + 1 }, (_, i) => [
            q * w * (0.5 + (i / n) * 0.28 + Math.sin(i * 1.9 + q) * 0.05),
            (-FALLH * i) / n
          ]),
        m = card([...side(-1), ...side(1).reverse()], 0.014, P(c));
      m.userData.live = true;
      m.castShadow = false;
      m.visible = false;
      m.position.z = z;
      root.add(m);
      return m;
    });
  let fallen = 0;
  let pourT = 0,
    gush = 0,
    told = false,
    joint = '',
    pud = 0,
    poured = false,
    dropAt = 0;
  const stepPour = dt => {
    const away = loose(),
      j = RULES.pairs(s, away).find(q => q.l.join() === 'rivier,b' || q.r.join() === 'rivier,b'),
      sg = Math.cos(pics.rivier.th * Math.PI);
    // (hung somewhere new it gushes out for a while and then stops, and next door they look up once: funny, but a finished
    // wall is left in peace. A tap on the river and it comes again)
    const now = away.includes('rivier')
      ? 'hand'
      : s.slots.indexOf('rivier') + ':' + s.flip.rivier + ':' + (j ? j.l[0] + j.r[0] : '');
    if (now !== joint) {
      joint = now;
      gush = 6;
      told = false;
    }
    if (!(now === 'hand')) gush = Math.max(0, gush - dt);
    poured = !(j && j.water) && gush > 0;
    if (poured) {
      pourT -= dt;
      for (; pourT <= 0; pourT += 0.034) {
        const d = drops[dropAt++ % drops.length],
          r = ((dropAt * 53) % 19) / 19,
          ago = -pourT;
        d.t = 0;
        d.vx = Math.sign(sg) * (0.1 + r * 0.2);
        d.vy = 0.1 + r * 0.2 - 5 * ago;
        d.x = pics.rivier.x + (FW / 2) * sg + Math.sign(sg) * 0.02;
        d.y = CY + (PH / 2 - WATERY - 6 + r * 18) / UN - 2.5 * ago * ago;
        d.z = HANG + pics.rivier.z + 0.12 - Math.sin(pics.rivier.th * Math.PI) * (FW / 2);
      }
      // next door they look up at it
      if (j && !told && gush < 4.8) {
        told = true;
        puzzled(j.l[0] === 'rivier' ? j.r[0] : j.l[0]);
      }
    }
    pud += ((poured ? 1 : 0) - pud) * Math.min(1, dt * (poured ? 0.5 : 0.35));
    puddle.visible = pud > 0.03;
    if (poured) puddle.position.set(pics.rivier.x + (FW / 2 + 0.12) * Math.sign(sg), 0.03, WALLZ + 0.3);
    puddle.scale.set(pud, pud * 0.42, 1);
    const hung = poured && !away.includes('rivier');
    fallen = hung ? Math.min(1, fallen + dt * 2.6) : 0;
    falls.forEach((m, i) => {
      m.visible = fallen > 0.05;
      m.position.set(
        pics.rivier.x + (FW / 2 + 0.03) * Math.sign(sg) + (i ? Math.sin(performance.now() / 210) * 0.03 : 0),
        FALLH + 0.03,
        HANG + 0.1 + i * 0.012
      );
      m.scale.set((1 + Math.sin(performance.now() / 160 + i * 2) * 0.07) * Math.min(1, 0.15 + gush / 2.5), fallen, 1);
    });
    for (const d of drops) {
      if (d.t < 0) continue;
      d.t += dt;
      d.vy -= 5 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.m.visible = d.y > 0.05;
      if (d.y <= 0.05) d.t = -1;
      d.m.position.set(d.x, d.y, d.z);
    }
  };

  /* ---------------- the key ---------------- */
  // a torn star of paper by the castle's gate; the key grows out of it, out of the picture into the room
  const reward = keyReward(S, 1);
  const tear = new THREE.Group();
  {
    const star = (r, seed, n = 9) =>
      circlePts(1, seed, n * 2).map(([x, y], i) => {
        const k = i % 2 ? 0.62 : 1;
        return [x * r * k, y * r * k];
      });
    const flap = card(star(0.2, 61), 0.012, P('#fbf3e2'));
    tear.add(flap);
    const dark = card(star(0.13, 62), 0.012, P('#5a4350'));
    dark.position.z = 0.012;
    tear.add(dark);
    tear.traverse(o => {
      o.userData.live = true;
      if (o.isMesh) o.castShadow = false;
    });
    pics[FIXED].inner.add(tear);
    put2(tear, 192, 182, 0.03);
    tear.visible = false;
  }
  const key = keyCard(KEYCOL[1]);
  key.visible = false;
  pics[FIXED].inner.add(key);
  put2(key, 196, 178, 0.1);
  const stepWin = dt => {
    const open = s.won || winT > 0.4;
    gateA += ((open ? 1 : 0) - gateA) * Math.min(1, dt * 3);
    gate.rotation.y = -gateA * 1.9;
    tear.visible = s.won || winT > 1.8;
    if (winT < 0) {
      key.visible = false;
      tear.scale.setScalar(1);
      return;
    }
    const was = winT;
    winT += dt;
    if (was < 0.4 && winT >= 0.4) sfx.squeak();
    for (const t of [1.9, 2.5, 3.1, 3.7]) if (was < t && winT >= t) (t < 3.6 ? sfx.rustle : sfx.pop)();
    const u = Math.max(0, Math.min(1, (winT - 1.8) / 2.1)),
      st = Math.min(1, Math.floor(u * 4 + 0.999) / 4);
    tear.scale.setScalar(0.25 + st * 0.75);
    key.visible = winT > 1.9;
    key.scale.setScalar(0.2 + st * 1.1);
    key.position.z = 0.06 + st * 0.3;
    key.rotation.z = -0.5 + Math.sin(winT * 14) * 0.08 * (1 - u);
    if (was < 3.95 && winT >= 3.95) bits(192, 182, FIXED, ['#fbf3e2', '#f2c65c', '#d77f92'], 14);
    if (winT > 4.7) {
      winT = -1;
      key.visible = false;
      if (me.act) me.act.done = true;
      s = RULES.did(s, { do: 'win' });
      keep();
      const [ox, oz] = ORG(),
        p = worldOf(FIXED, 196, 178);
      if (!had('sleutel-1') && !had('poort-1')) reward.give([p[0] - ox, p[1], p[2] - oz + 0.36]);
    }
  };

  /* ---------------- everything small ---------------- */
  const stepSmall = dt => {
    const t = performance.now() / 1000;
    creak = Math.max(0, creak - dt * 0.9);
    birch.rotation.z = -0.13 - (tip < 1 ? Math.sin(t * 22) * creak * 0.035 : 0) - tip * 1.2;
    // (down, its trunk is the bridge: the unicorn walks in front of it)
    shakeT = Math.max(0, shakeT - dt);
    appleTree.rotation.z = Math.sin(t * 24) * Math.min(1, shakeT) * 0.08;
    owlT = Math.max(0, owlT - dt);
    owl.userData.show(owlT > 1.6 ? 2 : owlT > 0 ? 0 : 1);
    duckT = Math.max(0, duckT - dt);
    duck.userData.show(duckT > 0.2 ? 1 : 0);
    put2(duck, 62 + Math.sin(t * 0.4) * 22, 331 + Math.sin(t * 1.7) * 1.4, 0.03);
    duck.scale.x = Math.cos(t * 0.4) > 0 ? 1 : -1;
    wave = Math.max(0, wave - dt);
    flagA.scale.x = 1 + Math.sin(t * 13) * 0.16 * Math.min(1, wave);
    flagB.scale.x = 1 + Math.sin(t * 13 + 1) * 0.16 * Math.min(1, wave);
    flagA.rotation.z = Math.sin(t * 9) * 0.1 * Math.min(1, wave);
    flagB.rotation.z = Math.sin(t * 9 + 1) * 0.1 * Math.min(1, wave);
    for (const q of slips) {
      q.u = (q.u + dt * (q.fall ? 0.7 : 0.22)) % 1;
      const line = q.fall ? FALL : RUN,
        [x, y] = along(line, q.u),
        [x2, y2] = along(line, q.u + 0.02);
      put2(q.m, x + q.dx * (q.fall ? 1 : 0.6 + q.u), y + (q.fall ? 0 : q.dx * 0.5), 0.012);
      q.m.rotation.z = q.fall ? 0 : -Math.atan2(y2 - y, x2 - x);
      q.m.scale.setScalar(Math.max(0.01, Math.sin(q.u * Math.PI)));
    }
    /* stuck for a good while: something stirs, once, and is still again */
    idle += dt;
    if (idle > 34 && hint < 0 && !me.act && !s.won) hint = 0;
    if (hint >= 0) {
      const was = hint;
      hint += dt;
      if (was === 0) {
        if (!s.tree) {
          creak = 1.6;
          sfx.squeak();
        } else if (s.apple === 'tree') {
          shakeT = 0.9;
          sfx.rustle();
        } else if (!s.fed) {
          odd = 1.6;
          think = 2.6;
          sfx.sniff();
        } else {
          wave = 2.4;
          sfx.flutter();
        }
      }
      if (hint > 3) {
        hint = -1;
        idle = 4;
      }
    }
  };
  const stepFrames = dt => {
    const r = row();
    for (const k of KINDS) {
      const q = pics[k],
        mine = held && held.k === k;
      const to = mine && held.moved && !held.knob ? held.to : slotX(r.indexOf(k));
      const d = to - q.x,
        go = mine ? 1 : Math.min(1, dt * 11);
      q.vx = d * go;
      q.x += Math.abs(d) < 0.004 ? d : d * go;
      const up = mine && held.moved && !held.knob ? 1 : Math.abs(d) > 0.3 && !mine && !held ? 0.6 : 0;
      q.lift += (up - q.lift) * Math.min(1, dt * 14);
      if (!(mine && held.knob)) {
        const dt2 = q.turns - q.th;
        q.th +=
          Math.abs(dt2) < 0.004
            ? dt2
            : Math.sign(dt2) * Math.min(Math.abs(dt2), dt * (0.5 + 2.6 * Math.min(1, Math.abs(dt2) * 1.6)));
      }
      const th = q.th + (mine && held.knob ? held.turn : 0),
        a = th * Math.PI;
      q.swing *= Math.max(0, 1 - dt * 3);
      q.z = q.lift * 0.34 + Math.abs(Math.sin(a)) * (FW / 2 + 0.06);
      q.outer.position.set(q.x, CY + q.lift * 0.03, HANG + q.z);
      q.outer.rotation.z =
        Math.sin(performance.now() / 85) * q.swing * 0.5 - Math.max(-0.05, Math.min(0.05, q.vx * 0.25)) * q.lift;
      q.spin.rotation.y = a;
      q.inner.scale.z = Math.cos(a) < 0 ? -1 : 1;
      // (off the wall it throws a whole shadow, not only its frame's; against the wall it would throw it on itself, in stripes)
      q.pic.castShadow = q.z > 0.06;
      q.pic.receiveShadow = !q.pic.castShadow;
    }
    pics[FIXED].outer.position.set(pics[FIXED].x, CY, HANG);
    pics[FIXED].swing = 0;
  };
  const showMe = dt => {
    const q = pics[me.k];
    if (walker.parent !== q.inner) q.inner.add(walker);
    let y = pathY(me.k, me.x);
    const push = (me.act && me.act.push) || 0;
    me.y = y;
    const moving = !me.act && !me.still && me.wait <= 0;
    walker.userData.show(moving ? 1 + (Math.floor(me.gone / 5) % 12) : 0);
    const lean = Math.sin(me.shake * 12) * 0.07 * Math.min(1, me.shake) - push * 0.16 * me.dir;
    put2(walker, me.x + push * 9 * me.dir, y - me.hop * 60, 0.085);
    walker.rotation.z = lean;
    walker.scale.x = me.dir;
  };

  // (built asleep: the paintings hang as they first do, whatever the save says; `wake` puts them as she left them)
  lay();
  const carried = carriedKey(S, NAME);
  let parked = false;
  const screen = (k, dy) => {
    const [ox, oz] = ORG();
    return S.onScreen(ox + pics[k].x, CY + dy, oz + HANG + pics[k].z).map(Math.round);
  };
  return {
    start: [0, D / 2 - 0.82],
    uni: [-2.2, D / 2 - 0.8],
    shadow: { follow: 20 },
    step({ dt }) {
      if (here() && uni) {
        parked = true;
        uni.away = true;
        uni.busy = true;
      } else if (parked && uni) {
        parked = false;
        uni.away = false;
        uni.busy = false;
        asleep = true;
      }
      light.intensity += (2.2 - light.intensity) * Math.min(1, dt * 3);
      if (!here()) return;
      if (asleep || (S.gear.cycle || 0) !== cycle) wake();
      dt = Math.min(dt, 0.1);
      stepFrames(dt);
      stepMe(dt);
      stepApple(dt);
      stepGoat(dt);
      stepPour(dt);
      stepSmall(dt);
      stepWin(dt);
      showMe(dt);
      reward.step(dt);
      carried.step(reward.busy());
    },
    toys: {
      puzzel1: {
        state: () => ({
          ...RULES.copy(s),
          me: { k: me.k, x: Math.round(me.x), acts: me.act ? me.act.do : null },
          loose: loose(),
          pours: poured,
          key: had('sleutel-1'),
          reward: reward.busy(),
          hint: hint >= 0,
          at2: Object.fromEntries([...KINDS, FIXED].map(k => [k, screen(k, 0)])),
          knobs: Object.fromEntries(KINDS.map(k => [k, screen(k, FH / 2 + 0.17)]))
        }),
        // (for tests: as if nothing was touched for so long; everything put in a given arrangement)
        wait: secs => (idle = secs),
        put: q => {
          s = { ...RULES.fresh(), ...q };
          lay();
        }
      }
    },
    shots: [
      {
        // (wide and low enough that the room's front edge and its mat, the way out, are in the picture)
        ...roomShot(NAME, 13.5, 12.2),
        az: WALLZ,
        fx: 0,
        fy: 0,
        fz: 0,
        rise: 0.25,
        riseTall: 0.25,
        ly: 0.98,
        dof: 0.3,
        range: 3
      }
    ],
    spots: { schilderijen: [0, CY, HANG], kasteel: [slotX(4), CY, HANG] },
    places: { start: [0, D / 2 - 0.82], middle: [0, 0.6] }
  };
}

export default { name: NAME, build };
