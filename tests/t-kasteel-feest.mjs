// The feast's guests, each with a joke of its own, filmed at 750 x 313 (docs/characters-plan.md, section 4).
// ONLY=look,...   SERVE=8854 PORT=9454 node cdp.mjs tests/t-kasteel-feest.mjs
import { film } from './film.mjs';
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8854}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  await t.ev(`__p.story('The feast: the music box for the dance')`); await t.sleep(4500);
  const O = await t.ev(`((f) => [f.x + 1.35, f.z + 0.2])(__p.dbg.figures.find(f => f.name === 'feest-heks'))`);
  console.log('origin', O, JSON.stringify(await t.ev('__p.info()')).slice(0, 300));
  const at = async (x, z, s = 2500) => { await t.ev(`__p.watch('excuse', 2)`); await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`); await t.sleep(s); };
  const part = async (name, fn) => { if (!ONLY.length || ONLY.includes(name)) { await fn(); console.log(name, 'done'); } };
  await part('look', async () => { for (const [n, x, z] of [['mid', 0, 1.2], ['west', -3.2, 1.2], ['east', 3, 0.7]]) { await at(x, z); await t.shot(`tmp-shots/f-${n}.png`); } });
}
