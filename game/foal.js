// The donkey's foal (docs/islands/wei.md, "Just to play"): the baby unicorn's playmate. It stands in the grass before its mother.
// A tap, a step further every time, and all of it by itself:
//   1  it kicks like its mother, and goes over flat on its chin
//   2  it tears round her and her bale, all four legs off the ground
//   3  it has had enough, and drinks; she looks round at it
// When she comes by on foot with her baby unicorn, the two play. The first time they meet: nose to nose, and the horn tickles.
// Another game every time, and she walks about freely meanwhile:
//   bale  the foal kicks the bale by itself: nothing. Then both together: over the hill it goes, they run up to see it, and
//         the mother brings it home (donkey.js)
//   roll  on their backs in the grass, all eight legs in the air; a shake, and cheek to cheek
//   hill  who is on top of the rabbits' hill? One is up there, the other comes and noses it off, and down it slides
// She rides off, goes far away, or evening falls, and the game is over. In the evening it sleeps at its mother's feet.
import { FOAL } from './foalcard.js';
import { HILL } from './bunnyhill.js';
import { babyPose } from './figures.js';
import { go } from './farm-jokes.js';

const GRASS = ['#cfd66a', '#b9c25a', '#e6e08a'],
  PETALS = ['#f4a6c4', '#f8dde4', '#e98f8f'],
  HOME = [11.1, 6.9],
  BED = [11.9, 6.1],
  // round its mother and her bale
  RING = { x: 12.6, z: 5.35, rx: 2.35, rz: 1.6 };

