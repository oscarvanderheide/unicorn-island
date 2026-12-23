// The candy island's characters, each doing its own thing, filmed at 750 x 313 (docs/characters-plan.md, section 2).
// ONLY=hair,gum,...   SERVE=8875 PORT=9475 node cdp.mjs tests/t-snoep-look.mjs
import { film } from './film.mjs';
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.sleep(3000);
  const P = await t.ev(`__p.places('regenboog')`), O = [P.alpacas[0] - 10.7, P.alpacas[1] - 3.8]; if (ONLY.includes('where')) console.log(JSON.stringify(P));
  const at = async (x, z, s = 2500) => { await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`); await t.sleep(s); };
  const tap = n => t.ev(`__p.tap('${n}')`);
  const toy = n => t.ev(`__p.toy('${n}')`);
  const part = async (name, fn) => { if (!ONLY.length || ONLY.includes(name)) { await fn(); console.log(name, 'done'); } };
  await part('hair', async () => {
    await at(10.7, 5.0);
    const f = await film(t, { every: 0.5, n: 24, cols: 6, crop: [170, 0, 410, 313], scale: 0.8 });
    for (let i = 0; i < 3; i++) { await tap('alpaca'); await t.sleep(2300); }
    await f.save('tmp-shots/hair.jpg');
    await t.sleep(5000); console.log(JSON.stringify(await toy('alpaca')));
  });
  await part('gum', async () => {
    await at(10.7, 5.0);
    const f = await film(t, { every: 0.5, n: 30, cols: 6, crop: [170, 0, 410, 313], scale: 0.8 });
    await tap('alpaca2'); await t.sleep(2300); await tap('alpaca2'); await t.sleep(1800); await tap('alpaca2'); await t.sleep(3000);
    await t.shot('tmp-shots/gum-full.png');
    await f.save('tmp-shots/gum.jpg'); console.log(JSON.stringify(await toy('alpaca2')));
  });
}
