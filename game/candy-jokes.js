// What the animals of the candy island do when they are tapped, each its own (docs/characters-plan.md, section 2; Oscar,
// 2026-12-22: "Sounds nice, nice ideas"). One beat a tap, slow enough to see, and it ends by itself. The first alpaca, the
// second one and the two marshmallow lambs are wanderers (candy.js): these are their `joke`s.
import { KAUWBEL } from './cards3.js';
import { standCard } from './cardfield.js';

/** a closer look at `f` for this frame, when she is near enough to be looking at it: the picture leans towards it, and she stays
 *  in it */
export function closer(S, f, o = {}) {
  const { girl } = S,
    d = Math.hypot(girl.x - f.x, girl.z - f.z);
  if (S.playing() || d > (o.reach ?? 5)) return;
  S.lens({
    ...{ anchor: true, span: 5.6, tall: 4.2, rise: 0.24, fx: 0.25, fz: 0.2, ly: 0.45, min: 3.4, range: 2.4, dof: 0.6 },
    ax: f.x + (girl.x - f.x) * 0.3,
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
      if (shake >= 0 || (hair && on < 3)) closer(S, f);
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
