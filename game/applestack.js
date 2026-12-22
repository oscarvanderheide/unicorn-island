// The village's loose fruit: the fruit stall's pyramid of apples, and what falls from the orchard's trees (Oscar,
// 2026-12-21: the stall "doesnt really serve a purpose ... some sort of fun interaction", and the orchard "needs some sort
// of open ended thing"; he picked the tumbling pyramid and shaking the fruit trees from Claude's ideas).
//   the pyramid  five paper apples on the counter, three and two (with a third row it looked unnatural: Oscar, 2026-12-21)
//   a tap on it  she walks up and pulls one from the bottom: the whole pyramid tips off the front of the counter and the
//                apples really fall, bounce and roll over the lawn (each is a ball of dog.js), off walls and the brook's edge
//   the orchard  a tap on one of its trees shakes down two or three of its own fruit, apples or pears, that bounce and roll
//   the dog      when it is following her, it runs after rolling fruit and brings it to her feet, as with the ball
//   loose fruit  walking into one nudges it along; a tap on one and she picks it up. Held, it can be given to whoever she
//                taps next (a munch), or a tap on the stall puts it back on the counter in the next free place, bottom row
//                first; with the pyramid whole it goes into the basket. All five back, the basket gives a little hop
// Nothing is kept between visits: a new page has the pyramid whole and the fruit on the trees. Fruit that ends where
// nobody can stand goes quietly back onto the counter, or into the basket.
import { ball } from './dog.js';
import { THINGS } from './things.js';
import { movers } from './walkfx.js';

/** the places in the crate on the counter (the stall's own measure, its middle at 0, 0; up from the counter's top), bottom
 *  row first: a loose heap, not rows laid out by a ruler (Oscar, 2026-12-21: "the way the apples are stacked looks very
 *  unnatural"). Two deep at the bottom, the next ones lying in the hollows, one on top */
const SLOTS = [
  [-0.68, 0.0, 0.18],
  [-0.44, 0.015, 0.19],
  [-0.21, 0.0, 0.17],
  [0.02, 0.01, 0.18],
  [-0.57, 0.1, 0.1],
  [-0.31, 0.085, 0.09],
  [-0.07, 0.105, 0.11],
  [-0.49, 0.2, 0.135],
  [-0.17, 0.185, 0.14],
  [-0.34, 0.285, 0.12]
];
/** at most this many pieces of fruit about at once: past it a shaken tree only rustles */
const MOST = 22;

/** (x, z): the stall's middle in the set's measure, y its ground, top: the counter's height over it. `front`: where she
 *  stands at the counter, the world's measure. Gives back step(dt), state(), holding(), put() for the stall's own tap and
 *  drop() for the trees */
