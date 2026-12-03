// Rain (rain.js): the sky button goes day -> evening -> rain -> day with a rainbow; puddles fill; she splashes in one,
// bigger the higher she comes down from; walking through splashes a little. A shot beside every puddle at 750 x 313 (and
// a small copy, -s.png, for the eye), to look for things running into each other.
//   SERVE=8766 node cdp.mjs tests/t-paper-rain.mjs        ONLY=sky|splash|look   SETS=dorp,bos (for look)
import { execSync } from 'child_process';
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '';
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const load = async (q = '') => {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${port}/paper/?test${q}`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    await t.sleep(2500);
  };
  const st = () => t.ev('__p.rainStats()');
  const girl = `__p.dbg.figures.find(f => f.name === 'girl')`;
  if (!only || only === 'sky') {
    await load('&set=dorp');
    await t.ev(`__p.evening(false)`);
    const icons = [];
    for (let i = 0; i < 3; i++) {
      await t.ev(`document.getElementById('sky').click()`);
      await t.sleep(300);
      icons.push((await st()).icon);
    }
    ok(icons.join() === 'moon,cloud,sun', `the button goes evening, rain, day (${icons})`);
    await t.ev(`document.getElementById('sky').click()`);
    await t.ev(`document.getElementById('sky').click()`);
    await t.sleep(6000);
    const s = await st();
    ok(s.rain > 0.9 && s.wet > 0.5, `it rains and the puddles fill (${s.rain.toFixed(2)}, ${s.wet.toFixed(2)})`);
    await t.shot('tmp-shots/rain-sky.png');
    await t.ev(`document.getElementById('sky').click()`);
    await t.sleep(5000);
    const s2 = await st();
    ok(
      s2.rainbow > 0.5 && s2.wet > 0.3,
      `after it: a rainbow, the puddles still there (${s2.rainbow.toFixed(2)}, ${s2.wet.toFixed(2)})`
    );
    await t.shot('tmp-shots/rain-rainbow.png');
  }
  if (!only || only === 'splash') {
    await load('&set=dorp');
    const r = await t.ev(`__p.rain(true, true)`);
    const p = r.pools[1];
    await t.ev(`__p.placeAt(${p.x}, ${p.z})`);
    await t.sleep(2000);
    await t.ev(`(${girl}).x = ${p.x}; (${girl}).z = ${p.z}`);
    const s0 = await st();
    await t.ev(`(${girl}).hopV = 3.2`);
    await t.sleep(1200);
    const s1 = await st();
    ok(s1.splashes === s0.splashes + 1, `a hop in the puddle splashes (size ${s1.last.toFixed(2)})`);
    await t.ev(`(${girl}).hopV = 8`);
    await t.sleep(350);
    await t.shot('tmp-shots/rain-jump.png');
    await t.sleep(1200);
    const s2 = await st();
    ok(
      s2.splashes === s1.splashes + 1 && s2.last > s1.last * 1.8,
      `a big jump: a bigger splash (${s2.last.toFixed(2)})`
    );
    await t.ev(`__p.placeAt(${p.x + 3}, ${p.z + 0.5})`);
    await t.sleep(1500);
    const s3 = await st();
    await t.ev(`(${girl}).hopV = 3.2`);
    await t.sleep(1200);
    ok((await st()).splashes === s3.splashes, 'a hop beside it: no splash');
  }
  if (!only || only === 'look') {
    for (const set of (process.env.SETS || 'dorp,bos,wei,strand,regenboog,kasteel').split(',')) {
      await load('&set=' + set);
      const r = await t.ev(`__p.rain(true, true)`);
      const near = r.pools.filter(p => p.set === set && p.y !== null);
      for (const [i, p] of near.entries()) {
        await t.ev(`__p.placeAt(${p.x - 1.7}, ${p.z + 0.9})`);
        await t.sleep(2600);
        const f = `tmp-shots/rain-${set}-${i}.png`;
        await t.shot(f);
        execSync(`sips -Z 750 ${f} --out ${f.replace('.png', '-s.png')}`, { stdio: 'ignore' });
      }
    }
  }
}
