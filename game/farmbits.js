// The meadow farm's small things to do (docs/islands/wei-v2-plan.md, step 4). Oscar, 2026-12-20: "in the corn field there
// could be some hidden animals / characters that we discover by walking close to them. there could be some nice farming
// activities". What they are is Claude's (he left the pick to us: cobs to feed the animals, the calf's bottle and a bale
// rolling downhill, no tractor). Every maker takes the set's toolbox and places in the set's own measure, and gives back
// { step, state } for the set to step and the tests to ask.
//   cobs      ripe cobs on stalks at the corn's edges: a tap and she picks one, and whoever she taps next gets it (the
//             hens, the cow and her calf, the sheep and the rabbits love them: likes.js). On its stalk a cob grows again
//   bottle    the calf's milk bottle stands on a little table in the pasture: she takes it, taps the calf or anybody else,
//             and they drink from it. It is always full. A tap on her puts it back on the table
//   bale      a round bale: a push and it rolls, faster and faster down a slope, and stops where the ground levels out.
//             Pushed again on the level it rolls on a little; next time she comes to the meadow it is back in its place
//   hens      a hen on her nest in a hollow in the corn, her chicks about her. Close by, the stalks before them bow down. A tap
//             on any of the four and the chicks run in under her, and look out left, right and on her back; the next tap they
//             come out. Before she is close, a cluck and a shiver of the stalks
//   bunny     a rabbit hides in the corn with only its ears up. Walk close and it hops off to its next hiding place, and
//             the next; the third time it stays, and lets her pat it
import { THREE, paper, slab } from './kit.js';
import { ANIMALS } from './animals.js';
import { ANIMALS2 } from './animals2.js';
import { THINGS } from './things.js';
import { mouthAt, kindAt, nameAt } from './likes.js';
import { E, C, P, piece, ink, line } from './cut.js';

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
/** the little wooden table it stands on; gives back how high its top is */
export function milkTable(S, root, [x, z], y) {
  const top = y + 0.46,
    wood = paper('#b98d5e'),
    plank = paper('#d9ab73'),
    box = (cx, cz, w, d, y1, h, m) =>
      root.add(
        slab(
          [
            [cx - w / 2, cz - d / 2],
            [cx + w / 2, cz - d / 2],
            [cx + w / 2, cz + d / 2],
            [cx - w / 2, cz + d / 2]
          ],
          y1,
          h,
          m,
          wood
        )
      );
  for (const dx of [-0.46, 0.46])
    for (const dz of [-0.13, 0.13]) box(x + dx, z + dz, 0.09, 0.09, top - 0.05, 0.5, wood);
  box(x, z, 1.2, 0.44, top, 0.07, plank);
  S.wall(x, z, 0.6, 0.22);
  return top;
}
/* where the teat goes, on each drawing that can get the bottle (side view, first frame): [across, down] as parts of the
   card from its top left, then, for one who lies down, which side of the drawing the bottle comes from and how far it
   tips (1.64 level, more: from above) */
const LIPS = {
  unicorn: [0.9, 0.59],
  kalf: [0.82, 0.585],
  koe: [0.857, 0.494],
  schaap: [0.732, 0.704],
  lam: [0.72, 0.632],
  geit: [0.897, 0.43],
  ezeltje: [0.82, 0.54],
  ezelveulen: [0.7, 0.57],
  varken: [0.8, 0.71],
  kip: [0.86, 0.4],
  'mais-kuiken': [0.84, 0.47],
  pauw: [0.75, 0.55],
  konijn: [0.757, 0.579],
  'mais-konijn': [0.757, 0.579],
  otter: [0.875, 0.758],
  slingeraap: [0.5, 0.56],
  moederaap: [0.5, 0.56],
  naaap: [0.5, 0.56],
  aapkind: [0.5, 0.565],
  boer: [0.59, 0.39],
  spits: [0.555, 0.41],
  keeper: [0.61, 0.41],
  bakker: [0.48, 0.36],
  schilder: [0.545, 0.31],
  fluitist: [0.4, 0.39],
  steuner: [0.67, 0.46],
  tuinman: [0.33, 0.57, -1, 2.2],
  reus: [0.32, 0.68, 1, 2.6],
  vogelverschrikker: [0.5, 0.335],
  vogel: [0.8, 0.45]
};
export const lipsOf = w => (w.kid ? [0.62, 0.36] : LIPS[nameAt(w)] || mouthAt(w));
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
/** where who is fed stands, while she holds the bottle or the bucket (carebits.js): she keeps a step from them, room for it between */
export const fed = (S, w) => {
  const by = [...(S.feeds || [])].map(h => h(w)).find(Boolean);
  return !!by && (by === true ? [w.x, w.z] : [w.x, w.z, by]);
};
/** The bottle on its table in the pasture. Whoever she taps with it in her hands drinks from it in three gulps (and most
 *  burp after); she still has it then, for the next one. It is always full. A tap on
 *  herself puts it back on the table.
 *  post: [x, z, y] where it stands; calf: the calf's wanderer (candy.js), which stands still while she has the bottle */
