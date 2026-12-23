// What the animals of the candy island do when they are tapped, each its own (docs/characters-plan.md, section 2; Oscar,
// 2026-12-22: "Sounds nice, nice ideas"). One beat a tap, slow enough to see, and it ends by itself. The first alpaca, the
// second one and the two marshmallow lambs are wanderers (candy.js): these are their `joke`s.
import { KAUWBEL } from './cards3.js';
import { standCard } from './cardfield.js';
import { THREE, paper } from './kit.js';

/** a closer look at `f` for this frame, when she is near enough to be looking at it: the picture leans towards it */
export function closer(S, f, o = {}) {
  const { girl } = S,
    d = Math.hypot(girl.x - f.x, girl.z - f.z);
  if (S.playing() || d > (o.reach ?? 5)) return;
  S.lens({
    ...{ anchor: true, span: 5.6, tall: 4.2, rise: 0.24, fx: 0.08, fz: 0.12, ly: 0.45, min: 3.4, range: 2.6, dof: 0.5 },
    // (it may leave her further to the side than the island's own pictures do)
    ...{ side: 3.2, near: 2 },
    ax: f.x + Math.max(-0.35, Math.min(0.35, (girl.x - f.x) * 0.2)),
    az: f.z + 0.3,
    ...o
  });
}

const FLUFF = ['#f4ecdc', '#e2d6c1', '#ffffff'];

/** the first alpaca: a new hairdo of its own fluff with every tap (a quiff, a mohawk, all of it over its eyes). It keeps it on
 *  while it trots after her, and after a while shakes it loose */
export const hairdos = S => (f, me) => {
  let hair = 0, // 1 the quiff, 2 the mohawk, 3 the mop
    next = 1,
    shake = -1, // shaking its head, the new hairdo at the end of it
    on = 0;
  const fluff = (n, v) =>
    S.confetti(f.x + f.face * 0.32, (f.y || 0) + (f.lift || 0) + 1.15, f.z + 0.05, FLUFF, n, undefined, v);
  const start = to => {
    shake = 0;
    next = to;
    S.sfx.rustle();
    fluff(5, 1.2);
  };
  return {
    state: () => ({ hair, shaking: shake >= 0 }),
    busy: () => shake >= 0 || (hair > 0 && on < 3),
    tap() {
      if (shake >= 0) return;
      if (!hair) me.aside();
      start((hair % 3) + 1);
    },
    frame: tick =>
      shake >= 0
        ? 13 + (Math.floor(shake / 0.13) % 2)
        : hair
          ? 1 + hair * 3 + (f.walking ? 1 + (Math.floor(tick / 4) % 2) : 0)
          : null,
    off() {
      hair = 0;
      shake = -1;
    },
    step(dt) {
      // (not when it shakes the hairdo loose by itself: the picture only moves after a tap)
      if ((shake >= 0 && next) || (hair && on < 3)) closer(S, f);
      if (shake >= 0) {
        shake += dt;
        if (shake > 0.65) {
          shake = -1;
          hair = next;
          on = 0;
          if (hair) {
            f.hopV = 1.6;
            S.sfx.pop();
            fluff(7, 1.8);
          }
        }
        return true;
      }
      if (!hair) return false;
      const was = on;
      on += dt;
      // (it shows it first; then it trots after her with it)
      if (was < 2.4 && on >= 2.4) {
        S.sfx.peep();
        me.follow(4);
      }
      if (on > 8) start(0);
      return on < 2.4;
    }
  };
};

/** the second alpaca: it chews, and blows a bubble of gum, bigger with every tap; the third takes it off its feet, until the
 *  bubble bursts. Then it sits there with the gum over its face, and licks it off */
