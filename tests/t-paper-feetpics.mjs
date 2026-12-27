// (a trial) the forest's open area before and after: ?feet
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  for (const [n, q] of [['before', ''], ['after', '&feet']]) {
    await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=bos&test' + q);
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    const [x, z] = await t.ev("__p.places('bos').crossing");
    await t.ev(`__p.placeAt(${x + 1.2},${z + 0.2})`);
    await t.sleep(4000);
    await t.shot(`tmp-shots/feet-${n}.png`);
  }
}
