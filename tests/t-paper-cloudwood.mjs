// The cloud wood on the candy island (docs/islands/regenboog-party-plan.md, step 5; game/cloudwood.js), once through with a real
// finger: a bud swells and comes along, a second one held too long bursts, six and she hangs, nine and the lamb hops on, balloons
// let go and down, its three fly to the party table.      node cdp.mjs tests/t-paper-cloudwood.mjs      Stills: tests/tmp/wood
export default async function (t) {
  const fs = await import('node:fs'),
    dir = 'tests/tmp/wood';
  fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    shot = l => t.shot(`${dir}/${l}.png`),
    q = () => t.ev(`__p.toy('wolkenbos')`),
    until = async (f, ms = 12000) => {
      for (const t0 = Date.now(); Date.now() - t0 < ms; await t.sleep(200)) if (f(await q())) return true;
      return false;
    },
    mouse = (type, x, y) =>
      t.send('Input.dispatchMouseEvent', {
        type,
        x,
        y,
        button: 'left',
        buttons: type === 'mouseReleased' ? 0 : 1,
        clickCount: 1
      }),
    seen = p => p[0] > 20 && p[0] < 730 && p[1] > 10 && p[1] < 300;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint('Candy island: the town, the doors open')`), 'story point');
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(2500);
  await t.ev(`__p.placeAt(...__p.places('regenboog').cloudwood)`);
  await t.sleep(3500);
  await shot('1-the-wood');
  let s = await q();
  const bud = s.buds.filter(b => b && seen(b.at))[0];
  ok(bud, 'a bud in the picture: ' + JSON.stringify(s.buds.filter(Boolean).map(b => b.at.map(Math.round))));
  if (bud) {
    await mouse('mousePressed', ...bud.at);
    await t.sleep(700);
    await shot('2-swells');
    for (let i = 0; i < 40 && ((await q()).buds.find(b => b?.i === bud.i)?.size || 1) < 0.93; i++) await t.sleep(100);
    await mouse('mouseReleased', ...bud.at);
    await t.sleep(900);
    ok((await q()).n === 1, 'let go when full: it is in her hand');
    await shot('3-in-her-hand');
    const two = (await q()).buds.filter(b => b && seen(b.at))[0];
    if (two) {
      await mouse('mousePressed', ...two.at);
      ok(await until(z => !z.buds.find(b => b?.i === two.i), 6000), 'held too long: it bursts');
      await shot('4-bursts');
      await mouse('mouseReleased', ...two.at);
    }
  }
  const fill = async n => {
    for (let i = 0; i < 60 && (await q()).n < n; i++) (await t.ev(`__p.toyDo('wolkenbos', 'get')`), await t.sleep(250));
  };
  if (process.env.PART === 'friends') {
    // (only who else can hang from them: her sister, the baby who will not come down, a lamb)
    await fill(3);
    ok(await until(z => z.riders.some(r => r[3]), 15000), 'her sister comes');
    await t.sleep(2500);
    await shot('f1-her-sister');
    await t.ev(`__p.toyDo('wolkenbos', 'tie', 'zus', 6)`);
    ok(await until(z => z.riders.some(r => r[3] && r[2] > 1)), 'and hangs from six');
    await shot('f2-sister-hangs');
    const uni = (await q()).riders[1][0];
    ok(await t.ev(`__p.toyDo('wolkenbos', 'tie', '${uni}', 4)`) !== false, 'the baby gets four');
    ok(await until(z => z.riders[1][2] > 1), 'and hangs');
    await shot('f3-baby-hangs');
    console.log('riders', JSON.stringify((await q()).riders));
    console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
    return;
  }
  await fill(6);
  ok(await until(z => Math.abs(z.up - 0.5) < 0.06), 'six: just off the ground');
  await shot('5-six');
  await t.ev(`(P => __p.walkTo(P[0] + 0.6, P[1] - 1.7))(__p.places('regenboog').cloudwood)`);
  await fill(9);
  ok(await until(z => z.lamb === 'with', 15000), 'nine: up at the highest cloud, the lamb hops on');
  await t.sleep(400);
  await shot('6-lamb-hops-on');
  await until(z => z.up > 4.9, 6000);
  await shot('7-higher-with-the-lamb');
  // balloons let go, one by one, with a finger on them
  for (let i = 0; i < 12 && (await q()).n > 4; i++) {
    const b = (await q()).bunch.find(seen);
    if (b) await t.click(...b);
    await t.sleep(700);
  }
  s = await q();
  ok(s.n <= 4, 'a tap lets one go: ' + s.n + ' left');
  await shot('8-sinking');
  ok(await until(z => z.lamb === 'home', 15000), 'down: the lamb is on the ground');
  await t.sleep(1700);
  await shot('9-to-the-table');
  await t.sleep(3500);
  await t.ev(`__p.placeAt(...__p.places('regenboog').table)`);
  await t.sleep(2500);
  await shot('10-on-the-table');
  console.log('at the end', JSON.stringify(await q()));
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
