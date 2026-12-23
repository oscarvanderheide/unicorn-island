// Candy town's own animals (candy-critters.js): the sugar birds on the bunting, the lollipop snail, the marshmallow lambs.
// Each where it lives, at 750 x 313, and each answering a tap
const O = [155.049, 53.53];
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1200);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.sleep(3500);
  const toy = n => t.ev(`__p.toy('${n}')`);
  let fails = 0;
  const ok = (c, what) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fails++; };
  // the birds: from the square, then she walks under them
  await t.ev(`__p.placeAt(${O[0] - 6}, ${O[1] + 23.0})`); await t.sleep(3500);
  await t.shot('tmp-shots/an-birds.png');
  await t.ev(`__p.tap('suikervogel2')`); await t.sleep(300);
  await t.shot('tmp-shots/an-birds-fly.png');
  await t.sleep(1800);
  ok((await toy('suikervogels')).flights >= 1, 'a tap on a sugar bird: it flies to another spot on the roofs');
  const f0 = (await toy('suikervogels')).flights;
  await t.ev(`__p.walkTo(${O[0] - 10.6}, ${O[1] + 20.5})`); await t.sleep(5000);
  await t.ev(`__p.walkTo(${O[0] - 1.4}, ${O[1] + 20.5})`); await t.sleep(8000);
  ok((await toy('suikervogels')).flights > f0, 'walking by under them: up they go');
  // the snail
  await t.ev(`__p.placeAt(${O[0] - 18.2}, ${O[1] + 23.6})`); await t.sleep(3500);
  console.log('  snail at', JSON.stringify((await toy('lollyslak')).at.map((v, i) => +(v - O[i]).toFixed(2))));
  await t.shot('tmp-shots/an-snail.png');
  await t.ev(`__p.tap('lollyslak')`); await t.sleep(600);
  ok((await toy('lollyslak')).home, 'a tap on the snail: into its lollipop house, the door shuts (candy-jokes.js)');
  await t.shot('tmp-shots/an-snail-hid.png');
  await t.sleep(12000);
  ok(!(await toy('lollyslak')).home, 'and comes out again');
  // the lambs
  await t.ev(`__p.placeAt(${O[0] - 7.4}, ${O[1] - 7.6})`); await t.sleep(3500);
  await t.shot('tmp-shots/an-lambs.png');
  await t.ev(`__p.tap('spekschaap1')`); await t.sleep(400);
  await t.shot('tmp-shots/an-lamb-hop.png');
  ok((await toy('spekschaap1')).hums === 1, 'a tap on the first marshmallow lamb: flat as a pancake');
  await t.sleep(3000);
  await t.shot('tmp-shots/an-lamb-follow.png');
  console.log(fails ? `${fails} failed` : 'all good');
}
