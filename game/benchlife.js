// Round grandma's bench (Oscar, 2026-12-22: "a unique interaction for each and every character and animal in the game ...
// either funny, cute, meaningful"; docs/islands/dorp-characters-plan.md). The ideas are Claude's, Oscar said go.
//
//   the cat     sits on the sill in grandma's gable. A tap: up it goes, onto her roof and over the ridge. Again: across to the
//               post office, up and down the steps of its gable. Again: over to the accordion man's; and then back, a
//               roof at a time, to its sill (Oscar, 2026-12-23: "i'd rather the cat gets on the roof. and when we interact
//               again, she gets on anotheeer roof, and another, and back"; the flower pot it pushed off the sill before is
//               gone, and so is the camera leaning in: "dont do that"). Stroked with a finger on its sill it leans over
//               further and further, slides off, hangs there kicking, scrambles back up and washes a paw as if nothing
//               happened; stroked on a roof it purrs
import { THREE, paper, card, edgeMat } from './kit.js';
import { box } from './village.js';
import { PEOPLE3, CAT } from './people3.js';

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
    at(along, out) {
      const [x, z] = house.loc(house.w / 2 + 0.035 + out, mid + along),
        [wx, wz] = S.at([x, z]);
      return [wx, house.g.position.y + y, wz];
    }
  };
}

/** the ways over the roofs: `homes`, the spots where the cat sits (the sill, then a roof each), and `ways`, how it gets from
 *  each to the next: { pts, by }, by[i] being how it goes from pts[i] to pts[i + 1] ('leap', 'hop' or 'walk'). Back is the same
 *  way the other way round. Every spot is where its feet are, in front of the gable, so that no gable hides it; all of them
 *  low on the roofs, since the ridges stick out of a phone's picture */
function roofWays(S, sill, { oma, post, muzikant }) {
  const spot = (hh, lx, up, lz = hh.d / 2 + 0.06) => {
    const [x, z] = S.at(hh.loc(lx, lz));
    return { p: [x, hh.g.position.y + up, z], yaw: hh.yaw * 0.6 };
  };
  // grandma's roof is a plain slope (its boards: townhouse(), village.js); the post office has steps, the accordion man's a bell
  const slope = lx => spot(oma, lx, oma.h + 0.96 - Math.abs(lx) * 0.742, oma.d / 2 - 0.12),
    s = post.w / 2 / 3.4,
    stair = [2.9, 1.9, 0.9, 0, -0.9, -1.9, -2.9].map((k, i) =>
      spot(post, k * s, post.h + 0.28 * (3 - Math.abs(3 - i)))
    );
  const homes = [
    { p: sill.at(0.12, 0.13), yaw: 0, look: [8.2, 2.1] },
    { ...slope(-0.98), look: [8.2, 2.1] },
    { ...stair[6], look: [7, 1.5] },
    { ...spot(muzikant, muzikant.w / 2 - 0.09, muzikant.h + 0.06), look: [5, 1] }
  ];
  // (round the eave, not through it)
  const round = oma.loc(1, 0).map((v, i) => (v - [oma.x, oma.z][i]) * 0.4);
  return {
    homes,
    ways: [
      { pts: [homes[0], slope(0.98), slope(0), homes[1]], by: ['leap', 'walk', 'walk'], round },
      { pts: [homes[1], ...stair], by: ['leap', 'hop', 'hop', 'hop', 'hop', 'hop', 'hop'] },
      { pts: [homes[2], homes[3]], by: ['leap'] }
    ]
  };
}

