// The beach's way in (docs/islands/strand-dune-plan.md): from the bridge's gap she walks the fishing jetty, climbs the
// stair over the big dune, sees the beach and the sea from the lookout, and goes down onto the sand. Shoots each beat at
// 750 x 313 (Oscar's phone lying down), and walks back over the dune to the jetty.
//   SERVE=<port> PORT=<cdp> LIMIT=1500 node cdp.mjs tests/t-paper-dune.mjs   (BACK=0: only the way in; STEP=back: only
//   the way back, from the beach to the bridge)
import assert from 'node:assert/strict';

export default async function (t) {
  const port = process.env.SERVE || 8765;
  const wait = async (expr, secs = 20) => {
    for (let k = 0; k < secs * 5; k++) {
      if (await t.ev(expr)) return true;
      await t.sleep(200);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  await wait('!!window.__p', 30);
  await t.ev(`__p.storyPoint('The gap in the beach bridge: the baby leaps it')`);
  await t.sleep(1500);
  await wait('!!window.__p', 20);
  await t.sleep(2500);
  const P = await t.ev(`__p.places('strand')`);
  const info = () => t.ev('__p.info()');
  const near = async ([x, z], d = 0.6) => {
    const g = (await info()).girl;
    return Math.hypot(g[0] - x, g[1] - z) < d;
  };
  // walk to a named place (the game's own way-finding, as a tap would), then let the camera settle
  const go = async (name, settle = 3.5) => {
    const [x, z] = P[name];
    await t.ev(`__p.walkTo(${x}, ${z})`);
    for (let k = 0; k < 150 && !(await near([x, z])); k++) {
      await t.sleep(200);
      if (k % 25 === 24 && !(await t.ev('__p.info().playing'))) await t.ev(`__p.walkTo(${x}, ${z})`);
    }
    await t.sleep(settle * 1000);
    const i = await info();
    console.log(name, 'shot', i.shot, 'her', i.girl.map(v => +v.toFixed(2)).join(', '), 'h', i.h && +i.h.toFixed(2));
    return i;
  };
  let n = 0;
  const shot = async name => {
    n++;
    await t.shot(`tmp-shots/dune-${String(n).padStart(2, '0')}-${name}.png`);
  };
  console.log('places', JSON.stringify({ lip: P.lip, start: P.start, stair: P.stair, lookout: P.lookout, foot: P.foot }));
  if (process.env.STEP === 'back') {
    // only the way back: from the beach over the dune to the jetty and onto the bridge
    await t.ev(`__p.placeAt(${P.square[0]}, ${P.square[1]})`);
    await t.sleep(3000);
    await go('foot', 2);
    await go('lookout', 4);
    await shot('back-top');
    await go('stair', 2.5);
    await shot('back-stair');
    await go('steiger', 3);
    await shot('back-jetty');
    await go('lip', 2);
    await shot('back-bridge');
    console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
    return;
  }
  await shot('bridge');
  // over the gap: walking into the lip, the baby leaps it with her on its back
  await go('lip', 1);
  await wait('!__p.info().playing', 15);
  await t.sleep(1500);
  await shot('landed');
  await go('start');
  await shot('jetty');
  await go('steiger');
  await shot('fishers');
  // the jetty's folk: the boy pulls up a crab; the fisherwoman's fish is taken by the gull (waiting on what they do: the
  // game's clock runs slow in a software-drawn headless Chrome)
  await t.ev(`__p.tap('krabber')`);
  await wait(`__p.toy('krabber').frame === 2`, 20);
  await shot('a-crab');
  await t.ev(`__p.tap('visvrouw')`);
  await wait(`__p.toy('visvrouw').mode === 'fish'`, 30);
  await t.sleep(300);
  await shot('her-fish');
  await wait(`__p.toy('visvrouw').gull === 'away'`, 30);
  await t.sleep(400);
  await shot('the-gull');
  const vs = await t.ev(`__p.toy('visvrouw')`);
  console.log('fisherwoman', JSON.stringify(vs));
  assert.ok(vs.stolen >= 1, 'the gull took her fish');
  for (let k = 0; k < 2; k++) {
    await wait(`!__p.toy('krabber').mode`, 30);
    await t.ev(`__p.tap('krabber')`);
  }
  await wait(`!__p.toy('krabber').mode`, 30);
  await t.ev(`__p.tap('krabber')`);
  await wait(`__p.toy('krabber').frame === 3`, 20);
  await shot('tips-bucket');
  console.log('crabber', JSON.stringify(await t.ev(`__p.toy('krabber')`)));
  await go('stair', 2.5);
  await shot('climbing');
  const top = await go('lookout', 6);
  assert.equal(top.shot, 'uitzicht', 'the lookout has its own shot');
  await shot('the-view');
  await go('foot', 4);
  await shot('down');
  const beach = await go('square', 3);
  assert.equal(beach.set, 'strand');
  await shot('the-beach');
  if (process.env.BACK !== '0') {
    await go('foot', 3);
    await go('lookout', 4);
    await shot('back-top');
    await go('steiger', 3);
    await shot('back-jetty');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
}
