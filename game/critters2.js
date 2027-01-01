// More animals (drawings in animals2.js), by the same rules as critters.js: each lives in one spot, waits for her, and
// answers a tap in its own way, always the same. Every maker takes the set's toolbox and a place in the set's own measure,
// and gives back { f, step, state }.
//   the meadow   sheep (a tap puffs it up, a second tap and the wool flies: shorn, until it grows back), the lamb (leaps),
//                the otter in the tarn (a tap: it dives, and comes down the mountain's water slide)
//   the beach    the crab (dances, digs in), the gull (flaps up, lands), the turtle (tucks in), the seal (claps, asks for the ball)
import { THREE } from './kit.js';
import { ANIMALS2 } from './animals2.js';
import { STORY } from './story.js';
const ease = k => k * k * (3 - 2 * k);

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const near = (f, girl, r) => Math.hypot(f.x - girl.x, f.z - girl.z) < r;
const look = (f, girl) => {
  f.face = girl.x < f.x ? -1 : 1;
};
const make = (S, kind, x, z, name = kind) => {
  const f = S.figure(name, ANIMALS2[kind]),
    [wx, wz] = S.at([x, z]);
  f.x = wx;
  f.z = wz;
  return f;
};
const WOOL = ['#fbf7ee', '#f6efe2', '#fffdf8'],
  WATER = ['#8fc3cc', '#f6efe2', '#7fbcc0'];

/** a sheep: a tap and it puffs up; a tap on the puffed sheep and the wool flies off in a cloud. Shorn, it only bleats, until the wool is back */
export function sheep(S, x, z, name = 'schaap') {
  const { girl, sfx } = S,
    f = make(S, 'schaap', x, z, name);
  let st = 0,
    t = 0,
    poofs = 0; // 0 woolly, 1 puffed, 2 shorn
  f.onTap = () => {
    if (st === 0) {
      st = 1;
      t = 0;
      f.hopV = 2.2;
      sfx.bleat();
    } else if (st === 1) {
      st = 2;
      t = 0;
      poofs++;
      f.hopV = 3;
      sfx.wool();
      S.confetti(f.x, f.y + 0.5, f.z, WOOL, 28, undefined, 1.7, true);
    } else {
      f.hopV = 1.8;
      sfx.bleat();
    }
  };
  f.act = () => f.setFrame(st === 1 ? 3 : st === 2 ? 4 : 0);
  return {
    f,
    state: () => ({ frame: f.frame, st, poofs }),
    step({ dt }) {
      if (near(f, girl, 2.4)) look(f, girl);
      if (st) {
        t += dt;
        if (st === 1 && t > 7) st = 0;
        else if (st === 2 && t > 16) {
          st = 0;
          f.hopV = 1.6;
        }
      }
    }
  };
}
/** the lamb: a tap, or her running close by, and it leaps twice */
export function lamb(S, x, z, name = 'lam') {
  const { girl, sfx } = S,
    f = make(S, 'lam', x, z, name);
  let leaps = 0,
    more = 0,
    wait = 0,
    was = false;
  const leap = () => {
    if (f.hop > 0 || more) return;
    f.hopV = 3.4;
    more = 1;
    wait = 0;
    leaps++;
    sfx.lamb();
  };
  f.onTap = leap;
  f.act = () => f.setFrame(f.hop > 0 ? 3 : 0);
  return {
    f,
    state: () => ({ frame: f.frame, leaps }),
    step({ dt }) {
      const close = near(f, girl, 1.3) && girl.walking;
      if (close && !was) leap();
      was = close;
      if (near(f, girl, 2.4)) look(f, girl);
      if (more && !(f.hop > 0)) {
        wait += dt;
        if (wait > 0.12) {
          more = 0;
          f.hopV = 2.6;
        }
      }
    }
  };
}
/** The otter floats on its back in the tarn, and now and then knocks its pebble on its shell. A tap: it dives, and that seems to
 *  be all. The water is still, long enough to wonder where it is. Then it squeaks high up at the spring and comes down the whole
 *  water slide, SPLASH, back to its spot: how it got up there nobody sees. Each time it flies further up off the slide's end: a
 *  little hop, a high jump, and the third time a somersault, with a splash that wets whoever stands near.
 *  `flume`: peak.js waterSlide's, set when the mountain is there; without it, it dives and comes up at its next spot. */