export function appleStack(S, x, z, y, top, front, onWhole) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]),
    me = {};
  S.rollers = S.rollers || [];
  const all = [];
  let n = 0;
  const make = kind => {
    n++;
    // (a little bigger than an apple in a hand: rolling in the grass, the paper size was a red dot)
    const b = ball(S, x, y, z, null, (kind === 'peer' ? 'boompeer' : 'kraamappel') + n, {
      ...THINGS[kind],
      size: 0.36
    });
    b.kind = kind;
    // (only what rolls free on the grass is anything for the dog, not what is on its way down the apple run)
    const rolls = b.moving;
    b.moving = () => b.state === 'loose' && rolls();
    b.slot = -1;
    b.state = 'gone';
    b.t = 0;
    b.f.g.visible = false;
    S.rollers.push(b);
    b.f.onTap = () => tapFruit(b);
    all.push(b);
    return b;
  };
  let held = null,
    tumbles = 0,
    restacked = 0,
    shaken = 0,
    eaten = 0,
    basketed = 0;
  const free = () =>
    SLOTS.findIndex((_, i) => !all.some(b => (b.state === 'stack' || b.state === 'place') && b.slot === i));
  const seat = b => {
    const s = SLOTS[b.slot];
    b.x = wx + s[0];
    b.z = wz + s[2];
    b.lift = top + s[1];
    b.vx = b.vz = b.vy = 0;
    b.roll = 0;
    b.held = null;
    // (they lie against one another in their heap: meant, not cutting into each other)
    b.f.fx = true;
  };
  for (let i = 0; i < SLOTS.length; i++) {
    const b = make('appel');
    b.slot = i;
    b.state = 'stack';
    b.f.g.visible = true;
    seat(b);
  }
  const gone = b => {
    b.state = 'gone';
    b.slot = -1;
    b.held = null;
    b.vx = b.vz = b.vy = 0;
    b.f.g.visible = false;
    delete b.f.floatY; // (eaten, the meal held it up at her hand)
  };
  // a tap on her with it in her hands: she eats it (paper.js munch)
  const eat = () => {
    const b = held;
    if (!b) return;
    held = null;
    b.state = 'eaten';
    b.f.lift = 0;
    eaten++;
    S.munch(b.f, () => gone(b));
  };
  const down = () => {
    // (her hands were wanted for something else: it rolls off at her feet)
    const b = held;
    if (!b) return;
    held = null;
    b.state = 'loose';
    b.x = girl.x + girl.face * 0.3;
    b.z = girl.z + 0.1;
    b.lift = 0.4;
    b.vy = 0.5;
    b.vx = girl.face * 0.6;
    girl.poseName = null;
  };
  // held, it is a gift for whoever she taps next
  S.offer(
    who => {
      if (!held) return false;
      const b = held;
      held = null;
      S.hands.free(me);
      girl.poseName = null;
      gone(b);
      eaten++;
      if (who.keepsFood) {
        who.fruit = b.kind;
        return 'appel';
      }
      who.hopV = 2.6;
      sfx.munch();
      const cs = b.kind === 'peer' ? ['#c9d67a', '#f6efe2'] : ['#e98f8f', '#f6efe2', '#d9706c'];
      S.confetti(who.x, (who.y || 0) + 0.6, who.z, cs, 8, undefined, 1.6);
      return 'appel'; // (a pear is liked as an apple is: likes.js)
    },
    () => (held ? 'appel' : null)
  );
  /** the pyramid tips: every apple still on the counter slides to its front edge and off */
  const tumble = () => {
    const on = all.filter(b => b.state === 'stack');
    if (!on.length) return;
    tumbles++;
    sfx.rustle && sfx.rustle();
    for (const b of on) {
      b.state = 'tip';
      b.t = -0.06 * SLOTS[b.slot][1] * 5; // (the bottom row first, the top one a moment after)
    }
  };
  /** the fruit in her hands onto the counter, in the next free place; with the pyramid whole, into the basket */
  const put = () => {
    if (!held) return false;
    S.walkThen(
      front[0],
      front[1],
      () => {
        const b = held;
        if (!b) return;
        held = null;
        S.hands.free(me);
        girl.poseName = null;
        girl.view = 'back';
        sfx.hop();
        const i = b.kind === 'appel' ? free() : -1;
        if (i < 0) {
          gone(b);
          basketed++;
          onWhole && onWhole(false);
          return;
        }
        // (from her hands onto the counter in a little arc, not in one frame)
        b.slot = i;
        b.state = 'place';
        b.t = 0;
        b.from = [b.x, b.z, b.f.lift];
        restacked++;
        if (free() < 0) onWhole && onWhole(true);
      },
      1.2
    );
    return true;
  };
  /** a tree shaken: two or three of its fruit drop from its crown at (px, pz) in the world, `crown` up, and roll off */
  /* (`into(b, i, k)`: a tree over the apple run's trough, applerun.js: its fruit is that one's from the first moment) */
  const drop = (kind, px, pz, crown, into = null) => {
    const loose = all.filter(b => b.state !== 'gone').length;
    let k = 2 + (Math.random() < 0.5 ? 1 : 0);
    if (loose + k > MOST) k = MOST - loose;
    if (k <= 0) return false;
    shaken++;
    for (let i = 0; i < k; i++) {
      const b = all.find(q => q.state === 'gone' && q.kind === kind) || make(kind),
        a = (i / k) * 6.283 + Math.random();
      b.state = 'loose';
      b.slot = -1;
      b.f.fx = false;
      b.x = px + Math.cos(a) * 0.25;
      b.z = pz + 0.3 + Math.abs(Math.sin(a)) * 0.15; // (in front of the crown as the camera sees it, not inside the card)
      b.lift = crown - 0.2 - i * 0.12;
      b.vx = Math.cos(a) * 1.4;
      b.vz = 0.4 + Math.random() * 1.2;
      b.vy = 0.3;
      b.f.g.visible = true;
      if (into) into(b, i, k);
    }
    return true;
  };
  /** what is in her hands, given over to whatever asks for it (the apple run's trough, the picker's basket) */
  const takeHeld = () => {
    const b = held;
    if (!b) return null;
    held = null;
    S.hands.free(me);
    girl.poseName = null;
    return b;
  };
  /** a piece of fruit from anywhere into the crate in a little arc; no room left (or a pear): it is put away */
  const crate = b => {
    const i = b.kind === 'appel' ? free() : -1;
    if (i < 0) {
      gone(b);
      return false;
    }
    b.slot = i;
    b.state = 'place';
    b.t = 0;
    b.f.g.visible = true;
    b.from = [b.x, b.z, b.lift];
    return true;
  };
  /** one out of the air: a fruit of `kind` that was away, at (x, z, lift) */
  const spare = (kind, x, z, lift) => {
    const b = all.find(q => q.state === 'gone' && q.kind === kind) || make(kind);
    Object.assign(b, { x, z, lift, slot: -1, held: null, vx: 0, vz: 0, vy: 0, state: 'run' });
    b.f.g.visible = true;
    return b;
  };
  /** an apple taken from somewhere else (the crates by the east lane, seek.js): she walks to `stand` and it comes out of
   *  (fx, fz, up) into her hands */
  const pick = (from, stand) => {
    if (S.playing() || S.munching()) return false;
    if (held) return false;
    S.walkThen(
      stand[0],
      stand[1],
      () => {
        if (held) return;
        const b = all.find(q => q.state === 'gone' && q.kind === 'appel') || make('appel');
        S.hands.take(me, down, eat);
        held = b;
        b.state = 'held';
        b.slot = -1;
        b.t = 0;
        b.from = from;
        [b.x, b.z, b.f.lift] = from;
        b.f.fx = false;
        b.f.g.visible = true;
        sfx.hop();
      },
      0.6
    );
    return true;
  };
  function tapFruit(b) {
    if (S.playing()) return;
    if (b.state === 'stack') {
      if (held) return void put();
      S.walkThen(front[0], front[1], () => ((girl.view = 'back'), tumble()), 1.2);
      return;
    }
    if (b.state !== 'loose' || b.held || held === b) return;
    // picked up: she walks to it and it goes into her hands
    S.walkThen(
      b.x - girl.face * 0.3,
      b.z + 0.1,
      () => {
        if (b.state !== 'loose' || b.held) return;
        if (held) down();
        S.hands.take(me, down, eat);
        held = b;
        b.state = 'held';
        b.t = 0;
        b.from = [b.x, b.z, b.lift];
        b.vx = b.vz = b.vy = 0;
        sfx.hop();
      },
      0.9
    );
  }
  return {
    holding: () => !!held,
    put,
    tumble,
    drop,
    pick,
    all,
    takeHeld,
    crate,
    spare,
    gone,
    state: () => ({
      stacked: all.filter(b => b.state === 'stack' || b.state === 'place').length,
      loose: all.filter(b => b.state === 'loose').length,
      held: held ? held.kind : null,
      tumbles,
      restacked,
      shaken,
      eaten,
      basketed,
      at: all.map(b => [b.x, b.z, b.lift, b.state, b.f.name])
    }),
    step(dt) {
      for (const b of all) {
        if (b.state === 'gone' || b.state === 'eaten') continue;
        if (b.state === 'stack') {
          seat(b);
          b.f.x = b.x;
          b.f.z = b.z;
          b.f.lift = b.lift;
          b.f.tilt = 0;
          continue;
        }
        if (b.state === 'tip') {
          // over the counter's front edge: forward a hand's width and tipping, then it falls
          b.t += dt;
          if (b.t < 0) continue;
          const k = Math.min(1, b.t / 0.22),
            s = SLOTS[b.slot];
          b.z = wz + s[2] + (0.52 - s[2]) * k;
          b.lift = top + s[1] + Math.sin(k * Math.PI) * 0.16; // (up over the crate's lip)
          b.f.x = b.x;
          b.f.z = b.z;
          b.f.lift = b.lift;
          b.f.tilt = -k * 0.8;
          if (k >= 1) {
            b.state = 'loose';
            b.slot = -1;
            b.vx = (s[0] + 0.33) * 3.2 + (Math.random() - 0.5) * 1.2;
            b.vz = 2.4 + Math.random() * 1.6;
            b.vy = 0.6;
            sfx.thud && sfx.thud();
          }
          continue;
        }
        if (b.state === 'place') {
          b.t += dt;
          const k = Math.min(1, b.t / 0.28),
            s = SLOTS[b.slot],
            [x0, z0, l0] = b.from;
          b.x = x0 + (wx + s[0] - x0) * k;
          b.z = z0 + (wz + s[2] - z0) * k;
          b.f.x = b.x;
          b.f.z = b.z;
          b.f.lift = l0 + (top + s[1] - l0) * k + Math.sin(k * Math.PI) * 0.15;
          if (k >= 1) {
            b.state = 'stack';
            seat(b);
          }
          continue;
        }
        if (b.state === 'run') {
          // (on its way through the apple run, which moves it: applerun.js)
          b.f.fx = true;
          b.f.x = b.x;
          b.f.z = b.z;
          b.f.lift = 0;
          b.f.floatY = y + b.lift;
          b.f.tilt = b.roll;
          continue;
        }
        if (b.f.floatY !== undefined) delete b.f.floatY;
        // (in her hands it lies against her: meant)
        b.f.fx = b.state === 'held' || b.state === 'stack';
        if (b.state === 'held') {
          b.f.g.visible = !S.playing();
          const h = S.hand();
          girl.poseName = 'hold';
          // (up from the grass into her hands in a moment, not in one frame)
          b.t += dt;
          const k = b.from ? Math.min(1, b.t / 0.22) : 1,
            [x0, z0, l0] = b.from || [0, 0, 0],
            hx = h.x + girl.face * 0.05,
            hz = h.z + 0.05,
            hl = Math.max(0, h.y - 0.07 - (S.heightAt(hx, hz) ?? h.y));
          if (k < 1) {
            b.x = x0 + (hx - x0) * k;
            b.z = z0 + (hz - z0) * k;
          } else {
            // (when she turns round it goes round to her other hand, not in one frame)
            const q = Math.min(1, dt * 12);
            b.x += (hx - b.x) * q;
            b.z += (hz - b.z) * q;
          }
          b.f.x = b.x;
          b.f.z = b.z;
          b.f.lift = l0 + (hl - l0) * k;
          continue;
        }
        b.f.g.visible = true;
        // (whoever runs into lying fruit nudges it aside, the dog and the unicorn as she does: not through it)
        if (!b.held && Math.hypot(b.vx, b.vz) < 1.2)
          for (const q of [...movers(S), ...(S.nudgers || [])]) {
            if (q === girl || Math.hypot(q.x - b.x, q.z - b.z) > 0.5) continue;
            b.kick(b.x - q.x, b.z - q.z, 2.2, 0.6);
            break;
          }
        b.step(dt);
        // (fruit that has come to rest where nobody can stand goes back onto the counter, or into the basket)
        if (!b.held && S.heightAt(b.x, b.z) === null && !b.moving()) {
          const i = b.kind === 'appel' ? free() : -1;
          if (i >= 0) {
            b.slot = i;
            b.state = 'stack';
            seat(b);
          } else gone(b);
        }
      }
      // (loose fruit does not lie inside each other: two that touch are pushed apart along the ground)
      for (let i = 0; i < all.length; i++)
        for (let j = i + 1; j < all.length; j++) {
          const a = all[i],
            c = all[j];
          if (a.state !== 'loose' || c.state !== 'loose' || a.held || c.held) continue;
          const dx = c.x - a.x,
            dz = c.z - a.z,
            d = Math.hypot(dx, dz);
          if (d > 0.36 || d < 1e-4) continue;
          const p = (0.36 - d) / 2,
            ux = dx / d,
            uz = dz / d;
          // (never pushed off where one can stand: into the brook or the pond)
          if (S.heightAt(a.x - ux * p, a.z - uz * p) !== null) {
            a.x -= ux * p;
            a.z -= uz * p;
          }
          if (S.heightAt(c.x + ux * p, c.z + uz * p) !== null) {
            c.x += ux * p;
            c.z += uz * p;
          }
        }
    }
  };
}
