// The meadow's rabbit hill: she walks up onto it, over a hole, and looks down holes, tapped with a finger
// (game/bunnyhill.js). Also from the hedge's side, not from her unicorn's back, and with a cob in her hands.
//   node cdp.mjs tests/t-wei-bunnies.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=wei`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  const ask = async n => JSON.parse(await t.ev(`JSON.stringify(__p.toy('${n}'))`)),
    hill = () => ask('konijnen'),
    { holes } = await hill(),
    brief = q => JSON.stringify([q.looks, q.joke, q.at]);
  const click = async i => {
    const [x, y, z] = holes[i],
      [sx, sy] = await t.ev(`__p.point(${x}, ${y + 0.03}, ${z})`);
    await t.click(sx, sy);
  };
  /** waits on the joke's own clock: a slow machine plays it slowly */
  const upTo = async (want, shot) => {
    for (let k = 0; k < 80; k++) {
      const q = await hill();
      if (q.joke === null || q.joke >= want) break;
      await t.sleep(100);
    }
    if (shot) await t.shot(`tmp-shots/hill-${shot}.png`);
    console.log(shot || 'wait', brief(await hill()));
  };
  const stand = async (x, z) => {
    await t.ev(`__p.watch('excuse', 2); __p.placeAt(${x}, ${z})`);
    await t.sleep(3500);
  };
  // from the hedge's side, by finger
  const [wx, , wz] = holes[0];
  await stand(wx - 0.7, wz + 1.5);
  await click(0);
  await t.sleep(1500);
  await upTo(2.5, 'watched');
  await upTo(2.95, 'diving');
  await upTo(5.5, 'nose');
  await upTo(99);
  // walking over a hole
  await t.ev(`__p.walkTo(${holes[1][0] + 1.0}, ${holes[1][2]})`);
  await t.sleep(3000);
  console.log('walked', brief(await hill()));
  // from her unicorn's back: nothing starts
  await t.ev('__p.mount()');
  await t.sleep(800);
  await click(1);
  await t.sleep(1000);
  console.log((await hill()).joke === null ? 'ok' : 'FAIL', 'riding: no look');
  await t.ev('__p.mount()');
  await t.sleep(800);
  // with a cob in her hands
  await t.ev(`__p.tap('kolf0')`);
  await t.sleep(5000);
  await stand(holes[1][0] + 1.3, holes[1][2] + 0.9);
  const before = await t.ev('__p.info().pose');
  await click(1);
  await t.sleep(1500);
  await upTo(2.0, 'cob');
  await upTo(99);
  console.log('pose before and after', before, await t.ev('__p.info().pose'));
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught/i.test(l)).slice(0, 3)));
}
