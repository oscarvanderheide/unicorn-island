// Things that stand on more than one set, built from the kit. Each takes the set's toolbox S and where to stand.
import { bubbleOver, THOUGHTS } from './bubble.js';
import {
  THREE,
  lerp,
  paper,
  sheetOf,
  slab,
  card,
  blob,
  facet,
  circlePts,
  edgeMat,
  grassMap,
  grassBump,
  sandMap,
  sandBump
} from './kit.js';
import { cardField, standCard } from './cardfield.js';
import { BLOOMS, bloomVariant } from './bloomcards.js';
import { THINGS } from './things.js';
import { appleStack } from './applestack.js';
import { PEOPLE3 } from './people3.js';
import { VEG } from './veg.js';
import { drawWearIcon, kidPoints } from './kids.js';
import { E, U, C as CL, S as S2, piece, ink, cutout } from './cut.js';

/** the printed papers the ground is cut from */
export const GROUND = {
  sand: paper('#ecd3a0', { map: sandMap, bump: sandBump }),
  grass: paper('#a3bf76', { map: grassMap, bump: grassBump }),
  high: paper('#bccb84', { map: grassMap, bump: grassBump }),
  wood: paper('#8fb06c', { map: grassMap, bump: grassBump }),
  dark: paper('#8f8a80')
};
const SOIL = paper('#8a6446');
const TUFT = [
  [-0.16, 0],
  [-0.12, 0.2],
  [-0.06, 0.05],
  [0, 0.26],
  [0.05, 0.05],
  [0.12, 0.22],
  [0.16, 0]
];
const rnd = seed => {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
};
/** The flower she has picked. One at a time (Oscar: not a bunch), and it is the very flower she picked: the same kind, the
 *  same colour. She holds it by its stem in her hand (inFist). Whoever she taps next is given it. A tap on herself, a second
 *  flower or something else to carry sends it off: up into the air, rocking slowly down, and into the ground where it
 *  lands, to be picked again (Oscar, 2026-12-21: not into her hair, she has enough to wear already). One of these per set */
export function bouquet(S) {
  const { girl, sfx } = S,
    origin = S.at([0, 0]);
  let hand = null,
    picks = 0,
    gifts = 0;
  const loose = [], // flowers in the air or planted: { o, g, mode, t, from, to }
    MOST = 24;
  const make = (o, big) => {
    // (a paper card from a card field, cardfield.js: not glued, its cut-out has its own shadow)
    const b = o.card(big);
    b.userData.live = true;
    S.root.add(b);
    return b;
  };
  /* The flower in her fist (Oscar, 2026-12-22: "holding picked up flowers is looking fucked up in most cases"): it hung in
     the air before her hands, held halfway up, so a long stem dragged at her feet. Now it is glued onto her own card as
     what she wears is (gifts.js), so it goes along with every step, bob and turn. Her hand closes round the lower part of
     the stem: over the stem lies a round bit of her own drawing, just her hand, in whatever skin she has */
  const GRIP = 0.3, // (how far up the flower she has it;
    TUFTED = 0.08, // a low broad plant without a stem to speak of, the alpine ones: at its very foot)
    LEAN = { side: 0.5, front: 0.7 }, // (leaning off from her face)
    PALM = 7.5; // (her hand, in the units of her drawing)
  const fist = new THREE.Mesh(new THREE.CircleGeometry(1, 20), girl.mesh.material);
  fist.visible = false;
  girl.mesh.add(fist);
  const inFist = b => {
    // (from behind, her back hides it)
    b.visible = fist.visible = girl.view !== 'back';
    if (!b.visible) return;
    // (the pose she is drawn in: a new one shows at the next stop-motion tick)
    const { view, frame, w, h, W, H } = girl,
      pose = girl.drawnPose || (frame ? 'walk' : 'stand'),
      [px, py] = kidPoints(girl.kid, view, pose, frame).hand,
      x = (px / w - 0.5) * W,
      y = (1 - py / h) * H,
      a = LEAN[view] || 0,
      up = b.userData.h * (b.userData.w > b.userData.h * 0.9 ? TUFTED : GRIP);
    b.rotation.set(0, 0, -a);
    b.position.set(x - Math.sin(a) * up, y - Math.cos(a) * up, 0.012);
    fist.material = girl.mesh.material;
    fist.position.set(x, y, 0.018);
    fist.scale.set((PALM / w) * W, (PALM / h) * H, 1);
    const P = fist.geometry.attributes.position,
      uv = fist.geometry.attributes.uv;
    for (let i = 0; i < P.count; i++) uv.setXY(i, (px + P.getX(i) * PALM) / w, 1 - (py - P.getY(i) * PALM) / h);
    uv.needsUpdate = true;
  };
  const drop = b => {
    if (!b) return;
    // (out of sight as well: a tap may still be listening for it, and what is hidden takes none)
    b.visible = false;
    b.removeFromParent();
    b.traverse(q => {
      if (q.geometry) q.geometry.dispose();
    });
  };
  /** where it will come down: well beside her, on open ground (the world's measure). Not within her reach: standing there,
   *  as tall as in her hand, it looked like a flower she held without touching it (Oscar's picture, 2026-12-22) */
  const landing = () => {
    for (const [dx, dz] of [
      [1.6, 0.35],
      [-1.6, 0.35],
      [1.5, -0.6],
      [-1.5, -0.6],
      [1.2, 0.9],
      [-1.2, 0.9],
      [0, 1.2],
      [0.9, 0.35],
      [-0.9, 0.35]
    ]) {
      const x = girl.x + dx * (girl.face || 1) + (Math.random() - 0.5) * 0.25,
        z = girl.z + dz + (Math.random() - 0.5) * 0.2;
      if (S.room(x, z)) return [x, S.heightAt(x, z), z];
    }
    return [girl.x, girl.y || 0, girl.z + 0.25];
  };
  const toss = o => {
    const g = make(o, 1.15),
      h = S.hand(),
      [x, y, z] = landing();
    const it = {
      o,
      g,
      mode: 'up',
      t: 0,
      from: [h.x, h.y - 0.2, h.z],
      to: [x, y, z],
      spin: Math.random() < 0.5 ? -1 : 1
    };
    loose.push(it);
    g.userData.tapWhenVisible = true;
    g.position.set(h.x - origin[0], h.y - 0.2, h.z - origin[1]);
    sfx.swish(2);
    while (loose.length > MOST) drop(loose.shift().g);
  };
  const UP = 0.55, // seconds to the top,
    DOWN = 2.6, // rocking down,
    IN = 0.45, // and into the ground
    HIGH = 1.5,
    SUNK = 0.1;
  const fly = (it, dt) => {
    if (it.mode === 'planted') return;
    it.t += dt;
    const [ax, ay, az] = it.from,
      [bx, by, bz] = it.to,
      top = Math.max(ay, by) + HIGH,
      g = it.g;
    let x = bx,
      y = by,
      z = bz,
      tilt = 0;
    if (it.mode === 'up') {
      const u = Math.min(1, it.t / UP),
        e = 1 - (1 - u) * (1 - u);
      x = ax + (bx - ax) * 0.3 * u;
      z = az + (bz - az) * 0.3 * u;
      y = ay + (top - ay) * e;
      tilt = it.spin * u * Math.PI * 2;
      if (u === 1) [it.mode, it.t] = ['down', 0];
    } else if (it.mode === 'down') {
      // (slow as a leaf: swaying from side to side, leaning into each swing)
      const u = Math.min(1, it.t / DOWN),
        sway = Math.sin(u * Math.PI * 4) * (1 - u);
      x = ax + (bx - ax) * (0.3 + 0.7 * u) + sway * 0.35;
      z = az + (bz - az) * (0.3 + 0.7 * u);
      y = by + (top - by) * (1 - u);
      tilt = -sway * 0.7;
      if (u === 1) {
        [it.mode, it.t] = ['in', 0];
        sfx.rustle();
        S.confetti(bx, by + 0.1, bz, ['#9fc27a', '#c7b08a', '#f6efe2'], 6, undefined, 1);
      }
    } else {
      const u = Math.min(1, it.t / IN);
      y = by - SUNK * u;
      tilt = Math.sin(u * Math.PI * 3) * 0.2 * (1 - u);
      if (u === 1) {
        it.mode = 'planted';
        // (a little heap of earth round its foot, so it stands in the ground and is not cut off at it)
        const heap = new THREE.Mesh(new THREE.CircleGeometry(0.1, 14, 0, Math.PI), SOIL);
        heap.scale.y = 0.55;
        heap.position.set(0, SUNK - 0.01, 0.015);
        g.add(heap);
        S.tap(g, () => {
          if (!g.visible || S.playing()) return;
          S.walkBeside(
            bx,
            bz,
            () => {
              const i = loose.indexOf(it);
              if (i < 0) return;
              loose.splice(i, 1);
              drop(g);
              me_.add(bx, by, bz, it.o);
            },
            0.42,
            0.45
          );
        });
      }
    }
    g.position.set(x - origin[0], y, z - origin[1]);
    g.rotation.z = tilt;
  };
  const me = {};
  S.offer(
    who => {
      if (!hand) return false;
      // (which flower it was, for whoever keeps it: grandma puts it in her hair, gifts.js)
      S.shared.gave = { kind: hand.o.kind, v: hand.o.v || 0 };
      drop(hand.g);
      fist.visible = false;
      hand = null;
      S.hands.free(me);
      gifts++;
      who.hopV = 2.8;
      sfx.chime();
      S.confetti(who.x, (who.y || 0) + 0.8, who.z, ['#f4a6c4', '#f8dde4', '#e98f8f', '#f2c65c'], 14, undefined, 2.4);
      girl.poseName = null;
      return 'bloem';
    },
    () => (hand ? 'bloem' : null)
  );
  const letGo = () => {
    if (!hand) return;
    toss(hand.o);
    drop(hand.g);
    fist.visible = false;
    hand = null;
    girl.poseName = null;
  };
  const me_ = {
    /** (who holds it, for S.hands) */
    me,
    /** the flower in her hand, or null */
    holds: () => hand && hand.o,
    /** the flower out of her hand and into something else's keeping (planted, on the counter): { kind, v, card } or null */
    takeOut() {
      if (!hand) return null;
      const o = hand.o;
      drop(hand.g);
      fist.visible = false;
      hand = null;
      S.hands.free(me);
      girl.poseName = null;
      return o;
    },
    /** she picks the flower `o` ({ kind, seed, big, col }) that stood at x, y, z */
    add(x, y, z, o) {
      if (S.hands.busy(me))
        toss(o); // her hands are full (the can, the kite): the flower flies off and plants itself
      else {
        letGo();
        hand = { o, g: make(o, 1.15) };
        girl.mesh.add(hand.g);
        inFist(hand.g);
        S.hands.take(me, letGo);
      }
      picks++;
      sfx.hop();
      S.confetti(x, y + 0.45, z, ['#f4a6c4', '#f2c65c', '#f2efe6'], 6, undefined, 1.6);
    },
    state: () => ({
      held: hand ? 1 : 0,
      kind: hand ? hand.o.kind : null,
      loose: loose.map(it => it.mode),
      picks,
      gifts
    }),
    step({ dt }) {
      for (const it of loose) fly(it, dt);
      if (hand) {
        hand.g.visible = !S.playing();
        fist.visible = false;
        if (hand.g.visible) {
          girl.poseName = 'hold';
          inFist(hand.g);
        }
      }
    }
  };
  return me_;
}
/** the top of the flat card (a slab) lying at a spot of the set as built so far, in the set's measure, or null: so a tuft
 *  stands on a patch and not half over its edge, hanging in the air (Oscar) */
