// Candy island, the first time (Oscar, 2026-12-05): her baby is just her baby (no more leading her to the cake); a tap on
// the cake and she climbs; a few wafers up her sister comes after her; on the top the three gather without a cut, then
// mama. Stills: tests/tmp/cakeclimb      SERVE=8766 node cdp.mjs tests/t-paper-cakeclimb.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs'),
    dir = 'tests/tmp/cakeclimb';
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(dir + '/' + f);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      const v = await t.ev(expr);
      if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true;
      await t.sleep(50);
    }
    return false;
  };
  const shot = async n => {
    const r = await t.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64'));
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("Candy island, after the blast")`), 'story point');
  await t.sleep(2500);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  // a while on the island: her baby stays with her (no sniffing, no trotting off to the cake)
  const g0 = (await t.ev('__p.info()')).girl;
  await t.sleep(5000);
  await shot('0-island');
  const i1 = await t.ev('__p.info()');
  ok(Math.hypot(i1.uni[0] - g0[0], i1.uni[1] - g0[1]) < 2.5, 'her baby stays by her: ' + JSON.stringify([g0, i1.uni]));
  ok(!(await t.ev(`__p.toy('mamavlucht')`)).film, 'no film yet');
  // a tap on the cake: up she goes
  await t.ev(`__p.tap('taarttrap')`);
  ok(await until(`__p.toy('mamavlucht').zusUp`, 25), 'a few wafers up, her sister comes after her');
  let n = 0;
  for (let i = 0; i < 40; i++) {
    const m = await t.ev(`__p.toy('mamavlucht')`);
    if (m.film) break;
    if (i % 2 === 0) await shot('c' + String(n++).padStart(2, '0') + (m.gather ? '-gather' : ''));
    await t.sleep(700);
  }
  ok(await until(`__p.toy('mamavlucht').film`, 15), 'all three on the top: mama comes');
  await shot('f0');
  for (const a of [1.5, 3, 5]) {
    await until(`__p.toy('mamavlucht').t >= ${a}`, 20);
    await shot('f' + a);
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
