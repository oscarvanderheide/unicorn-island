// The station (docs/islands/regenboog-fair-plan.md, steps 16, 19 and 20): the last parcel on the rails, in it their own boat; the ride;
// and later the ordinary cart. The boat and the cart themselves, and all that rolls, are fair-ride.js.
import { THREE, card, slab, paper, whiteEdge, circlePts } from './kit.js';
import { SPOTS } from './fair.js';
import { START, atStation } from './fair-track.js';

const LAMP = paper('#ffe3a0', { extra: { emissive: '#ffc050', emissiveIntensity: 0.6 } });
const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));

/* The station is a small stage: its boards are as high as the cart's floor, so that one step in is enough. Wide steps lead up to it, a low side left and
   right of them; behind the cart stands a paper fan, as large as a house, with a picture of the ride on it. All of it is measured from the middle of what stands
   on the rails (atStation): `a` along the rails, `b` towards us */
export const DECK = 0.96;
const STEPS = 4,
  RISE = DECK / STEPS,
  TREAD = 0.36,
  LEFT = -1.95,
  RIGHT = 1.45,
  // where the boards begin, just beside the cart, and end
  NEAR = 0.7,
  EDGE = 2.2,
  LIP = 0.13,
  oblong = (a0, b0, a1, b1) => [
    [a0, b0],
    [a1, b0],
    [a1, b1],
    [a0, b1]
  ];
/** its floors, the highest first; to be asked for before the ground's (the first floor that holds a spot counts) */
export function stationFloors(S) {
  // (each reaches a little past its own edge: whoever stands close before the next step, a flat card turned to us, would have a foot inside it)
  for (let i = 0; i < STEPS; i++)
    S.floor(DECK - i * RISE, oblong(LEFT, i ? EDGE + (i - 1) * TREAD : NEAR, RIGHT, EDGE + i * TREAD + LIP).map(q => atStation(...q)), 0, 0, i ? 0 : 0.2);
}

