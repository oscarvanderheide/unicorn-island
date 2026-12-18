// The gumball machine on the round place in the candy island's middle (Oscar, 2026-11-30: "a large white patch in front of
// the rainbow ... we can add something with nice interactions there because it feels kinda empty"). A big glass globe full
// of gumballs on a red stand, cut from paper.
//   the crank     a tap on the machine, or walking into its front: she turns the crank, click click click, and a gumball
//                 drops out of the chute and rolls off across the place. They are real little balls (dog.js ball): they
//                 roll, bounce off things, and walking into one nudges it along. At most six lie about; a seventh puffs
//                 the oldest away
//   a gumball     a tap on one: she picks it up, chews (munch munch), and blows a bubble of its colour, bigger and bigger,
//                 until it lifts her off her feet; she floats a moment, POP, and down she comes with a giggle
import { E, S as SM, U, P, piece, ink } from './cut.js';
import { ball } from './dog.js';

const GUMS = ['#E8505B', '#F2C14E', '#5DBB63', '#4FA3D8', '#F4A6C4', '#9B72E8'];
const LIGHT = ['#F59AA0', '#FBE39A', '#A6E3A0', '#A8D4EE', '#FBD3E2', '#CBB6F2'];

/** the machine: frames 0-3 are the crank turned a quarter further each */
const MACHINE = {
  w: 220,
  h: 360,
  frames: 4,
  size: 2.0,
  thing: true,
  draw(g, f) {
    // the stand: a red body with a little foot
    piece(
      g,
      '#D9434F',
      SM([
        [58, 236],
        [162, 236],
        [172, 330],
        [48, 330]
      ])
    );
    piece(
      g,
      '#B8323F',
      P([
        [40, 326],
        [180, 326],
        [186, 350],
        [34, 350]
      ]),
      0.5
    );
    ink(
      g,
      'rgba(255,255,255,.25)',
      P([
        [66, 244],
        [80, 244],
        [74, 322],
        [60, 322]
      ])
    );
    // the chute, where the gumball comes out
    piece(g, '#D8DEE4', U(E(110, 312, 20, 12)), 0.5);
    ink(g, '#6F7880', E(110, 314, 13, 7));
    // the crank: a silver disc and a handle turning round it
    piece(g, '#D8DEE4', E(110, 268, 24, 24), 0.6);
    ink(g, '#B5BEC6', E(110, 268, 15, 15));
    const a = (f * Math.PI) / 2 - Math.PI / 2,
      hx = 110 + Math.cos(a) * 18,
      hy = 268 + Math.sin(a) * 18;
    piece(g, '#EFF3F6', U(E(hx, hy, 8, 8)), 0.4);
    ink(g, '#F4A6C4', E(hx, hy, 4.5, 4.5));
    // the collar under the globe
    piece(
      g,
      '#D9434F',
      P([
        [50, 214],
        [170, 214],
        [164, 240],
        [56, 240]
      ]),
      0.5
    );
    // the glass globe, heaped with gumballs, and its shine
    piece(g, '#EAF6F8', E(110, 128, 94, 92));
    const R = (() => {
      let s = 7;
      return () => (s = (s * 16807) % 2147483647) / 2147483647;
    })();
    for (let row = 0; row < 7; row++)
      for (let i = 0; i < 9; i++) {
        const x = 34 + i * 19 + (row % 2) * 9 + (R() - 0.5) * 4,
          y = 204 - row * 17 + (R() - 0.5) * 4;
        if (Math.hypot((x - 110) / 86, (y - 128) / 84) > 0.94 || y < 96) continue;
        const k = Math.floor(R() * GUMS.length);
        ink(g, GUMS[k], E(x, y, 9.5, 9.5));
        ink(g, 'rgba(255,255,255,.55)', E(x - 3, y - 3.5, 3, 2.2));
      }
    ink(g, 'rgba(255,255,255,.7)', E(70, 82, 16, 30, 0.5));
    ink(g, 'rgba(255,255,255,.5)', E(150, 190, 6, 12, 0.5));
    // the red cap and its knob
    piece(
      g,
      '#D9434F',
      P([
        [60, 46],
        [160, 46],
        [150, 28],
        [70, 28]
      ]),
      0.5
    );
    piece(g, '#E8505B', E(110, 20, 12, 10), 0.4);
    ink(g, 'rgba(255,255,255,.5)', E(106, 16, 4, 3));
  }
};
/** one gumball, rolling about: a frame per colour */
const GUM = {
  w: 56,
  h: 56,
  frames: GUMS.length,
  size: 0.3,
  thing: true,
  draw(g, f) {
    piece(g, GUMS[f], E(28, 28, 21, 21), 0.5);
    ink(g, LIGHT[f], E(24, 24, 12, 12));
    ink(g, 'rgba(255,255,255,.75)', E(21, 20, 5, 3.5, -0.6));
  }
};
/** the bubble she blows: a frame per colour, see-through with a white shine */
const BUBBLE = {
  w: 140,
  h: 140,
  frames: GUMS.length,
  size: 1.05,
  thing: true,
  draw(g, f) {
    piece(g, LIGHT[f], E(70, 70, 62, 60), 0.3);
    ink(g, GUMS[f], E(70, 76, 50, 44));
    ink(g, LIGHT[f], E(66, 66, 40, 36));
    ink(g, 'rgba(255,255,255,.8)', E(46, 42, 14, 8, -0.6));
    ink(g, 'rgba(255,255,255,.55)', E(96, 100, 6, 4, -0.6));
  }
};

