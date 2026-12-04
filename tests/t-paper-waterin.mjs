// Into the water (Oscar, 2026-12-04): no snorkel needed for the meadow's pool (and the cave behind the fall) or the
// village pond; in the beach's bathing bay she walks in, deeper step by step, no hop, no splash.
//   SERVE=8828 PORT=9428 node cdp.mjs tests/t-paper-waterin.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      if ((await t.ev(expr)) === true) return true;
      await t.sleep(50);
    }
    return false;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?test&set=strand`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev('__p.open(); __p.gear({ snorkel: false })');

  // the bay: from the sand straight out, watching her hop and how deep she is each frame
  const b = await t.ev(`__p.places('strand')`);
  await t.ev(`__p.placeAt(${b.lagoon[0]}, ${b.lagoon[1] - 0.6})`);
  await t.sleep(2400);
  await t.ev(
    `window.__trace = []; (function f() { const i = __p.info(); window.__trace.push([i.hop, i.swimY]); if (window.__trace.length < 300) requestAnimationFrame(f); })()`
  );
  await t.ev(`__p.walkTo(${b.swim[0]}, ${b.swim[1] + 3})`);
  for (let i = 0; i < 8; i++) {
    await t.sleep(600);
    await t.shot(`tmp-shots/waterin-bay-${i}.png`);
  }
  ok(await until(`__p.toy('duiken').swimming`, 6), 'out in the bay she swims');
  const tr = await t.ev('window.__trace'),
    hop = Math.max(...tr.map(r => r[0])),
    sw = tr.map(r => r[1]);
  let jump = 0;
  for (let i = 1; i < sw.length; i++) jump = Math.max(jump, sw[i] - sw[i - 1]);
  ok(hop < 0.01, `no hop going in (highest ${hop.toFixed(3)})`);
  ok(
    Math.max(...sw) > 0.4 && jump < 0.06,
    `deeper step by step (to ${Math.max(...sw).toFixed(2)}, at most ${jump.toFixed(3)} a frame)`
  );
  console.log('info', JSON.stringify(await t.ev('__p.info()')));
  // back out
  await t.ev(`__p.walkTo(${b.lagoon[0]}, ${b.lagoon[1] - 0.6})`);
  ok(await until(`!__p.toy('duiken').swimming`, 10), 'and walks out again');
  await t.sleep(800);

  // the meadow's pool without the snorkel, and under the fall into the cave
  const w = await t.ev(`__p.places('wei')`),
    mid = [w.pool[0] + 4.1, w.pool[1] + 0.3];
  ok(await t.ev(`__p.canReach(${mid[0]}, ${mid[1]})`), 'without the snorkel the pool can be walked into');
  await t.ev(`__p.placeAt(${w.pool[0] - 0.6}, ${w.pool[1] + 1.4})`);
  await t.sleep(2400);
  await t.ev(`__p.walkTo(${mid[0]}, ${mid[1]})`);
  ok(await until(`__p.toy('duiken').swimming`, 8), 'she walks in, and swims');
  await t.sleep(1200);
  await t.shot('tmp-shots/waterin-pool.png');
  await t.ev(`__p.walkTo(${w.fall[0]}, ${w.fall[1] - 0.75})`);
  ok(await until(`__p.info().set === 'grot'`, 14), 'under the waterfall: in the cave');
  await t.sleep(1500);
  await t.shot('tmp-shots/waterin-cave.png');

  // the village pond, and its dive
  const d = await t.ev(`__p.places('dorp')`);
  await t.ev(`__p.placeAt(${d.pond[0]}, ${d.pond[1]})`);
  await t.sleep(2200);
  await t.ev(`__p.walkTo(${d.pond[0]}, ${d.pond[1] - 2.4})`);
  ok(await until(`__p.toy('duiken').swimming`, 6), 'the village pond: she swims');
  await t.sleep(900);
  await t.shot('tmp-shots/waterin-pond.png');
  await t.ev(`__p.tap('vijverduik')`);
  ok(await until(`__p.toy('vijver').diving`, 8), 'and dives for its secret, no snorkel');
  ok(await until(`!__p.toy('vijver').diving`, 10), 'and comes up');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
