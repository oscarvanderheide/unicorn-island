// The farm's donkey (docs/islands/wei.md, "Just to play"). It carries the bales in, and here it stands by the big round one west of the
// rabbits' hill (seek.js: the same bale her sister hides behind) and eats from it. A tap, a step further every time:
//   1  it looks round, turns its back and kicks: the bale rolls up the rabbits' hill, nearly to the top, comes back, and
//      bumps into its bottom
//   2  harder: over the top and down the far side. It trots after it, noses it up the hill, and it rolls home by itself
//   3  hardest of all: it misses, and sits down on its bottom. Then the bale rolls against it, all by itself
// She may push the bale about as well: then the donkey first brings it back. In a game of hide and seek it only brays, and in the
// evening it sleeps standing up. Its foal, and what the two do for each other: foal.js.
import { E, S as Sh, C, U, piece, ink, line, eye } from './cut.js';
import { HILL } from './bunnyhill.js';

const PI = Math.PI,
  DARK = '#33262E',
  MOUTH = '#8a4a52',
  STRAW = '#E3C461';
/** its colours; the foal has its own (foal.js) */
const GREY = { fur: '#ABA09C', fur2: '#8F837F', pale: '#F6EEE2', mane: '#5C4C48', hoof: '#4B3D3D', nose: '#8d7a76' };
const arc = (x, y, r, a, b) =>
  Array.from({ length: 9 }, (_, i) => [
    x + Math.cos(a + ((b - a) * i) / 8) * r,
    y + Math.sin(a + ((b - a) * i) / 8) * r
  ]);

/** A donkey's head, its middle at (x, y), `k` times as big. ears: [far, near], how far each is turned (0 straight up);
 *  look: open, shut, wide; mouth: smile, oh, bray, chew; flip: it looks the other way */
export function donkeyHead(g, u, x, y, rot, k, { ears = [0.3, -0.24], look = 'open', mouth = 'smile', flip = false } = {}) {
  g.save();
  g.translate(x, y);
  if (flip) g.scale(-1, 1);
  g.rotate(rot);
  g.scale(k, k);
  const ear = (ex, ey, a, col) => {
    g.save();
    g.translate(ex, ey);
    g.rotate(a);
    piece(
      g,
      col,
      Sh([
        [-8, 6],
        [-16, -20],
        [-13, -44],
        [0, -58],
        [13, -44],
        [16, -20],
        [8, 6]
      ])
    );
    ink(g, '#EFC3C6', E(0, -24, 7, 18));
    g.restore();
  };
  ear(7, -20, ears[0], u.fur2);
  piece(g, u.fur, U(E(0, 0, 32, 30), E(15, 9, 25, 21)));
  // the pale nose, and the pale ring every donkey has round its eye
  piece(g, u.pale, E(25, 15, 22, 17, 0.12), 0.5);
  ink(g, u.pale, E(8, -5, 12.5, 12.5));
  ear(-13, -20, ears[1], u.fur);
  // its fringe, over its forehead
  piece(g, u.mane, U(E(-9, -29, 9, 8), E(1, -27, 10, 9), E(9, -21, 7, 7)), 0.5);
  if (look === 'shut') line(g, DARK, 3, arc(9, -6, 7, 0.12 * PI, 0.88 * PI));
  else {
    eye(g, 9, -5, look === 'wide' ? 9 : 7.4);
    ink(g, '#fff', E(6.4, -1.4, 1.7, 1.7));
  }
  ink(g, 'rgba(240,120,150,.42)', E(-4, 12, 8.5, 6));
  ink(g, u.nose, U(E(38, 9, 2.8, 2.3), E(30, 7.5, 2.4, 2)));
  if (mouth === 'smile') line(g, MOUTH, 2.4, arc(27, 17, 7, 0.12 * PI, 0.85 * PI));
  if (mouth === 'oh') ink(g, MOUTH, E(30, 22, 4.5, 5));
  if (mouth === 'bray') {
    ink(g, MOUTH, E(27, 22, 12, 8));
    ink(g, '#FCF8F1', E(27, 16.8, 7, 2.2));
  }
  if (mouth === 'chew') {
    line(g, MOUTH, 2.4, arc(27, 18, 6, 0.1 * PI, 0.6 * PI));
    for (const [dx, dy] of [
      [16, 0],
      [18, 8],
      [12, 14]
    ])
      piece(g, STRAW, C(36, 21, 36 + dx, 21 + dy, 1.8), 0.3);
  }
  g.restore();
}
/** a short leg with its hoof, from (x, y) to where the hoof stands */
export function donkeyLeg(g, u, x, y, x2, y2, far, r = 13) {
  const a = Math.atan2(y2 - y, x2 - x),
    c = Math.cos(a),
    s = Math.sin(a);
  piece(g, far ? u.fur2 : u.fur, C(x, y, x2 - c * 6, y2 - s * 6, r, r * 0.82));
  piece(g, u.hoof, C(x2 - c * 2, y2 - s * 2, x2 + c * 2, y2 + s * 2, r * 0.86, r * 0.92), 0.4);
}

