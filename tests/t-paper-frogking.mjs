// The frog king's fountain on the castle's court (game/frogfountain.js): how it stands, three taps, the crown on the jet
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (x, s) => { for (let i = 0; i < s * 10; i++) { if ((await t.ev(x)) === true) return true; await t.sleep(100); } return false; };
  const shot = n => t.shot(`tmp-shots/frog-${n}.png`), st = () => t.ev(`__p.toy('kikkerkoning')`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`); await until('!!window.__p', 20);
  await t.ev(`__p.storyPoint('The castle island: up in the court')`); await t.sleep(2500); await until('!!window.__p', 20); await t.sleep(1000);
  await t.ev(`document.getElementById('devbar') && (document.getElementById('devbar').style.display = 'none')`);
  const p = await t.ev(`__p.places('kasteel')`), c = [p.stairs[0], p.stairs[1] - 2.4],
    put = async (dx, dz) => { await t.ev(`__p.placeAt(${c[0] + dx}, ${c[1] + dz})`); await t.sleep(2400); },
    me = async () => { const g = (await t.ev('__p.info()')).girl; return [g[0] - c[0], g[1] - c[1]]; };
  if ((process.env.ONLY || 'taps') === 'taps') {
    await put(1.5, 1.7); await shot('court');
    const tap = async () => { const [x, y] = await t.ev(`__p.point(${c[0]}, 4.0, ${c[1] + 0.25})`); await t.click(x, y); };
    await tap(); ok(await until(`__p.toy('kikkerkoning').full === 1`, 4), 'a tap: his cheeks swell'); await t.sleep(700); await shot('1');
    await tap(); ok(await until(`__p.toy('kikkerkoning').full === 2`, 4), 'the next: enormous'); await t.sleep(700); await shot('2');
    const q = await me(); ok(Math.abs(Math.abs(q[0]) - 1.8) < 0.5, 'she still stands beside the pool ' + q.map(v => v.toFixed(1)));
    await tap(); ok(await until(`__p.toy('kikkerkoning').full === 3`, 4), 'the third: out it comes'); await t.sleep(450); await shot('3');
    ok(await until(`__p.toy('kikkerkoning').full === 0 && __p.toy('kikkerkoning').crown === 0`, 8), 'the crown is back on his head');
  } else {
    // round it: with the stick straight at it, by a tap on the far side, and how much of her he hides behind him
    for (const dx of [0, 0.15, -0.4]) {
      await put(dx, 2.6); await t.ev(`__p.keys(['w'])`); await t.sleep(2600); await t.ev('__p.keys([])');
      const q = await me(); ok(q[1] < -1.2, `stick straight up from ${dx}: she comes past it ${q.map(v => v.toFixed(1))}`); await shot('stick' + dx);
    }
    for (const [n, dz] of [['a', -1.3], ['b', -2.4], ['c', -3.8]]) { await put(0, dz); await shot('behind-' + n); }
    await put(0, 2.6); await t.ev(`__p.walkTo(${c[0]}, ${c[1] - 3})`); await t.sleep(1200); await shot('round'); await t.sleep(2200);
    const q = await me(); ok(Math.hypot(q[0], q[1] + 3) < 0.6, 'sent to the bridge she walks round it ' + q.map(v => v.toFixed(1)));
  }
}
