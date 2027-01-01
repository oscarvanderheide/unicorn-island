// The dance on the square: the accordion man plays (folk.js: player), her sister comes running, and the two of them dance on the cobbles before him,
// every move on a beat of the recording (music/accordion.m4a: A Tip of the Cap). It is neither the floss of the beach nor the waltz of the fair:
//   she begins      he plays as soon as she stands there: she claps along by herself, and that is what brings her sister running
//   to and fro      hand in hand, if her sister is there so soon; else she falls in with the clapping, at the start of a bar
//   hand clapping   facing each other: knees, clap, and twice each other's palms
//   the gallop      both hands joined, across the cobbles and back, the unicorn bounding ahead of them and after them
//   the ring        they let go and skip round the unicorn, who prances in the middle (without her: round each other)
//   stamp, stamp, stamp!  and the unicorn answers with her hind legs (without her: her sister stamps back)
//   the leap        and down on the last chord, hand in hand, an arm in the air
// Hurried, they go as fast as he does. Out of breath, all three sit down on the cobbles, laughing.
// Everybody's place follows from where the music is (`place`), so nothing can get out of step, at any speed.
import { DANS, palmOf } from './kids.js';
import { babyPose } from './figures.js';
import { WALK } from './cut.js';
import { come, run, home, mine } from './sister.js';

// where each beat falls in the recording, in seconds, measured in the file: he slows down towards the end, so no tempo by itself would do
// prettier-ignore
const BEATS = [
  0.21, 0.97, 1.74, 2.48, 3.23, 3.99, 4.77, 5.52, 6.29, 7.07, 7.85, 8.6, 9.35, 10.11, 10.88, 11.62,
  12.39, 13.14, 13.9, 14.64, 15.41, 16.17, 16.92, 17.68, 18.5, 19.3, 20.11, 20.9, 21.75, 22.6, 23.52
];
const LAST = BEATS.length - 1;
/** the tune has died away */
export const LONG = 25.2;
/** how many beats into the tune second `s` of it is */
export const beatAt = s => {
  if (s <= BEATS[0]) return (s - BEATS[0]) / 0.76;
  let i = 0;
  while (i < LAST - 1 && s >= BEATS[i + 1]) i++;
  return i + (s - BEATS[i]) / (BEATS[i + 1] - BEATS[i]);
};
// the parts, by the beat each begins on
const CLAP = 3,
  GALLOP = 11,
  RING = 19,
  STAMP = 25,
  LEAP = 28.5,
  LANDS = 29,
  TAU = Math.PI * 2;
const between = (a, b, k) => a + (b - a) * k,
  part = (b, a, z) => Math.max(0, Math.min(1, (b - a) / (z - a))),
  ease = k => k * k * (3 - 2 * k),
  bounce = b => Math.abs(Math.sin(b * 2 * Math.PI));

/** until the two of them dance together: she claps along, on every beat */
function alone(b, side, r) {
  const up = ((b % 1) + 1) % 1;
  return { x: side * r, z: 0, lift: Math.sin(up * Math.PI) * 0.05, lean: 0, face: -side, view: 'side', pose: 'dans', frame: up < 0.5 ? DANS.clap : DANS.off };
}
// where her sister can fall in, in beats
const JOINS = [0, 1, 2, 3, 5, 7, 9, 11, 19, 25];

/** where the girl on the left (-1) or on the right (1) is at beat b, from the middle of the floor, and how she is drawn. `r`: how far she stands from
 *  where their hands meet; `trio`: the unicorn dances too */
