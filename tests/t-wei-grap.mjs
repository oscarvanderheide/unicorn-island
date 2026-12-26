// What the meadow's animals and its farmer do when tapped (farm-jokes.js), as strips of pictures.
//   ONLY=koe,kalf,big,big2,erfkip,erfkip2,geit,erfpauw,mais-konijn,boer,tuinman  TAPS=2  SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-wei-grap.mjs
//   KID=fenna  NOUNI=1 (before the egg has hatched)  EVE=1
import { film } from './film.mjs';
const O = [44.15, 1.53];
// who: [seconds a tap lasts, where she stands from it, how many taps, the crop]
const WHO = {
  koe: [3.6, [1.8, 0.7], 1],
  kalf: [2.2, [1.2, 0.7], 3],
  big: [6, [-1.2, 1.0], 2],
  big2: [6, [0.4, 1.3], 2],
  erfkip: [8, [1.0, 1.1], 2],
  erfkip2: [9, [-1.0, 1.1], 1],
  geit: [3.2, [1.3, 0.0], 4],
  erfpauw: [4, [1.4, 0.8], 2],
  'mais-konijn': [4.4, [0.9, 0.7], 2],
  boer: [5.5, [1.4, 1.4], 4],
  tuinman: [2.4, [1.5, 1.2], 4]
};
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const url = `http://127.0.0.1:${process.env.SERVE}/game/`;
  if (process.env.NOUNI || process.env.KID) {
    // a saved game, standing in the meadow: before the egg has hatched, or as the other sister
    const stage = process.env.NOUNI ? 'zoek' : 'baby';
    const save = {
      v: 1,
      who: process.env.KID || 'anna',
      stage,
      gear: { oars: true, island: true },
      seen: ['ei', 'eiland', 'buiten'],
      where: [50.6, 0.6],
      isle: ['wei', ...O]
    };
    await t.go(url + '?test');
    await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify(${JSON.stringify(save)}))`);
    await t.go(url + '?test&load=' + Buffer.from(JSON.stringify(save)).toString('base64url'));
  } else await t.go(url + `?test&set=wei${process.env.Q || ''}`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(900);
  if (process.env.EVE) await t.ev(`document.getElementById('sky').click()`);
  for (const w of (process.env.ONLY || 'koe').split(',')) {
    const [secs, d, taps] = WHO[w],
      pos = JSON.parse(await t.ev(`JSON.stringify(__p.posOf('${w}'))`));
    await t.ev(`__p.watch('excuse', 2); __p.placeAt(${pos[0] + d[0]}, ${pos[1] + d[1]})`);
    await t.sleep(2200);
    const near = async () => {
      const [x, y] = JSON.parse(await t.ev(`JSON.stringify(__p.screenOf('${w}'))`)),
        W = +(process.env.W || (w === 'geit' ? 420 : w === 'boer' || w === 'erfkip' ? 340 : 240)),
        H = Math.round(W * 0.64);
      return [
        Math.max(0, Math.min(750 - W, Math.round(x - W / 2 + (w === 'boer' ? 50 : w === 'erfkip' ? -30 : 0)))),
        Math.max(0, Math.min(313 - H, Math.round(y - H * (w === 'geit' ? 0.8 : 0.6)))),
        W,
        H
      ];
    };
    if (process.env.NOUNI)
      console.log('without a unicorn', await t.ev('JSON.stringify(__p.info())').then(q => q.slice(0, 300)));
    if (w === 'tuinman') await t.shot('tmp-shots/g-tuinman-0.png');
    for (let k = 1; k <= +(process.env.TAPS || taps); k++) {
      const n = 16,
        every = (w === 'boer' && k === 4 ? 9.6 : w === 'tuinman' && k === 4 ? 8 : secs) / n;
      const reel = await film(t, { every, n, cols: 4, crop: await near(), scale: 1.6 });
      await t.ev(`__p.tap('${w}')`);
      await reel.save(`tmp-shots/g-${w}-${k}.jpg`);
      if (w === 'boer') await t.sleep(300);
      console.log(
        w,
        k,
        await t
          .ev(
            `JSON.stringify(__p.toy(${w === 'boer' ? "'raap'" : w === 'mais-konijn' ? "'maiskonijn'" : w === 'erfpauw' ? "'erfpauw'" : "'grap'"}))`
          )
          .catch(() => '')
      );
    }
  }
}
