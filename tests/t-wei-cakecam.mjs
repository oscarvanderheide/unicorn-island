// The picture while a finished cake hops to the long table: it stands still, for all three.   node cdp.mjs tests/t-wei-cakecam.mjs
export default async function (t) {
  const until = async (js, s = 20) => {
    for (const end = Date.now() + s * 1000; Date.now() < end; await t.sleep(60))
      if ((await t.ev(js)) === true) return true;
    return false;
  };
  const ok = (c, m, x = '') => console.log((c ? 'ok   ' : 'FAIL ') + m, x);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`${process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base}?test&set=wei`);
  await until('!!window.__p');
  await t.sleep(1500);
  await t.ev(`__p.storyPoint('The unicorn is out (she can ride her)')`);
  await t.sleep(3000);
  await until(`!!window.__p && __p.info().set === 'wei'`);
  await t.ev(`__p.placeAt(${23.8 + 44.15}, ${-12.6 + 1.53})`);
  await t.sleep(1500);
  const at = sel =>
    t.ev(
      `(() => { const q = document.querySelector('${sel}').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; })()`
    );
  for (let i = 1; i <= 3; i++) {
    await t.ev(`__p.call('bakkerij', 'tap')`);
    ok(await until(`!!document.getElementById('bakebook')`), 'the sheet opens');
    await t.sleep(600);
    await t.click(...(await at('.bake-card')));
    await t.sleep(900);
    if (i === 1) await t.shot('tmp-shots/cakecam-sheet.png');
    await t.ev(
      `(() => { const l = (window.__l = []); const f = () => { const c = __p.cam(), s = __p.toy('picknick'); l.push([s.trip ? 1 : 0, ...c.look, ...c.pos]); if (l.length < 2000 && window.__l === l) requestAnimationFrame(f); }; f(); })()`
    );
    await t.click(...(await at('.bake-end.done')));
    await until(`__p.toy('picknick').trip`, 5);
    await t.sleep(500);
    await t.shot(`tmp-shots/cakecam-${i}.png`);
    ok(await until(`__p.toy('picknick').cakes === ${i} && !__p.toy('picknick').trip`, 12), 'cake ' + i + ' lands');
    const l = (await t.ev('window.__l')).filter(r => r[0]),
      far = Math.max(...[1, 2, 3, 4, 5, 6].map(k => Math.max(...l.map(r => r[k])) - Math.min(...l.map(r => r[k]))));
    ok(
      l.length > 10 && far < 0.35,
      'the picture stands still: it moves ' + far.toFixed(2) + ' in ' + l.length + ' frames'
    );
    await t.sleep(700);
    await t.shot(`tmp-shots/cakecam-${i}after.png`);
  }
  ok(
    await until(`__p.toy('picknick').phase === 'walk' || __p.toy('picknick').phase === 'eat'`, 10),
    'the feast begins'
  );
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
}
