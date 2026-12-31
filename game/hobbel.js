// The rocking unicorn in the girls' bedroom (set-huis.js), in the free corner left of Anna's bed (Oscar: "some space on the
// left for some piece of furniture ... im sure u come up with something"). A paper card: a white unicorn with a rainbow mane
// and tail and a pink saddle, on wooden rockers. Like the swing in the village it is a little real thing to learn:
//   a tap on it          she walks over and climbs on (her riding pose)
//   a tap on or near her  a push the way it rocks, one per swing: tapping in rhythm rocks it high (from still: forward)
//   a tap further off     she hops off
//   the arrows, the stick  push left and right: with the rocking it adds, against it it brakes; at the top of a big rock it neighs
//   ✕, Space, Enter       while it rocks: it brakes to a stop; when it is still: she hops off
// The empty unicorn rocks on by itself and settles
// It rocks on its rockers: turning about the middle of their curve, so it rolls a little as it tips, as a real one does.
import { E, S, C, P, U, piece, ink } from './cut.js';

const WOOD = '#C98B54',
  WOOD2 = '#A9703F',
  BODY = '#FBF5EA',
  SHADE = '#E9DFF2',
  GOLD = '#EBC35E',
  GOLD2 = '#C9993A',
  SADDLE = '#F4A6C4',
  SADDLE2 = '#DC7FA6';
const MANE = ['#F2879B', '#F7D76A', '#9ED9A0', '#7CC4EE', '#BBA6EA'];
/** the card: 220 x 180 drawing units, facing right */
export const HOBBEL = {
  w: 220,
  h: 180,
  frames: 1,
  size: 1.0,
  thing: true,
  draw(g) {
    // the far legs (in the shade), then the rockers
    for (const [x0, x1] of [
      [84, 66],
      [140, 158]
    ])
      piece(g, WOOD2, C(x0, 104, x1, 152, 5.5, 5), 0.5);
    piece(
      g,
      WOOD,
      S([
        [10, 140],
        [60, 160],
        [110, 166],
        [160, 160],
        [210, 140],
        [212, 150],
        [162, 172],
        [110, 178],
        [58, 172],
        [8, 150]
      ]),
      0.8
    );
    ink(
      g,
      WOOD2,
      S([
        [30, 156],
        [110, 172],
        [190, 156],
        [190, 159],
        [110, 175],
        [30, 159]
      ])
    );
    // the tail: rainbow strands swinging out behind
    MANE.forEach((c, i) =>
      piece(
        g,
        c,
        S([
          [66, 86 + i * 2],
          [44, 84 + i * 5],
          [26, 98 + i * 6],
          [34, 104 + i * 6],
          [52, 96 + i * 4],
          [66, 94 + i * 2]
        ]),
        0.5
      )
    );
    // the near legs, a white body with a lilac shade under the belly
    for (const [x0, x1] of [
      [78, 56],
      [146, 168]
    ]) {
      piece(g, BODY, C(x0, 104, x1, 152, 7.5, 6.5), 0.7);
      piece(g, GOLD, E(x1, 151, 7.5, 4.5), 0.5);
    }
    piece(g, BODY, E(110, 98, 52, 24));
    ink(g, SHADE, E(110, 110, 40, 9));
    // the neck and the head, looking right
    piece(
      g,
      BODY,
      S([
        [136, 102],
        [134, 74],
        [152, 40],
        [172, 30],
        [182, 48],
        [166, 70],
        [160, 100]
      ])
    );
    piece(g, BODY, U(E(178, 42, 22, 15, 0.35), E(196, 54, 13, 11)));
    ink(g, '#F6C9D6', E(200, 56, 4, 3));
    piece(
      g,
      BODY,
      P([
        [164, 30],
        [168, 12],
        [176, 30]
      ]),
      0.6
    );
    ink(
      g,
      '#F6C9D6',
      P([
        [167, 28],
        [168, 18],
        [173, 28]
      ])
    ); // the ear
    piece(
      g,
      GOLD,
      P([
        [176, 30],
        [190, 2],
        [184, 33]
      ]),
      0.8
    );
    ink(
      g,
      GOLD2,
      U(
        P([
          [178, 24],
          [186, 18],
          [187, 21],
          [179, 27]
        ]),
        P([
          [181, 14],
          [188, 9],
          [188, 12],
          [182, 17]
        ])
      )
    ); // the horn
    // the mane down the back of the neck, a tuft over the forehead
    [
      [160, 28],
      [152, 40],
      [146, 54],
      [141, 68],
      [138, 82]
    ].forEach(([x, y], i) => piece(g, MANE[i], E(x, y, 9, 8), 0.5));
    piece(g, MANE[4], E(170, 26, 7, 6), 0.5);
    // the eye (a happy closed arc would read as asleep: an open dot with a glint), a pink cheek
    ink(g, '#33262e', E(184, 40, 3.4, 4));
    ink(g, '#fff', E(185.2, 38.6, 1.2, 1.2));
    ink(g, 'rgba(240,120,140,.45)', E(190, 52, 6, 4));
    // the handle through the neck, the saddle with a golden edge
    piece(g, WOOD, C(144, 62, 176, 58, 3.6), 0.6);
    piece(g, WOOD2, E(176, 58, 4.5, 4.5), 0.5);
    piece(
      g,
      SADDLE,
      S([
        [86, 78],
        [110, 84],
        [134, 76],
        [138, 86],
        [128, 104],
        [92, 104],
        [82, 88]
      ]),
      0.7
    );
    ink(
      g,
      SADDLE2,
      S([
        [92, 98],
        [128, 98],
        [126, 104],
        [94, 104]
      ])
    );
    ink(g, GOLD, E(110, 84, 22, 2.4));
  }
};
/** where she sits on it, in drawing units */
const SEAT = [108, 80];

