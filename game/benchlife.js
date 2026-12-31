// Round grandma's bench (Oscar, 2026-12-22: "a unique interaction for each and every character and animal in the game ...
// either funny, cute, meaningful"; docs/islands/dorp-characters-plan.md). The ideas are Claude's, Oscar said go.
//
//   the cat     sits on the sill in grandma's gable. A tap: up it goes, onto her roof and over the ridge. Again: across to the
//               post office's tiles. Again: over that ridge and across to the accordion man's. And then it sees the baby birds
//               in a thought bubble, tiptoes along the cornice, wiggles, leaps for the pink house ... and is a hand short. It
//               treads the air, looks at you, and down it goes, flat on the cobbles. It sits up, washes a paw as if nothing
//               happened, trots home past the doors and jumps up to its sill (Oscar, 2026-12-23: "she sees the birds (thinking
//               bubble?) tries to jump to the house with the birds but falls (cartoon style) and then walks back and jumps to
//               her starting point"; "the way she wiggles before jumping is awesome"). No camera leaning in: "dont do that".
//               Stroked with a finger on its sill it leans over further and further, slides off, hangs there kicking,
//               scrambles back up and washes a paw; stroked on a roof it purrs
import { THREE, paper, card, edgeMat } from './kit.js';
import { box } from './village.js';
import { PEOPLE3, PROPS3, CAT, CAT_THOUGHT } from './people3.js';
import { nightlight } from './bubble.js';

const mix = (a, b, k) => a + (b - a) * k;

/** a window in the side of a townhouse, over the bench, with a deep wooden sill on two brackets. Gives back `at(along, out)`:
 *  a spot on the sill in the world, [x, y, z] (along: towards the front of the house; out: from the wall) */
export function gableSill(S, house, { y = 1.2, mid = 0.14 } = {}) {
  const g = new THREE.Group(),
    trim = paper('#f6efe2'),
    glass = house.panes[0].material,
    wood = paper('#c79a66'),
    W = 0.5,
    H = 0.52,
    rect = (cx, cy, w, h) => [
      [cx - w / 2, cy - h / 2],
      [cx + w / 2, cy - h / 2],
      [cx + w / 2, cy + h / 2],
      [cx - w / 2, cy + h / 2]
    ];
  g.position.set(house.w / 2 + 0.035, y, mid);
  g.rotation.y = Math.PI / 2;
  house.g.add(g);
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(W, H), glass);
  pane.position.set(0, H / 2 + 0.04, 0.006);
  g.add(pane);
  const frame = card(rect(0, H / 2 + 0.04, W + 0.12, H + 0.12), 0.025, trim, trim, [
    rect(0, H / 2 + 0.04, W, H).reverse()
  ]);
  frame.position.z = 0.016;
  g.add(frame);
  for (const b of [rect(0, H / 2 + 0.04, W, 0.035), rect(0, H / 2 + 0.04, 0.035, H)]) {
    const m = card(b, 0.015, trim);
    m.position.z = 0.014;
    g.add(m);
  }
  const DEEP = 0.34,
    LONG = 1.12,
    shelf = box(LONG, 0.05, DEEP, wood);
  shelf.position.set(0, -0.025, DEEP / 2);
  g.add(shelf);
  for (const s of [-1, 1]) {
    const br = card(
      [
        [0, 0],
        [0.24, 0],
        [0, -0.24]
      ],
      0.05,
      wood,
      edgeMat
    );
    br.rotation.y = -Math.PI / 2;
    br.position.set(s * 0.4, -0.05, 0);
    g.add(br);
  }
  // (g's own x runs towards the back of the house, its z out from the wall)
  return {
    deep: DEEP,
    // (which way is out from the wall, on the map)
    out: house.loc(1, 0).map((v, i) => v - [house.x, house.z][i]),
    at(along, out) {
      const [x, z] = house.loc(house.w / 2 + 0.035 + out, mid + along),
        [wx, wz] = S.at([x, z]);
      // (a little up: its paws' own rim is below where it stands)
      return [wx, house.g.position.y + y + 0.03, wz];
    }
  };
}

/** on the sill the cat's card stands turned towards the wall's own way, and this far out: square to the picture its tail (and
 *  crouching its head) went a third into the wall (Oscar, 2026-12-23: "even in her default sitting position the tail is in the blue house") */