export function otter(S, x, z, spots, up = null) {
  // (`up`: called each time it comes up from a dive: what it may have found down there)
  const { girl, sfx } = S,
    f = make(S, 'otter', x, z),
    FLOAT = 0.03,
    SLIDE = 3.6,
    QUIET = 3.2, // (how long it is gone)
    BUBBLES = new THREE.CircleGeometry(0.07, 12);
  let mode = null, // knock (by itself) | dive | under | slide | fly | up
    t = 0,
    at = 0,
    dives = 0,
    slides = 0,
    from = null,
    rest = 5,
    dir = 1; // which way the flume takes it on the picture
  f.floatY = f.y = FLOAT;
  /** in the flume, `k` of the way down, lying in the water: against the near side as long as the flume is over her head,
   *  deeper in the wood hid it. (Going east that is its right-hand side; in the bend it swings over to the outside, which is
   *  the near side on the way back west) */
  const inFlume = k => {
    const p = me.flume.at(k),
      high = 1 - ease(clamp((k - 0.8) / 0.12, 0, 1)),
      side = 0.24 * high * (1 - 2 * ease(clamp((k - 0.46) / 0.14, 0, 1)));
    f.x = p.x + p.nx * side;
    f.z = p.z + p.nz * side + 0.02;
    f.floatY = f.y = p.y + 0.08 + 0.16 * high;
    if (Math.abs(p.dx) > 0.12) dir = Math.sign(p.dx);
    const steep = Math.atan2(-p.dy, Math.max(0.35, Math.abs(p.dx)));
    f.lean = -dir * clamp(steep, 0, 0.8) * 0.85;
    f.face = (slides - 1) % 3 === 0 ? -dir : dir; // (feet first, or head first)
  };
  const spray = was => {
    if (Math.floor(t * 10) !== Math.floor(was * 10))
      S.confetti(f.x, f.y + 0.15, f.z, ['#ffffff', '#b9e4ee'], 2, undefined, 0.8);
  };
  const go = m => {
    mode = m;
    t = 0;
  };
  const drops = (n, v) => S.confetti(f.x, 0.2, f.z + 0.1, WATER, n, undefined, v);
  f.onTap = () => {
    if (mode && mode !== 'knock') return;
    go('dive');
    dives++;
    sfx.dive();
    drops(10, 2.4);
  };
  f.act = tick => {
    f.setFrame(mode === 'knock' ? (Math.floor(t / 0.2) % 2 ? 0 : 1) : mode === 'dive' || mode === 'up' ? 2 : 0);
    f.tilt = mode ? 0 : Math.sin(tick * 0.35 + x) * 0.05;
  };
  const me = {
    f,
    flume: null,
    state: () => ({ frame: f.frame, mode, dives, slides, at: [f.x, f.z], up: f.y }),
    step({ dt }) {
      t += dt;
      const was = t - dt,
        on = s => was < s && t >= s;
      if (!mode) {
        if ((rest -= dt) > 0) return;
        rest = 7 + Math.random() * 5;
        go('knock');
        return;
      }
      if (mode === 'knock') {
        if (near(f, girl, 4) && (on(0.2) || on(0.6))) sfx.click();
        if (t > 0.9) mode = null;
        return;
      }
      if (mode === 'dive') {
        // tail up, and down it goes
        f.floatY = f.y = FLOAT - Math.max(0, t - 0.35) * 1.2;
        if (t < 0.8) return;
        f.g.visible = false;
        at = (at + 1) % spots.length;
        S.confetti(f.x, 0.08, f.z, ['#ffffff', '#cfeaf0'], 4, BUBBLES, 0.3);
        if (!me.flume) [f.x, f.z] = S.at(spots[at]);
        go('under');
        return;
      }
      if (mode === 'under') {
        if (!me.flume) {
          if (t < 0.7) return;
          f.g.visible = true;
          go('up');
          return;
        }
        // nothing at all, and no sign of where it goes. (Somebody on the slide: it stays away until the last of them is down
        // and out of the way, however long that takes)
        if (me.flume.state().riding) t = Math.min(t, QUIET - 1.2);
        if (t < QUIET) return;
        slides++;
        go('slide');
        inFlume(0);
        f.floatY = f.y = f.y - 0.35;
        f.g.visible = true;
        sfx.otter();
        sfx.whoosh();
        S.confetti(f.x, f.y + 0.6, f.z, WATER, 16, undefined, 2.4);
        return;
      }
      if (mode === 'slide') {
        const k = Math.min(1, t / SLIDE);
        inFlume(0.4 * k + 0.6 * k * k);
        // (up out of the spring's water, in its first moment)
        if (t < 0.25) f.floatY = f.y = f.y - 0.35 * (1 - t / 0.25);
        spray(was);
        if (on(0.7) || on(1.4) || on(2.1) || on(2.8)) sfx.swish(1);
        if (k >= 1) {
          from = [f.x, f.z, f.y];
          go('fly');
        }
        return;
      }
      if (mode === 'fly') {
        const how = (slides - 1) % 3,
          k = Math.min(1, t / [0.45, 0.7, 1.05][how]),
          [ex, ez] = S.at(spots[at]);
        f.x = from[0] + (ex - from[0]) * k;
        f.z = from[1] + (ez - from[1]) * k;
        f.floatY = f.y = from[2] * (1 - k) + [0.4, 1.1, 1.9][how] * Math.sin(k * Math.PI);
        f.lean = how === 2 && k < 1 ? -k * Math.PI * 2 : 0;
        if (k < 1) return;
        const big = how === 2;
        go('up');
        sfx.splash();
        drops([14, 24, 40][how], [2.4, 3.2, 4][how]);
        if (big && near(f, girl, 3.2) && !S.playing()) {
          sfx.otter();
          if (!girl.walking) girl.hopV = 1.6;
        }
        return;
      }
      if (mode === 'up') {
        // it goes under with its own splash, and up it comes, floating
        f.floatY = f.y = FLOAT - 0.3 * Math.sin(Math.min(1, t / 0.7) * Math.PI);
        if (t < 0.7) return;
        f.floatY = f.y = FLOAT;
        f.face = 1;
        mode = null;
        rest = 1.2;
        if (up) up(f);
      }
    }
  };
  return me;
}

/** The dolphin of a bridge (Oscar: "when walking the bridge it would be cool to have a dolphin jumping over us"). `B`: the
 *  bridge { x0, x1, z0, z1 } in the set's measure, running east-west. Once on every crossing, when she is well out over
 *  the water and walking, it comes up out of the sea behind the bridge, sails over the deck just ahead of her and dives in
 *  on the near side. A tap on it in the air: it turns a flip. One body turned about one point of the card (see animals2.js) */
export function dolphin(S, B, water = -0.55) {
  const { girl, sfx } = S,
    f = make(S, 'dolfijn', B.x0, B.z0),
    [ax, az] = S.at([B.x0, B.z0]),
    [bx, bz] = S.at([B.x1, B.z1]);
  f.g.visible = false;
  const PIV = (1 - 112 / 240) * f.H,
    DUR = 1.6,
    PEAK = 3.5;
  let t = -1,
    way = null,
    leaps = 0,
    done = false,
    flip = 0,
    flips = 0,
    lx = girl.x,
    vx = 0;
  const splash = (x, z) => {
    sfx.splash();
    S.confetti(x, water + 0.3, z, WATER, 16, undefined, 3);
  };
  f.onTap = () => {
    if (t >= 0 && !flip) {
      flip = 1;
      flips++;
      sfx.dolphin();
    }
  };
  f.act = () => {
    const k = t / DUR;
    f.setFrame(k < 0.34 ? 0 : k < 0.66 ? 1 : 2);
    f.tilt = flip > 0 ? (1 - flip) * Math.PI * 2 : 0;
  };
  return {
    f,
    state: () => ({ leaps, flips, up: t >= 0, at: [f.x, f.y, f.z] }),
    step({ dt }) {
      if (Math.abs(girl.x - lx) > 0.6) vx = 0;
      else vx += ((girl.x - lx) / Math.max(dt, 1e-3) - vx) * Math.min(1, dt * 8);
      lx = girl.x; // which way she is really going, and how fast
      const over = girl.x > ax + 5 && girl.x < bx - 5 && girl.z > az - 0.3 && girl.z < bz + 0.3;
      if (!(girl.x > ax - 1 && girl.x < bx + 1 && girl.z > az - 1 && girl.z < bz + 1)) done = false; // off the bridge: the next crossing has a dolphin of its own
      if (over && !done && t < 0 && Math.abs(vx) > 1) {
        done = true;
        t = 0;
        leaps++;
        flip = 0;
        const mx = girl.x + Math.sign(vx) * 3.1; // (her walk covers about that in half a leap: it is over the deck when she gets there)
        way = [mx - 1.3, az - 2.6, mx + 1.3, bz + 2.6];
        f.g.visible = true;
        f.face = 1;
        splash(way[0], way[1]);
      }
      if (t < 0) return;
      t += dt;
      const k = Math.min(1, t / DUR);
      f.x = way[0] + (way[2] - way[0]) * k;
      f.z = way[1] + (way[3] - way[1]) * k;
      f.floatY = f.y = water - 0.5 + 4 * PEAK * k * (1 - k) - PIV;
      if (flip) flip = Math.max(0, flip - dt * 1.6);
      if (k >= 1) {
        t = -1;
        f.g.visible = false;
        f.tilt = 0;
        splash(way[2], way[3]);
      }
    }
  };
}

