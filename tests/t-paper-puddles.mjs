// Wading through a puddle in the rain (rain.js): stepping in throws up paper drops and rings, wet prints follow her out,
// flossing in it splashes at every swing, and the forest's leaves float on it (leafpile.js). Shots in tmp-shots/pud-*.png.
// SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-puddles.mjs
import assert from 'node:assert/strict';

export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?set=bos&test&v=' + Date.now());
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const r = await t.ev('__p.rain(true, true)');
  // (the puddle a few steps up from the bridge, by the entrance's leaf piles)
  const p = r.pools.find(q => q.set === 'bos' && Math.abs(q.x - 9.28) < 0.1);
  const st = () => t.ev('__p.rainStats()');
  await t.ev(`__p.placeAt(${p.x - 1.6}, ${p.z + 0.1})`);
  await t.sleep(2000);
  const s0 = await st();
  await t.ev(`__p.walkTo(${p.x + 1.8}, ${p.z + 0.1})`);
  await t.sleep(650);
  await t.shot('tmp-shots/pud-wade.png');
  await t.sleep(1800);
  await t.shot('tmp-shots/pud-prints.png');
  const s1 = await st();
  console.log('drops', s1.drops - s0.drops, 'prints and spots', s1.prints - s0.prints);
  assert(s1.drops - s0.drops > 20, 'wading throws up drops');
  assert(s1.prints - s0.prints > 4, 'wet prints and spots after');
  await t.ev(`__p.placeAt(${p.x}, ${p.z})`);
  await t.sleep(2000);
  const [gx, gz] = (await t.ev('__p.info()')).girl;
  // (low on her skirt: her unicorn stands just behind her)
  const [sx, sy] = await t.ev(`__p.point(${gx}, 0.22, ${gz})`);
  for (let i = 0; i < 3; i++) {
    await t.click(sx, sy);
    await t.sleep(250);
  }
  await t.sleep(300);
  await t.shot('tmp-shots/pud-floss.png');
  await t.sleep(1500);
  const s2 = await st();
  console.log('floss splashes', s2.swings - s1.swings);
  assert(s2.swings > s1.swings, 'flossing in the puddle splashes');
  await t.ev(`__p.placeAt(${p.x + 1.8}, ${p.z + 0.9})`);
  await t.sleep(1500);
  await t.ev(`__p.toyDo('bladeren', 'drop', 1, ${p.x}, ${p.z}, 5)`);
  await t.sleep(3500);
  await t.shot('tmp-shots/pud-float.png');
  const afloat = (await t.ev("__p.toy('bladeren')")).afloat;
  console.log('leaves afloat', afloat);
  assert(afloat >= 3, 'leaves float on the puddle');
  await t.ev('__p.rain(false, true)');
  await t.sleep(1000);
  assert.equal((await t.ev("__p.toy('bladeren')")).afloat, 0, 'dried up: the leaves lie on the ground');
  console.log('ok   puddles');
}
