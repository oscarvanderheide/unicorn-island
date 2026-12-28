// Toys: things that take her over for a while. Each is built from the kit at a place on a set and handed to the stage
// with S.play(toy) when she gets on; while she plays the stage gives the toy her input every frame (toy.step(dt, inp)):
//   inp.x    -1, 0 or 1: the stick, or a finger held left or right of her
//   inp.act  she was touched, or the jump key went down: for getting off
// One rule for every input: sideways pushes, touching her gets off. The toy moves her (S.girl: x, z, lift, lean, poseName,
// face) and calls S.stopPlay() when she is off. toy.look is where the camera looks meanwhile, so the picture holds still.
import { THREE, paper, clamp } from './kit.js';
import { S as cS } from './cut.js';
import { KLIM, SWING_ROPE } from './kids.js';
import { come, home, run } from './sister.js';

const COL = {
  post: '#5f9fae',
  bar: '#e6b748',
  seat: '#d9706c',
  rope: '#efe8dc',
  chute: '#f2c65c',
  side: '#e2803e',
  rung: '#f4ecdc',
  deck: '#6fb0b8'
};
const box = (parent, w, h, d, x, y, z, col, rz = 0) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
  m.position.set(x, y, z);
  m.rotation.z = rz;
  m.castShadow = m.receiveShadow = true;
  parent.add(m);
  return m;
};
/** a strip of card from (x0, y0) to (x1, y1) in the x-y plane, at depth z */
const beam = (parent, x0, y0, x1, y1, z, t, col, d = t) =>
  box(parent, Math.hypot(x1 - x0, y1 - y0), t, d, (x0 + x1) / 2, (y0 + y1) / 2, z, col, Math.atan2(y1 - y0, x1 - x0));

/** The swing: a real pendulum, swinging left and right. A push in the direction she is already going, as she comes through
 *  the bottom, adds a little; a push against it brakes. So holding one way does almost nothing and pushing in time takes her
 *  higher and higher. Touching her (or the jump key) lets go: she flies as far as the swing throws her.
 *  `o.shape`, `o.shoe`: the shape she leaves in the sand and the shoe that flies off (swingjokes.js); `o.lands(x)`: the spots
 *  [x, z] in the open where she may come down flat when the swing throws her to x, the best first */
export function swing(S, x, y, z, o = {}) {
  const { girl, sfx } = S,
    PY = 2.0,
    L = 1.5,
    K = (9.8 / L) * 0.8,
    DAMP = 0.14,
    PUSH = 1.45,
    MAX = o.branch ? 0.7 : 1.25,
    THROW = 1.45;
  const [wx, wz] = S.at([x, z]);
  const frame = new THREE.Group();
  frame.position.set(x, y, z);
  S.root.add(frame);
  const pivot = new THREE.Group();
  pivot.position.set(0, PY, 0);
  pivot.userData.live = true;
  frame.add(pivot);
  // A bough has two knots side by side, as far apart as her two fists (kids.js SWING_ROPE). Board, ropes and girl tilt together,
  // so no rope ever comes across her; the knots stay on the bough
  const ropes = [],
    HALF = SWING_ROPE / 200,
    // (she sits just before the ropes; so much higher, that from the camera her fists still lie on them)
    FRONT = o.branch ? 0.2 : 0,
    UP = FRONT * 0.46;
  if (o.branch) {
    for (const dx of [-HALF, HALF]) {
      const rope = new THREE.Group();
      rope.position.set(dx, PY, 0);
      rope.userData.live = true;
      rope.userData.dx = dx;
      frame.add(rope);
      ropes.push(rope);
      box(rope, 0.034, L, 0.034, 0, -L / 2, 0, '#e5c486');
      for (const h of [0, -L + 0.07]) box(rope, 0.075, 0.09, 0.07, 0, h, 0, '#c89655');
    }
    box(pivot, 0.7, 0.06, 0.24, 0, 0, 0, '#b67743');
    box(pivot, 0.7, 0.025, 0.24, 0, 0.045, 0, '#e7b770');
    pivot.position.y = PY - L;
    const pad = new THREE.Mesh(
      new THREE.BoxGeometry(0.9, 0.56, 0.48),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    pad.position.y = 0.18;
    pivot.add(pad);
    // (and the place where it hangs, ropes and all: a finger finds it there also while the empty seat still swings)
    const place = new THREE.Mesh(new THREE.BoxGeometry(0.8, PY - 0.4, 0.3), pad.material);
    place.position.y = 0.3 + (PY - 0.4) / 2;
    frame.add(place);
    frame.userData.walkIn = true;
    // (nobody walks through the board as it hangs there; the rest of the frame is only for a finger)
    S.solid({ x, z, r: 0.28 });
  } else {
    for (const fz of [-0.5, 0.5]) for (const s of [-1, 1]) beam(frame, s * 1.25, 0, 0, PY + 0.05, fz, 0.09, COL.post); // an A in front and one behind
    box(frame, 0.11, 0.11, 1.25, 0, PY + 0.06, 0, COL.bar); // the bar across the top
    for (const rz of [-0.17, 0.17]) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, L, 5), paper(COL.rope));
      r.position.set(0, -L / 2, rz);
      r.castShadow = true;
      pivot.add(r);
    }
    box(pivot, 0.5, 0.05, 0.42, 0, -L, 0, COL.seat);
    for (const fz of [-0.5, 0.5]) for (const s of [-1, 1]) S.solid({ x: x + s * 1.25, z: z + fz, r: 0.07 });
  }
  const SIT = o.branch ? 'schom' : 'sit',
    VIEW = o.branch ? 'front' : 'side';
  let th = 0,
    om = 0,
    mode = null,
    t = 0,
    entry = null,
    fly = null,
    puff = 0,
    splashes = 0;
  const seatY = () => y + PY - L * Math.cos(th);
  const toy = {
    look: [wx, wz + 0.4],
    step(dt, inp) {
      t += dt;
      if (mode === 'board') {
        // a hop up onto the seat
        const k = Math.min(1, t / 0.3);
        if (entry) {
          const u = k * k * (3 - 2 * k);
          th = entry.th * (1 - u);
          girl.x = entry.x + (wx - entry.x) * u;
          girl.z = entry.z + (wz + FRONT - entry.z) * u;
        } else {
          girl.x = wx;
          girl.z = wz + (1 - k) * 0.75;
        }
        girl.lift = (seatY() - y + UP) * k + Math.sin(k * Math.PI) * 0.35;
        girl.poseName = k > 0.6 ? SIT : null;
        girl.face = 1;
        girl.view = VIEW;
        if (k >= 1) {
          mode = 'swing';
          if (o.branch) om = 1.15;
          sfx.hop();
        }
        return;
      }
      if (mode === 'swing') {
        // the push: strongest at the bottom, with her when it goes her way and against her when it does not
        const drive = inp.x * PUSH * Math.cos(th) ** 2;
        om += (-K * Math.sin(th) - DAMP * om + drive) * dt;
        th += om * dt;
        if (Math.abs(th) > MAX) {
          th = Math.sign(th) * MAX;
          om *= -0.2;
        }
        girl.x = wx + L * Math.sin(th);
        girl.z = wz + FRONT;
        girl.lift = seatY() - y + UP;
        girl.lean = th;
        girl.poseName = SIT;
        girl.face = 1;
        girl.view = VIEW; // she tilts with the ropes, as the seat does
        if (Math.abs(om) > 1.3 && Math.abs(th) < 0.12 && t - puff > 0.35) {
          puff = t;
          sfx.swish(Math.abs(om));
        } // the air at the bottom of a good swing
        if (o.shoe) {
          const foot = girl.point([125, girl.h - 70]);
          o.shoe.swung(th, om, [foot.x, foot.y, foot.z + 0.05]);
        }
        if (inp.act) letGo();
        return;
      }
      if (mode === 'flat') {
        if (!o.shape.lying(dt, inp)) return;
        mode = null;
        S.stopPlay();
        return;
      }
      if (mode === 'fly') {
        const k = Math.min(1, t / fly.T);
        girl.x = fly.x0 + (fly.lx - fly.x0) * k;
        girl.z = wz + FRONT * (1 - k) + (fly.lz - wz) * k;
        girl.lift = Math.max(0, fly.y0 + fly.vy * t - 4.9 * t * t);
        girl.lean = fly.dir * -0.25 * (1 - k);
        girl.poseName = 'up';
        girl.face = fly.dir || 1;
        if (fly.flat) {
          // (over she goes, arms first, until she lies along the sand)
          girl.lean = -fly.dir * (Math.PI / 2) * Math.min(1, k * 1.15) ** 2;
          girl.lift += 0.16 * k;
          if (k < 1) return;
          o.shape.splat(fly.x, fly.lz, fly.dir);
          mode = 'flat';
          t = 0;
          return;
        }
        if (k >= 1 && fly.back !== null) {
          // she came down where nobody can stand: in the pond or the sea a splash, and a hop back out
          if (S.heightAt(fly.lx, wz) === null) {
            splashes++;
            sfx.splash();
            S.confetti(girl.x, y + 0.1, girl.z, ['#8fc3cc', '#f6efe2', '#6fb0b8'], 16, undefined, 2.8);
          } else sfx.thud();
          fly = { x0: girl.x, lx: fly.back, lz: wz, dir: -fly.dir, y0: 0, vy: 2.6, T: 0.53, back: null, big: false };
          t = 0;
        } else if (k >= 1) {
          girl.lift = 0;
          girl.lean = 0;
          girl.poseName = null;
          girl.hopV = fly.big ? 2.4 : 1.2;
          sfx.thud();
          if (fly.big) S.confetti(girl.x, y + 0.15, girl.z, ['#ecd3a0', '#f7ecd0', '#e2c58a'], 12, undefined, 1.8);
          mode = null;
          S.stopPlay();
        }
      }
    }
  };
  /** she lets go: thrown as the swing moves, landing only where she can stand */
  function letGo() {
    // (thrown a good bit harder than a real swing would: a fling should be worth the pushing)
    const vx = THROW * L * om * Math.cos(th),
      // (under the bough she leaps forward, out from under the leaves, never up through them)
      vy = o.branch ? 1.4 : Math.max(2.6, THROW * L * om * Math.sin(th) + 2.6),
      y0 = girl.lift,
      T = (vy + Math.sqrt(vy * vy + 19.6 * y0)) / 9.8,
      dir = Math.sign(vx) || 1;
    let lx = girl.x + vx * T,
      lz = wz,
      back = null;
    if (o.branch) {
      // Jump forward onto the lawn, clear of the trunk and the berry plants.
      const reach = clamp(lx - wx, -1.35, 1.5);
      lz = wz + 1.15;
      lx = wx + reach;
      for (let i = 1; i <= 8 && !S.free(lx, lz, y); i++) lx = wx + reach * (1 - i / 8);
      if (!S.free(lx, lz, y)) [lx, lz] = [wx, wz + 0.75];
    } else if (Math.abs(lx - wx) < 1.5) {
      lx = wx;
      lz = wz + 0.8;
    } // too gentle to clear the frame: a hop down in front of it
    else if (!S.free(lx, wz, y)) {
      back = lx;
      for (let k = 0; k < 80 && !S.free(back, wz, y); k++) back -= dir * 0.15;
      if (Math.abs(back - wx) < 1.5) {
        back = null;
        lx = wx;
        lz = wz + 0.8;
      }
    } // into the pond, the sea or a bench: she lands there all the same, and hops back to where there is floor
    fly = { x0: girl.x, y0, vy, T, lx, lz, dir, back, big: Math.abs(lx - wx) > 2.4 };
    // a big one that ends in open sand: flat on her tummy
    if (fly.big && back === null && o.shape) {
      const at = o.lands(lx).find(q => o.shape.room(...q) && S.free(...q, y));
      if (at) Object.assign(fly, { flat: true, x: at[0], lx: at[0] - dir * 0.6, lz: at[1] });
    }
    mode = 'fly';
    t = 0;
    sfx.boing();
    if (fly.big) sfx.whoosh();
  }
  /** the unicorn goes and stands beside the swing, out of its way and of where she lands, and looks on */
  function watch(dt) {
    const { uni } = S;
    if (!uni || uni.away || uni.busy || S.riding?.()) return;
    uni.stay = 2;
    const dx = wx + 2.5 - uni.x,
      dz = wz + 1.35 - uni.z,
      d = Math.hypot(dx, dz);
    if (d > 0.05) {
      const s = Math.min(d, 2.4 * dt);
      uni.x += (dx / d) * s;
      uni.z += (dz / d) * s;
      uni.y = S.heightAt(uni.x, uni.z) ?? uni.y;
      uni.walking = true;
      if (Math.abs(dx) > 0.1) uni.face = Math.sign(dx);
    } else uni.face = -1;
  }
  const board = () => {
    // (while she seeks her sister she only walks there)
    if (S.playing()) return;
    S.walkThen(
      wx,
      wz + 0.75,
      () => {
        if (S.playing() || o.branch?.busy()) return;
        if (o.branch) {
          entry = { th, x: girl.x, z: girl.z };
          om = 0;
        }
        mode = 'board';
        t = 0;
        o.shape?.warm();
        S.play(toy);
      },
      1.1
    );
  };
  S.tap(frame, board, o.branch ? 'bosschommel' : undefined);
  return {
    passenger() {
      if (mode) return null;
      const seat = () => ({ x: wx + L * Math.sin(th), y: seatY(), z: wz, tilt: th });
      return {
        name: 'swing',
        ...seat(),
        start() {
          om = 2.15;
        },
        push() {
          om = Math.sign(om || 1) * Math.min(2.4, Math.abs(om) + 0.65);
          sfx.swish(2);
        },
        advance(a, dt) {
          if (mode) return false;
          om += 0.84 * om * dt;
          Object.assign(a, seat());
        }
      };
    },
    board,
    toy,
    /** every frame: the empty swing swings out by itself */
    step({ dt }) {
      if (o.branch && mode) watch(dt);
      if (mode !== 'swing' && mode !== 'board') {
        om += (-K * Math.sin(th) - 0.9 * om) * dt;
        th += om * dt;
      }
      if (o.branch) {
        pivot.position.set(L * Math.sin(th), PY - L * Math.cos(th), 0);
        pivot.rotation.z = th;
        for (const rope of ropes) {
          // (from its knot to its end of the board)
          const dx = rope.userData.dx,
            x1 = pivot.position.x + dx * Math.cos(th) - dx,
            y1 = pivot.position.y + dx * Math.sin(th) - PY;
          rope.rotation.z = Math.atan2(x1, -y1);
          rope.scale.y = Math.hypot(x1, y1) / L;
        }
      } else pivot.rotation.z = th;
    },
    state: () => ({ mode, th, om, splashes })
  };
}

