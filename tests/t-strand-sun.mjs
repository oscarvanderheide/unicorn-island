// The lady asleep on the beach (beach2.js sunbather): real taps, three loads of sand, her toes tickled, out she comes.
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  const S = () => t.ev(`__p.toy('zonnebader')`);
  const tap = async () => { const s = await S(); await t.click(...(await t.ev(`__p.point(${s.at[0]}, 0.2, ${s.at[1]})`))); };
  const idle = async () => { for (let i = 0; i < 40 && (await S()).mode; i++) await t.sleep(150); };
  const [x, z] = await t.ev(`__p.places('strand').sunbather`);
  // (from the side: placeAt puts the unicorn just behind her)
  await t.ev(`__p.watch('excuse', 3)`); await t.ev(`__p.placeAt(${x - 2}, ${z})`); await t.sleep(3000);
  const f = await film(t, { every: 0.33, n: 48, cols: 6, crop: [245, 90, 220, 120], scale: 1.6, info: `(s => (s.mode || '-') + ' ' + s.stage + ' ' + (s.pose || ''))(__p.toy('zonnebader'))` });
  for (let i = 0; i < 4; i++) {
    await tap();
    for (let k = 0; k < 40 && !(await S()).mode; k++) await t.sleep(50);
    // (the second tap comes while the first load is still in her hands)
    if (!i) { await t.sleep(250); continue; }
    await idle(); await t.sleep(700); console.log('tap', i + 1, JSON.stringify(await S()));
    if (i === 2) await t.shot('tmp-shots/sun-3.png');
  }
  await f.save('tmp-shots/sun.jpg');
  // and away in the middle of a scoop: she just goes
  await tap(); await t.sleep(300); await t.ev(`__p.walkTo(${x + 2}, ${z + 0.6})`); await t.sleep(3500);
  console.log('left', JSON.stringify(await S()), 'unicorn from her', (await t.ev(`__p.figs ? Math.hypot(__p.figs().uni.x - __p.figs().girl.x, 0) : JSON.stringify(__p.info())`)));
}
