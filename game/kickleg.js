// She kicks a ball: the one way she does it, for every ball in the game (dog.js, the boys' football in fieldfolk.js).
//   leg = kickLeg(S, rad, mid)     how wide the ball is drawn (its radius) and how high its middle is
//   leg.stand(x, z, ux, uz)        where she stands to kick a ball at (x, z) off towards (ux, uz), and how she is drawn then
//   leg.ready(p)                   her drawings for that, made ahead
//   leg.begin(p, hit)              she is there (or nearly): her leg goes back, and `hit()` comes when her toe is on the ball
//   leg.step(dt)                   every frame
//   leg.back()                     is it on its way, and the ball not hit yet
import { SCHOP, kickToe } from './kids.js';

export function kickLeg(S, rad, mid) {
  const { girl } = S;
  let swing = null;
  const end = () => {
    swing = null;
    if (girl.poseName === 'schop') girl.poseName = girl.acting = null;
  };
  return {
    /** where the toe of her shoe comes to the ball: beside it as the camera sees her, or right behind it when it goes away from us
     *  or towards us */
    stand(x, z, ux, uz) {
      const yaw = S.camYaw(),
        [c, n] = [Math.cos(yaw), Math.sin(yaw)],
        sx = ux * c - uz * n,
        sz = ux * n + uz * c,
        side = Math.abs(sx) >= 0.5,
        [ahead, high] = kickToe(girl.kid),
        gap = ahead + Math.sqrt(Math.max(0, rad * rad - (high - mid) ** 2)),
        // (how far the ball is from her: to the right, and towards us)
        [r, t] = side ? [Math.sign(sx) * gap, sz * 0.1] : [0.06, Math.sign(sz) * 0.36];
      return {
        at: [x - (r * c + t * n), z - (-r * n + t * c)],
        dir: [ux, uz],
        view: side ? 'side' : sz > 0 ? 'front' : 'back',
        face: Math.sign(side ? sx : 1)
      };
    },
    ready(p) {
      for (let i = 0; i < 5; i++) girl.prime(i, 'schop', p.view);
    },
    begin(p, hit) {
      swing = { ...p, t: 0, done: false, hit, from: [girl.x, girl.z] };
    },
    back: () => !!swing && !swing.done,
    step(dt) {
      const w = swing;
      if (!w) return;
      // (off she goes, or something else has her: no kick)
      if (girl.walking || S.playing() || S.riding() || (w.t && girl.poseName !== 'schop')) return end();
      // (the last bit to her spot, while her leg goes back)
      const k = Math.min(1, (w.t += dt) / 0.16);
      if (!w.done) {
        girl.x = w.from[0] + (w.at[0] - w.from[0]) * k;
        girl.z = w.from[1] + (w.at[1] - w.from[1]) * k;
      }
      [girl.dirX, girl.dirZ] = w.dir;
      if (w.view === 'side') girl.face = w.face;
      girl.poseName = 'schop';
      const frame = w.done
        ? w.t < 0.1 ? SCHOP.hit : w.t < 0.42 ? SCHOP.through : SCHOP.down
        : w.t < 0.12 ? SCHOP.back : w.t < 0.36 ? SCHOP.high : SCHOP.hit;
      girl.acting = { view: w.view, frame };
      // (the ball goes when the drawing with her toe on it is there)
      if (!w.done && frame === SCHOP.hit && girl.drawnPose === 'schop' && girl.frame === SCHOP.hit) {
        w.done = true;
        w.t = 0;
        w.hit();
      } else if (w.done && w.t > 0.54) end();
    }
  };
}
