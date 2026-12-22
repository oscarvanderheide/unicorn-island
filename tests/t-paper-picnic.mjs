// The picnic in the meadow's farmyard (docs/islands/wei-farm-picnic-plan.md, step one): the baker thinks of a cake at his
// empty table; she bakes one, carries it (and may put it down again), sets it on the table, the farm comes to eat, all go
// home, and bites empty the table.   SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-picnic.mjs   (EI=1: with the egg)
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 5; i++) {
      if ((await t.ev(expr)) === true) return true;
      await t.sleep(200);
    }
    return false;
  };
  const toy = () => t.ev(`JSON.stringify([__p.toy('bakkerij'), __p.toy('picknick')])`);
  const O = [44.15, 1.53];
  const W = (x, z) => `${x + O[0]}, ${z + O[1]}`;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test&set=wei`);
  await until('!!window.__p', 10);
  await t.sleep(2000);
  if (process.env.EI) {
    await t.ev(`__p.storyPoint('The meadow: the egg to the nest on the hill')`);
    await t.sleep(4000);
    await until(`!!window.__p && __p.info().set === 'wei'`, 20);
    await t.sleep(3000);
  }
  const put = async (x, z, s = 2) => {
    await t.ev(`__p.watch('excuse', 2); __p.placeAt(${W(x, z)})`);
    await t.sleep(s * 1000);
  };
  const tapAt = async (x, h, z) => {
    const p = await t.ev(`__p.point(${x + O[0]}, ${h}, ${z + O[1]})`);
    if (p) await t.click(p[0], p[1]);
    return p;
  };
  // (the baker's milk and strawberries already had: tests/t-paper-food.mjs gets them)
  await t.ev(`__p.gear({ melk: true, aardbei: true })`);
  await put(21.4, -10.4, 3);
  console.log('at the table', await toy());
  await t.shot('tmp-shots/picnic-1-wish.png');
  await t.ev(`__p.call('bakkerij', 'tap')`);
  ok(await until(`!!document.getElementById('bakebook')`, 20), 'the farmhouse: the sheet opens');
  const at = sel =>
    t.ev(`[...document.querySelectorAll('${sel}')].map(e => { const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; })`);
  await t.sleep(600);
  const rows = await at('.bake-row:nth-of-type(1) .bake-card');
  const cards = rows.length ? rows : await at('.bake-card');
  await t.click(...cards[0]);
  await t.sleep(900);
  await t.click(...(await at('.bake-end.done'))[0]);
  ok(await until(`__p.toy('bakkerij').where === 'hands'`, 4), 'done: the cake is in her hands');
  await t.sleep(1500);
  await t.shot('tmp-shots/picnic-2-carry.png');
  // a tap on herself: put down, back by the door; a tap there picks it up again
  await t.ev(`__p.tap('girl')`);
  await t.sleep(1500);
  console.log('tap on her', await toy());
  if ((await t.ev(`__p.toy('bakkerij').where`)) === 'door') {
    await t.ev(`__p.tap('taart')`);
    ok(await until(`__p.toy('bakkerij').where === 'hands'`, 12), 'picked up again by the door');
  }
  await put(21.6, -10.2, 2);
  const p = await tapAt(23.6, 1.55, -12.4);
  console.log('tap on the table at', JSON.stringify(p));
  ok(await until(`__p.toy('picknick').done === true`, 15), 'a tap on the table: the cake is set down and the picnic starts');
  for (const [s, n] of [
    [2.2, 'a'],
    [3, 'b'],
    [3, 'c']
  ]) {
    await t.sleep(s * 1000);
    await t.shot(`tmp-shots/picnic-3-film-${n}.png`);
  }
  ok(await until(`__p.toy('picknick').phase === null && !__p.info().playing`, 25), 'the film ends');
  await t.sleep(2500);
  await t.shot('tmp-shots/picnic-4-after.png');
  console.log('after', await toy());
  for (let i = 0; i < 8 && (await t.ev(`__p.toy("bakkerij").cake !== null`)); i++) {
    await t.ev(`__p.tap('taart')`);
    await t.sleep(2200);
  }
  console.log('bites', JSON.stringify(await toy()), await t.ev('JSON.stringify(__p.info().girl)'));
  ok(await until(`__p.toy('bakkerij').cake === null && __p.toy('bakkerij').where === 'door'`, 6), 'five bites: the table is free again');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 4)));
}
