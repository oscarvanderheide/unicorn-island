// Grandma's flower in every new drawing (PART=flower), the witch's button before the scarf (PART=button), the rug and the
// flower with a hat on and after the sister button (PART=hat)
import { film } from './film.mjs';
export default async function (t) {
  const u = `http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`, part = process.env.PART || 'flower', ok = (v, m) => console.log(v ? 'ok  ' : 'FAIL', m);
  const until = async (e, s = 12) => { for (let i = 0; i < s * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const crop = [250, 10, 300, 290];
  if (part === 'flower') {
    await t.go(u + '&set=dorp'); await t.ev(`__p.placeAt(8.0, 3.2)`); await t.sleep(2200);
    const k = await t.ev(`import('./cardfield.js').then(m => [...m.HOLDS.keys()][0])`); await t.ev(`__p.gift('oma', 'bloem', { kind: '${k}', v: 0 })`); await t.sleep(1800);
    const info = `'oma ' + __p.toy('oma').frame`;
    const a = await film(t, { every: 0.35, n: 6, cols: 6, crop, info }); await t.ev(`__p.tap('oma')`); await a.save('tmp-shots/flower-mad.jpg'); await until(`__p.toy('sjaal').mode === 'knit'`);
    const b = await film(t, { every: 0.45, n: 12, cols: 6, crop, info });
    await t.ev(`{ const i = setInterval(() => { if (__p.toy('sjaal').undone) return clearInterval(i); __p.toyDo('sjaal', 'pull', 0.06); }, 40); }`); await b.save('tmp-shots/flower-bare.jpg'); await until(`__p.toy('sjaal').mode === 'knit'`);
    for (let i = 0; i < 2; i++) { await t.ev(`__p.tap('dorpskat')`); await t.sleep(1800); }
    const c = await film(t, { every: 0.4, n: 12, cols: 6, crop, info }); await t.ev(`__p.tap('dorpskat')`); await c.save('tmp-shots/flower-pot.jpg');
  } else if (part === 'button') {
    await t.go(u); await t.ev(`__p.story('The witch met: nothing found yet')`); await t.sleep(2500); await t.ev(`__p.placeAt(8.0, 3.2)`); await t.sleep(2200);
    await t.ev(`__p.tap('oma')`); await t.sleep(700); ok((await t.ev(`__p.toy('sjaal').asks`)) === 0, 'the scarf does not grow'); ok(await until(`(__p.gear().bits || []).includes('knoop')`, 12), 'she gives her button'); await t.shot('tmp-shots/button.png');
    await until('!__p.info().playing', 6); await t.sleep(2500); await t.ev(`__p.tap('oma')`); ok(await until(`__p.toy('sjaal').asks === 1`, 5), 'and the next tap the scarf grows');
  } else {
    await t.go(u + '&set=dorp'); await t.ev(`__p.placeAt(0.1, -2.3)`); await t.sleep(2200);
    console.log('hat:', await t.ev(`(() => { const p = __p.dbg.figures.find(f => f.kid); p.redress({ head: 'heksenhoed' }); return 1; })()`)); await t.sleep(400);
    await t.ev(`__p.toyDo('kleed', 'tap')`); await until(`__p.toy('kleed').mode === 'worn'`); await t.sleep(900); await t.shot('tmp-shots/hat1.png');
    await t.click(695 - 53, 42); await t.sleep(1200); console.log('sister', JSON.stringify([await t.ev(`__p.who().girl`), (await t.ev(`__p.toy('kleed')`)).mode])); await t.shot('tmp-shots/hat2.png');
    await t.ev(`__p.toyDo('kleed', 'up')`); await until(`__p.toy('kleed').mode === 'home'`); await t.ev(`__p.placeAt(0.1, -2.3)`); await t.sleep(800);
    await t.ev(`(() => { const p = __p.dbg.figures.find(f => f.kid); p.redress({ head: 'pet' }); return 1; })()`);
    await t.ev(`__p.toyDo('kleed', 'tap')`); ok(await until(`__p.toy('kleed').flower`, 8), 'a flower on top of a cap'); await t.sleep(1200); await t.shot('tmp-shots/hat3.png');
  }
}