/* ---------------- the beach ---------------- */
const SANDY = ['#ecd3a0', '#f7ecd0', '#e2c58a'];
/** the crab: a tap and it dances, claws up one after the other. A tap on the dancing crab, or her running straight at it:
 *  it digs itself in, and a little later it is up again at its next spot */
export function crab(S, x, z, spots) {
  const { girl, sfx } = S,
    f = make(S, 'krab', x, z);
  let mode = null,
    t = 0,
    at = 0,
    dances = 0,
    digs = 0,
    last = -1;
  const dig = () => {
    mode = 'dug';
    t = 0;
    digs++;
    sfx.rustle();
    S.confetti(f.x, f.y + 0.15, f.z + 0.1, SANDY, 9, undefined, 1.6);
  };
  f.onTap = () => {
    if (mode === 'dance') dig();
    else if (!mode) {
      mode = 'dance';
      t = 0;
      dances++;
      last = -1;
      f.hopV = 1.6;
    }
  };
  f.act = () => f.setFrame(mode === 'dance' ? 1 + (Math.floor(t / 0.22) % 2) : mode === 'dug' ? 3 : 0);
  return {
    f,
    state: () => ({ frame: f.frame, mode, dances, digs, at: [f.x, f.z] }),
    step({ dt }) {
      if (!mode) {
        if (near(f, girl, 0.75) && girl.walking) dig();
        return;
      }
      t += dt;
      if (mode === 'dance') {
        const beat = Math.floor(t / 0.22);
        if (beat !== last) {
          last = beat;
          if (beat % 2 === 0) sfx.shell();
        }
        if (t > 1.9) mode = null;
      } else if (t > 2.6) {
        at = (at + 1) % spots.length;
        [f.x, f.z] = S.at(spots[at]);
        mode = null;
        f.hopV = 1.8;
        S.confetti(f.x, f.y + 0.15, f.z + 0.1, SANDY, 7, undefined, 1.4);
      }
    }
  };
}
/** the gull sits on a post. A tap: it flaps up and over to its next perch (`perches`: [x, z, height] in the set's measure).
 *  Every other time it lands with a little fish in its beak; a tap then and it gulps it down.
 *  The lifeguard's joke (beach2.js) borrows it: `call(p)` and it comes and sits at p (in the world's measure) until `home()`;
 *  while it is out, `out.tap` answers the taps. `carry` puts the whistle in its beak, `blow()` blows it */
export function gull(S, perches) {
  const { sfx } = S,
    spec = ANIMALS2.baaimeeuw,
    f = S.figure('meeuw', spec),
    P = perches.map(([x, z, h]) => [...S.at([x, z]), h]);
  [f.x, f.z] = S.at(perches[0]);
  let at = 0,
    t = -1,
    secs = 1.7,
    high = 1.5,
    from = null,
    to = P[0],
    then = null,
    flights = 0,
    fish = false,
    carry = false,
    puffs = 0,
    out = null;
  f.floatY = f.y = P[0][2];
  /** off it goes to p; `o`: how long, how high, and what it does there */
  const fly = (p, o = {}) => {
    from = [f.x, f.z, f.floatY];
    to = p;
    secs = o.secs || 1.7;
    high = o.high ?? 1.5;
    then = o.then || null;
    t = 0;
    sfx.flutter();
  };
  f.onTap = () => {
    if (t >= 0) return;
    if (out) return out.tap?.();
    if (fish) {
      fish = false;
      f.hopV = 1.6;
      sfx.munch();
      return;
    }
    at = (at + 1) % P.length;
    flights++;
    fly(P[at], {
      then: () => {
        fish = flights % 2 === 0;
      }
    });
  };
  f.act = tick => {
    const w = Math.floor(tick / 2) % 2;
    f.setFrame(t >= 0 ? (carry ? 7 : 1) + w : puffs > 0 ? 5 + w : carry ? 4 : fish ? 3 : 0);
  };
  return {
    f,
    fly,
    flying: () => t >= 0,
    away: () => !!out,
    call(p, o) {
      out = o;
      fish = false;
      fly(p, { secs: 2.6, high: 1.6, then: o.then });
    },
    home() {
      if (!out) return;
      out = null;
      carry = false;
      fly(P[at], { secs: 2.8, high: 1.6 });
    },
    set carry(v) {
      carry = v;
    },
    blow(d) {
      puffs = d;
    },
    state: () => ({ frame: f.frame, flights, fish, flying: t >= 0, at, out: !!out, carry, pos: [f.x, f.floatY, f.z] }),
    step({ dt }) {
      if (puffs > 0) puffs -= dt;
      if (t < 0) return;
      t += dt;
      const k = Math.min(1, t / secs),
        e = k * k * (3 - 2 * k);
      f.x = from[0] + (to[0] - from[0]) * e;
      f.z = from[1] + (to[1] - from[1]) * e;
      f.floatY = f.y = from[2] + (to[2] - from[2]) * e + Math.sin(k * Math.PI) * high;
      if (Math.abs(to[0] - from[0]) > 0.1) f.face = Math.sign(to[0] - from[0]);
      if (k >= 1) {
        t = -1;
        f.hopV = 0.8;
        const go = then;
        then = null;
        go?.();
      }
    }
  };
}
/** the turtle, and the little crab that is its captain. A tap and the turtle pulls in its head and legs. The crab comes out of
 *  the sand beside it, climbs up on its back and knocks on the shell until it comes out; then, claw ahead, it sails off with it to
 *  the turtle's next spot. It stays aboard: tucked in again, it knocks again. It is a crab of its own (not the one that follows
 *  her), it steps by itself (`captain`), because the turtle may be busy elsewhere: with the guitarist, in her arms, under a hen */
