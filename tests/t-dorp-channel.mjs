// The children's channel on the beach below the playground (game/sandchannel.js): the dam open, the sea runs in, the boat floats and sails, the dam shut.
//   node cdp.mjs tests/t-dorp-channel.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: false });
  const ok = (what, good, ...a) => console.log(good ? 'ok  ' : 'FAIL', what, ...a),
    st = () => t.ev(`__p.toy('geul')`),
    at = q => t.ev(`__p.point(${q[0]}, ${q[1]}, ${q[2]})`),
    until = async (f, secs) => {
      for (let i = 0; i < secs * 5; i++) {
        if (f(await st())) return true;
        await t.sleep(200);
      }
      return false;
    };
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=dorp`);
  for (let i = 0; i < 80 && !(await t.ev('!!(window.__p && __p.info && __p.toy)')); i++) await t.sleep(300);
  await t.sleep(1200);
  await t.ev('__p.placeAt(-36.6, -8.7)');
  await t.sleep(2500);
  await t.shot('tmp-shots/channel-0.png');
  await t.click(...(await at((await st()).dam)));
  ok('a tap opens the dam', await until(q => q.open, 5));
  await t.sleep(350);
  await t.shot('tmp-shots/channel-1.png');
  ok('the sea runs in to the pool', await until(q => q.full === 1, 8));
  await t.sleep(500);
  await t.shot('tmp-shots/channel-2.png');
  const [x, y, z] = (await st()).boat;
  // (the unicorn out of the finger's way)
  await t.ev('__p.placeAt(-35.6, -9.2)');
  await t.sleep(900);
  await t.click(...(await at([x, y + 0.5, z])));
  ok('a tap: the boat sails', await until(q => q.trips === 1, 3));
  await t.sleep(700);
  await t.shot('tmp-shots/channel-3.png');
  await t.click(...(await at((await st()).dam)));
  ok('shut again, and it stays full a while', await until(q => !q.open && q.full > 0.7, 5), (await st()).full);
  ok('and sinks away', await until(q => q.full < 0.95, 6), (await st()).full);
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 5)));
}
