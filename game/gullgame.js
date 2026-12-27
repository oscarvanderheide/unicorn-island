// The gull's feather (Oscar, 2026-12-03, "B": the lighthouse chick was "not fun, not cute ... confusing"): the gull plays
// the bucket game with her. On the sand between the green mound and the bar three upturned sand buckets stand in a row, the gull behind
// them with a little fish in its beak. While its feather is wanted it hops and calls when she is near.
//   start     walking up to the buckets, or a tap on them or the gull: she stands at their left, the camera close
//   hide      a bucket lifts, the gull drops its fish under it, the bucket comes down
//   shuffle   the buckets swap places two at a time in little arcs, the fish under its own (two swaps, then three, then four)
//   her pick  a tap on a bucket lifts it. The fish: the gull flaps and squawks, picks it up, and plays again. A crab instead:
//             it waves its claws, the fish's bucket lifts too so she sees where it went, and the gull shuffles again
//   three     after three right picks it flaps up over her head and, while its feather is wanted, lets it go: it rocks down
//             into her hands. Otherwise it just cackles and lands
//   there     only while its feather is wanted: before the witch asks, and once she has it and has walked off, buckets and gull are gone
//   leaving   the stick, the arrows, a finger pushing away, or a tap on her
// No fail state: a wrong pick only shows where the fish was. Mine: the crab under the wrong bucket, the counts and speeds.
import { THREE, paper, card } from './kit.js';
import { ANIMALS2 } from './animals2.js';

const SWAPS = [2, 3, 4],
  SWAP_T = [1.15, 0.95, 0.8],
  GAP = 0.6; // between the buckets' middles