export const bubbleGum = S => (f, me) => {
  const R = [0, 0.13, 0.23, 0.36],
    MOUTH = [189, 66],
    ball = standCard(KAUWBEL, 1);
  ball.geometry.translate(0, -0.5, 0);
  ball.visible = false;
  f.mesh.add(ball);
  let mode = null, // chew | blow | up | fall | sit | lick
    t = 0,
    size = 0,
    r = 0;
  const go = m => {
    mode = m;
    t = 0;
  };
  const burst = () => {
    const p = ball.getWorldPosition(ball.position.clone());
    ball.visible = false;
    r = size = 0;
    S.sfx.pop();
    S.confetti(p.x, p.y, p.z, ['#f58bb4', '#f9b4cf', '#fff0f6'], 12, undefined, 2);
    go('fall');
  };
  const off = () => {
    mode = null;
    r = size = 0;
    f.lift = 0;
    ball.visible = false;
  };
  return {
    off,
    busy: () => !!mode,
    state: () => ({ mode, size, lift: f.lift || 0 }),
    tap() {
      if (!mode) {
        size = 1;
        me.aside();
        go('chew');
        S.sfx.munch();
      } else if (mode === 'blow' && size < 3) {
        size++;
        go('blow');
        S.sfx.puff();
      } else if (mode === 'up' && t > 0.8) burst();
    },
    frame: tick =>
      !mode
        ? null
        : mode === 'chew'
          ? 15 + (Math.floor(t / 0.2) % 2)
          : mode === 'blow'
            ? 17
            : mode === 'up' || mode === 'fall'
              ? (f.lift || 0) > 0.04
                ? 18 + (Math.floor(tick / 5) % 2)
                : 17
              : mode === 'sit'
                ? 20
                : Math.floor(t / 0.3) % 2
                  ? 20
                  : 21,
    step(dt) {
      if (!mode) return false;
      t += dt;
      closer(S, f, { ly: 0.55, span: 6 });
      if (mode === 'chew' && t > 0.9) {
        if (size) {
          go('blow');
          S.sfx.puff();
        } else {
          // (the bubble went back in: it chews on, and off it goes)
          mode = null;
          me.follow(3);
        }
      } else if (mode === 'blow') {
        if (size === 3 && t > 0.7) {
          go('up');
          S.sfx.whoosh();
        } else if (size < 3 && t > 3.6) {
          // (nobody taps: it sucks it in again)
          size = 0;
          if (t > 4.1) go('chew');
        } else if (t > 4.1) go('chew');
      } else if (mode === 'up') {
        // (up it goes, slowly, and hangs there, swaying)
        const k = Math.min(1, t / 1.8);
        f.lift = 0.75 * k * k * (3 - 2 * k) + (k >= 1 ? Math.sin((t - 1.8) * 3) * 0.05 : 0);
        if (t > 4) burst();
      } else if (mode === 'fall') {
        f.lift = Math.max(0, (f.lift || 0) - dt * (0.6 + t * 9));
        if (!f.lift) {
          go('sit');
          S.sfx.thud();
        }
      } else if (mode === 'sit' && t > 1.4) {
        go('lick');
        S.sfx.lick();
      } else if (mode === 'lick') {
        if (t - dt < 0.6 && t >= 0.6) S.sfx.lick();
        if (t > 1.2) {
          off();
          S.sfx.yum();
          f.hopV = 1.4;
        }
      }
      // the bubble, breathing a little
      r += (R[size] - r) * Math.min(1, dt * 5);
      ball.visible = r > 0.02 && mode !== 'chew';
      if (ball.visible) {
        const q = r * (1 + Math.sin(t * 9) * 0.03);
        ball.scale.setScalar(q * 2.33);
        ball.position.set((MOUTH[0] / f.w - 0.5) * f.W + q * 0.94, (1 - MOUTH[1] / f.h) * f.H + q * 0.12, 0.015);
      }
      return !!mode;
    }
  };
};

/** the two marshmallow lambs: [the first's joke, the second's]. The first goes flat as a pancake under her finger, and springs
 *  up taller than it was, wobbling. The second is sticky: it calls the first, sticks to it with its face, and they trot on
 *  as one long lamb with eight legs, until they pull and come apart with a plop. When the first cannot come (carried
 *  off, too far, something between them, no room) one of its own feet sticks to the ground */