export function groundTops(S) {
  S.root.updateMatrixWorld(true);
  const ms = [],
    b = new THREE.Box3();
  S.root.traverse(o => {
    if (o.isMesh && o.userData.slab !== undefined) {
      b.setFromObject(o);
      ms.push([o, b.min.x, b.min.z, b.max.x, b.max.z]);
    }
  });
  const rc = new THREE.Raycaster(),
    d = new THREE.Vector3(0, -1, 0),
    v = new THREE.Vector3(),
    p = S.root.position;
  return (x, z, y) => {
    const wx = x + p.x,
      wz = z + p.z,
      near = ms.filter(q => wx >= q[1] && wx <= q[3] && wz >= q[2] && wz <= q[4]).map(q => q[0]);
    if (!near.length) return null;
    rc.set(v.set(wx, y + p.y + 1, wz), d);
    rc.far = 1.6;
    let top = null;
    for (const h of rc.intersectObjects(near, false))
      if (h.face && h.face.normal.y > 0.9 && (top === null || h.point.y - p.y > top)) top = h.point.y - p.y;
    return top;
  };
}
/** does a thing `w` wide either side of (x, z) stand on one level? Gives that level, or null where it would hang over an edge */
export function levelUnder(tops, x, z, y, w) {
  const c = tops(x, z, y);
  if (c === null) return y;
  for (const [dx, dz] of [
    [-w, 0],
    [w, 0],
    [0, -w * 0.5],
    [0, w * 0.5]
  ]) {
    const q = tops(x + dx, z + dz, y);
    if (q === null || Math.abs(q - c) > 0.006) return null;
  }
  return c;
}
/** what grows in grass: tufts of two greens and, now and then, a paper flower. `pick(R)` gives a spot [x, y, z] or null (the
 *  set knows where grass is and what lies on it); `n` things, `flowers` of every ten are flowers. The tufts are glued with
 *  the rest of the set. The flowers are one piece of their own, and each can be picked (given a `bunch`, see bouquet): a tap
 *  on one, she walks over, it is in her hand, and it grows back after a while. Gives back step() */
export function meadow(S, n, pick, seed, flowers = 2.5, greens = ['#86a466', '#9bb877', '#7f9d5e'], bunch = null) {
  const R = rnd(seed),
    tuft = card(TUFT, 0.02, paper(greens[0])).geometry,
    tops = groundTops(S);
  let field = null;
  for (let k = 0, tries = 0; k < n && tries < n * 40; tries++) {
    const at = pick(R);
    if (!at) continue;
    k++;
    const [x, y, z, want] = at; // (`want`: the set says what grows here; without it, chance does)
    if (want ? !!want.tuft : R() * 10 >= flowers) {
      const g = paper(greens[Math.floor(R() * greens.length)]),
        t = new THREE.Mesh(tuft, [g, g]);
      t.castShadow = t.receiveShadow = true;
      t.rotation.y = R() * 0.6 - 0.3;
      t.scale.setScalar(0.8 + R() * 0.7);
      const ty = levelUnder(tops, x, z, y, 0.17 * t.scale.x);
      if (ty !== null) {
        t.position.set(x, ty, z);
        S.root.add(t);
      } // (not half over the edge of a patch)
      if (R() < 0.5) {
        const t2 = new THREE.Mesh(tuft, [g, g]);
        t2.castShadow = true;
        t2.position.set(x + 0.16 + R() * 0.1, y, z + R() * 0.12 - 0.06);
        t2.rotation.y = R() * 0.8 - 0.4;
        t2.scale.setScalar(0.6 + R() * 0.4);
        const y2 = levelUnder(tops, t2.position.x, t2.position.z, y, 0.17 * t2.scale.x);
        if (y2 !== null) {
          t2.position.y = y2;
          S.root.add(t2);
        }
      } // tufts grow in twos and threes
    } else {
      // a paper flower: a card in the island's field of flowers (bloomcards.js). The same random numbers are drawn as when
      // they were folded flowers, so every tuft stays where it was
      const kind = (want && want.kind) || ['daisy', 'daisy', 'tulip', 'rose', 'spike'][Math.floor(R() * 5)],
        seed = Math.floor(R() * 1e9) + 1;
      R();
      (field = field || cardField(S, BLOOMS, bunch)).add(kind, x, y, z, {
        v: bloomVariant(kind, (want && want.col) || null, rnd(seed)),
        scale: (want && want.big) || 1.05
      });
    }
  }
  if (!field) return { step() {}, state: () => ({ flowers: 0 }) };
  field.build();
  return field;
}
const m3 = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};
const disc = (r, col, n = 14) => {
  const pts = [];
  for (let i = 0; i < n; i++) pts.push([Math.cos((i / n) * 6.283) * r, Math.sin((i / n) * 6.283) * r]);
  return card(pts, 0.02, paper(col));
};
// a pebble cut from card: a flat chip with a cut edge (three outlines, cut once and used again everywhere), `r` across and
// `h` thick, lying on y. Pebbles round a pond, round a flower bed
const CHIPS = [0, 1, 2].map(i => slab(blob(0, 0, 1, 0.78, 911 + i, 9, 0.16), 1, 1, null, null).geometry);
export function pebble(parent, x, y, z, r, h, rot, i, cols) {
  const m = new THREE.Mesh(CHIPS[i % 3], [paper(cols[i % cols.length]), paper(cols[(i + 1) % cols.length])]);
  m.scale.set(r, h, r);
  m.position.set(x, y, z);
  m.rotation.y = rot;
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
}
/** A flower garden laid out as somebody would plant it: a bed with an edge of white pebbles, tall sunflowers standing along
 *  the back, a row of tulips in two colours taking turns through the middle with a stalk of bells at each end, and small
 *  daisies along the front. Flowers only: no bare soil, no grass tufts. The tulips can be picked (into the set's bunch) and
 *  grow back. `w`, `d`: how wide and deep the bed is; `tints`: the tulips' two colours */
export function flowerBed(S, cx, y, cz, seed, bunch, w = 3.6, d = 2.0, tints = ['#e98f8f', '#f2c65c'], shared = null) {
  // (the flowers are cards in a field of paper flowers, bloomcards.js; two beds can share one field, `shared`, which the set
  // then builds and steps itself)
  const R = rnd(seed),
    field = shared || cardField(S, BLOOMS, bunch),
    bed = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * 6.283;
    bed.push([cx + ((Math.cos(a) * w) / 2) * (1 + 0.05 * Math.cos(2 * a)), cz + (Math.sin(a) * d) / 2]);
  }
  S.root.add(slab(bed, y + 0.012, 0.012, paper('#c6d795', { map: grassMap, bump: grassBump }), paper('#a9bf7c')));
  // an edge of white pebbles: flat chips of card
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * 6.283;
    pebble(S.root, cx + Math.cos(a) * (w / 2 + 0.06), y, cz + Math.sin(a) * (d / 2 + 0.06), 0.09, 0.05, i * 1.7, i, [
      '#f4ecdc',
      '#e6dccb'
    ]);
  }
  const plant = (kind, x, z, big, col) =>
    field.add(kind, x, y + 0.012, z, { v: bloomVariant(kind, col, R), scale: big * (0.92 + R() * 0.16), pick: false });
  // Posies, not rows (Oscar, 2026-11-27: "groups with different combinations of flowers"): five groups in the bed, three at the
  // back and two in front, each a few tall flowers of one kind in the middle with a ring of small ones of another kind round
  // them. The two beds beside her house are planted differently (`tints` says which). The tulips, in the two front posies, can be picked.
  const A = tints[0] === '#e98f8f',
    sx = w / 3.6,
    sz = d / 2.0,
    tulips = [];
  const ring = (gx, gz, kind, col, m, r = 0.31, big = 0.82) => {
    for (let i = 0; i < m; i++) {
      const a = (i / m) * 6.283 + gx;
      plant(kind, cx + gx + Math.cos(a) * r, cz + gz + Math.sin(a) * r * 0.72, big, col);
    }
  };
  const middle = (gx, gz, kind, col, pts, big = 1.25) =>
    pts.forEach(([dx, dz]) => plant(kind, cx + gx + dx, cz + gz + dz, big, col));
  const TRIO = [
      [0, -0.1],
      [-0.13, 0.07],
      [0.13, 0.07]
    ],
    PAIR = [
      [-0.14, 0],
      [0.14, 0]
    ],
    ONE = [[0, 0]];
  const back = A
    ? [
        ['sun', null, ONE, 'daisy', '#f2efe6'],
        ['sun', null, PAIR, 'spike', '#bba6ea'],
        ['rose', null, TRIO, 'daisy', '#f4a6c4']
      ]
    : [
        ['rose', null, TRIO, 'daisy', '#f2c65c'],
        ['spike', '#9ed9cf', TRIO, 'daisy', '#f2efe6'],
        ['sun', null, ONE, 'spike', '#f4a6c4']
      ];
  back.forEach(([kind, col, pts, rk, rc], k) => {
    const gx = (k - 1) * 1.08 * sx,
      gz = (-0.48 - (k === 1 ? 0.08 : 0)) * sz;
    ring(gx, gz, rk, rc, rk === 'spike' ? 4 : 5);
    middle(gx, gz, kind, col, pts, kind === 'sun' ? 1.25 : 1.15);
  });
  [
    [-0.58, tints[0], A ? '#f2c65c' : '#f2efe6'],
    [0.58, tints[1], A ? '#f2efe6' : '#b9a3e0']
  ].forEach(([gx0, tcol, rc], g) => {
    const gx = gx0 * sx,
      gz = 0.42 * sz;
    ring(gx, gz, 'daisy', rc, 5, 0.3, 0.78);
    TRIO.forEach(([dx, dz], i) => {
      const x = cx + gx + dx * 1.15,
        z = cz + gz + dz,
        c = field.add('tulip', x, y + 0.012, z, { v: bloomVariant('tulip', tcol, R), scale: 1.35 });
      tulips.push({ c, at: S.at([x, z]) });
    });
  });
  if (!shared) field.build();
  return {
    state: () => ({ tulips: tulips.map(o => ({ at: o.at, there: !o.c.gone })) }),
    step(e) {
      if (!shared) field.step(e);
    }
  };
}
/** The fountain: a round basin of pale stone, a pillar, a bowl on top, and water that leaps in paper drops (three cut-outs of
 *  drops shown one after the other, as in stop motion). A tap: a big splash */
