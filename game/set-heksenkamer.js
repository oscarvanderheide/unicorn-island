// Inside the witch's hut: a crooked lilac room, and in it her wand, which gets everything a bit wrong. As the girl comes in it
// flies off its hook into her hand. She only taps: a spark flies from the wand to that thing, and it is an animal that still
// looks like what it was. Another tap and it is the thing again.
//   teapot, stool, book, clock, the pumpkin in the roof    an elephant, a tortoise, a bird, an owl, a pig (wandcards.js)
//   the wand        she holds it in both hands, leaning away from her face; it points at what she taps
//   her sister      a frog with her ponytail
//   the mirror      the spark bounces off it, and she is a frog herself: she hops instead of walking. The mirror or a tap on
//                   herself turns her back, and so does the door
//   out             walking down off the front, over the mat; the wand stays here and everything is itself again
// Nothing here is counted or saved, and the story needs none of it: the witch, her pot and her films are outside (folk.js).
import { THREE, paper, slab, blob, card, whiteEdge, edgeMat, clamp } from './kit.js';
import { P as CUT, piece } from './cut.js';
import { roomShell, roomShot } from './rooms.js';
import { partCard } from './cardfield.js';
import { drawWearIcon } from './kids.js';
import { come, mine, run } from './sister.js';
import { TEAPOT, ELEPHANT, BOOK, BOOKBIRD, STOOL, TORTOISE, CLOCK, CLOCKOWL, PUMPKIN, PUMPIG, frogOf } from './wandcards.js';

const NAME = 'heksenkamer',
  W = 5.8,
  D = 3.3,
  H = 2.35,
  BACK = -D / 2 + 0.3,
  SHELF = 1.22,
  MIRROR = [-2.2, BACK + 0.02],
  HOOK = [-1.45, 0.75],
  SPARK = ['#F7D76A', '#FFF6C9', '#F4A6C4', '#9ED9CF'];
const ease = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k));
const WAND = { w: 120, h: 120, draw: g => drawWearIcon(g, 'toverstaf') };
/** the rips in the roof, before the pumpkin that came through it */
const SPLINTERS = {
  w: 200,
  h: 60,
  draw(g) {
    piece(g, '#4A3550', CUT([[4, 2], [196, 2], [186, 34], [160, 20], [138, 42], [104, 24], [76, 44], [46, 20], [16, 36]]), 0.6);
  }
};

