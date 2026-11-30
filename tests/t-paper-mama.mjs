// Candy island, the first time (Oscar, 2026-11-30): mama flies over to the castle's tower; the baby rears up and plops;
// both girls think of the witch on her broom. Stills: tests/tmp/mama      SERVE=8766 node cdp.mjs tests/t-paper-mama.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/mama'; fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("Candy island, after the blast")`), 'story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  ok(await until(`__p.toy('mamavlucht').film`, 12), 'the film starts by itself');
  for (const a of (process.env.AT || '1.5,2.6,4,6,8,10,11.2,12.4,14,15.2,16.6,17.6,19.6,20.6,22.5').split(',').map(Number)) { await until(`__p.toy('mamavlucht').t >= ${a} || !__p.toy('mamavlucht').film`, 30); await shot('m' + String(a).padStart(4, '0')); }
  ok(await until(`!__p.toy('mamavlucht').film`, 10), 'it ends'); ok(await t.ev(`__p.gear().sawMama`), 'seen');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
