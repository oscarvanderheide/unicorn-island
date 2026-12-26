// Her tools: things of the adventure that are hers for good once she has them (the stage keeps which: S.gear).
//   snorkel   flippers and a snorkel. With them, light water (a pond, the pool under the waterfall) can be walked into,
//             and she swims: up to her shoulders in it, the mask on, slower. The dark sea stays shut
//   (the hookshot is gone, 2026-11-29: the gap in the beach bridge is leapt by the baby unicorn, leapGap)
// A tool is given in a moment of its own (give): it flies up from where it was, she holds it over her head, stars.
// The cards are drawn here; the stage wears the mask on her (paper.js), the sets say where each tool is found and used.
import { THREE, paper } from './kit.js';
import { P, C, E, S, piece, ink, line } from './cut.js';
import { FIGS } from './figures.js';
import { bubbleOver } from './bubble.js';
import { leapIdea } from './leapidea.js';

export const SNORKEL = {
  w: 120,
  h: 150,
  frames: 1,
  size: 0.72,
  thing: true,
  draw(g) {
    piece(g, '#ef7d57', C(92, 100, 92, 34, 6.5));
    piece(g, '#ef7d57', C(92, 100, 74, 108, 6));
    piece(g, '#fbf3e6', C(92, 34, 92, 22, 8.5), 0.5); // the tube, its bend to her mouth, its white top
    piece(
      g,
      '#4f93a5',
      P([
        [16, 62],
        [26, 52],
        [74, 52],
        [84, 62],
        [84, 84],
        [74, 94],
        [26, 94],
        [16, 84]
      ])
    ); // the mask
    piece(
      g,
      '#cfeaf0',
      P([
        [24, 64],
        [30, 59],
        [70, 59],
        [76, 64],
        [76, 82],
        [70, 87],
        [30, 87],
        [24, 82]
      ]),
      0.4
    );
    ink(
      g,
      '#ffffff',
      P([
        [30, 64],
        [44, 62],
        [36, 72]
      ])
    );
  }
};
export const FLIPPERS = {
  w: 150,
  h: 90,
  frames: 1,
  size: 0.26,
  thing: true,
  draw(g) {
    for (const [x, c] of [
      [40, '#9ed9cf'],
      [104, '#7fbcc0']
    ]) {
      piece(
        g,
        c,
        P([
          [x - 8, 14],
          [x + 8, 14],
          [x + 26, 70],
          [x + 10, 78],
          [x, 70],
          [x - 10, 78],
          [x - 26, 70]
        ])
      );
      line(g, '#5f9fae', 2.4, [
        [x, 28],
        [x, 66]
      ]);
    }
  }
};
/** The mermaid tail (set-diepzee.js: in the chest the claw lifts out of the wreck; the walrus opens it on the jetty).
 *  With it the open sea is hers to swim in, and her unicorn's (paper.js: seaAt). Mint, scales printed on, a lilac fin */
export const TAIL = {
  w: 130,
  h: 200,
  frames: 1,
  size: 0.95,
  thing: true,
  draw(g) {
    piece(
      g,
      '#7fc8bf',
      S([
        [36, 14],
        [94, 14],
        [98, 60],
        [86, 108],
        [74, 142],
        [60, 150],
        [52, 138],
        [44, 100],
        [32, 56]
      ])
    );
    // the scales: little arcs printed in rows
    for (let r = 0; r < 6; r++)
      for (let i = 0; i < 4 - (r > 3 ? 1 : 0); i++) {
        const x = 46 + i * 13 + (r % 2) * 6 + r * 2.2,
          y = 34 + r * 18;
        ink(g, '#a6ddd4', E(x, y, 5.5, 4));
        ink(g, '#7fc8bf', E(x, y - 2.5, 5.5, 3.5));
      }
    // the waistband: a row of golden shells
    piece(
      g,
      '#E6B748',
      P([
        [34, 12],
        [96, 12],
        [96, 22],
        [34, 22]
      ]),
      0.6
    );
    for (let i = 0; i < 4; i++) ink(g, '#CF9C35', E(44 + i * 14, 17, 3, 3));
    // the fin, two lobes
    piece(
      g,
      '#BBA6EA',
      S([
        [66, 138],
        [100, 156],
        [114, 186],
        [86, 178],
        [64, 160]
      ])
    );
    piece(
      g,
      '#BBA6EA',
      S([
        [60, 138],
        [58, 162],
        [36, 186],
        [20, 176],
        [42, 150]
      ])
    );
    line(g, '#9d88d2', 2, [
      [70, 152],
      [96, 172]
    ]);
    line(g, '#9d88d2', 2, [
      [56, 152],
      [36, 174]
    ]);
  }
};
/** The tail's fin as it flicks up out of the water behind her while she swims in the sea (paper.js). Frame 0 up and
 *  spread, frame 1 tipped over */
