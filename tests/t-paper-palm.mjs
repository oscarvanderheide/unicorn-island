// The palm island: how it looks, and the chest with the pirate's outfit; the shell on the first sandbank. Pictures in tmp-shots/palm-*.png
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?test&set=palm');
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.ev('__p.hatched();__p.gear({star:"worn",boat:"regenboog",island:true,oars:true,sawMama:true,parrotOar:"back",feathers:["papegaai"]})');
  const p = await t.ev("__p.places('palm')"), b = await t.ev("__p.toy('boot')");
  const i = b.names.indexOf('palm');
  console.log(b.names.join(), b.stands[i], JSON.stringify(await t.ev(`__p.reach(0.15,[${JSON.stringify(b.stands[i])}]).extra`)));
  if (process.env.ONLY !== 'shell') {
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
  }
  // the first sandbank: the shell shut, then sailed up to
  await t.ev(`__p.placeAt(${b.stands[i][0]},${b.stands[i][1]})`);
  for (let k = 0; k < 30; k++) { const q = await t.ev("__p.toy('boot')"); if (q.lies === 'palm' && !q.empty) break; await t.sleep(400); }
  await t.sleep(600);
  await t.ev("__p.tap('boot')");
  for (let k = 0; k < 20 && (await t.ev("__p.toy('boot')")).mode !== 'sail'; k++) await t.sleep(400);
  const [sx, sz] = b.discoveries.spots[0];
  await t.ev(`__p.toy('boot') && __p.sail(${sx - 6},${sz + 3})`);
  for (let k = 0; k < 60; k++) { const q = (await t.ev("__p.toy('boot')")).boat; if (Math.hypot(q[0] - sx + 6, q[1] - sz - 3) < 2) break; await t.sleep(400); }
  await t.shot('tmp-shots/palm-shell-shut.png');
  await t.ev(`__p.sail(${sx},${sz})`);
  await t.sleep(5000);
  await t.shot('tmp-shots/palm-shell.png');
}
