// The witch at her pot, frame by frame: she lands, stirs (both frames of it), and stands there after the film;
// and her potion over her hat and over the pumpkin.
//   node cdp.mjs tests/t-bos-witchpot.mjs    (ONLY=film|after|hat|pumpkin; AT=... seconds into the film)
export default async function (t) {
  const port = process.env.SERVE || 8765,
    only = process.env.ONLY || '';
  const until = async (expr, secs) => {
    for (let i = 0; i < secs * 20; i++) {
      const v = await t.ev(expr);
      if (v && !(typeof v === 'string' && v.startsWith('ERR'))) return true;
      await t.sleep(50);
    }
    return false;
  };
  const point = async name => {
    await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
    await t.go(`http://127.0.0.1:${port}/game/?test`);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
    console.log(await t.ev(`__p.storyPoint(${JSON.stringify(name)})`), name);
    await t.sleep(2500);
    for (let i = 0; i < 20 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  };
  if (!only || only === 'film') {
    await point('The witch, with the egg (meeting her)');
    console.log('film', await until(`__p.toy('heks').mode === 'meet'`, 30));
    const ats = (process.env.AT || '5,6,6.6,7,7.4,8,9,10,11,11.6,12,12.4,12.8,13.2,14').split(',').map(Number);
    for (const a of ats) {
      await until(`__p.toy('heks').mode !== 'meet' || __p.toy('heks').t >= ${a}`, 60);
      console.log(a, JSON.stringify(await t.ev(`(() => { const q = __p.toy('heks'), f = __p.dbg.figures.find(f => f.name === 'heks'); return [q.mode, q.t, f.x, f.y, f.z, f.frame, f.face]; })()`)));
      await t.shot('tmp-shots/pot-film-' + String(a).padStart(4, '0') + '.png');
    }
  }
  if (!only || only === 'after') {
    await point('The witch met: nothing found yet');
    for (let i = 0; i < 4; i++) {
      await t.sleep(i ? 900 : 9000);
      await t.shot('tmp-shots/pot-after-' + i + '.png');
    }
  }
  if (!only || only === 'hat') {
    await point('The witch: mushroom, acorn, button found');
    await t.sleep(3000);
    await t.ev(`__p.dbg.figures.find(f => f.name === 'heks').onTap()`);
    console.log('into the pot', await until(`__p.toy('heks').mode === 'give'`, 10));
    await t.sleep(1500);
    await t.shot('tmp-shots/pot-hat-0.png');
    console.log('poured over the hat', await until(`__p.toy('heks').mode === 'pourhat'`, 40));
    for (const a of [0.2, 0.7, 1.4, 2.3, 3.2, 4.4, 6]) {
      await until(`__p.toy('heks').mode !== 'pourhat' || __p.toy('heks').t >= ${a}`, 20);
      await t.shot('tmp-shots/pot-hat-' + a.toFixed(1) + '.png');
    }
    console.log('the potion is hers', await until(`__p.toy('heks').potion`, 25));
  }
  if (!only || only === 'pumpkin') {
    await point('The potion: to the pumpkin on the bridge');
    const d = await t.ev(`__p.places('dorp')`);
    await t.sleep(3000);
    await t.click(...(await t.ev(`__p.point(${d.thorns[0] + 1.6}, 1.2, ${d.thorns[1]})`)));
    console.log('pouring', await until(`__p.toy('pompoen').pouring`, 12));
    for (let i = 0; i < 9; i++) {
      await t.shot('tmp-shots/pot-pumpkin-' + i + '.png');
      await t.sleep(650);
    }
    console.log('the way is open', await until(`__p.toy('pompoen').open`, 12));
  }
}