/** she has come on the bouncy ball: off it onto her feet, and up it goes over her head, round before her and not through her.
 *  `from` where it lay, `over` where she holds it, k 0 .. 1 */
const lifted = (from, over, k) => {
  const e = k * k * (3 - 2 * k),
    by = [from[0] + 0.5, from[1] + 0.25, from[2] + 0.55];
  return from.map((v, i) => (1 - e) ** 2 * v + 2 * e * (1 - e) * by[i] + e * e * over[i]);
};
/** (how high she still is, t seconds after she let go of it, from as high as she sat) */
const landing = (from, t) => Math.max(0, from - 5.5 * t * t - 0.6 * t);

/** The slide: up the ladder, a moment at the top, whoosh down the chute, a hop off the end.
 *  `o.ball()`: the bouncy ball if she comes on it (hopball.js): she throws it up onto the platform, climbs after it, pushes it off, and down it
 *  goes and off the end, another way every time; then she comes after it */
export function slide(S, x, y, z, o = {}) {
  const { girl, sfx } = S,
    TOP = 1.25,
    X0 = 0.9,
    X1 = 2.95,
    Y1 = 0.2,
    [wx, wz] = S.at([x, z]);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const chuteY = lx => (lx <= X0 ? TOP : lx >= X1 ? Y1 : TOP - ((TOP - Y1) * (lx - X0)) / (X1 - X0));
  for (const sz of [-0.24, 0.24]) beam(g, 0.0, 0, 0.38, TOP + 0.45, sz, 0.06, COL.post); // the ladder's rails
  // (the rungs lie as far apart as she steps in her climbing drawings, kids.js KLIM; the eighth is the platform)
  const D = KLIM.rung * 0.005;
  for (let k = 1; k <= 7; k++) {
    const ry = k * D;
    box(g, 0.05, 0.05, 0.5, 0.0 + (0.38 * ry) / (TOP + 0.45), ry, 0, COL.rung);
  } // rungs
  box(g, 0.55, 0.07, 0.6, 0.64, TOP, 0, COL.deck); // the platform
  for (const [lx, sz] of [
    [0.42, -0.26],
    [0.42, 0.26],
    [0.86, -0.26],
    [0.86, 0.26]
  ])
    box(g, 0.06, TOP, 0.06, lx, TOP / 2, sz, COL.rung);
  beam(g, X0, TOP + 0.02, X1, Y1 + 0.02, 0, 0.05, COL.chute, 0.5); // the chute
  for (const sz of [-0.27, 0.27]) beam(g, X0, TOP + 0.1, X1, Y1 + 0.1, sz, 0.05, COL.side); // its sides
  box(g, 0.45, 0.05, 0.5, X1 + 0.2, Y1 + 0.02, 0, COL.chute);
  box(g, 0.06, (TOP + Y1) / 2, 0.06, (X0 + X1) / 2, (TOP + Y1) / 4, 0, COL.rung);
  S.wall(x + 0.45, z, 0.5, 0.36);
  S.wall(x + (X0 + X1) / 2 + 0.2, z, (X1 - X0) / 2 + 0.25, 0.32);
  let mode = null,
    t = 0,
    hop = null,
    ball = null,
    b0 = null,
    rolls = 0,
    rolled = 0,
    high = 0,
    rung = 0,
    x0 = 0,
    z0 = 0;
  const DECK = 0.68;
  // where she is when she is u rungs up: [x, how high]
  const rungAt = u => {
    const h = (u + 1) * D - (KLIM.rung / 2 + KLIM.foot) * 0.005;
    return [wx + 0.02 + KLIM.slant * (h + KLIM.foot * 0.005) - 0.1, Math.max(0, h)];
  };
  // the ball lies up on the platform, s seconds since it came down there: one small hop, and it lies still
  const wait = s => ball.put(wx + DECK, y + TOP + 0.05 + (s > 0.08 && s < 0.4 ? 1.1 * (s - 0.08) * (0.4 - s) * 4 : 0), wz + 0.03, 0, s < 0.08 ? 2 : 0);
  // and it goes down the chute, d seconds since the push: is it off the end?
  const roll = d => {
    const k = Math.min(1, d / 0.72),
      lx = DECK + (X1 + 0.25 - DECK) * k * k;
    ball.put(wx + lx, y + chuteY(lx) + 0.06, wz + 0.03, 0);
    return k >= 1;
  };
  // (which way it flies off the end, to us and away from us by turns)
  const WAYS = [0.55, -0.3, 1.15, 0.1, 0.85, -0.6];
  const toy = {
    look: [wx + 1.4, wz + 0.3],
    step(dt) {
      t += dt;
      girl.face = 1;
      girl.view = 'side';
      if (mode === 'throw') {
        // from the foot of the ladder up onto the platform: over her head, and up it goes
        const over = [girl.x + 0.02, y + girl.H - 0.16, wz + 0.03],
          deck = [wx + DECK, y + TOP + 0.05, wz + 0.03];
        girl.poseName = t < 0.12 ? null : 'up';
        girl.lift = landing(high, t) + (t > 0.57 && t < 0.75 ? 0.07 * Math.sin(((t - 0.57) / 0.18) * Math.PI) : 0);
        if (t < 0.6) {
          const dip = t > 0.43 ? 0.06 * Math.sin(((t - 0.43) / 0.17) * Math.PI) : 0,
            p = lifted(b0, over, Math.min(1, t / 0.43));
          ball.put(p[0], p[1] - dip, p[2]);
        } else if (t < 1.2) {
          const k = (t - 0.6) / 0.6;
          if (t - dt < 0.6) sfx.whoosh();
          ball.put(...over.map((v, i) => v + (deck[i] - v) * k + (i === 1 ? 4 * 0.62 * k * (1 - k) : 0)), -6.2832 * k);
        } else {
          if (t - dt < 1.2) sfx.rubber(0.8);
          wait(t - 1.2);
          girl.poseName = t < 1.35 ? 'up' : null;
        }
        if (t > 1.42) {
          mode = 'climb';
          t = 0;
        }
        return;
      }
      if (mode === 'climb') {
        // rung by rung: she goes up in quarters of a rung, each with its own drawing, so foot and hand stay where they hold on
        const k = Math.min(1, t / 0.14),
          u = Math.min(6.999, Math.floor(Math.max(0, t - 0.14) / 0.05) / 4),
          at = rungAt(u);
        girl.x = x0 + (at[0] - x0) * k;
        girl.z = z0 + (wz - z0) * k;
        girl.lift = at[1] * k;
        girl.poseName = k < 1 ? null : 'klim' + (Math.floor(u * 4) % 8);
        if (k >= 1 && Math.floor(u) !== rung) {
          rung = Math.floor(u);
          sfx.step?.();
        }
        if (ball) wait(t + 0.3);
        if (t > 0.14 + 28 * 0.05) {
          mode = ball ? 'push' : 'deck';
          t = 0;
        }
        return;
      }
      if (mode === 'push') {
        // both hands against it, and off it goes
        const at = rungAt(6.999),
          d = Math.max(0, t - 0.22);
        girl.x = at[0] + 0.07 * Math.min(1, t / 0.3);
        girl.lift = at[1];
        girl.poseName = 'klimduw';
        if (d <= 0) wait(1);
        else {
          roll(d);
          if (t - dt <= 0.22) sfx.whoosh();
          if (d > 0.22) {
            mode = 'deck';
            t = 0;
            rolled = d;
          }
        }
        return;
      }
      if (mode === 'deck') {
        // one more step and she stands on the platform; she watches the ball go
        const at = rungAt(6.999),
          k = Math.min(1, t / 0.2);
        girl.x = at[0] + (wx + X0 - 0.36 - at[0]) * k;
        girl.lift = at[1] + (TOP + 0.04 - at[1]) * k + 0.05 * Math.sin(k * Math.PI);
        girl.poseName = k < 1 ? 'klim4' : ball || rolled ? 'up' : null;
        if (ball) {
          rolled += dt;
          if (roll(rolled)) {
            const a = WAYS[rolls++ % WAYS.length];
            ball.launch(Math.cos(a) * 3, 3.6, Math.sin(a) * 3);
            ball = null;
            t = 0.3;
            sfx.boing();
            sfx.giggle();
          }
        } else if (t > (rolled ? 1 : 0.32)) {
          mode = 'sit';
          t = 0;
        }
        return;
      }
      if (mode === 'sit') {
        // down onto the platform's edge, her legs on the chute
        const k = Math.min(1, t / 0.18),
          lx = X0 - 0.36 + 0.3 * k;
        girl.x = wx + lx;
        girl.lift = TOP + 0.04 + 0.05 * Math.sin(k * Math.PI);
        girl.poseName = k < 0.5 ? 'bok' : 'glij';
        if (t > 0.5) {
          mode = 'whoosh';
          t = 0;
          sfx.whoosh();
        }
        return;
      }
      if (mode === 'whoosh') {
        // faster and faster, and level out over the lip at the end
        const k = Math.min(1, t / 0.74),
          lx = X0 - 0.06 + (X1 + 0.22 - X0) * k * k;
        girl.x = wx + lx;
        girl.lift = chuteY(lx) + 0.05;
        girl.poseName = lx < X1 - 0.12 ? 'glij' : 'glijv';
        if (k >= 1) {
          mode = 'hop';
          t = 0;
          hop = { x0: girl.x, y0: girl.lift };
          sfx.boing();
        }
        return;
      }
      if (mode === 'hop') {
        // off the end, arms up, onto the sand
        const T = 0.42,
          k = Math.min(1, t / T);
        girl.x = hop.x0 + 0.85 * k;
        girl.lift = Math.max(0, hop.y0 + 1.6 * t - 4.9 * t * t * 2.2);
        girl.lean = 0;
        girl.poseName = 'up';
        if (k >= 1) {
          girl.lift = 0;
          girl.poseName = null;
          girl.hopV = 1.4;
          sfx.thud();
          mode = null;
          S.stopPlay();
        } // (if something stands where she lands, the stage steps her clear of it)
      }
    }
  };
  const start = () => {
    if (S.playing()) return;
    S.walkThen(
      wx - 0.35,
      wz + 0.05,
      () => {
        if (S.playing()) return;
        ball = o.ball?.() || null;
        b0 = ball?.at();
        high = ball ? girl.hop || 0 : 0;
        if (ball) girl.hop = girl.hopV = 0;
        mode = ball ? 'throw' : 'climb';
        t = rolled = rung = 0;
        [x0, z0] = [girl.x, girl.z];
        S.play(toy);
        // (in this very frame too she is as high as she was)
        girl.lift = high;
      },
      1.1
    );
  };
  S.tap(g, start);
  function passenger() {
    if (mode) return null;
    return {
      name: 'slide',
      x: wx + 0.64,
      y: y + TOP + 0.04,
      z: wz,
      targets: [0.2, 1.5, 2.65].map(l => [wx + l, y + chuteY(l), wz]),
      advance(a, dt) {
        if (mode) return false;
        if (a.t < 0.22) return;
        if (a.t - dt < 0.22) sfx.whoosh();
        const k = Math.min(1, (a.t - 0.22) / 0.8),
          l = 0.64 + (X1 - 0.64) * k * k;
        const u = Math.max(0, (a.t - 1.02) / 0.45);
        a.x = wx + l + 0.86 * Math.min(1, u);
        a.y = y + (chuteY(l) + 0.04) * (1 - u) + 1.2 * u * (1 - u);
        a.tilt = 0.22 * (1 - u);
        if (u >= 1) return false;
      }
    };
  }
  return { start, toy, passenger, state: () => ({ mode, rolls }) };
}

