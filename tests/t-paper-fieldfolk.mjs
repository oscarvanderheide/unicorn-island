// Look back from the corn, then walk in from the bridge and try the field and the football.
import assert from 'node:assert/strict';
export default async function (t) {
  const wait = async (expr, seconds = 15) => {
    for (let i = 0; i < seconds * 5; i++) {
      if (await t.ev(expr)) return true;
      await t.sleep(200);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go('http://127.0.0.1:' + process.env.SERVE + '/game/?test');
  assert.ok(await wait('!!window.__p'));
  await t.ev("__p.storyPoint('The meadow: the egg to the nest on the hill')");
  await t.sleep(2000);
  assert.ok(await wait("window.__p && __p.info().set==='wei'"));
  const places = await t.ev("__p.places('wei')");
  const shot = name => t.shot('tmp-shots/field-' + name + '.png');
  const put = async ([x, z]) => {
    await t.ev('__p.placeAt(' + x + ',' + z + ')');
    await t.sleep(3000);
  };
  await t.sleep(3000);
  await shot('start');
  const [x, z] = places.landing;
  await put([x - 2.5, z]);
  await shot('bridge');
  await t.ev('__p.walkTo(' + places.start.join(',') + ')');
  assert.ok(await wait('Math.abs(__p.info().girl[0]-' + places.start[0] + ')<0.35', 40));
  await t.sleep(2000);
  await shot('arrival');
  await put(places.farmer);
  await shot('farmer');
  await t.ev("__p.tap('boer')");
  assert.ok(await wait("__p.hop('boer')>0", 3));
  await put(places.football);
  await shot('players');
  await t.ev("__p.tap('voetbal')");
  const samples = [];
  for (let i = 0; i < 32; i++) {
    samples.push(await t.ev("__p.screen('voetbal')"));
    await t.sleep(150);
  }
  const span = i => Math.max(...samples.map(s => s[i])) - Math.min(...samples.map(s => s[i]));
  console.log('ball travel', span(0), span(1));
  assert.ok(span(0) > 125 && span(1) > 47, 'a high pass across the lawn');
}
