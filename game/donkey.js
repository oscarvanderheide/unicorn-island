// The farm's donkey (docs/islands/wei.md, "Just to play"). It carries the bales in, and here it stands by the big round one west of the
// rabbits' hill (seek.js: the same bale her sister hides behind) and eats from it. A tap, a step further every time:
//   1  it looks round, turns its back and kicks: the bale rolls up the rabbits' hill, nearly to the top, comes back, and
//      bumps into its bottom
//   2  harder: over the top and down the far side. It trots after it, noses it up the hill, and it rolls home by itself
//   3  hardest of all: it misses, and sits down on its bottom. Then the bale rolls against it, all by itself
// She may push the bale about as well: then the donkey first brings it back. In a game of hide and seek it only brays, and in the
// evening it sleeps standing up.
import { E, S as Sh, C, U, piece, ink, line, eye } from './cut.js';
import { HILL } from './bunnyhill.js';

const PI = Math.PI,
  FUR = '#A89C97',
  FUR2 = '#8F837F',
  PALE = '#F1E8DA',
  MANE = '#5C4C48',
  HOOF = '#4B3D3D',
  DARK = '#33262E',
  MOUTH = '#8a4a52',
  STRAW = '#E3C461';
const arc = (x, y, r, a, b) =>
  Array.from({ length: 9 }, (_, i) => [
    x + Math.cos(a + ((b - a) * i) / 8) * r,
    y + Math.sin(a + ((b - a) * i) / 8) * r
  ]);

/** ears: 0 up, 1 back (it kicks, it brays), 2 hanging out sideways */
function head(g, x, y, rot, { ears = 0, shut = false, mouth = 'smile', flip = false } = {}) {
  g.save();
  g.translate(x, y);
  if (flip) g.scale(-1, 1);
  g.rotate(rot);
  const ear = (ex, ey, a, col) => {
    g.save();
    g.translate(ex, ey);
    g.rotate(a);
    piece(
      g,
      col,
      Sh([
        [-7, 4],
        [-12, -24],
        [-6, -50],
        [0, -57],
        [6, -50],
        [11, -24],
        [7, 4]
      ])
    );
    ink(g, '#E8BFC0', E(0, -26, 4.5, 18));
    g.restore();
  };
  const a = [
    [0.22, -0.16],
    [-0.95, -1.2],
    [1.9, -1.9]
  ][ears];
  ear(4, -20, a[0], FUR2);
  piece(g, FUR, U(E(0, 0, 29, 27), E(16, 8, 24, 19)));
  piece(g, PALE, E(28, 14, 19, 15.5, 0.15), 0.5);
  ear(-13, -19, a[1], FUR);
  // a tuft between the ears
  piece(g, MANE, U(E(-4, -26, 9, 7), E(5, -23, 7, 6)), 0.5);
  if (shut) line(g, DARK, 2.6, arc(8, -5, 6, 0.15 * PI, 0.85 * PI));
  else {
    ink(g, PALE, E(8, -4, 10, 10));
    eye(g, 9, -4, 5.6);
  }
  ink(g, 'rgba(240,120,150,.35)', E(-3, 11, 7, 5));
  ink(g, '#9C8A84', E(37, 9, 2.6, 2.2));
  if (mouth === 'smile') line(g, MOUTH, 2.2, arc(29, 18, 6, 0.15 * PI, 0.8 * PI));
  if (mouth === 'oh') ink(g, MOUTH, E(31, 21, 4.5, 5));
  if (mouth === 'bray') {
    ink(g, MOUTH, E(29, 21, 11, 7));
    ink(g, '#FCF8F1', E(29, 16.5, 7, 2.2));
  }
  if (mouth === 'chew') {
    line(g, MOUTH, 2.2, arc(29, 18, 6, 0.1 * PI, 0.6 * PI));
    for (const [dx, dy] of [
      [16, 2],
      [18, 10],
      [12, 16]
    ])
      piece(g, STRAW, C(38, 20, 38 + dx, 20 + dy, 1.8), 0.3);
  }
  g.restore();
}

