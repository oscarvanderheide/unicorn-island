// The walrus on the submarine's jetty: he drums, the fish come up (tmp-shots/drum-<n>.jpg)
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test&set=duikboot`); await t.sleep(4000);
  const p = JSON.parse(await t.ev(`JSON.stringify(__p.places('duikboot').jetty)`));
  await t.ev(`__p.watch('excuse', 4); __p.placeAt(${p[0]}, ${p[1]})`); await t.sleep(4000);
  for (let i = 1; i <= 3; i++) {
    const reel = await film(t, { every: 0.22, n: 15, cols: 3, crop: [0, 0, 750, 313] });
    if (process.env.REAL) await t.click(...(await t.ev(`__p.screenOf('walrus')`))); else await t.ev(`__p.tap('walrus')`);
    await reel.save(`tmp-shots/drum-${i}.jpg`); await t.sleep(2500);
  }
}
