// The fruit stall's apple pyramid (applestack.js): whole on the counter; a tap and it tumbles off, the apples roll over the
// lawn; the dog, following her, brings one back; she picks one up and a tap on the stall puts it back on the counter.
//   SERVE=8840 PORT=9441 node cdp.mjs tests/t-dorp-apples.mjs
export default async function (t) {
  const port = process.env.SERVE || 8765,
    fs = await import('node:fs');
  fs.mkdirSync('tmp-shots', { recursive: true });
  let fails = 0;
  const ok = (c, what) => (console.log((c ? 'ok   ' : 'FAIL ') + what), c || fails++);
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${port}/game/?set=dorp&test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1500);
  const st = () => t.ev(`__p.toy('kraam').stack`),
    dog = () => t.ev(`__p.toy('dog')`);
  const until = async (fn, secs = 30) => {
    for (let i = 0; i < secs * 4; i++) {
      if (await fn()) return true;
      await t.sleep(250);
    }
    return false;
  };
  ok((await st()).stacked === 5, 'five apples on the counter');
  // the dog as her friend first
  const d0 = await dog();
  await t.ev(`__p.placeAt(${d0.at[0] + 1.2}, ${d0.at[1] + 0.6})`);
  await t.sleep(2500);
  await t.ev(`__p.tap('hond')`);
  ok(await until(async () => (await dog()).mode === 'follow'), 'the dog follows her');
  const p = await t.ev(`__p.places('dorp')`);
  await t.ev(`__p.placeAt(${p.stall[0] + 1.2}, ${p.stall[1] + 0.8})`);
  await t.sleep(9000);
  await t.shot('tmp-shots/apples-0-whole.png');
  await t.ev(`__p.tap('kraamappel1')`);
  ok(await until(async () => (await st()).tumbles === 1, 20), 'a tap on the pyramid: it tumbles');
  await t.sleep(600);
  await t.shot('tmp-shots/apples-1-falling.png');
  ok(await until(async () => (await st()).loose >= 4, 10), 'the apples lie loose');
  const fetched = await until(async () => ['fetch', 'bring'].includes((await dog()).mode), 10);
  ok(fetched, 'the dog runs after one');
  await t.sleep(2500);
  await t.shot('tmp-shots/apples-2-rolled.png');
  await until(async () => (await dog()).mode === 'follow', 25);
  await t.sleep(1500);
  await t.shot('tmp-shots/apples-3-dog-brought.png');
  const s1 = await st();
  console.log('apples', JSON.stringify(s1.at.map(a => [+a[0].toFixed(2), +a[1].toFixed(2), a[3]])));
  // pick one up and put it back
  const i = s1.at.findIndex(a => a[3] === 'loose');
  await t.ev(`__p.tap('kraamappel${i + 1}')`);
  ok(await until(async () => (await st()).held, 25), 'a tap on a loose apple: she picks it up');
  await t.sleep(800);
  await t.shot('tmp-shots/apples-4-held.png');
  // (a tap on the cart's counter puts it back; a tap on the basket would give it to the picker)
  const [cx, cy] = await t.ev(`__p.point(2.3, 0.62, 12.8)`);
  await t.click(cx, cy);
  ok(await until(async () => (await st()).restacked === 1, 25), 'a tap on the cart: it goes back on the counter');
  await t.sleep(1500);
  await t.shot('tmp-shots/apples-5-one-back.png');
  console.log('stack', JSON.stringify(await st()).slice(0, 200));
  console.log(fails ? `${fails} FAILED` : 'all ok');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
}