/* ---------------- the kite ---------------- */
import { P, C, piece, line } from './cut.js';
/** the kite's card: a red and yellow diamond, a cross of sticks, a tail of three bows that swings (frames 0, 1, 2) */
const KITE = {
  w: 120,
  h: 190,
  frames: 3,
  size: 0.95,
  thing: true,
  draw(g, f) {
    const sw = f === 1 ? -9 : f === 2 ? 9 : 0,
      bow = (x, y) => {
        piece(
          g,
          '#f2c65c',
          P([
            [x - 10, y - 6],
            [x, y],
            [x - 10, y + 6]
          ]),
          0.5
        );
        piece(
          g,
          '#e98f8f',
          P([
            [x + 10, y - 6],
            [x, y],
            [x + 10, y + 6]
          ]),
          0.5
        );
      };
    const tail = [
      [60, 116],
      [60 + sw * 0.5, 140],
      [60 + sw, 160],
      [60 + sw * 0.6, 178]
    ];
    for (let i = 0; i < 3; i++) piece(g, '#8d6a48', C(...tail[i], ...tail[i + 1], 1.6), 0);
    tail.slice(1).forEach(([x, y]) => bow(x, y));
    piece(
      g,
      '#d9706c',
      P([
        [60, 10],
        [106, 62],
        [60, 120],
        [14, 62]
      ])
    );
    piece(
      g,
      '#f2c65c',
      P([
        [60, 10],
        [106, 62],
        [60, 62]
      ]),
      0.4
    );
    piece(
      g,
      '#f2c65c',
      P([
        [60, 62],
        [60, 120],
        [14, 62]
      ]),
      0.4
    );
    line(g, '#8d6a48', 2.4, [
      [60, 12],
      [60, 118]
    ]);
    line(g, '#8d6a48', 2.4, [
      [16, 62],
      [104, 62]
    ]);
  }
};
/** The kite: it lies in the grass until she takes it (a tap). Then it is on a string in her hand: when she runs it climbs
 *  behind her, when she stands it sinks, and up on a hill the wind holds it high even when she stands still. A tap on the
 *  kite and she winds it in and lays it down. Nothing else to it: running makes it fly */
