import { bubbleOver } from './bubble.js';
import { beachChart } from './beachchart.js';
import { CHEST } from './beach2.js';
import { THOUGHTS } from './bubble.js';

// The chart shows a red cross only; on the beach a crescent of shells (beach2.js) lies at that spot.
export function treasureMap(S, f, chart) {
  let parchment;
  function draw() {
    const parchment = beachChart(chart);
    parchment.style.cssText = `position:fixed;left:50%;top:50%;transform:translate(-50%,-50%) rotate(-1deg);
 width:min(96vw,145vh);pointer-events:none;z-index:99;
 clip-path:polygon(1% 3%,3% 1%,15% 2%,23% .4%,36% 1.6%,44% .9%,62% 2%,74% .5%,91% 1.6%,97% .6%,99% 3%,100% 11%,98.6% 20%,99.8% 29%,99% 40%,100% 54%,98.5% 63%,99.5% 82%,98.4% 91%,99% 97%,96% 99.5%,85% 98%,78% 99.5%,63% 98%,48% 99.8%,34% 98.6%,22% 99.4%,14% 98%,2% 99%,.4% 95%,1% 86%,.2% 73%,1.4% 58%,.2% 49%,1% 38%,0% 26%,1.4% 14%)`;
    return parchment;
  }
  // (first what she is after, the boat's oar under the waves, then the chest that has what she needs to get at it)
  const oar = bubbleOver(S, 'ko-roeispaan', THOUGHTS.roeispanen, 0, 1.3),
    thought = bubbleOver(S, 'ko-schat', CHEST, 0, 1.3);
  let page, elapsed;
  function clear() {
    page?.remove();
    page = null;
    oar.hide();
    thought.hide();
  }
  function reveal() {
    oar.hide();
    thought.hide();
    page = parchment ??= draw();
    document.body.append(page);
    S.gear.treasureMap = true;
    S.sfx.click();
  }
  const film = {
    look: [0, 0],
    shot: { span: 10, tall: 6, rise: 0.2, ly: 2.1, fx: 1, fz: 1 },
    touch() {
      if (page) {
        clear();
        S.stopPlay();
      }
      return true;
    },
    step(dt, inp) {
      if (page) {
        if (inp.act || inp.x || inp.y) film.touch();
        return;
      }
      elapsed += dt;
      const at = S.gear.oars ? 0.75 : 3.4;
      if (!S.gear.oars && elapsed >= 0.75 && elapsed - dt < 0.75) oar.show(2.4, f, null, -1);
      if (elapsed >= at && elapsed - dt < at) thought.show(2.5, f, null, -1);
      oar.step(dt);
      thought.step(dt);
      if (elapsed >= at + 2.5) reveal();
    }
  };
  return {
    start() {
      elapsed = 0;
      film.look = [f.x, f.z];
      S.play(film);
      if (S.gear.treasureMap) reveal();
    },
    step() {
      if (S.playing() !== film && page) clear();
    },
    open: () => !!page
  };
}
