// The purple ribbon, followed from the bridge to the boat's parcel: each time a tap on the furthest bit that shows; on foot, riding, and
// a tap on the parcel itself as soon as that is in the picture.
//   ONLY=foot|ride|parcel node cdp.mjs tests/t-fair-ribbon.mjs     (each a part of its own: run them side by side)
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    how = process.env.ONLY || 'foot',
    o = [155.05, 53.53],
    wound = async () => (await js(`__p.toy('lintje')`)).ribbon,
    ready = async () => {
      for (let i = 0; i < 50 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
      await t.sleep(2500);
    },
    her = async () => {
      const i = await js('__p.info()');
      return [+(i.girl[0] - o[0]).toFixed(1), +(i.girl[1] - o[1]).toFixed(1), i.shot];
    };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 1, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await ready();
  await t.ev(`__p.story('The fair: together again, along the ribbon')`);
  await t.sleep(2500);
  await ready();
  // (it begins on the grass past the bridge: from the square there is nothing of it to be seen)
  await t.ev(`__p.placeAt(${o[0] - 11.6}, ${o[1] + 17})`);
  await t.sleep(2000);
  if (how === 'ride') {
    await t.ev('(__p.ride().on || __p.mount(), true)');
    await t.sleep(900);
    if (!(await js('__p.ride().on'))) console.log('FAIL she does not ride');
  }
  console.log(how, 'starts at', JSON.stringify(await her()), 'ribbon', await wound());
  // where she would tap: the furthest bit of ribbon that shows in the picture and that nothing stands before
  const strips = `(() => {
    const out = [];
    __p.dbg.scene.traverse(q => q.name === 'lint' && q.visible && out.push([+(q.position.x).toFixed(2), +(q.position.z).toFixed(2)]));
    return out;
  })()`;
  const seen = async () => {
    const list = await js(strips);
    for (const [x, z] of list.slice(0, 22).reverse()) {
      const s = await js(`__p.screenOf(${o[0] + x}, 0.08, ${o[1] + z})`);
      // (clear of the buttons and of the test's own readout)
      if (!s || s[0] < 12 || s[0] > 738 || s[1] < 60 || s[1] > 272 || (s[0] > 650 && s[1] > 215)) continue;
      const p = JSON.parse(await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`));
      if (Array.isArray(p) && Math.hypot(p[0] - o[0] - x, p[1] - o[1] - z) < 0.5) return [x, z, s];
    }
    return null;
  };
  // (on the way they stop and look up at the star: the picture turns back by itself)
  const free = async () => {
    for (let k = 0; k < 100 && (await js('__p.info()')).playing; k++) await t.sleep(300);
    await t.sleep(1500);
  };
  for (let i = 0; i < 12 && (await wound()) < 0.99; i++) {
    if ((await js('__p.info()')).playing) await free();
    const before = await wound();
    let what = await seen();
    if (how === 'parcel') {
      const s = await js(`__p.screenOf(${o[0] - 46}, 0.9, ${o[1] + 13.8})`);
      if (s && s[0] > 12 && s[0] < 738 && s[1] > 20 && s[1] < 272) what = ['parcel', '', s];
    }
    if (!what) {
      console.log('FAIL  no ribbon to be seen from', JSON.stringify(await her()));
      await t.shot(`tmp-shots/ribbon-${how}-lost.png`);
      break;
    }
    await t.click(what[2][0], what[2][1]);
    let last = null;
    for (let k = 0; k < 60; k++) {
      await t.sleep(150);
      const now = JSON.stringify(await her());
      if (k > 3 && now === last) break;
      last = now;
    }
    console.log('tap', what[0], what[1], '->', last, 'ribbon', before, '->', await wound());
    await t.shot(`tmp-shots/ribbon-${how}-${i}.png`);
  }
  // back again: a tap on the houses' backs or in the gate, and she stands on the street
  if (how === 'foot') {
    await free();
    await t.ev(`__p.placeAt(${o[0] - 15}, ${o[1] + 17})`);
    await t.sleep(1500);
    for (const [n, x, y, z, from] of [['the posters from the bridge', -11, 1.4, 15.8, [-15, 17]], ['the gate from the alley', -9.6, 1.2, 17.4, [-12.1, 17]], ['a house from the alley', -10.9, 2.6, 20.6, [-12.1, 17]], ['a window from the alley', -10.9, 1.2, 20.9, [-12.1, 17]], ['the front house from the alley', -10.9, 1.6, 22.4, [-12.1, 17]], ['the gate from the street', -9.4, 0.05, 17.2, [-6, 20]], ['the house over the gate', -9.4, 3, 17.4, [-6, 20]]]) {
      await t.ev(`__p.placeAt(${o[0] + from[0]}, ${o[1] + from[1]})`);
      await t.sleep(1500);
      const s = await js(`__p.screenOf(${o[0] + x}, ${y}, ${o[1] + z})`);
      const on = await t.ev(`JSON.stringify(__p.tapPoint(${s[0]}, ${s[1]}))`);
      await t.shot(`tmp-shots/ribbon-gate-${n.replace(/[^a-z]/g, '')}.png`);
      await t.click(s[0], s[1]);
      await t.sleep(1000);
      let p = await her();
      for (let k = 0; k < 30; k++) {
        await t.sleep(300);
        const q = await her();
        if (String(q) === String(p)) break;
        p = q;
      }
      console.log((from[0] < -10 ? p[0] > -9.2 : p[0] < -11.4) ? 'ok   ' : 'FAIL ', 'one tap on', n, JSON.stringify(s.map?.(Math.round)), 'on', on, '->', JSON.stringify(p));
    }
  }
  const end = await wound(),
    at = await js('__p.dbg.herIn()');
  console.log(end >= 0.99 ? 'ok   ' : 'FAIL ', how, 'the whole ribbon is wound up:', end, 'she stands at', JSON.stringify(await her()), at ? 'FAIL inside something ' + at : '');
  await t.shot(`tmp-shots/ribbon-${how}-end.png`);
}
