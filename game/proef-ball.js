// The ballroom. On a round plate they dance: every tap is one twirl, and with every twirl a skirt leaps off the rail and slips
// under the ones they have on already, so the gowns grow and lift them higher and higher. When there are no more skirts the small
// dragon of the hearth takes a breath: warm air under the hem, and up go two ball gowns like balloons, as high as the bells.
// Then they sink again, and the skirts go home to their rail.
import { THREE } from './kit.js';
import { partCard } from './cardfield.js';
import * as D from './proef-cards7.js';
import { clamp, soft, mix } from './proef-kit.js';

const PX = 63.4, // (the plate: its middle, half its width and depth, how high)
  PZ = -0.1,
  RX = 2.75,
  RZ = 1.75,
  UP = 0.1,
  TOP = 3.3, // (how high the gowns can fly)
  WAIST = 0.44, // (where a gown sits, as a part of her height)
  RAIL = [70.2, -2.35];

export function ballroom(S, K, H) {
  const { girl, uni, confetti } = S,
    snd = (n, ...a) => S.sfx[n]?.(...a),
    [X0, X1] = [53, 74],
    shot = { span: 16.5, tall: 12, rise: 0.075, ly: 2.3, dof: 0.12, range: 4, haze: 0 };
  /* ---------------- what stands here ---------------- */
  H.put(D.hearth, 3.0, 57.1, 0, -2.75, { shadow: false });
  S.solid({ x: 57.1, z: -2.6, r: 0.9 });
  const plate = partCard(D.dancePlate, RZ * 2, 1.6);
  plate.scale.x = (RX * 2) / (RZ * 2 * (320 / 220));
  plate.rotation.x = -Math.PI / 2;
  plate.position.set(PX, UP, PZ + RZ);
  plate.castShadow = false;
  plate.receiveShadow = true;
  plate.userData.walkIn = true;
  S.root.add(plate);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, UP, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#cf9c35', roughness: 0.9 }));
  rim.scale.set(RX * 0.98, 1, RZ * 0.97);
  rim.position.set(PX, UP / 2, PZ);
  rim.userData.walkIn = true;
  S.root.add(rim);
  H.put(D.rail, 2.35, RAIL[0], 0, RAIL[1]);
  S.wall(RAIL[0], RAIL[1], 2.5, 0.15);
  const bells = H.put(D.bells, 0.95, PX, 5.75, -0.9, { shadow: false });
  bells.userData.live = true;

  const dragon = K.folk('draakje', D.dragon, { bob: 0.08, sway: 0.09, pace: 1.1 }),
    HOME = [59.0, -0.9],
    NEAR = [60.15, 0.35],
    air = partCard(D.breath, 1.0);
  K.put(dragon, ...HOME);
  dragon.face = 1;
  air.visible = false;
  air.castShadow = false;
  air.userData.walkIn = true;
  S.root.add(air);

  /* ---------------- the skirts ---------------- */
  // two sets of four; each hangs on the rail, flies, or is worn
  const skirts = [D.SKIRTS, D.SKIRTS2].flatMap((set, who) =>
    set.map((c, n) => {
      const d = D.skirt(n, c),
        m = partCard(d, d.tall, 1.6);
      m.userData.walkIn = true;
      S.root.add(m);
      const i = n * 2 + who;
      return { m, n, who, tall: d.tall, on: 0, t: 1, from: null, back: false, hang: [RAIL[0] - 2.0 + i * 0.57, 2.12, RAIL[1] + 0.05 + i * 0.012] };
    })
  );
  const HANG = 1.15,
    slim = q => [0.56 / D.TIERS[q.n][1], HANG / q.tall];
  const hung = q => {
    // (hung up they are narrow and long, in folds)
    q.m.scale.set(...slim(q), 1);
    q.m.position.set(q.hang[0], q.hang[1] - HANG, q.hang[2]);
    q.m.rotation.z = Math.sin(K.time() * 1.3 + q.hang[0]) * 0.02;
  };
  skirts.forEach(hung);

  /* ---------------- dancing ---------------- */
  let playing = false,
    n = 0,
    spin = 9,
    lift = 0,
    lv = 0,
    flown = false,
    undo = -1,
    blow = 9,
    rest = 0,
    ring = 0,
    leave = false,
    idle = 0,
    flights = 0,
    watches = null;
  const pair = () => [[girl, -1], [K.sis(), 1]],
    // (how high the pile of the first k skirts is)
    pile = k => {
      let h = 0;
      for (let i = 0; i < k; i++) h += D.TIERS[i][2] - (i ? 0.12 : 0);
      return h;
    };
  const tune = [];
  const play = (list, step = 0.17) => list.forEach((f, i) => tune.push([i * step, f]));
  const WALTZ = [[262, 330, 392], [294, 349, 440], [330, 392, 523], [392, 494, 587]];
  const twirl = () => {
    if (spin < 0.62) return;
    spin = 0;
    idle = 0;
    snd('swish', 1);
    play(WALTZ[n % 4]);
    for (const q of skirts) if (q.n === n) Object.assign(q, { t: 0, back: false, on: 1, from: q.m.position.toArray(), s0: [q.m.scale.x, q.m.scale.y] });
    n++;
    H.princess.hopV = 2.2;
    dragon.hopV = n === 4 ? 3.2 : 1.2;
  };
  const puff = () => {
    if (blow < 0.75) return;
    blow = 0;
    idle = 0;
    snd('sniff');
  };
  const act = () => {
    if (undo >= 0 || leave) return;
    if (n < 4) twirl();
    else if (spin > 0.6) puff();
  };
  const home = q => {
    Object.assign(q, { t: 0, back: true, from: q.m.position.toArray(), s0: [q.m.scale.x, q.m.scale.y] });
  };
  const toy = {
    name: 'bal',
    rate: 1.6,
    look: [PX, 0],
    shot: { ...shot, fx: 1, fz: 1, lag: 1, yaw: 0, fy: 0 },
    lets: o => o.userData.fig === dragon,
    touch(far, cx, cy) {
      const p = S.fingerAt(cx, cy, new THREE.Vector3(0, 0, PZ));
      if (p && Math.abs(p.x - PX) > RX + 1.5) off();
      else act();
      return true;
    },
    step(dt, q) {
      uni.busy = true;
      if (q?.act) act();
      if (q && Math.hypot(q.x || 0, q.y || 0) > 0.5 && lift <= 0.01 && spin > 0.7) off();
      dance(dt);
    }
  };
  const off = () => {
    if (leave) return;
    leave = true;
    undo = undo < 0 ? 0 : undo;
  };
  const stop = () => {
    playing = false;
    leave = false;
    S.stopPlay();
    const z = K.sis();
    K.play({ rate: 2 }, [[0.75, (dt, t, a) => {
      if (!a) return;
      K.look(PX, 0, shot);
      for (const [f, s] of pair()) {
        f.poseName = null;
        f.view = 'side';
        K.bow(f, [f.x, f.y || 0, f.z], [PX - 0.9 + s * 0.6, 0, 2.45 + s * 0.12], 0.6, 0.62, null, 0);
      }
    }]], () => {
      rest = 2.5;
      K.lineUp([z, H.princess, uni]);
    });
  };
  const VIEWS = [['front', 1], ['side', 1], ['back', 1], ['side', -1]];
  const dance = dt => {
    spin += dt;
    blow += dt;
    idle += dt;
    for (let i = tune.length - 1; i >= 0; i--) {
      tune[i][0] -= dt;
      if (tune[i][0] <= 0) snd('note', tune.splice(i, 1)[0][1], 0.5);
    }
    // the dragon: a deep breath, and out
    dragon.show = blow < 0.34 ? 1 : blow < 0.9 ? 2 : 0;
    if (K.at(0.34, blow - dt, dt)) {
      snd('fwoop', 1);
      lv = Math.max(lv, 0) * 0.35 + 2.35;
      if (!flown) (flown = true), flights++, snd('whistle');
    }
    if (flown) {
      lv = Math.max(-0.85, lv - 2.1 * dt);
      lift += lv * dt;
      if (lift > TOP) {
        lift = TOP;
        lv = Math.min(lv, 0.1);
        if (ring <= 0) {
          ring = 1.6;
          snd('jingle');
          [523, 659, 784, 1047].forEach((f, i) => tune.push([i * 0.1, f]));
          confetti(PX, 5.9, PZ, ['#f4a6c4', '#f2c65c', '#9ed9cf', '#fcf8f1'], 26, S.bitGeo, 2.4);
          if (flights === 1) S.coins.earn(PX, 5.4, PZ, 3);
        }
      }
      if (lift <= 0 && lv < 0) {
        // down again, soft as a leaf; and the skirts go home, the lowest first
        lift = lv = 0;
        flown = false;
        undo = 0;
        snd('giggle');
      }
    }
    if (undo >= 0 && !flown) {
      const was = undo;
      undo += dt;
      const nth = Math.floor(undo / 0.24),
        old = Math.floor(was / 0.24);
      if (nth !== old && n > 0) {
        n--;
        for (const q of skirts) if (q.n === n) home(q);
        snd('swish', 0.7);
      }
      if (n === 0 && undo > 0.3) {
        undo = -1;
        if (leave) return stop();
      }
    }
    ring -= dt;
    bells.rotation.z = Math.sin(K.time() * 9) * 0.05 * clamp(ring, 0, 1);
    for (const [f, s] of pair()) {
      // (round once, a view at a time, as paper turns)
      const k = spin / 0.56,
        [view, face] = k < 1 ? VIEWS[Math.floor(k * 4 + (s > 0 ? 2 : 0)) % 4] : VIEWS[0],
        have = skirts.filter(q => q.who === (s < 0 ? 0 : 1) && q.on && !q.back && q.t >= 1).length;
      f.have = mix(f.have ?? 0, Math.max(0, pile(have) - f.H * WAIST), 1 - Math.exp(-dt * 11));
      f.view = view;
      if (view === 'side') f.face = face;
      f.x = mix(f.x, PX + s * 1.38, 1 - Math.exp(-dt * 6));
      f.z = mix(f.z, PZ + 0.15, 1 - Math.exp(-dt * 6));
      const y = UP + f.have + lift * (s < 0 ? 1 : 0.9) + (flown ? Math.sin(K.time() * 1.9 + s) * 0.07 : 0) + (k < 1 ? Math.sin(k * Math.PI) * 0.16 : 0);
      f.floatY = f.y = y;
      f.lean = flown ? Math.sin(K.time() * 1.5 + s) * 0.07 : 0;
      f.poseName = k < 1 || flown ? 'up' : null;
      K.walks(f, false);
    }
  };
  /** every skirt where it belongs: on the rail, on its way in a bow, or under the others round her middle */
  const lay = dt => {
    for (const q of skirts) {
      const f = q.who ? K.sis() : girl;
      if (q.t < 1) q.t = Math.min(1, q.t + dt / (q.back ? 0.5 : 0.42));
      if (!q.on) {
        hung(q);
        continue;
      }
      const full = flown ? 1.13 + Math.sin(K.time() * 5 + q.n) * 0.035 : 1,
        turn = spin < 0.56 ? 1 - 0.24 * Math.abs(Math.sin((spin / 0.56) * Math.PI * 2)) : 1,
        y = (f.y || 0) + f.H * WAIST - pile(q.n + 1) - 0.1 + 0.02,
        worn = [f.x - (f.lean || 0) * 0.3, y, f.z + 0.16 - q.n * 0.025],
        k = q.t,
        e = k * k * (3 - 2 * k);
      if (q.back) {
        const [hx, hy, hz] = q.hang,
          [s, s2] = slim(q);
        q.m.position.set(mix(q.from[0], hx, e), mix(q.from[1], hy - HANG, e) + Math.sin(k * Math.PI) * 1.3, mix(q.from[2], hz, e));
        q.m.scale.set(mix(q.s0[0], s, e), mix(q.s0[1], s2, e), 1);
        q.m.rotation.z = Math.sin(k * Math.PI) * -0.5;
        if (k >= 1) q.on = 0;
      } else if (k < 1) {
        q.m.position.set(mix(q.from[0], worn[0], e), mix(q.from[1], worn[1], e) + Math.sin(k * Math.PI) * 1.5, mix(q.from[2], worn[2], e));
        q.m.scale.set(mix(q.s0[0], 1, e), mix(q.s0[1], 1, e), 1);
        q.m.rotation.z = Math.sin(k * Math.PI) * 0.6;
        if (q.t >= 1) snd('pop');
      } else {
        q.m.position.set(...worn);
        q.m.scale.set(full * turn, flown ? 0.95 : 1, 1);
        q.m.rotation.z = (f.lean || 0) + (flown ? Math.sin(K.time() * 2.6 + q.n * 0.7) * 0.03 : 0);
      }
    }
  };
  const start = () => {
    if (playing || K.film() || S.riding() || S.playing()) return;
    playing = true;
    n = 0;
    spin = 9;
    blow = 9;
    lift = lv = 0;
    flown = false;
    undo = -1;
    leave = false;
    for (const [f] of pair()) f.have = 0;
    S.play(toy);
    twirl();
  };
  S.tap(plate, () => S.walkThen(PX - 1.2, PZ + 1.0, start), 'bal');
  for (const q of skirts) S.tap(q.m, () => !playing && S.walkThen(PX - 1.2, PZ + 1.0, start));
  // by himself he has the hiccups: a small warm cloud, and nobody is more surprised than he
  let hic = 9;
  dragon.onTap = () => {
    if (playing) return void act();
    hic = 0;
    snd('sneeze');
  };

  return {
    shots: [{ name: 'bal', zone: [X0, -5, X1 + 1, 5], ax: PX, az: 0, fx: 0.4, fz: 0.12, fy: 0, ...shot }],
    info: () => ({ bal: playing, rokken: n, hoog: +lift.toFixed(2), vluchten: flights }),
    step(dt) {
      if (girl.x < 40) return;
      const t = K.time();
      rest -= dt;
      lay(dt);
      // she stands still on the plate: that is asking for a dance
      if (!playing && rest <= 0 && !girl.walking && ((girl.x - PX) / RX) ** 2 + ((girl.z - PZ) / RZ) ** 2 < 0.8 && !S.flying()) start();
      const at = playing ? NEAR : HOME;
      if (Math.hypot(dragon.x - at[0], dragon.z - at[1]) > 0.08) K.go(dragon, ...at, dt, 1.9);
      else K.stand(dragon, null, playing || girl.x > dragon.x ? 1 : -1);
      if (!playing) {
        hic += dt;
        dragon.show = hic < 0.3 ? 1 : hic < 0.85 ? 2 : 0;
        if (K.at(0.3, hic - dt, dt)) dragon.hopV = 2;
      }
      // his breath: out of his mouth, under their hems, and gone
      const b = playing ? blow : hic,
        k = clamp((b - 0.34) / 0.62, 0, 1);
      air.visible = k > 0 && k < 1;
      const wide = (playing ? 1.35 : 0.5) * soft(0, 0.4, k);
      air.scale.set(wide * dragon.face, (playing ? 1 : 0.55) * (1 - soft(0.55, 1, k)), 1);
      air.position.set(dragon.x + dragon.face * (0.42 + wide * 1.05), 0.32 + k * 0.45, dragon.z + 0.25);
      if (playing) {
        // (unless she is still waiting for them at the clock in the hall)
        if (watches === null) watches = !H.princess.stays;
        if (watches) {
          H.princess.stays = true;
          if (K.go(H.princess, PX + 4.7, 0.9, dt, 2.4)) K.stand(H.princess, null, -1);
        }
        if (K.go(uni, PX + 3.3, 1.5, dt, 2.4)) K.stand(uni, 'side', -1);
        // (the baby hops along when they fly)
        if (flown && K.every(1.1, t, dt)) uni.hopV = 2.4;
      } else if (watches !== null) {
        if (watches) H.princess.stays = false;
        watches = null;
      }
    }
  };
}