const SILL_YAW = 0.6,
  SEAT = 0.19;

/** the ways over the roofs: `homes`, the spots where the cat sits (the sill, then a roof each), and `ways`, how it gets from
 *  each to the next, the last one back to the sill: { pts, by }, by[i] being how it goes from pts[i] to pts[i + 1]: 'leap',
 *  'hop', 'walk', 'trot' (on the ground), or a beat on the spot: 'think', 'miss' (the leap that falls short), 'fall', 'splat'.
 *  Nothing of the cat may be in or behind a house: its card is turned as the house is, and it keeps to the sides that face the
 *  picture (the tiles on the right, the ridge, before the gables). tests/t-dorp-catclear.mjs measures that: run it after a change.
 *  Every spot is where its feet are, and `a` how far its card is tipped there, as the tiles are: a card standing upright on a
 *  slope was half inside the roof. All spots are low on the roofs, since the ridges stick out of a phone's picture */
function roofWays(S, sill, { oma, post, muzikant, raam }) {
  const spot = (hh, lx, lz, up, a = 0) => {
    const [x, z] = S.at(hh.loc(lx, lz));
    return { p: [x, hh.g.position.y + up, z], yaw: hh.yaw, a };
  };
  /** on the tiles of a roof that rises by `rise` (its boards: townhouse(), village.js) */
  const tiles = (hh, rise, lx, lz) => {
    const m = (rise + 0.08) / (hh.w / 2 + 0.12),
      y = hh.h + rise / 2 + 0.05 + m * (hh.w / 4 + 0.02 - Math.abs(lx)) + 0.035 * Math.hypot(1, m) + 0.015;
    return spot(hh, lx, lz, y, -Math.sign(lx) * Math.atan(m));
  };
  const O = (lx, lz) => tiles(oma, (oma.w / 2) * 0.75, lx, lz),
    P = (lx, lz) => tiles(post, 0.72, lx, lz),
    M = (lx, lz) => tiles(muzikant, 0.71, lx, lz);
  // a cornice along the accordion man's front, for tiptoeing: over his ridge it would be out of the picture
  const edge = box(muzikant.w + 0.16, 0.045, 0.18, paper('#f6efe2'));
  edge.position.set(0, muzikant.h, muzikant.d / 2 + 0.12);
  muzikant.g.add(edge);
  const E = lx => spot(muzikant, lx, muzikant.d / 2 + 0.13, muzikant.h + 0.05);
  // the steps of the post office's gable, 1 the lowest: on their front edge, clear of the next step up
  const G = (lx, n) => spot(post, lx, post.d / 2 + 0.07, post.h + 0.28 * n + 0.025);
  const homes = [
    { p: sill.at(0.12, SEAT), yaw: SILL_YAW, a: 0, look: [8.2, 2.1] },
    { ...O(0.32, 0.5), look: [8.2, 2.1] },
    { ...P(0.72, 0.12), look: [7, 1.5] },
    { ...M(1.08, 0.3), look: [5, 1] }
  ];
  // the end: a hand short of the pink house's roof, straight down beside its door, and home along the doorsteps
  const up = raam.g.position.y,
    on = (x, z, y = 0.03) => {
      const [wx, wz] = S.at([x, z]);
      return { p: [wx, up + y, wz], yaw: 0, a: 0 };
    },
    [cx, cz] = raam.loc(raam.w / 2, raam.d / 2),
    short = on(cx + 0.46, cz + 0.2, raam.h + 0.12),
    flat = on(cx + 0.46, cz + 0.2);
  // (out round the eave and the sill, not through them)
  const round = sill.out.map(v => v * 0.45),
    // (and out before a gable it goes over)
    before = (hh, d) => hh.out.map(v => v * d);
  return {
    homes,
    round,
    // (what has to be in the picture before it starts on the end)
    end: [short, homes[0]],
    ways: [
      { pts: [homes[0], O(0.92, 0.4), homes[1]], by: ['leap', 'walk'], round: { 0: round } },
      { pts: [homes[1], O(0, 0.6), homes[2]], by: ['walk', 'leap'] },
      {
        pts: [homes[2], G(0.34, 2), G(0, 3), G(-0.73, 1), homes[3]],
        by: ['hop', 'hop', 'hop', 'leap'],
        round: { 0: before(post, 0.35), 3: before(post, 0.65) }
      },
      {
        pts: [
          homes[3],
          homes[3],
          E(0.95),
          E(-1.02),
          short,
          flat,
          flat,
          on(1.6, -2.9),
          on(3.4, -2.75),
          on(5.6, -2.0),
          on(6.5, -0.25),
          on(7.5, 0.6),
          on(8.95, 0.78),
          homes[0]
        ],
        by: ['think', 'hop', 'walk', 'miss', 'fall', 'splat', 'trot', 'trot', 'trot', 'trot', 'trot', 'trot', 'leap'],
        round: { 1: before(muzikant, 0.4), 12: round }
      }
    ]
  };
}

