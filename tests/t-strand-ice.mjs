// The ice cream man (beach2.js): PART=uni (up to five scoops, one falls on the horn, and again: on his nose) | alone (no
// unicorn: his nose) | give (three scoops, given to the unicorn) | eat
import { film } from './film.mjs';
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const part = process.env.PART || 'uni';
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test${part === 'alone' ? '' : '&set=strand'}`);
  if (part === 'alone') { await t.ev(`__p.story('Morning: looking for the egg')`); await t.sleep(2500); }
  await t.ev(`__p.watch('excuse', 3)`); await t.ev(`__p.placeAt(${63.65 - 1.6}, ${33.53 + 1.9})`); await t.sleep(2500);
  const V = () => t.ev(`__p.toy('ijsverkoper')`), info = `(s => (s.more || s.mode || '-') + ' ' + s.scoops + ' ' + (s.horn ? 'horn ' : '') + s.frame)(__p.toy('ijsverkoper'))`;
  const until = async (e, secs = 20) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  const ask = async () => { await t.click(...(await t.ev(`__p.point(${63.65 - 3.7}, 0.9, ${33.53 + 0.75})`))); };
  const idle = `(s => s.held && !s.mode && !s.more && !s.flying)(__p.toy('ijsverkoper'))`;
  await ask(); console.log('bought', await until(idle), JSON.stringify(await V()));
  const f = await film(t, { every: part === 'uni' || part === 'alone' ? 0.5 : 0.35, n: 32, cols: 5, crop: [90, 0, 600, 313], info });
  const want = part === 'uni' || part === 'alone' ? 3 : 1;
  for (let i = 0; i < want; i++) { await ask(); await until(`__p.toy('ijsverkoper').more`, 6); await until(idle); }
  console.log('asked', JSON.stringify(await V()));
  if (part === 'uni') { await ask(); await until(`__p.toy('ijsverkoper').more`, 6); await until(idle); console.log('again', JSON.stringify(await V())); }
  if (process.env.WHO) console.log(await t.ev(`Object.keys(__p.toy ? __p : {}).join(' ')`));
  if (part === 'give') console.log(JSON.stringify(await t.ev(`__p.tap('unicorn')`)));
  if (part === 'eat') await t.ev(`__p.tap('girl')`);
  await t.sleep(1500);
  await f.save(`tmp-shots/ice-${part}.jpg`); console.log(part, JSON.stringify(await V()));
}
