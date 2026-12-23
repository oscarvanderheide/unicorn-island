// The sunbather (beach2.js): PART=book|shade
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  const part = process.env.PART || 'book', X = 63.65, Z = 33.53, S = () => t.ev(`__p.toy('zonnebader')`);
  const info = `(s => (s.mode || '-') + ' ' + s.frame + ' ' + s.at[0].toFixed(2))(__p.toy('zonnebader'))`;
  await t.ev(`__p.watch('excuse', 3)`); await t.ev(`__p.placeAt(${X + 10.4}, ${Z + 1.9})`); await t.sleep(3000);
  const f = await film(t, { every: 0.35, n: 28, cols: 4, crop: [120, 0, 560, 313], info });
  if (part === 'book') { const s = await S(); await t.click(...(await t.ev(`__p.point(${s.at[0]}, 0, ${s.at[1]})`))); }
  else await t.ev(`__p.walkTo(${X + 11.8}, ${Z + 1.95})`);
  await f.save(`tmp-shots/sun-${part}.jpg`); console.log(part, JSON.stringify(await S()));
  if (part === 'shade') {
    // follow her once more, then go away: she shuffles home
    const s = await S(); await t.ev(`__p.walkTo ? __p.walkTo(${s.at[0]} - 0.5, ${Z + 2.25}) : 0`); await t.sleep(6000); console.log('again', JSON.stringify(await S()));
    await t.ev(`__p.watch('excuse', 3)`); await t.ev(`__p.placeAt(${X + 5}, ${Z + 3})`); await t.sleep(9000); console.log('alone', JSON.stringify(await S()));
  }
}
