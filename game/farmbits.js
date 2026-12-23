// The meadow farm's small things to do (docs/islands/wei-v2-plan.md, step 4). Oscar, 2026-12-20: "in the corn field there
// could be some hidden animals / characters that we discover by walking close to them. there could be some nice farming
// activities". What they are is Claude's (he left the pick to us: cobs to feed the animals, the calf's bottle and a bale
// rolling downhill, no tractor). Every maker takes the set's toolbox and places in the set's own measure, and gives back
// { step, state } for the set to step and the tests to ask.
//   cobs      ripe cobs on stalks at the corn's edges: a tap and she picks one, and whoever she taps next gets it (the
//             hens, the cow and her calf, the sheep and the rabbits love them: likes.js). On its stalk a cob grows again
//   bottle    the calf's milk bottle stands beside the path: she takes it, taps the calf, and it drinks it empty,
//             then gives a jump. A tap on her puts the bottle back by the path
//   bale      a round bale on the windy knoll: a push and it rolls down the slope, faster and faster, and stops where the
//             farm levels out (through the hay heap: a puff of hay). Pushed again on the level it rolls on a little; next
//             time she comes to the meadow it is back up on the knoll
//   hens      a hen on her nest in a hollow in the corn, her chicks about her. Walk close and the chicks scatter peeping and
//             the hen stands up clucking; then they gather back. Before she is close, a cluck and a shiver of the stalks
//   bunny     a rabbit hides in the corn with only its ears up. Walk close and it hops off to its next hiding place, and
//             the next; the third time it stays, and lets her pat it
import { THREE, paper } from './kit.js';
import { ANIMALS } from './animals.js';
import { ANIMALS2 } from './animals2.js';
import { THINGS } from './things.js';
import { mouthAt, kindAt, nameAt } from './likes.js';
import { E, C, piece, ink, line } from './cut.js';

const near = (f, girl, r) => Math.hypot(f.x - girl.x, f.z - girl.z) < r;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------------- the cobs ---------------- */
/** spots: [x, z, y] where a cob hangs on its stalk (y: how high) */
export function cobs(S, spots) {
  const { girl, sfx } = S,
    me = {};
  let held = false,
    lying = false,
    flying = null,
    picked = 0,
    fed = 0;
  const hold = S.figure('kolf-hand', THINGS.mais);
  hold.thing = true;
  hold.g.visible = false;
  const on = spots.map(([x, z, y], i) => {
    const f = S.figure('kolf' + i, THINGS.mais);
    f.thing = true;
    [f.x, f.z] = S.at([x, z]);
    f.floatY = f.y = y;
    f.face = i % 2 ? -1 : 1;
    const c = { f, back: 0, nudge: 0 };
    f.onTap = () => pick(c);
    f.act = () => {
      f.lean = 0.35 * f.face + Math.sin(c.nudge * 14) * c.nudge * 0.5;
    };
    return c;
  });
  const putDown = () => {
    held = false;
    girl.poseName = null;
    const x = girl.x + girl.face * 0.45,
      z = girl.z + 0.2;
    hold.x = x;
    hold.z = z;
    hold.floatY = hold.y = (S.heightAt(x, z) ?? girl.y) + 0.02;
    hold.lean = girl.face * 1.3;
    hold.with = null;
    lying = true;
    sfx.thud();
  };
  const take = () => {
    S.hands.take(me, putDown);
    held = true;
    lying = false;
    hold.lean = 0;
    hold.with = girl;
    hold.g.visible = true;
  };
  hold.onTap = () => {
    if (!lying || held || S.playing()) return;
    S.walkThen(
      hold.x - girl.face * 0.3,
      hold.z + 0.05,
      () => {
        if (!lying) return;
        take();
        sfx.hop();
      },
      0.9
    );
  };
  function pick(c) {
    if (c.back > 0 || S.playing() || flying) return;
    // (her hands full of a cob already: this one only nods on its stalk)
    if (held) {
      c.nudge = 0.5;
      sfx.rustle();
      return;
    }
    S.walkBeside(
      c.f.x,
      c.f.z,
      () => {
        if (c.back > 0 || held || flying) return;
        c.back = 25;
        c.f.g.visible = false;
        picked++;
        sfx.pop();
        S.hands.take(me, putDown);
        flying = { x: c.f.x, y: c.f.y, z: c.f.z, t: 0 };
        hold.g.visible = true;
        hold.lean = 0;
        // (in her hands it belongs on her card: watch.js)
        hold.with = girl;
        lying = false;
      },
      0.55,
      0.3
    );
  }
  S.offer(
    () => {
      if (!held && !flying) return false;
      held = false;
      flying = null;
      hold.g.visible = false;
      girl.poseName = null;
      S.hands.free(me);
      fed++;
      return 'mais';
    },
    () => (held || flying ? 'mais' : null)
  );
  return {
    state: () => ({ held, lying, picked, fed, on: on.map(c => c.back <= 0) }),
    step({ dt }) {
      for (const c of on) {
        c.nudge = Math.max(0, c.nudge - dt);
        if (c.back > 0) {
          c.back -= dt;
          if (c.back <= 0) {
            c.f.g.visible = true;
            c.nudge = 0.4;
          }
        }
      }
      if (flying) {
        // off its stalk in a little arc, into her hands
        flying.t += dt;
        const k = Math.min(1, flying.t / 0.45),
          h = S.hand();
        girl.poseName = 'hold';
        hold.x = flying.x + (h.x - flying.x) * k;
        hold.z = flying.z + (h.z + 0.05 - flying.z) * k;
        hold.floatY = hold.y = flying.y + (h.y - 0.12 - flying.y) * k + Math.sin(k * Math.PI) * 0.5;
        hold.lean = (1 - k) * 5;
        if (k >= 1) {
          flying = null;
          held = true;
          hold.lean = 0;
        }
      } else if (held) {
        hold.g.visible = !S.playing();
        if (hold.g.visible) {
          girl.poseName = 'hold';
          const h = S.hand();
          hold.x = h.x + girl.face * 0.06;
          hold.z = h.z + 0.05;
          hold.floatY = hold.y = h.y - 0.12;
          hold.face = girl.face;
        }
      }
    }
  };
}

