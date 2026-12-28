// How they go about in the ball bath (fair-bath.js) when a tap sends them somewhere in it: every time another way.
//   hop      out of the balls and in again, like a frog
//   crawl    swimming, her face up ahead, arm over arm
//   back     on her back, looking at the sky, her feet kicking balls up behind her
//   roll     head over heels, curled up
//   dive     head first into them and gone: a heap of balls wanders to where she tapped, and up she pops with a ball on her head
//   throw    she stays where she is, digs up a ball and throws it to where the finger was. Is her sister in there, one comes back
// Towards us or away from us only what looks right from there: hop, crawl, dive, throw. A finger held down and the stick wade as
// ever, and so does a tap close by. No way twice running, and all of them before any comes back. Her sister picks her own, when she comes after her.
// The stage walks them; here is only how it looks, how fast it goes and what the balls do.
import { KID, kidPoints } from './kids.js';
import { LATER } from './kit.js';
import { middleOf } from './somersault.js';

const TAU = Math.PI * 2,
  // how fast she walks on the lawn (paper.js), and how high the balls come
  WALKS = 2.3,
  TOP = 0.36,
  WAYS = ['hop', 'crawl', 'back', 'roll', 'dive', 'throw'],
  clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  mix = (a, b, k) => a + (b - a) * k,
  ease = v => {
    const k = clamp(v);
    return k * k * (3 - 2 * k);
  };

/** `pit`: { mid: [x, z] in the world, far(x, z): 1 at its edge, R: a ball, WADE, deep(f), splash(x, z, how hard), stir(x, z, how hard),
 *  grab(x, z): a ball there or -1, keep(i, x, y, z), let(i, v) } (from its middle, but for `mid`) */
