// The upturned boat beside the village's jetty (game/knockboat.js): it knocks back as often as she did, looks out, claps shut, and dances.
//   node cdp.mjs tests/t-dorp-knock.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  const ok = (what, good, ...a) => console.log(good ? 'ok  ' : 'FAIL', what, ...a),
    st = () => t.ev(`__p.toy('klopboot')`),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 10; i++) {
        if (f(await st())) return true;
        await t.sleep(100);
      }
      return false;
    },
    tap = async () => {
      const a = (await st()).at;
      await t.click(...(await t.ev(`__p.point(${a[0]}, ${a[1]}, ${a[2]})`)));
    };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info && __p.toy)')); i++) await t.sleep(300);
  await t.sleep(1200);
  await t.ev('__p.placeAt(14.6, 7.6)');
  await t.sleep(2000);
  await t.shot('tmp-shots/knock-0.png');
  await tap();
  ok('she knocks', await until(q => q.knocks === 1, 5));
  ok('it knocks back', await until(q => q.answers === 1, 4));
  await tap();
  ok('again, and it looks out', await until(q => q.peeking, 5));
  await t.sleep(300);
  await t.shot('tmp-shots/knock-1.png');
  await tap();
  ok('a knock: shut', await until(q => q.claps === 1 && !q.peeking, 2));
  for (let i = 0; i < 6; i++) await tap();
  ok('six: it dances', await until(q => q.dancing, 8), JSON.stringify(await st()));
  await t.sleep(80);
  await t.shot('tmp-shots/knock-2.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
