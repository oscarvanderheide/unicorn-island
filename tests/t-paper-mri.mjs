// The hospital island and its scanner (Oscar, 2026-12-07). The scan film beat by beat (a picture at each), the gags in
// turn, the island outside.
//   SERVE=8853 PORT=9453 node cdp.mjs tests/t-paper-mri.mjs      ONLY=scan|again|look|toys
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '',
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const LAND = { width: 750, height: 313, deviceScaleFactor: 2, mobile: true };
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      const v = await t.ev(expr);
      if (typeof v === 'string' && v.startsWith('ERR')) {
        console.log('FAIL the page threw: ' + v);
        return false;
      }
      if (v) return true;
      await t.sleep(50);
    }
    return false;
  };
  const open = async set => {
    await t.send('Emulation.setDeviceMetricsOverride', LAND);
    await t.go(`http://127.0.0.1:${port}/paper/?test&set=${set}`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
  };
  const errs = () => t.logs.filter(l => /error|Uncaught/i.test(l) && !/favicon/.test(l)).slice(0, 3);
  const m = () => t.ev(`__p.toy('mri')`);
  const shot = n => t.shot(`tmp-shots/mri-${n}.png`);
  const scanOnce = async (tag, gag) => {
    await t.ev(`__p.tap('mri')`);
    ok(await until(`__p.toy('mri').beat === 'lie'`, 10), `${tag}: a tap on the scanner: she walks there and lies down`);
    await t.sleep(2600);
    await shot(`${tag}-1-lie`);
    ok(await until(`__p.toy('mri').beat === 'in'`, 6), `${tag}: the table slides her in`);
    await t.sleep(3600);
    await shot(`${tag}-2-in`);
    ok(await until(`__p.toy('mri').beat === 'scan'`, 6), `${tag}: the scan: to the control room`);
    await t.sleep(3200);
    await shot(`${tag}-3-scan`);
    ok(await until(`__p.toy('mri').beat === 'gag'`, 8), `${tag}: the picture is in`);
    ok((await m()).gag === gag, `${tag}: the gag is ${gag} (${(await m()).gag})`);
    await t.sleep(2200);
    await shot(`${tag}-4-stare`);
    await t.sleep(2600);
    await shot(`${tag}-5-laugh`);
    ok(await until(`__p.toy('mri').beat === 'out'`, 8), `${tag}: back out`);
    await t.sleep(3800);
    await shot(`${tag}-6-out`);
    ok(await until(`!__p.toy('mri').mode && !__p.info().playing`, 10), `${tag}: off the table, hers again`);
    await t.sleep(600);
    await shot(`${tag}-7-done`);
  };

  if (!only || only === 'scan' || only === 'again') {
    await open('mri');
    const pl = await t.ev(`__p.places('mri')`);
    // (placeAt puts the unicorn just north of her: in the scanner. It walks out by itself)
    await t.ev(`__p.watch('excuse', 3)`);
    await t.ev(`__p.placeAt(${pl.start.join(',')})`);
    await t.sleep(1200);
    await shot('0-room');
    await scanOnce('a', 'kaart');
    if (!only || only === 'again') {
      await scanOnce('b', 'wiel');
      await scanOnce('c', 'snoep');
    }
    console.log(errs().join('\n'));
  }
  if (!only || only === 'look') {
    await open('ziekenhuis');
    await shot('island');
    const pl = await t.ev(`__p.places('ziekenhuis')`);
    for (const n of Object.keys(pl)) {
      await t.ev(`__p.placeAt(${pl[n].join(',')})`);
      await t.sleep(2200);
      await shot('at-' + n);
    }
    console.log(errs().join('\n'));
  }
}
