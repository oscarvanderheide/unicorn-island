// The optional cloud path, the reverse door, and the shortcut back down.
export default async function (t) {
  const port = process.env.SERVE || 8765;
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go('http://127.0.0.1:' + port + '/game/?test&set=regenboog');
  const until = async expr => {
    for (let i = 0; i < 120; i++) {
      if ((await t.ev('!!window.__p&&(' + expr + ')')) === true) return;
      await t.sleep(140);
    }
    throw Error('Timed out waiting for ' + expr);
  };
  await until('!!__p.places().lemonade');
  const place = async name => {
    await t.ev('__p.placeAt(...__p.places().' + name + ')');
    await t.sleep(1900);
  };
  await place('lemonade');
  await t.ev("__p.tap('terugwafel')");
  await until('__p.info().girl[0]<__p.places().tunnel[0]+1');
  await t.sleep(900);
  await t.ev('__p.walkTo(...__p.places().alpacas.map((v,i)=>v+(i?1.7:-1.6)))');
  await until("__p.toy('alpaca2').hums>0");
  await t.shot('tmp-shots/clouds.png');
  await t.ev('__p.gear({sawMama:true})');
  await place('garden');
  await t.ev("__p.tap('terugbel')");
  await until("__p.toy('bellen').flying");
  await t.sleep(3200);
  await t.shot('tmp-shots/homewards.png');
  await until("__p.toy('bellen').trips===1");
  await until('Math.abs(__p.info().girl[0]-__p.places().start[0])<3');
  console.log('Return door, walking through clouds, and the shortcut to the jetty passed');
}
