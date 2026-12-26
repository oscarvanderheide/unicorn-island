// Do the boards adrift by the broken bridge flicker? Frames in a row of the water beside it, first standing still, then
// with the camera moving (she walks along the jetty), as strips.   TAG=after SPEED=1 node cdp.mjs tests/t-strand-planks-still.mjs
export default async function (t) {
  const fs = await import('node:fs'),
    tag = process.env.TAG || 'now';
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.ev(`__p.storyPoint('The gap in the beach bridge: the baby leaps it')`);
  await t.sleep(2500);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  await t.sleep(2000);
  await t.shot(`tmp-shots/${tag}-north.png`);
  const p = await t.ev(`__p.places('strand')`);
  await t.ev(`__p.placeAt(${p.lip[0] - 1.8}, ${p.lip[1] + 0.9})`);
  await t.sleep(3500);
  await t.shot(`tmp-shots/${tag}-south.png`);
  const strip = async (name, n) => {
    for (let i = 0; i < n; i++) {
      const [x, y] = await t.ev(`__p.screenOf(${p.lip[0]}, -0.5, ${p.lip[1] - 1.6})`);
      const r = await t.send('Page.captureScreenshot', {
        format: 'png',
        clip: { x: x - 60, y: y - 50, width: 170, height: 100, scale: 1.5 }
      });
      fs.writeFileSync(`tmp-shots/${tag}-${name}${i}.png`, Buffer.from(r.result.data, 'base64'));
    }
  };
  await strip('still', 6);
  await t.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'ArrowLeft', code: 'ArrowLeft' });
  await strip('move', 6);
  await t.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'ArrowLeft', code: 'ArrowLeft' });
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