export const TAILFIN = {
  w: 160,
  h: 150,
  frames: 2,
  size: 0.8,
  thing: true,
  draw(g, f) {
    g.save();
    g.translate(2, 12);
    if (f === 1) {
      g.translate(65, 104);
      g.rotate(0.45);
      g.translate(-65, -104);
    }
    piece(g, '#7fc8bf', C(65, 108, 65, 70, 13, 9));
    piece(
      g,
      '#BBA6EA',
      S([
        [68, 72],
        [96, 52],
        [112, 22],
        [86, 30],
        [66, 54]
      ])
    );
    piece(
      g,
      '#BBA6EA',
      S([
        [62, 72],
        [34, 52],
        [18, 22],
        [44, 30],
        [64, 54]
      ])
    );
    line(g, '#9d88d2', 2, [
      [70, 62],
      [94, 38]
    ]);
    line(g, '#9d88d2', 2, [
      [60, 62],
      [36, 38]
    ]);
    g.restore();
  }
};
/** The moment a tool becomes hers. Made while the set is built (a card cannot be made later): gift(S, name, spec) gives
 *  back give(from, done). `from`: [x, y, z] in the world, where it comes up from. It flies up and over to her, she holds
 *  it over her head, stars; `done` when it is over. She is busy meanwhile (a toy of its own). */
// (`fanfare`: a thing the story turns on gets the game's fanfare as she holds it up, the others their soft chime)
export function gift(S, name, spec, fanfare = false) {
  const { girl, sfx } = S,
    f = S.figure(name, spec);
  f.g.visible = false;
  return (from, done, landing = null) => {
    let t = 0,
      rang = false;
    f.g.visible = true;
    f.x = from[0];
    f.z = from[2];
    f.floatY = f.y = from[1];
    const toy = {
      look: [girl.x, girl.z],
      step(dt) {
        t += dt;
        const top = S.head(),
          k = Math.min(1, t / 0.9),
          e = k * k * (3 - 2 * k);
        f.x = from[0] + (top.x - from[0]) * e;
        f.z = from[2] + (top.z + 0.05 - from[2]) * e;
        f.floatY = f.y = from[1] + (top.y + 0.14 - from[1]) * e + Math.sin(k * Math.PI) * 1.1;
        girl.view = 'front';
        girl.poseName = k > 0.7 ? 'up' : null;
        if (!rang && k >= 1) {
          rang = true;
          if (fanfare) sfx.song('fanfare', 'trumpet');
          else sfx.chime();
          S.confetti(top.x, top.y + 0.5, top.z, ['#f2a7c0', '#b9a3e8', '#9fd8d0', '#eac15a'], 22, S.starGeo, 2.8);
        }
        if (landing && t > 2.05) {
          const u = Math.min(1, (t - 2.05) / 0.65);
          f.x += (landing[0] - f.x) * u;
          f.z += (landing[1] - f.z) * u;
          f.floatY = f.y = f.y * (1 - u * u);
        }
        if (t > 2.7) {
          f.g.visible = false;
          girl.poseName = null;
          S.stopPlay();
          if (done) done();
        }
      }
    };
    S.play(toy);
  };
}

/** A gap in a bridge that runs north-south: the planks are gone between z0 and z1 (the set's measure; `x` the bridge's
 *  middle, `deck` its height). Red and white tape is tied across each lip. Too far to step over, but not for her baby
 *  unicorn (Oscar, 2026-11-29, the story without the hookshot): a tap on the tape and she climbs on, the baby crouches
 *  and leaps over in a big arc with her on its back, lands with a thud, and she slides off. Both ways, every time. Before
 *  the egg has hatched she looks at the gap and thinks of the baby (a bubble): that is who will get her over.
 *  (`mend(planks)` lays the planks for the tests' walk-everywhere check.) */