export function bathMoves(S, pit) {
  const { girl, sfx } = S,
    [wx, wz] = pit.mid,
    // what each is doing: { kind, t, ... }; and besides that { goal: the last spot a move was chosen for, bag, last }
    now = new Map(),
    about = new Map(),
    shoulder = f => ((f.h - KID[f.kid].neck - 10) / f.h) * f.H,
    of = f => {
      if (!about.has(f)) about.set(f, { goal: null, bag: [], last: null });
      return about.get(f);
    };
  let force = null;
  const full = () => S.hands.busy(null) || !!S.food.held(),
    BESIDE = 0.85;
  /** a tap on her sister, or on where her sister is going: beside her, on the side she comes from. null: it is clear */
  const beside = (f, gx, gz) => {
    const z = S.zus();
    if (f !== girl || !z?.out) return null;
    const [x, y] = (z.walking && z.way?.goal) || [z.x, z.z],
      d = Math.hypot(gx - x, gz - y);
    if (d >= BESIDE - 0.05 || pit.far(x - wx, y - wz) > 1) return null;
    const l = Math.hypot(f.x - x, f.z - y);
    if (l < 0.3) return null;
    const at = [x + ((f.x - x) / l) * BESIDE, y + ((f.z - y) / l) * BESIDE];
    return pit.far(at[0] - wx, at[1] - wz) < 0.95 ? at : null;
  };

  /** her card in this very frame, all of it */
  const place = (f, { pose = null, frame = 0, view = 'side', back = false, lift = 0, sink = 0, lean = 0, pivot = 0 }) => {
    f.acting = { view, frame, back };
    f.g.position.y += lift - (f.lift || 0) + pivot - (f.pivot || 0);
    [f.lift, f.pivot, f.lean, f.sink, f.poseName] = [lift, pivot, lean, sink, pose];
    f.mesh.position.y = -pivot;
    f.g.rotation.z = lean;
    f.bob = f.tilt = 0;
    f.setFrame(frame, view);
    f.pose.position.y = f.hop - sink;
    f.pose.rotation.z = 0;
    f.mesh.scale.x = view === 'side' ? f.face * (back ? -1 : 1) : 1;
  };
  const drop = f => {
    const m = now.get(f);
    if (!m) return;
    now.delete(f);
    if (m.ball >= 0) pit.let(m.ball, [0, 0.4, 0.3]);
    place(f, { view: f.view, sink: f.sink > 0 && !m.under ? f.sink : pit.deep(f) });
    f.acting = null;
  };

  const choose = (f, m, d) => {
    const q = of(f),
      fits = w =>
        (m.side || (w !== 'back' && w !== 'roll')) &&
        (w === 'hop' || d > 1.1) &&
        // (with something in her hands or on her arm only what keeps her upright)
        (w === 'hop' || f !== girl || !full()) &&
        (w !== 'throw' || (f === girl && (q.last || force) && !full()));
    if (force && fits(force)) return force;
    if (d < 0.6) return null;
    for (let n = 0; n < 2; n++) {
      const i = q.bag.findIndex(w => w !== q.last && fits(w));
      if (i >= 0) return (q.last = q.bag.splice(i, 1)[0]);
      // (all of them have been, or none of those left will do: a new round, in another order)
      q.bag = WAYS.map(w => [Math.random(), w])
        .sort((a, b) => a[0] - b[0])
        .map(w => w[1]);
    }
    return 'hop';
  };

  /* ---------------- one step of each: true when it is over. `d`: how far it still is; `stop`: she is there, or wants to go elsewhere ---------------- */
  const every = (m, secs, dt) => {
    m.beat = (m.beat || 0) + dt;
    if (m.beat < secs) return false;
    m.beat -= secs;
    return true;
  };
  const lying = (f, m, dt, d, stop) => {
    const back = m.kind === 'back',
      deep = pit.deep(f);
    m.k = clamp((m.k || 0) + (stop ? -dt : dt) / 0.4);
    const e = ease(m.k);
    m.pace = mix(pit.WADE, back ? 0.62 : 0.78, e);
    m.long = m.side ? 0.4 * e : 0;
    place(f, {
      pose: back ? 'rug' : 'swim',
      frame: 1 + (Math.floor(m.t * 13) % 12),
      view: m.view,
      back,
      lift: (m.side ? TOP + (back ? 0.12 : 0.05) : 0.14) * e,
      sink: mix(deep, shoulder(f), e),
      lean: m.side ? -m.dir * (back ? 1.36 : 1.28) * e : 0
    });
    // (her hands go in ahead of her; on her back her feet kick behind her)
    const x = f.x - wx,
      z = f.z - wz;
    if (e > 0.6 && every(m, back ? 0.24 : 0.42, dt)) {
      pit.stir(x + m.ux * (back ? -0.7 : 0.6), z + m.uz * (back ? -0.7 : 0.6), back ? 0.34 : 0.26);
      if ((m.beats = (m.beats || 0) + 1) % (back ? 4 : 2) === 0) sfx.rustle(0.6);
    }
    return stop && m.k <= 0;
  };
  const roll = (f, m, dt, d) => {
    if (!m.n) m.n = clamp(Math.round(d / 2), 1, 3);
    const mid = middleOf(f),
      T = 1.15 * m.n + 0.25,
      u = clamp(m.t / T),
      curl = Math.min(m.t, T - m.t),
      e = ease(curl / 0.26);
    m.pace = clamp(d / Math.max(0.3, T - m.t) / WALKS, 0.2, 1);
    m.long = 0;
    place(f, {
      pose: curl < 0.08 ? null : curl < 0.16 ? 'rol1' : curl < 0.24 ? 'rol2' : 'rol3',
      lift: mix(-pit.deep(f), TOP + 0.12 - mid, e),
      pivot: mid,
      lean: -m.dir * TAU * m.n * mix(u, ease(u), 0.7)
    });
    if (e > 0.5 && every(m, 0.2, dt)) pit.stir(f.x - wx + m.ux * 0.3, f.z - wz + m.uz * 0.3, 0.3);
    if (u < 1) return false;
    sfx.giggle();
    return true;
  };
  const DOWN = 0.18,
    AIR = 0.66;
  /** sinking through her knees, up and away: how high her feet are (below 0: in the balls) */
  const spring = (f, m, d, high) => {
    const deep = pit.deep(f);
    if (m.t < DOWN) {
      m.pace = 0.12;
      return -deep - 0.14 * ease(m.t / DOWN);
    }
    if (!m.off) {
      m.off = true;
      const steps = m.kind === 'hop' ? Math.max(1, Math.round(d / 1.5)) : 1;
      m.pace = clamp(d / steps / AIR / WALKS, 0.15, m.kind === 'hop' ? 1.25 : 0.9);
      sfx.hop();
      pit.stir(f.x - wx, f.z - wz, 0.34);
    }
    const k = (m.t - DOWN) / AIR;
    // (from down in the balls up over them, and with her feet on top of them she is where the next thing begins)
    return mix(-deep - 0.14, 0, Math.min(1, k * 2.4)) + 4 * high * k * (1 - k);
  };
  const hop = (f, m, dt, d, stop) => {
    const deep = pit.deep(f),
      over = m.t - DOWN - AIR;
    let y;
    if (over < 0) y = spring(f, m, d, 0.6);
    else {
      if (!m.down) {
        m.down = true;
        pit.splash(f.x - wx, f.z - wz, 0.44);
      }
      m.pace = 0.12;
      y = over < 0.1 ? -(deep + 0.2) * (over / 0.1) : -deep - 0.2 * (1 - ease((over - 0.1) / 0.22));
    }
    place(f, { pose: m.t < DOWN || over > 0.14 ? null : 'up', view: m.view, sink: Math.max(0, -y), lift: Math.max(0, y) });
    if (over < 0.34) return false;
    if (stop || d < 0.45) return true;
    [m.t, m.off, m.down] = [0, false, false];
    return false;
  };
  const GONE = 1.5;
  const dive = (f, m, dt, d, stop) => {
    const deep = pit.deep(f),
      mid = middleOf(f),
      fly = m.t - DOWN,
      x = f.x - wx,
      z = f.z - wz;
    if (!m.under && !m.up) {
      const k = clamp(fly / AIR),
        y = spring(f, m, Math.min(d, 1.3), 0.5),
        // (over the top she tips, and goes in along the way she looks)
        tip = m.side ? ease((k - 0.25) / 0.7) : 0,
        into = Math.max(0, fly - AIR * 0.8),
        low = into * 5.4;
      if (into > 0 && !m.down) {
        m.down = true;
        pit.splash(x + m.ux * 0.4 * tip, z + m.uz * 0.4 * tip, 0.5);
      }
      place(f, { pose: m.t < DOWN ? null : m.side && k > 0.2 ? 'duik' : 'up', view: m.view, lift: y - low, pivot: mid, lean: -m.dir * 2.0 * tip });
      if (y - low > -GONE) return false;
      m.under = 0.001;
      sfx.rustle(1);
    }
    if (m.under) {
      // (nothing of her to be seen, only the heap that goes along over her)
      m.under += dt;
      m.pace = 0.9;
      place(f, { view: m.view, lift: -GONE - 0.2 });
      if (every(m, 0.09, dt)) pit.stir(x, z, 0.3);
      if (m.under < 0.55 || (!stop && d > 0.2 && m.under < 3)) return false;
      m.under = 0;
      m.up = m.t;
      m.ball = pit.grab(x, z);
      pit.splash(x, z, 0.5);
      sfx.giggle();
    }
    const t = m.t - m.up,
      y = t < 0.22 ? mix(-GONE, 0.02, 1 - (1 - t / 0.22) ** 2) : mix(0.02, -deep, ease((t - 0.22) / 0.4));
    m.pace = 0;
    place(f, { pose: t < 0.75 ? 'up' : null, view: 'front', sink: t < 0.22 ? 0 : Math.max(0, -y), lift: t < 0.22 ? y : Math.max(0, y) });
    if (m.ball >= 0) {
      f.g.updateMatrixWorld(true);
      const p = f.point(kidPoints(f.kid, 'front', 'stand').top, 0.03);
      if (t < 1.5 && !(m.fresh && t > 0.5)) pit.keep(m.ball, p.x - wx, p.y + pit.R * 0.8, p.z - wz);
      else {
        // (she looks up at it, and off it rolls)
        pit.let(m.ball, [m.dir * 0.9, 0.7, 0.5]);
        m.ball = -1;
        sfx.pop();
      }
    }
    return t > 0.65 && !(m.ball >= 0);
  };
  const HOLD = 0.75,
    THROWN = 1.0;
  const toss = (f, m, dt) => {
    const t = m.t,
      gone = t > THROWN,
      // (she climbs up on them for it, else nobody sees what she has in her hands; and sinks in again)
      up = ease((t - HOLD * 0.4) / 0.35) * (1 - ease((t - THROWN - 0.25) / 0.3)),
      deep = pit.deep(f) * (1 - 0.7 * up),
      // (down for it, up with it, and a little back before she throws)
      bow = Math.sin(clamp(t / HOLD) * Math.PI) * 0.16,
      swing = t < HOLD ? 0 : gone ? -0.13 * (1 - ease((t - THROWN) / 0.5)) : 0.13 * ease((t - HOLD) / (THROWN - HOLD));
    m.pace = 0;
    place(f, { pose: gone ? 'gooi1' : 'gooi0', sink: deep + bow, lean: m.dir * swing });
    if (m.ball === undefined && t > HOLD * 0.45) {
      m.ball = pit.grab(f.x - wx + m.dir * 0.4, f.z - wz + 0.1);
      sfx.rustle(0.5);
    }
    if (m.ball >= 0) {
      f.g.updateMatrixWorld(true);
      // (behind her card: her hands lie on it)
      const [hx, hy] = kidPoints(f.kid, 'side', gone ? 'gooi1' : 'gooi0').hold,
        p = f.point([hx + 22, hy + 2], -0.03),
        at = [p.x - wx, p.y, p.z - wz];
      if (!gone) pit.keep(m.ball, ...at);
      else {
        const d = Math.hypot(m.to[0] - at[0], m.to[1] - at[2]),
          T = clamp(0.5 + d * 0.09, 0.55, 1);
        pit.keep(m.ball, ...at);
        pit.let(m.ball, [((m.to[0] - at[0]) / T) * 1.08, (0.1 - at[1] + 4.9 * T * T) / T, ((m.to[1] - at[2]) / T) * 1.08]);
        m.ball = -1;
        m.lands = t + T;
        sfx.hop();
      }
    }
    if (m.lands && t > m.lands) {
      m.lands = 0;
      pit.splash(...m.to, 0.42);
      m.after?.();
    }
    return t > THROWN + 0.55 && !m.lands;
  };
  const HOW = { hop, crawl: lying, back: lying, roll, dive, throw: toss };

  const start = (f, kind, gx, gz) => {
    const x = gx - f.x,
      z = gz - f.z,
      l = Math.hypot(x, z) || 1,
      yaw = S.camYaw(),
      right = (x * Math.cos(yaw) - z * Math.sin(yaw)) / l,
      m = { kind, t: 0, ux: x / l, uz: z / l, side: Math.abs(right) > 0.5, dir: right < 0 ? -1 : 1, pace: pit.WADE };
    m.view = m.side ? 'side' : x * Math.sin(yaw) + z * Math.cos(yaw) > 0 ? 'front' : 'back';
    if (kind !== undefined) return m;
    m.kind = choose(f, m, l);
    return m.kind ? m : null;
  };
  /** her sister throws one back, beside her */
  let back = null;
  const answer = dt => {
    if (!back || (back.t -= dt) > 0) return;
    const z = S.zus();
    back = null;
    if (!z?.out || now.has(z) || z.walking || pit.far(z.x - wx, z.z - wz) > 0.9) return;
    const s = z.x < girl.x ? -1 : 1,
      to = [girl.x - wx + s * 0.5, girl.z - wz + 0.12],
      m = start(z, 'throw', girl.x, girl.z);
    if (pit.far(...to) > 0.95) return;
    m.to = to;
    m.after = () => {
      if (!now.has(girl)) girl.hopV = 1.7;
      sfx.giggle();
    };
    now.set(z, m);
  };

  return {
    /** one frame of somebody in the pit, or on the way out of it (`inn` false). What she does, or null: she wades */
    step(f, dt, inn) {
      const q = of(f),
        her = f === girl;
      if (!inn) {
        drop(f);
        q.goal = null;
        return null;
      }
      const goal = her ? S.goal() : f.walking ? f.way?.goal || null : null,
        inside = !!goal && pit.far(goal[0] - wx, goal[1] - wz) < 0.97,
        // (a finger that stays down steers her: no new way for that)
        moved = !!goal && !!q.goal && her && Math.hypot(goal[0] - q.goal[0], goal[1] - q.goal[1]) > (goal[2] ? 0.8 : 0.05),
        fresh = !!goal && !goal[2] && (!q.goal || moved),
        d = goal ? Math.hypot(goal[0] - f.x, goal[1] - f.z) : 0;
      let m = now.get(f);
      // (a slow finger is a tap too: she goes on to where it was)
      if (!goal && her && m && m.kind !== 'throw' && !m.again && m.t < 0.8 && !S.pushing().some(Boolean) && Math.hypot(q.goal[0] - f.x, q.goal[1] - f.z) > 0.5) {
        m.again = true;
        S.walkThen(q.goal[0], q.goal[1], () => {});
        return m;
      }
      if (!goal && !m) q.goal = null;
      if (!m && fresh && inside && pit.far(f.x - wx, f.z - wz) < 0.92 && f.sink > pit.deep(f) * 0.7) {
        const at = beside(f, goal[0], goal[1]);
        if (at) {
          // (a new goal, and with that a way to it in the next frame)
          S.goal(null);
          S.walkThen(...at, () => {});
          q.goal = null;
          return null;
        }
        q.goal = goal;
        m = start(f, undefined, ...goal);
        if (m) {
          now.set(f, m);
          if (m.kind === 'throw') {
            m.to = [goal[0] - wx, goal[1] - wz];
            m.after = () => (back = { t: 0.5 });
            S.goal(null);
          }
        }
      } else if (m) m.fresh = (moved && m.kind !== 'throw') || (!!goal && !inside);
      if (!m) return null;
      m.t += dt;
      if (m.side) f.face = m.dir;
      const stop = !goal || m.fresh;
      const over = HOW[m.kind](f, m, dt, d, stop);
      // (on her way out: first on her feet, then over the cushion)
      if (goal && !inside && pit.far(f.x - wx, f.z - wz) > 0.9) m.pace = 0.04;
      if (!over) return m;
      drop(f);
      // (a good way to go still: something else for the rest of it)
      if (goal && !goal[2] && inside && d > 1.2) q.goal = null;
      return null;
    },
    answer,
    /** the drawings made ahead, for whoever is out */
    ready(kids) {
      for (const f of kids) {
        const see = (i, p, v) => LATER.push(() => f.kid && f.prime(i, p, v));
        for (const p of ['rol1', 'rol2', 'rol3', 'gooi0', 'gooi1', 'duik', 'sprong', 'up']) see(0, p);
        for (const v of ['front', 'back']) see(0, 'up', v);
        for (let i = 1; i <= 12; i++) {
          see(i, 'swim');
          see(i, 'rug');
        }
      }
    },
    busy: f => now.has(f),
    /** for the tests: only this one from now on (null: as it comes) */
    only: w => (force = w),
    state: () => [...now].map(([f, m]) => [f.kid, m.kind, +m.t.toFixed(2)])
  };
}