export function kite(S, x, y, z, windy = () => true) {
  const { girl, sfx } = S,
    f = S.figure('vlieger', KITE),
    [hx, hz] = S.at([x, z]);
  let at = [hx, hz],
    held = false,
    alt = 0,
    px = hx,
    pz = hz,
    speed = 0,
    lx = girl.x,
    lz = girl.z,
    t = 0,
    best = 0;
  // the string: two thin strips of card (a drawn line is a hair wide and drowns in the soft focus)
  const string = new THREE.Group();
  string.visible = false;
  S.root.add(string);
  const strips = [0, 1].map(() => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.022, 1), paper('#fbf5ea'));
    m.userData.live = true;
    string.add(m);
    return m;
  });
  const span = (m, a, b) => {
    m.position.copy(a).lerp(b, 0.5);
    m.position.x -= origin[0];
    m.position.z -= origin[1];
    m.scale.z = a.distanceTo(b);
    m.lookAt(b.x, b.y, b.z);
  };
  const origin = S.at([0, 0]);
  const me = {},
    down = () => {
      held = false;
      girl.poseName = null;
      at = [girl.x + girl.face * 0.7, girl.z + 0.2];
      alt = 0;
    };
  f.onTap = () => {
    if (S.playing()) return;
    if (held) {
      down();
      S.hands.free(me);
      sfx.thud();
    } else
      S.walkThen(
        at[0] - 0.4,
        at[1] + 0.2,
        () => {
          S.hands.take(me, down);
          held = true;
          px = at[0];
          pz = at[1];
          sfx.hop();
        },
        1.0
      );
  };
  f.act = tick => f.setFrame(held && alt > 0.5 ? 1 + (Math.floor(tick / 3) % 2) : 0);
  return {
    f,
    state: () => ({ held, alt, best, at: [px, pz] }),
    step({ dt, time }) {
      t += dt;
      const v = Math.hypot(girl.x - lx, girl.z - lz) / Math.max(dt, 1e-3);
      lx = girl.x;
      lz = girl.z;
      speed += (Math.min(v, 3) - speed) * Math.min(1, dt * 2.5);
      if (!held) {
        f.x = at[0];
        f.z = at[1];
        f.floatY = undefined;
        f.lean = 1.2;
        string.visible = false;
        return;
      } // lying in the grass
      const wind = windy(girl.x, girl.z) ? 1 : 0,
        want = Math.min(3.6, 0.25 + speed * 1.15 + wind * 2.5);
      alt += (want - alt) * Math.min(1, dt * (want > alt ? 1.3 : 0.55));
      best = Math.max(best, alt);
      // it hangs downwind of her: behind the way she runs, further back the higher it is
      const bx = girl.x - girl.dirX * (0.5 + alt * 0.55) + Math.sin(t * 1.3) * 0.12 * alt,
        bz = girl.z - girl.dirZ * (0.3 + alt * 0.3) - 0.25;
      px += (bx - px) * Math.min(1, dt * 2.2);
      pz += (bz - pz) * Math.min(1, dt * 2.2);
      const ground = S.heightAt(girl.x, girl.z) ?? 0;
      f.x = px;
      f.z = pz;
      f.floatY = f.y = ground + 0.15 + alt;
      f.lean = alt < 0.4 ? 1.2 - alt * 3 : Math.sin(t * 1.7) * 0.16;
      f.face = 1;
      // (the string's end in her hands)
      if (!S.playing()) girl.poseName = 'hold';
      const h = S.hand(),
        k = new THREE.Vector3(px, f.y + 0.45, pz),
        mid = h.clone().lerp(k, 0.5);
      mid.y -= 0.25 + alt * 0.12;
      span(strips[0], h, mid);
      span(strips[1], mid, k);
      string.visible = true;
    }
  };
}

/* ---------------- the balloon on a rope ---------------- */
/** A balloon with a basket, tied to a peg. A tap and she climbs in; it goes up on its rope, high, and the camera goes back
 *  and back until the islands lie below like little models. It hangs there as long as she likes (a push or a touch brings
 *  it down; so does a good while of looking), comes down, and she hops out. The one place to see how big the world is.
 *  While nobody is by it, it floats high on its rope, and it sinks down to the grass as she comes near (Claude's, 2026-12-22:
 *  standing on the farm's south lawn it hung right before the camera whenever she was at the pens behind it) */
export function balloon(S, x, y, z) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]),
    TOP = 15,
    WAIT = 9;
  // cut from paper, flat (Oscar: "the balloon and basket should be flat paper style"): two cards that turn to the camera,
  // the balloon with its ropes and the back of the basket, and the basket's front, which stands in front of her when she
  // rides, so she is in it up to her waist
  const peg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.02), paper('#8d6a48'));
  peg.position.set(x + 1.1, y + 0.15, z + 0.3);
  peg.castShadow = true;
  S.root.add(peg);
  const GORES = ['#e98f8f', '#fbf5ea', '#f2c65c', '#fbf5ea', '#9ed9cf', '#fbf5ea', '#bba6ea'];
  // the envelope: a drop, round above and drawn in below; the gores are the same drop narrower and narrower inside it
  const drop = k => {
    const pts = [];
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2,
        r = Math.sin(a) > 0 ? 1 - 0.38 * Math.sin(a) ** 2 : 1;
      pts.push([150 + Math.cos(a) * 128 * r * k, 175 + Math.sin(a) * (Math.sin(a) > 0 ? 190 : 160)]);
    }
    return cS(pts);
  };
  const ENVELOPE = {
    w: 300,
    h: 560,
    frames: 1,
    size: 4.9,
    thing: true,
    draw(g) {
      // the ropes, down to the basket's corners
      for (const [ax, bx] of [
        [96, 92],
        [204, 208],
        [130, 124],
        [170, 176]
      ])
        piece(
          g,
          '#efe8dc',
          P([
            [ax - 2, 340],
            [ax + 2, 340],
            [bx + 2, 470],
            [bx - 2, 470]
          ]),
          0
        );
      piece(g, GORES[0], drop(1));
      GORES.slice(1).forEach((c, i) => piece(g, c, drop(1 - (i + 1) * 0.14), 0.4));
      piece(
        g,
        '#e98f8f',
        P([
          [112, 330],
          [188, 330],
          [178, 372],
          [122, 372]
        ])
      ); // the skirt
      line(g, '#d07a7a', 2, [
        [116, 340],
        [184, 340]
      ]);
      piece(
        g,
        '#a97a4e',
        P([
          [84, 466],
          [216, 466],
          [212, 478],
          [88, 478]
        ])
      ); // the basket's back rim
      piece(
        g,
        '#c79a66',
        P([
          [90, 478],
          [210, 478],
          [204, 556],
          [96, 556]
        ])
      );
    }
  };
  const BASKET = {
    w: 300,
    h: 120,
    frames: 1,
    size: 4.9 * (120 / 560),
    thing: true,
    draw(g) {
      piece(
        g,
        '#c79a66',
        P([
          [84, 30],
          [216, 30],
          [206, 116],
          [94, 116]
        ])
      );
      for (const yy of [52, 74, 96])
        line(g, '#a97a4e', 3, [
          [92, yy],
          [208, yy]
        ]);
      for (let xx = 104; xx < 205; xx += 16)
        line(g, '#b3854f', 2, [
          [xx, 32],
          [xx + 2, 114]
        ]);
      piece(
        g,
        '#a97a4e',
        P([
          [78, 18],
          [222, 18],
          [218, 34],
          [82, 34]
        ])
      ); // the front rim
    }
  };
  const car = S.figure('ballon', ENVELOPE),
    front = S.figure('ballonmand', BASKET);
  // (the basket hangs under its balloon: one thing, watch.js)
  front.with = car;
  const place = () => {
    car.x = front.x = wx;
    car.z = wz;
    front.z = wz + 0.22;
    car.floatY = car.y = front.floatY = front.y = y + h;
  };
  const rope = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(x + 1.1, y + 0.3, z + 0.3),
      new THREE.Vector3(x + 0.45, y + 0.2, z + 0.1)
    ]),
    new THREE.LineBasicMaterial({ color: '#8d6a48' })
  );
  rope.frustumCulled = false;
  S.root.add(rope);
  S.wall(x, z, 0.62, 0.52);
  let mode = null,
    t = 0,
    h = 0,
    // (where it floats of itself, 0 on the grass .. 1 up on its rope; -1: not looked yet)
    idle = -1,
    keen = false, // (she tapped it and waits beside it for it to land)
    entry,
    rides = 0;
  place();
  const ease = k => k * k * (3 - 2 * k);
  const flightShot = k => ({
    span: 15 + 63 * k, tall: 8.5 + 37.5 * k,
    rise: 0.3 + 0.65 * k, riseTall: 0.3 + 0.8 * k,
    dof: 0.15, range: 7
  });
  const toy = {
    rest: true,
    look: [wx, wz],
    shot: null,
    step(dt, inp) {
      t += dt;
      if (mode === 'in') {
        // Clear the rim before crossing behind it, then settle into the basket.
        const k = Math.min(1, t / 0.65),
          across = ease(Math.min(1, k / 0.68)),
          depth = ease(Math.min(1, Math.max(0, (k - 0.32) / 0.35)));
        girl.x = entry.x + (wx - entry.x) * across;
        girl.z = entry.z + (wz + 0.05 - entry.z) * depth;
        girl.lift = 0.53 * k + 3.8 * k * (1 - k);
        girl.view = 'front';
        girl.poseName = null;
        if (k >= 1) {
          mode = 'up';
          t = 0;
          rides++;
          sfx.whoosh();
        }
        return;
      }
      if (mode === 'up') {
        h = TOP * ease(Math.min(1, t / 7));
        if (t > 1) toy.shot = flightShot(ease(Math.min(1, (t - 1) / 3)));
        if (t >= 7) {
          mode = 'top';
          t = 0;
        }
      } else if (mode === 'top') {
        h = TOP + Math.sin(t * 0.6) * 0.25;
        if (inp.act || inp.x || t > 14) {
          mode = 'down';
          t = 0;
        }
      } else if (mode === 'down') {
        toy.shot = t < 3 ? flightShot(1 - ease(t / 3)) : null;
        h = TOP * (1 - ease(Math.min(1, t / 5.5)));
        if (t >= 5.5) {
          h = 0;
          mode = 'out';
          t = 0;
          sfx.thud();
        }
      } else if (mode === 'out') {
        const k = Math.min(1, t / 0.4);
        girl.x = wx + k * 0.95;
        girl.z = wz + 0.05 + k * 0.55;
        girl.lift = 0.53 * (1 - k) + Math.sin(k * Math.PI) * 0.4;
        if (k >= 1) {
          girl.lift = 0;
          mode = null;
          S.stopPlay();
        }
        return;
      }
      girl.x = wx;
      girl.z = wz + 0.05;
      girl.lift = h + 0.53;
      girl.poseName = mode === 'top' ? 'up' : null;
      girl.view = 'front';
    }
  };
  const board = () => {
    keen = false;
    entry = { x: girl.x, z: girl.z };
    mode = 'in';
    t = 0;
    S.play(toy);
  };
  car.onTap = front.onTap = () => {
    if (S.playing()) return;
    S.walkThen(
      wx + 0.95,
      wz + 0.6,
      () => {
        if (S.playing()) return;
        // (still sinking down to her: in as soon as it stands on the grass)
        if (h > 0.05) keen = true;
        else board();
      },
      1.3
    );
  };
  return {
    toy,
    state: () => ({ mode, h, rides }),
    step({ dt }) {
      if (!mode) {
        // (down for whoever is beside it or south of it; a step or more behind it, up out of her view)
        const near = S.flying() || (girl.z > wz - (idle > 0.5 ? 3.4 : 4.2) && Math.hypot(girl.x - wx, girl.z - wz) < 9);
        if (idle < 0) idle = near ? 0 : 1;
        idle += clamp((near ? 0 : 1) - idle, -dt / 2.6, dt / 3.2);
        if (keen && Math.hypot(girl.x - wx, girl.z - wz) > 1.9) keen = false;
        else if (keen && !idle && !S.playing()) board();
        h = WAIT * ease(idle) + (idle > 0 ? idle * Math.sin(performance.now() / 1700) * 0.2 : 0);
      } else idle = 0;
      place();
      const pa = rope.geometry.attributes.position;
      pa.setXYZ(1, x + 0.45, y + 0.2 + h, z + 0.1);
      pa.needsUpdate = true;
    }
  };
}

