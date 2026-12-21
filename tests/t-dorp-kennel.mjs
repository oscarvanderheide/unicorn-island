// The village dog and its kennel (dog.js, seek.js): befriended, it follows her; a tap on the kennel and it goes in and
// lies in the doorway; a tap on the kennel again and it comes out and follows. Shots at 750 x 313 along the way.
//   SERVE=8840 PORT=9441 node cdp.mjs tests/t-dorp-kennel.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const dog = () => t.ev(`__p.toy('dog')`);
  const until = async (fn, secs = 30) => {
    for (let i = 0; i < secs * 4; i++) {
      if (await fn()) return true;
      await t.sleep(250);
    }
    return false;
  };
  const d0 = await dog();
  await t.ev(`__p.placeAt(${d0.at[0] + 1.2}, ${d0.at[1] + 0.6})`);
  await t.sleep(2500);
  await t.ev(`__p.tap('hond')`);
  console.log('friend', await until(async () => (await dog()).mode === 'follow'));
  // her a couple of steps beside the kennel, in front of it
  const [kx, kz] = await t.ev(`(f => [f.x, f.z])(__p.dbg.figures.find(f => f.name === 'verstop-dorp0'))`);
  await t.ev(`__p.placeAt(${kx + 1.8}, ${kz + 0.6})`);
  await t.sleep(4000);
  console.log('dog', JSON.stringify(await dog()));
  await t.shot('tmp-shots/kennel-0-before.png');
  await t.ev(`__p.tap('verstop-dorp0')`);
  await t.sleep(700);
  await t.shot('tmp-shots/kennel-1-going.png');
  console.log('in', await until(async () => (await dog()).mode === 'in', 45), JSON.stringify(await dog()));
  await t.sleep(800);
  await t.shot('tmp-shots/kennel-2-in.png');
  // she walks off: it stays
  await t.ev(`__p.placeAt(${kx - 3.0}, ${kz + 1.5})`);
  await t.sleep(4000);
  console.log('stays', JSON.stringify(await dog()));
  await t.ev(`__p.tap('verstop-dorp0')`);
  console.log('out', await until(async () => (await dog()).mode === 'follow', 30));
  await t.sleep(300);
  await t.shot('tmp-shots/kennel-3-out.png');
  await t.sleep(3000);
  await t.shot('tmp-shots/kennel-4-follows.png');
  console.log('after', JSON.stringify(await dog()));
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