export function fountain(S, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const add = (m, px, py, pz) => {
    m.position.set(px, py, pz);
    g.add(m);
    return m;
  };
  // folded card: a basin of six panels, a six-sided pillar and bowl, the water a round sheet lying in each
  add(m3(facet(new THREE.CylinderGeometry(0.76, 0.82, 0.36, 6)), '#c9c3d4'), 0, 0.18, 0);
  g.add(slab(circlePts(0.6, 31, 24), 0.375, 0.02, paper('#7fbcc0'), paper('#6aa9ae')));
  add(m3(facet(new THREE.CylinderGeometry(0.1, 0.14, 0.7, 6)), '#bdb6c9'), 0, 0.7, 0);
  add(m3(facet(new THREE.CylinderGeometry(0.36, 0.17, 0.14, 6)), '#c9c3d4'), 0, 1.08, 0);
  g.add(slab(circlePts(0.27, 32, 18), 1.16, 0.02, paper('#8fd0e0'), paper('#7fbcc0')));
  const dropG = new THREE.CircleGeometry(0.038, 8),
    phases = [0, 1, 2].map(ph => {
      const pg = new THREE.Group();
      pg.userData.live = true;
      pg.visible = ph === 0;
      g.add(pg);
      for (let a = 0; a < 7; a++)
        for (let j = 0; j < 3; j++) {
          const u = (j + ph / 3) / 3 + 0.04,
            ang = (a / 7) * 6.283 + 0.3,
            r = 0.3 + 0.36 * u,
            d = new THREE.Mesh(dropG, paper(j % 2 ? '#f6efe2' : '#8fd0e0', { side: THREE.DoubleSide }));
          d.position.set(Math.cos(ang) * r, 1.18 + 1.15 * u - 1.95 * u * u, Math.sin(ang) * r);
          d.scale.set(0.8 + u * 0.5, 1.2 + u * 0.5, 1);
          d.castShadow = true;
          pg.add(d);
        }
      S.glue(pg);
      return pg;
    });
  S.solid({ x, z, r: 0.78 });
  const [wx, wz] = S.at([x, z]);
  let splashes = 0;
  const api = {
    tapped: null,
    state: () => ({ splashes }),
    step({ tick, stepped }) {
      if (stepped) {
        const on = Math.floor(tick / 2) % 3;
        phases.forEach((p, i) => {
          p.visible = i === on;
        });
      }
    }
  };
  S.tap(g, hit => {
    splashes++;
    S.sfx.splash();
    S.confetti(wx, y + 1.2, wz, ['#8fd0e0', '#f6efe2', '#7fbcc0'], 18, undefined, 3);
    // (with where the finger touched it, when a finger did: the side of the rim)
    if (api.tapped) api.tapped(hit && hit.point ? [hit.point.x - wx, hit.point.z - wz] : null);
  });
  return api;
}
/** a bench of painted wood. A tap: she walks round to the front, hops on and sits; any push on the stick, or a touch, and she is up */
export function bench(S, x, y, z, seat = 0, yaw = 0) {
  // (`seat`: where on it she sits, off the middle: somebody may have the other half; `yaw`: turned, its front towards
  // (sin yaw, cos yaw), as a house's front: grandma's, along her wall)
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  S.root.add(g);
  const add = (w, h, d, col, px, py, pz, rx = 0) => {
    const m = m3(new THREE.BoxGeometry(w, h, d), col);
    m.position.set(px, py, pz);
    m.rotation.x = rx;
    g.add(m);
    return m;
  };
  for (const k of [-1, 0, 1]) add(1.1, 0.04, 0.12, '#d9a066', 0, 0.4, k * 0.13); // the seat's slats
  for (const k of [0, 1]) add(1.1, 0.11, 0.035, '#d9a066', 0, 0.62 + k * 0.16, -0.24, -0.12); // the back
  for (const s of [-1, 1]) {
    add(0.06, 0.4, 0.06, '#5f9fae', s * 0.46, 0.2, 0.16);
    add(0.06, 0.86, 0.06, '#5f9fae', s * 0.46, 0.43, -0.22);
    add(0.06, 0.05, 0.46, '#5f9fae', s * 0.46, 0.52, -0.03);
  }
  return seatOn(S, g, x, y, z, seat, yaw);
}
export function seatOn(S, g, x, y, z, seat = 0, yaw = 0) {
  S.wall(x, z - 0.06, 0.62, 0.3);
  const { girl, sfx } = S,
    [wx0, wz0] = S.at([x, z]),
    // (the middle, moved so that where she sits below, wx + seat, wz + 0.1, turns with the bench: `seat` along it, a
    // hand's width forward)
    wx = wx0 + seat * Math.cos(yaw) + 0.1 * Math.sin(yaw) - seat,
    wz = wz0 - seat * Math.sin(yaw) + 0.1 * Math.cos(yaw) - 0.1;
  let mode = null,
    t = 0,
    sits = 0;
  S.perch('bench:' + x + ':' + z, wx + seat, y + 0.43, wz + 0.1, { available: () => !mode });
  const toy = {
    rest: true,
    look: [wx, wz + 0.6],
    step(dt, inp) {
      t += dt;
      if (mode === 'on') {
        const k = Math.min(1, t / 0.3);
        girl.x = wx + seat;
        girl.z = wz + 0.1 + (1 - k) * 0.7;
        girl.lift = 0.44 * k + Math.sin(k * Math.PI) * 0.3;
        girl.poseName = k > 0.5 ? 'sit' : null;
        girl.view = 'side';
        girl.face = 1;
        if (k >= 1) {
          mode = 'sit';
          sits++;
          sfx.hop();
        }
        return;
      }
      if (mode === 'sit') {
        girl.lift = 0.44;
        girl.poseName = 'sit';
        if (inp.act || inp.x) {
          mode = 'off';
          t = 0;
        }
        return;
      }
      const k = Math.min(1, t / 0.28);
      girl.z = wz + 0.1 + k * 0.75;
      girl.lift = 0.44 * (1 - k) + Math.sin(k * Math.PI) * 0.22;
      girl.poseName = null;
      if (k >= 1) {
        girl.lift = 0;
        mode = null;
        S.stopPlay();
      }
    }
  };
  const sit = () => {
    if (S.playing()) return;
    mode = 'on';
    t = 0;
    S.play(toy);
  };
  const sitDown = () => {
    if (S.playing()) return;
    S.walkThen(wx + seat, wz + 0.8, sit, g ? 1.1 : 0.24);
  };
  if (g) S.tap(g, sitDown);
  let bump = 0;
  return {
    toy,
    sitDown,
    state: () => ({ mode, sits }),
    /** walking into the bench from the front sits her down as well: one rule for the finger and the stick */
    step({ dt }) {
      const p = S.pushing(),
        at = !S.playing() && Math.abs(girl.x - wx) < 0.6 && girl.z > wz && girl.z - wz < 0.75 && p[1] < -0.6;
      bump = at ? bump + dt : 0;
      if (bump > 0.22) {
        bump = 0;
        sit();
      }
    }
  };
}
/** a lantern: a post with a paper lamp on it. A tap lights it, a tap puts it out. Lit, it glows, and near her it gives real light */
const lanternMats = [];
export function lantern(S, x, y, z, n) {
  const mat =
    lanternMats[n] ||
    (lanternMats[n] = new THREE.MeshStandardMaterial({
      color: '#f6efe2',
      emissive: '#ffcf86',
      emissiveIntensity: 0,
      roughness: 0.9,
      side: THREE.DoubleSide
    }));
  mat.emissiveIntensity = 0;
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  // folded card: a square post, a paper lamp that glows, a little four-sided roof, a square foot under the lamp. The lamp
  // is narrow at the bottom and wide at the top, an old street lantern (Oscar: "nicer when they are a bit thinner at the
  // bottom and wider at the top")
  const post = m3(new THREE.BoxGeometry(0.07, 1.25, 0.07), '#4b4450');
  post.position.y = 0.625;
  g.add(post);
  const LO = 0.07, // half its width at the bottom
    HI = 0.13, // and at the top
    LH = 0.28, // its height
    LY = 1.41; // its middle
  const lamp = new THREE.Mesh(facet(new THREE.CylinderGeometry(HI * Math.SQRT2, LO * Math.SQRT2, LH, 4)), mat);
  lamp.rotation.y = Math.PI / 4;
  lamp.position.y = LY;
  g.add(lamp);
  // a dark rib up each corner, leaning out with the lamp's side
  const lean = Math.atan2((HI - LO) * Math.SQRT2, LH);
  for (const [sx, sz] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1]
  ]) {
    const rib = m3(new THREE.BoxGeometry(0.026, LH / Math.cos(lean) + 0.01, 0.026), '#4b4450');
    const mid = ((LO + HI) / 2) * 1.02;
    rib.position.set(sx * mid, LY, sz * mid);
    rib.rotation.order = 'YXZ';
    rib.rotation.y = Math.atan2(sx, sz);
    rib.rotation.x = lean;
    g.add(rib);
  }
  const cap = m3(facet(new THREE.ConeGeometry((HI + 0.04) * Math.SQRT2, 0.15, 4)), '#4b4450');
  cap.rotation.y = Math.PI / 4;
  cap.position.y = LY + LH / 2 + 0.075;
  g.add(cap);
  const foot = m3(new THREE.BoxGeometry(LO * 2 + 0.04, 0.03, LO * 2 + 0.04), '#4b4450');
  foot.position.y = LY - LH / 2 - 0.01;
  g.add(foot);
  S.solid({ x, z, r: 0.08 });
  const light = S.lamp(10 + n, '#ffc98a', 6, 1.5);
  light.position.set(x, y + 1.4, z);
  let lit = false,
    night = false;
  S.tap(g, () => {
    lit = !lit;
    S.sfx.click();
  });
  return {
    state: () => ({ lit }),
    step({ dt, eve }) {
      if (eve > 0.5 && !night) {
        night = true;
        lit = true;
      } else if (eve < 0.5 && night) {
        night = false;
        lit = false;
      } // on by themselves when evening falls, off in the morning; a tap still does either
      const want = lit ? 1 : 0;
      mat.emissiveIntensity += (want * 1.6 - mat.emissiveIntensity) * Math.min(1, dt * 8);
      light.intensity = want * (1.0 + 1.6 * eve);
    }
  };
}
/** a cabin of logs: round logs laid on each other, crossing at the corners, a plank door, a round window, a roof of green
 *  card and a stone chimney. Its door opens when she comes near and is the way into the workshop inside (set-blokhut.js) */
