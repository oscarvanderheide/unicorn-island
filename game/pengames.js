// The little ones of the pasture play with her baby unicorn (docs/islands/wei.md, "Just to play"). No film and no button: she
// comes near the pasture on foot, and the baby leaps over the fence and plays with the lamb, the calf and the two
// piglets. She walks about as she likes meanwhile. The first time they have to meet: nose to nose with the lamb.
//   tag      round the ewe, the baby in front and all of them after her; she turns round, and runs after them
//   song     in a row: each hops and says something in turn, faster every time, and then all at once
//   leap     one after the other over the big pig in the mud. The last piglet does not make it
// Another game every time. A tap on one of them while they play: it hops and says something. She walks far away, gets on the
// unicorn, or evening falls, and the game is over: the baby leaps out again to her. While they play their own step rests
// (`has`, set-wei.js).
import { go } from './farm-jokes.js';
import { edgeDist, inPoly } from './kit.js';
import { babyPose } from './figures.js';

const ease = k => k * k * (3 - 2 * k),
  MUD = ['#8a7d6f', '#7F5F45', '#9C7757'];

/** o: { pen, gap (how many of its last pieces are no fence: the shed), kids: () => [[toy, its sound], ...] in the order they
 *  run in, last: the one that falls in the mud, cow, may: () => bool } */
