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
    const f = await film(t, { every: 0.5, n: 24, cols: 6, crop: [100, 0, 550, 313], scale: 0.7 });
    for (let i = 0; i < 3; i++) { await tap('alpaca'); await t.sleep(1500); await t.shot('tmp-shots/hair-full' + i + '.png'); await t.sleep(800); }
    await f.save('tmp-shots/hair.jpg');
    await t.sleep(5000); console.log(JSON.stringify(await toy('alpaca')));
  });
  await part('flat', async () => {
    const [x, z] = (await toy('spekschaap1')).at; await at(x - O[0] + 1.2, z - O[1] + 0.9);
    const f = await film(t, { every: 0.25, n: 24, cols: 6, crop: [100, 0, 550, 313], scale: 0.7, info: "__p.toy('spekschaap1').frame" });
    await tap('spekschaap1'); await t.sleep(700); await tap('spekschaap1'); await t.sleep(900); await t.shot('tmp-shots/flat-full.png');
    await f.save('tmp-shots/flat.jpg'); await t.sleep(1500); console.log(JSON.stringify(await toy('spekschaap1')));
  });
  await part('stick', async () => {
    const [x, z] = (await toy('spekschaap2')).at; await at(x - O[0] + 1.2, z - O[1] + 0.9, 2000);
    const f = await film(t, { every: 0.5, n: 24, cols: 6, crop: [100, 0, 550, 313], scale: 0.7, info: "__p.toy('spekschaap2').mode" });
    await tap('spekschaap2'); await t.sleep(5000); await t.shot('tmp-shots/stick-full.png');
    await f.save('tmp-shots/stick.jpg'); console.log(JSON.stringify([await toy('spekschaap1'), await toy('spekschaap2')]));
  });
  await part('foot', async () => {
    await t.ev(`__p.watch('excuse', 3)`);
    const f1 = await t.ev(`(() => { const f = __p.dbg.figures.find(f => f.name === 'spekschaap1'); f.x += 14; return 1; })()`);
    const [x, z] = (await toy('spekschaap2')).at; await at(x - O[0] + 1.2, z - O[1] + 0.9, 1500);
    const f = await film(t, { every: 0.25, n: 18, cols: 6, crop: [100, 0, 550, 313], scale: 0.7, info: "__p.toy('spekschaap2').mode" });
    await tap('spekschaap2'); await f.save('tmp-shots/foot.jpg');
  });
  const simple = (name, who, x, z, n, every, taps, shotAt, info = '') => part(name, async () => {
    await at(x, z, 2600);
    const f = await film(t, { every, n, cols: 6, crop: [100, 0, 550, 313], scale: 0.7, info: `JSON.stringify(__p.toy('${who[0]}').${info || 'frame'})` });
    let gone = 0;
    for (const [when, i] of [...taps, [shotAt, -1]].sort((a, b) => a[0] - b[0])) {
      await t.sleep((when - gone) * 1000); gone = when;
      if (i < 0) await t.shot(`tmp-shots/${name}-full.png`); else { const n = await t.ev(`__p.dbg?.figures?.filter(f => f.name === '${who[i]}').length`); if (!n) console.log('no figure', who[i]); await tap(who[i]); }
    }
    await f.save(`tmp-shots/${name}.jpg`);
    console.log(JSON.stringify(await toy(who[0])));
  });
  await simple('legs', ['flamingo'], 15.9, 20.9, 24, 0.25, [[0.1, 0]], 2.6);
  await simple('neck', ['flamingo2'], 15.7, 20.9, 24, 0.33, [[0.1, 0]], 1.6);
  await simple('door', ['lollyslak'], -20.6, 23.4, 30, 0.4, [[0.1, 0], [4, 0]], 3.2, 'home');
  await simple('trail', ['baaislak'], -10.0, 34.6, 30, 0.5, [[0.1, 0]], 11, 'draws');
  await simple('knot', ['kinderen', 'kind', 'kind2'], -16.9, 4.1, 30, 0.33, [[0.3, 1]], 4.2, 'knot');
  await simple('gums', ['kinderen', 'kind2'], -16.9, 4.1, 24, 0.25, [[0.3, 1]], 1.3, 'spat');
  await part('snor', async () => {
    await at(14.4, 0.6); await tap('suikerspin');
    for (let i = 0; i < 40 && !(await toy('suikerspin')).held; i++) await t.sleep(300);
    await t.sleep(1500);
    const f = await film(t, { every: 0.3, n: 18, cols: 6, crop: [100, 0, 550, 313], scale: 0.7, info: "__p.toy('suikerspin').frame" });
    await tap('suikerspin'); await t.sleep(2600); await t.shot('tmp-shots/snor-full.png');
    await f.save('tmp-shots/snor.jpg'); console.log(JSON.stringify(await toy('suikerspin')));
  });
  await part('gum', async () => {
    await at(10.7, 5.0);
    const f = await film(t, { every: 0.5, n: 30, cols: 6, crop: [100, 0, 550, 313], scale: 0.7 });
    await tap('alpaca2'); await t.sleep(2300); await tap('alpaca2'); await t.sleep(1800); await tap('alpaca2'); await t.sleep(3000);
    await t.shot('tmp-shots/gum-full.png');
    await f.save('tmp-shots/gum.jpg'); console.log(JSON.stringify(await toy('alpaca2')));
  });
}
