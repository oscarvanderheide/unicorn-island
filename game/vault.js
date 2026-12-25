// The vault on the farm's play lawn: a springboard, a wooden box with a cushion on it, and behind it a big heap of straw.
//   on           a tap on any of it: she walks to the start and runs
//   a tap        (anywhere on the picture) faster. How fast she is at the board says what comes of it:
//     slow       she lands on her tummy on the box, her legs kicking, sits up, and slides off into the straw
//     faster     over it with her legs wide, her hands on the cushion, feet first into the straw
//     fastest    high over it, head over heels, and head first into the straw: only her legs stick out
//   in the straw a tap: she kicks and the straw flies. Another one once she is out: she runs back and goes again
//   off          left alone she stays on her feet beside it, and is free
//   her sister   waits behind her and goes after her, just as fast
// She runs along the picture, so all of it is seen from the side. The front card of the heap stands before her, the other behind.
import { THREE, paper, clamp, LATER } from './kit.js';
import { C, S as Sh, piece, line } from './cut.js';
import { come, mine, run, home } from './sister.js';
import { phase as somer, middleOf } from './somersault.js';

const TAU = Math.PI * 2,
  // along the lane, from the box's middle
  START = -5.0,
  BOARD = -1.0,
  HEAP = 2.55,
  AISLE = 1.0, // (how far before the lane she walks back)
  TOP = 0.86,
  SLOW = 2.5,
  FAST = 4.0,
  STRAW = ['#e3c461', '#d6b24f', '#f0dc94', '#c9a44e'],
  smooth = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k)),
  mix = (a, b, k) => a + (b - a) * k;

/** a heap of straw, cut from a few sheets, stalks sticking out all round. `n`: which of the two */
const heap = (n, size) => ({
  w: 300,
  h: 110,
  frames: 1,
  size,
  thing: true,
  still: true,
  draw(g) {
    const stalk = (x, y, a, l, col) => piece(g, col, C(x, y, x + Math.cos(a) * l, y - Math.sin(a) * l, 2.6), 0.4);
    // (no two alike, or it looks like a comb: a tuft of long ones here and there, short ones between)
    for (let i = 0; i < 30; i++) {
      const q = ((i * 37 + n * 13) % 29) / 28,
        a = 0.12 + q * (Math.PI - 0.24),
        l = 12 + ((i * 11 + n * 5) % 7) * 4;
      stalk(150 + Math.cos(a) * 118, 98 - Math.sin(a) * 60, a + (((i * 17 + n * 7) % 11) - 5) * 0.13, l, STRAW[(i * 3 + n) % 4]);
    }
    piece(
      g,
      n ? '#D6B24F' : '#E3C461',
      Sh([
        [14, 100],
        [34, 70],
        [78, 44 - n * 6],
        [124, 26 + n * 4],
        [176, 28 - n * 6],
        [226, 46],
        [268, 72],
        [288, 100],
        [150, 104]
      ])
    );
    piece(
      g,
      n ? '#E3C461' : '#EBD27C',
      Sh([
        [44, 101],
        [70, 74],
        [128, 54],
        [190, 58],
        [240, 80],
        [258, 101]
      ]),
      0.5
    );
    for (let i = 0; i < 16; i++) {
      const x = 46 + ((i * 61 + n * 23) % 206),
        y = 62 + ((i * 37 + n * 11) % 34),
        a = ((i * 5) % 7) * 0.2 - 0.6;
      line(g, i % 2 ? '#B8923E' : '#F4E4A4', 2.4, [
        [x, y],
        [x + Math.cos(a) * 22, y + Math.sin(a) * 9]
      ]);
    }
  }
});