export function turtle(S, x, z, spots, loads = () => false) {
  const { sfx, girl } = S,
    f = make(S, 'schildpad', x, z),
    c = S.figure('kapiteinkrab', ANIMALS2.kapiteinkrab);
  let mode = null,
    t = 0,
    at = 0,
    to = null,
    tucks = 0,
    cm = 'dug', // dug | come | climb | ride | off
    ct = 0,
    from = null,
    knocks = 0,
    trips = 0,
    cf = 0;
  const cgo = m => {
    cm = m;
    ct = 0;
    from = [c.x, c.floatY ?? c.y ?? 0, c.z];
  };
  // beside its tail, a little to the camera
  const beside = () => {
    for (const s of [-f.face || -1, f.face || 1]) {
      const q = [f.x + s * 1.0, f.z + 0.25];
      if (S.free(...q) && [girl, S.uni].every(w => !w || w.away || Math.hypot(w.x - q[0], w.z - q[1]) > 0.7)) return q;
    }
    return [f.x - (f.face || 1) * 1.0, f.z + 0.25];
  };
  c.turns = 0;
  c.with = f;
  const dig = () => {
    [c.x, c.z] = beside();
    c.floatY = undefined;
    cgo('dug');
  };
  /** on top of the shell, wherever that is */
  const top = () => {
    const p = f.point([81, f.frame === 3 ? 53 : 43]);
    // (where it is now, not where it was drawn last: shooting off it left the crab behind)
    return [p.x + f.x - f.g.position.x, p.y - (12 / 140) * 0.54, f.z + 0.03];
  };
  const aboard = () => !f.perched && f.g.visible && !loads(f);
  /* a drink of her own (beach-drinks.js): the glass stands in the sand before it, two slow sips, and then a wild one shoots it round over the sand on its
     own bubbles, the captain holding on to its hat; with one that was hardly whirled it walks its round, a bubble at every step */
  let gift = null, // { d, kit, g, t, n, a: where on its round, off: how far it swerves, left: stops still to go }
    gifts = 0;
  const [mx, mz] = S.at([4.4, 3.75]),
    RX = 2.7,
    RZ = 0.72,
    BACK = [26, 92];
  const drink = {
    can: () => !gift && (mode === null || mode === 'walk') && aboard(),
    come(then) {
      mode = null;
      // (behind the glass, so that it and the turtle are in full view)
      S.walkThen(f.x + (f.face || 1) * 1.15, f.z - 0.75, then, 0.35);
    },
    give(d, from, kit) {
      gifts++;
      mode = 'sip';
      t = 0;
      gift = { d, kit, t: 0, n: 0, a: 0, off: 0, left: spots.length, g: kit.glass(f, d, from) };
    }
  };
  const puff = (fast, r) => {
    const p = f.point(BACK),
      all = gift.all || (gift.all = gift.kit.colours(gift.d)),
      R = Math.random;
    gift.kit.bubbles.blow(p.x, p.y + 0.06, f.z + 0.05, {
      colour: all[gift.n++ % all.length],
      r,
      v: fast ? [-f.face * (0.6 + R()), 0.25 + R() * 0.7, (R() - 0.5) * 0.9] : [-f.face * 0.15, 0.3, 0.05],
      life: fast ? 1.6 + R() * 2 : 3 + R() * 2
    });
  };
  const giftStep = dt => {
    const q = gift,
      was = q.t,
      hit = m => was < m && q.t >= m,
      say = name => S.audible(f.x, f.z, 8) && sfx[name]();
    q.t += dt;
    if (mode === 'sip') {
      q.kit.aside(dt, f);
      // (down into the glass and up again, twice)
      const s = q.t - 0.7;
      f.lean = s > 0 && s < 2 ? -0.1 * Math.sin((s % 1) * Math.PI) : 0;
      for (const [i, m] of [1.2, 2.2].entries())
        if (hit(m)) {
          say('gulp');
          q.g.set(q.kit.left(q.d, 0.5 - 0.5 * i));
        }
      q.g?.put(186, 117, 0, { stand: true }, dt);
      if (hit(2.75)) {
        say('squeak');
        f.hopV = 1.6;
      }
      if (q.t > 3.3 && (cm === 'ride' || q.t > 5)) {
        q.kit.free();
        q.g.away();
        q.g = null;
        q.t = 0;
        f.lean = 0;
        if (q.kit.wild(q.d)) {
          mode = 'race';
          q.a = Math.atan2((f.z - mz) / RZ, (f.x - mx) / RX);
          // (the way it looks)
          q.way = Math.sign(-Math.sin(q.a) * f.face) || (f.face > 0 ? -1 : 1);
          q.from = [f.x, f.z];
          say('whoosh');
        } else {
          mode = 'calm';
          at = (at + 1) % spots.length;
          to = S.at(spots[at]);
        }
      }
      return;
    }
    if (mode === 'race') {
      const LAST = 5.2,
        k = Math.min(1, q.t / LAST),
        // (off like a shot, and it runs down at the end)
        e = k < 0.75 ? k * 1.12 : 0.84 + 0.16 * (1 - (1 - (k - 0.75) / 0.25) ** 2),
        a = q.a + q.way * e * Math.PI * 2,
        join = Math.min(1, q.t / 0.5),
        x = mx + RX * Math.cos(a),
        z0 = mz + RZ * Math.sin(a);
      // (round whoever stands there)
      let want = 0;
      for (const w of S.everyone()) {
        if (w === f || w === c || w.thing || !w.g.visible || w.away || Math.abs(w.x - x) > 0.95 || Math.abs((w.y || 0) - f.y) > 0.5) continue;
        const gap = z0 - w.z;
        if (Math.abs(gap) < 0.55) want = (gap < 0 ? -1 : 1) * (0.55 - Math.abs(gap));
      }
      q.off += (want - q.off) * Math.min(1, dt * 7);
      const nx = q.from[0] + (x - q.from[0]) * join,
        nz = q.from[1] + (z0 + q.off - q.from[1]) * join;
      if (Math.abs(nx - f.x) > 0.3 * dt) f.face = Math.sign(nx - f.x);
      f.x = nx;
      f.z = nz;
      f.lean = (k < 0.9 ? 0.13 : 0.13 * (1 - k) * 10) + Math.sin(q.t * 22) * 0.03;
      if (Math.floor(q.t / 0.085) !== Math.floor(was / 0.085) && k < 0.93) puff(true, 0.05 + Math.random() * 0.1);
      if (Math.floor(q.t / 0.5) !== Math.floor(was / 0.5) && k < 0.9) say('blub');
      if (k < 1) return;
      f.hopV = 1.4;
      f.lean = 0;
      say('giggle');
      mode = gift = null;
      return;
    }
    // calm: a bubble at every step, past all its spots
    const dx = to[0] - f.x,
      dz = to[1] - f.z,
      d = Math.hypot(dx, dz);
    if (Math.floor(q.t / 0.42) !== Math.floor(was / 0.42)) {
      puff(false, 0.1);
      say('pop');
    }
    if (d > 0.05) {
      const block = [girl, S.uni, S.zus()].some(o => o?.g.visible && !o.away && Math.abs(f.z - o.z) < 0.62 && (o.x - f.x) * Math.sign(dx) > -0.75 && (o.x - f.x) * Math.sign(dx) < 1.2),
        st = Math.min(d, 0.75 * dt);
      f.x += (dx / d) * st * (block ? 0.3 : 1);
      f.z += block && S.free(f.x, f.z + 0.3) ? 0.5 * dt : (dz / d) * st;
      if (Math.abs(dx) > 0.05) f.face = Math.sign(dx);
    } else if (--q.left > 0) {
      at = (at + 1) % spots.length;
      to = S.at(spots[at]);
    } else mode = gift = null;
  };
  f.onTap = () => {
    if (mode === 'tuck' || gift) return;
    mode = 'tuck';
    t = 0;
    tucks++;
    sfx.turtle();
  };
  c.onTap = () => {
    if (cm === 'ride' && mode === null && aboard()) {
      // the captain's orders: off we go
      sfx.click();
      mode = 'walk';
      at = (at + 1) % spots.length;
      to = S.at(spots[at]);
      return;
    }
    if (mode === null && aboard()) f.onTap();
  };
  f.act = tick =>
    f.setFrame(mode === 'tuck' ? 3 : mode === 'walk' || mode === 'calm' ? 1 + (Math.floor(tick / 4) % 2) : mode === 'race' ? 5 + (Math.floor(tick) % 2) : mode === 'sip' && gift.t > 2.7 ? 4 : 0);
  c.act = tick => c.setFrame(cm === 'come' || cm === 'off' ? 1 + (Math.floor(tick / 2) % 2) : cf);
  const out = () => {
    mode = 'walk';
    t = 0;
    trips++;
    at = (at + 1) % spots.length;
    to = S.at(spots[at]);
  };
  const captain = {
    f: c,
    state: () => ({ mode: cm, frame: c.frame, knocks, trips, at: [c.x, c.floatY ?? c.y, c.z] }),
    step({ dt }) {
      const was = ct;
      ct += dt;
      const cross = q => was < q && ct >= q;
      c.g.visible = f.g.visible;
      if (cm === 'dug') {
        // (somebody stands on it: it pops up on the turtle's other side)
        if ([girl, S.uni].some(w => w && !w.away && Math.hypot(w.x - c.x, w.z - c.z) < 0.55)) {
          const [qx, qz] = beside();
          if (Math.abs(qx - c.x) > 0.5) dig();
        }
        cf = 0;
        // (the turtle has gone off without it: it turns up beside it once nobody looks)
        if (Math.hypot(c.x - f.x, c.z - f.z) > 1.2 && aboard() && Math.hypot(girl.x - c.x, girl.z - c.z) > 9) dig();
        if (((mode === 'tuck' && t > 0.5) || (mode === 'sip' && t > 0.1)) && aboard() && Math.hypot(c.x - f.x, c.z - f.z) < 5) {
          sfx.rustle();
          S.confetti(c.x, (c.y || 0) + 0.15, c.z + 0.1, SANDY, 8, undefined, 1.4);
          cgo('come');
        }
        return;
      }
      if (cm !== 'off' && !aboard()) {
        // somebody took the turtle, or sits on it: the crab gets down and digs itself in
        const [x, z] = beside();
        [c.x, c.z] = f.perched || !f.g.visible ? [c.x, c.z] : [x, z];
        c.floatY = undefined;
        c.hopV = 1.2;
        cgo('dug');
        return;
      }
      if (cm === 'come') {
        // to the foot of the shell
        const s = Math.sign(c.x - f.x) || -1,
          gx = f.x + s * 0.4,
          gz = f.z + 0.12,
          d = Math.hypot(gx - c.x, gz - c.z);
        if (d < 0.05) cgo('climb');
        else {
          const st = Math.min(d, (d > 0.8 ? 2 : 1.1) * dt);
          c.x += ((gx - c.x) / d) * st;
          c.z += ((gz - c.z) / d) * st;
          c.face = -s;
        }
      } else if (cm === 'climb') {
        const k = Math.min(1, ct / 0.45),
          p = top();
        cf = 6;
        c.x = from[0] + (p[0] - from[0]) * k;
        c.floatY = c.y = from[1] + (p[1] - from[1]) * k + Math.sin(k * Math.PI) * 0.2;
        c.z = from[2] + (p[2] - from[2]) * k;
        if (cross(0.02)) sfx.hop();
        if (k >= 1) {
          c.face = f.face;
          cgo('ride');
        }
      } else if (cm === 'ride') {
        [c.x, c.floatY, c.z] = top();
        c.y = c.floatY;
        c.face = f.face;
        if (mode === 'tuck') {
          // knock knock knock. Nobody? knock knock knock. There it is
          if (f.frame !== 3 || ct > 5) ct = 0;
          const at = [0.5, 0.85, 1.2, 2.2, 2.55, 2.9],
            hit = at.findIndex(q => ct >= q - 0.17 && ct < q + 0.12);
          cf = hit < 0 ? (ct > 1.4 && ct < 2 ? 3 : 4) : ct < at[hit] ? 4 : 5;
          for (const q of at)
            if (cross(q)) {
              knocks++;
              sfx.knock();
            }
          if (ct > 3.4) {
            out();
            cgo('ride');
          }
        } else cf = mode === 'race' || (mode === 'sip' && gift.t > 2.75) ? 7 : mode === 'walk' && t < 0.9 ? 6 : 3;
      }
    }
  };
  dig();
  return {
    f,
    captain,
    drink,
    pace: 1.7, // (to the music: a turtle comes last. At the crab's own pace the two walked on top of each other)
    state: () => ({ frame: f.frame, mode, tucks, gifts, at: [f.x, f.z] }),
    step({ dt }) {
      t += dt;
      if (gift) return giftStep(dt);
      if (mode === 'tuck') {
        // (it waits for the knocking; with no crab about it comes out by itself)
        if (cm === 'dug' ? t > 1.8 : t > 9) out();
      } else if (mode === 'walk') {
        const dx = to[0] - f.x,
          dz = to[1] - f.z,
          d = Math.hypot(dx, dz);
        if (d < 0.05) mode = null;
        else if (t > 0.6) {
          // (round her and her unicorn when they stand in its way: first aside, on our side of them, then past)
          const way = Math.sign(dx),
            block =
              [girl, S.uni].find(o => {
                const ox = (o.x - f.x) * way;
                return o.g.visible && Math.abs(f.z - o.z) < 0.62 && ox > -0.75 && ox < 1.2 && Math.abs(dx) > 0.3;
              }) && S.free(f.x, f.z + 0.3),
            v = block ? 0.12 : 0.45;
          f.x += (dx / d) * Math.min(d, v * dt);
          if (block) f.z += 0.5 * dt;
          else f.z += (dz / d) * Math.min(d, v * dt);
          if (Math.abs(dx) > 0.05) f.face = way;
        }
      }
    }
  };
}
/** the seal on its rock (`y`: the top of the rock). A tap: it claps its flippers. A tap on the clapping seal: its nose up,
 *  calling for the ball that lies on the pier (sealBall in beach2.js) */