/** the machine at (x, z) in the set's measure, the ground at height y */
export function gumballs(S, x, y, z) {
  const { girl, sfx } = S,
    [mx, mz] = S.at([x, z]);
  const m = S.figure('kauwgomautomaat', MACHINE);
  m.x = mx;
  m.z = mz;
  m.floatY = m.y = y;
  m.face = 1;
  S.solid({ x, z, r: 0.45 });
  const FRONT = [mx + 0.5, mz + 0.62]; // (beside its front, so she never hides the machine from us)
  // six gumballs, waiting inside the machine until one is turned out
  const pool = GUMS.map((c, i) => {
    const b = ball(S, x, y, z, c, 'kauwgom' + i, GUM);
    b.f.setFrame(i);
    b.f.g.visible = false;
    b.out = false;
    b.col = i;
    b.at = 0;
    b.f.onTap = () => tapGum(b);
    return b;
  });
  const bub = S.figure('kauwgombel', BUBBLE);
  bub.g.visible = false;
  bub.face = 1;
  let mode = null,
    t = 0,
    cranks = 0,
    chews = 0,
    pops = 0,
    rest = 0,
    wasIn = false,
    lastZ = 0,
    next = 0,
    gum = null,
    from = null,
    popAt = 0;
  // the crank: she turns it, a gumball comes out and rolls off
  const crankToy = {
    look: [mx, mz + 0.5],
    step(dt) {
      const was = t;
      t += dt;
      if (t < 0.25) {
        const k = t / 0.25;
        girl.x = from[0] + (FRONT[0] - from[0]) * k;
        girl.z = from[1] + (FRONT[1] - from[1]) * k;
        girl.walking = true;
        girl.view = 'back';
        return;
      }
      girl.x = FRONT[0];
      girl.z = FRONT[1];
      girl.walking = false;
      girl.view = 'back';
      girl.poseName = 'hold';
      const q = Math.min(3, Math.floor((t - 0.25) / 0.25));
      m.setFrame(q);
      if (Math.floor((was - 0.25) / 0.25) !== Math.floor((t - 0.25) / 0.25) && t < 1.1) sfx.click();
      if (was < 1.1 && t >= 1.1) {
        m.setFrame(0);
        m.hopV = 1;
        drop();
      }
      if (t > 1.35) {
        girl.poseName = null;
        girl.view = 'front';
        mode = null;
        rest = 1;
        S.stopPlay();
      }
    }
  };
  const drop = () => {
    // (the turn that sends the bear's big green gumball rolling drops nothing else: cake-lift.js sets `big`)
    if (api.big) {
      api.big = false;
      return;
    }
    let b = pool.find(q => !q.out);
    if (!b) {
      b = pool.reduce((a, q) => (q.at < a.at ? q : a));
      S.confetti(b.x, y + 0.2, b.z, [GUMS[b.col], LIGHT[b.col], '#fbf5ea'], 10, undefined, 1.6);
    } // (all six out: the oldest puffs away)
    b.col = next;
    // (never green: green is the bear's big gumball, and a small green one to chew was taken for it, Oscar 2026-12-18)
    next = (next + 1) % GUMS.length;
    if (next === 2) next = 3;
    b.f.setFrame(b.col);
    b.out = true;
    b.at = performance.now();
    b.held = null;
    const a = -0.2 - Math.random() * 1.1; // out of the chute on the side away from her, off towards us
    b.x = mx - 0.3;
    b.z = mz + 0.62;
    b.lift = 0.3;
    b.f.g.visible = true; // (just clear of the machine's own solid, or it could not roll)
    b.kick(Math.sin(a), Math.cos(a), 2.2 + Math.random() * 0.9, 1.6);
  };
  const crank = () => {
    if (mode || S.playing()) return;
    mode = 'crank';
    t = 0;
    cranks++;
    from = [girl.x, girl.z];
    S.play(crankToy);
  };
  m.onTap = () => {
    if (mode || S.playing()) return;
    S.walkThen(FRONT[0], FRONT[1], crank, 0.5);
  };
  // a gumball: she chews it and blows a bubble that lifts her off her feet, then pops
  const mouth = () => [girl.x, girl.y + girl.lift + girl.H * 0.6 - (girl.swimY || 0), girl.z + 0.1];
  const chewToy = {
    look: null,
    step(dt) {
      const was = t;
      t += dt;
      girl.walking = false;
      girl.view = 'front';
      if (t < 1.3) {
        girl.poseName = null;
        for (const k of [0.25, 0.65, 1.05])
          if (was < k && t >= k) {
            sfx.munch();
            girl.hopV = 0.9;
          }
        return;
      }
      const k = Math.min(1, (t - 1.3) / 1.7),
        s = 0.06 + 0.94 * (1 - Math.pow(1 - k, 2));
      if (t < popAt) {
        if (was < 1.3) {
          bub.setFrame(gum);
          bub.g.visible = true;
          sfx.whoosh();
        }
        girl.poseName = s > 0.6 ? 'up' : null;
        girl.lift = Math.max(0, (s - 0.6) / 0.4) * 0.75 + (s > 0.6 ? Math.sin(t * 4) * 0.04 : 0);
        bub.g.scale.set(s, s * (1 + Math.sin(t * 9) * 0.03), 1);
        const [bx, by, bz] = mouth();
        bub.x = bx;
        bub.z = bz;
        bub.floatY = bub.y = by - bub.H * s * 0.06; // (the card grows from its foot, which stays at her mouth: the bubble swells up out of it and her face shows)
        return;
      }
      if (was < popAt) {
        bub.g.visible = false;
        pops++;
        (sfx.pop || sfx.boing)();
        S.confetti(bub.x, bub.y, bub.z, [GUMS[gum], LIGHT[gum], '#fbf5ea'], 26, undefined, 3);
      }
      girl.lift = Math.max(0, girl.lift - dt * 3.2);
      if (!girl.lift && !chewToy.down) {
        chewToy.down = true;
        girl.poseName = null;
        girl.hopV = 2.2;
        sfx.hop();
        (sfx.giggle || sfx.peep)();
      }
      if (chewToy.down && t > popAt + 0.9) {
        mode = null;
        S.stopPlay();
      }
    }
  };
  const chew = b => {
    if (mode || S.playing() || !b.out) return;
    b.out = false;
    b.f.g.visible = false;
    b.vx = b.vz = 0;
    gum = b.col;
    mode = 'chew';
    t = 0;
    chews++;
    popAt = 3.0 + Math.random() * 0.5;
    chewToy.down = false;
    chewToy.look = [girl.x, girl.z];
    sfx.peep();
    S.play(chewToy);
  };
  const tapGum = (b, tries = 0) => {
    if (mode || S.playing() || !b.out) return;
    S.walkThen(
      b.x,
      b.z + 0.3,
      () => {
        if (Math.hypot(girl.x - b.x, girl.z - b.z) < 1) chew(b);
        else if (tries < 2) tapGum(b, tries + 1);
      },
      0.5
    );
  };
  const spots = { kauwgomautomaat: [x, y + 1.0, z] };
  const api = {
    big: false,
    m,
    spots,
    state: () => ({
      cranks,
      chews,
      pops,
      out: pool.filter(b => b.out).length,
      mode,
      bubble: bub.g.visible,
      lift: girl.lift || 0,
      gums: pool.filter(b => b.out).map(b => [b.x, b.z])
    }),
    tapGum: i => {
      const b = pool.filter(q => q.out)[i];
      if (b) tapGum(b);
    },
    step({ dt }) {
      for (const b of pool) {
        if (b.out) b.step(dt);
        b.f.g.visible = b.out;
      } // (the island rising shows every figure it has: what waits unseen is hidden again here)
      if (mode !== 'chew') bub.g.visible = false;
      // walking into the machine's front turns the crank, as a tap does (not again straight after, so she can walk on)
      // (walking in, from outside: after a turn she walked off and turned it again, and again, 2026-12-18)
      rest = Math.max(0, rest - dt);
      // (and towards it: off from beside its front she walked across it and turned it again)
      const inFront = girl.z > mz + 0.2 && Math.abs(girl.x - mx) < 0.45 && girl.z - mz < 0.78,
        toward = girl.z < lastZ - 1e-4;
      if (!mode && !rest && girl.walking && !S.playing() && inFront && !wasIn && toward) crank();
      wasIn = inFront;
      lastZ = girl.z;
    }
  };
  return api;
}
