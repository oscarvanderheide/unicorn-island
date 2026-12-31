// The tumble bar on the farm's play lawn: three wooden posts and two iron bars between them, a low one for the smaller
// sister and a high one for the taller. Whoever she is, she takes her own, and her sister comes running to the other.
//   on           a tap on it: she jumps up, pulls herself onto the bar and rolls round it once
//   a tap        (anywhere on the picture) her next trick, two in turn: a roll round the bar; the bat: she sits up on the bar, lets herself fall back and hangs by her knees, swinging
//   tap, tap     while she rolls: round again, and faster with every tap; at full speed the next trick follows by itself.
//                Hanging by her knees every tap swings her higher. A finger (or a key) kept down does the same, left or right of
//                her is which way she rolls
//   off          the button (rideoff.js), or left alone for long: hanging she lets go at the end of the swing and lands on her feet,
//                arms in the air. From high up with a somersault on the way. (The down key: she hops off)
//   her sister   does what she does, half a beat later, on her own bar. They face each other
// A card only turns in its own plane, so the bars run away into the picture, on a slant: seen from the side the girls really go
// round them. Every pose knows where the bar is on it (`rek...` in kids.js), and `hang` puts that point on the bar.
import { THREE, paper, clamp, LATER } from './kit.js';
import { kidPoints, rolMid } from './kids.js';
import { phase, middleOf } from './somersault.js';
import { come, mine, run, home } from './sister.js';

const TAU = Math.PI * 2,
  // (a bar, from the middle of one post to the next. The most room they take is hanging by the knees with their arms out: 0.78
  //  the smaller, 0.86 the taller. With a hand's breadth of 0.18 on either side and the posts themselves)
  LONG = 1.35,
  SLANT = 0.62,
  HIGH = { anna: 1.0, fenna: 1.35 }, // (how high each one's bar is: hanging by her knees her head stays off the grass)
  TRICKS = ['rol', 'zit'],
  smooth = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k)),
  mix = (a, b, k) => a + (b - a) * k;