export function lambJokes(S) {
  const { girl, sfx } = S,
    JOIN = 0.6, // from the one's middle to the other's
    SPEED = 1.15;
  let one = null, // the first lamb's figure
    two = null,
    flat = -1, // the first: how long it has been flat, and after
    presses = 0,
    mode = null, // the pair: go (the first one comes) | near | stick | trot | pull | foot (stuck to the ground) | done
    t = 0,
    dir = 1, // the way the first one looks, away from the second
    room = 0,
    slope = 0,
    slow = 0,
    mid = [0, 0],
    trips = 0;
  // the strand between them while they pull
  const strand = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), paper('#f8dde4', { side: THREE.DoubleSide }));
  strand.visible = false;
  strand.castShadow = true;
  strand.userData.live = true;
  S.root.add(strand);
  const [ox, oz] = S.at([0, 0]);
  const go = m => {
    mode = m;
    t = 0;
  };
  const held = () => mode === 'near' || mode === 'stick' || mode === 'trot' || mode === 'pull';
  const apart = () => {
    if (one) one.with = null;
    if (two) two.with = null;
    strand.visible = false;
    mode = null;
  };
  const pancake = {
    busy: () => flat >= 0 || held(),
    state: () => ({ flat: flat >= 0, presses }),
    tap() {
      if (held()) return sfx.bleat();
      if (flat < 0) {
        flat = 0;
        presses = 1;
        sfx.squeeze();
      } else if (flat > 0.3 && flat < 1.2 && presses < 5) {
        // (pressed again while it lies there: it stays down a little longer)
        flat = 0.08;
        presses++;
        sfx.squeeze();
      }
    },
    off() {
      flat = -1;
      if (mode) apart();
    },
    frame: tick => {
      if (flat >= 0)
        return flat < 0.08
          ? 5
          : flat < 1.3
            ? 4
            : flat < 1.65
              ? 6
              : flat < 1.85
                ? 5
                : flat < 2.05
                  ? 6
                  : flat < 2.2
                    ? 0
                    : flat < 2.32
                      ? 5
                      : 0;
      if (mode === 'go' || mode === 'trot' || mode === 'pull') return 1 + (Math.floor(tick / 3) % 2);
      return null;
    },
    step(dt) {
      if (flat >= 0) {
        const was = flat;
        flat += dt;
        closer(S, one, { span: 4.8, tall: 3.6, ly: 0.3 });
        if (was < 1.3 && flat >= 1.3) {
          one.hopV = 1.9;
          sfx.boing();
        }
        if (flat > 2.8) {
          flat = -1;
          sfx.bleat();
          pancakeMe.follow(4);
        }
        return true;
      }
      if (mode === 'go') {
        // (called: round behind the other when it has to be on its far side)
        const tx = two.x + dir * 1.15,
          round = (one.x - two.x) * dir < 0.5 && Math.abs(one.x - two.x) < 2.2 && Math.abs(one.z - two.z) < 0.6,
          dx = tx - one.x,
          dz = (round ? two.z - 0.8 : two.z) - one.z,
          d = Math.hypot(dx, dz),
          v = Math.min(d, 2.6 * dt);
        if (d < 0.03 && !round) {
          one.face = dir;
          one.z = two.z;
          go('near');
          return true;
        }
        if (Math.abs(dx) > 0.05) one.face = Math.sign(dx);
        slow = S.move(one, (dx / d) * v, (dz / d) * v) ? 0 : slow + dt;
      }
      return mode === 'go' || mode === 'near' || held();
    }
  };
  let pancakeMe = null;
  /** how far there is to trot from x, z along `d`, `sl` of it to the back or the front, up to 4.4: free ground, and nobody
   *  standing there */
  const roomTo = (x, z, d, sl) => {
    let r = 0;
    const stands = [girl, S.uni].filter(f => f && !f.away);
    for (; r < 4.4; r += 0.2) {
      const px = x + d * (r + 0.45),
        pz = z + sl * r;
      if (!S.free(px, pz) || stands.some(f => Math.abs(f.x - px) < 0.45 && Math.abs(f.z - pz) < 0.55)) break;
    }
    return r;
  };
  const look = reach => closer(S, two, { reach, span: 6.4, ax: mid[0], az: mid[1] + 0.35, ly: 0.2, fx: 0.2 });
  const foot = () => {
    go('foot');
    sfx.squeak();
  };
  const sticky = {
    busy: () => !!mode,
    state: () => ({ mode, trips }),
    tap() {
      if (mode) return;
      // (the way they will trot: the way the first one comes from, or the other when there is more room)
      const from = Math.sign(one.x - two.x) || 1,
        // (the meeting place is straight ahead of it; from there they may bend off to the back or the front)
        ways = [from, -from].flatMap(d => {
          const r0 = roomTo(two.x, two.z, d, 0);
          return r0 < 1.2
            ? []
            : [0, -0.6, 0.6].map(sl => [d, sl, roomTo(two.x + d * 1.15, two.z, d, sl) + (d === from ? 0.4 : 0)]);
        }),
        best = ways.sort((a, b) => b[2] - a[2])[0];
      dir = best ? best[0] : from;
      slope = best ? best[1] : 0;
      room = best ? Math.min(3.4, best[2] - (dir === from ? 0.4 : 0)) : 0;
      sfx.bleat();
      if (one.perched || Math.hypot(one.x - two.x, one.z - two.z) > 10 || !best) return foot();
      two.face = dir;
      go('go');
      slow = 0;
      mid = [two.x + (dir * (room + 0.8)) / 2, two.z + (slope * room) / 2];
    },
    off() {
      if (mode) apart();
    },
    frame: tick => {
      const w = Math.floor(tick / 3) % 2;
      return mode === 'go' || (mode === 'near' && t < 0.35)
        ? 0
        : mode === 'near'
          ? 1 + w
          : mode === 'stick'
            ? 7
            : mode === 'trot'
              ? 7 + w
              : mode === 'pull'
                ? 9
                : mode === 'foot'
                  ? t < 0.5
                    ? 1 + w
                    : t < 2.3
                      ? Math.floor(t / 0.42) % 3
                        ? 10
                        : 0
                      : 3
                  : mode === 'done'
                    ? 3
                    : null;
    },
    step(dt) {
      if (!mode) return false;
      t += dt;
      if (mode === 'go') {
        // (it stands and calls; the first one comes running and stops before its nose, looking away)
        look(5);
        if (Math.floor((t - dt) / 1.3) !== Math.floor(t / 1.3)) {
          two.hopV = 1.3;
          sfx.bleat();
        }
        if (slow > 0.7 || t > 7) foot();
        return true;
      }
      if (mode === 'near') {
        // up to it, and stuck
        const d = (one.x - dir * JOIN - two.x) * dir;
        look(5);
        if (t < 0.35) return true;
        two.x += dir * Math.min(d, 0.9 * dt);
        two.walking = true;
        if (d < 0.02) {
          two.x = one.x - dir * JOIN;
          two.z = one.z + 0.03;
          go('stick');
          one.with = two;
          two.with = one;
          sfx.squeeze();
          one.hopV = 1.2;
        }
        return true;
      }
      if (mode === 'foot') {
        closer(S, two, { span: 4.8, tall: 3.6, ly: 0.3 });
        if (t - dt < 0.5 && t >= 0.5) sfx.squeeze();
        if (t - dt < 2.3 && t >= 2.3) {
          two.hopV = 2.4;
          sfx.pop();
        }
        if (t > 3) mode = null;
        return true;
      }
      if (mode === 'done') {
        if (t > 0.7) apart();
        return true;
      }
      look(6);
      if (mode === 'stick') {
        if (t > 0.9) {
          sfx.bleat();
          go(room > 0.5 ? 'trot' : 'pull');
        }
      } else if (mode === 'trot') {
        const v = Math.min(room, SPEED * dt);
        room -= v;
        const moved = S.move(one, dir * v, slope * v);
        two.x = one.x - dir * JOIN;
        two.z = one.z + 0.03;
        if (!moved || room <= 0.01) {
          go('pull');
          sfx.squeak();
        }
      } else if (mode === 'pull') {
        // (each its own way, the marshmallow between them longer and thinner)
        const v = 0.42 * dt;
        S.move(one, dir * v, 0);
        S.move(two, -dir * v, 0);
        const a = one.x - dir * 0.27,
          c = two.x + dir * 0.2,
          L = Math.max(0.02, (a - c) * dir),
          w = 0.17 * Math.max(0.3, 1 - t * 0.75);
        strand.visible = L > 0.05;
        strand.position.set((a + c) / 2 - ox, (one.y || 0) + 0.25, one.z - oz + 0.01);
        strand.scale.set(L + 0.06, w, 1);
        if (t > 1) {
          strand.visible = false;
          one.with = two.with = null;
          one.hopV = 2.2;
          two.hopV = 2.6;
          trips++;
          sfx.pop();
          S.confetti(
            (one.x + two.x) / 2,
            (one.y || 0) + 0.3,
            one.z,
            ['#f8dde4', '#fcecef', '#ebc2ce'],
            8,
            undefined,
            1.4
          );
          go('done');
        }
      }
      return true;
    }
  };
  return [
    (f, me) => {
      one = f;
      pancakeMe = me;
      return pancake;
    },
    f => {
      two = f;
      return sticky;
    }
  ];
}

