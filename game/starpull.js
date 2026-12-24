// The lost star comes out of the icing (docs/islands/regenboog-party-plan.md, step 3): hers to do. A finger that goes up, anywhere
// on the picture, pulls it; the icing stretches along in threads. Let go and it springs back, wobbling. Each pull goes
// a bit further, the third brings it out: pop. A tap (or the act key) is a tug of its own. Untouched for a while her sister
// gives it one tug, and waits.
import { THREE } from './kit.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  LIMIT = [0.42, 0.7, 0.95],
  WAIT = 8;

/** star: skyStar; at(): where it stands in its icing, [x, y, z, size, lean] */
export function starPull(S, star, at) {
  const { sfx, girl } = S,
    g = new THREE.Group(),
    cream = new THREE.MeshLambertMaterial({
      color: '#fffaf2',
      emissive: '#fff0dc',
      emissiveIntensity: 0.35,
      side: THREE.DoubleSide
    }),
    geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  g.userData.live = g.userData.walkIn = true;
  g.visible = false;
  S.world(g);
  const threads = [-0.26, -0.16, -0.05, 0.06, 0.17, 0.27].map((x, i) => {
    const m = new THREE.Mesh(geo, cream);
    g.add(m);
    return { m, x, w: [0.05, 0.08, 0.06, 0.09, 0.055, 0.045][i], z: (i % 2) * 0.03 };
  });
  let on = false,
    h = 0,
    v = 0,
    side = 0,
    pulls = 0,
    held = null,
    tug = -1,
    who = null,
    idle = 0,
    helped = 0,
    time = 0,
    creak = 0,
    done = null,
    left = -1;
  const limit = () => LIMIT[Math.min(2, pulls)];
  const pop = () => {
    on = false;
    held = null;
    left = 0;
    sfx.pop ? sfx.pop() : sfx.boing();
    const [x, y, z] = at();
    S.confetti(x, y + h, z + 0.1, ['#fffaf2', '#fff6d0', '#f2c65c'], 20, undefined, 2);
    done?.(h);
  };
  const letGo = far => {
    held = null;
    if (!far) return;
    pulls++;
    v = 0;
    sfx.boing();
  };
  const pullBy = f => {
    if (tug >= 0 || held) return;
    tug = 0;
    who = f;
    idle = 0;
  };
  const finger = {
    move(x, y) {
      if (!on || !held) return;
      const dy = (held.y - y) / innerHeight;
      if (dy > 0.03) held.far = true;
      held.k = clamp(dy * 2.6, 0, 1);
      side = clamp(((x - held.x) / innerHeight) * 1.2, -0.35, 0.35);
    },
    end() {
      if (!on || !held) return;
      if (!held.far) {
        held = null;
        pullBy(girl);
      } else letGo(h > 0.16);
    },
    cancel() {
      held = null;
    }
  };
  return {
    on: () => on,
    /** they stand round it: from now on it is hers. then(h): it came out, h above where it stood */
    begin(then) {
      on = g.visible = true;
      h = v = side = pulls = idle = helped = 0;
      tug = left = -1;
      held = null;
      done = then;
    },
    /** the finger came down while this plays: the thing to drag */
    touch(x, y) {
      if (!on || tug >= 0) return false;
      held = { x, y, k: 0, far: false };
      idle = 0;
      return finger;
    },
    state: () => ({ on, h: +h.toFixed(2), pulls, held: !!held, tug: tug >= 0, helped }),
    step(dt, act) {
      time += dt;
      if (left >= 0) {
        // the threads fall back into the icing
        left += dt;
        for (const q of threads) q.m.scale.y = Math.max(0.01, q.m.scale.y * Math.exp(-dt * 9));
        if (left > 0.7) g.visible = false;
        return;
      }
      if (!on) return;
      if (act) pullBy(girl);
      const lim = limit();
      if (held) {
        idle = 0;
        // (it gives less and less the further it is out)
        const want = lim * Math.sin((held.k * Math.PI) / 2);
        h += (want - h) * (1 - Math.exp(-dt * 12));
        if (pulls >= 2 && h > lim * 0.86) return pop();
      } else if (tug >= 0) {
        tug += dt;
        const sis = who !== girl,
          top = sis ? 0.22 : lim;
        h += (top * Math.sin((Math.min(1, tug / 0.8) * Math.PI) / 2) - h) * (1 - Math.exp(-dt * 12));
        who.poseName = 'up';
        if (!sis && pulls >= 2 && h > lim * 0.86) return pop();
        if (tug > 0.95) {
          tug = -1;
          if (sis) {
            v = 0;
            sfx.boing();
          } else letGo(true);
        }
      } else {
        v += (-190 * h - 7 * v) * dt;
        h = Math.max(-0.05, h + v * dt);
        side *= Math.exp(-dt * 8);
        idle += dt;
        // (once, then she waits; and again only much later)
        if (idle > WAIT * (helped ? 2.5 : 1)) {
          idle = 0;
          helped++;
          const z = S.zus();
          if (z && z.out) pullBy(z);
        }
      }
      creak -= dt;
      if ((held || tug >= 0) && h > 0.12 && creak < 0) {
        creak = 0.22;
        sfx.note(330 + h * 520);
      }
      const z = S.zus();
      girl.poseName = held || (tug >= 0 && who === girl) || h > 0.12 ? 'up' : null;
      if (z && z.out && !(tug >= 0 && who === z)) z.poseName = null;
      const [x, y, zz, size] = at(),
        up = Math.max(0, h);
      star.put({
        x: x + side * up,
        y: y + h,
        z: zz,
        size,
        spin: -side * up * 0.8 + Math.sin(time * 30) * 0.03 * Math.min(1, Math.abs(v)) + Math.sin(time * 1.6) * 0.03,
        glow: 0.6 + 0.3 * Math.sin(time * 2.6)
      });
      g.position.set(x, y - 0.12, zz + 0.05);
      for (const q of threads) {
        const len = up + 0.26,
          dx = side * up - q.x * 0.35 * Math.min(1, up * 2);
        q.m.visible = up > 0.03;
        q.m.position.set(q.x, 0, q.z);
        q.m.rotation.z = -Math.atan2(dx, len);
        q.m.scale.set(q.w * (1.25 - 0.75 * Math.min(1, up)), Math.hypot(dx, len), 1);
      }
    }
  };
}
