export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=strand&bay=voyage&test');
  const until = async (expr, tries = 190) => {
    for (let i = 0; i < tries; i++) {
      const v = await t.ev('!!window.__p&&(' + expr + ')');
      if (v === true) return;
      await t.sleep(100);
    }
    throw Error('Timed out waiting for ' + expr);
  };
  await until('!!__p.toy("boot")');
  await t.ev('__p.tap("boot")');
  await until('__p.toy("boot").mode==="sail"');
  const rings = await t.ev('__p.toy("voyage").ringsAt');
  for (let [i, [x, z]] of rings.entries()) {
    await t.ev('__p.sail(' + x + ',' + z + ')');
    await until('__p.toy("voyage").rings[' + i + ']');
    if (await t.ev('__p.toy("boot").discoveries.visible')) throw Error('Early treasure');
    console.log('ring', i + 1);
  }
  await t.ev('__p.sail(...__p.toy("voyage").over)');
  // (first the film of the lost star; it may rise the moment she is through the last ring)
  await until('__p.toy("boot").mode==="blast"||__p.toy("regenboog").landed===1', 3000);
  for (const n of ['1', '2', '3', '4', '5']) {
    await t.sleep(1300);
    await t.shot('tmp-shots/eruption-' + n + '.png');
  }
  await until('__p.toy("regenboog").landed===1&&!__p.info().playing', 1500);
  await t.sleep(1700);
  if (await t.ev('__p.toy("boot").discoveries.visible')) throw Error('Early treasure');
  console.log('landed', await t.ev('__p.info().girl'), await t.ev('__p.gear().parrotOar'));
  await t.shot('tmp-shots/landed.png');
}
