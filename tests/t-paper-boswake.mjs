//   SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-boswake.mjs
//   STEP=look   only the first look (the closed glade, at 750 x 313)
import assert from 'node:assert/strict';

export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.STEP || '';
  const ok = (c, m) => assert.ok(c, m);
  const wait = async (expr, secs = 20) => {
    for (let k = 0; k < secs * 5; k++) {
      if (await t.ev(expr)) return true;
      await t.sleep(200);
    }
    return false;
  };
  const open = async () => {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${port}/game/?test`);
    await wait('!!window.__p', 20);
  };
  const st = () => t.ev("__p.toy('boswakker')");
  const her = async () => (await t.ev('__p.info()')).girl;
  const tapAt = async (x, y, z) => {
    const p = await t.ev(`__p.point(${x}, ${y}, ${z})`);
    if (!p) return null;
    await t.click(p[0], p[1]);
    return p;
  };
  await open();
  await t.ev(`__p.storyPoint('The forest asleep: the harpist')`);
  await t.sleep(1500);
  await wait('!!window.__p', 20);
  await t.sleep(2500);
  let s = await st();
  console.log('state', JSON.stringify(s));
  ok(s.asleep, 'the forest is asleep at the story point');
  ok(s.inGlade, 'she is in the glade');
  await t.shot('tmp-shots/boswake-0-landing.png');
  assert(await wait("__p.toy('boswakker').film === 'intro'", 5));
  assert(await wait("__p.toy('boswakker').heard", 20));
  await t.sleep(1500);
  // the sleeping pines, from in front of them
  const [gx, gz] = [(s.trees[0][0] + s.trees[1][0]) / 2, (s.trees[0][1] + s.trees[1][1]) / 2];
  const beech = (await t.ev(`__p.places('bos')`)).crossing;
  await t.ev(`__p.placeAt(${gx + 1.2}, ${gz + 1.6})`);
  await t.sleep(2500);
  await t.shot('tmp-shots/boswake-1-gate.png');
  // she cannot walk through them
  await t.ev(`__p.walkTo(${beech[0]}, ${beech[1]})`);
  await t.sleep(4000);
  let g = await her();
  ok((await st()).inGlade, `the sleepy trees hold her (she is at ${g[0].toFixed(2)}, ${g[1].toFixed(2)})`);
  if (only === 'look') return;
  if (only === 'edge' || only === 'all') {
    // no way out of the glade but the gate while asleep: to the beech, a place west, a place east, the cave
    const pl = await t.ev(`__p.places('bos')`);
    const far = ['crossing', 'witch', 'grot', 'oak', 'picnic', 'hert', 'orchard'].filter(n => pl[n]);
    for (const n of far) ok(!(await t.ev(`__p.canReach(${pl[n][0]}, ${pl[n][1]})`)), 'asleep, she cannot reach ' + n);
  }
  const [hx, hz] = s.harpist;
  await t.ev(`__p.placeAt(${hx}, ${hz + 2.8})`);
  await t.sleep(2000);
  await t.shot('tmp-shots/boswake-ring.png');
  assert.equal((await st()).tied, 0);
  for (let k = 0; k < 3; k++) {
    await tapAt(hx, 0.45, hz);
    await t.sleep(350);
  }
  assert.deepEqual((await st()).melody, []);
  if (only === 'save') {
    await tapAt(s.caps[0][0], 0.42, s.caps[0][1]);
    await t.sleep(950);
    assert.deepEqual((await st()).melody, [1]);
    await t.ev('location.reload()');
    await t.sleep(1500);
    assert(await wait("!!window.__p && __p.toy('boswakker')?.tied === 1", 35));
    assert.deepEqual((await st()).melody, [1]);
    return;
  }
  for (const i of [1, 1, 4, 2]) {
    const [x,z] = s.caps[i-1];
    await tapAt(x, 0.42, z);
    await t.sleep(850);
    assert.equal((await st()).melody.at(-1), i);
    if (i !== 2) assert.equal(await t.ev("document.body.classList.contains('cinema')"), false);
  }
  assert.deepEqual((await st()).melody, [1,4,2]);
  assert(await wait("__p.toy('boswakker').film === 'finale'", 4));
  // the finale, as it goes: he plays, the music flies to the pines, they stand up, the bluebells open
  for (const [k, secs] of [[0, 2000], [1, 3200], [2, 3000], [3, 3000], [4, 3000]]) {
    await t.sleep(secs);
    await t.shot(`tmp-shots/boswake-waking-${k}.png`);
  }
  await wait(`__p.toy('boswakker').asleep === false && !document.body.classList.contains('cinema')`, 25);
  s = await st();
  ok(!s.asleep && !s.waking, 'the forest is awake');
  ok(s.trees.every(q => q[2] === 'awake') && !s.wall, 'the pines stand, the way is open ' + JSON.stringify(s.trees));
  const pl2 = await t.ev(`__p.places('bos')`);
  ok(Math.abs(s.harpist[0] - pl2.concert[0]) < 0.6 && pl2.concert[1] - s.harpist[1] > 2.4 && pl2.concert[1] - s.harpist[1] < 3.6, 'the harpist sits by the fairy ring ' + JSON.stringify(s.harpist));
  await t.shot('tmp-shots/boswake-y-open.png');
  // out where they stood, to the beech
  await t.ev(`__p.walkTo(${beech[0]}, ${beech[1]})`);
  await wait(`(() => { const g = __p.info().girl; return Math.hypot(g[0] - ${beech[0]}, g[1] - ${beech[1]}) < 1.5 })()`, 30);
  g = await her();
  ok(Math.hypot(g[0] - beech[0], g[1] - beech[1]) < 1.5, `she walks out between the pines to the beech (${g[0].toFixed(2)}, ${g[1].toFixed(2)})`);
  await t.shot('tmp-shots/boswake-z-out.png');
  // back to the harpist in his seat: a tap and he plays, she sits, the animals come and sit
  await t.ev(`__p.walkTo(${pl2.concert[0]}, ${pl2.concert[1]})`);
  await wait(`(() => { const g = __p.info(); return Math.hypot(g.girl[0] - ${pl2.concert[0]}, g.girl[1] - ${pl2.concert[1]}) < 0.6 })()`, 40);
  await t.ev(`__p.tap('harpist')`);
  await wait(`__p.toy('harpist').sitting`, 10);
  ok((await t.ev(`__p.toy('harpist')`)).sitting, 'a tap on him: she sits and he plays');
  // (guests counts the animals' groups, the boars one of them: six)
  await wait(`__p.toy('harpist').guests >= 6`, 45);
  const hs = await t.ev(`__p.toy('harpist')`);
  ok(hs.guests >= 6, `the animals come and sit (${hs.guests} of 6 groups) ${JSON.stringify(hs.who)}`);
  await t.shot('tmp-shots/boswake-z-concert.png');
  await t.ev('location.reload()');
  await t.sleep(1500);
  await wait('!!window.__p', 20);
  await t.sleep(2500);
  s = await st();
  ok(!s.asleep, 'after a reload it is still awake');
}
