// Who works on the fair's street: ONLY=white|tour|panda|sloth|mole node cdp.mjs tests/t-fair-keepers.mjs   (pictures tmp-shots/kp-<part>-*.png)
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
  await t.ev(`__p.story('${only === 'white' ? 'The fair: through the tiny door, all white' : 'The fair: together again, along the ribbon'}')`);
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
      await until(async () => (await toy('popcornkar')).tour?.back !== false || (await toy('popcornkar')).tour.i > (who === 'giraf' ? 2 : 3), 15, 'the cart at ' + who);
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
