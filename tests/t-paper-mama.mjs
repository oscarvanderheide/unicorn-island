// Candy island, the first time (Oscar, 2026-11-30): mama flies over to the castle's tower; the baby rears up and plops;
// she is so excited, tries twice and plops, is sad; the girls think ... aha ... the witch on her broom (2026-12-01:
// the film starts when the strawberry on the cake is eaten up). Stills: tests/tmp/mama      SERVE=8766 node cdp.mjs tests/t-paper-mama.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'), dir = 'tests/tmp/mama'; fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = async n => { const r = await t.send('Page.captureScreenshot', { format: 'png' }); fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64')); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true }); await t.go(`http://127.0.0.1:${port}/paper/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("Candy island, after the blast")`), 'story point'); await t.sleep(2500); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await until(`__p.toy('mamavlucht').lead`, 10); const top = await t.ev('__p.hillTop()'); await t.ev(`__p.placeAt(${top[0]}, ${top[2] + 0.5})`); await t.sleep(1500); for (let b = 0; b < 3; b++) { await t.ev(`__p.tap('aardbei')`); await t.sleep(b === 2 ? 3800 : 3000); } 
  ok(await until(`__p.toy('mamavlucht').film`, 6), 'the strawberry eaten up: the film starts');
  for (const a of (process.env.AT || '1.5,4,8,11.2,13.8,15,17.9,18.9,20.3,21.2,22.6,23.5,24.3,26.5,30,33.8,36,40').split(',').map(Number)) { await until(`__p.toy('mamavlucht').t >= ${a} || !__p.toy('mamavlucht').film`, 30); await shot('m' + String(a).padStart(4, '0')); }
  ok(await until(`!__p.toy('mamavlucht').film`, 10), 'it ends'); ok(await t.ev(`__p.gear().sawMama`), 'seen');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
