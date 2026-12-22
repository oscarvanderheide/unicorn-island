// The candy market's sugar (sugar.js): a tap on the sacks and an alpaca takes one to the candy floss lady, who waves; picked
// up on the way, the sack goes back; the paintings swing, the trough and the cart's sacks answer; the sheet lies whole in the
// painting corner's picture.   SERVE=8852 PORT=9452 node cdp.mjs tests/t-paper-candysugar.mjs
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
  const st = () => t.ev(`__p.toy('suiker')`);
  const until = async (f, secs) => { for (let i = 0; i < secs * 4; i++) { if (await f()) return true; await t.sleep(250); } return false; };
  const click = async name => { const p = await t.ev(`__p.screenOf('${name}')`); if (p) await t.click(p[0], p[1]); return !!p; };
  await t.ev(`__p.placeAt(${P.alpacas[0] + 0.7}, ${P.alpacas[1] + 1.2})`); await t.sleep(2200);
  await t.shot('tmp-shots/sugar-0.png');
  await t.ev(`__p.tap('suikerzakken')`);
  ok(await until(async () => (await st()).phase, 3), 'a tap on the sacks: an alpaca comes for one');
  ok(await until(async () => (await st()).phase === 'go', 14), 'the sack is on its back');
  await t.sleep(1500);
  await t.shot('tmp-shots/sugar-1-go.png');
  ok(await until(async () => (await st()).runs === 1, 25), 'it brings it to the cart');
  ok((await t.ev(`__p.toy('suikerspin')`)).mode === 'wave', 'the lady waves');
  await t.shot('tmp-shots/sugar-2-there.png');
  await t.sleep(2000);
  // she gets her floss as before
  await t.ev(`__p.tap('suikerspin')`);
  ok(await until(async () => (await t.ev(`__p.toy('suikerspin')`)).held, 14), 'and she still spins her a candy floss');
  await t.sleep(700);
  await t.shot('tmp-shots/sugar-3-floss.png');
  // onto the palette
  await t.ev(`__p.placeAt(${P.paint[0]}, ${P.paint[1]})`); await t.sleep(1500);
  await t.ev(`__p.walkTo(${P.paint[0] + 3.6}, ${P.paint[1]})`); await t.sleep(4500);
  console.log('camera on the palette:', await t.ev(`__p.shots().on`));
  await t.shot('tmp-shots/sugar-4-palette.png');
  await t.ev(`__p.tap('schilderij1')`); await t.sleep(250);
  await t.shot('tmp-shots/sugar-5-swing.png');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught/i.test(l)).slice(0, 3)));
  console.log(bad ? `${bad} FAILED` : 'all good');
}
