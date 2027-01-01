// The flatfish on the shore before the jungle (docs/islands/regenboog-shore-ideas.md): all one sees of him are two eyes in the sand. When she
// stands beside him he shuts them, and thinks that he is gone. She steps on him, or a tap: he shakes the sand off and glides away with her on his back.
//   the ride   round the shore, for as long as she likes. A tap anywhere is faster, and when he is fast a leap with a twirl; over a hole in the sand
//              the sea blows them both up. The round button: off (rideoff.js). Then he glides off and lies down somewhere else
//   the reed   on a rock in the sea, too far to walk: its tuft is a lion's tail (fair-disguise.js, `s`). Only once she knows what she wants it for
//              he swims her out to it; she picks it, and he brings her back
//   fair.parts.flatfish = { board() }
import { THREE, WATER_Y, slab, blob, paper, whiteEdge } from './kit.js';
import { piece, ink, line, E, S as SM, C, U } from './cut.js';
import { picture } from './fair-jungle.js';
import { LOW } from './fair-ashore.js';
import { tuft } from './lion-suit.js';
import { kidPoints } from './kids.js';

const TAU = Math.PI * 2,
  SIZE = 0.95,
  SAND = LOW + 0.025,
  // (over the crests of the sea)
  SEA = WATER_Y + 0.24,
  G = 13,
  ease = u => ((u = Math.max(0, Math.min(1, u))), u * u * (3 - 2 * u));

/* ---------------- drawings ---------------- */
const eyePic = shut => ({
  w: 60,
  h: 60,
  draw(g) {
    piece(g, '#cfb68b', E(30, 34, 23, 23));
    if (shut) return line(g, '#7d6547', 4, [[15, 34], [30, 40], [45, 34]]); // prettier-ignore
    piece(g, '#fbf4e4', E(30, 32, 14, 14), 0.3);
    ink(g, '#33262E', E(35, 33, 7.5, 8.5));
    ink(g, '#fffaf0', E(37.5, 30, 2.2, 2.2));
    // (a heavy lid: he is never in a hurry)
    ink(g, '#cfb68b', E(30, 15, 19, 11));
  }
});
const marksPic = col => ({
  w: 90,
  h: 90,
  draw(g) {
    for (const [y, x] of [[20, 6], [45, 0], [70, 8]]) piece(g, col, C(12 + x, y, 74 + x, y + 2, 3.6, 2.4), 0); // prettier-ignore
  }
});
const rockPic = {
    w: 240,
    h: 130,
    draw(g) {
      piece(g, '#8b829b', SM([[6, 128], [26, 74], [84, 34], [158, 30], [212, 70], [236, 128]])); // prettier-ignore
      piece(
        g,
        '#a096ae',
        SM([
          [22, 128],
          [48, 78],
          [102, 52],
          [134, 128]
        ]),
        0.7
      );
      piece(
        g,
        '#7da06a',
        SM([
          [66, 48],
          [106, 26],
          [162, 26],
          [190, 54],
          [130, 50]
        ]),
        0.6
      );
    }
  },
  blade = (g, x, y, x1, y1, r, col) => {
    const q = [...Array(8)].map((_, i) => [x + (x1 - x) * (i / 7) ** 1.6, y + ((y1 - y) * i) / 7]);
    piece(g, col, U(...q.slice(1).map((p, i) => C(...q[i], ...p, r * (1 - i / 9), r * (1 - (i + 1) / 9)))), 0.5);
  },
  leavesPic = {
    w: 180,
    h: 150,
    draw(g) {
      blade(g, 84, 148, 22, 40, 8, '#7fa257');
      blade(g, 98, 148, 156, 52, 8, '#7fa257');
      blade(g, 90, 148, 62, 14, 8, '#8fae5a');
    }
  },
  stemPic = { w: 40, h: 300, draw: g => piece(g, '#8fae5a', C(20, 296, 20, 10, 5, 4)) },
  tuftPic = { w: 100, h: 100, draw: g => tuft(g, 50, 64, 0, 1.75) };

