// The village pond's secret: not for swimming (Oscar, 2026-12-22). Without the snorkel she only thinks of it; with it she
// leaps from the bank and comes up with a boot (a fish jumps out), a frog on her head, a rubber duckling that stays.
//   SERVE=8795 node cdp.mjs tests/t-paper-pond.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs'); fs.mkdirSync('tmp-shots', { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { if (await t.ev(expr) === true) return true; await t.sleep(50); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  await t.ev(`__p.gear({ snorkel: false })`);
  const [sx, sz] = await t.ev(`(() => { const s = __p.toy('eend1').at; return [s[0] + 2.6, s[1] + 2.4]; })()`);
  await t.ev(`__p.placeAt(${sx}, ${sz})`); await t.sleep(2500);
  await t.ev(`__p.tap('vijverduik')`);
  ok(await until(`__p.toy('vijver').wishing`, 8), 'without the snorkel she thinks of it');
  ok(await t.ev(`__p.toy('vijver').dives === 0`), 'and does not dive');
  await t.ev(`__p.gear({ snorkel: true, crown: true })`); await t.sleep(3200); // (the crown had: the pond's small finds)
  await t.shot('tmp-shots/pond-0.png');
  for (const [i, kind] of [[1, 'laars'], [2, 'kikker'], [3, 'badeendje']]) {
    await t.ev(`__p.tap('vijverduik')`);
    ok(await until(`__p.toy('vijver').diving && __p.toy('vijver').kind === '${kind}'`, 8), `dive ${i}: she leaps to the ring and goes under`);
    await t.sleep(1400); await t.shot(`tmp-shots/pond-${i}a-under.png`);
    await t.sleep(1700); await t.shot(`tmp-shots/pond-${i}b-up.png`);
    await t.sleep(1000); await t.shot(`tmp-shots/pond-${i}c.png`);
    ok(await until(`!__p.toy('vijver').diving`, 9), `dive ${i}: up with the ${kind}, and over`);
    await t.sleep(800);
  }
  ok(await t.ev(`__p.toy('vijver').floating`), 'the rubber duckling stays on the pond');
  await t.sleep(2500); await t.shot('tmp-shots/pond-4-duckling.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