export function station(S, fair) {
  const { girl, sfx, root } = S,
    [x, z] = SPOTS.station,
    [px, pz] = S.at(SPOTS.platform),
    { boat, cart } = fair.parts.ride;
  const box4 = (w, y0, y1) => [
    [-w / 2, y0],
    [w / 2, y0],
    [w / 2, y1],
    [-w / 2, y1]
  ];

  /* ---------------- the stage and its steps ---------------- */
  const PINK = '#ef8fa3',
    ROSE = '#f6b9c3',
    CREAM = '#fbf5ea',
    YELLOW = '#f2ca62',
    LILAC = '#c9a9e0',
    TAU = Math.PI * 2;
  const stand = () => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      g.rotation.y = (-START.yaw * Math.PI) / 180;
      return g;
    },
    base = stand(),
    fan = stand();
  const put = (g, m, a, y, b, turn = 0) => {
      m.position.set(a, y, b);
      m.rotation.y = turn;
      g.add(m);
      return m;
    },
    lay = (g, pts, top, thick, hue) => g.add(slab(pts, top, thick, paper(hue), whiteEdge));
  const WIDE = RIGHT - LEFT,
    MID = (LEFT + RIGHT) / 2;
  // (what the rails lie on)
  lay(base, oblong(LEFT, -0.72, RIGHT, NEAR), 0.55, 0.5, LILAC);
  // (the boards, from the back to the front)
  for (let i = 0, n = 8; i < n; i++) {
    const w = WIDE / n;
    lay(base, oblong(LEFT + i * w + 0.012, NEAR, LEFT + (i + 1) * w - 0.012, EDGE + 0.04), DECK, 0.06, i % 2 ? '#e3b27a' : '#d9a56b');
  }
  put(base, card(box4(WIDE, 0, DECK - 0.06), 0.05, paper(LILAC), whiteEdge), MID, 0, NEAR + 0.03);
  for (let i = 1; i < STEPS; i++) lay(base, oblong(LEFT, EDGE + (i - 1) * TREAD - 0.02, RIGHT, EDGE + i * TREAD + 0.04), DECK - i * RISE, 0.05, CREAM);
  for (let i = 0; i < STEPS; i++) {
    // (what one sees of each step from the front: pink with cream dots)
    const y = DECK - (i + 1) * RISE,
      b = EDGE + i * TREAD;
    put(base, card(box4(WIDE, 0, RISE - 0.05), 0.04, paper(i % 2 ? ROSE : PINK), whiteEdge), MID, y, b);
    for (let k = 0; k < 9; k++) put(base, card(circlePts(0.045, k, 10), 0.012, paper(CREAM), whiteEdge), LEFT + ((k + 0.5 + (i % 2) * 0.25) * WIDE) / 9.25, y + 0.095, b + 0.028);
  }
  // the two low sides: level beside the boards, down along the steps, and round at the foot, each with a ball on top there
  {
    const end = EDGE + (STEPS - 1) * TREAD + 0.16,
      up = DECK + 0.42,
      foot = 0.62,
      top = [
        [NEAR, up],
        [EDGE - 0.1, up],
        [end - 0.18, foot],
        ...Array.from({ length: 9 }, (_, i) => {
          const q = Math.PI / 2 - (i / 8) * Math.PI;
          return [end + Math.cos(q) * 0.2, foot - 0.2 + Math.sin(q) * 0.2];
        })
      ];
    for (const a of [LEFT - 0.03, RIGHT + 0.03]) {
      put(base, card([[NEAR, 0], ...top, [end + 0.02, 0]], 0.09, paper(PINK), whiteEdge), a, 0, 0, -Math.PI / 2);
      for (const s of [-1, 1])
        put(base, card([...top.slice(0, 4), ...top.slice(0, 4).map(([b, y]) => [b, y - 0.12]).reverse()], 0.02, paper(CREAM), whiteEdge), a + s * 0.055, 0, 0, -Math.PI / 2);
      put(base, card(circlePts(0.17, 5, 20), 0.12, paper(YELLOW), whiteEdge), a, foot + 0.15, end - 0.02);
    }
  }

  /* ---------------- the fan behind the cart ---------------- */
  {
    // (it stands with its back to the light: a little of its own, or its cream is grey)
    const lit = hue => paper(hue, { extra: { emissive: hue, emissiveIntensity: 0.2 } });
    const BACK = -1.16,
      CX = 0.1,
      Y0 = 1.0,
      R = 2.25,
      N = 13;
    for (const a of [-1.15, 1.35]) put(fan, card(box4(0.24, 0, Y0 + 0.3), 0.1, paper(LILAC), whiteEdge), a, 0, BACK - 0.08);
    for (let i = 0; i < N; i++) {
      // (its folds: one a little forward, the next a little back, each with a round end)
      const a0 = (i / N) * Math.PI,
        a1 = ((i + 1) / N) * Math.PI,
        m = (a0 + a1) / 2,
        half = R * Math.sin((a1 - a0) / 2),
        rim = Array.from({ length: 9 }, (_, k) => {
          const q = m - Math.PI / 2 + (k / 8) * Math.PI,
            c = R * Math.cos((a1 - a0) / 2);
          return [Math.cos(m) * c + Math.cos(q) * half, Math.sin(m) * c + Math.sin(q) * half];
        });
      put(fan, card([[0, 0], ...rim], 0.05, lit(i % 2 ? CREAM : YELLOW), whiteEdge), CX, Y0, BACK + (i % 2 ? -0.035 : 0.035));
      // (a lamp of paper on each fold)
      put(fan, card(circlePts(0.085, i, 14), 0.03, LAMP, whiteEdge), CX + Math.cos(m) * (R - 0.06), Y0 + Math.sin(m) * (R - 0.06), BACK + (i % 2 ? 0.02 : 0.085));
    }
    put(fan, card(Array.from({ length: 19 }, (_, i) => [Math.cos((i / 18) * Math.PI) * 0.62, Math.sin((i / 18) * Math.PI) * 0.62]), 0.05, lit(PINK), whiteEdge), CX, Y0, BACK + 0.09);
    // the round sign on top: a looping, and the red cart head over heels in it
    const sign = new THREE.Group(),
      line = [];
    const at = q => [Math.cos(q) * 0.34, Math.sin(q) * 0.36 + 0.06];
    for (let i = 0; i <= 30; i++) line.push(at(-Math.PI / 2 + (i / 30) * TAU));
    const wide = line.map(([u, v]) => [u * 1.14, (v - 0.06) * 1.14 + 0.06]),
      slim = line.map(([u, v]) => [u * 0.92, (v - 0.06) * 0.92 + 0.06]).reverse();
    put(sign, card(circlePts(0.74, 3, 40), 0.06, lit(PINK), whiteEdge), 0, 0, 0);
    put(sign, card(circlePts(0.62, 4, 40), 0.03, lit(CREAM), whiteEdge), 0, 0, 0.045);
    put(sign, card([...wide, ...slim], 0.02, lit(LILAC), whiteEdge), 0, 0, 0.07);
    put(sign, card([[-0.54, -0.33], [0.54, -0.33], [0.52, -0.26], [-0.52, -0.26]], 0.02, lit(LILAC), whiteEdge), 0, 0, 0.072);
    put(sign, card([[-0.2, 0.0], [0.2, 0.0], [0.24, 0.1], [0.2, 0.17], [-0.2, 0.17], [-0.25, 0.1]].map(([u, v]) => [u, v + 0.12]), 0.03, paper('#d8576b'), whiteEdge), 0, 0, 0.09);
    for (const u of [-0.12, 0.12]) put(sign, card(circlePts(0.065, 6, 12), 0.03, paper(YELLOW), whiteEdge), u, 0.32, 0.1);
    put(fan, sign, CX, Y0 + R + 0.22, BACK + 0.12);
  }
  for (const part of [base, fan]) {
    const w = fair.twin(part);
    for (const g of [part, w]) {
      root.add(g);
      S.glue(g);
      if (part === base) continue;
      // (out of the picture while she is at the teacups, north of it: it would hang before her)
      let shown = g.visible;
      Object.defineProperty(g, 'visible', {
        get: () =>
          shown && !(girl.z < S.at([0, 11.6])[1] && girl.x < S.at([-37.2, 0])[0] && girl.x > S.at([-48.5, 0])[0]),
        set: v => (shown = v)
      });
    }
  }

  /* the last parcel: her own paper round the boat, five pieces that fall open, with a bow on top */
  const W = 3,
    H = 1.75,
    D = 1.15,
    parcel = new THREE.Group(),
    flaps = [];
  parcel.userData.live = parcel.userData.tapWhenVisible = parcel.userData.walkIn = true;
  parcel.rotation.order = 'YZX';
  parcel.visible = false;
  root.add(parcel);
  const flap = (w, dx, dz, ry) => {
    const g = new THREE.Group(),
      hinge = new THREE.Group();
    g.position.set(dx, 0, dz);
    g.rotation.y = ry;
    hinge.add(fair.wrap(box4(w, 0, H), 0.04));
    // (the ribbon down its middle)
    const r = card(box4(0.24, 0, H), 0.06, paper('#8a5fd0'), whiteEdge);
    hinge.add(r);
    g.add(hinge);
    parcel.add(g);
    flaps.push(hinge);
  };
  flap(W, 0, D / 2, 0);
  flap(W, 0, -D / 2, Math.PI);
  flap(D, W / 2, 0, Math.PI / 2);
  flap(D, -W / 2, 0, -Math.PI / 2);
  const lid = new THREE.Group();
  {
    const top = fair.wrap(box4(W, -D / 2, D / 2), 0.05);
    top.rotation.x = -Math.PI / 2;
    lid.add(top);
    // (a bow as big as her head)
    const loop = Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * Math.PI * 2;
      return [0.42 + Math.cos(a) * 0.42, 0.34 + Math.sin(a) * (0.16 + 0.12 * (1 + Math.cos(a)))];
    });
    for (const s of [0, Math.PI]) {
      const m = card(loop, 0.12, paper('#8a5fd0'), whiteEdge);
      m.rotation.y = s;
      m.position.z = s ? 0.01 : 0;
      lid.add(m);
    }
    const knot = card(circlePts(0.17, 41), 0.2, paper('#a67be4'), whiteEdge);
    knot.position.y = 0.34;
    lid.add(knot);
    lid.position.y = H;
    parcel.add(lid);
  }

  // (the back corner of the left side, where it meets the rails: nobody squeezes in between)
  {
    const [cx, cz] = atStation(LEFT - 0.05, NEAR);
    S.solid({ x: cx, z: cz, r: 0.18 });
    // (and nobody stands with her feet in one of the sides)
    for (const a of [LEFT + 0.08, RIGHT - 0.08])
      for (let b = NEAR + 0.25; b < EDGE + STEPS * TREAD - 0.2; b += 0.28) {
        const [sx, sz] = atStation(a, b);
        S.solid({ x: sx, z: sz, r: 0.16 });
      }
  }
  // (nobody waits behind the fan, where she would not be seen)
  S.wall(-47.7, 11.4, 1.3, 1.1);
  const isUp = () => (S.heightAt(girl.x, girl.z) ?? 0) > DECK - 0.1 && Math.hypot(girl.x - px, girl.z - pz) < 5,
    // up on the boards, a step aside, where the paper does not fall on her
    beside = then => () => S.walkThen(...S.at(atStation(0.95, 1.75)), then, 0.8),
    // to the foot of the steps, from where all three walk up together; or from the boards, if she is up there already
    there = then => () => (isUp() ? then() : S.walkThen(px, pz, then, 1.2));
  let open = -1, // (seconds since the bow was pulled)
    idle = 0,
    shake = 0;
  /* the boat is out: the picture stays on it while all three hop for joy. A tap on it in that time is remembered: then they get in at once */
  let burst = 0,
    eager = false,
    boatAt = 0.4, // (where the boat is in that picture, from left to right)
    wide = null; // (that picture)
  const ride = fair.parts.ride,
    [sx, sy, sz] = ride.star,
    trio = () => [girl, S.uni && !S.uni.away ? S.uni : null, S.zus()];
  /** the picture of a film between its fixed points: [when, [x, height, z] in the set's measure, how wide, how high it looks
      from, how far from the side (0 is straight before it, less than 0 from the sea's side)] */
  const between = (film, keys, t) => {
    let i = 0;
    while (i < keys.length - 2 && keys[i + 1][0] <= t) i++;
    const [t0, a, w0, r0, y0 = 0] = keys[i],
      [t1, b, w1, r1, y1 = 0] = keys[i + 1],
      k = ease((t - t0) / (t1 - t0)),
      m = (u, v) => u + (v - u) * k,
      span = m(w0, w1);
    film.look = S.at([m(a[0], b[0]), m(a[2], b[2])]);
    Object.assign(film.shot, {
      span,
      tall: span * 0.75,
      rise: m(r0, r1),
      riseTall: m(r0, r1) + 0.06,
      ly: m(a[1], b[1]),
      yaw: m(y0, y1)
    });
  };
  // (looked at from below, so that behind the star there is only sky, no other island; and no rocket either, for as long as the film lasts)
  let bare = null;
  const only = film => {
    bare = film;
    if (S.shared.rocketUp) S.shared.rocketUp.visible = !film;
  };
  const lookUp = is => {
    for (const f of trio()) if (f) f.view = is ? 'back' : 'side';
  };
  const twinkle = () => {
    sfx.chime();
    ride.twinkle();
  };
  // their own boat, and they are glad; then its little wheels; then up along the rails, to the star; and back
  const WHEELS = 2.6,
    UP = 6,
    HOME = 12.4,
    END = 14.8;
  const joy = {
    rate: 3,
    look: S.at([x + 1.3, z + 0.5]),
    shot: {
      fy: 0,
      fx: 1,
      fz: 1,
      lag: 0.5,
      min: 3,
      glide: 1,
      span: 9,
      tall: 6.8,
      rise: 0.3,
      riseTall: 0.38,
      ly: 0.75,
      dof: 0.3,
      range: 6
    },
    touch(far, cx) {
      if (burst > UP - 0.4 && burst < HOME) burst = HOME - 0.01;
      else if (burst > 0.15 && Math.abs(cx / innerWidth - (burst > WHEELS && burst < HOME ? 0.45 : boatAt)) < 0.26)
        eager = true;
      return { move() {}, end() {}, cancel() {} };
    },
    step(dt) {
      const was = burst,
        all = [girl, S.uni && !S.uni.away ? S.uni : null, S.zus()];
      burst += dt;
      // (one after the other, twice)
      all.forEach((f, i) => {
        for (const at of [0.35, 1.05])
          if (f && was < at + i * 0.13 && burst >= at + i * 0.13) {
            f.hopV = 3.4;
            if (f !== S.uni) f.poseName = 'up';
            if (!i) sfx.cheer();
            if (f === S.uni) sfx.neigh();
          }
      });
      const hit = q => was < q && burst >= q;
      if (hit(2.3)) calm(true);
      if (burst > 2.3) {
        const a = wide,
          b = [[x + 0.1, 0.55, z], 5.6, 0.3],
          // (past the awning first, then round to the sea's side: seen from the lawn the tent stands before the rails)
          // (to where the rails end, and on, straight up: a long way)
          rails = [0.25, 0.5, 0.75].map((k, i) => [
            UP + 1.2 + i * 0.95,
            ride.back(k),
            12 + i * 4,
            0.2 - i * 0.14,
            [0, -0.4, -0.6][i]
          ]);
        between(
          joy,
          [
            [2.3, ...a],
            [WHEELS + 0.9, ...b],
            [UP, ...b],
            ...rails,
            [UP + 4.4, [sx, sy - 0.8, sz], 14, -0.36, -0.6],
            [HOME, [sx, sy - 0.8, sz], 14, -0.36, -0.6],
            [END, ...a]
          ],
          burst
        );
        // (it rolls a little to and fro on them)
        const q = burst - WHEELS - 1;
        ride.nudge(q > 0 && q < 2.1 ? 0.42 * Math.sin((q / 2.1) * Math.PI * 4) * Math.sin((q / 2.1) * Math.PI) : 0);
        if (hit(WHEELS + 1.1) || hit(WHEELS + 1.7) || hit(WHEELS + 2.3)) sfx.tick();
        if (hit(WHEELS + 1.5)) sfx.giggle();
        if (hit(UP - 0.5)) {
          lookUp(true);
          sfx.neigh();
        }
        if (hit(UP + 4.5)) twinkle();
        if (hit(HOME)) lookUp(false);
      }
      if (burst > (eager ? 2 : END)) {
        calm();
        S.stopPlay();
      }
    }
  };
  const calm = (on = false) => {
    for (const f of [girl, S.zus()]) if (f?.poseName === 'up') f.poseName = null;
    if (on) return;
    if (burst > UP - 0.5) lookUp(false);
    burst = 0;
    ride.nudge(0);
  };
  /* They are in the garden, and the unicorn sees it first: high over the garden, at the top of the rails, hangs the star. Once, a few
     seconds; a tap brings her back. Not to the boat: that she finds herself */
  let seen = false,
    look = -1,
    going = false;
  const glimpse = {
    rate: 3,
    look: [0, 0],
    shot: {
      fy: 0,
      fx: 1,
      fz: 1,
      lag: 0.5,
      min: 3,
      glide: 1,
      span: 11,
      tall: 8,
      rise: 0.3,
      riseTall: 0.38,
      ly: 1,
      dof: 0.05,
      range: 9
    },
    touch() {
      if (look > 1.4) look = Math.max(look, 8);
      return { move() {}, end() {}, cancel() {} };
    },
    step(dt) {
      const was = look,
        hit = q => was < q && look >= q,
        [ox, oz] = S.at([0, 0]),
        her = [girl.x - ox, 1.1, girl.z - oz];
      look += dt;
      girl.walking = false;
      // (her sister was still running along: she comes and stands beside her, and looks up too)
      if (fair.parts.beside(dt) && look > 0.8 && look < 9) S.zus().view = 'back';
      if (hit(0.3)) {
        if (S.uni) S.uni.hopV = 3;
        sfx.neigh();
      }
      if (hit(0.8)) {
        lookUp(true);
      }
      between(
        glimpse,
        [
          [0, her, 11, 0.3],
          [1.5, her, 11, 0.3],
          [3.6, [(her[0] + sx) / 2, sy * 0.42, -4], 30, 0.02],
          [5.6, [sx, sy - 0.8, sz], 15, -0.36],
          [8.2, [sx, sy - 0.8, sz], 15, -0.36],
          [10.6, her, 11, 0.3]
        ],
        look
      );
      if (hit(5.7)) twinkle();
      if (hit(9)) lookUp(false);
      if (look > 10.6) S.stopPlay();
    }
  };
  const unwrap = beside(() => {
    if (fair.at() !== 'ribbon') return;
    open = burst = 0;
    eager = false;
    sfx.pop();
    sfx.rustle();
    const [cx, cz] = S.at([x, z]);
    S.confetti(cx, 2.2, cz, ['#8a5fd0', '#e98f8f', '#8fc3e0', '#f2d86b'], 44, undefined, 3.4);
    fair.go('boat');
    // (wide enough for her sister too, wherever she has got to)
    const far = Math.max(3.2, Math.min(6.5, (S.zus()?.x ?? 0) - cx + 0.6));
    joy.look = [cx + far / 2, cz + 0.5];
    joy.shot.span = Math.max(9, far * 1.6 + 3);
    joy.shot.tall = joy.shot.span * 0.75;
    boatAt = 0.5 - far / 2 / joy.shot.span;
    wide = [[x + far / 2, 0.75, z + 0.5], joy.shot.span, 0.3];
    joy.shot.rise = 0.3;
    joy.shot.ly = 0.75;
    only(joy);
    S.play(joy);
  });
  // the wide way through the garden, for a tap on the parcel from far off
  const WAY = [
    // (through the arch of the garden's gate)
    [-8.2, 18.6],
    [-10.6, 16.9],
    [-13.8, 17.0],
    [-19.2, 16.7],
    [-25.0, 16.9],
    [-30.0, 16.3],
    [-35.5, 16.5],
    [-40.0, 17.1]
  ];
  /** along what is left of the way, and then the parcel */
  const along = () => {
    const x0 = girl.x - S.at([0, 0])[0],
      next = WAY.find(([wx]) => wx < x0 - 1.5);
    going = !!next;
    if (next) S.walkThen(...S.at(next), along, 1.2);
    else unwrap();
  };
  S.tap(
    parcel,
    () => {
      // (from across the garden: she goes there along the way, and opens it)
      if (fair.at() === 'ribbon' && Math.hypot(girl.x - px, girl.z - pz) > 6) return along();
      unwrap();
    },
    'grootpak'
  );
  const getIn = there(() => {
    if (fair.at() !== 'boat') return;
    fair.parts.ride.go(() => {
      fair.go('done');
      // (no boat to put them in: then on the jetty)
      if (!S.shared.boat?.launch('regenboog')) {
        [girl.x, girl.z] = fair.stand('done');
        S.cut('off the ride, no boat');
      }
    });
  });
  S.tap(boat, getIn, 'bootopwielen');
  S.tap(
    cart,
    there(() => {
      if (fair.past('done')) fair.parts.ride.go(null, true);
    }),
    'karretje'
  );
  return {
    step({ dt }) {
      const at = fair.at(),
        free = !fair.parts.ride.on(),
        here = S.where() === 'regenboog' && !S.playing();
      if (open >= 0) open += dt;
      // (it springs up out of its paper)
      boat.scale.setScalar(burst > 0 && burst < 1.4 ? 1 + 0.22 * Math.sin(burst * 9) * Math.exp(-burst * 2.6) : 1);
      if (S.playing() !== joy) {
        if (burst) calm();
        if (eager) {
          eager = false;
          if (here) getIn();
        }
      }
      if (bare && S.playing() !== bare) only(null);
      if (look >= 0 && S.playing() !== glimpse) {
        look = -1;
        lookUp(false);
        // (she was on her way to the parcel: on she goes)
        if (going && here) along();
      }
      if (!fair.past('ribbon')) seen = false;
      if (at === 'ribbon' && here && !seen && girl.x < S.at([-18.6, 0])[0]) {
        seen = true;
        // (not when the game opens with her far into the garden)
        if (girl.x > S.at([-30, 0])[0] && !S.flying()) {
          look = 0;
          only(glimpse);
          // (the first picture is where she is)
          glimpse.look = [girl.x, girl.z];
          Object.assign(glimpse.shot, { span: 11, tall: 8.25, rise: 0.3, riseTall: 0.36, ly: 1.1, yaw: 0 });
          S.play(glimpse);
        }
      }
      if (open > 2.4 || !fair.past('boat')) open = -1;
      parcel.visible = (at !== null && !fair.past('boat')) || open >= 0;
      if (free) {
        boat.visible = at === 'boat';
        cart.visible = fair.past('done');
        // (what waits for her moves now and then: the parcel wriggles, the boat rocks and rings its bell)
        const waits = here && (at === 'ribbon' || at === 'boat') && Math.hypot(girl.x - px, girl.z - pz) < 7;
        idle = waits ? idle + dt : 0;
        if (idle > 5) {
          idle = 0;
          shake = 1;
          if (at === 'boat') sfx.chime();
          else sfx.rustle();
        }
        shake = Math.max(0, shake - dt * 0.9);
        boat.rotation.x += Math.sin(shake * 22) * 0.1 * shake;
      }
      parcel.position.set(boat.position.x, boat.position.y - 0.28, boat.position.z);
      parcel.rotation.set(Math.sin(shake * 22) * 0.05 * shake, free ? boat.rotation.y : parcel.rotation.y, 0);
      const k = open < 0 ? 0 : ease((open - 0.1) / 0.7),
        gone = open < 0 ? 0 : ease((open - 1.5) / 0.8);
      flaps.forEach((f, i) => {
        // (the one before the boat blows away at once: it does not come down on whoever stands there)
        const off = i !== 1 || open < 0 ? gone : ease((open - 0.3) / 0.45);
        f.rotation.x = (i === 1 ? 0.9 : 1.9) * k;
        f.scale.setScalar(Math.max(0.01, 1 - off));
        f.position.y = -0.02 * i;
      });
      lid.position.y = H + 2.6 * Math.sin(Math.min(1, Math.max(0, open) / 1.1) * Math.PI * 0.6);
      lid.rotation.y = Math.max(0, open) * 3;
      lid.scale.setScalar(open < 0 ? 1 : Math.max(0.01, 1 - ease((open - 0.3) / 0.7)));
    },
    spots: { grootpak: [x, 1.2, z], bootopwielen: [x, 1, z], karretje: [x, 1, z] }
  };
}