/** the lollipop snail in the west bend: into its house it goes, the little door shuts, and a light goes on inside. Knock, and the
 *  light goes out. After a while it looks out through the door, and comes out again */
export const atHome = S => f => {
  const { sfx } = S;
  let mode = null, // in | dark | lit | hush (knocked: the light is out) | look | out
    t = 0,
    knocks = 0;
  const go = m => {
    mode = m;
    t = 0;
  };
  return {
    off: () => (mode = null),
    state: () => ({ home: mode, knocks }),
    tap() {
      if (!mode) {
        f.walking = false;
        sfx.squeak();
        return go('in');
      }
      if (mode === 'lit' || (mode === 'hush' && t > 0.5) || (mode === 'dark' && t > 0.2)) {
        knocks++;
        sfx.knock();
        if (mode === 'lit') setTimeout(() => sfx.click(), 260);
        f.hopV = 0.7;
        go('hush');
      }
    },
    frame: () =>
      !mode
        ? null
        : mode === 'in'
          ? 4
          : mode === 'lit' || (mode === 'hush' && t < 0.25)
            ? 6
            : mode === 'look'
              ? 7
              : mode === 'out'
                ? 3
                : 5,
    step(dt) {
      if (!mode) return false;
      t += dt;
      closer(S, f, { span: 2.9, tall: 2, rise: 0.2, ly: 0.06, min: 1.8, range: 1.4, fx: 0.03, fz: 0.05, ax: f.x });
      if (mode === 'in' && t > 0.5) {
        sfx.door(false);
        go('dark');
      } else if (mode === 'dark' && t > 1.1) {
        sfx.click();
        go('lit');
      } else if ((mode === 'lit' && t > 6) || (mode === 'hush' && t > 2.6)) {
        sfx.door(true);
        go('look');
      } else if (mode === 'look' && t > 1.6) go('out');
      else if (mode === 'out' && t > 0.8) mode = null;
      return true;
    }
  };
};