/* ---------------- where ---------------- */
// where he lies down, one after the other; the first is the nearest to the jungle and to the reed
const BEDS = [[-23.4, 45.9], [-17.2, 45.8], [-5.4, 45.9], [-1.2, 46.7]], // prettier-ignore
  // round the shore: west along the water, and back along the wood. Two of the three holes lie on it
  LOOP = [[-1, 47.2], [-6, 47.25], [-14, 47.0], [-20, 47.3], [-24, 46.9], [-25.4, 45.9], [-23.6, 45.05], [-18.5, 45.35], [-11.4, 45.5], [-5, 45.2], [0, 45.3], [1.3, 46.3]], // prettier-ignore
  OUT = [[-14.5, 46.9], [-20, 47.1], [-25, 47.0], [-27.8, 47.3], [-29.75, 47.75]], // prettier-ignore
  HOME = [[-29.75, 47.75], [-30.9, 48.4], [-30.3, 49.2], [-28.6, 49.2], [-26.8, 48.2], [-25.1, 46.9], [-23.4, 45.9]], // prettier-ignore
  ROCK = [-31.5, 47.15],
  REED = 1.45,
  // (where she has it: by the very end of its tuft, so that nothing comes before her face)
  HELD = REED + 0.08;

/** a smooth way through `pts`: [x, z] every small step, and how far along it each is */
const way = (pts, round) => {
  const n = pts.length,
    at = i => (round ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))]),
    q = [];
  for (let i = 0; i < n - !round; i++)
    for (let k = 0; k < 16; k++) {
      const t = k / 16,
        f = j => {
          const [a, b, c, d] = [at(i - 1)[j], at(i)[j], at(i + 1)[j], at(i + 2)[j]];
          return (
            0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t)
          );
        };
      q.push([f(0), f(1)]);
    }
  q.push(round ? [...q[0]] : [...pts[n - 1]]);
  const far = [0];
  for (let i = 1; i < q.length; i++) far.push(far[i - 1] + Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]));
  const long = far.at(-1);
  return {
    long,
    at(d) {
      d = round ? ((d % long) + long) % long : Math.max(0, Math.min(long, d));
      let i = 1;
      while (i < far.length - 1 && far[i] < d) i++;
      const k = (d - far[i - 1]) / (far[i] - far[i - 1] || 1);
      return [0, 1].map(j => q[i - 1][j] + (q[i][j] - q[i - 1][j]) * k);
    },
    near(x, z) {
      let best = 0;
      q.forEach((p, i) => Math.hypot(p[0] - x, p[1] - z) < Math.hypot(q[best][0] - x, q[best][1] - z) && (best = i));
      return far[best];
    }
  };
};

