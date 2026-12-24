// The meadow's rabbit hill (game/bunnyhill.js): she walks at the rabbits, they run, now and then one goes down a hole
// and comes out of the other one.
//   node cdp.mjs tests/t-wei-bunnies.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=wei`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  const hill = async () => JSON.parse(await t.ev(`JSON.stringify(__p.toy('konijnen'))`)),
    { holes } = await hill();
  const [wx, , wz] = holes[0];
  await t.ev(`__p.watch('excuse', 2); __p.placeAt(${wx - 2.6}, ${wz + 1.0})`);
  await t.sleep(3000);
  await t.shot('tmp-shots/hill-sit.png');
  let seen = {};
  const note = async () => {
    const q = await hill();
    for (const [mode] of q.at) {
      if ((mode === 'hop' || mode === 'peek') && !seen[mode]) {
        seen[mode] = true;
        await t.shot(`tmp-shots/hill-${mode}.png`);
      }
    }
    return q;
  };
  // at each rabbit in turn, again and again
  for (let n = 0; n < 24; n++) {
    const q = await hill(),
      [, x, z] = q.at[n % 4];
    await t.ev(`__p.walkTo(${x}, ${z})`);
    for (let k = 0; k < 6; k++) {
      await note();
      await t.sleep(150);
    }
    if (seen.peek && n > 7) break;
  }
  await t.sleep(2500);
  await t.shot('tmp-shots/hill-after.png');
  const q = await hill();
  console.log(q.dives > 0 ? 'ok' : 'FAIL', 'dives', q.dives, JSON.stringify(q.at));
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught/i.test(l)).slice(0, 3)));
}
