// The workshop's glitter (docs/islands/regenboog-street.md, "The workshop as a paper barn"): heaps of it on the floor to go through, as the leaves in the forest
// and the hay in the meadow (leafpile.js: the same thing, of glitter).
//   the shaker   a finger takes it along: where it is let go it turns over and pours out a heap. A tap: she carries it over the sheet and shakes out a heap there.
//                What falls comes out of its mouth and straight down, and it stays upside down until the last of it is out
//   a heap       she walks or hops through it, or the pogo stick lands in it: it flies up and comes down round about, to be kicked again
//   on the paper it sticks where it comes down, and goes along with the sheet: rolled up, and round whoever she wraps
import { THREE } from './kit.js';
import { C, E, S as SM, P, piece, ink } from './cut.js';
import { standCard } from './cardfield.js';
import { leafPiles } from './leafpile.js';

export const GLITS = ['#dd9f1f', '#ee5f97', '#3fa7b3', '#8d6ad6'];
const HEAPS = 5, // so many can lie about; then the oldest goes back into the shaker
  MANY = 40;
const clamp = k => Math.max(0, Math.min(1, k)),
  ease = k => ((k = clamp(k)), k * k * (3 - 2 * k)),
  lerp = (a, b, k) => a + (b - a) * k;
const spark = (r, q = 0.42) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4,
      l = i % 2 ? r * q : r;
    return [Math.cos(a) * l, Math.sin(a) * l];
  });

/** a great shaker full of glitter */
const SHAKER = {
  w: 130,
  h: 170,
  draw(g) {
    piece(g, '#dff0f2', SM([[24, 62], [106, 62], [112, 110], [104, 158], [26, 158], [18, 110]]));
    // (what is in it)
    piece(g, '#f2c65c', SM([[21, 96], [50, 88], [82, 98], [110, 90], [111, 118], [103, 153], [27, 153], [19, 118]]), 0.3);
    GLITS.forEach((c, k) => {
      for (let i = 0; i < 6; i++) ink(g, c, P(spark(5 + (i % 2) * 2, 0.5).map(([x, y]) => [x + 30 + ((i * 37 + k * 19) % 74), y + 106 + ((i * 23 + k * 11) % 42)])));
    });
    ink(g, 'rgba(255,255,255,.65)', C(32, 78, 30, 122, 4));
    piece(g, '#ee8fb0', SM([[16, 64], [22, 34], [46, 16], [84, 16], [108, 34], [114, 64]]));
    piece(g, '#d9688f', C(20, 64, 110, 64, 7));
    for (const [x, y] of [[44, 34], [65, 28], [86, 34], [54, 48], [76, 48]]) ink(g, '#8c3f5d', E(x, y, 5, 4));
  }
};

/** `home`: [x, z], where the shaker stands. `spots`: where her own heaps come, by turns. `ok(x, z)`: may a heap or a grain lie there. `onPaper(x, z)`: is that the
 *  sheet. `stick(x, z, col)`: a grain has come down on it. `free(next)`: may she begin (fair-workshop.js) */