/* ---------------- the milk bottle ---------------- */
// the churn it is filled from: a grey milk can with a lid, two handles and a tap over the bottle's place
const CHURN = {
  w: 150,
  h: 200,
  frames: 1,
  size: 0.92,
  thing: true,
  draw(g) {
    piece(g, '#8d95a3', C(100, 82, 126, 82, 5), 0.5);
    piece(g, '#6f7785', C(124, 78, 124, 92, 5), 0.4);
    piece(g, '#a9b1bd', C(64, 158, 64, 92, 38, 36));
    piece(g, '#bcc3cd', C(64, 74, 64, 48, 27, 21));
    piece(g, '#8d95a3', E(64, 30, 27, 9), 0.6);
    piece(g, '#8d95a3', E(64, 20, 8, 6), 0.4);
    for (const y of [104, 160]) ink(g, '#8d95a3', C(26, y, 102, y, 3));
    ink(g, '#dfe4ea', C(42, 150, 42, 100, 4));
    ink(g, '#fffdf6', E(68, 132, 15, 19));
    ink(g, '#fffdf6', E(68, 116, 6, 12));
  }
};
const VOICE = {
  koe: 'moo',
  kalf: 'moo',
  schaap: 'bleat',
  lam: 'bleat',
  geit: 'bleat',
  varken: 'oink',
  kip: 'cluck',
  pauw: 'peep',
  konijn: 'squeak'
};
const DRINKS = 4;
/** The bottle by the paddock, first the calf's; Oscar, 2026-12-22: "it would be funny if we could actually feed not only the
 *  baby cow, but all the animals and also all the people". Whoever she taps with it in her hands drinks from it in three
 *  gulps, the milk in the bottle goes down a quarter, and they are left with a milk moustache (and most with a burp). Empty,
 *  it goes back under the churn's tap, where it fills up again.
 *  post: [x, z, y] where it stands; calf: the calf's wanderer (candy.js); gate: [x, z] in the pen's gap, where the calf
 *  comes to drink while she is outside with the bottle; churnAt: [x, z] */
