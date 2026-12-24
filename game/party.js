// The welcome party on the candy island's square (docs/islands/regenboog-party-plan.md, step 3): what is round the cake while
// mamafly.js plays its film on top. It decides nothing itself, the film calls it:
//   the lights   little bulbs along every layer of the cake and the bunting, warm windows in the two houses. ring(i, on)
//   the guests   copies of who lives on the island (the real ones go on with their day), hidden till they jump out
//   the hats     the three from the table: down on ribbons, onto three heads. Only for the party, her clothes stay hers
//   the bowl     of whipped cream the baby falls into, the gummy bear behind it
// While her baby sits in the bowl (gear.babyFell, not yet gear.sawMama) all of it stands there, also in a game opened again.
// Afterwards it goes once she is away from the square.
import { THREE } from './kit.js';
import { glowTex } from './beach.js';
import { standCard } from './cardfield.js';
import { E, P, S as SM, U, piece, ink } from './cut.js';
import { HATS } from './partytable.js';
import { run as goTo } from './sister.js';

const ease = k => ((k = Math.max(0, Math.min(1, k))), k * k * (3 - 2 * k)),
  CONFETTI = ['#ff8fb4', '#ffd166', '#7fd1c7', '#b69cf0', '#fffaf2'];

/** what fn draws shows only inside the shape */
const within = (g, shape, fn) => {
  if (!g.colour) return;
  g.save();
  g.beginPath();
  shape(g);
  g.clip();
  fn();
  g.restore();
};
const CREAM = {
  w: 260,
  h: 120,
  draw(g) {
    piece(
      g,
      '#fffaf2',
      U(
        E(50, 78, 42, 34),
        E(96, 54, 44, 40),
        E(150, 48, 46, 40),
        E(204, 74, 44, 36),
        P([
          [30, 70],
          [230, 70],
          [230, 118],
          [30, 118]
        ])
      ),
      0.7
    );
    ink(g, '#f3e6dc', U(E(70, 88, 20, 6), E(150, 66, 24, 6), E(196, 94, 18, 5)));
  }
};
const BOWL = {
  w: 280,
  h: 130,
  draw(g) {
    const body = SM([
      [16, 30],
      [140, 36],
      [264, 30],
      [236, 96],
      [190, 122],
      [90, 122],
      [44, 96]
    ]);
    piece(g, '#8fc3e0', body, 0.8);
    within(g, body, () => {
      for (let i = 0; i < 5; i++)
        ink(
          g,
          '#b9dcee',
          P([
            [30 + i * 52, 20],
            [54 + i * 52, 20],
            [70 + i * 40, 126],
            [52 + i * 40, 126]
          ])
        );
    });
    piece(
      g,
      '#fffaf2',
      U(E(140, 28, 126, 13), E(52, 38, 22, 15), E(104, 42, 24, 17), E(164, 40, 26, 14), E(218, 39, 22, 17)),
      0.7
    );
  }
};
// who comes, where from and where to: [name, from, to, delay, its drawing when it is glad], in steps from the cake's middle: close
// groups to the left and the right of it, the front open where she walks
const GUESTS = [
  // (from behind the wood, round the end of the party table)
  // by the bowl, left of the bear: the candyfloss lady, the monkey at her cart, the snail
  ['suikerspin', [-8.6, -5.2], [-7.9, -1.0], 0.8],
  ['aapje', [-8.2, -5.0], [-7.2, -0.2], 0.35, 1],
  ['lollyslak', [-8.9, -5.8], [-7.9, 0.7], 0.65],
  // close by the cake on its right: the sheep, and the parrot who drums to the tune
  ['spekschaap1', [2.2, -2.4], [2.75, 1.5], 0, 3],
  ['papegaai', [6.0, -6.6], [3.6, 2.0], 0.45, 1],
  // and behind those two, the tall ones
  ['flamingo', [5.2, -5.6], [5.0, 0.7], 0.2],
  ['alpaca', [6.4, -6.2], [6.0, 0.2], 0.5, 3]
];