export function vault(S, x, y, z) {
  const { girl, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const [wx, wz] = S.at([x, z]);
  const block = (w, h, d, col, px, py, rz = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(col));
    m.position.set(px, py, 0);
    m.rotation.z = rz;
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  };
  // the box: three wooden frames, each a little narrower than the one under it, and the cushion
  [
    [0.86, 1.0, '#a97a4e'],
    [0.78, 0.92, '#c79a66'],
    [0.7, 0.84, '#a97a4e']
  ].forEach(([w, d, col], i) => block(w, 0.235, d, col, 0, 0.12 + i * 0.245));
  block(0.76, 0.13, 0.9, '#d9706c', 0, TOP - 0.065);
  // the springboard: up towards the box
  block(0.9, 0.06, 0.74, '#9ed9cf', BOARD, 0.16, 0.2);
  block(0.1, 0.2, 0.66, '#8d6a48', BOARD + 0.3, 0.1);
  const back = S.figure('strohoop', heap(1, 0.92)),
    front = S.figure('strohoop2', heap(0, 0.74));
  for (const [f, dz] of [
    [back, -0.24],
    [front, 0.24]
  ]) {
    f.x = wx + HEAP;
    f.z = wz + dz;
    f.g.userData.walkIn = true; // (she may wade through it, and the straw flies)
  }
  const hit = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.1, 1.0), new THREE.MeshBasicMaterial({ visible: false }));
  hit.position.set(1.0, 0.55, 0);
  g.add(hit);
  const ground = (px, pz) => S.heightAt(px, pz) ?? y;
  let shake = 0;
  const burst = (px, n, up) => {
    shake = Math.max(shake, n / 30);
    S.confetti(px, y + 0.45, wz + 0.4, STRAW, n, undefined, up);
    sfx.rustle(Math.min(1.6, 0.5 + n / 20));
  };

  /* ---------------- one girl on her way over ---------------- */
  function jumper(off) {
    // (`off`: where in the heap she lands, so the two do not lie in one spot)
    const me = { f: null, mode: null, t: 0, v: 0, what: null, done: { zit: 0, bok: 0, duik: 0 } };
    let from,
      hop,
      kicks = 0,
      n = 0;
    const to = mode => {
        me.mode = mode;
        me.t = n = 0;
      },
      once = (k, at, fn) => {
        if (n === k && me.t >= at) {
          n++;
          fn();
        }
      };
    const size = () => me.f.H / me.f.h,
      stand = () => 72 * size() - 0.02,
      land = () => wx + HEAP + off;
    /** her card with the middle of her body at (px, py), turned forwards by `lean` about it (`mid`: how high on her card that is) */
    const put = (name, px, py, lean = 0, mid = 72 * size()) => {
      const f = me.f,
        fresh = f.poseName !== name || f.view !== 'side';
      f.view = 'side';
      f.face = 1;
      f.poseName = name;
      f.sink = mid;
      f.pose.position.x = -(100 / f.w - 0.5) * f.W;
      f.pose.position.y = -f.sink;
      f.x = px;
      f.z = wz;
      f.floatY = f.y = y - 0.3;
      f.lift = py - f.y;
      f.lean = -lean;
      f.walking = false;
      if (fresh) f.drawNow();
    };
    /** on her own feet */
    const feet = () => {
      const f = me.f;
      f.sink = 0;
      f.pose.position.x = 0;
      f.lean = f.lift = 0;
      f.floatY = undefined;
      f.poseName = null;
    };
    me.free = () => {
      if (me.f) {
        feet();
        me.f.walking = false;
        me.f.drawNow();
      }
      me.mode = me.f = null;
    };
    me.on = (f, v) => {
      me.f = f;
      me.v = v;
      me.what = null;
      feet();
      to('loop');
    };
    me.faster = () => {
      if (me.mode === 'loop') {
        me.v = Math.min(5.4, me.v + 0.75);
        return true;
      }
      if (me.mode === 'zit' && me.t > 0.9) return (to('glij'), true);
      if (me.mode === 'stro' || me.mode === 'plof') {
        kicks = 0.5;
        if (me.mode === 'stro') burst(land(), 5, 1.6);
      }
      return false;
    };
    me.past = () => !me.mode || !['loop', 'sprong', 'plof', 'zit'].includes(me.mode);
    const splash = big => {
      burst(land(), big ? 34 : 18, big ? 3 : 2.1);
      sfx.thud(big ? 1.4 : 1);
    };
    me.step = dt => {
      if (!me.mode) return;
      me.t += dt;
      kicks = Math.max(0, kicks - dt);
      const { f, t, mode } = me,
        legs = () => 'spar' + (Math.floor(t * (kicks ? 13 : 6)) % 2);
      if (mode === 'loop') {
        f.view = 'side';
        f.face = 1;
        f.dirX = 1;
        f.dirZ = 0;
        f.walking = true;
        f.z += (wz - f.z) * Math.min(1, dt * 8);
        f.x += me.v * dt;
        if (f.x >= wx + BOARD - 0.1) {
          me.what = me.v < SLOW ? 'zit' : me.v < FAST ? 'bok' : 'duik';
          f.walking = false;
          from = [f.x, ground(f.x, wz) + 0.2 + stand()];
          hop = {
            zit: { T: 0.5, h: 0.55, to: [wx - 0.02, y + TOP + 0.22] },
            bok: { T: 0.85, h: 1.05, to: [land(), y + stand() - 0.12] },
            duik: { T: 1.2, h: 2.15, to: [land(), y + 0.62] }
          }[me.what];
          to('sprong');
          sfx.boing();
          if (me.what !== 'zit') sfx.whoosh();
        }
      } else if (mode === 'sprong') {
        const k = Math.min(1, t / hop.T),
          px = mix(from[0], hop.to[0], k),
          py = mix(from[1], hop.to[1], k) + 4 * hop.h * k * (1 - k);
        if (me.what === 'zit') put('spar0', px, py, 1.5 * smooth(k * 1.1));
        else if (me.what === 'bok') put(k < 0.14 || k > 0.74 ? 'up' : 'bok', px, py, 0.55 * Math.sin(Math.min(1, k * 1.15) * Math.PI));
        else {
          // straight up first, round once rolled up, and out of it into a dive. She turns about the middle of the ball she is,
          // a little above her hips on the board and below them when she comes down head first
          const { pose, turn } = somer(Math.min(1, k * 1.1)),
            up = middleOf(f) - 72 * size();
          put(pose === 'up' ? 'spar0' : pose, px + up * Math.sin(2.75) * k, py + up * mix(1, Math.cos(2.75), k), (TAU + 2.75) * turn, middleOf(f));
        }
        if (k >= 1) {
          me.done[me.what]++;
          if (me.what === 'zit') {
            to('plof');
            sfx.thud();
          } else {
            to('stro');
            splash(me.what === 'duik');
          }
        }
      } else if (mode === 'plof') {
        // flat on her tummy on the box: her legs go
        put(legs(), hop.to[0], hop.to[1] + 0.015 * Math.sin(t * 22), 1.5);
        once(0, 0.35, () => sfx.giggle());
        if (t > 1.15) to('zit');
      } else if (mode === 'zit') {
        // up she sits, looks at the straw, and slides down into it by herself
        const u = size();
        put('sit', wx - 0.05, y + TOP + 36 * u + 0.18, 0.05 * Math.sin(t * 5));
        once(0, 0.02, () => sfx.hop());
        if (t > 2.2) to('glij');
      } else if (mode === 'glij') {
        const k = Math.min(1, t / 0.6),
          u = size();
        once(0, 0, () => sfx.whoosh());
        put('sit', mix(wx - 0.05, land() - 0.25, k), mix(y + TOP + 36 * u + 0.18, y + 0.5, k * k) + 0.7 * k * (1 - k), -0.25 * Math.sin(k * Math.PI));
        if (k >= 1) {
          me.what = 'glij';
          to('stro');
          splash(false);
        }
      } else if (mode === 'stro') {
        if (me.what === 'duik') {
          // head first in it, only her legs to be seen
          if (t < 1.7) put(legs(), hop.to[0], y + 0.62 + 0.03 * Math.sin(t * 17), 2.75 + 0.12 * Math.sin(t * 9));
          else {
            // and there she is: up through the straw, arms in the air
            once(1, 1.7, () => {
              burst(land(), 22, 2.6);
              sfx.giggle();
            });
            const k = Math.min(1, (t - 1.7) / 0.35);
            put('up', hop.to[0], y + stand() - 0.12 + 0.55 * Math.sin(k * Math.PI));
          }
          once(0, 0.7, () => burst(land(), 6, 1.5));
          if (t > 2.6) to('uit');
        } else {
          put(me.what === 'glij' ? 'sit' : 'up', me.what === 'glij' ? land() - 0.25 : land(), me.what === 'glij' ? y + 0.5 : y + stand() - 0.12);
          once(0, 0.2, () => sfx.giggle());
          if (t > 1.0) to('uit');
        }
      } else if (mode === 'uit') {
        // out of it on our side, over the heap's edge, with straw flying
        const k = Math.min(1, t / 0.5),
          px = land(),
          gy = ground(px, wz + AISLE);
        once(0, 0, () => burst(px, 8, 1.5));
        put('up', px, mix(y + stand() - 0.12, gy + stand(), k) + 1.5 * k * (1 - k));
        f.z = mix(wz, wz + AISLE, smooth(k));
        if (k >= 1) {
          feet();
          f.y = gy;
          f.view = 'front';
          f.poseName = 'up';
          f.drawNow();
          sfx.thud(0.6);
          to('hoera');
        }
      } else if (mode === 'hoera') {
        if (t > 0.6 && f.poseName) {
          f.poseName = null;
          f.drawNow();
        }
      }
    };
    return me;
  }

  /* ---------------- she, and her sister after her ---------------- */
  const she = jumper(-0.3),
    her = jumper(0.4),
    sis = { mode: null, leave: false, stepSister: dt => stepSis(Math.min(dt, 0.05)) };
  let again = false, // (tapped when she was out, or nearly: once more)
    tapped = false,
    held = false,
    phase = null, // terug: on her way back to the start; klaar: there, until her sister is out of the way
    sisV = 0,
    watching = 0,
    wade = [girl.x, girl.z],
    rounds = 0;
  const S0 = [wx + START, wz],
    WAIT = [wx + START - 0.75, wz - 0.35];
  const toy = {
    look: [wx - 1.4, wz],
    herself: 0,
    rate: 2.4,
    touch() {
      tapped = true;
      return true;
    },
    get walks() {
      return phase === 'terug' || she.mode === 'loop';
    },
    shot: { span: 10.4, tall: 5.6, rise: 0.24, riseTall: 0.32, ly: 0.9, dof: 0.6, range: 3, fx: 1, fz: 1, lag: 1 },
    at: () => [girl.x, girl.z],
    step(dt, inp) {
      dt = Math.min(dt, 0.05);
      const pushed = !!(inp.x || inp.y || inp.act),
        tap = tapped || (pushed && !held);
      held = pushed;
      tapped = false;
      // (the picture goes along with her, and stops where the straw is well in it)
      toy.look = [clamp(girl.x + 1.2, wx - 2.6, wx + 0.9), wz];
      // (her unicorn watches from behind the lane, beside the box)
      const uni = S.uni;
      if (!uni.away && !uni.busy) {
        if (!watching) S.leap(wx + 0.9, wz - 1.25);
        watching += dt;
        if (watching > 1.4) {
          uni.busy = true;
          uni.walking = false;
          uni.view = 'side';
          uni.face = -1;
        }
      }
      if (phase === 'terug') {
        // back along the lane at a trot; round the board's end to the start
        const goal = girl.x > S0[0] + 0.7 ? [S0[0] + 0.6, wz + AISLE] : S0,
          dx = goal[0] - girl.x,
          dz = goal[1] - girl.z,
          d = Math.hypot(dx, dz),
          s = Math.min(d, 4.6 * dt);
        if (d > 0.05) {
          girl.x += (dx / d) * s;
          girl.z += (dz / d) * s;
          girl.y = ground(girl.x, girl.z);
          girl.view = 'side';
          girl.face = Math.abs(dx) > 0.05 ? Math.sign(dx) : girl.face;
          girl.dirX = dx / d;
          girl.dirZ = dz / d;
        } else phase = 'klaar';
        return;
      }
      if (phase === 'klaar') {
        girl.view = 'side';
        girl.face = 1;
        if (tap) girl.hopV = 1.4;
        if (her.past()) {
          phase = null;
          again = false;
          rounds++;
          she.on(girl, 1.7);
        }
        return;
      }
      if (tap && !she.faster()) again = ['stro', 'uit', 'hoera'].includes(she.mode) || again;
      const was = she.mode;
      she.step(dt);
      if (was === 'loop' && she.mode === 'sprong') sisV = she.v;
      if (she.mode === 'hoera') {
        if (again && she.t > 0.35) {
          she.free();
          phase = 'terug';
        } else if (she.t > 1.5 && (she.t > 4.5 || her.past() || !her.mode) && !(her.mode === 'stro' && her.t < 1)) {
          // (she watches her sister come down first)
          she.free();
          phase = null;
          sis.leave = true;
          S.stopPlay();
        }
      }
    }
  };
  const begin = () => {
    if (S.playing() || she.mode || phase) return;
    for (const p of ['spar0', 'spar1', 'bok', 'rol1', 'rol2', 'rol3', 'up', 'sit']) LATER.push(() => girl.prime(0, p), () => S.zus().prime(0, p));
    S.walkThen(
      ...S0,
      () => {
        if (S.playing() || she.mode) return;
        again = tapped = false;
        held = true;
        watching = sisV = 0;
        S.play(toy);
        rounds++;
        she.on(girl, 1.7);
        sis.leave = false;
        if (!(mine(S, sis) && sis.mode) && come(S, sis, [wx + START - 3.4, wz + 0.4])) sis.mode = 'komt';
      },
      0.9
    );
  };
  function stepSis(dt) {
    if (!sis.mode) return;
    const zs = S.zus();
    if (!mine(S, sis)) {
      if (her.mode) her.free();
      sis.mode = null;
      return;
    }
    if (sis.mode === 'komt') {
      // (gone already, and nothing to do after her: home again)
      if (sis.leave && !sisV) {
        home(S, sis, -1);
        sis.mode = null;
        return;
      }
      if (run(zs, ...WAIT, dt, 3.4)) {
        zs.view = 'side';
        zs.face = 1;
        zs.poseName = 'wacht';
        // (her turn: the straw is free, and nobody is running up)
        if (sisV && ['uit', 'hoera', null].includes(she.mode) && phase !== 'klaar') {
          sis.mode = 'springt';
          her.on(zs, sisV);
          sisV = 0;
        }
      }
      return;
    }
    if (sis.mode === 'springt') {
      her.step(dt);
      if (her.mode === 'hoera' && her.t > 0.7) {
        her.free();
        sis.mode = 'terug';
      }
      return;
    }
    if (sis.leave) {
      home(S, sis, -1);
      sis.mode = null;
    } else if (run(zs, wx + START - 0.2, wz + AISLE + 0.35, dt, 3.8)) sis.mode = 'komt';
  }
  S.tap(hit, begin, 'springbok');
  return {
    toy,
    state: () => ({
      mode: phase || she.mode,
      t: +she.t.toFixed(2),
      v: +she.v.toFixed(2),
      what: she.what,
      done: she.done,
      rounds,
      sister: { here: mine(S, sis), mode: her.mode || sis.mode, done: her.done }
    }),
    step({ dt }) {
      dt = Math.min(dt, 0.05);
      shake = Math.max(0, shake - dt * 2.2);
      const q = 1 + 0.09 * shake * Math.sin(shake * 26);
      back.pose.scale.y = q;
      front.pose.scale.y = 2 - q;
      // walking through the straw: it flies up round her
      const dx = girl.x - wx - HEAP,
        dz = girl.z - wz,
        far = Math.hypot(girl.x - wade[0], girl.z - wade[1]);
      if (!S.playing() && far > 0.45) {
        wade = [girl.x, girl.z];
        if (Math.abs(dx) < 1.0 && Math.abs(dz) < 0.5) burst(girl.x, 5, 1.6);
      }
      // (stopped from outside: she is back on her feet)
      if ((she.mode || phase) && S.playing() !== toy) {
        she.free();
        phase = null;
        sis.leave = true;
      }
      if (sis.mode && !mine(S, sis)) stepSis(0);
    }
  };
}
