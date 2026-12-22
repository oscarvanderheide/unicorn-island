// The lost star on the waves (loststar.js, the story). It lies in the sea between the beach and where the candy island
// sleeps, from the moment her mama lost it till the eruption throws it up. Seen from the lighthouse at first; when the
// oar is back in the boat it twinkles far out; and when she rows after it, it floats ahead through the seven rings,
// always a little further than she is.
import { THREE, WATER_Y } from './kit.js';
import { glowTex } from './beach.js';
import { LOSTSTAR, STAR_SEA } from './loststar.js';
import { bubbleOver } from './bubble.js';

/** home: where it lies ([x, z], the world's measure) while nobody rows */
export function seaStar(S, home) {
  const f = S.figure('verloren-ster', { ...LOSTSTAR, size: 1.5, thing: true });
  f.thing = true;
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex(),
      color: '#ffe6a0',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    })
  );
  halo.userData.live = true;
  // (it gives light itself: by night it is not a dark card)
  const lit = m => {
    if (m.emissiveMap !== m.map) {
      m.emissiveMap = m.map;
      m.emissive.set('#fff2c4');
      m.needsUpdate = true;
    }
    return m;
  };
  S.world(halo);
  const think = bubbleOver(S, 'gedachte-ster', STAR_SEA, 0, 1.15);
  let way = null,
    at = 0,
    glow = 0,
    want = 0.5,
    hold = 0,
    every = 3.4,
    winkT = 0,
    flare = 0,
    time = 0,
    held = null,
    twinkles = 0,
    wished = false;
  const o = {
    f,
    home,
    x: home[0],
    z: home[1],
    here: () => S.gear.star === 'sent' || S.gear.star === 'seen',
    /** how brightly it shines (0 to 1), said again every frame by who wants it so */
    shine(k) {
      want = k;
      hold = 0.3;
    },
    /** how often it winks by itself, in seconds */
    wink(secs) {
      every = secs;
    },
    twinkle() {
      flare = 1;
      twinkles++;
      S.sfx.note(1046.5 * 2 ** ([0, 4, 7][twinkles % 3] / 12));
      S.confetti(o.x, WATER_Y + 1.1, o.z, ['#fff6d0', '#ffe9a8', '#fbf5ea'], 7, S.starGeo, 1.6);
    },
    /** the girl thinks of it: the star on the waves */
    think(fig, secs = 3.2) {
      think.show(secs, fig);
    },
    thinking: () => think.on(),
    /** the way it floats ahead of the boat: a line of places; null: back home */
    ahead(line) {
      way = line;
      at = 0;
    },
    /** a film has it: { x, y, z, spin, size }, set by hand every frame; null: let go */
    take(q) {
      held = q;
    },
    state: () => ({
      x: o.x,
      z: o.z,
      glow: +glow.toFixed(2),
      here: o.here(),
      twinkles,
      wished,
      at: +at.toFixed(1),
      held: !!held
    }),
    /** along its way: at least `min` along it, and `gap` ahead of the boat at (bx, bz) */
    follow(dt, bx, bz, min) {
      if (!way) return;
      let best = 1e9,
        on = 0,
        l = 0;
      const lens = [];
      for (let i = 1; i < way.length; i++) {
        const [ax, az] = way[i - 1],
          dx = way[i][0] - ax,
          dz = way[i][1] - az,
          L = Math.hypot(dx, dz),
          k = Math.max(0, Math.min(1, ((bx - ax) * dx + (bz - az) * dz) / (L * L))),
          d = Math.hypot(bx - ax - dx * k, bz - az - dz * k);
        if (d < best) {
          best = d;
          on = l + L * k;
        }
        lens.push([l, L, ax, az, dx, dz]);
        l += L;
      }
      const goal = Math.min(l, Math.max(min, on + 6.5));
      // (it dawdles, and slips away faster when they come close)
      const v = Math.hypot(bx - o.x, bz - o.z) < 5.5 ? 5.2 : 2.6;
      at = at ? at + Math.sign(goal - at) * Math.min(Math.abs(goal - at), v * dt) : Math.min(goal, 8);
      const q = lens.find(q => at <= q[0] + q[1]) || lens[lens.length - 1],
        k = Math.min(1, (at - q[0]) / q[1]),
        tx = q[2] + q[4] * k,
        tz = q[3] + q[5] * k,
        e = Math.min(1, dt * 2.4);
      o.x += (tx - o.x) * e;
      o.z += (tz - o.z) * e;
    },
    step({ dt, eve }) {
      time += dt;
      think.step(dt);
      const on = held || (o.here() && S.quest.stage === 'baby');
      f.g.visible = !!on;
      halo.visible = !!on;
      if (!on) return;
      if (!way && !held) {
        o.x += (home[0] - o.x) * Math.min(1, dt);
        o.z += (home[1] - o.z) * Math.min(1, dt);
      }
      hold -= dt;
      if (hold < 0) {
        want = 0.45;
        every = 3.4;
      }
      winkT += dt;
      if (winkT > every) {
        winkT = 0;
        flare = Math.max(flare, 0.6);
      }
      flare = Math.max(0, flare - dt * 1.5);
      glow += (want - glow) * Math.min(1, dt * 5);
      const k = Math.sin(time * 1.5) * 0.07,
        up = f.H * (f.g.scale.x || 1);
      f.g.scale.setScalar((held && held.size) || 1 + flare * 0.25);
      f.x = held ? held.x : o.x;
      f.z = held ? held.z : o.z;
      f.floatY = f.y = held ? held.y : WATER_Y - 0.28 + k;
      f.lean = held ? held.spin || 0 : Math.sin(time * 1.1) * 0.16;
      f.face = 1;
      lit(f.mat).emissiveIntensity = Math.min(1, glow * 0.8 + flare * 0.4) * (0.15 + 0.85 * eve);
      halo.position.set(f.x, f.y + up * 0.5, f.z + 0.05);
      halo.scale.setScalar(up * (2.2 + flare * 1.6));
      halo.material.opacity = Math.min(1, glow * 0.5 + flare * 0.6) * (0.35 + 0.65 * eve);
    }
  };
  S.shared.seaStar = o;
  return o;
}
