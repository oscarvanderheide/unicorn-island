// Along the village's shore, at a phone's size: she stands on the sand at each spot.   AT=west,south node cdp.mjs tests/t-dorp-shore.mjs
const SPOTS = { bank2: [9.2, 15.6], beside: [-34.6, -1.6], southeastpt: [3.4, 28.2], corner: [15.6, 5], playshore: [-34.6, -8.2], mouth: [9.6, 13.2], heap: [-20.0, 11.9], post: [14.9, -6.4], bone: [16.7, -2.4], thrift: [-14.3, 20.2], bank: [9.6, 18.1], cove: [-16.6, 13.5], rock: [-20, 17.3], north: [-4, -18], northeast: [13.6, -8.8], east: [16.7, 0], southeast: [15, 7], creek: [8.6, 14], south: [-1, 29.4], mowwest: [-9, 25.4], mow: [-2, 25.6], moweast: [3.4, 24.6], southwest: [-14, 22.2], bay: [-16.0, 12.7], pondbank: [-16.8, 8.6], corner2: [-16.4, 10.2], pondside: [-24, 11], hutbridge: [-27.6, 6.6], west: [-33, 0.6], playground: [-35.8, -8], northwest: [-28, -15.4] };
export default async function (t) {
  const only = process.env.AT?.split(',');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=dorp`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  for (let i = 0; i < 40 && (await t.ev('__p.info().playing')); i++) await t.sleep(500);
  for (const [name, [x, z]] of Object.entries(SPOTS)) {
    if (only && !only.includes(name)) continue;
    await t.ev(`__p.placeAt(${x}, ${z})`);
    await t.sleep(1900);
    await t.shot(`tmp-shots/shore-${name}.png`);
    console.log(name, JSON.stringify(await t.ev('__p.info().girl.slice(0, 3)')));
  }
  // out over the stones by herself, from the sand to the broad rock
  if (!only || only.includes('rock')) {
    await t.ev('__p.placeAt(-16.7, 13.4)');
    await t.sleep(600);
    await t.ev('__p.walkTo(-20, 17.3)');
    await t.sleep(3500);
    console.log('walked to', JSON.stringify(await t.ev('__p.info().girl.slice(0, 3)')));
    await t.shot('tmp-shots/shore-walked.png');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
