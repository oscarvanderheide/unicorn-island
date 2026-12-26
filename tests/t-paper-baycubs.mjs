// The three cubs in the candy island's bay, each caught with a party thing, and the family that hides it: only those moments.
//   ROOD=1 node cdp.mjs tests/t-paper-baycubs.mjs      Stills: tests/tmp/bay
export default async function (t) {
  const fs = await import('node:fs'),
    dir = 'tests/tmp/bay';
  fs.mkdirSync(dir, { recursive: true });
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    shot = n => t.shot(`${dir}/${n}.png`),
    q = () => t.ev(`__p.toy('koek')`),
    until = async (f, ms = 15000) => {
      for (const t0 = Date.now(); Date.now() - t0 < ms; await t.sleep(100)) if (f(await q())) return true;
      return false;
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.ev(`__p.storyPoint('Candy island, after the blast')`);
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(2000);
  for (let i = 0; i < 40 && (await t.ev('!!__p.info().playing')); i++) await t.sleep(500);
  const [x, z] = await t.ev(`__p.places('regenboog').biscuit`),
    at = async (a, c) => (await t.ev(`__p.placeAt(${x + a}, ${z + c})`), await t.sleep(2200)),
    tap = async (a, b, c) => {
      const p = await t.ev(`__p.point(${x + a}, ${b}, ${z + c})`);
      await t.click(p[0], p[1]);
    };
  await at(-0.3, 4.6);
  await tap(0.85, 0.82, 2.54);
  ok(await until(s => s.met), 'she has met the bear');
  await t.sleep(3500);
  await at(-13.4, 5.2);
  await tap(-14.8, 0.8, 3.3);
  ok(await until(s => s.returning === 0), 'the bush');
  await t.sleep(1500);
  await shot('1-tangled-in-bunting');
  ok(await until(s => s.cubs === 1, 25000), 'home');
  await at(12, 6.6);
  await tap(13.1, 2.2, 3.9);
  ok(await until(s => s.returning === 1), 'the tree');
  await t.sleep(1500);
  await shot('2-hats-over-its-eyes');
  ok(await until(s => s.cubs === 2, 25000), 'home');
  await at(-9, 8);
  await until(s => s.ears > 1.1);
  await shot('3-asleep-on-a-balloon');
  await tap(-7.9, 0.8, 9.7);
  ok(await until(s => s.waking), 'the cart');
  await t.sleep(1200);
  await shot('4-awake');
  await until(s => s.returning === 2);
  await at(-0.6, 6);
  ok(await until(s => s.cubs === 3, 25000), 'all three home');
  await t.sleep(700);
  await shot('5-the-family');
  await t.sleep(3200);
  await shot('6-nothing-to-see-here');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
