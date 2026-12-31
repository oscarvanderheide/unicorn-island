// The trampoline on the meadow (Oscar: "a trampoline in the meadow would be nice. with some nice physics where they cannot
// just jump up and down but also a bit to the sides"). A round paper trampoline: a padded ring in candy colours, a mat
// that really gives where she lands, six legs.
//   on           a tap: she climbs on and starts bouncing, small
//   higher       a push (any: the stick, a key, a tap anywhere) just as she lands and the mat throws her higher; let it be and
//                every bounce is a little lower. High enough and she does a somersault, rolled up in a ball
//   sideways     steer while she is in the air (the stick, the arrows, a finger held beside her): she drifts that way. The
//                mat is a bowl: landing off the middle it throws her back towards it, and the further out, the harder
//   off          bounce too far out and she flies off over the edge, onto the grass with a tumble. Or the button: at
//                the next landing she climbs off
//   her sister   (Oscar: "more moments where both girls are doing something") comes running and climbs on from the other
//                side; she bounces too, across the mat from her, about as high as she does. The mat is one: whoever lands
//                while the other is down in it throws her up, extra high, with a giggle (and a somersault, if she is high
//                already). When she gets off, her sister has one last bounce and runs home
import { THREE, paper, slab, clamp } from './kit.js';
import { somersault, readySomersault } from './somersault.js';
import { come, mine, run, home } from './sister.js';

const m3 = (geo, col, o) => {
  const m = new THREE.Mesh(geo, paper(col, o));
  m.castShadow = m.receiveShadow = true;
  return m;
};
const R = 1.25,
  TOP = 0.5,
  G = 14; // (radius of the mat, its height, gravity as everywhere in the game)

