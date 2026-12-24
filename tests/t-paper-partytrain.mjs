// The party train on the candy island (docs/islands/regenboog-party-plan.md, step 4; partytrain.js): begun straight from the
// tall cake, the baby in the bowl already. Stills: tests/tmp/train      node cdp.mjs tests/t-paper-partytrain.mjs
export default async function (t) {
  const fs = await import('node:fs'),
    dir = 'tests/tmp/train';
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    film = () => t.ev(`__p.toy('mamavlucht')`),
    shot = l => t.shot(`${dir}/${l}.png`);
  const until = async (get, fn, secs = 20) => {
    const end = Date.now() + secs * 1000;
    while (Date.now() < end) {
      const v = await get();
      if (v && fn(v)) return v;
      await t.sleep(70);
    }
    return null;
  };
  await t.send('Emulation.setDeviceMetricsOverride', { width: 750, height: 313, deviceScaleFactor: 2, mobile: true });
  await t.go(`http://127.0.0.1:${process.env.SERVE || 8765}/game/?test`);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(500);
  ok(await t.ev(`__p.storyPoint('Candy island: the baby fell off the cake')`), 'story point');
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(2500);
  await shot('00-square');
  await t.ev(`__p.toyDo('mamavlucht', 'trainNow')`);
  const tr = fn => q => fn(q.train);
  await until(film, tr(q => q.ph === 'lay' && q.t > 2.8));
  await shot('01-streamer');
  await until(film, tr(q => q.ph === 'in' && q.t > 1.7));
  await shot('02-in');
  // (where on the way, in steps along it)
  for (const [at, name] of [
    [7, 'top-west'],
    [15, 'east'],
    [21, 'front'],
    [29, 'fall'],
    [32.5, 'fall-out'],
    [40, 'wood'],
    [57, 'behind'],
    [62, 'high'],
    [66, 'plunge'],
    [71, 'machine'],
    [75, 'bows'],
    [82, 'square']
  ]) {
    if (name === 'front') await t.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: 375, y: 200, button: 'left', buttons: 1, clickCount: 1 });
    await until(film, tr(q => q.head >= at || q.ph === 'out' || !q.ph), 40);
    await shot(`1-${String(at).padStart(4, '0')}-${name}`);
    if (name === 'front') {
      ok((await film()).train.hands, 'a finger: their arms go up');
      await t.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: 375, y: 200, button: 'left', buttons: 0, clickCount: 1 });
      await t.sleep(150);
      ok(!(await film()).train.hands, 'let go: down again');
    }
  }
  await until(film, tr(q => q.ph === 'out' && q.t > 2.3), 20);
  await shot('2-out');
  ok(await until(film, tr(q => !q.ph), 20), 'the ride ends');
  await t.sleep(2500);
  await shot('3-folds');
  ok(await until(() => t.ev(`__p.toy('vouwtaart')`), q => q.state === 'flat', 20), 'the cake folds up by itself');
  await t.sleep(1500);
  await shot('4-after');
  const i = await t.ev('__p.info()');
  ok(!i.playing, 'she can walk: ' + JSON.stringify([i.x, i.z, i.y]));
  const m = await film();
  await t.ev(`__p.walkTo(${m.girlSpot[0]}, ${m.girlSpot[1]})`);
  ok(await until(film, q => q.film2, 20), 'by the bowl: the second film');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
