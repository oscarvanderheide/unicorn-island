// The hatching up close, as contact sheets taken inside the page (film.mjs): the sun, the egg, the hug, mama's light, the
// dream and the way down. ONLY=look|turns|sun|rays|clouds|flyoff|egg|hug|stills|light|dream|slide (several with a comma). WHO=fenna: she is the one played.
//   ONLY=egg,hug node cdp.mjs tests/t-paper-hatchlook.mjs      sheets: tmp-shots/hl-<part>[-fenna].png
import { film } from './film.mjs';
export default async function (t) {
  const port = process.env.SERVE || 8765, only = (process.env.ONLY || 'sun,egg,hug,light').split(','), who = process.env.WHO || 'anna';
  const has = p => only.includes(p), name = p => `tmp-shots/hl-${p}${who === 'fenna' ? '-fenna' : ''}.png`;
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m);
  const until = async (expr, secs) => { for (let i = 0; i < secs * 20; i++) { const v = await t.ev(expr); if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true; await t.sleep(50); } return false; };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const open = async q => { await t.go(`http://127.0.0.1:${port}/game/?test&who=${who}${q || ''}`); for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(500); };
  const nest = () => t.ev(`__p.toy('nest')`);
  const clickAt = async (x, y, z) => { const [sx, sy] = await t.ev(`__p.point(${x}, ${y}, ${z})`); await t.click(sx, sy); };
  if (has('dream')) {
    await open();
    // (the first story point starts the page afresh)
    await t.ev(`__p.storyPoint(__p.storyPoints()[0])`);
    await t.sleep(1500);
    ok(await until('!!window.__p', 30), 'the very start');
    await t.sleep(5500);
    if (has('leap')) {
      // (frame by frame: the leap)
      await t.sleep(6100);
      const l = await film(t, { every: 0.1, n: 48, crop: [265, 0, 220, 170], cols: 8, scale: 1 });
      await l.save(name('leap-dream'));
      return;
    }
    await t.sleep(700); await t.shot(name('dream-0')); await t.sleep(1500); await t.shot(name('dream-1')); await t.sleep(600);
    const r = await film(t, { every: 0.45, n: 24, crop: [265, 0, 220, 170], cols: 7, scale: 1 });
    await r.save(name('dream'));
  }
  if (has('light')) {
    // (from the top with the baby there, straight to mama bowing her head)
    await open();
    ok(await t.ev(`__p.storyPoint('The unicorn is out (she can ride her)')`), 'the unicorn is out');
    await t.sleep(3000);
    await t.ev(`{ const p = __p.places('wei').top; __p.placeAt(p[0], p[1]); }`);
    await t.ev(`__p.evening()`);
    await t.sleep(1500);
    await t.ev(`__p.toyDo('summit', 'start')`);
    await t.sleep(2500);
    await t.ev(`__p.watch('excuse', 3); __p.toyDo('summit', 'seek', 19)`);
    const r = await film(t, { every: 0.7, n: 30, crop: [0, 0, 750, 313], cols: 5, scale: 0.5, info: `__p.toy('summit').t` });
    await r.save(name('light'));
  }
  if (has('look')) {
    // (both turned to the egg, whichever way the one who is played walked last; both girls played)
    for (const g of ['anna', 'fenna']) {
      await t.go(`http://127.0.0.1:${port}/game/?test&who=${g}`);
      ok(await until('!!window.__p', 30), g);
      await t.ev(`__p.storyPoint('The mountain: the egg up to the nest on the top')`);
      await t.sleep(4000);
      const n = (await nest()).nestAt, seen = [];
      // (really walking: north up to the nest, her back to us)
      await t.ev(`__p.placeAt(${n[0] - 0.95}, ${n[2] + 0.25})`);
      await t.sleep(300);
      await t.ev(`__p.keys(['w'])`); await t.sleep(90); await t.ev(`__p.keys([])`);
      seen.push('walked north: ' + (await nest()).stand[0]);
      await t.ev(`__p.tap('nest')`);
      ok(await until(`__p.toy('nest').inNest`, 8), 'the egg hops in');
      const turned = async when => {
        for (const v of ['back', 'front', 'side']) {
          await t.ev(`__p.face('${v}')`);
          await t.sleep(150);
          const [a, z] = (await nest()).stand;
          ok(a[0] === 'side' && a[1] === 1, `${when}, last look ${v}: she looks at the egg ${a}, her sister ${z}`);
        }
      };
      await turned('the sun');
      await t.sleep(3000);
      await t.shot(`tmp-shots/hl-look-${g}-sun.png`);
      for (let i = 0; i < 12 && (await nest()).taps < 3; i++) { await clickAt(...(await nest()).sunAt); await t.sleep(1000); }
      ok(await until(`__p.toy('nest').hatching`, 20), 'it hatches');
      await turned('the hatching');
      await until(`__p.toy('nest').t >= 9.5`, 30);
      await t.shot(`tmp-shots/hl-look-${g}-egg.png`);
      console.log(seen.join(' '), JSON.stringify((await nest()).stand));
      await until(`__p.toy('nest').t >= 25`, 30);
      await t.shot(`tmp-shots/hl-look-${g}-hug.png`);
    }
    return;
  }
  if (has('turns')) {
    // (down the slide one after the other, each girl played once: she, the unicorn, her sister. At the game's normal speed)
    await t.go(`http://127.0.0.1:${port}/game/?test`);
    ok(await until('!!window.__p', 30), 'the game');
    await t.ev(`__p.storyPoint('The mountain: the egg up to the nest on the top')`);
    await t.sleep(4000);
    if ((await t.ev('__p.who().girl')) !== who) await t.ev('__p.swap()');
    await t.sleep(800);
    ok((await t.ev('__p.who().girl')) === who, 'played by ' + who);
    await t.ev(`__p.toyDo('nest', 'seek', 0)`);
    await until(`__p.toy('nest').t >= 9.5`, 40);
    await t.shot(name('look-egg'));
    console.log('how they stand', JSON.stringify((await nest()).stand));
    ok(await until(`__p.toy('summit').going`, 60), 'the stars');
    ok(await until(`__p.toy('nest').looked && !__p.toy('summit').going && !__p.info().playing`, 90), 'morning');
    await t.sleep(1500);
    ok(await t.ev(`__p.toy('nest').waits`), 'her sister waits by the slide');
    await t.ev(`__p.speed(1)`);
    await t.ev(`__p.tap('waterglijbaan')`);
    const r = await film(t, { every: 0.12, n: 120, crop: [165, 20, 420, 273], cols: 10, scale: 0.8, info: '``' });
    await r.save(name('turns'));
    return;
  }
  if (has('flyoff')) {
    // (off the mountain on the unicorn: the castle's clouds turn to the other side)
    // (the first point in the book where she has wings and the castle is still in its clouds)
    const WINGS = 'The castle island';
    await open();
    ok(await t.ev(`__p.storyPoint(${JSON.stringify(WINGS)})`), 'she has her wings');
    await t.sleep(3000);
    await t.ev(`{ const p = __p.places('wei').top; __p.placeAt(p[0], p[1]); }`);
    await t.sleep(1200);
    await t.ev(`(__p.ride().on || __p.mount(), true)`);
    await t.sleep(900);
    const r = await film(t, { every: 0.6, n: 24, crop: [0, 0, 750, 313], cols: 4, scale: 0.6 });
    await t.ev(`__p.fly()`);
    await t.sleep(400);
    await t.ev(`{ const p = __p.places('kasteel').start; __p.flyTo(p[0], p[1]); }`);
    await r.save(name('flyoff'));
  }
  if (has('clouds')) {
    // (the castle's clouds from the mountain, by day and under the stars)
    await open();
    ok(await t.ev(`__p.storyPoint('The unicorn is out (she can ride her)')`), 'the unicorn is out');
    await t.sleep(3000);
    await t.ev(`{ const p = __p.places('wei').top; __p.placeAt(p[0], p[1]); }`);
    await t.sleep(1500);
    await t.ev(`__p.toyDo('summit', 'start')`);
    await t.sleep(3500);
    await t.shot(name('clouds-day'));
    await t.ev(`__p.evening()`);
    await t.ev(`__p.toyDo('summit', 'seek', 13)`);
    await t.sleep(1500);
    await t.shot(name('clouds'));
    return;
  }
  if (['sun', 'egg', 'hug', 'slide', 'stills', 'rays', ...(has('dream') ? [] : ['leap'])].some(has)) {
    await open();
    ok(await t.ev(`__p.storyPoint('The mountain: the egg up to the nest on the top')`), 'the mountain');
    await t.sleep(4000);
    ok((await t.ev('__p.who().girl')) === who, 'played by ' + who);
    if (has('slide') && !has('sun') && !has('egg') && !has('hug')) {
      // (the sun film first, for her sister; then past the hatching)
      await t.ev(`__p.toyDo('nest', 'seek', 0)`);
    } else if (!has('sun') && !has('rays')) await t.ev(`__p.toyDo('nest', 'seek', 0)`);
    else {
    const n = (await nest()).nestAt;
    await clickAt(n[0], n[1] + 0.1, n[2]);
    ok(await until(`__p.toy('nest').inNest`, 8), 'the egg hops in');
    if (has('sun')) { const r = await film(t, { every: 0.6, n: 16, crop: [0, 0, 750, 313], cols: 4, scale: 0.6 }); await r.save(name('sun')); }
    await t.sleep(3500);
    for (let i = 0; i < 12 && (await nest()).taps < 3; i++) {
      const n0 = (await nest()).taps;
      await clickAt(...(await nest()).sunAt);
      if (has('rays') && (await nest()).taps > n0) { const r = await film(t, { every: 0.35, n: 9, crop: [0, 0, 750, 313], cols: 3, scale: 0.7 }); await r.save(name('rays' + (n0 + 1))); }
      else await t.sleep(2200);
    }
    }
    ok(await until(`__p.toy('nest').hatching`, 20), 'it hatches');
    // (whole pictures of the moments that matter)
    if (has('stills')) for (const at of [9.1, 10.7, 13.6, 15.9, 20.6, 30]) {
      await until(`__p.toy('nest').t >= ${at}`, 40);
      await t.shot(name('at' + at));
    }
    if (has('stills')) {
      ok(await until(`__p.toy('summit').going`, 30), 'the stars');
      for (const at of [7, 14]) { await until(`__p.toy('summit').t >= ${at}`, 30); await t.shot(name('stars' + at)); }
    }
    if (has('leap')) {
      await until(`__p.toy('nest').t >= 18.2`, 60);
      const l = await film(t, { every: 0.1, n: 24, crop: [235, 30, 280, 250], cols: 8, scale: 0.8, info: `__p.toy('nest').t` });
      await l.save(name('leap'));
      return;
    }
    if (has('egg')) {
      ok(await until(`__p.toy('nest').t >= 4`, 20), 'first knock');
      const r = await film(t, { every: 0.5, n: 30, crop: [255, 40, 240, 230], cols: 6, scale: 1, info: `__p.toy('nest').t` });
      await r.save(name('egg'));
    }
    if (has('hug')) {
      ok(await until(`__p.toy('nest').t >= 13`, 40), 'the baby is out');
      const r = await film(t, { every: 0.6, n: 32, crop: [165, 30, 420, 260], cols: 6, scale: 0.8, info: `__p.toy('nest').t` });
      await r.save(name('hug'));
    }
    if (has('slide')) {
      ok(await until(`__p.toy('nest').looked && !__p.toy('summit').going && !__p.info().playing`, 120), 'morning');
      await t.sleep(1500);
      ok(await t.ev(`__p.toy('nest').waits`), 'her sister waits by the slide');
      await t.shot(name('wait'));
      await t.ev(`__p.tap('waterglijbaan')`);
      const r = await film(t, { every: 0.8, n: 24, crop: [100, 0, 550, 313], cols: 6, scale: 0.55, info: `__p.toy('nest').sisterOut` });
      await r.save(name('slide'));
    }
  }
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