/** o: { mother: donkey.js, may: () => may they play now } */
export function foal(S, o) {
  const { girl, sfx } = S,
    { mother } = o,
    W = (x, z) => S.at([x, z]),
    f = S.figure('ezelveulen', FOAL),
    [hx, hz] = W(...HOME);
  [f.x, f.z] = [hx, hz];
  f.face = 1;
  let mode = null, // by itself: kick, zoom, drink, back, bed. With her: hello, play
    t = 0,
    turn = 0,
    shown = null, // its drawing just now, when it does not walk
    a = 0,
    wide = 1,
    awake = 0,
    idle = 0,
    way = null,
    // the baby unicorn, while they play
    u = null,
    pose = null,
    game = null,
    next = 0,
    games = 0,
    armed = true,
    near = 0,
    rest = 0;
  const to = m => {
    mode = m;
    t = 0;
    way = shown = null;
    f.lift = f.tilt = 0;
    f.walking = false;
  };
  /** the moment `at` seconds in, once */
  let was = 0;
  const now = at => was < at && t >= at;
  const squeak = () => {
    sfx.heehee();
    f.hopV = 2.0;
  };
  const grass = (q, n = 8, up = 1.6) => S.confetti(q.x, (q.y || 0) + 0.15, q.z + 0.1, GRASS, n, undefined, up);
  /** c: { f, way }, round what stands there to (x, z); true once it is there */
  const walk = (c, [x, z], v, dt) => {
    if (!c.way || Math.hypot(c.way.x - x, c.way.z - z) > 0.02) c.way = { x, z, pts: [...S.wayFor(c.f, x, z), [x, z]] };
    const p = c.way.pts;
    if (!p.length) return true;
    if (go(S, c.f, ...p[0], v, dt)) p.shift();
    if (p.length) return false;
    c.f.walking = false;
    return true;
  };
  const me = {
    f,
    get way() {
      return way;
    },
    set way(v) {
      way = v;
    }
  };

  /* ---------------- by itself ---------------- */
  const SOLO = {
    kick() {
      // (that is how she does it)
      if (t < 0.7) shown = 4;
      else if (t < 1.2) {
        shown = 0;
        f.tilt = Math.sin(t * 34) * 0.06;
      }
      if (now(1.2)) {
        f.tilt = 0;
        shown = 5;
        f.hopV = 2.6;
        sfx.swish(3);
      }
      if (now(1.65)) {
        shown = 10;
        sfx.thud(1.2);
        grass(f, 12);
      }
      if (now(3.0)) {
        shown = 0;
        f.hopV = 1.8;
        sfx.hop();
      }
      if (now(3.5)) {
        shown = 7;
        squeak();
      }
      if (t > 4.3) to('back');
    },
    zoom(dt) {
      const R = RING,
        on = (b, k) => W(R.x + Math.cos(b) * R.rx * k, R.z + Math.sin(b) * R.rz * k);
      if (a === 0) {
        if (!walk(me, on(2.3, 1), 2.6, dt) && t < 4) return;
        a = 2.3;
        squeak();
      }
      // (she stands on its way: round the outside of her)
      const [x0, z0] = on(a, 1),
        by = Math.hypot(girl.x - x0, girl.z - z0) < 0.95;
      wide += ((by ? 1.4 : 1) - wide) * Math.min(1, dt * 7);
      a += (4.4 * dt) / Math.hypot(Math.sin(a) * R.rx, Math.cos(a) * R.rz);
      const [x, z] = on(a, wide);
      if (Math.abs(x - f.x) > 0.004) f.face = Math.sign(x - f.x);
      f.x = x;
      f.z = z;
      f.walking = true;
      f.lift = Math.abs(Math.sin(t * 7)) * 0.32;
      if (Math.floor(t * 2.2) !== Math.floor((t - dt) * 2.2)) grass(f, 3, 1.1);
      if (a > 2.3 + Math.PI * 4) {
        squeak();
        to('back');
      }
    },
    drink(dt) {
      const m = mother.f;
      if (mother.state().mode) return to('back');
      if (a === 0) {
        if (!walk(me, [m.x - 0.62, m.z + 0.1], 2.2, dt) && t < 6) return;
        a = 1;
        t = 0;
        f.face = 1;
        f.with = m;
        mother.look(4.2);
      }
      shown = 14 + (Math.floor(t * 7) % 2);
      if (now(1.4) || now(2.8)) sfx.munch();
      if (now(3.4)) S.confetti(f.x + 0.3, 1.3, f.z, PETALS, 6, S.heartGeo, 1.2);
      if (t > 4.2) to('back');
    },
    back(dt) {
      if (f.with === mother.f) f.with = undefined;
      if (!walk(me, [hx, hz], 1.8, dt) && t < 14) return;
      f.face = 1;
      idle = 0;
      to(null);
    },
    bed(dt) {
      if (S.eve() < 0.4) return to('back');
      const [bx, bz] = W(...BED),
        seen = S.where() === 'wei' && Math.hypot(girl.x - bx, girl.z - bz) < 15;
      if (!seen) [f.x, f.z] = [bx, bz];
      else if (!shown && !walk(me, [bx, bz], 1.6, dt) && t < 12) return;
      f.walking = false;
      f.face = 1;
      shown = awake > 0 ? 6 : 8;
    }
  };
  f.onTap = () => {
    if (S.playing()) return;
    if (mode === 'bed') {
      awake = 2;
      return sfx.sigh();
    }
    if (mode) return void squeak();
    const what = ['kick', 'zoom', 'drink'][turn++ % 3];
    a = 0;
    wide = 1;
    // (its mother busy with her bale: no room round her, and nothing to drink)
    to(what !== 'kick' && mother.state().mode ? 'kick' : what);
  };
  f.act = tick =>
    f.setFrame(
      f.walking
        ? f.lift > 0.1
          ? 9
          : 1 + (Math.floor(tick / 2) % 2)
        : (shown ?? (mode ? 0 : idle % 8 < 4 ? 3 : idle % 8 < 5 ? 13 : 0))
    );

  /* ---------------- with the baby unicorn ---------------- */
  const uniIn = () => {
    const q = S.uni,
      { act, onTap } = q;
    u = { f: q, act, tap: onTap, way: null };
    q.act = (...b) => (pose && !q.walking && !S.gear.grown ? q.setFrame(babyPose(pose), 'side') : act(...b));
    q.onTap = () => {
      q.hopV = 2.8;
      sfx.neigh();
      return true;
    };
  };
  const uniOut = () => {
    if (!u) return;
    u.f.act = u.act;
    u.f.onTap = u.tap;
    if (!S.riding()) {
      u.f.lift = u.f.tilt = 0;
      u.f.walking = false;
    }
    u = pose = null;
  };
  const stop = () => {
    uniOut();
    game = null;
    armed = false;
    rest = 30;
    mother.done();
    to('back');
  };
  const neigh = (v = 2.8) => {
    u.f.hopV = v;
    sfx.neigh();
  };
  const both = () => {
    neigh(3);
    squeak();
    S.confetti((f.x + u.f.x) / 2, (f.y || 0) + 1.2, f.z, PETALS, 12, S.heartGeo, 1.8);
  };
  /** the steps of a game, one after the other: each (dt) => true when it is done; it finds its own time in `t` */
  const steps = list => {
    let i = 0;
    t = was = 0;
    return dt => {
      // (whatever keeps them, never on and on)
      if (!list[i](dt) && t < 9) return false;
      t = was = 0;
      way = u.way = null;
      f.lift = f.tilt = u.f.lift = u.f.tilt = 0;
      f.walking = u.f.walking = false;
      return ++i >= list.length;
    };
  };
  const walkBoth = (at1, at2, v, dt) => {
    pose = shown = null;
    return [walk(me, at1, v, dt), walk(u, at2, v, dt)].every(Boolean);
  };
  /** down the hill it goes, from where it is to (x, z); k from 0 to 1 */
  const slide = (q, from, [x, z], k) => {
    q.x = from[0] + (x - from[0]) * k * k;
    q.z = from[1] + (z - from[1]) * k * k;
    q.walking = false;
  };
  /** the middle of a bit of open lawn where she does not stand just now */
  const lawn = () => {
    const far = ([x, z]) => Math.hypot(girl.x - x, girl.z - z),
      list = [W(14.4, 7.8), W(12.0, 7.9), W(18.9, 8.5)];
    return list.find(p => far(p) > 2.2) || list.sort((p, q) => far(q) - far(p))[0];
  };
  const hello = () => {
    const [mx, mz] = lawn();
    return steps([
      dt => {
        if (!walkBoth([mx - 0.58, mz], [mx + 0.58, mz], 2.0, dt)) return false;
        f.face = 1;
        u.f.face = -1;
        f.with = u.f;
        return true;
      },
      () => {
        // nose to nose, and the horn tickles
        if (t < 2) {
          shown = 13;
          pose = Math.floor(t / 0.5) % 2 ? 'sniff2' : 'sniff';
        }
        if (now(2)) {
          shown = 6;
          pose = 'start';
          f.hopV = 2.6;
          sfx.heehee();
          grass(f);
        }
        if (now(3.2)) {
          shown = 9;
          pose = null;
          squeak();
        }
        if (now(3.7)) shown = 0;
        if (now(4.0)) neigh();
        if (now(4.8)) both();
        if (t < 5.8) return false;
        f.with = undefined;
        S.gear.foalFriend = true;
        S.save();
        return true;
      }
    ]);
  };
  const GAMES = {
    bale() {
      const [bx, bz] = mother.baleAt(),
        bale = mother.bale(),
        // (she behind it and a little further out, so that both are seen)
        F = [bx - 0.92, bz + 0.5],
        U = [bx - 1.12, bz - 0.62];
      mother.room();
      f.with = u.f;
      return steps([
        dt => {
          if (!walkBoth(F, U, 2.4, dt)) return false;
          f.face = u.f.face = -1;
          return true;
        },
        () => {
          // the foal first, by itself
          f.face = u.f.face = -1;
          if (t < 0.6) f.tilt = Math.sin(t * 34) * 0.06;
          else f.tilt = 0;
          if (now(0.6)) {
            shown = 5;
            f.hopV = 1.6;
            sfx.thud(0.8);
            S.confetti(bx - 0.4, 0.5, bz + 0.1, ['#e3c461', '#f0dc94'], 4, undefined, 1.2);
            pose = 'freeze';
          }
          if (now(1.05)) {
            shown = 10;
            sfx.thud(1.2);
            grass(f, 10);
          }
          if (now(2.3)) {
            shown = 4;
            f.hopV = 1.6;
          }
          return t > 3;
        },
        () => {
          // and now together
          shown = pose = null;
          f.tilt = u.f.tilt = Math.sin(t * 30) * 0.06;
          return t > 1;
        },
        () => {
          if (now(0.02)) {
            shown = 5;
            pose = 'kick';
            f.hopV = u.f.hopV = 1.8;
            sfx.thud(1.6);
            S.confetti(bx - 0.4, 0.7, bz + 0.1, ['#e3c461', '#d6b24f', '#f0dc94'], 16, undefined, 2.2);
            mother.kicked();
          }
          return t > 0.55;
        },
        dt => walkBoth(W(HILL.x - 0.1, HILL.z + 0.45), W(HILL.x - 0.95, HILL.z + 0.1), 3.4, dt),
        () => {
          f.face = u.f.face = 1;
          if (now(0.1)) both();
          if (now(0.9)) neigh(2.2);
          if (now(1.2)) squeak();
          return t > 2 && bale && mother.state().mode !== 'watch';
        },
        // (down again, out of the mother's way)
        dt => walkBoth(W(13.2, 7.6), W(14.4, 7.5), 2.8, dt)
      ]);
    },
    roll() {
      const lie = k => (shown = 11 + (Math.floor(t * 5 + k) % 2)),
        lieU = () => (pose = Math.floor(t * 5) % 2 ? 'back2' : 'back'),
        [mx, mz] = lawn();
      return steps([
        dt => {
          if (!walkBoth([mx - 0.75, mz + 0.05], [mx + 0.7, mz - 0.05], 2.2, dt)) return false;
          f.face = 1;
          u.f.face = -1;
          return true;
        },
        dt => {
          // a good spot; over it goes, and she looks at it with one hoof in the air
          if (t < 0.9) shown = 3;
          else lie(0);
          pose = t < 1.1 ? null : t < 3 ? 'freeze' : null;
          if (now(0.9)) {
            sfx.thud(0.9);
            f.hopV = 1.4;
          }
          if (t > 0.9 && Math.floor(t * 4) !== Math.floor((t - dt) * 4)) grass(f, 3, 1.4);
          if (now(1.8)) sfx.heehee();
          return t > 3.2;
        },
        dt => {
          lie(0);
          lieU();
          if (now(0.02)) {
            sfx.thud(0.9);
            u.f.hopV = 1.4;
          }
          if (now(0.8) || now(2.2)) sfx.giggle();
          if (Math.floor(t * 4) !== Math.floor((t - dt) * 4)) {
            grass(f, 3, 1.4);
            grass(u.f, 3, 1.4);
          }
          return t > 3.4;
        },
        dt => {
          // up, and shake it all out
          if (t < 0.5) {
            shown = pose = null;
            if (now(0.02)) f.hopV = u.f.hopV = 2;
            return false;
          }
          pose = Math.floor(t * 9) % 2 ? 'shake' : 'shake2';
          f.tilt = Math.sin(t * 36) * 0.13;
          if (Math.floor(t * 6) !== Math.floor((t - dt) * 6)) {
            grass(f, 5, 2.2);
            grass(u.f, 5, 2.2);
          }
          return t > 1.7;
        },
        dt => {
          if (!walkBoth([mx - 0.42, mz + 0.05], [mx + 0.4, mz - 0.05], 1.4, dt)) return false;
          f.face = 1;
          u.f.face = -1;
          f.with = u.f;
          return true;
        },
        () => {
          // cheek to cheek
          pose = Math.floor(t * 2.4) % 2 ? 'lean1' : 'rub1';
          shown = 14 + (Math.floor(t * 5) % 2);
          if (now(0.5)) S.confetti((f.x + u.f.x) / 2, (f.y || 0) + 1.2, f.z, PETALS, 12, S.heartGeo, 1.6);
          return t > 2.6;
        },
        () => {
          if (now(0.02)) {
            shown = pose = null;
            both();
          }
          return t > 0.9;
        }
      ]);
    },
    hill() {
      const TOP = W(HILL.x, HILL.z + 0.05),
        BY = W(HILL.x - 1.0, HILL.z + 0.2),
        DOWN1 = W(HILL.x + 1.0, HILL.z + 2.5),
        DOWN2 = W(HILL.x - 1.4, HILL.z + 2.5);
      let from = null;
      /** who comes and noses, and whoever is on top slides off, on its chin or on her back */
      const off = (c, q, end) => () => {
        const mine = c === me;
        if (t < 0.7) {
          if (mine) shown = 13;
          else pose = 'sniff';
          c.f.face = 1;
          q.face = 1;
          from = [q.x, q.z];
          return false;
        }
        if (now(0.7)) {
          sfx.swish(3);
          if (mine) sfx.neigh();
          else sfx.heehee();
        }
        if (mine) pose = 'back';
        else shown = 10;
        const k = Math.min(1, (t - 0.7) / 0.85);
        slide(q, from, end, k);
        if (k < 1 && Math.random() < 0.35) grass(q, 2, 1.1);
        if (now(1.6)) {
          sfx.thud(1.2);
          grass(q, 12, 1.8);
        }
        return t > 1.9;
      };
      const king = (c, wait) => dt => {
        // up on the very top: look at me
        if (!walk(c, TOP, 2.6, dt) && t < 2) return false;
        if (c === me) shown = 7;
        else pose = 'start';
        if (!c.said) {
          c.said = true;
          if (c === me) squeak();
          else neigh(2);
        }
        // (and the other gets up down there)
        if (t > 1.1) {
          if (c === me) pose = null;
          else shown = 0;
        }
        if (t < wait) return false;
        c.said = false;
        return true;
      };
      return steps([
        dt => walkBoth(W(14.6, 7.1), W(13.8, 6.6), 2.8, dt),
        dt => {
          // off! the foal in front
          shown = pose = null;
          const there = walk(me, TOP, 3.8, dt);
          f.lift = f.walking ? Math.abs(Math.sin(t * 9)) * 0.25 : 0;
          return there;
        },
        king(me, 1.7),
        dt => walk(u, BY, 3.4, dt),
        off(u, f, DOWN1),
        king(u, 2.0),
        dt => ((shown = null), walk(me, BY, 3.2, dt)),
        off(me, u.f, DOWN2),
        king(me, 2.0),
        // and in the end there is room for two
        dt => ((pose = null), walk(u, W(HILL.x - 0.85, HILL.z + 0.1), 2.6, dt)),
        () => {
          shown = pose = null;
          f.face = -1;
          u.f.face = 1;
          if (now(0.3)) neigh();
          if (now(0.8)) squeak();
          if (now(1.4)) both();
          return t > 2.3;
        }
      ]);
    }
  };
  const ORDER = ['bale', 'roll', 'hill'];
  const play = () => {
    f.with = undefined;
    const name = ORDER[next++ % 3];
    mode = 'play';
    shown = pose = null;
    way = u.way = null;
    games++;
    // (she has pushed the bale away: another one, then)
    game = GAMES[name === 'bale' && !mother.ready() ? ORDER[next++ % 3] : name]();
  };

  return {
    f,
    /** (for tests) which game comes next */
    next: n => (next = n),
    /** (for tests) by itself: no games */
    alone() {
      armed = false;
      rest = 1e6;
    },
    playing: () => !!u,
    state: () => ({
      mode,
      game: u && mode === 'play' ? ORDER[(next + 2) % 3] : null,
      games,
      turn,
      armed,
      shown,
      pose,
      t: +t.toFixed(1)
    }),
    step({ dt: d }) {
      const dt = Math.min(d, 0.05),
        q = S.uni,
        there = S.where() === 'wei',
        // (the middle of their bit of lawn)
        [cx, cz] = W(13.4, 6.4),
        away = there ? Math.hypot(girl.x - cx, girl.z - cz) : 99;
      was = t;
      t += dt;
      idle += dt;
      awake -= dt;
      if (u) {
        if (!there || S.riding() || S.playing() || q.away || q.busy || away > 13 || !o.may()) return stop();
        q.stay = 2;
        if (!game(dt)) return;
        if (mode === 'hello') play();
        else stop();
        return;
      }
      if (mode) SOLO[mode](dt);
      if (mode === 'bed') return;
      if (S.eve() > 0.5 && !mother.state().mode) return to('bed');
      if (away > 8 && rest < 100) armed = true;
      else if ((rest -= dt) < 0) armed = true;
      const ok =
        armed &&
        away < 5 &&
        !mode &&
        !mother.state().mode &&
        q &&
        q.g.visible &&
        !q.away &&
        !q.busy &&
        !(q.stay > 0) &&
        !S.riding() &&
        !S.playing() &&
        !girl.lift &&
        o.may();
      near = ok && Math.hypot(q.x - girl.x, q.z - girl.z) < 4 && !q.lift ? near + dt : 0;
      if (near < 0.8) return;
      near = 0;
      uniIn();
      sfx.heehee();
      f.hopV = 2.4;
      if (S.gear.foalFriend) return play();
      to('hello');
      game = hello();
    }
  };
}