/* ---------------- the seesaw ---------------- */
/** A plank on a stand, for two: she sits on the near end and the unicorn hops onto the other. A touch on her and she kicks
 *  off the ground: up she goes, the unicorn's end comes down with a bump (and she leaves her seat for a moment), the unicorn
 *  kicks off in its turn and down she comes. Her end hitting the ground throws the unicorn up; kick off again just as she
 *  lands and it goes higher each time, until it turns a somersault in the air. By this file's one rule: a push to the side
 *  is the kick (a finger held there keeps it going gently), a touch on her gets off.
 *  The plank is a real little sum: where it is and how fast it turns, her side a little heavier (so it rests her end down).
 *  `o.candy`: the candy town's (Oscar, 2026-12-19, picked from Claude's list: "Liquorice seesaw"), a liquorice plank on a big
 *  gumdrop, pink wafer seats and red liquorice handles; `o.partner === 'uni'`: her baby unicorn hops on the other end (her
 *  sister when it is not with her) */
export function seesaw(S, x, y, z, o = {}) {
  const { girl, sfx } = S;
  let uni = S.zus(),
    isU = false;
  const
    A = 1.45,
    P = 0.5,
    TMAX = Math.asin(P / A) * 0.94,
    G = 1.5,
    KICK = 3.0,
    GOOD = 3.7,
    UKICK = 2.0,
    [wx, wz] = S.at([x, z]);
  const g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  if (!o.candy) {
    for (const fz of [-0.24, 0.24]) for (const s of [-1, 1]) beam(g, s * 0.3, 0, 0, P, fz, 0.08, COL.post);
    box(g, 0.1, 0.1, 0.6, 0, P, 0, COL.bar);
  } else {
    // a big mint gumdrop for the stand, sugar on it
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.42, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), paper('#8fd6b4'));
    dome.scale.set(1, 1.25, 0.9);
    dome.castShadow = true;
    g.add(dome);
    for (let k = 0; k < 14; k++) {
      const a = k * 2.4,
        h = 0.1 + (k % 5) * 0.08,
        r = 0.42 * Math.sqrt(1 - (h / 0.525) ** 2) * 1.01;
      box(g, 0.035, 0.035, 0.035, Math.cos(a) * r, h, Math.sin(a) * r * 0.9, '#fbf5ea');
    }
  }
  const pivot = new THREE.Group();
  pivot.position.set(0, P, 0);
  pivot.userData.live = true;
  g.add(pivot);
  if (!o.candy) {
    box(pivot, A * 2 + 0.3, 0.06, 0.34, 0, 0.07, 0, COL.chute);
    for (const s of [-1, 1]) {
      box(pivot, 0.44, 0.04, 0.37, s * (A - 0.05), 0.12, 0, COL.seat);
      box(pivot, 0.04, 0.26, 0.04, s * (A - 0.3), 0.23, 0, COL.post);
      box(pivot, 0.04, 0.04, 0.3, s * (A - 0.3), 0.37, 0, COL.post);
    }
  } else {
    // a black liquorice plank with its ridges, a pink wafer seat at each end, red liquorice handles
    box(pivot, A * 2 + 0.3, 0.07, 0.34, 0, 0.07, 0, '#33252c');
    for (let k = -7; k <= 7; k++) box(pivot, 0.03, 0.075, 0.345, k * 0.2, 0.072, 0, '#4a3640');
    for (const s of [-1, 1]) {
      box(pivot, 0.46, 0.04, 0.37, s * (A - 0.05), 0.125, 0, '#f4a6c4');
      for (let k = 0; k < 3; k++) box(pivot, 0.012, 0.042, 0.372, s * (A - 0.05) - 0.15 + k * 0.15, 0.126, 0, '#e58fb1');
      for (const fz of [-0.13, 0.13]) box(pivot, 0.05, 0.26, 0.05, s * (A - 0.5), 0.23, fz, '#d8404e');
      box(pivot, 0.05, 0.05, 0.31, s * (A - 0.5), 0.36, 0, '#d8404e');
    }
  }
  S.wall(x, z, A + 0.2, 0.26);
  S.solid({ x, z, r: 0.2 });
  let freed = false,
    psi = 1,
    om = 0,
    mode = null,
    t = 0,
    buf = 0,
    land = 9,
    streak = 0,
    best = 0,
    air = 0,
    airV = 0,
    uair = 0,
    uairV = 0,
    uT = 0,
    uwait = 0,
    flip = 0,
    flips = 0,
    kicks = 0,
    from = null,
    was = false,
    leave = false,
    // the bouncy ball on the other end instead of her sister (`o.ball`, hopball.js): how high over its seat, how fast, how hard it is thrown
    ball = null,
    b0 = null,
    bh = 0,
    bv = 0,
    spin = 0,
    flat = 0,
    force = 0,
    pushed = false,
    alone = false,
    throws = 0;
  let hang = 0,
    again = false,
    high = 0,
    x0 = 0,
    b1 = null;
  const SWING = 5.5;
  // (she sits before the plank, so her legs hang down on this side of it)
  const FRONT = 0.18,
    endX = s => wx + s * (A - 0.05) * Math.cos(psi * TMAX) - 0.14 * Math.sin(psi * TMAX);
  const endY = s => P + 0.14 * Math.cos(psi * TMAX) + s * (A - 0.05) * Math.sin(psi * TMAX); // how high an end's seat is (s -1: hers, +1: the unicorn's)
  /** on the seat at end s, her hands on its handle; `up`: thrown that high off it, her arms in the air */
  const sits = (f, s, up) => {
    f.view = 'side';
    f.face = -s;
    f.lean = up > 0.06 ? 0 : psi * TMAX * 0.5;
    f.poseName = up > 0.06 ? 'wipL' : 'wip' + Math.round(2 - 2 * s * psi);
  };
  const seat = () => {
    girl.x = endX(-1);
    girl.z = wz + FRONT;
    girl.lift = endY(-1) + air;
    sits(girl, -1, air);
  };
  // the other end is her sister's (Oscar: "when going on the seesaw, the other girl should join"): she comes running from
  // wherever she is, round what stands in the way, stops at the foot of her end (where the girl stood at hers) and hops on;
  // she runs home to bed when they get off. (She used to be slid in a straight line from far out of the picture onto her
  // seat in under a second: Oscar, 2026-12-07, "the other sister just like zapss really fast onto it. not realistic")
  // (beyond her end of the plank: it is up there, and she pulls it down)
  const foot = [wx + A + 0.36, wz + FRONT];
  let uk = 0,
    urun = 0;
  const useat = k => {
    // k: how far through her hop from where she stood onto her seat
    const tx = endX(1),
      ty = endY(1) - (isU ? 0.12 : 0) + uair;
    if (isU) uni.busy = true;
    else {
      uni.out = true;
      uni.asleep = false;
    }
    uni.floatY = undefined;
    uni.y = y;
    uni.walking = false;
    uni.view = 'side';
    uni.face = -1;
    if (isU) uni.poseName = k < 0.6 ? null : 'sit';
    else if (k < 0.6) uni.poseName = null;
    else sits(uni, 1, uair);
    uni.x = from[0] + (tx - from[0]) * k;
    uni.z = from[1] + (wz + FRONT - from[1]) * k;
    uni.lift = ty * k + Math.sin(k * Math.PI) * (isU ? 0.3 : 0.16);
    if (isU || k < 0.6) uni.lean = 0;
    if (flip > 0) uni.lean = (1 - flip) * Math.PI * 2;
  };
  /** she steps on from the front, k of the way */
  const getOn = k => {
    seat();
    girl.z += (1 - k) * (0.72 - FRONT);
    girl.x += (1 - k) * (x0 - girl.x);
    girl.lift = girl.lift * k + Math.sin(k * Math.PI) * 0.22;
    if (k < 0.6) {
      girl.poseName = null;
      girl.lean = 0;
    }
  };
  /** with the bouncy ball: she sits down on her end with it over her head and throws it onto the other one. It comes down there, hers goes
   *  up with her on it, and down she comes and up it flies; and so on, lower and lower. A push in between (to either side) makes the next
   *  one higher */
  const ballStep = (dt, inp) => {
    const put = () => ball.put(endX(1) + 0.05, y + endY(1) + bh, wz + FRONT, bh > 0 ? spin : 0, flat > 0 ? 2 : 0);
    const fresh = inp.x && !was;
    was = !!inp.x;
    if (fresh) pushed = true;
    if (inp.act) leave = true;
    flat = Math.max(0, flat - dt);
    if (mode === 'ball') {
      // (down from it onto her feet, and then onto the seat)
      const k = Math.min(1, Math.max(0, t - 0.2) / 0.36);
      getOn(k);
      girl.lift += landing(high, t);
      // (both arms up: it is over her head till she throws it)
      if (t < 1) {
        girl.poseName = k < 0.6 ? (t < 0.12 ? null : 'up') : 'wipL';
        girl.lean = t < 0.7 ? 0 : 0.22 * Math.sin(Math.min(1, (t - 0.7) / 0.3) * Math.PI);
      }
      const over = [girl.x - 0.02, y + girl.lift + (k < 0.6 ? girl.H - 0.16 : girl.H - 0.34), girl.z + 0.02];
      if (t < 0.85) {
        ball.put(...lifted(b0, over, Math.min(1, t / 0.45)));
        b1 = over;
        return;
      }
      const f = Math.min(1, (t - 0.85) / 0.7),
        to = [endX(1) + 0.05, y + endY(1), wz + FRONT];
      if (t - dt < 0.85) sfx.whoosh();
      if (f < 1) return ball.put(...b1.map((v, i) => v + (to[i] - v) * f + (i === 1 ? 4 * 0.6 * f * (1 - f) : 0)), -6.2832 * f);
      sfx.rubber(1);
      flat = 0.12;
      mode = 'throw';
      om = -SWING;
      force = 4.5;
      pushed = false;
      put();
      return;
    }
    if (mode === 'throw') {
      psi += om * dt;
      if (psi >= 1 && om > 0) {
        psi = 1;
        om = 0;
        bv = force;
        bh = 0.001;
        spin = 0;
        throws++;
        sfx.thud();
        sfx.boing();
        S.confetti(girl.x, y + 0.1, girl.z + 0.1, ['#ecd3a0', '#f7ecd0', '#e2c58a'], 8, undefined, 1.4);
      } else if (psi <= -1 && om < 0) {
        psi = -1;
        om = 0;
        airV = Math.min(2.8, 0.6 + force * 0.36);
      }
      if (air > 0 || airV > 0) {
        air += airV * dt;
        airV -= 9.8 * dt;
        if (air <= 0) {
          air = airV = 0;
          om = SWING;
        }
      }
      if (bh > 0) {
        bh += bv * dt;
        bv -= 9.8 * dt;
        spin = -6.2832 * Math.min(1, Math.max(0, (force - bv) / (2 * force)));
        if (bh <= 0) {
          bh = bv = spin = 0;
          flat = 0.12;
          sfx.rubber(1);
          force = Math.min(5.3, force * 0.82 + (pushed ? 1.5 : 0));
          pushed = false;
          if (leave || force < 2.6) {
            mode = 'still';
            t = 0;
          } else om = -SWING;
        }
      }
      seat();
      put();
      return;
    }
    if (mode === 'still') {
      seat();
      put();
      if (pushed && !leave) {
        pushed = false;
        force = 4.5;
        om = -SWING;
        mode = 'throw';
      } else if (leave || t > 1.8) {
        ball.launch(1.5, 2.4, 1);
        ball = null;
        mode = 'off';
        t = 0;
        freed = false;
      }
    }
  };
  const toy = {
    look: [wx, wz + 0.3],
    step(dt, inp) {
      t += dt;
      if (ball) {
        ballStep(dt, inp);
        pivot.rotation.z = psi * TMAX;
        return;
      }
      pivot.rotation.z = psi * TMAX;
      if (mode === 'on') {
        const k = Math.min(1, t / 0.35);
        getOn(k);
        // (a tap on her while her sister is still coming: off, as soon as her end is down again)
        if (inp.act) leave = true;
        if (!uk) {
          // her sister runs over (she sits and waits, her end down); or her baby trots over
          if (isU) uni.busy = true;
          else {
            uni.out = true;
            uni.asleep = false;
          }
          uni.floatY = undefined;
          uni.poseName = null;
          uni.lift = 0;
          urun += dt;
          const there = run(uni, foot[0], foot[1], dt, 3.4);
          uni.y = S.heightAt(uni.x, uni.z) ?? y;
          // (stuck somewhere for long: she hops on from where she is)
          if ((there || urun > 9) && k >= 1) {
            uk = 0.001;
            hang = isU ? 1 : 0;
            from = [uni.x, uni.z];
            sfx.hop();
          }
          return;
        }
        if (hang < 1) {
          // her end is up in the air: a little jump, both hands on it, and she pulls it down till she can get on
          const was = hang;
          hang = Math.min(1, hang + dt / 1.05);
          const reach = uni.H * 0.62,
            jump = Math.min(1, hang / 0.2),
            pull = Math.max(0, Math.min(1, (hang - 0.2) / 0.7)),
            low = pull * pull * (3 - 2 * pull),
            hi = Math.max(0, endY(1) - reach);
          psi = 1 - 2 * low;
          pivot.rotation.z = psi * TMAX;
          uni.view = 'side';
          uni.face = -1;
          uni.walking = false;
          uni.lean = 0;
          uni.x = endX(1) + 0.1 + 0.2;
          uni.x = from[0] + (uni.x - from[0]) * jump;
          uni.z = from[1];
          uni.lift = Math.max(0, endY(1) - reach) * jump;
          uni.poseName = endY(1) > uni.H * 0.45 ? 'up' : 'duw';
          if (was < 0.9 && hang >= 0.9) sfx.thud();
          if (hang >= 1) {
            from = [uni.x, uni.z];
            uk = 0.001;
          }
          seat();
          return;
        }
        uk = Math.min(1, uk + dt / 0.4);
        useat(uk);
        if (uk >= 1) {
          mode = 'ride';
          sfx.hop();
          uwait = 0.35;
          land = 9;
          streak = 0;
        }
        return;
      }
      if (mode === 'off') {
        const k = Math.min(1, t / 0.3);
        if (!freed) {
          girl.z = wz + FRONT + k * (0.76 - FRONT);
          girl.lift = endY(-1) * (1 - k) + Math.sin(k * Math.PI) * 0.2;
          girl.poseName = null;
          girl.lean = 0;
          if (k >= 1) {
            freed = true;
            girl.lift = 0;
            S.stopPlay();
          }
        }
        if (alone) {
          if (k >= 1) mode = null;
          return;
        }
        // with nobody on the other end hers comes down, softly; then she gets off too, and the plank tips back as it always lies
        const down = Math.max(0, Math.min(1, (t - 0.25) / 0.6)),
          step = Math.max(0, Math.min(1, (t - 0.95) / 0.3)),
          back = Math.max(0, Math.min(1, (t - 1.3) / 0.6)),
          ease = v => v * v * (3 - 2 * v);
        psi = back > 0 ? -1 + 2 * ease(back) : 1 - 2 * ease(down);
        pivot.rotation.z = psi * TMAX;
        if (step < 1) {
          uair = 0;
          useat(1);
          if (step > 0) {
            uni.z = wz + FRONT + step * 0.5;
            uni.lift = Math.max(0, endY(1)) * (1 - step) + Math.sin(step * Math.PI) * 0.2;
            uni.poseName = null;
            uni.lean = 0;
          }
        } else if (from) {
          from = null;
          uni.lift = 0;
          uni.poseName = null;
          uni.lean = 0;
          if (isU) uni.busy = false;
          else home(S, toy, 1);
        } // she runs off home to bed (sister.js: even if the girl is straight onto something else)
        if (back >= 1) {
          mode = null;
          if (again) start();
        }
        return;
      }
      // riding
      buf = Math.max(0, buf - dt);
      if (inp.x && !was) buf = 0.28;
      was = !!inp.x;
      if (inp.act) leave = true; // a fresh push to the side is a kick (a little early counts); a touch on her: off, once she is down
      if (psi >= 1) {
        // her end is on the ground
        land += dt;
        if (leave && uair <= 0) {
          leave = false;
          mode = 'off';
          t = 0;
          freed = false;
          sfx.hello();
          return;
        }
        // (a finger simply held keeps it going, gently; a push in time with the landing does better)
        if (buf > 0 || (inp.x && land > 0.45)) {
          const good = buf > 0 && land < 0.3;
          streak = good ? Math.min(4, streak + 1) : 0;
          best = Math.max(best, streak);
          om = -(good ? GOOD : KICK);
          psi = 0.999;
          buf = 0;
          kicks++;
          sfx.hop();
          S.confetti(girl.x, y + 0.1, girl.z + 0.1, ['#ecd3a0', '#f7ecd0', '#e2c58a'], good ? 9 : 4, undefined, 1.4);
        }
      }
      if (psi <= -1) {
        uwait -= dt;
        if (uwait <= 0) {
          om = UKICK;
          psi = -0.999;
        }
      } // her sister's end is down: a beat, and she kicks off
      else if (psi < 1) {
        om += G * dt;
        psi += om * dt;
        if (psi <= -1) {
          const v = -om;
          psi = -1;
          om = 0;
          uwait = 0.16;
          sfx.thud();
          airV = v * 0.5 + streak * 0.3;
        } // bump: she leaves her seat
        else if (psi >= 1) {
          const v = om;
          psi = 1;
          om = 0;
          land = 0;
          sfx.thud();
          uairV = 1.2 + v * 0.35 + streak * 0.75;
          uT = (2 * uairV) / 9.8;
          if (streak >= 3) {
            flip = 1;
            flips++;
            sfx.hello();
            S.coins.reward('salto', uni.x, y + 2, uni.z);
            S.confetti(uni.x, y + 1.6, uni.z, ['#f2a7c0', '#b9a3e8', '#9fd8d0', '#eac15a'], 14, S.starGeo, 2.6);
          }
        } // her end lands: the unicorn is thrown up
      }
      if (air > 0 || airV > 0) {
        air += airV * dt;
        airV -= 9.8 * dt;
        if (air <= 0) {
          air = 0;
          airV = 0;
        }
      }
      if (uair > 0 || uairV > 0) {
        uair += uairV * dt;
        uairV -= 9.8 * dt;
        if (uair <= 0) {
          uair = 0;
          uairV = 0;
          flip = 0;
        } else if (flip > 0) flip = Math.max(0.001, flip - dt / Math.max(0.3, uT));
      }
      pivot.rotation.z = psi * TMAX;
      seat();
      useat(1);
    }
  };
  const start = () => {
    if (S.playing()) return;
    // (still tipping back from the last time: as soon as it lies)
    again = !!mode;
    if (mode) return;
    S.walkThen(
      wx - A + 0.05,
      wz + 0.72,
      () => {
        if (S.playing() || mode) return;
        mode = 'on';
        x0 = girl.x;
        t = 0;
        psi = 1;
        om = 0;
        air = airV = uair = uairV = 0;
        was = true;
        leave = false;
        ball = o.ball?.() || null;
        alone = !!ball;
        if (ball) {
          mode = 'ball';
          b0 = ball.at();
          high = girl.hop || 0;
          girl.hop = girl.hopV = 0;
          bh = bv = spin = flat = 0;
          pushed = false;
          S.play(toy);
          girl.lift = high;
          return;
        }
        isU = o.partner === 'uni' && !!S.uni && !S.uni.away && Math.hypot(S.uni.x - wx, S.uni.z - wz) < 9;
        uni = isU ? S.uni : S.zus();
        if (!isU) come(S, toy, [wx + A + 3.2, wz + 0.4]);
        uk = urun = 0;
        from = foot;
        S.play(toy);
      },
      1.1
    );
  };
  S.tap(g, start, o.name);
  return {
    toy,
    state: () => ({ mode, psi, streak, best, kicks, flips, air, uair, sister: !isU && !!uni.out, baby: isU, throws, bh }),
    step({ dt } = {}) {
      if (!mode) pivot.rotation.z = psi * TMAX;
      if (mode === 'off' && !S.playing() && dt) toy.step(dt, {});
    }
  };
}

