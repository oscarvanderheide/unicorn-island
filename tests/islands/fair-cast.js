// Everybody new on the fair's square on one sheet, at the size they have next to Anna (tests/t-fair-cast.mjs).
import { cutout, paperCanvas } from '../../game/cut.js';
import { FIGS } from '../../game/figures.js';
import { SAMPLE } from '../../game/paperworks.js';
import * as F from '../../game/fair-fairy.js';
const grain = paperCanvas(512, 7),
  c = document.body.appendChild(document.createElement('canvas')),
  g = c.getContext('2d'),
  U = 118;
c.width = 1500;
c.height = 1000;
let x = 10,
  y = 170;
const put = (spec, f = 0) => {
  const h = spec.size * U,
    w = (h * spec.w) / spec.h;
  if (x + w > 1490) {
    x = 10;
    y += 205;
  }
  g.drawImage(cutout(spec.w, spec.h, q => spec.draw(q, f), grain, 2), x, y - h, w, h);
  x += w + 8;
};
put(FIGS.anna);
for (let i = 0; i < F.FAIRY.frames / 2; i++) put(F.FAIRY, i);
put(F.FAIRY, F.fairyPose('up', true));
put(F.LAP);
for (const f of [0, 1, 2]) put(F.DOEK, f);
put(F.PARCEL);
for (const f of [0, 1, 2]) put(F.sisterParcel('fenna', {}, SAMPLE), f);
for (const f of [0, 1, 2]) put(F.sisterParcel('anna', {}, SAMPLE), f);
for (const f of [0, 1, 2]) put(F.unicornParcel(SAMPLE), f);
window.ready = true;
