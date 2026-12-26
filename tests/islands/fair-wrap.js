// The two parcels close by, whole and torn; and in red whatever of the one inside sticks out of the paper, which must be nothing
// (tests/t-fair-wrap.mjs).
import { cutout, paperCanvas } from '../../game/cut.js';
import { FIGS } from '../../game/figures.js';
import { SAMPLE } from '../../game/paperworks.js';
import { drawKid } from '../../game/kids.js';
import { sisterParcel, unicornParcel } from '../../game/fair-fairy.js';
const grain = paperCanvas(512, 7),
  c = document.body.appendChild(document.createElement('canvas')),
  g = c.getContext('2d'),
  U = 270;
c.width = 1500;
c.height = 1000;
// (stars and shoes, as a girl makes them)
const LIST = Array.from({ length: 24 }, (_, i) => [((i % 6) + 0.5 + (((i / 6) | 0) % 2 ? 0.22 : -0.22)) / 6, (((i / 6) | 0) + 0.5) / 4, i * 0.7, i % 2 ? 2 : 0, ['#f2a35e', '#8fc3e0', '#8fcf7a', '#e98f8f', '#a98bd8'][i % 5]]);
let x = 5,
  y = 440;
window.out = [];
const put = (spec, f, inside) => {
  const h = spec.size * U,
    w = (h * spec.w) / spec.h;
  if (x + w > 1495) {
    x = 5;
    y += 480;
  }
  g.drawImage(cutout(spec.w, spec.h, q => spec.draw(q, f), grain, 2.4), x, y - h, w, h);
  if (inside) {
    // the bare shapes, without the white border: figure minus paper
    const mk = draw => {
      const k = document.createElement('canvas');
      k.width = spec.w * 2;
      k.height = spec.h * 2;
      const q = k.getContext('2d');
      q.scale(2, 2);
      q.colour = false;
      draw(q);
      return k;
    };
    const a = mk(q => (q.translate(26, 26), inside(q))),
      b = mk(q => spec.draw(q, 0)),
      q = a.getContext('2d');
    q.setTransform(1, 0, 0, 1, 0, 0);
    q.globalCompositeOperation = 'destination-out';
    q.drawImage(b, 0, 0);
    q.globalCompositeOperation = 'source-in';
    q.fillStyle = 'red';
    q.fillRect(0, 0, a.width, a.height);
    const d = q.getImageData(0, 0, a.width, a.height).data;
    let n = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 60) n++;
    window.out.push(n);
    g.drawImage(a, x, y - h, w, h);
  }
  x += w + 6;
};
const kid = who => q => drawKid(q, who, { view: 'front', pose: 'stand', f: 0, wear: {} });
put(sisterParcel('fenna', {}, LIST), 0, kid('fenna'));
put(unicornParcel(LIST), 0, q => FIGS.baby.draw(q, 0));
put(sisterParcel('anna', {}, SAMPLE), 0, kid('anna'));
for (const f of [1, 2]) put(sisterParcel('fenna', {}, LIST), f);
for (const f of [1, 2]) put(unicornParcel(LIST), f);
for (const f of [1, 2]) put(sisterParcel('anna', {}, LIST), f);
window.ready = true;
