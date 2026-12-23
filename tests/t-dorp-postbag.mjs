// What is in the postman's bag once all letters are home (postbag.js). STAGE=baby (with a unicorn) | zoek (without), TEK='{"uni":null}' the
// drawing already hangs, CYCLE=1 a later round. PART=letter (the drawing, filmed; then her house, then the same game taken up
// again) | finds (fish, boot, sausage; DOG=1 with her dog) | hangs (only a look at her house)
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'letter', stage = process.env.STAGE || 'baby', tag = part + '-' + stage + (process.env.DOG ? '-dog' : '') + (process.env.TEK ? '-had' : '');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const ok = (v, m) => console.log((v ? 'ok   ' : 'FAIL ') + m), st = () => t.ev(`__p.toy('postbode').bag`), until = async (e, secs = 25) => { for (let i = 0; i < secs * 4; i++) { if (await t.ev(e)) return true; await t.sleep(250); } return false; };
  const gear = { grown: false, feathers: [], post: { drop: true, got: [0, 1, 2, 3, 4], cap: true }, ...(process.env.TEK ? { tekening: JSON.parse(process.env.TEK) } : {}), ...(process.env.CYCLE ? { cycle: +process.env.CYCLE, coat: +process.env.CYCLE } : {}) };
  await t.go(`http://127.0.0.1:${port}/game/people3.html`);
  await t.ev(`localStorage.setItem('eh-paper-save-test', ${JSON.stringify(JSON.stringify({ v: 1, who: 'anna', stage, gear, coins: 5, seen: stage === 'baby' ? ['ei', 'uitgekomen'] : [], taken: [], set: 'dorp' }))})`);
  const load = async () => { await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p'); await t.sleep(2500); };
  await load(); await until(`__p.info().set === 'dorp' && __p.toy('postbode')`);
  const her = async () => { await t.ev(`__p.placeAt(-9.6, -8.9)`); await t.sleep(3500); };
  if (part === 'hangs') { console.log('at once', JSON.stringify(await st())); await t.shot(`tmp-shots/bag-${tag}-0.png`); await t.ev(`__p.placeAt(4, 0)`); await t.sleep(1500); await her(); console.log(JSON.stringify(await st())); await t.shot(`tmp-shots/bag-${tag}.png`); return; }
  const near = async () => { const [x, z] = await t.ev(`__p.toy('postbode').at`); await t.ev(`__p.placeAt(${x - 1.5}, ${z + 1.3})`); await t.sleep(2000); return t.ev(`(f => __p.point(f.x, 0.9, f.z))(__p.dbg.figures.find(f => f.name === 'postbode'))`); };
  const info = `(s => (s.bag.act || s.bag.fly || (s.bag.trail ? 'trail' + (s.bag.trail.given ? '!' : '') : '-')))(__p.toy('postbode'))`;
  if (process.env.DOG) { await t.ev(`__p.placeAt(10.3, 1.6)`); await t.sleep(1500); await t.ev(`__p.tap('hond')`); await t.sleep(1200); }
  if (part === 'letter') {
    const p = await near(), a = await film(t, { every: 0.55, n: 30, cols: 6, crop: [150, 0, 450, 300], scale: 0.75, info }); await t.click(...p); await a.save(`tmp-shots/bag-${tag}.jpg`);
    ok(await until(`__p.toy('postbode').bag.hangs`), 'it hangs ' + JSON.stringify(await st())); await her(); await t.shot(`tmp-shots/bag-${tag}-home.png`);
    await load(); await until(`__p.info().set === 'dorp' && __p.toy('postbode')`); await t.sleep(1000); const s = await st(); ok(s.hangs && !s.fly, 'after a reload it still hangs ' + JSON.stringify(s));
    await near(); await t.ev(`__p.tap('postbode')`); await t.sleep(600); ok(/^vis/.test((await st()).act || ''), 'the letter comes once: now the fish'); return;
  }
  // (a drawing that hangs already: straight to the silly things)
  for (const [i, k] of ['vis', 'laars', 'worst'].entries()) {
    const p = await near(), n = k === 'worst' ? 36 : 12, a = await film(t, { every: k === 'worst' ? 0.6 : 0.4, n, cols: 6, crop: [150, 40, 450, 220], scale: 0.75, info: `(${info}) + ' ' + __p.toy('dog').mode` });
    await t.click(...p); await a.save(`tmp-shots/bag-${tag}-${k}.jpg`); ok(await until(`(b => !b.act && !b.trail)(__p.toy('postbode').bag)`, 30), k + ' and done ' + JSON.stringify(await t.ev(`__p.toy('dog')`)));
  }
}