/** the lollipop snail in the bay: it draws with its sugar trail, slowly, while you watch: a heart; the next time a flower. The
 *  drawing stays a while, and then the sugar melts away */
export const sugarTrail = S => f => {
  const { girl, sfx } = S,
    N = 160,
    SHAPES = [
      a => [Math.sin(a) ** 3, -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16],
      a => {
        const r = 0.68 + 0.32 * Math.cos(5 * a);
        return [Math.sin(a) * r, -Math.cos(a) * r];
      }
    ],
    [ox, oz] = S.at([0, 0]);
  const pos = new THREE.BufferAttribute(new Float32Array((N + 1) * 6), 3),
    geo = new THREE.BufferGeometry(),
    index = [];
  for (let i = 0; i < N; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3);
  geo.setAttribute('position', pos);
  geo.setIndex(index);
  const trail = new THREE.Mesh(geo, paper('#fff4fa', { side: THREE.DoubleSide }).clone());
  trail.material.emissive = new THREE.Color('#ffffff');
  trail.material.emissiveIntensity = 0.25;
  trail.visible = false;
  trail.receiveShadow = true;
  trail.frustumCulled = false;
  trail.userData.live = true;
  S.root.add(trail);
  let mode = null, // go (to where it starts) | draw | proud
    t = 0,
    pts = [],
    at = 0, // how far it is, in points
    mid = [0, 0],
    drawn = 0,
    melt = -1,
    slow = 0;
  const go = m => {
    mode = m;
    t = 0;
  };
  /** the shape round x, z (the world's measure), deeper than it is wide: the camera looks along the ground */
  const lay = (x, z) =>
    Array.from({ length: N + 1 }, (_, i) => {
      const [a, b] = SHAPES[drawn % SHAPES.length](((i / N) * 2 + 1) * Math.PI);
      return [x + a * 0.85, z + b * 1.05];
    });
  const place = () => {
    const spots = [];
    for (let dx = -1.6; dx <= 1.6; dx += 0.4)
      for (let dz = -1.2; dz <= 1.2; dz += 0.4) spots.push([f.x + dx, f.z + dz]);
    spots.sort((a, b) => Math.hypot(a[0] - f.x, a[1] - f.z) - Math.hypot(b[0] - f.x, b[1] - f.z));
    return spots.find(([x, z]) => {
      if ([girl, S.uni].some(q => q && !q.away && Math.hypot(q.x - x, q.z - z) < 1.35)) return false;
      return lay(x, z).every(([a, b], i) => i % 6 || S.free(a, b));
    });
  };
  return {
    state: () => ({ draws: mode, drawn, trail: trail.visible }),
    off() {
      mode = null;
      if (trail.visible && melt < 0) melt = 0;
    },
    tap() {
      if (mode) return sfx.squeak();
      const m = place();
      if (!m) {
        // (no room: it goes into its house, as ever)
        return go('hide');
      }
      mid = m;
      pts = lay(...m);
      at = slow = 0;
      trail.visible = false;
      melt = -1;
      sfx.squeak();
      go('go');
    },
    frame: tick =>
      !mode ? null : mode === 'hide' ? (t < 1.6 ? 2 : 3) : mode === 'proud' ? 0 : Math.floor(tick / 5) % 2,
    step(dt) {
      if (melt >= 0) {
        melt += dt;
        trail.material.opacity = Math.max(0, 1 - Math.max(0, melt - 22) / 4);
        trail.material.transparent = melt > 22;
        if (melt > 26) {
          trail.visible = false;
          melt = -1;
        }
      }
      if (!mode) return false;
      t += dt;
      if (mode === 'hide') {
        if (t > 2.4) mode = null;
        return true;
      }
      if (!S.playing() && Math.hypot(girl.x - mid[0], girl.z - mid[1]) < 5)
        S.lens({
          ...{ anchor: true, span: 4.6, tall: 3.4, rise: 0.75, riseTall: 0.9, fx: 0.06, fz: 0.1, ly: 0, min: 3 },
          ...{ side: 4, near: 2, range: 3, dof: 0.3, ax: mid[0], az: mid[1] }
        });
      if (mode === 'go') {
        const [x, z] = pts[0],
          d = Math.hypot(x - f.x, z - f.z),
          v = Math.min(d, 0.8 * dt);
        if (d < 0.03 || slow > 1) {
          if (slow > 1) return ((mode = null), false);
          trail.material.opacity = 1;
          trail.material.transparent = false;
          geo.setDrawRange(0, 0);
          trail.visible = true;
          // (laid out once, shown as far as it has come)
          for (let i = 0; i <= N; i++) {
            const a = pts[Math.max(0, i - 1)],
              b = pts[Math.min(N, i + 1)],
              L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
              w = 0.062 * (1 + 0.1 * Math.sin(i * 0.9)),
              nx = (-(b[1] - a[1]) / L) * w,
              nz = ((b[0] - a[0]) / L) * w,
              y = (f.y || 0) + 0.018;
            pos.setXYZ(i * 2, pts[i][0] - ox + nx, y, pts[i][1] - oz + nz);
            pos.setXYZ(i * 2 + 1, pts[i][0] - ox - nx, y, pts[i][1] - oz - nz);
          }
          pos.needsUpdate = true;
          geo.computeVertexNormals();
          go('draw');
          return true;
        }
        if (Math.abs(x - f.x) > 0.02) f.face = Math.sign(x - f.x);
        slow = S.move(f, ((x - f.x) / d) * v, ((z - f.z) / d) * v) ? 0 : slow + dt;
      } else if (mode === 'draw') {
        const was = at;
        at = Math.min(N, at + (N / 9) * dt);
        const i = Math.min(N - 1, Math.floor(at)),
          k = at - i,
          [a, b] = [pts[i], pts[i + 1]],
          x = a[0] + (b[0] - a[0]) * k;
        if (Math.abs(x - f.x) > 0.002) f.face = Math.sign(x - f.x);
        f.x = x;
        f.z = a[1] + (b[1] - a[1]) * k;
        geo.setDrawRange(0, Math.floor(at) * 6);
        if (Math.floor(was / 20) !== Math.floor(at / 20)) {
          sfx.click();
          S.confetti(f.x, (f.y || 0) + 0.06, f.z, ['#ffffff', '#ffe3f0'], 3, undefined, 0.6);
        }
        if (at >= N) {
          drawn++;
          melt = 0;
          sfx.chime();
          f.hopV = 1.2;
          go('proud');
        }
      } else if (t > 2.2) mode = null;
      return true;
    }
  };
};