/** cake: foldcake.js; table: partytable.js; land: () => [x, z] where the baby lands (the world's measure) */
export function partyNight(S, cake, table, land) {
  const { sfx, girl } = S,
    [cx, , cz] = cake.top,
    ROWS = 6;
  /* ---- the lights: rows 0 .. 3 the cake's layers from below, 4 the bunting, 5 the houses ---- */
  const OFF = new THREE.Color('#8d8178'),
    ON = new THREE.Color('#fff2c0'),
    mats = Array.from({ length: ROWS }, () => {
      const m = new THREE.MeshBasicMaterial({ color: '#fff2c0' });
      m.toneMapped = false;
      return m;
    }),
    halos = Array.from(
      { length: ROWS },
      () =>
        new THREE.SpriteMaterial({
          map: glowTex(),
          color: '#ffd98a',
          transparent: true,
          opacity: 0,
          depthWrite: false,
          blending: THREE.AdditiveBlending
        })
    ),
    ball = new THREE.IcosahedronGeometry(1, 0),
    level = Array(ROWS).fill(0),
    want = Array(ROWS).fill(0),
    holders = [];
  const holder = (parent, world) => {
    const g = new THREE.Group();
    g.userData.live = g.userData.walkIn = true;
    g.visible = false;
    if (world) S.world(g);
    else parent.add(g);
    holders.push(g);
    return g;
  };
  const M = new THREE.Matrix4();
  cake.tiers.forEach((q, i) => {
    const g = holder(q.top),
      r = q.t.r * 1.04,
      n = Math.round(q.t.r * 6),
      im = new THREE.InstancedMesh(ball, mats[i], n);
    im.frustumCulled = false;
    for (let k = 0; k < n; k++) {
      const a = ((k + 0.5) / n) * Math.PI * 2;
      im.setMatrixAt(k, M.makeScale(0.1, 0.1, 0.1).setPosition(Math.cos(a) * r, 0.02, Math.sin(a) * r));
      if (k % 2 || Math.sin(a) < 0) continue;
      const s = new THREE.Sprite(halos[i]);
      s.position.set(Math.cos(a) * (r + 0.12), 0.02, Math.sin(a) * (r + 0.12));
      s.scale.setScalar(0.95);
      g.add(s);
    }
    g.add(im);
  });
  const lights = holder(null, true);
  {
    const n = 15,
      im = new THREE.InstancedMesh(ball, mats[4], n);
    im.frustumCulled = false;
    for (let k = 0; k < n; k++) {
      const u = k / (n - 1),
        x = cx - 3.4 + u * 6.4,
        y = 2.75 - Math.sin(u * Math.PI) * 0.45,
        z = cz - 5.55;
      im.setMatrixAt(k, M.makeScale(0.065, 0.065, 0.065).setPosition(x, y, z));
      const s = new THREE.Sprite(halos[4]);
      s.position.set(x, y, z + 0.05);
      s.scale.setScalar(0.6);
      lights.add(s);
    }
    lights.add(im);
    for (const [hx, k] of [
      [-4.9, 3.5],
      [4.9, 3.2]
    ])
      for (const [dx, y, s] of [
        [-0.27, 0.32, 1.5],
        [0.27, 0.32, 1.5],
        [0, 0.24, 1.6]
      ]) {
        const o = new THREE.Sprite(halos[5]);
        o.position.set(cx + hx + dx * k, y * k, cz - 5.95);
        o.scale.setScalar(s);
        lights.add(o);
      }
  }
  // (two warm lamps on the square itself, or the party stands in the dark: once the light has run down to the ground)
  const floods = [0, 1].map(i => {
    const l = S.lamp(i, '#ffd9a0', 15, 1.1);
    l.position.set(cx + (i ? 4.6 : -4.4), 4.2, cz + 4.6);
    return l;
  });
  /* the star round her baby's neck, shining */
  const neck = new THREE.Sprite(halos[3].clone());
  neck.userData.live = true;
  neck.visible = false;
  S.world(neck);
  let shine = 0,
    shineTo = 0;

  /* ---- paper confetti, coming down slowly all over the square ---- */
  const BITS = 130,
    flakes = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(0.13, 0.08),
      new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }),
      BITS
    ),
    rnd = i => (((Math.sin(i * 127.1) * 43758.5) % 1) + 1) % 1,
    D = new THREE.Object3D();
  flakes.frustumCulled = false;
  flakes.userData.live = flakes.userData.walkIn = true;
  flakes.visible = false;
  for (let i = 0; i < BITS; i++) flakes.setColorAt(i, new THREE.Color(CONFETTI[i % CONFETTI.length]));
  S.world(flakes);
  let falls = 0,
    fallen = 0;
  const snow = dt => {
    // (falls: how long there is new paper; what is in the air comes all the way down)
    if (falls <= 0 && fallen <= 0) {
      flakes.visible = false;
      return;
    }
    if (falls > 0 && !flakes.visible) fallen = 0.001;
    flakes.visible = true;
    falls -= dt;
    fallen += dt;
    for (let i = 0; i < BITS; i++) {
      const way = 8.5 + rnd(i) * 2,
        v = 0.75 + rnd(i + 300) * 0.5,
        late = rnd(i + 600) * 2.5,
        s = fallen * v - late + (i % 3 ? 0 : 5),
        round = Math.floor(s / way),
        gone = s < 0 || (falls <= 0 && (fallen + falls) * v - late + (i % 3 ? 0 : 5) < round * way);
      D.position.set(
        cx + (rnd(i + 900) - 0.5) * 18 + Math.sin(fallen * 1.3 + i) * 0.25,
        way - (((s % way) + way) % way),
        cz - 3.5 + rnd(i + 1200) * 9
      );
      D.rotation.set(fallen * (1 + rnd(i)) + i, fallen * 1.7 + i, 0);
      D.scale.setScalar(gone ? 0.0001 : 1);
      D.updateMatrix();
      flakes.setMatrixAt(i, D.matrix);
    }
    flakes.instanceMatrix.needsUpdate = true;
    if (falls < -15) falls = fallen = 0;
  };

  /* ---- the guests ---- */
  const real = S.myFigures(),
    guests = GUESTS.map(([name, from, to, wait, glad = 0]) => {
      const o = real.find(f => f.name === name);
      if (!o) return null;
      const f = S.figure('feest-' + name, o.spec);
      f.g.visible = false;
      return { f, from: [cx + from[0], cz + from[1]], to: [cx + to[0], cz + to[1]], wait, glad, t: -1 };
    }).filter(Boolean),
    missing = GUESTS.map(q => q[0]).filter(n => !guests.some(q => q.f.name === 'feest-' + n));
  let here = false,
    cheer = 0,
    drum = -1;
  const seat = q => {
    q.t = 9;
    [q.f.x, q.f.z] = q.to;
    q.f.floatY = undefined;
    q.f.face = Math.sign(cx - q.f.x) || 1;
  };

  /* ---- the hats ---- */
  const ribbonGeo = new THREE.PlaneGeometry(0.05, 7).translate(0, 3.5, 0),
    hats = [
      ['girl', HATS[0], 0.46, '#ffe08a'],
      ['uni', HATS[1], 0.42, '#e98fb0'],
      ['zus', HATS[2], 0.46, '#e98fb0']
    ].map(([who, spec, size, col], i) => {
      const f = S.figure('feesthoed-' + who, { ...spec, frames: 1, size });
      f.thing = f.fx = true;
      f.g.visible = false;
      const r = new THREE.Mesh(
        ribbonGeo,
        new THREE.MeshLambertMaterial({ color: col, side: THREE.DoubleSide, transparent: true })
      );
      r.userData.live = true;
      r.visible = false;
      S.world(r);
      return { who, f, r, t: -1, i };
    });
  // (which way her baby's head is: gliding over as she turns, or the hat would jump)
  let turned = -1;
  const headOf = who => {
    if (who === 'uni') {
      const u = S.uni;
      if (!u || u.away) return null;
      const a = u.lean || 0,
        dx = turned * u.W * 0.27 + Math.sin(a) * u.H * 0.6;
      return [u.x + dx, (u.floatY ?? u.y ?? 0) + (u.lift || 0) + (u.hop || 0) + u.H * 0.62, u.z + 0.05, a];
    }
    const f = who === 'girl' ? girl : S.zus();
    if (who === 'zus' && !(f && f.out)) return null;
    const h = S.head(f);
    return [h.x, h.y - 0.07, h.z + 0.04, 0];
  };

  /* ---- the bowl, and the bear behind it ---- */
  const bowl = new THREE.Group(),
    back = standCard(CREAM, 0.85, 2),
    front = standCard(BOWL, 0.72, 2);
  back.position.set(0, 0.12, -0.2);
  front.position.set(0, 0, 0.3);
  bowl.add(back, front);
  bowl.userData.live = bowl.userData.walkIn = true;
  bowl.visible = false;
  S.world(bowl);
  let wobble = 0,
    bearOver = false;
  const bearSpot = () => {
    const [x, z] = land();
    return [x + 0.1, z - 0.8];
  };

  const setHere = on => {
    here = on;
    for (const q of guests) {
      q.f.g.visible = on;
      if (on) seat(q);
    }
  };
  const bearTo = over => {
    bearOver = over;
    cake.bearOut(over);
    if (over) [cake.bear.x, cake.bear.z] = bearSpot();
  };
  const bowlOn = on => {
    bowl.visible = on;
    const [x, z] = land();
    bowl.position.set(x, S.heightAt(x, z) ?? 0, z);
  };
  let over = false,
    began = false;
  const waiting = () => !!S.gear.babyFell && !S.gear.sawMama;
  const me = {
    missing,
    /** all lamps on or off at once (`now`: without a glide), or one row of them */
    lamps(on, now = false) {
      want.fill(on ? 1 : 0);
      if (now) level.fill(on ? 1 : 0);
      for (const h of holders) h.visible = true;
    },
    row(i, on) {
      want[i] = on ? 1 : 0;
    },
    neck(on) {
      shineTo = on ? 1 : 0;
    },
    /** in the dark: the bear goes over to the left with the bowl, the hats are off the table */
    ready() {
      bearTo(true);
      bowlOn(true);
      table.hats(false);
      for (const q of guests) {
        q.t = -1;
        q.f.g.visible = false;
      }
    },
    /** everybody jumps out */
    surprise() {
      here = true;
      for (const q of guests) q.t = 0;
      cheer = 9;
      falls = 16;
      drum = 0;
      S.shared.cubsCheer = 9;
      for (const [dx, y] of [
        [-4.6, 2.4],
        [3.9, 2.4],
        [-2.2, 4.4],
        [2.4, 4.4]
      ])
        S.confetti(cx + dx, y, cz + 0.6, CONFETTI, 26, undefined, 3.4);
    },
    /** they cheer and wave again (the train goes by) */
    wave() {
      cheer = Math.max(cheer, 4);
      S.shared.cubsCheer = 4;
    },
    hatsDown() {
      for (const q of hats) q.t = -q.i * 0.45;
    },
    hatsOn: () => hats.every(q => q.t > 3 || !headOf(q.who)),
    /** she lands against his belly */
    belly() {
      sfx.boing();
      cake.bear.hopV = 1.4;
    },
    splash() {
      wobble = 1;
      const [x, z] = land();
      S.confetti(x, 0.7, z + 0.2, ['#fffaf2', '#ffffff', '#f6ece2'], 34, undefined, 3);
    },
    clear() {
      me.after?.();
      setHere(false);
      if (bearOver) bearTo(false);
      bowlOn(false);
      table.hats(true);
      for (const h of holders) h.visible = false;
      for (const q of hats) {
        q.t = -1;
        q.f.g.visible = q.r.visible = false;
      }
      want.fill(0);
      level.fill(0);
      shine = shineTo = 0;
      over = began = false;
      falls = fallen = 0;
      flakes.visible = false;
    },
    state: () => ({
      here,
      bowl: bowl.visible,
      bearOver,
      over,
      lamps: level.map(v => +v.toFixed(2)),
      hats: hats.map(q => +q.t.toFixed(1)),
      guests: guests.length,
      missing
    }),
    step(dt, filming) {
      // (a game opened again while the baby sits in the bowl: it is still evening, and everybody is there)
      if (waiting() && !filming && !began) {
        began = true;
        if (!here) {
          me.ready();
          setHere(true);
          for (const q of hats) q.t = 9;
          S.night();
        }
        me.lamps(true);
      }
      // the party is over once both films are seen: morning, he goes back to his lollipop, and out of her sight the rest goes
      if (began && S.gear.sawMama && !over) {
        over = true;
        me.lamps(false);
        shineTo = 0;
      }
      if (over) {
        if (bearOver && goTo(cake.bear, ...cake.bearHome, dt, 2.2)) {
          cake.bear.walking = false;
          bearTo(false);
        }
        if (Math.hypot(girl.x - cx, girl.z - cz) > 17 || S.where() !== 'regenboog') me.clear();
      } else if (began && !waiting() && !filming) me.clear();

      const eve = S.eve(),
        looks = S.uni ? (S.uni.view === 'front' ? 0 : S.uni.face || 1) : -1;
      turned += (looks - turned) * Math.min(1, dt * 12);
      for (let i = 0; i < ROWS; i++) {
        level[i] += Math.sign(want[i] - level[i]) * Math.min(Math.abs(want[i] - level[i]), dt * 2.6);
        mats[i].color.lerpColors(OFF, ON, level[i]);
        halos[i].opacity = level[i] * (i === 5 ? 0.75 : 0.5) * (0.25 + 0.75 * eve);
      }
      for (const l of floods) l.intensity = level[5] * eve * 16;
      // (the whole square warm and bright once the light has run all the way: the brightest picture after the darkest)
      if ((filming || began) && S.where() === 'regenboog') S.gala(bowl.visible ? level[5] * eve : 0);
      // (the cake's own lamps go with its layers: lying flat it has none)
      const lies = cake.state().state;
      // (after the party it stays lit)
      if (S.gear.sawMama && !began && lies === 'up')
        for (let i = 0; i < ROWS; i++) {
          want[i] = 1;
          if (holders[i]) holders[i].visible = true;
        }
      if (lies === 'fold' || lies === 'flat')
        for (let i = 0; i < 4; i++) {
          want[i] = 0;
          if (lies === 'flat') holders[i].visible = false;
        }
      snow(dt);
      shine += (shineTo - shine) * Math.min(1, dt * 3);
      const u = S.uni;
      neck.visible = shine > 0.02 && !!u && !u.away;
      if (neck.visible) {
        neck.position.set(
          u.x + (u.view === 'front' ? 0 : (u.face || 1) * u.W * 0.12),
          (u.floatY ?? u.y ?? 0) + (u.lift || 0) + (u.hop || 0) + u.H * 0.42,
          u.z + 0.08
        );
        neck.material.opacity = shine * 0.4;
        neck.scale.setScalar(0.75 + 0.1 * Math.sin(performance.now() / 300));
      }
      cheer = Math.max(0, cheer - dt);
      if (S.shared.cubsCheer > 0) S.shared.cubsCheer = Math.max(0, S.shared.cubsCheer - dt);
      if (drum >= 0) {
        // (rat-a-tat under the tune, he bobs along)
        const beat = q => Math.floor(q / 0.3);
        if (beat(drum + dt) !== beat(drum)) {
          const n = beat(drum + dt);
          sfx.note([131, 196, 165, 196][n % 4]);
          const p = guests.find(q => q.f.name === 'feest-papegaai');
          if (p && drum > 1.6 && !(p.f.hop > 0)) p.f.hopV = 1.2;
        }
        drum += dt;
        if (drum > 5.4) drum = -1;
      }
      for (const q of guests) {
        if (q.t < 0 || !here) continue;
        const was = q.t;
        q.t += dt;
        const k = (q.t - q.wait) / 0.95;
        if (was < 9 && k < 1) {
          if (k < 0) continue;
          q.f.g.visible = true;
          q.f.finger = true;
          const e = ease(k);
          q.f.x = q.from[0] + (q.to[0] - q.from[0]) * e;
          q.f.z = q.from[1] + (q.to[1] - q.from[1]) * e;
          q.f.floatY = q.f.y = Math.sin(k * Math.PI) * 1.5;
          q.f.face = Math.sign(q.to[0] - q.from[0]) || 1;
          continue;
        }
        if (q.f.finger) {
          seat(q);
          q.f.finger = false;
          sfx.hop();
        }
        // (cheering, and hopping for joy, each in its own time; later now and then)
        const show = cheer > 0 && Math.floor(q.t * 2.6 + q.wait * 7) % 3 ? q.glad : 0;
        if (q.f.frame !== show) q.f.setFrame(show);
        if (!(q.f.hop > 0) && Math.random() < dt * (cheer > 0 ? 2.2 : 0.12)) q.f.hopV = 2 + Math.random();
      }
      for (const q of hats) {
        if (q.t === -1 && !here) continue;
        if (q.t > -1.5 && here && q.t !== -1) q.t += dt;
        const at = q.t > 0 ? headOf(q.who) : null;
        q.f.g.visible = !!at;
        q.r.visible = !!at && q.t < 4.2;
        if (!at) continue;
        const k = ease(q.t / 3),
          y = at[1] + (1 - k) * 3.4 - Math.sin(k * Math.PI) * 0.1,
          x = at[0] + Math.sin(q.t * 2.4) * 0.14 * (1 - k);
        q.f.x = x;
        q.f.z = at[2];
        q.f.floatY = q.f.y = y;
        // (her baby's sits askew once she has fallen)
        q.f.lean = at[3] + (q.who === 'uni' && S.gear.babyFell ? 0.3 : 0) + Math.sin(q.t * 2.4) * 0.12 * (1 - k);
        // the ribbon lets go and is drawn up again
        q.r.position.set(x, y + q.f.H * 0.9 + Math.max(0, q.t - 3) * 5, at[2] + 0.01);
        if (q.t - dt < 3 && q.t >= 3) {
          sfx.note([523, 659, 784][q.i]);
          S.confetti(x, y + 0.3, at[2] + 0.1, CONFETTI, 8, undefined, 1.4);
        }
      }
      if (wobble > 0) {
        wobble = Math.max(0, wobble - dt * 0.8);
        bowl.rotation.z = Math.sin(wobble * 26) * 0.07 * wobble;
      }
      if (bearOver && cheer > 0 && !(cake.bear.hop > 0)) cake.bear.hopV = 1.8;
    }
  };
  return me;
}