/** the cat on that sill, above grandma's bench, and on the roofs of `houses` (townhouse(), village.js) */
export function sillCat(S, sill, houses) {
  const f = S.figure('dorpskat', PEOPLE3.dorpskat),
    { homes, ways } = roofWays(S, sill, houses),
    off = (CAT.w / 2 - CAT.cx) / CAT.unit, // (the cat sits left of the middle of its card)
    down = (CAT.h - CAT.sill) / CAT.unit;
  f.turns = 0;
  f.still = true;
  let mode = 'sit', // sit | go | proud | purr | lean | hang | climb | wash
    t = 0,
    home = 0, // which of its places it sits on
    dir = 1,
    way = null, // on its way: { pts, by, i, round }
    beat = '', // crouch | air | land | walk
    bt = 0,
    lean = 0, // 0 .. 1: how far it leans over while it is stroked
    stroke = null,
    idle = 0,
    trips = 0,
    slides = 0,
    sharp = 0; // (how long the sharp part of the picture still reaches the roofs)
  const go = m => {
    mode = m;
    t = 0;
  };
  const calm = () => ['sit', 'purr', 'wash', 'proud'].includes(mode);
  /** its feet at p, its card turned by yaw, looking left or right, tipped by `tip` as it climbs (about its feet) */
  const put = ([x, y, z], yaw = 0, face = 1, tip = 0) => {
    const a = tip * face,
      lx = face * off * Math.cos(a) + down * Math.sin(a),
      ly = face * off * Math.sin(a) - down * Math.cos(a);
    f.face = face;
    f.yaw = yaw;
    f.lean = a;
    f.x = x + lx * Math.cos(yaw);
    f.z = z - lx * Math.sin(yaw);
    f.floatY = f.y = y + ly;
  };
  // (on a roof its tail hangs to the outside, clear of the gable)
  const rest = () => put(homes[home].p, homes[home].yaw, home === 3 ? -1 : 1);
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
  /** one tap: on to the next roof. While it is on its way a tap changes nothing */
  const tap = () => {
    if (S.playing() || !calm()) return;
    if (home + dir < 0 || home + dir >= homes.length) dir = -dir;
    const next = homes[home + dir],
      off2 = () => {
        if (!calm()) return;
        const w = ways[Math.min(home, home + dir)];
        way =
          dir > 0 ? { ...w, i: 0 } : { pts: w.pts.slice().reverse(), by: w.by.slice().reverse(), round: w.round, i: 0 };
        home += dir;
        trips++;
        go('go');
        beat = way.by[0] === 'leap' ? 'crouch' : way.by[0] === 'hop' ? 'air' : 'walk';
        bt = 0;
        S.sfx.meow();
      };
    // (where it is going has to be in the picture: else she first walks to where she can see it)
    if (inView(next) || S.riding()) off2();
    else S.walkThen(...next.look, off2, 0.6);
  };
  f.onTap = tap;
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
  /** a moment of the way over the roofs; gives back which drawing */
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
      const b = way.by[way.i];
      beat = b === 'leap' ? 'crouch' : b === 'hop' ? 'air' : 'walk';
      return b === 'leap' ? 2 : b === 'hop' ? 4 : 13;
    };
    if (beat === 'crouch') {
      // down on its belly, its eyes on the other side, and its behind wiggles
      put(A.p, A.yaw, face);
      if (bt > 0.85) {
        beat = 'air';
        bt = 0;
        S.sfx.whoosh();
      }
      return bt > 0.25 && Math.floor(bt * 9) % 2 ? 3 : 2;
    }
    if (beat === 'walk') {
      const k = Math.min(1, bt / (Math.hypot(flat, dy) / 1.25));
      put([A.p[0] + dx * k, A.p[1] + dy * k, A.p[2] + dz * k], A.yaw, face, Math.atan2(dy, flat) * 0.8);
      return k >= 1 ? on() : 13 + (Math.floor(bt * 7) % 2);
    }
    if (beat === 'air') {
      const hop = by === 'hop',
        secs = hop ? 0.36 : 0.6 + Math.hypot(flat, dy) * 0.13,
        high = hop ? 0.14 : 0.3 + flat * 0.12,
        k = Math.min(1, bt / secs),
        out = way.round && (A === homes[0] || B === homes[0]) ? Math.sin(k * Math.PI) : 0;
      put(
        [
          A.p[0] + dx * k + out * (way.round?.[0] || 0),
          A.p[1] + dy * k + 4 * high * k * (1 - k),
          A.p[2] + dz * k + out * (way.round?.[1] || 0)
        ],
        mix(A.yaw, B.yaw, k),
        face,
        Math.max(-0.6, Math.min(0.6, Math.atan2(dy + 4 * high * (1 - 2 * k), flat || 0.1) * 0.7))
      );
      if (k >= 1) {
        beat = 'land';
        bt = 0;
        S.sfx.thud(hop ? 0.12 : 0.3);
      }
      return 4;
    }
    // on its front paws first
    put(B.p, B.yaw, face);
    return bt > (by === 'hop' ? 0.12 : 0.24) ? on() : 5;
  };
  return {
    f,
    tap,
    /** (for tests) stroke it by so much, 0 .. 1 */
    stroke(k) {
      if (home) return;
      if (mode !== 'lean') go('lean');
      stroke = { x: 0, y: 0, way: 99, on: true };
      lean = Math.min(1, lean + k);
    },
    unstroke: () => (stroke = null),
    state: () => ({ mode, beat: way ? beat : '', home, dir, trips, lean, slides, frame: f.frame }),
    busy: () => !calm() && mode !== 'lean',
    step({ dt }) {
      t += dt;
      // (the picture stays as it is, only the sharp part reaches the roofs while the cat is out there: else it is an orange blur)
      if (home || mode === 'go') sharp = 4;
      if ((sharp -= dt) > 0 && Math.hypot(S.girl.x - f.x, S.girl.z - f.z) < 14) S.lens({ range: 3.5 });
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
              : sill.at(mix(0.12, 0.45, back), 0.13);
        put([x, y + dip, z], 0, leans ? -1 : 1);
      }
      f.setFrame(fr);
    }
  };
}
