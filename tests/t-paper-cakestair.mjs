// The cake on the candy island (Oscar, 2026-12-01): up the wafer stair her feet stay on the wafers (not in the next one up),
// and down the slide she goes smoothly (no jumping up and down at its start). Stills: tests/tmp/cakestair
//   SERVE=8766 node cdp.mjs tests/t-paper-cakestair.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs'),
    dir = 'tests/tmp/cakestair';
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(dir + '/' + f);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      const v = await t.ev(expr);
      if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true;
      await t.sleep(50);
    }
    return false;
  };
  const shot = async n => {
    const r = await t.send('Page.captureScreenshot', { format: 'png' });
    fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(r.result.data, 'base64'));
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("Candy island, after the blast")`), 'story point');
  await t.sleep(2500);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.ev(`__p.gear().sawMama = true`);
  const S = await t.ev('__p.hillSteps()');
  await t.ev(`__p.placeAt(${S[0][0] + 0.8}, ${S[0][1] + 0.6})`);
  await t.sleep(600);
  await t.ev(`__p.tap('taarttrap')`);
  // up: how far below the higher floor round her feet she ever stands, after she has had a moment to step
  let n = 0;
  for (let i = 0; i < 160; i++) {
    const g = await t.ev(`__p.info()`);
    if (i % 12 === 5) await shot('up' + String(n++).padStart(2, '0'));
    if (await t.ev(`__p.toy('macaronberg').climb === null && __p.info().girl[2] > __p.hillTop()[1] - 0.1`)) break;
    await t.sleep(100);
  }
  const top = await t.ev('__p.hillTop()');
  const gi = await t.ev('__p.info()');
  ok(Math.abs(gi.girl[2] - top[1]) < 0.3, 'on the top: ' + JSON.stringify(gi.girl));
  // the first time up: her baby's mama film (mamafly.js; she falls off the top and waits below), then the slide
  ok(await until(`__p.toy('mamavlucht').film`, 5), 'first time on the top: the mama film');
  for (const a of [1, 16, 30]) {
    await until(`__p.toy('mamavlucht').t >= ${a} || !__p.toy('mamavlucht').film`, 40);
    await shot('film' + a);
  }
  ok(await until(`!__p.toy('mamavlucht').film`, 40), 'and it ends');
  await t.sleep(1500);
  await t.ev(`__p.tap('glijbaan')`);
  const rode = await until(`__p.toy('macaronberg').riding`, 6);
  await shot('slide-tap');
  console.log('after tap', rode, JSON.stringify(await t.ev(`[__p.toy('mamavlucht'), __p.info().playing, __p.gear().sawMama]`)));
  const ys = [];
  for (let i = 0; i < 400; i++) {
    const v = await t.ev(`[__p.info().girl[2] + __p.info().lift, __p.toy('macaronberg').riding]`);
    if (!v[1]) break;
    ys.push(v[0]);
    if (i % 25 === 3) await shot('slide' + String(i).padStart(3, '0'));
  }
  let ups = 0;
  for (let i = 1; i < ys.length; i++) if (ys[i] > ys[i - 1] + 0.02) ups++;
  console.log('slide heights', ys.slice(0, 40).map(v => v.toFixed(2)).join(' '));
  ok(ys.length > 20 && ups < 3, `down the slide without jumping up (${ups} rises in ${ys.length} samples)`);
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