export function cabin(S, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const W = 2.6,
    D = 2.0,
    r = 0.13,
    rows = 6,
    cols = ['#b9875a', '#a97a4e', '#c1905f'];
  // (six-sided logs: folded card with crisp edges, a flat face to the front)
  const log = (len, px, py, pz, alongZ, k) => {
    const m = m3(facet(new THREE.CylinderGeometry(r, r, len, 6, 1, false, Math.PI / 6)), cols[k % 3]);
    m.rotation[alongZ ? 'x' : 'z'] = Math.PI / 2;
    m.position.set(px, py, pz);
    g.add(m);
  };
  for (let k = 0; k < rows; k++) {
    const py = r + k * r * 1.9;
    log(W + 0.5, 0, py, -D / 2, false, k); // the back
    if (py > 1.25) log(W + 0.5, 0, py, D / 2, false, k + 1);
    else for (const s of [-1, 1]) log(W / 2 - 0.12, s * (W / 4 + 0.31), py, D / 2, false, k + 1); // the front, with room for the door
    for (const s of [-1, 1]) log(D + 0.5, (s * W) / 2, py + r * 0.95, 0, true, k + 2); // the sides, half a log higher, so they cross
  }
  const top = r + rows * r * 1.9;
  for (const s of [-1, 1]) {
    const gable = card(
      [
        [-W / 2 - 0.1, 0],
        [W / 2 + 0.1, 0],
        [0, 0.95]
      ],
      0.08,
      paper('#a97a4e')
    );
    gable.position.set(0, top, (s * D) / 2);
    g.add(gable);
  }
  const slope = Math.hypot(W / 2 + 0.35, 0.95 + 0.1);
  for (const s of [-1, 1]) {
    const roof = m3(new THREE.BoxGeometry(slope, 0.07, D + 0.7), '#5f8665');
    roof.position.set(s * (W / 4 + 0.09), top + 0.95 / 2 + 0.06, 0);
    roof.rotation.z = -s * Math.atan2(1.05, W / 2 + 0.35);
    g.add(roof);
  }
  // the plank door: it swings in when she comes near, and walking into it takes her into the workshop (set-blokhut.js)
  const dGroup = new THREE.Group();
  dGroup.position.set(-0.3, 0.02, D / 2 - 0.04);
  dGroup.userData.live = true;
  g.add(dGroup);
  dGroup.add(
    card(
      [
        [0, 0],
        [0.6, 0],
        [0.6, 1.05],
        [0.3, 1.2],
        [0, 1.05]
      ],
      0.05,
      paper('#8d5a4a')
    )
  );
  const knob = m3(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 6), '#e2b04a');
  knob.rotation.x = Math.PI / 2;
  knob.position.set(0.48, 0.53, 0.06);
  dGroup.add(knob);
  {
    const dark = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 1.15), paper('#3d3430'));
    dark.position.set(0, 0.6, D / 2 - 0.14);
    g.add(dark);
  } // (inside, behind the door: dark)
  {
    const step = m3(new THREE.BoxGeometry(0.8, 0.08, 0.3), '#bdb6c9');
    step.position.set(0, 0.04, D / 2 + 0.3);
    g.add(step);
  }
  // the round window: a circle of card, a little hand-cut
  const win = card(
    circlePts(0.2, 77, 16),
    0.04,
    paper('#f6dfa6', {
      extra: { emissive: '#f2b866', emissiveIntensity: 0.25 }
    })
  );
  win.position.set(-0.82, 1.0, D / 2 + 0.13);
  g.add(win);
  const chim = m3(new THREE.BoxGeometry(0.36, 1.0, 0.36), '#bdb6c9');
  chim.position.set(0.75, top + 0.7, -0.4);
  g.add(chim);
  S.wall(x, z, W / 2 + 0.3, D / 2 + 0.25);
  const [wx, wz] = S.at([x, z]),
    [sx, sz] = S.at([x, z + D / 2 + 0.45]);
  let knocks = 0,
    open = 0,
    want = 0;
  S.door('blokhut', [x - 0.32, z + D / 2 + 0.27, x + 0.32, z + D / 2 + 0.6], [x, z + D / 2 + 1.1], [0, -1]);
  // a tap: a knock and a puff from the chimney, and in she goes (Oscar: "the log cabin cant be entered")
  S.tap(
    g,
    () => {
      if (S.playing()) return;
      knocks++;
      S.sfx.thud();
      setTimeout(() => S.sfx.thud(), 160);
      S.confetti(wx + 0.75, y + top + 1.5, wz - 0.4, ['#efe8dc', '#d9d2c4', '#f7f1e6'], 7, undefined, 1.2);
      S.walkThen(sx, sz + 0.3, () => S.through('blokhut'), 0.5);
    },
    'hut'
  );
  return {
    state: () => ({ knocks, door: want }),
    step({ dt }) {
      const near = Math.hypot(S.girl.x - sx, S.girl.z - sz) < 1.3 ? 1 : 0;
      if (near !== want) {
        want = near;
        S.sfx.door(near);
      }
      open += (want - open) * Math.min(1, dt * 6);
      dGroup.rotation.y = open * 1.5;
    }
  };
}
/** a toy windmill on a stick: four paper sails in two colours. A tap sets it spinning, and only a tap (Oscar: not by
 *  itself, not from her running past, not from the wind); it turns in stop-motion steps and slows down by itself. Gives back step() for the set to call every frame */
export function pinwheel(S, x, y, z, a = '#f4a6c4', b = '#f2c65c', h = 0.8) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, h, 5), paper('#f4ecdc'));
  stick.position.y = h / 2;
  stick.castShadow = true;
  g.add(stick);
  const rotor = new THREE.Group();
  rotor.position.set(0, h, 0.04);
  rotor.userData.live = true;
  g.add(rotor);
  for (let i = 0; i < 4; i++) {
    const sail = card(
      [
        [0, 0],
        [0.27, 0.03],
        [0.2, 0.2],
        [0.04, 0.12]
      ],
      0.012,
      paper(i % 2 ? a : b, { side: THREE.DoubleSide })
    );
    sail.rotation.z = (i * Math.PI) / 2;
    sail.position.z = i * 0.004;
    rotor.add(sail);
  }
  const pin = new THREE.Mesh(new THREE.CircleGeometry(0.035, 10), paper('#f6efe2', { side: THREE.DoubleSide }));
  pin.position.z = 0.03;
  pin.castShadow = pin.receiveShadow = true;
  rotor.add(pin);
  S.glue(rotor);
  const [wx, wz] = S.at([x, z]);
  let om = 0,
    spins = 0;
  const blow = (v = 16) => {
    if (om < v * 0.5) {
      S.sfx.whirr();
      spins++;
    }
    om = Math.max(om, v);
  };
  S.tap(g, () => blow());
  return {
    blow,
    at: [wx, wz],
    state: () => ({ om, spins }),
    step({ dt, stepped }) {
      om *= Math.exp(-0.75 * dt);
      if (om < 0.25) om = 0;
      if (stepped && om) rotor.rotation.z -= om / 12;
    }
  };
}
/** a set's land: the given outlines as slabs of card, and darker cards under them. `tops` is [[outline, height, depth, paper], ...] */
export function shore(S, tops, under = []) {
  for (const [pts, h, d, p] of tops) S.root.add(slab(pts, h, d, p, edgeMat));
  for (const pts of under) S.root.add(slab(pts, -0.82, 0.5, GROUND.dark, edgeMat));
}

// window panes glow when the lamp inside is on: one material, made once and kept
const paneMat = new THREE.MeshStandardMaterial({
  color: '#3b3a45',
  emissive: '#ffbf6e',
  emissiveIntensity: 0,
  roughness: 0.6
});

/** her house: folded card, a door that opens, a lamp inside (it uses the set's second lamp). A tap opens or shuts the door
 *  and puts the light on or off. Gives back its size, toggle(), open (0 or 1) and step() for the set to call every frame.
 *  With `doorName` (see S.door) it can be walked into: the door opens by itself when she comes close, walking
 *  into it is a cut to the door of that name on another set, and a tap on the house sends her in. The lamp is then on in
 *  the evening and while the door stands open. */
