// The village's loose fruit: every apple and pear that rolls about in the orchard on the brook's south bank, where it is
// and who has it.
//   the orchard  a tap on one of its trees shakes down two or three of its own fruit, apples or pears, that bounce and roll
//                (Oscar, 2026-12-21: the orchard "needs some sort of open ended thing")
//   the crates   eight apples and eight pears in the two crates by the brook (fruitcrates.js): a finger takes one out; burst open, they roll all over the lawn
//   a finger     takes hold of a piece of fruit and carries it: let go over the brook it falls in, anywhere else it
//                drops in the grass there
//   a tap        she walks to it and picks it up. Held, it can be given to whoever she taps next (a munch), eaten (a tap on
//                her), or thrown in the brook (a tap on the water). Walking into one nudges it along
//   the dog      when it is following her, it fetches one now and then and brings it to her feet; it sits and
//                watches where something is going on (dog.js, S.calm)
// Nothing is kept between visits: a new page has the crates full and the fruit on the trees. Fruit that ends where nobody
// can stand goes quietly away.
// (Until 2026-12-22 this was loosefruit.js, with a heap of apples on a fruit cart: "Get rid of the cart.")
import { THREE } from './kit.js';
import { ball } from './dog.js';
import { THINGS } from './things.js';
import { movers } from './walkfx.js';
import { RUN } from './rolling.js';

/** the fruit as a ball: the same drawing, the middle of its round part in the middle of the card, so that it turns about
 *  that, and that part as big as the ball it is (RUN.r). (The card of an apple in the hand has its stalk on top and its
 *  middle in the air over it: on the wheel and on the wood they hung a hand above the wood) */
const round = (spec, k, cx, cy, kx, ky, r) => ({
  w: 160,
  h: 160,
  frames: 1,
  size: (160 * RUN.r) / r,
  draw(g) {
    g.translate(80, 80);
    g.scale(kx / k, ky / k);
    g.translate(-cx * k, -cy * k);
    spec.draw(g, 0);
  }
});
const BALLS = {
  // (k: how much the spec's own drawing is enlarged; the round part's middle in its units; r: how big it comes out)
  appel: round(THINGS.appel, 2, 32, 41, 2.1, 2.45, 43),
  peer: round(THINGS.peer, 2, 34, 46, 2.1, 1.6, 45)
};
/** at most this many pieces of fruit about at once: past it a shaken tree only rustles */
const MOST = 22;
/** how far apart two loose ones come to lie: wide enough that one hardly covers the other from the camera */
const APART = 0.42;

/** (x, z): where fruit that is nowhere waits, the set's measure; y: the ground. Gives back step(dt), state() and what the
 *  brook needs. `run` is filled in by it: { over(cx, cy): is that spot of the screen over the water, enter(b, cx, cy),
 *  falls(b): does it roll into the water here, tap(b): one of its own tapped, bed(x): how high it is kept there, at: [x, y, z] } */
