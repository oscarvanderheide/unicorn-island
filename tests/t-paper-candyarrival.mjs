export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1200);
  await t.ev("__p.story('Candy island: the town, the doors open')");
  await t.sleep(3800);
  for (const [x, z] of [
    [-33, 38],
    [-27, 36],
    [-19, 37],
    [-6, 31],
    [-6, 28],
    [-6, 26],
    [-6, 23],
    [-10, 23]
  ]) {
    const walking = x === -6 && z < 31;
    await t.ev(`__p.${walking ? 'walkTo' : 'placeAt'}(${135.049 + x},${53.53 + z})`);
    if (walking) {
      for (let i = 0; i < 60; i++) {
        const [gx, gz] = await t.ev('__p.info().girl');
        if (Math.hypot(gx - 135.049 - x, gz - 53.53 - z) < 0.5) break;
        if (i === 59) throw Error('Could not cross the gate at ' + z);
        await t.sleep(200);
      }
    }
    await t.sleep(walking ? 500 : 2000);
    if (x === -27) {
      await t.ev("__p.tap('baaivogel2')");
      await t.sleep(500);
      if (!(await t.ev("__p.toy('baaivogels').flights"))) throw Error('Bird did not fly');
    }
    if (x === -19) {
      await t.ev("__p.tap('baaislak')");
      await t.sleep(500);
      if (!(await t.ev("__p.toy('baaislak').hides"))) throw Error('Snail did not hide');
    }
    await t.shot(`tmp-shots/a${x}-${z}.png`);
  }
}
