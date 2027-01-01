// The beach bar's blender by itself (game/drinkbar.html): fruit in, one whirl, more, too much, a straw and an umbrella, ready.
// Real touches. Pictures in tmp-shots/drink-*.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/drinkbar.html`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__bar')); i++) await t.sleep(200);
  const js = async e => JSON.parse(await t.ev(`JSON.stringify(${e})`)),
    at = (x, y) => js(`__bar.at(${x}, ${y})`),
    shot = n => t.shot(`tmp-shots/drink-${n}.png`),
    say = async n => console.log(n, JSON.stringify(await js('__bar.state()'))),
    touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] }),
    press = async (x, y) => touch('touchStart', await at(x, y)),
    tap = async (x, y) => (await press(x, y), await touch('touchEnd')),
    MELON = [-404, 300], PINE = [-306, 265], GRAPES = [-218, 285], COCO = [-134, 305], KNOB = [0, 295];
  await t.sleep(2700); await shot('0-hand');
  await tap(...MELON); await t.sleep(300); await shot('1-hop'); await tap(...PINE); await t.sleep(900); await shot('2-in');
  await t.sleep(1500); await shot('3-press'); await say('in');
  await tap(...KNOB); await t.sleep(800); await shot('4-whirl'); await t.sleep(1700); await say('one tap'); await shot('5-once');
  await tap(...KNOB); await t.sleep(2400); await say('two taps');
  await tap(...GRAPES); await tap(...COCO); await t.sleep(1500); await say('four'); await shot('6-four');
  await tap(...MELON); await t.sleep(430); await shot('7-full'); await t.sleep(700); await say('a fifth bounces off');
  await tap(198, 280); await t.sleep(700); await tap(284, 280); await t.sleep(700);
  await press(...KNOB); await t.sleep(3000); await shot('8-held'); let n = 0;
  while ((await js('__bar.state().fizz')) < 0.95 && n++ < 60) await t.sleep(80);
  await say('tight');
  while ((await js('__bar.state().fizz')) > 0.6 && n++ < 120) await t.sleep(40);
  await t.sleep(150); await shot('9-pop'); await touch('touchEnd'); await t.sleep(1600); await say('popped'); await shot('a-hat');
  await t.click(...(await at(412, 226))); await t.sleep(700); await shot('b-lifted'); await t.sleep(900); await shot('c-done');
  await t.sleep(1800); await tap(...GRAPES); await t.sleep(900); await t.click(...(await at(412, 226))); await t.sleep(3600);
  console.log('the tick whirls by itself: closed', await t.ev(`!document.getElementById('drinkbar') || __bar.state().slices === 0`));
  console.log('errors', JSON.stringify(t.logs.filter(l => /Uncaught|EXC|TypeError|ReferenceError/i.test(l)).slice(0, 4)));
}
