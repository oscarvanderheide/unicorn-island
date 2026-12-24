// The candy island's high point (docs/islands/regenboog-party-plan.md, step 3), from the bear to the witch's bubble, the star
// pulled out of its icing with a real finger: party.js, starpull.js, mamafly.js, foldcake.js.
// Stills: tests/tmp/high      node cdp.mjs tests/t-paper-highpoint.mjs     PART=again: the game opened while the baby sits in the bowl
export default async function (t) {
  const fs = await import('node:fs'),
    again = process.env.PART === "again",
    dir = 'tests/tmp/high' + (again ? '-again' : '');
  fs.mkdirSync(dir, { recursive: true });
  for (const f of fs.readdirSync(dir)) fs.unlinkSync(`${dir}/${f}`);
  const ok = (c, m) => console.log((c ? 'ok   ' : 'FAIL ') + m),
    film = () => t.ev(`__p.toy('mamavlucht')`),
    cake = () => t.ev(`__p.toy('vouwtaart')`),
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
  ok(await t.ev(`__p.storyPoint('Candy island: ${again ? 'the baby fell off the cake' : 'the town, the doors open'}')`), 'story point');
  await t.sleep(3000);
  for (let i = 0; i < 80 && !(await t.ev('!!window.__p')); i++) await t.sleep(300);
  await t.sleep(2500);
  if (!again) {
    await t.ev(`__p.placeAt(...__p.places('regenboog').bear)`);
    ok(await until(cake, q => q.found), 'the bear found');
    console.log('missing guests', JSON.stringify((await film()).party.missing));
    await t.sleep(1200);
    await t.ev(`__p.tap('gombeer')`);
    ok(await until(cake, q => q.open >= 2, 30), 'up, in the evening');
    await t.sleep(700);
    await shot('01-lift');
    ok(await until(film, q => q.pull && q.pull.on, 30), 'they stand round the star');
    await t.sleep(400);
    await shot('02-star');
    // a tap, then two pulls with the finger; let go too soon and it springs back
    const mouse = (type, x, y) =>
      t.send('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1 });
    const drag = async (up, pic) => {
      await mouse('mousePressed', 375, 200);
      for (let i = 1; i <= 8; i++) {
        await mouse('mouseMoved', 375 + i * 2, 200 - (up * i) / 8);
        await t.sleep(45);
      }
      await t.sleep(250);
      if (pic) await shot(pic);
      const h = (await film()).pull?.h;
      await mouse('mouseReleased', 391, 200 - up);
      return h;
    };
    await t.click(375, 200);
    ok(await until(film, q => q.pull && q.pull.pulls === 1, 6), 'a tap is a tug');
    await t.sleep(900);
    const h = await drag(130, '03-threads');
    ok(h > 0.5, 'the finger pulls it up, in threads: ' + h);
    await t.sleep(900);
    const b = (await film()).pull;
    ok(b && b.pulls === 2 && Math.abs(b.h) < 0.2, 'let go, it springs back: ' + JSON.stringify(b));
    await drag(130);
    ok(await until(film, q => q.film, 5), 'the third time: pop, the film');
    for (const [a, name] of [
      [0.7, 'pop'],
      [2.3, 'wide'],
      [4.0, 'lamps-go'],
      [6.2, 'dark'],
      [9.6, 'mama'],
      [14.6, 'wings'],
      [17.5, 'thinks'],
      [23.5, 'ribbon'],
      [25.6, 'lights-up'],
      [28.0, 'runs-down'],
      [29.9, 'surprise'],
      [31.4, 'party'],
      [34.6, 'guests'],
      [39.4, 'hats'],
      [43.2, 'glad'],
      [46.8, 'wings-no'],
      [52, 'flies'],
      [56.0, 'falls'],
      [57.6, 'cream']
    ]) {
      await until(film, q => q.t >= a || !q.film, 40);
      await shot('1-' + String(a).padStart(4, '0') + '-' + name);
    }
    ok(await until(film, q => !q.film && q.train.ph, 20), 'the film ends, the train comes');
    await t.sleep(5200);
    await shot('2-train');
    ok(await until(film, q => !q.train.ph, 60), 'the ride ends');
    await t.sleep(1600);
    await shot('2-folds');
    ok(await until(cake, q => q.state === 'flat', 20), 'the cake is flat again');
    await t.sleep(1200);
  }
  await shot('3-square');
  let m = await film();
  ok(m.fell && m.parked && m.party.bowl && m.party.bearOver, 'the baby in the bowl, the bear behind it: ' + JSON.stringify(m.party));
  ok(!(await t.ev('__p.info()')).playing, 'she can walk');
  await t.ev(`__p.walkTo(${m.girlSpot[0]}, ${m.girlSpot[1]})`);
  ok(await until(film, q => q.film2, 20), 'near the bowl: the second film');
  await until(film, q => q.t2 > 4, 20);
  await shot('4-heli');
  await until(film, q => q.t2 > 16, 30);
  await shot('5-witch');
  ok(await until(film, q => q.seen, 20), 'seen');
  await t.sleep(6000);
  await shot('6-morning');
  ok(!(await film()).party.bearOver, 'the bear is back at his lollipop');
  await t.ev(`__p.placeAt(...__p.places('regenboog').drums)`);
  await t.sleep(1500);
  m = await film();
  ok(!m.party.bowl && !m.party.here, 'out of sight, the party is cleared: ' + JSON.stringify(m.party));
  console.log('errors', JSON.stringify(t.logs.filter(l => /error|Uncaught|EXC/i.test(l)).slice(0, 4)));
}