export function trampoline(S, x, y, z) {
  const { girl, sfx } = S,
    g = new THREE.Group();
  g.position.set(x, y, z);
  S.root.add(g);
  const [wx, wz] = S.at([x, z]);
  // the mat: a disc whose middle gives (its points are moved every frame), the pad round it, the legs
  const matGeo = new THREE.CircleGeometry(R, 40, 0, Math.PI * 2);
  matGeo.rotateX(-Math.PI / 2);
  const mat = new THREE.Mesh(matGeo, paper('#5f6f9a', { side: THREE.DoubleSide }));
  mat.position.y = TOP;
  mat.receiveShadow = true;
  mat.userData.live = true;
  g.add(mat);
  const base = matGeo.attributes.position.array.slice();
  const COLS = ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea', '#f2b56b', '#9ed9a0'];
  // the pad: twelve flat cushions of card, one per colour in turn, each a trapezoid laid round the mat with a hair of a gap
  // between them (folded card, not a smooth ring: Oscar, 2026-12-01, "just do it all")
  for (let i = 0; i < 12; i++) {
    const a0 = (i * Math.PI * 2) / 12 + 0.012,
      a1 = ((i + 1) * Math.PI * 2) / 12 - 0.012,
      r0 = R - 0.01,
      r1 = R + 0.21,
      col = paper(COLS[i % COLS.length]),
      p = slab(
        [
          [Math.cos(a0) * r0, Math.sin(a0) * r0],
          [Math.cos(a0) * r1, Math.sin(a0) * r1],
          [Math.cos(a1) * r1, Math.sin(a1) * r1],
          [Math.cos(a1) * r0, Math.sin(a1) * r0]
        ],
        TOP + 0.1,
        0.15,
        col,
        col
      );
    g.add(p);
  }
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2,
      l = m3(new THREE.CylinderGeometry(0.035, 0.04, TOP, 6), '#7a7f9a');
    l.position.set(Math.cos(a) * (R + 0.05), TOP / 2, Math.sin(a) * (R + 0.05));
    g.add(l);
  }
  // a little step to climb on by, at the front
  {
    const st = m3(new THREE.BoxGeometry(0.4, 0.22, 0.26), '#c79a66');
    st.position.set(0, 0.11, R + 0.32);
    g.add(st);
  }
  S.solid({ x, z, r: R + 0.1 });

  const sis = {
    mode: null,
    t: 0,
    px: 0,
    pz: 0,
    h: 0,
    vy: 0,
    want: 0.7,
    dip: 0,
    flip: 0,
    flipDur: 1,
    boost: 0,
    leave: false,
    from: null,
    bounces: 0,
    flips: 0,
    thrown: 0,
    threw: 0
  };
  let clock = 0,
    held = false,
    flipDur = 1,
    mode = null,
    t = 0,
    px = 0,
    pz = 0,
    vx = 0,
    vz = 0,
    h = 0,
    vy = 0,
    want = 0.7,
    press = -9,
    flip = 0,
    bounces = 0,
    best = 0,
    flips = 0,
    spun = false,
    offs = 0,
    dip = 0,
    leave = false,
    well = 0; // (how often she pushed just in time)
  const bend = (cx, cz, d, cx2 = 0, cz2 = 0, d2 = 0) => {
    const p = matGeo.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) {
      const dx = base[i] - cx,
        dz = base[i + 2] - cz,
        ex = base[i] - cx2,
        ez = base[i + 2] - cz2,
        edge = 1 - Math.min(1, Math.hypot(base[i], base[i + 2]) / R);
      p[i + 1] =
        -(d * Math.exp(-(dx * dx + dz * dz) / 0.35) + d2 * Math.exp(-(ex * ex + ez * ez) / 0.35)) *
        Math.min(1, edge * 2.2);
    }
    matGeo.attributes.position.needsUpdate = true;
  }; // (a second dip: her sister's)
  const toy = {
    look: [wx, wz],
    rate: 1.1,
    shot: { span: 10, tall: 7.5, rise: 0.26, riseTall: 0.4, ly: 0, dof: 0.6, range: 2.5, fx: 1, fz: 1, lag: 1 },
    at: () => [wx + px, wz + pz],
    get off() {
      return mode === 'air' || mode === 'mat' ? () => (leave = true) : null;
    },
    // (the hand taps as she lands: that is the moment. It stays until she has it)
    tip: {
      beat: () => (mode === 'mat' ? 1 : vy < 0 ? clamp(1 - (h - TOP) / 0.45, 0, 1) : clamp(1 - (h - TOP) / 0.25, 0, 1)),
      knows: () => well >= 3
    },
    step(dt, inp) {
      t += dt;
      clock += dt;
      const pushed = !!(inp.x || inp.y || inp.act);
      if ((pushed && !held) || inp.tap) press = clock;
      held = pushed; // (only a fresh push counts for the timing: a finger kept down is not a push every bounce)
      if (inp.act) leave = true;
      // (a quick tap is for going higher, wherever it is; a finger that stays down beside her steers)
      if (inp.held !== null && inp.held !== undefined && inp.held < 0.3) inp = { ...inp, x: 0, y: 0 };
      if (mode === 'on') {
        // up the step and onto the mat
        const k = Math.min(1, t / 0.45);
        px = 0;
        pz = (R + 0.35) * (1 - k);
        h = TOP + Math.sin(k * Math.PI) * 0.45 + TOP * 0 * k;
        girl.poseName = null;
        girl.view = 'back';
        if (k >= 1) {
          mode = 'air';
          vy = Math.sqrt(2 * G * want);
          h = TOP;
          t = 0;
          sfx.boing();
        }
      } else if (mode === 'air') {
        // in the air: gravity, and a little steering
        if (inp.x || inp.y) {
          vx += (inp.x || 0) * 3.2 * dt;
          vz += (inp.y || 0) * 2.4 * dt;
        }
        const sp = Math.hypot(vx, vz);
        if (sp > 2.4) {
          vx *= 2.4 / sp;
          vz *= 2.4 / sp;
        } // (left and right on the screen; up and down: away and near)
        vy -= G * dt;
        h += vy * dt;
        px += vx * dt;
        pz += vz * dt;
        best = Math.max(best, h - TOP);
        if (flip > 0) flip = Math.min(1, flip + dt / flipDur);
        const out = Math.hypot(px, pz);
        if (out > R + 0.15 && h < TOP + 0.4) {
          mode = 'fall';
          t = 0;
          return toy.step(0, inp);
        } // over the edge
        if (h <= TOP && vy < 0) {
          // she lands: the mat gives under her
          mode = 'mat';
          t = 0;
          dip = 0;
          h = TOP;
          bounces++;
          sfx.thud();
          flip = 0;
          if (sis.mode === 'mat') {
            sis.boost = 0.9;
            sis.thrown++;
          } // (her sister is down in the mat: she throws her up)
          // the mat is a bowl: off the middle it throws her back in, harder the further out; her own drift is damped
          vx = vx * 0.7 - px * 2.0;
          vz = vz * 0.7 - pz * 2.0;
        }
      } else if (mode === 'mat') {
        // down into the mat and out again
        const k = Math.min(1, t / 0.2);
        dip = Math.sin(k * Math.PI) * (0.12 + want * 0.06);
        h = TOP - dip;
        if (k >= 1) {
          const timed = clock - press < 0.32; // pushed just as she landed: higher; not: a little lower
          if (timed) well++;
          want = Math.max(0.45, Math.min(3.4, timed ? want * 1.08 + 0.45 : want * 0.82));
          if (leave) {
            mode = 'off';
            t = 0;
            leave = false;
            want = 0.7;
            return;
          }
          vy = Math.sqrt(2 * G * (want + boost));
          if (boost) {
            sfx.giggle();
            S.confetti(
              wx + px,
              y + TOP + 0.3,
              wz + pz,
              ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'],
              8,
              S.starGeo,
              1.8
            );
          }
          const big = want + boost > 2.4;
          boost = 0;
          mode = 'air';
          t = 0;
          sfx.boing();
          if (want > 1.8) S.confetti(wx + px, y + TOP, wz + pz, ['#f4a6c4', '#f2c65c', '#9ed9cf'], 4, S.starGeo, 1.4);
          if (big) {
            flip = 0.001;
            flipDur = (2 * vy) / G;
            flips++;
            if (want >= 3.3) S.coins.reward('trampoline', wx + px, y + h + 2, wz + pz);
          }
        }
      } else if (mode === 'off') {
        // she climbs off at the front
        const k = Math.min(1, t / 0.5),
          sx = px,
          sz = pz;
        px = sx + (0 - sx) * k;
        pz = sz + (R + 0.5 - sz) * k;
        h = TOP * (1 - k) + Math.sin(k * Math.PI) * 0.4;
        if (k >= 1) {
          mode = null;
          girl.lift = 0;
          girl.lean = 0;
          S.stopPlay();
          girl.x = wx;
          girl.z = wz + R + 0.55;
          sis.leave = true;
          return;
        }
      } else if (mode === 'fall') {
        // over the edge, down onto the grass, a tumble
        if (!toy.fall) {
          offs++;
          const d = Math.hypot(px, pz) || 1;
          toy.fall = { vx: (px / d) * 2.2, vz: (pz / d) * 2.2, vy: 2.5 };
          sfx.whoosh();
        }
        const f = toy.fall;
        f.vy -= G * dt;
        h += f.vy * dt;
        px += f.vx * dt;
        pz += f.vz * dt;
        flip = Math.min(1, flip + dt * 2);
        if (h <= 0) {
          toy.fall = null;
          mode = null;
          flip = 0;
          somersault(girl, null);
          girl.lift = 0;
          girl.lean = 0;
          S.stopPlay();
          sis.leave = true;
          if (mine(S, sis)) sfx.giggle();
          girl.x = wx + px;
          girl.z = wz + pz;
          girl.hopV = 2.6;
          sfx.thud();
          S.confetti(girl.x, y + 0.2, girl.z, ['#9ed9a0', '#c6ead8'], 8, undefined, 1.6);
          return;
        }
      }
      girl.x = wx + px;
      girl.z = wz + pz;
      girl.lift = h;
      if (flip > 0) {
        spun = true;
        somersault(girl, flip);
      } else {
        somersault(girl, null);
        girl.view = mode === 'air' && Math.abs(vx) > 0.4 ? 'side' : 'front';
        if (Math.abs(vx) > 0.2) girl.face = Math.sign(vx);
        girl.poseName = mode === 'air' && vy > 0 ? 'up' : null;
        girl.lean = 0;
      }
      bend(px, pz, mode === 'mat' ? dip : 0, sis.px, sis.pz, sis.mode === 'mat' ? sis.dip : 0);
      toy.look = [wx + px * 0.5, wz + pz * 0.5];
      // (as high as they bounce, the picture rises and widens with them: the somersault stays in it. By how high the bounce
      // goes, not by where she is now, or the picture would bob up and down)
      const up = Math.max(want, sis.mode ? sis.want : 0);
      toy.shot.ly = up * 0.72;
      toy.shot.span = 10 + up * 0.5;
      toy.shot.tall = 7.5 + up * 0.6;
    }
  };
  let rest = false;
  const climb = () => {
    if (S.playing() || mode) return;
    S.walkThen(
      wx,
      wz + R + 0.55,
      () => {
        if (S.playing()) return;
        mode = 'on';
        t = 0;
        want = 0.7;
        leave = false;
        flip = 0;
        S.play(toy);
        readySomersault(girl);
        if (S.zus()) readySomersault(S.zus());
        sfx.hop();
        sisCome();
      },
      0.7
    );
  };
  /* her sister on the mat: her own bounce (as high as the girl's, a little less), on the far side of the mat from her */
  let boost = 0; // (the girl's next bounce, thrown up by her sister)
  const SIDE = [wx + R + 0.5, wz + 0.2];
  const spot = () => {
    const d = Math.hypot(px, pz);
    return d < 0.35
      ? [px < 0 ? 0.55 : -0.55, -0.1]
      : [(-px / d) * Math.max(0.5, Math.min(0.8, d)), (-pz / d) * Math.max(0.5, Math.min(0.8, d)) * 0.8];
  };
  const sisCome = () => {
    if (mine(S, sis) && sis.mode) {
      sis.leave = false;
      return;
    } // (still on, or climbing off: she stays)
    const z0 = come(S, sis, [wx + R + 4.6, wz + 0.9]);
    if (!z0) return;
    Object.assign(sis, {
      mode: 'come',
      t: 0,
      leave: false,
      boost: 0,
      want: 0.7,
      flip: 0,
      dip: 0,
      px: R + 0.5,
      pz: 0.2,
      h: 0,
      vy: 0
    });
  };
  const stepSis = dt => {
    if (!sis.mode) return;
    const zs = S.zus();
    if (!mine(S, sis)) {
      sis.mode = null;
      sis.dip = 0;
      return;
    }
    sis.t += dt;
    if (sis.mode === 'come') {
      if (sis.leave) {
        home(S, sis, 1);
        sis.mode = null;
        return;
      }
      if (run(zs, SIDE[0], SIDE[1], dt)) {
        sis.mode = 'climb';
        sis.t = 0;
      } else return;
    }
    if (sis.mode === 'climb') {
      const k = Math.min(1, sis.t / 0.45),
        [tx, tz] = spot();
      sis.px = R + 0.5 + (tx - R - 0.5) * k;
      sis.pz = 0.2 + (tz - 0.2) * k;
      sis.h = TOP * k + Math.sin(k * Math.PI) * 0.45;
      if (k >= 1) {
        if (sis.leave) {
          sis.mode = 'off';
          sis.t = 0;
        } else {
          sis.mode = 'air';
          sis.t = 0;
          sis.vy = Math.sqrt(2 * G * sis.want);
          sis.h = TOP;
          sfx.boing();
        }
      }
    } else if (sis.mode === 'air') {
      const [tx, tz] = spot();
      sis.px += (tx - sis.px) * Math.min(1, dt * 2.5);
      sis.pz += (tz - sis.pz) * Math.min(1, dt * 2.5);
      sis.vy -= G * dt;
      sis.h += sis.vy * dt;
      if (sis.flip > 0) sis.flip = Math.min(1, sis.flip + dt / sis.flipDur);
      if (sis.h <= TOP && sis.vy < 0) {
        sis.mode = 'mat';
        sis.t = 0;
        sis.dip = 0;
        sis.h = TOP;
        sis.flip = 0;
        sis.bounces++;
        sfx.thud();
        if (mode === 'mat') {
          boost = 0.9;
          sis.threw++;
        }
      }
    } // (she lands while the girl is down in the mat: up the girl goes)
    else if (sis.mode === 'mat') {
      const k = Math.min(1, sis.t / 0.2);
      sis.dip = Math.sin(k * Math.PI) * (0.12 + sis.want * 0.06);
      sis.h = TOP - sis.dip;
      if (k >= 1) {
        if (sis.leave) {
          sis.mode = 'off';
          sis.t = 0;
          sis.dip = 0;
        } else {
          sis.want += (Math.max(0.6, want * 0.9) - sis.want) * 0.6;
          const w = sis.want + sis.boost;
          sis.vy = Math.sqrt(2 * G * w);
          sis.mode = 'air';
          sis.t = 0;
          sfx.boing();
          if (sis.boost) {
            sfx.giggle();
            S.confetti(
              wx + sis.px,
              y + TOP + 0.3,
              wz + sis.pz,
              ['#f4a6c4', '#f2c65c', '#9ed9cf', '#bba6ea'],
              8,
              S.starGeo,
              1.8
            );
          }
          sis.boost = 0;
          if (w > 2.2) {
            sis.flip = 0.001;
            sis.flipDur = (2 * sis.vy) / G;
            sis.flips++;
          }
        }
      }
    } else if (sis.mode === 'off') {
      const k = Math.min(1, sis.t / 0.5);
      if (!sis.from) sis.from = [sis.px, sis.pz];
      sis.px = sis.from[0] + (R + 0.5 - sis.from[0]) * k;
      sis.pz = sis.from[1] + (0.2 - sis.from[1]) * k;
      sis.h = TOP * (1 - k) + Math.sin(k * Math.PI) * 0.4;
      if (k >= 1 && !sis.leave) {
        sis.from = null;
        sis.mode = 'climb';
        sis.t = 0;
        return;
      } // (the girl got back on meanwhile: so does she)
      if (k >= 1) {
        sis.from = null;
        sis.mode = null;
        sis.dip = 0;
        zs.lift = 0;
        zs.lean = 0;
        zs.poseName = null;
        zs.x = SIDE[0];
        zs.z = SIDE[1];
        home(S, sis, 1);
        if (!S.playing()) bend(0, 0, 0);
        return;
      }
    }
    zs.x = wx + sis.px;
    zs.z = wz + sis.pz;
    zs.lift = sis.h;
    if (!S.playing()) bend(0, 0, 0, sis.px, sis.pz, sis.mode === 'mat' ? sis.dip : 0);
    if (sis.mode === 'air' && sis.flip > 0) {
      sis.spun = true;
      return somersault(zs, sis.flip);
    }
    somersault(zs, null);
    zs.lean = 0;
    zs.view = 'front';
    zs.face = Math.sign(girl.x - zs.x) || -1;
    zs.poseName = sis.leave || (sis.mode === 'air' && sis.vy > 0) ? 'up' : null; // (with the girl off the mat, never a pose of none in the air: the stage would put her down on the grass)
  };
  S.tap(g, climb, 'trampoline');
  return {
    passenger() {
      if (mode || sis.mode) return null;
      return {
        name: 'trampoline',
        radius: R,
        x: wx,
        y: y + TOP,
        z: wz,
        advance(a, dt) {
          if (mode || sis.mode) return false;
          const k = a.t % 1.1,
            u = Math.max(0, (k - 0.2) / 0.9);
          const dip = k < 0.2 ? 0.18 * Math.sin((Math.PI * k) / 0.2) : 0;
          bend(0, 0, dip);
          rest = false;
          if (k >= 0.2 && k - dt < 0.2 && S.where() === 'wei') S.sfx.boing();
          const n = Math.floor(a.t / 1.1);
          a.y = y + TOP - dip + 4 * u * (1 - u) * [0.8, 1.35, 1.85][n % 3];
          a.tilt = n % 3 === 2 ? Math.PI * 2 * u * u * (3 - 2 * u) : 0.15 * Math.sin(2 * Math.PI * u);
        }
      };
    },
    toy,
    state: () => ({
      mode,
      bounces,
      best: +best.toFixed(2),
      want: +want.toFixed(2),
      flips,
      flip,
      offs,
      at: [px, pz],
      sister: {
        here: mine(S, sis),
        mode: sis.mode,
        bounces: sis.bounces,
        flips: sis.flips,
        thrown: sis.thrown,
        threw: sis.threw,
        h: +sis.h.toFixed(2)
      }
    }),
    step({ dt }) {
      stepSis(dt);
      // (stopped from outside in the middle of a somersault: their cards stand on their feet again)
      // (only what was begun here: a somersault off the beach's diving board is not this one's to stop)
      if (spun && (!mode || S.playing() !== toy)) {
        spun = false;
        somersault(girl, null);
      }
      if (sis.spun && !sis.mode) {
        sis.spun = false;
        if (S.zus()) somersault(S.zus(), null);
      }
      if (!mode && !sis.mode && !rest) {
        bend(0, 0, 0);
        rest = true;
      } else if (mode || sis.mode) rest = false;
    }
  };
}
