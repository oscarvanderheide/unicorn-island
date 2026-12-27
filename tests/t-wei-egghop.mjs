// The girl and the egg over the gorge's stepping stones, picture by picture: there, stopped half way, and back on her steps.
//   node cdp.mjs tests/t-wei-egghop.mjs     tmp-shots/egghop-{there,back}.jpg, and where each of them comes to rest
import { film } from './film.mjs';
const O = [44.15, 1.53];
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`${process.env.SERVE ? `http://127.0.0.1:${process.env.SERVE}/game/` : t.base}?test`);
  const ready = async () => {
    for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1500);
  };
  await ready();
  await t.ev(`__p.storyPoint('The mountain: the first look at it, and the storm')`);
  await t.sleep(1500);
  await ready();
  await t.ev(`__p.placeAt(${37 + O[0]}, ${0.2 + O[1]})`);
  await t.sleep(3000);
  await t.ev('__p.speed(1)');
  const where = `JSON.stringify(['girl', 'ei'].map(n => __p.dbg.figures.find(f => f.name === n)).filter(Boolean).map(f => [(f.x - ${O[0]}).toFixed(2), (f.z - ${O[1]}).toFixed(2), (f.lift || 0).toFixed(2)]))`;
  for (const [name, x] of [['there', 46.4], ['back', 41.4]]) {
    const r = await film(t, { every: 0.1, n: 40, crop: [225, 60, 300, 253], cols: 8, scale: 1 });
    await t.ev(`__p.walkTo(${x + O[0]}, ${0.2 + O[1]})`);
    await r.save(`tmp-shots/egghop-${name}.jpg`);
    await t.sleep(3500);
    const s = await t.ev(`__p.toy('stenen')`);
    console.log(name, await t.ev(where), 'on stone', s.stone, 'sung', s.sung, 'in the air', s.up.join());
  }
  // the little one, with the stick: let go anywhere, she and the egg each end on a stone of their own; and out over the end
  await t.ev('__p.swap()');
  await t.sleep(1500);
  for (const [key, ms] of [['w', 1700], ['s', 900], ['w', 9000]]) {
    await t.ev(`__p.keys(['${key}'])`);
    await t.sleep(ms);
    await t.ev('__p.keys([])');
    await t.sleep(1500);
    const q = await t.ev(`__p.toy('stenen')`);
    console.log('stick', key, ms, await t.ev(where), 'on stone', q.stone, 'sung', q.sung, 'wet', q.wet.join());
  }
  await t.shot('tmp-shots/egghop-stick.png');
}
