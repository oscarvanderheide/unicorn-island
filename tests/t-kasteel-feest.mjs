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
  const st = `(q => q.who + ' ' + q.mode + ' ' + (q.gum || ''))(__p.toy('zaal').party)`;
  if (ONLY.includes('stats')) { await at(0, 1.2); console.log('stats', JSON.stringify(await t.ev('__p.stats()'))); }
  for (const [n, x, z, c] of [['muzikant', -0.3, 1.6, 20], ['alpaca', -2.0, 1.2, 40], ['eend', -1.2, 1.7, 14], ['suikerspin', 2.2, 0.9, 14], ['pauw', 1.6, 2.6, 14], ['draakje', -0.2, 1.7, 12], ['gitarist', -3.2, 0.9, 12], ['harpist', 1.6, 0.6, 12], ['fluitist', -3.0, 0.9, 12], ['trompetter', 2.4, 0.9, 12], ['kind', -0.6, 1.3, 30]])
    await part(n, async () => { await at(x, z); const f = await film(t, { every: 0.3, n: c, cols: 6, crop: [60, 0, 620, 313], scale: 0.62, info: st }); await t.ev(`__p.tap('feest-${n}')`);
      if (n === 'alpaca') for (let i = 0; i < 2; i++) { await t.sleep(1700); await t.ev(`__p.tap('feest-alpaca')`); }
      await t.sleep(n === 'kind' ? 4200 : 1300); await t.shot(`tmp-shots/g-${n}.png`); await f.save(`tmp-shots/g-${n}.jpg`); console.log(JSON.stringify((await t.ev(`__p.toy('zaal')`)).party)); });
  await part('break', async () => {
    const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m), Z = () => t.ev(`__p.toy('zaal')`), P = async () => (await Z()).party, tap = n => t.ev(`__p.tap('${n}')`);
    const pos = n => t.ev(`(f => [+(f.x - ${O[0]}).toFixed(2), +(f.z - ${O[1]}).toFixed(2), f.frame, +(f.lift || 0).toFixed(2), +(f.lean || 0).toFixed(2)])(__p.dbg.figures.find(f => f.name === 'feest-${n}'))`);
    await at(-0.8, 1.4);
    await tap('feest-eend'); await t.sleep(900); for (const n of ['hond', 'pauw', 'eend', 'bakker']) await tap('feest-' + n); ok((await P()).who === 'eend', 'taps on others while the duck is at it: she goes on'); await t.sleep(3500); ok(!(await P()).who, 'and it is over');
    await tap('feest-bakker'); await t.sleep(300); ok(!(await P()).who, 'the baker says hello');
    await tap('feest-alpaca'); await t.sleep(1700); await tap('feest-alpaca'); await t.sleep(1500); await tap('feest-alpaca'); await t.sleep(3000); let a = await pos('alpaca'); ok(a[3] > .3, 'the alpaca is up in the air ' + a);
    await tap('muziekdoos'); await t.sleep(1200); a = await pos('alpaca'); ok((await Z()).dancing && a[3] === 0 && !(await P()).who, 'the music box then: everybody dances, the alpaca on its feet ' + a);
    await tap('feest-pauw'); await t.sleep(400); ok(!(await P()).who, 'in the dance no jokes'); await t.shot('tmp-shots/g-dance.png');
    for (let i = 0; i < 60 && (await Z()).dancing && !(await Z()).frozen; i++) await t.sleep(1000);
    console.log(JSON.stringify(await Z()).slice(0, 420)); await t.shot('tmp-shots/g-after.png');
  });
  await part('leave', async () => {
    const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m), P = async () => (await t.ev(`__p.toy('zaal')`)).party;
    await t.ev(`__p.story('The feast: the music box for the dance')`); await t.sleep(4500); await at(-0.8, 1.4);
    await t.ev(`__p.tap('feest-kind')`); await t.sleep(700); const g = await t.ev(`(i => i.girl)(__p.info())`);
    const doors = await t.ev(`__p.places('kasteelzaal')`); console.log('doors', JSON.stringify(doors));
    // (she goes off while he is on his way to her: nobody dances with the air)
    await t.ev(`__p.watch('excuse', 2)`); await t.ev(`__p.placeAt(${O[0] + 1.0}, ${O[1] + 2.4})`); await t.sleep(9500); console.log(JSON.stringify(await P())); const b = await t.ev(`(f => [f.x - ${O[0]}, f.z - ${O[1]}])(__p.dbg.figures.find(f => f.name === 'feest-kind'))`); ok(Math.hypot(b[0] + 2.55, b[1] - .75) < .1 && !(await P()).who, 'she left him standing: he is back at his spot ' + b);
    await t.ev(`__p.tap('feest-draakje')`); await t.sleep(700); await t.ev(`__p.watch('excuse', 4)`); await t.ev(`__p.story('The castle island: over the bridge')`); await t.sleep(4500); ok(!(await P()).who, 'gone from the hall in the middle of a joke: it is over');
  });
  // the king's people at their acts and the guests at their jokes, both ways round
  await part('acts', async () => {
    const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m), Z = () => t.ev(`__p.toy('zaal')`), tap = n => t.ev(`__p.tap('${n}')`), seat = n => t.ev(`(f => [+(f.x - ${O[0]}).toFixed(2), +(f.z - ${O[1]}).toFixed(2)])(__p.dbg.figures.find(f => f.name === '${n}'))`);
    await at(-0.3, 1.5);
    const s0 = {}; for (const n of ['nar', 'ridder', 'jonkvrouw', 'feest-kind', 'feest-hond']) s0[n] = await seat(n); console.log(JSON.stringify(s0));
    for (const [a, b] of [['nar', 'feest-kind'], ['feest-kind', 'nar'], ['ridder', 'feest-hond'], ['jonkvrouw', 'feest-kind'], ['koning', 'feest-alpaca']]) {
      await tap(a); await t.sleep(600); await tap(b);
      const r = await film(t, { every: 0.5, n: 14, cols: 7, info: `(z => (z.party.who || '-') + ' ' + z.folk.map(f => f[2] || '-'))(__p.toy('zaal'))` }); await r.save(`tmp-shots/a-${a.replace('feest-', '')}-${b.replace('feest-', '')}.jpg`);
      await t.sleep(5000); const z = await Z(); ok(!z.party.who && z.folk.every(f => !f[2]), a + ' and ' + b + ': both over ' + JSON.stringify(z.folk));
    }
    for (const n in s0) { const q = await seat(n); ok(Math.hypot(q[0] - s0[n][0], q[1] - s0[n][1]) < .15, n + ' is at its place ' + q); }
  });
}
