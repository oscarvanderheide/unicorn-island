// The paper works on the candy island (game/paperworks.js): she and her baby walk through the paint, a finger on the roll wraps
// up who stands on the sheet, and their paper flies to the party table.       ONLY=works|bear node cdp.mjs tests/t-paper-paperworks.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    part = process.env.ONLY || process.env.PART || 'works',
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  let bad = 0;
  const ok = (c, s) => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'FAIL', s);
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const point = part === 'bear' ? 'all three things on the party table' : 'the town, the doors open';
  ok(await t.ev(`__p.storyPoint('Candy island: ${point}')`), point);
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(2500);
  const P = await t.ev(`__p.places('regenboog')`),
    ox = P.paint[0] + 4,
    oz = P.paint[1] - 0.2, // (the palette's middle)
    at = (x, z) => t.ev(`__p.placeAt(${ox + x}, ${oz + z})`),
    to = async (x, z, s = 1600) => {
      await t.ev(`__p.walkTo(${ox + x}, ${oz + z})`);
      await t.sleep(s);
    },
    toy = () => t.ev(`__p.toy('verf')`),
    pic = n => t.shot(`tmp-shots/paperworks-${n}.png`);
  if (part === 'works') {
    await at(-3.3, 1.3);
    await t.sleep(3000);
    await pic('0-start');
    await to(-2.4, 1.0);
    for (const [x, z] of [
      [-0.4, 0.8],
      [1.0, 0.2],
      [-0.6, -0.6],
      [-2.4, -1.0],
      [-0.8, 0.1],
      [0.5, 0.8]
    ])
      await to(x, z);
    await t.sleep(1200);
    const a = await toy();
    console.log(JSON.stringify(a));
    ok(a.onSheet >= 8, `prints on the sheet (${a.onSheet})`);
    ok(a.hooves > 0, `the baby leaves hooves (${a.hooves})`);
    await pic('1-prints');
    await t.ev(`__p.tap('papierrol')`);
    await t.sleep(450);
    await pic('2-folds');
    await t.sleep(1600);
    const b = await toy();
    console.log(JSON.stringify(b));
    ok(b.wrapped.length >= 2, `wrapped up: ${b.wrapped}`);
    ok(b.onSheet <= 2, 'a clean sheet');
    ok(b.paper >= 4, `paper for the table (${b.paper} prints)`);
    await pic('3-wrapped');
    await to(-1.0, 0.6, 1800);
    await pic('4-walks');
    await t.sleep(9000);
    const c = await toy();
    ok(!c.wrapped.includes('girl'), `she bursts out by herself (still: ${c.wrapped})`);
    await pic('5-out');
    await t.ev(`__p.placeAt(...__p.places('regenboog').square)`);
    await t.sleep(3500);
    await pic('6-square');
  }
  if (part === 'bear') {
    await t.ev(`__p.placeAt(...__p.places('regenboog').square)`);
    await t.sleep(2500);
    await pic('7-table');
    await t.ev(`__p.placeAt(...__p.places('regenboog').bear)`);
    for (let i = 0; i < 60 && !(await t.ev(`__p.toy('vouwtaart').wrapped`)); i++) await t.sleep(300);
    ok(await t.ev(`__p.toy('vouwtaart').wrapped`), 'the bear has wrapped the star');
    await t.sleep(1500);
    await pic('8-parcel');
  }
  console.log('errors', JSON.stringify(await t.ev('window.__errs || []')));
  console.log(bad ? `${bad} FAILED` : 'all ok');
}