export function cottage(S, x, y, z, doorName = null, tint = {}) {
  // (tint.scale: a bigger house, the meadow's farmhouse)
  const k = tint.scale || 1,
    HOUSE = { x, z, w: 2.4 * k, d: 1.8 * k, h: 1.8 * k };
  const house = new THREE.Group();
  house.scale.setScalar(k);
  house.position.set(x, y, z);
  S.root.add(house);
  const inLight = S.lamp(1, '#ffb866', 4, 1.4);
  inLight.position.set(x, y + 1.0, z);
  let door,
    doorOpen = 0,
    doorTarget = 0,
    lightOn = false;
  {
    const w = 2.4,
      d = 1.8,
      h = 1.8,
      T = 0.07;
    const wallMat = paper(tint.wall || '#e4a596', { side: THREE.DoubleSide }),
      roofMat = paper(tint.roof || '#4f8f8c'),
      trimMat = paper('#f4ecdc');
    const win = (cx, cy, ww = 0.42, hh = 0.46) => [
      [cx - ww / 2, cy - hh / 2],
      [cx + ww / 2, cy - hh / 2],
      [cx + ww / 2, cy + hh / 2],
      [cx - ww / 2, cy + hh / 2]
    ];
    const frame = (wall, cx, cy, ww = 0.42, hh = 0.46, z = T / 2 + 0.005) => {
      // a white card frame with a cross, and a dark pane behind it that glows when the lamp is on
      const outer = win(cx, cy, ww + 0.14, hh + 0.14),
        inner = win(cx, cy, ww, hh);
      const f = card(outer, 0.025, trimMat, trimMat, [inner.slice().reverse()]);
      f.position.z = z;
      wall.add(f);
      const bar1 = card(win(cx, cy, ww, 0.045), 0.02, trimMat);
      bar1.position.z = z;
      wall.add(bar1);
      const bar2 = card(win(cx, cy, 0.045, hh), 0.02, trimMat);
      bar2.position.z = z;
      wall.add(bar2);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), paneMat);
      pane.position.set(cx, cy, -T / 2 - 0.01);
      wall.add(pane);
    };
    // front: a door and two windows; the gable is part of the same sheet
    const front = new THREE.Group();
    front.position.z = d / 2;
    house.add(front);
    const frontPts = [
      [-w / 2, 0],
      [w / 2, 0],
      [w / 2, h],
      [0, h + 0.75],
      [-w / 2, h]
    ];
    const doorHole = [
      [-0.27, 0.02],
      [0.27, 0.02],
      [0.27, 1.25],
      [-0.27, 1.25]
    ];
    front.add(
      card(frontPts, T, wallMat, edgeMat, [
        doorHole.slice().reverse(),
        win(-0.78, 1.05).reverse(),
        win(0.78, 1.05).reverse()
      ])
    );
    frame(front, -0.78, 1.05);
    frame(front, 0.78, 1.05);
    const dGroup = new THREE.Group();
    dGroup.position.set(-0.27, 0, 0.02);
    dGroup.userData.live = true;
    front.add(dGroup);
    door = card(
      [
        [0, 0.02],
        [0.54, 0.02],
        [0.54, 1.23],
        [0, 1.23]
      ],
      0.05,
      paper(tint.door || '#3f6f77'),
      edgeMat
    );
    dGroup.add(door);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), paper('#e2b04a'));
    knob.position.set(0.45, 0.62, 0.04);
    dGroup.add(knob);
    door = dGroup;
    const back = card(frontPts, T, wallMat, edgeMat, [win(-0.5, 0.95).reverse()]);
    back.position.z = -d / 2;
    house.add(back);
    const sidePts = [
      [-d / 2, 0],
      [d / 2, 0],
      [d / 2, h],
      [-d / 2, h]
    ];
    for (const s of [-1, 1]) {
      const side = new THREE.Group();
      side.position.x = (s * w) / 2;
      side.rotation.y = (s * Math.PI) / 2;
      house.add(side);
      side.add(card(sidePts, T, wallMat, edgeMat, [win(0, 1.05, 0.5, 0.46).reverse()]));
      frame(side, 0, 1.05, 0.5, 0.46);
    }
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.1, d - 0.1), paper('#c9a77c'));
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0.01;
    floor.receiveShadow = true;
    house.add(floor);
    // the roof: two sheets folded over the ridge, with an overhang
    const slope = Math.hypot(w / 2 + 0.18, 0.75 + 0.1);
    for (const s of [-1, 1]) {
      const r = new THREE.Mesh(new THREE.BoxGeometry(slope, 0.07, d + 0.4), [
        edgeMat,
        edgeMat,
        roofMat,
        roofMat,
        edgeMat,
        edgeMat
      ]);
      r.position.set(s * (w / 4 + 0.04), h + 0.75 / 2 + 0.02, 0);
      r.rotation.z = -s * Math.atan2(0.75 + 0.1, w / 2 + 0.18);
      r.castShadow = r.receiveShadow = true;
      house.add(r);
      // scalloped tiles: strips of slightly darker card along the roof
      for (let i = 0; i < 3; i++) {
        const strip = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.02, d + 0.38), paper('#437e7b'));
        strip.position.set(
          s * (w / 4 + 0.04) + s * (-0.35 + i * 0.35) * Math.cos(Math.atan2(0.85, w / 2 + 0.18)),
          h + 0.75 / 2 + 0.06 - (i - 1) * 0.35 * Math.sin(Math.atan2(0.85, w / 2 + 0.18)),
          0
        );
        strip.rotation.z = r.rotation.z;
        house.add(strip);
      }
    }
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.3), [
      edgeMat,
      edgeMat,
      paper('#b9675a'),
      paper('#b9675a'),
      paper('#c9776a'),
      paper('#c9776a')
    ]);
    chim.position.set(0.6, h + 0.75, -0.3);
    chim.castShadow = true;
    house.add(chim);
    // flower boxes under the front windows, with paper flowers
    for (const cx of [-0.78, 0.78]) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.14, 0.14), [
        edgeMat,
        edgeMat,
        paper('#7a5a3e'),
        edgeMat,
        paper('#8d6a48'),
        edgeMat
      ]);
      box.position.set(cx, 0.72, d / 2 + 0.1);
      box.castShadow = true;
      house.add(box);
      for (let i = 0; i < 4; i++) {
        const f = new THREE.Mesh(
          new THREE.CircleGeometry(0.065, 10),
          paper(['#e98f8f', '#f2efe6', '#f2c65c', '#b9a3e0'][(i + (cx > 0 ? 2 : 0)) % 4])
        );
        f.position.set(cx - 0.22 + i * 0.15, 0.86 + (i % 2) * 0.04, d / 2 + 0.13);
        house.add(f);
      }
    }
    // curtains: two little triangles of patterned paper behind each front window
    const curtain = paper('#f3e3c8', { side: THREE.DoubleSide });
    for (const cx of [-0.78, 0.78])
      for (const sd of [-1, 1]) {
        const c = card(
          [
            [0, 0],
            [sd * 0.2, 0],
            [0, -0.42]
          ],
          0.01,
          curtain
        );
        c.position.set(cx - sd * 0.21, 1.27, d / 2 - T / 2 - 0.03);
        house.add(c);
      }
    // a little doorstep and a flower box
    const step = slab(
      [
        [-0.4, d / 2],
        [0.4, d / 2],
        [0.4, d / 2 + 0.28],
        [-0.4, d / 2 + 0.28]
      ],
      0.08,
      0.08,
      paper('#d9c6a2'),
      edgeMat
    );
    house.add(step);
  }
  const step0 = [x, z + HOUSE.d / 2 + 0.26],
    [sx, sz] = S.at(step0); // the doorstep
  const toggle = doorName
    ? () => S.walkThen(sx, sz, () => S.through(doorName), 0.6)
    : () => {
        doorTarget = doorTarget ? 0 : 1;
        lightOn = !!doorTarget;
        S.sfx.door(doorTarget);
      };
  if (doorName)
    S.door(
      doorName,
      [x - 0.3, z + HOUSE.d / 2 + 0.12, x + 0.3, z + HOUSE.d / 2 + 0.4],
      [x, z + HOUSE.d / 2 + 0.85],
      [0, -1]
    );
  S.tap(house, () => (tint.onTap || toggle)()); // (tint.onTap: the house's own tap instead, the bakery's cake game)
  S.wall(x, z, HOUSE.w / 2 + 0.15, HOUSE.d / 2 + 0.12);
  return {
    ...HOUSE,
    door,
    toggle,
    get open() {
      return doorTarget;
    },
    step({ dt, eve }) {
      if (doorName) {
        const near = Math.hypot(S.girl.x - sx, S.girl.z - sz) < 1.25 ? 1 : 0;
        if (near !== doorTarget) {
          doorTarget = near;
          S.sfx.door(near);
        }
        lightOn = eve > 0.4 || !!doorTarget;
      }
      doorOpen += (doorTarget - doorOpen) * Math.min(1, dt * 6);
      door.rotation.y = -doorOpen * 1.7;
      inLight.intensity = lerp(inLight.intensity, (lightOn ? 1 : 0) * lerp(1.6, 2.6, eve), Math.min(1, dt * 5));
      paneMat.emissiveIntensity = lerp(0.08, 0.3, eve) + inLight.intensity / 2.2;
    }
  };
}

/** a thorny cut-out: a lumpy blob with spikes all round */
function thorny(r, seed, col, spikes = 13) {
  const R = rnd(seed),
    pts = [];
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i / (spikes * 2)) * 6.283,
      rr = r * (i % 2 ? 0.62 + R() * 0.12 : 1 + R() * 0.18);
    pts.push([Math.cos(a) * rr * 1.15, r * 0.95 + Math.sin(a) * rr]);
  }
  return card(pts, 0.03, paper(col, { side: THREE.DoubleSide }));
}
/** Brambles that shut a bridge: a dry, thorny tangle right across it. They are opened with water: a tap while she carries
 *  a full watering can, she walks up and pours, and they turn green, bud, and bloom into roses that curl aside for good.
 *  Without water a tap only shows what is wanted: a little card of the can pops up above them. Nothing is cut (Oscar: no
 *  sword). `can` is the farm's can (farm.js: holding, full, pourThen, hint); the bridge runs east and west, `span` wide */
export function bramble(S, x, y, z, span, can, wishFor = THINGS.gieter, wishFrame = 1) {
  // (`can`: whatever makes them bloom, with holding(), full(), pourThen(done), hint(); `wishFor`: the card they show when they want it)
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const clump = (parent, cz, r, seed, cols, roses) => {
    const c = new THREE.Group();
    c.position.z = cz;
    parent.add(c);
    [0, 1.05, 2.1].forEach((ry, k) => {
      const t = thorny(r * (1 - k * 0.08), seed + k, cols[k % cols.length]);
      t.rotation.y = ry;
      c.add(t);
    });
    for (let k = 0; k < roses; k++) {
      const a = k * 2.4 + seed,
        rose = new THREE.Group();
      rose.position.set(
        Math.cos(a) * r * 0.55,
        r * (0.7 + 0.5 * Math.sin(k * 1.7 + seed)),
        0.08 + Math.sin(a) * r * 0.5
      );
      [0.11, 0.075, 0.04].forEach((rr, q) => {
        const d = disc(rr, ['#d9706c', '#e98f8f', '#f8dde4'][q]);
        d.position.z = q * 0.012;
        rose.add(d);
      });
      c.add(rose);
    }
  };
  const stage = [0, 1, 2].map(() => {
    const sg = new THREE.Group();
    sg.userData.live = true;
    g.add(sg);
    return sg;
  });
  for (const [cz, r, sd] of [
    [-span * 0.32, 0.62, 1],
    [0, 0.72, 5],
    [span * 0.32, 0.6, 9]
  ]) {
    clump(stage[0], cz, r, sd, ['#6b5a4a', '#7d6a55', '#5c4d40'], 0);
    clump(stage[1], cz, r, sd, ['#6f9057', '#86a466', '#7f9d5e'], 1);
  }
  clump(stage[2], -(span / 2 + 0.6), 0.6, 19, ['#6f9057', '#86a466', '#7f9d5e'], 5);
  clump(stage[2], span / 2 + 0.42, 0.32, 21, ['#6f9057', '#86a466', '#7f9d5e'], 3); // curled aside: the big one behind the deck, a small one in front (it must not hide her)
  stage.forEach(sg => S.glue(sg));
  const wall = S.wall(x, z, 0.5, span / 2 + 0.15),
    [wx, wz] = S.at([x, z]),
    { girl, sfx } = S;
  const wish = S.figure('wens', wishFor);
  wish.g.visible = false;
  wish.x = wx;
  wish.z = wz + 0.1;
  wish.act = () => wish.setFrame(wishFrame);
  let at = 0,
    t = 0,
    show = 0,
    wob = 0;
  const set = n => {
    at = n;
    stage.forEach((sg, i) => {
      sg.visible = i === n;
    });
  };
  set(0);
  S.tap(g, () => {
    if (S.playing()) return;
    if (at === 2) {
      wob = 1;
      sfx.rustle();
      S.confetti(wx, y + 0.8, wz, ['#e98f8f', '#f8dde4', '#d9706c'], 8, undefined, 1.8);
      return;
    }
    if (at === 1) return;
    if (can.holding() && can.full()) {
      const side = girl.x < wx ? -1 : 1;
      S.walkThen(
        wx + side * 1.05,
        wz,
        () => {
          if (
            at === 0 &&
            can.pourThen(() => {
              set(1);
              t = 0;
              sfx.hop();
            })
          )
            girl.face = -side;
        },
        1.2
      );
      return;
    }
    wob = 1;
    show = 2.4;
    wish.hopV = 2.2;
    sfx.rustle();
    can.hint(); // dry and shut: it shakes, and shows what it wants
  });
  return {
    state: () => ({ stage: at, open: at === 2, wishing: show > 0 }),
    openGate() {
      set(2);
      wall[2] = 0;
    },
    step({ dt, tick, stepped }) {
      if (at === 1) {
        t += dt;
        if (t > 1.0) {
          set(2);
          wall[2] = 0;
          sfx.chime();
          S.confetti(wx, y + 1.0, wz, ['#e98f8f', '#f8dde4', '#d9706c', '#86a466'], 22, undefined, 2.6);
        }
      } // green, a breath, and then roses, and the way is open
      if (show > 0) {
        show -= dt;
        wish.g.visible = show > 0;
        wish.floatY = wish.y = y + 1.75;
      }
      if (stepped) {
        if (wob > 0.03) {
          wob *= 0.78;
          g.rotation.x = Math.sin(tick * 2.2) * 0.07 * wob;
        } else g.rotation.x = 0;
      }
    }
  };
}
/** The fruit stall: a wooden counter under a striped awning, a basket of apples on it. A tap: she walks up and takes an
 *  apple. It is in her hands (one thing at a time), and whoever she taps next gets it, and munches */
