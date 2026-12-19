// The candy town's chocolate fountain (chocfountain.js): a tap and she dips a marshmallow, eats it, and wears a chocolate
// moustache for a while after.
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1000);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.sleep(3000);
  const P = await t.ev(`__p.places('regenboog')`);
  let bad = 0;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
  await t.ev(`__p.placeAt(${P.fountain[0]}, ${P.fountain[1]})`); await t.sleep(2000);
  await t.shot('tmp-shots/choc-0.png');
  await t.ev(`__p.tap('chocola')`);
  // (from the walk there: she stands a little way off)
  for (let i = 0; i < 20 && !(await t.ev('__p.info()')).playing; i++) await t.sleep(100);
  await t.sleep(1450); await t.shot('tmp-shots/choc-1.png');
  await t.sleep(1300); await t.shot('tmp-shots/choc-2.png');
  await t.sleep(1000); await t.shot('tmp-shots/choc-5.png');
  await t.sleep(1500);
  let s = await t.ev(`__p.toy('chocola')`);
  ok(s.dips === 1 && s.tash > 0, `a tap: she dips one and eats it, a moustache on (${JSON.stringify(s)})`);
  ok(!(await t.ev('__p.info()')).playing, 'and is free again');
  await t.shot('tmp-shots/choc-3.png');
  await t.ev(`__p.walkTo(${P.fountain[0] - 3}, ${P.fountain[1] + 1.5})`); await t.sleep(2500);
  await t.shot('tmp-shots/choc-4.png');
  console.log(bad ? `${bad} failed` : 'all good');
}
