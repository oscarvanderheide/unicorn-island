// The meadow's jokes at their best moment, the whole picture as on a phone (750 x 313).   ONLY=... NOUNI=1
export default async function (t) {
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  const save = {
    v: 1,
    who: 'anna',
    stage: process.env.NOUNI ? 'zoek' : 'baby',
    gear: { oars: true, island: true },
    seen: ['ei', 'eiland', 'buiten'],
    where: [50.6, 0.6],
    isle: ['wei', 44.15, 1.53]
  };
  const url = `http://127.0.0.1:${process.env.SERVE}/game/?test`;
  await t.go(url);
  await t.ev(`localStorage.setItem('eh-paper-save-test', JSON.stringify(${JSON.stringify(save)}))`);
  await t.go(url + '&load=' + Buffer.from(JSON.stringify(save)).toString('base64url'));
  for (let i = 0; i < 40 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(1500);
  const S = {
    // who: where she stands from it, then [taps, seconds after the last tap, picture]
    geit: [
      [0, 1.1],
      [
        [1, 1.4, 'geit1'],
        [2, 2, 'geit2']
      ]
    ],
    erfkip: [[0.6, 2], [[1, 5.4, 'ei']]],
    erfkip2: [[1.2, 1.6], [[1, 5.5, 'pluis']]],
    big: [[-1.4, 1.2], [[1, 3.8, 'modder']]],
    kalf: [[1.3, 0.8], [[3, 1, 'boe']]],
    'mais-konijn': [[0.9, 0.7], [[2, 0.6, 'sprong']]]
  };
  for (const [n, [d, list]] of Object.entries(S)) {
    if (process.env.ONLY && !process.env.ONLY.split(',').includes(n)) continue;
    const p = JSON.parse(await t.ev(`JSON.stringify(__p.posOf('${n}'))`));
    await t.ev(`__p.watch('excuse', 2); __p.placeAt(${p[0] + d[0]}, ${p[1] + d[1]})`);
    await t.sleep(3000);
    for (const [taps, wait, name] of list) {
      for (let k = 0; k < taps; k++) {
        await t.ev(`__p.tap('${n}')`);
        await t.sleep(k < taps - 1 ? 2600 : wait * 1000);
      }
      await t.shot(`tmp-shots/f-${name}.png`);
      await t.sleep(2500);
    }
  }
}
