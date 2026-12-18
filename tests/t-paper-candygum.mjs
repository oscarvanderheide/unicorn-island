// The bear's green gumball played with real clicks on the screen at 750 x 313, as Oscar did (2026-12-18: "when a green ball
// comes from the gum machine, when i click it, girl just uses it to blow bubble, cant seem to give it to the bear").
// The machine's turns never drop a small green one to chew; a click on the big one while it rolls or peeks takes her into the
// sprinkle heap after it; a click once it lies out has her carry it; she gives it to the bear. She never chews it
const O = [135.049, 53.53];
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8803}/game/?test`);
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
  await t.sleep(1200);
  await t.ev(`__p.story('Candy island: the town, the doors open')`);
  await t.sleep(3500);
  let fails = 0;
  const ok = (c, what) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fails++; };
  const waitFor = async (js, secs) => { for (let i = 0; i < secs * 4; i++) { if (await t.ev(js)) return true; await t.sleep(250); } return false; };
  const clickOn = async name => {
    const p = await t.ev(`__p.screenOf('${name}')`);
    if (!p) return console.log('  (not on screen: ' + name + ')');
    console.log('  click', name, p.map(v => Math.round(v)));
    await t.click(p[0], p[1]);
  };
  const lift = () => t.ev(`__p.toy('taartlift')`), gum = () => t.ev(`__p.toy('kauwgom')`);
  const P = await t.ev(`__p.places('regenboog')`);
  await t.ev(`__p.placeAt(${P.gumball[0] + 1.6}, ${P.gumball[1] + 0.8})`); await t.sleep(2500);
  await t.ev('__p.rich(10)');
  // four turns of the crank, each by a click on the machine
  for (let i = 0; i < 4; i++) {
    await waitFor('!__p.info().playing', 10); await t.sleep(400);
    await clickOn('kauwgomautomaat');
    await t.sleep(i ? 3500 : 1600);
    if (!i) {
      console.log('  ball', (await lift()).ball);
      await t.shot('tmp-shots/gum-roll.png');
      // a click on the big one as it rolls off
      await clickOn('groenekauwgom');
      await t.sleep(400);
    }
  }
  const g = await gum();
  console.log('  machine', JSON.stringify({ cranks: g.cranks, chews: g.chews, out: g.out }));
  ok(!(await t.ev(`__p.dbg.figures.filter(f => /^kauwgom\\d/.test(f.name) && f.g.visible).some(f => f.frame === 2)`)), 'no small green gumball lies about');
  await waitFor('!__p.info().playing', 10);
  // a click on where it went: into the heap after it
  await clickOn('groenekauwgom');
  const out = await waitFor(`__p.toy('taartlift').ball === 'out'`, 25);
  if (!out) { await t.ev(`__p.walkTo(${O[0] + 12}, ${O[1] + 4.2})`); await waitFor(`__p.toy('taartlift').ball === 'out'`, 15); }
  ok(out, 'a click on the big gumball takes her into the heap after it, and out it pops');
  await t.sleep(800);
  await t.shot('tmp-shots/gum-out.png');
  await clickOn('groenekauwgom');
  ok(await waitFor(`__p.toy('gombeer').holding === 4`, 10), 'a click on it lying out: she carries it');
  ok((await gum()).chews === 0, 'she never chewed a gumball');
  await t.shot('tmp-shots/gum-carry.png');
  // to the bear, and a click on him
  for (const [x, z] of [[9, 7], [6, 12.5], [0, 16.5], [-4.8, 14], [-4.6, 8], [-4.6, 4.2], [-4.6, -0.6], [-5, -2]]) {
    await t.ev(`__p.walkTo(${O[0] + x}, ${O[1] + z})`);
    await waitFor(`(() => { const g = __p.info().girl; return Math.hypot(g[0] - ${O[0] + x}, g[1] - ${O[1] + z}) < 0.6; })()`, 12);
  }
  await t.sleep(1500);
  await clickOn('gombeer');
  ok(await waitFor(`__p.toy('gombeer').eaten > 0`, 20), 'a click on the bear: he gets the gumball');
  await t.sleep(2500);
  await t.shot('tmp-shots/gum-given.png');
  console.log(fails ? `${fails} failed` : 'all good');
}
