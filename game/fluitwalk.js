// The flute player of the meadow goes for a walk (docs/islands/wei.md, "Just to play"). A tap: a big breath, he plays, and off
// he goes, up the path, along the lane past the pasture's gate, round and home again. The two piglets, the lamb and the
// sheep come out of the pasture, wait beside his way, and fall in behind him one by one.
// His tune is a recording, Come Along (music/CREDITS.md), and the walk goes by it: a step of his on every beat, the row bobs along on
// the same beats, and he is home on the last note.
//   a tap on him on the way   a trill and a hop, and the hop runs down the whole row
//   a tap on one of them      it hops and says something
//   she                       walks about as she likes. Whoever finds her (or a bale) on the way goes round
//   home                      he waves, they all hop, and trot back to where they were
// At night the animals sleep, and he plays for her alone, sitting down as he always did (folk.js musician). The feast at the
// long table goes first: it asks him to play (`gig`), and the walk is over.
import { THREE } from './kit.js';
import { playSolo, prepareSolo } from './music.js';

// the tune, as measured in the file: its first beat, how long a beat is, the beat he sets off on, the last note's, and the one it is over by
const SONG = 'flute',
  FIRST = 0.433,
  BEAT = 0.5129,
  OFF = 1,
  LAST = 85,
  OVER = 86;
const STEP = 0.25, // (half a stride: legs apart, together, apart the other way, together)
  LOOK = 0.12;

/** o: { player: folk.js musician, way: [[x, z], ...] from his place round to it again, row: [{ q: the animal's toy, at: where it waits
 *  beside the way, say, v: how fast it comes }, ...] in the order he passes them, can(q): is it free to come, may(): by day,
 *  still(f): somebody has it just now, busy(): the feast has him } */