export function stall(S, x, z, y, at) {
  const { girl, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const [wx, wz] = S.at([x, z]);
  const add = (w, h, d, col, px, py, pz, rx = 0) => {
    const m = m3(new THREE.BoxGeometry(w, h, d), col);
    m.position.set(px, py, pz);
    m.rotation.x = rx;
    g.add(m);
    return m;
  };
  add(1.5, 0.08, 0.7, '#d9a066', 0, 0.62, 0);
  add(1.4, 0.5, 0.05, '#c79a66', 0, 0.33, 0.3);
  for (const sx of [-0.66, 0.66]) add(0.07, 0.62, 0.6, '#b98a5a', sx, 0.31, 0); // the counter
  for (const sx of [-0.7, 0.7]) {
    add(0.05, 1.75, 0.05, '#8d6a48', sx, 0.875, -0.32);
    add(0.05, 1.45, 0.05, '#8d6a48', sx, 0.725, 0.36);
  } // four posts
  for (let i = 0; i < 6; i++) add(0.26, 0.04, 0.98, i % 2 ? '#fbf5ea' : '#e98f8f', -0.65 + i * 0.26, 1.62, 0.02, 0.3); // the awning, in stripes
  for (let i = 0; i < 6; i++) add(0.26, 0.16, 0.03, i % 2 ? '#fbf5ea' : '#e98f8f', -0.65 + i * 0.26, 1.42, 0.5); // and its hanging edge
  S.wall(x, z, 0.8, 0.42);
  // (a cart: a wheel at each end of its front, and two handles out at the side)
  for (const sx of [-0.52, 0.52])
    for (const [r, col, pz] of [
      [0.21, '#7a5a3e', 0.37],
      [0.15, '#d9a066', 0.39],
      [0.045, '#7a5a3e', 0.41]
    ]) {
      const m = m3(new THREE.CylinderGeometry(r, r, 0.02, 14), col);
      m.position.set(sx, 0.21, pz);
      m.rotation.x = Math.PI / 2;
      g.add(m);
    }
  for (const hz of [-0.22, 0.22]) add(0.42, 0.045, 0.045, '#8d6a48', -0.92, 0.5, hz);
  // the fruit picker beside it, her basket in her arms (Oscar, 2026-12-21: "we could also have some character holding
  // the basket. and when we give it food it goes in there")
  const [kx, kz] = S.at(at),
    keeper = S.figure('plukster', PEOPLE3.plukster);
  keeper.x = kx;
  keeper.z = kz;
  keeper.floatY = keeper.y = y;
  keeper.keepsFood = true;
  S.solid({ x: at[0], z: at[1], r: 0.3 });
  const basket = S.figure('mand', { ...THINGS.mand, size: 0.56 });
  basket.x = kx + 0.3;
  basket.z = kz + 0.05;
  basket.floatY = basket.y = y + 0.2;
  basket.with = keeper;
  basket.thing = true; // (not somebody to give to: a tap on it is a gift for her)
  // what she is after, shown when her basket is tapped with nothing to give (Oscar, 2026-12-21: she gave an apple and took
  // it back again, "I don't know what the purpose is")
  const wants = bubbleOver(S, 'denkt-oogst', THOUGHTS.oogst, 0, 1.2);
  // what she has been given lies in the basket, its top over the rim: the front of the basket hides the rest
  const FOODS = {
      appel: THINGS.appel,
      peer: THINGS.peer,
      wortel: VEG.wortel.held,
      tomaat: VEG.tomaat.held,
      kool: VEG.kool.held,
      pompoen: VEG.pompoen.held
    },
    KINDS_IN = Object.keys(FOODS),
    lying = {
      w: 120,
      h: 120,
      frames: KINDS_IN.length,
      size: 0.27,
      thing: true,
      draw(g, f) {
        const s = FOODS[KINDS_IN[f]],
          k = 112 / Math.max(s.w, s.h);
        g.save();
        g.translate(60 - (s.w * k) / 2, 116 - s.h * k);
        g.scale(k, k);
        s.draw(g, 0);
        g.restore();
      }
    },
    IN = [
      [-0.14, 0.34],
      [0.0, 0.36],
      [0.13, 0.33],
      [-0.07, 0.45],
      [0.07, 0.46]
    ].map(([dx, up], i) => {
      const q = S.figure('in-de-mand' + i, lying);
      q.x = basket.x + dx;
      q.z = kz + 0.02 + i * 0.003;
      q.floatY = q.y = y + 0.2 + up;
      q.g.visible = false;
      q.with = basket;
      return q;
    });
  let inside = 0,
    glad = 0,
    tip = 0;
  keeper.act = () => keeper.setFrame(glad > 0 ? 1 : 0);
  keeper.onGift = kind => {
    const k = keeper.fruit || kind;
    keeper.fruit = null;
    const i = KINDS_IN.indexOf(k);
    if (i < 0) return false;
    const q = IN[Math.min(inside, IN.length - 1)];
    q.setFrame(i);
    q.g.visible = true;
    inside++;
    glad = 1.8;
    keeper.hopV = basket.hopV = 2;
    sfx.hop();
    S.confetti(basket.x, y + 0.7, kz + 0.1, ['#f4a6c4', '#f8dde4', '#f2c65c'], 8, S.heartGeo, 1.4);
    // (full: she is delighted, and puts it all away in the cart)
    if (inside >= IN.length) tip = 2;
    return true;
  };
  // the crate of apples on the counter's left half, to tip over and fill again (applestack.js)
  add(1.02, 0.11, 0.03, '#b98a5a', -0.33, 0.715, 0.29); // the crate's front board
  add(0.03, 0.11, 0.34, '#a97a4e', -0.84, 0.715, 0.13);
  add(0.03, 0.11, 0.34, '#a97a4e', 0.18, 0.715, 0.13);
  const stack = appleStack(S, x, z, y, 0.66, [wx - 0.33, wz + 1.05], () => {
    basket.hopV = 2;
    sfx.yip && sfx.yip();
  });
  let asked = 0;
  // her harvest is hers to receive: apples, pears and vegetables go in, five and she puts them away (and the first time
  // there is a coin for it). With nothing in her hands to give, she shows what she is after
  const ask = () => {
    asked++;
    keeper.hopV = basket.hopV = 1.6;
    sfx.hello ? sfx.hello() : sfx.hop();
    wants.show(2.8, keeper);
  };
  const take = () => {
    // (with one of the apples in her hands, a tap on the cart puts it back)
    if (!S.playing() && stack.holding() && stack.put()) return;
    basket.hopV = 1.4;
  };
  S.tap(g, take);
  keeper.onTap = ask;
  // (a tap on the basket with something in her hands is a gift to the one who holds it)
  basket.onTap = () => {
    if (!S.give(keeper)) ask();
  };
  return {
    state: () => ({ asked, basket: inside, stack: stack.state() }),
    stack,
    step(e) {
      stack.step(e ? e.dt : 1 / 60);
      const dt = e ? e.dt : 1 / 60;
      glad = Math.max(0, glad - dt);
      wants.step(dt);
      if (tip > 0) {
        tip -= dt;
        if (tip <= 0) {
          inside = 0;
          glad = 1.5;
          keeper.hopV = 3;
          sfx.chime();
          S.coins.reward('oogstmand', basket.x, y + 0.8, kz);
          for (const q of IN) q.g.visible = false;
          S.confetti(basket.x, y + 0.7, kz + 0.1, ['#e98f8f', '#f2c65c', '#9ed9a0'], 14, S.starGeo, 2);
        }
      }
    }
  };
}

/* ---------------- the village pond, made to read as water ---------------- */
/** Dresses a pond (Oscar: "now its just like a blue patch and its not clear its water at all"): a deeper blue in the
 *  middle, a ring of round pebbles at the edge, a little group of lily pads with one pink flower, and white paper ripples
 *  that slowly spread and fade. `pts`: the pond's outline in the set's measure; (cx, cz) its middle; y its water. Gives
 *  back step(time) for the ripples */
/** (`gap`: [x, z, r], no pebbles within r of that spot: where a brook leaves the pond its rim is open) */
export function pondDress(S, pts, cx, cz, y, seed = 7, gap = null) {
  let s = seed;
  const R = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
  const g = new THREE.Group();
  S.root.add(g);
  // the deeper middle: a second, darker sheet
  const inner = pts.map(([x, z]) => [cx + (x - cx) * 0.6, cz + (z - cz) * 0.6]);
  g.add(slab(inner, y + 0.03, 0.008, paper('#5f93ab'), paper('#5f93ab')));
  // pebbles all round the edge, a little outside it: flat chips of card
  const COLS = ['#cfc8ba', '#bdb5a6', '#ddd6c8', '#aaa395', '#c6bfb0'];
  const n = pts.length;
  let per = 0;
  for (let i = 0; i < n; i++) {
    const [a, b] = [pts[i], pts[(i + 1) % n]];
    per += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  for (let d = 0, i = 0, run = 0; d < per; d += 0.22 + R() * 0.09) {
    while (i < n) {
      const [a, b] = [pts[i], pts[(i + 1) % n]],
        L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (run + L >= d) break;
      run += L;
      i++;
    }
    if (i >= n) break;
    const [a, b] = [pts[i], pts[(i + 1) % n]],
      L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      k = (d - run) / L,
      x = a[0] + (b[0] - a[0]) * k,
      z = a[1] + (b[1] - a[1]) * k;
    const ox = x - cx,
      oz = z - cz,
      ol = Math.hypot(ox, oz) || 1,
      out = 0.04 + R() * 0.07;
    const c = Math.floor(R() * COLS.length),
      sx = 0.85 + R() * 0.55,
      sy = 0.45 + R() * 0.3;
    // (the spin is drawn either way, so the other pebbles lie as they did)
    const spin = R() * 6.3 + R();
    if (gap && Math.hypot(x - gap[0], z - gap[1]) < gap[2]) continue;
    pebble(g, x + (ox / ol) * out, y - 0.01, z + (oz / ol) * out, 0.13 * sx, 0.05 + 0.04 * sy, spin, c, COLS);
  }
  // lily pads by the west edge: round, with a notch; one pink flower
  const pad = (r, notch) => {
    const p = [];
    for (let i = 0; i <= 22; i++) {
      const a = notch + 0.35 + (i / 22) * (Math.PI * 2 - 0.7);
      p.push([Math.cos(a) * r, Math.sin(a) * r]);
    }
    p.push([0, 0]);
    return p;
  };
  const lx = cx - (Math.max(...pts.map(p => cx - p[0])) - 0.65),
    lz = cz - 0.15;
  for (const [dx, dz, r] of [
    [0, 0, 0.26],
    [0.38, 0.22, 0.2],
    [0.12, -0.36, 0.17],
    [-0.16, 0.34, 0.14]
  ]) {
    const c = card(pad(r, R() * 6.3), 0.01, paper('#86ad6e'));
    c.rotation.x = -Math.PI / 2;
    c.position.set(lx + dx, y + 0.045, lz + dz);
    g.add(c);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2,
      pt = card(
        [
          [-0.035, 0],
          [0, 0.11],
          [0.035, 0]
        ],
        0.01,
        paper(i % 2 ? '#f4a6c4' : '#f8c6d8', { side: THREE.DoubleSide })
      );
    pt.position.set(lx + Math.cos(a) * 0.03, y + 0.06, lz + Math.sin(a) * 0.03);
    pt.rotation.set(-0.5, -a + Math.PI / 2, 0);
    g.add(pt);
  }
  const heart = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 5), paper('#f2c65c'));
  heart.position.set(lx, y + 0.08, lz);
  g.add(heart);
  // (no ripples: the white rings that spread on the water were too much. Oscar: "get rid of them")
  return { step() {} };
}

