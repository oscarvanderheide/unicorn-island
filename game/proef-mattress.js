// Eight mattresses blew off the castle's beds and came down on one heap, with the jester in between. On top lies the smallest
// dormouse and cannot sleep: there is something hard in the bed. Every jump on the heap squeezes the jester a little further
// out, till he flies into the hay. (The princess on the pea, only the pea is a man with bells on.)
import { TRY } from './proef-cards.js';
import { AT } from './proef-land.js';
import { partCard, standCard } from './cardfield.js';
import { P, clamp, soft, mix } from './proef-kit.js';

export function mattresses(S, K, L, I) {
  const { girl, uni, sfx, confetti } = S,
    [MX, MZ] = AT.hill,
    N = 8,
    THICK = 0.52,
    BY = 4, // (how many lie under him)
    HAY = [MX + 5.6, MZ + 0.5];
  const layers = Array.from({ length: N }, (_, i) => {
    const m = partCard(TRY.mattress[i % 6], 0.8);
    m.position.set(MX + [0, 0.14, -0.1, 0.08, -0.16, 0.12, -0.04, 0.1][i], 0, MZ + 0.012 * i);
    m.userData.live = true;
    m.userData.walkIn = true;
    L.later.add(m);
    return m;
  });
  const wall = S.solid({ x: MX, z: MZ - 0.1, r: 1.5 });
  const hay = standCard(TRY.hay, 1.6);
  hay.position.set(HAY[0], 0, HAY[1]);
  L.later.add(hay);
  S.solid({ x: HAY[0], z: HAY[1], r: 0.9 });
  const jester = K.folk('nar', TRY.jester, { bob: 0.09, sway: 0.1, pace: 1.2 }),
    mouse = K.folk('slaapmuis', TRY.dormouse, { bob: 0.05, sway: 0.09, pace: 1.1 }),
    ermines = [0, 1, 2].map(i => K.folk('hermelijn' + i, TRY.ermine, { bob: 0.05, sway: 0.05, pace: 1.9, frame: (f, tick) => (f.goes ? Math.floor(tick / 2) % 2 : 0) }));
  for (const f of [jester, mouse, ...ermines]) f.g.visible = false;
  // how far it is pressed down (0 .. 1), and how far he sticks out
  let press = 0,
    pv = 0,
    out = 0,
    want = 0,
    free = false,
    playing = false,
    idle = 0,
    jumps = 0,
    fallT = 9;
  const top = () => (N * THICK + (free ? 0 : 0.34)) * (1 - 0.3 * press);
  const lay = () => {
    const k = 1 - 0.3 * press;
    layers.forEach((m, i) => {
      // (over him it bulges up a little; pressed together the undermost least of all)
      const y = i * THICK + (i >= BY && !free ? 0.34 : 0),
        fall = clamp((fallT - 0.16 * i) / 0.75, 0, 1);
      m.position.y = fall < 1 && fallT < 9 ? y * k + (1 - fall * fall) * 13 : y * k;
      m.scale.set(1 + 0.05 * press, k * (0.62 / 0.8) * 1.05, 1);
      m.rotation.z = (i >= BY && !free ? -0.05 : 0) * (1 - press * 0.5);
    });
    if (!free) {
      // his head and bells out on one side
      jester.floatY = jester.y = (BY * THICK + 0.52) * k;
      jester.lean = -1.42;
      jester.face = -1;
      K.put(jester, MX + 1.2 + out * 0.23, MZ + 0.03);
    }
  };
  lay();
  const ringing = () => sfx.jingle?.(0.5);

  /** up they go, she and her sister by turns; every landing counts */
  const start = () => {
    if (playing || K.film() || free || !['om', 'tuin'].includes(I.stage)) return;
    if (S.riding()) return void S.walkThen(MX - 3, MZ + 2, start);
    const z = K.sis();
    playing = true;
    idle = 0;
    K.play({ rate: 1.6 }, [
      [null, (dt, t, first) => {
        if (first) K.look(MX + 1.2, MZ + 1, { span: 17, tall: 13, rise: 0.12, ly: 3, dof: 0.2 });
        return [K.go(girl, MX - 2.6, MZ + 0.5, dt, 3), K.go(z, MX - 3.7, MZ + 0.7, dt, 3.2), K.go(uni, MX - 5.2, MZ + 1.2, dt, 3)].every(Boolean);
      }],
      [1.5, (dt, t, first) => {
        if (!first) return;
        K.stand(uni, null, 1);
        sfx.hop?.();
        K.bow(girl, [girl.x, 0, girl.z], [MX - 0.75, top(), MZ + 0.14], 2.4, 0.9, () => land(girl, 0.5), 0);
        setTimeout(() => K.bow(z, [z.x, 0, z.z], [MX + 0.35, top(), MZ + 0.1], 2.4, 0.9, () => land(z, 0.4), 0), 280);
      }]
    ], bounce);
  };
  const land = (f, k) => {
    pv = Math.max(pv, 7 * k);
    sfx.boing?.();
    f.floatY = top();
  };
  const bounce = () => {
    const z = K.sis(),
      st = [
        { f: girl, x: MX - 0.75, h: 0, v: 0 },
        { f: z, x: MX + 0.35, h: 0, v: 0 }
      ];
    let wait = 0,
      pushed = 0,
      done = false;
    const jump = q => {
      if (q.h > 0.25) return void (q.again = true);
      q.v = 7.2 + Math.min(2.6, jumps * 0.42);
      q.h = 0.02;
      sfx.hop?.();
    };
    const toy = {
      name: 'matrassen',
      rate: 2,
      look: [MX + 1.2, MZ + 1],
      shot: { span: 18, tall: 13, rise: 0.12, ly: 3.5, fx: 1, fz: 1, lag: 1, yaw: 0, dof: 0.2, range: 3, fy: 0, haze: 0.4 },
      touch() {
        jump(st[0]);
        return true;
      },
      step(dt, q) {
        uni.busy = true;
        wait += dt;
        if (q?.act || (q && q.y < 0 && !this.was)) jump(st[0]);
        this.was = !!(q && q.y < 0);
        // (sideways: down again)
        pushed = q && q.x && !jumps ? pushed + dt : 0;
        if (wait > 4 && st[0].h <= 0) jump(st[0]);
        for (const [i, b] of st.entries()) {
          if (b.h > 0) {
            b.v -= 15 * dt;
            b.h += b.v * dt;
            if (b.h <= 0) {
              b.h = 0;
              const hard = Math.min(1, -b.v / 10);
              pv += 9 * hard;
              sfx.boing?.();
              if (i === 0) {
                wait = 0;
                jumps++;
                // a bit further out he comes
                want += 1.05;
                ringing();
                sfx.squeak();
                confetti(b.x, top() + 0.1, MZ + 0.3, ['#fcf8f1', '#fffdf8', '#f6dbe8'], 7, S.bitGeo, 1.8);
                // (and that throws her sister up)
                setTimeout(() => !done && jump(st[1]), 90);
                if (b.again) ((b.again = false), jump(b));
              }
              if (mouse.floatY !== undefined) mouse.hop2 = 3.6 * hard;
            }
          }
          b.f.x = b.x;
          b.f.z = MZ + 0.16 - i * 0.04;
          b.f.floatY = b.f.y = top() + b.h;
          b.f.view = 'side';
          b.f.face = i ? -1 : 1;
          b.f.poseName = b.h > 0.3 ? 'up' : null;
        }
        if (want > 5.9 && out > 5.3 && st[0].h <= 0.02 && !done) {
          done = true;
          poink();
        }
      }
    };
    S.play(toy);
  };
  /** there he goes */
  const poink = () => {
    const z = K.sis();
    S.stopPlay();
    free = true;
    K.play({ rate: 2 }, [
      [1.9, (dt, t, first) => {
        if (first) {
          sfx.pop();
          sfx.whistle?.(1);
          K.look(MX + 2.6, MZ + 1, { span: 17, tall: 13, rise: 0.12, ly: 3, dof: 0.2 });
          K.bow(jester, [MX + 2.8, 2.4, MZ + 0.1], [HAY[0], 1.0, HAY[1] - 0.05], 3.2, 1.3, () => {
            sfx.rustle(2);
            sfx.jingle?.();
            confetti(HAY[0], 1.4, HAY[1] + 0.3, ['#e3b95c', '#efcb74', '#f6e3a8'], 24, S.bitGeo, 3);
            jester.lean = 0;
            jester.show = 2;
          }, 10);
          pv = 3;
        }
        for (const f of [girl, z]) ((f.floatY = f.y = top()), (f.poseName = null), (f.face = 1));
      }],
      // the bed is flat now; and she is asleep already
      [3.2, (dt, t, first) => {
        for (const f of [girl, z]) f.floatY = f.y = top();
        if (first) {
          K.look(MX + 0.4, MZ + 1, { span: 11, tall: 9, rise: 0.12, ly: 4.1, dof: 0.4 });
          [girl, z].forEach(f => K.stand(f, 'side', 1));
        }
        mouse.lean = -1.45 * soft(0.4, 0.9, t);
        if (K.at(0.9, t, dt)) (sfx.snore(), girl.hopV = 0);
        if (K.at(2.1, t, dt)) sfx.snore();
      }],
      [1.5, (dt, t, first) => {
        if (!first) return;
        [girl, z].forEach((f, i) => K.bow(f, [f.x, top(), f.z], [MX - 2.9 - i * 1.1, 0, MZ + 1.1], 1, 0.9 + i * 0.12, () => ((f.poseName = null), (f.floatY = undefined)), 0));
        K.look(MX + 1.4, MZ + 1.4, { span: 16, tall: 12, rise: 0.14, ly: 1.6, dof: 0.3 });
      }],
      // he turns a somersault out of the hay, and bows
      [1.6, (dt, t, first) => {
        if (!first) return;
        K.bow(jester, [HAY[0], 1, HAY[1]], [HAY[0] - 1.9, 0, HAY[1] + 1.4], 1.8, 0.9, () => {
          jester.lean = 0;
          jester.show = 3;
          sfx.jingle?.();
        }, 14);
      }],
      [1.5, (dt, t, first) => {
        if (first) sfx.clap?.();
        jester.show = t > 0.8 ? 1 : 3;
      }],
      [2.2, (dt, t, first) => {
        if (first) jester.show = 0;
        K.go(jester, MX - 8, MZ + 12, dt, 3.4);
        if (K.every(0.5, t, dt, first)) sfx.jingle?.(0.4);
      }]
    ], () => {
      playing = false;
      K.lineUp([z, uni]);
      I.helped('nar');
    });
  };
  for (const m of layers) S.tap(m, start, 'matras');
  S.tap(hay, () => {
    sfx.rustle(1.6);
    confetti(HAY[0], 1.3, HAY[1] + 0.3, ['#e3b95c', '#efcb74'], 12, S.bitGeo, 2);
  });
  mouse.onTap = () => {
    if (free) sfx.snore();
    else start();
  };
  jester.onTap = () => {
    if (!free) return void start();
    jester.hopV = 3;
    jester.show = jester.show === 1 ? 0 : 1;
    ringing();
  };
  ermines.forEach(e => (e.onTap = () => ((e.hopV = 2.6), sfx.squeak())));

  return {
    jester,
    mouse,
    /** they come down out of the sky one after the other */
    fly() {
      fallT = 0;
    },
    settle() {
      jester.g.visible = mouse.g.visible = true;
      ermines.forEach((e, i) => {
        e.g.visible = true;
        K.put(e, MX - 4.4 - i * 1.3, MZ + 4.4 + (i % 2) * 0.8);
        e.t = i;
      });
      free = !!P.had.nar;
      if (free) {
        const [x, z] = I.place(0);
        jester.floatY = undefined;
        jester.lean = 0;
        jester.show = 0;
        K.put(jester, x + I.SLOT.nar, z);
      }
      lay();
      K.put(mouse, MX + 1.15, MZ + 0.14);
      mouse.face = -1;
      mouse.lean = free ? -1.45 : 0;
      mouse.floatY = top();
    },
    shots: [[MX - 6.4, MZ - 2, MX + 10, MZ + 8.5, { name: 'matras', span: 17, tall: 13, rise: 0.16, ly: 2.4, ahead: 0.3, fx: 0.6, ax: MX + 1.4, fz: 0.4, az: MZ + 2, dof: 0.2, haze: 0.4 }]],
    info: () => ({ out: +out.toFixed(1), want, jumps, free, playing }),
    step(dt) {
      if (fallT < 9) {
        fallT += dt;
        lay();
      }
      if (!mouse.g.visible || I.stage === 'start') return;
      // the heap gives way and comes up again
      pv += (-press * 260 - pv * 11) * dt;
      press = clamp(press + pv * dt, -0.25, 1);
      if (Math.abs(press) > 0.001 || Math.abs(want - out) > 0.001 || playing) {
        out += (Math.min(want, 6) - out) * Math.min(1, dt * 5);
        lay();
      }
      if (!['om', 'tuin'].includes(I.stage)) return;
      if (mouse.hop2 !== undefined && mouse.floatY !== undefined) {
        mouse.up2 = Math.max(0, (mouse.up2 || 0) + mouse.hop2 * dt);
        mouse.hop2 -= 14 * dt;
        if (mouse.up2 <= 0) mouse.hop2 = Math.max(0, mouse.hop2);
      }
      if (mouse.floatY !== undefined) mouse.floatY = top() + (mouse.up2 || 0);
      if (free) mouse.floatY = top();
      else if (!playing) {
        // it turns over, sits up, lies down: no use
        const t = K.time() % 5;
        mouse.lean = t < 2 ? -1.45 * soft(0, 0.5, t) * soft(2, 1.6, t) : t < 3.6 ? 0 : 1.45 * soft(3.6, 4, t) * soft(5, 4.6, t);
        if (Math.floor(K.time() / 2.6) > Math.floor((K.time() - dt) / 2.6) && Math.hypot(girl.x - MX, girl.z - MZ) < 11) ringing();
        jester.lean = -1.42 + Math.sin(K.time() * 6) * 0.03 * (K.time() % 2.6 < 0.6 ? 3 : 0);
      }
      const near = Math.hypot(girl.x - MX, girl.z - MZ) < 7;
      idle = near && !free && !S.riding() && !S.flying() && !S.playing() && !girl.walking ? idle + dt : 0;
      if (idle > 16) start();
      // the ermines slip by, in a line
      if (!K.film())
        ermines.forEach((e, i) => {
          if (e.to) {
            if (K.go(e, ...e.to, dt, 4.6)) e.to = null;
          } else if ((e.t -= dt) < 0) {
            e.t = 3.4;
            const a = (K.time() * 0.21) % 6.283;
            e.to = [MX - 3 + Math.cos(a - i * 0.3) * 5.5, MZ + 5.6 + Math.sin(a - i * 0.3) * 1.7];
          }
        });
      void mix;
      void wall;
    }
  };
}
