// The palm island: how it looks, and the chest with the pirate hat. Pictures in tmp-shots/palm-*.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?test&set=palm');
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.ev('__p.hatched();__p.gear({star:"worn",boat:"regenboog",island:true,oars:true,sawMama:true,parrotOar:"back",feathers:["papegaai"]})');
  const p = await t.ev("__p.places('palm')"), b = await t.ev("__p.toy('boot')");
  const i = b.names.indexOf('palm');
  console.log(b.names.join(), b.stands[i], JSON.stringify(await t.ev(`__p.reach(0.15,[${JSON.stringify(b.stands[i])}]).extra`)));
  await t.ev(`__p.placeAt(${b.stands[i][0] - 1.6},${b.stands[i][1] - 0.5})`);
  await t.sleep(6500);
  await t.shot('tmp-shots/palm-jetty.png');
  console.log('boat lies', (await t.ev("__p.toy('boot')")).lies);
  await t.ev(`__p.placeAt(${p.chest[0] + 1.5},${p.chest[1] + 0.6})`);
  await t.sleep(2500);
  await t.shot('tmp-shots/palm-shut.png');
  await t.ev("__p.tap('piratenkist')");
  await t.sleep(5000);
  console.log(JSON.stringify(await t.ev("__p.toy('piratenkist')")), JSON.stringify(await t.ev('__p.dbg.girl.wear')));
  await t.shot('tmp-shots/palm-open.png');
  await t.ev('__p.map()');
  await t.sleep(1500);
  await t.shot('tmp-shots/palm-map.png');
}
