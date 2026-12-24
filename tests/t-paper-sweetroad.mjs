// The bears' bakery on the candy island (game/sweetroad.js): in by its door, a real finger on the sweet and on each thing along the
// road, one eaten, and three out with her to the party table.      node cdp.mjs tests/t-paper-sweetroad.mjs     Stills: tests/tmp/bakery
export default async function (t) {
  const fs = await import('node:fs'),
    dir = 'tests/tmp/bakery';
  fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    shot = l => t.shot(`${dir}/${l}.png`);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint('Candy island: the town, the doors open')`), 'story point');
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(2500);
  await t.ev(`__p.placeAt(...__p.places('regenboog').square)`);
  await t.sleep(1200);
  await t.ev(`__p.tap('snoepwerk')`);
  let open = false;
  for (let i = 0; i < 60 && !open; i++) (open = await t.ev(`!!document.getElementById('sweetworks')`)), await t.sleep(200);
  ok(open, 'a tap on the bakery: she goes in');
  await t.ev(`import('/game/sweetroad.js').then(m => { window.__w = m.works; })`);
  const rests = async i => {
    let y = false;
    for (let n = 0; n < 80 && !y; n++)
      (y = await t.ev(`__w.balls.some(b => b.st === 'free' && Math.abs(b.x - __w.stops[${i}]) < 20 && b.still > 0.3)`)), await t.sleep(150);
    ok(y, 'the sweet lies in hollow ' + i);
    await t.sleep(700);
  };
  const on = async () => t.click(...(await t.ev('(b => [(b.x - __w.view.x) * __w.view.k, (b.y - __w.view.y) * __w.view.k])(__w.balls[0])')));
  for (const [i, x, y, name, wait, is] of [
    [0, 190, 120, 'chocolate', 700, 'b.choc > 0.3'],
    [1, 440, 60, 'oven', 1000, 'b.air > 0.4'],
    [2, 250, 120, 'sprinkles', 600, 'b.spr.length > 5']
  ]) {
    await rests(i);
    await t.click(x, y);
    await t.sleep(wait);
    await shot(`${i + 1}-${name}`);
    await t.sleep(1500);
    ok(await t.ev(`(b => ${is})(__w.balls[0])`), name);
    await on();
  }
  for (let n = 0; n < 80 && !(await t.ev('__w.balls.some(b => b.x > 2600 && b.still > 0.3)')); n++) await t.sleep(150);
  await shot('4-plate');
  await on();
  await t.sleep(2000);
  ok(await t.ev('__w.folk.some(f => f.ate)'), 'one is eaten');
  await shot('5-eaten');
  // three sweets lie on the plate: they go out with her
  await t.ev(`[[0.4, 0, 0, 1, 0], [0, 0.5, 0, 0, 1], [0, 0, 0.4, 0, 0.5]].forEach(([r, y, b, air, choc], i) => __w.drop({ x: 2620 + i * 80, paint: [r, y, b], air, choc }))`);
  await t.sleep(300);
  await t.click(719, 31);
  await t.sleep(500);
  ok(!(await t.ev(`!!document.getElementById('sweetworks')`)), 'out again by the x');
  await shot('6-outside');
  await t.sleep(900);
  await shot('7-sweets-fly');
  await t.sleep(2600);
  const table = await t.ev(`__p.toy('feesttafel')`);
  ok(table.sweets === 3 && !table.flying, 'her sweets lie on the party table: ' + JSON.stringify(table));
  console.log('outside', JSON.stringify(await t.ev(`__p.toy('snoepwerk')`)));
  await shot('8-on-the-table');
  // she walks on: what the sweets did goes on for a while, then only the colour is left
  await t.ev(`(P => __p.walkTo(P[0] + 1, P[1]))(__p.places('regenboog').table)`);
  await t.sleep(2500);
  await shot('9-by-the-table');
  await t.sleep(9000);
  const left = await t.ev(`__p.toy('snoepwerk')`);
  ok(left.baby?.tint && !left.baby.choc && left.baby.up < 0.02, 'only the colour is left: ' + JSON.stringify(left));
  await shot('10-only-colour');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