export function bottle(S, [px, pz, py], calf, gate, churnAt) {
  const { girl, sfx } = S,
    me = {},
    f = S.figure('melkfles', THINGS.melkfles),
    churn = S.figure('melkbus', CHURN),
    [hx, hz] = S.at([px, pz]);
  f.thing = churn.thing = true;
  [churn.x, churn.z] = S.at(churnAt);
  S.solid({ x: churnAt[0], z: churnAt[1], r: 0.16 });
  const [gx, gz] = S.at(gate),
    c = calf.f;
  const way = S.glide();
  let inHand = false;
  let held = false,
    left = DRINKS,
    drink = null,
    back = null,
    fill = 0,
    drunk = 0,
    wanted = null,
    wait = 0;
  const wet = []; // milk moustaches: { m, f, t }
  // the milk out of the tap
  const jet = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1, 0.02), paper('#fffdf6'));
  jet.userData.live = true;
  jet.visible = false;
  S.root.add(jet);
  f.act = () => f.setFrame(DRINKS - left);
  const rest = () => {
    f.x = hx;
    f.z = hz;
    f.floatY = f.y = py;
    f.lean = 0;
    f.face = 1;
    f.with = churn;
    if (left < DRINKS) fill = 0.01;
  };
  rest();
  // put down (a tap on her, or something else taken up): it goes back under the tap
  const putBack = () => {
    // (something else taken up while somebody drinks: it goes home when they are done)
    if (drink) return;
    held = false;
    wanted = null;
    f.with = null;
    girl.poseName = null;
    back = { x: f.x, y: f.y, z: f.z, t: 0 };
  };
  const giveBack = () => {
    if (!held) return;
    S.hands.free(me);
    putBack();
  };
  const take = () => {
    if (S.playing()) return;
    if (held) return void S.walkBeside(hx, hz, giveBack, 0.6, 0.4);
    if (drink || back) return;
    S.walkBeside(
      hx,
      hz,
      () => {
        if (held || drink || back) return;
        fill = 0;
        jet.visible = false;
        if (left < 1) left = DRINKS;
        S.hands.take(me, putBack);
        held = true;
        f.with = girl;
        sfx.hop();
        // the calf has seen the milk: a moo, and it trots to the gate
        c.hopV = 2.2;
        sfx.moo();
      },
      0.6,
      0.3
    );
  };
  f.onTap = churn.onTap = take;
  const had = c.onGift;
  // (she stands a step from the calf's place in the gate; from everybody else beside them, room for the bottle between)
  const outside = () => girl.z > gz + 0.35;
  c.feedAt = () => held && left > 0 && [c.x, c.z];
  c.onGift = kind => kind === 'melkfles' || (had ? had(kind) : false);
  S.offer(
    who => {
      if (!held || left < 1 || !who.mesh) return false;
      drink = { f: who, t: 0, gulps: 0, from: [f.x, f.y, f.z] };
      held = false;
      wanted = null;
      // (the bottle belongs against her and against them: the watchdog's `with`)
      drink.with = who.with;
      who.with = f;
      who.walking = false;
      who.face = girl.x < who.x ? -1 : 1;
      return 'melkfles';
    },
    who => {
      if (!held || S.playing()) return null;
      if (left < 1) {
        // (empty: the churn gives a hop)
        if (who) {
          churn.hopV = 2.4;
          sfx.peep();
        }
        return null;
      }
      if (who) {
        wanted = who;
        wait = 8;
        if (!who.feedAt) who.feedAt = () => held && left > 0 && [who.x, who.z];
      }
      return 'melkfles';
    }
  );
  const mouth = w => {
    const [fx, fy] = w.kid ? [0.62, 0.36] : w === S.uni ? [0.9, 0.4] : mouthAt(w),
      dx = (fx - 0.5) * w.W * (w.view === 'side' ? w.face : 1);
    return [
      w.x + dx * Math.cos(w.g.rotation.y),
      w.y + (w.lift || 0) + w.pose.position.y + (1 - fy) * w.H,
      w.z - dx * Math.sin(w.g.rotation.y) + 0.025
    ];
  };
  const moustache = w => {
    for (const q of wet) if (q.f === w) q.t = 0;
    const [fx, fy] = w.kid ? [0.6, 0.35] : w === S.uni ? [0.88, 0.41] : mouthAt(w),
      m = new THREE.Group(),
      r = 0.05 * Math.sqrt(w.H);
    for (const s of [-1, 1]) {
      const d = new THREE.Mesh(new THREE.CircleGeometry(r, 12), paper('#fffdf6', { side: THREE.DoubleSide }));
      d.scale.set(1.15, 0.6, 1);
      d.rotation.z = s * -0.35;
      d.position.set(s * r * 0.85, 0, 0);
      m.add(d);
    }
    m.position.set((fx - 0.5) * w.W - r, (1 - fy) * w.H + r * 0.4, 0.013);
    w.mesh.add(m);
    wet.push({ m, f: w, t: 14 });
  };
  const thanks = w => {
    const kind = kindAt(w),
      v = VOICE[nameAt(w)];
    w.hopV = 3;
    moustache(w);
    S.confetti(w.x, (w.y || 0) + w.H, w.z, ['#f4a6c4', '#f8dde4', '#fcf8f1'], 10, S.heartGeo, 2);
    if (w === S.uni) sfx.neigh();
    else if (v) sfx[v]?.();
    else sfx.yum();
    // and then, a moment later, the burp
    if (kind === 'person' || w.kid || nameAt(w) === 'varken')
      setTimeout(() => {
        sfx.burp();
        w.hopV = 1.2;
        const [mx, my, mz] = mouth(w);
        S.confetti(mx, my, mz + 0.05, ['#fffdf6', '#eef1f6'], 6, undefined, 0.8);
      }, 900);
  };
  return {
    busy: () => !!drink || held,
    /** who drinks, or waits for her to come with it, stands still */
    still: w => (!!drink && drink.f === w) || (held && wanted === w) || (held && w === c && outside()),
    state: () => ({
      held,
      drinking: drink ? drink.f.name : null,
      drunk,
      left,
      home: !held && !drink && !back,
      wet: wet.map(q => q.f.name)
    }),
    step({ dt }) {
      for (let i = wet.length - 1; i >= 0; i--) {
        const q = wet[i];
        if ((q.t -= dt) > 0) continue;
        q.f.mesh.remove(q.m);
        q.m.children.forEach(d => d.geometry.dispose());
        wet.splice(i, 1);
      }
      if (fill > 0) {
        // under the tap: a white stream, and the milk rises
        const k = Math.floor((fill += dt) / 0.45);
        if (left < Math.min(DRINKS, k)) {
          left++;
          sfx.gulp();
        }
        jet.visible = left < DRINKS;
        jet.position.set(px, py + 0.5, pz + 0.03);
        jet.scale.y = 0.14;
        if (left >= DRINKS) {
          fill = 0;
          f.hopV = 1.6;
          sfx.chime();
        }
      }
      if (!held) inHand = false;
      if (held) {
        if (wanted && (wait -= dt) < 0) wanted = null;
        if (wanted) wanted.walking = false;
        if (outside() && left > 0 && wanted !== c) {
          // the calf waits in the gate, looking out at her
          const dx = gx - c.x,
            dz = gz - c.z,
            l = Math.hypot(dx, dz);
          if (l > 0.06) {
            const v = Math.min(l, 1.6 * dt);
            c.walking = S.move(c, (dx / l) * v, (dz / l) * v);
            c.face = dx < 0 ? -1 : 1;
          } else {
            c.walking = false;
            c.face = girl.x < c.x ? -1 : 1;
          }
        } else if (outside()) c.walking = false;
        f.g.visible = !S.playing();
        girl.poseName = 'hold';
        const h = S.hand();
        // (up off the road into her hand in a short glide, then exactly there)
        const to = [h.x + girl.face * 0.06, h.y - 0.2, h.z + 0.05];
        if (!inHand) way.start([f.x, f.y, f.z], Math.max(0.22, Math.hypot(to[0] - f.x, to[1] - f.y, to[2] - f.z) / 4));
        inHand = true;
        [f.x, f.y, f.z] = way.at(to, dt);
        f.floatY = f.y;
        f.lean += (0 - f.lean) * Math.min(1, dt * 8);
        f.face = girl.face;
      } else if (drink) {
        // at their mouth, tipped up: three big gulps
        const w = drink.f;
        drink.t += dt;
        const [mx, my, mz] = mouth(w),
          k = Math.min(1, drink.t / 0.4),
          [fx, fy, fz] = drink.from;
        // Both cards pivot at their feet. Keep the teat (y=14 of 160) on the
        // lower lip while the base lifts with each swallow.
        f.face = -w.face;
        f.lean = k * w.face * (1.64 + 0.055 * Math.sin(drink.t * 7));
        const length = (f.H * 146) / 160,
          reach = length * Math.sin(f.lean);
        f.x = fx + (mx + reach * Math.cos(f.g.rotation.y) - fx) * k;
        f.z = fz + (mz - reach * Math.sin(f.g.rotation.y) - fz) * k;
        f.floatY = f.y = fy + (my - length * Math.cos(f.lean) - fy) * k;
        f.with = girl;
        w.walking = false;
        girl.poseName = 'hold';
        if (drink.t > 0.6 + drink.gulps * 0.8 && drink.gulps < 3) {
          drink.gulps++;
          sfx.gulp();
          if (drink.gulps === 2) left--;
        }
        if (drink.t > 3) {
          const was = drink.with;
          setTimeout(() => (w.with = was), 2500);
          drink = null;
          drunk++;
          thanks(w);
          // she has it in her hands again, for the next one (or it goes back by itself when she walked off)
          if (!S.hands.busy(me) && Math.hypot(girl.x - w.x, girl.z - w.z) < 2) {
            held = true;
            f.with = girl;
            S.hands.take(me, putBack);
          } else {
            S.hands.free(me);
            putBack();
          }
        }
      } else if (back) {
        // back under the tap in a little arc
        back.t += dt;
        const k = Math.min(1, back.t / 0.7);
        f.x = back.x + (hx - back.x) * k;
        f.z = back.z + (hz - back.z) * k;
        f.floatY = f.y = back.y + (py - back.y) * k + Math.sin(k * Math.PI) * 0.15;
        f.lean *= 1 - k;
        if (k >= 1) {
          back = null;
          rest();
          sfx.click();
        }
      }
    }
  };
}