/* ---------------- the paper aeroplane ---------------- */
const PLANE = {
  w: 128,
  h: 88,
  frames: 1,
  size: 0.34,
  thing: true,
  draw(g) {
    piece(
      g,
      '#7fbcc0',
      P([
        [118, 46],
        [34, 48],
        [22, 74]
      ]),
      0.5
    );
    piece(
      g,
      '#9ed9cf',
      P([
        [118, 46],
        [8, 18],
        [34, 48]
      ])
    );
    piece(
      g,
      '#f6efe2',
      P([
        [118, 46],
        [8, 18],
        [20, 30]
      ]),
      0.4
    );
    line(g, '#e98f8f', 3, [
      [104, 44.5],
      [40, 40]
    ]);
  }
};
/** A paper aeroplane (Oscar: "little paper airplanes can also be nice details in our new paper style game"). It lies where
 *  it landed. A tap: she picks it up. A tap on it in her hands: she throws it the way she faces, and it glides for real:
 *  how fast it goes and which way its nose points, lift that grows with speed, so it swoops, climbs, slows and swoops
 *  again. A tap on it in the air gives it a push: a loop. It stays where it comes down; from the sea, a tree top or
 *  anywhere she cannot walk it comes back to its first spot. */
export function plane(S, x, y, z) {
  const { girl, sfx } = S,
    f = S.figure('vliegtuig', PLANE),
    [hx, hz] = S.at([x, z]),
    me = {};
  const G = 5,
    V0 = 3.5,
    LIFT = G / (V0 * V0),
    DRAG = 0.05;
  let at = [hx, hz],
    held = false,
    fly = null,
    throws = 0,
    loops = 0,
    far = 0,
    back = 0;
  const down = () => {
    held = false;
    girl.poseName = null;
    at = [girl.x + girl.face * 0.5, girl.z + 0.2];
  };
  const home = () => {
    at = [hx, hz];
    f.hopV = 2.2;
    sfx.flutter();
  };
  f.onTap = () => {
    if (fly) {
      if (fly.t > 0.15) {
        fly.v += 2.2;
        fly.a += 0.9;
        loops++;
        sfx.swish(3);
      }
      return;
    } // in the air: a push, and round it goes
    if (S.playing()) return;
    if (held) {
      held = false;
      S.hands.free(me);
      girl.poseName = null;
      throws++;
      const d = girl.face || 1;
      fly = { x: girl.x + d * 0.3, y: S.hand().y, z: girl.z + 0.1, v: 4.9, a: 0.22, d, t: 0, x0: girl.x };
      sfx.swish(3);
      return;
    }
    S.walkThen(
      at[0] - 0.35,
      at[1] + 0.15,
      () => {
        S.hands.take(me, down);
        held = true;
        sfx.hop();
      },
      1.0
    );
  };
  f.act = () => {
    f.tilt = fly ? fly.a : held ? 0.1 : 0;
  };
  return {
    f,
    state: () => ({ held, flying: !!fly, throws, loops, far, at, y: f.y }),
    step({ dt }) {
      if (back > 0) {
        back -= dt;
        if (back <= 0) home();
      }
      if (fly) {
        const q = fly;
        q.t += dt;
        q.v += (-G * Math.sin(q.a) - DRAG * q.v * q.v) * dt;
        q.a += ((LIFT * q.v * q.v - G * Math.cos(q.a)) / Math.max(q.v, 0.6)) * dt;
        q.x += q.d * q.v * Math.cos(q.a) * dt;
        q.y += q.v * Math.sin(q.a) * dt;
        q.z += 0.35 * dt;
        f.x = q.x;
        f.z = q.z;
        f.floatY = f.y = q.y - f.H / 2;
        f.face = q.d;
        f.lean = 0;
        const h = S.heightAt(q.x, q.z),
          floor = h === null ? -0.6 : h;
        if (q.y <= floor + 0.12 || q.t > 14) {
          // down
          far = Math.abs(q.x - q.x0);
          fly = null;
          if (h === null) {
            sfx.splash();
            S.confetti(q.x, -0.3, q.z, ['#8fc3cc', '#f6efe2', '#7fbcc0'], 12, undefined, 2.4);
            f.g.visible = false;
            back = 1.4;
          } else if (!S.free(q.x, q.z, h)) {
            back = 0.9;
            at = [q.x, q.z];
            sfx.thud();
          } else {
            at = [q.x, q.z];
            sfx.thud();
            S.confetti(q.x, h + 0.1, q.z, ['#9ed9cf', '#f6efe2'], 5, undefined, 1.2);
          }
        }
        return;
      }
      f.g.visible = true;
      if (held) {
        if (S.playing()) {
          f.g.visible = false;
          return;
        }
        girl.poseName = 'hold';
        const h = S.hand();
        f.x = h.x + girl.face * 0.12;
        f.z = h.z + 0.05;
        f.floatY = f.y = h.y - 0.1;
        f.face = girl.face;
        f.lean = 0;
      } else {
        f.x = at[0];
        f.z = at[1];
        f.floatY = undefined;
        f.lean = 0;
        f.face = 1;
      }
    }
  };
}

