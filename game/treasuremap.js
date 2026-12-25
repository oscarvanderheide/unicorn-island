import { beachChart } from './beachchart.js';

// The chart shows a red cross only; on the beach a crescent of shells (beach2.js) lies at that spot.
// He shows it straight away, without a thought bubble before it.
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
    shown = 0;
  function clear() {
    page?.remove();
    page = null;
  }
  const film = {
    look: [0, 0],
    shot: { span: 10, tall: 6, rise: 0.2, ly: 2.1, fx: 1, fz: 1 },
    touch() {
      // (a second quick tap on Captain Ko does not put it away at once)
      if (page && performance.now() - shown > 450) {
        clear();
        S.stopPlay();
      }
      return true;
    },
    step(dt, inp) {
      if (inp.act || inp.x || inp.y) film.touch();
    }
  };
  return {
    start() {
      film.look = [f.x, f.z];
      shown = performance.now();
      S.play(film);
      page = parchment ??= draw();
      document.body.append(page);
      S.gear.treasureMap = true;
      S.sfx.page();
    },
    step() {
      if (S.playing() !== film && page) clear();
    },
    open: () => !!page
  };
}
