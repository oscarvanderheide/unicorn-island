// Looking through a telescope (the treehouse's, the fair's boardwalk): the picture goes round, as through a spyglass, and travels from
// island to island over the sea, a few seconds each, gliding from one to the next. A tap anywhere, or the stick left or right, goes on
// to the next one (or back) at once; after the last one, or the stick down, she takes her eye from it.
const SHOT = { span: 22, tall: 15, rise: 0.5, riseTall: 0.62, dof: 0.1, range: 8, fx: 1, fz: 1, lag: 1 },
  // how long each island stays, and how long the way to the next takes
  STAY = 3.4,
  GLIDE = 0.9;

/** `isles()`: the names of the islands to see; `first`: the one it begins with (else any of them); `stand`: where she looks from, in the
 *  world's measure; `begin`: called as she puts her eye to it */
export function spyglass(S, { isles, first, stand, begin }) {
  const { girl, sfx } = S;
  const ring =
    document.getElementById('spyglass') ||
    document.body.appendChild(Object.assign(document.createElement('div'), { id: 'spyglass' }));
  ring.style.cssText =
    'position:fixed;inset:0;pointer-events:none;z-index:5;opacity:0;transition:opacity .35s;background:radial-gradient(circle at 50% 50%, transparent 0, transparent 41vh, #b88a3e 41.5vh, #e0b453 43vh, #8d6a48 44.5vh, rgba(24,18,14,.94) 45vh)';
  let looks = 0,
    lt = -1,
    V = [],
    vi = 0,
    seen = 0,
    from = null,
    glide = 1,
    lastX = 0;
  const to = d => {
    from = toy.look.slice();
    vi = (vi + d + V.length) % V.length;
    glide = 0;
    lt = 0;
    seen++;
    looks++;
    sfx.swish(1);
  };
  const done = () => {
    lt = -1;
    ring.style.opacity = 0;
    S.cut('the telescope: her eye from it (asked for)');
    S.stopPlay();
  };
  const next = () => (seen >= V.length ? done() : to(1));
  const toy = {
    look: [0, 0],
    shot: SHOT,
    // (the island it looks at is there, also when it is far from her: nearby.js)
    nearAt: () => (S.where() === 'boomhut' ? V[vi] : null),
    rate: 1,
    touch: () => {
      if (lt >= 0.3) next();
      return true;
    },
    step(dt, inp) {
      // (while clouds close over the picture and open again, for an island that has yet to come, its time waits: nearby.js)
      if (!S.clouded()) lt += dt;
      girl.view = 'back';
      girl.walking = false;
      const [x, z] = V[vi];
      if (glide < 1) {
        glide = Math.min(1, glide + dt / GLIDE);
        const e = glide * glide * (3 - 2 * glide);
        toy.look = [from[0] + (x - from[0]) * e, from[1] + (z - from[1]) * e];
      } else {
        // (and drifts a little, as a hand on a spyglass does)
        toy.look = [x + Math.sin(lt * 0.5) * 0.8, z];
      }
      const px = inp.x || 0;
      if (px && px !== lastX && lt > 0.3) to(px);
      lastX = px;
      if ((inp.y || 0) > 0) done();
      else if (lt > STAY || (inp.act && lt > 0.3)) next();
    }
  };
  return {
    look() {
      if (S.playing()) return;
      S.walkThen(
        ...stand,
        () => {
          const names = isles().filter(n => S.middle(n));
          if (!names.length) return;
          V = names.map(n => S.middle(n));
          vi = first ? Math.max(0, names.indexOf(first)) : Math.floor(Math.random() * V.length);
          toy.look = V[vi].slice();
          seen = 1;
          looks++;
          glide = 1;
          lt = 0;
          lastX = 0;
          S.play(toy);
          S.cut('the telescope: through it to an island far off (asked for)');
          ring.style.opacity = 1;
          sfx.swish(2);
          begin?.();
        },
        0.4
      );
    },
    /** every frame: something else took her over, so her eye is from it */
    step() {
      if (lt >= 0 && S.playing() !== toy) {
        lt = -1;
        ring.style.opacity = 0;
      }
    },
    state: () => ({ looks, looking: lt >= 0, seen, of: V.length })
  };
}
