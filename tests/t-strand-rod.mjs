// Fishing from the jetty (pierplay.js), N casts one after the other (0 fish, 1 boot, 2 fish, 3 seal, 4 star); FILM=0,3: which
// of them to film as a strip
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand${process.env.Q || ''}`);
  await t.ev(`__p.watch('excuse', 2)`);
  await t.ev(`__p.placeAt(${-14.2 + 63.65}, ${-12.1 + 33.53})`);
  await t.sleep(3000);
  const until = async (e, secs = 20) => {
    for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); }
    return false;
  };
  const which = (process.env.FILM || '0,3').split(',').map(Number);
  for (let n = 0; n < +(process.env.N || 5); n++) {
    const f = which.includes(n) && await film(t, { every: 0.45, n: 24, cols: 4, crop: [90, 0, 560, 313], scale: 0.8, info: `__p.toy('hengel').mode` });
    await t.ev(`__p.tap('hengel')`);
    console.log('bite', await until(`__p.toy('hengel').mode === 'bite'`));
    // (a real tap, on the float)
    const p = await t.ev(`__p.point(${-15.4 + 2.4 + 63.65}, -0.5, ${-13.1 - 2.6 + 33.53})`);
    await t.click(...p);
    await t.sleep(300);
    console.log('got', JSON.stringify(await t.ev(`__p.toy('hengel')`)));
    console.log('back', await until(`!__p.toy('hengel').mode`));
    if (f) await f.save(`tmp-shots/rod-${n}.jpg`);
  }
}