/* ---------------- the frisbee ---------------- */
const DISC = (cx, cy, rx, ry) => {
  const p = [];
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * 6.283;
    p.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]);
  }
  return p;
};
// (frame 0: flat, in the air and in somebody's hands. Frame 1: left where it came down, its rim stuck in a little heap of
// sand and its whole face to us: lying flat it was a sliver nobody saw. Deep blue, which nothing else on the sand is)
const FRISBEE = {
  w: 130,
  h: 120,
  frames: 2,
  still: true,
  size: 0.514,
  thing: true,
  draw(g, f) {
    const disc = (cy, rx, ry) => {
      piece(g, '#3f66b0', P(DISC(65, cy, rx, ry)));
      piece(g, '#fbf5ea', P(DISC(65, cy - 2, rx * 0.66, ry * 0.62)), 0.4);
      piece(g, '#e8674f', P(DISC(65, cy - 3, rx * 0.29, ry * 0.27)), 0.4);
    };
    if (!f) return disc(60, 54, 22);
    disc(62, 52, 46);
    piece(
      g,
      '#d8b77e',
      P([
        [8, 114],
        [22, 101],
        [42, 96],
        [64, 100],
        [88, 94],
        [110, 102],
        [124, 114]
      ]),
      0.6
    );
  }
};
/** A frisbee (Oscar likes playing with the ball: "maybe we can have a frisbee on the beach"). It lies on the sand. A tap:
 *  she picks it up. A tap on it in her hands: she throws it the way she faces. It sails level while it is fast, bends
 *  towards the camera, sinks as it slows, and lands. The unicorn is off as soon as it leaves her hand, runs under it, leaps
 *  and catches it if it is there in time (else picks it up), and brings it back to her. From the sea it comes back to the
 *  shore first. */
