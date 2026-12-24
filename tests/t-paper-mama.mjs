// Candy island, the first time (Oscar, 2026-12-02): on the cake's top she lifts the star, her mama opens her wings in the sky (2026-12-22, t-paper-loststar.mjs); her baby is so
// excited, looks up, leaps off the top, paddles in the air, hangs there, looks down, looks at us, and drops to the lawn (the
// first film ends); the cake folds up under the girls, and she goes to her baby: she thinks of a helicopter, the girls think ...
// aha ... one bubble over both of them, the witch on her broom (the second film). The parrot takes the oar only after that.
// Stills: tests/tmp/mama      SERVE=8766 node cdp.mjs tests/t-paper-mama.mjs     (AT=..., AT2=... seconds into each film;
// TAP=1: the second film from a tap on her instead of coming near)
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs'),
    dir = 'tests/tmp/mama';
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
  const film = () => t.ev(`__p.toy('mamavlucht')`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint("Candy island: the town, the doors open")`), 'story point');
  await t.sleep(2500);
  for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  // up on the cake: the gummy bear lifts the three of them on, and it opens a layer at a time
  const cake = () => t.ev(`__p.toy('vouwtaart')`);
  await t.ev(`__p.placeAt(...__p.places('regenboog').bear)`);
  ok(await until(`__p.toy('vouwtaart').found`, 10), 'close by the bear: found');
  await t.sleep(1800);
  await shot('0-found');
  await t.ev(`__p.tap('gombeer')`);
  ok(await until(`__p.toy('vouwtaart').ph === 'hop'`, 15), 'they hop on');
  await t.sleep(900);
  await shot('0-hop');
  for (let i = 1; i <= 4; i++) {
    await until(`__p.toy('vouwtaart').open >= ${i}`, 10);
    await t.sleep(700);
    await shot('0-open' + i);
  }
  ok(await until(`__p.toy('mamavlucht').film`, 15), 'on the top the first film starts');
  // the first film
  for (const a of (process.env.AT || '2.8,12,21,23,25,27,28.1,29.8,30.8,31.9,33.05,34.2,35.7')
    .split(',')
    .map(Number)) {
    await until(`__p.toy('mamavlucht').t >= ${a} || !__p.toy('mamavlucht').film`, 60);
    await shot('a' + String(a).padStart(5, '0'));
  }
  ok(await until(`!__p.toy('mamavlucht').film`, 90), 'the first film ends');
  let m = await film();
  ok(m.fell && m.parked && !m.seen, 'she fell and waits on the lawn; not seen yet: ' + JSON.stringify(m));
  const uni = (await t.ev('__p.info()')).uni;
  ok(Math.hypot(uni[0] - m.land[0], uni[1] - m.land[1]) < 0.2, 'she is where she landed: ' + JSON.stringify(uni));
  // down: the cake folds up under the two of them
  ok((await cake()).state === 'fold', 'the cake folds');
  for (let i = 0; i < 5; i++) {
    await t.sleep(1300);
    await shot('b0-down' + i);
  }
  ok(await until(`__p.toy('vouwtaart').state === 'flat' && !__p.info().playing`, 15), 'flat again, and she can walk');
  await t.sleep(1200);
  await shot('b1-lawn');
  const u2 = (await t.ev('__p.info()')).uni;
  ok(Math.hypot(u2[0] - m.land[0], u2[1] - m.land[1]) < 0.2, 'her baby stayed where she fell: ' + JSON.stringify(u2));
  // the parrot does not take the oar yet (she is put beside the boat at its jetty, and back)
  const girlAt = (x, z) =>
    t.ev(`__p.watch('excuse', 2); (g => { g.x = ${x}; g.z = ${z}; })(__p.dbg.figures.find(f => f.name === 'girl'))`);
  const back = (await t.ev('__p.info()')).girl,
    stand = (await t.ev(`__p.toy('boot')`)).stands[1];
  await girlAt(stand[0], stand[1]);
  await t.sleep(4000);
  ok(!(await t.ev(`__p.toy('papegaairiem').mode`)), 'at the boat: the parrot does not come yet');
  ok(!(await film()).film2, 'and the second film has not started');
  await girlAt(back[0], back[1]);
  await t.sleep(1000);
  // a tap on her from afar, then somewhere else before she gets there: no film, and later coming near still starts it
  await t.ev(`__p.tap('unicorn')`);
  await t.sleep(400);
  await t.ev(`__p.walkTo(${back[0] - 2}, ${back[1] + 0.5})`);
  await t.sleep(3500);
  ok(!(await film()).film2, 'sent elsewhere on her way: no second film');
  // to her baby: the second film
  if (process.env.TAP) {
    await t.ev(`__p.tap('unicorn')`);
  } else await t.ev(`__p.walkTo(${m.girlSpot[0] - 0.4}, ${m.girlSpot[1] + 0.3})`);
  ok(await until(`__p.toy('mamavlucht').film2`, 15), 'near her: the second film');
  for (const a of (process.env.AT2 || '0.5,2,3.5,5.5,7.5,9,11,12.8,13.6,14.8,16,18,20.4').split(',').map(Number)) {
    await until(`__p.toy('mamavlucht').t2 >= ${a} || !__p.toy('mamavlucht').film2`, 30);
    await shot('c' + String(a).padStart(4, '0'));
  }
  ok(await until(`!__p.toy('mamavlucht').film2`, 30), 'it ends');
  m = await film();
  ok(m.seen && !m.parked, 'seen: ' + JSON.stringify(m));
  await t.sleep(1500);
  await shot('d0-after');
  // now the parrot takes the oar
  await girlAt(stand[0], stand[1]);
  ok(await until(`__p.toy('papegaairiem').mode`, 15), 'at the boat: the parrot comes for the oar now');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