const EARS = { up: [0.3, -0.24], back: [-0.8, -1.1], out: [1.75, -1.8] };
function pose(g, f) {
  const u = GREY,
    sw = f === 1 ? 1 : f === 2 ? -1 : 0,
    leg = (x, y, x2, y2, far = false) => donkeyLeg(g, u, x, y, x2, y2, far),
    head = (x, y, rot, o) => donkeyHead(g, u, x, y, rot, 1.24, o);
  const tail = (x, y, x2, y2) => {
    piece(g, u.fur2, C(x, y, x2, y2, 4.5), 0.4);
    piece(g, u.mane, E(x2, y2 + 6, 8.5, 13, 0.2), 0.4);
  };
  const trunk = (x, y, rot) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    piece(g, u.fur, U(E(0, 0, 62, 42), E(-28, -2, 36, 39)));
    ink(g, u.pale, E(4, 34, 44, 15));
    // the dark cross every donkey has over its shoulders
    line(g, u.mane, 7, [
      [-48, -32],
      [-20, -41],
      [20, -40],
      [44, -30]
    ]);
    line(g, u.mane, 7, [
      [22, -39],
      [18, -20],
      [20, -6]
    ]);
    g.restore();
  };
  // (hardly any neck: the mane stands up between its back and its ears)
  const neck = (x, y, x2, y2) => {
    const dx = x2 - x,
      dy = y2 - y,
      l = Math.hypot(dx, dy) || 1;
    piece(g, u.mane, U(...[0.1, 0.5, 0.9].map(k => E(x + dx * k + (dy / l) * 24, y + dy * k - (dx / l) * 24, 11, 11))), 0.5);
    piece(g, u.fur, C(x, y, x2, y2, 29, 25));
  };
  if (f === 5) {
    // on its forelegs, both hind legs straight out behind it
    leg(164, 168, 172, 212, true);
    leg(86, 122, 34, 92, true);
    tail(78, 104, 62, 66);
    trunk(124, 142, 0.4);
    leg(88, 134, 30, 122);
    leg(150, 172, 152, 214);
    neck(168, 152, 186, 142);
    head(194, 142, 0.2, { ears: EARS.back, look: 'shut' });
    return;
  }
  if (f === 6) {
    // on its bottom, its hind legs out in front of it
    tail(56, 198, 28, 208);
    leg(142, 164, 156, 212, true);
    trunk(106, 164, -0.66);
    leg(92, 200, 138, 212);
    leg(134, 164, 132, 210);
    neck(136, 134, 148, 114);
    head(160, 98, -0.05, { ears: EARS.out, look: 'wide', mouth: 'oh' });
    return;
  }
  leg(74, 176, 74 + sw * 12, 211, true);
  leg(146, 176, 146 - sw * 12, 211, true);
  tail(50, 134, 32 - sw * 3, 166);
  trunk(108, 152, 0);
  leg(88, 180, 88 - sw * 12, 213);
  leg(158, 178, 160 + sw * 12, 213);
  if (f === 3 || f === 9) {
    neck(148, 142, 172, 134);
    head(188, f === 3 ? 140 : 132, f === 3 ? 0.22 : 0.1, { mouth: 'chew' });
  } else if (f === 4) {
    neck(146, 140, 150, 116);
    head(142, 102, 0, { flip: true });
  } else if (f === 7) {
    neck(148, 140, 166, 116);
    head(178, 98, -0.5, { ears: EARS.back, mouth: 'bray', look: 'shut' });
  } else if (f === 8) {
    neck(148, 142, 170, 134);
    head(184, 136, 0.3, { ears: EARS.out, look: 'shut' });
  } else {
    neck(148, 140, 168, 118);
    head(180, 103, 0);
  }
}
const draw = (g, f) => {
  g.save();
  g.translate(7, 2);
  pose(g, f);
  g.restore();
};
export const DONKEY = {
  w: 276,
  h: 242,
  frames: 10,
  size: 1.48,
  still: true,
  draw,
  does: [
    'stands',
    'walks',
    'walks',
    'eats straw',
    'looks round',
    'kicks',
    'sits on its bottom',
    'brays',
    'asleep on its feet',
    'chews'
  ]
};

