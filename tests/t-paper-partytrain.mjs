// The party train on the candy island (docs/islands/regenboog-party-plan.md, step 4; partytrain.js): begun straight from the
// tall cake, the baby in the bowl already. Stills: tests/tmp/train      node cdp.mjs tests/t-paper-partytrain.mjs
// PART=again: the ride of later, by a tap on the tall cake, the climb first (tests/tmp/train-again)
export default async function (t) {
  const fs = await import('node:fs'),
    again = process.env.PART === 'again',
    dir = 'tests/tmp/train' + (again ? '-again' : '');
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
  ok(
    await t.ev(`__p.storyPoint('Candy island: ${again ? 'the parrot and the drums' : 'the baby fell off the cake'}')`),
    'story point'
  );
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(2500);
  const tr = fn => q => fn(q.train),
    tall = async () => (await t.ev(`__p.toy('vouwtaart')`)).state === 'up';
  if (again) {
    await t.ev(`__p.placeAt(...__p.places('regenboog').square)`);
    await t.sleep(1500);
    await shot('00-square');
    ok(await tall(), 'the cake stands tall afterwards');
    await t.ev(`__p.tap('vouwtaart')`);
    ok(
      await until(
        film,
        tr(q => q.ph === 'lay' && q.t > 2.8)
      ),
      'a tap on it: the train'
    );
    await shot('01-streamer');
    for (const [at, name] of [
      [-32, 'climb-west'],
      [-14, 'climb-front'],
      [-1, 'over-the-top'],
      [28, 'fall'],
      [75, 'bows']
    ]) {
      await until(
        film,
        tr(q => (q.ph === 'go' && q.head >= at) || q.ph === 'out'),
        50
      );
      await shot(`1-${at}-${name}`);
    }
    ok(
      await until(
        film,
        tr(q => !q.ph),
        40
      ),
      'the ride ends'
    );
    await t.sleep(1500);
    await shot('4-after');
    const i = await t.ev('__p.info()');
    ok(!i.playing, 'she can walk');
    console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
    return;
  }
  await t.ev(`__p.toyDo('mamavlucht', 'trainNow')`);
  await until(
    film,
    tr(q => q.ph === 'lay' && q.t > 2.8)
  );
  await shot('01-streamer');
  await until(
    film,
    tr(q => q.ph === 'in' && q.t > 1.7)
  );
  await shot('02-in');
  // (where on the way, in steps along it)
  for (const [at, name] of [
    [21, 'front'],
    [29, 'fall'],
    [32.5, 'fall-out'],
    [66, 'plunge'],
    [71, 'machine'],
    [75, 'bows'],
    [82, 'square']
  ]) {
    if (name === 'front')
      await t.send('Input.dispatchMouseEvent', {
        type: 'mousePressed',
        x: 375,
        y: 200,
        button: 'left',
        buttons: 1,
        clickCount: 1
      });
    await until(
      film,
      tr(q => q.head >= at || q.ph === 'out' || !q.ph),
      40
    );
    await shot(`1-${String(at).padStart(4, '0')}-${name}`);
    if (name === 'front') {
      ok((await film()).train.hands, 'a finger: their arms go up');
      await t.send('Input.dispatchMouseEvent', {
        type: 'mouseReleased',
        x: 375,
        y: 200,
        button: 'left',
        buttons: 0,
        clickCount: 1
      });
      await t.sleep(150);
      ok(!(await film()).train.hands, 'let go: down again');
    }
  }
  await until(
    film,
    tr(q => q.ph === 'out' && q.t > 2.3),
    20
  );
  await shot('2-out');
  ok(
    await until(
      film,
      tr(q => !q.ph),
      20
    ),
    'the ride ends'
  );
  await t.sleep(2500);
  ok(await tall(), 'the cake stays tall');
  await t.sleep(1500);
  await shot('4-after');
  const i = await t.ev('__p.info()');
  ok(!i.playing, 'she can walk: ' + JSON.stringify([i.x, i.z, i.y]));
  const m = await film();
  await t.ev(`__p.walkTo(${m.girlSpot[0]}, ${m.girlSpot[1]})`);
  ok(await until(film, q => q.film2, 20), 'by the bowl: the second film');
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