export function seal(S, x, z, y) {
  const { sfx } = S,
    f = make(S, 'zeehond', x, z);
  // (its belly on the stone, not the edge of its card)
  y -= ANIMALS2.zeehond.rest * f.H;
  let mode = null,
    t = 0,
    claps = 0,
    balls = 0,
    last = -1;
  f.floatY = f.y = y;
  f.face = -1;
  f.onTap = () => {
    if (mode === 'clap') {
      mode = 'ball';
      t = 0;
      balls++;
      f.hopV = 2;
      sfx.seal();
    } else if (!mode) {
      mode = 'clap';
      t = 0;
      claps++;
      last = -1;
      sfx.seal();
    }
  };
  f.act = () => f.setFrame(mode === 'clap' ? (Math.floor(t / 0.2) % 2 ? 0 : 1) : mode === 'ball' ? 2 : 0);
  return {
    f,
    state: () => ({ frame: f.frame, mode, claps, balls }),
    step({ dt }) {
      if (!mode) return;
      t += dt;
      if (mode === 'clap') {
        const beat = Math.floor(t / 0.4);
        if (beat !== last) {
          last = beat;
          sfx.thud();
        }
        if (t > 2.0) mode = null;
      } else if (t > 3.2) mode = null;
    }
  };
}

/* ---------------- the rainbow island ---------------- */
/** a flamingo in the raspberry jelly (`x`, `z` in the set's measure). `kind` 'legs': a tap and she changes legs, and back, faster,
 *  and then lifts both at once: down she sits, and the jelly wobbles (`splash(x, z)`, set later: candysteps.js). 'neck': she ties
 *  her neck in a loose loop to look at you upside down, and has to think how it goes back. The other one does the legs along with
 *  the first, but keeps one down, and flaps its wings at the fall; and when the neck is straight again both flap them */
