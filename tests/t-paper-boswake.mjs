// The forest asleep and the harpist's strings (boswake.js; docs/islands/bos-harp-plan.md): from the story point at the
// forest's landing, by real taps where they matter. She is closed in the glade by three sleepy trees; coming near the
// harpist plays his film; the three strings of the first game (the west leaf pile, the glade's west corner, the hollow
// log) are found and given; the waking plays and waits for three taps on the trees' bells, each tree going up in
// sparkles; then the forest is awake, she walks out to the beech, and a reload keeps it so.
//   SERVE=<port> PORT=<cdp> node cdp.mjs tests/t-paper-boswake.mjs
//   STEP=look   only the first look (the closed glade, at 750 x 313)
//   SAVE=1      also reload with a string in her hand and after one given (the saves)
import assert from 'node:assert/strict';

export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.STEP || '';
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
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
  // the sleepy trees, from in front of them
  const [gx, gz] = [s.trees[1][0], s.trees[1][1]];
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
  if (only === 'edge') {
    await t.ev(`__p.gear({ forestAwake: true })`);
    await t.sleep(800);
    const pl = await t.ev(`__p.places('bos')`);
    for (const n of ['crossing', 'witch', 'grot', 'oak'].filter(n => pl[n]))
      ok(await t.ev(`__p.canReach(${pl[n][0]}, ${pl[n][1]})`), 'awake, she can reach ' + n);
    return;
  }

  // the harpist: she comes near him and his film plays
  const [sx, sz] = s.spot;
  await t.ev(`__p.walkTo(${sx - 0.6}, ${sz + 0.4})`);
  await wait(`document.body.classList.contains('cinema')`, 15);
  ok(await t.ev(`document.body.classList.contains('cinema')`), 'coming near the harpist plays his film');
  await t.sleep(5500);
  await t.shot('tmp-shots/boswake-2-dream.png');
  await t.sleep(3800);
  await t.shot('tmp-shots/boswake-3-blown.png');
  await wait(`!document.body.classList.contains('cinema')`, 20);
  s = await st();
  ok(s.heard, 'after his film the strings can be found');

  // 1 the west leaf pile: she walks through it
  const [px, pz] = s.pile;
  await t.ev(`__p.placeAt(${px + 0.1}, ${pz - 2.0})`);
  await t.sleep(1500);
  await t.ev(`__p.walkTo(${px + 0.1}, ${pz + 0.8})`);
  await t.sleep(3000);
  s = await st();
  ok(s.found.includes(1), 'kicking the west pile finds a string ' + JSON.stringify(s.places));
  await t.shot('tmp-shots/boswake-4-pile.png');
  // she picks it up by walking over it, and carries it to him
  const str = s.places.find(q => q[0] === 1);
  if (str) {
    const p = await tapAt(str[2], 0.1, str[3]);
    await wait(`__p.toy('boswakker').held !== null`, 8);
  }
  s = await st();
  ok(s.held !== null, 'she picks the string up');
  await t.shot('tmp-shots/boswake-5-carry.png');
  if (process.env.SAVE) {
    await t.ev('location.reload()');
    await t.sleep(1500);
    await wait('!!window.__p', 20);
    await t.sleep(2500);
    s = await st();
    ok(s.found.includes(1) && s.held === null, 'reloaded with a string in her hand: it lies where it was found ' + JSON.stringify(s.places));
    const q = s.places.find(q => q[0] === 1);
    await t.ev(`__p.placeAt(${q[2] + 0.9}, ${q[3] + 0.6})`);
    await t.sleep(1500);
    await tapAt(q[2], 0.1, q[3]);
    await wait(`__p.toy('boswakker').held !== null`, 10);
  }
  // she taps him: she walks up and gives it
  const give = async () => t.ev(`__p.tap('harpist')`);
  const tied0 = s.tied;
  console.log('tap harpist ->', JSON.stringify(await give()));
  await wait(`__p.toy('boswakker').tied > ${tied0}`, 15);
  s = await st();
  ok(s.tied === tied0 + 1, 'he has the first string ' + s.tied);
  await t.sleep(1000);
  await t.shot('tmp-shots/boswake-6-tied1.png');
  await wait(`!document.body.classList.contains('cinema')`, 20);
  if (process.env.SAVE) {
    await t.ev('location.reload()');
    await t.sleep(1500);
    await wait('!!window.__p', 20);
    await t.sleep(2500);
    s = await st();
    ok(s.tied === 1 && s.asleep, 'reloaded after one given: still one tied, still asleep');
  }

  // 3 the glade's west corner: she walks there
  const [cx, cz] = s.hides[3];
  await t.ev(`__p.walkTo(${cx + 0.8}, ${cz + 0.6})`);
  await wait(`__p.toy('boswakker').found.includes(3)`, 15);
  s = await st();
  ok(s.found.includes(3), 'the west corner shows its string ' + JSON.stringify(s.places));
  await t.shot('tmp-shots/boswake-7-corner.png');
  let q = s.places.find(q => q[0] === 3);
  if (q) await tapAt(q[2], 0.1, q[3]);
  console.log('string at', JSON.stringify(q));
  await wait(`__p.toy('boswakker').held !== null`, 10);
  console.log('tap harpist ->', JSON.stringify(await give()));
  await wait(`__p.toy('boswakker').tied > 1`, 20);
  await t.sleep(4000);
  await t.shot('tmp-shots/boswake-8-tied2.png');
  await wait(`!document.body.classList.contains('cinema')`, 20);
  s = await st();
  ok(s.tied === 2, 'he has the second string');

  // 5 the hollow log: a tap on it rolls it, and the string slides out
  await t.ev(`__p.placeAt(${s.log[0] - 1.2}, ${s.log[1] + 0.9})`);
  await t.sleep(1800);
  console.log('tap log ->', JSON.stringify(await tapAt(s.log[0] - 0.1, 0.2, s.log[1])));
  await t.sleep(1800);
  s = await st();
  ok(s.found.includes(5), 'the hollow log shows its string ' + JSON.stringify(s.places));
  await t.shot('tmp-shots/boswake-9-log.png');
  q = s.places.find(q => q[0] === 5);
  if (q) await tapAt(q[2], 0.1, q[3]);
  await wait(`__p.toy('boswakker').held !== null`, 10);
  console.log('tap harpist ->', JSON.stringify(await give()));
  await wait(`!!__p.toy('boswakker').waking`, 20);
  s = await st();
  ok(!!s.waking, 'the third string starts the waking');
  for (let k = 0; k < 6; k++) {
    await t.sleep(2500);
    await t.shot(`tmp-shots/boswake-w${k}.png`);
  }
  await wait(`(__p.toy('boswakker').waking || {}).phase === 3`, 20);
  s = await st();
  ok(s.waking && s.waking.phase === 3, 'the trees\' bells wait for her taps');
  for (let i = 0; i < 3; i++) {
    s = await st();
    const b = s.bells[i];
    const p = await tapAt(b[0], b[1] + 0.25, b[2]);
    await t.sleep(1200);
    console.log('bell', i, 'at', JSON.stringify(p), 'taps', JSON.stringify((await st()).waking));
    await t.shot(`tmp-shots/boswake-bell${i}.png`);
  }
  for (let k = 0; k < 6; k++) {
    await t.sleep(2200);
    await t.shot(`tmp-shots/boswake-x${k}.png`);
  }
  await wait(`__p.toy('boswakker').asleep === false && !document.body.classList.contains('cinema')`, 25);
  s = await st();
  ok(!s.asleep && !s.waking, 'the forest is awake');
  ok(s.trees.every(q => q[2] === 'gone'), 'the sleepy trees are gone ' + JSON.stringify(s.trees));
  // out where they stood, to the beech
  await t.ev(`__p.walkTo(${beech[0]}, ${beech[1]})`);
  await t.sleep(7000);
  g = await her();
  ok(Math.hypot(g[0] - beech[0], g[1] - beech[1]) < 1.5, `she walks out where they stood to the beech (${g[0].toFixed(2)}, ${g[1].toFixed(2)})`);
  await t.shot('tmp-shots/boswake-z-out.png');
  await t.ev('location.reload()');
  await t.sleep(1500);
  await wait('!!window.__p', 20);
  await t.sleep(2500);
  s = await st();
  ok(!s.asleep, 'after a reload it is still awake');
}
