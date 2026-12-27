//   SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-boswake.mjs
//   STEP=look   only the first look (the closed glade, at 750 x 313)
//   STEP=walk   walking up to him starts his film
//   STEP=save   one string, a reload, still there;  STEP=old   a save from when three toadstools were enough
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
  // no film on arriving: she walks about the glade (Oscar: "it should only start when talking to harp player")
  await t.sleep(4000);
  await t.shot('tmp-shots/boswake-0-lure.png');
  s = await st();
  ok(!s.film && !s.heard, 'no film before she goes to him ' + JSON.stringify([s.film, s.heard]));
  {
    const pl = await t.ev(`__p.places('bos')`);
    await t.ev(`__p.walkTo(${pl.start[0] + 3}, ${pl.start[1] - 1})`);
    await t.sleep(3000);
    ok(!(await st()).film, 'walking about the glade, still no film');
  }
  // a tap on him (STEP=walk: walking up to him): she walks to him and the film begins
  if (only === 'walk') await t.ev(`__p.walkTo(${s.harpist[0] - 0.4}, ${s.harpist[1] + 1.9})`);
  else await tapAt(s.harpist[0], 0.9, s.harpist[1]);
  assert(await wait("__p.toy('boswakker').film === 'intro'", 10), 'a tap on him starts his film');
  // (the sleepy pines as the film looks at them: shots through the glide to them, for the flicker)
  for (let k = 0; k < 8; k++) {
    await t.sleep(k ? 450 : 3300);
    await t.shot(`tmp-shots/boswake-intro-${k}.png`);
  }
  assert(await wait("__p.toy('boswakker').heard", 20));
  if (only === 'walk') return;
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
  await t.ev(`__p.placeAt(${hx}, ${hz + 3.45})`);
  await t.sleep(2000);
  await t.shot('tmp-shots/boswake-ring.png');
  assert.equal((await st()).tied, 0);
  for (let k = 0; k < 3; k++) {
    await tapAt(hx, 0.45, hz);
    await t.sleep(350);
  }
  assert.deepEqual((await st()).melody, []);
  if (only === 'old') {
    // An old save keeps its first three strings. Two more complete the harp.
    await t.ev(`__p.toyDo('boswakker', 'setMelody', [1, 2, 2, 3, 9])`);
    await t.ev('location.reload()');
    await t.sleep(1500);
    assert(await wait("!!window.__p && __p.toy('boswakker')?.tied === 3", 35), 'the old save has three tied');
    assert.deepEqual((await st()).melody, [1, 2, 3]);
    await t.sleep(1500);
    const c = (await st()).caps[3];
    await tapAt(c[0], 0.42, c[1]);
    await t.sleep(850);
    const pink = (await st()).caps[4];
    await tapAt(pink[0], 0.42, pink[1]);
    assert(await wait("__p.toy('boswakker').film === 'finale'", 6), 'the fifth brings the waking');
    return;
  }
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
  for (const i of [1, 1, 4, 2, 3, 5]) {
    const [x,z] = s.caps[i-1];
    await tapAt(x, 0.42, z);
    await t.sleep(850);
    assert.equal((await st()).melody.at(-1), i);
    if (i !== 5) assert.equal(await t.ev("document.body.classList.contains('cinema')"), false, 'no film before the fifth');
  }
  assert.deepEqual((await st()).melody, [1,4,2,3,5]);
  assert(await wait("__p.toy('boswakker').film === 'finale'", 4));
  assert(await wait("__music().solo === 'harp' && __music().loaded.includes('harp') && __music().vol === 0", 6),
    'the fifth string starts the solo and silences the island');
  // the finale, as it goes: he plays, the music flies to the pines, they stand up, the bluebells open
  for (const [k, secs] of [[0, 2000], [1, 3200], [2, 3000], [3, 3000], [4, 3000]]) {
    await t.sleep(secs);
    await t.shot(`tmp-shots/boswake-waking-${k}.png`);
  }
  await wait(`__p.toy('boswakker').asleep === false && !document.body.classList.contains('cinema')`, 25);
  s = await st();
  ok(!s.asleep && !s.waking, 'the forest is awake');
  ok(s.trees.every(q => q[2] === 'asleep') && !s.wall, 'the way is open, and the pines sleep on until she comes ' + JSON.stringify(s.trees));
  const pl2 = await t.ev(`__p.places('bos')`);
  ok(Math.abs(s.harpist[0] - pl2.concert[0]) < 0.6 && pl2.concert[1] - s.harpist[1] > 2.4 && pl2.concert[1] - s.harpist[1] < 3.6, 'the harpist sits by the fairy ring ' + JSON.stringify(s.harpist));
  await t.shot('tmp-shots/boswake-y-open.png');
  // out where they stood, to the beech
  await t.ev(`__p.walkTo(${beech[0]}, ${beech[1]})`);
  await wait(`(() => { const g = __p.info().girl; return Math.hypot(g[0] - ${beech[0]}, g[1] - ${beech[1]}) < 1.5 })()`, 30);
  g = await her();
  ok(Math.hypot(g[0] - beech[0], g[1] - beech[1]) < 1.5, `she walks out between the pines to the beech (${g[0].toFixed(2)}, ${g[1].toFixed(2)})`);
  ok((await st()).lane.pairs.every(q => q !== 'asleep'), 'the lane\'s pines stood up as she came by');
  await t.shot('tmp-shots/boswake-z-out.png');
  // back to the harpist in his seat: a tap and he plays, she sits, the animals come and sit
  await t.ev(`__p.walkTo(${pl2.concert[0]}, ${pl2.concert[1]})`);
  await wait(`(() => { const g = __p.info(); return Math.hypot(g.girl[0] - ${pl2.concert[0]}, g.girl[1] - ${pl2.concert[1]}) < 0.6 })()`, 40);
  await t.ev(`__p.tap('harpist')`);
  await wait(`__p.toy('harpist').sitting`, 10);
  ok((await t.ev(`__p.toy('harpist')`)).sitting, 'a tap on him: she sits and he plays');
  assert(await wait("__music().solo === 'harp'", 4), 'sitting with the animals plays the recording');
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
  ok(s.lane.pairs.every(q => q === 'awake'), 'and so is the lane');
}
