// The cloud wood on the candy island (docs/islands/regenboog-party-plan.md, step 5): balloons grow on candyfloss trees.
//   a bud        a finger on it: it swells while held, a tap swells it a bit. Full and let go: it comes loose and floats into her
//                hand. Held too long: it bursts into confetti, and a new bud grows there
//   her bunch    up to nine. Lift against weight (lift.js): six and she hangs just off the ground, each one more is higher. A tap
//                on a balloon lets it go, dragged onto an animal it is tied on. A tap on her: all of them go. She never falls, she sinks
//   the edge     the balloons only lift in the wood: towards its edge she comes down by herself, and walks on with them
//   the lamb     on the highest cloud, with three balloons of its own. She has to be up there beside it, then it hops on; with
//                its balloons they go higher still, so some have to go before they are down. Down: its three balloons fly to the
//                party table (gear.lambDown). Long without getting there: the lamb lets a balloon drift down to her
import { THREE, paper, rng } from './kit.js';
import { E, U, P, S as SM, C, piece, ink, line } from './cut.js';
import { standCard } from './cardfield.js';
import { CLOUD } from './sweetcards.js';
import { ANIMALS2 } from './animals2.js';
import { come as sisterCome, run as sisterRun, home as sisterHome, mine as sisterMine } from './sister.js';
import { WEIGHT, MOST, hangs, rise, airUp } from './lift.js';

const COLS = ['#e8587f', '#4f9fd0', '#f0b429', '#48b29d', '#9470dd', '#ee7f3c'];
const star = (x, y, r) =>
  SM(
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5,
        q = i % 2 ? r * 0.55 : r;
      return [x + Math.cos(a) * q, y + Math.sin(a) * q];
    })
  );
/** a balloon, its knot at (50, 104) */
const balloonCard = (shape, col) => ({
  w: 100,
  h: 112,
  draw(g) {
    const knot = P([
      [43, 106],
      [57, 106],
      [50, 90]
    ]);
    if (shape === 'ster') piece(g, col, U(star(50, 50, 44), knot), 0.7);
    else if (shape === 'hart')
      piece(
        g,
        col,
        U(
          SM([
            [50, 28],
            [68, 12],
            [90, 26],
            [84, 56],
            [50, 94],
            [16, 56],
            [10, 26],
            [32, 12]
          ]),
          knot
        ),
        0.7
      );
    else if (shape === 'beer') {
      piece(g, col, U(E(24, 24, 15, 15), E(76, 24, 15, 15), E(50, 54, 37, 36), knot), 0.7);
      ink(g, '#4a2e36', U(E(37, 48, 4, 5), E(63, 48, 4, 5), E(50, 60, 6, 4)));
    } else piece(g, col, U(E(50, 50, 36, 42), knot), 0.7);
    ink(g, 'rgba(255,255,255,.6)', E(34, 34, 6, 11, 0.5));
  }
});
const flossTree = (col, light) => ({
  w: 340,
  h: 400,
  draw(g) {
    piece(g, '#dfb27a', C(170, 392, 170, 250, 24, 16), 0.5);
    piece(
      g,
      col,
      U(
        E(170, 110, 92, 78),
        E(86, 168, 72, 62),
        E(254, 168, 72, 62),
        E(124, 224, 78, 48),
        E(216, 224, 78, 48),
        E(170, 180, 90, 70)
      ),
      1
    );
    for (const [x, y, r] of [
      [170, 72, 40],
      [84, 150, 30],
      [252, 148, 32],
      [166, 168, 42],
      [112, 226, 26],
      [226, 226, 28]
    ])
      line(
        g,
        light,
        9,
        Array.from({ length: 9 }, (_, i) => {
          const a = Math.PI * (1.12 + (i / 8) * 0.76);
          return [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7 + 8];
        })
      );
  }
});
// where the buds hang on a tree, on its drawing
const BUDS = [
  [82, 204],
  [258, 204],
  [134, 264],
  [207, 264]
];
const SIZE = 1.1, // a full balloon's height
  BUD = 0.8,
  FULL = 0.92,
  BURST = 1.5; // (held on for so long after it is full)