const GAP = 1.14, // from the bale's middle to its own
  STRAWS = ['#e3c461', '#d6b24f', '#f0dc94'];

/** o: { bale: () => the card of the bale by the rabbits' hill (seek.js: `roll`, `seeking`), or undefined while it is not there yet; busy: () => is it left alone just now } */
export function donkey(S, o) {
  const { sfx } = S,
    [ox, oz] = S.at([0, 0]),
    f = S.figure('ezeltje', DONKEY);
  let bale = null,
    roll = null,
    hx = 0,
    hz = 0,
    mode = null, // look, wind, kick, watch, bump, miss, fetch, nose, wait, back, bray
    t = 0,
    turn = 0,
    which = 0,
    n = 0,
    idle = 0,
    stuck = 0,
    all = 0, // seconds of this whole joke
    awake = 0,
    way = null,
    looks = 0; // seconds it looks round at its foal
  const to = m => {
    mode = m;
    t = n = 0;
    way = null;
  };
  const once = (k, when, fn) => {
    if (n === k && t >= when) {
      n++;
      fn();
    }
  };
  const at = () => roll.state().at;
  const spot = () => [hx - GAP + ox, hz + 0.04 + oz];
  /** on its way to (x, z), round what stands there; true once it is there */
  const walk = (x, z, v, dt) => {
    if (!way || Math.hypot(way.x - x, way.z - z) > 0.25) way = { x, z, pts: [...S.wayFor(f, x, z), [x, z]] };
    const [px, pz] = way.pts[0],
      dx = px - f.x,
      dz = pz - f.z,
      d = Math.hypot(dx, dz);
    f.walking = true;
    if (d < 0.07) {
      way.pts.shift();
      if (way.pts.length) return false;
      f.walking = false;
      way = null;
      return true;
    }
    const s = Math.min(d, v * dt);
    f.x += (dx / d) * s;
    f.z += (dz / d) * s;
    if (Math.abs(dx) > 0.08) f.face = Math.sign(dx);
    return false;
  };
  const bray = () => {
    sfx.heehaw();
    f.hopV = 1.4;
  };
  f.onTap = () => {
    if (S.playing()) return;
    // (and while the foal and the unicorn play it lets the bale be)
    if (mode || o.busy?.()) return void (f.hopV = 1.2);
    if (S.eve() > 0.5) {
      awake = 2.5;
      return sfx.sigh();
    }
    all = 0;
    if (!roll || ['run', 'hide'].includes(bale.seeking())) return to('bray');
    if (!roll.atHome()) return to('fetch');
    which = turn++ % 3;
    to('look');
  };
  f.act = tick => {
    const legs = 1 + (Math.floor(tick / 3) % 2);
    f.tilt = mode === 'wind' ? Math.sin(t * 26) * 0.05 : 0;
    f.setFrame(
      f.walking
        ? legs
        : mode === 'look' || mode === 'watch' || mode === 'wind' || (!mode && looks > 0)
          ? 4
          : mode === 'kick'
            ? 5
            : mode === 'miss'
              ? t < 0.4
                ? 5
                : 6
              : mode === 'bump' || mode === 'bray'
                ? 7
                : mode
                  ? 0
                  : S.eve() > 0.5 && awake <= 0
                    ? 8
                    : idle % 9 < 5
                      ? Math.floor(tick / 6) % 2
                        ? 3
                        : 9
                      : 0
    );
  };
  const STEP = {
    bray() {
      once(0, 0, bray);
      if (t > 1.1) to(null);
    },
    look() {
      f.face = 1;
      if (t > 0.9) {
        f.face = -1;
        to('wind');
      }
    },
    wind() {
      if (t > [0.7, 1.0, 1.7][which]) to(which === 2 ? 'miss' : 'kick');
    },
    kick() {
      once(0, 0.08, () => {
        // straight at the middle of the hill
        const dx = HILL.x - hx,
          dz = HILL.z - hz,
          l = Math.hypot(dx, dz),
          v = which ? 6.6 : 5.2;
        roll.shove((dx / l) * v, (dz / l) * v);
        sfx.thud(1.4);
        f.hopV = 1.2;
        S.confetti(bale.x - 0.4, f.y + 0.7, bale.z + 0.1, STRAWS, 10, undefined, 2);
      });
      if (t > 0.5) to('watch');
    },
    watch(dt) {
      const [x, z] = at(),
        [vx] = roll.speed(),
        // (kept on the hill's middle: a hump sends whatever rolls a little beside it off to the side)
        mid = (HILL.z - z) * 3;
      if (which) {
        // (over the top it goes, however tired it gets)
        if (x < HILL.x + 0.3 && x > HILL.x - 2 && vx < 0.7) roll.shove(0.75, mid);
        else if (vx > 0.2 && x < HILL.x + 2.2) roll.shove(vx, mid);
        // (and not on into the stream)
        else if (x > HILL.x + 2.6 && vx > 0.6) roll.shove(vx * (1 - 8 * dt), 0);
        if (!roll.moving() && t > 0.5) to('fetch');
        return;
      }
      // nearly, nearly ... and back, straight at it
      if (vx > 0 && x > HILL.x - 1.0) roll.shove(Math.max(0, vx - 0.35), mid);
      else if (vx > 0.05) roll.shove(vx, mid);
      if (vx < 0) roll.shove(Math.min(vx, -1.3), (hz - z) * 1.6);
      if (vx < 0.05 && n === 0 && x > hx + 1) {
        n = 1;
        roll.shove(-0.5, 0);
      }
      if (n && x <= hx + 0.05) {
        roll.shove(0, 0);
        roll.to(hx, hz);
        return to('bump');
      }
      if (n && !roll.moving() && t > 1) to('fetch');
    },
    bump(dt) {
      once(0, 0, () => {
        sfx.boing();
        f.hopV = 2.6;
        S.confetti(bale.x - 0.4, f.y + 0.5, bale.z + 0.1, STRAWS, 8, undefined, 1.4);
      });
      if (t < 0.35) f.x -= 1.5 * dt;
      once(1, 0.5, bray);
      if (t > 1.6) to('back');
    },
    miss() {
      once(0, 0.05, () => {
        sfx.swish(3);
        f.hopV = 3;
      });
      once(1, 0.45, () => {
        sfx.thud(1.4);
        S.confetti(f.x, f.y + 0.1, f.z + 0.1, ['#cfd66a', '#b9c25a'], 8, undefined, 1.4);
      });
      // and all by itself, the bale
      if (t > 1.9 && t < 2.6) {
        const k = (t - 1.9) / 0.7;
        roll.to(hx - 0.3 * k * k, hz);
      }
      once(2, 2.6, () => {
        sfx.boing();
        f.hopV = 1.5;
      });
      once(3, 3.0, () => sfx.heehaw());
      if (t > 4.2) to('fetch');
    },
    fetch(dt) {
      const [x, z] = at(),
        d = Math.hypot(hx - x, hz - z);
      if (d < 0.05) return to('back');
      if (walk(x + ox - ((hx - x) / d) * GAP, z + oz - ((hz - z) / d) * GAP, 2.2, dt)) to('nose');
    },
    nose(dt) {
      const [x, z] = at(),
        d = Math.hypot(hx - x, hz - z),
        s = Math.min(d, 1.15 * dt),
        ux = d ? (hx - x) / d : 1,
        uz = d ? (hz - z) / d : 0;
      if (d < 0.02) {
        roll.to(hx, hz);
        return to('back');
      }
      // over the hill's top it rolls home by itself
      if (ux < 0 && x < HILL.x - 0.25 && x > HILL.x - 1.9 && Math.abs(z - HILL.z) < 1.2) {
        roll.shove(-1.0, 0);
        sfx.hop();
        return to('wait');
      }
      // (straight on, or a little to one side round who stands there)
      const a = [0, 1.0, -1.0].find(q =>
        roll.to(x + (ux * Math.cos(q) - uz * Math.sin(q)) * s, z + (uz * Math.cos(q) + ux * Math.sin(q)) * s)
      );
      if (a === undefined) {
        // (somebody in the way: it waits a while)
        f.walking = false;
        stuck += dt;
        if (stuck > 5) to('back');
        return;
      }
      stuck = 0;
      const [bx, bz] = at();
      f.x += (bx + ox - ux * GAP - f.x) * Math.min(1, 8 * dt);
      f.z += (bz + oz - uz * GAP - f.z) * Math.min(1, 8 * dt);
      f.walking = true;
      if (Math.abs(ux) > 0.1) f.face = Math.sign(ux);
    },
    // the foal and the baby unicorn want to kick it (foal.js): it makes room, and looks on
    room(dt) {
      if (walk(hx - 2.9 + ox, hz - 0.35 + oz, 1.7, dt)) f.face = 1;
    },
    wait() {
      f.walking = false;
      const [x, z] = at(),
        [vx] = roll.speed();
      if (roll.moving()) roll.shove(Math.min(vx, -1.2), (hz - z) * 1.6);
      if (x < hx + 0.05 && x > hx - 0.6) {
        roll.shove(0, 0);
        roll.to(hx, hz);
        sfx.thud();
        return to('back');
      }
      if (!roll.moving() && t > 0.3) to('fetch');
    },
    back(dt) {
      if (!walk(...spot(), 1.7, dt)) return;
      f.face = 1;
      idle = 0;
      to(null);
    }
  };
  return {
    f,
    /** for its foal (foal.js): where the bale lies, the bale, and is it home with nobody busy with it */
    baleAt: () => [hx + ox, hz + oz],
    bale: () => bale,
    ready: () => !!roll && !mode && roll.atHome() && !['run', 'hide'].includes(bale.seeking()),
    look: secs => (looks = secs),
    room() {
      all = 0;
      to('room');
    },
    /** they have kicked: over the hill with it, and it is the mother who brings it home */
    kicked() {
      if (mode !== 'room') return;
      which = 1;
      all = 0;
      const dx = HILL.x - hx,
        dz = HILL.z - hz,
        l = Math.hypot(dx, dz);
      roll.shove((dx / l) * 6.6, (dz / l) * 6.6);
      to('watch');
    },
    /** the game is over before they kicked */
    done: () => mode === 'room' && to('back'),
    state: () => ({
      mode,
      which,
      turn,
      t: +t.toFixed(1),
      bale: roll?.state().at,
      why: roll?.state().why,
      home: roll?.atHome()
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      if (!bale) {
        bale = o.bale();
        if (!bale) return;
        roll = bale.roll;
        [hx, hz] = at();
        [f.x, f.z] = spot();
        f.y = S.heightAt(f.x, f.z) ?? 0;
        f.face = 1;
      }
      idle += dt;
      awake -= dt;
      looks -= dt;
      if (!mode) return;
      t += dt;
      all += dt;
      // (never on and on: something keeps it from its bale, and it goes back to its own place)
      if (all > 60 && mode !== 'back') to('back');
      if (all > 75) {
        [f.x, f.z] = spot();
        f.walking = false;
        return to(null);
      }
      STEP[mode](dt);
    }
  };
}
