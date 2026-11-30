// The parrot's feather (Oscar, 2026-11-30): with the oar back in the boat it flies home over her head and lets a big feather
// go; it rocks down to her like a real one and is hers. Stills: tests/tmp/pfeather     SERVE=8766 node cdp.mjs tests/t-paper-parrotfeather.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/pfeather'; fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("Candy island: the parrot and the drums")`), 'story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300); await t.sleep(1500);
  const mode = () => t.ev(`__p.toy('papegaairiem').mode`);
  await shot('a0'); await t.ev(`__p.tap('boot')`); ok(await until(`__p.toy('papegaairiem').mode === 'band'`, 40), 'the parrot took the oar to its drums');
  await t.sleep(1000); await t.ev(`__p.toyDo('papegaairiem', 'giveBack')`);
  ok(await until(`__p.toy('papegaairiem').mode === 'home'`, 30), 'it flies the oar back and lays it in, then home');
  for (let i = 0; i < 8; i++) { await t.sleep(600); await shot('f' + i);  }
  ok(await until(`__p.ride().feathers.includes('papegaai')`, 12), 'the feather rocks down and is hers');
  await t.sleep(1500); ok(!(await t.ev('__p.info().playing')), 'and nothing floats: no film after it'); await shot('f9');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