/* ---------------- the bale that rolls ---------------- */
// its round end, seen face on, so that it can turn as it rolls (the bales by the farmhouse are drawn from the side)
export const BALE_END = {
  w: 150,
  h: 150,
  frames: 1,
  size: 0.78,
  thing: true,
  draw(g) {
    piece(g, '#E3C461', E(75, 75, 64, 64));
    piece(g, '#D6B24F', E(75, 75, 54, 54), 0.6);
    piece(g, '#E8CC6E', E(75, 75, 44, 44), 0.3);
    const sp = [];
    for (let i = 0; i <= 48; i++) {
      const a = (i / 48) * Math.PI * 2 * 3,
        r = 4 + (i / 48) * 46;
      sp.push([75 + Math.cos(a) * r, 75 + Math.sin(a) * r]);
    }
    line(g, '#B8923E', 2.6, sp);
    for (const [x, y, a] of [
      [75, 14, 0],
      [134, 70, 1.6],
      [80, 136, 3.1],
      [16, 80, 4.7]
    ])
      line(g, '#C9A94A', 2, [
        [x, y],
        [x + Math.cos(a) * 9, y + Math.sin(a) * 9]
      ]);
    piece(g, '#B9675A', C(75, 13, 75, 22, 4), 0.2);
    piece(g, '#B9675A', C(75, 128, 75, 137, 4), 0.2);
  }
};
/** a rolled bale (any figure drawn as BALE_END) that can be pushed: a tap and she walks round and shoves it; downhill it
 *  gathers speed, on the level it rolls a little way. home: [x, z] (the set's measure); hay: [x, z, r] a heap it may roll
 *  through, onHay() when it does; set: this set's name; wobble(): a shiver on top of the roll (hide and seek). Back home
 *  the next time she comes to the island. Gives back { push(), atHome(), moving(), state(), step({ dt }) } */
