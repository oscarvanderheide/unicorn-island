// The station (docs/islands/regenboog-fair-plan.md, steps 16, 19 and 20): the last parcel on the rails, in it their own boat; the ride;
// and later the ordinary cart. The boat and the cart themselves, and all that rolls, are fair-ride.js.
import { THREE, card, slab, paper, whiteEdge, circlePts } from './kit.js';
import { SPOTS } from './fair.js';

const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k));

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

  /* the gate behind the rails, and the boards before them */
  const gate = new THREE.Group();
  gate.userData.walkIn = true;
  for (const s of [-1, 1]) {
    const m = card(box4(0.2, 0, 3.1), 0.14, paper('#c9a9e0'), whiteEdge);
    m.position.set(s * 2.05, 0, 0);
    gate.add(m);
  }
  ['#f2ca62', '#fbf5ea', '#f2ca62', '#fbf5ea', '#f2ca62', '#fbf5ea', '#f2ca62'].forEach((c, i) => {
    // (an awning in strips, each with a round end)
    const w = 0.68,
      m = card(
        [
          [-w / 2, 0.95],
          [-w / 2, 0.1],
          ...Array.from({ length: 7 }, (_, k) => {
            const a = Math.PI + (k / 6) * Math.PI;
            return [(Math.cos(a) * w) / 2, 0.1 + Math.sin(a) * 0.2];
          }),
          [w / 2, 0.95]
        ],
        0.06,
        paper(c),
        whiteEdge
      );
    m.position.set((i - 3) * w, 2.95, 0.12);
    gate.add(m);
  });
  gate.position.set(x + 0.2, 0, z - 2.1);
  const gateW = fair.twin(gate);
  for (const g of [gate, gateW]) {
    root.add(g);
    S.glue(g);
    // (out of the picture while she is at the teacups, north of it: it would hang before her)
    let shown = g.visible;
    Object.defineProperty(g, 'visible', {
      get: () =>
        shown && !(girl.z < S.at([0, 11.6])[1] && girl.x < S.at([-37.2, 0])[0] && girl.x > S.at([-48.5, 0])[0]),
      set: v => (shown = v)
    });
  }
  for (let i = 0; i < 5; i++)
    root.add(
      slab(
        [
          [x + 0.75 + i * 0.48, z + 0.1],
          [x + 1.19 + i * 0.48, z + 0.1],
          [x + 1.19 + i * 0.48, z + 1.9],
          [x + 0.75 + i * 0.48, z + 1.9]
        ],
        0.02,
        0.03,
        paper(i % 2 ? '#cfa878' : '#c79e6c'),
        whiteEdge
      )
    );

  /* the last parcel: her own paper round the boat, five pieces that fall open, tied with the ribbon's end */
  const W = 2.5,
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

  // (nobody walks through what stands on the rails, or waits behind it, where she would not be seen)
  S.wall(x + 0.2, z - 1.4, 1.6, 1.75);
  // (a step aside, where the paper does not fall on her)
  const there = then => () => S.walkThen(px + 0.75, pz, then, 1.6);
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
    HOME = 11.6,
    END = 13.8;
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
          rails = [0.3, 0.55, 0.78].map((k, i) => [
            UP + 1.1 + i * 0.7,
            ride.back(k),
            10 + i,
            0.2 - i * 0.14,
            [0, -0.65, -0.95][i]
          ]);
        between(
          joy,
          [
            [2.3, ...a],
            [WHEELS + 0.9, ...b],
            [UP, ...b],
            ...rails,
            [UP + 3.4, [sx, sy - 0.8, sz], 14, -0.36, -0.6],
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
        if (hit(UP + 3.5)) twinkle();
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
  /* She has the ribbon's end, and the unicorn sees it first: high over the garden, at the top of the rails, hangs the star. Once, a few
     seconds; a tap brings her back. Not to the boat: that she finds herself */
  let seen = false,
    look = -1,
    winding = false;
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
          [3.4, [(her[0] + sx) / 2 - 2, 5, 9], 19, 0.2],
          [5.2, [sx, sy - 0.8, sz], 15, -0.36],
          [8, [sx, sy - 0.8, sz], 15, -0.36],
          [10.6, her, 11, 0.3]
        ],
        look
      );
      if (hit(5.3)) twinkle();
      if (hit(9)) lookUp(false);
      if (look > 10.6) S.stopPlay();
    }
  };
  // the way she winds up the ribbon, with how much of it is in the ball by then (the line itself: fair-garden.js)
  const WAY = [
    // (through the arch of the garden's gate)
    [0.09, -8.2, 18.6],
    [0.15, -10.6, 16.9],
    [0.24, -13.8, 17.0],
    [0.36, -19.2, 16.7],
    [0.5, -25.0, 16.9],
    [0.62, -30.0, 16.3],
    [0.75, -35.5, 16.5],
    [0.86, -40.0, 17.1]
  ];
  const wind = () => {
    const next = WAY.find(([k]) => k > fair.ribbon() + 0.02);
    winding = !!next;
    if (next) S.walkThen(...S.at([next[1], next[2]]), wind, 1.2);
    else S.walkThen(px + 0.75, pz, () => {}, 1.6);
  };
  S.tap(
    parcel,
    () => {
      // (from across the garden: she goes there along the ribbon, winding it up. The next tap opens it)
      if (fair.at() === 'ribbon' && fair.ribbon() < 0.86 && Math.hypot(girl.x - px, girl.z - pz) > 6) return wind();
      there(() => {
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
      })();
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
        if (winding && here) wind();
      }
      if (!fair.past('ribbon')) seen = false;
      if (at === 'ribbon' && here && !seen && girl.x < S.at([-18.6, 0])[0]) {
        seen = true;
        if (fair.ribbon() < 0.6 && !S.flying()) {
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
