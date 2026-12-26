// The drawings of game/fair-jungle-cast.js on one sheet, at one size (tests/t-fair-jungle-cast.mjs).
import { cutout, paperCanvas } from '../../game/cut.js';
import { FIGS } from '../../game/figures.js';
import { SNAKE, PARROT, stuckIn } from '../../game/fair-jungle-cast.js';
const grain = paperCanvas(512, 7),
  c = document.body.appendChild(document.createElement('canvas')),
  g = c.getContext('2d');
c.width = 1500;
c.height = 1000;
let x = 10,
  y = 200;
const put = (spec, f = 0, h = 190) => {
  const w = (h * spec.w) / spec.h;
  if (x + w > 1490) {
    x = 10;
    y += 200;
  }
  g.drawImage(
    cutout(spec.w, spec.h, q => spec.draw(q, f), grain, 2, 4),
    x,
    y - h,
    w,
    h
  );
  x += w + 8;
};
for (let i = 0; i < SNAKE.frames; i++) put(SNAKE, i);
for (let i = 0; i < PARROT.frames; i++) put(PARROT, i);
put(FIGS.anna);
for (const who of ['anna', 'fenna']) for (const f of [0, 1, 2, 3]) put(stuckIn(who, {}), f, 130);
put(stuckIn('anna', { dress: 'jurkstip', back: 'cape' }), 1, 130);
put(stuckIn('fenna', { dress: 'onesie' }), 1, 130);
window.ready = true;