export function rollable(S, f, home, { hay = null, onHay = null, set = 'wei', wobble = null, radius = null } = {}) {
  const { girl, sfx } = S,
    R = f.H * 0.49,
    // (how near she may stand: hide and seek gives its own, so her sister's crouching spot stays outside it)
    SOLID = radius ?? R,
    [ox, oz] = S.at([0, 0]),
    solid = { x: home[0], z: home[1], r: SOLID };
  S.solid(solid);
  const ground = (px, pz) => S.heightAt(px + ox, pz + oz) ?? NaN;
  let x = home[0],
    z = home[1],
    vx = 0,
    vz = 0,
    turn = 0,
    rolls = 0,
    puffed = 0,
    away = false,
    inHay = false,
    why = '',
    rumble = 0;
  const atHome = () => Math.hypot(x - home[0], z - home[1]) < 0.1;
  f.act = () => {
    // it turns about its middle, not about its foot
    const oy = 0.5 * f.H;
    f.mesh.position.set(0, -oy, 0);
    f.sink = -oy;
    f.tilt = turn + (wobble?.() || 0);
  };
  const put = () => {
    [f.x, f.z] = [x + ox, z + oz];
    const h = ground(x, z);
    if (Number.isFinite(h)) f.floatY = f.y = h;
    solid.move(x, z, SOLID);
  };
  [f.x, f.z] = [x + ox, z + oz];
  const slope = (px, pz) => {
    const e = 0.15;
    return [
      (ground(px + e, pz) - ground(px - e, pz)) / (2 * e) || 0,
      (ground(px, pz + e) - ground(px, pz - e)) / (2 * e) || 0
    ];
  };
  const fits = (nx, nz) => {
    const h = ground(nx, nz);
    if (!Number.isFinite(h)) return false;
    // (its own solid out of the way while it looks: free() keeps a hand's width round every solid, even one of no size)
    solid.move(x + 1e4, z, 0);
    const ok = S.free(nx + ox, nz + oz, h) && Math.hypot(nx + ox - girl.x, nz + oz - girl.z) > R + 0.2;
    why = ok ? '' : `${nx.toFixed(2)},${nz.toFixed(2)} h ${h.toFixed(2)} at ${S.heightAt(nx + ox, nz + oz)}`;
    solid.move(x, z, SOLID);
    return ok;
  };
  const push = () => {
    if (S.playing() || Math.hypot(vx, vz) > 0.3) return;
    // she goes round to the side away from where it will roll (downhill, or away from her on the level), and pushes
    const [gx, gz] = slope(x, z),
      g = Math.hypot(gx, gz);
    let [dx, dz] = g > 0.05 ? [-gx / g, -gz / g] : [x + ox - girl.x, z + oz - girl.z];
    const l = Math.hypot(dx, dz) || 1;
    dx /= l;
    dz /= l;
    S.walkThen(
      x + ox - dx * 0.8,
      z + oz - dz * 0.8,
      () => {
        if (Math.hypot(vx, vz) > 0.3) return;
        // (up against something: it goes off sideways, or back past her side, rather than only bumping)
        const [px, pz] = [
          [dx, dz],
          [-dz, dx],
          [dz, -dx]
        ].find(([a, b]) => fits(x + a * 0.5, z + b * 0.5)) || [dx, dz];
        vx = px * 1.5;
        vz = pz * 1.5;
        rolls++;
        rumble = 0;
        girl.face = dx < 0 ? -1 : 1;
        sfx.squeeze?.();
      },
      0.4
    );
  };
  return {
    push,
    atHome,
    /** something swings against it (the strawberry bed's gate): off it rolls, (vx, vz) */
    shove(ax, az) {
      vx = ax;
      vz = az;
    },
    moving: () => Math.hypot(vx, vz) > 0.001,
    state: () => ({ at: [x, z], v: Math.hypot(vx, vz), rolls, puffed, why, home: atHome() }),
    step({ dt }) {
      // (its height, once the island's floor is there to ask)
      if (f.floatY === undefined || atHome()) put();
      // away from the meadow: when she comes back it is up on its knoll again
      if (S.where() !== set) {
        away = true;
        return;
      }
      if (away) {
        away = false;
        x = home[0];
        z = home[1];
        vx = vz = 0;
        put();
      }
      const v = Math.hypot(vx, vz);
      if (v < 0.001) return;
      dt = Math.min(dt, 0.05);
      const [gx, gz] = slope(x, z);
      // downhill it gathers speed; the grass holds it back
      vx += (-gx * 6.0 - vx * 0.5 - (vx / v) * 0.45) * dt;
      vz += (-gz * 6.0 - vz * 0.5 - (vz / v) * 0.45) * dt;
      const nv = Math.hypot(vx, vz);
      if (nv < 0.12 && Math.hypot(gx, gz) < 0.08) {
        vx = vz = 0;
        sfx.thud();
        return;
      }
      const nx = x + vx * dt,
        nz = z + vz * dt;
      if (!fits(nx, nz)) {
        // into a fence, a wall, the house, or her: a bump, and it stops
        vx = vz = 0;
        sfx.thud();
        S.confetti(f.x, f.y + 0.3, f.z, ['#e3c461', '#d6b24f'], 6, undefined, 1.2);
        return;
      }
      turn -= ((nv * dt) / R) * (vx < 0 ? -1 : 1);
      x = nx;
      z = nz;
      put();
      rumble -= dt;
      if (nv > 1.2 && rumble <= 0) {
        rumble = 0.9;
        sfx.rustle();
      }
      if (hay && Math.hypot(x - hay[0], z - hay[1]) < hay[2] && nv > 0.6) {
        // through the hay heap: a puff of hay, and it slows right down
        if (!inHay) {
          puffed++;
          S.confetti(f.x, f.y + 0.4, f.z, ['#f0d77a', '#e3c461', '#cfae4c'], 18, undefined, 2.2);
          onHay?.();
          sfx.swish?.(2);
        }
        inHay = true;
        vx *= 0.9;
        vz *= 0.9;
      } else inHay = false;
    }
  };
}

