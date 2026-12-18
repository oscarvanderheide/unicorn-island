import { blob } from './kit.js';
import { hedge, tree, cub, ring } from './biscuit-cards.js';

// The honey bear's three cubs are hiding round the clearing (Oscar, on the first try: "the game to find the three baby
// bears is way too easy it requires no exploration or thinking or wondering at all"). Nothing points the way. Each hides
// somewhere real and gives itself away only to who looks: one of three bushes giggles and shows an ear, one cub peeks
// out from behind one of the trees by the wall, and one sleeps on a doughnut ring in the pond down the south bay, which
// the camera only shows once she walks down there. Tapping the wrong bush or tree still answers (a rustle, petals); a
// child who is stuck long gets bigger peeks and louder giggles. They can be found in any order, even before she has met
// the bear: a found cub runs home to him by itself.
// (Oscar, 2026-12-18: "the small bears in the starting area should only reveal themselves after having interacted with the
// crying bear": until she has met him they are not there; cubs found before that in an older game stay home. And "once the
// bear in the water is found, let me float around the water in his donut": with the third cub home, a tap on the empty
// ring and she climbs in and paddles about the pond, steered as the boat is; a tap on her and she hops ashore)
export function cubHunt(S, { prop, ground, wall, ox, oz, burst, coats }) {
  const { girl, gear, sfx } = S;
  const mask = () => gear.cubMask ?? (1 << (gear.cubsHome || 0)) - 1;
  const home = i => !!(mask() & (1 << i));
  // where each cub stands next to its father when it gets home (he is at 0.85, 2.54)
  const slot = i => [1.71 + i * 0.73, 2.85 + i * 0.13];
  let time = 0,
    ready = false,
    run = null,
    idle = 0,
    wasE = false,
    wasP = false;
  const near = (x, z, r) => Math.hypot(girl.x - ox - x, girl.z - oz - z) < r;
  // a tap: she walks over, then it happens (any time, also while the cubs are not hinting yet)
  function bind(node, x, z, go) {
    node.userData.mobileTarget = node.userData.tapWhenVisible = true;
    S.tap(node, () => {
      if (!node.visible || S.playing()) return;
      S.walkThen(
        ox + x,
        oz + z,
        () => {
          if (node.visible && !S.playing() && near(x, z, 1.4)) go();
        },
        1.15
      );
    });
  }
  const babies = coats.map(c => prop(cub(c, false, 0.84), 0, 0));
  babies.forEach(b => (b.visible = false));
  function found(i, from, land) {
    if (home(i) || run || !gear.metCub) return;
    run = { i, from, land, t: 0 };
    idle = 0;
    sfx.giggle();
    burst(from[0], from[1] + 0.5, from[2], 10);
  }

  // ---- the west: three bushes in a row; the cub is in the one furthest from the bear, nearest the rainbow
  const bushAt = [
    [-14.8, 3.3],
    [-11.8, 3.65],
    [-8.8, 3.2]
  ];
  const bushes = bushAt.map(([x, z], i) => prop(hedge(1.6, i === 1), x, z));
  ground(blob(-11.8, 4.1, 5.2, 1.5, 71, 40), 0.011, '#c3d891');
  const shake = [0, 0, 0];
  // the cub crouches behind the first bush; only its ears come up over it
  const ears = prop(cub(coats[0], false, 0.84), -15, 3.05);
  bushes.forEach((b, j) => {
    const [x, z] = bushAt[j];
    bind(b, x, z + 1.25, () => {
      shake[j] = 0.8;
      sfx.rustle();
      if (j === 0 && !home(0)) found(0, [x - 0.2, 0.5, z - 0.25], [x + 0.6, z + 1.9]);
      else burst(x, 1.1, z, 4);
    });
  });

  // ---- the east: three candy-floss trees standing apart on the open lawn; the cub sits up in the middle one and
  // leans out from behind its crown now and then
  const treeAt = [
    [11.6, 6.6],
    [15.6, 4.6],
    [19.1, 7.4]
  ];
  const trees = treeAt.map(([x, z], j) => prop(tree([3.9, 4.3, 3.6][j], ['#8cceb2', '#f3a5bf', '#a5cec7'][j]), x, z));
  // (kept on the bay's lawn: it reached out over the shore, Oscar 2026-12-18 "the green patch is extending too far, even above
  // the water")
  ground(blob(15.0, 6.0, 4.6, 2.0, 77, 40), 0.011, '#a6d9bb');
  const perch = [treeAt[1][0], 1.95, treeAt[1][1] - 0.4];
  const peeker = prop(cub(coats[1], false, 0.84), perch[0], perch[2], perch[1]);
  const sway = trees.map(() => 0);
  trees.forEach((t, j) => {
    const [x, z] = treeAt[j];
    bind(t, x + 0.5, z + 1.3, () => {
      sway[j] = 1;
      sfx.rustle();
      burst(x, 2.9, z + 0.3, 7);
      if (j === 1 && !home(1)) found(1, [perch[0] - 1.3, perch[1], perch[2] + 0.5], [x - 1.4, z + 1.8]);
    });
  });

  // ---- the south bay: a pond, and a cub asleep on a doughnut ring drifting round it
  const pond = [0.35, 14.55];
  ground(blob(pond[0], pond[1], 5.66, 2.22, 55, 48), 0.013, '#83ced2');
  ground(blob(pond[0] + 0.1, pond[1] + 0.08, 4.8, 1.81, 54, 48), 0.021, '#6eb6c5');
  wall(pond[0], pond[1], 4.9, 1.75);
  const float = prop(ring(), 0, 0, 0.03);
  const sleeper = prop(cub(coats[2], false, 0.84, true), 0, 0, 0.12);
  // where the ring is: drifting slowly round, or pulled to the shore by her splash
  let drift = 0,
    pull = null,
    snore = 0;
  // her ride in the ring, once its cub is home: where it is (the stage's measure) and how fast it goes
  let ride = null,
    rides = 0;
  const RX = 3.9,
    RZ = 1.1;
  const ringAt = () => {
    if (ride) return [ride.x, ride.z];
    const a = drift * 0.22;
    let x = pond[0] + 3 * Math.sin(a),
      z = pond[1] + 0.55 * Math.cos(a * 1.3);
    if (pull) {
      const k = Math.min(1, pull.t / 1.8),
        e = k * k * (3 - 2 * k);
      x = pull.x + (pull.tx - pull.x) * e;
      z = pull.z + (pull.tz - pull.z) * e;
    }
    return [x, z];
  };
  const shore = () => [Math.max(-3.5, Math.min(4, ringAt()[0])), 11.75];
  function splash() {
    if (pull || home(2)) return;
    const [x, z] = ringAt();
    sfx.splash();
    burst(x, 0.3, z - 0.6, 5);
    pull = { x, z, tx: girl.x - ox + 0.9, tz: 12.75, t: 0 };
  }
  // the ride: she climbs in from the shore, paddles about steered as the boat is, and hops ashore on a tap on her
  const inPond = (x, z) => ((x - pond[0]) / RX) ** 2 + ((z - pond[1]) / RZ) ** 2;
  const floatToy = {
    steer: true,
    at: () => [ox + ride.x, oz + ride.z],
    step(dt, inp) {
      ride.t += dt;
      if (ride.mode === 'in' || ride.mode === 'off') {
        const k = Math.min(1, ride.t / 0.55),
          [fx, fz] = ride.from,
          [tx, tz] = ride.mode === 'in' ? [ride.x, ride.z] : ride.to;
        girl.x = ox + fx + (tx - fx) * k;
        girl.z = oz + fz + (tz - fz) * k;
        girl.lift = Math.max(0.001, Math.sin(k * Math.PI) * 0.5 + (ride.mode === 'in' ? 0.12 * k : 0.12 * (1 - k)));
        girl.poseName = (ride.mode === 'in') === k > 0.5 ? 'sit' : null;
        if (k >= 1) {
          if (ride.mode === 'in') {
            ride.mode = 'float';
            ride.t = 0;
            sfx.splash();
            burst(ride.x, 0.2, ride.z, 4);
          } else {
            drift = Math.asin(Math.max(-1, Math.min(1, (ride.x - pond[0]) / 3))) / 0.22;
            ride = null;
            girl.poseName = null;
            girl.lift = 0;
            if (S.uni) S.uni.busy = false;
            S.stopPlay();
          }
        }
        return;
      }
      // afloat: a push or a finger on the water steers it, slowly, and it drifts on a little when let go
      const m = inp.move || (inp.x ? [inp.x, 0] : inp.y ? [0, inp.y] : null);
      if (m) {
        const k = Math.min(1, dt * 2);
        ride.vx += (m[0] * 1.3 - ride.vx) * k;
        ride.vz += (m[1] * 1.3 - ride.vz) * k;
      } else {
        const k = Math.exp(-dt * 1.2);
        ride.vx *= k;
        ride.vz *= k;
      }
      let nx = ride.x + ride.vx * dt,
        nz = ride.z + ride.vz * dt;
      // (the bank: it bumps softly back off it; pushed on against it a moment, a finger on the land beyond, and she climbs
      //  out there)
      if (inPond(nx, nz) > 1) {
        const q = Math.sqrt(inPond(nx, nz));
        nx = pond[0] + (nx - pond[0]) / q;
        nz = pond[1] + (nz - pond[1]) / q;
        if (Math.hypot(ride.vx, ride.vz) > 0.6) sfx.thud();
        ride.vx *= -0.3;
        ride.vz *= -0.3;
      }
      // (at the bank and pushed on outwards: it bobs to and fro against it, so it counts while it is near the edge)
      const outward = m && (m[0] * (nx - pond[0])) / (RX * RX) + (m[1] * (nz - pond[1])) / (RZ * RZ) > 0;
      ride.bank = outward && inPond(nx, nz) > 0.8 ? (ride.bank || 0) + dt : 0;
      ride.x = nx;
      ride.z = nz;
      if (Math.abs(ride.vx) > 0.15) girl.face = Math.sign(ride.vx);
      if (Math.hypot(ride.vx, ride.vz) > 0.4 && Math.floor(ride.t * 1.4) !== Math.floor((ride.t - dt) * 1.4)) sfx.swish(1);
      girl.x = ox + ride.x;
      girl.z = oz + ride.z - 0.02;
      girl.lift = 0.12 + 0.03 * Math.sin(time * 1.7);
      girl.poseName = 'sit';
      girl.view = 'front';
      if (inp.act || ride.bank > 0.5) {
        // ashore on the side nearest her, out past the pond's bank (its wall: 4.9 by 1.75 either way of its middle), on
        // open ground
        const dx = (ride.x - pond[0]) / 4.9,
          dz = (ride.z - pond[1]) / 1.75,
          cands = [
            Math.abs(dz) >= Math.abs(dx)
              ? [ride.x, pond[1] + Math.sign(dz || 1) * 2.35]
              : [pond[0] + Math.sign(dx) * 5.5, ride.z],
            [ride.x, pond[1] + Math.sign(dz || 1) * 2.35],
            [ride.x, pond[1] - Math.sign(dz || 1) * 2.35],
            [pond[0] + 5.5, pond[1]],
            [pond[0] - 5.5, pond[1]]
          ],
          to = cands.find(([x, z]) => S.free(ox + x, oz + z, 0));
        if (to) {
          ride.mode = 'off';
          ride.t = 0;
          ride.from = [ride.x, ride.z];
          ride.to = to;
          sfx.hop();
        }
      }
    }
  };
  function board() {
    if (S.playing() || ride || run) return;
    const [x, z] = shore();
    S.walkThen(
      ox + x,
      oz + z,
      () => {
        if (S.playing() || ride || !near(x, z, 1.5)) return;
        const [rx, rz] = ringAt();
        ride = { mode: 'in', t: 0, x: rx, z: rz, vx: 0, vz: 0, from: [girl.x - ox, girl.z - oz] };
        rides++;
        pull = null;
        if (S.uni) S.uni.busy = true;
        sfx.boing();
        S.play(floatToy);
      },
      1.15
    );
  }
  for (const o of [float, sleeper]) {
    o.userData.mobileTarget = o.userData.tapWhenVisible = true;
    S.tap(o, () => {
      if (home(2) && !run) return board();
      if (S.playing() || home(2)) return;
      const [x, z] = shore();
      S.walkThen(ox + x, oz + z, () => near(x, z, 1.5) && splash(), 1.15);
    });
  }

  function step(dt, on) {
    time += dt;
    ready = on;
    // (the half minute counts only while the cubs are being looked for)
    if (ready) idle += dt;
    // a child who has looked a long while without finding one gets louder, longer hints
    const stuck = idle > 30,
      period = stuck ? 3.6 : 6.5,
      peek = (i, len) => {
        const k = (time + i * 2.1) % period;
        return ready && k < len ? Math.sin((Math.PI * k) / len) : 0;
      };

    // west
    const e = home(0) || run?.i === 0 ? 0 : peek(0, stuck ? 2 : 1.3);
    ears.visible = !!gear.metCub && !home(0) && run?.i !== 0;
    ears.position.y = -0.3 + (stuck ? 1.4 : 1.1) * e;
    if (e > 0 && !wasE && near(-13, 3.5, stuck ? 16 : 10)) sfx.giggle();
    wasE = e > 0;
    bushes.forEach((b, j) => {
      shake[j] = Math.max(0, shake[j] - dt);
      const tell = j === 0 && e > 0.3;
      b.rotation.z = shake[j] > 0 || tell ? 0.07 * Math.sin(time * 16) * (tell ? e : 1) : 0;
    });

    // east
    const p = home(1) || run?.i === 1 ? 0 : peek(1, stuck ? 2.4 : 1.6);
    peeker.visible = !!gear.metCub && !home(1) && run?.i !== 1;
    peeker.position.x = perch[0] - 1.5 * p;
    peeker.rotation.z = 0.25 * p;
    if (p > 0 && !wasP && near(perch[0], perch[2] + 1.5, stuck ? 16 : 10)) sfx.giggle();
    wasP = p > 0;
    trees.forEach((t, j) => {
      sway[j] = Math.max(0, sway[j] - dt * 1.2);
      t.rotation.z = 0.05 * sway[j] * Math.sin(time * 12);
    });

    // south
    drift += dt;
    if (pull) pull.t += dt;
    const [rx, rz] = ringAt();
    float.position.set(rx, 0.03 + 0.03 * Math.sin(time * 1.7), rz);
    float.rotation.z = 0.04 * Math.sin(time * 1.3);
    const sleeping = !!gear.metCub && !home(2) && run?.i !== 2;
    sleeper.visible = sleeping;
    sleeper.position.set(rx, 0.1 + 0.03 * Math.sin(time * 1.7), rz - 0.08);
    sleeper.rotation.z = float.rotation.z;
    snore -= dt;
    if (sleeping && snore < 0 && near(pond[0], pond[1], 8)) {
      snore = stuck ? 2.6 : 4.2;
      sfx.snore();
    }
    if (pull && pull.t > 1.9 && sleeping) found(2, [rx, 0.15, rz - 0.08], [rx - 0.3, 11.6]);
    if ((home(2) || !sleeping) && pull && pull.t > 1.9) {
      // the empty ring drifts back out from where she pulled it
      drift = Math.asin(Math.max(-1, Math.min(1, (rx - pond[0]) / 3))) / 0.22;
      pull = null;
    }

    // a found cub: a leap out of its hiding place, then it hops all the way home to its father
    if (run) {
      const { i, from, land } = run,
        b = babies[i],
        [hx, hz] = slot(i);
      run.t += dt;
      const t = run.t,
        leap = Math.min(1, t / 0.9),
        legs = Math.hypot(hx - land[0], hz - land[1]),
        k = Math.min(1, Math.max(0, (t - 1.1) / (legs / 3.2)));
      b.visible = true;
      if (t < 0.9 || k === 0) {
        b.position.set(
          from[0] + (land[0] - from[0]) * leap,
          from[1] * (1 - leap) + Math.sin(leap * Math.PI) * 1.2,
          from[2] + (land[1] - from[2]) * leap
        );
        if (t >= 0.9 && t - dt < 0.9) sfx.boing();
      } else
        b.position.set(
          land[0] + (hx - land[0]) * k,
          Math.abs(Math.sin(k * legs * 1.6)) * 0.35,
          land[1] + (hz - land[1]) * k
        );
      if (k === 1) {
        gear.cubMask = mask() | (1 << i);
        gear.cubsHome = [0, 1, 2].filter(home).length;
        run = null;
        b.visible = false;
        sfx.note([523, 659, 784][i]);
        S.save();
      }
    }
  }
  return {
    home,
    step,
    rides: () => rides,
    state: () => ({ mask: gear.cubMask, returning: run?.i, ready, ride: ride && ride.mode, rides, idle: Math.round(idle), ring: ringAt(), peek: [+ears.position.y.toFixed(2), +(perch[0] - peeker.position.x).toFixed(2), ears.visible, peeker.visible, +time.toFixed(1)] })
  };
}
