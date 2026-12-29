// The smallest ghost has lost his sheet: whoomp, off it went, and it hangs somewhere in the washing. Without it nobody sees
// more of him than two striped socks. Tap a cloth and it flies over him: flowers, checks with a teapot, the king's own
// underpants. And behind those underpants something white has been hanging all along, with two round holes in it.
import { TRY } from './proef-cards.js';
import { AT } from './proef-land.js';
import { partCard, standCard } from './cardfield.js';
import { piece, P as Po, C, E, line } from './cut.js';
import { P, soft, mix, clamp } from './proef-kit.js';

const pole = { w: 60, h: 320, draw: g => {
  piece(g, '#a87c52', C(30, 316, 30, 30, 8, 7));
  piece(g, '#a87c52', C(6, 40, 54, 40, 5, 5), 0.6);
  piece(g, '#fcf8f1', E(30, 22, 11, 11), 0.5);
} };
const basket = { w: 170, h: 120, draw: g => {
  piece(g, '#fcf8f1', E(60, 44, 40, 26));
  piece(g, '#f2b8c6', E(110, 42, 38, 24), 0.6);
  piece(g, '#c99a62', Po([[14, 48], [156, 48], [140, 114], [30, 114]]));
  for (const y of [64, 80, 96]) line(g, '#a87c4a', 4, [[20 + (y - 60) * 0.25, y], [150 - (y - 60) * 0.25, y]]);
  piece(g, '#b98a54', C(12, 48, 158, 48, 7, 7), 0.5);
} };