/** the rocking unicorn at (x, z) in the set's measure */
export function rocker(S0, x, z, wait, name = 'hobbel') {
  const { girl, sfx } = S0,
    f = S0.figure(name, HOBBEL),
    [wx, wz] = S0.at([x, z]),
    [ux, uz] = S0.at(wait); // wait: where her unicorn waits meanwhile, beside it (not in front)
  const K = 22,
    DAMP = 0.8,
    PUSH = 4.5,
    TAP = 1.0,
    MAX = 0.34,
    R = 0.55; // R: the rockers' curve, how far it rolls as it tips
  let th = 0,
    om = 0,
    mode = null,
    t = 0,
    bigAt = -9,
    rocks = 0,
    from = null,
    braking = false,
    stopAt = -9,
    pushed = 0,
    taps = 0;
  f.x = wx;
  f.z = wz;
  f.face = 1;
  f.view = 'side';
  const seat = () => {
    // her seat in the world as the card is now: tipped by th about its foot
    const sx = (SEAT[0] / HOBBEL.w - 0.5) * f.W,
      sy = (1 - SEAT[1] / HOBBEL.h) * f.H,
      c = Math.cos(th),
      s = Math.sin(th);
    return [f.x + sx * c - sy * s, (f.lift || 0) + sx * s + sy * c];
  };
  const place = () => {
    f.lean = th;
    f.lift = R * (1 - Math.cos(th));
    f.x = wx + R * (th - Math.sin(th));
  };
  const toy = {
    look: [wx + 0.6, wz + 0.3],
    /** a finger or a click while she rides (Oscar: "a tap on her should push. a tap further away should make us get off"):
     *  on her or near her it is a push the way it rocks, one per swing, so tapping in rhythm builds it up and tapping fast does
     *  no more; further off in the room she hops off. (The keys and the stick still push left and right; ✕, Space and down
     *  brake, then get off) */
    get off() {
      return mode === 'rock'
        ? () => {
            braking = false;
            mode = 'off';
            t = 0;
            from = [girl.x, girl.lift];
          }
        : null;
    },
    tip: {},
    touch() {
      if (mode !== 'rock') return true;
      const dir = Math.abs(om) > 0.15 ? Math.sign(om) : -1; // (from still: forward, over its head)
      if (dir !== pushed) {
        om += dir * TAP * Math.cos(th) ** 2;
        pushed = dir;
        taps++;
      }
      return true;
    },
    step(dt, inp) {
      t += dt;
      {
        const u = S0.uni;
        if (u && !u.away && mode !== 'off') {
          // her unicorn trots to its spot beside the rocking unicorn and watches
          u.busy = true;
          const dx = ux - u.x,
            dz = uz - u.z,
            d = Math.hypot(dx, dz),
            s = Math.min(d, 2.4 * dt);
          if (d > 0.05) {
            u.x += (dx / d) * s;
            u.z += (dz / d) * s;
            u.walking = true;
            u.face = Math.sign(dx) || u.face;
          } else {
            u.walking = false;
            u.face = -1;
          }
        }
      }
      if (mode === 'on') {
        // a hop up onto the saddle
        const k = Math.min(1, t / 0.35),
          [sx, sy] = seat();
        girl.x = from[0] + (sx - from[0]) * k;
        girl.z = from[1] + (wz + 0.04 - from[1]) * k;
        girl.lift = sy * k + Math.sin(k * Math.PI) * 0.3;
        girl.poseName = k > 0.5 ? 'ride' : null;
        girl.view = 'side';
        girl.face = 1;
        if (k >= 1) {
          mode = 'rock';
          braking = false;
          pushed = 0;
          sfx.hop();
        }
        return;
      }
      if (mode === 'rock') {
        const calm = Math.abs(th) < 0.08 && Math.abs(om) < 0.6;
        if (pushed && Math.sign(om) === -pushed && Math.abs(om) > 0.15) pushed = 0; // it swung back: the next tap may push again
        // getting off: only once it is calm (Oscar: tapping to push, she came off far too easily). While it rocks, a tap on
        // her (or ✕, Space, Enter) brakes it to a stop instead; the next one, now it is still, hops her off
        if (inp.act) {
          if (calm && !braking && t - stopAt > 0.5) {
            mode = 'off';
            t = 0;
            from = [girl.x, girl.lift];
            return;
          }
          braking = true;
        }
        if (braking && calm) {
          braking = false;
          stopAt = t;
        } // (and a moment's pause: quick taps brake it, they do not throw her off too)
        const drive = braking ? 0 : -inp.x * PUSH * Math.cos(th) ** 2,
          was = th; // (right tips her forward, over its head: Oscar, the other way felt backwards)
        om += (-K * Math.sin(th) - (braking ? 7 : DAMP) * om + drive) * dt;
        th += om * dt;
        if (Math.abs(th) > MAX) {
          th = Math.sign(th) * MAX;
          om *= -0.3;
          sfx.thud();
        }
        if (Math.sign(was) !== Math.sign(th) && Math.abs(om) > 1.6) {
          rocks++;
          sfx.swish(Math.abs(om) * 0.8);
        }
        if (Math.abs(th) > 0.28 && Math.abs(om) < 0.5 && t - bigAt > 2.2) {
          bigAt = t;
          sfx.neigh();
        } // at the top of a big rock
        place();
        const [sx, sy] = seat();
        girl.x = sx;
        girl.z = wz + 0.04;
        girl.lift = sy;
        girl.lean = th;
        girl.poseName = 'ride';
        girl.view = 'side';
        girl.face = 1;
        return;
      }
      if (mode === 'off') {
        // a hop down in front of it
        const k = Math.min(1, t / 0.3);
        girl.x = from[0] + (wx + 0.1 - from[0]) * k;
        girl.z = wz + 0.04 + 0.62 * k;
        girl.lift = from[1] * (1 - k) + Math.sin(k * Math.PI) * 0.25;
        girl.lean = 0;
        girl.poseName = null;
        if (k >= 1) {
          girl.lift = 0;
          sfx.thud();
          mode = null;
          const u = S0.uni;
          if (u) u.busy = false;
          S0.stopPlay();
        }
      }
    }
  };
  const board = () => {
    if (S0.playing()) return;
    S0.walkThen(
      wx + 0.1,
      wz + 0.66,
      () => {
        if (S0.playing()) return;
        mode = 'on';
        t = 0;
        from = [girl.x, girl.z];
        S0.play(toy);
      },
      1.0
    );
  };
  f.onTap = board;
  S0.wall(x, z, 0.45, 0.18);
  return {
    board,
    toy,
    /** every frame: empty, it rocks on by itself and settles */
    step({ dt }) {
      if (mode !== 'rock') {
        om += (-K * Math.sin(th) - 1.6 * om) * dt;
        th += om * dt;
        if (Math.abs(th) > MAX) {
          th = Math.sign(th) * MAX;
          om *= -0.3;
        }
      }
      place();
    },
    state: () => ({ mode, th, om, rocks, braking, taps })
  };
}