/* ---------------- the witch's house ---------------- */
/** The witch's own little house, in a corner of the forest (Oscar: "she needs her own little house"): lilac walls under a
 *  tall crooked roof of dark plum paper, a round-topped green door, a round window that glows in the evening, a crooked
 *  chimney that puffs little paper clouds, and pumpkins by the door (they grow nowhere else). (x, z): the middle of the
 *  house; its front looks south, to the camera. Gives back step({ dt, eve }) */
/** a little cloud of smoke cut from card: five round bumps, `r` across, as an outline [x, y] */
function cloudPuff(r) {
  const pts = [];
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2,
      k = 0.82 + 0.18 * Math.abs(Math.cos(a * 2.5));
    pts.push([Math.cos(a) * r * k, Math.sin(a) * r * k * 0.9]);
  }
  return pts;
}
/** a pumpkin cut from paper: ribs of orange side by side, a curly green stem. `v` gives each its own lean */
const PUMPKIN = v => ({
  w: 120,
  h: 96,
  draw(g) {
    const lean = (v - 1) * 3;
    piece(g, '#6f9057', CL(60, 34, 64 + lean, 12, 4.5, 3.5), 0.5);
    for (const [dx, rx, c] of [
      [-28, 22, '#d9782f'],
      [28, 22, '#d9782f'],
      [-12, 24, '#e8893a'],
      [12, 24, '#e8893a'],
      [0, 20, '#ef9a4c']
    ])
      piece(g, c, E(60 + dx, 60, rx, 26), 0.6);
    ink(g, 'rgba(255,245,220,.25)', E(50, 50, 6, 10, 0.2));
    piece(g, '#86ad6e', E(76 + lean, 30, 9, 4, -0.5), 0.4);
  }
});
export function witchHouse(S, x, y, z) {
  const [wx, wz] = S.at([x, z]),
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const add = (m, px, py, pz, to = g) => {
    m.position.set(px, py, pz);
    to.add(m);
    return m;
  };
  const W = 1.7,
    D = 1.4,
    H = 1.25;
  add(m3(new THREE.BoxGeometry(W, H, D), '#b9a3d6'), 0, H / 2, 0); // the walls
  add(m3(new THREE.BoxGeometry(W + 0.12, 0.12, D + 0.12), '#8f7aa8'), 0, 0.06, 0); // a sill of darker paper at the foot
  {
    const roof = m3(new THREE.ConeGeometry(1.35, 1.75, 4, 1), '#5f4778');
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.05, 1, 0.92);
    const tilt = new THREE.Group();
    tilt.position.set(0, H, 0);
    tilt.rotation.z = -0.07;
    g.add(tilt);
    add(roof, 0.04, 0.86, 0, tilt);
    const tip = m3(new THREE.ConeGeometry(0.12, 0.5, 6), '#5f4778');
    tip.rotation.z = -0.55;
    add(tip, 0.17, 1.8, 0, tilt); // its tip bends over
    const star = card(
      [
        [0, 0.1],
        [0.03, 0.03],
        [0.1, 0.03],
        [0.045, -0.015],
        [0.065, -0.09],
        [0, -0.045],
        [-0.065, -0.09],
        [-0.045, -0.015],
        [-0.1, 0.03],
        [-0.03, 0.03]
      ],
      0.015,
      paper('#f2c65c')
    );
    star.position.set(0.33, 2.0, 0.05);
    star.rotation.z = -0.4;
    tilt.add(star);
  }
  // the door: rounded at the top, green, with a little gold knob, on two steps
  {
    const arch = [
      [-0.27, 0],
      [0.27, 0],
      [0.27, 0.5]
    ];
    for (let i = 1; i < 12; i++)
      arch.push([Math.cos((i / 12) * Math.PI) * 0.27, 0.5 + Math.sin((i / 12) * Math.PI) * 0.27]);
    arch.push([-0.27, 0.5]);
    add(card(arch, 0.04, paper('#5f8f6e')), -0.25, 0.12, D / 2 + 0.02);
    {
      const knob = m3(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 6), '#f2c65c');
      knob.rotation.x = Math.PI / 2;
      add(knob, -0.08, 0.48, D / 2 + 0.06);
    }
    add(m3(new THREE.BoxGeometry(0.7, 0.1, 0.3), '#a39e94'), -0.25, 0.05, D / 2 + 0.15);
  }
  // the round window: warm light in the evening
  const glow = new THREE.MeshStandardMaterial({
    color: '#3d3452',
    emissive: '#ffcf86',
    emissiveIntensity: 0,
    roughness: 0.8
  });
  {
    const win = new THREE.Mesh(new THREE.CircleGeometry(0.2, 20), glow);
    win.userData.live = true;
    add(win, 0.45, 0.78, D / 2 + 0.025);
    // its frame: a ring cut from card
    const ring = card(circlePts(0.25, 91, 18), 0.035, paper('#7a5a3e'), paper('#7a5a3e'), [
      circlePts(0.19, 92, 18).reverse()
    ]);
    add(ring, 0.45, 0.78, D / 2 + 0.03);
    add(m3(new THREE.BoxGeometry(0.02, 0.4, 0.02), '#7a5a3e'), 0.45, 0.78, D / 2 + 0.04);
    add(m3(new THREE.BoxGeometry(0.4, 0.02, 0.02), '#7a5a3e'), 0.45, 0.78, D / 2 + 0.04);
  }
  // the crooked chimney, and its puffs
  {
    const ch = m3(new THREE.BoxGeometry(0.24, 0.7, 0.24), '#8f7aa8');
    ch.rotation.z = 0.12;
    add(ch, 0.5, H + 0.75, -0.25);
  }
  // (the puffs: little clouds cut from card, turned to the camera. Their own material: it turns lilac when she comes, paper()
  // is shared)
  const puffMat = paper('#efe9f2').clone(),
    puffShape = cloudPuff(0.13),
    puffs = [0, 1, 2].map(i => {
      const m = card(puffShape, 0.012, puffMat);
      m.userData.live = true;
      m.castShadow = false;
      g.add(m);
      return { m, off: i / 3 };
    });
  // pumpkins by the door: paper cards, each turned to the camera
  const pumpkins = [
    [0.95, D / 2 + 0.35, 1],
    [1.25, D / 2 + 0.05, 0.75],
    [0.62, D / 2 + 0.5, 0.6]
  ].map(([px, pz, s], i) => {
    const q = new THREE.Group();
    q.userData.live = true;
    add(q, px, 0, pz);
    q.add(standCard(PUMPKIN(i), 0.44 * s));
    return q;
  });
  S.solid({ x, z, r: 1.05 });
  S.solid({ x: x + 0.95, z: z + D / 2 + 0.35, r: 0.25 });
  S.solid({ x: x + 1.25, z: z + D / 2 + 0.05, r: 0.2 });
  let t = 0,
    magic = 0; // magic: how long the window still glows and the chimney puffs lilac and fast (the witch arriving: folk.js)
  const puffWhite = puffMat.color.clone(),
    lilac = new THREE.Color('#c9b4ee');
  return {
    g,
    magic(secs) {
      magic = secs;
    },
    /** the top of the chimney, in the world (the witch shoots out of it on her broom) */ chimney: () =>
      g.localToWorld(new THREE.Vector3(0.55, H + 1.15, -0.25)),
    step({ dt, eve = 0 }) {
      t += dt * (magic > 0 ? 3 : 1);
      if (magic > 0) magic -= dt;
      glow.emissiveIntensity +=
        ((magic > 0 ? 2.2 : eve > 0.5 ? 1.5 : 0.05) - glow.emissiveIntensity) * Math.min(1, dt * 3);
      glow.emissive.set(magic > 0 ? '#e7c8ff' : '#ffcf86');
      for (const p of puffs) {
        const k = (t * 0.3 + p.off) % 1;
        p.m.position.set(0.55 + k * 0.35 + Math.sin(k * 6) * 0.06, H + 1.15 + k * 1.1, -0.25);
        p.m.scale.setScalar(0.5 + k * 0.9);
        p.m.visible = k < 0.92;
      }
      puffMat.color.copy(magic > 0 ? lilac : puffWhite);
      {
        const [cx, cz] = S.camAt();
        for (const p of puffs) p.m.rotation.y = Math.atan2(cx - wx, cz - wz);
        for (const q of pumpkins) q.rotation.y = Math.atan2(cx - wx, cz - wz) * 0.85;
      }
    }
  };
}