export function flatfish(S, fair) {
  const { girl, sfx, root } = S,
    [ox, oz] = S.at([0, 0]),
    loop = way(LOOP, true),
    out = way(OUT),
    home = way(HOME);
  const live = o => ((o.userData.live = o.userData.walkIn = true), root.add(o), o);

  /* ---- he himself: flat on the ground, the same paper as the sand ---- */
  const body = live(new THREE.Group()),
    k = SIZE,
    part = (pts, top, thick, col, edge = whiteEdge) => {
      const m = slab(
        pts.map(([x, z]) => [x * k, z * k]),
        top,
        thick,
        paper(col),
        edge
      );
      m.userData.walkIn = true;
      return m;
    },
    fringe = [...Array(96)].map((_, i) => {
      const a = (i / 96) * TAU,
        r = i % 2 ? 1.14 : 1.24;
      return [Math.cos(a) * 1.15 * r, Math.sin(a) * 0.62 * r];
    }),
    fin = part(fringe, 0.05, 0.04, '#cdb487'),
    tail = new THREE.Group(),
    still = fin.geometry.attributes.position.array.slice();
  tail.position.x = -1.05 * k;
  tail.add(part([[0.1, -0.12], [-0.68, -0.44], [-0.56, 0], [-0.68, 0.44], [0.1, 0.12]], 0.04, 0.04, '#c6ab7c')); // prettier-ignore
  body.add(tail, fin, part(blob(0, 0, 1.15, 0.62, 77, 60, 0.02), 0.09, 0.05, '#dfc9a1'));
  for (const [x, z, r] of [
    [-0.6, 0.15, 0.1],
    [-0.25, -0.25, 0.13],
    [0.1, 0.28, 0.09],
    [-0.1, 0.05, 0.07],
    [0.35, -0.3, 0.07]
  ])
    // prettier-ignore
    body.add(part(blob(x, z, r, r * 0.75, 7, 20, 0.05), 0.1, 0.01, '#c9ad7d', paper('#c9ad7d')));
  // what shows of him under the sand: hardly anything
  const bed = live(part(blob(0, 0, 1.3, 0.74, 31, 60, 0.03), 0, 0.02, '#e6d5b4', paper('#dcc8a2')));
  const EYES = [[0.66, -0.17], [0.84, 0.12]], // prettier-ignore
    eyes = EYES.map(() =>
      [false, true].map(shut => live(picture('fair-platvisoog' + +shut, eyePic(shut), 0.29 * k, 4, 2)))
    );

  /* ---- the reed ---- */
  const rock = picture('fair-rietrots', rockPic, 0.95, 4, 1, true),
    leaves = live(picture('fair-rietblad', leavesPic, 1.0, 4, 1.6)),
    reed = live(new THREE.Group()),
    plume = picture('fair-rietpluim', tuftPic, 0.56, 4, 2);
  rock.position.set(ROCK[0], WATER_Y - 0.3, ROCK[1]);
  root.add(rock);
  leaves.position.set(ROCK[0] + 0.02, WATER_Y + 0.42, ROCK[1] + 0.02);
  reed.add(picture('fair-rietstengel', stemPic, REED, 3, 1.4), plume);
  plume.position.set(0, REED - 0.24, 0.02);
  for (const m of reed.children) m.userData.walkIn = true;
  reed.position.set(ROCK[0] + 0.12, WATER_Y + 0.44, ROCK[1] + 0.04);
  S.wall(...ROCK, 1.0, 0.3);
  let nods = 0,
    bend = 0,
    yaw = 0,
    pull = 1;

  /* ---- the marks he leaves: three lines in the sand, or foam ---- */
  const marks = [...Array(22)].map((_, i) => {
    const m = live(picture('fair-platvisspoor' + (i % 2), marksPic(i % 2 ? '#f6f1e4' : '#cbb289'), 0.72, 2, 1));
    m.castShadow = m.visible = false;
    m.raycast = () => {};
    return { m, t: 9, sea: !!(i % 2) };
  });
  const mark = () => {
    const sea = onSea(),
      q = marks.filter(w => w.sea === sea).sort((a, b) => b.t - a.t)[0];
    q.t = 0;
    q.m.visible = true;
    const back = 1.25 * k;
    // (drawn from its foot: that is a half of it beside its middle)
    q.m.rotation.set(-Math.PI / 2, 0, f.turn);
    q.m.position.set(
      f.x - Math.cos(f.turn) * back + Math.sin(f.turn) * 0.36,
      (sea ? SEA - 0.02 : SAND) + 0.012,
      f.z + Math.sin(f.turn) * back + Math.cos(f.turn) * 0.36
    );
  };

  /* ---- where he is: lying down in the sand, with her, or on his way to another bed ---- */
  const f = {
    x: BEDS[1][0],
    z: BEDS[1][1],
    turn: 0.12,
    bed: 1,
    // 0 under the sand, 1 on it
    up: 0,
    high: 0,
    vy: 0,
    speed: 0,
    does: 'lies',
    t: 0,
    look: 1
  };
  let ride = null,
    clock = 0,
    blink = 0,
    stood = 0;
  const onSea = () => S.heightAt(ox + f.x, oz + f.z) === null,
    sandy = ['#eadabc', '#d9c4a2', '#cbb289'],
    wet = ['#cfeaf0', '#ffffff', '#9fd3e0'],
    spray = (n, up = 1.6) => S.confetti(ox + f.x, f.y + 0.1, oz + f.z, onSea() ? wet : sandy, n, undefined, up),
    suit = () => fair.parts.disguise,
    wants = () => !!suit()?.wants('s'),
    turnTo = (to, dt, fast = 5) => {
      const d = ((((to - f.turn) % TAU) + TAU + Math.PI) % TAU) - Math.PI;
      f.turn += d * (1 - Math.exp(-dt * fast));
    };
  f.y = SAND;

  /** on him, from wherever she is */
  const board = () => {
    if (S.flying()) return 'on';
    if (S.playing()) return;
    S.walkThen(
      ox + f.x,
      oz + f.z + 0.35,
      () => {
        if (S.playing() || S.where() !== 'regenboog') return;
        ride = {
          t: 0,
          from: [girl.x - ox, girl.z - oz, girl.y],
          does: 'on',
          path: null,
          d: 0,
          idle: 0,
          held: true,
          spin: 0,
          hole: -1,
          trip: false
        };
        f.does = 'rides';
        S.play(riding);
        sfx.hop();
      },
      1.3
    );
  };
  /** the way he goes now: to the reed if she is after it and he is near enough, else round the shore */
  const choose = () => {
    ride.trip = wants() && f.x < -13;
    ride.path = ride.trip ? out : loop;
    ride.d = ride.path.near(f.x, f.z);
    const [x, z] = ride.path.at(ride.d);
    // (he slides over onto it)
    ride.aside = [f.x - x, f.z - z];
  };
  const leap = high => {
    f.vy = Math.sqrt(2 * G * high);
    spray(8, 2);
  };
  const push = () => {
    ride.idle = 0;
    if (f.speed > 3.9 && f.high <= 0 && ride.does === 'goes') {
      leap(0.62);
      ride.spin = 1;
      sfx.boing();
    } else sfx.swish ? sfx.swish(1) : sfx.whoosh();
    f.speed = Math.min(6, f.speed + 1.15);
  };
  const riding = {
    get off() {
      return ride && ride.does === 'goes' && !ride.trip && ride.t > 0.7 ? () => leave() : null;
    },
    tip: {},
    step(dt, inp) {
      const r = ride,
        was = r.t,
        at = s => was < s && r.t >= s;
      r.t += dt;
      r.idle += dt;
      const pushed = !!(inp.x || inp.y || inp.act || inp.tap);
      if (pushed && !r.held && (r.does === 'goes' || r.does === 'back')) push();
      r.held = pushed;
      if (r.does === 'on') {
        // she hops on; he opens his eyes wide, and shakes the sand off
        const q = ease(r.t / 0.45);
        f.up = ease((r.t - 0.35) / 0.35);
        if (at(0.4)) {
          spray(16, 2);
          sfx.rustle(0.7);
        }
        if (r.t > 0.35 && r.t < 0.9) f.turn += Math.sin(r.t * 42) * dt * 2.2;
        sit(q);
        if (q < 1) {
          const y = r.from[2] + (topOf() - r.from[2]) * q + Math.sin(q * Math.PI) * 0.35;
          girl.x = ox + r.from[0] + (f.x - r.from[0]) * q;
          girl.z = oz + r.from[1] + (f.z + 0.02 - r.from[1]) * q;
          girl.lift = y - girl.y;
        }
        if (r.t > 0.95) {
          r.does = 'goes';
          choose();
          f.speed = 1.2;
          sfx.swish ? sfx.swish(1.2) : sfx.whoosh();
        }
        return;
      }
      if (r.does === 'goes' || r.does === 'back' || r.does === 'stops') {
        const cruise = r.does === 'stops' ? 0 : 2.3;
        f.speed += (cruise - f.speed) * (1 - Math.exp(-dt * (r.does === 'stops' ? 5 : f.speed > cruise ? 0.6 : 2)));
        const end = r.path !== loop ? r.path.long - r.d : 99;
        if (end < 3) f.speed = Math.min(f.speed, 0.35 + end * 1.5);
        r.d += f.speed * dt;
        const [x, z] = r.path.at(r.d),
          [x1, z1] = r.path.at(r.d + 0.45),
          [x0, z0] = r.path.at(r.d - 0.15);
        for (const i of [0, 1]) r.aside[i] *= Math.exp(-dt * 1.6);
        f.x = x + r.aside[0];
        f.z = z + r.aside[1];
        turnTo(Math.atan2(-(z1 - z0), x1 - x0), dt);
        // over a hole the sea blows them up
        const hole = fair.parts.ashore.holes.findIndex(q => Math.hypot(q[0] - f.x, q[1] - f.z) < 0.55);
        if (hole >= 0 && hole !== r.hole) {
          fair.parts.ashore.blow(hole);
          leap(0.95 + f.speed * 0.08);
          sfx.giggle && sfx.giggle();
        }
        r.hole = hole;
        if (r.trip && r.does === 'goes' && end < 0.06) {
          r.does = 'picks';
          r.t = 0;
          f.speed = 0;
        } else if (r.does === 'back' && end < 0.5) leave(true);
        else if (r.path === loop && r.idle > 16) leave();
        // (a free ride, and she is sent away meanwhile? That cannot be; but the reed may be wanted when he comes past the west)
        if (r.does === 'stops' && (f.speed < 0.5 || r.t > 1)) {
          r.does = 'hops';
          r.t = 0;
          r.from = [f.x, f.z, topOf()];
          r.to = [[0.1, -1.0], [0.1, 1.0], [-1.6, 0], [1.6, 0]].map(([u, v]) => [f.x + u, f.z + v]).find(([u, v]) => S.free(ox + u, oz + v) && S.heightAt(ox + u, oz + v) !== null) || [f.x, f.z]; // prettier-ignore
          sfx.hop();
        }
      }
      if (r.does === 'picks') pick(at);
      if (r.does === 'hops') {
        const q = Math.min(1, r.t / 0.45),
          y = S.heightAt(ox + r.to[0], oz + r.to[1]) ?? SAND;
        girl.x = ox + r.from[0] + (r.to[0] - r.from[0]) * q;
        girl.z = oz + r.from[1] + (r.to[1] - r.from[1]) * q;
        girl.lift = r.from[2] + (y - r.from[2]) * q + Math.sin(q * Math.PI) * 0.4 - girl.y;
        girl.poseName = 'up';
        girl.lean = 0;
        if (q >= 1) {
          const gave = r.gave;
          ride = null;
          S.stopPlay();
          sfx.thud(0.5);
          goAway();
          if (gave) suit().glad();
        }
        return;
      }
      sit(1);
    }
  };
  const leave = gave => {
    ride.does = 'stops';
    ride.t = 0;
    ride.gave = gave;
  };
  /** she takes the reed by its tuft, it bends down to her, and off it comes */
  const pick = at => {
    const r = ride;
    turnTo(Math.PI, 0.016, 3);
    // (as far as her hands, whichever of the two she is)
    const hand = girl.point(kidPoints(girl.kid, 'side', 'hold').hold, 0.03),
      // (and towards us: she stands before the rock)
      [dx, dy, dz] = [hand.x - ox - reed.position.x, hand.y - reed.position.y, hand.z - oz - reed.position.z],
      down = ease((r.t - 0.35) / 0.6);
    if (!r.sprung) {
      r.low = -Math.atan2(Math.hypot(dx, dz), dy);
      yaw = -Math.atan2(dz, dx) * down;
      bend = r.low * down + Math.sin(r.t * 30) * 0.02 * ease((r.t - 0.95) / 0.1);
      pull = 1 + (Math.hypot(dx, dy, dz) / HELD - 1) * down;
    }
    if (at(0.4)) sfx.pluck ? sfx.pluck() : sfx.rustle();
    if (at(1.45)) {
      suit().got('s');
      S.confetti(girl.x - 0.2, girl.y + girl.lift + 1.0, girl.z, ['#b5622f', '#8fae5a', '#6fa76b'], 14, undefined, 2.2);
      r.sprung = 1;
    }
    if (r.sprung) pull = 1;
    if (r.sprung) bend = r.low * Math.exp(-(r.t - 1.45) * 3) * Math.cos((r.t - 1.45) * 14);
    if (at(1.7)) leap(0.28);
    if (r.t > 2.5) {
      bend = 0;
      r.does = 'back';
      r.path = home;
      r.d = 0;
      r.aside = [0, 0];
      r.idle = 0;
    }
  };
  const topOf = () => f.y + 0.1 - 0.13 * (1 - f.up) + f.high;
  /** how she stands on him */
  const sit = q => {
    const dir = f.turn + ride.spin * TAU * (ride.spin > 0 ? 1 : 0),
      c = Math.cos(dir),
      picks = ride.does === 'picks';
    girl.walking = false;
    girl.view = Math.abs(c) > 0.42 || picks ? 'side' : Math.sin(dir) > 0 ? 'back' : 'front';
    girl.face = picks ? -1 : c < 0 ? -1 : 1;
    const fast = f.speed > 3.4 || f.high > 0.05;
    girl.poseName = picks ? (ride.t < 0.3 ? null : ride.sprung ? 'up' : 'hold') : fast ? 'up' : null;
    if (q < 1) return;
    girl.x = ox + f.x - Math.cos(f.turn) * 0.1;
    girl.z = oz + f.z + 0.02;
    // (loose on his back: in a leap she goes up a little higher than he does)
    girl.lift = topOf() + f.high * 0.22 - girl.y;
    girl.lean =
      girl.view === 'side' && !picks
        ? -girl.face * (Math.min(0.16, (f.speed - 1.5) * 0.045) + Math.sin(clock * 5) * 0.025)
        : 0;
  };

  /* ---- alone again: to another bed, and into the sand ---- */
  const goAway = () => {
    f.does = 'goes';
    f.t = 0;
    // (not under her feet; and while she is after the tail he stays in the west)
    const next = [1, 2, 3].map(i => (f.bed + i) % BEDS.length);
    f.bed = wants() ? 0 : (next.find(i => Math.hypot(BEDS[i][0] - f.x, BEDS[i][1] - f.z) > 4) ?? next[0]);
  };
  const alone = dt => {
    f.t += dt;
    const [bx, bz] = BEDS[f.bed],
      far = Math.hypot(bx - f.x, bz - f.z);
    if (f.does === 'goes') {
      const want = f.t < 0.5 ? 0 : Math.min(4.2, 0.4 + far * 1.6);
      f.speed += (want - f.speed) * (1 - Math.exp(-dt * 5));
      if (far > 0.05) {
        const s = Math.min(far, f.speed * dt);
        f.x += ((bx - f.x) / far) * s;
        f.z += ((bz - f.z) / far) * s;
        if (far > 0.4 && f.t > 0.3) turnTo(Math.atan2(-(bz - f.z), bx - f.x), dt, 6);
      } else {
        f.does = 'digs';
        f.t = 0;
        f.speed = 0;
      }
    } else if (f.does === 'digs') {
      // (a shiver, and the sand is over him)
      f.turn += Math.sin(f.t * 38) * dt * 2.4;
      f.up = 1 - ease(f.t / 1.1);
      if (Math.floor(f.t * 6) !== Math.floor((f.t - dt) * 6)) spray(5, 1.3);
      if (f.t - dt <= 0) sfx.rustle(0.5);
      if (f.t > 1.15) f.does = 'lies';
    } else {
      f.up = 0;
      f.speed = 0;
    }
  };

  S.tap(body, board, 'platvis');
  S.tap(bed, board, 'platvis');
  for (const q of eyes) for (const m of q) S.tap(m, board, 'platvis');
  // the reed from the shore: she would love to, but it is too far. He takes her, once she is after it
  const sway = () => {
    nods = 1;
    sfx.rustle(0.5);
    if (wants()) return board();
  };
  for (const m of [reed, leaves, rock]) S.tap(m, sway, 'riet');

  fair.parts.flatfish = { board };
  return {
    step({ dt }) {
      clock += dt;
      const here = S.where() === 'regenboog';
      // (a ride that was broken off, by the story book or another film)
      if (ride && S.playing() !== riding) {
        ride = null;
        bend = 0;
        Object.assign(f, { does: 'lies', x: BEDS[f.bed][0], z: BEDS[f.bed][1], up: 0, high: 0, vy: 0, turn: 0.12 });
      }
      const gx = girl.x - ox,
        gz = girl.z - oz,
        near = Math.hypot(gx - f.x, gz - f.z);
      if (!ride) {
        // (she comes back from the doors: then he lies in the west, where she comes onto the sand)
        if (f.does === 'lies' && wants() && f.bed && near > 12) [f.x, f.z, f.bed] = [...BEDS[0], 0];
        alone(dt);
        // she stands still on top of him: that is stepping on
        stood =
          here && f.does === 'lies' && !S.playing() && !S.flying() && near < 0.5 && !girl.walking ? stood + dt : 0;
        if (stood > 0.35) {
          stood = 0;
          board();
        }
      }
      // up and down: leaps, and the edge of the water
      const ground = onSea() ? SEA + Math.sin(clock * 2.2) * 0.03 : SAND;
      if (ground < f.y - 0.1 && f.up === 1 && f.y > SEA + 0.1) spray(6, 1.6);
      f.y += (ground - f.y) * (1 - Math.exp(-dt * 7));
      if (f.vy || f.high > 0) {
        f.high += f.vy * dt;
        f.vy -= G * dt;
        if (f.high <= 0) {
          f.high = f.vy = 0;
          spray(10, 1.8);
          onSea() ? sfx.splash(0.5) : sfx.thud(0.4);
        }
      }
      if (ride?.spin) ride.spin = Math.max(0, ride.spin - dt / 0.6);
      const turn = f.turn + (ride?.spin || 0) * TAU;
      body.visible = f.up > 0.01;
      body.position.set(f.x, f.y - 0.13 * (1 - f.up) + f.high, f.z);
      body.rotation.y = turn;
      bed.visible = f.up < 0.6;
      bed.position.set(f.x, SAND + 0.012, f.z);
      bed.rotation.y = f.turn;
      if (body.visible) {
        // the fin ripples from his nose to his tail, the faster the faster he goes
        const p = fin.geometry.attributes.position,
          go = clock * (5 + f.speed * 3.2),
          deep = 0.018 + Math.min(0.03, f.speed * 0.008);
        for (let i = 0; i < p.count; i++) {
          const x = still[i * 3];
          p.setY(i, still[i * 3 + 1] + Math.sin(x * 7 + go) * deep);
        }
        p.needsUpdate = true;
        tail.rotation.y = Math.sin(clock * (4 + f.speed * 2.5)) * (0.1 + Math.min(0.3, f.speed * 0.09));
      }
      // his eyes look at her; beside him he shuts them, and is gone
      blink += dt;
      if (!ride && near > 0.3) f.look = gx < f.x ? -1 : 1;
      else if (ride) f.look = Math.cos(turn) < 0 ? -1 : 1;
      const shut = ride
          ? ride.does === 'on' && ride.t < 0.4
          : (f.does === 'lies' && here && near < 1.5) || blink % 4.3 > 4.15,
        [cs, sn] = [Math.cos(turn), Math.sin(turn)];
      eyes.forEach((q, e) => {
        const [u, v] = EYES[e].map(n => n * k);
        q.forEach((m, i) => {
          m.visible = !!i === shut;
          m.position.set(f.x + u * cs + v * sn, f.y + 0.085 * f.up - 0.03 * (1 - f.up) + f.high, f.z - u * sn + v * cs);
          m.scale.x = f.look;
        });
      });
      // his trail
      if (f.speed > 0.8 && f.high <= 0.02) {
        f.trail = (f.trail || 0) + f.speed * dt;
        if (f.trail > 0.62) {
          f.trail = 0;
          mark();
        }
      }
      for (const q of marks) {
        if (!q.m.visible) continue;
        q.t += dt;
        const left = 1 - q.t / (q.sea ? 1.2 : 5);
        q.m.visible = left > 0;
        q.m.scale.setScalar(Math.min(1, left * 2.5) + 0.001);
      }
      // the reed in the wind
      nods = Math.max(0, nods - dt * 0.9);
      if (ride?.does !== 'picks') {
        pull = 1;
        yaw = 0;
      } else if (ride.sprung) yaw *= Math.exp(-dt * 6);
      reed.rotation.y = yaw;
      reed.scale.y = pull;
      reed.rotation.z = bend + Math.sin(clock * 1.1) * 0.05 + Math.sin(clock * 9) * 0.12 * nods;
      leaves.rotation.z = Math.sin(clock * 1.1 + 0.6) * 0.03 + Math.sin(clock * 9) * 0.06 * nods;
      plume.visible = !suit()?.has('s');
    },
    toys: {
      platvis: {
        state: () => ({
          x: +f.x.toFixed(2),
          z: +f.z.toFixed(2),
          does: ride ? ride.does : f.does,
          trip: !!ride?.trip,
          speed: +f.speed.toFixed(1),
          high: +f.high.toFixed(2),
          bed: f.bed,
          near: +near0().toFixed(2)
        })
      }
    },
    // the corner where the shore goes round into the wood: the rock with the reed is in the picture from her first step on the sand
    shots: [
      {
        name: 'rietrots',
        zone: [-34, 41.4, -22.2, 53],
        pad: 0.4,
        ax: -27.4,
        az: 46.4,
        fx: 0.1,
        fz: 0.1,
        lag: 0.9,
        span: 14.8,
        tall: 9,
        rise: 0.23,
        riseTall: 0.34,
        ly: 0.6,
        fy: 1,
        dof: 0.45,
        range: 4
      }
    ],
    spots: { platvis: [BEDS[0][0], SAND + 0.1, BEDS[0][1]], riet: [ROCK[0], 0.6, ROCK[1]] }
  };
  function near0() {
    return Math.hypot(girl.x - ox - f.x, girl.z - oz - f.z);
  }
}