export function tumbleBar(S, x, y, z) {
  const { girl, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const [wx, wz] = S.at([x, z]),
    ux = Math.cos(SLANT),
    uz = -Math.sin(SLANT),
    /** whose bar: the low one in front on the left, the high one behind it on the right */
    BAR = {
      anna: { x: wx - (ux * LONG) / 2, z: wz - (uz * LONG) / 2, h: HIGH.anna, face: 1 },
      fenna: { x: wx + (ux * LONG) / 2, z: wz + (uz * LONG) / 2, h: HIGH.fenna, face: -1 }
    };
  const mesh = (geo, col, px, py, pz) => {
    const m = new THREE.Mesh(geo, paper(col));
    m.position.set(px, py, pz);
    m.rotation.y = SLANT;
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  };
  [
    [-1, HIGH.anna, '#e98f8f'],
    [0, HIGH.fenna, '#f2c65c'],
    [1, HIGH.fenna, '#9ed9cf']
  ].forEach(([k, h, col]) => {
    mesh(new THREE.BoxGeometry(0.13, h + 0.5, 0.13), '#a97a4e', k * LONG * ux, (h - 0.3) / 2, k * LONG * uz);
    mesh(new THREE.BoxGeometry(0.17, 0.07, 0.17), col, k * LONG * ux, h + 0.135, k * LONG * uz);
  });
  for (const [k, h] of [
    [-0.5, HIGH.anna],
    [0.5, HIGH.fenna]
  ]) {
    const m = mesh(new THREE.CylinderGeometry(0.026, 0.026, LONG, 6), '#8f98ad', k * LONG * ux, h, k * LONG * uz);
    m.rotation.set(0, SLANT, Math.PI / 2, 'YXZ');
  }
  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(2 * LONG + 0.2, HIGH.fenna + 0.2, 0.5),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = (HIGH.fenna + 0.2) / 2;
  hit.rotation.y = SLANT;
  g.add(hit);

  /* ---------------- one girl on her bar ---------------- */
  const ground = (px, pz) => S.heightAt(px, pz) ?? y;
  function gymnast(lead) {
    const me = {
      f: null,
      mode: null,
      t: 0,
      lean: 0, // (how far she is turned, forwards)
      v: 0,
      turns: 0,
      done: {},
      amp: 0,
      go: false
    };
    let bar, // hers
      pose = null,
      body = null, // (the middle of her body in the last frame: a new pose starts from there)
      slip = [0, 0], // (and slides to its place on the bar)
      dir = 1,
      spin = 0,
      more = false, // (tapped as she rolls: once more round)
      from,
      to,
      leap;
    const start = mode => {
        me.mode = mode;
        me.t = 0;
      },
      size = f => f.H / f.h,
      /** the middle of her body on her card */
      middle = f => [100, f.h - 72];
    /** her card with its point `p` at (px, py), turned about that point by `lean` */
    const put = (name, p, px, py, pz, lean, ease = false) => {
      const f = me.f,
        u = size(f),
        c = middle(f),
        dx = (c[0] - p[0]) * u * f.face,
        dy = (p[1] - c[1]) * u,
        a = -lean * f.face,
        at = [px + dx * Math.cos(a) - dy * Math.sin(a), py + dx * Math.sin(a) + dy * Math.cos(a)];
      if (ease && name !== pose && body) slip = [body[0] - at[0], body[1] - at[1]];
      if (!ease) slip = [0, 0];
      f.view = 'side';
      f.poseName = name;
      f.sink = (f.h - p[1]) * u;
      f.pose.position.x = -f.face * (p[0] / f.w - 0.5) * f.W;
      f.pose.position.y = -f.sink;
      f.x = px + slip[0];
      f.z = pz;
      f.floatY = f.y = y - 0.3;
      f.lift = py + slip[1] - f.y;
      f.lean = a;
      f.walking = false;
      if (name !== pose) f.drawNow();
      pose = name;
      body = [at[0] + slip[0], at[1] + slip[1]];
    };
    const grip = name => kidPoints(me.f.kid, 'side', name).bar,
      /** holding on: the bar's place in her pose on the bar */
      hang = name => put(name, grip(name), bar.x, y + bar.h, bar.z, me.lean, true),
      /** in the air or on the ground, by the middle of her body */
      loose = (name, px, py, lean = 0) => put(name, middle(me.f), px, py, bar.z, lean);
    /** turning in the air, about the middle of the ball she curls into */
    const fly = (name, px, py, lean) => put(name, rolMid(me.f.kid), px, py, bar.z, lean);
    const stand = () => 72 * size(me.f) - 0.02; // (that middle above the grass, when she stands)
    me.free = () => {
      const f = me.f;
      if (f) {
        f.sink = 0;
        f.pose.position.x = 0;
        f.lean = f.lift = 0;
        f.floatY = undefined;
        f.poseName = null;
        f.drawNow();
      }
      me.mode = me.f = pose = body = null;
      me.go = false;
    };
    me.on = f => {
      me.f = f;
      bar = BAR[f.kid];
      f.face = bar.face;
      me.lean = me.v = spin = 0;
      me.go = me.out = false;
      pose = body = null;
      from = [f.x, f.z];
      start('spring');
    };
    /** a trick, from sitting up on the bar */
    me.trick = (what, d = 1) => {
      if (me.mode !== 'rust') return false;
      dir = d;
      spin = me.lean = 0;
      more = me.full = false;
      start(what);
      me.done[what] = (me.done[what] || 0) + 1;
      if (what === 'rol') sfx.whoosh();
      if (what === 'zit') sfx.hop();
      return true;
    };
    /** a tap in the middle of a trick: faster round, or higher. False when it is no use to this one */
    me.boost = () => {
      if (me.mode === 'rol') {
        spin = Math.min(7, spin + 1.4);
        more = true;
        me.full = spin > 5.5;
      } else if (me.mode === 'vleermuis') {
        if (me.amp < 1.45) me.v += Math.sign(me.v || 1) * 1.3;
        me.tapped = me.t;
      } else return false;
      return true;
    };
    me.fast = () => me.mode === 'rol' && spin > 1;
    me.down = () => {
      if (me.mode === 'rust') start('af');
      // (hanging by her knees she lets go at the end of the swing; from another trick she first comes round)
      else if (me.mode === 'vleermuis') {
        me.go = true;
        me.tapped = -9;
      } else me.out = true;
    };
    /** `push`: -1, 0 or 1, forwards or backwards as she faces; `follow`: the swing to keep up with (her sister's) */
    me.step = (dt, push = 0, follow = 0) => {
      if (!me.mode) return;
      me.t += dt;
      slip = slip.map(v => v * Math.exp(-dt * 11));
      const t = me.t,
        mode = me.mode;
      if (mode === 'spring') {
        // a jump, her arms up, until her hands have the bar
        const p = grip('rekT0'),
          u = size(me.f),
          c = middle(me.f),
          ex = bar.x + (c[0] - p[0]) * u * bar.face,
          ey = y + bar.h + (p[1] - c[1]) * u,
          k = clamp((t - 0.12) / 0.34, 0, 1);
        me.f.face = bar.face;
        loose('up', mix(from[0], ex, k), mix(ground(...from) + stand(), ey, 1 - (1 - k) ** 2) - (t < 0.12 ? 0.05 : 0));
        me.f.z = mix(from[1], bar.z, k);
        if (k >= 1) {
          start('op');
          sfx.click();
        }
      } else if (mode === 'op') {
        // hanging a moment, then up in three pulls
        const n = t < 0.22 ? 0 : t < 0.34 ? 1 : t < 0.46 ? 2 : 3;
        me.lean = -0.16 * Math.sin(Math.min(1, t / 0.3) * Math.PI);
        hang('rekT' + n);
        if (t > 0.6) {
          me.lean = 0;
          start('rust');
          lead?.ready(me);
        }
      } else if (mode === 'rust') {
        if (me.out) return start('af');
        // up on the bar, her legs swinging
        const s = Math.sin(t * 3.2);
        me.lean = 0.05 * s;
        hang('rekS' + (s > 0.4 ? 2 : s < -0.4 ? 0 : 1));
      } else if (mode === 'rol') {
        // round the bar: slowly over the top, fast underneath
        if (push === dir) spin = Math.min(7, spin + dt * 3.2);
        else spin *= Math.exp(-dt * 0.45);
        const a = Math.abs(me.lean),
          under = (1 - Math.cos(a)) / 2;
        me.lean += dir * dt * (1.9 + spin + 4.2 * under);
        // (folded up as her head goes down, stretched again as it comes up. Fast, she stays folded)
        const open = dir > 0 ? Math.min(a / 1.7, (TAU - a) / 1.5) : Math.min(a / 0.9, (TAU - a) / 1.9),
          fold = Math.round(6 * smooth(Math.max(open, spin > 3 && (push || more) ? 0.6 : 0)));
        hang(fold ? 'rekF' + fold : 'rekS1');
        if (a >= TAU) {
          me.turns++;
          me.lean -= dir * TAU;
          if (!me.out && (push === dir || (more && !me.full))) {
            more = false;
            sfx.whoosh();
          } else {
            me.lean = spin = 0;
            start('rust');
            if (me.full && !me.out) lead?.ready(me);
          }
        }
      } else if (mode === 'zit') {
        // up to sit on the bar, a look round, and back she goes
        if (t < 0.75) {
          me.lean = -0.12 * smooth(t / 0.3);
          hang('rekZ');
        } else {
          me.lean = -0.12 - 1.25 * ((t - 0.75) / 0.42) ** 2;
          hang('rekZ');
          if (me.lean < -1.3) {
            me.v = -3.4;
            me.tapped = -9;
            start('vleermuis');
            me.go = me.out;
            sfx.whoosh();
            lead?.ready(me);
          }
        }
      } else if (mode === 'vleermuis') {
        // the bat: a real pendulum, hanging by her knees. `a` is how far she is from hanging straight down, her tummy ahead
        let a = me.lean + Math.PI;
        const e = Math.sqrt(a * a + (me.v / 3.5) ** 2),
          help = me.go || e < follow - 0.08;
        me.amp = e;
        me.v += -12.2 * Math.sin(a) * dt;
        me.v *= Math.exp(-dt * (e > 1.5 || (!push && !help && e > 0.6) ? 0.9 : 0.12));
        if (push && e < 1.6) me.v += Math.sign(me.v || 1) * 3.6 * dt; // (kept down: along with the swing)
        if (help && e < 1.15) me.v += Math.sign(me.v || 1) * 4 * dt;
        a += me.v * dt;
        me.lean = a - Math.PI;
        hang('rekK' + (me.v > 1.2 ? 0 : me.v < -1.2 ? 2 : 1));
        if (me.go && !push && (t - me.tapped > 0.75 || e > 1.4) && e > 1 && a > 0.75 && me.v < 1.6 && me.v > -0.4) {
          // she lets go
          const big = e > 1.3;
          leap = { big, T: big ? 0.95 : 0.7, h: big ? 0.85 : 0.35, lean: me.lean, to: big ? TAU : 0 };
          // (the middle she turns about in the air, a little nearer her head)
          const up = middleOf(me.f) - 72 * size(me.f),
            a = -me.lean * me.f.face;
          from = [body[0] - up * Math.sin(a), body[1] + up * Math.cos(a)];
          to = [bar.x - bar.face * (big ? 1.45 : 1.25), 0];
          to[1] = ground(to[0], bar.z) + stand();
          me.go = false;
          start('vlieg');
          sfx.whoosh();
        }
      } else if (mode === 'vlieg') {
        const k = Math.min(1, t / leap.T),
          { pose: curl, turn } = phase(0.1 + 0.9 * k),
          land = to[1] - stand() + middleOf(me.f);
        me.lean = mix(leap.lean, leap.to, (turn - phase(0.1).turn) / (1 - phase(0.1).turn));
        fly(
          k < 0.08 ? 'rekK1' : curl,
          mix(from[0], to[0], k),
          mix(from[1], land, k * k * 0.5 + k * 0.5) + 4 * leap.h * k * (1 - k),
          me.lean
        );
        if (k >= 1) {
          start('hoera');
          sfx.thud();
          sfx.giggle();
          me.done.sprong = (me.done.sprong || 0) + 1;
          S.confetti(
            me.f.x,
            y + 0.3,
            bar.z,
            ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'],
            leap.big ? 16 : 8,
            S.starGeo,
            leap.big ? 2.4 : 1.7
          );
        }
      } else if (mode === 'hoera') {
        // ta-da: a dip in the knees as she lands, and her arms up
        me.f.view = 'front';
        const dip = t < 0.14 ? 0.05 * Math.sin((t / 0.14) * Math.PI) : 0,
          f = me.f;
        f.sink = 0;
        f.pose.position.x = 0;
        f.x = to[0];
        f.z = bar.z;
        f.floatY = f.y = to[1] - stand();
        f.lift = Math.max(0.001, 0.12 * Math.max(0, Math.sin(clamp((t - 0.14) / 0.3, 0, 1) * Math.PI)) - dip);
        f.lean = 0;
        f.poseName = 'up';
        if (pose !== 'hoera') f.drawNow();
        pose = 'hoera';
        if (t > 0.95) me.mode = 'klaar';
      } else if (mode === 'af') {
        // hop off, forwards, between the posts
        const p = grip('rekS1'),
          u = size(me.f),
          c = middle(me.f),
          k = Math.min(1, t / 0.42),
          sx = bar.x + (c[0] - p[0]) * u * bar.face,
          sy = y + bar.h + (p[1] - c[1]) * u;
        to = [bar.x + 0.5, ground(bar.x + 0.5, bar.z) + stand()]; // (not behind the near post)
        loose('up', mix(sx, to[0], k), mix(sy, to[1], k * k) + 0.5 * k * (1 - k));
        if (k >= 1) {
          sfx.thud();
          me.mode = 'klaar';
        }
      }
    };
    return me;
  }
  const POSES = [
    ...[0, 1, 2, 3].map(n => 'rekT' + n),
    ...[0, 1, 2].map(n => 'rekS' + n),
    ...[1, 2, 3, 4, 5, 6].map(n => 'rekF' + n),
    'rekZ',
    ...[0, 1, 2].map(n => 'rekK' + n),
    'up',
    'rol1',
    'rol2',
    'rol3'
  ];

  /* ---------------- she, and her sister half a beat behind ---------------- */
  let next = 0,
    clock = 0,
    held = 0,
    asked = false, // (a tap that waits until this trick is over)
    laughed = false,
    watching = 0,
    tapped = false, // (a finger came down)
    finger = false; // (and is what pushes now)
  const orders = [], // (what she did, for her sister to do after her)
    // (the stage calls `stepSister` just before it draws her. From the bars' own step it came too late: once the girl was off the
    //  bar the stage had put her sister upright on the grass again, and she was drawn so, halfway through her jump)
    sis = { mode: null, leave: false, stepSister: dt => stepSis(Math.min(dt, 0.05)) };
  const she = gymnast({
    ready: me => {
      if (me.mode === 'rust') perform(TRICKS[next++ % 2]);
    }
  });
  const her = gymnast({
    ready: me => {
      // (she comes later: hanging by her knees already? Then she does that too)
      if (me.mode === 'rust' && she.mode === 'vleermuis') orders.push({ at: clock, what: 'zit', dir: 1 });
    }
  });
  const perform = (what, dir = 1) => {
    if (!she.trick(what, dir)) return;
    orders.push({ at: clock + 0.5, what, dir });
  };
  const toy = {
    look: [wx, wz],
    rate: 1.4,
    herself: 0,
    get off() {
      return she.mode && !['spring', 'op', 'af', 'vlieg', 'hoera', 'klaar'].includes(she.mode) ? she.down : null;
    },
    tip: {},
    // (a finger, wherever it comes down, is a tap for the trick; kept down it pushes too)
    touch() {
      tapped = finger = true;
    },
    shot: { span: 8.4, tall: 6.2, rise: 0.24, riseTall: 0.36, ly: 0.75, dof: 0.6, range: 2.6, fx: 1, fz: 1, lag: 1 },
    at: () => [wx, wz],
    step(dt, inp) {
      dt = Math.min(dt, 0.05);
      // (her unicorn flutters to the open grass before the high bar and watches from there, not in the way under a bar)
      const uni = S.uni;
      if (!uni.away && !uni.busy) {
        if (!watching) S.leap(wx + 1.3, wz + 1.15);
        watching += dt;
        if (watching > 1.4) {
          uni.busy = true;
          uni.walking = false;
          uni.view = 'side';
          uni.face = -1;
        }
      }
      const face = BAR[girl.kid].face,
        push = (inp.x || 0) * face,
        fresh = !!(inp.x || inp.y) && !held;
      held = inp.x || inp.y ? held + dt : 0;
      if (!held && !tapped) finger = false;
      if (fresh && !finger && inp.y > 0 && !inp.x) she.down();
      else if (tapped || inp.act || (fresh && !finger)) {
        if (!she.boost()) asked = true;
      }
      tapped = false;
      if (she.mode === 'rust') {
        if (asked) {
          asked = false;
          perform(TRICKS[next++ % 2], push < 0 ? -1 : 1);
        } else if (held > 0.25 && inp.x) perform('rol', push);
      }
      // (left alone for a long while she lets go by herself)
      if (she.mode === 'vleermuis' && she.t - Math.max(0, she.tapped) > 9) she.down();
      she.step(dt, held > 0.25 ? push : 0);
      if (she.mode === 'vleermuis' && her.mode === 'vleermuis' && !laughed && her.t > 0.8) {
        laughed = true;
        sfx.giggle();
      }
      if (she.mode === 'klaar') {
        const f = she.f,
          at = [f.x, f.z];
        she.free();
        S.stopPlay();
        [girl.x, girl.z] = at;
        sis.leave = true;
      }
    }
  };
  const begin = () => {
    if (S.playing() || she.mode) return;
    const b = BAR[girl.kid];
    // (the drawings of the tricks are made while she walks there, a few per frame)
    for (const p of POSES) LATER.push(() => girl.prime(0, p), () => S.zus().prime(0, p));
    S.walkThen(
      b.x + 0.15,
      b.z + 0.3,
      () => {
        if (S.playing() || she.mode) return;
        next = 0;
        held = 0;
        asked = laughed = tapped = finger = false;
        orders.length = watching = 0;
        she.on(girl);
        S.play(toy);
        sfx.hop();
        sisCome();
      },
      0.9
    );
  };
  const sisCome = () => {
    sis.leave = false;
    if (mine(S, sis) && sis.mode) return;
    if (!come(S, sis, [wx - 4.8, wz - 0.6])) return;
    sis.mode = 'komt';
  };
  const stepSis = dt => {
    if (!sis.mode) return;
    const zs = S.zus();
    if (!mine(S, sis)) {
      if (her.mode) her.free();
      sis.mode = null;
      return;
    }
    const b = BAR[zs.kid];
    if (sis.mode === 'komt') {
      if (sis.leave) {
        home(S, sis, 1);
        sis.mode = null;
        return;
      }
      if (run(zs, b.x + 0.15, b.z + 0.3, dt)) {
        sis.mode = 'rek';
        her.on(zs);
      }
      return;
    }
    while (orders.length && clock - orders[0].at > 2.5) orders.shift();
    if (her.mode === 'rust') {
      if (sis.leave) her.down();
      else if (orders.length && clock >= orders[0].at) {
        const o = orders.shift();
        her.trick(o.what, o.dir);
      }
    }
    if (her.mode === 'vleermuis' && (sis.leave || she.mode === 'hoera' || (she.mode && !['vleermuis', 'vlieg', 'zit'].includes(she.mode))))
      her.go = true;
    // (rolling on and on she does so too)
    her.step(dt, her.mode === 'rol' && she.fast() ? Math.sign(her.lean) : 0, she.mode === 'vleermuis' ? Math.min(1.3, she.amp) : 0);
    if (her.mode === 'klaar') {
      const at = [zs.x, zs.z];
      her.free();
      [zs.x, zs.z] = at;
      if (sis.leave) {
        home(S, sis, 1);
        sis.mode = null;
      } else sis.mode = 'komt'; // (the girl is still at it: up again)
    }
  };
  S.tap(hit, begin, 'duikelrek');
  return {
    toy,
    state: () => ({
      mode: she.mode,
      t: +she.t.toFixed(2),
      lean: +she.lean.toFixed(2),
      pose: girl.poseName,
      turns: she.turns,
      fast: she.fast(),
      amp: +she.amp.toFixed(2),
      done: she.done,
      at: [wx, wz],
      sister: { here: mine(S, sis), mode: her.mode || sis.mode, lean: +her.lean.toFixed(2), done: her.done }
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      clock += dt;
      // (stopped from outside: she is back on her feet)
      if (she.mode && S.playing() !== toy) {
        she.free();
        sis.leave = true;
      }
      if (sis.mode && !mine(S, sis)) stepSis(0);
    }
  };
}
