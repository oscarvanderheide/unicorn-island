// Round grandma's bench (Oscar, 2026-12-22: "a unique interaction for each and every character and animal in the game ...
// either funny, cute, meaningful"; docs/islands/dorp-characters-plan.md). The ideas are Claude's, Oscar said go.
//
//   the cat     sits on the sill in grandma's gable, a flower pot beside it. A tap: a paw on the pot, and its eyes on you. Again: it
//               pushes. Again: over the edge, down into grandma's lap; up goes grandma's arm and the pot stands on the sill
//               again, and she has not looked up from her knitting. Stroked with a finger it leans over further and further, slides
//               off, hangs there kicking, scrambles back up and washes a paw as if nothing happened
import { THREE, paper, card, edgeMat } from './kit.js';
import { box } from './village.js';
import { PEOPLE3, PROPS3, CAT } from './people3.js';
import { OMA_POT } from './people.js';

const mix = (a, b, k) => a + (b - a) * k,
  soft = k => k * k * (3 - 2 * k);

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

/** the cat and its flower pot on that sill, above grandma (`oma`, folk.js) */
export function sillCat(S, sill, oma) {
  const f = S.figure('dorpskat', PEOPLE3.dorpskat),
    pot = S.figure('bloempot', PROPS3.bloempot),
    [cx0, cy, cz0] = sill.at(0.3, 0.13),
    off = (CAT.w / 2 - CAT.cx) / CAT.unit, // (the cat sits left of the middle of its card)
    down = (CAT.h - CAT.sill) / CAT.unit;
  f.x = cx0 + off;
  f.z = cz0;
  f.floatY = f.y = cy - down;
  f.turns = 0;
  f.still = true;
  pot.with = f;
  // where the pot stands: at home beside the cat, pushed a little, and with its foot over the edge
  const spot = [sill.at(-0.12, 0.12), sill.at(-0.12, 0.2), sill.at(-0.12, 0.29), sill.at(-0.12, 0.4)];
  let mode = 'sit', // sit | paw | push | fall | lap | lift | back | lean | hang | climb | wash | proud
    t = 0,
    at = 0, // which spot the pot is at
    from = 0,
    lean = 0, // 0 .. 1: how far it leans over while it is stroked
    stroke = null,
    idle = 0,
    look = 0, // (how long the camera still leans in)
    falls = 0,
    slides = 0;
  const go = m => {
    mode = m;
    t = 0;
  };
  const put = ([x, y, z]) => {
    pot.x = x;
    pot.z = z;
    pot.floatY = pot.y = y;
  };
  put(spot[0]);
  const lap = () => {
    const q = oma.f.point(OMA_POT[4]);
    return [q.x, q.y - 0.02, q.z + 0.03];
  };
  /** one tap: the next beat of the joke. While one is going on a tap changes nothing */
  const tap = () => {
    if (S.playing() || !['sit', 'paw', 'wash'].includes(mode)) return;
    const next = () => {
      if (!['sit', 'paw', 'wash'].includes(mode)) return;
      look = 5;
      idle = 0;
      // (grandma busy with her scarf: the pot waits, and it washes a paw)
      if (at === 2 && oma.busy && oma.busy()) return go('wash');
      from = at;
      at = Math.min(3, at + 1);
      go(at === 3 ? 'tip' : 'push');
      S.sfx.tick();
    };
    // (from far off she comes to look first, to a spot beside grandma that hides neither of them)
    if (Math.hypot(S.girl.x - oma.f.x, S.girl.z - oma.f.z) > 3.2) S.walkThen(oma.f.x - 1.3, oma.f.z + 1.1, next, 0.6);
    else next();
  };
  f.onTap = pot.onTap = tap;
  pot.thing = false;
  const v = new THREE.Vector3();
  const over = (cx, cy2) => {
    const p = S.fingerAt(cx, cy2, v.set(f.x, f.y, f.z));
    return p && Math.abs(p.x - cx0) < 0.26 && p.y > cy - 0.12 && p.y < cy + 0.52;
  };
  S.drag(f.g, {
    start(x, y) {
      if (S.playing() || S.riding() || !over(x, y)) return false;
      stroke = { x, y, way: 0, on: false };
      return true;
    },
    move(x, y) {
      if (!stroke) return;
      const d = Math.hypot(x - stroke.x, y - stroke.y);
      stroke.x = x;
      stroke.y = y;
      stroke.way += d;
      if (!stroke.on && stroke.way > 12 && ['sit', 'paw', 'wash'].includes(mode)) {
        stroke.on = true;
        go('lean');
      }
      if (mode === 'lean') {
        look = 4;
        // (one stroke over its back is about forty points: some six of them and it is gone)
        lean = Math.min(1, lean + d / 260);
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
  return {
    f,
    pot,
    tap,
    /** (for tests) stroke it by so much, 0 .. 1 */
    stroke(k) {
      if (mode !== 'lean') go('lean');
      look = 4;
      stroke = { x: 0, y: 0, way: 99, on: true };
      lean = Math.min(1, lean + k);
    },
    unstroke: () => (stroke = null),
    state: () => ({ mode, at, lean, falls, slides, frame: f.frame, pot: [pot.x, pot.y, pot.z] }),
    busy: () => !['sit', 'paw', 'lean', 'wash'].includes(mode),
    step({ dt }) {
      t += dt;
      let fr = 0;
      if (mode === 'sit') {
        // (now and then its eyes shut a moment: a slow blink)
        fr = (idle += dt) % 7 > 6.6 ? 1 : 0;
      } else if (mode === 'push' || mode === 'tip') {
        // first the paw goes out, and it looks at you; then, slowly, still looking at you, it pushes
        const wait = from === 0 ? 0.7 : 0.45,
          secs = 0.9,
          k = soft(Math.max(0, Math.min(1, (t - wait) / secs)));
        const step = Math.round(k * 6) / 6; // (by little shoves, as paper moves)
        const p = spot[from].map((a, i) => mix(a, spot[at][i], step));
        put(p);
        fr = from === 0 ? 2 : k > 0.4 ? from + 2 : from + 1;
        if (mode === 'tip' && k > 0.5) pot.lean = -(k - 0.5) * 0.8;
        if (k >= 1) {
          if (mode === 'tip') {
            go('fall');
            falls++;
            S.sfx.whoosh();
          } else go('paw');
        }
      } else if (mode === 'paw') {
        // it stays like that, paw on the pot, and waits for you. Left alone long enough it lets it be
        fr = at + 1;
        if (t > 12) go('sit');
      } else if (mode === 'fall') {
        fr = t < 0.25 ? 4 : 5;
        const k = Math.min(1, t / 0.62),
          a = spot[3],
          b = lap();
        put([mix(a[0], b[0], k), mix(a[1], b[1], k * k), mix(a[2], b[2], Math.min(1, k * 1.7))]);
        pot.lean = -0.4 - k * (Math.PI * 2 - 0.4);
        if (k >= 1) {
          pot.lean = 0;
          oma.show(4);
          pot.with = oma.f;
          S.sfx.thud(0.6);
          S.confetti(b[0], b[1] + 0.15, b[2] + 0.05, ['#E8709A', '#6FAE62', '#8D6A48'], 6, undefined, 1.2);
          go('lap');
        }
      } else if (mode === 'lap') {
        fr = 5;
        put(lap());
        // (a small bounce as it lands, then quite still: she knits on)
        if (t < 0.24) pot.floatY = pot.y = pot.y + Math.sin((t / 0.24) * Math.PI) * 0.09;
        if (t > 1.3) go('lift');
      } else if (mode === 'lift') {
        fr = t < 0.7 ? 5 : 6;
        const of = t < 0.35 ? 5 : 6;
        oma.show(of);
        const q = oma.f.point(OMA_POT[of]),
          k = soft(Math.max(0, Math.min(1, (t - 0.6) / 0.4)));
        put([mix(q.x, spot[0][0], k), mix(q.y, spot[0][1], k), mix(q.z + 0.03, spot[0][2], k)]);
        if (k >= 1) {
          at = 0;
          pot.with = f;
          S.sfx.click();
          go('proud');
        }
      } else if (mode === 'proud') {
        // the pot is back. The cat looks at it, at you ... and sits there very innocent
        fr = 6;
        oma.show(t < 0.25 ? 6 : t < 0.5 ? 5 : null);
        look = Math.max(look, 2);
        if (t > 1.7) {
          go('sit');
          idle = 0;
        }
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
        look = Math.max(look, 2.5);
        if (t > 1.7) {
          S.sfx.rustle();
          go('climb');
        }
      } else if (mode === 'climb') {
        // up again in three pulls
        fr = t < 0.5 ? 8 + (Math.floor(t * 12) % 2) : 6;
        if (t > 1.1) go('wash');
      } else if (mode === 'wash') {
        // as if nothing happened (a pot half pushed stays where it is)
        fr = Math.floor(t * 3) % 2 ? 7 : t < 2.4 ? 7 : 1;
        if (t > 3) {
          go('sit');
          idle = 0;
        }
      }
      if (mode !== 'push' && mode !== 'tip' && mode !== 'fall') pot.lean = 0;
      // (at the edge while it hangs there it dips with each kick, and it comes up over the sill in steps)
      const dip =
        mode === 'hang'
          ? -0.05 - Math.abs(Math.sin(t * 11)) * 0.02
          : mode === 'climb' && t < 0.5
            ? -0.05 + Math.floor(t * 6) * 0.025
            : 0;
      f.floatY = f.y = cy - down + dip;
      // (stroked it leans away from the pot, to the other side, and that is where it goes down)
      // (and it comes out to the edge, or it leans into the wall)
      const left = fr >= 10,
        down2 = mode === 'hang' || (mode === 'climb' && t < 0.5),
        edge = down2 ? sill.at(0.58, sill.deep + 0.03) : left ? sill.at(0.3, 0.31) : [cx0, cy, cz0];
      f.face = left ? -1 : 1;
      f.x = edge[0] + (left ? -off : off);
      f.z = edge[2];
      f.setFrame(fr);
      if (look > 0) {
        look -= dt;
        if (Math.hypot(S.girl.x - oma.f.x, S.girl.z - oma.f.z) < 4 && !S.playing())
          S.lens({
            span: 6.2,
            tall: 4.6,
            rise: 0.24,
            ax: oma.f.x - 0.5,
            az: oma.f.z + 0.2,
            fx: 0.15,
            fz: 0.15,
            fy: 1,
            ly: 0.35,
            min: 4
          });
      }
    }
  };
}
