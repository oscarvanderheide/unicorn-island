// Everybody new on the fair's square on one sheet, at the size they have next to Anna (tests/t-fair-cast.mjs).
import { cutout, paperCanvas } from '../../game/cut.js';
import { FIGS } from '../../game/figures.js';
import { SAMPLE } from '../../game/paperworks.js';
import * as F from '../../game/fair-fairy.js';
import { FOLK } from '../../game/fair-folk.js';
import { KEEPERS } from '../../game/fair-keepers-card.js';
const grain = paperCanvas(512, 7),
  c = document.body.appendChild(document.createElement('canvas')),
  g = c.getContext('2d'),
  U = 118;
c.width = 1500;
c.height = location.search.includes('folk') ? 1800 : 1000;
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
// (?keepers: who works on the street, large. ?folk: the six guests, each beside Anna; without it the fairy, the sheet and the parcels)
if (location.search.includes('keepers')) {
  const big = (spec, f, k = 150) => {
    const h = spec.size * k,
      w = (h * spec.w) / spec.h;
    if (x + w > 1490) {
      x = 10;
      y += 260;
    }
    g.drawImage(cutout(spec.w, spec.h, q => spec.draw(q, f), grain, 2), x, y - h, w, h);
    x += w + 8;
  };
  y = 290;
  big(FIGS.anna, 0);
  for (const n in KEEPERS) for (let f = 0; f < KEEPERS[n].frames; f++) big(KEEPERS[n], f);
  window.ready = true;
  throw 'shown';
}
// (?bather: who lives in the fourth teacup, beside Anna and the two it must not be taken for; and in its cup)
if (location.search.includes('bather')) {
  const { BATHER, ORANGE, JET } = await import('../../game/fair-bather.js'),
    { FLIERS } = await import('../../game/fair-swings-cast.js'),
    { ANIMALS2 } = await import('../../game/animals2.js'),
    { GAY, CUPS, cupBack, cupFront, cupEar } = await import('../../game/fair-teaset.js'),
    K = 200,
    at = (spec, f, h, px, py) => g.drawImage(cutout(spec.w, spec.h, q => spec.draw(q, f), grain, 2), px, py - h, (h * spec.w) / spec.h, h),
    pig = FLIERS.find(q => q.name === 'cavia');
  at(FIGS.anna, 0, 1.2 * K, 10, 270);
  at(pig, 0, pig.size * K, 200, 270);
  at(pig, 2, pig.size * K, 450, 270);
  at(ANIMALS2.otter, 0, 0.5 * K, 700, 270);
  for (let f = 0; f < 5; f++) at(BATHER, f, K, 10 + f * 235, 500);
  // in the cup, as fair-cups.js puts them: its foot at 0, the animal `deep` up, the orange on its head
  const cup = (f, px, py, k, jet) => {
    const w = (240 / 178) * k,
      h = (176 / 178) * k,
      W = (k * BATHER.w) / BATHER.h;
    at(cupBack(GAY, CUPS[0]), 0, h, px - w / 2, py);
    at(BATHER, f, k * BATHER.size, px - W / 2, py - 0.36 * k);
    at(cupFront(GAY, CUPS[0], GAY.rim, 1), 0, h, px - w / 2, py);
    if (jet) at(JET(0), 0, 0.75 * k, px + 0.44 * k - 0.225 * k, py - 0.86 * k);
    at(ORANGE, 0, 0.27 * k, px + (jet ? 0.44 : f > 2 ? 0 : 0.02) * k - 0.14 * k, py - (jet ? 1.46 : 1.19) * k);
  };
  [0, 1, 2, 3, 4].forEach((f, i) => cup(f, 150 + i * 290, 860, K, f === 2));
  // (as large as it is when she walks up)
  [0, 2, 3].forEach((f, i) => cup(f, 1250 + i * 80, 300, 40, f === 2));
  window.ready = true;
  throw 'shown';
}
if (location.search.includes('folk')) {
  if (location.search.includes('show')) {
    // (a clean sheet to show: each one, and one thing it does)
    for (const [n, f, px, py] of [['olifant', 0, 30, 470], ['olifant', 3, 280, 470], ['zebra', 0, 560, 470], ['zebra', 5, 750, 470], ['zebra', 9, 940, 470], ['kangoeroe', 0, 1160, 470], ['kangoeroe', 4, 1330, 470], ['giraf', 0, 180, 920], ['giraf', 12, 390, 920], ['nijlpaard', 0, 630, 920], ['nijlpaard', 4, 830, 920], ['stelten', 0, 1060, 920], ['stelten', 6, 1260, 920]]) {
      const q = FOLK[n],
        h = q.size * 150;
      g.drawImage(cutout(q.w, q.h, k => q.draw(k, f), grain, 2), px, py - h, (h * q.w) / q.h, h);
    }
    const a = FIGS.anna;
    g.drawImage(cutout(a.w, a.h, k => a.draw(k, 0), grain, 2), 30, 920 - 180, (180 * a.w) / a.h, 180);
    window.ready = true;
    throw 'shown';
  }
  y = 320;
  const row = 330;
  const show = (name, frames) => frames.forEach(f => put(FOLK[name], f));
  put(FIGS.anna);
  for (const n in FOLK) put(FOLK[n], 0);
  x = 10;
  y += 185;
  put(FIGS.anna);
  show('olifant', [1, 2, 3, 4, 5]);
  x = 10;
  y += 200;
  show('nijlpaard', [1, 2, 3, 4, 5, 6]);
  x = 10;
  y += 210;
  show('kangoeroe', [1, 2, 3, 4, 5, 6]);
  x = 10;
  y += 180;
  show('zebra', [1, 3, 5, 6, 7, 8, 9, 10]);
  x = 10;
  y += row;
  show('giraf', [1, 2, 4, 6, 8, 12, 14, 17, 18]);
  x = 10;
  y += row + 10;
  show('stelten', [1, 2, 3, 4, 5, 6, 7, 8]);
} else {
put(FIGS.anna);
for (let i = 0; i < F.FAIRY.frames / 2; i++) put(F.FAIRY, i);
put(F.FAIRY, F.fairyPose('up', true));
for (let i = 0; i < F.STRIP.frames; i++) put(F.STRIP, i);
put(F.TUBE);
put(F.ROLL);
for (const f of [0, 1, 3]) for (const c of [F.sisterCover('anna'), F.sisterCover('fenna'), F.unicornCover()]) put(c, f);
put(F.PARCEL);
for (const f of [0, 1, 2]) put(F.sisterParcel('fenna', {}, SAMPLE), f);
for (const f of [0, 1, 2]) put(F.unicornParcel(SAMPLE), f);
put(F.sisterParcel('anna', {}, SAMPLE), 1);
}
window.ready = true;
