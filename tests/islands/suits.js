// The animal suits of the clothes shop on one sheet (tests/t-suits.mjs). `?suit=onesiedraak`: that one, close up, at the size she has in
// the game, in what she does all day and with other things on. Without it: all of them side by side. `?kids=<module>`: another
// version of kids.js, to hold two next to each other.
import { cutout, paperCanvas } from '../../game/cut.js';
import { FIGS } from '../../game/figures.js';
const ask = new URLSearchParams(location.search),
  { drawKid, drawWearIcon } = await import('../../game/' + (ask.get('kids') || 'kids.js')),
  suit = ask.get('suit'),
  grain = paperCanvas(512, 7),
  c = document.body.appendChild(document.createElement('canvas')),
  g = c.getContext('2d'),
  VIEWS = ['front', 'side', 'back'];
c.width = 1500;
c.height = 1000;
/** `k`: how many dots to a step */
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
const icon = (id, x, y, s) =>
  g.drawImage(
    cutout(120, 120, q => drawWearIcon(q, id), grain, 2),
    x,
    y,
    s,
    s
  );
if (!suit)
  ['onesie', 'onesiepoes', 'onesiekonijn', 'onesiedraak'].forEach((dress, i) => {
    VIEWS.forEach((view, j) => {
      put('anna', i * 375 + j * 118 + 4, 230, 130, { view, wear: { dress } });
      put('fenna', i * 375 + j * 118 + 4, 480, 130, { view, wear: { dress } });
      put('anna', i * 375 + j * 60 + 4, 570, 60, { view, wear: { dress } });
      put('fenna', i * 375 + j * 60 + 184, 570, 60, { view, wear: { dress } });
    });
    icon(dress, i * 375 + 60, 600, 240);
    icon(dress, i * 375 + 300, 760, 70);
  });
else {
  const wear = { dress: suit };
  ['anna', 'fenna'].forEach((who, i) => {
    const x = i * 750;
    VIEWS.forEach((view, j) => {
      put(who, x + j * 215 + 4, 320, 225, { view, wear });
      put(who, x + j * 48 + 4, 425, 60, { view, wear });
    });
    [
      { view: 'side', pose: 'walk', f: 1 },
      { view: 'side', pose: 'walk', f: 4 },
      { view: 'side', pose: 'walk', f: 8 },
      { view: 'front', pose: 'walk', f: 4 },
      { view: 'back', pose: 'walk', f: 4 }
    ].forEach((how, j) => put(who, x + 150 + j * 78, 425, 80, { ...how, wear }));
    [
      { pose: 'sit' },
      { pose: 'ride' },
      { pose: 'hold' },
      { pose: 'up' },
      { view: 'front', pose: 'up' },
      { view: 'front', pose: 'sit' }
    ].forEach((how, j) => put(who, x + j * 122, 605, 128, { ...how, wear }));
    [
      ['side', { back: 'vleugels' }],
      ['front', { back: 'vleugels' }],
      ['back', { back: 'vleugels' }],
      ['back', { back: 'cape' }],
      ['side', { head: 'kroon', neck: 'sjaal' }],
      ['front', { head: 'hoed', neck: 'ketting', hand: 'beer' }]
    ].forEach(([view, more], j) => put(who, x + j * 122, 795, 128, { view, wear: { ...wear, ...more } }));
    [
      { pose: 'rol2' },
      { pose: 'rol3' },
      { pose: 'swim', f: 2 },
      { view: 'front', mood: 'sad' },
      { view: 'front', look: { skin: 'donker', hair: 'zwart', style: 'krul', bril: true } },
      { look: { skin: 'bruin', hair: 'rood', style: 'krul', body: 'jongen' } }
    ].forEach((how, j) => put(who, x + j * 122, 985, 128, { ...how, wear }));
  });
  icon(suit, 652, 335, 90);
}
window.ready = true;
