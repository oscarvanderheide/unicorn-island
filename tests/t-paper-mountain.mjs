// The meadow's mountain (Oscar, 2026-11-30): a long climb with its own camera shots; on the top the nest, the sun put to bed,
// the hatching, the girls' hug, mama's stars and the shooting star south. Stills: tests/tmp/mountain/*.png
//   SERVE=8766 node cdp.mjs tests/t-paper-mountain.mjs   (ONLY=climb|hatch)
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '', fs = await import('node:fs'), dir = 'tests/tmp/mountain'; fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  const clickAt = async (x, y, z) => { const [sx, sy] = await t.ev(`__p.point(${x}, ${y}, ${z})`); await t.click(sx, sy); };
  const point = async name => { await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), name); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1500); };
  if (!only || only === 'climb') {
    await point('The meadow: the egg to the nest on the hill');
    const w = await t.ev(`__p.places('wei')`);
    await t.ev(`__p.placeAt(${w.climb[0]}, ${w.climb[1]})`); await t.sleep(2500); await shot('c0-foot'); await t.ev(`__p.placeAt(${w.climb[0] - 10}, ${w.climb[1] + 6})`); await t.sleep(2500); await shot('c0-meadow');
    const ox = w.climb[0] - 29.7, oz = w.climb[1] + 4.9;   // (the set's measure to the world's)
    // up the way a child would tap it, landing by landing
    const legs = [[29.7, -7.6], [27.0, -7.9], [24.0, -7.2], [22.75, -7.4], [22.05, -8.1], [22.4, -8.8], [23.3, -9.0], [25.2, -9.2], [24.8, -10.2], [23.6, -10.1]];
    let n = 1; for (const [x, z] of legs) { await t.ev(`__p.walkTo(${x + ox}, ${z + oz})`); for (let i = 0; i < 40 && (await t.ev('__p.info().h')) !== null && !(await until(`Math.hypot(__p.who ? 0 : 0) === 0`, 0)); i++) { await t.sleep(250); const g = (await t.ev('__p.info()')).girl; if (Math.hypot(g[0] - x - ox, g[1] - z - oz) < .2) break; } await shot('c' + n++); const i = await t.ev('__p.info()'); console.log('leg', x, z, '->', (i.girl[0] - ox).toFixed(2), (i.girl[1] - oz).toFixed(2), 'h', i.h); }
  }
  if (!only || only === 'hatch') {
    await point('The mountain: the egg up to the nest on the top'); await shot('h0');
    const nest = () => t.ev(`__p.toy('nest')`);
    { const n = (await nest()).nestAt; await clickAt(n[0], n[1] + .1, n[2]); } ok(await until(`__p.toy('nest').inNest`, 8), 'the egg hops in'); await t.sleep(3500); await shot('h1-sun');
    for (let i = 0; i < 3; i++) { const sa = (await nest()).sunAt; await clickAt(...sa); await t.sleep(2200); }
    ok((await nest()).taps === 3, 'three taps on the sun'); await shot('h2-sunset');
    ok(await until(`__p.toy('nest').hatching`, 14), 'night: it hatches');
    for (const a of [3, 9, 12.3, 15.2, 16.8, 18]) { await until(`__p.toy('nest').t >= ${a}`, 30); await shot('h3-' + a); }
    ok(await until(`__p.toy('summit').on`, 14), 'then the stars');
    for (const a of [4, 10, 13.5, 16.5, 17.6, 19.2, 20.2, 21.2, 22.4]) { await until(`__p.toy('summit').t >= ${a}`, 30); await shot('h4-' + a); }
    ok(await until(`!__p.toy('summit').on`, 10), 'over'); await t.sleep(3500); await shot('h5-after');
    ok(await t.ev(`__p.quest().stage === 'baby'`), 'the baby is there');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
