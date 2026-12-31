// The flute player's walk (fluitwalk.js): his row as strips of pictures, a picture every so often, she walking along with it.
//   ONLY=walk (the whole round)   sheet (his drawings beside her, close)   feast (the cake feast begins in the middle of a walk)
import { film } from './film.mjs';
export default async function (t) {
  const only = process.env.ONLY || 'walk',
    base = process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base,
    O = [44.15, 1.53];
  let bad = 0;
  const ok = (v, what) => (console.log(v ? 'ok  ' : 'FAIL', what), v || bad++),
    toy = () => t.ev(`__p.toy('fluitist')`),
    until = async (js, s = 10) => {
      for (const end = Date.now() + s * 1000; Date.now() < end; await t.sleep(80)) if ((await t.ev(js)) === true) return true;
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  if (only === 'sheet') {
    await t.go(`${base}?test&set=wei`);
    await until('!!window.__p', 20);
    await t.ev(`Promise.all([import('./people2.js'), import('./cut.js')]).then(([{ PEOPLE2 }, K]) => {
      const F = PEOPLE2.fluitist, c = document.createElement('canvas'); c.width = F.w * 4; c.height = F.h * 2; c.id = 'sheet';
      c.style = 'position:fixed;inset:0;height:313px;z-index:99999;background:#bcc56e';
      const g = c.getContext('2d');
      [4, 0, 6, 1, 5, 7, 2, 3].forEach((f, i) => { g.save(); g.translate((i % 4) * F.w, Math.floor(i / 4) * F.h); F.draw(g, f); g.restore(); });
      document.body.append(c); return 1; })`);
    return void (await t.shot('tmp-shots/fluit-sheet.png'));
  }
  await t.go(`${base}?test&set=wei&dof=0`);
  await until('!!window.__p', 20);
  await t.sleep(1000);
  await t.ev(`__p.placeAt(${18.8 + O[0]}, ${11.6 + O[1]})`);
  await t.sleep(2000);
  await t.ev(`__p.tap('fluitist')`);
  ok(await until(`__p.toy('fluitist').walk === 'walk'`, 8), 'a tap, and off he goes');
  if (bad)
    return console.log(JSON.stringify(await toy()), JSON.stringify(await t.ev('__p.info()')), JSON.stringify(t.logs.slice(0, 8)));
  if (only === 'close') {
    // him close by, every 0.12 s: going right (the lane) and left (the way home)
    await t.ev(`{ const f = __p.dbg.figures.find(q => q.name === 'fluitist'); window.__along = setInterval(() => __p.walkTo(f.x - 0.4, f.z + 2.2), 400); __p.tuneShot('wei', { span: 5, tall: 3.4 }); 1 }`);
    for (const [name, k] of [['right', 0.33], ['left', 0.62]]) {
      ok(await until(`__p.toy('fluitist').along > ${k}`, 35), name);
      const r = await film(t, { every: 0.12, n: 16, crop: [175, 40, 400, 240], cols: 4, scale: 0.9 });
      await r.save(`tmp-shots/fluit-${name}.jpg`);
    }
    return;
  }
  if (only === 'feast') {
    ok(await until(`__p.toy('fluitist').row.filter(q => q[1] === 'row').length > 2`, 30), 'three behind him');
    const c = { layers: [0], icing: 1, tops: [], seed: 3 };
    await t.ev(`__p.placeAt(${23.8 + O[0]}, ${-10.5 + O[1]}); __p.gear({ cakes: ${JSON.stringify([c, c, c])} }); 1`);
    await until(`__p.toy('picknick').cakes === 3`, 5);
    await t.sleep(800);
    await t.ev(`__p.tap('tafel')`);
    ok(await until(`__p.toy('picknick').phase === 'walk'`, 15), 'the feast begins');
    await t.sleep(2500);
    await t.shot('tmp-shots/fluit-feast.png');
    ok((await toy()).playing, 'he plays at the table');
    ok(await until(`__p.toy('picknick').feasts === 1 && !__p.info().playing`, 60), 'the feast is over');
    ok(await until(`__p.toy('fluitist').walk === null && __p.toy('fluitist').row.every(q => q[1] === null)`, 40), 'he and all of them are home ' + JSON.stringify(await toy()));
    return console.log(bad ? bad + ' FAILED' : 'all ok');
  }
  // she walks along beside the row, a step behind him
  await t.ev(`{ const f = __p.dbg.figures.find(q => q.name === 'fluitist'); window.__along = setInterval(() => { const g = __p.info().girl; if (Math.hypot(g[0] - f.x, g[1] - f.z) > 2.6) __p.walkTo(f.x - 1.2, f.z + 1.3); }, 700); 1 }`);
  const reel = await film(t, { every: +(process.env.EVERY || 1.4), n: 24, crop: [75, 40, 600, 273], cols: 4, scale: 0.7, info: `Math.round(__p.toy('fluitist').along * 100) + '%'` });
  ok(await until(`__p.toy('fluitist').row.every(q => q[1] === 'row')`, 40), 'all five in the row ' + JSON.stringify((await toy()).row));
  await t.shot('tmp-shots/fluit-row.png');
  await t.ev(`__p.tap('fluitist')`);
  ok(await until(`__p.toy('fluitist').walk === null`, 50), 'home again');
  await reel.save('tmp-shots/fluit-walk.jpg');
  ok(await until(`__p.toy('fluitist').row.every(q => q[1] === null)`, 25), 'and so are they ' + JSON.stringify((await toy()).row));
  console.log(bad ? bad + ' FAILED' : 'all ok', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
