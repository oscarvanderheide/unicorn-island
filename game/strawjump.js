// Jumping bales of straw, on the farm's play lawn: a pile of bales, and behind it the farm's loose hay to land in.
// One tap is one go: she runs, over she goes, and her sister right behind her. Then both trot back round it, and the pile is
// another one, so that it shows by itself what comes next:
//   one bale     a hop over it, into the hay
//   two          a leapfrog
//   three        too high: she lands on her tummy on top, her legs kicking. Her sister gives a push, and the pile topples into the hay with her
//   a stair      up the bales and off the top with a somersault, head first into the hay: only their feet stick out. Up they come again
//   (and then one again)
//   a tap        (on the pile, the hay, the run-up, or her) in the middle of a go: once more after it. On her tummy it hurries the push, head first in the hay it makes her kick
//   off          a tap anywhere else, or the stick: she goes there, at once when she is on her feet. Nothing to do for a while: she is free
// Unhurried: she runs a little faster than she walks (2.3), a leap lasts as long as a real one that high, and there is time for the laugh in the hay.
// The bales that are not in the pile stand beside it, and hop over by themselves; her unicorn hops along.
// Where a girl's card hangs is `hold` below, and nothing else: the stage works out the same place when it changes her drawing. (Once
// the two did it each their own way, and sitting on top she was seen at two heights in turn, twelve times a second.)
import { THREE, paper, card, clamp, rng, LATER } from './kit.js';
import { come, mine, run, home } from './sister.js';
import { somersault, turnAbout, middleOf } from './somersault.js';
import { leafPiles } from './leafpile.js';

const TAU = Math.PI * 2,
  // a bale: along the lane, high, across it
  L = 0.8,
  H = 0.4,
  D = 0.56,
  // along the lane, from the pile's middle: where she starts, and the hay
  START = -2.3,
  HAY = 1.75,
  STEP = -0.92, // (the stair's lower bale)
  // (how fast she runs at it, and trots back: at twice her walk it looked like a film played too fast)
  RUN = 3.2,
  TROT = 2.7,
  STRAW = ['#e8cf7a', '#d9b95e', '#f0dc94', '#c9a44e'],
  SPARE = [
    [-0.52, 0, -1.6, 0.1],
    [-0.46, H, -1.57, 1.5]
  ],
  // where the three bales are, pile by pile: along the lane, their underside, across it, how they are turned (the second one lies crosswise, as
  // bales are stacked: so it shows how many there are)
  PILES = [
    [[0, 0, 0, 0.05], SPARE[1], SPARE[0]],
    [[0, 0, 0, 0.05], [0.03, H, 0.02, 1.5], SPARE[0]],
    [
      [0, 0, 0, 0.05],
      [0.03, H, 0.02, 1.5],
      [-0.03, 2 * H, -0.01, 0.09]
    ],
    [
      [0, 0, 0, 0.05],
      [STEP, 0, 0.01, -0.05],
      [0.0, H, 0.01, 1.62]
    ]
  ],
  POSES = ['up', 'sprong', 'bok', 'duw', 'sit', 'trap0', 'trap1', 'trap2', 'trap3', 'rol1', 'rol2', 'rol3'],
  smooth = k => ((k = clamp(k, 0, 1)), k * k * (3 - 2 * k)),
  mix = (a, b, k) => a + (b - a) * k,
  arc = k => 4 * k * (1 - k);

