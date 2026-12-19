// The candy town's kick scooter by the south wall (Oscar 2026-12-18): a click on it, she hops on; a
// finger held on the paving steers her round; a click on her, off
const O = [135.049, 53.53];
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1200);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.ev(`__p.speed(${process.env.SPEED || 1})`);
  await t.sleep(3000);
  let fails = 0;
  const ok = (c, what) => {
    console.log((c ? 'ok   ' : 'FAIL ') + what);
    if (!c) fails++;
  };
  const waitFor = async (js, secs) => {
    for (let i = 0; i < secs * 4; i++) {
      if (await t.ev(js)) return true;
      await t.sleep(250);
    }
    return false;
  };
  await t.ev(`__p.placeAt(${O[0] - 6}, ${O[1] + 23.5})`);
  await t.sleep(2500);
  await t.shot('tmp-shots/sc-0.png');
  const p = await t.ev(`__p.screenOf(${O[0] - 8.55}, 0.45, ${O[1] + 25.1})`);
  await t.click(p[0], p[1]);
  ok(await waitFor(`__p.toy('step').riding === 'ride'`, 10), 'a click on the scooter: she hops on');
  // Hold on opposite sides of the screen, even as the camera moves.

  for (const [i, q] of [
    [1, [675, 140]],
    [2, [80, 153]],
    [3, [670, 155]]
  ]) {
    await t.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: q[0], y: q[1], button: 'left', clickCount: 1 });
    const sign = i === 2 ? -1 : 1;
    const start = await t.ev("__p.toy('step').at[0]");
    ok(await waitFor(`(__p.toy('step').at[0] - ${start}) * ${sign} > 1.6`, 3), 'rides toward the finger');
    const ride = await t.ev("__p.toy('step')");

    if (i === 1) ok(ride.speed > 4, 'a quick kick takes her past walking speed');
    await t.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: q[0],
      y: q[1],
      button: 'left',
      clickCount: 1
    });
    await t.shot(`tmp-shots/sc-${i}.png`);
    console.log('  rode to', JSON.stringify(await t.ev(`__p.toy('step')`)));
  }

  const g = (await t.ev('__p.info()')).girl;
  const h = await t.ev(`__p.screenOf(${g[0]}, 0.6, ${g[1]})`);
  await t.click(h[0], h[1]);
  ok(await waitFor(`!__p.toy('step').riding && !__p.info().playing`, 6), 'a click on her: she hops off');
  console.log(fails ? `${fails} failed` : 'all good');
}