export function looseFruit(S, x, z, y) {
  const { girl, sfx } = S,
    me = {},
    run = {
      over: () => false,
      bed: () => 0.02,
      enter: () => false,
      falls: () => false,
      tap() {},
      at: null
    };
  S.rollers = S.rollers || [];
  const all = [];
  let n = 0;
  const make = kind => {
    n++;
    const b = ball(S, x, y, z, null, (kind === 'peer' ? 'boompeer' : 'kistappel') + n, BALLS[kind]);
    b.f.sink = -RUN.r;
    b.kind = kind;
    // (only what rolls free on the grass is anything for the dog, not what is in a crate)
    const rolls = b.moving;
    b.moving = () => b.state === 'loose' && rolls();
    b.state = 'gone';
    b.t = 0;
    b.f.g.visible = false;
    S.rollers.push(b);
    b.f.onTap = () => tapFruit(b);
    S.drag(b.f.g, finger(b));
    all.push(b);
    return b;
  };
  let held = null,
    shaken = 0,
    eaten = 0,
    carried = 0;
  const gone = b => {
    b.state = 'gone';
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
      who.hopV = 2.6;
      sfx.munch();
      const cs = b.kind === 'peer' ? ['#c9d67a', '#f6efe2'] : ['#e98f8f', '#f6efe2', '#d9706c'];
      S.confetti(who.x, (who.y || 0) + 0.6, who.z, cs, 8, undefined, 1.6);
      return 'appel'; // (a pear is liked as an apple is: likes.js)
    },
    () => (held ? 'appel' : null)
  );
  /** a tree shaken: two or three of its fruit drop from its crown at (px, pz) in the world, `crown` up, and roll off */
  const drop = (kind, px, pz, crown) => {
    const loose = all.filter(b => b.state !== 'gone').length;
    let k = 2 + (Math.random() < 0.5 ? 1 : 0);
    if (loose + k > MOST) k = MOST - loose;
    if (k <= 0) return false;
    shaken++;
    for (let i = 0; i < k; i++) {
      const b = all.find(q => q.state === 'gone' && q.kind === kind) || make(kind),
        a = (i / k) * 6.283 + Math.random();
      b.state = 'loose';
      b.f.fx = false;
      b.x = px + Math.cos(a) * 0.25;
      b.z = pz + 0.3 + Math.abs(Math.sin(a)) * 0.15; // (in front of the crown as the camera sees it, not inside the card)
      b.lift = crown - 0.2 - i * 0.12;
      b.vx = Math.cos(a) * 1.4;
      b.vz = 0.4 + Math.random() * 1.2;
      b.vy = 0.3;
      b.f.g.visible = true;
    }
    return true;
  };
  /** what is in her hands, given over to whatever asks for it (the brook) */
  const takeHeld = () => {
    const b = held;
    if (!b) return null;
    held = null;
    S.hands.free(me);
    girl.poseName = null;
    return b;
  };
  /** one out of the air: a fruit of `kind` that was away, at (x, z, lift) */
  const spare = (kind, x, z, lift) => {
    const b = all.find(q => q.state === 'gone' && q.kind === kind) || make(kind);
    Object.assign(b, { x, z, lift, held: null, vx: 0, vz: 0, vy: 0, state: 'run' });
    b.f.g.visible = true;
    return b;
  };
  /** it flies, past whatever stands there (out of a crate that bursts, off the end of a gutter), and comes down on the
   *  grass, no nearer than `front` (the world's z) */
  const fly = (b, vx, vy, vz, front) => {
    b.state = 'fly';
    Object.assign(b, { vx, vy, vz, front, held: null });
  };

  /* ---------------- under a finger ---------------- */
  const spot = new THREE.Vector3();
  function finger(b) {
    let from = null;
    return {
      start(cx, cy) {
        if (b.state !== 'loose' || b.held || S.playing() || S.flying()) return false;
        from = { cx, cy, x: b.x, z: b.z, z0: b.z, moved: false };
        return true;
      },
      move(cx, cy) {
        if (!from || (!from.moved && Math.hypot(cx - from.cx, cy - from.cy) < 9)) return;
        if (!from.moved) {
          if (b.state !== 'loose') return;
          from.moved = true;
          b.state = 'finger';
          b.vx = b.vz = b.vy = 0;
          b.to = null;
          b.up = b.lift;
          sfx.pluck();
        }
        // (over the trough it goes along at the trough's depth, anywhere else over the grass it was picked up from)
        const over = run.over(cx, cy),
          p = S.fingerAt(cx, cy, over ? spot.set(...run.at) : spot.set(b.x, y, from.z));
        if (!p) return;
        if (!over && p.y < y) {
          // (the finger is on the grass this side of it: along the grass towards the camera)
          const g = S.groundAt(cx, cy);
          if (g) {
            from.z = g[1];
            b.to = [g[0], 0.02, g[1]];
            return;
          }
        }
        // (never lower than the trough's wood under it)
        b.to = [p.x, Math.max(over ? run.bed(p.x) : 0.02, p.y - y - RUN.r), over ? run.at[2] : from.z];
      },
      end(cx, cy) {
        const q = from;
        from = null;
        if (!q) return;
        if (!q.moved) return void tapFruit(b);
        if (b.state !== 'finger') return;
        carried++;
        if (run.over(cx, cy) && run.enter(b)) return;
        let_go(q);
      },
      cancel() {
        const q = from;
        from = null;
        if (q && b.state === 'finger') let_go(q);
      }
    };
    function let_go(q) {
      b.state = 'loose';
      b.lift = b.up;
      if (!S.free(b.x, b.z, y)) {
        // (over something nobody can stand in: back to where it lay)
        b.state = 'home';
        b.to = [q.x, 0.02, q.z0];
        b.t = 0;
      }
    }
  }
  /** into her hands with it, from where it is */
  function take(b) {
    if (held) down();
    S.hands.take(me, down, eat);
    held = b;
    b.state = 'held';
    b.t = 0;
    b.from = [b.x, b.z, b.lift];
    b.vx = b.vz = b.vy = 0;
    sfx.hop();
  }
  function tapFruit(b) {
    if (S.playing()) return;
    if (b.state === 'run') return void run.tap(b);
    if (b.state !== 'loose' || b.held || held === b) return;
    // picked up: she walks to it and it goes into her hands
    S.walkThen(
      b.x - girl.face * 0.3,
      b.z + 0.1,
      () => {
        if (b.state !== 'loose' || b.held) return;
        take(b);
      },
      0.9
    );
  }
  /** its card where it is, whatever is under it */
  const show = b => {
    b.f.x = b.x;
    b.f.z = b.z;
    b.f.lift = 0;
    b.f.floatY = y + b.lift;
    b.f.tilt = b.roll;
  };
  return {
    holding: () => !!held,
    /** the kind of fruit in her hands or under a finger, or null */
    carrying: () => (held || all.find(b => b.state === 'finger') || {}).kind || null,
    run,
    drop,
    all,
    finger, // (its handlers for a drag: the crates hand a piece over with them)
    take,
    takeHeld,
    spare,
    gone,
    fly,
    state: () => ({
      loose: all.filter(b => b.state === 'loose').length,
      held: held ? held.kind : null,
      shaken,
      eaten,
      carried,
      at: all.map(b => [b.x, b.z, b.lift, b.state, b.f.name])
    }),
    step(dt) {
      for (const b of all) {
        if (b.state === 'gone' || b.state === 'eaten') continue;
        // (for watch.js: it goes as fast as the finger does)
        b.f.finger = b.state === 'finger' || b.state === 'home';
        if (b.state === 'fly') {
          b.vy -= 9.8 * dt;
          b.x += b.vx * dt;
          b.z += b.vz * dt;
          b.lift = Math.max(0, b.lift + b.vy * dt);
          b.roll -= (b.vx * dt) / RUN.r;
          if (b.lift === 0 && b.z < b.front) b.vy = 1.4; // (one more hop, clear of what it came out of)
          if (b.lift === 0 && b.z >= b.front) {
            b.state = 'loose';
            if (S.audible(b.x, b.z, 5)) sfx.thud(0.28);
          }
          b.f.fx = true;
          show(b);
          continue;
        }
        if (b.state === 'finger' || b.state === 'home') {
          if (b.to) {
            const k = Math.min(1, dt * (b.state === 'home' ? 7 : 18)),
              was = b.x;
            b.x += (b.to[0] - b.x) * k;
            b.up += (b.to[1] - b.up) * k;
            // (as fast in depth as across: it stays under the finger while it goes over to the trough)
            b.z += (b.to[2] - b.z) * k;
            b.roll -= ((b.x - was) / RUN.r) * 0.35;
          }
          b.lift = b.up;
          b.t += dt;
          if (b.state === 'home' && b.t > 0.8) {
            [b.x, , b.z] = b.to;
            b.state = 'loose';
          }
          b.f.fx = true;
          show(b);
          continue;
        }
        if (b.state === 'run') {
          // (in its crate, which moves it: fruitcrates.js)
          b.f.fx = true;
          show(b);
          continue;
        }
        if (b.f.floatY !== undefined) delete b.f.floatY;
        // (in her hands it lies against her: meant)
        b.f.fx = b.state === 'held';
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
          // (then exactly in them: eased after her hands every frame, it trailed her walking and went through her as she
          // turned. Oscar, 2026-12-23)
          b.x = x0 + (hx - x0) * k;
          b.z = z0 + (hz - z0) * k;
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
            // (the dog only just: what it ran into went all over the lawn)
            b.kick(b.x - q.x, b.z - q.z, ...(q.gentle ? [0.8, 0] : [2.2, 0.6]));
            break;
          }
        // (rolling over the brook's bank, it falls in)
        if (!b.held && Math.hypot(b.vx, b.vz) > 0.25 && run.falls(b)) continue;
        b.step(dt);
        // (fruit that has come to rest where nobody can stand is gone)
        if (!b.held && S.heightAt(b.x, b.z) === null && !b.moving()) gone(b);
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
          if (d > APART || d < 1e-4) continue;
          const p = (APART - d) / 2,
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
