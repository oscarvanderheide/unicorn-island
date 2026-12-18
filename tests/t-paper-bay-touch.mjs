export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=regenboog&watch');
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(4300);
  const [x, z] = await t.ev("__p.places('regenboog').bow");
  await t.ev("__p.placeAt(...__p.places('regenboog').bow)");
  await t.sleep(2000);
  for (const [name, X, Y, Z, ms] of [
    ['rabbit', -5.8, 1.52, 13.08, 2060],
    ['door', -3.68, 1.04, 12.42, 3100],
    ['bear', 17.47, 0.53, 9.42, 2000],
    ['lift', 19.99, 1.2, 10.18, 6850],
    ['dance', 8.1, 3.54, 5.55, 10500],
    ['up', 5.25, 2.4, 2.29, 6700]
  ]) {
    await t.shot('tmp-shots/touch-' + name + '.png');
    const [u, v] = await t.ev('__p.point(' + (x + 11.39 + X) + ',' + Y + ',' + (z - 14.96 + Z) + ')');
    console.log(name, u, v);
    await t.click(u, v);
    await t.sleep(ms);
    for (let j = 0; j < 90 && (await t.ev('__p.info().playing')); j++) await t.sleep(200);
    const [girl, bay, dances] = await t.ev("[__p.info().girl,__p.toy('bellen'),__p.toy('kinderen').rounds]");
    const ok = {
      rabbit: bay.stage === 1,
      door: girl[0] > x + 24,
      bear: bay.stage === 2,
      lift: bay.trips === 1,
      dance: dances === 1,
      up: girl[2] > 3
    };
    if (!ok[name]) throw Error('Missed ' + name + ' at ' + girl);
  }
  await t.shot('tmp-shots/touch-top.png');
  console.log(t.logs.slice(-4));
}
