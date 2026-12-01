// The candy island's painting corner and the maypole: the high shot over the palette, how it glides in and out, and the
// children dancing round their pole with a ribbon each.   SERVE=8809 PORT=9409 node cdp.mjs tests/t-paper-palet.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765, fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${port}/paper/?set=regenboog`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  for (let i = 0; i < 60 && (await t.ev('__p.info().playing')); i++) await t.sleep(500);
  const P = await t.ev(`__p.places('regenboog')`), ox = P.paint[0] + 8.9, oz = P.paint[1] - 7.0,   // (the places are in the world; the rest here in the set's own measure)
    at = (x, z) => t.ev(`__p.placeAt(${x + ox}, ${z + oz})`), walk = (x, z) => t.ev(`__p.walkTo(${x + ox}, ${z + oz})`);
  const shotName = () => t.ev(`__p.shots().on`);
  // off the palette, then onto it: the shot changes, and every frame of the glide is kept (a jump would show as a big step)
  await at(-10.4, 7.0); await t.sleep(2500);
  console.log('before', await shotName());
  await t.shot('tmp-shots/palet-0-before.png');
  await walk(-5.2, 6.9);
  for (const i of [1, 2, 3]) { await t.sleep(700); await t.shot(`tmp-shots/palet-1-glide-${i}.png`); console.log('glide', i, await shotName()); }
  await t.sleep(2200);
  console.log('on', await shotName());
  await t.shot('tmp-shots/palet-2-on-west.png');
  await at(-1.2, 6.2); await t.sleep(2600);
  await t.shot('tmp-shots/palet-3-on-east.png');
  await at(-6.8, 4.6); await t.sleep(2600);
  await t.shot('tmp-shots/palet-4-on-red.png');
  // the maypole
  await at(1.2, 10.6); await t.sleep(2600);
  console.log('children', await shotName());
  await t.shot('tmp-shots/palet-5-maypole.png');
  await t.sleep(1300);
  await t.shot('tmp-shots/palet-6-maypole-later.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
