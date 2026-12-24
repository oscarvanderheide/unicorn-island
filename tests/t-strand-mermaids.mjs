// The three mermaids by the jetty: each tapped three times with a real tap, filmed (ONLY=1,2,3)
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand${process.env.Q || ''}`);
  await t.ev(`__p.watch('excuse', 2)`);
  await t.ev(`__p.placeAt(${-7.7 + 63.65}, ${-11.8 + 33.53})`);
  await t.sleep(3000);
  await t.shot('tmp-shots/maids.png');
  const X = [-10.5, -7.8, -5.1], Z = [-15.3, -15.9, -15.2];
  for (const w of (process.env.ONLY || '1,2,3').split(',')) {
    const n = `zeemeermin${w}`, p = await t.ev(`__p.point(${X[w - 1] + 63.65}, 0.6, ${Z[w - 1] + 33.57})`);
    const crop = [Math.max(0, Math.min(550, Math.round(p[0] - 90))), 0, 200, 190];
    if (process.env.LOOK) continue;
    const f = await film(t, { every: 0.42, n: 40, cols: 8, crop, scale: 1, info: `__p.toy('${n}').mode` });
    for (let k = 0; k < 3; k++) {
      await t.click(...p);
      await t.sleep(400);
      for (let i = 0; i < 40 && (await t.ev(`__p.toy('${n}').mode`)); i++) await t.sleep(200);
      console.log(n, JSON.stringify(await t.ev(`__p.toy('${n}')`)));
    }
    await f.save(`tmp-shots/${n}.jpg`);
  }
}