export function glitterJar(S, { home, spots, ok, onPaper, stick, free }) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]),
    height = (x, z) => (onPaper(x, z) ? 0.036 : 0.02);
  const heaps = leafPiles(S, Array.from({ length: HEAPS }, () => [home[0], home[1], MANY, 0.95]), height, ok, {
    shape: spark(0.048),
    cols: GLITS,
    away: true,
    tall: 1.8,
    fall: 0.9,
    sound() {
      sfx.rustle(0.4);
      sfx.note([1175, 1319, 1568, 1760][(Math.random() * 4) | 0]);
    },
    land: (x, z, k) => onPaper(x, z) && (stick(x, z, GLITS[k]), true)
  });

  /* ---------------- the shaker ---------------- */
  const pot = new THREE.Group(),
    card = standCard(SHAKER, 1.15, 2.4);
  // (it turns about its middle)
  card.position.y = -0.55;
  pot.userData.live = pot.userData.tapWhenVisible = pot.userData.walkIn = true;
  pot.add(card);
  root.add(pot);
  S.solid({ x: home[0], z: home[1], r: 0.36 });
  let next = 0,
    turn = 0,
    held = null, // { cx, cy, moved, x, z }: a finger has it
    pour = null; // { t, x, z, from }: it turns over there, and flies home
  const EMPTIED = 1.55; // a finger let go of it so long ago, and it flies home
  const stand = () => {
    pot.position.set(home[0], 0.55, home[1]);
    pot.rotation.z = 0;
  };
  stand();
  const POURS = 0.9, // so long it takes to run empty
    TIP = 2.5, // how far it turns over
    LEAN = 2.05, // and in her hands: they have it by its bottom
    MOUTH = 0.52; // from its middle to the holes in its lid
  /** where its mouth is now */
  const mouth = () => {
    const { x, y, z } = pot.position,
      a = pot.rotation.z;
    return [x - Math.sin(a) * MOUTH, y + Math.cos(a) * MOUTH, z];
  };
  /** its middle, so that tipped over towards `s` (-1 left, 1 right) its mouth is right above `x` */
  const over = (x, s, tip = TIP) => x - s * Math.sin(tip) * MOUTH;
  const heapAt = (x, z) => {
    heaps.put(next++ % HEAPS, x, z, mouth, POURS);
    sfx.rustle(0.5);
  };
  /** the nearest place to (x, z) where a heap can lie, on the line back to where the shaker stands */
  const near = (x, z) => {
    for (let k = 0; k < 1; k += 0.05) {
      const p = [lerp(x, home[0], k), lerp(z, home[1], k)];
      if ([[0, 0], [0.5, 0], [-0.5, 0], [0, 0.35], [0, -0.35]].every(([a, b]) => ok(p[0] + a, p[1] + b))) return p;
    }
    return [home[0] - 0.9, home[1]];
  };
  const shake = () => {
    if (held || pour || !free(shake)) return;
    S.walkThen(
      ox + home[0] - 0.75,
      oz + home[1] - 0.1,
      () => {
        if (held || pour || !free(null)) return;
        const from = [girl.x - ox, girl.z - oz],
          to = spots[turn++ % spots.length],
          s = to[0] < from[0] ? -1 : 1,
          // (she stands beside the spot, a little behind it, and holds it out before her)
          stand2 = [to[0] - s * 1.28, to[1] - 0.12],
          GO = Math.max(0.5, Math.hypot(stand2[0] - from[0], stand2[1] - from[1]) / 3.2),
          TAKE = 0.35,
          THERE = TAKE + GO,
          TURNED = THERE + 0.35,
          EMPTY = TURNED + POURS + 0.25;
        let t = 0,
          n = 0,
          poured = false;
        const toy = {
          walks: false,
          touch: () => true,
          step(dt) {
            t += dt;
            const k = clamp((t - TAKE) / GO);
            girl.x = ox + lerp(from[0], stand2[0], k);
            girl.z = oz + lerp(from[1], stand2[1], k);
            girl.view = 'side';
            girl.face = t < TAKE ? 1 : s;
            girl.poseName = t < EMPTY ? 'hold' : null;
            toy.walks = k > 0 && k < 1;
            const h = S.hand(),
              // (upright before her while she walks, clear of her face; then over, and shaken)
              tip = ease((t - THERE) / 0.35) - ease((t - EMPTY + 0.1) / 0.3),
              wag = t > TURNED && t < TURNED + POURS ? Math.sin((t - TURNED) * 22) : 0,
              up = ease(t / TAKE),
              hx = h.x - ox + s * 0.36,
              hy = h.y + 0.08;
            if (t < EMPTY + 0.2) {
              pot.position.set(
                lerp(lerp(home[0], hx, up), over(to[0], s, LEAN), tip),
                lerp(lerp(0.55, hy, up), h.y + 0.24, tip) + wag * 0.04,
                lerp(home[1], lerp(h.z - oz + 0.06, to[1], tip), up)
              );
              pot.rotation.z = -s * (LEAN * tip + wag * 0.08);
            }
            if (!poured && t > TURNED - 0.05) {
              poured = true;
              heapAt(to[0], to[1]);
            }
            if (n < 4 && t > TURNED + n * 0.24) sfx.note([880, 988, 1175, 1319][n++]);
            if (t < EMPTY + 0.2) return;
            // (and home it flies by itself)
            pour = { t: EMPTIED, x: to[0], z: to[1], s, from: pot.position.toArray(), done: true, flies: true };
            S.stopPlay();
          }
        };
        S.play(toy);
      },
      0.6
    );
  };
  S.tap(pot, shake, 'glitter');
  S.drag(pot, {
    start(cx, cy) {
      if (S.playing() || pour) return false;
      held = { cx, cy, moved: false, x: home[0], z: home[1] };
      return true;
    },
    move(cx, cy) {
      if (!held) return;
      if (!held.moved && Math.hypot(cx - held.cx, cy - held.cy) < 12) return;
      if (!held.moved) sfx.rustle(0.3);
      held.moved = true;
      const p = S.groundAt(cx, cy);
      if (p) [held.x, held.z] = [Math.max(8, Math.min(22, p[0] - ox)), Math.max(10, Math.min(21.4, p[1] - oz))];
    },
    end() {
      const q = held;
      held = null;
      if (!q) return;
      if (!q.moved) return shake();
      const [x, z] = near(q.x, q.z);
      pour = { t: 0, x, z, s: -1, from: pot.position.toArray(), done: false };
    },
    cancel() {
      if (held?.moved) pour = { t: EMPTIED, x: held.x, z: held.z, s: -1, from: pot.position.toArray(), done: true, flies: true };
      held = null;
    }
  });
  const step = dt => {
    if (held?.moved) {
      // (over the finger, not under it; it sways along)
      const p = pot.position,
        was = p.x;
      p.lerp(new THREE.Vector3(held.x, 1.25, held.z), Math.min(1, dt * 16));
      pot.rotation.z = lerp(pot.rotation.z, Math.max(-0.5, Math.min(0.5, (was - p.x) / Math.max(dt, 0.004) / 14)), Math.min(1, dt * 10));
    } else if (pour) {
      const q = pour;
      q.t += dt;
      const back = ease((q.t - EMPTIED) / 0.6),
        // (over the spot, and there it hangs until it is empty; or straight home from where it is)
        here = q.flies ? q.from : [lerp(q.from[0], over(q.x, q.s), ease(q.t / 0.25)), 1.25, lerp(q.from[2], q.z, ease(q.t / 0.25))];
      pot.position.set(lerp(here[0], home[0], back), lerp(here[1], 0.55, back) + Math.sin(back * Math.PI) * 0.7, lerp(here[2], home[1], back));
      if (!q.flies)
        pot.rotation.z = -q.s * TIP * (ease(q.t / 0.3) - ease((q.t - EMPTIED + 0.15) / 0.35)) + (q.t > 0.3 && q.t < 0.3 + POURS ? 0.1 * Math.sin(q.t * 24) : 0);
      else pot.rotation.z *= Math.exp(-dt * 10);
      if (!q.done && q.t > 0.27) {
        q.done = true;
        heapAt(q.x, q.z);
        sfx.note(1175);
      }
      if (q.t >= EMPTIED + 0.6) {
        pour = null;
        stand();
      }
    }
    heaps.step({ dt });
  };
  return {
    pot,
    shake,
    step,
    /** something comes down in it at (x, z) */
    puff: (x, z) => heaps.puff(x, z, 0.8),
    /** a few grains that lie still, to twinkle: [x, y, z] */
    some: heaps.some,
    /** what lies where test(x, z) holds is rolled up with the sheet */
    rolled: heaps.gone,
    clear() {
      heaps.gone(() => true);
      held = pour = null;
      stand();
    },
    state: heaps.count
  };
}
