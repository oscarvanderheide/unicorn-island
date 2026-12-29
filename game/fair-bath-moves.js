// How they go about in the ball bath (fair-bath.js) when a tap sends them somewhere in it: one of two ways, as it comes, and
// never three times running the same.
//   hop      out of the balls and in again, like a frog, one not as high as the other
//   dive     head first into them and gone: a heap of balls wanders to where she tapped, and up she pops with a ball on her head
// (Swimming, on her back, rolling and throwing were in it too, and did not look good.) The dive only from the side: towards us
// or away from us nobody sees that it is one. A finger held down and the stick wade as ever, and so does a tap close by. Her
// sister picks her own, when she comes after her. The stage walks them; here is only how it looks, how fast it goes and what
// the balls do.
import { kidPoints } from './kids.js';
import { LATER } from './kit.js';
import { middleOf } from './somersault.js';

// how fast she walks on the lawn (paper.js)
const WALKS = 2.3,
  clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  mix = (a, b, k) => a + (b - a) * k,
  ease = v => {
    const k = clamp(v);
    return k * k * (3 - 2 * k);
  };

/** `pit`: { mid: [x, z] in the world, far(x, z): 1 at its edge, R: a ball, WADE, deep(f), splash(x, z, how hard), stir(x, z, how hard),
 *  grab(x, z): a ball there or -1, keep(i, x, y, z, dt), let(i, v) } (from its middle, but for `mid`) */
export function bathMoves(S, pit) {
  const { girl, sfx } = S,
    [wx, wz] = pit.mid,
    // what each is doing: { kind, t, ... }; and besides that { goal: the last spot a move was chosen for, last, times: how often running }
    now = new Map(),
    about = new Map(),
    of = f => {
      if (!about.has(f)) about.set(f, { goal: null, last: null, times: 0 });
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
  const place = (f, { pose = null, frame = 0, view = 'side', lift = 0, sink = 0, lean = 0, pivot = 0 }) => {
    f.acting = { view, frame };
    f.g.position.y += lift - (f.lift || 0) + pivot - (f.pivot || 0);
    [f.lift, f.pivot, f.lean, f.sink, f.poseName] = [lift, pivot, lean, sink, pose];
    f.mesh.position.y = -pivot;
    f.g.rotation.z = lean;
    f.bob = f.tilt = 0;
    f.setFrame(frame, view);
    f.pose.position.y = f.hop - sink;
    f.pose.rotation.z = 0;
    f.mesh.scale.x = view === 'side' ? f.face : 1;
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
      // (with something in her hands only what keeps her upright)
      may = m.side && d > 1.1 && !(f === girl && full());
    if (d < 0.6 && !force) return null;
    let w = force || (Math.random() < 0.5 ? 'hop' : 'dive');
    if (!force && w === q.last && q.times > 1) w = w === 'hop' ? 'dive' : 'hop';
    if (!may) w = 'hop';
    q.times = w === q.last ? q.times + 1 : 1;
    return (q.last = w);
  };

  /* ---------------- one step of each: true when it is over. `d`: how far it still is; `stop`: she is there, or wants to go elsewhere ---------------- */
  const every = (m, secs, dt) => {
    m.beat = (m.beat || 0) + dt;
    if (m.beat < secs) return false;
    m.beat -= secs;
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
  const height = () => 0.5 + Math.random() * 0.3;
  const hop = (f, m, dt, d, stop) => {
    const deep = pit.deep(f),
      over = m.t - DOWN - AIR;
    let y;
    if (over < 0) y = spring(f, m, d, m.high);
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
    [m.t, m.off, m.down, m.high] = [0, false, false, height()];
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
      if (t < 1.5 && !(m.fresh && t > 0.5)) pit.keep(m.ball, p.x - wx, p.y + pit.R * 0.8, p.z - wz, dt);
      else {
        // (she looks up at it, and off it rolls)
        pit.let(m.ball, [m.dir * 0.9, 0.7, 0.5]);
        m.ball = -1;
        sfx.pop();
      }
    }
    return t > 0.65 && !(m.ball >= 0);
  };
  const HOW = { hop, dive };

  const start = (f, gx, gz) => {
    const x = gx - f.x,
      z = gz - f.z,
      l = Math.hypot(x, z) || 1,
      yaw = S.camYaw(),
      right = (x * Math.cos(yaw) - z * Math.sin(yaw)) / l,
      m = { t: 0, high: height(), ux: x / l, uz: z / l, side: Math.abs(right) > 0.5, dir: right < 0 ? -1 : 1, pace: pit.WADE };
    m.view = m.side ? 'side' : x * Math.sin(yaw) + z * Math.cos(yaw) > 0 ? 'front' : 'back';
    m.kind = choose(f, m, l);
    return m.kind ? m : null;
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
      if (!goal && her && m && !m.again && m.t < 0.8 && !S.pushing().some(Boolean) && Math.hypot(q.goal[0] - f.x, q.goal[1] - f.z) > 0.5) {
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
        m = start(f, ...goal);
        if (m) now.set(f, m);
      } else if (m) m.fresh = moved || (!!goal && !inside);
      if (!m) return null;
      m.t += dt;
      if (m.side) f.face = m.dir;
      const stop = !goal || m.fresh;
      const over = HOW[m.kind](f, m, dt, d, stop);
      // (on her way out: first on her feet, then over the cushion)
      if (goal && !inside && pit.far(f.x - wx, f.z - wz) > 0.9) m.pace = 0.04;
      if (!over) return m;
      drop(f);
      // (a good way to go still: another for the rest of it)
      if (goal && !goal[2] && inside && d > 1.2) q.goal = null;
      return null;
    },
    /** the drawings made ahead, for whoever is out */
    ready(kids) {
      for (const f of kids) {
        const see = (i, p, v) => LATER.push(() => f.kid && f.prime(i, p, v));
        for (const p of ['duik', 'sprong', 'up']) see(0, p);
        for (const v of ['front', 'back']) see(0, 'up', v);
      }
    },
    busy: f => now.has(f),
    /** for the tests: only this one from now on (null: as it comes) */
    only: w => (force = w),
    state: () => [...now].map(([f, m]) => [f.kid, m.kind, +m.t.toFixed(2)])
  };
}
