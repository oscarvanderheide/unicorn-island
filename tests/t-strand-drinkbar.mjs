// The beach bar's glass by itself (game/drinkbar.html): fruit in, half shaken, shaken, too much, a straw and an umbrella, ready.
// Real touches. Pictures in tmp-shots/drink-*.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/drinkbar.html`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__bar')); i++) await t.sleep(200);
  await t.sleep(600);
  const js = async e => JSON.parse(await t.ev(`JSON.stringify(${e})`)),
    at = (x, y) => js(`__bar.at(${x}, ${y})`),
    shot = n => t.shot(`tmp-shots/drink-${n}.png`),
    say = async n => console.log(n, JSON.stringify(await js('__bar.state()'))),
    touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] }),
    tap = async (x, y) => { const p = await at(x, y); await touch('touchStart', p); await touch('touchEnd'); },
    // (to and fro, `n` times, a picture on the way)
    shake = async (n, pic) => {
      const a = await at(-60, 190), b = await at(70, 180);
      await touch('touchStart', await at(-6, 250));
      await touch('touchMove', await at(-6, 200));
      await t.sleep(250);
      for (let i = 0; i < n; i++) {
        for (let q = 1; q <= 4; q++) { const u = i % 2 ? 1 - q / 4 : q / 4; await touch('touchMove', [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); await t.sleep(16); }
        if (pic && i === pic[0]) await shot(pic[1]);
      }
    };
  await shot('0');
  await tap(-384, 300); await t.sleep(750); await shot('squeeze'); await tap(-258, 260); await t.sleep(2300); await say('two'); await shot('layers');
  await shake(5, [4, 'shaking']); await touch('touchEnd'); await t.sleep(700); await say('a bit'); await shot('half');
  await tap(-157, 290); await tap(-398, 110); await t.sleep(3000); await say('four'); await shot('four');
  await tap(-157, 290); await t.sleep(1000); await say('a fifth does nothing');
  await shake(14); await touch('touchEnd'); await t.sleep(900); await say('shaken'); await shot('shaken');
  await tap(164, 280); await t.sleep(900); await tap(238, 280); await t.sleep(900); await shot('dressed');
  await shake(3); let n = 0; while ((await js('__bar.state().fizz')) < 0.94 && n++ < 12) await shake(5);
  await shot('tight'); for (let i = 0; i < 14 && (await js('__bar.state().fizz')) > 0.6; i++) await shake(2);
  await t.sleep(200); await shot('pop'); await touch('touchEnd'); await t.sleep(1300); await say('popped'); await shot('hat');
  await t.click(...(await at(412, 226))); await t.sleep(1500); await shot('done');
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC|TypeError/i.test(l)).slice(0, 4)));
}
