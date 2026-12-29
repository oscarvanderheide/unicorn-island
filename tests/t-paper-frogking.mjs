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
  const p = await t.ev(`__p.places('kasteel')`), c = p.court;
  await t.ev(`__p.placeAt(${c[0]}, ${c[1] + 1.6})`); await t.sleep(3000); await shot('court');
  await t.ev(`__p.placeAt(${c[0] - 3}, ${c[1] + 2.2})`); await t.sleep(3000); await shot('near');
  const tap = async () => { const [x, y] = await t.ev(`__p.point(${c[0] - 4.8}, 4.0, ${c[1] + 0.25})`); await t.click(x, y); };
  await tap(); ok(await until(`__p.toy('kikkerkoning').full === 1`, 4), 'a tap: his cheeks swell'); await t.sleep(700); await shot('1');
  await tap(); await t.sleep(80); await shot('1b'); ok(await until(`__p.toy('kikkerkoning').full === 2`, 4), 'the next: enormous'); await t.sleep(700); await shot('2'); { const q = (await t.ev('__p.info()')).girl; ok(Math.abs(q[0] - (c[0] - 4.8 + 1.8)) < 0.5, 'she still stands beside the pool ' + q.map(v => v.toFixed(1))); }
  await tap(); ok(await until(`__p.toy('kikkerkoning').full === 3`, 4), 'the third: out it comes'); await t.sleep(250); await shot('3'); await t.sleep(250); await shot('3b');
  ok(await until(`__p.toy('kikkerkoning').full === 0 && __p.toy('kikkerkoning').crown === 0`, 8), 'the crown is back on his head'); await t.sleep(300); await shot('4');
  console.log('state', JSON.stringify(await st()));
  await t.ev(`__p.walkTo(${c[0] - 9.5}, ${c[1] + 2.2})`); await t.sleep(4000);
  const g = (await t.ev('__p.info()')).girl; ok(Math.abs(g[0] - c[0] + 9.5) < 0.6, 'the path west is free'); await shot('west');
}
