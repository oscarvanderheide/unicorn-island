// The dog, and the ball that is hers to fetch. The dog waits where it lives until she comes: it never calls her.
//   close by     it gets up and looks at her
//   a tap        hello: a hop, two barks, and from then on it comes along with her, in the village, into the house and into the shop;
//                it never leaves the village (Oscar): when she goes over a bridge it sits at the edge and waits for her
//   she stops    it sits down beside her
//   a tap again  it rolls over on its back
//   the ball     a tap on the ball and she kicks it; it really rolls and bounces off things. The dog runs after it,
//                brings it back and drops it at her feet. Walking into the ball nudges it along
//   the kennel   while it comes along, a tap on its kennel (seek.js, S.kennel) and it trots to the door and goes in: its head
//                and front paws in the doorway, a drawing of the kennel's own. It stays until a tap on the kennel, then out it
//                comes with a hop and comes along again (Oscar, 2026-12-21)
//   an errand    somebody of the village has something for it (the postman's sausage, the sand girl's bone, the accordion to listen
//                to): one at a time, see `errand`
import { ANIMALS } from './animals.js';
import { E, piece } from './cut.js';
import { THINGS } from './things.js';
import { glued } from './gifts.js';
import { SCHOP, kickToe } from './kids.js';

/** a ball that rolls: kicked by a tap (she walks up to it, swings her leg back, and it goes off her toe) or nudged by walking into it. Cut from paper like the
 *  figures: a round card in six wedges of colour, like a beach ball, turning as it rolls */
