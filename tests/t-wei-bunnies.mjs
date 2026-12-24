// The meadow's rabbit hill: she walks up onto it, over a hole, and looks down one (game/bunnyhill.js).
//   node cdp.mjs tests/t-wei-bunnies.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=wei`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  const state = () => t.ev(`JSON.stringify(__p.toy('konijnen'))`);
  const [x, z] = JSON.parse(await t.ev(`JSON.stringify(__p.posOf('konijn1'))`));
  await t.ev(`__p.watch('excuse', 2); __p.placeAt(${x - 1.6}, ${z + 1.2})`);
  await t.sleep(2500);
  await t.shot('tmp-shots/hill-1.png');
  await t.ev(`__p.walkTo(${x + 1.2}, ${z - 0.4})`);
  await t.sleep(900);
  await t.shot('tmp-shots/hill-2.png');
  console.log('walked', await state());
  await t.sleep(2500);
  await t.ev(`__p.tap('hol2')`);
  // (waits on the joke's own clock: a slow machine plays it slowly)
  const upTo = async (n, want) => {
    for (let k = 0; k < 60; k++) {
      const q = JSON.parse(await state());
      if (q.joke === null || q.joke >= want) break;
      await t.sleep(250);
    }
    if (n) await t.shot(`tmp-shots/hill-${n}.png`);
    console.log('look', n, await state());
  };
  for (const [n, want] of [[3, 2.4], [4, 3.2], [5, 4.0], [6, 5.6], [7, 6.2]]) await upTo(n, want);
  await upTo(0, 99);
  await t.sleep(2500);
  console.log('after', await state());
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught/i.test(l)).slice(0, 3)));
}