export function washing(S, K, L, I) {
  const { girl, uni, sfx, confetti } = S,
    [WX, WZ] = AT.wash;
  // two lines, one behind the other: in front the underpants and the flowers, behind them the checks and what is white
  const LINES = [{ z: WZ - 0.4, x0: WX - 4.2, x1: WX + 4.4, y: 2.75 }, { z: WZ - 2.6, x0: WX - 3.6, x1: WX + 5, y: 2.75 }];
  for (const l of LINES) {
    for (const x of [l.x0, l.x1]) {
      const p = standCard(pole, 3.1);
      p.position.set(x, 0, l.z);
      L.later.add(p);
      S.solid({ x, z: l.z, r: 0.22 });
    }
    const n = 14,
      pts = Array.from({ length: n + 1 }, (_, i) => [mix(l.x0, l.x1, i / n), l.y - 0.02 - Math.sin((Math.PI * i) / n) * 0.22]),
      rope = partCard({ w: 400, h: 24, draw: g => piece(g, '#d9c8a8', Po([...pts.map((p, i) => [(i / n) * 400, 3 + Math.sin((Math.PI * i) / n) * 14]), ...pts.map((p, i) => [(i / n) * 400, 7 + Math.sin((Math.PI * i) / n) * 14]).reverse()]), 0.2) }, ((l.x1 - l.x0) * 24) / 400);
    rope.position.set((l.x0 + l.x1) / 2, l.y - 0.38, l.z);
    rope.userData.walkIn = true;
    L.later.add(rope);
  }
  const bask = standCard(basket, 0.78);
  bask.position.set(WX - 5.6, 0, WZ + 0.2);
  L.later.add(bask);
  S.solid({ x: WX - 5.6, z: WZ + 0.2, r: 0.4 });
  // 1 the flowers, 2 the checks, 3 the underpants, 0 his own sheet
  const WHERE = { 1: [0, WX - 2.1], 3: [0, WX + 1.5], 2: [1, WX - 1.6], 0: [1, WX + 1.75] },
    cloths = [0, 1, 2, 3].map(k => {
      const f = S.figure('was' + k, { ...TRY.cloths[k], thing: true, sole: false }),
        [l, x] = WHERE[k];
      f.home = [x, LINES[l].y - 0.2 - TRY.cloths[k].size + 0.12, LINES[l].z + 0.05];
      f.k = k;
      f.at = 'line';
      f.g.visible = false;
      return f;
    });
  const ghost = K.folk('spookje', TRY.ghost, { bob: 0.08, sway: 0.09, pace: 1.6 });
  ghost.g.visible = false;
  ghost.x = WX - 0.2;
  ghost.z = WZ + 1.5;
  let wears = 0,
    since = 0,
    idle = 0,
    tries = 0,
    offPants = false;
  const hang = f => {
    f.at = 'line';
    f.lean = 0;
    f.floatY = f.home[1];
    K.put(f, f.home[0], f.home[2]);
    f.g.visible = true;
  };
  const HIS = { 1: 2, 2: 3, 3: 4, 0: 1 };
  /** off the line, over his head */
  const put = f => {
    if (ghost.busy || f.at !== 'line' || K.film() || !['om', 'tuin'].includes(I.stage) || P.had.spook) return;
    // (behind the underpants nobody can take hold of it)
    if (f.k === 0 && !offPants && cloths[3].at === 'line') return void put(cloths[3]);
    idle = 0;
    tries++;
    ghost.busy = true;
    // what he has on goes back first
    if (wears) back();
    f.at = 'air';
    sfx.swish?.();
    ghost.to = null;
    K.stand(ghost, null, Math.sign(f.x - ghost.x) || 1);
    K.bow(f, [f.home[0], f.home[1], f.home[2] + 0.3], [ghost.x, 0.25, ghost.z + 0.05], 1.5, 0.95, () => {
      f.g.visible = false;
      f.at = 'on';
      wears = HIS[f.k];
      ghost.on = f;
      ghost.show = wears;
      ghost.hopV = 2;
      sfx.fwoop?.() ?? sfx.puff?.();
      since = 0;
      if (f.k === 0) return void his();
      if (f.k === 3) {
        offPants = true;
        sfx.giggle();
      }
      ghost.busy = false;
    }, 5);
    if (f.k === 3) offPants = true;
  };
  /** no. Not his */
  const back = () => {
    const f = ghost.on;
    if (!f) return;
    ghost.on = null;
    wears = ghost.show = 0;
    f.at = 'air';
    sfx.whoosh?.();
    K.bow(f, [ghost.x, 0.4, ghost.z + 0.05], f.home, 1.4, 0.9, () => hang(f), 5);
  };

  const his = () => {
    const z = K.sis(),
      gx = ghost.x;
    let side;
    K.play({ rate: 1.7 }, [
      // they come and stand by him, one on either side
      [null, (dt, t, first) => {
        if (first) K.look(gx, ghost.z + 0.3, { span: 10.5, tall: 8.5, rise: 0.16, ly: 0.8, dof: 0.4 });
        side ??= girl.x < gx ? -1 : 1;
        return [K.go(girl, gx + side * 1.6, ghost.z + 0.1, dt, 2.6), K.go(z, gx - side * 1.6, ghost.z + 0.1, dt, 2.8), K.go(uni, gx + side * 3, ghost.z + 0.4, dt, 2.6)].every(Boolean);
      }],
      [2.2, (dt, t, first) => {
        if (first) {
          K.stand(girl, 'side', gx > girl.x ? 1 : -1);
          K.stand(z, 'side', gx > z.x ? 1 : -1);
          sfx.chime();
          confetti(ghost.x, 1.2, ghost.z, ['#fffdf8', '#f2c65c', '#c9bbea'], 16, S.starGeo, 2);
        }
        // he turns and turns
        ghost.face = Math.cos(t * 10) > 0 ? 1 : -1;
        ghost.floatY = 0.5 * soft(0, 1.2, t);
      }],
      [1.8, (dt, t, first) => {
        if (first) {
          ghost.face = 1;
          sfx.giggle();
        }
        ghost.floatY = 0.5 + Math.sin(t * 5) * 0.08;
        return false;
      }],
      // a hug for whoever found it
      [null, dt => {
        ghost.floatY = 0.3;
        return K.go(ghost, girl.x + (ghost.x > girl.x ? 0.78 : -0.78), girl.z + 0.02, dt, 2.6);
      }],
      [2, (dt, t, first) => {
        if (first) {
          K.stand(girl, 'side', ghost.x > girl.x ? 1 : -1);
          ghost.face = -girl.face;
          ghost.lean = girl.face * 0.14;
          girl.poseName = 'hold';
          confetti(girl.x, 1.6, girl.z, ['#f4a6c4', '#e98f8f', '#fcf8f1'], 9, S.heartGeo, 1.3);
          z.hopV = 2;
        }
        ghost.floatY = 0.3;
      }],
      // and off over the hedges, to the castle
      [2.8, (dt, t, first) => {
        if (first) {
          girl.poseName = null;
          ghost.lean = 0;
          sfx.whoosh?.();
        }
        K.go(ghost, 4, -1, dt, 6);
        ghost.floatY = 0.4 + 2.4 * soft(0, 1.6, t) + Math.sin(t * 6) * 0.15;
      }]
    ], () => {
      ghost.busy = false;
      ghost.floatY = undefined;
      K.lineUp([z, uni]);
      I.helped('spook');
    });
  };
  cloths.forEach(f => (f.onTap = () => put(f)));
  ghost.onTap = () => {
    ghost.hopV = 2.4;
    sfx.giggle();
    if (P.had.spook) return;
    since = Math.max(since, 2.2);
    if (!wears) idle = Math.max(idle, 9);
  };
  S.tap(bask, () => {
    sfx.rustle(1);
    confetti(WX - 5.6, 0.9, WZ + 0.4, ['#fcf8f1', '#f2b8c6', '#a9cfe3'], 9, S.bitGeo, 1.8);
  });

  return {
    ghost,
    settle() {
      ghost.g.visible = true;
      cloths.forEach(hang);
      if (P.had.spook) {
        cloths[0].g.visible = false;
        cloths[0].at = 'on';
        ghost.show = 1;
        ghost.floatY = undefined;
        K.put(ghost, I.place(0)[0] + I.SLOT.spook, I.place(0)[1]);
      }
    },
    shots: [[WX - 9.5, WZ - 4, WX + 9, WZ + 8, { name: 'was', span: 14.5, tall: 11, rise: 0.17, ly: 1.3, ahead: 0.4, fz: 0.6, az: WZ + 1.4, dof: 0.3 }]],
    info: () => ({ wears, tries, offPants, ghost: [+ghost.x.toFixed(1), +ghost.z.toFixed(1)] }),
    step(dt) {
      const t = K.time();
      cloths.forEach((f, i) => {
        if (f.at === 'line' && f.g.visible) f.lean = Math.sin(t * 1.5 + i * 1.3) * 0.035;
      });
      if (!['om', 'tuin'].includes(I.stage) || P.had.spook || K.film() || !ghost.g.visible) return;
      const near = Math.hypot(girl.x - WX, girl.z - WZ) < 9.5;
      idle = near && !S.flying() ? idle + dt : 0;
      since += dt;
      if (ghost.busy) return;
      if (wears) {
        // he looks down at himself; steps out in it; no
        ghost.lean = Math.sin(t * 7) * 0.05;
        if (since > 3.4) {
          ghost.lean = 0;
          back();
          since = 0;
        }
        return;
      }
      // on tiptoe from one cloth to the next: he looks for something
      if (ghost.to) {
        if (K.go(ghost, ...ghost.to, dt, 2)) {
          ghost.to = null;
          since = 0;
        }
      } else if (since > 1.6) {
        const open = cloths.filter(f => f.at === 'line' && f.k !== 0),
          f = idle > 9 ? (offPants ? cloths[0] : cloths[3]) : open[Math.floor(K.R() * open.length)];
        if (f) ghost.to = [f.home[0] + (K.R() - 0.5) * 0.8, f.home[2] + (f.home[2] < WZ - 1 ? 1.3 : 1.6)];
        since = 0;
        // (nobody taps anything: he pulls at one himself)
        if (idle > 22 && f && Math.abs(ghost.x - f.home[0]) < 1.4) {
          idle = 6;
          put(f);
        }
      } else ghost.tilt2 = clamp(since, 0, 1);
    }
  };
}
