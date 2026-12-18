export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go('http://127.0.0.1:' + (process.env.SERVE || 8765) + '/game/?test&set=regenboog');
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  const ferry = () => t.ev("__p.toy('boot')");
  if ((await ferry()).discoveries.visible) throw Error('Treasure before the oar');
  await t.ev(
    '__p.hatched();__p.gear({boat:"regenboog",island:true,oars:true,sawMama:true,parrotOar:"back",feathers:["papegaai"]})'
  );
  await t.ev("__p.placeAt(...__p.places('regenboog').start)");
  await t.sleep(2000);
  await t.ev("__p.tap('boot')");
  for (let i = 0; i < 90 && (await ferry()).mode !== 'sail'; i++) await t.sleep(150);
  if ((await ferry()).mode !== 'sail') throw Error('Boarding failed');
  await t.sleep(1700);
  await t.shot('tmp-shots/depart.png');
  for (const [i, [x, z]] of (await ferry()).discoveries.spots.entries()) {
    const [u, v] = await t.ev('__p.point(' + x + ',' + [0.24, 0.15, 1.95, 0.15][i] + ',' + z + ')');
    if (u > 0 && u < 750 && v > 0 && v < 313) await t.click(u, v);
    else await t.ev('__p.sail(' + x + ',' + z + ')');
    const key = ['open', 'follow', 'lit', 'party'][i];
    for (let j = 0; j < 110 && !(await ferry()).discoveries[key]; j++) await t.sleep(130);
    if (!(await ferry()).discoveries[key]) throw Error('Missed ' + key);
    await t.sleep(1250);
    console.log(i, (await ferry()).boat, (await ferry()).discoveries);
    await t.shot('tmp-shots/islet' + i + '.png');
  }
  console.log(t.logs.slice(-5));
}
