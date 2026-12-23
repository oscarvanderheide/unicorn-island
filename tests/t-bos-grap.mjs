// The forest animals' jokes as contact sheets of the whole phone picture (tmp-shots/bos-<who>-<tap>.jpg).
// WHO=hert,zwijn,eekhoorn,eekhoorn3 TAPS=4 EVERY=.35 N=12. She is put beside the animal, and each beat is one tap.
import { film } from './film.mjs';
const AT = { hert: [-2, 0.5], zwijn: [1.9, 0.9], eekhoorn: [0.6, 1.9], eekhoorn3: [-1.9, 1.1], eekhoorn2: [1.4, 0.8], bosvos: [2.2, 1.9] };
const TOY = { hert: 'herten', zwijn: 'schurker', eekhoorn: 'graver', eekhoorn3: 'wangen', eekhoorn2: 'eekhoorn2', bosvos: 'bosvos' };
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test&set=bos`);
  await t.sleep(4000);
  for (const who of (process.env.WHO || 'hert,zwijn,eekhoorn,eekhoorn3').split(',')) {
    const p = JSON.parse(await t.ev(`JSON.stringify(__p.posOf('${who}'))`)),
      [dx, dz] = AT[who];
    await t.ev(`__p.watch('excuse', 4); __p.placeAt(${p[0] + dx}, ${p[1] + dz})`);
    await t.sleep(5000);
    for (let i = 1; i <= +(process.env.TAPS || 4); i++) {
      const reel = await film(t, {
        every: +(process.env.EVERY || 0.35), n: +(process.env.N || 12), cols: 3, scale: 1, crop: [0, 0, 750, 313],
        info: `JSON.stringify([__p.toy('${TOY[who]}').phase, __p.toy('${TOY[who]}').n])`
      });
      await t.ev(`__p.tap('${who}')`);
      await reel.save(`tmp-shots/bos-${who}-${i}.jpg`);
    }
  }
}