function draw(g, f) {
  const sw = f === 1 ? 1 : f === 2 ? -1 : 0,
    kick = f === 5,
    sits = f === 6;
  const leg = (x, y, x2, y2, col) => {
    piece(g, col, C(x, y, x2, y2, 11, 8.5));
    const a = Math.atan2(y2 - y, x2 - x);
    piece(
      g,
      HOOF,
      C(x2 + Math.cos(a) * 3, y2 + Math.sin(a) * 3, x2 + Math.cos(a) * 9, y2 + Math.sin(a) * 9, 9, 9.5),
      0.4
    );
  };
  const tail = (x, y, x2, y2) => {
    piece(g, FUR2, C(x, y, x2, y2, 4), 0.4);
    piece(g, MANE, E(x2, y2 + 6, 7, 12, 0.2), 0.4);
  };
  const trunk = (x, y, rot) => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    piece(g, FUR, U(E(0, 0, 64, 38), E(-36, -4, 32, 34)));
    ink(g, PALE, E(2, 32, 44, 13));
    // the dark cross every donkey has over its shoulders
    line(g, MANE, 6, [
      [-52, -30],
      [-20, -38],
      [20, -38],
      [44, -30]
    ]);
    line(g, MANE, 6, [
      [30, -36],
      [27, -18],
      [28, -4]
    ]);
    g.restore();
  };
  const neck = (x, y, x2, y2) => {
    const dx = x2 - x,
      dy = y2 - y,
      l = Math.hypot(dx, dy);
    // (the mane first, standing up along the back of the neck)
    piece(
      g,
      MANE,
      U(...[0.2, 0.45, 0.7, 0.95].map(k => E(x + dx * k + (dy / l) * 17, y + dy * k - (dx / l) * 17, 9, 10))),
      0.5
    );
    piece(g, FUR, C(x, y, x2, y2, 23, 17));
  };
  if (kick) {
    // on its forelegs, both hind legs straight out behind it
    leg(168, 158, 176, 210, FUR2);
    leg(78, 112, 28, 82, FUR2);
    tail(76, 86, 60, 52);
    trunk(122, 130, 0.42);
    leg(82, 120, 26, 108, FUR);
    leg(156, 162, 158, 212, FUR);
    neck(172, 140, 204, 126);
    head(g, 212, 124, 0.28, { ears: 1, mouth: 'smile', shut: true });
    return;
  }
  if (sits) {
    tail(62, 196, 30, 206);
    leg(148, 150, 160, 208, FUR2);
    trunk(112, 158, -0.72);
    // the hind legs out in front of it
    leg(92, 194, 142, 210, FUR);
    leg(142, 150, 140, 206, FUR);
    neck(148, 122, 166, 92);
    head(g, 176, 80, -0.05, { ears: 2, mouth: 'oh' });
    return;
  }
  leg(70, 158, 70 + sw * 11, 210, FUR2);
  leg(154, 158, 154 - sw * 11, 210, FUR2);
  tail(50, 122, 34 - sw * 3, 158);
  trunk(110, 140, 0);
  leg(84, 162, 84 - sw * 11, 212, FUR);
  leg(168 - 6, 160, 164 + sw * 11, 212, FUR);
  if (f === 3 || f === 9) {
    neck(160, 128, 190, 116);
    head(g, 202, f === 3 ? 122 : 112, f === 3 ? 0.35 : 0.2, { mouth: 'chew' });
  } else if (f === 4) {
    neck(158, 126, 168, 88);
    head(g, 158, 80, 0, { flip: true });
  } else if (f === 7) {
    neck(160, 126, 184, 84);
    head(g, 194, 74, -0.55, { ears: 1, mouth: 'bray', shut: true });
  } else if (f === 8) {
    neck(160, 128, 190, 108);
    head(g, 200, 110, 0.4, { ears: 2, shut: true });
  } else {
    neck(160, 126, 186, 88);
    head(g, 196, 80, 0);
  }
}
export const DONKEY = {
  w: 260,
  h: 232,
  frames: 10,
  size: 1.42,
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

/** o: { bale: () => the card of the bale by the rabbits' hill (seek.js: `roll`, `seeking`), or undefined while it is not there yet } */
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
    way = null;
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
    if (mode) return void (f.hopV = 1.2);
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
        : mode === 'look' || mode === 'watch' || mode === 'wind'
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