export function flamingo(S, x, z, name = 'flamingo', kind = 'legs') {
  const { sfx } = S,
    f = make(S, 'flamingo', x, z, name),
    // [until, drawing]
    LEGS = [
      [0.6, 3],
      [1.15, 0],
      [1.6, 3],
      [1.95, 0],
      [2.3, 4],
      [4.0, 5],
      [4.4, 0]
    ],
    ALONG = [
      [0.6, 3],
      [1.15, 0],
      [1.6, 3],
      [2.25, 0],
      [3.4, 2]
    ],
    NECK = [
      [0.35, 9],
      [2.3, 6],
      [3.4, 7],
      [3.75, 8],
      [4.0, 6],
      [4.35, 8],
      [5.2, 7],
      [5.6, 9],
      [5.9, 0],
      [7.0, 2]
    ],
    FLAP = [[1.1, 2]];
  let t = -1,
    act = null, // which row of drawings it goes through
    shows = 0,
    friend = null,
    due = -1,
    next = null;
  const home = [f.x, f.z]; // (put down somewhere else there is no jelly under her)
  const start = row => {
    if (t >= 0) return false;
    t = 0;
    act = row;
    return true;
  };
  f.onTap = () => {
    if (f.perched || !start(kind === 'legs' ? LEGS : NECK)) return;
    shows++;
    sfx.peep();
    if (kind === 'legs') friend?.later(0.16, 'along');
  };
  f.act = () => f.setFrame(t < 0 ? 0 : (act.find(([to]) => t < to)?.[1] ?? 0));
  f.relocate = () => {
    t = due = -1;
  };
  const me = {
    f,
    splash: null,
    // (what flies up: raspberry jelly, or water)
    drops: ['#f55485', '#ff94ad', '#c33767'],
    /** the other one does something: in `s` seconds, 'along' or 'flap' */
    later(s, what) {
      due = s;
      next = what === 'along' ? ALONG : FLAP;
    },
    pair(o) {
      friend = o;
    },
    state: () => ({ frame: f.frame, shows, playing: t >= 0 }),
    step({ dt }) {
      if (due >= 0) {
        due -= dt;
        if (due < 0) start(next);
      }
      if (t < 0) return;
      const was = t,
        cross = at => was < at && t >= at;
      t += dt;
      if (act === LEGS) {
        for (const at of [0.6, 1.15, 1.6]) if (cross(at)) sfx.blub();
        if (cross(1.95)) {
          f.hopV = 1.1;
          sfx.flamingo();
        }
        if (cross(2.3)) {
          sfx.boing();
          if (Math.hypot(f.x - home[0], f.z - home[1]) > 1.2) return;
          sfx.splash(0.6);
          me.splash?.(f.x, f.z);
          S.confetti(f.x, (f.y || 0) + 0.2, f.z + 0.1, me.drops, 14, undefined, 2);
        }
        if (cross(4.0)) f.hopV = 1.6;
      } else if (act === NECK) {
        if (cross(0.35)) sfx.squeak();
        if (cross(2.3)) sfx.hum(0.8);
        if (cross(3.4) || cross(4.0)) sfx.squeeze();
        if (cross(5.2)) sfx.squeak();
        if (cross(5.9)) {
          f.hopV = 1.8;
          sfx.flutter();
          friend?.later(0.25, 'flap');
        }
      } else if (act === ALONG ? cross(2.25) : was === 0) {
        f.hopV = 1.6;
        sfx.flutter();
      }
      if (t > act[act.length - 1][0]) t = -1;
    }
  };
  return me;
}
/** the parrot on its perch (`y`: how high the perch is). A tap: it spreads its wings and squawks twice */
export function parrot(S, x, z, y) {
  const { sfx } = S,
    f = make(S, 'papegaai', x, z);
  let t = -1,
    talks = 0,
    said = 0;
  f.floatY = f.y = y;
  f.face = -1;
  f.onTap = () => {
    if (t >= 0) return;
    t = 0;
    talks++;
    said = 0;
    f.hopV = 1.4;
  };
  f.act = () => f.setFrame(t < 0 ? 0 : t < 0.5 ? 1 : Math.floor(t / 0.18) % 2 ? 0 : 2);
  return {
    f,
    state: () => ({ frame: f.frame, talks }),
    step({ dt }) {
      if (t < 0) return;
      t += dt;
      if (said < 2 && t > 0.5 + said * 0.45) {
        said++;
        sfx.parrot();
      }
      if (t > 1.5) t = -1;
    }
  };
}
/** the rabbit and its holes (`holes`: [x, z] in the set's measure; it sits by the first). A tap: it hops down the nearest
 *  hole, and a moment later peeks out of the next one. A tap on the peeking rabbit: found! Out it jumps, and sits there */
export function rabbit(S, holes) {
  const { sfx } = S,
    H = holes.map(p => S.at(p)),
    f = make(S, 'konijn', holes[0][0] + 0.55, holes[0][1] + 0.1);
  let mode = null,
    t = 0,
    at = 0,
    found = 0,
    dives = 0,
    from = null;
  f.onTap = () => {
    if (mode === 'peek') {
      mode = 'out';
      t = 0;
      found++;
      f.hopV = 3;
      sfx.rabbit();
      S.confetti(f.x, f.y + 0.4, f.z, ['#f4a6c4', '#f2c65c', '#9ed9cf'], 10, S.starGeo, 2);
    } else if (!mode) {
      mode = 'in';
      t = 0;
      dives++;
      from = [f.x, f.z];
      f.hopV = 2.4;
      sfx.hop();
    }
  };
  f.act = () =>
    f.setFrame(mode === 'in' ? (t < 0.25 ? 1 : 2) : mode === 'peek' ? 3 : mode === 'out' ? (t < 0.3 ? 1 : 2) : 0);
  return {
    f,
    state: () => ({ frame: f.frame, mode, found, dives, at }),
    step({ dt }) {
      if (!mode) return;
      t += dt;
      if (mode === 'in') {
        const k = Math.min(1, t / 0.4);
        f.x = from[0] + (H[at][0] - from[0]) * k;
        f.z = from[1] + (H[at][1] + 0.02 - from[1]) * k;
        if (k >= 1) {
          mode = 'gone';
          t = 0;
          f.g.visible = false;
          S.confetti(f.x, f.y + 0.1, f.z, ['#c9a878', '#e6c98f'], 6, undefined, 1.4);
        }
      } else if (mode === 'gone' && t > 1.3) {
        at = (at + 1) % H.length;
        f.x = H[at][0];
        f.z = H[at][1] + 0.02;
        f.g.visible = true;
        mode = 'peek';
        t = 0;
      } else if (mode === 'out') {
        const k = Math.min(1, t / 0.4);
        f.x = H[at][0] + 0.55 * k;
        f.z = H[at][1] + 0.02 + 0.08 * k;
        if (k >= 1) mode = null;
      }
    }
  };
}