/** [x, z] the pile's middle (the set's measure); ground(x, z); straw: the loose hay's kind; free(x, z): may a straw land there */
export function strawJump(S, x, z, ground, straw, free) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]),
    y = ground(x, z),
    floor = (px, pz) => S.heightAt(px, pz) ?? y;

  /* ---------------- the bales ---------------- */
  const R = rng(815),
    stalk = card(straw.shape, 0.006, paper(STRAW[0])).geometry,
    bales = ['#d9b95e', '#e4c873', '#cfae54'].map(col => {
      const g = new THREE.Group();
      g.userData.live = true;
      const box = (w, h, d, px, c) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), paper(c));
        m.position.x = px;
        m.castShadow = m.receiveShadow = true;
        g.add(m);
      };
      // (as the ones in the shed and the barn: straw, and two bands of red twine)
      box(L, H - 0.012, D, 0, col);
      for (const s of [-1, 1]) box(0.045, H + 0.008, D + 0.018, s * 0.22, '#b85c45');
      // stalks that stick out of its ends, and lie along its front and its top
      for (let i = 0; i < 34; i++) {
        const m = new THREE.Mesh(stalk, paper(STRAW[i % 4])),
          a = R() - 0.5,
          b = R() - 0.5;
        if (i < 16) {
          m.position.set((i % 2 ? 1 : -1) * (L / 2 + 0.01), a * H * 0.85, b * D * 0.9);
          m.rotation.set(R() * 6, (R() - 0.5) * 0.9, (R() - 0.5) * 0.9);
          m.scale.setScalar(0.62);
        } else if (i < 26) {
          m.position.set(a * L * 0.8, b * H * 0.8, D / 2 + 0.006);
          m.rotation.z = (R() - 0.5) * 0.8;
        } else {
          m.position.set(a * L * 0.8, H / 2 + 0.002, b * D * 0.8);
          m.rotation.set(-Math.PI / 2, 0, (R() - 0.5) * 0.8);
        }
        g.add(m);
      }
      S.root.add(g);
      return { g, x: 0, y: 0, z: 0, r: 0, ry: 0, hop: null };
    });
  const lay = b => {
      b.g.position.set(x + b.x, y + b.y + H / 2, z + b.z);
      b.g.rotation.set(0, b.ry, b.r, 'ZYX');
    },
    set = (b, [bx, by, bz, ry]) => (Object.assign(b, { x: bx, y: by, z: bz, ry, r: 0, hop: null }), lay(b));
  let stage = 0,
    used = false; // (she has had her go at this pile: the next one)
  bales.forEach((b, i) => set(b, PILES[0][i]));
  /** a bale goes to a place in one bow */
  const send = (b, [bx, by, bz, ry], { t = 0, d = 0.6, h = 0.6, r = 0 } = {}) => {
    b.hop = { from: [b.x, b.y, b.z, b.ry, b.r], to: [bx, by, bz, ry, r], t: -t, d, h };
  };
  const arrange = n => {
    stage = n;
    used = false;
    let late = 0;
    for (const i of n === 0 ? [2, 1, 0] : [0, 1, 2]) {
      const b = bales[i],
        to = PILES[n][i];
      b.r -= Math.PI * Math.round(b.r / Math.PI);
      if (Math.hypot(b.x - to[0], b.y - to[1], b.z - to[2]) < 0.02) continue;
      send(b, to, { t: late, h: 0.55 + 0.25 * Math.abs(to[1] - b.y) });
      late += 0.18;
    }
    if (late && watching > 0) S.uni.hopV = 2.4;
  };
  const settled = () => bales.every(b => !b.hop);
  const stepBales = dt => {
    for (const b of bales) {
      const q = b.hop;
      if (!q) continue;
      q.t += dt;
      const k = clamp(q.t / q.d, 0, 1);
      [b.x, b.y, b.z, b.ry, b.r] = q.from.map((v, i) => mix(v, q.to[i], k));
      b.y += q.h * arc(k);
      lay(b);
      if (k < 1) continue;
      b.hop = null;
      sfx.thud(0.5);
      if (b.x > 0.6) puff(b.x, b.z, 0.5, 0.35, 1.3);
      else S.confetti(wx + b.x, y + b.y + 0.05, wz + b.z + D / 2, STRAW, 4, undefined, 0.9);
    }
  };

  /* ---------------- the hay ---------------- */
  // (straw comes down sooner than a leaf: hanging in the air it hid what came next)
  const hay = leafPiles(S, [[x + HAY, z, 290, 1.95]], ground, free, { ...straw, fall: 1.9 });
  let tidy = 0;
  const puff = (px, pz, r, share, hard) => {
    hay.burst(0, [x + px, z + pz], r, { share, hard });
    sfx.rustle(Math.min(1.5, 0.5 + hard * 0.4));
  };

  /* ---------------- one girl ---------------- */
  /** her card: standing on (px, py) she is turned forwards by `lean` about the point `pivot` above her feet */
  const hold = (f, name, px, py, pz, lean = 0, pivot = 0) => {
    const fresh = f.drawnPose !== name || f.poseName !== name || f.view !== 'side';
    f.view = 'side';
    f.face = 1;
    f.walking = false;
    f.hop = f.hopV = f.lift = 0;
    f.x = wx + px;
    f.z = wz + pz;
    f.floatY = f.y = y + py;
    f.lean = -lean;
    turnAbout(f, pivot);
    f.poseName = name;
    if (fresh) f.drawNow();
  };
  const upright = f => {
    f.lean = f.lift = 0;
    turnAbout(f, 0);
    f.floatY = undefined;
    f.poseName = null;
    f.view = 'side';
    f.drawNow();
  };
  const belly = f => (72 * f.H) / f.h;
  // (legs that kick: four drawings, there and back)
  const kicking = t => 'trap' + [0, 1, 2, 3, 2, 1][Math.floor(t) % 6];

  /** `lane`: how far before the middle she runs (so the two are never at one depth); `land`: where in the hay; `side`: 1 the girl, -1 her sister, who gives the push */
  function jumper({ lane, land, side, wait }) {
    const me = { f: null, mode: null, t: 0, done: [0, 0, 0, 0], quick: false };
    let way = [],
      from = null,
      kind = 0,
      kick = 0,
      hurry = 0,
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
    me.take = f => {
      me.f = f;
    };
    me.free = () => {
      if (me.f && me.mode && !['heen', 'klaar'].includes(me.mode)) upright(me.f);
      if (me.f) me.f.walking = false;
      me.mode = null;
    };
    /** round the pile to where she starts from */
    me.back = () => {
      const f = me.f,
        lx = f.x - wx,
        lz = f.z - wz,
        // (before the pile, both: behind it the bales are on the move. Her sister a little nearer to us, and past her at the start.
        //  Only who comes from behind goes round behind)
        off = !me.mode && lz < 0 ? -0.8 : side > 0 ? 0.9 : 1.1;
      way = lx > -0.9 ? [[Math.max(-0.5, lx - 1.1), off], [-1.35, off], ...(side > 0 ? [] : [[START - 0.6, 0.6]]), wait] : [wait];
      to('heen');
    };
    me.go = pile => {
      kind = pile;
      kick = hurry = 0;
      to('aan');
    };
    /** a tap in the middle of it */
    me.poke = () => {
      kick = 0.6;
      if (me.mode === 'ligt') hurry = 1;
      if (me.mode === 'voeten' && me.t > 0.1) puff(land, 0, 0.55, 0.12, 1.3);
    };
    /** on her feet, and nothing under way */
    me.stands = () => !me.mode || me.mode === 'heen' || me.mode === 'klaar';
    /** her go is over */
    me.past = me.stands;
    const splash = (r, share, hard) => {
      puff(land, 0, r, share, hard);
      S.confetti(wx + land, y + 0.3, wz + 0.3, STRAW, Math.round(7 * hard), undefined, 1.5 * hard);
      sfx.thud(0.6 + hard * 0.3);
    };
    const jump = (mode, px, py) => {
      from = [me.f.x - wx, me.f.floatY === undefined ? me.f.y - y : me.f.floatY - y, px, py];
      to(mode);
      me.f.walking = false;
      // (the bob of her running step goes at once: the stage takes it off only with her next drawing, and she dipped as she went up)
      me.f.pose.position.y -= me.f.bob || 0;
      me.f.bob = 0;
    };
    const at = k => [mix(from[0], from[2], k), mix(from[1], from[3], k)];
    /** a point of the leaning pile */
    const leant = (px, py, a) => {
      const ox = a > 0 ? L / 2 : -L / 2,
        c = Math.cos(a),
        s = Math.sin(a);
      return [ox + (px - ox) * c + (py - H) * s, H - (px - ox) * s + (py - H) * c];
    };
    const tilt = a =>
      [1, 2].forEach(i => {
        const b = bales[i],
          p = PILES[2][i],
          [cx, cy] = leant(p[0], p[1] + H / 2, a);
        Object.assign(b, { x: cx, y: cy - H / 2, r: -a });
        lay(b);
      });
    me.step = dt => {
      const f = me.f;
      if (!me.mode || !f) return;
      me.t += dt;
      kick = Math.max(0, kick - dt);
      const t = me.t,
        mode = me.mode,
        pz = lane;
      if (mode === 'heen') {
        // at a trot, faster when there is a tap waiting
        let left = (me.quick ? RUN : TROT) * dt;
        while (left > 1e-6 && way.length) {
          const dx = wx + way[0][0] - f.x,
            dz = wz + way[0][1] - f.z,
            d = Math.hypot(dx, dz),
            s = Math.min(d, left);
          if (d > 1e-4) {
            f.x += (dx / d) * s;
            f.z += (dz / d) * s;
            f.dirX = dx / d;
            f.dirZ = dz / d;
            if (Math.abs(dx) > 0.02) f.face = Math.sign(dx);
          }
          left -= s;
          if (d - s < 0.02) way.shift();
        }
        f.walking = true;
        if (!way.length) {
          to('klaar');
          f.walking = false;
          f.view = 'side';
          f.face = 1;
        }
      } else if (mode === 'aan') {
        const off = [-0.95, -1.3, side > 0 ? -1.2 : -L / 2 - 0.46, STEP - 0.8][kind];
        f.walking = true;
        f.dirX = f.face = 1;
        f.dirZ = 0;
        f.x += mix(1.8, RUN, smooth(t / 0.35)) * dt;
        f.z += (wz + lane - f.z) * Math.min(1, dt * 6);
        if (f.x < wx + off) return;
        f.x = wx + off;
        f.z = wz + lane;
        if (kind === 0) jump('hup', land, 0);
        else if (kind === 1) jump('bok', land, 0);
        else if (kind === 2 && side > 0) jump('buik', -0.12, 3 * H + 0.17 - belly(f));
        else if (kind === 2) to('duwt');
        else jump('op1', STEP, H);
        if (me.mode !== 'duwt') sfx.hop();
        me.step(0);
      } else if (mode === 'hup' || mode === 'bok') {
        const hup = mode === 'hup',
          k = Math.min(1, t / (hup ? 0.78 : 0.96)),
          [px, py] = at(k);
        hold(
          f,
          k > 0.8 ? 'up' : hup ? 'sprong' : k < 0.16 ? 'up' : 'bok',
          px,
          py + (hup ? 0.66 : 1.08) * arc(k),
          pz,
          (hup ? 0.16 : 0.42) * Math.sin(k * Math.PI),
          belly(f)
        );
        if (k >= 1) {
          to('hooi');
          splash(hup ? 0.55 : 0.7, 0.35, hup ? 0.95 : 1.1);
        }
      } else if (mode === 'hooi') {
        // knees in the hay, and up
        const k = Math.min(1, t / 0.45);
        once(0, 0.15, () => sfx.giggle());
        hold(f, 'up', land, -0.16 * Math.sin(k * Math.PI), pz, 0, belly(f));
        if (t > 0.85) me.out();
      } else if (mode === 'buik') {
        const k = Math.min(1, t / 0.75),
          [px, py] = at(k);
        hold(f, k < 0.5 ? 'up' : 'trap1', px, py + 0.4 * arc(k), pz, 1.5 * smooth((k - 0.25) / 0.75), belly(f));
        if (k >= 1) {
          to('ligt');
          sfx.thud(0.9);
        }
      } else if (mode === 'ligt') {
        // up on the pile on her tummy: she kicks, and it rocks from one edge to the other
        const p = belly(f),
          a = 0.055 * Math.min(1, t * 3) * (1 + kick) * Math.sin(t * 6),
          [cx, cy] = leant(-0.12, 3 * H + 0.17, a);
        tilt(a);
        hold(f, kicking(t * (kick ? 14 : 9)), cx, cy - p, pz, 1.5 + a, p);
        once(0, 0.15, () => sfx.giggle());
        // (nobody there to push: over it goes by itself)
        if (t > 2.4) me.topple();
      } else if (mode === 'valt') {
        const p = belly(f),
          a = 0.06 + 2.6 * t * t,
          [cx, cy] = leant(-0.12, 3 * H + 0.17, a);
        tilt(a);
        hold(f, kicking(t * 13), cx, cy - p, pz, 1.5 + a, p);
        if (a >= 0.78) {
          // over: each its own way into the hay, the bales to the back of it
          send(bales[1], [1.0, 0, -0.5, 0.2], { d: 0.52, h: 0.12, r: -Math.PI });
          send(bales[2], [1.95, 0, -0.62, -0.25], { d: 0.62, h: 0.2, r: -Math.PI });
          jump('rolt', land, 0.1);
          me.lean = 1.5 + a;
          sfx.whoosh();
        }
      } else if (mode === 'rolt') {
        const k = Math.min(1, t / 0.66),
          [px, py] = at(k);
        hold(f, k < 0.12 || k > 0.9 ? 'rol2' : 'rol3', px, py + 0.35 * arc(k), pz, mix(me.lean, TAU, k), belly(f));
        if (k >= 1) {
          to('zit');
          splash(0.85, 0.4, 1.25);
        }
      } else if (mode === 'zit') {
        // on her bottom in the hay
        once(0, 0.1, () => sfx.giggle());
        hold(f, 'sit', land, 0.12 + 0.12 * Math.sin(Math.min(1, t / 0.45) * Math.PI), pz);
        if (t > 1.1) me.out();
      } else if (mode === 'duwt') {
        // her sister, both hands against the pile, and a good push
        const on = she.mode === 'ligt',
          q = on && (she.t > 1.1 || (she.hurried() && she.t > 0.5));
        if (!q && !n) me.t = 0;
        else once(0, 0, () => sfx.hop());
        const k = Math.min(1, me.t / 0.32);
        hold(f, 'duw', mix(-L / 2 - 0.46, -L / 2 - 0.32, smooth(k)), 0, pz, 0.1 + 0.2 * smooth(k));
        if (n && k >= 1 && on) she.topple();
        if (n && me.t > 0.9) {
          jump('hup', land, 0);
          sfx.hop();
        }
        // (it is lying there already)
        if (!n && she.mode !== 'buik' && she.mode !== 'aan' && !on) {
          jump('hup', land, 0);
          sfx.hop();
        }
      } else if (mode === 'op1' || mode === 'op2') {
        // up the stair
        const k = Math.min(1, t / 0.44),
          [px, py] = at(k);
        hold(f, k < 0.85 ? 'sprong' : 'up', px, py + 0.26 * arc(k), pz, 0.08, belly(f));
        if (k >= 1) {
          sfx.hop();
          if (mode === 'op1') jump('op2', 0.0, 2 * H);
          else to('zet');
        }
      } else if (mode === 'zet') {
        // a dip, and off
        const k = Math.min(1, t / 0.24);
        hold(f, 'up', 0, 2 * H - 0.07 * Math.sin(k * Math.PI), pz, 0, belly(f));
        if (k >= 1) {
          jump('salto', land, 0.15 - middleOf(f));
          sfx.boing();
          sfx.whoosh();
        }
      } else if (mode === 'salto') {
        const k = Math.min(1, t / 1.3),
          [px, py] = at(k);
        hold(f, f.poseName, px, py + 1.25 * arc(k), pz, -f.lean, middleOf(f));
        somersault(f, k, DIVE / TAU);
        if (k >= 1) {
          to('voeten');
          splash(1.15, 0.38, 1.8);
        }
      } else if (mode === 'voeten') {
        // head first in it: only her feet are to be seen
        const m = middleOf(f);
        once(0, 0.4, () => sfx.giggle());
        hold(f, kicking(t * (kick ? 14 : 9)), land, 0.15 - m, pz, DIVE + 0.1 * Math.sin(t * 4), m);
        // (she waits for her sister, and up they come together)
        if (other().mode === 'plop' ? t > 0.6 : t > 1.2 && (t > 2.4 || !other().diving())) to('plop');
      } else if (mode === 'plop') {
        const m = middleOf(f);
        if (t < 0.2) hold(f, 'trap1', land, 0.15 - m - 0.5 * (t / 0.2), pz, DIVE, m);
        else {
          once(0, 0.2, () => {
            splash(0.8, 0.3, 1.4);
            sfx.giggle();
          });
          const k = Math.min(1, (t - 0.2) / 0.62);
          hold(f, 'up', land, k < 0.6 ? mix(-1.0, 0.3, Math.sin((k / 0.6) * (Math.PI / 2))) : 0.3 * (1 - ((k - 0.6) / 0.4) ** 2), pz, 0, belly(f));
          if (t > (side > 0 ? 1.25 : 1.05)) me.out();
        }
      }
    };
    const other = () => (side > 0 ? her : she);
    me.diving = () => ['aan', 'op1', 'op2', 'zet', 'salto'].includes(me.mode) || (me.mode === 'voeten' && me.t < 0.7);
    me.hurried = () => hurry > 0;
    me.topple = () => {
      if (me.mode === 'ligt') to('valt');
    };
    /** out of the hay and back */
    me.out = () => {
      me.done[kind]++;
      upright(me.f);
      me.back();
    };
    return me;
  }
  const DIVE = 1.43 * TAU,
    she = jumper({ lane: 0.1, land: HAY + 0.32, side: 1, wait: [START, 0.1] }),
    her = jumper({ lane: -0.14, land: HAY - 0.4, side: -1, wait: [START - 0.85, -0.2] }),
    sis = { mode: null, leave: false, stepSister: dt => stepSis(Math.min(dt, 0.05)) };

  /* ---------------- the go ---------------- */
  let again = false, // (tapped: a go as soon as she can)
    due = false, // (her sister still has to go over this pile)
    since = 0, // (how long ago she started)
    idle = 0,
    watching = 0,
    away = null, // (where she was sent to in the middle of it)
    last = 0; // (how long the last go took, until she stood at the start again)
  // (where she is sent when she lets go. Not in the toy's own step: the stage forgets every walk that is begun in there)
  let bound = null;
  const release = to => {
    she.free();
    S.stopPlay();
    away = null;
    again = false;
    bound = to || null;
  };
  const ray = new THREE.Raycaster(),
    lawn = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y);
  const toy = {
    // (the lane's middle, in the place's own picture: it neither comes closer nor goes to and fro with her)
    look: [wx - 0.1, wz],
    at: () => [girl.x, girl.z],
    get walks() {
      return she.mode === 'heen' || she.mode === 'aan';
    },
    get off() {
      return she.mode ? () => (she.stands() ? release() : (away = [])) : null;
    },
    /** something else that answers a tap: she lets go of this, and it gets its tap */
    lets(o) {
      if (o === hit || o === spare || !she.stands() || [girl, S.zus()].includes(o.userData.fig)) return false;
      release();
      return true;
    },
    touch(d, cx, cy) {
      ray.setFromCamera(new THREE.Vector2((cx / innerWidth) * 2 - 1, 1 - (cy / innerHeight) * 2), S.camera);
      const p = ray.ray.intersectPlane(lawn, new THREE.Vector3()),
        // (either girl, wherever she is just then, the run-up, the pile and the hay)
        here =
          d < 40 ||
          ray.intersectObjects([lane, spare, girl.mesh, ...(sis.mode ? [S.zus().mesh] : [])]).length ||
          (p && Math.abs(p.x - wx) < 3.6 && Math.abs(p.z - wz) < 0.9);
      if (here || !p) {
        away = null;
        again = true;
        she.poke();
        her.poke();
      } else {
        again = false;
        away = [p.x, p.z];
        if (she.stands()) release(away);
      }
      return true;
    },
    step(dt, inp) {
      dt = Math.min(dt, 0.05);
      if (inp.act) again = true;
      if (inp.x || inp.y) away = away || [];
      // (her unicorn looks on from beside the bales that are left)
      const uni = S.uni;
      if (!uni.away && !uni.busy) {
        if (!watching) S.leap(wx - 1.8, wz - 1.75);
        watching += dt;
        // (there: it stays, and does not come after her)
        if (watching > 0.3 && Math.hypot(uni.x - wx + 1.8, uni.z - wz + 1.75) < 0.12 ? !uni.lift : watching > 1.6) {
          uni.busy = true;
          uni.walking = false;
          uni.view = 'side';
          uni.face = 1;
        }
      }
      since += dt;
      she.quick = again;
      const was = she.mode;
      she.step(dt);
      if (!she.stands()) idle = 0;
      else if (!['heen', 'klaar'].includes(was)) {
        used = true;
        tidy = 0;
      }
      if (was === 'heen' && she.mode === 'klaar' && since < 20) last = since;
      if (away && she.stands()) return release(away.length ? away : null);
      if (she.mode !== 'klaar') return;
      idle += dt;
      if (again && !used && settled() && her.past()) {
        again = false;
        due = true;
        since = idle = 0;
        she.go(stage);
      } else if (idle > 3) release();
    }
  };
  const begin = () => {
    if (S.playing() || she.mode) return;
    for (const p of POSES) LATER.push(() => girl.prime(0, p), () => S.zus()?.prime(0, p));
    // (heard and felt at once, however far she still has to come)
    sfx.rustle();
    if (!used && settled()) send(bales[0], PILES[0][0], { d: 0.22, h: stage ? 0 : 0.1 });
    const start = () => {
      if (S.playing() || she.mode) return;
      S.play(toy);
      again = true;
      away = null;
      since = idle = watching = 0;
      she.take(girl);
      she.back();
      sis.leave = false;
      if (mine(S, sis) && sis.mode) return;
      if (!come(S, sis, [wx + START - 2.2, wz - 0.2])) return;
      her.take(S.zus());
      sis.mode = 'komt';
    };
    const lx = girl.x - wx,
      lz = girl.z - wz;
    if (!S.riding() && Math.abs(lx) < 4.5 && lz > (lx > -1 && lx < 0 ? -1.1 : -2) && lz < 2) start();
    else S.walkThen(wx + START, wz + 0.1, start, 0.9);
  };
  function stepSis(dt) {
    if (!sis.mode) return;
    if (!mine(S, sis)) {
      her.free();
      sis.mode = null;
      due = false;
      return;
    }
    const zs = S.zus();
    if (sis.mode === 'komt') {
      if (sis.leave && !due) {
        home(S, sis, -1);
        sis.mode = null;
        return;
      }
      if (run(zs, wx + START - 0.85, wz - 0.2, dt, 4)) {
        sis.mode = 'speelt';
        her.mode = 'klaar';
        her.t = 0;
        zs.view = 'side';
        zs.face = 1;
      }
      return;
    }
    her.quick = again;
    her.step(dt);
    if (her.mode === 'klaar') {
      if (due && since > 0.5) {
        due = false;
        her.go(stage);
      } else if (sis.leave) {
        her.free();
        home(S, sis, -1);
        sis.mode = null;
      }
    }
  }
  const hitBox = (w, h, d, px, pz) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
    m.position.set(x + px, y + h / 2, z + pz);
    S.root.add(m);
    return m;
  };
  const hit = hitBox(4.2, 0.9, 1.2, 0.9, 0),
    spare = hitBox(0.9, 0.8, 0.6, -0.5, -1.6),
    // (all of it, for a tap while she plays)
    lane = hitBox(7.0, 0.9, 1.4, -0.2, 0);
  S.tap(hit, begin, 'strosprong');
  S.tap(spare, begin);
  let quiet = 0;
  return {
    toy,
    state: () => ({
      mode: she.mode,
      t: +she.t.toFixed(2),
      stage,
      settled: settled(),
      done: she.done,
      last: +last.toFixed(2),
      since: +since.toFixed(2),
      heap: +hay.heap(0).toFixed(2),
      at: [wx, wz],
      sister: { here: mine(S, sis), mode: her.mode || sis.mode, done: her.done },
      // (for the test: which drawing each girl shows, and where the middle of it is)
      cards: [girl, S.zus()].map(f => {
        const v = f.mesh.localToWorld(new THREE.Vector3(0, f.H * 0.45, 0));
        const p = v.clone().project(S.camera);
        return [f.drawnPose, v.x, v.y, f.x, f.z, Math.round(((p.x + 1) / 2) * innerWidth), Math.round(((1 - p.y) / 2) * innerHeight)];
      })
    }),
    step(e) {
      const dt = Math.min(e.dt, 0.05);
      stepBales(dt);
      hay.step(e);
      if (bound) {
        const to = bound;
        bound = null;
        if (!S.playing()) S.walkThen(...to, () => {});
      }
      // (stopped from outside: she is on her feet)
      if (she.mode && S.playing() !== toy) she.free();
      if (sis.mode && !mine(S, sis)) stepSis(0);
      // both over it: the next pile. (Her sister far off still: this one she misses)
      if (used && she.past()) {
        const zs = S.zus();
        if (due && (!sis.mode || (sis.mode === 'komt' && Math.hypot(zs.x - wx - START, zs.z - wz) > 4))) due = false;
        if (!due && her.past()) arrange((stage + 1) % 4);
      }
      // the hay comes back into its heap while nobody is in it
      if (S.playing() === toy || quiet < 4) {
        if (she.past() && her.past() && (tidy += dt) > 0.5) {
          tidy = 0;
          if (hay.gather(0, 6, 1.7) > 25) sfx.rustle(0.4);
        }
      }
      if (S.playing() === toy) quiet = 0;
      else {
        quiet += dt;
        // (her sister stays a moment, in case)
        if (quiet > 5 && sis.mode) sis.leave = true;
        if ((stage || used) && settled() && quiet > 6 && Math.hypot(girl.x - wx, girl.z - wz) > 10) {
          stage = 0;
          used = false;
          bales.forEach((b, i) => set(b, PILES[0][i]));
        }
      }
    }
  };
}