/* ---------------- the clothes shop on the village square ---------------- */
/** (Oscar: "the washline with clothes to buy is a cute idea but its really difficult for my kids to understand. we really
 *  need a shop with a vendor on the starting island. and there needs to be a pink unicorn onesie for sale too.")
 *  A little shop with a pink and white striped awning, a sign with the onesie on it, clothes hanging on the back wall, and
 *  the shopkeeper behind her counter. A tap on the shop or on her: she walks up to the counter, the shopkeeper waves, and
 *  the shop's sheet opens (shopui.js: a mirror with her in it, a card for every thing, its price in coins under it).
 *  (x, z): the shop's middle, its open front to the south */
/** what each thing costs, in coins (Oscar: "the required coins feels kinda random ... its ok to require >1 playthrough to be
 *  able to get all items"). Counted in the code 2026-12-05: 25 coins lie about, 22 come once along the story, 19 from the
 *  treasure room's chests and heaps, 42 more the first time for things off the path (13 of them on the bonus islands): 108
 *  once only. A child playing the story through once ends with about 70 to 90 (an estimate: trees, digging and the game
 *  houses add a few). Each new story round gives about 20 again (the treasure room, the pumpkin, the nest), and every
 *  time the game is opened the beach's red cross gives 5 and the bottle 1. The prices follow the story: each step is what
 *  she has by then.
 *    2 to 3     a first visit, with the village's coins
 *    5 to 6     after the forest and the meadow (about 20)
 *    10 to 16   after the voyage (about 40): a dress or the crown
 *    35 and 45  the end of the story: the wings or the onesie, not both in one round
 *  Everything together is 152: one round and two or three more. */
export const PRICES = {
  strik: 2,
  ballon: 3,
  krans: 3,
  hoed: 5,
  ketting: 5,
  knuffel: 6,
  jurkgeel: 10,
  jurkblauw: 10,
  kroon: 12,
  jurkregenboog: 16,
  vleugels: 35,
  onesie: 45,
  // the second batch (2026-12-20, 165 together): small things as cheap as the first ones, a cape and butterfly wings
  // between a dress and the fairy wings, the three animal suits well under the unicorn's so each is in reach in a round
  feesthoed: 4,
  sjaal: 4,
  muts: 5,
  kattenoren: 6,
  beer: 6,
  heksenhoed: 8,
  toverstaf: 8,
  jurkstip: 10,
  jurkbloem: 10,
  jurkster: 12,
  cape: 14,
  vlinder: 18,
  onesiepoes: 20,
  onesiekonijn: 20,
  onesiedraak: 20
};
export function shop(S, x, z, y = 0, yaw = 0) {
  // the clothes shop, from outside: a pink building with a striped awning, the onesie on a round sign on the roof, a shop
  // window with the onesie and the wings in it, and a door. The shop itself is a room you walk into (set-winkel.js): the
  // door opens when she comes near, walking into it (or a tap on the shop) takes her in (Oscar: "the store ... should also be
  // like a room we enter")
  const { girl, sfx } = S,
    g = new THREE.Group(),
    cs = Math.cos(yaw),
    sn = Math.sin(yaw),
    // a spot of the shop's own (lx across its front, lz out of its door) -> where that is on the set
    loc = (lx, lz) => [x + lx * cs + lz * sn, z - lx * sn + lz * cs];
  g.position.set(x, y, z);
  g.rotation.y = yaw;
  S.root.add(g);
  const add = (w, h, d, col, px, py, pz) => {
    const m = m3(new THREE.BoxGeometry(w, h, d), col);
    m.position.set(px, py, pz);
    g.add(m);
    return m;
  };
  const W = 3.6,
    D = 2.0,
    H = 2.3,
    DX = 1.0; // (DX: where the door is, right of the middle)
  add(W + 0.2, 0.1, D + 0.2, '#e8d5b0', 0, 0.05, 0); // the floor
  add(W, H, 0.1, '#f8dde4', 0, H / 2, -D / 2); // the back wall
  for (const s of [-1, 1]) add(0.12, H, D - 0.04, '#f4c6d4', (s * W) / 2, H / 2, 0); // the side walls (a hair short of the front's face: flush with it, the corners flickered)
  add(W + 0.4, 0.12, D + 0.3, '#c79a66', 0, H + 0.06, -0.05); // the roof
  // the front: a pink wall with the shop window (left) and the door (right) cut out of it
  const winHole = [
      [-1.55, 0.6],
      [-1.55, 1.75],
      [-0.15, 1.75],
      [-0.15, 0.6]
    ],
    doorHole = [
      [DX - 0.32, 0.02],
      [DX - 0.32, 1.5],
      [DX + 0.32, 1.5],
      [DX + 0.32, 0.02]
    ];
  const front = card(
    [
      [-W / 2, 0],
      [W / 2, 0],
      [W / 2, H],
      [-W / 2, H]
    ],
    0.08,
    paper('#f6c9d6'),
    edgeMat,
    [winHole, doorHole]
  );
  front.position.z = D / 2 - 0.04;
  g.add(front);
  {
    const fr = card(
      [
        [-1.63, 0.52],
        [-0.07, 0.52],
        [-0.07, 1.83],
        [-1.63, 1.83]
      ],
      0.03,
      paper('#fbf5ea'),
      paper('#fbf5ea'),
      [winHole]
    );
    fr.position.z = D / 2 + 0.05;
    g.add(fr);
    add(1.56, 0.06, 0.2, '#fbf5ea', -0.85, 0.54, D / 2 + 0.1); // the window sill
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 1.15),
      new THREE.MeshStandardMaterial({ color: '#dcebf0', transparent: true, opacity: 0.28, roughness: 0.2 })
    );
    glass.position.set(-0.85, 1.175, D / 2 - 0.06);
    g.add(glass);
  }
  // in the window: the onesie and the wings on little stands
  const pic = (id, w, mat = {}) => {
    const t = new THREE.CanvasTexture(cutout(120, 120, c => drawWearIcon(c, id), null, 1.5));
    t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, w),
      new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.5, roughness: 0.95, ...mat })
    );
    m.castShadow = true;
    g.add(m);
    return m;
  };
  // (each held up by its stand: the stick reaches up behind the drawing's middle, and well behind it, so nothing floats
  // and nothing fights it for the same depth. Oscar, 2026-12-21)
  pic('onesie', 0.78).position.set(-1.15, 1.08, D / 2 - 0.24);
  pic('vleugels', 0.6).position.set(-0.5, 1.12, D / 2 - 0.28);
  for (const px of [-1.15, -0.5]) add(0.04, 0.8, 0.04, '#a97a4e', px, 0.7, D / 2 - 0.38);
  // the door: mint, with a round window and a golden knob; it swings in
  const dGroup = new THREE.Group();
  dGroup.position.set(DX - 0.32, 0, D / 2 - 0.02);
  dGroup.userData.live = true;
  g.add(dGroup);
  dGroup.add(
    card(
      [
        [0, 0.02],
        [0.64, 0.02],
        [0.64, 1.48],
        [0, 1.48]
      ],
      0.05,
      paper('#9ed9cf'),
      edgeMat,
      [
        [
          [0.2, 1.0],
          [0.2, 1.28],
          [0.44, 1.28],
          [0.44, 1.0]
        ]
      ]
    )
  );
  {
    const k = m3(new THREE.SphereGeometry(0.04, 8, 6), '#e2b04a');
    k.position.set(0.53, 0.72, 0.06);
    dGroup.add(k);
  }
  add(0.8, 0.08, 0.32, '#d9c6a2', DX, 0.04, D / 2 + 0.16); // the doorstep
  // the striped awning sloping out over the front, with a scalloped edge
  for (let i = 0; i < 9; i++) {
    // (the strips lie edge to edge and end under the roof: overlapping one another, and poking up through the roof's
    // front, they flickered as the camera moved. Oscar, 2026-12-21)
    const st = add(
      W / 9,
      0.04,
      1.0,
      i % 2 ? '#fbf5ea' : '#f4a6c4',
      -W / 2 + W / 18 + (i * W) / 9,
      H - 0.22,
      D / 2 + 0.42
    );
    st.rotation.x = 0.42;
    const sc = new THREE.Mesh(
      new THREE.CircleGeometry(W / 18, 14, Math.PI, Math.PI),
      paper(i % 2 ? '#fbf5ea' : '#f4a6c4', { side: THREE.DoubleSide })
    );
    sc.position.set(-W / 2 + W / 18 + (i * W) / 9, H - 0.43, D / 2 + 0.88);
    g.add(sc);
  }
  // (no sign on the roof: the clothes in the window say what it is. Oscar)
  // (turned on its spot it is a row of round solids: a wall is square to the map)
  if (!yaw) S.wall(x, z, W / 2 + 0.12, D / 2 + 0.08);
  else for (const lx of [-0.85, 0, 0.85]) S.solid({ x: loc(lx, 0)[0], z: loc(lx, 0)[1], r: D / 2 + 0.04 });
  // in: walking up into the doorstep, or a tap on the shop
  const [zx, zz] = loc(DX, D / 2 + 0.275),
    [ex, ez] = loc(DX, D / 2 + 0.65);
  S.door('winkel', [zx - 0.34, zz - 0.22, zx + 0.34, zz + 0.22], loc(DX, D / 2 + 0.95), [-sn, -cs]);
  const [sx, sz] = S.at(loc(DX, D / 2 + 0.3)),
    [wx, wz] = S.at([ex, ez]);
  let open = 0,
    want = 0,
    visits = 0;
  const enter = () => {
    if (S.playing()) return;
    S.walkThen(
      wx,
      wz,
      () => {
        visits++;
        S.through('winkel');
      },
      0.5
    );
  };
  S.tap(g, enter, 'winkel');
  return {
    state: () => ({ coins: S.coins.have(), door: want, visits }),
    places: { front: S.at(loc(DX, D / 2 + 0.95)) },
    step({ dt }) {
      const near = Math.hypot(girl.x - sx, girl.z - sz) < 1.3 ? 1 : 0;
      if (near !== want) {
        want = near;
        sfx.door(near);
      }
      open += (want - open) * Math.min(1, dt * 6);
      dGroup.rotation.y = open * 1.5;
    }
  };
}