export function fluteWalk(S, o) {
  const { girl, sfx } = S,
    m = o.player,
    f = m.f,
    { gig, state, step } = m,
    hear = f.onTap,
    act = f.act,
    home = [f.x, f.z],
    face = f.face;
  let mode = null, // breath | walk | bye | back (home by himself, after something came between)
    t = 0,
    s = 0,
    // (which beat it is, null as long as he does not play)
    song = null,
    beat = null,
    said = false,
    walks = 0,
    toots = [];

  /* ---------------- the way: a point every tenth of a step ---------------- */
  const curve = new THREE.CatmullRomCurve3(
      o.way.map(p => {
        const [x, z] = S.at(p);
        return new THREE.Vector3(x, 0, z);
      }),
      false,
      'centripetal'
    ),
    N = Math.round(curve.getLength() / 0.1);
  curve.arcLengthDivisions = N * 4;
  curve.updateArcLengths();
  const LINE = curve.getSpacedPoints(N),
    L = curve.getLength(),
    on = d => {
      const k = Math.min(N, Math.max(0, (d / L) * N)),
        i = Math.min(N - 1, Math.floor(k)),
        a = LINE[i],
        b = LINE[i + 1],
        l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      return { x: a.x + (b.x - a.x) * (k - i), z: a.z + (b.z - a.z) * (k - i), tx: (b.x - a.x) / l, tz: (b.z - a.z) / l };
    },
    nearest = (x, z) => {
      let best = 0,
        bd = 1e9;
      // (on the way out: the way home runs partly over the same path)
      LINE.slice(0, Math.floor(N / 2)).forEach((p, i) => {
        const d = Math.hypot(p.x - x, p.z - z);
        if (d < bd) [best, bd] = [i, d];
      });
      return (best / N) * L;
    };

  /* ---------------- going along it, round whoever stands there ---------------- */
  const inWay = (w, x, z) => {
    const h = S.heightAt(x, z);
    if (h === null || !S.free(x, z, h)) return true;
    return [girl, S.uni].some(
      q => q && !q.away && q.g.visible && Math.abs(q.x - x) < (q.W + w.f.W) * 0.36 && Math.abs(q.z - z) < 0.5
    );
  };
  const SIDES = [0, 0.55, -0.55, 0.95, -0.95, 1.35, -1.35];
  /** w: { f, side, want, look }: put at `d` along the way, as far beside it as it has to be */
  const along = (w, d, dt) => {
    w.look -= dt;
    if (w.look <= 0) {
      w.look = LOOK;
      const ahead = [0.1, 0.5, 0.95].map(e => on(d + e)),
        ok = q => !ahead.some(p => inWay(w, p.x - p.tz * q, p.z + p.tx * q));
      if (w.want ? ok(0) || !ok(w.want) : !ok(0)) w.want = SIDES.find(ok) ?? w.want;
    }
    const e = w.want - w.side;
    w.side += Math.sign(e) * Math.min(Math.abs(e), 1.5 * dt);
    const p = on(d);
    w.f.x = p.x - p.tz * w.side;
    w.f.z = p.z + p.tx * w.side;
    // (up or down the picture he keeps looking the way he looked)
    if (Math.abs(p.tx) > 0.4) w.f.face = Math.sign(p.tx);
  };
  const me = { f, side: 0, want: 0, look: 0 };
  /** a real way to (x, z), as she would walk it; true once there */
  const trot = (w, x, z, speed, dt) => {
    const g = w.f;
    if (!w.path || w.path.x !== x || w.path.z !== z) w.path = { x, z, pts: [...S.wayFor(g, x, z), [x, z]] };
    const q = w.path.pts;
    if (!q.length) return true;
    const dx = q[0][0] - g.x,
      dz = q[0][1] - g.z,
      d = Math.hypot(dx, dz),
      n = Math.min(d, speed * dt);
    if (d > 1e-4) {
      g.x += (dx / d) * n;
      g.z += (dz / d) * n;
    }
    if (Math.abs(dx) > 0.06) g.face = Math.sign(dx);
    g.walking = true;
    if (d - n < 0.03) q.shift();
    if (q.length) return false;
    g.walking = false;
    w.path = null;
    return true;
  };

  /* ---------------- who follows ---------------- */
  // null at home | come to its place beside the way | wait | chase (he is past already) | row | stay (the walk is over) | leave
  let D = f.W * 0.5;
  const row = o.row.map((r, i) => {
    const g = r.q.f,
      own = { act: g.act, tap: g.onTap },
      at = S.at(r.at),
      w = { ...r, f: g, i, at, near: nearest(...at), mode: null, d: 0, side: 0, want: 0, look: 0, off: [0, 0], wait: 0, gone: 0, path: null };
    D += g.W * 0.5 + 0.12;
    w.behind = D;
    D += g.W * 0.5;
    // (always there and asking who is at it, so that whoever else borrows the animal can put back what it found)
    g.act = tick => {
      if (!w.mode) return own.act(tick);
      g.tilt = 0;
      g.setFrame(g.walking || g.hop > 0 ? 1 + (Math.floor(inStep(w) ? beat * 2 : w.gone / 0.22) % 2) : 0);
    };
    g.onTap = (...a) => {
      if (!w.mode) return own.tap?.(...a);
      g.hopV = 2.6;
      r.say();
    };
    r.q.strolling = () => !!w.mode;
    return w;
  });
  const inStep = w => w.mode === 'row' && beat !== null,
    /** up between two beats, down on each */
    bob = () => Math.abs(Math.sin(beat * Math.PI));
  const begin = w => {
    w.q.relocate?.();
    w.f.relocate?.();
    w.back = [w.f.x, w.f.z];
    w.f.lift = w.f.lean = w.f.tilt = 0;
    w.floats = w.f.floatY;
    w.f.floatY = undefined;
    w.mode = 'come';
    w.path = null;
    w.side = w.want = 0;
  };
  const free = w => {
    w.mode = null;
    w.path = null;
    w.f.walking = false;
    w.f.lift = 0;
    w.f.floatY = w.floats;
  };
  const follow = (w, dt) => {
    const g = w.f,
      x0 = g.x,
      z0 = g.z,
      slot = s - w.behind;
    if (g.perched || g.away) return free(w);
    if (o.still(g)) return;
    if (w.mode === 'come') {
      // (one after the other through the gate)
      if ((w.wait -= dt) > 0) g.walking = false;
      else if (slot > w.near) w.mode = 'chase';
      else if (trot(w, ...w.at, w.v, dt)) w.mode = 'wait';
    } else if (w.mode === 'wait') {
      g.walking = false;
      g.face = f.x < g.x ? -1 : 1;
      if (slot >= w.near) w.mode = 'chase';
    }
    if (w.mode === 'chase') {
      const p = on(slot),
        far = Math.hypot(p.x - g.x, p.z - g.z);
      if (far < 1.6) {
        w.mode = 'row';
        w.d = slot;
        w.path = null;
        w.off = [g.x - p.x, g.z - p.z];
        g.hopV = 1.8;
        w.say();
      } else {
        // (where he will be in a moment; looked at again now and then)
        if (!w.path || (w.again -= dt) <= 0) {
          const q = on(slot + far * 0.4);
          w.aim = [q.x, q.z];
          w.again = 0.6;
        }
        trot(w, ...w.aim, 2.7, dt);
      }
    } else if (w.mode === 'row') {
      const go = Math.min(Math.max(0, slot - w.d), 2.4 * dt);
      w.d += go;
      along(w, w.d, dt);
      const l = Math.hypot(...w.off),
        k = Math.max(0, l - 1.1 * dt) / (l || 1);
      w.off = w.off.map(q => q * k);
      g.x += w.off[0];
      g.z += w.off[1];
      g.walking = go > 0.2 * dt;
    } else if (w.mode === 'stay') g.walking = false;
    else if (w.mode === 'leave') {
      if ((w.wait -= dt) > 0) g.walking = false;
      else if (trot(w, ...w.back, w.v * 0.8, dt)) return free(w);
    }
    w.gone += Math.hypot(g.x - x0, g.z - z0);
    g.lift = !g.walking ? 0 : inStep(w) ? bob() * 0.075 : Math.abs(Math.sin((w.gone / 0.44) * Math.PI)) * 0.05;
    if (inStep(w)) g.act(0);
  };
  /** everybody home, the last of the row first */
  const part = () => {
    const list = row.filter(w => w.mode);
    [...list].reverse().forEach((w, i) => {
      w.mode = 'leave';
      w.path = null;
      w.wait = 0.5 * i;
    });
  };

  /* ---------------- him ---------------- */
  const play = () => {
    song = playSolo(SONG, 'wei');
    gig(song);
    beat = -FIRST / BEAT;
  };
  const hush = () => (song = beat = null);
  /** where the tune is now. No sound on this device: he walks on by a clock of his own, just as fast; not there yet: he waits */
  const listenTo = dt => {
    const at = song.where();
    if (at !== null) beat = (at - FIRST) / BEAT;
    else if (!song.loading()) beat += dt / BEAT;
  };
  /** how far along his way he is at this beat: a beat to get going, and one to come to a stop */
  const farAt = b => {
    const r = 1 / (LAST - OFF),
      u = Math.min(1, Math.max(0, (b - OFF) * r));
    return (L * (u < r ? (u * u) / (2 * r) : u > 1 - r ? 1 - r - (1 - u) ** 2 / (2 * r) : u - r / 2)) / (1 - r);
  };
  const start = () => {
    if (mode === 'back' || S.playing()) return void (f.hopV = 1.6);
    mode = 'breath';
    t = s = 0;
    hush();
    prepareSolo(SONG);
    said = false;
    walks++;
    me.side = me.want = 0;
    f.hopV = 1.4;
    row.forEach((w, i) => {
      w.wait = 0.2 + i * 0.45;
      if (w.mode === 'leave') w.mode = 'come';
      w.path = null;
    });
  };
  const toot = () => {
    // (in the key of the tune he is playing)
    sfx.tune('A#5 D#6 A#5 F#5 A#5:2', 'flute', 0.11, 0.8);
    f.hopV = 2.6;
    toots = row.filter(w => w.mode === 'row').map((w, i) => ({ w, t: ((Math.ceil(beat * 2) - beat * 2 + i) * BEAT) / 2 }));
  };
  /** something else comes first: he walks home by himself, and so do they */
  const drop = () => {
    if (!mode || mode === 'back') return;
    mode = 'back';
    hush();
    f.walking = false;
    f.lift = 0;
    me.path = null;
    part();
  };
  f.onTap = () => {
    if (mode === 'walk') return toot();
    if (mode) return;
    if (o.may()) start();
    else hear();
  };
  f.act = tick => {
    if (mode === 'breath' && t < 0.55) return f.setFrame(2);
    if (!f.walking || !mode) return act(tick);
    // (his foot comes down on the beat)
    const k = Math.floor(beat === null ? me.gone / STEP : beat * 2) % 4,
      arms = Math.floor(beat === null ? tick / 3 : beat) % 2;
    // (4-7: legs apart, one way and the other, each with both his ways of holding the flute; between them he stands)
    f.setFrame(mode === 'back' ? [4, 0, 6, 0][k] : k % 2 ? arms : 4 + k + arms);
  };
  me.gone = 0;
  m.gig = (...a) => {
    drop();
    return gig(...a);
  };
  m.state = () => ({
    ...state(),
    walk: mode,
    walks,
    along: +(s / L).toFixed(3),
    beat: beat === null ? null : +beat.toFixed(2),
    heard: song?.where() != null,
    row: row.map(w => [w.f.name, w.mode, +w.f.x.toFixed(2), +w.f.z.toFixed(2)])
  });
  m.step = e => {
    step(e);
    if (o.busy()) return;
    const { dt } = e,
      x0 = f.x,
      z0 = f.z;
    if (mode && mode !== 'back' && !o.may()) {
      gig('bow');
      drop();
    }
    t += dt;
    if (mode === 'breath' || mode === 'walk') {
      for (const w of row) if (!w.mode && s < L * 0.7 && o.can(w.q)) begin(w);
      if (song) listenTo(dt);
      else if (t > 0.55) play();
    }
    if (mode === 'breath' && beat >= OFF) mode = 'walk';
    if (mode === 'walk' && !o.still(f)) {
      // (held up on the way, he catches up with his tune)
      s += Math.min(farAt(beat) - s, 2 * dt);
      along(me, s, dt);
      f.walking = s < L - 0.01;
      if (!said && row.every(w => w.mode === 'row')) {
        said = true;
        S.coins.reward('luister-fluitist', f.x, (f.y || 0) + 1.6, f.z);
        S.confetti(f.x, (f.y || 0) + 1.4, f.z, ['#f4a6c4', '#f8dde4', '#f2c65c'], 10, undefined, 2);
      }
      if (s >= L - 0.01 && beat >= OVER) {
        hush();
        mode = 'bye';
        t = 0;
        f.walking = false;
        f.face = face;
        f.hopV = 1.2;
        gig('bow');
        for (const w of row) if (w.mode === 'row') w.mode = 'stay';
        toots = row.filter(w => w.mode === 'stay').map((w, i) => ({ w, t: 0.35 + 0.14 * i }));
      }
    } else if (mode === 'bye' && t > 1.6) {
      mode = null;
      part();
    } else if (mode === 'back' && trot(me, ...home, 1.4, dt)) {
      mode = null;
      f.face = face;
    }
    me.gone += Math.hypot(f.x - x0, f.z - z0);
    // (at once: the drawings change twelve times a second by themselves, and that is too late for a beat)
    if (beat !== null && f.walking) f.act(0);
    f.lift = mode && f.walking ? (beat === null ? Math.abs(Math.sin((me.gone / (STEP * 2)) * Math.PI)) : bob()) * 0.035 : 0;
    for (const q of toots) {
      q.t -= dt;
      if (q.t <= 0 && q.w.mode) {
        q.w.f.hopV = 2.6;
        q.w.say();
      }
    }
    toots = toots.filter(q => q.t > 0);
    for (const w of row) if (w.mode) follow(w, dt);
  };
  return {
    /** he is out walking, or on his way */
    on: () => !!mode && mode !== 'bye',
    /** this animal goes with him, or is on its way back: its own step rests */
    has: q => row.some(w => w.q === q && w.mode)
  };
}
