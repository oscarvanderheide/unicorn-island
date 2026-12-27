// The hug of the two sisters (fair-fairy.js) as the two cards stand there: a row for each distance, and one for who is on the left.
//   ?beside=0.57,0.4 (steps between them)   ?arm=1.0 (how long the arm of 'om1' is, in her own arm's length; 'om2' a little more)   ?bend=.11,.16
import { cutout, paperCanvas } from '../../game/cut.js';
import { drawKid, ARMS } from '../../game/kids.js';
import { FIGS } from '../../game/figures.js';
const Q = new URLSearchParams(location.search),
  list = (k, d) => (Q.get(k) || d).split(',').map(Number),
  beside = list('beside', '0.57'),
  px = 200 * 1.25; // (dots to a step)
if (Q.get('arm')) {
  const a = +Q.get('arm');
  [ARMS.om1[1], ARMS.om2[1]] = [a, a + 0.04];
}
if (Q.get('bend')) [ARMS.om1[0], ARMS.om2[0]] = list('bend', '');
const grain = paperCanvas(512, 7),
  c = document.createElement('canvas');
c.width = 1500;
c.height = 390 * beside.length;
document.body.append(c);
const g = c.getContext('2d');
const card = (kid, pose, x, y, face) => {
  const F = FIGS[kid],
    k = (F.size / F.h) * px;
  const w = cutout(F.w, F.h, q => drawKid(q, kid, { view: 'side', pose }), grain, 2);
  g.save();
  g.translate(x, y);
  g.scale(face, 1);
  g.drawImage(w, (-F.w * k) / 2, -F.h * k, F.w * k, F.h * k);
  g.restore();
};
beside.forEach((d, j) => {
  let i = 0;
  for (const right of ['anna', 'fenna'])
    for (const pose of ['om1', 'om2']) {
      const x = 190 + i++ * 372,
        y = 385 + j * 390,
        left = right === 'anna' ? 'fenna' : 'anna',
        pair = [[left, x - (d * px) / 2, 1], [right, x + (d * px) / 2, -1]];
      // (the smaller one in front)
      for (const [kid, at, face] of pair.sort((a, b) => (a[0] === 'fenna' ? -1 : 1))) card(kid, pose, at, y, face);
    }
  g.fillStyle = '#333';
  g.font = '16px sans-serif';
  g.fillText(d, 6, 20 + j * 390);
});
window.ready = true;
