// SERVE=8894 node cdp.mjs tests/t-paper-sleep.mjs
// Measure the main thread at the same resolution, after the initial drawing queue, in both orders.
import assert from 'node:assert/strict';
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 1470, height: 900, deviceScaleFactor: 2, mobile: false });
  await t.send('Performance.enable');
  const metrics = async () => Object.fromEntries((await t.send('Performance.getMetrics')).result.metrics.map(m => [m.name, m.value]));
  for (const sleep of [0, 1, 1, 0]) {
    await t.go(`http://127.0.0.1:${port}/game/?set=dorp&fps&px=3&sleep=${sleep}`);
    for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(200);
    await t.sleep(9000);
    const s = await t.ev('__p.stats()');
    assert.equal(s.sleeping.length > 0, !!sleep);
    assert(!s.sleeping.includes(s.set));
    const paused = await t.ev('__p.dbg.figures.filter(f => !f.g.matrixWorldAutoUpdate).length');
    assert.equal(paused > 0, !!sleep);
    const a = await metrics();
    const frames = await t.ev(`new Promise(resolve => {
      const gaps = [];
      requestAnimationFrame(start => {
        let last = start;
        requestAnimationFrame(function next(now) {
          gaps.push(now - last);
          last = now;
          if (now - start < 6000) requestAnimationFrame(next);
          else resolve(gaps);
        });
      });
    })`);
    const b = await metrics();
    const perFrame = key => +((b[key] - a[key]) * 1000 / frames.length).toFixed(3);
    console.log({ sleep, asleep: s.sleeping.length, paused, draws: s.calls, frames: frames.length,
      scriptMs: perFrame('ScriptDuration'), taskMs: perFrame('TaskDuration'),
      late: frames.filter(x => x > 20).length, maxMs: Math.round(Math.max(...frames)) });
    if (sleep) {
      assert(s.sleeping.includes('wei'));
      for (const name of ['wei', 'dorp']) {
        await t.ev(`__p.placeAt(...__p.places('${name}').start)`);
        await t.sleep(1000);
        const here = await t.ev('__p.stats()');
        assert.equal(here.set, name);
        assert(!here.sleeping.includes(name));
        assert.equal(await t.ev('__p.dbg.set.figs.every(f => f.g.matrixWorldAutoUpdate)'), true);
      }
    }
  }
}