// how a bunch fans out over a hand: the first nine, and three more for the lamb's
const FAN = [
  [0, 0.85],
  [-0.52, 0.8],
  [0.52, 0.8],
  [-0.28, 1.4],
  [0.3, 1.42],
  [-0.98, 1.05],
  [0.98, 1.05],
  [-0.8, 1.65],
  [0.84, 1.66]
];

/** mid: [x, z], rx, rz: the wood's ground; trees: [x, z, colour, light]; clouds: [x, y, z, size]; the last is the lamb's.
 *  table: where the party table's balloons stand (all in the set's measure) */
export function cloudWood(S, { mid, rx, rz, trees, clouds, lambAt, table }) {
  const { root, sfx, girl, gear } = S,
    R = rng(77),
    [mx, mz] = S.at(mid),
    world = new THREE.Group();
  world.userData.live = world.userData.walkIn = true;
  S.world(world);
  let time = 0;

  /* ---- the trees and the clouds ---- */
  const anchors = [];
  for (const [x, z, col, light] of trees) {
    const spec = flossTree(col, light),
      high = 4.9,
      u = high / spec.h,
      y = S.heightAt(...S.at([x, z])) ?? 0,
      m = standCard(spec, high, 1.6);
    m.position.set(x, y, z);
    m.userData.walkIn = true;
    root.add(m);
    S.solid({ x, z, r: 0.28 });
    const own = [];
    for (const [bx, by] of BUDS) {
      const [wx, wz] = S.at([x + (bx - spec.w / 2) * u, z + 0.14]),
        a = { x: wx, y: y + (spec.h - by) * u, z: wz, b: null, wait: 0 };
      anchors.push(a);
      own.push(a);
    }
    // (a tap on the tree: it shakes, and every bud on it swells a little)
    S.tap(
      m,
      () => {
        if (S.playing()) return;
        sfx.rustle();
        for (const a of own) if (a.b) a.b.want = Math.min(FULL - 0.02, a.b.want + 0.16);
      },
      'flossboom'
    );
  }
  const sky = clouds.map(([x, y, z, s], i) => {
    const m = standCard({ ...CLOUD, draw: g => CLOUD.draw(g, i % 2) }, s, 2);
    m.userData.walkIn = m.userData.live = true;
    m.position.set(x, y, z);
    root.add(m);
    return { m, x, y, z, s, dip: 0 };
  });

  // a bank of pale clouds that comes up behind the trees when she walks in, and sinks away when she goes: the wood is a quiet place
  // of its own, without the houses and the maypole behind it. It rises along when she goes up
  const bank = [
    [-5.6, 4.0, 0],
    [0.2, 4.6, -0.35],
    [6.0, 4.1, -0.1]
  ].map(([dx, high, dz], i) => {
    const m = standCard({ ...CLOUD, draw: g => CLOUD.draw(g, i % 2) }, high, 2);
    m.userData.walkIn = m.userData.live = true;
    m.castShadow = false;
    m.receiveShadow = false;
    // (lit a little from within: a pale sky behind the trees, not a brown wall)
    m.material.color.set(['#ffeaf3', '#f6ecff', '#ffeef1'][i]);
    m.material.emissive.set(['#ffd9ea', '#ead9ff', '#ffdfe6'][i]);
    m.material.emissiveIntensity = 0.3;
    m.material.emissiveMap = m.material.map;
    m.position.set(mid[0] + dx, -high, mid[1] - 4.35 + dz);
    m.visible = false;
    root.add(m);
    return m;
  });
  let banked = 0,
    sunk = 0;

  /* ---- the balloons: a fixed number, used again and again ---- */
  const hitGeo = new THREE.CircleGeometry(0.5, 12),
    hitMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide }),
    threadMat = new THREE.LineBasicMaterial({ color: '#8a7568' });
  const all = Array.from({ length: 28 }, (_, i) => {
    const shape = ['rond', 'rond', 'hart', 'rond', 'ster', 'rond', 'beer'][i % 7],
      m = standCard(balloonCard(shape, COLS[(i * 5) % 6]), SIZE, 2),
      hit = new THREE.Mesh(hitGeo, hitMat),
      thread = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([0, 0, 0].map(() => new THREE.Vector3())),
        threadMat
      ),
      body = new THREE.Group();
    hit.position.set(0, SIZE * 0.52, 0.05);
    thread.frustumCulled = false;
    body.add(m, hit);
    world.add(body, thread);
    const b = {
      i,
      col: COLS[(i * 5) % 6],
      body,
      hit,
      thread,
      st: 'none',
      size: 0,
      want: 0,
      x: 0,
      y: 0,
      z: 0,
      t: 0,
      held: 0,
      who: null,
      k: 0
    };
    body.visible = thread.visible = false;
    S.drag(body, {
      start: (x, y) => (S.playing() ? false : grab(b, x, y)),
      move: (x, y) => pull(b, x, y),
      end: () => drop(b),
      cancel: () => drop(b, true)
    });
    return b;
  });
  const pop = b => {
    sfx.pop?.();
    S.confetti(b.x, b.y + 0.4, b.z, [b.col, '#fbf5ea', '#f2c65c'], 16, undefined, 1.8);
    gone(b);
  };
  const gone = b => {
    const a = anchors.find(q => q.b === b);
    if (a) ((a.b = null), (a.wait = 2));
    b.st = 'none';
    b.who = null;
    b.body.visible = b.thread.visible = false;
  };
  const letGo = b => {
    b.st = 'free';
    b.who = null;
    b.t = 0;
    sfx.flutter();
  };
  const with_ = f => all.filter(b => b.st === 'tied' && b.who === f).sort((p, q) => p.k - q.k);
  const give = (b, f) => {
    const a = anchors.find(q => q.b === b);
    if (a) ((a.b = null), (a.wait = 2.5));
    // (her tenth: the first she had goes)
    const has = with_(f);
    if (f === girl && has.length >= MOST) letGo(has[0]);
    b.st = 'tied';
    b.who = f;
    b.k = Math.max(0, ...has.map(q => q.k)) + 1;
    if (f === girl) S.hands.take(me, () => with_(girl).forEach(letGo));
    sfx.hop();
  };
  const me = {};

  /* ---- a finger on one ---- */
  function grab(b, x, y) {
    // (the lamb's own three stay with it)
    if ((b.st !== 'bud' && b.st !== 'tied') || b.who === lamb) return false;
    b.finger = { x0: x, y0: y, x, y, t: 0 };
    if (b.st === 'bud') b.want = Math.min(1, b.want + 0.16);
    return true;
  }
  function pull(b, x, y) {
    if (b.finger) Object.assign(b.finger, { x, y });
  }
  function drop(b, off) {
    const q = b.finger;
    b.finger = null;
    if (!q || off) return;
    if (b.st === 'bud') {
      if (b.size >= FULL - 0.04) give(b, girl);
      return;
    }
    if (b.st !== 'tied') return;
    if (Math.hypot(q.x - q.x0, q.y - q.y0) < 16) return letGo(b);
    // (onto an animal: tied on)
    const near = riders
      .map(r => [r, S.onScreen(r.f.x, (r.f.y || 0) + (r.f.airUp || 0) + r.f.H * 0.5, r.f.z)])
      .filter(([r]) => r.f !== b.who && (r.f.g || r.f.mesh)?.visible !== false)
      .map(([r, p]) => [r, Math.hypot(p[0] - q.x, p[1] - q.y)])
      .sort((a, c) => a[1] - c[1])[0];
    if (near && near[1] < 60) give(b, near[0].f);
  }

  /* ---- who can hang from them ---- */
  const lamb = S.figure('wolkenlam', { ...ANIMALS2.spekschaap });
  lamb.critter = true;
  const nest = sky[sky.length - 1],
    [nx, nz] = S.at([nest.x, nest.z]),
    [lx, lz] = S.at(lambAt),
    TOP = nest.y + nest.s * 0.62;
  const riders = [{ f: girl, w: WEIGHT.girl, h: 0 }],
    her = riders[0];
  let lambIs = null, // up | with | home
    alone = 0,
    shy = 0;
  lamb.onTap = () => {
    sfx.bleat();
    lamb.hopV = 1.6;
    if (lambIs === 'up') nest.dip = 1;
  };
  // her sister: with three balloons in the girl's hand she comes running to the foot of the tree, to be given some. She goes home when
  // the girl has left the wood, or let all of them go, for a while
  const guest = { f: null, w: WEIGHT.zus, h: 0 },
    SPOT = [mx - 1.3, mz + 1.9];
  let bored = 0;
  const sister = (dt, inWood) => {
    const z = S.zus?.();
    if (!z) return;
    if (!sisterMine(S, me)) {
      if (guest.f) {
        with_(guest.f).forEach(letGo);
        airUp(guest.f, 'ballon', 0);
        riders.splice(riders.indexOf(guest), 1);
        guest.f = null;
        guest.h = 0;
      }
      if (inWood && !z.out && !S.playing() && !S.riding() && with_(girl).length >= 3 && sisterCome(S, me, SPOT)) {
        guest.f = z;
        bored = 0;
        riders.push(guest);
      }
      return;
    }
    if (S.playing()) return;
    const there = guest.h > 0.02 || sisterRun(z, ...SPOT, dt, 2.2);
    if (there) {
      z.view = 'front';
      z.poseName = 'up';
    }
    bored = inWood && (with_(girl).length || with_(z).length) ? 0 : bored + dt;
    if (bored > (inWood ? 9 : 2.5) && guest.h < 0.05) {
      with_(z).forEach(letGo);
      z.poseName = null;
      sisterHome(S, me, -1);
    } else if (!inWood && bored > 1) with_(z).forEach(letGo);
  };
  const place = () => {
    lambIs = gear.lambDown ? 'home' : 'up';
    for (const b of with_(lamb)) gone(b);
    airUp(lamb, 'ballon', 0);
    if (lambIs === 'up') {
      [lamb.x, lamb.z] = [nx, nz + 0.05];
      lamb.floatY = lamb.y = TOP;
      for (let i = 0; i < 3; i++) {
        const b = all.find(q => q.st === 'none');
        Object.assign(b, { st: 'tied', who: lamb, k: i, size: 1, want: 1, x: nx, y: TOP + 1, z: nz });
      }
    } else {
      [lamb.x, lamb.z] = [lx, lz];
      lamb.floatY = undefined;
    }
  };
  const k0 = f => Math.max(0, Math.min(1, (1 - Math.hypot((f.x - mx) / rx, (f.z - mz) / rz)) / 0.22));
  const lift = f => with_(f).filter(b => b.size > 0.8).length;
  // the three on their way to the party table, and there
  const [tx, tz] = S.at([table[0], table[2]]);

  const api = {
    /** more who can have balloons tied on: [figure, weight] */
    also(list) {
      for (const [f, w] of list) if (f) riders.push({ f, w, h: 0 });
    },
    state: () => ({
      n: with_(girl).length,
      up: +her.h.toFixed(2),
      lamb: lambIs,
      lambUp: +(lamb.floatY || 0).toFixed(2),
      buds: anchors.map(
        (a, i) => a.b && { i, size: +a.b.size.toFixed(2), at: S.onScreen(a.b.x, a.b.y + a.b.size * SIZE * 0.5, a.b.z) }
      ),
      bunch: with_(girl).map(b => S.onScreen(b.x, b.y + SIZE * 0.5, b.z)),
      riders: riders.map(r => [r.f.name, lift(r.f), +r.h.toFixed(2), r === guest]),
      where: riders.map(r => S.onScreen(r.f.x, (r.f.y || 0) + (r.f.airUp || 0) + r.f.H * 0.5, r.f.z))
    }),
    /** (for the test: `n` full balloons for whoever has this name) */
    tie(name, n = 1) {
      const r = riders.find(q => q.f.name === name) || (name === 'zus' && guest.f ? guest : null);
      for (let i = 0; r && i < n; i++) {
        const b = all.find(q => q.st === 'none');
        if (!b) return;
        Object.assign(b, { size: 1, want: 1, x: r.f.x, y: (r.f.y || 0) + 1.5, z: r.f.z });
        give(b, r.f);
      }
      return !!r;
    },
    /** (for the test: whoever has this name loses them all) */
    loose(name) {
      riders.filter(r => r.f.name === name).forEach(r => with_(r.f).forEach(letGo));
    },
    /** (for the test: a full balloon in her hand) */
    get() {
      const a = anchors.find(q => q.b);
      a.b.size = a.b.want = 1;
      give(a.b, girl);
    },
    step({ dt }) {
      time += dt;
      if (!lambIs || (lambIs === 'up' && gear.lambDown) || (lambIs === 'home' && !gear.lambDown)) place();
      // (a toy, a film or her unicorn's back: they all go)
      if ((S.playing() || S.riding()) && with_(girl).length) with_(girl).forEach(letGo);
      if (!with_(girl).length) S.hands.free(me);

      /* the buds */
      for (const a of anchors) {
        if (a.b) continue;
        if ((a.wait -= dt) > 0) continue;
        const free = all.filter(q => q.st === 'none');
        // (always three over for the lamb)
        if (free.length < 4) continue;
        // (each another colour than what already hangs in the tree)
        const hang = anchors.filter(q => q.b).map(q => q.b.col),
          other = free.filter(q => !hang.includes(q.col)),
          from = other.length ? other : free,
          b = from[Math.floor(R() * from.length)];
        a.b = b;
        Object.assign(b, { st: 'bud', size: 0.05, want: BUD, x: a.x, y: a.y, z: a.z, t: R() * 6, held: 0 });
      }

      /* how high everybody hangs */
      for (const r of riders) {
        const f = r.f,
          extra = r === her && lambIs === 'with',
          n = lift(f) + (extra ? lift(lamb) : 0);
        const was = r.h;
        let to = hangs(r.w + (extra ? WEIGHT.lam : 0), n, k0(f));
        // (the baby has once hung up there: she kicks and flaps and will not come down, for a good while)
        if (f === S.uni) {
          if (n >= r.w && was > 0.3) ((r.will = 5), (r.top = to));
          else if (r.will > 0) {
            r.will -= dt;
            to = Math.max(to, Math.min(r.top, was) * k0(f));
          }
          f.kicks = r.will > 0 && n < r.w;
          if (f.kicks) f.lean = Math.sin(time * 14) * 0.12;
          else if (r.kicked) f.lean = 0;
          r.kicked = f.kicks;
        }
        r.h = rise(was, to, dt);
        // (sinking onto one of the lower clouds she comes to rest on it, till she walks off)
        if (r === her)
          for (const c of sky.slice(0, -1)) {
            const [px, pz] = S.at([c.x, c.z]),
              top = c.y + c.s * 0.55 - (S.heightAt(f.x, f.z) || 0);
            if (Math.hypot(f.x - px, f.z - pz) > 1.0 || was < top - 0.12 || r.h >= top) continue;
            if (!c.rests) ((c.dip = 1), sfx.hop());
            c.rests = 0.3;
            r.h = top;
          }
        const bob = r.h > 0.02 ? Math.sin(time * 1.7 + r.w) * 0.05 * Math.min(1, r.h) : 0;
        if (r.h > 0 || f.airs?.ballon) airUp(f, 'ballon', r.h ? r.h + bob : 0);
      }
      girl.highUp = her.h;
      // (up in the air we see her face)
      if (her.h > 0.12 && !S.playing()) girl.view = 'front';
      if (with_(girl).length && !S.playing()) girl.poseName = 'hold';
      else if (her.had) girl.poseName = girl.poseName === 'hold' ? null : girl.poseName;
      her.had = with_(girl).length > 0;

      /* the lamb */
      const inWood = S.where() === 'regenboog' && Math.hypot((girl.x - mx) / rx, (girl.z - mz) / rz) < 1.05;
      sister(dt, inWood);
      banked += Math.sign((inWood ? 1 : 0) - banked) * Math.min(dt / 1.6, Math.abs((inWood ? 1 : 0) - banked));
      bank.forEach((m, i) => {
        const e = banked * banked * (3 - 2 * banked);
        m.visible = banked > 0.01;
        m.position.y = -4.6 + e * 5.4 + her.h * 0.12 + Math.sin(time * 0.4 + i * 2) * 0.05;
      });
      // (up on the terrace behind the wood the lamb would hang before the steps and before her: its cloud goes down out of the way,
      // and comes up again as she comes down)
      const down = S.where() === 'regenboog' && girl.z < mz - 4.3 && lambIs !== 'with' ? 1 : 0;
      sunk += Math.sign(down - sunk) * Math.min(dt / 1.4, Math.abs(down - sunk));
      for (const c of sky) {
        c.rests = Math.max(0, (c.rests || 0) - dt);
        c.dip = Math.max(0, c.dip - dt * 1.4);
        c.m.position.y =
          c.y + Math.sin(time * 0.7 + c.x) * 0.06 - Math.sin(c.dip * Math.PI) * 0.14 - 8 * sunk * sunk * (3 - 2 * sunk);
      }
      if (lambIs === 'up') {
        lamb.x = nx;
        lamb.z = nz + 0.05;
        lamb.floatY = lamb.y = TOP + nest.m.position.y - nest.y;
        lamb.face = girl.x < nx ? -1 : 1;
        if (
          Math.abs(her.h - TOP + (S.heightAt(girl.x, girl.z) || 0)) < 0.6 &&
          Math.hypot(girl.x - nx, girl.z - nz) < 1.5
        ) {
          lambIs = 'with';
          shy = 0;
          her.from = [lamb.x, lamb.y, lamb.z];
          sfx.bleat();
          nest.dip = 1;
        }
        // (she has been hanging about for long and gets no higher)
        const n = with_(girl).length;
        alone = n >= 4 && n < MOST ? alone + dt : 0;
        if (alone > 25) {
          alone = 0;
          const b = all.find(q => q.st === 'none');
          sfx.bleat();
          if (b) {
            Object.assign(b, { size: 1, want: 1, x: nx, y: TOP + 1, z: nz });
            give(b, girl);
          }
        }
      } else if (lambIs === 'with') {
        shy = Math.min(1, shy + dt / 0.6);
        const to = [girl.x - girl.face * 0.85, (girl.y || 0) + (girl.airUp || 0) - 0.15, girl.z + 0.06],
          p = i => her.from[i] + (to[i] - her.from[i]) * shy;
        lamb.x = p(0);
        lamb.z = p(2);
        lamb.floatY = lamb.y = p(1) + Math.sin(shy * Math.PI) * 0.4;
        lamb.face = girl.face;
        lamb.with = girl;
        if (shy === 1 && her.h < 0.06) {
          lambIs = 'home';
          lamb.with = null;
          lamb.floatY = undefined;
          lamb.hopV = 2.4;
          sfx.bleat();
          sfx.chime();
          gear.lambDown = true;
          S.shared.balloonsComing = 3;
          with_(lamb).forEach((b, i) => {
            b.st = 'table';
            b.who = null;
            b.t = -i * 0.35;
            b.from = [b.x, b.y, b.z];
          });
          S.save();
        }
      } else {
        // (off to its own spot, and grazing there)
        const dx = lx - lamb.x,
          dz = lz - lamb.z,
          d = Math.hypot(dx, dz);
        lamb.walking = d > 0.1 && S.move(lamb, (dx / d) * Math.min(d, 0.7 * dt), (dz / d) * Math.min(d, 0.7 * dt));
        if (lamb.walking && Math.abs(dx) > 0.05) lamb.face = Math.sign(dx);
      }

      /* every balloon where it belongs */
      for (const b of all) {
        if (b.st === 'none') continue;
        b.t += dt;
        let line = null;
        if (b.st === 'bud') {
          if (b.finger) {
            b.finger.t += dt;
            // (a short push only counts as a tap)
            if (b.finger.t > 0.18) b.want = Math.min(1, b.want + dt * 0.62);
            b.held = b.size > FULL ? b.held + dt : 0;
          }
          b.size += (b.want - b.size) * (1 - Math.exp(-7 * dt));
          if (b.held > BURST) {
            pop(b);
            continue;
          }
          const a = anchors.find(q => q.b === b),
            shake = b.held > 0.5 ? Math.sin(time * 50) * 0.02 * b.held : 0;
          b.x = a.x + shake;
          b.y = a.y - b.size * 0.12;
          b.z = a.z;
          b.lean = Math.sin(b.t * 1.3) * 0.08;
        } else if (b.st === 'tied') {
          const f = b.who,
            n = with_(f),
            i = n.indexOf(b),
            h =
              f === girl
                ? S.hand()
                : { x: f.x, y: (f.y || 0) + (f.floatY === undefined ? f.airUp || 0 : 0) + f.H * 0.75, z: f.z },
            [fx, fy] = FAN[i % 9].map(v => v * 1.2),
            low = f === girl ? 0.25 : 0;
          b.size += (1 - b.size) * (1 - Math.exp(-7 * dt));
          let to = [h.x + fx, h.y + fy + low + Math.sin(time * 1.9 + b.i) * 0.03, h.z - 0.1 - i * 0.012];
          if (b.finger && Math.hypot(b.finger.x - b.finger.x0, b.finger.y - b.finger.y0) > 16) {
            // (under the finger: as far as its thread lets it)
            const p = S.onScreen(b.x, b.y + 0.4, b.z),
              q = S.onScreen(b.x + 1, b.y + 0.4, b.z),
              u = 1 / Math.max(8, Math.hypot(q[0] - p[0], q[1] - p[1]));
            to = [b.x + (b.finger.x - p[0]) * u, b.y - (b.finger.y - p[1]) * u, h.z + 0.3];
          }
          const e = 1 - Math.exp(-(b.finger ? 16 : 6) * dt);
          b.x += (to[0] - b.x) * e;
          b.y += (to[1] - b.y) * e;
          b.z += (to[2] - b.z) * e;
          b.lean = (h.x - b.x) * 0.3;
          line = h;
        } else if (b.st === 'free') {
          b.y += dt * Math.min(2.4, 0.6 + b.t * 1.2);
          b.x += Math.sin(b.t * 2 + b.i) * dt * 0.3;
          b.lean = Math.sin(b.t * 2.4) * 0.15;
          if (b.t > 6) {
            gone(b);
            continue;
          }
        } else if (b.st === 'table') {
          const k = Math.max(0, Math.min(1, b.t / 3.4)),
            e = k * k * (3 - 2 * k);
          b.x = b.from[0] + (tx - b.from[0]) * e;
          b.z = b.from[2] + (tz - b.from[2]) * e;
          b.y = b.from[1] + (table[1] - b.from[1]) * e + Math.sin(k * Math.PI) * 1.4;
          if (k === 1) {
            gone(b);
            S.shared.balloonsComing--;
            sfx.squeak();
            continue;
          }
        }
        b.body.visible = true;
        b.body.position.set(b.x, b.y, b.z);
        b.body.scale.setScalar(Math.max(0.01, b.size));
        // (its middle for the finger stays big enough while it is a bud)
        b.hit.scale.setScalar(Math.max(1, 0.75 / Math.max(0.2, b.size)));
        b.body.rotation.z = b.lean || 0;
        b.thread.visible = !!line;
        if (line) {
          const p = b.thread.geometry.attributes.position;
          p.setXYZ(0, line.x, line.y, line.z);
          p.setXYZ(1, (line.x + b.x) / 2 + (line.x - b.x) * 0.2, (line.y + b.y) / 2, (line.z + b.z) / 2);
          p.setXYZ(2, b.x, b.y + 0.05, b.z);
          p.needsUpdate = true;
        }
      }
    }
  };
  return api;
}
