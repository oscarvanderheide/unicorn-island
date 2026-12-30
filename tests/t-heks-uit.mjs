// The way out of the witch's room, as a girl and as a frog: a tap on the mat.   node cdp.mjs tests/t-heks-uit.mjs
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  for (const frog of [false, true]) {
    await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test&set=heksenkamer`);
    for (let i = 0; i < 60 && !(await t.ev(`!!window.__p && !!__p.toy('toverstaf')?.inHand`)); i++) await t.sleep(250);
    if (frog) {
      await t.ev(`__p.tap('toverspiegel')`);
      for (let i = 0; i < 40 && !(await t.ev(`__p.toy('toverstaf').me`)); i++) await t.sleep(100);
      await t.sleep(800);
    }
    const m = await t.ev(`__p.places('heksenkamer').start`),
      p = await t.ev(`__p.point(${m[0]}, 0, ${m[1]} + 0.72)`);
    // (the test's own readout lies over the mat: away with it)
    await t.ev(`(() => { const e = document.elementFromPoint(${p[0]}, ${p[1]}); const b = e && e.closest('body > *'); if (b && b.querySelector('button') && !b.querySelector('canvas')) b.style.display = 'none'; })()`);
    await t.shot(`tmp-shots/uit-${frog ? 'frog' : 'girl'}.png`);
    const hit = await t.ev(`(e => e && e.tagName + '#' + e.id + '.' + e.className)(document.elementFromPoint(${p[0]}, ${p[1]}))`);
    await t.click(...p);
    let out = false;
    for (let i = 0; i < 50 && !(out = (await t.ev('__p.stats().set')) !== 'heksenkamer'); i++) await t.sleep(100);
    console.log(out ? 'ok  ' : 'FAIL', frog ? 'frog' : 'girl', 'tap', JSON.stringify(p), 'on', hit, await t.ev('JSON.stringify([__p.stats().set, __p.stats().x, __p.stats().z])'));
  }
}
