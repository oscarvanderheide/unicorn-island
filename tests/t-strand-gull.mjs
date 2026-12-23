// The jetty gull (steiger.js): PART=sidle|theft|innocent|slurp, filmed
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  await t.ev(`__p.watch('excuse', 2)`); await t.ev(`__p.placeAt(44.9, 21.6)`); await t.sleep(3500);
  const G = () => t.ev(`__p.toy('visvrouw')`), info = `(s => s.gull + ' ' + s.pose + ' ' + s.tail)(__p.toy('visvrouw'))`;
  const until = async (e, secs = 20) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const tapGull = async () => { const s = await G(); const p = await t.ev(`__p.point(${s.at[0]}, ${s.at[1]} + 0.3, ${s.at[2]})`); await t.click(...p); };
  const post = `__p.toy('visvrouw').gull === 'post'`, crop = [40, 0, 520, 313];
  for (const part of (process.env.PART || 'sidle,theft,innocent,slurp').split(',')) {
    const long = part === 'theft', f = await film(t, { every: long ? 0.5 : 0.4, n: long ? 28 : 20, cols: 4, crop, info });
    if (part === 'theft') await t.ev(`__p.tap('visvrouw')`); else await tapGull();
    await f.save(`tmp-shots/gull-${part}.jpg`);
    console.log(part, await until(post), JSON.stringify(await G())); await t.sleep(600);
  }
}
