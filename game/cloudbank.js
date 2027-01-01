// A bank of cut-paper clouds that closes over the whole picture from both sides, and opens again (nearby.js: behind it one part of the world goes and
// another comes). Plain page elements moved by the browser itself, so they drift on while the page is busy building.
const LAYERS = [
  // [how far over the picture it comes (of the width), its puffs (of the height), seconds in, seconds later, day, evening]
  [0.66, 0.3, 1.0, 0, '#bcd6de', '#6a668f'],
  [0.45, 0.25, 0.95, 0.08, '#dbeaed', '#8b86ad'],
  [0.27, 0.21, 0.9, 0.16, '#fffdf8', '#b9b3d2']
];
/** a bank of puffs along its right side, w by h: round cards one over the other, each with a thin white cut edge and a soft shadow on the next */
function bank(col, seed, w, h, big) {
  const rnd = i => Math.abs(Math.sin(seed * 12.9 + i * 78.2) * 43758.5) % 1,
    puffs = [];
  for (let y = -0.1 * h, i = 0; y < 1.12 * h; i++) {
    const r = big * h * (0.62 + 0.5 * rnd(i));
    // (never over the end of its own card)
    puffs.push([Math.min(w - r - 10, w - big * h * 1.25 + (rnd(i + 40) - 0.5) * big * h * 0.5), y + r * 0.4, r]);
    y += r * 1.05;
  }
  // (from the back to the front: the lowest hang in front)
  const c = ([x, y, r], dx, dy, fill, more = 0) => `<circle cx="${(x + dx).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="${(r + more).toFixed(1)}" fill="${fill}"/>`,
    body = w - big * h * 1.3,
    svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${puffs.map(q => c(q, 5, 7, 'rgba(50,50,80,.13)')).join('')}${puffs.map(q => c(q, 0, 0, '#fffefa', 2) + c(q, 0, 0, col)).join('')}<rect width="${body}" height="${h}" fill="${col}"/>${puffs.map(q => c([q[0] - q[2] * 0.3, q[1] + q[2] * 0.12, q[2] * 0.86], 0, 0, col)).join('')}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
export function cloudBank() {
  const box = document.createElement('div');
  box.id = 'cloudbank';
  box.style.cssText = 'position:fixed;inset:0;overflow:hidden;z-index:6;display:none;touch-action:none';
  document.body.appendChild(box);
  const wait = s => new Promise(r => setTimeout(r, s * 1000));
  let banks = [];
  return {
    async close(evening) {
      box.replaceChildren();
      box.style.display = 'block';
      const W = innerWidth,
        H = innerHeight;
      banks = LAYERS.flatMap(([over, big, secs, late, day, eve], i) =>
        [1, -1].map(side => {
          const el = document.createElement('div'),
            w = Math.ceil(W * (over + 0.12));
          el.style.cssText = `position:absolute;top:0;height:100%;width:${w}px;${side > 0 ? 'left' : 'right'}:${-Math.round(W * 0.12)}px;background:${bank(evening ? eve : day, i * 2 + side + 3, w, H, big)} 0 0/100% 100% no-repeat;will-change:transform`;
          const off = `translateX(${-side * (w + 20)}px) scaleX(${side})`,
            on = `translateX(0px) scaleX(${side})`;
          el.style.transform = off;
          box.appendChild(el);
          el.animate([{ transform: off }, { transform: on }], { duration: secs * 1000, delay: late * 1000, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'both' });
          return { el, off, on };
        })
      );
      await wait(1.15);
    },
    async open() {
      banks.forEach(({ el, off, on }, i) =>
        el.animate([{ transform: on }, { transform: off }], {
          duration: 1300,
          delay: (banks.length - 1 - i) * 45,
          easing: 'cubic-bezier(.5,0,.6,1)',
          fill: 'both'
        })
      );
      await wait(1.6);
      box.style.display = 'none';
      box.replaceChildren();
      banks = [];
    }
  };
}
