// Her faces (game/kids.js, `mood`) on one sheet: glad, sad, confused (tests/t-faces.mjs). `?looks`: with other hair, skin, glasses and clothes.
import { cutout, paperCanvas } from '../../game/cut.js';
import { FIGS } from '../../game/figures.js';
import { drawKid } from '../../game/kids.js';
const grain = paperCanvas(512, 7),
  c = document.body.appendChild(document.createElement('canvas')),
  g = c.getContext('2d'),
  MOODS = [undefined, 'sad', 'confused'];
c.width = 1500;
c.height = 1000;
const put = (who, x, y, k, how) => {
  const sp = FIGS[who],
    h = sp.size * k,
    w = (h * sp.w) / sp.h;
  g.drawImage(
    cutout(sp.w, sp.h, q => drawKid(q, who, how), grain, k > 100 ? 2 : 1.25),
    x,
    y - h,
    w,
    h
  );
};
if (location.search.includes('looks')) {
  const LOOK = [
    [{ skin: 'donker', hair: 'zwart', style: 'krul' }, {}],
    [{ bril: true, style: 'lang' }, {}],
    [{ hair: 'zwart', style: 'kort', body: 'jongen' }, {}],
    [{ skin: 'bruin', style: 'knot', hair: 'roze' }, { head: 'kroon' }],
    [{}, { dress: 'onesie' }],
    [{}, { dress: 'piraat' }],
    [{}, { dress: 'verband' }]
  ];
  LOOK.forEach(([look, wear], i) =>
    ['sad', 'confused'].forEach((mood, j) => {
      put('anna', 10 + i * 212, 240 + j * 250, 180, { view: 'side', mood, look, wear });
      put('fenna', 10 + i * 212, 740 + j * 250, 165, { view: 'front', mood, look, wear });
    })
  );
} else {
  ['anna', 'fenna'].forEach((who, i) =>
    MOODS.forEach((mood, j) => {
      const x = i * 750 + j * 240 + 10;
      put(who, x, 330, 230, { view: 'side', mood });
      put(who, x, 640, 200, { view: 'front', mood });
      // the size she has on a phone lying down, twice as many dots
      ['side', 'front', 'back'].forEach((view, n) => put(who, x + n * 75, 760, 72, { view, mood }));
      put(who, x, 990, 160, { view: 'side', mood, pose: 'walk', f: 4 });
      put(who, x + 120, 990, 160, { view: 'side', mood, pose: 'sit', eyes: 'shut' });
    })
  );
}
window.ready = true;
