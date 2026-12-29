// The kitchen: everybody forgot to turn it round. The cook, his stove and his table are still on what is the ceiling now, and he
// goes on cooking as if nothing had happened. What lies on the floor falls up into his pot when she gives it a little push;
// and what he makes of it falls down.
import { THREE } from './kit.js';
import { partCard } from './cardfield.js';
import { TRY } from './proef-cards.js';
import * as D from './proef-cards2.js';
import { clamp, soft, mix } from './proef-kit.js';

export function kitchen(S, K, H) {
  const { girl, sfx, confetti } = S,
    [X0, X1] = [36, 53],
    TOP = 6.3, // (his floor)
    POT = [44.6, -1.35],
    turned = (spec, tall, x, y, z) => {
      const m = H.put(spec, tall, x, y, z, { shadow: false });
      m.rotation.z = Math.PI;
      return m;
    };
  // his floor, a board over the top of the room
  const boards = H.put({ w: 760, h: 60, draw: g => {
    g.fillStyle = '#A8744C';
    g.fillRect(0, 0, 760, 60);
    g.fillStyle = '#C99C6A';
    for (let i = 0; i < 9; i++) g.fillRect(i * 88 + 3, 34, 82, 26);
  } }, 1.4, (X0 + X1) / 2, TOP - 0.12, -3.3, { shadow: false });
  void boards;
  turned(D.stove, 2.0, POT[0], TOP, POT[1] - 0.1);
  const pot = turned(D.pot, 1.25, POT[0] + 0.1, TOP - 1.72, POT[1]);
  turned(D.kitchenTable, 1.5, 39.6, TOP, -2.4);
  turned(D.jars, 1.0, 39.8, TOP - 1.42, -2.36);
  // the lamp stands straight up from the floor
  const lamp = H.put(D.lampUp, 2.0, 49.6, 0, 0.3);
  lamp.rotation.z = Math.PI;
  lamp.position.y = 2.0;
  S.solid({ x: 49.6, z: 0.25, r: 0.4 });
  let on = true;
  const shine = H.glow(4.2, '#ffd98a', 0.3);
  shine.position.set(49.6, 0.55, 0.5);
  S.tap(lamp, () => {
    on = !on;
    sfx.click();
  });
  const cook = K.folk('kok', { ...TRY.cook, size: 2 }, { frame: () => 0 });
  K.put(cook, 48.2, -1.3);
  cook.lean = Math.PI;
  cook.floatY = TOP;
  let ch = 0,
    cv = 0,
    glad = 9,
    face = -1;
  cook.onTap = () => {
    cv = 3.4;
    sfx.hoho?.();
  };
  /* ---------------- what lies about ---------------- */
  const HOME = [[39.4, 0.6], [41.4, 1.7], [43.2, 0.3], [45.6, 1.5], [47.3, 0.4], [51, 1.7]],
    SOUP = ['#E98A3C', '#F2C65C', '#C98FA8', '#F6DA8C', '#8FC6D8', '#9A7A5C'],
    foods = D.foods.map((f, i) => {
      const g = new THREE.Group(),
        m = partCard(f, f.size * 1.6);
      m.position.y = -f.size * 0.8;
      g.add(m);
      g.userData.live = g.userData.walkIn = true;
      S.root.add(g);
      const q = { g, i, x: HOME[i][0], z: HOME[i][1], y: 0.38, v: 0, r: 0, mode: 'ligt', tall: f.size };
      S.tap(m, () => push(q), 'eten' + i);
      return q;
    }),
    cakes = Array.from({ length: 4 }, () => {
      const m = partCard(D.pancake, 0.3);
      m.userData.walkIn = true;
      m.visible = false;
      S.root.add(m);
      return { m, t: 0, on: false };
    });
  let inPot = 0,
    boil = 0,
    colour = 0,
    spit = 0;
  const push = q => {
    if (q.mode !== 'ligt') return;
    q.mode = 'valt';
    q.v = 1.2;
    q.from = [q.x, q.z];
    q.y0 = q.y;
    sfx.fwoop(1);
  };
  const cake = () => {
    const c = cakes.find(q => !q.on);
    if (!c) return;
    // on somebody's head
    const who = [girl, K.sis(), H.princess][(spit = (spit + 1) % 3)],
      near = who.g.visible && Math.abs(who.x - POT[0]) < 8;
    Object.assign(c, { on: true, t: 0, from: [POT[0] + 0.1, TOP - 2.9, POT[1] + 0.2], who: near ? who : null, to: [POT[0] + (K.R() - 0.5) * 5, 0.05, 1.2 + K.R()], stay: 0 });
    c.m.visible = true;
    sfx.pop();
  };
  return {
    shots: [{ name: 'keuken', zone: [X0, -5, X1, 5], ax: 44.4, az: 0, fx: 0.5, fz: 0.12, fy: 0, span: 15.4, tall: 12, rise: 0.055, ly: 2.5, dof: 0.1, range: 5, haze: 0 }],
    info: () => ({ soep: inPot, cakes: cakes.filter(c => c.on).length }),
    step(dt) {
      if (girl.x < 24) return;
      const t = K.time();
      // he hops the other way: down
      cv -= 13 * dt;
      ch = Math.max(0, ch + cv * dt);
      if (ch === 0) cv = 0;
      glad += dt;
      cook.floatY = cook.y = TOP - ch;
      cook.lean = Math.PI + Math.sin(t * (glad < 1.4 ? 11 : 2.6)) * (glad < 1.4 ? 0.12 : 0.05);
      cook.face = -face;
      shine.material.opacity = on ? 0.34 + Math.sin(t * 5) * 0.02 : 0;
      boil = Math.max(0, boil - dt * 0.7);
      pot.position.x = POT[0] + 0.1 + Math.sin(t * 38) * 0.03 * boil;
      pot.rotation.z = Math.PI + Math.sin(t * 29) * 0.05 * boil;
      if (K.every(boil > 0.1 ? 0.12 : 0.9, t, dt)) confetti(POT[0] + 0.1 + (K.R() - 0.5) * 0.9, TOP - 3.0, POT[1] + 0.3, [SOUP[colour], '#fffdf8'], 2, S.bitGeo, 0.7);
      for (const q of foods) {
        if (q.mode === 'ligt') {
          q.near = Math.hypot(girl.x - q.x, girl.z - q.z) < 0.55;
          // (her foot against it does it as well)
          if (q.near && girl.walking && !S.playing()) push(q);
          q.r *= 0.9;
        } else if (q.mode === 'valt') {
          // slowly at first, then faster: up
          q.v += 7.5 * dt;
          q.y += q.v * dt;
          q.r += dt * (3 + q.i % 3);
          const k = soft(0.6, TOP - 3.2, q.y);
          q.x = mix(q.from[0], POT[0] + 0.1, k);
          q.z = mix(q.from[1], POT[1] + 0.12, k);
          if (q.y > TOP - 2.6) {
            q.mode = 'pot';
            q.g.visible = false;
            inPot++;
            boil = 1;
            colour = q.i;
            glad = 0;
            cv = 2.4;
            sfx.blub?.();
            confetti(POT[0] + 0.1, TOP - 3, POT[1] + 0.3, [SOUP[q.i], '#fffdf8'], 18, S.bitGeo, 2.6);
            [sfx.munch, sfx.yum, sfx.oink, sfx.burp, sfx.quack, sfx.nope][q.i]?.call(sfx);
            q.t = 0;
          }
        } else if (q.mode === 'pot') {
          q.t += dt;
          if (q.t > 1.1 && !q.done) {
            q.done = true;
            // (an old boot does not go into it: straight back)
            if (q.i !== 5) cake();
            else sfx.ptoo?.();
          }
          if (q.t > (q.i === 5 ? 1.1 : 5.5)) {
            q.done = false;
            q.mode = 'terug';
            q.g.visible = true;
            q.v = 0;
            q.y = TOP - 3.1;
            q.x = POT[0] + 0.1;
            q.z = POT[1] + 0.2;
            q.t = 0;
            inPot--;
          }
        } else {
          q.t += dt / 1.05;
          const k = clamp(q.t, 0, 1);
          q.x = mix(POT[0] + 0.1, HOME[q.i][0], k);
          q.z = mix(POT[1] + 0.2, HOME[q.i][1], k);
          q.y = mix(TOP - 3.1, 0.38, k * k);
          q.r += dt * 5 * (1 - k);
          if (k >= 1) {
            q.mode = 'ligt';
            q.y = 0.38;
            q.r = 0;
            sfx.thud(0.4);
          }
        }
        q.g.position.set(q.x, q.y + (q.mode === 'ligt' ? 0 : 0), q.z);
        q.g.rotation.z = q.r;
      }
      for (const c of cakes) {
        if (!c.on) continue;
        c.t += dt / 1.0;
        const k = clamp(c.t, 0, 1),
          w = c.who,
          to = w ? [w.x, (w.y || 0) + (w.hop || 0) + w.H * 0.93, w.z + 0.05] : c.to;
        if (k < 1) {
          c.m.position.set(mix(c.from[0], to[0], k), mix(c.from[1], to[1], k * k), mix(c.from[2], to[2], k));
          c.m.rotation.z = k * 6.283 * 2;
        } else {
          if (!c.stay) {
            sfx.squeak();
            if (w) {
              sfx.giggle();
              w.hopV = 1.6;
            }
          }
          c.stay += dt;
          c.m.position.set(...to);
          c.m.rotation.z = Math.sin(t * 3) * 0.06;
          if (c.stay > 4) {
            // (and it is eaten)
            c.on = c.m.visible = false;
            sfx.munch();
            confetti(...to, ['#d9a15c', '#efc98a'], 8, S.bitGeo, 1.4);
          }
        }
      }
    }
  };
}
