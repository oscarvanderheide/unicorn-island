import { THREE } from './kit.js';
import { beachChart } from './beachchart.js';

// The chart shows a red cross only; on the beach the two palms beside that spot are the guide (beach2.js).
// She stands beside him, he takes it out of his coat, unrolls it, and only then it fills the screen. No thought bubble before it.
// COAT his hand goes in, ROLL out it comes, OPEN he holds it out to her, ZOOM we look at it (seconds)
const COAT = 0.55,
  ROLL = 1.25,
  OPEN = 2.0,
  ZOOM = 3.1;
export function treasureMap(S, f, chart) {
  let parchment;
  function draw() {
    const parchment = beachChart(chart);
    parchment.style.cssText = `position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-1deg);
 width:min(96vw,145vh);pointer-events:none;z-index:99;
 filter:drop-shadow(0 6px 10px rgba(50,28,10,.45))`;
    return parchment;
  }
  let page = null,
    shown = 0,
    t = -1;
  function clear() {
    page?.remove();
    page = null;
  }
  // from the sheet in his hands to the whole screen
  function zoom() {
    const v = new THREE.Vector3(f.x + 0.05, f.y + f.H * 0.42, f.z).project(S.camera),
      dx = (v.x * innerWidth) / 2,
      dy = (-v.y * innerHeight) / 2;
    page = parchment ??= draw();
    document.body.append(page);
    page.animate(
      [
        { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(-5deg) scale(.09)` },
        { transform: 'translate(-50%,-50%) rotate(-1deg) scale(1)' }
      ],
      { duration: 850, easing: 'cubic-bezier(.45,0,.2,1)' }
    );
    shown = performance.now();
    S.gear.treasureMap = true;
    S.sfx.page();
  }
  const film = {
    look: [0, 0],
    shot: { span: 9.5, tall: 6.4, rise: 0.12, riseTall: 0.2, ly: 0.95, fx: 1, fz: 1 },
    touch() {
      // (not while it is still growing: a second quick tap on Captain Ko does not put it away at once)
      if (page && performance.now() - shown > 1100) {
        clear();
        S.stopPlay();
      }
      return true;
    },
    step(dt, inp) {
      const was = t;
      t += dt;
      if (was < COAT && t >= COAT) S.sfx.crumple(0.6);
      if (was < ROLL && t >= ROLL) S.sfx.hop();
      if (was < OPEN && t >= OPEN) S.sfx.unroll();
      if (was < ZOOM && t >= ZOOM) zoom();
      if (page && (inp.act || inp.x || inp.y)) film.touch();
    }
  };
  return {
    /** she stands by him: he takes it out and unrolls it, and then we look at it */
    start() {
      film.look = [(f.x + S.girl.x) / 2, (f.z + S.girl.z) / 2];
      t = 0;
      S.play(film);
      S.faceTo(f.x, f.z);
    },
    step() {
      if (S.playing() === film) return;
      t = -1;
      if (page) clear();
    },
    /** his drawing while he is busy with it (captain.js), or null */
    pose: () => (t < 0 ? null : t < COAT ? 0 : t < ROLL ? 9 : t < OPEN ? 10 : 11),
    open: () => !!page
  };
}