/** the bale on the knoll */
export function bale(S, home, opts) {
  const f = S.figure('rolbaal', BALE_END),
    roll = rollable(S, f, home, opts);
  f.onTap = roll.push;
  return roll;
}

/* ---------------- the hen on her nest in the corn ---------------- */
/** at: [x, z] her nest, in a hollow among the stalks; field: the corn (cardfield.js), to shiver it */
export function cornHens(S, at, field) {
  const { girl, sfx } = S,
    [wx, wz] = S.at(at),
    hen = S.figure('mais-kip', ANIMALS.kip),
    AROUND = [
      [0.5, 0.18],
      [-0.48, 0.26],
      [0.12, 0.42]
    ],
    chicks = AROUND.map(([dx, dz], i) => {
      const f = S.figure('mais-kuiken' + (i + 1), ANIMALS.kuiken);
      const c = { f, home: [wx + dx, wz + dz], to: null };
      [f.x, f.z] = c.home;
      f.face = dx < 0 ? -1 : 1;
      f.onTap = () => brood();
      f.act = tick => f.setFrame(f.walking ? 1 + (Math.floor(tick / 2) % 2) : 0);
      return c;
    });
  hen.x = wx;
  hen.z = wz;
  let up = 0,
    calm = 0,
    call = 6,
    found = false,
    under = -1, // how long they are in under the hen
    out = false; // (tapped again: they come out when they have looked round)
  // A tap on a chick, any of them, and all three do what chicks do when something is up: in under the hen. She settles and
  // shakes her feathers out; then a head left of her, a head right of her, and the third has climbed on her back. The next tap
  // they come out again (Oscar, 2026-12-23: never one singled out of a flock).
  const TUCK = [
      [-0.12, 0],
      [0.12, 0],
      [0, 0]
    ],
    PEEP = [
      [-0.32, 0],
      [0.33, 0],
      [-0.04, 0.33]
    ];
  const brood = () => {
    if (S.playing()) return;
    if (under >= 0) {
      if (under > 3.4) out = true;
      return;
    }
    under = 0;
    up = 0;
    chicks.forEach(c => {
      c.in = false;
      c.back = 0;
      c.f.with = hen;
    });
    sfx.cluck();
    [0, 1, 2].forEach(i => setTimeout(() => sfx.peep(), 120 * i));
  };
  /** the chicks under her, every frame */
  const stepBrood = dt => {
    const was = under;
    if (chicks.every(c => c.in)) under += dt;
    const on = s => was < s && under >= s;
    hen.lean = under > 0.2 && under < 1.1 ? Math.sin(under * 26) * 0.07 : 0;
    if (on(0.2)) sfx.rustle();
    chicks.forEach((c, i) => {
      const f = c.f;
      if (!c.in) {
        // (home to her, as fast as those legs go: behind her card, a hair)
        const dx = hen.x + TUCK[i][0] - f.x,
          dz = hen.z - 0.07 - f.z,
          l = Math.hypot(dx, dz),
          v = Math.min(l, 1.9 * dt);
        f.walking = l > 0.03;
        if (f.walking) {
          f.x += (dx / l) * v;
          f.z += (dz / l) * v;
          if (Math.abs(dx) > 0.03) f.face = Math.sign(dx);
        } else c.in = true;
        return;
      }
      const from = 1.5 + i * 0.7,
        k = clamp((under - from) / 0.35, 0, 1);
      f.x = hen.x + TUCK[i][0] + (PEEP[i][0] - TUCK[i][0]) * k;
      f.lift = PEEP[i][1] * k;
      if (k > 0) f.face = i === 0 ? -1 : 1;
      if (on(from)) sfx.peep();
    });
    // out again: tapped, or left alone for a while
    if (under > 3.4 && (out || under > 14 || !near(hen, girl, 4))) {
      under = -1;
      out = false;
      calm = 4;
      hen.lean = 0;
      chicks.forEach((c, i) => {
        c.to = null;
        c.f.lift = 0;
        c.f.hopV = 2 + i * 0.3;
        c.f.with = null;
      });
      sfx.peep();
    }
  };
  hen.onTap = () => {
    if (under >= 0) return brood();
    hen.hopV = 2.4;
    sfx.cluck();
    up = Math.max(up, 1.5);
  };
  hen.act = () => hen.setFrame(up > 0 ? (hen.walking ? 1 : 0) : 3);
  return {
    state: () => ({ found, up: up > 0, under: +under.toFixed(1), chicks: chicks.map(c => [c.f.x, c.f.z]) }),
    step({ dt }) {
      up = Math.max(0, up - dt);
      calm = Math.max(0, calm - dt);
      const d = Math.hypot(girl.x - wx, girl.z - wz);
      // not yet found: now and then a cluck from the corn, and the stalks over the nest shiver
      if (!found && !S.playing() && (call -= dt) <= 0) {
        call = 7 + Math.random() * 4;
        if (d < 9) {
          sfx.cluck();
          field.shake?.(at[0], at[1], 0.8);
        }
      }
      if (under >= 0) return stepBrood(dt);
      // she comes close: the chicks scatter peeping, the hen gets up and clucks at her
      if (d < 1.7 && calm <= 0 && !S.playing()) {
        found = true;
        calm = 7;
        up = 4;
        hen.hopV = 2.2;
        hen.face = girl.x < hen.x ? -1 : 1;
        sfx.cluck();
        chicks.forEach((c, i) => {
          const ax = c.home[0] - girl.x,
            az = c.home[1] - girl.z,
            l = Math.hypot(ax, az) || 1;
          c.to = [c.home[0] + (ax / l) * 1.0 + (i - 1) * 0.3, c.home[1] + (az / l) * 0.6];
          c.back = 2.4 + i * 0.3;
          setTimeout(() => sfx.peep(), 120 * i);
        });
      }
      for (const c of chicks) {
        if (c.back > 0) c.back -= dt;
        const [tx, tz] = c.to && c.back > 0 ? c.to : c.home,
          dx = tx - c.f.x,
          dz = tz - c.f.z,
          l = Math.hypot(dx, dz);
        if (l < 0.05) {
          c.f.walking = false;
          if (near(c.f, girl, 2)) c.f.face = girl.x < c.f.x ? -1 : 1;
          continue;
        }
        const v = Math.min(l, (c.back > 0 ? 2.4 : 0.8) * dt);
        c.f.walking = S.move(c.f, (dx / l) * v, (dz / l) * v);
      }
    }
  };
}

