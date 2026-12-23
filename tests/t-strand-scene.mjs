// Somebody on the jetty tapped TAPS times, each scene filmed: WHO=krabber AT="-8.6 -12.25" (where she stands, the set's measure)
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand${process.env.Q || ''}`);
  const [x, z] = (process.env.AT || '-8.6 -12.25').split(' ').map(Number), who = process.env.WHO || 'krabber';
  await t.ev(`__p.watch('excuse', 2)`);
  await t.ev(`__p.placeAt(${x + 63.65}, ${z + 33.53})`);
  await t.sleep(3000);
  const crop = (process.env.CROP || '150,60,400,253').split(',').map(Number);
  for (let k = 0; k < +(process.env.TAPS || 4); k++) {
    const f = await film(t, { every: +(process.env.EVERY || 0.45), n: +(process.env.PER || 16), cols: 4, crop, scale: 1, info: `__p.toy('${who}').mode` });
    await t.ev(`__p.tap('${who}')`);
    await f.save(`tmp-shots/scene-${who}-${k}.jpg`);
    for (let i = 0; i < 60 && (await t.ev(`__p.toy('${who}').mode`)) && !process.env.QUICK; i++) await t.sleep(300);
    console.log(k, JSON.stringify(await t.ev(`__p.toy('${who}')`)));
  }
}
