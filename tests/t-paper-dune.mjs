// The beach's way in (docs/islands/strand-dune-plan.md): from the bridge's gap she walks the fishing jetty, climbs the
// stair over the big dune, sees the beach and the sea from the lookout, and goes down onto the sand. Shoots each beat at
// 750 x 313 (Oscar's phone lying down), and walks back over the dune to the jetty.
//   SERVE=<port> PORT=<cdp> LONG=1 LIMIT=1500 node cdp.mjs tests/t-paper-dune.mjs   (BACK=0: only the way in; STEP=back: only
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
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  await wait('!!window.__p', 30);
  await t.ev(`__p.storyPoint('The gap in the beach bridge: the baby leaps it')`);
  await t.sleep(1500);
  await wait('!!window.__p', 20);
  await t.sleep(2500);
  const P = await t.ev(`__p.places('strand')`);
  const info = () => t.ev('__p.info()');
  // Tap the actual boards on screen. Walking directly to world coordinates misses blocked taps.
  const [ox, oz] = [P.north[0], P.square[1] + 1.3];
  const go = async (name, destination = name) => {
    // (destination: a place, or a spot in the set's measure)
    const [x, z] = P[name] || [ox + name[0], oz + name[1]];
    const [tx, tz] = P[destination] || [ox + destination[0], oz + destination[1]];
    // (first the camera comes to rest: on a slow machine that takes a while)
    for (let k = 0, was = [0, 0]; k < 60; k++) {
      const now = await t.ev(`__p.screenOf(${x},0,${z})`);
      if (k > 2 && Math.hypot(now[0] - was[0], now[1] - was[1]) < 1.5) break;
      was = now;
      await t.sleep(400);
    }
    const [u, v] = await t.ev(`__p.screenOf(${x},${name[2] > 0 ? name[2] : `__p.dbg.heightAt(${x},${z}) ?? 0`},${z})`);
    assert.ok(u > 0 && u < 750 && v > 0 && v < 310, name + ' is off screen at ' + [u, v]);
    await t.click(u, v);
    assert.ok(
      await wait(`((a)=>Math.hypot(a[0]-${tx},a[1]-${tz})<0.7)(__p.info().girl)`, 100),
      'could not tap to ' + name + ', she is at ' + (await info()).girl
    );
    await t.sleep(1800);
    const i = await info();
    console.log(
      name,
      i.shot,
      i.girl.map(v => +v.toFixed(2))
    );
    return i;
  };
  const walk = async (...places) => {
    for (const p of places) await go(p);
  };
  let n = 0;
  const shot = async name => {
    n++;
    await t.shot(`tmp-shots/dune-${String(n).padStart(2, '0')}-${name}.png`);
  };
  let over;
  const back = async () => {
    await walk([-5, -1.9], [-11, -1.7]);
    await over();
  };
  over = async () => {
    await go([-15, -1.7], 'lookout');
    await shot('back-top');
    await go([-22, -1.7], 'view');
    await shot('back-view');
    await go([-26.3, -4, 2.8], [-24.5, -11.9]);
    await shot('back-jetty');
    await walk([-22.8, -12.4], [-20.5, -12.25], [-17, -12.25], [-13, -12.25], 'steiger', [-5, -12.25], [-2, -12.25], 'start');
    await shot('back-bridge');
  };
  if (process.env.STEP === 'back') {
    await t.ev(`__p.placeAt(${P.foot[0]},${P.foot[1]})`);
    await t.sleep(2500);
    return over();
  }
  // STEP=dune: from the crabber on (the rest of the jetty, the stair, the view); a slow machine does the way in parts
  if (process.env.STEP === 'dune') {
    await t.ev(`__p.placeAt(${P.steiger[0]},${P.steiger[1]})`);
    await t.sleep(4000);
    await walk([-13, -12.25], [-17, -12.25], [-20.5, -12.25], [-24, -12.25]);
    await go([-24.5, -8.5], 'view');
    await shot('open-sea');
    assert.equal((await go([-22.4, -3.6, 3], 'lookout')).shot, 'uitzicht', 'the lookout has its own shot');
    await shot('the-view');
    await go([-17.6, -1.7], 'foot');
    return shot('down');
  }
  await shot('bridge');
  assert.equal((await info()).shot, 'brug-zuid');
  const [u, v] = await t.ev(`__p.screenOf(${ox},-0.12,${oz - 14.2})`);
  await t.click(u, v);
  assert.ok(await wait("__p.toy('kloof').crossings===1"));
  await t.sleep(1500);
  await shot('landed');
  await go('start');
  await shot('jetty');
  await walk([-3, -12.25], [-6, -12.25], 'steiger');
  await shot('fishers');
  // the jetty's folk: the boy pulls up a crab; the fisherwoman's fish is taken by the gull (waiting on what they do: the
  // game's clock runs slow in a software-drawn headless Chrome)
  await t.ev(`__p.tap('krabber')`);
  await wait(`__p.toy('krabber').mode === 'one1'`, 20);
  await shot('a-crab');
  for (let k = 0; k < 2; k++) {
    await wait(`!__p.toy('krabber').mode`, 30);
    await t.ev(`__p.tap('krabber')`);
  }
  await wait(`!__p.toy('krabber').mode`, 30);
  await t.ev(`__p.tap('krabber')`);
  await wait(`__p.toy('krabber').mode === 'out4'`, 30);
  await shot('crabs-leave');
  console.log('crabber', JSON.stringify(await t.ev(`__p.toy('krabber')`)));
await walk([-13, -12.25], [-17, -12.25], [-20.5, -12.25], [-24, -12.25]);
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
  await go([-24.5, -8.5], 'view');
  await shot('open-sea');
  const top = await go([-22.4, -3.6, 3], 'lookout');
  assert.equal(top.shot, 'uitzicht', 'the lookout has its own shot');
  await shot('the-view');
  await go([-17.6, -1.7], 'foot');
  await shot('down');
  await walk([-7, -1.9], [-3, -1.9]);
  const beach = await go('square');
  assert.equal(beach.set, 'strand');
  await shot('the-beach');
  if (process.env.BACK !== '0') await back();
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 5)));
}
