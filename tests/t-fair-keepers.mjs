// Who works on the fair's street: ONLY=white|tour|panda|sloth|mole|parade|along node cdp.mjs tests/t-fair-keepers.mjs   (pictures tmp-shots/kp-<part>-*.png)
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    only = process.env.ONLY || 'panda',
    o = [155.05, 53.53],
    toy = n => js(`__p.toy('${n}')`),
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
      await t.ev(`(() => { const e = document.getElementById('devfast'); if (e) (e.parentElement === document.body ? e : e.parentElement).style.display = 'none'; })()`);
    };
  let n = 0;
  const shot = what => t.shot(`tmp-shots/kp-${only}-${String(n++).padStart(2, '0')}-${what}.png`),
    until = async (f, secs, what) => {
      for (let i = 0; i < secs * 10; i++) {
        if (await f()) return true;
        await t.sleep(100);
      }
      console.log('FAIL  waited in vain for', what);
      return false;
    },
    tap = async (name, up = 0.5) => {
      const s = await js(`(() => { const f = __p.dbg.figures.find(q => q.name === '${name}'); return __p.screenOf(f.x, f.y + f.H * ${up}, f.z); })()`);
      console.log('     tap', name, JSON.stringify(s?.map(Math.round)), await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      await t.click(s[0], s[1]);
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story('${only === 'white' ? 'The fair: through the great doors, all white' : 'The fair: together again, along the ribbon'}')`);
  await t.sleep(2500);
  await ready();
  if (only !== 'white') await t.ev(`__p.placeAt(${o[0] - 3}, ${o[1] + 20.2})`);
  await t.sleep(1500);
  await shot('begin');
  if (only === 'tour') {
    for (const who of ['giraf', 'kangoeroe']) {
      await t.ev(`(__p.dbg.sets().find(s => s.name === 'regenboog').toys.popcornkar.go(), true)`);
      await until(async () => (await toy('popcornkar')).tour?.i === 1, 12, 'the cart on its way to ' + who);
      await shot(who + '-way');
      if (who === 'kangoeroe')
        for (const i of [2, 3, 4]) {
          await until(async () => ((await toy('popcornkar')).tour?.i ?? 9) >= i, 12, 'the cart on to ' + i);
          await shot(who + '-way' + i);
        }
      await until(async () => (await toy('popcornkar')).tour?.back !== false || (await toy('popcornkar')).tour.i > (who === 'giraf' ? 2 : 4), 15, 'the cart at ' + who);
      await t.sleep(700);
      await shot(who + '-serve');
      await t.sleep(500);
      await shot(who + '-eats');
      await until(async () => !(await toy('popcornkar')).tour, 25, 'the cart home again from ' + who);
      console.log('ok    to', who, 'and home again', JSON.stringify((await toy('popcornkar')).at));
    }
  }
  if (only === 'panda')
    for (let i = 0; i < 2; i++) {
      await tap('popcornpanda', 0.4);
      for (const ms of i ? [250, 350, 400, 400] : [250, 300]) {
        await t.sleep(ms);
        await shot('tap' + i);
      }
      await t.sleep(900);
    }
  if (only === 'sloth')
    for (let i = 0; i < 3; i++) {
      await tap('luiaard', 0.5);
      for (const ms of [[500, 500], [450, 300], [900, 700, 700, 900]][i]) {
        await t.sleep(ms);
        await shot('tap' + i);
        console.log('     ', JSON.stringify(await toy('luiaard')));
      }
      await until(async () => !(await toy('luiaard')).act && !(await toy('luiaard')).rush, 20, 'the end of his joke');
    }
  // the parade: she stands in the middle; or right on its way, and then walks along
  if (only === 'parade' || only === 'along') {
    if (only === 'along') await t.ev(`__p.placeAt(${o[0] - 0.2}, ${o[1] + 21})`);
    await until(async () => !(await toy('popcornkar')).tour, 30, 'the cart home');
    await t.ev(`(__p.toyDo('optocht', 'go'), true)`);
    await until(async () => (await toy('optocht')).does === 'line', 12, 'the drum roll');
    await t.sleep(400);
    await shot('line');
    await until(async () => (await toy('optocht')).does === 'march', 8, 'the march');
    const seen = [];
    for (let i = 0; i < 9; i++) {
      await t.sleep(i ? 750 : 300);
      // (at first she stands in the way; then she walks along, between the zebra and the hippo)
      if (only === 'along' && i === 5)
        await t.ev(`(() => { const [a, b] = ['zebra', 'nijlpaard'].map(n => __p.dbg.figures.find(f => f.name === 'gast-' + n)); window.mee = setInterval(() => __p.walkTo((a.x + b.x) / 2, (a.z + b.z) / 2), 150); })()`);
      if (only === 'parade' && i === 4) await tap('gast-zebra', 0.5);
      if (i % 2 === 0) await shot('march');
      const q = await toy('optocht');
      if (!q.does) break;
      seen.push(q.s, q.along);
      // (nobody walks through anybody)
      const d = await js(`(() => { const z = __p.dbg.figures.filter(f => /^(girl|zus|unicorn)$/.test(f.name) && f.g.visible), a = __p.dbg.figures.filter(f => /^gast-|popcornpanda/.test(f.name)); let m = [9]; for (const p of z) for (const q of a) { const d = Math.hypot(p.x - q.x, p.z - q.z); if (d < m[0]) m = [+d.toFixed(2), p.name, q.name]; } return m; })()`);
      console.log(d[0] < 0.6 && !(only === 'along' && i > 4) ? 'FAIL ' : 'ok   ', 'nearest to each other', JSON.stringify(d));
    }
    await t.ev(`(clearInterval(window.mee), true)`);
    console.log('     how far, how long along', JSON.stringify(seen));
    await until(async () => !(await toy('optocht')).does, 25, 'the end of the march');
    await t.sleep(300);
    await shot('cheer');
    await until(async () => !(await toy('popcornkar')).tour, 20, 'the cart home again');
    await t.sleep(1500);
    await shot('home');
  }
  if (only === 'mole') {
    await until(async () => !(await toy('popcornkar')).tour, 30, 'the cart home');
    await until(async () => !(await toy('mol')).on, 10, 'the basket up');
    await tap('mol', 0.5);
    for (const ms of [450, 450, 500, 700, 700]) {
      await t.sleep(ms);
      await shot('basket');
    }
    console.log('     ', JSON.stringify(await toy('mol')));
  }
}
