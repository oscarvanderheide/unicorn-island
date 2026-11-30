// The gull's feather (Oscar, 2026-11-30, "gull B"): the chick on the lighthouse's gallery; up the stair, a tap without wind
// and it plops down, a tap in a gust and it soars; its mama's feather rocks down to her. Stills: tests/tmp/gull
//   SERVE=8766 node cdp.mjs tests/t-paper-gullchick.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/gull'; fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("The beach: the gull and the ice cream")`), 'story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1000);
  ok((await t.ev(`__p.toy('meeuwkuiken')`)).wanted, 'the gull\'s feather is wanted');
  const b = await t.ev(`__p.places('strand')`); console.log(JSON.stringify(Object.keys(b)));
  await t.ev(`__p.tap('vuurtoren')`); ok(await until(`__p.toy('meeuwkuiken').mode === 'deck'`, 20), 'up to the gallery'); await t.sleep(1200); await shot('0-deck');
  // a tap with no wind: it plops
  await until(`!__p.toy('meeuwkuiken').gust`, 6); await t.click(375, 160); await t.sleep(250); await shot('1-lift');  console.log('VIS', JSON.stringify(await t.ev(`(() => { const c = __p.dbg.figures.find(f => f.name === 'meeuwkuiken'); let o = c.g, vis = true; while (o) { vis = vis && o.visible; o = o.parent; } return { vis, gp: c.g.position.toArray(), xyz: [c.x, c.y, c.z], scr: __p.point(c.g.position.x, c.g.position.y, c.g.position.z), girl: __p.point(...__p.dbg.figures.find(f => f.kid).g.position.toArray()), n: __p.dbg.figures.filter(f => f.name === 'meeuwkuiken').length }; })()`))); console.log('LIFT', JSON.stringify(await t.ev(`(() => { const c = __p.dbg.figures.find(f => f.name === 'meeuwkuiken'); const g = __p.dbg.figures.find(f => f.name === 'girl' || f.kid); return { c: [c.x, c.y, c.z, c.g.visible, c.g.position.y, c.floatY], g: [g.x, g.y, g.z, g.lift, g.g.position.y] }; })()`))); await t.sleep(1000); await shot('2-plop');
  ok((await t.ev(`__p.toy('meeuwkuiken')`)).tries === 1 && !(await t.ev(`__p.toy('meeuwkuiken')`)).soaring, 'without wind it plops down');
  await until(`__p.toy('meeuwkuiken').gust`, 10); await t.sleep(300); await shot('3-gust'); console.log('before', JSON.stringify(await t.ev(`__p.toy('meeuwkuiken')`)), JSON.stringify(await t.ev('__p.info().playing'))); await t.click(375, 160); for (let i = 0; i < 6; i++) { await t.sleep(200); console.log('after', JSON.stringify(await t.ev(`__p.toy('meeuwkuiken')`))); }
  ok(await until(`__p.toy('meeuwkuiken').soaring`, 3), 'into a gust: it soars'); await t.sleep(1200); await shot('4-soar'); await t.sleep(1500); await shot('5-soar');
  ok(await until(`__p.ride().feathers.includes('meeuw')`, 12), 'its mama\'s feather is hers'); await shot('6-feather');
  ok(await until(`__p.toy('meeuwkuiken').mode === null`, 10), 'and down again'); await t.sleep(1200); await shot('7-down');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
