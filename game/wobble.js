// Trees and bushes of cut card that answer a tap (Oscar, 2026-12-18, on the candy island: "no interactions when clicking trees
// or bushes"). A tap: it shakes on its foot with a rustle, petals or sprinkles fly from its crown, and she walks over to it,
// as a tap on the ground there would take her. A tree drops a sweet now and then, which hops off over the ground and is gone
// (Claude's idea: something to come back for, never counted)
const PETALS = ['#f4a6c4', '#fff0f6', '#f2c65c', '#9ed9cf', '#bba6ea'];

export function wobbles(S) {
  const { girl, sfx } = S,
    list = [];
  let time = 0,
    shakes = 0,
    sweets = 0;
  /** obj: the card (its foot at its origin), at x, z (the world's measure); top: how high its crown is */
  function add(obj, x, z, { top = 3, bush = false, cols = obj.userData.flecks || PETALS } = {}) {
    const q = { obj, x, z, top, bush, cols, t: 0, n: 0 };
    list.push(q);
    obj.userData.tapWhenVisible = true;
    S.tap(obj, () => {
      q.t = 1;
      q.n++;
      shakes++;
      sfx.rustle();
      S.confetti(
        x,
        (obj.position.y || 0) + top * (bush ? 0.7 : 0.75),
        z,
        cols,
        bush ? 6 : 9,
        undefined,
        bush ? 1.1 : 1.5
      );
      // (every third shake of a tree, a sweet drops out of it)
      if (!bush && q.n % 3 === 0) {
        sweets++;
        setTimeout(() => {
          sfx.boing();
          S.confetti(
            x + 0.4,
            (obj.position.y || 0) + 0.3,
            z + 0.5,
            ['#e8505b', '#fbf5ea', '#f2c65c'],
            12,
            S.starGeo,
            1.8
          );
        }, 450);
      }
      if (S.playing()) return;
      // (to the near side of its foot, a little in front of it)
      const side = girl.x < x ? -1 : 1;
      S.walkThen(x + side * (bush ? 0.9 : 1.0), z + 0.6, () => {}, 0.5);
    });
    return q;
  }
  return {
    add,
    state: () => ({ shakes, sweets, shaking: list.filter(q => q.t > 0).length }),
    step({ dt }) {
      time += dt;
      for (const q of list) {
        // Brush the near side once per pass, even when the unicorn follows close behind.
        if (q.bush) {
          const sister = S.zus?.();
          const touching = [girl, S.uni, sister?.out && sister].find(
            f =>
              f &&
              !f.away &&
              Math.abs(f.y || 0) < 0.35 &&
              Math.abs(f.x - q.x) < q.top * 1.35 + (q.brushed ? 0.25 : 0) &&
              Math.abs(f.z - q.z) < (q.brushed ? 0.95 : 0.65)
          );
          if (touching && !q.brushed && q.t <= 0) {
            q.t = 0.48;
            S.confetti(q.x + (touching.x - q.x) * 0.65, q.top * 0.78, q.z, q.cols, 5, undefined, 1.05, true);
          }
          q.brushed = !!touching;
        }
        if (q.t <= 0) continue;
        q.t = Math.max(0, q.t - dt * 1.1);
        q.obj.rotation.z = (q.bush ? 0.05 : 0.07) * q.t * Math.sin(time * 15);
      }
    }
  };
}