export default {
  name: NAME,
  build(S) {
    const { girl, sfx, root } = S,
      here = () => S.where() === NAME;
    const { put, box, P } = roomShell(S, {
      W,
      D,
      H,
      floor: '#a07a58',
      boards: '#7d5b42',
      wall: '#5d4a70',
      side: '#6b5a84',
      dark: '#251e30',
      windows: [[-1.3, 1.5, 0.62, 0.62]],
      sky: '#a9cda0',
      frame: '#c9a77c',
      door: NAME,
      mat: '#5f8f6e',
      arrive: () => {
        girl.lift = 0;
        girl.poseName = null;
      }
    });
    // the walls: crooked boards in old lilac, here and there one of bare wood; none before the window
    const PAINT = ['#8f7aab', '#a08bbb', '#957fb0', '#ab97c4'],
      WIDE = [0.42, 0.34, 0.48, 0.36, 0.44, 0.38, 0.5, 0.34, 0.46, 0.4, 0.44, 0.36, 0.42, 0.46];
    let bx = -W / 2;
    WIDE.forEach((w0, i) => {
      const w = (w0 / WIDE.reduce((a, b) => a + b)) * W,
        a = bx + 0.012,
        b = bx + w - 0.012,
        over = b > -1.3 - 0.38 && a < -1.3 + 0.38,
        col = P(i === 5 || i === 12 ? '#a9825c' : PAINT[i % 4]),
        tilt = [0.05, -0.04, 0.02, -0.05, 0.04][i % 5];
      for (const [y0, y1] of over ? [[0, 1.12], [1.88, H - 0.02]] : [[0, H - 0.02]]) put(card([[a, y0], [b, y0], [b, y1], [a, y1 - Math.abs(tilt)]], 0.02, col, edgeMat), 0, 0, -D / 2 + 0.055 + (i % 2) * 0.012);
      bx += w;
    });
    // pines outside the window
    for (const [x, h, c] of [[-1.5, 0.95, '#5f8a55'], [-1.12, 1.15, '#4d7549']])
      for (let k = 0; k < 3; k++) put(card([[-0.26 + k * 0.05, 0], [0.26 - k * 0.05, 0], [0, 0.34]], 0.01, P(c)), x, h + k * 0.2, -D / 2 - 0.1);
    put(box(W + 0.1, 0.14, 0.14, '#5a4433'), 0, H - 0.09, -D / 2 + 0.17).rotation.z = 0.008;
    root.add(slab(blob(0.1, 0.35, 1.5, 0.72, 41, 46, 0.03), 0.014, 0.008, P('#4a5a78'), whiteEdge));
    root.add(slab(blob(0.1, 0.35, 1.2, 0.54, 42, 46, 0.03), 0.022, 0.006, P('#5d6f92'), whiteEdge));
    const light = S.lamp(0, '#ffe2b0', 7, 1.0);
    light.position.set(0.3, 2.0, 0.8);

    // the shelf, a bit askew
    put(box(1.4, 0.06, 0.34, '#a9825c'), 0.6, SHELF - 0.03, BACK - 0.04);
    for (const x of [0.1, 1.1]) put(box(0.06, 0.2, 0.22, '#7a5a3e'), x, SHELF - 0.15, BACK - 0.08);

    // the mirror, as tall as she is, in a crooked gold frame
    const mirror = new THREE.Group();
    mirror.position.set(MIRROR[0], 0, MIRROR[1]);
    mirror.rotation.z = 0.03;
    root.add(mirror);
    const oval = (rx, ry) => Array.from({ length: 28 }, (_, i) => [Math.cos((i / 28) * Math.PI * 2) * rx, 0.86 + Math.sin((i / 28) * Math.PI * 2) * ry]);
    mirror.add(card(oval(0.42, 0.78), 0.05, P('#c9993a'), edgeMat));
    const glass = card(oval(0.33, 0.68), 0.02, paper('#cfe3e6', { extra: { emissive: '#cfe3e6', emissiveIntensity: 0.12 } }));
    glass.position.z = 0.045;
    mirror.add(glass);
    const shine = card([[-0.2, 0.9], [-0.12, 0.9], [0.04, 1.3], [-0.04, 1.3]], 0.006, P('#f2fafa'));
    shine.position.z = 0.06;
    mirror.add(shine);
    const foot = box(0.6, 0.08, 0.26, '#a87c2e');
    foot.position.y = 0.04;
    mirror.add(foot);
    S.wall(MIRROR[0], MIRROR[1], 0.42, 0.2);

    // the wand's hook on the wall
    put(box(0.05, 0.16, 0.08, '#7a5a3e'), HOOK[0] + 0.72, HOOK[1] + 0.95, -D / 2 + 0.12);
    // (a card in a group: the group's middle is where her fist goes round the stick)
    const wand = new THREE.Group(),
      stick = partCard(WAND, 0.74);
    stick.position.set(0.06, -0.17, 0);
    wand.userData.live = wand.userData.walkIn = stick.userData.walkIn = true;
    wand.add(stick);
    root.add(wand);
    const HANG = [HOOK[0] + 0.72, HOOK[1] + 0.6, BACK - 0.08];

    /* ---------------- the things, and what the wand makes of them ---------------- */
    const things = [];
    const add = (name, was, is, x, y, z, o = {}) => {
      const f = S.figure(name, was),
        q = { name, f, was, is, home: [...S.at([x, z]), y], on: false, t: 0, busy: false, ...o };
      [f.x, f.z] = q.home;
      if (y) f.floatY = f.y = y;
      f.thing = true;
      f.face = 1;
      f.onTap = () => zap(q);
      f.act = tick => q.draw?.(tick);
      things.push(q);
      return q;
    };
    const stand = S.solid({ x: 1.75, z: 0.15, r: 0.26 }),
      moveStand = f => stand.move(f.x - S.at([0, 0])[0], f.z - S.at([0, 0])[1]);
    const [ox, oz] = S.at([0, 0]);

    add('toverpot', TEAPOT, ELEPHANT, 0.28, SHELF, BACK, {
      said: () => sfx.toot(),
      draw: () => pot.f.setFrame(pot.on && pot.t % 5 < 0.9 ? 1 : 0),
      // (a toot with steam out of its trunk, now and then)
      step(q, dt, was) {
        if (!q.on || Math.floor(q.t / 5) === Math.floor(was / 5)) return;
        sfx.toot();
        S.confetti(q.f.x + 0.26, SHELF + 0.62, q.f.z + 0.05, ['#f4ecdc', '#ffffff'], 5, undefined, 0.8);
      }
    });
    const pot = things[0];
    // the book: off its shelf it flies round the room, and it is back in its place before it is a book again
    const bookQ = add('toverboek', BOOK, BOOKBIRD, 0.98, SHELF, BACK, {
      said: () => sfx.flutter(),
      draw: tick => bookQ.f.setFrame(bookQ.on || bookQ.back ? tick % 2 : 0),
      step(q, dt) {
        const f = q.f,
          [hx, hz, hy] = q.home;
        if (q.on) {
          const a = q.t * 0.95 + 0.4,
            k = ease(q.t / 1.6),
            x = ox + Math.cos(a) * 1.9,
            old = f.x;
          f.x = hx + (x - hx) * k;
          f.z = hz + (oz - 0.15 + Math.sin(a) * 0.5 - hz) * k;
          f.floatY = f.y = hy + (1.72 + Math.sin(q.t * 2.1) * 0.12 - hy) * k;
          if (Math.abs(f.x - old) > 0.001) f.face = Math.sign(f.x - old);
        } else if (q.back) {
          // (a book falls home in an arc)
          const b = q.back;
          b.t = Math.min(1, b.t + dt / 0.7);
          const k = ease(b.t);
          f.x = b.from[0] + (hx - b.from[0]) * k;
          f.z = b.from[1] + (hz - b.from[1]) * k;
          f.floatY = f.y = b.from[2] + (hy - b.from[2]) * k + Math.sin(k * Math.PI) * 0.25;
          f.lean = (1 - k) * 0.5 * f.face;
          if (b.t >= 1) {
            q.back = null;
            f.face = 1;
            f.lean = 0;
            sfx.thud(0.3);
          }
        }
      },
      undone(q) {
        q.back = { t: 0, from: [q.f.x, q.f.z, q.f.y] };
      }
    });
    // the stool: as a tortoise it walks about, and where it is tapped it is a stool again
    const stoolQ = add('toverkruk', STOOL, TORTOISE, 1.75, 0.15, 0.15, {
      said: () => sfx.peep(),
      dir: -1,
      rest: 0,
      draw: tick => stoolQ.f.setFrame(!stoolQ.on ? 0 : stoolQ.rest > 0 ? 2 : (tick >> 1) % 2),
      step(q, dt) {
        const f = q.f;
        if (!q.on) return;
        const ahead = f.x + q.dir * 0.55,
          met = [girl, S.uni, S.zus()].some(p => p && Math.abs(p.z - f.z) < 0.5 && Math.abs(p.x - ahead) < 0.4);
        // (somebody in its way: into its shell for a moment, and then the other way)
        if (q.rest > 0) {
          if ((q.rest -= dt) <= 0 && q.turn) {
            q.dir *= -1;
            q.turn = false;
          }
        } else if (met) {
          q.rest = 1.4;
          q.turn = true;
        } else {
          f.x += q.dir * dt * 0.22;
          if (f.x > ox + 2.3) q.dir = -1;
          if (f.x < ox - 0.2) q.dir = 1;
        }
        f.face = q.dir;
        moveStand(f);
      }
    });
    stoolQ.f.floatY = undefined;
    stoolQ.f.y = 0;
    stoolQ.home[2] = 0;
    const clockQ = add('toverklok', CLOCK, CLOCKOWL, -0.5, 1.0, BACK - 0.08, {
      said: () => sfx.hoot(),
      draw: () => clockQ.f.setFrame(clockQ.on && clockQ.t % 6 < 1 ? 2 : Math.floor(clockQ.t / 0.8) % 2),
      step(q, dt, was) {
        if (q.on && Math.floor(q.t / 6) !== Math.floor(was / 6)) sfx.hoot();
      }
    });
    const pigQ = add('toverpompoen', PUMPKIN, PUMPIG, 1.78, 1.72, BACK, {
      said: () => sfx.oink(),
      // (it hangs by its top: the drawing is longer once it has feet)
      sits: on => (on ? 1.5 : 1.72),
      draw: tick => pigQ.f.setFrame(pigQ.on ? (pigQ.t % 3 < 1.4 ? tick % 2 : 0) : 0)
    });
    put(partCard(SPLINTERS, 0.24), 1.78, H - 0.24, BACK + 0.06);

    /* ---------------- the frogs ---------------- */
    const frogs = ['ik', 'zus'].map(who => {
      const f = S.figure('kikker-' + who, frogOf('anna', {}));
      f.g.visible = false;
      const q = { who, f, on: false, t: 0, busy: false, made: '', of: () => (who === 'ik' ? girl : S.zus()) };
      f.onTap = () => zap(q);
      f.act = () => f.setFrame(f.lift > 0.04 ? 1 : q.t % 4.5 > 3.7 ? 2 : 0);
      return q;
    });
    const [meFrog, zusFrog] = frogs;
    /** the frog in that sister's own hair and dress, drawn while the spark is still on its way */
    const dress = q => {
      const p = q.of(),
        key = p.kid + '|' + (p.wear?.dress || '') + '|' + (p.wear?.verf || '');
      if (q.made === key) return;
      q.made = key;
      q.f.become(frogOf(p.kid, p.wear || {}));
    };
    const stepFrog = (q, dt) => {
      const p = q.of(),
        f = q.f,
        on = q.on && here() && (q.who === 'ik' || (p.out && mine(S, me)));
      if (!on) {
        if (f.g.visible) f.g.visible = false;
        if (q.on) {
          q.on = false;
          p.mesh.visible = true;
        }
        return;
      }
      const was = q.t;
      q.t += dt;
      // (her own card is put away, and the frog is where she is)
      p.mesh.visible = false;
      f.g.visible = true;
      f.x = p.x;
      f.z = p.z;
      f.y = p.y || 0;
      f.face = p.face || 1;
      q.leap = p.walking || q.leap > 0 ? ((q.leap || 0) + dt / 0.46) % 1 : 0;
      if (!p.walking && q.leap < 0.08) q.leap = 0;
      f.lift = Math.sin(q.leap * Math.PI) * 0.34 + (p.hop || 0);
      if (Math.floor((was + 0.8) / 4.5) !== Math.floor((q.t + 0.8) / 4.5)) sfx.burp();
    };

    /* ---------------- the wand ---------------- */
    const me = {},
      starMat = paper('#ffe36e', { extra: { emissive: '#ffd84a', emissiveIntensity: 1 }, side: THREE.DoubleSide }),
      bolts = Array.from({ length: 5 }, () => {
        const m = new THREE.Mesh(S.starGeo, starMat);
        m.userData.live = m.userData.walkIn = true;
        m.scale.setScalar(2.6);
        m.visible = false;
        root.add(m);
        return { m, t: -1 };
      });
    let pointing = 0,
      inHand = false,
      fly = -1,
      wentIn = false,
      zaps = 0;
    /** a spark from the wand to what `aim()` says ([x, y, z] in the world), and then `done` */
    const cast = (from, aim, done) => {
      const b = bolts.find(o => o.t < 0);
      if (!b) return false;
      Object.assign(b, { t: 0, from, aim, done, trail: 0 });
      return true;
    };
    const tip = () => wand.localToWorld(new THREE.Vector3(0.05, 0.36, 0.05)).toArray();
    /** where the wand is while she has it, and how far it leans away from her face: the world's measure */
    const held = () => {
      const s = girl.view === 'side' ? girl.face || 1 : 1;
      if (meFrog.on) return [girl.x + (girl.face || 1) * 0.3, (girl.y || 0) + meFrog.f.lift + 0.3, girl.z + 0.06, (girl.face || 1) * 0.5];
      const h = S.hand();
      return [h.x, h.y, h.z + (girl.view === 'back' ? -0.05 : 0.05), s * (pointing > 0 ? 1.0 : 0.6)];
    };
    const middle = q => {
      const f = q.of ? q.of() : q.f;
      return [f.x, (f.y || 0) + f.H * 0.5, f.z + 0.1];
    };
    const wave = x => {
      S.goal(null);
      girl.view = 'side';
      if (Math.abs(x - girl.x) > 0.05) girl.face = Math.sign(x - girl.x);
      pointing = 0.55;
      zaps++;
      sfx.swish(0.8);
    };
    const puff = ([x, y, z]) => {
      S.confetti(x, y, z + 0.1, SPARK, 16, S.starGeo, 1.7);
      sfx.fwoop(1.2);
    };
    function turn(q) {
      q.on = !q.on;
      q.t = 0;
      q.busy = false;
      if (q.of) {
        const p = q.of();
        p.mesh.visible = !q.on;
        q.leap = 0;
        p.hopV = 1.8;
        q.f.g.visible = q.on;
        puff([p.x, (p.y || 0) + 0.6, p.z]);
        if (q.on) sfx.burp();
        else sfx.giggle();
        return;
      }
      q.f.become(q.on ? q.is : q.was);
      if (q.sits) q.f.floatY = q.f.y = q.sits(q.on);
      q.f.hopV = q.f.floatY === undefined ? 1.8 : 0;
      puff(middle(q));
      if (q.on) q.said();
      else {
        sfx.pop();
        q.undone?.(q);
      }
    }
    function zap(q) {
      if (!inHand || q.busy || q.back || S.playing() || !here()) return;
      // (a tap on herself as a frog: straight back, she needs no spark for that)
      if (q === meFrog) return void (q.on && turn(q));
      const at = middle(q);
      wave(at[0]);
      if (q === zusFrog) dress(q);
      q.busy = cast(tip(), () => middle(q), () => turn(q));
    }
    S.tap(
      mirror,
      () => {
        if (!inHand || meFrog.busy || S.playing() || !here()) return;
        const [mx, mz] = S.at([MIRROR[0], MIRROR[1] + 0.12]),
          at = [mx, 0.95, mz];
        wave(mx);
        dress(meFrog);
        // off the glass, and back at whoever sent it
        meFrog.busy = cast(
          tip(),
          () => at,
          () => {
            sfx.ding();
            S.confetti(...at, SPARK, 6, S.starGeo, 1.0);
            if (!cast(at, () => [girl.x, (girl.y || 0) + 0.6, girl.z + 0.1], () => turn(meFrog))) turn(meFrog);
          }
        );
      },
      'toverspiegel'
    );
    const stepBolts = dt => {
      for (const b of bolts) {
        if (b.t < 0) continue;
        const to = b.aim(),
          far = Math.hypot(to[0] - b.from[0], to[1] - b.from[1]);
        b.t += dt / (0.28 + far * 0.13);
        const k = Math.min(1, b.t),
          x = b.from[0] + (to[0] - b.from[0]) * k,
          y = b.from[1] + (to[1] - b.from[1]) * k + Math.sin(k * Math.PI) * 0.28,
          // (in front of what stands in the room, and only at the end back to the thing)
          z = b.from[2] + (to[2] - b.from[2]) * k * k;
        b.m.position.set(x - ox, y, z - oz);
        b.m.rotation.z += dt * 9;
        b.m.visible = k < 1;
        if ((b.trail -= dt) < 0) {
          b.trail = 0.06;
          S.confetti(x, y, z, SPARK.slice(b.t > 0.5 ? 1 : 0), 1, S.starGeo, 0.3);
        }
        if (k >= 1) {
          b.t = -1;
          b.done();
        }
      }
    };

    /** she comes in: the wand flies off its hook to her, and her sister comes along */
    const goIn = () => {
      // (what she carried is put down first: the wand is in that hand)
      S.hands.take(me, () => {});
      S.hands.free(me);
      fly = 0;
      if (S.alone()) return;
      const at = S.at([1.0, D / 2 - 0.75]),
        z = come(S, me, at);
      if (!z) return;
      [z.x, z.z] = at;
      z.y = 0;
      z.view = 'side';
      z.face = -1;
      z.onTap = () => zap(zusFrog);
    };
    const goOut = () => {
      for (const b of bolts) {
        b.t = -1;
        b.m.visible = false;
      }
      for (const q of things) {
        if (q.on) q.f.become(q.was);
        q.on = q.busy = false;
        q.back = null;
        q.rest = 0;
        [q.f.x, q.f.z] = q.home;
        q.f.lean = 0;
        q.f.face = 1;
        if (q !== stoolQ) q.f.floatY = q.f.y = q.home[2];
      }
      moveStand(stoolQ.f);
      for (const q of frogs) {
        q.on = q.busy = false;
        q.f.g.visible = false;
        const p = q.of();
        if (p) p.mesh.visible = true;
      }
      if (girl.poseName === 'hold') girl.poseName = null;
      inHand = false;
      fly = -1;
      pointing = 0;
    };

    return {
      start: [0, D / 2 - 0.95],
      uni: [-1.0, D / 2 - 0.75],
      shadow: { follow: 20 },
      step({ dt, time }) {
        if (!here()) {
          if (wentIn) goOut();
          wentIn = false;
          return;
        }
        if (!wentIn) {
          wentIn = true;
          goIn();
        }
        light.intensity += (1.0 - light.intensity) * Math.min(1, dt * 4);
        // the wand: on its hook, on its way, or in her two hands, leaning away from her
        if (fly >= 0) {
          const was = fly;
          fly += dt;
          if (was < 0.5 && fly >= 0.5) sfx.whoosh();
          const k = ease((fly - 0.5) / 0.8),
            [hx, hy, hz, a] = held();
          wand.position.set(HANG[0] + (hx - ox - HANG[0]) * k, HANG[1] + (hy - HANG[1]) * k + Math.sin(k * Math.PI) * 0.5, HANG[2] + (hz - oz - HANG[2]) * k);
          wand.rotation.z = fly < 0.5 ? Math.sin(fly * 40) * 0.15 : -a * k - Math.sin(k * Math.PI) * 1.2;
          if (k >= 1) {
            fly = -1;
            inHand = true;
            sfx.chime();
            S.confetti(hx, hy + 0.3, hz + 0.1, SPARK, 10, S.starGeo, 1.4);
          }
        } else if (inHand) {
          const [hx, hy, hz, a] = held();
          wand.position.set(hx - ox, hy, hz - oz);
          wand.rotation.z = -a;
        } else {
          wand.position.set(...HANG);
          wand.rotation.z = 0;
        }
        if (pointing > 0) pointing -= dt;
        if (girl.poseName === null && !meFrog.on && !S.playing()) girl.poseName = 'hold';
        for (const q of things) {
          const was = q.t;
          q.t += dt;
          q.step?.(q, dt, was);
        }
        stepBolts(dt);
        for (const q of frogs) stepFrog(q, dt);
        // her sister stays on her side of the rug, and looks at her
        if (mine(S, me)) {
          const z = S.zus(),
            left = girl.x > ox + 1.3;
          if (run(z, ox + (left ? 0.3 : 1.05), oz + 0.75, dt, 1.8) && Math.abs(girl.x - z.x) > 0.2) {
            z.view = 'side';
            z.face = Math.sign(girl.x - z.x);
          }
        }
      },
      toys: {
        toverstaf: {
          state: () => ({ inHand, zaps, animals: things.filter(q => q.on).map(q => q.name), me: meFrog.on, zus: zusFrog.on, out: mine(S, me) })
        }
      },
      // (`min` is what counts, lying down: far enough back for the whole mat, the way out, to be in the picture)
      shots: [{ ...roomShot(NAME, 6.9, 6.1), min: 9.5, fx: 0.15, ly: 0.8 }],
      spots: { mirror: [MIRROR[0], 0.9, MIRROR[1]] },
      places: { start: [0, D / 2 - 0.95], spiegel: [-1.6, 0], kruk: [1.1, 0.4] }
    };
  }
};