function dancer(b, side, r, trio) {
  const at = { x: side * r, z: 0, lift: 0, lean: 0, face: -side, view: 'side', pose: 'dans', frame: DANS.palms },
    h = Math.floor(b * 2),
    into = b * 2 - h,
    front = f => ((at.view = 'front'), (at.frame = f)),
    join = side < 0 ? DANS.joinR : DANS.joinL;
  if (b < CLAP) {
    front(join);
    at.lift = bounce(b / 2) * 0.05;
    at.lean = Math.sin(b * Math.PI) * 0.07;
  } else if (b < GALLOP) {
    const k = (h - CLAP * 2) % 4;
    at.frame = k === 0 ? DANS.knees : k === 1 ? DANS.clap : into < 0.6 ? DANS.palms : DANS.off;
    if (k > 1) at.lift = Math.sin(Math.min(1, into / 0.6) * Math.PI) * 0.03;
  } else if (b < RING) {
    at.x += gallop(b);
    at.frame = into < 0.5 ? DANS.wide : DANS.close;
    at.lift = Math.sin(into * Math.PI) * 0.09;
  } else if (b < STAMP) {
    const out = ease(part(b, RING, RING + 1)) * (1 - ease(part(b, STAMP - 1, STAMP))),
      R = between(r, trio ? 0.8 : 0.5, out),
      turn = ease(part(b, RING + 0.5, STAMP - 0.5)) * 2 * TAU + (side < 0 ? Math.PI : 0),
      dx = -Math.sin(turn),
      dz = Math.cos(turn);
    at.x = Math.cos(turn) * R;
    at.z = Math.sin(turn) * R * 0.62;
    at.pose = null;
    at.frame = 1 + (Math.floor(b * WALK) % WALK);
    at.lift = bounce(b) * 0.09;
    if (b > RING + 1 && b < STAMP - 1) {
      at.view = Math.abs(dx) > 0.5 ? 'side' : dz > 0 ? 'front' : 'back';
      at.face = Math.sign(dx) || 1;
    }
  } else if (b < LEAP - 0.5) {
    // (who stamps: both of them and then the unicorn; without her, first the one on the left and then the other)
    const mine = trio ? b < STAMP + 2 : side < 0 === b < STAMP + 2,
      n = h - (b < STAMP + 2 ? STAMP : STAMP + 2) * 2;
    front(DANS.stamp);
    if (mine) {
      // (each comes down on the half beat: the knee is up just before it)
      if (into > 0.45 && n < 2) front(n % 2 ? DANS.kneeL : DANS.kneeR);
      at.lift = into > 0.45 && n < 2 ? 0.07 : 0;
    } else {
      // (and looks at whoever answers)
      at.view = 'side';
      at.face = trio ? 1 : -side;
      at.frame = DANS.clap;
    }
  } else if (b < LEAP) front(join);
  else {
    front(side < 0 ? DANS.hoorayR : DANS.hoorayL);
    // (up, down on the chord, one more little hop on the very last one, and then they sway till he has tipped his cap)
    at.lift = finish(b);
    if (b > LANDS + 1.5) at.lean = Math.sin((b - LANDS - 1.5) * Math.PI) * 0.06;
  }
  return at;
}
const finish = b => (b < LANDS ? Math.sin(part(b, LEAP, LANDS) * Math.PI) * 0.34 : Math.sin(part(b, LANDS + 1, LANDS + 1.5) * Math.PI) * 0.12);
/** how far the two galloping are from the middle of the floor: away to the left, and back */
const gallop = b => -0.65 * (ease(part(b, GALLOP, GALLOP + 3.8)) - ease(part(b, GALLOP + 4, RING - 0.2)));
/** and the unicorn, `HOME` steps to the right of the middle when she waits */
const HOME = 1;
function unicorn(b) {
  const at = { x: HOME, z: 0.08, lift: 0, lean: 0, face: -1, pose: null, frame: 0 },
    into = (b * 2) % 1,
    trot = () => (at.frame = 1 + (Math.floor(b * WALK) % WALK));
  if (b < GALLOP) {
    // (she nods to the claps, and hops on their palms)
    if (b < CLAP) at.lean = Math.sin(b * Math.PI) * 0.06;
    else {
      const k = (Math.floor(b * 2) - CLAP * 2) % 4;
      at.pose = k === 0 ? 'nodDown' : k === 1 ? 'nodUp' : null;
      if (k > 1) at.lift = Math.sin(into * Math.PI) * 0.16;
    }
  } else if (b < RING) {
    at.x += gallop(b);
    trot();
    at.lift = Math.sin(into * Math.PI) * 0.12;
    at.face = b < GALLOP + 3.9 ? -1 : 1;
  } else if (b < STAMP) {
    const k = ease(part(b, RING, RING + 1)) * (1 - ease(part(b, STAMP - 1, STAMP)));
    // (behind her sister to the middle, and behind her back again)
    at.x = HOME * (1 - k);
    at.z = between(0.08, 0, k) - Math.sin(k * Math.PI) * 0.4;
    at.face = b > STAMP - 1 ? 1 : -1;
    if (k < 1) trot();
    else {
      if (Math.floor(b) % 2) at.face = 1;
      if (b % 1 < 0.5) {
        at.pose = 'start';
        at.lift = Math.sin((b % 1) * TAU) * 0.12;
      }
    }
  } else if (b >= STAMP + 2 && b < LEAP) {
    // (turned away from them: that is the end she answers with)
    at.face = 1;
    if (Math.floor(b * 2) < (STAMP + 2) * 2 + 3 && into < 0.6) {
      at.pose = 'kick';
      at.lift = Math.sin((into / 0.6) * Math.PI) * 0.1;
    }
  } else if (b >= LEAP) {
    at.pose = b < LANDS + 1.5 ? 'start' : b % 1 < 0.5 ? 'nodUp' : null;
    at.lift = finish(b);
  }
  return at;
}