const wedge = (a0, a1) => g => {
  g.moveTo(32, 32);
  g.arc(32, 32, 22, a0, a1);
  g.closePath();
};
const drawBall = () => g => {
  piece(g, '#f6efe2', E(32, 32, 22, 22));
  ['#e98f8f', '#f2c65c', '#9ed9cf', '#f6efe2', '#bba6ea', '#f6efe2'].forEach((c, i) =>
    piece(g, c, wedge((i * Math.PI) / 3, ((i + 1) * Math.PI) / 3), 0)
  );
  piece(g, '#fcf8f1', E(32, 32, 4.5, 4.5), 0.4);
};
export function ball(S, x, y, z, color = '#e98f8f', name = 'bal', spec = null) {
  // (`spec`: another card to roll, a coconut)
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]);
  const f = S.figure(name, spec || { w: 64, h: 64, draw: drawBall(color), frames: 1, size: 0.46 });
  f.noAside = true; // (she kicks it: she does not walk round it, paper.js roundThem)
  f.sink = -f.H / 2;
  f.mesh.position.y = -f.H / 2; // its card hangs from its own middle, so it turns about its middle (turned about its foot, half of every turn was under the ground)
  const b = { x: wx, z: wz, vx: 0, vz: 0, lift: 0, vy: 0, held: null, kicks: 0, roll: 0, f };
  // (as wide as it is drawn, and how high its middle is)
  const rad = f.H * (spec ? 0.42 : 22 / 64),
    mid = f.H / 2;
  const kick = (dx, dz, power = 5.2, up = 2.6) => {
    const l = Math.hypot(dx, dz) || 1;
    b.vx = (dx / l) * power;
    b.vz = (dz / l) * power;
    b.vy = up;
    b.held = null;
    b.kicks++;
    sfx.boing();
    b.onKick?.(dx / l, dz / l);
  };
  /* The kick. She stands where the toe of her shoe comes to the ball: beside it as the camera sees her, or right behind it when it
     goes away from us or towards us. Where she cannot stand (the edge of a jetty, a wall) she takes the nearest side where she
     can, and it goes off that way. `swing`: her leg on its way; the ball goes when the drawing with her toe on it is there */
  let swing = null,
    coming = null; // (the spot she is walking to, for a kick)
  const stand = (ux, uz) => {
    const yaw = S.camYaw(),
      [c, n] = [Math.cos(yaw), Math.sin(yaw)],
      sx = ux * c - uz * n,
      sz = ux * n + uz * c,
      side = Math.abs(sx) >= 0.5,
      [ahead, high] = kickToe(girl.kid),
      gap = ahead + Math.sqrt(Math.max(0, rad * rad - (high - mid) ** 2)),
      // (how far the ball is from her: to the right, and towards us)
      [r, t] = side ? [Math.sign(sx) * gap, sz * 0.1] : [0.06, Math.sign(sz) * 0.36];
    return {
      at: [b.x - (r * c + t * n), b.z - (-r * n + t * c)],
      dir: [ux, uz],
      view: side ? 'side' : sz > 0 ? 'front' : 'back',
      face: Math.sign(side ? sx : 1)
    };
  };
  const plan = () => {
    const want = b.wants?.(b.x - girl.x, b.z - girl.z),
      [dx, dz] = want || [b.x - girl.x, b.z - girl.z],
      a = Math.atan2(dz, dx),
      h = S.heightAt(b.x, b.z) ?? 0,
      // (not straight into something: it would come back through her at once)
      open = q => want || [0.4, 0.8, 1.2].every(d => S.free(b.x + Math.cos(q) * d, b.z + Math.sin(q) * d, h)),
      turns = [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9, 2.5, -2.5, Math.PI].map(q => a + q);
    for (const q of [...turns.filter(open), ...turns]) {
      const p = stand(Math.cos(q), Math.sin(q)),
        ph = S.heightAt(...p.at);
      if (ph !== null && Math.abs(ph - h) < 0.15 && S.clear(...p.at, h)) return p;
    }
    return null;
  };
  const go = (tries = 3) => {
    if (b.held || b.busy || S.playing()) return;
    // (on her unicorn, or with her hands full, she gives it a push)
    const p = S.riding() || girl.poseName ? null : plan(),
      push = () => {
        coming = null;
        if (!b.busy) kick(b.x - girl.x, b.z - girl.z);
      };
    if (!p) {
      const dx = b.x - girl.x,
        dz = b.z - girl.z,
        d = Math.hypot(dx, dz) || 1;
      return S.walkThen(b.x - (dx / d) * 0.45, b.z - (dz / d) * 0.45, push, 0.9);
    }
    const was = [b.x, b.z];
    for (let i = 0; i < 5; i++) girl.prime(i, 'schop', p.view);
    coming = p.at;
    S.walkThen(
      ...p.at,
      () => {
        coming = null;
        if (b.held || b.busy || S.playing()) return;
        // (it rolled on meanwhile: after it)
        if (Math.hypot(b.x - was[0], b.z - was[1]) > 0.06 && tries) return go(tries - 1);
        if (Math.hypot(girl.x - p.at[0], girl.z - p.at[1]) > 0.25 || girl.poseName) return push();
        b.vx = b.vz = 0;
        swing = { ...p, t: 0, hit: false, from: [girl.x, girl.z] };
      },
      0.9
    );
  };
  f.onTap = () => {
    if (!swing || swing.hit) go();
  };
  const endSwing = () => {
    swing = null;
    if (girl.poseName === 'schop') girl.poseName = girl.acting = null;
  };
  /** her leg, moment by moment. (Apart from `step`: it goes on while somebody else has the ball) */
  b.swing = dt => {
    const w = swing;
    if (!w) return;
    // (off she goes, or something else has her: no kick)
    if (girl.walking || S.playing() || S.riding() || (w.t && girl.poseName !== 'schop')) return endSwing();
    // (the last bit to her spot, while her leg goes back)
    const k = Math.min(1, (w.t += dt) / 0.16);
    if (!w.hit) {
      girl.x = w.from[0] + (w.at[0] - w.from[0]) * k;
      girl.z = w.from[1] + (w.at[1] - w.from[1]) * k;
    }
    [girl.dirX, girl.dirZ] = w.dir;
    if (w.view === 'side') girl.face = w.face;
    girl.poseName = 'schop';
    const frame = w.hit
      ? w.t < 0.1 ? SCHOP.hit : w.t < 0.42 ? SCHOP.through : SCHOP.down
      : w.t < 0.12 ? SCHOP.back : w.t < 0.36 ? SCHOP.high : SCHOP.hit;
    girl.acting = { view: w.view, frame };
    if (!w.hit && frame === SCHOP.hit && girl.drawnPose === 'schop' && girl.frame === SCHOP.hit) {
      w.hit = true;
      w.t = 0;
      if (!b.held) kick(...w.dir);
    } else if (w.hit && w.t > 0.54) endSwing();
  };
  b.kick = kick;
  b.step = dt => {
    b.swing(dt);
    if (b.busy) return;
    if (b.held) {
      // (in the dog's mouth; when it turns round the ball goes round to the other side, not in one frame)
      const h = b.held,
        k = Math.min(1, dt * 10);
      b.x += (h.x + h.face * 0.34 - b.x) * k;
      b.z += (h.z + 0.02 - b.z) * k;
      b.lift = 0.16;
      b.vx = b.vz = b.vy = 0;
    } else {
      // (not while she comes to kick it)
      const goal = coming && S.goal();
      if (coming && (!goal || Math.hypot(goal[0] - coming[0], goal[1] - coming[1]) > 0.05)) coming = null;
      if (girl.walking && !coming && !S.playing() && Math.hypot(girl.x - b.x, girl.z - b.z) < 0.34 && Math.hypot(b.vx, b.vz) < 1)
        kick(b.x - girl.x, b.z - girl.z, 2.4, 0.8); // walking into it nudges it
      const h = S.heightAt(b.x, b.z) ?? 0;
      // it rolls on, and bounces off whatever she could not walk through either (walls, the pond, the edge of the land)
      const nx = b.x + b.vx * dt,
        nz = b.z + b.vz * dt;
      if (S.free(nx, b.z, h)) b.x = nx;
      else b.vx *= -0.55;
      if (S.free(b.x, nz, h)) b.z = nz;
      else b.vz *= -0.55;
      const drag = Math.exp(-(b.lift > 0.01 ? 0.4 : 1.9) * dt);
      b.vx *= drag;
      b.vz *= drag;
      if (Math.hypot(b.vx, b.vz) < 0.12) b.vx = b.vz = 0;
      // Gravity acts only in flight. Measure the impact at the ground, not below
      // it at the end of a long frame, which used to start a fresh bounce at rest.
      if (b.lift > 0 || b.vy > 0) {
        const height = b.lift, speed = b.vy;
        b.lift += (speed - 4.9 * dt) * dt;
        b.vy -= 9.8 * dt;
        if (b.lift <= 0) {
          const impact = Math.sqrt(speed * speed + 19.6 * height);
          b.lift = 0;
          b.vy = impact > 1.4 ? impact * 0.45 : 0;
          if (b.vy && S.audible(b.x, b.z)) sfx.thud(Math.min(0.7, impact * 0.2));
        }
      } else b.vy = 0;
      b.roll -= (b.vx * dt) / 0.2;
    }
    f.x = b.x;
    f.z = b.z;
    f.lift = b.lift;
    f.tilt = b.roll;
    f.face = 1;
  };
  b.moving = () => !b.held && Math.hypot(b.vx, b.vz) > 0.4;
  return b;
}

