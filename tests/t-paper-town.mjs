// The candy island's town, one picture of every place, and whether she can walk from each to the next (docs/islands/regenboog.md).
//   ONLY=before|after node cdp.mjs tests/t-paper-town.mjs     after: once the party has been, with the maypole and the lemonade stand
export default async function (t) {
  const port = process.env.SERVE || 8765,
    after = process.env.ONLY === 'after',
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  let bad = 0;
  const ok = (c, s) => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', s);
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  const point = after ? 'Candy island: the parrot and the drums' : 'Candy island: the town, the doors open';
  ok(await t.ev(`__p.storyPoint('${point}')`), point);
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(2000);
  const P = await t.ev(`__p.places('regenboog')`),
    walk = async (a, b) => {
      await t.ev(`__p.placeAt(${P[a].join()})`);
      await t.sleep(400);
      await t.ev(`__p.walkTo(${P[b].join()})`);
      let d = 99;
      for (let i = 0; i < 40 && d > 1.2; i++) {
        await t.sleep(300);
        const q = await t.ev('__p.info().girl');
        d = Math.hypot(q[0] - P[b][0], q[1] - P[b][1]);
      }
      ok(d <= 1.2, `on foot from ${a} to ${b}${d > 1.2 ? ` (${d.toFixed(1)} short)` : ''}`);
      await t.sleep(1800);
      await t.shot(`tmp-shots/town-${after ? 'after' : 'before'}-${b}.png`);
    };
  const ways = after
    ? [
        ['pond', 'eastbend'],
        ['eastbend', 'children'],
        ['children', 'square']
      ]
    : [
        ['lawn', 'square'],
        ['square', 'tree'],
        ['square', 'westbend'],
        ['westbend', 'cloudwood'],
        ['westbend', 'alpacas'],
        ['square', 'eastbend'],
        ['eastbend', 'paint']
      ];
  for (const [a, b] of ways) await walk(a, b);
  if (after) {
    await t.ev(`__p.placeAt(${P.lemonade.join()})`);
    await t.sleep(3500);
    const l = await t.ev(`__p.toy('limonade')`);
    ok(l.here && l.up === 1, `the honey bear is behind its lemonade stand (${JSON.stringify(l)})`);
    await t.shot('tmp-shots/town-after-lemonade.png');
  }
  console.log('errors', JSON.stringify(await t.ev('window.__errs || []')));
  console.log(bad ? `${bad} FAILED` : 'all ok');
}
