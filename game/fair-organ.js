// The bear with his barrel organ (fair-organ-case.js), in the garden: on the grass beside the wide way, by the lantern, where everybody comes past.
//   a tap on him      she goes to stand before him, he turns the wheel, and there is a waltz: she dances, her sister comes to dance too, the unicorn hops
//   a tap in between  he stops dead, and so does everybody, just as they are, the unicorn in the air. A tap, or a little while, and on it goes from there:
//                       the first time he only holds his breath
//                       the second time he stands on one leg, and sways, and sways
//                       the third time he sways too far and sits down on his bottom, and everybody laughs
//   a tap elsewhere   she has had enough and goes there. After two times the tune he lifts his hat
// Silent until he is tapped; the island's own music is still meanwhile (fair-square.js: `loud`). His drawings: fair-organ-card.js
import { ORGANBEAR, TURNS, HUB as WHEEL } from './fair-organ-card.js';
import { organCase, HUB, FRONT } from './fair-organ-case.js';
import { SPOTS } from './fair.js';
import { come, run, home, mine } from './sister.js';

// a waltz: "Ach du lieber Augustin", old and free. (A stand-in: there is no recording of an organ yet)
const BEAT = 0.3,
  BAR = 3 * BEAT,
  A = 'G5:1.5 A5:.5 G5:.5 F5:.5 E5 C5 C5 D5 G4 G4 ',
  TUNE = `${A}E5 C5 C5 ${A}C5:3 D5 G4 G4 E5 C5 C5 D5 G4 G4 E5 C5 C5 ${A}C5:3`,
  CHORDS = 'CCGCCCGCGCGCCCGC',
  play3 = by => [...CHORDS].map(c => by[c]).join(' '),
  UNDER = [play3({ C: 'C3 R:2', G: 'G3 R:2' }), play3({ C: 'R E4:.6 R:.4 E4:.6 R:.4', G: 'R F4:.6 R:.4 F4:.6 R:.4' }), play3({ C: 'R G4:.6 R:.4 G4:.6 R:.4', G: 'R B3:.6 R:.4 B3:.6 R:.4' })],
  LONG = CHORDS.length * BAR,
  ROUNDS = 2,
  COLOURS = ['#f6b8cd', '#bfe0d4', '#ffd76a', '#b9d9f2', '#c9b3e6'],
  // how long he stands still, each of the three times; when he falls, and how long he sits
  HOLD = [2.4, 3.2],
  FALLS = 1.7,
  SITS = 2.2;

export function organ(S, fair) {
  const { girl, sfx } = S,
    [ox, oz] = SPOTS.organ,
    f = S.figure('orgelbeer', ORGANBEAR),
    white = fair.blank(ORGANBEAR),
    unit = ORGANBEAR.size / ORGANBEAR.h,
    // (where he stands: so that the wheel on his card lies before the organ's end)
    bx = ox + HUB[0] - (WHEEL[0] - ORGANBEAR.w / 2) * unit;
  [f.x, f.z] = S.at([bx, oz + FRONT + 0.09]);
  const HERS = S.at([bx - 1.15, oz + 1.0]),
    ZUS = S.at([ox + 2.1, oz + 1.0]),
    UNI = S.at([bx - 2.3, oz + 1.6]);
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
    rounds = 0,
    stops = 0, // how often he has stood still
    plays = 0,
    songs = [],
    sister = null,
    there = false, // (her sister has come)
    bare = null,
    picture = 0;

  const hush = fade => {
    for (const s of songs) s.stop(fade);
    songs = [];
  };
  const sound = () => {
    const from = Math.round(at / BEAT) * BEAT;
    at = from;
    songs = [sfx.tune(TUNE, 'organ', BEAT, 1, from), ...UNDER.map(u => sfx.tune(u, 'organ', BEAT, 0.42, from))];
  };
  const dancers = () => [girl, there && sister && mine(S, dance) && sister].filter(Boolean);
  const done = () => {
    hush(0.3);
    mode = null;
    for (const d of [girl, sister])
      if (d) {
        d.toMusic = d.flossBy = false;
        d.flossT = 0;
      }
    home(S, dance, 1);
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
    hush(0.04);
    stops++;
    mode = 'still';
    t = 0;
    sfx.click();
  };
  const on = () => {
    mode = 'play';
    t = 0;
    sound();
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
        [x1] = S.onScreen(ZUS[0] + 0.7, 0, f.z + 2.2),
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
    S.walkThen(
      ...HERS,
      () => {
        if (mode || S.playing()) return;
        S.play(dance);
        plays++;
        rounds = stops = 0;
        at = 0;
        sister = come(S, dance, [ZUS[0] + 6, ZUS[1] + 0.7], { far: 8 });
        there = false;
        on();
      },
      0.25
    );
  };
  f.act = () => f.setFrame(picture);

  /** on one leg, to the organ and back; the third time further back each time, till he goes */
  const sways = () => (kind() === 2 && t > FALLS - 0.35 ? 16 : [11, 14, 11, 15][Math.floor(t / (kind() === 2 ? 0.2 : 0.3)) % 4]);

  /** they dance where the waltz is; standing still they stay exactly as they are */
  const move = dt => {
    const going = mode === 'play',
      u = S.uni;
    if (sister && !there && mine(S, dance)) {
      if (going || mode === 'sits') there = run(sister, ...ZUS, dt, 3.4);
      else sister.walking = false;
    }
    for (const d of dancers()) {
      d.walking = false;
      d.toMusic = d.flossBy = true;
      d.flossT = 1;
        const k = at / BAR;
      // (standing still: with her arms swung out, as far as they go)
      if (d.poseName === 'floss') d.flossClock = (going ? k : Math.floor(k * 2) / 2 + 0.25) * S.flossTime;
    }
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
    const want = going ? Math.abs(Math.sin((at / BAR) * Math.PI * 2)) * 0.34 : mode === 'still' ? 0.34 : 0;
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
        if (mode === 'play') {
          at += dt;
          if (at >= LONG) {
            at -= LONG;
            hush(0.3);
            if (++rounds >= ROUNDS) {
              mode = 'bows';
              t = at = 0;
              sfx.cheer();
              S.confetti(f.x + 1.4, 2.6, f.z + 0.1, COLOURS, 16, undefined, 1.4);
            } else sound();
          }
        } else if (mode === 'still') {
          if (kind() === 2 ? t > FALLS : t > HOLD[kind()]) kind() === 2 ? fall() : on();
        } else if (mode === 'sits') {
          // (they cannot stop laughing)
          for (const k of [0.75, 1.3]) if (t >= k && t - dt < k) for (const d of dancers()) d.hopV = 1.8;
          if (t > SITS) up();
        } else if (t > 1.8) return leave();
        if (mode) move(dt);
      }
      picture =
        mode === 'play'
          ? 1 + (Math.floor((at / BAR) * TURNS + 1e-6) % TURNS)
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
      works.pose(w ? bareQs : qs, at / BEAT, mode === 'play' || mode === 'still');
    },
    toys: {
      orgelbeer: {
        state: () => ({ mode, at: +at.toFixed(2), frame: f.frame, stops, plays, rounds, sister: there, lift: +(S.uni?.lift || 0).toFixed(2) }),
        tap: () => (mode ? tapped() : f.onTap())
      }
    }
  };
}
