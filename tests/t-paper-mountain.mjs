// The meadow's mountain (Oscar, 2026-11-30): a long climb with its own camera shots; on the top the nest, the sun put to bed,
// the hatching, the girls' hug, mama's stars and the shooting star south. Stills: tests/tmp/mountain/*.png
//   SERVE=8766 node cdp.mjs tests/t-paper-mountain.mjs   (ONLY=climb|hatch)
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs'), dir = 'tests/tmp/mountain'; fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  const clickAt = async (x, y, z) => { const [sx, sy] = await t.ev(`__p.point(${x}, ${y}, ${z})`); await t.click(sx, sy); };
  const point = async name => { await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), name); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1500); };
  if (!only || only === 'climb') {
    // up the four climbing walls (climbwall.js; Oscar, 2026-12-01: no stairs, small stones on the rock to climb), each by a
    // tap on its stones, and from the top all the way down again by a tap on the sea
    await point('The meadow: the egg to the nest on the hill');
    const w = await t.ev(`__p.places('wei')`);
    await t.ev(`__p.placeAt(${w.climb[0]}, ${w.climb[1]})`); await t.sleep(2500); await shot('c0-foot');
    const y = () => t.ev('__p.info().girl[2]');
    for (const [i, h] of [[1, 3.2], [2, 6.4], [3, 9.4], [4, 12.2]]) {
      await t.ev(`__p.tap('klimwand${i}')`);
      await t.sleep(1800); await shot(`c${i}-climbing`);
      ok(await until(`__p.info().girl[2] > ${h - 0.15} && !__p.info().playing`, 20), `up the ${['first', 'second', 'third', 'last'][i - 1]} wall (${(await y()).toFixed(2)} high)`);
      await t.sleep(1500); await shot(`c${i}-up`);
    }
    // from the top a tap on the sea: down wall by wall
    await t.click(80, 200);   // (the sea, on the left of the top's shot)
    await t.sleep(2500); await shot('c4-going-down');
    ok(await until(`__p.info().girl[2] < 0.2 && !__p.info().playing`, 45), `and all the way down (${(await y()).toFixed(2)} high)`);
    await t.sleep(1000); await shot('c5-down');
  }
  if (!only || only === 'hatch') {
    await point('The mountain: the egg up to the nest on the top'); await shot('h0');
    const nest = () => t.ev(`__p.toy('nest')`);
    { const n = (await nest()).nestAt; await clickAt(n[0], n[1] + .1, n[2]); } ok(await until(`__p.toy('nest').inNest`, 8), 'the egg hops in'); await t.sleep(3500); await shot('h1-sun');
    for (let i = 0; i < 3; i++) { const sa = (await nest()).sunAt; await clickAt(...sa); await t.sleep(2200); }
    ok((await nest()).taps === 3, 'three taps on the sun'); await shot('h2-sunset');
    ok(await until(`__p.toy('nest').hatching`, 14), 'night: it hatches');
    for (const a of [3, 9, 12.3, 15.2, 16.8, 18]) { await until(`__p.toy('nest').t >= ${a}`, 30); await shot('h3-' + a); }
    ok(await until(`__p.toy('summit').going`, 14), 'then the stars');
    for (const a of [4, 10, 13.5, 16.5, 17.6, 19.2, 20.2, 21.2, 22.4]) { await until(`__p.toy('summit').t >= ${a}`, 30); await shot('h4-' + a); }
    ok(await until(`!__p.toy('summit').going`, 10), 'over'); await t.sleep(3500); await shot('h5-after');
    ok(await t.ev(`__p.quest().stage === 'baby'`), 'the baby is there');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
