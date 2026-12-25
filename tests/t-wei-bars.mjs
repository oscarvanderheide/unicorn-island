// The tumble bar on the farm (tumblebar.js): the tricks of both sisters, picture by picture (tmp-shots/bars-<part>.jpg), and in
// numbers: how far the bar is from the place that holds it, and how low a head comes.
//   SPEED=1 ONLY=look|rol|vogel|vleermuis|spin|groot WHO=anna|fenna node cdp.mjs tests/t-wei-bars.mjs
import { film } from './film.mjs';
export default async function (t) {
  const fs = await import('node:fs'),
    parts = (process.env.ONLY || 'look,rol,vogel,vleermuis').split(','),
    ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    bar = () => t.ev(`__p.toy('duikelrek')`),
    until = async (js, s) => {
      for (let i = 0; i < s * 10; i++) {
        if (await t.ev(js)) return true;
        await t.sleep(100);
      }
      return false;
    };
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?set=wei`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  if (process.env.WHO === 'fenna') await t.ev(`__p.swap && __p.swap()`);
  await t.sleep(300);
  const [x, z] = await t.ev(`__p.places('wei').hill`);
  await t.ev(`__p.placeAt(${x}, ${z})`);
  await t.sleep(2200);
  if (parts.includes('look')) await t.shot('tmp-shots/bars-look.png');
  await t.ev(`__p.tap('duikelrek')`);
  ok(await until(`!!__p.toy('duikelrek').mode`, 8), 'a tap: she walks there and jumps up');
  const mode = m => until(`__p.toy('duikelrek').mode === '${m}'`, 12),
    INFO = `(b => b.mode + ' ' + b.lean + ' | ' + b.sister.mode)(__p.toy('duikelrek'))`,
    reel = (name, n = 24, every = 0.1) => film(t, { every, n, crop: [110, 0, 500, 313], cols: 5, scale: 0.8, info: INFO }).then(q => async () => q.save(`tmp-shots/bars-${process.env.WHO || 'anna'}-${name}.jpg`)),
    press = k => t.ev(`__p.keys(['${k}'])`).then(() => t.sleep(120)).then(() => t.ev(`__p.keys([])`));
  if (parts.includes('rol')) await (await reel('rol', 30))();
  ok(await mode('rust'), 'the first roll goes by itself, and she is up on the bar again');
  await until(`__p.toy('duikelrek').sister.mode === 'rust'`, 12);
  if (parts.includes('spin')) {
    await t.ev(`__p.keys(['d'])`);
    await mode('rust');
    await mode('rol');
    await (await reel('spin', 24, 0.06))();
    await t.ev(`__p.keys([])`);
    await mode('rust');
  } else {
    await press('d');
    if (parts.includes('vogel')) await (await reel('vogel', 30))();
    await mode('rust');
  }
  await until(`__p.toy('duikelrek').sister.mode === 'rust'`, 6);
  await t.sleep(300);
  await press('d');
  if (parts.includes('vleermuis')) await (await reel('vleermuis', 42))();
  ok(await mode('vleermuis'), 'the bat: she hangs by her knees');
  if (parts.includes('groot'))
    for (let i = 0; i < 90 && (await bar()).amp < 1.4; i++) {
      const b = await bar();
      await t.ev(`__p.keys(['${b.lean > -3.14 ? 'd' : 'a'}'])`);
      await t.sleep(60);
    }
  await t.ev(`__p.keys([])`);
  const p = await t.ev(`__p.info()`);
  await t.ev(`__p.keys(['s'])`);
  const r = await reel('sprong', 36, 0.08);
  await t.sleep(150);
  await t.ev(`__p.keys([])`);
  await r();
  ok(await until(`!__p.toy('duikelrek').mode`, 10), 'and she lets go and stands on the grass');
  await until(`!__p.toy('duikelrek').sister.mode`, 8);
  console.log(JSON.stringify(await bar()), 'errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
  await t.shot('tmp-shots/bars-end.png');
}
