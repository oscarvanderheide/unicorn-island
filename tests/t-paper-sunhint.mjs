// The sun on the meadow's mountain (Oscar, 2026-12-17): it hints it wants more taps (glows, nods off, sparkles), and a tap
// on it from a tier below brings her back up to the nest first, so the hatching is seen. Stills: tmp-shots/sun-*.png
//   SERVE=8813 PORT=9413 node cdp.mjs tests/t-paper-sunhint.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765;
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = n => t.shot(`tmp-shots/sun-${n}.png`);
  const clickAt = async (x, y, z) => { const [sx, sy] = await t.ev(`__p.point(${x}, ${y}, ${z})`); await t.click(sx, sy); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint('The mountain: the egg up to the nest on the top')`), 'story point'); await t.sleep(4000);
  const nest = () => t.ev(`__p.toy('nest')`);
  { const n = (await nest()).nestAt; await clickAt(n[0], n[1] + .1, n[2]); }
  ok(await until(`__p.toy('nest').inNest`, 8), 'the egg hops in'); await t.sleep(3500);
  { const sa = (await nest()).sunAt; await clickAt(...sa); } await t.sleep(1500);
  ok((await nest()).taps === 1, 'one tap: a yawn');
  // the hint: wait and catch a nod
  for (let i = 0; i < 14; i++) { await t.sleep(350); await shot('hint-' + i); }
  // (2026-12-17: the egg in the nest starts a film that holds her there, so she can no longer go down a wall meanwhile)
  await t.ev(`__p.tap('klimwand4')`); await t.sleep(2500);
  ok((await t.ev('__p.info().girl[2]')) > 5.3 && (await t.ev('__p.info().playing')), 'a tap on the wall: she stays by the nest');
  await t.ev(`__p.tap('zon')`);
  ok(await until(`__p.toy('nest').taps === 2`, 5), 'the second tap counts');
  ok((await t.ev('__p.info().girl[2]')) > 5.3, 'she is on the top');
  await shot('back-up');
  await t.sleep(1500);
  await t.ev(`__p.tap('zon')`); await t.sleep(400);
  ok((await nest()).taps === 3, 'third tap'); await t.sleep(1500); await shot('tucked');
  // try to walk off: she is held
  await t.click(100, 250); await t.sleep(1500);
  await shot('held');
  ok(await until(`__p.toy('nest').hatching`, 14), 'night: it hatches');
  for (const a of [3, 9, 12.3, 15.5]) { await until(`__p.toy('nest').t >= ${a}`, 30); await shot('hatch-' + a); }
}
