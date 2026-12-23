// The lookout's squirrel: a real finger on it, tap after tap (chair, bough, zipline's grip, home), as contact sheets of the
// whole phone picture, tmp-shots/huis-<n>.jpg. WANTS=1: the witch wants an acorn while it is out
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test&set=boomhut`); await t.sleep(3500);
  const p = JSON.parse(await t.ev(`JSON.stringify(__p.places('boomhut').start)`));
  await t.ev(`__p.placeAt(${p[0] + 0.5}, ${p[1] - 0.3})`); await t.sleep(2500);
  const st = () => t.ev(`__p.toy('eikels') || __p.toy('eekhoorn-huis')`);
  for (let i = 1; i <= 4; i++) {
    const q = await t.ev(`__p.screenOf('eekhoorn-huis')`), reel = await film(t, { every: 0.18, n: 9, cols: 3, crop: [0, 0, 750, 313] });
    if (process.env.REAL) await t.click(q[0], q[1] + (i === 4 ? 40 : 0)); else await t.ev(`__p.tap('eekhoorn-huis')`);
    await reel.save(`tmp-shots/huis-${i}.jpg`); await t.sleep(800); console.log(JSON.stringify(q), JSON.stringify(await st()));
  }
}