export function leapGap(S, x, z0, z1, deck, planks, wreck) {
  const { girl, uni, sfx } = S,
    [wx, wa] = S.at([x, z0]),
    wb = S.at([x, z1])[1],
    mid = (wa + wb) / 2;
  const wall = S.wall(x, (z0 + z1) / 2, 0.95, (z1 - z0) / 2 - 0.05),
    tape = new THREE.Group();
  S.root.add(tape);
  for (const z of [z0 - 0.12, z1 + 0.12]) {
    {
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(1.8, 1.1, 0.7),
        new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
      );
      hit.position.set(x, deck + 0.55, z);
      hit.userData.live = true;
      tape.add(hit);
    } // (a finger's worth round the thin tape: an invisible box to tap)
  }
  const think = bubbleOver(
    S,
    'gedachte-baby-kloof',
    { w: FIGS.baby.w, h: FIGS.baby.h, draw: g => FIGS.baby.draw(g, 0), frames: 1, size: 0.5, coat: true },
    0,
    1.1
  );
  // (Oscar, 2026-11-30: the red and white tape across the lips was annoying, the leap far too big, and riding up to the gap
  // nothing happened. No tape now: walking or riding into the lip is enough, a tap on the gap still works; the leap is a
  // small hop over; riding, the baby leaps straight away and she stays on its back)
  let mode = null,
    t = 0,
    from = 0,
    to = 0,
    dir = 1,
    crossings = 0,
    wishes = 0,
    mended = false,
    rode = false,
    nudge = 0;
  const seat = () => (uni.spec && uni.spec.seat) || [0.44, 0.46, 0.36, 0.12];
  const put = (z, up, k) => {
    // the baby at z, `up` above the deck; she on its back (k: how far she has climbed on)
    const [sSide, , , sAlong] = seat();
    uni.busy = true;
    uni.walking = false;
    uni.view = 'side';
    uni.face = dir;
    uni.x = wx;
    uni.z = z;
    uni.lift = up;
    girl.view = 'side';
    girl.face = dir;
    girl.poseName = k > 0.5 ? 'ride' : 'up';
    girl.x = wx + dir * sAlong * k;
    girl.z = z - 0.06;
    girl.lift = (sSide + up) * k + Math.sin(k * Math.PI) * 0.35;
  };
  const toy = {
    look: [wx, mid],
    step(dt) {
      t += dt;
      if (mode === 'come') {
        // (the baby trots up to her at the lip first: it was a little way behind her, and does not jump to her side)
        const d = Math.hypot(wx - uni.x, from - uni.z);
        uni.busy = true;
        if (d < 0.05 || t > 3) {
          mode = 'on';
          t = 0;
        } else {
          const st = Math.min(d, dt * 2.4);
          uni.x += ((wx - uni.x) / d) * st;
          uni.z += ((from - uni.z) / d) * st;
          uni.walking = true;
          if (Math.abs(wx - uni.x) > 0.05) uni.face = Math.sign(wx - uni.x);
          return;
        }
      }
      if (mode === 'on') {
        const k = Math.min(1, t / 0.45);
        put(from, 0, k);
        if (k >= 1) {
          mode = 'crouch';
          t = 0;
        }
        return;
      }
      if (mode === 'crouch') {
        const k = Math.min(1, t / 0.35);
        put(from, -0.06 * Math.sin(k * Math.PI), 1);
        if (k >= 1) {
          mode = 'leap';
          t = 0;
          sfx.neigh();
          sfx.swish(2);
        }
        return;
      }
      if (mode === 'leap') {
        const k = Math.min(1, t / 0.75),
          e = k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k);
        put(from + (to - from) * e, Math.sin(k * Math.PI) * 0.55, 1);
        if (k >= 1) {
          mode = 'land';
          t = 0;
          sfx.thud();
          S.confetti(wx, deck + 0.3, to, ['#f4a6c4', '#fbf5ea', '#f2c65c'], 12, S.starGeo, 2);
        }
        return;
      }
      if (mode === 'land') {
        const k = Math.min(1, t / 0.3);
        put(to, -0.07 * Math.sin(k * Math.PI), 1);
        // As the baby settles, slide off the saddle onto the planks beside her.
        if (!rode) {
          girl.x += (wx - dir * 0.55 - girl.x) * k;
          girl.z += (to + dir * 0.15 - girl.z) * k;
          girl.lift = girl.lift * (1 - k) + 0.18 * Math.sin(k * Math.PI);
          if (k > 0.5) girl.poseName = 'up';
        }
        if (k >= 1) {
          crossings++;
          mode = null;
          uni.lift = 0;
          uni.busy = false;
          if (rode) {
            girl.x = wx;
            girl.z = to + dir * 0.15;
            S.stopPlay();
            S.remount();
            return;
          } // (she came riding: she rides on)
          girl.lift = 0;
          girl.poseName = null;
          sfx.hop();
          S.stopPlay();
        }
      }
    }
  };
  // (the first time, coming from the meadow, it is the baby's idea: leapidea.js)
  const idea =
    wreck &&
    leapIdea(S, {
      wx,
      wa,
      wb,
      deck,
      wreck,
      put: (z, up, k) => {
        dir = 1;
        put(z, up, k);
      },
      over() {
        to = wb + 0.75;
        dir = 1;
        t = 0.15;
        mode = 'land';
        S.play(toy);
      }
    });
  const go = side => {
    if (S.playing() || mode) return;
    rode = S.riding();
    if (!side && idea?.due()) {
      idea.start();
      return;
    }
    // (over it before the baby ever had its idea, from the beach: then there is nothing left to suggest)
    if (!S.gear.sawLeap) S.gear.sawLeap = true;
    from = side ? wb + 0.7 : wa - 0.7;
    to = side ? wa - 0.75 : wb + 0.75;
    dir = side ? -1 : 1;
    mode = rode ? 'crouch' : 'come';
    t = 0;
    S.play(toy);
    sfx.hop();
    if (rode) put(from, 0, 1);
  };
  const tap = () => {
    if (S.playing() || mended) return;
    const side = girl.z < mid ? 0 : 1,
      lip = side ? wb + 0.7 : wa - 0.7;
    if (S.quest.stage !== 'baby' || uni.away) {
      wishes++;
      S.walkThen(
        wx,
        lip,
        () => {
          girl.face = 1;
          think.show(2.8, girl);
        },
        1.4
      );
      return;
    } // (no baby yet: she thinks of who will get her over)
    S.walkThen(wx, lip, () => go(side), 1.4);
  };
  S.tap(tape, tap);
  if (wreck) S.tap(wreck.group, tap);
  return {
    toy,
    tap,
    mend() {
      mended = true;
      if (wreck) wreck.group.visible = false;
      wall[2] = 0;
      if (planks) planks.visible = true;
    },
    state: () => ({ crossings, wishes, wishing: think.on(), mended, busy: !!mode, idea: idea?.busy() || null }),
    step({ dt, time }) {
      think.step(dt);
      if (wreck) {
        idea.step(dt);
        // (the loose board fell the first time; for the next round's baby it lies there again)
        if (!idea.busy()) S.gear.sawLeap ? wreck.done() : wreck.back();
        wreck.step(dt, time);
      }
      // walking or riding into a lip, pushing on over the gap: over she goes (before the baby, she thinks of it)
      if (mended || mode || S.playing() || Math.abs(girl.x - wx) > 0.9) {
        nudge = 0;
        return;
      }
      const p = S.pushing(),
        side = girl.z > mid ? 1 : 0,
        edge = side ? wb : wa;
      // (the first time she need not push on: near the hole is enough)
      if (!side && edge - girl.z < 1.9 && !S.flying() && idea?.due()) return go(0);
      const near = side ? girl.z - edge < 1.15 && girl.z > edge : edge - girl.z < 1.15 && girl.z < edge;
      nudge = near && (side ? p[1] < -0.6 : p[1] > 0.6) ? nudge + dt : 0;
      if (nudge > 0.25) {
        nudge = 0;
        if (S.quest.stage !== 'baby' || uni.away) {
          if (!think.on()) {
            wishes++;
            think.show(2.8, girl);
          }
        } else go(side);
      }
    }
  };
}