/* ---------------- the rabbit in the corn ---------------- */
/** spots: its hiding places in the corn, [x, z] each; field: the corn, to shiver it */
export function cornBunny(S, spots, field) {
  const { girl, sfx } = S,
    P = spots.map(p => S.at(p)),
    f = S.figure('mais-konijn', ANIMALS2.konijn);
  let at = 0,
    hop = null,
    fled = 0,
    call = 5,
    happy = 0,
    treat = -1, // seconds into what a tap started
    leaps = 0; // how many it makes: one more with every tap, up to three
  [f.x, f.z] = P[0];
  f.onTap = () => {
    if (hop) return;
    // (Oscar, 2026-12-23, of the village's cat: what the animal really does, a step further with every tap)
    if (treat >= 0) return;
    treat = 0;
    leaps = (leaps % 3) + 1;
    sfx.rustle();
  };
  f.act = tick =>
    f.setFrame(
      hop
        ? 1 + (Math.floor(tick / 3) % 2)
        : treat >= 0
          ? treat < 0.25 || f.hop > 0
            ? 1
            : 2
          : happy > 0 || fled >= 2
            ? 0
            : 3
    );
  /** a rabbit's leap for joy: high over the corn, twisting, its hind legs flung sideways */
  const enjoy = dt => {
    const was = treat;
    treat += dt;
    for (let k = 0; k < leaps; k++) {
      const beat = 0.2 + k * 1.05;
      if (was >= beat || treat < beat) continue;
      f.hopV = 5.4;
      f.face = -f.face;
      sfx.hop();
      field.shake?.(spots[at][0], spots[at][1], 0.5);
    }
    f.tilt = f.hop > 0 ? Math.sin(treat * 9) * 0.5 : 0;
    if (treat > 0.4 + leaps * 1.05) {
      treat = -1;
      f.tilt = 0;
    }
  };
  return {
    state: () => ({ treat, leaps, at: at, fled, hopping: !!hop, xz: [f.x, f.z] }),
    step({ dt }) {
      happy = Math.max(0, happy - dt);
      const d = Math.hypot(girl.x - f.x, girl.z - f.z);
      if (hop) {
        const [tx, tz] = P[hop.to],
          dx = tx - f.x,
          dz = tz - f.z,
          l = Math.hypot(dx, dz);
        if (l < 0.08) {
          at = hop.to;
          hop = null;
          f.face = girl.x < f.x ? -1 : 1;
          return;
        }
        const v = Math.min(l, 3.0 * dt);
        f.x += (dx / l) * v;
        f.z += (dz / l) * v;
        f.face = dx < 0 ? -1 : 1;
        if (!(f.hop > 0)) f.hopV = 1.6;
        return;
      }
      if (treat >= 0) return enjoy(dt);
      // twice it runs off to its next hiding place; the third time it stays
      if (d < 1.9 && fled < 2 && !S.playing()) {
        fled++;
        // (to whichever other hiding place lies furthest from her, so it never runs past her)
        let to = (at + 1) % P.length;
        for (let i = 0; i < P.length; i++)
          if (
            i !== at &&
            Math.hypot(P[i][0] - girl.x, P[i][1] - girl.z) > Math.hypot(P[to][0] - girl.x, P[to][1] - girl.z)
          )
            to = i;
        hop = { to };
        sfx.rustle();
        return;
      }
      if (fled < 2 && !S.playing() && (call -= dt) <= 0) {
        // its ears twitch over the stalks: the corn round it shivers
        call = 6 + Math.random() * 4;
        if (d < 8) field.shake?.(spots[at][0], spots[at][1], 0.6);
      }
      if (d < 2.4) f.face = girl.x < f.x ? -1 : 1;
    }
  };
}
