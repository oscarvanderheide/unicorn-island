// The royal treasurer is a money pig, and the bang has given him the hiccups. He trots up and down the way to the washing to
// pick up the coins he has lost; each time he has nearly done, hic, and one jumps out of his slot and rolls away, really rolls.
// Whoever is quicker has it. A tap on him: hic. (With nothing left in him it is only a hic.)
// And where things came down out of the sky a few coins lie as well: ordinary ones, for her purse.
import { partCard } from './cardfield.js';
import { TRY } from './proef-cards.js';
import { star } from './proef-cards2.js';
import { piece, ink, E } from './cut.js';
import { P, clamp } from './proef-kit.js';

// (a crown's star on it, so that one sees it roll)
const penny = { w: 48, h: 48, draw: g => {
  piece(g, '#EDBF50', E(24, 24, 18, 18));
  ink(g, '#F6D67E', E(24, 24, 13.5, 13.5));
  ink(g, '#CF9C35', star(24, 24, 10.5));
} };
const WAY = [[8.2, 10.1], [12, 12.1], [16, 13.4]],
  // the tower that lies there, the hay, the king's lawn, the lake's sand, behind the quail's house, in the ring in the high grass
  LIE = [[2.5, -19.2], [2.5, -21.4], [2.5, -23.6], [2.5, -25.8], [21, -26.2], [22.3, -25.5], [23.6, -26.1], [31.2, -9.2], [32.3, -8.6], [33.4, -9.1], [-14.6, 3.6], [-15.9, 4.7], [-17.4, 5.6], [12.7, 2.7], [-25.8, 18.4], [-24.6, 19.3], [-26.8, 19.5]];

export function moneyPig(S, K) {
  const { girl, sfx } = S,
    pig = K.folk('schatkist', TRY.pig, { bob: 0.09, sway: 0.08, pace: 1.7, frame: f => (f.show ? 1 : 0) }),
    coins = [];
  pig.g.visible = false;
  let inside = 7,
    leg = 1,
    dir = 1,
    next = 3,
    hic = 9,
    grow = 0;
  const coin = () => {
    let c = coins.find(q => q.mode === 'no');
    if (c) return c;
    const m = partCard(penny, 0.48);
    m.geometry.translate(0, -0.24, 0);
    m.userData.live = m.userData.walkIn = true;
    S.root.add(m);
    c = { m, mode: 'no' };
    S.tap(m, () => c.mode !== 'no' && S.walkThen(c.x, c.z + 0.2, () => take(c)));
    coins.push(c);
    return c;
  };
  const take = c => {
    if (c.mode === 'no') return;
    c.mode = 'no';
    S.coins.earn(c.x, 0.7, c.z, 1);
  };
  const hiccup = () => {
    if (hic < 0.7) return;
    hic = 0;
    next = 5.5 + Math.random() * 3;
    pig.hopV = 2.7;
    sfx.squeak();
    setTimeout(() => sfx.pop(), 110);
    if (inside < 1) return;
    inside--;
    // (off the path and onto the lawn on this side of it, where nothing stands)
    const a = Math.random() < 0.6 ? 2.15 + Math.random() * 0.45 : 0.25 + Math.random() * 0.6,
      v = 3 + Math.random() * 1.2;
    Object.assign(coin(), { mode: 'rolls', x: pig.x, z: pig.z + 0.12, y: 1.05, vy: 3.2, vx: Math.cos(a) * v, vz: Math.sin(a) * v * 0.55, turn: 0, t: 0 });
  };
  pig.onTap = hiccup;
  /** there, and round her if she is in the way */
  const go = (x, z, dt, v) => {
    const s = Math.sign(x - pig.x),
      ahead = (girl.x - pig.x) * s;
    if (Math.abs(x - pig.x) > 0.5 && ahead > -1.1 && ahead < 1.9 && Math.abs(girl.z - pig.z) < 1.15) {
      K.go(pig, girl.x + s * 1.7, girl.z - 2, dt, v);
      return false;
    }
    return K.go(pig, x, z, dt, v);
  };

  return {
    pig,
    settle() {
      if (P.at === 'feest') return;
      for (const [x, z] of LIE) S.coinAt(x, z, z < -10 && Math.abs(x) < 8 ? 0.12 : undefined);
      // (once the castle stands he swims in his gold)
      if (P.at === 'staat') return;
      pig.g.visible = true;
      K.put(pig, ...WAY[0]);
    },
    info: () => ({ inside, coins: coins.map(c => c.mode).join() }),
    step(dt) {
      if (!pig.g.visible) return;
      if (P.at === 'staat') {
        pig.g.visible = false;
        coins.forEach(c => ((c.mode = 'no'), (c.m.visible = false)));
        return;
      }
      const t = K.time(),
        far = Math.hypot(girl.x - pig.x, girl.z - pig.z) > 26;
      hic += dt;
      pig.show = hic < 0.28 && inside >= 0;
      grow += dt;
      if (grow > 16) (grow = 0), (inside = Math.min(7, inside + 1));
      if (far) return;
      next -= dt;
      const lies = coins.filter(c => c.mode === 'lies').sort((a, b) => b.t - a.t)[0];
      if (next < 0 && !lies) hiccup();
      if (hic > 0.8) {
        if (lies && lies.t > 3.4) {
          // there is one! Trot, trot, and munch
          if (go(lies.x - 0.5, lies.z - 0.05, dt, 2.1)) {
            lies.mode = 'no';
            inside++;
            pig.hopV = 1.6;
            sfx.munch();
            next = 1.6 + Math.random();
          }
        } else {
          if (go(...WAY[leg], dt, 1.15)) {
            if (!WAY[leg + dir]) dir = -dir;
            leg += dir;
          }
        }
      } else K.stand(pig, null);
      for (const c of coins) {
        c.m.visible = c.mode !== 'no';
        if (c.mode === 'no') continue;
        c.t += dt;
        if (c.mode === 'rolls') {
          c.vy -= 13 * dt;
          c.y += c.vy * dt;
          if (c.y < 0 && c.vy < 0) {
            c.y = 0;
            if (c.vy < -1.4) sfx.tick();
            c.vy *= -0.42;
          }
          const slow = Math.exp(-dt * (c.t > 1.2 ? 1.9 : 0.35));
          c.vx *= slow;
          c.vz *= slow;
          c.x += c.vx * dt;
          c.z = clamp(c.z + c.vz * dt, 6.4, 24);
          c.turn -= (c.vx * dt) / 0.2;
          if (Math.hypot(c.vx, c.vz) < 0.25) Object.assign(c, { mode: 'lies', t: 0, y: 0 });
        }
        const w = c.mode === 'lies' ? Math.cos(t * 2.4 + c.x) : 1;
        c.m.position.set(c.x, 0.2 + c.y + (c.mode === 'lies' ? 0.06 + Math.sin(t * 3 + c.z) * 0.04 : 0), c.z);
        c.m.scale.x = w * 0.9 + (w >= 0 ? 0.1 : -0.1);
        c.m.rotation.z = c.turn;
        if (c.t > 0.5 && !S.flying() && Math.hypot(girl.x - c.x, girl.z - c.z) < 0.7) take(c);
      }
    }
  };
}
