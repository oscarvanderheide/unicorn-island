// The bear with his barrel organ (fair-organ-case.js), in the garden: on the grass beside the wide way, by the lantern, where everybody comes past.
//   a tap on him      she goes to stand before him, he turns the wheel, and there is a waltz: her sister comes, and the two of them waltz, hand in hand, round and round; the unicorn hops
//   a tap in between  he stops dead, and so does everybody, just as they are, the unicorn in the air. A tap, or a little while, and on it goes from there:
//                       the first time he only holds his breath
//                       the second time he stands on one leg, and sways, and sways
//                       the third time he sways too far and sits down on his bottom, and everybody laughs
//   a tap elsewhere   she has had enough and goes there. After the tune he lifts his hat
// Silent until he is tapped; the island's own music is still meanwhile (fair-square.js: `loud`). His drawings: fair-organ-card.js
import { ORGANBEAR, TURNS, HUB as WHEEL } from './fair-organ-card.js';
import { organCase, HUB, FRONT } from './fair-organ-case.js';
import { SPOTS } from './fair.js';
import { playSolo, prepareSolo } from './music.js';
import { come, run, home, mine } from './sister.js';

// The recording (music/organ.m4a): where each of its bars begins, in seconds. A small organ does not keep time like a clock, so all that moves follows these
// prettier-ignore
const BARS = [
  0.51, 1.53, 2.54, 3.53, 4.52, 5.5, 6.48, 7.46, 8.45, 9.44, 10.42, 11.41, 12.39, 13.38,
  14.37, 15.36, 16.36, 17.35, 18.34, 19.32, 20.31, 21.29, 22.28, 23.27, 24.25, 25.24, 26.23, 27.22,
  28.2, 29.19, 30.18, 31.18, 32.18, 33.17, 34.15, 35.14, 36.12, 37.1, 38.08, 39.06, 40.04, 41.02,
  42.0, 42.98, 43.96, 44.94, 45.92, 46.9, 47.88, 48.86, 49.84, 50.83, 51.82, 52.82, 53.83, 54.85
];
const LAST = BARS.length - 1,
  /** how many bars into the waltz `s` seconds is (before its first bar: below 0) */
  barsAt = s => {
    if (s < BARS[0]) return s - BARS[0];
    if (s >= BARS[LAST]) return LAST + s - BARS[LAST];
    let i = 0;
    while (BARS[i + 1] <= s) i++;
    return i + (s - BARS[i]) / (BARS[i + 1] - BARS[i]);
  },
  // (its last chord has died away)
  LONG = 56.3,
  COLOURS = ['#f6b8cd', '#bfe0d4', '#ffd76a', '#b9d9f2', '#c9b3e6'],
  // how long he stands still, each of the three times; when he falls, and how long he sits
  HOLD = [2.4, 3.2],
  FALLS = 1.7,
  SITS = 2.2,
  // the waltz: how far each is from the middle between them (hand in hand), how many bars once round takes, and the drawings of a walk (two steps, one bar)
  APART = 0.29,
  ROUND = 3,
  WALK = 12,
  TAU = Math.PI * 2;

