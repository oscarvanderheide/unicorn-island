// The candy island's walled bay, Oscar's third round (2026-12-18): no way round the wall's ends, the cubs only there once she
// has met the crying bear, the rainbow to climb and slide down again, the boat clear of the jetty, the drum mat on the
// island, and the doughnut ring to float about the pond in once its cub is home. At 750 x 313, with real clicks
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

  // (PART=ring: only the doughnut ring; CORNER=3: only that corner of the pond. The whole run takes over two minutes)
  const part = process.env.PART;
  await story(part === 'ring' ? 'Candy island: the town, the doors open' : 'Candy island, after the blast');
  { const b = (await t.ev(`__p.places('regenboog')`)).biscuit; O = [b[0] + 6, b[1] - 30]; B = [b[0], b[1]]; }
  if (part !== 'ring') {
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
  console.log('  met', JSON.stringify(k1.peek), k1.ring);
  ok(k1.peek[2] && k1.peek[3], 'once she has met the bear, the cubs are there to find');
  }
  if (part === 'bay') return console.log(fails ? `${fails} failed` : 'all good');

  // the doughnut ring, its cub home
  if (part !== 'ring') await story('Candy island: the town, the doors open');
  await t.ev(`__p.placeAt(${B[0] - 6.8}, ${B[1] + 7.6})`); await t.sleep(3000);
  const ring = (await koek()).ring;
  const rp = await t.ev(`__p.screenOf(${B[0] + ring[0]}, 0.15, ${B[1] + ring[1]})`);
  console.log('  ring', ring, 'click', rp && rp.map(Math.round));
  await t.click(rp[0], rp[1]);
  ok(await waitFor(`__p.toy('koek').ride === 'float'`, 12), 'a click on the empty doughnut: she climbs in');
  await t.shot('tmp-shots/bay-float.png');
  const r0 = (await koek()).ring;
  // a finger on the water at the pond's other end: she paddles there
  const wp = await t.ev(`__p.screenOf(${B[0] + (r0[0] > -6.8 ? -9.6 : -4)}, 0, ${B[1] + 10.8})`);
  await t.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: wp[0], y: wp[1], button: 'left', clickCount: 1 });
  await t.sleep(2500);
  await t.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: wp[0], y: wp[1], button: 'left', clickCount: 1 });
  await t.sleep(1500);
  const r1 = (await koek()).ring;
  console.log('  floated', r0, '->', r1);
  ok(Math.hypot(r1[0] - r0[0], r1[1] - r0[1]) > 0.8, 'a finger on the water steers it');
  await t.shot('tmp-shots/bay-float2.png');
  const hp = await t.ev(`(() => { const g = __p.info().girl; return __p.screenOf(g[0], 0.5, g[1]); })()`);
  await t.click(hp[0], hp[1]);
  ok(await waitFor(`!__p.toy('koek').ride && !__p.info().playing`, 8), 'a click on her: she hops ashore');
  const ashore = async what => {
    const g = (await t.ev('__p.info()')).girl, x = g[0] - B[0], z = g[1] - B[1];
    const out = Math.abs(x + 6.8) > 4.9 || Math.abs(z - 10.8) > 1.75;
    console.log('  ashore at', +x.toFixed(2), +z.toFixed(2), 'outside the pond', out);
    ok(out && (await t.ev(`__p.dbg.free(${g[0]}, ${g[1]}, 0)`)), what);
  };
  await ashore('she lands on open ground outside the pond');
  // and out at each corner, by a finger on the land beyond it
  for (const [cx, cz] of [[-2.5, 8.4], [-11.1, 8.4], [-2.5, 13.1], [-12.9, 11.6]].filter((_, i) => !process.env.CORNER || +process.env.CORNER === i)) {
    await t.sleep(1200);
    const ring2 = (await koek()).ring;
    const rq = await t.ev(`__p.screenOf(${B[0] + ring2[0]}, 0.15, ${B[1] + ring2[1]})`);
    await t.click(rq[0], rq[1]);
    if (!(await waitFor(`__p.toy('koek').ride === 'float'`, 14))) { ok(false, 'in again for the corner ' + cx + ',' + cz); continue; }
    const lp = await t.ev(`__p.screenOf(${B[0] + cx}, 0, ${B[1] + cz})`);
    await t.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: lp[0], y: lp[1], button: 'left', clickCount: 1 });
    await t.sleep(300);
    await t.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: lp[0], y: lp[1], button: 'left', clickCount: 1 });
    const off = await waitFor(`!__p.toy('koek').ride && !__p.info().playing`, 14);
    ok(off, 'a tap on the land past the corner ' + cx + ',' + cz + ': she paddles there and climbs out');
    if (off) await ashore('  and stands on open ground');
    await t.shot(`tmp-shots/bay-out-${cx}-${cz}.png`);
  }
  console.log(fails ? `${fails} failed` : 'all good');
}