/** the village's rooms: the dog comes in with her and stays by her there (in the shop it used to run off after the door outside, far off in the corner, and pop back) */
const INDOORS = new Set(['huis', 'winkel', 'kat']);

export function dog(S, x, z, theBall = null) {
  const { girl, sfx } = S,
    f = S.figure('hond', ANIMALS.hond),
    [hx, hz] = S.at([x, z]);
  f.x = hx;
  f.z = hz;
  f.face = 1;
  f.gentle = true;
  (S.nudgers = S.nudgers || []).push(f); // (lying fruit is nudged aside as it runs: loosefruit.js)
  /* Where something is going on that wants looking at (nothing does now; the village's mud tub did): S.calm = { busy(): is it going on now and is
     she at it, keep: [x0, z0, x1, z1] ground it stays off, seats: [[x, z], ..] where it may sit and watch, look: x }. Oscar, 2026-12-23: "i like
     the dog playing with the apples. but its a bit too wild. makes it difficult to concentrate on the gutters and wheel." So it
     goes after fruit only now and then, one piece, at a trot, and never there */
  let rest = 6,
    seat = null;
  const off = (x, z) => {
    const k = S.calm && S.calm.keep;
    return !!k && x > k[0] && x < k[2] && z > k[1] && z < k[3];
  };
  /** (x, z), or the nearest spot south of the ground it stays off */
  const beside = (x, z) => (off(x, z) ? [x, S.calm.keep[3] + 0.1] : [x, z]);
  /** what is worth running after: her ball always while it rolls; and once it has rested and nothing else is going on, one
   *  piece of fruit, rolling or lying about, that is not at her feet already */
  const fun = () => {
    if (theBall && !theBall.held && theBall.moving() && dist(theBall.x, theBall.z) < 14 && !off(theBall.x, theBall.z))
      return theBall;
    if (rest > 0 || (S.calm && S.calm.busy()) || S.playing()) return null;
    return (S.rollers || [])
      .filter(b => b.state === 'loose' && !b.held && !off(b.x, b.z))
      .filter(b => dist(b.x, b.z) < 7 && Math.hypot(b.x - girl.x, b.z - girl.z) > 1.8)
      .sort((a, b) => dist(a.x, a.z) - dist(b.x, b.z))[0];
  };
  let chase = theBall,
    mode = 'wait',
    t = 0,
    still = 0,
    hellos = 0,
    left = null;
  const dist = (ax, az) => Math.hypot(f.x - ax, f.z - az);
  const bark = () => {
    sfx.bark();
    setTimeout(() => sfx.bark(), 170);
  };
  const hearts = () => S.confetti(f.x, f.y + 0.7, f.z, ['#f4a6c4', '#f8dde4', '#e98f8f'], 9, undefined, 2.3);
  /** run towards a spot, round things where it can; true once it is there */
  const runTo = (tx, tz, dt, speed = 3.3, near = 0.25) => {
    const dx = tx - f.x,
      dz = tz - f.z,
      d = Math.hypot(dx, dz);
    if (d < near) {
      f.walking = false;
      return true;
    }
    const s = Math.min(speed, 1 + d * 2.2) * dt;
    f.walking = S.move(f, (dx / d) * s, (dz / d) * s);
    if (Math.abs(dx) > 0.15) f.face = Math.sign(dx);
    if (!f.walking && d > 5) {
      f.x = girl.x - girl.face * 0.8;
      f.z = girl.z + 0.25;
    } // stuck far behind (a wall between): it turns up at her side
    return false;
  };
  /* a sock from a tree, given to her (Oscar, 2026-12-03, every gift its own answer: gifts.js): she grabs it in her mouth,
     shakes it, and chases her own tail round and round on the spot with it (on the spot: not off through a flower bed),
     then flops on her back and the sock flies off in a puff */
  const sock = glued(f, fr => (fr <= 2 ? [165, 86] : null), 0.27, [0.42, 0.06], 0.25);
  let socks = 0,
    spin = null;
  f.onGift = kind => {
    if (kind !== 'sok') return false;
    endJob('sock');
    spin = [f.x, f.z];
    sock.set('hond-sok', THINGS.sok);
    mode = 'sock';
    t = 0;
    socks++;
    f.follows = true;
    sfx.yip();
    return true;
  };
  // (the kennel: the spot just in front of its door, as the camera sees it, so the dog never passes behind the card)
  let kWay = [],
    kWait = 0;
  const door = k => [k.x, k.z + Math.max(0.45, k.W * 0.36 + 0.2)];
  /* An errand: { name, food, secs, step(dt, h), end(why) }. `step` runs instead of its own life, says true when it is over; h is what
     it can do: h.run(x, z, speed, near) (round things), h.show(frame or null). The first one asked keeps it, but food goes before a
     song; what the girl does with it herself goes before all: the kennel and the sock, and her ball before a song.
     Gives back whether the dog comes */
  let job = null,
    shown = null,
    was = 'wait',
    way = [],
    wayTo = null,
    wayIn = 0;
  const endJob = why => {
    if (!job) return;
    const j = job;
    job = null;
    shown = null;
    mouth.off();
    f.lean = 0;
    f.walking = false;
    still = 0;
    t = 0;
    if (mode === 'errand') mode = was === 'wait' ? 'home' : 'follow';
    if (j.end) j.end(why);
  };
  const errand = j => {
    if (mode === 'errand' ? !(j.food && !job.food) : !['wait', 'home', 'follow', 'roll'].includes(mode)) return false;
    if (!S.land(girl.x, girl.z)) return false;
    if (mode === 'errand') endJob('other');
    was = mode === 'wait' || mode === 'home' ? 'wait' : 'follow';
    job = j;
    mode = 'errand';
    t = 0;
    way = [];
    wayTo = null;
    wayIn = 0;
    return true;
  };
  /** to (x, z) by the way-finder; true once there */
  const goTo = (x, z, dt, speed = 3.3, near = 0.25) => {
    if (Math.hypot(f.x - x, f.z - z) < near) {
      f.walking = false;
      return true;
    }
    wayIn -= dt;
    if (!wayTo || wayIn <= 0 || Math.hypot(wayTo[0] - x, wayTo[1] - z) > 0.8) {
      way = S.wayFor(f, x, z) || [];
      wayTo = [x, z];
      wayIn = 0.75;
    }
    while (way.length && Math.hypot(way[0][0] - f.x, way[0][1] - f.z) < 0.15) way.shift();
    const [nx, nz] = way.length > 1 ? way[0] : [x, z],
      dx = nx - f.x,
      dz = nz - f.z,
      d = Math.hypot(dx, dz) || 1,
      st = Math.min(d, speed * dt);
    // (never put anywhere: what it cannot reach it gives up, by the errand's own time)
    f.walking = S.move(f, (dx / d) * st, (dz / d) * st);
    if (Math.abs(dx) > 0.1) f.face = Math.sign(dx);
    return false;
  };
  // (what an errand has it carry, crosswise in its mouth: standing and trotting, and sitting)
  const mouth = glued(f, fr => (fr < 3 ? [165, 88] : fr === 3 ? [159, 84] : null), 0.17, [0.5, 0.5]);
  const hands = {
    f,
    run: null,
    show: fr => (shown = fr),
    bark,
    hearts,
    hold: (key, D) => (D ? mouth.set(key, D) : mouth.off())
  };
  const kennelTap = () => {
    const k = S.kennel;
    if (mode === 'errand' && was === 'follow') endJob('kennel');
    if (mode === 'in') {
      k.setFrame(0);
      f.g.visible = true;
      [f.x, f.z] = door(k);
      f.face = girl.x < f.x ? -1 : 1;
      f.hopV = 3;
      k.wob = 1;
      bark();
      mode = 'follow';
      still = 0;
      t = 0;
      return true;
    }
    if (mode !== 'follow' && mode !== 'roll') return false;
    mode = 'toKennel';
    t = 0;
    kWay = [];
    kWait = 0;
    sfx.yip();
    return true;
  };
  f.onTap = () => {
    if (mode === 'in' || mode === 'toKennel') return;
    if (mode === 'fetch' || mode === 'bring' || mode === 'sock') return;
    // (busy: it looks up with a yip and goes on)
    if (mode === 'errand') {
      f.hopV = 2;
      sfx.yip();
      return;
    }
    f.hopV = 3.2;
    hellos++;
    hearts();
    if (mode === 'wait' || mode === 'home') {
      bark();
      mode = 'follow';
      f.follows = true;
      t = 0;
    } else {
      mode = 'roll';
      t = 0;
      sfx.yip();
    } // already her friend: belly up
  };
  /** which drawing: 0 stand, 1 and 2 trot, 3 sit with her tongue out, 4 on her back, 5 howls */
  f.act = tick => {
    f.setFrame(
      shown !== null && !f.walking
        ? shown
        : mode === 'roll'
          ? 4
          : f.walking
            ? 1 + (Math.floor(tick / 2) % 2)
            : still > 1.4
              ? 3
              : 0
    );
  };
  // (in the air, in the brook, shaking itself: brookplay.js has it, and gives it back where it stands)
  const loan = {
    may: () => ['wait', 'home', 'follow', 'roll'].includes(mode),
    lift() {
      f.lean = 0;
      if (mode === 'roll') mode = 'follow';
    },
    done() {
      still = 0;
      t = 0;
      if (mode === 'wait') mode = 'home';
    }
  };
  const step = ({ dt }) => {
    if (f.aloft) return;
    t += dt;
    if (mode !== 'fetch' && mode !== 'bring') rest -= dt;
    sock.step();
    if (S.kennel && !S.kennel.tapFirst) S.kennel.tapFirst = kennelTap;
    if (mode === 'in') {
      f.walking = false;
      f.follows = false;
      return;
    }
    if (mode === 'toKennel') {
      // to the door (round things), then in: the dog's card goes, the kennel shows it lying in the doorway
      const k = S.kennel,
        [dx, dz] = door(k);
      f.follows = false;
      // (round the kennel by the way-finder, when it starts from behind it: straight on, it stood stuck at its back)
      kWait -= dt;
      if (kWait <= 0) {
        kWay = S.wayFor(f, dx, dz) || [];
        kWait = 0.75;
      }
      while (kWay.length && Math.hypot(kWay[0][0] - f.x, kWay[0][1] - f.z) < 0.15) kWay.shift();
      const [nx, nz] = kWay[0] || [dx, dz];
      runTo(nx, nz, dt, 3.3, kWay.length ? 0.1 : 0.3);
      if (t > 12) {
        mode = 'follow';
        return;
      } // (could not get there: back to her)
      if (!kWay.length && Math.hypot(f.x - dx, f.z - dz) < 0.32) {
        f.walking = false;
        f.g.visible = false;
        k.setFrame(1);
        k.wob = 0.7;
        sfx.rustle && sfx.rustle();
        mode = 'in';
      }
      return;
    }
    if (mode === 'sock') {
      // a shake on the spot, then round and round her, the sock flapping
      if (t < 0.7) {
        f.walking = false;
        f.lean = Math.sin(t * 30) * 0.12;
        if (Math.floor(t * 6) !== Math.floor((t - dt) * 6)) sfx.yip();
      } else if (t < 4.2) {
        f.lean = 0;
        const a = (t - 0.7) * 5.5,
          r = 0.42;
        runTo(spin[0] + Math.cos(a) * r, spin[1] + Math.sin(a) * r * 0.7, dt, 4, 0.05);
        f.face = Math.sin(a) > 0 ? -1 : 1;
      } else {
        mode = 'roll';
        t = 0;
        sock.off();
        hearts();
        sfx.bark();
        S.confetti(f.x, f.y + 0.9, f.z, ['#fbf7ee', '#f08f8f', '#f6efe2'], 14, undefined, 2.6);
      }
      return;
    }
    if (mode === 'errand') {
      const r = !job.food && fun() === theBall && theBall;
      if (r && was === 'follow') endJob('ball');
      else if (t > (job.secs || 30) || (was === 'follow' && !S.land(girl.x, girl.z))) endJob('late');
      else {
        hands.run = (x, z, speed, near) => goTo(x, z, dt, speed, near);
        f.walking = false;
        if (job.step(dt, hands)) endJob('done');
      }
      if (mode === 'errand') return;
    }
    if (mode === 'home') {
      // (never greeted: back to its own spot by the kennel, and it waits there again)
      if (goTo(hx, hz, dt, 2.6, 0.2)) mode = 'wait';
      return;
    }
    if (mode === 'wait') {
      f.walking = false;
      still = dist(girl.x, girl.z) < 3 ? 0 : 9;
      if (still === 0) f.face = girl.x < f.x ? -1 : 1;
      return;
    } // sitting, until she is close: then up and looking at her
    if (mode === 'roll') {
      f.walking = false;
      if (t > 1.5) {
        mode = 'follow';
        still = 0;
      }
      return;
    }
    // (the ball, or now and then a piece of the fruit that lies about: loosefruit.js)
    if (mode === 'follow') {
      const r = fun();
      if (r) {
        chase = r;
        mode = 'fetch';
        t = 0;
        if (r !== theBall) rest = 22 + Math.random() * 14;
        sfx.yip();
      }
    }
    const easy = chase !== theBall;
    // (fruit it was after, and now the wheel is at work or it rolled in there: it lets it be)
    if ((mode === 'fetch' || mode === 'bring') && easy && S.calm && (S.calm.busy() || off(chase.x, chase.z))) {
      if (chase.held === f) chase.held = null;
      mode = 'follow';
      still = 0;
    }
    if (mode === 'fetch') {
      // after the ball; picks it up once it has nearly stopped rolling
      if (chase.held && chase.held !== f) {
        mode = 'follow';
        return;
      } // (she picked it up first)
      if (runTo(chase.x - f.face * 0.3, chase.z, dt, easy ? 2.4 : 4.4, 0.45) && !chase.moving()) {
        chase.held = f;
        mode = 'bring';
        t = 0;
      }
      if (t > 9) mode = 'follow';
      return;
    }
    if (mode === 'bring') {
      // back to her, and down at her feet
      if (runTo(...beside(girl.x + girl.face * 0.75, girl.z + 0.15), dt, easy ? 2.2 : 3.8, 0.3) || t > 9) {
        chase.held = null;
        chase.x = f.x + f.face * 0.4;
        chase.z = f.z + 0.05;
        chase.vy = easy ? 0.6 : 1.6;
        if (!easy) {
          f.hopV = 2.6;
          bark();
        }
        mode = 'follow';
        still = 0;
      }
      return;
    }
    // the village is its home: when she is off it (a bridge, another island) it waits where she left, looking after her
    const home = S.land(girl.x, girl.z) || INDOORS.has(S.where());
    f.follows = home;
    if (S.land(girl.x, girl.z)) left = [girl.x, girl.z];
    if (!home) {
      if (left && !runTo(left[0], left[1], dt, 3.3, 0.4)) {
        still = 0;
        return;
      }
      f.walking = false;
      still += dt;
      f.face = girl.x < f.x ? -1 : 1;
      return;
    }
    // (she is busy at a place like that: it sits down beside it and watches)
    if (S.calm && S.calm.busy()) {
      // (the first seat that is not right where she stands)
      const clear = q => q && Math.hypot(q[0] - girl.x, q[1] - girl.z) > 1.4;
      if (!clear(seat)) seat = S.calm.seats.find(clear) || S.calm.seats[0];
      if (goTo(...seat, dt, 2.4, f.walking ? 0.15 : 0.35)) {
        still = Math.max(still, 1.5);
        f.face = S.calm.look > f.x ? 1 : -1;
      } else still = 0;
      return;
    }
    seat = null;
    // coming along: a few steps behind her, sitting down when she has stood still for a while
    const [ax, az] = beside(girl.x, girl.z),
      d = dist(ax, az);
    if (d > 1.7 && !S.playing()) {
      runTo(...beside(girl.x - girl.face * 1.1, girl.z + 0.35), dt, 3.3, 0.5);
      still = 0;
    } else {
      f.walking = false;
      still += dt;
      if (d < 2.5) f.face = girl.x < f.x ? -1 : 1;
    }
  };
  return {
    f,
    step,
    errand: j => !f.aloft && errand(j),
    loan,
    kennel: kennelTap,
    state: () => ({ mode, job: job && job.name, socks, hellos, still, frame: f.frame, at: [f.x, f.z], home: f.follows })
  };
}