export function bottle(S, [px, pz, py], calf) {
  const { girl, sfx } = S,
    me = {},
    f = S.figure('melkfles', THINGS.melkfles),
    [hx, hz] = S.at([px, pz]);
  f.thing = true;
  const c = calf.f;
  const way = S.glide();
  let inHand = false;
  let held = false,
    drink = null,
    back = null,
    drunk = 0,
    wanted = null,
    pin = null,
    wait = 0;
  const rest = () => {
    f.x = hx;
    f.z = hz;
    f.floatY = f.y = py;
    f.lean = 0;
    f.face = 1;
    f.with = null;
  };
  rest();
  // put down (a tap on her, or something else taken up): it goes back on the table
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
        S.hands.take(me, putBack);
        held = true;
        f.with = girl;
        sfx.hop();
        // the calf has seen the milk: a moo, and it waits where it is for her (Oscar, 2026-12-24: it walked to her)
        c.hopV = 2.2;
        sfx.calf();
      },
      0.6,
      0.3
    );
  };
  f.onTap = take;
  const had = c.onGift;
  // (she stands a step from them, room for the bottle between)
  (S.feeds ??= new Set()).add(() => held);
  c.feedAt = () => fed(S, c);
  c.onGift = kind => kind === 'melkfles' || (had ? had(kind) : false);
  S.offer(
    who => {
      // (a tap on whoever is drinking: they go on drinking)
      if (drink && who === drink.f) return 'melkfles';
      // (not the egg: it has no mouth)
      if (!held || !who.mesh || who.name === 'ei') return false;
      drink = { f: who, t: 0, gulps: 0, from: [f.x, f.y, f.z] };
      held = false;
      wanted = null;
      // (the bottle belongs against her and against them: the watchdog's `with`)
      drink.with = who.with;
      who.with = f;
      who.walking = false;
      // (one who lies down, or leans on something, is not turned round: the whole card would jump over)
      const lips = LIPS[nameAt(who)];
      if (!(lips && lips[2]) && nameAt(who) !== 'steuner') who.face = girl.x < who.x ? -1 : 1;
      drink.pin = { x: who.x, z: who.z, y: who.y, floatY: who.floatY, face: who.face };
      return 'melkfles';
    },
    who => {
      if (drink && who === drink.f) return 'melkfles';
      if (!held || S.playing() || who?.name === 'ei') return null;
      if (who) {
        wanted = who;
        wait = 8;
        pin = { x: who.x, z: who.z, y: who.y, floatY: who.floatY, face: who.face };
        if (!who.feedAt) who.feedAt = () => fed(S, who);
      }
      return 'melkfles';
    }
  );
  // the mouth point of w's drawing, where it is in the world this moment (the card's own flip, lean, hop and turn), a
  // little towards the camera so that the teat is drawn before the face
  const at = new THREE.Vector3();
  const mouth = w => {
    const [fx, fy] = lipsOf(w);
    w.mesh.updateWorldMatrix(true, false);
    w.mesh.localToWorld(at.set((fx - 0.5) * w.W, (1 - fy) * w.H, 0));
    const d = at.distanceTo(S.camera.position);
    at.lerp(S.camera.position, Math.min(1, 0.12 / d));
    return [at.x, at.y, at.z];
  };
  // who drinks keeps still, side on in the first drawing, where it was when she got there
  const hold = drink => {
    const w = drink.f,
      p = drink.pin;
    if (w.view !== 'side' || w.frame !== 0 || w.poseName) {
      w.poseName = null;
      w.setFrame(0, 'side');
    }
    w.x = p.x;
    w.z = p.z;
    w.y = p.y;
    w.floatY = p.floatY;
    w.face = p.face;
    w.mesh.scale.x = w.face;
    w.walking = false;
    w.hop = w.hopV = 0;
    w.lean = 0;
  };
  const thanks = w => {
    const kind = kindAt(w),
      v = VOICE[nameAt(w)];
    w.hopV = 3;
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
    still: w => (!!drink && drink.f === w) || (held && wanted === w) || (held && w === c),
    state: () => ({
      held,
      drinking: drink ? drink.f.name : null,
      drunk,
      home: !held && !drink && !back
    }),
    step({ dt }) {
      if (!held) inHand = false;
      if (held) {
        if (wanted && (wait -= dt) < 0) wanted = null;
        // (nor hops off while she is on her way to them)
        if (wanted?.mesh && wanted !== c) hold({ f: wanted, pin });
        // the calf stands and looks her way until she brings the bottle
        c.walking = false;
        if (!S.playing()) c.face = girl.x < c.x ? -1 : 1;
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
        hold(drink);
        const [, , side = 1, tip = 1.64] = lipsOf(w),
          from = w.face * side;
        const [mx, my, mz] = mouth(w),
          k = Math.min(1, drink.t / 0.4),
          [fx, fy, fz] = drink.from;
        // Both cards pivot at their feet. Keep the teat (y=14 of 160) on the
        // lower lip while the base lifts with each swallow.
        f.face = -from;
        f.lean = k * from * (tip + 0.055 * Math.sin(drink.t * 7));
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
        // back on the table in a little arc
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
 *  gathers speed, on the level it rolls a little way. home: [x, z] (the set's measure); set: this set's name; wobble(): a shiver on top of the roll (hide and seek). Back home
 *  the next time she comes to the island. Gives back { push(), atHome(), moving(), state(), step({ dt }) } */
export function rollable(S, f, home, { set = 'wei', wobble = null, radius = null } = {}) {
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
    away = false,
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
    speed: () => [vx, vz],
    /** pushed along by somebody's nose, to (nx, nz) (the set's measure); false when there is no room (donkey.js) */
    to(nx, nz) {
      if (Math.hypot(nx - x, nz - z) > 1e-4 && !fits(nx, nz)) return false;
      turn -= (Math.hypot(nx - x, nz - z) / R) * (nx < x ? -1 : 1);
      x = nx;
      z = nz;
      put();
      return true;
    },
    moving: () => Math.hypot(vx, vz) > 0.001,
    state: () => ({ at: [x, z], v: Math.hypot(vx, vz), rolls, why, home: atHome() }),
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
      if (nv > 0.5 && rumble <= 0) {
        // (dry straw going over and over: noise only, no notes; quicker the faster it rolls)
        rumble = clamp(0.55 / nv, 0.3, 0.6);
        sfx.baleRoll(Math.min(1, 0.4 + nv * 0.4));
      }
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
/** at: [x, z] her nest, in a hollow among the stalks; field: the corn (cardfield.js), to shiver it and to bow it down before
 *  her; yaw: how far the camera is turned there, so the chicks stand beside her in the picture and not behind her */
export function cornHens(S, at, field, yaw = 0) {
  const { girl, sfx } = S,
    [wx, wz] = S.at(at),
    hen = S.figure('mais-kip', ANIMALS.kip),
    // [to the right in the picture, towards the camera]
    AROUND = [
      [-0.52, 0.16],
      [0.54, 0.12],
      [-0.12, 0.5]
    ],
    // under her: where each goes in, and where its head comes out ([right, up]): left, right and on her back
    TUCK = [-0.12, 0.12, 0],
    PEEP = [
      [-0.34, 0],
      [0.36, 0],
      [-0.06, 0.27]
    ],
    FULL = 4; // (seconds under her until all three have looked out for a while)
  // a spot `r` to the right and `n` nearer in the picture, with the camera turned by `a`
  const spot = (r, n, a) => [wx + r * Math.cos(a) + n * Math.sin(a), wz - r * Math.sin(a) + n * Math.cos(a)];
  let turned = yaw;
  const right = (dx, dz) => dx * Math.cos(turned) - dz * Math.sin(turned);
  const chicks = AROUND.map(([r, n], i) => {
    const f = S.figure('mais-kuiken' + (i + 1), ANIMALS.kuiken);
    const c = { f, home: spot(r, n, yaw), in: false };
    [f.x, f.z] = c.home;
    f.with = hen;
    f.face = r < 0 ? 1 : -1;
    f.onTap = () => brood();
    f.act = tick => f.setFrame(f.walking ? 1 + (Math.floor(tick / 2) % 2) : 0);
    return c;
  });
  hen.x = wx;
  hen.z = wz;
  let up = 0,
    call = 6,
    chirp = 2,
    found = false,
    under = -1, // -1: about her; 0: running in; more: how long all three have been in under her
    out = false; // (tapped again: they come out when all three have looked round)
  // One thing to do, on her or on any chick (never one singled out of a flock): she gets up, all three run in under her, she
  // plumps down on them and shakes her feathers out; then a head left of her, a head right of her, and the third up on her
  // back. The next tap they tumble out again. Nobody does anything because the girl comes near.
  const brood = () => {
    if (S.playing()) return;
    if (under >= 0) {
      out = true;
      return;
    }
    under = 0;
    out = false;
    const [cx, cz] = S.camAt();
    turned = Math.atan2(cx - wx, cz - wz);
    chicks.forEach(c => (c.in = false));
    hen.hopV = 2;
    sfx.cluck();
    [0, 1, 2].forEach(i => setTimeout(() => sfx.peep(), 120 * i));
  };
  /** f one step on its way to (x, z); true when it is there */
  const go = (f, x, z, speed, dt) => {
    const dx = x - f.x,
      dz = z - f.z,
      l = Math.hypot(dx, dz),
      v = Math.min(l, speed * dt);
    f.walking = l > 0.03;
    if (!f.walking) return true;
    f.x += (dx / l) * v;
    f.z += (dz / l) * v;
    const s = right(dx, dz);
    if (Math.abs(s) > 0.03) f.face = Math.sign(s);
    return false;
  };
  /** the chicks under her, every frame */
  const stepBrood = dt => {
    const was = under;
    if (chicks.every(c => c.in)) under += dt;
    const on = s => was < s && under >= s;
    if (was === 0 && under > 0) {
      hen.hopV = 1.6;
      sfx.cluck();
    }
    hen.lean = under > 0.35 && under < 1.2 ? Math.sin(under * 26) * 0.09 : 0;
    if (on(0.35)) sfx.rustle();
    chicks.forEach((c, i) => {
      const f = c.f;
      if (!c.in) {
        // (behind her card, a hair)
        const [x, z] = spot(TUCK[i], -0.08, turned);
        c.in = go(f, x, z, 1.7, dt);
        return;
      }
      const from = 1.4 + i * 0.75,
        q = clamp((under - from) / 0.4, 0, 1),
        // (out a little too far, and back)
        k = q + Math.sin(q * Math.PI) * 0.25;
      [f.x, f.z] = spot(TUCK[i] + (PEEP[i][0] - TUCK[i]) * k, -0.08, turned);
      f.lift = PEEP[i][1] * k;
      if (q > 0) f.face = i === 0 ? -1 : 1;
      if (on(from)) sfx.peep();
    });
    // out again: tapped, or left alone for a while
    if (under > FULL && (out || under > 14 || !near(hen, girl, 4))) {
      under = -1;
      out = false;
      up = 1.6;
      chirp = 6;
      hen.lean = 0;
      hen.hopV = 2;
      sfx.cluck();
      chicks.forEach((c, i) => {
        c.f.lift = 0;
        c.f.hopV = 2 + i * 0.3;
      });
      sfx.peep();
    }
  };
  hen.onTap = brood;
  hen.act = () => hen.setFrame(up > 0 || under === 0 ? 0 : 3);
  return {
    state: () => ({ found, up: up > 0, under: +under.toFixed(1), chicks: chicks.map(c => [c.f.x, c.f.z]) }),
    step({ dt }) {
      up = Math.max(0, up - dt);
      const d = Math.hypot(girl.x - wx, girl.z - wz),
        close = d < 3.2;
      if (close) found = true;
      // (with her close by, the stalks before the nest bow down too, so all four are seen)
      field.showing = close ? hen : null;
      // not yet found: now and then a cluck from the corn, and the stalks over the nest shiver
      if (!found && !S.playing() && (call -= dt) <= 0) {
        call = 7 + Math.random() * 4;
        if (d < 9) {
          sfx.cluck();
          field.shake?.(at[0], at[1], 0.8);
        }
      }
      if (under >= 0) return stepBrood(dt);
      let home = true;
      for (const c of chicks) if (!go(c.f, ...c.home, 1.1, dt)) home = false;
      // at rest all three bob up one after the other now and then, peeping: here we are
      if (home && close && !S.playing() && (chirp -= dt) <= 0) {
        chirp = 5 + Math.random() * 3;
        chicks.forEach((c, i) => (c.f.hopV = 1.3 + i * 0.35));
        sfx.peep();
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
