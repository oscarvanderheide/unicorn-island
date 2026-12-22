// The candy island's walled bay, Oscar's third round (2026-12-18): no way round the wall's ends, the cubs only there once she
// has met the crying bear, the rainbow to climb and slide down again, the boat clear of the jetty, the drum mat on the
// island, and the bears' cart of candy floss: a tap wakes the cub asleep in it, and with it home the floss still answers.
// At 750 x 313, with real clicks
// (the island's middle in the world: read from the page, it has moved before)
let O = [155.049, 53.53];
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const port = process.env.SERVE || 8803;
  let fails = 0;
  const ok = (c, what) => { console.log((c ? 'ok   ' : 'FAIL ') + what); if (!c) fails++; };
  const waitFor = async (js, secs) => { for (let i = 0; i < secs * 4; i++) { if (await t.ev(js)) return true; await t.sleep(250); } return false; };
  const story = async name => {
    await t.go(`http://127.0.0.1:${port}/game/?test`);
    for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1200);
    await t.ev(`__p.story(${JSON.stringify(name)})`); await t.sleep(3500);
    for (let i = 0; i < 40 && (await t.ev('!!__p.info().playing')); i++) await t.sleep(500);
  };
  const go = async (x, z, secs = 14) => {
    await t.ev(`__p.walkTo(${O[0] + x}, ${O[1] + z})`);
    let last = null, still = 0;
    for (let i = 0; i < secs * 4; i++) {
      await t.sleep(250);
      const g = (await t.ev('__p.info()')).girl;
      if (Math.hypot(g[0] - O[0] - x, g[1] - O[1] - z) < 0.5) break;
      if (last && Math.hypot(g[0] - last[0], g[1] - last[1]) < 0.01) { if (++still > 5) break; } else still = 0;
      last = g;
    }
    const g = (await t.ev('__p.info()')).girl;
    return [+(g[0] - O[0]).toFixed(1), +(g[1] - O[1]).toFixed(1)];
  };
  const koek = () => t.ev(`__p.toy('koek')`);
  let B = [O[0] - 6, O[1] + 30]; // (the bay's own measure: biscuit-gate.js X, Z)

  // (PART=bay | cart: only the first part, or only the cart)
  const part = process.env.PART;
  await story('Candy island, after the blast');
  { const b = (await t.ev(`__p.places('regenboog')`)).biscuit; O = [b[0] + 6, b[1] - 30]; B = [b[0], b[1]]; }
  if (part !== 'cart') {
  const k0 = await koek();
  console.log('  bay', JSON.stringify(k0));
  ok(!k0.peek[2] && !k0.peek[3], 'before she has met the bear, no cub peeks out');
  // the wall's two ends, the doors shut
  let at = await go(-24.4, 33.6); at = await go(-33.4, 31.0); at = await go(-35.4, 24.0);
  console.log('  west end', JSON.stringify(at));
  ok(at[1] > 28.9, 'round the wall\'s west end she cannot go');
  await t.shot('tmp-shots/bay-westend.png');
  await t.ev(`__p.placeAt(${O[0] + 9}, ${O[1] + 33})`); await t.sleep(2000);
  at = await go(12.6, 31.0); at = await go(15.4, 24.0);
  console.log('  east end', JSON.stringify(at));
  ok(at[1] > 28.9, 'nor round its east end');
  await t.shot('tmp-shots/bay-eastend.png');
  // the rainbow: up its clouds and down
  await t.ev(`__p.placeAt(${O[0] - 25}, ${O[1] + 36})`); await t.sleep(2500);
  await t.shot('tmp-shots/bay-rainbow.png');
  const rb = await t.ev(`__p.screenOf(${B[0] - 21.2}, 2.4, ${B[1] + 3.6})`);
  console.log('  click rainbow', rb && rb.map(Math.round));
  await t.click(rb[0], rb[1]);
  const climbed = await waitFor(`__p.toy('regenboog').mode === 'climb'`, 15);
  await t.shot('tmp-shots/bay-climb.png');
  ok(climbed, 'a click on the rainbow: she hops up its clouds');
  ok(await waitFor(`!__p.info().playing && __p.toy('regenboog').rides > 0`, 20), 'and slides down again');
  await t.shot('tmp-shots/bay-slid.png');
  // the boat and the drums' mat
  const P = await t.ev(`__p.places('regenboog')`);
  await t.ev(`__p.placeAt(${P.start[0]}, ${P.start[1]})`); await t.sleep(3000);
  await t.shot('tmp-shots/bay-jetty.png');
  await t.ev(`__p.placeAt(${P.drums[0] + 0.4}, ${P.drums[1] + 1.8})`); await t.sleep(3000);
  await t.shot('tmp-shots/bay-drums.png');
  // the cubs once she has met him
  await t.ev(`__p.tap('honingbeer')`);
  await waitFor(`__p.toy('koek').met`, 20); await t.sleep(9000);
  const k1 = await koek();
  console.log('  met', JSON.stringify(k1.peek));
  ok(k1.peek[2] && k1.peek[3], 'once she has met the bear, the cubs are there to find');
  }
  if (part === 'bay') return console.log(fails ? `${fails} failed` : 'all good');

  // the cart, before she has met him (nobody in it), with the cub in it, and with the cub home
  const cartTap = async () => {
    const [x, z] = (await koek()).cart, p = await t.ev(`__p.screenOf(${B[0] + x}, 0.8, ${B[1] + z})`);
    await t.click(p[0], p[1]);
  };
  const beside = async (secs = 2.5) => { await t.ev(`__p.placeAt(${B[0] - 6}, ${B[1] + 7})`); await t.sleep(secs * 1000); };
  if (part === 'cart') {
    await beside();
    await cartTap();
    ok(await waitFor(`__p.toy('koek').puffs === 1`, 12), 'before she has met the bear: a tap on the cart and the floss puffs');
    ok(!(await koek()).waking, 'and nobody is in it');
    await t.ev(`__p.placeAt(${B[0] + 0.2}, ${B[1] + 5})`); await t.sleep(1500);
    await t.ev(`__p.tap('honingbeer')`);
    await waitFor(`__p.toy('koek').met`, 20); await t.sleep(5000);
  }
  await beside();
  await t.shot('tmp-shots/bay-cart-0.png');
  ok(await waitFor(`__p.toy('koek').ears > 0.44`, 12), 'the sleeper breathes: its ears come up out of the floss');
  await t.shot('tmp-shots/bay-cart-1.png');
  await cartTap();
  ok(await waitFor(`__p.toy('koek').waking`, 12), 'a tap on the cart: it wakes');
  await t.sleep(1100); await t.shot('tmp-shots/bay-cart-2.png');
  ok(await waitFor(`__p.toy('koek').returning === 2`, 8), 'and hops out');
  await t.sleep(900); await t.shot('tmp-shots/bay-cart-3.png');
  ok(await waitFor(`__p.toy('koek').cubs >= 1 && __p.toy('koek').returning === undefined`, 14), 'and is home with its father');
  const n = (await koek()).puffs;
  await cartTap();
  ok(await waitFor(`__p.toy('koek').puffs === ${n + 1}`, 12), 'with it home the floss still answers');
  ok(!(await koek()).waking, 'and nobody comes out twice');
  console.log(fails ? `${fails} failed` : 'all good');
}
