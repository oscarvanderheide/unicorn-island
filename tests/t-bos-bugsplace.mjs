// Who stands at 0, 0 without having been put there? (2026-12-24: the forest's bugs, made while she was still in the village, all
// stood on the square until she first went to the forest.) Lists each forest bug within 0.6 of 0, 0, on arriving in each set
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  let bad = 0;
  for (const set of (process.env.SETS || 'dorp,bos').split(',')) {
    await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?test&set=${set}`);
    for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
    await t.sleep(6000);
    const all = JSON.parse(await t.ev(`JSON.stringify([...Array(5).keys()].flatMap(i => ['lieveheersbeestje' + i, 'rups' + i]).map(n => [n, __p.posOf(n)]))`));
    for (const [n, p] of all) {
      if (!p) continue;
      const lost = Math.hypot(...p) < 0.6;
      if (lost) bad++;
      console.log(lost ? 'FAIL' : 'ok  ', set, n, p.map(v => v.toFixed(2)).join(', '));
    }
    if (set === 'dorp') {
      await t.ev(`__p.watch('excuse', 5); __p.placeAt(-1.5, 0.6)`);
      await t.sleep(5000);
    }
    await t.shot(`tmp-shots/nowhere-${set}.png`);
  }
  console.log(bad ? `FAIL ${bad} at 0, 0` : 'nobody at 0, 0', 'errors', JSON.stringify(t.logs.filter(l => /Uncaught/.test(l)).slice(0, 3)));
}
