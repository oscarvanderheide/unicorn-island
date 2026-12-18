// The cake since 2026-12-18 (Oscar: "the cake should not have a door but always be open. inside, the gummy bear should be"):
// walk in at the arch with the gumball, he eats it (a rainbow bear, the red sweet given before), a tap on him and the
// bubble takes her up; down by the slide, in again, a tap, and up again
const O = [135.049, 53.53];
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 60 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1200);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.ev(`__p.speed(${process.env.SPEED || 3})`);
  await t.sleep(3500);
  let fails = 0;
  const ok = (c, what) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fails++; };
  const waitFor = async (js, secs) => { for (let i = 0; i < secs * 4; i++) { if (await t.ev(js)) return true; await t.sleep(250); } return false; };
  const where = () => t.ev('__p.stats().set');
  const clickOn = async name => {
    // (the cake's arch is no figure: its middle, in the world, CAKE (-2, -8.6) and 1.79 out south-west, on the garden 1.5 up)
    const p = name === 'taartdeur'
      ? await t.ev(`__p.screenOf(${O[0] - 2 - 1.79}, 2.05, ${O[1] - 8.6 + 1.79})`)
      : await t.ev(`__p.screenOf('${name}')`);
    if (!p) return console.log('  (not on screen: ' + name + ')');
    await t.click(p[0], p[1]);
  };
  await t.ev('__p.gear({ bearFound: 1, bearSweets: 1, sawMama: true, babyFell: true })');
  const P = await t.ev(`__p.places('regenboog')`);
  await t.ev(`__p.placeAt(${P.gumball[0] + 1.6}, ${P.gumball[1] + 0.8})`); await t.sleep(2500);
  await t.ev('__p.rich(10)');
  await clickOn('kauwgomautomaat');
  ok(await waitFor(`__p.toy('taartlift').ball === 'out'`, 12), 'the big green gumball rolls out');
  await t.sleep(600);
  await clickOn('groenekauwgom');
  ok(await waitFor(`__p.toy('gombeer').holding === 4`, 10), 'she carries it');
  // in at the cake's arch
  await t.ev(`__p.placeAt(${P.door[0]}, ${P.door[1] + 0.6})`); await t.sleep(2000);
  await t.shot('tmp-shots/cake-arch.png');
  await clickOn('taartdeur');
  ok(await waitFor(`__p.stats().set === 'taart'`, 12), 'a click on the arch: she walks into the cake');
  await t.sleep(2500);
  ok((await t.ev(`__p.toy('gombeer')`)).holding === 4, 'with the gumball still in her hands');
  await t.shot('tmp-shots/cake-in.png');
  await clickOn('gombeer');
  ok(await waitFor(`__p.toy('gombeer').eaten > 0`, 12), 'a click on the bear: he eats it');
  await t.sleep(2500);
  ok((await t.ev(`__p.toy('gombeer')`)).colour === 'regenboog' || (await t.ev(`__p.gear().bearRainbow`)), 'a rainbow bear');
  await t.shot('tmp-shots/cake-rainbow.png');
  console.log('  bear', JSON.stringify(await t.ev(`__p.toy('gombeer')`)));
  for (let round = 1; round <= 2; round++) {
    await waitFor('!__p.info().playing', 8);
    await clickOn('gombeer');
    ok(await waitFor(`__p.toy('taartlift').blowing`, 8), `round ${round}: a click on him, he blows her bubble`);
    await t.sleep(3000);
    await t.shot(`tmp-shots/cake-blow${round}.png`);
    ok(await waitFor(`__p.stats().set === 'regenboog' && __p.info().girl[2] > 4`, 25), `round ${round}: up she goes, onto the cake's top`);
    await t.sleep(3000);
    await t.shot(`tmp-shots/cake-top${round}.png`);
    if (round === 2) break;
    // down the slide, and in again
    await t.ev(`__p.tap('glijbaan')`).catch(() => {});
    await waitFor(`__p.info().girl[2] < 2`, 20);
    await t.sleep(1500);
    await t.ev(`__p.placeAt(${P.door[0]}, ${P.door[1] + 0.6})`); await t.sleep(1800);
    await clickOn('taartdeur');
    ok(await waitFor(`__p.stats().set === 'taart'`, 12), 'in again at the arch');
    await t.sleep(2500);
  }
  console.log(fails ? `${fails} failed` : 'all good');
}