export function gullGame(S, x, z) {
  const { girl, sfx } = S,
    [wx, wz] = S.at([x, z]),
    gy0 = S.heightAt(wx, wz);
  let gy = gy0 ?? 0; // (the sand's height; asked again once the island stands, in case it was not there yet)
  const slotX = i => wx + (i - 1) * GAP;
  // the buckets: folded card, upside down (the wide mouth on the sand), a pale rim and a band
  const mesh = (geo, col) => {
    const m = new THREE.Mesh(geo, paper(col, { extra: { flatShading: true } }));
    m.castShadow = m.receiveShadow = true;
    return m;
  };
  const buckets = [0, 1, 2].map(i => {
    const g = new THREE.Group();
    g.userData.live = true;
    const body = mesh(new THREE.CylinderGeometry(0.15, 0.2, 0.32, 8), '#7fbcc0');
    body.position.y = 0.16;
    g.add(body);
    const rim = mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.04, 8), '#f4ead2');
    rim.position.y = 0.02;
    g.add(rim);
    const band = mesh(new THREE.CylinderGeometry(0.168, 0.178, 0.05, 8), '#e98f8f');
    band.position.y = 0.2;
    g.add(band);
    g.position.set(slotX(i), gy, wz);
    S.world(g);
    return { g, slot: i, x: slotX(i), z: wz, up: 0, want: 0 };
  });
  // the little fish under one of them: a card, standing on its belly
  const fish = card(
    [
      [0.14, 0],
      [0.08, 0.06],
      [-0.06, 0.065],
      [-0.15, 0.012],
      [-0.22, 0.065],
      [-0.2, 0],
      [-0.22, -0.065],
      [-0.15, -0.012],
      [-0.06, -0.065],
      [0.08, -0.06]
    ],
    0.01,
    paper('#9fb7c9', { side: THREE.DoubleSide })
  );
  fish.userData.live = true;
  fish.scale.setScalar(0.8); // (small enough that its tail never peeks out from under its bucket)
  fish.visible = false;
  S.world(fish);
  let fishIn = 1; // which bucket it is under (-1: in the gull's beak)
  const gull = S.figure('meeuwspel', ANIMALS2.meeuw),
    crab = S.figure('krabemmer', ANIMALS2.krab);
  gull.thing = crab.thing = false;
  crab.g.scale.setScalar(0.62);
  crab.g.visible = false;
  let gf = 3,
    cf = 0;
  gull.act = () => gull.setFrame(gf);
  crab.act = () => crab.setFrame(cf);
  const home = [wx + GAP + 0.75, wz - 0.15]; // (beside the row on the right, looking at her across the buckets)
  gull.x = home[0];
  gull.z = home[1];
  gull.floatY = gull.y = gy;
  gull.face = -1;

  let mode = null, // null | 'walk' | 'hide' | 'shuffle' | 'wait' | 'right' | 'wrong' | 'prize'
    t = 0,
    round = 0,
    wins = 0,
    picks = 0,
    games = 0,
    swaps = [],
    swapK = 0,
    swapT = 0,
    hp = 'go', // the hiding's steps: 'go' (the gull waddles to the middle bucket), 'lift', 'back'
    wt = 0, // the waddle's clock
    pick = -1,
    feather = false,
    armed = true,
    call = 2,
    nextCry = 0;
  // The witch sends her back for this feather only after seeing the parrot's.
  // (they stay till a game is over, the feather has come down and she has gone: nothing vanishes before her eyes)
  const wanted = () => S.feathers.wants('meeuw');
  const space = S.solid({ x, z, r: -1 });
  let visible;
  const available = () =>
    (!!S.gear.wingTry && wanted()) || (!!visible && (!!mode || Math.hypot(girl.x - wx, girl.z - wz) < 11));
  function show(on) {
    if (visible === on) return;
    visible = on;
    for (const b of buckets) {
      b.g.userData.tapWhenVisible = true;
      b.g.visible = on;
    }
    gull.g.visible = on;
    space.move(x, z, on ? 0.95 : -1);
    if (!on) fish.visible = crab.g.visible = false;
  }
  show(available());
  const spot = [slotX(0) - 0.85, wz + 0.3]; // where she stands: left of the row and a little towards us, so she hides nothing
  const mid = [wx - 0.3, wz - 0.1];
  const game = {
    cinema: true,
    look: mid,
    rate: 1.4,
    shot: {
      span: 5.8,
      tall: 3.4,
      rise: 0.3,
      riseTall: 0.42,
      ly: 0.05,
      fy: 1,
      fx: 1,
      fz: 1,
      lag: 1,
      dof: 0.6,
      range: 2.4,
      min: 3
    },
    step(dt, inp) {
      if (inp.x || inp.y || inp.act) leave();
    },
    // her finger: on a bucket (or near the row) it belongs to the game; further off it pushes her away, and she leaves
    touch(_, cx, cy) {
      if (cx === undefined) return false;
      let best = -1,
        bd = 1e9;
      buckets.forEach((b, i) => {
        const [sx, sy] = S.onScreen(b.x, gy + 0.18, b.z),
          d = Math.hypot(cx - sx, cy - sy);
        if (d < bd) {
          bd = d;
          best = i;
        }
      });
      if (bd < 62) {
        choose(best);
        return true;
      }
      const [mx, my] = S.onScreen(wx, gy + 0.3, wz);
      return Math.hypot(cx - mx, cy - my) < 190;
    }
  };
  const start = () => {
    if (!available() || mode || S.playing()) return false;
    mode = 'walk';
    t = 0;
    S.walkThen(
      spot[0],
      spot[1],
      () => {
        if (mode !== 'walk') return;
        S.play(game);
        games++;
        round = 0;
        wins = 0;
        feather = false;
        hide();
      },
      0.4
    );
    return true;
  };
  const hide = () => {
    mode = 'hide';
    hp = 'go';
    t = 0;
    fishIn = -1;
    gf = 3;
    buckets.forEach(b => (b.want = 0));
  };
  const leave = () => {
    if (!mode || mode === 'walk') return;
    mode = null;
    armed = false;
    buckets.forEach(b => (b.want = 0));
    crab.g.visible = false;
    gf = 3;
    fishIn = -1; // (the fish back in its beak; the gull walks, or flies, home by itself: below)
    if (S.playing() === game) S.stopPlay();
  };
  const choose = i => {
    if (mode !== 'wait') return;
    picks++;
    pick = i;
    buckets[i].want = 1;
    sfx.woodTap();
    mode = i === fishIn ? 'right' : 'wrong';
    t = 0;
  };
  S.tap(gull.g, start);
  gull.onTap = start;
  buckets.forEach(b => S.tap(b.g, start));
  const atSlot = s => buckets.find(b => b.slot === s);
  /** the gull walks as gulls do: quick little steps, rocking from foot to foot, a tiny hop now and then. True when there */
  const waddle = (tx, tz, dt) => {
    const dx = tx - gull.x,
      dz = tz - gull.z,
      d = Math.hypot(dx, dz);
    if (d < 0.02) {
      gull.x = tx;
      gull.z = tz;
      gull.tilt = 0;
      return true;
    }
    const v = Math.min(d, 0.8 * dt);
    gull.x += (dx / d) * v;
    gull.z += (dz / d) * v;
    if (Math.abs(dx) > 0.02) gull.face = dx > 0 ? 1 : -1;
    wt += dt;
    gull.tilt = Math.sin(wt * 16) * 0.13;
    if (Math.floor(wt * 5) !== Math.floor((wt - dt) * 5)) gull.hopV = 0.45;
    return false;
  };
  /** the gull, away from its place by the row (after a game, or a game left half way): down from the air, then home on foot */
  const goHome = dt => {
    if (gull.y > gy + 0.01) {
      const dx = home[0] - gull.x,
        dz = home[1] - gull.z,
        d = Math.hypot(dx, dz),
        v = Math.min(d, 1.6 * dt);
      if (d > 0.001) {
        gull.x += (dx / d) * v;
        gull.z += (dz / d) * v;
        gull.face = dx > 0 ? 1 : -1;
      }
      gull.floatY = gull.y = Math.max(gy, gull.y - 1.1 * dt);
      gf = 1 + (Math.floor(wt * 8) % 2);
      wt += dt;
      gull.tilt = 0;
      return false;
    }
    gull.floatY = gull.y = gy;
    return waddle(home[0], home[1], dt);
  };

  return {
    // (for tests: where the fish is, by its place in the row, 0 left .. 2 right; and where each place is on the screen)
    state: () => ({
      mode,
      round,
      wins,
      picks,
      games,
      visible,
      wanted: wanted(),
      gy,
      gull: [+gull.x.toFixed(3), +gull.y.toFixed(3), +gull.z.toFixed(3)],
      row: buckets.map(b => [+b.x.toFixed(3), +b.z.toFixed(3), b.slot]),
      fishSlot: fishIn >= 0 ? buckets[fishIn].slot : -1,
      screen: [0, 1, 2].map(k => {
        const b = atSlot(k);
        return S.onScreen(b.x, gy + 0.18, b.z).map(Math.round);
      })
    }),
    start,
    step({ dt, time }) {
      show(available());
      if (!visible) return;
      if (!mode) gy = S.heightAt(wx, wz) ?? gy;
      // the buckets ease to where they should be, and up when lifted
      for (const b of buckets) {
        b.up += (b.want - b.up) * Math.min(1, dt * 9);
        b.g.position.set(b.x, gy + b.up * 0.42, b.z);
        b.g.rotation.z = b.up * 0.35 * (b.x < wx ? 1 : b.x > wx ? -1 : 1);
      }
      if (fishIn >= 0) {
        const b = buckets[fishIn];
        fish.visible = true;
        fish.position.set(b.x, gy + 0.065, b.z + 0.02);
      } else fish.visible = false;
      const near = Math.hypot(girl.x - wx, girl.z - wz);
      if (!mode || mode === 'walk') {
        // waiting: the gull with its fish beside the buckets. While its feather is wanted it hops and calls when she is near
        gf = 3;
        for (const b of buckets) {
          b.x += (slotX(b.slot) - b.x) * Math.min(1, dt * 6);
          b.z += (wz - b.z) * Math.min(1, dt * 6);
        } // (a game left half way: the buckets slide back into their row)
        if (!goHome(dt)) return;
        if (near > 2.4) armed = true;
        if (wanted() && near < 7) {
          call -= dt;
          if (call <= 0) {
            call = 3.2 + Math.random();
            gull.hopV = 1.4;
            if (near < 5 && S.audible(gull.x, gull.z) && performance.now() >= nextCry) {
              nextCry = performance.now() + 45000;
              sfx.gull();
            }
          }
        }
        gull.face = girl.x < gull.x ? -1 : 1;
        gull.floatY = gull.y = gy;
        if (!mode && armed && wanted() && near < 1.5 && !S.playing() && !S.riding()) start();
        // (on her way, but she went somewhere else: ready again, so it can never be stuck "on her way")
        if (mode === 'walk') {
          t += dt;
          if (t > 8) mode = null;
        } else t = 0;
        return;
      }
      t += dt;
      // she stands at the row's left and watches
      girl.x = spot[0];
      girl.z = spot[1];
      girl.walking = false;
      girl.face = 1;
      if (mode === 'hide') {
        // the gull waddles over behind the middle bucket, it lifts, the fish drops under it, down it comes, and back it waddles
        const b = atSlot(1);
        gull.floatY = gull.y = gy;
        if (hp === 'go') {
          gf = 3;
          if (waddle(b.x + 0.34, wz - 0.32, dt)) {
            hp = 'lift';
            t = 0;
            gull.face = -1;
          }
          return;
        }
        if (hp === 'lift') {
          gull.face = -1;
          b.want = t > 0.1 && t < 1.2 ? 1 : 0;
          if (t > 0.55 && fishIn < 0) {
            fishIn = buckets.indexOf(b);
            gf = 0;
            gull.hopV = 0.8;
            sfx.peep();
          }
          if (t > 1.6) hp = 'back';
          return;
        }
        if (!waddle(home[0], home[1], dt)) return;
        gull.face = -1;
        mode = 'shuffle';
        t = 0;
        swaps = [];
        swapK = 0;
        swapT = 0;
        let last = -1;
        for (let k = 0; k < SWAPS[round]; k++) {
          let p;
          do p = Math.floor(Math.random() * 3);
          while (p === last);
          last = p;
          swaps.push(
            [
              [0, 1],
              [1, 2],
              [0, 2]
            ][p]
          );
        }
        return;
      }
      if (mode === 'shuffle') {
        // two at a time they swap: one round the front, one round the back. Each swap is finished before the next begins,
        // whatever the frames do (they used to be finished only on a frame just before the end: a long frame skipped it, and
        // the next swap took a bucket from where it no longer was, so two came to stand on top of each other)
        const d = SWAP_T[round];
        if (swapK >= swaps.length) {
          mode = 'wait';
          t = 0;
          gull.hopV = 1.2;
          sfx.gull();
          return;
        }
        const [a, c] = swaps[swapK],
          A = atSlot(a),
          C = atSlot(c);
        if (swapT === 0) {
          gull.hopV = 0.7;
          gull.face = gull.face > 0 ? -1 : 1;
        } // (the gull nudges them with its head: a bob each swap, looking from one to the other)
        swapT += dt;
        const f = Math.min(1, swapT / d),
          e = f * f * (3 - 2 * f);
        A.x = slotX(a) + (slotX(c) - slotX(a)) * e;
        C.x = slotX(c) + (slotX(a) - slotX(c)) * e;
        A.z = wz + Math.sin(f * Math.PI) * 0.32;
        C.z = wz - Math.sin(f * Math.PI) * 0.32;
        if (f >= 1) {
          A.slot = c;
          C.slot = a;
          A.z = C.z = wz;
          swapK++;
          swapT = 0;
          sfx.swish();
        }
        gf = 0;
        return;
      }
      if (mode === 'wait') {
        // it looks at her, head to one side, and waits; a little hop now and then
        gf = 0;
        gull.face = -1;
        if (Math.floor(t / 2.4) !== Math.floor((t - dt) / 2.4)) gull.hopV = 0.9;
        return;
      }
      if (mode === 'right') {
        // the fish! the gull flaps and squawks, takes it back in its beak; the bucket comes down
        gf = t > 0.4 && t < 1.6 ? 1 + (Math.floor(t * 8) % 2) : t >= 1.6 ? 3 : 0;
        if (t > 0.4 && t - dt <= 0.4) {
          gull.hopV = 2.2;
          sfx.gull();
          sfx.chime();
          S.confetti(buckets[pick].x, gy + 0.5, wz, ['#fbf7ee', '#cfeaf0', '#f6d7a0'], 9, undefined, 1.3);
        }
        if (t > 1.6 && fishIn >= 0) {
          fishIn = -1;
          sfx.munch();
        }
        if (t > 1.9) buckets[pick].want = 0;
        if (t > 2.5) {
          wins++;
          if (wins >= 3) {
            mode = 'prize';
            t = 0;
            sfx.flutter();
          } else {
            round = Math.min(2, round + 1);
            hide();
          }
        }
        return;
      }
      if (mode === 'wrong') {
        // a crab under it, waving its claws; then the fish's bucket lifts too, so she sees where it went
        const b = buckets[pick];
        crab.g.visible = t < 2.3;
        crab.x = b.x;
        crab.z = b.z + 0.03;
        crab.floatY = crab.y = gy;
        cf = 1 + (Math.floor(t * 4) % 2);
        if (t > 0.25 && t - dt <= 0.25) sfx.peep();
        if (t > 1.1 && fishIn >= 0) buckets[fishIn].want = 1;
        if (t > 1.2 && t - dt <= 1.2) gull.hopV = 1;
        if (t > 2.3) buckets.forEach(q => (q.want = 0));
        if (t > 2.9) {
          crab.g.visible = false;
          hide(); // (the same round again: the fish goes back under the middle one)
        }
        return;
      }
      if (mode === 'prize') {
        // up it flaps over her head, round once, and (while it is wanted) lets its feather go; then back to its buckets
        const k = Math.min(1, t / 0.9),
          a = t * 2.2;
        gf = 1 + (Math.floor(t * 8) % 2);
        const cx = (spot[0] + wx) / 2,
          cz = wz - 0.1;
        gull.x = home[0] + (cx + Math.cos(a) * 0.8 - home[0]) * k;
        gull.z = home[1] + (cz + Math.sin(a) * 0.35 - home[1]) * k;
        gull.floatY = gull.y = gy + k * (1.35 + Math.sin(t * 3) * 0.1);
        gull.face = -Math.sin(a) > 0 ? 1 : -1;
        game.look = [(spot[0] + wx) / 2, wz];
        game.shot.span = 6.4;
        game.shot.ly = 0.75;
        if (t > 1.6 && t - dt <= 1.6) {
          sfx.gull();
          if (wanted() && !feather) {
            feather = true;
            S.feathers.float('meeuw', gull.x, gull.y + 0.2, gull.z);
          } else sfx.cheer?.();
        }
        if (t > 3.2 && !S.feathers.floating()) {
          game.look = mid;
          game.shot.span = 5.8;
          game.shot.ly = 0.05;
          leave(); // (it comes down beside its buckets by itself: goHome)
        }
      }
    }
  };
}
