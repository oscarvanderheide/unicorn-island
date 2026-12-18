// The candy town (set-regenboog.js, 2026-12-18): the gummy bear's task, the bubble up the cake, the top. At 750 × 313.
//   SERVE=8803 PORT=9403 node cdp.mjs tests/t-paper-candytown.mjs   (PART=bear|lift: only that part)
export default async function (t) {
  const port = process.env.SERVE || 8765, part = process.env.PART || 'all';
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const story = async name => {
    await t.go(`http://127.0.0.1:${port}/game/?test`);
    for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(250);
    await t.sleep(1200);
    await t.ev(`__p.story(${JSON.stringify(name)})`);
    await t.ev(`__p.speed(${process.env.SPEED || 3})`);
    await t.sleep(3000);
    for (let i = 0; i < 40 && (await t.ev('!!__p.info().playing')); i++) await t.sleep(500);
  };
  const lift = () => t.ev(`__p.toy('taartlift')`);
  const log = async (what, v) => console.log(what, JSON.stringify(v === undefined ? await lift() : v));
  const waitFor = async (js, secs) => { for (let i = 0; i < secs * 4; i++) { if (await t.ev(js)) return true; await t.sleep(250); } return false; };
  const W = async () => (await t.ev(`__p.places('regenboog')`));
  const O = [135.049, 53.53];
  // walk her by these spots (the set's measure), each a tap's reach, as a child taps her way along
  const via = async (...pts) => {
    for (const [x, z] of pts) {
      await t.ev(`__p.walkTo(${O[0] + x}, ${O[1] + z})`);
      await waitFor(`(() => { const g = __p.info().girl; return Math.hypot(g[0] - ${O[0] + x}, g[1] - ${O[1] + z}) < 0.6; })()`, 12);
      const g = (await t.ev('__p.info()')).girl;
      console.log('  at', +(g[0] - O[0]).toFixed(1), +(g[1] - O[1]).toFixed(1), 'for', x, z);
    }
  };
  if (part === 'all' || part === 'bear') {
    await story('Candy island: the town, the doors open');
    const P = await W();
    await log('info', await t.ev('__p.info()'));
    await t.ev(`__p.placeAt(${P.gummy[0] + 2.2}, ${P.gummy[1] + 1.6})`); await t.sleep(1500);
    await t.shot('tmp-shots/ct-01-pale.png'); await log('pale');
    await log('bear', await t.ev(`__p.toy('gombeer')`));
    // a game won in the memory house: the sweet hops out of its door
    // (placeAt puts her baby just north of her: she walks up to the house, so it trails behind her as in play)
    await t.ev(`__p.placeAt(${P.memory[0] + 1.2}, ${P.memory[1] + 4.6})`); await t.sleep(1200);
    await via([P.memory[0] + 1.2 - O[0], P.memory[1] + 1.8 - O[1]]); await t.sleep(1500);
    await t.ev(`__p.toyDo('huisje-memory', 'win')`); await t.sleep(1800);
    await t.shot('tmp-shots/ct-02-prize.png'); await log('prize');
    await t.ev(`__p.tap('prijssnoep')`); await waitFor(`__p.toy('gombeer').holding >= 0`, 8);
    await log('holding', await t.ev(`__p.toy('gombeer')`));
    await via([-19.1, 6.0], [-19.1, 9.6], [-16, 17], [-9, 21.5], [-5.2, 15], [-4.6, 8], [-4.6, 4.2], [-4.6, -0.6], [-5, -2]);
    await t.ev(`__p.tap('gombeer')`); await waitFor(`__p.toy('gombeer').eaten > 0`, 20); await t.sleep(3000);
    await t.shot('tmp-shots/ct-03-red.png'); await log('ate one'); await log('bear', await t.ev(`__p.toy('gombeer')`));
    // the gumball: a turn of the machine sends the green one rolling into the sprinkle heap
    await t.ev(`__p.placeAt(${P.gumball[0] + 2.2}, ${P.gumball[1] - 0.6})`); await t.sleep(1500);
    await t.ev('__p.rich(10)'); await t.ev(`__p.tap('kauwgomautomaat')`); await t.sleep(4000);
    await log('crank', await t.ev(`__p.toy('kauwgom')`));
    await t.sleep(1200); await t.shot('tmp-shots/ct-04-roll.png'); await log('rolling');
    await waitFor(`__p.toy('taartlift').ball === 'hidden'`, 8); await log('hidden');
    await waitFor(`!__p.info().playing`, 20);
    await via([15, 1.5], [12.6, 3.6], [12.0, 4.0]);
    await waitFor(`__p.toy('taartlift').ball === 'out'`, 10); await t.sleep(600);
    await log('girl', (await t.ev('__p.info()')).girl);
    await t.shot('tmp-shots/ct-05-found.png'); await log('found');
    await t.ev(`__p.tap('groenekauwgom')`); await waitFor(`__p.toy('gombeer').holding === 4`, 8);
    await via([9, 7], [6, 12.5], [0, 16.5], [-4.8, 14], [-4.6, 8], [-4.6, 4.2], [-4.6, -0.6], [-5, -2]);
    await t.ev(`__p.tap('gombeer')`); await waitFor(`__p.toy('gombeer').eaten > 1`, 20); await t.sleep(1500);
    await t.shot('tmp-shots/ct-06-rainbow.png'); await log('rainbow');
    await t.sleep(4000); await t.shot('tmp-shots/ct-07-door.png'); await log('door');
  }
  if (part === 'all' || part === 'lift') {
    if (part === 'lift') await story('Candy island: the gummy bear a rainbow (the cake opens)');
    await t.sleep(1500);
    // (since 2026-12-18 the bear sits inside: in at the open arch, and a tap on him)
    await t.ev(`__p.tap('taartdeur')`);
    await waitFor(`__p.stats().set === 'taart'`, 12); await t.sleep(1500);
    await t.ev(`__p.tap('gombeer')`);
    await waitFor(`__p.toy('taartlift').blowing`, 10);
    for (let i = 0; i < 4; i++) { await t.sleep(500); await t.shot(`tmp-shots/ct-1${i}-blow.png`); }
    await log('room', await t.ev('__p.info()'));
    for (let i = 0; i < 4; i++) { await t.sleep(700); await t.shot(`tmp-shots/ct-2${i}-rise.png`); await log('rise', await t.ev(`__p.toy('bel')`)); }
    await waitFor(`__p.stats().set === 'regenboog'`, 10); await t.sleep(600);
    await t.shot('tmp-shots/ct-30-top.png'); await log('top', await t.ev('__p.info()'));
    await t.sleep(2500); await t.shot('tmp-shots/ct-31-top.png');
    await waitFor(`__p.toy('mamavlucht').film || __p.toy('mamavlucht').gather`, 8); await log('mama', await t.ev(`__p.toy('mamavlucht')`));
    for (let i = 0; i < 40 && (await t.ev('!!__p.info().playing || __p.toy("mamavlucht").gather')); i++) {
      await t.sleep(1500);
      if (i % 2 === 0) await t.shot(`tmp-shots/ct-4${String(i / 2).padStart(2, '0')}-mama.png`);
    }
    await log('mama after', await t.ev(`__p.toy('mamavlucht')`));
    await t.sleep(1000); await t.shot('tmp-shots/ct-50-sister.png');
    // her sister down the slide (Oscar 2026-12-18: "sister should not walk down the cake but take the slide")
    for (let i = 0; i < 6; i++) { await t.sleep(600); await t.shot(`tmp-shots/ct-50${i}-sisterslide.png`); await log('sister', await t.ev('(() => { const z = __p.dbg.figures.find(f => f.name === "zus"); return z && [+z.x.toFixed(1), +(z.floatY ?? z.y).toFixed(2), +z.z.toFixed(1), z.poseName]; })()')); }
    // up there a tap on the cake does nothing; the slide is the way down, to the square
    const g0 = (await t.ev('__p.info()')).girl;
    await t.ev(`__p.tap('taart')`); await t.sleep(1500);
    await log('tap cake on top', [g0, (await t.ev('__p.info()')).girl]);
    await t.ev(`__p.tap('glijbaan')`);
    await waitFor(`__p.toy('macaronberg').riding`, 8);
    for (let i = 0; i < 6; i++) { await t.sleep(1300); await t.shot(`tmp-shots/ct-5${i + 1}-slide.png`); }
    await waitFor(`!__p.toy('macaronberg').riding`, 10); await t.sleep(1500);
    const g1 = (await t.ev('__p.info()')).girl; await log('down', { girl: g1.map(v => +v.toFixed(2)), uni: (await t.ev('__p.info()')).uni, set: g1 && [+(g1[0] - O[0]).toFixed(1), +(g1[1] - O[1]).toFixed(1)] });
    await t.shot('tmp-shots/ct-57-landed.png');
    // back to her baby on the lawn by the cake: the film's second half
    await via([-4.8, 14], [-4.6, 8], [-4.6, 4.2], [-4.6, -0.6], [-3, -1.4]);
    const land = (await t.ev(`__p.toy('mamavlucht')`)).land;
    await t.ev(`__p.walkTo(${land[0] - 1.2}, ${land[1] + 0.6})`);
    await waitFor(`__p.toy('mamavlucht').film2`, 15); await log('film2', await t.ev(`__p.toy('mamavlucht')`));
    for (let i = 0; i < 40 && (await t.ev('__p.toy("mamavlucht").film2')); i++) {
      await t.sleep(1500);
      if (i % 2 === 0) await t.shot(`tmp-shots/ct-6${String(i / 2).padStart(2, '0')}-film2.png`);
    }
    await t.sleep(2000); await log('mama done', await t.ev(`__p.toy('mamavlucht')`));
    await t.shot('tmp-shots/ct-70-done.png');
    await t.shot('tmp-shots/ct-32-after.png'); await log('after', await t.ev('__p.info()'));
  }
}