/* ---------------- the castle ---------------- */
/** the peacock: a tap and its tail opens half, then all the way, a fan of eyes. It holds it a while. A tap on the fan: it shimmers */
export function peacock(S, x, z) {
  const { girl, sfx } = S,
    f = make(S, 'pauw', x, z);
  let t = -1,
    fans = 0,
    shimmers = 0,
    rest = 0,
    away = false;
  f.onTap = () => {
    if (t < 0) {
      t = 0;
      fans++;
      away = true;
      sfx.peacock();
    } else if (t > 0.7) {
      shimmers++;
      f.hopV = 1.6;
      sfx.flutter();
      S.confetti(f.x, f.y + 0.8, f.z, ['#5fa8a0', '#8fc3e0', '#f2c65c', '#7fa676'], 12, undefined, 2);
      t = Math.min(t, 1.5);
    }
  };
  f.act = () => f.setFrame(t < 0 ? 0 : t < 0.7 ? 1 : 2);
  return {
    f,
    state: () => ({ frame: f.frame, fans, shimmers }),
    step({ dt }) {
      if (t < 0) {
        if (near(f, girl, 2.4)) look(f, girl);
        // she comes up to it: it shows off its fan by itself (Oscar, 2026-12-19: "de pauw die zijn staart opzet ook"),
        // and not again until she has gone away and come back
        rest -= dt;
        if (rest <= 0 && near(f, girl, 1.7) && !away) {
          t = 0;
          fans++;
          sfx.flutter();
          away = true;
        }
        if (!near(f, girl, 3.2)) away = false;
        return;
      }
      const was = t;
      t += dt;
      if (was < 0.7 && t >= 0.7) {
        f.hopV = 1.4;
        sfx.swish(3);
      }
      if (t > 5.5) {
        t = -1;
        rest = 2;
      }
    }
  };
}
/** the baby dragon sleeps until she comes near. A tap: a smoke ring. Again: a smoke ring. The third time: a little flame,
 *  and fireworks go up. Then it starts over */
export function dragon(S, x, z) {
  const { girl, sfx } = S,
    f = make(S, 'draakje', x, z);
  let t = -1,
    n = 0,
    puffs = 0,
    fires = 0,
    pops = [];
  f.onTap = () => {
    if (t >= 0) return;
    t = 0;
    n++;
    if (n < 3) {
      puffs++;
      sfx.dragon(2);
      S.confetti(
        f.x + f.face * 0.5,
        f.y + 0.65,
        f.z + 0.05,
        ['#e9e4dc', '#d8d2c8', '#f6efe2'],
        7,
        undefined,
        0.9,
        true
      );
    } else {
      n = 0;
      fires++;
      f.hopV = 2;
      sfx.whoosh();
      pops = [0.25, 0.6, 0.95].map((at, i) => ({ at, x: f.x + (i - 1) * 1.4 + f.face * 0.6, done: false }));
    }
  };
  f.act = () => f.setFrame(t >= 0 ? (n === 0 ? 2 : 1) : near(f, girl, 4.5) ? 0 : 3);
  return {
    f,
    state: () => ({ frame: f.frame, puffs, fires, n }),
    step({ dt }) {
      if (t < 0) {
        if (near(f, girl, 3)) look(f, girl);
        return;
      }
      t += dt;
      for (const p of pops)
        if (!p.done && t > p.at) {
          p.done = true;
          sfx.hop();
          S.confetti(
            p.x,
            f.y + 2.6 + ((p.at * 7) % 1),
            f.z,
            ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea', '#e98f8f'],
            22,
            S.starGeo,
            3.2
          );
        }
      if (t > (n === 0 ? 1.5 : 0.9)) {
        t = -1;
        pops = [];
      }
    }
  };
}

/* ---------------- the story's star ---------------- */
/** The warm little star of the meadow: it hatches the egg. `spots`: three places [x, y, z] in the set's measure. It is
 *  shy: a tap, or her walking up close, and it hops away to its next place, twice. At the third place it stays; a tap, and
 *  it beams, flies to the egg that hops behind her, and circles it: the egg cracks, opens, and the unicorn is there (and
 *  the star is gone: its warmth is in the unicorn now). Without an egg behind her it sleeps (a tap: a peep, and it sleeps on).
 *  The hatching is a moment to watch: from the star's flight until a little after the unicorn is out she stands still,
 *  facing the egg, and the camera pushes in low and close between her and the egg, then glides back. */