/** the dance floor with its middle at (mx, mz), on the cobbles before the accordion man. `begin` once she stands at `hers()`; `step` with the second of
 *  the tune (null: it has not begun; 'down': he is out of breath); `end` however it ends */
export function squareDance(S, mx, mz) {
  const owner = { squareDance: true };
  let sister = null,
    there = false,
    trio = false,
    joined = null, // the beat on which her sister falls in
    placed = false, // (the unicorn is at her place)
    last = null,
    down = false,
    on = false;
  const reach = f => palmOf(f.kid),
    baby = u => u && !u.away && !u.swimming && u.g.visible && u.spec.h === 200;
  const show = (f, at, k = 1) => {
    f.walking = false;
    f.x += (mx + at.x - f.x) * k;
    f.z += (mz + at.z - f.z) * k;
    f.lift = at.lift;
    f.lean = at.lean;
    f.face = at.face;
  };
  const draw = (f, view, pose, frame) => {
    f.poseName = pose;
    f.acting = { view, frame };
    // (at once: by themselves the drawings change twelve times a second, and that is too late for a beat)
    if (f.frame !== frame || f.view !== view || f.drawnPose !== pose) {
      f.setFrame(frame, view);
      f.mesh.scale.x = view === 'side' ? f.face : 1;
    }
  };
  const free = f => {
    if (!f) return;
    f.acting = f.poseName = null;
    f.lift = f.lean = 0;
    f.walking = false;
  };
  /** the unicorn to her place by herself */
  const toPlace = (u, dt) => {
    const dx = mx + HOME - u.x,
      dz = mz + 0.08 - u.z,
      d = Math.hypot(dx, dz),
      st = Math.min(d, 2.8 * dt);
    u.busy = true;
    if (d < 0.03) {
      u.walking = false;
      u.face = -1;
      return true;
    }
    u.x += (dx / d) * st;
    u.z += (dz / d) * st;
    u.walking = true;
    u.view = 'side';
    u.face = Math.sign(dx) || 1;
    return false;
  };
  /** her sister comes running */
  const arrive = dt => {
    if (sister && !there && mine(S, owner)) there = run(sister, mx + reach(sister), mz + 0.01, dt, 3.6);
  };
  return {
    look: [mx + 0.5, mz - 0.7],
    hers: () => [mx - reach(S.girl), mz],
    begin() {
      const { girl } = S;
      if (S.riding()) S.play({ step() {} }), S.stopPlay();
      // (it takes two free hands)
      S.hands.take(owner, () => {});
      S.hands.free(owner);
      on = true;
      S.shared.dance = [mx, mz];
      joined = null;
      placed = false;
      last = null;
      down = there = false;
      trio = baby(S.uni);
      sister = come(S, owner, [mx + 4.5, mz + 3.2], { far: 7 });
      for (const f of [girl, sister])
        if (f)
          for (const [name, i] of Object.entries(DANS)) f.prime(i, 'dans', /R$|L$|stamp/.test(name) ? 'front' : 'side');
      if (trio) for (const n of ['nodDown', 'nodUp', 'start', 'kick', 'sit']) S.uni.prime(babyPose(n));
    },
    /** second `second` of the tune (0: it does not sound yet) */
    step(dt, second) {
      const { girl, uni, sfx } = S,
        b = beatAt(second),
        k = Math.min(1, dt * 8);
      // (the recording is still being fetched: she stands and waits, and he has not begun either)
      if (second <= 0) {
        show(girl, { x: -reach(girl), z: 0, lift: 0, lean: 0, face: 1 }, k);
        draw(girl, 'side', null, 0);
      }
      arrive(dt);
      if (there && joined === null) joined = JOINS.find(j => j >= b) ?? 99;
      const together = joined !== null && b >= joined && mine(S, owner),
        pair = [[girl, -1], there && mine(S, owner) && [sister, 1]].filter(Boolean);
      if (second > 0)
        for (const [f, side] of pair) {
          const at = together ? dancer(b, side, reach(f), trio) : alone(b, side, reach(f));
          at.z += side * 0.005;
          show(f, at, together ? 1 : k);
          draw(f, at.view, at.pose, at.frame);
        }
      if (trio && baby(uni) && !placed) placed = toPlace(uni, dt);
      else if (trio && baby(uni)) {
        const at = unicorn(b);
        uni.busy = true;
        show(uni, at);
        draw(uni, 'side', null, at.pose ? babyPose(at.pose) : at.frame);
      }
      // the dust of a stamp, and of the landing
      if (last !== null) {
        const hit = x => last < x && b >= x,
          dust = (x, n) => S.confetti(mx + x, 0.04, mz + 0.12, ['#e2d6c1', '#cfc0a4'], n, S.circleGeo, 0.7);
        for (const k of [0, 0.5, 1]) {
          if (hit(STAMP + k)) for (const [f, side] of pair) if (trio || side < 0) dust(f.x - mx, 3);
          if (hit(STAMP + 2 + k)) dust(trio ? HOME : reach(girl), 3);
        }
        if (hit(LANDS)) {
          for (const [f] of pair) dust(f.x - mx, 5);
          sfx.giggle();
        }
      }
      last = b;
    },
    /** he is out of breath, and so are they */
    flop(dt, t) {
      const { girl, uni, sfx } = S;
      if (!down) {
        down = true;
        sfx.giggle();
      }
      arrive(dt);
      const shake = Math.sin(t * 13) * 0.05 * Math.max(0, 1 - t / 2.6);
      for (const [f, side] of [[girl, -1], there && sister && mine(S, owner) && [sister, 1]].filter(Boolean)) {
        show(f, { x: side * (reach(f) + 0.04), z: 0, lift: 0, lean: shake * side, face: -side }, Math.min(1, dt * 7));
        draw(f, 'front', 'sit', 0);
      }
      if (trio && baby(uni)) {
        show(uni, { x: HOME + 0.1, z: 0.08, lift: 0, lean: 0, face: -1 }, Math.min(1, dt * 7));
        draw(uni, 'side', null, babyPose('sit'));
      }
    },
    /** (still going: also when a film or another toy has taken her meanwhile) */
    on: () => on,
    end() {
      if (!on) return;
      on = false;
      S.shared.dance = null;
      free(S.girl);
      if (sister && mine(S, owner)) {
        free(sister);
        home(S, owner, 1);
      }
      if (trio && S.uni) {
        free(S.uni);
        S.uni.busy = false;
      }
      sister = null;
      there = trio = false;
    },
    state: () => ({ there, trio, joined, beat: last })
  };
}
