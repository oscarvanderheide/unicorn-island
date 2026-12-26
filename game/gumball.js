// The gumballs of the tower at the end of the fair's street (fair-street.js draws it, fair-play.js puts the two together).
//   the crank     a tap on the tower: its big crank goes round, click click click, and a gumball drops out of the hatch and rolls
//                 round the teacups to where she is. They are real little balls (dog.js ball): they roll, bounce off things,
//                 and walking into one nudges it along. At most six lie about; a seventh puffs the oldest away
//   a gumball     a tap on one: she picks it up, chews (munch munch), and blows a bubble of its colour, bigger and bigger,
//                 until it lifts her off her feet; she floats a moment, POP, and down she comes with a giggle
import { E, piece, ink } from './cut.js';
import { ball } from './dog.js';

const GUMS = ['#E8505B', '#F2C14E', '#5DBB63', '#4FA3D8', '#F4A6C4', '#9B72E8'];
const LIGHT = ['#F59AA0', '#FBE39A', '#A6E3A0', '#A8D4EE', '#FBD3E2', '#CBB6F2'];

/** one gumball, rolling about: a frame per colour */
const GUM = {
  w: 56,
  h: 56,
  frames: GUMS.length,
  size: 0.42,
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

/** `tower`: { at: [x, z], hatch: how far before it they come out, turn(k): its crank, 0 .. 1 round }; `round`: [x, z, r], what they roll
 *  round on their way to her. In the set's measure, the ground at height y */
export function gumballs(S, tower, round, y = 0) {
  const { girl, sfx } = S,
    [x, z] = tower.at,
    [mx, mz] = S.at([x, z + tower.hatch]),
    [cx, cz] = S.at(round),
    R = round[2];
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
    turn = -1,
    cranks = 0,
    chews = 0,
    pops = 0,
    next = 0,
    gum = null,
    popAt = 0;
  const drop = () => {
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
    // out of the hatch, and round the cups on the side where she is
    b.x = mx;
    b.z = mz;
    b.lift = 0.5;
    b.drop = 0;
    b.way = { side: girl.x < cx ? -1 : 1, a: 0, v: 3.4 };
    b.f.g.visible = true;
    sfx.pop();
  };
  /** one step along its way: down out of the hatch, round the cups, and off towards her */
  const travel = (b, dt) => {
    const w = b.way,
      a0 = Math.atan2(mx - cx, cz - mz),
      // (the angle from the north, to the side she is on; past the front it lets go)
      her = Math.abs(Math.atan2(girl.x - cx, cz - girl.z)),
      end = Math.min(2.75, Math.max(0.9, her - 0.12)),
      r0 = cz - mz;
    b.drop -= 9.8 * dt;
    b.lift = Math.max(0, b.lift + b.drop * dt);
    if (b.lift === 0 && b.drop < -1.5) {
      b.drop *= -0.45;
      sfx.thud(0.3);
    }
    w.a += (w.v / R) * dt;
    const r = r0 + (R - r0) * Math.min(1, w.a / 0.5),
      a = a0 + w.side * w.a,
      nx = cx + Math.sin(a) * r,
      nz = cz - Math.cos(a) * r;
    b.roll -= (nx - b.x) / 0.2;
    if (Math.floor(w.a / 0.45) !== Math.floor((w.a - (w.v / R) * dt) / 0.45)) sfx.tick();
    [b.x, b.z] = [nx, nz];
    Object.assign(b.f, { x: b.x, z: b.z, lift: b.lift, tilt: b.roll, face: 1 });
    if (w.a < end) return;
    b.way = null;
    const dx = girl.x - b.x,
      dz = girl.z - b.z,
      d = Math.hypot(dx, dz) || 1;
    // (it comes to lie a step before her)
    b.kick(dx, dz, Math.min(5.5, Math.max(0.8, (d - 0.8) * 1.9)), 0.8);
  };
  const crank = () => {
    if (turn >= 0) return;
    turn = 0;
    cranks++;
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
    if (mode || S.playing() || !b.out || b.way) return;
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
  const spots = { kauwgomautomaat: [x, y + 1.76, z + 0.4] };
  const api = {
    crank,
    spots,
    state: () => ({
      cranks,
      chews,
      pops,
      out: pool.filter(b => b.out).length,
      mode,
      bubble: bub.g.visible,
      lift: girl.lift || 0,
      gums: pool.filter(b => b.out).map(b => [b.x, b.z, !!b.way])
    }),
    tapGum: i => {
      const b = pool.filter(q => q.out)[i];
      if (b) tapGum(b);
    },
    step({ dt }) {
      if (turn >= 0) {
        const was = turn;
        turn += dt / 1.1;
        if (Math.floor(was * 5) !== Math.floor(turn * 5)) sfx.click();
        tower.turn(Math.min(1, turn));
        if (turn >= 1) {
          turn = -1;
          tower.turn(0);
          drop();
        }
      }
      for (const b of pool) {
        if (b.out) b.way ? travel(b, dt) : b.step(dt);
        b.f.g.visible = b.out;
      } // (the island rising shows every figure it has: what waits unseen is hidden again here)
      if (mode !== 'chew') bub.g.visible = false;
    }
  };
  return api;
}
