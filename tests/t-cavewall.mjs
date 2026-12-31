// The cave where drawings walk, on the meadow's mountain (drawcave.js, cavewall.js): ROOD=0 node cdp.mjs tests/t-cavewall.mjs   Pictures: tmp-shots/tekengrot-*.png
//   with the egg over the pillars past its mouth (it must not take her in), a tap and in, drawn on past the limit, out again, and up the third wall
export default async function (t) {
  const js = async e => JSON.parse((await t.ev(`JSON.stringify(${e})`)) ?? 'null'),
    until = async (e, secs = 12) => { for (let i = 0; i < secs * 5; i++) { if (await t.ev(e)) return true; await t.sleep(200); } return false; },
    shot = n => t.shot(`tmp-shots/tekengrot-${n}.png`),
    toy = () => js(`__p.toy('tekengrot')`),
    girl = () => js('__p.info().girl'),
    X = 44.15, Z = 1.53, only = (process.env.ONLY || 'egg,baby').split(',');
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  await until('!!window.__p', 20);
  await t.sleep(1000);
  const story = async n => { await t.ev(`__p.storyPoint(${JSON.stringify(n)})`); await t.sleep(2500); await until(`!!window.__p && __p.info().set === 'wei' && !__p.info().playing`, 15); await t.sleep(1000); };
  const tapAt = async (x, y, z) => t.click(...(await js(`__p.point(${x + X}, ${y}, ${z + Z})`)));
  const touch = (type, p) => t.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] });
  const draw = async pts => {
    const q = [];
    for (const p of pts) q.push(await js(`__p.call('tekengrot', 'table').at(${p[0]}, ${p[1]})`));
    await touch('touchStart', q[0]);
    for (const p of q.slice(1)) await touch('touchMove', p);
    await touch('touchEnd');
  };
  const ring = (x, y, r, n = 14) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / (n - 1)) * 6.4) * r, y + Math.sin((i / (n - 1)) * 6.4) * r]);
  const LINES = [ring(150, 110, 26), [[230, 60], [240, 110], [232, 170]], [[330, 200], [350, 160], [370, 200], [390, 160], [410, 200], [430, 160]], [[520, 90]], [[500, 190], [560, 180], [640, 192]], ring(600, 90, 20), [[110, 210], [180, 200]], [[300, 70], [380, 80]]]; // prettier-ignore
  if (only.includes('egg')) {
    await story('The mountain: the egg up to the nest on the top');
    await t.ev(`__p.placeAt(${63.4 + X}, ${-11.45 + Z})`);
    await t.sleep(5000);
    console.log('stage', JSON.stringify(await js(`[__p.info().stage, __p.info().playing, __p.who(), __p.point(${57.6 + X}, 6.4, ${-10.9 + Z})]`)));
    await shot('egg0');
    await tapAt(57.6, 6.4, -10.9);
    await until(`Math.abs(__p.info().girl[0] - ${57.6 + X}) < 0.5`, 12);
    await t.sleep(1200);
    console.log('over the pillars', JSON.stringify(await girl()), JSON.stringify(await toy()));
    await shot('egg');
    await t.ev(`__p.tap('tekengrot')`);
    console.log('in with the egg', await until(`!!document.getElementById('cavewall')`));
    await t.sleep(1500);
    await shot('first');
    await t.sleep(2200);
    console.log('drew itself', JSON.stringify(await toy()));
    await shot('egg-in');
    await t.click(...(await js(`(r => [r.x + r.width / 2, r.y + r.height / 2])(document.querySelector('.cw-x').getBoundingClientRect())`)));
    await t.sleep(600);
    await tapAt(57.0, 8.2, -12.0);
    console.log('up the third wall', await until(`__p.info().girl[2] > 9`, 14), JSON.stringify(await girl()));
  }
  if (only.includes('baby')) {
    await story('The unicorn is out (she can ride her)');
    await t.ev(`__p.placeAt(${57.4 + X}, ${-10.9 + Z})`);
    await t.sleep(2500);
    await shot('mouth');
    await tapAt(58.45, 7.1, -12.1);
    console.log('a tap on the mouth', await until(`!!document.getElementById('cavewall')`));
    await t.sleep(3000);
    let i = 0;
    for (const l of LINES) {
      // (each with the next colour)
      const bowl = await js(`__p.call('tekengrot', 'table').at(${404 + (i % 4) * 72}, 295)`);
      await touch('touchStart', bowl);
      await touch('touchEnd');
      await draw(l);
      await t.sleep(500);
      const h = (await toy()).here;
      console.log(++i, 'lines:', h.length, 'on the wall,', h.filter(q => q[1] === 'out').length, 'leaving');
      if (i === 5) (await t.sleep(700), await shot('six'));
      if (i === 7) await shot('leaving');
    }
    await t.sleep(2500);
    console.log(JSON.stringify(await toy()));
    await shot('after');
    await t.ev(`document.querySelector('.cw-x').click()`);
    await t.sleep(1500);
    console.log('out', JSON.stringify(await toy()), JSON.stringify(await girl()));
    await shot('out');
  }
}
