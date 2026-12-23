// The castle island's characters, each doing its own thing, filmed at 750 x 313 (docs/characters-plan.md, section 4).
// ONLY=places,...   SERVE=8854 PORT=9454 node cdp.mjs tests/t-kasteel-look.mjs
import { film } from './film.mjs';
const ONLY = (process.env.ONLY || '').split(',').filter(Boolean);
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8854}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  await t.ev(`__p.story('${process.env.STORY || 'The castle island: over the bridge'}')`); await t.sleep(3500);
  const at = async (x, z, s = 2500) => { await t.ev(`__p.watch('excuse', 2)`); await t.ev(`__p.placeAt(${O[0] + x}, ${O[1] + z})`); await t.sleep(s); };
  const O = await t.ev(`((f) => [f.x - 13.2, f.z + 12.4])(__p.dbg.figures.find(f => f.name === 'tuinier'))`);
  console.log('origin', O, JSON.stringify(await t.ev(`__p.places('kasteel')`)));
  const tap = n => t.ev(`__p.tap('${n}')`), toy = n => t.ev(`__p.toy('${n}')`), say = async n => console.log(JSON.stringify(await toy(n)));
  const until = async (js, s = 12) => { for (let i = 0; i < s * 5; i++) { if (await t.ev(js)) return true; await t.sleep(200); } console.log('NOT', js); };
  const reel = (every, n, info = "''") => film(t, { every, n, cols: 6, crop: [100, 0, 550, 313], scale: 0.7, info });
  const part = async (name, fn) => { if (!ONLY.length || ONLY.includes(name)) { await fn(); console.log(name, 'done'); } };
  await part('places', async () => {
    if (!ONLY.includes('places')) return;
    for (const [n, x, z] of [['mill', -13.4, 8.7], ['falls', -12.35, 8.3], ['keeper', 12.2, -11.6], ['court', 2, -13], ['moatw', -2, -18.4], ['moate', 7, -18.4], ['door', 2, -25.6], ['lake', 3, 11.4]]) { await at(x, z); await t.shot(`tmp-shots/k-${n}.png`); }
  });
  const K = "(q => q.mode + ' ' + q.shape)(__p.toy('rozen'))";
  await part('keeper', async () => { await at(11.4, -13.1); const f = await reel(0.5, 48, K);
    for (let i = 0; i < 5; i++) { await tap(i % 2 ? 'rozenstruik' : 'tuinier'); await t.sleep(1200); await until("!__p.toy('rozen').mode"); await t.shot(`tmp-shots/k-bush${i}.png`); }
    await f.save('tmp-shots/keeper.jpg'); await say('rozen'); });
  const W = i => `(q => q.mode + ' ' + q.x)(__p.toy('orde').swans[${i}])`;
  await part('horn', async () => { await at(-1.4, -17.9); const f = await reel(0.3, 30, W(0)); await tap('grachtzwaan0'); await t.sleep(2300); await t.shot('tmp-shots/k-horn.png'); await f.save('tmp-shots/horn.jpg'); });
  await part('sail', async () => { await at(10.4, -17.9); const f = await reel(0.4, 36, W(1)); await tap('grachtzwaan1'); await t.sleep(3100); await t.shot('tmp-shots/k-sail.png'); await f.save('tmp-shots/sail.jpg'); });
  for (const [i, n] of ['owl', 'chick', 'nut'].entries())
    await part(n, async () => { await at(i === 1 ? 3.6 : 0.6, -24.2); const f = await reel(0.3, 30, `__p.toy('kasteel').jokes[${i}]`); await t.ev(`__p.watch('excuse', 0.1)`); await tap('raam' + i); await t.sleep(i === 1 ? 5000 : i ? 2400 : 3500); await t.shot(`tmp-shots/k-${n}.png`); await f.save(`tmp-shots/${n}.jpg`); });
  await part('mouse', async () => {
    await at(-11.6, 8.0); if (process.env.BRAKE) { const b = (await toy('drakenmolen')).spots?.brake; console.log('brake', b); if (b) { const q = await t.ev(`__p.point(${b.join()})`); await t.click(q[0], q[1]); } await t.sleep(2500); } await t.shot('tmp-shots/k-mill0.png');
const name = 'drakenmolen';
    await tap('watervalletje', 0).catch(() => {}); await t.sleep(1500);
    const f = await reel(0.3, 42, `__p.toy('${name}').muis`); await tap('molenmuis');
    await t.sleep(5000); await t.shot('tmp-shots/k-mouse1.png'); await t.sleep(2300); await t.shot('tmp-shots/k-mouse2.png'); await f.save('tmp-shots/mouse.jpg');
  });
  if (ONLY.includes('cygnet')) {
    // (all three home: a save that says so)
    const s = await t.ev(`(() => { dispatchEvent(new Event('pagehide')); const s = JSON.parse(localStorage['eh-paper-save-test']); s.seen = [...s.seen, 'kk-zwaan-1', 'kk-zwaan-2', 'kk-zwaan-3']; return btoa(unescape(encodeURIComponent(JSON.stringify(s)))).replace(/\\+/g, '-').replace(/\\//g, '_').replace(/=+$/, ''); })()`);
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8854}/game/?test&load=${s}`);
    for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(4000); console.log(await t.ev(`JSON.stringify([__p.toy('zwaanboot').kids, JSON.parse(localStorage['eh-paper-save-test'] || '{}').seen])`)); await at(-0.6, 3.6);
    const C = "__p.toy('zwanenboot').trips.join(' ')".replace('zwanenboot', 'zwaanboot');
    await t.shot('tmp-shots/k-lake0.png');
    const f = await reel(0.5, 48, C);
    for (const i of [2, 0, 1]) { await tap('zwaankuiken' + i); await t.sleep(1500); await until(`!__p.toy('zwaanboot').trips[${i}].match(/[a-z]/)`, 20); await t.shot(`tmp-shots/k-cyg${i}.png`); }
    await f.save('tmp-shots/cygnet.jpg'); console.log('cygnet done');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l) && !/404/.test(l)).slice(0, 4)));
}