export function organ(S, fair) {
  const { girl, sfx } = S,
    [ox, oz] = SPOTS.organ,
    f = S.figure('orgelbeer', ORGANBEAR),
    white = fair.blank(ORGANBEAR),
    unit = ORGANBEAR.size / ORGANBEAR.h,
    // (where he stands: so that the wheel on his card lies before the organ's end)
    bx = ox + HUB[0] - (WHEEL[0] - ORGANBEAR.w / 2) * unit;
  [f.x, f.z] = S.at([bx, oz + FRONT + 0.09]);
  const MID = S.at([bx - 1.4, oz + 1.1]), // (the middle of their dance)
    HERS = [MID[0] + APART, MID[1]],
    ZUS = [MID[0] - APART, MID[1]],
    UNI = S.at([bx - 2.75, oz + 1.6]),
    EAST = S.at([ox + 1.9, oz + 1])[0];
  // the organ, and its blank twin; what moves on it moves on both
  const works = organCase(),
    all = [];
  works.g.traverse(o => all.push(o));
  const bareCase = fair.twin(works.g),
    twins = [];
  bareCase.traverse(o => twins.push(o));
  const qs = works.moving.map(m => m.q),
    bareQs = qs.map(q => twins[all.indexOf(q)]);
  for (const g of [works.g, bareCase]) {
    g.position.set(ox, 0, oz);
    S.tap(g, () => f.onTap());
    S.glue(g);
    S.root.add(g);
  }

  let mode = null, // null | 'play' | 'still' | 'sits' | 'bows'
    t = 0,
    at = 0, // how far the waltz is, in seconds
    stops = 0, // how often he has stood still
    plays = 0,
    song = null,
    bars = 0, // the same in bars
    sister = null,
    there = false, // (her sister has come)
    turn = 0, // how many bars they have danced together
    bare = null,
    picture = 0;

  const hush = () => {
    song?.stop();
    song = null;
  };
  const dancers = () => [girl, there && sister && mine(S, dance) && sister].filter(Boolean);
  const done = () => {
    hush();
    mode = null;
    for (const d of [girl, sister])
      if (d) {
        d.acting = d.poseName = null;
        d.lift = d.lean = 0;
      }
    // (back the way she came: the other way stands the bear)
    home(S, dance, -1);
    sister = null;
    there = false;
  };
  /** she goes: at the end, or because she wants to (`to`, in the world) */
  const leave = to => {
    done();
    if (S.playing() === dance) S.stopPlay();
    if (to) S.walkThen(...to, () => {});
  };
  const kind = () => (stops - 1) % 3;
  const stop = () => {
    hush();
    stops++;
    mode = 'still';
    t = 0;
    sfx.click();
  };
  const on = () => {
    mode = 'play';
    t = 0;
    // (on from the very note where he stopped)
    song = playSolo('organ', 'regenboog', null, at);
  };
  const fall = () => {
    mode = 'sits';
    t = 0;
    sfx.thud();
    S.confetti(f.x - 0.4, 0.25, f.z + 0.2, ['#c5dda0', '#a9cb84', '#f8cbd4'], 12, undefined, 1.1);
    setTimeout(() => sfx.giggle(), 260);
    for (const d of dancers()) d.hopV = 2.4;
  };
  const tapped = () => {
    if (mode === 'play') stop();
    // (nobody has to wait: a tap is always the next thing)
    else if (mode === 'still') kind() === 2 ? fall() : on();
    else if (mode === 'sits' && t > 0.5) up();
  };
  const up = () => {
    on();
  };
  const dance = {
    look: [f.x + 1, f.z + 0.5],
    touch(d, px, py) {
      const [x0, y1] = S.onScreen(UNI[0] - 0.7, 0, f.z + 2.2),
        [x1] = S.onScreen(EAST, 0, f.z + 2.2),
        ground = S.groundAt(px, py);
      if (px < x0 || px > x1 || py > y1) leave(ground);
      else tapped();
      return true;
    },
    step(dt, inp) {
      if (Math.hypot(inp.x || 0, inp.y || 0) > 0.5) return leave();
      if (inp.act) tapped();
    }
  };
  f.onTap = () => {
    if (mode || fair.white() || S.playing()) return;
    // (it loads while she walks to him)
    prepareSolo('organ');
    S.walkThen(
      ...HERS,
      () => {
        if (mode || S.playing()) return;
        S.play(dance);
        plays++;
        stops = 0;
        at = bars = 0;
        sister = come(S, dance, [ZUS[0] - 6, ZUS[1] + 0.7], { far: 8 });
        there = false;
        turn = 0;
        on();
      },
      0.25
    );
  };
  f.act = () => f.setFrame(picture);

  /** on one leg, to the organ and back; the third time further back each time, till he goes */
  const sways = () => (kind() === 2 && t > FALLS - 0.35 ? 16 : [11, 14, 11, 15][Math.floor(t / (kind() === 2 ? 0.2 : 0.3)) % 4]);

  /** the two of them hand in hand, round the middle between them, low on the one, up on two and three. Whoever is nearer to us shows her
   *  back, the other her face. Until her sister is there she only sways; when all of them laugh they let go */
  const waltz = dancing => {
    const pair = there && mine(S, dance);
    if (!pair) {
      girl.walking = false;
      girl.face = -1;
      girl.lean = dancing ? Math.sin(bars * Math.PI) * 0.07 : 0;
      return;
    }
    const even = (turn / ROUND) * TAU,
      // (slow while they are side by side, quick where one is behind the other)
      a = even - Math.sin(even * 2) * 0.36,
      rise = Math.sin((turn % 1) * Math.PI) * 0.06,
      frame = 1 + (Math.floor(turn * WALK) % WALK);
    for (const [d, s] of [
      [girl, 1],
      [sister, -1]
    ]) {
      const x = Math.cos(a) * s,
        z = Math.sin(a) * s;
      d.walking = false;
      d.x = MID[0] + x * APART;
      d.z = MID[1] + z * APART;
      d.face = x > 0 ? -1 : 1;
      const view = Math.abs(x) > 0.45 ? 'side' : z > 0 ? 'back' : 'front';
      d.acting = dancing ? { view, frame } : { view, frame: 0 };
      d.poseName = dancing ? 'hold' : null;
      d.lift = dancing ? rise : 0;
      // (both lean the same way, as one)
      d.lean = dancing ? Math.sin(turn * Math.PI) * 0.05 : 0;
    }
  };

  /** they dance where the waltz is; standing still they stay exactly as they are */
  const move = (dt, step) => {
    const going = mode === 'play',
      u = S.uni;
    if (sister && !there && mine(S, dance)) {
      if (going || mode === 'sits') there = run(sister, ...ZUS, dt, 3.4);
      else sister.walking = false;
    }
    if (there && going) turn += step;
    waltz(going || mode === 'still');
    if (!u || u.away) return;
    u.busy = true;
    const dx = UNI[0] - u.x,
      dz = UNI[1] - u.z,
      d = Math.hypot(dx, dz);
    if (d > 0.06) {
      if (!going && mode !== 'sits') return void (u.walking = false);
      const k = Math.min(1, (dt * 3) / d);
      u.x += dx * k;
      u.z += dz * k;
      u.face = Math.sign(dx) || 1;
      u.walking = true;
      return;
    }
    u.walking = false;
    u.face = 1;
    // (caught in the middle of a hop it hangs there)
    const want = going ? Math.abs(Math.sin(bars * Math.PI)) * 0.34 : mode === 'still' ? 0.34 : 0;
    u.lift = mode === 'still' || going ? (Math.abs(want - (u.lift || 0)) < dt * 4 ? want : (u.lift || 0) + Math.sign(want - (u.lift || 0)) * dt * 4) : Math.max(0, (u.lift || 0) - dt * 2.4);
  };

  fair.parts.organ = { loud: () => mode === 'play' || mode === 'still' || mode === 'sits' };
  return {
    step({ dt }) {
      const w = fair.white();
      if (w !== bare) {
        bare = w;
        f.become(w ? white : ORGANBEAR);
      }
      if (mode) {
        if (S.playing() !== dance || S.where() !== 'regenboog') return done();
        t += dt;
        const was = bars;
        if (mode === 'play') {
          // the sound leads: nobody begins before it is there, and all keep to its clock. Without sound (it did not load, a test) it goes by ours
          const heard = song?.where() ?? null;
          if (heard !== null) at = Math.max(at, at + dt + (heard - at - dt) * Math.min(1, dt * 8));
          else if (!song?.loading()) at += dt;
          bars = barsAt(at);
          if (at >= LONG) {
            song = null;
            mode = 'bows';
            t = 0;
            sfx.cheer();
            S.confetti(f.x + 1.4, 2.6, f.z + 0.1, COLOURS, 16, undefined, 1.4);
          }
        } else if (mode === 'still') {
          if (kind() === 2 ? t > FALLS : t > HOLD[kind()]) kind() === 2 ? fall() : on();
        } else if (mode === 'sits') {
          // (they cannot stop laughing)
          for (const k of [0.75, 1.3]) if (t >= k && t - dt < k) for (const d of dancers()) d.hopV = 1.8;
          if (t > SITS) up();
        } else if (t > 1.8) return leave();
        if (mode) move(dt, Math.max(0, bars - was));
      }
      picture =
        mode === 'play'
          ? 1 + (((Math.floor(bars * TURNS + 1e-6) % TURNS) + TURNS) % TURNS)
          : mode === 'still'
            ? kind()
              ? sways()
              : t % 1.2 > 0.8
                ? 10
                : 9
            : mode === 'sits'
              ? 12
              : mode === 'bows'
                ? 13
                : 0;
      if (f.frame !== picture) f.setFrame(picture);
      works.pose(w ? bareQs : qs, Math.max(0, bars * 3), mode === 'play' || mode === 'still');
    },
    toys: {
      orgelbeer: {
        state: () => ({ mode, at: +at.toFixed(2), frame: f.frame, stops, plays, turn: +turn.toFixed(2), heard: song?.where() ?? null, sister: there, lift: +(S.uni?.lift || 0).toFixed(2) }),
        tap: () => (mode ? tapped() : f.onTap())
      }
    }
  };
}
