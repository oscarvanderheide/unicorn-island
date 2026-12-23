// The turtle and its captain (critters2.js): PART=first|again|held
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=strand`);
  await t.ev(`__p.watch('excuse', 3)`); await t.ev(`__p.placeAt(${63.65 - 8.6}, ${33.53 + 5.6})`); await t.sleep(3000);
  const T = () => t.ev(`({ t: __p.toy('schildpad'), k: __p.toy('schildkrab') })`), info = `(__p.toy('schildpad').mode || '-') + ' ' + __p.toy('schildkrab').mode + ' ' + __p.toy('schildkrab').frame`;
  const until = async (e, secs = 25) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const tap = async () => { const s = (await T()).t; await t.click(...(await t.ev(`__p.point(${s.at[0]}, -0.15, ${s.at[1]})`))); };
  for (const part of (process.env.PART || 'first,again').split(',')) {
    const f = await film(t, { every: 0.35, n: 25, cols: 5, crop: [90, 0, 600, 313], info });
    if (part !== 'first') { const s = (await T()).t; await t.ev(`__p.placeAt(${s.at[0] - 1.2}, ${s.at[1] + 0.3})`); await t.sleep(2500); }
    await tap(); await f.save(`tmp-shots/turtle-${part}.jpg`); console.log(part, JSON.stringify(await T()));
    await until(`!__p.toy('schildpad').mode`); console.log('there', JSON.stringify(await T()));
  }
}
