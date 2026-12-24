// The nest on the meadow's mountain as a film (Oscar, 2026-12-17): the camera up the last wall stays on her, the egg in
// the nest starts a film that holds her there while the sun is tapped to bed, her sister climbs up the last wall and down
// it again, and the camera glides (no cut) from the hug to the stars. Stills: tmp-shots/nf-*.png
//   SERVE=8841 PORT=9441 node cdp.mjs tests/t-paper-nestfilm.mjs   (ONLY=climb|film)
export default async function (t) {
  const port = process.env.SERVE || 8765, only = process.env.ONLY || '';
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  const shot = n => t.shot(`tmp-shots/nf-${n}.png`);
  const clickAt = async (x, y, z) => { const [sx, sy] = await t.ev(`__p.point(${x}, ${y}, ${z})`); await t.click(sx, sy); };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const point = async name => { await t.go(`http://127.0.0.1:${port}/game/?test`); for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), name); await t.sleep(4000); };
  if (!only || only === 'climb') {
    await point('The meadow: the egg to the nest on the hill');
    const w = await t.ev(`__p.places('wei')`);
    await t.ev(`__p.placeAt(${w.climb[0]}, ${w.climb[1]})`); await t.sleep(2500);
    for (const i of [1, 2, 3, 4]) {
      await t.ev(`__p.tap('klimwand${i}')`);
      if (i === 4) for (let k = 0; k < 6; k++) { await t.sleep(500); await shot(`climb3-${k}`); }
      await until(`__p.info().girl[2] > ${[3.1, 6.3, 9.3, 12.1][i - 1]} && !__p.info().playing`, 20);
    }
    for (let k = 0; k < 3; k++) { await t.sleep(700); await shot(`top-${k}`); }
  }
  if (!only || only === 'film') {
    await point('The mountain: the egg up to the nest on the top');
    const nest = () => t.ev(`__p.toy('nest')`);
    { const n = (await nest()).nestAt; await clickAt(n[0], n[1] + .1, n[2]); }
    ok(await until(`__p.toy('nest').inNest`, 8), 'the egg hops in');
    await t.sleep(600);
    ok(await t.ev('__p.info().playing'), 'a film holds her');
    const at0 = await t.ev('__p.info().girl');
    await t.click(120, 260); await t.sleep(1500);
    const at1 = await t.ev('__p.info().girl');
    ok(Math.hypot(at1[0] - at0[0], at1[1] - at0[1]) < 0.05, 'a tap away does not move her');
    await t.sleep(1500); await shot('sun');
    for (let i = 0; i < 3; i++) { const sa = (await nest()).sunAt; await clickAt(...sa); await t.sleep(2200); await shot('tap-' + i); }
    ok((await nest()).taps === 3, 'three taps on the sun, in the film');
    ok(await until(`__p.toy('nest').hatching`, 14), 'night: it hatches');
    for (const a of [1.2, 1.8, 2.4, 3.0, 4, 6]) { await until(`__p.toy('nest').t >= ${a}`, 30); await shot('sis-' + a); }
    for (const a of [20, 24, 30]) { await until(`__p.toy('nest').t >= ${a}`, 30); await shot('hug-' + a); }
    ok(await until(`__p.toy('summit').going`, 20), 'then the stars');
    for (let k = 0; k < 8; k++) { await shot('glide-' + k); await t.sleep(400); }
    for (const a of [6, 14]) { await until(`__p.toy('summit').t >= ${a}`, 30); await shot('stars-' + a); }
    ok(await until(`!__p.toy('summit').going`, 30), 'over');
    for (let k = 0; k < 14; k++) { await t.sleep(700); await shot('after-' + k); }
    ok(await until(`__p.toy('nest').waits`, 10), 'her sister waits by the slide');
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
