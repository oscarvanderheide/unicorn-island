// The sandbank before the brook's mouth (game/cove.js, brookplay.js): what she throws in the brook washes up there, she takes it and throws it in again.
//   node cdp.mjs tests/t-dorp-bank.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  const ok = (what, good, ...a) => console.log(good ? 'ok  ' : 'FAIL', what, ...a),
    st = () => t.ev(`__p.toy('beek')`),
    at = (x, h, z) => t.ev(`__p.point(${x}, ${h}, ${z})`),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 4; i++) {
        if (f(await st())) return true;
        await t.sleep(250);
      }
      return false;
    };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info && __p.toy)')); i++) await t.sleep(300);
  await t.sleep(1200);
  await t.ev('__p.placeAt(9.4, 18.3)');
  await t.sleep(2500);
  await t.shot('tmp-shots/bank-0.png');
  ok('two things lie there from the start', (await st()).lying.length === 2, (await st()).lying.join());
  // the duck off the sand, by a tap, and into the brook's end with the next
  const duck = (await st()).at.find(q => q[0] === 'badeend' && q[1] === 'lie');
  await t.click(...(await at(duck[2], duck[3], duck[4])));
  ok('a tap: she holds it', await until(q => q.at.some(a => a[0] === 'badeend' && a[1] === 'held'), 6));
  await t.sleep(300);
  await t.shot('tmp-shots/bank-1.png');
  await t.ev('__p.placeAt(10.2, 17.9)');
  await t.sleep(900);
  await t.click(...(await at(8.75, -0.48, 15.1)));
  ok('thrown in the stream', await until(q => q.afloat.includes('badeend'), 6));
  await t.sleep(700);
  await t.shot('tmp-shots/bank-2.png');
  ok('washed up again', await until(q => q.ashore >= 1 && q.lying.includes('badeend'), 15), (await st()).ashore);
  await t.shot('tmp-shots/bank-3.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
