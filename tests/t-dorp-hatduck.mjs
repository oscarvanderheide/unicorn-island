// The pond's first duck: what it comes up with. HAT=lelie|blad|papierboot|dobber (the ones before it are tapped away unseen)
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, hat = process.env.HAT || 'lelie', N = ['lelie', 'blad', 'papierboot', 'dobber'].indexOf(hat);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=dorp`);
  await t.ev(`__p.placeAt(-19.9, 6.6)`); await t.sleep(3000);
  const D = () => t.ev(`__p.toy('eend1')`), info = `(s => s.mode + ' ' + (s.hat || '-') + ' ' + __p.toy('visser').frame)(__p.toy('eend1'))`;
  const until = async (e, secs = 14) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  for (let i = 0; i < N; i++) { await t.ev(`__p.tap('eend1')`); await until(`__p.toy('eend1').mode === 'show'`); await until(`__p.toy('eend1').mode === 'float'`); await t.sleep(300); }
  const s = await D(), p = await t.ev(`__p.point(${s.at[0]}, 0.3, ${s.at[1]})`);
  const a = await film(t, { every: 0.3, n: 24, cols: 6, crop: [190, 30, 330, 170], info });
  if (process.env.WEARS) await t.ev(`(__p.gear({ worn: { eend1: '${process.env.WEARS}' } }))`);
  await t.click(...p); await a.save(`tmp-shots/hat-${hat}.jpg`);
  console.log('tapped at', JSON.stringify(p), 'done', await until(`__p.toy('eend1').mode === 'float'`), JSON.stringify(await D()), JSON.stringify(await t.ev(`__p.toy('visser')`)));
}
