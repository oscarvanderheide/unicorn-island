// Over the two needles between the mountain's second ledges with the arrow keys, both ways
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE}/game/?set=wei&test`);
  for (let i = 0; i < 240 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(2000);
  const at = () => t.ev('__p.info().girl.map(v => +v.toFixed(2))'),
    key = (type, k) => t.send('Input.dispatchKeyEvent', { type, key: k, code: k, windowsVirtualKeyCode: k === 'ArrowLeft' ? 37 : 39 });
  for (const [k, x, z, ok] of [['ArrowLeft', 63.4, -11.45, g => g[0] < 103.2], ['ArrowRight', 58.6, -11.6, g => g[0] > 106.9]]) {
    await t.ev(`__p.placeAt(${x + 44.15}, ${z + 1.53})`);
    await t.sleep(4000);
    await key('keyDown', k);
    let g, way = [], done = false;
    for (let i = 0; i < 24 && !done; i++) { await t.sleep(250); g = await at(); way.push(g[0] + '/' + g[2]); done = ok(g); }
    await key('keyUp', k);
    console.log(done && g[2] > 6 ? 'ok  ' : 'FAIL', k, way.join(' '));
  }
}