export function penGames(S, o) {
  const { girl, sfx } = S,
    pen = o.pen.map(p => S.at(p)),
    W = p => S.at(p),
    [cx, cz] = W([32.5, -5.4]),
    RX = 2.0,
    RZ = 1.35;
  let mode = null, // in | hello | play | home
    t = 0,
    game = null,
    turn = 0,
    games = 0,
    armed = true,
    near = 0,
    cast = [],
    uniC = null,
    pose = null,
    cows = null;

  /* ---------------- who plays ---------------- */
  const cast1 = (q, say) => {
    const f = q.f,
      c = { q, f, say, act: f.act, tap: f.onTap, was: [f.x, f.z], frame: null, way: null, k: 1 };
    q.relocate?.();
    f.relocate?.();
    f.tilt = f.lift = 0;
    f.act = tick => {
      if (c.frame != null) return void f.setFrame(c.frame);
      f.setFrame(f.walking || f.lift > 0.05 ? 1 + (Math.floor(tick / 3) % 2) : 0);
    };
    f.onTap = () => {
      f.hopV = 2.6;
      say();
    };
    return c;
  };
  const free1 = c => {
    c.f.act = c.act;
    c.f.onTap = c.tap;
    c.f.walking = false;
    c.f.lift = c.f.tilt = 0;
  };
  const uniIn = () => {
    const f = S.uni,
      act = f.act,
      tap = f.onTap;
    uniC = { f, say: () => sfx.neigh(), act, tap, way: null, k: 1, uni: true };
    f.act = (...a) => (pose && !f.walking && !S.gear.grown ? f.setFrame(babyPose(pose), 'side') : act(...a));
    f.onTap = () => {
      f.hopV = 2.8;
      sfx.neigh();
      return true;
    };
  };
  const uniOut = () => {
    if (!uniC) return;
    const { f, act, tap } = uniC;
    f.act = act;
    f.onTap = tap;
    if (!S.riding()) {
      f.lift = 0;
      f.walking = false;
    }
    uniC = pose = null;
  };
  const all = () => [uniC, ...cast];

  /* ---------------- how they get about ---------------- */
  /** round what stands in the way to (x, z); true once there */
  const to = (c, [x, z], v, dt) => {
    const f = c.f;
    if (!c.way || c.way.x !== x || c.way.z !== z) c.way = { x, z, pts: [...S.wayFor(f, x, z), [x, z]] };
    const w = c.way.pts;
    if (!w.length) return true;
    if (go(S, f, ...w[0], v, dt)) w.shift();
    f.lift = w.length && !c.uni ? Math.abs(Math.sin((t + (c.i || 0)) * 11)) * 0.05 : 0;
    if (w.length) return false;
    f.walking = false;
    return true;
  };
  // over the fence: along it every place where both sides are free, the shed's own side not
  const spots = [];
  for (let i = 0; i < pen.length - 1; i++) {
    const [a, b] = [pen[i], pen[i + 1]],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    // (the shed's front, and the gate: no fence there)
    if (d > 1.3 || d < 0.05) continue;
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2],
      n = [(b[1] - a[1]) / d, -(b[0] - a[0]) / d],
      s = inPoly(pen, m[0] + n[0] * 0.2, m[1] + n[1] * 0.2) ? 1 : -1;
    spots.push({ inn: [m[0] + n[0] * s * 0.9, m[1] + n[1] * s * 0.9], out: [m[0] - n[0] * s * 0.9, m[1] - n[1] * s * 0.9] });
  }
  const ground = ([x, z]) => {
      const h = S.heightAt(x, z);
      return h !== null && S.land(x, z) && S.free(x, z, h);
    },
    over = p => {
      let best = null,
        bd = 1e9;
      for (const q of spots) {
        const d = Math.hypot(q.out[0] - p.x, q.out[1] - p.z);
        if (d < bd && ground(q.out) && ground(q.inn)) [best, bd] = [q, d];
      }
      return best;
    };
  /** a leap from a to b, k from 0 to 1 */
  const arc = (c, a, b, k, high) => {
    const e = k,
      f = c.f;
    f.x = a[0] + (b[0] - a[0]) * e;
    f.z = a[1] + (b[1] - a[1]) * e;
    f.lift = Math.sin(Math.PI * k) * high;
    f.walking = k < 1;
    if (Math.abs(b[0] - a[0]) > 0.1) f.face = Math.sign(b[0] - a[0]);
  };
  /** the unicorn from one side of the fence to the other; true once over */
  const fence = (c, a, b, dt) => {
    if (!c.jump) {
      if (!to(c, a, 3.0, dt)) return false;
      c.jump = { t: 0 };
      sfx.hop();
    }
    c.jump.t += dt;
    const k = Math.min(1, c.jump.t / 0.62);
    arc(c, a, b, k, 1.0);
    if (k < 1) return false;
    c.jump = c.way = null;
    c.f.lift = 0;
    return true;
  };

  /* ---------------- the games: each gets its own time and says when it is done ---------------- */
  const on = (a, k = 1) => [cx + Math.cos(a) * RX * k, cz + Math.sin(a) * RZ * k];
  const face = (f, x) => (f.face = x < f.x ? -1 : 1);
  const hop = (c, v = 2.8) => {
    c.f.hopV = v;
    c.say();
  };
  const tag = () => {
    let a = 2.6,
      dir = 1,
      run = 0,
      stop = 0,
      set = false,
      end = 0;
    const LAG = 0.98,
      LAP = Math.PI * 2;
    return dt => {
      const list = all();
      if (!set) {
        // (each to its place in the row, the baby in front)
        set = list.map((c, i) => to(c, on(a - i * LAG), 2.6, dt)).every(Boolean) || t > 7;
        if (set) sfx.neigh();
        return false;
      }
      if (stop > 0) {
        const was = stop;
        stop -= dt;
        for (const c of list) c.f.walking = false;
        pose = 'start';
        if (stop <= 0) {
          pose = null;
          dir = -1;
          run = 0;
          list.slice(1).forEach(c => (c.f.hopV = 2.2));
          sfx.squeak();
        } else if (was > 0.7 && stop <= 0.7) sfx.neigh();
        return false;
      }
      if (end > 0) {
        for (const c of list) c.f.walking = false;
        const was = end;
        end += dt;
        list.forEach((c, i) => was < 0.3 + i * 0.22 && end >= 0.3 + i * 0.22 && hop(c, 3));
        return end > 2.4;
      }
      const v = (dir > 0 ? 2.9 : 3.3) * Math.min(1, 0.4 + run),
        w = Math.hypot(Math.sin(a) * RX, Math.cos(a) * RZ),
        da = (v * dt) / w;
      a += dir * da;
      run += da;
      list.forEach((c, i) => {
        const b = a - i * LAG,
          [x0, z0] = on(b);
        // (she stands on their way: past her, on the side of her where there is room)
        const by = Math.hypot(girl.x - x0, girl.z - z0) < 1.0,
          inside = Math.hypot((girl.x - cx) / RX, (girl.z - cz) / RZ) < 1;
        c.k += ((by ? (inside ? 1.38 : 0.62) : 1) - c.k) * Math.min(1, dt * 7);
        const [x, z] = on(b, c.k),
          f = c.f;
        if (Math.abs(x - f.x) > 0.004) face(f, x);
        f.x = x;
        f.z = z;
        f.walking = true;
        if (!c.uni) f.lift = Math.abs(Math.sin(t * 11 + i)) * 0.08;
      });
      if (Math.floor(t / 1.1) !== Math.floor((t - dt) / 1.1)) list[1 + (Math.floor(t / 1.1) % (list.length - 1))].say();
      if (run > LAP * (dir > 0 ? 1.4 : 1.2)) {
        for (const c of list) c.f.lift = 0;
        if (dir > 0) stop = 1.0;
        else end = 0.01;
      }
      return false;
    };
  };
  const song = () => {
    let set = false,
      n = -1,
      at = 0;
    return dt => {
      const list = all(),
        N = list.length;
      if (!set) {
        set =
          list
            .map((c, i) => to(c, W([31.2 + i * (3.5 / (N - 1)), -4.0 - Math.sin((i / (N - 1)) * Math.PI) * 0.45]), 2.4, dt))
            .every(Boolean) || t > 7;
        if (set) at = t + 0.5;
        return false;
      }
      for (const c of list) c.f.walking = false;
      if (t < at) return false;
      n++;
      const round = Math.floor(n / N);
      if (round < 3) {
        hop(list[n % N], 2.6);
        at = t + [0.52, 0.36, 0.22][round] + (n % N === N - 1 ? 0.45 : 0);
        return false;
      }
      if (n - 3 * N < 2) {
        list.forEach(c => hop(c, 3.4));
        S.confetti(list[2].f.x, 1.3, list[2].f.z, ['#f4a6c4', '#f8dde4', '#bba6ea', '#f2c65c'], 14, S.starGeo, 2);
        at = t + 1.0;
        return false;
      }
      return true;
    };
  };
  const leap = () => {
    const A = W([33.55, -5.75]),
      B = W([37.0, -5.55]),
      SPLAT = W([35.0, -4.9]),
      LINE = [0, 1, 2, 3, 4].map(i => W([33.35 - i * 0.92, -5.45 + (i % 2) * 0.3])),
      THERE = [[36.3, -3.7], [37.0, -4.5], [35.2, -3.35], [34.2, -3.5]].map(W);
    let set = false,
      i = 0,
      p = 'run',
      pt = 0,
      from = null;
    return dt => {
      const list = all(),
        N = list.length;
      pt += dt;
      if (!set) {
        set = list.map((c, j) => to(c, LINE[j], 2.4, dt)).every(Boolean) || t > 7;
        for (const c of list) if (!c.f.walking) c.f.face = 1;
        return false;
      }
      // (who is over goes and looks, who still has to moves up)
      list.forEach((c, j) => {
        // (the last one stays where it landed)
        if (j === N - 1 && i >= N - 1) return;
        if (j < i - 1 || (j === i - 1 && p !== 'fly')) to(c, THERE[j], 2.4, dt) && face(c.f, SPLAT[0]);
        else if (j > i && to(c, LINE[j - i], 1.6, dt)) c.f.face = 1;
      });
      if (i >= N) return pt > 2.2;
      const c = list[i],
        last = i === N - 1;
      if (p === 'run') {
        if (!to(c, A, 2.8, dt)) return false;
        p = 'fly';
        pt = 0;
        from = [c.f.x, c.f.z];
        c.say();
        sfx.hop();
        return false;
      }
      if (p === 'fly') {
        const k = Math.min(1, pt / (last ? 0.55 : 0.8));
        arc(c, from, last ? SPLAT : B, k, last ? 0.9 : 1.35);
        if (k < 1) return false;
        c.f.lift = 0;
        c.way = null;
        pt = 0;
        if (!last) {
          i++;
          p = 'run';
          return false;
        }
        p = 'mud';
        c.frame = 4;
        sfx.splash();
        sfx.squeak();
        S.confetti(c.f.x, 0.3, c.f.z + 0.1, MUD, 26, undefined, 2.4);
        return false;
      }
      // on its back in the mud, up again brown all over, a shake, and everybody hops
      const f = c.f,
        q = v => pt - dt < v && pt >= v;
      f.walking = false;
      if (pt < 1.7) f.tilt = Math.sin(pt * 9) * 0.25;
      if (q(1.7)) {
        c.frame = 5;
        f.tilt = 0;
        f.hopV = 1.8;
        sfx.oink();
      }
      if (q(1.0) || q(2.3)) list.slice(0, -1).forEach((d, j) => hop(d, 2.2 + j * 0.2));
      if (pt > 3.2 && pt < 4.2) {
        f.tilt = Math.sin(pt * 34) * 0.2;
        if (Math.floor(pt / 0.2) !== Math.floor((pt - dt) / 0.2)) S.confetti(f.x, 0.4, f.z, MUD, 5, undefined, 2);
      }
      if (q(4.2)) {
        f.tilt = 0;
        c.frame = null;
        f.hopV = 2.4;
        i = N;
        pt = 0;
      }
      return false;
    };
  };
  const GAMES = { tag, song, leap },
    ORDER = ['tag', 'leap', 'song'];

  /* ---------------- from the start to the end ---------------- */
  const start = () => {
    const hole = over(S.uni),
      list = o.kids().filter(([q]) => o.can(q));
    if (!hole || list.length < 3) return false;
    cast = list.map(([q, say], i) => Object.assign(cast1(q, say), { i: i + 1 }));
    uniIn();
    mode = 'in';
    t = 0;
    uniC.hole = hole;
    uniC.inside = inPoly(pen, S.uni.x, S.uni.z);
    // (the cow makes room and looks on)
    if (o.can(o.cow)) {
      cows = { f: o.cow.f, i: 9, way: null };
      o.cow.f.relocate?.();
    }
    sfx.neigh();
    return true;
  };
  const play = () => {
    mode = 'play';
    t = 0;
    for (const c of all()) c.way = null;
    game = GAMES[ORDER[turn++ % ORDER.length]]();
    games++;
  };
  const finish = () => {
    mode = 'home';
    t = 0;
    pose = null;
    game = null;
    cows = null;
    for (const c of all()) {
      c.way = null;
      c.frame = null;
      c.f.lift = c.f.tilt = 0;
    }
    // (the ones that wander go on from here; the lamb goes back to its mother first)
    cast = cast.filter(c => {
      if (c.q.send) free1(c);
      return !c.q.send;
    });
    uniC.hole = inPoly(pen, girl.x, girl.z) ? null : over(girl);
  };
  /** all at once: she rides off, a film begins */
  const drop = () => {
    cast.forEach(free1);
    cast = [];
    cows = null;
    uniOut();
    mode = game = null;
    armed = false;
  };
  const HELLO = [[33.15, -3.75], [34.35, -4.0], [31.0, -3.6], [34.9, -3.3]].map(W),
    NOSE = W([32.25, -3.75]);
  const hello = dt => {
    const u = uniC.f,
      l = cast[0].f,
      was = t,
      q = v => was - dt < v && was >= v;
    if (t < 50) {
      // everybody comes to look at her
      const there = [to(uniC, NOSE, 2.2, dt), ...cast.map((c, i) => to(c, HELLO[i], 1.7, dt))].every(Boolean);
      for (const c of cast) if (!c.f.walking) face(c.f, u.x);
      if (!u.walking) u.face = 1;
      if (there || t > 7) t = 100;
      return;
    }
    const h = t - 100;
    // nose to nose: she sniffs, and jumps for the bleat; the lamb leaps, she leaps, and then all of them
    pose = h < 2.2 ? (Math.floor(h / 0.5) % 2 ? 'sniff2' : 'sniff') : h < 3.4 ? 'start' : null;
    l.lean = h < 2.2 ? 0.1 * Math.min(1, h * 2) : 0;
    l.with = u;
    if (q(102.2)) cast[0].say();
    if (q(103.6)) hop(cast[0], 3.2);
    if (q(104.5)) hop(uniC, 3.2);
    if (q(105.4)) {
      all().forEach((c, i) => ((c.f.hopV = 2.6 + (i % 3) * 0.3), i > 1 && c.say()));
      S.confetti((u.x + l.x) / 2, 1.2, u.z, ['#f4a6c4', '#f8dde4', '#e98f8f'], 14, S.heartGeo, 1.8);
    }
    if (h > 6.6) {
      l.lean = 0;
      l.with = cast[0].with;
      S.gear.penFriends = true;
      S.save();
      play();
    }
  };
  return {
    /** (for tests) which game comes next */
    next: n => (turn = n),
    has: q => cast.some(c => c.q === q) || (!!cows && q === o.cow),
    state: () => ({ mode, game: game && ORDER[(turn - 1) % ORDER.length], games, t: +t.toFixed(1), armed, n: cast.length }),
    step({ dt: d }) {
      const dt = Math.min(d, 0.05),
        u = S.uni,
        there = S.where() === 'wei',
        away = !there ? 99 : inPoly(pen, girl.x, girl.z) ? 0 : edgeDist(pen, girl.x, girl.z);
      if (!mode) {
        if (away > 6) armed = true;
        const ok =
          armed && away < 3 && u && u.g.visible && !u.away && !u.busy && !S.riding() && !S.playing() && !girl.lift && o.may();
        near = ok && Math.hypot(u.x - girl.x, u.z - girl.z) < 4 && !u.lift ? near + dt : 0;
        if (near > 0.7) {
          near = 0;
          if (!start()) armed = false;
        }
        return;
      }
      if (!there || S.riding() || S.playing() || u.away || u.busy) return drop();
      u.stay = 2;
      t += dt;
      if (cows && to(cows, W([28.7, -5.6]), 1.1, dt)) cows.f.face = 1;
      if (mode !== 'home' && (away > 9 || !o.may())) finish();
      if (mode === 'in') {
        cast.forEach((c, i) => to(c, HELLO[i], 1.9, dt) && face(c.f, u.x));
        if (uniC.inside || fence(uniC, uniC.hole.out, uniC.hole.inn, dt)) {
          t = 0;
          if (S.gear.penFriends) play();
          else mode = 'hello';
        }
      } else if (mode === 'hello') hello(dt);
      else if (mode === 'play') {
        if (game(dt) || t > 40) finish();
      } else {
        cast = cast.filter(c => {
          if (!to(c, c.was, 2.2, dt)) return true;
          free1(c);
          return false;
        });
        const h = uniC?.hole;
        if (uniC && (!h || away > 16 || t > 9 || fence(uniC, h.inn, h.out, dt))) uniOut();
        if (!uniC && !cast.length) {
          mode = null;
          armed = false;
        }
      }
    }
  };
}