/** the cat on that sill, above grandma's bench, and on the roofs of `houses` (townhouse(), village.js) */
export function sillCat(S, sill, houses) {
  const f = S.figure('dorpskat', PEOPLE3.dorpskat),
    { homes, ways, end, round } = roofWays(S, sill, houses),
    bubble = S.figure('kat-denkt-vogels', PROPS3.kattengedachte),
    off = (CAT.w / 2 - CAT.cx) / CAT.unit, // (the cat sits left of the middle of its card)
    down = (CAT.h - CAT.sill) / CAT.unit;
  f.turns = 0;
  f.still = true;
  bubble.thing = bubble.still = bubble.bubble = true;
  bubble.turns = 0;
  bubble.g.visible = false;
  bubble.mesh.castShadow = false;
  let mode = 'sit', // sit | go | proud | purr | lean | hang | climb | wash | lent
    stood = null, // where it is: { p, yaw, a }
    lentTap = null,
    t = 0,
    home = 0, // which of its places it sits on
    way = null, // on its way: { pts, by, i, round }
    beat = '', // crouch | air | land | walk | think | fall | splat
    bt = 0,
    lean = 0, // 0 .. 1: how far it leans over while it is stroked
    stroke = null,
    idle = 0,
    trips = 0,
    slides = 0,
    falls = 0;
  const go = m => {
    mode = m;
    t = 0;
  };
  const calm = () => ['sit', 'purr', 'wash', 'proud'].includes(mode);
  /** its feet at p, its card turned by yaw, looking left or right, tipped by `a` (about its feet; to the left is more) */
  const put = ([x, y, z], yaw = 0, face = 1, a = 0) => {
    const lx = face * off * Math.cos(a) + down * Math.sin(a),
      ly = face * off * Math.sin(a) - down * Math.cos(a);
    // (at once: the figures' own turning waits for the next stop-motion tick, and it stood a hand aside till then)
    f.face = f.mesh.scale.x = face;
    f.yaw = yaw;
    f.lean = a;
    f.x = x + lx * Math.cos(yaw);
    f.z = z - lx * Math.sin(yaw);
    f.floatY = f.y = y + ly;
    stood = { p: [x, y, z], yaw, a };
  };
  // (on a roof its tail hangs down the slope; sitting it keeps itself nearly upright, and a little higher, clear of the tiles)
  const rest = () => {
    const { p, yaw, a } = homes[home];
    put([p[0], p[1] + Math.abs(a) * 0.06, p[2]], yaw, home > 1 ? -1 : 1, a * 0.45);
  };
  rest();
  /** can that place be seen, and tapped: in the picture, and not under one of the buttons */
  const inView = ({ p }) =>
    [-16, 16].every(aside =>
      [0.05, 0.42].every(up => {
        const [sx, y] = S.onScreen(p[0], p[1] + up, p[2]),
          x = sx + aside,
          el = x > 8 && x < innerWidth - 8 && y > -4 ? document.elementFromPoint(x, Math.max(2, y)) : null;
        return !!el && el.tagName === 'CANVAS';
      })
    );
  const off2 = () => {
    if (!calm()) return;
    way = { ...ways[home], i: 0 };
    home = (home + 1) % homes.length;
    trips++;
    go('go');
    first();
    S.sfx.meow();
  };
  /** one tap: on to the next roof. While it is on its way a tap changes nothing */
  const tap = () => {
    if (S.playing() || !calm()) return;
    const to = (home + 1) % homes.length;
    // (where it is going has to be in the picture: else she first walks to where she can see it)
    if (S.riding() || (to ? inView(homes[to]) : end.every(inView))) off2();
    else S.walkThen(...(to ? homes[to] : homes[3]).look, off2, 0.6);
  };
  f.onTap = () => (mode === 'lent' ? lentTap() : tap());
  const v = new THREE.Vector3();
  const over = (cx, cy2) => {
    const [hx, hy, hz] = homes[home].p,
      p = S.fingerAt(cx, cy2, v.set(hx, hy, hz));
    return p && Math.abs(p.x - hx) < 0.26 && p.y > hy - 0.12 && p.y < hy + 0.52;
  };
  S.drag(f.g, {
    start(x, y) {
      if (S.playing() || S.riding() || !calm() || !over(x, y)) return false;
      stroke = { x, y, way: 0, on: false };
      return true;
    },
    move(x, y) {
      if (!stroke) return;
      const d = Math.hypot(x - stroke.x, y - stroke.y);
      stroke.x = x;
      stroke.y = y;
      stroke.way += d;
      if (!stroke.on && stroke.way > 12 && calm()) {
        stroke.on = true;
        go(home ? 'purr' : 'lean');
      }
      if (mode === 'lean' || mode === 'purr') {
        // (one stroke over its back is about forty points: some six of them and it is gone; on a roof it stays where it is)
        if (mode === 'lean') lean = Math.min(1, lean + d / 260);
        else t = 0;
        if ((stroke.hum = (stroke.hum || 0) - d) <= 0) {
          stroke.hum = 90;
          S.sfx.hum(0.8 + lean * 0.4);
        }
      }
    },
    end() {
      const s = stroke;
      stroke = null;
      // (a finger that stayed where it was is a tap: what she holds is given first, as with everybody)
      if (s && !s.on && s.way <= 12) f.mesh.userData.tap();
    },
    cancel() {
      stroke = null;
    }
  });
  /** the beat the next bit of its way starts with, and the drawing for it */
  const FIRST = { leap: ['crouch', 2], miss: ['crouch', 2], hop: ['air', 4], walk: ['walk', 13], trot: ['walk', 13] };
  const first = () => {
    const by = way.by[way.i],
      [b, fr] = FIRST[by] || [by, 6];
    beat = b;
    bt = 0;
    if (by === 'fall') S.sfx.whistle(1.3);
    return fr;
  };
  /** a moment of its way; gives back which drawing */
  const travel = dt => {
    bt += dt;
    const A = way.pts[way.i],
      B = way.pts[way.i + 1],
      by = way.by[way.i],
      dx = B.p[0] - A.p[0],
      dy = B.p[1] - A.p[1],
      dz = B.p[2] - A.p[2],
      flat = Math.hypot(dx, dz),
      face = dx < 0 ? -1 : 1;
    const on = () => {
      bt = 0;
      if (++way.i >= way.by.length) {
        way = null;
        go('proud');
        rest();
        return 6;
      }
      return first();
    };
    if (beat === 'think') {
      // the birds! It sits up, and there they are over its head
      rest3();
      bubble.g.visible = bt > 0.45 && bt < 3.1;
      if (bubble.g.visible && bt - dt <= 0.45) {
        bubble.hopV = 2.2;
        S.sfx.pop();
        const [x, y, z] = A.p,
          W = CAT_THOUGHT.w / CAT_THOUGHT.unit;
        // (its smallest puff is beside its cheek: over its head there is no picture left)
        bubble.x = x + W / 2 + 0.17;
        bubble.z = z + 0.35;
        bubble.floatY = bubble.y = y + 0.22 - (CAT_THOUGHT.h - CAT_THOUGHT.tip) / CAT_THOUGHT.unit;
      }
      if (S.eve) nightlight(bubble, S.eve());
      return bt > 3.4 ? on() : bt < 0.2 ? 0 : 6;
    }
    if (beat === 'crouch') {
      // down on its belly, its eyes on the other side, and its behind wiggles (for the birds it takes its time)
      put(A.p, A.yaw, face, A.a);
      if (bt > (by === 'miss' ? 1.5 : 0.85)) {
        beat = 'air';
        bt = 0;
        S.sfx.whoosh();
        return 4;
      }
      return bt > 0.25 && Math.floor(bt * 9) % 2 ? 3 : 2;
    }
    if (beat === 'walk') {
      const k = Math.min(1, bt / (Math.hypot(flat, dy) / (by === 'trot' ? 1.9 : 1.25)));
      put([A.p[0] + dx * k, A.p[1] + dy * k, A.p[2] + dz * k], A.yaw, face, Math.atan2(dy, flat) * 0.95 * face);
      return k >= 1 ? on() : 13 + (Math.floor(bt * (by === 'trot' ? 9 : 7)) % 2);
    }
    if (beat === 'air') {
      const hop = by === 'hop',
        secs = hop ? 0.4 : 0.6 + Math.hypot(flat, dy) * 0.13,
        // (from roof to roof it keeps low: any higher and it is out of the picture)
        high = hop ? Math.max(0, dy) * 0.5 + 0.22 : Math.abs(dy) > 0.9 ? 0.3 + flat * 0.12 : 0.15 + flat * 0.07,
        k = Math.min(1, bt / secs),
        out = Math.sin(k * Math.PI),
        round = way.round?.[way.i] || [0, 0],
        // (it leaves as it stood and comes down as it will stand: nose first it went into the tiles)
        soft = Math.min(1, k / 0.25, (1 - k) / 0.4),
        tip = Math.max(-0.6, Math.min(0.6, Math.atan2(dy + 4 * high * (1 - 2 * k), flat || 0.1) * 0.7)) * face;
      put(
        [A.p[0] + dx * k + out * round[0], A.p[1] + dy * k + 4 * high * k * (1 - k), A.p[2] + dz * k + out * round[1]],
        mix(A.yaw, B.yaw, k),
        face,
        by === 'miss' && k > 0.5 ? tip : mix(k < 0.5 ? A.a : B.a, tip, soft)
      );
      if (k >= 1) {
        // (a hand short: nothing to land on)
        if (by === 'miss') return on();
        beat = 'land';
        bt = 0;
        S.sfx.thud(hop ? 0.12 : 0.3);
        return 5;
      }
      return 4;
    }
    if (beat === 'fall') {
      // it treads the air, looks at you ... and only then does it fall
      const HANG = 1.15,
        k = Math.max(0, bt - HANG) / 0.5,
        // (hanging, its feet are this far under its paws)
        legs = 0.34,
        y = mix(A.p[1], B.p[1] + legs, Math.min(1, k * k));
      put([A.p[0], y + (k ? 0 : Math.abs(Math.sin(bt * 14)) * 0.035), A.p[2]], 0, 1);
      f.g.scale.y = k ? 1 + 0.18 * Math.min(1, k) : 1;
      if (k >= 1) {
        f.g.scale.y = 1;
        falls++;
        S.sfx.thud(1);
        S.sfx.bonk(0.5);
        S.confetti(B.p[0], B.p[1] + 0.1, B.p[2] + 0.1, ['#e9dcc0', '#d9c6a2', '#fbf7ee'], 14, undefined, 1.8);
        return (on(), 15);
      }
      return 8 + (Math.floor(bt * (k ? 16 : 11)) % 2);
    }
    if (beat === 'splat') {
      // flat on the cobbles, its eyes going round; then it sits up, looks if you saw it, and washes a paw
      put(A.p, 0, 1);
      f.g.scale.y = bt < 0.3 ? 1 - 0.3 * Math.sin((bt / 0.3) * Math.PI) : 1;
      if (bt > 4.3) return on();
      return bt < 2 ? 15 + (Math.floor(bt * 5) % 2) : bt < 2.9 ? 6 : 7;
    }
    // on its front paws first
    put(B.p, B.yaw, face, B.a);
    return bt > (by === 'hop' ? 0.12 : 0.24) ? on() : 5;
  };
  // (still on the last roof while it thinks, though `home` is the sill already)
  const rest3 = () => {
    const h = home;
    home = 3;
    rest();
    home = h;
  };
  return {
    f,
    tap,
    /** (for tests) off to the next place at once, whether it is in the picture or not */
    onward: off2,
    /** somebody borrows it, wherever it is (runwool.js): it does nothing by itself until `back(p)`, when it jumps from p to its
     *  sill. Null while it hangs in the air or from its sill: ask again */
    lend(onTap) {
      if (['hang', 'climb', 'lent'].includes(mode) || (way && ['air', 'fall', 'splat'].includes(beat))) return null;
      go('lent');
      way = null;
      stroke = null;
      lean = 0;
      bubble.g.visible = false;
      lentTap = onTap;
      return {
        at: stood,
        put,
        back(p) {
          home = 0;
          way = { pts: [{ p, yaw: 0, a: 0 }, homes[0]], by: ['leap'], round: { 0: round }, i: 0 };
          go('go');
          first();
        }
      };
    },
    legName: () => (way ? `${way.i} ${way.by[way.i]} ${beat}` : ''),
    sillOut: () => sill.out,
    houses: () => Object.values(houses).map(h => h.g),
    /** (for tests) stroke it by so much, 0 .. 1 */
    stroke(k) {
      if (home) return;
      if (mode !== 'lean') go('lean');
      stroke = { x: 0, y: 0, way: 99, on: true };
      lean = Math.min(1, lean + k);
    },
    unstroke: () => (stroke = null),
    state: () => ({ mode, beat: way ? beat : '', home, trips, lean, slides, falls, frame: f.frame }),
    busy: () => !calm() && mode !== 'lean',
    step({ dt }) {
      t += dt;
      if (mode === 'lent') return;
      if (mode === 'go') return f.setFrame(travel(dt));
      let fr = 0;
      if (mode === 'sit') {
        // (now and then its eyes shut a moment: a slow blink)
        fr = (idle += dt) % 7 > 6.6 ? 1 : 0;
      } else if (mode === 'proud') {
        // there it sits, very straight, and looks at you
        fr = 6;
        if (t > 1.2) go('sit');
      } else if (mode === 'purr') {
        fr = 1;
        if (!stroke && t > 0.8) go('sit');
      } else if (mode === 'lean') {
        if (!stroke) lean = Math.max(0, lean - dt * 0.9);
        fr = lean < 0.2 ? 1 : lean < 0.5 ? 10 : lean < 0.8 ? 11 : 12;
        if (lean >= 1) {
          slides++;
          stroke = null;
          S.sfx.meow();
          go('hang');
        } else if (lean <= 0 && !stroke) go('sit');
      } else if (mode === 'hang') {
        fr = 8 + (Math.floor(t * 7) % 2);
        lean = 0;
        if (t > 1.7) {
          S.sfx.rustle();
          go('climb');
        }
      } else if (mode === 'climb') {
        // up again in three pulls, and back to its place
        fr = t < 0.5 ? 8 + (Math.floor(t * 12) % 2) : t < 1.1 ? 13 + (Math.floor(t * 7) % 2) : 6;
        if (t > 1.4) go('wash');
      } else if (mode === 'wash') {
        // as if nothing happened
        fr = Math.floor(t * 3) % 2 ? 7 : t < 2.4 ? 7 : 1;
        if (t > 3) {
          go('sit');
          idle = 0;
        }
      }
      if (home) rest();
      else {
        // (at the edge while it hangs there it dips with each kick, and it comes up over the sill in steps; stroked it comes out
        // to the edge, or it would lean into the wall, and that is where it goes down)
        const low = mode === 'hang' || (mode === 'climb' && t < 0.5),
          dip =
            mode === 'hang' ? -0.05 - Math.abs(Math.sin(t * 11)) * 0.02 : low ? -0.05 + Math.floor(t * 6) * 0.025 : 0,
          back = mode === 'climb' ? Math.max(0, 1 - (t - 0.5) / 0.6) : 0,
          leans = fr >= 10 && fr <= 12,
          [x, y, z] = low
            ? sill.at(0.58, sill.deep + 0.03)
            : leans
              ? sill.at(0.3, 0.31)
              : sill.at(mix(0.12, 0.45, back), SEAT);
        put([x, y + dip, z], SILL_YAW, leans ? -1 : 1);
      }
      f.setFrame(fr);
    }
  };
}