export function star(S, spots) {
  const { girl, sfx } = S,
    f = S.figure('ster', STORY.ster),
    P = spots.map(([x, y, z]) => {
      const [wx, wz] = S.at([x, z]);
      return [wx, y, wz];
    });
  let at = 0,
    mode = null,
    t = 0,
    from = null,
    hops = 0,
    done = false,
    cracked = 0,
    after = -1;
  const PUSH = { span: 6.2, tall: 4.4, rise: 0.2, riseTall: 0.34, fx: 1, fz: 1, lag: 1, dof: 1.5, range: 0.8 }; // close and low: the egg, the star and her in one small picture
  const watch = {
    look: [0, 0],
    shot: PUSH,
    step() {
      const [ex] = S.eggAt();
      if (Math.abs(ex - girl.x) > 0.1) girl.face = Math.sign(ex - girl.x);
    }
  };
  f.x = P[0][0];
  f.z = P[0][2];
  f.floatY = f.y = P[0][1];
  const egg = () => S.quest.stage === 'ei',
    ease = k => k * k * (3 - 2 * k);
  const go = () => {
    if (mode || done) return;
    if (!egg()) {
      f.hopV = 1.4;
      sfx.peep();
      return;
    }
    if (at < P.length - 1) {
      from = P[at];
      at++;
      mode = 'hop';
      t = 0;
      hops++;
      sfx.peep();
    } else {
      mode = 'fly';
      t = 0;
      from = [f.x, f.y, f.z];
      sfx.hello();
      const [ex, ez] = S.eggAt();
      watch.look = [(ex + girl.x) / 2, (ez + girl.z) / 2];
      if (!S.playing()) S.play(watch);
    }
  };
  f.onTap = go;
  f.act = tick => {
    f.setFrame(mode === 'hop' ? 1 : mode === 'fly' || mode === 'warm' ? 2 : egg() ? 0 : 3);
    f.tilt = mode === 'warm' ? Math.sin(tick * 0.8) * 0.2 : 0;
  };
  return {
    f,
    state: () => ({ at, hops, mode, done, frame: f.frame, watching: S.playing() === watch }),
    step({ dt }) {
      f.g.visible = !done && S.quest.stage !== 'baby';
      if (after >= 0) {
        after += dt;
        if (after > 1.6) {
          after = -1;
          if (S.playing() === watch) S.stopPlay();
        }
      } // the unicorn is out: a moment more, then the camera glides back
      if (!mode) {
        if (egg() && !done && at < P.length - 1 && near(f, girl, 1.0) && girl.walking) go();
        return;
      }
      t += dt;
      if (mode === 'hop') {
        const k = Math.min(1, t / 0.8),
          e = ease(k),
          to = P[at];
        f.x = from[0] + (to[0] - from[0]) * e;
        f.z = from[2] + (to[2] - from[2]) * e;
        f.floatY = f.y = from[1] + (to[1] - from[1]) * e + Math.sin(k * Math.PI) * 1.4;
        if (k >= 1) mode = null;
        return;
      }
      const [ex, ez] = S.eggAt(),
        ey = (S.heightAt(ex, ez) ?? 0) + 0.7;
      if (mode === 'fly') {
        const k = Math.min(1, t / 1.1),
          e = ease(k);
        f.x = from[0] + (ex - from[0]) * e;
        f.z = from[2] + (ez + 0.06 - from[2]) * e;
        f.floatY = f.y = from[1] + (ey - from[1]) * e + Math.sin(k * Math.PI) * 0.8;
        if (k >= 1) {
          mode = 'warm';
          t = 0;
          cracked = 0;
        }
        return;
      }
      // warming the egg: round and round it
      f.x = ex + Math.cos(t * 5) * 0.46;
      f.z = ez + 0.06 + Math.sin(t * 5) * 0.12;
      f.floatY = f.y = ey + Math.sin(t * 3) * 0.1;
      if (t > 0.9 && cracked < 1) {
        cracked = 1;
        S.eggFrame(1);
        sfx.click();
        S.confetti(ex, ey - 0.2, ez + 0.1, ['#fbf5ea', '#f2c65c'], 6, undefined, 1.4);
      }
      if (t > 2.0 && cracked < 2) {
        cracked = 2;
        sfx.click();
        S.confetti(ex, ey - 0.2, ez + 0.1, ['#fbf5ea', '#f2c65c'], 8, undefined, 1.6);
      }
      if (t > 3.0) {
        done = true;
        mode = null;
        f.g.visible = false;
        S.confetti(f.x, f.y + 0.2, f.z, ['#f2c65c', '#f6dfa6', '#fbf5ea'], 18, S.starGeo, 2.6);
        S.hatch(ex, ez);
        after = 0;
      }
    }
  };
}
/** two swans on the castle's canal (Oscar, 2026-12-02: "we could use another animal and person to interact with in the
 *  castle courtyard"): each drifts up and down its own half of the water. A tap on either and both glide to the middle,
 *  face each other and bow, and their two necks make a heart; little hearts go up, and they lift their wings. Then off
 *  they drift again. The first time, a coin. x0, x1: the water's ends; z: its middle (the set's measure) */
export function swans(S, x0, x1, z, y = null) {
  const { sfx } = S,
    mid = (x0 + x1) / 2,
    half = (mid - x0 - 0.9) / 2,
    homes = [x0 + 0.4 + half, x1 - 0.4 - half],
    meet = [mid - 0.37, mid + 0.37],
    ease = k => k * k * (3 - 2 * k);
  let mode = null,
    t = 0,
    time = 0,
    hearts = 0;
  const idle = i => homes[i] + Math.sin(time * 0.22 + i * 2.4) * half,
    ws = [0, 1].map(i => {
      const f = make(S, 'zwaan', idle(i), z + (i ? 0.12 : -0.12), 'zwaan' + i);
      // (on a lake with no floor of its own: how high its water lies)
      if (y !== null) f.floatY = f.y = y;
      return { f, x: idle(i), from: 0, face: i ? -1 : 1 };
    });
  const place = w => {
    const [wx, wz] = S.at([w.x, z + (w === ws[1] ? 0.12 : -0.12)]);
    w.f.x = wx;
    w.f.z = wz;
    // (`look`: it turns to somebody who has something to show)
    w.f.face = (!mode && w.f.look) || w.face;
  };
  for (const w of ws) {
    place(w);
    w.f.onTap = () => {
      if (mode) return;
      mode = 'come';
      t = 0;
      for (const v of ws) v.from = v.x;
      sfx.swan();
    };
    w.f.act = () => w.f.setFrame(mode === 'bow' ? 1 : mode === 'wings' ? 2 : 0);
  }
  return {
    f: ws[0].f,
    birds: ws.map(w => w.f),
    state: () => ({ mode, hearts, at: ws.map(w => w.x) }),
    step({ dt }) {
      const was = t;
      t += dt;
      if (!mode) {
        time += dt;
        for (const [i, w] of ws.entries()) {
          const nx = idle(i);
          if (Math.abs(nx - w.x) > 1e-4) w.face = Math.sign(nx - w.x);
          w.x = nx;
        }
      } else if (mode === 'come' || mode === 'back') {
        const k = ease(Math.min(1, t / 1.8));
        for (const [i, w] of ws.entries()) {
          const to = mode === 'come' ? meet[i] : idle(i);
          w.x = w.from + (to - w.from) * k;
          w.face = mode === 'come' ? (i ? -1 : 1) : Math.sign(to - w.from) || w.face;
        }
        if (k >= 1) {
          if (mode === 'come') {
            mode = 'bow';
            t = 0;
            hearts++;
            sfx.chime();
          } else mode = null;
        }
      } else if (mode === 'bow') {
        if (Math.floor(t / 0.6) !== Math.floor(was / 0.6) && t < 3.2) {
          const [hx, hz] = S.at([mid, z]);
          S.confetti(hx, ws[0].f.y + 0.75, hz, ['#f4a6c4', '#f8dde4', '#e98f8f'], 3, S.heartGeo || S.starGeo, 0.9);
        }
        if (was < 0.8 && t >= 0.8) {
          const [hx, hz] = S.at([mid, z]);
          S.coins.reward('zwanen', hx, ws[0].f.y + 1.2, hz);
        }
        if (t > 3.8) {
          mode = 'wings';
          t = 0;
          sfx.flutter();
          for (const w of ws) w.f.hopV = 1.2;
        }
      } else if (mode === 'wings' && t > 0.8) {
        mode = 'back';
        t = 0;
        for (const w of ws) w.from = w.x;
      }
      for (const w of ws) place(w);
    }
  };
}
