// The macaron hill on the candy island (Oscar, 2026-12-01): up the winding stair of little macarons (the camera far back,
// she small), the top, and the long slide down. Stills: tests/tmp/mac     SERVE=8766 node cdp.mjs tests/t-paper-macarons.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/mac'; fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint(${JSON.stringify(process.env.POINT || 'Candy island: the parrot and the drums')})`), 'story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1000);
  const h = await t.ev(`__p.toy('macaronberg')`); const steps = await t.ev(`__p.dbg.set && 0`);
  const w = await t.ev(`__p.places('regenboog')`); await t.ev(`__p.placeAt(${w.hill[0]}, ${w.hill[1] + 1.5})`); await t.sleep(2500); await shot('0-foot');
  const st = await t.ev(`(() => { const s = window.__hillSteps; return s; })()`);
  // up the stair, step by step (as a child taps or steers it)
  const S = await t.ev(`__p.hillSteps ? __p.hillSteps() : null`);
  // a tap on the cake: she goes to its foot and climbs all the way up by herself (Oscar: "i cannot for the life of me climb the stairs")
  await t.ev(`__p.tap('taarttrap')`); for (let i = 0; i < 30 && (await t.ev('__p.info()')).h < 4; i++) { await t.sleep(500); if (i % 4 === 3) await shot('tap' + i); }
  ok((await t.ev('__p.info()')).h > 4, 'a tap on the cake: up to its top');
  if (S && process.env.STEPS) { let n = 1; for (const [x, z] of S) { await t.ev(`__p.walkTo(${x}, ${z})`); for (let i = 0; i < 30; i++) { await t.sleep(200); const g = (await t.ev('__p.info()')).girl; if (Math.hypot(g[0] - x, g[1] - z) < .25) break; } if (n % 3 === 1) await shot('c' + n); n++; const i0 = await t.ev('__p.info()'); console.log('step', n - 1, i0.h.toFixed(2)); } }
  const top = await t.ev(`__p.hillTop ? __p.hillTop() : null`); if (top) { await t.ev(`__p.walkTo(${top[0]}, ${top[2]})`); await t.sleep(2500); }
  console.log('at', JSON.stringify(await t.ev('__p.info()')).slice(0, 160)); await shot('t-top');
  await t.ev(`__p.tap('glijbaan')`); ok(await until(`__p.toy('macaronberg').riding`, 6), 'down the slide');
  for (const a of [.15, .3, .45, .6, .75, .9, 1.0]) { await until(`(__p.toy('macaronberg').k ?? 2) >= ${a}`, 8); await shot('s' + a); }
  ok(await until(`!__p.toy('macaronberg').riding`, 6), 'and off at the bottom'); await shot('s-end');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