export function frisbee(S, x, y, z) {
  const { girl, uni, sfx } = S,
    f = S.figure('frisbee', FRISBEE),
    [hx, hz] = S.at([x, z]),
    me = {};
  let at = [hx, hz],
    held = false,
    fly = null,
    fetch = null,
    throws = 0,
    fetched = 0,
    far = 0,
    wash = 0,
    // (the sea wind gets under it now and then while it waits: it rocks and a little sand blows off it)
    calm = 3,
    rock = 0;
  const shown = n => {
    if (f.frame !== n) f.setFrame(n);
  };
  shown(1);
  const down = () => {
    held = false;
    girl.poseName = null;
    at = [girl.x + girl.face * 0.5, girl.z + 0.2];
  };
  const ashore = (px, pz, sx, sz) => {
    for (let k = 0; k <= 60; k++) {
      const qx = px + ((sx - px) * k) / 60,
        qz = pz + ((sz - pz) * k) / 60,
        h = S.heightAt(qx, qz);
      if (h !== null && S.free(qx, qz, h)) return [qx, qz];
    }
    return [sx, sz];
  };
  /** the disc in the air, one moment on. True when it is down */
  const sail = (q, dt) => {
    q.t += dt;
    q.v *= Math.exp(-0.42 * dt);
    q.th += q.turn * dt;
    q.vy += 5 * (Math.min(1.12, (q.v / 5) ** 2) - 1) * dt;
    q.vy *= Math.exp(-0.8 * dt);
    q.x += Math.cos(q.th) * q.v * dt;
    q.z += Math.sin(q.th) * q.v * dt;
    q.y += q.vy * dt;
    return q.y <= (S.heightAt(q.x, q.z) ?? -0.55) + 0.1 || q.t > 8;
  };
  /** where and when this throw will come down, or for one into the sea where it will wash ashore */
  const foresee = from => {
    const q = { ...from };
    while (!sail(q, 1 / 60));
    const h = S.heightAt(q.x, q.z),
      dry = h !== null && S.free(q.x, q.z, h);
    return { at: dry ? [q.x, q.z] : ashore(q.x, q.z, q.x0, q.z0), t: q.t, dry };
  };
  f.onTap = () => {
    if (fly || fetch || wash > 0 || S.playing()) return;
    if (held) {
      held = false;
      S.hands.free(me);
      girl.poseName = null;
      throws++;
      const d = girl.face || 1;
      fly = {
        x: girl.x + d * 0.3,
        y: S.hand().y + 0.1,
        z: girl.z + 0.1,
        v: 6.2,
        th: d > 0 ? 0 : Math.PI,
        turn: d * 0.22,
        vy: 0.5,
        t: 0,
        x0: girl.x,
        z0: girl.z
      };
      fly.land = foresee(fly);
      sfx.swish(3);
      return;
    }
    S.walkThen(
      at[0] - 0.35,
      at[1] + 0.15,
      () => {
        S.hands.take(me, down);
        held = true;
        sfx.hop();
      },
      1.0
    );
  };
  f.act = tick => {
    f.tilt = fly ? Math.sin(tick * 0.9) * 0.14 : Math.sin(rock * 11) * 0.2 * rock;
  };
  return {
    f,
    state: () => ({ held, flying: !!fly, fetching: !!fetch, throws, fetched, far, at }),
    step({ dt }) {
      const lying = !held && !fly && !fetch && !(wash > 0);
      shown(lying ? 1 : 0);
      rock = lying ? Math.max(0, rock - dt / 1.4) : 0;
      if (lying && !S.playing() && (calm -= dt) <= 0) {
        calm = 5 + Math.random() * 3;
        rock = 1;
        f.hopV = 1.1;
        S.confetti(f.x + 0.2, (S.heightAt(f.x, f.z) ?? 0) + 0.06, f.z, ['#ecd3a0', '#f7ecd0'], 4, undefined, 0.7);
      }
      if (wash > 0) {
        wash -= dt;
        if (wash <= 0) {
          f.g.visible = true;
          f.hopV = 1.8;
          if (!uni.away) fetch = { phase: 'go', t: 0 };
        }
        return;
      }
      if (fly) {
        const q = fly,
          landed = sail(q, dt);
        f.x = q.x;
        f.z = q.z;
        f.floatY = f.y = q.y - f.H / 2;
        f.face = 1;
        const h = S.heightAt(q.x, q.z),
          floor = h === null ? -0.55 : h;
        if (!uni.away && !S.playing()) {
          // the unicorn is after it at once, fast enough to be there when it comes down
          uni.busy = true;
          const dx = q.land.at[0] - uni.x,
            dz = q.land.at[1] - uni.z,
            d = Math.hypot(dx, dz),
            speed = Math.min(7, d / Math.max(0.15, q.land.t - q.t - 0.15));
          if (d > 0.25) {
            S.move(uni, (dx / d) * speed * dt, (dz / d) * speed * dt);
            uni.walking = true;
            if (Math.abs(dx) > 0.1) uni.face = Math.sign(dx);
          }
          // there in time: up it jumps and has it out of the air
          if (q.land.dry && q.land.t - q.t < 0.25 && Math.hypot(q.x - uni.x, q.z - uni.z) < 0.9) {
            far = Math.hypot(q.x - q.x0, q.z - q.z0);
            fly = null;
            uni.hopV = 2.8;
            sfx.hop();
            fetch = { phase: 'bring', t: 0 };
            return;
          }
        } else if (!uni.away) uni.busy = false;
        if (landed) {
          far = Math.hypot(q.x - q.x0, q.z - q.z0);
          fly = null;
          if (uni.away && h !== null && S.free(q.x, q.z, h)) {
            at = [q.x, q.z];
            sfx.thud();
            return;
          } // (no unicorn yet: it lies where it fell)
          if (h === null || !S.free(q.x, q.z, h)) {
            if (h === null) {
              sfx.splash();
              S.confetti(q.x, -0.3, q.z, ['#8fc3cc', '#f6efe2', '#7fbcc0'], 12, undefined, 2.4);
              f.g.visible = false;
              wash = 1.1;
            }
            at = ashore(q.x, q.z, q.x0, q.z0);
            if (h !== null) fetch = { phase: 'go', t: 0 };
          } else {
            at = [q.x, q.z];
            sfx.thud();
            S.confetti(q.x, h + 0.08, q.z, ['#ecd3a0', '#f7ecd0'], 5, undefined, 1.2);
            fetch = { phase: 'go', t: 0 };
          }
        }
        return;
      }
      f.g.visible = !(held && S.playing());
      if (fetch) {
        // the unicorn runs to it, takes it, and brings it to her
        fetch.t += dt;
        const goal = fetch.phase === 'go' ? at : [girl.x, girl.z],
          dx = goal[0] - uni.x,
          dz = goal[1] - uni.z,
          d = Math.hypot(dx, dz) || 1;
        if (S.playing() || fetch.t > 10 || Math.hypot(girl.x - uni.x, girl.z - uni.z) > 22) {
          if (fetch.phase === 'bring') at = [uni.x + uni.face * 0.4, uni.z + 0.15];
          uni.busy = false;
          fetch = null;
        } else {
          uni.busy = true;
          const stuck = fetch.t > 3 && d < 1.6,
            reach = fetch.phase === 'go' ? (stuck ? 1.6 : 0.55) : stuck ? 2.2 : 1.3; // (something stands between: it stretches for it)
          if (d > reach) {
            S.move(uni, (dx / d) * 3.6 * dt, (dz / d) * 3.6 * dt);
            uni.walking = true;
            if (Math.abs(dx) > 0.1) uni.face = Math.sign(dx);
          } else if (fetch.phase === 'go') {
            fetch.phase = 'bring';
            uni.hopV = 1.6;
            sfx.hop();
          } else {
            at = [uni.x + uni.face * 0.45, uni.z + 0.16];
            fetched++;
            uni.busy = false;
            fetch = null;
            uni.hopV = 2.2;
            sfx.neigh();
          }
        }
        if (fetch && fetch.phase === 'bring') {
          f.x = uni.x + uni.face * 0.34;
          f.z = uni.z + 0.05;
          f.floatY = f.y = (uni.y || 0) + 0.35;
          return;
        }
      }
      if (held) {
        if (S.playing()) return;
        girl.poseName = 'hold';
        const h = S.hand();
        f.x = h.x + girl.face * 0.1;
        f.z = h.z + 0.05;
        f.floatY = f.y = h.y - 0.17;
      } else {
        f.x = at[0];
        f.z = at[1];
        f.floatY = undefined;
      }
    }
  };
}
