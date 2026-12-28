// The picture goes under water: three sheets of paper sea slide up over it one after another, and down again. Behind them a film may change
// the place without anybody seeing it (starchase.js: she falls into the sea; fair-ashore.js: and there she comes up).
import { PAPER } from './kit.js';

const LAYERS = [
  // colour, how far ahead of the others it is, how high its waves are
  ['#8fc4c6', 0.16, 1],
  ['#5f9fae', 0.08, 0.8],
  ['#4a8896', 0, 0.6]
];
let sheet = null;

export function waterSheet() {
  if (sheet) return sheet;
  const el = document.body.appendChild(document.createElement('div')),
    c = el.appendChild(document.createElement('canvas')),
    g = c.getContext('2d');
  el.className = 'watersheet';
  el.style.cssText = 'position:fixed;inset:0;visibility:hidden;pointer-events:none;z-index:4;overflow:hidden;';
  c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
  let gone = 0,
    k = 0;
  const hide = () => {
    k = 0;
    el.style.visibility = 'hidden';
  };
  sheet = {
    k: () => k,
    /** `to`: how much of the picture is under water (0 none .. 1 all of it), `t`: a clock, for the waves and the bubbles. Asked for every frame;
     *  not asked for any more (a film broken off) it goes away by itself */
    show(to, t) {
      clearTimeout(gone);
      if (to <= 0) return hide();
      gone = setTimeout(hide, 1500);
      k = to;
      el.style.visibility = 'visible';
      const s = Math.min(1.5, devicePixelRatio || 1),
        W = Math.round(innerWidth * s),
        H = Math.round(innerHeight * s),
        u = Math.max(W, H) / 750;
      if (c.width !== W || c.height !== H) [c.width, c.height] = [W, H];
      g.clearRect(0, 0, W, H);
      LAYERS.forEach(([col, ahead, amp], i) => {
        const top = H * (1.1 - 1.42 * Math.min(1, to * (1 + ahead)) - (to < 1 ? ahead * 0.5 : 0));
        g.beginPath();
        g.moveTo(-40, H + 40);
        for (let x = -40; x <= W + 40; x += 12)
          g.lineTo(x, top + (Math.sin(x / (62 * u) + i * 2.1 + t * 1.7) * 13 + Math.sin(x / (23 * u) + i * 4.3) * 4) * amp * u);
        g.lineTo(W + 40, H + 40);
        g.closePath();
        g.save();
        g.shadowColor = 'rgba(20,40,50,.4)';
        g.shadowBlur = 9 * u;
        g.shadowOffsetY = -2 * u;
        g.fillStyle = col;
        g.fill();
        g.restore();
        g.strokeStyle = '#efe6d4';
        g.lineWidth = 3.4 * u;
        g.stroke();
      });
      // the bubbles she makes, down there
      if (to > 0.75) {
        g.fillStyle = '#e4eeea';
        for (let i = 0; i < 9; i++) {
          const y = H * (1.05 - ((t * (0.5 + (i % 3) * 0.12) + i * 0.29) % 1.3) * 0.95),
            x = W * (0.5 + 0.11 * Math.sin(i * 2.4)) + Math.sin(t * 5 + i) * 5 * u;
          g.beginPath();
          g.arc(x, y, (4 + (i % 4) * 3) * u, 0, 7);
          g.fill();
        }
      }
      // (the grain of the paper, only once all of it is water)
      if (to >= 0.8) {
        g.save();
        g.globalAlpha = 0.35;
        g.globalCompositeOperation = 'multiply';
        g.fillStyle = g.createPattern(PAPER, 'repeat');
        g.fillRect(0, 0, W, H);
        g.restore();
      }
    }
  };
  return sheet;
}
