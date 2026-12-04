// Rain (rain.js, weather.js): the sky button is day and evening only; the little cloud rains when tapped, a shower comes by
// itself on an island now and then, and ends with a rainbow; puddles fill; she splashes in one,
// bigger the higher she comes down from; walking through splashes a little. A shot beside every puddle at 750 x 313 (and
// a small copy, -s.png, for the eye), to look for things running into each other.
//   SERVE=8766 node cdp.mjs tests/t-paper-rain.mjs        ONLY=sky|cloud|weather|splash|look   SETS=dorp,bos (for look)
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
    // the sky button is day and evening only (weather.js lets it rain)
    await load('&set=dorp');
    await t.ev(`__p.evening(false)`);
    const icons = [];
    for (let i = 0; i < 3; i++) {
      await t.ev(`document.getElementById('sky').click()`);
      await t.sleep(300);
      icons.push((await st()).icon);
    }
    ok(icons.join() === 'moon,sun,moon', `the button goes evening, day, evening (${icons})`);
    ok((await st()).rain < 0.01, 'and it never rains from it');
  }
  if (!only || only === 'cloud') {
    // the little grey cloud: let down near her, a finger on it, and a shower; it ends with a rainbow
    await load('&set=dorp');
    await t.ev(`__p.evening(false)`);
    await t.ev(`__p.weather('cloud')`);
    await t.sleep(6000);
    let w = await t.ev(`__p.weather()`);
    ok(w.cloud.shown && w.cloud.k > 0.9, `the little cloud hangs there (${w.cloud.k.toFixed(2)})`);
    const [cx, cy] = w.screen;
    ok(cx > 40 && cx < 710 && cy > 20 && cy < 200, `in the picture, above her (${cx.toFixed(0)}, ${cy.toFixed(0)})`);
    await t.shot('tmp-shots/rain-cloud.png');
    await t.click(cx, cy);
    await t.sleep(6000);
    w = await t.ev(`__p.weather()`);
    ok(w.shower > 0 && w.rain > 0.9, `a finger on it and it rains (${w.shower.toFixed(0)} s left)`);
    await t.shot('tmp-shots/rain-cloud-wet.png');
    await t.ev(`__p.weather('clear')`);
    await t.ev(`__p.weather('rain', 2)`);
    await t.sleep(8000);
    const s2 = await st();
    ok(
      s2.rainbow > 0.5 && s2.wet > 0.1 && s2.rain < 0.1,
      `after a shower: a rainbow, the puddles still there (${s2.rainbow.toFixed(2)}, ${s2.wet.toFixed(2)})`
    );
    await t.shot('tmp-shots/rain-rainbow.png');
  }
  if (!only || only === 'weather') {
    // by itself: coming onto an island throws the dice (here loaded so it always comes up rain, then the cloud)
    await load('&set=dorp');
    await t.ev(`__p.evening(false)`);
    await t.ev(`__p.weather('auto', true); window.__r = Math.random; Math.random = () => 0.01`);
    const places = await t.ev(`__p.places('wei')`);
    const p0 = Object.values(places)[0];
    await t.ev(`__p.placeAt(${p0[0]}, ${p0[1]})`);
    let w;
    for (let i = 0; i < 30 && !((w = await t.ev(`__p.weather()`)).shower > 0); i++) await t.sleep(1000);
    ok(w.shower > 0, 'on the meadow a shower starts by itself, after a while');
    await t.ev(`__p.weather('clear')`);
    const d0 = Object.values(await t.ev(`__p.places('dorp')`))[0];
    await t.ev(`__p.placeAt(${d0[0]}, ${d0[1]})`);
    for (let i = 0; i < 25 && !(w = await t.ev(`__p.weather()`)).cloud.on; i++) await t.sleep(1000);
    ok(w.cloud.on && !(w.shower > 0), 'the next visit no shower (never two in a row), but the little cloud comes');
    await t.ev(`__p.evening(true)`);
    await t.sleep(3000);
    w = await t.ev(`__p.weather()`);
    ok(!w.cloud.on, 'in the evening it goes');
    await t.ev(`Math.random = window.__r`);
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
